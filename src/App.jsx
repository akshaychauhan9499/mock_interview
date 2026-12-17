import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Brain, BriefcaseBusiness, Check, ChevronRight,
  CircleStop, Clock3, Code2, FileText, Mic, MicOff,
  RotateCcw, Sparkles, Target, Volume2, WandSparkles, UserRound,
} from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
import { scoreInterview } from "./scoring";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import ResultsPage from "./pages/ResultsPage";
import "./App.css";

const QUESTION_BANK = {
  Technical: [
    "Tell me about yourself and the work you have done recently.",
    "How does the virtual DOM work in React, and what problem does it solve?",
    "What is the difference between useEffect and useLayoutEffect?",
    "How do you improve the performance of a large React application?",
    "How would you manage shared state in a React application?",
    "How would you design and secure a REST API for a production application?",
  ],
  HR: [
    "Tell me about yourself and your professional journey.",
    "Why are you interested in this role and our team?",
    "What are your greatest strengths as a software developer?",
    "Tell me about a challenge you faced at work and how you handled it.",
    "What kind of work environment helps you do your best work?",
    "What are your career goals for the next few years?",
  ],
  Behavioral: [
    "Tell me about a time you had to deliver a task under a tight deadline.",
    "Describe a disagreement with a teammate and how you resolved it.",
    "Tell me about a mistake you made and what you learned from it.",
    "Describe a situation where you took ownership without being asked.",
    "How do you prioritize when multiple tasks are urgent?",
    "Tell me about a time you received difficult feedback.",
  ],
};

const ROLE_OPTIONS = [
  "Frontend Developer",
  "React.js Developer",
  "MERN Stack Developer",
  "Full Stack Developer",
  "Software Engineer",
  "React Native Developer",
];

const SESSION_STORAGE_KEY = "mockmate-sessions";
const USERS_STORAGE_KEY = "mockmate-users";
const PASSWORD_HASH_ITERATIONS = 120000;

function readRegisteredUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  return new Uint8Array(hex.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)));
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure password hashing is unavailable in this browser. Use HTTPS or localhost.");
  }
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const hash = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt,
    iterations: PASSWORD_HASH_ITERATIONS,
    hash: "SHA-256",
  }, key, 256);
  return new Uint8Array(hash);
}

function readSavedSessions() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    const legacy = JSON.parse(localStorage.getItem("mockmate-candidate-profile") || "null");
    if (!legacy?.email || !Array.isArray(legacy.answers)) return saved;

    const interviewType = QUESTION_BANK[legacy.interviewType] ? legacy.interviewType : "Technical";
    const questions = QUESTION_BANK[interviewType];
    const answers = [];
    legacy.answers.forEach((answer) => {
      const index = questions.indexOf(answer.question);
      if (index >= 0) answers[index] = answer;
    });
    const score = scoreInterview(answers, questions, interviewType);
    if (Number.isFinite(legacy.practiceScore)) score.overall = legacy.practiceScore;
    const id = `legacy-${legacy.savedAt || legacy.email}`;
    if (saved.some((session) => session.id === id)) return saved;
    return [...saved, {
      id,
      completedAt: legacy.savedAt || new Date().toISOString(),
      userEmail: legacy.email.toLowerCase(),
      candidateName: legacy.name || null,
      consentToCompanySharing: Boolean(legacy.consentToCompanySharing),
      role: legacy.role || "Practice session",
      experience: legacy.experience || "Not specified",
      interviewType,
      questions,
      score,
    }];
  } catch {
    return [];
  }
}

