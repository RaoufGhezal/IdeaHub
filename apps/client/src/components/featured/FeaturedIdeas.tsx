import { IdeaStats } from "@/components/ideas/IdeaStats";
import { Reveal } from "@/components/ui/Reveal";
import type { Idea } from "@/types/idea";

/** One lead idea on a navy panel beside a ruled list. */
export function FeaturedIdeas({ ideas }: { ideas: Idea[] }) {
  const [lead, ...rest] = ideas;
  if (!lead) return null;

  return (
    <section
      id="featured"
      aria-labelledby="featured-title"
      className="bg-white py-20 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <h2
            id="featured-title"
            className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-none"
          >
            Featured Ideas
          </h2>
          <p className="text-muted">
            Discover ideas worth paying attention to.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <Reveal className="flex">
            <article className="flex w-full flex-col rounded-lg bg-navy p-7 text-white sm:p-10">
              <p className="text-xs font-bold text-blue-light">
                {lead.category}
              </p>
              <h3 className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.04] text-balance">
                {lead.title}
              </h3>
              <p className="mt-5 max-w-md leading-relaxed text-white/70">
                {lead.description}
              </p>
              <div className="mt-auto pt-10">
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5">
                  <p className="text-sm font-semibold">{lead.author}</p>
                  <IdeaStats
                    votes={lead.votesCount}
                    comments={lead.commentsCount}
                    className="text-white/75"
                  />
                </div>
              </div>
            </article>
          </Reveal>

          <ul className="divide-y divide-line border-y border-line">
            {rest.map((idea, i) => (
              <li key={idea.id}>
                <Reveal delay={i * 0.08}>
                  <article className="group relative py-6 pl-5">
                    <span
                      aria-hidden
                      className="absolute bottom-6 left-0 top-6 w-0.5 origin-top scale-y-0 bg-blue transition-transform duration-300 group-hover:scale-y-100 motion-reduce:transition-none"
                    />
                    <p className="text-xs font-bold text-blue-strong">
                      {idea.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl leading-tight transition-colors group-hover:text-blue-strong">
                      {idea.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                      {idea.description}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold">{idea.author}</p>
                      <IdeaStats
                        votes={idea.votesCount}
                        comments={idea.commentsCount}
                        className="text-muted"
                      />
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
