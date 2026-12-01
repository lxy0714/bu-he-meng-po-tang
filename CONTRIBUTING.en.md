[中文](CONTRIBUTING.md) | English

# Contributing

Issues and Pull Requests are welcome.

## Local setup

See the README quick start: `bun install && bun run build && bun run start`.

## Changing content

- Prefer editing the JSON config tables in `server/src/content/` over hard-coding content. Configs are schema- and reference-validated at load; illegal configs fail at startup.
- Check formulas live in `server/src/checks.ts` and `server/src/dice.ts`. New save fields must be registered in `server/src/savefields.ts` with an old-save default.

## Before submitting

- Make sure `bun run build` and `bun run typecheck` pass.
- For rule-level changes, open an Issue first: the game's core rules have recorded design decisions (see the [Design Notes](docs/design-notes.en.md)), and changing a rule means revisiting a settled decision.
