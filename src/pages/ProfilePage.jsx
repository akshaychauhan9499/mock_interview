import { ArrowRight, Check, UserRound } from "lucide-react";

function ProfilePage({ account, sessions, average, dimensions, onLogout, onNewSession, onViewResults, storageError }) {
  return (
    <main className="setup-page profile-page">
      <div className="profile-container">
        <div className="profile-page-heading">
          <div><span className="eyebrow">CANDIDATE PROFILE</span><h1>{account.name}</h1><p>{account.email}</p></div>
          <button className="secondary-action" onClick={onLogout}>Log out</button>
        </div>
        <section className="profile-overview">
          <div className="profile-identity">
            <span className="profile-avatar"><UserRound size={27} /></span>
            <div><h2>{sessions[0]?.role || account.role || "Add a practice session"}</h2><p>{sessions[0]?.experience || account.experience || "Choose your experience level"} · Candidate profile</p></div>
          </div>
          <div className="profile-metrics">
            <div><strong>{sessions.length}</strong><span>Sessions saved</span></div>
            <div><strong>{sessions.length ? `${average}/100` : "—"}</strong><span>Average score</span></div>
            <div><strong>{sessions.length ? `${Math.max(...sessions.map((session) => session.score.overall))}/100` : "—"}</strong><span>Best score</span></div>
          </div>
        </section>
        <section className="profile-skills">
          <div className="profile-section-heading"><div><span className="eyebrow">PERFORMANCE</span><h2>Skill averages</h2></div><p>Calculated across your saved sessions</p></div>
          {dimensions.length ? dimensions.map((dimension) => (
            <div className="profile-skill-row" key={dimension.label}>
              <div><strong>{dimension.label}</strong><span>{dimension.score === null ? "N/A" : `${dimension.score}/100`}</span></div>
              <div className="dimension-track"><span style={{ width: `${dimension.score ?? 0}%` }} /></div>
            </div>
          )) : <p className="profile-empty">Finish a practice session to see your scored performance here.</p>}
        </section>
        <section className="profile-history">
          <div className="profile-section-heading"><div><span className="eyebrow">YOUR PRACTICE</span><h2>Mock interview results</h2></div><span className="profile-result-count">{sessions.length} saved</span></div>
          <p className="profile-results-summary">{sessions.length ? "Review every completed mock interview, including your answers and scoring breakdown." : "Complete an interview to see its saved answers and score breakdown here."}</p>
          <div className="profile-results-actions">
            <button className="primary-button" onClick={onViewResults}>View all results <ArrowRight size={16} /></button>
            <button className="secondary-action" onClick={onNewSession}>New interview</button>
          </div>
        </section>
        <p className="profile-sharing-note"><Check size={15} /> {account.consentToCompanySharing ? "You consented to company sharing, but this profile is only stored in this browser; company sharing is not active until a secure service is connected." : "Your profile is private. You have not opted in to company sharing."}</p>
        {storageError && <p className="storage-error" role="alert">{storageError}</p>}
      </div>
    </main>
  );
}

export default ProfilePage;
