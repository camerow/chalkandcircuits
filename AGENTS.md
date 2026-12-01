# Chalk & Circuits

Will Cameron's portfolio site: one page, rendered by Astro on Cloudflare Workers, with its copy managed in EmDash.

## Commands

```bash
pnpm dev          # Astro dev server on http://localhost:4321
pnpm typecheck    # generate Worker types, then astro check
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

| Path | What it holds |
| --- | --- |
| `seed/seed.json` | The content model and the starting copy. It is applied once, to an empty database. |
| `src/pages/index.astro` | The page: introduction, case studies, working habits. |
| `src/layouts/Base.astro` | Document head, header navigation, contact footer. |
| `src/components/CaseStudy.astro` | One case study, with its in-depth sections. |
| `src/figures/*.html` | Hand-made HTML and CSS diagrams. Editors pick one by file name. |
| `src/marks/*.svg` | Logos and wordmarks. |
| `src/lib/brands.ts` | Theme classes and marks for each case study, picked by slug. |
| `src/styles/site.css` | All styles. They are inlined into the page at build time. |
| `public/assets` | Fonts and screenshots, served as static files. |
| `tools/og-image.html` | Source for the link preview image. |

## Content model

- `home`: one entry with the slug `home`. Introduction, tally, habits, AI practice, contact and footer.
- `case_studies`: one entry per product. The slug is the section's anchor and selects its brand in `src/lib/brands.ts`.
- `deep_dives`: full-width sections inside a case study, joined by the `case_study` slug field.
- The header navigation is the `primary` menu.

Copy belongs in EmDash and design belongs in code.
Figures, logos and screenshots are design, so they stay in the repository.
A number that appears in both a figure and the copy has to be changed in both places.

## Rules

- The public page ships no JavaScript. Keep it that way: no client directives, no script tags.
- Every page that reads EmDash content is server-rendered. Pass each query's `cacheHint` to `Astro.cache.set()` so publishing purges the cached page.
- Adding a figure means adding the file to `src/figures` and its name to the figure options on the `case_studies` and `deep_dives` fields.
- `seed/seed.json` does not change a database that already has content. Change a live site's model in the admin, or follow the EmDash schema evolution guide.
- `emdash-env.d.ts` is generated when the dev server starts. Do not edit it by hand.
- EmDash skills for agents are in `.agents/skills`. The EmDash docs are available through the `emdash-docs` server in `.mcp.json`.
