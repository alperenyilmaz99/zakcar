import { NextResponse } from "next/server";
import { listGeneratedPosts } from "@/lib/generated-content";
import { loadStoredBlogI18n } from "@/lib/blog-i18n";
import { blogSlugSnapshot } from "@/lib/blog-slugs";

export const dynamic = "force-dynamic";

export async function GET() {
  loadStoredBlogI18n();
  await listGeneratedPosts().catch(() => []);
  return NextResponse.json(blogSlugSnapshot());
}
