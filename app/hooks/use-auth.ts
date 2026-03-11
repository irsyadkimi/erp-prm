import React from "react";
import type { UserProfile } from "~/data/auth";

const AUTH_KEY = "majelis_erp_user";

export function useAuth() {
  const [user, setUser] = React.useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      return stored ? (JSON.parse(stored) as UserProfile) : null;
    } catch {
      return null;
    }
  });

  const login = (profile: UserProfile) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(profile));
    setUser(profile);
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
  };

  return { user, login, logout };
}
