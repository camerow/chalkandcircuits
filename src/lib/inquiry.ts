// The inquiry form in the closing section. It is a form of the EmDash Forms
// plugin, so its fields, labels, button, confirmation message, notification
// address and autoresponder are edited in the admin under Forms, and every
// submission is kept under Submissions.
//
// The page draws the form itself and posts it to /inquiry, which hands it to the
// plugin on the server. That way it works without JavaScript and the page ships
// no script for it.
import type { AstroGlobal } from "astro";
import { getPublicPluginApiRouteHandler } from "emdash/plugin-utils";

/** The slug of the form in the admin. */
export const INQUIRY_FORM = "inquiry";

const PLUGIN = "emdash-forms";

export interface InquiryField {
	id: string;
	type: string;
	label: string;
	name: string;
	placeholder?: string;
	helpText?: string;
	required: boolean;
	width?: "full" | "half";
	validation?: { minLength?: number; maxLength?: number };
	options?: { label: string; value: string }[];
}

export interface InquiryForm {
	slug: string;
	fields: InquiryField[];
	submitLabel: string;
	honeypot: boolean;
}

/** The types this page knows how to draw. A form using any other is not shown. */
const DRAWN = new Set(["text", "email", "tel", "url", "textarea", "select"]);

type Global = Pick<AstroGlobal, "locals" | "url" | "request">;

function pluginRequest(Astro: Global, path: string, body: unknown): Request {
	// The visitor's headers go along so the plugin sees their address and agent.
	const headers = new Headers(Astro.request.headers);
	headers.set("Content-Type", "application/json");
	headers.delete("Content-Length");
	return new Request(new URL(`/_emdash/api/plugins/${PLUGIN}/${path}`, Astro.url), {
		method: "POST",
		headers,
		body: JSON.stringify(body),
	});
}

/** The active inquiry form, or undefined when it is missing, paused, or uses a field this page cannot draw. */
export async function loadInquiryForm(Astro: Global): Promise<InquiryForm | undefined> {
	const handle = getPublicPluginApiRouteHandler(Astro.locals);
	if (!handle) return undefined;
	const res = await handle(
		PLUGIN,
		"POST",
		"definition",
		pluginRequest(Astro, "definition", { id: INQUIRY_FORM }),
	).catch(() => undefined);
	const data = res?.success ? (res.data as Record<string, any>) : undefined;
	if (!data || data.status !== "active" || !Array.isArray(data.pages)) return undefined;
	const fields: InquiryField[] = data.pages.flatMap(
		(page: { fields: InquiryField[] }) => page.fields,
	);
	if (!fields.length || !fields.every((f) => DRAWN.has(f.type))) return undefined;
	return {
		slug: data.slug,
		fields,
		submitLabel: data.settings?.submitLabel || "Send",
		// Turnstile needs a script, so the page treats the form as honeypot-protected.
		honeypot: data.settings?.spamProtection !== "none",
	};
}

export type InquiryResult =
	{ ok: true; message: string } | { ok: false; message: string; fields: Record<string, string> };

/** Pass a posted form to the plugin, which validates, stores and sends the notifications. */
export async function submitInquiry(Astro: Global): Promise<InquiryResult> {
	const posted = await Astro.request.formData().catch(() => undefined);
	const fields: Record<string, string> = {};
	for (const [key, value] of posted ?? []) {
		if (typeof value === "string") fields[key] = value.slice(0, 10_000);
	}
	const handle = getPublicPluginApiRouteHandler(Astro.locals);
	if (!handle || !posted) {
		return { ok: false, message: "The form could not be sent.", fields };
	}
	const res = await handle(
		PLUGIN,
		"POST",
		"submit",
		pluginRequest(Astro, "submit", { formId: INQUIRY_FORM, data: fields }),
	).catch(() => undefined);
	// A note that fails the form's own checks comes back as a successful call
	// whose body says success: false and lists the problems.
	type Body = { success?: boolean; message?: string; errors?: { message: string }[] };
	const body = res?.success ? (res.data as Body | undefined) : undefined;
	if (body && body.success !== false) {
		return { ok: true, message: body.message || "Thanks, your note is in." };
	}
	const details = res?.error?.details as { errors?: { message: string }[] } | undefined;
	const errors = body?.errors ?? details?.errors;
	const message = errors?.map((e) => e.message).join(" ") || res?.error?.message;
	return { ok: false, message: message || "The form could not be sent.", fields };
}
