import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	site: "https://chalkandcircuits.com",
	output: "server",
	// EmDash fixes the admin at /_emdash/admin, so /admin is a short alias for it.
	redirects: { "/admin": { status: 302, destination: "/_emdash/admin" } },
	adapter: cloudflare(),
	// Each page is one document with its styles inline, as it was when it was a static file.
	build: { inlineStylesheets: "always" },
	// A cache hit is served from Cloudflare's cache without running the Worker.
	// EmDash purges these tags when an entry in the named collection is published.
	cache: { provider: cacheCloudflare() },
	routeRules: {
		"/": { maxAge: 86_400, swr: 604_800, tags: ["home", "case_studies", "work_history", "all"] },
		"/work/[slug]": {
			maxAge: 86_400,
			swr: 604_800,
			tags: ["home", "case_studies", "deep_dives", "all"],
		},
	},
	integrations: [
		react(), // the EmDash admin is a React app; the public page ships no scripts
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
		}),
	],
	devToolbar: { enabled: false },
});
