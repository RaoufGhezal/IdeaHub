import type { Metadata } from "next";
import { RegisterScreen } from "@/features/auth/components/RegisterScreen";

export const metadata: Metadata = {
  title: "Create account | IdeaHub",
};

export default async function RegisterPage({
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

  return <RegisterScreen next={next} />;
}
