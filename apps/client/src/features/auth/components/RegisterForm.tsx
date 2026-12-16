"use client";

import axios from "axios";
import { useEffect, useState, type FormEvent } from "react";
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

interface RegisterFormProps {
  next?: string;
  onVerificationChange?: (email: string | null) => void;
}

export function RegisterForm({
  next = "/",
  onVerificationChange,
}: RegisterFormProps) {
  const { user, loading, register, verifyEmail, resendVerification } =
    useAuth();
  const router = useRouter();
  const destination =
    next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
      ? next
      : "/";

  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationStep, setVerificationStep] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmError, setConfirmError] = useState("");

  useEffect(() => {
    if (!loading && user) router.replace(destination);
  }, [loading, user, router, destination]);

  useEffect(() => {
    onVerificationChange?.(verificationStep ? email.trim() : null);
  }, [verificationStep, email, onVerificationChange]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });
      setVerificationStep(true);
      setCooldown(30);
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
        setError("Could not create your account. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const verify = async (code: string) => {
    if (submitting) return;
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const result = await verifyEmail(email.trim(), code);
      if (result.user) {
        router.replace(destination);
      } else {
        setError("Could not verify your email.");
      }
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
        setError("That code didn't work. Check it and try again.");
      }
      setVerificationCode("");
    } finally {
      setSubmitting(false);
    }
  };

  const onResend = async () => {
    if (submitting || cooldown > 0) return;

    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      const result = await resendVerification(email.trim());
      setNotice(result.message);
      setCooldown(30);
      setVerificationCode("");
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
        setError("Could not resend the verification code.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (verificationStep) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          verify(verificationCode);
        }}
        className="space-y-5"
      >
        <AuthInput
          label="Verification code"
          name="verificationCode"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          required
          autoFocus
          value={verificationCode}
          onChange={(event) => {
            setVerificationCode(
              event.target.value.replace(/\D/g, "").slice(0, 6),
            );
            if (error) setError("");
          }}
          className="text-center text-lg font-medium tracking-[0.4em]"
          error={error}
        />

        {notice && (
          <p role="status" className="text-center text-sm text-green-700">
            {notice}
          </p>
        )}

        <AuthSubmitButton loading={submitting} loadingLabel="Verifying...">
          Verify email
        </AuthSubmitButton>

        <div className="space-y-1 text-center text-sm">
          <p className="text-muted">
            Didn&apos;t get a code?{" "}
            <button
              type="button"
              onClick={onResend}
              disabled={submitting || cooldown > 0}
              className="font-medium text-blue-strong transition-colors hover:text-blue disabled:cursor-not-allowed disabled:text-muted"
            >
              {cooldown > 0
                ? `Resend in ${Math.floor(cooldown / 60)}:${String(cooldown % 60).padStart(2, "0")}`
                : "Resend code"}
            </button>
          </p>
          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setVerificationStep(false);
              setVerificationCode("");
              setCooldown(0);
              setError("");
              setNotice("");
            }}
            className="font-medium text-muted transition-colors hover:text-ink disabled:opacity-60"
          >
            Use a different email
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
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
          <AuthInput
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
          />
        </div>
        <AuthInput
          label="Username"
          name="username"
          autoComplete="username"
          required
          value={username}
          onChange={(event) => setUsername(event.target.value)}
        />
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
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setConfirmError("");
            }}
          />
          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setConfirmError("");
            }}
            error={confirmError}
          />
        </div>
        <AuthError message={error} />
        <div className="pt-1">
          <AuthSubmitButton
            loading={submitting}
            loadingLabel="Creating account..."
          >
            Create account
          </AuthSubmitButton>
        </div>
      </form>
    </>
  );
}
