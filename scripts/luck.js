import { DEFAULT_FACES, MODULE_ID, OUTCOMES, VALUE_FLAG } from "./constants.js";

/** The actor's Luck: a whole number, 0 when it was never set. */
export function getLuck(actor) {
	const value = Number(actor?.getFlag(MODULE_ID, VALUE_FLAG));
	return Number.isFinite(value) ? Math.trunc(value) : 0;
}

export async function setLuck(actor, value) {
	const luck = Math.trunc(Number(value));
	return actor.setFlag(MODULE_ID, VALUE_FLAG, Number.isFinite(luck) ? luck : 0);
}

/**
 * Hope with Luck against Fear: the higher one wins; equal dice are a critical success, as in a duality roll.
 * @param {number} hope The Hope die with Luck added.
 * @param {number} fear The Fear die.
 */
export function getOutcome(hope, fear) {
	if (hope > fear) {
		return OUTCOMES.HOPE;
	}
	if (hope < fear) {
		return OUTCOMES.FEAR;
	}
	return OUTCOMES.CRITICAL;
}

/** The character's own Hope/Fear die size (the system rule), d12 by default. */
function getFaces(actor, key) {
	const faces = Number(actor?.system?.rules?.dualityRoll?.[key]);
	return Number.isFinite(faces) && faces > 0 ? faces : DEFAULT_FACES;
}

/** The actor of the controlled token, else the user's own character. */
export function getDefaultActor() {
	return canvas?.tokens?.controlled?.[0]?.actor ?? game.user.character ?? null;
}

/**
 * Rolls Luck: the Hope die plus Luck against the Fear die, no difficulty, no Hope or Fear gained.
 * Posts the result to chat and returns it.
 * @returns {Promise<{luck: number, hopeDie: number, fearDie: number, hope: number, fear: number, outcome: string, message: ChatMessage}|null>}
 */
export async function rollLuck(actor = getDefaultActor()) {
	if (!actor) {
		ui.notifications.warn(game.i18n.localize("MIST_LUCK.NoActor"));
		return null;
	}

	const luck = getLuck(actor);
	const hopeFaces = getFaces(actor, "defaultHopeDice");
	const fearFaces = getFaces(actor, "defaultFearDice");
	// "h" and "f" are the system's Hope and Fear die modifiers: Dice So Nice paints the dice in the Hope and Fear colours.
	const roll = await new Roll(`1d${hopeFaces}h + 1d${fearFaces}f`).evaluate();
	const hopeDie = roll.dice[0].total;
	const fearDie = roll.dice[1].total;
	const hope = hopeDie + luck;
	const fear = fearDie;
	const result = { luck, hopeDie, fearDie, hope, fear, outcome: getOutcome(hope, fear) };

	const ChatMessageClass = foundry.utils.getDocumentClass("ChatMessage");
	// Foundry 14 calls the roll mode "message mode"; 13 still has "rollMode".
	const modeKey = game.settings.settings.has("core.messageMode") ? "messageMode" : "rollMode";
	const message = await ChatMessageClass.create(
		{
			user: game.user.id,
			speaker: ChatMessageClass.getSpeaker({ actor }),
			content: renderCard(result),
			rolls: [roll],
			sound: CONFIG.sounds.dice,
			flags: { [MODULE_ID]: result }
		},
		{ [modeKey]: game.settings.get("core", modeKey) }
	);

	return { ...result, message };
}

function renderCard({ luck, hopeDie, fearDie, hope, fear, outcome }) {
	const localize = key => game.i18n.localize(`MIST_LUCK.${key}`);
	const luckText = luck > 0 ? `+${luck}` : `${luck}`;
	const hopeDetail = luck === 0
		? ""
		: `<span class="mist-luck-die-detail">${hopeDie} ${luck > 0 ? "+" : "−"} ${Math.abs(luck)}</span>`;
	const outcomeKey = {
		[OUTCOMES.HOPE]: "Outcome.Hope",
		[OUTCOMES.FEAR]: "Outcome.Fear",
		[OUTCOMES.CRITICAL]: "Outcome.Critical"
	}[outcome];

	return `
		<div class="mist-luck-card ${outcome}">
			<div class="mist-luck-title">
				<i class="fa-solid fa-clover"></i>
				<span>${localize("Name")} ${luckText}</span>
			</div>
			<div class="mist-luck-dice">
				<div class="mist-luck-die hope">
					<span class="mist-luck-die-label">${localize("Hope")}</span>
					<span class="mist-luck-die-value">${hope}</span>
					${hopeDetail}
				</div>
				<span class="mist-luck-vs">vs</span>
				<div class="mist-luck-die fear">
					<span class="mist-luck-die-label">${localize("Fear")}</span>
					<span class="mist-luck-die-value">${fear}</span>
				</div>
			</div>
			<div class="mist-luck-outcome">${localize(outcomeKey)}</div>
		</div>`;
}
