import { site } from './site';

const api = 'https://api.github.com';

const headers = () => {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error(`GITHUB_TOKEN is required to load GitHub data for "${site.github}"`);
  return { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'astro-personal-sites-build' };
};

const call = async (url: string, init: RequestInit = {}) => {
  const res = await fetch(url, { ...init, headers: { ...headers(), ...init.headers } });
  if (!res.ok) throw new Error(`GitHub ${res.status} for ${url}: ${await res.text()}`);
  return res.json();
};

export type Repo = { id: string; name: string; description: string; href: string; stars: number; language: string | null };

export async function pinnedRepos(): Promise<Repo[]> {
  if (!site.github) return [];
  const query = `query($login: String!) { user(login: $login) { pinnedItems(first: 6, types: REPOSITORY) { nodes { ... on Repository {
    name description url stargazerCount primaryLanguage { name } } } } } }`;
  const body = await call(`${api}/graphql`, { method: 'POST', body: JSON.stringify({ query, variables: { login: site.github } }) });
  if (body.errors) throw new Error(`GitHub GraphQL: ${JSON.stringify(body.errors)}`);
  return body.data.user.pinnedItems.nodes.map((r: any) => ({
    id: r.name,
    name: r.name,
    description: r.description ?? '',
    href: r.url,
    stars: r.stargazerCount,
    language: r.primaryLanguage?.name ?? null,
  }));
}

export type Contribution = { id: string; repo: string; title: string; href: string; status: 'merged' | 'open'; date: string };

const ticketPrefix = /^[A-Z][A-Z0-9]+-\d+:\s*/;

async function searchPrs(filter: string) {
  const items: any[] = [];
  for (let page = 1; ; page++) {
    const q = encodeURIComponent(`author:${site.github} type:pr -user:${site.github} ${filter}`);
    const body = await call(`${api}/search/issues?q=${q}&per_page=100&page=${page}`);
    items.push(...body.items);
    if (items.length >= body.total_count || body.items.length === 0) return items;
  }
}

export async function contributions(): Promise<Contribution[]> {
  if (!site.github) return [];
  const [merged, open] = await Promise.all([searchPrs('is:merged'), searchPrs('is:open')]);
  const toEntry = (status: Contribution['status']) => (pr: any): Contribution => ({
    id: String(pr.id),
    repo: pr.repository_url.replace(`${api}/repos/`, ''),
    title: pr.title.replace(ticketPrefix, ''),
    href: pr.html_url,
    status,
    date: status === 'merged' ? pr.pull_request.merged_at : pr.created_at,
  });
  const seen = new Set<string>();
  return [...open.map(toEntry('open')), ...merged.map(toEntry('merged'))]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((c) => !seen.has(`${c.repo} ${c.title}`) && seen.add(`${c.repo} ${c.title}`));
}
