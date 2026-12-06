// 轮回修仙跑团 — 存档状态模型与引擎helper：设定默认值、存档读写（含旧存档
// 迁移）、境界/衰减/检定/效果结算。从 actions.ts 原样拆分，规则未动。

import type { Ctx } from "@hatch/space-sdk";
import { GAME_SLOT, saveStorageFor } from "./storage";
import { applySaveFieldDefaults } from "./savefields";
import {
ACTION_POINTS, ACTION_POINT_LABELS, ANNUAL_EVENT_DEFS, ANNUAL_EVENTS, actionYearFor, AFFECTION, affectionTierFor, ARTIFACTS, ARTIFACT_SOURCES, CLASSIC_REALMS, COMBAT_ARTS, COMMISSIONS, CRAFT_LINKS, CRAFT_SKILLS, CURRENT_EVENT_VERSION, DAILY_COMMISSIONS, ENEMIES, EXPLORE_TUNING, FORGE, SPIRIT_ECONOMY, LOCATION_DROPS, LOCATIONS, MAINLINE_CHAPTERS, MAINLINE_TOTAL_SHARDS, NO_ROOT_ID, NO_ROOT_STARTER_TECH_ID, ROUND_GOALS, SEALED_EGGS, SECRET_REALMS, SELF_BURIED, SHOP, SHORT_REALMS, SIGN_INS, STAGES, TECHNIQUES, TECHNIQUE_MASTERY, TIME_COSTS, TIMED_EVENTS, TREASURES, artifactById, birthBoonById, cacheClueAt, cacheClueTierOf, chargeBonusFor, combatDc, commissionById, craftLevelDefFor, craftProficiencyFor, craftYieldPctFor, dailyCommissionById, defaultHiddenSlots, dropTierDef, eventReleasedForDeck, eventUnlockedForLife, exploreDepthTierFor, exploreTuningFor, fortuneChancePct, locById, locationDropAt, clampImprint, imprintValuesFor, npcById, questById, roundGoalById, randomExploreEventById, randomExploreModeById, sealedEggAtLocation, secretRealmAt, RELIC_SITES, relicTreasureLabel, selfBuriedGuardianStats, sectDiceIdxById, SECT_ESTATE, SECT_WORLD, SECT_EXPANSION, sectIslandById, sectBranchById, powerTierOf, CROSS_LIFE, companionSpeciesById, tradePathMultPct, EXPEDITION, raceById, worldRuleById, DEEP_PATHS, craftRouteById, growthPathById, frontierRegionById, FINALE, campLevelDef, challengeGoalById, tiandaoModifierById, TURN_COMBAT, turnTacticById, turnElementByName, turnRelationOf, turnRelationModifier, SECT_GOSSIP, SECT_SHELTER, SECT_ARCHIVE, SOCIAL_LIFE, SOCIAL_ROUTES, SOCIAL_BONDS, SOCIAL_LEGACY, SOCIAL_DYNAMICS, secludedFor, allyAssistTierFor, coparamCultPctFor, bondLineBonusOf, deathBeatTierFor, forgeCandidatesFor, forgeTierByTier, chapterRelationFor, partnerGearBonusFor, npcTraitDefOf, BIRTH_SECTS, birthSectById, birthBuildFor, sectRankById, destinyById, discipleAptitudeById, discipleDirectionById, discipleRealmIdxFor, realmSlotsFor, treasureSiteById, groundBuildingById, rankMonthlyStonesFor, schoolById, schoolOfTechnique, teachContribFor, signInByLocation, signInTierDef, techById, techLayerBreakdown, techLayerText, techTotalPoints, techniqueProfGainFor, timeCostMonths, timedEventById, travelMonthsTo, CACHE_CLUE_TIER_MAX, facilityById, enemyById,
GRID_CELL_TYPES, GRID_EXPLORE, IMMORTAL_FATE_DRAW_COUNT, RESONANCE, CAVE_ENCOUNTERS, FORMS, HERITAGE_CONTEST, WONDERS, wonderById, SPIRIT_TREASURES, CORPSE_REBIRTH, RETROCOGNITION, STRONGHOLDS, mindsetPoolForLife, mindsetTierForLife, nextMindsetTierForLife, huntBeastById, huntBeastStats, formById, breakthroughBossFor, gridEventPoolFor, gridFallbackEventsFor, gridPoemFor, heritageRivalStats, heritageZoneAt, immortalFateById, immortalFatePoolFor, realmEntryUnlocked, tribulationFor,
BLUFF_ENCOUNTERS, bluffFoeStats, bluffSectBonusFor,
BEAST_TIDE, beastFoeStats, beastHoldDcFor, beastPrepModifierFor, beastTideYearOf, beastWarnYearOf,
ERA_EVENTS, eraDefById, type EraDef, type TurnTacticDef,
CALAMITY_CHAIN, calamityCultivationFor, calamityRingAt, calamityWatchCultivationFor, type CalamityRingDef,
CALAMITY_DODGE, exploreDecayMult, type CalamityDodgeSkinDef,
TALENTS,
LIFE_SUMMARY, type SteleMarkDef,
ROOKIE_GUARANTEE,
breakthroughMemoryFor, craftSigninTierFor,
HERB_GARDEN, familyTaskById, MORTAL_JOBS, TASK_HALL, hallTaskById, gatherRecipeById,
ECONOMY_ASSETS, shopLevelDef,
CAVE_REALM, caveVeinTierDef, TRADE_BANK, tradeChancePct, tradeItemDef, MARKET_HALL, hallLevelDef, hallStallsFor,
SUB_CURRENCIES, godTierDef, SECT_RANKS, type AchievementDef,
COMBAT_BUILD, COMBAT_ATTRS, combatCardById, meridianById, techSchoolOf, enemySchoolOf, NPCS,
EXPLORE_FRONTIER, frontierRealmById, frontierIdentityById, perilZoneAt,
CRAFT_GUILD, beastSpeciesById, craftComboOf, scheduleFocusById, type CraftGuildDef,
CRAFT_PATHS, miscArtById, grottoRateOf, battleCardById, talismanById,
CRAFT_DEPTH, alchemyStageOf,
STORY_ARC, STORY_ARC2, eraDefFor, guardTargetForLife, storyAnchorFor, storyFoeById,
STORY_ARC3, doomNodeById, doomNodeForLife, identityTierFor, keepsakeForLife,
SECT_TURNCOAT, rebuildTierFor,
artifactTagSchoolOf, deckMainById, deckAuxById, dualSkillById, runeById, shentongById, loadoutLinkOf, assemblyPartById, assemblySynergyOf, lifeTradeCostOf,
CODEX_MASTERY, HEIRLOOMS, NODE_CACHE, REBIRTH_TRAITS, REGION_TICKETS, TALENT_LEGACY, heirloomById, rebirthTraitById, rebirthTraitRewardPct, regionTicketDef, type HeirloomDef, type RebirthTraitDef, type StatBonus,
CAUSALITY_SETTLE, dormantTreasureByArtifactId, meritFateById,
REINCARNATION_EXTRAS, goldenFingerById, jadeBudgetFor, jadeLoadoutCost, jadePassiveById, legacyPerkById, type GoldenFingerDef,
LEGACY_PATHS, devourTierForPoints, lifeCultCapFor, originPoolFor,
REVIVAL_PATHS, daoInsightDcDown, daoInsightNextTierAt,
MEMORY_ANCHORS, lostItemById, type LostItemDef,
MEMORY_REMNANTS,
MEMORY_SEALS, wangqingTriggerById,
ATTRITION, jadeLayerCapFor, realmTraitById, pillTierById, type RealmTraitDef, type BlueprintEntryDef, type StarNodeDef,
type ActionPointKey, type ArtifactDef, type ArtifactFx, type BluffSkinDef, type BreakthroughBossDef, type CaveSkinDef, type CommissionDef, type CorpseIdentityDef, type DailyCommissionDef, type EnemyDef, type ExploreDepthTierDef, type ForgeTierDef, type FormDef, type FormEventDef, type GridCellType, type HeritageZoneDef, type HuntSpeciesDef, type ImmortalFateDef, type LegendChoiceDef, type LegendDef, type LocationDef, type MindsetEventDef, type MindsetTierDef, type QuestDef, type QuestObjectiveKind, type QuestReward, type QuestStageDef, type RaceDef, type RandomExploreGrant, type RandomExploreModeId, type RealmDef, type RelKind, type RelicSiteDef, type RetroProfileDef, type RoundGoalDef, type RoundGoalKind, type SealedEggDef, type SecretRealmDef, type SignInSpotDef, type StrongholdSiteDef, type TalentDef, type TechDef, type TechniqueProfSource, type TimedEventDef, type TimedRepDelta, type TimeCostKey, type TribulationDef, type WonderItemDef, type SpiritTreasureItemDef
} from "./data";
import { ATTR_NAME, EVENTS, eventCostBlockReason, formatEffectGains, type Effect, type EventDef, type EventHookCall } from "./events";
import { SeededRng, makeSeed, randomSet, uniformTable, weighted, weightedDeckCards } from "./rng";
import { syncFlags } from "./flags";
import { BREAKTHROUGH_PITY_CAP, assertModifierChain, assertRollMode, breakthroughPityModifier, breakthroughPityReduction, buildCheckDetail, daoInsightModifier, evaluateDiceExpression, formatModifierTrace, pastInsightModifier, runModifiersAfter, runModifiersBefore, type CheckDetail, type CheckModifier, type CheckModifierContext, type DiceEvalResult, type ModifierTraceEntry, type RollMode } from "./dice";
import { BREAKTHROUGH_CHECK, CHECK_CONFIG, COMBAT_CHECK, FATE_TIER, artifactBonusFor, breakthroughBonusFor, breakthroughDcFor, checkExpressionFor, craftTalentBonus, cultivationThresholdFor, diceRangeFor, eventTalentBonus, fateTierBump, isCheckSuccess, rescaleDc, scaleMargin, talentAttrBonus, type AttrKey, type CheckSystem } from "./checks";

// ---------- state model ----------

export interface SettingItem { value: string; confirmed: boolean }
export interface Settings {
  q1: SettingItem; q2: SettingItem; q3: SettingItem; q4: SettingItem; q5: SettingItem;
  q6: SettingItem; q7: SettingItem; q8: SettingItem; q9: SettingItem; q10: SettingItem;
  q11: SettingItem; q12: SettingItem; q13: SettingItem; q14: SettingItem;
  q15: SettingItem; q16: SettingItem; q17: SettingItem; q18: SettingItem;
  // Q34（2026-11-14）：分系统骰面 + 动态上下限，取代 Q8 的全游戏 d150。
  q34: SettingItem;
}

export interface PendingOption {
  label: string; hint: string; attr: string; dc: number;
  // U-377 代价模板：cost 为事件配置的明码标价（随待决事件构建时从
  // 事件定义复制进来，结算以此为准）；costBlocked 为构建时算好的
  // 「付不起」原因，非空即不可选（chooseOption 结算时还会按当前
  // 状态复核一次）。无代价的选项两字段皆缺省，旧存档读入不受影响。
  cost?: Effect; costBlocked?: string;
  // U-378 见好就收模板：loop 为真表示这是「可加圈」选项——掷骰成功
  // 后给继续加圈/见好就收的抉择（客户端据此标注）；抉择待决事件的
  // 两个选项不带此标记。无模板的选项缺省，旧存档读入不受影响。
  loop?: boolean;
  // 第 61 批 U-551/U-585：叙事宏与副作用钩子（随待决事件构建时
  // 从事件定义复制进来，chooseOption 结算后执行/分发）；无宏/
  // 无钩子的选项两字段皆缺省，旧存档读入不受影响。
  macros?: string[];
  hooks?: EventHookCall[];
  // 第 61 批 U-582：本选项在字符串表里的 lineId（摆事件时按事
  // 件定义里的原始序号落定——ifMacro 过滤会让待决列序号移位，
  // lineId 认原始序号不认待决序号）；旧存档待决事件缺省。
  lineId?: string;
}
// U-378 见好就收进行状态：挂在抉择待决事件（id 为 loop:<事件id>）
// 上——原事件与选项的定位、已完成圈数、第 1 圈的结算难度 baseDc
// （后续圈数按 EVENT_LOOP 倍率由此放大）、累计收获 gains（每圈成功
// 时以结算前后的资源差值实测累计，即玩家真正落袋的数，含衰减与
// 天赋修正）。抉择待决事件只由新版产生，旧存档无此字段、读入不受
// 影响；普通待决事件同样缺省此字段。
export interface PendingLoop { eventId: string; optionIdx: number; round: number; baseDc: number; gains: Effect }
// U-381 分叉地图路线选择（来源 A-92《杀戮尖塔》）：探索不再单线抽
// 事件，而是踏上一程分叉路线——共 ROUTE_TOTAL_LAYERS 层，每层给三个
// 类型各不相同的节点（战斗/精英/事件/商店/休息中任选其三，种子化抽
// 取），选定节点即触发对应类型的既有系统：战斗/精英走 Q15 斗法结算
// （精英 = 本地点最强敌手，敌手在生成节点时就定下、明示给玩家，路线
// 选择本身即策略）、事件走 U-576 牌堆抽取 + Q34 探索 d80、商店向路
// 上的行商买 Q17 同款丹药（同价）、休息走既有休整结算。路线层只决
// 定「下一步触发哪类」，不新增事件种类、不新编数值。
export type RouteNodeType = "combat" | "elite" | "event" | "shop" | "rest";
export interface RouteNode { type: RouteNodeType; enemyId?: string }
export interface RouteState { layer: number; totalLayers: number; nodes: RouteNode[] }
// U-412 每局翻格遇事件：3×3 覆面棋盘的存档形态——cells 恒 9 格
// （行优先序），每格在发牌时就定下类型（type）与翻开时附的诗句
// （poem，发牌时按类型轮取定死），flipped 为是否已翻开。类型在
// 翻开前不下发给客户端（respond 整形时覆面格只给 flipped 标
// 记，防提前窥牌）。棋盘是本世状态：开局付过成本后一直保留，
// 中途做别的事不丢；9 格全翻完即本局结束（棋盘保留展示、可收
// 局或直接再开新局覆盖）；轮回不带走（降生构造点给 null）。
export interface GridCellState { type: GridCellType; flipped: boolean; poem: string }
export interface GridBoardState { cells: GridCellState[] }
// U-415 渡劫仪式进行状态（本世）：大境界突破判定成功后进入、
// 正式升境（或退回大圆满）后清除。三段 phase：arrival 雷劫来
// 临（叙事卡，点「迎劫」进 battle）→ battle 渡劫战（点「迎战」
// 与雷劫化身交手，结算当刻转 settle 并落 won）→ settle 劫后结
// 算（点「领受劫果」正式了结：胜则升境、败则退回）。target-
// RealmIdx 为目标境界序号（= 进入时 realmIdx + 1，化身按此查
// 配置表 tribulation.json）；spentCultivation 为本次突破判定已
// 扣的修为（need）——渡劫失败时全额退回（定稿：渡劫失败不扣
// 修为），胜则随升境正式扣定；breakFailsBefore 为判定掷骰前
// 的连败保底计数快照——判定成功本会由保底 modifier 清零，渡
// 劫失败时按快照恢复（定稿口径：保底只由突破判定失败推进，
// 判定成功后的渡劫失败不推进也不清空保底），胜则保持清零
// （突破至此才真正完成）。渡劫全程按待决状态拦截其他动作
// （notePendingEventBlock 统一守卫口），状态进存档可中断续走；
// 旧存档缺失补 null，轮回不带走（降生构造点给 null——陨落前
// 未了的劫随上一世消散，新世重新冲关重新渡劫）。
export interface TribulationState {
  phase: "arrival" | "battle" | "settle";
  targetRealmIdx: number;
  spentCultivation: number;
  breakFailsBefore: number;
  won: boolean;
}
// U-419 仙命（本世）：大境界突破渡劫成功、正式升境后三选一的
// 被动特性。immortalFate 为已选定的仙命（id + 获得时的境界序号
// realmIdx）——选定即生效、直至下次大境界突破选定新仙命时替
// 换；定义（名称/说明/通道/数值）只在配置表 immortal-fates
// .json，存档只存 id。pendingImmortalFate 为渡劫胜后待选状态
// （目标境界 + 已抽定的 3 条候选 id）：待选期间按待决口径拦
// 截其他动作（notePendingEventBlock），选完才算突破流程收
// 尾；待选期间旧仙命仍生效（替换发生在选定当刻）。两者旧存
// 档缺失时由存档字段注册表补 null——已在高境界的老角色不追
// 溯补发，下一次大境界突破起才有仙命；轮回不带走（降生构造
// 点给 null，新一世炼气无仙命、直至首次大突破）。
export interface ImmortalFateState { id: string; realmIdx: number }
export interface PendingImmortalFateState { targetRealmIdx: number; options: string[] }
export function emptyGridBoard(): GridBoardState {
  return { cells: [] };
}
export const ROUTE_TOTAL_LAYERS = 5;
export const ROUTE_NODE_TYPES: readonly RouteNodeType[] = ["combat", "elite", "event", "shop", "rest"];

// U-388 委托板（接取式支线）：玩家在各处告示板（坊市告示墙、山门
// 告示、村口老槐树、古刹布施榜——即委托的张贴地点）主动接取支线
// 委托，接取后目标按地点刷新（在目标地点完成既有系统的行为计数：
// 探索结算事件 / 斗法获胜 / 副职 / 宗门差事），达成后回张贴处结算
// 领奖并听委托人讲一段世界与人物的故事。接取无时限、不接无惩罚、
// 放弃无惩罚；委托是本世的营生，轮回不带走（新世重新接）。状态只
// 三段：板上张贴（board，本世内一张委托只贴一次）、已接（active，
// 含进度与是否达成）、本世已完成数（completedCount）。委托定义在
// 配置表 content/commissions.json，全部取材现有 NPC/地点/系统。
export interface ActiveCommission { id: string; progress: number; done: boolean }
export interface CommissionState { board: string[]; active: ActiveCommission[]; completedCount: number }

// 第 28 批 U-135/U-141：门下弟子（本世）——id 本世内唯一；
// cult 为累计修为（可带小数，月成长按资质 × 方向倍率累加，
// 派生境界查配置 realmThresholds）；ageMonths / lifespanYears
// 为弟子自己的寿数（招募时随机，寿尽则弟子坐化离册）；
// yieldCarry 为产出零头结转（月产出按方向 × 资质倍率累加、
// 满 1 才落袋，避免每月取整把慢产出吞掉）。
// 第 31 批 U-173/U-177：弟子差遣（本世）——kind 为 errand
// （外出办差，U-173：安全返回、按境界带回灵石）或 realm
// （下秘境，U-177：收益更高，但归来时按配置生还率掷定生
// 死、可能永久回不来）；until 为归来的累计月份（与
// totalMonths 同口径），stones 为出发时按弟子境界定下的
// 预期收益（归来落袋，秘境身死则无）。差遣期间该弟子在
// settleDisciplesMonths 里跳过成长与产出，也不得编入小队
// （差遣动作守卫 + activeSquadOf 双处口径）。旧存档弟子无
// 此字段 = 未差遣（各处按可选字段兜底）。
export interface DiscipleMissionState {
  kind: "errand" | "realm"; until: number; stones: number;
}
export interface DiscipleCraftTask { kind: "alchemy" | "forge"; until: number }
export interface DiscipleState {
  id: string; name: string; aptitudeId: string; specialty: string;
  direction: string; cult: number; ageMonths: number; lifespanYears: number;
  yieldCarry: number;
  mission?: DiscipleMissionState | null;
  // 第 37 批 U-232：代工炼丹/炼器中（代工期间不修炼、不走
  // 方向产出，期满按资质与特长结算产出）。旧存档弟子无此
  // 字段 = 未代工（各处按可选字段兜底）。
  craftTask?: DiscipleCraftTask | null;
  // 第 33 批 U-197：派驻世俗县城驻守中（派驻期间不修炼、
  // 不产出方向收益、不出战，改为按月结派驻产出；召回清
  // 除）。旧存档弟子无此字段 = 未派驻（各处按可选字段兜底）。
  stationed?: boolean;
  // 第 34 批 U-200：忠诚（月度收支账——自建门派欠俸掉忠
  // 诚、见底离宗；足额发俸缓回）。缺失 = 满值（配置
  // loyaltyMax），各处按可选字段兜底。
  loyalty?: number;
  // 第 34 批 U-208：犯戒记账——infractions 为本世累计犯
  // 戒回数（达配置门槛自动逐出），pendingTrial 为有一笔
  // 犯戒待审判，lastPreceptId 为最近一回所犯戒律 id（审
  // 判文案用），secludedUntil 为罚闭关到期累计月份（闭关
  // 期间不修炼不产出，与伤势同口径跳过月结）。旧存档弟
  // 子无此四字段 = 从未犯戒（各处按可选字段兜底）。
  infractions?: number;
  pendingTrial?: boolean;
  lastPreceptId?: string;
  secludedUntil?: number;
}
// 第 34 批 U-199：宗门多条成长线（本世）——产业 / 人才 /
// 声望三线等级（0 起、各线封顶读配置 growthLines），各线
// 独立升级互不替代；效果在结算处按等级现算（产业放大弟
// 子灵石产出、人才扩名册、声望按月积攒宗门声望）。
export interface SectGrowthLinesState {
  industry: number; talent: number; prestige: number;
}
export function emptySectGrowthLines(): SectGrowthLinesState {
  return { industry: 0, talent: 0, prestige: 0 };
}
// 第 34 批 U-206：亲传徒弟（本世）——金丹后收徒，徒弟随
// 年月成长（月结 cult/年岁）；techniqueId / artifactId 为
// 玩家指定的继承摹本（主角保留原件、徒弟得摹本，摹本不
// 复制任何永久加成，只记 id 供展示与结算群像）。徒弟寿
// 尽坐化即清；主角陨落时徒弟尚活 → 转 U-207 跨世接引。
export interface ApprenticeState {
  name: string; cult: number; ageMonths: number; lifespanYears: number;
  techniqueId: string; artifactId: string;
}
// 第 34 批 U-207：徒弟跨世接引（跨世）——主角陨落后活着
// 的徒弟在下一世的身份：guide = 接引人（指引取回遗藏）、
// guardian = 遗藏守护者（守住前世遗藏）；bondClaim 领取
// 后清除。轮回不清零（徒弟在下一世等你），领取为止。
export interface ApprenticeBondState {
  name: string; role: "guide" | "guardian"; fromLife: number;
}
// 第 34 批 U-210：宗门地位跨世爬升（跨世）——历世在青云
// 宗爬到的最高位阶（只升不降）：rankIdx 为位阶表序号、
// rankId 为位阶 id；下世拜入时按配置折算初始贡献与宗门
// 声望、高位阶再上提定阶。轮回不清零。
export interface SectLegacyState {
  rankIdx: number; rankId: string;
}
export function emptySectLegacy(): SectLegacyState {
  return { rankIdx: 0, rankId: "" };
}
// 第 36 批 U-217：死亡间隙记账（跨世容器、本世有效）——
// lifeNo 为间隙所属世号（与当前陨落者对不上即新间隙）、
// talksLeft 为本间隙剩余对谈次数（配置 talks 起算、谈一次
// 减一）；间隙谈成的牵绊不放这里、放 GameState.intervalCarry
// 跨世保留。轮回落定时由 reincarnate 清除（置 null）。
export interface DeathIntervalState {
  lifeNo: number; talksLeft: number;
}
// 第 57 批 U-148：自创绝技（本世）——name 为合成当刻按只读
// 快照种子自配置名池掷定的绝技名；bonusPct 为合成当刻按来
// 源绝学加成折算并封顶的修炼加成（精通后再升一档）；
// sourceIds 为合成所用的绝学 id（各被扣一份使用点数）；
// points 为单独修炼攒点、mastered 为修满精通标记。
export interface CustomArtState {
  name: string; bonusPct: number; sourceIds: string[]; points: number; mastered: boolean;
}
// 第 57 批 U-181：卧底状态（本世）——sectId/sectName 为潜
// 入的目标宗门；merit 为已积的卧底功名（满配置需求即功
// 成身退）；techniqueId 为该宗门开放的功法（功成时授予）。
export interface UndercoverState {
  sectId: string; sectName: string; merit: number; techniqueId: string;
}
// 第 57 批 U-182：化名第二身份（本世）——name 为化名；rep
// 为化名声望（暗中行事积累、折算行事收益）；active 为当
// 前是否正以化名行事；exposed 为是否已败露（败露后本世
// 化名作废、不可再启用）。
export interface AliasState {
  name: string; rep: number; active: boolean; exposed: boolean;
}
// 第 58 批 U-030：血脉后人（跨世名册一员）——bornLife 为其
// 出生那一世的世号（后人在世世数 spanLives 自此起算、超期
// 在轮回结算时寿终出册）；generation 为其在血脉谱系中的代
// 数（始祖一世为 1 代、其子嗣为 2 代……）；aptitudeId 与弟
// 子资质表同源（sect-estate disciples.aptitudes）。
export interface BloodlineDescendant {
  id: string; name: string; bornLife: number; generation: number;
  aptitudeId: string; specialty: string;
}
// 第 58 批（跨世）：血脉谱系账——active 为血脉线已开启（本
// 谱系曾有子嗣诞生）；broken/brokenLife 为 U-036 断绝落定
// （断绝后血脉投胎资格失去、该谱系作古；他世与道侣另育子
// 嗣可另开新谱，generation 重新起算）；continuations 为
// U-245 累计延续世数（有子嗣诞生的世数）；descendants 为
// 在世后人名册（血脉投胎时被选中的一员出册成「你」）。
export interface BloodlineState {
  active: boolean; broken: boolean; brokenLife: number;
  continuations: number; descendants: BloodlineDescendant[];
}
export function emptyBloodlineState(): BloodlineState {
  return { active: false, broken: false, brokenLife: 0, continuations: 0, descendants: [] };
}
// 第 58 批 U-106：传人接力账（跨世单槽）——陨落时由亲传徒
// 弟或门下首徒接棒：功法进度/副职次数/人脉三张快照清单原
// 样保存（不打折，计划原文口径；修为一成规则一字不动，在
// 快照之外）；下一世寻到传人后逐项承领（功法逐门、副职与
// 人脉各一次），承领殆尽或再有陨落刷新时本槽更替。
export interface HeirRelayState {
  heirName: string; fromLife: number;
  techniques: { id: string; points: number; mastered: boolean }[];
  craftUses: Record<string, number>;
  contacts: { npcId: string; name: string; kind: string; bond: number }[];
  claimedTechs: string[]; craftClaimed: boolean; contactsClaimed: boolean;
}
// 第 28 批 U-140：自建门派（本世）——立派当刻落定；arrears
// 为维护欠费标记（灵石不足以付当月维护时置真、补缴后自清，
// 欠费期间弟子停长）；campaigns / lastCampaignTotalMonths 为
// 攻伐天下的次数与上次攻伐的累计月份（冷却判定）。
export interface OwnSectState {
  name: string; foundedTotalMonths: number; arrears: boolean;
  campaigns: number; lastCampaignTotalMonths: number;
  // 第 62 批：mode 为门派形态——"solo" 一人小派（U-205，逐境
  // 解锁）/ "light" 轻量门派（U-140）/ "grand" 全套宗门
  // （U-139）；旧存档缺失时按 light 读（U-140 既有形态）。
  // tier 为全套宗门品阶（1 起、仅 grand 有义）；precept 为一
  // 人小派所立门规（"strict" 严规 / "loose" 宽规，"" 未立）。
  mode?: string; tier?: number; precept?: string;
}
// 第 62 批 U-137：已开辟的灵山/分堂（本世；defId 见
// sect-world.json branches.defs）。
export interface SectBranchState { id: string; openedTotalMonths: number }
// 第 62 批 U-138：宗门粮仓三账之二（灵石走主角账）——food
// 粮草 / materials 材料 / posts 堂主任命（键 = 堂 id、值 =
// 弟子 id）/ deficit 上月是否失衡 / stocked 开仓底粮是否已
// 发放（立派后首次结算发放，只发一次）。
export interface SectGranaryState {
  food: number; materials: number; posts: Record<string, string>;
  deficit: boolean; stocked?: boolean;
}
// 第 62 批 U-167/U-166/U-189/U-190：势力关系网（本世）——
// relations 关系值（键 = 势力 id、缺省 0）/ stances 定夺
// （"friend" / "enemy"，缺省中立）/ camp 站队（"" 未站队）/
// lastGift/lastRaid/lastAid 冷却锚点（键 = 势力或 power id、
// 值 = 当时累计月份）。
export interface SectNetworkState {
  relations: Record<string, number>; stances: Record<string, string>;
  camp: string;
  lastGift: Record<string, number>; lastRaid: Record<string, number>; lastAid: Record<string, number>;
}
// 第 62 批 U-149：自创功法（本世）——由两门已学功法组合生
// 成，power 为封顶后的威能；basedOn 为两门来源功法 id。
export interface CreatedTechState {
  id: string; name: string; power: number; basedOn: string[];
}
// 第 62 批 U-143：基地本世账——繁荣度与门人数（数值每世重
// 起；基地归属与设施清单在 GameState.homestead 跨世保留）。
// retainerCarry 为门人蓄养的月份结转（满配置月数添一人）。
export interface HomesteadLifeState {
  prosperity: number; retainers: number; retainerCarry: number;
}
export function emptySectGranary(): SectGranaryState {
  return { food: 0, materials: 0, posts: {}, deficit: false, stocked: false };
}
export function emptySectNetwork(): SectNetworkState {
  return { relations: {}, stances: {}, camp: "", lastGift: {}, lastRaid: {}, lastAid: {} };
}
export function emptyHomesteadLife(): HomesteadLifeState {
  return { prosperity: 0, retainers: 0, retainerCarry: 0 };
}
// 第 63 批宗门扩张簇（皆本世制，轮回构造点给缺省）：U-191
// 教派格局（creedId 入局教派 / creedPrestige 教派声望 /
// relicOwners 法宝归属——键 = 法宝 id、值 = "player" 或守
// 护势力 id，缺省归守护方 / lastContest 争夺冷却锚点）、
// U-201 势力扩张（islands 已占岛屿 id 清单）、U-202 道场
// 本世账（daoListeners 听道者 / daoCovenant 万族盟约 /
// lastPreachMonth 讲道锚点；道场归属在 GameState.daoField
// 跨世）、U-203 仙朝（dynastyTier 阶位 0 未立 / dynasty-
// Merit 治世功绩）、U-204 天庭官职（courtRank 职级 0 未
// 任职 / courtMerit 天庭功绩）。
export interface SectExpansionState {
  creedId: string; creedPrestige: number;
  relicOwners: Record<string, string>; lastContest: Record<string, number>;
  islands: string[]; assaultCount: Record<string, number>;
  daoListeners: number; daoCovenant: boolean; lastPreachMonth: number;
  dynastyTier: number; dynastyMerit: number;
  courtRank: number; courtMerit: number;
}
export function emptySectExpansion(): SectExpansionState {
  return {
    creedId: "", creedPrestige: 0, relicOwners: {}, lastContest: {},
    islands: [], assaultCount: {}, daoListeners: 0, daoCovenant: false, lastPreachMonth: -36,
    dynastyTier: 0, dynastyMerit: 0, courtRank: 0, courtMerit: 0,
  };
}
// 第 64 批跨世长卷簇（皆跨世层、轮回不清零，见 cross-
// life.json）：U-223 道侣常驻账（eternalPartner：牵绊达
// 标的道侣身份常驻，reunitedLife 记最近一次重逢的世号）；
// U-224 随行灵物（spiritCompanion：等级整级跨世保留、
// dockedLife 记已迎回的世号、lives 记相伴世数）；U-235
// 世情网（npcSociety：NPC 之间的自主关系，lastTickWorld-
// Month 为推演锚点）；U-251 上世遗产账（pastCohort：只
// 记上一世的弟子名册与门派，reunionsUsed/outpostClaimed
// 为本轮遗产的兑现记账）；U-284 家园（homeYard：等级轮
// 回按保留率打折、anchorMonth 为矿石产出锚点、discount-
// edFromLife 防同一世重复打折）；U-285 跨世产业
// （estates：键 = 产业 id、值 = 等级，整级保留不清零）。
export interface EternalPartnerState { npcId: string; name: string; fromLife: number; reunitedLife: number }
export interface SpiritCompanionState { speciesId: string; level: number; xp: number; lives: number; dockedLife: number }
export interface SocietyLink { aId: string; bId: string; kind: string; strength: number; sinceWorldMonth: number }
export interface NpcSocietyState { links: SocietyLink[]; lastTickWorldMonth: number }
export interface PastCohortState {
  disciples: { name: string; cult: number }[]; sectName: string; fromLife: number;
  reunionsUsed: string[]; outpostClaimed: boolean;
}
export interface HomeYardState { level: number; anchorMonth: number; discountedFromLife: number }
export function emptyNpcSociety(): NpcSocietyState { return { links: [], lastTickWorldMonth: 0 }; }
export function emptyHomeYard(): HomeYardState { return { level: 0, anchorMonth: 0, discountedFromLife: 0 }; }
// 第 66 批纵深状态形状：U-405 轮回之境本程账 FlipRunState
// （floor 当前层、hp/maxHp 境中气血、power 境中战力、
// level/xp 境中等级、force 轮回之力、flips 本层已翻牌数
// （快照种子盐）、doorIdx 本层门牌下标、flipped 已翻下标、
// bossDown 本层守门 Boss 是否已破）；U-406 时光秘境本世
// 账 TimeGateState（stageIdx 当前阶段、progress 阶段内进
// 度、done 是否全程走完）；U-451 疆域账 FrontierState
// （跨世）；U-517 分支账 BranchState（跨世）。
export interface FlipRunState {
  floor: number; hp: number; maxHp: number; power: number; level: number; xp: number;
  force: number; flips: number; doorIdx: number; flipped: number[]; bossDown: boolean;
}
export interface TimeGateState { stageIdx: number; progress: number; done: boolean }
export interface FrontierState { lit: string[]; points: string[] }
export interface BranchState { progress: Record<string, number>; treasureClaimed: boolean }
export function emptyFrontier(): FrontierState { return { lit: [], points: [] }; }
export function emptyBranches(): BranchState { return { progress: {}, treasureClaimed: false }; }
// 第 68 批收官状态形状（全跨世）：U-003 轮回营地账
// CampState（level 营地等级、invested 累计投入传承点）；
// 挑战模式账 ChallengeState（Q21 一入口二终点：goalId
// ascend 十一世飞升 / core 九世核心功法；status running
// /won/lost/abandoned；startLifeNo 开局世号、runLife 由
// 世号差派生；shardsBase 开局碎片基线、peakRealm 挑战
// 内最高境界、coreDone 核心功法是否修成、tradesUsed
// U-327 以命换资源次数、pendingPack 下一世资粮包待领、
// finishedLifeNo 胜负落定世号）；飞升后篇章账 Ascens-
// ionState（U-522/U-543/U-176/U-209：ascended 是否已
// 飞升、choice 飞升结算抉择 carry 带走 / leave 留下、
// crystals 仙晶、facilities 仙界宗门三设施等级、disc-
// iples 仙界弟子数、foundation 留下根基、sanctuaryEn-
// tered 是否入圣地、revivalProgress 复兴进度、count-
// erattacks 反攻次数、spiritHurtUntilWorldMonth 真灵
// 受损静养至世界月、exploreCount 仙界行走次数（种子盐））。
export interface CampState { level: number; invested: number }
export interface ChallengeState {
  goalId: string; status: string; startLifeNo: number; shardsBase: number;
  peakRealm: number; coreDone: boolean; tradesUsed: number; pendingPack: boolean; finishedLifeNo: number;
}
export interface AscensionState {
  ascended: boolean; ascendedLife: number; choice: string; crystals: number;
  facilities: Record<string, number>; disciples: number; foundation: number;
  sanctuaryEntered: boolean; revivalProgress: number; counterattacks: number;
  spiritHurtUntilWorldMonth: number; exploreCount: number;
}
export function emptyCamp(): CampState { return { level: 0, invested: 0 }; }
export function emptyChallenge(): ChallengeState {
  return { goalId: "", status: "", startLifeNo: 0, shardsBase: 0, peakRealm: 0, coreDone: false, tradesUsed: 0, pendingPack: false, finishedLifeNo: 0 };
}
export function emptyAscension(): AscensionState {
  return {
    ascended: false, ascendedLife: 0, choice: "", crystals: 0,
    facilities: {}, disciples: 0, foundation: 0,
    sanctuaryEntered: false, revivalProgress: 0, counterattacks: 0,
    spiritHurtUntilWorldMonth: 0, exploreCount: 0,
  };
}
// 第 32 批 U-171：重建破败宗门（本世）——接手雾谷旧宗后
// 的繁荣度与已建项目（键 = 建设项 id、值 = 1）；completed
// 为繁荣满格的重建完成标记（奖励只发一次）。与 U-140 自
// 建门派的经营账分开记：这边只有繁荣度一本账。
export interface RuinedSectState {
  prosperity: number; builds: Record<string, number>; completed: boolean;
}
// 第 32 批 U-183：部落覆灭开局（本世）——降生抽中时落定
// 的复仇目标（名册敌手）；done 为已亲手击败仇敌了结。
export interface TribeFallState {
  enemyId: string; enemyName: string; done: boolean;
  // 覆灭时散去的灵石数（事件留痕：日志与对账可还原，旧档缺省 0）。
  stonesLost: number;
}
// 第 33 批 U-193：没落传承开局（本世）——降生抽中时落定
// 的传承线索进度：step 为已走完的线索步数（0 起，配置
// steps 共 N 步），done 为线索走完、高阶传承已承袭。
export interface DeclinedHeritageState {
  step: number; done: boolean;
}
// 第 33 批 U-194：宗门瓶颈期（跨世）——门庭整体境界的历
// 史峰值 bestRealmIdx、连续未破峰值的世数 stagnantLives、
// 瓶颈期是否生效 active（生效期间弟子产出按配置打折，
// 寻访破境机缘或本世破峰值后解除）。轮回不清零。
export interface SectStagnationState {
  bestRealmIdx: number; stagnantLives: number; active: boolean;
}
export function emptySectStagnation(): SectStagnationState {
  return { bestRealmIdx: 0, stagnantLives: 0, active: false };
}
// 第 29 批：宗门会事记账（本世）——大比/品剑/簪花/内院选拔
// 的年度去重（各记上次参加的年份序号，与行动点年份同口径）、
// 簪花积分（U-152：与 U-150 大比奖励分开计、可兑换宗门贡
// 献）、强榜榜单与自身名次（U-154：榜单本世生成一次、名次
// 与月结锚点落盘，轮回清空重排）。
export interface SectEventsState {
  lastTournamentYear: number; lastSwordYear: number; lastFlowerYear: number;
  flowerPoints: number; lastTrialYear: number;
  rankBoard: { name: string; power: number }[];
  rankPosition: number; rankSettledTotalMonths: number;
  // 第 30 批：宗派大赛届年去重（U-155）；七脉归属与各脉声望
  // （U-156，本世制、会武胜场累积）；宗门战各模式上次参战年
  // 与宗门声望（U-157：本世制，base 起步、cap 封顶，升降只
  // 走会战结算）；仙魔大战结果与年份（U-158：每世至多一
  // 次，结果 "" 未战 / "win" / "lose"，余威/余创影响其后宗
  // 门战难度）。
  lastGrandYear: number;
  branchId: string; branchPrestige: Record<string, number>;
  lastBranchYear: number;
  lastWarYears: Record<string, number>;
  sectPrestige: number;
  demonWarOutcome: string; demonWarYear: number;
  // 第 31 批 U-168：青云专属动作「青云剑阵参悟」上次参悟年份。
  lastSpecialYear: number;
  // 第 32 批：U-178 拜师落定的师父（存所属分脉 id，师父人选
  // 由分脉决定——U-179；"" = 未拜师）；U-178 请教年份去重；
  // U-188 圣子争锋上次参加年份与「由争锋登位」标记（与贡
  // 献晋升到圣子阶区分，供面板明示来路）。
  masterId: string; lastConsultYear: number;
  lastChampionYear: number; holyByContest: boolean;
  // 第 33 批：U-192 封神榜抉择（"" 未抉择 / "stay" 留宗受
  // 庇护 / "flee" 出宗避劫，本世落定不可反悔）与争斗消磨
  // 声望的月结锚点（已结算到的累计月份）；U-198 测灵根上
  // 次年份（每年至多一次）；U-194 寻访破境机缘上次年份
  // （每年至多一次）。
  shelterChoice: string; shelterStrifeAnchor: number;
  lastRootTestYear: number; lastOpportunityYear: number;
  // 第 34 批 U-200：月度收支账欠俸累计月数（本世，自建门
  // 派发不出弟子月俸的月份累加；足额发放不消历史计数，
  // 只供面板明示经营压力）。
  ledgerArrearsMonths: number;
}
export function emptySectEvents(): SectEventsState {
  return {
    lastTournamentYear: 0, lastSwordYear: 0, lastFlowerYear: 0,
    flowerPoints: 0, lastTrialYear: 0,
    rankBoard: [], rankPosition: 0, rankSettledTotalMonths: 0,
    lastGrandYear: 0,
    branchId: "", branchPrestige: {},
    lastBranchYear: 0,
    lastWarYears: {},
    sectPrestige: SECT_ESTATE.wars.sectWar.prestigeBase,
    demonWarOutcome: "", demonWarYear: 0,
    lastSpecialYear: 0,
    masterId: "", lastConsultYear: 0,
    lastChampionYear: 0, holyByContest: false,
    shelterChoice: "", shelterStrifeAnchor: 0,
    lastRootTestYear: 0, lastOpportunityYear: 0,
    ledgerArrearsMonths: 0,
  };
}
export function emptyCommissionState(): CommissionState {
  return { board: [], active: [], completedCount: 0 };
}

// U-407 多阶段任务模型（通用任务引擎）：任务定义在配置表
// content/quests.json（QuestDef：多阶段 + 可分支），进度放这里——
// 每条进行中任务记当前阶段 stageId、阶段内计数 progress、分支选
// 择 branchChoice（未抉择为 ""）、是否停在分支点 awaitingBranch、
// 是否全链走完待回板结算 done。任务按世重置（与委托板同口径）：
// 轮回时未完成任务随新世构造清空，已完成只记进本世 completedIds /
// completedCount（本世历史，不跨世保留进度）。多任务并行上限 =
// 配置表 QUESTS.maxActive（3）。可接列表是派生量（未完成、未在进
// 行中、张贴处与各阶段目标地点都已解锁），不另存板面。旧存档缺
// 失时由存档字段注册表补空状态。引擎推进在 bumpQuests，动作在
// actions-quests.ts；U-388/U-389/U-390 三套旧系统不迁移、未动。
export interface ActiveQuest { id: string; stageId: string; progress: number; branchChoice: string; awaitingBranch: boolean; done: boolean }
export interface QuestState { active: ActiveQuest[]; completedIds: string[]; completedCount: number }
export function emptyQuestState(): QuestState {
  return { active: [], completedIds: [], completedCount: 0 };
}

// U-408 单轮目标制：每轮从随机给出的候选（配置表 round-goals.json
// 的 candidateCount 个）里选 1 个当前目标，进度随对应既有动作推
// 进，完成瞬间发小额额外奖励并可再选新目标；未完成无惩罚，可随
// 时放弃重选（候选重新随机）。目标只做行为引导——不锁、不拦任
// 何动作，本引擎不参与任何动作的守卫判定。状态三段：当前目标 id
// currentId（未选为 ""）、当前进度 progress（stonesGain 类按累计
// 灵石增量计、其余按次计）、候选 id 列表 candidates（无当前目标
// 时有效，由读档期 ensureRoundGoalCandidates 补齐；选定/完成/放
// 弃后重新随机）、本世已完成数 completedCount。定义在配置表
// content/round-goals.json，推进在 bumpRoundGoal（与 bumpQuests
// 并行挂在既有结算尾巴上），动作在 actions-goals.ts。目标是本世
// 的念想，轮回不带走（新世构造给空状态）。旧存档缺失时由存档字
// 段注册表补空状态。
export interface RoundGoalState { currentId: string; progress: number; candidates: string[]; completedCount: number }
export function emptyRoundGoalState(): RoundGoalState {
  return { currentId: "", progress: 0, candidates: [], completedCount: 0 };
}

// U-389 限时事件（来源 B-65《修真聊天群》，拆自 v1 U-47 的限时部
// 分）：群友发布的限时帖，与 U-388 委托板分开——委托无时限、不接
// 无惩罚；限时帖带倒计时：帖子在板上只挂 postDays 天，挂满无人接
// 取即过期沉底并结算「不接」声望；接取后 deadlineDay = 接取时天序
// + limitDays，须在此前办妥目标（目标达成即锁定成功、之后交帖不
// 受时限约束），天序到达 deadlineDay 仍未办妥即超时失败。倒计时
// 时钟（U-610/Q37）：走 U-608 累计月份——天序 = totalMonths ×
// daysPerMonth（1 个月按配置表 timed-events.json 的 daysPerMonth
// 天折算），不再挂角色年龄。接 / 不接 / 成 / 败四段都结算声望，
// 声望只落既有字段：发布人的既有关系 bond（relations）与既有宗门
// 贡献 sectContrib，不新设货币、不新设声望字段（结算见 applyRep-
// utation）。状态四段：板上挂帖（board，含挂帖时天序 postedDay）、
// 已接（active，含进度 / 是否达成 / 截止天序 deadlineDay）、本世
// 办妥数 / 失败数 / 过期数。限时帖是本世的营生，轮回不带走。定
// 义在配置表 content/timed-events.json。旧存档（按年口径的
// postedAge/deadlineAge）在读档时由 migrateTimedClock 按剩余年限
// 换算成新天序（见该函数），不直接判超时。
export interface TimedPosting { id: string; postedDay: number }
export interface ActiveTimedEvent { id: string; progress: number; done: boolean; deadlineDay: number }
export interface TimedEventState { board: TimedPosting[]; active: ActiveTimedEvent[]; completedCount: number; failedCount: number; lapsedCount: number; lapsedIds: string[] }
export function emptyTimedEventState(): TimedEventState {
  return { board: [], active: [], completedCount: 0, failedCount: 0, lapsedCount: 0, lapsedIds: [] };
}

// U-390 日常委托事件池（来源 B-66《我的微信连三界》，拆自 v1 U-47
// 的日常池部分）：天庭朋友圈 / 地府委托——按批刷新一批委托事件，
// 不设接取动作、无接取声望，进入委托地点即触发本批委托（把委托引
// 用的现有事件摆成待决事件），办妥得稀有材料（天庭）或前世线索
// （地府，记忆碎片）；未完成不惩罚，刷新时整批换新。与 U-388
// 委托板（接取式、无时限、回板结算）与 U-389 限时事件（有时限、
// 声望结算）分开：无接取、无声望、无回板结算，办妥当场结清。
// 刷新节律（U-611/Q37）：U-390 时按角色年龄刷新（年龄每进一岁刷
// 新一批，字段 dayAge 记本批刷新的年龄）；U-611 起改走 U-608 细时
// 钟的累计月份——batchMonth 记本批刷新时的累计月份，累计月份自
// 此推进满配置表 refreshIntervalMonths（1 个月）即刷新下一批，一
// 次行动跨多个月也最多刷新一批（刷新时 batchMonth 直接对齐到当
// 前累计月份，见 ensureDailyBoard）。旧存档（只有 dayAge）在读档
// 时由 migrateDailyClock 对齐：当前批次保留、batchMonth 对齐到当
// 前累计月份，不一读档就连刷多批、也不丢当前批次。状态三段：本
// 批委托 id（pending，按刷新序）、本批已办妥 id（doneIds，同批内
// 办妥的不再触发）、本世已办妥数（completedCount）。日常委托是本
// 世的营生，轮回不带走（新世自降生之月重新刷新）。定义在配置表
// content/daily-commissions.json。
export interface DailyState { batchMonth: number; pending: string[]; doneIds: string[]; completedCount: number }
export function emptyDailyState(): DailyState {
  // batchMonth = -1 表示尚未刷新过（降生/旧存档补值），首次读档即
  // 按当前累计月份刷出第一批。
  return { batchMonth: -1, pending: [], doneIds: [], completedCount: 0 };
}

// U-391 地点签到（来源 B-42《修仙：神级签到系统》，拆自 v1 U-45 的
// 签到部分）：到达指定地点（坊市 / 宗门山门 / 秘境，配置表
// content/sign-ins.json）触发签到式事件一次——即到即得：无需接取、
// 无时限、无掷骰判定，奖励按配置三选一（功法 / 法宝 / 灵石其一，
// 内容全部取材现有功法池/法宝池/灵石字段）。与 U-388 委托板（接取
// 式）、U-389 限时事件（有时限声望）、U-390 日常委托（按日刷新、
// 事件触发）明确分开：签到是纯到达触发的一次性奖励。状态两段：
// 本世已签到的签到点 id（done，同一地点本世不重复签到）、本世已
// 签到数（count）。签到是本世的足迹，轮回不带走（新世各地点重新
// 可签）。
// U-392 签到图鉴（同源 B-42，拆自 v1 U-45 的图鉴部分）：在上面的
// 本世记录之上加两件事——①收集进度：签到过的地点记入跨世图鉴
// （GameState.signInCodex，轮回不清空），图鉴只记「已签到地点」清
// 单与奖励档位（配置 tiers），不设图鉴货币；②按档奖励：大奖按签
// 到点逐点配置（档位越高越重），本世已签过的地点再次抵达时不再
// 重发大奖，只按所在档位发配置 tiers 里的故地重游小奖（revisit，
// 既有 Effect 的灵石/修为），鼓励探索新地点。触发规则与 U-391 完
// 全一致（到达触发、无接取、无时限、无掷骰）；小奖只在旅行抵达
// 时发，读档期不发（防反复读档刷奖），见 settleSignInHere。
export interface SignInState { done: string[]; count: number }
export function emptySignInState(): SignInState {
  return { done: [], count: 0 };
}

// U-393 封印之蛋式收集物（来源 A-39《轩辕剑六》；来源未核实，见
// content.ts 的 SEALED_EGGS 注释）：探索时各地点按配置概率随机出
// 现封印之蛋，拾取记入收集进度；集齐门槛的倍数枚换一条前世遗藏
// 线索。与 U-391/U-392 签到明确分开：签到是到达即得的奖励，封印
// 之蛋是探索才现身的收集物，拾取本身与线索都不发奖励。收集是跨
// 世的（与签到图鉴同一口径，轮回不清空）：found 是已拾蛋 id 清
// 单、totalFound 是累计拾取数、clues 是已换得的线索（只记被指地
// 点与来源）、cluedBuried 是已被线索指过的既有遗藏键（避免重复
// 指同一处）、revealed 是线索标出的无主遗藏方位（宝物取材既有
// 遗藏池，玩家到该地点探索即可循线取回，取回前一直有效、跨世
// 保留）。收集物只记清单，不进丹药囊、不占格子。
export interface SealedEggClue { locationId: string; locationName: string; source: "buried" | "cache"; text: string }
export interface RevealedCache { treasureId: string; treasureName: string; locationId: string; locationName: string }
export interface SealedEggState {
  found: string[]; totalFound: number;
  clues: SealedEggClue[]; cluedBuried: string[];
  revealed: RevealedCache | null;
}
export function emptySealedEggState(): SealedEggState {
  return { found: [], totalFound: 0, clues: [], cluedBuried: [], revealed: null };
}

export interface PendingEvent {
  id: string; title: string; desc: string; art: string; options: PendingOption[]; loop?: PendingLoop;
  // U-379 三选一抉择模板：trio 为真表示这是「三选一抉择」事件（随
  // 待决事件构建时从事件定义复制进来，客户端据此标注）；普通待决
  // 事件与旧存档皆缺省，读入不受影响。
  trio?: boolean;
  // U-380 多解事件模板：dual 为真表示这是「双解法」事件（同样随待
  // 决事件构建时从事件定义复制进来，客户端据此标注）；普通待决事
  // 件与旧存档皆缺省，读入不受影响。
  dual?: boolean;
  // U-383 道德分叉模板：moral 为真表示这是「道德分叉」事件（同样
  // 随待决事件构建时从事件定义复制进来，客户端据此标注）；普通待
  // 决事件与旧存档皆缺省，读入不受影响。
  moral?: boolean;
  // U-390 日常委托：本待决事件由日常委托触发时带此标记（委托 id 与
  // 触发地点）——chooseOption 据此在办妥（掷骰成功）时结清日常委
  // 托的额外奖励；普通待决事件与旧存档皆缺省，读入不受影响。委托
  // 引用的事件经配置自检不得带 loop 选项，故日常结算不进 loop 链。
  daily?: { dailyId: string; locationId: string };
  // U-410 年度事件标记：本待决事件由年度事件推演触发时带此字段
  //（year 为它所属的年份序号、grand 为是否年度大事件）——
  // chooseOption 据此在结算后补记「第 N 年 · 年度事件了结」日志，
  // 并跳过地点口径的结算尾巴（年度事件不绑地点，与 U-402 模式事
  // 件同口径）；客户端据此标注「年度事件 / 年度大事件」。普通待
  // 决事件与旧存档皆缺省，读入不受影响。
  annual?: { year: number; grand: boolean };
  // U-412 翻格标记：本待决事件由翻格触发时带此字段（cellType 为
  // 翻开的格子类型）——chooseOption 据此跳过地点口径的结算尾巴
  //（与年度事件同口径：翻格事件不绑地点、不挂地点探索尾部钩
  // 子）；客户端据此标注「翻格际遇 · X 格」。普通待决事件与旧
  // 存档皆缺省，读入不受影响。
  grid?: { cellType: GridCellType };
  // U-416 共鸣 / 暴走标记：本待决事件由属性共鸣 / 失衡触发时带
  // 此字段（kind 为 encounter 共鸣奇遇 / rampage 灵力暴走）——
  // chooseOption 据此走 U-416 口径：共鸣奇遇与年度事件同口径
  // 跳过地点结算尾巴；暴走走专属分支（气血钳制不致死、结算后
  // 留下灵力紊乱 debuff、绝不调 checkDeath）。普通待决事件与
  // 旧存档皆缺省，读入不受影响。
  resonance?: { kind: "encounter" | "rampage" };
  // U-366 胜后抉择标记：本待决事件由斗法动作获胜后摆出时带此
  // 字段（enemyId/enemyName 为刚击败的名册敌手快照）——
  // chooseOption 据此走 U-366 专属分支（两选项皆不掷骰：立威
  // 得宗门声望与灵石、结仇把敌手记入本世结仇名册并得一份战
  // 利，二者不可兼得）。普通待决事件与旧存档皆缺省，读入不
  // 受影响。
  posture?: { enemyId: string; enemyName: string };
  // U-418 纵深标记：本待决事件由本地点纵深探索（分叉路线「事件」
  // 节点牌堆事件 / 仇敌寻仇）摆出、且摆出时纵深档非浅层时带此字
  // 段（tierName 档名、rewardMult 回报倍率快照）——chooseOption
  // 据此在成功结算时把正向灵石/修为收益按倍率放大（难度上浮已
  // 在摆出时记进选项 dc，与机缘档位上调同口径）；经营日常打断、
  // 日常委托、随机探索/翻格/年度/共鸣等不绑纵深的事件皆缺省，
  // 浅层（倍率 1）同样缺省——结算与 U-418 之前逐字一致。旧存档
  // 待决事件皆缺省，读入不受影响。
  depth?: { tierName: string; rewardMult: number };
  // U-439 时代标记：本待决事件由遗迹开启之世的牌堆际遇呈
  // 现（presentDrawnEvent）时带此字段（kind 恒为 "ruins"）
  // ——chooseOption 据此在成功结算时把正向灵石/修为按时
  // 代倍率放大（与纵深倍率同点叠加、各自取整），且判定走
  // 时代钳制（有效难度 ≤ 骰面上限 −1）；选项难度上调已
  // 在摆出时记进选项 dc（与机缘档位/纵深上调同口径）。
  // 平世与潮汐世的牌堆事件、其他来源的待决事件皆缺省，
  // 结算与改前逐字一致。旧存档待决事件皆缺省，读入不受
  // 影响。
  era?: { kind: string };
  // U-420 高危致命际遇标记：本待决事件由高危地点致命际遇触发时
  // 带此字段（locationId 为触发地点）——chooseOption 据此走
  // U-420 专属分支（迎战走 Q34 斗法链、失败按横死结算；撤退无
  // 损离开），客户端据此渲染红色致命风险警告。普通待决事件与
  // 旧存档皆缺省，读入不受影响。
  peril?: { locationId: string };
  // U-421 高风险探索节点标记：本待决事件由高风险节点（血祭坛/
  // 赌石摊/残破赌局）触发时带此字段——nodeId 为节点皮；选注阶
  // 段（id 为 gamble-stake:<nodeId>）另带 stakeKind（押气血 hp /
  // 押灵石 stones）与 stakes（按配置档位以呈现当刻的当前量算定
  // 的三档注额，与选项同序）——chooseOption 据此走 U-421 专属
  // 分支：结算时按当前量复核注额 ≤ 一半硬上限（超限拒绝不结
  // 算）、一次 Q34 探索 d80 定输赢、气血抵押输后钳制 1 点不致
  // 死。普通待决事件与旧存档皆缺省，读入不受影响。
  gamble?: { nodeId: string; stakeKind?: "hp" | "stones"; stakes?: number[] };
  // U-425 遗府探秘标记：本待决事件由遗府探秘触发时带此字段
  // （locationId 为遗府所在地点）——chooseOption 据此走 U-425
  // 专属分支（一次 Q34 探索 d80 判定：失败无奖、成功按判定档
  // 位二选一发奖——高档功法传承 / 低档仙缘珍宝；判定掷出即计
  // 次、该处本世封府），客户端据此标注「遗府探秘」。普通待决
  // 事件与旧存档皆缺省，读入不受影响。
  relic?: { locationId: string };
  // U-426 前人洞府奇遇标记：本待决事件由洞府奇遇触发时带此字
  // 段（skinId 为洞府皮）——chooseOption 据此走 U-426 专属分
  // 支（一次 Q34 探索 d80 判定：失败无奖无因果、成功得遗物
  // 并记一条前人因果入跨世因果清单），客户端据此标注「洞府
  // 奇遇」。普通待决事件与旧存档皆缺省，读入不受影响。
  cave?: { skinId: string };
  // U-427 非人形态专属事件标记：本待决事件由当前形态的专属事
  // 件子池触发时带此字段（formId 为形态、eventId 为专属事件）
  // ——chooseOption 据此走 U-427 专属分支（一次 Q34 探索 d80
  // 判定：成功按配置奖励走既有通道、失败无奖无惩），客户端据
  // 此标注「形态际遇 · X」。普通待决事件与旧存档皆缺省，读入
  // 不受影响。
  form?: { formId: string; eventId: string };
  // U-428 险地传承争夺标记：本待决事件由传承争夺触发时带此字
  // 段（locationId 为争夺地点、rivalName 为争夺者名号）——争夺
  // 呈现（id 为 heritage:<地点>）与胜后抉择（id 为 heritage-
  // choice:<地点>）两段同带此标记，chooseOption 据 id 前缀走
  // U-428 专属分支，客户端据此标注「传承争夺」。普通待决事件
  // 与旧存档皆缺省，读入不受影响。
  heritage?: { locationId: string; rivalName: string };
  // U-429 奇物现世标记：本待决事件由奇物现世触发时带此字段
  // （wonderId 为现世的奇物）——chooseOption 据此走 U-429 专
  // 属分支（融入即落定本世体质、修炼 +10% 自此生效；放弃不
  // 计、奇物消散本世仍可再遇），客户端据此标注「奇物现
  // 世」。普通待决事件与旧存档皆缺省，读入不受影响。
  wonder?: { wonderId: string };
  // U-442 观摩灵宝标记：本待决事件由灵宝现世触发时带此字段
  // （treasureId 为现世的灵宝）——chooseOption 据此走 U-442
  // 专属分支（凝神观摩走一次探索判定：成功随机一门已学功
  // 法 +1 层、全满层折修为，失败无惩罚；判定掷出即计次、
  // 该件灵宝本世不再呈现；转身离开不掷骰不计），客户端据
  // 此标注「观摩灵宝」。普通待决事件与旧存档皆缺省，读入
  // 不受影响。
  spirit?: { treasureId: string };
  // U-430 猎杀夺宝标记：本待决事件由猎杀太古遗种触发时带此
  // 字段（speciesId 为现身的遗种、locationId 为现身地点）
  // ——chooseOption 据此走 U-430 专属分支（迎战走 Q34 斗法
  // 链：胜夺宝骨 + 学宝术、败受伤不致死；退避不计次），客
  // 户端据此标注「猎杀夺宝」。普通待决事件与旧存档皆缺省，
  // 读入不受影响。
  hunt?: { speciesId: string; locationId: string };
  // U-437 借势/虚张声势标记：本待决事件由借势际遇触发时带此
  // 字段（skinId 为呈现的皮）——chooseOption 据此走 U-437 专
  // 属分支（三选固定：借势唬人 / 硬扛开打 / 转身退走），客
  // 户端据此标注「借势虚张」。零新存档字段：结算所需（对头
  // 配档、声望换算）全部现查配置表与既有 sectContrib 字段。
  // 普通待决事件与旧存档皆缺省，读入不受影响。
  bluff?: { skinId: string };
  // U-431 跨世旁观大事件标记：本待决事件由旁观大事件触发时
  // 带此字段（legendId 为被见证的传说）——chooseOption 据此
  // 走 U-431 专属分支（两个见证抉择皆不掷骰、无斗法：选定
  // 即记录见证入跨世见证集、写入编年史，带感悟收益的抉择
  // 按配置走既有 applyEffects 通道），客户端据此标注「旁观
  // 大事件」。普通待决事件与旧存档皆缺省，读入不受影响。
  legend?: { legendId: string };
  // U-432 借尸转生凭据标记：本待决事件由借尸凭据现世触发时
  // 带此字段（tier 为凭据档位 corpse 无主尸身 / identity 逝
  // 者身份，identityId 为二档的具名身份 id、一档为空串）
  // ——chooseOption 据此走 U-432 专属分支（收下即凭据落盘、
  // 不取无得失不计），客户端据此标注「借尸转生」。普通待
  // 决事件与旧存档皆缺省，读入不受影响。
  corpse?: { tier: string; identityId: string };
  // U-433 寿元回溯标记：本待决事件由回溯之机现世触发时带此
  // 字段（kind 恒为 "chance"）——chooseOption 据此走 U-433
  // 专属分支（收下即机会 +1 入账、上限封顶；不取无得失不
  // 计），客户端据此标注「回溯之机」。普通待决事件与旧存
  // 档皆缺省，读入不受影响。
  retro?: { kind: string };
  // U-434 轮回心态标记：本待决事件由心态专属子池触发时带此
  // 字段（tierId 为事件所属心态档、eventId 为专属事件）——
  // chooseOption 据此走 U-434 专属分支（一次 Q34 探索 d80
  // 判定：成功按配置奖励走既有通道、失败无奖无惩），客户
  // 端据此标注「心态际遇 · X 档」。普通待决事件与旧存档皆
  // 缺省，读入不受影响。
  mindset?: { tierId: string; eventId: string };
  // U-436 开辟据点标记：本待决事件由边荒地据点开辟触发时带
  // 此字段（locationId 为开辟地点、veinName/oasisName 为呈现
  // 时抽定的据点名对快照）——chooseOption 据此走 U-436 专属
  // 分支（一次 Q34 探索 d80 定成败：成功据点落盘、失败只留
  // 叙事；放弃不掷骰不计），客户端据此标注「开辟据点」。普
  // 通待决事件与旧存档皆缺省，读入不受影响。
  stronghold?: { locationId: string; veinName: string; oasisName: string };
  // U-438 百年妖兽之乱标记：本待决事件由大灾推演触发时带此
  // 字段（kind 为 warning 妖潮预警 / tide 妖兽之乱本体，
  // cycle 为所属百年周期序号）——chooseOption 据此走 U-438
  // 专属分支（预警选定即了结；本体三选：迎击走斗法链、固
  // 守走探索判定、疏散无判定，成败结算与备战修正见
  // settleBeastTide），客户端据此标注「妖潮预警 / 妖兽之
  // 乱」。普通待决事件与旧存档皆缺省，读入不受影响。
  beast?: { kind: "warning" | "tide"; cycle: number };
  // U-440 量劫临世标记：本待决事件由量劫链当环事件触发时
  // 带此字段（ringId 为当环 id）——chooseOption 据此走
  // U-440 专属分支（参与走一次探索判定、旁观无判定直接
  // 结算），客户端据此标注「量劫临世」。普通待决事件与
  // 旧存档皆缺省，读入不受影响。
  calamity?: { ringId: string };
  // U-441 避劫事件标记：本待决事件由避劫呈现触发时带此字段
  // （skinId 为劫皮 id）——chooseOption 据此走 U-441 专属分
  // 支（躲劫一次探索判定、硬扛无判定同伤；成败都不致死），
  // 客户端据此标注「避劫」。普通待决事件与旧存档皆缺省，
  // 读入不受影响。
  dodge?: { skinId: string };
  // 第 25 批 U-121 根骨窥伺标记：本待决事件由根骨窥伺呈现触发
  // 时带此字段——chooseOption 据此走 U-121 专属分支（护骨迎战
  // 一次体魄判定：胜则本世不再窥伺 + 夺回灵石；败或舍骨保命
  // 则修为尽失、根基感悟落定）。普通待决事件与旧存档皆缺省，
  // 读入不受影响。
  rootLoss?: { dc: number };
  // 第 27 批 U-129 魔化分支标记：本待决事件由入魔倾向达阈值
  // 触发时带此字段——chooseOption 据此走 U-129 专属分支（堕
  // 入魔道：本世魔化、斗法加成 + 业力偏移；镇压魔心：一次
  // 神识判定，胜则倾向砍半、败则倾向退到阈值下沿 + 气血受
  // 损）。普通待决事件与旧存档皆缺省，读入不受影响。
  demonBranch?: { dc: number };
}
// U-570：lastRoll 除原有汇总数字外，带一份结构化判定明细（detail，
// 见 dice.ts 的 CheckDetail）；旧存档的 lastRoll 没有 detail，客户端
// 回退到原汇总展示，读入不受影响。
export interface LastRoll { label: string; dice: number; bonus: number; total: number; dc: number; success: boolean; text: string; detail?: CheckDetail }

export interface Keepsake { kind: "artifact" | "technique" | "treasure" | "destiny"; id: string; locationId?: string }
// Q18 社交：一段关系。bond 对友好关系是情谊（0–100），对仇敌是仇怨（0–100）。
// U-269/U-271：gifts/duels 为本段关系的累计行为计数（赠礼/决斗次
// 数），供高阶互动累积门槛校验；U-270：lastBondMonth 是最近一次
// 与此人互动的累计月份、decayAnchorMonth 是递减已结算到的锚点月
// 份，两者只服务好感递减，均不改变关系类型与 bond 本身的口径。
// 第 35 批：metMonth/npcAgeMonths 为 U-220 自然死亡的记账（结
// 识时的累计月份与对方当时年龄月数，年龄随主角累计月份同速推
// 进、达 NPC 寿数即寿终）；successor 为 U-220「故人之后」标记
// （本段关系是已故 NPC 的后人）；cult 为 U-227 传功攒下的徒弟
// 修为（只对 disciple 关系有意义，撑指点进项）；commission 为
// U-216 熟人委托（接下未交的委托，deadlineMonth 为限期累计月
// 份）；lastEmpowerMonth 为 U-227 传功冷却锚点。
export interface RelationCommission { kindId: string; deadlineMonth: number; rewardStones: number }
export interface Relation {
  npcId: string; name: string; kind: RelKind; bond: number; note: string;
  gifts?: number; duels?: number; lastBondMonth?: number; decayAnchorMonth?: number;
  metMonth?: number; npcAgeMonths?: number; successor?: boolean;
  cult?: number; commission?: RelationCommission | null; lastEmpowerMonth?: number;
  // 第 36 批：line/lineEnding 为 U-212 多线结局（试点 NPC 的路线
  // 与已达成的结局名）；partnerPath 为 U-213 道侣分化（ally 同
  // 心助力 / rival 反目成仇，落定不可逆）；partnerKind 为 U-219
  // 红尘道侣标记（"mortal" = 只求红尘、不给修炼加成）；
  // gearTier 为 U-222 道侣配装档位（0 = 未配装）；jointDone 为
  // U-229 与仇敌联手御敌的前置已完成标记；bondTitle 为 U-228
  // 主线推进授予的关系称号（如「生死之交」）；lastMortalMonth
  // 为 U-219 红尘同游冷却锚点。皆可选、旧存档由注册表补缺省。
  line?: string; lineEnding?: string; partnerPath?: string; partnerKind?: string;
  gearTier?: number; jointDone?: boolean; bondTitle?: string; lastMortalMonth?: number;
  // 第 37 批：fate 为 U-230 牵绊值（互动积累、轮回结算时并入
  // 跨世牵绊账 pastBonds，重逢按档保留情谊）；bondXp/bondLevel
  // 为 U-238 羁绊独立成长线（经验随互动积累、晋升走 bondAdvance
  // 动作校验羁绊任务）；giftTier 为 U-242 赠礼已解锁档数；
  // storyStage/storyDone 为 U-234 感情支线进度（下一幕下标 /
  // 已落定专属结局）；figureKnown 为 U-236 势力关键人物的谋
  // 算线索已揭示标记。皆可选、旧存档由注册表补缺省。
  fate?: number; bondXp?: number; bondLevel?: number; giftTier?: number;
  storyStage?: number; storyDone?: boolean; figureKnown?: boolean;
  // 第 38 批：lightStage 为 U-249 轻松社交线进度（下一幕下
  // 标）；lastAssistMonth 为 U-246 盟友危局相助的冷却锚点（累
  // 计月份）；asymMode 为 U-252 跨世重逢的不对等形态
  // （"npcRemembers" 故人记得你 / "playerRemembers" 只有你记
  // 得 / "forgotten" 两两相忘，结识时由跨世账 asymModes 落
  // 定）。皆可选、旧存档由注册表补缺省。
  lightStage?: number; lastAssistMonth?: number; asymMode?: string;
  // 第 46 批：inviteAssistUntil 为 U-335 道友助战邀约的冷却
  // 锚点（累计月份，出手助战后冷却期内不可再邀）。
  inviteAssistUntil?: number;
  // 第 39 批：reunionActed 为 U-260 故人重逢的修复/恶化抉择
  // 是否已在本世对本段关系用过（每段关系每世至多一次）；
  // masterIdentity 为 U-264 师父本世身份 id（elder 尊者 /
  // mortal 凡人 / rival 命途仇敌，重拜师门时掷定、只对跨世
  // 师父关系有值）；lastGroupSparMonth 为 U-262 同窗切磋的
  // 冷却锚点（累计月份）。皆可选、旧存档由注册表补缺省。
  reunionActed?: boolean; masterIdentity?: string; lastGroupSparMonth?: number;
  // 第 40 批：topicsAsked 为 U-272 本世已问过的话题 id 列表
  // （嵌套回应记为「话题 id:f」）；sacrificeActed 为 U-267 燃
  // 命抉择本世是否已对本段关系用过（每段关系每世至多一
  // 次）；dualMaster/dualEnemy 为 U-268 亦师亦敌的双轨值
  // （两者同时有值 = 双轨并存；kind 恒镜像当前主导一轨——
  // 值高者主导、同值师徒主导，见 state.syncDualKind）。皆可
  // 选、旧存档由注册表补缺省。
  topicsAsked?: string[]; sacrificeActed?: boolean;
  dualMaster?: number; dualEnemy?: number;
}
// 第 38 批 U-254：待送葬名单条目——NPC 寿终时把关系快照
// （npcId/name/kind/bond）留进本世待办，玩家择日送葬/悼念
// 后了结一段关系（业力按生前情谊档结算、深情谊另留碎片）。
export interface FuneralPending { npcId: string; name: string; kind: string; bond: number }
// 第 38 批 U-247：残魂导师（跨世）——寄魂于本命法宝的残魂，
// 唤醒后跨世长存（轮回不清零）；level 随指点次数成长。
export interface SoulMentorState { name: string; level: number; guides: number }
// 第 39 批 U-253：前世显形条目（跨世）——轮回结算时按上世
// 牵绊/情谊把前世好友记为「以 NPC 形式出现」（kind=npc，
// npcId 有值），把上世家族/门人记为「以遗藏形式出现」
// （kind=cache，stones 为结算时掷定的遗藏灵石）；下一世兑
// 现（重逢叙旧 / 掘出遗藏）后清除该条。轮回不清零。
export interface LegacyAppearance { kind: string; npcId: string; name: string; lifeNo: number; stones: number }
// 第 39 批 U-263：跨世师父账（跨世）——轮回结算时把上世师
// 父关系落账（同一师父连任则 lives 累加、lastBond 记上世
// 最终情谊）；下一世「重拜师门」兑现后不清账（师父线贯穿
// 生死，lives 供 U-264 身份掷定与初始情谊折算）。轮回不清零。
export interface MasterLegacyState { npcId: string; name: string; lives: number; lastBond: number }
// 第 40 批 U-261：道友群一则消息——kind = chat 闲聊 / task 群
// 委托 / treasure 晒宝物；taskId 只对 task 有值、itemName 只对
// treasure 有值；acted = 本期已互动（搭话/围观/接单）过。
export interface CirclePost { id: string; npcId: string; kind: string; text: string; itemName: string; taskId: string; acted: boolean }
// 第 40 批 U-261：已接下的群委托（至多一单）——交付物与报酬
// 按 taskId 现查配置表，deadlineMonth 为限期累计月份（逾期由
// 群动作惰性结算：声望扣减、委托作废）。
export interface CircleTaskState { taskId: string; posterNpcId: string; deadlineMonth: number }
// 第 40 批 U-266：一段灵修递进链的状态——stage 为当前阶段
// （0 未结缘 / 1 道友 / 2 灵宠 / 3 道侣（化形），名称查配
// 置表 stageNames）；feeds/journeys/gifts 为三段任务各自的
// 完成计数；lastTogetherMonth 为同修冷却锚点。
export interface TameState { beastId: string; stage: number; bond: number; feeds: number; journeys: number; gifts: number; lastTogetherMonth: number }
// 第 40 批 U-273：结算羁绊回顾网的一条——轮回结算时按本世
// 真实相处记录（关系类型/最终情谊/牵绊/相处月数/赠礼与决
// 斗计数）合成，只展示、不改结算（评级/传承点/保留率一字
// 不动）。
export interface ReviewEntry { npcId: string; name: string; kind: string; bond: number; fate: number; months: number; text: string }
export interface Pills { heal: number; cult: number; brk: number }
// U-010：固定节点（村口土地庙）寄存的遗留物——轮回落定时把
// 陨落者行囊里剩余的矿石/丹药/鱼饵整批转存于此（多世未领则
// 累计），fromLife 记最近一次存入的世号。
export interface NodeCacheStore { ores: Record<string, number>; pills: Pills; bait: number; fromLife: number }
// U-612：一门功法的进度（存档形态）。U-626 起存总点数 points
// （0 起，攒满该功法总点数 = 总层数 × 每层点数即修满全部层数），
// 层数与层内点都是 points 的派生量（content.ts 的 techLayer-
// Breakdown），不另存；mastered 为精通标记（修满全部层数时由结
// 算置 true，此后不回退——精通档是既得状态，配置层数日后调整
// 也不收回）。旧存档的 prof（0–100 熟练度）由读档迁移按比例换
// 算为 points（migrateTechProgressLayers），迁移前经 techPro-
// gressOf 读取时也按同一口径即时换算，prof 字段仅作迁移输入、
// 不再写回。
// U-086：relearned 为本世重学标记——本世学到的这门功法在学会当刻
// 已在知识图鉴里（前世学过），本世攒点涨幅带图鉴加成；缺省
// （旧存档/初学）为 undefined = 无加成。
// U-614：relearnImprint 为本世重学时锁定的印记强度快照——学会
// 当刻按图鉴该功法的当前 t 落定，本世内涨幅按此 t 换算（换算在
// content.ts 的 imprintValuesFor），本世中途图鉴 t 变化不追溯改
// 本世待遇；缺省（旧存档只有 relearned 无快照）按 t=100 取值，
// 与 U-086 固定口径（起始占比 10% / +25%）一致。
export interface TechProgressEntry { points: number; mastered: boolean; relearned?: boolean; relearnImprint?: number; prof?: number }
// U-086 知识图鉴条目（跨世）：某门功法是否曾臻至精通（mastered）。
// 学会即收录（条目存在 = 学会过），精通记录供 U-614 轮回结算自选
// 免费带走时读取。图鉴本体在 GameState.knowledgeCodex（键 = 功法 id）。
// U-614：imprint 为精通印记强度 t（0–100，连续值）——只对曾精通
// 条目有意义：轮回结算时本世精通回满 100、未精通按本世最终熟
// 练度衰减（reincarnation.ts 的 settleMasteryImprints），最低 0、
// 永不遗忘。旧存档条目无此字段 = t 100，由 codexImprintOf 收敛。
export interface KnowledgeCodexEntry { mastered: boolean; imprint?: number }
// U-080 情报图鉴条目：与该敌手交手的累计次数 / 胜场 / 最近交手
// 的世数。条目存在 = 已摸清该敌手（作息/弱点文案查 enemy-intel
// .json，不落盘）。
export interface IntelEntry { fought: number; won: number; lastLife: number }
// 第 19 批 U-059 本世任务清单条目：降生时自配置池（legacy-
// paths.json 的 lifeTasks.pool）不放回抽 pickCount 条落定，kind
// 与连环任务目标同枚举（复用 bumpQuests 的动作钩子推进），
// count 为本世已推进数、need 为目标数；轮回结算时按完成条数
// 占比查奖励档。定义快照（label/need）在抽定时抄进条目，配置
// 日后改文案不追改本世清单。
export interface LifeTaskEntry {
  id: string; kind: QuestObjectiveKind; need: number; count: number; label: string;
}

/** 第 43 批：交易挂单（U-291 交易坊 / U-293 摆摊共用一条记账）。 */
export interface TradeListing {
  id: number;
  kind: "hall" | "stall";
  itemKind: string;
  itemId: string;
  name: string;
  price: number;
  listedMonth: number;
  settledMonth: number;
  brkTier?: "low" | "mid" | "high";
}

export interface Character {
  name: string; origin: string; rootId: string; rootName: string; artifactId: string; artifactName: string;
  // U-618 本命法宝分级门槛：法宝属性修正是否已落到四维上。持有法宝
  // 但境界未达配置门槛（artifacts.json 的 minRealm）时为 false——法宝
  // 封存（保留在栏位、加成不生效），境界达到门槛后由 syncArtifactGate
  // 自动解封补上加成。封存与否恒由此字段与境界派生（见 artifactGate），
  // 不另存冗余标记。旧存档缺失时由存档字段注册表按「持有即已生效」
  // 补 true（旧口径下赋予即生效），再由 loadState 的门槛对齐收回。
  artifactBonusApplied: boolean;
  // U-427 本世形态（非人转世一世）：形态定义 id（配置表 forms
  // .json），人形恒为 "human"（不在形态池里）。降生时掷定、只
  // 影响本世：四维/寿元倾斜在降生当刻已落到数值上（见
  // applyBirthForm），本字段供专属事件子池守卫、升境寿元刷新
  // 与角色页标示现查。第一世恒人形；轮回不带走（新世构造点重
  // 掷，默认 "human"）。旧存档缺失时由存档字段注册表补
  // "human"（人形世，与改前逐字一致）。
  formId: string;
  // U-027 本世职业（转世身）：轮回结算选定转世身时落定的职业名
  // （配置表 rebirth-bodies.json），未选转世身（或第一世）为
  // ""。职业附带在降生当刻已落到数值上，本字段只供角色页标示
  // 现查。旧存档缺失时由存档字段注册表补 ""（无职业标示，与
  // 改前逐字一致），轮回不带走（新世构造点按新选定落定）。
  professionName: string;
  // U-004 本世转世特质（配置表 rebirth-traits.json）：第二世起
  // 降生时按档位权重掷定一项——折磨度越高、本世经 applyEffects
  // 入账的修为/灵石奖励加成越高；代价（某一维 −1~−3）在降生当
  // 刻落到数值上（applyRebirthTrait，与 U-427 形态倾斜同口径）。
  // 第一世无转世、恒为 ""（无特质）。旧存档缺失时由存档字段注
  // 册表补 ""（本世无特质，与第一世同口径，不追溯补掷）。
  traitId: string;
  // 第 17 批 U-062 本世金手指（配置表 reincarnation-extras.json
  // 的 goldenFingers）：每世开局（含第一世）按权重掷定一项，
  // 开局加成在降生当刻落到数值上（applyGoldenFingerBirth），
  // rewardPct 经 applyEffects 与转世特质同一条奖励倍率链生效；
  // 本世有效、轮回不带走（新世构造点重掷）。旧存档缺失时由存
  // 档字段注册表补 ""（本世无金手指，不追溯补掷，与第一世上
  // 线前的旧世同口径）。
  goldenFingerId: string;
  // U-011 本世是否已在坊市领取过「图鉴集满」的最强法宝奖励：
  // 每世限领一次（任一图鉴集满即可领、领后本世内不再呈现领
  // 取口）；轮回不带走（降生构造点给 false），旧存档缺失时由
  // 存档字段注册表补 false（本世尚未领过，与新世同口径）。
  codexArtifactClaimed: boolean;
  // U-050 新手期保底已在哪一世用掉（lifeNo；0 = 从未用过）：前
  // ROOKIE_GUARANTEE.maxLifeNo 世内、尚无功法时在有残页掉落的
  // 地点探索必出可用功法残页，每世至多触发一次（见
  // maybeDropTechniquePage）。旧存档缺失时由存档字段注册表补
  // 0（未用过），轮回构造点重置 0。
  rookiePageLife: number;
  // U-056 本世的前世遗憾清单：降生时按上一世的未竟之事生成
  // （第一世为空），本世行止逐项了结，轮回结算时按完成度给
  // 传承点/碎片奖励（核对口径见 LifeRegret）。旧存档缺失时由
  // 存档字段注册表补空数组（无遗憾清单，与新档同口径）。
  lifeRegrets: LifeRegret[];
  // 第 19 批 U-059 本世任务清单（见 LifeTaskEntry）：降生构造点
  // 给空数组、构造尾巴由 rollLifeTasks 掷定；旧存档缺失时由存
  // 档字段注册表补空数组（本世无清单——不追溯补掷，与第一世
  // 上线前的旧世同口径），轮回不带走（新世重新掷定）。
  lifeTasks: LifeTaskEntry[];
  // 第 19 批 U-070 每世修为上限记账：本世经 applyEffects 入账
  // 的正向修为累计（倍率结算后的落袋数）与「已达上限」播报标
  // 记——上限按当前境界查配置表（lifeCultCapFor），达上限后正
  // 向修为不再入账（播报只记一次）。旧存档缺失补 0 / false
  // （自读档起算本世已得，与新档同口径），轮回不带走。
  lifeCultGained: number;
  lifeCultCapLogged: boolean;
  // 第 19 批 U-066 本命法宝吞噬进阶的已落定对齐状态：当前已
  // 落到四维上的进阶加成属于哪件法宝（artifactDevourApplied-
  // For）与档位（artifactDevourTierApplied）——syncArtifactGate
  // 据此增量对齐（换宝/封存/解封/进阶都走同一口）。进阶点数本
  // 体在 GameState.artifactDevour（跨世、按法宝 id 记）。旧存
  // 档缺失补 "" / 0（未落定过进阶加成），轮回构造点同给初值。
  artifactDevourAppliedFor: string;
  artifactDevourTierApplied: number;
  // 第 20 批 U-069/U-120：散功重修双形态与化凡感悟——daoInsight
  // 本世道境感悟（散功/化凡时按散去的境界序号/小阶/功法层数换
  // 算入账，按配置档给本世后续突破减难度；散功不丢、轮回重
  // 置）；daoInsightGranted 本世已发放感悟的水位线（按换算量记
  // 账，同世反复散功只补差额、防刷）；pastInsightCharges U-097
  // 前世感悟剩余次数（上一世记忆保留成功时降生给 1 次，下一次
  // 突破判定减难度、掷骰后消耗）；reincarnationGrass 本世持有
  // 的轮回草株数（坊市高价购入，服用保留境界、仅重算寿元）。
  // 皆本世制：旧存档缺失由存档字段注册表补 0，轮回构造点同给
  // 初值（前世感悟在构造后按记忆判定落定）。
  daoInsight: number;
  daoInsightGranted: number;
  pastInsightCharges: number;
  reincarnationGrass: number;
  // 第 21 批：U-083 本世失物——lostItemId 为降生时掷定的失物
  // 配置 id（第一世为空串：无前世可丢），lostItemFound 为本世
  // 是否已在藏处找回（找回当刻发奖、记身份段，见 maybeFind-
  // LostItem）。U-091 本世劫力——历劫入账、攒满（配置 max-
  // Charge）后本世陨落时保记忆一次（结算判定见 buildReincar-
  // nation），轮回重置。U-089 记忆觉醒——保留下来的上一世记
  // 忆是否已觉醒可查（觉醒年龄见配置 awakenAge；降生 16 岁恒
  // 已过 10 岁门槛、构造点按公式给值，syncMemoryAwakening 在
  // 跨龄时补记觉醒日志）。皆本世制：旧存档缺失由注册表补值，
  // 轮回构造点同给初值。
  lostItemId: string;
  lostItemFound: boolean;
  tribulationPower: number;
  memoryAwakened: boolean;
  // 第 22 批 U-095：转世道书残页落到本世的突破难度直减（降
  // 生时按跨世残页 daoBookPage 落定、整世有效；无残页为 0）。
  // 本世制：旧存档缺失由注册表补 0，轮回构造点给 0 后由落定
  // 段按残页改写。
  daoBookDcDown: number;
  // 第 23 批 U-098：忘情水封印——保留下来的上一世记忆被封
  // 成 total 段，pending 为尚未触景恢复的触发地点 id（按恢
  // 复序消费）；restored 为已恢复段数，restored == total 即
  // 记忆尽复（对象保留、active 派生为否）。无封印（记忆未保
  // 留/全记忆/劫力改判/Q3 只留记忆）时为 null。本世制：旧
  // 存档缺失由注册表补 null，轮回构造点给 null 后由落定段
  // 按结算快照改写。
  wangqing: { total: number; restored: number; pending: string[] } | null;
  // 第 23 批 U-099：陨丹情感封印——降生时按配置概率掷定，
  // 在身时社交全锁、上一世记忆展示按封印处理；解除条件
  // （境界 + 主线碎片，配置 fatePill）达成时由 syncFatePill
  // 落定解除。本世制：旧存档缺失由注册表补 false，构造点
  // 给 false 后由降生掷定改写。
  fatePill: boolean;
  // 第 24 批 U-113：跌落重修开局变体——上一世止步境界达到配
  // 置门槛时，降生按配置概率掷中此变体：fromRealmIdx/from-
  // RealmName 记前世止步境界，本世境界未追回前经主通道入账
  // 的修为按配置恢复加成放大（applyEffects 与修炼动作链），
  // 追回当刻（ascendAfterBreakthrough）清零并留痕。非变体世
  // 为 null。本世制：旧存档缺失由注册表补 null，轮回构造点
  // 给 null 后由落定段按掷定改写，第一世恒 null。
  fallenRebirth: { fromRealmIdx: number; fromRealmName: string } | null;
  // 第 24 批 U-115：境界特性（本世）——realmTraitId 为已选定
  // 的特性 id（配置表 attrition.json 的 realmTraits.pool，存
  // 档只存 id、定义现查）；pendingRealmTraits 为大突破渡劫胜
  // 后待选状态（目标境界 + 已抽定的候选 id），待选期间按待
  // 决口径拦截其他动作（notePendingEventBlock），选定当刻更
  // 替旧特性。皆本世制：旧存档缺失由注册表补 "" / null，轮
  // 回构造点同给初值（新世炼气无特性、直至首次大突破）。
  realmTraitId: string;
  pendingRealmTraits: { targetRealmIdx: number; options: string[] } | null;
  // 第 25 批 U-116：破境丹品质分档计数（本世）——丹药囊 pills.
  // brk 仍是总数本体，本字段按品质分账（low 下品 / mid 中品 /
  // high 上品），恒由 syncBrkTiers 对账：总数与分账之和的差额
  // 归入下品（一切未标品质的入账皆下品口径）、短缺时自下品
  // 起依次扣减。大突破渡劫成功消耗时自最高档起扣（consume-
  // BrkPill），突破修正以「将消耗的那一颗」的品质为准（见
  // breakthroughCheckParams）。旧存档缺失由注册表补全零（读
  // 档对账后既有破境丹全数记下品，与改前行为一致）。
  brkTiers: { low: number; mid: number; high: number };
  // 第 25 批 U-121：根基感悟（本世）——修为尽失（根骨被夺）
  // 后根基与感悟犹在：peakRealmIdx/peakRealmName 记尽失前止
  // 步境界；未追回前重修按配置加速（applyEffects 与修炼动作
  // 链，与跌落重修同层分开记账），追回当刻（ascendAfter-
  // Breakthrough）置 surpassed 并留痕，此后本世突破按配置
  // 额外加成（反而更强）。rootLossWarded = 本世已护骨成功、
  // 窥伺者不再现身。皆本世制：旧存档缺失由注册表补 null /
  // false，轮回构造点同给初值。
  rootInsight: { peakRealmIdx: number; peakRealmName: string; surpassed: boolean } | null;
  rootLossWarded: boolean;
  // 第 25 批 U-117：本世已凭蓝图共鸣遇合的蓝图条目 id（每世
  // 每图至多遇合一次，防同一件宝物反复凭空刷出）；轮回清空。
  blueprintClaimed: string[];
  // 第 26 批 U-125：永久属性池的本世镜像——GameState.permPool
  // 是跨世本体（未分配点数 + 四维已分配），本字段是降生落定
  // 时的快照（加点动作同步两边）：might 力量（斗法检定）/
  // speed 速度（探索检定）/ guard 防御（气血上限，降生与加
  // 点当刻落到 maxHp）/ spirit 灵力（修炼收益 %）。加成经
  // fateCheckBonus 与修炼链读取本镜像，与 U-052 存活折算的
  // 「落定即清池、自动均分」互不相干。旧存档缺失由注册表补
  // 全零（无池可用、与改前逐字一致），轮回构造点给全零后由
  // 降生落定覆写为池快照。
  permAlloc: { might: number; speed: number; guard: number; spirit: number };
  // 第 26 批 U-111：星蕴星座的本世镜像——GameState.starChart
  // 是跨世本体（未点星蕴点 + 节点等级），本字段是降生落定
  // （U-112 折损结算之后）的快照，加点/重洗动作同步两边；
  // 通道加成经 starChartValue 读取本镜像（lifespanYears 通
  // 道为例外：降生落定与加点/重洗/折损当刻直接结算到寿元
  // 上限）。旧存档缺失由注册表补空表，轮回构造点给空表后
  // 由降生落定覆写。
  starNodes: Record<string, number>;
  // 第 26 批 U-111：本世已用过星蕴重洗的世号（0 = 从未）——
  // 重洗每世至多一次，按 lifeNo 判定，轮回天然重置。
  starRespecLife: number;
  // 第 26 批 U-127：道经残卷的本世定向提升——降生落定时由
  // 结算抉择（Reincarnation.daoScrollChoice）落定：target 为
  // 四维键（might/sense/fortune/body，加成已直加四维、本字
  // 段只作标示）或 "herb"（灵植品质提升一档：本世灵田收获
  // 产量与售价按配置加成，结算挂点在灵田收获/售卖）。null
  // = 本世无残卷定向。旧存档缺失由注册表补 null。
  daoBlessing: { target: string; label: string } | null;
  // 第 27 批 U-129：入魔倾向（本世）——开局自带 0（魔化形态
  // 转世的世按配置 formStartTendency 起步），随行为累积（斗
  // 法击杀名册敌手 / 走火被挡下存活 / 血祭坛下注，加分在配
  // 置表 demon 节），达阈值经 syncDemonBranch 摆出魔化分支
  // 待决事件。demonized = 本世已堕入魔道（分支选定或魔化形
  // 态转世）：斗法检定按配置加成（fateCheckBonus 同通道）、
  // 陨落后下一世按 U-128 魔化形态转世。皆本世制：旧存档缺
  // 失由注册表补 0 / false，轮回构造点给初值。
  demonTendency: number;
  demonized: boolean;
  // 第 27 批 U-128：本世转世形态——"" = 凡人如常；
  // "remnant" = 残魂形态（上一世死于走火入魔、魂飞魄散后
  // 凝魂重生：继承再折、神识加成、修炼按配置折损）；
  // "demon" = 魔化形态（上一世入魔而死：继承再折、业力偏
  // 移、倾向起步值、demonized 同步为真）。形态只管本世，由
  // 结算（Reincarnation.soulForm）在降生落定写入；与 U-427
  // 非人形态（formId）是两回事、互不相干。旧存档补 ""。
  soulForm: string;
  // 第 27 批 U-100：息壤持有数（本世）——复活材料，探索际
  // 遇余烬里稀有拾得（概率/上限在配置表 revival 节）；陨落
  // 后、轮回结算生成之前，持有所需份数即可复活本世（修为
  // 打折 + 重塑肉身续寿，见 reviveRemnant）。本世制：不跨
  // 世囤积，轮回构造点给 0。旧存档补 0。
  revivalSoil: number;
  // 第 28 批 U-135/U-141：门下弟子名册（本世）——招募时随机
  // 生成（资质/特长/寿元全随机，U-141），安排修炼方向后随
  // 时间推进涨修为与产出（settleDisciplesMonths，全确定性、
  // 不掷骰不挤种子）；弟子是宗门资产、与主角成长隔离（不
  // 反哺主角判定与继承，产出只走灵石/贡献两条既有通道）。
  // 本世制：轮回构造点给 []，旧存档补 []。
  disciples: DiscipleState[];
  // 第 37 批 U-231：聚灵阵等级（本世，0 = 未布阵）——布阵后
  // 门下弟子月结成长与产出按等级放大（sect-estate.json 的
  // spiritArray）。可选字段：旧存档缺失 = 0，各处按 ?? 0 兜
  // 底，轮回构造点不写（新世从未布阵，与缺失同义）。
  spiritArrayLevel?: number;
  // 第 37 批 U-237：同行者 NPC id（本世，"" / 缺失 = 无同行
  // 者）——同行者须是已结识的友好关系且在当前境界解锁名单
  // 内；境界拉开过大或关系消散时自动离队（syncCompanion）。
  companionNpcId?: string;
  // 第 38 批（皆可选、本世制、旧存档由注册表补缺省，轮回构
  // 造点不写 = 与缺失同义）：pendingFunerals 为 U-254 待送葬
  // 名单（NPC 寿终时快照入册）；sanctuaryUntilMonth 为
  // U-248 祭灵庇护到期累计月份、lastSanctuaryGuideMonth 为
  // 祭灵指点冷却锚点；obsession 为 U-250 复活执念（故人
  // npcId + 名字快照，在执念了结前修炼受罚、入魔倾向已在
  // 立执念时入账）；coparamNpcId 为 U-256 同参绑定的 NPC
  // id、coparamCooldownUntilMonth 为解绑冷却到期月份；
  // cohesion 为 U-255 家族凝聚（0–100）；lastMentorGuideMonth
  // 为 U-247 导师指点冷却锚点；residentTasksDone 为 U-244 常
  // 驻者跑腿差事已办 NPC id 列表（本世每位一次）。
  pendingFunerals?: FuneralPending[];
  sanctuaryUntilMonth?: number;
  lastSanctuaryGuideMonth?: number;
  obsession?: { npcId: string; name: string } | null;
  coparamNpcId?: string;
  coparamCooldownUntilMonth?: number;
  cohesion?: number;
  lastMentorGuideMonth?: number;
  residentTasksDone?: string[];
  // 第 39 批（皆可选、本世制、旧存档由注册表补缺省，轮回构
  // 造点不写 = 与缺失同义）：standingFriendApplied /
  // standingEnemyApplied 为 U-257 好感动态已入账的档位增量
  // （势力档变化时只补差值、不重复叠加）；factionAllies 为
  // U-258 已结盟的阵营 id 列表、factionAidMonths 为各阵营
  // 上次领援手的累计月份（键 = 阵营 id）；reunionScore 为
  // U-260 本世重逢修复/恶化的结算评分账（可为负，轮回结算
  // 时按配置折步数并入评级分）。
  standingFriendApplied?: number;
  standingEnemyApplied?: number;
  factionAllies?: string[];
  factionAidMonths?: Record<string, number>;
  reunionScore?: number;
  // 第 40 批（皆可选、本世制、旧存档由注册表补缺省）：circleFame
  // 为 U-261 道友群声望（接群委托完成涨、逾期/弃单跌，可为负）；
  // circleFeed/circleFeedKey 为当前一期群消息（按配置月数分桶
  // 掷定、桶不变不刷新）与分桶键；circleTask 为已接的群委托
  // （至多一单，含发布者与限期）；tames 为 U-266 灵修递进链
  // 状态（按灵修对象 id 各一条：阶段/情谊/三段任务计数）；
  // sacrificedFor 为 U-267 本世燃命相救/换命的对象 NPC id
  // （结算时写入特殊轮回结算注记，最后一次为准）。
  circleFame?: number;
  circleFeed?: CirclePost[];
  circleFeedKey?: string;
  circleTask?: CircleTaskState | null;
  tames?: TameState[];
  sacrificedFor?: string;
  // 第 41 批（皆可选、本世制、旧存档由注册表补缺省）：产业经
  // 营一簇——farmLevel 灵田经营等级（U-274：产量加成/地块上
  // 限/高阶灵植门槛）；fishPond 灵鱼塘（U-275：尾数与可收月
  // 份）；spiritFish 已收灵鱼尾数；shopLevel/shopStock/
  // shopAnchorMonth 商铺等级、上架库存与月结锚点（U-276）；
  // mineVein 矿脉（U-277：枯竭进度与月结锚点，枯竭即置
  // null）；chainStreaks 产业链连营轮次（U-278：键 = 链 id）；
  // processedGoods 加工成品库存（U-286：键 = 配方 id）；
  // gatherCounts 采集地点衰减计数（U-288：键 = 地点:类别）。
  farmLevel?: number;
  fishPond?: { count: number; readyMonth: number } | null;
  spiritFish?: number;
  shopLevel?: number;
  shopStock?: { herbs: Record<string, number>; pills: { heal: number; cult: number; brk: number } };
  shopAnchorMonth?: number;
  mineVein?: { depletion: number; anchorMonth: number } | null;
  chainStreaks?: Record<string, number>;
  processedGoods?: Record<string, number>;
  gatherCounts?: Record<string, number>;
  // 第 42 批（皆可选、本世制、旧存档由注册表补缺省）：洞府经
  // 营一簇——caveVeinLevel 洞府灵脉层（U-279：0 = 未引灵脉，
  // 在洞府修炼时按层给洞天福地区加成；聚灵阵 caveLevel 三级
  // 既有数值一字不动）；caveSpaceLevel 独立空间等级（U-280：
  // 抬升灵脉可升上限、产材料量与离线修为上限）；caveConvert
  // 转化炉一炉（U-281：投入的特殊资源快照——到期月份/产出
  // 方向/锁定产出量/材料文案，投入时按当刻灵脉层锁定转化
  // 率）；caveProduceAnchorMonth 产材料月结锚点（U-282：锚点
  // 制不漏不重）。
  caveVeinLevel?: number;
  caveSpaceLevel?: number;
  caveConvert?: { readyMonth: number; toKind: "stones" | "cult"; amount: number; itemText: string } | null;
  caveProduceAnchorMonth?: number;
  // 第 43 批（皆可选、本世制、旧存档由注册表补缺省）：交易/
  // 钱庄/赌坊一簇——tradeListings 挂单（U-291 交易坊 hall：至
  // 多 5 件、到期下架、成交扣 8% 手续费；U-293 摆摊 stall：无
  // 上限无手续费无下架期、成交概率低；settledMonth 为月结已结
  // 算到的累计月份，锚点制不漏不重；brkTier 为破境丹挂单时扣
  // 下的品质档，退单/到期时按档归还）；auctionBid 拍卖出价
  // （U-292：period 拍卖期序号 / amount 出价 / frozen 已冻结
  // 灵石 = 出价 + 8% 手续费预冻，落败全额解冻）；bankDemand
  // 钱庄活期余额 + bankDemandCarry 利息零头（U-294：年利率
  // 0.1% 按月积攒、满 1 才入账）；bankFixed 钱庄定期一笔
  // （U-295：amount/startMonth/termYears，单利、提前支取按活
  // 期计息）；bankAnchorMonth 活期利息锚点；gambleSeq 赌坊掷
  // 定计数 + gambleMonthIdx/gambleMonthBet 本月下注额（U-297
  // 单月上限）；gstoneSeq 赌石切源计数（U-298）；haggleSeq
  // 议价计数 + merchantAngryUntilMonth 商人拒交易到的累计月
  // 份（U-299：议价失败惹恼、适配「到次日」为到次月）；
  // barterCounts 跨界交易次数（U-300 好感）+ barterMonthBy
  // 各交易方上次交易的累计月份（每月一易）。
  tradeListings?: TradeListing[];
  tradeListingSeq?: number;
  auctionBid?: { period: number; amount: number; frozen: number } | null;
  bankDemand?: number;
  bankDemandCarry?: number;
  bankFixed?: { amount: number; startMonth: number; termYears: number } | null;
  bankAnchorMonth?: number;
  gambleSeq?: number;
  gambleMonthIdx?: number;
  gambleMonthBet?: number;
  gstoneSeq?: number;
  haggleSeq?: number;
  merchantAngryUntilMonth?: number;
  barterCounts?: Record<string, number>;
  barterMonthBy?: Record<string, number>;
  // 第 44 批（本世）：hallLevel 黑河坊等级（U-301：0 = 未建，
  // 租金与摊位随宗门声望 sectPrestige 浮动、月结入账）+
  // hallAnchorMonth 租金月结锚点；budgetAlloc 宗门月度预算
  // 分配（U-314：cult 修炼 / disciple 培养弟子 / cave 扩建
  // 洞府三向百分比、合计须 100，null = 未设预算）+
  // budgetAnchorMonth 预算月结锚点。旧存档缺失由注册表补
  // 0 / 0 / null / 0，轮回不带走。
  hallLevel?: number;
  hallAnchorMonth?: number;
  budgetAlloc?: { cult: number; disciple: number; cave: number } | null;
  budgetAnchorMonth?: number;
  // 第 45 批（本世）：副货币三件套 + 跌落开局 + 本世成就——
  // luckChi 仙朝气运（U-315：靠行事积累、换功法法宝与国库
  // 资源）+ luckAnchorMonth 气运月积锚点 + tributeMonthIdx /
  // tributeMonthCount 纳贡（灵石换气运）的当月计数；godRank
  // 神位等级（U-316：0 = 未受封）+ incense 香火 + godAnchor-
  // Month 俸禄月结锚点；fame 名望（U-317：靠行为清单获取、
  // 换限定道具）+ fameMonthIdx / fameMonthGain 当月入账计数
  // （月封顶）；fallOpen 跌落开局标记（U-318：上一世高境跌
  // 回凡人、灵石清零从零赚起，fromRealmName 为跌落前境界）；
  // achievementsLit 本世已点亮的成就 id（U-321：点亮当刻成
  // 就点入跨世池 GameState.achievementPoints）。旧存档缺失
  // 由注册表补缺省，轮回不带走（成就点池跨世、在 GameState）。
  luckChi?: number;
  luckAnchorMonth?: number;
  tributeMonthIdx?: number;
  tributeMonthCount?: number;
  godRank?: number;
  incense?: number;
  godAnchorMonth?: number;
  fame?: number;
  fameMonthIdx?: number;
  fameMonthGain?: number;
  fallOpen?: { fromRealmName: string } | null;
  achievementsLit?: string[];
  // 第 46 批（本世）：斗法构筑——dantianTechs 丹田装配的功
  // 法 id（U-339：按境界给格数、功法按品阶占格；未装配时
  // 由主修功法派生单件）；stanceSchool 斗法流派站位（U-334：
  // ""/缺失 = 随丹田自然流派，非空 = 玩家切换到的流派）+
  // stanceSwitchPending 刚切换未战标记（下一场斗法正加成
  // 减半，切换的代价）；towerFloor 通天塔已通关层数（U-332）；
  // pendingAssist 道友助战预约（U-335：邀约成功后落账、下
  // 一场斗法生效并消耗；comboName 等为 U-337 组合技）；
  // activeCardId 当前选定的斗法招式卡（U-336：境界解锁卡
  // 池）；meridianId 正在运行的经脉内功（U-338）+
  // innerInjuryUntil 内伤痊愈的累计月份。旧存档缺失由注
  // 册表补缺省，轮回不带走。
  dantianTechs?: string[];
  stanceSchool?: string;
  stanceSwitchPending?: boolean;
  towerFloor?: number;
  pendingAssist?: { npcId: string; name: string; bonus: number; comboName?: string; comboBonus?: number; comboSkillName?: string; comboStones?: number } | null;
  activeCardId?: string;
  meridianId?: string;
  innerInjuryUntil?: number;
  // 第 47 批（本世）：斗法进阶——dualSkillIds 双流派技能组
  // 合（U-345：剑/道两系技能位内选定）；sixAlloc 六属性配
  // 点（U-346：键 = 属性 id、值 = 点数，合计须等于境界总点
  // 数）；deckMain/deckAux 流派卡组的主流派与辅助派
  // （U-348）；bossReadyAt 各层 Boss 可再挑战的累计月份
  // （U-343：键 = 层级 id）；loadoutRuneId/loadoutShenId
  // 出战搭配的符文与神通（U-350：法宝即当前持有件）+
  // loadoutSwitchPending 刚换搭配未战标记（下一场正加成
  // 减半，换搭配耗一次行动的代价）；spiritArtifactId 器灵
  // 养成所绑的法宝 id + artifactSpirit 是否已唤醒器灵 +
  // artifactSoulLevel 器魂等级（U-351：换法宝不继承、须对
  // 当前法宝重养）。旧存档缺失由注册表补缺省，轮回不带走。
  dualSkillIds?: string[];
  sixAlloc?: Record<string, number>;
  deckMain?: string;
  deckAux?: string;
  bossReadyAt?: Record<string, number>;
  loadoutRuneId?: string;
  loadoutShenId?: string;
  loadoutSwitchPending?: boolean;
  spiritArtifactId?: string;
  artifactSpirit?: boolean;
  artifactSoulLevel?: number;
  // 第 48 批（本世）：斗法宿命——nemesisHate 宿敌仇恨 /
  // nemesisProgress 宿敌主线推进（胜场数）/ nemesisWins /
  // nemesisLosses 宿敌交手记账（U-365：宿敌本人由世号确定
  // 性派生、不另存 id，见 nemesisNpcOf）；fateDone 宿命之战
  // 已了结（U-352）；assemblyCarrier/Core/Mod 词条拼装三槽
  // 部件 id（U-356）；lifeTradeArmed 以命换能已蓄势（U-357：
  // 下一场斗法生效、战后按敌手档位扣寿元）；backlashKind /
  // backlashUntil 胜利反噬状态与到期累计月份（U-368：
  // demon 入魔 / hunted 被追杀）；parleyMarks 威慑余威
  // （U-362：键 = 敌手 id、值 = 余威到期累计月份）；
  // treasureReadyAt 九剑夺宝可再参与的累计月份（U-358）。
  // 旧存档缺失由注册表补缺省，轮回不带走。
  nemesisHate?: number;
  nemesisProgress?: number;
  nemesisWins?: number;
  nemesisLosses?: number;
  fateDone?: boolean;
  assemblyCarrier?: string;
  assemblyCore?: string;
  assemblyMod?: string;
  lifeTradeArmed?: boolean;
  backlashKind?: string;
  backlashUntil?: number;
  parleyMarks?: Record<string, number>;
  treasureReadyAt?: number;
  // 第 49 批（本世）：斗法终局——pyrrhicLoot 惨胜暂存的战
  // 利品（U-369：待玩家抉择领取或放弃换假死，形状固定
  // {stones, cult, enemyName}，null = 无暂存）；feignedUntil /
  // feignedUsed 假死残存到期累计月份与本世已用次数（U-369：
  // 每世上限防无限假死逃债）；swordMeetNextAt / swordMeet-
  // Titles 斗剑大会下届累计月份与本世夺冠数（U-372）。U-370 燃命与 U-373 本命特效
  // 无新字段（燃命走既有寿元/修为/因果/关系字段，特效按法
  // 宝与器魂等级现算）。
  pyrrhicLoot?: { stones: number; cult: number; enemyName: string } | null;
  feignedUntil?: number;
  feignedUsed?: number;
  swordMeetNextAt?: number;
  swordMeetTitles?: number;
  // 第 50 批（本世）：探索前沿——worldRealm 当前身处之界
  // （U-443，空 = 人界）；realmMetMarks 本世已在某界与某
  // NPC 照过面（键 "npcId@realmId"，每组合每世一次）；
  // posture 行事姿态（U-444："low" 低调 / "high" 张扬 /
  // 空 = 未表态）；identityId 本世取代的身份（U-445，降
  // 生落定、含职业 U-446 与悟道路线 U-447）；identityGuard
  // 身份带来的宗门庇护（U-445 杂役身份：寻仇概率减半）；
  // prequelStep / prequelWins / prequelDone 前传推演进度
  // （U-448）；wanderLeft 旅行误入后剩余奇遇数（U-450）；
  // passageNode 正在走的图谱节点（U-452，空 = 未入图）。
  // 本世制：轮回构造点不带、旧存档由注册表补缺省。
  worldRealm?: string;
  realmMetMarks?: string[];
  posture?: string;
  identityId?: string;
  identityGuard?: boolean;
  prequelStep?: number;
  prequelWins?: number;
  prequelDone?: boolean;
  wanderLeft?: number;
  passageNode?: string;
  // 第 51 批（本世）：副职行会——triStrain 三线劳损（U-454：
  // 每次副职实操 +1、封顶，越过门槛后副职收益打折，休整按
  // 月消解）；unlockClaimed 已领取的双向解锁 id（U-455）；
  // postAssign 生产职位指派（U-458：键 = 职位 id、值 = 弟子
  // id 或 "hire" 雇工）与 postAnchorMonth 职位/作坊/契约生
  // 物共用的月结锚点；workshopBuilt / workshopArtisan /
  // workshopResearch 作坊建成/工匠在驻/研究点（U-459）；
  // customPills 自研丹库存（U-463：{name, kind, amount,
  // count}，丹方本体跨世存 state.customRecipes）；schedule-
  // Focus / scheduleYear 本年日程专注（U-465：按自然年记，
  // 年份对不上即视为未排）。本世制：轮回构造点不带、旧存
  // 档由注册表补缺省。
  triStrain?: number;
  unlockClaimed?: string[];
  postAssign?: Record<string, string>;
  postAnchorMonth?: number;
  workshopBuilt?: boolean;
  workshopArtisan?: boolean;
  workshopResearch?: number;
  customPills?: { name: string; kind: string; amount: number; count: number }[];
  scheduleFocus?: string;
  scheduleYear?: number;
  // 第 52 批（本世）：副职精进——miscUses 八门杂学各自的修习
  // 次数（U-466：垂钓/采药/采矿/酿造/炼器/炼丹/符箓/阵法，
  // 等级由次数查配置表派生）；miscStock 杂学库存（灵酒/阵旗，
  // 键 = 库存 id）；skillUses 十项技能各自的练习次数（U-473：
  // 等级由累计次数查三角表派生、上限 100 级）；grotto 随身洞
  // 天（U-468：{level 等级, qi 灵气, anchorMonth 灵气月积锚
  // 点}，null = 尚未获得）；craftDeck 已选的副职战斗牌 id
  // （U-474：辅助牌，占比红线在动作层与配置自检双锁）；
  // manualSession 手动炼制进行中的会话（U-475：{kind 丹种,
  // step 已走步数, passes 已过步数}，null = 未开炉）与
  // manualAttempts 本世手动炼制步数累计（只读快照种子取号
  // 用）；talismanStock 符箓库存（U-479：键 = 符箓 id）与
  // talismanArm 已贴身备战的符箓 id（斗法结算时消耗）；
  // recipeMastery 丹方钻研熟练度（U-480：键 = heal/cult 丹
  // 方）；refineTier / refineFor 本命法宝炼灵档位与所炼法宝
  // id（U-480：换宝即失效）；pillRefine 自研丹炼灵档位
  // （U-480：键 = 自研丹名）。本世制：轮回构造点不带、旧存
  // 档由注册表补缺省。
  miscUses?: Record<string, number>;
  miscStock?: Record<string, number>;
  skillUses?: Record<string, number>;
  grotto?: { level: number; qi: number; anchorMonth: number } | null;
  craftDeck?: string[];
  manualSession?: { kind: string; step: number; passes: number } | null;
  manualAttempts?: number;
  talismanStock?: Record<string, number>;
  talismanArm?: string[];
  recipeMastery?: Record<string, number>;
  refineTier?: number;
  refineFor?: string;
  pillRefine?: Record<string, number>;
  // 第 53 批（本世）：副职纵深——divCount / divWardUntil /
  // divLastReveal 卜卦推演（U-487：推演次数为快照种子盐、
  // 避劫符到期累计月份、最近一次推演揭示文本）；medicUn-
  // locked / medicFeuds / medicTreats 医术（U-489：已解锁隐
  // 藏委托与身世线的 NPC id、因误诊结仇待和解的 NPC id、
  // 救治次数为种子盐）；cycleRuns / cycleEarned 散修谋生
  // 闭环（U-492：键 = 路线 id 的谋生轮次、闭环累计净入灵
  // 石）；openerMode / manageYears / manageStones 先经营开
  // 局（U-493：开局节奏 "" 未定 / "manage" 先经营 /
  // "direct" 直入仙途、已经营年数、累计投入灵石）；main-
  // Craft / mainCrowned 每世主修（U-494：本世主修副职
  // kind、"" = 未定，本世终点是否已达成）；peddleRuns 行
  // 商易物轮次（U-496，人脉轮转与种子盐）；depthPills 深
  // 度炼丹库存（U-498：{name, kind, amount 单枚丹效（已按
  // 品质折算）, qualityIdx 品质档, count 枚数}）；mixAt-
  // tempts 自由配药次数（U-498 快照种子盐）。本世制：轮回
  // 构造点不带、旧存档由注册表补缺省。
  divCount?: number;
  divWardUntil?: number;
  divLastReveal?: string;
  medicUnlocked?: string[];
  medicFeuds?: string[];
  medicTreats?: number;
  cycleRuns?: Record<string, number>;
  cycleEarned?: number;
  openerMode?: string;
  manageYears?: number;
  manageStones?: number;
  mainCraft?: string;
  mainCrowned?: boolean;
  peddleRuns?: number;
  depthPills?: { name: string; kind: string; amount: number; qualityIdx: number; count: number }[];
  mixAttempts?: number;
  // 第 54 批（本世）：主线纵深——finaleRoute 终局路线抉择
  // （U-508："" 未定 / 路线 id，渡劫前选定、本世制）；foe-
  // Clues 本世已取得纠葛线索的敌手 id（U-509：击败/放过各
  // 一次）。本世制：轮回构造点不带、旧存档由注册表补缺省。
  finaleRoute?: string;
  foeClues?: string[];
  // 第 55 批（本世）：主线续章——guardTargetId 本世守护目标
  // （U-511：降生当刻按世号轮定）、guardStatus 守护结算
  // （"" 未决 / kept 守住 / lost 失守）、guardBroken 线索断
  // 档开关（失守置真：本世寻访/纠葛线索不再入账、下一世
  // 重查）；storyChoices 本世主线抉择（U-516：「点id:选
  // 项id」数组、每点一次）；repairSteps 丹田修复链已完成
  // 步数（U-519：仅无灵根开局适用）。本世制：轮回构造点
  // 不带、旧存档由注册表补缺省。
  guardTargetId?: string;
  guardStatus?: string;
  guardBroken?: boolean;
  storyChoices?: string[];
  repairSteps?: number;
  // 第 56 批（本世）：主线收官——doomNodeId 本世必死节点
  // （U-536：降生当刻按世号轮定）、doomBroken 破局标记（境
  // 界/灵石型在 checkDeath 派生锁存、敌手型在斗法胜场锁
  // 存）；grandRoute 终局双路线（U-537："" 未定 / sage /
  // myth，本世落定不改）；identityBonus 隐藏身份加成当前
  // 档值（U-539：按跨世碎片数在 grantVerifiedShards 与降
  // 生当刻同步，走 fateCheckBonus 既有判定通道）。本世
  // 制：轮回构造点不带、旧存档由注册表补缺省。
  doomNodeId?: string;
  doomBroken?: boolean;
  grandRoute?: string;
  identityBonus?: number;
  // 第 57 批（本世）：宗门去留——sectFrozenTechs 叛出/被逐
  // 后被冻结的本门功法 id（U-164：已学保留、不可再进阶，
  // 重新拜入本门后解冻）；customArt 自创绝技（U-148：汇集
  // 两门以上绝学合成、单独修炼攒点、精通升档）；undercover
  // 卧底状态（U-181：目标宗门与已积功名，卧底期间原宗门
  // 差事/晋升/月俸不可接）；aliasIdentity 化名第二身份
  // （U-182：声望 rep、是否正以化名行事 active、是否已败
  // 露 exposed——败露本世作废）。本世制：轮回构造点不带、
  // 旧存档由注册表补缺省。
  sectFrozenTechs?: string[];
  customArt?: CustomArtState | null;
  undercover?: UndercoverState | null;
  aliasIdentity?: AliasState | null;
  // 第 58 批（本世，可选）：bloodlineGeneration 为本世在血
  // 脉谱系中的代数（血脉投胎降生时落定、随机出身缺失 =
  // 不在谱中）；inheritMode 为本世降生方式标记（"" / 缺失
  // = 随机出身；"bloodline" 血脉投胎 / "sect" 宗门成员继
  // 承 / "estate" 弟子继承家业）。旧存档由注册表补缺省。
  bloodlineGeneration?: number;
  inheritMode?: string;
  // 第 59 批（本世，可选）：U-601 deviationInjuryUntil 为轻
  // 度走火入魔（或定魂符救回）后的疗伤期截止累计月份——
  // totalMonths 未到此值即「带伤」：不可修炼/突破，休整一
  // 次即闭关疗伤痊愈（清除本字段）；缺失/0 = 无伤。U-602
  // soulTalismans 为随身定魂符张数（坊市购入、重度走火入
  // 魔时自动消耗一张抢救）。本世制：轮回构造点不带、旧存
  // 档由注册表补缺省。
  deviationInjuryUntil?: number;
  soulTalismans?: number;
  // 第 28 批 U-136：宗门宝地等级（本世，键 = 宝地 id）与在
  // 建工程（至多一处，readyTotalMonths 为竣工累计月份）。
  // 宝地修炼加成入 U-133 洞天福地区结算。本世制：轮回构造
  // 点给 {} / null，旧存档补 {} / null。
  treasures: Record<string, number>;
  treasureBuild: { id: string; readyTotalMonths: number } | null;
  // 第 29 批 U-142：六人宗门小队（本世）——squad 为编入小队
  // 的弟子 id（≤ 配置上限 6）；discipleInjuries 为弟子伤势
  // （键 = 弟子 id、值 = 伤愈的累计月份，斗法败北后随队弟子
  // 挂伤、伤愈前不计小队加成也不参与月结成长）。本世制：
  // 轮回构造点给 [] / {}，旧存档补 [] / {}。
  squad: string[];
  discipleInjuries: Record<string, number>;
  // 第 29 批 U-144：专属驻地（本世，建在听涛洞府）——
  // grounds 为已建成建筑（键 = 建筑 id、值 = 1），
  // groundsBuild 为在建工程（至多一处），groundsPrisoners
  // 为牢房关押中的结仇敌手 id（关押期间结仇难度加成失
  // 效），tavernIntel 为酒馆情报攒的月份。本世制：轮回构
  // 造点给缺省，旧存档补缺省。
  grounds: Record<string, number>;
  groundsBuild: { id: string; readyTotalMonths: number } | null;
  groundsPrisoners: string[];
  tavernIntel: number;
  // 第 29 批：宗门会事记账（本世，见 SectEventsState）。
  sectEvents: SectEventsState;
  // 第 30 批 U-159：入宗所选流派 id（剑/魔/体/法，本世锁
  // 定、改换须走 U-147 叛出——未实现前不可改）；未选为 ""。
  sectSchoolId: string;
  // 第 31 批 U-161：开局宗门志向 id（降生时由降生抽选落
  // 定，本世锁定；"" 为未立志向）。志向映射的流派即本世
  // 的流派打法：未入宗选流派前，判定加成与功法池锁定按
  // 志向流派结算（aspirationSchoolDefOf）；入宗后选流派只
  // 能选志向所定的那一派。未立志向时全部派生值逐字不变。
  birthSectId: string;
  // 第 28 批 U-140：自建门派（本世）——筑基后耗灵石立派，
  // 每月维护费（欠费 arrears 时弟子停长），攻伐天下按冷却
  // 掷定。本世制：轮回构造点给 null，旧存档补 null。
  ownSect: OwnSectState | null;
  // 第 32 批：U-180 师门人情（本世，键 = 弟子 id、值 = 人
  // 情值；只记还在名册上的同门，援手判定读最高值）；
  // U-186 任职岗位 id（"" = 未任职）；U-171 重建破败宗门
  // （未接手为 null）；U-172 仙府与造物设施等级（键 = 设
  // 施 id）与在建工程（至多一处）；U-183 部落覆灭复仇目
  // 标（未抽中为 null）。皆本世制：轮回构造点给缺省，旧
  // 存档由存档字段注册表补缺省。
  discipleFavors: Record<string, number>;
  craftPostId: string;
  ruinedSect: RuinedSectState | null;
  facilities: Record<string, number>;
  facilityBuild: { id: string; readyTotalMonths: number } | null;
  tribeFall: TribeFallState | null;
  // 第 33 批 U-193：没落传承开局的线索进度（本世；未抽中
  // 为 null）。轮回构造点给 null 后由降生落定段掷定，旧存
  // 档由存档字段注册表补 null。
  declinedHeritage: DeclinedHeritageState | null;
  // 第 34 批：U-199 宗门多条成长线等级（本世，轮回构造点
  // 给全零，旧存档由存档字段注册表补全零）；U-206 亲传徒
  // 弟（本世，未收徒为 null，轮回构造点给 null，旧存档补
  // null）。
  sectLines: SectGrowthLinesState;
  apprentice: ApprenticeState | null;
  // 第 62 批宗门天下簇（皆本世制，轮回构造点给缺省，旧存档
  // 由存档字段注册表补缺省）：U-137 分堂清单 / U-138 粮仓与
  // 堂主 / U-167·U-166·U-189 势力网与站队 / U-190 四方声望
  // （键 = power id）/ U-149 自创功法与镇派功法 id / U-139
  // 开宗令持有数 / U-143 基地本世账。
  sectBranches: SectBranchState[];
  sectGranary: SectGranaryState;
  sectNetwork: SectNetworkState;
  powerReps: Record<string, number>;
  createdTechs: CreatedTechState[];
  sectSignature: string;
  foundingToken: number;
  homesteadLife: HomesteadLifeState;
  // 第 63 批宗门扩张簇（本世制，见 SectExpansionState）：
  // U-191 教派与法宝 / U-201 占岛 / U-202 道场本世账 /
  // U-203 仙朝 / U-204 天庭官职。轮回构造点给缺省，旧存
  // 档由存档字段注册表补缺省。
  sectExp: SectExpansionState;
  // 第 64 批 U-312：本世路线（""=未选 / trade 商道 /
  // seclusion 闭关 / chivalry 行侠）——商道给交易类收益
  // 加成、修炼收益不变；一世一选、落定不改，轮回构造点
  // 不带此字段（新世重选）。可选字段、旧存档缺省未选。
  lifePath?: string;
  // 第 65 批江湖外篇（本世制、可选字段，旧存档缺省 = 从
  // 未参与，与未上线前逐字一致；轮回构造点不带这些字段、
  // 新世重起）：U-331 门派比拼冷却锚点 clashNextAt（累计
  // 月份）；U-342 百人大战冷却锚点 grandWarNextAt；U-361
  // 妖兽开局种族 id raceId（"" / 缺省 = 人族，降生当刻掷
  // 定、倾斜已落到四维与寿元上，本字段供斗法修正与境界
  // 对照名现查）；U-363 资源点归属账 resourcePoints（键
  // = 资源点 id、值 = {held 是否归本宗门, wins 累计胜场,
  // anchorMonth 周期锚点}）；U-371 异世界规则 worldRu-
  // leId + worldRuleUntil（累计月份到期自回）；U-385 探
  // 索反哺 exploreTithePct（0/50/100）与势力资源池 fac-
  // tionPool；U-404 探索登云塔层数 exploreTowerFloor。
  clashNextAt?: number;
  grandWarNextAt?: number;
  raceId?: string;
  resourcePoints?: Record<string, { held: boolean; wins: number; anchorMonth: number }>;
  worldRuleId?: string;
  worldRuleUntil?: number;
  exploreTithePct?: number;
  factionPool?: number;
  exploreTowerFloor?: number;
  // 第 68 批 U-028：本世天道规则修饰器 id（\"\" / 缺省
  // = 无修饰器）——上一世止步境界达化神门槛时，降生当
  // 刻以只读快照种子掷定、整世有效；修正走斗法判定 /
  // 修炼收益 / 探索灵石三条既有通道、逐处明示。
  tiandaoModifierId?: string;
  // 第 66 批纵深（本世制、可选字段，旧存档缺省 = 从未
  // 参与；轮回构造点不带这些字段、新世重起）：U-405 轮
  // 回之境本程账 flipRun（null = 不在境中）与入境冷却锚
  // 点 flipNextAt、体力 flipStamina + 恢复锚点 flipSta-
  // minaAnchor（累计月份）；U-406 时光秘境本世账 time-
  // Gate；U-456 副职独立路线 craftRouteId（"" / 缺省 =
  // 未选）与终点达成 craftRouteDone；U-469 擅长路径
  // growthPathId、路径经验账 pathXp（键 = 路线 id）、路
  // 径里程碑已领等级 pathMilestones（键 = 路线 id、值 =
  // 已领至等级）；U-479 制符累计张数 talismanMade（符道
  // 路线进度源）；U-497 双轨轨道 trackMode（body 体修 /
  // soul 法修 / dual 双修）与本境双轨进度 trackBody /
  // trackSoul（升境归零）。
  flipRun?: FlipRunState | null;
  flipNextAt?: number;
  flipStamina?: number;
  flipStaminaAnchor?: number;
  timeGate?: TimeGateState;
  craftRouteId?: string;
  craftRouteDone?: boolean;
  growthPathId?: string;
  pathXp?: Record<string, number>;
  pathMilestones?: Record<string, number>;
  talismanMade?: number;
  trackMode?: string;
  trackBody?: number;
  trackSoul?: number;
  // 第 67 批回合制斗法（本世制、可选字段，旧存档缺省 =
  // 未参与；轮回构造点不带这些字段、新世重起）：U-341
  // 战术 fightTacticId（turn-combat.json 战术 id，缺省 =
  // 五行轮转 cycle）；U-329/U-616 最近一场回合制斗法的
  // 完整战报 lastBattle（逐回合五行/对抗/伤害/势池，
  // null = 本世还没打过回合制斗法）。
  fightTacticId?: string;
  lastBattle?: TurnBattleRecord | null;
  lifeNo: number; realmIdx: number; stageIdx: number; cultivation: number; totalCultivation: number;
  hp: number; maxHp: number; mp: number; maxMp: number; stones: number; karma: number;
  age: number; lifespan: number; locationId: string;
  // U-608 细时钟：本世累计月份（自降生起算，降生 = 16 岁 × 12 =
  // 192）——每次行动按配置表 time-costs.json 推进（advanceMonths），
  // age 恒由它推导（floor(totalMonths / 12)，满 12 个月进 1 岁）。
  // 旧存档缺失时由存档字段注册表按 age × 12 迁移补值。U-609 起
  // 寿元结算也按它走：寿元上限换算成月（lifespan × monthsPerYear，
  // 见 lifespanMonthsOf），checkDeath 按累计月份判定寿终。
  totalMonths: number;
  // U-409 年度行动点：actionPoints 为当前年份的剩余点数（年度
  // 上限与各类耗点在配置表 action-points.json），actionYear 为
  // 当前年份序号（自降生起算、降生为第 1 年，由累计月份推导，
  // 见 content.ts 的 actionYearFor）。扣点在各动作开始时经
  // spendActionPoints 统一走；跨入新的一年由 advanceMonths 的
  // 年份挂点 settleActionPointYear 回满（余点不结转）；轮回开
  // 新世由构造点给满池 + 第 1 年。旧存档缺失时由存档字段注册
  // 表补值：余量按满池、年份按累计月份推导。
  actionPoints: number;
  actionYear: number;
  // U-410 年度事件推演：annualEventYear 为已记账（已排队或已呈
  // 现）年度事件的最近年份序号——跨年结算据此保证每年恰触发
  // 一次、同年不叠加；annualEventQueued 为待排队标志：跨年只记
  // 账排队，呈现统一由 saveState 的落盘挂点在动作收尾时补上
  //（动作自带的待决事件/路线先行，年度事件随后脚跟呈现，不丢
  // 失、不覆盖）。旧存档缺失时由存档字段注册表补值：年份按累
  // 计月份推导为当前年（不补触发过去年份，下一个跨年才开始）、
  // 排队补 false；轮回开新世由构造点给第 1 年 + false，按新世
  // 年份重新计。
  annualEventYear: number;
  annualEventQueued: boolean;
  might: number; sense: number; fortune: number; body: number;
  sealedMemory: boolean; memoryTier: number; dead: boolean; deathCause: string | null;
  pendingEvent: PendingEvent | null; lastRoll: LastRoll | null;
  // U-381 分叉路线进行状态：非 null 表示正走在一程路线里、当前层三
  // 个节点待选（或由节点触发的待决事件正在结算）。旧存档缺失时由
  // 存档字段注册表补 null（无进行中路线），降生时恒为 null。
  route: RouteState | null;
  // U-412 翻格棋盘进行状态（本世）：非 null 表示有一局未收的棋盘
  //（3×3 九格、类型与已翻状态，见 GridBoardState）。旧存档缺失
  // 时由存档字段注册表补 null（无进行中棋盘），降生时恒为 null，
  // 轮回不带走。
  gridBoard: GridBoardState | null;
  // U-415 渡劫仪式进行状态（本世）：非 null 表示正处渡劫三段之
  // 中（见 TribulationState）。旧存档缺失时由存档字段注册表补
  // null（无进行中渡劫），降生时恒为 null，轮回不带走。
  tribulation: TribulationState | null;
  // U-419 仙命（本世）：已选定的仙命与渡劫胜后的待选三选一（见
  // ImmortalFateState / PendingImmortalFateState）。旧存档缺失
  // 时由存档字段注册表补 null（无仙命、不追溯补发），降生时
  // 恒为 null，轮回不带走。
  immortalFate: ImmortalFateState | null;
  pendingImmortalFate: PendingImmortalFateState | null;
  // U-416 灵力紊乱 debuff 到期月份（本世）：灵力暴走结算后置为
  // 「当时累计月份 + 配置 disorderMonths」，紊乱生效期间修炼
  // 收益按配置打折；0 = 无紊乱。共鸣 / 失衡状态本身实时计算
  // （resonanceStateOf）、不落盘，唯此到期月份需落盘——跨月推
  // 进时由 settleResonanceDisorder 在到期那一刻记消散日志并清
  // 零。旧存档缺失时由存档字段注册表补 0（无紊乱），降生时恒
  // 为 0，轮回不带走。
  resonanceDisorderUntil: number;
  talentIds: string[]; techniqueId: string | null;
  legacyPoints: number; jadeLayers: number;
  weekKey: string; groupCounts: Record<string, number>;
  // U-386：本周（与 groupCounts 同一 weekKey 周期）在各地点的
  // 探索次数（键 = 地点 id）——本土地点探索际遇收益的四档衰
  // 减按此计数查表（yield-decay.json）；周更时与 groupCounts
  // 一并清零。旧存档缺失时由注册表补 {}。
  exploreCounts: Record<string, number>;
  caveClaimedLife: number;
  destinyId: string; sectRankId: string; sectContrib: number;
  // U-174/U-185：拜入宗门当刻的本世累计月份（熬资历计年用）；
  // 未入门为 0。旧存档缺失时由注册表按当前 totalMonths 补值
  // （入门时点无从追溯，自读档起算，与新档同口径）。
  sectJoinedTotalMonths: number;
  // U-170：本世已听过的 gossip 时效台词 id（与 NPC 互动后标记，
  // 同一世内同一条不再重复呈现）；降生时为空，轮回不带走。
  // 旧存档缺失时由注册表补 []。
  gossipSeen: string[];
  breakFails: number; recentEvents: string[]; quickPlan: { kind: string; count: number }[];
  // U-576 事件牌堆：本世剩余事件牌序（事件 id，牌堆顶 = index 0）。
  // 每世开局洗一副全事件牌堆，探索从堆顶往下找本地点可用的牌抽走，
  // 本世内抽过的事件不再出现；只有整副牌堆的可玩牌全部抽完时才整副
  // 重洗，本地点牌先抽完时只在本地点已抽牌里重洗子牌堆、不动主牌堆
  // （见 drawEventFromDeck）。旧存档缺省 []，首次探索时初始化。
  eventDeck: string[];
  // U-395 新增事件分批投放：本世牌堆的投放版本——降生时把当时的
  // 最新投放版本（配置表 event-releases.json 的最高批次）落定于
  // 此，本世建堆与抽牌只收投放版本不高于此值的事件；当世牌堆不
  // 随后来新批次变化，轮回开新世时推进到最新版本，旧存档无需重
  // 开即可在新世遇见新增事件。旧存档缺失时由存档字段注册表补 1
  // （首发批：其当世牌堆本就是在只有首发事件时建的）。
  deckVersion: number;
  // U-388 委托板状态（本世）：板上张贴的委托 id、已接委托与进度、
  // 本世已完成数。旧存档缺失时由存档字段注册表补空状态，降生时恒
  // 为空状态（板面在读档/降生后由 ensureCommissionBoard 补齐）。
  commissions: CommissionState;
  // U-407 连环任务状态（本世）：进行中任务（当前阶段/阶段内计数/
  // 分支选择/是否待抉择/是否走完待结算）、本世已完成任务 id 与数。
  // 旧存档缺失时由存档字段注册表补空状态，降生时恒为空状态；可接
  // 列表由定义与本状态派生（见 questAvailable），不另存板面。
  quests: QuestState;
  // U-408 单轮目标状态（本世）：当前目标 id（未选为 ""）、当前进
  // 度、候选 id 列表、本世已完成数。旧存档缺失时由存档字段注册表
  // 补空状态，降生时恒为空状态；候选在读档后由 ensureRoundGoal-
  // Candidates 补齐（无当前目标时）。
  roundGoal: RoundGoalState;
  // U-389 限时帖状态（本世）：板上挂帖（id + 挂帖时天序）、已接限
  // 时帖（进度 / 是否达成 / 截止天序）、本世办妥 / 失败 / 过期数。
  // 旧存档缺失时由存档字段注册表补空状态，降生时恒为空状态（板面
  // 在读档/降生后由 ensureTimedBoard 补齐、到期由 settleTimedEvents
  // 在读档时结算）。
  timedEvents: TimedEventState;
  // U-390 日常委托事件池状态（本世）：本批刷新时的累计月份
  // batchMonth（U-611，旧存档的 dayAge 由 migrateDailyClock 对齐）、
  // 本批待办委托 id、本批已办妥 id、本世已办妥数。旧存档缺失时由
  // 存档字段注册表补空状态（batchMonth=-1），降生时恒为空状态；
  // 本批内容在读档/降生后由 ensureDailyBoard 按累计月份刷新补齐。
  dailyCommissions: DailyState;
  // U-391 地点签到状态（本世）：已签到的签到点 id 列表与本世已签
  // 到数。旧存档缺失时由存档字段注册表补空状态，降生时恒为空状态；
  // 触发在旅行抵达结算尾巴与读档时（settleSignInHere）。
  signIns: SignInState;
  // U-482 副职熟练度：四门副职各自的使用次数（键 = alchemy/forge/
  // farm/fish，缺键 = 0 次）——本世内累计（与灵田/丹药囊等本世状态
  // 同口径，轮回不带走；U-619 炼制门槛读的「炼器等级」即由 forge
  // 的次数经配置表派生）。熟练度与等级都是派生量（配置表
  // craft-skills.json），不另存。旧存档缺失时由存档字段注册表补 {}
  // （四门皆 0 次、熟练度 0，与计划口径「旧存档默认 0」一致）。
  craftUses: Record<string, number>;
  // U-612 功法熟练度层（Q38）；U-626 改层数口径：每门已学功法的
  // 总点数与精通标记，键 = 功法 id、值 = { points 总点数, mas-
  // tered 是否已精通 }（缺键 = 该功法 0 点、未精通）。数值口径
  // （总层数在 techniques.json 逐门声明、每层点数/斗法·修炼·练
  // 习三路涨幅/精通加成档步长在 technique-mastery.json），结算
  // 走 gainTechniqueProficiency。本世内累计（与副职熟练度
  // craftUses 同口径，轮回不带走：降生构造点给 {}；跨世的知识
  // 继承走 U-086 知识图鉴 knowledgeCodex——重学时的起始点数在
  // 本字段落定并打 relearned 标记）。旧存档缺失时由存档字段注
  // 册表补 {}（全部功法默认 0/未精通）；旧存档的 prof 由读档迁
  // 移按比例换算为 points（migrateTechProgressLayers）。
  techProgress: Record<string, TechProgressEntry>;
  // U-464 锻造矿石：七阶矿石的本世持有数（键 = 配置表 forge.json
  // 的矿石 id，缺键 = 0 块）——锻造法宝的耗材，来源只有坊市购买
  // 与探索拾得两条（配置表定价/掉率，不凭空发放）。与丹药囊同口
  // 径：本世持有、轮回不带走。旧存档缺失时由存档字段注册表补 {}
  // （一无所有，与「不凭空发」一致）。
  ores: Record<string, number>;
  // U-399 隐藏要素埋点剩余（本世）：键 = 地点 id、值为本世该地点尚
  // 可被发现的隐藏要素数——每世初始值 = 配置表 explore-tuning.json
  // 的 hiddenSlots，路线「事件」节点触发隐藏发现时扣减 1（见
  // maybeHiddenDiscovery）。本世制（与签到/矿石同口径，轮回不带
  // 走：降生构造点给配置默认值整表）；旧存档缺失时由存档字段注
  // 册表按配置默认值整表补值（本世尚未发现过任何隐藏要素，与新
  // 世同口径）。
  hiddenSlots: Record<string, number>;
  // U-401 秘境固定掉落槽（本世）：键 = 秘境地点 id、值为该秘境三
  // 类槽的本世状态（丹药/典籍是否已领、Boss 前置是否已触发、Boss
  // 是否已击败）——每世各一份、领完/打赢即空，轮回重置（降生构造
  // 点给全未领初始态）；旧存档缺失时由存档字段注册表按全未领补值
  // （与新世同口径）。定义与概率在配置表 secret-realms.json。
  secretRealms: Record<string, SecretRealmLifeState>;
  // U-425 遗府探秘状态（本世）：键 = 遗府地点 id、值为该遗府本
  // 世是否已探与探得结果（见 RelicSiteLifeState）——每处每世限
  // 探一次（探秘判定掷出即计次、成败均算），探后本世不再呈
  // 现；轮回重置（降生构造点给全未探初始态）；旧存档缺失时由
  // 存档字段注册表按全未探补值（与新世同口径）。定义与数值在
  // 配置表 relic-sites.json。
  relicSites: Record<string, RelicSiteLifeState>;
  // U-418 探索纵深（本世）：exploreDepth 为在 exploreDepthLoc 连
  // 续探索的步数——每次地点探索（act explore）+1，换地点（travel
  // 成功启程）即清零并改记新地点、轮回开新世归零；分档与挂钩倍
  // 率全在配置表 explore-depth.json（浅层 1–2 步 / 中层 3–5 步 /
  // 深层 6 步起），档位由步数派生（exploreDepthTierOf）不另存。
  // 旧存档缺失时由存档字段注册表补 0 / ""（尚未深入，与新世同口
  // 径），降生构造点给 0 / ""。
  exploreDepth: number;
  exploreDepthLoc: string;
  // U-421 高风险探索节点本世呈现计数：节点每呈现一次（无论押注
  // 与否、离开也算）+1，达到配置表 gamble-nodes.json 的
  // maxPerLife 后本世不再触发（防刷闸门）；轮回开新世归零，旧
  // 存档缺失时由存档字段注册表补 0（尚未遇过，与新世同口径），
  // 降生构造点给 0。
  gambleCount: number;
  // U-426 前人洞府奇遇本世得因果计数：奇遇判定成功、因果记入
  // 清单时 +1（呈现与失败都不计数），达到配置表 cave-encoun-
  // ters.json 的 maxKarmaPerLife 后本世不再呈现（防刷闸门）；
  // 轮回开新世归零，旧存档缺失时由存档字段注册表补 0（尚未
  // 结过，与新世同口径），降生构造点给 0。因果条目本身存跨
  // 世清单 karmaLedger、轮回不清零。
  caveKarmaCount: number;
  // U-428 险地传承争夺本世状态："" = 本世尚未应战（争夺仍可呈
  // 现）/ "contested" = 已应战、胜负待夺（胜后抉择未选定时）
  // / "won" = 已夺得传承（二选一已落定）/ "lost" = 争夺败北、
  // 传承被对方夺走。应战即置 contested（呈现与退避不置）——
  // 这是「每世只出现一次」的计数口径：置位后本世不再呈现，
  // 轮回重置（降生构造点给 ""）；旧存档缺失时由存档字段注册
  // 表补 ""（本世尚未应战，与新世同口径）。
  heritageState: string;
  // U-429 奇物改命（本世）：已融入的奇物 id（配置表 wonders.
  // json 的 items id）——"" = 本世尚未融入（奇物现世仍可呈
  // 现）；非空 = 已融入该件奇物：本世修炼收益按配置 +10%
  // （wonderCultivatePct，修炼结算链上与仙命分开记账叠乘）、
  // 角色页常驻体质标示（wonderDefOf 整形下发），且本世不再
  // 呈现奇物现世（每世限融一件、融入后不可取出——无任何清
  // 除本字段的入口）。轮回不带走（降生构造点给 ""），旧存
  // 档缺失时由存档字段注册表补 ""（尚未融入，与新世同口
  // 径）。
  wonderId: string;
  // U-442 观摩灵宝（本世）：本世已观摩过的灵宝 id 清单（配
  // 置表 spirit-treasures.json 的 items id）——观摩判定掷出
  // 即追加（成败均算，失败也用掉当世这一次），清单内的灵
  // 宝本世不再呈现；四件全入清单后灵宝现世本世不再来。观
  // 摩只是顿悟：不获得灵宝本体、不新增法宝，本清单只记
  // 「观摩过哪件」。轮回不带走（降生构造点给空表），旧存
  // 档缺失时由存档字段注册表补空表（本世尚未观摩，与新世
  // 同口径）。
  spiritViewed: string[];
  // U-439 本世时代（时代事件）：降生时整世掷定的时代 id
  //（配置表 era-events.json 的 eras id）——"" = 平世（没
  // 掷中时代事件，本世无任何时代效果）/ "tide" = 灵气潮
  // 汐 / "ruins" = 遗迹开启。整世有效：倍率与档位挂钩只
  // 读本字段（eraKindOf），清单外不乘（清单见 content.ts
  // 的 EraEventsDef 注释）；轮回不带走（降生构造点重新掷
  // 定，rollEraForLife）；旧存档缺失时由存档字段注册表补
  // ""——正在进行中的一世不追溯补掷、按平世处理，下一世
  // 降生起正常掷（用户定夺口径）。
  eraId: string;
  // U-430 猎杀夺宝（本世）：已学宝术的遗种 id 列表（配置表
  // hunt-beasts.json 的 species id）——猎杀某遗种获胜且该种
  // 尚未在表内时学会其宝术并追加（同种只学一次，此后在表
  // 内、再猎同种只得宝骨）；宝术的被动加成由本表派生（见
  // huntArtValue：斗法判定/修炼收益/休整回复三条既有修正通
  // 道，与仙命分开记账），角色页常驻展示；宝骨本身走既有
  // 材料通道（ores 计数、键 = 该种 boneId），不在此另存。
  // 轮回不带走（降生构造点给空表），旧存档缺失时由存档字
  // 段注册表补空表（本世尚未学过，与新世同口径）。
  huntArts: string[];
  // U-433 寿元回溯（本世）：retroChances 为已攒的回溯机会数
  // （探索稀有事件「回溯之机」收下 +1，上限 = 配置表 max-
  // Chances 3 次，满额不再呈现；发动回溯消耗 1 次）；retro-
  // Marks 为已揭示的隐藏关系/敌意标记（键 = NPC id、值 =
  // 标记文案快照，配置原文）——由回溯的「仇敌关系」一路记
  // 入、社交界面常驻标示。标记另存于此、绝不写进 relations
  //（回溯不改变被回溯者的好感/关系/存亡）。皆本世制：轮
  // 回不带走（降生构造点给 0 / {}），旧存档缺失时由存档字
  // 段注册表补 0 / {}（从未攒过、从未揭示过，与新世同口径）。
  retroChances: number;
  retroMarks: Record<string, string>;
  // U-436 开辟据点（本世）：strongholds 为本世已开辟的据点清
  // 单（配置表 strongholds.json，上限 maxStrongholds 3 处）——
  // 每处在边荒地探索开辟判定成功时落盘，此后每跨一年按配置
  // 产出灵石 + 随机矿石（settleStrongholdYear，挂 advance-
  // Months 跨年信号）；strongholdYear 为据点产出已结算到的年
  // 份序号（与 U-409 actionYear / U-410 annualEventYear 同口
  // 径记账，保证每年恰结一次、同年不重结）。皆本世制：轮回
  // 不带走（降生构造点给空表 / 第 1 年），旧存档缺失时由存
  // 档字段注册表补空表 / 按累计月份推导当前年（不补发过去年
  // 份的产出）。
  strongholds: Stronghold[];
  strongholdYear: number;
  relations: Relation[]; pills: Pills; caveLevel: number; breakBonus: number;
  // 第 35 批 U-215/U-220：cohabitNpcId 为同住师兄弟的 NPC id
  // （空串 = 未与任何人同住）；deadNpcs 为本世已寿终的 NPC id
  // 列表（U-220：寿终者本世不再出现，其后人可再结识）。皆本
  // 世制：轮回不带走（降生构造点给空串/空表），旧存档缺失由
  // 存档字段注册表补初值。
  cohabitNpcId: string; deadNpcs: string[];
  // 灵石经济扩展（第 6 批，配置表 spirit-economy.json）：bait 鱼饵
  // 持有数（U-287 起家链：飞瀑/凡村捞饵、坊市卖饵）；tradeGoods
  // 跑商货物持有数（U-289，键 = 货物 id）；pillVault 丹药存折
  // （U-305：从丹药囊存入、攒够点数换法宝，与 pills 分开记）；
  // stipendMonth 签到保底上次发放的累计月份（U-302，−1 = 本世未
  // 领过）；supplyMonth/supplyUses 补给点本月已用次数（U-304）；
  // spending 四类灵石支出累计（U-310：功法/法宝/丹药/洞府，只记
  // 账不改价格）。皆本世制：轮回不带走（降生构造点给初值），旧
  // 存档缺失由存档字段注册表补初值。
  bait: number;
  tradeGoods: Record<string, number>;
  pillVault: Pills;
  stipendMonth: number;
  supplyMonth: number;
  supplyUses: number;
  spending: { technique: number; artifact: number; pill: number; cave: number };
  // 副职联动（第 10 批，数值在 craft-links.json，皆本世制）：
  // caveAura 洞府灵气攒进度（U-457：在洞府内副职成功 +1，攒满
  // caveAuraThreshold 换聚灵阵升一级、满级时换修为）；craftFirst-
  // Month 每门副职本世首次使用的累计月份（U-495 专研年数派生源，
  // 缺键 = 本世未练过）。轮回不带走（降生构造点给初值），旧存档
  // 缺失由存档字段注册表补初值。
  caveAura: number;
  craftFirstMonth: Record<string, number>;
  // U-500：本世已勾销领奖的前世遗憾键集（键 = regretKeyOf：kind|
  // targetId|targetNum）——待办清单逐项了结后由玩家当世勾销领
  // 小额即时奖（配置 life-regrets.json todoRewards），每项只领
  // 一次；与 U-056 结算完成度奖励分开记账。本世制（降生构造点
  // 给初值），旧存档缺失由存档字段注册表补 []。
  lifeRegretClaimed: string[];
  // U-481 副职日常签到（本游戏以月为日常节律，与 U-302 同例适
  // 配）：craftSigninStreak 当前连续签到月数；craftSigninMonth
  // 上次签到的累计月份（−1 = 本世未签过）；craftSigninPending-
  // Streak 已达成待领奖的签到档 streak（0 = 无待领）——领奖二
  // 选一（灵石/矿石）在 actions-trade 的 craftSignin 动作。皆本
  // 世制（降生构造点给初值），旧存档缺失由存档字段注册表补初值。
  craftSigninStreak: number;
  craftSigninMonth: number;
  craftSigninPendingStreak: number;
  // 斗法扩展（第 7 批，皆本世制、数值在 combat-arts.json）：
  // artifactCharge 本命法宝翻盘充能（U-333：斗法判定失败后、结
  // 算前自动消耗 1 点重掷取优，每场至多一次；artifactCharge-
  // Month 为充能恢复的锚点月份，每 regenMonths 月恢复 1 点）；
  // chargeStance/chargeCount 隐忍蓄力（U-364：蓄力中每完成一
  // 次非斗法行动 +1 层，下一场斗法按层数表加成、战后清零）；
  // feuds 胜后结仇名册（U-366：敌手 id 集，再战时其难度按配
  // 置上浮——含恨者更难缠）；sparMonth/sparCount/sparWins 虚神界切磋
  // 的本月计数（U-360：每月次数封顶；得奖按胜场计——败不占名额，
  // 「败无惩罚」；每场耗少量灵力）。
  artifactCharge: number;
  artifactChargeMonth: number;
  chargeStance: boolean;
  chargeCount: number;
  feuds: string[];
  sparMonth: number;
  sparCount: number;
  sparWins: number;
  // 第 8 批（皆本世制、数值在 combat-arts.json）：dungeonRun 地牢
  // 速通进行状态（U-347：入场时按逐层档位上限种子化排定敌手，
  // 逐层斗法推进——耗时与累计受伤在结算时按计分表折算分数）；
  // duel 约战状态（U-359：offer = 对方战书待应、scheduled = 战
  // 书已立待比斗、won = 比斗已胜待二选一结算）。轮回不带走
  // （降生构造点给 null），旧存档缺失由注册表补 null。
  dungeonRun: DungeonRun | null;
  duel: DuelState | null;
  // 第 12 批副职扩展（皆本世制、数值在 herb-garden.json /
  // craft-posts.json / mortal-jobs.json / official-duties.json /
  // task-hall.json / gather-craft.json，轮回不带走、降生构造点给
  // 初值，旧存档缺失由存档字段注册表补初值）：
  // herbs 灵药持有数（U-483，键 = 灵药 id）；herbPlots 药圃地块
  // （U-483：种下月份与成熟月份）；skyBottle/bottleAura/bottle-
  // AuraMonth 掌天瓶（U-477：持有与否、灵气点数、灵气恢复锚点
  // 月份）；familyHerb 家族收集任务状态（U-484：榜面/进行中/已
  // 办妥数、家族声望 familyRep）；craftBonusProf 心得帖额外熟
  // 练度（U-488，键 = 副职 kind，只进熟练度数值、不计破限次
  // 数）；craftPostReads 心得帖上次读帖月份（键 = 帖 id）；
  // mortalJobId 本世凡人职业（U-490，降生掷定）、jobWorkMonth
  // 上次打工月份；officialPostId/officialRep/officialStreak/
  // officialMonth 仙官杂役（U-491：在任职位/声望/连续月数/上
  // 次办差月份）；hallTasks 任务大厅状态（U-471）；gatherMats
  // 采集材料（U-472：wood/stone 计数）、gatherWeaponId 已制作
  // 并持有的自制武器（配方 id，"" = 无）、gatherSupplies 自制
  // 补给持有数（键 = 配方 id）。
  herbs: Record<string, number>;
  herbPlots: HerbPlot[];
  skyBottle: boolean;
  bottleAura: number;
  bottleAuraMonth: number;
  familyHerb: FamilyHerbState;
  familyRep: number;
  craftBonusProf: Record<string, number>;
  craftPostReads: Record<string, number>;
  mortalJobId: string;
  jobWorkMonth: number;
  officialPostId: string;
  officialRep: number;
  officialStreak: number;
  officialMonth: number;
  hallTasks: HallTaskState;
  gatherMats: Record<string, number>;
  gatherWeaponId: string;
  gatherSupplies: Record<string, number>;
}
// U-483：一块药圃地块——herbId 为所种灵药，plantedMonth 为种下
// 时的累计月份，matureMonth 为成熟月份（种下时按配置生长期落
// 定；掌天瓶催熟直接把 matureMonth 往前推，落盘即准）。
export interface HerbPlot { herbId: string; plantedMonth: number; matureMonth: number }
// U-484：家族收集任务的本世状态——offered 为榜上任务 id（按配
// 置表序补齐到未办妥的前几桩）、active 为进行中的一桩（任务
// id + 交齐截止月份）、completed 为本世已办妥数；办妥的任务记
// 在 doneIds 里（本世不再上榜）。过期不记败：任务回榜可再接。
export interface FamilyHerbState { offered: string[]; active: { taskId: string; deadlineMonth: number } | null; doneIds: string[]; completed: number }
export function emptyFamilyHerbState(): FamilyHerbState {
  return { offered: [], active: null, doneIds: [], completed: 0 };
}
// U-471：任务大厅的本世状态——offered 为榜上任务 id、active 为
// 已接任务（任务 id + 进度 + 是否达成 + 截止月份）、completed/
// failed 为本世办妥/过期数；办妥的任务记在 doneIds 里（本世不
// 再上榜），过期的任务回榜可再接。
export interface HallActiveTask { taskId: string; progress: number; done: boolean; deadlineMonth: number }
export interface HallTaskState { offered: string[]; active: HallActiveTask[]; doneIds: string[]; completed: number; failed: number }
export function emptyHallTaskState(): HallTaskState {
  return { offered: [], active: [], doneIds: [], completed: 0, failed: 0 };
}
// U-347：一场地牢速通的进行状态（见 Character.dungeonRun）——
// floors 为入场时排定的逐层敌手 id，floorIdx 为当前待闯层（0
// 起），startedMonth 为入场累计月份（耗时 = 当前 − 此值），
// hpLost 为本程累计受伤（逐层以战前战后气血差累加，治疗不回
// 扣——速通计分按「挨过的伤」算，不是按当前血量差）。
// 第 24 批 U-107：loot 为本程已过层攒下的战利品（矿石 id →
// 件数，过层当刻按守关者档位入账）；结局三档保全——通关全
// 额带走、主动收场/败北按配置 retreatKeepPct 折算、陨于地
// 牢按 deathKeepPct 折算入土地庙寄存（nodeCache）。旧存档进
// 行中的 run 缺此字段时按 {} 兜底（本程尚无战利品）。
export interface DungeonRun { floors: string[]; floorIdx: number; startedMonth: number; hpLost: number; loot: Record<string, number> }
// U-359：一份约战的状态（见 Character.duel）——initiator 记战
// 书由谁发起（player = 玩家下书、保证金已缴；npc = 对方下书、
// 保证金在对方手里，胜时归胜者）；deadlineMonth：offer 期为战
// 书有效期、scheduled 期为比斗截止月（逾期未赴 = 爽约）。
export interface DuelState { enemyId: string; locationId: string; initiator: "player" | "npc"; phase: "offer" | "scheduled" | "won"; deposit: number; deadlineMonth: number }
// U-436：一处已开辟据点（见 Character.strongholds）——location-
// Id/locationName 为据点所在边荒地，veinName/oasisName 为开辟
// 时按该地点风味抽定的据点名对（灵脉名 + 绿洲名，呈现时抽
// 定、落盘快照，结算与展示同读此快照），foundedYear 为开辟时
// 的年份序号（自降生起算，据点自次年起在跨年时产出）。
export interface Stronghold { locationId: string; locationName: string; veinName: string; oasisName: string; foundedYear: number }
// U-401：一处秘境在本世的槽位状态（见 Character.secretRealms）。
export interface SecretRealmLifeState { pillClaimed: boolean; techClaimed: boolean; bossReady: boolean; bossDefeated: boolean }
export function emptySecretRealmLifeState(): SecretRealmLifeState {
  return { pillClaimed: false, techClaimed: false, bossReady: false, bossDefeated: false };
}
// 一份全新的本世秘境槽位初始表（键 = 配置表里每个秘境的地点 id）
// ——降生构造点与旧存档迁移补值共用同一来源，返回新对象。
export function defaultSecretRealmStates(): Record<string, SecretRealmLifeState> {
  const out: Record<string, SecretRealmLifeState> = {};
  for (const r of SECRET_REALMS.realms) out[r.locationId] = emptySecretRealmLifeState();
  return out;
}
// 取某秘境的本世槽位状态（缺键时按未领补建并写回，保证调用方拿
// 到的引用可直接改）。
export function secretRealmStateOf(c: Character, locationId: string): SecretRealmLifeState {
  if (!c.secretRealms) c.secretRealms = defaultSecretRealmStates();
  const cur = c.secretRealms[locationId];
  if (cur) return cur;
  const fresh = emptySecretRealmLifeState();
  c.secretRealms[locationId] = fresh;
  return fresh;
}
// U-425：一处遗府在本世的探秘状态（见 Character.relicSites）。
// result 只在 probed 为 true 时有意义：heritage = 得功法传承
// （含折传承点的兜底结局）/ treasure = 得仙缘珍宝 / failed =
// 判定失败空手而归；未探时为空串。
export interface RelicSiteLifeState { probed: boolean; result: string }
export function emptyRelicSiteLifeState(): RelicSiteLifeState {
  return { probed: false, result: "" };
}
// 一份全新的本世遗府初始表（键 = 配置表里每处遗府的地点 id）
// ——降生构造点与旧存档迁移补值共用同一来源，返回新对象。
export function defaultRelicSiteStates(): Record<string, RelicSiteLifeState> {
  const out: Record<string, RelicSiteLifeState> = {};
  for (const s of RELIC_SITES.sites) out[s.locationId] = emptyRelicSiteLifeState();
  return out;
}
// 取某遗府的本世探秘状态（缺键时按未探补建并写回，保证调用方
// 拿到的引用可直接改）。
export function relicSiteStateOf(c: Character, locationId: string): RelicSiteLifeState {
  if (!c.relicSites) c.relicSites = defaultRelicSiteStates();
  const cur = c.relicSites[locationId];
  if (cur) return cur;
  const fresh = emptyRelicSiteLifeState();
  c.relicSites[locationId] = fresh;
  return fresh;
}
export interface LifeRecord {
  lifeNo: number; name: string; realmText: string; age: number; cause: string; grade: string;
  artifactName: string; keepsakes: string[]; talents: string[];
  // U-013：本世人生总结（小传）——轮回落定时由本世真实记录合成
  // 并随 LifeRecord 落盘，轮回树与轮回碑处可查；U-013 之前落盘
  // 的旧世记录无此字段（注册表补空串，客户端不显示小传段）。
  biography?: string;
  // U-018：寿终逐年大事记——仅寿终坐化之世在轮回落定时生成
  // （按编年史条目的记录岁数逐年取要），其余死法为空数组；旧世
  // 记录无此字段（注册表补空数组）。
  yearbook?: { age: number; text: string }[];
  // 第 21 批 U-088：玉简认同锚定——本世陨落时玉简达 2 级以上
  // 且记忆未保留时，此世记录的小传/大事记不按记忆模糊处理
  // （自我认同被玉简锚住、整段可读）；落定时由 reincarnate
  // 按结算快照 jadeAnchorLevel 写入，其余世缺省（注册表补
  // false、客户端按未锚定处理）。
  identityClear?: boolean;
}
export interface MemoryFragment { id: number; lifeNo: number; label: string; detail: string }
export interface PendingKeepsake {
  kind: "artifact" | "technique" | "treasure" | "destiny"; id: string; name: string; desc: string; cost: number;
  // U-618：仅法宝候选带门槛信息——minRealm/minRealmName 为该宝的境界
  // 使用门槛，locked 为本世止步境界未达门槛（候选仍列出、明示原因、
  // 不可点选），lockReason 是给玩家看的不可选原因。遗藏候选不带
  // 这些字段，口径不变。
  minRealm?: number; minRealmName?: string; locked?: boolean; lockReason?: string;
  // U-626：仅功法候选带品阶标识（grade，techniques.json 的 grade
  // 字段），结算面板据此在功法赎回卡上标品阶。
  grade?: string;
  // U-048：仅前世功法候选为 true——知识图鉴里往世学过、非本世
  // 所学的功法（本世所学那一门不带此标记，价按 legacyCost；前
  // 世功法价按 legacy-redeem.json 的品阶定价表）。道体（上一世
  // 命格）候选 kind = "destiny"，与功法同进赎回池。
  pastLife?: boolean;
}
// Q13：降生抽选——出身/命格/灵根/天赋各自独立，各抽 3 个候选，
// 每项可随机（random=true）或自选其一（value 给出候选值）。
// 姓名不走抽选：自填，或降生时从姓名池全池随机（用户 2026-11-11 定）。
export interface BirthChoice { pool: string[]; value: string; random: boolean }
// U-042 降生打包快照：配置表（birth-packs.json）里一条「灵根档位
// + 命格 + 身份（出身）」打包组合在抽选生成时的快照——每副降生
// 抽选掷 3 个打包供选，玩家选定其一（BirthDraw.packId）后出身 /
// 命格 / 灵根三项按打包落定（与分项抽并存，手动改任一项即解除
// 打包）。快照只存 id 与三项取值，名称/说明展示时按配置现查。
export interface BirthPackSnapshot {
  id: string; origin: string; destinyId: string; rootId: string;
}
export interface BirthDraw {
  origin: BirthChoice; destiny: BirthChoice; root: BirthChoice;
  talentChoices: TalentDef[]; chosenTalents: string[];
  // U-042：本副抽选掷出的打包候选（3 个）与已选定的打包 id
  // （未选为 null）。U-042 之前生成的旧抽选无此二字段，由存档
  // 注册表补空数组 / null（该副抽选无打包区、不追溯生成）。
  packs: BirthPackSnapshot[];
  packId: string | null;
  // 第 31 批 U-161：开局选定的宗门志向 id（六大宗门之一，
  // 见 birth-sects.json；不立志向为 ""）。志向不走候选池抽
  // 选——玩家在降生抽选里直接点选，降生时落到角色的
  // birthSectId 上，本世锁定。旧抽选无此字段，由注册表补 ""。
  sectAspirationId: string;
}
// U-614 免费带走候选：图鉴曾精通功法在本次结算生成时（印记衰
// 减结算之后）的快照——imprint 为衰减后的当前印记强度 t，
// startPoints / gainBonusPct 为按该 t 换算（imprintValuesFor）的
// 带走待遇（下一世开局总点数起点 / 涨幅加成%），与图鉴重学同一
// 条结算路径（recordTechniqueLearned 按图鉴当前 t 落定，快照仅
// 供展示与候选资格判定，待遇以图鉴 t 为准、两者同源不会漂移）。
// U-626：旧结算快照里的 startProf（0–100 熟练度口径）只作迁移
// 输入——整形时按该功法总点数等比例换算为 startPoints，不再写回。
export interface FreeTechniqueCandidate {
  id: string; name: string; desc: string;
  imprint: number; startPoints: number; gainBonusPct: number;
  startProf?: number;
}
// U-027 转世身候选：轮回结算生成时掷定的三位候选之一——出身
// （origins 池）+ 职业（rebirth-bodies.json）+ 特质天赋（天赋池，
// 排除上一世已带天赋）打包成一个「下一世身份」；玩家选定其一
// （chosenBodyIdx）后，降生时出身按候选落定、职业附带（bonusText
// 口径，数值在 professionById 的定义里）落账、特质天赋并入天赋
// 保留通道。与 U-432 借尸转生互斥（借尸优先，见 reincarnate）。
export interface RebirthBodyCandidate {
  origin: string; professionId: string; professionName: string;
  title: string; desc: string; talentId: string; bonusText: string;
}
export interface Reincarnation {
  grade: string; legacyEarned: number;
  // U-027：三位转世身候选（结算生成时快照）与已选定下标（未选
  // 为 null）。U-027 前生成的旧结算无此二字段，由存档注册表补
  // 空候选 / null（该次结算无转世身区，不追溯生成）。
  rebirthBodies: RebirthBodyCandidate[];
  chosenBodyIdx: number | null;
  // U-049：结算词条三选一——自天赋全池（排除上一世已带天赋与
  // 降生抽选的评级天赋候选）抽三条词条（天赋）作奖励池快照，
  // boonTalentId 为已选定的那一条（未选为 null），降生时并入
  // 天赋保留通道（仍受上限 3 约束）。旧结算补空池 / null。
  boonChoices: { id: string; name: string; tier: string; desc: string }[];
  boonTalentId: string | null;
  // 第 15 批 U-031：结算评分选天赋——按本世评级档（scorePoolTiers
  // 配置）自天赋池抽三条候选（排除上一世已带与降生评级候选），
  // 玩家在结算期选定一条（scoreTalentId，未选为 null），降生时
  // 并入天赋保留通道（仍受上限 3 约束）。旧结算补空池 / null。
  scoreTalentChoices: { id: string; name: string; tier: string; desc: string }[];
  scoreTalentId: string | null;
  // U-029：结算天赋取舍——玩家在结算期亲自圈定的「带入下一世」
  // 天赋 id 列表（候选 = 上一世已带天赋 + 降生抽选的新天赋，上
  // 限 3 项）；null = 玩家未干预，降生按既有口径（旧天赋 + 降生
  // 抽选所选、超限替换最旧）落定。非 null 时未圈定的天赋不带入
  // 下一世（清除）。旧结算补 null（未干预）。
  talentKeepIds: string[] | null;
  // U-085：本次记忆判定的保留率（百分比整数，0–100）；开箱展示
  // 明示掉率用。U-085 前生成的旧结算补 −1（不追溯，客户端据此
  // 不显示概率）。
  memoryChance: number;
  // #54：传承点结算明细——legacyEarned 的具名分项：境界点
  // （止步境界序号 ×2）+ 阶段点（小阶序号）+ 评级加成
  // （S/A/B/C = 4/3/2/1）+ 法宝加成（U-617 六道轮回盘 legacyBonus，
  // 无此宝或未达门槛时为 0），四项之和恒等于 legacyEarned。此前
  // 四项折进一个总数、无字段无日志拆分，玩家无从对账（百世通玩
  // 发现 #54）。#54 前已生成的旧结算由存档注册表补 0/""（明细
  // 不追溯拆分，响应整形处和为 0 且总数 >0 时客户端不显示明细行）。
  legacyRealmPoints: number; legacyStagePoints: number;
  legacyGradePoints: number; legacyArtifactBonus: number;
  legacyArtifactName: string;
  // U-002：本次轮回结算发放的轮回点（按评级档位，配置表定）。
  pointsEarned: number;
  // U-322：本次结算按本世新集记忆碎片数分档发放的轮回点（配置表
  // shardTiers），与 pointsEarned 同入一个轮回点池；shardsThisLife
  // 是本世新集碎片数（= 结算时 mainline.shards − 本世开始时基线）。
  shardPointsEarned: number;
  shardsThisLife: number;
  // 第 37 批 U-239：本次结算的关系分（道侣/师徒等关系按类型
  // 与情谊档位结算，折算步数并入评级分——评级即按含关系分
  // 的口径落定；不改修为一成与记忆保留率）。第 37 批前生成
  // 的旧结算由存档注册表补 0（不追溯）。
  relationScore: number;
  // 第 39 批 U-260：本次结算的重逢评分（故人重逢后修复/恶
  // 化逐段记账，折步数并入评级分——与 relationScore 分开记
  // 账供面板对照）。第 39 批前生成的旧结算由存档注册表补 0。
  reunionScore: number;
  // 第 40 批 U-273：本次结算的羁绊回顾网（按本世真实相处记
  // 录逐段合成的重要他人回顾，只展示、不改结算）；U-267：
  // sacrificeNote 为本世燃命相救/换命的特殊结算注记（无燃
  // 命为空串）。第 40 批前生成的旧结算由存档注册表补 [] / ""。
  reviewWeb: ReviewEntry[];
  sacrificeNote: string;
  keepsakeCandidates: PendingKeepsake[]; keepsakes: Keepsake[];
  // U-614：免费带走（不花传承点，限一门）——候选为图鉴曾精通功
  // 法（结算生成时快照，图鉴无曾精通时为空数组、客户端不显示该
  // 区）；freeTechniqueId 为已选定的那一门（未选为 null）。已选
  // 的那一门不得再走传承点赎回（selectKeepsake 服务端拦截、赎回
  // 候选下发时过滤）。旧结算（U-614 前生成）缺这两字段，由存档
  // 注册表补空候选 / null（不追溯生成候选）。
  freeTechniqueCandidates: FreeTechniqueCandidate[];
  freeTechniqueId: string | null;
  chosenOrigin: string | null; memoryKept: boolean; memoryNote: string;
  artifactShattered: boolean;
  // U-432：借尸转生可选项——结算生成时把当时持有的凭据快照
  // 进 corpseOption（无凭据为 null，客户端据此整段不显示借
  // 尸区，遵 U-613）；corpseChosen 为玩家是否已选定借尸转
  // 生（selectCorpseRebirth 切换）。旧结算（U-432 前生成）
  // 缺这两字段，由存档注册表补 null / false（不追溯生成选
  // 项——该次结算没有借尸一说，与 U-614 旧结算同口径）。
  corpseOption: CorpseCredential | null;
  corpseChosen: boolean;
  // U-013/U-018：本次结算的本世小传与寿终逐年大事记（结算生成
  // 时由本世真实记录合成，见 reincarnation.ts 的 buildLifeBio-
  // graphy/buildLifeYearbook）；轮回落定时原样转存进 LifeRecord。
  // U-013 之前生成的旧结算无此二字段（注册表补空串/空数组，客
  // 户端不显示对应段落，不追溯合成）。
  biography?: string;
  yearbook?: { age: number; text: string }[];
  // U-051：入门前世功法候选——知识图鉴里往世学过、未精通、非
  // 本世所学的功法（精通的走 U-614 免费带走、本世所学走赎回，
  // 都不在此列），快照带按品阶定的入门价；entryTechniqueId 为
  // 已选定的那一门（未选为 null）。入门与赎回/免费带走互斥
  // （功法槽只有一门，选择动作互相清除），降生时若它落槽则
  // 从第一层从头练（免去找残页/重练的入门门槛，功法本身仍须
  // 后续修炼提升）。旧结算补空候选 / null。
  entryTechniqueCandidates: EntryTechniqueCandidate[];
  entryTechniqueId: string | null;
  // U-065：三选一继承抉择——null = 未抉择（照常全通道继承）；
  // 选定其一时只带那一条：talent = 天赋照常带入、修为不继承、
  // 法宝赎回不生效（价退还）；cultivation = 修为照常按规继承、
  // 天赋一概不带、法宝赎回不生效（价退还）；artifact = 法宝赎
  // 回生效且免价、修为不继承、天赋一概不带。旧结算补 null。
  inheritFocus: "talent" | "cultivation" | "artifact" | null;
  // U-056：上一世遗憾清单的本次结算结果——regretItems 为逐项
  // 了结与否（结算生成时按本世真实记录核对），regretLegacy /
  // regretShards 为按完成度奖励档发放的传承点 / 记忆碎片（传
  // 承点独立于 legacyEarned 的四项明细、降生时另行入账；碎片
  // 在结算生成时已并入主线）。无遗憾（第一世等）时 items 为
  // 空、奖励为 0。旧结算补空 / 0。
  regretItems: { label: string; done: boolean }[];
  regretLegacy: number;
  regretShards: number;
  // U-014：本世因果结算快照（结算生成时按本世因果清单 + 终局业
  // 力现算，见 reincarnation.ts 的 causalitySnapshotFor）；未达最
  // 低档时 tierName 为空、boost 全 0、rootUp 为 false。降生时按
  // 快照落定下世四维（体魄/神识/机缘）与灵根提升。U-014 之前
  // 生成的旧结算无此字段，由存档注册表补零快照（不追溯结算）。
  causality: CausalitySnapshot;
  // U-038：地府判官审判快照（结算生成时按终局业力档 × 死因分
  // 类自配置表 merit.json 判出，见 judgmentSnapshotFor）；判决的
  // 开局加成在降生时落定。旧结算补 null（无审判段、不追溯）。
  judgment: JudgmentSnapshot | null;
  // U-037/U-039：本次结算的功德（由本世终局业力在结算生成时折
  // 算，merit = 折算总量；已花 = meritFateIds 的机缘价 + awak-
  // enedTreasureIds 的净化价，现算不落盘）。功德只在本次结算内
  // 有效：轮回落定时未花完的散去，不入任何跨世余额（D-1 口
  // 径：不新设跨世货币）。旧结算补 0 / 空数组（无功德区）。
  merit: number;
  meritFateIds: string[];
  awakenedTreasureIds: string[];
  // 第 17 批 U-052：本次结算按享年折算入池的永久属性点数（结
  // 算生成时已并入 GameState.survivalAttrTotal，本字段只作对
  // 账与面板展示）；旧结算补 0。
  survivalGained: number;
  // 第 17 批 U-022：死亡掉落物快照与保留取舍——dropStock 为结
  // 算生成当刻陨落者行囊里可掉落的存量（灵石/三丹/矿石/鱼
  // 饵，法宝与功法不走掉落、归赎回通道）；dropPicks 为玩家圈
  // 定的保留项键（"stones" / "pill:heal|cult|brk" / "ore:<矿
  // 石id>" / "bait"，上限 = 配置 keepSlots），降生时按配置份
  // 额折算交付新世、交付量从陨落者行囊实存里扣（与 U-010 土
  // 地庙寄存不重复计）。旧结算补空快照/空名单（无掉落区）。
  dropStock: DropStock;
  dropPicks: string[];
  // 第 17 批 U-057：生死簿勾名——bookChoice 为 ""（未勾名）/
  // "memory"（下世多保留一段记忆）/ "item"（下世多带一件小
  // 物件），bookItemKind 为物件种类（丹药键 heal/cult/brk，
  // 仅 choice = "item" 时有意义）；勾名价（传承点）在降生落
  // 定时扣（钳底 0，见 reincarnate）。旧结算补 ""/""。
  bookChoice: string;
  bookItemKind: string;
  // 第 17 批 U-074：结算点亮的传承 perk 候选（结算生成时按本
  // 世结局与成就确定性点亮，配置表 perks 的条件全读本世真实
  // 记录）与已勾选带入下一世的 perk id（"" = 未勾选，最多一
  // 件）。旧结算补空候选/""（无 perk 区、不追溯点亮）。
  perkCandidates: { id: string; name: string; desc: string; bonusText: string }[];
  perkId: string;
  // 第 18 批 U-019：本次结算的天机段位变动快照——tianjiFrom /
  // tianjiTo 为结算前后的段位序号，晋升礼包（传承点并入
  // legacyEarned、轮回点已直入池）在结算生成时发放；
  // tianjiGiftText 为礼包文案（未晋升时为空串）。旧结算补
  // 0/0/""（不追溯晋升，面板不显示段位变动行）。
  tianjiFrom: number;
  tianjiTo: number;
  tianjiGiftText: string;
  // 第 18 批 U-019：晋升礼包里的传承点数——与 regretLegacy 同
  // 口径独立入账（降生时与 legacyEarned 并行相加，不并入 #54
  // 四项明细）；轮回点部分在结算生成时已直入跨世池。旧结算
  // 补 0。
  tianjiGiftLegacy: number;
  // 第 18 批 U-023：死亡中转区所选的下一世路线 id（配置表
  // transitRoutes，默认 "any" 随缘）；选路即按该路线的出身子
  // 集重掷出身候选。旧结算补 "any"。
  transitRouteId: string;
  // 第 18 批 U-058/U-063：本次结算对降生抽选候选池的塑形说明
  // （纯展示文案：死法压档/评级抬档如何改了出身与灵根候选池
  // 的构成）；无塑形时为空串、面板不显示。旧结算补 ""。
  originPathNote: string;
  rootPathNote: string;
  // 第 18 批 U-026：本次结算新解锁的开局池条目 id 清单（解
  // 锁当刻已并入 GameState.deathUnlocks，本字段只作面板展
  // 示）。旧结算补空清单。
  newUnlockIds: string[];
  // 第 19 批 U-059：本世任务清单的结算核对结果——lifeTaskDone
  // 为完成条数、lifeTaskTotal 为清单条数、lifeTaskLegacy /
  // lifeTaskPoints 为按完成度奖励档发放的传承点 / 轮回点（轮
  // 回点在结算生成时已直入跨世池，传承点与 regretLegacy 同口
  // 径独立入账、降生时并行相加，不并入 #54 四项明细）。旧结
  // 算补 0（无清单核对段）。
  lifeTaskDone: number;
  lifeTaskTotal: number;
  lifeTaskLegacy: number;
  lifeTaskPoints: number;
  // 第 19 批 U-061：本次结算是否已选购轮回书（买下即在降生
  // 落定时按配置价从传承点扣除、置跨世持有标记，此后每逢轮
  // 回夹带行囊；已持有时恒为 false、不重复收费）。旧结算补
  // false。
  bookBought: boolean;
  // 第 20 批 U-090：本次结算是否选定动用一次「全记忆」机会
  // （跨世共三次，GameState.fullMemoryChances）——选定且结算
  // 的 Q12 判定未保留时，降生落定改为记忆完整保留并扣一次机
  // 会；判定已保留时选定不消耗（动作层拦截、落定层兜底）。旧
  // 结算补 false。
  useFullMemory: boolean;
  // 第 21 批 U-082：望乡台生死簿快照——本次结算新录入的名号、
  // 累计录名数与命中的反哺档（见 BookRecordSnapshot）；从未
  // 录名时为 null（面板不显示望乡台段）。旧结算补 null、不追
  // 溯录名。
  bookRecord: BookRecordSnapshot | null;
  // 第 21 批 U-088：陨落当刻的玉简等级快照（走火入魔碎简后为
  // 0）；降生落定时按它与记忆保留结果决定认同锚定（≥1 级封
  // 印时多留自我之名残片、≥2 级上一世全文不模糊、3 级保留
  // 时亦锚定）。旧结算补 0。
  jadeAnchorLevel: number;
  // 第 21 批 U-091：本次结算是否由劫力攒满改判记忆保留（劫
  // 力在结算生成时已核销——判定已保留/未攒满/走火入魔魂飞
  // 魄散/极端规则时恒 false）。旧结算补 false。
  tribulationMemory: boolean;
  // 第 22 批 U-093：本次结算词条池的品质档说明（死法→档位，
  // 配置 boonTiers；纯展示文案，池子构成在结算生成时已按档
  // 掷定）。旧结算补 ""（不追溯重掷词条池）。
  boonTierNote: string;
  // 第 22 批 U-094：残魂附镜快照——carrier 为绑定的记忆载体
  // （"artifact" 本命法宝 / "jade" 承世玉 / "" 无载体或载体
  // 已碎），extraCount 为记忆未保留时凭完好器物多留的前尘
  // 残片段数（降生落定时按它从本世编年史多留残片；记忆已
  // 保留时为 0）。旧结算补 null。
  soulMirror: { carrier: string; carrierName: string; extraCount: number } | null;
  // 第 22 批 U-096：悟性折损带走量——陨落者神识按配置比例
  // 折损、封顶后的带走点数，降生时叠加到新世神识（与因果/
  // 生死簿反哺同层落定）。旧结算补 0。
  insightCarry: number;
  // 第 23 批 U-098：忘情水封印快照——本次结算记忆保留（标准
  // Q12/Q7 路径）时，下一世的记忆将被封成的段数与触景地点
  // （结算生成时按配置掷定）；不适用（未保留/劫力改判/Q3
  // 只留记忆）时为 null，降生时全记忆改判亦不落定。旧结算
  // 补 null。
  wangqingSeal: { total: number; triggers: { locationId: string; locationName: string; sceneText: string }[] } | null;
  // 第 23 批 U-101：本次结算按本世新增知识量折得的轮回点
  // （结算生成时已直入跨世池、计数器已推进，本字段只作对
  // 账与面板展示）。旧结算补 0。
  knowledgePoints: number;
  // 第 23 批 U-102：跨世底牌结算后的等级快照与本次是否成长
  // （等级本体在 GameState.trumpCardLevel，结算生成时成长）。
  // 旧结算补 0/false。
  trumpCardLevel: number;
  trumpCardGrew: boolean;
  // 第 23 批 U-103：记忆载体加成快照——载体（本命法宝优先、
  // 其次承世玉）完好时按载体等级多留的残片段数；damaged =
  // 载体封存（境界未达门槛）致加成减半。无载体/走火碎裂/
  // 加成为 0 时为 null。旧结算补 null。
  carrierBonus: { carrierKind: string; carrierName: string; level: number; extraCount: number; damaged: boolean } | null;
  // 第 23 批 U-104：斩三尸抉择——善念/恶念/自身三部各自的
  // 处置（carry 带走 / leave 留下折轮回点 / cut 斩却），默认
  // 全 cut（未抉择 = 随轮回散去，与本项之前行为一致）；降
  // 生落定时按抉择与 Q12 结果打折兑现。旧结算补全 cut。
  corpses: { good: CorpseChoice; evil: CorpseChoice; self: CorpseChoice };
  // 第 24 批 U-119：封存修为抉择——结算期选定后，降生落定时
  // 把陨落者总修为的配置比例（attrition.sealedCultivation.
  // sealPct）封进跨世封存槽（GameState.sealedCultivation），
  // 下一世修至配置境界后接力寻回；未选定恒 false（与本项之
  // 前行为一致：修为只走一成继承）。旧结算补 false。
  sealCultivation: boolean;
  // 第 25 批 U-118：死前金币升级庄园抉择——结算期选定后，降
  // 生落定时把陨落者剩余灵石全部折建设点投进家族庄园（灵石
  // 本就随死亡清零，此举是给它一个去处；不选则照旧散去）。
  // 旧结算补 false。
  manorStones: boolean;
  // 第 25 批 U-108：修为换家底抉择——结算期选定后，降生落定
  // 时把陨落者总修为的配置比例（attrition.manor.cultConvert-
  // Pct）自「本将散去的九成」中转建庄园；一成继承照旧不动。
  // 旧结算补 false。
  manorCult: boolean;
  // 第 25 批 U-122：轮回推演成果快照——runs 为本次结算已推
  // 演次数，gains 为累计推演所得（模拟修为量）；降生落定时
  // 按配置带回率（carryPct，折损结构同修为一成）折作新世修
  // 为入账。未推演为 null。旧结算补 null。
  simulation: { runs: number; gains: number; dreamCraft?: Record<string, number> } | null;
  // 第 26 批 U-125：本次结算按陨落者总修为折入永久属性池的
  // 点数（结算生成时已并入 GameState.permPool.points，本字
  // 段只作对账与面板展示）；旧结算补 0。
  permGained: number;
  // 第 26 批 U-111：本次结算按陨落者总修为折得的星蕴点（结
  // 算生成时已并入 GameState.starChart.points，本字段只作
  // 对账与面板展示）；旧结算补 0。
  starGained: number;
  // 第 26 批 U-126：副职传承抉择——玩家在结算期圈定的副职
  // 键（alchemy/forge/farm/fish 之一），降生落定时新世只保
  // 留这一门的本世使用次数（熟练度/等级随之保留），其余三
  // 门清零；"" = 未圈定（四门照旧全清）。旧结算补 ""。
  craftInherit: string;
  // 第 26 批 U-127：道经残卷定向抉择——玩家在结算期指定带
  // 走的一卷残卷的提升对象：四维键（might/sense/fortune/
  // body）或 "herb"（灵植品质）；降生落定时消耗一卷残卷
  // （GameState.daoScrolls）落定提升。"" = 未指定（残卷留
  // 在手里、不消耗）。旧结算补 ""。
  daoScrollChoice: string;
  // 第 27 批 U-128：下一世转世形态——结算生成时按陨落者本
  // 世状态与死因定（demonized 而死 → "demon"；死于走火入
  // 魔 → "remnant"；余皆 ""），降生落定时按形态再折继承
  // 修为、落业力偏移与形态标示。Q27 稀有分支：不改默认凡
  // 人开局。旧结算补 ""。
  soulForm: string;
  // 第 27 批 U-131：劫力资粮——陨落者未耗劫力（未被 U-091
  // 攒满保记忆核销的部分）在结算生成时按配置每点折作下世
  // 修为的量，降生落定时经每世上限钳制入账；保记忆核销时
  // 为 0（劫力只花一次）。旧结算补 0。
  tribulationSalvage: number;
  // 第 33 批 U-196：轮回结算群像快照——结算生成时按陨落者
  // 本世宗门状态（门下弟子/自建门派/师承）现算的后人去向
  // 与继承（谁接任、谁陨落、谁突破、按辈分分承的份额，
  // U-195），结算页展示；无门人时为空数组、客户端整段不
  // 显示。旧结算补空数组（不追溯合成）。
  groupPortrait: { name: string; fate: string }[];
  // 第 34 批 U-207：徒弟去向快照——陨落者亲传徒弟尚活时
  // 的下世身份说明（接引人 / 遗藏守护者，见跨世
  // state.apprenticeBond），结算页展示；无徒弟或徒弟已逝
  // 时为空串、客户端整段不显示。旧结算补 ""。
  apprenticeFate: string;
  // 第 57 批：U-054 宗门重建账快照——rebuildCount 为本次结
  // 算后的跨世累计重建次数、rebuildTierName/rebuildBonusPct
  // 为当前教训加成档、sectFallenNote 为本次之死触发重建记
  // 账的说明（未触发为空串）；U-055 迁徙重建——migration-
  // Chosen 为玩家在结算期选定的迁徙路线（降生落定时按跨
  // 世迁徙次数查灵脉档兑现）；U-060 气运兑换——fortune-
  // Carried 为陨落者本世所截气运（死时剩余仙朝气运）、
  // fortuneSpent 为已兑换消耗，fortuneStones/fortuneCult/
  // fortunePills/fortuneOres 为已兑换待降生交付的带回物；
  // U-079 死亡间隙——deathGapText 为按死亡次数解锁的守门
  // 人新对话、deathGapGiftNote 为本次新领赠礼的说明、
  // intervalGiftStones 为赠礼灵石（降生时入账）。旧结算由
  // 注册表补缺省（不追溯）。
  rebuildCount: number;
  rebuildTierName: string;
  rebuildBonusPct: number;
  sectFallenNote: string;
  migrationChosen: boolean;
  fortuneCarried: number;
  fortuneSpent: number;
  fortuneStones: number;
  fortuneCult: number;
  fortunePills: { heal: number; cult: number; brk: number };
  fortuneOres: Record<string, number>;
  deathGapText: string;
  deathGapGiftNote: string;
  intervalGiftStones: number;
  // 第 58 批：继承之路快照——inheritMode 为玩家在结算期选
  // 定的降生方式（"" 未选 = 随机出身；"bloodline" 血脉投
  // 胎 U-030 / "sect" 宗门成员继承 U-015 / "estate" 弟子继
  // 承家业 U-016，三路互斥、点选切换）；bloodlineHeirName/
  // bloodlineHeirGeneration 为本次可投胎的长嗣快照（无后人
  // 时为空）；bloodlineContinued 为 U-245 本世延续校验结果
  // （本世有子嗣诞生）、bloodlineNote 为延续/未延续的结算
  // 说明、bloodlineBrokenNote 为 U-036 本次断绝落定的说明
  // （未断绝为空）；sectHeirName/estateHeirName 为另两路的
  // 继承人快照（不可用时为空，estate 另须寿终坐化才开放）；
  // heirRelayNote 为 U-106 传人接力落定的说明（无传人时为
  // 空）。旧结算由注册表补缺省（不追溯）。
  inheritMode: string;
  bloodlineHeirName: string;
  bloodlineHeirGeneration: number;
  bloodlineContinued: boolean;
  bloodlineNote: string;
  bloodlineBrokenNote: string;
  sectHeirName: string;
  estateHeirName: string;
  heirRelayNote: string;
  // 第 59 批 U-556：本世关键状态的序列化快照——结算生成时
  // 按 C-18 字段清单（境界/修为、好感表、任务进度、法宝/
  // 遗藏、碎片数）把当前世的关键状态定格进结算，下一世的
  // 打折恢复（修为一成/记忆判定/赎回）都以这份快照为对账
  // 载体，而不是散读死者字段。旧结算由注册表补缺省快照
  // （空快照，不追溯）。
  lifeSnapshot: LifeSnapshot;
}
// 第 59 批 U-556：轮回快照的字段形状（清单照 C-18 的 5 存
// 档槽做法：境界/修为、好感表、任务进度、法宝/遗藏、碎
// 片数）——只存 id + 数值 + 名称文本，不存整段文案（与
// U-583 的存档形态口径一致）。
export interface LifeSnapshot {
  realmText: string;
  cultivation: number;
  totalCultivation: number;
  relations: { npcId: string; name: string; kind: string; bond: number }[];
  commissionsCompleted: number;
  timedCompleted: number;
  questsCompleted: number;
  artifactName: string;
  buriedCount: number;
  shards: number;
}
export function emptyLifeSnapshot(): LifeSnapshot {
  return { realmText: "", cultivation: 0, totalCultivation: 0, relations: [], commissionsCompleted: 0, timedCompleted: 0, questsCompleted: 0, artifactName: "", buriedCount: 0, shards: 0 };
}
// 第 59 批 U-601：带伤判定——轻度走火入魔/定魂符救回后
// 的疗伤期内（totalMonths 未到 deviationInjuryUntil）不可
// 修炼/突破；休整一次即闭关疗伤清除。无伤时恒 false，与
// 改前逐字不变。
export function deviationInjured(c: Character): boolean {
  return !!c.deviationInjuryUntil && c.totalMonths < c.deviationInjuryUntil;
}
// 第 23 批 U-104：三尸单部的处置抉择。
export type CorpseChoice = "carry" | "leave" | "cut";
// 第 21 批 U-082：望乡台生死簿快照（结算生成时按本世因果清
// 单录名现算）——newNames 为本次新录入的名号（按录入序），
// total 为跨世累计录名数，tierLabel/text/boost/boostText 为命
// 中反哺档的配置原文快照（未入档时 tierLabel 为 ""、boost 全
// 0）；反哺在降生时按快照落定下世四维。
export interface BookRecordSnapshot {
  newNames: string[]; total: number; tierLabel: string; text: string;
  boost: { might: number; sense: number; fortune: number; body: number };
  boostText: string;
}
// 第 17 批 U-022：死亡掉落物存量快照（结算生成当刻的陨落者行
// 囊；ores 只记持有数 > 0 的矿石 id）。
export interface DropStock {
  stones: number; pills: Pills; ores: Record<string, number>; bait: number;
}
// U-014 因果结算快照：score = 因果量（本世因果清单按性质加权 +
// 终局业力绝对值折算）；tierName/text/boost/rootUp 为命中档位的
// 配置原文快照（未达最低档时 tierName 为 ""、boost 全 0）。
export interface CausalitySnapshot {
  score: number; tierName: string; text: string;
  boost: { body: number; sense: number; fortune: number };
  boostText: string; rootUp: boolean;
}
// U-038 判官审判快照：verdict 的名称/判词/开局加成（bonus 已归一
// 为全字段形状，缺项为 0）在结算生成时快照，降生按快照落定、
// 配置日后改文案不追改旧判决。
export interface JudgmentSnapshot {
  verdictId: string; name: string; text: string;
  karmaTierKey: string; karmaTierLabel: string;
  causeKind: string; causeLabel: string;
  bonusText: string;
  bonus: { might: number; sense: number; fortune: number; body: number; stones: number; lifespanYears: number };
}
// U-051 入门候选快照（结算生成时按知识图鉴与定价表现算）。
export interface EntryTechniqueCandidate {
  id: string; name: string; desc: string; grade: string; cost: number;
}
// U-056 前世遗憾清单条目（挂在角色身上：降生时按上一世的未竟
// 之事生成，本世逐项了结，轮回结算时按完成度给奖励）。kind 决
// 定核对口径：realm = 本世止步境界序号须 > targetNum；technique
// = targetId 功法本世须修至精通；cache = 结算时未取回遗藏数须
// < targetNum（开局快照）；shards = 本世新集碎片须 ≥ targetNum；
// relation = 本世须与 targetId（NPC 名）结识且情谊 ≥ 配置门槛。
export interface LifeRegret {
  kind: "realm" | "technique" | "cache" | "shards" | "relation";
  label: string; targetId: string; targetNum: number;
}

// U-064 轮回碑：按配置表（life-summary.json 的 stele 定义）对一
// 世记录逐项核对成就刻录——metric 只读 LifeRecord 既有字段，不
// 新增任何数值。返回命中的刻录定义（配置表序）。
export function steleMarksFor(life: LifeRecord): SteleMarkDef[] {
  return LIFE_SUMMARY.stele.filter((s) => {
    switch (s.metric) {
      case "grade": return (s.values ?? []).includes(life.grade);
      case "age": return life.age >= (s.min ?? Number.POSITIVE_INFINITY);
      case "realm": return (s.values ?? []).some((v) => life.realmText.includes(v));
      case "keepsakes": return life.keepsakes.length >= (s.min ?? Number.POSITIVE_INFINITY);
      case "artifact": return life.artifactName.length > 0;
      case "cause": return (s.values ?? []).some((v) => life.cause.includes(v));
      case "talents": return life.talents.length >= (s.min ?? Number.POSITIVE_INFINITY);
      default: return false;
    }
  });
}
// 第 15 批：天赋品阶序（蓝 1 < 紫 2 < 金 3），U-041 保底递进与
// U-031 评分池共用。
export function talentTierRank(tier: string): number {
  return tier === "gold" ? 3 : tier === "purple" ? 2 : 1;
}
// U-033/U-034 的「成就」口径：本游戏无独立成就系统，成就即轮回
// 碑刻录（U-064）——历世每世命中的刻录条数之和，跨世累计、只增
// 不减（世记录只追加）。抽奖与固定天赋的门槛都读这个数，与轮回
// 碑展示同源现算。
export function achievementMarksOf(state: GameState): number {
  return (state.lives ?? []).reduce((sum, life) => sum + steleMarksFor(life).length, 0);
}
// U-033 当前可抽次数：每攒满 marksPerDraw 条刻录换一抽，减已用。
export function lotteryDrawsAvailable(state: GameState): number {
  const earned = Math.floor(achievementMarksOf(state) / TALENT_LEGACY.lottery.marksPerDraw);
  return Math.max(0, earned - (state.lotteryDrawsUsed ?? 0));
}
// U-041 保底递进：候选里若无一条达到保底品阶，把最后一条换成保
// 底品阶的随机一条（不与候选/排除集重名）；保底为空或候选已达
// 标时原样返回。只抬下限、不改天赋数值本身。
export function applyTalentFloor(rng: SeededRng, choices: TalentDef[], floorTier: string, excludeIds: string[]): TalentDef[] {
  if (!floorTier || choices.length === 0) return choices;
  const floor = talentTierRank(floorTier);
  if (choices.some((t) => talentTierRank(t.tier) >= floor)) return choices;
  const taken = new Set([...choices.map((t) => t.id), ...excludeIds]);
  const pool = TALENTS.filter((t) => t.tier === floorTier && !taken.has(t.id));
  if (pool.length === 0) return choices;
  const pick = weighted(rng, uniformTable(pool));
  if (!pick) return choices;
  return [...choices.slice(0, -1), pick];
}
// U-018：age 为记下这条编年史时当事角色的岁数（pushLog 落盘当刻
// 现取，仅当日志世数与当前角色世数一致时有值）——寿终逐年大事记
// 据此逐年取要；旧存档条目与跨世日志无此字段，读入不受影响。
export interface LogEntry { id: number; lifeNo: number; kind: string; text: string; age?: number }
// U-426 前人因果条目（跨世因果清单 karmaLedger 的一行）：洞府
// 奇遇判定成功时记入的活条目——subject 对象（洞府前辈名号）、
// reason 缘由（因果池文案、{name} 已替换）、kind 性质（恩 /
// 债 / 仇）、locationName 结下因果的地点名、lifeNo 结下时的
// 世数。条目只增不删、轮回不清零（因果随人走，不随一世消
// 散）；其数值后果在记入当刻已走既有业力通道落账，后续结算
// 全沿既有因果系统规则（突破业力加成、轮回残片），清单本身
// 不另造结算。客户端在因果界面（坊市二级页因果清单区）逐条
// 可查。
export interface KarmaEntry {
  id: number; lifeNo: number; subject: string; reason: string;
  kind: "恩" | "债" | "仇"; locationName: string;
}
// U-431 见证记录条目（跨世见证集 witnessedLegends 的一行）：
// 旁观大事件抉择落定时记入——legendId/name 传说、choiceLabel
// 当时选定的见证抉择、witnessLife 见证发生时的世数（旁观的
// 是「前世」，见证动作发生在当前世）、echoText 后世世界背景
// 回响句（配置原文快照，配置日后改文案不追改旧记录）。条目
// 只增不删、轮回不清零（见证随魂走）；同一 legendId 全存档
// 至多一条（呈现守卫与结算复核双侧把关）。客户端在轮回历史
// 页「见闻录」折叠区逐条可查，降生页取最近一条作世界背景
// 引用。
export interface WitnessedLegend {
  id: number; legendId: string; name: string; choiceLabel: string;
  witnessLife: number; echoText: string;
}
// U-398 游历日记条目（GameState.travelDiary）：每次游历（地点
// 探索际遇）在抉择结算时记一条——只记事件名、地点、所选抉择
// 与成败，不重复编年史全文；日记随轮回保留查阅（GameState
// 层、轮回不清零），条数封顶（见 recordTravelDiary，超出丢
// 最旧）。whenText 为记账当刻的「第 N 世 · X岁Y个月」文本。
export interface TravelDiaryEntry {
  id: number; lifeNo: number; whenText: string;
  locationName: string; eventTitle: string; optionLabel: string; success: boolean;
}
// U-505 线索日志条目（GameState.clueLog）：发现线索时自动记入——
// kind 为线索来源（egg 封印之蛋换线索 / cache 遗藏线索 / chapter
// 主线章节揭开 / guide 记忆指路），title/text 为线索本体，related
// 为关联对象（地点名/章节名），供「前世记忆碎片图鉴」按关联回溯。
export interface ClueLogEntry {
  id: number; lifeNo: number; kind: string;
  title: string; text: string; related: string;
}
// U-432 借尸转生凭据（GameState.corpseCredential 单槽）：探索
// 稀有事件里收下的一具死者尸体/身份——tier 为档位（corpse
// 无主尸身 / identity 逝者身份）；identityId/name/origin/
// bonusStones 只对二档有值（二档的固定身份快照，取自配置表
// corpse-rebirth.json 的 identities；一档全为空/0——其出身
// 在借尸降生时才自中档出身池掷定，不预存）。foundLife 为取
// 得时的世数、foundLocationName 为取得地点名（凭据来历，结
// 算面板与日志据此叙述）。凭据在本世内持有、跨死亡保留到
// 轮回结算（GameState 层、死亡不清）；轮回落定时无论选不
// 选借尸都清槽（选则消耗、不选则作废，不跨多世囤积）。
export interface CorpseCredential {
  tier: "corpse" | "identity"; identityId: string;
  name: string; origin: string; bonusStones: number;
  foundLife: number; foundLocationName: string;
}
export interface BuriedTreasure {
  treasureId: string; treasureName: string; locationId: string; locationName: string; buriedLife: number;
  // U-422：veiled = 轮回结算生成的系统随机埋点遗藏——埋点对玩家
  // 保密（下发只给模糊线索、不给地点名/地点 id），取回须到对地
  // 点探索察觉埋点后过一次 Q34 探索挖掘判定；缺省（undefined）
  // = 既有遗藏（玩家主动埋下等旧路径），到点探索必定取回的旧
  // 口径逐字不变。clueTier = 线索档位（挖掘每失败一次 +1、封顶
  // 见 content.ts 的 CACHE_CLUE_TIER_MAX），驱动线索文案精度与
  // 察觉概率；缺省按 0 档。
  veiled?: boolean; clueTier?: number;
}
// U-423 亲手埋宝（死前埋宝主动化）：玩家本世亲手埋下的一件实物
// ——与 buried[] 的遗藏（模板宝物/系统随机埋点）严格分开：这里
// 存的是行囊里真实持有过的物品本体（itemKind/itemId 指回既有
// 物品体系：ore = forge.json 矿石阶、pill = shop.json 丹药囊三
// 丹；本命法宝不在可选范围内——它有轮回结算赎回的自有传承通
// 道）。同一时间至多一处未取回（GameState.selfBuried 单槽，非
// null 即已占用，buryItem 据此拦截再埋）；埋点 = 埋下时所在
// 地点（须身处该地）；取回只认后世（buriedLife ≠ 当前世）到
// 该地迎战守宝傀儡的一场斗法胜负——胜则原物原样返还行囊、败
// 则仍在原地可再战；本世不可自挖（buryItem/retrieveSelfBuried
// 双侧拦截并明示）。跨世存续（GameState 层、轮回不清），取回
// 不走传承点赎回、不占轮回结算挑选位、不改记忆保留率。
export interface SelfBuriedTreasure {
  itemKind: "ore" | "pill"; itemId: string; itemName: string;
  locationId: string; locationName: string; buriedLife: number;
}
// U-424 道蕴珠（修为封印进实物）：本世亲手封入的一笔修为——
// 与 selfBuried（亲手埋宝，封的是行囊实物）严格分槽：这里存
// 的是修为数值本身（amount），封存地 = 封印时所在地点。封印
// 当刻 amount 已同时从封印者的当前修为与本世累计修为中扣出
//（见 actions-play 的 sealDaoyun），故轮回结算的留存基数天
// 然只含未封印部分——封存修为不重复计入继承、寻回时全额入
// 账不重复折损。取回只认后世（sealedLife ≠ 当前世）亲自到封
// 存地以 retrieveDaoyun 直接取回：无战斗、无判定（与 U-423
// 的守宝傀儡斗法相区分）；本世不可自取（双侧拦截并明示）。
// 跨世存续（GameState 层、轮回不清），未寻回不消失，直到被
// 寻回；不走传承点赎回、不占轮回结算挑选位、不改记忆保留率。
export interface DaoyunBead {
  amount: number;
  locationId: string; locationName: string; sealedLife: number;
}
// U-043 死前埋宝（死前埋宝主动化）：轮回结算期、陨落者亲手把
// 行囊资源成批藏入自选地点的一处埋宝——与 selfBuried（在世亲
// 手埋宝：单件实物、埋点 = 当时所在地）严格分开：这里埋的是
// 一批资源（灵石 stones / 三丹 pills / 矿石 ores 按 id 计数），
// 埋点由玩家在结算期自选任意地点；物品在埋下当刻已从陨落者
// 行囊扣出（不埋也会随轮回清零，埋下才有后世取回的机会）。
// 取回只认后世（buriedLife ≠ 当前世）到该地迎战守宝傀儡（与
// U-423 同一守宝口径）——胜则整批原样返还行囊、败则仍在原
// 地可再战；本世不可自挖。跨世存续（GameState 层、轮回不
// 清），不走传承点赎回、不占轮回结算挑选位。
export interface DeathCache {
  stones: number;
  pills: { heal: number; cult: number; brk: number };
  ores: Record<string, number>;
  locationId: string; locationName: string; buriedLife: number;
}
// U-043：埋宝内容的人话清单（日志/面板共用）：灵石、丹药、矿
// 石逐项列明，全空返回空串。
export function deathCacheItemsText(dc: DeathCache): string {
  const parts: string[] = [];
  if (dc.stones > 0) parts.push(`灵石 ${dc.stones} 枚`);
  const pillNames: [keyof DeathCache["pills"], string][] = [["heal", "回春丹"], ["cult", "修为丹"], ["brk", "破境丹"]];
  for (const [k, name] of pillNames) if (dc.pills[k] > 0) parts.push(`${name} ×${dc.pills[k]}`);
  for (const [id, n] of Object.entries(dc.ores)) {
    if (n > 0) parts.push(`${selfBuriedItemDef("ore", id)?.name ?? id} ×${n}`);
  }
  return parts.join("、");
}
// Q16 轻主线：跨世累计的前世记忆碎片（不随轮回清零）。
export interface Mainline { shards: number; done: boolean }
// U-574：存档里的 PRNG 流位置（种子标识 + 序号），见 GameState.rngState。
export interface RngStreamState { seed: string; seq: number }
// U-438：百年妖兽之乱的跨世推演状态（GameState 层、轮回不
// 清零，与跨世世界历 worldMonths 配套）：warnedCycle = 已
// 预警到的百年周期序号（0 = 从未预警）、handledCycle =
// 已触发并结算的大灾周期序号、prepCount = 本轮周期已备
// 战次数（大灾结算后清零）、queuedKind/queuedCycle = 已
// 排队待呈现的大灾事件（"" = 无排队；warning 妖潮预警 /
// tide 妖兽之乱本体）——排队只记账、呈现走 saveState 的落
// 盘挂点（presentQueuedBeastEvent），与年度事件同口径顺
// 延、不吞事件、不重复。旧存档缺失时由存档字段注册表按
// 推导世界年补值：已完全过去的周期记为已翻篇（handled/
// warned = 当前周期 − 1，不追溯补发），当前周期照常推演。
export interface BeastTideState {
  warnedCycle: number; handledCycle: number; prepCount: number;
  queuedKind: "" | "warning" | "tide"; queuedCycle: number;
}
export function emptyBeastTideState(): BeastTideState {
  return { warnedCycle: 0, handledCycle: 0, prepCount: 0, queuedKind: "", queuedCycle: 0 };
}
// U-440：跨轮回量劫链状态（配置表 calamity-chain.json）——
// 跨世保留、轮回绝不清零（与 U-438 世界历同口径、独立字
// 段，不复用妖潮的周期计数）：cycle = 当前周期数（自 1
// 起）、ringIndex = 本世所处环序（0–3，rings 数组序：龙
// 汉初劫/巫妖量劫/封神之战/西游量劫）、settled = 本世当
// 环结算状态（"" = 尚未结算——当环事件仍可呈现 /
// "joined" = 已参与结算 / "watched" = 已旁观结算；本世
// 结束时仍为 "" 即「未亲历」，由轮回推进时补记）、
// cyclesCompleted = 已走满的周期数（恒 = cycle − 1，周
// 期奖励发放的对账数）。每世降生时推进一环（轮回落定
// 时由 advanceCalamityChainAtRebirth 推进），四环走完
// ringIndex 回 0、cycle +1。旧存档缺失时由存档字段注册
// 表按当前世数初始化（环序 = (世数 − 1) % 4、已完成周
// 期 = floor((世数 − 1) / 4)，不追溯发放周期奖励）。
export interface CalamityChainState {
  cycle: number; ringIndex: number;
  settled: "" | "joined" | "watched";
  cyclesCompleted: number;
}
export function emptyCalamityChainState(): CalamityChainState {
  return { cycle: 1, ringIndex: 0, settled: "", cyclesCompleted: 0 };
}
// U-002：开局属性分配——轮回点在降生前逐项分到四维上，暂存于此，
// 降生（createCharacter / reincarnate）时落到新角色并清空。
export interface BirthBoost { might: number; sense: number; fortune: number; body: number }
export interface GameState {
  settings: Settings;
  // U-625 规则锁定：新游戏先在规则设定页逐项定下整局规则（默认 =
  // Q1–Q18 定夺推荐值），确认（confirmRules）即置 true 锁定本局；
  // 锁定后 setSetting 一律拒绝、游戏内规则页只读。散功重开
  //（resetAll → defaultState）回到 false 重新设定。旧存档缺失此
  // 字段时由注册表按「本局是否已开局」补值（见 savefields.ts）。
  rulesLocked: boolean;
  character: Character | null; lives: LifeRecord[]; log: LogEntry[]; logSeq: number;
  fragments: MemoryFragment[]; buried: BuriedTreasure[]; reincarnation: Reincarnation | null;
  // 第 59 批 U-552：轮回前自动存档快照——轮回结算生成前把
  // 死前一刻的整档状态序列化单独存一份（payload 为 JSON
  // 字符串、lifeNo 为快照所属世号），与正常存档分开；结
  // 算成功（reincarnate 落定）后清除，结算出问题时玩家可
  // 用它把整档恢复到结算前。旧存档缺失由注册表补 null。
  preReincarnationSnapshot: { lifeNo: number; payload: string } | null;
  // U-426：跨世因果清单（前人因果活条目，只增不删、轮回不清
  // 零）；旧存档缺失时由存档字段注册表补 []（从未结过前人因
  // 果，与新档同口径）。
  karmaLedger: KarmaEntry[];
  // 第 33 批 U-194：宗门瓶颈期跨世记账（历史峰值境界/连
  // 续停滞世数/瓶颈是否生效，轮回不清零）；旧存档缺失时
  // 由存档字段注册表补缺省（从未停滞）。
  sectStagnation: SectStagnationState;
  // 第 34 批：U-207 徒弟跨世接引（陨落后徒弟尚活时落定，
  // 下一世领取后清除，轮回不清零）；U-210 宗门地位跨世爬
  // 升（历世最高位阶，只升不降，轮回不清零）。旧存档缺失
  // 时由存档字段注册表补 null / 缺省（从未有过接引/地位）。
  apprenticeBond: ApprenticeBondState | null;
  // 第 62 批 U-143：基地归属（跨世保留——claimed 与设施清单
  // 轮回不清零；繁荣/门人等数值在本世账 Character.homestead-
  // Life 里每世重起，只保留归属不保留数值加成）。
  homestead: { claimed: boolean; facilities: Record<string, number> };
  // 第 63 批 U-202：道场归属（跨世保留——founded 轮回不清
  // 零；听道者与盟约等经营数值在本世账 Character.sectExp
  // 里每世重起，只保留归属不保留数值，与 U-143 基地同口径）。
  daoField: { founded: boolean };
  // 第 64 批跨世长卷（皆跨世保留、轮回不清零；形状见
  // EternalPartnerState 等定义与 cross-life.json）：U-223
  // 道侣常驻账、U-224 随行灵物、U-235 世情网、U-251 上
  // 世弟子/势力遗产账、U-284 家园等级账、U-285 跨世产
  // 业等级账。旧存档缺失时由存档字段注册表补缺省。
  eternalPartner: EternalPartnerState | null;
  spiritCompanion: SpiritCompanionState | null;
  npcSociety: NpcSocietyState;
  pastCohort: PastCohortState | null;
  homeYard: HomeYardState;
  estates: Record<string, number>;
  // 第 66 批跨世纵深（皆跨世保留、轮回不清零）：U-451
  // 疆域扩张账 frontier（lit 已点亮区域 id、points 已占
  // 资源点区域 id，上限见配置）；U-517 三分支主线进度
  // branches（progress 键 = 分支 id、值 = 已走完阶段数；
  // treasureClaimed 造化至宝是否已现世领取）。旧存档缺
  // 失时由存档字段注册表补缺省。
  frontier: FrontierState;
  branches: BranchState;
  // 第 68 批收官三账（跨世保留）：轮回营地 camp（U-003）、
  // 有限轮回挑战 challenge（U-032/U-530/U-531/U-327）、
  // 飞升后篇章 ascension（U-522/U-543/U-176/U-209）。
  // 旧存档缺失时由存档字段注册表补缺省空账。
  camp: CampState;
  challenge: ChallengeState;
  ascension: AscensionState;
  sectLegacy: SectLegacyState;
  // 第 36 批 U-217：死亡间隙（陨落后、轮回结算前的社交中枢）——
  // deathInterval 记本世间隙的剩余对谈次数（lifeNo 对不上即视
  // 为新间隙、按配置重置）；intervalCarry 为间隙里与故人残影
  // 谈成的牵绊（键 = NPC id、值 = 下一世重逢时折算的情谊加
  // 成），轮回不清零、重逢结识时由 meet 分支兑现并清除该键。
  // 旧存档缺失时由存档字段注册表补 null / {}。
  deathInterval: DeathIntervalState | null;
  intervalCarry: Record<string, number>;
  // 第 37 批 U-230：跨世牵绊账（键 = NPC id、值 = 牵绊值）——
  // 每世与 NPC 互动积累牵绊（Relation.fate），轮回结算时并
  // 入本账取历世最大值（轮回不清零）；下一世与该 NPC 重逢
  // 结识时，按牵绊档保留部分情谊、结识抽取权重亦按档放大
  // （更易重逢）。与记忆保留率无关、与 intervalCarry 分开记
  // 账。旧存档缺失时由存档字段注册表补 {}。
  pastBonds: Record<string, number>;
  // 第 50 批 U-449：险地探索手记（键 = 高危地点 id、值 =
  // 在该地陨落过的世数）——死亡不是终点而是试错手段：在
  // 险地陨落把地形/敌手情报记进手记（跨世不清零），下世
  // 再闯该地时牌堆事件难度按手记折算降低。旧存档缺失时
  // 由存档字段注册表补 {}。
  perilNotes: Record<string, number>;
  // 第 51 批：customRecipes 自研丹方册（U-463：{name, tier,
  // kind, amount}，玩家亲手研出的丹方跨世保留进知识图鉴口
  // 径、轮回不清零）；contractBeast 契约生物（U-460：跨世
  // 长存的契约本身；level 每世首次月结时按「保留一半」折
  // 算一次，dockedLife 记已折算的世号）。旧存档缺失时由存
  // 档字段注册表补 [] / null。
  customRecipes: { name: string; tier: number; kind: string; amount: number }[];
  contractBeast: { speciesId: string; level: number; assists: number; dockedLife: number } | null;
  // 第 53 批：tameBeast 御兽培育线（U-485：与 U-460 契约生
  // 物共用同一物种表 craft-guild.json beast.species；fed 为
  // 本世累计培育次数、等级由培育次数查表派生；跨世长存、
  // 每世首次月结时培育量按「保留一半」折损一次，dockedLife
  // 记已折损的世号）。旧存档缺失由注册表补 null。
  tameBeast: { speciesId: string; fed: number; dockedLife: number } | null;
  // 第 38 批：rescuedResidents 为 U-244 救出后常驻中转区/洞
  // 府的 NPC id 列表（跨世不清零——常驻的是中转区，回基地
  // 即可见）；soulMentor 为 U-247 残魂导师（跨世长存）；
  // asymModes 为 U-252 跨世重逢不对等形态账（键 = NPC id、
  // 值 = 形态，轮回结算时按牵绊掷定、下一世结识时落定到关
  // 系上并清除该键）。旧存档缺失由注册表补 [] / null / {}。
  rescuedResidents: string[];
  soulMentor: SoulMentorState | null;
  asymModes: Record<string, string>;
  // 第 39 批：legacyAppearances 为 U-253 前世显形账（前世
  // 好友以 NPC 形式、前世家族以遗藏形式在下一世出现，兑现
  // 后清除对应条目）；masterLegacy 为 U-263 跨世师父账
  // （师父是跨越多世的固定 NPC，徒弟每世重拜师门）。旧存
  // 档缺失由注册表补 [] / null。
  legacyAppearances: LegacyAppearance[];
  masterLegacy: MasterLegacyState | null;
  // 第 42 批 U-283：洞府离线修为的现实时间锚点（毫秒时间戳，
  // 读档对齐 syncCaveOffline 每次读档结算后刷新到当刻）：旧
  // 存档缺失由注册表补当刻时间——离线修为不追溯补发（与
  // U-322 旧存档不追溯口径一致）。
  lastSeenAtMs?: number;
  // 第 44 批 U-320：转生资本金（跨世不清零——产业攒下的资
  // 本存入此账，攒满目标可兑换一次转生加成/传承点）；旧存
  // 档缺失由注册表补 0（从未攒过资本）。
  capitalFund?: number;
  // 第 45 批 U-321：成就点池（跨世不清零——每世按真实行为
  // 点亮成就得点，池中点数可兑换传承点）；旧存档缺失由注
  // 册表补 0（上线前的旧世不追溯点亮，与 U-322 口径一致）。
  achievementPoints?: number;
  // 第 61 批 U-584：flag 字典状态层（flags.ts 维护）——散落状态
  // （见过谁/碎片/叛出…）的只读镜像 + 叙事宏自著面（story.*）；
  // 每次读档由 syncFlags 按源字段整段重算，判定永不读它做决
  // 定。旧存档缺失由注册表补 {}（首读即被 syncFlags 填满）。
  flags?: Record<string, boolean | number>;
  // U-431：跨世见证集（旁观大事件的见证记录，只增不删、轮回
  // 不清零；每则传说全存档至多见证一次）；旧存档缺失时由存
  // 档字段注册表补 []（从未见证过传说，与新档同口径）。
  witnessedLegends: WitnessedLegend[];
  // U-398：游历日记（跨世保留、轮回不清零；只记事件名/地点/
  // 抉择/成败的轻量记录，与编年史全分开）；旧存档缺失时由
  // 存档字段注册表补 []（从未记过日记，与新档同口径）。
  travelDiary: TravelDiaryEntry[];
  // U-505：线索日志（跨世保留、轮回不清零；发现线索时自动记
  // 入，只增不改、封顶 60 条丢最旧）；旧存档缺失时由存档字段
  // 注册表补 []（从未记过线索，与新档同口径）。
  clueLog: ClueLogEntry[];
  // U-534：跨世累计改写（了结）的前世遗憾桩数——轮回结算时按
  // 本世了结数累加，驱动 mainline.json 改写章节解锁；旧存档缺
  // 失时由存档字段注册表补 0（从未改写过，不追溯补算往世）。
  regretsRewritten: number;
  // U-512：已听过的九境突破里程碑回忆（境界序号集，跨世保留——
  // 回忆听过一次便录入主线图鉴，往后每世再达此境仍会当场重温
  // 并记日志，只是不再是「首次揭开」）；旧存档缺失时由存档字
  // 段注册表补 []。
  breakthroughMemoriesSeen: number[];
  // 第 54 批（跨世）：主线纵深——corpseSite 前世尸体现场
  // （U-504：陨落当刻由 checkDeath 按死亡地点与世号落定，
  // 下世到该地点凭吊取得线索、凭吊后 claimed 置真；新一世
  // 陨落覆盖旧现场）；seekCluesFound 已寻得的身世线索地点
  // id（U-506：跨世累计、每地点一次）。旧存档缺失时由存
  // 档字段注册表补 null / []。
  corpseSite: { locationId: string; lifeNo: number; logIndex: number; claimed: boolean } | null;
  seekCluesFound: string[];
  // 第 55 批（跨世）：主线续章——eraRecords 历史大势纪元结
  // 局记录（U-513：{eraIdx 纪元序号, outcomeId 结局 id,
  // gained 本纪新集碎片数}，每满 livesPerEra 世在 checkDeath
  // 落定一纪）；eraShardBase 当前纪元开始时的碎片总数（结
  // 局对账基线）；eraBiasOrigins 上一纪结局给下一纪开局的
  // 出身候选偏向池（并入降生抽选 extraOrigins）；cycle-
  // Broken 终局「打破不朽循环」是否已达成（U-520：一世达
  // 成、跨世留痕）。旧存档缺失时由注册表补 [] / 0 / [] /
  // false。
  eraRecords: { eraIdx: number; outcomeId: string; gained: number }[];
  eraShardBase: number;
  eraBiasOrigins: string[];
  cycleBroken: boolean;
  // 第 56 批（跨世）：主线收官——ascensionSeen 飞升专属剧
  // 情是否已呈（U-523：一生只呈一次）；pastRewritten 改写
  // 前世是否已达成（U-525：一次）；runesFound 已集祖符 id
  // （U-528：跨世收集、集齐 8 枚成道）；chroniclePages 掌
  // 门记事册已补页数 / chronicleLastLife 最近补页世号
  // （U-533：每世至多补一页）；climbPeakRealm 历世抵达的
  // 最高境界（U-535 爬升线进度）；keepsakeId / keepsake-
  // FromLife / keepsakeClaimed 上一世留下的信物（U-540：
  // 死亡当刻落定、下世凭信物寻回、单槽覆盖）；godFrag-
  // ments 已集神职碎片数 / godLastLife 最近集碎片世号 /
  // godSealed 是否已封神（U-541：每世至多一片）。旧存档
  // 缺失时由注册表补缺省。
  ascensionSeen: boolean;
  pastRewritten: boolean;
  runesFound: string[];
  chroniclePages: number;
  chronicleLastLife: number;
  climbPeakRealm: number;
  keepsakeId: string;
  keepsakeFromLife: number;
  keepsakeClaimed: boolean;
  godFragments: number;
  godLastLife: number;
  godSealed: boolean;
  // 第 57 批（跨世）：宗门去留与结算路线——betrayalRecords
  // 叛出/被逐记录数（U-164：惩罚记录进存档、再入任何门派
  // 时按条降阶准入）；sectRebuilds 宗门被灭/衰败后进入轮
  // 回结算的累计次数（U-054：查表得教训加成档、作用于
  // U-171 重建工程）；migrations 已选迁徙重建的累计次数
  // （U-055：查表得下一世新灵脉档）；intervalGiftTier 已
  // 领过的死亡间隙赠礼最高档下标（U-079：每档一生一次）。
  // 旧存档缺失时由注册表补 0。
  betrayalRecords: number;
  sectRebuilds: number;
  migrations: number;
  intervalGiftTier: number;
  // 第 58 批（跨世）：血脉谱系账（U-030/U-036/U-245）与传
  // 人接力账（U-106，null = 无传人接棒）。旧存档缺失时由
  // 注册表补空谱系 / null。
  bloodline: BloodlineState;
  heirRelay: HeirRelayState | null;
  // U-432：借尸转生凭据单槽（见 CorpseCredential）——null =
  // 当前没有未使用的凭据。探索取得、本世内持有并跨死亡保
  // 留到轮回结算；轮回落定时清槽（选借尸则消耗、不选则作
  // 废）。旧存档缺失时由存档字段注册表补 null。
  corpseCredential: CorpseCredential | null;
  // U-347：地牢速通单人榜（跨世）：历世最佳成绩与累计完成程数
  // （通关与中途收场都记一程，陨落于地牢内不记）。旧存档缺失
  // 时由存档字段注册表补 null / 0（从未下过地牢，与新档同口
  // 径），轮回不清零。
  dungeonBest: { score: number; lifeNo: number; floors: number; months: number } | null;
  dungeonRuns: number;
  // U-435：金手指门闩永久解锁标记（推演/预知类能力统一门闩，
  // 当前覆盖 U-433 寿元回溯，能力键 retrocognition）——第一
  // 世年满配置 unlockAgeYears 岁（16）时由 syncRetroGate 一
  // 次性置 true 并记一条觉醒叙事日志，此后随魂长驻、轮回不
  // 清零（第二世起开局即解锁）。旧存档缺失时由存档字段注册
  // 表按当刻角色现算补值：已达解锁条件者直接补 true（行为
  // 与改前一致、不补记日志），未达者补 false。
  retroUnlocked: boolean;
  // U-423：亲手埋宝单槽（见 SelfBuriedTreasure）——null = 当前没
  // 有未取回的亲手埋宝。跨世保留（轮回不清零），旧存档缺失时
  // 由存档字段注册表补 null。
  selfBuried: SelfBuriedTreasure | null;
  // U-424：道蕴珠单槽（见 DaoyunBead）——null = 当前没有未寻
  // 回的道蕴珠。与 selfBuried 分槽并存、互不占用；跨世保留
  //（轮回不清零），旧存档缺失时由存档字段注册表补 null。
  daoyunBead: DaoyunBead | null;
  // U-043：死前埋宝单槽（见 DeathCache）——null = 当前没有未
  // 取回的死前埋宝。与 selfBuried（在世亲手埋宝）分槽并存：
  // 死前埋宝在轮回结算期由陨落者亲手定地点、把行囊资源
  // （灵石/丹药/矿石）成批藏入，跨世保留（轮回不清零），
  // 旧存档缺失时由存档字段注册表补 null。
  deathCache: DeathCache | null;
  birthDraw: BirthDraw | null; mainline: Mainline;
  // U-322：本世开始时的主线碎片累计基线——轮回结算时本世新集碎片数
  // = mainline.shards − 本值，结算后在 buildReincarnation 里推进到
  // 当时的 mainline.shards，成为下一世的基线。memoryKept 的 +2 碎片
  // 在 reincarnate 里于结算之后发放，故计入下一世的新集数。旧存档
  // 缺失时以读入当时 mainline.shards 作为基线兜底、不追溯发放（见
  // savefields.ts 注册表 make）；新存档初始基线为 0。
  shardsAtLifeStart: number;
  // U-002 轮回点：跨世主货币（D-1 已定），与传承点分工——传承点只赎
  // 装备/功法，轮回点用于开局分配（提升初始属性、重置初始天赋与
  // 灵根），两者不混用、不互换。每次轮回结算按评级档位发放（配置表
  // content/reincarnation-points.json）。旧存档缺失按 0 点兜底。
  reincarnationPoints: number;
  // U-002：已分配待降生生效的初始属性加成（未分配时为 null）。
  birthBoost: BirthBoost | null;
  // #60 修复：本世在世期间经 allocatePoints 中途分配落到当前角色
  // 四维上的点数（按属性分记）——在世退点只能退回这一份记录里的
  // 点数，降生时由 birthBoost 生效的点数不在此列、不可在世退回。
  // 随本世而生：defaultState / createCharacter / reincarnate 恒置
  // 全 0；旧存档缺失时由存档字段注册表补全 0（本世未中途分配过）。
  lifeAlloc: BirthBoost;
  // U-021：已购待降生生效的「再战天道」强化项 id 列表（配置表 boons）：
  // 轮回点在开局买下、降生时一次性生效并清空；与 birthBoost（四维
  // 属性）分开记账，花费同走轮回点池。旧存档缺失按空列表兜底。
  birthBoons: string[];
  // U-392 签到图鉴：跨世收集记录——历世签到过的签到点 id 清单（收
  // 录发生在签到结算当刻，loadState 另把本世已签列表并入兜底），
  // 轮回不清空；图鉴只记清单与档位（档位在配置表 tiers），不设图
  // 鉴货币、不影响任何结算。旧存档缺失按空列表兜底。
  signInCodex: string[];
  // U-086 知识图鉴（跨世，轮回不清零）：学过的功法永久收录，键 =
  // 功法 id、值 = { mastered 是否曾精通, imprint 精通印记强度 }。
  // 收录发生在学会当刻（recordTechniqueLearned），精通标记在臻至
  // 精通当刻同步（gainTechniqueProficiency）；旧存档缺失补 {}，
  // 且 loadState 把当前角色已学/已精通的功法回填进来（见
  // backfillKnowledgeCodex）。游戏内不存在独立的丹方知识对象
  // （炼丹走通用产出、无配方收录），故图鉴本期只收功法。重学加
  // 成按印记强度 t 换算（U-614 连续模型：参数在配置表
  // technique-mastery.json，换算在 imprintValuesFor；印记随轮回
  // 结算衰减/回满，最低 0、永不遗忘）。
  knowledgeCodex: Record<string, KnowledgeCodexEntry>;
  // U-080 知识即进度 · 情报图鉴（跨世）：与敌手交过手即摸清其
  // 作息与弱点，记入此表（键 = 敌手 id），轮回不清零、只增不
  // 删；再遇该敌手时斗法卡明示情报（文案在 enemy-intel.json）。
  // 情报只是进度本身，不改任何判定数值。旧存档缺失由注册表
  // 补 {}（从未交手，与新档同口径）。
  intelCodex: Record<string, IntelEntry>;
  // U-393 封印之蛋收集（跨世）：已拾蛋清单 / 累计拾取数 / 已换得
  // 的遗藏线索 / 已被线索指过的既有遗藏 / 线索标出的无主遗藏方
  // 位。轮回不清空；旧存档缺失由注册表补空状态。
  sealedEggs: SealedEggState;
  // U-573 种子化随机：单调递增的操作序号，拼进种子字符串（见 rngForNext）。
  // 每次取随机实例时 +1 并随存档持久化；同一存档从同一序号重放同一操作，
  // 必得同一结果。旧存档缺省 0。
  rngSeq: number;
  // U-574 PRNG 状态保存与恢复：随机流位置的显式存档形态——种子标识
  // （save:<存档ID>）+ 当前序号 seq。落盘时由 rngSeq 快照而成
  // （snapshotRngState），读入时以其 seq 恢复 rngSeq（restoreRngState），
  // 中途退出重进后随机序列不断档、不再「刷新重掷命运」。旧存档没有
  // 此字段（注册表补 null），按 rngSeq 原有规则兜底、不报错。
  rngState: RngStreamState | null;
  // U-438：跨世世界历累计月数（历世已完结月份之和）——轮回
  // 不清零：轮回落定（reincarnate 写前世记录）时把本世
  // totalMonths 累加进来，此后世界累计月数 = worldMonths
  // + 本世 character.totalMonths，世界年 = floor(累计月数
  // / 12) + 1（worldYearOf）。与 character.totalMonths 的
  // 本世口径严格区分：totalMonths 每世自降生重新起算、
  // worldMonths 只增不减。旧存档缺失时由存档字段注册表
  // 按 Σ(各前世享年 × 12) 推导（前世部分按整年近似、每
  // 世尾差小于一年，本项上线后按 totalMonths 精确累计）。
  worldMonths: number;
  // U-438：百年妖兽之乱推演状态（见 BeastTideState）——跨
  // 世保留：预警/备战/大灾都挂世界历，角色在某世死亡不
  // 重置周期（备战计数随本轮周期走、大灾结算后清零）。
  beastTide: BeastTideState;
  // U-440：跨轮回量劫链状态（见 CalamityChainState）——跨
  // 世保留：本世所处量劫环由它决定（降生明示 + 角色页常
  // 驻标记 + 编年史留痕），轮回落定时推进一环并结算周期
  // 奖励；与 beastTide 的百年周期计数互不复用、互不耦合。
  calamityChain: CalamityChainState;
  // U-005 传家宝（跨世）：已取得的传家宝 id 清单（配置表
  // heirlooms.json）——凭实力达成条件后由 syncHeirlooms 在读
  // 档期授予并记日志，此后永久保留、轮回不清零；被动加成在
  // 每世降生时经 applyLineageBirthBonuses 落定。旧存档缺失时
  // 由存档字段注册表补 []（从未取得，读档同步按既有战绩补
  // 授——条件读的都是跨世累计量，补授即应得）。
  heirloomsOwned: string[];
  // U-006 轮回门票（跨世）：已征服区域（地点 id）清单——名
  // 册型区域驻地敌手全部曾被击败（情报图鉴 won）、Boss 型区
  // 域秘境 Boss 曾被击败即征服，此后每世凭票直入（免境界门
  // 槛、免赶路耗时）。轮回不清零；旧存档缺失时由存档字段注
  // 册表补 []（读档同步按既有战绩补票）。
  regionTickets: string[];
  // U-010 固定节点遗留（跨世单槽）：上一世（及更早未领的）
  // 遗物在轮回落定时自动存入村口土地庙的累计——矿石/丹药/
  // 鱼饵（灵石不入：U-326 已定灵石死后全清零）；到凡村土地
  // 庙即可整批取回，取回后清空。null = 庙里无存货。旧存档
  // 缺失时由存档字段注册表补 null（从未存过，与新档同口径）。
  nodeCache: NodeCacheStore | null;
  // 第 15 批（U-040）轮回青莲道果（跨世）：每世结束孕育一枚（配
  // 置表 talent-legacy.json），攒着花——提升下世灵根一档（U-040
  // 二选一之一，pendingRootBoost 标记待降生落定）或固化神通
  // （U-040 之二，功法图鉴直接精通固化）、或固化命格（U-035，
  // solidifiedDestinyId）。轮回不清零；旧存档缺失补 0。
  daoFruit: number;
  pendingRootBoost: boolean;
  // U-035 道果固化命格（跨世）：被固化的命格 id——降生时若未赎
  // 回道体，命格按此落定、不再另掷；空串 = 未固化。轮回不清零。
  solidifiedDestinyId: string;
  // U-034 成就固定天赋（跨世）：被固定的一项天赋 id——每世降生
  // 必带入（占天赋上限 3 的一格、不随轮回重抽）；空串 = 未固定。
  fixedTalentId: string;
  // U-033 成就抽奖天赋库（跨世）：抽奖抽中的天赋 id 清单——进
  // 轮回结算的天赋取舍候选（U-029 候选集扩入本库），玩家圈定
  // 才带入下一世。轮回不清零、只增不减。
  talentVault: string[];
  // U-033 已用抽奖次数（跨世）：可抽次数 = floor(历世轮回碑刻
  // 录总数 / 每抽所需刻录数) − 本字段，只增不减。
  lotteryDrawsUsed: number;
  // 第 17 批 U-052：存活年数折算的永久属性点累计（跨世）——每
  // 世结算按享年折算少量点数入池（配置表 reincarnation-extras
  // .json 的 survival：每 yearsPerPoint 年 1 点、总量封顶
  // maxTotalPoints），每世降生时按固定轮转顺序（战力→神识→
  // 机缘→体魄）均分落到新世四维上。旧存档缺失补 0（不追溯折
  // 算往世享年）。
  survivalAttrTotal: number;
  // 第 17 批 U-007：轮回通天塔（跨世）——towerFloor 为已闯过的
  // 最高层（0 = 未入塔），towerPower 为「百世修为」积累（每世
  // 结算生成时把本世累计修为 totalCultivation 累加进来，只增
  // 不减），闯层门槛与奖励全在配置表。旧存档缺失补 0（百世修
  // 为自本项上线后起算，不追溯往世）。
  towerFloor: number;
  towerPower: number;
  // 第 18 批 U-019：七重天机段位（跨世）——已达到过的最高段位
  // 序号（1–7）；段位本身由世数 + 碑刻数现算（tianjiTierFor），
  // 本字段只记历史最高（晋升礼包按它发放、只发一次）。旧存档
  // 缺失补 1（自一重起算，晋升在下一次结算时按现算补发）。
  tianjiTier: number;
  // 第 18 批 U-026：死亡解锁新开局池（跨世）——已解锁的条目 id
  // 清单（配置表 rebirth-paths.json 的 deathUnlocks）；解锁的出
  // 身/命格自此进入降生抽选池。旧存档缺失补空清单（不追溯往
  // 世死法，下一次结算起按新死法解锁）。
  deathUnlocks: string[];
  // 第 18 批 U-025：承世玉套装当前搭配（跨世）——已佩的被动
  // id 清单，总价不得超过点数预算（层数 × 每层点数、封顶，
  // 配置表）；每世可在结算期（中转区）重配，降生时按搭配落定
  // 开局加成。旧存档缺失补空清单（未佩任何被动）。
  jadeLoadout: string[];
  // 第 19 批 U-053：镇族器物（跨世）——是否已留下镇族铜镜：
  // 首次轮回结算生成时留下（buildReincarnation），此后每世降
  // 生由它授法/解锁少量传承（配置表 legacy-paths.json 的
  // clanRelic）。旧存档缺失补 false（下一次结算生成时留下）。
  clanRelicOwned: boolean;
  // 第 19 批 U-061：轮回信物（跨世）——是否已买下轮回书：结
  // 算期一次性以传承点买下（buyReincarnationBook，价在降生落
  // 定时扣），此后每逢轮回按配置夹带清单把陨落者行囊的一部
  // 分丹药/矿石/鱼饵直接带入新世（先于土地庙寄存扣除）。旧
  // 存档缺失补 false（未买）。
  reincarnationBookOwned: boolean;
  // 第 19 批 U-066：本命法宝吞噬进阶点数（跨世）——键 = 法宝
  // id、值 = 累计吞噬点数（档位由点数派生，devourTierFor-
  // Points）；法宝随轮回带走时进阶不失，换宝则各记各的。旧
  // 存档缺失补 {}（从未吞噬过）。
  artifactDevour: Record<string, number>;
  // 第 20 批 U-090：全记忆机会余量（跨世）——整个存档共
  // REVIVAL_PATHS.fullMemoryChances 次，轮回结算时可指定用在
  // 某一次轮回上（用一次减一、用完按 Q12 判定）。旧存档缺失
  // 时由存档字段注册表补满额（从未用过，与新档同口径）。
  fullMemoryChances: number;
  // 第 21 批 U-082：生死簿录名册（跨世）——每世轮回时在望乡
  // 台把本世因果清单里众生之名录入（同名只录一次、锚定不
  // 删），累计录名数决定反哺档（配置 bookTiers）。旧存档缺
  // 失补 []（从未录名、不追溯补录往世因果）。
  bookRoster: { name: string; kind: string; lifeNo: number }[];
  // 第 21 批 U-083：已找回的失物 id 集（跨世）——找回即拼回
  // 一段前世身份（身份段文案在配置表里，集齐 = 完整前世身
  // 份）；每世失物优先从未找回里掷。旧存档缺失补 []。
  identityFound: string[];
  // 第 21 批 U-088：玉简等级（跨世，魂养之物随魂走）——0 =
  // 未持有，1..N 按配置 jadeSlip.levels；在坊市按级买/升，
  // 死于走火入魔时碎简归 0（损坏规则见配置与 buildReincar-
  // nation）。旧存档缺失补 0。
  jadeSlipLevel: number;
  // 第 22 批 U-092：未验碎片暂存（跨世）——获得的记忆碎片先
  // 按配置概率掷真伪三态：真片即时计入主线（mainline.shards
  // 只数真片与已拼合的残片），残缺片（broken）暂存于此、验
  // 明拼合后才计入，伪片（fake）暂存于此、验明即揭穿丢弃、
  // 永不计入 9 枚集齐数。旧存档缺失补 {0,0}（从未积压未验
  // 碎片；往世已入账的碎片全是真片口径、不追溯改判）。
  shardPending: { broken: number; fake: number };
  // 第 22 批 U-095：转世道书残页（跨世单件）——每世轮回结
  // 算时按陨落者止步境界刷新（未达首档则无残页、旧残页随之
  // 散去），降生时落到新世角色的 daoBookDcDown 并清空。旧
  // 存档缺失补 null（无残页）。
  daoBookPage: DaoBookPage | null;
  // 第 23 批 U-101：已折算过的知识量（跨世）——知识图鉴的
  // 知识量（收录数 + 精通数）只有超出此计数器的部分才在轮
  // 回结算时折轮回点，同一份知识永不重复折算（Q29 防膨
  // 胀）。旧存档缺失补 0（往世图鉴按未折算起算，首结小额）。
  knowledgeCountedUnits: number;
  // 第 23 批 U-102：跨世底牌「洞玄之眼」等级（跨世）——每
  // 世开局保留、不随轮回清零；每世结算至多成长 1 级（须本
  // 世止步境界达标），等级给探索检定与隐藏发现加成。旧存
  // 档缺失补 0（尚未觉醒底牌）。
  trumpCardLevel: number;
  // 第 24 批 U-119：封存修为槽（跨世单槽）——某世结算选定封
  // 存后，陨落者总修为的配置比例封入此槽（amount 点、记来
  // 源世 fromLifeNo）；后续任一世修至配置境界时由 syncSeal-
  // edCultivation 接力寻回入账并清槽，中途陨落不丢（接力本
  // 色：寻不回就一直封着、等再下一世）。null = 槽空。旧存
  // 档缺失补 null（从未封存过）。
  sealedCultivation: { amount: number; fromLifeNo: number } | null;
  // 第 25 批 U-108/U-118：家族庄园（跨世）——points 为累计建
  // 设点（等级由配置门槛派生、只升不降），stonesIn/cultIn 为
  // 两条投入通道的累计原值（对账用：U-118 死前灵石 / U-108
  // 结算转化修为）。庄园惠及所有后代：降生起始灵石与在世修
  // 炼收益按等级加成。旧存档缺失补全零（未建庄园）。
  manor: { points: number; stonesIn: number; cultIn: number };
  // 第 25 批 U-117：蓝图解锁进度（跨世）——键为蓝图条目 id，
  // 值 found（已得蓝图、待解锁）/ unlocked（已解锁、入共鸣
  // 池）；未入表的条目即未得蓝图。旧存档缺失补空表。
  blueprints: Record<string, string>;
  // 第 26 批 U-125：永久属性池（跨世）——points 为未分配点
  // 数（每世结算按总修为折入、单世封顶），might/speed/
  // guard/spirit 为四维已分配点数（轮回全保留、境界仍按一
  // 成折损——二轨并行正是本项的结构）。旧存档缺失补全零。
  permPool: { points: number; might: number; speed: number; guard: number; spirit: number };
  // 第 26 批 U-111/U-112：星蕴星座（跨世）——points 为未点
  // 的星蕴点（每世结算按总修为折入、单世封顶），nodes 为
  // 节点 id → 已点等级；轮回时按 U-112 折损（只留 keepPct
  // 的等级、余下折传承点），重洗每世一次退 respecPct。
  // 旧存档缺失补全零/空表。
  starChart: { points: number; nodes: Record<string, number> };
  // 第 26 批 U-127：道经残卷持有数（跨世，随魂保留）——探
  // 索拾得（持有上限见配置），转世时可指定消耗一卷定向提
  // 升下一世。旧存档缺失补 0。
  daoScrolls: number;
}

// 第 22 批 U-095：道书残页快照——fromRealmIdx/fromRealmName
// 为留下残页那一世的止步境界，dcDown 为下一世突破难度直减
// （配置 daoBook.tiers 按境界定档），lifeNo 为留页之世。
export interface DaoBookPage {
  dcDown: number; fromRealmIdx: number; fromRealmName: string; lifeNo: number;
}

export function defaultSettings(): Settings {
  // 第一轮 Q1–Q5（2026-11-08）、第二轮 Q6–Q10（2026-11-11）与第三轮
  // Q11–Q14（2026-11-11）均已由用户确认定稿。
  return {
    q1: { value: "solo", confirmed: true },
    q2: { value: "waste_root", confirmed: true },
    q3: { value: "recommended", confirmed: true },
    q4: { value: "classic9", confirmed: true },
    q5: { value: "all", confirmed: true },
    q6: { value: "random", confirmed: true },
    q7: { value: "strict", confirmed: true },
    q8: { value: "d150", confirmed: true },
    q9: { value: "recommended", confirmed: true },
    q10: { value: "medium_hard", confirmed: true },
    q11: { value: "random_open", confirmed: true },
    q12: { value: "recommended", confirmed: true },
    q13: { value: "independent", confirmed: true },
    q14: { value: "all", confirmed: true },
    q15: { value: "duel_d150", confirmed: true },
    q16: { value: "light_mainline", confirmed: true },
    q17: { value: "stones_economy", confirmed: true },
    q18: { value: "social_full", confirmed: true },
    q34: { value: "per_system_dynamic", confirmed: true },
  };
}
export function defaultState(): GameState {
  return { settings: defaultSettings(), rulesLocked: false, character: null, lives: [], log: [], logSeq: 0, fragments: [], karmaLedger: [], sectStagnation: emptySectStagnation(), apprenticeBond: null, homestead: { claimed: false, facilities: {} }, daoField: { founded: false }, eternalPartner: null, spiritCompanion: null, npcSociety: emptyNpcSociety(), pastCohort: null, homeYard: emptyHomeYard(), estates: {}, frontier: emptyFrontier(), branches: emptyBranches(), camp: emptyCamp(), challenge: emptyChallenge(), ascension: emptyAscension(), sectLegacy: emptySectLegacy(), deathInterval: null, intervalCarry: {}, pastBonds: {}, perilNotes: {}, customRecipes: [], contractBeast: null, tameBeast: null, rescuedResidents: [], soulMentor: null, asymModes: {}, legacyAppearances: [], masterLegacy: null, witnessedLegends: [], travelDiary: [], clueLog: [], regretsRewritten: 0, breakthroughMemoriesSeen: [], corpseSite: null, seekCluesFound: [], eraRecords: [], eraShardBase: 0, eraBiasOrigins: [], cycleBroken: false, ascensionSeen: false, pastRewritten: false, runesFound: [], chroniclePages: 0, chronicleLastLife: 0, climbPeakRealm: 0, keepsakeId: "", keepsakeFromLife: 0, keepsakeClaimed: false, godFragments: 0, godLastLife: 0, godSealed: false, betrayalRecords: 0, sectRebuilds: 0, migrations: 0, intervalGiftTier: 0, bloodline: emptyBloodlineState(), heirRelay: null, corpseCredential: null, dungeonBest: null, dungeonRuns: 0, retroUnlocked: false, buried: [], selfBuried: null, daoyunBead: null, deathCache: null, reincarnation: null, preReincarnationSnapshot: null, birthDraw: null, mainline: { shards: 0, done: false }, shardsAtLifeStart: 0, reincarnationPoints: 0, birthBoost: null, lifeAlloc: { might: 0, sense: 0, fortune: 0, body: 0 }, birthBoons: [], signInCodex: [], knowledgeCodex: {}, intelCodex: {}, sealedEggs: emptySealedEggState(), rngSeq: 0, rngState: null, worldMonths: 0, beastTide: emptyBeastTideState(), calamityChain: emptyCalamityChainState(), heirloomsOwned: [], regionTickets: [], nodeCache: null, daoFruit: 0, pendingRootBoost: false, solidifiedDestinyId: "", fixedTalentId: "", talentVault: [], lotteryDrawsUsed: 0, survivalAttrTotal: 0, towerFloor: 0, towerPower: 0, tianjiTier: 1, deathUnlocks: [], jadeLoadout: [], clanRelicOwned: false, reincarnationBookOwned: false, artifactDevour: {}, fullMemoryChances: REVIVAL_PATHS.fullMemoryChances, bookRoster: [], identityFound: [], jadeSlipLevel: 0, shardPending: { broken: 0, fake: 0 }, daoBookPage: null, knowledgeCountedUnits: 0, trumpCardLevel: 0, sealedCultivation: null, manor: { points: 0, stonesIn: 0, cultIn: 0 }, blueprints: {}, permPool: { points: 0, might: 0, speed: 0, guard: 0, spirit: 0 }, starChart: { points: 0, nodes: {} }, daoScrolls: 0, capitalFund: 0, achievementPoints: 0, flags: {} };
}
export function realmsFor(s: Settings): RealmDef[] {
  return s.q4.value === "short5" ? SHORT_REALMS : CLASSIC_REALMS;
}
// 突破门槛公式在 U-563 检定配置表（checks.ts 的 CULTIVATION_THRESHOLD）
// 一处维护，此处只转发，数值逐字不变。
export function threshold(realmIdx: number, stageIdx: number): number {
  return cultivationThresholdFor(realmIdx, stageIdx);
}
export function realmText(c: Character, s: Settings): string {
  const r = realmsFor(s)[Math.min(c.realmIdx, realmsFor(s).length - 1)];
  return `${r?.name ?? "炼气"}·${STAGES[c.stageIdx] ?? "初期"}`;
}
export function weekKeyOf(d: Date): string {
  const y = d.getFullYear();
  const oneJan = new Date(y, 0, 1);
  const week = Math.ceil((((d.getTime() - oneJan.getTime()) / 86400000) + oneJan.getDay() + 1) / 7);
  return `${y}-W${week}`;
}
export function decayMult(count: number): number {
  return count <= 0 ? 1 : count === 1 ? 0.6 : count === 2 ? 0.35 : 0.15;
}
export function locUnlocked(c: Character, loc: LocationDef, tickets?: readonly string[]): boolean {
  // U-006 轮回门票：已征服区域凭票直入，免境界门槛（票在
  // GameState 上，调用方手边有 state 时传进来；不传则按无票
  // 口径，与改前逐字一致）。
  if (tickets && tickets.includes(loc.id)) return true;
  const realmGate = loc.id === "realm" && c.lifeNo >= 2 ? 0 : loc.minRealm;
  return c.realmIdx >= realmGate;
}
// U-417：境界解锁推导——按角色当前境界序号查解锁表（content/
// realm-unlocks.json），不读任何存档字段；突破跨档后即时生效。
// 与 locUnlocked 并存：locUnlocked 管地点旅行可达性（U-400），
// 本函数管系统入口节奏（U-417）。
export function entryUnlockedFor(c: Character, entryId: string): boolean {
  return realmEntryUnlocked(c.realmIdx, entryId);
}
// 属性天赋加分表在 U-563 检定配置表（checks.ts 的 ATTR_TALENT_POINTS，
// 每级 +extraPointsPerLevel.attrTalent）一处维护，此处只转发。
export function talentBonus(c: Character, kind: "might" | "sense" | "fortune" | "body"): number {
  return talentAttrBonus(c.talentIds, kind);
}
export function attrOf(c: Character, attr: string): number {
  const base = attr === "might" ? c.might : attr === "sense" ? c.sense : attr === "fortune" ? c.fortune : c.body;
  return base + talentBonus(c, attr as "might" | "sense" | "fortune" | "body");
}
export function lifeGrade(c: Character): string {
  const score = c.realmIdx * 4 + c.stageIdx + Math.floor(c.totalCultivation / 400);
  return score >= 14 ? "S" : score >= 9 ? "A" : score >= 5 ? "B" : "C";
}

// U-596：存档读写走存储抽象层（storage.ts 的 SaveStorage）——本函数
// 只负责把槽位里的字符串解析成 GameState 并做旧存档迁移，存储层
// 不碰数据结构；槽位无数据与改前「无 id=1 行」一致，回默认状态。
// U-598：旧存档迁移的缺省补值全部走存档字段注册表（savefields.ts）
// ——每个可持久化字段在注册表登记一行（路径 + 补值工厂），本函数只
// 做两件注册表外的事情：设定与默认值的合并（merge 迁移）、旧轮回
// 结算结构的失效（结构迁移，不是补值）。补值的字段、取值与应用
// 顺序和注册前的散写 ??= 逐字一致，存档内容与键序不变；新增可
// 持久化字段只在注册表加一行即自动获得迁移与覆盖核查。
export async function loadState(ctx: Ctx): Promise<GameState> {
  const raw = await saveStorageFor(ctx).read(GAME_SLOT);
  if (raw === null) return defaultState();
  try {
    const parsed = JSON.parse(raw) as GameState & { settings?: Partial<Settings> };
    if (!parsed.settings) return defaultState();
    // 旧存档迁移：补齐新增的设定与字段（不改动既有角色与记录）。
    // 设定合并（注册表 settings 项的 merge 迁移）：默认值在前、存档值覆盖。
    const d = defaultSettings();
    parsed.settings = { ...d, ...parsed.settings } as Settings;
    // 其余字段的缺省补值全部由注册表驱动：第二轮的 fragments/buried、
    // 第三轮的命格/宗门/牌堆、第四轮的主线与 Q15–Q18 新字段、U-573
    // 的 rngSeq 等都在 savefields.ts 登记，顺序与改前一致。
    applySaveFieldDefaults(GAME_SLOT, parsed, { currentWeekKey: weekKeyOf(new Date()) });
    // U-388：委托板板面补齐（派生展示状态：张贴数不足时从可接池种
    // 子化补贴；已张贴/已接/已达成的委托一字不动，角色已陨落时不补）。
    ensureCommissionBoard(parsed);
    // U-389：限时帖到期结算 + 板面补齐（同为读档期派生处理：先按
    // 当前天序结算超时失败与挂帖过期——声望与计数就此落定，随本
    // 次读档之后的任一动作存档一并持久化；再补齐板面。角色已陨
    // 落时两步都跳过，本世限时帖随轮回清空、不跨世追罚）。
    // U-610：结算前先把旧存档按年口径的限时帖时钟换算成新天序
    // （剩余时间保全、不直接判超时，见 migrateTimedClock）。
    migrateTimedClock(parsed);
    settleTimedEvents(parsed);
    ensureTimedBoard(parsed);
    // U-359：约战到期结算（战书过期作废 / 爽约扣声望），与限时帖
    // 同为读档期派生处理；角色已陨落时 settleDuel 自行跳过。
    settleDuel(parsed);
    // U-390：日常委托按批刷新（读档期派生处理：本批已过期即整批
    // 换新——上批未办妥的就此作罢、不惩罚、无声望变动；角色已陨
    // 落时不刷新，本世日常委托随轮回清空）。
    // U-611：刷新前先把旧存档按年龄口径的 dayAge 对齐成累计月份
    // 口径的 batchMonth（当前批次保留、不连刷，见 migrateDailyClock）。
    migrateDailyClock(parsed);
    ensureDailyBoard(parsed);
    // 第 12 批：家族收集任务与任务大厅的读档期派生处理——先结算
    // 进行中任务的到期（家族任务过期回榜不记败、大厅任务过期记
    // 失败并回榜），再把榜面按配置表序补齐；角色已陨落时跳过。
    settleFamilyHerb(parsed);
    ensureFamilyHerbBoard(parsed);
    settleHallTasks(parsed);
    ensureHallBoard(parsed);
    // U-408：单轮目标候选补齐（读档期派生处理，与委托板面同口径：
    // 无当前目标且候选缺失/失效时种子化随机补足 candidateCount 个
    // 不重复候选；已有当前目标或候选完好时一字不动，角色已陨落时
    // 不补——本世目标随轮回清空）。
    ensureRoundGoalCandidates(parsed);
    // U-618：本命法宝门槛读档对齐——旧存档的持有法宝若未达新门槛，
    // 在此封存（收回加成、法宝保留，日志说明一次）；已达门槛的不受
    // 影响。与其余读档期派生结算同口径：结果随本次读档之后的任一
    // 动作存档一并持久化，getState 只读响应一致、不重复落账。
    if (parsed.character) syncArtifactGate(parsed, parsed.character);
    // U-435：金手指门闩读档对齐——旧存档的解锁标记已由注册
    // 表按当刻角色现算补值（已达条件者补 true、不记日志）；
    // 此处只处理「补值后仍未解锁、但读档时恰已达条件」的边
    // 界（与 syncArtifactGate 同口径：结果随本次读档之后的
    // 任一动作存档一并持久化，getState 只读响应一致）。
    syncRetroGate(parsed);
    // 第 21 批 U-089：记忆觉醒读档对齐（与 syncRetroGate 同口
    // 径）——注册表已按当刻角色现算补值（已觉醒者补 true、不
    // 记日志）；此处只处理构造档（幼龄角色导入后恰已跨龄）
    // 的边界，结果随本次读档之后的任一动作存档一并持久化。
    syncMemoryAwakening(parsed);
    // 第 23 批 U-099：陨丹解除读档对齐（与 syncMemoryAwaken-
    // ing 同口径）——构造档/旧档在读档时恰已达解除条件者，
    // 在此落定解除，结果随本次读档之后的任一动作存档持久化。
    syncFatePill(parsed);
    // 第 24 批 U-119：封存修为寻回读档对齐（同 syncFatePill
    // 口径）——旧档/构造档在读档时恰已达寻回境界者在此落定。
    syncSealedCultivation(parsed);
    // 第 42 批 U-283：洞府离线修为读档对齐（同 syncSealed-
    // Cultivation 口径）——按上次读档至今的现实离线时长一次
    // 性结算修为并刷新时间锚点，结果随本次读档之后的任一动
    // 作存档一并持久化。
    syncCaveOffline(parsed);
    // 第 45 批 U-321：成就读档对齐（同 syncCaveOffline 口
    // 径）——按本世真实行为核对成就池、新点亮入跨世成就
    // 点池，结果随本次读档之后的任一动作存档一并持久化。
    syncAchievements(parsed);
    // 第 61 批 U-584：flag 字典读档对齐（同 syncAchievements
    // 口径）——按源字段整段重算派生 flag、自著 story.* 按世
    // 号保留，结果随本次读档之后的任一动作存档一并持久化。
    syncFlags(parsed);
    // 第 27 批 U-129：魔化分支读档对齐（同 syncSealedCulti-
    // vation 口径）——构造档/旧档在读档时倾向恰已盈满者，
    // 在此摆出魔化分支待决事件。
    syncDemonBranch(parsed);
    // U-391：地点签到读档期触发——角色此刻正站在某个本世未签过的
    // 签到点上（旧存档升级前就站在坊市/山门/秘境、或上一动作落盘
    // 前已抵达）即当场签到发奖（settleSignInHere，与限时帖到期结
    // 算同一「读档期派生结算」口径：结果随本次读档之后的任一动作
    // 存档一并持久化，getState 只读响应一致、不重复落账）；旅行抵
    // 达新地点走不到读档这一步，由 travel 动作在抵达尾巴里再调
    // 一次。角色已陨落时不触发。
    settleSignInHere(parsed);
    // U-392：签到图鉴收录兜底——把本世已签列表并入跨世图鉴（收录
    // 本在签到结算当刻完成，见 settleSignInHere；此处并入只覆盖
    // U-392 上线前已签到过的旧存档：只补记录、不发任何奖励，与
    // U-322「旧存档不追溯发放」口径一致）。读档期不发故地重游小
    // 奖（settleSignInHere 的 viaTravel 缺省为否），反复读档不刷奖。
    if (parsed.character?.signIns) {
      for (const id of parsed.character.signIns.done) {
        if (!parsed.signInCodex.includes(id)) parsed.signInCodex.push(id);
      }
    }
    // U-086：知识图鉴回填——U-086 之前（或图鉴字段缺失）的旧存档，
    // 当前角色已学/已精通的功法并入图鉴（只补记录、不发加成，本
    // 世进度不动；口径见 backfillKnowledgeCodex）。与签到图鉴兜
    // 底同为读档期派生处理，结果随后续动作存档一并持久化。
    backfillKnowledgeCodex(parsed);
    // 第 14 批：U-005 传家宝授予同步 + U-006 名册型轮回门票同步
    // ——条件读的都是跨世累计量（图鉴胜场/精通/碎片/世数），旧
    // 存档读入时按既有战绩补授补票（应得即得、不追溯其他奖
    // 励）；幂等，授予后入清单、二次读档不重复记日志。
    syncHeirlooms(parsed);
    syncRegionTickets(parsed);
    // U-270：关系递减月份回填——旧存档的关系没有 lastBondMonth/
    // decayAnchorMonth（或早期补值误填 0），在此按角色当前累计
    // 月份对齐：递减只从读档这一刻起算空闲，绝不追溯既往（角
    // 色降生时累计月份已近两百，合法互动月份永不为 0，故 ≤0
    // 恒为未初始化）。幂等，读档期派生处理。
    backfillRelationMonths(parsed);
    // U-626：功法层数读档迁移——当前角色 techProgress 里仍带旧
    // prof（0–100 熟练度）的条目按比例换算改写为 points（层数口
    // 径），已精通的修满；图鉴与印记不动。幂等，与图鉴回填同为
    // 读档期派生处理，结果随后续动作存档一并持久化；导入存档同
    // 经 loadState、一并覆盖。
    migrateTechProgressLayers(parsed);
    // 第 25 批 U-116：破境丹品质分账读档对账——旧存档无分账
    // 字段（注册表补全零），既有破境丹经 syncBrkTiers 全数归
    // 下品（与改前行为一致）；新档的分账漂移（通用通道增减
    // 总数）同样在此归账。幂等。
    if (parsed.character) syncBrkTiers(parsed.character);
    // U-438：百年妖兽之乱读档对齐——世界历已进入预警年/大
    // 灾年而推演尚未记账的（旧存档升级、轮回落定的世界历
    // 推进跳过了预警年等情形），在此按当前世界年补记排队
    //（与限时帖到期结算同为读档期派生处理：只记账排队、
    // 不呈现，呈现仍走 saveState 的落盘挂点；结果随本次
    // 读档之后的任一动作存档一并持久化）。幂等：已预警/
    // 已处置的周期一字不动。
    settleBeastTideYear(parsed);
    // U-574：以存档里的显式 PRNG 流位置恢复序号——有 rngState 时以
    // 其 seq 为准（restoreRngState），无 rngState 的旧存档保留注册表
    // 补出的 rngSeq 原值按原有种子规则兜底，均不报错。
    restoreRngState(parsed);
    // 第三轮迁移：旧轮回结算（originChoices/talentChoices 结构）作废重抽。
    // 这是结构失效而非缺省补值，留在本处明示（注册表 reincarnation
    // 项注有此项特殊迁移）。
    const reAny = parsed.reincarnation as (Reincarnation & { originChoices?: unknown }) | null;
    if (reAny && reAny.originChoices !== undefined) parsed.reincarnation = null;
    return parsed as GameState;
  } catch {
    return defaultState();
  }
}
// U-596：序列化在本层完成（JSON.stringify 与改前逐字一致），写槽位
// 的事交给存储层；槽位隔离（游戏存档不覆盖报错记录行）由存储层的
// 行 id 限定保证，见 storage.ts。
export async function saveState(ctx: Ctx, state: GameState): Promise<void> {
  // U-410：落盘前先把排队中的年度事件补呈现（待决事件已解决、
  // 路线已走完时）——chooseOption 结算完待决事件的同一次落盘就
  // 会把年度事件摆出来，玩家在结算响应里紧接着就能看到，不丢
  // 不叠（排队标志在呈现当刻清零）。呈现只动内存态，随本次落盘
  // 一并持久化；无排队时一字不动。
  presentQueuedAnnualEvent(state);
  // U-438：年度事件补呈现之后再补大灾排队事件（同一落盘里
  // 年度事件先摆、大灾顺延到下一次落盘呈现，不吞不叠）。
  presentQueuedBeastEvent(state);
  // U-574：落盘前把随机流当前位置（种子 + 序号）显式快照进 rngState
  // 一并保存，下次读入时由 restoreRngState 按它恢复（见 loadState）。
  snapshotRngState(state);
  await saveStorageFor(ctx).write(GAME_SLOT, JSON.stringify(state));
  ctx.invalidateQueries();
}

export function pushLog(state: GameState, lifeNo: number, kind: string, text: string) {
  state.logSeq += 1;
  // U-018：记下当事角色当时的岁数（仅同世日志），供寿终逐年大事
  // 记按岁取要；跨世/无角色时不带 age，行为与改前一致。
  const c = state.character;
  const age = c && c.lifeNo === lifeNo ? c.age : undefined;
  state.log.unshift({ id: state.logSeq, lifeNo, kind, text, ...(age !== undefined ? { age } : {}) });
  state.log = state.log.slice(0, 80);
}

// 待决事件拦截提示（2026-11-18 自测修复）：有待决事件未处理时，各
// 动作的守卫不再静默返回——统一在此记一条明示原因的提示（先处理
// 待决事件），玩家点下按钮立刻能在编年史顶部看到为什么没生效。
// 返回 true 表示当前确有待决事件（调用方据此 saveState 后返回）。
export function notePendingEventBlock(state: GameState): boolean {
  const c = state.character;
  if (!c) return false;
  // U-415：渡劫进行中同属待决状态——雷劫未了之前诸事暂停，拦
  // 截口径与待决事件完全一致（本函数是各动作共用的守卫口，一
  // 并在此认渡劫，免得每个动作各写一份）。渡劫自身的推进动作
  //（tribulation）不经本守卫。
  if (c.tribulation) {
    const targetName = realmsFor(state.settings)[c.tribulation.targetRealmIdx]?.name ?? "";
    pushLog(state, c.lifeNo, "hint", `雷劫未了：你正渡${targetName}之劫（${c.tribulation.phase === "arrival" ? "雷劫来临" : c.tribulation.phase === "battle" ? "渡劫战" : "劫后结算"}），先了结此劫，再做其他事。`);
    return true;
  }
  // U-419：仙命待选同属待决状态——渡劫已胜、升境已定，只差选
  // 定仙命这最后一步，选完才算突破流程收尾；拦截口径与待决事
  // 件一致，选择动作（chooseImmortalFate）本身不经本守卫。
  if (c.pendingImmortalFate) {
    const targetName = realmsFor(state.settings)[c.pendingImmortalFate.targetRealmIdx]?.name ?? "";
    pushLog(state, c.lifeNo, "hint", `仙命待选：你刚踏入${targetName}境，天授仙命三选一尚未选定——先在修炼页的仙命面板里选定仙命，再做其他事。`);
    return true;
  }
  // 第 24 批 U-115：境界特性待选同属待决状态——与仙命同点摆
  // 出、排在仙命之后：仙命选完才轮到特性，选完才算突破收尾
  // （chooseRealmTrait 本身不经本守卫）。
  if (c.pendingRealmTraits) {
    const targetName = realmsFor(state.settings)[c.pendingRealmTraits.targetRealmIdx]?.name ?? "";
    pushLog(state, c.lifeNo, "hint", `境界特性待选：你刚踏入${targetName}境，道基凝出的特性三选一尚未选定——先在修炼页的特性面板里选定，再做其他事。`);
    return true;
  }
  if (!c.pendingEvent) return false;
  pushLog(state, c.lifeNo, "hint", `有待决事件未处理：先处理待决事件「${c.pendingEvent.title}」，了结之后再做这件事。`);
  return true;
}

// ---------- U-608 细时钟推进（全游戏唯一的时间推进口） ----------
// 累计月份 totalMonths 是细时钟主字段：推进月份后年龄按
// floor(totalMonths / monthsPerYear) 重新推导（满 12 个月进 1
// 岁）。所有行动耗时只从配置表 time-costs.json 取数（content.ts
// 的 TIME_COSTS / timeCostMonths / travelMonthsTo），行动点不得
// 再直接写 c.age += n。事件效果的 age 字段（单位仍是年）经
// advanceYears 换算成月份走同一口，年口径不变。U-609 起寿元结算
// 也走累计月份：checkDeath 按 totalMonths >= 寿元上限（月）判寿终。
export function advanceMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || !Number.isFinite(months) || months === 0) return;
  c.totalMonths += months;
  c.age = Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear);
  // U-435：金手指门闩挂同一时间推进口——第一世累计月份跨过
  // 解锁年龄（16 岁）的当刻即觉醒落定（置永久标记 + 一次性
  // 觉醒日志），与 U-409/U-410/U-416 的跨年挂点同口径。
  syncRetroGate(state);
  // 第 21 批 U-089：记忆觉醒挂同一时间推进口——年龄跨过觉醒
  // 门槛（配置 awakenAge）的当刻补记觉醒（与 syncRetroGate
  // 同口径：只在真跨过时记一条日志）。
  syncMemoryAwakening(state);
  // 第 23 批 U-099：陨丹解除挂同一时间推进口——境界/碎片在
  // 任一动作里达标后，下一次时间推进即落定解除（与 sync-
  // MemoryAwakening 同口径：只在真解除时记一条日志）。
  syncFatePill(state);
  // 第 24 批 U-119：封存修为寻回挂同一时间推进口——升境必经
  // 时间推进，达配置境界后的第一次推进即接力寻回。
  syncSealedCultivation(state);
  // 第 27 批 U-129：魔化分支挂同一时间推进口——入魔倾向在
  // 任一动作里攒满后，下一次时间推进即摆出魔化分支（不在
  // 加分当场摆，避免与斗法胜后抉择等在飞待决撞车）。
  syncDemonBranch(state);
  // U-409：年份推进挂点——累计月份跨入新的一年即在此结算年度
  // 行动点刷新（与年份推导共用同一信号）。本函数是全游戏唯一
  // 的时间推进口，故刷新只挂这一处：任何动作/效果推进月份都
  // 必然经过这里，不会漏刷也不会重刷（年份只增、settle 内按
  // 序号比较）。
  settleActionPointYear(state);
  // U-410：年度事件挂同一个跨年挂点，排在行动点刷新之后（定稿
  // 口径：同一次跨年里先刷新行动点、再排年度事件，互不干扰）。
  settleAnnualEventYear(state);
  // U-436：据点年度产出挂同一个跨年挂点，排在年度事件之后——
  // 每跨一年，每处已开辟据点按配置产出灵石 + 随机矿石（与
  // U-409/U-410 同一跨年信号、同一「每年恰一次」记账口径）。
  settleStrongholdYear(state);
  // U-438：百年妖兽之乱挂同一个跨年挂点，排在据点产出之后
  // ——按跨世世界历记账排队（预警/大灾），呈现走 saveState
  // 的落盘挂点（presentQueuedBeastEvent），与年度事件顺延
  // 共存、不吞不叠。
  settleBeastTideYear(state);
  // 第 28 批 U-140/U-135/U-136：自建门派维护、门下弟子月结
  // 算、宝地竣工挂同一时间推进口（顺序：先扣维护定欠费、再
  // 按欠费状态结弟子成长、最后看宝地竣工；三者全确定性、不
  // 掷骰，不挤任何既有种子序列）。
  settleOwnSectUpkeep(state, months);
  settleDisciplesMonths(state, months);
  // 第 37 批 U-237：同行者离队同步挂同一时间推进口（全确定
  // 性、不掷骰）：境界拉开过大或关系消散时在此落定。
  syncCompanion(state);
  settleTreasureBuild(state);
  // 第 32 批：设施竣工 / 重建宗门香火月入挂同一时间推进口
  // （全确定性、不掷骰，排在宝地竣工之后）。
  settleFacilityBuild(state);
  settleRuinedSectIncome(state, months);
  // 第 33 批：封神榜争斗消磨宗门声望挂同一时间推进口（锚
  // 点制、全确定性、不掷骰，排在重建宗门月入之后）。
  settleShelterStrife(state);
  // 第 34 批：宗门成长线声望月积 / 月度收支账（弟子俸禄与
  // 忠诚）/ 亲传徒弟成长挂同一时间推进口（全确定性、不掷
  // 骰，排在弟子月结与争斗消磨之后——先有产出落袋、再发俸）。
  settleSectLedger34(state, months);
  // 第 62 批：宗门天下月结（U-137 分堂 / U-138 粮仓堂主 /
  // U-139 品阶供奉 / U-143 基地 / U-149 镇派传功 / U-167·
  // U-189 外交回馈 / U-190 四方供奉 / U-205 小派供奉，全确
  // 定性、不掷骰，排在宗门账之后）。
  settleSectWorldMonths(state, months);
  // 第 63 批：宗门扩张月结（U-191 法宝供奉与教派声望 /
  // U-201 岛屿产出 / U-202 道场供奉与盟约 / U-203 仙朝产
  // 出与功绩 / U-204 天庭月俸与功绩，全确定性、不掷骰，
  // 排在宗门天下月结之后）。
  settleSectExpansionMonths(state, months);
  // 第 64 批：跨世长卷月结（U-224 灵物反哺 / U-284 家园
  // 产出 / U-285 跨世产业，全确定性）与世情推演（U-235，
  // 只走世界月快照种子），排在宗门扩张月结之后。
  settleCrossLifeMonths(state, months);
  tickNpcSociety(state);
  // 第 65 批：资源点月结（U-363，归属月产确定性、周期
  // 反扑只走只读快照种子），排在跨世长卷月结之后。
  settleResourceWarMonths(state, months);
  // 第 66 批：疆域资源点月结（U-451，已占资源点按月定
  // 额产出、全确定性），排在资源点月结之后。
  settleFrontierMonths(state, months);
  // 第 68 批：飞升后月结（仙界宗门净产仙晶 / 圣地复兴
  // 按月积，全确定性），排在疆域月结之后；未飞升不变。
  settleFinaleMonths(state, months);
  // 第 41 批：产业月结（U-276 商铺售货/维护费、U-277 矿脉月
  // 产/枯竭，全确定性、矿产随机只走只读快照种子，排在宗门账
  // 之后——先有宗门产出落袋、再结自家产业）。
  settleEconomyAssets(state);
  // 第 42 批：洞府产材料周期结（U-282，锚点制、全确定性、
  // 矿石品阶只走只读快照种子，排在产业月结之后）。
  settleCaveRealm(state);
  // 第 43 批：交易/钱庄月结（挂单成交与到期、拍卖跨期结算、
  // 活期利息，全确定性、随机只走只读快照种子，排在洞府产出之后）。
  settleTradeBank(state);
  // 第 44 批：坊市租金/宗门预算月结（U-301 黑河坊租金随宗门
  // 声望浮动、U-314 月度预算按分配执行，全确定性、不掷骰，
  // 排在交易月结之后）。
  settleMarketHall(state);
  // 第 51 批：副职行会月结（U-458 职位产出/工钱、U-459 作
  // 坊工匠工钱、U-460 契约生物协助/升级/跨世折算，锚点制、
  // 全确定性、不掷骰，排在坊市月结之后；无指派/未建作坊/
  // 无契约时逐字不触发）。
  settleCraftGuild(state);
  // 第 52 批：随身洞天灵气月积（U-468，锚点制、全确定性、
  // 不掷骰，排在行会月结之后；未获得洞天时逐字不触发）。
  settleCraftPaths(state);
  // 第 53 批：御兽跨世折损（U-485，每世首次月结时培育量保
  // 留一半、全确定性、不掷骰，排在洞天月积之后；无御兽时
  // 逐字不触发）。
  settleCraftDepth(state);
  // 第 45 批：副货币月结（U-316 神位俸禄/香火 + U-315 气运
  // 月积，全确定性、不掷骰，排在坊市月结之后）。
  settleSubCurrencies(state, months);
  // 第 29 批：驻地竣工 / 酒馆情报 / 强榜月结挂同一时间推进
  // 口（全确定性、不掷骰，排在宝地竣工之后）。
  settleGroundsBuild(state);
  settleTavernIntel(state, months);
  settleRankBoardMonthly(state);
  // U-416：灵力紊乱到期结算挂同一时间推进口——累计月份越过到
  // 期月份即消散（记一条日志并清零），不依赖任何动作类型。
  settleResonanceDisorder(state);
  // U-270：好感递减挂同一时间推进口末尾——按各段友好关系的空
  // 闲时长结算（锚点制，见 settleAffectionDecay），不依赖动作
  // 类型、不漏不重。
  settleAffectionDecay(state);
  // 第 35 批：社交生活月结（NPC 主动往来/同住情谊/委托逾期/
  // NPC 寿终）挂同一时间推进口末尾（全按关系逐条结算、随
  // 机只走只读快照种子，见 settleSocialLife35）。
  settleSocialLife35(state, months);
  // U-333：本命法宝翻盘充能恢复挂同一时间推进口末尾——锚点制
  // （每满配置月数恢复 1 点、封顶 chargeMax），不追溯、不重发。
  settleArtifactChargeRegen(state);
}

// U-333 翻盘充能恢复：锚点 artifactChargeMonth 起每满
// regenMonths 个月恢复 1 点充能（上限 chargeMax）；锚点只前移
// 已结算的整段，余月留待下次。无角色/已满时静默（不刷屏日志，
// 恢复满点时记一条编年史供对账）。
export function settleArtifactChargeRegen(state: GameState): void {
  const c = state.character;
  if (!c) return;
  const max = COMBAT_ARTS.turnaround.chargeMax;
  if (typeof c.artifactCharge !== "number" || !Number.isFinite(c.artifactCharge)) c.artifactCharge = max;
  if (typeof c.artifactChargeMonth !== "number" || !Number.isFinite(c.artifactChargeMonth)) c.artifactChargeMonth = c.totalMonths;
  if (c.artifactCharge >= max) { c.artifactChargeMonth = c.totalMonths; return; }
  const step = COMBAT_ARTS.turnaround.regenMonths;
  let gained = 0;
  while (c.artifactCharge < max && c.totalMonths - c.artifactChargeMonth >= step) {
    c.artifactCharge += 1;
    c.artifactChargeMonth += step;
    gained += 1;
  }
  if (gained > 0 && c.artifactCharge >= max) {
    pushLog(state, c.lifeNo, "artifact", `🌀 本命法宝灵光重聚：翻盘充能已恢复满格（${max} 点）——斗法落败时可再掰一次败势。`);
  }
}

// ---------- 第 41 批 U-278 产业链轮换系数 ----------
// 同一条链（灵田/灵鱼/商铺/矿脉）连续经营，每多连营一轮收
// 益按配置递减（下限封顶）；完成任一链的一个周期即把其余链
// 的连营清零（轮换回满系数）。系数只读当前连营数，结算点同
// 源：灵田收获加成、灵鱼售价、商铺月结、矿脉月结。
export function chainMultPctOf(c: Character, chain: string): number {
  const streak = c.chainStreaks?.[chain] ?? 0;
  const rot = ECONOMY_ASSETS.rotation;
  return Math.max(rot.floorPct, 100 - rot.decayPctPerStreak * streak);
}

/** 完成一条链的一个经营周期：该链连营 +1，其余链清零。 */
export function noteChainCycle(c: Character, chain: string): void {
  if (!c.chainStreaks) c.chainStreaks = {};
  for (const ch of ECONOMY_ASSETS.rotation.chains) {
    c.chainStreaks[ch.id] = ch.id === chain ? (c.chainStreaks[ch.id] ?? 0) + 1 : 0;
  }
}

// ---------- 第 41 批 U-276/U-277 产业月结（挂 advanceMonths） ----------
// 锚点制逐月结算、不漏不重：商铺按等级容量把上架库存按经营
// 溢价售出（轮换系数按当月连营），再扣维护费；矿脉按月产灵
// 石（只读快照种子逐月掷定）与概率矿石，枯竭进度逐月推进，
// 满 100 即枯竭除名。两链当月有产出则连营 +1 并清零其余链
// （被动月结与主动轮换同口径）；汇总一条日志，不逐月刷屏。
export function settleEconomyAssets(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  let produced = false;

  // U-276 商铺月结
  const shopLvl = c.shopLevel ?? 0;
  const shopDef = shopLvl > 0 ? shopLevelDef(shopLvl) : undefined;
  if (shopDef) {
    if (typeof c.shopAnchorMonth !== "number" || !Number.isFinite(c.shopAnchorMonth)) c.shopAnchorMonth = c.totalMonths;
    if (!c.shopStock) c.shopStock = { herbs: {}, pills: { heal: 0, cult: 0, brk: 0 } };
    let monthsSettled = 0, gross = 0, upkeepDueTotal = 0, units = 0, salesMonths = 0;
    while (c.shopAnchorMonth < c.totalMonths && monthsSettled < 600) {
      let capacity = shopDef.capacity;
      let monthGross = 0, monthUnits = 0;
      for (const h of HERB_GARDEN.herbs) {
        if (capacity <= 0) break;
        const have = c.shopStock.herbs[h.id] ?? 0;
        if (have <= 0) continue;
        const sell = Math.min(capacity, have);
        c.shopStock.herbs[h.id] = have - sell;
        monthGross += sell * Math.max(1, Math.round(h.sellBase * shopDef.pricePct / 100));
        monthUnits += sell; capacity -= sell;
      }
      for (const pk of ["heal", "cult", "brk"] as const) {
        if (capacity <= 0) break;
        const have = c.shopStock.pills[pk] ?? 0;
        if (have <= 0) continue;
        const sell = Math.min(capacity, have);
        c.shopStock.pills[pk] = have - sell;
        monthGross += sell * Math.max(1, Math.round(SHOP[pk].base * shopDef.pricePct / 100));
        monthUnits += sell; capacity -= sell;
      }
      if (monthUnits > 0) {
        // 第 64 批 U-312：商道路线给商铺毛利加成（非商
        // 道系数恒 100、与改前逐字一致）。
        // 第 66 批 U-469：成长路径经商擅长/其余修正同口径
        // 叠乘（未选擅长时系数恒 100、逐字一致）。
        gross += Math.floor(monthGross * chainMultPctOf(c, "shop") * tradePathMultPct(c) * (100 + growthPathPctOf(c, "trade")) / 1000000);
        units += monthUnits;
        salesMonths += 1;
        if (!c.chainStreaks) c.chainStreaks = {};
        c.chainStreaks.shop = (c.chainStreaks.shop ?? 0) + 1;
        produced = true;
      }
      const due = Math.min(shopDef.upkeep, c.stones + gross);
      upkeepDueTotal += due;
      c.shopAnchorMonth += 1;
      monthsSettled += 1;
    }
    if (monthsSettled > 0) {
      c.stones = Math.max(0, c.stones + gross - upkeepDueTotal);
      // 第 66 批 U-469：有成交的月份记经商路径经验（并行
      // 成长账；未卖货的月份不记）。
      if (salesMonths > 0) noteGrowthPathXp(state, "trade", salesMonths);
      if (units > 0 || upkeepDueTotal > 0) {
        pushLog(state, c.lifeNo, "shop", `🏪 商铺月结（${monthsSettled} 个月）：上架货卖出 ${units} 件、入账灵石 +${gross}，维护费 −${upkeepDueTotal}（铺子 ${shopLvl} 级${(c.chainStreaks?.shop ?? 0) > 0 ? `，连营 ${c.chainStreaks!.shop} 轮、轮换系数 ${chainMultPctOf(c, "shop")}%` : ""}${c.lifePath === "trade" ? `，商道路线交易加成 +${CROSS_LIFE.tradePath.bonusPct}% 已计入毛利` : ""}）。${units === 0 ? "这个月架上空空——没有货，铺子只出不进：把灵草/丹药上架（商铺区）才有进账。" : ""}`);
      }
    }
  }

  // U-277 矿脉月结
  if (c.mineVein) {
    const mine = ECONOMY_ASSETS.mine;
    let monthsSettled = 0, stonesGain = 0, oresGain = 0;
    while (c.mineVein && c.mineVein.anchorMonth < c.totalMonths && monthsSettled < 600) {
      const m = c.mineVein.anchorMonth;
      const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `mine:settle:${m}`, 0));
      const raw = mine.monthlyStonesMin + Math.floor(rng.next() * (mine.monthlyStonesMax - mine.monthlyStonesMin + 1));
      stonesGain += Math.floor(raw * chainMultPctOf(c, "mine") / 100);
      if (rng.next() * 100 < mine.oreChancePct) {
        const tiers = FORGE.tiers;
        const tier = tiers[Math.min(tiers.length - 1, Math.floor(rng.next() * tiers.length))]!;
        c.ores = { ...(c.ores ?? {}), [tier.id]: (c.ores[tier.id] ?? 0) + 1 };
        oresGain += 1;
      }
      if (!c.chainStreaks) c.chainStreaks = {};
      c.chainStreaks.mine = (c.chainStreaks.mine ?? 0) + 1;
      produced = true;
      c.mineVein.anchorMonth += 1;
      c.mineVein.depletion += mine.depletionPerMonth;
      monthsSettled += 1;
      if (c.mineVein.depletion >= 100) {
        pushLog(state, c.lifeNo, "shop", `⛏️ 矿脉枯竭：这条矿脉挖到第 ${monthsSettled} 个月上，矿苗断了——最后一个月产灵石后就此枯竭（累计产出见月结）。想再吃矿脉饭，去蛮荒野地重新探一条（购脉价 ${mine.buyCost} 灵石）。`);
        c.mineVein = null;
      }
    }
    if (monthsSettled > 0) {
      c.stones += stonesGain;
      pushLog(state, c.lifeNo, "shop", `⛏️ 矿脉月结（${monthsSettled} 个月）：产灵石 +${stonesGain}${oresGain > 0 ? `、矿石 +${oresGain}` : ""}${c.mineVein ? `，枯竭进度 ${c.mineVein.depletion}%` : ""}（连营 ${(c.chainStreaks?.mine ?? 0)} 轮、轮换系数 ${chainMultPctOf(c, "mine")}%）。`);
    }
  }

  // 轮换清零：本批有任一被动链产出，其余链连营清零（与
  // noteChainCycle 的主动轮换同口径；灵田/灵鱼的主动周期在
  // 各自收获点记账，不在此重复处理）。
  if (produced && c.chainStreaks) {
    if ((c.chainStreaks.shop ?? 0) === 0 && (c.chainStreaks.mine ?? 0) === 0) return;
    c.chainStreaks.farm = 0;
    c.chainStreaks.fish = 0;
  }
}

// ---------- 第 42 批 U-282 洞府产材料月结（挂 advanceMonths） ----------
// 锚点制按周期结算、不漏不重：洞府聚灵阵已升（caveLevel ≥ 1）
// 或已引灵脉（caveVeinLevel ≥ 1）时，每满一个产出周期产一
// 批材料（矿石走 ores 通道、灵草入行囊）——洞府自产材料供
// 炼丹/炼器，与 U-281 转化（消耗特殊资源换灵石/修为）分工
// 明确。产量按 U-280 空间等级放大；矿石品阶只走只读快照种
// 子（锚点月份），不取 rngSeq、零挤动。汇总一条日志。
export function settleCaveRealm(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  if ((c.caveLevel ?? 0) < 1 && (c.caveVeinLevel ?? 0) < 1) { c.caveProduceAnchorMonth = c.totalMonths; return; }
  if (typeof c.caveProduceAnchorMonth !== "number" || !Number.isFinite(c.caveProduceAnchorMonth)) c.caveProduceAnchorMonth = c.totalMonths;
  const p = CAVE_REALM.produce;
  const yieldMult = 1 + (c.caveSpaceLevel ?? 0) * CAVE_REALM.space.yieldBonusPctPerLevel / 100;
  let cycles = 0, oresGain = 0, herbsGain = 0;
  while (c.totalMonths - c.caveProduceAnchorMonth >= p.cycleMonths && cycles < 200) {
    const anchor = c.caveProduceAnchorMonth;
    const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `cave:produce:${anchor}`, 0));
    const oreN = Math.max(p.oreCount, Math.floor(p.oreCount * yieldMult));
    for (let i = 0; i < oreN; i++) {
      const tiers = FORGE.tiers;
      const tier = tiers[Math.min(tiers.length - 1, Math.floor(rng.next() * tiers.length))]!;
      c.ores = { ...(c.ores ?? {}), [tier.id]: (c.ores[tier.id] ?? 0) + 1 };
      oresGain += 1;
    }
    const herbN = Math.max(p.herbCount, Math.floor(p.herbCount * yieldMult));
    c.herbs = { ...(c.herbs ?? {}), [p.herbId]: herbCountFor(c, p.herbId) + herbN };
    herbsGain += herbN;
    c.caveProduceAnchorMonth += p.cycleMonths;
    cycles += 1;
  }
  if (cycles > 0) {
    const herbName = HERB_GARDEN.herbs.find((h) => h.id === p.herbId)?.name ?? p.herbId;
    pushLog(state, c.lifeNo, "shop", `🏯 洞府产出（${cycles} 个周期）：聚灵阵自行运转，从洞府灵脉里凝出矿石 +${oresGain}、采得「${herbName}」+${herbsGain} 入行囊${(c.caveSpaceLevel ?? 0) > 0 ? `（独立空间 ${c.caveSpaceLevel} 级：产出已按 +${CAVE_REALM.space.yieldBonusPctPerLevel * (c.caveSpaceLevel ?? 0)}% 放大）` : ""}——洞府自产的材料，供炼丹炼器使唤，不必事事去坊市买。`);
  }
}

// ---------- 第 42 批 U-283 洞府离线修为（读档对齐） ----------
// 玩家离线期间（两次读档之间的现实时间），洞府按离线时长
// 产修为：费率随灵脉层提升、总时长上限随空间等级提升（防
// 无限挂机，计划原文）；上线读档时一次性结算，只补修为、
// 不补灵石与事件。锚点 lastSeenAtMs 每次结算后刷新到当刻；
// 锚点缺失/非法（旧档迁移前）只立锚不补发（不追溯）。修为
// 入账走 U-070 每世上限钳制（clampLifeCultGain），与封存修
// 为寻回同口。挂 loadState（与 syncSealedCultivation 同口
// 径：结果随本次读档之后的任一动作存档一并持久化）。
export function syncCaveOffline(state: GameState): void {
  const now = Date.now();
  const c = state.character;
  const anchor = state.lastSeenAtMs;
  state.lastSeenAtMs = now;
  if (!c || c.dead) return;
  if ((c.caveLevel ?? 0) < 1 && (c.caveVeinLevel ?? 0) < 1) return;
  if (typeof anchor !== "number" || !Number.isFinite(anchor) || anchor <= 0) return;
  const off = CAVE_REALM.offline;
  const elapsedMs = now - anchor;
  if (elapsedMs < off.minMinutes * 60_000) return;
  const capHours = off.capHoursBase + (c.caveSpaceLevel ?? 0) * CAVE_REALM.space.offlineCapBonusHoursPerLevel;
  const hours = Math.min(capHours, elapsedMs / 3_600_000);
  const rate = off.cultPerHourBase + off.cultPerHourPerVeinLevel * (c.caveVeinLevel ?? 0);
  const raw = Math.floor(hours * rate);
  if (raw <= 0) return;
  const gain = clampLifeCultGain(state, c, raw);
  if (gain <= 0) return;
  c.cultivation += gain;
  c.totalCultivation += gain;
  pushLog(state, c.lifeNo, "cultivate", `🏯 洞府离线修为：你不在的这段时间（约 ${hours >= 1 ? `${Math.floor(hours)} 小时` : `${Math.max(1, Math.round(hours * 60))} 分钟`}），听涛洞府的聚灵阵一刻未停——灵气在阵中攒下又沉淀，化作修为 +${gain} 入账${gain < raw ? `（本世修为上限钳制下实入 ${gain} 点）` : ""}（费率 ${rate} 点/小时、离线封顶 ${capHours} 小时，只补修为、不补灵石与事件）。`);
}

// ---------- 第 43 批 U-291/U-293 交易物出入账（挂单/退单/成交/拍品共用） ----------
/** 第 43 批：某交易物当前持有数（herb 灵草 / pill 丹药 / ore 矿石宝骨 / fish 灵鱼 / goods 加工成品五通道）。 */
export function tradeHeldCount(c: Character, itemKind: string, itemId: string): number {
  if (itemKind === "herb") return herbCountFor(c, itemId);
  if (itemKind === "pill") return itemId === "heal" ? c.pills.heal : itemId === "cult" ? c.pills.cult : c.pills.brk;
  if (itemKind === "ore") return oreCountFor(c, itemId);
  if (itemKind === "fish") return c.spiritFish ?? 0;
  if (itemKind === "goods") return c.processedGoods?.[itemId] ?? 0;
  return 0;
}
/** 第 43 批：从行囊取出一件交易物（破境丹走 U-116 品质分账 consumeBrkPill 并带回所扣档位）；没有时 ok=false、状态不动。 */
export function tradeTakeItem(c: Character, itemKind: string, itemId: string): { ok: boolean; brkTier?: "low" | "mid" | "high" } {
  if (tradeHeldCount(c, itemKind, itemId) <= 0) return { ok: false };
  if (itemKind === "herb") c.herbs = { ...(c.herbs ?? {}), [itemId]: herbCountFor(c, itemId) - 1 };
  else if (itemKind === "pill") {
    if (itemId === "brk") { const tier = consumeBrkPill(c); return tier ? { ok: true, brkTier: tier } : { ok: false }; }
    if (itemId === "heal") c.pills.heal -= 1; else c.pills.cult -= 1;
  }
  else if (itemKind === "ore") c.ores = { ...(c.ores ?? {}), [itemId]: oreCountFor(c, itemId) - 1 };
  else if (itemKind === "fish") c.spiritFish = (c.spiritFish ?? 0) - 1;
  else if (itemKind === "goods") c.processedGoods = { ...(c.processedGoods ?? {}), [itemId]: (c.processedGoods?.[itemId] ?? 0) - 1 };
  else return { ok: false };
  return { ok: true };
}
/** 第 43 批：把 count 件交易物放回行囊（破境丹按 brkTier 档位走 addBrkPill 入账，缺省下品）。 */
export function tradeGiveItem(c: Character, itemKind: string, itemId: string, count: number, brkTier?: "low" | "mid" | "high"): void {
  if (count <= 0) return;
  if (itemKind === "herb") c.herbs = { ...(c.herbs ?? {}), [itemId]: herbCountFor(c, itemId) + count };
  else if (itemKind === "pill") {
    if (itemId === "brk") { const tier = brkTier === "mid" || brkTier === "high" ? brkTier : "low"; for (let i = 0; i < count; i++) addBrkPill(c, tier); }
    else if (itemId === "heal") c.pills.heal += count; else c.pills.cult += count;
  }
  else if (itemKind === "ore") c.ores = { ...(c.ores ?? {}), [itemId]: oreCountFor(c, itemId) + count };
  else if (itemKind === "fish") c.spiritFish = (c.spiritFish ?? 0) + count;
  else if (itemKind === "goods") c.processedGoods = { ...(c.processedGoods ?? {}), [itemId]: (c.processedGoods?.[itemId] ?? 0) + count };
}

// ---------- 第 43 批 U-292 万宝楼拍卖：拍品按期号只读快照种子掷定 ----------
export interface AuctionLot { itemKind: string; itemId: string; name: string; count: number; startPrice: number; npcBid: number }
/** 第 43 批：当前累计月份所属的拍卖期序号（一期 = 配置 periodMonths 个月；计划「每日定时」按月粒度适配为半期一拍）。 */
export function auctionPeriodFor(totalMonths: number): number {
  return Math.floor(totalMonths / TRADE_BANK.auction.periodMonths);
}
/** 第 43 批：第 period 期拍品（拍品/起拍价/场内最高暗标都由期号种子掷定，respond 预览与月结同源；只读快照种子、不取 rngSeq）。 */
export function auctionLotForPeriod(lifeNo: number, period: number): AuctionLot {
  const a = TRADE_BANK.auction;
  const rng = new SeededRng(makeSeed(SAVE_ID, lifeNo, `auction:lot:${period}`, 0));
  const lot = a.lots[Math.min(a.lots.length - 1, Math.floor(rng.next() * a.lots.length))]!;
  const def = tradeItemDef(lot.itemKind, lot.itemId);
  const refTotal = (def?.refValue ?? 0) * lot.count;
  const startPrice = Math.max(1, Math.floor(refTotal * (a.startMinPct + rng.next() * (a.startMaxPct - a.startMinPct)) / 100));
  const npcBid = Math.max(startPrice, Math.floor(refTotal * (a.npcMinPct + rng.next() * (a.npcMaxPct - a.npcMinPct)) / 100));
  return { itemKind: lot.itemKind, itemId: lot.itemId, name: def?.name ?? lot.itemId, count: lot.count, startPrice, npcBid };
}

// ---------- 第 43 批 交易/钱庄月结（挂 advanceMonths） ----------
// 三件：①挂单逐月掷成交（只读快照种子、种子只读挂单号与月
// 份、不取 rngSeq）——交易坊挂单先判到期下架（退回行囊）、再
// 掷成交（成交扣 8% 手续费入账）；摆摊无下架期、概率低、无
// 手续费、无系统兜底价。②拍卖跨期结算：出价 ≥ 场内暗标则
// 拍品入行囊、冻结灵石（含预冻的 8% 手续费）一并扣清；落败
// 冻结全额解冻。③钱庄活期利息：年利率 0.1% 按月积攒零头、
// 满 1 灵石才入账（锚点制不漏不重）。汇总日志各一条。
export function settleTradeBank(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const tb = TRADE_BANK;
  // ③ 活期利息（先结息：利息入账不影响本月挂单结算）。
  if (typeof c.bankAnchorMonth !== "number" || !Number.isFinite(c.bankAnchorMonth) || c.bankAnchorMonth <= 0) c.bankAnchorMonth = c.totalMonths;
  const bankMonths = c.totalMonths - c.bankAnchorMonth;
  if (bankMonths > 0) {
    if ((c.bankDemand ?? 0) > 0) {
      const carry = (c.bankDemandCarry ?? 0) + (c.bankDemand ?? 0) * tb.bank.demandAnnualPct / 100 / 12 * bankMonths;
      const whole = Math.floor(carry);
      if (whole > 0) {
        c.bankDemand = (c.bankDemand ?? 0) + whole;
        pushLog(state, c.lifeNo, "shop", `🏦 钱庄活期结息：存银 ${c.bankDemand - whole} 灵石按年利率 ${tb.bank.demandAnnualPct}% 攒下利息 +${whole} 灵石入账（活期随存随取、利息按月积攒满 1 才结）。`);
      }
      c.bankDemandCarry = carry - whole;
    }
    c.bankAnchorMonth = c.totalMonths;
  }
  // ① 挂单月结。
  const listings = c.tradeListings ?? [];
  if (listings.length > 0) {
    const kept: TradeListing[] = [];
    for (const l of listings) {
      let alive = true;
      let guard = 0;
      while (alive && l.settledMonth < c.totalMonths && guard < 240) {
        guard++;
        const month = l.settledMonth + 1;
        if (l.kind === "hall" && month - l.listedMonth > tb.hall.shelfMonths) {
          tradeGiveItem(c, l.itemKind, l.itemId, 1, l.brkTier);
          pushLog(state, c.lifeNo, "shop", `🏪 交易坊下架：「${l.name}」挂了 ${tb.hall.shelfMonths} 个月没卖出去（定价 ${l.price} 灵石），按规矩下架退回行囊——交易坊的规矩是 ${tb.hall.shelfMonths} 个月一到就下架（计划「3 天下架」按本游戏月粒度适配）。`);
          alive = false;
          break;
        }
        const bands = l.kind === "hall" ? tb.hall.chanceBands : tb.stall.chanceBands;
        const chance = tradeChancePct(bands, l.price, tradeItemDef(l.itemKind, l.itemId)?.refValue ?? 0);
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `trade:${l.kind}:${l.id}:${month}`, 0));
        if (rng.next() * 100 < chance) {
          // 第 64 批 U-312：商道路线给成交入账加成（非
          // 商道系数恒 100、与改前逐字一致）。
          const gain = Math.floor((l.kind === "hall" ? Math.floor(l.price * (100 - tb.hall.feePct) / 100) : l.price) * tradePathMultPct(c) / 100);
          c.stones += gain;
          pushLog(state, c.lifeNo, "shop", l.kind === "hall"
            ? `🏪 交易坊成交：「${l.name}」以 ${l.price} 灵石卖出，扣 ${tb.hall.feePct}% 手续费后入账 +${gain} 灵石——系统托管就这点好，挂上就不用管。`
            : `🧺 摆摊成交：「${l.name}」在市井摊上以 ${l.price} 灵石卖出，全额入账 +${gain} 灵石（摆摊不收手续费，代价是得等买家、全凭运气）。`);
          alive = false;
          break;
        }
        l.settledMonth = month;
      }
      if (alive) kept.push(l);
    }
    c.tradeListings = kept;
  }
  // ② 拍卖跨期结算。
  const bid = c.auctionBid;
  if (bid && auctionPeriodFor(c.totalMonths) > bid.period) {
    const lot = auctionLotForPeriod(c.lifeNo, bid.period);
    if (bid.amount >= lot.npcBid) {
      tradeGiveItem(c, lot.itemKind, lot.itemId, lot.count, "mid");
      pushLog(state, c.lifeNo, "shop", `🔨 万宝楼拍卖落槌：你以 ${bid.amount} 灵石拍下了「${lot.name}」×${lot.count}（场内最高暗标 ${lot.npcBid}）——冻结的 ${bid.frozen} 灵石（含 ${tb.auction.feePct}% 成交手续费）一并扣清，拍品已送入行囊。`);
    } else {
      c.stones += bid.frozen;
      pushLog(state, c.lifeNo, "shop", `🔨 万宝楼拍卖落槌：「${lot.name}」×${lot.count} 被人以 ${lot.npcBid} 灵石拍走（你的出价 ${bid.amount}）——冻结的 ${bid.frozen} 灵石全额解冻退回。`);
    }
    c.auctionBid = null;
  }
}

/**
 * 第 44 批月结：U-301 黑河坊租金 + U-314 宗门月度预算（锚点
 * 制、全确定性、不掷骰）。租金按当刻等级与宗门声望现算摊位
 * （声望高则摊位多、租金高，计划原文）；预算按玩家设定的
 * 三向百分比从灵石里拨付（余额不足按余额封顶、三向同比例
 * 缩放——取舍的实感正在于此），修炼份入修为（走 U-070 钳
 * 制）、弟子份折宗门贡献、洞府份入洞府灵气攒进度。
 */
export function settleMarketHall(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const mh = MARKET_HALL;
  // ① U-301 黑河坊租金。
  const hallLvl = c.hallLevel ?? 0;
  if (hallLvl > 0) {
    if (typeof c.hallAnchorMonth !== "number" || !Number.isFinite(c.hallAnchorMonth) || c.hallAnchorMonth <= 0) c.hallAnchorMonth = c.totalMonths;
    const months = c.totalMonths - c.hallAnchorMonth;
    if (months > 0) {
      const def = hallLevelDef(hallLvl);
      const stalls = hallStallsFor(hallLvl, c.sectEvents?.sectPrestige ?? 0);
      const rent = def ? stalls * def.rentPerStall * months : 0;
      if (rent > 0) {
        c.stones += rent;
        pushLog(state, c.lifeNo, "shop", `🏘️ 黑河坊收租：${months} 个月、${stalls} 个摊位（宗门声望 ${Math.floor(c.sectEvents?.sectPrestige ?? 0)}，声望高则摊位多）按每摊 ${def?.rentPerStall ?? 0} 灵石/月结清，租金 +${rent} 灵石入账——坊市是自家的产业，租子月月有，这才是经营坊市本身的进项（与自家开铺卖货的 U-276 两回事）。`);
      }
      c.hallAnchorMonth = c.totalMonths;
    }
  }
  // ② U-314 宗门月度预算取舍。
  const alloc = c.budgetAlloc ?? null;
  if (alloc && c.sectRankId) {
    if (typeof c.budgetAnchorMonth !== "number" || !Number.isFinite(c.budgetAnchorMonth) || c.budgetAnchorMonth <= 0) c.budgetAnchorMonth = c.totalMonths;
    const months = c.totalMonths - c.budgetAnchorMonth;
    if (months > 0) {
      const want = mh.budget.monthlyCap * months;
      const spend = Math.min(want, Math.max(0, c.stones));
      if (spend > 0) {
        c.stones -= spend;
        const cultShare = Math.floor(spend * alloc.cult / 100);
        const discShare = Math.floor(spend * alloc.disciple / 100);
        const caveShare = spend - cultShare - discShare;
        const cultGain = clampLifeCultGain(state, c, Math.floor(cultShare * mh.budget.cultNum / mh.budget.cultDen));
        if (cultGain > 0) { c.cultivation += cultGain; c.totalCultivation += cultGain; }
        const contribGain = Math.floor(discShare * mh.budget.contribNum / mh.budget.contribDen);
        if (contribGain > 0) c.sectContrib = (c.sectContrib ?? 0) + contribGain;
        const auraGain = Math.floor(caveShare * mh.budget.auraNum / mh.budget.auraDen);
        if (auraGain > 0) c.caveAura = (c.caveAura ?? 0) + auraGain;
        pushLog(state, c.lifeNo, "sect", `📊 宗门月度预算执行：${months} 个月共拨 ${spend} 灵石${spend < want ? `（账上只够这么多，三向同比例缩了）` : ""}——修炼 ${alloc.cult}%${cultGain > 0 ? ` 化修为 +${cultGain}` : ""}、培养弟子 ${alloc.disciple}%${contribGain > 0 ? ` 折宗门贡献 +${contribGain}` : ""}、扩建洞府 ${alloc.cave}%${auraGain > 0 ? ` 攒洞府灵气 +${auraGain}` : ""}。钱只有这么多，三处只能取舍着分——这正是预算的意义。`);
      }
      c.budgetAnchorMonth = c.totalMonths;
    }
  }
}

/**
 * 第 51 批副职行会月结：U-458 生产职位（指派弟子或雇工按月
 * 产出、付工钱，产量按人手等级查表并受月产封顶约束）、
 * U-459 作坊工匠月俸、U-460 契约生物按月协助（产出按等级
 * 查表、协助次数攒满升级；跨世新世首次月结时等级按「保留
 * 一半」折算一次）。锚点制（postAnchorMonth）、全确定性、
 * 不掷骰；工钱付不起时按余额封顶、三线同比例缩减产出（与
 * U-314 预算同口径），不赊账。无任何行会资产时不触发。
 */
export function settleCraftGuild(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const cg = CRAFT_GUILD;
  const assign = c.postAssign ?? {};
  const hasPosts = Object.keys(assign).length > 0;
  const beast = state.contractBeast ?? null;
  if (!hasPosts && !c.workshopBuilt && !beast) return;
  if (typeof c.postAnchorMonth !== "number" || !Number.isFinite(c.postAnchorMonth) || c.postAnchorMonth <= 0) c.postAnchorMonth = c.totalMonths;
  // U-460 跨世折算：新一世首次月结前，契约生物等级按保留
  // 一半折算（每世只折一次，dockedLife 记世号）。
  if (beast && beast.dockedLife !== c.lifeNo) {
    beast.level = Math.max(1, Math.floor(beast.level / 2));
    beast.assists = 0;
    beast.dockedLife = c.lifeNo;
    const sp = beastSpeciesById(beast.speciesId);
    pushLog(state, c.lifeNo, "craft_ok", `🐾 契约生物：${sp?.name ?? "灵兽"}随你轮回而来——契约跨世长存，等级按「每世保留一部分」折算为 Lv${beast.level}（协助次数清零重攒）。`);
  }
  const months = c.totalMonths - c.postAnchorMonth;
  if (months <= 0) return;
  let wage = 0;
  let gross = 0;
  const parts: string[] = [];
  for (const post of cg.posts) {
    const who = assign[post.id];
    if (!who) continue;
    wage += post.wagePerMonth * months;
    let level = cg.hireLevel;
    let whoName = "雇工";
    if (who !== "hire") {
      const d = (c.disciples ?? []).find((x) => x.id === who);
      if (!d) continue;
      level = discipleRealmIdxFor(d.cult) + 1;
      whoName = d.name;
    }
    const y = (post.yieldPerMonth + post.yieldPerLevel * level) * months;
    gross += y;
    parts.push(`${post.name}（${whoName} Lv${level}）+${y}`);
  }
  if (c.workshopBuilt && c.workshopArtisan) wage += cg.workshop.artisanWagePerMonth * months;
  let beastGain = 0;
  if (beast) {
    beastGain = beast.level * cg.beast.assistYieldPerLevel * months;
    beast.assists += months;
    // 第 66 批 U-456：契约兽协助入账后同点结兽道路线终点。
    checkCraftRouteEndpoint(state);
    const wantLevel = Math.min(cg.beast.maxLevel, 1 + Math.floor(beast.assists / cg.beast.levelEveryAssists));
    if (wantLevel > beast.level) {
      beast.level = wantLevel;
      const sp = beastSpeciesById(beast.speciesId);
      pushLog(state, c.lifeNo, "craft_level", `🐾 契约生物升级：${sp?.name ?? "灵兽"}协助日久，升至 Lv${beast.level}（协助 ${beast.assists} 次）——产量随等级查表上涨。`);
    }
  }
  gross = Math.min(cg.monthlyYieldCap * months, gross + beastGain);
  if (beast && beastGain > 0) parts.push(`契约${beastSpeciesById(beast.speciesId)?.name ?? "灵兽"}协助 +${Math.min(beastGain, gross)}`);
  const pay = Math.min(wage, Math.max(0, c.stones));
  const scale = wage > 0 ? pay / wage : 1;
  const gain = Math.floor(gross * scale);
  c.stones = c.stones - pay + gain;
  c.postAnchorMonth = c.totalMonths;
  if (gain > 0 || pay > 0) {
    pushLog(state, c.lifeNo, "craft_ok", `🏭 副职行会月结：${months} 个月——${parts.length ? parts.join("、") : "本月无职位产出"}；工钱 −${pay} 灵石${scale < 1 ? `（账上只够付 ${(scale * 100).toFixed(0)}%，产出同比例缩减）` : ""}，产出 +${gain} 灵石入账（月产封顶 ${cg.monthlyYieldCap}/月）。`);
  }
}

/**
 * 第 52 批 U-468：随身洞天灵气月积——与行会月结同锚点制口
 * 径（自带 anchorMonth、首次推进只对齐不补发），灵气按洞天
 * 等级查表月积、封顶为该等级上限（计划风险项：自给循环须
 * 有灵气上限）；全确定性、不掷骰。未获得洞天时逐字不触发。
 */
export function settleCraftPaths(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.grotto) return;
  const g = c.grotto;
  if (typeof g.anchorMonth !== "number" || !Number.isFinite(g.anchorMonth) || g.anchorMonth <= 0) g.anchorMonth = c.totalMonths;
  const months = c.totalMonths - g.anchorMonth;
  if (months <= 0) return;
  const rate = grottoRateOf(g.level);
  const before = g.qi;
  g.qi = Math.min(rate.cap, g.qi + rate.perMonth * months);
  g.anchorMonth = c.totalMonths;
  if (g.qi > before) {
    pushLog(state, c.lifeNo, "craft_ok", `🌌 随身洞天：${months} 个月里洞天灵气自行流转 +${g.qi - before}（现 ${g.qi}/${rate.cap}）——种药、炼丹、买材料的循环全在洞天里转，不必事事依赖坊市。`);
  }
}

/**
 * 第 53 批 U-485：御兽跨世折损——御兽随主角轮回折损而非全
 * 失（计划原文）：每世首次月结时把培育量按「保留一半」折
 * 损一次（dockedLife 记世号、防同世重复折损），等级随培育
 * 量查表回落。全确定性、不掷骰；无御兽时逐字不触发。
 */
export function settleCraftDepth(state: GameState): void {
  const c = state.character;
  const beast = state.tameBeast ?? null;
  if (!c || c.dead || !beast) return;
  if (beast.dockedLife === c.lifeNo) return;
  beast.dockedLife = c.lifeNo;
  if (beast.fed > 0) {
    const before = tameLevelOf(state);
    beast.fed = Math.floor(beast.fed / 2);
    const sp = beastSpeciesById(beast.speciesId);
    pushLog(state, c.lifeNo, "craft_ok", `🐾 御兽随世：${sp?.name ?? "灵兽"}随你轮回转世——培育折损而非全失：培育量保留一半（现 ${beast.fed} 次、等级 Lv${before} → Lv${tameLevelOf(state)}），喂养照料可以再续上。`);
  }
}

/**
 * 第 45 批 U-315：仙朝气运入账（静默累加、不单独记日志——
 * 斗法/突破日志已密，气运余额与来源在副货币面板明示；月积
 * 在 settleSubCurrencies 里汇总记一条）。气运是副货币：靠
 * 行事积累（斗法胜/突破/在宗月积/纳贡），只在本世内流通。
 */
export function gainLuck(state: GameState, amount: number): void {
  const c = state.character;
  if (!c || c.dead || amount <= 0) return;
  c.luckChi = (c.luckChi ?? 0) + amount;
}

/**
 * 第 45 批 U-317：名望入账（行为清单限定：斗法胜/越级打脸/
 * 办妥委托/办妥连环任务——清单外行为不给，计划风险项口
 * 径）。按月封顶（fameMonthIdx/fameMonthGain 当月计数，进
 * 入新月份自动清零计数），防刷。静默累加、面板明示。
 */
export function gainFame(state: GameState, amount: number): void {
  const c = state.character;
  if (!c || c.dead || amount <= 0) return;
  if ((c.fameMonthIdx ?? -1) !== c.totalMonths) { c.fameMonthIdx = c.totalMonths; c.fameMonthGain = 0; }
  const room = Math.max(0, SUB_CURRENCIES.fame.monthlyCap - (c.fameMonthGain ?? 0));
  const add = Math.min(amount, room);
  if (add <= 0) return;
  c.fame = (c.fame ?? 0) + add;
  c.fameMonthGain = (c.fameMonthGain ?? 0) + add;
}

/**
 * 第 45 批月结：U-316 神位俸禄与香火（锚点制——俸禄灵石按
 * 神位发放、香火按供奉结算：神位档香火 + 门下弟子每人添
 * 一份、上限封顶；与宗门月俸分工：发放方是天庭/神位体系）
 * + U-315 仙朝气运月积（在宗者按位阶序每月积气运——气运
 * 靠仙朝体系积累）。全确定性、不掷骰。
 */
export function settleSubCurrencies(state: GameState, elapsedMonths = 0): void {
  const c = state.character;
  if (!c || c.dead) return;
  const sc = SUB_CURRENCIES;
  // ① U-316 神位俸禄/香火。
  const rank = c.godRank ?? 0;
  if (rank > 0) {
    if (typeof c.godAnchorMonth !== "number" || !Number.isFinite(c.godAnchorMonth) || c.godAnchorMonth <= 0) c.godAnchorMonth = Math.max(0, c.totalMonths - Math.max(0, elapsedMonths));
    const months = c.totalMonths - c.godAnchorMonth;
    if (months > 0) {
      const tier = godTierDef(rank);
      if (tier) {
        const stipend = tier.stipendStones * months;
        const discipleBonus = Math.min(sc.god.discipleIncenseCap, (c.disciples ?? []).length * sc.god.discipleIncensePer);
        const incense = (tier.incensePerMonth + discipleBonus) * months;
        c.stones += stipend;
        c.incense = (c.incense ?? 0) + incense;
        pushLog(state, c.lifeNo, "sect", `🏯 神位俸禄：「${tier.name}」之位 ${months} 个月的俸禄发下——灵石 +${stipend}、香火 +${incense}（香火里有门下弟子 ${c.disciples?.length ?? 0} 人的供奉添份）。这是天庭神位体系的俸禄，与宗门月俸两本账：宗门养的是弟子，神位养的是香火。`);
      }
      c.godAnchorMonth = c.totalMonths;
    }
  }
  // ② U-315 仙朝气运月积（在宗才有仙朝体系可依）。
  if (c.sectRankId) {
    if (typeof c.luckAnchorMonth !== "number" || !Number.isFinite(c.luckAnchorMonth) || c.luckAnchorMonth <= 0) c.luckAnchorMonth = Math.max(0, c.totalMonths - Math.max(0, elapsedMonths));
    const months = c.totalMonths - c.luckAnchorMonth;
    if (months > 0) {
      const rankIdx = Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId));
      const gain = rankIdx * sc.luck.sectMonthlyPerRankIdx * months;
      if (gain > 0) {
        c.luckChi = (c.luckChi ?? 0) + gain;
        pushLog(state, c.lifeNo, "sect", `🍀 仙朝气运：身在宗门、位列${sectRankById(c.sectRankId)?.name ?? "门墙"}，${months} 个月积下气运 +${gain}（现 ${c.luckChi}）——气运是仙朝体系里流转的副货币，攒着能去国库换功法法宝。`);
      }
      c.luckAnchorMonth = c.totalMonths;
    }
  }
}

/** 第 45 批 U-321：一条成就的度量现值（只读本世/跨世真实记录，不新增任何数值）。 */
export function achievementMetricValue(state: GameState, c: Character, def: AchievementDef): number {
  switch (def.metric) {
    case "realm": return c.realmIdx;
    case "cult": return c.totalCultivation;
    case "age": return c.age;
    case "karma": return c.karma;
    case "karmaNeg": return c.karma;
    case "stones": return c.stones;
    case "craftUses": return Object.values(c.craftUses ?? {}).reduce((s, n) => s + n, 0);
    case "craftKind": return c.craftUses?.[def.key] ?? 0;
    case "mastered": return Object.values(c.techProgress ?? {}).some((t) => t.mastered) ? 1 : 0;
    case "disciples": return (c.disciples ?? []).length;
    case "quests": return c.quests?.completedCount ?? 0;
    case "commissions": return c.commissions?.completedCount ?? 0;
    case "timed": return c.timedEvents?.completedCount ?? 0;
    case "relations": return (c.relations ?? []).length;
    case "bond": return (c.relations ?? []).reduce((m, r) => Math.max(m, r.bond), 0);
    case "contrib": return c.sectContrib ?? 0;
    case "cave": return c.caveLevel ?? 0;
    case "depth": return c.exploreDepth ?? 0;
    case "breakFails": return c.breakFails ?? 0;
    case "sparWins": return c.sparWins ?? 0;
    case "gamble": return c.gambleCount ?? 0;
    case "codex": return (state.signInCodex ?? []).length;
    case "godRank": return c.godRank ?? 0;
    case "hall": return c.hallLevel ?? 0;
    case "luck": return c.luckChi ?? 0;
    case "fame": return c.fame ?? 0;
    case "fallOpen": return c.fallOpen ? 1 : 0;
    case "capital": return state.capitalFund ?? 0;
    // 第 61 批 U-560 成就式注册表扩面：收集进度（本世碎片/天赋
    // 收集）与轮回进程入度量——都只读既有真实记录。
    case "shardsLife": return shardsThisLifeOf(state);
    case "talentsSeen": return new Set([...(state.talentVault ?? []), ...c.talentIds]).size;
    case "lives": return (state.lives?.length ?? 0) + 1;
    // deathKind 只在轮回结算时按死因评估（reincarnation.ts 的
    // settleAchievementsAtDeath），存活期恒 0、不会误点亮。
    case "deathKind": return 0;
    default: return 0;
  }
}

/**
 * 第 45 批 U-321：成就读档对齐（挂 loadState，与 syncCave-
 * Offline 同口径）——按本世真实行为记录逐条核对成就池，新
 * 点亮的当刻记日志、成就点入跨世池（GameState.achieve-
 * mentPoints）。每条成就每世只点亮一次（achievementsLit 记
 * 账）；成就只作传承点的补充来源（兑换在 actions-batch45）。
 * 角色已陨落时不点亮（本世已封账）。
 */
export function syncAchievements(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const lit = new Set(c.achievementsLit ?? []);
  for (const def of SUB_CURRENCIES.achievements.list) {
    if (lit.has(def.id)) continue;
    const v = achievementMetricValue(state, c, def);
    const hit = def.metric === "karmaNeg" ? v <= def.min : v >= def.min;
    if (!hit) continue;
    lit.add(def.id);
    state.achievementPoints = (state.achievementPoints ?? 0) + def.points;
    pushLog(state, c.lifeNo, "treasure", `🏆 成就点亮：「${def.name}」——${def.desc}。成就点 +${def.points} 入跨世成就池（现 ${state.achievementPoints} 点，每 ${SUB_CURRENCIES.achievements.exchangeRate} 点可换传承点 1 点）。成就只认这一世的真实行止，点亮了便不会熄。`);
  }
  c.achievementsLit = [...lit];
}

// ---------- U-409 年度行动点：年份刷新与扣点 ----------
// 跨入新的一年：年份序号（actionYearFor 按累计月份推导）变大
// 时，行动点回满年度上限、余点不结转（不可囤积），并记一条刷
// 新日志。一次推进跨多年（事件效果加年龄等）也只回满一次、年
// 份直接对齐到当前年——与 U-611 日常委托「一次跨多月最多刷一
// 批」同口径。年份不变时一字不动（读档不经本函数、不会误刷）。
export function settleActionPointYear(state: GameState): void {
  const c = state.character;
  if (!c) return;
  const year = actionYearFor(c.totalMonths);
  const prev = typeof c.actionYear === "number" && Number.isFinite(c.actionYear) ? c.actionYear : 0;
  if (year <= prev) return;
  c.actionYear = year;
  // U-419：行动点类仙命在年度上限之上叠加（既有刷新通道内加
  // 成，不另设池子）；无此仙命时与改前逐字一致。
  const fateAp = fateActionPointsBonus(c);
  const cap = ACTION_POINTS.annualCap + fateAp;
  c.actionPoints = cap;
  pushLog(state, c.lifeNo, "year", fateAp > 0
    ? `🌅 跨入第 ${year} 年：行动点回满 ${cap} 点（年度 ${ACTION_POINTS.annualCap} 点 + 仙命「${immortalFateDefOf(c)?.name ?? ""}」+${fateAp}）——上一年没花完的点数就此作罢、不结转，取舍只在当年。`
    : `🌅 跨入第 ${year} 年：行动点回满 ${ACTION_POINTS.annualCap} 点——上一年没花完的点数就此作罢、不结转（行动点每年 ${ACTION_POINTS.annualCap} 点，取舍只在当年）。`);
}

/** U-409：某类动作的耗点（配置表 action-points.json；键集由 schema 锁死，恒有值）。 */
export function actionPointCostOf(key: ActionPointKey): number {
  return ACTION_POINTS.costs[key];
}

/**
 * U-409：行动点不足的原因文案（充足或该动作不耗点时为 null）。
 * 服务端拦截日志与客户端置灰文案共用同一口径：需几点、余几
 * 点、每年回满、休整不耗点可消磨等来年——绝不静默失败（沿用
 * U-377 明示口径）。
 */
export function actionPointsBlockReason(c: Character, key: ActionPointKey): string | null {
  const cost = ACTION_POINTS.costs[key];
  if (cost <= 0) return null;
  const left = typeof c.actionPoints === "number" && Number.isFinite(c.actionPoints) ? c.actionPoints : 0;
  if (left >= cost) return null;
  return `行动点不足：${ACTION_POINT_LABELS[key]}需 ${cost} 点，你只余 ${left} 点（每年 ${ACTION_POINTS.annualCap} 点，跨入新的一年回满、余点不结转）。可先休整消磨时光——休整不耗行动点，等来年刷新再来。`;
}

/**
 * U-409：动作开始时扣点（与耗时口径一致：成败都扣，在任何结
 * 算之前调用）。点数充足（含 0 点动作）→ 扣除并返回 true；不
 * 足 → 记一条明示原因的提示日志、状态分毫不动、返回 false，
 * 调用方据此中止动作。扣点只动 actionPoints 一个字段，不改
 * 任何动作的判定、收益与耗时。
 */
export function spendActionPoints(state: GameState, key: ActionPointKey): boolean {
  const c = state.character;
  if (!c) return false;
  const reason = actionPointsBlockReason(c, key);
  if (reason) {
    pushLog(state, c.lifeNo, "hint", reason);
    return false;
  }
  c.actionPoints -= ACTION_POINTS.costs[key];
  return true;
}

// ---------- U-410 年度事件推演：跨年触发、排队与呈现 ----------
// 一年一回合：累计月份跨入新的一年（年份序号变大）时，每年恰排
// 一次年度事件。触发点挂在 advanceMonths 的跨年挂点上、排在
// U-409 行动点刷新之后（同一次跨年先回满行动点、再排年度事件）。
// 年度事件不耗月份、不耗行动点（由时间流逝触发）；呈现走既有
// 待决事件机制（事件卡二选一、chooseOption 按 Q34 探索 d80 结
// 算、U-377 代价照常），解决前照待决事件老规矩拦其他动作。
// 呈现时机统一走「先记账排队、落盘时补呈现」：跨年结算只把年
// 份记账（annualEventYear 推进到当前年——保证每年恰一次、同年
// 不叠加）并置排队标志，真正的呈现由 saveState 的落盘挂点
// （presentQueuedAnnualEvent）在本次动作收尾时完成。这样跨年
// 的动作本身不被打断：动作自带的待决事件（探索寻仇/遗藏、随
// 机探索、日常委托触发等都在推进月份之后才摆事件）先摆，年度
// 事件排在其后、等它解决完的同一次落盘立刻补呈现，不丢失、
// 不覆盖；跨年瞬间正走分叉路线时同理排队（路线中途摆非路线
// 事件会让 chooseOption 的路线推进钩子误进一层），路线走完/
// 收程的落盘再补。一次推进跨多年（事件效果加年龄等）与 U-409
// 同口径：只排一次、记最新年份。
export function settleAnnualEventYear(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const year = actionYearFor(c.totalMonths);
  const last = typeof c.annualEventYear === "number" && Number.isFinite(c.annualEventYear) ? c.annualEventYear : year;
  if (year <= last) return;
  c.annualEventYear = year;
  c.annualEventQueued = true;
}

// ---------- U-436 据点年度产出：跨年结算 ----------
// 与 U-409 行动点刷新、U-410 年度事件挂同一个跨年信号（advan-
// ceMonths）：累计月份跨入新的一年时，每处已开辟据点产出一次
// ——灵石 stonesPerYear（15）直入灵石账（定额入账，不吃天赋
// 等乘数，保证逐年可对账）+ orePerYear 件随机矿石（1 件，按
// forge.json 的 dropWeight 加权、种子流 stronghold:ore，走既
// 有材料通道 ores）。记账口径与 U-409/U-410 一致：年份序号只
// 增、按 strongholdYear 比较——每年恰结一次、同年不重结；一
// 次推进跨多年也只结一次（年份直接对齐当前年，不补发跳过的
// 年份）。无据点时只推进记账、不记日志、不掷矿石骰。逐处一
// 条产出日志（据点名/所在地点/灵石/矿石逐项可对账），多处时
// 再补一条年度汇总。已陨落角色不结算（与年度事件同口径）。
export function settleStrongholdYear(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const year = actionYearFor(c.totalMonths);
  const last = typeof c.strongholdYear === "number" && Number.isFinite(c.strongholdYear) ? c.strongholdYear : year;
  if (year <= last) return;
  c.strongholdYear = year;
  const held = c.strongholds ?? [];
  if (held.length === 0) return;
  let totalStones = 0;
  const oreNames: string[] = [];
  for (const s of held) {
    c.stones += STRONGHOLDS.stonesPerYear;
    totalStones += STRONGHOLDS.stonesPerYear;
    const gains: string[] = [`灵石 +${STRONGHOLDS.stonesPerYear}`];
    for (let i = 0; i < STRONGHOLDS.orePerYear; i++) {
      const tier = weighted(rngForNext(state, "stronghold:ore"), FORGE.tiers.map((t) => ({ value: t, commonality: t.dropWeight })));
      if (!tier) continue;
      c.ores[tier.id] = oreCountFor(c, tier.id) + 1;
      gains.push(`${tier.tier}阶矿石「${tier.name}」×1（现有 ${c.ores[tier.id]} 块）`);
      oreNames.push(tier.name);
    }
    pushLog(state, c.lifeNo, "treasure", `🏕️ 据点年产 · 第 ${year} 年：「${s.locationName}」的据点「${s.veinName} · ${s.oasisName}」送回这一年的产出——${gains.join("、")}。灵脉不息、绿洲不枯，据点在，你就有一份旱涝保收的进项。`);
  }
  if (held.length > 1) {
    pushLog(state, c.lifeNo, "year", `🏕️ 第 ${year} 年据点总产：${held.length} 处据点共送回灵石 ${totalStones}${oreNames.length > 0 ? `、矿石 ${oreNames.map((n) => `「${n}」`).join("、")}` : ""}——皆已入账（灵石现有 ${c.stones}）。`);
  }
}

/**
 * U-410：把某一年的年度事件摆成待决事件。抽池两路（独立种子
 * 流 annual:kind 先掷类别）：按配置表 annual-events.json 的
 * grandChancePct 概率出年度大事件（小池 8 桩，种子流 annual:
 * grand 按 commonality 加权抽一）；其余出个人人生事件——从现
 * 有全地点事件池 EVENTS 按年抽取（不绑当前地点，种子流
 * annual:personal 按 commonality 加权；避开最近触发过的 3 个事
 * 件，沿用现有避重口径，池里其余不够时才放回）。待决事件的构
 * 建与探索路径同口径：代价复制 + 付不起原因预先算好（U-377）、
 * 模板标记复制（U-379/U-380/U-383）、Q34 机缘档位上调记在选项
 * 难度里；另盖 annual 标记（年份 + 是否大事件），chooseOption
 * 据此补记了结日志并跳过地点结算尾巴。触发只写日志、不动月
 * 份与行动点。
 */
export function presentAnnualEvent(state: GameState, year: number): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return;
  const grand = rngForNext(state, "annual:kind").chance(ANNUAL_EVENTS.grandChancePct / 100);
  let ev: EventDef | undefined;
  if (grand) {
    ev = weighted(rngForNext(state, "annual:grand"), ANNUAL_EVENT_DEFS.map((e) => ({ value: e, commonality: e.commonality })));
  } else {
    const recent = new Set(c.recentEvents);
    let pool = EVENTS.filter((e) => !recent.has(e.id));
    if (pool.length === 0) pool = [...EVENTS];
    ev = weighted(rngForNext(state, "annual:personal"), pool.map((e) => ({ value: e, commonality: e.commonality })));
  }
  if (!ev) return;
  c.recentEvents = [...c.recentEvents, ev.id].slice(-3);
  c.pendingEvent = {
    id: ev.id, title: ev.title, desc: ev.desc, art: ev.art,
    annual: { year, grand },
    ...(ev.trio ? { trio: true } : {}),
    ...(ev.dual ? { dual: true } : {}),
    ...(ev.moral ? { moral: true } : {}),
    options: ev.options.map((o) => {
      const base = { label: o.label, hint: o.hint, attr: o.attr, dc: o.dc };
      const withLoop = o.loop ? { ...base, loop: true } : base;
      if (!o.cost) return withLoop;
      const blocked = eventCostBlockReason(c, o.cost);
      return { ...withLoop, cost: o.cost, ...(blocked ? { costBlocked: blocked } : {}) };
    }),
  };
  // Q34 机缘档位上调与探索路径同口径（记在待决选项难度里）。
  const fate = fateTierBump(Math.max(0, ...ev.options.map((o) => o.dc)), c.realmIdx, attrOf(c, "fortune"));
  if (fate.gapSteps > 0 && c.pendingEvent) {
    for (const o of c.pendingEvent.options) if (o.dc > 0) o.dc += fate.bump;
    c.pendingEvent.desc += ` ✨ 机缘牵引：此番际遇的档位高出你当前境界约 ${fate.gapSteps} 档——${fate.bump > 0 ? `难度上调 +${fate.bump}，你的气运已抵消其中一部分` : "你的气运正盛，已把境界差带来的难度尽数抵消"}。`;
  }
  pushLog(state, c.lifeNo, "event", grand
    ? `🌐 第 ${year} 年 · 年度大事件：「${ev.title}」——这一年的天地大势不由人躲，际遇已摆在眼前，先了结它再说其他（年度事件不耗月份、不耗行动点）。`
    : `📅 第 ${year} 年 · 年度事件：「${ev.title}」——新一年的际遇不请自来，与你身在何处无关，先了结它再说其他（年度事件不耗月份、不耗行动点）。`);
  // 与探索路径同口径：个人事件若恰是某处秘境的专属前置事件且
  // 人正好在那处，照样惊动隐藏 Boss（noteSecretRealmPrelude 内
  // 部按地点核对，不在该地点时无副作用）；大事件不在事件池、
  // 永不命中。
  noteSecretRealmPrelude(state, ev.id);
}

/**
 * U-410：排队年度事件的补呈现（saveState 落盘挂点调用）：排队
 * 标志在、角色活着、当前无待决事件且不在分叉路线上时，把记账
 * 年份（annualEventYear）的年度事件立刻摆出来并清排队标志。
 * 角色已陨落则这一年的排队作罢（新世由构造点重新计年）；其余
 * 情形（仍有待决/仍在路线）保持排队、下次落盘再试。
 */
export function presentQueuedAnnualEvent(state: GameState): void {
  const c = state.character;
  if (!c || !c.annualEventQueued) return;
  if (c.dead) { c.annualEventQueued = false; return; }
  // U-415：渡劫进行中同样是待决状态——年度事件不抢渡劫的场，
  // 保持排队，劫了之后下一次落盘再呈现。
  if (c.pendingEvent || c.route || c.tribulation) return;
  const year = typeof c.annualEventYear === "number" && Number.isFinite(c.annualEventYear) ? c.annualEventYear : actionYearFor(c.totalMonths);
  c.annualEventQueued = false;
  presentAnnualEvent(state, year);
}

// ---------- U-438 百年妖兽之乱：跨世世界历、预警排队、备战与大灾结算 ----------
// 世界历是跨世时钟：世界累计月数 = 历世累计 worldMonths
//（轮回落定时把本世 totalMonths 累加进来、只增不减）+ 本
// 世 character.totalMonths（自降生起算）。世界年 = floor
//（累计月数 / monthsPerYear）+ 1。百年周期与备战/大灾的
// 全部数值在配置表 beast-tide.json，周期换算在 content.ts
//（beastCycleOf / beastWarnYearOf / beastTideYearOf）。
// 推演挂在 advanceMonths 的跨年挂点上（与 U-409/U-410/
// U-436 同一时间推进口）：只记账排队（beastTide.queued-
// Kind），呈现走 saveState 的落盘挂点 presentQueuedBeast-
// Event——与年度事件同一套「先记账排队、落盘补呈现」机
// 制：当时已有待决事件/在路线/渡劫中就顺延排队，不吞原
// 事件、不重复呈现；角色陨落（含恰在轮回结算期）时排队
// 保留到下一世继续呈现，不丢失。同一百年周期只预警一
// 次（warnedCycle 记账）、只触发一次（handledCycle 在大
// 灾结算落定时记账）。
/** U-438：世界累计月数（历世累计 + 本世已历月数）。 */
export function worldMonthsOf(state: GameState): number {
  const base = typeof state.worldMonths === "number" && Number.isFinite(state.worldMonths) ? state.worldMonths : 0;
  return base + (state.character?.totalMonths ?? 0);
}
/** U-438：当前世界年（自 1 起）。 */
export function worldYearOf(state: GameState): number {
  return Math.floor(worldMonthsOf(state) / TIME_COSTS.monthsPerYear) + 1;
}
/**
 * U-438：备战窗口是否开启——须同时满足：已预警的周期
 *（warnedCycle）恰是当前待处置周期（handledCycle + 1）、
 * 本周期大灾尚未排队/呈现、且当前世界年未过大灾年
 *（worldYear ≤ tideYear）。大灾一旦排队（queuedKind =
 * tide）或摆成待决事件，窗口立即关闭；世界年已过大灾
 * 年时窗口同样关闭（跨世补发对账会随即把大灾排队呈现，
 * 不存在「周期未结算 + 无待决事件 + 窗口开着」的组合）。
 * 大灾结算落定（handledCycle 追上）后待处置周期推进，
 * 本判定自然指向下一周期。窗口外备战卡完全不渲染、备
 * 战动作不受理（沿「窗口外不留占位」口径）。
 */
export function beastPrepWindowOpen(state: GameState): boolean {
  const bt = state.beastTide;
  if (!bt) return false;
  const pending = bt.handledCycle + 1;
  if (bt.warnedCycle !== pending) return false;
  if (bt.queuedKind === "tide" && bt.queuedCycle === pending) return false;
  const c = state.character;
  if (c?.pendingEvent?.beast?.kind === "tide" && c.pendingEvent.beast.cycle === pending) return false;
  if (worldYearOf(state) > beastTideYearOf(pending)) return false;
  return true;
}
/** U-438：本轮大灾当前的难度修正（备战次数换算，封顶 −6）。 */
export function beastPrepModifierOf(state: GameState): number {
  return beastPrepModifierFor(state.beastTide?.prepCount ?? 0);
}

// ---------- U-439 时代事件（灵气潮汐 / 遗迹开启） ----------
// 本世时代只存 Character.eraId 一处（"" = 平世 / "tide" =
// 灵气潮汐 / "ruins" = 遗迹开启），全部挂钩只经下面几个
// 函数读，不散落直读字段；配置与两皮字段清单见 content.ts
// 的 EraEventsDef 注释。老存档 eraId 缺失由注册表补 ""
// （平世、不追溯补掷）。
/** 本世时代 id（经配置表校验收敛：未知值一律按平世）。 */
export function eraKindOf(c: Character): "" | "tide" | "ruins" {
  const id = eraDefById(c.eraId)?.id;
  return id === "tide" || id === "ruins" ? id : "";
}
/** 本世时代定义（平世为 null）——呈现（降生日志/角色页标记）现查。 */
export function eraDefOf(c: Character): EraDef | null {
  return eraDefById(c.eraId) ?? null;
}
/**
 * 降生掷时代：每一世降生时整世掷一次（种子流 birth-era /
 * birth-era:kind）——先按配置 chancePct 掷「是否赶上」，
 * 再按 tideWeight : ruinsWeight 抽一皮。无论成败恒消耗同
 * 样两掷：平世与时代世自降生起随机流位置对齐，同构筑对
 * 账时后续掷骰逐颗可比。返回落定的 eraId（"" = 平世）。
 */
export function rollEraForLife(state: GameState): string {
  const hit = rngForNext(state, "birth-era").chance(ERA_EVENTS.chancePct / 100);
  const picked = weighted(rngForNext(state, "birth-era:kind"), [
    { value: "tide", commonality: ERA_EVENTS.tideWeight },
    { value: "ruins", commonality: ERA_EVENTS.ruinsWeight },
  ]);
  return hit ? picked : "";
}
/**
 * 时代难度钳制（U-439 危险侧兜底，沿 #59/UI-22 口径）：
 * 凡受时代影响的判定（遗迹世牌堆际遇的探索判定、路线战
 * 斗的斗法判定），结算时经本 modifier 过一遍——有效难度
 * 若高于本场骰面上限 −1，钳到上限 −1，绝不出现掷满也赢
 * 不了的必败。骰面范围按 rollCheck 同口径现算（系统/属性
 * /机缘/神识/境界/宗门位阶/好感/副职等级与调用方一致）；
 * 钳制如实进判定明细的 modifierTrace（标签「时代难度钳
 * 制」），未触发时不留痕、不改数值。
 */
export function eraDcClampModifier(c: Character, system: CheckSystem, attr: string, opts?: { bond?: number; craftLevel?: number }): CheckModifier {
  const range = diceRangeFor(system, {
    attr, attrValue: attrOf(c, attr),
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx,
    sectRankIdx: sectDiceIdxById(c.sectRankId),
    bond: opts?.bond ?? 0, craftLevel: opts?.craftLevel ?? 0,
  });
  const cap = range.hi - 1;
  return {
    name: "era-dc-clamp",
    label: "时代难度钳制",
    beforeRoll(ctx) { if (ctx.dc > cap) ctx.dc = cap; },
  };
}
/**
 * U-442 观摩灵宝难度钳制（沿 #59/UI-22 教训与 U-439 时代钳
 * 制同口径）：观摩判定掷骰前过一遍——有效难度若高于本场
 * 探索骰面上限 −1，钳到上限 −1，绝不出现掷满也赢不了的
 * 必败。骰面范围按 rollCheck 同口径现算（探索系统、机缘
 * 检定）；钳制如实进判定明细的 modifierTrace（标签「灵宝
 * 难度钳制」），未触发时不留痕、不改数值。
 */
export function spiritTreasureDcClampModifier(c: Character): CheckModifier {
  const range = diceRangeFor("explore", {
    attr: "fortune", attrValue: attrOf(c, "fortune"),
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx,
    sectRankIdx: sectDiceIdxById(c.sectRankId),
    bond: 0, craftLevel: 0,
  });
  const cap = range.hi - 1;
  return {
    name: "spirit-dc-clamp",
    label: "灵宝难度钳制",
    beforeRoll(ctx) { if (ctx.dc > cap) ctx.dc = cap; },
  };
}
// ---------- U-440 量劫链（跨轮回世界大事件链） ----------
// 链状态只存 GameState.calamityChain 一处，全部挂钩只经
// 下面几个函数读，不散落直读字段；四环定义与全部数值见
// content.ts 的 CalamityChainDef 注释。老存档 calamity-
// Chain 缺失由注册表按当前世数初始化（见 savefields.ts
// 的迁移口径），本节函数对部分缺损的子字段再做一层归一
//（环序收敛 0–3、settled 只认 joined/watched、周期数至
// 少 1），构造/迁移之外的脏值不许把链带偏。
export function calamityChainOf(state: GameState): CalamityChainState {
  const raw = state.calamityChain as Partial<CalamityChainState> | undefined;
  const ringIndex = typeof raw?.ringIndex === "number" && Number.isFinite(raw.ringIndex)
    ? Math.min(CALAMITY_CHAIN.rings.length - 1, Math.max(0, Math.floor(raw.ringIndex))) : 0;
  const cyclesCompleted = typeof raw?.cyclesCompleted === "number" && Number.isFinite(raw.cyclesCompleted)
    ? Math.max(0, Math.floor(raw.cyclesCompleted)) : 0;
  const cycle = typeof raw?.cycle === "number" && Number.isFinite(raw.cycle)
    ? Math.max(1, Math.floor(raw.cycle)) : cyclesCompleted + 1;
  const settled = raw?.settled === "joined" || raw?.settled === "watched" ? raw.settled : "";
  return { cycle, ringIndex, settled, cyclesCompleted };
}
/** 本世所处量劫环定义（按链进度现查配置表）。 */
export function calamityRingOf(state: GameState): CalamityRingDef {
  return calamityRingAt(calamityChainOf(state).ringIndex);
}
/**
 * U-440 参与量劫难度钳制（沿 #59/UI-22 教训与 U-442 灵宝
 * 钳制同口径）：参与判定掷骰前过一遍——有效难度若高于本
 * 场探索骰面上限 −1，钳到上限 −1，绝不出现掷满也赢不了
 * 的必败（低境界撞后期环时全靠这一钳兜底）。骰面范围按
 * rollCheck 同口径现算（探索系统、机缘检定）；钳制如实
 * 进判定明细的 modifierTrace（标签「量劫难度钳制」），
 * 未触发时不留痕、不改数值。
 */
export function calamityDcClampModifier(c: Character): CheckModifier {
  const range = diceRangeFor("explore", {
    attr: "fortune", attrValue: attrOf(c, "fortune"),
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx,
    sectRankIdx: sectDiceIdxById(c.sectRankId),
    bond: 0, craftLevel: 0,
  });
  const cap = range.hi - 1;
  return {
    name: "calamity-dc-clamp",
    label: "量劫难度钳制",
    beforeRoll(ctx) { if (ctx.dc > cap) ctx.dc = cap; },
  };
}
/**
 * U-440 轮回推进（轮回落定的链结算步，reincarnate 在新世
 * 角色落定后调用）：结束的那一世按其链状态收尾——
 * 1. 本世当环未结算（settled 为 ""）→ 编年史补记「未亲
 *    历」（以结束世的 lifeNo 记账），环照样算走完；
 * 2. 推进一环：非末环 ringIndex +1；末环（西游量劫）走
 *    完 → 一个周期完成：cyclesCompleted +1、cycle +1、
 *    ringIndex 回 0，并返回 cycleCompleted=true——周期
 *    奖励（传承点 +配置 cycleLegacyPoints）的发放与日志
 *    由调用方落到新世角色上（此函数执行时 state.character
 *    已是新世，只管链状态与补记，不碰角色账目）；
 * 3. settled 清回 ""（新世当环尚未结算）。
 * 返回 { endedResult, endedRing, cycleCompleted } 供调用
 * 方写降生/奖励日志。链状态写入经 calamityChainOf 归一
 * 后的整对象，脏子字段不带进下一世。
 */
export function advanceCalamityChainAtRebirth(state: GameState, endedLifeNo: number): { endedResult: "joined" | "watched" | "unexperienced"; endedRing: CalamityRingDef; cycleCompleted: boolean } {
  const chain = calamityChainOf(state);
  const endedRing = calamityRingAt(chain.ringIndex);
  const endedResult: "joined" | "watched" | "unexperienced" = chain.settled === "" ? "unexperienced" : chain.settled;
  if (endedResult === "unexperienced") {
    pushLog(state, endedLifeNo, "event", `量劫链 · 未亲历：第 ${chain.cycle} 周期第 ${chain.ringIndex + 1} 环「${endedRing.name}」——这一世始终没撞上量劫临世的当口，劫气在你看不见的地方涨落了一回。环照样走完、链照样往前推：没亲历，也是一环的结局。`);
  }
  const isLastRing = chain.ringIndex >= CALAMITY_CHAIN.rings.length - 1;
  const next: CalamityChainState = isLastRing
    ? { cycle: chain.cycle + 1, ringIndex: 0, settled: "", cyclesCompleted: chain.cyclesCompleted + 1 }
    : { cycle: chain.cycle, ringIndex: chain.ringIndex + 1, settled: "", cyclesCompleted: chain.cyclesCompleted };
  state.calamityChain = next;
  return { endedResult, endedRing, cycleCompleted: isLastRing };
}

/**
 * U-439 潮汐危险侧：本世突破失败走火入魔概率——平世与
 * 遗迹世为检定配置表原值（BREAKTHROUGH_CHECK.backfire-
 * Chance），灵气潮汐世 ×tideBackfireMult 并以 tideBack-
 * fireCap 封顶。突破结算（actions-play）与风险预览
 *（breakthroughPreviewFor）共用本函数，两处同源。
 */
export function backfireChanceFor(c: Character): number {
  if (eraKindOf(c) !== "tide") return BREAKTHROUGH_CHECK.backfireChance;
  return Math.min(ERA_EVENTS.tideBackfireCap, BREAKTHROUGH_CHECK.backfireChance * ERA_EVENTS.tideBackfireMult);
}
/**
 * U-439 遗迹收益侧：地点掉落三掷（功法残页/探索拾矿/法
 * 宝掉落）的有效命中概率——遗迹世按配置 dropChanceMult
 * 放大、封顶 100%，其余世为原概率。三掷的掷骰点共用本
 * 函数（maybeDropTechniquePage / maybeDropOre / maybe-
 * DropArtifact）。
 */
export function eraDropChancePct(c: Character, basePct: number): number {
  if (eraKindOf(c) !== "ruins") return basePct;
  return Math.min(100, basePct * ERA_EVENTS.dropChanceMult);
}
/**
 * U-438：大灾状态对账（补发 catch-up 的统一入口，幂等）：
 * 在三处统一调用——advanceMonths 年度结算 tick、轮回结
 * 算完成（reincarnate 落定新世后）、loadState 存档读入/
 * 迁移。按当前世界年与已记账周期比较——待处置周期
 *（handledCycle + 1）的预警年已到且未预警 → 记 warned-
 * Cycle 并排队预警事件、开启备战窗口；大灾年已到（含
 * 已过大灾年：轮回交替期错过触发年、旧存档推导跳年等
 * 情形）→ 立即排队大灾事件补发，不等下一个整百年（预
 * 警尚未呈现时大灾排队直接顶替预警排队——大灾已至、
 * 预警自明，warnedCycle 一并记账）。已排队时不重复记
 * 账，同一周期只补发一次；结算落定后 handledCycle 推
 * 进、对账自然指向下一周期。角色已陨落时同样记账排队
 *（呈现由 presentQueuedBeastEvent 在陨落期顺延到下一
 * 世），保证大灾跨轮回交替不丢失。
 */
export function settleBeastTideYear(state: GameState): void {
  const c = state.character;
  if (!c) return;
  const bt = state.beastTide;
  if (!bt) return;
  const wy = worldYearOf(state);
  const pending = bt.handledCycle + 1;
  if (bt.queuedKind === "tide") return;
  if (wy >= beastTideYearOf(pending)) {
    bt.warnedCycle = Math.max(bt.warnedCycle, pending);
    bt.queuedKind = "tide";
    bt.queuedCycle = pending;
    return;
  }
  if (bt.queuedKind === "warning") return;
  if (wy >= beastWarnYearOf(pending) && bt.warnedCycle < pending) {
    bt.warnedCycle = pending;
    bt.queuedKind = "warning";
    bt.queuedCycle = pending;
  }
}

/** U-438：把妖潮预警摆成待决事件（单选项，选定即了结）。 */
export function presentBeastWarning(state: GameState, cycle: number): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return;
  const wy = worldYearOf(state);
  const tideYear = beastTideYearOf(cycle);
  c.pendingEvent = {
    id: "beast-warning", title: "妖潮预警", art: "village",
    desc: `边荒烽火连天，斥候与逃难的凡人把同一个消息带回了山门：兽潮正在北境集结。宗门长老掐算时日——世界历第 ${wy} 年，距整百年的大潮之年（第 ${tideYear} 年）只剩 ${Math.max(0, tideYear - wy)} 年。百年一次的妖兽之乱不是传闻：届时潮头大妖率群兽叩城，凡人城池首当其冲，宗门必须提前备战、守城护民。\n【备战】自此刻起至大灾触发为止，地图页顶部会常驻「妖潮将至」备战卡：捐灵石、宗门差事加练、加固城防，三种备战至多做 ${BEAST_TIDE.prepMax} 次，每做一次，大灾难度修正 ${BEAST_TIDE.prepModifierPer}（封顶 ${BEAST_TIDE.prepModifierCap}）——备战做在平时，大灾时才见分晓。`,
    beast: { kind: "warning", cycle },
    options: [
      { label: "知道了，着手备战", hint: "不掷骰 · 烽火已传回山门——去地图页顶部的备战卡上捐灵石、加练、固防，赶在大灾之前把城防备足", attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🔥 妖潮预警 · 世界历第 ${wy} 年：北境兽潮集结，百年大灾（第 ${tideYear} 年）将至——备战窗口开启（至大灾触发为止）：地图页顶部备战卡可捐灵石 / 差事加练 / 加固城防，至多 ${BEAST_TIDE.prepMax} 次，每次大灾难度修正 ${BEAST_TIDE.prepModifierPer}、封顶 ${BEAST_TIDE.prepModifierCap}。`);
}

/** U-438：把妖兽之乱本体摆成待决事件（三选，见 settleBeastTide）。 */
export function presentBeastTide(state: GameState, cycle: number): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return;
  const wy = worldYearOf(state);
  const tideYear = beastTideYearOf(cycle);
  const mod = beastPrepModifierOf(state);
  const prepText = state.beastTide.prepCount > 0
    ? `这三年备战没有白费：已备战 ${state.beastTide.prepCount} 次，大灾难度修正 ${mod}（判定明细里可见）。`
    : "这三年未曾备战——难度无修正，唯有硬碰硬。";
  const enemy = beastFoeEnemy(state);
  c.pendingEvent = {
    id: "beast-tide", title: "妖兽之乱", art: "demonfront",
    desc: `${wy >= tideYear ? `世界历第 ${wy} 年，整百年的大灾之年已至` : `世界历第 ${wy} 年，距整百年的大灾之年（第 ${tideYear} 年）只剩 ${tideYear - wy} 年`}——妖兽之乱压境而来。潮头大妖「${BEAST_TIDE.foeName}」率群兽漫山遍野而来，凡人城池的烽火台一座接一座亮起。宗门守土有责，这一战躲不过去。${prepText}\n【三选】出城迎击：亲自迎战潮头大妖，胜负定大灾成败（这一战点到为止：败北气血最低留 1 点，绝不会因此丢了性命）。固守待援：据城死守、等援军合围，过一次检定定成败。疏散凡人：不战——先把凡人撤出险地，保人不保财：声望与气血不变，灵石按疏散耗用扣 ${BEAST_TIDE.evacuateStonesLoss}（不足扣到 0），不发成功奖励。大灾成：宗门声望 +${BEAST_TIDE.successSectGain}、灵石 +${BEAST_TIDE.successStones}；大灾败：宗门声望 −${BEAST_TIDE.failSectLoss}、灵石 −${BEAST_TIDE.failStonesLoss}（扣到 0）、气血 −${BEAST_TIDE.failHpLoss}（钳到至少留 1，绝不致死）。`,
    beast: { kind: "tide", cycle },
    options: [
      { label: "出城迎击", hint: `斗法检定 · 迎战潮头大妖「${BEAST_TIDE.foeName}」：胜 = 大灾成功（宗门声望 +${BEAST_TIDE.successSectGain}、灵石 +${BEAST_TIDE.successStones}，斗法缴获另计）；负 = 大灾失败（再按失败结算扣声望/灵石/气血，气血钳到至少留 1 点、不致死）${mod !== 0 ? `；备战修正 ${mod} 已计入本场斗法难度` : ""}`, attr: "might", dc: combatDc(enemy) },
      { label: "固守待援", hint: `机缘检定 · 据城死守等援军合围：成 = 大灾成功（宗门声望 +${BEAST_TIDE.successSectGain}、灵石 +${BEAST_TIDE.successStones}）；败 = 大灾失败（宗门声望 −${BEAST_TIDE.failSectLoss}、灵石 −${BEAST_TIDE.failStonesLoss}、气血 −${BEAST_TIDE.failHpLoss} 钳到至少留 1 点、不致死），本选项自身不另扣气血${mod !== 0 ? `；备战修正 ${mod} 已计入判定难度` : ""}`, attr: "fortune", dc: beastHoldDcFor(c.realmIdx) },
      { label: "疏散凡人", hint: `不掷骰 · 保声望弃资源：声望不变、气血不变，灵石 −${BEAST_TIDE.evacuateStonesLoss}（不足扣到 0），不发成功奖励——人保住了，这一轮大灾即告处置`, attr: "body", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🐗 妖兽之乱 · 世界历第 ${wy} 年：百年大灾临城——「${BEAST_TIDE.foeName}」率群兽叩关（已备战 ${state.beastTide.prepCount} 次、难度修正 ${mod}）。迎击、固守，还是疏散凡人？`);
}

/**
 * U-438：排队大灾事件的补呈现（saveState 落盘挂点调用，
 * 排在年度事件补呈现之后——同一落盘里年度事件先摆、大
 * 灾顺延到下一次落盘，不吞不叠）：排队在、角色活着、当前
 * 无待决事件且不在分叉路线/渡劫中时立刻摆出并清排队。
 * 角色已陨落时保留排队（大灾挂世界历，下一世继续呈现，
 * 不随本世作罢——与年度事件的作罢口径相区分，定夺原文
 * 「按现有待决排队顺延，不许丢失」）；排队周期已被处置
 * （构造存档）时清排队防重复。
 */
export function presentQueuedBeastEvent(state: GameState): void {
  const bt = state.beastTide;
  if (!bt || !bt.queuedKind) return;
  const c = state.character;
  if (!c || c.dead) return;
  if (bt.queuedCycle <= bt.handledCycle) { bt.queuedKind = ""; bt.queuedCycle = 0; return; }
  if (c.pendingEvent || c.route || c.tribulation) return;
  const kind = bt.queuedKind;
  const cycle = bt.queuedCycle;
  bt.queuedKind = "";
  bt.queuedCycle = 0;
  if (kind === "warning") presentBeastWarning(state, cycle);
  else presentBeastTide(state, cycle);
}

// 妖潮敌手的斗法敌手形态：tier/might 由配置表 beast-tide
// .json 标定（beastFoeStats：tier = 玩家当前境界、might
// 随境界同步缩放，相对差距），难度走既有 combatDc 口径
//（resolveFight 内部查表），与借势对头、争夺者、遗种、
// 秘境 Boss 同一条链；locations 恒空——潮头大妖只经大灾
// 呈现现身，不进任何地点的普通敌人池。
export function beastFoeEnemy(state: GameState): EnemyDef {
  const c = state.character;
  const stats = beastFoeStats(c?.realmIdx ?? 0);
  return { id: "beast_tide_foe", name: BEAST_TIDE.foeName, desc: "百年妖潮的潮头大妖，獠牙如戟、煞气冲霄，率群兽叩城而来。", tier: stats.tier, might: stats.might, locations: [] };
}

/**
 * U-438：备战难度修正的判定修正链条目——备战修正（−2/次、
 * 封顶 −6）以 modifier 形态叠加到大灾两条判定链（迎击
 * 斗法 / 固守探索）的难度上：beforeRoll 钩子在换算后的
 * 生效难度上加修正值，modifierTrace 里以「备战加固」标
 * 签留痕（dc 前后值与增减逐项可见），判定明细与日志可
 * 对账。修正为 0（未备战）时不挂链——明细里无此条即未
 * 备战，与借势声望加成为 0 时仍挂链的口径相区分：备战
 * 修正是玩家亲手做的功课，做了才留痕。
 */
export function beastPrepModifierChain(state: GameState): CheckModifier[] {
  const mod = beastPrepModifierOf(state);
  if (mod === 0) return [];
  return [{
    name: "beast-tide-prep",
    label: "备战加固",
    beforeRoll(ctx) { ctx.dc += mod; },
  }];
}

/**
 * U-438：大灾成败结算（迎击/固守共用，疏散不走本函数）：
 * 声望只走既有 sectContrib 通道（applyReputation 同口径、
 * 下限 0）；成功灵石定额入账；失败灵石扣到 0 为止、气
 * 血扣 failHpLoss 但钳到至少留 1、dead 恒 false（本函数
 * 绝不调 checkDeath、不动 dead 标记）。返回一句人话摘
 * 要（供结果文案与日志逐项对账）。
 */
export function settleBeastTideOutcome(state: GameState, success: boolean): string {
  const c = state.character;
  if (!c) return "";
  if (success) {
    const repText = applyReputation(state, c, "", { sect: BEAST_TIDE.successSectGain });
    c.stones += BEAST_TIDE.successStones;
    return `${repText}、灵石 +${BEAST_TIDE.successStones}（现有 ${c.stones}）`;
  }
  const repText = applyReputation(state, c, "", { sect: -BEAST_TIDE.failSectLoss });
  const stonesLoss = Math.min(c.stones, BEAST_TIDE.failStonesLoss);
  c.stones -= stonesLoss;
  const hpBefore = c.hp;
  c.hp = Math.max(1, c.hp - BEAST_TIDE.failHpLoss);
  const hpLoss = hpBefore - c.hp;
  return `${repText}、灵石 −${stonesLoss}（现有 ${c.stones}）、气血 −${hpLoss}（余 ${c.hp}，钳制不致死）`;
}

/**
 * U-438：妖兽之乱本体结算（chooseOption 的 beast 分支调
 * 用，choice 为三选下标语义：fight 出城迎击 / hold 固守
 * 待援 / evacuate 疏散凡人）：
 * - fight：战斗本体走既有斗法链 resolveFight（潮头大妖
 *   按当前境界配档），以 nonLethal 口径调用——败北气血
 *   钳 1、不调 checkDeath；备战修正走判定修正链叠加斗
 *   法难度（明细留痕）。胜 = 大灾成功、负 = 大灾失败，
 *   再走成败结算（settleBeastTideOutcome）；斗法本体自
 *   带的缴获/伤势与大灾结算并行不悖（与借势战斗同口
 *   径），结果文案两段都交代；
 * - hold：一次探索判定（机缘检定，难度以待决选项为准
 *   ——摆出时已按 beastHoldDcFor 随境界标定），备战修正
 *   同走判定修正链；成败走成败结算（本选项自身不另扣
 *   气血，失败的气血账只出成败结算一笔）；
 * - evacuate：无判定——声望/气血不变，灵石扣 evacuate-
 *   StonesLoss（不足扣到 0），不发成功奖励。
 * 三路共同收尾：handledCycle 记到本周期（本周期内不再
 * 触发）、备战计数清零（窗口随之关闭），编年史记一条
 * 大灾结算条目。
 */
export function settleBeastTide(state: GameState, cycle: number, choice: "fight" | "hold" | "evacuate", opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const bt = state.beastTide;
  const wy = worldYearOf(state);
  const prepCount = bt?.prepCount ?? 0;
  const mod = beastPrepModifierOf(state);
  const finish = () => {
    if (bt) { bt.handledCycle = Math.max(bt.handledCycle, cycle); bt.prepCount = 0; }
  };
  if (choice === "evacuate") {
    const loss = Math.min(c.stones, BEAST_TIDE.evacuateStonesLoss);
    c.stones -= loss;
    c.lastRoll = { label: "妖兽之乱·疏散凡人", dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你没有迎战——先把城里的凡人一队队撤往后山与宗门庇护地。妖潮过处，空城无伤亡：声望不变、气血不变，疏散耗用灵石 ${loss}（现有 ${c.stones}）。人保住了，财就顾不上了。` };
    pushLog(state, c.lifeNo, "event", `🐗 妖兽之乱 · 世界历第 ${wy} 年——疏散凡人：你弃城保人，凡人无一伤亡（声望不变、气血不变），疏散耗用灵石 −${loss}（现有 ${c.stones}），不发成功奖励。本轮大灾已处置（本轮备战 ${prepCount} 次、难度修正 ${mod}，随结算清零）。`);
    finish();
    return;
  }
  if (choice === "fight") {
    const enemy = beastFoeEnemy(state);
    resolveFight(state, c, enemy, undefined, { nonLethal: true, checkModifiers: beastPrepModifierChain(state) });
    const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
    const outcomeText = settleBeastTideOutcome(state, won);
    if (c.lastRoll) c.lastRoll = { ...c.lastRoll, text: `${c.lastRoll.text} 大灾结算：${won ? `你迎击得胜，百年妖潮就此击退——${outcomeText}` : `你迎击败北，妖潮破城而过——${outcomeText}`}。` };
    pushLog(state, c.lifeNo, won ? "event_ok" : "event_fail", `🐗 妖兽之乱 · 世界历第 ${wy} 年——出城迎击：你与潮头大妖「${enemy.name}」决战于城下，${won ? "胜" : "败"}（备战 ${prepCount} 次、难度修正 ${mod} 已计入本场斗法判定明细）。大灾结算：${outcomeText}。本轮大灾已处置，备战计数清零。`);
    finish();
    return;
  }
  // choice === "hold"：固守待援——一次探索判定定成败。
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), beastPrepModifierChain(state), "normal", { system: "explore" });
  const traceText = formatModifierTrace(roll.detail.modifierTrace);
  const outcomeText = settleBeastTideOutcome(state, roll.success);
  c.lastRoll = { label: "妖兽之乱·固守待援", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: roll.success, text: roll.success
    ? `你率门人据城死守，箭楼符阵轮番亮起，硬生生把潮头压在城墙之外——援军号角自后山响起时，群兽如退潮般散去。大灾结算：${outcomeText}。`
    : `城防终究被潮头冲开一角，群兽涌入又退出，城里城外一片狼藉——这一轮大灾，没能守住。大灾结算：${outcomeText}。`, detail: roll.detail };
  pushLog(state, c.lifeNo, roll.success ? "event_ok" : "event_fail", `🐗 妖兽之乱 · 世界历第 ${wy} 年——固守待援：${roll.success ? "守住了" : "没守住"}（判定明细：${roll.detail.text}${traceText ? `（${traceText}）` : ""}；备战 ${prepCount} 次、难度修正 ${mod}）。大灾结算：${outcomeText}。本轮大灾已处置，备战计数清零。`);
  finish();
}
// ---------- U-416 属性共鸣 / 失衡：状态判定与紊乱 debuff ----------
// 状态只读现有四维（attrOf 口径：本体属性 + 天赋修正，与判定链
// 用的属性同一把尺），实时计算、不落盘：四维最高 / 最低的比值
// ≤ 配置 resonanceMaxRatio（1.6）为「四象共鸣」，≥ 配置
// imbalanceMinRatio（2.5）为「灵力失衡」，中间为「平稳」。最
// 低值按 1 兜底（防极端修正把某维压到 0 时除零）。属性变化
// （降生 / 法宝解封 / 轮回分配等）后状态即时跟随，无需任何维护。
export type ResonanceKind = "resonance" | "balanced" | "imbalance";
export interface ResonanceState { kind: ResonanceKind; ratio: number }
export function resonanceStateOf(c: Character): ResonanceState {
  const vals = [attrOf(c, "might"), attrOf(c, "sense"), attrOf(c, "fortune"), attrOf(c, "body")];
  const hi = Math.max(...vals);
  const lo = Math.max(1, Math.min(...vals));
  const ratio = hi / lo;
  const kind: ResonanceKind = ratio <= RESONANCE.resonanceMaxRatio ? "resonance" : ratio >= RESONANCE.imbalanceMinRatio ? "imbalance" : "balanced";
  return { kind, ratio };
}
/** U-416：灵力紊乱是否生效中（到期月份未到且未清零）。 */
export function resonanceDisorderActive(c: Character): boolean {
  const until = typeof c.resonanceDisorderUntil === "number" && Number.isFinite(c.resonanceDisorderUntil) ? c.resonanceDisorderUntil : 0;
  return until > 0 && c.totalMonths < until;
}
/** U-416：灵力紊乱剩余月数（未生效时 0）——角色页展示用。 */
export function resonanceDisorderMonthsLeft(c: Character): number {
  return resonanceDisorderActive(c) ? Math.max(0, Math.floor(c.resonanceDisorderUntil - c.totalMonths)) : 0;
}
/**
 * U-416：紊乱到期结算（advanceMonths 时间推进口调用）：累计月
 * 份越过到期月份的那一刻，紊乱自动消散——记一条日志并把到期
 * 字段清零（此后不再重复记）。未到期 / 无紊乱时一字不动。
 */
export function settleResonanceDisorder(state: GameState): void {
  const c = state.character;
  if (!c) return;
  const until = typeof c.resonanceDisorderUntil === "number" && Number.isFinite(c.resonanceDisorderUntil) ? c.resonanceDisorderUntil : 0;
  if (until <= 0 || c.totalMonths < until) return;
  c.resonanceDisorderUntil = 0;
  if (!c.dead) pushLog(state, c.lifeNo, "event_ok", `🌿 灵力紊乱期满消散：经脉里的乱流养了这些时日，终于尽数平复——修炼收益不再打折。`);
}

export function advanceYears(state: GameState, years: number): void {
  advanceMonths(state, years * TIME_COSTS.monthsPerYear);
}
/** 按动作键推进耗时（配置表 costs）。 */
export function advanceActionMonths(state: GameState, key: TimeCostKey): void {
  // U-364 隐忍蓄力：蓄力姿态中每完成一次非斗法行动，蓄力 +1 层
  // （封顶配置 maxCount）——「若干行动内不主动斗法」的计数以行
  // 动为单位（不按月数，防一次长闭关瞬间蓄满）；斗法行动本身
  // 不在此列（它在 resolveFight 里倾泻并清零）。满层时静默。
  const c = state.character;
  if (c && key !== "fight" && c.chargeStance && (c.chargeCount ?? 0) < COMBAT_ARTS.charge.maxCount) {
    c.chargeCount = (c.chargeCount ?? 0) + 1;
    if (c.chargeCount >= COMBAT_ARTS.charge.maxCount) {
      pushLog(state, c.lifeNo, "fight", `💥 蓄力已满 ${c.chargeCount} 层：下一场斗法判定 +${chargeBonusFor(c.chargeCount)}——何时出手，你说了算。`);
    }
  }
  advanceMonths(state, timeCostMonths(key));
}
/** 第 29 批 U-144：实际旅行耗时——驻地建有马厩时按配置打折（至少 1 个月），日志与推进同源。 */
export function travelMonthsFor(state: GameState, locationId: string): number {
  const base = travelMonthsTo(locationId);
  const c = state.character;
  return c && groundBuilt(c, "stable") && base > 1
    ? Math.max(1, Math.ceil(base * (100 - SECT_ESTATE.grounds.stableTravelCutPct) / 100))
    : base;
}
/** 按目的地推进旅行耗时（配置表 travelMonths，1–6 月；马厩打折见 travelMonthsFor）。 */
export function advanceTravelMonths(state: GameState, locationId: string): void {
  advanceMonths(state, travelMonthsFor(state, locationId));
}

// ---------- U-609 寿元按月结算（Q37 细时钟第二项） ----------
// 寿元上限仍以年存（lifespan，境界表/天赋/延寿口径不变），结算时
// 一律换算成月与累计月份 totalMonths 比较：120 岁 = 1440 月。寿终
// 判定按月触发——累计月份一跨过上限即坐化，不必等年龄整岁跳变；
// 任何按「余下寿元」做的守卫（如祭练承世玉）同样先换算成月再比。
/** 寿元上限换算成月。 */
export function lifespanMonthsOf(c: { lifespan: number }): number {
  return c.lifespan * TIME_COSTS.monthsPerYear;
}
/** 距寿元上限还剩的月数（已越限为 0）。 */
export function lifespanMonthsLeft(c: { lifespan: number; totalMonths: number }): number {
  return Math.max(0, lifespanMonthsOf(c) - c.totalMonths);
}
/** 年数换算成月（与 advanceYears 同一换算，供寿元类守卫按月比较）。 */
export function monthsOfYears(years: number): number {
  return years * TIME_COSTS.monthsPerYear;
}
// 享年文案按月口径：整岁写「X岁」，有余月写「X岁Y个月」。
function ageMonthsText(totalMonths: number): string {
  const years = Math.floor(totalMonths / TIME_COSTS.monthsPerYear);
  const rem = totalMonths % TIME_COSTS.monthsPerYear;
  return rem > 0 ? `${years}岁${rem}个月` : `${years}岁`;
}

// U-014 主动轮回（Q30 定夺口径）：只在三种当口开放——本世突破
// 失败过（breakFails ≥ 1）、修为已满本阶门槛卡在瓶颈（cultiv-
// ation ≥ threshold）、寿元将尽（剩余寿元月数 ≤ 配置表 nearEnd-
// Months）；不做随时可主动轮回（防随时自杀刷轮回）。代价与正常
// 陨落无异：本世提前结束、修为照 Q3 只留一成、其余按正常轮回
// 结算。respond 与动作守卫共用此判定，口径单点。
export function voluntaryRebirthEligibility(c: Character): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if ((c.breakFails ?? 0) >= 1) reasons.push(`本世突破失败过（${c.breakFails} 次）——道心已裂，可主动轮回`);
  if (c.cultivation >= threshold(c.realmIdx, c.stageIdx)) reasons.push("修为已满本阶门槛、卡在瓶颈——进无可进，可主动轮回");
  const left = lifespanMonthsLeft(c);
  if (left <= CAUSALITY_SETTLE.voluntaryNearEndMonths) reasons.push(`寿元将尽（余 ${Math.floor(left / 12)} 年 ${left % 12} 个月）——可主动轮回`);
  return { eligible: reasons.length > 0, reasons };
}
// 第 20 批 U-069/U-120：散功重修双形态与化凡感悟。触发与主动
// 轮回同口径（Q19：突破失败过 / 卡瓶颈 / 寿元将尽，判定共用
// voluntaryRebirthEligibility，不做随时可散）；感悟换算与突破
// 减档全在 revival-paths.json。散功（化凡）：境界与战力归零、
// 仅重算寿元，散去的修为按换算式折成道境感悟留下——感悟按水
// 位记账（daoInsightGranted），同世反复散功只补「曾达换算量 −
// 已发放」的差额，防散功→重修→再散功刷感悟。轮回草形态：境
// 界与战力原样保留、仅重算寿元，感悟不增不减。
/** U-120：按角色当刻境界/小阶/功法层数算散功可换的感悟总量。 */
export function daoInsightGainFor(c: Character): number {
  let layers = 0;
  for (const [tid, entry] of Object.entries(c.techProgress ?? {})) {
    const tech = TECHNIQUES.find((t) => t.id === tid);
    if (!tech || !entry || entry.points <= 0) continue;
    layers += techLayerBreakdown(tech, entry.points).layer;
  }
  return Math.max(0, Math.floor(
    c.realmIdx * REVIVAL_PATHS.insightPerRealm
    + c.stageIdx * REVIVAL_PATHS.insightPerStage
    + layers * REVIVAL_PATHS.insightPerTechLayer,
  ));
}
/** U-069：按目标境界「重算寿元」——境界表寿元为基，叠天赋天生
 * 寿长（t_longlife ×1.2）与形态寿元倍率，与降生落定同序同口径。 */
export function recalcLifespanYearsFor(state: GameState, c: Character, realmIdx: number): number {
  const def = realmsFor(state.settings)[realmIdx];
  let years = def?.lifespan ?? c.lifespan;
  if (c.talentIds.includes("t_longlife")) years = Math.floor(years * 1.2);
  const form = formDefOf(c);
  if (form && form.lifespanMult !== 1) years = Math.floor(years * form.lifespanMult);
  return Math.max(1, years);
}
/** U-069：执行散功重修（form = "scatter" 化凡散功 / "grass" 服
 * 轮回草）。守卫（触发当口/待决事件/路线/草药持有）在动作层，
 * 本函数只落定与记账，返回落定摘要供动作层日志/响应使用。 */
export function disperseCultivation(state: GameState, c: Character, form: "scatter" | "grass"): { insightGained: number; lifespanYears: number } {
  const realms = realmsFor(state.settings);
  if (form === "grass") {
    c.reincarnationGrass = Math.max(0, (c.reincarnationGrass ?? 0) - 1);
    const years = recalcLifespanYearsFor(state, c, c.realmIdx);
    c.age = 16;
    c.totalMonths = 16 * TIME_COSTS.monthsPerYear;
    c.lifespan = years;
    c.hp = c.maxHp;
    c.mp = c.maxMp;
    pushLog(state, c.lifeNo, "system", `🌿 轮回草：你服下轮回草（余 ${c.reincarnationGrass} 株），药力化开——境界与战力原样保留，只把寿元重算：年岁回到十六、寿元上限重定为 ${years} 年。道境感悟 ${c.daoInsight ?? 0} 点不增不减，仍在心头。`);
    return { insightGained: 0, lifespanYears: years };
  }
  const convertible = daoInsightGainFor(c);
  const gained = Math.max(0, convertible - (c.daoInsightGranted ?? 0));
  c.daoInsight = (c.daoInsight ?? 0) + gained;
  c.daoInsightGranted = (c.daoInsightGranted ?? 0) + gained;
  const beforeRealm = realmText(c, state.settings);
  const def = realms[0];
  c.realmIdx = 0;
  c.stageIdx = 0;
  c.cultivation = 0;
  c.totalCultivation = 0;
  c.breakFails = 0;
  c.lifeCultGained = 0;
  c.lifeCultCapLogged = false;
  // 仙命是大境界突破时选定的（炼气无仙命）——散回炼气一并散去。
  c.immortalFate = null;
  c.pendingImmortalFate = null;
  if (def) {
    c.maxHp = def.hp + (c.talentIds.includes("t_sturdy") ? 20 : 0);
    c.maxMp = def.mp + (c.talentIds.includes("t_focus") ? 20 : 0);
  }
  c.hp = c.maxHp;
  c.mp = c.maxMp;
  const years = recalcLifespanYearsFor(state, c, 0);
  c.age = 16;
  c.totalMonths = 16 * TIME_COSTS.monthsPerYear;
  c.lifespan = years;
  const dcDown = daoInsightDcDown(c.daoInsight);
  pushLog(state, c.lifeNo, "system", `🍂 散功重修（化凡）：你散去${beforeRealm}的一身修为，归于凡人——境界与战力清零、年岁回到十六、寿元重算为 ${years} 年，从头再修。散去的修为化作道境感悟 +${gained}（现有感悟 ${c.daoInsight} 点${dcDown > 0 ? `，已成气候：此后突破难度 −${dcDown}` : ""}）——修为散得，感悟不丢（感悟按本世曾达之境记账水位 ${c.daoInsightGranted}，同世再散功只补差额）。`);
  return { insightGained: gained, lifespanYears: years };
}
// U-037/U-039：本次结算已花的功德（机缘价 + 净化价，按配置现
// 算）；功德余量 = re.merit − 本值。re 为空（无结算）时为 0。
export function meritSpentOf(re: Reincarnation | null): number {
  if (!re) return 0;
  let spent = 0;
  for (const id of re.meritFateIds ?? []) spent += meritFateById(id)?.cost ?? 0;
  for (const id of re.awakenedTreasureIds ?? []) spent += dormantTreasureByArtifactId(id)?.cost ?? 0;
  return spent;
}
export function checkDeath(state: GameState, cause: string) {
  const c = state.character;
  if (!c || c.dead) return;
  // 第 56 批 U-536：必死节点破局锁存——境界/灵石型破局条
  // 件在死亡结算口统一派生判定（达成当刻锁存 + 留痕，一
  // 世一次；锁存后期限不再生效）；敌手型在斗法胜场锁存
  // （resolveFight 胜场分支）。无节点（旧档本世）逐字不变。
  const doomNode = c.doomNodeId ? doomNodeById(c.doomNodeId) : undefined;
  if (doomNode && !c.doomBroken) {
    const brokenNow = doomNode.breakKind === "realm" ? c.realmIdx >= (doomNode.breakRealm ?? 99)
      : doomNode.breakKind === "stones" ? c.stones >= (doomNode.stones ?? Number.MAX_SAFE_INTEGER)
        : false;
    if (brokenNow) {
      c.doomBroken = true;
      pushLog(state, c.lifeNo, "mainline", `🔓 必死节点破局 · ${doomNode.name}：${doomNode.breakText}`);
      recordClue(state, "doom", `必死节点破局 · ${doomNode.name}`, doomNode.breakText, doomNode.name);
    }
  }
  if (c.hp <= 0) {
    c.hp = 0; c.dead = true; c.deathCause = cause;
    pushLog(state, c.lifeNo, "death", `第${c.lifeNo}世陨落：${cause}。享年${ageMonthsText(c.totalMonths)}，止步${realmText(c, state.settings)}。`);
    // 第 50 批 U-449：险地试错手记——在高危地点陨落，把该
    // 地的地形与敌手情报记进跨世手记（死亡成本一字不改、
    // 只加信息保留）；下世再闯该地，事件难度按手记折算
    // 降低（见 presentDrawnEvent 的手记挂钩）。
    if (perilZoneAt(c.locationId)) {
      const notes = (state.perilNotes ??= {});
      notes[c.locationId] = (notes[c.locationId] ?? 0) + 1;
      const locName = locById(c.locationId)?.name ?? c.locationId;
      pushLog(state, c.lifeNo, "system", `📓 探索手记：你陨落在「${locName}」——但这一世没白死：地形、敌手与宝物的位置都记进了手记（「${locName}」手记 ${notes[c.locationId]} 条）。下一世再闯此地，事件难度按手记降低 ${perilNoteDiscountOf(state, c.locationId)} 点。`);
    }
  } else if (c.totalMonths >= lifespanMonthsOf(c)) {
    c.dead = true; c.deathCause = "寿元耗尽，坐化于洞府之中";
    pushLog(state, c.lifeNo, "death", `第${c.lifeNo}世寿终：享年${ageMonthsText(c.totalMonths)}，止步${realmText(c, state.settings)}。`);
  } else if (doomNode && !c.doomBroken && c.totalMonths >= doomNode.deadlineAgeMonths) {
    // 第 56 批 U-536：必死节点期限已至而未破局——按该节点
    // 死亡进轮回（只加此一条死亡路径，寿元数值本身不改；
    // 已破局或无节点时逐字不变）。
    c.dead = true; c.deathCause = `必死节点未破：${doomNode.name}`;
    pushLog(state, c.lifeNo, "death", `第${c.lifeNo}世陨落：必死节点「${doomNode.name}」期限已至而未破局。${doomNode.text}享年${ageMonthsText(c.totalMonths)}，止步${realmText(c, state.settings)}。`);
  }
  // 第 54 批 U-504：陨落/寿终当刻，前世尸体与语音日志留在
  // 死亡现场（跨世单槽、新一世陨落覆盖旧现场）——下一世到
  // 该地点凭吊，可读留音、得线索（见 actions-batch54 的
  // visitCorpse）。只记现场、不动任何死亡结算数值。
  if (c.dead) {
    state.corpseSite = { locationId: c.locationId, lifeNo: c.lifeNo, logIndex: Math.abs(c.lifeNo) % STORY_ARC.corpseLogs.length, claimed: false };
    // 第 56 批 U-540：每世留下一件信物——死亡当刻按世号轮
    // 定本世信物、留在其藏处（单槽：新一世陨落覆盖旧信物，
    // 未寻回的约随之沉入长河）；下一世到藏处凭信物寻回
    // （actions-batch56 的 followKeepsake）。
    {
      const keep = keepsakeForLife(c.lifeNo);
      state.keepsakeId = keep.id;
      state.keepsakeFromLife = c.lifeNo;
      state.keepsakeClaimed = false;
      pushLog(state, c.lifeNo, "mainline", `🎐 留给来世的信物 · ${keep.name}：${keep.promise}（信物留在${locById(keep.locationId)?.name ?? keep.locationId}——下一世到那里，凭信物把这段约续上。）`);
    }
    // 第 55 批 U-524：死亡推进主线——死亡次数（即世号）命
    // 中对话解锁表时，奈何桥畔解锁一段新对话、揭示前世/
    // 身世，并记入线索日志。主线靠死得多推进：未命中表项
    // 的世逐字不变。
    const dlg = STORY_ARC2.deathDialogues.find((d) => d.deathNo === c.lifeNo);
    if (dlg) {
      pushLog(state, c.lifeNo, "mainline", `🌉 死亡间隙 · ${dlg.speaker}的新话：第${dlg.deathNo}次死亡，桥畔的人终于肯多说几句了。${dlg.text}（主线靠死得多推进——这段话已记入线索日志。）`);
      recordClue(state, "death", `死亡对话 · ${dlg.speaker}（第${dlg.deathNo}次死亡）`, dlg.text, dlg.speaker);
    }
    // 第 55 批 U-513：历史大势分章——每满 livesPerEra 世，
    // 一纪落幕：按本纪新集碎片数定结局（昌盛/萧索），记入
    // eraRecords，并把结局的出身偏向池留给下一纪开局的降
    // 生抽选（buildReincarnation 并入 extraOrigins）。未满
    // 一纪的世逐字不变。
    const per = STORY_ARC2.eras.livesPerEra;
    if (c.lifeNo % per === 0) {
      const eraIdx = c.lifeNo / per - 1;
      const gained = Math.max(0, state.mainline.shards - (state.eraShardBase ?? 0));
      const outcome = gained >= STORY_ARC2.eras.shardGoal ? STORY_ARC2.eras.outcomes.rise : STORY_ARC2.eras.outcomes.fall;
      state.eraRecords = [...(state.eraRecords ?? []), { eraIdx, outcomeId: outcome.id, gained }];
      state.eraBiasOrigins = [...outcome.origins];
      state.eraShardBase = state.mainline.shards;
      const era = eraDefFor(eraIdx);
      pushLog(state, c.lifeNo, "mainline", `📜 历史大势 · 「${era.name}」落幕：这一纪（${per} 世）你新集碎片 ${gained} 枚，大势结局——「${outcome.name}」。${outcome.text}（下一纪的出身候选已按此偏向，抽选规则本身不变。）`);
    }
    // 第 68 批：挑战模式死亡口结算（U-032 倒计时判负 /
    // U-531 资粮境界记账）——挑战未开启时逐字不变。
    settleChallengeAtDeath(state);
  }
}
// 第 55 批 U-511：降生当刻落定本世守护目标——按世号在名
// 册内轮定（家人/宗门轮替），状态归零、断档开关清零（上
// 一世失守的断档不带进新一世：下一世重查）。与 create-
// Character / reincarnate 两降生落定点共用（applyBirth-
// Identity 同路调用）。返回播报文案。
export function assignGuardTarget(state: GameState, c: Character): string {
  const t = guardTargetForLife(c.lifeNo);
  c.guardTargetId = t.id;
  c.guardStatus = "";
  c.guardBroken = false;
  void state;
  return `🛡️ 本世守护目标 · ${t.name}：${t.desc}（守护只有一次决断的机会——在主线续章面板里「迎护」定成败；失守则本世线索断档、下一世重查，已集碎片不清空。）`;
}
// 第 56 批 U-539：隐藏身份加成同步——按跨世已集碎片数查
// 当前档位、把加成值写入本世角色字段（走 fateCheckBonus
// 既有判定通道生效）。在降生落定点与碎片入账点各调一次，
// 旧档角色首次同步即补齐当前档（不追溯改判已结算的判定）。
export function syncIdentityBonus(state: GameState, c: Character): void {
  c.identityBonus = identityTierFor(state.mainline.shards)?.bonus ?? 0;
}
// 第 56 批 U-536：降生当刻落定本世必死节点——按世号在节
// 点表内轮定，破局标记清零；同点同步 U-539 隐藏身份加成
// 档（跨世碎片决定的档位、本世角色字段承接）。与 create-
// Character / reincarnate 两降生落定点共用（assignGuard-
// Target 同路调用）。返回播报文案。
export function assignDoomNode(state: GameState, c: Character): string {
  const n = doomNodeForLife(c.lifeNo);
  c.doomNodeId = n.id;
  c.doomBroken = false;
  syncIdentityBonus(state, c);
  const deadlineAge = Math.floor(n.deadlineAgeMonths / TIME_COSTS.monthsPerYear);
  const breakDesc = n.breakKind === "realm"
    ? `在 ${deadlineAge} 岁前修到${realmsFor(state.settings)[n.breakRealm ?? 0]?.name ?? ""}境`
    : n.breakKind === "foe"
      ? `在 ${deadlineAge} 岁前亲手击败${ENEMIES.find((e) => e.id === n.foeId)?.name ?? "劫眼之敌"}`
      : `在 ${deadlineAge} 岁前攒够 ${n.stones ?? 0} 灵石压命`;
  return `☠️ 本世必死节点 · ${n.name}：${n.text}（限时主线：${breakDesc}——破局才续命；未破局则期限一到按节点身死入轮回，寿元数值本身一字不改。节点与破局进度在主线收官面板里看。）`;
}
// 第 19 批 U-070 每世修为上限（轮回门槛）的统一钳制口：一切
// 正向修为入账（applyEffects 的 cult 通道 + 各行动直写
// cultivation 的入账点）都先过这里——按当前境界的上限（配置
// 表 lifeCultCaps）扣减本世已入账累计，超出部分不入账并返回
// 实际可入账量；达上限的播报每世只记一次。负数与 0 原样返回
// （走火折损等负向一字不动）；渡劫失败退回的自有修为是退还、
// 不是入账，不经此口。上限恒大于修满当前境所需累计（配置自
// 检），不锁死突破本身；突破到下一境后上限随之抬高。
export function clampLifeCultGain(state: GameState, c: Character, v: number): number {
  if (v <= 0) return v;
  const cap = lifeCultCapFor(c.realmIdx);
  const gained = typeof c.lifeCultGained === "number" && Number.isFinite(c.lifeCultGained) ? c.lifeCultGained : 0;
  const room = Math.max(0, cap - gained);
  const clamped = Math.min(v, room);
  c.lifeCultGained = gained + clamped;
  if ((clamped <= 0 || c.lifeCultGained >= cap) && !c.lifeCultCapLogged) {
    c.lifeCultCapLogged = true;
    pushLog(state, c.lifeNo, "system", `🚪 轮回门槛：这一世的修为已攒到今生上限（${cap} 点，本境口径）——再修也不涨了。今生就修到这里：要么突破到下一境把上限抬开，要么寿终轮回、下一世接着修。`);
  }
  return clamped;
}
export function applyEffects(state: GameState, eff: Effect, opts?: { decayed?: boolean; exploreDecayed?: boolean }) {
  const c = state.character;
  if (!c) return;
  const stonesBefore = c.stones;
  const resilient = c.talentIds.includes("t_resilient");
  const wealthy = c.talentIds.includes("t_wealth");
  const social = c.talentIds.includes("t_social");
  // U-386：探索际遇收益的衰减倍率——按本周在当前地点的探索
  // 次数查四档表（100/60/35/15%）；仅 opts.exploreDecayed 时
  // 生效，与既有组级 decayed（修炼/副职/差事的同类衰减）互
  // 不叠加（调用方二选一）。
  const exploreMult = opts?.exploreDecayed ? exploreDecayMult(c.exploreCounts?.[c.locationId] ?? 0) : 1;
  // U-004：转世特质的奖励加成——本世有特质时，经本通道入账的
  // 正向修为/灵石按特质档位加成（在衰减折算之后、富贵天赋之
  // 前，与既有倍率链分开记账）；无特质时倍率恒 1、结算逐字
  // 不变。不改任何判定阈值（特质代价已在降生时落到属性上）。
  // 第 17 批 U-062：本世金手指的奖励加成并入同一条倍率链（同
  // 加数合并、再乘一次，与特质分开记账的口径不变）；无金手指
  // 或其 rewardPct 为 0 时逐字不变。
  const traitMult = 1 + (traitRewardPctOf(c) + goldenFingerRewardPctOf(c)) / 100;
  if (eff.cult) {
    let v = eff.cult;
    if (v > 0 && opts?.decayed) v = Math.max(1, Math.floor(v * decayMult(c.groupCounts[locById(c.locationId)?.group ?? ""] ?? 0)));
    if (v > 0 && opts?.exploreDecayed) v = Math.max(1, Math.floor(v * exploreMult));
    if (v > 0 && traitMult > 1) v = Math.max(1, Math.floor(v * traitMult));
    // 第 24 批 U-113：跌落重修恢复加成——本世是跌落变体且境
    // 界尚未追回前世止步境界时，正向修为按配置加成放大（与
    // 特质倍率同层、分开记账）；追回后标记已在升境点清零、
    // 此处自然失效。非变体世逐字不变。
    if (v > 0 && c.fallenRebirth && c.realmIdx < c.fallenRebirth.fromRealmIdx) v = Math.max(1, Math.floor(v * (1 + ATTRITION.fallen.recoverBonusPct / 100)));
    // 第 25 批 U-121：根基感悟重修加速——修为尽失后未追回尽失
    // 前境界时，正向修为按配置放大（与跌落重修同层、分开记
    // 账）；追回当刻标记在升境点置 surpassed、此处自然失效。
    if (v > 0 && c.rootInsight && !c.rootInsight.surpassed && c.realmIdx < c.rootInsight.peakRealmIdx) v = Math.max(1, Math.floor(v * (1 + ATTRITION.rootInsight.recultivateBonusPct / 100)));
    // 第 25 批 U-108/U-118：家族庄园福荫——庄园等级给在世修
    // 炼收益的加成（与上同层、分开记账）；无庄园时为 0、逐字
    // 不变。惠及所有后代，轮回不清零。
    const manorPct = manorCultivatePct(state);
    if (v > 0 && manorPct > 0) v = Math.max(1, Math.floor(v * (1 + manorPct / 100)));
    // 第 26 批 U-111/U-125：星蕴（修行诸星）与永久属性池灵
    // 力的修炼加成——与庄园福荫同层、分开记账；两者皆 0 时
    // 逐字不变。
    const batch26CultPct = starCultivatePct(c) + permPoolCultivatePct(c);
    if (v > 0 && batch26CultPct > 0) v = Math.max(1, Math.floor(v * (1 + batch26CultPct / 100)));
    // 第 27 批 U-128：残魂形态的修炼折损——与上同层、分开
    // 记账（残魂之体凝聚不易，灵气留存打折）；非残魂世为
    // 0、逐字不变。
    const formCultPct = soulFormCultivatePct(c);
    if (v > 0 && formCultPct !== 0) v = Math.max(1, Math.floor(v * (1 + formCultPct / 100)));
    // 第 68 批 U-028：天道规则修饰器的修炼分量——与上同
    // 层、分开记账；无修饰器或分量为 0 时逐字不变。
    const tiandaoCultPct = tiandaoModifierOf(c)?.cultPct ?? 0;
    if (v > 0 && tiandaoCultPct !== 0) v = Math.max(1, Math.floor(v * (1 + tiandaoCultPct / 100)));
    // 第 19 批 U-070 每世修为上限（轮回门槛）：正向修为按倍率
    // 结算后经 clampLifeCultGain 钳制计入本世累计（直写
    // cultivation 的入账点同走此助手，见其注释）。
    if (v > 0) v = clampLifeCultGain(state, c, v);
    c.cultivation += v; c.totalCultivation += Math.max(0, v);
  }
  if (eff.hp) {
    let v = eff.hp;
    if (v < 0 && resilient) v = Math.ceil(v / 2);
    // U-617：护命类法宝（不灭心灯）受伤减免——在天赋减伤之后按
    // 配置百分比再减一层（向零取整，至少伤 1 点的口径与 resilient
    // 的 Math.ceil 一致）；无此 fx 时结算逐字不变。
    if (v < 0) {
      const fx = activeArtifactFx(state, c);
      if (fx?.dmgReducePct) v = Math.ceil(v * (1 - fx.dmgReducePct / 100));
    }
    c.hp = Math.max(0, Math.min(c.maxHp, c.hp + v));
  }
  if (eff.mp) c.mp = Math.max(0, Math.min(c.maxMp, c.mp + eff.mp));
  if (eff.stones) {
    let v = eff.stones;
    // U-386：探索际遇的正向灵石同吃地点探索衰减（在富贵天赋
    // 加成之前按档折算，与修为同一口径）；负数（赔付）不衰减。
    if (v > 0 && opts?.exploreDecayed) v = Math.max(1, Math.floor(v * exploreMult));
    // 第 68 批 U-028：天道规则修饰器的探索分量——只认探
    // 索际遇通道（exploreDecayed），与衰减同层、分开记
    // 账；无修饰器或分量为 0 时逐字不变。
    const tiandaoExplorePct = tiandaoModifierOf(c)?.explorePct ?? 0;
    if (v > 0 && opts?.exploreDecayed && tiandaoExplorePct !== 0) v = Math.max(1, Math.floor(v * (1 + tiandaoExplorePct / 100)));
    // U-004：转世特质奖励加成（衰减之后、富贵天赋之前）。
    if (v > 0 && traitMult > 1) v = Math.max(1, Math.floor(v * traitMult));
    if (v > 0 && wealthy) v = Math.floor(v * 1.5);
    // 第 65 批 U-385：探索反哺——秘境/沉没之城的探索际遇
    // 灵石（exploreDecayed 通道）在落袋前按玩家自选比例划
    // 拨进势力资源池（池只累加、面板可调度回个人）；未设
    // 比例（缺省 0）时不进此支、逐字不变。
    if (v > 0 && opts?.exploreDecayed && (c.exploreTithePct ?? 0) > 0 && EXPEDITION.tithe.locations.includes(c.locationId)) {
      const divert = Math.floor(v * (c.exploreTithePct ?? 0) / 100);
      if (divert > 0) { v -= divert; c.factionPool = (c.factionPool ?? 0) + divert; }
    }
    c.stones = Math.max(0, c.stones + v);
  }
  if (eff.karma) c.karma += social && eff.karma > 0 ? eff.karma * 2 : eff.karma;
  // U-608：效果的 age 单位仍是年，经细时钟口换算成月份推进（年口径不变）。
  if (eff.age) advanceYears(state, eff.age);
  if (eff.shard) grantShards(state, eff.shard);
  // U-408：单轮目标「累计获得灵石」按本结算的实际灵石增量推进
  //（含富贵天赋加成后的落袋数；扣费走 applyEventCost 不经此处、
  // 不倒扣）。目标达成发奖时当前目标已先清零，此处回推不会自激。
  const stonesGained = c.stones - stonesBefore;
  if (stonesGained > 0) bumpRoundGoal(state, "stonesGain", stonesGained);
}

// U-377 代价结算：选定带代价的选项时，在掷骰结算收益之前先付代价。
// 与 applyEffects 分开：代价是明码标价，必须按配置原数精确扣减——
// 不吃天赋修正（耐揍减伤/富贵加成）、不吃地点衰减，否则玩家看到的
// 标价与实扣对不上。可付性已由 eventCostBlockReason 复核（气血付后
// ≥1），这里的 clamp 只是防御性兜底。
export function applyEventCost(state: GameState, cost: Effect) {
  const c = state.character;
  if (!c) return;
  if (cost.hp) c.hp = Math.max(1, c.hp + cost.hp);
  if (cost.mp) c.mp = Math.max(0, c.mp + cost.mp);
  if (cost.stones) c.stones = Math.max(0, c.stones + cost.stones);
  if (cost.cult) c.cultivation = Math.max(0, c.cultivation + cost.cult);
  if (cost.karma) c.karma += cost.karma;
}

// U-505 线索日志：发现线索时自动记入跨世日志（只增不改、封顶
// 60 条丢最旧）。记入点：封印之蛋换线索（maybeGrantSealedEgg-
// Clue）、斗法机缘的遗藏线索（resolveFight 机缘支）、主线章节
// 揭开（grantShards）——线索的「关联」供碎片图鉴按对象回溯。
export function recordClue(state: GameState, kind: string, title: string, text: string, related: string): void {
  const c = state.character;
  if (!c) return;
  if (!state.clueLog) state.clueLog = [];
  const id = state.clueLog.reduce((m, e) => Math.max(m, e.id), 0) + 1;
  state.clueLog.push({ id, lifeNo: c.lifeNo, kind, title, text, related });
  if (state.clueLog.length > 60) state.clueLog.splice(0, state.clueLog.length - 60);
}

// U-500/U-056 共用：单条前世遗憾的了结判定（与轮回结算的核对口
// 径逐字同源——evaluateLifeRegrets 与局内待办清单都调本函数，
// 两处判定永不漂移）。shardsThisLife = 本世新集碎片数。
export function lifeRegretDone(state: GameState, c: Character, r: LifeRegret, shardsThisLife: number): boolean {
  switch (r.kind) {
    case "realm": return c.realmIdx > r.targetNum;
    case "technique": return techProgressOf(c, r.targetId).mastered;
    case "cache": return state.buried.length < r.targetNum;
    case "shards": return shardsThisLife >= r.targetNum;
    case "relation": return c.relations.some((rel) => rel.name === r.targetId && rel.bond >= r.targetNum);
    default: return false;
  }
}
/** U-500：遗憾待办的勾销键（同一条遗憾在本世内唯一）。 */
export function regretKeyOf(r: LifeRegret): string {
  return `${r.kind}|${r.targetId}|${r.targetNum}`;
}
/** U-500：本世新集碎片数（与 U-322 结算基线同口径）。 */
export function shardsThisLifeOf(state: GameState): number {
  return Math.max(0, state.mainline.shards - (state.shardsAtLifeStart ?? 0));
}

// 第 22 批 U-092：记忆碎片真伪三态——获得碎片时逐枚掷态
// （种子流 shard-auth，配置 truePct/brokenPct，余者为伪）：
// 真片即时计入主线；残缺片进未验暂存（shardPending.broken），
// 验明拼合后才计入；伪片进未验暂存（shardPending.fake），
// 验明即揭穿丢弃、永不计入 9 枚集齐数。mainline.shards 从此
// 只数「真片 + 已拼合残片」，章节解锁/集满奖励/U-322 基线全
// 部同口径（都读 mainline.shards，逐字不变）。暂存增减只在
// 本函数与 verifyShards 两处发生。
export function grantShards(state: GameState, n: number) {
  if (n <= 0) return;
  const cfg = MEMORY_REMNANTS.shardAuth;
  const rng = rngForNext(state, "shard-auth");
  let real = 0;
  let broken = 0;
  let fake = 0;
  for (let i = 0; i < n; i++) {
    const roll = rng.int(1, 100);
    if (roll <= cfg.truePct) real++;
    else if (roll <= cfg.truePct + cfg.brokenPct) broken++;
    else fake++;
  }
  if (broken > 0 || fake > 0) {
    state.shardPending = state.shardPending ?? { broken: 0, fake: 0 };
    state.shardPending.broken += broken;
    state.shardPending.fake += fake;
    const c = state.character;
    if (c) {
      const parts: string[] = [];
      if (broken > 0) parts.push(`残缺 ${broken} 枚（纹路断了，须拼合验证才作数）`);
      if (fake > 0) parts.push(`来路不明 ${fake} 枚（真伪未明）`);
      pushLog(state, c.lifeNo, "mainline", `🧩 碎片存疑：这一批碎片里有 ${parts.join("、")}——先收进未验匣（残缺 ${state.shardPending.broken}、未明 ${state.shardPending.fake}），验明之前不计入前世之谜。去轮回历史页「验明碎片」，静坐拼合自见分晓。`);
    }
  }
  if (real > 0) grantVerifiedShards(state, real);
}

// Q16：发放「已验明」的记忆碎片（U-092 起 grantShards 的真片
// 与验明拼合的残缺片都走这里）；跨过章节门槛时记一笔，集满
// 时主线达成（一次性奖励）。
export function grantVerifiedShards(state: GameState, n: number) {
  const c = state.character;
  const before = state.mainline.shards;
  state.mainline.shards = Math.min(MAINLINE_TOTAL_SHARDS, before + n);
  if (state.mainline.shards <= before || !c) return;
  // 第 56 批 U-539：隐藏身份加成随碎片数同步——跨入新档
  // 当刻留痕（加成值写入角色字段、走 fateCheckBonus 既有
  // 判定通道，三档封顶见配置自检）；未跨档时只静默对齐。
  {
    const idTier = identityTierFor(state.mainline.shards);
    const idBonus = idTier?.bonus ?? 0;
    if (idTier && idBonus > (c.identityBonus ?? 0)) {
      c.identityBonus = idBonus;
      pushLog(state, c.lifeNo, "mainline", `🎭 ${idTier.title}：${idTier.text}`);
    } else if ((c.identityBonus ?? 0) !== idBonus) c.identityBonus = idBonus;
  }
  const unlocked = MAINLINE_CHAPTERS.filter((ch) => state.mainline.shards >= ch.need).length;
  const wasUnlocked = MAINLINE_CHAPTERS.filter((ch) => before >= ch.need).length;
  if (unlocked > wasUnlocked) {
    const ch = MAINLINE_CHAPTERS[unlocked - 1];
    if (ch) {
      pushLog(state, c.lifeNo, "mainline", `🧩 前世之谜推进：记忆碎片 ${state.mainline.shards}/${MAINLINE_TOTAL_SHARDS}，揭开第${unlocked}章「${ch.title}」。`);
      // U-505：章节揭开本身就是一条线索（关联 = 前世之谜主线）。
      recordClue(state, "chapter", `主线第${unlocked}章「${ch.title}」`, ch.text, "前世之谜");
      // 第 36 批 U-228：关系随主线推进变化——本章的关系变化
      // 按配置表（social-routes.json chapterRelations，以章节
      // need 为键）逐段关系结算：友好关系按类型涨落、仇敌仇
      // 怨按 enemyBond 涨落（负数 = 仇怨消减）；情谊达配置门
      // 槛的友好关系授予关系称号（bondTitle，只授一次）。无
      // 关系或本章无配置行时逐字不变。
      const cr = chapterRelationFor(ch.need);
      if (cr && Array.isArray(c.relations) && c.relations.length > 0) {
        const parts: string[] = [];
        for (const rel of c.relations) {
          const delta = rel.kind === "partner" ? cr.partnerBond : rel.kind === "master" ? cr.masterBond : rel.kind === "disciple" ? cr.discipleBond : rel.kind === "enemy" ? cr.enemyBond : cr.friendBond;
          if (delta !== 0) {
            rel.bond = Math.max(0, Math.min(100, rel.bond + delta));
            parts.push(`${rel.name}${delta > 0 ? "+" : ""}${delta}`);
          }
          if (rel.kind !== "enemy" && rel.bond >= SOCIAL_ROUTES.chapterPromote.bond && !(rel.bondTitle ?? "")) {
            rel.bondTitle = SOCIAL_ROUTES.chapterPromote.title;
            parts.push(`${rel.name}结为「${SOCIAL_ROUTES.chapterPromote.title}」`);
          }
        }
        if (parts.length > 0) pushLog(state, c.lifeNo, "social", `🧩 主线推进牵动人情：第${unlocked}章揭开，世间关系随之而变——${parts.join("、")}。`);
      }
    }
  }
  if (state.mainline.shards >= MAINLINE_TOTAL_SHARDS && !state.mainline.done) {
    state.mainline.done = true;
    c.legacyPoints += 5;
    pushLog(state, c.lifeNo, "mainline", "🧩 前世之谜全解：玄微真人的记忆尽数归位！得传承点 +5，此后每世降生携带前世道果（神识 +4、机缘 +4）。");
  }
}

/** 第 35 批 U-221：当前道侣关系（多位道侣取情谊最高者）。 */
export function partnerRelOf(c: Character): Relation | null {
  let best: Relation | null = null;
  for (const r of c.relations) if (r.kind === "partner" && (!best || r.bond > best.bond)) best = r;
  return best;
}
/** 第 35 批 U-221：道侣修炼速度加成 %——按道侣情谊查配置档位表（无道侣为 0）。
 * 第 36 批：U-219 红尘道侣不给修炼加成（只求红尘同行）；U-213 同心
 * 道侣（partnerPath=ally）在档位之外再按配置加 allyCultPct。 */
export function partnerCultivatePctOf(c: Character): number {
  const p = partnerRelOf(c);
  if (!p) return 0;
  if ((p.partnerKind ?? "") === "mortal") return 0;
  // 第 37 批：U-238 羁绊成长线与 U-242 赠礼解锁给道侣的修炼
  // 增益同入此加成（无档/未解锁为 0、与改前逐字一致）。
  const extra = bondLineBonusOf(p).partnerCultPct + (SOCIAL_BONDS.giftUnlocks.tiers[(p.giftTier ?? 0) - 1]?.partnerCultPct ?? 0);
  for (const t of SOCIAL_LIFE.partner.cultivateTiers) if (p.bond >= t.minBond) return t.pct + ((p.partnerPath ?? "") === "ally" ? SOCIAL_ROUTES.partnerPath.allyCultPct : 0) + extra;
  return 0;
}
/** 第 35 批 U-221：道侣渡劫（突破）助力——按道侣境界每境 +配置值、封顶配置值；无道侣为 0。
 * 第 36 批：U-219 红尘道侣不给渡劫助力；U-213 同心道侣再加 allyBreakBonus。 */
export function partnerBreakthroughBonus(c: Character): number {
  const p = partnerRelOf(c);
  if (!p) return 0;
  if ((p.partnerKind ?? "") === "mortal") return 0;
  const realm = npcById(p.npcId)?.realm ?? 0;
  return Math.min(SOCIAL_LIFE.partner.breakthroughCap, realm * SOCIAL_LIFE.partner.breakthroughPerRealm) + ((p.partnerPath ?? "") === "ally" ? SOCIAL_ROUTES.partnerPath.allyBreakBonus : 0);
}
/** 第 36 批 U-222：道侣配装上阵的斗法判定加成——取情谊最高的
 * 道侣的配装档位查配置表（红尘道侣不上阵、未配装为 0，与改前
 * 逐字一致）。resolveFight 的主掷与翻盘重掷同走此加成。 */
export function partnerCombatBonusOf(c: Character): number {
  const p = partnerRelOf(c);
  if (!p) return 0;
  if ((p.partnerKind ?? "") === "mortal") return 0;
  return partnerGearBonusFor(p.gearTier ?? 0);
}
/** 第 37 批 U-237：当前同行者关系（companionNpcId 指向已结识
 * 的友好关系才算数；仇敌与已消散的关系不算）。 */
export function companionRelOf(c: Character): Relation | null {
  const id = c.companionNpcId ?? "";
  if (!id) return null;
  const rel = c.relations.find((r) => r.npcId === id);
  return rel && rel.kind !== "enemy" ? rel : null;
}
/** 第 37 批 U-237：同行者斗法助战加成——按同行者境界折算、
 * 封顶配置值（无同行者为 0、与改前逐字一致）。 */
export function companionCombatBonusOf(c: Character): number {
  const rel = companionRelOf(c);
  if (!rel) return 0;
  const realm = npcById(rel.npcId)?.realm ?? 0;
  return Math.min(SOCIAL_BONDS.companions.combatCap, realm * SOCIAL_BONDS.companions.combatPerRealm);
}
/** 第 37 批 U-237：同行者离队同步（挂 advanceMonths 时间推进
 * 口）——关系已消散则静默清空（死别自有寿终日志）；境界拉
 * 开达配置差距时离队并记日志。 */
export function syncCompanion(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !(c.companionNpcId ?? "")) return;
  const rel = companionRelOf(c);
  if (!rel) { c.companionNpcId = ""; return; }
  const npcRealm = npcById(rel.npcId)?.realm ?? 0;
  if (c.realmIdx - npcRealm >= SOCIAL_BONDS.companions.leaveRealmGap) {
    pushLog(state, c.lifeNo, "social", `🧭 同行者离队：${rel.name}望着你如今的境界，拱了拱手：「你的路，我跟不上了——就送到这里吧。」（境界拉开 ${SOCIAL_BONDS.companions.leaveRealmGap} 境，旧同行者离队；高境界自有新的同行者可结。）`);
    c.companionNpcId = "";
  }
}

/** 第 38 批：本世修炼收益的「跨世与常驻」修正 %（与道侣加成
 * 分开记账、同一乘法口径）——U-256 同参绑定按同参情谊分档
 * 给正加成（同参关系已消散/入待送葬名单则自动失效）；
 * U-250 复活执念未了结时按配置给负加成。两者皆无时为 0、
 * 与改前逐字一致。 */
export function socialLegacyCultivatePctOf(c: Character): number {
  let pct = 0;
  const cpId = c.coparamNpcId ?? "";
  if (cpId) {
    const rel = c.relations.find((r) => r.npcId === cpId);
    if (rel && rel.kind !== "enemy") pct += coparamCultPctFor(rel.bond);
  }
  if (c.obsession) pct -= SOCIAL_LEGACY.obsession.cultPenaltyPct;
  return pct;
}
/** 第 38 批 U-248：祭灵庇护是否生效中（供奉期内）。 */
export function sanctuaryActive(c: Character): boolean {
  return (c.sanctuaryUntilMonth ?? 0) > c.totalMonths;
}
/** 第 38 批 U-252：轮回结算时按本世牵绊掷定跨世重逢的不对
 * 等形态——牵绊达门槛者逐人以只读快照种子掷定（种子只读世
 * 号 + NPC id，不取 rngSeq、零挤动）：故人记得你 / 只有你
 * 记得 / 两两相忘，落进跨世账 asymModes，下一世结识时由
 * meet 分支落定到关系上。牵绊未达门槛者不入账、与改前逐字
 * 一致。由 buildReincarnation 在牵绊入账之后调用。 */
export function settleCrossLifeAsymmetry(state: GameState, dead: Character): void {
  if (!state.asymModes) state.asymModes = {};
  const cfg = SOCIAL_LEGACY.asym;
  for (const rel of dead.relations) {
    if (rel.kind === "enemy") continue;
    const fate = rel.fate ?? 0;
    if (fate < cfg.minFate) continue;
    const rng = new SeededRng(makeSeed(SAVE_ID, dead.lifeNo, `asym:${rel.npcId}`, 0));
    const roll = rng.next() * 100;
    state.asymModes[rel.npcId] = roll < cfg.npcRemembersPct ? "npcRemembers" : roll < cfg.npcRemembersPct + cfg.playerRemembersPct ? "playerRemembers" : "forgotten";
  }
}

/** 第 39 批 U-257：势力值（纯派生）——境界为主、门人/自建
 * 门派/累计修为为辅，全按配置权重折算；好感动态档由
 * standingTierFor 按此值查表。 */
export function powerScoreFor(c: Character): number {
  const cfg = SOCIAL_DYNAMICS.standing;
  const cult = Math.min(cfg.cultPowerCap, Math.floor(Math.max(0, c.totalCultivation) / cfg.cultPerPower));
  return c.realmIdx * cfg.realmPower + (c.disciples?.length ?? 0) * cfg.disciplePower + (c.ownSect ? cfg.ownSectPower : 0) + cult;
}
/** 第 61 批 U-615 战斗属性（攻击/防御/速度/灵力）：由既有数值按
 * 配置表（content/combat-attrs.json）折算的派生面板——四维根基
 * （战力/体魄/机缘/神识，法宝四维修正已烘进四维）、境界逐维叠
 * 加、功法（有效加成折灵力、精通折攻击）、永久属性池四维直加
 * （might→攻击、guard→防御、speed→速度、spirit→灵力）、修为
 * 沉淀折灵力（封顶防一维独大）。纯派生、不落盘：旧存档打开即
 * 按现有战力口径换算出面板，无迁移。斗法判定仍走既有检定链
 * （回合制迁移 U-616 为 P2），本函数只供面板展示与平衡验算；
 * sources 逐源列账，玩家可对每一维的来历逐项核对。 */
export interface CombatAttrSource { label: string; atk: number; def: number; spd: number; ling: number }
export interface CombatAttrs { atk: number; def: number; spd: number; ling: number; sources: CombatAttrSource[] }
export function combatAttributesOf(state: GameState, c: Character): CombatAttrs {
  const cfg = COMBAT_ATTRS;
  const sources: CombatAttrSource[] = [];
  const add = (label: string, atk: number, def: number, spd: number, ling: number) => {
    if (atk || def || spd || ling) sources.push({ label, atk, def, spd, ling });
  };
  add("四维根基（战力/体魄/机缘/神识）", c.might, c.body, Math.floor(c.fortune * cfg.spdFortunePct / 100), c.sense);
  add(`境界（${c.realmIdx} 境）`, c.realmIdx * cfg.realmPerAttr.atk, c.realmIdx * cfg.realmPerAttr.def, c.realmIdx * cfg.realmPerAttr.spd, c.realmIdx * cfg.realmPerAttr.ling);
  const techDef = c.techniqueId ? techById(c.techniqueId) : undefined;
  const techPct = techDef ? techEffectiveBonusPctOf(c, techDef) : 0;
  const mastered = c.techniqueId ? (techProgressOf(c, c.techniqueId)?.mastered ?? false) : false;
  add("功法（加成折灵力/精通折攻击）", mastered ? cfg.masteredAtkBonus : 0, 0, 0, Math.floor(techPct * cfg.techniqueLingPct / 100));
  const pool = state.permPool ?? { points: 0, might: 0, speed: 0, guard: 0, spirit: 0 };
  add("永久属性池", pool.might, pool.guard, pool.speed, pool.spirit);
  add("修为沉淀（折灵力）", 0, 0, 0, Math.min(cfg.lingCultCap, Math.floor(Math.max(0, c.totalCultivation) / cfg.lingCultPer)));
  const total = sources.reduce((t, s) => ({ atk: t.atk + s.atk, def: t.def + s.def, spd: t.spd + s.spd, ling: t.ling + s.ling }), { atk: 0, def: 0, spd: 0, ling: 0 });
  return { ...total, sources };
}
/** 第 39 批 U-260：重逢评分折评级步数（向零截断、正负皆可）。 */
export function reunionGradeStepsFor(score: number): number {
  return Math.trunc(score / SOCIAL_DYNAMICS.reunion.pointsPerGradeStep);
}
/** 第 39 批 U-253：轮回结算时把前世好友/家族记成下一世的
 * 显形账——牵绊或情谊达门槛的友好关系逐人记一条 NPC 显形
 * （同人已有未兑现条目则刷新为最新一世）；上世有弟子或自
 * 建门派时记一条家族遗藏（灵石数以只读快照种子掷定、零挤
 * 动）。由 buildReincarnation 在牵绊入账之后调用。无达标
 * 者账面不动、与改前逐字一致。 */
export function settleLegacyAppearances(state: GameState, dead: Character): void {
  if (!Array.isArray(state.legacyAppearances)) state.legacyAppearances = [];
  const cfg = SOCIAL_DYNAMICS.legacy;
  for (const rel of dead.relations) {
    if (rel.kind === "enemy") continue;
    if ((rel.fate ?? 0) < cfg.minFate && rel.bond < cfg.minBond) continue;
    const entry: LegacyAppearance = { kind: "npc", npcId: rel.npcId, name: rel.name, lifeNo: dead.lifeNo, stones: 0 };
    const idx = state.legacyAppearances.findIndex((a) => a.kind === "npc" && a.npcId === rel.npcId);
    if (idx >= 0) state.legacyAppearances[idx] = entry; else state.legacyAppearances.push(entry);
  }
  const hasFamily = (dead.disciples?.length ?? 0) > 0 || !!dead.ownSect;
  if (hasFamily) {
    const rng = new SeededRng(makeSeed(SAVE_ID, dead.lifeNo, "legacy:cache", 0));
    const stones = rng.int(cfg.cacheStonesMin, cfg.cacheStonesMax);
    const entry: LegacyAppearance = { kind: "cache", npcId: "", name: dead.ownSect?.name ?? "前世家族", lifeNo: dead.lifeNo, stones };
    const idx = state.legacyAppearances.findIndex((a) => a.kind === "cache");
    if (idx >= 0) state.legacyAppearances[idx] = entry; else state.legacyAppearances.push(entry);
  }
}
/** 第 39 批 U-263：轮回结算时把上世师父关系落跨世师父账
 * ——同一师父连任则相伴世数 +1、lastBond 刷新为上世最终情
 * 谊；换了师父则新账覆盖。无师父关系时账面不动。由
 * buildReincarnation 在牵绊入账之后调用。 */
export function settleMasterLegacy(state: GameState, dead: Character): void {
  const master = dead.relations.find((r) => r.kind === "master");
  if (!master) return;
  const prev = state.masterLegacy;
  state.masterLegacy = {
    npcId: master.npcId, name: master.name,
    lives: prev && prev.npcId === master.npcId ? prev.lives + 1 : 1,
    lastBond: master.bond,
  };
}
/** 第 40 批 U-268：亦师亦敌的主导关系判定——双轨并存时值
 * 高者主导、同值师徒主导；非双轨关系返回其本身类型。 */
export function dominantKindOf(rel: Relation): string {
  if (typeof rel.dualMaster === "number" && typeof rel.dualEnemy === "number") {
    return rel.dualEnemy > rel.dualMaster ? "enemy" : "master";
  }
  return rel.kind;
}
/** 第 40 批 U-268：双轨值变化后把关系类型 kind 同步为当前
 * 主导一轨，并把 bond 镜像主导值——既有的一切按 kind/bond
 * 结算的系统（传功门槛/仇敌寻仇/结算关系分等）由此自动按
 * 主导关系结算，无需逐处改判。返回主导是否发生了翻转（供
 * 动作层记翻转日志）。 */
export function syncDualKind(rel: Relation): boolean {
  if (typeof rel.dualMaster !== "number" || typeof rel.dualEnemy !== "number") return false;
  const dom = dominantKindOf(rel);
  const flipped = rel.kind !== dom;
  rel.kind = dom as Relation["kind"];
  rel.bond = dom === "enemy" ? rel.dualEnemy : rel.dualMaster;
  return flipped;
}
/** 第 40 批 U-273：按本世真实相处记录合成羁绊回顾网——逐
 * 段关系留一条回顾（类型/最终情谊档/牵绊/相处月数/赠礼与
 * 决斗实数全部取自存档本体，不虚构、不改结算）。由
 * buildReincarnation 调用，结果只进结算快照供面板展示。 */
export function buildReviewWeb(dead: Character): ReviewEntry[] {
  const kindLabel: Record<string, string> = { partner: "道侣", master: "师父", disciple: "徒弟", friend: "道友", enemy: "仇敌" };
  const out: ReviewEntry[] = [];
  for (const rel of dead.relations) {
    const label = kindLabel[rel.kind] ?? "故人";
    const tier = affectionTierFor(rel.kind, rel.bond);
    const months = Math.max(0, dead.totalMonths - (rel.metMonth ?? dead.totalMonths));
    const fate = rel.fate ?? 0;
    const bits: string[] = [`${label} · ${tier}`];
    bits.push(rel.kind === "enemy" ? `仇怨 ${rel.bond}` : `情谊 ${rel.bond}`);
    if (fate > 0) bits.push(`牵绊 ${fate}`);
    if (months > 0) bits.push(`相处 ${months} 个月`);
    if ((rel.gifts ?? 0) > 0) bits.push(`赠礼 ${rel.gifts} 次`);
    if ((rel.duels ?? 0) > 0) bits.push(`交手 ${rel.duels} 次`);
    if (rel.bondTitle) bits.push(`称号「${rel.bondTitle}」`);
    if (typeof rel.dualMaster === "number" && typeof rel.dualEnemy === "number") bits.push(`亦师亦敌（师 ${rel.dualMaster} / 敌 ${rel.dualEnemy}）`);
    if (rel.sacrificeActed) bits.push("曾为其燃命");
    const text = rel.kind === "enemy"
      ? `这一世与${rel.name}结下的仇——${bits.join("、")}。恩怨随这一世落幕，账记在轮回里。`
      : rel.kind === "partner"
        ? `这一世与${rel.name}相伴走过的路——${bits.join("、")}。人散了，情分留在回顾里。`
        : rel.kind === "master"
          ? `这一世受${rel.name}教诲的点滴——${bits.join("、")}。师恩不随一世终了而散。`
          : rel.kind === "disciple"
            ? `这一世你带${rel.name}走过的路——${bits.join("、")}。你走之后，他（她）的路要自己走了。`
            : `这一世与${rel.name}的往来——${bits.join("、")}。缘聚缘散，皆是这一世的实录。`;
    out.push({ npcId: rel.npcId, name: rel.name, kind: rel.kind, bond: rel.bond, fate, months, text });
  }
  return out;
}
/** 第 39 批 U-265：避世 NPC 是否已解锁可见——持有信物法
 * 宝（本世本命法宝即信物）或前世之谜碎片达到门槛，任一即
 * 解锁；未解锁时该 NPC 不进结识池、拜访被拦。 */
export function secludedUnlocked(state: GameState, c: Character, npcId: string): boolean {
  const def = secludedFor(npcId);
  if (!def) return true;
  return c.artifactId === def.tokenArtifactId || state.mainline.shards >= def.shardGate;
}

// 第 35 批社交生活月结：挂 advanceMonths 末尾（与好感递减同
// 口），四件事全按关系逐条结算——
// - U-211 主动往来：外向/重义/温和等性格的 NPC 按配置月概率
//   主动来访（概率按本次推进月数聚合、只读快照种子掷定、零
//   挤动），情谊小涨并记日志；
// - U-215 同住：同住师兄弟情谊按月涨（bondPerMonth × 月数）；
// - U-216 委托逾期：过了限期未交的熟人委托自动作废、情谊扣减；
// - U-220 自然死亡：NPC 年龄（结识时年龄 + 流逝月份）达到其
//   寿数即寿终——关系了结、记入本世 deadNpcs、同住随之结束，
//   编年史留一条（弟子寿终在弟子月结里已有同口径结算，本函
//   数只管 NPC；本游戏无灵兽实体，灵兽一面无落点）。
// 旧档关系缺 metMonth/npcAgeMonths 时按「此刻结识」补记（不
// 追溯寿终），与 U-270 递减回填同口径。
export function settleSocialLife35(state: GameState, months: number): void {
  const c = state.character;
  if (!c || c.dead || months <= 0) return;
  if (!Array.isArray(c.deadNpcs)) c.deadNpcs = [];
  const dead: Relation[] = [];
  for (const rel of c.relations) {
    const npc = npcById(rel.npcId);
    if (!npc) continue;
    if (rel.metMonth === undefined || rel.npcAgeMonths === undefined) {
      rel.metMonth = c.totalMonths;
      const ageRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `npc-age:${rel.npcId}`, c.totalMonths));
      const frac = SOCIAL_LIFE.npcDeath.ageFracMin + ageRng.next() * (SOCIAL_LIFE.npcDeath.ageFracMax - SOCIAL_LIFE.npcDeath.ageFracMin);
      rel.npcAgeMonths = Math.floor(npc.lifespanYears * 12 * frac);
    }
    // U-220 寿终判定先于其余结算：人已不在，往来/委托一并了结。
    const ageMonths = rel.npcAgeMonths + (c.totalMonths - rel.metMonth);
    if (ageMonths >= npc.lifespanYears * 12) { dead.push(rel); continue; }
    if (rel.kind !== "enemy") {
      const trait = npcTraitDefOf(npc);
      if (trait.proactiveMonthlyPct > 0 && trait.proactiveBond > 0) {
        const p = 1 - Math.pow(1 - trait.proactiveMonthlyPct / 100, months);
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `npc-visit:${rel.npcId}`, c.totalMonths));
        if (rng.next() < p) {
          rel.bond = Math.min(100, rel.bond + trait.proactiveBond);
          noteRelationInteraction(c, rel);
          pushLog(state, c.lifeNo, "social", `✉️ ${rel.name}主动捎信来访，叙了叙近况——${trait.name}的人，惦记着你：情谊 +${trait.proactiveBond}（${rel.bond}）。`);
        }
      }
      if (c.cohabitNpcId && c.cohabitNpcId === rel.npcId) {
        const gain = SOCIAL_LIFE.cohabit.bondPerMonth * months;
        if (gain > 0 && rel.bond < 100) {
          rel.bond = Math.min(100, rel.bond + gain);
          noteRelationInteraction(c, rel);
        }
      }
      if (rel.commission && c.totalMonths > rel.commission.deadlineMonth) {
        rel.bond = Math.max(0, rel.bond - SOCIAL_LIFE.commission.failBond);
        pushLog(state, c.lifeNo, "social", `⌛ ${rel.name}托你的事过了限期还没办成——委托作罢，情谊 −${SOCIAL_LIFE.commission.failBond}（${rel.bond}）。`);
        rel.commission = null;
      }
    }
  }
  for (const rel of dead) {
    const npc = npcById(rel.npcId);
    // 第 38 批 U-254：寿终了结之前把关系快照留进待送葬名单
    // ——关系本体照旧了结，送葬/悼念由玩家择日另行结算（敌
    // 对关系不入册：恩怨随死消散，不必送葬）。
    if (rel.kind !== "enemy") {
      if (!Array.isArray(c.pendingFunerals)) c.pendingFunerals = [];
      if (!c.pendingFunerals.some((f) => f.npcId === rel.npcId)) {
        c.pendingFunerals.push({ npcId: rel.npcId, name: rel.name, kind: rel.kind, bond: rel.bond });
      }
    }
    c.relations = c.relations.filter((r) => r !== rel);
    if (!c.deadNpcs.includes(rel.npcId)) c.deadNpcs.push(rel.npcId);
    if (c.cohabitNpcId === rel.npcId) c.cohabitNpcId = "";
    pushLog(state, c.lifeNo, "social", `🍂 ${rel.name}寿元已尽，于${Math.floor((rel.npcAgeMonths ?? 0) / 12) + Math.floor((c.totalMonths - (rel.metMonth ?? c.totalMonths)) / 12)}岁那年坐化——一段${rel.kind === "partner" ? "道侣" : rel.kind === "enemy" ? "恩怨" : "交情"}就此了结，名字记进这一世的编年史。${npc ? "其后人尚在尘世，日后或有再逢之缘。" : ""}`);
  }
}

/** U-270：记下「最近一次与此人互动」——递减的空闲时钟自此月起算。 */
export function noteRelationInteraction(c: Character, rel: Relation): void {
  rel.lastBondMonth = c.totalMonths;
  rel.decayAnchorMonth = c.totalMonths;
  // 第 37 批：U-230 牵绊值与 U-238 羁绊经验随真实互动积累
  // （每次被既有社交动作记为一次互动，各 +配置值、钳 100）；
  // 只加不减、不掷骰，不调本函数的既有调用点一字不变。
  rel.fate = Math.min(100, (rel.fate ?? 0) + SOCIAL_BONDS.bond.fatePerInteraction);
  rel.bondXp = Math.min(100, (rel.bondXp ?? 0) + SOCIAL_BONDS.bondLine.xpPerInteraction);
}

// U-270 好感递减：时间每推进一段，友好关系按「空闲时长」结算
// 递减——锚点取最近互动月与已结算锚点的较晚者，空闲每满一个
// 周期（配置 decayPeriodMonths）情谊 −decayAmount，钳底 0、关
// 系类型不变、不删关系；仇敌仇怨不递减（本项只管好感）。档位
// 因递减下降时记一条日志，其余静默。挂在 advanceMonths 末尾，
// 全游戏唯一时间推进口，不漏不重（锚点随结算前移）。
export function settleAffectionDecay(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  for (const rel of c.relations) {
    if (rel.kind === "enemy") continue;
    const anchor = Math.max(rel.lastBondMonth ?? c.totalMonths, rel.decayAnchorMonth ?? rel.lastBondMonth ?? c.totalMonths);
    const idle = c.totalMonths - anchor;
    const steps = Math.floor(idle / AFFECTION.decayPeriodMonths);
    if (steps <= 0) continue;
    rel.decayAnchorMonth = anchor + steps * AFFECTION.decayPeriodMonths;
    if (rel.bond <= 0) continue;
    const tierBefore = affectionTierFor(rel.kind, rel.bond);
    rel.bond = Math.max(0, rel.bond - steps * AFFECTION.decayAmount);
    const tierAfter = affectionTierFor(rel.kind, rel.bond);
    if (tierAfter !== tierBefore) {
      pushLog(state, c.lifeNo, "social", `🕰️ 久未往来，与${rel.name}的情谊淡了些：情谊 ${rel.bond}，档位降为「${tierAfter}」——常走动走动，情分才不生疏。`);
    }
  }
}

// Q18：结下或加深一段关系（同 NPC 已有关系时只调整 bond，不重复建）。
export function addRelation(state: GameState, c: Character, npcId: string, kind: RelKind, bond: number, note: string) {
  const npc = npcById(npcId);
  if (!npc) return;
  const existing = c.relations.find((r) => r.npcId === npcId);
  if (existing) {
    // U-269：已有关系再会的情谊调整量进配置表（eventAdjustBond，
    // 与改前写死的 +10 一致）；仇敌仍按传入的仇怨值累加。
    existing.bond = Math.max(0, Math.min(100, existing.bond + (existing.kind === "enemy" ? bond : AFFECTION.eventAdjustBond)));
    noteRelationInteraction(c, existing);
    return;
  }
  const rel: Relation = { npcId, name: npc.name, kind, bond, note };
  // 第 51 批 U-465：本年日程专注「结识道侣」时，新结识的情
  // 谊按配置加成（未排日程/非本年专注时为 0、逐字不变）。
  const schedBond = kind === "enemy" ? 0 : scheduleFocusPctOf(c, "social");
  if (schedBond) rel.bond = Math.max(0, Math.min(100, rel.bond + schedBond));
  // 第 35 批 U-220：记下结识月份与对方当时的年龄——年龄起点
  // 按配置年龄段以只读快照种子掷定（种子只读 c.totalMonths
  // 与 npcId、不取 rngSeq、对既有随机序列零挤动），此后年龄
  // 随主角累计月份同速推进（settleSocialLife35 结算寿终）。
  rel.metMonth = c.totalMonths;
  const ageRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `npc-age:${npcId}`, c.totalMonths));
  const frac = SOCIAL_LIFE.npcDeath.ageFracMin + ageRng.next() * (SOCIAL_LIFE.npcDeath.ageFracMax - SOCIAL_LIFE.npcDeath.ageFracMin);
  rel.npcAgeMonths = Math.floor(npc.lifespanYears * 12 * frac);
  noteRelationInteraction(c, rel);
  // 第 37 批 U-243：死亡是社交推进的节拍器——历过死亡（已
  // 结算世数达配置档）后，新结识的友好关系自带一笔节拍器
  // 情谊加成（档位按 state.lives.length 查 deathBeat 表），
  // 并在下方结识日志后附一句解锁的新对话。第一世无档、逐
  // 字不变；仇敌不吃此加成。
  const beatTier = kind !== "enemy" ? deathBeatTierFor(state.lives.length) : null;
  if (beatTier) rel.bond = Math.min(100, rel.bond + beatTier.bondBonus);
  c.relations.push(rel);
  const kindLabel = kind === "partner" ? "道侣" : kind === "master" ? "师父" : kind === "disciple" ? "徒弟" : kind === "enemy" ? "仇敌" : "道友";
  pushLog(state, c.lifeNo, "social", kind === "enemy"
    ? `⚔️ 结下仇敌：${npc.name}（${npc.title}）——${note}仇怨 ${bond}，深了会来寻仇。`
    : `🤝 结下${kindLabel}：${npc.name}（${npc.title}）——${note}。`);
  // U-243 节拍器解锁的新对话紧随结识日志（加成已并入上方
  // bond 落账、日志里报的是落账后的情谊 rel.bond）。
  if (beatTier) {
    pushLog(state, c.lifeNo, "social", `🕯️ 死亡节拍器 · 新对话解锁（已历 ${state.lives.length} 世）：${beatTier.line}——与${npc.name}初识情谊额外 +${beatTier.bondBonus}（${rel.bond}）。`);
  }
}
export function hasRelationKind(c: Character, kind: RelKind): boolean {
  return c.relations.some((r) => r.kind === kind);
}

// U-170 宗门 gossip 时效台词：按当前世界状态为某位 NPC 选一句
// 「近闻」——条件按配置表（sect-gossip.json）的 when 键判：
// newLife 有前世（轮回后）/ eraTide 灵气潮汐世 / eraRuins 遗迹
// 开启世 / beastWindow 妖潮备战窗口 / calamity 量劫当环未结算 /
// sectMember 已入宗门 / always 兜底。同世内已听过的（gossipSeen，
// 与该 NPC 互动后由社交动作标记）不再重复；选不到返回 null。
// 纯文案选取，不改任何数值。
export function gossipLineFor(state: GameState, c: Character, npcId: string): { id: string; text: string } | null {
  const seen = new Set(c.gossipSeen ?? []);
  for (const line of SECT_GOSSIP.lines) {
    if (!line.npcIds.includes(npcId) || seen.has(line.id)) continue;
    const ok =
      line.when === "always" ? true
      : line.when === "newLife" ? state.lives.length > 0
      : line.when === "eraTide" ? eraKindOf(c) === "tide"
      : line.when === "eraRuins" ? eraKindOf(c) === "ruins"
      : line.when === "beastWindow" ? beastPrepWindowOpen(state)
      : line.when === "calamity" ? calamityChainOf(state).settled === ""
      : line.when === "sectMember" ? !!c.sectRankId
      : false;
    if (ok) return { id: line.id, text: line.text };
  }
  return null;
}
export function bumpGroupCount(c: Character) {
  const g = locById(c.locationId)?.group ?? c.locationId;
  c.groupCounts[g] = (c.groupCounts[g] ?? 0) + 1;
}

// U-386：记一次「在当前地点探索际遇已结算」——本周该地点
// 探索计数 +1。计数在际遇结算之后才递增（chooseOption 主分
// 支与加圈收尾，与 bumpGroupCount 同点），故 applyEffects 在
// 结算当刻读到的计数 = 本周此前已在此地结算过的探索次数：
// 第 1 次探索计数 0 → 100% 档，第 2 次计数 1 → 60% 档，
// 依此四档。安静一步（无际遇、无收益）不计数、不吃衰减。
export function bumpExploreCount(c: Character) {
  if (!c.exploreCounts) c.exploreCounts = {};
  c.exploreCounts[c.locationId] = (c.exploreCounts[c.locationId] ?? 0) + 1;
}

// U-398 游历日记：记一条日记（只记事件名/地点/抉择/成败，
// 不重复编年史全文）；跨世保留，条数封顶 240、超出丢最旧。
export const TRAVEL_DIARY_CAP = 240;
export function recordTravelDiary(state: GameState, eventTitle: string, optionLabel: string, success: boolean): void {
  const c = state.character;
  if (!c) return;
  const diary = (state.travelDiary ??= []);
  const entry: TravelDiaryEntry = {
    id: diary.reduce((m, e) => Math.max(m, e.id), 0) + 1,
    lifeNo: c.lifeNo,
    whenText: `第 ${c.lifeNo} 世 · ${ageMonthsText(c.totalMonths)}`,
    locationName: locById(c.locationId)?.name ?? c.locationId,
    eventTitle, optionLabel, success,
  };
  diary.push(entry);
  if (diary.length > TRAVEL_DIARY_CAP) diary.splice(0, diary.length - TRAVEL_DIARY_CAP);
}

// Applies accumulated cultivation into stage/realm advancement (used for
// inheritance at reincarnation). Returns nothing; mutates stats to new realm.
export function applyCultivationLevels(state: GameState) {
  const c = state.character;
  if (!c) return;
  const realms = realmsFor(state.settings);
  let guard = 0;
  let realmChanged = false;
  while (guard++ < 60) {
    const need = threshold(c.realmIdx, c.stageIdx);
    if (c.cultivation < need) break;
    c.cultivation -= need;
    if (c.stageIdx < 3) {
      c.stageIdx += 1;
    } else if (c.realmIdx < realms.length - 1) {
      c.realmIdx += 1; c.stageIdx = 0; realmChanged = true;
      const def = realms[c.realmIdx];
      if (def) { c.lifespan = def.lifespan; c.maxHp = def.hp; c.maxMp = def.mp; }
    } else {
      c.cultivation = need; break;
    }
  }
  // U-427：继承修为把新世角色直接顶上新境界时，寿元上限刚按境
  // 界表刷新——非人形态的寿元倾斜按同一倍率重叠一次（与升境结
  // 算 ascendAfterBreakthrough 同口径）；人形世逐字不变。
  if (realmChanged) {
    const fd = formDefOf(c);
    if (fd && fd.lifespanMult !== 1) c.lifespan = Math.floor(c.lifespan * fd.lifespanMult);
    // 第 66 批 U-497：双轨进度只认本境——继承顶境同口径归零。
    resetDualTrackOnRealmUp(c);
  }
  c.hp = c.maxHp; c.mp = c.maxMp;
  // U-618：修为进阶跨过境界时，封存中的本命法宝可能就此达门槛——
  // 在此统一对齐（自动解封补加成），与突破路径同一入口。
  syncArtifactGate(state, c);
}

// ---------- U-573 种子化随机：每判定一个独立实例 ----------
// 存档固定在 saves 表 id=1，种子里的「存档ID」即 1。种子由
// 存档ID + 世数 + 事件类型（opType）+ 操作序号（state.rngSeq）拼成
// 可读字符串；每次调用取走当前序号并 +1（随下一次 saveState 持久化）。
// 同一存档、同一世数、同一操作序号重放同一操作，必得同一结果；
// 不同操作序号互不相同，避免同类操作永远掷出同一骰。调用方若最终
// 没有保存存档（如无声返回的早退路径），序号不落盘，重试即重放。
export const SAVE_ID = 1;

// ---------- U-574 PRNG 状态保存与恢复：流位置的显式快照/恢复 ----------
// 本游戏的随机流位置由「种子标识 + rngSeq 序号」完全决定（每个操作
// 的实例都从这两者派生，见 rngForNext）。U-574 把这个位置做成显式
// 的存档字段 rngState：保存时快照、读档时恢复，中途退出重进后随机
// 序列不断档。种子公式、序号递增与一切概率数值与 U-573 逐字不变——
// 同一位置派生出的种子串与改前完全相同。
// 本存档随机流的种子标识（与 makeSeed 的 save:<存档ID> 段一致）。
export function rngStreamSeed(): string {
  return `save:${SAVE_ID}`;
}
// 保存：把随机流当前位置快照进 state.rngState（随存档一并落盘）。
// saveState 落盘前调用；rngForNext 每次取号后也调用一次，保证内存
// 中的 rngState 与 rngSeq 始终同位。
export function snapshotRngState(state: GameState): void {
  state.rngState = { seed: rngStreamSeed(), seq: state.rngSeq ?? 0 };
}
// 恢复：读档时以 rngState.seq 为准恢复 rngSeq——存档里的显式流位置
// 优先于 rngSeq 字段本身。rngState 缺失（旧存档）、种子标识不属于
// 本存档的流、或 seq 非法时不动 rngSeq，按原有种子规则兜底、不报错。
export function restoreRngState(state: GameState): void {
  const rs = state.rngState;
  if (!rs || typeof rs !== "object") return;
  if (rs.seed !== rngStreamSeed()) return;
  if (!Number.isInteger(rs.seq) || rs.seq < 0) return;
  state.rngSeq = rs.seq;
}

export function rngForNext(state: GameState, opType: string): SeededRng {
  const seq = state.rngSeq ?? 0;
  state.rngSeq = seq + 1;
  // U-574：取号后同步刷新显式流位置，存档快照与序号永不脱节。
  snapshotRngState(state);
  const lifeNo = state.character?.lifeNo ?? state.lives.length + 1;
  return new SeededRng(makeSeed(SAVE_ID, lifeNo, opType, seq));
}

// U-576：洗一副全事件牌堆（全 80 个事件 id 各一张）。
// U-375 补做（2026-11-14 定夺）：建堆改按稀有度权重不放回抽取
// （weightedDeckCards，走 U-575 的 weighted() 选段口径）——常见
// 事件（commonality 高）倾向排在牌堆前面、稀有事件倾向沉底，一世
// 探索次数有限，稀有事件自然少见。牌堆仍是一世 80 张、不放回、
// 抽完才整副重洗（drawEventFromDeck 的三条规则不变），地点过滤与
// 本地子牌堆重洗口径不变。每世降生时调用一次，结果存进
// character.eventDeck 随存档持久化；旧存档首次探索时也走这里补洗
// （op 记为 event-deck，序号走 rngSeq，同存档同操作重放一致）。
export function shuffledEventDeck(state: GameState): string[] {
  // U-394 外传分包：建堆成员按本世世数过滤——所属外传包尚未解锁
  // （包 minLife > 本世世数）的事件不进本世牌堆；已解锁的外传包与
  // 本篇一同按既有稀有度权重不放回建堆，抽取口径（U-576）不变。
  // 世数口径与 rngForNext 一致：当前角色世数，无角色时按已历世数 +1。
  // U-395 分批投放：建堆成员另按本世牌堆版本过滤——投放版本高于
  // 本世牌堆版本的事件（本世降生之后才投放的新批次）不进本世牌
  // 堆，当世进行中的牌堆不受新批次影响；牌堆版本在降生时落定为
  // 当时最新版本（character.deckVersion），轮回开新世即推进。无
  // 角色时（新世尚未降生）按最新版本计，与新世落定值一致。
  const lifeNo = state.character?.lifeNo ?? state.lives.length + 1;
  const deckVersion = state.character?.deckVersion ?? CURRENT_EVENT_VERSION;
  // U-490：职业限定事件只进本职业者的牌堆（建堆时角色尚未落定
  // 的场合——新世降生前预洗——按无职业处理，限定事件不入堆；
  // 降生构造点在掷定职业后重洗本世牌堆，口径一致）。
  const jobId = state.character?.mortalJobId ?? "";
  const pool = EVENTS.filter((e) => eventUnlockedForLife(e.id, lifeNo) && eventReleasedForDeck(e.id, deckVersion) && (!e.jobId || e.jobId === jobId));
  return weightedDeckCards(rngForNext(state, "event-deck"), pool.map((e) => ({ value: e.id, commonality: e.commonality })));
}

// U-576 修复（提前重洗）：从本世事件牌堆里为当前地点抽一张事件牌。
// 初版的问题：本地点的牌抽完时，即使主牌堆里还留着其他地点的牌，也
// 整副重洗覆盖余牌——已抽过的事件提前回池、未抽的其他地点牌被丢弃，
// 且不是严格从牌堆顶依次抽。修复后的规则：
// 1. 主牌堆里还有本地点可用的牌 → 从牌堆顶往下取第一张并抽走（其余
//    牌序一字不动），本世内抽过的事件不再出现。
// 2. 本地点在主牌堆里已无可用牌、但整副牌堆还没抽完（仍有可玩牌）
//    → 只拿「本地点本世已抽过的牌」重洗一个本地点子牌堆抽一张（优先
//    避开紧邻的上一个事件），主牌堆一字不动：其他地点未抽的牌不丢、
//    别处抽过的牌不回池。只有本地点内部允许重复，这是池子小于探索
//    次数时不可避免的，且重复范围被关在本地点已抽集合内。
// 3. 整副牌堆的可玩牌全部抽完（牌堆为空，或只剩 cave_takeover 这种
//    本世已出过、不可再玩的牌）→ 才整副重洗一副新牌堆，再按规则 1 抽。
// cave_takeover 每世只出一次：本世已接管洞府后它不算可用牌、也不算
// 已抽牌（不会被子牌堆捞回来）。无可用事件（地点无事件池）时返回
// undefined，调用方沿用旧兜底。
export function drawEventFromDeck(state: GameState, c: Character): EventDef | undefined {
  // U-394：本地点池同样只含本世已解锁分包的事件（与建堆口径一致；
  // 规则 2 的本地点子牌堆从本池取「已抽过」的牌，未解锁事件从未进
  // 过牌堆，自然不在子牌堆里）。
  // U-395：本地点池同口径再按本世牌堆版本过滤——投放版本高于本
  // 世牌堆版本的事件从未进过本世牌堆，不得被规则 2 当作「已抽
  // 过」捞进子牌堆；当世中途整副重洗（规则 3）走 shuffledEventDeck
  // 同一过滤，口径一致。
  const pool = EVENTS.filter((e) => e.locations.includes(c.locationId) && eventUnlockedForLife(e.id, c.lifeNo) && eventReleasedForDeck(e.id, c.deckVersion) && !(e.id === "cave_takeover" && c.caveClaimedLife === c.lifeNo) && (!e.jobId || e.jobId === c.mortalJobId));
  if (pool.length === 0) return undefined;
  if (!c.eventDeck) c.eventDeck = [];
  const playable = (id: string) => !(id === "cave_takeover" && c.caveClaimedLife === c.lifeNo);
  // 规则 3：整副牌堆的可玩牌抽完才整副重洗（旧存档空堆在此补洗）。
  if (!c.eventDeck.some(playable)) c.eventDeck = shuffledEventDeck(state);
  // 规则 1：从牌堆顶往下取第一张本地点可用的牌。
  let idx = c.eventDeck.findIndex((id) => pool.some((e) => e.id === id));
  if (idx >= 0) {
    // Q34 补充口径·机缘牵引（抽牌偏置）：气运够高时，有一定概率不取
    // 堆顶的本地点牌，而是取本地点牌里档位最高的那张（最高选项难度
    // 高出堆顶牌至少 drawBiasMinGap 才算高阶机缘）——低境界也可能
    // 碰见高境界的机缘；抽走的牌照常从牌堆移除，本世不重复不变。
    // 难度按境界差的上调与气运抵消在 actions-play 探索结算处按
    // FATE_TIER 计算（fateTierBump）。
    const fortune = attrOf(c, "fortune");
    if (fortune >= FATE_TIER.drawBiasMinFortune) {
      const localIdxs = c.eventDeck.map((id, i) => (pool.some((e) => e.id === id) ? i : -1)).filter((i) => i >= 0);
      if (localIdxs.length >= 2) {
        const maxDcOf = (id: string | undefined) => Math.max(0, ...(EVENTS.find((e) => e.id === id)?.options.map((o) => o.dc) ?? [0]));
        let bestIdx = idx;
        for (const i of localIdxs) if (maxDcOf(c.eventDeck[i]) > maxDcOf(c.eventDeck[bestIdx])) bestIdx = i;
        if (bestIdx !== idx && maxDcOf(c.eventDeck[bestIdx]) - maxDcOf(c.eventDeck[idx]) >= FATE_TIER.drawBiasMinGap) {
          const p = Math.min(FATE_TIER.drawBiasChanceMax, (fortune - FATE_TIER.drawBiasMinFortune) / FATE_TIER.drawBiasChanceDivisor);
          if (rngForNext(state, "event-deck:fate").chance(p)) idx = bestIdx;
        }
      }
    }
    const id = c.eventDeck[idx];
    c.eventDeck.splice(idx, 1);
    return EVENTS.find((e) => e.id === id);
  }
  // 规则 2：本地点子牌堆——只含本地点本世已抽过的牌，主牌堆不动。
  const drawnHere = pool.filter((e) => !c.eventDeck.includes(e.id));
  if (drawnHere.length === 0) return undefined;
  let candidates = drawnHere;
  const lastId = c.recentEvents[c.recentEvents.length - 1];
  if (candidates.length > 1 && lastId) {
    const filtered = candidates.filter((e) => e.id !== lastId);
    if (filtered.length > 0) candidates = filtered;
  }
  const shuffled = rngForNext(state, "event-deck:local").shuffle(candidates);
  return shuffled[0];
}

// 判定（U-571 记号，Q34 改版）：1dS[下限~上限]+修正 vs 难度——S 为
// 所属系统的基础骰面（斗法 d20 / 突破 d100 / 探索 d80 / 副职 d60 /
// 社交 d40 / 差事 d50），[下限~上限] 由相关属性现算；修正 = 属性
// （被骰面吸收时不计）+ 承世玉 + 额外加成，总值 ≥ 难度成功。
// U-563：骰面表、每级加分、表达式与成败公式出自检定配置表
// （checks.ts）；各检定的基准难度阈值与境界加成也在该表声明（突破/
// 斗法/决斗/寻仇/副职/差事/社交），本函数只做统一结算：基准难度在
// 此按等概率换算（rescaleDc）到新骰面，成功率曲线与 d150 时代一致。
// U-573：骰面改由种子化实例掷出（独立实例，种子含本次操作序号）。
// U-568：判定改走表达式解析器——检定统一写成带动态范围的表达式由
// dice.ts 求值（修正以变量注入），全游戏判定（副职/突破/宗门差事/
// 事件选项/寻仇/斗法/社交）都经此一处，不再各处手写掷骰+加总。
// U-569：判定主流程只做「过 modifier 链（掷骰前）→ 核心掷骰 → 过
// modifier 链（掷骰后）」：modifiers 依次调整 ctx.dc/bonus 并在掷骰后
// 记账，返回的 dc/bonus 是过链后的生效值。不传 modifiers 时与改前
// 逐字等价（链为空、dc/bonus 不变、随机流消耗不变）。
// U-570：rollCheck 返回值在原有汇总字段（dice/bonus/total/dc/success，
// 旧调用点不传新字段照常工作）之外，多带一份结构化明细 detail（见
// dice.ts 的 CheckDetail）：每颗骰子的原始骰值、修正构成、链前/链后
// 阈值、modifier 生效过程、胜势差与成功/失败等级，外加一行可审计
// 文本。modifier 链改为逐个过钩子并在每个环节前后快照 dc/bonus 以
// 记录 trace：先整链校验（与 U-569 一次整链调用的校验时机一致），
// 钩子执行顺序与叠加结果与改前逐字相同，不改任何判定数值与随机流。
// U-572：可选参数 rollMode（缺省 "normal"）——advantage 时表达式
// 换成 2dS[lo~hi]L（掷两颗取高）、disadvantage 时换成 2dS[lo~hi]H
// （掷两颗取低），双掷仍由同一个种子实例连续掷出，返回的 dice 为
// 取舍后保留的那一颗，detail 写清两颗骰值与取舍。触发条件由调用方
// 按其系统规则决定：现有全部调用点都不传 rollMode；固定加成不改
// 成双掷。Q34：opts.system 决定所属系统（调用方必填其系统，缺省
// 探索），opts.bond / opts.craftLevel 供社交/副职算骰面范围。
export interface RollCheckOpts {
  // Q34：本次判定所属系统（决定基础骰面与动态范围）。缺省按探索。
  system?: CheckSystem;
  // 社交系统：对方好感（仇敌为仇怨），无既有关系时 0。
  bond?: number;
  // 副职系统：副职等级（U-482 熟练度等级，由该门使用次数查配置表派生）。
  craftLevel?: number;
}

/**
 * 第 24 批 U-105 器具取低：承世玉是转世保留的工具，其持续检
 * 定收益按「器具品阶与本世境界的较低者」生效——生效层数 =
 * min(祭练层数, 配置表 attrition.jadeCapByRealm 按本世境界序
 * 号定的档位上限)。层数本体、祭练与套装点数预算（jadeBudg-
 * etFor 读 jadeLayers 原值）一字不动，取低只压本函数覆盖的
 * 持续检定加成（rollCheck / 突破参数 / 斗法基准 / 赌博节点
 * 四条链同源调用本函数）。境界追上层数后全额生效。
 */
export function effectiveJadeLayers(c: Character): number {
  return Math.min(c.jadeLayers, jadeLayerCapFor(c.realmIdx));
}

export function rollCheck(state: GameState, c: Character, attr: string, dc: number, extraBonus = 0, modifiers: CheckModifier[] = [], rollMode: RollMode = "normal", opts: RollCheckOpts = {}): { dice: number; bonus: number; total: number; dc: number; success: boolean; detail: CheckDetail; scaledMargin: number } {
  assertRollMode(rollMode);
  const system: CheckSystem = opts.system ?? "explore";
  const attrValue = attrOf(c, attr);
  // U-563：承世玉每层加分出自检定配置表（extraPointsPerLevel.jadeLayer）。
  // 第 24 批 U-105：层数先过器具取低（effectiveJadeLayers）。
  const jadeBonus = effectiveJadeLayers(c) * CHECK_CONFIG.extraPointsPerLevel.jadeLayer;
  // 第 23 批 U-102：跨世底牌「洞玄之眼」——探索类检定按底牌
  // 等级加成（全探索口径统一在此挂钩，与承世玉同列具名修正；
  // 非探索系统不加，等级为 0 时逐字不变）。
  const trumpBonus = system === "explore" ? trumpCardExploreBonus(state) : 0;
  // Q34：本次掷骰的动态范围现算（不进存档）。撑起范围的属性被吸收
  // （absorbed）时不再进固定修正，防重复计算；基准修正 bonusBaseline
  // 仍按 d150 时代口径（属性 + 承世玉 + 额外加成）算，供难度等概率
  // 换算（rescaleDc）保持成功率曲线不变。
  const sectRankIdx = sectDiceIdxById(c.sectRankId);
  const range = diceRangeFor(system, {
    attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx, sectRankIdx, bond: opts.bond ?? 0, craftLevel: opts.craftLevel ?? 0,
  });
  const bonusBaseline = attrValue + jadeBonus + trumpBonus + extraBonus;
  const bonus = bonusBaseline - (range.absorbed ? attrValue : 0);
  const dcScaled = rescaleDc(dc, bonusBaseline, bonus, range.lo, range.hi);
  const attrLabel = ATTR_NAME[attr] ?? attr;
  const bonusParts = [{ label: range.absorbed ? `${attrLabel}（计入骰面 ${range.lo}~${range.hi}）` : attrLabel, value: range.absorbed ? 0 : attrValue }];
  if (jadeBonus !== 0) bonusParts.push({ label: "承世玉", value: jadeBonus });
  if (trumpBonus !== 0) bonusParts.push({ label: MEMORY_SEALS.trumpCard.name, value: trumpBonus });
  if (extraBonus !== 0) bonusParts.push({ label: "额外加成", value: extraBonus });
  const ctx: CheckModifierContext = { dc: dcScaled, bonus, dice: null, total: null, success: null };
  assertModifierChain(modifiers);
  const trace: ModifierTraceEntry[] = [];
  const snapshot = (m: CheckModifier, phase: "before" | "after", before: { dc: number; bonus: number }) => {
    trace.push({
      name: m.name, label: m.label ?? m.name, phase,
      dcBefore: before.dc, dcAfter: ctx.dc, dcDelta: ctx.dc - before.dc,
      bonusBefore: before.bonus, bonusAfter: ctx.bonus, bonusDelta: ctx.bonus - before.bonus,
    });
  };
  for (const m of modifiers) {
    const before = { dc: ctx.dc, bonus: ctx.bonus };
    runModifiersBefore([m], ctx);
    snapshot(m, "before", before);
  }
  // modifier 若在掷骰前改了修正（如未来的加成类修饰），其增减也记进
  // 修正构成，保证明细自洽（buildCheckDetail 会校验合计）。
  for (const t of trace) if (t.phase === "before" && t.bonusDelta !== 0) bonusParts.push({ label: t.label, value: t.bonusDelta });
  // Q34：表达式与成败公式都出自检定配置表（checks.ts）——表达式按
  // 系统基础骰面 + 本次动态范围拼出（如「1d20[5~30]+修正」），解析器
  // 在 [lo, hi] 内逐颗掷；成败走 isCheckSuccess（总值 ≥ 难度，难度
  // ≤ 0 自动成功）。难度 dc 是调用方按基准标尺声明的原始难度，
  // ctx.dc 是等概率换算后的生效难度（baseDc 记换算值，与保底等
  // modifier 的调整区分）。
  // U-572：双掷模式按各系统骰面适配（2dS[lo~hi]L / H）。
  const result = evaluateDiceExpression(rngForNext(state, `check:${attr}`), checkExpressionFor(rollMode, range), { 修正: ctx.bonus });
  const firstGroup = result.groups[0];
  if (!firstGroup || firstGroup.rolls.length === 0) throw new Error("dice: check produced no dice rolls");
  // dice = 判定采用的骰值：普通判定是唯一一颗；双掷是取舍后保留的
  // 那一颗（keptRolls 缺省时回退到原始骰值，普通路径与改前相同）。
  const dice = (firstGroup.keptRolls ?? firstGroup.rolls)[0] ?? 0;
  const total = result.total;
  const success = isCheckSuccess(total, ctx.dc);
  ctx.dice = dice; ctx.total = total; ctx.success = success;
  for (const m of modifiers) {
    const before = { dc: ctx.dc, bonus: ctx.bonus };
    runModifiersAfter([m], ctx);
    if (ctx.dc !== before.dc || ctx.bonus !== before.bonus) snapshot(m, "after", before);
  }
  const scaledMargin = scaleMargin(total - ctx.dc, range.lo, range.hi);
  const detail = buildCheckDetail({
    expression: result.text, groups: result.groups,
    attrLabel: ATTR_NAME[attr] ?? attr, bonusParts,
    baseDc: dcScaled, dc: ctx.dc, success, modifierTrace: trace,
    system, scaledMargin,
  });
  return { dice, bonus: ctx.bonus, total, dc: ctx.dc, success, detail, scaledMargin };
}

// ---------- UI-04/UI-15 突破风险预览（只算不掷，与结算同源） ----------
// 突破结算的入参组装一处维护：基准难度（breakthroughDcFor + 破禁类
// 法宝的直减）与额外加成（业力/破境助力/天赋 + 仙命情境加成）。
// act 突破分支与下方预览都调 breakthroughCheckParams——结算读到的
// breakBonus 是消耗前的值，调用方在组装后自行清零（预览只读不清）。
export interface BreakthroughCheckParams { dc: number; extraBonus: number; fx: ArtifactFx | null }
export function breakthroughCheckParams(state: GameState, c: Character): BreakthroughCheckParams {
  // U-563：突破难度（118 + 境界×6、守心如玉 −10、Q18 师父护法 −8）
  // 与额外加成（业力/5 + 破关如喝水 +10 + 破境助力）的公式出自
  // 检定配置表（checks.ts 的 BREAKTHROUGH_CHECK），数值逐字不变。
  let dc = breakthroughDcFor(c.realmIdx, c.talentIds, hasRelationKind(c, "master"));
  // U-617：破禁类法宝（破禁锥/悟道蒲团）——突破难度按配置在
  // 基准标尺上直减（与师父护法 −8 同口径）；净业宝莲护持时负
  // 业力不计入突破加成（按 0 计）。无此 fx 时逐字不变。
  const fx = activeArtifactFx(state, c);
  if (fx?.breakDcDown) dc = Math.max(1, dc - fx.breakDcDown);
  // 第 22 批 U-095：转世道书残页——前世按止步境界留下的残页
  // 在本世突破时直减难度（与破禁法宝同口径的基准标尺直减，
  // 配置 daoBook.tiers 定档）；无残页（daoBookDcDown 为 0）
  // 时逐字不变。预览与实掷共用本函数、口径同源。
  if ((c.daoBookDcDown ?? 0) > 0) dc = Math.max(1, dc - c.daoBookDcDown);
  // U-439：灵气潮汐世突破难度按相对差距下调一档（基准标
  // 尺档步 tideBreakthroughDcStep，灵气充沛、关窍易开）
  // ——潮汐收益侧的突破字段。本函数是结算与风险预览的共
  // 同参数点，预览显示的难度与成功率与实掷同源；平世与
  // 遗迹世不进此支、逐字不变。
  if (eraKindOf(c) === "tide") dc = Math.max(1, dc - ERA_EVENTS.tideBreakthroughDcStep);
  // U-419：突破类仙命的情境加成并入既有额外加成（与业力/破境助力
  // 同一构成，不动难度与骰面）。
  // 第 10 批：U-476 炼丹成长线加成（炼丹等级查表）与 U-467 三线备
  // 齐加成（材料/装备/丹药每备齐一线 +readinessPerLineBonus，只读
  // 持有不消耗）同口径并入额外加成——预览与实掷同源。
  // 第 25 批 U-116：破境丹品质修正——大突破将消耗的那颗破境
  // 丹按品质给修正（下品 0 / 中品 +5 / 上品 +10，配置表定、
  // 加载自检封顶防必胜）；U-121：根基感悟追回并超越后本世
  // 突破额外加成（破而后立）。两者与既有构成同层相加，预览
  // 与实掷同源；无丹/未超越时逐字不变。
  const extraBonus = breakthroughBonusFor(fx?.karmaShield && c.karma < 0 ? 0 : c.karma, c.talentIds, c.breakBonus) + fateCheckBonus(c, "breakthrough") + alchemyBreakthroughBonus(c) + breakthroughReadiness(c).bonus + pillQualityBonusFor(state, c).bonus + rootInsightBreakthroughBonus(c) + partnerBreakthroughBonus(c); // 第 35 批 U-221：道侣境界助力渡劫（无道侣为 0、逐字不变）
  return { dc, extraBonus, fx };
}

export interface BreakthroughPreview {
  majorNext: boolean;
  diceLo: number; diceHi: number; bonus: number; dc: number;
  successPct: number;
  pityFails: number; pityReduction: number; pityCap: number; pityNextReduction: number;
  // 第 20 批 U-120/U-097：道境感悟当前减难度（0 = 未成档）、前
  // 世感悟剩余次数与其单次减难度——与实掷同一组 modifier 计算。
  insight: number; insightReduction: number; insightNextTierAt: number | null;
  pastInsightCharges: number; pastInsightReduction: number;
  // 第 22 批 U-095：道书残页当前直减（0 = 本世无残页加持）。
  daoBookReduction: number;
  // 第 25 批 U-116：大突破将消耗的破境丹品质档名与品质修正
  // （非大突破或无丹时 tierName 为 ""、bonus 为 0）。
  pillTierName: string; pillQualityBonus: number;
  lightPct: number; severePct: number; shieldPct: number;
  failHpLoss: number;
}

const pct1 = (p: number): number => Math.round(p * 1000) / 10;

// 突破风险预览：把 rollCheck 的掷骰前参数链（骰面范围 diceRangeFor
// → 基准修正 → 难度等概率重标 rescaleDc → modifier 链掷骰前钩子）
// 原样走一遍，只是不掷骰、不动存档、不消耗随机流与 breakBonus。
// 成功率 = [lo, hi] 均匀整数骰中满足「骰值 + 修正 ≥ 生效难度」的
// 占比，与结算的 isCheckSuccess 同一不等式。失败后果分级按结算
// 常量算：走火入魔概率 BREAKTHROUGH_CHECK.backfireChance（护持类
// 法宝按其 backfireShieldChance 概率挡下、挡下后按普通失败结算），
// 其余为普通失败（气血 −failHpLoss、修为折半）。百分比保留一位小数。
export function breakthroughPreviewFor(state: GameState, c: Character): BreakthroughPreview {
  const { dc, extraBonus, fx } = breakthroughCheckParams(state, c);
  const attrValue = attrOf(c, BREAKTHROUGH_CHECK.attr);
  const jadeBonus = effectiveJadeLayers(c) * CHECK_CONFIG.extraPointsPerLevel.jadeLayer;
  const sectRankIdx = sectDiceIdxById(c.sectRankId);
  const range = diceRangeFor("breakthrough", {
    attr: BREAKTHROUGH_CHECK.attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx, sectRankIdx, bond: 0, craftLevel: 0,
  });
  const bonusBaseline = attrValue + jadeBonus + extraBonus;
  const bonus = bonusBaseline - (range.absorbed ? attrValue : 0);
  const dcScaled = rescaleDc(dc, bonusBaseline, bonus, range.lo, range.hi);
  const ctx: CheckModifierContext = { dc: dcScaled, bonus, dice: null, total: null, success: null };
  // 第 20 批：与实掷同一组 modifier（保底 + 道境感悟 + 前世感
  // 悟）——只走掷骰前钩子，前世感悟的次数不在预览里消耗。
  const insightDown = daoInsightDcDown(c.daoInsight ?? 0);
  const previewModifiers: CheckModifier[] = [breakthroughPityModifier(c)];
  if (insightDown > 0) previewModifiers.push(daoInsightModifier(insightDown));
  if ((c.pastInsightCharges ?? 0) > 0) previewModifiers.push(pastInsightModifier(c, REVIVAL_PATHS.pastInsightBreakDcDown));
  runModifiersBefore(previewModifiers, ctx);
  const width = range.hi - range.lo + 1;
  let successProb = 1;
  if (ctx.dc > 0) {
    const needRoll = ctx.dc - ctx.bonus;
    const favorable = Math.min(width, Math.max(0, range.hi - Math.max(range.lo, needRoll) + 1));
    successProb = favorable / width;
  }
  const shieldChance = fx?.backfireShieldChance ?? 0;
  const severeProb = backfireChanceFor(c) * (1 - shieldChance);
  return {
    majorNext: isMajorBreakthroughNext(c, state.settings),
    diceLo: range.lo, diceHi: range.hi, bonus: ctx.bonus, dc: ctx.dc,
    successPct: pct1(successProb),
    pityFails: c.breakFails,
    pityReduction: breakthroughPityReduction(c.breakFails),
    pityCap: BREAKTHROUGH_PITY_CAP,
    pityNextReduction: breakthroughPityReduction(c.breakFails + 1),
    insight: c.daoInsight ?? 0,
    insightReduction: insightDown,
    insightNextTierAt: daoInsightNextTierAt(c.daoInsight ?? 0),
    pastInsightCharges: c.pastInsightCharges ?? 0,
    pastInsightReduction: (c.pastInsightCharges ?? 0) > 0 ? REVIVAL_PATHS.pastInsightBreakDcDown : 0,
    daoBookReduction: c.daoBookDcDown ?? 0,
    pillTierName: (() => { const pq = pillQualityBonusFor(state, c); return pq.tier ? pillTierById(pq.tier).name : ""; })(),
    pillQualityBonus: pillQualityBonusFor(state, c).bonus,
    lightPct: pct1(1 - severeProb), severePct: pct1(severeProb), shieldPct: pct1(shieldChance),
    failHpLoss: BREAKTHROUGH_CHECK.failHpLoss,
  };
}

// 副职/情境天赋检定加成（炼丹/炼器/垂钓/灵田/赌石/镇魔与论道/草木
// 机缘）：加分表在 U-563 检定配置表（checks.ts 的 CRAFT_TALENT_POINTS /
// EVENT_TALENT_RULES）一处维护，此处只转发，数值逐字不变。
export function craftBonusFor(c: Character, kind: string): number {
  // 第 52 批 U-480：钻研丹方熟练度给炼丹检定加成（熟练度 ×
  // 配置单点加成）——熟练度为 0 时逐字不变；只挂炼丹一门，
  // 与天赋加成同通道分开记账（日志在钻研动作处明示）。
  const mastery = kind === "alchemy" ? recipeMasteryOf(c, "heal") + recipeMasteryOf(c, "cult") : 0;
  return craftTalentBonus(c.talentIds, kind) + mastery * CRAFT_PATHS.refine.masteryBonusPerPoint;
}
// U-464：某阶矿石的持有数（存档字段 ores，缺键 = 0）。
export function oreCountFor(c: Character, oreId: string): number {
  const v = c.ores?.[oreId];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

// ---------- 灵石经济扩展（第 6 批）：支出记账与签到保底 ----------
// U-310 四类支出记账：在既有灵石花钱点调用，只累计不改价格——
// 买丹→丹药、洞府聚灵阵升级→洞府、买矿与锻造开炉→法宝；功法类
// 本游戏无灵石花钱点（功法走传承点赎回/残页参悟），恒 0、面板如
// 实标注，不虚构记账点。
export function noteSpending(c: Character, cat: "technique" | "artifact" | "pill" | "cave", amount: number): void {
  if (!c.spending) c.spending = { technique: 0, artifact: 0, pill: 0, cave: 0 };
  if (Number.isFinite(amount) && amount > 0) c.spending[cat] += Math.floor(amount);
}

// U-302 每日签到保底（本游戏以月为日常节律的诚实适配：计划原文
// 「每日一签」在此按月结）：本月首次完成一回副职或宗门差事时，
// 发固定少量灵石（配置表 spirit-economy.json stipend.stones），
// 只防开局卡死、不冲击经济。发放点在各副职/差事结算尾调用——
// 调用时累计月份已推进到本回行动落定的月份，故同一月内只发一
// 次、跨月再做副职自动续发；陨落或待决事件未决时不发。
export function maybeGrantStipend(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return;
  if (c.stipendMonth === c.totalMonths) return;
  c.stipendMonth = c.totalMonths;
  const stones = SPIRIT_ECONOMY.stipend.stones;
  c.stones += stones;
  pushLog(state, c.lifeNo, "shop", `🧧 签到保底：本月头一回营生落定，坊市签到簿上记你一签，保底灵石 +${stones}（每月至多一次，只防开局卡死）。`);
}

// U-481 副职日常签到（与 U-302 同例的月节律适配：计划原文「每日
// 首次完成任一副职」在本游戏按「行动落定月」记签）：与签到保底
// 同挂点调用（副职/开炉/宗门差事结算尾）——同一落定月只记一签；
// 与上次签到的间隔 ≤ 12 个月（一年）视为不断签、连续月数 +1，
// 断签更久则自 1 重记。连续月数跨过配置档位时置待领档（领奖在
// actions-trade 的 craftSignin 动作，灵石/矿石二选一、只领一
// 次）；未跨档的续签静默。与 U-302 保底分开记账：保底是防卡死
// 的固定小额，签到档是连续性的递增奖励（末档封顶）。
export function maybeAdvanceCraftSignin(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return;
  if (c.craftSigninMonth === c.totalMonths) return;
  const gap = c.craftSigninMonth < 0 ? Number.POSITIVE_INFINITY : c.totalMonths - c.craftSigninMonth;
  const wasStreak = c.craftSigninStreak ?? 0;
  c.craftSigninStreak = gap <= 12 ? wasStreak + 1 : 1;
  c.craftSigninMonth = c.totalMonths;
  if (gap > 12 && wasStreak > 0) {
    pushLog(state, c.lifeNo, "shop", `🗓️ 副职签到断了档：上回签到已是 ${gap} 个月前，连续签到自 1 重新记起——往后每月落定一回营生别断档，档位奖励逐档涨（断签超一年才清零）。`);
  }
  const tier = craftSigninTierFor(c.craftSigninStreak);
  if (tier && (c.craftSigninPendingStreak ?? 0) < tier.streak) {
    c.craftSigninPendingStreak = tier.streak;
    const ore = FORGE.tiers.find((t) => t.tier === tier.oreTier);
    pushLog(state, c.lifeNo, "shop", `🗓️ 副职签到达成第 ${tier.streak} 档：连续 ${c.craftSigninStreak} 个月营生不断签——奖励待领（灵石 +${tier.stones} 或 ${ore?.name ?? "矿石"} ×${tier.oreCount}，二选一，去副职区的签到牌领取）。`);
  }
}

// ---------- 第 12 批副职扩展：灵田种植线 / 心得帖 / 凡人职业 / 仙官杂役 / 任务大厅 / 采集制作 ----------
// 数值全部出自六张新配置表（herb-garden / craft-posts / mortal-
// jobs / official-duties / task-hall / gather-craft.json），本节只
// 做查表、持有计数、板面补齐与到期结算；动作入口在 actions-
// craft2.ts。板面补齐与到期结算挂在 loadState 的读档期派生处理
// （与委托板/限时帖同口径：结果随后续动作存档一并持久化）。

/** U-483：某灵药的持有数（缺键 = 0）。 */
export function herbCountFor(c: Character, herbId: string): number {
  const v = c.herbs?.[herbId];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** U-477：掌天瓶灵气现算（只读展示用，不落盘）：锚点月份之后每
 * regenMonths 月回 1 点、封顶 auraMax。动作结算走 settleBottleAura。 */
export function bottleAuraNow(c: Character): number {
  if (!c.skyBottle) return 0;
  const B = HERB_GARDEN.bottle;
  const anchor = typeof c.bottleAuraMonth === "number" && c.bottleAuraMonth >= 0 ? c.bottleAuraMonth : c.totalMonths;
  const regen = Math.floor(Math.max(0, c.totalMonths - anchor) / B.auraRegenMonths);
  return Math.min(B.auraMax, (c.bottleAura ?? 0) + regen);
}
/** U-477：把灵气恢复落盘（锚点推进到已结算的整段月份，不吞零头）。 */
export function settleBottleAura(c: Character): void {
  if (!c.skyBottle) return;
  const B = HERB_GARDEN.bottle;
  const anchor = typeof c.bottleAuraMonth === "number" && c.bottleAuraMonth >= 0 ? c.bottleAuraMonth : c.totalMonths;
  const regen = Math.floor(Math.max(0, c.totalMonths - anchor) / B.auraRegenMonths);
  if (regen > 0) {
    c.bottleAura = Math.min(B.auraMax, (c.bottleAura ?? 0) + regen);
    c.bottleAuraMonth = anchor + regen * B.auraRegenMonths;
  }
}

/** U-484：家族收集任务到期结算——进行中的任务过了截止月份：
 * 任务回榜可再接、不记败、不扣声望，只记一条明示日志。 */
export function settleFamilyHerb(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.familyHerb) return;
  const a = c.familyHerb.active;
  if (a && c.totalMonths > a.deadlineMonth) {
    const def = familyTaskById(a.taskId);
    c.familyHerb.active = null;
    pushLog(state, c.lifeNo, "hint", `🌿 家族收集任务过期：「${def?.title ?? a.taskId}」没能在限期内交齐灵药——族里管事摆摆手说不打紧，任务重新贴回榜上，想接随时再接（不记过、不扣声望）。`);
  }
}
/** U-484：家族任务榜面补齐——按配置表序取未办妥、未在进行中的
 * 前 3 桩上榜；已有榜面/进行中一字不动。 */
export function ensureFamilyHerbBoard(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.familyHerb) return;
  const fh = c.familyHerb;
  const taken = new Set<string>([...fh.doneIds, ...(fh.active ? [fh.active.taskId] : [])]);
  fh.offered = HERB_GARDEN.familyTasks.map((t) => t.id).filter((id) => !taken.has(id)).slice(0, 3);
}

/** U-471：任务大厅到期结算——已接任务过了截止月份且未达成：
 * 记一次失败、任务回榜可再接（与限时帖的声望罚明确不同：大厅
 * 只记次数、不罚资源）。已达成的任务过期不罚（等玩家回厅结算）。 */
export function settleHallTasks(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.hallTasks) return;
  const ht = c.hallTasks;
  const kept: HallActiveTask[] = [];
  for (const a of ht.active) {
    if (!a.done && c.totalMonths > a.deadlineMonth) {
      const def = hallTaskById(a.taskId);
      ht.failed += 1;
      pushLog(state, c.lifeNo, "hint", `🏛️ 任务大厅：「${def?.title ?? a.taskId}」过了限期还没办妥——大厅把任务收回重贴，你可以再接（大厅只记一次未办妥，不罚灵石、不损声望）。`);
    } else kept.push(a);
  }
  ht.active = kept;
}
/** U-471：任务大厅榜面补齐——按配置表序取未办妥、未在进行中的
 * 前 boardSize 桩上榜。 */
export function ensureHallBoard(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.hallTasks) return;
  const ht = c.hallTasks;
  const taken = new Set<string>([...ht.doneIds, ...ht.active.map((a) => a.taskId)]);
  ht.offered = TASK_HALL.tasks.map((t) => t.id).filter((id) => !taken.has(id)).slice(0, TASK_HALL.boardSize);
}
/** U-471：进度推进——与 bumpCommissions 并行的一份：同一既有行
 * 为（副职/斗法获胜/探索）同时推进大厅已接任务的进度（不挑地
 * 点：大厅任务文案本就不钉地点，与委托板的地点口径明确分开）。
 * 达成时记日志提示回坊市大厅结算。 */
export function bumpHallTasks(state: GameState, kind: "craft" | "fight" | "explore", craftKind?: string): void {
  const c = state.character;
  if (!c || c.dead || !c.hallTasks) return;
  for (const a of c.hallTasks.active) {
    if (a.done) continue;
    const def = hallTaskById(a.taskId);
    if (!def || def.type !== kind) continue;
    if (kind === "craft" && def.craftKind !== craftKind) continue;
    a.progress = Math.min(def.need, a.progress + 1);
    if (a.progress >= def.need) {
      a.done = true;
      pushLog(state, c.lifeNo, "commission", `🏛️ 大厅任务达成：「${def.title}」的目标已办妥——回临渊坊市的任务大厅结算领赏。`);
    }
  }
}

/** U-472：自制武器的斗法判定加成（持有哪件查哪件；无武器为 0）。
 * 结算点在 resolveFight 的判定加成组装处，与宝术加成分开记账。 */
export function gatherWeaponBonus(c: Character): number {
  if (!c.gatherWeaponId) return 0;
  const def = gatherRecipeById(c.gatherWeaponId);
  return def && def.kind === "weapon" ? def.mightBonus : 0;
}
/** U-472：某采集材料的持有数（缺键 = 0）。 */
export function gatherMatCountFor(c: Character, mat: "wood" | "stone"): number {
  const v = c.gatherMats?.[mat];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** U-490：降生时掷定本世凡人职业（等权抽一，走种子流 birth:job）。 */
export function rollMortalJobId(state: GameState): string {
  const job = weighted(rngForNext(state, "birth:job"), uniformTable(MORTAL_JOBS.jobs));
  return job.id;
}

// ---------- U-423 亲手埋宝：可埋物品的查表 / 持有 / 扣还 ----------
// 可埋范围映射现有物品体系：矿石材料（forge.json 七阶，行囊
// ores 计数）与丹药（三丹，丹药囊 pills 计数）——都是「非法宝
// 类装备/材料」在本游戏物品体系里的实体；本命法宝不在此列
// （buryItem 动作对 artifact 类别显式拦截并明示其自有传承通
// 道）。物品名一律以配置表为准（埋下时快照进 SelfBuriedTreasure
// .itemName，取回返还时仍按 kind/id 落回原栏位）。

/** 可埋物品的定义查表：不存在的 kind/id 组合返回 null。 */
export function selfBuriedItemDef(kind: string, itemId: string): { name: string } | null {
  if (kind === "ore") {
    const t = FORGE.tiers.find((x) => x.id === itemId);
    return t ? { name: t.name } : null;
  }
  if (kind === "pill") {
    if (itemId === "heal" || itemId === "cult" || itemId === "brk") return { name: SHOP[itemId].name };
    return null;
  }
  return null;
}

/** 某件可埋物品在行囊里的当前持有数（未知物品恒 0）。 */
export function selfBuriedItemCount(c: Character, kind: string, itemId: string): number {
  if (kind === "ore") return oreCountFor(c, itemId);
  if (kind === "pill" && (itemId === "heal" || itemId === "cult" || itemId === "brk")) return c.pills[itemId];
  return 0;
}

/** 埋下时从行囊扣除一件（调用方已复核持有数 ≥ 1）。 */
export function deductSelfBuriedItem(c: Character, sb: SelfBuriedTreasure): void {
  if (sb.itemKind === "ore") c.ores[sb.itemId] = Math.max(0, oreCountFor(c, sb.itemId) - 1);
  else if (sb.itemId === "heal" || sb.itemId === "cult" || sb.itemId === "brk") c.pills[sb.itemId] = Math.max(0, c.pills[sb.itemId] - 1);
}

/** 取回时把原物原样返还行囊（与埋下时同一栏位、同一物品）。 */
export function grantSelfBuriedItem(c: Character, sb: SelfBuriedTreasure): void {
  if (sb.itemKind === "ore") c.ores[sb.itemId] = oreCountFor(c, sb.itemId) + 1;
  else if (sb.itemId === "heal" || sb.itemId === "cult" || sb.itemId === "brk") c.pills[sb.itemId] += 1;
}

// U-482：某门副职的使用次数（存档字段 craftUses，缺键 = 0）。
export function craftUsesFor(c: Character, kind: string): number {
  const v = c.craftUses?.[kind];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
// U-482：某门副职的熟练度（派生量：使用次数 × 配置表每次熟练度）。
// U-488（第 12 批）：心得帖读来的额外熟练度（craftBonusProf）并入
// 此数值口径——面板与日志读到的熟练度含帖学所得；但等级/破限仍
// 只认实操次数（craftLevelFor 走 craftUsesFor），读帖不碾压实操。
export function craftProficiencyOf(c: Character, kind: string): number {
  const bonus = c.craftBonusProf?.[kind];
  const bonusVal = typeof bonus === "number" && Number.isFinite(bonus) && bonus > 0 ? Math.floor(bonus) : 0;
  return craftProficiencyFor(craftUsesFor(c, kind)) + bonusVal;
}
// U-482：某门副职的熟练度等级（Q34 副职 d60 的「副职等级」新口径，
// 取代旧的天赋有无 1/0 代理；U-619 炼制双门槛读的炼器等级即
// craftLevelFor(c, "forge")）。等级表出自配置表 craft-skills.json。
export function craftLevelFor(c: Character, kind: string): number {
  return craftLevelDefFor(craftUsesFor(c, kind)).level;
}

// ---------- 第 51 批副职行会（数值在 craft-guild.json） ----------
// U-454 三线牵制：副职成功收益的牵制修正%（可负可正）——劳
// 损越过门槛打折、灵石见底（资源透支）打折、寿元将尽（余
// 命 ≤ 配置月数）打折、境界达高境反哺加成；四项相加。主角
// 各项都未触发时为 0、既有副职结算逐字不变。
export function triLineYieldPctOf(state: GameState, c: Character): number {
  const tl = CRAFT_GUILD.triLine;
  let pct = 0;
  if ((c.triStrain ?? 0) >= tl.strainThreshold) pct += tl.strainYieldPct;
  if (c.stones <= 0) pct += tl.brokeYieldPct;
  const lifeLeftMonths = c.lifespan * TIME_COSTS.monthsPerYear - c.totalMonths;
  if (lifeLeftMonths <= tl.criticalLifeMonths) pct += tl.criticalYieldPct;
  if (c.realmIdx >= tl.realmReliefRealmIdx) pct += tl.realmYieldPct;
  void state;
  return pct;
}
// U-454：副职实操一次累积劳损（封顶）；休整在 actions-play
// 的 rest 分支按月消解（restStrainPerMonth/月）。
export function accrueTriStrain(c: Character): void {
  const tl = CRAFT_GUILD.triLine;
  c.triStrain = Math.min(tl.strainCap, (c.triStrain ?? 0) + tl.strainPerCraft);
}
// U-455：已领取的「产出 → 修炼」解锁档给的修炼收益加成%
// （领取在 actions-batch51 的 claimUnlock；未领取为 0）。
export function unlockCultPctOf(c: Character): number {
  let pct = 0;
  for (const t of CRAFT_GUILD.unlocks.craftTiers) {
    if ((c.unlockClaimed ?? []).includes(`craft:${t.totalUses}`)) pct = Math.max(pct, t.cultPct);
  }
  return pct;
}
// U-455：四门副职累计实操次数（双向解锁的「产出」侧度量）。
export function craftTotalUses(c: Character): number {
  let total = 0;
  for (const kind of ["alchemy", "forge", "farm", "fish"]) total += craftUsesFor(c, kind);
  return total;
}
// U-465 日程：本年专注对某通道的加成量——cultivate/craft 通
// 道返回收益 %、wander 通道返回隐藏发现百分点、social 通道
// 返回情谊点数；年份对不上（跨年未重排）或未排日程时为 0。
export function scheduleFocusOf(c: Character): CraftGuildDef["schedule"]["focuses"][number] | undefined {
  if (!c.scheduleFocus) return undefined;
  const year = Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear);
  if ((c.scheduleYear ?? -1) !== year) return undefined;
  return scheduleFocusById(c.scheduleFocus);
}
export function scheduleFocusPctOf(c: Character, channel: string): number {
  const f = scheduleFocusOf(c);
  return f && f.id === channel ? f.multPct : 0;
}
export function scheduleHiddenPctOf(c: Character): number {
  return scheduleFocusPctOf(c, "wander");
}
// U-461 副职专属卡池：已解锁卡池（某门副职等级达配置门槛）
// 给的斗法判定加成——每池 poolBonus，主职流派与某门副职凑
// 成组合流派时再加该组合的 bonus；无任何副职达门槛时为 0、
// 斗法结算逐字不变。notes 供斗法日志明示。
export function craftPoolBonusOf(c: Character): { bonus: number; notes: string[] } {
  const notes: string[] = [];
  let bonus = 0;
  const school = playerSchoolOf(c);
  for (const pk of CRAFT_GUILD.pools.byKind) {
    if (craftLevelFor(c, pk.craftKind) < CRAFT_GUILD.pools.unlockLevel) continue;
    bonus += CRAFT_GUILD.pools.poolBonus;
    notes.push(`🃏 副职卡池「${pk.poolName}」：${pk.cards.map((x) => x.name).join("、")}——斗法判定 +${CRAFT_GUILD.pools.poolBonus}。`);
    if (school) {
      const combo = craftComboOf(school, pk.craftKind);
      if (combo) {
        bonus += combo.bonus;
        notes.push(`🃏 组合流派「${combo.name}」：${school}派 × ${pk.poolName}——斗法判定再 +${combo.bonus}。`);
      }
    }
  }
  return { bonus, notes };
}

// ---------- 第 52 批副职精进现算助手（U-466~U-480） ----------
// U-466：某门杂学的修习次数与等级（等级由次数查配置表
// levelUses 派生：满足的最高档 +1）。
export function miscUsesFor(c: Character, artId: string): number {
  const v = c.miscUses?.[artId];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
export function miscLevelOf(c: Character, artId: string): number {
  const uses = miscUsesFor(c, artId);
  let level = 1;
  CRAFT_PATHS.misc.levelUses.forEach((need, i) => { if (uses >= need) level = i + 1; });
  return level;
}
// U-466：某门杂学本次修习的产出量（现算：基础 + 每级加成；
// 采药/采矿另吃 U-473 采集技能档位加成——每两档 +1 件）。
export function miscYieldOf(c: Character, artId: string): number {
  const art = miscArtById(artId);
  if (!art) return 0;
  let y = art.yieldBase + art.yieldPerLevel * (miscLevelOf(c, artId) - 1);
  if (artId === "herb" || artId === "mine") y += Math.floor(skillTierOf(c, "gather") / 2);
  return y;
}
// U-473：某项技能的练习次数、等级与档位（等级 = 满足三角累
// 计门槛的最高级：L 级须累计 perLevelBase × L(L+1)/2 次，上
// 限 maxLevel=100；档位 = 每 tierEveryLevels 级一档）。
export function skillUsesFor(c: Character, skillId: string): number {
  const v = c.skillUses?.[skillId];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
export function skillLevelOf(c: Character, skillId: string): number {
  const uses = skillUsesFor(c, skillId);
  const sk = CRAFT_PATHS.skills;
  let level = 0;
  while (level < sk.maxLevel && uses >= sk.perLevelBase * ((level + 1) * (level + 2)) / 2) level++;
  return level;
}
export function skillTierOf(c: Character, skillId: string): number {
  return Math.floor(skillLevelOf(c, skillId) / CRAFT_PATHS.skills.tierEveryLevels);
}
// U-474 副职战斗牌：已选辅助牌在斗法中的合计效果——来源条
// 件在结算当刻现查（回春丹牌须囊中有回春丹、法宝攻击牌须
// 持有法宝、行商变换牌须行商技能 ≥1 级），条件不满足的牌
// 不生效（不消耗任何产出）；未选牌时全 0、斗法逐字不变。
export function craftDeckBonusOf(c: Character): { bonus: number; dmgReducePct: number; winStonesPct: number; notes: string[] } {
  const notes: string[] = [];
  let bonus = 0, dmgReducePct = 0, winStonesPct = 0;
  for (const id of c.craftDeck ?? []) {
    const card = battleCardById(id);
    if (!card) continue;
    const active = card.source === "pill" ? (c.pills?.heal ?? 0) > 0
      : card.source === "artifact" ? !!c.artifactId
      : skillLevelOf(c, "trade") >= 1;
    if (!active) continue;
    bonus += card.bonus; dmgReducePct += card.dmgReducePct; winStonesPct += card.winStonesPct;
    const eff = [card.bonus ? `判定 +${card.bonus}` : "", card.dmgReducePct ? `减伤 ${card.dmgReducePct}%` : "", card.winStonesPct ? `缴获 +${card.winStonesPct}%` : ""].filter(Boolean).join("、");
    notes.push(`🎴 副职战斗牌「${card.name}」：副职产出直接成牌入组——${eff}。`);
  }
  return { bonus, dmgReducePct, winStonesPct, notes };
}
// U-479 制符：已贴身备战的符箓在斗法中的合计效果——按库存
// 现查（备战数不得超过库存），效果按品阶表；无备战时全 0。
// 消耗在 resolveFight 结算点（每场消耗所备之符各一张）。
export function talismanArmBonusOf(c: Character): { bonus: number; dmgReducePct: number; notes: string[] } {
  const notes: string[] = [];
  let bonus = 0, dmgReducePct = 0;
  const counts = new Map<string, number>();
  for (const id of c.talismanArm ?? []) counts.set(id, (counts.get(id) ?? 0) + 1);
  for (const [id, n] of counts) {
    const t = talismanById(id);
    if (!t) continue;
    const usable = Math.min(n, c.talismanStock?.[id] ?? 0);
    if (usable <= 0) continue;
    bonus += t.battleBonus * usable; dmgReducePct += t.dmgReducePct * usable;
    notes.push(`🧧 备战符箓「${t.name}」×${usable}：${[t.battleBonus ? `判定 +${t.battleBonus * usable}` : "", t.dmgReducePct ? `减伤 ${t.dmgReducePct * usable}%` : ""].filter(Boolean).join("、") || "符光护体"}（战罢消耗）。`);
  }
  return { bonus, dmgReducePct, notes };
}
// U-480 炼灵：本命法宝炼灵档位给的斗法判定加成——炼灵只认
// 落定当刻的法宝（refineFor 与当前持有法宝一致才生效，换
// 宝即失效）；未炼灵时为 0、斗法逐字不变。
export function refineCombatBonusOf(c: Character): { bonus: number; notes: string[] } {
  const tier = (c.refineTier ?? 0) > 0 && c.artifactId && c.refineFor === c.artifactId ? (c.refineTier ?? 0) : 0;
  if (tier <= 0) return { bonus: 0, notes: [] };
  const bonus = tier * CRAFT_PATHS.refine.refineCombatPerTier;
  return { bonus, notes: [`✨ 炼灵法宝：${c.artifactName}经 ${tier} 次炼灵温养，灵光内蕴——斗法判定 +${bonus}。`] };
}
// U-480 钻研：某丹方的钻研熟练度（键 = heal/cult 丹方）。
export function recipeMasteryOf(c: Character, kind: string): number {
  const v = c.recipeMastery?.[kind];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
// U-475 手动炼制与 U-479 制符共用：本世手动步数累计（只读
// 快照种子取号的盐，不进全局 rngSeq）。
export function manualAttemptsOf(c: Character): number {
  return c.manualAttempts ?? 0;
}

// ---------- 第 53 批副职纵深现算助手（U-485~U-499） ----------
// U-485：御兽等级由培育次数查配置表 levelFed 派生（满足的最
// 高档即等级）；无御兽为 0。御兽与 U-460 契约生物共用同一
// 物种表（beastSpeciesById），本线是培育成长线、那线是契约
// 协助线，两线分开记账。
export function tameLevelOf(state: GameState): number {
  const beast = state.tameBeast ?? null;
  if (!beast) return 0;
  let level = 0;
  CRAFT_DEPTH.beast.levelFed.forEach((need, i) => { if ((beast.fed ?? 0) >= need) level = i + 1; });
  return level;
}
// U-485：御兽战力加成——等级 × 每级加成，挂 combatBuildOf
// 构筑通道（与契约协助的月产出分开）；无御兽时为 0、斗法
// 逐字不变。御兽培育到 focusLevel 起被宗门重点培养：修炼
// 收益另有加成（tameCultPctOf），是灵根之外的第二条成长线。
export function tameCombatBonusOf(state: GameState): { bonus: number; notes: string[] } {
  const level = tameLevelOf(state);
  if (level <= 0) return { bonus: 0, notes: [] };
  const sp = beastSpeciesById(state.tameBeast?.speciesId ?? "");
  const bonus = level * CRAFT_DEPTH.beast.combatPerLevel;
  return { bonus, notes: [`🐾 御兽助战：${sp?.name ?? "灵兽"}（Lv${level}）随你迎敌——斗法判定 +${bonus}（培育投入折成战力，查培育表）。`] };
}
export function tameCultPctOf(state: GameState): number {
  return tameLevelOf(state) >= CRAFT_DEPTH.beast.focusLevel ? CRAFT_DEPTH.beast.focusCultPct : 0;
}
// U-493：先经营开局的修炼修正——本世选了「先经营」且经营
// 年数与投入灵石双双达到阈值后，修炼速度修正上升（查表）；
// 未选/未达阈值时为 0、修炼逐字不变。
export function openerCultPctOf(c: Character): number {
  if ((c.openerMode ?? "") !== "manage") return 0;
  return (c.manageYears ?? 0) >= CRAFT_DEPTH.opener.thresholdYears && (c.manageStones ?? 0) >= CRAFT_DEPTH.opener.thresholdStones
    ? CRAFT_DEPTH.opener.cultPct : 0;
}
// U-494：每世主修的副职收益修正——主修方向上升、主修之外
// 下降（查表），挂 craftYieldPctOf 与三线牵制等同口径叠加；
// 未定主修时为 0、副职收益逐字不变。
export function mainCraftYieldPctOf(c: Character, kind: string): number {
  const main = c.mainCraft ?? "";
  if (!main) return 0;
  return main === kind ? CRAFT_DEPTH.mainCraft.bonusPct : CRAFT_DEPTH.mainCraft.offPct;
}
// U-498：炼丹熟练度阶段（1..4，与 U-482 熟练度共用同一等
// 级口径——阶段由炼丹等级查四阶段表派生）。
export function alchemyStageFor(c: Character): number {
  return alchemyStageOf(craftLevelFor(c, "alchemy"));
}
// U-482：某门副职当前等级的破限产量加成%（成功收益放大，结算点
// 在 actions-play 的副职分支；入门档为 0）。
export function craftYieldPctOf(c: Character, kind: string): number {
  // 第 32 批 U-172：造物设施（丹房/铸坊/灵圃/渔矶）的收益
  // 加成同口径叠加（设施未建时为 0、逐字不变）——设施是加
  // 成不是前置，副职本身不依赖设施。
  // 第 53 批 U-494：每世主修修正同口径叠加（未定主修时为
  // 0、逐字不变）。
  // 第 66 批 U-456 / U-469：副职独立路线与成长路径擅长的
  // 门类修正同口径叠加（未选路线/擅长时为 0、逐字不变）。
  return craftYieldPctFor(kind, craftLevelFor(c, kind)) + facilityYieldPctOf(c, kind) + mainCraftYieldPctOf(c, kind)
    + craftRouteYieldPctOf(c, kind) + growthPathPctOf(c, `craft:${kind}`);
}

// ---------- 第 10 批副职联动（数值在 craft-links.json） ----------
// U-462：四门副职等级之和（每门 1–4 级、总和 4–16）。
export function craftTotalLevels(c: Character): number {
  let total = 0;
  for (const kind of ["alchemy", "forge", "farm", "fish"]) total += craftLevelFor(c, kind);
  return total;
}
// U-462：副职总等级 → 修炼收益加成%（阈值表取满足的最高档）。
export function craftSynergyCultPct(c: Character): number {
  const total = craftTotalLevels(c);
  let pct = 0;
  for (const t of CRAFT_LINKS.synergyTiers) if (total >= t.minTotalLevels) pct = t.cultPct;
  return pct;
}
// U-476：炼丹熟练度等级 → 突破判定额外加成（等级表取满足的最高档）。
export function alchemyBreakthroughBonus(c: Character): number {
  const level = craftLevelFor(c, "alchemy");
  let bonus = 0;
  for (const t of CRAFT_LINKS.alchemyBreakthrough) if (level >= t.level) bonus = t.bonus;
  return bonus;
}
// U-467：突破前三线备齐判定——材料线 = 行囊有任一矿石；装备线 =
// 持有本命法宝（封存中亦算备好器物本体）；丹药线 = 丹药囊有任一
// 丹药。三线只读当前持有、不消耗任何物品。
export function breakthroughReadiness(c: Character): { materials: boolean; gear: boolean; pills: boolean; count: number; bonus: number } {
  const materials = Object.values(c.ores ?? {}).some((n) => typeof n === "number" && n > 0);
  const gear = typeof c.artifactId === "string" && c.artifactId.length > 0;
  const pills = (c.pills?.heal ?? 0) > 0 || (c.pills?.cult ?? 0) > 0 || (c.pills?.brk ?? 0) > 0;
  const count = (materials ? 1 : 0) + (gear ? 1 : 0) + (pills ? 1 : 0);
  return { materials, gear, pills, count, bonus: count * CRAFT_LINKS.readinessPerLineBonus };
}
// U-495：某门副职的本世专研年数（自首次使用该门副职的累计月份起
// 算、按细时钟 12 月 = 1 年向下取整；未练过为 0）。
export function craftYearsOf(c: Character, kind: string): number {
  const first = c.craftFirstMonth?.[kind];
  if (typeof first !== "number" || !Number.isFinite(first)) return 0;
  return Math.max(0, Math.floor((c.totalMonths - first) / 12));
}
// U-495：专研年数 → 产量加成%（时间表取满足的最高档，与 U-482 破
// 限产量加成在副职结算点相加后一并放大成功收益）。
export function craftTimeYieldPctOf(c: Character, kind: string): number {
  const years = craftYearsOf(c, kind);
  let pct = 0;
  for (const t of CRAFT_LINKS.timeTiers) if (years >= t.minYears) pct = t.yieldPct;
  return pct;
}

// ---------- U-612 功法熟练度层（Q38）/ U-626 层数 ----------
// 每门已学功法带总点数（0 起）与精通标记，存于 character.tech-
// Progress（键 = 功法 id）；层数与层内点由总点数派生（content.ts
// 的 techLayerBreakdown：总点数 = 总层数 × 每层点数，攒满即修满
// 全部层数 = 精通/圆满）。增长三路——「用」：斗法施展（resolve-
// Fight 结算尾）与修炼结算计入施展（doSimpleAction 的 cultivate
// 分支），同一动作内同一功法只结算一次（两个结算点各自每次调用
// 只走一遍本函数）；「练」：在家练习属 U-470/U-613，本项只在结
// 算层预留 "practice" 来源与配置表 practiceGain，练习动作本身
// 不在本项新造，U-470 落地时调用本函数即可挂接。精通档（U-470
// 口径）：修满全部层数即自动置 mastered，此后该功法的有效修炼
// 加成 = 基础 bonusPct + 配置步长（沿用功法既有 bonusPct 档位
// 阶梯 15/20/25 上升一档，不另起数值体系），结算点只有修炼一处
// （actions-play 的 cultivate 分支经 techEffectiveBonusPctOf 读
// 数），功法本身数值一字不动。

// U-626 旧存档换算：0–100 熟练度 prof → 该功法总点数（prof/100
// × 总点数，向下取整到点）；已精通的恒为修满（总点数）。总点
// 数为 null（无限层）时无从按比例换算——防护兜底：prof 原值作
// 点数（不除以无限量、不崩溃；本项无无限层功法，此路不实际触
// 发）。techProgressOf（即时读取）与 migrateTechProgressLayers
// （读档落盘迁移）共用此一处换算，口径恒一致。
export function legacyProfToPoints(tech: TechDef, prof: number, mastered: boolean): number {
  const total = techTotalPoints(tech);
  if (total === null) return Math.max(0, Math.floor(prof));
  if (mastered) return total;
  const p = typeof prof === "number" && Number.isFinite(prof) && prof > 0 ? prof : 0;
  return Math.min(total, Math.floor(Math.min(p, 100) / 100 * total));
}

// 某门功法的进度（存档字段 techProgress，缺键/坏值 = 0 点、未
// 精通，与计划口径「旧存档默认 0」一致）。U-626：新存档读
// points；只有旧 prof 的条目按 legacyProfToPoints 即时换算（读
// 档迁移会把存档本身改写成新形态，此处是任何绕过迁移的读取路
// 径的兜底）。relearned（U-086 本世重学标记）原样带出，供涨幅
// 加成与展示读取。
export function techProgressOf(c: Character, techniqueId: string): TechProgressEntry {
  const v = c.techProgress?.[techniqueId];
  const mastered = !!v?.mastered;
  let points: number;
  if (v && typeof v.points === "number" && Number.isFinite(v.points)) {
    points = Math.max(0, Math.floor(v.points));
    const tech = techById(techniqueId);
    const total = tech ? techTotalPoints(tech) : null;
    if (total !== null) points = Math.min(points, total);
    if (mastered && total !== null) points = total;
  } else if (v && typeof v.prof === "number") {
    const tech = techById(techniqueId);
    points = tech ? legacyProfToPoints(tech, v.prof, mastered) : 0;
  } else {
    points = 0;
  }
  const out: TechProgressEntry = { points, mastered };
  if (v?.relearned) out.relearned = true;
  // U-614：重学印记快照原样带出（坏值/缺失按 t=100 收敛，与旧存
  // 档口径一致）；无 relearned 时快照无意义、不带出。
  if (v?.relearned) out.relearnImprint = clampImprint(typeof v.relearnImprint === "number" ? v.relearnImprint : 100);
  return out;
}

// U-626 读档迁移（loadState 调用）：把当前角色 techProgress 里
// 仍带旧 prof 的条目按比例换算改写为 points 形态（prof 字段删
// 除，此后存档恒为新形态）；已是新形态的条目一字不动（幂等，
// 反复读档不重复换算）。图鉴条目与印记 t 不在此列、一字不动。
// 导入存档同样经 loadState，故导入的旧存档走同一条迁移。
export function migrateTechProgressLayers(state: GameState): void {
  const c = state.character;
  if (!c?.techProgress) return;
  for (const [id, v] of Object.entries(c.techProgress)) {
    if (!v || typeof v !== "object") continue;
    if (typeof v.points === "number" && Number.isFinite(v.points)) continue;
    if (typeof v.prof !== "number") continue;
    const tech = techById(id);
    if (!tech) continue;
    const conv = techProgressOf(c, id);
    const next: TechProgressEntry = { points: conv.points, mastered: conv.mastered };
    if (conv.relearned) { next.relearned = true; next.relearnImprint = conv.relearnImprint; }
    c.techProgress[id] = next;
  }
}

// ---------- U-614 精通印记强度：读取口 ----------
// 图鉴条目的有效印记强度 t：未精通过的条目没有印记——其重学待
// 遇恒按 t=100（满）取值（与 U-086 固定口径一致，印记只约束曾
// 精通过的功法）；曾精通条目的 imprint 缺失（旧存档）= 100、坏
// 值/越界由 clampImprint 收敛。全部印记读取都经此口。
export function codexImprintOf(entry: KnowledgeCodexEntry | undefined | null): number {
  if (!entry?.mastered) return 100;
  return clampImprint(typeof entry.imprint === "number" ? entry.imprint : 100);
}
// 印记深浅的展示名（纯呈现分段、与待遇换算无关）：图鉴页与结算
// 页据此给印记配徽记与深浅格，玩家看深浅即知待遇强弱，待遇数
// 值本身另由 imprintValuesFor 换算明示。
export function imprintLabelFor(t: number): string {
  const c = clampImprint(t);
  if (c >= 100) return "印记完满";
  if (c >= 70) return "印记深厚";
  if (c >= 40) return "印记渐淡";
  if (c > 0) return "印记微光";
  return "印记只余微光";
}
// 印记强度的展示文本：整数原样、半数（衰减 (100−p)/2 可得 .5）
// 保留一位小数，避免日志/页面出现浮点长尾。
export function imprintTextFor(t: number): string {
  const c = clampImprint(t);
  return Number.isInteger(c) ? String(c) : c.toFixed(1);
}
// 某门功法按图鉴当前 t 的重学待遇（印记强度 / 起始总点数 / 起
// 始占比% / 涨幅加成%）：图鉴无此条目时返回 null（初学、无待
// 遇）。U-626：起始点数按该功法总点数换算（imprintValuesFor）。
export function codexRelearnValues(state: GameState, techniqueId: string): { imprint: number; startPoints: number; startRatioPct: number; gainBonusPct: number } | null {
  const entry = state.knowledgeCodex?.[techniqueId];
  if (!entry) return null;
  const tech = techById(techniqueId);
  if (!tech) return null;
  const imprint = codexImprintOf(entry);
  return { imprint, ...imprintValuesFor(imprint, tech) };
}

// ---------- U-086 知识图鉴：收录 / 重学 / 回填 ----------
// 学会一门功法的统一收录口（签到赐法、残页掉落、轮回赎回、U-614
// 免费带走四条学功法路径在落定 techniqueId 后都调本函数）：
// - 图鉴里还没有这门：新收录 { mastered: false }，返回 relearned
//   = false（初学，无重学加成）；
// - 图鉴里已有（前世学过）：本世算重学——按图鉴该功法的当前印
//   记强度 t 换算起始熟练度（imprintValuesFor），并在本世进度条
//   目上打 relearned 标记 + 锁定印记快照 relearnImprint，此后本
//   世涨幅按该 t 换算的加成结算（gainTechniqueProficiency）。图
//   鉴里的精通记录与印记不动（曾精通与否、印记深浅都是历史事
//   实，重学不改写；印记只在轮回结算时衰减/回满）。返回
//   relearned = true 并带本次待遇（印记 t / 起始 / 涨幅），日志
//   据此明示。
// 本世内重复调用（如同一门被两条路径先后「学会」——功法槽单门
// 口径下正常流程不会发生）以已有进度为准、不重置熟练度，待遇
// 按已有进度条目的印记快照回报。
// ---------- U-627 无灵根硬分流 ----------
// 无灵根（roots.json 的 noroot）：天生感应不到灵气——只能学体
// 修类功法，引气类（法修）功法的每条获取途径都在服务端拦截并
// 明示「无灵根，无法引气」；修炼改走炼体（actions-play 的
// cultivate 分支按体魄驱动）。非无灵根角色两类功法皆可学、本
// 助手恒返回 false、不受影响。判定只读 rootId 一处，各入口共用。
export function isNoRoot(c: Character): boolean {
  return c.rootId === NO_ROOT_ID;
}
// 该角色此刻能否学这门功法：仅「无灵根 + 法修（引气类）」被拦。
export function techniqueBlockedByNoRoot(c: Character, tech: TechDef): boolean {
  return isNoRoot(c) && tech.kind === "法修";
}
// ---------- 第 19 批 U-046 出身决定功法池 ----------
// 出身决定该世可偷学/可学的功法池（配置表 legacy-paths.json 的
// originPools：出身 → 池，池外功法本世学不了）。判定只读出身
// 一处，与 U-627 无灵根硬分流并列、各入口共用：本世内的获取
// 途径（残页/签到赐法/秘境典籍/遗府传承/斗法机缘残页/探秘与
// 隐藏发现残页）都在服务端拦截并明示「出身所限」折作参悟；
// 轮回结算的赎回/免费带走/入门（跨世传承通道）、镇族器物授法
// 与夺传承争夺不在此限（那是传承与争夺，不是本世偷学）。出
// 身不在映射表里时（死亡解锁的新出身等）不设限——新出身是奖
// 励，不反被池子锁。
export function techniqueBlockedByOrigin(c: Character, tech: TechDef): boolean {
  const pool = originPoolFor(c.origin);
  if (!pool) return false;
  return !pool.techniqueIds.includes(tech.id);
}
export function originPoolNameOf(c: Character): string {
  return originPoolFor(c.origin)?.name ?? "";
}
// ---------- 第 30 批 U-159 入宗选流派（剑/魔/体/法） ----------
// 流派在拜入宗门后选定、本世锁定：决定本世可学功法池（各流
// 派专属池见 sect-schools.json，池外归属他派的功法本世学不
// 了；不归任何流派的功法——如九秘——不受此限）与判定加成方
// 向（剑→斗法 / 魔→探索 / 法→突破 / 体→休整回复），加成只
// 进既有加成通道、不改任何骰面与 d150 阈值。未选流派时全部
// 派生值恒为 0 / 不设限，行为逐字不变。
export function schoolDefOf(c: Character) {
  return c.sectSchoolId ? schoolById(c.sectSchoolId) : undefined;
}
// 第 31 批 U-161：开局宗门志向映射的流派——志向在降生抽选
// 里选定、本世锁定，所选宗门决定整局打法（功法倾向、斗法
// 风格、事件倾向），与 U-159 的入宗后选流派同表（四流派）
// 不同：此处是开局即定。志向流派在「尚未入宗选流派」时即
// 为本世的生效流派；入宗选流派后以 sectSchoolId 为准（选
// 派守卫保证两者恒一致，见 actions-batch30 的 schoolPick）。
export function aspirationSchoolDefOf(c: Character) {
  if (!c.birthSectId) return undefined;
  const sect = birthSectById(c.birthSectId);
  return sect ? schoolById(sect.schoolId) : undefined;
}
/** 本世生效流派：入宗所选优先，未选时按开局志向流派。 */
export function effectiveSchoolDefOf(c: Character) {
  return schoolDefOf(c) ?? aspirationSchoolDefOf(c);
}
/** 流派在某条判定通道上的加成（通道不符或未选流派时为 0）。 */
export function schoolCheckBonus(c: Character, channel: "combat" | "explore" | "breakthrough"): number {
  const def = effectiveSchoolDefOf(c);
  return def && def.channel === channel ? def.bonus : 0;
}
/** 体修流派的休整回复额外百分点（其余流派为 0）。 */
export function schoolRestHealPct(c: Character): number {
  const def = effectiveSchoolDefOf(c);
  return def && def.channel === "rest" ? def.restHealPct : 0;
}
/** 该角色此刻能否学这门功法（流派池口径）：选了流派且功法归属他派时被拦。 */
export function techniqueBlockedBySchool(c: Character, tech: TechDef): boolean {
  const eff = effectiveSchoolDefOf(c);
  if (!eff) return false;
  // U-160：青云专属功法池是门派级传承，不受流派门户之限
  // （专属池三门即便同时列在某流派池里，在宗弟子人人可学）。
  if (SECT_ARCHIVE.routeTechniqueIds.includes(tech.id)) return false;
  const owner = schoolOfTechnique(tech.id);
  return !!owner && owner.id !== eff.id;
}
export function schoolPoolNameOf(c: Character): string {
  return effectiveSchoolDefOf(c)?.name ?? "";
}
// 第 31 批 U-175：宗门位阶特权——传功贡献价按当前位阶的
// 传功折扣（teachDiscountPct）打折（无位阶/无折扣时原价、
// 逐字不变）；月俸加成（stipendBonusPct）在 actions-play
// 的 stipend 分支同口径结算。折后价至少 1 点贡献。
// ---------- 第 57 批宗门去留（U-146/U-147/U-148/U-164/U-181/U-182） ----------
/** 本世已学功法 id 全集：修习中功法 + 功法进度表里有记录的。 */
export function learnedTechniqueIdsOf(c: Character): string[] {
  const out = new Set<string>();
  if (c.techniqueId) out.add(c.techniqueId);
  for (const id of Object.keys(c.techProgress ?? {})) out.add(id);
  return [...out];
}
/** 已学到的本门绝学（青云专属池 routeTechniqueIds ∩ 已学全集）。 */
export function learnedRouteTechsOf(c: Character): string[] {
  const learned = new Set(learnedTechniqueIdsOf(c));
  return SECT_ARCHIVE.routeTechniqueIds.filter((id) => learned.has(id));
}
/**
 * U-164 叛出/被逐结算（U-147 叛出、U-146 判门、U-181 卧底
 * 暴露被逐共用同一落点）：立即失去全部宗门加成——位阶与
 * 宗门贡献清零（月俸/差事/晋升/传功折扣皆以位阶为准、随
 * 之而去）；已学功法保留，但本门绝学自此冻结（不可再进
 * 阶，重新拜入本门后解冻）；惩罚记录进跨世存档（再入任
 * 何门派时按条降阶准入，见 actions-play 的 join 分支）；
 * 被逐另扣宗门声望。卧底状态一并清除（身份已废）。返回
 * 落定说明（调用方记日志）；未入宗门时返回空串、状态不动。
 */
export function applySectExile(state: GameState, c: Character, kind: "betray" | "defect" | "expelled"): string {
  if (!c.sectRankId) return "";
  const rankName = sectRankById(c.sectRankId)?.name ?? c.sectRankId;
  const frozen = learnedRouteTechsOf(c);
  const frozenNames = frozen.map((id) => techById(id)?.name ?? id);
  c.sectFrozenTechs = [...new Set([...(c.sectFrozenTechs ?? []), ...frozen])];
  c.sectRankId = "";
  c.sectContrib = 0;
  c.undercover = null;
  state.betrayalRecords = (state.betrayalRecords ?? 0) + 1;
  let prestigeNote = "";
  if (kind === "expelled" && c.sectEvents) {
    const loss = Math.min(c.sectEvents.sectPrestige, SECT_TURNCOAT.exile.expelPrestigeLoss);
    if (loss > 0) {
      c.sectEvents.sectPrestige -= loss;
      prestigeNote = `宗门声望 −${loss}（逐出之事传开，青云的声望也跟着受损）`;
    }
  }
  const verb = kind === "defect" ? "判门" : kind === "expelled" ? "被逐出山门" : "叛出宗门";
  return `${verb}：自青云宗名册上除名——${rankName}的位阶、月俸、差事与晋升之路就此断绝，宗门贡献清零${frozenNames.length > 0 ? `；已学的本门绝学${frozenNames.map((n) => `《${n}》`).join("、")}保留在身，却被封了进阶之路（重新拜入本门方可解冻）` : ""}。此事记入跨世档案（第 ${state.betrayalRecords} 条叛出/被逐记录）：日后再入任何门派，定阶都要按记录降阶${prestigeNote ? `；${prestigeNote}` : ""}。`;
}
/** U-148：自创绝技当前生效的修炼加成%（精通后含升档步长；无绝技为 0）。 */
export function customArtBonusPctOf(c: Character): number {
  const art = c.customArt;
  if (!art) return 0;
  return art.bonusPct + (art.mastered ? SECT_TURNCOAT.createArt.masteredStepPct : 0);
}
/** U-054：跨世重建教训加成%（作用于 U-171 重建工程的繁荣到账）。 */
export function rebuildBonusPctOf(state: GameState): number {
  return rebuildTierFor(state.sectRebuilds ?? 0)?.bonusPct ?? 0;
}
/** 第 58 批 U-030：当前在世后人（名册原样，按诞生序）。 */
export function bloodlineDescendantsOf(state: GameState): BloodlineDescendant[] {
  return state.bloodline?.descendants ?? [];
}
/** 第 58 批 U-030：本次可投胎的长嗣 = 名册首位在世后人（无后人时为 null）。 */
export function bloodlineHeirOf(state: GameState): BloodlineDescendant | null {
  return bloodlineDescendantsOf(state)[0] ?? null;
}
/** 第 58 批：某世诞下的子嗣数（按后人 bornLife 现算）。 */
export function bloodlineBornInLife(state: GameState, lifeNo: number): number {
  return bloodlineDescendantsOf(state).filter((d) => d.bornLife === lifeNo).length;
}
/**
 * 第 58 批 U-106：传人候选——亲传徒弟优先，其次门下修为最
 * 高的弟子；都没有时为 null（接力无从谈起）。返回统一形状
 * （名字 + 出处说明），快照合成在 buildReincarnation。
 */
export function heirCandidateOf(dead: Character): { name: string; source: string } | null {
  if (dead.apprentice) return { name: dead.apprentice.name, source: "亲传徒弟" };
  const ds = dead.disciples ?? [];
  if (ds.length > 0) {
    const best = [...ds].sort((a, b) => b.cult - a.cult)[0]!;
    return { name: best.name, source: "门下首徒" };
  }
  return null;
}
export function sectTeachCostFor(c: Character, grade: string): number {
  const base = teachContribFor(grade);
  const pct = sectRankById(c.sectRankId)?.teachDiscountPct ?? 0;
  if (!pct) return base;
  return Math.max(1, Math.floor(base * (1 - pct / 100)));
}
// 第 31 批 U-162：开局差异化构筑落定——降生构造完成后调
// 用（createCharacter 与 reincarnate 共用同一落定点）：按
// 本世灵根查 root:<灵根id> 构筑、按开局宗门志向查
// sect:<宗门id> 构筑（未立志向则只有灵根构筑），两套各
// 落：初始功法（功法槽空着、且不被无灵根/出身池/流派打
// 法任一口径拦截时授予并录入知识图鉴；槽已占或被拦则按
// 配置折作灵石）、法宝（走 settleArtifactGrant 统一赋予
// 口径：槽空认主——降生炼气未达门槛先封存、达门槛自动
// 解封；槽已占折作灵石）、灵石。构筑只影响起手，不动九
// 境成长曲线。返回落定说明（调用方记一条降生日志）；两
// 套构筑都无可落时返回空串。
/**
 * 第 32 批 U-183 部落覆灭开局：降生落定时按配置概率掷一
 * 次——种子只读 rngSeq 快照（makeSeed(SAVE_ID, 世数,
 * "tribe-fall", 当前 rngSeq)），不取号、不自增，对既有共
 * 享种子序列零挤动；同一游玩路径下结果可复现，路径不同
 * （rngSeq 快照不同）则各世独立掷定。抽中则出身部落已被仇敌踏破：开局失去部落庇护
 * 与半数灵石（庇护面落为「没有部落可回」，本游戏散修本无
 * 部落庇护加成，此处只落资源损失与复仇动机两实项），复仇
 * 目标写入跨世因果清单（kind 仇）；亲手击败仇敌了结（见
 * resolveFight 的复仇钩子）。未抽中返回空串、逐字不变。
 * createCharacter 与 reincarnate 两个降生落定点共用。
 */
export function maybeApplyTribeFall(state: GameState, c: Character): string {
  const cfg = SECT_ESTATE.tribeFall;
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "tribe-fall", state.rngSeq ?? 0));
  if (!rng.chance(cfg.chancePct / 100)) return "";
  const enemyId = rng.item(cfg.enemyIds) ?? cfg.enemyIds[0]!;
  const enemy = enemyById(enemyId);
  if (!enemy) return "";
  const lost = Math.floor(c.stones * cfg.stonesLossPct / 100);
  c.stones -= lost;
  c.tribeFall = { enemyId: enemy.id, enemyName: enemy.name, done: false, stonesLost: lost };
  const ledger = (state.karmaLedger ??= []);
  ledger.push({
    id: (ledger[ledger.length - 1]?.id ?? 0) + 1,
    lifeNo: c.lifeNo, subject: enemy.name,
    reason: `出身部落被「${enemy.name}」踏破，族人星散——这笔血仇记在你名下，亲手讨回来才算了结。`,
    kind: "仇", locationName: "出身部落",
  });
  return `🩸 部落覆灭：你降生这一世，出身的部落已被「${enemy.name}」踏破——庇护没了、族人星散，开局灵石也在逃难里散去大半（−${lost}）。活下来的人只剩一件事：复仇。目标已写入因果清单——亲手击败「${enemy.name}」，得传承点 +${cfg.legacyPoints} 与一段记忆碎片线索。`;
}

/**
 * 第 50 批 U-443：当前身处之界（worldRealm 为空/未知时落人
 * 界——旧存档与新角的缺省界）。
 */
export function currentRealmDef(c: Character) {
  return frontierRealmById(c.worldRealm ?? "") ?? frontierRealmById("ren") ?? EXPLORE_FRONTIER.realms[0]!;
}
/** 第 50 批 U-443：立场中文名（面板与日志共用）。 */
export function stanceNameOf(stance: "ally" | "neutral" | "foe"): string {
  return stance === "ally" ? "道友" : stance === "foe" ? "仇敌" : "中立";
}
/**
 * 第 50 批 U-444：行事姿态的数值面——寻仇概率倍率与隐藏发
 * 现（机缘）概率修正（百分点）。未表态（空）时倍率 1、修
 * 正 0，探索流程与改前逐字一致。U-445 宗门庇护身份的寻仇
 * 减半也在此并账（identityGuard，与宗门庇护 U-187 同口径
 * 叠乘）。
 */
export function postureAmbushMult(c: Character): number {
  let mult = 1;
  if (c.posture === "low") mult = EXPLORE_FRONTIER.posture.low.ambushMult;
  else if (c.posture === "high") mult = EXPLORE_FRONTIER.posture.high.ambushMult;
  if (c.identityGuard) mult *= 0.5;
  return mult;
}
export function postureHiddenPct(c: Character): number {
  if (c.posture === "low") return EXPLORE_FRONTIER.posture.low.hiddenPct;
  if (c.posture === "high") return EXPLORE_FRONTIER.posture.high.hiddenPct;
  return 0;
}
/** 第 50 批 U-445/U-446/U-447：本世身份定义（未落定时 undefined）。 */
export function identityDefOf(c: Character) {
  return c.identityId ? frontierIdentityById(c.identityId) : undefined;
}
/**
 * 第 50 批 U-447：悟道路线在偏好地点的隐藏发现（机缘）概
 * 率修正（百分点）——身份定路线：偏魔道者险地机缘多、偏
 * 符道者庙观机缘多；不在偏好地点时为 0。
 */
export function pathHiddenPctAt(c: Character): number {
  const idn = identityDefOf(c);
  if (!idn) return 0;
  return idn.path.favoredLocationIds.includes(c.locationId) ? idn.path.hiddenPct : 0;
}
/** 第 50 批 U-443：当前界在脚下地点的隐藏发现概率修正——身处本界地盘时 +3 个百分点，异界为 0。 */
export function realmHiddenPctAt(c: Character): number {
  const realm = currentRealmDef(c);
  return realm.locationIds.includes(c.locationId) ? 3 : 0;
}
/**
 * 第 50 批 U-446：职业对口委托的结算加成（灵石）——本世职
 * 业与委托目标类型对口时，结算时按配置多给一笔对口工钱；
 * 不对口或无身份时为 0，委托原有奖励一字不动。
 */
export function professionBonusFor(c: Character, objectiveKind: string): number {
  const idn = identityDefOf(c);
  if (!idn) return 0;
  return idn.profession.commissionKind === objectiveKind ? idn.profession.bonusStones : 0;
}
/**
 * 第 50 批 U-449：险地手记对某地点的事件难度折算——每在
 * 该地陨落一世，手记多一条，该地牌堆事件选项难度降
 * perNoteDc、封顶 maxDc。无手记时为 0，摆事件逐字不变。
 */
export function perilNoteDiscountOf(state: GameState, locationId: string): number {
  const notes = state.perilNotes?.[locationId] ?? 0;
  if (notes <= 0) return 0;
  return Math.min(EXPLORE_FRONTIER.perilNotes.maxDc, notes * EXPLORE_FRONTIER.perilNotes.perNoteDc);
}
/**
 * 第 50 批 U-445/U-446/U-447 身份落定：降生时以只读快照种
 * 子（世号 + rngSeq 快照，口径与 U-183 部落覆灭一致、不取
 * 号不自增、零挤动）自身份表掷定本世取代的身份——身份包
 * 装只套在随机出身之外（不替换 Q6/Q11/Q13 出身规则），落
 * 三实项：开局资源（U-445：灵石/残破洞府/宗门庇护标记）、
 * 职业人际（U-446：引荐故人一位、开局即结识）、悟道路线
 * （U-447：随身份落盘、偏好地点见 pathHiddenPctAt）。每世
 * 必落一身份（计划原文「每世随机取代一人」），故恒返回说
 * 明串。createCharacter 与 reincarnate 两个降生落定点共用。
 */
export function applyBirthIdentity(state: GameState, c: Character): string {
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "birth-identity", state.rngSeq ?? 0));
  const idn = rng.item(EXPLORE_FRONTIER.identities) ?? EXPLORE_FRONTIER.identities[0]!;
  c.identityId = idn.id;
  c.identityGuard = idn.sectGuard;
  c.worldRealm = "ren";
  if (idn.startStones > 0) c.stones += idn.startStones;
  let caveNote = "";
  if (idn.startCave > 0 && c.caveLevel < idn.startCave) { c.caveLevel = idn.startCave; caveNote = "、残破洞府一座（洞府 1 级）"; }
  addRelation(state, c, idn.profession.friendNpcId, "friend", idn.profession.friendBond, `结识于本世身份「${idn.name}」的旧人脉`);
  const friendName = NPCS.find((n) => n.id === idn.profession.friendNpcId)?.name ?? "一位故人";
  return `🎭 身份取代：这一世你睁开眼，成了「${idn.name}」——${idn.desc}开局资源随身份而来：灵石 +${idn.startStones}${caveNote}${idn.sectGuard ? "、宗门庇护（名册有人，寻仇概率减半）" : ""}。本世营生是「${idn.profession.name}」（与${friendName}是旧识，情谊 ${idn.profession.friendBond}；办对口委托另有对口工钱），悟道走「${idn.path.tag}」一路——在${idn.path.favoredLocationIds.map((l) => locById(l)?.name ?? l).join("/")}一带，机缘比别处多几分。`;
}

/**
 * 第 33 批 U-193 没落传承开局：降生落定时按配置概率掷一
 * 次——种子口径与 U-183 部落覆灭完全一致（只读 rngSeq 快
 * 照种子 "declined-heritage"，不取号、不自增，对既有共享
 * 种子序列零挤动；同一游玩路径可复现）。抽中则出身的没
 * 落大派只剩炼气小门、在边荒扎根：宗门资源极少、也没有
 * 高阶功法可学（原文口径是门中处境，不动角色个人灵石——
 * 与庄园福荫/构筑折石等已验证跨世口径互不相干）；但门中
 * 保留一条高阶传承线
 * 索（declinedHeritage 落盘），入宗后按线索三步逐步推进
 * （sectGroup 的 heritageClue），走到最后承袭高阶功法。
 * 未抽中返回空串、逐字不变。createCharacter 与 reincar-
 * nate 两个降生落定点共用。
 */
export function maybeApplyDeclinedHeritage(state: GameState, c: Character): string {
  const cfg = SECT_ESTATE.declinedHeritage;
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "declined-heritage", state.rngSeq ?? 0));
  if (!rng.chance(cfg.chancePct / 100)) return "";
  c.declinedHeritage = { step: 0, done: false };
  return `🏚️ 没落传承：你降生这一世，出身的宗门曾是显赫大派——如今只剩炼气小门，在边荒偏僻之地扎根：殿宇漏雨、库房见底，门中资源极少，高阶功法更是一门也无。但老掌门临终前留下一句话：本门的传承没有断——一条高阶传承线索还埋在门中（线索共 ${cfg.steps.length} 步），入宗之后按线索一步步走（宗门页「世局与群像」），走到尽头，高阶传承当面承袭。`;
}

export function applyBirthBuilds(state: GameState, c: Character): string {
  const parts: string[] = [];
  const applyOne = (key: string) => {
    const build = birthBuildFor(key);
    if (!build) return;
    const gains: string[] = [];
    if (build.techniqueId) {
      const tech = techById(build.techniqueId);
      if (tech && !c.techniqueId && !techniqueBlockedByNoRoot(c, tech) && !techniqueBlockedByOrigin(c, tech) && !techniqueBlockedBySchool(c, tech)) {
        c.techniqueId = tech.id;
        recordTechniqueLearned(state, c, tech.id);
        gains.push(`初始功法《${tech.name}》`);
      } else {
        c.stones += BIRTH_SECTS.techniqueFallbackStones;
        gains.push(`功法一位已有归属/来路不合，折作灵石 +${BIRTH_SECTS.techniqueFallbackStones}`);
      }
    }
    if (build.artifactId) {
      const def = artifactById(build.artifactId);
      if (def && !c.artifactId) {
        const outcome = settleArtifactGrant(state, c, build.artifactId, { stones: BIRTH_SECTS.artifactFallbackStones });
        if (outcome) gains.push(artifactGrantOutcomeText(state, c, build.artifactId, outcome, { stones: BIRTH_SECTS.artifactFallbackStones }));
      } else if (def) {
        // 槽已占折石直接对 c 落账：降生构造点上 state.character
        // 还不是新角色（createCharacter / reincarnate 都在构造完
        // 才赋值），settleArtifactGrant 内部的 applyEffects 会打
        // 在空/旧角色上、折石只记日志不到账——此处绕开它。
        c.stones += BIRTH_SECTS.artifactFallbackStones;
        gains.push(artifactGrantOutcomeText(state, c, build.artifactId, "fallback", { stones: BIRTH_SECTS.artifactFallbackStones }));
      }
    }
    if (build.stones > 0) { c.stones += build.stones; gains.push(`盘缠灵石 +${build.stones}`); }
    if (gains.length) parts.push(`【${build.label}】${build.text}（落定：${gains.join("；")}）`);
  };
  applyOne(`root:${c.rootId}`);
  if (c.birthSectId) applyOne(`sect:${c.birthSectId}`);
  return parts.length ? `🎒 开局构筑落定：${parts.join(" ")}构筑只定起手——这一世能走多远，仍看修行本身。` : "";
}
// 无灵根开局自带起步功法：创建/轮回降生落定角色后调用——功法
// 槽空着时把凡阶体修《凡骨锻体篇》设为修习中并经统一收录口入
// 知识图鉴（与其它学功法路径同口径）；槽已被带走的体修功法占
// 据时不动（带走优先）。返回是否发放（日志由调用方按场景记）。
export function grantNoRootStarterTechnique(state: GameState, c: Character): boolean {
  if (!isNoRoot(c) || c.techniqueId) return false;
  const tech = techById(NO_ROOT_STARTER_TECH_ID);
  if (!tech) return false;
  c.techniqueId = tech.id;
  recordTechniqueLearned(state, c, tech.id);
  return true;
}

export interface RelearnInfo {
  relearned: boolean; imprint: number; startPoints: number; startRatioPct: number; gainBonusPct: number;
}
export function recordTechniqueLearned(state: GameState, c: Character, techniqueId: string): RelearnInfo {
  if (!state.knowledgeCodex) state.knowledgeCodex = {};
  const tech = techById(techniqueId);
  const fallback: RelearnInfo = { relearned: false, imprint: 100, startPoints: 0, startRatioPct: 0, gainBonusPct: 0 };
  if (!tech) return fallback;
  const existing = state.knowledgeCodex[techniqueId];
  if (!existing) {
    state.knowledgeCodex[techniqueId] = { mastered: false };
    return { relearned: false, imprint: 100, ...imprintValuesFor(100, tech) };
  }
  const values = codexRelearnValues(state, techniqueId) ?? { imprint: 100, ...imprintValuesFor(100, tech) };
  if (!c.techProgress) c.techProgress = {};
  // 第 28 批 U-134 境界解锁槽位阶梯：本世同修功法上限——非当
  // 前修习功法的重学进度条目数按当前境界封顶（阶梯表 realm-
  // Slots，当前修习功法本身不占此限）；满额时知识图鉴照常收
  // 录（知识不灭），只是这一世不再为它另起一份同修进度、重
  // 学待遇本世不落（回报 relearned=false 与从未重学同口径，
  // 调用方文案不误报加成）。
  if (!c.techProgress[techniqueId] && techniqueId !== c.techniqueId
    && Object.keys(c.techProgress).filter((id) => id !== c.techniqueId).length >= techniqueSlotCapFor(c)) {
    return { relearned: false, imprint: values.imprint, startPoints: 0, startRatioPct: 0, gainBonusPct: 0 };
  }
  if (!c.techProgress[techniqueId]) {
    c.techProgress[techniqueId] = { points: values.startPoints, mastered: false, relearned: true, relearnImprint: values.imprint };
  } else {
    // 已有进度：待遇按既有印记快照回报（不重置、不改印记）。
    const snap = techProgressOf(c, techniqueId);
    const imprint = snap.relearnImprint ?? values.imprint;
    return { relearned: !!snap.relearned, imprint, ...imprintValuesFor(imprint, tech) };
  }
  return { relearned: true, imprint: values.imprint, startPoints: values.startPoints, startRatioPct: values.startRatioPct, gainBonusPct: values.gainBonusPct };
}

// 旧存档回填（loadState 读档期调用，与签到图鉴并入兜底同口径）：
// 图鉴字段是 U-086 新增的，老存档里当前角色已经学过、甚至已经
// 精通的功法不在图鉴里——把当前修习功法（techniqueId）与
// techProgress 里留有记录的功法并入图鉴，精通标记按本世进度取
// （已精通 = true）。只补记录、不发任何加成（本世进度一字不
// 动，重学加成只对「后世重新学到」生效）；往世学过的功法在旧
// 存档里没有任何留存字段（轮回树只记功法名号文本、不记 id），
// 无从追溯，不回填。
/**
 * U-270 读档回填：旧存档关系的递减月份字段缺失或未初始化
 * （≤0）时，按角色当前累计月份对齐两锚点——递减只从此刻起算
 * 空闲，绝不追溯既往月份倒扣情谊。角色降生时累计月份已近两
 * 百，真实互动写下的月份恒 > 0，故 ≤0 只会是未初始化。
 */
export function backfillRelationMonths(state: GameState): void {
  const c = state.character;
  if (!c) return;
  const now = Number.isFinite(c.totalMonths) ? c.totalMonths : 0;
  for (const rel of c.relations) {
    if (!(typeof rel.lastBondMonth === "number" && rel.lastBondMonth > 0)) rel.lastBondMonth = now;
    if (!(typeof rel.decayAnchorMonth === "number" && rel.decayAnchorMonth > 0)) rel.decayAnchorMonth = now;
  }
}

export function backfillKnowledgeCodex(state: GameState): void {
  const c = state.character;
  if (!c) return;
  if (!state.knowledgeCodex) state.knowledgeCodex = {};
  const ids = new Set<string>();
  if (c.techniqueId) ids.add(c.techniqueId);
  if (c.techProgress) for (const id of Object.keys(c.techProgress)) ids.add(id);
  for (const id of ids) {
    if (!techById(id)) continue;
    const mastered = techProgressOf(c, id).mastered;
    const entry = state.knowledgeCodex[id];
    // U-614：回填的新精通条目带满印记（imprint 100，与「无印记
    // 字段 = t 100」的旧存档口径一致）；已有条目的印记一字不动
    // （衰减只在轮回结算时发生，读档回填不动印记）。
    if (!entry) state.knowledgeCodex[id] = mastered ? { mastered, imprint: 100 } : { mastered };
    else if (mastered && !entry.mastered) { entry.mastered = true; entry.imprint = 100; }
  }
}

// ---------- U-340 灵根—功法适配 ----------
// 适配表：灵根五行（roots.json 的 id）↔ 功法五行（techniques.
// json 的 element）。三档：
// - apt 适配：灵根五行与功法五行相同，或天灵根（heaven，五行
//   俱全而纯），或功法本身无属性（「无」= 通用/体修）——功法
//   修正全额生效；
// - neutral 中性：废灵根（驳杂俱全而不专）、先天剑体、无灵根
//   ——无专属适配亦无相克，修正全额（废灵根的代价已在四维里）；
// - mismatch 不适配：五行相异——功法修正减半（techEffective-
//   BonusPctOf），且经残页参悟初学时有领悟失败概率（配置
//   mismatchLearnFailPct，maybeDropTechniquePage 落点；传承赎
//   回/轮回带走等「前世已学」的重学路径不掷领悟失败——那是把
//   学过的东西捡回来，不是初学）。
export type TechAffinity = "apt" | "neutral" | "mismatch";
const ROOT_ELEMENTS: Record<string, string> = { gold: "金", wood: "木", water: "水", fire: "火", earth: "土", thunder: "雷", ice: "冰" };
export function techAffinityFor(c: Character, tech: TechDef): TechAffinity {
  if (!tech.element || tech.element === "无") return "apt";
  if (c.rootId === "heaven") return "apt";
  const rootEl = ROOT_ELEMENTS[c.rootId];
  if (!rootEl) return "neutral";
  return rootEl === tech.element ? "apt" : "mismatch";
}
export function rootElementName(rootId: string): string {
  return ROOT_ELEMENTS[rootId] ?? "";
}

// 一门功法在当前角色身上的有效修炼加成%：未精通 = 功法基础
// bonusPct；已精通 = 基础 + 配置表精通档步长（上升一档）。
// U-340：灵根不适配的功法修正减半（适配系数作用于合成后的有
// 效值，向下取整）——适配/中性时逐字不变。
export function techEffectiveBonusPctOf(c: Character, tech: TechDef): number {
  const base = tech.bonusPct + (techProgressOf(c, tech.id).mastered ? TECHNIQUE_MASTERY.masteryBonusStepPct : 0);
  return techAffinityFor(c, tech) === "mismatch" ? Math.floor(base / 2) : base;
}

export interface TechProfGainResult {
  techniqueId: string; name: string;
  // U-626：点数口径——gained 本次到账点数、before/after 结算前后
  // 总点数；layerBefore/layerAfter 为结算前后的所在层（升层日志
  // 与修炼日志附注据此）；totalPoints 为该功法总点数（无限层为
  // null）。
  gained: number; before: number; after: number;
  layerBefore: number; layerAfter: number; totalPoints: number | null;
  masteredNow: boolean; mastered: boolean;
  bonusBefore: number; bonusAfter: number;
  // U-086：本次结算的基础涨幅（配置表）与是否吃了图鉴重学加成
  // （gained 为加成后的实际到账，日志据此明示）。
  // U-614：relearnGainBonusPct 为本世印记快照换算的涨幅加成%
  // （未重学时为 0）。
  baseGain: number; relearned: boolean; relearnGainBonusPct: number;
}

// 给当前修习功法结算一次攒点（来源决定涨幅，查配置表）：未习
// 功法返回 null（未学功法不受影响）；涨幅封顶到该功法总点数
// （无限层不封顶）；攒满一层记一条升层日志（「修至第 N 层」），
// 修满全部层数自动进精通档并单独记一条编年史明示。每个结算点
// 每次动作只调用一次，杜绝同一动作重复刷。
export function gainTechniqueProficiency(state: GameState, source: TechniqueProfSource): TechProfGainResult | null {
  const c = state.character;
  if (!c) return null;
  const tech = techById(c.techniqueId);
  if (!tech) return null;
  // 第 57 批 U-164：叛出/被逐后被冻结的本门功法不可再进阶
  // ——攒点结算整段跳过（与未习功法同口径返回 null，调用方
  // 无感）；冻结名单为空时逐字不变。
  if ((c.sectFrozenTechs ?? []).includes(tech.id)) return null;
  const cur = techProgressOf(c, tech.id);
  // U-086：本世重学的功法（图鉴在册）涨幅带一小个加成倍率——
  // 实际涨幅 = round(基础涨幅 × (1 + 加成%/100))，最低 1；初学
  // 按基础涨幅原样结算。U-614：加成% 按本世重学时锁定的印记强
  // 度快照（cur.relearnImprint，缺失按 t=100）换算。
  const baseGain = techniqueProfGainFor(source);
  const relearnValues = imprintValuesFor(cur.relearnImprint ?? 100, tech);
  let gain = cur.relearned
    ? Math.max(1, Math.round(baseGain * (1 + relearnValues.gainBonusPct / 100)))
    : baseGain;
  // 第 42 批 U-282：聚灵阵成长加速——身处听涛洞府参悟时，洞
  // 府聚灵阵（caveLevel）按级放大功法攒点涨幅（只加成长速度
  // 档位、不改功法本身数值与层数口径，计划原文）；不在洞府
  // 或未升聚灵阵时逐字不变。灵根一面：本游戏灵根为降生定
  // 档、本世内无成长速度量，成长加速只落功法参悟一面（解
  // 读标注，见 DATA-PLAN 第 42 批）。
  if (c.locationId === "cave" && c.caveLevel > 0) {
    gain = Math.max(1, Math.round(gain * (1 + CAVE_REALM.arrayGrowth.techGrowthPctPerCaveLevel * c.caveLevel / 100)));
  }
  const totalPoints = techTotalPoints(tech);
  const after = totalPoints === null ? cur.points + gain : Math.min(totalPoints, cur.points + gain);
  const masteredNow = !cur.mastered && totalPoints !== null && after >= totalPoints;
  const mastered = cur.mastered || masteredNow;
  if (!c.techProgress) c.techProgress = {};
  const entry: TechProgressEntry = { points: after, mastered };
  if (cur.relearned) { entry.relearned = true; entry.relearnImprint = clampImprint(cur.relearnImprint ?? 100); }
  c.techProgress[tech.id] = entry;
  const layerBefore = techLayerBreakdown(tech, cur.points).layer;
  const layerAfter = techLayerBreakdown(tech, after).layer;
  // U-086：臻至精通当刻同步进知识图鉴的精通记录（图鉴条目缺失
  // 时补建——正常流程学会当刻已收录，此处只兜底）。U-614：精
  // 通当刻印记即回满（t=100）——结算时的回满判定与此一致
  // （buildReincarnation 按本世精通与否统一结算印记）。
  if (masteredNow) {
    if (!state.knowledgeCodex) state.knowledgeCodex = {};
    const codexEntry = state.knowledgeCodex[tech.id];
    if (!codexEntry) state.knowledgeCodex[tech.id] = { mastered: true, imprint: 100 };
    else { codexEntry.mastered = true; codexEntry.imprint = 100; }
  }
  const result: TechProfGainResult = {
    techniqueId: tech.id, name: tech.name,
    gained: after - cur.points, before: cur.points, after,
    layerBefore, layerAfter, totalPoints,
    masteredNow, mastered,
    bonusBefore: tech.bonusPct + (cur.mastered ? TECHNIQUE_MASTERY.masteryBonusStepPct : 0),
    bonusAfter: tech.bonusPct + (mastered ? TECHNIQUE_MASTERY.masteryBonusStepPct : 0),
    baseGain, relearned: !!cur.relearned, relearnGainBonusPct: cur.relearned ? relearnValues.gainBonusPct : 0,
  };
  // U-626：升层日志——攒满一层（所在层推进）即记一条；同一次攒
  // 点若径直修满精通，精通专条已含圆满之意，不再叠记升层条。
  if (!masteredNow && layerAfter > layerBefore) {
    pushLog(state, c.lifeNo, "technique", `《${tech.name}》修至第 ${layerAfter} 层——层数精进，离修满${tech.layers !== null ? `全部 ${tech.layers} 层` : "诸层"}又近一步。`);
  }
  if (masteredNow) {
    pushLog(state, c.lifeNo, "technique", `《${tech.name}》修满全部 ${tech.layers ?? 0} 层，臻至精通（圆满）！多年施展参悟终成圆熟——此功法的修炼加成自 +${result.bonusBefore}% 提升至 +${result.bonusAfter}%（精通档：沿功法加成档位上升一档）。精通之名已录入知识图鉴，轮回不灭。`);
  }
  return result;
}

export interface TechLayerGrantResult {
  techniqueId: string; name: string;
  before: number; after: number;
  layerBefore: number; layerAfter: number; totalPoints: number | null;
  masteredNow: boolean; mastered: boolean;
  bonusBefore: number; bonusAfter: number;
}

// U-442：给指定功法直接到账一层（顿悟精进）——与 gainTechni-
// queProficiency 同一条层数口径：到账点数 = 配置每层点数
//（pointsPerLayer），封顶到该功法总点数；修满全部层数即进
// 精通档并同步知识图鉴（精通当刻印记回满，与攒点路径逐字
// 同口径）；本世重学标记与印记快照原样保留。不吃重学涨幅
// 加成（顿悟给的是一整层、不是攒点），不自记日志——叙事由
// 调用方（观摩结算）按场景写。目标功法不存在时返回 null。
export function grantTechniqueLayer(state: GameState, tech: TechDef): TechLayerGrantResult | null {
  const c = state.character;
  if (!c) return null;
  // 第 57 批 U-164：被冻结的本门功法不可再进阶——顿悟给层
  // 同样跳过（与攒点路径同口径）。
  if ((c.sectFrozenTechs ?? []).includes(tech.id)) return null;
  const cur = techProgressOf(c, tech.id);
  const totalPoints = techTotalPoints(tech);
  const gain = TECHNIQUE_MASTERY.pointsPerLayer;
  const after = totalPoints === null ? cur.points + gain : Math.min(totalPoints, cur.points + gain);
  const masteredNow = !cur.mastered && totalPoints !== null && after >= totalPoints;
  const mastered = cur.mastered || masteredNow;
  if (!c.techProgress) c.techProgress = {};
  const entry: TechProgressEntry = { points: after, mastered };
  if (cur.relearned) { entry.relearned = true; entry.relearnImprint = clampImprint(cur.relearnImprint ?? 100); }
  c.techProgress[tech.id] = entry;
  if (masteredNow) {
    if (!state.knowledgeCodex) state.knowledgeCodex = {};
    const codexEntry = state.knowledgeCodex[tech.id];
    if (!codexEntry) state.knowledgeCodex[tech.id] = { mastered: true, imprint: 100 };
    else { codexEntry.mastered = true; codexEntry.imprint = 100; }
  }
  return {
    techniqueId: tech.id, name: tech.name,
    before: cur.points, after,
    layerBefore: techLayerBreakdown(tech, cur.points).layer,
    layerAfter: techLayerBreakdown(tech, after).layer,
    totalPoints,
    masteredNow, mastered,
    bonusBefore: tech.bonusPct + (cur.mastered ? TECHNIQUE_MASTERY.masteryBonusStepPct : 0),
    bonusAfter: tech.bonusPct + (mastered ? TECHNIQUE_MASTERY.masteryBonusStepPct : 0),
  };
}
// ---------- U-619 炼制本命法宝双门槛 ----------
// 开炉炼制某阶法宝须同时满足两项（数值出自配置表 forge.json 的
// minCraftLevel / minRealm，加载自检把关）：炼器熟练度等级（U-482
// 口径 craftLevelFor(c, "forge")）与角色当前境界。missing 逐项列
// 出未达标的那一项（两项都缺时两项都列），锻造台整形（respond）
// 与 forgeArtifact 服务端守卫共用同一口径——入口关闭与服务端拦
// 截永远一致。门槛只拦开炉：锻造判定、产出、代价、失败规则与
// U-618 封存/解封均不在此列。
export interface ForgeGate { open: boolean; craftLevel: number; missing: string[] }
export function forgeGateFor(state: GameState, c: Character, t: ForgeTierDef): ForgeGate {
  const missing: string[] = [];
  const level = craftLevelFor(c, "forge");
  if (level < t.minCraftLevel) {
    const needName = CRAFT_SKILLS.levels.find((l) => l.level === t.minCraftLevel)?.name ?? "";
    const curName = craftLevelDefFor(craftUsesFor(c, "forge")).name;
    missing.push(`炼器等级不足：需 Lv${t.minCraftLevel}${needName ? `「${needName}」` : ""}，你现在 Lv${level}「${curName}」（炼器熟练度 ${craftProficiencyOf(c, "forge")}）`);
  }
  if (c.realmIdx < t.minRealm) {
    const realms = realmsFor(state.settings);
    const needRealm = realms[t.minRealm]?.name ?? CLASSIC_REALMS[t.minRealm]?.name ?? "";
    const curRealm = realms[c.realmIdx]?.name ?? "";
    missing.push(`境界不足：需${needRealm}境，你现在${curRealm}境`);
  }
  return { open: missing.length === 0, craftLevel: level, missing };
}
export function eventBonusFor(c: Character, ev: EventDef): number {
  return eventTalentBonus(c.talentIds, ev);
}

export function applyTalentsOnCreate(c: Character) {
  if (c.talentIds.includes("t_longlife")) c.lifespan = Math.floor(c.lifespan * 1.2);
  if (c.talentIds.includes("t_sturdy")) { c.maxHp += 20; c.hp += 20; }
  if (c.talentIds.includes("t_focus")) { c.maxMp += 20; c.mp += 20; }
}
// ---------- U-427 非人转世一世：形态掷定与降生落定 ----------
// 当前角色的形态定义（人形 "human" 与未知 id 皆为 null——各消
// 费点据此按人形世处理：不呈现专属事件、寿元刷新不叠倍率）。
export function formDefOf(c: Character): FormDef | null {
  if (!c.formId || c.formId === "human") return null;
  return formById(c.formId) ?? null;
}

/**
 * U-427：新一世的形态掷定（只在 reincarnate 构造新世时调用）：
 * 第一世恒人形（lifeNo ≤ 1 直接返回 null，不掷骰——保新手开
 * 局为人形）；第二世起按配置概率（forms.json 的 chancePct，
 * 种子流 birth-form）掷一次，命中后自形态池等权抽一形（种子
 * 流 birth-form-pick）。返回抽中的形态；未命中返回 null（该世
 * 人形）。形态只管本世：死亡照常轮回，下一世重新走本函数。
 */
export function rollBirthForm(state: GameState, lifeNo: number): FormDef | null {
  if (lifeNo <= 1) return null;
  if (FORMS.forms.length === 0) return null;
  if (!rngForNext(state, "birth-form").chance(FORMS.chancePct / 100)) return null;
  return weighted(rngForNext(state, "birth-form-pick"), FORMS.forms.map((f) => ({ value: f, commonality: 1 }))) ?? null;
}

/**
 * U-427：把形态修正落到新角色上（降生当刻一次性落定，与命格/
 * 天赋同性质）：四维按形态模板叠加到灵根四维上（钳制 ≥ 1，与
 * applyDestiny 同口径）；寿元上限按形态倍率叠乘（在天赋天生
 * 寿长之后调用，倍率相乘、与既有寿元口径叠加不另造系统）。
 * 调用方负责先把 c.formId 置为形态 id（人形世不调用本函数）。
 */
export function applyBirthForm(c: Character, form: FormDef): void {
  const d = form.attrDelta;
  c.might = Math.max(1, c.might + d.might);
  c.sense = Math.max(1, c.sense + d.sense);
  c.fortune = Math.max(1, c.fortune + d.fortune);
  c.body = Math.max(1, c.body + d.body);
  if (form.lifespanMult !== 1) c.lifespan = Math.floor(c.lifespan * form.lifespanMult);
}
// 第 65 批 U-361：妖兽开局稀有分支的掷定——只读快照种子
// （存档 id + 世号），不取 rngSeq、零挤动；第一世恒人族
// （轮回分支只发生在轮回结算后）。命中后种族在三族间等
// 权掷定。与 U-427 形态的关系：同世只取其一、种族优先
// （调用方在掷中种族时不再落形态）。
export function rollBirthRace(lifeNo: number): RaceDef | null {
  if (lifeNo <= 1) return null;
  const defs = EXPEDITION.race.defs;
  if (defs.length === 0) return null;
  const rng = new SeededRng(makeSeed(SAVE_ID, lifeNo, "race-branch", 0));
  if (!rng.chance(EXPEDITION.race.chancePct / 100)) return null;
  return defs[Math.min(defs.length - 1, Math.floor(rng.next() * defs.length))] ?? null;
}
// U-361：把种族倾斜落到新角色上（降生当刻一次性落定，
// 与形态倾斜同口径：四维叠加钳 ≥1、寿元按种族倍率叠乘）。
// 调用方负责先把 c.raceId 置为种族 id。
export function applyBirthRace(c: Character, race: RaceDef): void {
  const d = race.attrDelta;
  c.might = Math.max(1, c.might + d.might);
  c.sense = Math.max(1, c.sense + d.sense);
  c.fortune = Math.max(1, c.fortune + d.fortune);
  c.body = Math.max(1, c.body + d.body);
  c.lifespan = Math.max(30, Math.floor(c.lifespan * race.lifespanPct / 100));
}
// U-002：降生时把开局分配（birthBoost）落到新角色四维上并清空待分配，
// 返回说明文案（无分配时返回空串）。在灵根/命格/法宝/天赋等既有加成
// 全部落定后调用，纯叠加、不改任何既有加成口径。
export function applyBirthBoost(state: GameState, c: Character): string {
  const b = state.birthBoost;
  if (!b) return "";
  state.birthBoost = null;
  const parts: string[] = [];
  const attrs = ["might", "sense", "fortune", "body"] as const;
  for (const attr of attrs) {
    const v = b[attr];
    if (v > 0) { c[attr] += v; parts.push(`${ATTR_NAME[attr] ?? attr} +${v}`); }
  }
  return parts.length > 0 ? `🔄 轮回点淬体：${parts.join("、")}（开局分配，降生生效）。` : "";
}
// U-021：降生时把已购的「再战天道」强化项（birthBoons）一次性落到
// 新角色上并清空待生效列表，返回说明文案（无强化项时返回空串）。
// 强化的是气血/法力上限、寿元与开局灵石——不碰四维初始属性、天赋、
// 灵根（那是 U-002 的花费项），也不改任何既有加成口径，纯叠加。
// 在灵根/命格/法宝/天赋与 birthBoost 全部落定后调用：寿元按当时的
// 寿元基数取百分比，气血/法力上限加成同时补满当前值。
export function applyBirthBoons(state: GameState, c: Character): string {
  const ids = state.birthBoons ?? [];
  if (ids.length === 0) return "";
  state.birthBoons = [];
  const names: string[] = [];
  for (const id of ids) {
    const boon = birthBoonById(id);
    if (!boon) continue;
    const e = boon.effect;
    if (e.hp) { c.maxHp += e.hp; c.hp += e.hp; }
    if (e.mp) { c.maxMp += e.mp; c.mp += e.mp; }
    if (e.stones) c.stones += e.stones;
    if (e.lifespanPct) c.lifespan = Math.max(30, Math.floor(c.lifespan * (1 + e.lifespanPct / 100)));
    names.push(boon.name);
  }
  return names.length > 0 ? `⚔️ 轮回点强化再战天道：${names.join("、")}（开局购入，降生生效）。` : "";
}

// ---------- 第 14 批：U-004 转世特质 / U-005 传家宝 / U-006 轮回
// 门票 / U-010 固定节点 / U-011·U-012 图鉴集满 ----------
// 数值全在五张新配置表（rebirth-traits / heirlooms / region-
// tickets / node-cache / codex-mastery），此处只做掷定、授予同
// 步与降生落定，与既有降生加成（形态/轮回点/强化项）分开记账。

/** U-004：本世特质定义（无特质/未知 id 时为 undefined）。 */
export function traitDefOf(c: Character): RebirthTraitDef | undefined {
  return c.traitId ? rebirthTraitById(c.traitId) : undefined;
}
/** U-004：本世特质的奖励加成百分比（无特质为 0）。 */
export function traitRewardPctOf(c: Character): number {
  const t = traitDefOf(c);
  return t ? rebirthTraitRewardPct(t.tier) : 0;
}
/** U-004：转世降生时掷定特质——先按 tierWeights 掷档位，再在
 * 档内等权抽一项（种子流 rebirth-trait，与其他降生掷定同口径）。 */
export function rollRebirthTrait(state: GameState): RebirthTraitDef {
  const rng = rngForNext(state, "rebirth-trait");
  const tiers = [...REBIRTH_TRAITS.tiers].sort((a, b) => a.tier - b.tier);
  const table = tiers.map((t, i) => ({ value: t, commonality: REBIRTH_TRAITS.tierWeights[i] ?? 1 }));
  const tierDef = weighted(rng, table);
  const pool = REBIRTH_TRAITS.traits.filter((t) => t.tier === tierDef.tier);
  return weighted(rng, uniformTable(pool));
}
/** U-004：降生落定特质——代价（某一维负值）在降生当刻落到数
 * 值上（钳底 1，与形态倾斜同口径），返回说明文案。 */
export function applyRebirthTrait(c: Character, trait: RebirthTraitDef): string {
  c.traitId = trait.id;
  c[trait.penaltyStat] = Math.max(1, c[trait.penaltyStat] + trait.penalty);
  return `🧬 转世特质「${trait.name}」：${trait.desc}（${ATTR_NAME[trait.penaltyStat] ?? trait.penaltyStat} ${trait.penalty}；作为补偿，本世修为/灵石奖励 +${rebirthTraitRewardPct(trait.tier)}%）`;
}

/** 通用属性加成落定（U-005 传家宝 / U-012 图鉴集满共用）：四维
 * 直接叠加（钳底 1 只对负值有意义，此处恒为正值配置），气血/
 * 法力上限加成同时补满当前值。返回分项文案片段。 */
export function applyStatBonus(c: Character, bonus: StatBonus): string[] {
  const parts: string[] = [];
  const attrs = ["might", "sense", "fortune", "body"] as const;
  for (const attr of attrs) {
    const v = bonus[attr];
    if (v) { c[attr] += v; parts.push(`${ATTR_NAME[attr] ?? attr} +${v}`); }
  }
  if (bonus.maxHp) { c.maxHp += bonus.maxHp; c.hp += bonus.maxHp; parts.push(`气血上限 +${bonus.maxHp}`); }
  if (bonus.maxMp) { c.maxMp += bonus.maxMp; c.mp += bonus.maxMp; parts.push(`法力上限 +${bonus.maxMp}`); }
  return parts;
}

/** 第 17 批 U-062：本世金手指定义（无/未知 id 时为 undefined）。 */
export function goldenFingerDefOf(c: Character): GoldenFingerDef | undefined {
  return c.goldenFingerId ? goldenFingerById(c.goldenFingerId) : undefined;
}
/** 第 17 批 U-062：本世金手指的奖励加成百分比（无则 0）。 */
export function goldenFingerRewardPctOf(c: Character): number {
  return goldenFingerDefOf(c)?.rewardPct ?? 0;
}
/** 第 17 批 U-062：开局掷定金手指——按配置权重抽一项（种子流
 * golden-finger，与其他降生掷定同口径）。 */
export function rollGoldenFinger(state: GameState): GoldenFingerDef {
  const rng = rngForNext(state, "golden-finger");
  const pool = REINCARNATION_EXTRAS.goldenFingers;
  return weighted(rng, pool.map((g) => ({ value: g, commonality: g.weight })));
}
/** 第 17 批 U-062：降生落定金手指——id 记入本世字段，开局加成
 * （四维/气血法力上限走 applyStatBonus、灵石与寿元直加）当刻
 * 落到数值上，返回说明文案。createCharacter 与 reincarnate 共
 * 用同一落定点。 */
export function applyGoldenFingerBirth(state: GameState, c: Character): string {
  const def = rollGoldenFinger(state);
  c.goldenFingerId = def.id;
  const parts = applyStatBonus(c, def.bonus);
  if (def.bonus.stones) { c.stones += def.bonus.stones; parts.push(`起始灵石 +${def.bonus.stones}`); }
  if (def.bonus.lifespanYears) { c.lifespan += def.bonus.lifespanYears; parts.push(`寿元 +${def.bonus.lifespanYears} 年`); }
  return `✨ 本世金手指「${def.name}」：${def.desc}（开局落定：${parts.join("、")}${def.rewardPct > 0 ? `；本世经际遇入账的修为/灵石奖励另 +${def.rewardPct}%` : ""}。金手指只罩这一世，下一世重抽。）`;
}
/** 第 17 批 U-052：永久属性点落定——跨世累计的存活折算点数按
 * 固定轮转顺序（战力→神识→机缘→体魄）均分到新世四维：每维
 * 先得 floor(总量/4)，余数按轮转顺序逐维 +1。总量为 0 时返回
 * 空串（不记日志）。createCharacter 与 reincarnate 共用。 */
export function applySurvivalLegacy(state: GameState, c: Character): string {
  const total = Math.max(0, Math.floor(state.survivalAttrTotal ?? 0));
  if (total <= 0) return "";
  // 落定即清池：池子是「待落定的折算点」，分发到这一世根骨后
  // 归零——不清池的话每一世都会把历世累计再领一遍，复利式膨
  // 胀，正是 U-052「防膨胀」要防的（第 17 批沙箱实测抓修：
  // 落定后池仍显示 4 点）。
  state.survivalAttrTotal = 0;
  const attrs = ["might", "sense", "fortune", "body"] as const;
  const base = Math.floor(total / 4);
  let rest = total - base * 4;
  const parts: string[] = [];
  for (const attr of attrs) {
    const v = base + (rest > 0 ? 1 : 0);
    if (rest > 0) rest -= 1;
    if (v > 0) { c[attr] += v; parts.push(`${ATTR_NAME[attr] ?? attr} +${v}`); }
  }
  return `🕯️ 存活折算落定：历世享年折算的永久属性点共 ${total} 点（每 ${REINCARNATION_EXTRAS.survival.yearsPerPoint} 年 1 点、封顶 ${REINCARNATION_EXTRAS.survival.maxTotalPoints} 点）已按轮转均分入这一世根骨——${parts.join("、")}。活得久，终究是有回报的。`;
}
/** 第 17 批 U-074：传承 perk 的点亮判定——条件全读本世（刚终
 * 结的那一世）与跨世的真实记录，确定性判定、零掷骰：lives =
 * 已历世数（含刚终结的这一世）、realm = 本世止步境界序号、
 * karma = 本世终局业力、shards = 主线碎片累计、cultivation =
 * 本世累计修为。buildReincarnation 生成候选时调用。 */
export function litLegacyPerks(state: GameState, dead: Character): { id: string; name: string; desc: string; bonusText: string }[] {
  const values: Record<string, number> = {
    lives: state.lives.length + 1,
    realm: dead.realmIdx,
    karma: dead.karma,
    shards: state.mainline.shards,
    cultivation: dead.totalCultivation,
  };
  return REINCARNATION_EXTRAS.perks
    .filter((p) => (values[p.conditionKind] ?? 0) >= p.conditionMin)
    .map((p) => ({ id: p.id, name: p.name, desc: p.desc, bonusText: p.bonusText }));
}
/** 第 17 批 U-074：已勾选 perk 的开局加成落定（四维/上限走
 * applyStatBonus、灵石与寿元直加），返回说明文案；未勾选或候
 * 选里查无此 perk 时返回空串。 */
export function applyLegacyPerk(re: Reincarnation, c: Character): string {
  const id = re.perkId ?? "";
  if (!id) return "";
  if (!(re.perkCandidates ?? []).some((p) => p.id === id)) return "";
  const def = legacyPerkById(id);
  if (!def) return "";
  const parts = applyStatBonus(c, def.bonus);
  if (def.bonus.stones) { c.stones += def.bonus.stones; parts.push(`起始灵石 +${def.bonus.stones}`); }
  if (def.bonus.lifespanYears) { c.lifespan += def.bonus.lifespanYears; parts.push(`寿元 +${def.bonus.lifespanYears} 年`); }
  return `🏅 传承 perk 落定：上一世点亮的「${def.name}」随你降生——${def.desc}（开局加成：${parts.join("、")}）`;
}

/** 第 18 批 U-025：承世玉套装落定——按跨世搭配（state
 * .jadeLoadout）逐件落开局加成（四维/气血法力走 applyStatBonus、
 * 灵石与寿元直加，与金手指/perk 同口径）；搭配总价超过当前预
 * 算（祭练层数换算）时整套不落定（防改档/异常档套利），返回
 * 说明文案（未佩或预算为 0 时返回空串）。createCharacter 不调
 * 用——第一世尚无承世玉层数、预算恒为 0，落定点只在
 * reincarnate。 */
export function applyJadeLoadout(state: GameState, c: Character): string {
  const ids = (state.jadeLoadout ?? []).filter((id) => jadePassiveById(id));
  if (ids.length === 0) return "";
  const budget = jadeBudgetFor(c.jadeLayers);
  const cost = jadeLoadoutCost(ids);
  if (cost > budget) return `🪞 承世玉套装：当前搭配总价 ${cost} 点超过点数预算 ${budget} 点（祭练 ${c.jadeLayers} 层）——整套未落定，去中转区把搭配收进预算内，下一世再生效。`;
  const parts: string[] = [];
  const names: string[] = [];
  for (const id of ids) {
    const def = jadePassiveById(id)!;
    names.push(def.name);
    parts.push(...applyStatBonus(c, def.bonus));
    if (def.bonus.stones) { c.stones += def.bonus.stones; parts.push(`起始灵石 +${def.bonus.stones}`); }
    if (def.bonus.lifespanYears) { c.lifespan += def.bonus.lifespanYears; parts.push(`寿元 +${def.bonus.lifespanYears} 年`); }
  }
  return `🪞 承世玉套装落定：${names.map((n) => `「${n}」`).join("、")}随你降生（总价 ${cost}/${budget} 点）——开局加成：${parts.join("、")}。`;
}

/** U-005：传家宝取得条件的当前进度（读跨世累计量）。 */
export function heirloomProgress(state: GameState, def: HeirloomDef): number {
  switch (def.condition.kind) {
    case "totalWins": return Object.values(state.intelCodex ?? {}).reduce((s, e) => s + (e?.won ?? 0), 0);
    case "masteredTechniques": return Object.values(state.knowledgeCodex ?? {}).filter((e) => e?.mastered).length;
    case "shards": return state.mainline?.shards ?? 0;
    case "regretsRewritten": return state.regretsRewritten ?? 0;
    case "livesCompleted": return state.lives?.length ?? 0;
    default: return 0;
  }
}
/** U-005：读档期授予同步——条件达成而尚未取得的传家宝在此
 * 授予并记一条编年史（与 syncArtifactGate 同口径：结果随本次
 * 读档之后的任一动作存档一并持久化，getState 只读响应一致、
 * 不重复落账——授予后即入清单，二次读档不再重复）。 */
export function syncHeirlooms(state: GameState): void {
  state.heirloomsOwned ??= [];
  const c = state.character;
  for (const def of HEIRLOOMS.items) {
    if (state.heirloomsOwned.includes(def.id)) continue;
    if (heirloomProgress(state, def) < def.condition.need) continue;
    state.heirloomsOwned.push(def.id);
    if (c) pushLog(state, c.lifeNo, "birth", `🏺 传家宝归位：「${def.name}」——${def.condition.label}，${def.desc}（永久保留，每世降生生效：${def.bonusText}）`);
  }
}

/** U-006：某区域的征服进度——名册型看驻地敌手是否全部曾被
 * 击败（情报图鉴 won ≥ 1），Boss 型看本世秘境 Boss 是否已败
 * （跨世票面由 syncRegionTickets / Boss 结算钩子落定）。 */
export function regionConquest(state: GameState, locationId: string): { mode: "roster" | "boss"; have: number; need: number; done: boolean } | null {
  const def = regionTicketDef(locationId);
  if (!def) return null;
  if (def.mode === "boss") {
    const has = (state.regionTickets ?? []).includes(locationId)
      || (state.character ? (secretRealmStateOf(state.character, locationId)?.bossDefeated ?? false) : false);
    return { mode: "boss", have: has ? 1 : 0, need: 1, done: has };
  }
  const foes = ENEMIES.filter((e) => e.locations.includes(locationId));
  const won = foes.filter((e) => (state.intelCodex?.[e.id]?.won ?? 0) >= 1).length;
  return { mode: "roster", have: won, need: foes.length, done: foes.length > 0 && won >= foes.length };
}
/** U-006：读档期门票同步——名册型区域征服达成而尚未发出的
 * 票在此落定并记日志（Boss 型在 Boss 结算当刻落定，见
 * settleSecretRealmBossFight）。幂等，同 syncHeirlooms 口径。 */
export function syncRegionTickets(state: GameState): void {
  state.regionTickets ??= [];
  const c = state.character;
  for (const t of REGION_TICKETS.tickets) {
    if (t.mode !== "roster") continue;
    if (state.regionTickets.includes(t.locationId)) continue;
    const prog = regionConquest(state, t.locationId);
    if (!prog?.done) continue;
    state.regionTickets.push(t.locationId);
    if (c) {
      const locName = locById(t.locationId)?.name ?? t.locationId;
      pushLog(state, c.lifeNo, "travel", `🎫 轮回门票：你已征服「${locName}」——驻地敌手全数败于你手，此后每一世凭票直入（免境界门槛、免赶路耗时）。`);
    }
  }
}

/** U-012：三本图鉴的收集进度（have/total 与集满判定，派生量
 * 不落盘）。total 读各图鉴全集：功法 TECHNIQUES、敌手
 * ENEMIES、签到点 SIGN_INS.spots。 */
export function codexProgress(state: GameState): { codex: "knowledge" | "intel" | "signin"; label: string; have: number; total: number; complete: boolean }[] {
  const defs = [
    { codex: "knowledge" as const, have: Object.keys(state.knowledgeCodex ?? {}).length, total: TECHNIQUES.length },
    { codex: "intel" as const, have: Object.keys(state.intelCodex ?? {}).length, total: ENEMIES.length },
    { codex: "signin" as const, have: (state.signInCodex ?? []).length, total: SIGN_INS.spots.length },
  ];
  return defs.map((d) => {
    const meta = CODEX_MASTERY.bonuses.find((b) => b.codex === d.codex);
    return { ...d, label: meta?.label ?? d.codex, complete: d.total > 0 && d.have >= d.total };
  });
}
/** U-011：是否已有任一图鉴集满（可领最强法宝奖励的前提）。 */
export function anyCodexComplete(state: GameState): boolean {
  return codexProgress(state).some((p) => p.complete);
}

/** U-005 + U-012：降生落定跨世永久被动——已取得的传家宝与已
 * 集满图鉴的永久加成一次性叠加到新角色上，返回说明文案（无
 * 任何永久被动时返回空串）。与 birthBoost/birthBoons 分开记
 * 账：在它们之后调用，纯叠加、不改既有口径。 */
export function applyLineageBirthBonuses(state: GameState, c: Character): string {
  const parts: string[] = [];
  for (const id of state.heirloomsOwned ?? []) {
    const def = heirloomById(id);
    if (!def) continue;
    const sub = applyStatBonus(c, def.bonus);
    if (sub.length > 0) parts.push(`传家宝「${def.name}」（${sub.join("、")}）`);
  }
  const progress = codexProgress(state);
  for (const b of CODEX_MASTERY.bonuses) {
    if (!progress.find((p) => p.codex === b.codex)?.complete) continue;
    const sub = applyStatBonus(c, b.bonus);
    if (sub.length > 0) parts.push(`${b.label}集满（${sub.join("、")}）`);
  }
  return parts.length > 0 ? `🏺 家传与图鉴之力随魂而至：${parts.join("；")}（跨世永久被动，降生生效）。` : "";
}

/** U-010：节点寄存物的展示文案（矿石/丹药/鱼饵逐项列明）。 */
export function nodeCacheItemsText(nc: NodeCacheStore): string {
  const parts: string[] = [];
  for (const [oreId, n] of Object.entries(nc.ores)) {
    if (n > 0) parts.push(`${FORGE.tiers.find((t) => t.id === oreId)?.name ?? oreId} ×${n}`);
  }
  if (nc.pills.heal > 0) parts.push(`${SHOP.heal.name} ×${nc.pills.heal}`);
  if (nc.pills.cult > 0) parts.push(`${SHOP.cult.name} ×${nc.pills.cult}`);
  if (nc.pills.brk > 0) parts.push(`${SHOP.brk.name} ×${nc.pills.brk}`);
  if (nc.bait > 0) parts.push(`鱼饵 ×${nc.bait}`);
  return parts.length > 0 ? parts.join("、") : "无";
}
/** U-010：节点是否空空如也（全品类皆 0）。 */
export function nodeCacheEmpty(nc: NodeCacheStore | null): boolean {
  if (!nc) return true;
  return nc.bait <= 0 && nc.pills.heal <= 0 && nc.pills.cult <= 0 && nc.pills.brk <= 0
    && Object.values(nc.ores).every((n) => n <= 0);
}
/** U-010：轮回落定时把陨落者行囊余物整批存入固定节点——矿
 * 石/丹药/鱼饵（灵石按 U-326 口径死后全清零、不入庙）；与既
 * 有寄存累计合并。返回存入文案（无可存之物时返回空串）。须在
 * 旧角色仍挂在 state.character 上时调用（reincarnate 落定新角
 * 色之前）。 */
export function depositNodeCache(state: GameState, dead: Character): string {
  const has = Object.values(dead.ores ?? {}).some((n) => n > 0)
    || dead.pills.heal > 0 || dead.pills.cult > 0 || dead.pills.brk > 0 || (dead.bait ?? 0) > 0;
  if (!has) return "";
  const nc: NodeCacheStore = state.nodeCache ?? { ores: {}, pills: { heal: 0, cult: 0, brk: 0 }, bait: 0, fromLife: dead.lifeNo };
  for (const [oreId, n] of Object.entries(dead.ores ?? {})) {
    if (n > 0) nc.ores[oreId] = (nc.ores[oreId] ?? 0) + n;
  }
  nc.pills.heal += dead.pills.heal; nc.pills.cult += dead.pills.cult; nc.pills.brk += dead.pills.brk;
  nc.bait += dead.bait ?? 0;
  nc.fromLife = dead.lifeNo;
  state.nodeCache = nc;
  return `第${dead.lifeNo}世的行囊余物已由土地公收存于${NODE_CACHE.nodeName}：${nodeCacheItemsText({ ores: dead.ores ?? {}, pills: dead.pills, bait: dead.bait ?? 0, fromLife: dead.lifeNo })}——下一世到山下凡村的土地庙即可取回（已领之物不会随轮回散失）。`;
}
// 法宝修正表在 U-563 检定配置表（checks.ts 的 ARTIFACT_BONUSES）一处
// 维护，此处按表通用结算（未知法宝无修正，与改前逐字一致）。
export function applyArtifactBonus(c: Character, artifactId: string) {
  const bonus = artifactBonusFor(artifactId);
  const attrs: AttrKey[] = ["might", "sense", "fortune", "body"];
  for (const attr of attrs) c[attr] += bonus[attr] ?? 0;
}
export function removeArtifactBonus(c: Character, artifactId: string) {
  const bonus = artifactBonusFor(artifactId);
  const attrs: AttrKey[] = ["might", "sense", "fortune", "body"];
  for (const attr of attrs) c[attr] = Math.max(1, c[attr] - (bonus[attr] ?? 0));
}

// ---------- U-618 本命法宝分级使用门槛 ----------
// 门槛在配置表（artifacts.json 的 minRealm，按功能强度逐件定，弱功能
// 低境界、强功能高境界）。三条赋予路径（降生 Q9 自带 / 轮回赎回 /
// 签到认主）统一走 grantArtifact：境界达门槛才落属性修正，未达则
// 封存——法宝保留在栏位、加成不生效、界面明示「境界不足，暂不可
// 用」；境界其后达到门槛（突破 / 修为进阶 / 读档对齐）时由
// syncArtifactGate 自动解封补上加成，不没收、不删除。sync 幂等：
// 状态已与门槛一致时一字不动，可在任意结算点重复调用。
export interface ArtifactGate { def: ArtifactDef | null; minRealm: number; minRealmName: string; usable: boolean; sealed: boolean }
export function artifactGate(state: GameState, c: Character): ArtifactGate {
  const def = artifactById(c.artifactId) ?? null;
  if (!def) return { def: null, minRealm: 0, minRealmName: "", usable: false, sealed: false };
  const usable = c.realmIdx >= def.minRealm;
  return {
    def, minRealm: def.minRealm,
    minRealmName: realmsFor(state.settings)[def.minRealm]?.name ?? CLASSIC_REALMS[def.minRealm]?.name ?? "",
    usable, sealed: !usable,
  };
}
// ---------- 第 19 批 U-066 本命法宝吞噬进阶 ----------
// 法宝吞噬矿石灵材进阶：进阶点数跨世按法宝 id 记在 GameState
// .artifactDevour（法宝随轮回带走则进阶不失、换宝各记各的），
// 档位由点数派生（devourTierForPoints，配置表 legacy-paths
// .json）。每档加成 = 该法宝自身四维修正涉及的每一维 +1（无
// 四维修正的纯功能法宝按战力 +1 计），与基础修正同一道门槛：
// 法宝生效（境界达门槛）时才落到四维上，封存期间收回、解封
// 补回——对齐状态记在角色的 artifactDevourAppliedFor/Tier 上，
// 由 syncArtifactGate 在每次门槛对齐时一并增量对齐。
export function devourPointsOf(state: GameState, artifactId: string): number {
  return state.artifactDevour?.[artifactId] ?? 0;
}
export function devourTierOf(state: GameState, artifactId: string): number {
  return devourTierForPoints(devourPointsOf(state, artifactId));
}
function applyDevourDelta(c: Character, artifactId: string, delta: number): void {
  if (!delta) return;
  const bonus = artifactBonusFor(artifactId);
  const attrs = (["might", "sense", "fortune", "body"] as AttrKey[]).filter((a) => (bonus[a] ?? 0) > 0);
  const targets = attrs.length > 0 ? attrs : (["might"] as AttrKey[]);
  for (const attr of targets) c[attr] = delta > 0 ? c[attr] + delta : Math.max(1, c[attr] + delta);
}
export function alignDevourBonus(state: GameState, c: Character): void {
  const gate = artifactGate(state, c);
  const wantTier = gate.def && gate.usable ? devourTierOf(state, c.artifactId) : 0;
  const appliedFor = c.artifactDevourAppliedFor ?? "";
  const appliedTier = c.artifactDevourTierApplied ?? 0;
  if (appliedFor === (c.artifactId ?? "") && appliedTier === wantTier) return;
  if (appliedFor && appliedTier) applyDevourDelta(c, appliedFor, -appliedTier);
  if (c.artifactId && wantTier) applyDevourDelta(c, c.artifactId, wantTier);
  c.artifactDevourAppliedFor = c.artifactId ?? "";
  c.artifactDevourTierApplied = wantTier;
}
// 把法宝的生效状态与当前境界对齐：该生效而未生效 → 补加成并记解封
// 日志；不该生效而生效中 → 收回加成（封存，法宝本身保留在栏位）。
// 角色已陨落时只对齐数值、不写日志（结算挑选的门槛另按陨落时境界
// 在 buildReincarnation 里判定，不读这里的加成状态）。
export function syncArtifactGate(state: GameState, c: Character): void {
  const gate = artifactGate(state, c);
  if (!gate.def) { c.artifactBonusApplied = false; alignDevourBonus(state, c); return; }
  if (gate.usable && !c.artifactBonusApplied) {
    applyArtifactBonus(c, gate.def.id);
    c.artifactBonusApplied = true;
    if (!c.dead) pushLog(state, c.lifeNo, "artifact", `🗡️ 本命法宝解封：「${gate.def.name}」——境界已至${gate.minRealmName}，法宝认主，属性加成生效（${gate.def.desc}）。`);
  } else if (!gate.usable && c.artifactBonusApplied) {
    removeArtifactBonus(c, gate.def.id);
    c.artifactBonusApplied = false;
    if (!c.dead) pushLog(state, c.lifeNo, "artifact", `🔒 本命法宝封存：「${gate.def.name}」需${gate.minRealmName}境方能认主，当前境界不足——法宝保留在身、暂不可用，境界达到后自动解封。`);
  }
  alignDevourBonus(state, c);
}
// 统一赋予入口：落栏位后立刻按门槛对齐（达门槛生效、未达封存）。
// 返回是否处于封存状态，供调用方写降生/认主文案。
export function grantArtifact(state: GameState, c: Character, def: ArtifactDef): boolean {
  c.artifactId = def.id;
  c.artifactName = def.name;
  c.artifactBonusApplied = false;
  syncArtifactGate(state, c);
  return artifactGate(state, c).sealed;
}

// ---------- U-620 多途径获取：统一赋予口径 ----------
// 探索掉落 / 宗门赐宝 / 委托赠宝三条新途径共用，与 U-391 签到法
// 宝同一口径：本命法宝槽空着才认主这件法宝（走 grantArtifact 统
// 一入口，U-618 门槛对齐——未达门槛封存、达门槛生效）；槽已占则
// 不替换，按配置 occupiedFallback 折作结算（applyEffects 既有
// 链）。返回结局供各调用方写各自的来源文案；法宝 id 非法（配置
// 自检已拦，运行时兜底）返回 null 且状态一字不动。
export type ArtifactGrantOutcome = "usable" | "sealed" | "fallback";
export function settleArtifactGrant(state: GameState, c: Character, artifactId: string, occupiedFallback: Effect): ArtifactGrantOutcome | null {
  const def = artifactById(artifactId);
  if (!def) return null;
  if (!c.artifactId) return grantArtifact(state, c, def) ? "sealed" : "usable";
  applyEffects(state, occupiedFallback);
  return "fallback";
}

// 赋予结局的一句人话（日志尾巴与板面文案共用）：认主生效 / 封存
// 待解封 / 槽已占折作，三种结局与 settleArtifactGrant 的落账逐项
// 一致——封存文案带门槛境界名与解封条件，折作文案带实际折作值。
export function artifactGrantOutcomeText(state: GameState, c: Character, artifactId: string, outcome: ArtifactGrantOutcome, occupiedFallback: Effect): string {
  const def = artifactById(artifactId);
  const name = def?.name ?? artifactId;
  if (outcome === "usable") return `法宝「${name}」认主生效（${def?.desc ?? ""}）`;
  if (outcome === "sealed") {
    const gate = artifactGate(state, c);
    return `法宝「${name}」入手（${def?.desc ?? ""}）——但此宝需${gate.minRealmName}境方能认主，当前境界不足，法宝封存暂不可用，境界达到后自动解封`;
  }
  return `已有本命法宝在身，「${name}」不再认主——折作${formatEffectGains(occupiedFallback)}`;
}

// U-617：功能效果（fx）的统一生效口径——与四维修正同一道门槛：
// 持有法宝且境界已达该宝 minRealm（artifactGate.usable）时 fx 才
// 生效，封存期间一律不生效。各结算点只经此 helper 读 fx，不各自
// 判断门槛。现有 6 件无 fx，返回 null，各结算点行为逐字不变。
export function activeArtifactFx(state: GameState, c: Character): ArtifactFx | null {
  const gate = artifactGate(state, c);
  if (!gate.def || !gate.usable) return null;
  return gate.def.fx ?? null;
}

// ---------- U-418 探索纵深：步数记账 / 档位派生 / 换地重置 ----------

// 当前纵深档：步数只认「就在当前地点连探」的那串——计数地点与
// 当前地点不一致（旧存档缺字段、异常状态）时按 0 步（浅层基准）
// 计，不凭空给深度。档表与倍率全在配置表 explore-depth.json。
export function exploreDepthStepsOf(c: Character): number {
  if (c.exploreDepthLoc !== c.locationId) return 0;
  return Math.max(0, Math.floor(c.exploreDepth || 0));
}
export function exploreDepthTierOf(c: Character): ExploreDepthTierDef {
  return exploreDepthTierFor(exploreDepthStepsOf(c));
}

// 一步地点探索落定后记账（act explore 在行动点/耗时都已扣定、
// 各触发支判定之前调用）：计数地点不是当前地点则从第 1 步重新
// 起算；步数跨入更高档时记一条纵深日志（入档留痕，玩家在编年
// 史里对得上账）。返回入档后的档位。
export function advanceExploreDepth(state: GameState): ExploreDepthTierDef {
  const c = state.character;
  if (!c) return exploreDepthTierFor(0);
  const before = exploreDepthTierOf(c);
  if (c.exploreDepthLoc !== c.locationId) {
    c.exploreDepthLoc = c.locationId;
    c.exploreDepth = 1;
  } else {
    c.exploreDepth = exploreDepthStepsOf(c) + 1;
  }
  const after = exploreDepthTierOf(c);
  if (after.minSteps > before.minSteps) {
    const locName = locById(c.locationId)?.name ?? c.locationId;
    pushLog(state, c.lifeNo, "event", `🌊 探索纵深：在「${locName}」连探至第 ${c.exploreDepth} 步，踏入${after.name}——此地的敌手更强（斗法难度 +${after.combatDcBonus}、际遇难度 +${after.exploreDcBonus}），夺宝回报也更高（通用回报 ×${after.rewardMult}）。换地点或轮回，纵深即重置。`);
  }
  return after;
}

// 换地点时重置纵深（travel 成功启程后调用）：此前确有连探步数
// 时记一条重置日志留痕（在何地连探了几步、入过哪档），再清零
// 并改记新地点。无步数时静默（不给每次启程刷屏）。
export function resetExploreDepth(state: GameState): void {
  const c = state.character;
  if (!c) return;
  const steps = exploreDepthStepsOf(c);
  if (steps > 0) {
    const tier = exploreDepthTierOf(c);
    const fromName = locById(c.exploreDepthLoc)?.name ?? c.exploreDepthLoc;
    pushLog(state, c.lifeNo, "travel", `🌊 探索纵深重置：离开「${fromName}」，此前连探 ${steps} 步（${tier.name}）就此作罢——新地点的纵深从头算起。`);
  }
  c.exploreDepth = 0;
  c.exploreDepthLoc = c.locationId;
}

// ---------- 第 46 批 斗法构筑（U-339/U-334/U-330/U-336/U-338/U-335/U-337） ----------
// 构筑层全部走配置表 combat-build.json，结算汇入 resolveFight
// 的判定加成通道（与小队/道侣/同行者分开记账）；未装配/未选
// 卡/未行功/无预约时各支为 0、斗法与此前逐字一致。

/** U-339：丹田装配的功法 id 列表（未显式装配时由主修功法派生单件）。 */
export function dantianTechsOf(c: Character): string[] {
  if (Array.isArray(c.dantianTechs)) return c.dantianTechs;
  return c.techniqueId ? [c.techniqueId] : [];
}
/** U-339：当前境界的丹田格数（只给容量、不动境界数值，计划原文口径）。 */
export function dantianCapacityOf(c: Character): number {
  const g = COMBAT_BUILD.dantian.gridsByRealmIdx;
  return g[Math.min(c.realmIdx, g.length - 1)] ?? g[0] ?? 3;
}
/** U-339：某功法占的丹田格数（按品阶查表）。 */
export function techGridsOf(techId: string): number {
  const t = techById(techId);
  if (!t) return 1;
  return COMBAT_BUILD.dantian.gradeGrids[t.grade] ?? 1;
}
export function dantianUsedGridsOf(c: Character): number {
  return dantianTechsOf(c).reduce((sum, id) => sum + techGridsOf(id), 0);
}
/** U-339/U-334：丹田内功法的主流派（多数决；同数时主修功法优先；无功法为 null）。 */
export function playerSchoolOf(c: Character): string | null {
  const ids = dantianTechsOf(c);
  if (ids.length === 0) return c.techniqueId ? techSchoolOf(c.techniqueId) : null;
  const counts = new Map<string, number>();
  for (const id of ids) counts.set(techSchoolOf(id), (counts.get(techSchoolOf(id)) ?? 0) + 1);
  let best: string | null = null;
  let bestN = 0;
  for (const [school, n] of counts) if (n > bestN) { best = school; bestN = n; }
  if (c.techniqueId && counts.get(techSchoolOf(c.techniqueId)) === bestN) return techSchoolOf(c.techniqueId);
  return best;
}
/** U-330：当前集齐的套装档（件数 = 丹田∪主修功法 + 本命法宝命中套装清单）。 */
export function activeSetsOf(c: Character): { setId: string; name: string; count: number; bonus: number; comboRewardPct: number; comboName: string }[] {
  const techs = new Set(dantianTechsOf(c));
  if (c.techniqueId) techs.add(c.techniqueId);
  const out: { setId: string; name: string; count: number; bonus: number; comboRewardPct: number; comboName: string }[] = [];
  for (const s of COMBAT_BUILD.sets) {
    const count = s.techIds.filter((id) => techs.has(id)).length + (s.artifactIds.includes(c.artifactId) ? 1 : 0);
    let tier: { count: number; bonus: number; comboRewardPct: number } | undefined;
    for (const t of s.tiers) if (count >= t.count) tier = t;
    if (tier) out.push({ setId: s.id, name: s.name, count, bonus: tier.bonus, comboRewardPct: tier.comboRewardPct, comboName: s.comboName });
  }
  return out;
}

export interface CombatBuildResult {
  bonus: number; winStonesPct: number; dmgReducePct: number; comboStones: number;
  winCultPct: number;
  note: string; assistUsed: boolean;
}

/** 第 47 批 U-346：六属性配点的四面效果（判定加成 / 败北减伤% / 缴获灵石% / 获胜修为%）——
 * 四种去向各有其份：攻/神/体折判定、防折减伤、速折缴获、灵折修为，
 * 任何单一属性都只喂一面，不存在恒最优解（计划风险项口径）。 */
export function sixAttrEffectsOf(c: Character): { bonus: number; dmgReducePct: number; winStonesPct: number; winCultPct: number } {
  const zero = { bonus: 0, dmgReducePct: 0, winStonesPct: 0, winCultPct: 0 };
  const alloc = c.sixAlloc;
  if (!alloc) return zero;
  const sa = COMBAT_BUILD.sixAttrs;
  const total = sa.attrs.reduce((sum, a) => sum + Math.max(0, alloc[a.id] ?? 0), 0);
  if (total <= 0) return zero;
  let weighted = 0;
  let reduce = 0;
  let stones = 0;
  let cult = 0;
  for (const a of sa.attrs) {
    const pts = Math.max(0, alloc[a.id] ?? 0);
    if (pts <= 0) continue;
    if (a.kind === "bonus") weighted += pts * a.weight;
    else if (a.kind === "reduce") reduce = Math.min(sa.reduceCap, Math.round(pts / total * a.weight));
    else if (a.kind === "stones") stones = Math.min(sa.stonesCap, Math.round(pts / total * a.weight));
    else if (a.kind === "cult") cult = Math.min(sa.cultCap, Math.round(pts / total * a.weight));
  }
  const bonus = Math.min(sa.bonusCap, Math.round(weighted / total * 30));
  return { bonus, dmgReducePct: reduce, winStonesPct: stones, winCultPct: cult };
}
/** 第 48 批 U-365：本世宿敌 NPC——由世号只读快照种子确定性派生（同一世恒为同一人、
 * 与 12 位 NPC 共用名册与关系体系、不另起一套）；仇恨/胜负记账在本世字段。 */
export function nemesisNpcOf(c: Character): (typeof NPCS)[number] {
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "nemesis", 0));
  return NPCS[rng.int(0, NPCS.length - 1)] ?? NPCS[0]!;
}
/** 第 48 批 U-365：宿敌的斗法敌手形态（强度随其境界与仇恨涨）。 */
export function nemesisEnemyOf(c: Character): EnemyDef {
  const npc = nemesisNpcOf(c);
  const nm = COMBAT_BUILD.fate.nemesis;
  return {
    id: `nemesis_${npc.id}`, name: `宿敌·${npc.name}`, desc: `${npc.title}——这一世与你命数相缠的宿敌（模拟对手：以 NPC 名册中「${npc.name}」的境界与性情生成）。`,
    tier: Math.min(9, npc.realm + nm.tierAdd), might: nm.mightBase + npc.realm * nm.mightPerRealm + Math.floor((c.nemesisHate ?? 0) / 10), locations: [],
  };
}
/** 第 48 批 U-352：宿命之战触发年龄（寿元的配置比例处）与是否已临期。 */
export function fateTriggerAgeOf(c: Character): number {
  return Math.ceil(c.lifespan * COMBAT_BUILD.fate.destiny.triggerAgePct / 100);
}
export function fateDueOf(c: Character): boolean {
  return !c.fateDone && Math.floor(c.totalMonths / 12) >= fateTriggerAgeOf(c);
}
/** 第 48 批 U-356：当前拼装的判定加成与协同名（三槽齐备才成型）。 */
export function assemblyBonusOf(c: Character): { bonus: number; synergyName: string; text: string } {
  const carrier = c.assemblyCarrier ? assemblyPartById("carriers", c.assemblyCarrier) : undefined;
  const core = c.assemblyCore ? assemblyPartById("cores", c.assemblyCore) : undefined;
  const mod = c.assemblyMod ? assemblyPartById("mods", c.assemblyMod) : undefined;
  if (!carrier || !core || !mod) return { bonus: 0, synergyName: "", text: "" };
  const syn = assemblySynergyOf(carrier.id, core.id, mod.id);
  return {
    bonus: carrier.bonus + core.bonus + mod.bonus + (syn?.bonus ?? 0),
    synergyName: syn?.name ?? "",
    text: `${carrier.name} + ${core.name} + ${mod.name}`,
  };
}
/** 第 48 批 U-354：当前生效的连锁词条（词条池 = 法宝固有词条 + 符文/神通名 + 招式卡名 + 配招名 + 经脉名）。 */
export function activeChainsOf(c: Character): { id: string; name: string; bonus: number; needsText: string }[] {
  const cb = COMBAT_BUILD;
  const pool = new Set<string>();
  for (const t of cb.artifactTags[c.artifactId] ?? []) pool.add(t.name);
  const rune = c.loadoutRuneId ? runeById(c.loadoutRuneId) : undefined;
  if (rune) pool.add(rune.name);
  const shen = c.loadoutShenId ? shentongById(c.loadoutShenId) : undefined;
  if (shen) pool.add(shen.name);
  const card = c.activeCardId ? combatCardById(c.activeCardId) : undefined;
  if (card) pool.add(card.name);
  for (const id of Array.isArray(c.dualSkillIds) ? c.dualSkillIds : []) { const s = dualSkillById(id); if (s) pool.add(s.name); }
  const mer = c.meridianId ? meridianById(c.meridianId) : undefined;
  if (mer) pool.add(mer.name);
  return cb.fate.chains.filter((ch) => ch.needs.every((n) => pool.has(n))).map((ch) => ({ id: ch.id, name: ch.name, bonus: ch.bonus, needsText: ch.needs.join(" + ") }));
}
/** 第 48 批 U-368：当前反噬状态（过期即无；demon 入魔 / hunted 被追杀）。 */
export function backlashKindOf(c: Character): string {
  if (!c.backlashKind || (c.backlashUntil ?? 0) <= c.totalMonths) return "";
  return c.backlashKind;
}
/** 第 48 批 U-368：触发反噬（超限力量必触发 / 随机触发共用）——修为暴涨 + 状态落账。 */
export function triggerBacklash(state: GameState, c: Character, guaranteed: boolean): void {
  const bk = COMBAT_BUILD.fate.backlash;
  if (backlashKindOf(c)) return;
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `backlash:${c.totalMonths}`, c.totalMonths));
  if (!guaranteed && !rng.chance(bk.chancePct / 100)) return;
  const kind = rng.int(0, 1) === 0 ? "demon" : "hunted";
  c.backlashKind = kind;
  c.backlashUntil = c.totalMonths + bk.durationMonths;
  applyEffects(state, { cult: bk.cultBurst });
  pushLog(state, c.lifeNo, "fight", kind === "demon"
    ? `🩸 胜利反噬·入魔：胜势太盛、心魔趁隙而入——修为暴涨 +${bk.cultBurst}，却坠入魔状态（${bk.durationMonths} 个月）：期内斗法判定 +${bk.demonBonus}（魔气助战），到期自解，或去斗法宿命面板以闭关/和解提前解除。`
    : `🩸 胜利反噬·被追杀：这一胜声名太盛，引来仇家追杀——修为暴涨 +${bk.cultBurst}，却被追杀缠身（${bk.durationMonths} 个月）：期内斗法判定 −${bk.huntedPenalty}（追杀者寻隙），到期自解，或去斗法宿命面板以闭关/和解提前解除。`);
}
/** 第 49 批 U-369：假死残存是否生效中（到期按累计月份派生）。 */
export function feignedActive(c: Character): boolean {
  return (c.feignedUntil ?? 0) > c.totalMonths;
}
/** 第 49 批 U-369：本场胜利是否构成惨胜（胜势差 ≤ 阈值且战后气血占比 ≤ 阈值）——纯派生、不掷骰。 */
export function isPyrrhicWin(c: Character, margin: number): boolean {
  const p = COMBAT_BUILD.fate.finale.pyrrhic;
  return margin <= p.marginMax && c.maxHp > 0 && c.hp * 100 <= c.maxHp * p.hpPctMax
    && !c.pyrrhicLoot && (c.feignedUsed ?? 0) < p.maxPerLife && !feignedActive(c);
}
/** 第 49 批 U-370：某位故人此刻的危急档（1..3）——只读快照种子（世号 + NPC + 年份），同年恒定、不取 rngSeq。 */
export function burnPerilOf(c: Character, npcId: string): number {
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `burn-peril:${npcId}`, Math.floor(c.totalMonths / 12)));
  return rng.int(1, COMBAT_BUILD.fate.finale.burnLife.rows.length);
}
export type NatalFxKind = "first" | "true" | "shield" | "steal" | "reflect";
/** 第 49 批 U-373：本命法宝战斗特效——按所持法宝查表得特效种，等级 = 1 + 该宝器魂等级（器魂绑他宝则不计），效果量按「基础 + 每级增量 ×（等级 − 1）」查表。无特效法宝返回 null。 */
export function natalFxOf(c: Character): { kind: NatalFxKind; kindName: string; level: number; amount: number } | null {
  if (!c.artifactId) return null;
  const nf = COMBAT_BUILD.fate.finale.natalFx;
  const kind = nf.byArtifact[c.artifactId] as NatalFxKind | undefined;
  if (!kind) return null;
  const level = 1 + (c.spiritArtifactId === c.artifactId ? Math.max(0, c.artifactSoulLevel ?? 0) : 0);
  const key = kind === "shield" ? "shieldPct" : kind;
  const amount = (nf.base[key] ?? 0) + (nf.perLevel[key] ?? 0) * (level - 1);
  const kindName = kind === "first" ? "先手" : kind === "true" ? "真伤" : kind === "shield" ? "护盾" : kind === "steal" ? "吸血" : "反弹";
  return { kind, kindName, level, amount };
}
/** 斗法构筑结算：流派克制（U-334）+ 套装（U-330）+ 招式卡（U-336）+ 经脉内功/内伤（U-338）+ 道友助战预约与组合技（U-335/U-337）。 */
export function combatBuildOf(state: GameState, c: Character, enemy: EnemyDef): CombatBuildResult {
  const cb = COMBAT_BUILD;
  let bonus = 0;
  let winStonesPct = 0;
  let dmgReducePct = 0;
  let comboStones = 0;
  let winCultPct = 0;
  let assistUsed = false;
  const notes: string[] = [];
  const foeSchool = enemySchoolOf(enemy.id);
  // 第 51 批 U-461：副职专属卡池——副职等级达门槛的卡池与
  // 「主职流派 × 副职」组合流派给斗法判定加成（craftPool-
  // BonusOf 现算；无副职达门槛时为 0、逐字不变）。
  const pool51 = craftPoolBonusOf(c);
  if (pool51.bonus) { bonus += pool51.bonus; notes.push(...pool51.notes); }
  // 第 52 批：副职战斗牌（U-474：产出直接成牌，来源条件当刻
  // 现查）、备战符箓（U-479：按品阶表给判定/减伤，消耗在
  // resolveFight 落定）、法宝炼灵（U-480：炼灵档位加成）三
  // 路同走构筑通道、与各路分开记账；未选牌/未备符/未炼灵
  // 时全为 0、斗法逐字不变。
  const deck52 = craftDeckBonusOf(c);
  if (deck52.bonus || deck52.dmgReducePct || deck52.winStonesPct) { bonus += deck52.bonus; dmgReducePct += deck52.dmgReducePct; winStonesPct += deck52.winStonesPct; notes.push(...deck52.notes); }
  const tal52 = talismanArmBonusOf(c);
  if (tal52.bonus || tal52.dmgReducePct) { bonus += tal52.bonus; dmgReducePct += tal52.dmgReducePct; notes.push(...tal52.notes); }
  const ref52 = refineCombatBonusOf(c);
  if (ref52.bonus) { bonus += ref52.bonus; notes.push(...ref52.notes); }
  // 第 53 批 U-485：御兽助战同走构筑通道（培育等级折战力，
  // 与 U-460 契约协助的月产出分开记账）；无御兽时为 0、斗
  // 法逐字不变。
  const tame53 = tameCombatBonusOf(state);
  if (tame53.bonus) { bonus += tame53.bonus; notes.push(...tame53.notes); }
  // 第 47 批 U-348：组了流派卡组时，克制改查卡组主流派自带
  // 的克制表（剑修克法、法修克体、魔修克剑），抽牌加成在下
  // 方卡组段另算；未组卡组时走 U-334 既有克制环。
  const deckMain = c.deckMain ? deckMainById(c.deckMain) : undefined;
  if (deckMain) {
    if (deckMain.beats === foeSchool) {
      bonus += cb.schools.counterBonus;
      notes.push(`⚔️ 卡组克制：你的主流派「${deckMain.name}」正克${foeSchool}派——判定 +${cb.schools.counterBonus}。`);
    } else if (deckMain.losesTo === foeSchool) {
      bonus -= cb.schools.counteredPenalty;
      notes.push(`⚔️ 卡组被克：${foeSchool}派正克你的主流派「${deckMain.name}」——判定 −${cb.schools.counteredPenalty}（换个主流派组牌可解，见斗法进阶）。`);
    }
  } else {
    // U-334 流派克制：站位流派（切换优先）对敌手流派查克制环。
    // 第 47 批 U-344：未手动站位时，持有法宝的固有词条主流
    // 派定义该场流派（词条不可拆装、随法宝走），优先于丹田
    // 派生流派；两者皆无时与第 46 批逐字一致。
    const tagSchool = c.stanceSchool ? null : artifactTagSchoolOf(c.artifactId);
    const mySchool = c.stanceSchool ? c.stanceSchool : (tagSchool ?? playerSchoolOf(c));
    if (mySchool) {
      if (cb.schools.beats[mySchool] === foeSchool) {
        bonus += cb.schools.counterBonus;
        notes.push(`⚔️ 流派克制：你以${mySchool}派对${foeSchool}派，正克其短——判定 +${cb.schools.counterBonus}。`);
      } else if (cb.schools.beats[foeSchool] === mySchool) {
        bonus -= cb.schools.counteredPenalty;
        notes.push(`⚔️ 流派被克：${foeSchool}派正克你的${mySchool}派——判定 −${cb.schools.counteredPenalty}（换个站位流派可解，见斗法构筑）。`);
      }
      if (tagSchool) {
        const tagNames = (cb.artifactTags[c.artifactId] ?? []).map((t) => t.name).join("、");
        notes.push(`🏷️ 法宝词条定流派：${c.artifactName}自带词条「${tagNames}」——这一场你走${tagSchool}派路数（词条随法宝、不可拆装）。`);
      }
    }
  }
  // U-330 套装：集齐档位给固定加成、满档解锁组合技（胜时缴获放大）。
  for (const s of activeSetsOf(c)) {
    bonus += s.bonus;
    if (s.comboRewardPct > 0) {
      winStonesPct += s.comboRewardPct;
      notes.push(`🧩 套装组合技：${s.name}集齐 ${s.count} 件——「${s.comboName}」已解锁，获胜缴获灵石 +${s.comboRewardPct}%，套装判定 +${s.bonus}。`);
    } else {
      notes.push(`🧩 套装：${s.name}集齐 ${s.count} 件，判定 +${s.bonus}。`);
    }
  }
  // U-336 招式卡：境界解锁卡池中选定的当前招式。
  const card = c.activeCardId ? combatCardById(c.activeCardId) : undefined;
  if (card && c.realmIdx >= card.unlockRealmIdx) {
    bonus += card.bonus;
    winStonesPct += card.winStonesPct;
    dmgReducePct = Math.max(dmgReducePct, card.dmgReducePct);
    notes.push(`🃏 招式卡「${card.name}」：判定 +${card.bonus}${card.winStonesPct ? `、缴获灵石 +${card.winStonesPct}%` : ""}${card.dmgReducePct ? `、败北伤害 −${card.dmgReducePct}%` : ""}。`);
  }
  // U-338 经脉内功：运行中给增益；内伤未愈则反噬减判定。
  const injured = (c.innerInjuryUntil ?? 0) > c.totalMonths;
  if (injured) {
    bonus -= cb.meridianRisk.injuryPenalty;
    notes.push(`🩸 内伤未愈：经脉隐疾发作，判定 −${cb.meridianRisk.injuryPenalty}（余 ${Math.max(0, (c.innerInjuryUntil ?? 0) - c.totalMonths)} 个月痊愈，或服回春丹疗伤）。`);
  } else if (c.meridianId) {
    const m = meridianById(c.meridianId);
    if (m) { bonus += m.bonus; notes.push(`🧘 经脉运行「${m.name}」：内功周天运转，判定 +${m.bonus}。`); }
  }
  // U-335/U-337 道友助战预约：下一场斗法生效、战后消耗。
  if (c.pendingAssist) {
    assistUsed = true;
    bonus += c.pendingAssist.bonus + (c.pendingAssist.comboBonus ?? 0);
    notes.push(`🤝 道友助战：${c.pendingAssist.name}依约出手，判定 +${c.pendingAssist.bonus}。`);
    if (c.pendingAssist.comboName && c.pendingAssist.comboSkillName) {
      comboStones = c.pendingAssist.comboStones ?? 0;
      notes.push(`✨ 组合技「${c.pendingAssist.comboSkillName}」（${c.pendingAssist.comboName}）：判定另 +${c.pendingAssist.comboBonus ?? 0}，获胜再夺灵石 +${comboStones}。`);
    }
  }
  // 第 47 批 U-345 双流派技能组合：选定的剑/道两系技能依次
  // 触发、加成汇总入判定；两系兼备另得组合协同。
  const dualIds = Array.isArray(c.dualSkillIds) ? c.dualSkillIds : [];
  if (dualIds.length > 0) {
    let dualBonus = 0;
    let hasJian = false;
    let hasDao = false;
    const names: string[] = [];
    for (const id of dualIds) {
      const s = dualSkillById(id);
      if (!s) continue;
      dualBonus += s.bonus;
      names.push(s.name);
      if (s.school === "剑") hasJian = true; else hasDao = true;
    }
    if (dualBonus > 0) {
      bonus += dualBonus;
      let synergy = 0;
      if (hasJian && hasDao) { synergy = cb.dualSkills.synergyBonus; bonus += synergy; }
      notes.push(`🎼 双流派配招：${names.join(" → ")}依次触发，判定 +${dualBonus}${synergy ? `；剑道兼备、组合协同另 +${synergy}` : ""}。`);
    }
  }
  // 第 47 批 U-346 六属性配点：四面效果分开记账（见
  // sixAttrEffectsOf）——无配点时各面为 0、逐字不变。
  const six = sixAttrEffectsOf(c);
  if (six.bonus > 0 || six.dmgReducePct > 0 || six.winStonesPct > 0 || six.winCultPct > 0) {
    bonus += six.bonus;
    winStonesPct += six.winStonesPct;
    winCultPct += six.winCultPct;
    dmgReducePct = Math.max(dmgReducePct, six.dmgReducePct);
    const allocText = cb.sixAttrs.attrs.map((a) => `${a.name}${Math.max(0, c.sixAlloc?.[a.id] ?? 0)}`).join(" ");
    notes.push(`🧮 六属性配点（${allocText}）：判定 +${six.bonus}${six.dmgReducePct ? `、败北减伤 ${six.dmgReducePct}%` : ""}${six.winStonesPct ? `、缴获灵石 +${six.winStonesPct}%` : ""}${six.winCultPct ? `、获胜修为 +${six.winCultPct}%` : ""}。`);
  }
  // 第 47 批 U-348 流派即卡组：开战自牌组抽 drawCount 张主
  // 卡（只读快照种子：世号 + 累计月份 + 敌手，不取 rngSeq）
  // 依次结算；辅助派给固定一面效果（占比 4/10 ≤ 半数）。
  if (deckMain) {
    const drawRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `deck-draw:${enemy.id}`, c.totalMonths));
    const pool = [...deckMain.cards];
    const drawn: { name: string; bonus: number }[] = [];
    for (let i = 0; i < Math.min(cb.decks.drawCount, pool.length); i++) {
      const idx = drawRng.int(0, pool.length - 1);
      const picked = pool.splice(idx, 1)[0];
      if (picked) drawn.push(picked);
    }
    const drawBonus = drawn.reduce((sum, cd) => sum + cd.bonus, 0);
    bonus += drawBonus;
    let auxText = "";
    const aux = c.deckAux ? deckAuxById(c.deckAux) : undefined;
    if (aux) {
      if (aux.kind === "bonus") { bonus += aux.value; auxText = `，辅助派「${aux.name}」判定 +${aux.value}`; }
      else if (aux.kind === "reduce") { dmgReducePct = Math.max(dmgReducePct, aux.value); auxText = `，辅助派「${aux.name}」败北减伤 ${aux.value}%`; }
      else if (aux.kind === "stones") { winStonesPct += aux.value; auxText = `，辅助派「${aux.name}」缴获灵石 +${aux.value}%`; }
      else if (aux.kind === "cult") { winCultPct += aux.value; auxText = `，辅助派「${aux.name}」获胜修为 +${aux.value}%`; }
    }
    notes.push(`🂡 流派卡组「${deckMain.name}」：开战抽牌 ${drawn.map((cd) => `${cd.name}(+${cd.bonus})`).join("、")}，合计判定 +${drawBonus}${auxText}。`);
  }
  // 第 47 批 U-350 法宝/符文/神通搭配：法宝取当前持有件，
  // 符文/神通取出战搭配；三者命中联动表另得联动加成。
  if (c.loadoutRuneId || c.loadoutShenId) {
    const rune = c.loadoutRuneId ? runeById(c.loadoutRuneId) : undefined;
    const shen = c.loadoutShenId ? shentongById(c.loadoutShenId) : undefined;
    let loadBonus = 0;
    const parts: string[] = [];
    if (rune) { loadBonus += rune.bonus; winStonesPct += rune.winStonesPct; parts.push(`符文「${rune.name}」+${rune.bonus}`); }
    if (shen) { loadBonus += shen.bonus; winStonesPct += shen.winStonesPct; parts.push(`神通「${shen.name}」+${shen.bonus}`); }
    const link = loadoutLinkOf(c.artifactId, c.loadoutRuneId ?? "", c.loadoutShenId ?? "");
    if (link) { loadBonus += link.bonus; winStonesPct += link.winStonesPct; parts.push(`联动「${link.name}」+${link.bonus}`); }
    if (loadBonus > 0) {
      bonus += loadBonus;
      notes.push(`🧰 出战搭配（${c.artifactName || "无法宝"} + ${parts.join(" + ")}）：判定 +${loadBonus}${link ? `——${link.desc}` : ""}。`);
    }
  }
  // 第 47 批 U-351 器灵/器魂：养成只认所绑法宝（换法宝不
  // 继承）；器魂按级给固定修正，器灵按概率（只读快照种
  // 子、封顶配置）一场触发一次额外效果。
  if (c.artifactId && c.spiritArtifactId === c.artifactId) {
    const soulLevel = Math.max(0, c.artifactSoulLevel ?? 0);
    if (soulLevel > 0) {
      const soulBonus = soulLevel * cb.spirit.soulPerLevel;
      bonus += soulBonus;
      notes.push(`🔨 器魂淬炼：${c.artifactName}器魂 ${soulLevel} 级，判定 +${soulBonus}。`);
    }
    if (c.artifactSpirit) {
      const spiritRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `artifact-spirit:${enemy.id}`, c.totalMonths));
      if (spiritRng.chance(cb.spirit.triggerChancePct / 100)) {
        bonus += cb.spirit.triggerBonus;
        notes.push(`👻 器灵显形：${c.artifactName}的器灵在战中自行出手了一次——判定 +${cb.spirit.triggerBonus}（每场至多一次）。`);
      }
    }
  }
  // 第 48 批 U-354 连锁词条：词条池里集齐连锁表的组合时，
  // 产生超出单件之和的组合效果（与 U-330 固定套装分开记账）。
  for (const ch of activeChainsOf(c)) {
    bonus += ch.bonus;
    notes.push(`⛓️ 连锁词条「${ch.name}」（${ch.needsText}）：词条彼此触发，判定 +${ch.bonus}。`);
  }
  // 第 48 批 U-356 词条拼装：载体 + 核心 + 修正三槽齐备成
  // 型，部件加成与命中协同一并入判定。
  const asm = assemblyBonusOf(c);
  if (asm.bonus > 0) {
    bonus += asm.bonus;
    notes.push(`🧩 词条拼装（${asm.text}）：判定 +${asm.bonus}${asm.synergyName ? `——三槽相合，拼装协同「${asm.synergyName}」生效` : ""}。`);
  }
  // 第 48 批 U-357 以命换能：蓄势后本场夺得敌方一项能力
  // （判定 + 配置值、败北减伤），寿元代价在 resolveFight
  // 战后按敌手档位扣除、明示不可赎回。
  if (c.lifeTradeArmed) {
    bonus += cb.fate.lifeTrade.bonus;
    dmgReducePct = Math.max(dmgReducePct, cb.fate.lifeTrade.dmgReducePct);
    notes.push(`🔥 以命换能：你已立誓以 ${lifeTradeCostOf(enemy.tier)} 年寿元换${enemy.name}的一项能力（${cb.fate.lifeTrade.abilityName}）——本场判定 +${cb.fate.lifeTrade.bonus}、败北减伤 ${cb.fate.lifeTrade.dmgReducePct}%，战后寿元照扣、不可赎回。`);
  }
  // 第 48 批 U-368 反噬状态：入魔助战、被追杀寻隙。
  const bkKind = backlashKindOf(c);
  if (bkKind === "demon") {
    bonus += cb.fate.backlash.demonBonus;
    notes.push(`🩸 入魔状态：魔气助战，判定 +${cb.fate.backlash.demonBonus}（反噬未解，余 ${Math.max(0, (c.backlashUntil ?? 0) - c.totalMonths)} 个月）。`);
  } else if (bkKind === "hunted") {
    bonus -= cb.fate.backlash.huntedPenalty;
    notes.push(`🩸 被追杀状态：追杀者暗中寻隙，判定 −${cb.fate.backlash.huntedPenalty}（反噬未解，余 ${Math.max(0, (c.backlashUntil ?? 0) - c.totalMonths)} 个月）。`);
  }
  // 第 48 批 U-362 威慑余威：被你威慑退让过的敌手，余威
  // 期内再战先怯三分。
  if ((c.parleyMarks?.[enemy.id] ?? 0) > c.totalMonths) {
    bonus += cb.fate.parley.intimidateBonus;
    notes.push(`🐯 威慑余威：${enemy.name}还记得你那日的威势，先怯三分——判定 +${cb.fate.parley.intimidateBonus}。`);
  }
  // 第 49 批 U-369 假死残存：神躯/神识残存之身未复元，斗
  // 法判定受罚（恢复条件 = 残存期满自解，见 feignedUntil）。
  if (feignedActive(c)) {
    bonus -= cb.fate.finale.pyrrhic.combatPenalty;
    notes.push(`🎭 假死残存：你以残存之身行走，气血神识未复——判定 −${cb.fate.finale.pyrrhic.combatPenalty}（残存余 ${Math.max(0, (c.feignedUntil ?? 0) - c.totalMonths)} 个月自解）。`);
  }
  // 第 49 批 U-373 本命法宝特效（先手/真伤/护盾三面在此入
  // 判定明细；吸血/反弹两面在 resolveFight 的胜/败落账处
  // 兑现，每场各至多一次——本函数每场只调一次、落账各一
  // 处）。特效量按法宝等级（器魂等级）查表。
  const nfx = natalFxOf(c);
  if (nfx) {
    if (nfx.kind === "first") {
      bonus += nfx.amount;
      notes.push(`⚡ 本命特效·先手（${c.artifactName} ${nfx.level} 级）：开局先攻一次——判定 +${nfx.amount}。`);
    } else if (nfx.kind === "true") {
      bonus += nfx.amount;
      notes.push(`🗡️ 本命特效·真伤（${c.artifactName} ${nfx.level} 级）：攻击无视防御——判定 +${nfx.amount}。`);
    } else if (nfx.kind === "shield") {
      dmgReducePct = Math.max(dmgReducePct, nfx.amount);
      notes.push(`🛡️ 本命特效·护盾（${c.artifactName} ${nfx.level} 级）：护盾减伤 ${nfx.amount}%（与其它减伤取高、不叠乘）。`);
    } else if (nfx.kind === "steal") {
      notes.push(`🩸 本命特效·吸血（${c.artifactName} ${nfx.level} 级）：获胜时吸血回气血 ${nfx.amount} 点（每场至多一次）。`);
    } else {
      notes.push(`🪞 本命特效·反弹（${c.artifactName} ${nfx.level} 级）：败北时反弹伤害 ${nfx.amount} 点、自身少受同量（每场至多一次）。`);
    }
  }
  // 第 65 批 U-361：妖兽种族的斗法修正——种族是『以妖兽
  // 之身走完一条修行路』，其斗法修正整世有效、与流派克
  // 制等各路分开记账；人族（raceId 缺省）不进此支。
  const race = c.raceId ? raceById(c.raceId) : undefined;
  if (race) {
    bonus += race.fightBonus;
    notes.push(`🐾 妖兽之身·${race.name}：种族斗法修正 ${race.fightBonus >= 0 ? "+" : ""}${race.fightBonus}（U-361 妖兽开局：修正随种族走、整世有效）。`);
  }
  // 第 65 批 U-371：异世界规则修正——入界期内（累计月份
  // 未到期）斗法按当界规则表修正：武道界只认体修、鬼蜮
  // 界神识为王、蛮荒界外物不灵；逐场在判定明细明示、与
  // 各种族/构筑加成分开记账；不在异界时不进此支。
  if (c.worldRuleId && (c.worldRuleUntil ?? 0) > c.totalMonths) {
    const w = worldRuleById(c.worldRuleId);
    if (w) {
      let delta = w.flatPenalty;
      if (w.id === "martial") {
        const school = playerSchoolOf(c);
        delta += school === "体" ? w.bodyBonus : w.otherPenalty;
        notes.push(`🌐 异世界规则·${w.name}：此界只认体修战力——你${school === "体" ? "正走体修一路，如鱼得水" : "并非体修一路，招式被界规压去锋芒"}，判定 ${delta >= 0 ? "+" : ""}${delta}（U-371）。`);
      } else if (w.id === "ghost") {
        delta += Math.floor(c.sense / Math.max(1, w.sensePerBonus)) + w.senseBasePenalty;
        notes.push(`🌐 异世界规则·${w.name}：神识为王——按你的神识 ${c.sense} 折算，判定 ${delta >= 0 ? "+" : ""}${delta}（U-371）。`);
      } else {
        delta += playerSchoolOf(c) === "体" ? w.bodyBonus : 0;
        notes.push(`🌐 异世界规则·${w.name}：灵气稀薄、外物不灵，判定 ${delta >= 0 ? "+" : ""}${delta}${playerSchoolOf(c) === "体" ? "（体魄扎实、吃亏最少）" : ""}（U-371）。`);
      }
      bonus += delta;
    }
  }
  // 第 66 批 U-497：双轨本境进度加成——体魄线与神魂线
  // 的本境进度按满档折算汇入判定（与种族/界规等各路分
  // 开记账）；未选轨道或进度为 0 时不进此支、逐字不变。
  if (c.trackMode) {
    const T = DEEP_PATHS.dualTrack;
    const trackBonus = Math.floor((c.trackBody ?? 0) / T.progressCap * T.bonusPerFull)
      + Math.floor((c.trackSoul ?? 0) / T.progressCap * T.bonusPerFull);
    if (trackBonus > 0) {
      bonus += trackBonus;
      notes.push(`🥋 双轨侧重（U-497）：本境体魄进度 ${c.trackBody ?? 0}、神魂进度 ${c.trackSoul ?? 0}——修法侧重折判定 +${trackBonus}（境界仍是九境一套，双轨只是修法）。`);
    }
  }
  // 第 68 批 U-028：天道规则修饰器的斗法修正——本世有
  // 修饰器且其斗法分量非 0 时汇入判定（与种族/界规/双
  // 轨各路分开记账）；无修饰器时不进此支、逐字不变。
  const tiandao = tiandaoModifierOf(c);
  if (tiandao && tiandao.fightBonus !== 0) {
    bonus += tiandao.fightBonus;
    notes.push(`🌌 天道规则·${tiandao.name}：本世天道规则如此——斗法判定 ${tiandao.fightBonus >= 0 ? "+" : ""}${tiandao.fightBonus}（U-028）。`);
  }
  return { bonus, winStonesPct, dmgReducePct, comboStones, winCultPct, note: notes.join(""), assistUsed };
}

// ---------- 第 67 批 回合制斗法引擎（U-329/U-341/U-616） ----------
// Q39 全面替换：斗法不再是一次掷骰定胜负，而是回合制——
// 每回合双方各出一手五行灵气（金木水火土相生相克，turn-
// combat.json），按克制关系修正本回合判定后做 Q34 斗法
// d20 对抗（回合内对抗继承单次口径：同一骰面范围、同一
// 等概率难度换算、同一归一化胜势差），回合胜负累计伤害
// 打空对方「势池」或先赢满 roundsToWin 回合定胜负。回合
// 骰全部走只读快照种子（存档 id + 世号 + 敌手 + 累计月份
// + 日志序号作盐），不取 rngSeq、零挤动；每回合耗灵力
// mpCostPerRound（战后按实际回合数扣、扣到 0 为止），寿
// 元代价由斗法既有耗时（fight 键 1 月）承担、不另扣。
// U-341 战术：开战前选定的战术（fightTacticId）定每回
// 合的出招五行模式与固定加成；「半实时暂停调战术」落为
// 段间暂停点（adjust.afterRounds）自动调整——落后或吃
// 了克制亏时改走克制敌方惯用五行的路数（次数封顶、调
// 整后一回合带冷却罚），逐回合在战报里留痕（本游戏斗
// 法嵌在事件/月结等单次动作内结算、没有跨请求的实时战
// 局，此为本团的半实时适配口径，见 DATA-PLAN 第 67 批）。
// U-333 翻盘在回合制下兑现为「翻盘回合」：败局已定、本
// 命法宝尚有充能时追加一回合决胜，胜则翻盘（每场至多
// 一次、充能照扣）。

export interface TurnRoundRecord {
  round: number;
  playerElement: string; enemyElement: string;
  relation: string; relationText: string; modifier: number;
  dice: number; total: number; dc: number; win: boolean;
  damage: number; playerPool: number; enemyPool: number;
  note: string;
}

export interface TurnBattleRecord {
  enemyId: string; enemyName: string;
  tacticId: string; tacticName: string;
  success: boolean; playerWins: number; enemyWins: number;
  turnaroundUsed: boolean;
  playerPoolLeft: number; enemyPoolLeft: number;
  mpSpent: number; summary: string;
  rounds: TurnRoundRecord[];
}

export interface TurnBattleResult {
  success: boolean; scaledMargin: number; turnaroundUsed: boolean;
  record: TurnBattleRecord;
  roll: { dice: number; bonus: number; total: number; dc: number; success: boolean; detail: CheckDetail; scaledMargin: number };
}

const TURN_REL_TEXT: Record<string, string> = {
  counter: "克制", countered: "被克", feed: "得生", drained: "泄气", same: "同行",
};

/** U-341：本世当前战术（缺省 = 五行轮转）。 */
export function fightTacticOf(c: Character): TurnTacticDef {
  return (c.fightTacticId ? turnTacticById(c.fightTacticId) : undefined) ?? turnTacticById("cycle") ?? TURN_COMBAT.tactics[0]!;
}

/** 本命灵根五行（灵根 id → 五行，查 turn-combat.json 对照表）。 */
export function rootElementOf(c: Character): string {
  return TURN_COMBAT.rootElements[c.rootId] ?? "土";
}

/** 御兽战术的协同等级：契约兽/御兽/随行灵物取最高一档。 */
function turnBeastLevelOf(state: GameState): number {
  return Math.max(state.contractBeast?.level ?? 0, tameLevelOf(state), state.spiritCompanion?.level ?? 0);
}

/** 战术在本场的固定加成与基础出手五行（御宝无法宝、御兽
 * 无兽时回落本命灵根且无加成——口径在配置 desc 里明示）。 */
export function turnTacticProfile(state: GameState, c: Character, tacticOverride?: TurnTacticDef): { tactic: TurnTacticDef; flatBonus: number; baseElement: string; beastLevel: number } {
  const tactic = tacticOverride ?? fightTacticOf(c);
  const rootEl = rootElementOf(c);
  const beastLevel = turnBeastLevelOf(state);
  if (tactic.elementMode === "root") return { tactic, flatBonus: tactic.flatBonus, baseElement: rootEl, beastLevel };
  if (tactic.elementMode === "fixed") {
    if (tactic.id === "beast") {
      if (beastLevel <= 0) return { tactic, flatBonus: 0, baseElement: rootEl, beastLevel };
      return { tactic, flatBonus: Math.min(TURN_COMBAT.beastBonus.cap, beastLevel * TURN_COMBAT.beastBonus.perLevel), baseElement: tactic.fixedElement ?? rootEl, beastLevel };
    }
    return { tactic, flatBonus: tactic.flatBonus, baseElement: tactic.fixedElement ?? rootEl, beastLevel };
  }
  if (tactic.elementMode === "artifact") {
    const school = c.stanceSchool ?? artifactTagSchoolOf(c.artifactId) ?? playerSchoolOf(c);
    const el = school ? TURN_COMBAT.enemy.schoolElements[school] : undefined;
    if (!c.artifactId || !el) return { tactic, flatBonus: 0, baseElement: rootEl, beastLevel };
    return { tactic, flatBonus: tactic.flatBonus, baseElement: el, beastLevel };
  }
  // rotate：基础五行 = 本命灵根（轮转自此按相生序走）。
  return { tactic, flatBonus: tactic.flatBonus, baseElement: rootEl, beastLevel };
}

export function resolveTurnBattle(state: GameState, c: Character, enemy: EnemyDef, args: { dc: number; bonusSum: number; modifiers?: CheckModifier[] }): TurnBattleResult {
  const T = TURN_COMBAT;
  const modifiers = args.modifiers ?? [];
  assertModifierChain(modifiers);
  const profile = turnTacticProfile(state, c);
  const tactic = profile.tactic;
  // 与 rollCheck 同源的判定框：战力计入骰面（absorbed）、
  // 承世玉进基准修正；基准修正含本场全部既有加成
  // （bonusSum）+ 战术固定加成 + 本回合五行修正。
  const attr = COMBAT_CHECK.attr;
  const attrValue = attrOf(c, attr);
  const jadeBonus = effectiveJadeLayers(c) * CHECK_CONFIG.extraPointsPerLevel.jadeLayer;
  const range = diceRangeFor("combat", {
    attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx, sectRankIdx: sectDiceIdxById(c.sectRankId), bond: 0, craftLevel: 0,
  });
  const attrLabel = ATTR_NAME[attr] ?? attr;
  // modifier 的 before 段在第一回合的真实 ctx 上跑一次并
  // 留痕（rollCheck 同式 snapshot），dc/修正增量套到每一
  // 回合（备战加固等难度修正本就该全场一致）；after 段
  // 在战后于决胜回合 ctx 上同序跑，只动其明细与胜势差。
  const trace: ModifierTraceEntry[] = [];
  let modDcDelta = 0;
  let modBonusDelta = 0;
  let modifiersPrimed = false;
  const primeModifiers = (dc0: number, bonus0: number) => {
    const ctx: CheckModifierContext = { dc: dc0, bonus: bonus0, dice: null, total: null, success: null };
    for (const m of modifiers) {
      const before = { dc: ctx.dc, bonus: ctx.bonus };
      runModifiersBefore([m], ctx);
      trace.push({
        name: m.name, label: m.label ?? m.name, phase: "before",
        dcBefore: before.dc, dcAfter: ctx.dc, dcDelta: ctx.dc - before.dc,
        bonusBefore: before.bonus, bonusAfter: ctx.bonus, bonusDelta: ctx.bonus - before.bonus,
      });
    }
    modDcDelta = ctx.dc - dc0;
    modBonusDelta = ctx.bonus - bonus0;
    modifiersPrimed = true;
  };
  // 敌方出手五行：按其流派五行偏置掷定（快照种子）。
  const foeSchool = enemySchoolOf(enemy.id);
  const foeElement = T.enemy.schoolElements[foeSchool] ?? "水";
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `turns:${enemy.id}:${c.totalMonths}`, state.logSeq));
  const foeElementFor = (): string => {
    if (rng.chance(T.enemy.biasPct / 100)) return foeElement;
    const others = T.elements.map((e) => e.name).filter((n) => n !== foeElement);
    return others[rng.int(0, others.length - 1)] ?? foeElement;
  };
  // 我方出手五行：rotate 按相生序自本命灵根轮转；其余战
  // 术定基础五行；调战术生效后改走「克敌方惯用五行」。
  const genOrder: string[] = [];
  {
    let cur = profile.baseElement;
    for (let i = 0; i < T.elements.length; i++) { genOrder.push(cur); cur = turnElementByName(cur)?.generates ?? cur; }
  }
  const elementFor = (roundIdx: number, counterPick: boolean, foeHistory: string[]): string => {
    if (counterPick) {
      const counts = new Map<string, number>();
      for (const n of foeHistory) counts.set(n, (counts.get(n) ?? 0) + 1);
      let modal = foeHistory[foeHistory.length - 1] ?? foeElement;
      let best = -1;
      for (const [n, cnt] of counts) if (cnt > best) { best = cnt; modal = n; }
      return T.elements.find((e) => e.beats === modal)?.name ?? profile.baseElement;
    }
    if (tactic.elementMode === "rotate") return genOrder[roundIdx % genOrder.length] ?? profile.baseElement;
    return profile.baseElement;
  };
  let playerPool = T.rounds.poolBase + c.realmIdx * T.rounds.poolPerRealm;
  let enemyPool = T.rounds.poolBase + enemy.tier * T.rounds.poolPerEnemyTier;
  const playerPoolMax = playerPool;
  const enemyPoolMax = enemyPool;
  let playerWins = 0;
  let enemyWins = 0;
  let adjustsUsed = 0;
  let counterPick = false;
  let cooldownPending = false;
  const foeHistory: string[] = [];
  const rounds: TurnRoundRecord[] = [];
  const margins: number[] = [];
  // 决胜回合的明细入参（战后统一 buildCheckDetail：after
  // 段 modifier 先在其 ctx 上跑完再建明细，与 rollCheck
  // 的「success 先定、after 只动 dc/修正与胜势差」同序）。
  type LastFrame = {
    expression: string; groups: DiceEvalResult["groups"]; bonusParts: { label: string; value: number }[];
    baseDc: number; dc: number; total: number; dice: number; bonus: number; win: boolean; margin: number;
  };
  const frameBox: { frame: LastFrame | null } = { frame: null };
  const playRound = (roundNo: number, isTurnaround: boolean): TurnRoundRecord => {
    const myEl = elementFor(roundNo - 1, counterPick, foeHistory);
    const foeEl = foeElementFor();
    foeHistory.push(foeEl);
    const rel = turnRelationOf(myEl, foeEl);
    const elementMod = turnRelationModifier(rel);
    const cooldown = cooldownPending ? -T.adjust.cooldownPenalty : 0;
    cooldownPending = false;
    const bonusBaseline = attrValue + jadeBonus + args.bonusSum + profile.flatBonus + elementMod + cooldown;
    const bonusPre = bonusBaseline - (range.absorbed ? attrValue : 0);
    const dcPre = rescaleDc(args.dc, bonusBaseline, bonusPre, range.lo, range.hi);
    if (!modifiersPrimed) primeModifiers(dcPre, bonusPre);
    const bonus = bonusPre + modBonusDelta;
    const dcScaled = dcPre + modDcDelta;
    const result = evaluateDiceExpression(rng, checkExpressionFor("normal", range), { 修正: bonus });
    const firstGroup = result.groups[0];
    const dice = (firstGroup?.keptRolls ?? firstGroup?.rolls ?? [0])[0] ?? 0;
    const total = result.total;
    const win = isCheckSuccess(total, dcScaled);
    const roundMargin = scaleMargin(total - dcScaled, range.lo, range.hi);
    const dmg = T.rounds.dmgBase + Math.floor(Math.abs(roundMargin) / Math.max(1, T.rounds.dmgPerMargin));
    if (win) { enemyPool -= dmg; playerWins += 1; } else { playerPool -= dmg; enemyWins += 1; }
    margins.push(roundMargin);
    const noteParts: string[] = [];
    if (isTurnaround) noteParts.push("🌀 本命法宝翻盘回合：充能倾泻、再决一回合");
    if (cooldown !== 0) noteParts.push(`调战术冷却：新招式未纯，判定 ${cooldown}`);
    const rec: TurnRoundRecord = {
      round: roundNo, playerElement: myEl, enemyElement: foeEl,
      relation: rel, relationText: TURN_REL_TEXT[rel] ?? "同行", modifier: elementMod,
      dice, total, dc: dcScaled, win, damage: dmg,
      playerPool: Math.max(0, playerPool), enemyPool: Math.max(0, enemyPool),
      note: noteParts.join("；"),
    };
    rounds.push(rec);
    const parts: { label: string; value: number }[] = [{ label: range.absorbed ? `${attrLabel}（计入骰面 ${range.lo}~${range.hi}）` : attrLabel, value: range.absorbed ? 0 : attrValue }];
    if (jadeBonus !== 0) parts.push({ label: "承世玉", value: jadeBonus });
    if (args.bonusSum !== 0) parts.push({ label: "额外加成", value: args.bonusSum });
    if (profile.flatBonus !== 0) parts.push({ label: `战术·${tactic.name}`, value: profile.flatBonus });
    if (elementMod !== 0) parts.push({ label: `五行${TURN_REL_TEXT[rel] ?? ""}（${myEl}对${foeEl}）`, value: elementMod });
    if (cooldown !== 0) parts.push({ label: "调战术冷却", value: cooldown });
    for (const t of trace) if (t.phase === "before" && t.bonusDelta !== 0) parts.push({ label: t.label, value: t.bonusDelta });
    frameBox.frame = {
      expression: result.text, groups: result.groups, bonusParts: parts,
      baseDc: dcPre, dc: dcScaled, total, dice, bonus, win, margin: roundMargin,
    };
    return rec;
  };
  let success: boolean | null = null;
  for (let r = 1; r <= T.rounds.maxRounds; r++) {
    // 段间暂停调战术（U-341）：暂停点回合已打完、战局未
    // 定、战术允许调整且次数未尽时——落后或上一回合吃了
    // 克制亏才调整（顺风不折腾），改走克敌方惯用五行，
    // 下一回合带冷却罚；调整记在刚打完的回合战报上。
    if (T.adjust.afterRounds.includes(r - 1) && adjustsUsed < T.adjust.maxCount && tactic.adjust && !counterPick) {
      const last = rounds[rounds.length - 1];
      const behind = playerWins < enemyWins || (last ? (last.relation === "countered" || last.relation === "drained") : false);
      if (behind && last) {
        counterPick = true;
        adjustsUsed += 1;
        cooldownPending = true;
        last.note = `${last.note ? `${last.note}；` : ""}⏸ 暂停调战术（第 ${adjustsUsed} 次）：改走克制敌方惯用五行的路数，下一回合招式未纯（判定 −${T.adjust.cooldownPenalty}）`;
      }
    }
    playRound(r, false);
    if (playerWins >= T.rounds.roundsToWin || enemyPool <= 0) { success = true; break; }
    if (enemyWins >= T.rounds.roundsToWin || playerPool <= 0) { success = false; break; }
    if (r === T.rounds.maxRounds) success = playerWins > enemyWins;
  }
  if (success === null) success = playerWins > enemyWins;
  // U-333 翻盘：败局已定、本命法宝尚有充能且已认主可用
  // 时，耗 1 点充能追加一回合决胜——胜则翻盘（每场至多
  // 一次）；门槛与单次口径相同（activeArtifactFx + 充能）。
  let turnaroundUsed = false;
  if (!success && activeArtifactFx(state, c) && (c.artifactCharge ?? 0) > 0) {
    c.artifactCharge -= 1;
    turnaroundUsed = true;
    counterPick = true;
    const rec = playRound(rounds.length + 1, true);
    if (rec.win) {
      success = true;
      // 翻盘胜的胜势按翻盘回合本身折算并钳在小幅区间：
      // 掰回败局而已，不是大胜。
      const taMargin = scaleMargin(rec.total - rec.dc, range.lo, range.hi);
      margins[margins.length - 1] = Math.max(4, Math.min(20, taMargin));
    }
  }
  // after 段 modifier 在决胜回合 ctx 上跑（rollCheck 同
  // 序）；其 dc/修正变动只影响决胜回合明细与该回合胜势差。
  if (frameBox.frame && modifiers.length > 0) {
    const lf = frameBox.frame;
    const ctx: CheckModifierContext = { dc: lf.dc, bonus: lf.bonus, dice: lf.dice, total: lf.total, success };
    for (const m of modifiers) {
      const before = { dc: ctx.dc, bonus: ctx.bonus };
      runModifiersAfter([m], ctx);
      if (ctx.dc !== before.dc || ctx.bonus !== before.bonus) {
        trace.push({
          name: m.name, label: m.label ?? m.name, phase: "after",
          dcBefore: before.dc, dcAfter: ctx.dc, dcDelta: ctx.dc - before.dc,
          bonusBefore: before.bonus, bonusAfter: ctx.bonus, bonusDelta: ctx.bonus - before.bonus,
        });
      }
    }
    if (ctx.dc !== lf.dc) {
      lf.dc = ctx.dc;
      lf.margin = scaleMargin(lf.total - ctx.dc, range.lo, range.hi);
      margins[margins.length - 1] = lf.margin;
      const lastRec = rounds[rounds.length - 1];
      if (lastRec) lastRec.dc = ctx.dc;
    }
  }
  const played = rounds.length;
  const meanMargin = played > 0 ? Math.round(margins.reduce((a, b) => a + b, 0) / played) : 0;
  const winDiff = playerWins - enemyWins;
  const scaledMargin = success ? Math.max(meanMargin, winDiff * 4) : Math.min(meanMargin, winDiff * 4);
  const mpSpent = Math.min(c.mp, played * T.rounds.mpCostPerRound);
  if (mpSpent > 0) c.mp -= mpSpent;
  const endText = enemyPool <= 0 ? "势池打空、敌手溃败" : playerPool <= 0 ? "势池见底、力竭败退" : `回合胜场 ${playerWins} 比 ${enemyWins}`;
  const summary = `回合制斗法（${tactic.name}）：与${enemy.name}鏖战 ${played} 回合，${endText}${turnaroundUsed && success ? "——败局已定之际本命法宝翻盘回合定胜负" : ""}；我方势池余 ${Math.max(0, playerPool)}/${playerPoolMax}、敌方余 ${Math.max(0, enemyPool)}/${enemyPoolMax}，耗灵力 ${mpSpent}。`;
  const record: TurnBattleRecord = {
    enemyId: enemy.id, enemyName: enemy.name,
    tacticId: tactic.id, tacticName: tactic.name,
    success, playerWins, enemyWins, turnaroundUsed,
    playerPoolLeft: Math.max(0, playerPool), enemyPoolLeft: Math.max(0, enemyPool),
    mpSpent, summary, rounds,
  };
  c.lastBattle = record;
  // lastFrame 恒有值（主循环至少打一回合）；兜底形状只为
  // 类型完备，值与「一回合未掷」语义一致、不会被走到。
  const frame = frameBox.frame ?? { expression: checkExpressionFor("normal", range), groups: [{ count: 1, sides: range.base, rolls: [0], subtotal: 0, rangeLo: range.lo, rangeHi: range.hi }], bonusParts: [{ label: attrLabel, value: 0 }], baseDc: args.dc, dc: args.dc, total: 0, dice: 0, bonus: 0, win: false, margin: scaledMargin };
  const detail = buildCheckDetail({
    expression: frame.expression, groups: frame.groups,
    attrLabel, bonusParts: frame.bonusParts,
    baseDc: frame.baseDc, dc: frame.dc, success: frame.win, modifierTrace: trace,
    system: "combat", scaledMargin: frame.margin,
  });
  return {
    success, scaledMargin, turnaroundUsed, record,
    roll: { dice: frame.dice, bonus: frame.bonus, total: frame.total, dc: frame.dc, success, detail, scaledMargin },
  };
}

// ---------- Q15 斗法结算（fight 动作与 U-381 路线战斗/精英节点共用） ----------
// 自 actions-world 的 fight 动作原样抽出：难度按敌手境界定（combatDc），
// 胜负奖励/伤势按归一化胜势差浮动结算，耗时一年。调用方负责各自的守
// 卫（地点校验、待决事件、路线状态）与周衰减键刷新。第 67 批 U-616
// 起，胜负本体由回合制引擎（resolveTurnBattle）给出：每回合五行出
// 招 + 克制修正 + Q34 斗法 d20 对抗（回合内继承单次口径），累计回
// 合胜场/势池定胜负；本函数只做胜负两支的落账（奖励/伤势/死亡与全
// 部既有钩子），数值结构与迁移前一致。
export function resolveFight(state: GameState, c: Character, enemy: EnemyDef, depth?: { tierName: string; combatDcBonus: number; rewardMult: number }, opts?: { nonLethal?: boolean; checkModifiers?: CheckModifier[]; satchel?: { bonus: number; heals: number; usedHeals: number } }): void {
  // U-563：斗法难度公式在检定配置表（COMBAT_CHECK / combatDcFor，
  // data.ts 的 combatDc 转发至此），数值逐字不变。
  // U-418：纵深探索的路线战斗/精英节点由调用方（chooseRouteNode）
  // 传入当前纵深档——敌手难度在既有 combatDc 之上加配置上浮、
  // 获胜缴获按配置倍率放大；不传（斗法动作、秘境 Boss、渡劫等
  // 其余调用方）时与 U-418 之前逐字一致。
  // U-366：结仇名册内的敌手含恨而战——难度按配置上浮（结仇的
  // 代价在此兑现）；无结仇记录时不进此支、逐字不变。
  // 第 29 批 U-144：被牢房关押的结仇敌手无法含恨寻仇——结
  // 仇难度加成对关押中的敌手失效（feuds 本身不动，放出/轮
  // 回后照旧）。
  // 第 49 批 U-369：假死残存期内对外已「死」——仇敌停止追
  // 杀、因果暂结，结仇含恨加成在此期间失效（feuds 本身不动，
  // 残存期满自解后照旧）。
  const feud = Array.isArray(c.feuds) && c.feuds.includes(enemy.id) && !(c.groundsPrisoners ?? []).includes(enemy.id) && !feignedActive(c);
  const dc = combatDc(enemy) + (depth?.combatDcBonus ?? 0) + (feud ? COMBAT_ARTS.posture.feudDcBonus : 0);
  // 第 29 批 U-142：六人小队战力同走判定加成通道、与主角战
  // 力分开计（封顶见配置）；无可出战弟子时为 0、逐字不变。
  const squadBonus = squadCombatBonusOf(c);
  const squadNames = squadBonus > 0 ? activeSquadOf(c).map((d) => d.name) : [];
  const feudNote = feud ? `结仇之敌含恨而战：难度 +${COMBAT_ARTS.posture.feudDcBonus}。` : "";
  const depthDcNote = depth && depth.combatDcBonus > 0 ? `纵深${depth.tierName}：敌手难度 +${depth.combatDcBonus}。` : "";
  // Q34：斗法系统骰面 d20（上下限随战力现算）；胜势差用归一化值
  // （scaleMargin 换算回基准标尺），奖惩公式与数值结构不变。
  // U-419：斗法类仙命的情境加成走 extraBonus 既有通道（无此仙
  // 命时为 0、逐字不变）。
  // U-430：猎杀宝术的斗法判定加成同走 extraBonus 通道、与仙命
  // 分开记账叠加（huntArtCheckBonus，未学宝术时为 0、逐字不
  // 变）——宝术是「以战养战」的落点：前一场猎杀所得，自下一
  // 场斗法起强化判定。
  // U-364：蓄力爆发的层数加成同走 extraBonus 通道（未蓄力时为
  // 0、逐字不变）；本场战罢（无论胜负）在函数末尾清零并落日志。
  // U-353：战前药囊的聚气丹加成由斗法动作组装后经 opts.satchel
  // 传入（无药囊时为 0、逐字不变）。
  const chargeUsed = chargeBonusFor(c.chargeCount ?? 0);
  // 第 36 批 U-222：道侣配装上阵——道侣穿戴装备随主角御敌，
  // 其战力按配装档位折算为判定加成同走 extraBonus 通道（未
  // 配装/无道侣/红尘道侣时为 0、逐字不变）；主掷与翻盘重掷
  // 同口径，胜日志里明示助战来源。
  const partnerBonus = partnerCombatBonusOf(c);
  const partnerRel = partnerBonus > 0 ? partnerRelOf(c) : null;
  // 第 37 批 U-237：同行者助战同走 extraBonus 通道（无同行
  // 者为 0、逐字不变），主掷与翻盘重掷同口径。
  const companionBonus = companionCombatBonusOf(c);
  const companionRel = companionBonus > 0 ? companionRelOf(c) : null;
  // 第 46 批：斗法构筑（流派克制/套装/招式卡/经脉/道友助战，
  // combatBuildOf）同走 extraBonus 通道、与各路分开记账；未
  // 构筑时为 0、逐字不变。U-334 切换流派的代价在此兑现：
  // 刚切换未战时，本场正加成合计减半（主掷与翻盘重掷同口径）。
  const build = combatBuildOf(state, c, enemy);
  // 第 52 批 U-479：备战符箓在本场斗法中催发消耗——加成已由
  // combatBuildOf 按战前库存算入 build，本处按备战清单逐张
  // 扣库存并清空备战（与胜负无关，一场一耗）。
  if ((c.talismanArm ?? []).length > 0) {
    const stock = { ...(c.talismanStock ?? {}) };
    for (const id of c.talismanArm ?? []) { if ((stock[id] ?? 0) > 0) stock[id] = (stock[id] ?? 0) - 1; }
    c.talismanStock = stock;
    c.talismanArm = [];
  }
  let bonusSum = fateCheckBonus(c, "combat") + huntArtCheckBonus(c) + gatherWeaponBonus(c) + chargeUsed + squadBonus + partnerBonus + companionBonus + build.bonus + (opts?.satchel?.bonus ?? 0);
  const stanceHalved = (!!c.stanceSwitchPending || !!c.loadoutSwitchPending) && bonusSum > 0;
  if (stanceHalved) bonusSum = Math.floor(bonusSum / 2);
  const stanceNote = stanceHalved ? `${c.stanceSwitchPending ? `🔀 流派切换的代价：临时换派、招式未纯，本场正加成减半（切换后首战如此，之后恢复）。` : ""}${c.loadoutSwitchPending ? `🧰 换搭配的代价：新搭配尚未磨合，本场正加成减半（换搭配后首战如此，之后恢复）。` : ""}` : "";
  // 第 67 批 U-616：斗法结算本体改为回合制（resolveTurn-
  // Battle）——每回合五行出招 + 克制修正 + Q34 d20 对抗，
  // 累计回合胜场/势池定胜负，旧单次掷骰结算退役。roll 是
  // 引擎给出的结算视图（决胜回合的骰/修正/难度/明细 +
  // 全场归一化胜势差），下方胜负两支的奖励/伤势/钩子全
  // 部沿用、数值结构不变。U-333 翻盘在引擎内兑现为翻盘
  // 回合（败局已定 + 法宝有充能时追加一回合决胜）。
  const battle = resolveTurnBattle(state, c, enemy, { dc, bonusSum, modifiers: opts?.checkModifiers ?? [] });
  const roll = battle.roll;
  const turnaroundUsed = battle.turnaroundUsed;
  const margin = roll.scaledMargin;
  const battleRoundsText = `🌀 ${battle.record.summary}逐回合：${battle.record.rounds.map((r) => `第${r.round}回合 你出${r.playerElement}、敌出${r.enemyElement}（${r.relationText}${r.modifier !== 0 ? ` ${r.modifier > 0 ? "+" : "−"}${Math.abs(r.modifier)}` : ""}）——${r.win ? "胜" : "负"}，伤 ${r.damage}（势池 我 ${r.playerPool} / 敌 ${r.enemyPool}）${r.note ? `〔${r.note}〕` : ""}`).join("；")}。`;
  if (roll.success) {
    const rewardRng = rngForNext(state, "fight:reward");
    let stones = rewardRng.int(20, 50) + enemy.tier * 25 + Math.max(0, margin);
    let cult = rewardRng.int(15, 35) + enemy.tier * 15 + Math.floor(Math.max(0, margin) / 2);
    // U-617：暴击类法宝（天罚雷珠）——获胜时按配置概率暴击，缴获
    // 与修为 ×1.5（向下取整）；掷骰走独立种子流（fight:crit），只在
    // 持有且已认主该宝时才掷，不扰动既有随机流。无此 fx 时逐字不变。
    let crit = false;
    const critFx = activeArtifactFx(state, c);
    if (critFx?.critChance && rngForNext(state, "fight:crit").chance(critFx.critChance)) {
      crit = true;
      stones = Math.floor(stones * 1.5);
      cult = Math.floor(cult * 1.5);
    }
    // U-418：纵深档倍率在暴击之后再乘（两层放大各自取整、互不
    // 吞没）；浅层/无纵深时 depth 缺省或倍率为 1，不进此支。
    const depthMult = depth && depth.rewardMult > 1 ? depth.rewardMult : 0;
    if (depthMult) {
      stones = Math.floor(stones * depthMult);
      cult = Math.floor(cult * depthMult);
    }
    // 第 30 批 U-160：青云门派路线·装备掉落倾向——在宗弟子
    // 斗法获胜的缴获灵石按档案 routeDropStonesPct 放大（护道
    // 缴获多是妖物材料与山货；与暴击、纵深倍率分开结算、各
    // 自取整）；未入宗门时不进此支、逐字不变。
    const routeDropPct = c.sectRankId ? SECT_ARCHIVE.routeDropStonesPct : 0;
    if (routeDropPct) stones = Math.floor(stones * (1 + routeDropPct / 100));
    // 第 46 批：构筑胜场放大——套装组合技（U-330）与招式卡
    // （U-336）的缴获灵石加成在各路倍率之后再乘、组合技
    // （U-337）的夺石定额最后加；未构筑时不进此支。
    if (build.winStonesPct > 0) stones = Math.floor(stones * (1 + build.winStonesPct / 100));
    if (build.comboStones > 0) stones += build.comboStones;
    // 第 66 批 U-469：成长路径的缴获修正——擅长夺宝路时
    // 缴获放大、擅长魔修路且业力深重时同样放大、选了别
    // 的擅长时夺宝/魔修两路缴获按其余修正打折；未选擅
    // 长时不进此支、逐字不变。
    {
      const lootPct = growthPathPctOf(c, "loot");
      const demonPct = c.karma <= -20 ? growthPathPctOf(c, "demon") : 0;
      const gpPct = Math.max(lootPct, demonPct);
      if (gpPct !== 0) stones = Math.floor(stones * (1 + gpPct / 100));
    }
    // 第 47 批：构筑胜场修为放大——六属性「灵」（U-346）与
    // 卡组辅助派「悟道」（U-348）的获胜修为加成在各路倍率
    // 之后再乘；未配点/未组牌时不进此支、逐字不变。
    if (build.winCultPct > 0) cult = Math.floor(cult * (1 + build.winCultPct / 100));
    // 第 49 批 U-369 惨胜暂存：胜势差与气血双双见底的惨胜，
    // 战利品（灵石/修为）先暂存待玩家抉择——领取则照常入账，
    // 或弃之换假死残存（见 combatFinale 动作）；业力等其余
    // 结算照常。非惨胜时不进此支、逐字不变。
    const pyrrhicHeld = isPyrrhicWin(c, margin);
    if (pyrrhicHeld) {
      c.pyrrhicLoot = { stones, cult, enemyName: enemy.name };
      applyEffects(state, { karma: enemy.tier >= 2 ? 3 : 1 });
    } else {
      applyEffects(state, { stones, cult, karma: enemy.tier >= 2 ? 3 : 1 });
    }
    // 第 66 批 U-469：斗法获胜记成长路径经验——夺宝路
    // +1；业力深重（≤ −20）时的获胜另记魔修路 +1（魔修
    // 以杀伐进、只在业力深重时计数，口径在面板明示）。
    noteGrowthPathXp(state, "loot", 1);
    if (c.karma <= -20) noteGrowthPathXp(state, "demon", 1);
    const pyrrhicNote = pyrrhicHeld ? `🎭 惨胜：这一胜赢得惨烈（胜势 +${margin}、气血仅余 ${c.hp}/${c.maxHp}）——本场战利品（灵石 ${stones}、修为 ${cult}）先暂存待你抉择：去斗法终局面板领取，或弃之假死、以残存之身继续本世。` : "";
    // 第 49 批 U-373 吸血：获胜时本命法宝吸血回气血（每场
    // 至多一次，本处为唯一兑现点）。
    let natalNote = "";
    const winNfx = natalFxOf(c);
    if (winNfx?.kind === "steal") {
      const heal = Math.min(winNfx.amount, Math.max(0, c.maxHp - c.hp));
      if (heal > 0) { c.hp += heal; natalNote = `🩸 本命特效·吸血：${c.artifactName}饮血回哺，气血 +${heal}。`; }
    }
    // 第 27 批 U-129：杀伐积魔——击败名册敌手（合成敌手不
    // 算）后入魔倾向按配置入账（确定性加分、不掷骰；魔化
    // 分支的呈现由 syncDemonBranch 在时间推进口统一摆出）。
    if (ENEMIES.some((e) => e.id === enemy.id)) gainDemonTendency(state, ATTRITION.demon.fightKillGain, `你亲手了结了${enemy.name}——杀伐之气入心，入魔倾向 +${ATTRITION.demon.fightKillGain}`);
    // U-388：斗法获胜推进本地点的「斗法」类委托进度（结算数值不变）。
    bumpCommissions(state, "fight", c.locationId);
    // U-471：斗法获胜同样推进任务大厅的「斗法」类任务（不挑地点）。
    bumpHallTasks(state, "fight");
    // U-389：斗法获胜同样推进本地点的「斗法」类限时帖进度。
    bumpTimedEvents(state, "fight", c.locationId);
    // U-407：斗法获胜同样推进连环任务当前阶段的「斗法」目标。
    bumpQuests(state, "fight", { locationId: c.locationId });
    // 第 45 批：斗法胜入账副货币——U-315 气运 +配置值；
    // U-317 名望 +配置值，击败强敌（档位 ≥ 配置 upsetTier）
    // 另记「打脸」名望（行为清单限定，月封顶在 gainFame）。
    gainLuck(state, SUB_CURRENCIES.luck.fightWin);
    gainFame(state, SUB_CURRENCIES.fame.fightWin + (enemy.tier >= SUB_CURRENCIES.fame.upsetTier ? SUB_CURRENCIES.fame.upsetBonus : 0));
    const text = margin >= 40
      ? `摧枯拉朽！你以压倒之势击败${enemy.name}，缴获灵石 ${stones}、修为精进 ${cult}。`
      : `一番恶斗，你击败了${enemy.name}，缴获灵石 ${stones}、修为精进 ${cult}。`;
    const depthWinNote = depthMult ? `纵深${depth?.tierName ?? ""}夺宝：缴获与修为按 ×${depthMult} 结算。` : "";
    const routeDropNote = routeDropPct ? `青云护道缴获：妖物材料与山货另折了灵石，缴获灵石 +${routeDropPct}%（门派路线·掉落倾向）。` : "";
    const turnNote = turnaroundUsed ? `🌀 本命法宝翻盘：${c.artifactName}灵光暴涨，硬生生把败势掰了回来（翻盘充能余 ${c.artifactCharge} 点）。` : "";
    const chargeNote = chargeUsed > 0 ? `💥 蓄力爆发：隐忍 ${c.chargeCount} 层蓄势在此一战尽数倾泻（判定 +${chargeUsed}），蓄力清零。` : "";
    c.lastRoll = { label: `斗法·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: crit ? `${text}（天罚雷珠暴击：缴获与修为 ×1.5）` : text, detail: roll.detail };
    pushLog(state, c.lifeNo, "fight", `斗法胜：${enemy.name}（判定明细：${roll.detail.text}，胜势 +${margin}）：灵石 +${stones}、修为 +${cult}。${crit ? "天罚雷珠骤然炸响——暴击！缴获与修为按 ×1.5 结算。" : ""}${depthDcNote}${depthWinNote}${routeDropNote}${feudNote}${turnNote}${chargeNote}${squadBonus > 0 ? `👥 小队助战：${squadNames.join("、")}随你出战，合力判定 +${squadBonus}（小队战力与主角战力分开计）。` : ""}${partnerBonus > 0 && partnerRel ? `💞 道侣助战：${partnerRel.name}佩剑随你上阵御敌，判定 +${partnerBonus}（道侣战力按其配装与境界结算、与主角战力分开计）。` : ""}${companionBonus > 0 && companionRel ? `🧭 同行者助战：${companionRel.name}与你并肩迎敌，判定 +${companionBonus}（同行者战力按其境界结算、与主角战力分开计）。` : ""}${build.note}${stanceNote}${pyrrhicNote}${natalNote}${battleRoundsText}`);
    // 第 54 批 U-509：强敌前世纠葛——纠葛名册上的敌手被击
    // 败时（本世首次）掉落一段前世纠葛线索：记入线索日志
    // 并留痕；放过一途走 actions-batch54 的 foeSpare（同一
    // 本世一次口径）。非名册敌手不进此支、逐字不变。
    {
      const foe = storyFoeById(enemy.id);
      // 第 55 批 U-511：本世守护失守、线索断档时，纠葛线索
      // 不入账（断档只影响该世线索、不清已集碎片）。
      if (foe && c.guardBroken && !(c.foeClues ?? []).includes(enemy.id)) {
        pushLog(state, c.lifeNo, "mainline", `🗡️ 你击败了「${enemy.name}」，可本世守护已失、线索断档——它临去的那段前世纠葛，你没能记下来（下一世重查）。`);
      } else if (foe && !(c.foeClues ?? []).includes(enemy.id)) {
        c.foeClues = [...(c.foeClues ?? []), enemy.id];
        recordClue(state, "foe", `强敌纠葛 · ${foe.title}`, foe.clue, enemy.name);
        pushLog(state, c.lifeNo, "mainline", `🗡️ 前世纠葛 · ${foe.title}：${foe.clue}`);
      }
    }
    // 第 56 批 U-536：必死节点的敌手型破局——击败节点指定
    // 的劫眼敌手即锁存破局（须在期限之前由 checkDeath 的期
    // 限分支兜底；已破局/非本世节点敌手时逐字不变）。
    {
      const dn = c.doomNodeId ? doomNodeById(c.doomNodeId) : undefined;
      if (dn && dn.breakKind === "foe" && dn.foeId === enemy.id && !c.doomBroken) {
        c.doomBroken = true;
        pushLog(state, c.lifeNo, "mainline", `🔓 必死节点破局 · ${dn.name}：${dn.breakText}`);
        recordClue(state, "doom", `必死节点破局 · ${dn.name}`, dn.breakText, dn.name);
      }
    }
    // U-328 斗法机缘掉落：与胜负奖励分开结算的独立一条——只认
    // 名册敌手（合成敌手不掉），概率按敌手档位查配置，掷骰走独
    // 立种子流（fight:fortune），只在命中时才掷分项，不扰动既
    // 有随机流。掉落四类：丹药（随机一枚入囊）/ 功法残页（功
    // 法槽空时学一门图鉴未录的、槽占或无可学时折参悟修为）/
    // 遗藏线索（有蒙尘遗藏时线索 +1 档、无则转碎片线索）/ 碎
    // 片线索（记忆碎片 +1）。无掉落时不留日志、逐字不变。
    if (ENEMIES.some((e) => e.id === enemy.id) && rngForNext(state, "fight:fortune").chance(fortuneChancePct(enemy.tier) / 100)) {
      const fw = COMBAT_ARTS.fortune.weights;
      const pick = weighted(rngForNext(state, "fight:fortune-kind"), [
        { value: "pill" as const, commonality: fw.pill }, { value: "page" as const, commonality: fw.page },
        { value: "clue" as const, commonality: fw.clue }, { value: "shard" as const, commonality: fw.shard },
      ]);
      if (pick === "pill") {
        const key = (["heal", "cult", "brk"] as const)[rngForNext(state, "fight:fortune-pill").int(0, 2)] ?? "heal";
        c.pills[key] += 1;
        pushLog(state, c.lifeNo, "treasure", `🎁 斗法机缘：${enemy.name}败退时掉落一枚「${SHOP[key].name}」，已收入丹药囊（机缘掉落与斗法缴获分开结算）。`);
      } else if (pick === "page") {
        const learnable = TECHNIQUES.filter((t) => !state.knowledgeCodex?.[t.id] && !techniqueBlockedByNoRoot(c, t) && !techniqueBlockedByOrigin(c, t) && !techniqueBlockedBySchool(c, t));
        const t = !c.techniqueId && learnable.length > 0 ? learnable[rngForNext(state, "fight:fortune-page").int(0, learnable.length - 1)] : undefined;
        if (t) {
          c.techniqueId = t.id;
          const info = recordTechniqueLearned(state, c, t.id);
          pushLog(state, c.lifeNo, "treasure", `🎁 斗法机缘：${enemy.name}怀中掉出一页功法残页——「${t.name}」（${t.desc}）。${info.relearned ? "此功法已载于知识图鉴，前世参悟犹在，本世重学入手。" : "残页入手、就地参悟，你学会了这门功法，并录入知识图鉴。"}（机缘掉落与斗法缴获分开结算）`);
        } else {
          applyEffects(state, { cult: COMBAT_ARTS.fortune.pageFallbackCult });
          pushLog(state, c.lifeNo, "treasure", `🎁 斗法机缘：${enemy.name}怀中掉出一页功法残页，可惜${c.techniqueId ? "你已在修习功法" : "无可参之法"}，只得就地参悟，修为 +${COMBAT_ARTS.fortune.pageFallbackCult}（机缘掉落与斗法缴获分开结算）。`);
        }
      } else if (pick === "clue") {
        const veiled = state.buried.find((b) => b.veiled && b.buriedLife !== c.lifeNo);
        if (veiled) {
          veiled.clueTier = Math.min(CACHE_CLUE_TIER_MAX, cacheClueTierOf(veiled.clueTier) + 1);
          pushLog(state, c.lifeNo, "treasure", `🎁 斗法机缘：战后你在${enemy.name}的遗物里翻到一幅旧图——正是前世遗藏「${veiled.treasureName}」的线索，埋点感应清晰了一层。${cacheClueText(state, veiled)}（机缘掉落与斗法缴获分开结算）`);
          recordClue(state, "cache", `遗藏线索 · ${veiled.treasureName}`, cacheClueText(state, veiled), veiled.locationName);
        } else {
          applyEffects(state, { shard: 1 });
          pushLog(state, c.lifeNo, "treasure", `🎁 斗法机缘：${enemy.name}败退之际，一段前世线索浮上心头——记忆碎片 +1（机缘掉落与斗法缴获分开结算）。`);
        }
      } else {
        applyEffects(state, { shard: 1 });
        pushLog(state, c.lifeNo, "treasure", `🎁 斗法机缘：${enemy.name}败退之际，一段前世线索浮上心头——记忆碎片 +1（机缘掉落与斗法缴获分开结算）。`);
      }
    }
  } else {
    let dmg = 14 + enemy.tier * 9 + Math.min(34, Math.floor(-margin / 2));
    // 第 46 批 U-336：招式卡的败北减伤在名义伤害上先扣（后
    // 续庇护/药囊等按扣后伤害结算）；无卡时逐字不变。
    if (build.dmgReducePct > 0) dmg = Math.max(1, dmg - Math.floor(dmg * build.dmgReducePct / 100));
    // 第 49 批 U-373 反弹：败北时本命法宝反弹伤害——名义伤
    // 害先扣反弹量（每场至多一次，本处为唯一兑现点；后续
    // 庇护/药囊按扣后伤害结算，与招式卡减伤同序）。
    let reflectNote = "";
    const lossNfx = natalFxOf(c);
    if (lossNfx?.kind === "reflect" && dmg > 1) {
      const cut = Math.min(lossNfx.amount, dmg - 1);
      if (cut > 0) { dmg -= cut; reflectNote = `🪞 本命特效·反弹：${c.artifactName}镜光返照，把 ${cut} 点伤害反弹回${enemy.name}身上，你少受同量。`; }
    }
    const hpBefore = c.hp;
    applyEffects(state, { hp: -dmg });
    // U-187 宗门庇护 · 巡逻解围：已入宗门者与名册敌手斗法败北
    // 时，按配置概率有宗门巡逻恰好赶到、亮明宗门声势逼退对
    // 方——本次伤势全数避过（气血恢复到挨打之前）。只认
    // enemies.json 名册内的真实敌手与非 nonLethal 的常规斗法
    // （渡劫/秘境 Boss/争夺/猎杀等合成敌手与不致死口径不在
    // 庇护范围）；掷骰走独立种子流（fight:patrol），只在已入
    // 宗门且对名册敌手时才掷，未入宗门时流程逐字不变。
    let patrolSaved = false;
    if (!opts?.nonLethal && c.sectRankId && ENEMIES.some((e) => e.id === enemy.id) && rngForNext(state, "fight:patrol").chance(SECT_SHELTER.patrolChance)) {
      c.hp = hpBefore;
      patrolSaved = true;
    }
    // 第 38 批 U-246 盟友危局相助 + U-255 家族凝聚 + U-248 祭
    // 灵庇护：斗法败北受伤之后、致死钳制之前——宗门庇护未救
    // 下时，情谊达档且不在冷却中的盟友按档概率出手解围（凝
    // 聚按值放大出手概率、封顶配置值），挽回本场伤害的一部
    // 分；祭灵庇护期内另行挽回一部分（与盟友相助分开记账、
    // 各自封顶到伤前气血）。掷骰走只读快照种子（世号 + 累计
    // 月份 + 盟友 id），不取 rngSeq、零挤动；不致死口径与合
    // 成敌手同 U-187 庇护范围（只认名册敌手）。无盟友/无庇
    // 护时不进此支、逐字不变。
    let assistNote = "";
    if (!patrolSaved && !opts?.nonLethal && ENEMIES.some((e) => e.id === enemy.id) && c.hp < hpBefore) {
      let bestAlly: Relation | null = null;
      for (const r of c.relations) {
        if (r.kind === "enemy" || !allyAssistTierFor(r.bond)) continue;
        if (c.totalMonths - (r.lastAssistMonth ?? -100000) < SOCIAL_LEGACY.allyAssist.cooldownMonths) continue;
        if (!bestAlly || r.bond > bestAlly.bond) bestAlly = r;
      }
      if (bestAlly) {
        const tier = allyAssistTierFor(bestAlly.bond)!;
        const cohesionBonus = Math.min(SOCIAL_LEGACY.cohesion.assistChanceBonusMax, Math.floor((c.cohesion ?? 0) / 10));
        const arng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `ally-assist:${bestAlly.npcId}`, c.totalMonths));
        if (arng.chance((tier.chancePct + cohesionBonus) / 100)) {
          const heal = Math.min(hpBefore - c.hp, Math.max(1, Math.ceil(dmg * tier.healPct / 100)));
          c.hp += heal;
          bestAlly.lastAssistMonth = c.totalMonths;
          assistNote = `🤝 盟友相助：危急关头，${bestAlly.name}踏空而至替你挡下大半攻势——伤势挽回 ${heal} 点（情谊 ${bestAlly.bond} 档出手、家族凝聚加持概率 +${cohesionBonus}%）；相助之后他（她）需调息 ${SOCIAL_LEGACY.allyAssist.cooldownMonths} 个月。`;
        }
      }
      if (sanctuaryActive(c) && c.hp < hpBefore) {
        const heal = Math.min(hpBefore - c.hp, Math.max(1, Math.ceil(dmg * SOCIAL_LEGACY.sanctuary.healPct / 100)));
        if (heal > 0) {
          c.hp += heal;
          assistNote += `${assistNote ? " " : ""}🌿 祭灵庇护：柳神的枝叶在你身后舒展开来，伤势挽回 ${heal} 点（庇护期内、与盟友相助分开结算）。`;
        }
      }
    }
    // U-428 不致死口径（opts.nonLethal，传承争夺与 U-430 猎杀
    // 夺宝传入）：
    // 败北伤害钳制气血最低 1 点——争夺之战点到为止，这一战本身
    // 绝不致死；钳制后 hp ≥ 1，下方遁逃法宝分支（hp ≤ 0 才掷）
    // 自然不触发。钳制触发时文案与日志按实际扣减量（扣前气血
    // −1）打印并注明原伤，避免名义伤害与实际落点对不上账。不
    // 传 opts 的其余斗法调用方逐字不变。
    const clamped = !!opts?.nonLethal && c.hp < 1;
    if (clamped) c.hp = 1;
    // U-353 战前药囊 · 回春丹：斗法动作预留进药囊的回春丹在受
    // 伤后按顺序自动服用——每枚恢复本场名义伤害的配置比例
    // （combat-arts.json healPctOfDamage），钳到伤前气血为止；
    // 实际服下几枚经 opts.satchel.usedHeals 回报斗法动作（未服
    // 的退回丹药囊）。无药囊/宗门庇护已避过伤害时不进此支。
    let satchelNote = "";
    if (opts?.satchel && opts.satchel.heals > 0 && c.hp < hpBefore) {
      let used = 0;
      while (used < opts.satchel.heals && c.hp < hpBefore) {
        const heal = Math.min(hpBefore - c.hp, Math.max(1, Math.ceil(dmg * COMBAT_ARTS.satchel.healPctOfDamage / 100)));
        c.hp += heal;
        used += 1;
      }
      if (used > 0) {
        opts.satchel.usedHeals = used;
        satchelNote = `💊 战前药囊：预留的回春丹自动服下 ${used} 枚，伤势挽回大半（气血回到 ${c.hp}）。`;
      }
    }
    const shownDmg = patrolSaved ? 0 : Math.max(0, hpBefore - c.hp);
    const clampNote = clamped ? `（此战点到为止：此击原可伤 ${dmg} 点，钳制不致死——实扣 ${shownDmg} 点，气血留 1 点）` : "";
    const patrolNote = patrolSaved ? `🛡️ 宗门庇护：${SECT_SHELTER.patrolText}` : "";
    const text = patrolSaved
      ? `${SECT_SHELTER.patrolText}本该受的 ${dmg} 点伤势，全数避过。`
      : (margin <= -40
        ? `完全不是对手——${enemy.name}的攻势如山压来，你重伤遁走，气血 −${shownDmg}。`
        : `你败给了${enemy.name}，带伤退走，气血 −${shownDmg}。`) + clampNote;
    c.lastRoll = { label: `斗法·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text, detail: roll.detail };
    pushLog(state, c.lifeNo, "fight", `斗法败：${enemy.name}（判定明细：${roll.detail.text}，败势 ${margin}）：气血 −${shownDmg}。${clampNote}${patrolNote}${assistNote}${depthDcNote}${feudNote}${satchelNote}${reflectNote}${turnaroundUsed ? `🌀 本命法宝翻盘已用：${c.artifactName}的翻盘回合也尽了力、仍未能胜（翻盘充能余 ${c.artifactCharge} 点）。` : ""}${chargeUsed > 0 ? `💥 蓄力爆发：隐忍 ${c.chargeCount} 层蓄势在此一战尽数倾泻（判定 +${chargeUsed}），蓄力清零。` : ""}${build.note}${stanceNote}${battleRoundsText}`);
    // U-617：遁逃类法宝（遁光梭）——败北且气血见底（本该陨落）时
    // 按配置概率遁逃保命、气血余 1；掷骰走独立种子流（fight:escape），
    // 只在持有且已认主该宝、且确实致死时才掷。无此 fx 时逐字不变。
    if (c.hp <= 0) {
      const escFx = activeArtifactFx(state, c);
      if (escFx?.escapeChance && rngForNext(state, "fight:escape").chance(escFx.escapeChance)) {
        c.hp = 1;
        pushLog(state, c.lifeNo, "artifact", `🌀 遁光梭光华暴涨，裹住你破空遁走——本已必死的一击，竟被你从死门里逃了出来（气血余 1）。`);
      }
    }
    // 第 53 批 U-487 避死劫：卜卦推演预告死劫后布下的避劫符
    // 在期内兑现一次——斗法败北气血见底（本该陨落）时留命
    // 一线、气血余 1，符随之耗尽（一次性）；无符/符已过期/
    // 不致死口径时不进此支、逐字不变。排在遁逃法宝之后：法
    // 宝先救下时气血已回 1，避劫符不白耗。
    if (c.hp <= 0 && !opts?.nonLethal && (c.divWardUntil ?? 0) > c.totalMonths) {
      c.hp = 1;
      c.divWardUntil = 0;
      pushLog(state, c.lifeNo, "fight", `🔮 避死劫：卜卦早已算到这一劫——避劫符无火自燃，硬生生替你挡下致命一击（气血余 1）。推演避劫，避的正是这一刻；符已耗尽，再卜再布。`);
    }
    // 第 29 批 U-142：斗法败北时随队出战的弟子一同受伤——
    // 挂伤至配置月数后（伤期间不计小队加成、不参与月结成
    // 长，见 settleDisciplesMonths）。无可出战弟子时不进此
    // 支、逐字不变。
    const hurtSquad = activeSquadOf(c);
    if (hurtSquad.length > 0) {
      if (!c.discipleInjuries) c.discipleInjuries = {};
      for (const d of hurtSquad) c.discipleInjuries[d.id] = c.totalMonths + SECT_ESTATE.squad.injuryMonths;
      pushLog(state, c.lifeNo, "fight", `👥 小队伤损：${hurtSquad.map((d) => d.name).join("、")}随你出战，这一败也都挂了伤——需休养 ${SECT_ESTATE.squad.injuryMonths} 个月（伤愈前不能助战、也不长修为）。`);
    }
  }
  // 第 48 批 U-357 以命换能战后结算：蓄势在本场兑现（胜负
  // 皆然）——按敌手档位永久扣除寿元（只扣不改寿元规则）；
  // 本场获胜且动用了超限力量时，U-368 反噬必定触发；未用
  // 换能的胜场则按低概率掷反噬。未蓄势时不进此支、逐字不变。
  if (c.lifeTradeArmed) {
    c.lifeTradeArmed = false;
    const cost = lifeTradeCostOf(enemy.tier);
    c.lifespan = Math.max(1, c.lifespan - cost);
    pushLog(state, c.lifeNo, "fight", `🔥 以命换能落账：${cost} 年寿元就此燃去（寿元上限余 ${c.lifespan} 年）——换来的能力随本场终了消散，燃去的寿元不可赎回。`);
    if (roll.success) triggerBacklash(state, c, true);
  } else if (roll.success) {
    triggerBacklash(state, c, false);
  }
  // U-080 知识即进度：与名册敌手交手即摸清其作息与弱点——本场
  // 结算记入跨世情报图鉴（胜负都记、轮回不清零），再遇时斗法
  // 卡明示；合成敌手（争夺者/遗种/Boss 等不在名册内）不入图
  // 鉴。情报只是进度本身，不改任何判定数值。首次摸清时记一条
  // 入册日志，之后只默默累计次数。
  if (ENEMIES.some((e) => e.id === enemy.id)) {
    const codex = (state.intelCodex ??= {});
    const entry = codex[enemy.id] ?? { fought: 0, won: 0, lastLife: c.lifeNo };
    entry.fought += 1;
    if (roll.success) entry.won += 1;
    entry.lastLife = c.lifeNo;
    codex[enemy.id] = entry;
    if (entry.fought === 1) {
      pushLog(state, c.lifeNo, "mainline", `📖 情报入册：一场交手下来，你摸清了「${enemy.name}」的作息与弱点——记入情报图鉴，往后每一世再遇它，斗法之前都会明示。`);
    }
  }
  // 第 32 批 U-183：部落覆灭的复仇了结——亲手击败仇敌本
  // 人（名册 id 对上、且本场获胜）即了结本世血仇：因果清
  // 单上的「仇」就此勾销（条目本身保留查阅），得传承点与
  // 一段记忆碎片线索（走 U-092 碎片入账口径）。纯确定性判
  // 定、不掷骰（碎片入账自身的三态掷定除外，那是既有流）。
  if (c.tribeFall && !c.tribeFall.done && roll.success && enemy.id === c.tribeFall.enemyId) {
    c.tribeFall.done = true;
    const tf = SECT_ESTATE.tribeFall;
    c.legacyPoints += tf.legacyPoints;
    grantShards(state, 1);
    pushLog(state, c.lifeNo, "mainline", `🩸 复仇了结：踏破你出身部落的「${enemy.name}」，今日死在你手里——部落覆灭那一夜的血，总算讨回来了。因果清单上这条「仇」就此了结（条目保留查阅）；复仇的执念化作资粮：传承点 +${tf.legacyPoints}，并牵出一段前世记忆碎片线索（碎片入账照旧例验真伪）。`);
  }
  // U-612：斗法即施展——当前修习功法在本场斗法中施展一次，熟练
  // 度按配置表 combatGain 增长（胜负都算施展；resolveFight 每次
  // 斗法动作只结算一遍，同一动作内不重复刷）。臻至精通的明示由
  // gainTechniqueProficiency 记编年史。
  gainTechniqueProficiency(state, "combat");
  // U-364：蓄力已在本场倾泻（胜负日志里已按清零前的层数留痕）
  // ——战后层数清零、姿态解除，下一次蓄力从头再来。
  if (chargeUsed > 0) { c.chargeCount = 0; c.chargeStance = false; }
  // 第 46 批：道友助战预约（U-335）与流派切换待战标记
  // （U-334）都在本场斗法后消耗/落定（胜负皆然）。
  if (build.assistUsed) c.pendingAssist = null;
  if (c.stanceSwitchPending) c.stanceSwitchPending = false;
  // 第 47 批 U-350：换搭配待战标记也在本场斗法后落定。
  if (c.loadoutSwitchPending) c.loadoutSwitchPending = false;
  bumpGroupCount(c);
  // U-608：斗法耗时按细时钟配置表（fight，草稿 1 月）。
  advanceActionMonths(state, "fight");
  // U-428 不致死口径：nonLethal 的这一战绝不调 checkDeath——
  // 不触发死亡/轮回/走火入魔链（与 U-416 灵力暴走、U-421 赌
  // 注气血的钳制口径同例）；普通斗法照常走死亡判定。
  if (!opts?.nonLethal) checkDeath(state, `陨落于斗法（${enemy.name}）`);
}

// ---------- U-381 分叉路线：节点生成与层推进 ----------
// 每层节点：从五种类型里种子化不放回抽 3 个（类型必各不相同）。
// 战斗/精英的敌手在生成时就定下并存进节点（客户端明示对手与难度，
// 玩家知情选择）：敌手池优先当前地点出没的敌手（与斗法列表同一
// 池），本地点无敌手时（如百草灵田）用全图敌手池兜底——路线是出门
// 远行，途中遭遇说得通；精英取池中境界最高者（并列时种子抽一）。
export function generateRouteNodes(state: GameState, c: Character): RouteNode[] {
  const rng = rngForNext(state, "route:nodes");
  const types = randomSet(rng, 3, ROUTE_NODE_TYPES);
  const local = ENEMIES.filter((e) => e.locations.includes(c.locationId));
  const pool = local.length > 0 ? local : ENEMIES;
  return types.map((type) => {
    if (type === "combat") {
      const enemy = weighted(rngForNext(state, "route:combat"), uniformTable(pool));
      return enemy ? { type, enemyId: enemy.id } : { type };
    }
    if (type === "elite") {
      const maxTier = Math.max(...pool.map((e) => e.tier));
      const tops = pool.filter((e) => e.tier === maxTier);
      const enemy = weighted(rngForNext(state, "route:elite"), uniformTable(tops));
      return enemy ? { type, enemyId: enemy.id } : { type };
    }
    return { type };
  });
}
// 踏上路线（第 1 层）：探索动作在寻仇/遗藏两支优先触发落空后调用。
export function startRoute(state: GameState, c: Character): void {
  c.route = { layer: 1, totalLayers: ROUTE_TOTAL_LAYERS, nodes: generateRouteNodes(state, c) };
  pushLog(state, c.lifeNo, "event", `🧭 踏上分叉路线：前方之路共分 ${ROUTE_TOTAL_LAYERS} 层，每层三条岔路任选其一（战斗 / 精英 / 事件 / 商店 / 休息）——走哪条，本身就是策略。`);
}
// 推进一层：走完最后一层则路线结束（回到日常行动）。
export function advanceRoute(state: GameState, c: Character): void {
  const r = c.route;
  if (!r) return;
  if (r.layer >= r.totalLayers) {
    c.route = null;
    pushLog(state, c.lifeNo, "event", "🧭 这一程分叉路线走完，岔路尽头复归坦途。");
    return;
  }
  c.route = { layer: r.layer + 1, totalLayers: r.totalLayers, nodes: generateRouteNodes(state, c) };
}
// 一个节点结算完毕后的统一收尾：陨落则路线随本世终结，否则推进一层。
// 无进行中路线时是 no-op（普通事件在路线外结算不受影响）。
export function finishRouteStep(state: GameState, c: Character): void {
  if (!c.route) return;
  if (c.dead) { c.route = null; return; }
  advanceRoute(state, c);
}

// ---------- U-388 委托板：目标文案 / 板面补齐 / 进度推进 ----------

// 委托目标的一句人话（板面、已接列表与日志共用）：去向地点 + 既有
// 系统的行为 + 次数。地点名与委托定义都出自现有内容，不另造词。
export function commissionObjectiveText(def: CommissionDef): string {
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const verb = def.objective.kind === "explore" ? "历际遇（结算事件）"
    : def.objective.kind === "fight" ? "斗法获胜"
    : def.objective.kind === "craft" ? "做副职营生"
    : "办宗门差事";
  return `在「${locName}」${verb} ${def.objective.need} 回`;
}

// 板面补齐：把张贴数补到配置表 boardSize——候选 = 当前未张贴、未接
// 取、且张贴处与目标地点都已解锁（境界够得着）的委托，种子化抽取。
// 接走的委托在接取期间不再贴；结算或放弃后回到池中，日后可再贴
// （跑腿护送这类营生本就常做常新，与副职/差事的无限营生同口径）。
// 读档（loadState）与降生时调用：板面是派生展示状态，补齐只增不改
// 已张贴的委托；随机序号走 rngSeq，同存档同位置重放结果一致。
export function ensureCommissionBoard(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.commissions) return;
  const cs = c.commissions;
  const size = COMMISSIONS.boardSize;
  if (cs.board.length >= size) return;
  const taken = new Set<string>([...cs.board, ...cs.active.map((a) => a.id)]);
  const pool = COMMISSIONS.commissions.filter((d) => {
    if (taken.has(d.id)) return false;
    const boardLoc = locById(d.boardLocationId);
    const targetLoc = locById(d.locationId);
    return !!boardLoc && !!targetLoc && locUnlocked(c, boardLoc) && locUnlocked(c, targetLoc);
  });
  while (cs.board.length < size && pool.length > 0) {
    const picked = weighted(rngForNext(state, "commission:board"), uniformTable(pool));
    if (!picked) break;
    cs.board.push(picked.id);
    pool.splice(pool.indexOf(picked), 1);
  }
}

// 进度推进：某个既有系统的行为在某地点结算完毕后调用——命中「目
// 标种类 + 目标地点」的已接委托各 +1（封顶 need），达成时记一笔
// 提示回张贴处结算。调用点只四处、都是既有结算的尾巴：斗法获胜
// （resolveFight）、副职结算（doSimpleAction）、宗门差事（sect
// chore）、牌堆事件结算（chooseOption 的事件分支，含路线事件节点
// 与 U-384 日常触发——同为在本地点历际遇）。不改任何既有结算数值。
export function bumpCommissions(state: GameState, kind: CommissionDef["objective"]["kind"], locationId: string): void {
  const c = state.character;
  if (!c || c.dead || !c.commissions) return;
  for (const a of c.commissions.active) {
    if (a.done) continue;
    const def = commissionById(a.id);
    if (!def || def.objective.kind !== kind || def.locationId !== locationId) continue;
    a.progress = Math.min(def.objective.need, a.progress + 1);
    if (a.progress >= def.objective.need) {
      a.done = true;
      const boardName = locById(def.boardLocationId)?.name ?? def.boardLocationId;
      pushLog(state, c.lifeNo, "commission", `📜 委托达成：「${def.title}」的目标已办妥——回「${boardName}」的告示处找委托人结算，听听这桩事背后的故事。`);
    }
  }
}

// ---------- U-389 限时事件：声望结算 / 目标文案 / 到期结算 / 板面补齐 / 进度推进 ----------

// 声望结算（本项唯一的声望入口）：把配置表的一段声望增减落到既有
// 字段——bond 落发布人的既有关系（友好关系调情谊、仇敌关系反向调
// 仇怨：声望涨则仇怨消、声望跌则仇怨涨；尚无关系时按增减方向新建
// ——正增减按发布人本性结缘、负增减记为结下仇敌），sect 落既有宗
// 门贡献字段（不为负）。不新设货币、不新设声望字段。返回一句人话
// 摘要（供日志与结算文案引用，与实际落账逐项一致）。
export function applyReputation(state: GameState, c: Character, npcId: string, delta: TimedRepDelta): string {
  const parts: string[] = [];
  const npc = npcById(npcId);
  if (delta.bond) {
    const rel = c.relations.find((r) => r.npcId === npcId);
    if (rel) {
      rel.bond = rel.kind === "enemy"
        ? Math.max(0, Math.min(100, rel.bond - delta.bond))
        : Math.max(0, Math.min(100, rel.bond + delta.bond));
      // U-270：声望落账也算一次往来——递减空闲时钟自此月重计。
      noteRelationInteraction(c, rel);
    } else if (npc) {
      if (delta.bond > 0 && npc.kind !== "enemy") {
        addRelation(state, c, npcId, npc.kind, delta.bond, "因限时帖结缘");
      } else if (delta.bond < 0) {
        addRelation(state, c, npcId, "enemy", -delta.bond, "因限时帖声望受损结怨");
      }
      // 发布人本性为仇敌且声望正增、又尚无关系时：只是记了你的好，
      // 不新建关系（仇怨无从消起），摘要照记、落账为关系未动。
    }
    parts.push(`${npc?.name ?? npcId}声望 ${delta.bond > 0 ? "+" : ""}${delta.bond}`);
  }
  if (delta.sect) {
    c.sectContrib = Math.max(0, c.sectContrib + delta.sect);
    parts.push(`宗门声望 ${delta.sect > 0 ? "+" : ""}${delta.sect}`);
  }
  return parts.join("、");
}

// U-610 限时帖天/月倒计时助手：天序 = 累计月份 × 每月天数（配置表
// daysPerMonth），是两条倒计时（挂帖过期 / 接取限期）共用的时钟；
// 天数文案按月折算——不足一月写「X 天」、整月写「X 个月」、有余
// 写「X 个月零 Y 天」（板面、日志与响应整形共用一处口径）。
export function timedNowDay(c: { totalMonths: number }): number {
  return c.totalMonths * TIMED_EVENTS.daysPerMonth;
}
export function timedDaysText(days: number): string {
  const d = Math.max(0, Math.round(days));
  const per = TIMED_EVENTS.daysPerMonth;
  if (d < per) return `${d} 天`;
  const m = Math.floor(d / per);
  const r = d % per;
  return r === 0 ? `${m} 个月` : `${m} 个月零 ${r} 天`;
}

// 限时帖目标的一句人话（板面、已接列表与日志共用）：与委托目标同
// 一套行为口径（commissionObjectiveText 的动词表），另附时限。
export function timedObjectiveText(def: TimedEventDef): string {
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const verb = def.objective.kind === "explore" ? "历际遇（结算事件）"
    : def.objective.kind === "fight" ? "斗法获胜"
    : def.objective.kind === "craft" ? "做副职营生"
    : "办宗门差事";
  return `在「${locName}」${verb} ${def.objective.need} 回`;
}

// 声望结算的一句人话（板面明示：接、成、败各自动多少声望，与配
// 置表逐项一致，玩家接帖前就看得见代价；过期不接不动声望）。
export function timedRepText(def: TimedEventDef): string {
  const fmt = (d: TimedRepDelta) => {
    const ps: string[] = [];
    if (d.bond) ps.push(`发布人声望 ${d.bond > 0 ? "+" : ""}${d.bond}`);
    if (d.sect) ps.push(`宗门声望 ${d.sect > 0 ? "+" : ""}${d.sect}`);
    return ps.join("、") || "声望不变";
  };
  // 2026-11-18 自测修复：过期不接已不结算声望，文案如实写「声望
  // 不变」，不再引用配置表 rep.ignore（该段数值自此不生效）。
  return `接帖 ${fmt(def.rep.accept)} · 办成 ${fmt(def.rep.success)} · 超时/撕帖 ${fmt(def.rep.fail)} · 过期不接 声望不变`;
}

// U-610 旧存档时钟迁移（读档时调用，见 loadState，须在 settleTim-
// edEvents 之前）：U-610 之前已接/已挂的限时帖存的是按年口径
// （deadlineAge / postedAge，时钟 = 角色年龄），新口径是天序（累
// 计月份 × daysPerMonth）。换算按「剩余时间保全」：剩余年限 × 12
// × daysPerMonth = 剩余天数，新截止天序 = 当前天序 + 剩余天数、
// 挂帖按新 postDays 倒推 postedDay——玩家在旧口径下还剩多少时间，
// 换算后一分不少，不得直接判超时；旧口径下剩余已 ≤ 0（按旧规矩
// 本该在本次读档结算掉的）给一个月宽限重新起算，不在此处落账。
// 已是新口径的条目（带 deadlineDay/postedDay）原样不动；本函数只
// 换算时钟字段，不结算、不动声望与计数。换算结果随本次读档之后
// 任一动作的存档持久化。
export function migrateTimedClock(state: GameState): void {
  const c = state.character;
  if (!c || !c.timedEvents) return;
  const ts = c.timedEvents;
  const nowDay = timedNowDay(c);
  const daysPerYear = TIME_COSTS.monthsPerYear * TIMED_EVENTS.daysPerMonth;
  for (const a of ts.active as unknown as Array<ActiveTimedEvent & { deadlineAge?: unknown }>) {
    if (typeof a.deadlineDay === "number") continue;
    const old = typeof a.deadlineAge === "number" && Number.isFinite(a.deadlineAge) ? a.deadlineAge : null;
    const remainYears = old === null ? 0 : old - c.age;
    a.deadlineDay = nowDay + (remainYears > 0 ? Math.round(remainYears * daysPerYear) : TIMED_EVENTS.daysPerMonth);
    delete a.deadlineAge;
  }
  for (const p of ts.board as unknown as Array<TimedPosting & { postedAge?: unknown }>) {
    if (typeof p.postedDay === "number") continue;
    const def = timedEventById(p.id);
    const old = typeof p.postedAge === "number" && Number.isFinite(p.postedAge) ? p.postedAge : null;
    // 旧挂帖时限（postYears）在新配置表里已无对应字段，按旧定义
    // 剩余 = postedAge + postYears − age 无法再从配置读到；旧版七
    // 帖 postYears 均为 8–12 年，剩余按「挂帖总限未知」处理：以
    // 旧 postedAge 距今年限折算已挂天数，再对新 postDays 取剩余，
    // 已挂满新限的给一个月宽限（同已接帖口径，不直接判过期）。
    const postedAge = old ?? c.age;
    const elapsedDays = Math.max(0, Math.round((c.age - postedAge) * daysPerYear));
    const postDays = def?.postDays ?? TIMED_EVENTS.daysPerMonth;
    const remainDays = postDays - elapsedDays;
    p.postedDay = nowDay - (remainDays > 0 ? elapsedDays : postDays - TIMED_EVENTS.daysPerMonth);
    delete p.postedAge;
  }
}

// 到期结算（读档时调用，见 loadState）：按当前天序把两类到期一次
// 结清——① 已接未办妥且天序已到截止天序的限时帖：超时失败，结
// 算「败」段声望、失败数 +1；② 板上挂满 postDays 天无人接取的
// 帖子：过期沉底、过期数 +1，但不结算任何声望、不结仇，且本世
// 不再重挂（2026-11-18 自测修复：未接取不被动受罚）。目标已达成的已
// 接帖不受时限约束（限时管的是「办妥」，交帖领赏随时）。角色已
// 陨落时不结算：本世限时帖随轮回清空，不跨世追罚。结算不掷骰、
// 不改任何既有系统数值；结果随本次读档之后任一动作的存档持久化
// （与 ensureCommissionBoard 的读档期派生处理同一口径）。
export function settleTimedEvents(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.timedEvents) return;
  const ts = c.timedEvents;
  const nowDay = timedNowDay(c);
  for (const a of [...ts.active]) {
    if (a.done) continue;
    const def = timedEventById(a.id);
    if (!def) { ts.active = ts.active.filter((x) => x !== a); continue; }
    if (nowDay < a.deadlineDay) continue;
    ts.active = ts.active.filter((x) => x !== a);
    ts.failedCount += 1;
    const rep = applyReputation(state, c, def.issuerNpc, def.rep.fail);
    const issuer = npcById(def.issuerNpc);
    pushLog(state, c.lifeNo, "timed", `⏰ 超时失败：「${def.title}」接帖后 ${timedDaysText(def.limitDays)} 限已满，目标还没办妥——${issuer ? `${issuer.name}在群里把话说得很难听` : "这事就此黄了"}（${rep}；本世限时帖失败 ${ts.failedCount} 件）。`);
  }
  for (const p of [...ts.board]) {
    const def = timedEventById(p.id);
    if (!def) { ts.board = ts.board.filter((x) => x !== p); continue; }
    if (nowDay < p.postedDay + def.postDays) continue;
    ts.board = ts.board.filter((x) => x !== p);
    ts.lapsedCount += 1;
    // 2026-11-18 自测修复：未接取的帖子过期只沉底作罢——不结算
    // 「不接」声望、不结仇（玩家没接过的帖，过期不该被动受罚）；
    // 过期帖记入 lapsedIds，本世不再重新挂出（ensureTimedBoard
    // 据此排除）。已接帖的超时失败口径不变（上方 active 分支）。
    if (!ts.lapsedIds) ts.lapsedIds = [];
    if (!ts.lapsedIds.includes(p.id)) ts.lapsedIds.push(p.id);
    pushLog(state, c.lifeNo, "timed", `⌛ 帖子过期：「${def.title}」在告示处挂了 ${timedDaysText(def.postDays)} 无人接，帖子沉了底——没接的帖过期便作罢，不扣声望、不结仇，此帖本世不再重挂（本世过期帖 ${ts.lapsedCount} 张）。`);
  }
}

// U-359 约战到期结算（第 8 批，读档期派生处理，与 settleTimed-
// Events 同挂 loadState）：offer 过期未应 → 战书作废、只记日志；
// scheduled 过期未赴 → 爽约：玩家下书的保证金已在下书时缴下、
// 就此没收，对方下书的由对方自担；两路都扣声望（宗门贡献通道，
// 钳底 0）。won 阶段（胜后待二选一）不设期限、不在此结。角色已
// 陨落时整段跳过——约战是本世状态、随轮回清空，不跨世追罚。
export function settleDuel(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.duel) return;
  const d = c.duel;
  if (d.phase === "won") return;
  if (c.totalMonths <= d.deadlineMonth) return;
  const foe = ENEMIES.find((e) => e.id === d.enemyId);
  const foeName = foe?.name ?? "对手";
  if (d.phase === "offer") {
    pushLog(state, c.lifeNo, "fight", `✉️ 战书过期：${foeName}下的战书在约定期限内无人应约，就此作废——不应约无任何代价。`);
  } else {
    const penalty = COMBAT_ARTS.duel.defaultFamePenalty;
    const cut = Math.min(penalty, Math.max(0, c.sectContrib));
    c.sectContrib -= cut;
    pushLog(state, c.lifeNo, "fight", `✉️ 爽约：与${foeName}的约战之期已过，你终究没有赴约——${d.initiator === "player" ? `下书时缴下的保证灵石 ${d.deposit} 就此没收，` : ""}声望受损（宗门贡献 −${cut}）。约战作废。`);
  }
  c.duel = null;
}

// U-359 NPC 发起约战（第 8 批）：旅行抵达一处有敌手盘踞的地点
// 时，按配置概率由当地一名敌手送来战书（offer）——不应约无代
// 价、过期作废（settleDuel）。已有约战（任一阶段）时不另送；
// 掷骰走独立种子流（duel:offer），只在抵达且本地有敌手时才掷。
export function maybeOfferDuel(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || c.duel) return;
  const foesHere = ENEMIES.filter((e) => e.locations.includes(c.locationId));
  if (foesHere.length === 0) return;
  if (!rngForNext(state, "duel:offer").chance(COMBAT_ARTS.duel.offerChancePct / 100)) return;
  const foe = foesHere[rngForNext(state, "duel:offer-foe").int(0, foesHere.length - 1)] ?? foesHere[0];
  if (!foe) return;
  c.duel = { enemyId: foe.id, locationId: c.locationId, initiator: "npc", phase: "offer", deposit: COMBAT_ARTS.duel.deposit, deadlineMonth: c.totalMonths + COMBAT_ARTS.duel.offerValidMonths };
  pushLog(state, c.lifeNo, "fight", `✉️ 战书送达：${foe.name}遣人送来一封战书——它已备下保证灵石 ${COMBAT_ARTS.duel.deposit}，邀你在此地比斗一场，胜者扬名、败者认罚。战书 ${COMBAT_ARTS.duel.offerValidMonths} 个月内有效，应不应约由你（不应约无任何代价）。`);
}

// 板面补齐：把挂帖数补到配置表 boardSize——候选 = 当前未挂帖、未
// 接取、且张贴处与目标地点都已解锁（境界够得着）的限时帖，种子
// 化抽取，挂帖时记下当前天序 postedDay（过期从此起算）。接走的
// 帖子在接取期间不再挂；办妥/失败后回到池中，日后可再贴（限时
// 营生常有常新，与委托板回池口径一致）；唯独过期沉底的帖子本世
// 不再重挂（lapsedIds，2026-11-18 自测修复）。读档（loadState）
// 与降生时调用：补齐只增不改已挂帖子，随机序号走 rngSeq。
export function ensureTimedBoard(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.timedEvents) return;
  const ts = c.timedEvents;
  const size = TIMED_EVENTS.boardSize;
  if (ts.board.length >= size) return;
  const taken = new Set<string>([...ts.board.map((p) => p.id), ...ts.active.map((a) => a.id)]);
  const lapsed = new Set<string>(ts.lapsedIds ?? []);
  const pool = TIMED_EVENTS.postings.filter((d) => {
    if (taken.has(d.id)) return false;
    // 2026-11-18 自测修复：本世已过期的帖子不再重新挂出。
    if (lapsed.has(d.id)) return false;
    const boardLoc = locById(d.boardLocationId);
    const targetLoc = locById(d.locationId);
    return !!boardLoc && !!targetLoc && locUnlocked(c, boardLoc) && locUnlocked(c, targetLoc);
  });
  while (ts.board.length < size && pool.length > 0) {
    const picked = weighted(rngForNext(state, "timed:board"), uniformTable(pool));
    if (!picked) break;
    ts.board.push({ id: picked.id, postedDay: timedNowDay(c) });
    pool.splice(pool.indexOf(picked), 1);
  }
}

// 进度推进：与 bumpCommissions 并行的一份——同一既有行为同时推进
// 委托与限时帖两边（各自独立计数、互不影响）。调用点与委托完全
// 相同（斗法获胜 / 副职 / 宗门差事 / 牌堆事件结算四处尾巴），不改
// 任何既有结算数值。达成时锁定成功：此后不再受截止天序约束，回
// 张贴处交帖领赏即可（超时结算在 settleTimedEvents 跳过 done）。
export function bumpTimedEvents(state: GameState, kind: TimedEventDef["objective"]["kind"], locationId: string): void {
  const c = state.character;
  if (!c || c.dead || !c.timedEvents) return;
  for (const a of c.timedEvents.active) {
    if (a.done) continue;
    const def = timedEventById(a.id);
    if (!def || def.objective.kind !== kind || def.locationId !== locationId) continue;
    a.progress = Math.min(def.objective.need, a.progress + 1);
    if (a.progress >= def.objective.need) {
      a.done = true;
      const boardName = locById(def.boardLocationId)?.name ?? def.boardLocationId;
      const left = a.deadlineDay - timedNowDay(c);
      pushLog(state, c.lifeNo, "timed", `⏳ 限时办妥：「${def.title}」的目标赶在限期内办妥了（余 ${timedDaysText(left)}）——回「${boardName}」交帖领赏，声望与报酬一并结清。`);
    }
  }
}

// ---------- U-407 连环任务引擎：目标文案 / 奖励结算 / 可接判定 / 阶段推进 ----------

// 任务奖励的一句人话（阶段奖励/全链奖励/分支即时奖励共用，与
// grantQuestReward 的落账逐项一致）：只列非空项，业力带符号。
export function questRewardText(r: QuestReward): string {
  const parts: string[] = [];
  if (r.stones) parts.push(`灵石 +${r.stones}`);
  if (r.cult) parts.push(`修为 +${r.cult}`);
  if (r.karma) parts.push(`业力 ${r.karma > 0 ? "+" : ""}${r.karma}`);
  if (r.legacy) parts.push(`传承点 +${r.legacy}`);
  if (r.pills?.heal) parts.push(`${SHOP.heal.name} ×${r.pills.heal}`);
  if (r.pills?.cult) parts.push(`${SHOP.cult.name} ×${r.pills.cult}`);
  if (r.pills?.brk) parts.push(`${SHOP.brk.name} ×${r.pills.brk}`);
  return parts.join("、");
}

// 任务奖励落账（本引擎唯一的奖励入口）：灵石/修为/业力走既有
// applyEffects（天赋修正与事件/委托奖励同一结算链），传承点与丹
// 药落既有字段（legacyPoints / pills 囊）——不新设货币、不新造
// 结算路径。业力为负（分支代价）时同样经 applyEffects 落账。
export function grantQuestReward(state: GameState, reward: QuestReward): void {
  const c = state.character;
  if (!c) return;
  const eff: Effect = {};
  if (reward.stones) eff.stones = reward.stones;
  if (reward.cult) eff.cult = reward.cult;
  if (reward.karma) eff.karma = reward.karma;
  if (Object.keys(eff).length > 0) applyEffects(state, eff);
  if (reward.legacy) c.legacyPoints += reward.legacy;
  if (reward.pills) {
    if (reward.pills.heal) c.pills.heal += reward.pills.heal;
    if (reward.pills.cult) c.pills.cult += reward.pills.cult;
    if (reward.pills.brk) c.pills.brk += reward.pills.brk;
  }
}

// 阶段目标的一句人话（可接列表、进行中面板与推进日志共用）：目
// 标类型 + 地点/NPC 参数 + 次数，全部出自现有内容，不另造词。
export function questObjectiveText(stage: QuestStageDef): string {
  const o = stage.objective;
  const locName = o.locationId ? locById(o.locationId)?.name ?? o.locationId : "";
  const at = locName ? `在「${locName}」` : "";
  switch (o.kind) {
    case "explore": return `${at}历际遇（结算事件） ${o.need} 回`;
    case "arrive": return `旅行抵达「${locName}」`;
    case "fight": return `${at}斗法获胜 ${o.need} 回`;
    case "cultivate": return `修炼 ${o.need} 回`;
    case "craft": return `${at}做副职营生 ${o.need} 回`;
    case "visit": return `登门拜访${o.npcId ? npcById(o.npcId)?.name ?? o.npcId : "故人"}`;
    case "breakthrough": return `突破成功 ${o.need} 回`;
    case "sectChore": return `${at}办宗门差事 ${o.need} 回`;
  }
}

// 阶段在任务图中的深度（自首阶段沿 next/分支边 BFS 的最短步数，
// 1 起）与全图最大深度——面板「第 X / N 阶段」展示用；分支汇合时
// 取最短路径。定义已经过加载自检（全可达、无环），查不到时兜 1。
export function questStageDepth(def: QuestDef, stageId: string): number {
  const first = def.stages[0];
  if (!first) return 1;
  const depth = new Map<string, number>([[first.id, 1]]);
  const queue: string[] = [first.id];
  while (queue.length > 0) {
    const cur = queue.shift() as string;
    const st = def.stages.find((s) => s.id === cur);
    if (!st) continue;
    const d = (depth.get(cur) ?? 1) + 1;
    const edges = st.branch ? st.branch.options.map((op) => op.next) : st.next !== undefined ? [st.next] : [];
    for (const e of edges) if (!depth.has(e)) { depth.set(e, d); queue.push(e); }
  }
  return depth.get(stageId) ?? 1;
}
export function questStageTotal(def: QuestDef): number {
  let max = 1;
  for (const s of def.stages) max = Math.max(max, questStageDepth(def, s.id));
  return max;
}

// 某条任务当前是否可接：本世未完成、不在进行中，且张贴处与每个
// 阶段的目标地点都已解锁（境界够得着）——与委托板 ensureCommis-
// sionBoard 的候选过滤同一口径，只是连环任务不存板面、按此派生。
export function questAvailable(c: Character, def: QuestDef): boolean {
  if (!c.quests) return false;
  if (c.quests.completedIds.includes(def.id)) return false;
  if (c.quests.active.some((a) => a.id === def.id)) return false;
  const boardLoc = locById(def.boardLocationId);
  if (!boardLoc || !locUnlocked(c, boardLoc)) return false;
  for (const s of def.stages) {
    if (!s.objective.locationId) continue;
    const loc = locById(s.objective.locationId);
    if (!loc || !locUnlocked(c, loc)) return false;
  }
  return true;
}

// 阶段完成结算（bumpQuests 内部）：阶段奖励即时到账并记推进日志；
// 带分支的阶段停在分支点等玩家抉择（actions-quests 的 branch）；
// 有 next 则切到下一阶段（计数清零、记新阶段文案）；两者皆无 =
// 终点阶段，全链走完、待回张贴处 claim 结算全链奖励。
function completeQuestStage(state: GameState, c: Character, a: ActiveQuest, def: QuestDef, stage: QuestStageDef): void {
  let rewardNote = "";
  if (stage.reward) {
    grantQuestReward(state, stage.reward);
    rewardNote = `阶段奖励到账：${questRewardText(stage.reward)}。`;
  }
  if (stage.branch) {
    a.awaitingBranch = true;
    pushLog(state, c.lifeNo, "quest", `🧭 连环任务阶段完成：「${def.title}」· ${stage.title}。${rewardNote}${stage.branch.prompt}（抉择在即——去连环任务面板上定夺，选哪条路，后面的阶段与结局都不同。）`);
    return;
  }
  if (stage.next !== undefined) {
    const nextStage = def.stages.find((s) => s.id === stage.next);
    a.stageId = stage.next;
    a.progress = 0;
    if (nextStage) {
      pushLog(state, c.lifeNo, "quest", `🧭 连环任务阶段完成：「${def.title}」· ${stage.title}。${rewardNote}下一阶段「${nextStage.title}」：${nextStage.text}（目标：${questObjectiveText(nextStage)}）`);
    }
    return;
  }
  a.done = true;
  const boardName = locById(def.boardLocationId)?.name ?? def.boardLocationId;
  pushLog(state, c.lifeNo, "quest", `🧭 连环任务走完：「${def.title}」的全部阶段都办妥了！${rewardNote}回「${boardName}」找发布人结算全链奖励（${questRewardText(def.finalReward)}），听听这桩事的结局。`);
}

// ---------- U-408 单轮目标：候选补齐 / 目标文案 / 进度推进 ----------

// 候选补齐（读档期派生处理，与委托板面补齐同口径）：无当前目标
// 时，候选须是配置表 candidateCount 个互不相同、定义存在的目标
// id——不满足即种子化洗牌整池重新抽（种子流 round-goal:candi-
// dates，与其他抽取互不干扰）；已有当前目标时只做失效兜底（定
// 义被删则清目标）。角色已陨落时不补（本世目标随轮回清空）。
export function ensureRoundGoalCandidates(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.roundGoal) return;
  const g = c.roundGoal;
  if (g.currentId) {
    if (!roundGoalById(g.currentId)) { g.currentId = ""; g.progress = 0; }
    else return;
  }
  const seen = new Set<string>();
  const valid = g.candidates.filter((id) => {
    if (!roundGoalById(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  if (valid.length === ROUND_GOALS.candidateCount) { g.candidates = valid; return; }
  const pool = ROUND_GOALS.goals.map((d) => ({ value: d.id, commonality: 1 }));
  const drawn: string[] = [];
  const rest = [...pool];
  while (drawn.length < ROUND_GOALS.candidateCount && rest.length > 0) {
    const id = weighted(rngForNext(state, "round-goal:candidates"), rest);
    drawn.push(id);
    const idx = rest.findIndex((e) => e.value === id);
    if (idx >= 0) rest.splice(idx, 1);
  }
  g.candidates = drawn;
}

// 单轮目标的一句人话（候选卡、进行中卡与推进日志共用）：目标类
// 型 + 次数/数量，全部出自配置表，不另造词。
export function roundGoalObjectiveText(def: RoundGoalDef): string {
  const o = def.objective;
  switch (o.kind) {
    case "explore": return `历际遇（结算事件） ${o.need} 回`;
    case "arrive": return `旅行抵达 ${o.need} 处地方`;
    case "fight": return `斗法获胜 ${o.need} 回`;
    case "cultivate": return `修炼 ${o.need} 回`;
    case "hidden": return `触发隐藏发现 ${o.need} 次`;
    case "ore": return `探索拾得矿石 ${o.need} 块`;
    case "page": return `学到残页功法 ${o.need} 门`;
    case "stonesGain": return `累计获得灵石 ${o.need}`;
  }
}

// 进度推进（本系统唯一的推进入口）：某个既有动作结算完毕后调用
// ——当前目标类型与 kind 相同才推进（stonesGain 按灵石增量计、
// 其余按次 +amount），封顶 need；未达时记推进日志（stonesGain 增
// 量来源太多太频，不逐笔记，只在达成时记）。达成瞬间：先清当前
// 目标再发奖（奖励的灵石增量会经 applyEffects 回到 stonesGain 推
// 进口，目标已清便不会自激、更不会重复发奖——奖励只发这一次），
// 奖励走任务引擎同一入口 grantQuestReward 落既有字段，随后补齐
// 新一轮候选、记达成日志，卡面即可再选新目标。调用点：探索/抵
// 达/斗法/修炼经 bumpQuests 的同一批钩子并行推进；隐藏发现
//（maybeHiddenDiscovery）、拾矿（maybeDropOre）、残页学会
//（maybeDropTechniquePage 等残页学会点）、灵石增量（applyEffects
// 的正增量）各自在结算点直调。本函数不参与任何动作的守卫判定：
// 目标只做引导，不锁、不拦任何动作，未完成无任何惩罚。
export function bumpRoundGoal(state: GameState, kind: RoundGoalKind, amount = 1): void {
  const c = state.character;
  if (!c || c.dead || !c.roundGoal) return;
  const g = c.roundGoal;
  if (!g.currentId) return;
  const def = roundGoalById(g.currentId);
  if (!def || def.objective.kind !== kind) return;
  g.progress = Math.min(def.objective.need, g.progress + Math.max(0, Math.floor(amount)));
  if (g.progress < def.objective.need) {
    if (kind !== "stonesGain") {
      pushLog(state, c.lifeNo, "goal", `🎯 本轮目标推进：「${def.title}」——${roundGoalObjectiveText(def)}，进度 ${g.progress}/${def.objective.need}。`);
    }
    return;
  }
  const rewardText = questRewardText(def.reward);
  g.currentId = "";
  g.progress = 0;
  g.completedCount += 1;
  grantQuestReward(state, def.reward);
  ensureRoundGoalCandidates(state);
  c.lastRoll = {
    label: `本轮目标达成·${def.title}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true,
    text: `「${def.title}」这一轮的心愿了了。额外奖励：${rewardText || "无"}——去地图页的「本轮目标」卡再定一个新目标吧。`,
  };
  pushLog(state, c.lifeNo, "goal", `🎯 本轮目标达成：「${def.title}」——${def.text}额外奖励到账：${rewardText}。`);
}

// 进度推进（本引擎唯一的推进入口）：某个既有动作结算完毕后调用
// ——命中「当前阶段目标类型 + 地点/NPC 参数」的进行中任务各 +1
// （封顶 need），每次推进与阶段切换都记日志。调用点都是既有结算
// 的尾巴，与 bumpCommissions / bumpTimedEvents 并行、互不影响，
// 不改任何既有结算数值：斗法获胜（resolveFight）、副职与锻造
// （doSimpleAction / forgeArtifact）、宗门差事（sect chore）、牌
// 堆事件结算（chooseOption 的事件分支，含路线事件节点与日常触
// 发；U-402 模式探索事件不绑地点、不推进）、修炼（doSimpleAct-
// ion cultivate）、旅行抵达（travel）、拜访（social visit 友好
// 分支）、突破成功（act breakthrough）。停在分支点或已走完的任
// 务不计数（先抉择/先结算）。
// ---------- 第 19 批 U-059 每世任务清单 ----------
// 降生时自配置池不放回抽 pickCount 条（种子流 life-tasks），定
// 义快照抄进条目；推进与连环任务共用同一批动作钩子（bumpQuests
// 入口先行调用本函数，两套系统并行、互不影响）；轮回结算时按
// 完成条数占比查奖励档（buildReincarnation）。
export function rollLifeTasks(state: GameState): LifeTaskEntry[] {
  const picks = randomSet(rngForNext(state, "life-tasks"), LEGACY_PATHS.lifeTasks.pickCount, LEGACY_PATHS.lifeTasks.pool);
  return picks.map((d) => ({ id: d.id, kind: d.kind, need: d.need, count: 0, label: d.label }));
}
export function bumpLifeTasks(state: GameState, kind: QuestObjectiveKind): void {
  const c = state.character;
  if (!c || c.dead || !c.lifeTasks) return;
  for (const t of c.lifeTasks) {
    if (t.kind !== kind || t.count >= t.need) continue;
    t.count += 1;
    if (t.count >= t.need) {
      pushLog(state, c.lifeNo, "goal", `📋 本世任务达成：「${t.label}」——本世清单又勾掉一条（已完成 ${c.lifeTasks.filter((x) => x.count >= x.need).length}/${c.lifeTasks.length}，轮回结算时按完成度发奖）。`);
    }
  }
}
// ---------- 第 19 批 U-053 镇族器物 · 每世授法 ----------
// 镇族铜镜在每世降生时落定：解锁少量传承（传承点 +perLife-
// LegacyPoints、轮回点 +perLifePoints，配置表）+ 授法（新世
// 尚无功法时，按配置顺序教第一门学得了的——无灵根只教体修；
// 镇族授法是传承通道，不受 U-046 出身功法池限制）。返回播报
// 文案（无器物时返回空串）。调用点与传家宝被动同层（构造尾
// 巴、命格/天赋落定之后）。
export function applyClanRelicBirth(state: GameState, next: Character): string {
  if (!state.clanRelicOwned) return "";
  const cfg = LEGACY_PATHS.clanRelic;
  next.legacyPoints += cfg.perLifeLegacyPoints;
  state.reincarnationPoints = (state.reincarnationPoints ?? 0) + cfg.perLifePoints;
  let teachNote = "";
  if (!next.techniqueId) {
    for (const tid of cfg.teachTechniqueIds) {
      const tech = techById(tid);
      if (!tech || techniqueBlockedByNoRoot(next, tech)) continue;
      next.techniqueId = tech.id;
      recordTechniqueLearned(state, next, tech.id);
      teachNote = `镜中残魂亲自授法：这一世你一睁眼，${cfg.name}便把《${tech.name}》送进了识海（已录入知识图鉴）——镇族器物授法，不问出身来路。`;
      break;
    }
  }
  return `🪞 镇族器物 · ${cfg.name}：${cfg.desc}这一世它照旧认你——解锁传承：传承点 +${cfg.perLifeLegacyPoints}、轮回点 +${cfg.perLifePoints} 已入账。${teachNote}`;
}

/**
 * 第 66 批 U-406：时光秘境阶段推进——与 bumpQuests 共用同
 * 一批动作钩子（复用 U-407 多阶段任务模型：目标类型、进
 * 度计数、阶段奖励走 grantQuestReward 同一通道）；未入境
 * 或已走完时不动作。未完成当前阶段不可跳阶段：只有当前
 * 阶段的目标被计数，阶段完成自动揭下一阶段、全程走完
 * 发通关大奖并落 done。
 */
export function bumpTimeGate(state: GameState, kind: QuestObjectiveKind, hook: { locationId?: string; npcId?: string } = {}): void {
  const c = state.character;
  if (!c || c.dead || !c.timeGate || c.timeGate.done) return;
  const tg = c.timeGate;
  const stage = DEEP_PATHS.timeGate.stages[tg.stageIdx];
  if (!stage) { tg.done = true; return; }
  const o = stage.objective;
  if (o.kind !== kind) return;
  if (o.locationId !== undefined && hook.locationId !== o.locationId) return;
  if (o.npcId !== undefined && hook.npcId !== o.npcId) return;
  tg.progress = Math.min(o.need, tg.progress + 1);
  if (tg.progress < o.need) {
    pushLog(state, c.lifeNo, "quest", `⏳ 时光秘境推进：「${stage.era}」· ${stage.title} —— 进度 ${tg.progress}/${o.need}。`);
    return;
  }
  if (stage.reward) grantQuestReward(state, stage.reward);
  const rewardNote = stage.reward ? `阶段奖励已入账（${questRewardText(stage.reward)}）。` : "";
  tg.stageIdx += 1;
  tg.progress = 0;
  const next = DEEP_PATHS.timeGate.stages[tg.stageIdx];
  if (next) {
    pushLog(state, c.lifeNo, "quest", `⏳ 时光秘境阶段完成：「${stage.era}」· ${stage.title}。${rewardNote}下一阶段「${next.era}」· ${next.title}：${next.text}`);
  } else {
    tg.done = true;
    grantQuestReward(state, DEEP_PATHS.timeGate.finalReward);
    pushLog(state, c.lifeNo, "quest", `⏳ 时光秘境通关：三个时代都走完了——青铜的火、黑暗的灯、未来的残骸，在你身后合成一条完整的路。${rewardNote}通关大奖已入账（${questRewardText(DEEP_PATHS.timeGate.finalReward)}）。时光门在你身后合上，这一世不会再开了（U-406）。`);
  }
}

export function bumpQuests(state: GameState, kind: QuestObjectiveKind, hook: { locationId?: string; npcId?: string } = {}): void {
  const c = state.character;
  if (!c || c.dead) return;
  // 第 19 批 U-059：本世任务清单与连环任务共用同一批动作钩子
  // ——推进口径独立于任务状态（无任务在身时清单照样推进）。
  bumpLifeTasks(state, kind);
  // 第 66 批 U-406：时光秘境阶段任务与连环任务共用同一批
  // 动作钩子（复用 U-407 多阶段任务模型）；U-469：成长路
  // 径经验同钩入账（修炼 → 体修路、斗法胜 → 夺宝路，业力
  // 深重时的斗法胜另记魔修路）——两套系统并行、互不影响，
  // 未入境/未选路径时逐字不变。
  bumpTimeGate(state, kind, hook);
  if (kind === "cultivate") noteGrowthPathXp(state, "body", 1);
  if (!c.quests) return;
  // U-408：单轮目标与连环任务共用同一批动作钩子——探索/抵达/斗法/
  // 修炼四类在推进任务之前先推进本轮目标（两套系统并行、互不影响）。
  if (kind === "explore" || kind === "arrive" || kind === "fight" || kind === "cultivate") bumpRoundGoal(state, kind, 1);
  for (const a of c.quests.active) {
    if (a.done || a.awaitingBranch) continue;
    const def = questById(a.id);
    if (!def) continue;
    const stage = def.stages.find((s) => s.id === a.stageId);
    if (!stage) continue;
    const o = stage.objective;
    if (o.kind !== kind) continue;
    if (o.locationId !== undefined && hook.locationId !== o.locationId) continue;
    if (o.npcId !== undefined && hook.npcId !== o.npcId) continue;
    a.progress = Math.min(o.need, a.progress + 1);
    if (a.progress < o.need) {
      pushLog(state, c.lifeNo, "quest", `🧭 连环任务推进：「${def.title}」· ${stage.title} —— ${questObjectiveText(stage)}，进度 ${a.progress}/${o.need}。`);
    } else {
      completeQuestStage(state, c, a, def, stage);
    }
  }
}

// ---------- U-390 日常委托事件池：按月刷新 / 触发查询 / 办妥结算 ----------

// 日常委托的一句人话（板面与日志共用）：发布方 + 委托引用的际遇 +
// 触发地点。事件名与地点名都出自现有内容，不另造词。
export function dailyObjectiveText(def: DailyCommissionDef): string {
  const ev = EVENTS.find((e) => e.id === def.eventId);
  const locName = locById(def.locationId)?.name ?? def.locationId;
  return `去「${locName}」历「${ev?.title ?? def.eventId}」这桩际遇`;
}

// 本批是否仍在有效期内（U-611 累计月份口径）：已刷新过（batchMonth
// >= 0）且累计月份自本批刷新起推进未满配置表刷新间隔。respond 的
// 下发守卫与 dailyPendingHere 的触发守卫共用此口径——内存中的批次
// 一旦过期（行动推进了月份、读档刷新还没跑），两处都不认它。
export function dailyBatchIsCurrent(c: Character): boolean {
  const ds = c.dailyCommissions;
  if (!ds) return false;
  return ds.batchMonth >= 0 && c.totalMonths - ds.batchMonth < DAILY_COMMISSIONS.refreshIntervalMonths;
}

// U-611 旧存档时钟对齐（读档时调用，见 loadState，须在 ensureDaily-
// Board 之前）：U-611 之前日常委托的刷新标记是 dayAge（本批刷新时
// 的角色年龄，按岁刷新），新口径是 batchMonth（本批刷新时的累计
// 月份，按月刷新）。对齐按「当前批次保全」：旧存档已刷出的这一批
// 原样保留，batchMonth 对齐到当前累计月份——本批自此刻起按新节律
// 计时，推进满刷新间隔才换下一批；不得一读档就把当前批次刷掉、
// 更不得按「相差多少岁」连刷多批。旧口径下从未刷新过（dayAge=-1）
// 的保持未刷新态（batchMonth=-1），由 ensureDailyBoard 刷出第一
// 批。已是新口径的存档（带 batchMonth）原样不动；本函数只换时钟
// 字段，不抽新批、不动计数。换算结果随本次读档之后任一动作的存
// 档持久化。
export function migrateDailyClock(state: GameState): void {
  const c = state.character;
  if (!c || !c.dailyCommissions) return;
  const ds = c.dailyCommissions as DailyState & { dayAge?: unknown };
  if (typeof ds.batchMonth === "number" && Number.isFinite(ds.batchMonth)) {
    // 已是新口径：只清掉可能残留的旧字段，不动批次与计时。
    if ("dayAge" in ds) delete ds.dayAge;
    return;
  }
  const old = typeof ds.dayAge === "number" && Number.isFinite(ds.dayAge) ? ds.dayAge : -1;
  ds.batchMonth = old >= 0 ? c.totalMonths : -1;
  delete ds.dayAge;
}

// 按月刷新（读档时调用，见 loadState；降生时亦调用，旅行抵达尾巴
// 在推进旅行月份后亦调用）：本批仍在有效期内不动（间隔内反复读
// 档不换批）；累计月份自本批刷新起推进满配置表 refreshInterval-
// Months 即整批刷新——刷新时 batchMonth 直接对齐到当前累计月份，
// 故一次行动跨多个月也最多刷新一批。候选 = 目标地点已解锁（境界
// 够得着）的日常委托，种子化不放回抽 batchSize 条。上批未办妥的
// 委托随旧批一并作罢：不惩罚、不动声望、不记失败数（与 U-389 的
// 过期结算明确不同），只在编年史里留一句刷新痕（首次刷新
// batchMonth=-1 不留痕，免得降生日志被刷屏——降生时本批即以当前
// 累计月份刷出，见 actions-life）。角色已陨落时不刷新：本世日常
// 委托随轮回清空，不跨世处理。
export function ensureDailyBoard(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.dailyCommissions) return;
  const ds = c.dailyCommissions;
  if (dailyBatchIsCurrent(c)) return;
  const hadBatch = ds.batchMonth >= 0 && ds.pending.length > 0;
  const undone = ds.pending.length - ds.doneIds.length;
  ds.batchMonth = c.totalMonths;
  ds.doneIds = [];
  ds.pending = [];
  const pool = DAILY_COMMISSIONS.commissions.filter((d) => {
    const loc = locById(d.locationId);
    return !!loc && locUnlocked(c, loc);
  });
  while (ds.pending.length < DAILY_COMMISSIONS.batchSize && pool.length > 0) {
    const picked = weighted(rngForNext(state, "daily:board"), uniformTable(pool));
    if (!picked) break;
    ds.pending.push(picked.id);
    pool.splice(pool.indexOf(picked), 1);
  }
  if (hadBatch) {
    pushLog(state, c.lifeNo, "daily", undone > 0
      ? `🌅 新的一月，天庭朋友圈与地府委托又刷新了一批日常委托——上月没办妥的 ${undone} 件就此作罢，不记过、不罚没，新一批已挂在各处地点，进门即触发。`
      : `🌅 新的一月，天庭朋友圈与地府委托又刷新了一批日常委托，进门即触发、办妥当场结清。`);
  }
}

// 当前地点本批可触发的日常委托（进入地点即触发的查询口径）：本批
// 待办里、尚未办妥、且地点正是当前地点的第一条。无则 undefined。
// 触发本身（把事件摆成待决事件）在 actions-play 的旅行结算尾巴里
// 做——摆事件要走 presentDeckEvent 的牌堆口径，那是 play 层的事。
export function dailyPendingHere(state: GameState): DailyCommissionDef | undefined {
  const c = state.character;
  if (!c || c.dead || !c.dailyCommissions) return undefined;
  const ds = c.dailyCommissions;
  if (!dailyBatchIsCurrent(c)) return undefined;
  for (const id of ds.pending) {
    if (ds.doneIds.includes(id)) continue;
    const def = dailyCommissionById(id);
    if (def && def.locationId === c.locationId) return def;
  }
  return undefined;
}

// 办妥结算（chooseOption 在日常委托触发的待决事件掷骰成功时调
// 用）：把委托移入本批已办妥、当场发放配置表奖励（applyEffects 既
// 有结算链：天庭的稀有材料是灵石/修为等资源、地府的前世线索是记
// 忆碎片 shard，汇入 Q16 前世之谜），并记一笔日志。失败不调用本
// 函数：委托仍留在本批待办里（际遇已出牌堆，本批内不再触发，下
// 批刷新换新）。不走
// 声望（applyReputation）、不回板结算——与 U-388/U-389 明确分开。
// 返回奖励文案（供日志引用）；委托不在本批待办里时返回空串不结算。
export function completeDailyCommission(state: GameState, dailyId: string): string {
  const c = state.character;
  if (!c || c.dead || !c.dailyCommissions) return "";
  const ds = c.dailyCommissions;
  const def = dailyCommissionById(dailyId);
  if (!def || !ds.pending.includes(dailyId) || ds.doneIds.includes(dailyId)) return "";
  ds.doneIds.push(dailyId);
  ds.completedCount += 1;
  applyEffects(state, def.reward);
  const rewardText = formatEffectGains(def.reward);
  pushLog(state, c.lifeNo, "daily", `${def.source === "heaven" ? "🌤️" : "🌙"} 日常委托办妥：「${def.title}」——${def.issuer}的委托就此结清，当场兑付${rewardText ? `：${rewardText}` : ""}（本世已办妥日常委托 ${ds.completedCount} 件）。`);
  return rewardText;
}

// ---------- U-391 地点签到：奖励文案 / 到达触发结算 ----------

// 签到奖励的一句人话（板面与日志共用）：按配置的三类奖励各表述
// 一次——灵石走既有 formatEffectGains；功法/法宝写明名号，并注明
// 槽位已占时的折作口径（fallback 的具体数值在配置里，文案只点明
// 「折作」这一规则、数值以结算日志为准）。
export function signInRewardText(def: SignInSpotDef): string {
  const r = def.reward;
  if (r.kind === "stones") return formatEffectGains(r.effect);
  if (r.kind === "technique") {
    const t = techById(r.techniqueId);
    return `功法「${t?.name ?? r.techniqueId}」（${t?.desc ?? ""}已在修习功法时折作参悟结算）`;
  }
  const a = ARTIFACTS.find((x) => x.id === r.artifactId);
  return `法宝「${a?.name ?? r.artifactId}」（${a?.desc ?? ""}已有本命法宝时折作灵石结算）`;
}

// U-392：故地重游小奖的一句人话（板面展示用）：按签到点所在档位
// 取配置 tiers 的 revisit——本世已签过的地点再次抵达时只发这份
// 小奖，大奖不再重发。
export function signInRevisitText(def: SignInSpotDef): string {
  const td = signInTierDef(def.tier);
  return `${td.label}档小奖：${formatEffectGains(td.revisit)}`;
}

// 到达触发结算（旅行抵达尾巴与读档时调用，见 actions-play 的
// travel 与 loadState）：当前地点是签到点、角色没陨落——满足才结
// 算：即到即得，无接取、无时限、无掷骰。分两种情形：
// - 本世还没签过（U-391 大奖）：按配置当场发奖并记一笔签到日志，
//   同时把该点记入跨世签到图鉴（U-392 收集进度，首次收录在日志
//   里注明图鉴进度）。奖励三类各走既有字段：
//   - 灵石：applyEffects(effect)（与委托/日常奖励同一结算链，吃
//     既有天赋修正，与其余一次性奖励口径一致；不吃地点衰减——
//     签到不是本地点经营收益）；
//   - 功法：功法槽（techniqueId）空着才学会这门功法（此后修炼按
//     其 bonusPct 结算，与传承点赎回的功法同一字段）；已在修习
//     功法则不替换，按配置 fallback 折作参悟结算（applyEffects）；
//   - 法宝：本命法宝槽（artifactId）空着才认主这件法宝（走统一
//     赋予入口 grantArtifact，U-618 门槛对齐与降生赋予同一口径）；已有本
//     命法宝则不替换，按配置 fallback 折作灵石结算（applyEffects）。
// - 本世已签过（U-392 故地重游）：大奖不再重发，只按所在档位发
//   配置 tiers 的小奖（revisit，走同一 applyEffects 链、不吃地点
//   衰减）并记一笔图鉴日志。小奖只在旅行抵达时发（viaTravel）：
//   读档期调用（loadState）站在已签地点上不发——否则反复打开页
//   面即可刷奖；旅行本身耗时一年、往返有寿元成本，是天然节流。
// 返回是否发生了结算（大奖或小奖；不结算时状态一字不动）。
export function settleSignInHere(state: GameState, viaTravel = false): boolean {
  const c = state.character;
  if (!c || c.dead || !c.signIns) return false;
  const def = signInByLocation(c.locationId);
  if (!def) return false;
  if (c.signIns.done.includes(def.id)) {
    if (!viaTravel) return false;
    const td = signInTierDef(def.tier);
    applyEffects(state, td.revisit);
    pushLog(state, c.lifeNo, "signin", `📖 签到图鉴 · 故地重游：「${def.title}」——此地本世已签到、图鉴在册，大奖不再重发；故地重游，只得${td.label}档小奖：${formatEffectGains(td.revisit)}（图鉴已收录 ${state.signInCodex.length}/${SIGN_INS.spots.length} 处）。`);
    return true;
  }
  const r = def.reward;
  let gained: string;
  if (r.kind === "stones") {
    applyEffects(state, r.effect);
    gained = `得${formatEffectGains(r.effect)}`;
  } else if (r.kind === "technique") {
    const t = techById(r.techniqueId);
    // U-627：无灵根硬分流——签到功法是引气类时学不了，明示原因
    // 并按既有 fallback 折作参悟结算（奖励不落空、口径与槽位已
    // 占时一致）。
    if (t && techniqueBlockedByNoRoot(c, t)) {
      applyEffects(state, r.fallback);
      gained = `无灵根，无法引气——功法「${t.name}」是引气类功法，你天生感应不到灵气，学不了；此番签到折作参悟：${formatEffectGains(r.fallback)}`;
    } else if (t && techniqueBlockedByOrigin(c, t)) {
      // 第 19 批 U-046：出身功法池外——明示原因并同口径折作参悟。
      applyEffects(state, r.fallback);
      gained = `出身所限——功法「${t.name}」不在你这一世「${originPoolNameOf(c)}」的功法池里，来路不同、学不到它；此番签到折作参悟：${formatEffectGains(r.fallback)}`;
    } else if (t && techniqueBlockedBySchool(c, t)) {
      // 第 30 批 U-159：流派功法池外（他派功法）——同口径折作参悟。
      applyEffects(state, r.fallback);
      gained = `流派所限——功法「${t.name}」是「${schoolOfTechnique(t.id)?.name ?? "他派"}」的功法，你这一世修的是「${schoolPoolNameOf(c)}」，门户不同、学不到它；此番签到折作参悟：${formatEffectGains(r.fallback)}`;
    } else if (!c.techniqueId && t) {
      c.techniqueId = t.id;
      // U-086：学会当刻收录知识图鉴；图鉴已有此功法 = 重学，起
      // 始熟练度与涨幅加成由 recordTechniqueLearned 落定，文案明示。
      const learnInfo = recordTechniqueLearned(state, c, t.id);
      gained = learnInfo.relearned
        ? `重学功法「${t.name}」（${t.desc}）——此功法已载于知识图鉴，前世参悟犹在：本世自${techLayerText(t, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%（精通印记·${imprintLabelFor(learnInfo.imprint)}，强度 ${imprintTextFor(learnInfo.imprint)}/100）`
        : `学会功法「${t.name}」（${t.desc}），已录入知识图鉴——学会即永久解锁，轮回不清空`;
    } else {
      applyEffects(state, r.fallback);
      gained = `已在修习功法，不再另学——此番签到折作参悟：${formatEffectGains(r.fallback)}`;
    }
  } else {
    const a = ARTIFACTS.find((x) => x.id === r.artifactId);
    if (!c.artifactId && a) {
      // U-618：认主走统一赋予入口——境界未达门槛时法宝封存（留
      // 在栏位、加成不生效），日志与签到文案都写明门槛与解封条件。
      const sealed = grantArtifact(state, c, a);
      const gate = artifactGate(state, c);
      gained = sealed
        ? `得法宝「${a.name}」（${a.desc}）——但此宝需${gate.minRealmName}境方能认主，当前境界不足，法宝封存暂不可用，境界达到后自动解封`
        : `得法宝「${a.name}」（${a.desc}）`;
    } else {
      applyEffects(state, r.fallback);
      gained = `已有本命法宝在身，这件遗宝不再认主——此番签到折作：${formatEffectGains(r.fallback)}`;
    }
  }
  c.signIns.done.push(def.id);
  c.signIns.count += 1;
  // U-392：签到当刻记入跨世图鉴（首次收录才追加；本世已签列表与
  // 图鉴清单自此同步，loadState 的并入兜底只覆盖旧存档）。
  const codexNew = !state.signInCodex.includes(def.id);
  if (codexNew) state.signInCodex.push(def.id);
  pushLog(state, c.lifeNo, "signin", `📍 地点签到：「${def.title}」——${def.text}【签到所得】${gained}（本世已签到 ${c.signIns.count} 处${codexNew ? `；📖 签到图鉴新收录此地，图鉴收集 ${state.signInCodex.length}/${SIGN_INS.spots.length}` : ""}）。`);
  return true;
}

// ---------- U-393 封印之蛋：探索拾取 / 集齐换线索 ----------

// U-422：随机埋点遗藏的模糊线索文案——按线索档位（clueTier）分
// 三级精度拼装，全程只用配置表的方位/类别/地标素材，绝不出现
// 地点名（素材本身的防泄底由 content.ts 加载自检逐字把关）：
// - 0 档（初始）：只有大致方位 + 地点类别——知道在哪一带、是
//   什么样的地方，具体哪处地点要玩家自己去那一带逐处探索；
// - 1 档（挖掘失败一次后）：补上埋点左近的地标特征；
// - 2 档（失败两次及以上）：地标 + 「静心细察必能寻见」的近锁
//   定表述（与察觉概率升满 100% 的机制口径一致）。
// 埋点落在当前角色境界未达的锁定地点（locUnlocked 为假）时，
// 另附一行明示：那一带如今还踏入不得、线索先记下——方位本身
// 就是方向提示（如「极北苦寒之境」），避免玩家对着一条永远到
// 不了的线索无声死路。无角色（结算预览等）时不附此行。
export function cacheClueText(state: GameState, b: BuriedTreasure): string {
  const clue = cacheClueAt(b.locationId);
  if (!clue) return "前世感应渺茫，只知道有一处遗藏埋在世间某处——去各处探索，或许能撞见埋点。";
  const tier = cacheClueTierOf(b.clueTier);
  let text: string;
  if (tier >= 2) {
    text = `感应已近乎锁定：${clue.region}，${clue.terrain}，埋点就在${clue.feature}左近——到那一带探索，静心细察必能寻见埋点，只剩掘开时的一道判定。`;
  } else if (tier === 1) {
    text = `一次挖掘落空后，感应清晰了些：${clue.region}，${clue.terrain}，埋点就在${clue.feature}左近——到那一带探索细察，察觉埋点后再掘。`;
  } else {
    text = `前世感应只指向大致方位：${clue.region}，${clue.terrain}——埋点究竟在哪一处，还得亲自去那一带探索细察，察觉埋点后才能开挖。`;
  }
  const c = state.character;
  const loc = locById(b.locationId);
  if (c && loc && !locUnlocked(c, loc)) {
    text += "（只是那一带以你如今的境界还踏入不得——线索先记下，待境界到了再循着方位去寻。）";
  }
  return text;
}

// 既有前世遗藏的线索键（同一处遗藏只被线索指一次，取回后键留在
// 记录里无妨——同键的遗藏不会再出现）。
function buriedClueKey(b: BuriedTreasure): string {
  return `${b.buriedLife}:${b.treasureId}:${b.locationId}`;
}

// 集齐换线索：累计拾取数每跨过一个 clueThreshold 的倍数，换出一条
// 前世遗藏线索。线索只提示遗藏地点、不直接发奖励：
// - 优先指向一处真实存在的既有前世遗藏（往世埋下、本世尚未取回
//   且还没被线索指过的）——线索把它的埋藏地点点明，玩家仍须亲自
//   去该地点探索、走既有 buried_find 取回链，奖励一分不少也一分
//   不多地按既有遗藏口径在取回时才结算；
// - 没有可指的既有遗藏时，封印共鸣标出一处「无主前世遗藏」的方
//   位（state.sealedEggs.revealed）：宝物从既有遗藏池（TREASURES）
//   种子化取一、地点从现有地点里种子化取一，只记方位不发东西；
//   已有未取回的无主遗藏时，新线索仍指向它（方位不变、不重复埋）。
// 线索文本只写地点与来历，不写宝物名号与内容（那要到了现场才知晓）。
export function maybeGrantSealedEggClue(state: GameState): void {
  const c = state.character;
  const se = state.sealedEggs;
  if (!c || !se) return;
  const threshold = SEALED_EGGS.clueThreshold;
  while (Math.floor(se.totalFound / threshold) > se.clues.length) {
    const target = state.buried.find((b) => b.buriedLife !== c.lifeNo && !se.cluedBuried.includes(buriedClueKey(b)));
    if (target) {
      se.cluedBuried.push(buriedClueKey(target));
      const text = `第${target.buriedLife}世埋下的一处前世遗藏，就在「${target.locationName}」——封印纹路的共鸣指向那里。线索只指方向：宝物还埋在原处，去那里探索，自能取回。`;
      se.clues.push({ locationId: target.locationId, locationName: target.locationName, source: "buried", text });
      pushLog(state, c.lifeNo, "treasure", `🧭 前世遗藏线索（第 ${se.clues.length} 条）：集齐 ${threshold} 枚封印之蛋，蛋身封印共鸣——${text}`);
      recordClue(state, "egg", `封印之蛋线索 · ${target.locationName}`, text, target.locationName);
      continue;
    }
    let rv = se.revealed;
    if (!rv) {
      const rng = rngForNext(state, "egg:clue-cache");
      const tr = TREASURES[rng.int(0, TREASURES.length - 1)];
      const loc = LOCATIONS[rng.int(0, LOCATIONS.length - 1)];
      if (!tr || !loc) return;
      rv = { treasureId: tr.id, treasureName: tr.name, locationId: loc.id, locationName: loc.name };
      se.revealed = rv;
    }
    const text = `一处无主的前世遗藏在「${rv.locationName}」沉睡多年，封印共鸣替你标出了方位。线索只指方向：宝物尚未出土，去那里探索，自能寻见取回。`;
    se.clues.push({ locationId: rv.locationId, locationName: rv.locationName, source: "cache", text });
    pushLog(state, c.lifeNo, "treasure", `🧭 前世遗藏线索（第 ${se.clues.length} 条）：集齐 ${threshold} 枚封印之蛋，蛋身封印共鸣——${text}`);
    recordClue(state, "egg", `封印之蛋线索 · ${rv.locationName}`, text, rv.locationName);
  }
}

// 探索拾取（探索动作在待决事件守卫之后、寻仇/遗藏/路线三支之前调
// 用，见 actions-play 的 act explore）：当前地点埋有尚未拾得的封
// 印之蛋时，按配置 chancePct 种子化掷一次出现判定（种子 op
// egg:spawn）；现身即当场拾取、记入跨世收集进度，并顺带结算集齐
// 换线索（maybeGrantSealedEggClue）。拾取不占待决事件槽位、不改
// 探索其余三支的触发与结算顺序，蛋也不进丹药囊、不占任何格子。
// 本地点没有蛋或蛋已拾得时不掷骰（不消耗随机序列）、不留痕。
export function maybeFindSealedEgg(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || !state.sealedEggs) return false;
  const def: SealedEggDef | undefined = sealedEggAtLocation(c.locationId);
  if (!def) return false;
  if (state.sealedEggs.found.includes(def.id)) return false;
  // U-617：寻踪类法宝（灵犀角）感应封印之气——现身概率按配置加
  // 百分点；无此 fx 时概率与改前逐字一致（同一颗骰、同一流）。
  const eggFx = activeArtifactFx(state, c);
  const eggChancePct = SEALED_EGGS.chancePct + (eggFx?.eggChanceAdd ?? 0);
  if (!rngForNext(state, "egg:spawn").chance(eggChancePct / 100)) return false;
  state.sealedEggs.found.push(def.id);
  state.sealedEggs.totalFound += 1;
  const locName = locById(def.locationId)?.name ?? def.locationId;
  pushLog(state, c.lifeNo, "treasure", `🥚 封印之蛋：${def.text}你拾起「${def.name}」——蛋身温润，封印纹路微微发亮（「${locName}」收集进度 ${state.sealedEggs.totalFound}/${SEALED_EGGS.eggs.length}；封印之蛋只记收集，不占丹药囊格子）。`);
  maybeGrantSealedEggClue(state);
  return true;
}

// 第 21 批 U-083：每世失物掷定（降生落定时由 reincarnate 调
// 用）——自配置失物清单里种子化掷一件（种子流 "lost-item"），
// 优先从未找回过的里掷（先拼新段），全找回过后才从全表重
// 掷（重掷件找回只给奖励、不再拼段）。第一世不掷（无前世可
// 丢、reincarnate 不调用本函数）。
export function rollLostItemForLife(state: GameState): LostItemDef | null {
  const items = MEMORY_ANCHORS.lostItems.items;
  const found = state.identityFound ?? [];
  const fresh = items.filter((i) => !found.includes(i.id));
  const pool = fresh.length > 0 ? fresh : items;
  if (pool.length === 0) return null;
  return weighted(rngForNext(state, "lost-item"), uniformTable(pool)) ?? pool[0] ?? null;
}

// 第 21 批 U-083：失物找回（探索动作在封印之蛋之后调用，见
// actions-play 的 act explore）——本世失物未找回且正身处其藏
// 处时，按配置 findChancePct 种子化掷一次（种子流 "lost-
// item:find"）；命中即找回：发配置奖励（传承点入角色账、轮
// 回点入跨世池）、首次找回记一段前世身份（identityFound，
// 只拼段不给主线碎片——碎片总数 9 枚的口径一字不动），并记
// 找回日志。不在本藏处/已找回/无失物时不掷骰、不留痕。
export function maybeFindLostItem(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || !c.lostItemId || c.lostItemFound) return false;
  const def = lostItemById(c.lostItemId);
  if (!def || def.locationId !== c.locationId) return false;
  if (!rngForNext(state, "lost-item:find").chance(MEMORY_ANCHORS.lostItems.findChancePct / 100)) return false;
  c.lostItemFound = true;
  c.legacyPoints += def.legacyPoints;
  state.reincarnationPoints += def.reincarnationPoints;
  const firstTime = !(state.identityFound ?? []).includes(def.id);
  if (firstTime) (state.identityFound ??= []).push(def.id);
  const total = MEMORY_ANCHORS.lostItems.items.length;
  const foundCount = (state.identityFound ?? []).length;
  pushLog(state, c.lifeNo, "treasure", `🧳 失物找回：${def.text}——你把「${def.name}」拾了起来，传承点 +${def.legacyPoints}、轮回点 +${def.reincarnationPoints}。${firstTime ? `一段前世身份随之拼了回来（${foundCount}/${total}）：${def.identityText}` : "这一件前世已经拼回过身份了，这一世再找回，只得奖励、不重复拼段。"}${firstTime && foundCount >= total ? "——六件失物尽数找回，完整的前世身份，终于拼齐了。" : ""}`);
  return true;
}

// ---------- U-396 按地点排布事件掉落：功法残页结算 ----------

// 探索事件掉落结算（chooseOption 的牌堆事件主分支在成败结算之后、
// 成功时调用，见 actions-play；U-399 修正后安静一步分支同样独立
// 调用本掷——探索附带钩子每次探索都掷、不受密度命中与否影响）：当前地点在掉落表里有一行时，按
// 配置 chancePct 种子化掷一次掉落判定（种子 op drop:page）——这
// 一掷在事件结算之外，不改事件的触发概率、难度与成败收益。命中
// 即得该地点定死的功法残页，结算复用既有功法字段（与 U-391 签
// 到功法同一口径）：
// - 功法槽（techniqueId）空着：学会这门功法，此后修炼按其
//   bonusPct 结算（与传承点赎回的功法同一字段）；
// - 已在修习功法：残页不再另学，按所在品质档的 fallback 折作参
//   悟结算（applyEffects 既有链）——修的正是这门时文案作「同页
//   参悟」，修的是别门时作「折作参悟」，数值同为配置 fallback。
// 本地点不在掉落表里时不掷骰（不消耗随机序列）、不留痕。残页不
// 进丹药囊、不占任何格子，掉落不设每世上限（每次成功际遇独立一
// 掷，与配置概率一致）。返回是否掉落命中。
export function maybeDropTechniquePage(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  const drop = locationDropAt(c.locationId);
  if (!drop) return false;
  const tech = techById(drop.techniqueId);
  if (!tech) return false;
  // U-050 新手期保底：前 ROOKIE_GUARANTEE.maxLifeNo 世内、尚无
  // 功法且本世还没领过保底的角色，在有残页掉落的地点探索时必
  // 出「可用」功法残页——不掷概率（不消耗 drop:page 随机流）；
  // 无灵根学不了的引气类残页不算可用（不触发保底、照常掷点走
  // 折作参悟口径），保底在学会当刻记账（rookiePageLife），每世
  // 至多一次。其余情形与改前逐字一致。
  const rookie = c.lifeNo <= ROOKIE_GUARANTEE.maxLifeNo && !c.techniqueId && c.rookiePageLife !== c.lifeNo && !techniqueBlockedByNoRoot(c, tech) && !techniqueBlockedByOrigin(c, tech);
  // U-439：遗迹开启世地点掉落更易出——命中概率经 eraDropChancePct 放大（其余世原概率）。
  if (!rookie && !rngForNext(state, "drop:page").chance(eraDropChancePct(c, LOCATION_DROPS.chancePct) / 100)) return false;
  const td = dropTierDef(drop.tier);
  const locName = locById(c.locationId)?.name ?? c.locationId;
  // U-627：无灵根硬分流——残页是引气类功法时学不了，明示原因
  // 并按所在品质档 fallback 折作参悟（与槽位已占口径一致）。
  if (techniqueBlockedByNoRoot(c, tech)) {
    applyEffects(state, td.fallback);
    pushLog(state, c.lifeNo, "treasure", `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。无灵根，无法引气：这门引气类功法你天生感应不到灵气、学不了，残页只得折作参悟：${formatEffectGains(td.fallback)}（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
    return true;
  }
  // 第 19 批 U-046：出身功法池外——明示原因并同口径折作参悟
  // （池外残页不算新手保底的「可用」功法，rookie 已先行排除）。
  if (techniqueBlockedByOrigin(c, tech)) {
    applyEffects(state, td.fallback);
    pushLog(state, c.lifeNo, "treasure", `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。出身所限：这门功法不在你这一世「${originPoolNameOf(c)}」的功法池里，来路不同、学不到它，残页只得折作参悟：${formatEffectGains(td.fallback)}（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
    return true;
  }
  // 第 30 批 U-159：流派功法池外（他派功法）——同口径折作参悟
  // （他派残页同样不算新手保底的「可用」功法，rookie 已先行排除）。
  if (techniqueBlockedBySchool(c, tech)) {
    applyEffects(state, td.fallback);
    pushLog(state, c.lifeNo, "treasure", `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。流派所限：这门功法是「${schoolOfTechnique(tech.id)?.name ?? "他派"}」的功法，你这一世修的是「${schoolPoolNameOf(c)}」，门户不同、学不到它，残页只得折作参悟：${formatEffectGains(td.fallback)}（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
    return true;
  }
  if (!c.techniqueId) {
    // U-340 领悟失败：灵根与残页功法五行不适配时，参悟有配置概
    // 率领悟失败——残页化作参悟（按所在品质档 fallback 结算，
    // 与学不了/槽占口径一致），功法没有学会、图鉴不收录，下次
    // 拾得同页可再试。新手保底送达的残页不掷此骰（保底 = 必出
    // 可用功法的承诺，不被适配概率吞掉）。掷骰走独立种子流
    // （drop:affinity），只在不适配且非保底时才掷。
    if (!rookie && techAffinityFor(c, tech) === "mismatch" && rngForNext(state, "drop:affinity").chance(COMBAT_ARTS.affinity.mismatchLearnFailPct / 100)) {
      applyEffects(state, td.fallback);
      pushLog(state, c.lifeNo, "treasure", `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。你的灵根是${c.rootName}，与此功的${tech.element}行路数相冲，参悟半日只觉经脉滞涩——领悟失败，残页只得折作参悟：${formatEffectGains(td.fallback)}（灵根不适配：功法修正减半、初学有 ${COMBAT_ARTS.affinity.mismatchLearnFailPct}% 领悟失败，见功法页适配标注；此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
      return true;
    }
    c.techniqueId = tech.id;
    // U-050：保底送达的残页在学会当刻记账（本世不再触发保底），
    // 两条学会日志尾部统一带保底注文。
    if (rookie) c.rookiePageLife = c.lifeNo;
    const rookieNote = rookie ? `（新手期保底：前 ${ROOKIE_GUARANTEE.maxLifeNo} 世内尚无功法者，际遇必出可用功法——这一页由保底送达，不经概率掷点，每世至多一次。）` : "";
    // U-086：学会当刻收录知识图鉴；图鉴已有 = 重学（起始熟练度
    // 与涨幅加成由 recordTechniqueLearned 落定，日志明示）。
    const learnInfo = recordTechniqueLearned(state, c, tech.id);
    // U-408：残页学会一门功法是单轮目标的一种可观测钩子（折作
    // 参悟/无灵根学不了不算学会，不推进）。
    bumpRoundGoal(state, "page", 1);
    pushLog(state, c.lifeNo, "treasure", learnInfo.relearned
      ? `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）。这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%（精通印记·${imprintLabelFor(learnInfo.imprint)}，强度 ${imprintTextFor(learnInfo.imprint)}/100；此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。${rookieNote}`
      : `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）残页入手、就地参悟，你学会了这门功法，并录入知识图鉴——学会即永久解锁，轮回不清空（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。${rookieNote}`);
  } else {
    applyEffects(state, td.fallback);
    const same = c.techniqueId === tech.id;
    pushLog(state, c.lifeNo, "treasure", `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——「${tech.name}」的失传篇页。${same ? "这门功法你已在修习，同页对照、别有会心，残页化作参悟" : "你已在修习功法，残页不再另学，折作参悟"}：${formatEffectGains(td.fallback)}（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
  }
  return true;
}

// ---------- U-464 探索拾矿 ----------

// 际遇办妥之后（与 U-396 功法残页掉落并列的一掷，独立种子流 drop:ore、
// 互不干扰；U-399 修正后安静一步分支同样独立调用本掷）：按配置表 forge.json 的 dropChancePct 掷一次，命中则按
// 各阶 dropWeight 加权拾得一块矿石入 ores——矿石的两条来源之一（另
// 一条是坊市购买），不凭空发放：没命中就什么都不发生。阶位不看地点
// （矿脉无处不在、高阶权重低），拾得只记持有数，不占任何格子。返
// 回是否拾得。
export function maybeDropOre(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  // U-439：遗迹开启世拾矿概率经 eraDropChancePct 放大（其余世原概率）。
  if (!rngForNext(state, "drop:ore").chance(eraDropChancePct(c, FORGE.dropChancePct) / 100)) return false;
  const tier = weighted(rngForNext(state, "drop:ore-tier"), FORGE.tiers.map((t) => ({ value: t, commonality: t.dropWeight })));
  c.ores[tier.id] = oreCountFor(c, tier.id) + 1;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  pushLog(state, c.lifeNo, "treasure", `⛏️ 探索拾矿：在「${locName}」的际遇余烬里，你拾得一块${tier.tier}阶矿石「${tier.name}」（现有 ${c.ores[tier.id]} 块）——可去修炼宗门页的锻造台以此锻造法宝，或留着待用。`);
  // U-408：拾矿是单轮目标的一种可观测钩子。
  bumpRoundGoal(state, "ore", 1);
  return true;
}

// ---------- U-402 随机探索：模式子池抽取与材料附赠结算 ----------

// 从某一类随机探索子池里抽一桩际遇（种子流 random-explore:<类>，
// 按 commonality 权重抽取，与事件池同一把稀有度尺）：沿用探索
// 「避开最近 3 个事件」的优化——最近遇过的事件先避开，池里其余
// 不够时才放回。模式池与地点牌堆完全分开：不读 eventDeck、不占
// 牌堆名额，抽到的事件也不会进地点牌堆。无角色/未知类返回
// undefined（调用方不结算）。
export function drawRandomExploreEvent(state: GameState, modeId: RandomExploreModeId): EventDef | undefined {
  const c = state.character;
  if (!c) return undefined;
  const mode = randomExploreModeById(modeId);
  if (!mode) return undefined;
  const recent = new Set(c.recentEvents);
  let pool = mode.events.filter((e) => !recent.has(e.id));
  if (pool.length === 0) pool = [...mode.events];
  const picked = weighted(rngForNext(state, `random-explore:${modeId}`), pool.map((e) => ({ value: e, commonality: e.commonality })));
  return randomExploreEventById(picked.id);
}

// ---------- U-412 翻格遇事件：发牌、抽事件与呈现 ----------

// 发一局新棋盘：9 格类型按配置表权重（grid-explore.json 的
// cellWeights）逐格抽定（种子流 grid:deal），诗句随格定死（同
// 类型内按出现次序轮取配置诗句）。只生成状态、不扣费不耗时——
// 开局的扣点与耗时在动作层（startGrid）按探索口径先行结算。
export function dealGridBoard(state: GameState): GridBoardState {
  const table = GRID_CELL_TYPES.map((t) => ({ value: t, commonality: GRID_EXPLORE.cellWeights[t] }));
  const poemSeen: Partial<Record<GridCellType, number>> = {};
  const cells: GridCellState[] = [];
  for (let i = 0; i < 9; i++) {
    const type = weighted(rngForNext(state, "grid:deal"), table);
    const n = poemSeen[type] ?? 0;
    poemSeen[type] = n + 1;
    cells.push({ type, flipped: false, poem: gridPoemFor(type, n) });
  }
  return { cells };
}

// 按格子类型抽一桩翻格事件：主池 = 现有事件池 EVENTS 按类型过
// 滤（content.ts 的 gridEventPoolFor，分类只读事件内容、排除秘
// 境专属 / 接管洞府 / 带加圈选项的事件），种子流 grid:event:<类
// 型> 按 commonality 加权，沿用「避开最近 3 个事件」口径（池里
// 其余不够时才放回）。主池为空（某类在事件池中无可过滤项）时
// 走配置表的专属兜底小事件表（gridFallbackEventsFor）。抽取不
// 读 eventDeck、不占牌堆名额，抽到的事件也不会进地点牌堆。
export function drawGridEvent(state: GameState, type: GridCellType): EventDef | undefined {
  const c = state.character;
  if (!c) return undefined;
  const recent = new Set(c.recentEvents);
  let pool = gridEventPoolFor(type).filter((e) => !recent.has(e.id));
  if (pool.length === 0) pool = gridEventPoolFor(type);
  if (pool.length > 0) {
    return weighted(rngForNext(state, `grid:event:${type}`), pool.map((e) => ({ value: e, commonality: e.commonality })));
  }
  const fallback = gridFallbackEventsFor(type);
  if (fallback.length === 0) return undefined;
  return weighted(rngForNext(state, `grid:fallback:${type}`), fallback.map((e) => ({ value: e, commonality: e.commonality })));
}

// 把一桩翻格事件摆成待决事件：构建与年度事件同口径（代价复制
// + 付不起原因预先算好、模板标记复制、Q34 机缘档位上调记在选
// 项难度里），另盖 grid 标记（格子类型）——chooseOption 据此跳
// 过地点口径的结算尾巴（翻格事件不绑地点、不挂残页 / 拾矿 /
// 法宝三掷、不推进地点口径的委托 / 限时帖 / 连环任务）；不调
// noteSecretRealmPrelude（翻格与 U-401 秘境槽位互不干扰，秘境
// 专属事件本就不进翻格池）。触发只写日志、不动月份与行动点
// （翻格本身不再另耗——开局已付）。
export function presentGridEvent(state: GameState, ev: EventDef, cellType: GridCellType): void {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return;
  c.recentEvents = [...c.recentEvents, ev.id].slice(-3);
  c.pendingEvent = {
    id: ev.id, title: ev.title, desc: ev.desc, art: ev.art,
    grid: { cellType },
    ...(ev.trio ? { trio: true } : {}),
    ...(ev.dual ? { dual: true } : {}),
    ...(ev.moral ? { moral: true } : {}),
    options: ev.options.map((o) => {
      const base = { label: o.label, hint: o.hint, attr: o.attr, dc: o.dc };
      if (!o.cost) return base;
      const blocked = eventCostBlockReason(c, o.cost);
      return { ...base, cost: o.cost, ...(blocked ? { costBlocked: blocked } : {}) };
    }),
  };
  // Q34 机缘档位上调与探索路径同口径（记在待决选项难度里）。
  const fate = fateTierBump(Math.max(0, ...ev.options.map((o) => o.dc)), c.realmIdx, attrOf(c, "fortune"));
  if (fate.gapSteps > 0 && c.pendingEvent) {
    for (const o of c.pendingEvent.options) if (o.dc > 0) o.dc += fate.bump;
    c.pendingEvent.desc += ` ✨ 机缘牵引：此番际遇的档位高出你当前境界约 ${fate.gapSteps} 档——${fate.bump > 0 ? `难度上调 +${fate.bump}，你的气运已抵消其中一部分` : "你的气运正盛，已把境界差带来的难度尽数抵消"}。`;
  }
  pushLog(state, c.lifeNo, "event", `遭遇事件：${ev.title}。`);
}

// 探秘类选项的材料附赠结算（chooseOption 在模式际遇掷骰成功后调
// 用；失败不发）：附赠只取已有材料类型——矿石入 ores（与拾矿同
// 一持有字段）、丹药入丹药囊（坊市同款三丹）、功法残页走与
// U-396 地点掉落同一口径（功法槽空着学会并录入知识图鉴；已在
// 修习功法、或无灵根遇引气类学不了时，按中品档 fallback 折作
// 参悟）。不给传承点、不掉法宝、不发稀有丹药槽位奖励（那是
// U-401 的地盘），附赠内容由配置表（random-explore.json 的
// grant）定死，结算只照表发放、不掷额外概率。
export function settleRandomExploreGrant(state: GameState, grant: RandomExploreGrant): void {
  const c = state.character;
  if (!c || c.dead) return;
  if (grant.oreTier !== undefined) {
    const tier = FORGE.tiers.find((t) => t.tier === grant.oreTier);
    if (tier) {
      c.ores[tier.id] = oreCountFor(c, tier.id) + 1;
      pushLog(state, c.lifeNo, "treasure", `探秘所获：一块${tier.tier}阶矿石「${tier.name}」（现有 ${c.ores[tier.id]} 块）——可去修炼宗门页的锻造台以此锻造法宝，或留着待用。`);
    }
  }
  if (grant.pill) {
    c.pills[grant.pill] += 1;
    pushLog(state, c.lifeNo, "treasure", `探秘所获：一枚「${SHOP[grant.pill].name}」，已收入丹药囊。`);
  }
  if (grant.pageTechId) {
    const tech = techById(grant.pageTechId);
    if (tech) {
      const td = dropTierDef("mid");
      if (techniqueBlockedByNoRoot(c, tech)) {
        applyEffects(state, td.fallback);
        pushLog(state, c.lifeNo, "treasure", `探秘所获：一页功法残页——「${tech.name}」的失传篇页（${tech.desc}）。无灵根，无法引气：这门引气类功法你学不了，残页只得折作参悟：${formatEffectGains(td.fallback)}。`);
      } else if (techniqueBlockedByOrigin(c, tech)) {
        applyEffects(state, td.fallback);
        pushLog(state, c.lifeNo, "treasure", `探秘所获：一页功法残页——「${tech.name}」的失传篇页（${tech.desc}）。出身所限：这门功法不在你这一世「${originPoolNameOf(c)}」的功法池里，来路不同、学不到它，残页只得折作参悟：${formatEffectGains(td.fallback)}。`);
      } else if (techniqueBlockedBySchool(c, tech)) {
        applyEffects(state, td.fallback);
        pushLog(state, c.lifeNo, "treasure", `探秘所获：一页功法残页——「${tech.name}」的失传篇页（${tech.desc}）。流派所限：这门功法是「${schoolOfTechnique(tech.id)?.name ?? "他派"}」的功法，你这一世修的是「${schoolPoolNameOf(c)}」，门户不同、学不到它，残页只得折作参悟：${formatEffectGains(td.fallback)}。`);
      } else if (!c.techniqueId) {
        c.techniqueId = tech.id;
        const learnInfo = recordTechniqueLearned(state, c, tech.id);
        // U-408：探秘残页学会同样推进「学残页」类单轮目标。
        bumpRoundGoal(state, "page", 1);
        pushLog(state, c.lifeNo, "treasure", learnInfo.relearned
          ? `探秘所获：一页功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）。这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%（精通印记·${imprintLabelFor(learnInfo.imprint)}，强度 ${imprintTextFor(learnInfo.imprint)}/100）。`
          : `探秘所获：一页功法残页——「${tech.name}」的失传篇页（${tech.desc}）。残页入手、就地参悟，你学会了这门功法，并录入知识图鉴——学会即永久解锁，轮回不清空。`);
      } else {
        applyEffects(state, td.fallback);
        const same = c.techniqueId === tech.id;
        pushLog(state, c.lifeNo, "treasure", `探秘所获：一页功法残页——「${tech.name}」的失传篇页。${same ? "这门功法你已在修习，同页对照、别有会心，残页化作参悟" : "你已在修习功法，残页不再另学，折作参悟"}：${formatEffectGains(td.fallback)}。`);
      }
    }
  }
}

// ---------- U-399 隐藏要素：埋点剩余与隐藏发现 ----------

// 本世某地点还剩几处隐藏要素可发现：存档字段 hiddenSlots 缺该地
// 点键时（字段整表缺失已由注册表补默认，此为单键兜底）按配置表
// 默认值计；配置表也无此地点（未知地点）时为 0。
export function hiddenSlotsLeft(c: Character, locationId: string): number {
  const v = c.hiddenSlots?.[locationId];
  if (typeof v === "number" && Number.isFinite(v)) return Math.max(0, Math.floor(v));
  return exploreTuningFor(locationId)?.hiddenSlots ?? 0;
}

// 路线「事件」节点摆事件之前的一掷（chooseRouteNode 调用，独立种
// 子流 explore:hidden）：当前地点仍有剩余埋点时，按配置表
// explore-tuning.json 的 hiddenChancePct 掷一次——掷中则扣减 1 个
// 埋点、改为触发一次隐藏发现：奖励从既有奖励类型里按地点品阶
// （U-396 掉落档位 low/mid/high）加权取一样落袋——灵石 / 修为 /
// 参悟（该档 fallback）/ 矿石（一块，阶位权重同拾矿）/ 本地点功
// 法残页（结算与 U-396 同口径：功法槽空着学会、无灵根学引气类
// 或槽已占时折作参悟），日志明示「隐藏发现」与剩余埋点数。无剩
// 余埋点时不掷骰、不留痕（与封印之蛋同口径）；未掷中则走普通事
// 件，事件的触发、难度与结算一字未动。灵石/修为量按品阶给：
// 下品 18/22、中品 30/38、上品 48/60，与际遇成败收益（副职成
// 功 25–55、残页参悟 20/40/65）同量级。返回是否触发了隐藏发现。
export function maybeHiddenDiscovery(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  const left = hiddenSlotsLeft(c, c.locationId);
  if (left <= 0) return false;
  if (!rngForNext(state, "explore:hidden").chance((EXPLORE_TUNING.hiddenChancePct + (state.trumpCardLevel ?? 0) * MEMORY_SEALS.trumpCard.hiddenBonusPctPerLevel + postureHiddenPct(c) + pathHiddenPctAt(c) + realmHiddenPctAt(c) + scheduleHiddenPctOf(c)) / 100)) return false;
  if (!c.hiddenSlots) c.hiddenSlots = defaultHiddenSlots();
  c.hiddenSlots[c.locationId] = left - 1;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const drop = locationDropAt(c.locationId);
  const minRealm = locById(c.locationId)?.minRealm ?? 0;
  const tier = drop?.tier ?? (minRealm >= 3 ? "high" : minRealm >= 1 ? "mid" : "low");
  const td = dropTierDef(tier);
  const restNote = left - 1 > 0 ? `（「${locName}」的隐藏要素还剩 ${left - 1} 处）` : `（「${locName}」的隐藏要素至此探尽）`;
  const kind = weighted(rngForNext(state, "explore:hidden-kind"), [
    { value: "stones", commonality: 3 },
    { value: "cult", commonality: 3 },
    { value: "insight", commonality: 2 },
    { value: "ore", commonality: 2 },
    ...(drop ? [{ value: "page", commonality: 2 }] : []),
  ]);
  if (kind === "stones") {
    const eff: Effect = { stones: tier === "low" ? 18 : tier === "mid" ? 30 : 48 };
    applyEffects(state, eff);
    pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」一处不起眼的石缝深处，你摸到前人藏下的一小袋灵石——${formatEffectGains(eff)}。${restNote}`);
  } else if (kind === "cult") {
    const eff: Effect = { cult: tier === "low" ? 22 : tier === "mid" ? 38 : 60 };
    applyEffects(state, eff);
    pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的僻静处，你寻见一汪不为人知的灵泉，就地汲饮炼化——${formatEffectGains(eff)}。${restNote}`);
  } else if (kind === "ore") {
    const oreTier = weighted(rngForNext(state, "explore:hidden-ore"), FORGE.tiers.map((t) => ({ value: t, commonality: t.dropWeight })));
    c.ores[oreTier.id] = oreCountFor(c, oreTier.id) + 1;
    pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的岩层裂隙里，你敲出一块${oreTier.tier}阶矿石「${oreTier.name}」（现有 ${c.ores[oreTier.id]} 块）——可去修炼宗门页的锻造台以此锻造法宝，或留着待用。${restNote}`);
  } else if (kind === "page" && drop) {
    const tech = techById(drop.techniqueId);
    if (!tech) {
      // 防御：残页功法引用已由加载自检保证存在，万一缺失折作参悟、奖励不落空。
      applyEffects(state, td.fallback);
      pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的断壁残垣间，你发现前人刻下的半篇手记，就地参悟——${formatEffectGains(td.fallback)}。${restNote}`);
    } else if (techniqueBlockedByNoRoot(c, tech)) {
      applyEffects(state, td.fallback);
      pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的隐秘处，你寻见一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。无灵根，无法引气：这门引气类功法你天生感应不到灵气、学不了，残页只得折作参悟：${formatEffectGains(td.fallback)}。${restNote}`);
    } else if (techniqueBlockedByOrigin(c, tech)) {
      applyEffects(state, td.fallback);
      pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的隐秘处，你寻见一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。出身所限：这门功法不在你这一世「${originPoolNameOf(c)}」的功法池里，来路不同、学不到它，残页只得折作参悟：${formatEffectGains(td.fallback)}。${restNote}`);
    } else if (techniqueBlockedBySchool(c, tech)) {
      applyEffects(state, td.fallback);
      pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的隐秘处，你寻见一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。流派所限：这门功法是「${schoolOfTechnique(tech.id)?.name ?? "他派"}」的功法，你这一世修的是「${schoolPoolNameOf(c)}」，门户不同、学不到它，残页只得折作参悟：${formatEffectGains(td.fallback)}。${restNote}`);
    } else if (!c.techniqueId) {
      c.techniqueId = tech.id;
      // U-086：学会当刻收录知识图鉴；图鉴已有 = 重学（与 U-396 残页同一收录口）。
      const learnInfo = recordTechniqueLearned(state, c, tech.id);
      // U-408：隐藏发现里学会残页同样推进「学残页」类单轮目标。
      bumpRoundGoal(state, "page", 1);
      pushLog(state, c.lifeNo, "treasure", learnInfo.relearned
        ? `🔍 隐藏发现：在「${locName}」的隐秘处，你寻见一页${td.label}功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）。这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%（精通印记·${imprintLabelFor(learnInfo.imprint)}，强度 ${imprintTextFor(learnInfo.imprint)}/100）。${restNote}`
        : `🔍 隐藏发现：在「${locName}」的隐秘处，你寻见一页${td.label}功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）残页入手、就地参悟，你学会了这门功法，并录入知识图鉴——学会即永久解锁，轮回不清空。${restNote}`);
    } else {
      applyEffects(state, td.fallback);
      const same = c.techniqueId === tech.id;
      pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的隐秘处，你寻见一页${td.label}功法残页——「${tech.name}」的失传篇页。${same ? "这门功法你已在修习，同页对照、别有会心，残页化作参悟" : "你已在修习功法，残页不再另学，折作参悟"}：${formatEffectGains(td.fallback)}。${restNote}`);
    }
  } else {
    // insight 参悟：前人手记就地参悟，按地点品阶档的 fallback 结算（与残页折作参悟同源）。
    applyEffects(state, td.fallback);
    pushLog(state, c.lifeNo, "treasure", `🔍 隐藏发现：在「${locName}」的断壁残垣间，你发现前人刻下的半篇手记，就地参悟——${formatEffectGains(td.fallback)}。${restNote}`);
  }
  // U-408：触发隐藏发现本身是单轮目标的一种可观测钩子（不论这
  // 次发现给的是哪类奖励，触发一次即推进一次）。
  bumpRoundGoal(state, "hidden", 1);
  return true;
}

// ---------- U-620 探索事件掉落法宝 ----------

// 际遇办妥之后（与 U-396 功法残页、U-464 矿石并列的一掷，独立种
// 子流 drop:artifact，与前两掷互不干扰；U-399 修正后安静一步分
// 支同样独立调用本掷）：按配置表 artifact-
// sources.json 的 exploreDrop.chancePct 掷一次，命中则按池中权重
// 从同一 28 件法宝池里抽一件——不凭空发宝：没命中什么都不发生。
// 赋予走 settleArtifactGrant 统一口径（槽空认主、U-618 门槛封
// 存/解封；槽已占按配置折作灵石）。这是结算之外的额外一掷：事
// 件的触发概率、难度与成败收益一字未动；失败不掉。返回是否命中。
export function maybeDropArtifact(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  const drop = ARTIFACT_SOURCES.exploreDrop;
  // U-439：遗迹开启世法宝掉落概率经 eraDropChancePct 放大（其余世原概率）。
  if (!rngForNext(state, "drop:artifact").chance(eraDropChancePct(c, drop.chancePct) / 100)) return false;
  const entry = weighted(rngForNext(state, "drop:artifact-pick"), drop.pool.map((e) => ({ value: e, commonality: e.weight })));
  if (!entry) return false;
  const def = artifactById(entry.artifactId);
  if (!def) return false;
  const outcome = settleArtifactGrant(state, c, def.id, drop.occupiedFallback);
  if (!outcome) return false;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  pushLog(state, c.lifeNo, "treasure", `🗡️ 探索掉落 · 法宝：在「${locName}」的际遇余烬里，一件无主法宝应着你的气机微微震颤——${artifactGrantOutcomeText(state, c, def.id, outcome, drop.occupiedFallback)}。`);
  return true;
}

// ---------- U-401 秘境探索：固定掉落槽与隐藏 Boss ----------

// 前置事件触发标记：某事件被摆成待决事件时调用（actions-play 的
// presentDrawnEvent）——若它正是某处秘境的专属前置事件且玩家正
// 站在该秘境，本世该秘境的 Boss 就此被惊动（bossReady），此后探
// 索该秘境时 Boss 才可能现身。前置未触发时本函数不动任何状态，
// Boss 现身判定（maybeSecretRealmBoss）也就永不掷骰——这是「前
// 置未触发 Boss 不现身」的代码路径保证。重复触发不重复记日志。
export function noteSecretRealmPrelude(state: GameState, eventId: string): void {
  const c = state.character;
  if (!c || c.dead) return;
  const def = SECRET_REALMS.realms.find((r) => r.preludeEventId === eventId && r.locationId === c.locationId);
  if (!def) return;
  const st = secretRealmStateOf(c, def.locationId);
  if (st.bossReady || st.bossDefeated) return;
  st.bossReady = true;
  const locName = locById(def.locationId)?.name ?? def.locationId;
  pushLog(state, c.lifeNo, "event", `👁️ 秘境前置：这桩际遇惊动了「${locName}」深处沉睡的存在——「${def.boss.name}」已被惊醒。此后在「${locName}」探索时，它随时可能现身；打赢它，传承点与该档法宝都是你的。`);
}

// 典籍槽结算：保底学会一门该界品阶（配置 techGrade）当前未学的
// 功法——「未学」以知识图鉴未收录且非当前修习为准，按功法池顺
// 序取第一门。学会走统一收录口（recordTechniqueLearned），并把
// 它设为当前修习功法（原在修习的功法进度保留在 techProgress、
// 图鉴不灭，日后可再学回）。两种折点情形都在日志明示：该品阶
// 已全部学会；无灵根角色该品阶候选全是引气类（U-627 硬分流，
// 学不了）——折给配置的 techFallbackLegacyPoints 点传承点。
function grantSecretRealmTechnique(state: GameState, c: Character, def: SecretRealmDef): void {
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const codex = state.knowledgeCodex ?? {};
  const candidates = TECHNIQUES.filter((t) => t.grade === def.techGrade && t.id !== c.techniqueId && !codex[t.id]);
  const learnable = candidates.filter((t) => !techniqueBlockedByNoRoot(c, t) && !techniqueBlockedByOrigin(c, t) && !techniqueBlockedBySchool(c, t));
  const tech = learnable[0];
  if (!tech) {
    c.legacyPoints += SECRET_REALMS.techFallbackLegacyPoints;
    const reason = candidates.length === 0
      ? `这一界的${def.techGrade}阶功法你已尽数习得，典籍无字可传`
      : candidates.every((t) => techniqueBlockedByNoRoot(c, t))
        ? `无灵根，无法引气：这一界的${def.techGrade}阶未学功法皆是引气类，你天生感应不到灵气、学不了`
        : `出身所限：这一界的${def.techGrade}阶未学功法皆不在你这一世「${originPoolNameOf(c)}」的功法池里，来路不同、学不到`;
    pushLog(state, c.lifeNo, "treasure", `📖 秘境典籍 · 失传典籍：在「${locName}」的秘藏深处，你寻见这一界的失传典籍——${reason}，典籍的灵光转而凝成传承点 +${SECRET_REALMS.techFallbackLegacyPoints}。`);
    return;
  }
  const prev = techById(c.techniqueId);
  c.techniqueId = tech.id;
  const learnInfo = recordTechniqueLearned(state, c, tech.id);
  pushLog(state, c.lifeNo, "treasure", `📖 秘境典籍 · 失传典籍：在「${locName}」的秘藏深处，你寻见失传的${def.techGrade}阶功法「${tech.name}」——${tech.desc}就地参悟，你学会了这门功法，并录入知识图鉴${prev && prev.id !== tech.id ? `（原先修习的《${prev.name}》进度保留在图鉴与记录里，日后可再学回）` : ""}${learnInfo.relearned ? `；这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%` : ""}。本世这一界的典籍槽就此领空，轮回后重置。`);
}

// 固定掉落槽触发（探索动作在寻仇/遗藏等优先支之后、密度/路线之
// 前调用，独立种子流 realm:pill / realm:tech）：身处秘境且该槽
// 本世未领时，按配置 slotChancePct 逐槽（先丹药、后典籍）各掷
// 一次——命中即领、该槽本世为空，本次探索就此结算（替代普通事
// 件触发，不再踏路线）；两槽都已领空或都没掷中时返回 false，探
// 索照旧走密度/路线流程。非秘境地点不掷骰、不留痕。
export function maybeSecretRealmSlot(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  // U-417：秘藏系统筑基才激活——炼气时身处秘境地点照常探索，
  // 只是不掷槽位（地点旅行门槛仍按 U-400，与本门槛互不叠加）。
  if (!entryUnlockedFor(c, "secret_realm_slots")) return false;
  const def = secretRealmAt(c.locationId);
  if (!def) return false;
  const st = secretRealmStateOf(c, def.locationId);
  const locName = locById(def.locationId)?.name ?? def.locationId;
  if (!st.pillClaimed && rngForNext(state, "realm:pill").chance(SECRET_REALMS.slotChancePct / 100)) {
    st.pillClaimed = true;
    const item = SHOP[def.pillId];
    c.pills[def.pillId] += def.pillCount;
    pushLog(state, c.lifeNo, "treasure", `💊 秘境丹药 · 稀有丹药：在「${locName}」的秘藏深处，你寻见这一界秘藏的丹药——「${item.name}」×${def.pillCount}（${item.desc}），已收入丹药囊。本世这一界的丹药槽就此领空，轮回后重置。`);
    return true;
  }
  if (!st.techClaimed && rngForNext(state, "realm:tech").chance(SECRET_REALMS.slotChancePct / 100)) {
    st.techClaimed = true;
    grantSecretRealmTechnique(state, c, def);
    return true;
  }
  return false;
}

// Boss 的斗法敌手形态：tier/might 出自配置表，难度走既有
// combatDc 口径（resolveFight 内部查表），与普通敌手同一条链。
export function secretRealmBossEnemy(def: SecretRealmDef): EnemyDef {
  return { id: def.boss.id, name: def.boss.name, desc: def.boss.intro, tier: def.boss.tier, might: def.boss.might, locations: [def.locationId] };
}

// 隐藏 Boss 现身判定（探索动作在槽位判定之前调用，独立种子流
// realm:boss）：本世前置已触发（bossReady）且 Boss 未被击败时，
// 按配置 bossChancePct 掷一次——命中则摆成待决事件「迎战 / 暂
// 避」；前置未触发时直接返回 false、不掷骰（Boss 绝不现身）。
// 暂避不清空任何状态，Boss 仍会在后续探索里再来；打赢才置
// bossDefeated、本世槽空（结算见 settleSecretRealmBossFight）。
export function maybeSecretRealmBoss(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent) return false;
  // U-417：Boss 与槽位同属秘藏系统，筑基才激活（见 maybeSecret-
  // RealmSlot 的同口径注释）；前置事件的惊动标记（bossReady）
  // 在炼气时照常记录，筑基后 Boss 即可现身，不让玩家白触发。
  if (!entryUnlockedFor(c, "secret_realm_slots")) return false;
  const def = secretRealmAt(c.locationId);
  if (!def) return false;
  const st = secretRealmStateOf(c, def.locationId);
  if (!st.bossReady || st.bossDefeated) return false;
  if (!rngForNext(state, "realm:boss").chance(SECRET_REALMS.bossChancePct / 100)) return false;
  const enemy = secretRealmBossEnemy(def);
  c.pendingEvent = {
    id: `realmboss:${def.locationId}`, title: `秘境之主 · ${def.boss.name}`, art: def.locationId,
    desc: `${def.boss.intro}（秘境之主现身：打赢得传承点 +${def.boss.legacyPoints} 与一件该档法宝；败北按斗法败北结算，伤好之后还能再战；暂避不罚，它仍会再来。）`,
    options: [
      { label: "迎战秘境之主", hint: "斗法检定 · 胜负按既有斗法口径结算", attr: "might", dc: combatDc(enemy) },
      { label: "暂避锋芒", hint: "就此退去 · 它仍会在此地等你", attr: "fortune", dc: 0 },
    ],
  };
  pushLog(state, c.lifeNo, "event", `🐉 秘境之主现身：「${def.boss.name}」拦住了你的去路——前置际遇惊动的存在，到底还是找上门来了。`);
  return true;
}

// Boss 战结算（chooseOption 的 realmboss 分支选「迎战」时调用）：
// 战斗本体走回合制斗法链 resolveFight（Q34 斗法 d20、胜势
// 奖惩、败北伤势、致死与遁逃法宝口径全与普通斗法一致，本函数不
// 另造规则）。打赢（resolveFight 的 lastRoll 为胜且未陨落）→ 本
// 世 Boss 槽置空，发放固定大奖：传承点（配置 legacyPoints）+
// 一件该档（artifactMinRealm）未持有的法宝（池顺序种子抽一，赋
// 予走 settleArtifactGrant 统一口径——槽空认主、U-618 门槛对
// 齐；该档法宝已全持有时按配置 occupiedFallback 折作灵石并明
// 示）。败北不置空，养好伤还能再战。
export function settleSecretRealmBossFight(state: GameState, def: SecretRealmDef): void {
  const c = state.character;
  if (!c || c.dead) return;
  const enemy = secretRealmBossEnemy(def);
  resolveFight(state, c, enemy);
  const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
  if (!won) return;
  const st = secretRealmStateOf(c, def.locationId);
  st.bossDefeated = true;
  // U-006：Boss 型区域征服落定——击败秘境 Boss 即征服此地，
  // 轮回门票当场发出（跨世保留，此后每世凭票直入、免赶路）。
  {
    const td = regionTicketDef(def.locationId);
    if (td?.mode === "boss") {
      state.regionTickets ??= [];
      if (!state.regionTickets.includes(def.locationId)) {
        state.regionTickets.push(def.locationId);
        pushLog(state, c.lifeNo, "travel", `🎫 轮回门票：你击败了${def.boss.name}，征服「${locById(def.locationId)?.name ?? def.locationId}」——此后每一世凭票直入（免境界门槛、免赶路耗时）。`);
      }
    }
  }
  c.legacyPoints += def.boss.legacyPoints;
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const candidates = ARTIFACTS.filter((a) => a.minRealm === def.boss.artifactMinRealm && a.id !== c.artifactId);
  let artifactNote: string;
  if (candidates.length === 0) {
    applyEffects(state, def.boss.occupiedFallback);
    artifactNote = `这一档的法宝你已尽数持有，无合适法宝可赐，折作${formatEffectGains(def.boss.occupiedFallback)}`;
  } else {
    const pickDef = weighted(rngForNext(state, "realm:boss-artifact"), uniformTable(candidates));
    const outcome = pickDef ? settleArtifactGrant(state, c, pickDef.id, def.boss.occupiedFallback) : null;
    artifactNote = pickDef && outcome ? artifactGrantOutcomeText(state, c, pickDef.id, outcome, def.boss.occupiedFallback) : `折作${formatEffectGains(def.boss.occupiedFallback)}`;
    if (!outcome) applyEffects(state, def.boss.occupiedFallback);
  }
  pushLog(state, c.lifeNo, "fight", `🏆 秘境之主败落：你在「${locName}」击败了「${def.boss.name}」！固定大奖到账：传承点 +${def.boss.legacyPoints}；${artifactNote}。本世这一界的 Boss 槽就此领空，轮回后重置。`);
}

// ---------- U-425 遗府探秘：传承 / 珍宝结算 ----------

// 传承结算（高档）：保底学会一门该遗府品阶（配置 techGrade）当
// 前未学的功法——口径与 U-401 秘境典籍逐项一致（「未学」以知
// 识图鉴未收录且非当前修习为准、按功法池顺序取第一门、学会走
// 统一收录口 recordTechniqueLearned 并设为当前修习）；该品阶已
// 全部学会、或无灵根角色该品阶候选全是引气类（U-627 硬分流）
// 时，折给与秘境典籍相同的 techFallbackLegacyPoints 点传承点并
// 在日志明示——高档恒有收获，不空手。
function grantRelicTechnique(state: GameState, c: Character, def: RelicSiteDef): void {
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const codex = state.knowledgeCodex ?? {};
  const candidates = TECHNIQUES.filter((t) => t.grade === def.techGrade && t.id !== c.techniqueId && !codex[t.id]);
  const learnable = candidates.filter((t) => !techniqueBlockedByNoRoot(c, t) && !techniqueBlockedByOrigin(c, t) && !techniqueBlockedBySchool(c, t));
  const tech = learnable[0];
  if (!tech) {
    c.legacyPoints += SECRET_REALMS.techFallbackLegacyPoints;
    const reason = candidates.length === 0
      ? `这一府的${def.techGrade}阶功法你已尽数习得，传承无字可传`
      : candidates.every((t) => techniqueBlockedByNoRoot(c, t))
        ? `无灵根，无法引气：这一府的${def.techGrade}阶未学功法皆是引气类，你天生感应不到灵气、学不了`
        : `出身所限：这一府的${def.techGrade}阶未学功法皆不在你这一世「${originPoolNameOf(c)}」的功法池里，来路不同、学不到`;
    pushLog(state, c.lifeNo, "treasure", `📖 遗府传承 · 功法传承：在「${locName}」的「${def.title}」里，你触到了${def.predecessor}留下的传承灵光——${reason}，灵光转而凝成传承点 +${SECRET_REALMS.techFallbackLegacyPoints}。`);
    return;
  }
  const prev = techById(c.techniqueId);
  c.techniqueId = tech.id;
  const learnInfo = recordTechniqueLearned(state, c, tech.id);
  pushLog(state, c.lifeNo, "treasure", `📖 遗府传承 · 功法传承：在「${locName}」的「${def.title}」里，${def.predecessor}的传承为你敞开——${def.techGrade}阶功法「${tech.name}」：${tech.desc}就地参悟，你学会了这门功法，并录入知识图鉴${prev && prev.id !== tech.id ? `（原先修习的《${prev.name}》进度保留在图鉴与记录里，日后可再学回）` : ""}${learnInfo.relearned ? `；这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%` : ""}。`);
}

// 珍宝结算（低档）：走配置 treasure 通道的既有奖励路径，不新造
// 物品体系——pill 通道给现成稀有丹药（shop.json 三丹之一，进丹
// 药囊）；artifact 通道按该档（artifactMinRealm）未持有法宝池
// 顺序种子抽一，赋予走 settleArtifactGrant 统一口径（槽空认
// 主、U-618 门槛封存/解封；该档已全持有或槽已占时按配置
// occupiedFallback 折作），与 U-401 秘境 Boss 的法宝大奖同口径。
function grantRelicTreasure(state: GameState, c: Character, def: RelicSiteDef): void {
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const t = def.treasure;
  if (t.kind === "pill") {
    const item = SHOP[t.pillId];
    c.pills[t.pillId] += t.pillCount;
    pushLog(state, c.lifeNo, "treasure", `💎 遗府探秘 · 仙缘珍宝：在「${locName}」的「${def.title}」里，你寻见${def.predecessor}遗落的仙缘珍宝——「${item.name}」×${t.pillCount}（${item.desc}），已收入丹药囊。`);
    return;
  }
  const candidates = ARTIFACTS.filter((a) => a.minRealm === t.artifactMinRealm && a.id !== c.artifactId);
  if (candidates.length === 0) {
    applyEffects(state, t.occupiedFallback);
    pushLog(state, c.lifeNo, "treasure", `💎 遗府探秘 · 仙缘珍宝：在「${locName}」的「${def.title}」里，你寻见${def.predecessor}遗落的仙缘珍宝——只是这一档的法宝你已尽数持有，无合适法宝可取，折作${formatEffectGains(t.occupiedFallback)}。`);
    return;
  }
  const pickDef = weighted(rngForNext(state, "relic:artifact"), uniformTable(candidates));
  const outcome = pickDef ? settleArtifactGrant(state, c, pickDef.id, t.occupiedFallback) : null;
  if (!outcome) applyEffects(state, t.occupiedFallback);
  const note = pickDef && outcome ? artifactGrantOutcomeText(state, c, pickDef.id, outcome, t.occupiedFallback) : `折作${formatEffectGains(t.occupiedFallback)}`;
  pushLog(state, c.lifeNo, "treasure", `💎 遗府探秘 · 仙缘珍宝：在「${locName}」的「${def.title}」里，你寻见${def.predecessor}遗落的仙缘珍宝——${note}。`);
}

/**
 * U-425：遗府探秘判定结算（chooseOption 的 relic 分支选「深入
 * 探秘」时调用）：判定掷出即计次——先把该遗府本世状态置为已
 * 探（成败均算、探后不再呈现），再走一次 Q34 探索 d80 判定链
 * （机缘检定，难度以待决选项为准——摆出时已按境界斜率算定，
 * 额外加成只走探索仙命通道，与 U-422 挖掘口径一致）：
 * - 失败：无奖，只留叙事与日志（result = failed）；
 * - 成功且胜势（归一化 scaledMargin）≥ 配置 highMargin：高
 *   档——功法传承（grantRelicTechnique，result = heritage）；
 * - 成功但胜势未及门槛：低档——仙缘珍宝（grantRelicTreasure，
 *   result = treasure）。
 * 奖励二选一由判定档位决定、不由玩家选（计划原文「成功得珍宝
 * 或功法传承其一」）；遗府不绑路线/委托/掉落尾巴。
 */
export function settleRelicProbe(state: GameState, def: RelicSiteDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const st = relicSiteStateOf(c, def.locationId);
  st.probed = true;
  const locName = locById(def.locationId)?.name ?? def.locationId;
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
  if (!roll.success) {
    st.result = "failed";
    c.lastRoll = { label: `遗府探秘·${def.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `你在「${def.title}」里摸索了半日，${def.predecessor}留下的封印纹丝不动——机缘未至，这一探空手而归。此府每世只开一次：本世这处遗府就此封府，轮回之后再来。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `遗府探秘——空手而归（判定明细：${roll.detail.text}）：「${locName}」的「${def.title}」封印未解，无奖。本世这处遗府已探过（成败均计次），不再呈现，轮回后重置。`);
    return;
  }
  if (roll.scaledMargin >= RELIC_SITES.highMargin) {
    st.result = "heritage";
    c.lastRoll = { label: `遗府探秘·${def.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `封印应手而开，且开得堂堂正正——胜势 +${roll.scaledMargin}，已臻高档：${def.predecessor}的功法传承为你敞开（${def.techGrade}阶）。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_ok", `遗府探秘——高档传承（判定明细：${roll.detail.text}，胜势 +${roll.scaledMargin} ≥ ${RELIC_SITES.highMargin}）：「${locName}」的「${def.title}」为你敞开传承。本世这处遗府已探过，不再呈现，轮回后重置。`);
    grantRelicTechnique(state, c, def);
  } else {
    st.result = "treasure";
    c.lastRoll = { label: `遗府探秘·${def.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `封印裂开一线——胜势 +${roll.scaledMargin}，未及高档门槛（${RELIC_SITES.highMargin}）：传承还封在深处，但${def.predecessor}遗落的仙缘珍宝已归你所有（${relicTreasureLabel(def)}）。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_ok", `遗府探秘——低档珍宝（判定明细：${roll.detail.text}，胜势 +${roll.scaledMargin} < ${RELIC_SITES.highMargin}）：「${locName}」的「${def.title}」封印裂开一线，珍宝入手。本世这处遗府已探过，不再呈现，轮回后重置。`);
    grantRelicTreasure(state, c, def);
  }
}

// ---------- U-426 前人洞府奇遇：遗物 + 前人因果结算 ----------

// 遗物结算：走既有高价值奖励通道三选一（种子流 cave:reward 等
// 权抽定，不新造物品体系）——
// - 法宝通道：该档 = 当前境界档（minRealm = clamp(境界序号,
//   1, 3)，Q34 相对差距：境界越高、遗物档位越高），该档未持
//   有法宝池顺序种子抽一，赋予走 settleArtifactGrant 统一口
//   径（槽空认主、U-618 门槛封存/解封；该档已全持有或槽已占
//   时按配置 occupiedFallback 折作），与 U-425 遗府珍宝的法
//   宝通道同口径；
// - 丹药通道：配置的现成稀有丹药（破境丹）进丹药囊；
// - 材料通道：该档锻造矿石（阶位 = clamp(2 + floor(境界序号
//   / 2), 2, 6)）× 配置数量，进矿石持有（c.ores 既有通道）。
// 返回遗物的人话名（日志/结果文案共用）。
function grantCaveRelic(state: GameState, c: Character, _skin: CaveSkinDef): string {
  const rw = CAVE_ENCOUNTERS.reward;
  const channel = weighted(rngForNext(state, "cave:reward"), [
    { value: "artifact" as const, commonality: 1 },
    { value: "pill" as const, commonality: 1 },
    { value: "ore" as const, commonality: 1 },
  ]);
  if (channel === "pill") {
    const item = SHOP[rw.pillId];
    c.pills[rw.pillId] += rw.pillCount;
    return `「${item.name}」×${rw.pillCount}（${item.desc}），已收入丹药囊`;
  }
  if (channel === "ore") {
    const tierNo = Math.max(2, Math.min(2 + Math.floor(c.realmIdx / 2), 6));
    const tier = FORGE.tiers.find((t) => t.tier === tierNo) ?? FORGE.tiers[0];
    if (tier) {
      c.ores[tier.id] = (c.ores[tier.id] ?? 0) + rw.oreCount;
      return `锻造材料「${tier.name}」×${rw.oreCount}，已收入行囊`;
    }
  }
  const tierNo = Math.max(1, Math.min(c.realmIdx, 3));
  const candidates = ARTIFACTS.filter((a) => a.minRealm === tierNo && a.id !== c.artifactId);
  if (candidates.length === 0) {
    applyEffects(state, rw.occupiedFallback);
    return `这一档的法宝你已尽数持有，无合适遗物可取，折作${formatEffectGains(rw.occupiedFallback)}`;
  }
  const pickDef = weighted(rngForNext(state, "cave:artifact"), uniformTable(candidates));
  const outcome = pickDef ? settleArtifactGrant(state, c, pickDef.id, rw.occupiedFallback) : null;
  if (!outcome) applyEffects(state, rw.occupiedFallback);
  return pickDef && outcome ? artifactGrantOutcomeText(state, c, pickDef.id, outcome, rw.occupiedFallback) : `折作${formatEffectGains(rw.occupiedFallback)}`;
}

/**
 * U-426：洞府奇遇判定结算（chooseOption 的 cave 分支选「伸手
 * 取物」时调用）：一次 Q34 探索 d80 判定链（机缘检定，难度以
 * 待决选项为准——摆出时已按境界斜率算定，额外加成只走探索仙
 * 命通道，与 U-425 探秘口径一致）：
 * - 失败：无奖无因果，只留叙事与日志，本世得因果计数不动
 *   （奇遇还会再现）；
 * - 成功：得前人遗物（grantCaveRelic，既有高价值通道三选
 *   一），并同时记一条前人因果入跨世因果清单——因果池等权
 *   抽定一条（种子流 cave:karma）：对象 = 洞府前辈名号、缘
 *   由 = 池文案（{name} 替换名号）、性质 = 恩/债/仇；记入
 *   当刻按性质走既有业力通道落账（配置 karmaByKind 定值经
 *   applyEffects，后续结算全沿既有因果系统规则）；本世得因
 *   果计数 +1（达配置上限后不再呈现，见 maybePresentCave-
 *   Encounter 的防刷闸门）。
 * 奇遇不绑路线/委托/掉落尾巴。
 */
export function settleCaveEncounter(state: GameState, skin: CaveSkinDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
  if (!roll.success) {
    c.lastRoll = { label: `洞府奇遇·${skin.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `你的手伸到一半，${skin.predecessor}留下的封印幽幽一震，把你轻轻推开——缘分未到，遗物仍在原处沉睡，连一丝因果也没沾上。无奖，无因果，只当来此地走了一遭。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `洞府奇遇——缘分未到（判定明细：${roll.detail.text}）：「${locName}」的「${skin.title}」封印未解，无奖无因果。奇遇还会再现，本世得因果计数不变（${c.caveKarmaCount ?? 0}/${CAVE_ENCOUNTERS.maxKarmaPerLife}）。`);
    return;
  }
  const relicNote = grantCaveRelic(state, c, skin);
  const karmaDef = weighted(rngForNext(state, "cave:karma"), uniformTable(CAVE_ENCOUNTERS.karmaPool));
  const reason = (karmaDef?.reason ?? "").replaceAll("{name}", skin.predecessor);
  const kind = karmaDef?.kind ?? "债";
  const ledger = (state.karmaLedger ??= []);
  const entry: KarmaEntry = {
    id: (ledger[ledger.length - 1]?.id ?? 0) + 1,
    lifeNo: c.lifeNo, subject: skin.predecessor, reason, kind, locationName: locName,
  };
  ledger.push(entry);
  c.caveKarmaCount = (c.caveKarmaCount ?? 0) + 1;
  const karmaDelta = CAVE_ENCOUNTERS.karmaByKind[kind];
  if (karmaDelta) applyEffects(state, { karma: karmaDelta });
  c.lastRoll = { label: `洞府奇遇·${skin.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `封印应手而开——有缘者得之：你取走了${skin.predecessor}的遗物（${relicNote}）。只是从伸手这一刻起，一条「${kind}」因果也记在了你的名下：${reason}`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `洞府奇遇——有缘得之（判定明细：${roll.detail.text}）：在「${locName}」的「${skin.title}」里，你取走了${skin.predecessor}的遗物——${relicNote}。`);
  pushLog(state, c.lifeNo, "treasure", `🔗 前人因果 · ${kind}：与「${skin.predecessor}」结下一条因果，已记入因果清单（第 ${entry.id} 条）——${reason}因果的业力后果已按既有规则落账（业力 ${karmaDelta > 0 ? "+" : ""}${karmaDelta}）。本世经洞府奇遇得因果 ${c.caveKarmaCount}/${CAVE_ENCOUNTERS.maxKarmaPerLife} 次。`);
}

// ---------- U-429 奇物改命：融入结算 ----------
// 奇物现世「融入体内」选项的结算（chooseOption 的 U-429 专属
// 分支调用）：无判定、无代价——融入即落定：wonderId 置为该
// 件奇物，本世修炼收益自此按配置 +10%（结算挂点在 actions-
// play 的修炼分支，与仙命 cultivatePct 分开记账叠乘），角
// 色页体质标示随 wonderId 整形下发（respond 的 wonder 段）。
// 融入后不可取出：本函数之外无任何清除 wonderId 的入口，唯
// 轮回开新世时降生构造点重置为空串。调用方已复核本世尚未融
// 入——呈现守卫同口径，构造请求到不了结算；此处再兜底复核
// 一次，已融入则静默收尾、绝不覆盖既有体质。
export function settleWonderFuse(state: GameState, item: WonderItemDef): void {
  const c = state.character;
  if (!c || c.dead || c.wonderId) return;
  c.wonderId = item.id;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  c.lastRoll = { label: `奇物改命·${item.name}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你伸出手——「${item.name}」没入掌心，顺经脉沉入丹田，再不分彼此。${item.fuseText}自此本世修炼收益 +${WONDERS.cultivateBonusPct}%（与体质同寿、不可取出）。` };
  pushLog(state, c.lifeNo, "treasure", `✨ 奇物改命：你在「${locName}」融入奇物「${item.name}」——${item.fuseText}体质自此为「${item.constitution}」，本世修炼收益 +${WONDERS.cultivateBonusPct}%（常驻、不可取出；每世只可融入一件，奇物现世本世不再来）。`);
}

// ---------- U-442 观摩灵宝：顿悟结算 ----------
// 灵宝现世「凝神观摩」选项的结算（chooseOption 的 U-442 专
// 属分支调用）：判定掷出即计次——先把该件灵宝记入本世已
// 观摩清单（spiritViewed），成败都算用掉当世这一次、本世
// 不再呈现；再走一次探索判定（检定属性与难度以待决选项为
// 准，摆出时已按灵宝档位与玩家境界的相对差距算定；额外加
// 成只走探索仙命通道，难度另过钳制 modifier——有效难度不
// 超本场骰面上限 −1，绝不数学必败）：
// - 成功 → 顿悟：当前已学功法（修习中 + 本世留有进度记录
//   的，与功法页同口径）里未修满者等权随机一门 +1 层
//   （grantTechniqueLayer，层数口径与既有系统一致，修满
//   即精通并同步图鉴）；已学功法全部满层（或一门未学）
//   时折作一次修炼量的修为（配置 fallbackCultivation，走
//   既有 applyEffects 修为通道）；
// - 失败 → 无惩罚、无得失，只记一次观摩经历（lastRoll +
//   编年史日志留痕），该件灵宝本世不再呈现。
// 观摩只是顿悟：不获得灵宝本体、不新增法宝、不动传承点。
// 调用方已复核该件本世未观摩过——呈现守卫同口径；此处再
// 兜底复核一次，已观摩则静默收尾、绝不重复计次或发奖。
export function settleSpiritTreasureView(state: GameState, item: SpiritTreasureItemDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  if ((c.spiritViewed ?? []).includes(item.id)) return;
  c.spiritViewed = [...(c.spiritViewed ?? []), item.id];
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [spiritTreasureDcClampModifier(c)], "normal", { system: "explore" });
  const viewedCount = c.spiritViewed.length;
  const poolDone = viewedCount >= SPIRIT_TREASURES.items.length;
  if (!roll.success) {
    c.lastRoll = { label: `观摩灵宝·${item.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `你在「${item.name}」前站了很久，灵光照得眼睛发酸，脑子里却始终隔着一层雾——看得见它的势，摸不着它的理。缘分未到，这一回只当看了一场万年难遇的热闹：无惩罚、无得失，只留一段观摩的经历。而灵宝认这一眼——这件灵宝本世不会再为你现身了（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件）。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `观摩灵宝——缘分未到（判定明细：${roll.detail.text}）：你在「${locName}」的灵宝陈列地观摩先天灵宝「${item.name}」，未能顿悟——无奖无惩，只记下这一段观摩经历；这件灵宝本世不再呈现（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件${poolDone ? "，四件灵宝皆已观摩，灵宝现世本世不再来" : ""}）。`);
    return;
  }
  const learned = TECHNIQUES.filter((t) => c.techniqueId === t.id || (c.techProgress ? t.id in c.techProgress : false));
  const open = learned.filter((t) => !techProgressOf(c, t.id).mastered);
  if (open.length === 0) {
    applyEffects(state, { cult: SPIRIT_TREASURES.fallbackCultivation });
    c.lastRoll = { label: `观摩灵宝·${item.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${item.insightText}你心有所悟——只是你已学的功法都已修满，无处再落这一层顿悟，它便化作一股纯粹的灵机沉入丹田：修为 +${SPIRIT_TREASURES.fallbackCultivation}（约抵一次修炼）。这件灵宝本世不会再为你现身了（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件）。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_ok", `🔮 观摩灵宝——顿悟折修为（判定明细：${roll.detail.text}）：你在「${locName}」的灵宝陈列地观摩先天灵宝「${item.name}」心有所悟——已学功法皆已修满（或尚未学功法），顿悟无处落层，折作修为 +${SPIRIT_TREASURES.fallbackCultivation}。观摩只是顿悟，不取灵宝本体；这件灵宝本世不再呈现（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件${poolDone ? "，四件灵宝皆已观摩，灵宝现世本世不再来" : ""}）。`);
    return;
  }
  const picked = weighted(rngForNext(state, "spirit:insight-pick"), open.map((t) => ({ value: t, commonality: 1 })));
  const grant = picked ? grantTechniqueLayer(state, picked) : null;
  if (!picked || !grant) {
    applyEffects(state, { cult: SPIRIT_TREASURES.fallbackCultivation });
    c.lastRoll = { label: `观摩灵宝·${item.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${item.insightText}顿悟化作灵机沉入丹田：修为 +${SPIRIT_TREASURES.fallbackCultivation}。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_ok", `🔮 观摩灵宝——顿悟（判定明细：${roll.detail.text}）：你在「${locName}」的灵宝陈列地观摩先天灵宝「${item.name}」心有所悟，折作修为 +${SPIRIT_TREASURES.fallbackCultivation}（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件）。`);
    return;
  }
  const layerNote = grant.masteredNow
    ? `《${picked.name}》就此修满全部 ${picked.layers ?? 0} 层，臻至精通（圆满）——修炼加成自 +${grant.bonusBefore}% 提升至 +${grant.bonusAfter}%（精通档：沿功法加成档位上升一档），精通之名已录入知识图鉴，轮回不灭`
    : `《${picked.name}》精进一层——自第 ${grant.layerBefore} 层修至第 ${grant.layerAfter} 层（${techLayerText(picked, grant.after)}）`;
  c.lastRoll = { label: `观摩灵宝·${item.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${item.insightText}顿悟落在功法上：${layerNote}。观摩只是顿悟，灵宝本体仍留在陈列地——这件灵宝本世不会再为你现身了（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件）。`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `🔮 观摩灵宝——顿悟（判定明细：${roll.detail.text}）：你在「${locName}」的灵宝陈列地观摩先天灵宝「${item.name}」心有所悟——${layerNote}。观摩不取灵宝本体、不新增法宝；这件灵宝本世不再呈现（本世已观摩 ${viewedCount}/${SPIRIT_TREASURES.items.length} 件${poolDone ? "，四件灵宝皆已观摩，灵宝现世本世不再来" : ""}）。`);
}

// ---------- U-440 量劫临世：参与 / 旁观结算 ----------
// 参与结算（chooseOption 的 U-440 专属分支选「参与量劫」
// 时调用）：先把本世当环记为已结算（settled = "joined"，
// 判定掷出即落定、本世不再呈现），再走一次探索判定（检
// 定属性与难度以待决选项为准，摆出时已按环档位与玩家境
// 界的相对差距算定；额外加成只走探索仙命通道，难度另过
// 钳制 modifier——有效难度 ≤ 本场骰面上限 −1，绝不数学
// 必败，判定明细留痕可见环名与档位修正）：
// - 成功 → 传承点 +配置 joinLegacyPoints（直接入角色传
//   承点账）+ 修为一笔（配置量级按境界现算、走既有
//   applyEffects 修为通道，不自乘时代/纵深等倍率）；
// - 失败 → 仅气血折损（配置 failHpLoss，钳到至少留 1，
//   dead 恒 false、绝不调 checkDeath、不走死亡流程），
//   无其他惩罚。
// 调用方已复核本世当环未结算——呈现守卫同口径；此处再
// 兜底复核一次，已结算则静默收尾、绝不重复结算。
export function settleCalamityJoin(state: GameState, ring: CalamityRingDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const chain = calamityChainOf(state);
  if (chain.settled !== "") return;
  state.calamityChain = { ...chain, settled: "joined" };
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [calamityDcClampModifier(c)], "normal", { system: "explore" });
  const ringNote = `第 ${chain.cycle} 周期第 ${chain.ringIndex + 1} 环`;
  if (!roll.success) {
    const hpBefore = c.hp;
    c.hp = Math.max(1, c.hp - CALAMITY_CHAIN.failHpLoss);
    const hpLost = hpBefore - c.hp;
    c.lastRoll = { label: `量劫临世·${ring.name}·参与`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `${ring.failText}（「${ring.name}」档位 ${ring.tier}，难度按相对差距标定，判定明细可见。）气血 −${hpLost}（余 ${c.hp}）——量劫只伤人、不取命：无其他惩罚，这一环记为已参与。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `量劫临世——参与受挫（判定明细：${roll.detail.text}）：你投身${ringNote}「${ring.name}」，没能站住劫眼——仅气血折损 ${hpLost}（余 ${c.hp}，量劫不取命、不走死亡流程），无其他惩罚。本世当环已结算（参与），量劫临世本世不再来。`);
    return;
  }
  const cult = calamityCultivationFor(c.realmIdx);
  c.legacyPoints += CALAMITY_CHAIN.joinLegacyPoints;
  applyEffects(state, { cult });
  c.lastRoll = { label: `量劫临世·${ring.name}·参与`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${ring.joinText}（「${ring.name}」档位 ${ring.tier}，难度按相对差距标定，判定明细可见。）参与量劫得成：传承点 +${CALAMITY_CHAIN.joinLegacyPoints}、修为 +${cult}。`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `量劫临世——参与得成（判定明细：${roll.detail.text}）：你投身${ringNote}「${ring.name}」并站住了劫眼——传承点 +${CALAMITY_CHAIN.joinLegacyPoints}、修为 +${cult} 到账。本世当环已结算（参与），量劫临世本世不再来。`);
  // 第 21 批 U-091：亲身投进量劫站住劫眼，是最实的历劫——
  // 劫力按配置入账（失败受挫不算历劫得成、不入账）。
  gainTribulationPower(state, MEMORY_ANCHORS.tribulationPower.gains.calamity, "参与量劫得成");
}

// 旁观结算（chooseOption 的 U-440 专属分支选「旁观其变」
// 时调用）：无判定、无风险，直接结算——本世当环记为已
// 结算（settled = "watched"，本世不再呈现），修为小额
//（参与成功修为按配置比例折算，走既有修为通道），无
// 传承点。编年史记「旁观」。兜底复核与参与结算同口径。
export function settleCalamityWatch(state: GameState, ring: CalamityRingDef): void {
  const c = state.character;
  if (!c || c.dead) return;
  const chain = calamityChainOf(state);
  if (chain.settled !== "") return;
  state.calamityChain = { ...chain, settled: "watched" };
  const cult = calamityWatchCultivationFor(c.realmIdx);
  applyEffects(state, { cult });
  const ringNote = `第 ${chain.cycle} 周期第 ${chain.ringIndex + 1} 环`;
  c.lastRoll = { label: `量劫临世·${ring.name}·旁观`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `${ring.watchText}旁观其变：无判定、无风险——修为 +${cult}（参与得成的一半），无传承点。这一环，你选择站在岸边看完。` };
  pushLog(state, c.lifeNo, "event", `量劫临世——旁观：你站在劫气之外，看${ringNote}「${ring.name}」从起势到落幕——无判定、无风险，得旁观感悟修为 +${cult}（参与得成的一半），无传承点。本世当环已结算（旁观），量劫临世本世不再来。`);
}

// ---------- U-441 避劫事件结算 ----------
// 避劫结算（chooseOption 的 U-441 专属分支调用；按已递交草
// 稿口径）：二选——「躲」走一次 Q34 探索判定（机缘，难度以
// 待决选项为准、摆出时已按境界斜率算定）：躲过得固定档奖励
// （灵石 / 矿石材料 / 前世线索碎片，种子流 dodge:reward 三
// 选一，档位固定不随境界放大）；没躲过只受轻伤。「硬扛」
// 不掷骰、同样的轻伤、无奖励。两条红线：① 气血折损钳到至
// 少留 1；② 绝不调 checkDeath——避劫失败不触发死亡 / 轮回
// / 走火入魔的任何一条。奖励走既有通道（灵石/碎片经
// applyEffects、矿石经 ores 材料通道），不吃地点衰减。
export function settleDodgeCalamity(state: GameState, skin: CalamityDodgeSkinDef, opt: { attr: string; dc: number } | null): void {
  const c = state.character;
  if (!c || c.dead) return;
  const hurt = () => {
    const hpBefore = c.hp;
    c.hp = Math.max(1, c.hp - CALAMITY_DODGE.failHpLoss);
    return hpBefore - c.hp;
  };
  if (!opt) {
    const lost = hurt();
    c.lastRoll = { label: `避劫·${skin.name}·硬扛`, dice: 0, bonus: 0, total: 0, dc: 0, success: false, text: `${skin.failText}你选择硬扛这一劫：气血 −${lost}（余 ${c.hp}）——劫数只伤人、不取命，无奖励。` };
    pushLog(state, c.lifeNo, "event_fail", `避劫——硬扛「${skin.name}」：你没躲，硬生生受了这一劫——仅气血折损 ${lost}（余 ${c.hp}，劫数不取命、不走死亡流程），无奖励。`);
    return;
  }
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
  if (!roll.success) {
    const lost = hurt();
    c.lastRoll = { label: `避劫·${skin.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `${skin.failText}（判定明细可见。）气血 −${lost}（余 ${c.hp}）——躲劫失败只受轻伤，劫数不取命。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `避劫——没躲过「${skin.name}」（判定明细：${roll.detail.text}）：劫气擦身而过——仅气血折损 ${lost}（余 ${c.hp}，劫数不取命、不走死亡流程），无奖励。`);
    return;
  }
  const pick = rngForNext(state, "dodge:reward").int(0, 2);
  let rewardText = "";
  if (pick === 0) {
    applyEffects(state, { stones: CALAMITY_DODGE.rewardStones });
    rewardText = `灵石 +${CALAMITY_DODGE.rewardStones}`;
  } else if (pick === 1) {
    const tier = weighted(rngForNext(state, "dodge:ore-tier"), FORGE.tiers.map((t) => ({ value: t, commonality: t.dropWeight })));
    if (tier) {
      c.ores[tier.id] = oreCountFor(c, tier.id) + CALAMITY_DODGE.rewardOreCount;
      rewardText = `${tier.tier}阶矿石「${tier.name}」×${CALAMITY_DODGE.rewardOreCount}（已入行囊，现有 ${c.ores[tier.id]} 块）`;
    }
  } else {
    applyEffects(state, { shard: CALAMITY_DODGE.rewardShard });
    rewardText = `前世线索（记忆碎片）+${CALAMITY_DODGE.rewardShard}`;
  }
  c.lastRoll = { label: `避劫·${skin.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${skin.okText}（判定明细可见。）躲过一劫，天道压惊：${rewardText}。`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `避劫——躲过「${skin.name}」（判定明细：${roll.detail.text}）：${skin.okText} 躲劫之赏：${rewardText}。`);
  // 第 21 批 U-091：亲身躲过一劫也是历劫——劫力按配置入账
  // （硬扛与没躲过不入账）。
  gainTribulationPower(state, MEMORY_ANCHORS.tribulationPower.gains.dodge, "躲过一劫");
}

// ---------- U-431 跨世旁观大事件结算 ----------
// 旁观见证的结算（chooseOption 的 U-431 专属分支调用）：无判
// 定、无斗法、无代价——选定即见证落定：见证记录追加进跨世
// 见证集 witnessedLegends（只增不删、轮回不清零），带感悟收
// 益的抉择按配置走既有 applyEffects 通道发放（修为/灵石/业
// 力，小额、一则一得，红线在配置加载自检锁死），纯叙事抉择
// 不发分毫。见证当刻双写编年史：一条见证记录（抉择与收益
// 可对账）、一条世界背景回响（echoText——这则传说自此成为
// 后世的世界背景，降生页与见闻录据见证集回响）。调用方已复
// 核该传说未被见证过——呈现守卫同口径；此处再兜底复核一
// 次，已见证则静默收尾、绝不重复记录或重复发奖。
export function settleLegendWitness(state: GameState, legend: LegendDef, choice: LegendChoiceDef): void {
  const c = state.character;
  if (!c || c.dead) return;
  const seen = state.witnessedLegends ?? [];
  if (seen.some((w) => w.legendId === legend.id)) return;
  const reward = choice.reward;
  const gains = reward ? formatEffectGains(reward) : "";
  if (reward) applyEffects(state, reward);
  const entry: WitnessedLegend = {
    id: seen.reduce((m, w) => Math.max(m, w.id), 0) + 1,
    legendId: legend.id, name: legend.name, choiceLabel: choice.label,
    witnessLife: c.lifeNo, echoText: legend.echoText,
  };
  state.witnessedLegends = [...seen, entry];
  c.lastRoll = { label: `旁观大事件·${legend.name}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `${choice.resultText}${reward ? `（见证感悟：${gains}）` : ""}这一幕，你以旁观者的身份看完了——不参战、不插手，只记录。从今往后，这则传说也是你的来历之一。` };
  pushLog(state, c.lifeNo, "event", `🔭 旁观大事件：你以「${legend.witnessForm}」之身的视角见证了传说「${legend.name}」——抉择「${choice.label}」${reward ? `，得见证感悟 ${gains}` : "，纯然见证、无所得亦无所失"}。见证已记入见闻录（跨世存续，每则传说一生只见证一次）。`);
  pushLog(state, c.lifeNo, "event", `🌌 世界背景：${legend.echoText}`);
}

// ---------- U-432 借尸转生凭据取得结算 ----------
// 借尸凭据现世「收下凭据」的结算（chooseOption 的 U-432 专
// 属分支调用）：无判定、无代价——凭据落盘进 GameState 单槽
//（corpseCredential），本世内持有、跨死亡保留到轮回结算；
// 二档把具名身份的固定字段（名号/出身/起始灵石附带）按配置
// 快照进凭据，一档只记档位（出身降生时才掷）。调用方已复
// 核当前未持有凭据——呈现守卫同口径；此处再兜底复核一次，
// 已持有则静默收尾、绝不覆盖既有凭据。
export function settleCorpseTake(state: GameState, tier: string, identity: CorpseIdentityDef | null): void {
  const c = state.character;
  if (!c || c.dead || state.corpseCredential) return;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  if (tier === "identity" && identity) {
    state.corpseCredential = {
      tier: "identity", identityId: identity.id,
      name: identity.name, origin: identity.origin, bonusStones: identity.bonusStones,
      foundLife: c.lifeNo, foundLocationName: locName,
    };
    c.lastRoll = { label: `借尸转生·逝者身份「${identity.name}」`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你把「${identity.name}」的尸身与身份一并收下，以秘法封存——这一世走到尽头时，轮回结算会多一个选择：借这具身份转生，下一世就顶着${identity.name}的名字、以「${identity.origin}」的出身降生，还带着他留下的一份家底（起始灵石 +${identity.bonusStones}）。不选也无妨——凭据只等到这次轮回，不选即作废，照常随机出身，绝不卡住轮回。` };
    pushLog(state, c.lifeNo, "treasure", `⚰️ 借尸凭据：在「${locName}」收下逝者身份「${identity.name}」（${identity.origin}，附带起始灵石 +${identity.bonusStones}）——凭据封存随身，本世内持有、跨死亡保留到轮回结算；结算时可选借尸转生，不选则作废。`);
    return;
  }
  state.corpseCredential = {
    tier: "corpse", identityId: "", name: "", origin: "", bonusStones: 0,
    foundLife: c.lifeNo, foundLocationName: locName,
  };
  c.lastRoll = { label: `借尸转生·${CORPSE_REBIRTH.corpseTitle}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你把这具无主尸身收下，以秘法封存——这一世走到尽头时，轮回结算会多一个选择：借这具尸身转生，下一世的出身不再全凭天意乱掷，而是落进一个中档的出身里（降生时掷定）；姓名照常，命格、灵根、天赋仍走原来的降生抽选。不选也无妨——凭据只等到这次轮回，不选即作废，照常随机出身，绝不卡住轮回。` };
  pushLog(state, c.lifeNo, "treasure", `⚰️ 借尸凭据：在「${locName}」收下一具无主尸身——凭据封存随身，本世内持有、跨死亡保留到轮回结算；结算时可选借尸转生（下一世出身落中档），不选则作废。`);
}

// ---------- U-435 金手指延迟开启：推演/预知类能力门闩 ----------
// 计划原文：推演/预知类能力延迟开启——第一世前期无模拟辅
// 助，解锁节点为第一世十六岁，解锁前相关入口不可见。当前
// 游戏内实际存在的推演/预知类能力只有 U-433 寿元回溯（能
// 力键 retrocognition）；卜卦推演副职尚未实装、无对象可
// 锁，其落地时按同一门闩挂 retroGateUnlocked。
// 门闩规则（自主口径，用户可否决）：
// - 解锁条件 = 第一世年满配置 unlockAgeYears 岁（16，按累
//   计月份推导年龄，与 U-608 细时钟同口径）；
// - 一旦解锁为永久解锁：跨世标记 retroUnlocked 置 true 后
//   永不清零，第二世起开局即有（金手指觉醒一次即随魂走）；
// - 未解锁期间三层一致：回溯之机探索事件不呈现（actions-
//   play 的 maybePresentRetroChance 守卫第一条）、社交页回
//   溯入口整段不可见（respond 下发 unlocked、客户端整段不
//   渲染）、retrocognize 服务端同口径拦截（actions-world）；
// - 解锁瞬间记一条一次性觉醒叙事日志（配置 awakenLog，只
//   叙事、不发任何奖励）；角色页不摆未解锁占位（不可见即
//   不存在）。
// 谓词：已置永久标记、或已进入第二世起、或第一世年龄达标
// 任一成立即解锁。sync 幂等：标记已置或未达条件时一字不
// 动，可在读档（loadState）、时间推进（advanceMonths）与
// 降生构造点重复调用；角色已陨落时只置标记、不写日志（与
// syncArtifactGate 同口径）。
export function retroGateUnlocked(state: GameState): boolean {
  return retroGateOpen(state.retroUnlocked, state.character);
}
// 谓词本体（respond 的 toCharacter 只持有角色与永久标记时同
// 口径调用，保证下发状态与服务端守卫永远一致）。
export function retroGateOpen(unlockedFlag: boolean, c: Character | null): boolean {
  if (unlockedFlag) return true;
  if (!c) return false;
  if (c.lifeNo >= 2) return true;
  return Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear) >= RETROCOGNITION.unlockAgeYears;
}
export function syncRetroGate(state: GameState): void {
  if (state.retroUnlocked) return;
  const c = state.character;
  if (!c) return;
  if (c.lifeNo < 2 && Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear) < RETROCOGNITION.unlockAgeYears) return;
  state.retroUnlocked = true;
  // 觉醒文案按触发口径分流：第一世跨龄（或降生即满龄）用
  // 「十六岁这年」本篇文案；第二世起补觉醒时角色未必十六
  // 岁，改用不带年龄的随魂觉醒文案，免得日志自相矛盾。
  if (!c.dead) pushLog(state, c.lifeNo, "event", c.lifeNo >= 2 ? RETROCOGNITION.awakenLogRebirth : RETROCOGNITION.awakenLog);
}

// 第 21 批 U-089：记忆觉醒同步——保留下来的上一世记忆要等角
// 色年满配置 awakenAge 岁才「觉醒」可查（只改觉醒时机、不改
// Q12 保留率）。谓词：有保留记忆（memoryTier 命中上一世且未
// 封印）且年龄达门槛。降生年龄 16 恒 ≥ 门槛 10，现行流程下
// 降生即觉醒（构造点按公式给 true）；本函数只在真跨过门槛
// 的当刻（构造幼龄档等）置 true 并记一条觉醒日志，与 sync-
// RetroGate 同口径（loadState 与 advanceMonths 各挂一处）。
export function memoryAwakenedNow(c: Character): boolean {
  return c.memoryTier > 0 && !c.sealedMemory && c.age >= MEMORY_ANCHORS.awakenAge;
}
export function syncMemoryAwakening(state: GameState): void {
  const c = state.character;
  if (!c || c.memoryAwakened) return;
  if (!memoryAwakenedNow(c)) return;
  c.memoryAwakened = true;
  if (!c.dead) pushLog(state, c.lifeNo, "event", `🌅 记忆觉醒：年满 ${MEMORY_ANCHORS.awakenAge} 岁这一年，脑海里那团雾忽然散开——上一世的记忆，原原本本地回来了（觉醒只改时机：记得多少，仍由陨落那一刻的判定说了算）。`);
}

// 第 21 批 U-091：劫力入账——历劫（突破/渡劫/量劫/避劫）按
// 配置 gains 入账本世劫力，封顶 maxCharge；攒满的当刻记一条
// 播报（只在由未满跨到满时记，同世不重复）。劫力只在本世
// 陨落结算时兑现一次保记忆（见 buildReincarnation），轮回
// 重置、不跨世结转。
export function gainTribulationPower(state: GameState, amount: number, sourceLabel: string): void {
  const c = state.character;
  if (!c || c.dead || amount <= 0) return;
  const max = MEMORY_ANCHORS.tribulationPower.maxCharge;
  const before = Math.max(0, Math.min(max, c.tribulationPower ?? 0));
  const after = Math.min(max, before + amount);
  c.tribulationPower = after;
  if (before < max && after >= max) {
    pushLog(state, c.lifeNo, "event", `🌩️ 劫力攒满：历劫积下的劫力已盈满（${max}/${max}）——这一世若终究要走到轮回那一步，攒满的劫力会替你保住这一世的记忆一次（判定之外的一次，不吃保留率；走火入魔魂飞魄散、或规则明言只留法宝时，劫力也保不住）。`);
  } else if (after > before) {
    pushLog(state, c.lifeNo, "event", `🌩️ 劫力 +${after - before}（${sourceLabel}）：劫力 ${after}/${max}——攒满后，本世陨落时可保记忆一次。`);
  }
}

// ---------- 第 23 批：忘情水/陨丹/知识折算/跨世底牌 ----------

// U-101：知识图鉴当前的知识量——收录一门计 1、曾精通一门
// 再额外计 1（精通的知识更「沉」）。折算只认超出跨世计数
// 器（knowledgeCountedUnits）的增量，同一份知识永不重折。
export function codexKnowledgeUnits(state: GameState): number {
  const codex = state.knowledgeCodex ?? {};
  let units = 0;
  for (const e of Object.values(codex)) { units += 1; if (e?.mastered) units += 1; }
  return units;
}

// U-102：跨世底牌「洞玄之眼」给探索检定的加成（等级 × 配置
// 每级加成）；等级为 0（未觉醒）时为 0、既有检定逐字不变。
export function trumpCardExploreBonus(state: GameState): number {
  return Math.max(0, Math.min(MEMORY_SEALS.trumpCard.maxLevel, state.trumpCardLevel ?? 0)) * MEMORY_SEALS.trumpCard.exploreBonusPerLevel;
}

// U-098：忘情水触景恢复——角色身处某个尚未消费的触景地点
// 时，封印的记忆恢复一段（旅行抵达与探索两处挂钩，与失物
// 找回同口径：只在真抵达/真探索时触发，读档不触发）。恢
// 复满额时记尽复日志；封印对象保留（restored == total 后
// active 派生为否），不再重复触发。返回是否恢复了一段。
export function maybeRestoreWangqing(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || !c.wangqing) return false;
  const idx = c.wangqing.pending.indexOf(c.locationId);
  if (idx < 0) return false;
  const trig = wangqingTriggerById(c.locationId);
  c.wangqing.pending.splice(idx, 1);
  c.wangqing.restored += 1;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  if (c.wangqing.restored >= c.wangqing.total) {
    pushLog(state, c.lifeNo, "event", `💧 忘情水 · 触景生情（${c.wangqing.restored}/${c.wangqing.total}）：${trig?.sceneText ?? ""}——最后一道封印也解开了：上一世的记忆，自此完整地回到你身上（封印只改了恢复的时机，记得多少仍由陨落那一刻的判定说了算）。`);
  } else {
    pushLog(state, c.lifeNo, "event", `💧 忘情水 · 触景生情（${c.wangqing.restored}/${c.wangqing.total}）：${trig?.sceneText ?? `在「${locName}」，上一世的一段记忆忽然回来了。`}——还剩 ${c.wangqing.total - c.wangqing.restored} 段封着，要到别处触景才想得起来。`);
  }
  return true;
}

// U-099：陨丹解除同步——封印在身且解除条件（境界达配置档
// 且主线碎片达配置数）达成时落定解除并记一条日志；未达标
// 时不动。与 syncMemoryAwakening 同口径挂 advanceMonths 与
// loadState 两处，只在真解除的当刻记日志。
export function syncFatePill(state: GameState): void {
  const c = state.character;
  if (!c || !c.fatePill || c.dead) return;
  const cfg = MEMORY_SEALS.fatePill;
  if (c.realmIdx < cfg.unlockRealmIdx) return;
  if ((state.mainline?.shards ?? 0) < cfg.unlockShards) return;
  c.fatePill = false;
  pushLog(state, c.lifeNo, "event", `💊 陨丹化开：修为踏入${realmsFor(state.settings)[cfg.unlockRealmIdx]?.name ?? "下一境"}、前世之谜又拼回 ${cfg.unlockShards} 枚碎片——封着情感的那枚陨丹，终于在丹田里化开了。社交与前世记忆，自此不再受封（陨丹只锁过往来与展示，从没动过你的根骨）。`);
}

/**
 * 第 24 批 U-119：封存修为接力寻回同步——封存槽有存量且本世
 * 境界达到配置寻回境界时，把封存修为接力入账（过 U-070 每
 * 世上限钳制、与直写通道同口）并清槽、留痕一次。挂 adva-
 * nceMonths 与 loadState 两处（与 syncFatePill 同口径）：境
 * 界只在升境时变，升境必经时间推进或读档对齐，不会漏寻。
 * 未达境界时不动——封存跨世接力，寻不回就等下一世。
 */
export function syncSealedCultivation(state: GameState): void {
  const store = state.sealedCultivation;
  const c = state.character;
  if (!store || store.amount <= 0 || !c || c.dead) return;
  if (c.realmIdx < ATTRITION.sealedCultivation.retrieveRealmIdx) return;
  const gain = clampLifeCultGain(state, c, store.amount);
  c.cultivation += gain;
  c.totalCultivation += gain;
  const realmName = realmsFor(state.settings)[ATTRITION.sealedCultivation.retrieveRealmIdx]?.name ?? "";
  pushLog(state, c.lifeNo, "system", `🔗 封存修为 · 接力寻回：修至${realmName}，第 ${store.fromLifeNo} 世封进载体的 ${store.amount} 点修为循着封印回到了你身上${gain < store.amount ? `（本世修为上限钳制下实入 ${gain} 点，余数随封印散去）` : ""}——前世封下的，后世接着走，这就是接力。`);
  state.sealedCultivation = null;
}

// ---------- 第 25 批：庄园 / 丹药品质 / 蓝图 / 根基感悟 ----------

/** U-108/U-118：庄园当前等级——累计建设点查配置门槛派生（只升不降）。 */
export function manorLevelOf(state: GameState): number {
  const pts = state.manor?.points ?? 0;
  let level = 0;
  for (const t of ATTRITION.manor.levelThresholds) if (pts >= t) level++;
  return level;
}
/** U-108/U-118：庄园给在世修炼收益的加成百分比（等级 × 配置）。 */
export function manorCultivatePct(state: GameState): number {
  return manorLevelOf(state) * ATTRITION.manor.cultivatePctPerLevel;
}
/** 距下一级还差的建设点（满级返回 null）。 */
export function manorNextLevelIn(state: GameState): number | null {
  const level = manorLevelOf(state);
  const next = ATTRITION.manor.levelThresholds[level];
  if (next === undefined) return null;
  return Math.max(0, next - (state.manor?.points ?? 0));
}
/**
 * 庄园福荫落定（降生/创建构造点在新角色落盘后调用）：开局灵
 * 石按等级加给（等级 × 配置），只在确有等级时记日志。第一世
 * 庄园恒 0 级、不动分毫。
 */
export function applyManorBirthright(state: GameState, c: Character): void {
  const level = manorLevelOf(state);
  if (level <= 0) return;
  const stones = level * ATTRITION.manor.startStonesPerLevel;
  if (stones > 0) {
    c.stones += stones;
    pushLog(state, c.lifeNo, "system", `🏡 家族庄园：先辈经营的庄园已是 ${level} 级——这一世开局，庄里按例拨给你 ${stones} 灵石作安家费（每级 ${ATTRITION.manor.startStonesPerLevel} 灵石），在世修炼另有 +${manorCultivatePct(state)}% 的庄园福荫。`);
  }
}

export type BrkTierId = "low" | "mid" | "high";
/**
 * U-116：破境丹品质分账对账——pills.brk（总数本体）与 brkTiers
 * （分账）之差：多出的归下品（未标品质的入账皆下品口径），
 * 短缺时自下品起依次扣减。幂等、无副作用于总数；读档与突破
 * 参数组装前调用。
 */
export function syncBrkTiers(c: Character): void {
  if (!c.brkTiers) c.brkTiers = { low: 0, mid: 0, high: 0 };
  const t = c.brkTiers;
  const sum = t.low + t.mid + t.high;
  const total = Math.max(0, c.pills?.brk ?? 0);
  if (sum < total) { t.low += total - sum; return; }
  let excess = sum - total;
  for (const k of ["low", "mid", "high"] as const) {
    if (excess <= 0) break;
    const cut = Math.min(t[k], excess);
    t[k] -= cut; excess -= cut;
  }
}
/** U-116：当前最高品质的破境丹档（无丹返回 null）——消耗恒自最高档起。 */
export function bestBrkTier(c: Character): BrkTierId | null {
  syncBrkTiers(c);
  const t = c.brkTiers;
  if (t.high > 0) return "high";
  if (t.mid > 0) return "mid";
  if (t.low > 0) return "low";
  return null;
}
/** U-116：按品质入账一颗破境丹（总数与分账同增）。 */
export function addBrkPill(c: Character, tier: BrkTierId): void {
  if (!c.brkTiers) c.brkTiers = { low: 0, mid: 0, high: 0 };
  syncBrkTiers(c);
  c.pills.brk += 1;
  c.brkTiers[tier] += 1;
}
/** U-116：自炼丹药的品质档——按炼丹熟练度等级查配置门槛。 */
export function brkTierForAlchemyLevel(level: number): BrkTierId {
  if (level >= ATTRITION.pillQuality.alchemyHighLevel) return "high";
  if (level >= ATTRITION.pillQuality.alchemyMidLevel) return "mid";
  return "low";
}
/**
 * U-116：消耗一颗破境丹（渡劫成功升境时）——自最高品质档扣
 * 减，返回所耗档位 id（无丹可耗时返回 null、总数不动）。
 */
export function consumeBrkPill(c: Character): BrkTierId | null {
  const tier = bestBrkTier(c);
  if (!tier) return null;
  c.pills.brk = Math.max(0, c.pills.brk - 1);
  c.brkTiers[tier] -= 1;
  return tier;
}
/**
 * U-116：本次大突破将消耗的那颗破境丹的品质修正——仅当下一
 * 步是大境界突破且囊中有丹时计入（小突破不耗丹、不吃品质
 * 修正，防同一颗丹反复白嫖）；预览与实掷共用 breakthrough-
 * CheckParams、同源同值。
 */
export function pillQualityBonusFor(state: GameState, c: Character): { bonus: number; tier: BrkTierId | null } {
  if (!isMajorBreakthroughNext(c, state.settings)) return { bonus: 0, tier: null };
  const tier = bestBrkTier(c);
  if (!tier) return { bonus: 0, tier: null };
  return { bonus: pillTierById(tier).breakthroughBonus, tier };
}

/** U-117：蓝图条目的展示名（法宝/功法名，未知回退条目 id）。 */
export function blueprintItemName(bp: BlueprintEntryDef): string {
  return bp.kind === "artifact" ? (artifactById(bp.itemId)?.name ?? bp.itemId) : (techById(bp.itemId)?.name ?? bp.itemId);
}
/**
 * U-117 第一步「得蓝图」：探索落定后按配置概率掷一次（种子
 * 流 blueprint:find）——池中尚有未得蓝图时等权抽一张记入跨
 * 世进度（found）。拾蛋同位钩子：不占待决事件槽位、不发奖
 * 励，只记一条日志。池尽或未掷中时不留痕。
 */
export function maybeFindBlueprint(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  if (!state.blueprints) state.blueprints = {};
  const missing = ATTRITION.blueprints.pool.filter((b) => !state.blueprints[b.id]);
  if (missing.length === 0) return false;
  if (!rngForNext(state, "blueprint:find").chance(ATTRITION.blueprints.findChancePct / 100)) return false;
  const bp = weighted(rngForNext(state, "blueprint:pick"), missing.map((b) => ({ value: b, commonality: 1 })));
  if (!bp) return false;
  state.blueprints[bp.id] = "found";
  pushLog(state, c.lifeNo, "treasure", `📐 蓝图：在「${locById(c.locationId)?.name ?? c.locationId}」的际遇余烬里，你拾得一卷前人留下的图谱——「${blueprintItemName(bp)}」的炼制/修习蓝图。蓝图只是图：花 ${ATTRITION.blueprints.unlockCostLegacy} 点传承点将其解锁（地图页「蓝图」区），它才会进后世的遇合池——新世开局，便有机会遇上它。`);
  return true;
}
/**
 * U-117 第三步「入池遇合」：已解锁且本世未遇合的蓝图，在探
 * 索落定后按配置概率（种子流 blueprint:resonance）共鸣现
 * 世——法宝走既有认主通道（settleArtifactGrant：槽空认主、
 * 门槛封存、槽占折灵石），功法走既有收录口（槽空学会并录
 * 图鉴；槽占/学不了折参悟，与残页同口径）。每图每世至多遇
 * 合一次（blueprintClaimed 记账）。
 */
export function maybeBlueprintResonance(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  if (!state.blueprints) state.blueprints = {};
  if (!c.blueprintClaimed) c.blueprintClaimed = [];
  const ready = ATTRITION.blueprints.pool.filter((b) => state.blueprints[b.id] === "unlocked" && !c.blueprintClaimed.includes(b.id));
  if (ready.length === 0) return false;
  if (!rngForNext(state, "blueprint:resonance").chance(ATTRITION.blueprints.resonanceChancePct / 100)) return false;
  const bp = weighted(rngForNext(state, "blueprint:resonance-pick"), ready.map((b) => ({ value: b, commonality: 1 })));
  if (!bp) return false;
  c.blueprintClaimed.push(bp.id);
  const name = blueprintItemName(bp);
  if (bp.kind === "artifact") {
    const outcome = settleArtifactGrant(state, c, bp.itemId, { stones: 60 });
    if (outcome) pushLog(state, c.lifeNo, "treasure", `📐 蓝图遇合：前世解锁的蓝图在识海里微微发烫——「${name}」竟就藏在「${locById(c.locationId)?.name ?? c.locationId}」左近。${artifactGrantOutcomeText(state, c, bp.itemId, outcome, { stones: 60 })}（蓝图三步走：得图 → 解锁 → 入池遇合，本世这一图不再重现）。`);
    return true;
  }
  const tech = techById(bp.itemId);
  if (!tech) return false;
  if (!c.techniqueId && !techniqueBlockedByNoRoot(c, tech) && !techniqueBlockedByOrigin(c, tech) && !techniqueBlockedBySchool(c, tech)) {
    c.techniqueId = tech.id;
    const learnInfo = recordTechniqueLearned(state, c, tech.id);
    pushLog(state, c.lifeNo, "treasure", `📐 蓝图遇合：前世解锁的蓝图在识海里铺展开来——正是「${name}」的修习图谱（${tech.desc}）。照图参悟，你学会了这门功法，并录入知识图鉴${learnInfo.relearned ? `；图鉴旧有此功，重学自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%` : ""}（蓝图三步走：得图 → 解锁 → 入池遇合，本世这一图不再重现）。`);
  } else {
    applyEffects(state, { cult: 45 });
    pushLog(state, c.lifeNo, "treasure", `📐 蓝图遇合：前世解锁的「${name}」修习图谱在识海里铺展开来——${c.techniqueId ? "你已在修习功法，此图不再另学" : "此功与你这一世的根骨/出身不合，学不了"}，图谱化作参悟：修为 +45（蓝图三步走：得图 → 解锁 → 入池遇合，本世这一图不再重现）。`);
  }
  return true;
}

/**
 * U-121：根骨窥伺呈现——境界达配置门槛、根基感悟未在身、本
 * 世未护骨成功时，探索落定后按配置概率（种子流 root-loss:
 * present）摆成待决事件（护骨迎战 / 舍骨保命二选）；已有待
 * 决事件时不摆、不掷骰。呈现本身不耗任何资源。
 */
export function maybePresentRootLoss(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead || c.pendingEvent || c.route || c.tribulation) return false;
  if (c.realmIdx < ATTRITION.rootInsight.minRealmIdx) return false;
  if (c.rootInsight || c.rootLossWarded) return false;
  if (!rngForNext(state, "root-loss:present").chance(ATTRITION.rootInsight.presentChancePct / 100)) return false;
  const dc = ATTRITION.rootInsight.fightDcBase + ATTRITION.rootInsight.fightDcPerRealm * c.realmIdx;
  c.pendingEvent = {
    id: "root-loss",
    title: "根骨窥伺",
    desc: `一名来历不明的黑袍修士拦住去路，目光像钩子一样钉在你的脊背上：「好一副根骨——天生的炉鼎之资。自己留下，还是我来取？」他盯上的，是你这一身修为的根基。护骨迎战，胜了他自会退去；舍骨保命，人活着，修为与根基却要被他生生抽走——只是根骨被夺、感悟犹在，重修未必不是一条更快的路。`,
    art: "ev-peril",
    options: [
      { label: "护骨迎战", hint: `一次体魄判定（难度 ${dc}）：胜则夺回他怀中灵石 ${ATTRITION.rootInsight.wardStones}、此人本世不再现身；败则根骨被夺、修为尽失`, attr: "body", dc },
      { label: "舍骨保命", hint: `不掷骰：修为尽失、境界跌回炼气，但根基与感悟犹在（重修加速、追回后反而更强），另得业力 +${ATTRITION.rootInsight.surrenderKarma}`, attr: "body", dc: 0 },
    ],
    rootLoss: { dc },
  };
  pushLog(state, c.lifeNo, "event", `🦴 根骨窥伺：黑袍修士拦路索骨——护骨迎战，或舍骨保命？（根骨被夺不是终点：根基感悟犹在，重修另有加成。）`);
  return true;
}
/**
 * U-121：修为尽失落定——境界/阶位跌回炼气起点、当前修为清
 * 零、气血法力按炼气档重算；根基感悟记下尽失前止步境界（追
 * 回目标）。累计修为（totalCultivation，结算口径）不动——尽
 * 失的是这一身现修为，不是这一世活过的账。
 */
export function applyRootLoss(state: GameState, c: Character, causeText: string): void {
  const peakRealmIdx = c.realmIdx;
  const peakRealmName = realmText(c, state.settings);
  const def = realmsFor(state.settings)[0]!;
  c.realmIdx = 0; c.stageIdx = 0; c.cultivation = 0;
  c.maxHp = def.hp; c.hp = def.hp; c.maxMp = def.mp; c.mp = def.mp;
  c.rootInsight = { peakRealmIdx, peakRealmName, surpassed: false };
  pushLog(state, c.lifeNo, "event", `🦴 修为尽失（${causeText}）：根骨被生生抽走，你跌回炼气起点，一身修为散尽——但根基还在、感悟犹在：追回${peakRealmName}之前，重修收益 +${ATTRITION.rootInsight.recultivateBonusPct}%；一旦追回并超越，这一世的突破另有 +${ATTRITION.rootInsight.surpassedBreakthroughBonus} 的「破而后立」加成。散功是自己选的路，这一回，是命把重修的机会塞回了你手里。`);
}
/** U-121：根基感悟的突破加成（追回并超越后本世常驻；未落定时 0）。 */
export function rootInsightBreakthroughBonus(c: Character): number {
  return c.rootInsight?.surpassed ? ATTRITION.rootInsight.surpassedBreakthroughBonus : 0;
}

// ---------- U-433 寿元回溯：机会取得与回溯结算 ----------
// 回溯之机「收下」的结算（chooseOption 的 U-433 专属分支调
// 用）：无判定、无代价——机会 +1 记入角色 retroChances（本
// 世制），封顶配置 maxChances（呈现守卫同口径先拦满额，此
// 处再兜底钳制一次，构造请求绝不溢出上限）。
export function settleRetroTake(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  c.retroChances = Math.min(RETROCOGNITION.maxChances, Math.max(0, Math.floor(c.retroChances ?? 0)) + 1);
  const locName = locById(c.locationId)?.name ?? c.locationId;
  c.lastRoll = { label: `寿元回溯·${RETROCOGNITION.title}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你收下这点时光碎片——回溯之机 +1（现有 ${c.retroChances}/${RETROCOGNITION.maxChances} 次）。日后在社交页对一位已结识之人发动回溯：付寿元 ${RETROCOGNITION.costYears} 年，换回其一生里的一条真信息（功法线索 / 遗藏位置 / 仇敌关系其一）。回溯只看、不动——对方的好感、关系与生死，分毫不变。` };
  pushLog(state, c.lifeNo, "treasure", `🌀 回溯之机：在「${locName}」收下一段凝固的时光碎片——回溯机会 +1（现有 ${c.retroChances}/${RETROCOGNITION.maxChances} 次）。去社交页对已结识之人发动：付寿元 ${RETROCOGNITION.costYears} 年，换其一生里的一条真信息。`);
}

// 回溯的寿元支付守卫（retrocognize 动作与客户端置灰共用同
// 一口径，服务端为准）：剩余寿元（既有账目 lifespanMonths-
// Left）必须严格大于定额 costMonths——付后至少留 1 个月，
// 回溯绝不直接致死。付不起返回人话原因，付得起返回 null。
export function retroLifespanBlockReason(c: Character): string | null {
  const left = lifespanMonthsLeft(c);
  if (left > RETROCOGNITION.costMonths) return null;
  const leftYears = Math.floor(left / TIME_COSTS.monthsPerYear);
  const leftMonths = left % TIME_COSTS.monthsPerYear;
  const leftText = leftMonths > 0 ? `${leftYears} 年 ${leftMonths} 个月` : `${leftYears} 年`;
  return `剩余寿元不足以支付回溯：回溯定额 ${RETROCOGNITION.costYears} 年（${RETROCOGNITION.costMonths} 个月），你只剩 ${leftText}——付完便一月不剩，回溯绝不拿命换。先突破升境延寿，再来回溯。`;
}

// 回溯一位已结识 NPC 一生的结算（retrocognize 动作在守卫
// 全部通过后调用；守卫在动作层：角色存活、无待决事件、关
// 系存在、机会 ≥1、寿元付得起）：
// - 支付：机会 −1、寿元上限 lifespan −costYears 年（走既
//   有寿元账目——checkDeath 的寿终判定读的正是 lifespan×
//   12 与 totalMonths；本结算不推进 totalMonths、不调
//   checkDeath，守卫已保证付后至少剩 1 个月，绝不致死）；
// - 回报：种子流 retro:kind 等权掷三类信息之一，逐类映射
//   既有系统（见 content.ts 的 RetrocognitionDef 头注）：
//   0 功法线索 / 1 遗藏位置 / 2 仇敌关系（该 NPC 的隐藏标
//   记已揭示过时折为 0，不重复卖同一条信息）；
// - 叙事：lastRoll 与日志呈现该 NPC 的一生片段（配置
//   profiles.life 原文）；
// - 红线：本函数从不写 c.relations——被回溯者的 kind/
//   bond/note 一字不动，好感/关系/存亡全不变；揭示的标记
//   只写 retroMarks。
export function settleRetrocognition(state: GameState, npcId: string, profile: RetroProfileDef): void {
  const c = state.character;
  if (!c || c.dead) return;
  const rel = c.relations.find((r) => r.npcId === npcId);
  if (!rel) return;
  const npc = npcById(npcId);
  const npcName = npc?.name ?? rel.name;
  c.retroChances = Math.max(0, Math.floor(c.retroChances ?? 0) - 1);
  c.lifespan -= RETROCOGNITION.costYears;
  const leftAfter = lifespanMonthsLeft(c);
  let kind = rngForNext(state, "retro:kind").int(0, 2);
  if (kind === 2 && c.retroMarks?.[npcId]) kind = 0;
  let infoText = "";
  let infoKindLabel = "";
  if (kind === 0) {
    infoKindLabel = "功法线索";
    const tech = techById(profile.techniqueId);
    const techName = tech?.name ?? profile.techniqueId;
    const gain = gainTechniqueProficiency(state, "practice");
    if (gain) {
      infoText = `【功法线索】回溯尽处，你看清了${npcName}真正擅长的功法——《${techName}》。他一生施展此功的关窍在你眼前过了一遍，你就着这份参悟运了运自己修习的《${gain.name}》：层数进度 +${gain.gained} 点（现 ${gain.after}${gain.totalPoints !== null ? `/${gain.totalPoints}` : ""} 点${gain.masteredNow ? "，并就此臻至精通" : ""}）。`;
    } else {
      applyEffects(state, { cult: 20 });
      infoText = `【功法线索】回溯尽处，你看清了${npcName}真正擅长的功法——《${techName}》。你眼下尚未修习任何功法，这份参悟无处落笔，便化作修为沉入丹田：修为 +20。`;
    }
    pushLog(state, c.lifeNo, "event_ok", `🌀 寿元回溯 · 功法线索：你以 ${RETROCOGNITION.costYears} 年寿元回溯了${npcName}的一生——他所擅长的《${techName}》关窍尽入你眼${gain ? `，当前功法《${gain.name}》参悟入账：层数进度 +${gain.gained} 点` : "，参悟化作修为 +20"}。回溯只看不动：${npcName}的好感、关系与生死分毫未变。`);
  } else if (kind === 1) {
    infoKindLabel = "遗藏位置";
    const veiled = state.buried.filter((b) => b.veiled);
    const target = veiled.length > 0 ? [...veiled].sort((a, b) => cacheClueTierOf(a.clueTier) - cacheClueTierOf(b.clueTier))[0] : undefined;
    if (target) {
      const before = cacheClueTierOf(target.clueTier);
      target.clueTier = Math.min(CACHE_CLUE_TIER_MAX, before + 1);
      const clue = cacheClueText(state, target);
      infoText = `【遗藏位置】${npcName}年轻时曾替人押过一趟无名镖，路上听老镖师说起过一处前世遗藏的埋点——正是你第${target.buriedLife}世赎回的「${target.treasureName}」。这条旧闻与你的前世感应一对，线索顿时清晰了一档（${before} → ${cacheClueTierOf(target.clueTier)} 档）：${clue}`;
      pushLog(state, c.lifeNo, "treasure", `🌀 寿元回溯 · 遗藏位置：你以 ${RETROCOGNITION.costYears} 年寿元回溯了${npcName}的一生——他知道的一条旧闻让「${target.treasureName}」（第${target.buriedLife}世遗藏）的线索升了一档（${before} → ${cacheClueTierOf(target.clueTier)} 档，察觉概率随之提升）。回溯只看不动：${npcName}的好感、关系与生死分毫未变。`);
    } else {
      const stonesBefore = c.stones;
      applyEffects(state, { stones: RETROCOGNITION.fallbackStones });
      const got = c.stones - stonesBefore;
      infoText = `【遗藏位置】这一世你并无埋点成谜的前世遗藏可指——但回溯里另有一处下落：${npcName}早年曾在一处旧宅里藏过一小匣应急的灵石，后来再没回去取过。你循着他记忆里的方位寻去，匣子还在：灵石 +${got}。这是他私藏的位置，只你二人知道——你取了石，他依旧不知道。`;
      pushLog(state, c.lifeNo, "treasure", `🌀 寿元回溯 · 私藏线索（无遗藏折抵）：你以 ${RETROCOGNITION.costYears} 年寿元回溯了${npcName}的一生——本世无随机埋点遗藏，折为他早年的私藏下落，循址寻回灵石 +${got}。回溯只看不动：${npcName}的好感、关系与生死分毫未变。`);
    }
  } else {
    infoKindLabel = "仇敌关系";
    if (!c.retroMarks) c.retroMarks = {};
    c.retroMarks[npcId] = profile.hiddenMark;
    infoText = `【仇敌关系】回溯看到最后，你看清了一条${npcName}藏了半辈子的线——${profile.hiddenMark}这条标记已记下，在社交页他名下常驻可见。看清归看清：他对你的态度、你们的关系，不会因此变上分毫——变的只是你看他的眼神。`;
    pushLog(state, c.lifeNo, "event_ok", `🌀 寿元回溯 · 仇敌关系：你以 ${RETROCOGNITION.costYears} 年寿元回溯了${npcName}的一生——揭示隐藏标记一条（已在社交页其名下标示）：${profile.hiddenMark}回溯只看不动：${npcName}的好感、关系与生死分毫未变。`);
  }
  c.lastRoll = { label: `寿元回溯·${npcName}的一生`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你付了 ${RETROCOGNITION.costYears} 年寿元（寿元上限 ${c.lifespan + RETROCOGNITION.costYears} → ${c.lifespan} 年，余寿约 ${Math.floor(leftAfter / TIME_COSTS.monthsPerYear)} 年${leftAfter % TIME_COSTS.monthsPerYear > 0 ? ` ${leftAfter % TIME_COSTS.monthsPerYear} 个月` : ""}），回溯之机余 ${c.retroChances} 次。\n【${npcName}的一生】${profile.life}\n${infoText}\n（此行所得：${infoKindLabel}——信息本身，就是战利品。）` };
  pushLog(state, c.lifeNo, "event", `🌀 寿元回溯：回溯${npcName}一生毕——寿元 −${RETROCOGNITION.costYears} 年（上限余 ${c.lifespan} 年）、机会余 ${c.retroChances} 次，得「${infoKindLabel}」一条。`);
}

// ---------- U-427 非人形态专属事件结算 ----------
// 形态际遇「行事」选项的结算（chooseOption 的 U-427 专属分支调
// 用）：一次 Q34 探索 d80（检定属性与难度以待决选项为准——摆
// 出时已按事件基准 + 境界斜率算定，玩家所见即结算所用；额外
// 加成只走探索仙命通道，与 U-426 洞府奇遇同口径）。成功按配
// 置奖励走既有 applyEffects 通道发放（灵石/修为/业力，天赋加
// 成等既有口径照旧）；失败无奖无惩、只留叙事——与洞府奇遇同
// 口径，不另造奖惩。奖励逐项记日志可对账（formatEffectGains
// 与既有事件结算同一份文案口径；实际落袋含天赋加成时以角色数
// 值为准）。
export function settleFormEvent(state: GameState, form: FormDef, event: FormEventDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
  if (!roll.success) {
    c.lastRoll = { label: `形态际遇·${event.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: event.failText, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `形态际遇——未成（判定明细：${roll.detail.text}）：${form.name}之身在「${locName}」遇「${event.title}」，这一桩没成——无奖无惩，形态际遇还会再现。`);
    return;
  }
  applyEffects(state, event.reward);
  const gains = formatEffectGains(event.reward);
  c.lastRoll = { label: `形态际遇·${event.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${event.winText}（得：${gains}）`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `形态际遇——得成（判定明细：${roll.detail.text}）：${form.name}之身在「${locName}」遇「${event.title}」——${gains}。此等际遇只属于${form.name}这一世。`);
}

// ---------- U-434 轮回心态：汇总推导与专属事件结算 ----------

// 心态汇总（respond 下发用）：全部现算、不落存档——世数取当
// 前角色 lifeNo（无角色时按已历世数 +1，即下一世的世数，与
// rngForNext/牌堆建堆同一口径），档位/下一档/已解锁子池规模
// 皆查配置表现算。客户端据此在角色页与轮回历史页展示「当前
// 心态 + 已历世数 + 下一档解锁提示」，所见即服务端抽取口径。
export function mindsetSummary(state: GameState): {
  tierId: string; name: string; tone: string; desc: string; lifeCount: number;
  poolSize: number; nextTierName: string | null; nextTierLife: number | null;
} {
  const lifeCount = state.character?.lifeNo ?? state.lives.length + 1;
  const tier = mindsetTierForLife(lifeCount);
  const next = nextMindsetTierForLife(lifeCount);
  return {
    tierId: tier.id, name: tier.name, tone: tier.tone, desc: tier.desc, lifeCount,
    poolSize: mindsetPoolForLife(lifeCount).length,
    nextTierName: next?.name ?? null, nextTierLife: next?.minLife ?? null,
  };
}

// 心态际遇「行事」选项的结算（chooseOption 的 U-434 专属分支
// 调用）：与形态际遇同一条链——一次 Q34 探索 d80（检定属性与
// 难度以待决选项为准，摆出时已按事件基准 + 境界斜率算定；额
// 外加成只走探索仙命通道）。成功按配置奖励走既有 applyEffects
// 通道发放（灵石/修为/业力）；失败无奖无惩、只留叙事。心态
// 档位不进任何判定公式——它只决定了这一桩事件会不会出现。
export function settleMindsetEvent(state: GameState, tier: MindsetTierDef, event: MindsetEventDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
  if (!roll.success) {
    c.lastRoll = { label: `心态际遇·${event.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: event.failText, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `心态际遇——未成（判定明细：${roll.detail.text}）：「${tier.name}」心境在「${locName}」遇「${event.title}」，这一桩没成——无奖无惩，心态际遇还会再现。`);
    return;
  }
  applyEffects(state, event.reward);
  const gains = formatEffectGains(event.reward);
  c.lastRoll = { label: `心态际遇·${event.title}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${event.winText}（得：${gains}）`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `心态际遇——得成（判定明细：${roll.detail.text}）：「${tier.name}」心境在「${locName}」遇「${event.title}」——${gains}。此等行事，只属于轮回至此的心境。`);
}

// ---------- U-436 开辟据点：一次判定定成败 ----------

// 开辟「行事」选项的结算（chooseOption 的 U-436 专属分支调用；
// 调用方已复核地点/名额）：与心态际遇同一条链——一次 Q34 探索
// d80（检定属性与难度以待决选项为准，摆出时已按地点基准 + 境
// 界斜率算定；额外加成只走探索仙命通道）定成败：
// - 成功 → 据点落盘：名对取待决标记里的呈现快照（veinName/
//   oasisName），连同地点与开辟年份记入角色 strongholds；此
//   后每跨一年由 settleStrongholdYear 按配置产出；
// - 失败 → 只留叙事与日志：不开辟、无产出、无额外重罚（不扣
//   灵石/修为/气血分毫），灵脉还在原地、本世仍可再遇。
export function settleStrongholdFound(state: GameState, site: StrongholdSiteDef, opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const mark = c.pendingEvent?.stronghold;
  const veinName = mark?.veinName || site.names[0]?.veinName || "无名灵脉";
  const oasisName = mark?.oasisName || site.names[0]?.oasisName || "无名绿洲";
  const locName = locById(site.locationId)?.name ?? site.locationId;
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
  if (!roll.success) {
    c.lastRoll = { label: `开辟据点·${locName}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: site.failText, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_fail", `开辟据点——未成（判定明细：${roll.detail.text}）：「${locName}」的「${veinName}」没能开辟成据点——无产出、无惩罚，灵脉还在原地，本世仍可再遇（据点现有 ${(c.strongholds ?? []).length}/${STRONGHOLDS.maxStrongholds} 处）。`);
    return;
  }
  const entry: Stronghold = { locationId: site.locationId, locationName: locName, veinName, oasisName, foundedYear: actionYearFor(c.totalMonths) };
  c.strongholds = [...(c.strongholds ?? []), entry];
  c.lastRoll = { label: `开辟据点·${locName}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${site.winText}（据点「${veinName} · ${oasisName}」落定于「${locName}」——每年灵石 +${STRONGHOLDS.stonesPerYear}、矿石 ${STRONGHOLDS.orePerYear} 件，自下一年起跨年入账；据点现有 ${c.strongholds.length}/${STRONGHOLDS.maxStrongholds} 处。）`, detail: roll.detail };
  pushLog(state, c.lifeNo, "event_ok", `🏕️ 开辟据点——落成（判定明细：${roll.detail.text}）：你在「${locName}」开辟了据点「${veinName} · ${oasisName}」——灵脉入阵、绿洲成圃，自下一年起每年产出灵石 +${STRONGHOLDS.stonesPerYear}、随机矿石 ${STRONGHOLDS.orePerYear} 件（跨年自动入账）。据点现有 ${c.strongholds.length}/${STRONGHOLDS.maxStrongholds} 处${c.strongholds.length >= STRONGHOLDS.maxStrongholds ? "，已达上限，开辟之机不再呈现" : ""}。`);
}

// ---------- U-428 险地传承争夺：斗法对抗与夺传承结算 ----------

// 争夺者的斗法敌手形态：tier/might 由配置表 heritage-contest
// .json 的标定（heritageRivalStats：争夺者境界 = 争夺者当前境
// 界、战力随境界同步缩放，Q34 相对差距，量级略高于同档普通
// 敌手）现算，难度走既有 combatDc 口径（resolveFight 内部查
// 表），与普通敌手、秘境 Boss、禁地 Boss 同一条链；locations
// 恒空——他只为传承而来、经争夺呈现现身，不进任何地点的普
// 通敌人池。
export function heritageRivalEnemy(state: GameState, zone: HeritageZoneDef): EnemyDef {
  const c = state.character;
  const stats = heritageRivalStats(c?.realmIdx ?? 0);
  return { id: `heritage_rival:${zone.locationId}`, name: zone.rivalName, desc: zone.intro, tier: stats.tier, might: stats.might, locations: [] };
}

// 争夺者呈现信息（respond 下发用）：名号 + 按当前境界标定的难
// 度（与结算 resolveFight 内部查表同值，玩家所见即结算所
// 用）。非争夺地点返回 null。
export function heritageRivalInfo(state: GameState, locationId: string): { name: string; dc: number } | null {
  const zone = heritageZoneAt(locationId);
  if (!zone) return null;
  const enemy = heritageRivalEnemy(state, zone);
  return { name: enemy.name, dc: combatDc(enemy) };
}

/**
 * U-428：传承争夺斗法结算（chooseOption 的 heritage 分支选
 * 「迎战」时调用；调用方已先把 heritageState 置为 contested
 * ——应战即计入每世一次）：战斗本体走回合制斗法链
 * resolveFight（Q34 斗法 d20、胜势奖惩、耗时 1 月，本函数不
 * 另造判定规则；resolveFight 的胜利缴获灵石/修为是斗法本体
 * 自带，与夺传承并行不悖），但以 nonLethal 口径调用——争夺
 * 之战点到为止：败北伤害钳制气血最低 1 点、绝不调
 * checkDeath，这一战绝不触发死亡/轮回/走火入魔链：
 * - 打赢（resolveFight 的 lastRoll 为胜）→ 不当场发传承，
 *   而是摆出「夺传承 · 二选一」抉择待决事件（九秘 / 帝兵，
 *   见 settleHeritageChoice），heritageState 保持 contested
 *   直至选定；
 * - 败北 → 传承被对方夺走：heritageState 置 lost（本世不再
 *   呈现），只留叙事、日志与一条因果——跨世因果清单记一条
 *   「仇」（对象 = 争夺者，缘由 = 传承被夺），不额外重罚
 *   （不扣修为/灵石/业力；败北伤势经钳制不致死，气血最低
 *   1 点，角色绝不因这一战陨落）。
 */
export function settleHeritageContestFight(state: GameState, zone: HeritageZoneDef): void {
  const c = state.character;
  if (!c || c.dead) return;
  const enemy = heritageRivalEnemy(state, zone);
  resolveFight(state, c, enemy, undefined, { nonLethal: true });
  const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
  const locName = locById(zone.locationId)?.name ?? zone.locationId;
  if (won) {
    const tech = techById(HERITAGE_CONTEST.techniqueId);
    const artifact = artifactById(HERITAGE_CONTEST.artifactId);
    pushLog(state, c.lifeNo, "fight", `🏆 传承争夺——胜：你在「${locName}」击败了${zone.rivalName}！九秘与帝兵两份传承俱在眼前，只能取其一——选哪一份，想清楚。`);
    c.pendingEvent = {
      id: `heritage-choice:${zone.locationId}`,
      title: "夺传承 · 二选一",
      art: zone.art,
      desc: `${zone.rivalName}败退而去，传承之光在「${locName}」的上空缓缓凝成两份：一份是天阶功法「${tech?.name ?? HERITAGE_CONTEST.techniqueId}」（${tech?.desc ?? ""}），一份是帝兵「${artifact?.name ?? HERITAGE_CONTEST.artifactId}」（${artifact?.desc ?? ""}）。传承之光只认一个主人，也只许取走一份——另一份将就此散回天地，下一世再现时，又是另一番争夺。${c.artifactId ? "（你已有本命法宝在身：若取帝兵，它不再认主，将按既有口径折作灵石——选前请想清楚。）" : ""}`,
      heritage: { locationId: zone.locationId, rivalName: zone.rivalName },
      options: [
        { label: `取「${tech?.name ?? "九秘"}」`, hint: `天阶功法传承 · 学会并设为当前修习、录入知识图鉴${tech && techniqueBlockedByNoRoot(c, tech) ? "（无灵根无法引气：学不了，将折作传承点）" : ""}`, attr: "fortune", dc: 0 },
        { label: `取「${artifact?.name ?? "帝兵"}」`, hint: `帝兵级法宝 · 槽空认主（门槛${artifact ? (CLASSIC_REALMS[artifact.minRealm]?.name ?? "") : ""}境，未达先封存、达境自动解封）${c.artifactId ? "；槽已占则折作灵石" : ""}`, attr: "fortune", dc: 0 },
      ],
    };
    return;
  }
  c.heritageState = "lost";
  const ledger = (state.karmaLedger ??= []);
  const entry: KarmaEntry = {
    id: (ledger[ledger.length - 1]?.id ?? 0) + 1,
    lifeNo: c.lifeNo, subject: zone.rivalName,
    reason: `在「${locName}」的险地传承争夺中败给了${zone.rivalName}，九秘与帝兵级传承被其夺走——这笔账，记下了。`,
    kind: "仇", locationName: locName,
  };
  ledger.push(entry);
  pushLog(state, c.lifeNo, "event_fail", `传承争夺——败北：${zone.rivalName}技高一筹，夺走传承扬长而去。本世传承已易主，争夺不会再现（轮回之后重开）。这一战点到为止：败北伤势钳制不致死（气血最低 1 点），除此之外不另加惩罚。`);
  pushLog(state, c.lifeNo, "treasure", `🔗 传承因果 · 仇：与「${zone.rivalName}」结下一条因果，已记入因果清单（第 ${entry.id} 条）——传承被夺之仇，跨世不消。`);
}

/**
 * U-428：夺传承二选一结算（chooseOption 的 heritage-choice
 * 分支调用）：选定即落定——heritageState 置 won，本世争夺就
 * 此收官：
 * - 取九秘：走既有功法系统——学会该天阶功法并设为当前修习、
 *   录入知识图鉴（recordTechniqueLearned 统一收录口，与遗府
 *   传承同口径；原先修习的功法进度保留在图鉴与记录里）；无
 *   灵根角色遇引气类功法按 U-627 硬分流学不了，折给配置的
 *   传承点（techFallbackLegacyPoints）并明示——传承不落空；
 * - 取帝兵：走既有法宝系统——settleArtifactGrant 统一口径
 *   （槽空认主、U-618 门槛封存/解封——帝兵门槛为全池最高档
 *   渡劫境，元婴夺得时先封存、达境自动解封；槽已占按配置
 *   occupiedFallback 折作灵石），结局文案与各发宝通道共用
 *   artifactGrantOutcomeText。
 */
export function settleHeritageChoice(state: GameState, zone: HeritageZoneDef, pick: "technique" | "artifact"): void {
  const c = state.character;
  if (!c || c.dead) return;
  c.heritageState = "won";
  const locName = locById(zone.locationId)?.name ?? zone.locationId;
  if (pick === "technique") {
    const tech = techById(HERITAGE_CONTEST.techniqueId);
    if (!tech) {
      c.legacyPoints += HERITAGE_CONTEST.techFallbackLegacyPoints;
      pushLog(state, c.lifeNo, "treasure", `📖 夺传承 · 九秘：传承灵光凝成传承点 +${HERITAGE_CONTEST.techFallbackLegacyPoints}（功法引用失效兜底）。本世传承已夺定，争夺就此收官。`);
      return;
    }
    if (techniqueBlockedByNoRoot(c, tech)) {
      c.legacyPoints += HERITAGE_CONTEST.techFallbackLegacyPoints;
      c.lastRoll = { label: `夺传承·${tech.name}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你取走了「${tech.name}」的传承——无灵根无法引气，灵光凝成传承点 +${HERITAGE_CONTEST.techFallbackLegacyPoints}。` };
      pushLog(state, c.lifeNo, "treasure", `📖 夺传承 · 九秘：在「${locName}」夺得的传承是天阶功法「${tech.name}」——无灵根，无法引气：这门引气类功法你天生感应不到灵气、学不了，传承灵光转而凝成传承点 +${HERITAGE_CONTEST.techFallbackLegacyPoints}。本世传承已夺定，争夺就此收官。`);
      return;
    }
    const prev = techById(c.techniqueId);
    c.techniqueId = tech.id;
    const learnInfo = recordTechniqueLearned(state, c, tech.id);
    c.lastRoll = { label: `夺传承·${tech.name}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你取走了天阶功法「${tech.name}」——九秘归你，另一份帝兵传承散回天地。` };
    pushLog(state, c.lifeNo, "treasure", `📖 夺传承 · 九秘：在「${locName}」的争夺中胜出，你择了天阶功法「${tech.name}」：${tech.desc}就地参悟，你学会了这门功法，并录入知识图鉴${prev && prev.id !== tech.id ? `（原先修习的《${prev.name}》进度保留在图鉴与记录里，日后可再学回）` : ""}${learnInfo.relearned ? `；这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%` : ""}。本世传承已夺定，争夺就此收官。`);
    return;
  }
  const artifact = artifactById(HERITAGE_CONTEST.artifactId);
  const outcome = artifact ? settleArtifactGrant(state, c, artifact.id, HERITAGE_CONTEST.occupiedFallback) : null;
  if (!artifact || !outcome) {
    applyEffects(state, HERITAGE_CONTEST.occupiedFallback);
    pushLog(state, c.lifeNo, "treasure", `🛎️ 夺传承 · 帝兵：在「${locName}」夺得的帝兵传承折作${formatEffectGains(HERITAGE_CONTEST.occupiedFallback)}（法宝引用失效兜底）。本世传承已夺定，争夺就此收官。`);
    return;
  }
  const note = artifactGrantOutcomeText(state, c, artifact.id, outcome, HERITAGE_CONTEST.occupiedFallback);
  c.lastRoll = { label: `夺传承·${artifact.name}`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你取走了帝兵「${artifact.name}」——帝兵归你，另一份九秘传承散回天地。` };
  pushLog(state, c.lifeNo, "treasure", `🛎️ 夺传承 · 帝兵：在「${locName}」的争夺中胜出，你择了帝兵级法宝——${note}。本世传承已夺定，争夺就此收官。`);
}

// ---------- U-430 猎杀夺宝：遗种敌手、宝术派生与猎杀结算 ----------

// 遗种的斗法敌手形态：tier/might 由配置表 hunt-beasts.json 的
// 标定（huntBeastStats：tier = 玩家当前境界、might 随境界同
// 步缩放，Q34 相对差距）现算，难度走既有 combatDc 口径
// （resolveFight 内部查表），与普通敌手、秘境 Boss、争夺者
// 同一条链；locations 恒空——遗种只经猎杀呈现现身，不进任
// 何地点的普通敌人池。
export function huntBeastEnemy(state: GameState, species: HuntSpeciesDef): EnemyDef {
  const c = state.character;
  const stats = huntBeastStats(species, c?.realmIdx ?? 0);
  return { id: `hunt_beast:${species.id}`, name: species.name, desc: species.intro, tier: stats.tier, might: stats.might, locations: [] };
}

/** 本世是否已学某遗种的宝术（存档只存遗种 id，定义现查配置表）。 */
export function huntArtLearned(c: Character, speciesId: string): boolean {
  return (c.huntArts ?? []).includes(speciesId);
}

/**
 * U-430：宝术被动派生——本世已学宝术在某条既有修正通道上的
 * 合计值（存档只存遗种 id，通道与数值现查配置表逐条相加；
 * 未学任何宝术时为 0，各结算挂点据此跳过、行为与未学时逐字
 * 一致）。通道与 U-419 仙命同一套（combatBonus 斗法判定 /
 * cultivatePct 修炼收益 / restHealPct 休整回复），挂点与仙
 * 命/奇物同链、分开记账（见 resolveFight、doSimpleAction）。
 */
export function huntArtValue(c: Character, channel: HuntSpeciesDef["baoshu"]["channel"]): number {
  let total = 0;
  for (const id of c.huntArts ?? []) {
    const def = huntBeastById(id);
    if (def && def.baoshu.channel === channel) total += def.baoshu.value;
  }
  return total;
}
/** 宝术的斗法判定情境加成（走 resolveFight 的 extraBonus 既有通道）。 */
export function huntArtCheckBonus(c: Character): number { return huntArtValue(c, "combatBonus"); }
/** 宝术的修炼收益加成 %（未学此类宝术时为 0）。 */
export function huntCultivatePct(c: Character): number { return huntArtValue(c, "cultivatePct"); }
/** 宝术的休整回复加成百分点（未学此类宝术时为 0）。 */
export function huntRestHealPct(c: Character): number { return huntArtValue(c, "restHealPct"); }
/** 某遗种宝骨的行囊持有数（既有材料通道 c.ores、键 = boneId）。 */
export function huntBoneCount(c: Character, species: HuntSpeciesDef): number {
  return c.ores?.[species.boneId] ?? 0;
}

/**
 * U-430：猎杀斗法结算（chooseOption 的 hunt 分支选「迎战」时
 * 调用）：战斗本体走回合制斗法链 resolveFight（Q34
 * 斗法 d20、胜势奖惩、耗时 1 月，本函数不另造判定规则；
 * resolveFight 的胜利缴获灵石/修为是斗法本体自带，与夺宝
 * 并行不悖），但以 nonLethal 口径调用——猎杀是玩家主动迎
 * 战的常规斗法：败北伤害按斗法本体公式照常结算，但钳制气
 * 血最低 1 点、绝不调 checkDeath，这一战绝不致死（与
 * U-420 致命际遇「败则横死」严格区分、与 U-428 争夺的钳制
 * 同口径）：
 * - 打赢（resolveFight 的 lastRoll 为胜）→ 夺宝：该遗种宝
 *   骨 +1 走既有材料通道入行囊（c.ores[boneId]）；若该种
 *   宝术尚未学会（huntArts 未含此种），当场学得——宝术即
 *   本世被动（huntArtValue 派生、角色页可见），其斗法向加
 *   成自下一场斗法起生效（以战养战）；已学会时只得宝骨、
 *   不重复学（日志明示）；
 * - 败北 → 无宝无术，只留斗法败北本身的伤势（经钳制不致
 *   死）与叙事，猎杀还会再现（可重复呈现，不计次销账）。
 */
export function settleHuntFight(state: GameState, species: HuntSpeciesDef): void {
  const c = state.character;
  if (!c || c.dead) return;
  const enemy = huntBeastEnemy(state, species);
  resolveFight(state, c, enemy, undefined, { nonLethal: true });
  const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
  if (!won) {
    pushLog(state, c.lifeNo, "event_fail", `猎杀夺宝——败北：太古遗种「${species.name}」凶威难撼，你带伤退走，无宝无术。猎杀不销账：养好伤、修为再进，还能再来猎它（败北伤势钳制不致死，气血最低 1 点）。`);
    return;
  }
  c.ores[species.boneId] = huntBoneCount(c, species) + 1;
  const boneNow = c.ores[species.boneId];
  if (!huntArtLearned(c, species.id)) {
    c.huntArts = [...(c.huntArts ?? []), species.id];
    pushLog(state, c.lifeNo, "treasure", `🦴 猎杀夺宝——夺宝学艺：你猎杀了太古遗种「${species.name}」，剖出它的「${species.boneName}」（稀有材料，已入行囊，现有 ${boneNow} 块），并就着宝骨上的天然纹路参悟——学得宝术「${species.baoshu.name}」：${species.baoshu.effectText}（${species.baoshu.desc}）宝术为本世被动、自此常驻（角色页可见），斗法向的加成自下一场斗法起生效——以战养战，越猎越强。`);
    if (c.lastRoll) c.lastRoll = { ...c.lastRoll, text: `${c.lastRoll.text} 你剖骨取宝：得「${species.boneName}」入行囊，并学得宝术「${species.baoshu.name}」（${species.baoshu.effectText}）。` };
  } else {
    pushLog(state, c.lifeNo, "treasure", `🦴 猎杀夺宝——再猎得骨：你又猎杀了一头「${species.name}」，剖出「${species.boneName}」（已入行囊，现有 ${boneNow} 块）。它的宝术「${species.baoshu.name}」你早已学会（同种宝术只学一次），这一场只得宝骨。`);
    if (c.lastRoll) c.lastRoll = { ...c.lastRoll, text: `${c.lastRoll.text} 你剖骨取宝：得「${species.boneName}」入行囊（宝术「${species.baoshu.name}」已学会，不重复学）。` };
  }
}

// ---------- U-437 借势/虚张声势：对头敌手与三选结算 ----------

// 对头的斗法敌手形态：tier/might 由配置表 bluff-encounters
// .json 的皮标定（bluffFoeStats：tier = 玩家当前境界、
// might 随境界同步缩放，Q34 相对差距）现算，难度走既有
// combatDc 口径（resolveFight 内部查表），与争夺者、遗种、
// 秘境 Boss 同一条链；locations 恒空——对头只经借势呈现现
// 身，不进任何地点的普通敌人池。
export function bluffFoeEnemy(state: GameState, skin: BluffSkinDef): EnemyDef {
  const c = state.character;
  const stats = bluffFoeStats(skin, c?.realmIdx ?? 0);
  return { id: `bluff_foe:${skin.id}`, name: skin.foeName, desc: skin.intro, tier: stats.tier, might: stats.might, locations: [] };
}

/**
 * U-437：借势战斗结算（硬扛开打、或借势失败被识破后自动转
 * 入时共用）：战斗本体走回合制斗法链 resolveFight
 * （Q34 斗法 d20、胜势奖惩、耗时 1 月，本函数不另造判定规
 * 则；resolveFight 的胜利缴获灵石/修为是斗法本体自带，与
 * 解围并行不悖），但以 nonLethal 口径调用——这一战是路边
 * 际遇、点到为止：败北伤害钳制气血最低 1 点、绝不调
 * checkDeath，绝不触发死亡/轮回/走火入魔链（与 U-428 争
 * 夺、U-430 猎杀同口径）：
 * - 胜 → 解围，无额外声望变动（声望进出只认借势判定本
 *   身，见 settleBluffEncounter）；
 * - 败 → 受伤了事（气血钳 1），事件了结。
 * 返回是否打赢（调用方据此拼两段结果文案）。
 */
export function settleBluffFight(state: GameState, skin: BluffSkinDef): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  const enemy = bluffFoeEnemy(state, skin);
  resolveFight(state, c, enemy, undefined, { nonLethal: true });
  return !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
}

/**
 * U-437：借势/虚张声势结算（chooseOption 的 bluff 分支调
 * 用，choice 为三选下标语义：bluff 借势唬人 / fight 硬扛
 * 开打 / retreat 转身退走）：
 * - retreat：零代价、状态零变化——只写一条结果骰与日志
 *   （与传承争夺/猎杀的退避同口径），不清任何字段；
 * - fight：直接走 settleBluffFight（见上，nonLethal 不致
 *   死），胜负各记一条总结日志；
 * - bluff：一次 Q34 探索 d80 判定（机缘检定，难度以待决
 *   选项为准——摆出时已按 bluffDcFor 随境界标定，额外加
 *   成走探索仙命通道，与 U-422 挖掘口径一致），宗门声望
 *   情境加成走判定修正链（modifier，标签「宗门声望」）：
 *   声望加成 = bluffSectBonusFor(sectContrib)（每 10 点
 *   +1、封顶 +5），在判定明细的修正构成与 modifier 生效
 *   过程里以「宗门声望」留痕（加成为 0 时 modifier 仍挂
 *   链、明细 trace 里记 +0）。成败后果：
 *   · 成功 → 无伤解围（气血分毫不动——本路径不调任何气
 *     血结算），宗门声望 +配置增量：经 applyReputation
 *     同一落账口径写既有 sectContrib 字段（bond 增量为空
 *     ——「隐世老祖」是虚构名头，不挂任何 NPC、不动关系
 *     系统），日志与结果文案明示「宗门声望 +2」；
 *   · 失败 → 先落声望扣减（applyReputation 同口径、
 *     sectContrib 下限 0；实际扣减按落账前后差值记账，
 *     声望不足时扣至 0 并明示），判定明细与扣减先记日
 *     志，再在同一次结算内自动转入战斗（settleBluff-
 *     Fight）：结果骰保留战斗本体那一颗（lastRoll 为斗
 *     法结果），其 text 前置借势失败一段——两段都交代清
 *     楚；战斗胜负后果同 fight 路径。
 */
export function settleBluffEncounter(state: GameState, skin: BluffSkinDef, choice: "bluff" | "fight" | "retreat", opt: { attr: string; dc: number }): void {
  const c = state.character;
  if (!c || c.dead) return;
  const locName = locById(c.locationId)?.name ?? c.locationId;
  if (choice === "retreat") {
    c.lastRoll = { label: `借势虚张·${skin.name}·转身退走`, dice: 0, bonus: 0, total: 0, dc: 0, success: true, text: `你拱了拱手，绕开${skin.foeName}扬长而去——不唬人、不动手，也什么都没搭进去。对方在你身后啐了一口，到底没追上来。` };
    pushLog(state, c.lifeNo, "event", `借势虚张——转身退走：你在「${locName}」避开了${skin.foeName}这一场，零代价、状态零变化。`);
    return;
  }
  if (choice === "fight") {
    const won = settleBluffFight(state, skin);
    if (c.lastRoll) c.lastRoll = { ...c.lastRoll, text: `${c.lastRoll.text} 你硬扛开打，正面迎上${skin.foeName}——${won ? "这一场你赢了，拦路的麻烦就此解围" : "这一场你输了，带伤退开，此事就此了结（点到为止，不致死）"}。` };
    pushLog(state, c.lifeNo, won ? "event_ok" : "event_fail", `借势虚张——硬扛开打：你与${skin.foeName}在「${locName}」正面动手，${won ? "技高一筹、解围而去（无额外声望变动）" : "败下阵来、受伤了事（气血钳制不致死，最低留 1 点）"}。`);
    return;
  }
  // choice === "bluff"：借势判定——宗门声望情境加成走判定
  // 修正链（modifier），标签「宗门声望」在明细里留痕。
  const sectBonus = bluffSectBonusFor(c.sectContrib);
  const sectModifier: CheckModifier = {
    name: "bluff-sect-reputation",
    label: "宗门声望",
    beforeRoll(ctx) { ctx.bonus += sectBonus; },
  };
  const roll = rollCheck(state, c, opt.attr, opt.dc, fateCheckBonus(c, "explore"), [sectModifier], "normal", { system: "explore" });
  const traceText = formatModifierTrace(roll.detail.modifierTrace);
  if (roll.success) {
    const repText = applyReputation(state, c, "", { sect: BLUFF_ENCOUNTERS.successSectGain });
    c.lastRoll = { label: `借势唬人·${skin.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `你负手而立，只淡淡提了一句家师的名号与「闭关之地」——${skin.foeName}脸色几变，终究没敢动手，拱手让开了路。你分毫未损，无伤解围（${repText}）。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "event_ok", `借势唬人——唬住了（判定明细：${roll.detail.text}${traceText ? `（${traceText}）` : ""}）：你把家长辈包装成隐世老祖的名头一亮，${skin.foeName}在「${locName}」当场退让——无伤解围，气血分毫未动，${repText}。`);
    return;
  }
  // 借势失败：先记判定与声望扣减，再自动转入战斗。
  const contribBefore = c.sectContrib;
  applyReputation(state, c, "", { sect: -BLUFF_ENCOUNTERS.failSectLoss });
  const actualLoss = contribBefore - c.sectContrib;
  const lossText = actualLoss >= BLUFF_ENCOUNTERS.failSectLoss
    ? `宗门声望 −${BLUFF_ENCOUNTERS.failSectLoss}`
    : `宗门声望 −${actualLoss}（原有声望只有 ${contribBefore}，扣至 0 为止）`;
  pushLog(state, c.lifeNo, "event_fail", `借势唬人——被识破（判定明细：${roll.detail.text}${traceText ? `（${traceText}）` : ""}）：${skin.foeName}冷笑一声，半点没被「隐世老祖」的名头唬住——虚张声势当场穿帮，${lossText}，这一架躲不过去了。`);
  const won = settleBluffFight(state, skin);
  if (c.lastRoll) c.lastRoll = { ...c.lastRoll, text: `借势失败：你抬出的「隐世老祖」名头被${skin.foeName}当场识破（${lossText}），话不投机、直接动手——${c.lastRoll.text}` };
  pushLog(state, c.lifeNo, won ? "event_ok" : "event_fail", `借势虚张——识破后开打：${skin.foeName}识破虚张、与你在「${locName}」当场动手，${won ? "你到底凭真本事打赢了这一场，解围而去（战斗本身无额外声望变动）" : "你败下阵来、受伤了事（气血钳制不致死，最低留 1 点），事件了结"}。`);
}

// ---------- U-414 禁地夺丹：破境丹门槛与禁地 Boss 挑战 ----------
// 大境界突破 = 当前处于某境大圆满（stageIdx 3）且下一境存在
// （境界序号将递增）；小境界突破（stageIdx < 3）与已至此界之
// 巅（渡劫大圆满，无下一境）都不算，照旧不需要破境丹。

/** 下一步突破是否为大境界突破（需要破境丹把关）。 */
export function isMajorBreakthroughNext(c: Character, settings: Settings): boolean {
  return c.stageIdx >= 3 && c.realmIdx < realmsFor(settings).length - 1;
}

/**
 * U-414：大境界突破的持丹门槛拦截原因（可突破时为 null）。服务
 * 端拦截日志与客户端置灰文案共用同一口径：缺丹 + 指引去挑战禁
 * 地 Boss（或坊市买丹等既有来源）——绝不静默失败（沿用 U-377 /
 * U-409 明示口径）。小境界突破与已持有破境丹时恒为 null。
 */
export function breakthroughPillBlockReason(state: GameState): string | null {
  const c = state.character;
  if (!c || c.dead) return null;
  if (!isMajorBreakthroughNext(c, state.settings)) return null;
  if (c.pills.brk > 0) return null;
  const targetName = realmsFor(state.settings)[c.realmIdx + 1]?.name ?? "";
  const boss = breakthroughBossFor(c.realmIdx + 1);
  const bossHint = boss ? `去「修炼宗门」页的禁地夺丹挑战${boss.placeName}的「${boss.name}」，胜之即得破境丹` : "去挑战禁地 Boss 夺丹";
  return `大境界突破被拦：冲${targetName}境需要一颗破境丹，你丹药囊里一颗也没有。${bossHint}；坊市丹药商店、黄泉鬼域秘境等处也出破境丹，攒下一颗再来突破。`;
}

// 禁地 Boss 的斗法敌手形态：tier/might 出自配置表，难度走既有
// combatDc 口径（resolveFight 内部查表），与普通敌手、U-401 秘
// 境 Boss 同一条链；locations 恒空——它不在任何地点出没，只能
// 经禁地夺丹入口挑战（斗法列表按地点过滤，永不串入）。
export function breakthroughBossEnemy(def: BreakthroughBossDef): EnemyDef {
  return { id: def.id, name: def.name, desc: def.intro, tier: def.tier, might: def.might, locations: [] };
}

/**
 * U-414：禁地 Boss 战结算（challengeBreakthroughBoss 动作在守卫
 * 与扣点后调用）：战斗本体走回合制斗法链 resolveFight
 * （Q34 斗法 d20、胜势奖惩、败北伤势、耗时 1 月、致死与遁逃法
 * 宝口径全与普通斗法一致，本函数不另造规则；resolveFight 的胜
 * 利缴获灵石/修为是斗法本体自带，与夺丹并行不悖）。打赢
 * （resolveFight 的 lastRoll 为胜且未陨落）→ 破境丹 +1 入丹药
 * 囊并记日志；败北无丹、不设次数限制，养好伤还能再战。胜负只
 * 决定是否拿到破境丹，不触碰突破检定的任何数值。
 */
/**
 * 修复 #59（百世通玩实测）：禁地夺丹 Boss 的面板难度经 rescaleDc
 * 等概率换算后，实战难度可能越过挑战者本场骰面范围的上限（元婴
 * 档面板 156 → 实战 25，而战力平加 0 构筑骰面 [2~24] 上限 24——
 * 掷满也赢不了），且高于同档渡劫化身的实战难度（面板 152 → 实
 * 战 24）。本 modifier 只在禁地夺丹这一条链上生效：钳制走既有
 * U-569 modifier 链的 beforeRoll 钩子——位置正在「换算之后、掷
 * 骰之前」（rollCheck 内 ctx.dc 入链时即换算后的实战难度），钳
 * 制结果如实进判定明细（lastRoll.dc 与 detail 的 modifierTrace
 * 「禁地夺丹难度钳制：难度 X → Y」）与日志，不另造呈现。
 * 钳制上限取两者更小：(a) 本场骰面范围上限 −1（范围按 rollCheck
 * 同口径现算：Q34 斗法公式 [1+战力/5, 20+战力/2]，战力取 attrOf
 * 含天赋口径，本场固定修正 = 承世玉 + 仙命/宝术情境加成，与
 * resolveFight 传给 rollCheck 的 extraBonus 逐字一致）；(b) 同一
 * 目标大境界的渡劫化身面板难度经同一换算（同构筑、同范围、同
 * 修正）得到的实战难度。全局换算函数、面板 bossDc、渡劫化身数
 * 值、Q34 骰子链一概不动；其余斗法调用方不传此 modifier，逐字
 * 不变。
 */
export function breakthroughBossDcCapModifier(c: Character, def: BreakthroughBossDef): CheckModifier {
  const attrValue = attrOf(c, COMBAT_CHECK.attr);
  const range = diceRangeFor("combat", {
    attr: COMBAT_CHECK.attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx,
    sectRankIdx: sectDiceIdxById(c.sectRankId),
    bond: 0, craftLevel: 0,
  });
  // 与 rollCheck 的 combat 口径逐字对齐：基准修正 = 属性 + 承世
  // 玉 + 情境加成；战力被骰面吸收，生效修正 = 基准修正 − 属性。
  const bonusBaseline = attrValue + effectiveJadeLayers(c) * CHECK_CONFIG.extraPointsPerLevel.jadeLayer + fateCheckBonus(c, "combat") + huntArtCheckBonus(c);
  const bonus = bonusBaseline - attrValue;
  let cap = range.hi - 1;
  const tribDef = tribulationFor(def.targetRealm);
  if (tribDef) {
    const tribDc = rescaleDc(combatDc(tribulationEnemy(tribDef)), bonusBaseline, bonus, range.lo, range.hi);
    cap = Math.min(cap, tribDc);
  }
  return {
    name: "breakthrough-boss-dc-cap",
    label: "禁地夺丹难度钳制",
    beforeRoll(ctx) { if (ctx.dc > cap) ctx.dc = cap; },
  };
}

export function settleBreakthroughBossFight(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const def = breakthroughBossFor(c.realmIdx + 1);
  if (!def) return;
  const enemy = breakthroughBossEnemy(def);
  // 修复 #59：夺丹链专属难度钳制（见 breakthroughBossDcCapModifier）。
  resolveFight(state, c, enemy, undefined, { checkModifiers: [breakthroughBossDcCapModifier(c, def)] });
  const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
  if (!won) return;
  c.pills.brk += 1;
  const targetName = realmsFor(state.settings)[def.targetRealm]?.name ?? "";
  pushLog(state, c.lifeNo, "fight", `🏆 禁地夺丹：你在${def.placeName}击败了「${def.name}」，夺得破境丹一颗（丹药囊现有 ${c.pills.brk} 颗）——冲${targetName}境的门槛已备齐，修为攒满即可突破（破境丹在渡劫成功、正式升境时消耗 1 颗）。`);
}

// ---------- U-423 亲手埋宝：守宝傀儡与取回斗法结算 ----------
// 守宝傀儡的斗法敌手形态：tier/might 由配置表 self-buried.json
// 的标定（selfBuriedGuardianStats：取回者当前境界 + 埋宝地点
// 档位，Q34 相对差距）现算，难度走既有 combatDc 口径
//（resolveFight 内部查表），与普通敌手、秘境 Boss、禁地 Boss
// 同一条链；locations 恒空——它只守在埋宝处、经取回埋宝入口
// 挑战，不进任何地点的普通敌人池。无未取回埋宝时返回 null。
export function selfBuriedGuardianEnemy(state: GameState): EnemyDef | null {
  const c = state.character;
  const sb = state.selfBuried;
  if (!c || !sb) return null;
  const loc = locById(sb.locationId);
  const stats = selfBuriedGuardianStats(c.realmIdx, loc?.minRealm ?? 0);
  return { id: "self_buried_guardian", name: SELF_BURIED.guardianName, desc: SELF_BURIED.guardianDesc, tier: stats.tier, might: stats.might, locations: [] };
}

// 守宝傀儡的呈现信息（respond 下发用）：傀儡名 + 按当前境界/
// 地点档位标定的难度（与结算 resolveFight 内部查表同值，玩家
// 所见即结算所用）。无未取回埋宝时返回 null。
export function selfBuriedGuardianInfo(state: GameState): { name: string; dc: number } | null {
  const enemy = selfBuriedGuardianEnemy(state);
  return enemy ? { name: enemy.name, dc: combatDc(enemy) } : null;
}

/**
 * U-423：取回埋宝斗法结算（retrieveSelfBuried 动作在守卫与扣
 * 点后调用）：战斗本体走回合制斗法链 resolveFight
 *（Q34 斗法 d20、胜势奖惩、败北伤势、耗时 1 月、致死与遁逃
 * 法宝口径全与普通斗法一致，本函数不另造规则；resolveFight
 * 的胜利缴获灵石/修为是斗法本体自带，与取回原物并行不悖）。
 * 打赢（resolveFight 的 lastRoll 为胜且未陨落）→ 原物原样返
 * 还行囊、亲手埋宝销账（单槽清空）；败北（含陨落）不动埋宝
 * ——宝仍在原地，养好伤（或来世）还能再战。取回不走传承点
 * 赎回、不占轮回结算挑选位。
 */
export function settleSelfBuriedFight(state: GameState): void {
  const c = state.character;
  const sb = state.selfBuried;
  if (!c || c.dead || !sb) return;
  const enemy = selfBuriedGuardianEnemy(state);
  if (!enemy) return;
  resolveFight(state, c, enemy);
  const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
  if (won) {
    grantSelfBuriedItem(c, sb);
    state.selfBuried = null;
    const heldNow = selfBuriedItemCount(c, sb.itemKind, sb.itemId);
    pushLog(state, c.lifeNo, "treasure", `🏆 取回亲手埋宝：你击败了守在「${sb.locationName}」的${enemy.name}，掘出第${sb.buriedLife}世的自己亲手埋下的「${sb.itemName}」——原物原样回到行囊（现有 ${heldNow} 件）。这处埋宝就此销账，往后可以再亲手埋下一件。`);
  } else {
    pushLog(state, c.lifeNo, "event_fail", `取回埋宝未成：${enemy.name}仍守在「${sb.locationName}」的埋宝处——第${sb.buriedLife}世埋下的「${sb.itemName}」分毫未动，还睡在原地，养好伤再来战过。`);
  }
}

// U-043：死前埋宝的守宝傀儡——与 U-423 亲手埋宝同一守宝口径
// （同一配置表、同一强度标定：取回者当前境界 + 埋点地点档
// 位），只是守的地点取自 deathCache。
export function deathCacheGuardianEnemy(state: GameState): EnemyDef | null {
  const c = state.character;
  const dc = state.deathCache;
  if (!c || !dc) return null;
  const loc = locById(dc.locationId);
  const stats = selfBuriedGuardianStats(c.realmIdx, loc?.minRealm ?? 0);
  return { id: "death_cache_guardian", name: SELF_BURIED.guardianName, desc: SELF_BURIED.guardianDesc, tier: stats.tier, might: stats.might, locations: [] };
}
export function deathCacheGuardianInfo(state: GameState): { name: string; dc: number } | null {
  const enemy = deathCacheGuardianEnemy(state);
  return enemy ? { name: enemy.name, dc: combatDc(enemy) } : null;
}
// U-043：取回死前埋宝斗法结算（retrieveDeathCache 动作在守卫
// 与扣点后调用）：战斗本体走既有 resolveFight（与 U-423 取回
// 同口径）；胜则整批资源原样返还行囊、死前埋宝销账（单槽清
// 空）；败北（含陨落）不动埋宝——宝仍在原地可再战。
export function settleDeathCacheFight(state: GameState): void {
  const c = state.character;
  const dc = state.deathCache;
  if (!c || c.dead || !dc) return;
  const enemy = deathCacheGuardianEnemy(state);
  if (!enemy) return;
  resolveFight(state, c, enemy);
  const won = !c.dead && c.lastRoll?.success === true && c.lastRoll.label === `斗法·${enemy.name}`;
  if (won) {
    const itemsText = deathCacheItemsText(dc);
    c.stones += dc.stones;
    c.pills.heal += dc.pills.heal;
    c.pills.cult += dc.pills.cult;
    c.pills.brk += dc.pills.brk;
    for (const [id, n] of Object.entries(dc.ores)) {
      if (n > 0) c.ores[id] = oreCountFor(c, id) + n;
    }
    state.deathCache = null;
    pushLog(state, c.lifeNo, "treasure", `🏆 取回死前埋宝：你击败了守在「${dc.locationName}」的${enemy.name}，掘出第${dc.buriedLife}世临终亲手藏下的一批资源——${itemsText}，整批原样回到行囊。这处埋宝就此销账。`);
  } else {
    pushLog(state, c.lifeNo, "event_fail", `取回死前埋宝未成：${enemy.name}仍守在「${dc.locationName}」的埋宝处——第${dc.buriedLife}世藏下的资源分毫未动，还睡在原地，养好伤再来战过。`);
  }
}

// ---------- U-415 渡劫仪式：升境收束 / 渡劫战 / 劫后结算 ----------
// 大境界突破的「升境」自此收束为一处：ascendAfterBreakthrough
// 是全游戏唯一让 stageIdx/realmIdx 递进的结算（小境界在突破动
// 作里判定成功即调；大境界须先渡劫，胜后在 concludeTribulation
// 里调）——U-414 挂点由此兑现，勿另开升境路径。

/**
 * 突破判定通过后的升境结算（原 actions-play 突破成功分支的升境
 * 段逐字抽出）：小境界 stageIdx +1；大境界 realmIdx +1、stageIdx
 * 归零并按新境界表刷新寿元/气血/灵力上限；天赋（体魄强健/心神
 * 专注/天生寿长）在升境当刻叠加；最后气血灵力回满。调用方负责
 * 在调用前扣修为、调用后记日志与推进任务/法宝门槛对齐。
 */
export function ascendAfterBreakthrough(state: GameState, c: Character): void {
  const realms = realmsFor(state.settings);
  let realmChanged = false;
  if (c.stageIdx < 3) c.stageIdx += 1;
  else if (c.realmIdx < realms.length - 1) {
    c.realmIdx += 1; c.stageIdx = 0; realmChanged = true;
    const d = realms[c.realmIdx];
    if (d) { c.lifespan = d.lifespan; c.maxHp = d.hp; c.maxMp = d.mp; }
  }
  if (c.talentIds.includes("t_sturdy")) c.maxHp += 20;
  if (c.talentIds.includes("t_focus")) c.maxMp += 20;
  if (c.talentIds.includes("t_longlife")) c.lifespan = Math.floor(c.lifespan * 1.2);
  // U-512：大境界升境当刻给一段主线回忆（配置表 mainline.json
  // breakthroughMemories 按升入境界索引）——升境单一路径在此，
  // 小境界突破与渡劫胜后升境都经此函数、不会漏记也不会重记；
  // 回忆录入跨世图鉴（breakthroughMemoriesSeen），重温时照样
  // 当场呈现并记日志。
  if (realmChanged) {
    const mem = breakthroughMemoryFor(c.realmIdx);
    if (mem) {
      if (!state.breakthroughMemoriesSeen) state.breakthroughMemoriesSeen = [];
      if (!state.breakthroughMemoriesSeen.includes(c.realmIdx)) state.breakthroughMemoriesSeen.push(c.realmIdx);
      pushLog(state, c.lifeNo, "mainline", `🏔️ 突破里程碑 · ${mem.title}：${mem.text}`);
    }
    // 第 54 批 U-501：升境当刻同呈本境节奏锚点（长线成长节
    // 奏：本境的锚点事件与寿元/天劫压力注脚，与 U-512 回忆
    // 并行、只加叙事不改任何九境数值）。
    const anchor = storyAnchorFor(c.realmIdx);
    if (anchor) {
      pushLog(state, c.lifeNo, "mainline", `⚓ 节奏锚点 · ${anchor.title}：${anchor.text}（${anchor.pressure}）`);
    }
    // 第 56 批 U-535：跨轮回境界爬升线——历世最高境界在此
    // 更新（只升不降，爬升节点由 respond 按配置表现算）。
    if (c.realmIdx > (state.climbPeakRealm ?? 0)) state.climbPeakRealm = c.realmIdx;
    // 第 66 批 U-497：双轨进度只认本境——升境当刻两线归
    // 零、新境重走（未选轨道时不动作、逐字不变）。
    resetDualTrackOnRealmUp(c);
    // 第 56 批 U-523：飞升专属剧情——首次升入渡劫境（九境
    // 之巅）当刻呈配置三段专属剧情（跨世只呈一次），只加
    // 剧情、不改渡劫/飞升任何数值。
    if (c.realmIdx >= realms.length - 1 && !state.ascensionSeen) {
      state.ascensionSeen = true;
      for (const sc of STORY_ARC3.ascension.scenes) pushLog(state, c.lifeNo, "mainline", `🌅 ${sc.title}：${sc.text}`);
      recordClue(state, "ascension", "飞升专属剧情", "劫云之上那条路你走完了——飞升的专属剧情已呈（轮回日志与主线收官面板可重温）。", "飞升");
    }
  }
  // U-427：非人形态的寿元倾斜（灵植 ×1.3）——寿元上限刚按新境
  // 界表刷新时按形态倍率重叠一次（与降生落定同一倍率，只在换
  // 境刷新当刻生效，不随小境界叠乘）；人形世 formDefOf 为
  // null、逐字不变。
  if (realmChanged) {
    const fd = formDefOf(c);
    if (fd && fd.lifespanMult !== 1) c.lifespan = Math.floor(c.lifespan * fd.lifespanMult);
  }
  // 第 24 批 U-113：跌落重修追回当刻——升境后境界已达前世止
  // 步境界，变体就此落定：恢复加成停用、标记清零、留痕一
  // 次。小境界升阶不换 realmIdx、不会误触（判定只看境界）。
  if (realmChanged && c.fallenRebirth && c.realmIdx >= c.fallenRebirth.fromRealmIdx) {
    pushLog(state, c.lifeNo, "breakthrough", `🌅 跌落重修 · 恢复：你重新踏入${c.fallenRebirth.fromRealmName}境——前世跌落的那一程，走到这里算是全数追回了。恢复加成（+${ATTRITION.fallen.recoverBonusPct}%）就此停用，往后的路，是这一世自己的路。`);
    c.fallenRebirth = null;
  }
  // 第 25 批 U-121：根基感悟追回当刻——升境达尽失前止步境界，
  // 重修加速停用、感悟转「破而后立」：本世突破额外加成自此
  // 常驻（rootInsightBreakthroughBonus），留痕一次。与跌落
  // 重修同点判定、互不干扰。
  if (realmChanged && c.rootInsight && !c.rootInsight.surpassed && c.realmIdx >= c.rootInsight.peakRealmIdx) {
    c.rootInsight.surpassed = true;
    pushLog(state, c.lifeNo, "breakthrough", `🌅 根基感悟 · 破而后立：你重新踏入${c.rootInsight.peakRealmName}境——被夺走的那一程，全数追回来了。根骨虽换，感悟更深一层：重修加速（+${ATTRITION.rootInsight.recultivateBonusPct}%）就此停用，往后这一世的每一次突破，另有 +${ATTRITION.rootInsight.surpassedBreakthroughBonus} 的破而后立加成——修为尽失过的人，根基反而比从前更稳。`);
  }
  // 第 45 批 U-315：突破成功积仙朝气运（升境单一路径在此，
  // 小境界与大境界突破都经此函数、只记成功一回）。
  gainLuck(state, SUB_CURRENCIES.luck.breakthrough);
  c.hp = c.maxHp; c.mp = c.maxMp;
}

// 雷劫化身的斗法敌手形态：tier/might 出自配置表 tribulation
// .json，难度走既有 combatDc 口径；locations 恒空——它只在渡劫
// 战里现身，不进任何地点的普通敌人池。
export function tribulationEnemy(def: TribulationDef): EnemyDef {
  return { id: def.id, name: def.name, desc: def.intro, tier: def.tier, might: def.might, locations: [] };
}

// ---------- U-419 仙命：派生值与待选生成 ----------
// 当前生效仙命的定义（存档只存 id，定义现查配置表；无仙命或
// id 已不在池中时为 null——各结算挂点据此跳过，行为与无仙命
// 时逐字一致）。
export function immortalFateDefOf(c: Character): ImmortalFateDef | null {
  if (!c.immortalFate) return null;
  return immortalFateById(c.immortalFate.id) ?? null;
}
/** 仙命在某条既有修正通道上的数值（通道不符或无仙命时为 0）。 */
export function immortalFateValue(c: Character, channel: ImmortalFateDef["channel"]): number {
  const def = immortalFateDefOf(c);
  return def && def.channel === channel ? def.value : 0;
}
/** 修炼收益加成 %（cultivatePct 通道）。 */
export function fateCultivatePct(c: Character): number { return immortalFateValue(c, "cultivatePct"); }
/** 休整回血额外百分点（restHealPct 通道，占气血上限）。
 * 第 24 批 U-115：境界特性的同通道值在此一并计入（与仙命分
 * 开记账、合计生效，口径同 fateCheckBonus）。 */
export function fateRestHealPct(c: Character): number { return immortalFateValue(c, "restHealPct") + realmTraitValue(c, "restHealPct") + starChartValue(c, "restHealPct"); }
/** 年度行动点加成（actionPoints 通道）。 */
export function fateActionPointsBonus(c: Character): number { return immortalFateValue(c, "actionPoints"); }
/**
 * 判定情境加成（exploreBonus / combatBonus / breakthroughBonus
 * 三通道）：只加进 rollCheck 的 extraBonus（判定总值的加成
 * 构成），不动 Q34 骰面公式、不动任何难度阈值——与天赋/业力
 * 等既有加成同一条通道。
 */
export function fateCheckBonus(c: Character, system: "explore" | "combat" | "breakthrough"): number {
  const channel = system === "explore" ? "exploreBonus" : system === "combat" ? "combatBonus" : "breakthroughBonus";
  // 第 24 批 U-115：境界特性与仙命同通道叠加（各自独立一份、
  // 分开记账的口径不变——本函数返回的是两条具名来源的合计，
  // 调用点的具名构成不变）；无特性时逐字不变。第 26 批
  // U-111/U-125：星蕴节点与永久属性池（力量→斗法 / 速度→
  // 探索，突破通道只吃星蕴）同通道再叠两层，来源仍各自具
  // 名记账（角色页常驻展示）；两者皆空时逐字不变。
  // 第 27 批 U-129：魔化之身的斗法加成同走 combatBonus 通
  // 道叠加（魔化形态/堕入魔道同源；未魔化时为 0、逐字不
  // 变）——只加判定加成，不动 d20 骰面与任何难度阈值。
  const demonBonus = system === "combat" && c.demonized ? ATTRITION.demon.embraceCombatBonus : 0;
  // 第 30 批 U-159：入宗流派的判定加成同走本通道叠加（剑→
  // 斗法 / 魔→探索 / 法→突破；未选流派时为 0、逐字不变）——
  // 只加判定加成，不动骰面与任何难度阈值。
  const schoolBonus = schoolCheckBonus(c, system);
  // 第 32 批 U-180：师门人情援手同走本通道叠加（斗法/探索
  // 两路；无人情达门槛时为 0、逐字不变）。
  const favorBonus = fellowAidBonus(c, system);
  // 第 33 批 U-192：宗门庇护同走本通道叠加（留宗受庇护时
  // 斗法/探索两路；未抉择或出宗避劫时为 0、逐字不变）。
  const shelterBonus = shelterBonusOf(c, system);
  // 第 56 批 U-539：隐藏身份加成同走本通道叠加（三路通
  // 吃、档位由跨世碎片数定、配置封顶防膨胀；未达首档时
  // 为 0、逐字不变）。
  const identityBonus = c.identityBonus ?? 0;
  return immortalFateValue(c, channel) + realmTraitValue(c, channel) + starChartValue(c, channel) + permPoolCheckBonus(c, system) + demonBonus + schoolBonus + favorBonus + shelterBonus + identityBonus;
}

/**
 * 第 33 批 U-192 宗门庇护：封神榜抉择选了「留宗受庇护」
 * （shelterChoice = "stay"）且仍在宗门时，宗门庇护给斗法/
 * 探索判定加成（走 fateCheckBonus 既有通道，突破不吃庇
 * 护）；出宗避劫或未抉择时恒 0。庇护的代价不在判定里：
 * 卷入教派争斗按月消磨宗门声望（settleShelterStrife）。
 */
export function shelterBonusOf(c: Character, system: "explore" | "combat" | "breakthrough"): number {
  if (system === "breakthrough") return 0;
  if (!c.sectRankId || c.sectEvents?.shelterChoice !== "stay") return 0;
  return system === "combat" ? SECT_ESTATE.shelter.shelterCombatBonus : SECT_ESTATE.shelter.shelterExploreBonus;
}

/**
 * 第 32 批 U-180 师门人情网：名册同门里最高的人情值达到配
 * 置门槛时，该同门在斗法/探索中援手——判定加成走
 * fateCheckBonus 既有通道（斗法 +aidCombatBonus / 探索
 * +aidExploreBonus，突破不吃人情）。只认还在名册上的弟子
 * （离册者的人情随人去）。无人情记录时恒 0。
 */
export function fellowAidBonus(c: Character, system: "explore" | "combat" | "breakthrough"): number {
  if (system === "breakthrough") return 0;
  const favors = c.discipleFavors ?? {};
  let best = 0;
  for (const d of c.disciples ?? []) best = Math.max(best, favors[d.id] ?? 0);
  if (best < SECT_ESTATE.favors.aidThreshold) return 0;
  return system === "combat" ? SECT_ESTATE.favors.aidCombatBonus : SECT_ESTATE.favors.aidExploreBonus;
}

/** 第 32 批 U-172：仙府静室的修炼加成 %（等级 × 每级加成，入洞天福地乘区）。 */
export function xianfuCultPctOf(c: Character): number {
  const def = SECT_ESTATE.facilities.find((f) => f.kind === "cult");
  if (!def) return 0;
  return (c.facilities?.[def.id] ?? 0) * def.pctPerLevel;
}

/** 第 32 批 U-172：造物设施对某门副职的成功收益加成 %（该 kind 设施等级 × 每级加成）。 */
export function facilityYieldPctOf(c: Character, kind: string): number {
  const def = SECT_ESTATE.facilities.find((f) => f.kind === kind);
  if (!def) return 0;
  return (c.facilities?.[def.id] ?? 0) * def.pctPerLevel;
}

// ---------- 第 24 批 U-115 境界特性：派生值与待选生成 ----------
// 当前生效境界特性的定义（存档只存 id，定义现查配置表；无
// 特性或 id 已不在池中时为 null——各结算挂点据此跳过，行为
// 与无特性时逐字一致）。与仙命（U-419）并行的一层：同为大突
// 破后三选一、本世有效，但池子与数值独立（attrition.json）。
export function realmTraitDefOf(c: Character): RealmTraitDef | null {
  if (!c.realmTraitId) return null;
  return realmTraitById(c.realmTraitId) ?? null;
}
/** 境界特性在某条既有修正通道上的数值（通道不符或无特性时为 0）。 */
export function realmTraitValue(c: Character, channel: RealmTraitDef["channel"]): number {
  const def = realmTraitDefOf(c);
  return def && def.channel === channel ? def.value : 0;
}
/** 修炼收益加成 %（cultivatePct 通道）。 */
export function realmTraitCultivatePct(c: Character): number { return realmTraitValue(c, "cultivatePct"); }
/** 休整回血额外百分点（restHealPct 通道）。 */
export function realmTraitRestHealPct(c: Character): number { return realmTraitValue(c, "restHealPct"); }

// ---------- 第 26 批：星蕴星座（U-111/U-112）/ 永久属性池（U-125）/ 道经残卷（U-127）派生值 ----------
/** U-111：本世星蕴镜像在某通道上的合计值（节点等级 × 每级值求和）。 */
export function starChartValue(c: Character, channel: StarNodeDef["channel"]): number {
  const nodes = c.starNodes ?? {};
  let total = 0;
  for (const def of ATTRITION.starChart.nodes) {
    if (def.channel !== channel) continue;
    total += (nodes[def.id] ?? 0) * def.value;
  }
  return total;
}
/** U-111：星蕴节点等级表里已点的总等级数（折损/重洗的计量单位）。 */
export function starAllocatedTotal(nodes: Record<string, number>): number {
  let total = 0;
  for (const def of ATTRITION.starChart.nodes) total += Math.max(0, nodes[def.id] ?? 0);
  return total;
}
/**
 * U-112：星蕴折损的确定性削减——按配置节点表的逆序逐级摘
 * 星（后点的先摘，与「新点上去的星先散」的叙事一致），摘满
 * removeCount 级为止；返回削减后的新等级表与实际摘下的寿元
 * 年数（lifespanYears 通道摘下的等级 × 每级值，供调用方在
 * 寿元上限上同步扣减）。纯函数、不掷骰。
 */
export function starRemoveLevels(nodes: Record<string, number>, removeCount: number): { nodes: Record<string, number>; lifespanYears: number } {
  const next: Record<string, number> = { ...nodes };
  let left = Math.max(0, Math.floor(removeCount));
  let lifespanYears = 0;
  const defs = [...ATTRITION.starChart.nodes].reverse();
  for (const def of defs) {
    if (left <= 0) break;
    const cur = Math.max(0, next[def.id] ?? 0);
    if (cur <= 0) continue;
    const take = Math.min(cur, left);
    next[def.id] = cur - take;
    if (next[def.id] === 0) delete next[def.id];
    left -= take;
    if (def.channel === "lifespanYears") lifespanYears += take * def.value;
  }
  return { nodes: next, lifespanYears };
}
/** U-125：永久属性池的检定加成（力量→斗法、速度→探索；突破不吃永久池）。 */
export function permPoolCheckBonus(c: Character, system: "explore" | "combat" | "breakthrough"): number {
  const a = c.permAlloc ?? { might: 0, speed: 0, guard: 0, spirit: 0 };
  if (system === "combat") return (a.might ?? 0) * ATTRITION.permPool.mightCombatPerPoint;
  if (system === "explore") return (a.speed ?? 0) * ATTRITION.permPool.speedExplorePerPoint;
  return 0;
}
/** U-125：永久属性池灵力的修炼收益加成 %（灵力点数 × 每点配置）。 */
export function permPoolCultivatePct(c: Character): number {
  return (c.permAlloc?.spirit ?? 0) * ATTRITION.permPool.spiritCultPctPerPoint;
}
/** U-111：星蕴的修炼收益加成 %（cultivatePct 通道合计）。 */
export function starCultivatePct(c: Character): number { return starChartValue(c, "cultivatePct"); }
/**
 * U-127 第一步「拾残卷」：探索落定后按配置概率掷一次（种
 * 子流 dao-scroll:find，挂在探索分支最末尾、蓝图钩子之后，
 * 不挤动既有序列）——持有未满上限时拾得一卷道经残卷（跨
 * 世随魂保留）。满持或未掷中时不留痕。
 */
export function maybeFindDaoScroll(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  if ((state.daoScrolls ?? 0) >= ATTRITION.daoScroll.holdCap) return false;
  if (!rngForNext(state, "dao-scroll:find").chance(ATTRITION.daoScroll.findChancePct / 100)) return false;
  state.daoScrolls = (state.daoScrolls ?? 0) + 1;
  pushLog(state, c.lifeNo, "treasure", `📜 道经残卷：在「${locById(c.locationId)?.name ?? c.locationId}」的际遇余烬里，你拾得一卷残破的道经——字迹缺了大半，独有一段讲定向修持的法门还算完整。残卷随魂保留（现有 ${state.daoScrolls} 卷，上限 ${ATTRITION.daoScroll.holdCap} 卷）：轮回结算时可指定一卷，定向提升下一世某一项资质（体魄/神识/机缘/战力 +${ATTRITION.daoScroll.statBonus}）或灵植品质一档。`);
  return true;
}

// ---------- 第 27 批：入魔倾向（U-129）/ 转世形态（U-128）/ 残魂复活材料（U-100）/ 技艺全保留（U-132） ----------
/**
 * U-129：入魔倾向入账——行为加分全走配置表三源（斗法击杀
 * 名册敌手 / 走火被挡下存活 / 血祭坛下注），确定性加分、不
 * 掷骰、不扰任何随机流。已魔化者不再累积（魔心已成）。跨
 * 过半程与达阈值各记一条日志；达阈值后的分支呈现由
 * syncDemonBranch 在时间推进/读档口统一摆出（不在加分当场
 * 摆，避免与斗法胜后抉择等在飞待决撞车）。
 */
export function gainDemonTendency(state: GameState, amount: number, sourceLabel: string): void {
  const c = state.character;
  if (!c || c.dead || c.demonized || amount <= 0) return;
  const before = Math.max(0, c.demonTendency ?? 0);
  const after = Math.min(ATTRITION.demon.threshold, before + amount);
  if (after <= before) return;
  c.demonTendency = after;
  const th = ATTRITION.demon.threshold;
  if (before < th && after >= th) {
    pushLog(state, c.lifeNo, "event", `😈 入魔倾向盈满（${after}/${th}）：${sourceLabel}——心底那头兽再也关不住了。魔心萌动只在片刻之后（下一次时间流转时，它会自己找上门来）：堕入魔道，还是镇压它，你得亲手选。`);
  } else if (before < Math.floor(th / 2) && after >= Math.floor(th / 2)) {
    pushLog(state, c.lifeNo, "event", `😈 入魔倾向过半（${after}/${th}）：${sourceLabel}。夜里打坐时，你听见心底有另一个声音在笑——再这样下去，迟早有一天要与它对面。`);
  }
}
/**
 * U-129：魔化分支呈现对齐——倾向已达阈值、未魔化、无在飞
 * 待决/路线/渡劫时，把「魔心萌动」待决事件摆出（神识判定
 * 难度按境界斜率算定、摆出当刻快照）。挂 advanceMonths 与
 * 读档两口（与 syncSealedCultivation 同口径）：加分动作本身
 * 不摆事件，故任何路径攒满都不会漏、也不会与在飞流程撞车。
 */
export function syncDemonBranch(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || c.demonized) return;
  if ((c.demonTendency ?? 0) < ATTRITION.demon.threshold) return;
  if (c.pendingEvent || c.route || c.tribulation || c.pendingImmortalFate || c.pendingRealmTraits) return;
  const dc = ATTRITION.demon.suppressDcBase + ATTRITION.demon.suppressDcPerRealm * c.realmIdx;
  c.pendingEvent = {
    id: "demon-branch",
    title: "魔心萌动",
    desc: `这一夜打坐，心底那个声音第一次把话说全了：「你压了我这么久——杀伐、血祭、走火，哪一样不是我替你扛的？放我出来，这一身修为立时脱胎换骨；或者，亲手把我镇下去。」入魔倾向已经盈满（${ATTRITION.demon.threshold}/${ATTRITION.demon.threshold}），魔化分支就在眼前：堕入魔道，本世斗法更利、业力自此偏沉，且死后将以魔化形态转世；镇压魔心，过一次神识判定——压住了，魔心退去大半；压不住，它退到暗处继续等你。`,
    art: "ev-peril",
    options: [
      { label: "堕入魔道", hint: `不掷骰：本世魔化——斗法检定 +${ATTRITION.demon.embraceCombatBonus}、业力 ${ATTRITION.demon.embraceKarma}，此后入魔倾向不再累积；陨落后以魔化形态转世（继承再折、业力偏移）`, attr: "sense", dc: 0 },
      { label: "镇压魔心", hint: `一次神识判定（难度 ${dc}）：胜则入魔倾向砍去 ${ATTRITION.demon.suppressCutPct}%、魔心暂退；败则倾向退到 ${ATTRITION.demon.threshold - ATTRITION.demon.suppressFailDrop}、气血受损 ${ATTRITION.demon.suppressFailHpPct}%（不致死）`, attr: "sense", dc },
    ],
    demonBranch: { dc },
  };
  pushLog(state, c.lifeNo, "event", `😈 魔心萌动：入魔倾向盈满，心魔找上门来——堕入魔道，或亲手镇压？（魔化分支只在此时摆出：镇压过了，它还会再攒、再来。）`);
}
/**
 * U-100 第一步「拾息壤」：探索落定后按配置概率掷一次（种
 * 子流 revival-soil:find，挂在探索分支最末尾、道经残卷钩
 * 子之后，不挤动既有序列）——持有未满上限时拾得一份息壤
 * （本世持有）。息壤是复活材料：陨落后、轮回结算生成之前
 * 集齐所需份数，即可复活本世而非轮回（Q26：稀有、代价
 * 高）。满持或未掷中时不留痕。
 */
export function maybeFindRevivalSoil(state: GameState): boolean {
  const c = state.character;
  if (!c || c.dead) return false;
  if ((c.revivalSoil ?? 0) >= ATTRITION.revival.soilHoldCap) return false;
  if (!rngForNext(state, "revival-soil:find").chance(ATTRITION.revival.soilFindChancePct / 100)) return false;
  c.revivalSoil = (c.revivalSoil ?? 0) + 1;
  pushLog(state, c.lifeNo, "treasure", `🌱 息壤：在「${locById(c.locationId)?.name ?? c.locationId}」的际遇余烬里，你拾得一小撮温润如玉的土——息壤，传闻中能重塑肉身的复活之材（现有 ${c.revivalSoil} 份，上限 ${ATTRITION.revival.soilHoldCap} 份）。这一世若陨落、且在踏上轮回结算之前手里还攒着它，就能以它重塑肉身、复活本世（复活后本境修为按 ${ATTRITION.revival.keepCultPct}% 打折——代价从不便宜）。`);
  return true;
}
/**
 * U-132：某门副职当前熟练度等级的门槛使用次数——技艺全保
 * 留的落定量（等级不打折 = 至少保住踏进当前等级的门槛次
 * 数；超出门槛的零头进度不带，与 U-126 传承槽带全额次数
 * 分开记账）。等级表出自 craft-skills.json（与 craftLevelFor
 * 同源）。
 */
export function craftLevelFloorUses(c: Character, kind: string): number {
  const level = craftLevelFor(c, kind);
  const def = CRAFT_SKILLS.levels.find((l) => l.level === level);
  return def?.minUses ?? 0;
}
/** U-128：残魂形态的修炼收益修正 %（魔化/凡人形态为 0）。 */
export function soulFormCultivatePct(c: Character): number {
  return c.soulForm === "remnant" ? ATTRITION.soulForm.remnantCultivatePct : 0;
}

// ---------- 第 28 批：乘区（U-133）/ 槽位阶梯（U-134）/ 弟子（U-135/U-141）/ 宝地（U-136）/ 自建门派（U-140） ----------

/** U-136：宗门宝地给修炼的总加成 %（各宝地 等级 × 每级加成，只算已建成等级）。 */
export function treasuresCultPctOf(c: Character): number {
  let pct = 0;
  for (const [id, level] of Object.entries(c.treasures ?? {})) {
    const def = treasureSiteById(id);
    if (def && level > 0) pct += def.cultPctPerLevel * level;
  }
  return pct;
}

export interface CultZoneSource { label: string; pct: number }
export interface CultZone { id: string; name: string; pct: number; capPct: number; sources: CultZoneSource[] }

/**
 * U-133 本命法宝乘区：修炼收益的百分比加成分四条独立乘区
 * 结算——区内来源相加（先汇总、封顶 capPct），区间相乘
 * （applyCultivationZones 按配置顺序逐区一乘、独立取整），
 * 避免多来源在同一层里层层 compounding 互相稀释/膨胀。
 * 成员归属（与 actions-play 修炼主链一一对应，此前散在链上
 * 的同口径叠乘自本批起收进乘区）：
 * - 法则：命格 cultPct + 仙命 cultivatePct + 境界特性
 *   cultivatePct（天地法则/命数加身类）；
 * - 本命法宝：本命法宝 fx 的 cultPct；
 * - 洞天福地：聚灵阵盘 cavePct（身处听涛洞府时）+ 家族庄
 *   园福荫（U-108/U-118）+ 宗门宝地（U-136）；
 * - 分身：本游戏暂无分身类加成来源——区与封顶已立、恒
 *   ×1.00，来源出现时只在此增一行（见配置表头注）。
 * 不在乘区内的既有修正（天赋/道侣/功法/共鸣/跌落/根基/星
 * 蕴/奇物/宝术/副职联动/时代倍率与地点衰减）仍在主链上各
 * 自一乘、口径不变；本函数只读现算、不改状态。
 */
export function cultivationZonesOf(state: GameState, c: Character): CultZone[] {
  const caps = SECT_ESTATE.zones.caps;
  const fx = activeArtifactFx(state, c);
  const zone = (id: "law" | "artifact" | "cave" | "avatar", sources: CultZoneSource[]): CultZone => {
    const sum = sources.reduce((a, s) => a + s.pct, 0);
    return { id, name: SECT_ESTATE.zones.names[id], pct: Math.min(caps[id], sum), capPct: caps[id], sources };
  };
  const destiny = destinyById(c.destinyId);
  const lawSources: CultZoneSource[] = [];
  if (destiny?.cultPct) lawSources.push({ label: `命格「${destiny.name}」`, pct: destiny.cultPct });
  const fatePct = fateCultivatePct(c);
  if (fatePct) lawSources.push({ label: `仙命「${immortalFateDefOf(c)?.name ?? ""}」`, pct: fatePct });
  const traitPct = realmTraitCultivatePct(c);
  if (traitPct) lawSources.push({ label: `境界特性「${realmTraitDefOf(c)?.name ?? ""}」`, pct: traitPct });
  const artifactSources: CultZoneSource[] = [];
  if (fx?.cultPct) artifactSources.push({ label: `本命法宝「${artifactById(c.artifactId)?.name ?? ""}」`, pct: fx.cultPct });
  const caveSources: CultZoneSource[] = [];
  if (fx?.cavePct && c.locationId === "cave") caveSources.push({ label: "聚灵阵盘（洞府）", pct: fx.cavePct });
  // 第 42 批 U-279：洞府灵脉分层——身处洞府且已引灵脉时按层
  // 入洞天福地区（与聚灵阵盘同区相加、受区封顶约束）；未引
  // 灵脉或不在洞府时不入账、既有结算逐字不变。分层只加修炼
  // 加成档位，不改聚灵阵三级的既有数值（计划原文口径）。
  const veinTier = caveVeinTierDef(c.caveVeinLevel ?? 0);
  if (veinTier && c.locationId === "cave") caveSources.push({ label: `洞府灵脉「${veinTier.name}」`, pct: veinTier.cultPct });
  const manorPct = manorCultivatePct(state);
  if (manorPct) caveSources.push({ label: "家族庄园福荫", pct: manorPct });
  const treasurePct = treasuresCultPctOf(c);
  if (treasurePct) caveSources.push({ label: "宗门宝地", pct: treasurePct });
  const xianfuPct = xianfuCultPctOf(c);
  if (xianfuPct) caveSources.push({ label: "仙府静室", pct: xianfuPct });
  return [
    zone("law", lawSources),
    zone("artifact", artifactSources),
    zone("cave", caveSources),
    zone("avatar", []),
  ];
}

/** U-133：按配置顺序逐区一乘（pct 为 0 的区跳过，与改前逐字一致）。 */
export function applyCultivationZones(gain: number, zones: CultZone[]): number {
  let v = gain;
  for (const z of zones) if (z.pct !== 0) v = Math.floor(v * (1 + z.pct / 100));
  return v;
}

/** U-134：当前境界的同修功法上限（techProgress 条目数；当前修习功法本身不占此限）。 */
export function techniqueSlotCapFor(c: Character): number { return realmSlotsFor(c.realmIdx).techniqueCap; }
/** U-134：当前境界的承世玉套装件数上限。 */
export function jadePieceCapFor(c: Character): number { return realmSlotsFor(c.realmIdx).jadePieceCap; }

/**
 * U-140 维护结算（挂 advanceMonths）：自建门派每月按配置扣
 * 维护灵石；灵石不足时付清余数并置欠费（arrears），欠费置
 * 真的那一刻记一条日志（不逐月刷屏），补缴（后续月份灵石
 * 够付整月）时自动清欠费并记账。弟子成长在欠费期间停摆
 * （settleDisciplesMonths 读 arrears）。
 */
export function settleOwnSectUpkeep(state: GameState, months: number): void {
  const c = state.character;
  if (!c || !c.ownSect || months <= 0) return;
  const due = SECT_ESTATE.ownSect.upkeepPerMonth * months;
  if (due <= 0) return;
  if (c.stones >= due) {
    c.stones -= due;
    if (c.ownSect.arrears) {
      c.ownSect.arrears = false;
      pushLog(state, c.lifeNo, "sect", `🏯 ${c.ownSect.name}：维护灵石补缴齐整（−${due}），山门重新运转，门下弟子恢复修炼。`);
    }
  } else {
    const paid = c.stones;
    c.stones = 0;
    if (!c.ownSect.arrears) {
      c.ownSect.arrears = true;
      pushLog(state, c.lifeNo, "sect", `🏯 ${c.ownSect.name}：维护灵石不够了（需 ${due}、只付得出 ${paid}）——山门欠费停摆，门下弟子暂停修炼，先攒些灵石补上维护再说。`);
    }
  }
}

/** 第 33 批 U-195：弟子的辈分（1 起）——四十年一辈，能修炼者才给辈分：年岁每满配置年数进一辈。 */
export function discipleGenerationOf(d: DiscipleState): number {
  return 1 + Math.floor(Math.max(0, d.ageMonths) / (SECT_ESTATE.generations.yearsPerGeneration * 12));
}

const GENERATION_DIGITS = ["一", "二", "三", "四", "五", "六", "七", "八", "九"];
/** 第 33 批 U-195：辈分称谓（第一代、第二代……）。 */
export function generationLabelOf(gen: number): string {
  return gen >= 1 && gen <= 9 ? `第${GENERATION_DIGITS[gen - 1] ?? gen}代` : `第${gen}代`;
}

/**
 * 第 33 批 U-195：当前值年执事——门中按任期轮换的执事：
 * 候选按辈分高低（同辈取修为高者）排序，任期序号由累计月
 * 份推导（配置 termYears 年一任），序号对候选数取模即当值
 * 者——任期到则自动轮换，无需落盘。无弟子为 null。执事的
 * 「份额」落在派驻产出加成（U-197）与轮回结算群像的余荫
 * 分承（U-196）上；弟子方向产出口径不变（U-135 既有结算
 * 逐字不动）。
 */
export function termStewardOf(c: Character): DiscipleState | null {
  const list = [...(c.disciples ?? [])].sort((a, b) =>
    discipleGenerationOf(b) - discipleGenerationOf(a) || b.cult - a.cult || (a.id < b.id ? -1 : 1));
  if (!list.length) return null;
  const termIdx = Math.floor(Math.max(0, c.totalMonths) / (SECT_ESTATE.generations.termYears * 12));
  return list[termIdx % list.length] ?? null;
}

/**
 * 第 33 批 U-197：派驻月产出（灵石/月）——驻守世俗县城的
 * 供奉与灵米折石：基数 + 弟子境界 × 每境增量（产出与人力
 * 挂钩）；当值的值年执事另按辈分份额加成（U-195）。与弟
 * 子方向产出分开计、只在派驻期间结算。
 */
export function stationYieldOf(c: Character, d: DiscipleState): number {
  const cfg = SECT_ESTATE.stations;
  let y = cfg.stonesBase + cfg.stonesPerRealm * discipleRealmIdxFor(d.cult);
  if (termStewardOf(c)?.id === d.id) y = Math.floor(y * (100 + SECT_ESTATE.generations.shareBonusPct) / 100);
  return y;
}

/** 第 34 批 U-199：当前名册上限——配置基础上限 + 人才成长线扩容（每级 +配置数）；招募与测灵根共用此口径。 */
export function rosterCapOf(c: Character): number {
  return SECT_ESTATE.disciples.rosterCap + (c.sectLines?.talent ?? 0) * SECT_ESTATE.growthLines.talentRosterPerLevel;
}

/** 第 34 批 U-208：弟子当前是否在罚闭关（闭关到期累计月份未到）。 */
export function discipleSecluded(c: Character, d: DiscipleState): boolean {
  return (d.secludedUntil ?? 0) > c.totalMonths;
}

/**
 * 第 34 批月结（挂 advanceMonths，全确定性、不掷骰，排在
 * 弟子月结之后）：三件——
 * ① U-199 声望成长线：已入宗门者宗门声望按月自积（每级
 *    每月 +配置数、封顶读会战声望上限），等级 0 时不动；
 * ② U-200 月度收支账（仅自建门派）：弟子月俸按人头月结
 *    ——灵石足额则全发、忠诚缓回；不足则尽数补发余数、
 *    欠俸月数入账、全体忠诚按月下降，忠诚见底者自行离宗
 *    （离册并记日志）；山门维护费仍走 U-140 既有结算，本
 *    账只管俸禄一笔，不与维护费重复扣；
 * ③ U-206 亲传徒弟成长：徒弟按月涨修为与年岁，寿尽坐化
 *    即清（日志一条）。
 */
export function settleSectLedger34(state: GameState, months: number): void {
  const c = state.character;
  if (!c || months <= 0) return;
  // ① 声望线月积（须有宗门身份才有声望可积）。
  const prestigeLvl = c.sectLines?.prestige ?? 0;
  if (prestigeLvl > 0 && c.sectRankId && c.sectEvents) {
    const cap = SECT_ESTATE.wars.sectWar.prestigeCap;
    c.sectEvents.sectPrestige = Math.min(cap, c.sectEvents.sectPrestige + prestigeLvl * SECT_ESTATE.growthLines.prestigePerLevelPerMonth * months);
  }
  // ② 月度收支账：俸禄与忠诚（仅自建门派掌门账）。
  if (c.ownSect && c.disciples?.length) {
    const cfg = SECT_ESTATE.ledger;
    const due = c.disciples.length * cfg.stipendPerDisciplePerMonth * months;
    if (due > 0) {
      if (c.stones >= due) {
        c.stones -= due;
        for (const d of c.disciples) {
          d.loyalty = Math.min(cfg.loyaltyMax, (d.loyalty ?? cfg.loyaltyMax) + cfg.loyaltyRecoverPerPaidMonth * months);
        }
      } else {
        const paid = c.stones;
        c.stones = 0;
        if (c.sectEvents) c.sectEvents.ledgerArrearsMonths += months;
        const leavers: string[] = [];
        const keep: DiscipleState[] = [];
        for (const d of c.disciples) {
          d.loyalty = (d.loyalty ?? cfg.loyaltyMax) - cfg.loyaltyDropPerUnpaidMonth * months;
          if (d.loyalty <= 0) leavers.push(d.name);
          else keep.push(d);
        }
        c.disciples = keep;
        pushLog(state, c.lifeNo, "sect", `📒 月度收支账：本期门下 ${keep.length + leavers.length} 名弟子月俸应发 ${due} 灵石，账上只凑出 ${paid}——欠俸 ${months} 个月入账（本世累计欠俸 ${c.sectEvents?.ledgerArrearsMonths ?? 0} 个月），弟子忠诚下降 ${cfg.loyaltyDropPerUnpaidMonth * months}。${leavers.length ? `忠诚见底，${leavers.join("、")}收拾行囊自行离宗了——门派经营，先得养得起人。` : "再凑不出俸禄，就要有人寒心离宗了。"}`);
      }
    }
  }
  // ③ 亲传徒弟成长与寿尽。
  const ap = c.apprentice;
  if (ap) {
    ap.ageMonths += months;
    if (ap.ageMonths >= ap.lifespanYears * 12) {
      pushLog(state, c.lifeNo, "sect", `🍂 徒弟${ap.name}寿元已尽，在你门下坐化了（享年 ${ap.lifespanYears} 岁）——师徒一场，你亲手葬了他。这一脉的传承，到此断了。`);
      c.apprentice = null;
    } else {
      ap.cult += SECT_ESTATE.apprentice.growthCultPerMonth * months;
    }
  }
}

/** 第 62 批：自家门派形态（旧存档 ownSect 无 mode 按 light 读）。 */
export function ownSectModeOf(c: Character): "" | "solo" | "light" | "grand" {
  if (!c.ownSect) return "";
  const m = c.ownSect.mode;
  return m === "solo" || m === "grand" ? m : "light";
}
/** 第 62 批 U-137：分堂开辟上限（按门派形态/品阶，一人小派未扩派为 0）。 */
export function sectBranchCapOf(c: Character): number {
  const mode = ownSectModeOf(c);
  if (mode === "grand") return Math.max(1, c.ownSect?.tier ?? 1);
  if (mode === "light") return SECT_WORLD.branches.lightCap;
  return 0;
}
/** 第 62 批 U-138：某堂现任堂主弟子（任命失效——弟子已离册——返回 null）。 */
export function sectPostHolderOf(c: Character, postId: string): DiscipleState | null {
  const id = c.sectGranary?.posts?.[postId];
  if (!id) return null;
  return (c.disciples ?? []).find((d) => d.id === id) ?? null;
}
/** 第 62 批 U-143：基地繁荣上限（已建建设施繁荣之和，封顶配置）。 */
export function homesteadProsperityTargetOf(state: GameState): number {
  let sum = 0;
  for (const f of SECT_WORLD.homestead.facilities) {
    if ((state.homestead?.facilities?.[f.id] ?? 0) > 0) sum += f.prosperity;
  }
  return Math.min(SECT_WORLD.homestead.prosperityMax, sum);
}
/** 第 62 批 U-143：基地门人上限（基础 + 繁荣每档一人）。 */
export function homesteadRetainerCapOf(state: GameState): number {
  const life = state.character?.homesteadLife;
  if (!state.homestead?.claimed || !life) return 0;
  return SECT_WORLD.homestead.retainerBaseCap + Math.floor(life.prosperity / SECT_WORLD.homestead.retainerPerProsperity);
}

/**
 * 第 62 批宗门天下月结（挂 advanceMonths，排在宗门账
 * settleSectLedger34 之后，全确定性、不掷骰、不挤 rngSeq）：
 * ① U-137 分堂产出与维护（材料不足时产出减半，见 ②）；
 * ② U-138 粮仓三账——粮草产（灵植弟子/灵田分堂）与耗（弟
 * 子口粮）、材料产（分堂）与耗（基础 + 每分堂），失衡落
 * deficit 并按配置扣弟子修为进度与忠诚；堂主效果（丹堂省
 * 材料、器堂/务堂维护返还、传功堂弟子进益）逐项入账；
 * ③ U-205 一人小派供奉（元婴后）与严规成长（以额外修为进
 * 益落账）；④ U-139 全套宗门品阶供奉；⑤ U-149 镇派功法传
 * 功；⑥ U-167 友方势力月度回馈 + U-189 站队之利；⑦ U-190
 * 四方声望档位供奉；⑧ U-143 基地繁荣回升、产出与门人蓄养。
 */
export function settleSectWorldMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || months <= 0) return;
  const W = SECT_WORLD;
  const mode = ownSectModeOf(c);
  const disciples = c.disciples ?? [];
  // ⑧ 基地（无门派也可经营，先结——门人招入弟子在动作层）。
  if (state.homestead?.claimed) {
    const life = c.homesteadLife ?? (c.homesteadLife = emptyHomesteadLife());
    const target = homesteadProsperityTargetOf(state);
    if (life.prosperity < target) {
      life.prosperity = Math.min(target, life.prosperity + W.homestead.prosperityRisePerMonth * months);
    }
    if (life.prosperity > 0 && target > 0) {
      let y = 0;
      for (const f of W.homestead.facilities) {
        if ((state.homestead.facilities[f.id] ?? 0) > 0) y += f.yieldStonesPerMonth;
      }
      const gain = Math.floor(y * months * life.prosperity / target);
      if (gain > 0) {
        c.stones += gain;
        pushLog(state, c.lifeNo, "sect", `🏡 基地经营：村里这段时间按繁荣度 ${life.prosperity}/${target} 结算，各项营生折灵石 +${gain} 入账——基地是你的根，宗门再大，也有个落脚处。`);
      }
      const cap = homesteadRetainerCapOf(state);
      if (life.retainers < cap) {
        const per = Math.max(1, W.homestead.retainerMonthsPerHead - ((state.homestead.facilities["shufang"] ?? 0) > 0 ? W.homestead.studyRetainerCutMonths : 0));
        life.retainerCarry += months;
        while (life.retainerCarry >= per && life.retainers < cap) {
          life.retainerCarry -= per;
          life.retainers += 1;
        }
      }
    }
  }
  if (mode) {
    const granary = c.sectGranary ?? (c.sectGranary = emptySectGranary());
    if (!granary.stocked) {
      granary.stocked = true;
      granary.food += W.granary.startFood;
      granary.materials += W.granary.startMaterials;
    }
    const branches = (c.sectBranches ?? []).map((b) => sectBranchById(b.id)).filter((b): b is NonNullable<typeof b> => !!b);
    // ② 材料账先行：分堂材料产出 → 基础与分堂维护消耗（丹
    // 堂堂主在任时消耗减半）；不足则本月分堂产出减半。
    let matGain = 0;
    for (const b of branches) matGain += b.yieldMaterialsPerMonth * months;
    granary.materials += matGain;
    let matNeed = (W.granary.materialsBasePerMonth + branches.length * W.granary.materialsPerBranchPerMonth) * months;
    if (sectPostHolderOf(c, "dantang")) matNeed = Math.ceil(matNeed / 2);
    const matShort = granary.materials < matNeed;
    granary.materials = Math.max(0, granary.materials - matNeed);
    // ① 分堂产出与维护（维护走灵石，付不起按实付、产出照
    // 减半规则；器堂堂主返还三成维护）。
    let branchStones = 0, branchFood = 0, branchContrib = 0, branchUpkeep = 0;
    for (const b of branches) {
      branchUpkeep += b.upkeepPerMonth * months;
      const mult = matShort ? 0.5 : 1;
      branchStones += Math.floor(b.yieldStonesPerMonth * months * mult);
      branchFood += Math.floor(b.yieldFoodPerMonth * months * mult);
      branchContrib += Math.floor((b.yieldContribPerMonth ?? 0) * months * mult);
    }
    let upkeepPaid = 0;
    if (branchUpkeep > 0) {
      upkeepPaid = Math.min(c.stones, branchUpkeep);
      c.stones -= upkeepPaid;
      if (sectPostHolderOf(c, "qitang")) {
        const refund = Math.floor(upkeepPaid * 0.3);
        if (refund > 0) { c.stones += refund; }
      }
    }
    if (branchStones > 0) c.stones += branchStones;
    if (branchContrib > 0) c.sectContrib += branchContrib;
    // ② 粮草账：灵植弟子与灵田分堂产粮 → 弟子口粮消耗；
    // 见底即失衡（deficit），弟子修为进度与忠诚按配置扣。
    let foodGain = branchFood;
    for (const d of disciples) if (d.direction === "farm") foodGain += W.granary.farmFoodPerMonth * months;
    granary.food += foodGain;
    const foodNeed = disciples.length * W.granary.foodPerDisciplePerMonth * months;
    const foodShort = granary.food < foodNeed;
    granary.food = Math.max(0, granary.food - foodNeed);
    const wasDeficit = granary.deficit;
    granary.deficit = foodShort || matShort;
    if (granary.deficit && disciples.length) {
      for (const d of disciples) {
        d.cult = Math.max(0, d.cult - W.granary.deficitCultClawPerMonth * months);
        d.loyalty = Math.max(0, (d.loyalty ?? SECT_ESTATE.ledger.loyaltyMax) - W.granary.deficitLoyaltyLoss * months);
      }
      if (!wasDeficit) {
        pushLog(state, c.lifeNo, "sect", `🌾 资源失衡：门中${foodShort ? "粮草" : ""}${foodShort && matShort ? "与" : ""}${matShort ? "材料" : ""}见底——弟子这段时间吃不饱/没料用，修炼效率打折（每人修为进度 −${W.granary.deficitCultClawPerMonth * months}、忠诚 −${W.granary.deficitLoyaltyLoss * months}）。补粮买料、或多种灵田，别让门墙饿着运转。`);
      }
    }
    // 务堂堂主：山门维护返还一半（U-140 维护费已在
    // settleOwnSectUpkeep 扣过，这里按同口径返还）。
    if (sectPostHolderOf(c, "wutang")) {
      const refund = Math.floor(SECT_ESTATE.ownSect.upkeepPerMonth * months / 2);
      if (refund > 0) c.stones += refund;
    }
    // 传功堂主 + 镇派功法（U-149）：弟子修为额外进益。
    const sig = (c.createdTechs ?? []).find((t) => t.id === c.sectSignature);
    const sigCult = sig && mode === "grand" ? Math.floor(sig.power / W.createTech.signatureCultPerPowerDivisor) : 0;
    const postCult = sectPostHolderOf(c, "chuangong") ? 3 : 0;
    // ③ 一人小派：严规催长（额外进益落账）/ 供奉（元婴后）。
    const soloCult = mode === "solo" && c.ownSect?.precept === "strict"
      ? Math.max(1, Math.round(SECT_ESTATE.disciples.aptitudes[0]!.growthPerMonth * W.solo.strictGrowthPct / 100)) : 0;
    const perDisciple = (postCult + sigCult + soloCult) * months;
    if (perDisciple > 0) for (const d of disciples) d.cult += perDisciple;
    if (mode === "solo" && c.realmIdx >= W.solo.offeringRealmIdx) {
      const offer = (W.solo.offeringBaseStonesPerMonth + c.realmIdx * W.solo.offeringPerRealmStones + disciples.length * W.solo.offeringPerDiscipleStones) * months;
      if (offer > 0) {
        c.stones += offer;
        pushLog(state, c.lifeNo, "sect", `🕯️ 收供奉：「${c.ownSect!.name}」虽是一人小派，山下百姓的供奉却没断过——这段时间供奉折灵石 +${offer}（按境界与门下人数结算）。`);
      }
    }
    // ④ 全套宗门品阶供奉：品阶越高、四方来投的供奉越厚。
    if (mode === "grand") {
      const tribute = (c.ownSect?.tier ?? 1) * W.grand.tierTributeStonesPerMonth * months;
      if (tribute > 0) c.stones += tribute;
    }
    if (branches.length) {
      pushLog(state, c.lifeNo, "sect", `🏯 分堂月结：${branches.length} 处灵山/分堂维护 −${upkeepPaid} 灵石${branchStones > 0 ? `、产出灵石 +${branchStones}` : ""}${branchFood > 0 ? `、粮草 +${branchFood}` : ""}${matGain > 0 ? `、材料 +${matGain}` : ""}${branchContrib > 0 ? `、贡献 +${branchContrib}` : ""}${matShort ? "（材料不足：本月分堂产出减半）" : ""}。粮仓余粮 ${granary.food}、材料 ${granary.materials}。`);
    }
  }
  // ⑥ 友方回馈与站队之利（无自家门派也可有外交——回馈走
  // 主角账；prestige 入宗门声望需有声望账才落）。
  const net = c.sectNetwork ?? emptySectNetwork();
  let giftStones = 0, giftContrib = 0, giftPrestige = 0;
  for (const f of SECT_WORLD.network.factions) {
    if (net.stances[f.id] !== "friend") continue;
    const amt = f.benefitPerMonth * months;
    if (f.benefitKind === "stones") giftStones += amt;
    else if (f.benefitKind === "contrib") giftContrib += amt;
    else giftPrestige += amt;
  }
  if (net.camp === "holy") giftPrestige += SECT_WORLD.camps.holyPrestigePerMonth * months;
  if (net.camp === "family") giftStones += SECT_WORLD.camps.familyStonesPerMonth * months;
  if (giftStones > 0) c.stones += giftStones;
  if (giftContrib > 0) c.sectContrib += giftContrib;
  if (giftPrestige > 0 && c.sectEvents) {
    c.sectEvents.sectPrestige = Math.min(SECT_ESTATE.wars.sectWar.prestigeCap, c.sectEvents.sectPrestige + giftPrestige);
  }
  if (giftStones > 0 || giftContrib > 0 || giftPrestige > 0) {
    pushLog(state, c.lifeNo, "sect", `🤝 外交月结：友方势力与站队之利如约而至——${[giftStones > 0 ? `灵石 +${giftStones}` : "", giftContrib > 0 ? `贡献 +${giftContrib}` : "", giftPrestige > 0 ? `宗门声望 +${giftPrestige}` : ""].filter(Boolean).join("、")}（逐家按 sect-world 配置的月度回馈结算，定夺名单见宗门天下）。`);
  }
  // ⑦ 四方声望供奉：按档位逐方结算。
  let powerStones = 0;
  for (const p of SECT_WORLD.powers.defs) {
    powerStones += powerTierOf(c.powerReps?.[p.id] ?? 0) * SECT_WORLD.powers.tierStonesPerMonth * months;
  }
  if (powerStones > 0) {
    c.stones += powerStones;
    pushLog(state, c.lifeNo, "sect", `🐉 四方供奉：驭妖四方的声望档位供奉折灵石 +${powerStones} 入账（声望越高、供奉越厚；抬一方压对立方的账在宗门天下里笔笔可查）。`);
  }
}

/**
 * 第 63 批宗门扩张月结（挂 advanceMonths，全确定性、不掷
 * 骰）：U-191 教派声望缓积 + 所持法宝供奉、U-201 已占岛
 * 屿产出、U-202 道场听道者供奉与万族盟约供奉（归属跨世、
 * 数值本世）、U-203 仙朝产出与治世功绩、U-204 天庭月俸
 * 与功绩——五线分别结算、汇总至多一条日志。无任何一线
 * 落定时逐字不变（旧档/新世零影响）。
 */
export function settleSectExpansionMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || months <= 0) return;
  const exp = c.sectExp ?? (c.sectExp = emptySectExpansion());
  const X = SECT_EXPANSION;
  let stones = 0;
  const parts: string[] = [];
  // U-191：入局教派声望缓积（封顶）；所持法宝按月生供奉。
  if (exp.creedId) {
    exp.creedPrestige = Math.min(X.creeds.prestigeCap, exp.creedPrestige + X.creeds.prestigePerMonth * months);
    let relicYield = 0;
    for (const r of X.creeds.relics) if (exp.relicOwners[r.id] === "player") relicYield += r.yieldStonesPerMonth * months;
    if (relicYield > 0) { stones += relicYield; parts.push(`法宝供奉 +${relicYield}`); }
  }
  // U-201：已占岛屿按月产出。
  let islandYield = 0;
  for (const id of exp.islands) islandYield += (sectIslandById(id)?.yieldStonesPerMonth ?? 0) * months;
  if (islandYield > 0) { stones += islandYield; parts.push(`岛屿产出 +${islandYield}`); }
  // U-202：道场归属跨世——本世听道者供奉 + 盟约供奉。
  if (state.daoField?.founded) {
    const daoYield = Math.floor(exp.daoListeners / 10) * X.daoField.yieldPerTenListenersPerMonth * months
      + (exp.daoCovenant ? X.daoField.covenantStonesPerMonth * months : 0);
    if (daoYield > 0) { stones += daoYield; parts.push(`道场供奉 +${daoYield}`); }
  }
  // U-203：仙朝按阶产出、治世功绩按阶积累。
  if (exp.dynastyTier > 0) {
    const y = exp.dynastyTier * X.dynasty.yieldPerTierPerMonth * months;
    exp.dynastyMerit += exp.dynastyTier * X.dynasty.meritPerTierPerMonth * months;
    if (y > 0) { stones += y; parts.push(`仙朝岁入 +${y}`); }
  }
  // U-204：天庭月俸按阶发放、功绩按阶积累。
  if (exp.courtRank > 0) {
    const salary = exp.courtRank * X.court.salaryPerRankPerMonth * months;
    exp.courtMerit += exp.courtRank * X.court.meritPerRankPerMonth * months;
    if (salary > 0) { stones += salary; parts.push(`天庭月俸 +${salary}`); }
  }
  if (stones > 0) {
    c.stones += stones;
    pushLog(state, c.lifeNo, "sect", `🏯 扩张月结：${parts.join("、")}，合计灵石 +${stones} 入账（教派/岛屿/道场/仙朝/天庭五线分别结算，数值见宗门天下·格局扩张）。`);
  }
}

/**
 * 第 64 批跨世长卷月结（挂 advanceMonths，全确定性、不
 * 掷骰；家园矿石品阶只走只读快照种子）：U-224 随行灵物
 * 按等级寻宝反哺、U-284 家园灵石月产 + 矿石周期产、
 * U-285 三类跨世产业按等级月产——三线分别结算、汇总至
 * 多一条日志。灵物换世迎回在此落定（dockedLife 记已迎
 * 回的世号、防同世重复记账）。无任何一线落定时逐字不变。
 */
export function settleCrossLifeMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || c.dead || months <= 0) return;
  const X = CROSS_LIFE;
  let stones = 0;
  const parts: string[] = [];
  // U-224：随行灵物——换世迎回记账 + 按等级反哺。
  const comp = state.spiritCompanion ?? null;
  if (comp) {
    if (comp.dockedLife !== c.lifeNo) {
      comp.dockedLife = c.lifeNo;
      comp.lives += 1;
      pushLog(state, c.lifeNo, "beast", `🐾 灵物迎回：${companionSpeciesById(comp.speciesId)?.name ?? "灵物"}循着旧主的气息找了回来——你换了张脸，它认的还是你（相伴第 ${comp.lives} 世、等级 Lv${comp.level} 整级保留，只换主人不换情分，U-224）。`);
    }
    const y = comp.level * X.companion.yieldStonesPerLevelPerMonth * months;
    if (y > 0) { stones += y; parts.push(`灵物寻宝 +${y}`); }
  }
  // U-284：家园——灵石按等级月产；矿石按周期凝出（锚点
  // 制、锚点随本世累计月份走，换世锚点越界即重新对齐）。
  const hy = state.homeYard ?? (state.homeYard = emptyHomeYard());
  if (hy.level > 0) {
    const y = hy.level * X.home.yieldStonesPerLevelPerMonth * months;
    if (y > 0) { stones += y; parts.push(`家园产出 +${y}`); }
    if (hy.anchorMonth <= 0 || hy.anchorMonth > c.totalMonths) hy.anchorMonth = c.totalMonths;
    let cycles = 0, oresGain = 0;
    while (c.totalMonths - hy.anchorMonth >= X.home.oreCycleMonths && cycles < 40) {
      const anchor = hy.anchorMonth;
      const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `home:ore:${anchor}`, 0));
      const n = hy.level * X.home.orePerLevelPerCycle;
      for (let i = 0; i < n; i++) {
        const tiers = FORGE.tiers;
        const tier = tiers[Math.min(tiers.length - 1, Math.floor(rng.next() * tiers.length))]!;
        c.ores = { ...(c.ores ?? {}), [tier.id]: (c.ores[tier.id] ?? 0) + 1 };
        oresGain += 1;
      }
      hy.anchorMonth += X.home.oreCycleMonths;
      cycles += 1;
    }
    if (oresGain > 0) parts.push(`家园矿石 +${oresGain}`);
  }
  // U-285：跨世产业——等级整级保留、按等级月产。
  let estateYield = 0;
  for (const d of X.estates.defs) {
    estateYield += (state.estates?.[d.id] ?? 0) * d.yieldPerLevelPerMonth * months;
  }
  if (estateYield > 0) { stones += estateYield; parts.push(`跨世产业 +${estateYield}`); }
  if (stones > 0) {
    c.stones += stones;
    pushLog(state, c.lifeNo, "shop", `🌏 跨世月结：${parts.join("、")}，合计灵石 +${stones} 入账（灵物/家园/跨世产业三线分别结算，数值见社交经济·跨世长卷）。`);
  }
}

/**
 * 第 64 批 U-235：NPC 自主社交推演（挂 advanceMonths）——
 * 每满一个推演周期（世界月锚点）推演一桩世情：以只读快
 * 照种子（世界月）掷定两人与事类——无既有关系则新建
 * （交友/结怨/相爱/成家，强度起值入账、封顶防膨胀），
 * 有则强度漂移。推演全程可审计（links 逐条记双方/类
 * 别/强度/起始世界月、respond 整段下发）。见闻日志只在
 * 当事人与主角有交情时记（恩怨牵连以见闻呈现，不改既
 * 有关系数值）；不取 rngSeq、零挤动。
 */
/**
 * 第 65 批 U-363 资源点月结（挂 advanceMonths，排在跨世
 * 长卷月结之后）：归本宗门的资源点按月产灵石（确定性）；
 * 每个争夺周期末，敌对宗门按配置概率反扑夺回（只读快照
 * 种子：世号 + 资源点 id + 周期锚点，不取 rngSeq）——夺
 * 回后归属与累计胜场清零、下一周期可再争。无资源点记账
 * 时逐字不变。
 */
export function settleResourceWarMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || c.dead || months <= 0) return;
  const pts = c.resourcePoints;
  if (!pts) return;
  const X = EXPEDITION.resourceWar;
  let stones = 0;
  const parts: string[] = [];
  for (const def of X.points) {
    const rec = pts[def.id];
    if (!rec || !rec.held) continue;
    const y = def.yieldStones * months;
    if (y > 0) { stones += y; parts.push(`${def.name} +${y}`); }
    if (rec.anchorMonth <= 0 || rec.anchorMonth > c.totalMonths) rec.anchorMonth = c.totalMonths;
    let guard = 0;
    while (c.totalMonths - rec.anchorMonth >= X.cycleMonths && guard < 40) {
      rec.anchorMonth += X.cycleMonths;
      guard += 1;
      const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `resource-war:reclaim:${def.id}`, rec.anchorMonth));
      if (rng.chance(X.reclaimChancePct / 100)) {
        rec.held = false;
        rec.wins = 0;
        pushLog(state, c.lifeNo, "sect", `⚔️ 资源点易主：敌对宗门趁周期交替反扑，「${def.name}」被夺了回去——归属与累计胜场清零，下一周期重整旗鼓再争（U-363 长期对抗：归属不是一劳永逸）。`);
        break;
      }
    }
  }
  if (stones > 0) {
    c.stones += stones;
    pushLog(state, c.lifeNo, "sect", `⚔️ 资源点月结：${parts.join("、")}，合计灵石 +${stones} 入账（归属方的月收益，U-363）。`);
  }
}

/**
 * 第 66 批 U-451 疆域资源点月结（挂 advanceMonths，排在
 * U-363 资源点月结之后）：已占下的疆域资源点按月定额产
 * 出（灵石直入、矿石入行囊、修为入账，全确定性、不掷
 * 骰）；疆域账为空时逐字不变。产出落当世角色——角色已
 * 陨落时不结（新世角色自下一次月结起照常收）。
 */
export function settleFrontierMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || c.dead || months <= 0) return;
  const pts = state.frontier?.points ?? [];
  if (pts.length === 0) return;
  const parts: string[] = [];
  for (const id of pts) {
    const def = frontierRegionById(id);
    if (!def) continue;
    const amt = def.yieldAmount * months;
    if (amt <= 0) continue;
    if (def.yieldKind === "stones") { c.stones += amt; parts.push(`${def.name} 灵石 +${amt}`); }
    else if (def.yieldKind === "cult") { c.cultivation += amt; c.totalCultivation += amt; parts.push(`${def.name} 修为 +${amt}`); }
    else {
      const oreId = def.yieldKind === "ore" ? "ore_redcopper" : "ore_starfall";
      c.ores = c.ores ?? {};
      c.ores[oreId] = (c.ores[oreId] ?? 0) + amt;
      parts.push(`${def.name} ${def.yieldKind === "ore" ? "赤铜矿" : "星陨铁"} +${amt}`);
    }
  }
  if (parts.length > 0) {
    pushLog(state, c.lifeNo, "explore", `🗺️ 疆域月结：占下的疆域照旧产出——${parts.join("、")}（U-451 地图扩张：点亮的疆域是会下蛋的疆域）。`);
  }
}

// ---------- 第 68 批收官共用助手（U-003 / U-028 / 挑战簇 / 飞升后篇章） ----------

/** U-032：挑战进行中时，当前世是本局的第几世（未开挑战返回 0）。 */
export function challengeRunLifeOf(state: GameState, lifeNo: number): number {
  const ch = state.challenge;
  if (!ch || ch.status !== "running" || !ch.goalId) return 0;
  return Math.max(1, lifeNo - ch.startLifeNo + 1);
}

/** U-531：资粮清单逐项进度（have 全为既有跨世账的派生量：碎片增量 / 营地等级 / 轮回点存量 / 挑战内最高境界）。 */
export function challengeSuppliesOf(state: GameState): { key: string; label: string; need: number; have: number; met: boolean }[] {
  const ch = state.challenge ?? emptyChallenge();
  const haveFor = (key: string): number => {
    if (key === "shards") return Math.max(0, (state.mainline?.shards ?? 0) - ch.shardsBase);
    if (key === "camp") return state.camp?.level ?? 0;
    if (key === "points") return state.reincarnationPoints ?? 0;
    if (key === "realm") return Math.max(ch.peakRealm, state.character?.realmIdx ?? 0);
    return 0;
  };
  return FINALE.challenge.supplies.map((s) => {
    const have = haveFor(s.key);
    return { key: s.key, label: s.label, need: s.need, have, met: have >= s.need };
  });
}

/**
 * 挑战胜负的死亡口结算（挂 checkDeath 尾）：进行中的挑
 * 战在每世落定时先记本世境界进 peakRealm；额度最后一世
 * 走完仍未达成终点（飞升靠 ascend 动作落胜、核心功法
 * 靠 coreCultivate 动作落胜，都不经此口）即判负、局结
 * 束。挑战未开启 / 已落定时逐字不变。
 */
export function settleChallengeAtDeath(state: GameState): void {
  const c = state.character;
  const ch = state.challenge;
  if (!c || !c.dead || !ch || ch.status !== "running") return;
  ch.peakRealm = Math.max(ch.peakRealm, c.realmIdx);
  const goal = challengeGoalById(ch.goalId);
  if (!goal) { ch.status = "abandoned"; return; }
  const runLife = c.lifeNo - ch.startLifeNo + 1;
  if (runLife >= goal.lives && !ch.coreDone) {
    ch.status = "lost";
    ch.finishedLifeNo = c.lifeNo;
    pushLog(state, c.lifeNo, "system", `⌛ 有限轮回挑战 · 局终：「${goal.name}」的额度 ${goal.lives} 世已经走完，终点未至——这一局就此结束（U-032：额度内须证道，否则该局结束）。主模式的无限轮回不受影响，想再挑战，去轮回页重新开局。`);
  }
}

/** U-028：本世天道修饰器定义（无修饰器 / id 不在表内返回 undefined）。 */
export function tiandaoModifierOf(c: Character) {
  return c.tiandaoModifierId ? tiandaoModifierById(c.tiandaoModifierId) : undefined;
}

/** U-522：飞升后篇章当前章（0 序章未飞升 / 1 初入仙界 / 2 立宗 / 3 入圣地 / 4 复兴功成），由飞升后账派生。 */
export function finaleChapterStageOf(state: GameState): number {
  const a = state.ascension;
  if (!a?.ascended) return 0;
  let stage = 1;
  if (Object.values(a.facilities).some((v) => v >= 1)) stage = 2;
  if (a.sanctuaryEntered) stage = 3;
  if (a.counterattacks >= 1) stage = 4;
  return stage;
}

/** 仙界宗门每月净产（设施 + 弟子产出 − 弟子俸，留下根基按配置加成产出；未飞升为 0）。 */
export function immortalMonthlyYieldOf(state: GameState): { gross: number; upkeep: number; net: number } {
  const a = state.ascension;
  if (!a?.ascended) return { gross: 0, upkeep: 0, net: 0 };
  const A = FINALE.ascension;
  let gross = 0;
  for (const f of A.facilities) gross += (a.facilities[f.id] ?? 0) * f.yieldPerLevel;
  gross += a.disciples * A.discipleYield;
  if (a.foundation > 0) gross = Math.floor(gross * (1 + A.foundationYieldPct / 100));
  const upkeep = a.disciples * A.discipleUpkeep;
  return { gross, upkeep, net: gross - upkeep };
}

/**
 * 第 68 批飞升后月结（挂 advanceMonths，排在疆域月结之
 * 后）：仙界宗门按月净产仙晶（净产可为负、仙晶钳 0）；
 * 入圣地后复兴进度按月积（封顶）。全确定性、不掷骰；
 * 未飞升时逐字不变。
 */
export function settleFinaleMonths(state: GameState, months: number): void {
  const a = state.ascension;
  const c = state.character;
  if (!a?.ascended || months <= 0) return;
  const parts: string[] = [];
  const y = immortalMonthlyYieldOf(state);
  if (y.net !== 0) {
    a.crystals = Math.max(0, a.crystals + y.net * months);
    if (y.net > 0 && c && !c.dead) parts.push(`仙界宗门月产仙晶 +${y.net * months}（设施与弟子产出 ${y.gross}/月、弟子俸 −${y.upkeep}/月）`);
  }
  const S = FINALE.ascension.sanctuary;
  if (a.sanctuaryEntered && a.revivalProgress < S.progressCap) {
    const add = Math.min(S.progressCap - a.revivalProgress, S.shelterPerMonth * months);
    if (add > 0) {
      a.revivalProgress += add;
      if (c && !c.dead) parts.push(`圣地庇护积蓄：复兴进度 +${add}（${a.revivalProgress}/${S.progressCap}）`);
    }
  }
  if (parts.length > 0 && c && !c.dead) {
    pushLog(state, c.lifeNo, "system", `🏯 飞升后月结：${parts.join("；")}（仙晶余 ${a.crystals}）。`);
  }
}

/**
 * 第 68 批降生落定（reincarnate 末尾、双降生口径里只有
 * 轮回降生有上一世可承）：① U-003 营地开局加成（等级
 * 查表、灵石/修为直入新世）；② U-327 资粮包（挑战内
 * 以命换的下一世资源包在此兑现、只兑一次）；③ U-028
 * 天道修饰器（上一世止步境界达门槛时以只读快照种子掷
 * 定本世修饰器，不取 rngSeq）；④ U-209 圣地复兴按世
 * 结算（入圣地后，每走完一世按该世境界添进度）。各账
 * 为空 / 未达门槛时逐字不变。
 */
export function applyFinaleBirth(state: GameState, dead: Character, next: Character): void {
  // ① U-003 营地开局加成
  const campDef = campLevelDef(state.camp?.level ?? 0);
  if (campDef.startStones > 0 || campDef.startCult > 0) {
    next.stones += campDef.startStones;
    next.cultivation += campDef.startCult;
    next.totalCultivation += campDef.startCult;
    pushLog(state, next.lifeNo, "birth", `⛺ 轮回营地：上一世带回的资源扩成的营地（${state.camp.level} 级）早已备好——这一世开局灵石 +${campDef.startStones}、修为 +${campDef.startCult}（U-003：营地管跨世积累，洞府管本世修炼，两者并存）。`);
  }
  // ② U-327 资粮包兑现
  const ch = state.challenge;
  if (ch?.pendingPack) {
    const pack = FINALE.challenge.tradePacks.find((p) => p.id === "supply");
    ch.pendingPack = false;
    if (pack && (pack.nextStones > 0 || pack.nextCult > 0)) {
      next.stones += pack.nextStones;
      next.cultivation += pack.nextCult;
      next.totalCultivation += pack.nextCult;
      pushLog(state, next.lifeNo, "birth", `🎁 以命换来的资粮包：上一世在有限轮回挑战里兵解此身，换下的资粮在此兑现——开局灵石 +${pack.nextStones}、修为 +${pack.nextCult}（U-327：一世换一包，账已结清）。`);
    }
  }
  // ③ U-028 天道修饰器掷定
  if (dead.realmIdx >= FINALE.tiandao.reqRealmIdx) {
    const mods = FINALE.tiandao.modifiers;
    const rng = new SeededRng(makeSeed(SAVE_ID, next.lifeNo, "tiandao-modifier", dead.realmIdx));
    const mod = mods[rng.int(0, mods.length - 1)] ?? mods[0]!;
    next.tiandaoModifierId = mod.id;
    pushLog(state, next.lifeNo, "birth", `🌌 天道规则 · ${mod.name}：上一世你站得够高（止步境界序号 ${dead.realmIdx}），这一世天道亲自加了一条规则——${mod.desc}（U-028：修饰器只加规则变体、不改判定阈值本身，整世有效。）`);
  }
  // ④ U-209 圣地复兴按世结算
  const a = state.ascension;
  if (a?.ascended && a.sanctuaryEntered && a.revivalProgress < FINALE.ascension.sanctuary.progressCap) {
    const S = FINALE.ascension.sanctuary;
    const add = Math.min(S.progressCap - a.revivalProgress, S.perLifeBase + dead.realmIdx * S.perLifePerRealm);
    if (add > 0) {
      a.revivalProgress += add;
      pushLog(state, next.lifeNo, "birth", `🕯️ 圣地复兴 · 按世结算：上一世的修行没有白费——圣地复兴进度 +${add}（${a.revivalProgress}/${S.progressCap}，按世结算：基础 ${S.perLifeBase} + 境界 ${dead.realmIdx}×${S.perLifePerRealm}）。`);
    }
  }
}

// ---------- 第 66 批纵深共用助手（U-456 / U-469 / U-497） ----------

/** U-456：某条副职独立路线的本世实操进度（认既有计数：
 * 副职使用次数 U-482 / 制符累计张数 / 契约兽协助次数）。 */
export function craftRouteUsesFor(state: GameState, c: Character, routeId: string): number {
  const def = craftRouteById(routeId);
  if (!def) return 0;
  if (def.craftKind) return craftUsesFor(c, def.craftKind);
  if (def.id === "fu") return c.talismanMade ?? 0;
  if (def.id === "yu") return state.contractBeast?.assists ?? 0;
  return 0;
}

/** U-456：副职独立路线终点结算——本世主修路线的实操进
 * 度达到终点门槛时一次性发奖记名（以副职成就结算本世）；
 * 未选路线 / 未达标 / 已结算时不动作。由各实操结算点在
 * 计数入账后调用（副职行动、制符、契约兽协助）。 */
export function checkCraftRouteEndpoint(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.craftRouteId || c.craftRouteDone) return;
  const def = craftRouteById(c.craftRouteId);
  if (!def) return;
  const uses = craftRouteUsesFor(state, c, def.id);
  if (uses < def.endpointUses) return;
  c.craftRouteDone = true;
  c.stones += def.rewardStones;
  c.legacyPoints += def.rewardLegacy;
  pushLog(state, c.lifeNo, "goal", `🏆 副职独立成型·${def.endpointName}：这一世你没走正统修仙的老路——${def.name}一道的实操攒到了 ${uses} 次（终点门槛 ${def.endpointUses}），「${def.endpointName}」的名号就此立住。以副职成就结算本世：灵石 +${def.rewardStones}、传承点 +${def.rewardLegacy}（U-456：不走正统路线，也能成一世之名）。`);
}

/** U-456：副职独立路线的收益修正——主修路线对应门类
 * 上升、其余门类不变（代价在修炼侧）；未选路线为 0。 */
export function craftRouteYieldPctOf(c: Character, kind: string): number {
  const def = c.craftRouteId ? craftRouteById(c.craftRouteId) : undefined;
  if (!def || !def.craftKind) return 0;
  return def.craftKind === kind ? DEEP_PATHS.craftRoute.yieldPct : 0;
}

/** U-456：选定独立路线后的修炼速度修正（查表代价）；
 * 未选路线为 0、修炼逐字不变。 */
export function craftRouteCultPctOf(c: Character): number {
  if (!c.craftRouteId) return 0;
  return DEEP_PATHS.craftRoute.cultPenaltyPct;
}

/** U-469：成长路径的通道修正——擅长路线对应通道上升、
 * 其余通道下降（查表）；未选擅长时全为 0、逐字不变。
 * channel 形如 craft:alchemy / trade / loot / cultivate /
 * demon。 */
export function growthPathPctOf(c: Character, channel: string): number {
  const sel = c.growthPathId ? growthPathById(c.growthPathId) : undefined;
  if (!sel) return 0;
  return sel.channel === channel ? DEEP_PATHS.growthPaths.bonusPct : DEEP_PATHS.growthPaths.offPct;
}

/** U-469：某条路径的当前等级（经验查里程碑表派生）。 */
export function growthPathLevelOf(c: Character, routeId: string): number {
  const xp = c.pathXp?.[routeId] ?? 0;
  let lvl = 0;
  for (const need of DEEP_PATHS.growthPaths.levelXp) if (xp >= need) lvl += 1;
  return lvl;
}

/** U-469：给某条路径记经验并结算新达里程碑小奖（各路
 * 并行成长、互不锁死）；无角色/已陨落时不记。 */
export function noteGrowthPathXp(state: GameState, routeId: string, amount: number): void {
  const c = state.character;
  if (!c || c.dead || amount <= 0) return;
  const def = growthPathById(routeId);
  if (!def) return;
  c.pathXp = c.pathXp ?? {};
  c.pathXp[routeId] = (c.pathXp[routeId] ?? 0) + amount;
  const lvl = growthPathLevelOf(c, routeId);
  c.pathMilestones = c.pathMilestones ?? {};
  const claimed = c.pathMilestones[routeId] ?? 0;
  if (lvl > claimed) {
    c.pathMilestones[routeId] = lvl;
    const reward = (lvl - claimed) * DEEP_PATHS.growthPaths.milestoneStonesPerLevel;
    if (reward > 0) c.stones += reward;
    pushLog(state, c.lifeNo, "goal", `🧭 成长路径·${def.name}：这一路走到了第 ${lvl} 里程（经验 ${c.pathXp[routeId]}）——里程碑小奖灵石 +${reward}。六条路并行着长，擅长那条只是长得更快（U-469）。`);
  }
}

/** U-497：升境当刻双轨本境进度归零（双轨只认本境进度，
 * 升了境就重走新境的两条线）；未选轨道时不动作。 */
export function resetDualTrackOnRealmUp(c: Character): void {
  if (!c.trackMode) return;
  c.trackBody = 0;
  c.trackSoul = 0;
}

/** U-497：修炼一次的双轨进度入账（体修全入体魄线、法
 * 修全入神魂线、双修各半）；返回日志注记（未选轨道为
 * 空串、修炼逐字不变）。 */
export function noteDualTrackCultivate(c: Character): string {
  const mode = c.trackMode ?? "";
  if (!mode) return "";
  const T = DEEP_PATHS.dualTrack;
  const gain = T.progressPerCultivate;
  if (mode === "body") c.trackBody = Math.min(T.progressCap, (c.trackBody ?? 0) + gain);
  else if (mode === "soul") c.trackSoul = Math.min(T.progressCap, (c.trackSoul ?? 0) + gain);
  else if (mode === "dual") {
    const half = Math.max(1, Math.floor(gain * T.dualSplitPct / 100));
    c.trackBody = Math.min(T.progressCap, (c.trackBody ?? 0) + half);
    c.trackSoul = Math.min(T.progressCap, (c.trackSoul ?? 0) + half);
  } else return "";
  const b = c.trackBody ?? 0; const s = c.trackSoul ?? 0;
  const bBand = T.bodyBands[Math.min(T.bodyBands.length - 1, Math.floor(b / T.progressCap * T.bodyBands.length))] ?? "";
  const sBand = T.soulBands[Math.min(T.soulBands.length - 1, Math.floor(s / T.progressCap * T.soulBands.length))] ?? "";
  return `（双轨·本境进度：体魄 ${b}/${T.progressCap}「${bBand}」· 神魂 ${s}/${T.progressCap}「${sBand}」——双轨只是本境内的修法侧重，境界仍是九境一套，U-497）`;
}

export function tickNpcSociety(state: GameState): void {
  const c = state.character;
  if (!c || c.dead) return;
  const X = CROSS_LIFE.society;
  const soc = state.npcSociety ?? (state.npcSociety = emptyNpcSociety());
  const wm = worldMonthsOf(state);
  if (soc.lastTickWorldMonth <= 0) { soc.lastTickWorldMonth = wm; return; }
  let ticks = 0;
  while (wm - soc.lastTickWorldMonth >= X.tickMonths && ticks < 4) {
    soc.lastTickWorldMonth += X.tickMonths;
    ticks += 1;
    const anchor = soc.lastTickWorldMonth;
    const rng = new SeededRng(makeSeed(SAVE_ID, 0, `society:${anchor}`, 0));
    const npcs = NPCS;
    if (npcs.length < 2) return;
    const ai = Math.min(npcs.length - 1, Math.floor(rng.next() * npcs.length));
    let bi = Math.min(npcs.length - 1, Math.floor(rng.next() * npcs.length));
    if (bi === ai) bi = (bi + 1) % npcs.length;
    const a = npcs[ai]!, b = npcs[bi]!;
    const existing = soc.links.find((l) => (l.aId === a.id && l.bId === b.id) || (l.aId === b.id && l.bId === a.id));
    const known = (id: string) => c.relations.find((r) => r.npcId === id);
    if (existing) {
      existing.strength = Math.max(0, Math.min(100, existing.strength + X.driftPerTick));
      continue;
    }
    if (soc.links.length >= X.maxLinks) continue;
    const w = X.kindWeights;
    const totalW = w.friend + w.feud + w.love + w.family;
    let roll = rng.next() * totalW;
    let kind = "friend";
    if ((roll -= w.friend) < 0) kind = "friend";
    else if ((roll -= w.feud) < 0) kind = "feud";
    else if ((roll -= w.love) < 0) kind = "love";
    else kind = "family";
    soc.links.push({ aId: a.id, bId: b.id, kind, strength: X.startStrength, sinceWorldMonth: anchor });
    const relA = known(a.id), relB = known(b.id);
    if (relA || relB) {
      const kindText = kind === "friend" ? "结成了交情" : kind === "feud" ? "结下了梁子" : kind === "love" ? "互生了情愫" : "结成了亲家";
      const involvePartner = (relA?.kind === "partner" && kind !== "friend") || (relB?.kind === "partner" && kind !== "friend");
      pushLog(state, c.lifeNo, "social", `🕸️ 世情见闻：${a.name}与${b.name}${kindText}——这世上的恩怨情仇不只围着你转${involvePartner ? "；这一桩牵连到你的道侣，江湖从来牵一发而动全身" : ""}（U-235 世情网：NPC 自主社交推演，关系留存可查、只走快照种子）。`);
    }
  }
}

/**
 * 第 64 批轮回结算钩子（buildReincarnation 在牵绊入账后
 * 调用，与 settleMasterLegacy 同点）：U-223 道侣常驻——
 * 本世道侣牵绊达标者把身份记入跨世常驻账（下一世循牵
 * 绊重逢、情谊按牵绊折算）；U-251 上世遗产——本世亲手
 * 带出的弟子名册与自家门派记入遗产账（只记这一世、下
 * 一世兑现：弟子故人重逢、门派遗留据点）；U-284 家园打
 * 折——家园等级按保留率折损一次（discountedFromLife 记
 * 世号防重复打折）。无达标对象时逐字不变。
 */
export function settleCrossLifeCompanions(state: GameState, dead: Character): void {
  const X = CROSS_LIFE;
  // U-223：道侣常驻。
  for (const rel of dead.relations) {
    if (rel.kind !== "partner") continue;
    const fate = rel.fate ?? 0;
    if (fate < X.partner.fateThreshold) continue;
    const prev = state.eternalPartner;
    state.eternalPartner = {
      npcId: rel.npcId, name: rel.name, fromLife: dead.lifeNo,
      reunitedLife: prev && prev.npcId === rel.npcId ? prev.reunitedLife : 0,
    };
    pushLog(state, dead.lifeNo, "birth", `💍 轮回结算 · 道侣常驻：你与${rel.name}的牵绊（${fate}）已深过轮回的门槛——她的身份记入常驻账，不随这一世散去；下一世循着牵绊自能重逢，情谊按牵绊折算（U-223；本世道侣加成仍按本世关系结算，两本账分开）。`);
  }
  // U-251：上世弟子/势力遗产（只记这一世）。
  const disciples = dead.disciples ?? [];
  if (disciples.length > 0 || dead.ownSect) {
    state.pastCohort = {
      disciples: disciples.map((d) => ({ name: d.name, cult: d.cult })),
      sectName: dead.ownSect?.name ?? "",
      fromLife: dead.lifeNo,
      reunionsUsed: [],
      outpostClaimed: false,
    };
    pushLog(state, dead.lifeNo, "birth", `🏯 轮回结算 · 上世遗产：你这一世带出的 ${disciples.length} 名弟子${dead.ownSect ? `与一手立起的「${dead.ownSect.name}」` : ""}记入跨世遗产账——下一世，弟子会以故人身份来寻你，门派会以遗留据点的模样等你回去（U-251）。`);
  } else {
    state.pastCohort = null;
  }
  // U-284：家园等级打折保留（每世至多折一次）。
  const hy = state.homeYard ?? (state.homeYard = emptyHomeYard());
  if (hy.level > 0 && hy.discountedFromLife !== dead.lifeNo) {
    const before = hy.level;
    hy.level = Math.floor(before * X.home.keepPct / 100);
    hy.discountedFromLife = dead.lifeNo;
    pushLog(state, dead.lifeNo, "birth", `🏠 轮回结算 · 家园留存：家园没有随你这一世散去——等级按保留率 ${X.home.keepPct}% 打折保留（${before} 级 → ${hy.level} 级），下一世在折后的根基上接着建（U-284；折扣为本系统新定，不动既有保留率）。`);
  }
}

/**
 * U-135/U-141 弟子月结算（挂 advanceMonths，全确定性、不掷
 * 骰）：每名弟子按 资质月成长 × 方向修炼倍率 涨修为（cult
 * 带小数累加、派生境界查配置门槛）；方向产出（灵石/贡献）
 * 按 方向月产出 × 资质产出倍率 累加进 yieldCarry、满 1 落
 * 袋（灵石直入角色灵石、贡献入 sectContrib——无宗门身份时
 * 外务产出改折灵石）；寿元按月龄推进、寿尽坐化离册并记日
 * 志。自建门派欠费期间全体停长（只老、不长）。汇总日志每
 * 次推进至多一条（有产出落袋或弟子坐化才记），不刷屏。
 */
export function settleDisciplesMonths(state: GameState, months: number): void {
  const c = state.character;
  if (!c || months <= 0 || !(c.disciples?.length)) return;
  const frozen = !!c.ownSect?.arrears;
  let stonesGain = 0;
  let contribGain = 0;
  const survivors: DiscipleState[] = [];
  for (const d of c.disciples) {
    d.ageMonths += months;
    if (d.ageMonths >= d.lifespanYears * 12) {
      pushLog(state, c.lifeNo, "sect", `🍂 弟子${d.name}寿元已尽，在${discipleDirectionById(d.direction)?.name ?? "苦修"}的岗位上坐化了（享年 ${d.lifespanYears} 岁，修为停在${realmsFor(state.settings)[discipleRealmIdxFor(d.cult)]?.name ?? "炼气"}境）——名册上划去这一名，香火另续。`);
      continue;
    }
    // 第 33 批 U-197：派驻中的弟子——人在世俗县城驻守，
    // 不修炼、不走方向产出，改为按月结派驻产出（灵石，
    // 灵米折石并入；产出与弟子境界挂钩，值年执事另有辈
    // 分份额加成）。寿元照常推进（上方坐化判定先行）。
    if (d.stationed) {
      survivors.push(d);
      d.yieldCarry += stationYieldOf(c, d) * months;
      const whole = Math.floor(d.yieldCarry);
      if (whole > 0) { d.yieldCarry -= whole; stonesGain += whole; }
      continue;
    }
    // 第 37 批 U-232：代工中的弟子——人在丹房/器房，不修炼、
    // 不走方向产出；期满在本月结落定产出：品质分 = 资质分
    // （配置 aptitudeScore）+ 特长对口加成（炼丹对丹道、炼器
    // 对器道）+ d150 只读快照掷分（种子只读世号 + 弟子 id +
    // 到期月份、不取 rngSeq、零挤动）；炼丹产出聚气丹入丹药
    // 囊、炼器按品质档自锻造法宝池取宝（settleArtifactGrant
    // 统一赋予：槽空认主、槽占折灵石）。
    if (d.craftTask) {
      survivors.push(d);
      if (c.totalMonths < d.craftTask.until) continue;
      const task = d.craftTask;
      d.craftTask = null;
      const ccfg = SECT_ESTATE.discipleCraft;
      const seedMix = [...d.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
      const crng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "disciple:craft", task.until * 131 + seedMix));
      const specialtyHit = (task.kind === "alchemy" && d.specialty === "丹道") || (task.kind === "forge" && d.specialty === "器道");
      const score = (ccfg.aptitudeScore[d.aptitudeId] ?? 0) + (specialtyHit ? ccfg.specialtyBonus : 0) + crng.int(1, 150);
      const quality = ccfg.quality.find((q) => score >= q.minScore) ?? ccfg.quality[ccfg.quality.length - 1]!;
      if (task.kind === "alchemy") {
        c.pills.cult += quality.pillCount;
        pushLog(state, c.lifeNo, "sect", `⚗️ 弟子代工 · ${d.name}炼丹期满出炉（品质分 ${score}：资质 ${ccfg.aptitudeScore[d.aptitudeId] ?? 0}${specialtyHit ? ` + 特长对口 ${ccfg.specialtyBonus}` : ""} + 掷分）：成丹「${quality.name}」，聚气丹 +${quality.pillCount} 入丹药囊——代工期间不修炼，产出按弟子能力结算。`);
      } else {
        const tierDef = forgeTierByTier(quality.artifactTier);
        const candidates = tierDef ? forgeCandidatesFor(tierDef) : [];
        const def = candidates.length ? candidates[crng.int(0, candidates.length - 1)] : undefined;
        if (def) {
          const outcome = settleArtifactGrant(state, c, def.id, { stones: ccfg.forgeFallbackStones });
          pushLog(state, c.lifeNo, "sect", `🔨 弟子代工 · ${d.name}炼器期满出炉（品质分 ${score}：资质 ${ccfg.aptitudeScore[d.aptitudeId] ?? 0}${specialtyHit ? ` + 特长对口 ${ccfg.specialtyBonus}` : ""} + 掷分）：成器「${quality.name}」——法宝「${def.name}」${outcome === "fallback" ? `因本命法宝槽已占，折作灵石 +${ccfg.forgeFallbackStones}` : outcome === "sealed" ? "境界门槛未达、先行封存，达境后自动解封" : "认主生效"}。代工期间不修炼，产出按弟子能力结算。`);
        } else {
          c.stones += ccfg.forgeFallbackStones;
          pushLog(state, c.lifeNo, "sect", `🔨 弟子代工 · ${d.name}炼器期满（品质分 ${score}）：这一炉没成器，废料折作灵石 +${ccfg.forgeFallbackStones}。`);
        }
      }
      continue;
    }
    // 第 31 批 U-173/U-177：差遣中的弟子——归期未到时不长
    // 修为、不产出（人不在门内）；归期已到在本月结落定：
    // 办差（U-173）安全返回、按出发时定下的收益落袋；下
    // 秘境（U-177）按配置生还率（弟子境界越高越高、新种
    // 子 key disciple-realm 只在此取号）掷定生死——活着回
    // 来收益落袋，没回来即永久离册（出发前已明示风险）。
    if (d.mission) {
      if (c.totalMonths < d.mission.until) { survivors.push(d); continue; }
      const m = d.mission;
      d.mission = null;
      if (m.kind === "errand") {
        c.stones += m.stones;
        pushLog(state, c.lifeNo, "sect", `🧳 弟子${d.name}外出办差归来：这一趟差事办得妥帖，带回灵石 +${m.stones}——人回门内，修炼与产出自此恢复。`);
        // 第 34 批 U-208：办差归来掷犯戒——走只读快照种子
        // （种子 = 世号 + 累计月份 + 弟子 id，不取 rngSeq、
        // 不挤动任何既有流程的种子序列，与 U-193 同口径）；
        // 犯戒记一笔待审（审判动作 preceptTrial 处置），屡
        // 犯达配置门槛者当场逐出（声望连带受损）。
        const pcfg = SECT_ESTATE.precepts;
        const seedMix = [...d.id].reduce((a, ch) => a + ch.charCodeAt(0), 0);
        const prng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "disciple:precept", c.totalMonths * 131 + seedMix));
        if (prng.chance(pcfg.infractionChancePct / 100)) {
          d.infractions = (d.infractions ?? 0) + 1;
          const precept = pcfg.list[prng.int(0, pcfg.list.length - 1)] ?? pcfg.list[0]!;
          d.lastPreceptId = precept.id;
          if (d.infractions >= pcfg.expelThreshold) {
            if (c.sectEvents) c.sectEvents.sectPrestige = Math.max(0, c.sectEvents.sectPrestige - pcfg.prestigeLossOnExpel);
            pushLog(state, c.lifeNo, "sect", `⚖️ 戒律：${d.name}办差归来又犯了「${precept.name}」（${precept.desc}）——这已是他第 ${d.infractions} 回犯戒，屡教不改。按门规当场逐出师门（宗门声望 −${pcfg.prestigeLossOnExpel}）：戒律立着，门墙才不散。`);
            continue;
          }
          d.pendingTrial = true;
          pushLog(state, c.lifeNo, "sect", `⚖️ 戒律：${d.name}办差归来，被查出犯了「${precept.name}」（${precept.desc}）——这是他第 ${d.infractions} 回犯戒，先记下一笔待审：到宗门页「戒律与审判」里亲自处置（罚灵石 / 罚闭关 / 逐出师门）。`);
        }
        survivors.push(d);
        continue;
      }
      const realmCfg = SECT_ESTATE.missions.realm;
      const dRealmIdx = discipleRealmIdxFor(d.cult);
      const survivePct = Math.min(realmCfg.surviveCapPct, realmCfg.surviveBasePct + realmCfg.survivePerRealmPct * dRealmIdx);
      if (rngForNext(state, "disciple-realm").chance(survivePct / 100)) {
        c.stones += m.stones;
        pushLog(state, c.lifeNo, "sect", `🗺️ 弟子${d.name}自秘境活着回来了（生还率 ${survivePct}%）：衣衫破烂、眼神却亮，带回灵石 +${m.stones}——人回门内，修炼与产出自此恢复。`);
        survivors.push(d);
      } else {
        pushLog(state, c.lifeNo, "sect", `⚰️ 弟子${d.name}下秘境后没能回来（生还率 ${survivePct}%，这一掷没掷过）——名册上划去这一名。秘境折损是出发前就说清的风险，门中为他立了块衣冠碑。`);
      }
      continue;
    }
    survivors.push(d);
    if (frozen) continue;
    // 第 29 批 U-142：带伤弟子休养——不长修为也不产出（伤
    // 愈月份到期自动恢复）；编入小队的弟子随主角出战操练，
    // 占用修炼时间，月成长按配置倍率打折（产出照旧）。
    if (discipleInjured(c, d.id)) continue;
    // 第 34 批 U-208：罚闭关中的弟子——关满配置月数才放
    // 出，期间不长修为也不产出（与带伤同口径跳过）。
    if ((d.secludedUntil ?? 0) > c.totalMonths) continue;
    const apt = discipleAptitudeById(d.aptitudeId);
    const dir = discipleDirectionById(d.direction);
    if (!apt || !dir) continue;
    const inSquad = (c.squad ?? []).includes(d.id);
    // 第 37 批 U-231：聚灵阵——布阵等级按配置放大弟子成长
    // 与方向产出（未布阵等级 0、倍率恒 1、逐字不变）。
    const arrayLvl = c.spiritArrayLevel ?? 0;
    const arrayGrowthMult = 1 + arrayLvl * SECT_ESTATE.spiritArray.growthPctPerLevel / 100;
    const arrayYieldMult = 1 + arrayLvl * SECT_ESTATE.spiritArray.yieldPctPerLevel / 100;
    d.cult += apt.growthPerMonth * dir.cultMult * months * (inSquad ? SECT_ESTATE.squad.growthMult : 1) * arrayGrowthMult;
    if (dir.yieldKind !== "none" && dir.yieldPerMonth > 0) {
      d.yieldCarry += dir.yieldPerMonth * apt.yieldMult * months * arrayYieldMult;
      const whole = Math.floor(d.yieldCarry);
      if (whole > 0) {
        d.yieldCarry -= whole;
        if (dir.yieldKind === "contrib" && c.sectRankId) contribGain += whole;
        else stonesGain += whole;
      }
    }
  }
  // 第 33 批 U-194：瓶颈期——门庭整体境界长期停滞期间，
  // 弟子产出（方向营生与派驻，灵石/贡献两路）按配置打
  // 折；只折产出、不折成长，瓶颈解除后恢复全额。
  const bottleneckActive = !!state.sectStagnation?.active;
  if (bottleneckActive && (stonesGain > 0 || contribGain > 0)) {
    const keepPct = 100 - SECT_ESTATE.bottleneck.yieldPenaltyPct;
    stonesGain = Math.floor(stonesGain * keepPct / 100);
    contribGain = Math.floor(contribGain * keepPct / 100);
  }
  // 第 34 批 U-199：产业成长线——门中产业越厚，弟子营生
  // 上缴的灵石越多：灵石产出按产业等级放大（只放大灵石
  // 一路，贡献不吃产业加成；等级 0 时逐字不变）。
  const industryLvl = c.sectLines?.industry ?? 0;
  if (industryLvl > 0 && stonesGain > 0) {
    stonesGain = Math.floor(stonesGain * (100 + SECT_ESTATE.growthLines.industryYieldPctPerLevel * industryLvl) / 100);
  }
  c.disciples = survivors;
  if (stonesGain > 0) c.stones += stonesGain;
  if (contribGain > 0) c.sectContrib += contribGain;
  if (stonesGain > 0 || contribGain > 0) {
    pushLog(state, c.lifeNo, "sect", `🧑‍🎓 门下弟子这段时间各有进益：${stonesGain > 0 ? `营生上缴灵石 +${stonesGain}` : ""}${stonesGain > 0 && contribGain > 0 ? "、" : ""}${contribGain > 0 ? `外务挣得宗门贡献 +${contribGain}` : ""}（弟子产出按方向与资质月结，修为各自在涨${bottleneckActive ? `；瓶颈期：门庭停滞，产出已按 −${SECT_ESTATE.bottleneck.yieldPenaltyPct}% 结算` : ""}${industryLvl > 0 && stonesGain > 0 ? `；产业线第 ${industryLvl} 级：营生上缴已按 +${SECT_ESTATE.growthLines.industryYieldPctPerLevel * industryLvl}% 计入` : ""}${(c.spiritArrayLevel ?? 0) > 0 ? `；聚灵阵 ${c.spiritArrayLevel} 级：弟子成长与产出已按阵法加成计入` : ""}）。`);
  }
}

/** U-136 宝地竣工结算（挂 advanceMonths）：在建工程到期即落成、等级 +1 并记日志。 */
export function settleTreasureBuild(state: GameState): void {
  const c = state.character;
  if (!c || !c.treasureBuild) return;
  if (c.totalMonths < c.treasureBuild.readyTotalMonths) return;
  const def = treasureSiteById(c.treasureBuild.id);
  const id = c.treasureBuild.id;
  c.treasureBuild = null;
  if (!def) return;
  if (!c.treasures) c.treasures = {};
  c.treasures[id] = Math.min(def.maxLevel, (c.treasures[id] ?? 0) + 1);
  pushLog(state, c.lifeNo, "sect", `🏗️ 宝地竣工：「${def.name}」建成第 ${c.treasures[id]} 级——修炼加成 +${def.cultPctPerLevel * (c.treasures[id] ?? 0)}%（入洞天福地乘区结算，见角色页乘区明细）。`);
}

/**
 * 第 32 批 U-172：仙府与造物设施竣工（挂 advanceMonths，与
 * 宝地竣工同口径）——工期到点落级并记日志。设施效果：仙府
 * 修炼加成入洞天福地乘区（xianfuCultPctOf）、造物设施放大
 * 对应副职成功收益（facilityYieldPctOf）。
 */
export function settleFacilityBuild(state: GameState): void {
  const c = state.character;
  if (!c || !c.facilityBuild) return;
  if (c.totalMonths < c.facilityBuild.readyTotalMonths) return;
  const def = facilityById(c.facilityBuild.id);
  const id = c.facilityBuild.id;
  c.facilityBuild = null;
  if (!def) return;
  if (!c.facilities) c.facilities = {};
  c.facilities[id] = Math.min(def.maxLevel, (c.facilities[id] ?? 0) + 1);
  const lvl = c.facilities[id] ?? 0;
  pushLog(state, c.lifeNo, "sect", def.kind === "cult"
    ? `🏗️ 设施竣工：「${def.name}」建成第 ${lvl} 级——修炼加成 +${def.pctPerLevel * lvl}%（入洞天福地乘区结算，见宗门经营区乘区明细）。`
    : `🏗️ 设施竣工：「${def.name}」建成第 ${lvl} 级——对应副职成功收益 +${def.pctPerLevel * lvl}%（造物设施是加成、不是前置，没建也不耽误干活）。`);
}

/**
 * 第 32 批 U-171：重建宗门的月结香火收入（挂 advanceMonths，
 * 全确定性、不掷骰）——繁荣度每 incomeDivisor 点折 1 灵石/
 * 月，由旧宗残存的香火与佃租供养；未接手或繁荣未起时不结。
 * 逐月静默入账（与弟子营生月缴同口径），繁荣与月入在宗门
 * 经营区常驻明示。
 */
export function settleRuinedSectIncome(state: GameState, months: number): void {
  const c = state.character;
  if (!c || !c.ruinedSect || months <= 0) return;
  const per = Math.floor(c.ruinedSect.prosperity / SECT_ESTATE.rebuild.incomeDivisor);
  if (per <= 0) return;
  c.stones += per * months;
}

/**
 * 第 33 批 U-192：教派争斗消磨宗门声望（挂 advanceMonths，
 * 锚点制、全确定性）——留宗受庇护者卷入封神榜教派争斗：
 * 每满配置 strifeMonths 个月，宗门声望 −strifePrestigeLoss
 * （不低于 0），锚点只前移已结算的整段、余月留待下次；声
 * 望真掉了才记一条日志。出宗避劫/未抉择/已无宗门身份时
 * 锚点直接对齐当前月份（不追溯、不消磨）。
 */
export function settleShelterStrife(state: GameState): void {
  const c = state.character;
  if (!c || !c.sectEvents) return;
  const ev = c.sectEvents;
  if (typeof ev.shelterStrifeAnchor !== "number" || !Number.isFinite(ev.shelterStrifeAnchor)) ev.shelterStrifeAnchor = c.totalMonths;
  if (ev.shelterChoice !== "stay" || !c.sectRankId) { ev.shelterStrifeAnchor = c.totalMonths; return; }
  const cfg = SECT_ESTATE.shelter;
  let drops = 0;
  while (c.totalMonths - ev.shelterStrifeAnchor >= cfg.strifeMonths) {
    ev.shelterStrifeAnchor += cfg.strifeMonths;
    if (ev.sectPrestige > 0) {
      ev.sectPrestige = Math.max(0, ev.sectPrestige - cfg.strifePrestigeLoss);
      drops += cfg.strifePrestigeLoss;
    }
  }
  if (drops > 0) {
    pushLog(state, c.lifeNo, "sect", `⚔️ 教派争斗：封神榜风波又起，截教与阐教的争斗波及山门——你受宗门庇护，也得为宗门卷入其中：宗门声望 −${drops}（现 ${ev.sectPrestige}）。庇护从来不是白拿的。`);
  }
}

/** 第 29 批 U-142：弟子当前是否带伤（伤愈月份未到）。 */
export function discipleInjured(c: Character, discipleId: string): boolean {
  return (c.discipleInjuries?.[discipleId] ?? 0) > c.totalMonths;
}

/**
 * 第 29 批 U-142：六人小队斗法加成——编队弟子（未受伤者）
 * 各按 弟子境界 × perRealmBonus + floor(修为 / cultDivisor)
 * 折算，合计封顶 bonusCap；与主角战力分开计（只进斗法判定
 * 的加成通道、不改 d150 阈值本体）。无编队/全员受伤时为 0，
 * 斗法结算逐字不变。
 */
export function squadCombatBonusOf(c: Character): number {
  const cfg = SECT_ESTATE.squad;
  if (!c.squad?.length || !c.disciples?.length) return 0;
  let bonus = 0;
  for (const id of c.squad) {
    const d = c.disciples.find((x) => x.id === id);
    if (!d || discipleInjured(c, id) || d.mission || d.stationed || discipleSecluded(c, d)) continue;
    bonus += discipleRealmIdxFor(d.cult) * cfg.perRealmBonus + Math.floor(d.cult / cfg.cultDivisor);
  }
  return Math.min(cfg.bonusCap, bonus);
}

/** 第 29 批 U-142：当前可出战（已编队且未受伤）的弟子名单（第 33 批起派驻中的弟子同样不在出战之列，U-197）。 */
export function activeSquadOf(c: Character): DiscipleState[] {
  if (!c.squad?.length || !c.disciples?.length) return [];
  return c.squad
    .map((id) => c.disciples!.find((x) => x.id === id))
    .filter((d): d is DiscipleState => !!d && !discipleInjured(c, d.id) && !d.mission && !d.stationed && !discipleSecluded(c, d));
}

/** 第 29 批 U-144：驻地建筑是否已建成。 */
export function groundBuilt(c: Character, buildingId: string): boolean {
  return (c.grounds?.[buildingId] ?? 0) > 0;
}

/** 第 29 批 U-144：驻地在建竣工结算（挂 advanceMonths）：到期落成并记日志。 */
export function settleGroundsBuild(state: GameState): void {
  const c = state.character;
  if (!c || !c.groundsBuild) return;
  if (c.totalMonths < c.groundsBuild.readyTotalMonths) return;
  const def = groundBuildingById(c.groundsBuild.id);
  const id = c.groundsBuild.id;
  c.groundsBuild = null;
  if (!def) return;
  if (!c.grounds) c.grounds = {};
  c.grounds[id] = 1;
  pushLog(state, c.lifeNo, "sect", `🏠 驻地落成：「${def.name}」建好了——${def.effectText}（驻地在听涛洞府旁，功能即刻生效）。`);
}

/**
 * 第 29 批 U-144：酒馆情报月结（挂 advanceMonths，全确定
 * 性）：酒馆建成后每攒满配置月数得一回情报——往来散修的
 * 消息换成实打实的好处（灵石 + 配置值；在宗门时另得宗门
 * 贡献），攒月结转不浪费。
 */
export function settleTavernIntel(state: GameState, months: number): void {
  const c = state.character;
  if (!c || months <= 0 || !groundBuilt(c, "tavern")) return;
  const cfg = SECT_ESTATE.grounds;
  c.tavernIntel = (c.tavernIntel ?? 0) + months;
  while (c.tavernIntel >= cfg.tavernIntelMonths) {
    c.tavernIntel -= cfg.tavernIntelMonths;
    c.stones += cfg.tavernStones;
    const contrib = c.sectRankId ? cfg.tavernContrib : 0;
    if (contrib) c.sectContrib += contrib;
    pushLog(state, c.lifeNo, "sect", `🍶 酒馆情报：这阵子酒馆里往来散修的消息攒成了实打实的好处——有人按你打听的门路送来酬谢，灵石 +${cfg.tavernStones}${contrib ? `、宗门里也记了你的人情，贡献 +${contrib}` : ""}。`);
  }
}

/**
 * 第 29 批 U-154：强榜月结（挂 advanceMonths，全确定性）：
 * 榜上有名者按名次档每月得灵石（锚点制：自上榜/上次月结
 * 的累计月份起算，整月数 × 档位月俸一次结清，不漏不重）。
 */
export function settleRankBoardMonthly(state: GameState): void {
  const c = state.character;
  if (!c || !c.sectEvents || c.sectEvents.rankPosition <= 0) return;
  const anchor = c.sectEvents.rankSettledTotalMonths || c.totalMonths;
  const months = c.totalMonths - anchor;
  if (months <= 0) { c.sectEvents.rankSettledTotalMonths = c.totalMonths; return; }
  const per = rankMonthlyStonesFor(c.sectEvents.rankPosition);
  c.sectEvents.rankSettledTotalMonths = c.totalMonths;
  if (per <= 0) return;
  const gain = per * months;
  c.stones += gain;
  pushLog(state, c.lifeNo, "sect", `🏆 强榜月结：你位列强榜第 ${c.sectEvents.rankPosition} 位，榜位月俸 ${per} 灵石/月 × ${months} 个月 = +${gain} 灵石已送到。`);
}

/** U-140：自建门派攻伐战力（弟子境界与修为折算，只用于攻伐胜率，不碰主角判定）。 */
export function ownSectPowerOf(c: Character): number {
  let power = 0;
  for (const d of c.disciples ?? []) power += discipleRealmIdxFor(d.cult) * 15 + Math.floor(d.cult / 100);
  return power;
}

/**
 * U-115：渡劫胜、正式升境后生成境界特性三选一待选——自配置
 * 池种子化不放回抽 drawCount 条落 pendingRealmTraits；与仙命
 * 待选同时摆出、各自独立选定（拦截顺序：仙命在先、特性在
 * 后，见 notePendingEventBlock）。旧特性在选定前仍生效，替
 * 换在 chooseRealmTrait 选定当刻发生。
 */
export function presentRealmTraitChoices(state: GameState, targetRealmIdx: number): void {
  const c = state.character;
  if (!c || c.dead) return;
  const pool = ATTRITION.realmTraits.pool;
  if (pool.length < ATTRITION.realmTraits.drawCount) return;
  const drawn = randomSet(rngForNext(state, "realm-trait:draw"), ATTRITION.realmTraits.drawCount, pool);
  c.pendingRealmTraits = { targetRealmIdx, options: drawn.map((t) => t.id) };
  const targetName = realmsFor(state.settings)[targetRealmIdx]?.name ?? "";
  pushLog(state, c.lifeNo, "breakthrough", `🌿 境界特性：踏入${targetName}境的这一程，你的道基凝出了新的纹路——${drawn.map((t) => `「${t.name}」`).join("、")}三道特性，三选其一，选定即随身生效，直到下一次大境界突破时更替。`);
}

// ---------- U-429 奇物改命：派生值 ----------
// 当前已融入奇物的定义（存档只存 id，定义现查配置表；未融
// 入或 id 已不在池中时为 null——各结算挂点据此跳过，行为与
// 未融入时逐字一致）。
export function wonderDefOf(c: Character): WonderItemDef | null {
  if (!c.wonderId) return null;
  return wonderById(c.wonderId) ?? null;
}
/** 奇物体质的修炼收益加成 %（未融入时为 0；全池统一一档，配置表定值）。 */
export function wonderCultivatePct(c: Character): number {
  return wonderDefOf(c) ? WONDERS.cultivateBonusPct : 0;
}

/**
 * U-419：渡劫胜、正式升境后生成仙命三选一待选——从目标境界
 * 档候选池（配置表 pools）里种子化不放回抽 IMMORTAL_FATE_
 * DRAW_COUNT（3）条，落 pendingImmortalFate；恒有 3 个可选
 * （池档容量 4 由配置自检锁死）、无代价、必选。旧仙命在选定
 * 前仍生效，替换在 chooseImmortalFate 选定当刻发生。
 */
export function presentImmortalFateChoices(state: GameState, targetRealmIdx: number): void {
  const c = state.character;
  if (!c || c.dead) return;
  const pool = immortalFatePoolFor(targetRealmIdx);
  if (pool.length < IMMORTAL_FATE_DRAW_COUNT) return;
  const drawn = randomSet(rngForNext(state, "immortal-fate:draw"), IMMORTAL_FATE_DRAW_COUNT, pool);
  c.pendingImmortalFate = { targetRealmIdx, options: drawn.map((f) => f.id) };
  const targetName = realmsFor(state.settings)[targetRealmIdx]?.name ?? "";
  pushLog(state, c.lifeNo, "breakthrough", `✨ 仙命临身：踏入${targetName}境的这一刻，天机垂落三道仙命——${drawn.map((f) => `「${f.name}」`).join("、")}，三选其一，选定即随身生效，直至下次大境界突破时更替。先选定仙命，这趟突破才算真正收尾。`);
}

/**
 * 修复 UI-22（UI 通玩实测）：渡劫化身的面板难度经 rescaleDc 等
 * 概率换算后，实战难度同样可能越过挑战者本场骰面范围的上限
 * （化神档面板 176 → 实战 25，而战力平加 0 构筑骰面 [2~24] 上
 * 限 24——掷满也赢不了；#59 的同款钳制只挂了禁地夺丹链，渡劫
 * 链漏了）。本 modifier 是 #59 的镜像、只在渡劫战这一条链上生
 * 效：走既有 U-569 modifier 链的 beforeRoll 钩子——位置正在
 * 「换算之后、掷骰之前」（rollCheck 内 ctx.dc 入链时即换算后
 * 的实战难度），把生效难度钳至本场骰面范围上限 −1（范围按
 * rollCheck 同口径现算：Q34 斗法公式 [1+战力/5, 20+战力/2]，
 * 战力取 attrOf 含天赋口径，基准修正与 settleTribulationFight
 * 传给 rollCheck 的 extraBonus 逐字一致），保证最高骰面能赢；
 * 钳制结果如实进判定明细（lastRoll.dc 与 detail 的 modifier-
 * Trace「渡劫难度钳制：难度 X → Y」）与日志，不另造呈现。与
 * #59 不同：本链只有这一项上限——渡劫战打的本来就是化身，没
 * 有「同档渡劫化身难度」第二项。全局换算函数、tribulation
 * .json 化身面板数值、Q34 骰子链一概不动；其余斗法调用方不
 * 传此 modifier，逐字不变。
 * 「只在会触发时才留痕」：rollCheck 对链上每个 modifier 都记
 * 一条 before 快照，故换算后难度本就 ≤ 上限的场次若把本 modi-
 * fier 挂进链，会在 modifierTrace 里多出一条零增量条目——本
 * 工厂在这种场次返回 null、调用方传空链，结算与明细与修复前
 * 逐字一致；只有真会钳制的场次才构造并挂链。
 */
export function tribulationDcCapModifier(c: Character, def: TribulationDef): CheckModifier | null {
  const attrValue = attrOf(c, COMBAT_CHECK.attr);
  const range = diceRangeFor("combat", {
    attr: COMBAT_CHECK.attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx,
    sectRankIdx: sectDiceIdxById(c.sectRankId),
    bond: 0, craftLevel: 0,
  });
  // 与 rollCheck 的 combat 口径逐字对齐：基准修正 = 属性 + 承世
  // 玉 + 情境加成（渡劫链的 extraBonus = 仙命 + 宝术，与 settle-
  // TribulationFight 传参一致）；战力被骰面吸收，生效修正 = 基
  // 准修正 − 属性。
  const bonusBaseline = attrValue + effectiveJadeLayers(c) * CHECK_CONFIG.extraPointsPerLevel.jadeLayer + fateCheckBonus(c, "combat") + huntArtCheckBonus(c);
  const bonus = bonusBaseline - attrValue;
  const cap = range.hi - 1;
  const dcScaled = rescaleDc(combatDc(tribulationEnemy(def)), bonusBaseline, bonus, range.lo, range.hi);
  if (dcScaled <= cap) return null;
  return {
    name: "tribulation-dc-cap",
    label: "渡劫难度钳制",
    beforeRoll(ctx) { if (ctx.dc > cap) ctx.dc = cap; },
  };
}

/**
 * U-415 渡劫战结算（tribulation 动作在 battle 段调用）：与雷劫
 * 化身交手，走 Q34 斗法 d20 链——掷骰（rollCheck 的 combat 系
 * 统口径）、难度（combatDc）、败北伤势公式（14 + tier×9 + 败势
 * 折算，封顶同 resolveFight）全与斗法本体一致；但按定稿口径
 * 与 resolveFight 分开：①不另耗月份与行动点（成本已含在突破
 * 动作里，故不走 resolveFight 内的 advanceActionMonths）；②胜
 * 不发斗法缴获（升境本身即奖励，定稿不给额外奖励）；③败北气
 * 血至少余 1、不调 checkDeath——渡劫失败绝不触发死亡/轮回/走
 * 火入魔等任何既有惩罚链，最坏结果是退回本境大圆满 + 战斗
 * 伤。功法施展涨熟练度与斗法本体同口径（gainTechniqueProfi-
 * ciency，斗法即施展）。结算当刻 phase 转 settle 并落 won，
 * 正式升境/退回在 concludeTribulation（劫后结算段）完成。
 */
export function settleTribulationFight(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.tribulation || c.tribulation.phase !== "battle") return;
  const def = tribulationFor(c.tribulation.targetRealmIdx);
  if (!def) { c.tribulation = null; return; }
  const enemy = tribulationEnemy(def);
  const dc = combatDc(enemy);
  // U-419：渡劫战同走斗法链——上一境选定的斗法类仙命情境加成
  // 在此同样生效（新仙命在劫后才选，不影响本劫）。
  // U-430：猎杀宝术的斗法判定加成同链生效（与 resolveFight 同
  // 口径——宝术是随身被动，渡劫战也是斗法）。
  // 修复 UI-22：渡劫链专属难度钳制（见 tribulationDcCapModifier；
  // 不触发的场次工厂返回 null、照旧传空链，结算逐字不变）。
  const capModifier = tribulationDcCapModifier(c, def);
  const roll = rollCheck(state, c, COMBAT_CHECK.attr, dc, fateCheckBonus(c, "combat") + huntArtCheckBonus(c), capModifier ? [capModifier] : [], "normal", { system: "combat" });
  const margin = roll.scaledMargin;
  if (roll.success) {
    c.tribulation.won = true;
    const text = margin >= 40
      ? `摧枯拉朽！你迎着万雷而上，将${enemy.name}生生打散——劫云为之倒卷。`
      : `雷海之中你几度险些被轰落云头，终究站稳了——${enemy.name}的身影在雷光里淡去。`;
    c.lastRoll = { label: `渡劫·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text, detail: roll.detail };
    pushLog(state, c.lifeNo, "fight", `⚡ 渡劫战胜：${enemy.name}（判定明细：${roll.detail.text}，胜势 +${margin}）——雷劫已破，只待劫后结算正式升境。`);
  } else {
    const dmg = 14 + enemy.tier * 9 + Math.min(34, Math.floor(-margin / 2));
    // 渡劫败北不致死：气血扣至多到余 1（雷劫留一线生机，定稿口径）。
    c.hp = Math.max(1, c.hp - dmg);
    c.tribulation.won = false;
    const text = margin <= -40
      ? `完全不是对手——${enemy.name}的雷罚如天倾，你被轰回地面，劫云缓缓散去。`
      : `你撑到了最后一道雷，终究力竭——${enemy.name}收雷而退，这一劫，没渡过去。`;
    c.lastRoll = { label: `渡劫·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text, detail: roll.detail };
    pushLog(state, c.lifeNo, "fight", `⚡ 渡劫战败：${enemy.name}（判定明细：${roll.detail.text}，败势 ${margin}）：气血 −${dmg}（余 ${c.hp}）。雷劫退去，不伤性命——退回本境大圆满，详见劫后结算。`);
  }
  gainTechniqueProficiency(state, "combat");
  c.tribulation.phase = "settle";
}

/**
 * U-415 劫后结算（tribulation 动作在 settle 段调用）：胜——正式
 * 升境（ascendAfterBreakthrough 单一路径）+ U-415 消耗点：破
 * 境丹在此刻才消耗 1 颗（U-414 的「判定成功即消耗」自此改
 * 为「渡劫成功、正式升境时消耗」；门槛在突破掷骰前已保证持
 * 有 ≥1）+ 连环任务「突破」目标推进 + 法宝门槛对齐；判定成
 * 功时清零的连败保底保持清零（突破至此真正完成）。败——退回
 * 本境大圆满：不升境、破境丹不消耗、本次判定已扣的修为全额
 * 退回（定稿：渡劫失败不扣修为）、连败保底按进入渡劫前的快
 * 照恢复（不推进也不清空——保底只由突破判定失败推进）；气
 * 血伤势保留（渡劫战的代价）。两种结局都清除渡劫状态、拦截
 * 随之解除，玩家可重新攒修为冲关（败路修为已退回，可直接再
 * 试突破判定 + 渡劫）。
 */
export function concludeTribulation(state: GameState): void {
  const c = state.character;
  if (!c || c.dead || !c.tribulation || c.tribulation.phase !== "settle") return;
  const trib = c.tribulation;
  const realms = realmsFor(state.settings);
  const targetName = realms[trib.targetRealmIdx]?.name ?? "";
  if (trib.won) {
    const before = realmText(c, state.settings);
    ascendAfterBreakthrough(state, c);
    pushLog(state, c.lifeNo, "breakthrough", `🌩️ 劫后结算：雷劫渡尽，${before} → ${realmText(c, state.settings)}！自此正式踏入${targetName}境。`);
    // 第 25 批 U-116：消耗自最高品质档起（与突破参数组装时按
    // 品质计入修正的那颗同为一颗，预览/实掷/实耗三处同源）。
    const consumedTier = consumeBrkPill(c);
    pushLog(state, c.lifeNo, "breakthrough", `破境丹药力在渡劫中化尽，助你稳住新境——消耗${consumedTier ? `${pillTierById(consumedTier).name}破境丹` : "破境丹"} 1 颗（丹药囊余 ${c.pills.brk} 颗）。`);
    // U-407：大境界突破至此才算完成，推进连环任务的「突破」目标。
    bumpQuests(state, "breakthrough", {});
    // U-618：跨境后封存法宝可能达门槛，统一对齐自动解封。
    syncArtifactGate(state, c);
    // U-419：渡劫成功、晋升落定——进入仙命三选一（突破流程的
    // 收尾段）：从新境界档候选池抽 3 条摆成待选，选定才算收
    // 尾；渡劫失败分支不走这里、不触发仙命。
    presentImmortalFateChoices(state, trib.targetRealmIdx);
    // 第 24 批 U-115：境界特性三选一与仙命同点摆出（各自独立
    // 选定，拦截顺序仙命在先、特性在后）。
    presentRealmTraitChoices(state, trib.targetRealmIdx);
    if (c.realmIdx === realms.length - 1 && c.stageIdx === 3) {
      pushLog(state, c.lifeNo, "breakthrough", "已至此界之巅——再进一步，便是渡劫飞升。（本团当前以此为顶点）");
    }
  } else {
    c.cultivation += trib.spentCultivation;
    c.breakFails = trib.breakFailsBefore;
    pushLog(state, c.lifeNo, "breakthrough", `🌧️ 劫后结算：这一劫没能渡过，你退回${realmText(c, state.settings)}——境界未失、修为未损（本次冲关的修为已全额退回）、破境丹未消耗、连败保底不变。养好伤便可再次冲${targetName}：重新突破判定、再渡雷劫。`);
  }
  // 第 21 批 U-091：渡劫走完一程（无论渡过与否）都是历劫—
  // —劫力按配置入账（入账在清状态之前，角色尚在世）。
  gainTribulationPower(state, MEMORY_ANCHORS.tribulationPower.gains.tribulation, "渡劫一程");
  c.tribulation = null;
}
