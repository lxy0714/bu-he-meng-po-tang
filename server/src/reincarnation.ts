// 轮回修仙跑团 — 轮回结算与降生抽选：Q12 记忆保留判定、前尘残片生成、
// 降生抽选（Q11/Q13）、命格生效、轮回结算候选池构建。
// 从 actions.ts 原样拆分，记忆保留公式未动。

import {
ARTIFACTS, ATTRITION, BIRTH_PACKS, CAUSALITY_SETTLE, CLASSIC_REALMS, FORGE, LEGACY_PATHS, LEGACY_REDEEM, LIFE_REGRETS, LIFE_SUMMARY, MAINLINE_REWRITE_CHAPTERS, MEMORY_ANCHORS, MEMORY_REMNANTS, MEMORY_SEALS, MERIT, REBIRTH_BODIES, REBIRTH_PATHS, REINCARNATION_EXTRAS, ROOT_TIERS, TECHNIQUES, TECHNIQUE_MASTERY, TREASURES, TALENTS, ORIGIN_POOL, DESTINIES, ROOTS, TALENT_LEGACY, boonTierKindFor, bookBoostText, bookTierFor, causalityTierFor, daoBookTierFor, deathUnlockById, lifeTaskRewardFor, locById, meritForKarma, meritKarmaTierFor, meritVerdictFor, originTierIdxOf, rareDestinyMinTier, rootTierOf, scorePoolTiersFor, tianjiTierFor,
destinyById, imprintValuesFor, legacyEntryPriceFor, legacyTechniquePriceFor, professionBonusText, reincarnationPointsForGrade, reincarnationPointsForShards, regretRewardFor, techLayerBreakdown, techLayerText, type DestinyDef, type TalentDef,
SECT_ESTATE, SECT_RANKS, SOCIAL_BONDS, relationSettleScore, branchById, discipleRealmIdxFor, npcById,
SECT_TURNCOAT, deathGapDialogueFor, rebuildTierFor,
BLOODLINE, SUB_CURRENCIES,
} from "./data";
import { achievementMarksOf, applyTalentFloor, artifactGate, bloodlineBornInLife, bloodlineHeirOf, buildReviewWeb, codexImprintOf, codexKnowledgeUnits, devourTierOf, discipleGenerationOf, emptySectStagnation, generationLabelOf, grantShards, heirCandidateOf, imprintTextFor, lifeGrade, lifeRegretDone, litLegacyPerks, oreCountFor, pushLog, realmText, realmsFor, rngForNext, reunionGradeStepsFor, settleCrossLifeAsymmetry, settleCrossLifeCompanions, settleLegacyAppearances, settleMasterLegacy, talentTierRank, techProgressOf, type BirthChoice, type BirthDraw, type CausalitySnapshot, type Character, type DropStock, type EntryTechniqueCandidate, type FreeTechniqueCandidate, type GameState, type JudgmentSnapshot, type LifeRegret, type MemoryFragment, type PendingKeepsake, type RebirthBodyCandidate, type Reincarnation } from "./state";
import { randomSet, uniformTable, weighted, type SeededRng } from "./rng";
import { quotaConversion } from "./conversion";
import { MEMORY_CHECK, memoryChanceFor, realmMemoryChanceFor } from "./checks";

// Q12（第三轮按推荐定稿）：记忆保留再收紧——坐化 30% / 战死 10% / 横死 0%，
// 境界每高一境（境界序号）多留半成（+5%），上限 50%。死于走火入魔 =
// 魂飞魄散：保留率 0%，且本命法宝碎裂（在 reincarnate 里处理）。
// 「宿慧深种」天赋额外 +10%（仍受 50% 上限约束）。
// U-573：保留判定改由调用方传入的种子化实例掷出，保留率公式不变。
export function memoryOutcome(c: Character, rng: SeededRng): { kept: boolean; chance: number; note: string } {
  const cause = c.deathCause ?? "";
  if (cause.includes("走火入魔")) return { kept: false, chance: 0, note: "死于走火入魔，魂飞魄散——记忆全失，本命法宝亦随之碎裂，只余零星梦境。" };
  // U-563：基础保留率、境界加成（每境 +5%）、宿慧深种 +10% 与 50% 上限
  // 出自检定配置表（checks.ts 的 MEMORY_CHECK / memoryChanceFor），数值
  // 与文案逐字不变；判定仍由传入的种子化实例掷出，随机流不变。
  const m = memoryChanceFor(cause, c.realmIdx, c.talentIds);
  // U-617：镇魂类法宝（镇魂塔）——本世持有且陨落时境界已达该宝
  // 门槛的，保留率按配置加百分点（仍受 Q12 的 50% 上限约束）；
  // 走火入魔已在上方拦截（魂飞魄散、法宝碎裂，不适用）。无此
  // fx 时保留率与文案逐字不变。
  const memDef = c.artifactId ? (ARTIFACTS.find((a) => a.id === c.artifactId) ?? null) : null;
  const memPct = memDef?.fx?.memoryPct && c.realmIdx >= memDef.minRealm ? memDef.fx.memoryPct : 0;
  const chance = Math.min(MEMORY_CHECK.cap, m.chance + memPct / 100);
  // Q34：记忆保留走 d100 掷点（范围 0–100 的百分比口径）——掷
  // 1~100，≤ 保留率×100 即保留；概率与 Q12 百分比口径一致，文案
  // 写明掷点（U-571 记号：记忆 d100）。
  const roll100 = rng.int(1, 100);
  const kept = roll100 <= Math.round(chance * 100);
  const pct = Math.round(chance * 100);
  const parts = `${m.baseLabel}基础 ${Math.round(m.base * 100)}% + 境界加成 ${Math.round(m.realmBonus * 100)}%${m.talentBonus > 0 ? " + 宿慧深种 10%" : ""}${memPct ? ` + 「${memDef?.name ?? ""}」镇魂 ${memPct}%` : ""}，封顶 50%`;
  return kept
    ? { kept, chance, note: `${parts}——保留率 ${pct}%，记忆 d100 掷出 ${roll100}（≤${pct}），这一掷过了：上一世记忆清晰留存；更早的世只剩前尘残片。` }
    : { kept, chance, note: `${parts}——保留率 ${pct}%，记忆 d100 掷出 ${roll100}（需 ≤${pct}），这一掷没过：上一世记忆也被封印，只余前尘残片可查。` };
}

// Q7 旧版「按境界判定」：设计树里显式改选此项时真的生效（覆盖 Q12 的
// 百分比公式）：坐化全留、元婴以上全留、筑基/金丹七成、炼气四成。
// 死于走火入魔仍是魂飞魄散（与 Q12 一致）。
export function realmMemoryOutcome(c: Character, rng: SeededRng): { kept: boolean; chance: number; note: string } {
  const cause = c.deathCause ?? "";
  if (cause.includes("走火入魔")) return { kept: false, chance: 0, note: "死于走火入魔，魂飞魄散——记忆全失，本命法宝亦随之碎裂，只余零星梦境。（Q7 按境界判定亦然）" };
  // U-563：分档保留率与境界门槛出自检定配置表（checks.ts 的
  // REALM_MEMORY_CHECK / realmMemoryChanceFor），数值逐字不变。
  const baseOutcome = realmMemoryChanceFor(cause, c.realmIdx);
  const rule = baseOutcome.rule;
  // U-617：镇魂类法宝同 Q12 口径加百分点（此口径上限为 100%）。
  const memDef = c.artifactId ? (ARTIFACTS.find((a) => a.id === c.artifactId) ?? null) : null;
  const memPct = memDef?.fx?.memoryPct && c.realmIdx >= memDef.minRealm ? memDef.fx.memoryPct : 0;
  const chance = Math.min(1, baseOutcome.chance + memPct / 100);
  const memNote = memPct ? `（「${memDef?.name ?? ""}」镇魂护忆 +${memPct}%）` : "";
  // Q34：同 Q12 路，记忆保留走 d100 掷点（≤ 保留率×100 即保留）。
  const roll100 = rng.int(1, 100);
  const kept = roll100 <= Math.round(chance * 100);
  return kept
    ? { kept, chance, note: `按设计树 Q7「按境界判定」：${rule}${memNote}——记忆 d100 掷出 ${roll100}，这一掷过了，上一世记忆清晰留存；更早的世只剩前尘残片。` }
    : { kept, chance, note: `按设计树 Q7「按境界判定」：${rule}${memNote}（保留率 ${Math.round(chance * 100)}%）——记忆 d100 掷出 ${roll100}，这一掷没过，上一世记忆被封印，只余前尘残片可查。` };
}

// ---------- 前尘残片（记忆分层：前几世只剩关键词记录） ----------

export function makeFragments(state: GameState, dead: Character, kept: boolean): MemoryFragment[] {
  const s = state.settings;
  const frags: MemoryFragment[] = [];
  const realm = realmText(dead, s);
  frags.push({ id: 0, lifeNo: dead.lifeNo, label: `止步${realm}`, detail: `第${dead.lifeNo}世 ${dead.name}（${dead.origin}），修至${realm}，享年${dead.age}岁。` });
  frags.push({ id: 0, lifeNo: dead.lifeNo, label: `死因：${dead.deathCause ?? "陨落"}`, detail: `第${dead.lifeNo}世之死：${dead.deathCause ?? "陨落"}。${kept ? "上一世记忆清晰，此条之外尚有完整记忆。" : "记忆已封印，只余此等残片。"}` });
  if (dead.artifactName) frags.push({ id: 0, lifeNo: dead.lifeNo, label: `本命法宝「${dead.artifactName}」`, detail: `第${dead.lifeNo}世的本命法宝是「${dead.artifactName}」，曾随其征战。` });
  if (dead.totalCultivation > 0) frags.push({ id: 0, lifeNo: dead.lifeNo, label: `累计修为 ${dead.totalCultivation}`, detail: `第${dead.lifeNo}世一生累计修为 ${dead.totalCultivation} 点，轮回时按规打折继承。` });
  if (dead.karma !== 0) frags.push({ id: 0, lifeNo: dead.lifeNo, label: `业力 ${dead.karma > 0 ? "+" : ""}${dead.karma}`, detail: `第${dead.lifeNo}世结下的业力 ${dead.karma}，善恶皆随轮回延续。` });
  for (const f of frags) { state.logSeq += 1; f.id = state.logSeq; }
  return frags;
}

// ---------- 轮回结算候选池 ----------

// ---------- 降生抽选（Q11/Q13：每项独立抽 3 个候选，可随机可自选） ----------

// U-573：抽选全程用同一个种子化实例（一次降生抽选 = 一次操作，
// 同一实例内顺序抽出身/命格/灵根/天赋候选），抽法与候选数不变。
// U-576：三选一统一走不放回抽取 randomSet(3, 池)——内部仍是全洗牌取
// 前 3，同种子同结果与旧 shuffle+slice 逐字一致，候选互不重复由
// randomSet 的模型保证（池不足 3 时抛错，不静默兜底；现有四池均 ≥10）。
export function drawThree<T>(pool: readonly T[], rng: SeededRng): T[] { return randomSet(rng, 3, pool); }
export function makeBirthDraw(rng: SeededRng, excludeTalentIds: string[] = [], opts?: { tianjiTier?: number; extraOrigins?: string[]; extraDestinies?: DestinyDef[] }): BirthDraw {
  const originPool = drawThree([...ORIGIN_POOL, ...(opts?.extraOrigins ?? [])], rng);
  // 第 18 批 U-019：稀有命格硬隔离——段位未到，稀有命格根本不
  // 进候选池（不是权重调低，是不在池里）；U-026 解锁命格经
  // extraDestinies 并入（解锁条目自带定义、不在稀有名单里）。
  const tier = opts?.tianjiTier ?? 1;
  const destinyAll = [...DESTINIES, ...(opts?.extraDestinies ?? [])].filter((d) => rareDestinyMinTier(d.id) <= tier);
  const destinyPool = drawThree(destinyAll, rng).map((d) => d.id);
  const rootPool = drawThree(ROOTS, rng).map((r) => r.id);
  const talentPool = TALENTS.filter((t) => !excludeTalentIds.includes(t.id));
  // U-042：打包候选同流掷 3 个（灵根档位+命格+身份打包，与分项
  // 抽并存；选定后三项按打包落定，见 selectBirthPack）。
  // 第 18 批 U-019：打包里的命格同受稀有隔离——段位未到的稀有
  // 命格打包不进候选（全表 8 个打包、稀有仅 2 个，过滤后恒 ≥6）。
  const packPool = BIRTH_PACKS.packs.filter((p) => rareDestinyMinTier(p.destinyId) <= tier);
  const packs = randomSet(rng, 3, packPool.length >= 3 ? packPool : BIRTH_PACKS.packs).map((p) => ({ id: p.id, origin: p.origin, destinyId: p.destinyId, rootId: p.rootId }));
  return {
    origin: { pool: originPool, value: originPool[0] ?? "", random: true },
    destiny: { pool: destinyPool, value: destinyPool[0] ?? "", random: true },
    root: { pool: rootPool, value: rootPool[0] ?? "", random: true },
    talentChoices: randomSet(rng, 3, talentPool),
    chosenTalents: [],
    packs,
    packId: null,
    sectAspirationId: "",
  };
}
// 结算一项抽选：展示即结果——value 就是面板上展示的当前值（自选
// 值，或点「随机」时已当场掷定的值，见 setBirthChoice），降生按
// 它落定，不在创建时另掷一次（2026-11-18 自测修复：此前 random
// 在创建时重掷，面板/状态里摆着的具体值与最终落到角色身上的结
// 果对不上）。value 不在候选池里（旧存档异常）时才回退：自选按
// value、随机按池内掷定。
// U-575：回退掷定同走权重表抽取，候选无权重字段按 commonality: 1 等权。
export function resolveChoice(choice: BirthChoice, rng: SeededRng): string {
  if (choice.value && choice.pool.includes(choice.value)) return choice.value;
  if (!choice.random && choice.value) return choice.value;
  return weighted(rng, uniformTable(choice.pool.length > 0 ? choice.pool : [choice.value]));
}
export function applyDestiny(c: Character, destinyId: string) {
  const d = destinyById(destinyId);
  if (!d) { c.destinyId = ""; return; }
  c.destinyId = d.id;
  c.might = Math.max(1, c.might + (d.might ?? 0));
  c.sense = Math.max(1, c.sense + (d.sense ?? 0));
  c.fortune = Math.max(1, c.fortune + (d.fortune ?? 0));
  c.body = Math.max(1, c.body + (d.body ?? 0));
  if (d.lifespanPct) c.lifespan = Math.max(30, Math.floor(c.lifespan * (1 + d.lifespanPct / 100)));
  if (d.stones) c.stones = Math.max(0, c.stones + d.stones);
  if (d.karma) c.karma += d.karma;
}

// 轮回结算的评级天赋池（三选一保留）：按本世评级定三档品阶，从各档
// 池里等权抽一（排除上一世已带天赋），去重。buildReincarnation 与
// U-002 轮回点「重置天赋」共用同一口径，抽法与概率不变。
export function rollRatedTalents(rng: SeededRng, grade: string, excludeTalentIds: string[]): TalentDef[] {
  const tierPool: TalentDef["tier"][] = grade === "S" ? ["gold", "purple", "blue"] : grade === "A" ? ["purple", "purple", "blue"] : grade === "B" ? ["purple", "blue", "blue"] : ["blue", "blue", "blue"];
  return tierPool.map((tier) => {
    const pool = TALENTS.filter((t) => t.tier === tier && !excludeTalentIds.includes(t.id));
    // U-575：三选一保留的天赋候选同走权重表抽取（等权，概率不变）。
    return weighted(rng, uniformTable(pool.length > 0 ? pool : TALENTS));
  }).filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i);
}

