# astro-personal-sites

One Astro engine that builds static personal sites for three kinds of profile: platform engineer, product manager and research scholar. Each person gets a folder under `sites/` with their content and a `site.json` that names a profession preset. Each site deploys as its own Cloudflare Pages project from the same repository.

The output is plain HTML and CSS with no client-side framework, a strict Content Security Policy in `public/_headers`, and a build-time check that fails when private strings reach the output.

![Home page of the example site](docs/screenshot.png)

## Quick start

1. Click **Use this template** on GitHub to create your own copy ([GitHub docs](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)).
2. Install and run the example site:

```sh
npm ci
SITE_ID=example npm run dev
```

Open the URL that `astro dev` prints ([Astro CLI reference](https://docs.astro.build/en/reference/cli-reference/)). Node 22.23.4 or newer is required.

The repository has an `.npmrc` that pins the public npm registry. Keep it if your global npm config points at a private registry, or the lockfile will pick up private URLs.

## Adding your own site

1. Copy `sites/example` to `sites/<your-id>`.
2. Edit `sites/<your-id>/site.json`. The schema and every field it accepts live in `src/lib/site.ts`.
3. Write case studies in `content/work`, posts in `content/writing`, and the About and Now pages in `content/pages`.
4. Optionally add `photo.jpg`, `og.png` (1200 by 630) and `apple-touch-icon.png` to the site folder. Without a photo the home page shows your initials.
5. Run `SITE_ID=<your-id> npm run dev`.

### Switching profession

Set `"profession"` in `site.json` to `engineer`, `pm` or `scholar`. Each preset has its own home page and its own pages in `src/routes/<profession>/`. The PM preset reads `shipped`, `process`, `howIWork`, `languages` and a `now.md` page. The scholar preset reads `publications`, `thesis`, `honours`, `researchInterests` and `teachingInterests`, and takes teaching posts from `content/teaching/<slug>/index.md`. A resume or CV PDF named `<Your_Name>_Resume.pdf` (PM) or `<Your_Name>_CV.pdf` (scholar) in the site folder is published next to the page.

### GitHub and Medium

Set `"github"` to a GitHub login to list pinned repositories and outside pull requests on the engineer pages. This calls the GitHub API at build time and needs a `GITHUB_TOKEN` environment variable. Set `"medium"` to a Medium username to list posts from its public feed. The example site sets neither, so it builds with no secrets.

## Deploying

Each site is its own Cloudflare Pages project connected to this repository ([Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)). Cloudflare allows up to five Pages projects per repository ([monorepos](https://developers.cloudflare.com/pages/configuration/monorepos/)).

For each project, set these in the build settings ([build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)):

- Build command: `npm run build && npm run check`
- Build output directory: `dist`
- Environment variable `SITE_ID`: the folder name under `sites/`
- Environment variable `NODE_VERSION`: `24` ([build image](https://developers.cloudflare.com/pages/configuration/build-image/))
- Environment variable `LEAK_DENYLIST`: see below

Astro also documents Cloudflare deployment in its own guide ([Astro on Cloudflare](https://docs.astro.build/en/guides/deploy/cloudflare/)). Security headers come from `public/_headers` ([headers](https://developers.cloudflare.com/pages/configuration/headers/)). Set `"indexable": true` in `site.json` once you want search engines to index the site.

## Leak check

`npm run check` runs `scripts/check-dist.sh` over `dist` and fails the build when it finds a forbidden string. It always checks a few generic patterns, such as phone numbers, Gmail addresses and words like "salary". It then adds private strings for the site, each matched as a whole word, case insensitive:

- When the `LEAK_DENYLIST` environment variable is set, it uses that. Put one extended regular expression in it, for example `(Old Employer|secret-project)`, because the Cloudflare dashboard cannot hold newlines.
- Otherwise it reads `sites/<id>/denylist.local.txt`, one string per line. That file is ignored by Git, so your private strings never reach the repository. See `sites/example/denylist.local.txt.example` for the format.

The CI workflow passes a repository secret named `LEAK_DENYLIST` to the check. Add every site to the matrix in `.github/workflows/ci.yml`.

## Optional CMS

The engine ships [Sveltia CMS](https://sveltiacms.app/docs/start) at `/admin` for editing content in the browser. It commits straight to your repository. To use it, add this to `site.json`:

```json
"cms": { "repo": "owner/repo", "branch": "main", "authUrl": "https://your-worker.workers.dev" }
```

`authUrl` is the URL of a [Sveltia CMS Additions](https://github.com/sveltia/sveltia-cms-additions/blob/main/docs/setup.md) Worker, which handles GitHub sign-in. The admin CSP in `public/_headers` allows any `*.workers.dev` host. Narrow it to your Worker's host once you have one. Without `cms`, the admin page loads but has no repository to edit.

## License

MIT, see [LICENSE](LICENSE).
