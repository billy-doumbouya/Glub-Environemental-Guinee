// src/hooks/useAuth.js
// Hook personnalisé pour gérer l'état d'authentification

import { useState, useCallback, useRef, createContext, useContext } from "react";
import { authService } from "../../api/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const sessionCheckRef = useRef(null);

  const checkSession = useCallback(() => {
    if (sessionChecked) return Promise.resolve(isAdmin);
    if (sessionCheckRef.current) return sessionCheckRef.current;

    setLoading(true);
    sessionCheckRef.current = authService
      .me()
      .then(() => {
        setIsAdmin(true);
        return true;
      })
      .catch(() => {
        setIsAdmin(false);
        return false;
      })
      .finally(() => {
        setSessionChecked(true);
        setLoading(false);
        sessionCheckRef.current = null;
      });

    return sessionCheckRef.current;
  }, [isAdmin, sessionChecked]);

  const login = async (password) => {
    const res = await authService.login(password);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("ongceg_auth_redirected");
    }
    setIsAdmin(true);
    setSessionChecked(true);
    return res;
  };

  const logout = async () => {
    await authService.logout();
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("ongceg_auth_redirected");
    }
    setIsAdmin(false);
    setSessionChecked(true);
  };

  return (
    <AuthContext.Provider
      value={{ isAdmin, loading, sessionChecked, checkSession, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans AuthProvider");
  return ctx;
};
