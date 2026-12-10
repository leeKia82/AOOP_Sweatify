import "../pages/Auth.css";

// The card shared by Login and Register: background blobs, logo, title,
// the (not yet working) Google/Apple buttons and the "or" divider.
// "variant" only changes the blob colors ("login" or "register").
export default function AuthShell({ variant, title, text, children }) {
  return (
    <main className="auth-wrapper">
      <div className="auth-bg" aria-hidden="true">
        <div className={`auth-blob blob1 ${variant}`} />
        <div className={`auth-blob blob2 ${variant}`} />
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          Sweat<span>ify</span>
        </div>
        <div className="auth-subtitle">#1 Sports Platform in Indonesia</div>
        <h1 className="auth-title">{title}</h1>
        <p className="auth-text">{text}</p>

        {/* Social login is not part of the API yet, so these are disabled. */}
        {/* <div className="social-btns">
          <button type="button" className="social-btn" disabled title="Coming soon">
            🔵 Google
          </button>
          <button type="button" className="social-btn" disabled title="Coming soon">
            ⚫ Apple
          </button>
        </div>
        <div className="or-divider">or</div> */}

        {children}
      </div>
    </main>
  );
}
