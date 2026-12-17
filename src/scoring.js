const TECHNICAL_SIGNALS = [
  ["experience", "project", "built", "role", "work", "team"],
  ["virtual dom", "reconciliation", "render", "diff", "update", "dom"],
  ["effect", "layout", "paint", "browser", "cleanup", "synchronous"],
  ["memo", "lazy", "bundle", "profile", "render", "performance"],
  ["context", "redux", "state", "store", "shared", "provider"],
  ["api", "authentication", "authorization", "validation", "rate limit", "https"],
];

const REASONING_SIGNALS = [
  "because", "therefore", "so that", "as a result", "trade-off", "tradeoff",
  "first", "then", "finally", "approach", "decided", "consider",
];
const EXAMPLE_SIGNALS = [
  "for example", "for instance", "in my experience", "I built", "I worked",
  "we built", "we shipped", "result", "outcome", "measured", "improved",
];
const CONFIDENCE_SIGNALS = [
  "I led", "I delivered", "I recommend", "I decided", "I owned", "successfully",
  "मैंने", "जिम्मेदारी ली", "मेरा सुझाव", "सफलतापूर्वक",
];
const LEADERSHIP_SIGNALS = [
  "led", "owned", "mentored", "coordinated", "guided", "delegated", "initiative",
  "नेतृत्व", "मार्गदर्शन", "जिम्मेदारी", "पहल",
];
const FILLER_WORDS = ["um", "uh", "like", "basically", "actually"];

function countMatches(text, signals) {
  return signals.filter((signal) => {
    const normalizedSignal = signal.toLowerCase();
    const escaped = normalizedSignal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (normalizedSignal.codePointAt(0) > 127) return text.includes(normalizedSignal);
    return new RegExp(`\\b${escaped}\\b`).test(text);
  }).length;
}

function clampScore(score) {
  return Math.max(0, Math.min(100, Math.round(score)));
}

