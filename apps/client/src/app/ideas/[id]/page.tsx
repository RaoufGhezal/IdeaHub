import axios from "axios";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { IdeaDetail } from "@/features/ideas/components/IdeaDetail";
import { getComments, getIdea } from "@/features/ideas/services/idea.service";
import { formatDate } from "@/lib/format-date";

type Params = Promise<{ id: string }>;

export const instant = false;

async function findIdea(id: string) {
  try {
    return await getIdea(id);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404)
      return null;
    throw error;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const idea = await findIdea((await params).id);
  if (!idea) return { title: "Idea not found | IdeaHub" };
  return { title: `${idea.title} | IdeaHub`, description: idea.description };
}

export default async function IdeaDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const idea = await findIdea(id);
  if (!idea) notFound();
  const comments = await getComments(id);

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-20 pt-24 lg:px-0">
        <Link
          href="/#explore"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-ink"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current stroke-2"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          All ideas
        </Link>
        <IdeaDetail
          key={idea.id}
          idea={idea}
          comments={comments}
          dateLabel={formatDate(idea.createdAt)}
          pinned={idea.isFeatured}
        />
      </main>
      <Footer />
    </>
  );
}
