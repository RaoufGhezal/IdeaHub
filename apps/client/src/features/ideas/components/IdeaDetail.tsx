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
      <IdeaComments
        ideaId={idea.id}
        initialComments={comments}
        onCountChange={(change) => setDelta((current) => current + change)}
      />
    </div>
  );
}
