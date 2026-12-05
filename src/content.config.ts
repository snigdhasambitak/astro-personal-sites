import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { siteDir } from './lib/site';
import { mediumPosts } from './lib/medium';
import { pinnedRepos, contributions as loadContributions } from './lib/github';

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: `${siteDir}/content/work` }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    role: z.string(),
    period: z.string(),
    domain: z.enum(['AI', 'Payments', 'DevEx', 'B2B SaaS', 'Data', 'Product', 'Platform', 'Observability', 'Networking']),
    confidential: z.boolean(),
    order: z.number(),
    draft: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '*.md', base: `${siteDir}/content/writing` }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.enum(['AI products', 'Payments', 'Developer experience', 'Discovery', 'Career', 'Identity', 'Kubernetes', 'Kafka', 'AI agents', 'Platform engineering'])),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: `${siteDir}/content/pages` }),
  schema: z.object({ title: z.string(), updated: z.coerce.date().optional() }),
});

const teaching = defineCollection({
  loader: glob({ pattern: '*/index.md', base: `${siteDir}/content/teaching`, generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      course: z.string(),
      semester: z.string(),
      date: z.coerce.date(),
      summary: z.string(),
      cover: image().optional(),
      coverAlt: z.string().default(''),
      gallery: z.array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() })).default([]),
      videos: z.array(z.object({ title: z.string(), youtube: z.string() })).default([]),
      draft: z.boolean().default(false),
    }),
});

const repos = defineCollection({
  loader: pinnedRepos,
  schema: z.object({ name: z.string(), description: z.string(), href: z.string().url(), stars: z.number(), language: z.string().nullable() }),
});

const contributions = defineCollection({
  loader: loadContributions,
  schema: z.object({ repo: z.string(), title: z.string(), href: z.string().url(), status: z.enum(['merged', 'open']), date: z.coerce.date() }),
});

const medium = defineCollection({
  loader: mediumPosts,
  schema: z.object({ title: z.string(), summary: z.string(), href: z.string().url(), date: z.coerce.date() }),
});

export const collections = { work, writing, pages, teaching, repos, contributions, medium };
