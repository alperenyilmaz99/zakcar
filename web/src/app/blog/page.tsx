import { BlogIndexClient } from "@/components/blog/BlogIndexClient";
import { getPublishedBlogPosts } from "@/lib/blog";
import { JsonLd } from "@/components/seo/JsonLd";
import { blogIndexJsonLd } from "@/lib/business-jsonld";

export const metadata = {
  title: "Blog",
  description: "Araç kiralama rehberi, seyahat ipuçları ve Zakcar blog yazıları.",
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();
  const cards = posts.map((post) => ({ slug: post.slug, title: post.title, excerpt: post.excerpt, image: post.image }));
  return (
    <>
      <JsonLd data={blogIndexJsonLd(cards)} />
      <BlogIndexClient posts={cards} />
    </>
  );
}
