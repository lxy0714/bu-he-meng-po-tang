[中文](roadmap.md) | English

# Roadmap

This is the public roadmap for *No Mengpo Soup*. Every item comes from the settled 627-item development plan (current progress: 94/627). Ordering is indicative; actual delivery prevails.

## Done

- **Five world-event items (v1.3.0)**: bluff encounters (U-437), the centennial beast tide on a cross-life world calendar (U-438), era events — Spirit Tide / Ruins Awakening (U-439), the four-ring Calamity Chain advancing across lives (U-440), and spirit-treasure viewings that grant insight (U-442).
- **Art & audio integration in five parts (v1.3.0)**: ink-tone Game-icons throughout the UI, a sound layer (28 mapped effects plus location ambience), ink-wash portraits (12 NPCs / 10 duel opponents / three hero age tiers), bespoke special-event illustrations, and 5 Chinese-style BGM tracks with a scene-based music layer. These five are presentation-layer work and are not counted in the 627-item plan.
- **Technique system (Q38) & tiers**: technique proficiency as layers (a full stack graduates to mastery), a technique page, a knowledge codex, one codex-mastered technique carried free at settlement, and five technique tiers （凡 / 黄 / 玄 / 地 / 天） (U-086, U-612–U-614, U-626).
- **The rootless start (U-627)**: a new "no spirit root" birth root — body techniques only, cultivation becomes body tempering, qi-gathering techniques barred on every path.
- **Exploration & secret realms**: exploration-event distribution density (U-399), realm-gated region unlocks settled (U-400), and three new secret-realm locations with fixed caches and hidden bosses (U-401).
- **Ten event-system items (v1.2.0)**: three random-exploration modes (U-402), exploration categories (U-403), multi-stage quest chains (U-407), round goals (U-408), yearly action points (U-409), annual events (U-410), flip-grid exploration (U-412), breakthrough pills & forbidden-ground duels (U-414), the tribulation rite (U-415), and attribute resonance / imbalance (U-416).

## Near term

- **Planned event & system items**: school builds, bloodline rebirth, cultivation-reset re-cultivation, voluntary reincarnation, and the remaining settled items, delivered one by one.

## Mid term

- **Turn-based combat (Q39)**: combat becomes fully turn-based — a combat-attribute system (attack / defense / speed / spirit power), five-element and school counters plus treasure effects first, then sets, assists, combo skills, meridians and comeback effects; the old single-roll resolution retires.
- **Backpack system (Q36)**: a backpack (equipment + item slots), equipment sets, storage-bag expansion and cross-life storage; the pill pouch merges into it.
- **Graded qi deviation (Q35)**: severity checks and rescue items implemented per the config tables.

## Long term

- **Multiplayer (asynchronous, later)**: real-time multiplayer with an AI game master proved impractical; the settled direction is asynchronous multiplayer — candidate forms include relay reincarnation (players take turns living one soul's successive lives), asynchronous duels (against data mirrors of friends' characters), cross-player buried treasures, and shared reincarnation trees / leaderboards. The exact form is undecided; single-player remains the main line.
- **Post-ascension chapters (D-5)**: a full new chapter after ascension (story version first, then new maps and rules).
- **Limited-lives challenge mode (D-2)**: unlimited reincarnation stays the default; a limited-lives run becomes an optional challenge mode.
- **Engine port & store release**: after the rules freeze, port to Godot (the logic core is pure TypeScript and all content lives in JSON configs, so the port surface is clean); Steam first, then TapTap.
- **Game UI internationalization (i18n)**: the game UI is currently Chinese-only; repository documentation is already bilingual. UI bilingual support requires extracting all client text into language packs and is scheduled as its own project.

## Open-source sync

The hosted version is the development mainline; this repository will publish new releases at milestone points (see the [Changelog](../CHANGELOG.en.md)).
