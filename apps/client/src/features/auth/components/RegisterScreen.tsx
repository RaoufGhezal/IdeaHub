"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthLayout } from "./AuthLayout";
import { RegisterForm } from "./RegisterForm";

export function RegisterScreen({ next }: { next: string }) {
  const [verifyingEmail, setVerifyingEmail] = useState<string | null>(null);

  if (verifyingEmail) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle={`Enter the 6-digit code we sent to ${verifyingEmail}.`}
      >
        <RegisterForm next={next} onVerificationChange={setVerifyingEmail} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      size="lg"
      title="Create your account"
      subtitle="Join the community to propose, vote on and discuss ideas."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={
              next !== "/"
                ? `/login?next=${encodeURIComponent(next)}`
                : "/login"
            }
            className="font-medium text-blue-strong transition-colors hover:text-blue"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm next={next} onVerificationChange={setVerifyingEmail} />
    </AuthLayout>
  );
}
