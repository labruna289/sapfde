import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Topic keys are part of URLs (/topics/<key>/). Add new ones at the end; never rename.
export const TOPICS = ['agents', 'data', 'extensions', 'integration', 'clean-core', 'abap-cloud', 'careers'] as const;
export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export const PATHS = ['consultant', 'engineer', 'hiring'] as const;
// Internal only, never shown to readers. Only `published` guides are built.
export const STATUSES = ['draft', 'published'] as const;

const guides = defineCollection({
  // One Markdown file per guide and language: src/content/guides/<lang>/<slug>.md
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Search metadata can be concise without changing the editorial heading or introduction.
    seoTitle: z.string().min(1).optional(),
    seoDescription: z.string().min(1).optional(),
    lang: z.enum(['en', 'es']),
    slug: z.string(),
    // Same value in both languages, so each guide can link to its translation.
    translationKey: z.string(),
    // draft: not ready, never built. published: passed editorial review (see EDITORIAL-AUDIT.md).
    status: z.enum(STATUSES).default('draft'),
    // First publication date, and the date of the last substantive update.
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    author: z.string(),
    topic: z.enum(TOPICS),
    path: z.enum(PATHS).optional(),
    pathOrder: z.number().optional(),
    readMinutes: z.number(),
    level: z.enum(LEVELS).optional(),
    // Short lists shown in the guide header. Leave out when you have nothing real to say.
    prerequisites: z.array(z.string()).default([]),
    technologies: z.array(z.string()).default([]),
    // Main subjects of the guide, for structured data (schema.org `about`). Not shown on the page.
    about: z.array(z.string()).default([]),
    objectives: z.array(z.string()).default([]),
    // Official documentation the guide relies on. Only pages you have actually checked.
    references: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    // SAP releases the guide applies to, when known.
    sapVersions: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    leadDiagram: z.boolean().default(false),
    // Substantive changes readers should know about, newest first or in any order.
    history: z.array(z.object({ date: z.coerce.date(), note: z.string() })).default([]),
  }),
});

export const collections = { guides };
