import { useCallback, useEffect, useState } from "react";
import { authApi } from "../api";
import { AuthContext } from "./contexts";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;
    authApi.getSession()
      .then((sessionUser) => {
        if (active) setUser(sessionUser);
      })
      .catch((error) => {
        if (active) setSessionError(error.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback((nextUser) => {
    setUser(nextUser);
    setSessionError("");
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setSessionError("");
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      sessionError,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
