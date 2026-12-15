export type AuthMode = "login" | "register";

export interface AuthUser {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  avatar: string | null;
  bio: string | null;
  role: string;
}

export interface AuthResponse {
  message: string;
  user: AuthUser | null;
  email: string | null;
}

export interface RegisterInput {
  username: string;
  firstName?: string;
  lastName?: string;
  email: string;
  password: string;
}
