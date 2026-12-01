// Brand styling for a case study, picked by the entry's slug. Copy lives in
// EmDash; the marks and theme classes are design and live here.
import carcalculusCard from "../marks/carcalculus-card.svg?raw";
import carcalculusLockup from "../marks/carcalculus-lockup.svg?raw";
import sendtallyCard from "../marks/sendtally-card.svg?raw";
import sendtallyLockup from "../marks/sendtally-lockup.svg?raw";

export interface Brand {
	/** Section theme class: palette and typefaces. */
	theme: string;
	/** Class for the small uppercase labels. */
	label: string;
	card: string;
	cardMark: string;
	lockup: string;
	/** Markup for a two-tone wordmark. Without one, the entry's name is used. */
	wordmark?: string;
	links: string;
}

const sendtally: Brand = {
	theme: "st",
	label: "pm",
	card: "card-st",
	cardMark: sendtallyCard,
	lockup: sendtallyLockup,
	links: "links pm",
};

const brands: Record<string, Brand> = {
	sendtally,
	carcalculus: {
		theme: "cc",
		label: "cm",
		card: "card-cc",
		cardMark: carcalculusCard,
		lockup: carcalculusLockup,
		wordmark: "Car<b>Calculus</b>",
		links: "links",
	},
};

/** A case study added in the admin with no brand here gets the sendtally theme without its marks. */
export const brandFor = (slug: string): Brand =>
	brands[slug] ?? { ...sendtally, cardMark: "", lockup: "" };
