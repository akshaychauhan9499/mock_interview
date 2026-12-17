import { ArrowRight, UserRound, X } from "lucide-react";

function AuthPage({
  open,
  mode,
  onClose,
  onModeChange,
  onSubmit,
  name,
  onNameChange,
  email,
  onEmailChange,
  password,
  onPasswordChange,
  companyConsent,
  onCompanyConsentChange,
  error,
  busy,
}) {
  if (!open) return null;

  return (
    <div className="login-overlay" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close account form"><X size={18} /></button>
        <span className="login-icon"><UserRound size={24} /></span>
        <span className="eyebrow">YOUR CANDIDATE PROFILE</span>
        <div className="auth-tabs" role="tablist" aria-label="Account action">
          <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "selected" : ""} onClick={() => onModeChange("login")}>Log in</button>
          <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "selected" : ""} onClick={() => onModeChange("register")}>Register</button>
        </div>
        <h2 id="login-title">{mode === "register" ? "Create your profile" : "Welcome back"}</h2>
        <p>{mode === "register" ? "Create a profile to save and review your interview performance." : "Log in to see your saved profile and practice history."}</p>
        <form onSubmit={onSubmit}>
          {mode === "register" && (
            <>
              <label htmlFor="login-name">Full name</label>
              <input id="login-name" type="text" value={name} onChange={(event) => onNameChange(event.target.value)} placeholder="Enter your full name" autoComplete="name" required />
            </>
          )}
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" value={email} onChange={(event) => onEmailChange(event.target.value)} placeholder="you@example.com" autoComplete="email" required />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" value={password} onChange={(event) => onPasswordChange(event.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={mode === "register" ? 8 : undefined} required />
          {mode === "register" && (
            <label className="consent-checkbox">
              <input type="checkbox" checked={companyConsent} onChange={(event) => onCompanyConsentChange(event.target.checked)} />
              <span>I agree to share my candidate profile with companies looking for strong candidates.</span>
            </label>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="primary-button full-button" type="submit" disabled={busy}>{busy ? "Please wait..." : mode === "register" ? "Create profile" : "Log in"} <ArrowRight size={17} /></button>
        </form>
        <small className="login-privacy">This prototype stores profiles and a password verifier in this browser only. It is not secure cross-device authentication; use a backend for production accounts.</small>
      </section>
    </div>
  );
}

export default AuthPage;
