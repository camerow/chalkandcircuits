// Loads everything the page shows: the landing entry, its lists, the page
// navigation and the site settings. Every query's cache hint is registered, so
// publishing any of them purges the cached page.
import type { AstroGlobal } from "astro";
import {
	getEmDashCollection,
	getEmDashEntry,
	getMenuWithCacheHint,
	getSiteSettingsWithCacheHint,
} from "emdash";

export async function loadLanding(Astro: AstroGlobal) {
	const [landing, trust, services, steps, products, menu, settings] = await Promise.all([
		getEmDashEntry("landing", "landing"),
		getEmDashCollection("trust_points"),
		getEmDashCollection("services"),
		getEmDashCollection("steps"),
		getEmDashCollection("products"),
		getMenuWithCacheHint("landing"),
		getSiteSettingsWithCacheHint(),
	]);
	for (const result of [landing, trust, services, steps, products]) {
		if (result.error) throw result.error;
		if (Astro.cache?.enabled) Astro.cache.set(result.cacheHint);
	}
	if (Astro.cache?.enabled) {
		Astro.cache.set(menu.cacheHint);
		Astro.cache.set(settings.cacheHint);
	}
	const ordered = <T extends { data: { position: number } }>(entries: T[]) =>
		entries.toSorted((a, b) => a.data.position - b.data.position);
	return {
		landing: landing.entry ?? undefined,
		trust: ordered(trust.entries),
		services: ordered(services.entries),
		steps: ordered(steps.entries),
		products: ordered(products.entries),
		nav: menu.data?.items ?? [],
		siteName: settings.data.title ?? "Chalk & Circuits",
	};
}

/** A multi-line field: one item per line, blank lines dropped. */
export const lines = (value: string | undefined | null): string[] =>
	(value ?? "")
		.split("\n")
		.map((line) => line.trim())
		.filter(Boolean);
