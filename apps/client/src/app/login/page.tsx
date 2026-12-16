import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in | IdeaHub",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const requestedNext = Array.isArray(params.next)
    ? params.next[0]
    : params.next;
  const next =
    requestedNext?.startsWith("/") &&
    !requestedNext.startsWith("//") &&
    !requestedNext.startsWith("/\\")
      ? requestedNext
      : "/";
  const proposing = next.startsWith("/propose");

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={
        proposing
          ? "Sign in to share your idea with the community."
          : "Sign in to share, vote on and discuss ideas."
      }
      footer={
        <>
          New to IdeaHub?{" "}
          <Link
            href={
              next !== "/"
                ? `/register?next=${encodeURIComponent(next)}`
                : "/register"
            }
            className="font-medium text-blue-strong transition-colors hover:text-blue"
          >
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthLayout>
  );
}
