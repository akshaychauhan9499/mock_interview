import { ArrowLeft, ArrowRight, ChevronRight, FileText } from "lucide-react";

function ResultsPage({ sessions, average, onBack, onNewSession }) {
  return (
    <main className="setup-page results-page">
      <div className="profile-container">
        <button className="back-button" onClick={onBack}><ArrowLeft size={16} /> Back to profile</button>
        <div className="results-heading">
          <div><span className="eyebrow">MOCK INTERVIEW RESULTS</span><h1>Your interview history</h1><p>Every completed mock interview, its score, skill breakdown, and your answers.</p></div>
          <button className="primary-button" onClick={onNewSession}>New interview <ArrowRight size={16} /></button>
        </div>
        <div className="profile-metrics results-metrics">
          <div><strong>{sessions.length}</strong><span>Interviews completed</span></div>
          <div><strong>{sessions.length ? `${average}/100` : "—"}</strong><span>Average score</span></div>
          <div><strong>{sessions.length ? `${Math.max(...sessions.map((session) => session.score.overall))}/100` : "—"}</strong><span>Best score</span></div>
        </div>
        <section className="results-list" aria-label="Saved mock interviews">
          {sessions.length ? sessions.map((session) => (
            <details className="profile-session result-session" key={session.id}>
              <summary>
                <span className="profile-session-info"><strong>{session.role}</strong><small>{session.interviewType} · {session.experience} · {new Date(session.completedAt).toLocaleString()}</small></span>
                <span className="profile-session-score">{session.score.overall}<small>/100</small></span>
                <ChevronRight className="profile-session-chevron" size={18} />
              </summary>
              <div className="profile-session-body">
                <div className="result-summary-row">
                  <span>{session.score.answered} of {session.score.answered + session.score.skipped} answered</span>
                  <span>Next focus: <strong>{session.score.nextStep}</strong></span>
                </div>
                <section className="result-dimensions" aria-label="Score breakdown">
                  <h3>Scoring breakdown</h3>
                  {session.score.dimensions.map((dimension) => (
                    <div className="profile-skill-row" key={dimension.label}>
                      <div><strong>{dimension.label}</strong><span>{dimension.score === null ? "N/A" : `${dimension.score}/100`}</span></div>
                      <div className="dimension-track"><span style={{ width: `${dimension.score ?? 0}%` }} /></div>
                      <p>{dimension.detail}</p>
                    </div>
                  ))}
                </section>
                <section className="result-answers" aria-label="Submitted answers">
                  <h3>Answers</h3>
                  {session.score.answers.map((item, index) => (
                    <article className="profile-answer" key={`${session.id}-${index}`}>
                      <span>QUESTION {index + 1}</span><h4>{item.question}</h4>
                      <p>{item.answer || "No answer provided."}</p>
                    </article>
                  ))}
                </section>
              </div>
            </details>
          )) : (
            <div className="profile-empty-state"><FileText size={24} /><h2>No results yet</h2><p>Complete a mock interview and its saved score, breakdown, and answers will appear here.</p><button className="primary-button" onClick={onNewSession}>Start practicing <ArrowRight size={16} /></button></div>
          )}
        </section>
        <p className="results-caveat">Scores are practice estimates from local text and microphone signals, not validated hiring assessments. Results are saved in this browser and are not synced to a server.</p>
      </div>
    </main>
  );
}

export default ResultsPage;
