import { getCollection, type CollectionEntry } from "astro:content";
import { formatTags, getImageDimensions, resolveMedia, withBase } from "./site";

export type BlogEntry = CollectionEntry<"blog">;

export interface BlogCardItem {
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  formattedDate: string;
  year: number;
  readingTime: string;
  tags: string[];
  featured: boolean;
  imageSrc: string;
  width?: number;
  height?: number;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

export function formatBlogDate(date: Date): string {
  return DATE_FORMATTER.format(date);
}

export function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/[*_~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateReadingTime(markdown?: string | null): string {
  const plain = stripMarkdown(markdown ?? "");
  const words = plain ? plain.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.round(words / 210));
  return `${minutes} min read`;
}

export function deriveExcerpt(
  explicitExcerpt?: string | null,
  markdown?: string | null,
  maxLength = 160,
): string {
  const cleanExplicit = (explicitExcerpt ?? "").trim();
  if (cleanExplicit) return cleanExplicit;
  const plain = stripMarkdown(markdown ?? "");
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).replace(/\s+\S*$/, "")}…`;
}

export async function getPublishedBlogEntries(): Promise<BlogEntry[]> {
  const entries = await getCollection("blog", ({ data }) => !data.draft);
  return entries.sort((a, b) => {
    const diff = b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
    if (diff !== 0) return diff;
    return a.data.title.localeCompare(b.data.title);
  });
}

export async function toBlogCardItem(entry: BlogEntry): Promise<BlogCardItem> {
  const dims = await getImageDimensions(entry.data.coverImage);
  return {
    slug: entry.id,
    href: withBase(`/blog/${entry.id}/`),
    title: entry.data.title,
    excerpt: deriveExcerpt(entry.data.excerpt, entry.body),
    publishedAt: entry.data.publishedAt.toISOString(),
    formattedDate: formatBlogDate(entry.data.publishedAt),
    year: entry.data.publishedAt.getUTCFullYear(),
    readingTime: estimateReadingTime(entry.body),
    tags: formatTags(entry.data.tags),
    featured: Boolean(entry.data.featured),
    imageSrc: resolveMedia(entry.data.coverImage, entry.data.coverImageUrl),
    width: dims?.width,
    height: dims?.height,
  };
}

export async function getPublishedBlogCards(): Promise<BlogCardItem[]> {
  const entries = await getPublishedBlogEntries();
  return Promise.all(entries.map(toBlogCardItem));
}
