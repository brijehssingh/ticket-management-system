import { createContext, useContext, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  function saveAuthentication(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);

    return data.user;
  }

  async function login(email, password) {
    const response = await api.post("/auth/login", { email, password });
    return saveAuthentication(response.data);
  }

  async function register(name, email, password) {
    const response = await api.post("/auth/register", { name, email, password });
    return saveAuthentication(response.data);
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
