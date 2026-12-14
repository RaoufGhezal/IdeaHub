import { api } from "@/lib/api";
import type { AuthResponse, AuthUser, RegisterInput } from "@/types/auth";

export const authService = {
  login(email: string, password: string) {
    return api.post<AuthResponse>("/auth/login", { email, password });
  },

  register(input: RegisterInput) {
    return api.post<AuthResponse>("/auth/register", input);
  },

  verifyEmail(email: string, code: string) {
    return api.post<AuthResponse>("/auth/verify-email", { email, code });
  },

  resendVerification(email: string) {
    return api.post<AuthResponse>("/auth/resend-verification", { email });
  },

  logout() {
    return api.post<string>("/auth/logout");
  },

  getCurrentUser() {
    return api.get<AuthUser>("/auth/me");
  },
};
