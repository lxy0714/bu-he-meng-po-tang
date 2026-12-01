# No Mengpo Soup · 不喝孟婆汤

English ｜ [中文](README.md)

A single-player reincarnation-cultivation text game. You start as a mortal with a crippled spirit root and sealed past-life memories, and live, die, and return, life after life — keeping one tenth of your cultivation, retaining memory according to how you died, and carrying one natal treasure with you. **Death is not the end; it is the unit of progress.**

Ink-wash rice-paper UI · pure TypeScript logic core · all content in JSON config tables

**Current version: v1.3.0** (2026-12-01) · development plan progress 94/627 — see the [Changelog](CHANGELOG.md)

## Highlights

- **Reincarnation settlement**: reincarnation points granted by each life's grade; only 10% of cultivation carries over; memory retention by manner of death — 30% for dying of old age, 10% in battle, 0% for a violent death (realm bonus capped at 50%)
- **Birth draw**: name, origin, fate, talent and spirit root each draw 3 candidates; every field can be random or hand-picked
- **Per-system check dice**: combat d20, breakthrough d100, exploration d80, crafting d60, social d40, sect errands d50 — difficulty scales with the relative gap between your capability and the target tier, so high realms never trivially crush low-tier content
- **Fine clock**: time flows by month, every action has a time cost, lifespan settles monthly, timed posts count down in days
- **80 exploration events**: costly choices, press-your-luck loops, three-way choices, dual solutions, moral forks — plus five-layer forked route exploration
- **Three random-exploration modes**: Expedition (spirit stones), Delving (materials) and the Trial Tower (cultivation), each with its own event pool — plus flip-grid exploration on a 3×3 face-down board of combat / fortune / rest / hunt / breakthrough cells
- **Yearly action points**: 40 points a year, with per-action costs for cultivating, exploring, breaking through, dueling and more — plan each year's rhythm; resting is always free, and the budget refreshes yearly
- **Breakthrough pills & tribulation**: major-realm breakthroughs require a Breakthrough Pill (win one from a forbidden-ground guardian boss); a passed check must still survive a three-stage lightning tribulation to ascend — defeat returns you to Perfection, pill kept, and cannot kill
- **Quest chains & round goals**: three-stage chained side quests under a whole-chain deadline with a chain prize; each round, pick 1 of 3 mini-goals and get paid on completion
- **Annual events & attribute resonance**: one grand event choice per year; balanced attributes trigger Four-Signs Resonance bonuses, while imbalance risks a mana surge
- **28 natal treasures**: tiered realm thresholds by functional strength; sealed below threshold, auto-unsealed on reaching it; forgeable, droppable, granted by sect promotions
- **Management & social**: commission board, timed posts, daily commissions, sign-in codex, sealed-egg collection, past-life buried treasures and a karma to-do list, 12 NPCs with five relationship types
- **Main storyline "The Past-Life Mystery"**: collect 9 memory shards to piece together who you were
- **World events**: a cross-life world calendar — a beast tide every 100 years (warning at year 97, three preparations, three ways to meet it); an "era" rolled at each birth (Spirit Tide / Ruins Awakening — richer rewards, sharper risks); a four-ring Calamity Chain advancing across lives (Dragon–Han Calamity → Sorcerer–Demon War → Investiture of the Gods → Journey to the West) that you may join or merely witness; plus bluff encounters on the road and innate spirit treasures whose viewing grants insight
- **Art & audio**: ink-tone Game-icons glyphs, ink-wash portraits (12 NPCs, 10 duel opponents, three age tiers for the hero), bespoke illustrations for special events, 28 mapped sound effects with location-based ambience, and 5 Chinese-style BGM tracks crossfading by scene (menu / exploration / cultivation / combat / settlement)
- **Optional AI companion setup**: 18 cloud providers plus local models (Ollama / LM Studio); API keys never leave your machine

## Quick start

Requires [Bun](https://bun.sh) 1.x.

```bash
bun install
bun run build   # bundle the client into client/dist/
bun run start   # serve at http://localhost:4173 by default
```

- Saves live in a local `./data/game.db` (SQLite). Use `GAME_DB_PATH` to relocate it and `PORT` to change the port.
- Development mode: `bun run dev` (server hot-reloads; rebuild the client after client changes).
- Saves export/import as JSON in-game and are format-compatible with the hosted Muse edition — progress migrates both ways.
- AI companion (optional): in-game under Settings → AI Companion, pick a provider and enter your own API key. Keys are stored only in your browser; the server merely forwards them to the provider and never persists them. Local models are called directly from your browser to your own machine.

## Documentation

- [How to Play](docs/how-to-play.en.md)（[中文](docs/how-to-play.md)）
- [Design Notes](docs/design-notes.en.md)（[中文](docs/design-notes.md)）— the decisions and trade-offs behind every core rule
- [Sources & Inspiration](docs/sources.en.md)（[中文](docs/sources.md)）— verified attributions for borrowed mechanisms
- [Architecture](docs/architecture.en.md)（[中文](docs/architecture.md)）
- [Roadmap](docs/roadmap.md) — turn-based combat, backpack system, asynchronous multiplayer, engine port
- [Changelog](CHANGELOG.md)

## Standalone architecture

This repository is the standalone open-source edition: the same game code and content as the hosted Muse edition, with the platform coupling replaced by local implementations and no change to game-logic semantics.

| Hosted edition | Standalone edition |
| --- | --- |
| `defineAction` / `z` / `Ctx` from `@hatch/space-sdk` | `server/src/platform.ts` (local reimplementation of the same contract) |
| Platform bridge RPC (client `createActionClient`) | `client/src/api.ts` uses `fetch`: `POST /api/<action>` |
| Platform database (libsql) | `server/src/standalone/db.ts`: `bun:sqlite` + drizzle, identical `saves` table shape |
| Platform action dispatch & validation | `server/src/standalone.ts`: `Bun.serve` static hosting + schema-validated dispatch |
| Save storage | Still the existing `SaveStorage` abstraction (`server/src/storage.ts`); only the source of `ctx.db` changed |

Layout: `client/` is the React front end; `server/` holds the backend actions and all content pools (`server/src/content/*.json`). Rules and numbers live in the config tables and in `server/src/checks.ts` / `dice.ts` — content changes are data-file changes. See [Architecture](docs/architecture.en.md) for details.

## License

MIT — see [LICENSE](./LICENSE). The in-game ink-wash artwork is original AI-generated material from this project and is published with this repository. Icons, sound effects and background music include third-party licensed assets (Game-icons, Kenney, FilmCow, OpenGameArt, Shane Ivers, Kevin MacLeod, Otomusu) — see [Sources & Inspiration](docs/sources.en.md) for per-item credits and licenses.
