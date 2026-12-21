import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { formsPlugin } from "@emdash-cms/plugin-forms";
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
		"/": {
			maxAge: 86_400,
			swr: 604_800,
			tags: ["landing", "trust_points", "services", "steps", "products", "all"],
		},
	},
	integrations: [
		react(), // the EmDash admin is a React app; the public page ships one small script
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			// The inquiry form in the closing section. Its fields, notification address and spam
			// protection are set in the admin under Forms; submissions are kept under Submissions.
			plugins: [formsPlugin()],
		}),
	],
	devToolbar: { enabled: false },
});
