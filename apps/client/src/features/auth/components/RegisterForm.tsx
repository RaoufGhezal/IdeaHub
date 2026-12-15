"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { safeNextPath } from "@/features/auth/lib/next-path";
import { getAuthError } from "@/features/auth/services/auth.service";
import { AuthDivider } from "./AuthLayout";
import {
  AuthError,
  AuthInput,
  AuthSubmitButton,
  PasswordInput,
} from "./AuthInputs";
import { GoogleAuthButton } from "./GoogleAuthButton";

export function RegisterForm({ next = "/" }: { next?: string }) {
  const { user, loading, register, verifyEmail, resendVerification } =
    useAuth();
  const router = useRouter();
  const destination = safeNextPath(next);
  const [form, setForm] = useState({
    username: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationStep, setVerificationStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmError, setConfirmError] = useState("");

  useEffect(() => {
    if (!loading && user) router.replace(destination);
  }, [loading, user, router, destination]);

  const set =
    (field: keyof typeof form) => (event: ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
      if (field === "password" || field === "confirmPassword")
        setConfirmError("");
    };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (form.password !== form.confirmPassword) {
      setConfirmError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const firstName = form.firstName.trim();
      const lastName = form.lastName.trim();
      const email = form.email.trim();
      await register({
        username: form.username.trim(),
        email,
        password: form.password,
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
      });
      setVerificationStep(true);
    } catch (cause) {
      setError(
        getAuthError(cause, "Could not create your account. Try again."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onVerify = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await verifyEmail(form.email.trim(), verificationCode.trim());
      router.replace(destination);
    } catch (cause) {
      setError(
        getAuthError(
          cause,
          "Could not verify your email. Check the code and try again.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const result = await resendVerification(form.email.trim());
      setNotice(result.message);
    } catch (cause) {
      setError(getAuthError(cause, "Could not resend the verification code."));
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationStep) {
    return (
      <form onSubmit={onVerify} className="space-y-4">
        <p className="text-sm leading-relaxed text-muted">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium text-ink">{form.email.trim()}</span>.
        </p>
        <AuthInput
          label="Verification code"
          name="verificationCode"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          autoFocus
          className="text-center text-lg font-medium tracking-[0.4em]"
          value={verificationCode}
          onChange={(event) => setVerificationCode(event.target.value)}
        />
        {notice && (
          <p role="status" className="text-sm text-green-700">
            {notice}
          </p>
        )}
        <AuthError message={error} />
        <AuthSubmitButton loading={submitting} loadingLabel="Verifying…">
          Verify email
        </AuthSubmitButton>
        <div className="flex items-center justify-between text-sm font-medium">
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setVerificationStep(false);
              setError("");
              setNotice("");
            }}
            className="text-muted transition-colors hover:text-ink disabled:opacity-60"
          >
            Change email
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={onResend}
            className="text-blue-strong transition-colors hover:text-blue disabled:opacity-60"
          >
            Resend code
          </button>
        </div>
      </form>
    );
  }

  return (
    <>
      <GoogleAuthButton />
      <AuthDivider label="or register with email" />

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthInput
            label="First name"
            name="firstName"
            autoComplete="given-name"
            value={form.firstName}
            onChange={set("firstName")}
          />
          <AuthInput
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            value={form.lastName}
            onChange={set("lastName")}
          />
        </div>
        <AuthInput
          label="Username"
          name="username"
          autoComplete="username"
          required
          value={form.username}
          onChange={set("username")}
        />
        <AuthInput
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={form.email}
          onChange={set("email")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            required
            value={form.password}
            onChange={set("password")}
          />
          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            autoComplete="new-password"
            required
            value={form.confirmPassword}
            onChange={set("confirmPassword")}
            error={confirmError}
          />
        </div>
        <AuthError message={error} />
        <div className="pt-1">
          <AuthSubmitButton
            loading={submitting}
            loadingLabel="Creating account…"
          >
            Create account
          </AuthSubmitButton>
        </div>
      </form>
    </>
  );
}
