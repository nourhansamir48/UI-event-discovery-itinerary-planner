import { createContext, useContext, useState } from "react";
import { getUsers, saveUsers } from "../data/storage";

const CURRENT_USER_KEY = "gatherCurrentUser";

export const DEMO_USER = {
  name: "Demo User",
  email: "demo@gather.com",
  password: "demo123",
};

const AuthContext = createContext(null);

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)) || null;
  } catch {
    return null;
  }
}

function ensureDemoUser() {
  const users = getUsers();
  if (!users.some((u) => u.email === DEMO_USER.email)) {
    saveUsers([...users, DEMO_USER]);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    ensureDemoUser();
    return readSession();
  });

  function login(email, password) {
    const found = getUsers().find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password,
    );
    if (!found) return { ok: false, error: "Incorrect email or password." };
    const session = { name: found.name, email: found.email };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(session));
    setUser(session);
    return { ok: true };
  }

  function register(name, email, password) {
    const errors = {};
    const cleanEmail = email.trim().toLowerCase();
    const users = getUsers();
    if (name.trim().length < 2)
      errors.name = "Full name must be at least 2 characters.";
    if (cleanEmail === "") errors.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(cleanEmail))
      errors.email = "Please enter a valid email.";
    else if (users.some((u) => u.email === cleanEmail))
      errors.email = "This email is already registered.";
    if (password.length < 6)
      errors.password = "Password must be at least 6 characters.";
    if (Object.keys(errors).length > 0) return { ok: false, errors };

    saveUsers([...users, { name: name.trim(), email: cleanEmail, password }]);
    const session = { name: name.trim(), email: cleanEmail };
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(session));
    setUser(session);
    return { ok: true };
  }

  function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  }

  const value = { user, isAuthenticated: Boolean(user), login, register, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}