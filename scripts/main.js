import { MODULE_ID } from "./constants.js";
import { getLuck, getOutcome, rollLuck, setLuck } from "./luck.js";
import { registerSheet, widenCharacterSettings } from "./sheet.js";

Hooks.once("setup", () => {
	widenCharacterSettings();
});

Hooks.once("init", () => {
	registerSheet();
	game.modules.get(MODULE_ID).api = {
		/** The actor's Luck (0 when never set). */
		get: actor => getLuck(actor),
		/** Sets the actor's Luck to a whole number (negative allowed). */
		set: (actor, value) => setLuck(actor, value),
		/** Rolls Luck for the actor (default: controlled token, else the user's character) and posts it to chat. */
		roll: actor => rollLuck(actor),
		/** "hope", "fear" or "critical" for a Hope die (with Luck) and a Fear die. */
		outcome: (hope, fear) => getOutcome(hope, fear)
	};
});