function scoreCommunication(answer) {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;

  const sentences = answer.split(/[.!?]+/).filter((sentence) => sentence.trim());
  const startsWithCapital = /^[A-Z]/.test(answer.trim());
  const endsWithPunctuation = /[.!?]["')\]]?$/.test(answer.trim());
  const repeatedWords = /\b(\w+)\s+\1\b/i.test(answer);
  const lowerAnswer = answer.toLowerCase();
  const fillers = countMatches(lowerAnswer, FILLER_WORDS);
  const lengthScore = Math.min(words.length / 45, 1) * 55;
  const structureScore = Math.min(sentences.length / 3, 1) * 25;
  const mechanicsScore =
    (startsWithCapital ? 7 : 0) +
    (endsWithPunctuation ? 7 : 0) -
    (repeatedWords ? 8 : 0) -
    Math.min(fillers * 2, 8);

  return clampScore(lengthScore + structureScore + mechanicsScore);
}

function scoreKeywordRelevance(answer, question, type, questionIndex) {
  if (!answer.trim()) return 0;

  const lowerAnswer = answer.toLowerCase();
  const signals = type === "Technical"
    ? TECHNICAL_SIGNALS[questionIndex % TECHNICAL_SIGNALS.length]
    : question.toLowerCase().includes("challenge") || question.toLowerCase().includes("time")
      ? ["situation", "task", "action", "result", "team", "challenge"]
      : ["role", "work", "team", "experience", "goal", "skill"];
  const hitRate = countMatches(lowerAnswer, signals) / signals.length;
  const responseCoverage = Math.min(answer.trim().split(/\s+/).length / 25, 1);
  return clampScore(hitRate * 75 + responseCoverage * 25);
}

function scoreSignals(answer, signals) {
  if (!answer.trim()) return 0;
  const hits = countMatches(answer.toLowerCase(), signals);
  return clampScore(Math.min(hits / 3, 1) * 75 + Math.min(answer.trim().split(/\s+/).length / 30, 1) * 25);
}

function scoreSpeakingPace(recordedWords, recordedSeconds) {
  if (!recordedWords || !recordedSeconds) return null;
  const wordsPerMinute = (recordedWords / recordedSeconds) * 60;
  const distanceFromRange = Math.max(0, 120 - wordsPerMinute, wordsPerMinute - 160);
  return {
    score: clampScore(100 - distanceFromRange * 1.25),
    wordsPerMinute,
  };
}

export function scoreInterview(answers, questions, type) {
  const answerByIndex = answers || [];
  const completedAnswers = questions.map((question, index) => ({
    question,
    questionIndex: index,
    answer: answerByIndex[index]?.answer?.trim() || "",
    recordedSeconds: answerByIndex[index]?.recordedSeconds || 0,
    recordedWords: answerByIndex[index]?.recordedWords || 0,
  }));
  const answered = completedAnswers.filter(({ answer }) => answer.length > 0);
  const average = (scoreFor) => answered.length
    ? clampScore(answered.reduce((total, item) => total + scoreFor(item), 0) / answered.length)
    : 0;
  const measuredPace = answered
    .map(({ recordedWords, recordedSeconds }) => scoreSpeakingPace(recordedWords, recordedSeconds))
    .filter(Boolean);
  const averagePace = measuredPace.length
    ? measuredPace.reduce((total, item) => total + item.wordsPerMinute, 0) / measuredPace.length
    : null;
  const speakingPace = {
    label: "Speaking pace",
    score: measuredPace.length
      ? clampScore(measuredPace.reduce((total, item) => total + item.score, 0) / measuredPace.length)
      : null,
    detail: averagePace === null
      ? "Available after answering with speech recognition; typed answers are not used for this estimate."
      : `Estimated average: ${Math.round(averagePace)} words per minute across ${measuredPace.length} voice answer(s). Reference range: 120–160 WPM; pauses are included.`,
  };

  const dimensions = [
    {
      label: type === "Technical" ? "Technical understanding signals" : "Role relevance",
      score: average(({ answer, question, questionIndex }) =>
        scoreKeywordRelevance(answer, question, type, questionIndex)),
      detail: type === "Technical"
        ? "Looks for topic-related concepts in your written or transcribed answer."
        : "Looks for relevant experience and details in your written or transcribed answer.",
    },
    {
      label: "Grammar & clarity estimate",
      score: average(({ answer }) => scoreCommunication(answer)),
      detail: "A lightweight estimate from answer length, sentence structure, punctuation, and repeated or filler words—not a full grammar checker.",
    },
    {
      label: "Reasoning structure",
      score: average(({ answer }) => scoreSignals(answer, REASONING_SIGNALS)),
      detail: "Looks for explanation, sequencing, and decision-making signals in the response.",
    },
    {
      label: "Examples & evidence",
      score: average(({ answer }) => scoreSignals(answer, EXAMPLE_SIGNALS)),
      detail: "Looks for concrete examples, actions, outcomes, or measurable results.",
    },
    {
      label: "Confidence language",
      score: average(({ answer }) => scoreSignals(answer, CONFIDENCE_SIGNALS)),
      detail: "Looks for direct, ownership-oriented wording. This is a text cue, not a judgment about actual confidence.",
    },
    {
      label: "Leadership evidence",
      score: average(({ answer }) => scoreSignals(answer, LEADERSHIP_SIGNALS)),
      detail: "Looks for language about leading, mentoring, ownership, or initiative—not a measure of leadership ability.",
    },
    speakingPace,
    {
      label: "Completeness",
      score: clampScore((answered.length / Math.max(questions.length, 1)) * 100),
      detail: `${answered.length} of ${questions.length} questions have an answer.`,
    },
  ];

  const scoredDimensions = dimensions.filter((dimension) => dimension.score !== null);
  const overall = scoredDimensions.length
    ? clampScore(scoredDimensions.reduce((total, dimension) => total + dimension.score, 0) / scoredDimensions.length)
    : 0;
  const nextStep = [...dimensions]
    .filter((dimension) => dimension.label !== "Completeness" && dimension.score !== null)
    .sort((left, right) => left.score - right.score)[0];

  return {
    overall,
    answered: answered.length,
    skipped: questions.length - answered.length,
    dimensions,
    nextStep: nextStep?.label || "Completeness",
    answers: completedAnswers,
  };
}
