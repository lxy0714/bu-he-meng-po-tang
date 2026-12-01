中文 | [English](CONTRIBUTING.en.md)

# 贡献指南

欢迎提交 Issue 与 Pull Request。

## 本地运行

见 README 的「快速开始」：`bun install && bun run build && bun run start`。

## 改内容

- 优先改 `server/src/content/*.json` 配置表，不要把内容写死在代码里。配置在加载时有结构与引用校验，非法配置会在启动时报错。
- 判定公式集中在 `server/src/checks.ts` 与 `server/src/dice.ts`；新增存档字段必须登记到 `server/src/savefields.ts` 并给旧存档默认值。

## 提交前

- 跑通 `bun run build` 与 `bun run typecheck`。
- 规则层面的改动请先开 Issue 讨论：本作的核心规则都有定夺记录（见 [设计思路](docs/design-notes.md)），改规则等于改定夺，需要先达成一致。
