import { getCollection } from 'astro:content';
import { site } from './site';

export async function projects() {
  const pinned = (await getCollection('repos')).map((r) => r.data);
  const extra = (name: string) => site.openSource.find((o) => o.name === name);
  return [
    ...site.openSource.filter((o) => !pinned.some((r) => r.name === o.name)).map((o) => ({ name: o.name, line: o.line, href: o.href, example: o.example, stars: 0, language: null as string | null })),
    ...pinned.map((r) => ({ name: r.name, line: r.description, href: r.href, example: extra(r.name)?.example, stars: r.stars, language: r.language })),
  ];
}

export async function contributions() {
  return (await getCollection('contributions')).map((c) => c.data).sort((a, b) => b.date.valueOf() - a.date.valueOf());
}
