import { Reveal } from "@/components/ui/Reveal";

const STEPS = [
  {
    title: "Propose",
    text: "Write your idea with a title, a category and a short description. You need an account so the community knows who is behind it.",
  },
  {
    title: "Admin review",
    text: "Every submission is checked by an admin before it goes public, which keeps the feed useful and safe for everyone.",
  },
  {
    title: "Vote and discuss",
    text: "Members vote and comment. Popular ideas rise, and admins can pin standout ones as Featured at the top of Explore.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="bg-white py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <h2
            id="how-title"
            className="text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight tracking-tight"
          >
            How IdeaHub works
          </h2>
          <p className="mt-2 max-w-xl text-muted">
            From a rough thought to a community favorite, in three steps.
          </p>
        </Reveal>

        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <Reveal delay={i * 0.1}>
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-soft text-sm font-semibold text-blue-strong"
                  >
                    {i + 1}
                  </span>
                  <span
                    aria-hidden
                    className="hidden h-px flex-1 bg-line md:block"
                  />
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-sm leading-relaxed text-muted">
                  {step.text}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
