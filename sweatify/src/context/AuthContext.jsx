import { createContext, useContext, useEffect, useState } from "react";
import { getMe, mapUser } from "../api/api";

// The name we save the token under in the browser's localStorage.
export const TOKEN_KEY = "sweatify_token";

const AuthContext = createContext(null);

function parseJwtRole(token) {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const decoded = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
    const rawRole =
      decoded.role ||
      (Array.isArray(decoded.roles) ? decoded.roles[0] : null) ||
      (Array.isArray(decoded.authorities) ? decoded.authorities[0] : null);
    return rawRole ? String(rawRole).toUpperCase() : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_KEY))
  );

  useEffect(() => {
    let ignore = false;

    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    setAuthLoading(true);
    getMe()
      .then((data) => {
        if (!ignore) {
          setUser(mapUser(data));
          setAuthLoading(false);
        }
      })
      .catch(() => {
        if (!ignore) {
          const jwtRole = parseJwtRole(token);
          setUser(jwtRole ? { role: jwtRole } : null);
          setAuthLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [token]);

  function login(accessToken, authUser) {
    localStorage.setItem(TOKEN_KEY, accessToken);
    if (authUser) setUser(mapUser(authUser));
    setToken(accessToken);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }

  const role = user?.role || (token ? parseJwtRole(token) : null) || "USER";
  const isAdmin = role === "ADMIN" || role === "ROLE_ADMIN";

  const value = {
    token,
    user,
    role,
    isAdmin,
    authLoading,
    isLoggedIn: Boolean(token),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}