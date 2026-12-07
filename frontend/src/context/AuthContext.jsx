import { createContext, useContext, useEffect, useState } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("hg_token"));

  useEffect(() => {
    if (!localStorage.getItem("hg_token")) return;
    authApi.me().then((r) => setUser(r.data)).catch(() => localStorage.removeItem("hg_token")).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await authApi.login(email, password);
    localStorage.setItem("hg_token", data.access_token);
    setUser((await authApi.me()).data);
  };
  const register = async (name, email, password) => {
    await authApi.register({ name, email, password });
    await login(email, password);
  };
  const logout = () => {
    localStorage.removeItem("hg_token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}
