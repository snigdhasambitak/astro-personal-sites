import { readFileSync } from 'node:fs';
import { z } from 'astro/zod';

export const siteId = process.env.SITE_ID ?? 'example';
export const siteDir = `./sites/${siteId}`;

const link = z.object({ label: z.string(), href: z.string().url(), newTab: z.boolean().optional() });

const siteSchema = z.object({
  url: z.string().url(),
  profession: z.enum(['pm', 'scholar', 'engineer']),
  name: z.string(),
  honorific: z.string().optional(),
  jobTitle: z.string(),
  roleLine: z.string(),
  supportLine: z.string(),
  location: z.string(),
  links: z.array(link),
  education: z.array(z.string()),
  indexable: z.boolean().default(false),
  descriptions: z.record(z.string(), z.string()).default({}),

  shipped: z.array(z.object({ name: z.string(), line: z.string(), href: z.string().optional() })).default([]),
  howIWork: z.string().default(''),
  skills: z.array(z.object({ group: z.string(), items: z.array(z.string()) })).default([]),
  certifications: z.array(z.string()).default([]),
  languages: z.array(z.string()).default([]),
  process: z.array(z.string()).default([]),
  summary: z.string().default(''),
  experience: z.array(z.object({ org: z.string(), title: z.string(), period: z.string(), line: z.string().optional(), bullets: z.array(z.string()) })).default([]),
  featured: z.array(z.object({ kind: z.string(), title: z.string(), line: z.string(), href: z.string() })).default([]),
  sideProjects: z.array(z.string()).default([]),
  resumeUpdated: z.string().optional(),
  prototypes: z
    .array(
      z.object({
        work: z.string(),
        title: z.string(),
        line: z.string(),
        demo: z.string().url(),
        github: z.string().url(),
        image: z.string().url(),
        alt: z.string(),
      }),
    )
    .default([]),
  openSource: z.array(z.object({ name: z.string(), line: z.string(), href: z.string().url(), example: z.string().url().optional() })).default([]),
  openSourceResume: z.array(z.string()).default([]),
  github: z.string().optional(),
  medium: z.string().optional(),
  newsletter: z.object({ href: z.string().url(), line: z.string() }).optional(),
  cms: z.object({ repo: z.string(), branch: z.string().default('main'), authUrl: z.string().url().optional() }).optional(),

  bio: z.array(z.string()).default([]),
  researchInterests: z.array(z.string()).default([]),
  teachingInterests: z.array(z.string()).default([]),
  thesis: z.object({ title: z.string(), institution: z.string(), year: z.string(), supervisor: z.string() }).optional(),
  publications: z
    .array(
      z.object({
        kind: z.enum(['Journal article', 'Book chapter']),
        authors: z.string(),
        title: z.string(),
        venue: z.string(),
        details: z.string(),
        year: z.string(),
        doi: z.string().optional(),
        note: z.string().optional(),
      }),
    )
    .default([]),
  talks: z
    .array(
      z.object({
        title: z.string(),
        event: z.string().optional(),
        place: z.string().optional(),
        date: z.string(),
        year: z.string(),
        video: z.string().url().optional(),
        slides: z.string().url().optional(),
      }),
    )
    .default([]),
  honours: z.array(z.object({ title: z.string(), detail: z.string() })).default([]),
  appointments: z.array(z.object({ title: z.string(), org: z.string(), period: z.string() })).default([]),
  memberships: z.array(z.string()).default([]),
  news: z.array(z.object({ date: z.string(), text: z.string() })).default([]),
  cover: z.object({ alt: z.string(), caption: z.string() }).optional(),
});

export type Site = z.infer<typeof siteSchema>;

export const site: Site = siteSchema.parse(
  JSON.parse(readFileSync(`${siteDir}/site.json`, 'utf8')),
);

const images = import.meta.glob<{ default: ImageMetadata }>('/sites/*/*.{jpg,jpeg,png,webp}', { eager: true });
const siteImage = (name: string) =>
  Object.entries(images).find(([path]) => path.startsWith(`/sites/${siteId}/${name}.`))?.[1].default;

export const photo = siteImage('photo');
export const ogImage = siteImage('og');
export const touchIcon = siteImage('apple-touch-icon');
export const coverImage = siteImage('cover');
export const initials = site.name.split(' ').map((w) => w[0]).join('');
export const fullName = site.honorific ? `${site.honorific} ${site.name}` : site.name;

const presets = {
  pm: { workLabel: 'Work', writingLabel: 'Writing', writingPath: '/writing/', workIntro: 'Case studies: the problem, what I decided, and what happened' },
  scholar: { workLabel: 'Research', writingLabel: 'Writing', writingPath: '/writing/', workIntro: 'Publications, thesis and research interests' },
  engineer: { workLabel: 'Work', writingLabel: 'Blog', writingPath: '/blog/', workIntro: 'Platforms I have built and run: the problem, what I did, and what happened' },
} as const;

export const preset = presets[site.profession];

export const nav = (hasPosts: boolean) =>
  site.profession === 'engineer'
    ? [
        { label: 'Work', href: '/work/' },
        { label: 'Projects', href: '/projects/' },
        ...(hasPosts ? [{ label: preset.writingLabel, href: preset.writingPath }] : []),
        ...(site.talks.length > 0 ? [{ label: 'Talks', href: '/talks/' }] : []),
        { label: 'About', href: '/about/' },
      ]
    : site.profession === 'scholar'
    ? [
        { label: 'Research', href: '/research/' },
        { label: 'Teaching', href: '/teaching/' },
        { label: 'Talks', href: '/talks/' },
        { label: 'CV', href: '/cv/' },
      ]
    : [
        { label: preset.workLabel, href: '/work/' },
        ...(site.prototypes.length + site.openSource.length > 0 ? [{ label: 'Projects', href: '/projects/' }] : []),
        ...(hasPosts ? [{ label: preset.writingLabel, href: preset.writingPath }] : []),
        { label: 'About', href: '/about/' },
        { label: 'Now', href: '/now/' },
        { label: 'Resume', href: '/resume/' },
      ];
