"use client";

import axios from "axios";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { AuthDivider } from "./AuthLayout";
import {
  AuthError,
  AuthInput,
  AuthSubmitButton,
  PasswordInput,
} from "./AuthInputs";
import { GoogleAuthButton } from "./GoogleAuthButton";

export function LoginForm({ next = "/" }: { next?: string }) {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const destination =
    next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
      ? next
      : "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) router.replace(destination);
  }, [loading, user, router, destination]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await login(email.trim(), password);
      router.replace(destination);
    } catch (cause) {
      if (
        axios.isAxiosError(cause) &&
        typeof cause.response?.data?.detail === "string"
      ) {
        setError(cause.response.data.detail);
      } else if (
        axios.isAxiosError(cause) &&
        typeof cause.response?.data?.message === "string"
      ) {
        setError(cause.response.data.message);
      } else {
        setError("Could not sign in. Check your details and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <GoogleAuthButton />
      <AuthDivider label="or continue with email" />

      <form onSubmit={onSubmit} className="space-y-4">
        <AuthInput
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          labelAction={
            <Link
              href="/forgot-password"
              className="rounded text-[13px] font-medium text-blue-strong transition-colors hover:text-blue"
            >
              Forgot password?
            </Link>
          }
        />
        <AuthError message={error} />
        <div className="pt-1">
          <AuthSubmitButton loading={submitting} loadingLabel="Signing in…">
            Sign in
          </AuthSubmitButton>
        </div>
      </form>
    </>
  );
}
