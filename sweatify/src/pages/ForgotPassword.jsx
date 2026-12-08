import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPasswordRequest } from "../api/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [previewToken, setPreviewToken] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setPreviewToken(null);

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPasswordRequest(email.trim());
      setSuccess(
        res?.message ||
          "Password reset instructions have been sent to your email."
      );
      if (res?.resetToken || res?.token) {
        setPreviewToken(res.resetToken || res.token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page">
      <div style={{ maxWidth: 460, margin: "0 auto" }}>
        <div className="section-label">Account Recovery</div>
        <h1 className="page-title" style={{ fontSize: "2rem" }}>
          Forgot Password
        </h1>
        <p className="page-sub">
          Enter your email address and we will generate a reset link for your Sweatify account.
        </p>

        <form className="profile-card" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="alert-error" style={{ marginBottom: 16 }} role="alert">
              {error}
            </p>
          )}
          {success && (
            <div className="alert-ok" style={{ marginBottom: 16 }}>
              <p>{success}</p>
              {previewToken && (
                <p style={{ marginTop: 8 }}>
                  Demo reset link:{" "}
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(previewToken)}`}
                    style={{ textDecoration: "underline", fontWeight: 700 }}
                  >
                    Click here to reset password
                  </Link>
                </p>
              )}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="fp-email">
              Email Address
            </label>
            <input
              id="fp-email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-lime btn-block"
            disabled={submitting}
          >
            {submitting ? "Sending..." : "Send Reset Link"}
          </button>

          <div style={{ marginTop: 18, textAlign: "center", fontSize: "0.9rem" }}>
            <Link to="/login" style={{ color: "var(--sky)" }}>
              ← Back to Login
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}