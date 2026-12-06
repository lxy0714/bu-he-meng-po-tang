// 轮回修仙跑团 — 游戏动作：在世的修炼/突破/探索/事件抉择/旅行/宗门/
// 遗藏/承世玉/预设路线。从 actions.ts 原样拆分，规则未动。

import { defineAction, z } from "@hatch/space-sdk";
import {
AFFECTION, ATTRITION, CALAMITY_CHAIN, calamityCultivationFor, calamityDcFor, calamityRingById, calamityWatchCultivationFor, COMBAT_ARTS, DAILY_EVENTS, DAOYUN_BEAD, ENEMIES, ERA_EVENTS, GAMBLE_NODES, JADE_PER_LAYER, MINDSETS, SECT_RANKS, SHOP, CRAFT_SKILLS, GRID_CELL_LABELS, RAMPAGE_EVENT_DEF, RESONANCE, RESONANCE_ENCOUNTER_DEFS, CACHE_CLUE_TIER_MAX, CAVE_ENCOUNTERS, CORPSE_REBIRTH, RETROCOGNITION, FORMS, HERITAGE_CONTEST, HUNT_BEASTS, LEGENDS, STRONGHOLDS, WONDERS, SPIRIT_TREASURES, BLUFF_ENCOUNTERS, bluffDcFor, bluffSectBonusFor, bluffSkinById, annualEventById, artifactById, cacheClueAt, cacheClueTierOf, cacheDigDcFor, cacheNoticeChancePct, caveEncounterDcFor, caveSkinById, combatDc, corpseChancePctFor, corpseIdentityById, daoyunSealCapFor, enemyById, exploreTuningFor, forgeCandidatesFor, forgeTierByTier, formEventById, formEventDcFor, gambleNodeById, gridChapterFor, gridFallbackEventById, heritageZoneAt, huntBeastById, huntSpeciesAt, immortalFateById, isRandomExploreEventId, legendById, locById, realmTraitById, mindsetEventById, mindsetEventDcFor, mindsetPoolForLife, mindsetTierForLife, perilChancePctForSteps, perilFightDcFor, perilZoneAt, randomExploreEventById, randomExploreGrantFor, randomExploreModeById, realmUnlockById, relicExploreDcFor, relicSiteAt, relicTreasureLabel, RELIC_SITES, resonanceEventById, secretRealmAt, sectGrantForRank, sectRankById, SECT_ADMISSION, SECT_ARCHIVE, SECT_SHELTER, SECT_ESTATE, admissionForRoot, shopPrice, spiritTreasureById, spiritTreasureDcFor, strongholdDcFor, strongholdSiteAt, techById, techLayerText, travelMonthsTo, treasureById, tribulationFor, wonderById,
CALAMITY_DODGE, CRAFT_LINKS, DEVIATION, dodgeDcFor, dodgeSkinById, FORGE, SWEEP, sweepDcFor, timeCostMonths,
exileDemoteSteps,
REVIVAL_PATHS, daoInsightDcDown,
EXPLORE_FRONTIER, passageNodeById,
CRAFT_GUILD,
CRAFT_DEPTH,
MEMORY_ANCHORS,
type ActionPointKey,
type CraftKind,
type DailyCommissionDef,
type GambleNodeDef,
} from "./data";
import { ATTR_NAME, EVENTS, eventCostBlockReason, formatEffectGains, formatEventCost, loopDcFor, loopMultiplier, scaleEffectForLoop, type Effect, type EventDef, type EventOptionDef } from "./events";
import {
addRelation, advanceActionMonths, advanceExploreDepth, advanceMonths, advanceTravelMonths, travelMonthsFor, advanceYears, activeArtifactFx, applyEffects, applyEventCost, artifactGate, attrOf, bumpCommissions, bumpGroupCount, bumpHallTasks, bumpQuests, bumpTimedEvents, checkDeath, clampLifeCultGain, customArtBonusPctOf, completeDailyCommission, craftBonusFor, craftLevelFor, craftProficiencyOf, craftSynergyCultPct, craftTimeYieldPctOf, craftUsesFor, craftYieldPctOf, accrueTriStrain, scheduleFocusPctOf, triLineYieldPctOf, unlockCultPctOf, openerCultPctOf, tameCultPctOf, noteGrowthPathXp, checkCraftRouteEndpoint, craftRouteCultPctOf, growthPathPctOf, noteDualTrackCultivate, dailyObjectiveText, dailyPendingHere, decayMult, drawEventFromDeck, eventBonusFor, exploreDepthStepsOf, finishRouteStep, forgeGateFor, grantArtifact, lifespanMonthsOf, loadState, maybeAdvanceCraftSignin, maybeGrantStipend, monthsOfYears, noteRelationInteraction, noteSpending, oreCountFor, partnerCultivatePctOf, removeArtifactBonus, socialLegacyCultivatePctOf,
artifactGrantOutcomeText, aspirationSchoolDefOf, ascendAfterBreakthrough, backfireChanceFor, bluffFoeEnemy, breakthroughCheckParams, breakthroughPillBlockReason, bumpExploreCount, cacheClueText, concludeTribulation, dealGridBoard, deductSelfBuriedItem, drawGridEvent, drawRandomExploreEvent, ensureDailyBoard, entryUnlockedFor, eraDcClampModifier, eraKindOf, exploreDepthTierOf, effectiveJadeLayers, fateCheckBonus, fateCultivatePct, fateRestHealPct, schoolRestHealPct, formDefOf, gainTechniqueProficiency, heritageRivalEnemy, huntArtLearned, huntBeastEnemy, huntCultivatePct, huntRestHealPct, immortalFateDefOf, isMajorBreakthroughNext, isNoRoot, locUnlocked, maybeDropArtifact, maybeDropOre, maybeDropTechniquePage, maybeFindSealedEgg, maybeFindLostItem, maybeRestoreWangqing, maybeFindBlueprint, maybeBlueprintResonance, maybeFindDaoScroll, maybeFindRevivalSoil, gainDemonTendency, maybePresentRootLoss, applyRootLoss, manorCultivatePct, cultivationZonesOf, applyCultivationZones, starCultivatePct, permPoolCultivatePct, gainTribulationPower, maybeHiddenDiscovery, maybeOfferDuel, maybeSecretRealmBoss, maybeSecretRealmSlot, notePendingEventBlock, noteSecretRealmPrelude, perilNoteDiscountOf, postureAmbushMult, presentGridEvent, pushLog, realmText, realmsFor, recordTravelDiary, realmTraitCultivatePct, realmTraitDefOf, relicSiteStateOf, resetExploreDepth, resonanceDisorderActive, resonanceStateOf, resolveFight, retroGateUnlocked, rngForNext, rollCheck, saveState, selfBuriedItemCount, selfBuriedItemDef, calamityChainOf, calamityRingOf, settleArtifactGrant, settleBeastTide, settleBluffEncounter, settleCalamityJoin, settleCalamityWatch, settleCaveEncounter, settleCorpseTake, settleDodgeCalamity, settleMindsetEvent, settleRetroTake, settleFormEvent, settleHeritageChoice, settleHeritageContestFight, settleHuntFight, settleLegendWitness, settleRandomExploreGrant, settleRelicProbe, settleSecretRealmBossFight, settleSelfBuriedFight, settleDeathCacheFight, deathCacheItemsText, settleSignInHere, settleSpiritTreasureView, settleStrongholdFound, settleTribulationFight, settleWonderFuse, shuffledEventDeck, spendActionPoints, startRoute, syncArtifactGate, techEffectiveBonusPctOf, threshold, weekKeyOf, wonderCultivatePct, wonderDefOf,
deviationInjured, SAVE_ID,
type Character, type DaoyunBead, type GameState, type PendingEvent, type PendingLoop, type PendingOption, type SelfBuriedTreasure
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";
import { SeededRng, makeSeed, rangeTable, uniformTable, weighted } from "./rng";
import { breakthroughPityModifier, breakthroughPityReduction, daoInsightModifier, formatModifierTrace, pastInsightModifier } from "./dice";
import { BREAKTHROUGH_CHECK, SKILL_CHECKS, ambushDcFor, ambushOptionDcFor, fateTierBump } from "./checks";
import { dispatchEventHooks, executeMacros, macroConditionHolds } from "./narrative";

// 第 61 批 U-551 条件分支：带 ifMacro 的选项按当前叙事变量求值，
// 条件不成立的在本待决事件里不呈现（变量即状态的分支面）。全被
// 过滤光时保留原选项列——条件宏写错也不许把事件卡成死局（宏语
// 法本身已在内容加载期校验，此处只是运行期兜底）。
function visibleEventOptions(state: GameState, c: Character, ev: EventDef): EventOptionDef[] {
  const filtered = ev.options.filter((o) => !o.ifMacro || macroConditionHolds(state, c, o.ifMacro));
  return filtered.length > 0 ? filtered : ev.options;
}

// U-417：境界解锁拦截文案——与客户端锁定态呈现同一口径（明示
// 「X 境解锁」），服务端拦截时记进编年史 hint，不静默失败。
function realmLockHint(state: GameState, entryId: string): string {
  const entry = realmUnlockById(entryId);
  const needName = entry ? (realmsFor(state.settings)[entry.minRealm]?.name ?? "") : "";
  return `尚未解锁：「${entry?.label ?? entryId}」需${needName}境解锁——突破到${needName}境后，此入口自会开放。`;
}

// ---------- 单步行动执行（act 与预设路线共用） ----------

interface CraftCfg { label: string; attr: "might" | "sense" | "fortune" | "body"; dc: number; okText: string; ok: Effect; failText: string; fail: Effect }
// U-563：副职四项检定的属性与难度阈值出自检定配置表（checks.ts 的
// SKILL_CHECKS.craft），本表只留文案与成败效果，数值逐字不变。
const CRAFT_CFG: Record<string, CraftCfg> = {
  alchemy: { label: "开炉炼丹", ...SKILL_CHECKS.craft.alchemy, okText: "丹成九转，药香满室。服下丹药，修为精进。", ok: { cult: 52, stones: 10 }, failText: "火候失控，丹炉炸了膛，药材尽毁。", fail: { hp: -12, stones: -15 } },
  forge: { label: "炼器淬胚", ...SKILL_CHECKS.craft.forge, okText: "三百锤落，剑胚嗡鸣——一件趁手法器卖了好价钱。", ok: { stones: 55, cult: 25 }, failText: "淬火时手一抖，器胚开裂，只卖了废铁价。", fail: { hp: -8, stones: 5 } },
  farm: { label: "灵田劳作", ...SKILL_CHECKS.craft.farm, okText: "灵稻丰收，卖给宗门换了灵石，还留了些灵米自用。", ok: { stones: 45, cult: 15 }, failText: "虫害突至，抢收回来不到三成，勉强交租。", fail: { stones: 8, age: 1 } },
  fish: { label: "灵潭垂钓", ...SKILL_CHECKS.craft.fish, okText: "银鳞灵鱼上钩！食之养神，清明许久。", ok: { cult: 34, karma: 2 }, failText: "枯坐一日，空军而归，只当晒了晒太阳。", fail: { age: 1 } },
};

// ---------- U-378 见好就收：加圈结算 helper ----------

// 一圈结算前后的五种资源快照差 = 这一圈真正落袋的收获（已经过
// applyEffects 的地点衰减与天赋修正，与玩家实际到手逐项一致）。
interface ResourceSnapshot { cult: number; hp: number; mp: number; stones: number; karma: number }
function snapshotResources(c: Character): ResourceSnapshot {
  return { cult: c.cultivation, hp: c.hp, mp: c.mp, stones: c.stones, karma: c.karma };
}
function diffResources(before: ResourceSnapshot, c: Character): Effect {
  const gains: Effect = {};
  const cult = c.cultivation - before.cult; if (cult) gains.cult = cult;
  const hp = c.hp - before.hp; if (hp) gains.hp = hp;
  const mp = c.mp - before.mp; if (mp) gains.mp = mp;
  const stones = c.stones - before.stones; if (stones) gains.stones = stones;
  const karma = c.karma - before.karma; if (karma) gains.karma = karma;
  return gains;
}
function mergeGains(a: Effect, b: Effect): Effect {
  const out: Effect = { ...a };
  for (const k of ["cult", "hp", "mp", "stones", "karma"] as const) {
    const v = b[k];
    if (v) out[k] = (out[k] ?? 0) + v;
  }
  return out;
}
function multText(round: number): string {
  return String(Number(loopMultiplier(round).toFixed(2)));
}
// U-418：纵深回报倍率——只放大正向的灵石/修为（通用探索回报），
// 其余键（气血/灵力/业力与一切负值、代价）原样；倍率 ≤ 1 时原样
// 返回（浅层与无纵深来源的结算逐字不变）。
function scaleDepthReward(eff: Effect, mult: number): Effect {
  if (!(mult > 1)) return eff;
  const out: Effect = { ...eff };
  if (eff.stones && eff.stones > 0) out.stones = Math.floor(eff.stones * mult);
  if (eff.cult && eff.cult > 0) out.cult = Math.floor(eff.cult * mult);
  return out;
}
// U-439：时代回报倍率（遗迹开启）——与纵深倍率同口径：只
// 放大正向的灵石/修为，其余键原样；倍率取配置表 era-
// events.json 的 multiplier（×1.5），该步 floor 取整。只
// 在待决事件带 era 快照（遗迹世牌堆际遇）时于结算点调用。
function scaleEraReward(eff: Effect, mult: number): Effect {
  return scaleDepthReward(eff, mult);
}
// 构建「继续加圈 / 见好就收」抉择待决事件：每圈成功后呈现一次（每圈
// 只给一次抉择），两个选项即抉择本身——继续 = 立刻结算下一圈，收手
// = 按当前累计结算结束（见 chooseOption 的 loop: 分支）。下一圈的
// 难度在选项上明示（与结算时用的放大难度一致）。
function loopDecisionEvent(ev: EventDef, opt: EventOptionDef, loop: PendingLoop, depth?: { tierName: string; rewardMult: number }, era?: { kind: string }): PendingEvent {
  const next = loop.round + 1;
  return {
    id: `loop:${ev.id}`,
    title: `${ev.title} · 已探 ${loop.round} 圈`,
    desc: `这一趟你已探了 ${loop.round} 圈，落袋的收获：${formatEffectGains(loop.gains) || "暂无"}。再往深处加一圈，难度与收益同涨到 ×${multText(next)}；就此收手，已得收获分文不少、全数带走。每一圈，只做这一次抉择。`,
    art: ev.art,
    options: [
      { label: `继续加圈 · 第 ${next} 圈`, hint: `${ATTR_NAME[opt.attr] ?? opt.attr}检定 · 难度与收益 ×${multText(next)}`, attr: opt.attr, dc: loopDcFor(loop.baseDc, next) },
      { label: "见好就收", hint: "就此收手 · 已得收获全部保留", attr: opt.attr, dc: 0 },
    ],
    loop,
    // U-418：纵深快照逐圈携带（加圈结算同走纵深回报倍率）。
    ...(depth ? { depth } : {}),
    // U-439：时代快照逐圈携带（加圈结算同走时代回报倍率与时代钳制）。
    ...(era ? { era } : {}),
  };
}

// 把一张已定的事件摆成待决事件（presentDeckEvent 与 U-390 日常触
// 发共用）：代价/模板标记复制（U-377/U-378/U-379/U-380/U-383）、Q34
// 机缘档位上调与日志都在这一处，与原探索路径逐字一致。
// U-390：可选参数 dailyDef——日常委托触发时据此给待决事件盖 daily
// 标记（chooseOption 办妥时凭它结清日常奖励）并在事件描述前缀委
// 托简报；不传时行为与改前逐字一致。
// U-418：可选参数 fromDepthExplore——只有分叉路线「事件」节点这
// 一条本地点纵深探索路径传 true，摆出时按当前纵深档挂钩（难度
// 上浮 + 回报倍率快照）；经营日常打断与日常委托皆不传。
function presentDrawnEvent(state: GameState, c: Character, ev: EventDef, dailyDef?: DailyCommissionDef, fromDepthExplore = false): void {
  c.recentEvents = [...c.recentEvents, ev.id].slice(-3);
  c.pendingEvent = {
    id: ev.id, title: ev.title, desc: ev.desc, art: ev.art,
    ...(dailyDef ? { daily: { dailyId: dailyDef.id, locationId: dailyDef.locationId } } : {}),
    // U-377 代价模板：带代价的选项把标价复制进待决选项，并按
    // 当前状态算好付不起的原因（客户端据此禁用并明示）；无
    // 代价的选项保持原四字段，形状与此前逐字一致。
    // U-378 见好就收模板：可加圈选项把 loop 标记复制进待决
    // 选项（客户端据此标注），加圈结算在 chooseOption。
    // U-379 三选一抉择模板：trio 标记复制进待决事件（客户端
    // 据此标注），结算仍走 chooseOption 按所选一次性结算。
    // U-380 多解事件模板：dual 标记同样复制进待决事件（客户
    // 端据此标注），结算仍走 chooseOption——两解法各走一次判
    // 定、按所选一次性结算，链路与普通选项无异。
    // U-383 道德分叉模板：moral 标记同样复制进待决事件（客户
    // 端据此标注），结算仍走 chooseOption——两分支各走一次判
    // 定、按所选一次性结算，好感/因果/物资都走既有字段。
    ...(ev.trio ? { trio: true } : {}),
    ...(ev.dual ? { dual: true } : {}),
    ...(ev.moral ? { moral: true } : {}),
    options: visibleEventOptions(state, c, ev).map((o) => {
      // U-582：lineId 按事件定义里的原始序号落定（o 是定义里的
      // 原对象引用，indexOf 精确定位；过滤后的待决序号不作数）。
      const base = { label: o.label, hint: o.hint, attr: o.attr, dc: o.dc, lineId: `ev.${ev.id}.opt${ev.options.indexOf(o)}.label` };
      const withLoop = o.loop ? { ...base, loop: true } : base;
      // 第 61 批 U-551/U-585：叙事宏与副作用钩子随待决选项复制
      // （chooseOption 结算后执行/分发）；无声明的选项不带这两
      // 个字段，形状与此前逐字一致。
      const withNarrative = {
        ...withLoop,
        ...(o.macros ? { macros: o.macros } : {}),
        ...(o.hooks ? { hooks: o.hooks } : {}),
      };
      if (!o.cost) return withNarrative;
      const blocked = eventCostBlockReason(c, o.cost);
      return { ...withNarrative, cost: o.cost, ...(blocked ? { costBlocked: blocked } : {}) };
    }),
  };
  // Q34 补充口径·探索机缘档位：这桩机缘的品阶（以最高选项难度
  // 编码）若高出玩家当前境界，难度按境界差上调，机缘（气运）
  // 可部分抵消（checks.ts 的 FATE_TIER / fateTierBump）。上调
  // 记在待决事件的选项难度里（既有字段），玩家在选项上能看到
  // 基准难度变化；事件本身与奖励不变。
  const fate = fateTierBump(Math.max(0, ...ev.options.map((o) => o.dc)), c.realmIdx, attrOf(c, "fortune"));
  if (fate.gapSteps > 0 && c.pendingEvent) {
    for (const o of c.pendingEvent.options) if (o.dc > 0) o.dc += fate.bump;
    c.pendingEvent.desc += ` ✨ 机缘牵引：此番际遇的档位高出你当前境界约 ${fate.gapSteps} 档——${fate.bump > 0 ? `难度上调 +${fate.bump}，你的气运已抵消其中一部分` : "你的气运正盛，已把境界差带来的难度尽数抵消"}。`;
    pushLog(state, c.lifeNo, "event", `✨ 机缘牵引：「${ev.title}」档位高出当前境界约 ${fate.gapSteps} 档，难度 +${fate.bump}（气运抵消后）。`);
  }
  // U-418 纵深挂钩（仅路线事件节点路径）：当前纵深档非浅层时，
  // 选项难度按配置表 explore-depth.json 上浮——记在待决选项里
  // （与上方机缘档位上调同口径：玩家所见即结算所用，dc 0 的必
  // 成选项不上浮）；回报倍率快照落 depth 字段，结算时放大正向
  // 灵石/修为（见 chooseOption）。浅层时整段不进、逐字不变。
  if (fromDepthExplore && c.pendingEvent) {
    const tier = exploreDepthTierOf(c);
    if (tier.exploreDcBonus > 0 || tier.rewardMult > 1) {
      if (tier.exploreDcBonus > 0) {
        for (const o of c.pendingEvent.options) if (o.dc > 0) o.dc += tier.exploreDcBonus;
        c.pendingEvent.desc += ` 🌊 纵深${tier.name}：此地已连探 ${c.exploreDepth} 步——际遇更险（难度 +${tier.exploreDcBonus}），夺宝回报按 ×${tier.rewardMult} 放大。`;
        pushLog(state, c.lifeNo, "event", `🌊 纵深${tier.name}：「${ev.title}」难度 +${tier.exploreDcBonus}（连探 ${c.exploreDepth} 步），成事回报 ×${tier.rewardMult}。`);
      }
      c.pendingEvent.depth = { tierName: tier.name, rewardMult: tier.rewardMult };
    }
  }
  // U-439 时代挂钩（遗迹开启）：本世是遗迹世时，牌堆际遇
  // 在摆出时盖 era 快照——选项难度按相对差距上调一档
  //（配置表 ruinsExploreDcStep，基准标尺；记在待决选项
  // 里与机缘档位/纵深上调同口径，所见即所用，dc 0 的必
  // 成选项不上调），结算时正向灵石/修为按时代倍率放大、
  // 判定经时代钳制兜底（见 chooseOption）。平世与潮汐世
  // 不进此段，摆事件逐字不变。
  if (eraKindOf(c) === "ruins" && c.pendingEvent) {
    for (const o of c.pendingEvent.options) if (o.dc > 0) o.dc += ERA_EVENTS.ruinsExploreDcStep;
    c.pendingEvent.era = { kind: "ruins" };
    c.pendingEvent.desc += ` 🗿 遗迹开启：这一世古迹接连出世，际遇比平日险上一档（难度 +${ERA_EVENTS.ruinsExploreDcStep}），成事的灵石/修为回报按 ×${ERA_EVENTS.multiplier} 放大。`;
    pushLog(state, c.lifeNo, "event", `🗿 遗迹开启：「${ev.title}」难度 +${ERA_EVENTS.ruinsExploreDcStep}（遗迹守卫与禁制苏醒），成事回报 ×${ERA_EVENTS.multiplier}。`);
  }
  // 第 50 批 U-449：险地手记挂钩——曾在此地陨落过，手记里
  // 的地形与敌手情报让这一世的际遇好过几分：选项难度按手
  // 记条数折算降低（记在待决选项里，与机缘档位/纵深/时代
  // 上调同口径，所见即所用，dc 0 的必成选项不降）；无手记
  // 时整段不进、摆事件逐字不变。死亡成本一字未改，只加信
  // 息保留。
  const perilDiscount = perilNoteDiscountOf(state, c.locationId);
  if (perilDiscount > 0 && c.pendingEvent) {
    for (const o of c.pendingEvent.options) if (o.dc > 0) o.dc = Math.max(1, o.dc - perilDiscount);
    c.pendingEvent.desc += ` 📓 探索手记：你曾在「${locById(c.locationId)?.name ?? c.locationId}」陨落过 ${state.perilNotes?.[c.locationId] ?? 0} 世——手记里的地形与敌手情报还在，这一桩际遇的难度已按手记降低 ${perilDiscount} 点。`;
    pushLog(state, c.lifeNo, "event", `📓 探索手记：「${ev.title}」难度按手记 −${perilDiscount}（往世试错换来的情报）。`);
  }
  // U-390：日常委托触发的事件，描述前缀委托简报（玩家一眼知道这
  // 是今日委托、办妥有何额外兑付）；事件本体与选项一字未动。
  if (dailyDef && c.pendingEvent) {
    c.pendingEvent.desc = `【今日委托 · ${dailyDef.title}】${dailyDef.brief}\n${c.pendingEvent.desc}`;
  }
  pushLog(state, c.lifeNo, "event", `遭遇事件：${ev.title}。`);
  // U-401：若这正是某处秘境的专属前置事件，本世该秘境的隐藏
  // Boss 就此被惊动（此后探索该秘境才可能现身，见 state.ts 的
  // noteSecretRealmPrelude）；普通事件调用时无任何副作用。
  noteSecretRealmPrelude(state, ev.id);
}

// 把一张牌堆事件摆成待决事件：U-381 路线「事件」节点与 U-384 经营
// 日常触发共用。抽牌（U-576 牌堆模型）规则见 state.ts 的
// drawEventFromDeck：主牌堆从堆顶往下取本地点可用的牌、本世不重
// 复；本地点牌先抽完时只在本地点已抽牌里重洗子牌堆、不动主牌
// 堆；整副牌堆可玩牌抽完才整副重洗。旧存档空堆在抽牌时补洗。
function presentDeckEvent(state: GameState, c: Character, fromDepthExplore = false): void {
  const ev = drawEventFromDeck(state, c) ?? EVENTS[0];
  if (!ev) return;
  presentDrawnEvent(state, c, ev, undefined, fromDepthExplore);
}

// U-390 日常委托触发：把委托指定的那桩际遇摆成待决事件。前提是这
// 桩际遇还在本世牌堆里（U-576 本世不重复的口径不变）：在堆里就把
// 它从牌堆摘出、照常摆成待决事件（与 presentDeckEvent 同一构建
// 段）；本世已被别处抽走（或整副牌堆已抽空重洗后仍不在）则本批
// 触发不了，返回 false——委托仍留在本批待办里，不消耗任何东西，
// 下批刷新再换一批。不窥牌、不额外掷骰：牌堆成员检查是确定性的。
function presentDailyEvent(state: GameState, c: Character, def: DailyCommissionDef): boolean {
  const ev = EVENTS.find((e) => e.id === def.eventId);
  if (!ev) return false;
  if (!c.eventDeck) c.eventDeck = [];
  if (c.eventDeck.length === 0) c.eventDeck = shuffledEventDeck(state);
  const idx = c.eventDeck.indexOf(def.eventId);
  if (idx < 0) return false;
  c.eventDeck.splice(idx, 1);
  pushLog(state, c.lifeNo, "daily", `${def.source === "heaven" ? "🌤️" : "🌙"} 今日委托在此触发：「${def.title}」——${def.issuer}托付：${dailyObjectiveText(def)}。不用接取，办妥（任一选项掷骰成功）当场兑付额外奖励；办不成也不罚，下月刷新再换新批。`);
  presentDrawnEvent(state, c, ev, def);
  return true;
}

// ---------- U-384 经营日常随机危机/惊喜事件 ----------

// 经营/休整日常动作（修炼/休整/副职/宗门差事）结算完毕后，按配置表
// DAILY_EVENTS.chancePct 的概率被一桩随机变故打断：事件从现有事件池
// 按既有牌堆口径抽取（presentDeckEvent 与路线「事件」节点共用同一
// 段），摆成待决事件后走既有 chooseOption 结算（Q34 探索 d80、代价/
// 见好就收/三选一/双解法/道德分叉模板标记照旧复制）——本项只新增
// 「经营日常」这一种触发形式，不新编事件、不新编数值。守卫：已陨落、
// 已有待决事件、或分叉路线进行中（路线休息节点也走 doSimpleAction，
// 路线内不另触发，免得两条待决链穿插）时不触发；预设路线连走时
// executeQuickPlan 本就在待决事件出现后停步，语义一致。
function maybeTriggerDailyEvent(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent || c.route) return;
  if (!rngForNext(state, "daily:event").chance(DAILY_EVENTS.chancePct / 100)) return;
  pushLog(state, c.lifeNo, "event", `🏠 经营日常之间，忽生变故——一桩意料之外的事打断了手头的营生，是危机还是惊喜，且看眼前。`);
  presentDeckEvent(state, c);
}

// ---------- U-416 属性共鸣 / 失衡：奇遇呈现与暴走触发 ----------

// 把一桩共鸣奇遇 / 灵力暴走摆成待决事件：构建与 presentDrawn-
// Event 同口径（代价复制 + 付不起原因预先算好），另盖 resonance
// 标记（encounter / rampage），chooseOption 据此走 U-416 口径
// 结算。不走 Q34 机缘档位上调——共鸣与暴走都是角色自身的体内
// 际遇、不分品阶，难度以配置原值为准（玩家在选项上看到多少就
// 是多少）。
function presentResonanceEvent(state: GameState, c: Character, ev: EventDef, kind: "encounter" | "rampage"): void {
  c.recentEvents = [...c.recentEvents, ev.id].slice(-3);
  c.pendingEvent = {
    id: ev.id, title: ev.title, desc: ev.desc, art: ev.art,
    resonance: { kind },
    options: ev.options.map((o) => {
      const base = { label: o.label, hint: o.hint, attr: o.attr, dc: o.dc };
      if (!o.cost) return base;
      const blocked = eventCostBlockReason(c, o.cost);
      return { ...base, cost: o.cost, ...(blocked ? { costBlocked: blocked } : {}) };
    }),
  };
  pushLog(state, c.lifeNo, "event", `遭遇事件：${ev.title}。`);
}

// U-416：灵力失衡期间，每次修炼 / 探索结算后按配置概率
// （rampageChancePct，种子流 resonance:rampage）触发一次「灵力
// 暴走」——摆成待决事件走 chooseOption 的 U-416 专属分支（气血
// 钳制不致死、留紊乱 debuff、绝不触发死亡链）。守卫与经营日常
// 事件同口径：已陨落、已有待决事件、路线进行中或渡劫中都不触
// 发（不与既有待决链穿插）。状态非失衡时不掷骰。返回是否触发。
function maybeTriggerRampage(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent || c.route || c.tribulation) return false;
  if (resonanceStateOf(c).kind !== "imbalance") return false;
  if (!rngForNext(state, "resonance:rampage").chance(RESONANCE.rampageChancePct / 100)) return false;
  pushLog(state, c.lifeNo, "event", `🌀 灵力暴走：四维失衡日久，体内灵力忽然脱缰——这一关只在你自己体内，先了结它再说其他。`);
  presentResonanceEvent(state, c, RAMPAGE_EVENT_DEF, "rampage");
  return true;
}

// U-416：四象共鸣期间，探索按配置概率（resonanceEncounter-
// ChancePct，种子流 resonance:encounter-chance）把本程普通探索
// 替换为共鸣奇遇：从配置表 3 桩专属小事件里按 commonality 加
// 权抽一桩（种子流 resonance:encounter，避开最近 3 个事件、沿
// 用现有避重口径），摆成待决事件走既有 chooseOption 结算链。
// 状态非共鸣时不掷骰。返回是否替换。
function maybePresentResonanceEncounter(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (resonanceStateOf(c).kind !== "resonance") return false;
  if (!rngForNext(state, "resonance:encounter-chance").chance(RESONANCE.resonanceEncounterChancePct / 100)) return false;
  const recent = new Set(c.recentEvents);
  let pool = RESONANCE_ENCOUNTER_DEFS.filter((e) => !recent.has(e.id));
  if (pool.length === 0) pool = [...RESONANCE_ENCOUNTER_DEFS];
  const ev = weighted(rngForNext(state, "resonance:encounter"), pool.map((e) => ({ value: e, commonality: e.commonality })));
  pushLog(state, c.lifeNo, "event", `✨ 四象共鸣：四维调和如一，这一程的际遇被共鸣牵引，化作一桩只属于调和者的奇遇。`);
  presentResonanceEvent(state, c, ev, "encounter");
  return true;
}

// ---------- U-420 高危区域致命探索 ----------

// 在高危地点（配置表 peril-zones.json 名单：万兽山脉/北境雪原/蓬
// 莱洞天/镇魔关/黄泉鬼域）探索时，按配置概率（基础个位数百分比
// + U-418 纵深档小幅上浮，种子流 explore:peril）以一桩「致命际
// 遇」替换本步普通事件——摆成待决事件走既有弹窗与 chooseOption
// 的 U-420 专属分支。红线：绝不无预警即死——正文第一句即明示
// 致命风险与横死后果，选项恒含一个 dc 0 的安全撤退（无损离
// 开）；死亡只发生在玩家明知风险仍选迎战、且 Q34 斗法链判定失
// 败之后。守卫与秘境两支同口径：已陨落、已有待决事件时不掷
// 骰；非高危地点不掷骰（perilZoneAt 无行即返回），其他地点的事
// 件池与概率结构一字不动。触发位置在秘境固定槽/Boss 两支落空
// 之后、密度/路线之前（致命际遇替换的是「普通事件」这一层）。
// 返回是否已摆出致命际遇。
function maybePresentPerilEncounter(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const zone = perilZoneAt(c.locationId);
  if (!zone) return false;
  const steps = exploreDepthStepsOf(c);
  const pct = perilChancePctForSteps(steps);
  if (!rngForNext(state, "explore:peril").chance(pct / 100)) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = perilFightDcFor(zone, c.realmIdx);
  c.pendingEvent = {
    id: `peril:${zone.locationId}`,
    title: `${zone.title} · 致命际遇`,
    art: zone.art,
    desc: `⚠ 致命风险：${locName}凶名在外，今日这凶险落到了你头上——「${zone.foeName}」拦住了去路，杀机毕露。迎战它：胜了，自有夺宝之获；败了，你将当场横死于此（横死结算轮回：按横死口径，记忆保留基础为 0%）。现在抽身撤退，还来得及——全身而退，分毫无损。此事生死攸关，想清楚再选。`,
    peril: { locationId: zone.locationId },
    options: [
      { label: `迎战${zone.foeName}`, hint: "战力检定 · 胜则夺宝，败则横死当场", attr: "might", dc },
      { label: "抽身撤退", hint: "全身而退 · 无损离开，不掷骰", attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `☠ 致命际遇：「${zone.title}」——${zone.foeName}现身于${locName}（触发概率 ${pct}%：高危基础 + 纵深 ${steps} 步）。迎战败则横死，撤退无损——生死在一念之间。`);
  return true;
}

// ---------- U-428 险地传承争夺 ----------

// 在高危五区（配置表 heritage-contest.json 的 zones，与 U-420
// peril-zones.json 名单逐一对齐）探索时，元婴解锁后按配置低
// 概率（chancePct，种子流 explore:heritage）以一桩「传承争
// 夺」替换本步普通事件——摆成待决事件走既有弹窗与 choose-
// Option 的 U-428 专属分支。守卫三道，任一不合不掷骰：
// - 境界门槛（U-417 解锁表 peril_heritage，元婴）：未达元婴
//   不呈现、连骰都不掷（entryUnlockedFor），服务端同口径；
// - 本世状态（heritageState）：仅 ""（尚未应战）时可呈现——
//   应战即置 contested，此后 won/lost/contested 任一状态本
//   世不再呈现（每世只出现一次的计数在「应战」而非「呈
//   现」：呈现不计次、退避不 consuming，见 chooseOption）；
// - 位置与存续：非争夺区不掷骰（heritageZoneAt 无行即返
//   回）、已陨落/已有待决事件时不掷骰（与秘境两支同口径）。
// 触发位置在秘境两支与致命际遇落空之后、赌博节点之前（替换
// 的是「普通事件」这一层）。返回是否已摆出争夺。
function maybePresentHeritageContest(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (!entryUnlockedFor(c, "peril_heritage")) return false;
  if ((c.heritageState ?? "") !== "") return false;
  const zone = heritageZoneAt(c.locationId);
  if (!zone) return false;
  if (!rngForNext(state, "explore:heritage").chance(HERITAGE_CONTEST.chancePct / 100)) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const tech = techById(HERITAGE_CONTEST.techniqueId);
  const artifact = artifactById(HERITAGE_CONTEST.artifactId);
  const enemy = heritageRivalEnemy(state, zone);
  c.pendingEvent = {
    id: `heritage:${zone.locationId}`,
    title: "险地传承争夺",
    art: zone.art,
    desc: `传承出世的灵光冲霄而起——「${locName}」深处，一份天阶传承现世了：功法「${tech?.name ?? "九秘"}」与帝兵「${artifact?.name ?? "帝兵"}」，只认一个主人。${zone.intro}\n【争夺规矩】此事每世只现一次，但「呈现」不算数：退避离开，不掷骰、无损、不计次，争夺还会在此地等你；一旦迎战，就计入这一次——与${zone.rivalName}走一场斗法（Q34 斗法链，强度按你当前境界标定、略高于同档寻常敌手）：胜了，九秘与帝兵二选一归你；败了，传承被对方夺走，本世不再出现（只记一条因果，不额外重罚；这一战点到为止——败北伤势钳制不致死，气血最低留 1 点）。想清楚再选。`,
    heritage: { locationId: zone.locationId, rivalName: zone.rivalName },
    options: [
      { label: `迎战${zone.rivalName}`, hint: "斗法检定 · 应战即计入本世这一次：胜则二选一夺传承，败则传承被夺走、本世不再出现（败北不致死，气血最低留 1 点）", attr: "might", dc: combatDc(enemy) },
      { label: "退避离开", hint: "不掷骰 · 无损离开、不计次，争夺留在原地，下次探索还可能再现", attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `⚔️ 传承争夺：「${locName}」有天阶传承现世——${zone.rivalName}同时赶到（呈现概率 ${HERITAGE_CONTEST.chancePct}%）。呈现不计次、退避无损；应战即计入本世这一次：胜者二选一夺传承，败者空手而归。`);
  return true;
}

// ---------- U-430 猎杀夺宝 ----------

// 在太古遗种的出没地（配置表 hunt-beasts.json 的 locationIds，
// 皆为 U-420 高危五区）探索时，元婴解锁后按配置低概率
// （chancePct，种子流 explore:hunt）以一桩「猎杀」替换本步
// 普通事件——摆成待决事件走既有弹窗与 chooseOption 的
// U-430 专属分支。守卫三道，任一不合不掷骰：
// - 境界门槛（U-417 解锁表 hunt_treasure，元婴，与 U-428 同
//   档）：未达元婴不呈现、连骰都不掷（entryUnlockedFor），
//   服务端同口径拦截，无占位呈现（U-613）；
// - 位置与存续：本地点无遗种出没不掷骰（huntSpeciesAt 空表
//   即返回）、已陨落/已有待决事件时不掷骰（与秘境两支同口
//   径）；
// - 可重复呈现：没有「每世一次」闸门——猎杀过、学过宝术都
//   还能再现；只是抽种时已学宝术的遗种权重降为配置的
//   learnedWeightPct（种子流 explore:hunt-pick 加权抽一）。
// 触发位置在秘境两支、致命际遇与传承争夺落空之后、赌博节点
// 之前（替换的是「普通事件」这一层）。呈现不计次：待决里恒
// 有「退避离开」（不掷骰、无损、不计次）。返回是否已摆出
// 猎杀。
function maybePresentHunt(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (!entryUnlockedFor(c, "hunt_treasure")) return false;
  const here = huntSpeciesAt(c.locationId);
  if (here.length === 0) return false;
  if (!rngForNext(state, "explore:hunt").chance(HUNT_BEASTS.chancePct / 100)) return false;
  const species = weighted(rngForNext(state, "explore:hunt-pick"), here.map((s) => ({ value: s, commonality: huntArtLearned(c, s.id) ? HUNT_BEASTS.learnedWeightPct : 100 })));
  if (!species) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const enemy = huntBeastEnemy(state, species);
  const learned = huntArtLearned(c, species.id);
  c.pendingEvent = {
    id: `hunt:${species.id}`,
    title: `猎杀夺宝 · ${species.name}`,
    art: species.art,
    desc: `${species.intro}\n【猎杀规矩】太古遗种的宝骨是天生的法宝胚子，更藏着一门宝术——猎杀它：胜了，宝骨归你入行囊${learned ? `（「${species.boneName}」，你已猎得过）` : `（「${species.boneName}」）`}${learned ? `；它的宝术「${species.baoshu.name}」你已经学会（同种宝术只学一次），这一场只夺宝骨` : `，并就着骨纹学得它的宝术「${species.baoshu.name}」（${species.baoshu.effectText}，本世被动、角色页可见）`}。猎杀与传承争夺不同：它不争现成的传承，夺的是遗种自己的能力；也可重复来猎，不是一世一次。迎战走一场斗法（Q34 斗法链，遗种强度按你当前境界标定）：这一战是你主动挑的——败了按斗法口径受伤，但点到为止、不致死（气血最低留 1 点），养好伤还能再来。胜得的宝术若是斗法向的，自下一场斗法起就强化你的判定——以战养战，越猎越强。拿不定主意，先退避：不掷骰、无损、不计次，遗种还在此地出没。`,
    hunt: { speciesId: species.id, locationId: c.locationId },
    options: [
      { label: `猎杀${species.name}`, hint: `斗法检定 · 胜则夺「${species.boneName}」入行囊${learned ? "（宝术已学会，只得宝骨）" : `并学得宝术「${species.baoshu.name}」（${species.baoshu.effectText}）`}，败则受伤不致死（气血最低留 1 点）`, attr: "might", dc: combatDc(enemy) },
      { label: "退避离开", hint: "不掷骰 · 无损离开、不计次，遗种还在此地出没，下次探索还可能再遇", attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🦴 猎杀夺宝：「${locName}」有太古遗种「${species.name}」现身（呈现概率 ${HUNT_BEASTS.chancePct}%）——迎战夺宝骨${learned ? "（宝术已学会，只得宝骨）" : `、学宝术「${species.baoshu.name}」`}，退避不计次；败北受伤不致死。`);
  return true;
}

// ---------- U-421 高风险探索节点（献祭/赌博式抉择） ----------

// 摆注难度（摆注当刻算定、记进待决选项 dc，玩家所见即结算所
// 用）：winDcBase + 当刻基准修正（机缘 + 承世玉 + 探索仙命加
// 成，与 rollCheck 的 bonusBaseline 同构成）——Q34 相对差距原
// 则下赌局门槛随玩家气运同步缩放，基准胜率恒为 (151 − winDc-
// Base)/150 ≈ 45.3%，气运再高也刷不出正期望（期望验算与加载
// 自检在 content.ts 的 GAMBLE_NODES 注释/自检段）。
function gambleDcFor(c: Character): number {
  // 第 24 批 U-105：器具取低——赌博节点判定的承世玉加成同走
  // effectiveJadeLayers（与 rollCheck 同源，不另开一套口径）。
  return GAMBLE_NODES.winDcBase + attrOf(c, "fortune") + effectiveJadeLayers(c) * JADE_PER_LAYER + fateCheckBonus(c, "explore");
}

// 探索时按配置概率（chancePct，种子流 explore:gamble）以一处高
// 风险节点替换本步普通事件——摆成待决事件走既有弹窗与 choose-
// Option 的 U-421 专属分支（两段：先选抵押类型、再选注额档位）。
// 防刷闸门：本世呈现计数（gambleCount，呈现即 +1、离开也算）
// 达到 maxPerLife 后本世不再掷此骰。守卫与致命际遇同口径：已
// 陨落、已有待决事件时不掷骰。触发位置在秘境两支与致命际遇落
// 空之后、密度/路线之前（替换的是「普通事件」这一层）。节点皮
// 从配置表三种里等权抽一（种子流 explore:gamble-node）。返回
// 是否已摆出节点。
function maybePresentGambleNode(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if ((c.gambleCount ?? 0) >= GAMBLE_NODES.maxPerLife) return false;
  if (!rngForNext(state, "explore:gamble").chance(GAMBLE_NODES.chancePct / 100)) return false;
  const node = weighted(rngForNext(state, "explore:gamble-node"), GAMBLE_NODES.nodes.map((n) => ({ value: n, commonality: 1 })));
  if (!node) return false;
  c.gambleCount = (c.gambleCount ?? 0) + 1;
  const maxPct = GAMBLE_NODES.stakePcts[GAMBLE_NODES.stakePcts.length - 1] ?? 50;
  c.pendingEvent = {
    id: `gamble:${node.id}`,
    title: `${node.title} · 高风险节点`,
    art: node.art,
    desc: `${node.desc}\n【押注规矩】先选押什么（气血或灵石），再选押几成——当前量的一成 / 两成半 / 五成（${maxPct}%），五成即上限，绝不让你一次赌光。一次判定定输赢：赢面约四成半，赢了按注 ×${GAMBLE_NODES.winRewardMult} 赢回（押气血赢修为、押灵石赢灵石），输了注当场扣去——押气血输了也至少留 1 点气血，赌命不真死。不赌，转身离开，分毫无损。此等节点一世至多遇 ${GAMBLE_NODES.maxPerLife} 次（这是第 ${c.gambleCount} 次）。`,
    gamble: { nodeId: node.id },
    options: [
      { label: "以气血为注", hint: "押当前气血的一部分 · 赢了换修为，输了折损气血（至少留 1 点，不致死）", attr: "fortune", dc: 0 },
      { label: "以灵石为注", hint: "押当前灵石的一部分 · 赢了按注赢回灵石，输了注金归庄", attr: "fortune", dc: 0 },
      { label: "转身离开", hint: "不赌 · 无损离开，不掷骰", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🎲 高风险节点：「${node.title}」——此处认注：押气血或灵石、至多押当前量的一半，一次判定定输赢（本世第 ${c.gambleCount}/${GAMBLE_NODES.maxPerLife} 次呈现）。不赌可无损离开。`);
  return true;
}

// U-421 第二段：玩家选定抵押类型后，把「选注」待决事件摆出——
// 三档注额按呈现当刻的当前量（气血 = 当前气血、灵石 = 当前灵
// 石）以配置档位算定（floor(当前量 × 档位%)，与选项同序存进
// gamble.stakes，结算以此为准并按当前量复核上限）；注额凑不
// 齐 1 的档位按 U-377 同口径标 costBlocked 禁用并明示原因。
// 三档共用同一摆注难度（gambleDcFor），赢注预览 = 注 × 倍率。
function presentGambleStakeChoice(state: GameState, c: Character, node: GambleNodeDef, kind: "hp" | "stones"): void {
  const current = kind === "hp" ? c.hp : c.stones;
  const kindLabel = kind === "hp" ? "气血" : "灵石";
  const rewardLabel = kind === "hp" ? "修为" : "灵石";
  const dc = gambleDcFor(c);
  const stakes = GAMBLE_NODES.stakePcts.map((pct) => Math.floor((current * pct) / 100));
  c.pendingEvent = {
    id: `gamble-stake:${node.id}`,
    title: `${node.title} · 选注`,
    art: node.art,
    desc: `你决定以${kindLabel}为注（现有${kindLabel} ${current}）。选一档押下去：一掷定输赢——赢面约四成半，赢了得注 ×${GAMBLE_NODES.winRewardMult} 的${rewardLabel}，输了这注当场扣去${kind === "hp" ? "（气血至少留 1 点，不会赌死）" : ""}。注额按你此刻的${kindLabel}算定，押定离手；拿不定主意，仍可转身离开，无损。`,
    gamble: { nodeId: node.id, stakeKind: kind, stakes },
    options: [
      ...GAMBLE_NODES.stakePcts.map((pct, i) => {
        const stake = stakes[i] ?? 0;
        const reward = Math.round(stake * GAMBLE_NODES.winRewardMult);
        const blocked = stake < 1 ? `${kindLabel}不足：你现有${kindLabel} ${current}，这一档（当前量的 ${pct}%）凑不出一注` : undefined;
        return {
          label: `押 ${pct}% ${kindLabel} · 注 ${stake}`,
          hint: `赢得 ${rewardLabel} ${reward} · 输则失去这注 ${stake} ${kindLabel}`,
          attr: "fortune", dc,
          ...(blocked ? { costBlocked: blocked } : {}),
        };
      }),
      { label: "还是算了，转身离开", hint: "不下注 · 无损离开，不掷骰", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🎲 「${node.title}」选注：你以${kindLabel}为注（现有 ${current}），三档注额 ${stakes.join(" / ")} 已按当前量算定——押哪一档，或就此离开？`);
}

// ---------- U-425 遗府探秘（固定地点事件） ----------

// 在遗府地点（配置表 relic-sites.json 名单：古刹 / 听涛洞府 /
// 沉沙古城）探索时，本世未探过的遗府按配置概率（chancePct，种
// 子流 explore:relic）呈现为「遗府探秘」待决事件——摆成待决事
// 件走既有弹窗与 chooseOption 的 U-425 专属分支。守卫与致命际
// 遇/赌博节点同口径：已陨落、已有待决事件时不掷骰；非遗府地
// 点不掷骰（relicSiteAt 无行即返回）；已探过的遗府（成败均算）
// 本世不再掷骰、不再呈现。呈现本身不计次：待决里恒有「暂且退
// 去」（不掷骰、不计次），判定掷出才封府（见 settleRelic-
// Probe）。触发位置在秘境两支、致命际遇与赌博节点落空之后、
// 密度/路线之前（替换的是「普通事件」这一层）。返回是否已摆
// 出遗府探秘。
function maybePresentRelicSite(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const def = relicSiteAt(c.locationId);
  if (!def) return false;
  if (relicSiteStateOf(c, def.locationId).probed) return false;
  if (!rngForNext(state, "explore:relic").chance(RELIC_SITES.chancePct / 100)) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = relicExploreDcFor(def, c.realmIdx);
  c.pendingEvent = {
    id: `relic:${def.locationId}`,
    title: `遗府探秘 · ${def.title}`,
    art: def.art,
    desc: `${def.desc}\n【探秘规矩】此府每世只开一次：深入探秘要过一次机缘判定（探索判定）——判定掷出即算探过（成败均计次），本世这处遗府就此封府、不再呈现，轮回之后重开。判定成功得奖：胜势够高（高档）得${def.predecessor}的功法传承（${def.techGrade}阶，保底学会一门未学功法）；胜势未及高档（低档）得仙缘珍宝（${relicTreasureLabel(def)}）。判定失败无奖，只留一段叙事。拿不定主意，可暂且退去——不掷骰、不计次，遗府还会在此地等你。`,
    relic: { locationId: def.locationId },
    options: [
      { label: "深入探秘", hint: `机缘检定 · 成功得传承（高档）或珍宝（低档），失败无奖；掷出即算本世探过`, attr: "fortune", dc },
      { label: "暂且退去", hint: "不掷骰 · 不计次，遗府留在原地，下次探索还可能再现", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🏯 遗府探秘：「${locName}」的「${def.title}」现世——${def.predecessor}轮回转世时遗落的仙缘所在（呈现概率 ${RELIC_SITES.chancePct}%）。此府每世只开一次：探或不探，想清楚再选。`);
  return true;
}

// ---------- U-426 前人洞府奇遇（全图随机奇遇） ----------

// 在任意地点探索时按配置低概率（chancePct，种子流 explore:
// cave）呈现一桩前人洞府奇遇——摆成待决事件走既有弹窗与
// chooseOption 的 U-426 专属分支。守卫与赌博节点/遗府探秘同
// 口径：已陨落、已有待决事件时不掷骰。防刷闸门：本世得因果
// 计数（caveKarmaCount，成功记因果才 +1）达到配置上限后本
// 世不再掷骰、不再呈现（取「不再呈现」口径，不降级为只给遗
// 物）。触发位置在秘境两支、致命际遇、赌博节点与遗府探秘落
// 空之后、密度/路线之前（替换的是「普通事件」这一层）——与
// U-425 在其地点互不占用呈现位：遗府掷中则遗府先行，落空才
// 轮到奇遇掷骰。洞府皮从配置表三种里等权抽一（种子流
// explore:cave-skin）。呈现不计数：待决里恒有「绕道而行」
// （不掷骰、无得失），判定失败也不计数（见 settleCave-
// Encounter）。返回是否已摆出奇遇。
function maybePresentCaveEncounter(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if ((c.caveKarmaCount ?? 0) >= CAVE_ENCOUNTERS.maxKarmaPerLife) return false;
  if (!rngForNext(state, "explore:cave").chance(CAVE_ENCOUNTERS.chancePct / 100)) return false;
  const skin = weighted(rngForNext(state, "explore:cave-skin"), CAVE_ENCOUNTERS.skins.map((s) => ({ value: s, commonality: 1 })));
  if (!skin) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = caveEncounterDcFor(skin, c.realmIdx);
  c.pendingEvent = {
    id: `cave:${skin.id}`,
    title: `洞府奇遇 · ${skin.title}`,
    art: skin.art,
    desc: `${skin.desc}\n【奇遇规矩】有缘者得之：伸手取物要过一次机缘判定（探索判定）——成功，得${skin.predecessor}的遗物一件（法宝 / 稀有丹药 / 材料，皆是前人留下的真东西），但取了遗物，也要承一条「前人因果」：与${skin.predecessor}之间结下一段恩、债或仇，记入因果清单（跨世不清零），业力后果按既有因果规则落账。失败则无奖无因果，只留一段叙事，奇遇还会再现。此等因果一世至多结 ${CAVE_ENCOUNTERS.maxKarmaPerLife} 条（本世已结 ${c.caveKarmaCount ?? 0} 条），结满之后，洞府奇遇本世不再现身。拿不定主意，可绕道而行——不掷骰、无得失。`,
    cave: { skinId: skin.id },
    options: [
      { label: "伸手取物", hint: `机缘检定 · 成功得${skin.predecessor}的遗物，并记一条前人因果（恩/债/仇）；失败无奖无因果`, attr: "fortune", dc },
      { label: "绕道而行", hint: "不掷骰 · 无得失，洞府留在原地，下次探索还可能再遇", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🕳️ 洞府奇遇：「${locName}」现出一处「${skin.title}」——${skin.predecessor}遗下的洞府（呈现概率 ${CAVE_ENCOUNTERS.chancePct}%）。有缘者得之，得之则因果随行：取，还是不取？`);
  return true;
}

// ---------- U-427 非人形态专属事件（形态际遇） ----------

// 非人世在任意地点探索时，按配置概率（eventChancePct，种子流
// explore:form）自当前形态的专属事件子池抽一桩呈现为「形态际
// 遇」待决事件——摆成待决事件走既有弹窗与 chooseOption 的
// U-427 专属分支。守卫第一条即形态：人形世（formDefOf 为
// null）直接返回、连骰都不掷——人形世永不触发形态专属事件，
// 流程逐字不变；非人世也只抽本形态的池（形态不对、事件不
// 至）。触发位置在秘境两支、致命际遇、赌博节点、遗府探秘与
// 洞府奇遇落空之后、密度/路线之前（替换的是「普通事件」这一
// 层，与前五者同一呈现位、互不占用）。事件自本形态池等权抽
// 一（种子流 explore:form-event），可重复遇（形态际遇是该世
// 的日常，不设次数上限）。呈现不结算：待决里恒有「转身离
// 开」（不掷骰、无得失）。返回是否已摆出际遇。
function maybePresentFormEvent(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const form = formDefOf(c);
  if (!form) return false;
  if (!rngForNext(state, "explore:form").chance(FORMS.eventChancePct / 100)) return false;
  const event = weighted(rngForNext(state, "explore:form-event"), form.events.map((e) => ({ value: e, commonality: 1 })));
  if (!event) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = formEventDcFor(event, c.realmIdx);
  const gains = formatEffectGains(event.reward);
  c.pendingEvent = {
    id: `form:${event.id}`,
    title: `形态际遇 · ${event.title}`,
    art: event.art,
    desc: `${event.desc}\n【形态际遇】这一桩，只属于托生为「${form.name}」的这一世——人形之身，一辈子也遇不上。行事要过一次检定（${ATTR_NAME[event.attr]}检定 · 探索判定）：成了，得${gains}；不成也无惩无罚，只当缘分未到。拿不定主意，可转身离开——不掷骰、无得失。`,
    form: { formId: form.id, eventId: event.id },
    options: [
      { label: event.actLabel, hint: `${ATTR_NAME[event.attr]}检定 · 成功得${gains}，失败无奖无惩`, attr: event.attr, dc },
      { label: "转身离开", hint: "不掷骰 · 无得失，际遇留在原地，下次探索还可能再遇", attr: event.attr, dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🐾 形态际遇：「${locName}」遇「${event.title}」——只属于${form.name}这一世的际遇（呈现概率 ${FORMS.eventChancePct}%）。人形之身，遇不上这一桩。`);
  return true;
}

// ---------- U-429 奇物改命（探索偶得奇物） ----------

// 在任意地点探索时按配置低概率（chancePct，种子流 explore:
// wonder）呈现一桩「奇物现世」待决事件——摆成待决事件走既
// 有弹窗与 chooseOption 的 U-429 专属分支。守卫第一条即本
// 世体质：已融入奇物（wonderId 非空）直接返回、连骰都不
// 掷——每世限融一件，融入后本世不再呈现；未融入时未掷中
// 也不进此支，流程逐字不变。触发位置在秘境两支、致命际
// 遇、传承争夺、赌博节点、遗府探秘、洞府奇遇与形态际遇落
// 空之后、密度/路线之前（替换的是「普通事件」这一层，与
// 前七者同一呈现位、互不占用）。奇物自池中三件等权抽一
// （种子流 explore:wonder-pick），机制同档、风味不同。呈
// 现不结算：待决里恒有「任它消散」（不掷骰、无得失、不计
// ——奇物消散，本世仍可再遇）；「融入体内」无判定无代价、
// 选定即落定（见 settleWonderFuse）。返回是否已摆出奇物
// 现世。
function maybePresentWonder(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (c.wonderId) return false;
  if (!rngForNext(state, "explore:wonder").chance(WONDERS.chancePct / 100)) return false;
  const item = weighted(rngForNext(state, "explore:wonder-pick"), WONDERS.items.map((w) => ({ value: w, commonality: 1 })));
  if (!item) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  c.pendingEvent = {
    id: `wonder:${item.id}`,
    title: `奇物现世 · ${item.name}`,
    art: item.art,
    desc: `${item.desc}\n【奇物改命】此物万年难遇，只认一主：融入体内，即改体质——${item.fuseText}融入之后，本世修炼收益 +${WONDERS.cultivateBonusPct}%，与体质同寿、不可取出；一世只可融入一件，融入之后，奇物现世本世不再来。改命不改根：它不动你的灵根分毫——纵是废灵根、无灵根之身，奇物入体，修炼一样快上这一档，此谓改命。拿不定主意，可任它消散：不掷骰、无得失、不算数，它散回天地，本世仍可能再遇。`,
    wonder: { wonderId: item.id },
    options: [
      { label: "融入体内", hint: `不掷骰 · 融入即落定：体质变为「${item.constitution}」，本世修炼收益 +${WONDERS.cultivateBonusPct}%（常驻、不可取出，每世限一件）`, attr: "fortune", dc: 0 },
      { label: "任它消散", hint: "不掷骰 · 无得失、不计，奇物消散，本世仍可能再遇", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `✨ 奇物现世：「${locName}」有奇物「${item.name}」现世（呈现概率 ${WONDERS.chancePct}%）——融入改命，或任它消散？`);
  return true;
}

// ---------- U-442 观摩灵宝（探索观摩先天灵宝） ----------

// 在任意地点探索时按配置低概率（chancePct，种子流 explore:
// spirit）呈现一桩「灵宝现世」待决事件——摆成待决事件走既
// 有弹窗与 chooseOption 的 U-442 专属分支。守卫第一条即本
// 世观摩清单：四件灵宝皆已观摩（spiritViewed 覆盖全池）直
// 接返回、连骰都不掷——每件每世只可观摩一次；未观摩子池
// 非空时未掷中也不进此支，流程逐字不变。触发位置在秘境两
// 支、致命际遇、传承争夺、猎杀、赌博节点、遗府探秘、洞府
// 奇遇、形态际遇与奇物现世落空之后、密度/路线之前（替换
// 的是「普通事件」这一层，与前八者同一呈现位、互不占用；
// 用户定案排在奇物之后）。灵宝自本世未观摩子池等权抽一
// （种子流 explore:spirit-pick）。不设境界门槛、不新增地
// 图地点（文案只写灵宝陈列地）。呈现不结算：待决里恒有
// 「转身离开」（不掷骰、无得失、不计——灵宝还在陈列地，
// 本世仍可再遇）；「凝神观摩」走一次探索判定、掷出即计
// 次（见 settleSpiritTreasureView）。返回是否已摆出灵宝
// 现世。
function maybePresentSpiritTreasure(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const viewed = new Set(c.spiritViewed ?? []);
  const pool = SPIRIT_TREASURES.items.filter((t) => !viewed.has(t.id));
  if (pool.length === 0) return false;
  if (!rngForNext(state, "explore:spirit").chance(SPIRIT_TREASURES.chancePct / 100)) return false;
  const item = weighted(rngForNext(state, "explore:spirit-pick"), pool.map((t) => ({ value: t, commonality: 1 })));
  if (!item) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = spiritTreasureDcFor(item, c.realmIdx);
  c.pendingEvent = {
    id: `spirit:${item.id}`,
    title: `灵宝现世 · ${item.name}`,
    art: item.art,
    desc: `${item.desc}\n【观摩灵宝】此等先天灵宝，只可观摩、不可带走——天地陈列于此，看的是缘分与悟性。凝神观摩，要过一次检定（机缘检定 · 探索判定）：成了，心有所悟——你已学的功法里随机一门精进一层（都修满了，顿悟便折作一笔修为 +${SPIRIT_TREASURES.fallbackCultivation}）；不成也无惩罚，只记一段观摩的经历。只是灵宝认这一眼：无论成败，这件灵宝这一世只现这一次（本世已观摩 ${viewed.size}/${SPIRIT_TREASURES.items.length} 件）。拿不定主意，可转身离开——不掷骰、不计，它还会再现。`,
    spirit: { treasureId: item.id },
    options: [
      { label: "凝神观摩", hint: `机缘检定 · 成功顿悟：已学功法随机一门 +1 层（全满层折作修为 +${SPIRIT_TREASURES.fallbackCultivation}），失败无奖无惩；无论成败，这件灵宝本世只现这一次`, attr: "fortune", dc },
      { label: "转身离开", hint: "不掷骰 · 无得失、不计，灵宝还在陈列地，本世仍可能再遇", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🔮 灵宝现世：「${locName}」左近的灵宝陈列地有先天灵宝「${item.name}」现世（呈现概率 ${SPIRIT_TREASURES.chancePct}%）——凝神观摩搏一次顿悟，还是转身离开？`);
  return true;
}

// ---------- U-440 量劫临世（量劫链当环事件） ----------

// 在任意地点探索时按配置概率（chancePct 6%，种子流
// explore:calamity）呈现一桩「量劫临世」待决事件——摆成
// 待决事件走既有弹窗与 chooseOption 的 U-440 专属分支。
// 守卫第一条即本世当环结算状态：已结算（参与/旁观）直接
// 返回、连骰都不掷——每世最多呈现一次；本世所处环由跨
// 世链进度（calamityChainOf）决定，不抽环、不掷环。触
// 发位置在秘境两支、致命际遇、传承争夺、猎杀、赌博节
// 点、遗府探秘、洞府奇遇、形态际遇、奇物现世与观摩灵宝
// 落空之后、密度/路线之前（替换的是「普通事件」这一
// 层，与诸邻居同一呈现位、互不占用；不改任何邻居的概
// 率与次序）。呈现本身不消耗月份/行动点/资源（探索动作
// 自身的耗时是探索本体的口径、与邻居一致）。弹窗二选
// 固定：参与量劫（走一次探索判定，难度摆出时已按环档
// 位与玩家境界的相对差距算定）/ 旁观其变（无判定无风
// 险、修为减半）。返回是否已摆出量劫临世。
function maybePresentCalamityChain(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const chain = calamityChainOf(state);
  if (chain.settled !== "") return false;
  if (!rngForNext(state, "explore:calamity").chance(CALAMITY_CHAIN.chancePct / 100)) return false;
  const ring = calamityRingOf(state);
  const dc = calamityDcFor(ring, c.realmIdx);
  const cult = calamityCultivationFor(c.realmIdx);
  const watchCult = calamityWatchCultivationFor(c.realmIdx);
  c.pendingEvent = {
    id: `calamity:${ring.id}`,
    title: `量劫临世 · ${ring.name}`,
    art: ring.art,
    desc: `${ring.desc}\n【量劫临世】这是第 ${chain.cycle} 个量劫周期的第 ${chain.ringIndex + 1} 环——四环（龙汉初劫 → 巫妖量劫 → 封神之战 → 西游量劫）一轮一轮地转，你这一世正撞上「${ring.name}」。投身劫中，要过一次检定（机缘检定 · 探索判定）：成了，传承点 +${CALAMITY_CHAIN.joinLegacyPoints}、修为 +${cult}；败了也只是气血折损，量劫伤人不取命。站在岸边旁观，则无判定、无风险，看完整场劫数，得修为 +${watchCult}（参与得成的一半），没有传承点。这一世，量劫只临这一次：选定即是这一环的结局；就算这一世始终没撞上它，轮回时这一环也会照样走完，记作「未亲历」。`,
    calamity: { ringId: ring.id },
    options: [
      { label: "参与量劫", hint: `机缘检定 · 成功：传承点 +${CALAMITY_CHAIN.joinLegacyPoints}、修为 +${cult}；失败：仅气血折损（至少留 1 点、不致死），无其他惩罚`, attr: "fortune", dc },
      { label: "旁观其变", hint: `不掷骰 · 无风险：修为 +${watchCult}（参与得成的一半），无传承点`, attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `量劫临世：第 ${chain.cycle} 周期第 ${chain.ringIndex + 1} 环「${ring.name}」的劫气漫到了你面前（呈现概率 ${CALAMITY_CHAIN.chancePct}%）——投身量劫，还是旁观其变？`);
  return true;
}

// ---------- U-431 跨世旁观大事件（前世旁观传说） ----------

// 第二世起（有过前世）在任意地点探索时，按配置低概率
//（chancePct，种子流 explore:legend）呈现一桩「旁观大事件」
// 待决事件——摆成待决事件走既有弹窗与 chooseOption 的 U-431
// 专属分支。守卫第一条即前世：第一世（lives 为空）直接返
// 回、连骰都不掷——没有前世，谈不上「前世旁观」，流程逐字
// 不变；第二条看未见证池：传说全见证完（见证集覆盖全池）
// 同样不掷骰。触发位置在秘境两支、致命际遇、传承争夺、猎
// 杀、赌博节点、遗府探秘、洞府奇遇、形态际遇与奇物现世落
// 空之后、密度/路线之前（替换的是「普通事件」这一层，与前
// 九者同一呈现位、互不占用）。传说自未见证子池等权抽一
//（种子流 explore:legend-pick）——每则传说全存档只呈现到
// 被见证为止，见证后永不再现。呈现不结算：待决里两个选项
// 皆为见证抉择（不掷骰、无斗法、无代价，选哪个都算见
// 证），本世为非人形态（U-427）时叙事尾部按当前形态视角补
// 一句适配。返回是否已摆出旁观大事件。
function maybePresentLegendWitness(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (state.lives.length === 0) return false;
  const seen = new Set((state.witnessedLegends ?? []).map((w) => w.legendId));
  const pool = LEGENDS.legends.filter((l) => !seen.has(l.id));
  if (pool.length === 0) return false;
  if (!rngForNext(state, "explore:legend").chance(LEGENDS.chancePct / 100)) return false;
  const legend = weighted(rngForNext(state, "explore:legend-pick"), pool.map((l) => ({ value: l, commonality: 1 })));
  if (!legend) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const form = formDefOf(c);
  const formLine = form ? `\n【形态旁观】你这一世托生为「${form.name}」，此刻便以${form.name}的眼睛望着这一幕——与传说里那${legend.witnessForm}所见，隔着一层皮囊，又多了一层感慨。` : "";
  c.pendingEvent = {
    id: `legend:${legend.id}`,
    title: `旁观大事件 · ${legend.name}`,
    art: legend.art,
    desc: `${legend.desc}${formLine}\n【旁观规矩】你只是见证者：不参战、不插手、改变不了这一幕分毫——能做的只有选一个站位，把它看完。两个抉择都是见证，选定即记录（这则传说一生只见证一次，记入见闻录、写入编年史，并成为后世的世界背景）；${legend.choices.some((ch) => ch.reward) ? "其中一个站位会留下一份小小的见证感悟（既有通道、一则一得），另一个只是纯然见证。" : "这一幕不给任何好处，纯然见证。"}不产出记忆碎片——那是前世之谜的专属物，与旁观无关。`,
    legend: { legendId: legend.id },
    options: legend.choices.map((ch) => ({
      label: ch.label,
      hint: ch.reward ? `不掷骰 · 见证并记录，得见证感悟 ${formatEffectGains(ch.reward)}` : "不掷骰 · 见证并记录，纯然旁观、无所得",
      attr: "fortune" as const, dc: 0,
    })),
  };
  pushLog(state, c.lifeNo, "event", `🔭 旁观大事件：「${locName}」探索之际，前世的视角恍惚重叠——传说「${legend.name}」在你眼前重演（呈现概率 ${LEGENDS.chancePct}%）。你只是旁观者：见证，还是见证？`);
  return true;
}

// ---------- U-432 借尸转生（探索得尸体/身份凭据） ----------

// 在任意地点探索时按配置概率呈现一桩「借尸凭据现世」待决事
// 件——摆成待决事件走既有弹窗与 chooseOption 的 U-432 专属
// 分支。守卫第一条即凭据单槽：已持有凭据（corpseCredential
// 非空）直接返回、连骰都不掷——凭据只认一具，多了无用；未
// 持有时按当前地点概率掷一次（种子流 explore:corpse）：任
// 意地点基础概率（配置表 baseChancePct 3%），古战场类地点
//（zones：镇魔关/沉沙古城/黄泉鬼域）权重更高（7–8%，
// corpseChancePctFor）。命中后掷档位（种子流 explore:
// corpse-tier）：identityChancePct（40%）出二档「逝者身
// 份」（自具名身份池等权抽一，种子流 explore:corpse-
// identity），否则一档「无主尸身」。触发位置在秘境两支、
// 致命际遇、传承争夺、猎杀、赌博节点、遗府探秘、洞府奇
// 遇、形态际遇、奇物现世与旁观大事件落空之后、密度/路线
// 之前（替换的是「普通事件」这一层，与前十者同一呈现位、
// 互不占用）。呈现不结算：待决里恒有「不取离开」（不掷
// 骰、无得失、不计——凭据留在原地，本世仍可再遇）；「收
// 下凭据」无判定无代价、选定即落盘（见 settleCorpse-
// Take）。返回是否已摆出借尸凭据现世。
function maybePresentCorpseCredential(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (state.corpseCredential) return false;
  const chancePct = corpseChancePctFor(c.locationId);
  if (!rngForNext(state, "explore:corpse").chance(chancePct / 100)) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const isIdentity = rngForNext(state, "explore:corpse-tier").chance(CORPSE_REBIRTH.identityChancePct / 100);
  const identity = isIdentity
    ? weighted(rngForNext(state, "explore:corpse-identity"), CORPSE_REBIRTH.identities.map((i) => ({ value: i, commonality: 1 })))
    : null;
  if (identity) {
    const desc = CORPSE_REBIRTH.identityDesc
      .replaceAll("{desc}", identity.desc)
      .replaceAll("{name}", identity.name)
      .replaceAll("{origin}", identity.origin)
      .replaceAll("{bonusStones}", String(identity.bonusStones));
    c.pendingEvent = {
      id: `corpse:${identity.id}`,
      title: `借尸凭据 · ${CORPSE_REBIRTH.identityTitle}「${identity.name}」`,
      art: CORPSE_REBIRTH.identityArt,
      desc: `${desc}\n【借尸转生】凭据只认一具：收下后封存随身，本世内持有、跨死亡保留到轮回结算——结算时多出「借尸转生」一项可选；不选则凭据作废、照常随机出身，绝不卡住轮回。已持有凭据时，此等现世不再来。`,
      corpse: { tier: "identity", identityId: identity.id },
      options: [
        { label: "收下凭据", hint: `不掷骰 · 凭据落盘：轮回结算时可借「${identity.name}」之身转生（姓名/出身按此人落定，起始灵石 +${identity.bonusStones}）`, attr: "fortune", dc: 0 },
        { label: "不取离开", hint: "不掷骰 · 无得失、不计，凭据留在原地，本世仍可能再遇", attr: "fortune", dc: 0 },
      ],
    };
    pushLog(state, c.lifeNo, "event", `⚰️ 借尸凭据现世：「${locName}」寻见逝者身份「${identity.name}」（${identity.origin}）的尸身与身份（呈现概率 ${chancePct}%）——收下，留待轮回时借尸转生？`);
    return true;
  }
  c.pendingEvent = {
    id: "corpse:nameless",
    title: `借尸凭据 · ${CORPSE_REBIRTH.corpseTitle}`,
    art: CORPSE_REBIRTH.corpseArt,
    desc: `${CORPSE_REBIRTH.corpseDesc}\n【借尸转生】凭据只认一具：收下后封存随身，本世内持有、跨死亡保留到轮回结算——结算时多出「借尸转生」一项可选；不选则凭据作废、照常随机出身，绝不卡住轮回。已持有凭据时，此等现世不再来。`,
    corpse: { tier: "corpse", identityId: "" },
    options: [
      { label: "收下凭据", hint: "不掷骰 · 凭据落盘：轮回结算时可借此尸身转生（下一世出身落中档，姓名照常）", attr: "fortune", dc: 0 },
      { label: "不取离开", hint: "不掷骰 · 无得失、不计，凭据留在原地，本世仍可能再遇", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `⚰️ 借尸凭据现世：「${locName}」寻见一具无主尸身（呈现概率 ${chancePct}%）——收下，留待轮回时借尸转生？`);
  return true;
}

// ---------- U-433 寿元回溯（探索得回溯之机） ----------

// 在任意地点探索时按配置概率呈现一桩「回溯之机」待决事
// 件——摆成待决事件走既有弹窗与 chooseOption 的 U-433 专
// 属分支。守卫第一条即 U-435 金手指门闩：未解锁（第一世
// 未满十六岁且未置永久标记）直接返回、连骰都不掷——未觉
// 醒者此机缘绝不现世；其后是机会上限：已攒满（retro-
// Chances ≥ 配置 maxChances）直接返回、连骰都不掷——机会
// 可攒但克制，满了再收也无处放；未满时按 chancePct 掷一
// 次（种子流 explore:retro）。触发位置在秘境两支、致命际遇、传
// 承争夺、猎杀、赌博节点、遗府探秘、洞府奇遇、形态际
// 遇、奇物现世、旁观大事件与借尸凭据现世落空之后、密度/
// 路线之前（替换的是「普通事件」这一层，与前十一者同一
// 呈现位、互不占用）。呈现不结算：待决里恒有「任它散
// 去」（不掷骰、无得失、不计——碎片散回时光，本世仍可再
// 遇）；「收下」无判定无代价、选定即机会 +1 落盘（见
// settleRetroTake）。返回是否已摆出回溯之机。
function maybePresentRetroChance(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (!retroGateUnlocked(state)) return false;
  if (Math.floor(c.retroChances ?? 0) >= RETROCOGNITION.maxChances) return false;
  if (!rngForNext(state, "explore:retro").chance(RETROCOGNITION.chancePct / 100)) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const desc = RETROCOGNITION.presentDesc
    .replaceAll("{max}", String(RETROCOGNITION.maxChances))
    .replaceAll("{years}", String(RETROCOGNITION.costYears))
    .replaceAll("{months}", String(RETROCOGNITION.costMonths));
  c.pendingEvent = {
    id: "retro:chance",
    title: `回溯之机 · ${RETROCOGNITION.title}`,
    art: RETROCOGNITION.art,
    desc: `${desc}\n【寿元回溯】机会只记在本世：攒着不用，轮回便散；发动只对已结识之人（未结识者，其一生与你无关，回溯无从溯起）。此能已于你十六岁那年觉醒、随魂长驻——未觉醒者，此机缘绝不现世。`,
    retro: { kind: "chance" },
    options: [
      { label: "收下回溯之机", hint: `不掷骰 · 机会 +1 入账（现有 ${Math.floor(c.retroChances ?? 0)}/${RETROCOGNITION.maxChances} 次），日后在社交页对已结识之人发动`, attr: "fortune", dc: 0 },
      { label: "任它散去", hint: "不掷骰 · 无得失、不计，时光碎片散去，本世仍可能再遇", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🌀 回溯之机现世：「${locName}」探索之际，一段凝固的时光碎片自识海亮起（呈现概率 ${RETROCOGNITION.chancePct}%）——收下，留待日后拿寿元换一个人的一生？`);
  return true;
}

// ---------- U-434 轮回心态专属事件（心态际遇） ----------

// 累计轮回达档（第 3 世「试探」/第 10 世「掀翻」）后，在任
// 意地点探索时按配置概率（chancePct，种子流 explore:
// mindset）自「已解锁心态子池」抽一桩呈现为「心态际遇」待
// 决事件——摆成待决事件走既有弹窗与 chooseOption 的 U-434
// 专属分支。守卫第一条即子池：按当前世数算可抽池（mindset-
// PoolForLife，累计解锁），池为空（谨言慎行档，1–2 世）直
// 接返回、连骰都不掷——低档角色永不抽到高档事件，未解锁事
// 件绝不出现；达档后也只从已解锁池里抽（种子流 explore:
// mindset-event 等权抽一），可重复遇（心态际遇是行事风格的
// 日常，不设次数上限）。触发位置在秘境两支、致命际遇、传承
// 争夺、猎杀、赌博节点、遗府探秘、洞府奇遇、形态际遇、奇
// 物现世、旁观大事件、借尸凭据与回溯之机落空之后、密度/路
// 线之前（替换的是「普通事件」这一层，与前十二者同一呈现
// 位、互不占用）。呈现不结算：待决里恒有「收手离开」（不掷
// 骰、无得失）。心态只决定子池可见性与文案语气——本函数与
// 结算都不读档位做任何数值修正。返回是否已摆出际遇。
function maybePresentMindsetEvent(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const pool = mindsetPoolForLife(c.lifeNo);
  if (pool.length === 0) return false;
  if (!rngForNext(state, "explore:mindset").chance(MINDSETS.chancePct / 100)) return false;
  const picked = weighted(rngForNext(state, "explore:mindset-event"), pool.map((p) => ({ value: p, commonality: 1 })));
  if (!picked) return false;
  const { tier, event } = picked;
  const current = mindsetTierForLife(c.lifeNo);
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = mindsetEventDcFor(event, c.realmIdx);
  const gains = formatEffectGains(event.reward);
  c.pendingEvent = {
    id: `mindset:${event.id}`,
    title: `心态际遇 · ${event.title}`,
    art: event.art,
    desc: `${event.desc}\n【心态际遇 · ${tier.name}】这一桩，是轮回至「${current.name}」心境（${current.tone}）才做得出的行事——历世尚浅时，连念头都不会动。行事要过一次检定（${ATTR_NAME[event.attr]}检定 · 探索判定）：成了，得${gains}；不成也无惩无罚，只当火候未到。拿不定主意，可收手离开——不掷骰、无得失。`,
    mindset: { tierId: tier.id, eventId: event.id },
    options: [
      { label: event.actLabel, hint: `${ATTR_NAME[event.attr]}检定 · 成功得${gains}，失败无奖无惩`, attr: event.attr, dc },
      { label: "收手离开", hint: "不掷骰 · 无得失，际遇留在原地，下次探索还可能再遇", attr: event.attr, dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🧭 心态际遇：「${locName}」遇「${event.title}」——「${tier.name}」档的心境行事（呈现概率 ${MINDSETS.chancePct}%）。历世尚浅的人，做不出这一桩。`);
  return true;
}

// ---------- 第 50 批 U-452 Passage 图谱事件（试点） ----------
//
// 事件写成「节点 + 出边」的有向图（配置表 explore-frontier
// .json 的 passage 节）：探索时以低概率把本步普通事件替换
// 为图谱起点节点，选项即出边——选哪条边就走到哪个节点，
// 新增节点只加配置不改主流程（先试点一图三节点，再推广）。
// 呈现位在心态际遇之后、开辟据点之前（与前十四者同一呈现
// 位、互不占用）；正在走图（passageNode 非空）时不再呈现
// 新图。结算走 chooseOption 的 passage: 专属分支。
function presentPassageNode(state: GameState, nodeId: string): void {
  const c = state.character;
  if (!c) return;
  const node = passageNodeById(nodeId);
  if (!node) { c.passageNode = ""; return; }
  c.passageNode = node.id;
  c.pendingEvent = {
    id: `passage:${node.id}`,
    title: node.title,
    art: "temple",
    desc: `${node.text}\n【图谱事件 · 节点「${node.title}」】这桩际遇是一张有向图：你选的每一步都通向下一个节点，路是自己走出来的。`,
    options: node.options.map((o) => ({ label: o.label, hint: `${ATTR_NAME[o.attr as keyof typeof ATTR_NAME] ?? o.attr}检定 · 走向下一节点`, attr: o.attr, dc: o.dc })),
  };
}
function maybePresentPassage(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (c.passageNode) return false;
  if (!rngForNext(state, "explore:passage").chance(EXPLORE_FRONTIER.passage.chancePct / 100)) return false;
  presentPassageNode(state, EXPLORE_FRONTIER.passage.startId);
  if (!c.pendingEvent) return false;
  pushLog(state, c.lifeNo, "event", `🗺️ 图谱事件：你在「${locById(c.locationId)?.name ?? c.locationId}」踏进了一桩成图的际遇——节点与出边都已写定，走哪条边由你（呈现概率 ${EXPLORE_FRONTIER.passage.chancePct}%）。`);
  return true;
}

// ---------- U-436 开辟新灵脉/新绿洲据点 ----------

// 在荒漠/边荒类地点（配置表 strongholds.json 的 sites：沉沙古
// 城/北境雪原/万兽山脉）探索时，按配置概率（chancePct，种子
// 流 explore:stronghold）呈现一桩「开辟据点」待决事件——摆成
// 待决事件走既有弹窗与 chooseOption 的 U-436 专属分支。守卫
// 顺序：第一条即地点——非适用地点（strongholdSiteAt 查无）直
// 接返回、连骰都不掷；第二条是据点上限——已开满 maxStrong-
// holds（3 处）同样不掷骰，满额后此机缘本世不再呈现；第三条
// 是同地唯一——此地已有一处据点时不再呈现（一地一据点，三
// 处适用地点与三处上限正好对应）。触发位
// 置在秘境两支、致命际遇、传承争夺、猎杀、赌博节点、遗府探
// 秘、洞府奇遇、形态际遇、奇物现世、旁观大事件、借尸凭据、
// 回溯之机与心态际遇落空之后、密度/路线之前（替换的是「普通
// 事件」这一层，与前十三者同一呈现位、互不占用）。呈现时按
// 该地点风味自名对池抽一对据点名（种子流 explore:strong-
// hold-name）写进待决标记作快照——结算与展示同读快照，呈现
// 时玩家看到的据点名就是开辟落定的名字。呈现不结算：待决里
// 恒有「暂且放弃」（不掷骰、无得失、不计——灵脉还在原地，
// 本世仍可再遇）；「开辟据点」走一次 Q34 探索 d80 定成败
// （见 settleStrongholdFound）。返回是否已摆出开辟事件。
function maybePresentStronghold(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  const site = strongholdSiteAt(c.locationId);
  if (!site) return false;
  if ((c.strongholds ?? []).length >= STRONGHOLDS.maxStrongholds) return false;
  if ((c.strongholds ?? []).some((s) => s.locationId === site.locationId)) return false;
  if (!rngForNext(state, "explore:stronghold").chance(STRONGHOLDS.chancePct / 100)) return false;
  const namePair = weighted(rngForNext(state, "explore:stronghold-name"), site.names.map((n) => ({ value: n, commonality: 1 })));
  if (!namePair) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const dc = strongholdDcFor(site, c.realmIdx);
  const desc = site.desc
    .replaceAll("{vein}", `「${namePair.veinName}」`)
    .replaceAll("{oasis}", `「${namePair.oasisName}」`);
  c.pendingEvent = {
    id: `stronghold:${site.locationId}`,
    title: `${STRONGHOLDS.title} · ${locName}`,
    art: site.art,
    desc: `${desc}\n【开辟据点】据点归你名下（不入宗门也无妨）：开辟要过一次检定（机缘检定 · 探索判定）——成了，据点「${namePair.veinName} · ${namePair.oasisName}」就此落定，自下一年起每年产出灵石 +${STRONGHOLDS.stonesPerYear}、随机矿石 ${STRONGHOLDS.orePerYear} 件（跨年自动入账、逐年可查）；不成，只留这一段叙事——不开辟、无产出，也无任何惩罚，灵脉还在原地。拿不定主意，可暂且放弃：不掷骰、无得失、不计，它还会再现。据点至多 ${STRONGHOLDS.maxStrongholds} 处（现有 ${(c.strongholds ?? []).length} 处），满额之后此机缘不再呈现；据点是这一世的家当，轮回不带走。`,
    stronghold: { locationId: site.locationId, veinName: namePair.veinName, oasisName: namePair.oasisName },
    options: [
      { label: "开辟据点", hint: `机缘检定 · 成功落定据点「${namePair.veinName} · ${namePair.oasisName}」（每年灵石 +${STRONGHOLDS.stonesPerYear}、矿石 ${STRONGHOLDS.orePerYear} 件），失败无奖无惩`, attr: "fortune", dc },
      { label: "暂且放弃", hint: "不掷骰 · 无得失、不计，灵脉留在原地，本世仍可能再遇", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🏕️ 开辟之机：「${locName}」勘得一处可开辟的灵脉与绿洲——「${namePair.veinName} · ${namePair.oasisName}」（呈现概率 ${STRONGHOLDS.chancePct}%）——一次判定定成败，开辟，还是放弃？`);
  return true;
}

// ---------- U-437 借势/虚张声势 ----------

// 在任意地点探索时按配置概率（chancePct，种子流 explore:
// bluff）以一桩「借势虚张」替换本步普通事件——摆成待决事
// 件走既有弹窗与 chooseOption 的 U-437 专属分支。守卫只一
// 道存续口径（与邻居同例：已陨落、已有待决事件时不掷
// 骰）——用户定夺无门槛：不查境界、不查宗门（sectRankId
// 为空照常呈现）、不查地点、不设每世次数上限、呈现不计
// 数。触发位置在呈现链末位：秘境两支、致命际遇、传承争
// 夺、猎杀、赌博节点、遗府探秘、洞府奇遇、形态际遇、奇物
// 现世、旁观大事件、借尸凭据、回溯之机、心态际遇与开辟据
// 点皆落空之后、密度/路线之前（替换的是「普通事件」这一
// 层，不改变任何邻居的概率与次序）。皮从配置表三种里等
// 权抽一（种子流 explore:bluff-skin）。呈现本身不消耗月
// 份/行动点/任何资源（探索动作自身的耗时与行动点在动作
// 开头已按探索本体口径结算，与全部邻居一致）。待决三选
// 固定：借势唬人（探索判定，难度摆出时按 bluffDcFor 随境
// 界标定；宗门声望情境加成数值摆出时按 bluffSectBonusFor
// 现算并写进副文案，结算走判定修正链同值复核）/ 硬扛开
// 打（斗法检定，难度 = 对头 combatDc，所见即结算所用）/
// 转身退走（不掷骰、零代价）。返回是否已摆出际遇。
function maybePresentBluffEncounter(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (!rngForNext(state, "explore:bluff").chance(BLUFF_ENCOUNTERS.chancePct / 100)) return false;
  const skin = weighted(rngForNext(state, "explore:bluff-skin"), BLUFF_ENCOUNTERS.skins.map((s) => ({ value: s, commonality: 1 })));
  if (!skin) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const enemy = bluffFoeEnemy(state, skin);
  const sectBonus = bluffSectBonusFor(c.sectContrib);
  c.pendingEvent = {
    id: `bluff:${skin.id}`,
    title: `借势虚张 · ${skin.name}`,
    art: skin.art,
    desc: `${skin.intro}\n【借势虚张】对头还没摸清你的深浅——这正是虚张声势的时机：你可以把家长辈包装成深居简出的「隐世老祖」，言语间漏一点名号与跟脚，用宗门声望（现有 ${c.sectContrib} 点，折成判定修正 +${sectBonus}：每 ${BLUFF_ENCOUNTERS.sectBonusPer} 点声望 +1、上限 +${BLUFF_ENCOUNTERS.sectBonusCap}）替你撑场面。唬住了，无伤解围、宗门声望 +${BLUFF_ENCOUNTERS.successSectGain}（唬出名堂，反倒涨名声）；唬不住，被当场识破，宗门声望 −${BLUFF_ENCOUNTERS.failSectLoss}，且这一架立刻就打——躲不过去了。或者干脆硬扛开打，凭真本事说话；再或者转身退走，零代价、什么都不变。这位「隐世老祖」纯属虚构名头，与任何真人都没关系。两条动手路径都是点到为止：败北受伤了事、气血最低留 1 点，绝不会因此丢了性命。`,
    bluff: { skinId: skin.id },
    options: [
      { label: "借势唬人", hint: `机缘检定 · 抬出「隐世老祖」的名头唬退${skin.foeName}：成功无伤解围、宗门声望 +${BLUFF_ENCOUNTERS.successSectGain}；失败宗门声望 −${BLUFF_ENCOUNTERS.failSectLoss} 并当场开打（败北不致死，气血最低留 1 点）。你当前的宗门声望 ${c.sectContrib} 点，折成判定修正 +${sectBonus}`, attr: "fortune", dc: bluffDcFor(c.realmIdx) },
      { label: "硬扛开打", hint: `斗法检定 · 与${skin.foeName}正面动手：胜则解围（无额外声望变动），败则受伤了事（点到为止、不致死，气血最低留 1 点）`, attr: "might", dc: combatDc(enemy) },
      { label: "转身退走", hint: "不掷骰 · 零代价离开，状态零变化", attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🎭 借势虚张：「${locName}」遇上「${skin.name}」——${skin.foeName}拦路在前（呈现概率 ${BLUFF_ENCOUNTERS.chancePct}%）。唬他、打他，还是退走？`);
  return true;
}

// U-441 避劫事件（按已递交草稿口径）：呈现链末位——借势落
// 空后、密度/路线之前，按配置概率（calamity-dodge.json，
// chancePct）掷一次呈现骰（种子流 explore:dodge），命中则
// 自劫皮池等权抽一皮（种子流 explore:dodge-skin）摆成「避
// 劫」待决事件：二选——运转身法躲劫（一次 Q34 探索判定、
// 机缘，难度按境界斜率算定摆在待决选项里）或硬扛过去（不
// 掷骰）。呈现本身不消耗月份/行动点/资源；结算见
// chooseOption 的 U-441 专属分支（躲过得固定档奖励、失败
// 或硬扛只受轻伤、绝不致死）。未掷中时不进此支，流程与改
// 前逐字一致。
function maybePresentDodgeCalamity(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  if (!rngForNext(state, "explore:dodge").chance(CALAMITY_DODGE.chancePct / 100)) return false;
  const skin = weighted(rngForNext(state, "explore:dodge-skin"), CALAMITY_DODGE.skins.map((s) => ({ value: s, commonality: 1 })));
  if (!skin) return false;
  const dc = dodgeDcFor(c.realmIdx);
  const locName = locById(c.locationId)?.name ?? c.locationId;
  c.pendingEvent = {
    id: `dodge:${skin.id}`,
    title: `避劫 · ${skin.name}`,
    art: skin.art,
    desc: `${skin.desc}\n【避劫】这一劫不是冲着你的命来的——躲过去，天道按例给躲劫的人一份固定档的压惊赏（灵石 / 矿石材料 / 前世线索碎片，其一，档位固定）；躲不过或硬扛，都只受些轻伤（气血折损 ${CALAMITY_DODGE.failHpLoss}、至少留 1 点），绝不取命、不涉轮回。`,
    dodge: { skinId: skin.id },
    options: [
      { label: "运转身法，避开这一劫", hint: `机缘检定 · 躲过得固定档奖励（灵石 ${CALAMITY_DODGE.rewardStones} / 矿石 ×${CALAMITY_DODGE.rewardOreCount} / 前世线索 +${CALAMITY_DODGE.rewardShard} 其一）；没躲过只受轻伤（气血 −${CALAMITY_DODGE.failHpLoss}、不致死）`, attr: "fortune", dc },
      { label: "硬扛过去", hint: `不掷骰 · 同样只受轻伤（气血 −${CALAMITY_DODGE.failHpLoss}、至少留 1 点、不致死），无奖励`, attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🌩️ 避劫：在「${locName}」撞上「${skin.name}」——躲，还是扛？（呈现概率 ${CALAMITY_DODGE.chancePct}%）`);
  return true;
}

// 执行一步无事件行动（修炼/休整/副职），返回一句小结；不可执行时返回 null。
// U-384：行动结算后有概率被经营日常随机事件打断（见 maybeTriggerDailyEvent）。
function doSimpleAction(state: GameState, kind: string): string | null {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent || c.pendingImmortalFate) return null;
  // 第 59 批 U-601：带伤不可修炼——疗伤期内只记明示日志、
  // 不耗行动点/月份（与 U-470 练习守卫同口径，预设路线据
  // 此停步）；休整不在此拦（休整即疗伤）。
  if (kind === "cultivate" && deviationInjured(c)) {
    pushLog(state, c.lifeNo, "hint", `🩹 带伤难修：走火入魔的伤还没好（还须静养 ${(c.deviationInjuryUntil ?? 0) - c.totalMonths} 个月）——先休整一次闭关疗伤，或等伤期过去，再谈修炼。`);
    return null;
  }
  // U-470：功法练习的前置守卫须在扣行动点之前判——未学功法或不
  // 在洞府（听涛洞府）时只记一条明示日志、不耗行动点/月份（练
  // 习与地点绑定：在家练习才涨，外出不涨）。
  if (kind === "practice") {
    if (!c.techniqueId) {
      pushLog(state, c.lifeNo, "hint", "📖 练习无从下手：尚未学得任何功法——先在际遇中寻一门功法残页学了，再来洞府里反复练习。");
      return null;
    }
    if (c.locationId !== "cave") {
      pushLog(state, c.lifeNo, "hint", "📖 功法练习须在家中静室：请先前往听涛洞府，在洞府里反复练习才涨精通（外出练习不计）。");
      return null;
    }
  }
  // U-409：行动点在动作开始时扣除（修炼 20 / 副职 12 / 休整 0，
  // 配置表 action-points.json）——点数不足时 spendActionPoints
  // 已记明示原因、本步不执行（返回 null，预设路线据此停步，
  // 与遇事件/陨落停步同口径）；判定、收益、耗时一字不动。
  const apKey: ActionPointKey = kind === "cultivate" ? "cultivate" : kind === "rest" ? "rest" : "craft";
  if (!spendActionPoints(state, apKey)) return null;
  let summary: string | null = null;

  if (kind === "cultivate") {
    // U-627：无灵根角色的修炼即「炼体」——驱动属性由神识换成体
    // 魄（floor(体魄/2)，与引气口径同构替换），其余结算链（地点
    // 加成、天赋/道侣/功法/命格/法宝倍率、宗门加成、衰减、耗时
    // 12 月、攒点 +3）一字不变；炼体不耗灵力（引气路径的灵力
    // −8 是消耗不是门槛、本就不卡人，炼体索性不扣——无灵根的
    // 灵力只余斗法等既有用途，不因炼体被掏空）。
    const noRoot = isNoRoot(c);
    const locBonus = c.locationId === "sect" ? 6 : c.locationId === "realm" ? 4 : c.locationId === "cave" ? 5 + c.caveLevel * 3 : c.locationId === "temple" ? 3 : c.locationId === "falls" ? 3 : c.locationId === "border" ? 2 : 0;
    let gain = rngForNext(state, "cultivate").int(14, 30) + Math.floor(attrOf(c, noRoot ? "body" : "sense") / 2) + locBonus;
    if (c.talentIds.includes("t_diligent")) gain = Math.floor(gain * 1.25);
    // Q18：有道侣同修，阴阳调和，修炼收益 +12%。
    // 第 35 批 U-221：道侣加成改按情谊档位表结算（social-life
    // .json partner.cultivateTiers：情谊越高加成越高；最低档
    // 12% 与 Q18 旧口径逐字一致，无道侣为 0 不进此乘）。
    const partnerPct = partnerCultivatePctOf(c);
    if (partnerPct) gain = Math.floor(gain * (1 + partnerPct / 100));
    // 第 38 批：同参绑定加成与复活执念惩罚（socialLegacyCulti-
    // vatePctOf：同参按情谊分档给正加成、执念未了结按配置给
    // 负加成），与道侣加成分开记账、同一乘法口径；皆无时为
    // 0、不进此乘、逐字不变。日志注记在下方结算文案处随
    // legacyPct 一并明示。
    const legacyPct = socialLegacyCultivatePctOf(c);
    if (legacyPct) gain = Math.floor(gain * (1 + legacyPct / 100));
    const tech = techById(c.techniqueId);
    // U-612：功法加成按有效值结算——已精通的功法在基础 bonusPct
    // 上按配置表精通档步长上升一档（techEffectiveBonusPctOf）；
    // 未精通时有效值 = 基础值，与改前逐字一致。
    if (tech) gain = Math.floor(gain * (1 + techEffectiveBonusPctOf(c, tech) / 100));
    // 第 57 批 U-148：自创绝技的修炼加成与功法加成同口径叠
    // 乘（绝技是独立于功法槽的自创之学；无绝技时为 0、逐字
    // 不变）。
    const artPct = customArtBonusPctOf(c);
    if (artPct) gain = Math.floor(gain * (1 + artPct / 100));
    // 第 28 批 U-133 本命法宝乘区：命格 cultPct（法则区）、
    // 本命法宝 cultPct（本命法宝区，U-617）、聚灵阵盘 cavePct
    // （洞天福地区、在洞府时，U-617），连同下方仙命 / 境界特
    // 性（法则区）与家族庄园福荫 / 宗门宝地（洞天福地区，
    // U-136），自本批起统一收进四条独立乘区结算——区内来源
    // 相加封顶、区间相乘独立取整（cultivationZonesOf /
    // applyCultivationZones，成员归属与防稀释口径见 state.ts
    // 与 sect-estate.json）。此前它们在本链上逐个叠乘，乘区
    // 重整后同区来源不再层层 compounding；各来源的日志注记
    // 仍逐项明示（fateCultPct / traitCultPct / manorPct 三个
    // 只读量保留供下方 resonanceNote 对账，数值与乘区同源）。
    const zones = cultivationZonesOf(state, c);
    gain = applyCultivationZones(gain, zones);
    const fateCultPct = fateCultivatePct(c);
    const traitCultPct = realmTraitCultivatePct(c);
    const manorPct = manorCultivatePct(state);
    // U-416：四象共鸣时修炼收益按配置 +5%（与命格 / 法宝同口径
    // 叠乘）；灵力紊乱生效期间按配置 −10%（debuff 只折修炼收
    // 益、不碰其他结算）。状态在本次修炼结算前按当前四维实时
    // 判定（紊乱到期月份在下方 advanceActionMonths 里才推进，
    // 故本回修炼仍按紊乱中结算——与「持续 N 个月」的口径一
    // 致）。两项都在下方日志里明示。
    const resonanceKind = resonanceStateOf(c).kind;
    if (resonanceKind === "resonance") gain = Math.floor(gain * (1 + RESONANCE.resonanceCultivateBonusPct / 100));
    const disorderOn = resonanceDisorderActive(c);
    if (disorderOn) gain = Math.floor(gain * (1 - RESONANCE.disorderCultivatePenaltyPct / 100));
    // U-419 修炼类仙命与第 24 批 U-115 境界特性（修炼通道）
    // 自第 28 批 U-133 起入法则乘区结算（见上方乘区段），此
    // 处不再单独叠乘；日志注记仍在下方 resonanceNote 逐项明
    // 示。U-113：跌落重修的恢复加成同样作用于修炼主通道
    // （与 applyEffects 口径一致，未追回前生效）。
    const fallenActive = !!c.fallenRebirth && c.realmIdx < c.fallenRebirth.fromRealmIdx;
    if (fallenActive) gain = Math.floor(gain * (1 + ATTRITION.fallen.recoverBonusPct / 100));
    // 第 25 批 U-121：根基感悟重修加速——修为尽失后未追回前按
    // 配置放大（与跌落重修同口径叠乘、分开记账）；U-108/U-118
    // 家族庄园福荫自第 28 批 U-133 起入洞天福地乘区结算（见
    // 上方乘区段），此处不再单独叠乘。
    const rootActive = !!c.rootInsight && !c.rootInsight.surpassed && c.realmIdx < c.rootInsight.peakRealmIdx;
    if (rootActive) gain = Math.floor(gain * (1 + ATTRITION.rootInsight.recultivateBonusPct / 100));
    // 第 26 批 U-111/U-125：星蕴修行诸星与永久属性池灵力的
    // 修炼加成（与庄园福荫同口径叠乘、分开记账）；两者皆 0
    // 时逐字不变。
    const batch26CultPct = starCultivatePct(c) + permPoolCultivatePct(c);
    if (batch26CultPct) gain = Math.floor(gain * (1 + batch26CultPct / 100));
    // U-429：奇物体质——融入奇物后修炼收益按配置 +10% 放大
    // （与仙命 cultivatePct 分开记账、同口径叠乘：各自独立
    // 一乘、谁也不吃谁的口径，见 content.ts 的 WondersDef 膨
    // 胀验算）；无灵根的炼体同走本链、同样吃这一档（改命不
    // 改根，奇物文案已明示）。未融入时为 0、与改前逐字一
    // 致。日志里明示（见下方 resonanceNote 的 wonderNote）。
    const wonderPct = wonderCultivatePct(c);
    if (wonderPct) gain = Math.floor(gain * (1 + wonderPct / 100));
    // U-430：猎杀宝术（修炼收益通道）——学得吞元类宝术后修
    // 炼收益按配置百分比放大（与仙命/奇物分开记账、同口径叠
    // 乘，各自独立一乘）；未学此类宝术时为 0、与改前逐字一
    // 致。日志里明示（见下方 resonanceNote 的 huntNote）。
    const huntCultPct = huntCultivatePct(c);
    if (huntCultPct) gain = Math.floor(gain * (1 + huntCultPct / 100));
    // U-462（第 10 批）：副职总等级联动——四门副职等级之和达阈值
    // 时修炼收益按 craft-links.json 的 synergyTiers 放大（与命格/
    // 法宝同口径叠乘），副职练得越杂、根基越厚。未达首档时为 0、
    // 与改前逐字一致。日志里明示（见下方 resonanceNote）。
    const synergyPct = craftSynergyCultPct(c);
    if (synergyPct) gain = Math.floor(gain * (1 + synergyPct / 100));
    // 第 51 批 U-455/U-465：副职产出解锁的修炼加成（领取后
    // 生效）与本年日程「修炼功法」专注加成同口径叠乘、分开
    // 记账；两者皆 0 时逐字不变。日志明示（guildNote）。
    // 第 53 批 U-493/U-485：先经营达标的修炼提速与御兽重点
    // 培养加成同口径并入这一乘、分开记账；皆 0 时逐字不变。
    const guildCultPct = unlockCultPctOf(c) + scheduleFocusPctOf(c, "cultivate") + openerCultPctOf(c) + tameCultPctOf(state)
      // 第 66 批 U-456 / U-469：副职独立路线的修炼代价与成
      // 长路径体修擅长/其余修正同口径并入这一乘（未选时皆
      // 0、逐字不变；日志注记见 resonanceNote 的补充段）。
      + craftRouteCultPctOf(c) + growthPathPctOf(c, "cultivate");
    if (guildCultPct) gain = Math.floor(gain * (1 + guildCultPct / 100));
    // U-439：灵气潮汐——本世修炼修为收益按时代倍率 ×1.5
    // 放大（倍率链末端专属一乘、该步 floor 取整，与仙命/
    // 奇物/宝术分开记账；无灵根的炼体同走本链、同样吃这
    // 一档）。平世与遗迹世不进此支、逐字不变。日志里明
    // 示（见下方 resonanceNote 的 eraNote）。
    const eraTide = eraKindOf(c) === "tide";
    if (eraTide) gain = Math.floor(gain * ERA_EVENTS.multiplier);
    gain += sectRankById(c.sectRankId)?.cultivateBonus ?? 0;
    const mult = decayMult(c.groupCounts[locById(c.locationId)?.group ?? ""] ?? 0);
    // 第 19 批 U-070：修炼入账同样过每世修为上限钳制（直写路
    // 径与 applyEffects 同口，钳后值即日志与小结所报之数）。
    const finalGain = clampLifeCultGain(state, c, Math.max(1, Math.floor(gain * mult)));
    c.cultivation += finalGain; c.totalCultivation += finalGain;
    // U-608：修炼耗时按细时钟配置表（cultivate，草稿 12 月 = 一年，节奏与改前一致）。
    advanceActionMonths(state, "cultivate");
    // U-627：炼体不耗灵力（见上方分支头注），引气路径照旧 −8。
    if (!noRoot) c.mp = Math.max(0, c.mp - 8);
    bumpGroupCount(c);
    // U-612：修炼即施展——当前修习功法在本次修炼结算中计入施展
    // 一次，攒点按配置表 cultivateGain 增长（每次修炼动作只结
    // 算一次，预设路线连走时每步各算一次施展）；进度附在本条日
    // 志后（U-626 层数口径），升层与臻至精通由 gainTechnique-
    // Proficiency 另记专条明示。
    const profGain = gainTechniqueProficiency(state, "cultivate");
    const profNote = profGain && tech ? `《${profGain.name}》${techLayerText(tech, profGain.after)}${profGain.mastered ? "（已精通）" : ""}${profGain.relearned ? `（知识图鉴重学加成：本次 +${profGain.gained} 点，基础 +${profGain.baseGain} 点）` : ""}。` : "";
    // U-627：炼体文案——无灵根不写「闭关引气」，写锤炼筋骨、以
    // 体魄入道；数值与衰减注记口径与引气路径一致。
    // U-416：共鸣加成 / 紊乱惩罚的日志注记（数值已在上方结算，
    // 此处只作文案明示，玩家对账可见）。
    const resonanceNote = `${resonanceKind === "resonance" ? `（四象共鸣：修炼收益 +${RESONANCE.resonanceCultivateBonusPct}%）` : ""}${disorderOn ? `（灵力紊乱未消：修炼收益 −${RESONANCE.disorderCultivatePenaltyPct}%）` : ""}${fateCultPct ? `（仙命「${immortalFateDefOf(c)?.name ?? ""}」：修炼收益 +${fateCultPct}%）` : ""}${traitCultPct ? `（境界特性「${realmTraitDefOf(c)?.name ?? ""}」：修炼收益 +${traitCultPct}%）` : ""}${fallenActive ? `（跌落重修：追回前世境界中，修炼收益 +${ATTRITION.fallen.recoverBonusPct}%）` : ""}${rootActive ? `（根基感悟：重修追回 ${c.rootInsight?.peakRealmName ?? ""} 中，修炼收益 +${ATTRITION.rootInsight.recultivateBonusPct}%）` : ""}${manorPct ? `（家族庄园福荫：修炼收益 +${manorPct}%）` : ""}${wonderPct ? `（奇物「${wonderDefOf(c)?.name ?? ""}」·${wonderDefOf(c)?.constitution ?? ""}：修炼收益 +${wonderPct}%）` : ""}${huntCultPct ? `（宝术加持：修炼收益 +${huntCultPct}%）` : ""}${synergyPct ? `（副职联动：四门副职总等级已成气候，修炼收益 +${synergyPct}%）` : ""}${(unlockCultPctOf(c) + scheduleFocusPctOf(c, "cultivate")) ? `（副职行会：产出解锁与日程专注，修炼收益 +${unlockCultPctOf(c) + scheduleFocusPctOf(c, "cultivate")}%）` : ""}${openerCultPctOf(c) ? `（先经营达标：根基已成，修炼收益 +${openerCultPctOf(c)}%）` : ""}${tameCultPctOf(state) ? `（御兽重点培养：修炼收益 +${tameCultPctOf(state)}%）` : ""}${eraTide ? `（灵气潮汐：修炼收益 ×${ERA_EVENTS.multiplier}）` : ""}`;
    // 第 66 批 U-497：双轨本境进度随修炼入账（未选轨道时
    // 注记为空串、日志逐字不变）。
    const trackNote = noteDualTrackCultivate(c);
    pushLog(state, c.lifeNo, "cultivate", noRoot
      ? `炼体一年，锤炼筋骨、气血搬运，修为 +${finalGain}${mult < 1 ? `（本周同类收益衰减至 ${Math.round(mult * 100)}%）` : ""}${resonanceNote}。无灵根引气无门，修为全凭体魄打熬。${profNote}${trackNote}`
      : `闭关修炼一年，修为 +${finalGain}${mult < 1 ? `（本周同类收益衰减至 ${Math.round(mult * 100)}%）` : ""}${resonanceNote}。${profNote}${trackNote}`);
    checkDeath(state, noRoot ? "炼体时寿元耗尽" : "修炼时寿元耗尽");
    // U-407：修炼一回，推进连环任务当前阶段的「修炼」目标（无灵
    // 根的炼体同为修炼动作、同一口径；陨落时 bumpQuests 自行跳过）。
    bumpQuests(state, "cultivate", {});
    summary = noRoot ? `炼体一年，修为 +${finalGain}` : `修炼一年，修为 +${finalGain}`;
  }

  if (kind === "rest") {
    // 休整优化：回血 60%（凡村 75%），并附带静坐调息修为 +6，不再是纯回血的空转年。
    // U-617：回春类法宝（回春佩）在基础比例上再加配置百分点（封顶 100%）。
    // U-419：休整类仙命同口径再加配置百分点（与法宝 healPct 同
    // 通道叠加、同样封顶 100%），日志明示。
    let healPct = c.locationId === "village" ? 0.75 : 0.6;
    const restFx = activeArtifactFx(state, c);
    if (restFx?.healPct) healPct = Math.min(1, healPct + restFx.healPct / 100);
    const fateHealPct = fateRestHealPct(c);
    if (fateHealPct) healPct = Math.min(1, healPct + fateHealPct / 100);
    // U-430：猎杀宝术（休整回复通道）——学得归元类宝术后同口
    // 径再加配置百分点（与法宝/仙命同通道叠加、同样封顶
    // 100%），日志明示；未学此类宝术时为 0、逐字不变。
    const huntHealPct = huntRestHealPct(c);
    if (huntHealPct) healPct = Math.min(1, healPct + huntHealPct / 100);
    // 第 29 批 U-144：驻地家园——休整回复再加配置百分点（同
    // 通道叠加、同样封顶 100%）；未建家园时为 0、逐字不变。
    const homeHealPct = (c.grounds?.home ?? 0) > 0 ? SECT_ESTATE.grounds.homeRestHealBonusPct : 0;
    if (homeHealPct) healPct = Math.min(1, healPct + homeHealPct / 100);
    // 第 30 批 U-159：体修流派——横练筋骨、气血绵长，休整回
    // 复再加配置百分点（同通道叠加、同样封顶 100%）；非体修
    // 流派时为 0、逐字不变。
    const schoolHealPct = schoolRestHealPct(c);
    if (schoolHealPct) healPct = Math.min(1, healPct + schoolHealPct / 100);
    const before = c.hp;
    // 第 59 批 U-601：带伤休整 = 闭关疗伤——本次休整后伤
    // 势痊愈（疗伤期清除），日志明示；无伤时逐字不变。
    const healingWound = deviationInjured(c);
    if (healingWound) c.deviationInjuryUntil = 0;
    c.hp = Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * healPct));
    c.mp = c.maxMp;
    // U-608：休整耗时按细时钟配置表（rest，草稿 1 月）。
    advanceActionMonths(state, "rest");
    // 第 51 批 U-454：休整调息消解三线劳损（每月消解配置
    // 点数；劳损本就是副职操劳攒下的，歇够了自然散去）。
    if ((c.triStrain ?? 0) > 0) c.triStrain = Math.max(0, (c.triStrain ?? 0) - CRAFT_GUILD.triLine.restStrainPerMonth);
    // 第 19 批 U-070：休整的调息入账同样过每世修为上限钳制。
    const restGain = clampLifeCultGain(state, c, 6);
    c.cultivation += restGain; c.totalCultivation += restGain;
    const healed = c.hp - before;
    pushLog(state, c.lifeNo, "rest", `休整一月，气血恢复 ${healed} 点，灵力充盈，静坐调息修为 +${restGain}。${healingWound ? "闭关疗伤：走火入魔留下的伤势已经痊愈，可以重新修炼与冲关了。" : ""}${fateHealPct ? `（仙命「${immortalFateDefOf(c)?.name ?? ""}」：休整回血 +${fateHealPct}%）` : ""}${huntHealPct ? `（宝术加持：休整回血 +${huntHealPct}%）` : ""}${homeHealPct ? `（驻地家园：休整回血 +${homeHealPct}%）` : ""}${schoolHealPct ? `（体修流派：休整回血 +${schoolHealPct}%）` : ""}`);
    checkDeath(state, "休整时寿元耗尽");
    summary = `休整一月，气血 +${healed}，修为 +${restGain}`;
  }

  if (kind === "practice") {
    // U-470：洞府练习——走 U-612 预留的「练」路径（gainTechnique-
    // Proficiency 的 practice 来源，涨幅查 technique-mastery.json
    // 的 practiceGain），攒满总点数即精通（精通档口径与 U-612 一
    // 致：有效修炼加成沿 bonusPct 档位上升一档）。耗时与行动点按
    // 副职档（craft：12 点 / 6 月），与四门副职同为经营类行动。
    const tech = techById(c.techniqueId);
    const profGain = gainTechniqueProficiency(state, "practice");
    advanceActionMonths(state, "craft");
    if (tech && profGain) {
      pushLog(state, c.lifeNo, "cultivate", `📖 洞府练习：在听涛洞府静室里把《${tech.name}》从头到尾又走了 ${profGain.gained} 点${profGain.relearned ? `（知识图鉴重学加成：基础 +${profGain.baseGain} 点）` : ""}——${techLayerText(tech, profGain.after)}${profGain.mastered ? "（已精通）" : ""}。练习只在家中计，外出奔波不涨分毫。`);
    }
    checkDeath(state, "练习时寿元耗尽");
    summary = tech ? `洞府练习《${tech.name}》` : "洞府练习";
  }

  const cfg = CRAFT_CFG[kind];
  if (cfg) {
    // Q34 + U-482：副职系统骰面 d60（下限随副职等级、上限随神识）；
    // 副职等级自 U-482 起改用熟练度等级（该门使用次数查配置表
    // craft-skills.json 派生），取代旧的天赋有无 1/0 代理——骰面、
    // 系数与判定链不动，副职天赋的 +12 固定加成（craftBonusFor）
    // 照旧。掷骰用「本次使用之前」的等级：这一回练完才涨熟练度。
    const levelBefore = craftLevelFor(c, kind);
    // U-457（第 10 批）：洞府与副职互为支撑——身处听涛洞府时，副
    // 职判定按洞府聚灵阵等级得额外加成（每级 +caveCraftBonusPer-
    // Level，查 craft-links.json）；不在洞府时为 0、逐字不变。
    const caveCraftBonus = c.locationId === "cave" ? c.caveLevel * CRAFT_LINKS.caveCraftBonusPerLevel : 0;
    const roll = rollCheck(state, c, cfg.attr, cfg.dc, craftBonusFor(c, kind) + caveCraftBonus, [], "normal", { system: "craft", craftLevel: levelBefore });
    const success = roll.success;
    // U-617：副职类法宝（丹炉/铸锤/灵锄/钓竿）——成功收益的灵石与
    // 修为按配置百分比放大；craftKind 限定的只对对应副职，失败结算
    // 不动。无此 fx 时逐字不变。
    let okEff = cfg.ok;
    if (success) {
      const craftFx = activeArtifactFx(state, c);
      if (craftFx?.craftPct && (!craftFx.craftKind || craftFx.craftKind === kind)) {
        const m = 1 + craftFx.craftPct / 100;
        okEff = { ...cfg.ok, ...(cfg.ok.stones && cfg.ok.stones > 0 ? { stones: Math.floor(cfg.ok.stones * m) } : {}), ...(cfg.ok.cult && cfg.ok.cult > 0 ? { cult: Math.floor(cfg.ok.cult * m) } : {}) };
      }
      // U-482：破限产量加成——当前熟练度等级解锁的产量加成（配置
      // 表 breakthroughs.yieldPct）同样放大成功收益的灵石与修为，
      // 与法宝 craftPct 叠乘；只放大既有产出，不新造产出种类。
      // U-495（第 10 批）：专研年数的时间品阶加成同口径相加后一
      // 并放大（熬年头熬出来的成色，与按次破限分开记账）。
      const yieldPct = craftYieldPctOf(c, kind) + craftTimeYieldPctOf(c, kind);
      if (yieldPct > 0) {
        const m = 1 + yieldPct / 100;
        okEff = { ...okEff, ...(okEff.stones && okEff.stones > 0 ? { stones: Math.floor(okEff.stones * m) } : {}), ...(okEff.cult && okEff.cult > 0 ? { cult: Math.floor(okEff.cult * m) } : {}) };
      }
      // 第 51 批 U-454/U-465：三线牵制修正（劳损/资源透支/
      // 寿元将尽打折、高境反哺加成）与日程「炼丹炼器」专注
      // 加成同口径叠乘进成功收益；修正为 0 时逐字不变。
      const triPct = triLineYieldPctOf(state, c) + scheduleFocusPctOf(c, "craft");
      if (triPct) {
        const m = 1 + triPct / 100;
        okEff = { ...okEff, ...(okEff.stones && okEff.stones > 0 ? { stones: Math.max(0, Math.floor(okEff.stones * m)) } : {}), ...(okEff.cult && okEff.cult > 0 ? { cult: Math.max(0, Math.floor(okEff.cult * m)) } : {}) };
      }
    }
    applyEffects(state, success ? okEff : cfg.fail, { decayed: success });
    // U-482：本次使用计入熟练度（成败都算练习，与计划口径「每次
    // 使用任一副职时触发」一致）——该门使用次数 +1，熟练度随之
    // 上涨；跨过破限门槛则等级提升，另记一条破限日志。四门各自
    // 独立计数，互不影响。
    const usesBefore = craftUsesFor(c, kind);
    c.craftUses[kind] = usesBefore + 1;
    // 第 66 批 U-469 / U-456：成长路径经验（炼丹/炼器两路
    // 认副职实操）与副职独立路线终点结算同点挂钩（未选路
    // 线/擅长时不动作、逐字不变）。
    if (kind === "alchemy") noteGrowthPathXp(state, "alchemy", 1);
    if (kind === "forge") noteGrowthPathXp(state, "forge", 1);
    checkCraftRouteEndpoint(state);
    // 第 51 批 U-454：副职实操累积三线劳损（成败都算操劳，
    // 与熟练度同口径；劳损越过门槛后成功收益打折，见上方
    // triLineYieldPctOf；休整按月消解）。
    accrueTriStrain(c);
    // U-495（第 10 批）：本世首次使用这门副职的月份落账（专研年
    // 数的起算点；只记第一次，之后不覆盖）。
    if (!c.craftFirstMonth) c.craftFirstMonth = {};
    if (typeof c.craftFirstMonth[kind] !== "number") c.craftFirstMonth[kind] = c.totalMonths;
    // U-457（第 10 批）：副职产出反哺洞府——在洞府内副职成功一
    // 次，洞府灵气 +1；攒满门槛则聚灵阵升一级（已满 3 级时换一
    // 笔修为），攒进度清零重攒。失败不攒、不在洞府不攒。
    if (success && c.locationId === "cave") {
      c.caveAura = (typeof c.caveAura === "number" && Number.isFinite(c.caveAura) ? c.caveAura : 0) + 1;
      if (c.caveAura >= CRAFT_LINKS.caveAuraThreshold) {
        c.caveAura = 0;
        if (c.caveLevel < 3) {
          c.caveLevel += 1;
          pushLog(state, c.lifeNo, "shop", `🏯 洞府反哺：这些时日在洞府里营生不断，产出灵气攒满 ${CRAFT_LINKS.caveAuraThreshold} 份，听涛洞府聚灵阵自行升至 ${c.caveLevel} 级（副职产出反哺洞府，免了灵石升级费）。`);
        } else {
          // 第 19 批 U-070：洞府反哺入账同样过每世修为上限钳制。
          const auraGain = clampLifeCultGain(state, c, CRAFT_LINKS.caveAuraFullCultivation);
          c.cultivation += auraGain; c.totalCultivation += auraGain;
          pushLog(state, c.lifeNo, "shop", `🏯 洞府反哺：聚灵阵已满级，攒满的洞府灵气回流自身，修为 +${auraGain}。`);
        }
      }
    }
    const profAfter = craftProficiencyOf(c, kind);
    const levelAfter = craftLevelFor(c, kind);
    const kindDef = CRAFT_SKILLS.kinds[kind as CraftKind];
    c.lastRoll = { label: cfg.label, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success, text: success ? cfg.okText : cfg.failText, detail: roll.detail };
    pushLog(state, c.lifeNo, success ? "craft_ok" : "craft_fail", `${cfg.label}（判定明细：${roll.detail.text}）：${success ? cfg.okText : cfg.failText}（${kindDef?.label ?? kind}熟练度 ${profAfter}）`);
    if (levelAfter > levelBefore) {
      const bt = kindDef?.breakthroughs.find((b) => b.level === levelAfter);
      pushLog(state, c.lifeNo, "craft_level", `🎓 副职破限：${kindDef?.label ?? kind}精进至 Lv${levelAfter}${bt ? `「${bt.label}」——${bt.desc}` : ""}（熟练度 ${profAfter}，本世已练 ${usesBefore + 1} 次；副职判定骰面下限随等级提升）`);
    }
    bumpGroupCount(c);
    // U-608：副职耗时按细时钟配置表（craft，配置表定 6 月）。
    advanceActionMonths(state, "craft");
    checkDeath(state, `陨落于${cfg.label}`);
    // U-388：在本地点做一回副职，推进「副职」类委托进度（成败都算
    // 出过力，与委托文案「帮工」口径一致；既有结算数值不变）。
    bumpCommissions(state, "craft", c.locationId);
    // U-471：同一回副职同样推进任务大厅对应门类的任务（成败都算）。
    bumpHallTasks(state, "craft", kind);
    // U-389：同一回副职同样推进「副职」类限时帖进度（口径与委托一致）。
    bumpTimedEvents(state, "craft", c.locationId);
    // U-407：同一回副职同样推进连环任务当前阶段的「副职」目标。
    bumpQuests(state, "craft", { locationId: c.locationId });
    // U-302：本月首次完成副职 → 签到保底灵石（每月一次，见 state.ts）。
    maybeGrantStipend(state);
    // U-481：同一落定月记一签、续连续签到档（与保底同挂点，见 state.ts）。
    maybeAdvanceCraftSignin(state);
    summary = `${cfg.label}${success ? "成功" : "失败"} · 熟练度 ${profAfter}${levelAfter > levelBefore ? ` · 破限 Lv${levelAfter}` : ""}`;
  }
  // U-416：修炼这一步结算完毕后，灵力失衡有概率引来灵力暴走
  //（只修炼触发——探索的暴走掷在 act 的探索分支里）；暴走摆成
  // 待决事件后，紧随其后的经营日常事件掷自会因待决守卫让位。
  if (summary !== null && kind === "cultivate") maybeTriggerRampage(state);
  // U-384：这一步日常行动结算完毕（且确实执行了），按概率掷一次
  // 经营日常随机事件触发；触发与否都不改本步的小结与既有结算。
  if (summary !== null) maybeTriggerDailyEvent(state);
  return summary;
}

// 预设路线：一次最多连走 12 步；遇事件、陨落或步骤不可执行即停。
function executeQuickPlan(state: GameState): void {
  const c = state.character;
  if (!c) return;
  let ran = 0;
  while (ran < 12 && c.quickPlan.length > 0) {
    const step = c.quickPlan[0];
    if (!step) break;
    if (!doSimpleAction(state, step.kind)) break;
    step.count -= 1;
    if (step.count <= 0) c.quickPlan.shift();
    ran += 1;
    if (c.dead || c.pendingEvent) break;
  }
}

export const playActions = {
  act: defineAction({
    description: "执行一项日常行动：修炼、突破、探索（踏上 U-381 分叉路线，寻仇/遗藏仍优先触发；探索时当前地点埋有未拾的封印之蛋会按配置概率随机现身、拾取记入跨世收集进度，集齐门槛换一条只提示地点的前世遗藏线索，U-393；优先触发落空后、踏上路线之前先按当前地点的事件密度掷一次，未命中为安静一步——只记一条无事发生的日志、耗时照常、无奖励无惩罚，U-399）、休整、炼丹炼器、灵田劳作或垂钓（四门副职各自累计熟练度、破限解锁产量加成且熟练度等级决定副职判定骰面下限，U-482）；经营/休整类行动（修炼/休整/副职）结算后按配置概率（U-384）可能被一桩现有事件池的随机变故打断，摆成待决事件走既有抉择结算；路线进行中须先选节点或收程，本动作不受理；属性共鸣/失衡（U-416）：四维配比实时判定四象共鸣/平稳/灵力失衡（只读现有四维、不新增属性）——共鸣时修炼收益按配置 +5%（日志可见）、探索按配置概率把本程普通探索替换为共鸣奇遇（3 桩专属小事件），失衡时修炼/探索结算后按配置概率触发灵力暴走待决事件（结算见 chooseOption 的 U-416 专属分支）；U-418 探索纵深：每次地点探索落定后连探步数 +1（同一地点连续探索，换地点/轮回重置），步数分浅层（1–2 步）/中层（3–5 步）/深层（6 步起）三档（配置表 explore-depth.json）——越深，路线战斗敌手与本地点际遇（牌堆事件/寻仇）的判定难度越强、通用探索回报（际遇正向灵石/修为、路线斗法缴获、寻仇缴获）倍率越高；不作用于 U-401 秘境固定槽/Boss、U-399 隐藏发现与残页/拾矿/法宝掉落尾巴，随机探索/翻格不计纵深；U-420 高危区域致命探索：身处高危地点（配置表 peril-zones.json：万兽山脉/北境雪原/蓬莱洞天/镇魔关/黄泉鬼域，与 U-400 地点门槛并存、不拆锁）时，秘境两支落空后按配置概率（基础 4% + 纵深档上浮）以一桩致命际遇替换本步普通事件——摆成待决事件、正文明示致命风险、恒含无损撤退选项，迎战判定与横死结算见 chooseOption 的 U-420 专属分支；非高危地点不掷此骰、流程逐字不变；U-421 高风险探索节点：秘境两支与致命际遇落空后按配置概率（gamble-nodes.json，5%）以一处高风险节点（血祭坛/赌石摊/残破赌局）替换本步普通事件——摆成待决事件走既有弹窗，玩家选抵押类型（气血/灵石）与档位（当前量的 10%/25%/50%，50% 硬上限）后一次 Q34 探索 d80 定输赢，也可不赌无损离开；本世呈现至多 3 次（呈现即计数），未掷中或次数已满时不掷此骰、流程逐字不变；U-425 遗府探秘：身处遗府地点（配置表 relic-sites.json：古刹/听涛洞府/沉沙古城）且该遗府本世未探过时，秘境/致命际遇/赌博节点落空后按配置概率（18%）以一桩「遗府探秘」待决事件替换本步普通事件——每处遗府每世限探一次（探秘判定掷出即计次、成败均算，探后本世不再呈现，轮回重置），结算见 chooseOption 的 U-425 专属分支；非遗府地点、已探过或未掷中时不掷此骰、流程逐字不变；U-426 前人洞府奇遇：遗府探秘落空后按配置低概率（cave-encounters.json，4%）以一桩「洞府奇遇」待决事件替换本步普通事件——全图随机呈现（不钉地点）、洞府皮三选一（无名古洞/沉潭遗龛/断崖石室），事件内一次 Q34 探索 d80 判定：成功得前人遗物（既有高价值奖励通道：该档法宝/稀有丹药/该档材料其一）并记一条前人因果入跨世因果清单，失败无奖无因果；每世得因果达配置上限（3 次）后本世不再呈现，结算见 chooseOption 的 U-426 专属分支；未掷中或已达上限时不掷此骰、流程逐字不变；U-427 非人形态专属事件：非人世（灵体/灵兽/灵植，形态在降生时按配置概率掷定、只管本世）在洞府奇遇落空后按配置概率（forms.json，15%）自本形态专属事件子池抽一桩以「形态际遇」替换本步普通事件——摆成待决事件走既有弹窗，行事过一次 Q34 探索 d80（检定属性随事件、灵体偏神识/灵兽偏战力/灵植偏机缘），成功按配置奖励走既有通道、失败无奖无惩，也可转身离开无损；人形世恒不掷此骰（守卫先看形态），非本形态的事件永不呈现，结算见 chooseOption 的 U-427 专属分支；U-428 险地传承争夺：身处高危五区（配置表 heritage-contest.json，与 U-420 名单对齐）且已达元婴（U-417 解锁表 peril_heritage）时，秘境两支与致命际遇落空后按配置低概率（5%）以一桩「传承争夺」待决事件替换本步普通事件——呈现不计次、可退避（退避不 consuming），一旦应战则计入每世一次（heritageState），与一名敌对修士走 Q34 斗法链对抗，胜者二选一夺传承（天阶功法九秘 / 帝兵级法宝），败则传承被夺走、本世不再出现（只留叙事与一条因果）；未达元婴、非高危区或本世已应战过时不掷此骰、流程逐字不变，结算见 chooseOption 的 U-428 专属分支；U-429 奇物改命：本世未融入奇物时，形态际遇落空后按配置低概率（wonders.json，4%）以一桩「奇物现世」待决事件替换本步普通事件——融入即本世永久生效（修炼收益 +10%，走既有修炼结算通道、与仙命 cultivatePct 分开记账叠乘，角色页常驻体质标示），放弃不计、奇物消散本世仍可再遇；已融入后本世不再呈现（每世限融一件、融入后不可取出、轮回清空），结算见 chooseOption 的 U-429 专属分支；U-442 观摩灵宝：本世尚有未观摩的灵宝时，奇物现世落空后按配置低概率（spirit-treasures.json，4%）以一桩「灵宝现世」待决事件替换本步普通事件——灵宝池 4 件（诛仙剑阵/太极图/盘古幡/混沌钟），呈现时自本世未观摩子池等权抽一，不设境界门槛、不新增地点；每件每世只可观摩一次（观摩判定掷出即计次、成败均算，轮回重置），四件皆观摩后本世不再呈现，结算见 chooseOption 的 U-442 专属分支；U-430 猎杀夺宝：身处太古遗种出没地（配置表 hunt-beasts.json，出没地皆为高危五区）且已达元婴（U-417 解锁表 hunt_treasure，与 U-428 同档）时，传承争夺落空后按配置低概率（6%）以一桩「猎杀」待决事件替换本步普通事件——呈现不计次、可退避，迎战走 Q34 斗法链：胜则夺宝骨（稀有材料、既有材料通道入行囊）并学得对应宝术（本世被动、同种只学一次），败则受伤不致死；猎杀可重复呈现，已学宝术的遗种再现权重降为 25%；未达元婴、本地点无遗种出没或未掷中时不掷此骰、流程逐字不变，结算见 chooseOption 的 U-430 专属分支；U-431 跨世旁观大事件：第二世起（有过前世）时，奇物现世落空后按配置低概率（legends.json，3%）以一桩「旁观大事件」待决事件替换本步普通事件——以前世旁观者之身见证一则传说（传说池 6 则：衔烛之龙/涅槃之凤/鲲鹏击水/建木天梯/望舒御月/归墟吞海），旁观只做见证与抉择记录、不参战不掷骰，两个见证抉择选定即记录；每则传说全存档只可被见证一次（见证集跨世存档），见证后写入编年史并成为后世世界背景（轮回历史页「见闻录」与降生页背景引用回响）；第一世、传说全见证完或未掷中时不掷此骰、流程逐字不变，结算见 chooseOption 的 U-431 专属分支；U-432 借尸转生：未持有借尸凭据时，旁观大事件落空后按配置概率（corpse-rebirth.json：任意地点基础 3%，古战场类地点镇魔关/沉沙古城/黄泉鬼域 7–8%）以一桩「借尸凭据现世」待决事件替换本步普通事件——凭据两档（无主尸身：借之转生则下一世出身落中档；逝者身份：具名身份、姓名/出身固定 + 起始灵石小额附带），事件内可取可弃（收下即凭据落盘、本世内持有并跨死亡保留到轮回结算，不取无得失、本世仍可再遇）；已持有凭据（单槽）时不掷此骰、流程逐字不变，结算见 chooseOption 的 U-432 专属分支；U-434 轮回心态：累计轮回达档后（心态表 mindsets.json：第 3 世起「试探」、第 10 世起「掀翻」，基础档「谨言慎行」无专属池），回溯之机落空后按配置概率（12%）以一桩「心态际遇」待决事件替换本步普通事件——自已解锁心态子池（累计解锁：试探池 6 桩 + 掀翻池 6 桩）等权抽一，摆成待决事件走既有弹窗，行事过一次 Q34 探索 d80（难度 = 事件基准 + 境界斜率，心态档位不进判定公式），成功按配置奖励走既有通道、失败无奖无惩，也可收手离开无损；谨言慎行档（1–2 世）子池为空、连骰都不掷，未解锁档事件绝不出现，结算见 chooseOption 的 U-434 专属分支；U-437 借势/虚张声势：开辟据点落空后按配置概率（bluff-encounters.json，5%）以一桩「借势虚张」待决事件替换本步普通事件——全图随机呈现（不钉地点）、三个皮等权抽一（山匪拦路/别派弟子挑衅/妖修压境），无任何境界/宗门/地点门槛（未入宗门、宗门声望为 0 照常呈现）、无每世次数上限、呈现不计数、呈现本身不消耗月份/行动点/任何资源；弹窗三选固定（借势唬人/硬扛开打/转身退走），结算见 chooseOption 的 U-437 专属分支；未掷中时不掷此骰、流程逐字不变；U-439 时代事件：本世若是灵气潮汐世，修炼收益按时代倍率 ×1.5 放大（倍率链末端专属一乘、与仙命/奇物/宝术分开记账、日志明示），突破难度在 breakthroughCheckParams 按配置下调一档、突破失败走火入魔概率 ×1.5（封顶 0.3，与风险预览同源 backfireChanceFor）；遗迹开启世的时代挂钩在摆事件（presentDrawnEvent）与结算（chooseOption）两点，本动作流程不变；平世无任何变化；U-440 量劫链：本世当环尚未结算时，观摩灵宝落空后按配置概率（calamity-chain.json，6%）以一桩「量劫临世」待决事件替换本步普通事件——本世所处环由跨世链进度决定（四环固定顺序：龙汉初劫/巫妖量劫/封神之战/西游量劫，每世一环、四世一周期、轮回不清零），每世最多呈现一次，呈现本身不消耗月份/行动点/资源，弹窗二选（参与量劫/旁观其变），结算见 chooseOption 的 U-440 专属分支；本世当环已结算或未掷中时不掷此骰、流程逐字不变；U-441 避劫事件：借势落空后按配置概率（calamity-dodge.json，8%）以一桩「避劫」待决事件替换本步普通事件——居呈现链最末位（密度/路线之前）、呈现不消耗月份/行动点/资源，弹窗二选（运转身法躲劫一次 Q34 探索判定 / 硬扛不掷骰），结算见 chooseOption 的 U-441 专属分支；未掷中时不掷此骰、流程逐字不变；U-386 同地点收益衰减四档：本周（现实周、与组计数同一 weekKey 周期）在同一地点结算的探索际遇次数决定本地点际遇收益保留比例（第 1 次 100%、第 2 次 60%、第 3 次 35%、第 4 次起 15%，配置表 yield-decay.json），只作用于际遇的正向灵石/修为收益（chooseOption 主分支与加圈分支的结算口径），不改事件触发概率、不作用于与地点无关的奖励（委托/限时帖/连环任务/补给/刷图等）；第 25 批 U-117 蓝图：探索落定后同层掷「得蓝图」（未得蓝图按配置概率拾得一卷、跨世记 found）与「蓝图共鸣」（已解锁且本世未遇合的蓝图按配置概率现世：法宝走认主通道、功法走收录口），不占待决事件槽位；U-121 根骨窥伺：境界达门槛且根基感悟未在身、本世未护骨成功时按配置概率摆成待决事件（护骨迎战/舍骨保命，结算见 chooseOption 的 U-121 专属分支），未掷中或守卫不合时不掷骰、流程逐字不变。",
    request: z.object({ kind: z.enum(["cultivate", "breakthrough", "explore", "rest", "alchemy", "forge", "farm", "fish", "practice"]), trial: z.enum(["perfect", "good", "poor"]).optional() }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      const realms = realmsFor(state.settings);

      // 每周收益衰减：新的一周重置各组计数（参考《百世成仙》100/60/35/15%）。
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }

      if ((c.pendingEvent || c.tribulation || c.pendingImmortalFate) && args.kind !== "explore") {
        // 2026-11-18 自测修复：待决事件拦截不再静默，明示先处理待决事件。
        // U-415：渡劫进行中同属待决状态，一并在此拦下（提示文案由
        // notePendingEventBlock 按状态区分）。
        // U-419：仙命待选同属待决状态，一并在此拦下。
        notePendingEventBlock(state);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-381：路线进行中（节点待选或节点事件待决），日常行动一律不
      // 受理——先在路线卡上选节点（或收程放弃），免得路线状态与日常
      // 结算互相穿插。
      if (c.route) return toResponse(state);

      if (args.kind === "cultivate" || args.kind === "rest" || args.kind === "alchemy" || args.kind === "forge" || args.kind === "farm" || args.kind === "fish" || args.kind === "practice") {
        doSimpleAction(state, args.kind);
      }

      if (args.kind === "breakthrough") {
        const need = threshold(c.realmIdx, c.stageIdx);
        // 第 59 批 U-601：带伤不可冲关——疗伤期内（轻度走火
        // 入魔/定魂符救回后）只记明示日志、不扣行动点、不
        // 掷骰；休整一次闭关疗伤或静养满期后再来。此拦放在
        // 修为不足的静默返回之前：带伤者修为多半也被散去大
        // 半，若排其后，玩家只会撞上无声无息的没反应。
        if (deviationInjured(c)) {
          pushLog(state, c.lifeNo, "hint", `🩹 带伤难冲关：走火入魔的伤还没好（还须静养 ${(c.deviationInjuryUntil ?? 0) - c.totalMonths} 个月）——先休整一次闭关疗伤，或等伤期过去，再谈突破。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (c.cultivation < need || c.pendingEvent) return toResponse(state);
        // U-414：大境界突破的持丹门槛——下一步是大境界突破（境
        // 界序号递增）且丹药囊无破境丹时拦下并明示原因（缺丹 +
        // 指引禁地夺丹/坊市等既有来源），不扣行动点、不掷骰、不
        // 静默失败；小境界突破不走此门槛。破境丹的消耗点 U-415
        // 起改在渡劫成功、正式升境时（见 state.ts 的 conclude-
        // Tribulation）——判定成功但渡劫失败不消耗。
        const pillBlock = breakthroughPillBlockReason(state);
        if (pillBlock) {
          pushLog(state, c.lifeNo, "hint", pillBlock);
          await saveState(ctx, state);
          return toResponse(state);
        }
        const majorNext = isMajorBreakthroughNext(c, state.settings);
        // U-409：突破耗行动点 15（配置表）——修为已达门槛、真正
        // 掷骰之前扣点，成败都扣；点数不足明示原因、不掷骰。
        if (!spendActionPoints(state, "breakthrough")) { await saveState(ctx, state); return toResponse(state); }
        // UI-04/UI-15：突破难度与额外加成的组装收敛到 state.ts 的
        // breakthroughCheckParams（公式与数值见彼处注释）——突破
        // 风险预览与此处结算共用同一函数，预览数字与实掷同源。
        const btParams = breakthroughCheckParams(state, c);
        const brkFx = btParams.fx;
        let dc = btParams.dc;
        // Q17：破境丹/师父指点的破境助力在本次突破时消耗（组装
        // 参数时已按消耗前的值计入 extraBonus，此处清零）。
        c.breakBonus = 0;
        // U-415：连败保底计数快照（掷骰前）——判定成功时保底
        // modifier 会把计数清零；若这是大境界突破且随后渡劫失
        // 败，劫后结算按此快照恢复（渡劫失败不推进也不清空保
        // 底，见 TribulationState.breakFailsBefore）。
        const breakFailsBefore = c.breakFails;
        // U-569：连败保底走 modifier 链——难度减免（连败×5、封顶 20）与
        // 掷骰后的连败增减（失败 +1、成功清零）都由 breakthroughPityModifier
        // 在 rollCheck 内处理，生效难度以 roll.dc 为准；数值与改前一致。
        // Q34：突破系统骰面 d100（下限随境界、上限随机缘）。
        // U-419：突破类仙命的情境加成并入既有额外加成（与业力/
        // 破境助力同一构成，不动难度与骰面）；判定的是「下一次」
        // 突破——本次若是大突破，新仙命在渡劫胜后才选定，不回
        // 头影响本次判定。
        // 第 20 批 U-120/U-097：道境感悟（按档减难度、不消耗）
        // 与前世感悟（一次性、掷骰后消耗）同走 modifier 链——
        // 与突破预览（breakthroughPreviewFor）挂同一组 modifier，
        // 预览与实掷同源；两者皆无时与改前逐字不变。
        const insightDown = daoInsightDcDown(c.daoInsight ?? 0);
        const btModifiers = [breakthroughPityModifier(c)];
        if (insightDown > 0) btModifiers.push(daoInsightModifier(insightDown));
        if ((c.pastInsightCharges ?? 0) > 0) btModifiers.push(pastInsightModifier(c, REVIVAL_PATHS.pastInsightBreakDcDown));
        const roll = rollCheck(state, c, BREAKTHROUGH_CHECK.attr, dc, btParams.extraBonus, btModifiers, "normal", { system: "breakthrough" });
        dc = roll.dc;
        const success = roll.success;
        c.lastRoll = { label: "突破", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc, success, text: success ? "灵光贯通，境界松动！" : "关窍如铁，突破失败。", detail: roll.detail };
        if (success) {
          c.cultivation -= need;
          const before = realmText(c, state.settings);
          if (majorNext) {
            // U-415 渡劫仪式（U-414 挂点在此兑现）：大境界突破判
            // 定成功不直接升境——进入渡劫三段（雷劫来临 → 渡劫
            // 战 → 劫后结算，推进走 tribulation 动作，结算在
            // state.ts 的 settleTribulationFight / concludeTri-
            // bulation）。升境、破境丹消耗（U-415 改点：渡劫成
            // 功、正式升境时才消耗）、任务推进与法宝对齐全部推
            // 迟到劫后结算的升境单一路径（ascendAfterBreak-
            // through）；渡劫失败则修为退回、保底恢复、停在大
            // 圆满（见 concludeTribulation）。渡劫状态自此进入
            // 待决拦截（notePendingEventBlock），进存档可续。
            const tribDef = tribulationFor(c.realmIdx + 1);
            c.tribulation = { phase: "arrival", targetRealmIdx: c.realmIdx + 1, spentCultivation: need, breakFailsBefore, won: false };
            pushLog(state, c.lifeNo, "breakthrough", `突破判定已过：${before} 的关窍应声而开，境界之门近在咫尺——但门外雷云汇聚，天劫将至。判定明细：${roll.detail.text}${formatModifierTrace(roll.detail.modifierTrace) ? `（${formatModifierTrace(roll.detail.modifierTrace)}）` : ""}。渡过雷劫，方成${realms[c.realmIdx + 1]?.name ?? ""}境。`);
            if (tribDef) pushLog(state, c.lifeNo, "event", `⚡ 雷劫来临 —— ${tribDef.intro}`);
          } else {
            // 小境界突破：判定成功即升境（无渡劫），升境结算走
            // 单一路径 ascendAfterBreakthrough（与渡劫胜后的升
            // 境同一实现）。
            ascendAfterBreakthrough(state, c);
            pushLog(state, c.lifeNo, "breakthrough", `突破成功：${before} → ${realmText(c, state.settings)}！判定明细：${roll.detail.text}${formatModifierTrace(roll.detail.modifierTrace) ? `（${formatModifierTrace(roll.detail.modifierTrace)}）` : ""}。`);
            // U-407：突破成功，推进连环任务当前阶段的「突破」目标。
            bumpQuests(state, "breakthrough", {});
            // U-618：突破跨境后，封存中的本命法宝可能就此达门槛——统一
            // 对齐（自动解封补加成并记日志），与修为进阶同一入口。
            syncArtifactGate(state, c);
            if (c.realmIdx === realms.length - 1 && c.stageIdx === 3) {
              pushLog(state, c.lifeNo, "breakthrough", "已至此界之巅——再进一步，便是渡劫飞升。（本团当前以此为顶点）");
            }
          }
        } else {
          // 连败计数已由保底 modifier 的 afterRoll +1（见上方 rollCheck 调用）。
          // Q10 中等偏虐：突破失败有 15% 概率走火入魔当场陨落（U-573：种子化判定，概率仍为 15%；
          // UI-04/UI-15 起概率出自检定配置表 BREAKTHROUGH_CHECK.backfireChance，与风险预览同一常量）。
          // U-439：灵气潮汐世走火概率按时代倍率 ×1.5（封顶见配置表）——经
          // backfireChanceFor 与风险预览同源读取，平世/遗迹世即原 15%。
          const backfire = rngForNext(state, "breakthrough:backfire").chance(backfireChanceFor(c));
          // U-617：渡劫护持类法宝（混元渡劫伞）——走火将发时按配置
          // 概率挡下，改按普通失败结算；护持掷骰走独立种子流，只在
          // 走火已触发且持有已认主的该宝时才掷，15% 概率逐字不变。
          const shielded = backfire && !!brkFx?.backfireShieldChance && rngForNext(state, "breakthrough:shield").chance(brkFx.backfireShieldChance);
          if (backfire && !shielded) {
            // 第 59 批 U-601：走火入魔分轻重——分级掷骰走只读
            // 快照种子（存档 id + 世号 + 累计月份），不取全局
            // rngSeq、不挤动既有随机序列。轻度（1 − heavy-
            // ChancePct）：重伤 + 修为折损 + 疗伤期，不死；
            // 重度：仍按 Q12 魂飞魄散——但 U-602 持有定魂符
            // 时自动消耗一张抢救（每次走火限救一次）：不
            // 死、只损修为并落疗伤期。
            const sevRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "breakthrough:deviation-severity", c.totalMonths));
            const heavy = sevRng.next() * 100 < DEVIATION.heavyChancePct;
            // 疗伤期自本回突破耗时走完之后起算（不被突破自
            // 身的 6 个月吃掉），与日志「接下来 N 个月」同口径。
            const injuryUntil = c.totalMonths + timeCostMonths("breakthrough") + DEVIATION.injuryMonths;
            if (!heavy) {
              const hpLoss = Math.floor(c.maxHp * DEVIATION.lightHpLossPct / 100);
              c.hp = Math.max(1, c.hp - hpLoss);
              const cultLoss = Math.floor(c.cultivation * DEVIATION.lightCultivationLossPct / 100);
              c.cultivation -= cultLoss;
              c.deviationInjuryUntil = injuryUntil;
              pushLog(state, c.lifeNo, "breakthrough", `突破失败，灵气逆冲经脉——走火入魔（轻度）！判定明细：${roll.detail.text}${formatModifierTrace(roll.detail.modifierTrace) ? `（${formatModifierTrace(roll.detail.modifierTrace)}）` : ""}。这一回魔念只擦着经脉过去：气血 −${hpLoss}、修为折损 ${cultLoss} 点，重伤在身——接下来 ${DEVIATION.injuryMonths} 个月不可修炼、不可再冲关，须闭关疗伤（休整一次即可静养痊愈）。`);
              gainDemonTendency(state, ATTRITION.demon.backfireSurviveGain, `轻度走火入魔，活了下来——你在鬼门关前与心魔照了一面，入魔倾向 +${ATTRITION.demon.backfireSurviveGain}`);
            } else if ((c.soulTalismans ?? 0) > 0) {
              c.soulTalismans = (c.soulTalismans ?? 0) - 1;
              c.hp = Math.max(1, Math.floor(c.maxHp * DEVIATION.talisman.rescueHpPct / 100));
              const cultLoss = Math.floor(c.cultivation * DEVIATION.talisman.rescueCultivationLossPct / 100);
              c.cultivation -= cultLoss;
              c.deviationInjuryUntil = injuryUntil;
              pushLog(state, c.lifeNo, "breakthrough", `突破失败，灵气逆冲经脉——走火入魔（重度）！判定明细：${roll.detail.text}${formatModifierTrace(roll.detail.modifierTrace) ? `（${formatModifierTrace(roll.detail.modifierTrace)}）` : ""}。魂影将散之际，怀中「${DEVIATION.talisman.name}」自行燃起——符光裹住残魂，把你从魂飞魄散的边上抢了回来（定魂符 −1，余 ${c.soulTalismans} 张）：气血只余 ${c.hp} 点、修为折损 ${cultLoss} 点，重伤在身，须闭关疗伤（${DEVIATION.injuryMonths} 个月内不可修炼/突破，休整一次即痊愈）。`);
              gainDemonTendency(state, ATTRITION.demon.backfireSurviveGain, `重度走火入魔被定魂符抢下——你在鬼门关前与心魔照了一面，入魔倾向 +${ATTRITION.demon.backfireSurviveGain}`);
            } else {
              c.hp = 0;
              pushLog(state, c.lifeNo, "breakthrough", `突破失败，灵气逆冲经脉——走火入魔！判定明细：${roll.detail.text}${formatModifierTrace(roll.detail.modifierTrace) ? `（${formatModifierTrace(roll.detail.modifierTrace)}）` : ""}。`);
            }
          } else {
            c.hp = Math.max(1, c.hp - BREAKTHROUGH_CHECK.failHpLoss); c.cultivation = Math.floor(c.cultivation / 2);
            pushLog(state, c.lifeNo, "breakthrough", `突破失败，经脉受损，修为折半。判定明细：${roll.detail.text}${formatModifierTrace(roll.detail.modifierTrace) ? `（${formatModifierTrace(roll.detail.modifierTrace)}）` : ""}。已连败 ${c.breakFails} 次，下次突破难度 −${breakthroughPityReduction(c.breakFails)}（保底）。${shielded ? "混元渡劫伞在头顶张开，替你挡下了走火入魔那一劫——只余经脉受损。" : ""}`);
            // 第 27 批 U-129：走火被挡下、活下来——那一瞬与心
            // 魔照过面，入魔倾向按配置入账（确定性加分）。
            if (shielded) gainDemonTendency(state, ATTRITION.demon.backfireSurviveGain, `走火入魔将发未发、被法宝挡下——你在鬼门关前与心魔照了一面，入魔倾向 +${ATTRITION.demon.backfireSurviveGain}`);
          }
        }
        // 第 26 批 U-110：突破小游戏（客户端心神考验：时机/
        // 蓄力/多段命中）的结算——只在大境界突破且客户端带
        // 回成绩时生效：判定阈值与骰面一字未动，小游戏只定
        // 奖惩：完美且判定通过 → 寿元大增（配置年数）；失
        // 手（poor）→ 走火前功尽弃：本境积攒修为尽散 + 气
        // 血按配置比例受损（不致死、不走死亡流程）。走火入
        // 魔已陨落（hp=0）时不再叠加。成绩为 good 时无奖无
        // 惩、与未玩小游戏逐字一致。
        if (majorNext && args.trial && c.hp > 0) {
          if (args.trial === "perfect" && success) {
            c.lifespan += ATTRITION.trial.perfectLifespanYears;
            pushLog(state, c.lifeNo, "breakthrough", `🎯 心神考验 · 完美：三段蓄力皆落在金痕正中，心神与关窍严丝合缝——这一场突破走得圆满，寿元上限 +${ATTRITION.trial.perfectLifespanYears} 年（现 ${c.lifespan} 年）。小游戏只定奖惩：判定仍是那一颗 d100，过的终究是你自己的道。`);
          } else if (args.trial === "perfect") {
            pushLog(state, c.lifeNo, "breakthrough", "🎯 心神考验 · 完美：三段蓄力皆中金痕，心神无懈可击——可关窍终究没开。考验赢了，判定没过：完美只在判定通过时兑现寿元，这一场，权当把心磨得更亮了。");
          } else if (args.trial === "poor") {
            const lostCult = c.cultivation;
            c.cultivation = 0;
            const hpLoss = Math.floor(c.maxHp * ATTRITION.trial.poorHpLossPct / 100);
            c.hp = Math.max(1, c.hp - hpLoss);
            pushLog(state, c.lifeNo, "breakthrough", `🎯 心神考验 · 失手：蓄力三段皆偏，心神先乱、灵气跟着逆冲——走火！本境积攒的修为 ${lostCult} 点前功尽弃、尽数散去，气血 −${hpLoss}（走火不致死，命还在，路还得重走）。小游戏只定奖惩：判定阈值一字未动，乱的是心，不是规矩。`);
          }
        }
        // 第 21 批 U-091：一次突破尝试（无论成败、是否入渡
        // 劫）就是一回历劫——劫力按配置入账（走火入魔当场陨
        // 落者气血已归零、不入账：魂飞魄散，劫力无从保起）。
        if (c.hp > 0) gainTribulationPower(state, MEMORY_ANCHORS.tribulationPower.gains.breakthrough, "冲关突破");
        // U-608：突破耗时按细时钟配置表（breakthrough，配置表定 6 月）。
        advanceActionMonths(state, "breakthrough");
        checkDeath(state, "突破时走火入魔");
      }

      if (args.kind === "explore") {
        if (c.pendingEvent || c.tribulation || c.pendingImmortalFate) {
          notePendingEventBlock(state);
          await saveState(ctx, state);
          return toResponse(state);
        }
        // U-409：探索耗行动点 10（配置表）——出门之前扣点；点数
        // 不足明示原因、不推进时钟、不触发任何探索钩子。
        if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
        // U-608：探索耗时按细时钟配置表（explore，草稿 3 月）——出门
        // 历练本身耗时，在触发判定（拾蛋/寻仇/遗藏/路线）之前先推进；
        // 路线节点各自的耗时（战斗/休息节点）仍按各自的动作键另计，
        // 事件抉择结算（chooseOption）本身不再另计耗时。
        advanceActionMonths(state, "explore");
        // U-418：这一步探索落定，纵深步数 +1（计数与入档日志见
        // state.ts 的 advanceExploreDepth）——本步随后的各触发支
        // （寻仇摆事件、秘境、路线节点与路线事件）都按入档后的
        // 档位挂钩；安静一步同样计数（步数只认「探索了」这件事，
        // 不认结果）。随机探索/翻格不绑地点，不计纵深。
        advanceExploreDepth(state);
        // U-471：这一步探索落定，推进任务大厅的「探索」类任务。
        bumpHallTasks(state, "explore");
        // U-416：灵力失衡时，本次探索先按配置概率掷一次灵力暴走
        // ——暴走摆成待决事件后，本程其余探索分支（遗藏 / 秘境 /
        // 密度 / 路线）本就以 !c.pendingEvent 为前提、自然让位；
        // 寻仇分支的掷骰在下方一并补上同一守卫（旧路径下此处待
        // 决恒为空，补守卫不改既有行为）。
        maybeTriggerRampage(state);
        // U-393 封印之蛋：探索时当前地点埋有未拾之蛋时，按配置概率
        // 随机现身、当场拾取记入跨世收集进度（集齐门槛另行换出前世
        // 遗藏线索，见 state.ts maybeFindSealedEgg）。拾取不占待决
        // 事件槽位，发生在寻仇/遗藏/路线三支之前，不改三支的触发
        // 与结算规则；本地点无蛋或蛋已拾得时不掷骰、不留痕。
        maybeFindSealedEgg(state);
        // 第 21 批 U-083：每世失物——本世失物藏在当前地点时，
        // 按配置概率在探索中现身、找回拼回一段前世身份（与封
        // 印之蛋同层：不占待决事件槽位、不改其余探索分支；不
        // 在藏处或已找回时不掷骰、不留痕，见 state.ts 的
        // maybeFindLostItem）。
        maybeFindLostItem(state);
        // 第 23 批 U-098：忘情水触景——当前地点正是本世一处
        // 触景地时，封印的记忆当场恢复一段（与失物同层：不
        // 占待决事件槽位；不在触景地或已尽复时不留痕，见
        // state.ts 的 maybeRestoreWangqing）。
        maybeRestoreWangqing(state);
        // Q18：仇怨够深的仇敌会主动寻仇——探索时三成概率被堵个正着。
        // U-416 补守卫：灵力暴走刚摆成待决事件时寻仇不再抢槽（旧
        // 路径下进入本段时待决恒为空，此守卫不改既有行为）。
        // U-187 宗门庇护：已入宗门者，仇敌忌惮宗门巡逻，寻仇概
        // 率按配置倍率下调（三成 → 一成五）；未入宗门时倍率不适
        // 用、概率逐字不变。掷骰仍是同一条种子流、同一次调用。
        const nemesis = c.relations.find((r) => r.kind === "enemy" && r.bond >= 30);
        const ambushChance = (c.sectRankId ? 0.3 * SECT_SHELTER.ambushChanceMult : 0.3) * postureAmbushMult(c);
        if (!c.pendingEvent && nemesis && rngForNext(state, "explore:ambush").chance(ambushChance)) {
          // U-563：寻仇难度公式出自检定配置表（checks.ts 的 AMBUSH_CHECK）。
          const dc = ambushDcFor(c.realmIdx, nemesis.bond);
          // U-418：纵深档非浅层时，寻仇三选项难度同按探索上浮
          // （记在待决选项里，结算读待决 dc、所见即所用），回报
          // 倍率快照落 depth 字段（获胜缴获结算时放大）。
          const depthTier = exploreDepthTierOf(c);
          const depthDc = depthTier.exploreDcBonus;
          c.pendingEvent = {
            id: `ambush:${nemesis.npcId}`, title: "仇敌寻仇", art: "tribulation",
            desc: `你刚踏出没几步，${nemesis.name}便从暗处转了出来，兵刃半出鞘：「${nemesis.note}这笔账，今日算算。」仇怨 ${nemesis.bond}，躲是躲不过去了。${depthDc > 0 ? ` 🌊 纵深${depthTier.name}：连探至此，此地的仇敌也更难缠（难度 +${depthDc}），胜了夺宝回报按 ×${depthTier.rewardMult} 放大。` : ""}`,
            ...(depthDc > 0 || depthTier.rewardMult > 1 ? { depth: { tierName: depthTier.name, rewardMult: depthTier.rewardMult } } : {}),
            options: [
              { label: "拔剑迎战", hint: "战力检定 · 胜则仇怨大减", attr: "might", dc: dc + depthDc },
              { label: "破财消灾", hint: "机缘检定 · 赔一笔灵石了事", attr: "fortune", dc: ambushOptionDcFor(dc, "pay") + depthDc },
              { label: "转身遁走", hint: "体魄检定 · 逃得掉就不亏", attr: "body", dc: ambushOptionDcFor(dc, "flee") + depthDc },
            ],
          };
          pushLog(state, c.lifeNo, "social", `⚔️ 仇敌寻仇：${nemesis.name}堵住了你的去路（仇怨 ${nemesis.bond}）。${depthDc > 0 ? `纵深${depthTier.name}：难度 +${depthDc}。` : ""}`);
        }
        // 前世遗藏：到藏宝地点探索必定触发取回（隔多世仍有效）。
        // U-422：veiled 的随机埋点遗藏不在此列（走下方察觉/挖掘
        // 链）；此处只认既有口径的遗藏（玩家主动埋下与旧存档遗
        // 藏），必定取回逐字不变。
        const buriedHere = !c.pendingEvent ? state.buried.find((b) => b.locationId === c.locationId && b.buriedLife !== c.lifeNo && !b.veiled) : undefined;
        // U-422 随机埋点遗藏：埋点就在此地时，先掷一次「察觉」
        // （种子流 explore:cache-notice，概率按线索档位查配置
        // 表）——察觉到了才摆挖掘待决事件、本步探索就此让位；
        // 没察觉到则不掷出任何痕迹、本步探索照常往下走（密封
        // 线索/密度/路线等一如平常），遗藏仍在原地等下一次。
        const veiledHere = !c.pendingEvent && !buriedHere ? state.buried.find((b) => b.locationId === c.locationId && b.buriedLife !== c.lifeNo && b.veiled) : undefined;
        const cacheNoticed = !!veiledHere && rngForNext(state, "explore:cache-notice").chance(cacheNoticeChancePct(veiledHere.clueTier) / 100);
        if (buriedHere) {
          const tr = treasureById(buriedHere.treasureId);
          c.pendingEvent = {
            id: "buried_find", title: "前世遗藏", art: "cave",
            desc: `你在${buriedHere.locationName}的隐秘处发现了前世（第${buriedHere.buriedLife}世）埋下的「${buriedHere.treasureName}」——${tr?.desc ?? ""}藏器于野，隔世仍在。`,
            options: [{ label: "取出遗藏", hint: "前世所埋 · 必定取回", attr: "fortune", dc: 0 }],
          };
          pushLog(state, c.lifeNo, "event", `发现前世遗藏：第${buriedHere.buriedLife}世埋下的「${buriedHere.treasureName}」。`);
        } else if (veiledHere && cacheNoticed) {
          const tr = treasureById(veiledHere.treasureId);
          const clueDef = cacheClueAt(veiledHere.locationId);
          c.pendingEvent = {
            id: `buried_dig:${veiledHere.buriedLife}:${veiledHere.treasureId}`, title: "前世遗藏 · 埋点", art: "cave",
            desc: `你在${veiledHere.locationName}${clueDef ? clueDef.feature : "一处隐秘地标"}左近停下脚步——心头那缕前世感应骤然清晰：土层之下隐隐有封印灵光，正是第${veiledHere.buriedLife}世埋下的「${veiledHere.treasureName}」。${tr?.desc ?? ""}埋点已寻见，只是封印未解，掘开还得过一道机缘判定；掘不开也不打紧——遗藏不会跑，感应只会更清晰。`,
            options: [
              { label: "掘开埋点", hint: "探索判定 · 机缘 · 掘开即取回遗藏", attr: "fortune", dc: cacheDigDcFor(c.realmIdx) },
              { label: "记下方位，先不挖", hint: "不判定 · 遗藏留在原地，下次探索再来", attr: "fortune", dc: 0 },
            ],
          };
          pushLog(state, c.lifeNo, "event", `察觉前世遗藏埋点：在${veiledHere.locationName}寻见了第${veiledHere.buriedLife}世埋下的「${veiledHere.treasureName}」的埋点——封印未解，掘开还得过一道判定。`);
        } else if (!c.pendingEvent && state.sealedEggs?.revealed && state.sealedEggs.revealed.locationId === c.locationId) {
          // U-393：封印之蛋线索标出的无主前世遗藏就在此地——探索即
          // 循线寻见，摆成与 buried_find 同形的待决事件（必定取回、
          // 取回时才按既有遗藏 effect 结算；线索本身不发奖励）。既
          // 有遗藏（buriedHere）优先于它，两者不会同地点同世并存争
          // 槽位时以既有遗藏为准。
          const rv = state.sealedEggs.revealed;
          const tr = treasureById(rv.treasureId);
          c.pendingEvent = {
            id: "sealed_cache", title: "前世遗藏 · 线索所指", art: "cave",
            desc: `封印之蛋的线索把你引到${rv.locationName}的隐秘处——果然有一处无主的前世遗藏「${rv.treasureName}」沉睡于此。${tr?.desc ?? ""}线索只给了方位，宝物还得亲手取。`,
            options: [{ label: "取出遗藏", hint: "线索所指 · 必定取回", attr: "fortune", dc: 0 }],
          };
          pushLog(state, c.lifeNo, "event", `线索应验：在${rv.locationName}寻见了无主前世遗藏「${rv.treasureName}」。`);
        } else if (!c.pendingEvent) {
          // U-401 秘境探索：身处三界秘境时，先判定隐藏 Boss 现身
          // （前置已触发且未击败才掷，见 maybeSecretRealmBoss），
          // 再判定固定掉落槽（丹药/典籍逐槽按配置概率掷，命中即
          // 领、本次探索就此结算，替代普通事件触发，见
          // maybeSecretRealmSlot）；两支都落空才照旧走下方密度/
          // 路线流程。非秘境地点两支都不掷骰，流程与改前逐字一致。
          if (maybeSecretRealmBoss(state)) {
            // Boss 已现身摆成待决事件，本次探索到此为止。
          } else if (maybeSecretRealmSlot(state)) {
            // 固定掉落槽已领取，本次探索到此为止。
          } else if (maybePresentPerilEncounter(state)) {
            // U-420：高危地点的致命际遇已摆成待决事件（替换本步
            // 普通事件），本次探索到此为止；非高危地点与未掷中
            // 时不进此支，流程与改前逐字一致。
          } else if (maybePresentHeritageContest(state)) {
            // U-428：险地传承争夺已摆成待决事件（替换本步普通
            // 事件），本次探索到此为止；未达元婴（U-417 锁）、
            // 非高危五区、本世已应战过或未掷中时不进此支，流程
            // 与改前逐字一致。
          } else if (maybePresentHunt(state)) {
            // U-430：猎杀夺宝已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；未达元婴（U-417 锁，与
            // U-428 同档）、本地点无遗种出没或未掷中时不进此
            // 支，流程与改前逐字一致。猎杀可重复呈现、无每世
            // 一次闸门（与 U-428 相区分）。
          } else if (maybePresentGambleNode(state)) {
            // U-421：高风险探索节点已摆成待决事件（替换本步普通
            // 事件），本次探索到此为止；未掷中或本世呈现次数已
            // 满时不进此支，流程与改前逐字一致。
          } else if (maybePresentRelicSite(state)) {
            // U-425：遗府探秘已摆成待决事件（替换本步普通事件），
            // 本次探索到此为止；非遗府地点、已探过或未掷中时不
            // 进此支，流程与改前逐字一致。
          } else if (maybePresentCaveEncounter(state)) {
            // U-426：前人洞府奇遇已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；未掷中或本世得因果已达上
            // 限时不进此支，流程与改前逐字一致。与 U-425 在其
            // 地点互不占用呈现位：遗府先行、落空才轮到奇遇。
          } else if (maybePresentFormEvent(state)) {
            // U-427：非人形态专属事件已摆成待决事件（替换本步
            // 普通事件），本次探索到此为止；人形世恒不进此支
            //（守卫先看形态、连骰都不掷），非人世未掷中时不进
            // 此支，流程与改前逐字一致。
          } else if (maybePresentWonder(state)) {
            // U-429：奇物现世已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；已融入奇物（每世限融一
            // 件，守卫先看 wonderId、连骰都不掷）或未掷中时不
            // 进此支，流程与改前逐字一致。
          } else if (maybePresentSpiritTreasure(state)) {
            // U-442：观摩灵宝已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；四件灵宝皆已观摩（守卫
            // 先看 spiritViewed、连骰都不掷）或未掷中时不进
            // 此支，流程与改前逐字一致。呈现链按用户定案排
            // 在奇物现世之后。
          } else if (maybePresentCalamityChain(state)) {
            // U-440：量劫临世已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；本世当环已结算（守卫
            // 先看链状态、连骰都不掷）或未掷中时不进此支，
            // 流程与改前逐字一致。呈现链排在观摩灵宝之后。
          } else if (maybePresentLegendWitness(state)) {
            // U-431：旁观大事件已摆成待决事件（替换本步普通
            // 事件），本次探索到此为止；第一世（无前世可旁
            // 观，守卫先看 lives、连骰都不掷）、传说全见证完
            // 或未掷中时不进此支，流程与改前逐字一致。
          } else if (maybePresentCorpseCredential(state)) {
            // U-432：借尸凭据现世已摆成待决事件（替换本步普通
            // 事件），本次探索到此为止；已持有凭据（单槽已
            // 占，守卫先看 corpseCredential、连骰都不掷）或未
            // 掷中时不进此支，流程与改前逐字一致。
          } else if (maybePresentRetroChance(state)) {
            // U-433：回溯之机现世已摆成待决事件（替换本步普通
            // 事件），本次探索到此为止；机会已攒满（守卫先看
            // retroChances、连骰都不掷）或未掷中时不进此支，
            // 流程与改前逐字一致。
          } else if (maybePresentMindsetEvent(state)) {
            // U-434：心态际遇已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；谨言慎行档（1–2 世，子
            // 池为空，守卫先算池、连骰都不掷）或未掷中时不进
            // 此支，流程与改前逐字一致。
          } else if (maybePresentPassage(state)) {
            // 第 50 批 U-452：图谱事件已摆成待决事件（替换本
            // 步普通事件），本次探索到此为止；正在走图或未
            // 掷中时不进此支，流程与改前逐字一致。
          } else if (maybePresentStronghold(state)) {
            // U-436：开辟据点已摆成待决事件（替换本步普通事
            // 件），本次探索到此为止；非边荒三地（守卫先看地
            // 点、连骰都不掷）、据点已满 3 处或未掷中时不进此
            // 支，流程与改前逐字一致。
          } else if (maybePresentBluffEncounter(state)) {
            // U-437：借势/虚张声势已摆成待决事件（替换本步
            // 普通事件），本次探索到此为止；未掷中时不进此
            // 支，流程与改前逐字一致。借势无任何门槛（不查
            // 境界/宗门/地点、无每世上限），居呈现链末位，
            // 不改变任何邻居的概率与次序。
          } else if (maybePresentDodgeCalamity(state)) {
            // U-441：避劫事件已摆成待决事件（替换本步普通
            // 事件），本次探索到此为止；未掷中时不进此支，
            // 流程与改前逐字一致。避劫居呈现链最末位（借势
            // 之后、密度/路线之前），不改变任何邻居的概率
            // 与次序。
          } else {
          // U-399 探索事件密度：寻仇/遗藏/线索三支优先触发都落空
          // 后、踏上路线之前，先按当前地点的事件密度（配置表
          // explore-tuning.json 的 density）掷一次（种子流
          // explore:density）——未命中则为安静一步：记一条无事发
          // 生的日志，探索耗时（上方已推进的 3 个月）照常、不踏路
          // 线。密度只影响触发频率：命中后走的路线与事件流程（牌
          // 堆、避开最近 3 个、Q34 探索 d80、U-377 代价选项）与改
          // 前逐字一致；封印之蛋等探索附带钩子在密度掷之前已照旧
          // 掷过，不受命中与否影响。
          const tuning = exploreTuningFor(c.locationId);
          if (tuning && !rngForNext(state, "explore:density").chance(tuning.density)) {
            const locName = locById(c.locationId)?.name ?? c.locationId;
            pushLog(state, c.lifeNo, "event", `🍃 在「${locName}」一带走了一圈，一路无话，并无异事——只有山风与自己的脚步声。`);
            // U-399 修正（2026-11-20 审计）：探索附带钩子每次探索
            // 都掷、不受密度命中与否影响——安静一步同样独立掷一
            // 遍与际遇结算尾巴（chooseOption 成功分支）相同的三
            // 掷：U-396 功法残页（drop:page）/ U-464 拾矿
            // （drop:ore）/ U-620 法宝掉落（drop:artifact），各自
            // 独立种子流、概率与结算口径与尾巴逐字一致。掷中照常
            // 发奖并由各钩子自记日志；三掷皆空本步才是纯安静一步
            // （无奖惩、3 个月耗时照常）。此前安静步直接跳过这三
            // 掷，密度越低漏掉的掉落机会越多，与原需求第 2 条相悖。
            maybeDropTechniquePage(state);
            maybeDropOre(state);
            maybeDropArtifact(state);
          } else if (maybePresentResonanceEncounter(state)) {
            // U-416：四象共鸣牵引——本程普通探索被替换为共鸣奇遇
            //（待决事件已摆好），不踏路线；未命中替换时照旧走下
            // 方路线分支。
          } else {
            // U-381 分叉地图路线选择：普通探索不再直接抽事件——寻仇与
            // 遗藏两支优先触发都落空后，改为踏上分叉路线（共 5 层、每
            // 层三选一节点），由 chooseRouteNode 按节点类型触发战斗/
            // 精英/事件/商店/休息；其中「事件」节点才走牌堆抽取
            // （presentDeckEvent，抽牌与结算口径与原探索逐字一致）。
            // 牌堆模型（U-576）与抽取口径保持可用，路线层只决定下一步
            // 触发哪一类。
            startRoute(state, c);
          }
          }
        }
        // 第 25 批 U-117/U-121 探索附带钩子（置于探索分支最末
        // 尾、本动作其后再无掷骰——共享种子序号不被挤动，既有
        // 探索序列逐字不变）：蓝图两支先掷「得蓝图」（池中尚
        // 有未得蓝图时按配置概率拾得一卷、跨世记 found），再
        // 掷「蓝图共鸣」（已解锁且本世未遇合的蓝图按配置概率
        // 现世遇合发宝/授法）；根骨窥伺（U-121）境界达门槛、
        // 感悟未在身、本世未护骨成功且本步未摆出其他待决事件
        // /未踏路线时，按配置概率摆成待决事件（护骨迎战/舍
        // 骨保命）。三支都不占既有分支的触发位、无可掷时不留
        // 痕（见 state.ts 的 maybeFindBlueprint / maybeBlue-
        // printResonance / maybePresentRootLoss）。
        maybeFindBlueprint(state);
        maybeBlueprintResonance(state);
        maybePresentRootLoss(state);
        // 第 26 批 U-127 探索附带钩子（置于全部分支最末尾、
        // 其后再无掷骰，既有序列逐字不变）：道经残卷拾得
        // （持有未满上限时按配置概率拾一卷、跨世随魂保留，
        // 见 state.ts 的 maybeFindDaoScroll）。
        maybeFindDaoScroll(state);
        // 第 27 批 U-100 探索附带钩子（同置最末尾、其后再无
        // 掷骰）：息壤拾得（本世持有未满上限时按配置概率拾
        // 一份，见 state.ts 的 maybeFindRevivalSoil）。
        maybeFindRevivalSoil(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  tribulation: defineAction({
    description: "渡劫仪式推进（U-415）：大境界突破判定成功后进入渡劫三段——face 迎劫（雷劫来临叙事段 → 渡劫战段）、fight 迎战雷劫化身（按目标境界配表的化身，走 Q34 斗法 d20 链，败北伤势照常但不致死、不触发任何惩罚链）、conclude 领受劫果（劫后结算：胜则正式升境并在此刻消耗破境丹 1 颗，败则退回本境大圆满、修为全额退回、破境丹不消耗、连败保底按进入渡劫前快照不变）；三段都不另耗月份与行动点（成本已含在突破动作里），渡劫状态进存档可中断续走，未了结前其他动作按待决口径一律拦截。",
    request: z.object({ step: z.enum(["face", "fight", "conclude"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead || !c.tribulation) return toResponse(state);
      const trib = c.tribulation;
      const def = tribulationFor(trib.targetRealmIdx);
      const targetName = realmsFor(state.settings)[trib.targetRealmIdx]?.name ?? "";
      if (args.step === "face") {
        if (trib.phase !== "arrival" || !def) return toResponse(state);
        trib.phase = "battle";
        pushLog(state, c.lifeNo, "event", `⚡ 迎劫：你立于雷海正中，抬头直面「${def.name}」——退无可退，唯有一战。胜之，${targetName}境门为你而开；败了，也不过退回大圆满，雷劫不取你性命。`);
      } else if (args.step === "fight") {
        if (trib.phase !== "battle") return toResponse(state);
        settleTribulationFight(state);
      } else {
        if (trib.phase !== "settle") return toResponse(state);
        concludeTribulation(state);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  chooseImmortalFate: defineAction({
    description: "选定仙命（U-419）：大境界突破渡劫成功、正式升境后进入三选一待选——从已抽定的 3 条候选中选定一条（fateId 必须在候选内，否则不受理、状态不动），选定即生效并替换上一境的仙命，直至下次大境界突破；无代价、不耗月份与行动点（突破流程的收尾段，成本已含在突破动作里）；行动点类仙命选定当下即补同额行动点，此后每年跨年回满时叠加；待选未选定前其他动作按待决口径一律拦截，不存在无出口状态。",
    request: z.object({ fateId: z.string().min(1).max(64) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead || !c.pendingImmortalFate) return toResponse(state);
      const pending = c.pendingImmortalFate;
      if (!pending.options.includes(args.fateId)) return toResponse(state);
      const def = immortalFateById(args.fateId);
      if (!def) return toResponse(state);
      const prev = immortalFateDefOf(c);
      c.immortalFate = { id: def.id, realmIdx: pending.targetRealmIdx };
      c.pendingImmortalFate = null;
      const targetName = realmsFor(state.settings)[pending.targetRealmIdx]?.name ?? "";
      pushLog(state, c.lifeNo, "breakthrough", `✨ 仙命选定：你择了「${def.name}」——${def.effectText}。${prev && prev.id !== def.id ? `上一境的仙命「${prev.name}」就此更替。` : ""}此命随身生效，直至下次大境界突破（${targetName}境的突破流程至此收尾）。`);
      // U-419：行动点类仙命选定当下即补同额（此后每年回满叠加，
      // 见 state.ts 的 settleActionPointYear）；补点只动余量。
      if (def.channel === "actionPoints") {
        c.actionPoints += def.value;
        pushLog(state, c.lifeNo, "breakthrough", `仙命「${def.name}」当下生效：行动点 +${def.value}（现有 ${c.actionPoints} 点），此后每年回满时同样 +${def.value}。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  chooseRealmTrait: defineAction({
    description: "选定境界特性（U-115）：大境界突破渡劫成功、正式升境后与仙命同时摆出的三选一——从已抽定的候选中选定一条（traitId 必须在候选内，否则不受理、状态不动），选定即生效并替换上一境的特性，直至下次大境界突破；无代价、不耗月份与行动点；寿元类特性（延龄）选定当刻把寿元上限加上；待选未选定前其他动作按待决口径一律拦截（排在仙命待选之后），不存在无出口状态。",
    request: z.object({ traitId: z.string().min(1).max(64) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead || !c.pendingRealmTraits) return toResponse(state);
      const pending = c.pendingRealmTraits;
      if (!pending.options.includes(args.traitId)) return toResponse(state);
      const def = realmTraitById(args.traitId);
      if (!def) return toResponse(state);
      const prev = realmTraitDefOf(c);
      c.realmTraitId = def.id;
      c.pendingRealmTraits = null;
      pushLog(state, c.lifeNo, "breakthrough", `🌿 境界特性选定：你择了「${def.name}」——${def.effectText}。${prev && prev.id !== def.id ? `上一境的特性「${prev.name}」就此更替。` : ""}此特性随身生效，直至下次大境界突破时更替（与仙命并行、各自独立）。`);
      // U-115：寿元类特性选定当刻落定（一次性加寿元上限，
      // 不随更替收回——延龄是踏入新境那一刻命火旺了一分）。
      if (def.channel === "lifespanYears") {
        c.lifespan += def.value;
        pushLog(state, c.lifeNo, "breakthrough", `特性「${def.name}」当下生效：寿元上限 +${def.value} 年（现有 ${c.lifespan} 年）。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  randomExplore: defineAction({
    description: "随机探索（U-402）：远征/探秘/试炼塔三类通用随机探索，不绑定任何地点——点入即一次探索行动，耗时与地点探索同为 3 个月（细时钟 explore 键），从该类独立事件子池（每类 8 桩）抽一桩摆成待决事件，走既有 chooseOption 结算（Q34 探索 d80、U-377 代价选项照常、难度按机缘档位随境界缩放）；产出只有普通资源（远征偏灵石、探秘附赠矿石/残页/丹药等已有材料、试炼塔偏修为），不给传承点、不掉法宝；与地点探索互不干扰：不掷地点密度、不占隐藏埋点、不动 U-401 三界秘境槽位，结算不挂地点掉落尾巴；待决事件未决或路线进行中时不受理。U-417 境界解锁：试炼塔筑基解锁（解锁表 realm-unlocks.json 的 random_tower 行），未解锁时服务端拦截并明示原因、不扣行动点不耗时；远征/探秘为炼气基础盘，无门槛。",
    request: z.object({ mode: z.enum(["expedition", "delve", "tower"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 待决事件未决时照旧拦截（与其他动作同一口径，明示原因）。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // 路线进行中同样不受理（与 act 同口径：先走完路线或收程）。
      if (c.route) return toResponse(state);
      // U-417：试炼塔筑基解锁——未解锁时拦截在扣点/耗时之前，
      // 明示原因（与客户端锁定态同一口径），不抽事件。
      if (args.mode === "tower" && !entryUnlockedFor(c, "random_tower")) {
        pushLog(state, c.lifeNo, "hint", realmLockHint(state, "random_tower"));
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-409：随机探索与地点探索同属探索类，耗行动点 10（配置
      // 表）——抽事件之前扣点；点数不足明示原因、不抽不耗时。
      if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
      const mode = randomExploreModeById(args.mode);
      const ev = drawRandomExploreEvent(state, args.mode);
      if (!mode || !ev) return toResponse(state);
      // 耗时与地点探索同键（time-costs 的 explore = 3 月）：出门
      // 历练本身耗时，先推进时钟再摆事件；事件抉择结算不再另计
      // 耗时（与地点探索逐字同口径）。
      advanceActionMonths(state, "explore");
      pushLog(state, c.lifeNo, "event", `随机探索 · ${mode.label}：这一程不问目的地，只循着心意走——耗时 3 个月。`);
      presentDrawnEvent(state, c, ev);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  sweep: defineAction({
    description: "刷图收菜（U-387）：碎片化刷图——在当前地点快速刷一轮收罗天材地宝，耗时 1 个月（配置表 sweep.json）、不耗行动点，一次 Q34 探索判定（机缘，难度按境界斜率下调）定收获：成功按种子三选一收天材地宝（灵石小额 / 矿石材料入行囊 / 丹药入丹药囊），失败空手而归、无伤无惩；刷图本身不设衰减（衰减由 U-386 单独管探索际遇收益）、不掷地点密度、不占事件牌堆、不推进地点口径的委托/限时帖/连环任务/单轮目标进度；待决事件未决、渡劫/仙命待选或路线进行中时不受理。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 待决未决 / 路线进行中不受理（与随机探索同口径，明示原因）。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const locName = locById(c.locationId)?.name ?? c.locationId;
      const dc = sweepDcFor(c.realmIdx);
      const roll = rollCheck(state, c, "fortune", dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
      if (roll.success) {
        const pick = rngForNext(state, "sweep:reward").int(0, 2);
        let gain = "";
        if (pick === 0) {
          applyEffects(state, { stones: SWEEP.rewardStones });
          gain = `灵石 +${SWEEP.rewardStones}`;
        } else if (pick === 1) {
          const tier = weighted(rngForNext(state, "sweep:ore-tier"), FORGE.tiers.map((t) => ({ value: t, commonality: t.dropWeight })));
          if (tier) {
            c.ores[tier.id] = oreCountFor(c, tier.id) + SWEEP.rewardOreCount;
            gain = `${tier.tier}阶矿石「${tier.name}」×${SWEEP.rewardOreCount}（已入行囊，现有 ${c.ores[tier.id]} 块）`;
          }
        } else {
          const pillKey = rngForNext(state, "sweep:pill").int(0, 1) === 0 ? "heal" : "cult";
          c.pills[pillKey] += 1;
          gain = `「${SHOP[pillKey].name}」×1（已入丹药囊）`;
        }
        c.lastRoll = { label: `刷图收菜·${locName}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `在「${locName}」刷了一轮图，收罗到 ${gain}。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "treasure", `🧺 刷图收菜（判定明细：${roll.detail.text}）：在「${locName}」快进快出一轮，收罗到 ${gain}。刷图不设衰减、耗时 ${SWEEP.months} 个月。`);
      } else {
        c.lastRoll = { label: `刷图收菜·${locName}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `在「${locName}」刷了一轮图，妖也斩了、草也翻了，就是没收罗到像样的天材地宝——空手而归，无伤无惩。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "event_fail", `🧺 刷图收菜（判定明细：${roll.detail.text}）：在「${locName}」刷了一轮图，空手而归——无伤无惩，耗时 ${SWEEP.months} 个月。`);
      }
      advanceMonths(state, SWEEP.months);
      checkDeath(state, "刷图时寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  startGrid: defineAction({
    description: "翻格开局（U-412）：开一局 3×3 覆面棋盘 = 一次探索行动，耗 3 个月 + 探索类行动点 10 点（与地点探索同键 explore、与 U-409 口径一致），九格类型在战斗/机缘/休整/狩猎/突破五类中按配置权重随机分布、发牌即定死并存档；已有未翻完的棋盘时不开新局（先翻完或收局），已有待决事件未决时不受理；本局翻完（9 格全翻）后可直接再开新局覆盖。U-417 境界解锁：翻格遇事件金丹解锁（解锁表 grid_events 行），未解锁时服务端拦截并明示原因、不扣行动点不耗时。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // U-417：翻格遇事件金丹解锁——未解锁时拦截在扣点/耗时之前。
      if (!entryUnlockedFor(c, "grid_events")) {
        pushLog(state, c.lifeNo, "hint", realmLockHint(state, "grid_events"));
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 已有未翻完的棋盘：不开新局（成本已付、棋盘保留续翻）。
      if (c.gridBoard && c.gridBoard.cells.some((x) => !x.flipped)) {
        pushLog(state, c.lifeNo, "hint", "已有一局翻格未收：先把这局翻完，或收局之后再开新局。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-409：开局与地点探索同属探索类，耗行动点 10（配置表）
      // ——发牌之前扣点；点数不足明示原因、不发牌不耗时。
      if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
      c.gridBoard = dealGridBoard(state);
      // 耗时与地点探索同键（time-costs 的 explore = 3 月）：开局
      // 本身耗时，翻格不再另计（与随机探索逐字同口径）。
      advanceActionMonths(state, "explore");
      pushLog(state, c.lifeNo, "event", `翻格开局 · ${gridChapterFor(c.realmIdx)}：一方 3×3 的覆面棋盘在眼前铺开——九格之下，战斗、机缘、休整、狩猎、突破，各藏其一（耗时 3 个月）。翻哪一格，先由你定。`);
      checkDeath(state, "翻格开局途中寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  flipGridCell: defineAction({
    description: "翻格（U-412）：翻开棋盘上指定的一格——亮出格子类型与一句对应类型的短诗，并触发一桩对应事件：优先从现有事件池按类型过滤抽取（战斗/机缘/休整/狩猎/突破，分类只读事件内容），走既有待决事件卡 + chooseOption 结算（Q34 探索 d80、U-377 代价照常），某类在事件池中无可过滤项时用该类型的专属兜底小事件；翻格本身不另耗月份/行动点（开局已付）；已有待决事件未决或正在分叉路线上时不受理；翻格事件不挂地点探索尾部钩子、不掷地点密度、不占隐藏埋点、不动 U-401 秘境槽位。U-417：与开局同门槛（金丹解锁）——旧存档在低境界持有棋盘时翻格同样拦截（收局不受限，可随时收起）。",
    request: z.object({ cellIdx: z.number().int().min(0).max(8) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // 路线进行中不受理：路线事件与翻格事件同走待决链，混排会
      // 让 chooseOption 的路线推进钩子误进一层（与年度事件排队
      // 同理）——先走完这一程或收程再来翻格。
      if (c.route) {
        pushLog(state, c.lifeNo, "hint", "正在分叉路线上：先走完这一程或收程，再来翻格。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-417：翻格与开局同门槛（金丹）——境界只升不降，正常游
      // 戏走不到这条；只有旧存档在低境界持有棋盘时才触发。
      if (!entryUnlockedFor(c, "grid_events")) {
        pushLog(state, c.lifeNo, "hint", realmLockHint(state, "grid_events"));
        await saveState(ctx, state);
        return toResponse(state);
      }
      const board = c.gridBoard;
      const cell = board?.cells[args.cellIdx];
      if (!board || !cell) {
        pushLog(state, c.lifeNo, "hint", "眼下没有进行中的翻格棋盘：先开一局再来翻格。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (cell.flipped) {
        pushLog(state, c.lifeNo, "hint", "这一格已经翻开过了，换一格试试。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 先落翻开状态再摆事件：事件未决期间棋盘如实显示此格已翻
      //（待决拦截保证它不会被重复翻），结算与否不回滚翻格。
      cell.flipped = true;
      const label = GRID_CELL_LABELS[cell.type] ?? cell.type;
      const flippedCount = board.cells.filter((x) => x.flipped).length;
      pushLog(state, c.lifeNo, "event", `翻开一格 · ${label}格（第 ${flippedCount}/9 格）：「${cell.poem}」`);
      const ev = drawGridEvent(state, cell.type);
      if (ev) presentGridEvent(state, ev, cell.type);
      if (flippedCount >= 9) {
        pushLog(state, c.lifeNo, "event", "九格尽翻，本局翻格就此翻完——收局，或再开一局新的棋盘。");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  closeGrid: defineAction({
    description: "翻格收局（U-412）：主动结束当前进行中的棋盘——已付的开局成本（3 个月 + 10 行动点）不退、已翻格的结算分毫不动，无任何惩罚；收局后可再开新局。无进行中棋盘时无操作。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (!c.gridBoard) return toResponse(state);
      const flippedCount = c.gridBoard.cells.filter((x) => x.flipped).length;
      c.gridBoard = null;
      pushLog(state, c.lifeNo, "event", `翻格收局：这一局翻了 ${flippedCount}/9 格，就此收起棋盘——开局的成本不退，翻过的际遇都已落袋，无任何惩罚。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  sect: defineAction({
    description: "宗门系统：在青云山门拜入宗门、接宗门差事攒贡献、凭贡献与境界晋升、领取月俸（Q14）；晋升到配置位阶时宗门另赐一件法宝（U-620 宗门赐宝，赋予走 U-618 门槛口径）；差事同属经营日常，结算后按配置概率（U-384）可能被一桩现有事件池的随机变故打断。拜入位阶按灵根查准入表（U-174：天灵根直入内门、废/无灵根先入杂役），前世有高品质遗藏时准入上提一阶（U-184）；杂役熬满十年另记一笔资历贡献（U-185）。",
    request: z.object({ kind: z.enum(["join", "chore", "promote", "stipend"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      const rank = sectRankById(c.sectRankId);

      // U-185 熬资历：杂役满十年（120 个月）未转外门时，宗门记
      // 一笔资历贡献（每世一次，记在 groupCounts 防重复）——不靠
      // 天赋、靠资历叩门。在本动作任何分支之前结算，日志先行。
      if (rank?.id === "menial" && c.totalMonths - (c.sectJoinedTotalMonths ?? 0) >= 120 && !c.groupCounts["menialDecade"]) {
        c.groupCounts["menialDecade"] = 1;
        c.sectContrib += 10;
        pushLog(state, c.lifeNo, "sect", "十年杂役，一日不曾懈怠——管事长老在你的名册上添了一笔：资历贡献 +10。熬资历这条路，宗门认。");
      }

      // 第 57 批 U-181：卧底期间原宗门事务冻结——差事、晋
      // 升、月俸一律不可接（明面上你只是个告假下山的弟子）；
      // 卧底差事走 sectTurncoat 的 coverWork。无卧底时逐字
      // 不变。
      if (c.undercover && args.kind !== "join") {
        pushLog(state, c.lifeNo, "hint", `你正以卧底身份潜伏在「${c.undercover.sectName}」——原宗门的差事、晋升与月俸在卧底期间一律冻结，先把卧底差事办了（宗门去留面板）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "join") {
        if (c.sectRankId) {
          pushLog(state, c.lifeNo, "hint", "你已是青云宗弟子，无需重复拜入。");
        } else if (c.locationId !== "sect") {
          pushLog(state, c.lifeNo, "hint", "拜入宗门要在青云山门进行——先启程前往青云山门。");
        } else {
          // U-174 宗门准入与灵根挂钩：起始位阶按灵根查准入表
          // （sect-admission.json：天灵根直入内门、特殊体质与
          // 单灵根入外门、废/无灵根先入杂役）；表里查不到的灵
          // 根按外门兜底（与本项之前的入口径逐字一致）。
          const adm = admissionForRoot(c.rootId);
          let rankId = adm?.rankId ?? "outer";
          // U-184 遗藏—宗门准入联动：前世遗藏里有高品质遗藏
          // （legacyCost ≥ 配置门槛）时，山门看在隔世家底的份
          // 上把准入位阶沿位阶序上提一阶，至多提到内门（真传
          // /长老仍须凭贡献与境界晋升）；遗藏本身分毫不动，
          // 仍按既有规则去原地探索取回。
          let cacheNote = "";
          const richCache = state.buried.some((b) => b.buriedLife < c.lifeNo && (treasureById(b.treasureId)?.legacyCost ?? 0) >= SECT_ADMISSION.cacheBumpMinLegacyCost);
          if (richCache) {
            const order = SECT_RANKS.map((r) => r.id);
            const idx = order.indexOf(rankId);
            const innerIdx = order.indexOf("inner");
            if (idx >= 0 && idx < innerIdx) {
              rankId = order[idx + 1] ?? rankId;
              cacheNote = `——${SECT_ADMISSION.cacheBumpNote}，定阶${sectRankById(rankId)?.name ?? rankId}`;
            }
          }
          // 第 34 批 U-210：宗门地位随轮回爬升——隔世名册里
          // 记着你历世的最高位阶：拜入当刻按位阶折算初始宗
          // 门贡献与宗门声望（声望封顶读会战上限），位阶达
          // 配置门槛时定阶再上提一阶（封顶配置阶、与 U-184
          // 遗藏上提叠加后仍不越封顶）。无跨世记录时逐字不变。
          let legacyNote = "";
          const legacy = state.sectLegacy;
          if (legacy?.rankId && legacy.rankIdx > 0) {
            const slCfg = SECT_ESTATE.statusLegacy;
            const order = SECT_RANKS.map((r) => r.id);
            if (legacy.rankIdx >= slCfg.bumpMinRankIdx) {
              const idx = order.indexOf(rankId);
              if (idx >= 0 && idx < slCfg.bumpCapRankIdx) {
                rankId = order[idx + 1] ?? rankId;
                legacyNote = `、隔世资历定阶再上提一阶`;
              }
            }
            const contribGain = slCfg.contribPerRankIdx * legacy.rankIdx;
            const prestigeGain = slCfg.prestigePerRankIdx * legacy.rankIdx;
            if (contribGain > 0) c.sectContrib += contribGain;
            if (prestigeGain > 0 && c.sectEvents) {
              c.sectEvents.sectPrestige = Math.min(SECT_ESTATE.wars.sectWar.prestigeCap, c.sectEvents.sectPrestige + prestigeGain);
            }
            legacyNote += `——隔世名册认你前世做到${sectRankById(legacy.rankId)?.name ?? legacy.rankId}：初始宗门贡献 +${contribGain}、宗门声望 +${prestigeGain}（地位随轮回爬升，资历不随一世清零）`;
          }
          // 第 57 批 U-164：叛出/被逐的惩罚记录在此兑现——
          // 跨世档案里每条记录让本次定阶降一阶（封顶配置、
          // 不低于位阶表首阶），与 U-184 遗藏上提 / U-210 隔
          // 世资历上提叠加后统一落定；无记录时逐字不变。同
          // 时解冻此前被冻结的本门功法（重新入了门，封印自
          // 解——冻结名单随之清空）。
          const exileSteps = exileDemoteSteps(state.betrayalRecords ?? 0);
          let exileNote = "";
          if (exileSteps > 0) {
            const order = SECT_RANKS.map((r) => r.id);
            const idx = order.indexOf(rankId);
            if (idx > 0) {
              rankId = order[Math.max(0, idx - exileSteps)] ?? rankId;
              exileNote = `——档案里记着你 ${state.betrayalRecords} 条叛出/被逐的旧账：按规矩，定阶降 ${exileSteps} 阶`;
            }
          }
          if ((c.sectFrozenTechs ?? []).length > 0) {
            c.sectFrozenTechs = [];
            exileNote += "；先前被冻结的本门功法随重新入门解冻，进阶之路重开";
          }
          c.sectRankId = rankId;
          c.sectJoinedTotalMonths = c.totalMonths;
          const rankName = sectRankById(rankId)?.name ?? rankId;
          pushLog(state, c.lifeNo, "sect", `在青云山门测灵台前登记造册：${adm?.note ?? "按例登记"}，正式拜入青云宗，成为${rankName}${cacheNote}${legacyNote}${exileNote}——从此有差事、有晋升之路${rankId === "menial" ? "；杂役暂无月俸，攒够贡献晋升外门后才有" : "、有月俸"}。`);
          // 第 31 批 U-161：开局志向定的正是青云时，流派打法
          // 在拜入当刻按志向自动落定（志向映射的流派即本世
          // 打法，不必再走 U-159 的入宗选派；志向是他宗时不
          // 自动落派，选派仍走流派区、但只能选志向所定一派）。
          if (c.birthSectId === "qingyun" && !c.sectSchoolId) {
            const aspSchool = aspirationSchoolDefOf(c);
            if (aspSchool) {
              c.sectSchoolId = aspSchool.id;
              pushLog(state, c.lifeNo, "sect", `🧭 志向落派：你开局立的志向正是青云——拜入当刻，流派按志向自动落定为「${aspSchool.name}」（开局定宗门、入宗定流派，本世锁定）。`);
            }
          }
        }
      }

      if (args.kind === "chore") {
        if (!rank) pushLog(state, c.lifeNo, "hint", "尚未拜入宗门，接不了宗门差事——先去青云山门拜入。");
        else if (c.locationId !== "sect") pushLog(state, c.lifeNo, "hint", "宗门差事要在青云山门接取——你现在不在山门。");
        if (!rank || c.locationId !== "sect") { await saveState(ctx, state); return toResponse(state); }
        // U-409：宗门差事耗行动点 12（配置表）——守卫已过、真正
        // 办差之前扣点；点数不足明示原因、不掷骰不耗时。
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        const dbl = c.talentIds.includes("t_sect") ? 2 : 1;
        // Q34：宗门差事系统骰面 d50（下限随宗门位阶、上限随体魄）。
        // 第 30 批 U-160：青云门派路线·技能倾向——护道差事是
        // 本门所长，差事判定按档案 routeChoreBonus 加成（只进
        // 加成通道、不改骰面与阈值；本动作只对在宗弟子开放，
        // 故恒生效）。
        const roll = rollCheck(state, c, SKILL_CHECKS.sectChore.attr, SKILL_CHECKS.sectChore.dc, SECT_ARCHIVE.routeChoreBonus, [], "normal", { system: "sect" });
        // U-617：宗门类法宝（青云功勋令）——差事贡献（成功与辛苦
        // 贡献同口径）按配置百分比放大；无此 fx 时倍率恒为 1、逐字不变。
        const sectFx = activeArtifactFx(state, c);
        const sectMult = sectFx?.sectPct ? 1 + sectFx.sectPct / 100 : 1;
        if (roll.success) {
          // U-575：宗门差事奖励统一走权重表抽取；奖励区间包成等权表，
          // 与原 int(10, 18) / int(10, 25) 同分布、同结果（概率不变）。
          const choreRng = rngForNext(state, "sect:chore-reward");
          const contrib = Math.floor(weighted(choreRng, rangeTable(10, 18)) * dbl * sectMult);
          c.sectContrib += contrib;
          const eff: Effect = { stones: weighted(choreRng, rangeTable(10, 25)), cult: 10 };
          applyEffects(state, eff, { decayed: true });
          c.lastRoll = { label: "宗门差事", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `差事办得利落，宗门贡献 +${contrib}${dbl > 1 ? "（宗门栋梁，翻倍）" : ""}。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "sect", `宗门差事（判定明细：${roll.detail.text}）：办得利落，贡献 +${contrib}，赏灵石与修为。`);
        } else {
          const contrib = Math.floor(4 * dbl * sectMult);
          c.sectContrib += contrib;
          c.lastRoll = { label: "宗门差事", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `差事办砸了，只记了个辛苦贡献 +${contrib}。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "sect", `宗门差事（判定明细：${roll.detail.text}）：办砸了，贡献只 +${contrib}。`);
        }
        bumpGroupCount(c);
        // U-608：宗门差事耗时按细时钟配置表（sectChore，配置表定 6 月）。
        advanceActionMonths(state, "sectChore");
        checkDeath(state, "做宗门差事时寿元耗尽");
        // U-388：办一回宗门差事，推进「差事」类委托进度（成败都算
        // 办过，与差事本身的辛苦贡献口径一致；既有结算数值不变）。
        bumpCommissions(state, "sectChore", c.locationId);
        // U-389：同一回差事同样推进「差事」类限时帖进度。
        bumpTimedEvents(state, "sectChore", c.locationId);
        // U-407：同一回差事同样推进连环任务当前阶段的「差事」目标。
        bumpQuests(state, "sectChore", { locationId: c.locationId });
        // U-302：宗门差事（杂役）同属签到保底的「营生完成」口径。
        maybeGrantStipend(state);
        // U-481：宗门差事同属副职签到的「营生落定」口径。
        maybeAdvanceCraftSignin(state);
        // U-384：宗门差事同属经营日常，结算后同样按概率触发随机事件。
        maybeTriggerDailyEvent(state);
      }

      if (args.kind === "promote") {
        if (!rank) {
          pushLog(state, c.lifeNo, "hint", "尚未拜入宗门，谈不上晋升——先去青云山门拜入。");
        } else {
          const idx = SECT_RANKS.findIndex((r) => r.id === rank.id);
          const next = SECT_RANKS[idx + 1];
          if (!next) {
            pushLog(state, c.lifeNo, "hint", "你已是宗门最高位阶，无可晋升。");
          } else if (c.sectContrib < next.contribNeed || c.realmIdx < next.realmNeed) {
            const lacks: string[] = [];
            if (c.sectContrib < next.contribNeed) lacks.push(`贡献 ${c.sectContrib}/${next.contribNeed}`);
            if (c.realmIdx < next.realmNeed) lacks.push(`境界需达${realmsFor(state.settings)[next.realmNeed]?.name ?? ""}境（现为${realmText(c, state.settings)}）`);
            pushLog(state, c.lifeNo, "hint", `晋升${next.name}条件未满：${lacks.join("、")}。`);
          } else {
            c.sectRankId = next.id;
            pushLog(state, c.lifeNo, "sect", `晋升！凭 ${c.sectContrib} 点宗门贡献与${realmText(c, state.settings)}的境界，你成为${next.name}，月俸涨至 ${next.stipend} 灵石/世次。`);
            // U-620：宗门赐宝——晋升到配置表（artifact-sources
            // .json 的 sectGrants）里列明的位阶时，宗门另赐一件
            // 定死的法宝（晋升本身的贡献/境界门槛与月俸口径一字
            // 未动，赐宝是额外一层）；赋予走统一口径（槽空认主、
            // U-618 门槛对齐；槽已占按配置折作）。该位阶不在表
            // 里时不发宝、日志不提。
            const grant = sectGrantForRank(next.id);
            if (grant) {
              const outcome = settleArtifactGrant(state, c, grant.artifactId, grant.occupiedFallback);
              if (outcome) pushLog(state, c.lifeNo, "sect", `🎁 宗门赐宝：${grant.text}——${artifactGrantOutcomeText(state, c, grant.artifactId, outcome, grant.occupiedFallback)}。`);
            }
          }
        }
      }

      if (args.kind === "stipend") {
        if (!rank) {
          pushLog(state, c.lifeNo, "hint", "尚未拜入宗门，没有月俸可领。");
        } else if (rank.stipend <= 0) {
          // U-174/U-185：杂役位阶月俸为 0（配置表）——明示无俸，
          // 不消耗本世领取标记，晋升外门后仍可正常领。
          pushLog(state, c.lifeNo, "hint", "杂役弟子没有月俸——先接差事攒贡献，晋升外门弟子后每月俸自会发下。");
        } else {
          const lastKey = `stipend:${c.lifeNo}`;
          if (c.groupCounts[lastKey]) {
            pushLog(state, c.lifeNo, "hint", "本世月俸已经领过了。");
          } else {
            c.groupCounts[lastKey] = 1;
            // 第 31 批 U-175：位阶特权·月俸加成——真传起按位
            // 阶表 stipendBonusPct 增发（与栋梁天赋翻倍分开
            // 记账、各自取整）。
            const privPct = rank.stipendBonusPct ?? 0;
            const amount = Math.floor(rank.stipend * (c.talentIds.includes("t_sect") ? 2 : 1) * (1 + privPct / 100));
            c.stones += amount;
            pushLog(state, c.lifeNo, "sect", `领取${rank.name}月俸：灵石 +${amount}${c.talentIds.includes("t_sect") ? "（宗门栋梁，翻倍）" : ""}${privPct ? `（位阶特权：月俸 +${privPct}%）` : ""}。`);
          }
        }
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  chooseOption: defineAction({
    description: "在当前事件中选择一个选项：带代价的选项（U-377 模板）先复核可付性并精确扣代价（付不起则不结算），再按 Q34 探索骰 d80[下限~上限]+修正 vs 难度（难度以待决选项为准，含机缘档位上调）检定并结算成败；带 loop 标记的选项（U-378 见好就收模板）成功后进入「继续加圈/见好就收」抉择待决事件，加圈按配置比例同涨难度与收益、撤退按累计收获结算；U-381 路线商店卡（route:shop）按 Q17 同价买丹或离开，结算后推进路线一层，路线事件结算完毕同样推进一层；日常委托（U-390）触发的事件掷骰成功即办妥，当场额外结清日常奖励（稀有材料/前世线索），失败不结、委托仍可再触发；年度事件（U-410，待决事件带 annual 标记）同走本链结算，了结后补记「第 N 年 · 年度事件了结」日志并跳过地点口径的结算尾巴（不绑地点），排队中的年度事件在本次落盘时紧接着补呈现；共鸣奇遇（U-416，待决事件带 resonance 标记）同走本链结算并跳过地点尾巴，灵力暴走走 U-416 专属分支：同链判定结算，但气血损失钳制不致死、绝不调 checkDeath（不触发死亡/轮回/走火入魔死亡口径/记忆规则），结算后留下灵力紊乱 debuff（持续配置月数、修炼收益按配置打折、到期自动消散）；U-418：带 depth 快照的待决事件（纵深路线事件/寻仇、摆出时已按档上浮难度）掷骰成功时，正向灵石/修为收益按快照倍率放大（加圈圈数结算同口径），日志留痕可对账；U-420：带 peril 标记的致命际遇走专属分支——撤退不掷骰无损离开，迎战走 Q34 斗法链 d20（难度以待决选项为准），胜发配置缴获、败则气血归零并以横死死因走既有 checkDeath（记忆保留按横死口径基础 0%，封顶规则不动），不另造死亡系统；U-421：带 gamble 标记的高风险节点走专属两段分支——第一段选抵押类型（气血/灵石）或无损离开，选定后摆出选注事件（注额按当刻当前量以配置档位 10%/25%/50% 算定）；第二段选注结算：先按当前量复核注额 ≤ 一半硬上限（超限拒绝不结算、事件仍待决），再一次 Q34 探索 d80 定输赢（难度摆注时按相对差距算定、胜率 ≈45.3%），赢按注 ×1.2 精确发奖（押灵石赢灵石、押气血赢修为，注不扣），输注当场扣去（灵石直扣、气血钳制留 1 点不致死、绝不调 checkDeath），抵押与赔付不吃天赋修正与地点衰减（防刷钱期望 ≈ −0.3%/注，验算与自检在配置表）；U-425：带 relic 标记的遗府探秘走专属分支——暂且退去不掷骰不计次无损离开，深入探秘走一次 Q34 探索 d80（机缘检定，难度以待决选项为准、摆出时已按境界斜率算定）：判定掷出即计次（该遗府本世封府、轮回重置），失败无奖只留叙事与日志，成功按判定档位二选一发奖——胜势（归一化）≥ 配置门槛为高档，得功法传承（按 U-401 典籍口径保底学会一门该遗府品阶未学功法，全学会/无灵根不可学时折传承点）；未及门槛为低档，得仙缘珍宝（走配置通道：现成稀有丹药或该档法宝，不新造物品体系）；U-426：带 cave 标记的洞府奇遇走专属分支——绕道而行不掷骰无得失离开，伸手取物走一次 Q34 探索 d80（机缘检定，难度以待决选项为准、摆出时已按境界斜率算定）：失败无奖无因果只留叙事，成功得前人遗物（既有高价值奖励通道种子三选一：该档法宝/稀有丹药/该档材料，不新造物品）并同时记一条前人因果入跨世因果清单（活条目：对象=洞府前辈名号、缘由=因果池文案、性质=恩/债/仇池抽定；记入当刻按性质走既有业力通道落账、后续结算沿既有因果系统规则），本世得因果计数 +1（达配置上限后奇遇本世不再呈现）；U-427：带 form 标记的形态际遇走专属分支——转身离开不掷骰无得失，行事走一次 Q34 探索 d80（难度以待决选项为准、摆出时已按境界斜率算定）：成功按配置奖励走既有 applyEffects 通道（灵石/修为/业力），失败无奖无惩只留叙事；结算前复核角色当前形态与待决形态一致，对不上按事件失效收卡（人形世绝不结算形态奖励）；U-428：带 heritage 标记的险地传承争夺走专属两段分支——第一段呈现（id heritage:<地点>）退避不掷骰、无损、不计次（heritageState 不动），迎战先置 heritageState=contested（应战即计入每世一次）再走 settleHeritageContestFight：战斗本体 resolveFight（Q34 斗法链，争夺者强度按当前境界标定、略高于同档普通敌手）以 nonLethal 口径调用——败北伤害钳制气血最低 1 点、不调 checkDeath，绝不触发死亡/轮回/走火入魔链；胜则摆出第二段二选一待决事件（id heritage-choice:<地点>），选定后 settleHeritageChoice 落定 heritageState=won——取九秘走既有功法系统（学会天阶功法、录入知识图鉴；无灵根学不了按 U-627 硬分流折配置传承点），取帝兵走既有 settleArtifactGrant（槽空认主、U-618 门槛封存/解封，帝兵门槛为全池最高档；槽占按配置折作灵石）；败则 heritageState=lost，传承被对方夺走、本世不再呈现，只记一条「仇」因果与叙事、不额外重罚。结算前复核解锁（元婴）、本世状态与争夺区，构造请求一律按事件失效收卡；U-430：带 hunt 标记的猎杀夺宝走专属分支——退避不掷骰、无损、不计次（遗种还会在此地再现，猎杀可重复呈现、无每世一次闸门），迎战走 settleHuntFight：战斗本体 resolveFight（Q34 斗法链，遗种强度按当前境界标定）以 nonLethal 口径调用——败北伤害按斗法公式结算但钳制气血最低 1 点、不调 checkDeath，绝不致死（与 U-420 致命际遇区分）；胜则宝骨 +1 走既有材料通道入行囊（ores[boneId]），且该种宝术未学过时当场学得（huntArts 追加，本世被动：斗法判定/修炼收益/休整回复三条既有修正通道、与仙命分开记账，斗法向加成自下一场斗法起生效——以战养战），已学过时只得宝骨、不重复学；败则无宝无术、只留伤势与叙事。结算前复核解锁（元婴）、遗种出没地与待决标记，构造请求一律按事件失效收卡；U-431：带 legend 标记的旁观大事件走专属分支——两个见证抉择皆不掷骰、无斗法、无代价，选定即见证落定：见证记录追加进跨世见证集（witnessedLegends，只增不删、每则传说全存档至多一次），双写编年史（见证记录 + 世界背景回响句），带小额感悟收益的抉择按配置走既有 applyEffects 通道（修为/灵石/业力，一则一得、红线在配置自检锁死），纯叙事抉择不发分毫；不产出记忆碎片；结算前复核待决标记与未见证状态，构造请求一律按事件失效收卡；U-432：带 corpse 标记的借尸凭据现世走专属分支——不取离开不掷骰、无得失、不计（凭据留在原地、本世仍可再遇），收下凭据走 settleCorpseTake：无判定无代价、凭据落盘进 GameState 单槽（两档：无主尸身只记档位、逝者身份快照具名身份的姓名/出身/起始灵石附带），本世内持有、跨死亡保留到轮回结算（结算时的借尸选项与落定见 prepareReincarnation / selectCorpseRebirth / reincarnate）；结算前复核待决标记、身份引用与未持有状态，构造请求一律按事件失效收卡；U-433：带 retro 标记的回溯之机现世走专属分支——任它散去不掷骰、无得失、不计（碎片散回时光、本世仍可再遇），收下走 settleRetroTake：无判定无代价、回溯机会 +1 记入 retroChances（上限 = 配置 maxChances 3 次、满额不再呈现）；结算前复核待决标记与未满状态，构造请求一律按事件失效收卡。发动回溯本体是社交动作 retrocognize，不在本动作；U-435 金手指门闩：未解锁（第一世未满十六岁）时回溯之机绝不呈现（呈现守卫第一条连骰都不掷），构造摆出的待决事件结算前复核门闩、未解锁按事件失效收卡；U-436：带 stronghold 标记的开辟据点走专属分支——暂且放弃不掷骰、无得失、不计（灵脉留在原地、本世仍可再遇），开辟走 settleStrongholdFound：一次 Q34 探索 d80（机缘检定，难度以待决选项为准、摆出时已按地点基准 + 境界斜率算定）定成败——成功据点落盘进角色 strongholds（名对取呈现快照，上限 = 配置 maxStrongholds 3 处），此后每跨一年由 settleStrongholdYear 按配置产出（灵石定额 + 随机矿石、走既有通道逐处入账记日志）；失败只留叙事与日志，不开辟、无产出、无额外重罚。结算前复核适用地点、角色所在地与据点上限，构造请求一律按事件失效收卡；U-437：带 bluff 标记的借势/虚张声势走专属分支——三选固定：转身退走不掷骰、零代价、状态零变化；硬扛开打直接走 Q34 斗法链（对手按皮与玩家境界配档，nonLethal 钳制不致死、败北气血最低 1 点、绝不调 checkDeath），胜 = 解围、无额外声望变动，缴获照斗法链既定口径；借势唬人走一次 Q34 探索 d80（机缘检定，难度以待决选项为准、摆出时已随境界标定），宗门声望（既有 sectContrib 字段，不新设字段/货币）按配置换算（每 10 点 +1、封顶 +5）走判定修正链（modifier、标签「宗门声望」）算进修正并在判定明细留痕——成功无伤解围（气血分毫不动）、宗门声望 +2 经 applyReputation 同口径落账并明示；失败先落宗门声望 −3（下限 0）并记判定明细，再在同一次结算内自动转入同一场战斗（nonLethal 同口径），结果文案两段都交代。借势无门槛，结算前只复核待决标记与皮，构造请求一律按事件失效收卡。；U-438：带 beast 标记的百年妖兽之乱走专属分支——妖潮预警（kind=warning）单选项选定即了结（预警记账与备战窗口在推演排队时已落定）；妖兽之乱本体（kind=tide）三选固定：出城迎击走既有斗法链对潮头大妖（敌手按当前境界配档、nonLethal 钳制不致死、绝不调 checkDeath）、固守待援走一次探索判定、疏散凡人无判定（保声望弃资源）；备战难度修正（备战次数 × −2、封顶 −6）走判定修正链叠加迎击斗法与固守探索的难度并在判定明细留痕；成败结算只走既有 sectContrib 声望通道（成功 +5/灵石 +60，失败 −5/灵石 −40 扣到 0/气血 −30 钳到至少留 1、dead 恒 false），落定时 handledCycle 记账、本轮备战计数清零、本周期不再重复触发。结算前只复核待决标记与周期，构造请求一律按事件失效收卡。；U-439：带 era 快照的待决事件（遗迹开启世经 presentDrawnEvent 摆出的牌堆际遇，选项难度已在摆出时按配置上调一档）判定走时代钳制（eraDcClampModifier：有效难度高于本场骰面上限 −1 时钳到上限 −1，钳制进判定明细 modifierTrace，绝不出现必败），成功时正向灵石/修为按时代倍率 ×1.5 与法宝/纵深倍率同点叠加（各自取整、结算日志留痕）；见好就收加圈圈数经 loopDecisionEvent 逐圈携带 era 快照、同口径钳制与放大；无快照时逐字不变。；U-442：带 spirit 标记的观摩灵宝走专属分支——转身离开不掷骰、无得失、不计（灵宝还在陈列地、本世仍可再遇），凝神观摩走 settleSpiritTreasureView：判定掷出即计次（该件记入本世已观摩清单 spiritViewed、成败均算、本世不再呈现、轮回重置），一次探索判定（机缘检定，难度以待决选项为准、摆出时已按灵宝档位与玩家境界的相对差距算定，结算过难度钳制——有效难度 ≤ 本场骰面上限 −1，绝不数学必败）：成功顿悟——当前已学功法（修习中 + 本世留有进度记录的）里未修满者随机一门 +1 层（层数口径与既有功法层数系统一致、修满即精通并同步知识图鉴），已学功法全部满层（或一门未学）时折作一次修炼量的修为（配置表定值、走既有修为通道）；失败无惩罚、无得失，只记一次观摩经历（判定明细与编年史留痕）。观摩只是顿悟：不获得灵宝本体、不新增法宝、不动传承点。结算前复核待决标记与未观摩状态，构造请求一律按事件失效收卡。；U-440：带 calamity 标记的量劫临世走专属分支——二选固定：参与量劫走 settleCalamityJoin（选定即本世当环结算，一次 Q34 探索判定，难度以待决选项为准、摆出时已按环档位与玩家境界的相对差距算定，结算过难度钳制——有效难度 ≤ 本场骰面上限 −1，绝不数学必败：成功传承点 +2 并按境界给一笔修为，失败仅气血折损、钳到至少留 1、dead 恒 false、绝不调 checkDeath），旁观其变走 settleCalamityWatch（无判定、无风险，修为为参与得成的一半、无传承点，编年史记「旁观」）；结算前复核待决标记、当环与未结算状态，构造请求一律按事件失效收卡。；U-441：带 dodge 标记的避劫事件走专属分支——运转身法躲劫走 settleDodgeCalamity 判定支（一次 Q34 探索判定、难度以待决选项为准：躲过得固定档奖励——灵石/矿石/前世线索碎片种子三选一，失败只受轻伤），硬扛不掷骰、同样的轻伤、无奖励；两支气血均钳到至少留 1、dead 恒 false、绝不调 checkDeath；结算前复核待决标记与劫皮，构造请求一律按事件失效收卡。；U-386：地点际遇（牌堆事件，含路线事件/日常触发/U-384 变故）的主分支与加圈分支结算改走地点探索衰减——正向灵石/修为按本周在当前地点已结算的探索次数查四档表（100/60/35/15%）折算，结算后该地点计数 +1；模式/年度/翻格/共鸣事件不绑地点、仍走既有组级衰减口径不变。；U-398：地点际遇抉择结算落定时记一条游历日记（事件名/地点/所选抉择/成败，跨世保留、封顶 240 条），只记轻量条目、不重复编年史全文。；第 25 批 U-121：带 rootLoss 标记的根骨窥伺走专属分支——护骨迎战一次 Q34 体魄判定（胜：夺回灵石、本世不再窥伺；败：根骨被夺），舍骨保命不掷骰；两支败/舍皆修为尽失、境界跌回炼气、根基感悟落定（未追回前重修 +50%、追回后本世突破 +6，配置表 attrition.json），不致死、不调 checkDeath。",
    request: z.object({ optionIdx: z.number().int().min(0).max(5) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead || !c.pendingEvent) return toResponse(state);
      const pending = c.pendingEvent;

      // U-381 路线商店（行商驻足）：选项 0/1/2 = 按 Q17 商店同价买
      // 回春/聚气/破境丹（价格公式与坊市完全一致 shopPrice）；其余
      // 下标 = 拱手别过。买成或离开后卡片关闭并推进路线一层
      // （finishRouteStep）。灵石不足的选项在摆卡时已按 U-377 同
      // 口径标 costBlocked 由客户端禁用（见 chooseRouteNode 商店
      // 节点），此处灵石复核只是服务端兜底：万一被点到，只记提示、
      // 卡片保留待另选，不结算。
      if (pending.id === "route:shop") {
        const keys = ["heal", "cult", "brk"] as const;
        const key = keys[args.optionIdx];
        if (key) {
          const item = SHOP[key];
          const price = shopPrice(item.base, c.realmIdx);
          if (c.stones < price) {
            pushLog(state, c.lifeNo, "hint", `灵石不足：${item.name}要 ${price} 灵石，你只有 ${c.stones}——行商还候着，换一样或就此别过。`);
            await saveState(ctx, state);
            return toResponse(state);
          }
          c.stones -= price;
          c.pills[key] += 1;
          c.lastRoll = { label: "行商驻足", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `向行商买下「${item.name}」，花费灵石 ${price}。` };
          pushLog(state, c.lifeNo, "shop", `路线商店：向行商购入「${item.name}」一枚，花费灵石 ${price}（${item.desc}）`);
        } else {
          pushLog(state, c.lifeNo, "event", "路线商店：你与行商拱手作别，各赶各的路。");
        }
        c.pendingEvent = null;
        finishRouteStep(state, c);
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-366 胜后抉择（斗法动作获胜后摆出，带 posture 标记）：
      // 两选项皆不掷骰、选定即落定——立威：宗门声望（既有
      // sectContrib 通道）+ 灵石；结仇：敌手记入本世结仇名册
      // （feuds，再战难度按配置上浮）+ 一份战利灵石。二者不可
      // 兼得。结算前复核标记与敌手仍在名册，对不上按事件失效
      // 收卡（与各专属分支同口径）。
      if (pending.posture) {
        const foe = ENEMIES.find((e) => e.id === pending.posture?.enemyId);
        if (!foe) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 0) {
          c.sectContrib += COMBAT_ARTS.posture.fameSect;
          applyEffects(state, { stones: COMBAT_ARTS.posture.fameStones });
          c.lastRoll = { label: "胜后抉择 · 立威", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收剑而立、声传四野——这一战的威名立住了：宗门声望 +${COMBAT_ARTS.posture.fameSect}、灵石 +${COMBAT_ARTS.posture.fameStones}。` };
          pushLog(state, c.lifeNo, "fight", `🏳️ 胜后立威：败者 ${foe.name} 退走，你的威名随之传开——宗门声望 +${COMBAT_ARTS.posture.fameSect}、灵石 +${COMBAT_ARTS.posture.fameStones}。`);
        } else if (args.optionIdx === 1) {
          if (!Array.isArray(c.feuds)) c.feuds = [];
          const already = c.feuds.includes(foe.id);
          if (!already) c.feuds.push(foe.id);
          applyEffects(state, { stones: COMBAT_ARTS.posture.feudStones });
          c.lastRoll = { label: "胜后抉择 · 结仇", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你放 ${foe.name} 离去，梁子就此结下——卷走战利灵石 +${COMBAT_ARTS.posture.feudStones}；它已记入本世结仇名册，再战时含恨更难缠（难度 +${COMBAT_ARTS.posture.feudDcBonus}）。` };
          pushLog(state, c.lifeNo, "fight", `🩸 胜后结仇：你放 ${foe.name} 离去、卷走战利灵石 +${COMBAT_ARTS.posture.feudStones}——${already ? "它早已在你的结仇名册上，这笔仇又深了一层（名册不重复记）" : `它记入本世结仇名册，再战时含恨而战、难度 +${COMBAT_ARTS.posture.feudDcBonus}`}。`);
        } else {
          return toResponse(state);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (pending.id === "buried_find") {
        const buriedHere = state.buried.find((b) => b.locationId === c.locationId && b.buriedLife !== c.lifeNo);
        if (buriedHere) {
          const tr = treasureById(buriedHere.treasureId);
          state.buried = state.buried.filter((b) => b !== buriedHere);
          if (tr) applyEffects(state, tr.effect);
          c.lastRoll = { label: "前世遗藏", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `取回「${buriedHere.treasureName}」，前世的安排在这一世开了花。` };
          pushLog(state, c.lifeNo, "treasure", `取回前世遗藏「${buriedHere.treasureName}」（第${buriedHere.buriedLife}世所埋）。`);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-422：随机埋点遗藏的挖掘结算——选项 1 = 记下方位先不
      // 挖（不掷骰、无损收卡，遗藏与线索档位都不动）；选项 0 =
      // 掘开：走 Q34 探索 d80 判定链（机缘检定，难度以待决选项
      // 为准——摆出时已按境界斜率算定，额外加成只走探索仙命通
      // 道，与 U-421 摆注口径一致）。成功即按既有遗藏口径取回
      // （treasure 的 effect 走 applyEffects、buried 销账，内容
      // 与价值一分不多一分不少）；失败不扣遗藏——线索档位 +1
      // （封顶 CACHE_CLUE_TIER_MAX），结算文本与日志都给出按新
      // 档位拼装的更进一步线索（cacheClueText），下次到此地探
      // 索的察觉概率同步升高，可再来。待决 id 里编码了埋藏世与
      // 宝物 id，结算按 id + 当前地点 + veiled 三重对上才认账。
      if (pending.id.startsWith("buried_dig:")) {
        const entry = state.buried.find((b) => b.veiled && b.locationId === c.locationId && b.buriedLife !== c.lifeNo && pending.id === `buried_dig:${b.buriedLife}:${b.treasureId}`);
        const opt = pending.options[args.optionIdx];
        if (!entry || !opt) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: "前世遗藏 · 记下方位", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你把「${entry.treasureName}」埋点的方位牢牢记下，拂袖而去——遗藏还睡在原地，等你下次来挖。` };
          pushLog(state, c.lifeNo, "event", `前世遗藏——记下方位：你寻见了「${entry.treasureName}」的埋点却没有动手，遗藏仍在原地。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
        if (roll.success) {
          const tr = treasureById(entry.treasureId);
          state.buried = state.buried.filter((b) => b !== entry);
          if (tr) applyEffects(state, tr.effect);
          c.lastRoll = { label: "前世遗藏 · 掘开埋点", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `封印应手而开——你掘出了第${entry.buriedLife}世埋下的「${entry.treasureName}」，前世的安排在这一世开了花。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "treasure", `掘出前世遗藏「${entry.treasureName}」（第${entry.buriedLife}世所埋，判定明细：${roll.detail.text}）。`);
        } else {
          entry.clueTier = Math.min(CACHE_CLUE_TIER_MAX, cacheClueTierOf(entry.clueTier) + 1);
          const clue = cacheClueText(state, entry);
          c.lastRoll = { label: "前世遗藏 · 挖掘未成", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `封印纹路纹丝不动，这一掘没能掘开——但埋点的感应在失败里反而清晰了一层。${clue}`, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_fail", `挖掘前世遗藏未成（判定明细：${roll.detail.text}）：「${entry.treasureName}」仍埋在原地、遗藏不失；线索进了一步——${clue}`);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-393：循封印之蛋线索取回无主前世遗藏——与 buried_find 同形
      // 结算（必定取回、取回时才按既有遗藏 effect 落账，线索本身不
      // 发奖励）；取回后方位清空，下一条线索再标新处。
      if (pending.id === "sealed_cache") {
        const rv = state.sealedEggs?.revealed;
        if (rv && rv.locationId === c.locationId) {
          const tr = treasureById(rv.treasureId);
          if (tr) applyEffects(state, tr.effect);
          c.lastRoll = { label: "前世遗藏", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `循着封印之蛋的线索，取回「${rv.treasureName}」。` };
          pushLog(state, c.lifeNo, "treasure", `取回线索所指的前世遗藏「${rv.treasureName}」（封印之蛋线索应验）。`);
          state.sealedEggs.revealed = null;
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-401 秘境之主：选项 0 = 迎战——战斗本体走既有斗法链
      // （settleSecretRealmBossFight 内的 resolveFight），打赢发
      // 固定大奖并置空本世 Boss 槽、败北按斗法败北口径且可再战；
      // 其余选项 = 暂避锋芒，不结算、不惩罚，Boss 仍会再来。
      if (pending.id.startsWith("realmboss:")) {
        const locId = pending.id.slice("realmboss:".length);
        const realmDef = secretRealmAt(locId);
        if (!realmDef || c.locationId !== realmDef.locationId) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 0) {
          settleSecretRealmBossFight(state, realmDef);
        } else {
          pushLog(state, c.lifeNo, "event", `你暂避锋芒，退出了「${realmDef.boss.name}」的领地——它没有追来，还会在此地等你。`);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-421 高风险节点·选抵押类型（第一段）：选项 0/1 = 押气
      // 血/押灵石——不掷骰、不结算，只把「选注」待决事件摆出
      // （第二段，注额按当刻当前量算定）；选项 2 = 转身离开，
      // 无损了结。节点皮失效（配置被改）时直接收卡，不卡人。
      if (pending.id.startsWith("gamble:")) {
        const node = gambleNodeById(pending.id.slice("gamble:".length));
        if (!node) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 2) {
          c.lastRoll = { label: `${node.title}·转身离开`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你摇了摇头，转身离开「${node.title}」——不赌，分毫无损。` };
          pushLog(state, c.lifeNo, "event", `高风险节点——转身离开：你没在「${node.title}」下注，来去无损。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx === 0 || args.optionIdx === 1) {
          presentGambleStakeChoice(state, c, node, args.optionIdx === 0 ? "hp" : "stones");
          await saveState(ctx, state);
          return toResponse(state);
        }
        return toResponse(state);
      }

      // U-421 高风险节点·选注结算（第二段）：末位选项 = 离开
      // （无损）；其余选项 = 对应档位的一注——先按当前量复核硬
      // 上限（注额 > 当前量 × 最高档位% 或注额 < 1 或气血注会
      // 把人押空：一律拒绝、不结算、事件仍待决，构造出的超限
      // 请求到不了结算），复核通过才掷一次 Q34 探索 d80（难度
      // 以待决选项为准、摆注时已按相对差距算定，胜率 ≈ 45.3%）：
      // 赢 → 按注 × 配置倍率精确发奖（押灵石赢灵石、押气血赢
      // 修为，注不扣）；输 → 注当场扣去（灵石直扣；气血扣除后
      // 钳制在 1 点——赌命不真死，绝不调 checkDeath）。抵押与
      // 赔付都不吃天赋修正与地点衰减（赌局明码标价，与 U-377
      // 代价同口径，防富贵天赋把期望顶正）；全程逐项记日志可
      // 对账。节点不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("gamble-stake:")) {
        const node = gambleNodeById(pending.id.slice("gamble-stake:".length));
        const g = pending.gamble;
        const opt = pending.options[args.optionIdx];
        if (!node || !g || !g.stakeKind || !g.stakes || !opt) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        const kind = g.stakeKind;
        const kindLabel = kind === "hp" ? "气血" : "灵石";
        const rewardLabel = kind === "hp" ? "修为" : "灵石";
        if (args.optionIdx === g.stakes.length) {
          c.lastRoll = { label: `${node.title}·转身离开`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `临了你还是收了手，离开「${node.title}」——不下注，分毫无损。` };
          pushLog(state, c.lifeNo, "event", `高风险节点——选注前离开：你没在「${node.title}」押下任何一注，来去无损。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx < 0 || args.optionIdx >= g.stakes.length) return toResponse(state);
        const stake = g.stakes[args.optionIdx] ?? 0;
        // 硬上限复核（服务端为准）：注额必须 ≥ 1、不超过当前量
        // 按最高档位算出的上限、且气血注押后至少留 1 点。摆注
        // 时算定的注额恒满足（待决期间无其他动作能改当前量），
        // 不满足只可能是存档被构造——拒绝结算、明示原因。
        const current = kind === "hp" ? c.hp : c.stones;
        const maxPct = GAMBLE_NODES.stakePcts[GAMBLE_NODES.stakePcts.length - 1] ?? 50;
        const cap = Math.floor((current * maxPct) / 100);
        if (!Number.isInteger(stake) || stake < 1 || stake > cap || (kind === "hp" && stake > c.hp - 1)) {
          pushLog(state, c.lifeNo, "hint", `这一注不合规矩：注额 ${stake} 超出上限（当前${kindLabel} ${current}，至多可押 ${cap}）——庄家不收，注未结算，请选合规的一档或离开。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        // 第 27 批 U-129：血祭坛下注即入魔——以血换道的勾当，
        // 注一落定、魔念先行（赢输都算，行为本身即累积；确定
        // 性加分、不掷骰）。其余节点下注不沾魔念。
        if (node.id === "blood_altar") gainDemonTendency(state, ATTRITION.demon.bloodAltarGain, `你在血祭坛押下了${kindLabel}——以血换道，入魔倾向 +${ATTRITION.demon.bloodAltarGain}`);
        // Q34：一次探索判定定输赢（机缘检定、探索 d80；额外加
        // 成只走探索仙命通道，与摆注时 dc 的构成逐项对应）。
        const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
        let reward = Math.round(stake * GAMBLE_NODES.winRewardMult);
        // 第 19 批 U-070：押修为赢得的赔付同样过每世修为上限钳制。
        if (kind !== "stones" && kind !== "hp") reward = clampLifeCultGain(state, c, reward);
        if (roll.success) {
          if (kind === "stones") c.stones += reward; else { c.cultivation += reward; c.totalCultivation += reward; }
          c.lastRoll = { label: `${node.title}·押${kindLabel} ${stake}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `一掷定音——你押的 ${stake} ${kindLabel}赢了！按注 ×${GAMBLE_NODES.winRewardMult}，得${rewardLabel} ${reward}（注未动，赢的是赔付）。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_ok", `高风险节点——押${kindLabel} ${stake} 胜（判定明细：${roll.detail.text}）：得${rewardLabel} ${reward}（注 ×${GAMBLE_NODES.winRewardMult}），现有${kindLabel} ${kind === "hp" ? c.hp : c.stones}${kind === "stones" ? "" : `、修为 ${c.cultivation}`}。`);
        } else {
          if (kind === "stones") c.stones -= stake; else c.hp = Math.max(1, c.hp - stake);
          const clamped = kind === "hp" && c.hp === 1 && stake >= current - 1 && current > 1;
          c.lastRoll = { label: `${node.title}·押${kindLabel} ${stake}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: kind === "hp" ? `一掷定音——这一注输了，${stake} 点气血被节点收去，你扶着石壁喘了口气：气血还剩 ${c.hp} 点——赌命不真死。` : `一掷定音——这一注输了，${stake} 灵石归了庄家。愿赌服输。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_fail", `高风险节点——押${kindLabel} ${stake} 负（判定明细：${roll.detail.text}）：失去${kindLabel} ${stake}，现有${kindLabel} ${kind === "hp" ? c.hp : c.stones}${clamped ? "（本会押空，气血钳制留 1 点，不致死）" : ""}。`);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-420 高危致命际遇：选项 1 = 抽身撤退——不掷骰、无损离
      // 开（摆事件时已明示的保底出口，服务端照单全收）；选项
      // 0 = 迎战——走 Q34 斗法链（d20，与寻仇同一系统口径，难
      // 度以待决选项为准、摆出时已按境界斜率算好）：胜则按配
      // 置表发缴获（灵石/修为，走既有 applyEffects），败则伤
      // 势致命——气血归零并以「横死」死因走既有 checkDeath 死
      // 亡链（死因字符串不含「陨落/寿元/坐化」，checks.ts 的
      // memoryBaseFor 归入横死口径：基础记忆保留 0%、境界加成
      // 与封顶规则照旧，不另造死亡系统）。致命际遇不绑路线/
      // 委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("peril:")) {
        const locId = pending.id.slice("peril:".length);
        const zone = perilZoneAt(locId);
        const opt = pending.options[args.optionIdx];
        if (!zone || !opt || c.locationId !== locId) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        const locName = locById(locId)?.name ?? locId;
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `${zone.title}·抽身撤退`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收敛气息、借势退走，${zone.foeName}没有追来——全身而退，分毫无损。` };
          pushLog(state, c.lifeNo, "event", `致命际遇——抽身撤退：你避开了${zone.foeName}的锋芒，全身而退。活着，才有下文。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        // Q34：迎战属斗法，走斗法系统骰面 d20（难度按境界差：
        // 摆出时已按配置斜率随玩家境界缩放，见 perilFightDcFor）。
        const roll = rollCheck(state, c, opt.attr, opt.dc, 0, [], "normal", { system: "combat" });
        if (roll.success) {
          applyEffects(state, { stones: zone.winStones, cult: zone.winCult });
          c.lastRoll = { label: `${zone.title}·迎战${zone.foeName}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `你力战${zone.foeName}，险死还生，终将它斩于${locName}——从它巢穴/遗蜕间夺得灵石 ${zone.winStones}、修为 ${zone.winCult}。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_ok", `致命际遇——迎战${zone.foeName}（判定明细：${roll.detail.text}）：险死还生，夺宝而归（灵石 ${zone.winStones} / 修为 ${zone.winCult}）。`);
          c.pendingEvent = null;
        } else {
          c.lastRoll = { label: `${zone.title}·迎战${zone.foeName}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `${zone.foeName}的杀招快过你的剑——眼前一黑，你知道这一世到此为止了。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_fail", `致命际遇——迎战${zone.foeName}（判定明细：${roll.detail.text}）：你明知风险仍选了迎战，败局即是死局。`);
          c.hp = 0;
          c.pendingEvent = null;
          c.route = null;
          checkDeath(state, `横死于${locName}的致命际遇「${zone.title}」`);
        }
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-430 猎杀夺宝：选项 1 = 退避离开——不掷骰、无损、不
      // 计次了结（遗种还在此地出没，本世后续探索还可能再
      // 遇；猎杀可重复呈现、无每世一次闸门）；选项 0 = 迎战
      // ——走 settleHuntFight：战斗本体是既有斗法链 resolve-
      // Fight（Q34 斗法 d20，遗种强度按当前境界标定；non-
      // Lethal 钳制——败北伤害按斗法公式结算但钳制气血最低
      // 1 点、不调 checkDeath，绝不致死，与 U-420 致命际遇
      // 区分）；胜则宝骨入行囊（既有材料通道）+ 未学过时学
      // 得宝术（本世被动），败则无宝无术、只留伤势。结算前
      // 复核门槛与出没：未达元婴（U-417 锁）、遗种不在此地
      // 出没或标记对不上（存档被构造）时按事件失效收卡（呈
      // 现守卫同口径，构造请求到不了结算）。
      if (pending.id.startsWith("hunt:")) {
        const species = huntBeastById(pending.id.slice("hunt:".length));
        const opt = pending.options[args.optionIdx];
        if (!species || !opt || pending.hunt?.speciesId !== species.id || pending.hunt?.locationId !== c.locationId || !species.locationIds.includes(c.locationId) || !entryUnlockedFor(c, "hunt_treasure")) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `猎杀夺宝·${species.name}·退避离开`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你压下猎杀的念头，悄然退开——${species.name}没有追来。退避不计次：它还会在此地出没，想清楚了再战。` };
          pushLog(state, c.lifeNo, "event", `猎杀夺宝——退避离开：你没猎「${species.name}」这一场，无损、不计次，遗种还会在此地再现。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        c.pendingEvent = null;
        settleHuntFight(state, species);
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-437 借势/虚张声势：三选固定——选项 0 = 借势唬人
      // （一次 Q34 探索 d80：成功无伤解围、宗门声望 +2 经
      // applyReputation 同口径落既有 sectContrib；失败声望
      // −3（下限 0）并在同一次结算内自动转入战斗）、选项
      // 1 = 硬扛开打（直接进入同一场战斗）、选项 2 = 转身
      // 退走（不掷骰、零代价、状态零变化）。战斗走 settle-
      // BluffEncounter 内的斗法链（nonLethal 钳制：败北气
      // 血最低 1 点、不调 checkDeath，绝不致死，与 U-428/
      // U-430 同口径）。借势无门槛：结算前只复核待决标记
      // 与皮对得上（存档被构造时按事件失效收卡），不复核
      // 境界/宗门/地点——未入宗门、声望为 0 照常结算（声
      // 望加成为 0）。借势不绑路线/委托/掉落尾巴，了结即
      // 返回。
      if (pending.id.startsWith("bluff:")) {
        const skin = bluffSkinById(pending.id.slice("bluff:".length));
        const opt = pending.options[args.optionIdx];
        if (!skin || !opt || pending.bluff?.skinId !== skin.id || args.optionIdx < 0 || args.optionIdx > 2) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        const choice = args.optionIdx === 0 ? "bluff" : args.optionIdx === 1 ? "fight" : "retreat";
        c.pendingEvent = null;
        settleBluffEncounter(state, skin, choice, opt);
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-438 百年妖兽之乱 · 妖潮预警：单选项，选定即了结
      // （预警记账在推演排队时已落 warnedCycle、备战窗口已
      // 开，本分支只收卡 + 记一条结果骰与日志）。结算前复
      // 核待决标记（kind 与周期对得上），构造请求按事件失
      // 效收卡。预警不绑路线/委托/地点尾巴，了结即返回。
      if (pending.id === "beast-warning") {
        if (!pending.beast || pending.beast.kind !== "warning" || args.optionIdx !== 0) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        c.lastRoll = { label: "妖潮预警·着手备战", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: "烽火已传回山门，宗门上下开始为百年大灾做准备——地图页顶部的备战卡已经挂出：赶在大灾临城之前，把该备的功课备足。" };
        pushLog(state, c.lifeNo, "event", "妖潮预警——已知悉：备战窗口开着，去地图页顶部备战卡上捐灵石、加练、固防，至多备战 3 次（每次大灾难度修正 −2、封顶 −6）。");
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-438 百年妖兽之乱 · 本体：三选固定——选项 0 = 出
      // 城迎击（斗法链对潮头大妖，nonLethal 钳制不致死）、
      // 选项 1 = 固守待援（一次探索判定）、选项 2 = 疏散
      // 凡人（无判定，保声望弃资源）；结算本体在 settle-
      // BeastTide（成败走既有 sectContrib 声望通道、失败气
      // 血钳到至少留 1、dead 恒 false；备战修正走判定修正
      // 链在明细留痕；落定时 handledCycle 记账、本轮备战
      // 计数清零，本周期不再重复触发）。结算前复核待决标
      // 记，构造请求按事件失效收卡。大灾不绑路线/委托/地
      // 点尾巴，了结即返回。
      if (pending.id === "beast-tide") {
        const opt = pending.options[args.optionIdx];
        if (!pending.beast || pending.beast.kind !== "tide" || !opt || args.optionIdx < 0 || args.optionIdx > 2) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        const cycle = pending.beast.cycle;
        const choice = args.optionIdx === 0 ? "fight" : args.optionIdx === 1 ? "hold" : "evacuate";
        c.pendingEvent = null;
        settleBeastTide(state, cycle, choice, opt);
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-428 险地传承争夺·夺传承二选一（第二段）：两个选项同
      // 序对应配置的两份传承——0 = 取九秘（天阶功法，走既有功
      // 法系统与图鉴；无灵根学不了折传承点）、1 = 取帝兵（顶
      // 级法宝，走既有 settleArtifactGrant 与 U-618 门槛口
      // 径）。选定即落定（heritageState 置 won），结算本体在
      // settleHeritageChoice；争夺区/争夺者对不上（存档被构
      // 造）时按事件失效收卡。争夺不绑路线/委托/掉落尾巴，了
      // 结即返回。
      if (pending.id.startsWith("heritage-choice:")) {
        const locId = pending.id.slice("heritage-choice:".length);
        const zone = heritageZoneAt(locId);
        if (!zone || c.locationId !== locId || (args.optionIdx !== 0 && args.optionIdx !== 1)) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        settleHeritageChoice(state, zone, args.optionIdx === 0 ? "technique" : "artifact");
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-428 险地传承争夺（第一段）：选项 1 = 退避离开——不
      // 掷骰、无损、不计次了结（heritageState 不动，争夺本世
      // 还会在高危五区再现）；选项 0 = 迎战——先把 herita-
      // geState 置 contested（应战即计入每世一次，此后本世不
      // 再呈现），再走 settleHeritageContestFight：战斗本体是
      // 既有斗法链 resolveFight（Q34 斗法 d20，争夺者强度按
      // 当前境界标定；nonLethal 钳制——败北伤害钳制气血最低
      // 1 点、不调 checkDeath，绝不致死）；胜则摆出第二段二选一待决事件，败则传
      // 承被夺走（heritageState 置 lost）、只记一条仇因果与叙
      // 事、不额外重罚。结算前复核门槛与状态：未达元婴
      // （U-417 锁）或本世已应战过的争夺待决一律按失效收卡
      // （呈现守卫同口径，构造请求到不了结算）。
      if (pending.id.startsWith("heritage:")) {
        const locId = pending.id.slice("heritage:".length);
        const zone = heritageZoneAt(locId);
        const opt = pending.options[args.optionIdx];
        if (!zone || !opt || c.locationId !== locId || !entryUnlockedFor(c, "peril_heritage") || (c.heritageState ?? "") !== "") { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: "传承争夺·退避离开", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收敛气息，退出了传承灵光的笼罩范围——${zone.rivalName}没有追来。退避不计次：这场争夺还会在此地等你，想清楚了再战。` };
          pushLog(state, c.lifeNo, "event", `传承争夺——退避离开：你没应${zone.rivalName}这一战，无损、不计次，争夺仍会在此地再现。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        c.heritageState = "contested";
        c.pendingEvent = null;
        settleHeritageContestFight(state, zone);
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-426 前人洞府奇遇：选项 1 = 绕道而行——不掷骰、无得
      // 失了结（奇遇未取、本世仍会在后续探索里再现）；选项
      // 0 = 伸手取物——走 settleCaveEncounter：一次 Q34 探索
      // d80 定成败，失败无奖无因果，成功得遗物（既有高价值
      // 通道三选一）并记一条前人因果入跨世因果清单、本世得
      // 因果计数 +1。奇遇不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("cave:")) {
        const skin = caveSkinById(pending.id.slice("cave:".length));
        const opt = pending.options[args.optionIdx];
        if (!skin || !opt) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `洞府奇遇·${skin.title}·绕道而行`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收回目光，绕开「${skin.title}」继续赶路——不取，不沾因果。这处洞府还封在原地，本世再来探索时，还可能再遇。` };
          pushLog(state, c.lifeNo, "event", `洞府奇遇——绕道而行：你没动「${skin.title}」里的遗物，无得失、不沾因果，洞府还会在原地等有缘人。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleCaveEncounter(state, skin, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-427 非人形态专属事件：选项 1 = 转身离开——不掷骰、无
      // 得失了结（际遇未取、本世仍会在后续探索里再现）；选项
      // 0 = 行事——走 settleFormEvent：一次 Q34 探索 d80 定成
      // 败，成功按配置奖励走既有通道、失败无奖无惩。守卫复核
      // 形态：待决事件的形态与角色当前形态对不上（存档被构造
      // 或形态已变）时按事件失效收卡，绝不给人形世结算形态奖
      // 励。形态际遇不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("form:")) {
        const found = formEventById(pending.id.slice("form:".length));
        const opt = pending.options[args.optionIdx];
        const form = formDefOf(c);
        if (!found || !opt || !form || found.form.id !== form.id || pending.form?.eventId !== found.event.id) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `形态际遇·${found.event.title}·转身离开`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收回目光，转身离开——这一桩${form.name}际遇还没到时候。不取，无得失，它还会再来。` };
          pushLog(state, c.lifeNo, "event", `形态际遇——转身离开：你没应「${found.event.title}」这一桩，无得失，际遇还会在这一世里再现。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleFormEvent(state, found.form, found.event, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-429 奇物改命：选项 1 = 任它消散——不掷骰、无得失、
      // 不计了结（奇物消散、本世仍会在后续探索里再现）；选
      // 项 0 = 融入体内——走 settleWonderFuse：无判定无代
      // 价，融入即落定本世体质（wonderId 置位、修炼收益
      // +10% 自此生效、不可取出），此后本世不再呈现。结算
      // 前复核：待决标记与事件 id 对不上、或本世已融入奇物
      //（构造存档）时按事件失效收卡，绝不覆盖既有体质。奇
      // 物不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("wonder:")) {
        const item = wonderById(pending.id.slice("wonder:".length));
        const opt = pending.options[args.optionIdx];
        if (!item || !opt || pending.wonder?.wonderId !== item.id || c.wonderId) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `奇物现世·${item.name}·任它消散`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收回了手——「${item.name}」的光芒一点点黯下去，散回天地之间，仿佛从未现世。不取，不改命，这一世的体质还是原来的体质。它散了，但缘分未断：本世再探索时，还可能再遇。` };
          pushLog(state, c.lifeNo, "event", `奇物现世——任它消散：你没融入「${item.name}」，无得失、不计，奇物散回天地，本世仍可能再遇。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleWonderFuse(state, item);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-442 观摩灵宝：选项 1 = 转身离开——不掷骰、无得失、
      // 不计了结（灵宝还在陈列地、本世仍会在后续探索里再
      // 现）；选项 0 = 凝神观摩——走 settleSpiritTreasure-
      // View：判定掷出即计次（该件记入本世已观摩清单、成败
      // 均算、本世不再呈现），成功随机一门已学功法 +1 层
      //（全满层折修为）、失败无惩罚只留观摩经历。结算前复
      // 核：待决标记与事件 id 对不上、或该件本世已观摩过
      //（构造存档）时按事件失效收卡，绝不重复计次或发奖。
      // 观摩不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("spirit:")) {
        const item = spiritTreasureById(pending.id.slice("spirit:".length));
        const opt = pending.options[args.optionIdx];
        if (!item || !opt || pending.spirit?.treasureId !== item.id || (c.spiritViewed ?? []).includes(item.id)) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `灵宝现世·${item.name}·转身离开`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收回目光，转身离开了灵宝陈列地——「${item.name}」的灵光在身后缓缓收敛。不看，不计，这一世的缘分还没用掉：再探索时，它还可能再现。` };
          pushLog(state, c.lifeNo, "event", `灵宝现世——转身离开：你没观摩「${item.name}」，无得失、不计，灵宝还在陈列地，本世仍可能再遇。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleSpiritTreasureView(state, item, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-440 量劫临世：二选固定——选项 0 = 参与量劫，走
      // settleCalamityJoin（判定掷出即本世当环结算：成功
      // 传承点 +2 与按境界一笔修为，失败仅气血折损钳到留
      // 1、dead 恒 false、不走死亡流程）；选项 1 = 旁观其
      // 变，走 settleCalamityWatch（无判定无风险、修为为
      // 参与得成的一半、无传承点）。结算前复核：待决标记
      // 与事件 id 对不上、环不是本世当环、或本世当环已结
      // 算（构造存档）时按事件失效收卡，绝不重复结算。量
      // 劫不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("calamity:")) {
        const ring = calamityRingById(pending.id.slice("calamity:".length));
        const opt = pending.options[args.optionIdx];
        const chain = calamityChainOf(state);
        if (!ring || !opt || pending.calamity?.ringId !== ring.id || calamityRingOf(state).id !== ring.id || chain.settled !== "") { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          settleCalamityWatch(state, ring);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleCalamityJoin(state, ring, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-441 避劫事件：选项 0 = 运转身法躲劫——走 settle-
      // DodgeCalamity 的判定支（一次 Q34 探索判定、难度以待
      // 决选项为准）：躲过得固定档奖励，失败只受轻伤；选项
      // 1 = 硬扛过去——不掷骰、同样的轻伤、无奖励。两支都
      // 钳气血留 1、绝不调 checkDeath。结算前复核：待决标
      // 记与劫皮对不上（构造存档）时按事件失效收卡。避劫不
      // 绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("dodge:")) {
        const skin = dodgeSkinById(pending.id.slice("dodge:".length));
        const opt = pending.options[args.optionIdx];
        if (!skin || !opt || pending.dodge?.skinId !== skin.id) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          settleDodgeCalamity(state, skin, null);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleDodgeCalamity(state, skin, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // 第 27 批 U-129 魔化分支：选项 0 = 堕入魔道——不掷
      // 骰，本世魔化落定（demonized：斗法加成经 fateCheck-
      // Bonus 同通道、业力按配置偏移、倾向不再累积，陨落后
      // 按 U-128 魔化形态转世）；选项 1 = 镇压魔心——一次
      // 神识判定（难度以待决快照为准）：胜则倾向按配置砍
      // 半，败则倾向退到阈值下沿、气血按配置受损（钳 ≥1、
      // 不致死、不调 checkDeath）。结算前复核：待决标记缺
      // 失或已魔化（构造存档）时按事件失效收卡。
      if (pending.id === "demon-branch") {
        const opt = pending.options[args.optionIdx];
        if (!opt || !pending.demonBranch || c.demonized) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 0) {
          c.demonized = true;
          c.demonTendency = 0;
          applyEffects(state, { karma: ATTRITION.demon.embraceKarma });
          pushLog(state, c.lifeNo, "event", `😈 堕入魔道：你把心底那头兽放了出来——魔气贯体，本世魔化落定：斗法检定 +${ATTRITION.demon.embraceCombatBonus}、业力 ${ATTRITION.demon.embraceKarma}（现 ${c.karma}）。自此入魔倾向不再累积——已经在里面了，还攒什么？这一世若陨落，魔念随魂过桥，下一世以魔化形态转世。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 1) return toResponse(state);
        const roll = rollCheck(state, c, "sense", pending.demonBranch.dc, 0, [], "normal", { system: "explore" });
        if (roll.success) {
          const cut = Math.floor((c.demonTendency ?? 0) * ATTRITION.demon.suppressCutPct / 100);
          c.demonTendency = Math.max(0, (c.demonTendency ?? 0) - cut);
          c.lastRoll = { label: "镇压魔心", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: "魔心被镇下去了——至少这一回。", detail: roll.detail };
          pushLog(state, c.lifeNo, "event_ok", `😈 镇压魔心：你以神识为锁、道心为钥，把那头兽重新锁回心底——入魔倾向 −${cut}（现 ${c.demonTendency}/${ATTRITION.demon.threshold}）。判定明细：${roll.detail.text}。锁得住一回，锁不住一世：杀伐再积、魔心还会再攒、再来。`);
        } else {
          const hpLoss = Math.floor(c.maxHp * ATTRITION.demon.suppressFailHpPct / 100);
          c.hp = Math.max(1, c.hp - hpLoss);
          c.demonTendency = ATTRITION.demon.threshold - ATTRITION.demon.suppressFailDrop;
          c.lastRoll = { label: "镇压魔心", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: "没压住——魔心退到暗处，继续等你。", detail: roll.detail };
          pushLog(state, c.lifeNo, "event_fail", `😈 镇压魔心未成：神识锁链被那头兽生生挣开（判定明细：${roll.detail.text}）——它没赢，只是退到暗处：入魔倾向退至 ${c.demonTendency}/${ATTRITION.demon.threshold}、气血 −${hpLoss}（钳 ≥1，不致死）。下一次它再找上门，不会太久。`);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // 第 25 批 U-121 根骨窥伺：选项 0 = 护骨迎战——一次
      // Q34 体魄判定（难度以待决为准）：胜则夺回灵石、本世
      // 不再窥伺（rootLossWarded）；败则根骨被夺。选项 1 =
      // 舍骨保命——不掷骰，修为尽失、根基感悟落定、业力按
      // 配置入账。两支都不致死（尽失不清气血致死链）、不调
      // checkDeath。结算前复核：待决标记缺失或感悟已在身
      // （构造存档）时按事件失效收卡。根骨不绑路线/委托/掉
      // 落尾巴，了结即返回。
      if (pending.id === "root-loss") {
        const opt = pending.options[args.optionIdx];
        if (!opt || !pending.rootLoss || c.rootInsight) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          applyRootLoss(state, c, "舍骨保命");
          applyEffects(state, { karma: ATTRITION.rootInsight.surrenderKarma });
          pushLog(state, c.lifeNo, "event", `🦴 舍骨保命：你亲手解开护体灵光，任那黑袍修士抽走根骨——命留下了，业力 +${ATTRITION.rootInsight.surrenderKarma}。识海里，前世今生的感悟却一页没少。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        const roll = rollCheck(state, c, "body", pending.rootLoss.dc, 0, [], "normal", { system: "explore" });
        c.lastRoll = { label: "护骨迎战", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: roll.success, text: roll.success ? "根骨护住了！" : "根骨被夺……", detail: roll.detail };
        if (roll.success) {
          c.rootLossWarded = true;
          applyEffects(state, { stones: ATTRITION.rootInsight.wardStones });
          pushLog(state, c.lifeNo, "event_ok", `🦴 护骨迎战：你硬接了他三掌，反手扣住他的腕脉——黑袍修士吃痛退开，怀中灵石撒了一地（+${ATTRITION.rootInsight.wardStones}）。他阴恻恻地看了你一眼，转身没入人群：这一世，他不会再来了。判定明细：${roll.detail.text}。`);
        } else {
          applyRootLoss(state, c, "护骨迎战落败");
          pushLog(state, c.lifeNo, "event_fail", `🦴 护骨迎战落败：判定明细：${roll.detail.text}。黑袍修士的手掌按上你的脊背，一股阴寒顺着脊骨抽走了什么——他飘然远去，只留下一句「好骨，替人收着了」。`);
        }
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-431 跨世旁观大事件：两个选项皆为见证抉择——不掷
      // 骰、无斗法、无代价，选定即见证落定（走 settleLe-
      // gendWitness：见证记录入跨世见证集、双写编年史、带
      // 收益的抉择按配置走既有感悟通道）。结算前复核：待
      // 决标记与事件 id 对不上、选项越界、或该传说已被见
      // 证（构造存档）时按事件失效收卡，绝不重复记录或重
      // 复发奖。旁观不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("legend:")) {
        const legend = legendById(pending.id.slice("legend:".length));
        const opt = pending.options[args.optionIdx];
        const choice = legend?.choices[args.optionIdx];
        if (!legend || !opt || !choice || pending.legend?.legendId !== legend.id || (state.witnessedLegends ?? []).some((w) => w.legendId === legend.id)) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        settleLegendWitness(state, legend, choice);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-432 借尸转生凭据现世：选项 1 = 不取离开——不掷
      // 骰、无得失、不计了结（凭据留在原地、本世仍会在后续
      // 探索里再现）；选项 0 = 收下凭据——走 settleCorpse-
      // Take：无判定无代价，凭据落盘进单槽（本世内持有、
      // 跨死亡保留到轮回结算）。结算前复核：待决标记与事件
      // id 对不上、二档身份查无此人、或已持有凭据（构造存
      // 档）时按事件失效收卡，绝不覆盖既有凭据。凭据不绑路
      // 线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("corpse:")) {
        const opt = pending.options[args.optionIdx];
        const tier = pending.corpse?.tier ?? "";
        const identity = tier === "identity" ? (corpseIdentityById(pending.corpse?.identityId ?? "") ?? null) : null;
        if (!opt || !pending.corpse || (tier !== "corpse" && tier !== "identity") || (tier === "identity" && (!identity || pending.id !== `corpse:${identity.id}`)) || (tier === "corpse" && pending.id !== "corpse:nameless") || !!state.corpseCredential) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: "借尸凭据·不取离开", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: "你把手收了回来——死者为大，这具尸身/身份就留给有缘人吧。不取，无得失，它还会在这一世里再现。" };
          pushLog(state, c.lifeNo, "event", "借尸凭据——不取离开：你没收下这具凭据，无得失、不计，它还会再现。");
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleCorpseTake(state, tier, identity);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-433 寿元回溯之机现世：选项 1 = 任它散去——不掷
      // 骰、无得失、不计了结（碎片散回时光、本世仍会在后续
      // 探索里再现）；选项 0 = 收下——走 settleRetroTake：
      // 无判定无代价，机会 +1 记入 retroChances（上限封
      // 顶）。结算前复核：待决标记对不上、机会已满（构造
      // 存档）、或 U-435 金手指门闩未解锁（构造存档摆出）
      // 时按事件失效收卡，绝不溢出上限、未觉醒绝不入账。机会不绑路
      // 线/委托/掉落尾巴，了结即返回。发动回溯本体在社交动
      // 作 retrocognize（actions-world），不在此处。
      if (pending.id === "retro:chance") {
        const opt = pending.options[args.optionIdx];
        if (!opt || pending.retro?.kind !== "chance" || Math.floor(c.retroChances ?? 0) >= RETROCOGNITION.maxChances || !retroGateUnlocked(state)) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: "回溯之机·任它散去", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: "你松开识海——那点时光碎片无声地散回长河，仿佛从未亮起。不取，无得失，它还会在这一世里再现。" };
          pushLog(state, c.lifeNo, "event", "回溯之机——任它散去：你没收下这段时光碎片，无得失、不计，它还会再现。");
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleRetroTake(state);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-434 轮回心态专属事件：选项 1 = 收手离开——不掷骰、
      // 无得了结（际遇未取、本世仍会在后续探索里再现）；选
      // 项 0 = 行事——走 settleMindsetEvent：一次 Q34 探索
      // d80 定成败，成功按配置奖励走既有通道、失败无奖无
      // 惩。守卫复核解锁：待决事件所属档位的 minLife 必须 ≤
      // 当前世数（存档被构造或世数已变时按事件失效收卡），
      // 绝不给未达档的角色结算心态奖励。心态际遇不绑路线/
      // 委托/掉落尾巴，了结即返回。
      // 第 50 批 U-452：图谱事件结算——按待决 id 与当前图谱
      // 节点双重对上才认账；所选选项即出边：走一次 Q34 探索
      // d80 判定（dc 0 的选项不掷骰、直达），成败只改这一句
      // 的叙事、不改去向（图的结构由出边定、不由骰子定）；
      // 出边有目标节点则把下一节点摆成新的待决事件续走，
      // 出边为空（终点）则走完结算：发放图谱完结奖励、清
      // 图谱状态。
      if (pending.id.startsWith("passage:")) {
        const node = passageNodeById(pending.id.slice("passage:".length));
        const opt = pending.options[args.optionIdx];
        const def = node?.options[args.optionIdx];
        if (!node || !opt || !def || c.passageNode !== node.id) { c.pendingEvent = null; c.passageNode = ""; await saveState(ctx, state); return toResponse(state); }
        let success = true;
        let detailText = "此路无须检定，径直走通。";
        if (def.dc > 0) {
          const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
          success = roll.success;
          detailText = roll.detail.text;
          c.lastRoll = { label: `图谱事件·${node.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success, text: success ? def.okText : def.failText, detail: roll.detail };
        } else {
          c.lastRoll = { label: `图谱事件·${node.title}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: def.okText };
        }
        pushLog(state, c.lifeNo, success ? "event_ok" : "event_fail", `🗺️ 图谱事件·${node.title}：你选了「${def.label}」——${success ? def.okText : def.failText}（判定明细：${detailText}）`);
        if (def.to) {
          presentPassageNode(state, def.to);
          await saveState(ctx, state);
          return toResponse(state);
        }
        c.passageNode = "";
        c.pendingEvent = null;
        applyEffects(state, EXPLORE_FRONTIER.passage.finalReward);
        pushLog(state, c.lifeNo, "event_ok", `🗺️ 图谱事件走完：「${node.title}」是这张图的终点——木匣之约已了，图谱完结奖励灵石 +${EXPLORE_FRONTIER.passage.finalReward.stones}、修为 +${EXPLORE_FRONTIER.passage.finalReward.cult} 入账。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (pending.id.startsWith("mindset:")) {
        const found = mindsetEventById(pending.id.slice("mindset:".length));
        const opt = pending.options[args.optionIdx];
        if (!found || !opt || pending.mindset?.eventId !== found.event.id || pending.mindset?.tierId !== found.tier.id || c.lifeNo < found.tier.minLife) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `心态际遇·${found.event.title}·收手离开`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你把抬起的手又放下了——这一桩「${found.tier.name}」行事，今日火候未到。不取，无得失，它还会再来。` };
          pushLog(state, c.lifeNo, "event", `心态际遇——收手离开：你没应「${found.event.title}」这一桩，无得失，际遇还会在这一世里再现。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleMindsetEvent(state, found.tier, found.event, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-436 开辟据点：选项 1 = 暂且放弃——不掷骰、无得失、
      // 不计了结（灵脉留在原地、本世仍会在后续探索里再现）；
      // 选项 0 = 开辟——走 settleStrongholdFound：一次 Q34 探
      // 索 d80 定成败，成功据点落盘（名对取待决标记的呈现快
      // 照）、失败只留叙事与日志（不开辟、无产出、无额外重
      // 罚）。结算前复核：待决标记与地点对不上、角色已不在该
      // 地点、或据点已满（构造存档）时按事件失效收卡，绝不
      // 溢出上限。据点产出走跨年结算（settleStrongholdYear），
      // 不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("stronghold:")) {
        const locId = pending.id.slice("stronghold:".length);
        const site = strongholdSiteAt(locId);
        const opt = pending.options[args.optionIdx];
        if (!site || !opt || pending.stronghold?.locationId !== locId || c.locationId !== locId || (c.strongholds ?? []).length >= STRONGHOLDS.maxStrongholds || (c.strongholds ?? []).some((s) => s.locationId === locId)) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `开辟据点·${locById(locId)?.name ?? locId}·暂且放弃`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你把勘脉的罗盘收了起来——这处「${pending.stronghold.veinName} · ${pending.stronghold.oasisName}」先留着吧。不取，无得失，它还会在这一世里再现。` };
          pushLog(state, c.lifeNo, "event", `开辟据点——暂且放弃：你没动「${locById(locId)?.name ?? locId}」的这处灵脉与绿洲，无得失、不计，它还会再现。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleStrongholdFound(state, site, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-425 遗府探秘：选项 1 = 暂且退去——不掷骰、不计次，
      // 无损了结（遗府未探、本世仍会在后续探索里再现）；选项
      // 0 = 深入探秘——走 settleRelicProbe：判定掷出即计次
      // （该遗府本世封府），一次 Q34 探索 d80 定成败，成功按
      // 判定档位二选一发奖（高档功法传承 / 低档仙缘珍宝），
      // 失败无奖。遗府不绑路线/委托/掉落尾巴，了结即返回。
      if (pending.id.startsWith("relic:")) {
        const locId = pending.id.slice("relic:".length);
        const def = relicSiteAt(locId);
        const opt = pending.options[args.optionIdx];
        if (!def || !opt || c.locationId !== locId) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          c.lastRoll = { label: `遗府探秘·${def.title}·暂且退去`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收回迈出去的脚步，退出「${def.title}」——不探，不计次。这处遗府还封在原地，本世再来此地探索时，它还可能现世。` };
          pushLog(state, c.lifeNo, "event", `遗府探秘——暂且退去：你没探「${def.title}」，遗府未动、本世不计次，还会在此地等你。`);
          c.pendingEvent = null;
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        settleRelicProbe(state, def, opt);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // Q18 仇敌寻仇：胜则仇怨大减（清零则此怨了结），败则伤上加伤、仇怨更深。
      if (pending.id.startsWith("ambush:")) {
        const npcId = pending.id.slice("ambush:".length);
        const rel = c.relations.find((r) => r.npcId === npcId && r.kind === "enemy");
        const opt = pending.options[args.optionIdx];
        if (!rel || !opt) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        // Q34：寻仇属复仇，走斗法系统骰面 d20（难度按境界差：寻仇
        // 基准难度本就随玩家境界与仇怨算，见 AMBUSH_CHECK）。
        const roll = rollCheck(state, c, opt.attr, opt.dc, 0, [], "normal", { system: "combat" });
        const success = roll.success;
        let text = "";
        if (args.optionIdx === 0) {
          if (success) {
            // U-418：纵深夺宝——寻仇获胜的缴获同走通用探索回报
            // 倍率（摆事件时的快照在 pending.depth；浅层无此快
            // 照、逐字不变）。业力不放大（非夺宝回报）。
            applyEffects(state, pending.depth ? { ...scaleDepthReward({ stones: 25, cult: 20 }, pending.depth.rewardMult), karma: 2 } : { stones: 25, cult: 20, karma: 2 });
            rel.bond -= 45;
            text = rel.bond <= 0 ? `你胜了这一场，${rel.name}收剑退走：「这笔账，一笔勾销。」仇怨就此了结。` : `你胜了这一场，${rel.name}恨恨退走，仇怨消减大半。`;
          } else {
            applyEffects(state, { hp: -34 });
            rel.bond = Math.min(100, rel.bond + 5);
            text = `你败下阵来，${rel.name}也不追击，只冷笑一声没入林影——这梁子，结得更深了。`;
          }
        } else if (args.optionIdx === 1) {
          if (success) {
            applyEffects(state, { stones: -40 });
            rel.bond -= 35;
            text = rel.bond <= 0 ? `你赔上一笔灵石，${rel.name}掂了掂钱袋，转身离去——破财免灾，此怨了结。` : `你赔上一笔灵石，${rel.name}的脸色缓和了些，仇怨消减。`;
          } else {
            applyEffects(state, { stones: -70, hp: -15 });
            text = `${rel.name}收了灵石却翻脸动手，你又赔钱又挨打，亏到家了。`;
          }
        } else {
          if (success) {
            rel.bond -= 10;
            text = `你脚底抹油窜入山林，${rel.name}追之不及，只在后面骂了几声。`;
          } else {
            applyEffects(state, { hp: -30 });
            rel.bond = Math.min(100, rel.bond + 5);
            text = `没跑出多远就被${rel.name}截住揍了一顿，拖着伤腿才甩脱。`;
          }
        }
        if (rel.bond <= 0) c.relations = c.relations.filter((r) => r !== rel);
        c.lastRoll = { label: `仇敌寻仇·${opt.label}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success, text, detail: roll.detail };
        pushLog(state, c.lifeNo, success ? "social" : "event_fail", `仇敌寻仇——${opt.label}（判定明细：${roll.detail.text}）：${text}`);
        c.pendingEvent = null;
        checkDeath(state, "陨落于仇敌寻仇");
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-378 见好就收：抉择待决事件（id 为 loop:<事件id>，进行状态
      // 在 pending.loop）。选项 0 = 继续加圈：立刻按放大后的难度与
      // 成败效果结算下一圈——成功则刷新抉择（圈数 +1、收获累计），
      // 失败则按该圈失败效果结束事件（先前各圈收获已落袋、不追
      // 扣）；选项 1 = 见好就收：按当前累计结算收手，已得收获全部
      // 保留。每圈只呈现这一次抉择，抉择本身不掷骰、不耗时。
      if (pending.id.startsWith("loop:")) {
        const loop = pending.loop;
        // U-410：年度事件的加圈抉择继承年度标记（见主分支构建
        // 处）——收手与加圈失败了结时补记年度了结日志，继续加圈
        // 时把标记传给下一圈的抉择待决事件。
        const annualMark = pending.annual;
        const ev = loop ? EVENTS.find((e) => e.id === loop.eventId) : undefined;
        const opt = ev?.options[loop?.optionIdx ?? -1];
        if (!loop || !ev || !opt) { c.pendingEvent = null; await saveState(ctx, state); return toResponse(state); }
        if (args.optionIdx === 1) {
          const gainsText = formatEffectGains(loop.gains) || "无";
          c.lastRoll = { label: `${ev.title}·见好就收`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `见好就收，抽身而退。这一趟共探 ${loop.round} 圈，收获 ${gainsText}，全数落袋。` };
          pushLog(state, c.lifeNo, "event_ok", `${ev.title}——见好就收：探到第 ${loop.round} 圈收手，累计收获 ${gainsText} 全部保留。`);
          if (annualMark) pushLog(state, c.lifeNo, "event_ok", `📅 第 ${annualMark.year} 年 · 年度事件了结：「${ev.title}」${annualMark.grand ? "（年度大事件）" : ""}——这一年的际遇就此翻篇。`);
          bumpGroupCount(c);
          // U-386/U-398：加圈事件在最终结算（收手/失败）时
          // 计一次本地点探索并记游历日记（年度事件不绑地点、
          // 不计不记，与主分支同口径）。
          if (!annualMark) { bumpExploreCount(c); recordTravelDiary(state, ev.title, opt.label, true); }
          // U-388：这桩际遇在本地点结算完毕，推进「探索」类委托进度。
          bumpCommissions(state, "explore", c.locationId);
          // U-389：同一桩际遇同样推进「探索」类限时帖进度。
          bumpTimedEvents(state, "explore", c.locationId);
          // U-407：同一桩际遇同样推进连环任务当前阶段的「探索」目标。
          bumpQuests(state, "explore", { locationId: c.locationId });
          c.pendingEvent = null;
          // U-381：路线事件至此结算完毕，推进路线一层（无路线时 no-op）。
          finishRouteStep(state, c);
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (args.optionIdx !== 0) return toResponse(state);
        const round = loop.round + 1;
        const dc = loopDcFor(loop.baseDc, round);
        // Q34：加圈判定仍走探索系统骰面 d80（难度已在基准标尺上
        // 按 EVENT_LOOP 倍率放大，rollCheck 照旧等概率换算）。
        // U-439：带 era 快照的加圈判定同走时代钳制（与首圈同口径）。
        const roll = rollCheck(state, c, opt.attr, dc, eventBonusFor(c, ev) + fateCheckBonus(c, "explore"), pending.era ? [eraDcClampModifier(c, "explore", opt.attr)] : [], "normal", { system: "explore" });
        const before = snapshotResources(c);
        // U-418：加圈结算同走纵深回报倍率——成功圈的正向灵石/修
        // 为在加圈倍率之外再按纵深倍率放大（depth 快照由首圈待
        // 决事件经 loopDecisionEvent 逐圈携带）；失败圈不放大。
        // U-439：时代回报倍率同点叠加（era 快照同路由携带、各
        // 自取整）；失败圈不放大。
        const loopEff = roll.success ? scaleEffectForLoop(opt.ok, round) : scaleEffectForLoop(opt.fail, round);
        let loopReward = loopEff;
        if (roll.success && pending.depth) loopReward = scaleDepthReward(loopReward, pending.depth.rewardMult);
        if (roll.success && pending.era) loopReward = scaleEraReward(loopReward, ERA_EVENTS.multiplier);
        // U-386：加圈收益同走地点探索衰减（年度事件不绑地点、
        // 仍走组级 decayed，与改前一致）。
        applyEffects(state, loopReward, annualMark ? { decayed: roll.success } : { exploreDecayed: roll.success });
        const roundGains = diffResources(before, c);
        if (roll.success) {
          const gains = mergeGains(loop.gains, roundGains);
          c.lastRoll = { label: `${ev.title}·${opt.label} 第${round}圈`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: opt.okText, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_ok", `${ev.title}——${opt.label}第 ${round} 圈（难度与收益 ×${multText(round)}；判定明细：${roll.detail.text}）：${opt.okText} 本圈落袋 ${formatEffectGains(roundGains) || "无"}，累计 ${formatEffectGains(gains) || "无"}——继续加圈，还是见好就收？`);
          c.pendingEvent = loopDecisionEvent(ev, opt, { ...loop, round, gains }, pending.depth, pending.era);
          if (annualMark) c.pendingEvent.annual = annualMark;
          checkDeath(state, `陨落于「${ev.title}」`);
          if (c.dead) { c.pendingEvent = null; c.route = null; }
        } else {
          c.lastRoll = { label: `${ev.title}·${opt.label} 第${round}圈`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: opt.failText, detail: roll.detail };
          pushLog(state, c.lifeNo, "event_fail", `${ev.title}——${opt.label}第 ${round} 圈（难度与收益 ×${multText(round)}；判定明细：${roll.detail.text}）：${opt.failText} 这一趟止步于此；先前 ${loop.round} 圈的收获 ${formatEffectGains(loop.gains) || "无"} 早已落袋，不受影响。`);
          if (annualMark) pushLog(state, c.lifeNo, "event_fail", `📅 第 ${annualMark.year} 年 · 年度事件了结：「${ev.title}」${annualMark.grand ? "（年度大事件）" : ""}——这一年的际遇就此翻篇。`);
          bumpGroupCount(c);
          if (!annualMark) { bumpExploreCount(c); recordTravelDiary(state, ev.title, opt.label, false); }
          // U-388：这桩际遇在本地点结算完毕，推进「探索」类委托进度。
          bumpCommissions(state, "explore", c.locationId);
          // U-389：同一桩际遇同样推进「探索」类限时帖进度。
          bumpTimedEvents(state, "explore", c.locationId);
          // U-407：同一桩际遇同样推进连环任务当前阶段的「探索」目标。
          bumpQuests(state, "explore", { locationId: c.locationId });
          c.pendingEvent = null;
          checkDeath(state, `陨落于「${ev.title}」`);
          // U-381：路线事件至此结算完毕，推进路线一层（无路线时 no-op）。
          finishRouteStep(state, c);
        }
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-416 灵力暴走：走专属结算分支——判定链与普通事件同一
      // 条（Q34 探索 d80、U-377 代价照常），但守三条 U-416 红
      // 线：① 气血损失钳制不致死（结算后气血至少余 1）；② 绝
      // 不调 checkDeath——暴走不触发死亡 / 轮回 / Q35 走火入魔
      // 死亡口径 / 记忆规则中的任何一条；③ 结算后留下「灵力紊
      // 乱」debuff（到期月份 = 当前累计月份 + 配置 disorder-
      // Months，期间修炼收益按配置打折，到期由 advanceMonths
      // 的 settleResonanceDisorder 自动消散）。暴走不绑地点：
      // 不推进地点口径的委托 / 限时帖 / 连环任务、不挂地点结算
      // 尾巴（整段先于主分支返回）。
      if (pending.resonance?.kind === "rampage") {
        const ev = RAMPAGE_EVENT_DEF;
        const opt = ev.options[args.optionIdx];
        if (!opt) return toResponse(state);
        const optCost = pending.options[args.optionIdx]?.cost;
        let costNote = "";
        if (optCost) {
          if (eventCostBlockReason(c, optCost)) return toResponse(state);
          applyEventCost(state, optCost);
          costNote = `先付代价（${formatEventCost(optCost)}），`;
        }
        const optDc = pending.options[args.optionIdx]?.dc ?? opt.dc;
        const roll = rollCheck(state, c, opt.attr, optDc, eventBonusFor(c, ev), [], "normal", { system: "explore" });
        const success = optDc <= 0 ? true : roll.success;
        applyEffects(state, success ? opt.ok : opt.fail, { decayed: success });
        // 红线①：气血钳制——暴走伤得再重，也留一口气在。
        if (c.hp < 1) c.hp = 1;
        // 红线③：紊乱 debuff 落盘（只落到期月份，状态本身不存）。
        c.resonanceDisorderUntil = c.totalMonths + RESONANCE.disorderMonths;
        const text = success ? opt.okText : opt.failText;
        c.lastRoll = { label: `${ev.title}·${opt.label}`, dice: optDc > 0 ? roll.dice : 0, bonus: optDc > 0 ? roll.bonus : 0, total: optDc > 0 ? roll.total : 0, dc: optDc > 0 ? roll.dc : 0, success, text, ...(optDc > 0 ? { detail: roll.detail } : {}) };
        pushLog(state, c.lifeNo, success ? "event_ok" : "event_fail", `${ev.title}——${opt.label}（判定明细：${roll.detail.text}）：${costNote}${text}`);
        pushLog(state, c.lifeNo, "event", `🌀 灵力紊乱：暴走虽平，经脉里的乱流还得养 ${RESONANCE.disorderMonths} 个月——紊乱期间修炼收益 −${RESONANCE.disorderCultivatePenaltyPct}%，到期自动消散。这只是体内的小劫：不伤寿元、不动记忆、不涉轮回。`);
        c.pendingEvent = null;
        await saveState(ctx, state);
        return toResponse(state);
      }

      // U-402：待决事件也可能来自随机探索的模式子池（远征/探秘/
      // 试炼塔）——先查地点事件池、再查模式池，两池 id 经配置自
      // 检互不撞车，查到哪桩就按哪桩的选项结算，链路同一条。
      // U-410：年度事件的个人事件本就在 EVENTS 里（同一查表命
      // 中）；年度大事件在年度小池里，作第三查。
      // U-412：翻格事件主池抽的本就在 EVENTS 里（同一查表命
      // 中）；兜底小事件在翻格专属小池里，作第四查。
      // U-416：共鸣奇遇在共鸣专属小池里，作第五查（暴走事件不
      // 走本查——已在上方专属分支结算）。
      const ev = EVENTS.find((e) => e.id === pending.id) ?? randomExploreEventById(pending.id) ?? annualEventById(pending.id) ?? gridFallbackEventById(pending.id) ?? resonanceEventById(pending.id);
      const opt = ev?.options[args.optionIdx];
      if (!ev || !opt) return toResponse(state);
      const isModeEvent = isRandomExploreEventId(pending.id);
      // U-410：年度事件标记（个人/大事件同）：结算后补记了结日
      // 志，且与模式事件同口径跳过地点结算尾巴（年度事件不绑地
      // 点——不推进地点口径的委托/限时帖/连环任务、不结日常委
      // 托、不挂残页/拾矿/法宝三掷）。
      const annualMark = pending.annual;
      // U-412：翻格标记——翻格事件与年度事件同口径跳过地点结算
      // 尾巴（不绑地点：不推进地点口径的委托/限时帖/连环任务、
      // 不结日常委托、不挂残页/拾矿/法宝三掷）。翻格主池事件经
      // 配置分类排除带 loop 选项者，故不会进上方加圈链。
      const gridMark = pending.grid;
      // U-416：共鸣标记——共鸣奇遇与年度 / 翻格事件同口径跳过
      // 地点结算尾巴（不绑地点），了结后补记一条共鸣了结日志。
      //（暴走已在上方专属分支返回，走不到这里。）
      const resonanceMark = pending.resonance;
      // U-377 代价模板：标价以待决选项里的 cost 为准（与玩家看到的
      // 一致）。付不起 → 选项不可选：整次选择不结算、事件仍待决，
      // 状态原样返回（客户端已禁用该选项并明示原因，这里是服务端
      // 复核兜底）。付得起 → 先精确扣代价，再掷骰结算成败收益，
      // 成败都不退代价。
      const optCost = pending.options[args.optionIdx]?.cost;
      let costNote = "";
      if (optCost) {
        if (eventCostBlockReason(c, optCost)) return toResponse(state);
        applyEventCost(state, optCost);
        costNote = `先付代价（${formatEventCost(optCost)}），`;
      }
      // 结算难度以待决事件里的选项难度为准（与玩家看到的一致）：
      // Q34 机缘档位上调正是记在这里（事件原表难度不变）。
      const optDc = pending.options[args.optionIdx]?.dc ?? opt.dc;
      // Q34：探索系统骰面 d80（上下限随机缘现算）。
      // U-419：探索类仙命的情境加成并入既有额外加成（不动骰面与难度）。
      // U-439：带 era 快照的际遇（遗迹世牌堆事件）判定走时代
      // 钳制——有效难度高于本场骰面上限 −1 时钳到上限 −1，
      // 绝不出现必败（钳制进判定明细留痕）；无快照时链为空、
      // 与改前逐字一致。
      const roll = rollCheck(state, c, opt.attr, optDc, eventBonusFor(c, ev) + fateCheckBonus(c, "explore"), pending.era ? [eraDcClampModifier(c, "explore", opt.attr)] : [], "normal", { system: "explore" });
      const success = optDc <= 0 ? true : roll.success;
      const eff = success ? opt.ok : opt.fail;
      const text = success ? opt.okText : opt.failText;
      // U-378 见好就收：loop 选项成功时要按资源差值实测本圈收获，
      // 结算前先留一份资源快照（失败或无模板选项不留、路径不变）。
      const loopBefore = success && opt.loop ? snapshotResources(c) : null;
      // U-617：寻宝类法宝（寻踪罗盘）——际遇成功时灵石/修为收益按
      // 配置百分比放大（只放大正收益；代价、失败效果与事件本身的
      // 触发/难度一字不动，放大后仍走 applyEffects 的地点衰减与
      // 天赋修正）。无此 fx 时逐字不变。
      let rewardEff = eff;
      if (success) {
        const evFx = activeArtifactFx(state, c);
        if (evFx?.eventRewardPct && ((eff.stones ?? 0) > 0 || (eff.cult ?? 0) > 0)) {
          const m = 1 + evFx.eventRewardPct / 100;
          rewardEff = { ...eff, ...(eff.stones && eff.stones > 0 ? { stones: Math.floor(eff.stones * m) } : {}), ...(eff.cult && eff.cult > 0 ? { cult: Math.floor(eff.cult * m) } : {}) };
        }
        // U-418：纵深回报倍率与法宝放大同点叠加（各自取整）——
        // 只认摆事件时落下的 depth 快照（路线事件/寻仇且非浅层
        // 才有）；无快照时逐字不变。
        if (pending.depth) rewardEff = scaleDepthReward(rewardEff, pending.depth.rewardMult);
        // U-439：时代回报倍率与纵深同点叠加（各自取整）——
        // 只认摆事件时落下的 era 快照（遗迹世牌堆际遇）；无
        // 快照时逐字不变。
        if (pending.era) rewardEff = scaleEraReward(rewardEff, ERA_EVENTS.multiplier);
      }
      // U-386：地点际遇（本地点牌堆事件：路线事件/日常触发/
      // U-384 变故同走本分支）的正向收益改按「本周在当前地点
      // 的探索次数」四档衰减（exploreDecayed）；不绑地点的事
      // 件（模式/年度/翻格/共鸣）仍走既有组级 decayed 口径，
      // 与改前逐字一致。
      const locationBound = !isModeEvent && !annualMark && !gridMark && !resonanceMark;
      applyEffects(state, rewardEff, locationBound ? { exploreDecayed: success } : { decayed: success });
      // U-378 见好就收：带 loop 标记的选项掷骰成功后不结束事件——
      // 本圈收获即刻落袋（已由 applyEffects 结算完），随即给出本圈
      // 唯一一次抉择（继续加圈 / 见好就收，见 loopDecisionEvent 与
      // 上方 loop: 分支）；失败照旧单次结算结束，与无模板选项一
      // 致。loop 选项经模板校验必无关系钩子，故在此先于关系结算
      // 返回不影响 Q18。
      if (loopBefore) {
        const gains = diffResources(loopBefore, c);
        c.lastRoll = { label: `${ev.title}·${opt.label}`, dice: optDc > 0 ? roll.dice : 0, bonus: optDc > 0 ? roll.bonus : 0, total: optDc > 0 ? roll.total : 0, dc: optDc > 0 ? roll.dc : 0, success: true, text, ...(optDc > 0 ? { detail: roll.detail } : {}) };
        pushLog(state, c.lifeNo, "event_ok", `${ev.title}——${opt.label}第 1 圈（判定明细：${roll.detail.text}）：${costNote}${text} 本圈落袋 ${formatEffectGains(gains) || "无"}——继续加圈（难度与收益同涨），还是见好就收？`);
        c.pendingEvent = loopDecisionEvent(ev, opt, { eventId: ev.id, optionIdx: args.optionIdx, round: 1, baseDc: optDc, gains }, pending.depth, pending.era);
        // U-410：年度事件若带加圈选项，抉择待决事件继承年度标
        // 记——收手/失败了结时照样补记年度了结日志。
        if (annualMark) c.pendingEvent.annual = annualMark;
        checkDeath(state, `陨落于「${ev.title}」`);
        if (c.dead) { c.pendingEvent = null; c.route = null; }
        await saveState(ctx, state);
        return toResponse(state);
      }
      // Q18：事件是关系的来源——成败各可能结下一段缘或一桩仇。
      const relSpec = success ? opt.relOk : opt.relFail;
      if (relSpec) {
        // U-225 同行事件好感涨落：事件点名的人若已是旧识（友好
        // 关系），这桩共同经历不再走「结缘」的固定调整，而是按
        // 结果涨落其情谊——同甘 +companionWinBond、共苦
        // −companionLoseBond（数值进 U-269 配置表），并单记一
        // 条涨落日志；初次结缘与仇敌结怨仍走 addRelation 原路。
        const knownRel = c.relations.find((r) => r.npcId === relSpec.npc);
        if (knownRel && knownRel.kind !== "enemy") {
          const delta = success ? AFFECTION.companionWinBond : -AFFECTION.companionLoseBond;
          knownRel.bond = Math.max(0, Math.min(100, knownRel.bond + delta));
          noteRelationInteraction(c, knownRel);
          pushLog(state, c.lifeNo, "social", success
            ? `🤝 同行际遇：与${knownRel.name}共同经历「${ev.title}」——患难见真情，情谊 +${delta}（${knownRel.bond}）。`
            : `🤝 同行际遇：与${knownRel.name}共同经历「${ev.title}」——这桩事处得不甚愉快，情谊 ${delta}（${knownRel.bond}）。`);
        } else {
          addRelation(state, c, relSpec.npc, relSpec.kind, relSpec.bond, `结缘于「${ev.title}」`);
        }
      }
      if (ev.id === "cave_takeover") c.caveClaimedLife = c.lifeNo;
      c.lastRoll = { label: `${ev.title}·${opt.label}`, dice: optDc > 0 ? roll.dice : 0, bonus: optDc > 0 ? roll.bonus : 0, total: optDc > 0 ? roll.total : 0, dc: optDc > 0 ? roll.dc : 0, success, text, ...(optDc > 0 ? { detail: roll.detail } : {}) };
      // U-418：纵深放大实际发生（成功且原效果带正向灵石/修为）
      // 时在结算日志里留痕，玩家可按 ×倍率对账。
      const depthNote = success && pending.depth && pending.depth.rewardMult > 1 && ((eff.stones ?? 0) > 0 || (eff.cult ?? 0) > 0) ? `🌊 纵深${pending.depth.tierName}夺宝：灵石/修为回报按 ×${pending.depth.rewardMult} 放大结算。` : "";
      // U-439：时代放大实际发生时在结算日志里留痕，玩家可按 ×1.5 对账。
      const eraNote = success && pending.era && ((eff.stones ?? 0) > 0 || (eff.cult ?? 0) > 0) ? `🗿 遗迹开启：灵石/修为回报按 ×${ERA_EVENTS.multiplier} 放大结算。` : "";
      pushLog(state, c.lifeNo, success ? "event_ok" : "event_fail",
        optDc > 0 ? `${ev.title}——${opt.label}（判定明细：${roll.detail.text}）：${costNote}${text}${depthNote}${eraNote}` : `${ev.title}——${opt.label}：${costNote}${text}${depthNote}${eraNote}`);
      // U-410：年度事件了结补记（标明年份，与触发日志成对）——
      // 这一年的际遇就此翻篇，下一个跨年再排下一桩。
      if (annualMark) pushLog(state, c.lifeNo, success ? "event_ok" : "event_fail", `📅 第 ${annualMark.year} 年 · 年度事件了结：「${ev.title}」${annualMark.grand ? "（年度大事件）" : ""}——这一年的际遇就此翻篇。`);
      // U-416：共鸣奇遇了结补记（与触发日志成对）。
      if (resonanceMark?.kind === "encounter") pushLog(state, c.lifeNo, success ? "event_ok" : "event_fail", `✨ 共鸣奇遇了结：「${ev.title}」——四象调和的际遇就此翻篇。`);
      // 第 61 批 U-551/U-585：选项声明的叙事宏与副作用钩子在此
      // 统一执行/分发（以待决选项里复制的声明为准——玩家看到什
      // 么就结算什么；宏写叙事变量/情谊/灵石/业力，钩子跑闭关/
      // 远行/结仇，注记合并成一条编年史紧随结算日志）。未声明
      // 的选项两段都不进、与改前逐字一致。
      {
        const presented = pending.options[args.optionIdx];
        const narrativeNotes: string[] = [];
        if (presented?.macros?.length) narrativeNotes.push(...executeMacros(state, c, presented.macros));
        if (presented?.hooks?.length) narrativeNotes.push(...dispatchEventHooks(state, c, presented.hooks));
        if (narrativeNotes.length > 0) {
          pushLog(state, c.lifeNo, success ? "event_ok" : "event_fail", `📜 「${ev.title}」·${opt.label}的后续：${narrativeNotes.join("；")}。`);
        }
      }
      bumpGroupCount(c);
      // U-386/U-398：地点际遇结算落定——本地点本周探索计数
      // +1（此后际遇的衰减档位据此查表），并记一条游历日记
      // （事件名/地点/抉择/成败）。加圈事件的首圈在此不计数
      // （其最终结算在 loop 分支收尾时计，见彼处同注）。
      if (locationBound) { bumpExploreCount(c); recordTravelDiary(state, ev.title, opt.label, success); }
      // U-402：模式探索（远征/探秘/试炼塔）的际遇不绑地点——不推
      // 进地点口径的委托/限时帖进度、不结日常委托（模式事件永不
      // 带 daily 标记）、不挂地点探索尾部的残页/拾矿/法宝掉落三
      // 掷（模式池自带材料产出，见下方附赠结算）；地点事件的结算
      // 尾巴与改前逐字一致，只在 isModeEvent 时整段跳过。
      if (!isModeEvent && !annualMark && !gridMark && !resonanceMark) {
      // U-388：这桩际遇在本地点结算完毕，推进「探索」类委托进度
      // （路线事件节点与 U-384 日常触发的事件同走本分支，一并计入；
      // 既有结算数值不变）。
      bumpCommissions(state, "explore", c.locationId);
      // U-389：同一桩际遇同样推进「探索」类限时帖进度（与委托并行
      // 计数、互不影响；路线事件与日常触发事件同走本分支，一并计入）。
      bumpTimedEvents(state, "explore", c.locationId);
      // U-407：同一桩际遇同样推进连环任务当前阶段的「探索」目标
      // （与委托/限时帖并行计数、互不影响）。
      bumpQuests(state, "explore", { locationId: c.locationId });
      // U-390：这桩际遇若是本批日常委托触发的（pending.daily 标
      // 记），掷骰成功即算办妥——当场结清日常委托的额外奖励（稀
      // 有材料/前世线索，走既有字段，见 completeDailyCommission）；
      // 失败不结、委托仍留在本批待办里（这桩际遇已出本世牌堆，
      // 本批内不会再触发，下月刷新换新批，不惩罚）。事件本
      // 身的成败结算与奖励已在上方照旧走完，日常奖励是额外的一层。
      if (success && pending.daily) completeDailyCommission(state, pending.daily.dailyId);
      // U-396：际遇办妥之后，按当前地点的掉落表掷一次功法残页掉
      // 落（地点决定残页的功法与品质档，见 state.ts 的
      // maybeDropTechniquePage 与 content/location-drops.json）。
      // 这是结算之外的额外一掷：事件的触发概率、难度与成败收益
      // 一字未动；失败不掉。路线事件节点与日常触发事件同走本分
      // 支，一并按其所在地点掉落。
      if (success) maybeDropTechniquePage(state);
      // U-464：同一桩际遇办妥后再掷一次矿石掉落（独立种子流
      // drop:ore，与残页掉落互不干扰）：命中按配置权重拾得一块矿
      // 石——矿石的两条来源之一（另一条是坊市购买），见 state.ts
      // 的 maybeDropOre 与 content/forge.json。
      if (success) maybeDropOre(state);
      // U-620：同一桩际遇办妥后再掷一次法宝掉落（独立种子流
      // drop:artifact，与残页/矿石两掷互不干扰）：命中按配置权重
      // 从同一法宝池抽一件，赋予走统一口径（U-618 门槛封存/解
      // 封、槽已占折作），见 state.ts 的 maybeDropArtifact 与
      // content/artifact-sources.json。
      if (success) maybeDropArtifact(state);
      }
      // U-402：模式际遇（远征/探秘/试炼塔）掷骰成功时，按配置表
      // 结算所选选项的材料附赠（探秘的材料产出走这里——矿石/残
      // 页/丹药，不走上方地点掉落尾巴）；失败不发附赠。
      if (isModeEvent && success) {
        const grant = randomExploreGrantFor(ev.id, args.optionIdx);
        if (grant) settleRandomExploreGrant(state, grant);
      }
      c.pendingEvent = null;
      checkDeath(state, `陨落于「${ev.title}」`);
      // U-381：路线事件至此结算完毕，推进路线一层（无路线时 no-op；
      // 陨落时路线随本世终结，见 finishRouteStep）。
      finishRouteStep(state, c);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  chooseRouteNode: defineAction({
    description: "分叉路线选节点（U-381）：在当前层三个节点中选定一个——战斗/精英即刻按 Q15 斗法结算（对手为生成节点时定下的敌手，精英是本地点最强者）、事件从本世事件牌堆抽一张摆成待决事件（结算完推进一层；摆事件之前先掷隐藏发现：本地点仍有剩余埋点且按配置概率掷中时改为触发一次隐藏发现、扣减 1 个埋点并发既有类型奖励，U-399）、商店摆出「行商驻足」卡按 Q17 同价买丹、休息按既有休整结算；即时结算的节点结算完即推进到下一层，走完第 5 层路线结束。U-418：战斗/精英节点与事件节点按当前探索纵深档挂钩（敌手难度上浮、获胜缴获与际遇回报按配置倍率放大，浅层不挂钩）；隐藏发现不挂纵深；U-439：遗迹开启世战斗/精英节点敌手档位按配置 +1 档（斗法难度/败北伤害/获胜缴获按既有公式随档结算），判定另走时代钳制兜底（有效难度 ≤ 骰面上限 −1）；平世与潮汐世逐字不变。",
    request: z.object({ nodeIdx: z.number().int().min(0).max(2) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead || !c.route) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const route = c.route;
      const node = route.nodes[args.nodeIdx];
      if (!node) return toResponse(state);
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }

      if (node.type === "event") {
        // U-399 隐藏要素：摆事件之前先掷隐藏发现（本地点仍有剩余
        // 埋点且按配置概率掷中时，改为触发一次隐藏发现并扣减埋
        // 点、奖励即刻落袋，见 state.ts 的 maybeHiddenDiscovery）；
        // 触发了发现则本节点就此结算完毕、直接推进一层。未触发
        // （无剩余埋点或未掷中）走普通事件，口径不变。
        if (maybeHiddenDiscovery(state)) {
          finishRouteStep(state, c);
        } else {
          // 事件节点：摆成待决事件就地结算，路线推进推迟到 chooseOption
          // 把这桩事件结算完毕（finishRouteStep 钩子）。
          // U-418：路线事件是本地点纵深探索的一环——摆事件时按
          // 当前纵深档挂钩（难度上浮 + 回报倍率快照）；隐藏发现
          // 本身不挂纵深（其触发与奖励口径一字未动）。
          presentDeckEvent(state, c, true);
          // 地点无事件池等极端情形下没能摆出事件：不卡路线，直接推进。
          if (!c.pendingEvent) finishRouteStep(state, c);
        }
      } else if (node.type === "combat" || node.type === "elite") {
        const enemyBase = node.enemyId ? enemyById(node.enemyId) : undefined;
        if (enemyBase) {
          // U-439：遗迹开启世，路线敌手档位按相对差距上调一
          // 档（tier +ruinsEnemyTierStep）——斗法难度按既有
          // 每档公式随档上升（combatDc 每档 +18），败北伤害
          // 与获胜缴获也按既有公式随档结算（更强的敌手、更
          // 厚的缴获，收益与危险同源）；判定另走时代钳制兜
          // 底（有效难度 ≤ 骰面上限 −1，绝不出现必败）。平
          // 世与潮汐世敌手原样、无钳制、逐字不变。
          const ruinsEra = eraKindOf(c) === "ruins";
          const enemy = ruinsEra ? { ...enemyBase, tier: enemyBase.tier + ERA_EVENTS.ruinsEnemyTierStep } : enemyBase;
          pushLog(state, c.lifeNo, "event", `🧭 路线第 ${route.layer} 层选了「${node.type === "elite" ? "精英" : "战斗"}」：迎面撞上${enemy.name}，避无可避。${ruinsEra ? `🗿 遗迹开启：遗迹守卫苏醒，这头敌手比平日高一档。` : ""}`);
          // Q15 斗法结算本体（与斗法动作共用 resolveFight，数值不变）。
          // U-418：按当前纵深档挂钩——敌手难度上浮、获胜缴获按
          // 倍率放大（配置表 explore-depth.json）；浅层档不传参，
          // 与 U-418 之前逐字一致。纵深在路线进行中恒定（探索被
          // 路线状态拦住、步数不会中途变化），此处现算即摆节点
          // 时的档位。
          const depthTier = exploreDepthTierOf(c);
          resolveFight(state, c, enemy, depthTier.combatDcBonus > 0 || depthTier.rewardMult > 1
            ? { tierName: depthTier.name, combatDcBonus: depthTier.combatDcBonus, rewardMult: depthTier.rewardMult }
            : undefined, ruinsEra ? { checkModifiers: [eraDcClampModifier(c, "combat", "might")] } : undefined);
        }
        finishRouteStep(state, c);
      } else if (node.type === "shop") {
        // 商店节点：行商驻足——丹药与价格全用 Q17 商店表（shopPrice
        // 按境界分档），买成/离开在 chooseOption 的 route:shop 分支
        // 结算并推进路线。
        // 2026-11-18 自测修复：购买选项带上与 U-377 代价模板同一
        // 口径的 cost / costBlocked——灵石不足时客户端预先禁用并
        // 明示原因，不再出现「点了只回提示、事件不关、可无限重复
        // 点」。标价与 chooseOption 结算实扣同源（shopPrice）。
        c.pendingEvent = {
          id: "route:shop", title: "行商驻足", art: "market",
          desc: "赶路途中，一名行商在岔路口支起了摊子：担子里正是坊市丹药铺的三种丹药，价钱也与坊市分毫不差（按你的境界分档）。买与不买，只在此一面之缘。",
          options: [
            ...(["heal", "cult", "brk"] as const).map((k): PendingOption => {
              const price = shopPrice(SHOP[k].base, c.realmIdx);
              const cost: Effect = { stones: -price };
              const blocked = eventCostBlockReason(c, cost);
              return {
                label: `买${SHOP[k].name}`,
                hint: `${SHOP[k].desc} · ${price} 灵石`,
                attr: "fortune", dc: 0,
                cost,
                ...(blocked ? { costBlocked: blocked } : {}),
              };
            }),
            { label: "谢过行商，就此别过", hint: "不买东西 · 继续赶路", attr: "fortune", dc: 0 },
          ],
        };
      } else {
        // 休息节点：既有休整结算（doSimpleAction 的 rest 分支，数值
        // 不变）；休整日志由结算本身记录。
        doSimpleAction(state, "rest");
        finishRouteStep(state, c);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  abandonRoute: defineAction({
    description: "放弃当前分叉路线（U-381）：仅在节点待选时可用（节点触发的事件待决中不可放弃），已走层数作废，回到日常行动。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead || !c.route) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      pushLog(state, c.lifeNo, "event", `🧭 在路线第 ${c.route.layer} 层就此收程，余下岔路留待下一程。`);
      c.route = null;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  travel: defineAction({
    description: "前往世界地图上的另一个地点，耗时按目的地远近 1–6 个月（U-608 细时钟配置表 time-costs.json 的 travelMonths）；未解锁地点不可前往；分叉路线进行中不可启程（先走完或收程）；抵达指定地点（坊市/宗门/秘境）若本世未签到过则触发地点签到（U-391，即到即得发大奖、无需接取，并记入跨世签到图鉴 U-392）；本世已签到过则不再重发大奖，只按地点档位发故地重游小奖（U-392）；抵达时若本批日常委托（U-390，U-611 起按月刷新）正等在此地，不设接取、即刻触发为待决事件（途中寿终则两者都不触发）；U-418：启程即重置探索纵深（此前有连探步数时日志留痕），新地点纵深从头算起。",
    request: z.object({ locationId: z.string().min(1) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 待决守卫排在 route 早退之前（同 forgeArtifact 注释）。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const loc = locById(args.locationId);
      if (!loc || loc.id === c.locationId) return toResponse(state);
      // U-006：已征服区域凭轮回门票直入（免境界门槛）。
      if (!locUnlocked(c, loc, state.regionTickets)) return toResponse(state);
      const ticketed = (state.regionTickets ?? []).includes(loc.id);
      // U-409：旅行耗行动点 4（配置表）——启程之前扣点；点数不
      // 足明示原因、原地不动、不推进时钟。
      if (!spendActionPoints(state, "travel")) { await saveState(ctx, state); return toResponse(state); }
      // U-418：换地点即重置探索纵深（此前有连探步数时日志留痕，
      // 见 state.ts 的 resetExploreDepth）——新地点从第 1 步浅层
      // 重新算起。必须排在改 locationId 之前：resetExploreDepth
      // 按「计数地点 == 当前地点」读旧步数留痕，改完地点再调会
      // 被地点不一致守卫读成 0 步、日志静默丢失（沙箱实测抓到）。
      resetExploreDepth(state);
      c.locationId = loc.id;
      // U-608：旅行耗时按目的地查细时钟配置表（travelMonths，1–6 月）。
      // U-006：持轮回门票的目的地免赶路耗时（已征服区域直接跳过）。
      if (!ticketed) advanceTravelMonths(state, loc.id);
      pushLog(state, c.lifeNo, "travel", ticketed
        ? `🎫 凭轮回门票直入「${loc.name}」——此地已被你征服，免境界门槛、免赶路耗时（0 个月）。`
        : `启程前往「${loc.name}」，耗时 ${travelMonthsFor(state, loc.id)} 个月。${(c.grounds?.stable ?? 0) > 0 && travelMonthsFor(state, loc.id) < travelMonthsTo(loc.id) ? "（驻地马厩的灵马脚程快，省了些时日）" : ""}`);
      checkDeath(state, "赶路途中寿元耗尽");
      // U-407：旅行抵达，推进连环任务当前阶段的「抵达」目标（途
      // 中寿终则 bumpQuests 自行跳过；抵达地点以新地点为准）。
      if (!c.dead) bumpQuests(state, "arrive", { locationId: loc.id });
      // U-391 地点签到「到达即触发」：抵达的地点若是签到点（坊市/
      // 山门/秘境）且本世未签过，当场签到发大奖（settleSignInHere，
      // 即到即得、无接取无时限无掷骰）并记入跨世签到图鉴；本世已
      // 签过则改发按档小奖（U-392 故地重游，viaTravel=true——小奖
      // 只认真实抵达，读档期不发）。签到是纯到达奖励、不占待决事
      // 件槽位，故排在日常委托触发之前：两者同程抵达时先签到、再
      // 摆日常际遇，互不影响。途中寿终（checkDeath 已置 dead）则
      // 不签（settleSignInHere 内有守卫，此处再以 !c.dead 明示时序）。
      if (!c.dead) settleSignInHere(state, true);
      // 第 23 批 U-098：忘情水触景——抵达的地点正是本世一处
      // 触景地时，封印的记忆当场恢复一段（到达即触发、不占
      // 待决事件槽位，与签到同层；途中寿终不触发）。
      if (!c.dead) maybeRestoreWangqing(state);
      // U-390 日常委托「进入地点即触发」：旅行本身耗时数月（U-608
      // 细时钟）、必然跨月——先把日常批次刷新到抵达时的累计月份
      // （U-611 按月刷新，与 loadState 的读档刷新同一函数、同一口
      // 径；不先刷新，抵达时查到的还是上月的批次），再查本批委
      // 托。抵达后（且没有在路上寿终）若本批有一件日常委托正等在
      // 此地，不设接取动作、不用声望——委托指定的际遇还在本世牌
      // 堆里就当场触发（摆成带 daily 标记的待决事件，见 present-
      // DailyEvent）；这桩际遇本世已被别处抽走则本批触发不了，委
      // 托仍待办、下月刷新再换。
      if (!c.dead) ensureDailyBoard(state);
      if (!c.dead && !c.pendingEvent) {
        const dailyDef = dailyPendingHere(state);
        if (dailyDef) presentDailyEvent(state, c, dailyDef);
      }
      // U-359：NPC 发起约战——抵达有敌手盘踞的地点时按配置概率
      // 送来一封战书（offer 挂在 c.duel，不占待决事件槽位）；已
      // 有约战在身或本地无敌手时不掷骰、流程逐字不变。
      if (!c.dead) maybeOfferDuel(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  buryTreasure: defineAction({
    description: "把一件宝物埋在当前地点作为前世遗藏：埋藏须真实封入宝物内容物等值的自有资源（修为/灵石按该宝物取回效果计，埋藏时当场扣除），任一后世到此地探索必定取回、取回即销账，隔多世仍有效。",
    request: z.object({ treasureId: z.string().min(1) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const tr = treasureById(args.treasureId);
      const loc = locById(c.locationId);
      if (!tr || !loc) return toResponse(state);
      if (state.buried.some((b) => b.treasureId === tr.id && b.buriedLife === c.lifeNo)) {
        pushLog(state, c.lifeNo, "hint", `本世已经埋过一件「${tr.name}」了——同世同类只埋一件，免得后世的自己挑花了眼。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 2026-11-18 自测修复（遗藏零成本刷）：埋藏必须真实持有并消
      // 耗宝物的内容物——宝物取回时给多少（effect 的修为/灵石），
      // 埋藏时就须先封入多少自有资源，当场扣除。付不起则明示原
      // 因、不埋。取回侧既有口径不变（取回即从 buried 销账，一
      // 件只能取回一次）。轮回结算用传承点赎回遗藏的那条路是另
      // 一回事（已付传承点），不在此限。
      const needCult = tr.effect.cult ?? 0;
      const needStones = tr.effect.stones ?? 0;
      const lacks: string[] = [];
      if (c.cultivation < needCult) lacks.push(`修为需 ${needCult}（现有 ${c.cultivation}）`);
      if (c.stones < needStones) lacks.push(`灵石需 ${needStones}（现有 ${c.stones}）`);
      if (lacks.length > 0) {
        pushLog(state, c.lifeNo, "hint", `埋不下「${tr.name}」：遗藏要封入真实的东西——${lacks.join("、")}。攒够了再来埋，空匣子骗不了后世的自己。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cost: Effect = {};
      if (needCult) cost.cult = -needCult;
      if (needStones) cost.stones = -needStones;
      if (cost.cult || cost.stones) applyEffects(state, cost);
      state.buried.push({ treasureId: tr.id, treasureName: tr.name, locationId: loc.id, locationName: loc.name, buriedLife: c.lifeNo });
      const costParts: string[] = [];
      if (needCult) costParts.push(`修为 ${needCult}`);
      if (needStones) costParts.push(`灵石 ${needStones}`);
      pushLog(state, c.lifeNo, "treasure", `在「${loc.name}」埋下「${tr.name}」（封入${costParts.join("、")}，已当场扣除）——留给后世的自己，后世到此地探索即可取回。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // U-423 亲手埋宝（死前埋宝主动化）：与上方 buryTreasure 的遗藏
  //（模板宝物、封入等值资源、后世探索必定取回）严格区分——本动
  // 作埋的是行囊里真实持有的一件实物（矿石材料/丹药），地点 =
  // 当前所在地点（须身处该地），取回走 retrieveSelfBuried 的守
  // 宝傀儡斗法。埋宝成本按配置表 self-buried.json 定稿为 0（不
  // 耗行动点、不推进月份）。
  buryItem: defineAction({
    description: "亲手埋宝（U-423）：把行囊里真实持有的一件矿石材料或丹药亲手埋在当前地点，留给后世——物品当场离开行囊、存档记「亲手埋宝」（物品+地点+第几世）；同一时间只许一处未取回的亲手埋宝，本命法宝不可埋（自有传承通道），埋宝本身不耗行动点与月份。",
    request: z.object({ itemKind: z.enum(["ore", "pill", "artifact"]), itemId: z.string().min(1) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // 本命法宝显式拦截：它有轮回结算赎回带走的自有传承通道，
      // 不进亲手埋宝的可埋范围（客户端也不列它，此处是服务端复核）。
      if (args.itemKind === "artifact") {
        pushLog(state, c.lifeNo, "hint", "本命法宝埋不得：它自有传承通道——轮回结算时可用传承点赎回带走，不必亲手埋下。亲手埋宝只收矿石材料与丹药这类实物。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 同一时间只许一处未取回的亲手埋宝（自主口径）：已有未取
      // 的先拦下并明示是哪件、埋在何处——取回（或等它被后世取
      // 回）之后才能再埋。
      const existing = state.selfBuried;
      if (existing) {
        pushLog(state, c.lifeNo, "hint", `已有一处未取回的亲手埋宝：第${existing.buriedLife}世埋在「${existing.locationName}」的「${existing.itemName}」还没被取回——同一时间只许埋一处，先由后世到那里迎战守宝傀儡取回它，再埋新的。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const def = selfBuriedItemDef(args.itemKind, args.itemId);
      const loc = locById(c.locationId);
      if (!def || !loc) {
        pushLog(state, c.lifeNo, "hint", "这件东西埋不了：亲手埋宝只收行囊里的矿石材料与丹药。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (selfBuriedItemCount(c, args.itemKind, args.itemId) < 1) {
        pushLog(state, c.lifeNo, "hint", `行囊里没有「${def.name}」可埋——亲手埋宝埋的是真实持有之物，先攒下一件再来。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const sb: SelfBuriedTreasure = {
        itemKind: args.itemKind, itemId: args.itemId, itemName: def.name,
        locationId: loc.id, locationName: loc.name, buriedLife: c.lifeNo,
      };
      deductSelfBuriedItem(c, sb);
      state.selfBuried = sb;
      pushLog(state, c.lifeNo, "treasure", `亲手埋宝：你在「${loc.name}」掘土三尺，亲手埋下「${def.name}」（已离开行囊），并留下一具守宝傀儡守在原地——这是留给来世的：后世的你到此地迎战守宝傀儡，胜之即可取回原物；本世不可自挖。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // U-423 取回埋宝：后世（buriedLife ≠ 当前世）到埋宝地点迎战
  // 守宝傀儡——按一次斗法行动计（耗 1 个月 + 斗法行动点，战斗
  // 本体走既有 Q34 斗法链 settleSelfBuriedFight），胜则必定取
  // 回原物，败则宝仍在原地、可再战。本世自挖在此显式拦截。
  retrieveSelfBuried: defineAction({
    description: "取回亲手埋宝（U-423）：后世到前世亲手埋宝的地点，迎战守宝傀儡（按一次斗法行动计，走既有 Q34 斗法链，傀儡强度按该地点档位与当前境界的相对差距标定）——胜则必定取回原物原样返还行囊，败则宝仍在原地可再战；本世亲手埋下的本世不可自挖，无埋宝/不在埋宝地时明示原因。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) {
        pushLog(state, c.lifeNo, "hint", "你正在分叉路线上——先走完这一程或收程，再来取回埋宝。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const sb = state.selfBuried;
      if (!sb) {
        pushLog(state, c.lifeNo, "hint", "当前没有未取回的亲手埋宝——先在某一世亲手埋下一件实物，后世才有宝可取。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 本世不可自挖：埋宝是给来世的，埋下它的那一世亲自来挖
      // 一律拦下并明示（与 buryItem 的单槽口径配套）。
      if (sb.buriedLife === c.lifeNo) {
        pushLog(state, c.lifeNo, "hint", `「${sb.itemName}」是你本世亲手埋下的——埋宝是给来世的，本世不可自挖。守宝傀儡只认后世的你：等轮回之后再来此地迎战取回。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (sb.locationId !== c.locationId) {
        pushLog(state, c.lifeNo, "hint", `亲手埋宝在「${sb.locationName}」——你现在不在那里，先去那里，再迎战守宝傀儡取回「${sb.itemName}」。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 按一次斗法行动计：斗法行动点（配置表）在守卫已过、交手
      // 之前扣，成败都扣；点数不足明示原因、不结算。耗时 1 个
      // 月由 resolveFight 内的 fight 键统一推进。
      if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      pushLog(state, c.lifeNo, "fight", `⚔️ 取回埋宝：你来到第${sb.buriedLife}世亲手埋宝的「${sb.locationName}」——守宝傀儡自土中立起，无魂无识，只认一条铁律：胜过它，「${sb.itemName}」自取。`);
      settleSelfBuriedFight(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // U-043 取回死前埋宝：后世（buriedLife ≠ 当前世）到埋宝地点
  // 迎战守宝傀儡——与 U-423 取回亲手埋宝同一守宝口径（按一次
  // 斗法行动计、走既有 Q34 斗法链 settleDeathCacheFight），胜
  // 则整批资源必定取回、败则宝仍在原地可再战。本世不可自挖
  // （死前埋宝发生在结算期，埋下它的那一世已经落幕，此拦截是
  // 与 U-423 同口径的兜底）。
  retrieveDeathCache: defineAction({
    description: "取回死前埋宝（U-043）：后世到前世临终亲手藏宝的地点，迎战守宝傀儡（按一次斗法行动计，走既有 Q34 斗法链，傀儡强度按该地点档位与当前境界的相对差距标定）——胜则整批资源（灵石/丹药/矿石）原样返还行囊，败则宝仍在原地可再战；无埋宝/不在埋宝地时明示原因。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) {
        pushLog(state, c.lifeNo, "hint", "你正在分叉路线上——先走完这一程或收程，再来取回死前埋宝。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const dc = state.deathCache;
      if (!dc) {
        pushLog(state, c.lifeNo, "hint", "当前没有未取回的死前埋宝——先在某一世的轮回结算时亲手藏下一批资源，后世才有宝可取。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (dc.buriedLife === c.lifeNo) {
        pushLog(state, c.lifeNo, "hint", `这批资源是第${dc.buriedLife}世临终藏下的——埋宝是给来世的，本世不可自挖。守宝傀儡只认后世的你：等轮回之后再来此地迎战取回。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (dc.locationId !== c.locationId) {
        pushLog(state, c.lifeNo, "hint", `死前埋宝在「${dc.locationName}」——你现在不在那里，先去那里，再迎战守宝傀儡取回那批资源。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      pushLog(state, c.lifeNo, "fight", `⚔️ 取回死前埋宝：你来到第${dc.buriedLife}世临终藏宝的「${dc.locationName}」——守宝傀儡自土中立起，无魂无识，只认一条铁律：胜过它，${deathCacheItemsText(dc)}整批自取。`);
      settleDeathCacheFight(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // U-424 封印道蕴珠（修为封印进实物）：本世存活时自选封印量
  //（服务端校验 ≤ 本世当前修为的一成，daoyunSealCapFor 与下
  // 发的 daoyunConfig.sealCap 同一口径），封印量当刻同时从当
  // 前修为与本世累计修为扣出——轮回结算的留存基数就是累计修
  // 为，扣出即「留存只作用于未封印部分」：封存部分不重复计入
  // 继承（不双算），寻回时全额入账、不吃留存折损（不双扣）。
  // 道蕴珠封存在当前所在地点、单槽存档（与 U-423 亲手埋宝分
  // 槽并存）；成本按配置表 daoyun-bead.json 定稿为双 0（不耗
  // 行动点、不推进月份），代码按配置值执行、配置改值即生效。
  sealDaoyun: defineAction({
    description: "封印道蕴珠（U-424）：把自选的一部分修为封入道蕴珠、封存在当前地点，留给来世——封印量须 ≤ 本世当前修为的一成（服务端校验），当场同时从当前修为与本世累计修为扣出（轮回留存只按未封印部分结算，封存部分不重复计入继承）；同一时间只许封存一颗，本世封下、本世不可自取，封印不耗行动点与月份（配置表口径）。",
    request: z.object({ amount: z.number().int().min(0).max(1000000) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // 同一时间只许封存一颗未寻回的道蕴珠（自主口径，与
      // U-423 单槽配套）：已有未寻回的先拦下并明示是哪一世封
      // 的、封了多少、封在何处——由后世寻回之后才能再封。
      const existing = state.daoyunBead;
      if (existing) {
        pushLog(state, c.lifeNo, "hint", `已有一颗未寻回的道蕴珠：第${existing.sealedLife}世封在「${existing.locationName}」的 ${existing.amount} 点修为还没被寻回——同一时间只许封存一颗，先由后世到那里全额寻回它，再封新的。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const loc = locById(c.locationId);
      if (!loc) return toResponse(state);
      const amount = args.amount;
      if (amount < 1) {
        pushLog(state, c.lifeNo, "hint", "封印量至少 1 点修为——空珠凝不出道蕴，封了也是白封。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 上限校验：封印量 ≤ 本世当前修为的一成（配置 capPct）。
      // 超限直接拒绝、不扣分毫——封得再多，道蕴珠也盛不下。
      const cap = daoyunSealCapFor(c.cultivation);
      if (amount > cap) {
        pushLog(state, c.lifeNo, "hint", `封印量 ${amount} 超过上限：道蕴珠至多封入本世当前修为（${c.cultivation}）的一成，即 ${cap} 点——封得再多，珠子也盛不下。把封印量降到 ${cap} 点以内再试。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 成本（配置表，定稿双 0）：行动点按配置值直扣（不走
      // spendActionPoints 的动作键表——本项成本独立记账），不
      // 足时明示原因、不结算。
      if (DAOYUN_BEAD.sealActionPoints > 0) {
        if (c.actionPoints < DAOYUN_BEAD.sealActionPoints) {
          pushLog(state, c.lifeNo, "hint", `行动点不足：封印道蕴珠需 ${DAOYUN_BEAD.sealActionPoints} 点，你只余 ${c.actionPoints} 点（每年回满、余点不结转）。可先休整消磨时光，等来年刷新再来。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        c.actionPoints -= DAOYUN_BEAD.sealActionPoints;
      }
      // 落账：封印量同时扣当前修为与本世累计修为（账目关系见
      // 上方动作头注）。累计修为恒 ≥ 当前修为（不变量：增益同
      // 步入两账、消耗只出当前账），Math.max 只是防御性兜底。
      c.cultivation -= amount;
      c.totalCultivation = Math.max(0, c.totalCultivation - amount);
      const bead: DaoyunBead = { amount, locationId: loc.id, locationName: loc.name, sealedLife: c.lifeNo };
      state.daoyunBead = bead;
      if (DAOYUN_BEAD.sealMonths > 0) {
        advanceMonths(state, DAOYUN_BEAD.sealMonths);
        checkDeath(state, "封印道蕴珠时寿元耗尽");
      }
      pushLog(state, c.lifeNo, "treasure", `🔮 封印道蕴珠：你凝神引动道蕴，将 ${amount} 点修为封入「${DAOYUN_BEAD.beadName}」、封存在「${loc.name}」——这笔修为已当场扣出本世账外（当前修为余 ${c.cultivation}）：它不随轮回折损、不计入来世继承，独立于那本账存续；唯有后世的你亲自回到「${loc.name}」，才能全额寻回。本世不可自取。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // U-424 寻回道蕴珠：后世（sealedLife ≠ 当前世）亲自到封存
  // 地点直接取回——无战斗、无判定（与 U-423 守宝傀儡斗法取
  // 回相区分：封印本就是留给后世自己的，不设关卡），封存修
  // 为经既有修为通道（applyEffects）全额计入本世修为，溢出
  // 按既有规则（修为池不设上限、进阶由既有通道处理）。成本
  // 按配置表定稿为双 0。本世自取在此显式拦截。
  retrieveDaoyun: defineAction({
    description: "寻回道蕴珠（U-424）：后世亲自到前世封存道蕴珠的地点直接取回——无战斗、无判定，封存修为全额计入本世修为（既有修为通道）；本世亲手封下的本世不可自取，无道蕴珠/不在封存地时明示原因，寻回不耗行动点与月份（配置表口径）。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) {
        pushLog(state, c.lifeNo, "hint", "你正在分叉路线上——先走完这一程或收程，再来寻回道蕴珠。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const bead = state.daoyunBead;
      if (!bead) {
        pushLog(state, c.lifeNo, "hint", "当前没有未寻回的道蕴珠——先在某一世把一部分修为封入道蕴珠，后世才有珠可寻。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 本世不可自取：封印是给来世的，封下它的那一世亲自来取
      // 一律拦下并明示（与 sealDaoyun 的单槽口径配套）。
      if (bead.sealedLife === c.lifeNo) {
        pushLog(state, c.lifeNo, "hint", `这颗道蕴珠是你本世亲手封下的（封存修为 ${bead.amount} 点于「${bead.locationName}」）——封印是给来世的，本世不可自取。等轮回之后，后世的你回到「${bead.locationName}」即可全额寻回。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (bead.locationId !== c.locationId) {
        pushLog(state, c.lifeNo, "hint", `道蕴珠封存在「${bead.locationName}」——你现在不在那里。亲自去到「${bead.locationName}」，才能寻回第${bead.sealedLife}世封下的 ${bead.amount} 点修为。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 成本（配置表，定稿双 0）：口径同 sealDaoyun。
      if (DAOYUN_BEAD.retrieveActionPoints > 0) {
        if (c.actionPoints < DAOYUN_BEAD.retrieveActionPoints) {
          pushLog(state, c.lifeNo, "hint", `行动点不足：寻回道蕴珠需 ${DAOYUN_BEAD.retrieveActionPoints} 点，你只余 ${c.actionPoints} 点（每年回满、余点不结转）。可先休整消磨时光，等来年刷新再来。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        c.actionPoints -= DAOYUN_BEAD.retrieveActionPoints;
      }
      const before = c.cultivation;
      state.daoyunBead = null;
      // 全额入账走既有修为通道：applyEffects 的修为增益不吃衰
      // 减/天赋修正（衰减只在 opts.decayed 时发生），落账恰为
      // 封存原数，并同步计入本世累计修为（它确实是本世新得的
      // 修为，来世留存基数包含它、天经地义）。
      applyEffects(state, { cult: bead.amount });
      if (DAOYUN_BEAD.retrieveMonths > 0) {
        advanceMonths(state, DAOYUN_BEAD.retrieveMonths);
        checkDeath(state, "寻回道蕴珠时寿元耗尽");
      }
      pushLog(state, c.lifeNo, "treasure", `🔮 寻回道蕴珠：你回到第${bead.sealedLife}世封珠的「${bead.locationName}」——土中「${DAOYUN_BEAD.beadName}」应念而出，封存的 ${bead.amount} 点修为全额归体（本世修为 ${before} → ${c.cultivation}）。封印走的是另一本账：它没吃轮回留存的折损，也从未计入过任何一世的继承。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  sacrificeJade: defineAction({
    description: "祭练承世玉：献祭 5 年寿元，给跨世挂饰承世玉叠一层永久加成（每层检定 +2）。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // U-609：守卫按月比——献祭 5 年（60 个月）后累计月份不得触到
      // 寿元上限（月），与 checkDeath 的按月寿终判定同一口径。
      if (c.totalMonths + monthsOfYears(5) >= lifespanMonthsOf(c)) return toResponse(state);
      // U-608：献祭的 5 年寿元经细时钟口按年换算成月份推进（口径不变）。
      advanceYears(state, 5); c.jadeLayers += 1;
      // 第 24 批 U-105：文案按器具取低口径——层数照记，检定实
      // 际生效层数按本世境界档位取低（effectiveJadeLayers）。
      pushLog(state, c.lifeNo, "jade", `以五年寿元祭练承世玉，承世玉叠至 ${c.jadeLayers} 层——器具取低：本世境界下实际生效 ${effectiveJadeLayers(c)} 层、检定 +${effectiveJadeLayers(c) * JADE_PER_LAYER}（境界追上层数后全额生效）。`);
      checkDeath(state, "祭练承世玉时寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  setQuickPlan: defineAction({
    description: "排一条预设路线（修炼/休整/副职的组合，最多 4 段）并立即自动执行（单次最多连走 12 步，遇事件或陨落停下）。",
    request: z.object({
      steps: z.array(z.object({
        kind: z.enum(["cultivate", "rest", "alchemy", "forge", "farm", "fish"]),
        count: z.number().int().min(1).max(20),
      })).min(1).max(4),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 待决守卫排在 route 早退之前（同 forgeArtifact 注释）。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      c.quickPlan = args.steps.map((s) => ({ kind: s.kind, count: s.count }));
      executeQuickPlan(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  runQuickPlan: defineAction({
    description: "继续执行当前预设路线剩余的步数（单次最多连走 12 步）。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 待决守卫排在 route 早退之前（同 forgeArtifact 注释）。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route || c.quickPlan.length === 0) return toResponse(state);
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      executeQuickPlan(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  clearQuickPlan: defineAction({
    description: "清空当前预设路线。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      c.quickPlan = [];
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  buyOre: defineAction({
    description: "在临渊坊市购买一块锻造矿石（U-464）：七阶矿石各有基准价，实际价按 Q17 物价口径随境界分档（shopPrice）；须身在坊市、灵石足够，买入不耗月。矿石的另一条来源是探索际遇办妥后按配置概率拾得。",
    request: z.object({ tier: z.number().int().min(1).max(7) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 2026-11-18 自测修复：有待决事件时买矿此前静默无反馈，现明示拦截。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const tier = forgeTierByTier(args.tier);
      if (!tier) return toResponse(state);
      const price = shopPrice(tier.buyPrice, c.realmIdx);
      if (c.locationId !== "market") {
        pushLog(state, c.lifeNo, "hint", `买矿石要去临渊坊市的矿行——你现在不在坊市，${tier.name}无处买。`);
      } else if (c.stones < price) {
        pushLog(state, c.lifeNo, "hint", `灵石不足：${tier.tier}阶矿石「${tier.name}」要 ${price} 灵石，你只有 ${c.stones}。`);
      } else {
        c.stones -= price;
        noteSpending(c, "artifact", price);
        c.ores[tier.id] = oreCountFor(c, tier.id) + 1;
        pushLog(state, c.lifeNo, "shop", `在临渊坊市矿行购入${tier.tier}阶矿石「${tier.name}」一块，花费灵石 ${price}（现有 ${c.ores[tier.id]} 块；去修炼宗门页的锻造台可锻造${realmsFor(state.settings)[tier.artifactRealm]?.name ?? ""}门槛的法宝）。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  forgeArtifact: defineAction({
    description: "锻造法宝（U-464 + U-619 双门槛）：在锻造台选一阶矿石开炉——开炉前先过炼制双门槛（配置表 forge.json：炼器熟练度等级 U-482 口径 + 境界，两项同时达标，缺哪项明示哪项，未达门槛服务端直接拦截、资源分毫不动）；过门槛后先付代价（该阶矿石 1 块 + 配置灵石，失败不退），再按 Q34 副职 d60 掷一次锻造判定（属性/天赋加成与炼器淬胚同一链，骰面下限随 U-482 炼器熟练度等级）；成功按矿石品阶查表从同一法宝池（门槛境界 = 该阶）等权产出一件法宝认主（已有本命法宝则替换、旧宝灵光散尽；锻出之宝同样守 U-618 门槛，未达门槛封存、达门槛自动解封），失败则矿石报废并按 U-499 走火表扣寿元（逐阶在锻造台明示、单次有上限）；本次锻造计入炼器熟练度（U-482 口径），耗时同副职（细时钟 craft）。",
    request: z.object({ tier: z.number().int().min(1).max(7) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 2026-11-18 自测修复：有待决事件时锻造此前静默无反馈，现明示拦截。
      // 待决守卫必须排在 c.route 早退之前——路线事件/商店正是「在路线
      // 中 + 有待决事件」的组合，守卫排在 route 早退之后等于永不触发。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const tier = forgeTierByTier(args.tier);
      if (!tier) return toResponse(state);
      // U-619：炼制双门槛服务端守卫（与锻造台整形同一 forgeGateFor
      // 口径）——未达门槛在任何代价/判定之前拦截，逐项明示缺哪项，
      // 矿石与灵石分毫不动。
      const gate = forgeGateFor(state, c, tier);
      if (!gate.open) {
        pushLog(state, c.lifeNo, "hint", `炼制门槛未达：${tier.tier}阶矿石「${tier.name}」暂不能开炉——${gate.missing.join("；")}。门槛未达，矿石与灵石分毫未动。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      const realmName = realmsFor(state.settings)[tier.artifactRealm]?.name ?? "";
      // 产出候选 = 同一法宝池里门槛恰为该阶境界的法宝，排除当前
      // 正持有的那件（锻出自己已持有的宝没有意义）；候选为空只
      // 可能是该阶仅一件且正持有它——入口明示、不付任何代价。
      const candidates = forgeCandidatesFor(tier).filter((a) => a.id !== c.artifactId);
      if (candidates.length === 0) {
        pushLog(state, c.lifeNo, "hint", `锻造无从下手：${tier.tier}阶矿石能锻的法宝只有「${c.artifactName}」，正是你本命法宝在身的那件——无可再锻，换一阶矿石吧。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (oreCountFor(c, tier.id) < 1) {
        pushLog(state, c.lifeNo, "hint", `缺矿石：锻造${realmName}门槛的法宝要一块${tier.tier}阶矿石「${tier.name}」，你一块都没有——去临渊坊市矿行买，或探索际遇时留意拾矿。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (c.stones < tier.stoneCost) {
        pushLog(state, c.lifeNo, "hint", `灵石不足：这一炉要另付灵石 ${tier.stoneCost}（开炉耗材），你只有 ${c.stones}。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-409：锻造同属副职动作，耗行动点 12（配置表 craft）——
      // 全部门槛与代价可付性都已核过、真正开炉之前扣点；点数
      // 不足明示原因，矿石与灵石分毫不动。
      if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
      // 代价先付：矿石 1 块 + 灵石，成败都不退（失败 = 矿石报废，
      // 灵石是开炉耗材；不扣寿元——U-499 的走火惩罚是另一项）。
      c.ores[tier.id] = oreCountFor(c, tier.id) - 1;
      c.stones -= tier.stoneCost;
      noteSpending(c, "artifact", tier.stoneCost);
      // Q34 + U-482：锻造判定走副职 d60 同一链——属性与副职天赋加
      // 成同炼器淬胚（SKILL_CHECKS.craft.forge），难度按矿石品阶查
      // 配置表，骰面下限随炼器熟练度等级（掷骰用本次之前的等级）。
      const forgeCfg = SKILL_CHECKS.craft.forge;
      const levelBefore = craftLevelFor(c, "forge");
      const roll = rollCheck(state, c, forgeCfg.attr, tier.dc, craftBonusFor(c, "forge"), [], "normal", { system: "craft", craftLevel: levelBefore });
      const success = roll.success;
      const label = `锻造法宝 · ${tier.name}`;
      if (success) {
        const def = weighted(rngForNext(state, "forge:artifact"), uniformTable(candidates));
        // 本命法宝只有一席：已有法宝时先收回旧宝已生效的属性修正
        // （封存中的旧宝本就没落修正），再走统一赋予入口认主新宝。
        const oldName = c.artifactId ? c.artifactName : "";
        if (c.artifactId && c.artifactBonusApplied) removeArtifactBonus(c, c.artifactId);
        const sealed = grantArtifact(state, c, def);
        const gate = artifactGate(state, c);
        c.lastRoll = { label, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `炉火纯青，${tier.name}熔铸成形——法宝「${def.name}」出炉认主！`, detail: roll.detail };
        pushLog(state, c.lifeNo, "forge_ok", `🔨 锻造法宝（判定明细：${roll.detail.text}）：${tier.tier}阶矿石「${tier.name}」熔铸成形（矿石 −1、灵石 −${tier.stoneCost}），得法宝「${def.name}」——${def.desc}${oldName ? `原先的本命法宝「${oldName}」灵光散尽、就此让位。` : ""}${sealed ? `但此宝需${gate.minRealmName}境方能认主，当前境界不足，法宝封存暂不可用，境界达到后自动解封。` : "法宝认主，属性加成即刻生效。"}`);
      } else {
        // 第 53 批 U-499 锻造体系深度：锻造失败有走火惩罚——
        // 按矿石品阶查表扣寿元（寿元数值规则本身不动、只做
        // 扣除；单次扣减有上限、且不把寿元上限压过配置下限，
        // 扣减量在日志里逐字明示）。U-464 当年「失败不扣寿
        // 元」是那一项的口径，本项按计划原文补上走火惩罚、
        // 两项分属不同条目（见计划 U-464/U-499 互相指认）。
        const backfireTable = CRAFT_DEPTH.forgeDepth.backfireYearsByTier[tier.tier - 1] ?? 0;
        const backfire = Math.min(backfireTable, CRAFT_DEPTH.forgeDepth.backfireCapYears, Math.max(0, c.lifespan - CRAFT_DEPTH.forgeDepth.lifespanFloorYears));
        if (backfire > 0) c.lifespan -= backfire;
        c.lastRoll = { label, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `淬火失手，${tier.name}在炉中崩裂报废、炉火走火反噬，这一炉白忙了。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "forge_fail", `🔨 锻造法宝（判定明细：${roll.detail.text}）：淬火失手，${tier.tier}阶矿石「${tier.name}」在炉中崩裂报废（矿石 −1、灵石 −${tier.stoneCost} 不退）${backfire > 0 ? `；炉火走火反噬——寿元被灼去 ${backfire} 年（寿元上限余 ${c.lifespan} 年；走火扣寿元按矿石品阶查表、单次有上限，锻造前锻造台逐阶明示）` : "；这一炉走火轻微、寿元未被灼伤（寿元上限已近走火下限）"}。再接再厉——炼器熟练度照涨。`);
      }
      // U-482：本次锻造计入炼器熟练度（成败都算，与副职行动同一
      // 口径）；跨过破限门槛另记一条破限日志。
      const usesBefore = craftUsesFor(c, "forge");
      c.craftUses.forge = usesBefore + 1;
      // 第 66 批 U-469 / U-456：锻造同记炼器路径经验与器道
      // 路线终点结算（与副职行动同一口径）。
      noteGrowthPathXp(state, "forge", 1);
      checkCraftRouteEndpoint(state);
      const profAfter = craftProficiencyOf(c, "forge");
      const levelAfter = craftLevelFor(c, "forge");
      if (levelAfter > levelBefore) {
        const kindDef = CRAFT_SKILLS.kinds.forge;
        const bt = kindDef.breakthroughs.find((b) => b.level === levelAfter);
        pushLog(state, c.lifeNo, "craft_level", `🎓 副职破限：${kindDef.label}精进至 Lv${levelAfter}${bt ? `「${bt.label}」——${bt.desc}` : ""}（熟练度 ${profAfter}，本世已练 ${usesBefore + 1} 次；副职判定骰面下限随等级提升）`);
      }
      bumpGroupCount(c);
      // U-608：锻造耗时同副职（细时钟配置表 craft）。
      advanceActionMonths(state, "craft");
      checkDeath(state, "锻造法宝时寿元耗尽");
      // U-388/U-389：开炉锻造同为一回炼器营生，推进「副职」类委托
      // 与限时帖进度（与炼器淬胚同一口径）。
      bumpCommissions(state, "craft", c.locationId);
      bumpTimedEvents(state, "craft", c.locationId);
      // U-471：开炉锻造同样推进任务大厅的炼器类任务。
      bumpHallTasks(state, "craft", "forge");
      // U-302：开炉锻造同属副职营生，结算尾发本月签到保底。
      maybeGrantStipend(state);
      // U-481：开炉锻造同属副职签到的「营生落定」口径。
      maybeAdvanceCraftSignin(state);
      // U-407：同一回锻造同样推进连环任务当前阶段的「副职」目标。
      bumpQuests(state, "craft", { locationId: c.locationId });
      // U-384：锻造结算后同样可能被经营日常随机变故打断。
      maybeTriggerDailyEvent(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

};
