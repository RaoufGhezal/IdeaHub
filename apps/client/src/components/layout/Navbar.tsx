"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { ProposeIdeaButton } from "@/components/layout/ProposeIdeaButton";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { NotificationsMenu } from "./NotificationsMenu";
import { UserMenu } from "./UserMenu";

const LINKS = [
  { label: "Explore", id: "explore" },
  { label: "How it works", id: "how-it-works" },
];

const PROPOSE_CLASS =
  "inline-flex items-center justify-center rounded-lg bg-blue-strong px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue";

type Panel = "mobile" | "notifications" | "user" | null;

export function Navbar() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [active, setActive] = useState<string | null>(null);
  const [solid, setSolid] = useState(!onHome);
  const [panel, setPanel] = useState<Panel>(null);
  const header = useRef<HTMLElement>(null);
  const mobileOpen = panel === "mobile";

  const toggle = (name: Panel) =>
    setPanel((current) => (current === name ? null : name));
  const close = () => setPanel(null);

  useEffect(() => setPanel(null), [pathname]);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      // Dark while the hero is on screen, light everywhere else.
      const hero = document.getElementById("top");
      setSolid(!hero || hero.getBoundingClientRect().bottom <= 64);

      if (!onHome) return setActive(null);

      // Active = last section whose top has passed the reading line.
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const { id } of LINKS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom) current = LINKS[LINKS.length - 1].id;
      setActive(current);
    };

    // One update per frame, however many scroll events fire.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setPanel(null);
    const onPointer = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    };

    // Content above/below changes height as data loads.
    const resize = new ResizeObserver(schedule);
    resize.observe(document.body);

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [onHome]);

  const light = solid || mobileOpen;

  return (
    <header
      ref={header}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${light ? "border-line bg-white text-ink" : "border-white/10 bg-charcoal text-white"}`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8"
      >
        <div className="flex items-center gap-10">
          <Link href="/" aria-label="IdeaHub home" className="rounded">
            <Logo onDark={!light} />
          </Link>

          <ul className="hidden gap-8 text-sm font-medium md:flex">
            {LINKS.map((link) => (
              <li key={link.id}>
                <Link
                  href={`/#${link.id}`}
                  aria-current={active === link.id ? "location" : undefined}
                  className={`relative flex h-16 items-center transition-opacity hover:opacity-100 ${active === link.id ? "opacity-100" : "opacity-65"}`}
                >
                  {link.label}
                  {active === link.id && (
                    <span
                      className={`absolute inset-x-0 -bottom-px h-0.5 ${light ? "bg-blue-strong" : "bg-blue-light"}`}
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {!loading && !user && (
            <Link
              href="/login"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium opacity-80 transition-opacity hover:opacity-100 md:block"
            >
              Log in
            </Link>
          )}
          <ProposeIdeaButton
            className={`hidden md:inline-flex ${PROPOSE_CLASS}`}
          />

          {!loading && user && (
            <>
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

          <button
            type="button"
            className="-mr-2 rounded-lg p-2 md:hidden"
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
          {LINKS.map((link) => (
            <Link
              key={link.id}
              href={`/#${link.id}`}
              onClick={close}
              className="block border-b border-line py-3.5 text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}
          {!loading && !user && (
            <Link
              href="/login"
              onClick={close}
              className="block border-b border-line py-3.5 text-sm font-medium"
            >
              Log in
            </Link>
          )}
          <ProposeIdeaButton
            onClick={close}
            className={`mt-4 flex w-full py-3 ${PROPOSE_CLASS}`}
          />
        </div>
      )}
    </header>
  );
}