// U-031：按显式品阶序列抽天赋候选（评分池专用，与 rollRatedTalents
// 同抽法：逐档等权抽一、排除集不入、结果去重）。
export function rollTalentsByTiers(rng: SeededRng, tiers: TalentDef["tier"][], excludeTalentIds: string[]): TalentDef[] {
  const excluded = [...excludeTalentIds];
  const out: TalentDef[] = [];
  for (const tier of tiers) {
    const pool = TALENTS.filter((t) => t.tier === tier && !excluded.includes(t.id));
    const pick = weighted(rng, uniformTable(pool.length > 0 ? pool : TALENTS.filter((t) => !excluded.includes(t.id))));
    if (pick && !out.some((t) => t.id === pick.id)) { out.push(pick); excluded.push(pick.id); }
  }
  return out;
}

// ---------- U-614 精通印记衰减（连续自适应版） ----------
// 每次轮回结算生成时统一结算印记（本函数只在 buildReincarnation
// 里调一次——结算对象生成后即复用、不会重复生成，故每世恰好结
// 算一次；且在免费带走候选生成之前，候选待遇取结算后的 t）：
// - 本世精通了该功法：t 回满 100（印记变深/回满）；
// - 曾精通但本世未精通：t 减少 (100 − p) / 衰减除数（配置表
//   imprintDecayDivisor = 2）。U-626：p 改为该功法本世进度占比
//   ×100（已攒总点数 / 总点数 ×100，本世没学这门时 p = 0，一世
//   全放掉 50；与 U-614 的 0–100 熟练度口径等比例）；练得越接
//   近精通、淡得越少——自适应所在。t 不低于 0（下限即涨幅 +下
//   限%、永不遗忘，「学会过」记录与曾精通标记都不动）；
// - 未精通过的条目不带印记、不参与结算。
// t 实际变化时各记一条编年史，写明变深/变淡与当前换算待遇。
// 占比展示文本：整数原样、小数保留一位（总点数 120/160/200 下
// 占比可为 x.5 等半数），避免日志出现浮点长尾。
function ratioPctText(p: number): string {
  return Number.isInteger(p) ? String(p) : p.toFixed(1);
}
export function settleMasteryImprints(state: GameState, dead: Character): void {
  if (!state.knowledgeCodex) state.knowledgeCodex = {};
  const divisor = TECHNIQUE_MASTERY.imprintDecayDivisor;
  for (const tech of TECHNIQUES) {
    const entry = state.knowledgeCodex[tech.id];
    const progress = techProgressOf(dead, tech.id);
    if (progress.mastered) {
      if (!entry) {
        // 兜底：本世精通当刻本应已同步图鉴（gainTechniqueProficiency），
        // 极旧存档缺条目时在此补建为满印记。
        state.knowledgeCodex[tech.id] = { mastered: true, imprint: 100 };
        continue;
      }
      const before = codexImprintOf(entry);
      entry.mastered = true;
      entry.imprint = 100;
      if (before < 100) {
        const v = imprintValuesFor(100, tech);
        pushLog(state, dead.lifeNo, "technique", `📖 知识图鉴：「${tech.name}」这一世再度臻至精通，精通印记变深、重回完满（强度 ${imprintTextFor(before)} → 100）——后世重学自${techLayerText(tech, v.startPoints)}起步、增长 +${v.gainBonusPct}%。`);
      }
      continue;
    }
    if (!entry?.mastered) continue;
    const before = codexImprintOf(entry);
    // U-626：p = 本世进度占比 ×100（层数口径：已攒总点数 / 总点
    // 数）；无限层功法 ratio 恒 0（防护值，且其永不精通、不会有
    // 曾精通条目走到这里）。
    const p = techLayerBreakdown(tech, progress.points).ratio * 100;
    const decay = (100 - p) / divisor;
    const after = Math.max(0, before - decay);
    entry.imprint = after;
    if (after !== before) {
      const v = imprintValuesFor(after, tech);
      const layerNote = progress.points > 0 ? `练到${techLayerText(tech, progress.points)}（总进度 ${ratioPctText(p)}%）` : "整世未曾修习（总进度 0%）";
      pushLog(state, dead.lifeNo, "technique", after <= 0
        ? `📖 知识图鉴：「${tech.name}」这一世只${layerNote}，精通印记变淡到底（强度 ${imprintTextFor(before)} → 0）——只余下限微光：后世重学自${techLayerText(tech, v.startPoints)}起步、增长 +${v.gainBonusPct}%；印记到此为止、再过几世也不会消失。`
        : `📖 知识图鉴：「${tech.name}」这一世${layerNote}、未至精通，精通印记变淡（强度 ${imprintTextFor(before)} → ${imprintTextFor(after)}）——后世重学自${techLayerText(tech, v.startPoints)}起步、增长 +${v.gainBonusPct}%；哪一世再将它练至精通，印记即回满。`);
    }
  }
}

// U-614：免费带走候选快照——印记结算之后按图鉴当前 t 生成：图
// 鉴里曾精通的功法全列（本世刚精通的在精通当刻已入图鉴、天然
// 在内），每门带结算后的 t 与按 t 换算的带走待遇。图鉴无曾精
// 通时为空。
export function freeTechniqueCandidatesOf(state: GameState): FreeTechniqueCandidate[] {
  const codex = state.knowledgeCodex ?? {};
  return TECHNIQUES
    .filter((t) => !!codex[t.id]?.mastered)
    .map((t) => {
      const imprint = codexImprintOf(codex[t.id]);
      return { id: t.id, name: t.name, desc: t.desc, imprint, ...imprintValuesFor(imprint, t) };
    });
}

// ---------- U-013 本世人生总结 / U-018 寿终逐年大事记 ----------
// 纯文本合成：只读本世真实记录（角色字段 + 本世编年史），不掷任何
// 骰、不动任何数值。句池与死因分类出自配置表 life-summary.json；
// 句目选取用（世数+姓名）的纯哈希定值，不消耗种子化随机流。

export function lifeCauseKindOf(cause: string): string {
  for (const k of LIFE_SUMMARY.causeKinds) {
    if (k.match.length > 0 && k.match.some((m) => cause.includes(m))) return k.key;
  }
  return LIFE_SUMMARY.causeKinds[LIFE_SUMMARY.causeKinds.length - 1]?.key ?? "other";
}

function pickByHash(pool: readonly string[], seedText: string): string {
  if (pool.length === 0) return "";
  let h = 0;
  for (let i = 0; i < seedText.length; i++) h = (h * 31 + seedText.charCodeAt(i)) >>> 0;
  return pool[h % pool.length] ?? pool[0] ?? "";
}

