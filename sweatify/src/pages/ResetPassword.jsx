import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPasswordRequest } from "../api/api";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get("token") || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!token.trim()) {
      setError("Reset token is required.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordRequest({
        token: token.trim(),
        newPassword,
      });
      setSuccess("Password has been reset successfully. Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);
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
          Reset Password
        </h1>
        <p className="page-sub">
          Enter your reset token and choose a new password for your account.
        </p>

        <form className="profile-card" onSubmit={handleSubmit} noValidate>
          {error && (
            <p className="alert-error" style={{ marginBottom: 16 }} role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="alert-ok" style={{ marginBottom: 16 }}>
              {success}
            </p>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="rp-token">
              Reset Token
            </label>
            <input
              id="rp-token"
              type="text"
              className="form-input"
              placeholder="Paste token from reset link"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rp-new">
              New Password
            </label>
            <input
              id="rp-new"
              type="password"
              className="form-input"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="rp-confirm">
              Confirm New Password
            </label>
            <input
              id="rp-confirm"
              type="password"
              className="form-input"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-lime btn-block"
            disabled={submitting}
          >
            {submitting ? "Updating..." : "Save New Password"}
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