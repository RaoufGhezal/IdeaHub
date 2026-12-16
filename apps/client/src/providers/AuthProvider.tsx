"use client";

import axios from "axios";
import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "@/features/auth/hooks/useAuth";
import { authService } from "@/features/auth/services/auth.service";
import type { AuthUser, RegisterInput } from "@/features/auth/types/auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    authService
      .getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (axios.isAxiosError(cause) && cause.response?.status === 401) {
          setUser(null);
          return;
        }
        setError(
          cause instanceof Error
            ? cause.message
            : "Could not load your account.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const result = await authService.login(email, password);
    setUser(result.user);
    return result;
  };

  const register = (input: RegisterInput) => authService.register(input);

  const verifyEmail = async (email: string, code: string) => {
    const result = await authService.verifyEmail(email, code);
    setUser(result.user);
    return result;
  };

  const resendVerification = (email: string) =>
    authService.resendVerification(email);

  const refreshUser = async () => {
    setUser(await authService.getCurrentUser());
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (cause) {
      if (!axios.isAxiosError(cause) || cause.response?.status !== 401) {
        throw cause;
      }
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        verifyEmail,
        resendVerification,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
