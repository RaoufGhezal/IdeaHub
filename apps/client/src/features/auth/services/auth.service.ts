import axios from "axios";
import { api } from "@/lib/api";
import type {
  AuthResponse,
  AuthUser,
  RegisterInput,
} from "@/features/auth/types/auth";

export function getAuthError(cause: unknown, fallback: string) {
  if (axios.isAxiosError(cause)) {
    const data: unknown = cause.response?.data;
    if (data && typeof data === "object") {
      if ("detail" in data && typeof data.detail === "string") {
        return data.detail;
      }
      if ("message" in data && typeof data.message === "string") {
        return data.message;
      }
    }
  }
  return fallback;
}

export const authService = {
  login(email: string, password: string) {
    return api
      .post<AuthResponse>("/api/auth/login", { email, password })
      .then(({ data }) => data);
  },

  register(input: RegisterInput) {
    return api
      .post<AuthResponse>("/api/auth/register", input)
      .then(({ data }) => data);
  },

  verifyEmail(email: string, code: string) {
    return api
      .post<AuthResponse>("/api/auth/verify-email", { email, code })
      .then(({ data }) => data);
  },

  resendVerification(email: string) {
    return api
      .post<AuthResponse>("/api/auth/resend-verification", { email })
      .then(({ data }) => data);
  },

  logout() {
    return api.post<string>("/api/auth/logout").then(({ data }) => data);
  },

  getCurrentUser() {
    return api.get<AuthUser>("/api/users/me").then(({ data }) => data);
  },
};
