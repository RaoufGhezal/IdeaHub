import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { safeNextPath, withNext } from "@/features/auth/lib/next-path";

export const metadata: Metadata = {
  title: "Create account | IdeaHub",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(
    Array.isArray(params.next) ? params.next[0] : params.next,
  );

  return (
    <AuthLayout
      size="lg"
      title="Create your account"
      subtitle="Join the community to propose, vote on and discuss ideas."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={withNext("/login", next)}
            className="font-medium text-blue-strong transition-colors hover:text-blue"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm next={next} />
    </AuthLayout>
  );
}
