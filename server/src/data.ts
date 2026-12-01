// 轮回修仙跑团 — 静态数据池门面：内容本体自 U-565 起全部迁入
// server/src/content/*.json 配置文件，经 content.ts 做 schema 校验与
// 跨池引用自检后加载；本文件只做再导出（保持既有 import 路径不变）、
// 派生量与按 id 查表工具。加内容 = 往 JSON 里加一行，不改代码。

import { combatDcFor, CHECK_CONFIG } from "./checks";
import {
ACTION_POINTS, ARTIFACTS, ARTIFACT_SOURCES, CAVE_UPGRADE_BASE, CLASSIC_REALMS, COMMISSIONS, CRAFT_SKILLS, DAILY_COMMISSIONS, DAILY_EVENTS, DESTINIES, ENEMIES, EVENT_PACKS, EVENT_RELEASES, EXPLORE_TUNING, FORGE, LOCATION_DROPS, LOCATIONS,
MAINLINE_CHAPTERS, MAINLINE_TOTAL_SHARDS, NAME_POOL, NPCS, ORIGIN_POOL, QUESTS, REINCARNATION_POINTS, ROOTS, ROUND_GOALS,
SECT_RANKS, SEALED_EGGS, SECRET_REALMS, SHOP, SIGN_INS, TALENTS, TECHNIQUES, TECHNIQUE_MASTERY, TIME_COSTS, TREASURES, TIMED_EVENTS,
type ArtifactDef, type EnemyDef, type LocationDef, type MainlineChapter, type NpcDef, type RealmDef,
type SectRankDef, type TalentDef, type TechDef, type TreasureDef,
} from "./content";

