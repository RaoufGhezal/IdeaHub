import { Logo } from "@/components/ui/Logo";

const LINKS = [
  ["Explore", "#explore"],
  ["Featured", "#featured"],
  ["About", "#about"],
  ["Back to top", "#top"],
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div>
            <Logo onDark />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/65">
              A community place to propose, discuss and vote on ideas.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold text-white/75">
              {LINKS.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className="transition-colors hover:text-white">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-10 border-t border-white/10 pt-5 text-xs text-white/55">
          © 2026 IdeaHub. Photography from Unsplash.
        </p>
      </div>
    </footer>
  );
}
