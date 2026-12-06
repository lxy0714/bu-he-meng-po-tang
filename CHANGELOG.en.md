[中文](CHANGELOG.md) | English

# Changelog

> This file records the real development milestones of *No Mengpo Soup*. v1.0.0 is the initial open-source release, collecting everything built before it in a hosted environment. All dates are actual completion dates; no fictional versions.

## v1.4.0 — The Full 627-Item Plan, Complete (2026-12-06)

### 2026-12-06 — Plan Zeroed Out & Two Whole-Game Test Rounds

- All 627 items of the strict update plan are dispositioned: 604 completed, 23 shelved (7 never-to-implement D-1 items, 5 backpack-cluster items, 11 engineering-toolchain items, awaiting later rulings).
- This sync carries batches 58–68 in full: sect expansion, cross-life cluster, turn-based combat cluster, post-ascension chapters and the challenge cluster; real bugs found on the way (e.g. the U-371 school-id mismatch) were fixed in-batch and regression-tested.
- Both whole-game test rounds are done: the self-check round ran 48 regression scripts + 9 special suites with zero regressions and 20 simulated lives; the real-click round played 21 lives with 31 key-node screenshots archived. Zero product bugs in either round, no new entries in the live error log, and the real save was never touched.
- Honestly unverified: BGM/SFX listening feel, real-device touch feel and frame rate, the timed mind-trial gameplay itself, and long-run balance above Nascent Soul.

## v1.3.1 — Music Expansion & Sound Settings (2026-12-01)

### 2026-12-01 — A Bigger Library & Per-Scene Picks

- A bigger library: background music grows from 5 tracks to 18 — 13 new Chinese-style tracks (4 by Kevin MacLeod, 9 by Otomusu), so exploration, cultivation, combat and settlement each have several candidates. See [Sources & Inspiration](docs/sources.en.md) for credits and licenses.
- Master volume: Settings → Game gains a master volume (default 70) — effects, ambience and music are all computed as "master × channel volume", so one slider rules the whole mix.
- The default music volume rises from 40 to 50 (players with saved settings keep their own values).
- Per-scene track selection: each of the five scenes — main menu / exploration / cultivation / combat / reincarnation settlement — can be assigned any of the 18 tracks, or set to "random rotation", which draws a scene-appropriate track each time you enter the scene. Changing the current scene's pick switches playback immediately.
- The music credits under Settings → About are regrouped by author (Shane Ivers 2 tracks, Kevin MacLeod 5, Otomusu 11).

## v1.3.0 — World Events, Art & Audio (2026-12-01)

### 2026-12-01 — The Calamity Chain & the Art/Audio Finale