export {
  ACTION_POINTS, ARTIFACTS, ARTIFACT_SOURCES, CAVE_UPGRADE_BASE, CLASSIC_REALMS, COMMISSIONS, CRAFT_SKILLS, DAILY_COMMISSIONS, DAILY_EVENTS, DESTINIES, ENEMIES, EVENT_PACKS, EVENT_RELEASES, EXPLORE_TUNING, FORGE, LOCATION_DROPS, LOCATIONS,
  MAINLINE_CHAPTERS, MAINLINE_TOTAL_SHARDS, NAME_POOL, NPCS, ORIGIN_POOL, QUESTS, REINCARNATION_POINTS, ROOTS, ROUND_GOALS,
  SECRET_REALMS, SECT_RANKS, SEALED_EGGS, SHOP, SIGN_INS, TALENTS, TECHNIQUES, TECHNIQUE_MASTERY, TIME_COSTS, TREASURES, TIMED_EVENTS,
};
export type { ActionPointsDef, ActionPointKey } from "./content";
export { ACTION_POINT_LABELS, actionYearFor } from "./content";
export type { SecretRealmDef, SecretRealmBossDef, SecretRealmsDef } from "./content";
export { secretRealmAt } from "./content";
export type { RelicSiteDef, RelicSitesDef, RelicTreasureDef } from "./content";
export { RELIC_SITES, relicExploreDcFor, relicSiteAt, relicTreasureLabel } from "./content";
export type { CaveEncountersDef, CaveKarmaDef, CaveKarmaKind, CaveSkinDef } from "./content";
export { CAVE_ENCOUNTERS, caveEncounterDcFor, caveSkinById } from "./content";
export type { FormDef, FormEventDef, FormsDef } from "./content";
export { FORMS, formById, formEventById, formEventDcFor } from "./content";
export type { HeritageContestDef, HeritageZoneDef } from "./content";
export { HERITAGE_CONTEST, heritageRivalStats, heritageZoneAt } from "./content";
export type { WonderItemDef, WondersDef } from "./content";
export type { SpiritTreasureItemDef, SpiritTreasuresDef } from "./content";
export { SPIRIT_TREASURES, spiritTreasureById, spiritTreasureDcFor } from "./content";
export type { LegendChoiceDef, LegendDef, LegendsDef } from "./content";
export { WONDERS, wonderById } from "./content";
export { LEGENDS, legendById } from "./content";
export type { CorpseIdentityDef, CorpseRebirthDef, CorpseZoneDef } from "./content";
export { CORPSE_REBIRTH, corpseChancePctFor, corpseIdentityById } from "./content";
export type { RetroProfileDef, RetrocognitionDef } from "./content";
export { RETROCOGNITION, retroProfileByNpc } from "./content";
export type { MindsetEventDef, MindsetTierDef, MindsetsDef } from "./content";
export type { StrongholdNameDef, StrongholdSiteDef, StrongholdsDef } from "./content";
export { STRONGHOLDS, strongholdDcFor, strongholdSiteAt } from "./content";
export { MINDSETS, mindsetEventById, mindsetEventDcFor, mindsetPoolForLife, mindsetTierForLife, nextMindsetTierForLife } from "./content";
export type { HuntBaoshuDef, HuntBeastsDef, HuntSpeciesDef } from "./content";
export { HUNT_BEASTS, huntBeastById, huntBeastStats, huntSpeciesAt } from "./content";
export type { BluffEncountersDef, BluffSkinDef } from "./content";
export { BLUFF_ENCOUNTERS, bluffDcFor, bluffFoeStats, bluffSectBonusFor, bluffSkinById } from "./content";
export type { BeastTideDef } from "./content";
export { BEAST_TIDE, beastCycleOf, beastFoeStats, beastHoldDcFor, beastPrepModifierFor, beastTideYearOf, beastWarnYearOf, beastYearInCycle } from "./content";
export type { EraDef, EraEventsDef } from "./content";
export { ERA_EVENTS, eraDefById } from "./content";
export type { CalamityChainDef, CalamityRingDef } from "./content";
export { CALAMITY_CHAIN, calamityCultivationFor, calamityDcFor, calamityRingAt, calamityRingById, calamityWatchCultivationFor } from "./content";
export type { RealmUnlockEntryDef, RealmUnlockKind, RealmUnlocksDef } from "./content";
export { REALM_UNLOCKS, realmEntryUnlocked, realmUnlockById, realmUnlockMinRealm } from "./content";
export type { RandomExploreDef, RandomExploreEventDef, RandomExploreGrant, RandomExploreModeDef, RandomExploreModeId, RandomExploreOptionDef } from "./content";
export { RANDOM_EXPLORE, RANDOM_EXPLORE_EVENTS, isRandomExploreEventId, randomExploreEventById, randomExploreGrantFor, randomExploreModeById } from "./content";
export type { AnnualEventsDef } from "./content";
export { ANNUAL_EVENTS, ANNUAL_EVENT_DEFS, annualEventById, isAnnualEventId } from "./content";
export type { BreakthroughBossDef, BreakthroughBossesDef } from "./content";
export { BREAKTHROUGH_BOSSES, breakthroughBossFor } from "./content";
export type { TribulationDef, TribulationsDef } from "./content";
export { TRIBULATIONS, tribulationFor } from "./content";
export type { ImmortalFateChannel, ImmortalFateDef, ImmortalFatePoolDef, ImmortalFatesDef } from "./content";
export { IMMORTAL_FATES, IMMORTAL_FATE_DRAW_COUNT, immortalFateById, immortalFatePoolFor } from "./content";
export type { ResonanceDef } from "./content";
export { RESONANCE, RAMPAGE_EVENT_DEF, RESONANCE_ENCOUNTER_DEFS, isResonanceEventId, resonanceEventById } from "./content";
export type { GridCellType, GridExploreDef, GridFallbackEventDef } from "./content";
export { GRID_CELL_LABELS, GRID_CELL_TYPES, GRID_EXPLORE, gridChapterFor, gridEventPoolFor, gridEventTypesFor, gridFallbackEventById, gridFallbackEventsFor, gridPoemFor, isGridFallbackEventId } from "./content";
export type { ExploreTuningDef, ExploreTuningRowDef } from "./content";
export { defaultHiddenSlots, exploreDensityWord, exploreTuningFor, EXPLORE_DEPTH, exploreDepthNextTier, exploreDepthTierFor, type ExploreDepthTierDef } from "./content";
export { PERIL_ZONES, perilChancePctForSteps, perilFightDcFor, perilZoneAt, type PerilZoneDef, type PerilZonesDef } from "./content";
export { GAMBLE_NODES, gambleNodeById, type GambleNodeDef, type GambleNodesDef } from "./content";
export { CACHE_CLUE_TIER_MAX, CACHE_SITES, cacheClueAt, cacheClueTierOf, cacheDigDcFor, cacheNoticeChancePct, type CacheClueDef, type CacheSitesDef } from "./content";
export { SELF_BURIED, selfBuriedGuardianStats, type SelfBuriedDef } from "./content";
export { DAOYUN_BEAD, daoyunSealCapFor, type DaoyunBeadDef } from "./content";
export type { TechniqueMasteryDef, TechniqueProfSource } from "./content";
export { NO_ROOT_ID, NO_ROOT_STARTER_TECH_ID, clampImprint, imprintValuesFor, techGradeRank, techLayerBreakdown, techLayerText, techTotalPoints } from "./content";
export type { TechKind } from "./content";
export type { TechGrade, TechLayerBreakdown } from "./content";
export type { ArtifactSourcesDef, ArtifactDropEntryDef, ArtifactSectGrantDef, ArtifactCommissionGrantDef } from "./content";
export { commissionGrantFor, sectGrantForRank } from "./content";
export type { ForgeDef, ForgeTierDef } from "./content";
export type { CommissionsDef, CommissionDef, CommissionObjectiveKind, DailyEventsDef } from "./content";
export type { QuestsDef, QuestDef, QuestStageDef, QuestObjectiveDef, QuestObjectiveKind, QuestReward, QuestBranchOptionDef } from "./content";
export type { RoundGoalsDef, RoundGoalDef, RoundGoalKind } from "./content";
export type { TimedEventsDef, TimedEventDef, TimedRepDelta, TimedRepStages } from "./content";
export type { DailyCommissionsDef, DailyCommissionDef, DailySource } from "./content";
export type { SignInsDef, SignInSpotDef, SignInReward, SignInTier, SignInTierDef } from "./content";
export type { SealedEggsDef, SealedEggDef } from "./content";
export type { EventPacksDef, EventPackDef } from "./content";
export type { EventReleasesDef, EventReleaseBatchDef } from "./content";
export type { LocationDropsDef, LocationDropDef, DropTier, DropTierDef } from "./content";
export { CURRENT_EVENT_VERSION, birthBoonById, commissionById, craftLevelDefFor, craftNextLevelDef, craftProficiencyFor, craftYieldPctFor, dailyCommissionById, dropTierDef, eventPackOf, eventReleaseVersion, eventReleasedForDeck, eventUnlockedForLife, forgeCandidatesFor, forgeTierByTier, locationDropAt, questById, roundGoalById, reincarnationPointsForGrade, reincarnationPointsForShards, sealedEggAtLocation, signInByLocation, signInTierDef, techniqueDropTier, techniqueProfGainFor, timeCostMonths, timedEventById, travelMonthsTo } from "./content";
export { CRAFT_KINDS } from "./content";
export type { CraftKind, CraftSkillsDef, CraftLevelDef, CraftBreakthroughDef, CraftKindDef } from "./content";
export type { TimeCostsDef, TimeCostKey } from "./content";
export type { ReincarnationPointsDef } from "./content";
export type {
  EnemyDef, LocationDef, MainlineChapter, NpcDef, RealmDef, SectRankDef,
  TalentDef, TechDef, TreasureDef,
};
export type { ArtifactDef, ArtifactFx, DestinyDef, RelKind, RootDef, ShopDef, ShopItemDef } from "./content";
export { destinyById } from "./checks";

