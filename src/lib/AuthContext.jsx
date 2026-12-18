import { useEffect, useState, useCallback } from "react";
import { AuthContext } from "./authStore";
import {
  apiRequest,
  refreshAccessToken,
  setAccessToken,
} from "./apiClient";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const data = await refreshAccessToken();
      if (active) {
        setUser(data?.user || null);
        setIsBootstrapping(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await apiRequest("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const register = useCallback(async ({ fullName, email, password, track, department }) => {
    const res = await apiRequest("/auth/register", {
      method: "POST",
      body: { fullName, email, password, track, department },
    });
    setAccessToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const res = await apiRequest("/auth/me", {
      method: "PATCH",
      body: patch,
    });
    setUser(res.data);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // Clear local session state even if network request fails
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isBootstrapping, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
