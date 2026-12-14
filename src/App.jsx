
import { useState } from "react";
import {
  Mic,
  MicOff,
  Video,
  Code2,
  BriefcaseBusiness,
  Brain,
  Clock,
  ChevronRight,
  Sparkles,
  MessageSquare,
  CircleStop,
  Volume2,
} from "lucide-react";
import "./App.css";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

function App() {
  const [page, setPage] = useState("home");
  const [role, setRole] = useState("Frontend Developer");
  const [experience, setExperience] = useState("4+ Years");
  const [type, setType] = useState("Technical");
  const [listening, setListening] = useState(false);
  // const [transcript, setTranscript] = useState("");
  const {transcript, listening: speechListening, resetTranscript, browserSupportsSpeechRecognition,} = useSpeechRecognition();

  const startInterview = () => {
    setPage("interview");
    setListening(false);
    setTranscript("");
  };

  const endInterview = () => {
    setListening(false);
    setPage("feedback");
  };

  // const toggleMic = () => {
  //   setListening(!listening);
  // };
  const toggleMic = () => {
  if (speechListening) {
    SpeechRecognition.stopListening();
    setListening(false);
  } else {
    resetTranscript();

    SpeechRecognition.startListening({
      continuous: true,
      language: "en-IN",
    });

    setListening(true);
  }
};


  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon"><Brain size={23} /></div>
          <span>Mock<span className="brand-highlight">Mate</span></span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <button className="nav-button" onClick={() => setPage("setup")}>
            Start Practicing <ChevronRight size={16} />
          </button>
        </div>
      </nav>

      {page === "home" && (
        <main>
          <section className="hero-section">
            <div className="hero-content">
              <div className="announcement">
                <Sparkles size={15} /> AI-POWERED INTERVIEW PRACTICE
              </div>

              <h1>
                Your next opportunity
                <br />
                starts with <span>practice.</span>
              </h1>

              <p>
                Build confidence, improve your communication, and prepare
                for your dream job with realistic AI-powered mock interviews.
              </p>

              <div className="hero-actions">
                <button className="primary-button" onClick={() => setPage("setup")}>
                  Start Free Interview <ChevronRight size={18} />
                </button>
                <a href="#how-it-works" className="secondary-button">
                  Explore how it works
                </a>
              </div>

              <div className="trust-info">
                <div className="avatars">
                  <span>A</span><span>R</span><span>S</span>
                </div>
                <p>Practice at your own pace. Improve every day.</p>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-glow"></div>
              <div className="interview-card">
                <div className="card-top">
                  <span className="live-indicator"></span>
                  LIVE MOCK INTERVIEW
                  <span className="card-time">12:45</span>
                </div>

                <div className="ai-avatar">
                  <Brain size={54} />
                  <div className="sound-waves">
                    <i></i><i></i><i></i><i></i><i></i>
                  </div>
                </div>

                <h3>AI Interviewer</h3>
                <p>Tell me about your experience with React.js and how you optimize performance in large applications.</p>

                <div className="audio-bars">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <span key={i} style={{ height: `${12 + (i * 17 % 34)}px` }}></span>
                  ))}
                </div>

                <div className="card-footer">
                  <span><Mic size={15} /> Microphone ready</span>
                  <span className="active-tag">AI ACTIVE</span>
                </div>
              </div>

              <div className="floating-tag tag-one">
                <Sparkles size={17} /> Real-time feedback
              </div>
              <div className="floating-tag tag-two">
                <Code2 size={17} /> Technical questions
              </div>
            </div>
          </section>

          <section className="stats">
            <div><h2>01</h2><p>Choose your role</p></div>
            <div><h2>02</h2><p>Start your interview</p></div>
            <div><h2>03</h2><p>Get actionable feedback</p></div>
          </section>

          <section id="features" className="features-section">
            <div className="section-heading">
              <span>WHY MOCKMATE?</span>
              <h2>Prepare smarter. Perform better.</h2>
              <p>Everything you need to turn interview anxiety into confidence.</p>
            </div>

            <div className="feature-grid">
              <Feature icon={<Mic />} title="Voice-based interviews"
                desc="Answer questions naturally using your microphone." />
              <Feature icon={<Brain />} title="AI-powered questions"
                desc="Practice questions tailored to your role and experience." />
              <Feature icon={<MessageSquare />} title="Detailed feedback"
                desc="Identify strengths and areas where you can improve." />
            </div>
          </section>

          <section id="how-it-works" className="how-section">
            <h2>Your interview journey, simplified.</h2>
            <p>Select your role, speak confidently, and learn from feedback.</p>
            <button className="primary-button" onClick={() => setPage("setup")}>
              Get Started <ChevronRight size={18} />
            </button>
          </section>
        </main>
      )}

      {page === "setup" && (
        <main className="setup-page">
          <div className="setup-container">
            <button className="back-button" onClick={() => setPage("home")}>
              ← Back to home
            </button>

            <div className="section-heading">
              <span>LET'S GET STARTED</span>
              <h2>Set up your interview</h2>
              <p>Customize your interview to match your career goals.</p>
            </div>

            <div className="setup-card">
              <label>Target Job Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option>Frontend Developer</option>
                <option>React.js Developer</option>
                <option>MERN Stack Developer</option>
                <option>Full Stack Developer</option>
                <option>Software Engineer</option>
              </select>

              <label>Experience Level</label>
              <select value={experience} onChange={(e) => setExperience(e.target.value)}>
                <option>Fresher</option>
                <option>1-2 Years</option>
                <option>3-4 Years</option>
                <option>4+ Years</option>
                <option>5+ Years</option>
              </select>

              <label>Interview Type</label>
              <div className="type-options">
                {[
                  { name: "Technical", icon: <Code2 /> },
                  { name: "HR", icon: <BriefcaseBusiness /> },
                  { name: "Behavioral", icon: <Brain /> },
                ].map((item) => (
                  <button
                    key={item.name}
                    className={`type-option ${type === item.name ? "selected" : ""}`}
                    onClick={() => setType(item.name)}
                  >
                    {item.icon}
                    {item.name}
                  </button>
                ))}
              </div>

              <div className="interview-summary">
                <Clock size={17} />
                <span>Estimated duration: 15-20 minutes</span>
              </div>

              <button className="primary-button full-button" onClick={startInterview}>
                Start Mock Interview <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </main>
      )}

      {page === "interview" && (
        <main className="interview-page">
          <div className="interview-header">
            <div>
              <span className="eyebrow">MOCK INTERVIEW SESSION</span>
              <h2>{role} Interview</h2>
              <p>{experience} · {type} Round</p>
            </div>
            <button className="end-button" onClick={endInterview}>
              <CircleStop size={17} /> End Interview
            </button>
          </div>

          <div className="interview-layout">
            <div className="question-panel">
              <span className="question-label"><Sparkles size={15} /> AI INTERVIEWER</span>
              <div className="large-avatar"><Brain size={55} /></div>
              <h2>Welcome to your interview!</h2>
              <p>
                Tell me about yourself and your professional experience.
                Highlight your skills, projects, and what makes you a good fit
                for this role.
              </p>
              <div className="audio-bars">
                {Array.from({ length: 28 }).map((_, i) => (
                  <span key={i} style={{ height: `${10 + (i * 13 % 30)}px` }}></span>
                ))}
              </div>
              <span className="ai-status">AI Interviewer is ready</span>
            </div>

            <div className="answer-panel">
              <div className="answer-heading">
                <div>
                  <h3>Your Response</h3>
                  <p>Speak your answer using the microphone.</p>
                </div>
                <span className="record-status">
                  <i className={listening ? "recording" : ""}></i>
                  {listening ? "Listening" : "Not recording"}
                </span>
              </div>

              <div className="transcript-box">
                {transcript || "Your transcribed answer will appear here..."}
              </div>

              <div className="mic-container">
                <button className={`mic-button ${listening ? "mic-active" : ""}`} onClick={toggleMic}>
                  {listening ? <MicOff size={27} /> : <Mic size={27} />}
                </button>
                <p>{listening ? "Click to stop recording" : "Click to start speaking"}</p>
              </div>

              <button className="primary-button full-button" onClick={() => {
                setListening(false);
                setTranscript("");
              }}>
                Next Question <ChevronRight size={18} />
              </button>
              <p className="privacy-note"><Volume2 size={14} /> Your microphone is controlled by you.</p>
            </div>
          </div>
        </main>
      )}

      {page === "feedback" && (
        <main className="setup-page">
          <div className="feedback-card">
            <div className="feedback-icon"><Sparkles size={30} /></div>
            <span className="eyebrow">SESSION COMPLETED</span>
            <h1>Great effort!</h1>
            <p>Your mock interview has ended. Connect an AI evaluation service to generate your actual performance report.</p>
            <div className="feedback-placeholder">
              <h3>Your interview report</h3>
              <p>Performance score, communication, technical accuracy and improvement suggestions will appear here.</p>
            </div>
            <button className="primary-button full-button" onClick={() => setPage("setup")}>
              Practice Again <ChevronRight size={18} />
            </button>
            <button className="back-button" onClick={() => setPage("home")}>
              Return to home
            </button>
          </div>
        </main>
      )}

      <footer>
        <div className="brand">
          <div className="brand-icon"><Brain size={20} /></div>
          <span>Mock<span className="brand-highlight">Mate</span></span>
        </div>
        <p>Practice with purpose. Interview with confidence.</p>
        <span>© 2026 MockMate</span>
      </footer>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return (
    <div className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

export default App;
