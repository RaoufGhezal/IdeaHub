"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { openAuth, type AuthMode } from "@/components/auth/open-auth";
import { useAuth } from "@/contexts/AuthContext";
import { NotificationsMenu } from "./NotificationsMenu";
import { ProposeIdeaButton } from "./ProposeIdeaButton";
import { UserMenu } from "./UserMenu";

const LINKS = [
  { label: "Featured", id: "featured" },
  { label: "Explore", id: "explore" },
  { label: "About", id: "about" },
];

type Panel = "mobile" | "notifications" | "user" | null;

export function Navbar() {
  const { user, loading } = useAuth();
  const [active, setActive] = useState<string | null>(null);
  const [solid, setSolid] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const header = useRef<HTMLElement>(null);
  const mobileOpen = panel === "mobile";

  const toggle = (name: Panel) =>
    setPanel((current) => (current === name ? null : name));
  const close = () => setPanel(null);
  const showAuth = (mode: AuthMode) => {
    close();
    openAuth(mode);
  };

  useEffect(() => {
    const update = () => {
      const top = (id: string) =>
        document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;
      setSolid(top("featured") <= 64);
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom || top("about") < window.innerHeight * 0.4)
        setActive("about");
      else if (top("explore") < window.innerHeight * 0.4) setActive("explore");
      else if (top("featured") < window.innerHeight * 0.4)
        setActive("featured");
      else setActive(null);
    };
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setPanel(null);
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  const light = solid || mobileOpen;

  return (
    <>
      <header
        ref={header}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${light ? "border-line bg-white text-ink" : "border-white/10 bg-charcoal text-white"}`}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8"
        >
          <a href="#top" aria-label="IdeaHub, back to top">
            <Logo onDark={!light} />
          </a>

          <ul className="hidden gap-9 text-sm font-semibold md:flex">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={active === link.id ? "location" : undefined}
                  className={`relative block py-5 transition-opacity hover:opacity-100 ${active === link.id ? "opacity-100" : "opacity-70"}`}
                >
                  {link.label}
                  {active === link.id && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-blue" />
                  )}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            {!loading && user && (
              <>
                <div className="hidden sm:block">
                  <ProposeIdeaButton />
                </div>
                <NotificationsMenu
                  open={panel === "notifications"}
                  onToggle={() => toggle("notifications")}
                  onClose={close}
                />
                <UserMenu
                  user={user}
                  open={panel === "user"}
                  onToggle={() => toggle("user")}
                  onClose={close}
                />
              </>
            )}

            {!loading && !user && (
              <div className="hidden items-center gap-5 text-sm font-bold md:flex">
                <button
                  type="button"
                  onClick={() => showAuth("login")}
                  className="opacity-75 transition-opacity hover:opacity-100"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => showAuth("register")}
                  className="rounded-md bg-blue-strong px-4 py-2 text-white transition-colors hover:bg-blue"
                >
                  Sign up
                </button>
              </div>
            )}

            <button
              type="button"
              className="-mr-2 p-2 md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => toggle("mobile")}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-5 fill-none stroke-current stroke-2"
              >
                <path
                  d={
                    mobileOpen
                      ? "m18 6-12 12M6 6l12 12"
                      : "M4 6h16M4 12h16M4 18h16"
                  }
                />
              </svg>
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div
            id="mobile-menu"
            className="border-t border-line px-5 pb-5 md:hidden"
          >
            {[
              ...LINKS.map((link) => ({
                label: link.label,
                href: `#${link.id}`,
              })),
              ...(user ? [{ label: "Propose an Idea", href: "#join" }] : []),
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={close}
                className="block border-b border-line py-3.5 font-semibold"
              >
                {item.label}
              </a>
            ))}
            {!user && (
              <>
                <button
                  type="button"
                  onClick={() => showAuth("login")}
                  className="block w-full border-b border-line py-3.5 text-left font-semibold"
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => showAuth("register")}
                  className="mt-4 block w-full rounded-md bg-blue-strong py-3 font-bold text-white"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        )}
      </header>
    </>
  );
}
