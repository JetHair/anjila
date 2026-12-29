import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const safeString = (fallback = "") =>
  z
    .string()
    .nullable()
    .optional()
    .transform((v) => v ?? fallback);

const safeOptionalInt = z.preprocess((val) => {
  if (val === "" || val === null || val === undefined) return undefined;
  const num = typeof val === "number" ? val : Number(val);
  return Number.isFinite(num) ? Math.trunc(num) : undefined;
}, z.number().int().optional());

const safeDate = z.preprocess((val) => {
  if (val instanceof Date && !Number.isNaN(val.getTime())) return val;
  if (typeof val === "string" || typeof val === "number") {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}, z.date());

const safeBoolean = z
  .boolean()
  .nullable()
  .optional()
  .transform((v) => Boolean(v));

const safeStringArray = z
  .array(z.string().nullable().optional())
  .nullable()
  .optional()
  .transform((arr) =>
    (arr ?? []).map((item) => (item ?? "").trim()).filter(Boolean),
  );

const sectionSchema = z.object({
  heading: safeString(""),
  text: safeString(""),
  image: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  layout: z
    .enum(["full-width", "text-left", "text-right"])
    .nullable()
    .optional()
    .transform((v) => v ?? "full-width"),
});

const safeOptionalDate = z.preprocess((val) => {
  if (val === "" || val === null || val === undefined) return undefined;
  if (val instanceof Date && !Number.isNaN(val.getTime())) return val;
  if (typeof val === "string" || typeof val === "number") {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return undefined;
}, z.date().optional());

const projects = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/projects" }),
  schema: z
    .object({
      order: safeOptionalInt,
      featured: z
        .boolean()
        .nullable()
        .optional()
        .transform((v) => Boolean(v)),
      title: z.string(),
      description: safeString(""),
      date: safeOptionalDate,
      year: safeOptionalInt,
      tags: safeStringArray,
      coverImage: z.string().nullable().optional(),
      coverImageUrl: z.string().nullable().optional(),
      contentSections: z
        .array(sectionSchema)
        .nullable()
        .optional()
        .transform((v) => v ?? []),
    })
    .transform((data) => {
      const resolvedDate =
        data.date ??
        new Date(Date.UTC(data.year ?? new Date().getUTCFullYear(), 0, 1));
      return {
        ...data,
        date: resolvedDate,
        year: data.year ?? resolvedDate.getUTCFullYear(),
      };
    }),
});

const artworks = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/artworks" }),
  schema: z
    .object({
      order: safeOptionalInt,
      featured: safeBoolean,
      title: z.string(),
      description: safeString(""),
      date: safeOptionalDate,
      year: safeOptionalInt,
      tags: safeStringArray,
      image: z.string().nullable().optional(),
      imageUrl: z.string().nullable().optional(),
    })
    .transform((data) => {
      const resolvedDate =
        data.date ??
        new Date(Date.UTC(data.year ?? new Date().getUTCFullYear(), 0, 1));
      return {
        ...data,
        date: resolvedDate,
        year: data.year ?? resolvedDate.getUTCFullYear(),
      };
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    publishedAt: safeDate,
    excerpt: safeString(""),
    coverImage: z.string().nullable().optional(),
    coverImageUrl: z.string().nullable().optional(),
    tags: safeStringArray,
    featured: safeBoolean,
    draft: safeBoolean,
  }),
});

const linkItemSchema = z.object({
  label: safeString(""),
  url: safeString(""),
  handle: safeString(""),
});

const siteSettings = defineCollection({
  loader: glob({ pattern: "site.json", base: "./src/content/settings" }),
  schema: z.object({
    siteTitle: safeString("Anjila Khadka"),
    siteSubtitle: safeString("Architecture & Interior Design"),
    siteDescription: safeString(
      "Architectural and interior design portfolio of Anjila Khadka — residential architecture, commercial interiors, heritage conservation, and artwork in Nepal.",
    ),
  }),
});

const homepageSettings = defineCollection({
  loader: glob({ pattern: "homepage.json", base: "./src/content/settings" }),
  schema: z.object({
    title: safeString("Architecture — Space"),
    subtitle: safeString("Architecture for shaping a space to reflect."),
    backgroundImage: z.string().nullable().optional(),
    backgroundImageUrl: z.string().nullable().optional(),
  }),
});

const aboutSettings = defineCollection({
  loader: glob({ pattern: "about.json", base: "./src/content/settings" }),
  schema: z.object({
    heading: safeString("About Anjila Khadka"),
    tagline: safeString(""),
    portraitImage: z.string().nullable().optional(),
    portraitImageUrl: z.string().nullable().optional(),
    bio: safeString(""),
    paragraphs: safeStringArray,
    disciplines: safeStringArray,
    tools: safeStringArray,
    location: safeString("Kathmandu, Nepal"),
    email: safeString(""),
    links: z
      .array(linkItemSchema)
      .nullable()
      .optional()
      .transform((v) => v ?? []),
  }),
});

export const collections = {
  projects,
  artworks,
  blog,
  siteSettings,
  homepageSettings,
  aboutSettings,
};
