import { site } from './site';

export type MediumPost = { id: string; title: string; summary: string; href: string; date: string };

const tag = (xml: string, name: string) => {
  const m = xml.match(new RegExp(`<${name}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${name}>`));
  return m ? m[1].trim() : '';
};

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, ' ');

const firstParagraph = (html: string) => {
  const text = decode((html.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? '').replace(/<[^>]+>/g, '')).trim();
  return text.length > 200 ? `${text.slice(0, 197).replace(/\s+\S*$/, '')}...` : text;
};

export async function mediumPosts(): Promise<MediumPost[]> {
  if (!site.medium) return [];
  const url = `https://medium.com/feed/@${site.medium}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Medium ${res.status} for ${url}`);
  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => {
    const href = tag(item, 'link').split('?')[0];
    return {
      id: href.split('/').pop()!,
      title: decode(tag(item, 'title')),
      summary: firstParagraph(tag(item, 'content:encoded')),
      href,
      date: new Date(tag(item, 'pubDate')).toISOString(),
    };
  });
}
