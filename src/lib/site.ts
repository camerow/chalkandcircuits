// What every page needs: the home entry, for the contact footer, and the
// bodies of work, for the header navigation.
import type { AstroGlobal } from "astro";
import { getEmDashCollection, getEmDashEntry } from "emdash";

export async function loadSite(Astro: AstroGlobal) {
	const [homeResult, studiesResult] = await Promise.all([
		getEmDashEntry("home", "home"),
		getEmDashCollection("case_studies"),
	]);
	for (const result of [homeResult, studiesResult]) {
		if (result.error) throw result.error;
		if (Astro.cache?.enabled) Astro.cache.set(result.cacheHint);
	}
	return {
		home: homeResult.entry ?? undefined,
		studies: studiesResult.entries.toSorted((a, b) => a.data.position - b.data.position),
	};
}

/** Where a body of work lives. */
export const workPath = (slug: string) => `/work/${slug}`;

/** "01", "02": the number shown beside a case study. */
export const ordinal = (position: number) => String(position).padStart(2, "0");
