"use client";

import Image from "next/image";
import Link from "next/link";
import { ProposeIdeaButton } from "@/components/layout/ProposeIdeaButton";
import { Reveal } from "@/components/ui/Reveal";
import { useAuth } from "@/features/auth/hooks/useAuth";

const BUTTON =
  "inline-flex min-h-11 items-center rounded-lg bg-navy px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-strong";

/** One closing action, so it never repeats the hero or navbar buttons. */
export function CommunityCTA() {
  const { user, loading } = useAuth();

  return (
    <section id="join" aria-labelledby="cta-title" className="bg-blue-soft">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        <Reveal>
          <h2
            id="cta-title"
            className="max-w-[16ch] text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-tight text-navy"
          >
            Good ideas grow when people share them.
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            Join the community to propose ideas, back the ones you believe in
            and shape what happens next.
          </p>
          <div className="mt-8 min-h-11">
            {!loading &&
              (user ? (
                <ProposeIdeaButton className={BUTTON}>
                  Propose an idea
                </ProposeIdeaButton>
              ) : (
                <Link href="/register" className={BUTTON}>
                  Create a free account
                </Link>
              ))}
          </div>
        </Reveal>
        <Reveal
          delay={0.1}
          className="relative aspect-[4/3] overflow-hidden rounded-xl"
        >
          <Image
            src="/1775766963992.jpg"
            alt="IdeaHub community gathered at an event"
            fill
            sizes="(min-width:1024px) 50vw, 100vw"
            className="object-cover"
          />
        </Reveal>
      </div>
    </section>
  );
}
