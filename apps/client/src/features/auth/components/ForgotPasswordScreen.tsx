"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import axios from "axios";
import {
  requestPasswordReset,
  resetPassword,
} from "@/features/auth/services/password-reset.service";
import { AuthLayout } from "./AuthLayout";
import {
  AuthError,
  AuthInput,
  AuthSubmitButton,
  PasswordInput,
} from "./AuthInputs";
type Step = "request" | "verify" | "done";

export function ForgotPasswordScreen() {
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const onRequest = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (password !== confirm) {
      setConfirmError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await requestPasswordReset(email.trim());
      setStep("verify");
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
        setError("Could not send the verification code. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const verify = async (value: string) => {
    if (submitting) return;
    if (value.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await resetPassword({
        email: email.trim(),
        code: value,
        newPassword: password,
      });
      setStep("done");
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
        setError("That code didn’t work. Check it and try again.");
      }
      setCode("");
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
      await requestPasswordReset(email.trim());
      setNotice("We sent you a new code.");
      setCooldown(30);
      setCode("");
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

  if (step === "done") {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="You can now sign in with your new password."
      >
        <Link
          href="/login"
          className="flex h-11 w-full items-center justify-center rounded-lg bg-blue-strong px-4 text-sm font-medium text-white transition-colors hover:bg-blue"
        >
          Sign in
        </Link>
      </AuthLayout>
    );
  }

  if (step === "verify") {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle={`Enter the 6-digit code we sent to ${email.trim()}.`}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void verify(code);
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
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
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
          {error && (
            <p role="alert" className="text-center text-sm text-red-700">
              {error}
            </p>
          )}

          <AuthSubmitButton loading={submitting} loadingLabel="Resetting…">
            Reset password
          </AuthSubmitButton>

          <div className="space-y-1 text-center text-sm">
            <p className="text-muted">
              Didn’t get a code?{" "}
              <button
                type="button"
                onClick={onResend}
                disabled={submitting || cooldown > 0}
                className="font-medium text-blue-strong transition-colors hover:text-blue disabled:cursor-not-allowed disabled:text-muted disabled:hover:text-muted"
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
                setStep("request");
                setCode("");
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
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and choose a new password. We’ll send a code to confirm it’s you."
      footer={
        <>
          Remembered it?{" "}
          <Link
            href="/login"
            className="font-medium text-blue-strong transition-colors hover:text-blue"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onRequest} className="space-y-4">
        <AuthInput
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          autoFocus
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <PasswordInput
          label="New password"
          name="newPassword"
          autoComplete="new-password"
          required
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setConfirmError("");
          }}
        />
        <PasswordInput
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(event) => {
            setConfirm(event.target.value);
            setConfirmError("");
          }}
          error={confirmError}
        />
        <AuthError message={error} />
        <div className="pt-1">
          <AuthSubmitButton loading={submitting} loadingLabel="Sending code…">
            Send verification code
          </AuthSubmitButton>
        </div>
      </form>
    </AuthLayout>
  );
}
