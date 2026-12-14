import type { CSSProperties } from "react";
import { IdeaStats } from "@/components/ideas/IdeaStats";
import type { Idea } from "@/types/idea";
import type { Slot } from "./layout";

const TONES = {
  light: {
    card: "bg-white text-ink",
    label: "text-blue-strong",
    meta: "text-muted",
  },
  dark: {
    card: "bg-navy text-white ring-1 ring-inset ring-white/10",
    label: "text-blue-light",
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
  const vars = {
    "--x": `${x}%`,
    "--y": `${y}%`,
    "--r": `${r}deg`,
  } as CSSProperties;
  const tone = TONES[slot.tone];

  return (
    <li className="hero-card" style={vars}>
      <article
        className={`flex h-full min-h-36 flex-col overflow-hidden rounded-lg p-4 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.7)] xl:p-5 ${tone.card}`}
      >
        <p className={`text-[11px] font-bold ${tone.label}`}>{idea.category}</p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-[clamp(1.2rem,1.7vw,1.65rem)] leading-[1.1]">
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
    </li>
  );
}
