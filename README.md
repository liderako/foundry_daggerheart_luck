# The Mist Age - Luck

A Foundry VTT module for the Daggerheart system: a **Luck** characteristic for characters.

- **Luck roll** — rolling Luck is a fate roll: the Hope die plus Luck against the Fear die. There is no difficulty; the result is just **Hope** (higher Hope die) or **Fear** (higher Fear die). Equal dice are a **Critical Success**, as in a duality roll. Luck `+1` adds 1 to the Hope die, so Hope comes up more often; Luck `-1` takes 1 away, so Fear comes up more often. The roll gives no Hope or Fear tokens and moves no countdowns. The dice are the character's own Hope/Fear dice (d12 unless a rule changes them), painted in the Hope and Fear colours by Dice So Nice.
- **On the sheet** — Luck is shown after the six traits in the character sheet header; clicking it rolls Luck (owners only).
- **Setting the value** — in the sheet's settings window (wrench button), next to the traits. Any whole number, negative included.

Data: actor `flags["mist-age-luck"].value` (number; missing = 0). The roll's result is stored in the chat message's `flags["mist-age-luck"]` (`luck`, `hopeDie`, `fearDie`, `hope`, `fear`, `outcome`). A small API is at `game.modules.get("mist-age-luck").api` (`get`, `set`, `roll`, `outcome`); `api.roll()` without an actor uses the controlled token, else the user's character.

Releases: push a tag `vX.Y.Z`; the workflow builds `module.json` and `module.zip`.
