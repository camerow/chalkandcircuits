#!/usr/bin/env node
// Uploads the landing page images in seed/media to an EmDash site and sets
// them on its entries, the way applying the seed would. Use it on a site whose
// content was added without images, such as the production database, which
// already had content when the seed changed. Images already in the library
// are reused, matched by their contents, so running it twice is harmless.
//
//   node tools/attach-media.mjs --url https://chalkandcircuits.com
//
// It runs the EmDash CLI, so sign in first with `npx emdash login --url <site>`
// or set EMDASH_TOKEN. On http://localhost:4321 the development bypass signs in.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const urlFlag = process.argv.indexOf("--url");
const site = urlFlag > 0 ? process.argv[urlFlag + 1] : undefined;
if (!site) {
	console.error("Usage: node tools/attach-media.mjs --url <site>");
	process.exit(1);
}

const emdash = (...args) =>
	JSON.parse(
		execFileSync("npx", ["emdash", ...args, "--url", site, "--json"], {
			cwd: root,
			encoding: "utf8",
			stdio: ["ignore", "pipe", "inherit"],
		}),
	);

const seed = JSON.parse(readFileSync(join(root, "seed/seed.json"), "utf8"));
const uploaded = new Map();

function upload({ url, alt }) {
	const file = join("seed/media", basename(new URL(url).pathname));
	if (!uploaded.has(file)) {
		const media = emdash("media", "upload", file, ...(alt ? ["--alt", alt] : []));
		uploaded.set(file, media);
		console.log(`Uploaded ${file}`);
	}
	const media = uploaded.get(file);
	return {
		provider: "local",
		id: media.id,
		alt: alt || media.alt || undefined,
		width: media.width ?? undefined,
		height: media.height ?? undefined,
		mimeType: media.mimeType,
		filename: media.filename,
		meta: { storageKey: media.storageKey },
	};
}

for (const [collection, entries] of Object.entries(seed.content ?? {})) {
	for (const entry of entries) {
		const images = Object.entries(entry.data).filter(([, value]) => value?.$media);
		if (images.length === 0) continue;
		const data = Object.fromEntries(images.map(([field, value]) => [field, upload(value.$media)]));
		const current = emdash("content", "get", collection, entry.slug);
		emdash(
			"content",
			"update",
			collection,
			entry.slug,
			"--rev",
			current._rev,
			"--data",
			JSON.stringify(data),
		);
		console.log(`Set ${images.map(([field]) => field).join(", ")} on ${collection}/${entry.slug}`);
	}
}
