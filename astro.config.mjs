import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const siteId = process.env.SITE_ID ?? 'example';
const siteDir = `./sites/${siteId}`;
const site = JSON.parse(readFileSync(`${siteDir}/site.json`, 'utf8'));

const postsPath = site.profession === 'engineer' ? '/blog' : '/writing';

const professionRoutes = {
  name: 'profession-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      const dirs = [`src/routes/${site.profession}`, ...(site.profession === 'scholar' ? [] : ['src/routes/shared'])];
      for (const dir of dirs) {
        for (const file of readdirSync(dir, { recursive: true })) {
          if (!/\.(astro|ts)$/.test(file)) continue;
          const pattern = ('/' + file.replace(/\.(astro|ts)$/, '').replace(/(^|\/)index$/, '')).replace(/^\/writing(?=\/|$)/, postsPath);
          injectRoute({ pattern, entrypoint: `./${dir}/${file}` });
        }
      }
    },
  },
};

const hasLivePosts = (section, pattern) => {
  const dir = `${siteDir}/content/${section}`;
  if (!existsSync(dir)) return false;
  return readdirSync(dir, { recursive: true })
    .filter((file) => pattern.test(file))
    .some((file) => !/^draft:\s*true\s*$/m.test(readFileSync(`${dir}/${file}`, 'utf8')));
};

const emptySections = [
  [`${postsPath}/`, hasLivePosts('writing', /\.md$/)],
  ['/teaching/', hasLivePosts('teaching', /(^|\/)index\.md$/)],
  ['/talks/', (site.talks ?? []).length > 0],
]
  .filter(([, live]) => !live)
  .map(([path]) => path);

export default defineConfig({
  site: site.url,
  output: 'static',
  build: { inlineStylesheets: 'never' },
  integrations: [
    professionRoutes,
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return !path.startsWith('/admin/') && path !== '/404/' && !emptySections.includes(path);
      },
    }),
  ],
});
