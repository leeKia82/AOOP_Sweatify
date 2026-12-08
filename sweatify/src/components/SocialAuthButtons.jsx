import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { socialAuthRequest } from "../api/api";

export default function SocialAuthButtons() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loadingProvider, setLoadingProvider] = useState(null);
  const [error, setError] = useState(null);

  async function handleSocial(provider) {
    setError(null);
    setLoadingProvider(provider);
    try {
      const data = await socialAuthRequest(provider, {
        provider,
        demoEmail: `${provider}_user@sweatify.id`,
      });
      const token = data?.token || data?.accessToken || data?.jwt;
      if (!token) {
        throw new Error(`No token returned from ${provider} login.`);
      }
      login(token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingProvider(null);
    }
  }

  return (
    <div style={{ marginTop: 18 }}>
      <div
        style={{
          textAlign: "center",
          fontSize: "0.78rem",
          color: "var(--muted)",
          marginBottom: 12,
          textTransform: "uppercase",
          letterSpacing: "1px",
        }}
      >
        Or continue with
      </div>

      {error && (
        <p className="alert-error" style={{ marginBottom: 12 }} role="alert">
          {error}
        </p>
      )}

      <div style={{ display: "flex", gap: 10 }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ flex: 1 }}
          disabled={Boolean(loadingProvider)}
          onClick={() => handleSocial("google")}
        >
          {loadingProvider === "google" ? "Connecting..." : "Google"}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ flex: 1 }}
          disabled={Boolean(loadingProvider)}
          onClick={() => handleSocial("apple")}
        >
          {loadingProvider === "apple" ? "Connecting..." : "Apple"}
        </button>
      </div>
    </div>
  );
}