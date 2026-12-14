import Image from "next/image";
import { AuthButton } from "@/components/auth/AuthButton";
import { Reveal } from "@/components/ui/Reveal";

export function CommunityCTA() {
  return (
    <section id="about" aria-labelledby="cta-title" className="bg-blue-soft">
      <div
        id="join"
        className="mx-auto grid max-w-7xl scroll-mt-16 items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24"
      >
        <Reveal>
          <h2
            id="cta-title"
            className="max-w-[15ch] font-display text-[clamp(2.75rem,5.5vw,4.5rem)] leading-[1.02] text-navy"
          >
            Have an idea <em className="text-blue-strong">worth sharing?</em>
          </h2>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            Your next idea could inspire the entire community.
          </p>
          <AuthButton
            mode="register"
            className="mt-8 inline-block rounded-md bg-blue-strong px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-navy"
          >
            Join IdeaHub
          </AuthButton>
          <p className="mt-6 max-w-md text-sm text-muted">
            Every submission is reviewed by an admin before it appears publicly.
          </p>
        </Reveal>
        <Reveal
          delay={0.1}
          className="relative aspect-[4/3] overflow-hidden rounded-lg"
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