function App() {
  const [page, setPage] = useState("home");
  const [role, setRole] = useState("React.js Developer");
  const [experience, setExperience] = useState("4+ Years");
  const [type, setType] = useState("Technical");
  const [language, setLanguage] = useState("en-IN");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answerDraft, setAnswerDraft] = useState("");
  const [answers, setAnswers] = useState([]);
  const [voiceError, setVoiceError] = useState("");
  const [interviewerSpeaking, setInterviewerSpeaking] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [account, setAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mockmate-account")) || null;
    } catch {
      return null;
    }
  });
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [candidateConsent, setCandidateConsent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [savedSessions, setSavedSessions] = useState(readSavedSessions);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [storageError, setStorageError] = useState("");
  const recordingStartedAt = useRef(null);
  const recordingMilliseconds = useRef(0);
  const recordedWords = useRef(0);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const questions = useMemo(() => QUESTION_BANK[type], [type]);
  const currentQuestion = questions[questionIndex];
  const feedback = useMemo(() => scoreInterview(answers, questions, type), [answers, questions, type]);
  const profileSessions = account
    ? savedSessions
      .filter((session) => session.userEmail === account.email.toLowerCase())
      .sort((left, right) => new Date(right.completedAt) - new Date(left.completedAt))
    : [];
  const profileAverage = profileSessions.length
    ? Math.round(profileSessions.reduce((total, session) => total + session.score.overall, 0) / profileSessions.length)
    : 0;
  const profileDimensions = profileSessions[0]?.score.dimensions.map((dimension) => {
    const scores = profileSessions
      .map((session) => session.score.dimensions.find((item) => item.label === dimension.label)?.score)
      .filter((score) => score !== null && score !== undefined);
    return {
      label: dimension.label,
      score: scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : null,
    };
  }) || [];

  useEffect(() => {
    if (transcript) setAnswerDraft(transcript);
  }, [transcript]);

  useEffect(() => {
    return () => {
      SpeechRecognition.abortListening();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (page !== "interview") return undefined;
    setVoiceError("");
    if (!window.speechSynthesis) {
      setVoiceError("Spoken questions are not supported in this browser. You can still read each question.");
      return undefined;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentQuestion);
    utterance.lang = language;
    utterance.onstart = () => setInterviewerSpeaking(true);
    utterance.onend = () => setInterviewerSpeaking(false);
    utterance.onerror = (event) => {
      setInterviewerSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setVoiceError("The interviewer voice could not play. You can still read the question.");
      }
    };
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [currentQuestion, language, page]);

  useEffect(() => {
    if (listening && recordingStartedAt.current === null) {
      recordingStartedAt.current = Date.now();
    } else if (!listening && recordingStartedAt.current !== null) {
      recordingMilliseconds.current += Date.now() - recordingStartedAt.current;
      recordingStartedAt.current = null;
    }
  }, [listening]);

  const beginInterview = () => {
    setQuestionIndex(0);
    setAnswers([]);
    setAnswerDraft("");
    setVoiceError("");
    recordingStartedAt.current = null;
    recordingMilliseconds.current = 0;
    recordedWords.current = 0;
    resetTranscript();
    setPage("interview");
  };

  const finishRecordingClock = () => {
    if (recordingStartedAt.current !== null) {
      recordingMilliseconds.current += Date.now() - recordingStartedAt.current;
      recordingStartedAt.current = null;
    }
  };

  const speakCurrentQuestion = () => {
    setVoiceError("");
    if (!window.speechSynthesis) {
      setVoiceError("Spoken questions are not supported in this browser. You can still read each question.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentQuestion);
    utterance.lang = language;
    utterance.onstart = () => setInterviewerSpeaking(true);
    utterance.onend = () => setInterviewerSpeaking(false);
    utterance.onerror = (event) => {
      setInterviewerSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setVoiceError("The interviewer voice could not play. You can still read the question.");
      }
    };
    window.speechSynthesis.speak(utterance);
  };

  const stopVoice = () => {
    SpeechRecognition.stopListening();
    finishRecordingClock();
    setVoiceError("");
  };

  const toggleMicrophone = async () => {
    setVoiceError("");
    if (!browserSupportsSpeechRecognition) {
      setVoiceError("Speech recognition is not supported in this browser. You can type your answer below.");
      return;
    }

    if (listening) {
      stopVoice();
      return;
    }

    try {
      await SpeechRecognition.startListening({ continuous: true, language });
    } catch {
      setVoiceError("Could not start the microphone. Check browser permissions and try again.");
    }
  };

  const getRecordedWordCount = () => {
    const transcriptWords = transcript.trim().split(/\s+/).filter(Boolean).length;
    if (transcriptWords) recordedWords.current = transcriptWords;
    return recordedWords.current;
  };

  const saveCurrentAnswer = () => {
    const next = [...answers];
    next[questionIndex] = {
      question: currentQuestion,
      answer: answerDraft.trim(),
      recordedSeconds: recordingMilliseconds.current / 1000,
      recordedWords: getRecordedWordCount(),
    };
    setAnswers(next);
    return next;
  };

  const goToQuestion = (direction) => {
    stopVoice();
    const updated = saveCurrentAnswer();
    const nextIndex = questionIndex + direction;
    if (nextIndex < 0 || nextIndex >= questions.length) return;
    setQuestionIndex(nextIndex);
    setAnswerDraft(updated[nextIndex]?.answer || "");
    recordingMilliseconds.current = (updated[nextIndex]?.recordedSeconds || 0) * 1000;
    recordedWords.current = updated[nextIndex]?.recordedWords || 0;
    resetTranscript();
  };

  const finishInterview = () => {
    stopVoice();
    const updated = [...answers];
    updated[questionIndex] = {
      question: currentQuestion,
      answer: answerDraft.trim(),
      recordedSeconds: recordingMilliseconds.current / 1000,
      recordedWords: getRecordedWordCount(),
    };
    setAnswers(updated);
    saveInterviewSession(updated);
    setPage("feedback");
  };

  const restart = () => {
    setPage("setup");
    setAnswers([]);
    setAnswerDraft("");
    setQuestionIndex(0);
    recordingStartedAt.current = null;
    recordingMilliseconds.current = 0;
    recordedWords.current = 0;
    resetTranscript();
  };

  const saveInterviewSession = (finalAnswers) => {
    const score = scoreInterview(finalAnswers, questions, type);
    const completedAt = new Date().toISOString();
    const session = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      completedAt,
      userEmail: account?.email.toLowerCase() || null,
      candidateName: account?.name || null,
      consentToCompanySharing: Boolean(account?.consentToCompanySharing),
      role,
      experience,
      interviewType: type,
      questions: [...questions],
      score,
    };
    const nextSessions = [...readSavedSessions(), session];
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSessions));
      setSavedSessions(nextSessions);
      setCurrentSessionId(session.id);
      setStorageError("");
    } catch {
      setCurrentSessionId(session.id);
      setStorageError("This session is scored, but could not be saved in this browser. Check your browser storage settings and try again.");
    }
    return session;
  };

  const attachCurrentSessionToAccount = (nextAccount) => {
    if (!currentSessionId) return;
    const sessions = readSavedSessions();
    const nextSessions = sessions.map((session) => session.id === currentSessionId
      ? {
        ...session,
        userEmail: nextAccount.email.toLowerCase(),
        candidateName: nextAccount.name,
        consentToCompanySharing: Boolean(nextAccount.consentToCompanySharing),
      }
      : session);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSessions));
      setSavedSessions(nextSessions);
      setStorageError("");
    } catch {
      setStorageError("Your profile was created, but this session could not be added to it. Check your browser storage settings.");
    }
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    setLoginOpen(true);
    setAuthError("");
    setLoginName("");
    setLoginEmail(account?.email || "");
    setLoginPassword("");
    setCandidateConsent(false);
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const email = loginEmail.trim().toLowerCase();
      const users = readRegisteredUsers();
      let nextAccount;

      if (authMode === "register") {
        const name = loginName.trim();
        if (!name || loginPassword.length < 8) {
          setAuthError("Enter your name and a password with at least 8 characters.");
          return;
        }
        if (users.some((user) => user.email === email)) {
          setAuthError("An account already exists for this email. Log in instead.");
          return;
        }
        if (!globalThis.crypto?.getRandomValues) {
          throw new Error("Secure password hashing is unavailable in this browser. Use HTTPS or localhost.");
        }
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const passwordHash = await hashPassword(loginPassword, salt);
        const registeredUser = {
          name,
          email,
          consentToCompanySharing: candidateConsent,
          salt: bytesToHex(salt),
          passwordHash: bytesToHex(passwordHash),
        };
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, registeredUser]));
        nextAccount = {
          name,
          email,
          consentToCompanySharing: candidateConsent,
        };
      } else {
        const user = users.find((item) => item.email === email);
        if (!user || !loginPassword) {
          setAuthError("Email or password is incorrect.");
          return;
        }
        const passwordHash = await hashPassword(loginPassword, hexToBytes(user.salt));
        if (bytesToHex(passwordHash) !== user.passwordHash) {
          setAuthError("Email or password is incorrect.");
          return;
        }
        nextAccount = {
          name: user.name,
          email: user.email,
          consentToCompanySharing: Boolean(user.consentToCompanySharing),
        };
      }

      localStorage.setItem("mockmate-account", JSON.stringify(nextAccount));
      setAccount(nextAccount);
      if (page === "feedback") attachCurrentSessionToAccount(nextAccount);
      setLoginOpen(false);
      setLoginPassword("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not save your profile in this browser.");
    } finally {
      setAuthBusy(false);
    }
  };

  const logout = () => {
    try {
      localStorage.removeItem("mockmate-account");
      setAccount(null);
      if (page === "profile") setPage("home");
    } catch {
      setStorageError("Could not log out because browser storage is unavailable.");
    }
  };

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand brand-button" onClick={() => setPage("home")} aria-label="MockMate home">
          <span className="brand-icon"><Brain size={22} /></span>
          <span>Mock<span className="brand-highlight">Mate</span></span>
        </button>
        <nav className="nav-links" aria-label="Main navigation">
          {page === "home" ? (
            <>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
              <button className="nav-button" onClick={() => setPage("setup")}>Start practicing <ChevronRight size={16} /></button>
            </>
          ) : (
            <button className="nav-button nav-button-light" onClick={() => setPage("home")}>Back to home</button>
          )}
          {account ? (
            <button className="account-button" onClick={() => setPage("profile")}>
              <UserRound size={15} /> My profile
            </button>
          ) : (
            <button className="login-button" onClick={() => openAuth("login")}>Log in</button>
          )}
        </nav>
      </header>

      {page === "home" && (
        <main>
          <section className="hero-section">
            <div className="hero-content">
              <div className="announcement"><Sparkles size={15} /> YOUR PERSONAL INTERVIEW PRACTICE SPACE</div>
              <h1>Make your next interview your <span>best one.</span></h1>
              <p>Practice a guided interview, speak or type your answers, and get a clear rubric-based score with specific areas to improve.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => setPage("setup")}>Build my practice session <ArrowRight size={18} /></button>
                <a href="#how-it-works" className="secondary-button">See how it works</a>
              </div>
              <div className="trust-info"><span className="trust-icon"><Check size={16} /></span><p>Self-paced practice · Voice or keyboard · Every session saved on this browser</p></div>
            </div>
            <div className="hero-visual">
              <div className="visual-glow" />
              <div className="interview-card">
                <div className="card-top"><span className="live-indicator" /> PRACTICE SESSION <span className="card-time">01 / 06</span></div>
                <div className="ai-avatar"><Brain size={49} /><div className="sound-waves"><i /><i /><i /><i /><i /></div></div>
                <h3>Your interview practice coach</h3>
                <p>“How do you approach performance optimization in a React application?”</p>
                <div className="audio-bars">{Array.from({ length: 30 }, (_, i) => <span key={i} style={{ height: `${10 + ((i * 19) % 35)}px` }} />)}</div>
                <div className="card-footer"><span><Mic size={14} /> Voice practice available</span><span className="active-tag">READY</span></div>
              </div>
              <div className="floating-tag tag-one"><Target size={16} /> Role-focused questions</div>
              <div className="floating-tag tag-two"><FileText size={16} /> Review your answers</div>
            </div>
          </section>

          <section className="stats">
            <div><h2>01</h2><p>Choose your role</p></div>
            <div><h2>02</h2><p>Practice each answer</p></div>
            <div><h2>03</h2><p>Review your session</p></div>
          </section>

          <section id="features" className="features-section">
            <div className="section-heading"><span>MADE FOR PRACTICE</span><h2>A better way to prepare.</h2><p>Simple tools to help you prepare with intention and build confidence.</p></div>
            <div className="feature-grid">
              <Feature icon={<Mic />} title="Speak naturally" desc="Use browser speech recognition to turn spoken answers into editable text. You can also type at any time." />
              <Feature icon={<Brain />} title="Spoken interviewer" desc="The browser's interviewer voice reads each role-focused question aloud and can repeat it on demand." />
              <Feature icon={<Target />} title="Get a useful score" desc="Review practice estimates for technical understanding, speaking pace, leadership evidence, communication, and more." />
            </div>
          </section>

          <section id="how-it-works" className="how-section">
            <span className="eyebrow">THREE SIMPLE STEPS</span>
            <h2>Prepare with a little practice every day.</h2>
            <p>Set your interview preferences, work through the questions, and review your answers.</p>
            <button className="primary-button" onClick={() => setPage("setup")}>Start a practice session <ArrowRight size={17} /></button>
          </section>
        </main>
      )}

      {page === "setup" && (
        <main className="setup-page">
          <div className="setup-container">
            <button className="back-button" onClick={() => setPage("home")}><ArrowLeft size={16} /> Back to home</button>
            <div className="section-heading"><span>SESSION SETUP</span><h2>Make it relevant to you.</h2><p>Choose the interview you want to practice today.</p></div>
            <div className="setup-card">
              <label htmlFor="role">Target job role</label>
              <select id="role" value={role} onChange={(event) => setRole(event.target.value)}>
                {ROLE_OPTIONS.map((option) => <option key={option}>{option}</option>)}
              </select>
              <label htmlFor="experience">Experience level</label>
              <select id="experience" value={experience} onChange={(event) => setExperience(event.target.value)}>
                {["Fresher", "1-2 Years", "3-4 Years", "4+ Years", "5+ Years", "8+ Years"].map((option) => <option key={option}>{option}</option>)}
              </select>
              <label>Interview category</label>
              <div className="type-options">
                {[{ name: "Technical", icon: <Code2 /> }, { name: "HR", icon: <BriefcaseBusiness /> }, { name: "Behavioral", icon: <Brain /> }].map((item) => (
                  <button type="button" key={item.name} className={`type-option ${type === item.name ? "selected" : ""}`} onClick={() => setType(item.name)} aria-pressed={type === item.name}>{item.icon}{item.name}</button>
                ))}
              </div>
              <label htmlFor="language">Speech recognition language</label>
              <select id="language" value={language} onChange={(event) => setLanguage(event.target.value)}>
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (US)</option>
                <option value="hi-IN">Hindi</option>
              </select>
              <div className="interview-summary"><Clock3 size={17} /><span>{questions.length} practice questions · About 15–20 minutes</span></div>
              <div className="candidate-login-callout">
                <div><UserRound size={18} /><span><strong>{account ? `Saved as ${account.name}` : "Save your interview profile"}</strong><small>{account ? "Your practice score can be saved after the session." : "Register or log in to save your details and practice history."}</small></span></div>
                {account ? <button type="button" onClick={logout}>Log out</button> : <button type="button" onClick={() => openAuth("login")}>Log in</button>}
              </div>
              <button className="primary-button full-button" onClick={beginInterview}>Start mock interview <ArrowRight size={18} /></button>
              <p className="setup-note">Questions are spoken using your browser's built-in voice. You can use your microphone or type answers; microphone access is requested only when you start voice input.</p>
            </div>
          </div>
        </main>
      )}

      {page === "interview" && (
        <main className="interview-page">
          <div className="interview-header">
            <div><span className="eyebrow">PRACTICE SESSION</span><h2>{role}</h2><p>{experience} <span>·</span> {type} interview</p></div>
            <button className="end-button" onClick={finishInterview}><CircleStop size={17} /> Finish session</button>
          </div>
          <div className="progress-track"><span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
          <div className="interview-layout">
            <section className="question-panel">
              <span className="question-label"><Sparkles size={15} /> MOCKMATE INTERVIEWER</span>
              <div className={`large-avatar ${interviewerSpeaking ? "avatar-speaking" : ""}`}><Brain size={52} /><div className="sound-waves"><i /><i /><i /><i /><i /></div></div>
              <span className={`interviewer-status ${interviewerSpeaking ? "is-speaking" : ""}`}><i />{interviewerSpeaking ? "Speaking question" : "Ready to interview"}</span>
              <span className="question-count">QUESTION {questionIndex + 1} OF {questions.length}</span>
              <h2>{currentQuestion}</h2>
              <button className="speak-question-button" onClick={speakCurrentQuestion} disabled={listening}><Volume2 size={16} /> Hear question again</button>
              <p>Take a moment to structure your thoughts. Aim to give a clear answer with a specific example where possible.</p>
              <div className="question-tip"><WandSparkles size={17} /><span>Tip: Explain the context, your approach, and the outcome.</span></div>
            </section>
            <section className="answer-panel">
              <div className="answer-heading"><div><h3>Your answer</h3><p>Speak or type your response below.</p></div><span className={`record-status ${listening ? "is-recording" : ""}`}><i />{listening ? "Listening" : "Ready"}</span></div>
              <textarea className="transcript-box" value={answerDraft} onChange={(event) => setAnswerDraft(event.target.value)} placeholder="Your answer will appear here when you speak. You can also type directly..." />
              <div className="voice-controls">
                <button className={`mic-button ${listening ? "mic-active" : ""}`} onClick={toggleMicrophone} disabled={interviewerSpeaking && !listening} aria-label={listening ? "Stop microphone" : "Start microphone"}>{listening ? <MicOff size={23} /> : <Mic size={23} />}</button>
                <div><strong>{listening ? "Listening to your answer" : "Voice input"}</strong><p>{listening ? "Select the microphone again when you are done." : "Allow microphone access when your browser asks."}</p></div>
                {listening && <button className="stop-text-button" onClick={stopVoice}>Stop</button>}
              </div>
              {voiceError && <p className="voice-error" role="alert">{voiceError}</p>}
              {!browserSupportsSpeechRecognition && <p className="setup-note">Speech recognition is unavailable in this browser. You can still type your answer.</p>}
              <div className="answer-actions">
                <button className="secondary-action" onClick={() => goToQuestion(-1)} disabled={questionIndex === 0}><ArrowLeft size={16} /> Previous</button>
                {questionIndex < questions.length - 1 ? (
                  <button className="primary-button" onClick={() => goToQuestion(1)}>Save & next <ArrowRight size={17} /></button>
                ) : (
                  <button className="primary-button" onClick={finishInterview}>Finish & review <Check size={17} /></button>
                )}
              </div>
              <p className="privacy-note"><Volume2 size={14} /> Speech is transcribed by your browser's speech recognition service.</p>
            </section>
          </div>
        </main>
      )}

      {page === "feedback" && (
        <main className="setup-page">
          <div className="feedback-card">
            <div className="feedback-icon"><Check size={29} /></div>
            <span className="eyebrow">SESSION REVIEW</span>
            <h1>Practice session complete.</h1>
            <p>Your practice score uses transparent transcript and microphone-timing signals. It is guidance—not a live AI hiring decision or a validated assessment. The interviewer uses a prepared question set and browser speech, not a connected AI model.</p>
            <div className="overall-score">
              <div className="score-ring" style={{ "--score": `${feedback.overall}%` }}>
                <strong>{feedback.overall}</strong><span>/ 100</span>
              </div>
              <div><span className="eyebrow">PRACTICE SCORE</span><h2>Build on your strongest answers.</h2><p>Try adding relevant details, clear reasoning, and a specific result to each response.</p></div>
            </div>
            <div className="feedback-stats">
              <div><strong>{feedback.answered}</strong><span>Answered</span></div>
              <div><strong>{feedback.skipped}</strong><span>Skipped</span></div>
              <div><strong>{questions.length}</strong><span>Total</span></div>
            </div>
            <section className="score-breakdown" aria-label="Score breakdown">
              <div className="score-section-heading"><h2>Skill breakdown</h2><p>Your lowest practice area: <strong>{feedback.nextStep}</strong></p></div>
              {feedback.dimensions.map((dimension) => (
                <article className="dimension-row" key={dimension.label}>
                  <div className="dimension-heading"><strong>{dimension.label}</strong><span>{dimension.score === null ? "N/A" : <>{dimension.score}<small>/100</small></>}</span></div>
                  <div className="dimension-track"><span style={{ width: `${dimension.score ?? 0}%` }} /></div>
                  <p>{dimension.detail}</p>
                </article>
              ))}
              <p className="assessment-caveat"><Brain size={16} /> Grammar, confidence, and leadership are rough text signals, not language-aware assessments or personality judgments. Speaking pace is estimated from transcript words and microphone recording time, including pauses. IQ is not measured; no score is a validated hiring assessment.</p>
            </section>
            <div className="review-list">
              {feedback.answers.map(({ question, answer }, index) => {
                const saved = answer;
                return <article className="review-item" key={question}><span>QUESTION {index + 1}</span><h3>{question}</h3><p>{saved || "No answer saved for this question."}</p></article>;
              })}
            </div>
            <div className={`candidate-profile-status ${account ? "" : "candidate-profile-cta"}`}>
              <Check size={18} />
              <div>
                <strong>{storageError ? "Session not saved" : account ? "Session saved to your profile" : "Session saved in this browser"}</strong>
                <p>{storageError || (account
                  ? account.consentToCompanySharing
                    ? "This profile is saved locally. Company sharing is not active until a secure sharing service is connected."
                    : "Your profile and results are saved locally. You have not opted in to company sharing."
                  : "This result is saved locally. Register or log in to add it to your candidate profile and view your full performance history.")}</p>
              </div>
              {!account && <button type="button" onClick={() => openAuth("register")}>Create profile</button>}
            </div>
            {storageError && <p className="storage-error" role="alert">{storageError}</p>}
            <button className="primary-button full-button" onClick={restart}><RotateCcw size={17} /> Practice again</button>
            <button className="back-button feedback-home" onClick={() => setPage("home")}>Return to home</button>
          </div>
        </main>
      )}

      {page === "profile" && account && (
        <ProfilePage
          account={account}
          sessions={profileSessions}
          average={profileAverage}
          dimensions={profileDimensions}
          onLogout={logout}
          onNewSession={() => setPage("setup")}
          onViewResults={() => setPage("results")}
          storageError={storageError}
        />
      )}

      {page === "results" && account && (
        <ResultsPage
          sessions={profileSessions}
          average={profileAverage}
          onBack={() => setPage("profile")}
          onNewSession={() => setPage("setup")}
        />
      )}

      <AuthPage
        open={loginOpen}
        mode={authMode}
        onClose={() => setLoginOpen(false)}
        onModeChange={(mode) => { setAuthMode(mode); setAuthError(""); }}
        onSubmit={submitAuth}
        name={loginName}
        onNameChange={setLoginName}
        email={loginEmail}
        onEmailChange={setLoginEmail}
        password={loginPassword}
        onPasswordChange={setLoginPassword}
        companyConsent={candidateConsent}
        onCompanyConsentChange={setCandidateConsent}
        error={authError}
        busy={authBusy}
      />

      <footer>
        <button className="brand brand-button" onClick={() => setPage("home")}><span className="brand-icon"><Brain size={19} /></span><span>Mock<span className="brand-highlight">Mate</span></span></button>
        <p>Practice with purpose. Interview with confidence.</p>
        <span>© {new Date().getFullYear()} MockMate</span>
      </footer>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return <article className="feature-card"><div className="feature-icon">{icon}</div><h3>{title}</h3><p>{desc}</p></article>;
}

export default App;
