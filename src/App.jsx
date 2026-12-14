import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Brain, BriefcaseBusiness, Check, ChevronRight,
  CircleStop, Clock3, Code2, FileText, Mic, MicOff, MessageCircle,
  RotateCcw, Sparkles, Target, Volume2, WandSparkles,
} from "lucide-react";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";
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
  const [sessionStartedAt, setSessionStartedAt] = useState(null);

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
  } = useSpeechRecognition();

  const questions = useMemo(() => QUESTION_BANK[type], [type]);
  const currentQuestion = questions[questionIndex];
  const answeredCount = answers.filter((item) => item.answer.trim()).length;
  const durationMinutes = sessionStartedAt
    ? Math.max(1, Math.round((Date.now() - sessionStartedAt) / 60000))
    : 0;

  useEffect(() => {
    if (transcript) setAnswerDraft(transcript);
  }, [transcript]);

  useEffect(() => {
    return () => {
      SpeechRecognition.abortListening();
    };
  }, []);

  const beginInterview = () => {
    setQuestionIndex(0);
    setAnswers([]);
    setAnswerDraft("");
    setVoiceError("");
    resetTranscript();
    setSessionStartedAt(Date.now());
    setPage("interview");
  };

  const stopVoice = () => {
    SpeechRecognition.stopListening();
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

  const saveCurrentAnswer = () => {
    const next = [...answers];
    next[questionIndex] = {
      question: currentQuestion,
      answer: answerDraft.trim(),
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
    resetTranscript();
  };

  const finishInterview = () => {
    stopVoice();
    saveCurrentAnswer();
    setPage("feedback");
  };

  const restart = () => {
    setPage("setup");
    setAnswers([]);
    setAnswerDraft("");
    setQuestionIndex(0);
    resetTranscript();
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
        </nav>
      </header>

      {page === "home" && (
        <main>
          <section className="hero-section">
            <div className="hero-content">
              <div className="announcement"><Sparkles size={15} /> YOUR PERSONAL INTERVIEW PRACTICE SPACE</div>
              <h1>Make your next interview your <span>best one.</span></h1>
              <p>Practice answering real-world interview questions, speak your answers out loud, and review your responses in one focused workspace.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => setPage("setup")}>Build my practice session <ArrowRight size={18} /></button>
                <a href="#how-it-works" className="secondary-button">See how it works</a>
              </div>
              <div className="trust-info"><span className="trust-icon"><Check size={16} /></span><p>Self-paced practice · Voice or keyboard · No account required</p></div>
            </div>
            <div className="hero-visual">
              <div className="visual-glow" />
              <div className="interview-card">
                <div className="card-top"><span className="live-indicator" /> PRACTICE SESSION <span className="card-time">01 / 06</span></div>
                <div className="ai-avatar"><Brain size={49} /><div className="sound-waves"><i /><i /><i /><i /><i /></div></div>
                <h3>Your AI interview coach</h3>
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
              <Feature icon={<Brain />} title="Role-based questions" desc="Choose a job role, experience level, and interview type to get a focused set of practice questions." />
              <Feature icon={<MessageCircle />} title="Review your responses" desc="See the questions you answered and revisit your written or transcribed responses after the session." />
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
              <button className="primary-button full-button" onClick={beginInterview}>Start mock interview <ArrowRight size={18} /></button>
              <p className="setup-note">You can use your microphone or type your answers. Microphone access is requested only when you start voice input.</p>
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
              <span className="question-label"><Sparkles size={15} /> YOUR QUESTION</span>
              <div className="large-avatar"><Brain size={52} /></div>
              <span className="question-count">QUESTION {questionIndex + 1} OF {questions.length}</span>
              <h2>{currentQuestion}</h2>
              <p>Take a moment to structure your thoughts. Aim to give a clear answer with a specific example where possible.</p>
              <div className="question-tip"><WandSparkles size={17} /><span>Tip: Explain the context, your approach, and the outcome.</span></div>
            </section>
            <section className="answer-panel">
              <div className="answer-heading"><div><h3>Your answer</h3><p>Speak or type your response below.</p></div><span className={`record-status ${listening ? "is-recording" : ""}`}><i />{listening ? "Listening" : "Ready"}</span></div>
              <textarea className="transcript-box" value={answerDraft} onChange={(event) => setAnswerDraft(event.target.value)} placeholder="Your answer will appear here when you speak. You can also type directly..." />
              <div className="voice-controls">
                <button className={`mic-button ${listening ? "mic-active" : ""}`} onClick={toggleMicrophone} aria-label={listening ? "Stop microphone" : "Start microphone"}>{listening ? <MicOff size={23} /> : <Mic size={23} />}</button>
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
            <p>Take a look at the answers you captured. This review summarizes your practice; it is not an AI-generated assessment.</p>
            <div className="feedback-stats">
              <div><strong>{answeredCount}</strong><span>Answered</span></div>
              <div><strong>{questions.length - answeredCount}</strong><span>Skipped</span></div>
              <div><strong>{questions.length}</strong><span>Total</span></div>
            </div>
            <div className="review-list">
              {questions.map((question, index) => {
                const saved = answers[index]?.answer || "";
                return <article className="review-item" key={question}><span>QUESTION {index + 1}</span><h3>{question}</h3><p>{saved || "No answer saved for this question."}</p></article>;
              })}
            </div>
            <button className="primary-button full-button" onClick={restart}><RotateCcw size={17} /> Practice again</button>
            <button className="back-button feedback-home" onClick={() => setPage("home")}>Return to home</button>
          </div>
        </main>
      )}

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
