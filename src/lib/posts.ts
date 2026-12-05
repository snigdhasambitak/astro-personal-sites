import { getCollection } from 'astro:content';
import { preset } from './site';

export type PostLink = { title: string; summary: string; href: string; date: Date; external: boolean };

export async function allPosts(): Promise<PostLink[]> {
  const local = (await getCollection('writing', (p) => !p.data.draft)).map((p) => ({
    title: p.data.title,
    summary: p.data.summary,
    href: `${preset.writingPath}${p.id}/`,
    date: p.data.date,
    external: false,
  }));
  const titles = new Set(local.map((p) => p.title.toLowerCase()));
  const medium = (await getCollection('medium'))
    .map((p) => ({ ...p.data, external: true }))
    .filter((p) => !titles.has(p.title.toLowerCase()));
  return [...local, ...medium].sort((a, b) => b.date.valueOf() - a.date.valueOf());
}
