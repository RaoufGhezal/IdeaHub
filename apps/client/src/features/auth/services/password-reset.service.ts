import { api } from "@/lib/api";

export async function requestPasswordReset(email: string): Promise<void> {
  await api.post("/api/auth/forgot-password", { email });
}

export async function resetPassword(input: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<void> {
  await api.post("/api/auth/reset-password", input);
}
