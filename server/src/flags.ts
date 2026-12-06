// 第 61 批 U-584：服务端 flag 字典状态层（来源 C-18 的 Flag 字典
// + C-16 的变量存储）：「是否见过某 NPC / 是否拿过某碎片 / 是否
// 叛出宗门」这类散落状态收敛成一本字典 flags: Record<string,
// boolean | number>，事件与对话只读 flag、不再到处查散落字段。
//
// 键空间（前缀即作用域）：
// - life.* 本世 flag：随本世状态派生（见过谁、情谊几何、本世碎
//   片数），轮回时整段清零重派生；
// - meta.* 跨世 flag：跨轮回保留（叛出记录数、碎片总数、历世
//   数、曾见过谁），轮回不清；
// - story.* 叙事自著 flag：由 U-551 叙事宏 <<set $story.x = 1>>
//   写入，本世内保留、轮回清零（本世经历），是宏与事件条件分
//   支的读写面；
// - __lifeNo 内部键：life.* 与 story.* 所属的世号，syncFlags 据
//   此识别换世并清掉上一世的本世键（不下发给客户端）。
//
// 派生纪律：life.*/meta.* 的派生键每次 syncFlags（读档对齐点，
// 与 syncAchievements 同点调用）按当前真实状态整段重算——flag
// 只是散落字段的只读镜像，永远以源字段为准，不存在两套口径打
// 架；自著键（story.* 与未登记的 meta.*）不被派生覆盖。清零清
// 单与轮回结算规则逐条对齐：结算本身不读 flag 做判定（判定仍
// 读源字段），故清错任何一键都不会丢进度——这是本层敢收敛的
// 前提，batch61test 逐项对账。

import type { GameState } from "./state";

export type FlagValue = boolean | number;
export type FlagMap = Record<string, FlagValue>;

export interface FlagDef { pattern: string; scope: "life" | "meta" | "story"; desc: string }

/** flag 键登记表（模式级）：派生面与自著面都在此留名，dict 口径与 U-588 控制面板进度视图共用。 */
export const FLAG_DEFS: readonly FlagDef[] = [
  { pattern: "life.met.<npcId>", scope: "life", desc: "本世是否已与该 NPC 结下关系（relations 里有其条目）" },
  { pattern: "life.bond.<npcId>", scope: "life", desc: "本世与该 NPC 的情谊值（0–100）" },
  { pattern: "life.shards", scope: "life", desc: "本世新集的主线记忆碎片数（与 U-322 结算基线同口径）" },
  { pattern: "life.realm", scope: "life", desc: "本世当前境界序号" },
  { pattern: "life.dead", scope: "life", desc: "本世角色是否已陨落（结算期为真）" },
  { pattern: "meta.metEver.<npcId>", scope: "meta", desc: "历世是否曾与该 NPC 有牵绊（pastBonds 或本世关系）" },
  { pattern: "meta.betrayals", scope: "meta", desc: "跨世叛出/被逐记录数（U-164 档案）" },
  { pattern: "meta.shardsTotal", scope: "meta", desc: "主线记忆碎片总数（跨世累计）" },
  { pattern: "meta.mainlineDone", scope: "meta", desc: "主线「前世之谜」是否已全解" },
  { pattern: "meta.lives", scope: "meta", desc: "已历世数（lives 条目数）" },
  { pattern: "story.<key>", scope: "story", desc: "叙事宏自著 flag：事件抉择以 <<set>> 写入、本世内供 <<if>> 条件分支读取" },
];

const DERIVED_META_KEYS = new Set(["meta.betrayals", "meta.shardsTotal", "meta.mainlineDone", "meta.lives"]);

/** 按当前真实状态整段重算派生 flag，并按作用域规则保留自著键。 */
export function syncFlags(state: GameState): void {
  const c = state.character;
  const prev: FlagMap = state.flags ?? {};
  const lifeNo = c?.lifeNo ?? 0;
  const out: FlagMap = {};
  // 跨世自著键（未登记的 meta.*）保留；派生 meta 键下方重算覆盖。
  for (const [k, v] of Object.entries(prev)) {
    if (k.startsWith("meta.") && !DERIVED_META_KEYS.has(k) && !k.startsWith("meta.metEver.")) out[k] = v;
  }
  // 本世自著键（story.*）只在同一世内保留——换世即清（本世经历）。
  if (prev.__lifeNo === lifeNo) {
    for (const [k, v] of Object.entries(prev)) if (k.startsWith("story.")) out[k] = v;
  }
  // 派生 meta 键。
  out["meta.betrayals"] = state.betrayalRecords ?? 0;
  out["meta.shardsTotal"] = state.mainline?.shards ?? 0;
  out["meta.mainlineDone"] = state.mainline?.done ?? false;
  out["meta.lives"] = state.lives?.length ?? 0;
  const metEver = new Set<string>(Object.keys(state.pastBonds ?? {}));
  if (c) for (const r of c.relations ?? []) metEver.add(r.npcId);
  for (const id of metEver) out[`meta.metEver.${id}`] = true;
  // 派生 life 键。
  if (c) {
    for (const r of c.relations ?? []) {
      out[`life.met.${r.npcId}`] = true;
      out[`life.bond.${r.npcId}`] = r.bond;
    }
    out["life.shards"] = Math.max(0, (state.mainline?.shards ?? 0) - (state.shardsAtLifeStart ?? 0));
    out["life.realm"] = c.realmIdx;
    out["life.dead"] = c.dead;
  }
  out.__lifeNo = lifeNo;
  state.flags = out;
}

/** 读一个 flag（缺省 undefined）；事件条件与对话阈值展示的统一读口。 */
export function flagOf(state: GameState, key: string): FlagValue | undefined {
  return state.flags?.[key];
}

/** respond 下发用：拆 life/meta/story 三段（剔除内部键 __lifeNo）。 */
export function flagSegments(flags: FlagMap | undefined): { life: FlagMap; meta: FlagMap; story: FlagMap } {
  const life: FlagMap = {}; const meta: FlagMap = {}; const story: FlagMap = {};
  for (const [k, v] of Object.entries(flags ?? {})) {
    if (k.startsWith("life.")) life[k] = v;
    else if (k.startsWith("meta.")) meta[k] = v;
    else if (k.startsWith("story.")) story[k] = v;
  }
  return { life, meta, story };
}
