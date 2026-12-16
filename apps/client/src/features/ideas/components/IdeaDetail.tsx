"use client";

import { useState } from "react";
import { IdeaComments } from "@/features/comments/components/IdeaComments";
import type { Idea, IdeaComment } from "@/features/ideas/types/idea";
import { IdeaPost } from "./IdeaPost";

interface IdeaDetailProps {
  idea: Idea;
  comments: IdeaComment[];
  dateLabel?: string;
  pinned?: boolean;
}

export function IdeaDetail({
  idea,
  comments,
  dateLabel,
  pinned,
}: IdeaDetailProps) {
  const [delta, setDelta] = useState(0);

  return (
    <div className="space-y-10">
      <IdeaPost
        idea={idea}
        commentsCount={Math.max(0, idea.commentsCount + delta)}
        dateLabel={dateLabel}
        pinned={pinned}
      />
      {idea.status === "approved" ? (
        <IdeaComments
          ideaId={idea.id}
          initialComments={comments}
          onCountChange={(change) => setDelta((current) => current + change)}
        />
      ) : (
        <p
          id="comments"
          className="rounded-xl border border-line bg-white p-5 text-sm text-muted"
        >
          {idea.status === "rejected"
            ? "Comments are unavailable for rejected ideas."
            : "Comments are available after this idea is approved."}
        </p>
      )}
    </div>
  );
}
