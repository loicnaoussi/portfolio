import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** A string written in both site languages. */
const text = z.object({ en: z.string().min(1), fr: z.string().min(1) });

/** A screenshot published from public/images/work. */
const shot = z.string().regex(/^\/images\/work\/[\w-]+\.webp$/);

const projects = defineCollection({
  loader: file('src/content/projects.yaml'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    visual: z.enum(['klnda', 'cleaneda', 'oss']), // the illustration drawn on the card
    kind: text,
    status: text,
    summary: text,
    stats: z.array(z.object({ value: z.string(), label: text })).length(3),
    role: text,
    tags: z.array(z.string()).min(1),
    link: z.object({ href: z.string(), label: text }),
    // Real screenshots, on sample data only. Without a preview the card shows a drawn illustration.
    preview: z
      .object({
        main: z.object({ src: shot, alt: text, bar: z.string() }), // bar: what the window title shows
        phone: z.object({ src: shot, alt: text }).optional(),
      })
      .optional(),
    gallery: z.array(z.object({ src: shot, alt: text, caption: text })).optional(),
  }),
});

const journey = defineCollection({
  loader: file('src/content/journey.yaml'),
  schema: z.object({
    order: z.number().int(),
    when: text,
    kind: text,
    title: text,
    detail: text,
  }),
});

const log = defineCollection({
  loader: file('src/content/log.yaml'),
  schema: z.object({
    month: z.string().regex(/^\d{4}-\d{2}$/),
    title: text,
    summary: text,
  }),
});

const oss = defineCollection({
  loader: file('src/content/oss.yaml'),
  schema: z.object({
    order: z.number().int(),
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
    href: z.string().url().startsWith('https://github.com/'),
    what: text,
  }),
});

export const collections = { projects, journey, log, oss };