- The Calamity Chain (U-440): a cross-reincarnation chain of world events in a fixed four-ring order — Dragon–Han Calamity → Sorcerer–Demon War → Investiture of the Gods → Journey to the West — advancing one ring per life and looping every four lives, its progress kept across reincarnations. Exploring may surface the current ring's event: join it (an exploration check — success pays heritage points and cultivation, failure only costs health, never death) or watch from afar (risk-free, half the cultivation, no heritage points). Completing a full cycle pays a bonus; a ring never witnessed is logged as "unwitnessed" at settlement and still advances. Legacy saves are placed on the ring their life count implies, with no retroactive rewards.
- Art & audio integration in five parts (icons / sound / portraits / backgrounds / music): (1) Icons — 45 Game-icons glyphs wired into the UI (page tabs, attributes and resources, type badges on all 15 location cards, item categories, common actions), all in single ink tone with a single cinnabar accent, plus a sweep removing leftover color emoji from player-visible text and de-duplicating seal characters against icons. (2) Sound — a new Web Audio layer with 28 mapped effects (clicks, dice, breakthrough success/failure, qi deviation, duels, trading, pickups, birth, settlement, …) and 5 location-based ambient loops; settings gain effect toggle/volume and an ambience toggle. (3) Portraits — 23 new AI ink-wash portraits: all 12 NPCs, all 10 duel opponents (the Heaven's Pride shares one portrait with his NPC self), and new young/elder hero portraits (the young-adult one is the original), switched automatically by age on the character page and shown on social and duel cards. (4) Backgrounds — 15 bespoke illustrations for special events (relic sites, heritage contests, spirit-treasure viewings, the calamity, the beast tide, …) in the event dialog; the 15 location scenes were audited one by one and already had a dedicated ink-wash image each, so none were replaced. (5) Music — a new music layer with 5 Chinese-style BGM tracks (main menu / exploration / cultivation / combat (the tribulation duel) / reincarnation settlement), crossfading on scene changes and looping seamlessly; settings gain a separate music toggle and volume. See [Sources & Inspiration](docs/sources.en.md) for asset credits and licenses.

### 2026-11-30 — Viewing the Spirit Treasures

- Spirit-treasure viewings (U-442): while exploring you may come upon an innate spirit treasure (the Immortal-Slaying Sword Array, the Taiji Diagram, the Pangu Banner, the Chaos Bell). Viewing it rolls an exploration check — difficulty set by the gap between the treasure's tier and your realm, clamped so a win is always mathematically possible. Success advances one learned technique by a layer (or pays cultivation if all are mastered); failure costs nothing and merely records the viewing. Each treasure appears once per life and resets on reincarnation; viewing grants insight, never the treasure itself.

### 2026-11-29 — Era Events

- Era events (U-439): at each life's birth an era is rolled — roughly a 30% chance (first life included) of an era event. A Spirit Tide life cultivates faster and breaks through more easily, but qi deviation turns deadlier; a Ruins Awakening life pays richer encounter rewards and location drops, against harder encounters and stronger foes. All danger scaling moves in tier steps with a difficulty clamp, so nothing becomes mathematically unwinnable. The era is announced at birth, badged on the character page for the whole life, recorded in the chronicle, and cleared on reincarnation; a life already in progress in a legacy save is not retroactively assigned one.

### 2026-11-27 — Bluffing & the Centennial Beast Tide

- Bluff encounters (U-437): while exploring you may be stopped (bandits, a rival sect's disciple, a demon cultivator — three scenarios) and try talking your way out by dressing an elder up as a "hidden patriarch" — an exploration check with a bonus converted from your sect reputation. Success walks away unharmed with reputation +2; failure costs 3 reputation and drops straight into a non-lethal fight. You can also fight head-on, or simply walk away at no cost. No gates, no per-life cap.
- The centennial beast tide (U-438): a new cross-life world calendar — every 100 world-years a beast tide erupts. From year 97 a warning opens a preparation window (donate spirit stones, drill with the sect, fortify the walls; each preparation lowers the disaster's difficulty, up to three). When the tide lands, choose: meet it in a duel, hold the line on an exploration check, or evacuate at a price. Victory pays reputation and stones; defeat costs reputation, stones and health but can never kill. A tide missed during a reincarnation gap is re-presented in the next life, and the preparation window closes once the tide is queued (cross-life re-issue fix, 2026-11-27).

### 2026-11-24 ~ 26 — Playtest Fixes

- Tribulation-duel difficulty clamp (UI-22): fixed high-realm tribulation duels whose effective difficulty could exceed the combat die's maximum, making them unwinnable on any roll — the tribulation chain now clamps effective difficulty to one below the die maximum after rescaling and before the roll, recorded in the check detail; ordinary duels and the pill-duel chain are unaffected.
- Breakthrough risk preview (UI-04 / UI-15): a risk panel under the breakthrough button (shared by minor and major breakthroughs) now shows the success rate, die range, modifiers and effective difficulty up front, grades the failure outcomes (meridian damage vs. fatal qi deviation, with any guardian treasure's block chance folded in), and tracks the failure-pity progress. The preview shares the settlement's exact parameter pipeline — display only, no rule or number changed.
- Text cleanup (UI-02): internal development codes that had leaked into player-visible text were removed throughout (15 spots), wording otherwise unchanged.

### 2026-11-23 — Settlement & Pill-Duel Fixes

- Mid-life point allocation fixed (#60): allocating reincarnation points while the character is alive used to report success yet silently do nothing — it now takes effect immediately (balance deducted, attribute raised, logged), with over-cap and insufficient-balance attempts explicitly refused; refunds only return points allocated mid-life.
- Forbidden-ground pill-duel clamp (#59): the pill-guardian boss's effective difficulty could exceed the die maximum, making the duel mathematically unwinnable — the chain now clamps like the tribulation chain (at most die maximum −1, and no harder than the same tier's tribulation avatar).
- Heritage-point breakdown (#54): settlement heritage points are a composite (realm points + stage points + grade bonus + treasure bonus) that used to be reported as a single unexplained total — the four parts are now itemized in the settlement payload and log; the amounts themselves are unchanged.

## v1.2.0 — Action Points, Tribulation & the Grid (2026-11-21)

### 2026-11-21 — Ten Event-System Items

- Three random-exploration modes (U-402): a new Random Exploration zone on the map tab — Expedition (spirit-stone leaning), Delving (material leaning) and the Trial Tower (cultivation leaning), each with its own event pool (8 events apiece). One entry is one exploration action (3 months) with no realm gate (difficulty scales by relative gap), fully independent of location density, hidden caches and secret-realm slots.
- Exploration categories (U-403): exploration outcomes are tagged by type (encounter / combat / gathering / lore and more); logs and the chronicle can be filtered by type, and the character page counts this life's outcomes per type.
- Multi-stage quest chains (U-407): the commission board gains chained quests (3 chains, 9 stages) — stages unlock in sequence under a whole-chain monthly deadline, with a bonus prize for finishing a chain; they coexist with ordinary commissions under the same holding cap.
- Round goals (U-408): each round, pick 1 of 3 candidate mini-goals (explore a number of times, reach a number of locations, …); completing it pays out at once, and an expired goal is replaced automatically.
- Yearly action points (U-409): a yearly action-point budget adapted to the fine clock — 40 points per year, per-action costs in a config table (cultivate 20 / explore 10 / breakthrough 15 / craft 12 / sect errand 12 / duel 6 / social 6 / travel 4), resting always free so a spent year can never soft-lock; the budget refreshes each new year.
- Annual events (U-410): once a year a grand event strikes at random (a beast tide, a sect tournament, …) — a multi-way choice settled through the existing reward and check pipeline.
- Flip-grid exploration (U-412): a 3×3 face-down board — opening a board is one exploration action (3 months + 10 action points); its nine cells are dealt once from five types (combat / fortune / rest / hunt / breakthrough) by configured weights and settled one flip at a time; chapter verses advance with your realm (nine chapters).
- Breakthrough pills & forbidden-ground duels (U-414): major-realm breakthroughs now require a Breakthrough Pill — without one the attempt is blocked with directions to get one (no action points or time charged); the pill is consumed only when the breakthrough check succeeds, never on failure; minor-stage breakthroughs need no pill. A new Forbidden-Ground Duel on the cultivation page lets a cultivator at Perfection challenge the matching guardian boss (8, one per target realm) for a pill, at the cost of one duel, retrying freely after a loss.
- The tribulation rite (U-415): a successful major-breakthrough check no longer raises the realm directly — it opens a three-stage tribulation (an omen card, a duel against the tribulation avatar tiered to the target realm on the combat check chain, then settlement). Victory raises the realm and consumes the pill; defeat returns you to Perfection of the current realm (pill kept, cultivation fully refunded, the tribulation duel cannot kill). Tribulation state is saved and can be resumed.
- Attribute resonance & imbalance (U-416): the ratio of your highest to lowest attribute is judged live in three states — at ≤1.6, Four-Signs Resonance (cultivation +5%, with a chance of resonance encounters while exploring); at ≥2.5, Spiritual Imbalance (exploration and cultivation can trigger a two-choice mana-surge event and leave a 6-month Spiritual Turmoil debuff, cultivation −10%); in between, Balanced. The character page shows the state live; surge settlements clamp health and can never kill.

## v1.1.0 — Secret Realms & the Rootless (2026-11-20)

### 2026-11-18 ~ 20 — Technique Tiers, the Rootless, Exploration Tuning & Secret Realms

- Technique tiers & layers (U-626): techniques gained five tiers （凡/黄/玄/地/天）; proficiency became a layer system (20 points per layer; 6/8/10 layers by tier) — a full stack means mastery and a stronger bonus; legacy proficiency converts proportionally, never wiped.
- The Rootless (U-627): a new birth root, "no spiritual root" — qi-gathering techniques are barred on every acquisition path; cultivation becomes body tempering driven by physique; the starter body technique 《凡骨锻体篇》 joins the common pool and is granted at birth.
- Exploration tuning (U-399): per-location event density and hidden-cache counts in a tuning table; exploration can be a "quiet step" or a hidden discovery, caches deplete per life and reset on reincarnation; quiet steps still roll the page/ore/treasure hooks independently.
- Location realm gates settled (U-400): 7 locations open, 3 at Foundation, 1 at Golden Core, 1 at Nascent Soul, hard locks; the Azure Secret Realm exception stays (Foundation required in the first life only).
- Three secret realms (U-401): the map grew from 12 to 15 locations — Sunken City (open), Penglai Grotto (Foundation), Yellow Springs (Nascent Soul); each realm holds three fixed per-life caches (rare pills / a lost technique / a hidden boss), emptied once taken and reset on reincarnation; each boss appears only after its bespoke trigger event and pays heritage points plus a tiered treasure.
- Main-menu art & fixes: a full-screen ink-wash backdrop (Bridge of Helplessness, Mengpo's stall, red spider lilies) with translucent rice-paper buttons in a left column; the menu screen no longer scrolls; fixed a silent reset failure that made "new game" appear dead after typing the confirmation (bridge failures now auto-retry, the confirm dialog stays open until success and explains failures in place); two over-long menu hints that were truncated have been shortened.

## v1.0.0 — Initial Open-Source Release (2026-11-17)

### 2026-11-16 — Fine Clock, Treasures, Settings, Visuals

- Fine clock (Q37): time now accumulates by month, with every action's cost in a config table; lifespan settlement, timed-post countdowns and daily-commission refreshes all run on months/days (U-608–U-611).
- Natal treasures overhaul (Q40): the pool grew from 6 to 28, with per-item realm thresholds by functional strength — sealed below threshold, auto-unsealed on reaching it; dual crafting gates (crafting level + realm); three new acquisition paths: exploration drops, sect promotions, commission rewards (U-617–U-620).
- Settings & AI connection (Q41): a multi-tab settings page; optional AI companion with 18 cloud presets plus local models (Ollama / LM Studio); API keys are stored only on the player's machine.
- Ink-wash visual identity (Q42) and a main menu: the whole UI reskinned to rice-paper ink style; the game opens on a main menu, new games set and lock their rules before birth, and in-game rules are read-only (U-621, U-623–U-625).
- 2026-11-17: the game was officially renamed to *No Mengpo Soup* （不喝孟婆汤）.

### 2026-11-14 ~ 15 — Check Reform & the Event System

- Q34: the single global d150 was replaced by per-system dice — combat d20 / breakthrough d100 / exploration d80 / crafting d60 / social d40 / sect errands d50 / memory retention d100 — with difficulty computed from the relative gap between the player's capability and the target tier.
- Q35: qi deviation is now graded — light cases mean heavy injury plus cultivation loss, only severe cases end the soul; a rescue item can be consumed to survive once.
- The event pool grew from 40 to 80 with rarity-weighted deck building; new event templates (costly choices, press-your-luck loops, three-way choices, dual solutions, moral forks); forked route exploration (five layers, three nodes each); commission board, timed posts, daily commissions, location sign-ins with a codex, sealed-egg collection, event packs and staged releases, location-based drops (U-375–U-396).

### 2026-11-13 — Engineering Foundations

- Check pipeline: a check-expression parser, a modifier chain, structured check results, a central check config table, and advantage/disadvantage double-roll notation (U-563, U-568–U-572).
- Save & content engineering: a storage abstraction layer, a save-field registry, PRNG state save/restore; all static content moved into validated JSON config tables (U-565, U-574, U-596, U-598).
- Reincarnation points: granted by life grade, allocatable to four attributes, spendable on birth boons and shard-tier rewards; spirit stones now reset to a fixed 50 each life (U-002, U-021, U-322, U-326).

### 2026-11-08 — Project Start

- The core rules were settled through rounds of design decisions (Q1–Q18): start as a mortal with a crippled spirit root and sealed past-life memories; death means reincarnation, keeping one tenth of cultivation, with memory retention by realm and manner of death, and one natal treasure carried over; the classic nine realms from Qi Refining to Tribulation.
