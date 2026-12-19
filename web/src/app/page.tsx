import { Hero } from "@/components/home/Hero";
import { HomeSections } from "@/components/home/HomeSections";
import { autoRentalJsonLd } from "@/lib/business-jsonld";
import { getPublishedBlogPosts } from "@/lib/blog";
import { listPanelFaqs } from "@/lib/faq-store";
import { listHeroLines, listHeroOrder, listHiddenKeys, listHomeGap, listPopularVehicleSlugs, listReviews } from "@/lib/generated-content";
import { heroSlideOrder } from "@/lib/hero-order";
import { pickPopularVehicles } from "@/lib/popular-vehicles";
import { getBrands, getGroups } from "@/lib/data";
import { loadBackdropImage } from "@/lib/promo-file-store";
import { loadPublicVehicles } from "@/lib/public-vehicles";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, backdrop, heroLines, heroOrder, popular, homeGap] = await Promise.all([
    loadPublicVehicles(),
    loadBackdropImage(),
    listHeroLines(),
    listHeroOrder(),
    listPopularVehicleSlugs(),
    listHomeGap(),
  ]);
  const vehicles = pickPopularVehicles(catalog, popular);
  const groups = getGroups();
  const brands = getBrands();
  const [published, savedReviews, hiddenReviewIds, faqs] = await Promise.all([
    getPublishedBlogPosts(),
    listReviews(),
    listHiddenKeys("review"),
    listPanelFaqs(),
  ]);
  const posts = published
    .slice(0, 3)
    .map((post) => ({ slug: post.slug, title: post.title, excerpt: post.excerpt, image: post.image }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(autoRentalJsonLd) }} />
      <Hero backdrop={backdrop} lines={heroLines} order={heroSlideOrder(heroLines.map((line) => line.id), heroOrder)} />
      <HomeSections
        vehicles={vehicles}
        brands={brands}
        groupCount={groups.length}
        posts={posts}
        savedReviews={savedReviews.map((review) => ({
          id: review.id,
          author: review.author,
          location: review.location,
          body: review.body,
        }))}
        hiddenReviewIds={hiddenReviewIds}
        homeGap={homeGap}
        faqs={faqs}
      />
    </>
  );
}
