import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginRequest } from "../api/api";
import AuthShell from "../components/AuthShell";
import SocialAuthButtons from "../components/SocialAuthButtons";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // If the user was sent here from a protected page (like Booking),
  // go back to that page after logging in. Otherwise go to Home.
  const from = location.state && location.state.from;
  const redirectTo = from ? from.pathname + (from.search || "") : "/";
  const justRegistered = Boolean(location.state && location.state.registered);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({}); // messages under each field
  const [submitError, setSubmitError] = useState(null); // message from the backend
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined })); // clear that field's error
  }

  // Returns an object like { email: "Enter a valid email address." }
  function validate() {
    const found = {};
    if (!form.email.trim()) {
      found.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      found.email = "Enter a valid email address.";
    }
    if (!form.password) {
      found.password = "Password is required.";
    }
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setSubmitError(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return; // stop here if something is wrong

    setLoading(true);
    try {
      const token = await loginRequest(form.email.trim(), form.password);
      login(token); // saves the token (AuthContext) so the app knows we are logged in
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      variant="login"
      title="Welcome Back 👋"
      text="Log in to book courts, shop and join the community."
    >
      {justRegistered && (
        <p className="alert-ok">Account created. Please log in.</p>
      )}
      {submitError && (
        <p className="alert-error" role="alert">
          {submitError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="email@domain.com"
            className={`form-input ${errors.email ? "has-error" : ""}`}
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className={`form-input ${errors.password ? "has-error" : ""}`}
            value={form.password}
            onChange={handleChange}
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
          <div style={{ textAlign: "right", marginTop: 8 }}>
            <Link
              to="/forgot-password"
              style={{ fontSize: "0.85rem", color: "var(--sky)" }}
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <button type="submit" className="btn-auth" disabled={loading}>
          {loading ? "Logging in..." : "Log in →"}
        </button>

        <SocialAuthButtons />
      </form>

      <p className="auth-switch">
        No account yet? <Link to="/register">Sign Up</Link>
      </p>
    </AuthShell>
  );
}