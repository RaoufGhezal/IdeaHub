import type { CSSProperties } from "react";
import Link from "next/link";
import { IdeaStats } from "@/features/ideas/components/IdeaStats";
import type { Idea } from "@/features/ideas/types/idea";
import type { Slot } from "./hero-layout";

const TONES = {
  light: {
    card: "bg-surface text-ink",
    label: "text-blue-strong",
    meta: "text-muted",
  },
  dark: {
    card: "bg-navy text-white ring-1 ring-inset ring-white/10",
    label: "text-white/80",
    meta: "text-white/65",
  },
  blue: {
    card: "bg-blue-strong text-white",
    label: "text-white/85",
    meta: "text-white/85",
  },
};

export function HeroCard({ idea, slot }: { idea: Idea; slot: Slot }) {
  const { x, y, r } = slot.from;
  const style = {
    "--x": `${x}%`,
    "--y": `${y}%`,
    "--r": `${r}deg`,
  } as CSSProperties;
  const tone = TONES[slot.tone];

  return (
    <li className="hero-card" style={style}>
      <Link
        href={`/ideas/${idea.id}`}
        aria-label={`Read idea: ${idea.title}`}
        className="block h-full rounded-lg focus-visible:outline-offset-4"
      >
        <article
          className={`flex h-full min-h-36 flex-col overflow-hidden rounded-lg p-4 shadow-[0_16px_34px_-20px_rgba(0,0,0,0.42)] transition-transform hover:-translate-y-0.5 xl:p-5 ${tone.card}`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className={`text-xs font-semibold ${tone.label}`}>
              {idea.category}
            </p>
            {idea.isFeatured && (
              <span className={`text-[11px] font-medium ${tone.meta}`}>
                Featured
              </span>
            )}
          </div>
          <h3 className="mt-1.5 line-clamp-2 text-[clamp(1rem,1.35vw,1.3rem)] font-semibold leading-snug tracking-tight">
            {idea.title}
          </h3>
          <p
            className={`mt-2 hidden text-xs leading-relaxed [@media(min-width:1280px)_and_(min-height:820px)]:line-clamp-2 ${tone.meta}`}
          >
            {idea.description}
          </p>
          <IdeaStats
            votes={idea.votesCount}
            comments={idea.commentsCount}
            className={`mt-auto pt-2 ${tone.meta}`}
          />
        </article>
      </Link>
    </li>
  );
}
