import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    category: z.enum(['image-tools', 'privacy-tools', 'pdf-tools', 'developer-tools', 'architecture']),
    readingMinutes: z.number().int().positive(),
    relatedToolIds: z.array(z.string()).default([]),
  }),
});

export const collections = { guides };
