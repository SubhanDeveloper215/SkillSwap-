import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

// AuthContext lets any component read the logged-in user and
// call login/register/logout without prop-drilling.
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, restore the session from localStorage.
  useEffect(() => {
    const stored = localStorage.getItem("skillswap_user");
    if (stored) setUser(JSON.parse(stored));
    setLoading(false);
  }, []);

  // Save the user (with token) both in state and localStorage.
  const saveUser = (data) => {
    localStorage.setItem("skillswap_user", JSON.stringify(data));
    setUser(data);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/users/login", { email, password });
    saveUser(data);
    return data;
  };

  const register = async (form) => {
    const { data } = await api.post("/users/register", form);
    saveUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("skillswap_user");
    setUser(null);
  };

  // Merge updated profile fields into the cached user (keeps the token).
  const updateUser = (patch) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem("skillswap_user", JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Handy hook so components can do: const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);
