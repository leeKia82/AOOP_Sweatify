import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { registerRequest } from "../api/api";
import AuthShell from "../components/AuthShell";
import SocialAuthButtons from "../components/SocialAuthButtons";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?\d{8,15}$/; // digits only, 8 to 15 long, optional + at the start

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  function validate() {
    const found = {};
    if (!form.firstName.trim()) {
      found.firstName = "First name is required.";
    }
    if (!form.email.trim()) {
      found.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      found.email = "Enter a valid email address.";
    }
    if (!form.phone.trim()) {
      found.phone = "Phone number is required.";
    } else if (!PHONE_PATTERN.test(form.phone.replace(/[\s-]/g, ""))) {
      found.phone = "Enter a valid phone number, like 081234567890.";
    }
    if (!form.password) {
      found.password = "Password is required.";
    } else if (form.password.length < 8) {
      found.password = "Password must be at least 8 characters.";
    }
    return found;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const token = await registerRequest({
        // The design has two name fields; the API takes one "name".
        name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        email: form.email.trim(),
        phone: form.phone.replace(/[\s-]/g, ""),
        password: form.password,
      });

      if (token) {
        // The backend logged us in already: save the token and go to Home.
        login(token);
        navigate("/", { replace: true });
      } else {
        // No token: send the user to the login page with a success message.
        navigate("/login", { replace: true, state: { registered: true } });
      }
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function field(name, label, props) {
    return (
      <div className="form-group">
        <label className="form-label" htmlFor={name}>
          {label}
        </label>
        <input
          id={name}
          name={name}
          className={`form-input ${errors[name] ? "has-error" : ""}`}
          value={form[name]}
          onChange={handleChange}
          {...props}
        />
        {errors[name] && <p className="field-error">{errors[name]}</p>}
      </div>
    );
  }

  return (
    <AuthShell
      variant="register"
      title="Create a Free Account 🚀"
      text="Join thousands of sports lovers."
    >
      {submitError && (
        <p className="alert-error" role="alert">
          {submitError}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="name-row">
          {field("firstName", "First name", {
            type: "text",
            autoComplete: "given-name",
            placeholder: "First name...",
          })}
          {field("lastName", "Last name", {
            type: "text",
            autoComplete: "family-name",
            placeholder: "Last name...",
          })}
        </div>
        {field("email", "Email", {
          type: "email",
          autoComplete: "email",
          placeholder: "email@domain.com",
        })}
        {field("phone", "Phone number", {
          type: "tel",
          autoComplete: "tel",
          placeholder: "+62 812...",
        })}
        {field("password", "Password", {
          type: "password",
          autoComplete: "new-password",
          placeholder: "Min. 8 characters",
        })}

        <button type="submit" className="btn-auth orange" disabled={loading}>
          {loading ? "Creating account..." : "Create Account →"}
        </button>

        <SocialAuthButtons />
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}