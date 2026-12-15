"use client";

import { useEffect, useState } from "react";
import { CommunityCTA } from "@/features/ideas/components/CommunityCTA";
import { ExploreIdeas } from "@/features/ideas/components/ExploreIdeas";
import { Hero } from "@/features/ideas/components/Hero";
import { HowItWorks } from "@/features/ideas/components/HowItWorks";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import type { Idea } from "@/features/ideas/types/idea";
import { getHeroIdeas, getIdeas } from "@/features/ideas/services/idea.service";

export default function PublicFeedPage() {
  const [publicIdeas, setPublicIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getIdeas({ size: 100 })
      .then(({ content }) => {
        if (active) setPublicIdeas(content);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const status = loading ? "loading" : error ? "error" : "ready";

  return (
    <>
      <Navbar />
      <main>
        {/* Always rendered so the page and navbar don't jump when data arrives. */}
        <Hero ideas={getHeroIdeas(publicIdeas)} />
        <ExploreIdeas ideas={publicIdeas} status={status} />
        <HowItWorks />
        <CommunityCTA />
      </main>
      <Footer />
    </>
  );
}
