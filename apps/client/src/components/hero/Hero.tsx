"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { AuthButton } from "@/components/auth/AuthButton";
import type { Idea } from "@/types/idea";
import { HeroCard } from "./HeroCard";
import { HERO_SLOTS } from "./layout";

gsap.registerPlugin(ScrollTrigger);

/** Keep identical to the hero media query in globals.css. */
const HERO_MOTION_QUERY =
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

export function Hero({ ideas }: { ideas: Idea[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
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
  }, []);

  return (
    <section
      ref={root}
      id="top"
      aria-labelledby="hero-title"
      className="hero relative overflow-hidden bg-charcoal text-white"
    >
      <div className="hero-copy z-10 px-5 pb-10 pt-28 text-center sm:pt-32">
        <h1
          id="hero-title"
          className="mx-auto max-w-[11ch] font-display text-[clamp(3rem,6vw,5.25rem)] leading-[0.98] tracking-[-0.015em] text-balance"
        >
          Every great idea starts{" "}
          <em className="text-blue-light">somewhere.</em>
        </h1>
        <p className="mx-auto mt-6 max-w-[26rem] text-base leading-relaxed text-white/70 lg:text-[17px]">
          Discover ideas, share your perspective, and help turn possibilities
          into reality.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-bold">
          <a
            href="#explore"
            className="rounded-md bg-blue-strong px-5 py-3 transition-colors hover:bg-blue"
          >
            Explore Ideas
          </a>
          <AuthButton
            mode="register"
            signedInHref="#join"
            className="rounded-md border border-white/25 px-5 py-3 transition-colors hover:border-white/60"
          >
            Share an Idea
          </AuthButton>
        </div>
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
