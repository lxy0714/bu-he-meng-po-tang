// 轮回修仙跑团 — 存档字段注册表（U-598）。
//
// 借鉴 C-24 的 ECS 存档思路：全部游戏状态集中在具名存储里（本游戏是
// U-596 的 SaveStorage 槽位 + 整段 JSON），存档字段像 ComponentStore
// 一样集中登记成一张表（对应其 SaveComponentEntry）——每一个会落盘
// 的字段在本文件有一行：槽位、路径、类型，以及旧存档缺失时的补值
// 工厂（make）。state.ts 的 loadState 与 errors.ts 的 loadErrorStore
// 的缺省补值全部由本表驱动（applySaveFieldDefaults 按登记顺序逐项
// 补 null/undefined），补值与补值顺序和注册前的散写 ??= 逐字一致，
// 存档内容与字节序不变。
//
// 新增可持久化字段的唯一流程：在这里加一行（嵌套字段写全路径，如
// "character.新字段"；需要旧存档迁移就给 make 补值工厂，不给则视为
// 构造点保证必有的字段）。不登记的字段会被覆盖核查
// （findUnregisteredFields）当场指出——漏登记 = 漏存/漏迁移风险，
// 不再靠人肉排查。固定小形状的叶子对象（设定项、丹药囊等）用
// children 一次登记其直属子键，子键同样受覆盖核查约束。
//
// 明确不在本层解决（计划原文）：多端同步、冲突解决与鉴权——那是
// 有真实后端后的独立任务；存档层不提前做冲突合并，只保证单端存档
// 完整与迁移正确。

import { ERROR_LOG_SLOT, GAME_SLOT } from "./storage";
import { ACTION_POINTS, RELIC_SITES, RETROCOGNITION, SECRET_REALMS, TIME_COSTS, actionYearFor, defaultHiddenSlots } from "./content";

export type SaveFieldKind = "string" | "number" | "boolean" | "object" | "array" | "record";

export interface SaveDefaultEnv {
  /** 当前周键（character.weekKey 的补值来源，与 state.weekKeyOf 同值，由 loadState 传入）。 */
  currentWeekKey: string;
}

type Host = Record<string, unknown>;

export interface SaveFieldEntry {
  slot: string;
  /** 点路径；数组元素段以 [] 结尾，如 "lives[].name"。 */
  path: string;
  kind: SaveFieldKind;
  /** 值可为 null（路径仍按非空形状登记）。 */
  nullable?: boolean;
  /** 键可整体缺席（如 lastRoll.detail、keepsakes[].locationId）。 */
  optional?: boolean;
  /** 固定小形状叶子对象的直属子键：登记在此即完成登记，覆盖核查按此校验且不再下钻。 */
  children?: readonly string[];
  /** 旧存档缺失（null/undefined）时的补值工厂；无此项 = 无迁移补值（构造点保证必有）。 */
  makeDefault?: (host: Host, env: SaveDefaultEnv) => unknown;
  note: string;
}

type RowOpts = {
  nullable?: boolean;
  optional?: boolean;
  children?: readonly string[];
  make?: (host: Host, env: SaveDefaultEnv) => unknown;
  note?: string;
};
function F(slot: string, path: string, kind: SaveFieldKind, opts: RowOpts = {}): SaveFieldEntry {
  const entry: SaveFieldEntry = { slot, path, kind, note: opts.note ?? "" };
  if (opts.nullable) entry.nullable = true;
  if (opts.optional) entry.optional = true;
  if (opts.children) entry.children = opts.children;
  if (opts.make) entry.makeDefault = opts.make;
  return entry;
}

const G = GAME_SLOT;
const E = ERROR_LOG_SLOT;

