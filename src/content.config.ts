import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** A string written in both site languages. */
const text = z.object({ en: z.string().min(1), fr: z.string().min(1) });

const projects = defineCollection({
  loader: file('src/content/projects.yaml'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    label: text, // short tag on the floating card, e.g. "SaaS"
    sub: text,
    summary: text,
    bullets: z.array(text).min(1),
    link: z.object({ href: z.string(), label: text }),
    image: z.object({ src: z.string().startsWith('/images/'), alt: text }).optional(),
    theme: z.enum(['gold', 'royal', 'sky', 'brown', 'outline']),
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
