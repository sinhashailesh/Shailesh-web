import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parseISTDate } from './utils/dates';
import { TOPICS, POST_TYPES } from './utils/site';

const requiredISTDate = z
  .any()
  .refine(
    (val) => {
      if (val instanceof Date) return !Number.isNaN(val.getTime());
      if (typeof val === 'string') return val.trim().length > 0;
      return false;
    },
    {
      message:
        'Missing required "publishedAt" publish time. Every post and media item must include a publish date and time in IST (e.g. 2026-12-22T14:58).',
    }
  )
  .transform((val) => parseISTDate(val, 'publishedAt'));

const optionalISTDate = z
  .any()
  .optional()
  .transform((val) => {
    if (val === undefined || val === null) return undefined;
    if (typeof val === 'string' && val.trim() === '') return undefined;
    return parseISTDate(val, 'updatedAt');
  });

const optionalString = z
  .string()
  .optional()
  .transform((val) => (val && val.trim() !== '' ? val.trim() : undefined));

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '*.md' }),
  schema: z.object({
    title: z.string().min(1, 'Post title is required.'),
    summary: z.string().min(1, 'Post summary is required.'),
    type: z.enum(POST_TYPES),
    topic: z.enum(TOPICS),
    language: z.enum(['en', 'hi']).default('en'),
    publishedAt: requiredISTDate,
    updatedAt: optionalISTDate,
    pinned: z.boolean().default(false),
    draft: z.boolean().default(false),
    coverImage: optionalString,
    coverAlt: optionalString,
  }),
});

const media = defineCollection({
  loader: glob({ base: './src/content/media', pattern: '*.md' }),
  schema: z.object({
    title: z.string().min(1, 'Media title is required.'),
    description: z.string().min(1, 'Media description is required.'),
    mediaType: z.enum(['photo', 'video']),
    image: optionalString,
    imageAlt: optionalString,
    videoUrl: optionalString,
    publishedAt: requiredISTDate,
    updatedAt: optionalISTDate,
    draft: z.boolean().default(false),
  }),
});

const about = defineCollection({
  loader: glob({ base: './src/content/about', pattern: '*.md' }),
  schema: z.object({
    name: z.string().min(1, 'Name is required.'),
    photo: optionalString,
    photoAlt: optionalString,
    bio: optionalString,
    location: optionalString,
    education: optionalString,
  }),
});

export const collections = { posts, media, about };
