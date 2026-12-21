# Chalk & Circuits

The Chalk & Circuits studio site at chalkandcircuits.com: one landing page, rendered by Astro on Cloudflare Workers, with every word and picture managed in EmDash.
Will's portfolio, which used to live here, is now willcameron.dev in its own repository (`camerow/willcameron.dev`); the old `/work/<slug>` addresses redirect there.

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
`wrangler.jsonc` sets `EMDASH_SITE_URL` to the production domain, so passkeys bind there and images are optimized from there.
Locally, put `EMDASH_SITE_URL=http://localhost:4321` in a gitignored `.dev.vars`, or the page's images do not load.
Local content lives in `.wrangler/state`; delete that folder to start again from the seed.

The local Worker cannot download the seed's images, so after setup run `node tools/attach-media.mjs --url http://localhost:4321` to add them.

## Where things live

| Path                       | What it holds                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| `seed/seed.json`           | The content model and the starting copy. It is applied once, to an empty database.              |
| `seed/media`               | The starting images. The seed downloads them from GitHub at a pinned commit.                    |
| `src/pages/index.astro`    | The landing page and its one script: the services stage, the trail, the reveal on scroll.       |
| `src/pages/work/[...path]` | Redirects the old case study addresses to willcameron.dev.                                      |
| `src/pages/inquiry.astro`  | Where the inquiry form posts: thanks, or the form again with what went wrong. Never cached.     |
| `src/pages/404.astro`      | Any other address.                                                                              |
| `src/layouts/Base.astro`   | Document head, chalk texture filters, sticky header, footer.                                    |
| `src/lib/site.ts`          | Loads the landing entry, its lists, the `landing` menu and the site settings.                   |
| `src/lib/inquiry.ts`       | Loads the inquiry form from the Forms plugin and passes a posted note to it.                    |
| `src/components`           | The logo and the inquiry form.                                                                  |
| `src/styles/landing.css`   | All styles. They are inlined into the page at build time.                                       |
| `public/assets/fonts`      | Schibsted Grotesk, Geist Mono and Caveat.                                                       |
| `tools/attach-media.mjs`   | Uploads `seed/media` to a site and sets the images on its entries, for a database seeded early. |

## Content model

- `landing`: one entry with the slug `landing`. Every heading, line of copy, button label and the large pictures (landscape, photo, closing picture, link preview). In the multi-line fields each line break is a line break on the page; the credentials are one per line.
- `trust_points`: the short facts under the landscape.
- `services`: one entry per service. What is included is typed one per line. The first one is open when the page loads.
- `steps`: the stops on the trail in How it works. The first half get round markers on the crayon line, the rest square pads on the circuit trace.
- `products`: the live products in Work. `display` is Phone (two phone screens on the backdrop drawing) or Browser (the first screen in a browser window above it).
- The `landing` menu is the header and footer navigation. The header button jumps to `#call`.
- The inquiry form in the closing section is the form with the slug `inquiry` under Forms in the admin (the EmDash Forms plugin). Its fields, button label, confirmation message, notification address and autoresponder are set there, and every note is kept under Submissions. The heading and line above it are `form_heading` and `form_text` on the landing entry. Without an active `inquiry` form the page simply leaves the form out. The page draws text, email, phone, link, long text and choice fields; a form with any other kind is left out too.
- Notification emails go out through the email provider in Settings, Email (the built-in SMTP provider).
- `booking_url` is the Google Calendar booking page of will@chalkandcircuits.com. The closing button opens it in a new tab; without it, the button writes to the contact email.
- Every list is ordered by its `position` field. The site title in Settings is the wordmark; its ampersand is drawn in peach.

Copy and pictures belong in EmDash; layout, the drawn line, markers, glows, birds and motion belong in code.
The lights on the landscape and the lit cabin windows are placed for the current pictures, so a new landscape or closing picture may need them moved in `index.astro`.

## Rules

- The page ships one small script, bundled by Astro, for the services stage, the trail and the reveal on scroll. Everything has to read and work without it. Keep the rest script-free: no client directives.
- The inquiry form needs no script either: it posts to `/inquiry`, which calls the plugin's submit route on the server. Its spam protection is the plugin's honeypot; Turnstile needs a script, so leave it off.
- The landing page cache is purged when content is published, not when a form changes. A change to the form in the admin shows on the page once the cached copy expires (up to a day).
- Motion respects `prefers-reduced-motion`.
- Images go through EmDash's `Image` component with `placeholder={false}`, since most are transparent drawings. Decorative ones pass `alt=""`; the rest take their alt text from the media library.
- Every page that reads EmDash content is server-rendered. Pass each query's `cacheHint` to `Astro.cache.set()` so publishing purges the cached page. A new route also needs a rule in `astro.config.mjs`.
- `seed/seed.json` does not change a database that already has content. Change a live site's model in the admin, or follow the EmDash schema evolution guide.
- `emdash-env.d.ts` is generated when the dev server starts. Do not edit it by hand.
- CI runs `pnpm format:check` and `pnpm typecheck` on every pull request. Run `pnpm format` before committing.
- Pull requests get a Cloudflare preview through Workers Builds. Previews use the `previews` block in `wrangler.jsonc`: a shared staging database and bucket, never production's, and no cron.
- EmDash skills for agents are in `.agents/skills`. The EmDash docs are available through the `emdash-docs` server in `.mcp.json`.