// ============================================================
// 注册表正文。登记顺序有意义：同一对象上的补值按登记顺序应用，
// 与注册前 loadState 的 ??= 语句顺序逐字对齐（顶层：settings 合并
// 在 loadState 单独做，其后 fragments → buried → reincarnation →
// mainline → rngSeq → rngState → birthDraw → lives；character 以有补值的字段
// 按旧语句顺序在前、无补值字段在后）。跨对象的相对顺序不影响结果。
// ============================================================
export const SAVE_FIELD_REGISTRY: readonly SaveFieldEntry[] = [
  // ---------- 游戏存档 · 顶层（GameState） ----------
  F(G, "settings", "object", { note: "规则设定 Q1–Q18；迁移为与默认设定合并（loadState 的 merge，非逐项补值）" }),
  F(G, "settings.q1", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q2", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q3", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q4", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q5", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q6", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q7", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q8", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q9", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q10", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q11", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q12", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q13", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q14", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q15", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q16", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q17", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q18", "object", { children: ["value", "confirmed"] }),
  F(G, "settings.q34", "object", { children: ["value", "confirmed"] }),
  F(G, "rulesLocked", "boolean", { make: (host) => { const ch = host.character; const lv = host.lives; return (!!ch && typeof ch === "object") || (Array.isArray(lv) && lv.length > 0); }, note: "U-625 本局规则是否已锁定（新游戏在规则设定页确认后置 true，锁定后 setSetting 拒绝、游戏内只读）；旧存档缺失时按本局是否已开局补值——已有角色/前世 = 本局已按现有规则在跑，补 true 沿用已锁定的本局规则只读显示；尚无任何进度的补 false（仍可在新游戏设定页里改）。仅有降生抽选（birthDraw）不算已开局：创建角色不做保存，未完成的创建退出即作废（abandonCreation 清抽选并解锁）" }),
  F(G, "fragments", "array", { make: () => [], note: "前尘残片（MemoryFragment[]）" }),
  F(G, "fragments[].id", "number"),
  F(G, "fragments[].lifeNo", "number"),
  F(G, "fragments[].label", "string"),
  F(G, "fragments[].detail", "string"),
  F(G, "karmaLedger", "array", { make: () => [], note: "U-426 跨世因果清单（KarmaEntry[]）：洞府奇遇成功时记入的前人因果活条目，只增不删、轮回不清零；旧存档缺失补 []（从未结过前人因果，与新档同口径）" }),
  F(G, "karmaLedger[].id", "number"),
  F(G, "karmaLedger[].lifeNo", "number"),
  F(G, "karmaLedger[].subject", "string"),
  F(G, "karmaLedger[].reason", "string"),
  F(G, "karmaLedger[].kind", "string"),
  F(G, "karmaLedger[].locationName", "string"),
  F(G, "witnessedLegends", "array", { make: () => [], note: "U-431 跨世见证集（WitnessedLegend[]）：旁观大事件抉择落定时记入的见证记录，只增不删、轮回不清零，每则传说全存档至多一条；旧存档缺失补 []（从未见证过传说，与新档同口径）" }),
  F(G, "witnessedLegends[].id", "number"),
  F(G, "witnessedLegends[].legendId", "string"),
  F(G, "witnessedLegends[].name", "string"),
  F(G, "witnessedLegends[].choiceLabel", "string"),
  F(G, "witnessedLegends[].witnessLife", "number"),
  F(G, "witnessedLegends[].echoText", "string"),
  F(G, "corpseCredential", "object", { nullable: true, make: () => null, children: ["tier", "identityId", "name", "origin", "bonusStones", "foundLife", "foundLocationName"], note: "U-432 借尸转生凭据单槽（CorpseCredential）：探索稀有事件收下的死者尸体/身份——tier 档位（corpse 无主尸身 / identity 逝者身份），二档带具名身份快照（identityId/name/origin/bonusStones），foundLife/foundLocationName 为取得世数与地点；本世内持有、跨死亡保留到轮回结算，轮回落定时清槽（选借尸消耗、不选作废）；旧存档缺失补 null（从未取得凭据，与新档同口径）" }),
  F(G, "retroUnlocked", "boolean", { make: (host) => { const ch = host.character as { lifeNo?: unknown; totalMonths?: unknown; age?: unknown } | null | undefined; if (!ch) return false; const lifeNo = typeof ch.lifeNo === "number" && Number.isFinite(ch.lifeNo) ? ch.lifeNo : 1; const months = typeof ch.totalMonths === "number" && Number.isFinite(ch.totalMonths) ? ch.totalMonths : (typeof ch.age === "number" && Number.isFinite(ch.age) ? ch.age * TIME_COSTS.monthsPerYear : 0); return lifeNo >= 2 || Math.floor(months / TIME_COSTS.monthsPerYear) >= RETROCOGNITION.unlockAgeYears; }, note: "U-435 金手指门闩永久解锁标记（推演/预知类能力统一门闩，当前覆盖 U-433 寿元回溯）：第一世年满配置 unlockAgeYears 岁（16）或进入第二世时由 syncRetroGate 一次性置 true 并记觉醒日志，此后随魂长驻、轮回不清零；旧存档缺失时按当刻角色现算补值——已达解锁条件（历世 ≥2 或第一世年龄 ≥16 岁）的旧存档直接补 true（行为与改前一致、不补记觉醒日志、零迁移），未达者补 false，待其在游戏中跨过十六岁时由 syncRetroGate 觉醒落定" }),
  F(G, "buried", "array", { make: () => [], note: "前世遗藏（BuriedTreasure[]）" }),
  F(G, "buried[].treasureId", "string"),
  F(G, "buried[].treasureName", "string"),
  F(G, "buried[].locationId", "string"),
  F(G, "buried[].locationName", "string"),
  F(G, "buried[].buriedLife", "number"),
  F(G, "buried[].veiled", "boolean", { make: () => false, note: "U-422 随机埋点标记：true = 轮回结算生成的系统随机埋点遗藏（埋点保密、须探索察觉 + 挖掘判定取回）；U-422 前的旧遗藏与玩家主动埋下的遗藏缺失补 false，沿用「到点探索必定取回」的既有口径" }),
  F(G, "buried[].clueTier", "number", { make: () => 0, note: "U-422 线索档位：挖掘每失败一次 +1（封顶见 content.ts CACHE_CLUE_TIER_MAX），驱动线索精度与察觉概率；旧存档缺失补 0（初始档）" }),
  F(G, "selfBuried", "object", { nullable: true, make: () => null, children: ["itemKind", "itemId", "itemName", "locationId", "locationName", "buriedLife"], note: "U-423 亲手埋宝单槽（SelfBuriedTreasure）：玩家本世亲手埋下的实物（矿石/丹药）与埋点、第几世所埋；同一时间至多一处未取回，跨世保留、取回后清 null；旧存档缺失补 null（从未亲手埋宝，与新档同口径）" }),
  F(G, "daoyunBead", "object", { nullable: true, make: () => null, children: ["amount", "locationId", "locationName", "sealedLife"], note: "U-424 道蕴珠单槽（DaoyunBead）：玩家本世亲手封入道蕴珠的修为量与封存地点、第几世所封；与 selfBuried 分槽并存，同一时间至多一颗未寻回，跨世保留、寻回后清 null；旧存档缺失补 null（从未封过道蕴珠，与新档同口径）" }),
  F(G, "reincarnation", "object", { nullable: true, make: () => null, note: "轮回结算；另有结构失效迁移（旧 originChoices 结构作废）在 loadState 明示，不属补值" }),
  F(G, "reincarnation.grade", "string"),
  F(G, "reincarnation.legacyEarned", "number"),
  F(G, "reincarnation.legacyRealmPoints", "number", { make: () => 0, note: "#54 传承点明细·境界点（止步境界序号 ×2）；#54 前已生成的旧结算补 0、不追溯拆分" }),
  F(G, "reincarnation.legacyStagePoints", "number", { make: () => 0, note: "#54 传承点明细·阶段点（小阶序号）；#54 前已生成的旧结算补 0、不追溯拆分" }),
  F(G, "reincarnation.legacyGradePoints", "number", { make: () => 0, note: "#54 传承点明细·评级加成（S/A/B/C = 4/3/2/1）；#54 前已生成的旧结算补 0、不追溯拆分" }),
  F(G, "reincarnation.legacyArtifactBonus", "number", { make: () => 0, note: "#54 传承点明细·法宝加成（U-617 六道轮回盘 legacyBonus）；#54 前已生成的旧结算补 0、不追溯拆分" }),
  F(G, "reincarnation.legacyArtifactName", "string", { make: () => "", note: "#54 传承点明细·法宝加成的来源法宝名（无加成时为空）" }),
  F(G, "reincarnation.pointsEarned", "number", { make: () => 0, note: "U-002 本次结算发放的轮回点（按评级档位）；U-002 前已生成的旧结算补 0、不追溯发放" }),
  F(G, "reincarnation.shardPointsEarned", "number", { make: () => 0, note: "U-322 本次结算按本世新集碎片数分档发放的轮回点；U-322 前已生成的旧结算补 0、不追溯发放" }),
  F(G, "reincarnation.shardsThisLife", "number", { make: () => 0, note: "U-322 本世新收集的记忆碎片数（结算时 = mainline.shards − shardsAtLifeStart）" }),
  F(G, "reincarnation.keepsakeCandidates", "array", { note: "PendingKeepsake[]" }),
  F(G, "reincarnation.keepsakeCandidates[].kind", "string"),
  F(G, "reincarnation.keepsakeCandidates[].id", "string"),
  F(G, "reincarnation.keepsakeCandidates[].name", "string"),
  F(G, "reincarnation.keepsakeCandidates[].desc", "string"),
  F(G, "reincarnation.keepsakeCandidates[].cost", "number"),
  F(G, "reincarnation.keepsakes", "array", { note: "Keepsake[]" }),
  F(G, "reincarnation.keepsakes[].kind", "string"),
  F(G, "reincarnation.keepsakes[].id", "string"),
  F(G, "reincarnation.keepsakes[].locationId", "string", { optional: true, note: "仅遗藏类有埋藏地点" }),
  F(G, "reincarnation.freeTechniqueCandidates", "array", { make: () => [], note: "U-614 免费带走候选快照（FreeTechniqueCandidate[]，结算生成时按印记衰减结算后的图鉴 t 生成）；U-614 前已生成的旧结算补空数组、不追溯生成（该次结算无免费带走区）" }),
  F(G, "reincarnation.freeTechniqueCandidates[].id", "string"),
  F(G, "reincarnation.freeTechniqueCandidates[].name", "string"),
  F(G, "reincarnation.freeTechniqueCandidates[].desc", "string"),
  F(G, "reincarnation.freeTechniqueCandidates[].imprint", "number"),
  F(G, "reincarnation.freeTechniqueCandidates[].startPoints", "number", { make: () => 0, note: "U-626 带走开局总点数起点（层数口径）；U-626 前的旧快照只有 startProf，整形时按总点数等比例换算（见 respond.ts），本字段缺失补 0 仅作形状兜底、不参与待遇（待遇以降生时图鉴 t 现算为准）" }),
  F(G, "reincarnation.freeTechniqueCandidates[].startProf", "number", { optional: true, note: "U-614 旧快照的开局熟练度（0–100 口径），U-626 起不再生成，仅作整形换算输入保留登记" }),
  F(G, "reincarnation.freeTechniqueCandidates[].gainBonusPct", "number"),
  F(G, "reincarnation.freeTechniqueId", "string", { nullable: true, make: () => null, note: "U-614 已选定的免费带走功法 id（未选为 null）；旧结算补 null" }),
  F(G, "reincarnation.chosenOrigin", "string", { nullable: true }),
  F(G, "reincarnation.memoryKept", "boolean"),
  F(G, "reincarnation.memoryNote", "string"),
  F(G, "reincarnation.artifactShattered", "boolean", { make: () => false, note: "第三轮补字段：走火入魔魂飞魄散时本命法宝碎裂" }),
  F(G, "reincarnation.corpseOption", "object", { nullable: true, make: () => null, children: ["tier", "identityId", "name", "origin", "bonusStones", "foundLife", "foundLocationName"], note: "U-432 本次结算的借尸转生可选项：结算生成时持有凭据的快照（CorpseCredential），无凭据为 null（面板整段不显示借尸区）；U-432 前已生成的旧结算补 null、不追溯生成选项（该次结算没有借尸一说）" }),
  F(G, "reincarnation.corpseChosen", "boolean", { make: () => false, note: "U-432 玩家是否已选定借尸转生（selectCorpseRebirth 切换）；旧结算补 false（未选借尸，照常随机出身）" }),
  F(G, "mainline", "object", { make: () => ({ shards: 0, done: false }), children: ["shards", "done"], note: "Q16 前世之谜进度，跨世不清零" }),
  F(G, "shardsAtLifeStart", "number", { make: (host) => { const m = host.mainline; const s = m && typeof m === "object" ? (m as Record<string, unknown>).shards : undefined; return typeof s === "number" && Number.isFinite(s) && s > 0 ? Math.floor(s) : 0; }, note: "U-322 本世开始时的主线碎片累计基线（结算算本世新集用，结算后推进）；旧存档缺失时以当时 mainline.shards 作为基线、不追溯发放（mainline 先于本行补值，故缺失 mainline 时基线为 0）" }),
  F(G, "rngSeq", "number", { make: () => 0, note: "U-573 种子化随机的操作序号，随存档持久化" }),
  F(G, "rngState", "object", { nullable: true, make: () => null, children: ["seed", "seq"], note: "U-574 PRNG 流位置显式存档 { seed, seq }：saveState 快照落盘、loadState 按 seq 恢复 rngSeq；旧存档缺失补 null、按 rngSeq 原规则兜底" }),
  F(G, "worldMonths", "number", { make: (host) => { const lv = host.lives; if (!Array.isArray(lv)) return 0; let sum = 0; for (const l of lv) { const a = (l as { age?: unknown } | null)?.age; if (typeof a === "number" && Number.isFinite(a) && a > 0) sum += Math.floor(a) * 12; } return sum; }, note: "U-438 跨世世界历累计月数（历世已完结月份之和，轮回不清零；世界累计月数 = 本值 + 本世 character.totalMonths，世界年 = floor(累计/12)+1）；旧存档缺失时按 Σ(各前世享年 × 12) 推导——lives 只存享年整年，前世部分按整年近似（每世尾差小于一年），本项上线后轮回落定按 totalMonths 精确累加、不再有尾差" }),
  F(G, "beastTide", "object", { make: (host) => { let base = 0; const wm = host.worldMonths; if (typeof wm === "number" && Number.isFinite(wm)) { base = Math.max(0, Math.floor(wm)); } else { const lv = host.lives; if (Array.isArray(lv)) { for (const l of lv) { const a = (l as { age?: unknown } | null)?.age; if (typeof a === "number" && Number.isFinite(a) && a > 0) base += Math.floor(a) * 12; } } } const ch = host.character as { totalMonths?: unknown } | null | undefined; const cur = ch && typeof ch.totalMonths === "number" && Number.isFinite(ch.totalMonths) ? ch.totalMonths : 0; const wy = Math.floor((base + cur) / 12) + 1; const cycle = Math.floor((wy - 1) / 100) + 1; return { warnedCycle: Math.max(0, cycle - 1), handledCycle: Math.max(0, cycle - 1), prepCount: 0, queuedKind: "", queuedCycle: 0 }; }, children: ["warnedCycle", "handledCycle", "prepCount", "queuedKind", "queuedCycle"], note: "U-438 百年妖兽之乱跨世推演状态（BeastTideState）：已预警周期 / 已处置周期 / 本轮备战次数 / 排队待呈现的大灾事件种类与周期，轮回不清零（大灾挂世界历）；旧存档缺失时按推导世界年定位当前周期——世界月数优先取同档 worldMonths 字段（本注册表 worldMonths 行在前、其 make/原值已落定，口径与 worldYearOf 完全一致），无该字段时按 Σ享年×12 推导；已完全过去的周期视为已翻篇（handled/warned 记到当前周期 − 1，不追溯补发已错过的百年大灾），当前周期照常推演（正值预警年/大灾年时由 settleBeastTideYear 读档对齐补记排队）；无角色/无前世的新档推导为第 1 周期、全零记账" }),
  F(G, "calamityChain", "object", { make: (host) => { const ch = host.character as { lifeNo?: unknown } | null | undefined; const lv = host.lives; const lifeNo = ch && typeof ch.lifeNo === "number" && Number.isFinite(ch.lifeNo) && ch.lifeNo >= 1 ? Math.floor(ch.lifeNo) : (Array.isArray(lv) ? lv.length + 1 : 1); const done = Math.floor((lifeNo - 1) / 4); return { cycle: done + 1, ringIndex: (lifeNo - 1) % 4, settled: "", cyclesCompleted: done }; }, children: ["cycle", "ringIndex", "settled", "cyclesCompleted"], note: "U-440 跨轮回量劫链状态（CalamityChainState）：当前周期数 / 本世环序（0–3：龙汉初劫/巫妖量劫/封神之战/西游量劫）/ 本世当环结算状态（\"\" 未结算、joined 参与、watched 旁观）/ 已完成周期数，轮回不清零（每世降生推进一环、轮回落定时结算推进）；旧存档缺失时按当前世数初始化（用户定夺口径）——当前世数取 character.lifeNo（无角色时按 lives 数 + 1），环序 = (世数 − 1) % 4、已完成周期 = floor((世数 − 1) / 4)、当前周期 = 已完成周期 + 1、本世当环未结算，不追溯发放周期奖励，本世按初始化出的环正常走（当环事件仍可呈现）" }),
  F(G, "reincarnationPoints", "number", { make: () => 0, note: "U-002 轮回点跨世点数池（结算按评级发放、开局分配消费）；旧存档缺失按 0 点兜底" }),
  F(G, "birthBoost", "object", { nullable: true, make: () => null, children: ["might", "sense", "fortune", "body"], note: "U-002 开局属性分配（轮回点分到四维，降生时落到新角色并清空）" }),
  F(G, "lifeAlloc", "object", { make: () => ({ might: 0, sense: 0, fortune: 0, body: 0 }), children: ["might", "sense", "fortune", "body"], note: "#60 修复：本世在世期间中途分配落到当前角色四维的轮回点数（按属性分记，在世退点的可退上限）；旧存档缺失补全 0（本世未中途分配过），轮回/创建新角色时清零" }),
  F(G, "birthBoons", "array", { make: () => [], note: "U-021 已购待降生生效的「再战天道」强化项 id 列表（轮回点购入，降生时一次性生效并清空）；旧存档缺失按空列表兜底" }),
  F(G, "signInCodex", "array", { make: () => [], note: "U-392 签到图鉴跨世收录：历世签到过的签到点 id 清单（收集进度），轮回不清空；收录发生在签到结算当刻，loadState 另把本世已签列表并入兜底（覆盖本项上线前已签的旧存档，只补记录不发奖）；旧存档缺失按空列表兜底" }),
  F(G, "knowledgeCodex", "record", { make: () => ({}), note: "U-086 知识图鉴（跨世，轮回不清零）：键为功法 id、值为固定小形状 {mastered 是否曾精通, imprint 精通印记强度 t（U-614 连续模型，可缺省 = 100）}，条目存在 = 学会过；键为功法 id 故用 record、不下钻核查值形状；收录在学会当刻（recordTechniqueLearned）、精通标记在精通当刻同步，loadState 另把当前角色已学/已精通功法回填兜底（只补记录不发加成）；旧存档缺失补 {}（空图鉴）" }),
  F(G, "sealedEggs", "object", { make: () => ({ found: [], totalFound: 0, clues: [], cluedBuried: [], revealed: null }), children: ["found", "totalFound", "clues", "cluedBuried", "revealed"], note: "U-393 封印之蛋收集（跨世，轮回不清空）：已拾蛋 id 清单 / 累计拾取数 / 已换得的前世遗藏线索（元素为固定小形状 {locationId, locationName, source, text}）/ 已被线索指过的既有遗藏键 / 线索标出的无主遗藏方位（固定小形状 {treasureId, treasureName, locationId, locationName} 或 null），children 登记后不再下钻；旧存档缺失补空状态，拾取在探索动作里按配置概率触发、集齐门槛换线索（只提示地点不发奖励），收集物不进丹药囊" }),
  F(G, "birthDraw", "object", { nullable: true, make: () => null, note: "Q11/Q13 降生抽选（BirthDraw）" }),
  F(G, "birthDraw.origin", "object", { children: ["pool", "value", "random"] }),
  F(G, "birthDraw.destiny", "object", { children: ["pool", "value", "random"] }),
  F(G, "birthDraw.root", "object", { children: ["pool", "value", "random"] }),
  F(G, "birthDraw.talentChoices", "array", { note: "TalentDef[]" }),
  F(G, "birthDraw.talentChoices[].id", "string"),
  F(G, "birthDraw.talentChoices[].name", "string"),
  F(G, "birthDraw.talentChoices[].tier", "string"),
  F(G, "birthDraw.talentChoices[].desc", "string"),
  F(G, "birthDraw.chosenTalents", "array"),
  F(G, "lives", "array", { make: () => [], note: "前世记录（LifeRecord[]），轮回树数据源" }),
  F(G, "lives[].lifeNo", "number"),
  F(G, "lives[].name", "string", { make: () => "" }),
  F(G, "lives[].realmText", "string"),
  F(G, "lives[].age", "number"),
  F(G, "lives[].cause", "string"),
  F(G, "lives[].grade", "string", { make: () => "" }),
  F(G, "lives[].artifactName", "string"),
  F(G, "lives[].keepsakes", "array", { make: () => [] }),
  F(G, "lives[].talents", "array", { make: () => [] }),
  F(G, "log", "array", { note: "编年史（LogEntry[]），上限 80 条" }),
  F(G, "log[].id", "number"),
  F(G, "log[].lifeNo", "number"),
  F(G, "log[].kind", "string"),
  F(G, "log[].text", "string"),
  F(G, "logSeq", "number", { note: "编年史序号（单调递增）" }),
  F(G, "character", "object", { nullable: true, note: "当前角色（Character）；无角色时为 null" }),

  // ---------- 游戏存档 · 角色（Character，有补值字段按旧迁移顺序在前） ----------
  F(G, "character.origin", "string", { make: () => "出身未记" }),
  F(G, "character.memoryTier", "number", { make: () => 0, note: "记忆保留层级（0 无 / 1 残片 / 2 清晰）" }),
  F(G, "character.talentIds", "array", { make: () => [] }),
  F(G, "character.techniqueId", "string", { nullable: true, make: () => null }),
  F(G, "character.legacyPoints", "number", { make: () => 0, note: "传承点（Q9 赎回货币）" }),
  F(G, "character.jadeLayers", "number", { make: () => 0, note: "承世玉层数（每层判定修正 +2，U-563 配置）" }),
  F(G, "character.weekKey", "string", { make: (_host, env) => env.currentWeekKey, note: "周衰减键（年-周），补值为当前周" }),
  F(G, "character.groupCounts", "record", { make: () => ({}), note: "地点组周计数（收益衰减用），键为地点组名故用 record" }),
  F(G, "character.caveClaimedLife", "number", { make: () => 0, note: "接管洞府的世数（cave_takeover 每世一次判定用）" }),
  F(G, "character.destinyId", "string", { make: () => "", note: "命格 id（Q13/Q14）" }),
  F(G, "character.sectRankId", "string", { make: () => "", note: "宗门位阶 id（Q14）" }),
  F(G, "character.sectContrib", "number", { make: () => 0 }),
  F(G, "character.breakFails", "number", { make: () => 0, note: "突破连败保底计数（U-569 modifier 链记账）" }),
  F(G, "character.recentEvents", "array", { make: () => [], note: "最近事件 id（牌堆子牌堆避紧邻用，U-576）" }),
  F(G, "character.eventDeck", "array", { make: () => [], note: "U-576 本世事件牌堆（剩余事件 id，堆顶 = index 0）；仅服务端持久化，不进响应形状" }),
  F(G, "character.deckVersion", "number", { make: () => 1, note: "U-395 本世牌堆的事件投放版本（降生时落定为当时最新投放版本，建堆/抽牌只收投放版本不高于此值的事件）；旧存档缺失补 1（首发批——其当世牌堆本就是在只有首发事件时建的，当世不受后来新批次影响，轮回开新世时推进到最新版本）；仅服务端持久化，不进响应形状（响应侧由 eventReleases.lifeVersion 下发）" }),
  F(G, "character.route", "object", { nullable: true, make: () => null, children: ["layer", "totalLayers", "nodes"], note: "U-381 分叉路线进行状态（RouteState）：当前层 / 总层数 / 本层三节点；节点是固定小形状（type + 可选 enemyId）不再下钻；旧存档缺失补 null（无进行中路线）" }),
  F(G, "character.gridBoard", "object", { nullable: true, make: () => null, children: ["cells"], note: "U-412 翻格棋盘进行状态（GridBoardState）：cells 恒 9 格、元素为固定小形状 {type 格子类型, flipped 是否已翻, poem 翻开诗句}，children 登记后不再下钻；旧存档缺失补 null（无进行中棋盘——开局成本未付，不凭空发棋盘），轮回不带走（降生构造点给 null）" }),
  F(G, "character.tribulation", "object", { nullable: true, make: () => null, children: ["phase", "targetRealmIdx", "spentCultivation", "breakFailsBefore", "won"], note: "U-415 渡劫仪式进行状态（TribulationState）：phase 三段（arrival 雷劫来临 / battle 渡劫战 / settle 劫后结算）、targetRealmIdx 目标境界序号、spentCultivation 本次判定已扣修为（败时退回）、breakFailsBefore 保底计数快照（败时恢复）、won 战果（settle 段有效），children 登记后不再下钻；旧存档缺失补 null（无进行中渡劫——判定未过不凭空发劫），轮回不带走（降生构造点给 null）" }),
  F(G, "character.immortalFate", "object", { nullable: true, make: () => null, children: ["id", "realmIdx"], note: "U-419 已选定的仙命（ImmortalFateState）：id 仙命 id（定义在配置表 immortal-fates.json）/ realmIdx 获得时的境界序号，children 登记后不再下钻；旧存档缺失补 null（无仙命——已在高境界的老角色不追溯补发，下一次大境界突破起才有），轮回不带走（降生构造点给 null）" }),
  F(G, "character.pendingImmortalFate", "object", { nullable: true, make: () => null, children: ["targetRealmIdx", "options"], note: "U-419 仙命待选三选一（PendingImmortalFateState）：targetRealmIdx 目标境界序号 / options 已抽定的 3 条候选仙命 id，children 登记后不再下钻；旧存档缺失补 null（无待选——渡劫未胜不凭空发候选），轮回不带走（降生构造点给 null）" }),
  F(G, "character.commissions", "object", { make: () => ({ board: [], active: [], completedCount: 0 }), children: ["board", "active", "completedCount"], note: "U-388 委托板状态（本世）：板上张贴的委托 id 列表 / 已接委托（元素为固定小形状 {id, progress, done}，children 登记后不再下钻）/ 本世已完成数；旧存档缺失补空状态，板面由 loadState 的 ensureCommissionBoard 补齐" }),
  F(G, "character.quests", "object", { make: () => ({ active: [], completedIds: [], completedCount: 0 }), children: ["active", "completedIds", "completedCount"], note: "U-407 连环任务状态（本世）：进行中任务（元素为固定小形状 {id, stageId, progress, branchChoice, awaitingBranch, done}，children 登记后不再下钻）/ 本世已完成任务 id / 本世已完成数；任务定义在配置表 quests.json、进度推进在 state.ts 的 bumpQuests；旧存档缺失补空状态，轮回不带走（降生构造点给空状态）" }),
  F(G, "character.roundGoal", "object", { make: () => ({ currentId: "", progress: 0, candidates: [], completedCount: 0 }), children: ["currentId", "progress", "candidates", "completedCount"], note: "U-408 单轮目标状态（本世）：当前目标 id（未选为空串）/ 当前进度 / 候选目标 id 列表 / 本世已完成数；目标定义在配置表 round-goals.json、候选由 loadState 的 ensureRoundGoalCandidates 补齐、进度推进在 state.ts 的 bumpRoundGoal；旧存档缺失补空状态，轮回不带走（降生构造点给空状态）" }),
  F(G, "character.timedEvents", "object", { make: () => ({ board: [], active: [], completedCount: 0, failedCount: 0, lapsedCount: 0, lapsedIds: [] }), children: ["board", "active", "completedCount", "failedCount", "lapsedCount", "lapsedIds"], note: "U-389 限时帖状态（本世）：板上挂帖（元素为固定小形状 {id, postedDay}）/ 已接限时帖（元素为固定小形状 {id, progress, done, deadlineDay}）/ 本世办妥·失败·过期数 / 本世已过期帖 id（lapsedIds），children 登记后不再下钻；旧存档缺失补空状态，板面由 loadState 的 ensureTimedBoard 补齐、到期由 settleTimedEvents 在读档时结算；U-610 起时钟改天序（累计月份×每月天数），旧存档的 postedAge/deadlineAge 由 loadState 的 migrateTimedClock 换算" }),
  F(G, "character.dailyCommissions", "object", { make: () => ({ batchMonth: -1, pending: [], doneIds: [], completedCount: 0 }), children: ["batchMonth", "pending", "doneIds", "completedCount"], note: "U-390 日常委托事件池状态（本世）：本批刷新时的累计月份 batchMonth（-1 = 尚未刷新）/ 本批待办委托 id 列表 / 本批已办妥 id 列表 / 本世已办妥数，children 登记后不再下钻；旧存档缺失补空状态，本批内容由 loadState 的 ensureDailyBoard 按累计月份刷新补齐（未办妥不惩罚）；U-611 起刷新标记由年龄 dayAge 改累计月份 batchMonth，旧存档的 dayAge 由 loadState 的 migrateDailyClock 对齐换算（当前批次保全）" }),
  F(G, "character.signIns", "object", { make: () => ({ done: [], count: 0 }), children: ["done", "count"], note: "U-391 地点签到状态（本世）：已签到的签到点 id 列表 / 本世已签到数，children 登记后不再下钻；旧存档缺失补空状态，触发由旅行抵达尾巴与 loadState 的 settleSignInHere 结算（到达即得、大奖本世每处一次；U-392 起本世再抵达已签地点改发按档小奖、签到记入跨世图鉴 signInCodex）" }),
  F(G, "character.craftUses", "record", { make: () => ({}), note: "U-482 副职使用次数（本世）：键为副职 id（alchemy/forge/farm/fish）、值为本世使用次数，熟练度与等级由配置表 craft-skills.json 派生不另存；键为副职 id 故用 record；旧存档缺失补 {}（四门皆 0 次、熟练度默认 0），轮回不带走（降生构造点给 {}）" }),
  F(G, "character.techProgress", "record", { make: () => ({}), note: "U-612 功法进度与精通标记（本世）；U-626 改层数口径：键为功法 id、值为固定小形状 {points 总点数, mastered 精通标记}（层数/层内点由总点数派生，总层数在 techniques.json、每层点数/涨幅/精通档步长在 technique-mastery.json）；键为功法 id 故用 record、不下钻核查值形状；旧存档缺失补 {}（全部功法 0 点、未精通，与计划口径「旧存档默认 0」一致），旧存档的 prof（0–100 熟练度）由 loadState 的 migrateTechProgressLayers 按比例换算为 points，轮回不带走（降生构造点给 {}）" }),
  F(G, "character.ores", "record", { make: () => ({}), note: "U-464 锻造矿石持有数（本世）：键为配置表 forge.json 的矿石 id、值为持有块数，缺键 = 0；U-430 起太古遗种宝骨同走此材料通道（键为 hunt-beasts.json 的 boneId、自检保证不与矿石 id 撞车）；旧存档缺失补 {}（一无所有——矿石只经坊市购买与探索拾得两条来源、宝骨只经猎杀夺得，不凭空发放），轮回不带走（降生构造点给 {}）" }),
  F(G, "character.hiddenSlots", "record", { make: () => defaultHiddenSlots(), note: "U-399 隐藏要素埋点剩余（本世）：键为地点 id、值为本世该地点尚可发现的隐藏要素数，初始值 = 配置表 explore-tuning.json 的 hiddenSlots，触发隐藏发现时扣减 1；旧存档缺失按配置默认值整表补值（本世尚未发现过任何隐藏要素，与新世同口径，不凭空扣减），轮回不带走（降生构造点给配置默认值整表）；键为地点 id 故用 record" }),
  F(G, "character.secretRealms", "record", { make: () => Object.fromEntries(SECRET_REALMS.realms.map((r) => [r.locationId, { pillClaimed: false, techClaimed: false, bossReady: false, bossDefeated: false }])), note: "U-401 秘境固定掉落槽状态（本世）：键为秘境地点 id、值为固定小形状 {pillClaimed 丹药槽已领, techClaimed 典籍槽已领, bossReady Boss 前置已触发, bossDefeated Boss 已击败}，键为地点 id 故用 record、不下钻核查值形状；旧存档缺失按全未领整表补值（本世尚未领过任何秘境槽，与新世同口径），轮回不带走（降生构造点给全未领初始表）" }),
  F(G, "character.exploreDepth", "number", { make: () => 0, note: "U-418 探索纵深连探步数（本世）：在 exploreDepthLoc 连续探索的步数，分档（浅层 1–2 / 中层 3–5 / 深层 6+）与难度/回报挂钩全在配置表 explore-depth.json、档位由步数派生不另存；旧存档缺失补 0（尚未深入，与新世同口径，不凭空给深度），轮回不带走（降生构造点给 0）" }),
  F(G, "character.exploreDepthLoc", "string", { make: () => "", note: "U-418 探索纵深的计数地点 id：与当前地点不一致时步数按 0 计（state.ts 的 exploreDepthStepsOf）；旧存档缺失补空串（无计数地点），轮回不带走（降生构造点给空串）" }),
  F(G, "character.gambleCount", "number", { make: () => 0, note: "U-421 高风险探索节点本世呈现计数：节点每呈现一次 +1（押注与否都算），达到配置表 gamble-nodes.json 的 maxPerLife 后本世不再触发；旧存档缺失补 0（尚未遇过，与新世同口径），轮回不带走（降生构造点给 0）" }),
  F(G, "character.caveKarmaCount", "number", { make: () => 0, note: "U-426 前人洞府奇遇本世得因果计数：奇遇判定成功、因果记入清单时 +1（呈现与失败不计数），达到配置表 cave-encounters.json 的 maxKarmaPerLife 后本世不再呈现；旧存档缺失补 0（尚未结过，与新世同口径），轮回不带走（降生构造点给 0）；因果条目本身在跨世清单 karmaLedger、轮回不清零" }),
  F(G, "character.heritageState", "string", { make: () => "", note: "U-428 险地传承争夺本世状态：空串 = 尚未应战（争夺仍可呈现）/ contested = 已应战待夺 / won = 已夺得传承 / lost = 败北被夺走；应战即置 contested（呈现与退避不置），置位后本世不再呈现；旧存档缺失补空串（本世尚未应战，与新世同口径），轮回不带走（降生构造点给空串）" }),
  F(G, "character.wonderId", "string", { make: () => "", note: "U-429 奇物改命本世已融入奇物 id（配置表 wonders.json）：空串 = 尚未融入（奇物现世仍可呈现）/ 非空 = 已融入该件奇物，本世修炼收益按配置 +10%、角色页常驻体质标示、本世不再呈现（每世限融一件）；融入后不可取出（无清除入口）；旧存档缺失补空串（尚未融入，与新世同口径），轮回不带走（降生构造点给空串）" }),
  F(G, "character.spiritViewed", "array", { make: () => [], note: "U-442 观摩灵宝本世已观摩灵宝 id 清单（配置表 spirit-treasures.json）：观摩判定掷出即追加（成败均算、失败也用掉当世这一次），清单内的灵宝本世不再呈现，四件全入清单后灵宝现世本世不再来；观摩只是顿悟、不获得灵宝本体；旧存档缺失补空表（本世尚未观摩，与新世同口径），轮回不带走（降生构造点给空表）" }),
  F(G, "character.eraId", "string", { make: () => "", note: "U-439 本世时代 id（配置表 era-events.json）：空串 = 平世（无任何时代效果）/ tide = 灵气潮汐 / ruins = 遗迹开启；降生时整世掷定（30% 掷中、掷中后 50/50 抽皮）、整世有效、轮回不带走（降生构造点重新掷定）；旧存档缺失补空串——正在进行中的一世不追溯补掷、按平世处理，下一世降生起正常掷（用户定夺口径）" }),
  F(G, "character.huntArts", "array", { make: () => [], note: "U-430 猎杀夺宝本世已学宝术的遗种 id 列表（配置表 hunt-beasts.json）：猎杀某遗种获胜且未学过时追加（同种只学一次、再猎只得宝骨），宝术被动加成由本表派生（斗法判定/修炼收益/休整回复三通道）；宝骨走既有材料通道 ores（键 = boneId）不在此存；旧存档缺失补空表（本世尚未学过，与新世同口径），轮回不带走（降生构造点给空表）" }),
  F(G, "character.retroChances", "number", { make: () => 0, note: "U-433 寿元回溯本世已攒机会数：探索稀有事件「回溯之机」收下 +1（上限 = 配置表 retrocognition.json 的 maxChances 3 次），社交页对已结识 NPC 发动回溯消耗 1 次 + 寿元 5 年；旧存档缺失补 0（从未攒过——机会只经探索事件授予，不凭空发放），轮回不带走（降生构造点给 0）" }),
  F(G, "character.retroMarks", "record", { make: () => ({}), note: "U-433 寿元回溯已揭示的隐藏关系/敌意标记（本世）：键为 NPC id、值为标记文案快照（配置表 retrocognition.json 的 profiles.hiddenMark 原文），由回溯的「仇敌关系」一路记入、社交界面常驻标示；标记另存于此、绝不写进 relations（回溯不改变被回溯者的好感/关系/存亡）；键为 NPC id 故用 record、不下钻核查值形状；旧存档缺失补 {}（从未揭示过，与新世同口径），轮回不带走（降生构造点给 {}）" }),
  F(G, "character.relicSites", "record", { make: () => Object.fromEntries(RELIC_SITES.sites.map((s) => [s.locationId, { probed: false, result: "" }])), note: "U-425 遗府探秘状态（本世）：键为遗府地点 id、值为固定小形状 {probed 是否已探, result 探得结果 heritage 传承 / treasure 珍宝 / failed 失败，未探为空串}，键为地点 id 故用 record、不下钻核查值形状；旧存档缺失按全未探整表补值（本世尚未探过任何遗府，与新世同口径），轮回不带走（降生构造点给全未探初始表）" }),
  F(G, "character.strongholds", "array", { make: () => [], note: "U-436 本世已开辟据点清单（Stronghold[]，配置表 strongholds.json，上限 3 处）：边荒地（沉沙古城/北境雪原/万兽山脉）探索开辟判定成功时落盘，此后每跨一年按配置产出灵石 + 随机矿石（settleStrongholdYear）；旧存档缺失补空表（从未开辟过——据点只经开辟判定授予，不凭空发放），轮回不带走（降生构造点给空表）" }),
  F(G, "character.strongholds[].locationId", "string"),
  F(G, "character.strongholds[].locationName", "string"),
  F(G, "character.strongholds[].veinName", "string"),
  F(G, "character.strongholds[].oasisName", "string"),
  F(G, "character.strongholds[].foundedYear", "number"),
  F(G, "character.quickPlan", "array", { make: () => [], note: "预设路线步骤" }),
  F(G, "character.quickPlan[].kind", "string"),
  F(G, "character.quickPlan[].count", "number"),
  F(G, "character.relations", "array", { make: () => [], note: "Q18 人际关系（Relation[]）" }),
  F(G, "character.relations[].npcId", "string"),
  F(G, "character.relations[].name", "string"),
  F(G, "character.relations[].kind", "string", { note: "partner / master / disciple / friend / enemy" }),
  F(G, "character.relations[].bond", "number", { note: "友好为情谊、仇敌为仇怨（0–100）" }),
  F(G, "character.relations[].note", "string"),
  F(G, "character.pills", "object", { make: () => ({ heal: 0, cult: 0, brk: 0 }), children: ["heal", "cult", "brk"], note: "Q17 丹药囊" }),
  F(G, "character.caveLevel", "number", { make: () => 0, note: "Q17 洞府聚灵阵等级（0–3，本世置办）" }),
  F(G, "character.breakBonus", "number", { make: () => 0, note: "Q17/Q18 下次突破助力（破境丹/请教，突破时消耗）" }),
  F(G, "character.totalMonths", "number", { make: (host) => { const a = host.age; return typeof a === "number" && Number.isFinite(a) && a > 0 ? Math.floor(a) * 12 : 0; }, note: "U-608 细时钟累计月份（本世自降生起算，年龄由它推导：满 12 个月进 1 岁）；旧存档缺失按 U-608 迁移口径补当前年龄 × 12（monthsPerYear 由配置表自检锁死为 12，与此换算一致）" }),
  F(G, "character.actionPoints", "number", { make: () => ACTION_POINTS.annualCap, note: "U-409 年度行动点余量（本世当前年份，上限与耗点在配置表 action-points.json）；旧存档缺失按满池补值（与新世同口径——本世尚未花过点，不凭空扣减）" }),
  F(G, "character.actionYear", "number", { make: (host) => { const tm = host.totalMonths; return typeof tm === "number" && Number.isFinite(tm) ? actionYearFor(tm) : 1; }, note: "U-409 当前年份序号（自降生起算、降生为第 1 年）；旧存档缺失按累计月份推导（content.ts 的 actionYearFor）——本行登记在 character.totalMonths 之后，其补值已先行落定，推导基数可靠" }),
  F(G, "character.annualEventYear", "number", { make: (host) => { const tm = host.totalMonths; return typeof tm === "number" && Number.isFinite(tm) ? actionYearFor(tm) : 1; }, note: "U-410 已触发（已呈现或已排队）年度事件的最近年份序号；旧存档缺失按累计月份推导为当前年——以当前年份初始化、不补触发过去年份，下一个跨年才开始触发；轮回不带走（降生构造点给第 1 年）" }),
  F(G, "character.strongholdYear", "number", { make: (host) => { const tm = host.totalMonths; return typeof tm === "number" && Number.isFinite(tm) ? actionYearFor(tm) : 1; }, note: "U-436 据点年度产出已结算到的年份序号（自降生起算）；旧存档缺失按累计月份推导为当前年——以当前年份初始化、不补发过去年份的产出，下一个跨年才开始结算；本行登记在 character.totalMonths 之后，其补值已先行落定，推导基数可靠；轮回不带走（降生构造点给第 1 年）" }),
  F(G, "character.annualEventQueued", "boolean", { make: () => false, note: "U-410 年度事件待排队标志：跨年瞬间有待决事件未决（或在路线中/临寿终）时置 true，待决解决后由 saveState 的落盘挂点补呈现并清零；旧存档缺失补 false（无排队欠账）" }),
  F(G, "character.resonanceDisorderUntil", "number", { make: () => 0, note: "U-416 灵力紊乱 debuff 的到期累计月份（灵力暴走结算时置为当时累计月份 + 配置 disorderMonths，紊乱期间修炼收益按配置打折，到期由 advanceMonths 的 settleResonanceDisorder 自动消散清零）；共鸣/失衡状态本身实时计算不落盘；旧存档缺失补 0（无紊乱——暴走未发生过，不凭空发 debuff），轮回不带走（降生构造点给 0）" }),
  F(G, "character.artifactBonusApplied", "boolean", { make: (host) => { const id = host.artifactId; return typeof id === "string" && id !== ""; }, note: "U-618 本命法宝属性修正是否已生效；旧存档缺失按旧口径补值（持有法宝即已生效），随后由 loadState 的门槛对齐（syncArtifactGate）把未达新门槛者的加成收回并封存——法宝保留不没收，境界达到自动解封" }),
  F(G, "character.formId", "string", { make: () => "human", note: "U-427 本世形态 id（配置表 forms.json；人形恒为 human）：降生时掷定、只影响本世（四维/寿元倾斜降生当刻已落数值，本字段供专属事件守卫/升境寿元刷新/角色页标示现查）；旧存档缺失补 human（人形世——该世本就无人形态系统，与改前逐字一致），轮回不带走（降生构造点重新掷定、默认 human）" }),
  // —— 以下为构造点保证必有的字段（无迁移补值） ——
  F(G, "character.name", "string"),
  F(G, "character.rootId", "string"),
  F(G, "character.rootName", "string"),
  F(G, "character.artifactId", "string"),
  F(G, "character.artifactName", "string"),
  F(G, "character.lifeNo", "number"),
  F(G, "character.realmIdx", "number"),
  F(G, "character.stageIdx", "number"),
  F(G, "character.cultivation", "number"),
  F(G, "character.totalCultivation", "number"),
  F(G, "character.hp", "number"),
  F(G, "character.maxHp", "number"),
  F(G, "character.mp", "number"),
  F(G, "character.maxMp", "number"),
  F(G, "character.stones", "number"),
  F(G, "character.karma", "number"),
  F(G, "character.age", "number"),
  F(G, "character.lifespan", "number"),
  F(G, "character.locationId", "string"),
  F(G, "character.might", "number"),
  F(G, "character.sense", "number"),
  F(G, "character.fortune", "number"),
  F(G, "character.body", "number"),
  F(G, "character.sealedMemory", "boolean"),
  F(G, "character.dead", "boolean"),
  F(G, "character.deathCause", "string", { nullable: true }),
  F(G, "character.pendingEvent", "object", { nullable: true, note: "待决事件（PendingEvent）" }),
  F(G, "character.pendingEvent.id", "string"),
  F(G, "character.pendingEvent.title", "string"),
  F(G, "character.pendingEvent.desc", "string"),
  F(G, "character.pendingEvent.art", "string"),
  F(G, "character.pendingEvent.options", "array", { children: ["label", "hint", "attr", "dc", "cost", "costBlocked", "loop"], note: "PendingOption[]；cost/costBlocked 为 U-377 代价模板字段、loop 为 U-378 见好就收模板标记，均可缺省（无模板选项与旧存档均无），cost 是固定小形状（五种可支付键）不再下钻" }),
  F(G, "character.pendingEvent.loop", "object", { optional: true, children: ["eventId", "optionIdx", "round", "baseDc", "gains"], note: "U-378 见好就收进行状态（PendingLoop）；仅抉择待决事件带此字段，gains 为累计收获小形状（五种资源键）不再下钻" }),
  F(G, "character.pendingEvent.daily", "object", { optional: true, children: ["dailyId", "locationId"], note: "U-390 日常委托触发标记（{dailyId, locationId}）；仅日常委托触发的待决事件带此字段，chooseOption 据此在办妥时结清日常奖励" }),
  F(G, "character.pendingEvent.annual", "object", { optional: true, children: ["year", "grand"], note: "U-410 年度事件标记（{year 所属年份序号, grand 是否年度大事件}）；仅年度事件推演触发的待决事件带此字段，chooseOption 据此补记了结日志并跳过地点结算尾巴" }),
  F(G, "character.pendingEvent.grid", "object", { optional: true, children: ["cellType"], note: "U-412 翻格标记（{cellType 翻开的格子类型}）；仅翻格触发的待决事件带此字段，chooseOption 据此跳过地点结算尾巴（与年度标记同口径）" }),
  F(G, "character.pendingEvent.gamble", "object", { optional: true, children: ["nodeId", "stakeKind", "stakes"], note: "U-421 高风险探索节点标记（{nodeId 节点皮 id, stakeKind 选注阶段的抵押类型 hp/stones, stakes 选注阶段按呈现当刻当前量算定的三档注额}）；仅高风险节点触发的待决事件带此字段，chooseOption 据此走 U-421 专属分支（注额上限复核 + 一次判定定输赢 + 气血钳制不致死）" }),
  F(G, "character.pendingEvent.cave", "object", { optional: true, children: ["skinId"], note: "U-426 前人洞府奇遇标记（{skinId 洞府皮 id}）；仅洞府奇遇触发的待决事件带此字段，chooseOption 据此走 U-426 专属分支（一次判定：失败无奖无因果、成功得遗物 + 记一条前人因果入跨世清单 karmaLedger）" }),
  F(G, "character.pendingEvent.form", "object", { optional: true, children: ["formId", "eventId"], note: "U-427 非人形态专属事件标记（{formId 形态 id, eventId 专属事件 id}）；仅当前形态的专属事件子池触发的待决事件带此字段，chooseOption 据此走 U-427 专属分支（一次判定：成功按配置奖励走既有通道、失败无奖无惩；结算前复核形态一致）" }),
  F(G, "character.pendingEvent.heritage", "object", { optional: true, children: ["locationId", "rivalName"], note: "U-428 险地传承争夺标记（{locationId 争夺地点 id, rivalName 争夺者名号}）；争夺呈现（heritage:<地点>）与胜后抉择（heritage-choice:<地点>）两段待决事件同带此字段，chooseOption 据 id 前缀走 U-428 专属分支（应战即计入每世一次、斗法走 resolveFight、胜后二选一夺传承、败则记一条仇因果）" }),
  F(G, "character.pendingEvent.wonder", "object", { optional: true, children: ["wonderId"], note: "U-429 奇物现世标记（{wonderId 现世奇物 id}）；仅奇物现世触发的待决事件带此字段，chooseOption 据此走 U-429 专属分支（融入即落定本世体质、修炼 +10% 生效；放弃不计、奇物消散本世仍可再遇）" }),
  F(G, "character.pendingEvent.spirit", "object", { optional: true, children: ["treasureId"], note: "U-442 观摩灵宝标记（{treasureId 现世灵宝 id}）；仅灵宝现世触发的待决事件带此字段，chooseOption 据此走 U-442 专属分支（凝神观摩走一次探索判定：成功随机一门已学功法 +1 层、全满层折修为，失败无惩罚；判定掷出即计次、该件本世不再呈现；转身离开不掷骰不计）" }),
  F(G, "character.pendingEvent.calamity", "object", { optional: true, children: ["ringId"], note: "U-440 量劫临世标记（{ringId 当环 id}）；仅量劫链当环事件触发的待决事件带此字段，chooseOption 据此走 U-440 专属分支（参与走一次探索判定：成功传承点 +2 与按境界一笔修为、失败仅气血折损钳到留 1 不致死；旁观无判定、修为减半、无传承点；选定即本世当环结算、本世不再呈现）" }),
  F(G, "character.pendingEvent.hunt", "object", { optional: true, children: ["speciesId", "locationId"], note: "U-430 猎杀夺宝标记（{speciesId 现身遗种 id, locationId 现身地点 id}）；仅猎杀触发的待决事件带此字段，chooseOption 据此走 U-430 专属分支（迎战走斗法链：胜夺宝骨 + 学宝术、败受伤钳制不致死；退避不掷骰不计次）" }),
  F(G, "character.pendingEvent.legend", "object", { optional: true, children: ["legendId"], note: "U-431 跨世旁观大事件标记（{legendId 被见证的传说 id}）；仅旁观大事件触发的待决事件带此字段，chooseOption 据此走 U-431 专属分支（两个见证抉择皆不掷骰无斗法：选定即记录见证入跨世见证集 witnessedLegends、写入编年史，带收益的抉择按配置走既有感悟通道）" }),
  F(G, "character.pendingEvent.corpse", "object", { optional: true, children: ["tier", "identityId"], note: "U-432 借尸转生凭据标记（{tier 凭据档位 corpse/identity, identityId 二档具名身份 id、一档为空串}）；仅借尸凭据现世触发的待决事件带此字段，chooseOption 据此走 U-432 专属分支（收下即凭据落盘进 corpseCredential 单槽、不取无得失不计）" }),
  F(G, "character.pendingEvent.retro", "object", { optional: true, children: ["kind"], note: "U-433 寿元回溯标记（{kind 恒为 chance}）；仅回溯之机现世触发的待决事件带此字段，chooseOption 据此走 U-433 专属分支（收下即回溯机会 +1 入账 retroChances、上限封顶；不取无得失不计）" }),
  F(G, "character.pendingEvent.mindset", "object", { optional: true, children: ["tierId", "eventId"], note: "U-434 轮回心态标记（{tierId 事件所属心态档, eventId 专属事件}）；仅心态专属子池触发的待决事件带此字段，chooseOption 据此走 U-434 专属分支（一次 Q34 探索 d80：成功按配置奖励走既有通道、失败无奖无惩）。心态本身不落存档字段——档位按 character.lifeNo 查配置表 mindsets.json 现算，旧存档零迁移" }),
  F(G, "character.pendingEvent.stronghold", "object", { optional: true, children: ["locationId", "veinName", "oasisName"], note: "U-436 开辟据点标记（{locationId 开辟地点 id, veinName/oasisName 呈现时抽定的据点名对快照}）；仅边荒地据点开辟触发的待决事件带此字段，chooseOption 据此走 U-436 专属分支（一次 Q34 探索 d80 定成败：成功据点落盘进 character.strongholds、失败只留叙事无惩罚；放弃不掷骰不计）" }),
  F(G, "character.pendingEvent.beast", "object", { optional: true, children: ["kind", "cycle"], note: "U-438 百年妖兽之乱标记（{kind warning 妖潮预警 / tide 妖兽之乱本体, cycle 所属百年周期序号}）；仅大灾推演触发的待决事件带此字段，chooseOption 据此走 U-438 专属分支（预警选定即了结；本体三选结算见 settleBeastTide，处置落定时 handledCycle 记到 cycle、本周期不再重复触发）" }),
  F(G, "character.pendingEvent.era", "object", { optional: true, children: ["kind"], note: "U-439 时代标记（{kind 恒为 ruins}）；仅遗迹开启之世经 presentDrawnEvent 摆出的牌堆际遇带此字段，chooseOption 据此在成功结算时把正向灵石/修为按时代倍率 ×1.5 放大（与纵深倍率同点叠加、各自取整）、判定走时代难度钳制（有效难度 ≤ 骰面上限 −1）；选项难度上调在摆出时已记进选项 dc" }),
  F(G, "character.lastRoll", "object", { nullable: true, make: () => null, note: "最近一次判定（LastRoll）；健壮性修复：旧存档（导出再导入、从未产生判定或已被清掉）缺失此键时，响应形状的 nullable 只收 null 不收 undefined，会让 getstate 等整段校验失败——缺失/null 统一补 null，即类型自带的「暂无判定记录」中性值（与降生构造点 lastRoll: null 同口径，不新造判定对象）；已有判定对象一字不动" }),
  F(G, "character.lastRoll.label", "string"),
  F(G, "character.lastRoll.dice", "number"),
  F(G, "character.lastRoll.bonus", "number"),
  F(G, "character.lastRoll.total", "number"),
  F(G, "character.lastRoll.dc", "number"),
  F(G, "character.lastRoll.success", "boolean"),
  F(G, "character.lastRoll.text", "string"),
  F(G, "character.lastRoll.detail", "object", { optional: true, note: "U-570 结构化判定明细（CheckDetail）；U-570 前的存档没有这一段" }),
  F(G, "character.lastRoll.detail.expression", "string"),
  F(G, "character.lastRoll.detail.rollMode", "string", { optional: true, note: "U-572 双掷记号；U-572 前的明细没有这一段" }),
  F(G, "character.lastRoll.detail.keptRolls", "array", { optional: true, note: "U-572 保留的骰值" }),
  F(G, "character.lastRoll.detail.droppedRolls", "array", { optional: true, note: "U-572 舍弃的骰值" }),
  F(G, "character.lastRoll.detail.rolls", "array"),
  F(G, "character.lastRoll.detail.diceTotal", "number"),
  F(G, "character.lastRoll.detail.attrLabel", "string"),
  F(G, "character.lastRoll.detail.bonusParts", "array", { children: ["label", "value"], note: "修正构成段（{label, value}[]）" }),
  F(G, "character.lastRoll.detail.bonus", "number"),
  F(G, "character.lastRoll.detail.baseDc", "number"),
  F(G, "character.lastRoll.detail.dc", "number"),
  F(G, "character.lastRoll.detail.total", "number"),
  F(G, "character.lastRoll.detail.margin", "number"),
  F(G, "character.lastRoll.detail.success", "boolean"),
  F(G, "character.lastRoll.detail.grade", "string"),
  F(G, "character.lastRoll.detail.modifierTrace", "array", { children: ["name", "label", "phase", "dcBefore", "dcAfter", "dcDelta", "bonusBefore", "bonusAfter", "bonusDelta"], note: "U-570 modifier 生效过程（ModifierTraceEntry[]）" }),
  F(G, "character.lastRoll.detail.text", "string"),

  // ---------- 报错记录（ErrorStore，槽位 error-logs） ----------
  F(E, "seq", "number", { make: (host) => (Array.isArray(host.logs) ? host.logs.length : 0), note: "报错序号（跨清空继续递增）；缺失时按已有条数补" }),
  F(E, "logs", "array", { note: "ErrorLogEntry[]，上限 200 条、最新在前" }),
  F(E, "logs[].id", "number"),
  F(E, "logs[].time", "number", { note: "epoch ms（创建时刻）" }),
  F(E, "logs[].timeText", "string", { note: "ISO 时间串" }),
  F(E, "logs[].source", "string", { note: "server / client" }),
  F(E, "logs[].location", "string"),
  F(E, "logs[].message", "string"),
  F(E, "logs[].detail", "string"),
];

// ---------- 注册表自检（模块加载即跑） ----------
// 路径重复、父路径未登记、children 与显式子行并存、children 重复，
// 任何一项写错立刻抛错，不等到某次存档读写才暴露。
export function assertSaveFieldRegistry(): void {
  const seen = new Set<string>();
  const byKey = new Map<string, SaveFieldEntry>();
  for (const entry of SAVE_FIELD_REGISTRY) {
    const key = `${entry.slot}:${entry.path}`;
    if (!entry.slot) throw new Error("save-fields: 存在未登记槽位的条目");
    if (!entry.path || entry.path.startsWith(".") || entry.path.endsWith(".")) {
      throw new Error(`save-fields: 路径非法「${entry.path}」`);
    }
    if (seen.has(key)) throw new Error(`save-fields: 字段重复登记「${key}」`);
    seen.add(key);
    byKey.set(key, entry);
    if (entry.children) {
      const childSeen = new Set<string>();
      for (const child of entry.children) {
        if (!child || child.includes(".") || child.includes("[")) {
          throw new Error(`save-fields: 「${key}」的 children 子键非法「${child}」`);
        }
        if (childSeen.has(child)) throw new Error(`save-fields: 「${key}」的 children 子键重复「${child}」`);
        childSeen.add(child);
      }
    }
  }
  for (const entry of SAVE_FIELD_REGISTRY) {
    const segments = entry.path.split(".");
    for (let i = 1; i < segments.length; i++) {
      let ancestor = segments.slice(0, i).join(".");
      if (ancestor.endsWith("[]")) ancestor = ancestor.slice(0, -2);
      if (!byKey.has(`${entry.slot}:${ancestor}`)) {
        throw new Error(`save-fields: 「${entry.slot}:${entry.path}」的父路径「${ancestor}」未登记`);
      }
    }
    if (entry.children) {
      for (const other of SAVE_FIELD_REGISTRY) {
        if (other.slot === entry.slot && other !== entry
          && (other.path.startsWith(`${entry.path}.`) || other.path.startsWith(`${entry.path}[]`))) {
          throw new Error(`save-fields: 「${entry.slot}:${entry.path}」已用 children 登记子键，不得再有显式子行「${other.path}」`);
        }
      }
    }
  }
}
assertSaveFieldRegistry();

// ---------- 补值应用（loadState / loadErrorStore 共用） ----------
// 解析父路径为宿主对象列表：普通段下钻一层对象，"x[]" 段展开数组
// 全部元素。宿主不存在（字段为 null / 槽位结构不符）时该条跳过——
// 与注册前 `if (c) { ... }` 的守卫语义一致。
function resolveHosts(root: unknown, parentSegments: readonly string[]): Host[] {
  let hosts: unknown[] = [root];
  for (const seg of parentSegments) {
    const isArray = seg.endsWith("[]");
    const name = isArray ? seg.slice(0, -2) : seg;
    const next: unknown[] = [];
    for (const h of hosts) {
      if (!h || typeof h !== "object") continue;
      const v = (h as Host)[name];
      if (isArray) {
        if (Array.isArray(v)) next.push(...v);
      } else if (v && typeof v === "object") {
        next.push(v);
      }
    }
    hosts = next;
  }
  return hosts.filter((h): h is Host => !!h && typeof h === "object");
}

/**
 * 按注册表顺序，把该槽位所有带 makeDefault 的字段在 root 里补齐：
 * 值为 null 或 undefined 才补（与 ??= 语义一致），已有值一字不动。
 * 补值只增不改，应用后 JSON.stringify 的键序与注册前逐项 ??= 一致。
 */
export function applySaveFieldDefaults(
  slot: string,
  root: unknown,
  env: SaveDefaultEnv = { currentWeekKey: "" },
): void {
  if (!root || typeof root !== "object") return;
  for (const entry of SAVE_FIELD_REGISTRY) {
    if (entry.slot !== slot || !entry.makeDefault) continue;
    const segments = entry.path.split(".");
    const key = segments[segments.length - 1] ?? "";
    for (const host of resolveHosts(root, segments.slice(0, -1))) {
      if (host[key] === undefined || host[key] === null) {
        host[key] = entry.makeDefault(host, env);
      }
    }
  }
}

// ---------- 覆盖核查（验收/测试用，不进运行时路径） ----------
/**
 * 遍历一份已解析的存档对象，返回其中未在注册表登记的字段路径
 * （去重排序）。返回空数组 = 该存档的全部字段都已登记。
 * record 类型的键是动态数据（地点组名），只核查其路径本身；
 * children 登记过的叶子对象按子键名单核查、不再下钻。
 */
export function findUnregisteredFields(slot: string, value: unknown): string[] {
  const byPath = new Map<string, SaveFieldEntry>();
  for (const entry of SAVE_FIELD_REGISTRY) {
    if (entry.slot === slot) byPath.set(entry.path, entry);
  }
  const found = new Set<string>();
  const visit = (val: unknown, path: string): void => {
    if (val === null || val === undefined) return;
    if (Array.isArray(val)) {
      // 数组项登记在数组行自身的 children 里（固定小形状叶子对象）：
      // 按名单核查元素子键、不再下钻；无 children 的数组才按
      // "path[]" 逐项路径下钻核查。
      const arrEntry = path === "" ? undefined : byPath.get(path);
      for (const el of val) {
        if (!el || typeof el !== "object" || Array.isArray(el)) continue;
        if (arrEntry?.children) {
          for (const k of Object.keys(el as Host)) {
            if (!arrEntry.children.includes(k)) found.add(`${path}[].${k}`);
          }
        } else {
          visit(el, `${path}[]`);
        }
      }
      return;
    }
    if (typeof val !== "object") return;
    const entry = path === "" ? undefined : byPath.get(path);
    if (entry?.kind === "record") return;
    for (const [k, v] of Object.entries(val as Host)) {
      const childPath = path === "" ? k : `${path}.${k}`;
      if (entry?.children) {
        if (!entry.children.includes(k)) found.add(childPath);
        continue;
      }
      if (!byPath.has(childPath)) {
        found.add(childPath);
        continue;
      }
      visit(v, childPath);
    }
  };
  visit(value, "");
  return [...found].sort();
}

/** 某槽位已登记的字段行数（报告/测试用）。 */
export function registeredFieldCount(slot: string): number {
  return SAVE_FIELD_REGISTRY.filter((e) => e.slot === slot).length;
}