// ---------- shared game data ----------

export const STAGES = ["初期", "中期", "后期", "大圆满"] as const;

// 精简五境（Q4 备选体系）：经典九境的前五境，派生自配置，不另存一份。
export const SHORT_REALMS: RealmDef[] = CLASSIC_REALMS.slice(0, 5);

export function talentById(id: string): TalentDef | undefined { return TALENTS.find((t) => t.id === id); }
export function artifactById(id: string | null | undefined): ArtifactDef | undefined { return id ? ARTIFACTS.find((a) => a.id === id) : undefined; }
export function techById(id: string | null | undefined): TechDef | undefined { return TECHNIQUES.find((t) => t.id === id); }
export function treasureById(id: string | null | undefined): TreasureDef | undefined { return TREASURES.find((t) => t.id === id); }
export function locById(id: string): LocationDef | undefined { return LOCATIONS.find((l) => l.id === id); }
export function sectRankById(id: string | null | undefined): SectRankDef | undefined { return SECT_RANKS.find((r) => r.id === id); }
export function enemyById(id: string): EnemyDef | undefined { return ENEMIES.find((e) => e.id === id); }
export function npcById(id: string): NpcDef | undefined { return NPCS.find((n) => n.id === id); }

// 承世玉：跨世叠加的挂饰，每层给修炼类检定 +2 状态加成（参考《百世成仙》）。
export const JADE_PER_LAYER = CHECK_CONFIG.extraPointsPerLevel.jadeLayer;

// Q15 斗法难度：70 + 敌手境界×18 + 敌手战力（公式在 checks.ts 的
// combatDcFor，此处只是按敌手查表的便捷封装）。
export function combatDc(e: EnemyDef): number { return combatDcFor(e.tier, e.might); }

// Q17 灵石经济：丹药基准价 × (1 + 境界序号 × 0.6)，境界越高物价越贵；
// 洞府升级同理（基准价表在 content/mainline.json 的 caveUpgradeBase）。
export function shopPrice(base: number, realmIdx: number): number { return Math.round(base * (1 + realmIdx * 0.6)); }
export function caveUpgradeCost(level: number, realmIdx: number): number {
  const base = CAVE_UPGRADE_BASE[level];
  return base === undefined ? 0 : shopPrice(base, realmIdx);
}

// ---------- 工具 ----------

// 注意（U-573 种子化随机）：以下三个是旧的非种子工具，服务端判定与抽选
// 已全部改走 rng.ts 的 SeededRng 局部实例（state.rngForNext），不再调用
// 它们；保留仅为兼容旧引用，新代码不要再用。
export const rnd = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
export function pick<T>(arr: readonly T[]): T { const v = arr[rnd(0, arr.length - 1)]; if (v === undefined) throw new Error("empty pool"); return v; }
export function shuffle<T>(arr: T[]): T[] { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); const t = a[i]; a[i] = a[j] as T; a[j] = t as T; } return a; }
