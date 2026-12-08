import { createContext, useContext, useState } from "react";

// The name we save the token under in the browser's localStorage.
// Everyone on the team must use this same name (the api helper in Step 2 reads it too).
export const TOKEN_KEY = "sweatify_token";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Read the saved token once when the app starts, so the user stays
  // logged in after refreshing the page.
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  // Step 2 (Login / Sign Up) will call this after the backend returns a token.
  function login(newToken) {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }

  const value = { token, isLoggedIn: Boolean(token), login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Any component can write:  const { isLoggedIn, logout } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
