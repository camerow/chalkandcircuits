# Chalk & Circuits

Will Cameron's portfolio site: a home page and a page per body of work, rendered by Astro on Cloudflare Workers, with the copy managed in EmDash.

## Commands

```bash
pnpm dev          # Astro dev server on http://localhost:4321
pnpm typecheck    # generate Worker types, then astro check
pnpm format       # format with Prettier (CI runs pnpm format:check)
pnpm build        # production build into dist/
pnpm preview      # serve the production build locally
pnpm deploy       # build and deploy to Cloudflare (ask Will first)
```

The admin is at `http://localhost:4321/_emdash/admin`.
In development, `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` completes setup from the seed and signs in as a development admin with no passkey.
`wrangler.jsonc` sets `EMDASH_SITE_URL` to the production domain, so passkeys bind there.
To register a passkey locally instead, put `EMDASH_SITE_URL=http://localhost:4321` in a gitignored `.dev.vars`.
Local content lives in `.wrangler/state`; delete that folder to start again from the seed.

## Where things live

| Path                             | What it holds                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------ |
| `seed/seed.json`                 | The content model and the starting copy. It is applied once, to an empty database.               |
| `src/pages/index.astro`          | The home page: introduction, a card per body of work, work history, working habits.              |
| `src/pages/work/[slug].astro`    | One body of work on its own page, at `/work/<case study slug>`.                                  |
| `src/pages/404.astro`            | Any other address.                                                                               |
| `src/layouts/Base.astro`         | Document head, header, contact footer.                                                           |
| `src/components/SiteNav.astro`   | Header navigation: a Work menu listing every case study, then the `primary` menu's links.        |
| `src/components/CaseStudy.astro` | One case study, with its in-depth sections.                                                      |
| `src/components/WorkCard.astro`  | The card that links to a body of work, on the home page and at the foot of the other work pages. |
| `src/components/Timeline.astro`  | The work history timeline.                                                                       |
| `src/lib/site.ts`                | Loads what every page needs: the home entry and the case studies.                                |
| `src/figures/*.html`             | Hand-made HTML and CSS diagrams. Editors pick one by file name.                                  |
| `src/marks/*.svg`                | Logos and wordmarks.                                                                             |
| `src/lib/brands.ts`              | Theme classes and marks for each case study, picked by slug.                                     |
| `src/styles/site.css`            | All styles. They are inlined into the page at build time.                                        |
| `public/assets`                  | Fonts and screenshots, served as static files.                                                   |
| `tools/og-image.html`            | Source for the link preview image.                                                               |

## Content model

- `home`: one entry with the slug `home`. Introduction, tally, habits, AI practice, work history heading, contact and footer.
- `case_studies`: one entry per body of work. The slug is the page's address under `/work/` and selects its brand in `src/lib/brands.ts`.
- `deep_dives`: full-width sections inside a case study, joined by the `case_study` slug field.
- `work_history`: one entry per role, drawn as the home page's timeline, newest start date first. Neighbouring roles with the same organization read as one tenure. A role's `case_study` slug links it to that page. Highlights are typed one per line. A role linked to a case study shows that product's mark; any other role shows its uploaded `logo`, or its first letter.
- The header lists the published case studies by itself, so a new body of work needs no menu change. The `primary` menu holds the other links, such as `/#how`.

Adding a body of work means publishing a `case_studies` entry. Give it a brand in `src/lib/brands.ts` and screenshots in `CaseStudy.astro`, or it takes the sendtally theme without marks.

Copy belongs in EmDash and design belongs in code.
Figures, logos and screenshots are design, so they stay in the repository.
A number that appears in both a figure and the copy has to be changed in both places.

## Rules

- The public pages ship no JavaScript. Keep it that way: no client directives, no script tags.
- Every page that reads EmDash content is server-rendered. Pass each query's `cacheHint` to `Astro.cache.set()` so publishing purges the cached page. A new route also needs a rule in `astro.config.mjs`.
- Adding a figure means adding the file to `src/figures` and its name to the figure options on the `case_studies` and `deep_dives` fields.
- `seed/seed.json` does not change a database that already has content. Change a live site's model in the admin, or follow the EmDash schema evolution guide.
- `emdash-env.d.ts` is generated when the dev server starts. Do not edit it by hand.
- CI runs `pnpm format:check` and `pnpm typecheck` on every pull request. Run `pnpm format` before committing.
- Pull requests get a Cloudflare preview through Workers Builds. Previews use the `previews` block in `wrangler.jsonc`: a shared staging database and bucket, never production's, and no cron.
- EmDash skills for agents are in `.agents/skills`. The EmDash docs are available through the `emdash-docs` server in `.mcp.json`.
