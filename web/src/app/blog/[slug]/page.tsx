import { permanentRedirect } from "next/navigation";
import { BlogPostClient } from "@/components/blog/BlogPostClient";
import { getAllBlogSlugs, getPublishedBlogPost } from "@/lib/blog";
import { JsonLd } from "@/components/seo/JsonLd";
import { blogPostJsonLd } from "@/lib/business-jsonld";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) return { title: "Blog" };
  return {
    title: post.title,
    description: post.excerpt || post.title,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) permanentRedirect("/");

  return (
    <>
      <JsonLd data={blogPostJsonLd(post)} />
      <BlogPostClient post={post} />
    </>
  );
}