// 编年史文本清洗：去掉开头的 emoji/符号前缀与多余空白，截断到
// 一句可读的长度（小传/大事记里只嵌一句要闻，不整段照搬）。
function logHeadline(text: string): string {
  const t = text.replace(/^[^\u4e00-\u9fffA-Za-z0-9「『（(]+/u, "").trim();
  return t.length > 64 ? `${t.slice(0, 64)}…` : t;
}

// 本世编年史按时间序（state.log 最新在前，这里翻回旧→新）。
function lifeLogChronological(state: GameState, lifeNo: number) {
  return state.log.filter((e) => e.lifeNo === lifeNo).slice().reverse();
}

export function buildLifeBiography(state: GameState, dead: Character, memoryKept: boolean, gradeOverride?: string): string {
  const kind = lifeCauseKindOf(dead.deathCause ?? "");
  const seed = `${dead.lifeNo}:${dead.name}`;
  const parts: string[] = [];
  const opening = pickByHash(LIFE_SUMMARY.openings[kind] ?? [], seed);
  if (opening) parts.push(opening);
  const destiny = dead.destinyId ? destinyById(dead.destinyId) : null;
  parts.push(`第${dead.lifeNo}世，${dead.name}，${dead.origin}出身，${dead.rootName}${destiny ? `，命格「${destiny.name}」` : ""}。`);
  const realm = realmText(dead, state.settings);
  const tech = dead.techniqueId ? (TECHNIQUES.find((t) => t.id === dead.techniqueId) ?? null) : null;
  parts.push(`一生修至${realm}，累计修为 ${dead.totalCultivation} 点${tech ? `，主修《${tech.name}》` : ""}${dead.artifactName ? `；本命法宝「${dead.artifactName}」` : ""}。`);
  // 本世要闻：从本世编年史里均匀取至多 3 条（跳过降生/结算/死亡
  // 本身的记账条目），按时间序嵌入——都是本世真实发生过的事。
  const deeds = lifeLogChronological(state, dead.lifeNo)
    .filter((e) => !["birth", "death"].includes(e.kind))
    .map((e) => logHeadline(e.text))
    .filter((t) => t.length > 0);
  if (deeds.length > 0) {
    const picks: string[] = [];
    const idxs = deeds.length <= 3 ? deeds.map((_, i) => i) : [0, Math.floor(deeds.length / 2), deeds.length - 1];
    for (const i of idxs) { const d = deeds[i]; if (d && !picks.includes(d)) picks.push(d); }
    parts.push(`这一生的要事，后人能查到的有：${picks.join("；")}。`);
  }
  if (dead.relations.length > 0) {
    const top = dead.relations.slice().sort((a, b) => b.bond - a.bond)[0];
    parts.push(`一生结识 ${dead.relations.length} 人${top ? `，与${top.name}的情谊最深（${top.bond}）` : ""}。`);
  }
  if (dead.karma !== 0) parts.push(`业力 ${dead.karma > 0 ? "+" : ""}${dead.karma} 结于此身，善恶皆随轮回延续。`);
  parts.push(`${dead.deathCause ?? "陨落"}，享年 ${dead.age} 岁，评级 ${gradeOverride ?? lifeGrade(dead)}。`);
  const closing = pickByHash(memoryKept ? LIFE_SUMMARY.closingsKept : LIFE_SUMMARY.closingsSealed, `${seed}:closing`);
  if (closing) parts.push(closing);
  return parts.join("");
}

// U-018：逐年大事记——仅寿终坐化之世生成。按编年史条目落盘时记
// 下的岁数（LogEntry.age）逐年分组，每年取一条要闻：优先大事类
// 别（突破/斗法/际遇/宗门/任务），同年多条取时间序最早的大事；
// 没有 age 的旧条目不入记（不猜年份）。上限 14 年，超限时均匀抽
// 年保留首尾。
const YEARBOOK_MAJOR_KINDS = ["breakthrough", "fight", "event", "sect", "quest", "technique"];
export function buildLifeYearbook(state: GameState, dead: Character): { age: number; text: string }[] {
  if (lifeCauseKindOf(dead.deathCause ?? "") !== "longevity") return [];
  const byAge = new Map<number, { major: string | null; first: string | null }>();
  for (const e of lifeLogChronological(state, dead.lifeNo)) {
    if (typeof e.age !== "number") continue;
    if (e.kind === "birth" && e.age <= 1) continue;
    const head = logHeadline(e.text);
    if (!head) continue;
    const slot = byAge.get(e.age) ?? { major: null, first: null };
    if (slot.first === null) slot.first = head;
    if (slot.major === null && YEARBOOK_MAJOR_KINDS.includes(e.kind)) slot.major = head;
    byAge.set(e.age, slot);
  }
  const years = [...byAge.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([age, slot]) => ({ age, text: slot.major ?? slot.first ?? "" }))
    .filter((y) => y.text.length > 0);
  if (years.length <= 14) return years;
  const picked: { age: number; text: string }[] = [];
  for (let i = 0; i < 14; i++) {
    const y = years[Math.floor((i * years.length) / 14)];
    if (y && !picked.includes(y)) picked.push(y);
  }
  return picked;
}

// ---------- U-056 前世遗憾清单：生成与核对 ----------
// 生成（reincarnate 落定时调，按刚终结的那一世的未竟之事给新
// 一世立清单）：境界未尽、功法未精通、遗藏未取回、主线未解、
// 故人情未了——每条都锚在上一世的真实记录上，不凭空编造。
// 核对（buildReincarnation 生成结算时调）：逐项按本世真实记
// 录判了结与否，完成度落进配置奖励档（life-regrets.json）。
export function buildLifeRegrets(state: GameState, dead: Character): LifeRegret[] {
  const regrets: LifeRegret[] = [];
  const realms = realmsFor(state.settings);
  if (dead.realmIdx < realms.length - 1) {
    regrets.push({ kind: "realm", label: `上一世止步${realmText(dead, state.settings)}，这一世当更进一步`, targetId: "", targetNum: dead.realmIdx });
  }
  if (dead.techniqueId) {
    const tech = TECHNIQUES.find((t) => t.id === dead.techniqueId) ?? null;
    if (tech && !techProgressOf(dead, tech.id).mastered) {
      regrets.push({ kind: "technique", label: `上一世《${tech.name}》未臻精通，这一世当修满它`, targetId: tech.id, targetNum: 0 });
    }
  }
  if (state.buried.length > 0) {
    regrets.push({ kind: "cache", label: `前世还有 ${state.buried.length} 处遗藏未取回，这一世当寻回至少一处`, targetId: "", targetNum: state.buried.length });
  }
  if (!state.mainline.done) {
    regrets.push({ kind: "shards", label: `前世之谜未解，这一世当新集 ${LIFE_REGRETS.shardGoal} 枚记忆碎片`, targetId: "", targetNum: LIFE_REGRETS.shardGoal });
  }
  if (dead.relations.length > 0) {
    const top = dead.relations.slice().sort((a, b) => b.bond - a.bond)[0];
    if (top) regrets.push({ kind: "relation", label: `与${top.name}的前缘未了，这一世当再续前缘（情谊至 ${LIFE_REGRETS.relationBondGoal}）`, targetId: top.name, targetNum: LIFE_REGRETS.relationBondGoal });
  }
  return regrets;
}
export function evaluateLifeRegrets(state: GameState, dead: Character, shardsThisLife: number): { items: { label: string; done: boolean }[]; legacy: number; shards: number } {
  const list = dead.lifeRegrets ?? [];
  // 了结判定与 U-500 局内待办清单共用 state.ts 的 lifeRegretDone
  // （同一函数、同一口径，局内显示与结算核对永不漂移）。
  const items = list.map((r) => ({ label: r.label, done: lifeRegretDone(state, dead, r, shardsThisLife) }));
  if (items.length === 0) return { items, legacy: 0, shards: 0 };
  const ratio = items.filter((i) => i.done).length / items.length;
  const reward = regretRewardFor(ratio);
  return { items, legacy: reward.legacy, shards: reward.shards };
}

// U-014 因果结算：因果量 = 本世因果清单条目按性质加权（配置表
// kindWeights）+ 终局业力绝对值每 karmaPerPoint 点折 1——因果不
// 分善恶、只论牵连深浅（恩、债、仇都算牵连）。命中档位的四维提
// 升（体魄/神识/机缘）与灵根提升在降生时按快照落定。
export function causalitySnapshotFor(state: GameState, dead: Character): CausalitySnapshot {
  const entries = (state.karmaLedger ?? []).filter((e) => e.lifeNo === dead.lifeNo);
  let score = Math.floor(Math.abs(dead.karma) / CAUSALITY_SETTLE.karmaPerPoint);
  for (const e of entries) score += CAUSALITY_SETTLE.kindWeights[e.kind] ?? 0;
  const tier = causalityTierFor(score);
  if (!tier) return { score, tierName: "", text: "", boost: { body: 0, sense: 0, fortune: 0 }, boostText: "", rootUp: false };
  const boost = { body: tier.boost.body, sense: tier.boost.sense, fortune: tier.boost.fortune };
  const parts: string[] = [];
  if (boost.body) parts.push(`体魄 +${boost.body}`);
  if (boost.sense) parts.push(`神识 +${boost.sense}`);
  if (boost.fortune) parts.push(`机缘 +${boost.fortune}`);
  if (tier.rootUp) parts.push("灵根提升一档");
  return { score, tierName: tier.name, text: tier.text, boost, boostText: parts.join("、"), rootUp: tier.rootUp };
}
// U-038 地府判官审判：终局业力先落功德档（merit.json karmaTiers），
// 再与死因分类（lifeCauseKindOf，与小传/碑刻同一分类口径）交叉查
// 判决表——精确匹配优先、any 兜底（加载自检保证每档有兜底）。审
// 判只定投胎去向与开局加成，不改 Q12 记忆率与 Q3 修为一成。
export function judgmentSnapshotFor(dead: Character): JudgmentSnapshot {
  const tier = meritKarmaTierFor(dead.karma);
  const causeKind = lifeCauseKindOf(dead.deathCause ?? "");
  const verdict = meritVerdictFor(tier.key, causeKind);
  const causeLabel = LIFE_SUMMARY.causeKinds.find((k) => k.key === causeKind)?.label ?? "横死";
  const b = verdict.bonus;
  return {
    verdictId: verdict.id, name: verdict.name, text: verdict.text,
    karmaTierKey: tier.key, karmaTierLabel: tier.label,
    causeKind, causeLabel, bonusText: verdict.bonusText,
    bonus: { might: b.might ?? 0, sense: b.sense ?? 0, fortune: b.fortune ?? 0, body: b.body ?? 0, stones: b.stones ?? 0, lifespanYears: b.lifespanYears ?? 0 },
  };
}

// ---------- 第 20 批 U-075：确定性结算纯函数层 ----------
// 轮回结算里「只读本局数据、确定性计算」的部分集中在此：输入
// 只有陨落者快照与跨世累计量，输出只是数值材料——零 RNG、不
// 写 state、不记日志；buildReincarnation 只按这些结果落账、记
// 日志与掷种子流（全部随机都走 rngForNext 的命名种子流，同存
// 档同序号必同结果）。记忆保留同口径：「率」是 checks.ts 的
// memoryChanceFor 纯函数，「掷」由 memoryOutcome 用调用方注入
// 的种子化实例掷出。旧存档缺字段时各消费点先经存档字段注册表
// 补默认再进本层，天然安全降级。回归门 scripts/gatetest.ts 以
// 同种子克隆双跑 buildReincarnation 断言结算逐字可复现。
/** 传承点四项明细（#54 口径）：境界点 + 阶段点 + 评级加成 + 法宝加成。 */
export function legacyPointsBreakdown(dead: { realmIdx: number; stageIdx: number }, grade: string, artifactBonus: number): { realmPoints: number; stagePoints: number; gradePoints: number; artifactBonus: number; total: number } {
  const realmPoints = dead.realmIdx * 2;
  const stagePoints = dead.stageIdx;
  const gradePoints = grade === "S" ? 4 : grade === "A" ? 3 : grade === "B" ? 2 : 1;
  return { realmPoints, stagePoints, gradePoints, artifactBonus, total: realmPoints + stagePoints + gradePoints + artifactBonus };
}
/** U-052 存活折算：享年 → 本次折得的永久属性点（受跨世池余量钳制）。 */
export function survivalGainFor(deadAge: number, alreadyTotal: number): number {
  const cfg = REINCARNATION_EXTRAS.survival;
  const room = Math.max(0, cfg.maxTotalPoints - Math.max(0, alreadyTotal));
  return Math.min(room, Math.floor(Math.max(0, deadAge) / cfg.yearsPerPoint));
}
/** U-059 本世任务清单核对：完成数/总数/完成度与按档奖励（纯计算）。 */
export function lifeTaskSettleFor(tasks: readonly { count: number; need: number }[]): { done: number; total: number; pct: number; legacy: number; points: number } {
  const total = tasks.length;
  const done = tasks.filter((t) => t.count >= t.need).length;
  const pct = total > 0 ? Math.floor((done / total) * 100) : 0;
  const reward = total > 0 ? lifeTaskRewardFor(pct) : { legacy: 0, points: 0 };
  return { done, total, pct, legacy: reward.legacy, points: reward.points };
}

/**
 * 第 61 批 U-560：结算时成就评估——成就式注册表（sub-currencies
 * 的 achievements.list，条件与奖励统一登记）里 metric 为
 * deathKind 的条目只能在陨落之后按本世真实死因点亮：由
 * prepareReincarnation 在 buildReincarnation 之前调用，按
 * lifeCauseKindOf 分类的死因逐条对账，点亮即成就点入跨世池、
 * 记进死者的 achievementsLit（同世重复结算不重点）。其余成就
 * 仍走 syncAchievements 的读档对齐（按本局真实记录评估），两
 * 条评估面共用同一张注册表与同一本点亮账，不存在第二套发放口。
 */
export function settleAchievementsAtDeath(state: GameState, dead: Character): void {
  if (!dead.dead) return;
  const kind = lifeCauseKindOf(dead.deathCause ?? "");
  const lit = new Set(dead.achievementsLit ?? []);
  for (const def of SUB_CURRENCIES.achievements.list) {
    if (def.metric !== "deathKind" || lit.has(def.id)) continue;
    if (def.key !== kind) continue;
    lit.add(def.id);
    state.achievementPoints = (state.achievementPoints ?? 0) + def.points;
    pushLog(state, dead.lifeNo, "treasure", `🏆 成就点亮（结算）：「${def.name}」——${def.desc}。成就点 +${def.points} 入跨世成就池（现 ${state.achievementPoints} 点）。这一条只认这一世的死法，活着的时候点不亮。`);
  }
  dead.achievementsLit = [...lit];
}

export function buildReincarnation(state: GameState, dead: Character): Reincarnation {
  // U-614：结算生成第一步先结算精通印记（本世精通回满、其余按
  // 本世最终熟练度衰减），随后再按结算后的图鉴生成免费带走候
  // 选——候选待遇即衰减后的 t 换算待遇。
  settleMasteryImprints(state, dead);
  const freeTechniqueCandidates = freeTechniqueCandidatesOf(state);
  // 第 37 批 U-230：本世牵绊并入跨世牵绊账——逐段关系把本
  // 世积累的牵绊值（Relation.fate）与历世账面取最大值落账
  // （轮回不清零），下一世重逢按档保留情谊。无牵绊时账面
  // 不动、与改前逐字一致。
  if (!state.pastBonds) state.pastBonds = {};
  for (const rel of dead.relations) {
    const fate = rel.fate ?? 0;
    if (fate > 0) state.pastBonds[rel.npcId] = Math.max(state.pastBonds[rel.npcId] ?? 0, fate);
  }
  // 第 38 批 U-252：跨世重逢的不对等形态在牵绊入账后一并掷
  // 定（牵绊达门槛的友好关系逐人掷定、落跨世账 asymModes，
  // 下一世结识时落定；细节见 state.settleCrossLifeAsymmetry）。
  settleCrossLifeAsymmetry(state, dead);
  // 第 39 批 U-253/U-263：前世显形账与跨世师父账在牵绊入账
  // 后一并落定（好友以 NPC 形式、家族以遗藏形式记入下一世
  // 显形账；师父关系落跨世师父账供次世重拜师门）。
  settleLegacyAppearances(state, dead);
  settleMasterLegacy(state, dead);
  // 第 64 批：跨世长卷结算钩子——U-223 道侣常驻入账、
  // U-251 上世弟子/势力遗产落账、U-284 家园等级打折保
  // 留（细节见 state.settleCrossLifeCompanions）。
  settleCrossLifeCompanions(state, dead);
  // 第 37 批 U-239：关系分并入评级——关系分按关系类型与情
  // 谊档位结算（relationSettleScore），每满配置步数折 1 步
  // 评级分，与 lifeGrade 同公式、同档位阈值；只动评级，不
  // 改修为一成与记忆保留率。无关系时关系分为 0、评级与改
  // 前逐字一致。
  const relationScore = dead.relations.reduce((s, r) => s + relationSettleScore(r.kind, r.bond), 0);
  const gradeSteps = Math.floor(relationScore / SOCIAL_BONDS.settle.pointsPerGradeStep);
  // 第 39 批 U-260：故人重逢的修复/恶化评分一并折步入账
  // （修复加分、恶化减分，向零截断；评分为 0 时与改前逐字
  // 一致）。重逢分单独记进结算快照供面板对照。
  const reunionScore = dead.reunionScore ?? 0;
  const reunionSteps = reunionGradeStepsFor(reunionScore);
  const gradeScore = dead.realmIdx * 4 + dead.stageIdx + Math.floor(dead.totalCultivation / 400) + gradeSteps + reunionSteps;
  if (reunionScore !== 0) {
    pushLog(state, dead.lifeNo, "birth", `🪞 轮回结算 · 重逢评分 ${reunionScore > 0 ? "+" : ""}${reunionScore}（故人重逢后修复加分、恶化减分）：折评级步 ${reunionSteps > 0 ? "+" : ""}${reunionSteps}，已并入本世评级（修为一成与记忆保留率不因此改变）。`);
  }
  const grade = gradeScore >= 14 ? "S" : gradeScore >= 9 ? "A" : gradeScore >= 5 ? "B" : "C";
  if (relationScore > 0) {
    pushLog(state, dead.lifeNo, "birth", `💞 轮回结算 · 关系分 +${relationScore}（道侣/师徒/道友按类型与情谊档位结算，仇敌不计）：折评级步 +${gradeSteps}，本世评级按含关系分的口径落定为 ${grade} 级——关系养得深，结算看得见（修为一成与记忆保留率不因此改变）。`);
  }
  // #54：传承点结算授予的具名分项——境界点（止步境界序号 ×2）+
  // 阶段点（小阶序号）+ 评级加成（S/A/B/C = 4/3/2/1），法宝加成
  // 在下方 U-617 分支单独累加进 legacyArtifactBonus。四项之和恒
  // 等于 legacyEarned；数值口径与拆分前逐字不变，只是从此具名
  // 入载荷、入日志，不再折成一个无出处的总数。
  // U-075：四项明细的算术收敛到纯函数 legacyPointsBreakdown，
  // 数值口径逐字不变。
  const legacyParts = legacyPointsBreakdown(dead, grade, 0);
  const legacyRealmPoints = legacyParts.realmPoints;
  const legacyStagePoints = legacyParts.stagePoints;
  const legacyGradePoints = legacyParts.gradePoints;
  let legacyArtifactBonus = 0;
  let legacyEarned = legacyParts.total;
  // U-002：轮回点在每次轮回结算时按本世评级档位发放（档位出自数值
  // 配置表），入跨世点数池；与传承点分池记账、互不换算。
  let pointsEarned = reincarnationPointsForGrade(grade);
  state.reincarnationPoints += pointsEarned;
  // U-322：完成每世主线得轮回点——按本世新收集的记忆碎片数（主线
  // 「前世之谜」）分档发放（档位出自同一配置表 shardTiers），与评级
  // 发放同入一个池。本世新集 = 当前累计 − 本世开始基线；结算后把
  // 基线推进到当前累计，下一世从此处起算（reincarnate 里 memoryKept
  // 的 +2 碎片在本结算之后发放，计入下一世的新集数）。
  const shardsThisLife = Math.max(0, state.mainline.shards - (state.shardsAtLifeStart ?? 0));
  const shardPointsEarned = reincarnationPointsForShards(shardsThisLife);
  state.reincarnationPoints += shardPointsEarned;
  // U-056：上一世遗憾清单在此核对结算——逐项按本世真实记录判
  // 了结，完成度落配置奖励档：传承点独立入账（regretLegacy，
  // 降生时与 legacyEarned 并行入账，不并入四项明细）；碎片奖
  // 励在此并入主线（赶在 shardsAtLifeStart 推进之前，故不算
  // 下一世的新集碎片，与 U-322 基线口径不冲突）。
  const regretResult = evaluateLifeRegrets(state, dead, shardsThisLife);
  if (regretResult.shards > 0) grantShards(state, regretResult.shards);
  // U-534：本世了结的遗憾计入跨世「改写」累计——跨过配置档位
  // （mainline.json rewriteChapters）时解锁改写章节并记日志；
  // 累计只增不减、轮回不清零（章节解锁状态由累计数派生）。
  {
    const doneNow = regretResult.items.filter((i) => i.done).length;
    if (doneNow > 0) {
      const before = state.regretsRewritten ?? 0;
      state.regretsRewritten = before + doneNow;
      for (const ch of MAINLINE_REWRITE_CHAPTERS) {
        if (before < ch.need && state.regretsRewritten >= ch.need) {
          pushLog(state, dead.lifeNo, "mainline", `📖 改写遗憾解锁 · ${ch.title}：${ch.text}（跨世累计改写 ${state.regretsRewritten} 桩）`);
        }
      }
    }
  }
  state.shardsAtLifeStart = state.mainline.shards;
  // 第 19 批 U-059：本世任务清单在此核对结算——逐条按本世真实
  // 推进数判完成，完成度（完成条数/清单条数）落配置奖励档：
  // 轮回点在此直入跨世池（与评级发放同口径），传承点独立入账
  // （lifeTaskLegacy，降生时与 legacyEarned 并行相加，不并入
  // #54 四项明细）。无清单（旧世）时全 0、不留痕。
  const ltTasks = dead.lifeTasks ?? [];
  // U-075：完成度与奖励档的算术收敛到纯函数 lifeTaskSettleFor。
  const ltSettle = lifeTaskSettleFor(ltTasks);
  const lifeTaskTotal = ltSettle.total;
  const lifeTaskDone = ltSettle.done;
  const lifeTaskPct = ltSettle.pct;
  const lifeTaskLegacy = ltSettle.legacy;
  const lifeTaskPoints = ltSettle.points;
  if (lifeTaskPoints > 0) state.reincarnationPoints += lifeTaskPoints;
  if (lifeTaskTotal > 0) {
    pushLog(state, dead.lifeNo, "birth", `📋 本世任务清单核对：${ltTasks.map((t) => `${t.count >= t.need ? "✓" : "✗"} ${t.label}（${Math.min(t.count, t.need)}/${t.need}）`).join("；")}——完成 ${lifeTaskDone}/${lifeTaskTotal} 条（完成度 ${lifeTaskPct}%）${lifeTaskLegacy > 0 || lifeTaskPoints > 0 ? `，按完成度奖励传承点 +${lifeTaskLegacy}（降生时入账）、轮回点 +${lifeTaskPoints}（已入池，余 ${state.reincarnationPoints}）` : "，未达奖励档、无奖励"}。`);
  }
  // 第 19 批 U-053：镇族器物在首次轮回时留下——第一世散尽后，
  // 祠堂里多了一面刻着他名字的铜镜；此后每世降生由它授法/
  // 解锁少量传承（落定见 reincarnate 的 applyClanRelicBirth）。
  if (!state.clanRelicOwned) {
    state.clanRelicOwned = true;
    pushLog(state, dead.lifeNo, "birth", `🪞 镇族器物 · ${LEGACY_PATHS.clanRelic.name}：这一世散场之后，祠堂的供桌上多了一面铜镜——${LEGACY_PATHS.clanRelic.desc}自此每一世降生，它都会解锁少量传承（传承点 +${LEGACY_PATHS.clanRelic.perLifeLegacyPoints}、轮回点 +${LEGACY_PATHS.clanRelic.perLifePoints}），新世无功法时还会亲自授法。`);
  }
  const keepsakeCandidates: PendingKeepsake[] = [];
  // U-618（Q40 挑选口径修复）：本命法宝候选只列本世实际持有的那一
  // 件——没获得过、没炼制过的法宝根本不进挑选列表；本世一件法宝
  // 都没有时，候选里没有任何法宝条目，客户端据此整段不显示本命
  // 法宝挑选区。持有但本世止步境界未达该宝门槛（配置表 minRealm）
  // 的，仍列出但标 locked 并注明原因、不可点选（服务端
  // selectKeepsake 同步拦截）。功法/遗藏候选口径不变。
  const heldArtifact = dead.artifactId ? (ARTIFACTS.find((a) => a.id === dead.artifactId) ?? null) : null;
  if (heldArtifact) {
    const realms = realmsFor(state.settings);
    const minRealmName = realms[heldArtifact.minRealm]?.name ?? CLASSIC_REALMS[heldArtifact.minRealm]?.name ?? "";
    const deadRealmName = realms[dead.realmIdx]?.name ?? "";
    const locked = dead.realmIdx < heldArtifact.minRealm;
    keepsakeCandidates.push({
      kind: "artifact", id: heldArtifact.id, name: heldArtifact.name, desc: heldArtifact.desc, cost: heldArtifact.legacyCost,
      minRealm: heldArtifact.minRealm, minRealmName,
      locked,
      lockReason: locked ? `本世止步${deadRealmName}境，未达此宝使用门槛（需${minRealmName}境）——境界未至，法宝不认主，不可赎回带走` : undefined,
    });
  }
  // U-617：轮回结算类法宝（六道轮回盘）——本世持有且陨落时境界已
  // 达门槛的，结算传承点/轮回点按配置额外加成；走火入魔魂飞魄散
  // 时法宝已碎裂，不加成。无此 fx 时发放逐字不变。
  if (heldArtifact?.fx && dead.realmIdx >= heldArtifact.minRealm && !(dead.deathCause ?? "").includes("走火入魔")) {
    // #54：法宝加成单独记进 legacyArtifactBonus 分项（具名入账），
    // 不再默默折进 legacyEarned 总数。
    if (heldArtifact.fx.legacyBonus) { legacyArtifactBonus = heldArtifact.fx.legacyBonus; legacyEarned = legacyPointsBreakdown(dead, grade, legacyArtifactBonus).total; }
    if (heldArtifact.fx.pointsBonus) { pointsEarned += heldArtifact.fx.pointsBonus; state.reincarnationPoints += heldArtifact.fx.pointsBonus; }
  }
  // 2026-11-18 自测修复：功法候选与法宝同一口径——只列本世实际
  // 学过的功法（功法槽 techniqueId，本世至多一门）；没学过的功
  // 法不再混进「保留」候选（此前按全功法池生成，玩家会疑惑没学
  // 过的功法为什么能保留）。本世未学功法时候选里没有任何功法
  // 条目，客户端据此整段不显示功法挑选区。selectKeepsake 服务端
  // 同步拦截未学功法的点选。遗藏候选口径不变（那是花传承点买
  // 下埋给后世，本就不是「保留本世所得」）。
  const learnedTech = dead.techniqueId ? (TECHNIQUES.find((t) => t.id === dead.techniqueId) ?? null) : null;
  if (learnedTech) keepsakeCandidates.push({ kind: "technique", id: learnedTech.id, name: learnedTech.name, desc: learnedTech.desc, cost: learnedTech.legacyCost, grade: learnedTech.grade });
  // U-048：前世功法同进赎回池——知识图鉴里往世学过、非本世所
  // 学、未精通的功法，按品阶定价表（legacy-redeem.json）计价赎
  // 回带走（带走待遇与本世所学同走 recordTechniqueLearned 的图
  // 鉴印记口径）；已精通的走 U-614 免费带走、不在此重复收费；
  // 道体（上一世命格）同进赎回池、固定价——赎回则下一世沿用
  // 此命格、不再另掷命格。未赎回的一律不带走。
  const codex = state.knowledgeCodex ?? {};
  for (const t of TECHNIQUES) {
    if (!codex[t.id]) continue;
    if (codex[t.id]?.mastered) continue;
    if (dead.techniqueId === t.id) continue;
    keepsakeCandidates.push({ kind: "technique", id: t.id, name: t.name, desc: `${t.desc}（前世所学，载于知识图鉴）`, cost: legacyTechniquePriceFor(t), grade: t.grade, pastLife: true });
  }
  if (dead.destinyId) {
    const d = destinyById(dead.destinyId);
    if (d) keepsakeCandidates.push({ kind: "destiny", id: d.id, name: `${d.name}（道体命格）`, desc: `${d.desc}上一世的道体命格——赎回则下一世沿用此命格，不再另掷；不赎则命格随这一世散去。`, cost: LEGACY_REDEEM.destinyPrice });
  }
  // U-051：入门候选——图鉴里往世学过、未精通、非本世所学的功
  // 法（精通的走 U-614 免费带走、本世所学走赎回），按品阶定
  // 入门价（恒低于赎回价）：买的只是免去重练入门门槛的资格，
  // 降生落槽后从第一层从头练。
  const entryTechniqueCandidates: EntryTechniqueCandidate[] = TECHNIQUES
    .filter((t) => !!codex[t.id] && !codex[t.id]?.mastered && dead.techniqueId !== t.id)
    .map((t) => ({ id: t.id, name: t.name, desc: t.desc, grade: t.grade, cost: legacyEntryPriceFor(t) }));
  for (const t of TREASURES) keepsakeCandidates.push({ kind: "treasure", id: t.id, name: t.name, desc: t.desc, cost: t.legacyCost });
  // 第 18 批 U-026：死亡解锁新开局池——按本世死法/止步境界/历
  // 世世数核对配置表 deathUnlocks，未解锁且条件达成者当刻解锁
  // 并入跨世清单（只在此处发生一次，与轮回点发放同口径）；解
  // 锁的出身/命格赶在下方降生抽选生成之前入账，故本世之死解
  // 锁的条目立刻能进下一世的候选池。
  const livesDone = (state.lives?.length ?? 0) + 1;
  const marksNow = achievementMarksOf(state);
  const causeKindNow = lifeCauseKindOf(dead.deathCause ?? "");
  const newUnlockIds: string[] = [];
  for (const u of REBIRTH_PATHS.deathUnlocks) {
    if ((state.deathUnlocks ?? []).includes(u.id)) continue;
    const ok = u.conditionKind === "lives"
      ? livesDone >= u.minLives
      : causeKindNow === u.causeKind && dead.realmIdx >= u.minRealmIdx;
    if (!ok) continue;
    state.deathUnlocks = [...(state.deathUnlocks ?? []), u.id];
    newUnlockIds.push(u.id);
    pushLog(state, dead.lifeNo, "birth", `🔓 开局池解锁 · ${u.name}：${u.text}`);
  }
  const extraOrigins: string[] = [];
  const extraDestinies: DestinyDef[] = [];
  for (const id of state.deathUnlocks ?? []) {
    const u = deathUnlockById(id);
    if (!u) continue;
    if (u.kind === "origin" && u.origin) extraOrigins.push(u.origin);
    if (u.kind === "destiny" && u.destiny) extraDestinies.push(u.destiny);
  }
  // 第 55 批 U-513：上一纪历史大势结局的出身偏向池并入候
  // 选（与死亡解锁同一通道：只加候选、不改抽选本体）。
  extraOrigins.push(...(state.eraBiasOrigins ?? []));
  // 第 18 批 U-019：本世了结后的天机段位（现算）——既决定下方
  // 抽选的稀有命格隔离，也决定本批后段的晋升礼包。
  const tianjiAfter = tianjiTierFor(livesDone, marksNow);
  // 下一世降生抽选（Q13）：出身只定出身；天赋另从评级池三选一保留。
  state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), dead.talentIds, { tianjiTier: tianjiAfter.tier, extraOrigins, extraDestinies });
  // 第 18 批 U-058/U-063：候选池塑形——评级抬档（gradePaths：
  // 出身档下限 + 灵根档下限保底）与死法压档（横死：出身档上
  // 限，坐化/战死/走火不压）只改候选池的构成，不改抽选本体
  // （仍是池内不放回抽三、展示即结果）。塑形说明随结算快照下
  // 发，玩家看得见这一世的死法与评级如何改了下一世的池子。
  let originPathNote = "";
  let rootPathNote = "";
  {
    const gp = REBIRTH_PATHS.gradePaths[grade as keyof typeof REBIRTH_PATHS.gradePaths] ?? REBIRTH_PATHS.gradePaths.C;
    let lo = gp.originTierMin;
    let hi = REBIRTH_PATHS.originTiers.tiers.length - 1;
    const noteParts: string[] = [];
    if (causeKindNow === "other") {
      hi = Math.min(hi, REBIRTH_PATHS.violentDeathOriginTierMax);
      noteParts.push(`横死压档：死法属横死，下一世身份下调一档——出身候选只出到「${REBIRTH_PATHS.originTiers.tiers[hi]?.name ?? ""}」档为止`);
    }
    if (lo > hi) lo = hi;
    if (gp.originTierMin > 0) noteParts.push(`评级 ${grade} 抬档：出身候选自「${REBIRTH_PATHS.originTiers.tiers[gp.originTierMin]?.name ?? ""}」档起`);
    if (lo > 0 || hi < REBIRTH_PATHS.originTiers.tiers.length - 1) {
      const pool: string[] = [];
      for (let i = lo; i <= hi; i++) pool.push(...(REBIRTH_PATHS.originTiers.tiers[i]?.origins ?? []));
      for (const o of extraOrigins) {
        const idx = originTierIdxOf(o);
        if (idx >= lo && idx <= hi) pool.push(o);
      }
      if (pool.length >= 3) {
        const shaped = drawThree(pool, rngForNext(state, "grade-path"));
        state.birthDraw.origin = { pool: shaped, value: shaped[0] ?? "", random: true };
        originPathNote = `${noteParts.join("；")}（出身候选池已按此重抽）。`;
      }
    }
    if (gp.rootTierMin) {
      const minRank = ROOT_TIERS.tiers.findIndex((t) => t.id === gp.rootTierMin);
      const rankOf = (rootId: string) => {
        const t = rootTierOf(rootId);
        return t ? ROOT_TIERS.tiers.indexOf(t) : -1;
      };
      const cur = state.birthDraw.root.pool;
      if (minRank >= 0 && !cur.some((id) => rankOf(id) >= minRank)) {
        const higher = ROOTS.filter((r) => rankOf(r.id) >= minRank);
        const pick = weighted(rngForNext(state, "grade-path"), uniformTable(higher));
        if (pick) {
          const newPool = [...cur.slice(0, 2), pick.id];
          state.birthDraw.root = { pool: newPool, value: newPool[0] ?? "", random: true };
          rootPathNote = `评级 ${grade} 抬档：灵根候选保底一枚「${rootTierOf(pick.id)?.label ?? ""}」档灵根（${pick.name}），已替入候选池。`;
        }
      }
    }
  }
  state.birthDraw.talentChoices = rollRatedTalents(rngForNext(state, "birth-draw:talents"), grade, dead.talentIds);
  // U-041 天赋保底递进：本世天赋必不低于上一世的最高品阶——评级
  // 候选里若无一条达到上一世最佳品阶，把最后一条换成该品阶的随
  // 机一条（只抬下限、不改天赋数值；上一世无天赋时不保底）。
  const floorTalent = dead.talentIds
    .map((id) => TALENTS.find((t) => t.id === id))
    .filter((t): t is TalentDef => !!t)
    .sort((a, b) => talentTierRank(b.tier) - talentTierRank(a.tier))[0];
  if (floorTalent) {
    state.birthDraw.talentChoices = applyTalentFloor(rngForNext(state, "talent-floor"), state.birthDraw.talentChoices, floorTalent.tier, dead.talentIds);
  }
  // U-027 转世身候选：同一条种子流里顺序掷定三位候选的出身 /
  // 职业 / 特质天赋（三维各自不放回抽三再打包），候选快照随结
  // 算落盘；玩家不选则降生照旧走降生抽选，候选不生效。
  const bodyRng = rngForNext(state, "rebirth-bodies");
  const bodyOrigins = randomSet(bodyRng, 3, ORIGIN_POOL);
  const bodyProfs = randomSet(bodyRng, 3, REBIRTH_BODIES.professions);
  const bodyTalentPool = TALENTS.filter((t) => !dead.talentIds.includes(t.id));
  const bodyTalents = randomSet(bodyRng, 3, bodyTalentPool.length >= 3 ? bodyTalentPool : TALENTS);
  const rebirthBodies: RebirthBodyCandidate[] = bodyOrigins.map((origin, i) => {
    const prof = bodyProfs[i] ?? bodyProfs[0];
    const tal = bodyTalents[i] ?? bodyTalents[0];
    return {
      origin, professionId: prof?.id ?? "", professionName: prof?.name ?? "",
      title: prof?.title ?? "", desc: prof?.desc ?? "", talentId: tal?.id ?? "",
      bonusText: prof ? professionBonusText(prof) : "",
    };
  });
  // U-049 结算词条池：自天赋全池抽三（排除上一世已带天赋与降
  // 生抽选的评级候选，避免同名重复出现），快照随结算落盘。
  // 第 22 批 U-093：死法同时决定词条品质档——每条先按死法档
  // 的权重表（配置 boonTiers：坐化高档/战死中档/横死与走火低
  // 档）掷品质档、再在池内该档里等权抽一条（不放回）；档位
  // 只改池子的出牌构成，Q12 记忆率与词条三选一的通道不变。
  const ratedIds = new Set(state.birthDraw.talentChoices.map((t) => t.id));
  const boonKind = boonTierKindFor(lifeCauseKindOf(dead.deathCause ?? ""));
  const boonRng = rngForNext(state, "boon-draw");
  const boonPool = [...TALENTS.filter((t) => !dead.talentIds.includes(t.id) && !ratedIds.has(t.id))];
  const boonDrawPool = boonPool.length >= 3 ? boonPool : [...TALENTS];
  const boonPicked: TalentDef[] = [];
  for (let slot = 0; slot < 3 && boonDrawPool.length > 0; slot++) {
    const tierTable = MEMORY_REMNANTS.boonTiers.tiers
      .filter((tier) => boonDrawPool.some((t) => t.tier === tier))
      .map((tier) => ({ value: tier, commonality: boonKind.weights[tier] ?? 0 }))
      .filter((e) => e.commonality > 0);
    const tierPick = tierTable.length > 0 ? weighted(boonRng, tierTable) : boonDrawPool[0]!.tier;
    const inTier = boonDrawPool.filter((t) => t.tier === tierPick);
    const pick = inTier.length > 0 ? weighted(boonRng, uniformTable(inTier)) : boonDrawPool[0]!;
    boonPicked.push(pick);
    boonDrawPool.splice(boonDrawPool.indexOf(pick), 1);
  }
  const boonChoices = boonPicked.map((t) => ({ id: t.id, name: t.name, tier: t.tier, desc: t.desc }));
  const boonTierWord: Record<string, string> = { gold: "金", purple: "紫", blue: "蓝" };
  const boonTierNote = `这一世的死法判作「${boonKind.label}」——${boonKind.note}本池三条：${boonChoices.map((b) => `「${b.name}」（${boonTierWord[b.tier] ?? b.tier}）`).join("、")}。`;
  // U-031 结算评分选天赋：按本世评级档（talent-legacy.json 的
  // scorePoolTiers）另抽三条候选——评分越高品阶序列越高；排除上
  // 一世已带、降生评级候选与词条池（同名不重复出现），U-041 保
  // 底同样适用。玩家结算期选定一条，降生并入保留通道。
  const boonIds = new Set(boonChoices.map((b) => b.id));
  const scoreExclude = [...dead.talentIds, ...ratedIds, ...boonIds];
  let scoreTalents = rollTalentsByTiers(rngForNext(state, "score-talents"), scorePoolTiersFor(grade), scoreExclude);
  if (floorTalent) {
    scoreTalents = applyTalentFloor(rngForNext(state, "score-talent-floor"), scoreTalents, floorTalent.tier, scoreExclude);
  }
  const scoreTalentChoices = scoreTalents.map((t) => ({ id: t.id, name: t.name, tier: t.tier, desc: t.desc }));
  // U-040 轮回青莲：每世结束孕育一枚道果入跨世余额（配置表定
  // 数），结算当刻记账——花法见 U-035/U-040 的三个动作。
  state.daoFruit = (state.daoFruit ?? 0) + TALENT_LEGACY.daoFruitPerLife;
  pushLog(state, dead.lifeNo, "birth", `🌸 轮回青莲孕育道果 +${TALENT_LEGACY.daoFruitPerLife}（道果余 ${state.daoFruit}）——可固化命格、提升下一世灵根一档，或固化一门神通（图鉴精通）。`);
  // 第 16 批：U-014 因果结算 / U-038 判官审判 / U-039·U-037 功德
  // ——三者都在结算生成当刻按本世真实记录现算快照（因果读因果清
  // 单与终局业力、审判读业力档×死因、功德读终局正业力折算），
  // 降生时按快照落定；功德的花费（换机缘/唤醒秘宝）在结算期内
  // 由对应动作记账，未花完的落定时散去。
  const causality = causalitySnapshotFor(state, dead);
  if (causality.tierName) {
    pushLog(state, dead.lifeNo, "birth", `🔗 因果结算：本世因果量 ${causality.score}（因果清单 ${state.karmaLedger.filter((e) => e.lifeNo === dead.lifeNo).length} 条 + 业力 ${dead.karma} 折算），判作「${causality.tierName}」——${causality.text}下一世降生时落定：${causality.boostText}。`);
  } else {
    pushLog(state, dead.lifeNo, "birth", `🔗 因果结算：本世因果量 ${causality.score}，牵连太浅、未入档——下一世不因这一世的因果得失根骨。`);
  }
  const judgment = judgmentSnapshotFor(dead);
  pushLog(state, dead.lifeNo, "death", `⚖️ 地府判官审判：前世业力 ${dead.karma}，判入「${judgment.karmaTierLabel}」档；死因属「${judgment.causeLabel}」。判词「${judgment.name}」——${judgment.text}下一世开局按判决落定：${judgment.bonusText}。`);
  const merit = meritForKarma(dead.karma);
  if (merit > 0) {
    pushLog(state, dead.lifeNo, "birth", `📿 前世功德：本世终局业力 ${dead.karma}，按每 ${MERIT.karmaPerMerit} 点折 1 功德，共折功德 ${merit}——可在本次结算里换来世机缘（U-039）、或净化唤醒一件沉睡秘宝（U-037）；未花完的功德在轮回落定时散去，不留到下一次结算。`);
  }
  // 第 21 批 U-082：望乡台录名——本世因果清单（karmaLedger
  // 里 lifeNo = 本世的条目）里的众生之名，在轮回之时于望乡
  // 台了结、录入生死簿（跨世名册 bookRoster，同名只录一
  // 次、锚定不删）；累计录名数按配置 bookTiers 命中反哺
  // 档，快照随结算落盘、降生时落定下世四维（与 U-014 因果
  // 结算分开记账：U-014 读本世因果量、U-082 读跨世名册）。
  const roster = (state.bookRoster ??= []);
  const newNames: string[] = [];
  for (const e of (state.karmaLedger ?? []).filter((x) => x.lifeNo === dead.lifeNo)) {
    if (roster.some((r) => r.name === e.subject)) continue;
    roster.push({ name: e.subject, kind: e.kind, lifeNo: dead.lifeNo });
    newNames.push(e.subject);
  }
  const bookTotal = roster.length;
  const bookTier = bookTierFor(bookTotal);
  const bookRecord = bookTotal > 0 ? {
    newNames, total: bookTotal,
    tierLabel: bookTier?.label ?? "", text: bookTier?.text ?? "",
    boost: bookTier ? { ...bookTier.boost } : { might: 0, sense: 0, fortune: 0, body: 0 },
    boostText: bookTier ? bookBoostText(bookTier.boost) : "无",
  } : null;
  if (newNames.length > 0) {
    pushLog(state, dead.lifeNo, "birth", `📖 望乡台 · 生死簿录名：这一世了结的因果里，${newNames.map((n) => `「${n}」`).join("、")} 之名录入生死簿——因果自此锚定，不随一世烟消（累计录名 ${bookTotal}${bookTier ? `，已入「${bookTier.label}」档：${bookTier.text}反哺（${bookRecord!.boostText}）在降生时落定` : "，尚未入反哺档"}）。`);
  } else if (bookTier) {
    pushLog(state, dead.lifeNo, "birth", `📖 望乡台 · 生死簿：这一世没有新了结的因果可录——名册仍是 ${bookTotal} 名、「${bookTier.label}」档，反哺（${bookRecord!.boostText}）照旧在降生时落定。`);
  }
  // 第 17 批：U-052 存活年数折算 / U-007 百世修为积累 / U-022
  // 掉落快照 / U-074 perk 点亮——四者都在结算生成当刻按本世真
  // 实记录落账（折算与积累只在此处发生一次：buildReincarnation
  // 由 prepareReincarnation/reincarnate 的空值守卫保证每世只生
  // 成一次，与轮回点发放同口径）。
  const survivalCfg = REINCARNATION_EXTRAS.survival;
  const survivalRoom = Math.max(0, survivalCfg.maxTotalPoints - (state.survivalAttrTotal ?? 0));
  // U-075：折算算术收敛到纯函数 survivalGainFor，数值逐字不变。
  const survivalGained = survivalGainFor(dead.age, state.survivalAttrTotal ?? 0);
  state.survivalAttrTotal = (state.survivalAttrTotal ?? 0) + survivalGained;
  if (survivalGained > 0) {
    pushLog(state, dead.lifeNo, "birth", `🕯️ 存活折算：这一世活了 ${dead.age} 岁，按每 ${survivalCfg.yearsPerPoint} 年折 1 点永久属性点，折得 +${survivalGained} 点入池（累计 ${state.survivalAttrTotal}/${survivalCfg.maxTotalPoints}）——无论怎么死的，活得久总有回报；点数在每一世降生时按轮转均分落到根骨上。`);
  } else if (survivalRoom <= 0) {
    pushLog(state, dead.lifeNo, "birth", `🕯️ 存活折算：永久属性点池已封顶（${survivalCfg.maxTotalPoints} 点），这一世的享年不再折算——池子就这么大，防的是百世膨胀。`);
  }
  // 第 26 批：U-125 永久属性池 / U-111 星蕴点折入——都按陨落
  // 者总修为折点、单世封顶，结算生成当刻并入跨世池（与存活
  // 折算同口径：只在此处发生一次）。永久池的点由玩家在角色
  // 页分开加点、四维保留跨世；星蕴点在角色页点亮星座节点，
  // 轮回时按 U-112 折损（降生落定结算）。旧档池子缺失补零。
  if (!state.permPool) state.permPool = { points: 0, might: 0, speed: 0, guard: 0, spirit: 0 };
  if (!state.starChart) state.starChart = { points: 0, nodes: {} };
  // 第 61 批 U-580：两条配额折算改走 conversion.ts 的分布运算
  // 建模（divide 真除法 → 取整 → 每世封顶），数值与原字面公式
  // 逐字等价（batch61test 全矩阵验算）。
  const permGained = quotaConversion(dead.totalCultivation, ATTRITION.permPool.cultPerPoint, ATTRITION.permPool.perLifeCap, "永久属性池").value;
  const starGained = quotaConversion(dead.totalCultivation, ATTRITION.starChart.cultPerPoint, ATTRITION.starChart.perLifeCap, "星蕴").value;
  if (permGained > 0) {
    state.permPool.points += permGained;
    pushLog(state, dead.lifeNo, "birth", `🧬 永久属性池：这一世总修为 ${dead.totalCultivation} 点，按每 ${ATTRITION.permPool.cultPerPoint} 点折 1 点、单世封顶 ${ATTRITION.permPool.perLifeCap} 点，折得永久属性点 +${permGained} 入池（未分配 ${state.permPool.points} 点）——境界轮回只留一成，可属性点留全份：去角色页把点分到力量/速度/防御/灵力上，下一世开局即生效。`);
  }
  if (starGained > 0) {
    state.starChart.points += starGained;
    pushLog(state, dead.lifeNo, "birth", `✨ 星蕴入账：这一世总修为 ${dead.totalCultivation} 点，按每 ${ATTRITION.starChart.cultPerPoint} 点折 1 点、单世封顶 ${ATTRITION.starChart.perLifeCap} 点，折得星蕴点 +${starGained}（未点 ${state.starChart.points} 点）——去角色页点亮星座节点；轮回时星蕴只留 ${ATTRITION.starChart.keepPct}% 的等级，余下折作传承点（U-112），点之前先想清楚。`);
  }
  if (dead.totalCultivation > 0) {
    state.towerPower = (state.towerPower ?? 0) + dead.totalCultivation;
    pushLog(state, dead.lifeNo, "birth", `🗼 百世修为：本世累计修为 ${dead.totalCultivation} 点汇入轮回通天塔的修为积累（累计 ${state.towerPower}）——积累够了，就去谱系页闯塔换轮回特权（已闯至第 ${state.towerFloor ?? 0} 层）。`);
  }
  const dropOres: Record<string, number> = {};
  for (const tier of FORGE.tiers) {
    const n = oreCountFor(dead, tier.id);
    if (n > 0) dropOres[tier.id] = n;
  }
  const dropStock: DropStock = {
    stones: Math.max(0, dead.stones),
    pills: { heal: dead.pills?.heal ?? 0, cult: dead.pills?.cult ?? 0, brk: dead.pills?.brk ?? 0 },
    ores: dropOres,
    bait: Math.max(0, dead.bait ?? 0),
  };
  const perkCandidates = litLegacyPerks(state, dead);
  if (perkCandidates.length > 0) {
    pushLog(state, dead.lifeNo, "birth", `🏅 传承 perk 点亮：按这一世的结局与成就，${perkCandidates.map((p) => `「${p.name}」`).join("、")} 在谢幕时点亮——可在结算页勾选至多一件带入下一世（开局加成随降生落定），不勾则随这一世散去。`);
  }
  const shattered = (dead.deathCause ?? "").includes("走火入魔");
  // 记忆判定优先级：设计树 Q3 的两个极端规则 > Q7 显式改选的按境界判定 > Q12 定稿公式。
  const q3v = state.settings.q3.value;
  const outcome = q3v === "artifact_only"
    ? { kept: false, chance: 0, note: "按「只留法宝」之规（设计树 Q3），记忆封印，只剩本命法宝认得你。" }
    : q3v === "memory_only"
      ? { kept: true, chance: 1, note: "按「只留记忆」之规（设计树 Q3）：记忆完整保留，不掷判定；代价是修为清零，靠经验重头再来。" }
      : state.settings.q7.value === "by_realm"
        ? realmMemoryOutcome(dead, rngForNext(state, "memory:by-realm"))
        : memoryOutcome(dead, rngForNext(state, "memory:q12"));
  // 第 21 批 U-091：劫力攒满保记忆——判定未保留、本世劫力已
  // 攒满（配置 maxCharge）时，劫力在此核销、改判记忆保留一
  // 次（判定之外的额外通道，Q12 保留率与封顶一字不动）。三
  // 类不适用：死于走火入魔（魂飞魄散、无记忆可保）、设计树
  // Q3 极端规则「只留法宝」（规则优先，与 U-090 全记忆同口
  // 径；「只留记忆」时判定本就保留、不消耗劫力）。
  let tribulationMemory = false;
  if (!outcome.kept && q3v !== "artifact_only" && !shattered
    && (dead.tribulationPower ?? 0) >= MEMORY_ANCHORS.tribulationPower.maxCharge) {
    tribulationMemory = true;
    outcome.kept = true;
    outcome.note = `${outcome.note}——但这一世历劫攒下的劫力已盈满（${MEMORY_ANCHORS.tribulationPower.maxCharge} 点），劫力在此化作一道锚，把这一世的记忆稳稳保住（劫力保记忆只此一次，判定本身不改）。`;
    pushLog(state, dead.lifeNo, "birth", `🌩️ 劫力保记忆：这一世攒满的劫力（${MEMORY_ANCHORS.tribulationPower.maxCharge} 点）在望乡台前化作一锚——记忆判定虽未过，记忆仍完整保留（劫力只保这一次，轮回后重新攒起）。`);
  }
  // 第 27 批 U-128：转世形态判定（Q27 稀有分支）——只认两
  // 种特定之死：本世已堕入魔道（demonized）而死 → 下一世魔
  // 化形态；死于走火入魔（魂飞魄散）→ 残魂凝聚重生为残魂
  // 形态。余皆凡人如常。形态只定「打折与偏移」（继承再折
  // 比例、业力偏移、形态标示在配置表 soulForm 节），不改记
  // 忆判定与法宝碎裂等既有死因口径（走火入魔仍是记忆全失
  // ——残魂形态改的是投胎的「形态」，不是把记忆捡回来）。
  const soulForm = dead.demonized ? "demon" : shattered ? "remnant" : "";
  if (soulForm === "demon") {
    pushLog(state, dead.lifeNo, "birth", `😈 魔化形态转世：这一世你堕入了魔道——死，不是解脱。魔念随魂过桥：下一世将以魔化形态降生（修为继承再按 ${ATTRITION.soulForm.demonInheritPct}% 折、业力偏移 ${ATTRITION.soulForm.demonKarmaOffset}、入魔倾向自 ${ATTRITION.demon.formStartTendency} 起步、本世即魔化）。魔道这条路，走上了便很难再回头。`);
  } else if (soulForm === "remnant") {
    pushLog(state, dead.lifeNo, "birth", `👻 残魂形态转世：走火入魔、魂飞魄散——可散尽的魂魄里总有一缕不肯熄，过了奈何桥又凝了回来。下一世将以残魂形态降生（修为继承再按 ${ATTRITION.soulForm.remnantInheritPct}% 折、神识 +${ATTRITION.soulForm.remnantSenseBonus}、修炼收益 ${ATTRITION.soulForm.remnantCultivatePct}%——残魂之体，聚气难、感应却敏）。记忆仍是全失的：凝回来的只有形态，没有前尘。`);
  }
  // 第 27 批 U-131：劫力资粮——陨落者未耗的劫力在此折作下
  // 世修为资粮（每点按配置折量、降生落定时经每世上限钳制
  // 入账）。与 U-091 互斥：劫力攒满已核销保记忆时不再折
  // （劫力只花一次）；在世炼化（refineTribulationPower）
  // 花掉的部分自然不在此列。劫难本身就是资源——历的劫，
  // 不会白历。
  const tribulationSalvage = tribulationMemory ? 0 : Math.max(0, Math.floor((dead.tribulationPower ?? 0) * ATTRITION.tribulationFund.salvageCultPerPoint));
  if (tribulationSalvage > 0) {
    pushLog(state, dead.lifeNo, "birth", `🌩️ 劫力资粮：这一世历劫攒下的劫力还余 ${dead.tribulationPower ?? 0} 点（未攒满保记忆）——散去之前，按每点折 ${ATTRITION.tribulationFund.salvageCultPerPoint} 点修为，折作 ${tribulationSalvage} 点修行资粮留给下一世（降生时入账、过每世修为上限钳制）。劫难本身就是资源：死法与劫数，终究在成长里留了账。`);
  }
  // 第 23 批 U-098：忘情水封印——记忆经标准判定保留下来时
  // （Q12/Q7 路径），下一世开局先饮下忘情水：记忆不即时全
  // 有，而是封成配置段数、到触景地点（结算当刻按配置清单
  // 掷定）才逐段恢复。只改恢复时机：保留与否、保留率一字
  // 不动。三条豁免：Q3「只留记忆」极端规则（规矩明言只留
  // 记忆）、劫力改判（劫力已化作锚、锚住的记忆不经忘情
  // 水）；全记忆机会（U-090）的豁免在降生落定处兑现。
  let wangqingSeal: Reincarnation["wangqingSeal"] = null;
  if (outcome.kept && !tribulationMemory && q3v !== "memory_only") {
    const picked = randomSet(rngForNext(state, "wangqing"), MEMORY_SEALS.wangqing.segments, MEMORY_SEALS.wangqing.triggers);
    wangqingSeal = {
      total: MEMORY_SEALS.wangqing.segments,
      triggers: picked.map((t) => ({ locationId: t.locationId, locationName: locById(t.locationId)?.name ?? t.locationId, sceneText: t.sceneText })),
    };
    pushLog(state, dead.lifeNo, "birth", `💧 忘情水：这一世的记忆是留下来了——但下一世开局要先过忘情水这一关：记忆被封成 ${wangqingSeal.total} 段，分别沉在${wangqingSeal.triggers.map((t) => `「${t.locationName}」`).join("、")}的景致里，走到那里、触景生情，才会想起一段（封印只改恢复的时机：记得多少，仍由这一掷的判定说了算）。`);
  }
  // 第 23 批 U-101：知识折算轮回点（Q29 已定：折轮回点、比
  // 例小）——知识量 = 图鉴收录数 + 精通数（codexKnowledge-
  // Units），只折本世新增（超出跨世计数器的部分），按配置
  // 比例换轮回点、单次封顶；计数器同步推进到已折算量（余
  // 数留待来世凑整），同一份知识永不重复折算。轮回点在结
  // 算生成当刻直入跨世池（与评级发放同口径记账）。
  const knowledgeUnitsNow = codexKnowledgeUnits(state);
  const knowledgeNewUnits = Math.max(0, knowledgeUnitsNow - (state.knowledgeCountedUnits ?? 0));
  const knowledgePoints = Math.min(MEMORY_SEALS.knowledge.capPerSettle, Math.floor(knowledgeNewUnits / MEMORY_SEALS.knowledge.unitsPerPoint));
  if (knowledgePoints > 0) {
    state.knowledgeCountedUnits = (state.knowledgeCountedUnits ?? 0) + knowledgePoints * MEMORY_SEALS.knowledge.unitsPerPoint;
    state.reincarnationPoints += knowledgePoints;
    pushLog(state, dead.lifeNo, "birth", `📚 知识折算：这一世新添的知识（图鉴新收录/新精通折 ${knowledgeNewUnits} 量）按每 ${MEMORY_SEALS.knowledge.unitsPerPoint} 量折 1 点，折得轮回点 +${knowledgePoints}，已入池（余 ${state.reincarnationPoints}）——知识只是轮回点的小额来源，折过的知识不再重折（Q29）。`);
  }
  // 第 23 批 U-102：跨世底牌成长——底牌「洞玄之眼」不随轮
  // 回清零，每世结算至多成长 1 级：本世止步境界序号须不低
  // 于当前等级（修为越深、眼越亮），封顶配置 maxLevel。成
  // 长在结算生成当刻落账（跨世字段），加成见 rollCheck 的
  // 探索口径与隐藏发现概率。
  let trumpCardGrew = false;
  const trumpBefore = Math.max(0, Math.min(MEMORY_SEALS.trumpCard.maxLevel, state.trumpCardLevel ?? 0));
  if (trumpBefore < MEMORY_SEALS.trumpCard.maxLevel && dead.realmIdx >= trumpBefore) {
    state.trumpCardLevel = trumpBefore + 1;
    trumpCardGrew = true;
    pushLog(state, dead.lifeNo, "birth", `👁️ 跨世底牌：${MEMORY_SEALS.trumpCard.name}随你走过这一世，又亮了一分——升至 ${state.trumpCardLevel} 级（探索检定 +${state.trumpCardLevel * MEMORY_SEALS.trumpCard.exploreBonusPerLevel}、隐藏发现概率 +${state.trumpCardLevel * MEMORY_SEALS.trumpCard.hiddenBonusPctPerLevel}%）。它不随轮回清零，是你每一世开局都带着的底牌。`);
  }
  // 第 23 批 U-103：记忆载体加成（Q31 已定：不做硬性绑定、
  // 只做加成）——陨落时载体完好（本命法宝优先、其次承世
  // 玉），按载体等级多留残片：法宝等级 = 1 + 吞噬进阶段
  // （可升级），承世玉等级 = 层数（配置封顶）；载体封存
  // （境界未达法宝门槛 = 载体受损不合用）则加成减半（只
  // 扣加成部分）；走火入魔法宝碎裂则无加成。无载体时 Q12
  // 基础保留一字不动，载体永远不是保留的前置条件。多留
  // 的落定见 reincarnate（未保留→多留本世残片；已保留→
  // 多留更早一世的残片）。
  let carrierBonus: Reincarnation["carrierBonus"] = null;
  if (!shattered) {
    if (dead.artifactId) {
      const level = 1 + devourTierOf(state, dead.artifactId);
      const damaged = artifactGate(state, dead).sealed;
      const extra = Math.min(MEMORY_SEALS.carrier.maxExtra, damaged ? Math.floor(level / 2) : level);
      if (extra > 0) carrierBonus = { carrierKind: "artifact", carrierName: dead.artifactName || heldArtifact?.name || "本命法宝", level, extraCount: extra, damaged };
    } else if ((dead.jadeLayers ?? 0) > 0 || (state.jadeLoadout ?? []).length > 0) {
      const level = Math.min(MEMORY_SEALS.carrier.jadeLevelCap, Math.max(dead.jadeLayers ?? 0, (state.jadeLoadout ?? []).length));
      const extra = Math.min(MEMORY_SEALS.carrier.maxExtra, level);
      if (extra > 0) carrierBonus = { carrierKind: "jade", carrierName: "承世玉", level, extraCount: extra, damaged: false };
    }
    if (carrierBonus) {
      pushLog(state, dead.lifeNo, "birth", `🧿 记忆载体：${carrierBonus.carrierName}（载体 ${carrierBonus.level} 级${carrierBonus.damaged ? "，本世封存受损、加成减半" : ""}）替你多留 ${carrierBonus.extraCount} 段记忆残片——载体只是加成：没有它，记忆仍按判定去留（Q31）。`);
    }
  }
  // 第 22 批 U-094：残魂附镜——本命法宝或承世玉作记忆载体：
  // 器物完好（未随走火入魔碎裂）且记忆未保留时，残魂附于器
  // 物、多留配置段数的前尘残片（落定见 reincarnate 的残片入
  // 册段）；器物碎（走火）则多留失效、无载体则无附镜。与
  // U-617 镇魂法宝的保留率加成、U-088 玉简的认同锚定分开记
  // 账：附镜只多留残片，不动 Q12 判定本身。
  let soulMirror: Reincarnation["soulMirror"] = null;
  if (!shattered && !outcome.kept) {
    if (dead.artifactId) {
      soulMirror = { carrier: "artifact", carrierName: dead.artifactName || heldArtifact?.name || "本命法宝", extraCount: MEMORY_REMNANTS.soulMirror.extraFragments };
    } else if ((dead.jadeLayers ?? 0) > 0 || (state.jadeLoadout ?? []).length > 0) {
      soulMirror = { carrier: "jade", carrierName: "承世玉", extraCount: MEMORY_REMNANTS.soulMirror.extraFragments };
    }
    if (soulMirror) {
      pushLog(state, dead.lifeNo, "birth", `🪞 残魂附镜：这一世的记忆虽被封印，残魂却附在「${soulMirror.carrierName}」上没散——器物不碎，记忆多留：降生时另有 ${soulMirror.extraCount} 段亲历之事以前尘残片的形式留存（附镜只多留残片，记忆判定本身不改）。`);
    }
  }
  // 第 22 批 U-095：转世道书残页——陨落者止步境界达配置档时
  // 留下一件残页（跨世单件、每世结算刷新：未达首档则无残页、
  // 旧残页随之散去），降生时落到新世的突破难度直减上（落定
  // 见 reincarnate）。只加一种突破加成来源，不改 d150 阈值。
  const daoTier = daoBookTierFor(dead.realmIdx);
  const deadRealmName = realmsFor(state.settings)[dead.realmIdx]?.name ?? CLASSIC_REALMS[dead.realmIdx]?.name ?? "";
  if (daoTier) {
    state.daoBookPage = { dcDown: daoTier.dcDown, fromRealmIdx: dead.realmIdx, fromRealmName: deadRealmName, lifeNo: dead.lifeNo };
    pushLog(state, dead.lifeNo, "birth", `📜 转世道书残页：${daoTier.text}残页已留在轮回里（第 ${dead.lifeNo} 世 · 止步${deadRealmName}），下一世降生时落定。`);
  } else {
    state.daoBookPage = null;
  }
  // 第 22 批 U-096：悟性折损带走——陨落者神识（悟性载体）按
  // 配置比例折损、封顶后带走，降生时叠加到新世神识（落定见
  // reincarnate，与因果/生死簿反哺同层）。折损结构与修为一
  // 成同构、对象是神识，修为一成一字不动。自创功法在本游戏
  // 无独立载体（功法皆为定稿名册），其折损带走已由 U-086 图
  // 鉴印记（起始层数按印记衰减）承担，本项不另设通道——此
  // 解读待用户确认。
  const insightCarry = Math.min(MEMORY_REMNANTS.insightCarry.cap, Math.floor(dead.sense * MEMORY_REMNANTS.insightCarry.ratioPct / 100));
  if (insightCarry > 0) {
    pushLog(state, dead.lifeNo, "birth", `🧠 悟性折损带走：这一世的神识 ${dead.sense} 按 ${MEMORY_REMNANTS.insightCarry.ratioPct}% 折损、封顶 ${MEMORY_REMNANTS.insightCarry.cap} 点，带走悟性 +${insightCarry}——降生时叠到下一世的神识上（悟性随魂走，只折损、不清零）。`);
  }
  // 第 21 批 U-088：玉简等级快照与损坏规则——玉简是魂养的记
  // 忆载体（跨世等级在 GameState.jadeSlipLevel）；死于走火
  // 入魔 = 魂飞魄散，玉简随魂火碎裂、等级归 0、本次结算不
  // 再锚定（与本命法宝碎裂同口径）。其余死法按陨落当刻等级
  // 快照，降生时按它与记忆结果落定认同锚定。
  const jadeLevelBefore = state.jadeSlipLevel ?? 0;
  let jadeAnchorLevel = jadeLevelBefore;
  if (shattered && jadeLevelBefore > 0) {
    state.jadeSlipLevel = 0;
    jadeAnchorLevel = 0;
    pushLog(state, dead.lifeNo, "death", `💔 玉简碎裂：走火入魔、魂飞魄散——魂养的玉简也跟着碎了（${jadeLevelBefore} 级归 0），这一世的自我认同，没能被它锚住。`);
  }
  // 2026-11-18 自测修复：轮回点发放日志在此（结算生成当刻）记账
  // ——余额是发放后、开局分配消费之前的数，账目自洽。此前这两条
  // 记在 reincarnate（降生）时打印，余额已被结算期内的开局分配
  // 扣掉，单看像点数凭空消失。数值与发放口径一字不变。
  pushLog(state, dead.lifeNo, "birth", `🔄 轮回结算发放轮回点 +${pointsEarned}（按 ${grade} 级档位），轮回点余 ${state.reincarnationPoints}——用于开局分配与在世中途淬体，与传承点不混用。`);
  if (shardPointsEarned > 0) pushLog(state, dead.lifeNo, "birth", `🧩 主线轮回点：本世新集记忆碎片 ${shardsThisLife} 枚（前世之谜），按碎片档发放轮回点 +${shardPointsEarned}，已与评级发放同池入账（余 ${state.reincarnationPoints}）。`);
  // #54：传承点结算明细与轮回点同口径在结算生成当刻记账——逐项
  // 具名（境界点/阶段点/评级加成/法宝加成），四项之和即
  // legacyEarned；降生时按「旧余额 + 此数 − 赎回支出」入账，
  // 账目可逐项对齐，不再有未具名来源。
  pushLog(state, dead.lifeNo, "birth", `💠 轮回结算传承点明细：境界点 +${legacyRealmPoints}（止步${realmText(dead, state.settings)}，境界序号 ${dead.realmIdx} × 2）+ 阶段点 +${legacyStagePoints}（小阶序号 ${dead.stageIdx}）+ 评级加成 +${legacyGradePoints}（${grade} 级）${legacyArtifactBonus > 0 ? ` + 法宝加成 +${legacyArtifactBonus}（本命法宝「${heldArtifact?.name ?? ""}」余泽）` : ""} = 传承点 +${legacyEarned}，降生时入账；赎回保留的传承点支出在降生时另扣，余额变动 = 明细之和 − 赎回支出。`);
  // U-056：遗憾清单核对结果记账——逐项了结与否、完成度与奖励
  // 逐项可对（传承点独立于上方四项明细、降生时另行入账）。
  if (regretResult.items.length > 0) {
    const doneCount = regretResult.items.filter((i) => i.done).length;
    pushLog(state, dead.lifeNo, "birth", `📋 前世遗憾清单核对：${regretResult.items.map((i) => `${i.done ? "✓" : "✗"} ${i.label}`).join("；")}——了结 ${doneCount}/${regretResult.items.length} 项${regretResult.legacy > 0 || regretResult.shards > 0 ? `，按完成度奖励传承点 +${regretResult.legacy}${regretResult.shards > 0 ? `、记忆碎片 +${regretResult.shards}（已并入前世之谜）` : ""}（传承点降生时入账）` : "，未达奖励档、无奖励"}。`);
  }
  // 第 18 批 U-019：天机段位晋升礼包——段位按历世世数 + 碑刻
  // 数现算（tianjiAfter 已在抽选前算好），越过历史最高段位时按
  // 途经各档礼包之和发放：传承点独立入账（tianjiGiftLegacy，
  // 与 regretLegacy 同口径、降生时并行相加，不并入 #54 明细）、
  // 轮回点直入跨世池；只发一次（state.tianjiTier 记历史最高）。
  const tianjiFrom = state.tianjiTier ?? 1;
  let tianjiGiftLegacy = 0;
  let tianjiGiftText = "";
  if (tianjiAfter.tier > tianjiFrom) {
    let giftPoints = 0;
    for (const t of REBIRTH_PATHS.tianji.tiers) {
      if (t.tier > tianjiFrom && t.tier <= tianjiAfter.tier) { tianjiGiftLegacy += t.giftLegacy; giftPoints += t.giftPoints; }
    }
    if (giftPoints > 0) state.reincarnationPoints += giftPoints;
    state.tianjiTier = tianjiAfter.tier;
    tianjiGiftText = `晋升「${tianjiAfter.name}」里程碑礼包：传承点 +${tianjiGiftLegacy}（降生时入账）、轮回点 +${giftPoints}（已入池）`;
    pushLog(state, dead.lifeNo, "birth", `🌌 七重天机：历世 ${livesDone} 世、轮回碑刻录 ${marksNow} 条——段位自第 ${tianjiFrom} 重晋升至「${tianjiAfter.name}」。${tianjiGiftText}（轮回点余 ${state.reincarnationPoints}）。段位硬隔离稀有池：高阶命格自此随段位逐步入池。`);
  }
  // U-013：本世小传在结算生成当刻合成（本世编年史尚完整在册），
  // 并记一条编年史指明小传已成（全文在结算页与轮回树里查阅）；
  // U-018 寿终逐年大事记同刻生成（非寿终之世为空）。
  const biography = buildLifeBiography(state, dead, outcome.kept, grade);
  const yearbook = buildLifeYearbook(state, dead);
  pushLog(state, dead.lifeNo, "death", `📜 第${dead.lifeNo}世的人生总结已写进编年史：${biography.slice(0, 80)}${biography.length > 80 ? "…" : ""}（全文见轮回结算与轮回树）`);
  // 第 33 批 U-194：宗门瓶颈期跨世记账——本世止步境界超
  // 过历史峰值：峰值推进、停滞清零、瓶颈期（若在）就此解
  // 除；未超过：停滞世数 +1，攒满配置世数即触发瓶颈期
  // （弟子产出打折，见 settleDisciplesMonths），须寻访破
  // 境机缘（sectGroup 的 seekOpportunity）或来世破峰值解
  // 除。记账只读陨落者本世止步境界，不掷骰、不动既有结算。
  const stag = (state.sectStagnation ??= emptySectStagnation());
  if (dead.realmIdx > stag.bestRealmIdx) {
    const wasActive = stag.active;
    stag.bestRealmIdx = dead.realmIdx;
    stag.stagnantLives = 0;
    stag.active = false;
    if (wasActive) {
      pushLog(state, dead.lifeNo, "birth", `🌋 破瓶颈：这一世你走到了${realmsFor(state.settings)[dead.realmIdx]?.name ?? ""}境——超过门庭历世的最高峰值，卡了多世的宗门瓶颈期就此打破：弟子产出恢复全额。停滞不是终点，只是机缘未到。`);
    }
  } else {
    stag.stagnantLives += 1;
    if (!stag.active && stag.stagnantLives >= SECT_ESTATE.bottleneck.stagnantLivesThreshold) {
      stag.active = true;
      pushLog(state, dead.lifeNo, "birth", `🧱 宗门瓶颈期：门庭已经连续 ${stag.stagnantLives} 世止步于${realmsFor(state.settings)[stag.bestRealmIdx]?.name ?? ""}境上下——家族三百年在原地徘徊，说的就是这种光景。瓶颈期内门下弟子产出 −${SECT_ESTATE.bottleneck.yieldPenaltyPct}%；破局只有两条路：这一世走到超过${realmsFor(state.settings)[stag.bestRealmIdx]?.name ?? ""}境的更高处，或在洞府/山门寻访一桩破境机缘（宗门页「世局与群像」）。`);
    }
  }
  // 第 33 批 U-196（辈分份额见 U-195）：轮回结算群像——
  // 不只结算主角一人：按陨落者本世宗门状态现算门下后人
  // 的去向与继承（全确定性、不掷骰）。修为最高者接掌门
  // 庭；寿元无多者坐化在即；境界已成者坐镇一方；派驻者
  // 仍守县城；余者留在门中续修。后人按辈分分承门中余荫
  // （份额 = 各人辈分占全门辈分之和的比例）。师承一脉另
  // 记师父去向；自建门派无人接掌时记山门暂封。无门人无
  // 师承时为空数组，结算页整段不显示。
  const groupPortrait: { name: string; fate: string }[] = [];
  {
    const realms = realmsFor(state.settings);
    const disciples = [...(dead.disciples ?? [])].sort((a, b) => b.cult - a.cult);
    const totalGen = disciples.reduce((sum, d) => sum + discipleGenerationOf(d), 0);
    disciples.forEach((d, i) => {
      const gen = discipleGenerationOf(d);
      const share = totalGen > 0 ? Math.round(gen / totalGen * 100) : 0;
      const dRealm = realms[discipleRealmIdxFor(d.cult)]?.name ?? "炼气";
      const yearsLeft = d.lifespanYears - Math.floor(d.ageMonths / 12);
      let fate: string;
      if (i === 0 && dead.ownSect) fate = `接掌「${dead.ownSect.name}」——你走之后，山门由他撑起来`;
      else if (i === 0 && dead.sectRankId) fate = "留在青云宗接掌本脉衣钵——师门香火，自他这一代续下去";
      else if (yearsLeft <= 2) fate = `寿元无多（余约 ${Math.max(0, yearsLeft)} 年），已在门后山备下衣冠冢，坐化在即`;
      else if (discipleRealmIdxFor(d.cult) >= 2) fate = `已突破至${dRealm}境，坐镇一方，不再是当年那个跟在你身后的孩子`;
      else if (d.stationed) fate = "仍驻守在世俗县城——你不在了，县城的香火供奉还按月送回山门";
      else if (d.mission?.kind === "realm") fate = "还在秘境里没回来——生死未卜，门中为他留着一盏灯";
      else fate = `留在门中继续修行，如今${dRealm}境，路还长`;
      groupPortrait.push({ name: d.name, fate: `${fate}（${generationLabelOf(gen)}，分承门中余荫 ${share}%）` });
    });
    if (dead.ownSect && disciples.length === 0) {
      groupPortrait.push({ name: dead.ownSect.name, fate: "无人接掌——山门暂封，香火待后人重续" });
    }
    const masterBranch = dead.sectEvents?.masterId ? branchById(dead.sectEvents.masterId) : undefined;
    if (masterBranch) {
      groupPortrait.push({ name: masterBranch.masterName, fate: `你的师父——仍在${masterBranch.name}讲法，门下又添了新人；你这一世的师承，到此为止` });
    }
  }
  // 第 34 批 U-210：宗门地位跨世记账——陨落者本世位阶高
  // 于跨世记录时抬升记录（只升不降、随轮回爬升）；下世拜
  // 入时按记录折算初始贡献与宗门声望、高位阶上提定阶
  // （actions-play 的 join 落定）。只记账、不掷骰、不动修
  // 为一成与记忆保留率。
  if (dead.sectRankId) {
    const idx = SECT_RANKS.findIndex((r) => r.id === dead.sectRankId);
    if (idx > (state.sectLegacy?.rankIdx ?? 0) || (!state.sectLegacy?.rankId && idx >= 0)) {
      state.sectLegacy = { rankIdx: Math.max(idx, 0), rankId: dead.sectRankId };
      pushLog(state, dead.lifeNo, "birth", `🏯 宗门地位：这一世你做到了${SECT_RANKS[idx]?.name ?? dead.sectRankId}——位阶虽随人走，资历却刻进了山门的隔世名册：下一世再拜入青云宗，山门认这份资历（初始贡献与声望按位阶折算、高位阶定阶上提，见宗门页「经营与传承」）。`);
    }
  }
  // 第 34 批 U-207：徒弟作下世接引人 / 遗藏守护者——陨落
  // 时亲传徒弟尚活（坐化已在月结清掉、字段为 null），即
  // 落定跨世接引：尚有未取回的前世遗藏（亲手埋宝或随机
  // 埋点）时徒弟去守藏（guardian），否则作接引人
  // （guide）在下一世指引你。接引落进 state.apprentice-
  // Bond，下一世由 bondClaim 领取后清除；徒弟已逝或从未
  // 收徒时为空串、结算页整段不显示。
  let apprenticeFate = "";
  if (dead.apprentice) {
    const ap = dead.apprentice;
    const hasCache = !!state.selfBuried || state.buried.some((b) => b.buriedLife < dead.lifeNo);
    const role = hasCache ? "guardian" : "guide";
    state.apprenticeBond = { name: ap.name, role, fromLife: dead.lifeNo };
    apprenticeFate = role === "guardian"
      ? `${ap.name}——你的亲传徒弟，如今${realmsFor(state.settings)[discipleRealmIdxFor(ap.cult)]?.name ?? "炼气"}境；你埋下的前世遗藏尚在世间，他替你守在藏处左近，等你下一世来取（宗门页「经营与传承」领取）`
      : `${ap.name}——你的亲传徒弟，如今${realmsFor(state.settings)[discipleRealmIdxFor(ap.cult)]?.name ?? "炼气"}境；他会在下一世作你的接引人，指引你取回前世遗藏（宗门页「经营与传承」领取）`;
    groupPortrait.push({ name: ap.name, fate: role === "guardian" ? "替你守着前世遗藏——师徒一场，他守的是你回来那条路" : "留在世间等你归来——下一世，他是你的接引人" });
    pushLog(state, dead.lifeNo, "birth", `🕯️ 徒弟守候：你陨落时，亲传徒弟${ap.name}还活着——${role === "guardian" ? "他去守你的前世遗藏了，守到你下一世来取" : "他会成为你下一世的接引人，在你寻回前世遗藏的路上等你"}。师徒一场，缘分不随一世终了而断。`);
  }
  // 第 57 批 U-054：宗门被灭/衰败分支——陨落者本世接手过
  // 雾谷旧宗却没能重建完成（衰败未竟）、或自建门派随创派
  // 者陨落而散（人亡派散），这一世的宗门之殇记进跨世重建
  // 账：重建次数 +1，教训加成档随次数查表（作用于此后
  // U-171 重建工程的繁荣到账）；两样都没沾时不记账、与改
  // 前逐字一致。U-060：本世所截气运在结算期开放兑换——
  // 陨落者死时剩余的仙朝气运（luckChi，本世内积累、原口
  // 径随死清零）截存进结算快照，结算期由 fortuneExchange
  // 按配置表兑换成带回主世界之物，降生时交付。U-079：死
  // 亡间隙——按累计死亡次数（livesDone）解锁守门人孟婆的
  // 新对话，并发放新解锁档的赠礼（每档一生一次：轮回点
  // 直入跨世池、灵石记进快照降生入账）。
  let sectFallenNote = "";
  {
    const fallenKind = dead.ruinedSect && !dead.ruinedSect.completed
      ? "雾谷旧宗接手未竟、衰败到底"
      : dead.ownSect
        ? "自建门派随创派者陨落而散"
        : "";
    if (fallenKind) {
      state.sectRebuilds = (state.sectRebuilds ?? 0) + 1;
      const tier = rebuildTierFor(state.sectRebuilds);
      sectFallenNote = `这一世的宗门之殇——${fallenKind}——记进跨世重建账（第 ${state.sectRebuilds} 次）${tier ? `：教训成档「${tier.name}」，此后重建破败宗门时繁荣到账 +${tier.bonusPct}%` : ""}。宗门会倒，人会死，可「从头再来」这件事本身，是会攒下手感的。`;
      pushLog(state, dead.lifeNo, "birth", `🏚️ 轮回结算 · 宗门重建账：${sectFallenNote}`);
    }
  }
  const rebuildTierNow = rebuildTierFor(state.sectRebuilds ?? 0);
  const fortuneCarried = Math.max(0, Math.floor(dead.luckChi ?? 0));
  if (fortuneCarried > 0) {
    pushLog(state, dead.lifeNo, "birth", `🍀 轮回结算 · 气运截存：这一世在仙朝积下的气运还剩 ${fortuneCarried} 点没有散尽——截下来了，可在结算页按气运兑换表换成带回主世界的东西（气运只在本世内积累、截存只此一次，换不完的随轮回散去）。`);
  }
  const deathGapDialogue = deathGapDialogueFor(livesDone);
  let deathGapGiftNote = "";
  let intervalGiftStones = 0;
  {
    // 赠礼按档逐档发放：本次死亡跨过的所有未领档一并补发
    // （每档一生一次，intervalGiftTier 记已领到的档序）——
    // 只发最高档会吞掉中间档的轮回点/碎银，与「每档一生
    // 一次」的口径不符（第 57 批自测抓修）。
    const gifts = SECT_TURNCOAT.deathGap.gifts;
    const grantedFrom = state.intervalGiftTier ?? 0;
    let newTier = grantedFrom;
    const giftNotes: string[] = [];
    for (let i = 0; i < gifts.length; i++) {
      if (i + 1 <= grantedFrom) continue;
      const g = gifts[i]!;
      if (livesDone < g.minDeaths) break;
      newTier = i + 1;
      if (g.kind === "points") state.reincarnationPoints += g.amount;
      else intervalGiftStones += g.amount;
      giftNotes.push(g.text);
    }
    if (newTier > grantedFrom) {
      state.intervalGiftTier = newTier;
      deathGapGiftNote = giftNotes.join(" ");
      pushLog(state, dead.lifeNo, "birth", `🍵 死亡间隙 · 守门人赠礼：${deathGapGiftNote}`);
    }
  }
  // 第 40 批 U-273：羁绊回顾网在结算生成时按本世真实相处记
  // 录合成（只展示、不改结算：评级/传承点/保留率在此之前已
  // 全部落定，本段一字不动）；U-267：本世燃命相救/换命过
  // 的，结算快照留一条特殊注记（同样不改保留率，计划原文
  // 口径）。
  const reviewWeb = buildReviewWeb(dead);
  const sacrificeNote = dead.sacrificedFor
    ? `这一世，你曾以寿元/修为为代价，燃命护住（或换回）${dead.relations.find((r) => r.npcId === dead.sacrificedFor)?.name ?? npcById(dead.sacrificedFor)?.name ?? "一位故人"}——痴情咒式的抉择，按已有轮回结算规则走：保留率与评级一字不改，只在这一页留名。`
    : "";
  if (sacrificeNote) {
    pushLog(state, dead.lifeNo, "birth", `🕯️ 轮回结算 · 燃命注记：${sacrificeNote}`);
  }
  // 第 58 批：血脉与传承结算——U-245 延续校验（本世有子嗣
  // 诞生即延续、记入跨世账；未延续只记账不惩罚，Q23 的代
  // 价只落在资格上）、U-036 断绝判定（谱系已开、后人名册
  // 空、本世又无新生子嗣 = 血脉断绝，该谱系作古）、后人寿
  // 终出册（在世世数 spanLives 自出生世起算）；U-030 长嗣
  // 快照（断绝后无长嗣可投）；U-015/U-016 继承人快照（宗
  // 门一路须本世有宗门身份与门下成员、家业一路另须寿终
  // 坐化）；U-106 传人接力（亲传徒弟/门下首徒接棒，三张
  // 快照不打折落进跨世单槽，修为一成不在此列）。全段只读
  // 本世数据与配置表、零随机（后人诞育时的掷定在在世动作
  // 里走只读快照种子），未开谱系时除接力外逐字不变。
  let bloodlineContinued = false;
  let bloodlineNote = "";
  let bloodlineBrokenNote = "";
  {
    const bl = state.bloodline ?? { active: false, broken: false, brokenLife: 0, continuations: 0, descendants: [] };
    state.bloodline = bl;
    const bornThisLife = bloodlineBornInLife(state, dead.lifeNo);
    // 后人寿终出册：在世世数已满的后人于本次结算寿终。
    const span = BLOODLINE.descendant.spanLives;
    const aged = bl.descendants.filter((d) => dead.lifeNo - d.bornLife >= span);
    if (aged.length > 0) {
      bl.descendants = bl.descendants.filter((d) => dead.lifeNo - d.bornLife < span);
      pushLog(state, dead.lifeNo, "birth", `🍂 血脉后人寿终：${aged.map((d) => `第 ${d.generation} 代「${d.name}」`).join("、")}已走完自己的一生，自血脉名册出册——他们这一支的故事，到此为止。`);
    }
    if (bl.active && !bl.broken) {
      if (bornThisLife > 0) {
        bloodlineContinued = true;
        bl.continuations += 1;
        bloodlineNote = `这一世，血脉延续了下来：${bornThisLife} 名子嗣诞生（第 ${(dead.bloodlineGeneration ?? 1) + 1} 代），谱系记下第 ${bl.continuations} 次延续——香火未断，下一世仍可循血脉投胎回自家门庭。`;
        pushLog(state, dead.lifeNo, "birth", `🧬 轮回结算 · 血脉延续：${bloodlineNote}`);
      } else if (bl.descendants.length === 0) {
        bl.broken = true;
        bl.brokenLife = dead.lifeNo;
        bloodlineBrokenNote = `这一世没有子嗣诞生，名册上最后一位后人也已不在人世——血脉断绝（第 ${dead.lifeNo} 世）：这一谱系作古，血脉投胎的资格随之失去（Q23：断了就断了，不另设修为/传承点惩罚、不做出身降档）。来世仍是随机出身；若再与道侣育下子嗣，那是另开的一谱了。`;
        pushLog(state, dead.lifeNo, "birth", `🧬 轮回结算 · 血脉断绝：${bloodlineBrokenNote}`);
      } else {
        bloodlineNote = `这一世没有子嗣诞生——血脉靠名册上的 ${bl.descendants.length} 位后人续着，还没断；可后人总有寿终之日（在世 ${span} 世），再不添新丁，断绝只是迟早。未延续的代价只有一条：哪天名册空了，血脉投胎的资格就没了（不另设数值惩罚）。`;
        pushLog(state, dead.lifeNo, "birth", `🧬 轮回结算 · 血脉未延续：${bloodlineNote}`);
      }
    }
  }
  const bloodlineHeir = (state.bloodline && !state.bloodline.broken) ? bloodlineHeirOf(state) : null;
  const heirCand = heirCandidateOf(dead);
  const sectHeirName = heirCand && (dead.sectRankId || dead.ownSect || (dead.disciples?.length ?? 0) > 0) ? heirCand.name : "";
  const estateHeirName = heirCand && lifeCauseKindOf(dead.deathCause ?? "") === "longevity" ? heirCand.name : "";
  let heirRelayNote = "";
  if (heirCand) {
    const techSnaps = Object.entries(dead.techProgress ?? {})
      .filter(([, v]) => (v?.points ?? 0) > 0)
      .map(([id, v]) => ({ id, points: v.points, mastered: !!v.mastered }))
      .sort((a, b) => b.points - a.points)
      .slice(0, BLOODLINE.relay.maxTechniques);
    const craftSnaps: Record<string, number> = {};
    for (const [k, n] of Object.entries(dead.craftUses ?? {})) if (n > 0) craftSnaps[k] = n;
    const contactSnaps = (dead.relations ?? [])
      .filter((r) => r.kind !== "enemy" && r.bond >= BLOODLINE.relay.contactBondMin)
      .map((r) => ({ npcId: r.npcId, name: r.name, kind: r.kind, bond: r.bond }));
    if (techSnaps.length > 0 || Object.keys(craftSnaps).length > 0 || contactSnaps.length > 0) {
      state.heirRelay = {
        heirName: heirCand.name, fromLife: dead.lifeNo,
        techniques: techSnaps, craftUses: craftSnaps, contacts: contactSnaps,
        claimedTechs: [], craftClaimed: false, contactsClaimed: false,
      };
      const parts: string[] = [];
      if (techSnaps.length > 0) parts.push(`功法 ${techSnaps.length} 门（${techSnaps.map((t) => `《${TECHNIQUES.find((x) => x.id === t.id)?.name ?? t.id}》`).join("、")}）`);
      if (Object.keys(craftSnaps).length > 0) parts.push(`技艺 ${Object.keys(craftSnaps).length} 门的手感`);
      if (contactSnaps.length > 0) parts.push(`人脉 ${contactSnaps.length} 段（情谊 ≥${BLOODLINE.relay.contactBondMin} 的故人）`);
      heirRelayNote = `你陨落之后，${heirCand.source}${heirCand.name}接下了你的衣钵：${parts.join("、")}都由他保管、不断代（快照原样、不打折；修为仍按一成规矩走，不在此列）。下一世寻到他（家族庄园旁的「血脉传承」处），便可逐项承领回来。`;
      pushLog(state, dead.lifeNo, "birth", `🕯️ 轮回结算 · 传人接力：${heirRelayNote}`);
    }
  }
  return {
    grade, legacyEarned, legacyRealmPoints, legacyStagePoints, legacyGradePoints, legacyArtifactBonus,
    legacyArtifactName: legacyArtifactBonus > 0 ? (heldArtifact?.name ?? "") : "",
    pointsEarned, shardPointsEarned, shardsThisLife, relationScore, reunionScore, reviewWeb, sacrificeNote, keepsakeCandidates, keepsakes: [],
    freeTechniqueCandidates, freeTechniqueId: null,
    // U-027/U-049/U-029/U-085：转世身候选、词条池、天赋取舍与
    // 记忆概率随结算快照落盘（选择初始皆为未选/未干预，玩家在
    // 结算期点选后由对应动作改写）。
    rebirthBodies, chosenBodyIdx: null,
    boonChoices, boonTalentId: null,
    scoreTalentChoices, scoreTalentId: null,
    talentKeepIds: null,
    memoryChance: Math.round(outcome.chance * 100),
    chosenOrigin: null, memoryKept: outcome.kept, memoryNote: outcome.note,
    artifactShattered: shattered,
    // U-432：借尸转生可选项——结算生成时把当时持有的凭据快照
    // 进来（凭据本体在 GameState 单槽里跨死亡保留至此）；无凭
    // 据时为 null，客户端整段不显示借尸区（遵 U-613），结算
    // 流程与无此项时逐字一致、绝不因没凭据卡住轮回。corpse-
    // Chosen 初始未选（照常随机出身），玩家点选后才走借尸。
    corpseOption: state.corpseCredential ? { ...state.corpseCredential } : null,
    corpseChosen: false,
    // U-013/U-018：随结算快照下发；轮回落定时由 reincarnate
    // 原样转存进 LifeRecord。
    biography,
    yearbook,
    // U-051/U-065/U-056：入门候选、三选一抉择与遗憾核对结果随
    // 结算快照落盘（选择初始皆为未选/未抉择）。
    entryTechniqueCandidates, entryTechniqueId: null,
    inheritFocus: null,
    regretItems: regretResult.items, regretLegacy: regretResult.legacy, regretShards: regretResult.shards,
    // 第 16 批：U-014 因果快照 / U-038 审判快照 / U-037·U-039 功
    // 德（总量随结算快照落盘，已购机缘与已唤醒秘宝初始为空）。
    causality, judgment, merit, meritFateIds: [], awakenedTreasureIds: [],
    // 第 17 批：U-052 折算入池点数（已并入跨世池、本字段对账）/
    // U-022 掉落快照与空保留名单 / U-057 勾名未选 / U-074 点亮
    // 候选与未勾选。
    survivalGained, dropStock, dropPicks: [], bookChoice: "", bookItemKind: "",
    perkCandidates, perkId: "",
    // 第 18 批：U-019 段位变动快照与礼包传承点 / U-023 中转区
    // 路线初始随缘 / U-058·U-063 候选池塑形说明 / U-026 本次
    // 新解锁清单。
    tianjiFrom, tianjiTo: tianjiAfter.tier, tianjiGiftText, tianjiGiftLegacy,
    transitRouteId: "any", originPathNote, rootPathNote, newUnlockIds,
    // 第 19 批：U-059 清单核对结果（传承点降生入账、轮回点已
    // 入池）/ U-061 轮回书未选购。
    lifeTaskDone, lifeTaskTotal, lifeTaskLegacy, lifeTaskPoints,
    bookBought: false,
    // 第 20 批 U-090：全记忆机会初始未选定（结算期由
    // toggleFullMemory 改写，降生落定时判定未保留才生效）。
    useFullMemory: false,
    // 第 21 批：U-082 望乡台录名快照（录名与反哺已在上方落
    // 账）/ U-088 玉简等级快照（碎简后为 0）/ U-091 劫力保
    // 记忆改判标记（改判已并入上方 memoryKept/memoryNote）。
    bookRecord, jadeAnchorLevel, tribulationMemory,
    // 第 22 批：U-093 词条品质档说明（池子已在上方按档掷
    // 定）/ U-094 残魂附镜快照 / U-096 悟性折损带走量。
    boonTierNote, soulMirror, insightCarry,
    // 第 23 批：U-098 忘情水封印快照 / U-101 知识折算点数
    // （已直入跨世池）/ U-102 底牌等级快照与成长标记 /
    // U-103 载体加成快照 / U-104 三尸抉择初始全斩（未抉
    // 择 = 随轮回散去，结算期由 chooseCorpses 改写）。
    wangqingSeal, knowledgePoints,
    trumpCardLevel: state.trumpCardLevel ?? 0, trumpCardGrew,
    carrierBonus,
    corpses: { good: "cut", evil: "cut", self: "cut" },
    // 第 24 批 U-119：封存修为抉择初始未选（结算期由
    // toggleSealCultivation 改写，降生落定时兑现入封存槽）。
    sealCultivation: false,
    // 第 25 批：U-118 死前金币 / U-108 修为换家底两抉择初始
    // 未选（结算期由 toggleManorStones / toggleManorCult 改
    // 写，降生落定时折建设点入庄园）；U-122 推演成果初始无
    // （结算期由 runSimulation 累积，降生落定时按带回率折
    // 修为入账）。
    manorStones: false,
    manorCult: false,
    simulation: null,
    // 第 26 批：U-125 永久属性池 / U-111 星蕴点的本次折入数
    // （结算生成当刻已并入跨世池，见 buildReincarnation 的
    // 第 26 批段）；U-126 副职传承 / U-127 道经残卷两抉择初
    // 始未选（结算期由 selectCraftInherit / chooseDaoScroll
    // 改写，降生落定时兑现）。
    permGained,
    starGained,
    craftInherit: "",
    daoScrollChoice: "",
    // 第 27 批：U-128 转世形态（结算生成时按死因/本世魔化
    // 定，降生落定兑现）/ U-131 劫力资粮（未耗劫力折作下
    // 世修为的量，降生落定入账）。
    soulForm,
    tribulationSalvage,
    // 第 33 批 U-196：轮回结算群像快照（上方现算）。
    groupPortrait,
    // 第 34 批 U-207：徒弟去向快照（上方现算，跨世接引已
    // 落进 state.apprenticeBond）。
    apprenticeFate,
    // 第 57 批：U-054 重建账快照（次数/档名/加成% 与本次宗
    // 门之殇说明）/ U-055 迁徙路线初始未选 / U-060 气运截
    // 存与兑换初始态 / U-079 死亡间隙新对话与赠礼快照。
    rebuildCount: state.sectRebuilds ?? 0,
    rebuildTierName: rebuildTierNow?.name ?? "",
    rebuildBonusPct: rebuildTierNow?.bonusPct ?? 0,
    sectFallenNote,
    migrationChosen: false,
    fortuneCarried, fortuneSpent: 0,
    fortuneStones: 0, fortuneCult: 0,
    fortunePills: { heal: 0, cult: 0, brk: 0 },
    fortuneOres: {},
    deathGapText: deathGapDialogue?.text ?? "",
    deathGapGiftNote, intervalGiftStones,
    // 第 58 批：继承之路快照（上方现算）——inheritMode 初
    // 始未选（随机出身），结算期由 inheritChoice 改写。
    inheritMode: "",
    bloodlineHeirName: bloodlineHeir?.name ?? "",
    bloodlineHeirGeneration: bloodlineHeir?.generation ?? 0,
    bloodlineContinued, bloodlineNote, bloodlineBrokenNote,
    sectHeirName, estateHeirName, heirRelayNote,
    // 第 59 批 U-556：本世关键状态序列化快照（C-18 清单：
    // 境界/修为、好感表、任务进度、法宝/遗藏、碎片数）——
    // 在结算生成当刻从死者与整档定格，只存 id + 数值 +
    // 名称，不存整段文案；后续打折恢复（修为一成/赎回）
    // 以此为对账载体。
    lifeSnapshot: {
      realmText: realmText(dead, state.settings),
      cultivation: dead.cultivation,
      totalCultivation: dead.totalCultivation,
      relations: dead.relations.map((r) => ({ npcId: r.npcId, name: r.name, kind: r.kind, bond: r.bond })),
      commissionsCompleted: dead.commissions?.completedCount ?? 0,
      timedCompleted: dead.timedEvents?.completedCount ?? 0,
      questsCompleted: dead.quests?.completedCount ?? 0,
      artifactName: dead.artifactName ?? "",
      buriedCount: state.buried.length,
      shards: state.mainline.shards,
    },
  };
}
