import { CommunityCTA } from "@/components/cta/CommunityCTA";
import { ExploreIdeas } from "@/components/explore/ExploreIdeas";
import { FeaturedIdeas } from "@/components/featured/FeaturedIdeas";
import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ideas } from "@/data/ideas";
import { getFeaturedIdeas, getHeroIdeas, getPublicIdeas } from "@/lib/ideas";

export default function PublicFeedPage() {
  const publicIdeas = getPublicIdeas(ideas);
  const heroIdeas = getHeroIdeas(publicIdeas);
  const featured = getFeaturedIdeas(
    publicIdeas,
    new Set(heroIdeas.map((idea) => idea.id)),
  );

  return (
    <>
      <Navbar />
      <main>
        <Hero ideas={heroIdeas} />
        <FeaturedIdeas ideas={featured} />
        <ExploreIdeas ideas={publicIdeas} />
        <CommunityCTA />
      </main>
      <Footer />
    </>
  );
}
