import { MODULE_ID, VALUE_FLAG } from "./constants.js";
import { getLuck, rollLuck } from "./luck.js";

/** Class on a trait row that holds Luck as a seventh cell; luck.css fits seven cells into it. */
const ROW_CLASS = "mist-luck-row";

/**
 * Width of the character settings window (system: 455px, made for six trait cells of 65px):
 * one more 65px cell with its gap, so the seven cells keep the system's size.
 */
const SETTINGS_WIDTH = 525;

/**
 * Luck sits on the character sheet as one more trait after the six system traits (clicking it rolls Luck),
 * and its value is edited next to the traits in the sheet's settings window (wrench button).
 */
export function registerSheet() {
	Hooks.on("renderCharacterSheet", onRenderCharacterSheet);
	Hooks.on("renderDHCharacterSettings", onRenderCharacterSettings);
}

/** Widens the character settings window so the trait row has room for the seventh cell. Call on setup. */
export function widenCharacterSettings() {
	const settingsClass = game.system.api?.applications?.sheetConfigs?.CharacterSettings;
	if (!settingsClass) {
		return;
	}
	const position = settingsClass.DEFAULT_OPTIONS.position ?? {};
	if ((position.width ?? 0) < SETTINGS_WIDTH) {
		settingsClass.DEFAULT_OPTIONS.position = { ...position, width: SETTINGS_WIDTH };
	}
}

function formatValue(value) {
	return value > 0 ? `+${value}` : `${value}`;
}

function onRenderCharacterSheet(app, element) {
	const actor = app.document;
	if (actor?.type !== "character") {
		return;
	}
	const traits = element.querySelector(".character-traits");
	if (!traits) {
		return;
	}
	traits.querySelector(".mist-luck-trait")?.remove();
	traits.classList.add(ROW_CLASS);
	traits.append(buildTrait(actor, traits));
}

function buildTrait(actor, traits) {
	const name = game.i18n.localize("MIST_LUCK.Name");
	const trait = document.createElement("div");
	trait.className = "trait mist-luck-trait";
	trait.dataset.tooltip = `<b>${name}:</b><br>${game.i18n.localize("MIST_LUCK.Hint")}`;

	const nameRow = document.createElement("div");
	nameRow.className = "trait-name";
	const nameText = document.createElement("span");
	nameText.textContent = name;
	nameRow.append(nameText);

	const valueArea = document.createElement("div");
	valueArea.className = "trait-value-area";
	// The same shield frame the system draws behind each trait value.
	const frame = traits.querySelector(".trait:not(.mist-luck-trait) .trait-value-area svg");
	if (frame) {
		valueArea.append(frame.cloneNode(true));
	}
	const value = document.createElement("div");
	value.className = "trait-value";
	const valueText = document.createElement("span");
	valueText.textContent = formatValue(getLuck(actor));
	value.append(valueText);
	valueArea.append(value);

	trait.append(nameRow, valueArea);

	if (actor.isOwner) {
		trait.addEventListener("click", event => {
			event.preventDefault();
			event.stopPropagation();
			rollLuck(actor);
		});
	} else {
		trait.classList.add("mist-luck-readonly");
	}
	return trait;
}

function onRenderCharacterSettings(app, element) {
	const actor = app.document;
	const container = element.querySelector(".traits-inner-container");
	if (!actor || !container || container.querySelector(".mist-luck-setting")) {
		return;
	}

	const row = document.createElement("div");
	row.className = "trait-container mist-luck-setting";
	const label = document.createElement("span");
	label.textContent = game.i18n.localize("MIST_LUCK.Name");
	// Same input as the system's traits: the settings form saves it to the actor on change.
	const input = document.createElement("input");
	input.type = "text";
	input.dataset.dtype = "Number";
	input.name = `flags.${MODULE_ID}.${VALUE_FLAG}`;
	input.value = String(getLuck(actor));
	row.append(label, input);
	container.classList.add(ROW_CLASS);
	container.append(row);
}
