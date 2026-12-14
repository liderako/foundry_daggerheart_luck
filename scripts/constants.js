export const MODULE_ID = "mist-age-luck";

/** Actor flag with the character's Luck: a whole number, may be negative; missing means 0. */
export const VALUE_FLAG = "value";

/** Faces of the dice when the actor has no rule of its own. */
export const DEFAULT_FACES = 12;

/** How a Luck roll ended: the Hope die (with Luck) is higher, the Fear die is higher, or they are equal. */
export const OUTCOMES = {
	HOPE: "hope",
	FEAR: "fear",
	CRITICAL: "critical"
};
