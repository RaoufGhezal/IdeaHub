"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Idea } from "@/features/ideas/types/idea";
import { HeroCard } from "./HeroCard";
import { HERO_SLOTS } from "./hero-layout";

gsap.registerPlugin(ScrollTrigger);

const HERO_MOTION_QUERY =
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

export function Hero({ ideas }: { ideas: Idea[] }) {
  const root = useRef<HTMLElement>(null);
  const count = Math.min(ideas.length, HERO_SLOTS.length);

  useEffect(() => {
    if (count === 0) return;

    const context = gsap.context(() => {
      const mm = gsap.matchMedia(root);
      mm.add(HERO_MOTION_QUERY, () => {
        const cards = gsap.utils.toArray<HTMLElement>(".hero-card");
        const timeline = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=110%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline.to(
          ".hero-copy",
          { y: -70, autoAlpha: 0, duration: 0.3, ease: "power1.in" },
          0,
        );

        cards.forEach((card, i) => {
          const slot = HERO_SLOTS[i];
          timeline.fromTo(
            card,
            {
              left: `${slot.from.x}%`,
              top: `${slot.from.y}%`,
              rotation: slot.from.r,
            },
            {
              left: `${slot.to.x}%`,
              top: `${slot.to.y}%`,
              rotation: 0,
              duration: 0.6,
              immediateRender: false,
            },
            0.18 + i * 0.025,
          );
        });

        timeline.to({}, { duration: 0.12 });
      });
    }, root);

    return () => context.revert();
  }, [count]);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="hero relative overflow-hidden bg-charcoal text-white"
    >
      <div className="hero-copy z-10 px-5 pb-10 pt-28 text-center sm:pt-32">
        <p className="eyebrow text-white/80">A community for useful ideas</p>
        <h1
          id="hero-title"
          className="mx-auto mt-4 max-w-[12ch] font-hero text-[clamp(3.25rem,7vw,6rem)] font-normal leading-[0.95] tracking-tight text-balance"
        >
          What should we make better?
        </h1>
        <p className="mx-auto mt-6 max-w-[28rem] text-base leading-relaxed text-white/70 lg:text-[17px]">
          Put forward a change, hear what others think, and vote for the ideas
          you want to see move ahead.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-3 text-sm font-semibold">
          <a
            href="#explore"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-strong px-5 text-white transition-colors hover:bg-blue"
          >
            See the ideas
          </a>
          <Link
            href="/#how-it-works"
            className="inline-flex min-h-11 items-center justify-center rounded-lg px-5 text-white/75 underline-offset-4 transition-colors hover:text-white hover:underline"
          >
            How it works
          </Link>
        </div>
        <p className="mt-6 text-sm text-white/50">
          Propose <span aria-hidden>·</span> discuss <span aria-hidden>·</span>{" "}
          vote
        </p>
      </div>

      <ul
        aria-label="Ideas from the community"
        className="hero-cards px-5 pb-12 lg:px-10"
      >
        {ideas.slice(0, HERO_SLOTS.length).map((idea, i) => (
          <HeroCard key={idea.id} idea={idea} slot={HERO_SLOTS[i]} />
        ))}
      </ul>
    </section>
  );
}
