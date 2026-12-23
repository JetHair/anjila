import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sectionSchema = z.object({
  heading: z.string().optional().default(''),
  text: z.string().optional().default(''),
  image: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  layout: z.enum(['full-width', 'text-left', 'text-right']).default('full-width'),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/projects' }),
  schema: z.object({
    order: z.number().int().optional(),
    featured: z.boolean().optional().default(false),
    title: z.string(),
    description: z.string().default(''),
    year: z.number().int(),
    tags: z.array(z.string()).default([]),
    coverImage: z.string().nullable().optional(),
    coverImageUrl: z.string().nullable().optional(),
    contentSections: z.array(sectionSchema).default([]),
  }),
});

const artworks = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/artworks' }),
  schema: z.object({
    order: z.number().int().optional(),
    title: z.string(),
    description: z.string().default(''),
    year: z.number().int(),
    tags: z.array(z.string()).default([]),
    image: z.string().nullable().optional(),
    imageUrl: z.string().nullable().optional(),
  }),
});

const linkItemSchema = z.object({
  label: z.string(),
  url: z.string(),
  handle: z.string().optional().default(''),
});

const settings = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/settings' }),
  schema: z.object({
    siteTitle: z.string().default('Anjila Khadka'),
    siteSubtitle: z.string().default('Architecture & Interior Design'),
    siteDescription: z
      .string()
      .default(
        'Architectural and interior design portfolio of Anjila Khadka — residential architecture, commercial interiors, heritage conservation, and artwork in Nepal.',
      ),
    hero: z.object({
      title: z.string(),
      subtitle: z.string(),
      backgroundImage: z.string().nullable().optional(),
      backgroundImageUrl: z.string().nullable().optional(),
    }),
    about: z.object({
      heading: z.string().default('About Anjila Khadka'),
      tagline: z.string().default(''),
      portraitImage: z.string().nullable().optional(),
      portraitImageUrl: z.string().nullable().optional(),
      paragraphs: z.array(z.string()).default([]),
      disciplines: z.array(z.string()).default([]),
      tools: z.array(z.string()).default([]),
      location: z.string().default('Kathmandu, Nepal'),
      email: z.string().optional().default(''),
    }),
    links: z.array(linkItemSchema).default([]),
  }),
});

export const collections = { projects, artworks, settings };
