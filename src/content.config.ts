import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Topic keys are part of URLs (/topics/<key>/). Add new ones at the end; never rename.
export const TOPICS = ['agents', 'data', 'extensions', 'integration', 'clean-core', 'abap-cloud', 'careers'] as const;
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export const PATHS = ['consultant', 'engineer', 'hiring'] as const;
export const STATUSES = ['DEV', 'QAS', 'PRD'] as const;

const guides = defineCollection({
  // One Markdown file per guide and language: src/content/guides/<lang>/<slug>.md
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    lang: z.enum(['en', 'es']),
    slug: z.string(),
    // Same value in both languages, so each guide can link to its translation.
    translationKey: z.string(),
    status: z.enum(STATUSES),
    // Date the guide was last checked against SAP's documentation. Required for PRD.
    verified: z.coerce.date().optional(),
    author: z.string(),
    reviewer: z.string().optional(),
    topic: z.enum(TOPICS),
    path: z.enum(PATHS).optional(),
    pathOrder: z.number().optional(),
    readMinutes: z.number(),
    level: z.enum(LEVELS).optional(),
    // Short lists shown in the guide header. Leave out when you have nothing real to say.
    prerequisites: z.array(z.string()).default([]),
    technologies: z.array(z.string()).default([]),
    objectives: z.array(z.string()).default([]),
    // Official documentation the guide relies on. Only pages you have actually checked.
    references: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    // SAP releases the guide was checked against (shown for PRD guides).
    sapVersions: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    leadDiagram: z.boolean().default(false),
    // Shown in "In review this week" for DEV and QAS guides.
    reviewAsk: z.string().optional(),
    // false keeps the file in the repo but off the site (outlines, unfinished drafts).
    published: z.boolean().default(true),
    history: z
      .array(z.object({ date: z.coerce.date(), status: z.enum(STATUSES), note: z.string() }))
      .default([]),
  }).refine((g) => g.status !== 'PRD' || (g.verified && g.reviewer), {
    message: 'A PRD guide needs a verified date and a reviewer.',
  }),
});

export const collections = { guides };
