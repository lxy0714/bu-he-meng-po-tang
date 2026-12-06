// 轮回修仙跑团 — U-565 内容配置加载层：全部静态内容池放 server/src/content/
// 下的 JSON 配置文件，与代码分离——加内容只加数据行，不改代码。
// 规则照 C-10 与 C-18 的共同规则（内容放数据文件、附 schema 校验）：
// 本模块在加载时用 zod schema 逐池校验 JSON（结构/类型/必填），再做
// 跨池引用完整性自检（id 唯一、事件/敌手引用的地点存在、事件关系引用
// 的 NPC 存在、法宝修正表键 ⊆ 法宝池）；任一处非法立刻抛错，不静默
// 兜底，错误经动作层 withErrorLogging 记入服务端报错记录。
// 红线：本项只迁移内容位置——数值与文案与迁移前逐字一致（金快照逐项
// 深比对验证）；Q1–Q18、判定公式、存档结构未动。「任务/成就」在本游戏
// 里没有独立内容池：任务即事件池 + 宗门差事检定（checks.ts SKILL_CHECKS
// 声明），无独立成就系统，故无对应配置文件——不是漏迁。
// 检定配置（技能加分/难度公式/命格修正数值口径）仍在 checks.ts 的
// U-563 配置表一处维护；命格条目本身（名号/说明/修正）已迁入
// content/destinies.json，checks.ts 从本模块取数后照旧结算。

import { z } from "zod";
import realmsJson from "./content/realms.json" with { type: "json" };
import rootsJson from "./content/roots.json" with { type: "json" };
import namesJson from "./content/names.json" with { type: "json" };
import originsJson from "./content/origins.json" with { type: "json" };
import talentsJson from "./content/talents.json" with { type: "json" };
import artifactsJson from "./content/artifacts.json" with { type: "json" };
import techniquesJson from "./content/techniques.json" with { type: "json" };
import treasuresJson from "./content/treasures.json" with { type: "json" };
import locationsJson from "./content/locations.json" with { type: "json" };
import sectRanksJson from "./content/sect-ranks.json" with { type: "json" };
import enemiesJson from "./content/enemies.json" with { type: "json" };
import mainlineJson from "./content/mainline.json" with { type: "json" };
import shopJson from "./content/shop.json" with { type: "json" };
import npcsJson from "./content/npcs.json" with { type: "json" };
import destiniesJson from "./content/destinies.json" with { type: "json" };
import reincarnationPointsJson from "./content/reincarnation-points.json" with { type: "json" };
import dailyEventsJson from "./content/daily-events.json" with { type: "json" };
import commissionsJson from "./content/commissions.json" with { type: "json" };
import questsJson from "./content/quests.json" with { type: "json" };
import roundGoalsJson from "./content/round-goals.json" with { type: "json" };
import timedEventsJson from "./content/timed-events.json" with { type: "json" };
import dailyCommissionsJson from "./content/daily-commissions.json" with { type: "json" };
import signInsJson from "./content/sign-ins.json" with { type: "json" };
import sealedEggsJson from "./content/sealed-eggs.json" with { type: "json" };
import eventPacksJson from "./content/event-packs.json" with { type: "json" };
import eventReleasesJson from "./content/event-releases.json" with { type: "json" };
import locationDropsJson from "./content/location-drops.json" with { type: "json" };
import exploreTuningJson from "./content/explore-tuning.json" with { type: "json" };
import exploreDepthJson from "./content/explore-depth.json" with { type: "json" };
import perilZonesJson from "./content/peril-zones.json" with { type: "json" };
import exploreFrontierJson from "./content/explore-frontier.json" with { type: "json" };
import craftGuildJson from "./content/craft-guild.json" with { type: "json" };
import craftPathsJson from "./content/craft-paths.json" with { type: "json" };
import craftDepthJson from "./content/craft-depth.json" with { type: "json" };
import storyArcJson from "./content/story-arc.json" with { type: "json" };
import storyArc2Json from "./content/story-arc2.json" with { type: "json" };
import storyArc3Json from "./content/story-arc3.json" with { type: "json" };
import sectTurncoatJson from "./content/sect-turncoat.json" with { type: "json" };
import bloodlineJson from "./content/bloodline.json" with { type: "json" };
import deviationJson from "./content/deviation.json" with { type: "json" };
import combatAttrsJson from "./content/combat-attrs.json" with { type: "json" };
import gambleNodesJson from "./content/gamble-nodes.json" with { type: "json" };
import cacheSitesJson from "./content/cache-sites.json" with { type: "json" };
import selfBuriedJson from "./content/self-buried.json" with { type: "json" };
import daoyunBeadJson from "./content/daoyun-bead.json" with { type: "json" };
import timeCostsJson from "./content/time-costs.json" with { type: "json" };
import craftSkillsJson from "./content/craft-skills.json" with { type: "json" };
import craftLinksJson from "./content/craft-links.json" with { type: "json" };
import techniqueMasteryJson from "./content/technique-mastery.json" with { type: "json" };
import forgeJson from "./content/forge.json" with { type: "json" };
import rootTiersJson from "./content/root-tiers.json" with { type: "json" };
import forgeUnlocksJson from "./content/forge-unlocks.json" with { type: "json" };
import herbGardenJson from "./content/herb-garden.json" with { type: "json" };
import craftPostsJson from "./content/craft-posts.json" with { type: "json" };
import mortalJobsJson from "./content/mortal-jobs.json" with { type: "json" };
import officialDutiesJson from "./content/official-duties.json" with { type: "json" };
import taskHallJson from "./content/task-hall.json" with { type: "json" };
import gatherCraftJson from "./content/gather-craft.json" with { type: "json" };
import artifactSourcesJson from "./content/artifact-sources.json" with { type: "json" };
import secretRealmsJson from "./content/secret-realms.json" with { type: "json" };
import relicSitesJson from "./content/relic-sites.json" with { type: "json" };
import caveEncountersJson from "./content/cave-encounters.json" with { type: "json" };
import heritageContestJson from "./content/heritage-contest.json" with { type: "json" };
import wondersJson from "./content/wonders.json" with { type: "json" };
import spiritTreasuresJson from "./content/spirit-treasures.json" with { type: "json" };
import huntBeastsJson from "./content/hunt-beasts.json" with { type: "json" };
import bluffEncountersJson from "./content/bluff-encounters.json" with { type: "json" };
import beastTideJson from "./content/beast-tide.json" with { type: "json" };
import eraEventsJson from "./content/era-events.json" with { type: "json" };
import calamityChainJson from "./content/calamity-chain.json" with { type: "json" };
import calamityDodgeJson from "./content/calamity-dodge.json" with { type: "json" };
import sweepJson from "./content/sweep.json" with { type: "json" };
import yieldDecayJson from "./content/yield-decay.json" with { type: "json" };
import rebirthTraitsJson from "./content/rebirth-traits.json" with { type: "json" };
import heirloomsJson from "./content/heirlooms.json" with { type: "json" };
import regionTicketsJson from "./content/region-tickets.json" with { type: "json" };
import nodeCacheJson from "./content/node-cache.json" with { type: "json" };
import codexMasteryJson from "./content/codex-mastery.json" with { type: "json" };
import talentLegacyJson from "./content/talent-legacy.json" with { type: "json" };
import causalitySettleJson from "./content/causality-settle.json" with { type: "json" };
import meritJson from "./content/merit.json" with { type: "json" };
import birthPacksJson from "./content/birth-packs.json" with { type: "json" };
import reincarnationExtrasJson from "./content/reincarnation-extras.json" with { type: "json" };
import rebirthPathsJson from "./content/rebirth-paths.json" with { type: "json" };
import legacyPathsJson from "./content/legacy-paths.json" with { type: "json" };
import revivalPathsJson from "./content/revival-paths.json" with { type: "json" };
import memoryAnchorsJson from "./content/memory-anchors.json" with { type: "json" };
import memoryRemnantsJson from "./content/memory-remnants.json" with { type: "json" };
import memorySealsJson from "./content/memory-seals.json" with { type: "json" };
import attritionJson from "./content/attrition.json" with { type: "json" };
import legendsJson from "./content/legends.json" with { type: "json" };
import corpseRebirthJson from "./content/corpse-rebirth.json" with { type: "json" };
import retrocognitionJson from "./content/retrocognition.json" with { type: "json" };
import mindsetsJson from "./content/mindsets.json" with { type: "json" };
import lifeSummaryJson from "./content/life-summary.json" with { type: "json" };
import rebirthBodiesJson from "./content/rebirth-bodies.json" with { type: "json" };
import rookieGuaranteeJson from "./content/rookie-guarantee.json" with { type: "json" };
import memoryGuideJson from "./content/memory-guide.json" with { type: "json" };
import legacyRedeemJson from "./content/legacy-redeem.json" with { type: "json" };
import lifeRegretsJson from "./content/life-regrets.json" with { type: "json" };
import strongholdsJson from "./content/strongholds.json" with { type: "json" };
import formsJson from "./content/forms.json" with { type: "json" };
import realmUnlocksJson from "./content/realm-unlocks.json" with { type: "json" };
import immortalFatesJson from "./content/immortal-fates.json" with { type: "json" };
import randomExploreJson from "./content/random-explore.json" with { type: "json" };
import annualEventsJson from "./content/annual-events.json" with { type: "json" };
import gridExploreJson from "./content/grid-explore.json" with { type: "json" };
import breakthroughBossJson from "./content/breakthrough-boss.json" with { type: "json" };
import tribulationJson from "./content/tribulation.json" with { type: "json" };
import resonanceJson from "./content/resonance.json" with { type: "json" };
import actionPointsJson from "./content/action-points.json" with { type: "json" };
import enemyIntelJson from "./content/enemy-intel.json" with { type: "json" };
import sectArchiveJson from "./content/sect-archive.json" with { type: "json" };
import sectSchoolsJson from "./content/sect-schools.json" with { type: "json" };
import birthSectsJson from "./content/birth-sects.json" with { type: "json" };
import sectAdmissionJson from "./content/sect-admission.json" with { type: "json" };
import sectGossipJson from "./content/sect-gossip.json" with { type: "json" };
import sectShelterJson from "./content/sect-shelter.json" with { type: "json" };
import sectEstateJson from "./content/sect-estate.json" with { type: "json" };
import affectionJson from "./content/affection.json" with { type: "json" };
import socialLifeJson from "./content/social-life.json" with { type: "json" };
import socialRoutesJson from "./content/social-routes.json" with { type: "json" };
import socialBondsJson from "./content/social-bonds.json" with { type: "json" };
import socialLegacyJson from "./content/social-legacy.json" with { type: "json" };
import socialDynamicsJson from "./content/social-dynamics.json" with { type: "json" };
import socialCircleJson from "./content/social-circle.json" with { type: "json" };
import economyAssetsJson from "./content/economy-assets.json" with { type: "json" };
import caveRealmJson from "./content/cave-realm.json" with { type: "json" };
import tradeBankJson from "./content/trade-bank.json" with { type: "json" };
import marketHallJson from "./content/market-hall.json" with { type: "json" };
import subCurrenciesJson from "./content/sub-currencies.json" with { type: "json" };
import sectWorldJson from "./content/sect-world.json" with { type: "json" };
import sectExpansionJson from "./content/sect-expansion.json" with { type: "json" };
import crossLifeJson from "./content/cross-life.json" with { type: "json" };
import expeditionJson from "./content/expedition.json" with { type: "json" };
import deepPathsJson from "./content/deep-paths.json" with { type: "json" };
import turnCombatJson from "./content/turn-combat.json" with { type: "json" };
import finaleJson from "./content/finale.json" with { type: "json" };
import combatBuildJson from "./content/combat-build.json" with { type: "json" };
// U-376：事件池不在本文件加载——事件类型/schema/稀有度分档/分桶归属
// 与五分文件合并都在 events-base.ts（事件组织法的基础文件），本文件
// 只转发其导出，保持既有 import 路径不变；跨池引用自检仍在下方跑。
import { EVENTS, EVENT_RARITY, eventRarityTier, type Effect, type EventDef, type EventOptionDef, type RelSpec } from "./events-base";
export { EVENTS, EVENT_LOOP, EVENT_RARITY, eventCostBlockReason, eventRarityTier, formatEffectGains, formatEventCost, loopDcFor, loopMultiplier, scaleEffectForLoop } from "./events-base";
export type { Effect, EventDef, EventHookCall, EventOptionDef, RelSpec } from "./events-base";

// ---------- 内容条目类型（与迁移前 data.ts / events.ts / checks.ts 的
// 接口逐字相同，调用方无需改动） ----------

export interface RealmDef { name: string; lifespan: number; hp: number; mp: number }
export interface RootDef { id: string; name: string; desc: string; might: number; sense: number; fortune: number; body: number }
export interface TalentDef { id: string; name: string; tier: "gold" | "purple" | "blue"; desc: string }
// U-618：minRealm 是本命法宝的境界使用门槛（境界序号，口径与地点
// minRealm 一致）——按功能强度逐件定（弱功能低境界、强功能高境界，
// 分档见 DATA-PLAN 的 U-618 记录）。未达门槛不可认主生效（封存），
// 轮回结算挑选亦按此门槛过滤；缺失或非法境界在加载自检即拦。
// U-617：本命法宝功能效果声明（配置表口径）——除四维修正（bonus，
// 与 checks.ts 的 ARTIFACT_BONUSES 同口径、由 artifactBonusFor 合并
// 结算）外，各系统向的功能效果逐项声明在此，结算点只读本表：
// cultPct 修炼收益% / cavePct 洞府内修炼收益% / healPct 休整回血
// 额外百分点（占气血上限）/ breakDcDown 突破难度直减 /
// backfireShieldChance 突破走火入魔时护持概率（0–1，挡下则按普通
// 失败结算）/ karmaShield 负业力不拖累突破（0/1）/ dmgReducePct
// 受伤减免% / escapeChance 斗法败北致死时遁逃概率（0–1）/
// critChance 斗法获胜暴击概率（0–1，缴获与修为 ×1.5）/
// memoryPct 轮回记忆保留率 +%（百分点，仍受各口径上限约束）/
// eventRewardPct 探索际遇成功收益（灵石/修为）% / eggChanceAdd
// 封印之蛋现身概率 +%（百分点）/ craftPct 副职成功收益%（craftKind
// 限定时只对该副职，缺省四项通吃）/ socialPct 社交情谊增减幅度% /
// sectPct 宗门差事贡献% / sellPct 寄卖收益% / shopDiscountPct
// 坊市买丹折扣% / pillPct 服丹效果% / legacyBonus 轮回结算传承点
// +N / pointsBonus 轮回结算轮回点 +N。现有 6 件无法宝 fx（效果仍
// 只走 ARTIFACT_BONUSES，数值逐字不变）；每件法宝必须至少有一处
// 效果（四维修正或 fx 任一字段），空效果在加载自检即拦。
export interface ArtifactFx {
  bonus?: { might?: number; sense?: number; fortune?: number; body?: number };
  cultPct?: number; cavePct?: number; healPct?: number;
  breakDcDown?: number; backfireShieldChance?: number; karmaShield?: number;
  dmgReducePct?: number; escapeChance?: number; critChance?: number;
  memoryPct?: number; eventRewardPct?: number; eggChanceAdd?: number;
  craftPct?: number; craftKind?: "alchemy" | "forge" | "farm" | "fish";
  socialPct?: number; sectPct?: number;
  sellPct?: number; shopDiscountPct?: number; pillPct?: number;
  legacyBonus?: number; pointsBonus?: number;
}
export interface ArtifactDef { id: string; name: string; desc: string; legacyCost: number; minRealm: number; fx?: ArtifactFx }
// U-626 功法品阶（2026-11-18 用户定夺）：五阶凡/黄/玄/地/天，
// 由低到高；现有 10 门按加成映射——黄 = +15% 五门、玄 = +20% 三
// 门、地 = +25% 两门，凡/天阶暂无功法（页面分组只显示有功法的品
// 阶）。layers 为该功法的总层数（逐门可不同，本项按品阶参考值
// 给：黄 6 / 玄 8 / 地 10）；null = 无限层（字段与校验已预留，本
// 项不新增无限层功法；一切除以总层数/总点数的计算对 null 有防
// 护，见 techTotalPoints / techLayerBreakdown）。
export type TechGrade = "凡" | "黄" | "玄" | "地" | "天";
export const TECH_GRADES: readonly TechGrade[] = ["凡", "黄", "玄", "地", "天"];
export function techGradeRank(grade: string): number {
  const i = (TECH_GRADES as readonly string[]).indexOf(grade);
  return i >= 0 ? i : 0;
}
// U-627 功法类型（2026-11-18 用户定夺）：法修 = 引气类（现有
// 10 门），体修 = 炼体类（本项新增《凡骨锻体篇》起）。类型只对
// 无灵根角色构成硬分流：无灵根天生感应不到灵气，只能学体修类
// 功法；其余角色两类皆可学、不受限。功法页/图鉴以小字标识呈现。
export type TechKind = "法修" | "体修";
export interface TechDef { id: string; name: string; desc: string; kind: TechKind; bonusPct: number; legacyCost: number; grade: TechGrade; layers: number | null; element: "金" | "木" | "水" | "火" | "土" | "雷" | "冰" | "无" }
// U-627 无灵根：灵根池第十一种（roots.json 的 noroot）与无灵根
// 开局自带的起步功法 id——两处各只在一处维护，创建/轮回降生与
// 各学习入口的拦截都读这里。
export const NO_ROOT_ID = "noroot";
export const NO_ROOT_STARTER_TECH_ID = "tech_fangu";
export interface TreasureDef { id: string; name: string; desc: string; legacyCost: number; effect: { stones?: number; cult?: number } }
export interface LocationDef { id: string; name: string; desc: string; minRealm: number; group: string }
export interface SectRankDef { id: string; name: string; contribNeed: number; realmNeed: number; stipend: number; cultivateBonus: number; diceTier: number; stipendBonusPct: number; teachDiscountPct: number; privileges: string[] }
export interface EnemyDef { id: string; name: string; desc: string; tier: number; might: number; locations: string[] }
export interface MainlineChapter { need: number; title: string; text: string }
export interface ShopItemDef { name: string; base: number; desc: string }
export interface ShopDef { heal: ShopItemDef; cult: ShopItemDef; brk: ShopItemDef }
export type RelKind = "partner" | "master" | "disciple" | "friend" | "enemy";
// Q34：realm 为 NPC 境界序号（0 炼气 … 8 渡劫），供社交/决斗难度
// 按双方境界差计算（checks.ts 的 SOCIAL_REALM_DIFF / DUEL_CHECK）。
// 第 35 批 U-211：personality 为性格 id（social-life.json 的
// traits 表）、specialty 为其所长副职 id（U-214 请教提升的技
// 艺，craft-skills.json 的键）、lifespanYears 为 NPC 寿数
// （U-220 自然死亡按此结算）。
export interface NpcDef { id: string; name: string; title: string; desc: string; kind: RelKind; realm: number; personality: string; specialty: string; lifespanYears: number }
export interface DestinyDef {
  id: string; name: string; desc: string;
  might?: number; sense?: number; fortune?: number; body?: number;
  lifespanPct?: number; cultPct?: number; stones?: number; karma?: number;
  passives: string[];
}
// 事件条目类型（Effect / RelSpec / EventOptionDef / EventDef）与稀有度
// 分档（EVENT_RARITY / eventRarityTier）自 U-376 起在 events-base.ts
// 一处维护，本文件顶部已转发导出，接口逐字不变。
// U-002 轮回点数值配置表：结算发放档位（按本世评级）与开局分配价格，
// 全部数值只在本表一处维护（content/reincarnation-points.json）。
// U-021：同表新增 boons——「强化下一世再战天道」的开局强化项，与
// U-002 的花费项（初始属性四维 / 重置天赋灵根候选）不重叠：强化的是
// 气血/法力上限、寿元与开局灵石，降生时一次性生效。
// U-322：同表新增 shardTiers——「完成每世主线」的又一产点口径：轮回
// 结算时按本世新收集的记忆碎片数（主线「前世之谜」）分档发放，与
// grantByGrade 同入一个轮回点池。min = 本世新集碎片数门槛（达到即按
// 该档发放，取满足的最高档），points = 该档发放点数。碎片跨世累计
// 上限 9 枚，故本口径全程总供给有界（≤9 点），不会冲击既有价格。
export interface BirthBoonEffect { hp?: number; mp?: number; stones?: number; lifespanPct?: number }
export interface BirthBoonDef {
  id: string; name: string; desc: string; cost: number; effect: BirthBoonEffect;
}
// U-384 经营日常随机事件配置表：经营/休整日常动作（修炼/休整/副职/
// 宗门差事）结算后触发随机危机/惊喜事件的概率（百分比），只在本表
// 一处维护（content/daily-events.json）。触发的事件从现有事件池按
// 既有牌堆口径抽取、走既有 chooseOption 结算，本表只管概率本身。
export interface DailyEventsDef {
  chancePct: number;
}

// U-388 委托板数值/内容配置表：街边告示板式接取支线——委托池、板上
// 同时张贴数（boardSize）与同时可接数（maxActive）只在本表一处维护
// （content/commissions.json）。委托全部从现有内容取材：委托人是现
// 有 NPC、目标地点是现有地点、目标是既有系统的行为计数（explore =
// 在目标地点结算一桩牌堆事件、fight = 在目标地点斗法获胜、craft =
// 在目标地点做一回副职、sectChore = 办一回宗门差事），奖励走既有
// Effect 字段、结缘走既有 RelSpec——不新编数值体系。接取无时限、
// 不接无惩罚（U-389 限时/U-390 日常委托池是另两项，本表不涉及）。
export type CommissionObjectiveKind = "explore" | "fight" | "craft" | "sectChore";
export interface CommissionDef {
  id: string; title: string; issuerNpc: string;
  boardLocationId: string; locationId: string;
  objective: { kind: CommissionObjectiveKind; need: number };
  brief: string; story: string;
  reward: Effect; relOk?: RelSpec;
}
export interface CommissionsDef {
  boardSize: number;
  maxActive: number;
  commissions: CommissionDef[];
}

// U-407 多阶段任务模型（通用任务引擎）：任务 = 多阶段 + 可分支 +
// 多任务并行追踪，定义放本表（content/quests.json），进度（当前阶
// 段 / 阶段内计数 / 分支选择 / 状态）放存档（state.ts 的 QuestState，
// 本世制）。引擎只认目标类型 + 参数，不为每个任务手写逻辑：目标类
// 型全部取自现有动作可观测的钩子（explore 在指定地点结算际遇 /
// arrive 旅行抵达指定地点 / fight 在指定地点斗法获胜 / cultivate
// 修炼 / craft 在指定地点做副职 / visit 拜访指定 NPC / breakthrough
// 突破成功 / sectChore 在指定地点办宗门差事），推进在 state.ts 的
// bumpQuests 一处，挂在各动作既有结算尾巴上与 bumpCommissions /
// bumpTimedEvents 并行。阶段完成按 next 推进；带 branch 的阶段完成
// 后停在分支点，玩家二选一（选项决定下一阶段走向，karma 与即时奖
// 励在选择时落账）；无 next 又无 branch 的阶段是终点阶段，其完成
// 即全链走完，回张贴处 claim 结算 finalReward 与 story（storyBy-
// Branch 可按分支选择换结局文案）。单阶段任务（stages 只一条、无
// next）同一模型即可表达，U-406 等后续项复用本引擎、不另写一套。
// 奖励只用现有资源类型（QuestReward：灵石/修为/业力走既有 apply-
// Effects、传承点 legacy 与丹药 pills 在 grantQuestReward 里落既有
// 字段），量级与委托同档。U-388 委托板 / U-389 限时帖 / U-390 日
// 常委托不迁移到本引擎，行为与代码路径一字未动。
export type QuestObjectiveKind = "explore" | "arrive" | "fight" | "cultivate" | "craft" | "visit" | "breakthrough" | "sectChore";
export interface QuestObjectiveDef { kind: QuestObjectiveKind; need: number; locationId?: string; npcId?: string }
export interface QuestReward { stones?: number; cult?: number; karma?: number; legacy?: number; pills?: { heal?: number; cult?: number; brk?: number } }
export interface QuestBranchOptionDef { id: string; label: string; desc: string; karma?: number; reward?: QuestReward; next: string }
export interface QuestStageDef {
  id: string; title: string; text: string;
  objective: QuestObjectiveDef;
  reward?: QuestReward;
  branch?: { prompt: string; options: QuestBranchOptionDef[] };
  next?: string;
}
export interface QuestDef {
  id: string; title: string; brief: string; issuerNpc: string; boardLocationId: string;
  stages: QuestStageDef[];
  finalReward: QuestReward; story: string; storyByBranch?: Record<string, string>;
}
export interface QuestsDef { maxActive: number; quests: QuestDef[] }

// U-408 单轮目标制：玩家每轮从随机给出的 candidateCount 个候选里
// 选 1 个「本轮目标」，目标只做行为引导——不锁、不拦任何动作，未
// 完成无惩罚，可随时放弃重选（候选重新随机）；完成瞬间发一份小
// 额额外奖励（量级与 U-407 阶段奖同档或更低）并可再选新目标。目
// 标类型全部取自现有动作可观测的钩子，与 U-407 任务引擎同口径：
// explore 结算际遇 / arrive 旅行抵达 / fight 斗法获胜 / cultivate
// 修炼（四者经 bumpQuests 的同一批调用点并行推进，见 state.ts 的
// bumpRoundGoal），外加 hidden 触发隐藏发现（maybeHiddenDiscovery）/
// ore 探索拾矿（maybeDropOre）/ page 学到残页功法（maybeDrop-
// TechniquePage 等残页学会点）/ stonesGain 累计获得灵石（apply-
// Effects 的灵石正增量）。进度放存档（state.ts 的 RoundGoalState，
// 本世制、轮回清空）；定义放本表（content/round-goals.json）。
export type RoundGoalKind = "explore" | "arrive" | "fight" | "cultivate" | "hidden" | "ore" | "page" | "stonesGain";
export interface RoundGoalDef {
  id: string; title: string; text: string;
  objective: { kind: RoundGoalKind; need: number };
  reward: QuestReward;
}
export interface RoundGoalsDef { candidateCount: number; goals: RoundGoalDef[] }

// U-389 限时事件数值/内容配置表（来源 B-65《修真聊天群》，拆自 v1
// U-47 的限时部分）：群友发布的限时帖——秘境探索 / 求丹 / 斗法约战
// 等，带倒计时：帖子在板上只挂 postDays 天，无人接取即过期沉底；
// 接取后须在 limitDays 天内办妥目标，超时即失败（U-610/Q37：倒计
// 时改按天/月计——时钟走 U-608 累计月份，天数按月内折算：1 个月
// = daysPerMonth 天，本表一处定；时限数值按各帖目标的动作耗时核
// 算，如约战 90 天 = 3 个月、求丹 540 天）。接 / 不接 / 成 / 败四
// 段都结算「声望」，
// 声望只复用既有字段：bond = 发布人在既有关系表（relations）里的
// 情谊/仇怨增减、sect = 既有宗门贡献字段（sectContrib）增减——不
// 新设货币、不新设声望字段。帖子内容全部取材现有 NPC/地点/系统，
// 目标与委托板共用同一套行为计数口径（CommissionObjectiveKind），
// 奖励走既有 Effect。与 U-388 委托板（无时限、不接无惩罚、回板结
// 算）分开：本表独立、状态独立、结算独立；U-390 日常委托池未碰。
export interface TimedRepDelta { bond?: number; sect?: number }
export interface TimedRepStages { accept: TimedRepDelta; ignore: TimedRepDelta; success: TimedRepDelta; fail: TimedRepDelta }
export interface TimedEventDef {
  id: string; title: string; issuerNpc: string;
  boardLocationId: string; locationId: string;
  objective: { kind: CommissionObjectiveKind; need: number };
  limitDays: number; postDays: number;
  brief: string; story: string;
  reward: Effect; rep: TimedRepStages;
}
export interface TimedEventsDef {
  boardSize: number;
  maxActive: number;
  daysPerMonth: number;
  postings: TimedEventDef[];
}

// U-390 日常委托事件池数值/内容配置表（来源 B-66《我的微信连三
// 界》，拆自 v1 U-47 的日常池部分）：天庭朋友圈 / 地府委托做成日常
// 探索事件池——按批刷新（U-390 时按角色年龄、年龄每进一岁刷新一
// 批；U-611 起改按 U-608 细时钟的累计月份：每过 refreshInterval-
// Months 个月刷新一批、一次行动最多刷新一批），每批 batchSize
// 条；不设接取动作、不接取声望：进入委托地点即触发本批委托（把委
// 托引用的现有事件按既有牌堆同口径摆成待决事件），办妥（任一选项
// 掷骰成功）当场发额外奖励——天庭朋友圈（source=heaven）给稀有材
// 料（灵石/修为等既有资源）、地府委托（source=underworld）给前世
// 线索（reward.shard 走既有记忆碎片字段，汇入 Q16 前世之谜）；未
// 完成不惩罚，刷新时整批换新。与 U-388 委托板（接取式、无时限、
// 回板结算）与 U-389 限时事件（有时限、声望结算）分开：本表独立、
// 状态独立、无接取动作。内容全部取材现有内容：eventId 必须是现有
// 事件且该事件在 locationId 出没，奖励走既有 Effect 字段——不新
// 增事件/NPC/法宝/地点，不新编数值体系、不新设货币。
export type DailySource = "heaven" | "underworld";
export interface DailyCommissionDef {
  id: string; source: DailySource; title: string; issuer: string;
  locationId: string; eventId: string;
  brief: string; reward: Effect;
}
export interface DailyCommissionsDef {
  batchSize: number;
  // U-611：刷新间隔（月，走 U-608 累计月份口径）——累计月份自本批
  // 刷新起推进满此数即刷新下一批；必须为正整数（加载自检）。
  refreshIntervalMonths: number;
  commissions: DailyCommissionDef[];
}

// U-391 地点签到数值/内容配置表（来源 B-42《修仙：神级签到系统》，
// 拆自 v1 U-45 的签到部分）：到达指定地点（坊市 / 宗门山门 / 秘境）
// 触发签到式事件一次，即到即得——无需接取、无时限、无掷骰判定，
// 奖励三选一式：每个签到点在配置里定死一类奖励（功法 / 法宝 / 灵
// 石其一），内容全部取材现有内容池（techniqueId 必须是现有功法、
// artifactId 必须是现有法宝、灵石走既有 Effect 字段），不新增事
// 件/NPC/法宝/地点、不新编数值体系、不新设货币。功法/法宝奖励带
// fallback（既有 Effect）：签到时若功法槽已有功法（已在修习别的
// 功法）或本命法宝槽已有法宝（第二件法宝无处安放），按配置折作
// fallback 结算——签到仍是一次性、奖励仍与配置一致，两条分支都
// 在配置里明示（见 state.ts settleSignInHere）。
// U-392 签到图鉴（同源 B-42，拆自 v1 U-45 的图鉴部分）：tiers 是
// 按地点稀有度分档的档位表——每档定标签与「故地重游小奖」revisit
// （既有 Effect，只许灵石/修为两键）：签到大奖仍按签到点逐点配置
// （档位越高大奖越重：寻常给灵石、稀有赐功法、绝世遗法宝），本世
// 已签过的地点再次抵达时不再重发大奖，只按所在档位发 revisit 小
// 奖，鼓励探索新地点。图鉴收集进度是跨世记录（state.signInCodex：
// 已签到过的签到点 id 清单），只记清单与档位，不设图鉴货币；分档
// 与小奖的口径在加载自检里逐项核（见下方自检段）。
export type SignInTier = "common" | "rare" | "epic";
export type SignInReward =
  | { kind: "stones"; effect: Effect }
  | { kind: "technique"; techniqueId: string; fallback: Effect }
  | { kind: "artifact"; artifactId: string; fallback: Effect };
export interface SignInTierDef {
  label: string; revisit: Effect;
}
export interface SignInSpotDef {
  id: string; locationId: string; tier: SignInTier;
  title: string; text: string; reward: SignInReward;
}
export interface SignInsDef {
  tiers: Record<SignInTier, SignInTierDef>;
  spots: SignInSpotDef[];
}

// U-393 封印之蛋式收集物（来源 A-39《轩辕剑六》的「封印之蛋」收集；
// 来源未核实：调研文档已标注该作无 Steam 页，机制采信、来源标注未
// 核实；拆自 v1 U-45 的收集物部分，收集物集齐换线索，与 U-391/
// U-392 的签到触发方式不同）：探索时各地点随机出现「封印之蛋」式
// 收集物——每枚蛋在配置里定死埋藏地点（全部取材现有 12 个地点、
// 一地点至多一枚），探索抵达该地点时按 chancePct 概率（种子化掷
// 骰）现身，拾取即记入跨世收集进度（state.sealedEggs，轮回不清
// 空）；集齐 clueThreshold 的倍数枚时，蛋身封印共鸣换出一条前世
// 遗藏线索——线索只提示遗藏地点（优先指向一处真实存在的既有前
// 世遗藏；没有时标出一处由既有遗藏池取材的无主遗藏方位），不直
// 接发任何奖励，宝物仍要玩家亲自去该地点探索取回（走既有遗藏取
// 回链）。收集物只记收集清单，不进丹药囊、不占任何格子。不新增
// 事件/NPC/法宝/地点，不新设货币，集齐数量与线索口径都在本配置
// 表里（chancePct / clueThreshold），加载自检逐项核。
export interface SealedEggDef {
  id: string; locationId: string; name: string; text: string;
}
export interface SealedEggsDef {
  chancePct: number;
  clueThreshold: number;
  eggs: SealedEggDef[];
}

// U-394 探索事件分包/外传（来源 A-38《古剑奇谭二》，拆自 v1 新增）：
// 探索事件按「外传」分包——本篇自第一世起就在轮询里；外传包只在
// 轮回达到配置的世数后解锁（如外传一第二世起、外传二第五世起），
// 解锁后新包事件加入本世牌堆轮询，旧包不删除。包的成员全部取材
// 现有事件池（本篇 = 未被任何外传包认领的事件，不在配置里逐条列
// 名），不新增事件；解锁条件（minLife = 第几世起）只在本配置表一
// 处维护（content/event-packs.json），加载自检逐项核（包 id 唯
// 一、minLife 为正整数且互不相同、恰有一个 minLife 为 1 的本篇包
// 且它不得列 eventIds、外传包 eventIds 非空且互不重叠、引用的事
// 件必须存在于事件池）。分包只决定「哪些事件进本世牌堆」，事件
// 本身的触发/结算规则与牌堆抽取口径（U-576）一字未动。
export interface EventPackDef {
  id: string; name: string; desc: string; minLife: number;
  eventIds: string[];
}
export interface EventPacksDef {
  packs: EventPackDef[];
}

// U-395 新增事件分批投放（来源 A-41《轩辕剑外传：穹之扉》的「加强
// 版新增内容」思路，拆自 v1 新增；与 U-394 的区别：U-394 管已有内
// 容按轮回世数分包解锁，本项管新增内容的投放规则）：探索事件按批
// 次投放入池——每条事件带一个投放版本标记：首发时便在池中的事件
// 为第 1 批（不在配置里逐条列名，是「未被任何批次认领」的余集，
// 与 U-394 本篇包同一口径）；此后新增的事件进池时必须登记进一个
// 批次（version ≥ 2），批次只在本配置表一处维护
// （content/event-releases.json）。投放口径：角色降生时把当时的最
// 新投放版本落定为本世牌堆版本（character.deckVersion），本世建
// 堆与抽牌只收投放版本不高于牌堆版本的事件——当世进行中的牌堆不
// 受后来新批次影响（中途重洗与本地点子牌堆同口径）；轮回开新世
// 时牌堆版本推进到最新，旧存档无需重开存档即可在新世遇见新增事
// 件。事件本身的触发/结算规则与牌堆抽取口径（U-576）一字未动。
export interface EventReleaseBatchDef {
  version: number; name: string; desc: string;
  eventIds: string[];
}
export interface EventReleasesDef {
  batches: EventReleaseBatchDef[];
}

// U-396 按地点排布事件掉落（来源 A-36《轩辕剑柒》，拆自 v1 新增）：
// 探索事件的掉落与地点绑定——掉落表按地点写进本配置表
// （content/location-drops.json）：每个地点定死掉哪一门功法的残页
// 与其品质档（下品 / 中品 / 上品，如凡村掉下品、镇魔关古战场掉上
// 品）。品质档不是新数值：由功法既有字段派生（传承价 legacyCost
// 2 → 下品、3 → 中品、4 → 上品，与功法池既有的三档定价一致），配
// 置里的 tier 必须与派生档一致（加载自检逐项核），地点只决定掉
// 落品质档。结算复用既有功法/残页字段（与 U-391 签到功法同一口
// 径）：探索事件掷骰成功后按 chancePct 掷一次掉落判定，命中即得
// 该地点的功法残页——功法槽空着则学会这门功法（techniqueId 字
// 段，此后修炼按其 bonusPct 结算）；已在修习功法（无论是否同一
// 门）则残页不再另学，按所在档位的 fallback 折作参悟结算
// （applyEffects 既有 Effect 字段）。掉落判定是事件结算之后额外
// 的一掷：不改任何事件的触发概率、选项难度与成败结算，牌堆抽取
// 口径（U-576）一字未动；失败不掉（残页是际遇的收获）。
export type DropTier = "low" | "mid" | "high";
export interface DropTierDef {
  label: string; fallback: Effect;
}
export interface LocationDropDef {
  locationId: string; tier: DropTier; techniqueId: string;
}
export interface LocationDropsDef {
  chancePct: number;
  tiers: Record<DropTier, DropTierDef>;
  drops: LocationDropDef[];
}

// U-399 探索事件分布密度（来源 A-70《Tutien Path》）：给各地点设
// 事件密度参数与隐藏要素埋点数，全部只在本调参表一处维护
// （content/explore-tuning.json），加载自检保证恰好覆盖全部 12 个
// 地点：
// - density（0–1）：每次探索（act explore）走到「踏上分叉路线」
//   这一步时，先按此概率掷一次——命中才踏上路线走现有事件流程
//   （事件池/牌堆、避开最近 3 个、Q34 探索 d80 结算、U-377 代价
//   选项等全部不变）；未命中为安静一步（记一条无事发生的日志、
//   时间成本照常）。密度只影响触发频率，不改事件内容与任何判
//   定数值（计划原文的「d150 阈值」是 Q34 之前的旧说法，本项不
//   碰判定）。寻仇/前世遗藏/封印之蛋线索等优先触发支在密度掷
//   之前判定，口径不变；探索附带钩子（封印之蛋现身、际遇办妥
//   后的拾矿/残页/法宝掉落）每次探索都掷、不受密度命中与否影
//   响——拾矿/残页/法宝三掷本挂在际遇结算尾巴上，2026-11-20 审
//   计修正后安静一步分支同样独立掷这三掷（种子流/概率/结算口
//   径与尾巴一致，掷中照常发奖记日志，三掷皆空才是纯安静一
//   步、无奖惩）。
// - hiddenSlots（整数）：本世该地点可被发现的隐藏要素总数。剩
//   余数存角色 hiddenSlots 字段（本世制、轮回重置、旧存档按本
//   表默认值初始化）。路线「事件」节点摆事件之前先按
//   hiddenChancePct 掷一次：掷中且该地点仍有剩余埋点，则改为触
//   发一次隐藏发现并扣减 1 个埋点（奖励从既有奖励类型里按地点
//   品阶给量，见 state.ts 的 maybeHiddenDiscovery）；无剩余埋点
//   或未掷中则走普通事件，结算口径不变。
// 默认值按地点性格给：人烟稠密处（凡村/坊市/宗门一带）0.85–0.95、
// 野外 0.6–0.75、险地深处 0.5–0.65；hiddenSlots 1–3（凡村 1、
// 遗迹/险地 3）。定性词由 density 分档派生（≥0.8 稠密 / ≥0.65
// 适中 / 其余稀疏），地图卡小字展示用，不另存。
export interface ExploreTuningRowDef { density: number; hiddenSlots: number }
export interface ExploreTuningDef {
  hiddenChancePct: number;
  locations: Record<string, ExploreTuningRowDef>;
}

// U-418 纵深探索回报挂钩表（深度-难度-回报全在此一处维护，
// content/explore-depth.json）：深度只由「在同一地点连续探索的步
// 数」决定（角色字段 exploreDepth/exploreDepthLoc，换地点或轮回
// 即重置，不新增地图），步数达 minSteps 即入该档：
// - combatDcBonus：路线战斗/精英节点敌手（既有斗法链 resolve-
//   Fight）的难度上浮（斗法基准标尺；每档敌手境界 +18，本表
//   中层 +3 / 深层 +6 = 三分之一档，克制取值）；
// - exploreDcBonus：本地点探索际遇选项（牌堆事件 + 寻仇）的判
//   定难度上浮（探索基准标尺，与 Q34 机缘档位上调同记在待决选
//   项难度里、玩家所见即结算所用）；
// - rewardMult：通用探索回报倍率——际遇成功时正向的灵石/修为
//   收益与路线斗法获胜缴获按此放大（向下取整）；只作用于通用
//   探索回报，不作用于 U-401 秘境固定槽/Boss 奖励、U-399 隐藏
//   发现与各掉落尾巴（概率通道）、遗藏与任务/委托奖励。
// 浅层恒为基准（加成 0、倍率 1），与 U-418 之前逐字一致。
export interface ExploreDepthTierDef {
  id: string; name: string; minSteps: number;
  combatDcBonus: number; exploreDcBonus: number; rewardMult: number;
}
export interface ExploreDepthDef { tiers: ExploreDepthTierDef[] }

// U-420 高危区域致命探索（与 U-400 地点境界硬锁并存：锁管可达性、
// 本表管「可达之后有多危险」——不拆锁、不改任何地点门槛）：
// content/peril-zones.json 一处维护——
// - zones：高危地点名单与各自的致命际遇（标题/凶物名/配图/迎战
//   基准难度/获胜缴获）。名单按现有危险度取：万兽山脉、北境雪原、
//   蓬莱洞天、镇魔关、黄泉鬼域（皆为 U-400 门槛内可达之地）；
// - baseChancePct：在高危地点探索时，一步探索以致命际遇替换普
//   通事件的概率（个位数百分比，克制取值）；depthBonusPct 按
//   U-418 纵深档序（浅/中/深）小幅上浮——越深入险地、凶物越容
//   易闻着人味找上门；
// - fightDcPerRealm：迎战难度随境界的斜率（与寻仇 AMBUSH_CHECK
//   的 dcPerRealm 同值 15，Q34 相对差距原则：境界高了，找上门
//   的凶物也更强，难度同步缩放，不会随升境变 trivial）。
// 红线（计划风险提示）：绝不无预警即死——致命际遇恒走待决事件
// 弹窗、正文明示致命风险、恒含一个 dc 0 的安全撤退选项（无损离
// 开）；死亡只发生在玩家明知风险仍选迎战且 Q34 斗法链判定失败
// 之后，失败按横死结算（死因字符串走 checks.ts 的横死口径：基
// 础记忆保留 0%，封顶规则不动），不另造死亡系统。
export interface PerilZoneDef {
  locationId: string; title: string; foeName: string; art: string;
  fightBaseDc: number; winStones: number; winCult: number;
}
export interface PerilZonesDef {
  baseChancePct: number; depthBonusPct: number[]; fightDcPerRealm: number;
  zones: PerilZoneDef[];
}

// U-421 高风险探索节点（献祭/赌博式抉择）：探索时以低概率
// （chancePct）把本步普通事件替换为一处「认注」的节点（血祭坛/
// 赌石摊/残破赌局三种皮，content/gamble-nodes.json 一处维护）——
// 玩家先选抵押类型（气血或灵石）、再选档位（stakePcts：当前量
// 的 10%/25%/50%，50% 为硬上限、服务端结算时按当前量复核，超
// 上限的注一律拒绝），也可不赌直接离开（无损）。一次 Q34 探索
// d80 判定定输赢（判定与结算全走既有 chooseOption 通道）：
// - 胜率钉死：待决选项的 dc 在摆注时按「winDcBase + 当刻基准修
//   正（机缘 + 承世玉 + 探索仙命加成）」算定（Q34 相对差距原
//   则：赌局的门槛随玩家气运同步缩放），故基准胜率恒为
//   (151 − winDcBase)/150 ≈ 45.3%（winDcBase 83），不随气运涨
//   落——气运再高也刷不出正期望；
// - 期望验算（防刷钱红线）：赢得注 × winRewardMult（1.2）的奖
//   励（押灵石赢灵石、押气血赢修为），输失去全注。单注期望 =
//   0.4533×1.2 − 0.5467 ≈ −0.003（约 −0.3%/注，保本线下方一
//   线）——长期必亏、短期看运，正是赌博该有的形状；此验算由
//   加载自检按同一公式复核（期望 > +1%/注 即拦下）；
// - 抵押与赔付都按注面精确结算、不吃天赋修正与地点衰减（赌局
//   明码标价，与 U-377 代价同口径——否则富贵天赋 ×1.5 会把灵
//   石注的期望顶成正数）；气血抵押输后钳制在 1 点不致死（赌命
//   不真死，自主口径），绝不走 checkDeath；
// - 防刷：触发概率低（5%）、单世至多呈现 maxPerLife（3）次
//   （呈现即计数，离开也算），且注恒 ≤ 当前量一半。
export interface GambleNodeDef {
  id: string; title: string; art: string; desc: string;
}
export interface GambleNodesDef {
  chancePct: number; maxPerLife: number; stakePcts: number[]; winDcBase: number; winRewardMult: number;
  nodes: GambleNodeDef[];
}

// U-422 前世遗藏随机埋点（系统随机埋点的前世遗藏，与 U-423 玩家
// 主动定点埋宝严格区分）：轮回结算赎回的遗藏不再由玩家选地点——
// 埋点在全部 15 处地点中随机生成并存档（veiled），玩家只凭模糊
// 线索寻挖。本表（content/cache-sites.json）一处维护：
// - noticeChancePct：到了对的地点探索时，察觉埋点的基础概率；
//   每失败一次挖掘，线索升一档（clueTier，封顶 2）、察觉概率
//   按 noticeBonusPerClueTier 递增（封顶 100%）——挖不出只给更
//   进一步的线索，遗藏不消耗、可再来；
// - digBaseDc / digDcPerRealm：挖掘判定的基准难度与境界斜率，
//   结算走 Q34 探索 d80 判定链（机缘检定）；难度记进待决选项
//   dc，玩家所见即结算所用（与 U-420/U-421 同口径）；
// - clues：逐地点的模糊线索素材（region 方位 / terrain 地点类
//   别 / feature 地标特征）——三段文案都不得出现地点名（加载自
//   检逐字核），玩家界面只见方位与类别、不见地点名；埋点落在
//   境界未达的锁定地点时，线索在方位之外另附「境界未至」的明
//   示，避免无声死路（state.ts 的 cacheClueText 拼装）。
// 遗藏的内容构成、价值与取回效果一律不动（treasures.json 与既
// 有 applyEffects 口径）；本世没挖出的遗藏随轮回按既有存续规则
// 留在原地（buried 数组跨世保留，本项不另造规则）。
export interface CacheClueDef {
  locationId: string; region: string; terrain: string; feature: string;
}
export interface CacheSitesDef {
  noticeChancePct: number; noticeBonusPerClueTier: number;
  digBaseDc: number; digDcPerRealm: number;
  clues: CacheClueDef[];
}

// U-423 亲手埋宝（死前埋宝主动化）：玩家本世自选一件行囊里的实
// 物（矿石材料 / 丹药，本命法宝除外——法宝有自有传承通道）亲手
// 埋在当前地点，留给后世；后世到该地迎战「守宝傀儡」，胜则必
// 定取回原物、败则宝仍在原地可再战。与 U-422 的系统随机埋点遗
// 藏（veiled）严格区分：本项的物品、地点全由玩家自选，取回只
// 认一场斗法胜负，不走传承点赎回、不占轮回结算挑选位。
// buryMonths / buryActionPoints = 埋宝动作本身的成本（定稿 0：
// 不耗行动点、不推进月份——与既有 buryTreasure 的零成本口径一
// 致；取回战斗的耗时/行动点/气血损耗按既有斗法口径，见
// actions-play 的 retrieveSelfBuried）。守宝傀儡强度按 Q34 相
// 对差距标定：境界档随取回者当前境界走（guardianTierPerRealm
// × 境界序号），地点档位（locations.json 的 minRealm 达到
// guardianTierLocBonusMinRealm）再加 guardianTierLocBonus 档，
// 战力 = 基准 + 每境增量；难度仍走既有 combatDc 公式，本表只
// 给傀儡的 tier/might 两元。
export interface SelfBuriedDef {
  buryMonths: number; buryActionPoints: number;
  guardianName: string; guardianDesc: string;
  guardianMightBase: number; guardianMightPerRealm: number;
  guardianTierPerRealm: number; guardianTierLocBonus: number;
  guardianTierLocBonusMinRealm: number; guardianTierMax: number;
}

// U-424 修为封印进实物（道蕴珠）：本世存活时可自选一部分修为
// 封入道蕴珠、封存在当前所在地点，下一世亲自到封存地寻回。
// 与 U-423 亲手埋宝严格区分：那边封的是行囊实物、取回要打一
// 场守宝傀儡斗法；这边封的是修为本身、取回无战斗无判定（封印
// 本就是留给后世自己的）。与轮回结算「修为按比例留存」（Q3，
// 结算基数 = 本世累计修为 totalCultivation）的账目关系：封印
// 当刻把封印量同时从当前修为与累计修为里扣出——封存部分就此
// 退出留存基数（不重复计入继承），寻回时全额入账（不重复折
// 损），两不亏欠。capPct = 封印上限占「本世当前修为」的比例
//（计划原文定为一成）；seal/retrieve 的行动点与耗时成本在本
// 表定稿为双 0（克制口径：封印是纯凝练登记、寻回无战斗无判
// 定，与 U-423 埋宝的零成本先例一致；到封存地的旅行成本照旧
// 走旅行口径）。同一时间只许封存一颗（GameState.daoyunBead
// 单槽，与 U-423 的 selfBuried 分槽并存、互不占用）；本世封
// 下、本世不可自取；未寻回则跨世存续、不随轮回消失。
export interface DaoyunBeadDef {
  beadName: string; capPct: number;
  sealActionPoints: number; sealMonths: number;
  retrieveActionPoints: number; retrieveMonths: number;
  sealDesc: string;
}

// U-608 细时钟核心（Q37 第八轮定夺第一项）：时间单位细化到月——
// 1 年 = monthsPerYear（12）个月；每个动作的耗时只在本配置表一处
// 维护（content/time-costs.json）：行动按 costs 推进累计月份（角
// 色 totalMonths），满 12 个月进 1 岁、年龄由累计月份推导（state.ts
// 的 advanceMonths）；旅行按目的地查 travelMonths（1–6 月，目的地
// 越远耗时越久——地点表没有坐标，远近以目的地为准、同一目的地同
// 一耗时，与「按距离」的草稿口径在配置层面对齐）。耗时草稿出自
// Q37：修炼 12、探索 3、斗法 1、休整 1；草稿未定的副职（craft）/
// 宗门差事（sectChore）/突破（breakthrough）/社交（social）在本表
// 定为 6/6/6/3 并验算：一生（16→120 岁 = 1248 个月）纯修炼可修
// 104 次，与改前（一步一岁、104 步）逐项一致；副职单次修为收益
// 约为修炼的 1.7 倍、耗时取其一半（6 月），年化收益仍高于修炼但
// 受检定成败与周衰减约束；社交单次收益小、取 3 月。本项只建时
// 钟与配置表（寿元结算当时仍按年龄口径，后由 U-609 改按累计月份
// 结算，见 state.ts 的 lifespanMonthsOf / checkDeath）；限时帖
// 倒计时后由 U-610 改走累计月份折算的天序；日常委托（U-611）
// 的口径本项不改、仍按年龄键结算。
export type TimeCostKey = "cultivate" | "breakthrough" | "explore" | "rest" | "fight" | "craft" | "sectChore" | "social";
export interface TimeCostsDef {
  monthsPerYear: number;
  costs: Record<TimeCostKey, number>;
  travelMonths: Record<string, number>;
}

// U-409 年度行动点（计划原文「每日行动点」按 Q37 细时钟适配为
// 「每年」：游戏时钟只有月、没有日粒度，周期以角色年龄年计——
// 累计月份每跨入新的一年池子回满）。口径（定稿）：修炼/突破/探
// 索/斗法/副职/宗门差事/社交/旅行共用一个年度点数池，资源取舍
// 本身就是玩法；点数只约束行动次数，不改任何动作的判定、收益
// 与耗时数值（耗时在 time-costs.json、判定在 checks.ts，本表只
// 定点数）。扣点时机 = 动作开始（与耗时口径一致，成败都扣）；
// 点数不足时动作不可执行（服务端拦截 + 明示原因，客户端按钮置
// 灰并标注耗点）。未列明的小动作（接取/领奖/购物/服丹/事件抉
// 择/选目标等）一律 0 点、不在本表出现。刷新：跨入新的一年回
// 满 annualCap、余点不结转（不可囤积），轮回开新世同样回满；
// 刷新判定挂在 state.ts 的 advanceMonths（全游戏唯一时间推进
// 口）与年份推导共用同一信号——U-410 年度事件同挂这一挂点、排
// 在行动点刷新之后结算（见 state.ts 的 settleAnnualEventYear）。
// 配额验算（annualCap = 40）：纯探索年——探索一程 3 个月、一
// 年至多 4 程 × 10 点 = 40 点，恰与年度池齐平；修炼 12 个月
// 一程、一年至多 1 次（20 点），长动作由时间先约束；斗法 1 个
// 月/旅行 1–6 个月等短动作一年可走许多次，由行动点先约束
// （斗法 6 点、旅行 4 点）——长短两头分别被时间与点数卡住，
// 取舍成立。休整恒 0 点（加载自检锁死）：点数耗尽时仍可休整
// 逐月消磨、跨年回满，永不死锁。状态存角色 actionPoints（余
// 量）与 actionYear（当前年份序号，自降生起算、降生为第 1
// 年），旧存档缺失时余量按满池补、年份按累计月份推导。
export type ActionPointKey = "cultivate" | "breakthrough" | "explore" | "fight" | "craft" | "sectChore" | "social" | "travel" | "rest";
export interface ActionPointsDef {
  annualCap: number;
  costs: Record<ActionPointKey, number>;
}
export const ACTION_POINT_KEYS: readonly ActionPointKey[] = ["cultivate", "breakthrough", "explore", "fight", "craft", "sectChore", "social", "travel", "rest"];
export const ACTION_POINT_LABELS: Record<ActionPointKey, string> = {
  cultivate: "修炼", breakthrough: "突破", explore: "探索", fight: "斗法",
  craft: "副职", sectChore: "宗门差事", social: "社交", travel: "旅行", rest: "休整",
};

export interface ReincarnationPointsDef {
  grantByGrade: { S: number; A: number; B: number; C: number };
  attrCostPerPoint: number;
  attrCapPerAttr: number;
  resetCost: number;
  boons: BirthBoonDef[];
  // U-322：主线碎片分档发放（min 升序，取满足的最高档）。
  shardTiers: { min: number; points: number }[];
}

// U-482 副职熟练度与破限（来源 B-44《苟在神诡求长生》，拆自 v1
// U-50）：四门副职（炼丹/炼器/灵田/垂钓）各自独立成长——每次使用
// 任一副职（成败都算），该门使用次数 +1、熟练度按
// proficiencyPerUse 涨（熟练度 = 使用次数 × proficiencyPerUse，
// 派生量不另存）；使用次数达到 levels 某档的 minUses 即升到该等
// 级（破限），破限奖励只在本表声明：解锁该门既有成功产出的产量
// 加成（yieldPct，作用于成功收益的灵石/修为，与 U-617 副职类法
// 宝 craftPct 同口径叠乘）——不新造丹方/矿石/配方体系（那是
// U-498/U-499 的活）。熟练度等级同时是 Q34 副职 d60 的「副职等
// 级」（骰面下限 1+等级×loPerLevel），取代旧的天赋有无 1/0 代
// 理（checks.ts 的 DICE_SYSTEMS.craft）。本表是其余副职成长项
// （U-466/U-473/U-495 等）共用的底座：数值结构为「使用次数—熟
// 练度—破限奖励」三段，只在本表一处维护（content/craft-skills.json）。
export type CraftKind = "alchemy" | "forge" | "farm" | "fish";
export const CRAFT_KINDS: readonly CraftKind[] = ["alchemy", "forge", "farm", "fish"];
export interface CraftLevelDef { level: number; name: string; minUses: number }
export interface CraftBreakthroughDef { level: number; label: string; desc: string; yieldPct: number }
export interface CraftKindDef { label: string; breakthroughs: CraftBreakthroughDef[] }
export interface CraftSkillsDef {
  proficiencyPerUse: number;
  levels: CraftLevelDef[];
  kinds: Record<CraftKind, CraftKindDef>;
}

// 第 10 批副职联动表（U-457/U-462/U-467/U-476/U-495 共用一张配置）：
// - synergyTiers（U-462）：四门副职等级之和 → 修炼收益加成%阈值表；
// - alchemyBreakthrough（U-476）：炼丹熟练度等级 → 突破判定额外加成表；
// - readinessPerLineBonus（U-467）：突破前三线（材料/装备/丹药）每备齐
//   一线给突破判定的额外加成；
// - caveCraftBonusPerLevel / caveAuraThreshold / caveAuraFullCultivation
//   （U-457）：洞府等级给洞府内副职判定的加成（每级）、副职成功反哺
//   洞府灵气的攒满门槛与满级洞府的反哺修为；
// - timeTiers（U-495）：单门副职专研年数 → 产量加成%表（按时间熬）。
export interface CraftLinksDef {
  synergyTiers: { minTotalLevels: number; cultPct: number }[];
  alchemyBreakthrough: { level: number; bonus: number }[];
  readinessPerLineBonus: number;
  caveCraftBonusPerLevel: number;
  caveAuraThreshold: number;
  caveAuraFullCultivation: number;
  timeTiers: { minYears: number; yieldPct: number }[];
}

// U-612 功法熟练度层配置表（Q38，2026-11-16 第九轮定夺）；U-626
// （2026-11-18 用户定夺）起熟练度数值改为「层数 + 层内进度点」：
// 每门功法的总层数在 techniques.json 逐门声明（layers，可为 null
// = 无限层），本表只定全功法共用的每层点数与涨幅，数值只在本表
// 一处维护，功法本身的数值（bonusPct）一字不动：
// - pointsPerLayer 每层所需进度点（全功法统一，草稿 20 点/层）；
//   一门功法的总点数 = 总层数 × pointsPerLayer，攒满总点数即修
//   满全部层数 = 精通（圆满）；
// - combatGain / cultivateGain / practiceGain 三条增长路径各自的
//   单次涨幅（攒的是层内进度点）——「用」（斗法施展 resolveFight、
//   修炼结算 doSimpleAction 的 cultivate 分支）已接线；「练」（在
//   家练习）属 U-470/U-613，本项只在结算层预留 practiceGain 与
//   gainTechniqueProficiency 的 "practice" 来源，练习动作本身不
//   在本项新造；
// - masteryBonusStepPct 精通加成档步长：功法现有的修正就是其修炼
//   加成 bonusPct，档位阶梯为 15/20/25（步长 5，见 techniques
//   .json 与 techniqueDropTier 的派生档）；精通后有效加成 = 基础
//   bonusPct + 本步长，即沿用既有档位口径上升一档（U-470 精通档
//   口径），不另起数值体系。进度/精通的存档与结算在 state.ts
//   （character.techProgress 存总点数 points，本世口径，轮回不带
//   走——跨世重学口径属 U-614/U-626，本项不动轮回结算框架）。
export interface TechniqueMasteryDef {
  pointsPerLayer: number;
  combatGain: number;
  cultivateGain: number;
  practiceGain: number;
  masteryBonusStepPct: number;
  // U-086 知识图鉴重学加成（用户 2026-11-18 定：两者都做、幅度都
  // 小）起按固定两数发放；U-614（同日追加定夺）改为连续自适应
  // 模型：图鉴曾精通功法存印记强度 t（0–100），待遇由 t 线性换
  // 算——涨幅加成 = imprintFloorGainPct + round((imprintFullGainPct
  // − imprintFloorGainPct) × t/100)（t=100 时满档、t=0 时下限）。
  // U-626：起始待遇改为进度占比口径——起始占比% = round(
  // imprintFullStartPct × t/100)（满印记 = 总进度的 10%），落盘
  // 时按该功法总点数换算成总点数（层数 + 层内点由总点数派生，
  // 见 imprintStartPointsFor）；与 U-614 的 0–100 熟练度口径等比
  // 例（旧口径起始熟练度 round(10×t/100) / 100 即此占比）。衰减
  // 规则（结算时按本世进度占比 p 扣 (100−p)/imprintDecayDivisor）
  // 在 reincarnation.ts，本表只定换算的四个参数。
  imprintFloorGainPct: number;
  imprintFullGainPct: number;
  imprintFullStartPct: number;
  imprintDecayDivisor: number;
}
export type TechniqueProfSource = "combat" | "cultivate" | "practice";

// ---------- schema 校验（zod；非法即抛错，带配置名与路径） ----------

const num = z.number().finite();
const str = z.string().min(1);
const relKindEnum = z.enum(["partner", "master", "disciple", "friend", "enemy"]);

const realmSchema = z.strictObject({ name: str, lifespan: num, hp: num, mp: num });
const rootSchema = z.strictObject({ id: str, name: str, desc: str, might: num, sense: num, fortune: num, body: num });
const talentSchema = z.strictObject({ id: str, name: str, tier: z.enum(["gold", "purple", "blue"]), desc: str });
const pctField = z.number().min(0).max(100);
const probField = z.number().min(0).max(1);
const artifactFxSchema = z.strictObject({
  bonus: z.strictObject({ might: num.optional(), sense: num.optional(), fortune: num.optional(), body: num.optional() }).optional(),
  cultPct: pctField.optional(), cavePct: pctField.optional(), healPct: pctField.optional(),
  breakDcDown: z.number().int().min(0).max(30).optional(),
  backfireShieldChance: probField.optional(), karmaShield: z.number().int().min(0).max(1).optional(),
  dmgReducePct: pctField.optional(), escapeChance: probField.optional(), critChance: probField.optional(),
  memoryPct: z.number().min(0).max(20).optional(), eventRewardPct: pctField.optional(), eggChanceAdd: pctField.optional(),
  craftPct: pctField.optional(), craftKind: z.enum(["alchemy", "forge", "farm", "fish"]).optional(),
  socialPct: pctField.optional(), sectPct: pctField.optional(),
  sellPct: pctField.optional(), shopDiscountPct: z.number().min(0).max(50).optional(), pillPct: pctField.optional(),
  legacyBonus: z.number().int().min(0).max(3).optional(), pointsBonus: z.number().int().min(0).max(3).optional(),
});
const artifactSchema = z.strictObject({ id: str, name: str, desc: str, legacyCost: num, minRealm: z.number().int().min(0), fx: artifactFxSchema.optional() });
const techSchema = z.strictObject({
  id: str, name: str, desc: str, bonusPct: num, legacyCost: num,
  // U-627：功法类型（法修 = 引气类 / 体修 = 炼体类）。
  kind: z.enum(["法修", "体修"]),
  // U-626：品阶（五阶枚举）与总层数（正整数，或 null = 无限层）。
  grade: z.enum(["凡", "黄", "玄", "地", "天"]),
  layers: z.number().int().positive().nullable(),
  // U-340：功法五行属性（按功法名义/描述定：青木=木、玄火=火、
  // 冰心=冰、金刚=金、雷引=雷、北冥/太阴=水；太虚/星辰/混沌/九秘
  // 与体修凡骨锻体篇无专属五行，记「无」= 通用）。灵根适配查表
  // 见 state.ts 的 techAffinityFor。
  element: z.enum(["金", "木", "水", "火", "土", "雷", "冰", "无"]),
});
const treasureSchema = z.strictObject({
  id: str, name: str, desc: str, legacyCost: num,
  effect: z.strictObject({ stones: num.optional(), cult: num.optional() }),
});
const locationSchema = z.strictObject({ id: str, name: str, desc: str, minRealm: num, group: str });
const sectRankSchema = z.strictObject({ id: str, name: str, contribNeed: num, realmNeed: num, stipend: num, cultivateBonus: num, diceTier: num, stipendBonusPct: num, teachDiscountPct: num, privileges: z.array(str) });
const enemySchema = z.strictObject({ id: str, name: str, desc: str, tier: num, might: num, locations: z.array(str) });
const chapterSchema = z.strictObject({ need: num, title: str, text: str });
// U-512：九境突破里程碑回忆（按升入的境界序号索引，realmIdx 1..8）。
const breakthroughMemorySchema = z.strictObject({ realmIdx: num, title: str, text: str });
// U-521：轮回谜面揭示（按累计记忆碎片数分档逐步点明）。
const riddleRevealSchema = z.strictObject({ need: num, text: str });
// U-534：改写遗憾解锁章节（按跨世累计改写数分档）。
const rewriteChapterSchema = z.strictObject({ need: num, title: str, text: str });
const mainlineSchema = z.strictObject({
  totalShards: num, caveUpgradeBase: z.array(num), chapters: z.array(chapterSchema),
  breakthroughMemories: z.array(breakthroughMemorySchema),
  riddleReveals: z.array(riddleRevealSchema),
  rewriteChapters: z.array(rewriteChapterSchema),
});
const realmsSchema = z.strictObject({ classicRealms: z.array(realmSchema) });
const shopItemSchema = z.strictObject({ name: str, base: num, desc: str });
const shopSchema = z.strictObject({ heal: shopItemSchema, cult: shopItemSchema, brk: shopItemSchema });
const npcSchema = z.strictObject({ id: str, name: str, title: str, desc: str, kind: relKindEnum, realm: num, personality: str, specialty: str, lifespanYears: num });
const destinySchema = z.strictObject({
  id: str, name: str, desc: str,
  might: num.optional(), sense: num.optional(), fortune: num.optional(), body: num.optional(),
  lifespanPct: num.optional(), cultPct: num.optional(), stones: num.optional(), karma: num.optional(),
  // U-526：命格被动加成清单——命格只给被动禀赋（先天底子/收益
  // 放大/开局资源），不直接改任何判定难度与战力公式；清单由本
  // 表统一管理、随命格一并下发展示，防数值膨胀从结构上锁死。
  passives: z.array(str),
});
// 事件 schema（effect/relSpec/eventOption/event）自 U-376 起在
// events-base.ts 维护（事件组织法的基础文件），本文件不再重复定义。
const boonSchema = z.strictObject({
  id: str, name: str, desc: str, cost: num,
  effect: z.strictObject({ hp: num.optional(), mp: num.optional(), stones: num.optional(), lifespanPct: num.optional() }),
});
const dailyEventsSchema = z.strictObject({ chancePct: num });
// U-388 委托板：奖励只许既有 Effect 键（与事件效果同一形状，值在
// 加载自检里逐项核正数）；结缘钩子与事件的 RelSpec 同一形状。
const commissionRewardSchema = z.strictObject({
  cult: num.optional(), hp: num.optional(), mp: num.optional(),
  stones: num.optional(), karma: num.optional(), age: num.optional(), shard: num.optional(),
});
const commissionRelSchema = z.strictObject({ npc: str, kind: relKindEnum, bond: num });
const commissionSchema = z.strictObject({
  id: str, title: str, issuerNpc: str,
  boardLocationId: str, locationId: str,
  objective: z.strictObject({ kind: z.enum(["explore", "fight", "craft", "sectChore"]), need: num }),
  brief: str, story: str,
  reward: commissionRewardSchema,
  relOk: commissionRelSchema.optional(),
});
const commissionsSchema = z.strictObject({
  boardSize: num, maxActive: num,
  commissions: z.array(commissionSchema),
});
// U-407 连环任务：奖励只许既有资源键（灵石/修为/业力/传承点/丹
// 药），正负与非空口径在加载自检里逐项核（业力可为负——分支抉择
// 的代价，其余必须为正）；阶段图（next / branch.next 的指向、环、
// 可达性）也在自检里核。
const questRewardSchema = z.strictObject({
  stones: num.optional(), cult: num.optional(), karma: num.optional(), legacy: num.optional(),
  pills: z.strictObject({ heal: num.optional(), cult: num.optional(), brk: num.optional() }).optional(),
});
const questObjectiveSchema = z.strictObject({
  kind: z.enum(["explore", "arrive", "fight", "cultivate", "craft", "visit", "breakthrough", "sectChore"]),
  need: num, locationId: str.optional(), npcId: str.optional(),
});
const questStageSchema = z.strictObject({
  id: str, title: str, text: str,
  objective: questObjectiveSchema,
  reward: questRewardSchema.optional(),
  branch: z.strictObject({
    prompt: str,
    options: z.array(z.strictObject({
      id: str, label: str, desc: str, karma: num.optional(),
      reward: questRewardSchema.optional(), next: str,
    })).min(2),
  }).optional(),
  next: str.optional(),
});
const questsSchema = z.strictObject({
  maxActive: num,
  quests: z.array(z.strictObject({
    id: str, title: str, brief: str, issuerNpc: str, boardLocationId: str,
    stages: z.array(questStageSchema).min(1),
    finalReward: questRewardSchema, story: str,
    storyByBranch: z.record(str, str).optional(),
  })).min(1),
});
// U-408 单轮目标：目标类型限八种既有可观测钩子；奖励形状与任务
// 奖励同一 schema（QuestReward），量级口径在加载自检里另核上限。
const roundGoalsSchema = z.strictObject({
  candidateCount: num,
  goals: z.array(z.strictObject({
    id: str, title: str, text: str,
    objective: z.strictObject({ kind: z.enum(["explore", "arrive", "fight", "cultivate", "hidden", "ore", "page", "stonesGain"]), need: num }),
    reward: questRewardSchema,
  })).min(1),
});
// U-389 限时事件：声望段只许 bond（发布人既有关系情谊/仇怨）与 sect
// （既有宗门贡献）两键，符号口径在加载自检里逐段核（接/成非负、
// 不接/败非正，且每段至少一项非零——四段都必须真的影响声望）。
const timedRepSchema = z.strictObject({ bond: num.optional(), sect: num.optional() });
const timedEventSchema = z.strictObject({
  id: str, title: str, issuerNpc: str,
  boardLocationId: str, locationId: str,
  objective: z.strictObject({ kind: z.enum(["explore", "fight", "craft", "sectChore"]), need: num }),
  limitDays: num, postDays: num,
  brief: str, story: str,
  reward: commissionRewardSchema,
  rep: z.strictObject({ accept: timedRepSchema, ignore: timedRepSchema, success: timedRepSchema, fail: timedRepSchema }),
});
const timedEventsSchema = z.strictObject({
  boardSize: num, maxActive: num, daysPerMonth: num,
  postings: z.array(timedEventSchema),
});
// U-390 日常委托事件池：发布方 issuer 是「天庭朋友圈/地府」的名义
// （非 NPC，不走关系系统）；奖励只许既有 Effect 键（与委托奖励同
// 一形状），稀有材料/前世线索的口径在加载自检里按 source 逐条核。
const dailyCommissionSchema = z.strictObject({
  id: str, source: z.enum(["heaven", "underworld"]), title: str, issuer: str,
  locationId: str, eventId: str,
  brief: str, reward: commissionRewardSchema,
});
const dailyCommissionsSchema = z.strictObject({
  batchSize: num,
  refreshIntervalMonths: num,
  commissions: z.array(dailyCommissionSchema),
});
// U-391 地点签到：奖励是判别联合——三类奖励（灵石/功法/法宝）形状
// 互斥，strictObject + discriminatedUnion 保证一处签到只定一类奖励；
// 奖励内容引用（功法/法宝 id）与 fallback 的正数口径在加载自检里核。
const signInRewardSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("stones"), effect: commissionRewardSchema }),
  z.strictObject({ kind: z.literal("technique"), techniqueId: str, fallback: commissionRewardSchema }),
  z.strictObject({ kind: z.literal("artifact"), artifactId: str, fallback: commissionRewardSchema }),
]);
const signInSpotSchema = z.strictObject({
  id: str, locationId: str, tier: z.enum(["common", "rare", "epic"]),
  title: str, text: str, reward: signInRewardSchema,
});
// U-392：档位表三档齐备（寻常/稀有/绝世），每档带标签与故地重游
// 小奖（键与正数口径在加载自检里核）。
const signInTierSchema = z.strictObject({ label: str, revisit: commissionRewardSchema });
const signInsSchema = z.strictObject({
  tiers: z.strictObject({ common: signInTierSchema, rare: signInTierSchema, epic: signInTierSchema }),
  spots: z.array(signInSpotSchema),
});
// U-393 封印之蛋：出现概率与集齐门槛为顶层两数（口径在加载自检里
// 核），每枚蛋只定名号、埋藏地点与现身文案，不带任何奖励字段——
// 收集物本身不发奖励、线索也不发奖励，schema 层就保证这一点。
const sealedEggSchema = z.strictObject({
  id: str, locationId: str, name: str, text: str,
});
const sealedEggsSchema = z.strictObject({
  chancePct: num, clueThreshold: num,
  eggs: z.array(sealedEggSchema),
});
// U-394：外传包 schema——eventIds 只许是字符串数组（成员存在性与
// 互不重叠在加载自检里核）；本篇包的 eventIds 必须为空（本篇成员
// 是「未被外传认领」的余集，逐条列名只会与事件池双写漂移）。
const eventPackSchema = z.strictObject({
  id: str, name: str, desc: str, minLife: num,
  eventIds: z.array(str),
});
const eventPacksSchema = z.strictObject({
  packs: z.array(eventPackSchema),
});
// U-395：投放批次 schema——version/name/desc/eventIds 四键，批次
// 的版本口径（≥2、互不相同）与成员口径（非空、事件存在、不重复
// 认领）在加载自检里逐项核。
const eventReleaseBatchSchema = z.strictObject({
  version: num, name: str, desc: str,
  eventIds: z.array(str),
});
const eventReleasesSchema = z.strictObject({
  batches: z.array(eventReleaseBatchSchema),
});
// U-396：地点掉落表 schema——顶层掉落概率、三档档位表（标签 +
// 折作参悟的 fallback，只许既有 Effect 键）、逐地点掉落行（地点 /
// 品质档 / 功法）；档位与功法的派生品质一致性、地点/功法引用与
// fallback 正数口径在加载自检里逐项核。
const dropTierSchema = z.strictObject({ label: str, fallback: commissionRewardSchema });
const locationDropSchema = z.strictObject({
  locationId: str, tier: z.enum(["low", "mid", "high"]), techniqueId: str,
});
const locationDropsSchema = z.strictObject({
  chancePct: num,
  tiers: z.strictObject({ low: dropTierSchema, mid: dropTierSchema, high: dropTierSchema }),
  drops: z.array(locationDropSchema),
});
// U-399：探索调参表 schema——顶层隐藏发现概率（百分点）与逐地点
// 两项参数（density 每步触发事件的概率 0–1 / hiddenSlots 本世该
// 地点可被发现的隐藏要素总数）；地点键集必须恰好覆盖全部地点、
// 取值域在加载自检里逐项核。
const exploreTuningRowSchema = z.strictObject({ density: num, hiddenSlots: num });
const exploreTuningSchema = z.strictObject({
  hiddenChancePct: num,
  locations: z.record(z.string(), exploreTuningRowSchema),
});
// U-418：纵深探索挂钩表 schema——分档数组（步数门槛/两路难度上
// 浮/回报倍率），档序与取值域在加载自检里逐项核。
const exploreDepthTierSchema = z.strictObject({
  id: z.string(), name: z.string(), minSteps: num,
  combatDcBonus: num, exploreDcBonus: num, rewardMult: num,
});
const exploreDepthSchema = z.strictObject({ tiers: z.array(exploreDepthTierSchema) });
// U-420：高危区域致命探索表 schema——基础概率/纵深加成数组/斗法
// 难度境界斜率 + 逐高危地点的致命际遇定义（地点键、文案、迎战基
// 准难度与获胜缴获）；覆盖与取值域在加载自检里逐项核。
const perilZoneSchema = z.strictObject({
  locationId: z.string(), title: z.string(), foeName: z.string(), art: z.string(),
  fightBaseDc: num, winStones: num, winCult: num,
});
const perilZonesSchema = z.strictObject({
  baseChancePct: num, depthBonusPct: z.array(num), fightDcPerRealm: num,
  zones: z.array(perilZoneSchema),
});
// 第 50 批探索前沿表 schema（content/explore-frontier.json）：
// U-443 四界与立场覆盖、U-444 姿态两档、U-445/U-446/U-447 身
// 份表（取代身份 + 职业 + 悟道路线三段同行）、U-448 前传推演
// 三步链、U-449 险地手记折算、U-450 旅行误入、U-452 Passage
// 图谱试点。覆盖与取值域在加载自检里逐项核。
const frontierStanceSchema = z.enum(["ally", "neutral", "foe"]);
const frontierRealmSchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(),
  locationIds: z.array(z.string()),
  defaultStance: frontierStanceSchema,
  overrides: z.record(z.string(), frontierStanceSchema),
});
const frontierIdentitySchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(),
  startStones: num, startCave: num, sectGuard: z.boolean(),
  profession: z.strictObject({
    name: z.string(), commissionKind: z.enum(["craft", "explore", "fight"]),
    bonusStones: num, friendNpcId: z.string(), friendBond: num,
  }),
  path: z.strictObject({ tag: z.string(), favoredLocationIds: z.array(z.string()), hiddenPct: num }),
});
const frontierStepOptionSchema = z.strictObject({
  label: z.string(), attr: z.string(), dc: num, okText: z.string(), failText: z.string(),
});
const frontierPrequelStepSchema = z.strictObject({
  title: z.string(), text: z.string(), options: z.array(frontierStepOptionSchema),
});
const frontierPassageNodeSchema = z.strictObject({
  id: z.string(), title: z.string(), text: z.string(),
  options: z.array(z.strictObject({
    label: z.string(), attr: z.string(), dc: num, okText: z.string(), failText: z.string(), to: z.string(),
  })),
});
const exploreFrontierSchema = z.strictObject({
  realms: z.array(frontierRealmSchema),
  realmShiftMonths: num,
  realmMeet: z.strictObject({ allyBond: num, neutralBond: num, foeBond: num }),
  posture: z.strictObject({
    low: z.strictObject({ name: z.string(), desc: z.string(), ambushMult: z.number(), hiddenPct: num }),
    high: z.strictObject({ name: z.string(), desc: z.string(), ambushMult: z.number(), hiddenPct: num }),
  }),
  identities: z.array(frontierIdentitySchema),
  prequel: z.strictObject({
    heroName: z.string(),
    reward: z.strictObject({ fullWins: num, partialCult: num, shardReward: num }),
    steps: z.array(frontierPrequelStepSchema),
  }),
  perilNotes: z.strictObject({ perNoteDc: num, maxDc: num }),
  wander: z.strictObject({
    feeStones: num, chainLength: num, meetBond: num,
    rewards: z.array(z.strictObject({ kind: z.enum(["stones", "cult", "meet"]), amount: num, text: z.string() })),
  }),
  passage: z.strictObject({
    chancePct: num, startId: z.string(),
    finalReward: z.strictObject({ stones: num, cult: num }),
    nodes: z.array(frontierPassageNodeSchema),
  }),
});
export type ExploreFrontierDef = z.infer<typeof exploreFrontierSchema>;
export type FrontierRealmDef = z.infer<typeof frontierRealmSchema>;
export type FrontierIdentityDef = z.infer<typeof frontierIdentitySchema>;
export type FrontierStance = z.infer<typeof frontierStanceSchema>;
// 第 51 批副职行会表 schema（content/craft-guild.json）：U-454
// 三线牵制系数、U-455 双向解锁双表、U-458 生产职位分工、
// U-459 作坊与工匠、U-460 契约生物、U-461 副职专属卡池与组
// 合流派、U-463 自研丹方分阶、U-465 日程四选一。取值域与覆
// 盖在加载自检里逐项核。
const guildPostSchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(), craftKind: z.string(),
  wagePerMonth: num, yieldPerMonth: num, yieldPerLevel: num,
});
const craftGuildSchema = z.strictObject({
  triLine: z.strictObject({
    strainPerCraft: num, strainCap: num, strainThreshold: num, strainYieldPct: num,
    brokeYieldPct: num, criticalLifeMonths: num, criticalYieldPct: num,
    realmReliefRealmIdx: num, realmYieldPct: num, restStrainPerMonth: num,
  }),
  unlocks: z.strictObject({
    craftTiers: z.array(z.strictObject({ totalUses: num, cultPct: num, label: z.string() })),
    realmOutputs: z.array(z.strictObject({ realmIdx: num, outputId: z.string(), label: z.string() })),
  }),
  posts: z.array(guildPostSchema),
  hireLevel: num, monthlyYieldCap: num,
  workshop: z.strictObject({
    buildCost: num, artisanWagePerMonth: num, researchCostStones: num, researchDc: num, researchMax: num,
    discountTiers: z.array(z.strictObject({ research: num, discountPct: num })),
    batchMax: num,
    batchKinds: z.array(z.strictObject({ pill: z.string(), name: z.string(), costStones: num })),
  }),
  beast: z.strictObject({
    contractCost: num, assistYieldPerLevel: num, levelEveryAssists: num, maxLevel: num,
    species: z.array(z.strictObject({ id: z.string(), name: z.string(), desc: z.string(), kindLabel: z.string() })),
  }),
  pools: z.strictObject({
    unlockLevel: num, poolBonus: num,
    byKind: z.array(z.strictObject({
      craftKind: z.string(), poolName: z.string(),
      cards: z.array(z.strictObject({ name: z.string(), desc: z.string() })),
    })),
    combos: z.array(z.strictObject({ school: z.string(), craftKind: z.string(), name: z.string(), bonus: num })),
  }),
  recipes: z.strictObject({
    costStones: num, dc: num, nameParts: z.array(z.string()),
    tiers: z.array(z.strictObject({
      tier: num, minRealmIdx: num,
      kinds: z.array(z.strictObject({ kind: z.enum(["heal", "cult"]), name: z.string(), amount: num })),
    })),
  }),
  schedule: z.strictObject({
    focuses: z.array(z.strictObject({ id: z.string(), name: z.string(), desc: z.string(), multPct: num })),
  }),
});
export type CraftGuildDef = z.infer<typeof craftGuildSchema>;
export type GuildPostDef = z.infer<typeof guildPostSchema>;
// 第 52 批副职精进表 schema（content/craft-paths.json）：U-466
// 八门杂学（杂学—等级—产出）、U-468 随身洞天（灵气—产出—
// 消耗循环）、U-473 十项技能（技能—等级—修正）、U-474 副职
// 战斗牌（产出—战斗牌—效果）、U-475 手动炼制三步、U-478 丹
// 药兑换表、U-479 制符品阶表、U-480 钻研熟练度与炼灵。取值
// 域与套利红线在加载自检里逐项核。
const craftPathsSchema = z.strictObject({
  misc: z.strictObject({
    costStones: num, levelUses: z.array(num),
    arts: z.array(z.strictObject({
      id: z.string(), name: z.string(), craftKind: z.string(),
      yieldKind: z.enum(["stones", "herb", "ore", "stock", "talisman"]),
      yieldBase: num, yieldPerLevel: num, yieldLabel: z.string(),
      stockId: z.string(), sellPrice: num,
    })),
  }),
  grotto: z.strictObject({
    obtainCost: num, maxLevel: num, upgradeCostPerLevel: num,
    qiPerMonth: num, qiPerMonthPerLevel: num, qiCapBase: num, qiCapPerLevel: num,
    conversions: z.array(z.strictObject({
      id: z.string(), name: z.string(), desc: z.string(), qiCost: num,
      rewardKind: z.enum(["cult", "herb", "mastery", "craftUse"]), reward: num, craftKind: z.string(),
    })),
  }),
  skills: z.strictObject({
    practiceCostStones: num, perLevelBase: num, maxLevel: num, tierEveryLevels: num,
    list: z.array(z.strictObject({
      id: z.string(), name: z.string(),
      rewardKind: z.enum(["cult", "stones"]), rewardBase: num, rewardPerTier: num,
    })),
  }),
  battleCards: z.strictObject({
    mainDeckSize: num, auxMax: num,
    cards: z.array(z.strictObject({
      id: z.string(), name: z.string(), desc: z.string(),
      source: z.enum(["pill", "artifact", "trade"]),
      bonus: num, dmgReducePct: num, winStonesPct: num,
    })),
  }),
  manual: z.strictObject({
    costStones: num, dc: num, stepNames: z.array(z.string()),
    kinds: z.array(z.strictObject({ kind: z.enum(["heal", "cult"]), name: z.string(), amount: num })),
  }),
  barter: z.strictObject({
    pillValues: z.strictObject({ heal: num, cult: num }),
    itemValues: z.strictObject({ herb: num, ore: num, cult: num }),
    trades: z.array(z.strictObject({
      id: z.string(), name: z.string(), desc: z.string(),
      givePill: z.enum(["heal", "cult"]), giveCount: num,
      getKind: z.enum(["herb", "ore", "cult"]), getCount: num,
    })),
  }),
  talismans: z.strictObject({
    armMax: num,
    list: z.array(z.strictObject({
      id: z.string(), name: z.string(), desc: z.string(), tier: num,
      costStones: num, dc: num, sellPrice: num,
      battleBonus: num, dmgReducePct: num, healAmount: num,
    })),
  }),
  refine: z.strictObject({
    researchCostStones: num, researchDc: num, masteryCap: num, masteryBonusPerPoint: num,
    refineCostBase: num, refineCostPerTier: num, refineDc: num, refineMax: num,
    refineCombatPerTier: num, pillRefineCostStones: num, pillRefinePctPerTier: num,
    fameOnSuccess: num,
  }),
});
export type CraftPathsDef = z.infer<typeof craftPathsSchema>;
// 第 53 批副职纵深表 schema（content/craft-depth.json）：U-485
// 御兽培育线（物种与 U-460 契约生物共用同一生物表）、U-487
// 卜卦推演、U-489 医术、U-492 散修谋生闭环、U-493 先经营开
// 局、U-494 每世主修、U-496 行商易物、U-498 炼丹体系深度
// （12 丹方/品质 12 级/熟练度四阶段/自由配药）、U-499 锻造
// 体系深度（走火扣寿元表）。取值域与套利/碾压红线在加载自
// 检里逐项核。
const craftDepthSchema = z.strictObject({
  beast: z.strictObject({
    tameCost: num, feedCostStones: num, rationHerbs: num,
    levelFed: z.array(num), maxLevel: num,
    combatPerLevel: num, focusLevel: num, focusCultPct: num,
  }),
  divination: z.strictObject({ costStones: num, dc: num, wardMonths: num }),
  medic: z.strictObject({
    dc: num, treatBond: num, misBondLoss: num, unlockBond: num,
    reconcileCostStones: num, reconcileDc: num, reconcileBond: num,
  }),
  cycle: z.strictObject({
    stipendCapPerRun: num,
    pillPrices: z.strictObject({ heal: num, cult: num }),
    routes: z.array(z.strictObject({
      id: z.string(), name: z.string(), craftKind: z.string(),
      costStones: num, yieldStones: num,
    })),
  }),
  opener: z.strictObject({
    costPerYear: num, yieldPerYear: num, thresholdYears: num,
    thresholdStones: num, cultPct: num, bondPerYear: num,
  }),
  mainCraft: z.strictObject({
    bonusPct: num, offPct: num, endpointUses: num, endpointFame: num,
    kinds: z.array(z.string()),
  }),
  peddle: z.strictObject({
    bondPerTrade: num,
    giveValues: z.strictObject({ pillHeal: num, herb: num, brew: num, flag: num }),
    trades: z.array(z.strictObject({
      id: z.string(), name: z.string(),
      giveKind: z.enum(["pill", "herb", "stock"]), giveId: z.string(), giveCount: num,
      getStones: num,
    })),
  }),
  alchemy: z.strictObject({
    dc: num, freeMixCostStones: num, stageBonusPer: num,
    qualityNames: z.array(z.string()), qualityStepPct: num,
    stages: z.array(z.strictObject({ minLevel: num, name: z.string() })),
    materials: z.array(z.strictObject({ id: z.string(), name: z.string() })),
    recipes: z.array(z.strictObject({
      id: z.string(), name: z.string(), kind: z.enum(["heal", "cult", "brk"]),
      amount: num, costStones: num, minStage: num, combo: z.array(z.string()),
    })),
  }),
  forgeDepth: z.strictObject({
    backfireYearsByTier: z.array(num), backfireCapYears: num, lifespanFloorYears: num,
  }),
});
export type CraftDepthDef = z.infer<typeof craftDepthSchema>;
// 第 54 批主线纵深表 schema（content/story-arc.json）：U-501
// 九境节奏锚点（每境一条、含寿元/天劫压力注）、U-502 碎片
// 逐枚叙事（恰 9 枚、与五章并行）、U-503 碎片时间×地点拼图
// 分布（恰 9 格、只定分布不改总数）、U-504 前世尸体语音日
// 志文案池、U-506 寻山访水身世线索（地点→线索、集齐节奏给
// 碎片）、U-508 终局双路线（成仙/成魔、解锁境界门）、U-509
// 强敌前世纠葛名册（敌手→纠葛线索）、U-510 三族立场分章
// （人/神/魔、按碎片数解锁）。结构红线在加载自检里逐项核。
const storyArcSchema = z.strictObject({
  anchors: z.array(z.strictObject({ realmIdx: num, title: str, text: str, pressure: str })),
  shardStories: z.array(z.strictObject({ index: num, title: str, text: str })),
  puzzle: z.array(z.strictObject({ shardIndex: num, timeLabel: str, locationId: z.string(), note: str })),
  corpseLogs: z.array(z.strictObject({ text: str })),
  seekSites: z.array(z.strictObject({ locationId: str, title: str, text: str })),
  seekShardEvery: num,
  finale: z.strictObject({
    unlockRealmIdx: num,
    routes: z.array(z.strictObject({ id: str, name: str, desc: str })),
  }),
  foes: z.array(z.strictObject({ enemyId: str, title: str, clue: str })),
  factions: z.array(z.strictObject({ id: str, name: str, need: num, text: str })),
});
export type StoryArcDef = z.infer<typeof storyArcSchema>;
// 第 55 批主线续章表 schema（content/story-arc2.json）：U-511
// 守护目标名册（家人/宗门两类、每世开局按世号轮定、守护判
// 定 DC）、U-513 历史大势（纪元轮转 + 每纪结局的下世出身偏
// 向池）、U-514 后续篇章追加（按历世数解锁）、U-515 倒叙段
// （碎片 3/6/9）、U-516 主线抉择点（走向 + 名望）与结局档/
// 名望档、U-518 隐藏终局条件、U-519 丹田修复链五步、U-520
// 巨树 lore 与终局奖励、U-524 死亡对话解锁表。结构红线在
// 加载自检里逐项核。
const storyArc2Schema = z.strictObject({
  guard: z.strictObject({
    dc: num, mightPerPoint: num,
    targets: z.array(z.strictObject({ id: str, kind: str, name: str, desc: str })),
  }),
  eras: z.strictObject({
    livesPerEra: num, shardGoal: num,
    eras: z.array(z.strictObject({ id: str, name: str, text: str })),
    outcomes: z.strictObject({
      rise: z.strictObject({ id: str, name: str, text: str, origins: z.array(str) }),
      fall: z.strictObject({ id: str, name: str, text: str, origins: z.array(str) }),
    }),
  }),
  bonusChapters: z.array(z.strictObject({ id: str, title: str, afterLives: num, text: str })),
  flashbacks: z.array(z.strictObject({ shardNeed: num, title: str, text: str })),
  choices: z.strictObject({
    fameTiers: z.array(z.strictObject({ min: num, name: str })),
    points: z.array(z.strictObject({
      id: str, title: str, text: str,
      options: z.array(z.strictObject({ id: str, label: str, stance: str, fame: num })),
    })),
    endings: z.array(z.strictObject({ stance: str, name: str, text: str })),
  }),
  hiddenFinale: z.strictObject({ ageYears: num, realmIdx: num, attrTotalMin: num, text: str }),
  repair: z.strictObject({
    steps: z.array(z.strictObject({ name: str, desc: str, stones: num, realmMin: num })),
  }),
  finaleGoal: z.strictObject({
    lore: z.array(z.strictObject({ need: num, title: str, text: str })),
    rewardPoints: num,
  }),
  deathDialogues: z.array(z.strictObject({ deathNo: num, speaker: str, text: str })),
});
export type StoryArc2Def = z.infer<typeof storyArc2Schema>;
// 第 56 批主线收官表 schema（content/story-arc3.json）：U-523
// 飞升专属剧情（渡劫升境当刻呈三段、跨世只呈一次）、U-525
// 改写前世叙事、U-527 贯穿至宝天逆珠线索（按碎片数解锁）、
// U-528 八大祖符（散落地点 + 集齐成道奖励）、U-529 记忆篡
// 改揭示点（按碎片数）、U-533 掌门记事册残页（每世补一页、
// 集齐揭覆灭真相）、U-535 跨轮回境界爬升线（按历世最高境
// 界）、U-536 每世必死节点（期限 + 破局条件三型）、U-537 终
// 局双路线（圣人/大罗）、U-538 碎片分线（3 线 × 3 枚 → 前
// 世身份段）、U-539 隐藏身份加成档（碎片数 → 三路判定加
// 成、封顶防膨胀）、U-540 每世信物（死亡留存、下世凭信物
// 寻回）、U-541 代行神职（九职碎片、每世一职 → 封神奖
// 励）。结构红线在加载自检里逐项核。
const storyArc3Schema = z.strictObject({
  ascension: z.strictObject({
    scenes: z.array(z.strictObject({ title: str, text: str })),
  }),
  rewritePast: z.strictObject({ title: str, text: str }),
  treasure: z.strictObject({
    name: str, intro: str,
    clues: z.array(z.strictObject({ shardNeed: num, title: str, text: str })),
  }),
  runes: z.strictObject({
    completeRewardPoints: num,
    runes: z.array(z.strictObject({ id: str, name: str, locationId: str, text: str })),
  }),
  tamper: z.strictObject({
    reveals: z.array(z.strictObject({ shardNeed: num, title: str, text: str })),
  }),
  chronicle: z.strictObject({
    pages: z.array(z.strictObject({ title: str, text: str })),
  }),
  climb: z.strictObject({
    nodes: z.array(z.strictObject({ id: str, name: str, peakRealm: num, text: str })),
  }),
  doom: z.strictObject({
    nodes: z.array(z.strictObject({
      id: str, name: str, text: str, deadlineAgeMonths: num,
      breakKind: str, breakRealm: num.optional(), foeId: str.optional(), stones: num.optional(), breakText: str,
    })),
  }),
  grandRoutes: z.strictObject({
    routes: z.array(z.strictObject({ id: str, name: str, desc: str })),
  }),
  shardLines: z.strictObject({
    lines: z.array(z.strictObject({ id: str, name: str, shardFrom: num, shardTo: num, identityTitle: str, identityText: str })),
  }),
  identityBonus: z.strictObject({
    tiers: z.array(z.strictObject({ shards: num, bonus: num, title: str, text: str })),
  }),
  keepsakes: z.strictObject({
    rewardFame: num,
    items: z.array(z.strictObject({ id: str, name: str, locationId: str, promise: str, text: str })),
  }),
  godhood: z.strictObject({
    rewardPoints: num,
    fragments: z.array(z.strictObject({ name: str, realmMin: num, text: str })),
  }),
});
export type StoryArc3Def = z.infer<typeof storyArc3Schema>;
// 第 57 批宗门去留表 schema（content/sect-turncoat.json）：U-164
// 叛出/被逐剥离（再入准入降阶档）、U-146 判门门槛（学全本门
// 绝学——绝学清单即 sect-archive 的 routeTechniqueIds，不在此
// 重复声明）、U-148 自创绝技（多池来源/点数代价/加成封顶/
// 单独修炼点数）、U-181 卧底（目标宗门表：门名 + 其倾向功法、
// 功名需求、暴露概率与惩罚）、U-182 双身份（化名池/行事判定
// 难度/败露代价）、U-054 宗门重建教训加成档（重建次数→繁荣
// 加成%）、U-055 迁徙重建灵脉档（迁徙次数→新世洞府聚灵阵级
// 与随行灵石）、U-060 气运兑换表（结算期以本世所截气运兑换
// 带回主世界之物）、U-079 死亡间隙（按死亡次数解锁的守门人
// 对话与赠礼档）。结构红线在加载自检里逐项核。
const sectTurncoatSchema = z.strictObject({
  exile: z.strictObject({ demotePerRecord: num, demoteCap: num, expelPrestigeLoss: num }),
  createArt: z.strictObject({
    minPools: num, costPointsPerSource: num, bonusFactorPct: num, bonusCapPct: num,
    practiceGain: num, totalPoints: num, masteredStepPct: num, names: z.array(str).min(1),
  }),
  undercover: z.strictObject({
    meritNeed: num, meritPerWork: num, exposeChancePct: num, rewardContrib: num, exposePrestigeLoss: num,
    targets: z.array(z.strictObject({ sectId: str, sectName: str, techniqueId: str, text: str })).min(1),
  }),
  alias: z.strictObject({
    minRealmIdx: num, names: z.array(str).min(1), actDc: num, repGain: num,
    stonesBase: num, stonesPerRep: num, exposeChancePct: num, fameLossOnExpose: num,
  }),
  rebuild: z.strictObject({
    tiers: z.array(z.strictObject({ count: num, bonusPct: num, name: str })).min(1),
  }),
  migration: z.strictObject({
    tiers: z.array(z.strictObject({ count: num, caveLevel: num, stones: num, name: str, text: str })).min(1),
  }),
  fortune: z.strictObject({
    items: z.array(z.strictObject({
      id: str, name: str, kind: str, cost: num, amount: num, pillKind: z.string(), oreId: z.string(), text: str,
    })).min(1),
  }),
  deathGap: z.strictObject({
    dialogues: z.array(z.strictObject({ minDeaths: num, text: str })).min(1),
    gifts: z.array(z.strictObject({ minDeaths: num, kind: str, amount: num, text: str })),
  }),
});
export type SectTurncoatDef = z.infer<typeof sectTurncoatSchema>;
// 第 58 批血脉传承表 schema（content/bloodline.json）：U-030
// 血脉投胎（子嗣诞育代价/每世上限/道侣情谊门槛/后人在世世
// 数、血脉降生的继承面——随庄园等级的起始灵石/家族声望/名
// 望起步值）、U-036 血脉断绝（后人在世世数即断绝判据）、
// U-106 传人接力（人脉快照的情谊门槛/功法快照上限）、U-245
// 血脉延续约束（与 U-030/U-036 同表记账）。结构红线在加载
// 自检里逐项核。
const bloodlineSchema = z.strictObject({
  descendant: z.strictObject({
    costStones: num, maxPerLife: num, partnerBondMin: num, spanLives: num,
    specialties: z.array(str).min(1),
  }),
  inherit: z.strictObject({ stonesPerManorLevel: num, stonesCap: num, familyRepStart: num, fameStart: num }),
  relay: z.strictObject({ contactBondMin: num, maxTechniques: num }),
});
export type BloodlineDef = z.infer<typeof bloodlineSchema>;
// 第 59 批走火入魔分级表 schema（content/deviation.json）：
// U-601 走火入魔分轻重——走火既发之后按 heavyChancePct 分重
// 度：轻度 = 重伤（气血按 lightHpLossPct 折损、钳到至少留
// 1）+ 修为按 lightCultivationLossPct 折损 + 疗伤期 injury-
// Months 个月（期内不可修炼/突破，休整一次即闭关疗伤痊
// 愈）；重度仍按 Q12 魂飞魄散。U-602 抢救道具「定魂符」
// （talisman：坊市基准价/持有上限/救回后的气血与修为折
// 损）同表。结构红线在加载自检里逐项核。
const deviationSchema = z.strictObject({
  heavyChancePct: num, injuryMonths: num,
  lightHpLossPct: num, lightCultivationLossPct: num,
  talisman: z.strictObject({
    name: z.string(), basePrice: num, maxHeld: num,
    rescueHpPct: num, rescueCultivationLossPct: num,
  }),
});
export type DeviationDef = z.infer<typeof deviationSchema>;
// 第 61 批 U-615 战斗属性体系表 schema（content/combat-attrs.json）：
// 攻击/防御/速度/灵力四维战斗属性的折算权重一处维护——四维基础
// 取既有四维（战力/体魄/机缘/神识，法宝四维修正已由 applyArtifact-
// Bonus 烘进四维、功法加成经 techniqueLingPct 折灵力、精通经
// masteredAtkBonus 折攻击），境界按 realmPerAttr 逐境叠加，永久
// 属性池（permPool 的 might/guard/speed/spirit）逐维直加（在
// state.combatAttributesOf 里结算）。斗法判定本身仍走既有战力检
// 定（回合制迁移是 U-616/P2），本表只定属性面板的折算口径；
// 取值域红线在加载自检里逐项核（见下方 U-615 自检段）。
const combatAttrsSchema = z.strictObject({
  realmPerAttr: z.strictObject({ atk: num, def: num, spd: num, ling: num }),
  spdFortunePct: num, techniqueLingPct: num, masteredAtkBonus: num,
  lingCultPer: num, lingCultCap: num,
});
export type CombatAttrsDef = z.infer<typeof combatAttrsSchema>;
// U-421：高风险探索节点表 schema——触发概率/单世次数上限/抵押档
// 位/胜负基准难度/赢注倍率 + 三种节点皮（文案）；取值域与期望收
// 益红线在加载自检里逐项核（见下方 U-421 自检段）。
const gambleNodeSchema = z.strictObject({
  id: z.string(), title: z.string(), art: z.string(), desc: z.string(),
});
const gambleNodesSchema = z.strictObject({
  chancePct: num, maxPerLife: num, stakePcts: z.array(num), winDcBase: num, winRewardMult: num,
  nodes: z.array(gambleNodeSchema),
});
// U-422：遗藏随机埋点表 schema——察觉概率/线索档加成/挖掘难度
// 与斜率 + 逐地点模糊线索素材；覆盖（恰好全部地点）与「文案不
// 得含地点名」的防泄底红线在加载自检里逐项核。
const cacheClueSchema = z.strictObject({
  locationId: z.string(), region: z.string(), terrain: z.string(), feature: z.string(),
});
const cacheSitesSchema = z.strictObject({
  noticeChancePct: num, noticeBonusPerClueTier: num, digBaseDc: num, digDcPerRealm: num,
  clues: z.array(cacheClueSchema),
});
// U-423：亲手埋宝表 schema——埋宝成本（定稿双 0）与守宝傀儡的
// 强度标定参数（tier/might 的境界/地点两路斜率与封顶）。
const selfBuriedSchema = z.strictObject({
  buryMonths: num, buryActionPoints: num,
  guardianName: z.string(), guardianDesc: z.string(),
  guardianMightBase: num, guardianMightPerRealm: num,
  guardianTierPerRealm: num, guardianTierLocBonus: num,
  guardianTierLocBonusMinRealm: num, guardianTierMax: num,
});
// U-424：道蕴珠表 schema——封印上限比例、封印/寻回双侧成本
//（行动点/月数）与文案；取值域在加载自检里逐项核。
const daoyunBeadSchema = z.strictObject({
  beadName: z.string(), capPct: num,
  sealActionPoints: num, sealMonths: num,
  retrieveActionPoints: num, retrieveMonths: num,
  sealDesc: z.string(),
});
// U-608：细时钟耗时表 schema——monthsPerYear、八个动作耗时键（键
// 集由 strictObject 锁死，多键/缺键即拦）、逐目的地旅行月数（键
// 是地点 id、覆盖与取值范围在加载自检里逐项核）。
const timeCostsSchema = z.strictObject({
  monthsPerYear: num,
  costs: z.strictObject({
    cultivate: num, breakthrough: num, explore: num, rest: num,
    fight: num, craft: num, sectChore: num, social: num,
  }),
  travelMonths: z.record(z.string(), num),
});
// U-409：年度行动点表 schema——年度上限 + 九类动作耗点（键集由
// strictObject 锁死，多键/缺键即拦；取值范围与休整恒 0 的不死锁
// 口径在加载自检里逐项核）。
const actionPointsSchema = z.strictObject({
  annualCap: num,
  costs: z.strictObject({
    cultivate: num, breakthrough: num, explore: num, fight: num,
    craft: num, sectChore: num, social: num, travel: num, rest: num,
  }),
});
const reincarnationPointsSchema = z.strictObject({
  grantByGrade: z.strictObject({ S: num, A: num, B: num, C: num }),
  attrCostPerPoint: num, attrCapPerAttr: num, resetCost: num,
  boons: z.array(boonSchema),
  shardTiers: z.array(z.strictObject({ min: num, points: num })),
});
// U-482：副职熟练度表 schema——每次熟练度、四档等级（等级号/名
// 称/所需使用次数）与四门副职各自的破限奖励行（等级/名号/说明/
// 产量加成%）；键集由 strictObject 锁死（四门缺一多一即拦），等
// 级连续性、门槛递增与破限覆盖在加载自检里逐项核。
const craftLevelSchema = z.strictObject({ level: num, name: str, minUses: num });
const craftBreakthroughSchema = z.strictObject({ level: num, label: str, desc: str, yieldPct: num });
const craftKindSchema = z.strictObject({ label: str, breakthroughs: z.array(craftBreakthroughSchema) });
const craftSkillsSchema = z.strictObject({
  proficiencyPerUse: num,
  levels: z.array(craftLevelSchema),
  kinds: z.strictObject({
    alchemy: craftKindSchema, forge: craftKindSchema, farm: craftKindSchema, fish: craftKindSchema,
  }),
});
// 第 10 批副职联动表 schema（U-457/U-462/U-467/U-476/U-495）：阈值
// 单调性与取值域在加载自检里逐项核。
const craftLinksSchema = z.strictObject({
  synergyTiers: z.array(z.strictObject({ minTotalLevels: num, cultPct: num })),
  alchemyBreakthrough: z.array(z.strictObject({ level: num, bonus: num })),
  readinessPerLineBonus: num,
  caveCraftBonusPerLevel: num,
  caveAuraThreshold: num,
  caveAuraFullCultivation: num,
  timeTiers: z.array(z.strictObject({ minYears: num, yieldPct: num })),
});
// U-612/U-626：功法层数表 schema——每层点数/三路涨幅/精通档步长
// 与印记换算四参数，取值域（正整数、步长与既有 bonusPct 档位阶
// 梯同量级、起始占比 < 100）在加载自检里逐项核。
const techniqueMasterySchema = z.strictObject({
  pointsPerLayer: num,
  combatGain: num, cultivateGain: num, practiceGain: num,
  masteryBonusStepPct: num,
  imprintFloorGainPct: num, imprintFullGainPct: num,
  imprintFullStartPct: num, imprintDecayDivisor: num,
});
// U-464：锻造法宝表 schema——「矿石品阶—判定—法宝产出」表：7 阶
// 矿石（与 U-499 的 7 阶矿石口径对齐，artifactRealm 恒等于 tier，
// 即该阶矿石锻出门槛为该境界的法宝，产出在加载自检里核对法宝池）；
// dc 为该阶锻造的副职检定基准难度（Q34 副职 d60 结算，属性与天赋
// 加成走 SKILL_CHECKS.craft.forge 同一链）；stoneCost 为锻造另付的
// 灵石（先付、失败不退）；buyPrice 为坊市购矿基准价（实际价走
// Q17 shopPrice 按境界分档）；dropWeight 为探索掉落的相对权重；
// dropChancePct 为际遇办妥后拾得矿石的概率（百分点）。
// U-619：minCraftLevel / minRealm 为炼制双门槛——开炉炼制该阶法宝
// 须炼器熟练度等级（U-482 craft-skills.json 的等级口径）与角色境
// 界（realms 下标）同时达标，缺哪项入口明示哪项、服务端同步拦截。
const forgeTierSchema = z.strictObject({
  tier: num, id: str, name: str, artifactRealm: num,
  dc: num, stoneCost: num, buyPrice: num, dropWeight: num,
  minCraftLevel: num, minRealm: num,
});
const forgeSchema = z.strictObject({
  dropChancePct: num,
  tiers: z.array(forgeTierSchema),
});
// U-620：多途径获取表 schema——掉落池（法宝 + 相对权重）、宗门赐
// 宝行（位阶 / 法宝 / 折作 / 文案）、委托赠宝行（委托 / 法宝 / 折
// 作 / 文案）；引用存在性、概率/权重取值与不重复口径在加载自检
// 里逐项核。occupiedFallback 只许既有 Effect 键（与委托奖励同形）。
const artifactSourcesSchema = z.strictObject({
  exploreDrop: z.strictObject({
    chancePct: num,
    pool: z.array(z.strictObject({ artifactId: str, weight: num })),
    occupiedFallback: commissionRewardSchema,
  }),
  sectGrants: z.array(z.strictObject({ rankId: str, artifactId: str, occupiedFallback: commissionRewardSchema, text: str })),
  commissionGrants: z.array(z.strictObject({ commissionId: str, artifactId: str, occupiedFallback: commissionRewardSchema, text: str })),
});
// U-401：秘境配置表 schema——顶层两概率与典籍折点、逐界一行（地
// 点 / 丹药槽 / 典籍品阶 / 前置事件 / Boss 整行）；引用完整性与取
// 值域在加载自检里逐项核。
const secretRealmBossSchema = z.strictObject({
  id: str, name: str, intro: str,
  tier: num, might: num,
  legacyPoints: num, artifactMinRealm: num,
  occupiedFallback: commissionRewardSchema,
});
const secretRealmSchema = z.strictObject({
  locationId: str,
  pillId: z.enum(["heal", "cult", "brk"]), pillCount: num,
  techGrade: z.enum(["凡", "黄", "玄", "地", "天"]),
  preludeEventId: str,
  boss: secretRealmBossSchema,
});
const secretRealmsSchema = z.strictObject({
  slotChancePct: num, bossChancePct: num, techFallbackLegacyPoints: num,
  realms: z.array(secretRealmSchema),
});
// U-425：遗府探秘表 schema——顶层呈现概率/难度境界斜率/高档胜
// 势门槛 + 逐遗府一行（地点/标题/前辈名号/配图/叙事/基准难度/
// 传承品阶/珍宝通道）；珍宝通道为判别联合（pill 现成丹药 /
// artifact 该档法宝），引用完整性与取值域在加载自检里逐项核。
const relicTreasureSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("pill"), pillId: z.enum(["heal", "cult", "brk"]), pillCount: num }),
  z.strictObject({ kind: z.literal("artifact"), artifactMinRealm: num, occupiedFallback: commissionRewardSchema }),
]);
const relicSiteSchema = z.strictObject({
  locationId: str, title: str, predecessor: str, art: str, desc: str,
  dcBase: num, techGrade: z.enum(["凡", "黄", "玄", "地", "天"]),
  treasure: relicTreasureSchema,
});
const relicSitesSchema = z.strictObject({
  chancePct: num, dcPerRealm: num, highMargin: num,
  sites: z.array(relicSiteSchema),
});
// U-426：前人洞府奇遇表 schema——触发概率/难度境界斜率/每世因
// 果上限/三类因果的业力定值 + 奇遇皮（洞府形态/前辈名号/叙事/
// 基准难度）+ 因果池（性质 恩/债/仇 + 缘由文案，{name} 为前辈
// 名号占位）+ 遗物奖励通道参数（稀有丹药/材料数量、法宝槽占
// 时折作）；取值域与池完整性在加载自检里逐项核。
const caveSkinSchema = z.strictObject({
  id: z.string(), title: z.string(), art: z.string(), predecessor: z.string(), desc: z.string(), dcBase: num,
});
const caveKarmaSchema = z.strictObject({
  kind: z.enum(["恩", "债", "仇"]), reason: z.string(),
});
const caveEncountersSchema = z.strictObject({
  chancePct: num, dcPerRealm: num, maxKarmaPerLife: num,
  karmaByKind: z.strictObject({ "恩": num, "债": num, "仇": num }),
  skins: z.array(caveSkinSchema),
  karmaPool: z.array(caveKarmaSchema),
  reward: z.strictObject({ pillId: z.enum(["heal", "cult", "brk"]), pillCount: num, oreCount: num, occupiedFallback: commissionRewardSchema }),
});
// U-427：非人转世形态表 schema——顶层非人世触发概率/形态事
// 件呈现概率/难度境界斜率 + 逐形态一行（id/名/叙事/四维倾斜/
// 寿元倍率/倾斜文案/专属事件池）；专属事件 = 标题/配图/叙事/
// 行动文案/检定属性/基准难度/成败文案/成功奖励（既有 Effect
// 通道的灵石/修为/业力子集）。取值域与池完整性在加载自检里
// 逐项核（每形至少 4 个事件等）。
const formEventRewardSchema = z.strictObject({
  cult: num.optional(), stones: num.optional(), karma: num.optional(),
});
const formEventSchema = z.strictObject({
  id: z.string(), title: z.string(), art: z.string(), desc: z.string(),
  actLabel: z.string(), attr: z.enum(["might", "sense", "fortune", "body"]),
  dcBase: num, winText: z.string(), failText: z.string(), reward: formEventRewardSchema,
});
const formDefSchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(), tiltText: z.string(),
  attrDelta: z.strictObject({ might: num, sense: num, fortune: num, body: num }),
  lifespanMult: num,
  events: z.array(formEventSchema),
});
const formsSchema = z.strictObject({
  chancePct: num, eventChancePct: num, dcPerRealm: num,
  forms: z.array(formDefSchema),
});
// U-434：轮回心态表 schema——顶层心态际遇呈现概率/难度境界斜
// 率 + 逐档一行（id/名/起始世数/语气/档位叙事/专属事件子池）；
// 专属事件与形态事件同形（标题/配图/叙事/行动文案/检定属性/
// 基准难度/成败文案/成功奖励——既有 Effect 通道的灵石/修为/
// 业力子集）。档位衔接（首档 minLife 1、严格递增）、基础档池
// 必须为空（基础池即既有全池）、后两档每池至少 6 个事件等硬
// 口径在加载自检里逐项核。
const mindsetEventSchema = z.strictObject({
  id: z.string(), title: z.string(), art: z.string(), desc: z.string(),
  actLabel: z.string(), attr: z.enum(["might", "sense", "fortune", "body"]),
  dcBase: num, winText: z.string(), failText: z.string(), reward: formEventRewardSchema,
});
const mindsetTierSchema = z.strictObject({
  id: z.string(), name: z.string(), minLife: num, tone: z.string(), desc: z.string(),
  events: z.array(mindsetEventSchema),
});
const mindsetsSchema = z.strictObject({
  chancePct: num, dcPerRealm: num,
  tiers: z.array(mindsetTierSchema),
});
// U-436：开辟新灵脉/新绿洲据点表 schema——顶层呈现概率/境界
// 斜率/据点上限/年度产出（灵石定额 + 矿石件数）+ 逐适用地点一
// 行（地点/配图/判定基准/呈现叙事/成败文案/据点名对池）；适用
// 地点覆盖（恰为沉沙古城/北境雪原/万兽山脉三处边荒地）、名对
// 唯一与数值红线在加载自检里逐项核。
const strongholdNameSchema = z.strictObject({
  veinName: z.string(), oasisName: z.string(),
});
const strongholdSiteSchema = z.strictObject({
  locationId: z.string(), art: z.string(), dcBase: num,
  desc: z.string(), winText: z.string(), failText: z.string(),
  names: z.array(strongholdNameSchema),
});
const strongholdsSchema = z.strictObject({
  chancePct: num, dcPerRealm: num, maxStrongholds: num,
  stonesPerYear: num, orePerYear: num, title: z.string(),
  sites: z.array(strongholdSiteSchema),
});
// U-428：险地传承争夺表 schema——顶层呈现概率/争夺者强度标定
// （基准战力 + 每境增量）/两件传承的引用（天阶功法 id / 帝兵
// 法宝 id）/无灵根折点与法宝槽占折作 + 逐高危区一行（地点 /
// 争夺者名号 / 配图 / 出场叙事）；覆盖（恰为 U-420 高危五区）、
// 引用与「顶格」口径（功法须天阶、法宝门槛须全池最高）在加载
// 自检里逐项核。
const heritageZoneSchema = z.strictObject({
  locationId: z.string(), rivalName: z.string(), art: z.string(), intro: z.string(),
});
const heritageContestSchema = z.strictObject({
  chancePct: num, rivalMightBase: num, rivalMightPerRealm: num,
  techniqueId: z.string(), artifactId: z.string(),
  techFallbackLegacyPoints: num, occupiedFallback: commissionRewardSchema,
  zones: z.array(heritageZoneSchema),
});
// U-429：奇物改命表 schema——顶层呈现概率/修炼加成（全池统
// 一「一档」，不逐件配数值）+ 奇物池逐件一行（id/名号/配图/
// 体质名/现世叙事/融入体质文案）；池规模（恰 3 件）与加成红
// 线（[5, 15] 的「一档」口径）在加载自检里逐项核。
const wonderItemSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(), constitution: z.string(), desc: z.string(), fuseText: z.string(),
});
const wondersSchema = z.strictObject({
  chancePct: num, cultivateBonusPct: num,
  items: z.array(wonderItemSchema),
});
// U-442：观摩灵宝表 schema——顶层呈现概率/难度标定（基准难
// 度 + 每档差距增量）/全满层折修为量 + 灵宝池逐件一行
//（id/名号/配图/档位/现世叙事/顿悟文案）；池规模（恰 4
// 件）与数值红线在加载自检里逐项核。
const spiritTreasureItemSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(), tier: num, desc: z.string(), insightText: z.string(),
});
const spiritTreasuresSchema = z.strictObject({
  chancePct: num, dcBase: num, dcPerGap: num, fallbackCultivation: num,
  items: z.array(spiritTreasureItemSchema),
});
// U-430：猎杀夺宝表 schema——顶层呈现概率/已学宝术遗种的再
// 现权重（百分比）+ 遗种池逐种一行（id/名号/配图/出没地点倾
// 向/出场叙事/强度标定（基准战力 + 每境增量）/宝骨（材料 id
// 与名号）/宝术（名号/说明/效果文案/修正通道/数值））；池规
// 模（至少 4 种）、覆盖（高危五区每区至少一种出没）、引用与
// 宝术数值红线在加载自检里逐项核。
const huntBaoshuSchema = z.strictObject({
  name: z.string(), desc: z.string(), effectText: z.string(),
  channel: z.enum(["combatBonus", "cultivatePct", "restHealPct"]), value: num,
});
const huntSpeciesSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(), intro: z.string(),
  locationIds: z.array(z.string()),
  mightBase: num, mightPerRealm: num,
  boneId: z.string(), boneName: z.string(),
  baoshu: huntBaoshuSchema,
});
const huntBeastsSchema = z.strictObject({
  chancePct: num, learnedWeightPct: num,
  species: z.array(huntSpeciesSchema),
});
// U-437：借势/虚张声势表 schema——顶层呈现概率/宗门声望换算
// （每 sectBonusPer 点声望 +1 判定修正、封顶 sectBonusCap）/
// 借势成功声望增量/借势失败声望扣减/借势判定难度标定（基准
// + 每境增量）+ 三个皮逐皮一行（id/皮名/配图/出场叙事/对头
// 名号/对头配档：基准战力 + 每境增量）；皮数量（恰 3）、换
// 算与难度数值红线在加载自检里逐项核。
const bluffSkinSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(), intro: z.string(),
  foeName: z.string(),
  mightBase: num, mightPerRealm: num,
});
const bluffEncountersSchema = z.strictObject({
  chancePct: num,
  sectBonusPer: num, sectBonusCap: num,
  successSectGain: num, failSectLoss: num,
  bluffDcBase: num, bluffDcPerRealm: num,
  skins: z.array(bluffSkinSchema),
});
// U-438：百年妖兽之乱表 schema——周期（periodYears 年一
// 轮）/预警年（warnYearInCycle，周期内第几年出预警）/备战
// 三动作代价（捐灵石 / 差事加练的月数与行动点成本键 / 加
// 固城防的灵石与月数）/备战难度修正（每次 prepModifierPer、
// 至多 prepMax 次、封顶 prepModifierCap）/固守判定难度标定
// （基准 + 每境增量）/妖潮敌手配档（名号 + 基准战力 + 每
// 境增量）/三分支结算数值（成功声望/灵石、失败声望/灵石/
// 气血、疏散灵石）；数值红线在加载自检里逐项核。
const beastTideSchema = z.strictObject({
  periodYears: num, warnYearInCycle: num,
  prepMax: num, prepModifierPer: num, prepModifierCap: num,
  prepDonateStones: num,
  prepDrillMonths: num, prepDrillActionPointKey: z.string(),
  prepFortifyStones: num, prepFortifyMonths: num,
  holdDcBase: num, holdDcPerRealm: num,
  foeName: z.string(), foeMightBase: num, foeMightPerRealm: num,
  successSectGain: num, successStones: num,
  failSectLoss: num, failStonesLoss: num, failHpLoss: num,
  evacuateStonesLoss: num,
});
// U-439：时代事件表 schema——触发概率（降生整世掷一次）/
// 全局倍率（单档）/两皮抽皮权重/潮汐皮的突破难度档步与
// 走火概率倍率及封顶/遗迹皮的探索难度档步、敌手档步与
// 掉落概率倍率 + 两皮逐皮一行（id/名号/降生叙事/效果说
// 明）；倍率与概率红线在加载自检里逐项核（倍率必须恰为
// 定夺的 1.5、概率必须恰为 30、权重必须相等——改口径先
// 改定夺再改表，自检不许放行第二种数值）。
const eraDefSchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(), effectText: z.string(),
});
const eraEventsSchema = z.strictObject({
  chancePct: num, multiplier: num,
  tideWeight: num, ruinsWeight: num,
  tideBreakthroughDcStep: num, tideBackfireMult: num, tideBackfireCap: num,
  ruinsExploreDcStep: num, ruinsEnemyTierStep: num, dropChanceMult: num,
  eras: z.array(eraDefSchema),
});
// U-440：跨轮回量劫链表 schema——顶层呈现概率/难度标定
//（基准 + 每档差距增量）/参与成功传承点/参与修为量级
//（基准 + 每境增量）/参与失败气血折损/旁观修为比例/周
// 期完成奖励 + 四环逐环一行（id/名称/配图/档位/现世叙
// 事/参与成功文案/参与失败文案/旁观文案）；四环固定顺
// 序与数值定夺在加载自检里逐项锁死。
const calamityRingSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(), tier: num,
  desc: z.string(), joinText: z.string(), failText: z.string(), watchText: z.string(),
});
const calamityChainSchema = z.strictObject({
  chancePct: num, dcBase: num, dcPerGap: num,
  joinLegacyPoints: num,
  cultivationBase: num, cultivationPerRealm: num,
  failHpLoss: num, watchCultivationPct: num,
  cycleLegacyPoints: num,
  rings: z.array(calamityRingSchema),
});
// U-441 避劫事件表 schema（按已递交草稿口径执行）：顶层呈现
// 概率 / 难度基准与境界斜率 / 失败轻伤 / 三档固定奖励（灵石 /
// 材料矿石 / 前世线索碎片，躲过后种子三选一）+ 劫皮池（每皮带
// 配图 / 叙事 / 躲过文案 / 受伤文案）；数值红线与池规模在加载
// 自检里逐项锁死。
const calamityDodgeSkinSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(),
  desc: z.string(), okText: z.string(), failText: z.string(),
});
const calamityDodgeSchema = z.strictObject({
  chancePct: num, dcBase: num, dcDropPerRealm: num, dcMin: num,
  failHpLoss: num,
  rewardStones: num, rewardOreCount: num, rewardShard: num,
  skins: z.array(calamityDodgeSkinSchema),
});
// U-387 碎片化刷图收菜表 schema：耗时（月）/ 判定难度基准与
// 境界斜率 / 固定产出（灵石小额，或矿石，或丹药——种子三选
// 一）；刷图不设衰减（U-386 明文分开管），红线在加载自检锁。
const sweepSchema = z.strictObject({
  months: num, dcBase: num, dcDropPerRealm: num, dcMin: num,
  rewardStones: num, rewardOreCount: num,
});
// U-386 同地点收益衰减四档表 schema：本周在同一地点的探索
// 次数决定的收益保留比例（百分数）——第 1 次 100%、第 2 次
// 60%、第 3 次 35%、第 4 次起 15%，四档逐字锁死在加载自检。
const yieldDecaySchema = z.strictObject({
  tiersPct: z.array(num),
});
// U-431：跨世旁观大事件表 schema——顶层呈现概率 + 传说池逐
// 则一行（id/名号/配图/旁观之身/旁观视角叙事/后世回响句/两
// 个见证抉择，每抉择带抉择文案与可选小额感悟收益——收益只
// 许既有通道 cult/stones/karma，红线在加载自检里逐项核）。
const legendChoiceSchema = z.strictObject({
  label: z.string(), resultText: z.string(),
  reward: z.strictObject({ cult: num, stones: num, karma: num }).partial().optional(),
});
const legendSchema = z.strictObject({
  id: z.string(), name: z.string(), art: z.string(), witnessForm: z.string(),
  desc: z.string(), echoText: z.string(),
  choices: z.array(legendChoiceSchema),
});
const legendsSchema = z.strictObject({
  chancePct: num,
  legends: z.array(legendSchema),
});
// U-432：借尸转生表 schema——顶层基础呈现概率/二档（逝者身份）
// 概率 + 高权重地点名单（古战场类：镇魔关/沉沙古城/黄泉鬼域，
// 逐处概率）+ 一档（无主尸身）的中档出身池 + 二档具名身份池
// （名号/固定出身/起始灵石附带/来历叙事）；池规模、出身引用
// 与数值红线在加载自检里逐项核。
const corpseIdentitySchema = z.strictObject({
  id: z.string(), name: z.string(), origin: z.string(), bonusStones: num, desc: z.string(),
});
const corpseZoneSchema = z.strictObject({
  locationId: z.string(), chancePct: num,
});
const corpseRebirthSchema = z.strictObject({
  baseChancePct: num, identityChancePct: num,
  corpseArt: z.string(), corpseTitle: z.string(), corpseDesc: z.string(),
  identityArt: z.string(), identityTitle: z.string(), identityDesc: z.string(),
  zones: z.array(corpseZoneSchema),
  midOrigins: z.array(z.string()),
  identities: z.array(corpseIdentitySchema),
});
// U-433：寿元回溯表 schema——能力键（为 U-435 预留）/呈现
// 概率/机会上限/寿元定额（年与月双写、加载自检锁死换算）/
// 无遗藏兜底灵石 + 逐 NPC 一行回溯档案（所擅功法引用/隐
// 藏关系标记/一生片段）；覆盖（恰好全部 NPC）、引用与数
// 值红线在加载自检里逐项核。
const retroProfileSchema = z.strictObject({
  npcId: z.string(), techniqueId: z.string(), hiddenMark: z.string(), life: z.string(),
});
const retrocognitionSchema = z.strictObject({
  abilityKey: z.string(), unlockAgeYears: num, awakenLog: z.string(), awakenLogRebirth: z.string(),
  chancePct: num, maxChances: num,
  costYears: num, costMonths: num, fallbackStones: num,
  art: z.string(), title: z.string(), presentDesc: z.string(),
  profiles: z.array(retroProfileSchema),
});
export interface ForgeTierDef { tier: number; id: string; name: string; artifactRealm: number; dc: number; stoneCost: number; buyPrice: number; dropWeight: number; minCraftLevel: number; minRealm: number }
export interface ForgeDef { dropChancePct: number; tiers: ForgeTierDef[] }
// U-620：本命法宝多途径获取配置表（来源 Q40，2026-11-16 第十一轮
// 定夺）——炼制（U-464/U-619）之外新增三条获取途径，全部进本表、
// 不凭空发宝：
// - exploreDrop 探索事件掉落：际遇办妥后按 chancePct 掷一次（与
//   U-396 残页、U-464 矿石并列的额外一掷），命中按 pool 权重从同
//   一 28 件法宝池里抽一件；
// - sectGrants 宗门赐宝：晋升到配置位阶时宗门赐下定死的一件；
// - commissionGrants 委托赠宝：配置内的委托结算时委托人额外赠
//   下定死的一件（委托原有奖励一字不改，赠宝是额外一层）。
// 三条途径共用 U-391 签到法宝的赋予口径：本命法宝槽空着才认主
// （走 grantArtifact 统一入口，U-618 门槛对齐——未达门槛封存、
// 达门槛生效）；槽已占则不替换，按各自 occupiedFallback（既有
// Effect）折作结算。签到（U-391）与遗藏（U-393 线索/取回）的既
// 有奖励口径不在本表、不动。text 为赐宝/赠宝的叙事文案（日志用）。
export interface ArtifactDropEntryDef { artifactId: string; weight: number }
export interface ArtifactSectGrantDef { rankId: string; artifactId: string; occupiedFallback: Effect; text: string }
export interface ArtifactCommissionGrantDef { commissionId: string; artifactId: string; occupiedFallback: Effect; text: string }
export interface ArtifactSourcesDef {
  exploreDrop: { chancePct: number; pool: ArtifactDropEntryDef[]; occupiedFallback: Effect };
  sectGrants: ArtifactSectGrantDef[];
  commissionGrants: ArtifactCommissionGrantDef[];
}
// U-401 秘境探索配置表（来源 A-54《道途》，2026-11-20 用户定夺）：
// 三界秘境是三个新增地点（沉沙古城 / 蓬莱洞天 / 黄泉鬼域，地点本
// 体在 locations.json、门槛走既有 locUnlocked），本表只定秘境专属
// 的三类固定掉落槽与隐藏 Boss，数值只在本表一处维护
// （content/secret-realms.json）：
// - slotChancePct：丹药/典籍两槽各自的触发概率（百分点）——在该
//   地点探索时逐槽掷一次，命中即替代普通事件触发、领完本世该槽
//   为空（状态存角色 secretRealms 字段、本世制、轮回重置）；
// - pillId/pillCount：丹药槽给的现成丹药（shop.json 三丹之一，按
//   界档位递增：人间回春 / 洞天聚气 / 地府破境）与数量，不新造丹；
// - techGrade：典籍槽的功法品阶（人间黄 / 洞天玄 / 地府地阶）——
//   保底学会一门该品阶未学功法；该品阶已全学会、或无灵根角色遇
//   引气类不可学时，折给 techFallbackLegacyPoints 点传承点；
// - preludeEventId：Boss 专属前置事件（该地点事件池里的一条，本
//   世触发过后 Boss 才可能现身）；bossChancePct 为前置已触发后
//   每次探索的现身概率（百分点）；boss 的 tier/might 走既有斗法
//   难度口径（combatDcFor），打赢给 legacyPoints 点传承点 + 一件
//   artifactMinRealm 档的未持有法宝（无合适法宝或槽已占时按
//   occupiedFallback 折作），败北可再战、打赢本世槽空。
export interface SecretRealmBossDef {
  id: string; name: string; intro: string;
  tier: number; might: number;
  legacyPoints: number; artifactMinRealm: number;
  occupiedFallback: Effect;
}
export interface SecretRealmDef {
  locationId: string;
  pillId: "heal" | "cult" | "brk"; pillCount: number;
  techGrade: TechGrade;
  preludeEventId: string;
  boss: SecretRealmBossDef;
}
export interface SecretRealmsDef {
  slotChancePct: number;
  bossChancePct: number;
  techFallbackLegacyPoints: number;
  realms: SecretRealmDef[];
}
// U-425 遗府探秘配置表（计划原文：遗府为固定地点事件，触发一次
// 判定，成功得珍宝或功法传承其一；遗府每世只可探秘一次；相关项
// U-426、U-422。计划原文的 d150 口径按已定 Q34 统一改走探索 d80
// 判定链）：三处现有地点钉为遗府所在（古刹 / 听涛洞府 / 沉沙古
// 城，名单只在本表 content/relic-sites.json 一处维护）——前辈仙
// 友轮回转世时遗落的仙缘珍宝与功法传承沉睡于此。与 U-426 严格
// 区分：U-426 是随机洞府奇遇 + 因果，本项是固定地点 + 珍宝/传
// 承；与 U-401 三界秘境同在沉沙古城也不冲突（秘境是固定掉落槽
// + Boss，遗府是一次性探秘判定，两套状态分开记账）。
// - chancePct：在遗府地点探索时，本世未探过的遗府以此概率呈
//   现为「遗府探秘」待决事件（走既有事件弹窗）；呈现不计次——
//   暂且退去不算探过、遗府仍会在后续探索里再现；
// - 每处遗府每世限探一次：探秘判定一旦掷出（成败均算），该处
//   本世就此封府、不再呈现（状态存角色 relicSites 字段、本世
//   制、轮回重置；地点卡与事件文案可查探没探过、探得如何）；
// - 一次 Q34 探索 d80 判定（机缘检定，难度 = dcBase + dcPer-
//   Realm × 境界序号，Q34 相对差距：前辈的封印随探者境界同步
//   缄深）：失败无奖、只留叙事与日志；成功得奖——奖励二选一
//   由判定档位决定：胜势（归一化 scaledMargin）≥ highMargin
//   为高档，得功法传承（按 U-401 典籍口径保底学会一门该遗府
//   品阶 techGrade 的未学功法，该品阶已全学会或无灵根不可学
//   时折传承点，与秘境典籍同口径同折点数）；胜势未及门槛为
//   低档，得仙缘珍宝（treasure 通道：pill = 现成稀有丹药、
//   artifact = 该档未持有法宝——皆走既有奖励通道，不新造物品
//   体系）。
export type RelicTreasureDef =
  | { kind: "pill"; pillId: "heal" | "cult" | "brk"; pillCount: number }
  | { kind: "artifact"; artifactMinRealm: number; occupiedFallback: Effect };
export interface RelicSiteDef {
  locationId: string; title: string; predecessor: string; art: string; desc: string;
  dcBase: number; techGrade: TechGrade;
  treasure: RelicTreasureDef;
}
export interface RelicSitesDef {
  chancePct: number; dcPerRealm: number; highMargin: number;
  sites: RelicSiteDef[];
}
// U-426 前人洞府奇遇配置表（计划原文：探索到古洞触发奇遇，有
// 缘者得之（一次判定），得遗物并附带前人因果一条记入因果清
// 单；计划原文的 d150 口径按已定 Q34 统一改走探索 d80 判定
// 链）：与 U-425 严格区分——本项是全图随机奇遇（不钉地点）、
// 奖励为遗物 + 前人因果；U-425 是固定地点遗府、奖励为珍宝 /
// 功法传承。目标模式自主口径（2026-11-23 施工定，用户事后可
// 否决）：
// - chancePct：任意地点探索时以此低概率呈现一桩洞府奇遇（走
//   既有待决弹窗），触发位置在秘境/致命际遇/赌博节点/遗府探
//   秘落空之后、密度/路线之前，与 U-425 在其地点互不占用呈
//   现位（一支落空才轮到下一支）；
// - 洞府皮 3 种（无名古洞 / 沉潭遗龛 / 断崖石室），呈现时等
//   权抽一；事件内一次 Q34 探索 d80 判定（机缘检定，难度 =
//   皮 dcBase + dcPerRealm × 境界序号，Q34 相对差距）：成功
//   得前人遗物（既有高价值奖励通道三选一：该档法宝 / 稀有
//   丹药 / 该档材料，种子抽定，不新造物品）并同时记入一条
//   「前人因果」；失败无奖无因果、只留叙事；
// - 前人因果是活条目：对象 = 该洞府前辈名号、缘由 = 因果池
//   文案（{name} 替换为前辈名号）、性质 = 恩/债/仇（因果池
//   等权抽定），记入跨世因果清单（GameState.karmaLedger，轮
//   回不清零、因果界面可查）；因果的数值后果只走既有业力通
//   道（karmaByKind 定值经 applyEffects 落账，后续结算——突
//   破业力加成、轮回残片——全沿既有因果系统规则，不另造结
//   算）；
// - 防刷闸门：每世经此得因果的次数上限 maxKarmaPerLife（呈
//   现不计数、成功记因果才计数），达上限后本世不再呈现（不
//   是「只给遗物」——汇报口径已定：取不再呈现）；轮回开新
//   世计数归零（角色 caveKarmaCount 字段）。
export type CaveKarmaKind = "恩" | "债" | "仇";
export interface CaveSkinDef {
  id: string; title: string; art: string; predecessor: string; desc: string; dcBase: number;
}
export interface CaveKarmaDef { kind: CaveKarmaKind; reason: string }
export interface CaveEncountersDef {
  chancePct: number; dcPerRealm: number; maxKarmaPerLife: number;
  karmaByKind: Record<CaveKarmaKind, number>;
  skins: CaveSkinDef[];
  karmaPool: CaveKarmaDef[];
  reward: { pillId: "heal" | "cult" | "brk"; pillCount: number; oreCount: number; occupiedFallback: Effect };
}
// U-427：非人转世一世（计划原文：某一世随机以灵体、动物、植
// 物等非人形态开局，形态决定该世可触发的事件子池与资源获取
// 方式；形态只影响本世，不改九境与修为折损）。口径（2026-11-23
// 目标模式自主口径）：
// - 触发点只在轮回降生（reincarnate）：第一世恒人形（保新手
//   开局），第二世起每世按 chancePct（8%，克制低概率）掷一次
//   （种子流 birth-form），命中后自形态池等权抽一形（种子流
//   birth-form-pick）；未命中即人形。形态只存本世（角色
//   formId），死亡照常轮回、下一世重新掷，默认人形；
// - 形态修正只走既有通道：四维倾斜在降生时叠加到灵根四维上
//   （与命格 applyDestiny 同口径钳制 ≥1）；寿元倾斜 = 寿元上
//   限倍率，降生时与升境刷新寿元当刻（ascendAfterBreakthrough
//   的换境分支，与天赋天生寿长同挂点）叠乘，不另造寿元系统；
// - 每形配专属事件子池（本表 events，每形至少 4 个，加载自检
//   把关）：仅该形态的世、探索时按 eventChancePct 呈现（见
//   actions-play 的 maybePresentFormEvent），结算走 Q34 探索
//   d80 + 既有 applyEffects 奖励通道，失败无奖无惩（与 U-426
//   洞府奇遇同口径）；人形世永不呈现（守卫先看形态）；
// - 其余全部系统（九境、突破、渡劫、轮回结算、记忆规则）与
//   人形世完全一致，本表不引用、不改动。
export interface FormEventDef {
  id: string; title: string; art: string; desc: string;
  actLabel: string; attr: "might" | "sense" | "fortune" | "body";
  dcBase: number; winText: string; failText: string;
  reward: { cult?: number; stones?: number; karma?: number };
}
export interface FormDef {
  id: string; name: string; desc: string; tiltText: string;
  attrDelta: { might: number; sense: number; fortune: number; body: number };
  lifespanMult: number;
  events: FormEventDef[];
}
export interface FormsDef {
  chancePct: number; eventChancePct: number; dcPerRealm: number;
  forms: FormDef[];
}
// U-434 轮回心态配置表（计划原文：按累计轮回次数解锁不同心态
// 与事件池——三世后解锁「试探」类事件、十世后解锁「掀翻」类事
// 件；心态只做事件池解锁条件与文本语气，不改判定数值）：
// - 三档按当前世数（lifeNo，累计轮回口径）划分：1–2 世「谨言
//   慎行」（基础档，专属池为空——探索所遇即既有全池）、3–9 世
//   「试探」、10 世起「掀翻」；第 N 世达成当世即解锁（世数取
//   character.lifeNo 现算，不落存档字段，旧存档零迁移）；
// - 后两档各配一个专属事件子池（每池 6 个，加载自检把关）：
//   试探池语气为试水/挑衅/打探，掀翻池为掀桌/夺权/镇压；子池
//   解锁为累计制——已解锁档的事件不因升档退出抽取（掀翻世同
//   样能遇试探池事件），未解锁档的事件绝不进入抽取（呈现守
//   卫先按世数算可抽池，池为空连骰都不掷，见 actions-play 的
//   maybePresentMindsetEvent）；
// - 心态不改任何既有事件的判定与数值：子池事件自身走与形态
//   事件同一条结算链（Q34 探索 d80 + 既有 applyEffects 奖励通
//   道，成功发奖、失败无奖无惩），难度只由事件基准 + 境界斜
//   率决定，与心态档位无关。
export interface MindsetEventDef {
  id: string; title: string; art: string; desc: string;
  actLabel: string; attr: "might" | "sense" | "fortune" | "body";
  dcBase: number; winText: string; failText: string;
  reward: { cult?: number; stones?: number; karma?: number };
}
export interface MindsetTierDef {
  id: string; name: string; minLife: number; tone: string; desc: string;
  events: MindsetEventDef[];
}
export interface MindsetsDef {
  chancePct: number; dcPerRealm: number;
  tiers: MindsetTierDef[];
}
// U-436 开辟新灵脉/新绿洲据点配置表（计划原文：探索事件加入
// 「开辟新灵脉/新绿洲据点」，一次判定定成败——原文 d150，按
// 全批口径走 Q34 探索判定链；成功后多一处稳定产出（每周期固
// 定灵石/材料）；据点数量上限三处；相关项 U-385）：
// - 呈现地点限荒漠/边荒类地点（sites 逐地一行：沉沙古城 / 北
//   境雪原 / 万兽山脉，配置可调）——只在这些地点探索时按
//   chancePct（10%）呈现为待决事件走既有弹窗，其余地点连骰
//   都不掷；据点已达上限（maxStrongholds 3 处）后不再呈现；
// - 呈现不结算：待决里恒有「暂且放弃」（不掷骰、无得失、不
//   计——灵脉还在原地，本世仍可再遇）；选「开辟据点」掷一
//   次 Q34 探索 d80（机缘检定，难度 = 地点 dcBase + dcPer-
//   Realm × 境界序号，Q34 相对差距）定成败——失败只留叙事
//   与日志（不开辟、无产出、无额外重罚）；成功在当前地点
//   落一处据点（据点名按地点风味自 names 池抽一对：灵脉名 +
//   绿洲名，落盘进角色 strongholds）；
// - 产出周期对齐既有年度节拍：与 U-409 行动点回满、U-410 年
//   度事件挂同一跨年信号（advanceMonths）——每跨一年，每处
//   据点产 stonesPerYear 灵石（15）+ orePerYear 件随机矿石
//   （1 件，按 forge.json 的 dropWeight 加权、走既有材料通
//   道 ores），直入账并逐处写日志（见 state.ts 的 settle-
//   StrongholdYear）；
// - 据点归玩家名下（不要求已入宗门；计划文案的「宗门产出」
//   以玩家据点口径落地）；据点为本世资产——轮回清空（降生
//   构造点给空表），旧存档缺失补空表（从未开辟过，与新世
//   同口径，不凭空发据点）。
export interface StrongholdNameDef { veinName: string; oasisName: string }
export interface StrongholdSiteDef {
  locationId: string; art: string; dcBase: number;
  desc: string; winText: string; failText: string;
  names: StrongholdNameDef[];
}
export interface StrongholdsDef {
  chancePct: number; dcPerRealm: number; maxStrongholds: number;
  stonesPerYear: number; orePerYear: number; title: string;
  sites: StrongholdSiteDef[];
}
// U-428 险地传承争夺配置表（计划原文：探索险地触发传承争夺事
// 件，须与敌对修士/NPC 争夺——一次斗法对抗，胜者得九秘、帝兵
// 级传承其一；争夺事件每世只出现一次）：
// - 入口按 U-417 解锁表（realm-unlocks.json 的 peril_heritage
//   行，minRealm 3 元婴）——未达元婴不呈现、服务端同口径拦截
//   （maybePresentHeritageContest 先查 entryUnlockedFor）；
// - 呈现地点 = U-420 高危五区（peril-zones.json 名单，本表
//   zones 逐区一行：争夺者名号 / 配图 / 出场叙事），探索时按
//   chancePct（5%，低概率）呈现，走既有待决弹窗；
// - 呈现不计次：待决里恒有「退避离开」（不掷骰、无损、不计
//   次）；一旦应战即计入「每世一次」（角色 heritageState 置
//   contested，见 state.ts）——与一名敌对修士走 Q34 斗法链
//   （resolveFight 本体）对抗：争夺者强度按相对差距标定
//   （tier = 争夺者境界 = 玩家当前境界、might = rivalMight-
//   Base + rivalMightPerRealm × 境界序号），量级略高于同档普
//   通敌手（元婴档 dc 162 vs 同档普通敌手最高 154、禁地 Boss
//   156），境界高了争夺者同步变强，不会随升境变 trivial；
// - 胜则二选一夺传承（再摆一桩抉择待决事件）：「九秘」= 一门
//   独特高阶功法（techniqueId 指向 techniques.json 的天阶功
//   法，走既有功法系统与知识图鉴——学会设为当前修习、图鉴收
//   录；无灵根遇引气类学不了时按 U-627 硬分流折传承点 tech-
//   FallbackLegacyPoints）；「帝兵」= 一件顶级法宝（artifact-
//   Id 指向 artifacts.json 的帝兵，走既有 settleArtifactGrant
//   口径——槽空认主、U-618 门槛封存/解封，门槛为全池最高档
//   渡劫境；槽已占时按 occupiedFallback 折作灵石）；
// - 败则传承被对方夺走、本世不再出现：只留叙事与一条因果
//   （跨世因果清单记一条「仇」，对象 = 争夺者）与日志，不额
//   外重罚（斗法败北本身的伤势按斗法链既有口径，那是斗法本
//   体、不是额外惩罚）；
// - 争夺状态存档（character.heritageState："" 未争 / contested
//   已应战待夺 / won 已夺得 / lost 已被夺走），轮回重置。
export interface HeritageZoneDef {
  locationId: string; rivalName: string; art: string; intro: string;
}
export interface HeritageContestDef {
  chancePct: number; rivalMightBase: number; rivalMightPerRealm: number;
  techniqueId: string; artifactId: string;
  techFallbackLegacyPoints: number; occupiedFallback: Effect;
  zones: HeritageZoneDef[];
}
// U-429 奇物改命配置表（计划原文：探索偶得奇物融入体内，改
// 变体质与修炼上限；奇物为一次性事件奖励，融入后修炼速度小
// 幅提升——上限为正常修炼速度的一档；奇物每世只可得一件，
// 融入后不可取出；风险注记：需验算防修炼速度膨胀）：
// - 探索时按 chancePct（4%，低概率、个位数）呈现「奇物现
//   世」待决事件（走既有弹窗，见 actions-play 的 maybePre-
//   sentWonder），全图随机、不钉地点；玩家二选一：融入（无
//   判定无代价、选定即落定）或放弃（不计、奇物消散、本世
//   仍可再遇）；
// - 融入即本世永久生效：修炼收益按 cultivateBonusPct
//   （10%，定为「一档」）放大——走既有修炼结算通道、与仙
//   命 cultivatePct 分开记账叠乘（各自口径不变），日志明
//   示；另附体质命名标示（constitution 体质名 + fuseText
//   体质变化文案）常驻角色页（respond 的 wonder 整形）；
// - 每世限融一件：角色 wonderId 非空后本世不再呈现（呈现
//   守卫先看 wonderId、连骰都不掷），融入后不可取出（无任
//   何取出/替换入口，唯轮回开新世重置）；轮回清空（降生构
//   造点给空串）；
// - 奇物池恰 3 件（items：流星泪/地心髓/凤凰羽），机制同
//   档（加成全池统一、不逐件配数值）、风味不同（名号/体
//   质/叙事各异），呈现时等权抽一；
// - 与灵根的关系只作叙事点缀（「改命」文案）：奇物不改灵
//   根与引气规则本身（U-627 无灵根硬分流不动）——无灵根
//   的炼体收益同走修炼结算链、同样吃这 +10%（炼体也是修
//   炼），不动任何灵根判定；
// - 膨胀验算（2026-11-23）：修炼结算链的乘数全部有界且互
//   不相干——天赋勤勉 ×1.25 / 道侣同修 ×1.12 / 功法有效加
//   成 ≤×1.35（天阶 30% + 精通档 +5%）/ 命格 cultPct
//   ≤×1.20 / 法宝 cultPct ≤×1.18（洞府内 cavePct ≤×1.25，
//   与 cultPct 同槽互斥）/ 四象共鸣 ×1.05 / 仙命 cultiva-
//   tePct ≤×1.08；全乘数理论上限：不含奇物约 ×3.03（含洞
//   府 cavePct 口径约 ×3.22），含奇物 ×1.10 后约 ×3.34
//   （洞府口径约 ×3.54）——增幅恰为奇物自身的 +10% 相对
//   值，无自乘路径（每世一件、不可叠第二件），衰减系数
//   ≤1 只降不升、宗门加成为平加不进乘区。故 cultivate-
//   BonusPct 在加载自检里锁死 [5, 15] 区间守「一档」口径。
export interface WonderItemDef {
  id: string; name: string; art: string; constitution: string; desc: string; fuseText: string;
}
export interface WondersDef {
  chancePct: number; cultivateBonusPct: number;
  items: WonderItemDef[];
}
// U-442 观摩灵宝配置表（用户 2026-11-30 审核批准按推荐方案实
// 施：观摩先天灵宝触发顿悟）：
// - 探索时按 chancePct（4%，与 U-429 奇物同量级）在任意地点
//   呈现「灵宝现世」待决事件（走既有弹窗，见 actions-play 的
//   maybePresentSpiritTreasure），呈现链排在奇物现世之后、同
//   一次探索只呈现其一；不设境界门槛、不新增地图地点（文案
//   只写「灵宝陈列地」）；
// - 灵宝池恰 4 件（items：诛仙剑阵——诛仙四剑合并算一件 /
//   太极图 / 盘古幡 / 混沌钟），每件每世只可观摩一次：呈现
//   时自本世未观摩子池等权抽一，观摩判定掷出即计次（成败
//   均算、失败也用掉当世这一次），轮回重置（角色 spirit-
//   Viewed 清空）；转身离开不掷骰、不计，本世仍可再遇；
// - 判定走 Q34 探索判定：难度按相对差距标定——dc = dcBase
//   （82）+ dcPerGap（6）×（灵宝档位 tier − 玩家境界序
//   号），档位与九境同标尺（诛仙剑阵/盘古幡 8、太极图/混
//   沌钟 7）；结算侧另有难度钳制（有效难度 ≤ 本场骰面上限
//   −1，见 state.ts 的 spiritTreasureDcClampModifier），绝
//   不出现数学必败；
// - 成功奖励：当前已学功法中随机一门 +1 层（层数口径与既
//   有功法层数系统一致：按每层点数到账、攒满总层数即精
//   通）；已学功法全部满层（或一门未学）时折作一次修炼量
//   的修为 fallbackCultivation（40，走既有修为通道）；失
//   败无惩罚，只记一次观摩经历（日志/编年史留痕）；
// - 观摩只是顿悟：不获得灵宝本体、不新增法宝、不动任何法
//   宝/传承点账目；灵宝名号只作叙事与观摩记录，不进角色页
//   常驻标示（观摩记录只存本世已观摩 id 清单）。
export interface SpiritTreasureItemDef {
  id: string; name: string; art: string; tier: number; desc: string; insightText: string;
}
export interface SpiritTreasuresDef {
  chancePct: number; dcBase: number; dcPerGap: number; fallbackCultivation: number;
  items: SpiritTreasureItemDef[];
}
// U-430 猎杀夺宝配置表（计划原文：探索险地触发猎杀事件，打
// 赢遗种（斗法对抗）即夺宝骨、学得对应宝术（一次性被动）；
// 探索险地以战养战：猎杀奖励可直接用于下一场猎杀；与 U-428
// 的区别：本项是猎杀夺取目标能力，U-428 是争夺现成传承）：
// - 入口按 U-417 解锁表（realm-unlocks.json 的 hunt_treasure
//   行，minRealm 3 元婴，与 U-428 同档）——未达元婴不呈现、
//   服务端同口径拦截、无占位行（U-613：maybePresentHunt 先查
//   entryUnlockedFor，地图卡猎杀行同样只在解锁后渲染）；
// - 呈现地点 = U-420 高危五区（peril-zones.json 名单）：遗种
//   逐种带出没地点倾向（locationIds，一至二处、皆须为高危
//   区），探索身处其出没地时按 chancePct（6%，低概率）呈现
//   「猎杀」待决事件，走既有待决弹窗；同地多种遗种出没时加
//   权抽一（种子流 explore:hunt-pick），已学其宝术的遗种权
//   重降为 learnedWeightPct（25%）——猎杀可重复呈现（与
//   U-428 每世一次相区分），但宝术到手后该种明显变稀有；
// - 呈现不计次：待决里恒有「退避离开」（不掷骰、无损、不
//   计次）；迎战走 Q34 斗法链（resolveFight 本体）：遗种强
//   度按相对差距标定（tier = 玩家当前境界、might = might-
//   Base + mightPerRealm × 境界序号），量级与 U-428 争夺者
//   同档（元婴档 dc 160–168，险地越深越强）；败北按既有斗
//   法败北口径受伤、但以 nonLethal 钳制不致死（气血最低 1
//   点、不调 checkDeath）——猎杀是玩家主动迎战的常规斗法，
//   与 U-420 致命际遇的「败则横死」严格区分；
// - 胜则夺宝：宝骨入行囊——走既有材料通道（c.ores 计数，
//   键 = 该种 boneId），并学得对应宝术：宝术为本世被动，逐
//   条在配置里明示修正通道与数值（baoshu.channel/value，只
//   许 combatBonus 斗法判定 / cultivatePct 修炼收益 /
//   restHealPct 休整回复三条既有通道，与 U-419 仙命同一套
//   通道口径、数值钳在仙命同量级红线内，见加载自检），结
//   算挂点与仙命/奇物同链分开记账；同种宝术只学一次（角
//   色 huntArts 存已学遗种 id）——再猎同种只得宝骨；宝术
//   的斗法向加成天然形成「以战养战」（前一场所得强化后一
//   场），不另造机制；
// - 宝术与宝骨皆本世制：轮回清空（降生构造点 huntArts 给
//   空表、ores 给空表），角色页常驻展示已学宝术与宝骨数
//   （respond 的 huntArts / huntBeasts 整形）。
export interface HuntBaoshuDef {
  name: string; desc: string; effectText: string;
  channel: "combatBonus" | "cultivatePct" | "restHealPct"; value: number;
}
export interface HuntSpeciesDef {
  id: string; name: string; art: string; intro: string;
  locationIds: string[];
  mightBase: number; mightPerRealm: number;
  boneId: string; boneName: string;
  baoshu: HuntBaoshuDef;
}
export interface HuntBeastsDef {
  chancePct: number; learnedWeightPct: number;
  species: HuntSpeciesDef[];
}
// U-437 借势/虚张声势配置表（用户 2026-11-27 定夺口径）：探
// 索遇险时多一条路——把家长辈包装成「隐世老祖」，用宗门声
// 望代替硬实力把对头唬退：
// - 独立特殊事件，挂在地点探索的特殊呈现链末位（秘境两支/
//   致命际遇/传承争夺/猎杀/赌博节点/遗府/洞府奇遇/形态际
//   遇/奇物现世/旁观大事件/借尸凭据/回溯之机/心态际遇/开辟
//   据点皆落空后、密度/路线之前），按 chancePct（5%）呈现，
//   三个皮等权抽一（山匪拦路/别派弟子挑衅/妖修压境）；无任
//   何境界/宗门/地点门槛，未入宗门、声望为 0 也照常呈现，
//   无每世次数上限、呈现不计数；呈现本身不消耗月份/行动
//   点/任何资源（探索动作自身的耗时与行动点是探索本体的
//   口径、与邻居一致）；「隐世老祖」纯虚构名头，不挂任何
//   现有 NPC、不动关系系统；
// - 弹窗三选固定：借势唬人 / 硬扛开打 / 转身退走。退走零
//   代价、状态零变化（只清待决）；
// - 借势判定走既有探索判定链（Q34 探索 d80、难度经相对差
//   距重标，与普通探索事件同一套 rollCheck 机制）：基准难
//   度 = bluffDcBase + bluffDcPerRealm × 玩家境界序号（对
//   头档位随境界缩放，与传承争夺对手按境界配档同原则）；
//   宗门声望折成情境加成算进修正——声望即既有字段 sect-
//   Contrib（玩家口径称「宗门声望」，不新设字段、不新设
//   货币），换算 = min(sectBonusCap, floor(sectContrib /
//   sectBonusPer))（每 10 点 +1、封顶 +5），走判定修正链
//   （modifier）并在判定明细里以「宗门声望」标签留痕，选
//   项副文案明示当前加成数值；
// - 借势成功：无伤解围（气血分毫不动），宗门声望 +suc-
//   cessSectGain（2）——走 applyReputation 相同的落账方式
//   写 sectContrib 并在日志/结果文案里明示；借势失败：宗
//   门声望 −failSectLoss（3，sectContrib 下限 0 沿既有
//   「不为负」约定），且对头识破、当场在同一次选项结算内
//   自动转入战斗；
// - 硬扛开打直接进入同一场战斗：战斗走既有斗法判定链，
//   对手强度按皮与玩家境界配档（tier = 玩家当前境界、
//   might = 皮 mightBase + mightPerRealm × 境界序号）；
//   两条战斗路径都以 nonLethal 口径钳制不致死（与传承争
//   夺/猎杀夺宝同口径：败北气血钳到 1、绝不走死亡/轮回
//   流程）；战斗胜 = 解围、无额外声望变动，缴获照斗法链
//   既定口径（resolveFight 本体自带），不新造奖励；战斗
//   败 = 受伤了事（气血钳 1），事件了结。
export interface BluffSkinDef {
  id: string; name: string; art: string; intro: string;
  foeName: string;
  mightBase: number; mightPerRealm: number;
}
export interface BluffEncountersDef {
  chancePct: number;
  sectBonusPer: number; sectBonusCap: number;
  successSectGain: number; failSectLoss: number;
  bluffDcBase: number; bluffDcPerRealm: number;
  skins: BluffSkinDef[];
}
// U-438：周期性大灾「百年妖兽之乱」配置表（计划原文：周期
// 性大灾——每百年妖兽攻城，宗门需提前备战守护凡人城池，
// 备战降低大灾难度；成败影响声望与资源）：
// - 周期按跨世世界历计（世界年 = floor(世界累计月数 / 12)
//   + 1，世界累计月数 = 历世累计 worldMonths + 本世
//   totalMonths，见 state.ts 的 worldYearOf）——不按单世
//   年龄计：寿元上限 120 岁、降生恒 16 岁，按单世年龄 100
//   岁触发则绝大多数世活不到、大灾成摆设（用户定夺口径）；
// - 世界年第 warnYearInCycle 年（97）在年度结算呈现一次
//   「妖潮预警」待决事件（走既有待决事件排队机制顺延、不
//   吞普通年度事件），预警后开启备战窗口直到大灾触发：
//   窗口内在地图页顶部出备战卡，三种备战动作（捐灵石 /
//   差事加练 / 加固城防，代价见本表）各耗其代价，每做一
//   次本轮大灾难度修正 prepModifierPer（−2），至多
//   prepMax 次（3）、修正封顶 prepModifierCap（−6）；备
//   战只进大灾难度修正（判定修正链），不改判定阈值；
// - 世界年每满 periodYears 年（100）在年度结算呈现「妖
//   兽之乱」待决事件（排队同预警，同一百年周期只触发一
//   次），事件三选：出城迎击（既有斗法链对妖潮敌手，敌
//   手档位按相对差距随玩家境界重标）/ 固守待援（一次探
//   索判定，难度随境界重标）/ 疏散凡人（无判定：保声望
//   弃资源）；备战修正叠加到迎击的斗法难度与固守的探索
//   难度上、走判定修正链在判定明细里留痕；
// - 成败结算（声望只走既有 sectContrib 通道、下限 0）：
//   成功声望 +successSectGain、灵石 +successStones；失败
//   声望 −failSectLoss、灵石 −failStonesLoss（扣到 0）、
//   气血 −failHpLoss 但钳到至少留 1、绝不致死、不走死亡
//   流程；疏散：声望/气血不变、灵石 −evacuateStonesLoss
//   （不足扣到 0）、不发成功奖励，记为已处置；
// - 大灾结算后本轮备战计数与窗口清零，等下一百年周期。
//   不碰灵气潮汐、不做量劫链（后续计划项，另行定夺）。
export interface BeastTideDef {
  periodYears: number; warnYearInCycle: number;
  prepMax: number; prepModifierPer: number; prepModifierCap: number;
  prepDonateStones: number;
  prepDrillMonths: number; prepDrillActionPointKey: string;
  prepFortifyStones: number; prepFortifyMonths: number;
  holdDcBase: number; holdDcPerRealm: number;
  foeName: string; foeMightBase: number; foeMightPerRealm: number;
  successSectGain: number; successStones: number;
  failSectLoss: number; failStonesLoss: number; failHpLoss: number;
  evacuateStonesLoss: number;
}
// U-439：时代事件「灵气潮汐 / 遗迹开启」配置表（用户
// 2026-11-29 定夺口径）：
// - 触发：每一世降生时整世掷一次，chancePct（30%）概率赶
//   上时代事件，第一世也算；没掷中 = 平世，无任何效果。
//   掷中后按 tideWeight : ruinsWeight（1 : 1，即 50/50）抽
//   一皮，整世有效、轮回即清、下一世重新掷；老存档正在进
//   行中的一世不追溯补掷（eraId 缺失按平世，见 savefields
//   注册表）。
// - 系数：单档 multiplier（×1.5），收益与危险同乘这一档；
//   只乘下方两皮字段清单内的字段，不全域乱乘。危险侧严禁
//   把判定难度数值直接 ×1.5——一律按相对差距原则重标档
//   位（基准标尺上的档步），且任何受时代影响的判定在结算
//   时经时代钳制兜底：有效难度 ≤ 本场骰面上限 −1，绝不
//   出现必败（state.ts 的 eraDcClampModifier，沿 #59 口径）。
// - 灵气潮汐（tide，偏修炼与突破）字段清单：
//   收益 ① 修炼修为收益 ×multiplier（修炼结算链专属一乘、
//   与仙命/奇物/宝术分开记账、该步 floor 取整）；
//   收益 ② 突破判定难度 −tideBreakthroughDcStep（基准标
//   尺档步，灵气充沛关窍易开；走 breakthroughCheckParams
//   单一参数点，风险预览与结算同源）；
//   危险 ③ 突破失败走火入魔概率 ×tideBackfireMult（封顶
//   tideBackfireCap；走 backfireChanceFor 单一口径，预览
//   与结算同源）。
// - 遗迹开启（ruins，偏探索与机缘）字段清单：
//   收益 ① 牌堆际遇（presentDrawnEvent 摆出的牌堆事件，
//   含路线事件节点/经营日常打断/日常委托触发）成功时正
//   向灵石/修为 ×multiplier（待决事件 era 快照，结算点与
//   纵深倍率同点叠加、各自取整）；
//   收益 ② 地点掉落三掷（功法残页/探索拾矿/法宝掉落）命
//   中概率 ×dropChanceMult（封顶 100%）；
//   危险 ③ 牌堆际遇选项难度 +ruinsExploreDcStep（基准标
//   尺档步，呈现时记进待决选项、所见即所用）+ 结算钳制；
//   危险 ④ 分叉路线战斗/精英节点敌手档位 +ruinsEnemy-
//   TierStep 档（斗法难度按既有每档公式随档上升、伤害与
//   缴获按既有公式随档结算）+ 结算钳制。
// - 清单之外一律不乘：副职/社交/宗门差事/签到/委托奖励/
//   秘境固定槽/年度事件/翻格/模式探索等皆不在清单内；与
//   百年妖兽之乱（U-438）互不干扰——妖潮的判定与结算不
//   挂时代钩子，两者可同世叠加、各自结算。
// - 呈现：降生日志明示本世时代（平世不写时代行）、角色
//   页整世常驻时代标记、编年史留一条时代记录（降生日志
//   本身即编年史条目）。
export interface EraDef {
  id: string; name: string; desc: string; effectText: string;
}
export interface EraEventsDef {
  chancePct: number; multiplier: number;
  tideWeight: number; ruinsWeight: number;
  tideBreakthroughDcStep: number; tideBackfireMult: number; tideBackfireCap: number;
  ruinsExploreDcStep: number; ruinsEnemyTierStep: number; dropChanceMult: number;
  eras: EraDef[];
}
// U-440 跨轮回世界大事件链「量劫链」配置表（用户 2026-12-01
// 审核批准按推荐方案实施）：
// - 四环固定顺序（rings 数组序即环序）：龙汉初劫 → 巫妖
//   量劫 → 封神之战 → 西游量劫。每世降生时推进一环：本
//   世所处环由跨世链进度（GameState.calamityChain）决定，
//   四世走完一轮（一个周期），之后循环进入下一周期；链
//   进度跨世累计、轮回绝不清零（与 U-438 世界历同口径、
//   独立字段，不复用妖潮的周期计数）；
// - 当环事件：探索时按 chancePct（6%）呈现「量劫临世」
//   待决事件（走既有弹窗，见 actions-play 的 maybePresent-
//   CalamityChain），呈现链排在观摩灵宝之后、同一次探索
//   只呈现其一；每世最多呈现一次（本世当环已结算即不再
//   呈现），呈现本身不消耗月份/行动点/资源；弹窗二选固
//   定：参与量劫 / 旁观其变；
// - 参与：走 Q34 探索判定，难度按相对差距标定——dc =
//   dcBase（82）+ dcPerGap（6）×（环档位 tier − 玩家境
//   界序号），环越靠后档位越高（四环档位 2/4/6/8，与九
//   境同标尺）；结算侧另有难度钳制（有效难度 ≤ 本场骰
//   面上限 −1，见 state.ts 的 calamityDcClampModifier），
//   绝不出现数学必败；
// - 结算：参与成功 → 传承点 +joinLegacyPoints（2）+ 修
//   为一笔（cultivationBase 25 + cultivationPerRealm 10
//   × 境界序号，走既有修为通道、不自乘时代/纵深等倍
//   率）；参与失败 → 仅气血折损 failHpLoss（30，结算钳
//   到至少留 1、绝不致死、不走死亡流程），无其他惩罚；
//   旁观 → 无判定无风险，修为 = 参与成功修为 × watch-
//   CultivationPct（50%），无传承点；
// - 未亲历：本世始终没撞上当环事件时，环照样在本世结束
//   （轮回）时推进，编年史把本环结果补记为「未亲历」；
// - 周期完成奖励：一轮四环全部走完（每环无论参与、旁观
//   或未亲历均算走完）时，在第四环所在世结束结算时一次
//   性发传承点 +cycleLegacyPoints（5），每个周期只发一
//   次，发放留日志与编年史记录；
// - 第一版不与 U-438 妖潮、U-439 时代做任何数值耦合（可
//   同世并存、各自结算），只在编年史文案里可互相呼应。
export interface CalamityRingDef {
  id: string; name: string; art: string; tier: number;
  desc: string; joinText: string; failText: string; watchText: string;
}
export interface CalamityChainDef {
  chancePct: number; dcBase: number; dcPerGap: number;
  joinLegacyPoints: number;
  cultivationBase: number; cultivationPerRealm: number;
  failHpLoss: number; watchCultivationPct: number;
  cycleLegacyPoints: number;
  rings: CalamityRingDef[];
}
// U-441 避劫事件配置（按 2026-12-01 已递交草稿口径执行，
// 回报中单列、用户可喊停回滚）：探索呈现链末位（借势落空
// 后、密度/路线之前）按 chancePct 掷呈现骰——命中则自劫皮
// 池等权抽一皮摆成待决事件：一次 Q34 探索判定（机缘）躲
// 劫，难度按境界斜率下调（境界越高越好躲）；躲过得固定档
// 奖励（灵石 / 矿石材料 / 前世线索碎片，种子三选一，档位
// 固定不随境界放大）；失败只受轻伤（气血折损钳到至少留
// 1、绝不调 checkDeath、不触发死亡/轮回任何一条）。也可
// 选硬扛：不掷骰、同样的轻伤、无奖励。
export interface CalamityDodgeSkinDef {
  id: string; name: string; art: string;
  desc: string; okText: string; failText: string;
}
export interface CalamityDodgeDef {
  chancePct: number; dcBase: number; dcDropPerRealm: number; dcMin: number;
  failHpLoss: number;
  rewardStones: number; rewardOreCount: number; rewardShard: number;
  skins: CalamityDodgeSkinDef[];
}
// U-387 碎片化刷图收菜配置：地图探索页的轻量行动——在当前
// 地点快速刷一轮（耗时 months 个月），一次 Q34 探索判定，
// 成功按种子三选一收天材地宝（灵石小额 / 矿石材料入行囊 /
// 丹药入丹药囊）；失败空手而归、无伤无惩。刷图本身不设衰
// 减（衰减由 U-386 单独管探索际遇收益，两者不叠）。
export interface SweepDef {
  months: number; dcBase: number; dcDropPerRealm: number; dcMin: number;
  rewardStones: number; rewardOreCount: number;
}
// U-386 同地点收益衰减四档：本周（现实周、与既有 group-
// Counts 同一 weekKey 周期）在同一地点的探索次数决定本
// 地点探索际遇收益的保留比例——tiersPct[count]（count 自
// 0 起，超出表长按末档）。只作用于探索际遇的正向灵石/修
// 为收益（chooseOption 主分支与加圈分支），不改事件触发
// 概率、不作用于与地点无关的奖励（委托/任务/补给等）。
export interface YieldDecayDef { tiersPct: number[] }
// U-431 跨世旁观大事件配置表（计划原文：以前世旁观者身份参
// 与传说事件——如以锦鲤之身见证衔烛之龙、以飞鸟之世见证涅
// 槃之凤；旁观只做见证与抉择记录，不参战；前世旁观的传说
// 会变成后世的世界背景，写入编年史与世界背景文本）：
// - 入口在探索呈现链末位（秘境两支/致命际遇/传承争夺/猎
//   杀/赌博节点/遗府/洞府奇遇/形态际遇/奇物现世皆落空后、
//   密度/路线之前），第二世起（有过前世）才掷呈现骰——第
//   一世无前世可旁观，守卫先看 lives、连骰都不掷；
// - 每则传说全存档只可被见证一次：见证集 witnessedLegends
//   跨世存档（GameState 层、轮回不清零），池抽完即不再呈
//   现；抉择两个，皆为见证抉择（选哪个都算见证、只记录站
//   位不同），不掷骰、无斗法、无代价；
// - 收益克制：一则一得、至多一个抉择带小额感悟收益（既有
//   通道 cult/stones/karma，红线在加载自检锁死：cult ≤ 20、
//   stones ≤ 40、|karma| ≤ 2），另一个抉择可纯叙事；不产
//   出记忆碎片（前世之谜主线专属物），不改任何判定与数值
//   体系；
// - 回响落点：见证当刻写入编年史（pushLog）；后世在轮回历
//   史页「见闻录」折叠区逐则可查（名号/见证之世/所选抉择/
//   回响句）；降生页（Creation，每世降生都经此页）带一句
//   最近见证传说的世界背景引用（echoText）。
export interface LegendChoiceDef {
  label: string; resultText: string;
  reward?: { cult?: number; stones?: number; karma?: number };
}
export interface LegendDef {
  id: string; name: string; art: string; witnessForm: string;
  desc: string; echoText: string;
  choices: LegendChoiceDef[];
}
export interface LegendsDef {
  chancePct: number;
  legends: LegendDef[];
}
// U-432 借尸转生配置表（计划原文 + Q28 已定口径：借尸转生只做
// 与默认随机出身并存的可选转生方式，不替换 Q6/Q11/Q13 的随机
// 出身规则；没尸体/身份时走正常随机出身、绝不卡轮回流程）：
// - 凭据两档：一档「无主尸身」——无名无姓，借之转生则下一世
//   出身落进中档出身池（midOrigins，降生时自池中掷定），姓名
//   照常自填或随机；二档「逝者身份」——具名身份，姓名与出身
//   按身份落定（identities 逐条固定），另带一份小额开局附带
//   （起始灵石 bonusStones，进新世的 50 灵石基数上叠加，走
//   既有灵石通道，不新造货币）；两档的命格/灵根/天赋皆仍走
//   Q13 降生抽选原流程；
// - 获取通道：探索稀有事件——任意地点按 baseChancePct（3%）
//   呈现，古战场类地点（zones：镇魔关/沉沙古城/黄泉鬼域）权
//   重更高（7–8%）；事件内可取可弃（取则凭据落盘、弃则无得
//   失不计）；凭据单槽持有（已持有时不再呈现），本世内持有
//   并跨死亡保留到轮回结算；
// - 结算口径：结算时若持有凭据，多出一个「借尸转生」可选项
//   （无凭据时该选项不出现，遵 U-613）；选借尸则凭据消耗、
//   下一世姓名/出身按凭据落定；不选则凭据作废（不跨多世囤
//   积），照常随机出身；借尸必为人形世（借的是人尸）——当
//   世不再掷 U-427 非人形态；结算主流程（传承点赎回/免费带
//   走功法/轮回点/记忆判定）顺序与规则一律不动，借尸只是并
//   列新增的一项出身落定方式。
export interface CorpseIdentityDef {
  id: string; name: string; origin: string; bonusStones: number; desc: string;
}
export interface CorpseZoneDef {
  locationId: string; chancePct: number;
}
export interface CorpseRebirthDef {
  baseChancePct: number; identityChancePct: number;
  corpseArt: string; corpseTitle: string; corpseDesc: string;
  identityArt: string; identityTitle: string; identityDesc: string;
  zones: CorpseZoneDef[];
  midOrigins: string[];
  identities: CorpseIdentityDef[];
}
// U-433 寿元回溯配置表（计划原文：探索事件奖励改为回溯机
// 会，玩家付寿元（定额，如 5 年）回溯一位 NPC 的一生，得
// 其经历信息（功法线索/遗藏位置/仇敌关系其一）；寿元即货
// 币，信息本身就是战利品；回溯不改变被回溯者的状态；相
// 关项 U-435）：
// - abilityKey 为能力键 "retrocognition"——U-433 只登记此
//   键；开启门闩由 U-435 统一加（见下「U-435 金手指延迟开
//   启」段与 state.ts 的 retroGateUnlocked/syncRetroGate）；
// - U-435 金手指延迟开启：推演/预知类能力统一门闩——解锁
//   节点 = 第一世年满 unlockAgeYears 岁（16）；未解锁期间
//   回溯之机不呈现、社交页回溯入口整段不可见、retrocognize
//   服务端同口径拦截（三层一致）；一旦解锁为永久解锁（跨
//   世标记 retroUnlocked 随魂长驻，第二世起开局即有），解
//   锁瞬间记一条一次性觉醒叙事日志（awakenLog，只叙事不发
//   奖励）。当前游戏内实际存在的推演/预知类能力只有本项回
//   溯（卜卦推演副职尚未实装、无对象可锁，落地时按同一门
//   闩挂 retroGateUnlocked）；
// - 获取：探索稀有事件「回溯之机」——任意地点按 chancePct
//   （5%）呈现待决事件，收下得 1 次机会记入角色 retro-
//   Chances（本世制），可攒、上限 maxChances（3 次，满额
//   不再呈现）；
// - 发动：在社交页对一位已结识 NPC 发动（retrocognize 动
//   作）——消耗 1 次机会 + 寿元定额 costYears 年（cost-
//   Months 60 个月，自寿元上限 lifespan 扣减、走既有寿元
//   账目 lifespanMonthsOf/lifespanMonthsLeft）：剩余寿元
//   须严格大于定额才付得起（付后至少留 1 个月），不足时
//   服务端拦下并明示，绝不因回溯直接致死（结算不调
//   checkDeath、不推进累计月份）；
// - 回报三类真实可用的信息之一（种子流 retro:kind 等权
//   掷定，逐类映射既有系统，禁止空文案奖励）：①功法线
//   索——揭示该 NPC 所擅功法（profiles.techniqueId），并
//   对玩家当前修习功法走既有 gainTechniqueProficiency
//   通道得一次参悟（practice 涨幅 +6 点层数进度；未习功
//   法时参悟折作修为 +20 走 applyEffects）；②遗藏位置
//   ——本世一处 U-422 随机埋点遗藏（veiled）的线索档位
//   +1（封顶 CACHE_CLUE_TIER_MAX，线索文本与察觉概率随
//   档提升，玩家所见即所得）；无 veiled 遗藏时折为该
//   NPC 的私藏线索——按其生平所指寻回小额灵石（fall-
//   backStones，走既有 applyEffects 灵石通道）；③仇敌关
//   系——揭示该 NPC 的隐藏关系/敌意标记（profiles.
//   hiddenMark），记入角色 retroMarks 并在社交界面常驻
//   标示（该 NPC 已揭示过此标记时本路自动折为功法线索
//   路，不重复卖同一条信息）；
// - 回溯叙事呈现该 NPC 的一生片段（profiles.life，按
//   NPC 逐人写定、进本配置表）；回溯不改变被回溯者的任
//   何状态数值：relations 的 kind/bond/note 一字不动（结
//   算函数从不写 relations，标记另存 retroMarks），好
//   感/关系/存亡全不变。
export interface RetroProfileDef {
  npcId: string; techniqueId: string; hiddenMark: string; life: string;
}
export interface RetrocognitionDef {
  abilityKey: string; unlockAgeYears: number; awakenLog: string; awakenLogRebirth: string;
  chancePct: number; maxChances: number;
  costYears: number; costMonths: number; fallbackStones: number;
  art: string; title: string; presentDesc: string;
  profiles: RetroProfileDef[];
}
function load<T>(name: string, schema: z.ZodType<T>, raw: unknown): T {
  const r = schema.safeParse(raw);
  if (!r.success) {
    const first = r.error.issues[0];
    const where = first ? `${first.path.join(".") || "(root)"}: ${first.message}` : "unknown";
    throw new Error(`content: invalid config ${name}: ${where}`);
  }
  // 校验通过后返回原始解析值（不返回 zod 重组的对象）：字段顺序与值与
  // 配置文件逐字一致，校验只把关、不改形。
  return raw as T;
}

// ---------- 加载全部内容池 ----------

export const CLASSIC_REALMS: RealmDef[] = load("realms.json", realmsSchema, realmsJson).classicRealms;
export const ROOTS: RootDef[] = load("roots.json", z.array(rootSchema), rootsJson);
export const NAME_POOL: string[] = load("names.json", z.array(str), namesJson);
export const ORIGIN_POOL: string[] = load("origins.json", z.array(str), originsJson);
export const TALENTS: TalentDef[] = load("talents.json", z.array(talentSchema), talentsJson);
export const ARTIFACTS: ArtifactDef[] = load("artifacts.json", z.array(artifactSchema), artifactsJson);
export const TECHNIQUES: TechDef[] = load("techniques.json", z.array(techSchema), techniquesJson);
export const TREASURES: TreasureDef[] = load("treasures.json", z.array(treasureSchema), treasuresJson);
export const LOCATIONS: LocationDef[] = load("locations.json", z.array(locationSchema), locationsJson);
export const SECT_RANKS: SectRankDef[] = load("sect-ranks.json", z.array(sectRankSchema), sectRanksJson);
export const ENEMIES: EnemyDef[] = load("enemies.json", z.array(enemySchema), enemiesJson);
const mainline = load("mainline.json", mainlineSchema, mainlineJson);
export const MAINLINE_TOTAL_SHARDS: number = mainline.totalShards;
export const CAVE_UPGRADE_BASE: number[] = mainline.caveUpgradeBase;
// U-512 / U-521 / U-534：突破里程碑回忆、轮回谜面揭示、改写遗憾
// 章节——三组主线叙事表与章节表同住 mainline.json，加载自检在
// 文件末尾的统一自检块（needs 严格递增 / realmIdx 覆盖 1..8）。
export type BreakthroughMemoryDef = z.infer<typeof breakthroughMemorySchema>;
export type RiddleRevealDef = z.infer<typeof riddleRevealSchema>;
export type RewriteChapterDef = z.infer<typeof rewriteChapterSchema>;
export const MAINLINE_BREAKTHROUGH_MEMORIES: BreakthroughMemoryDef[] = mainline.breakthroughMemories;
export const MAINLINE_RIDDLE_REVEALS: RiddleRevealDef[] = mainline.riddleReveals;
export const MAINLINE_REWRITE_CHAPTERS: RewriteChapterDef[] = mainline.rewriteChapters;
export function breakthroughMemoryFor(realmIdx: number): BreakthroughMemoryDef | undefined {
  return MAINLINE_BREAKTHROUGH_MEMORIES.find((m) => m.realmIdx === realmIdx);
}
export const MAINLINE_CHAPTERS: MainlineChapter[] = mainline.chapters;
export const SHOP: ShopDef = load("shop.json", shopSchema, shopJson);
export const NPCS: NpcDef[] = load("npcs.json", z.array(npcSchema), npcsJson);
// EVENTS 自 U-376 起由 events-base.ts 合并五分文件后提供（顶部已导入）。
export const DESTINIES: DestinyDef[] = load("destinies.json", z.array(destinySchema), destiniesJson);
export const REINCARNATION_POINTS: ReincarnationPointsDef = load("reincarnation-points.json", reincarnationPointsSchema, reincarnationPointsJson);
export const DAILY_EVENTS: DailyEventsDef = load("daily-events.json", dailyEventsSchema, dailyEventsJson);
export const COMMISSIONS: CommissionsDef = load("commissions.json", commissionsSchema, commissionsJson);
export const QUESTS: QuestsDef = load("quests.json", questsSchema, questsJson);
export const ROUND_GOALS: RoundGoalsDef = load("round-goals.json", roundGoalsSchema, roundGoalsJson);
export const TIMED_EVENTS: TimedEventsDef = load("timed-events.json", timedEventsSchema, timedEventsJson);
export const DAILY_COMMISSIONS: DailyCommissionsDef = load("daily-commissions.json", dailyCommissionsSchema, dailyCommissionsJson);
export const SIGN_INS: SignInsDef = load("sign-ins.json", signInsSchema, signInsJson);
export const SEALED_EGGS: SealedEggsDef = load("sealed-eggs.json", sealedEggsSchema, sealedEggsJson);
export const EVENT_PACKS: EventPacksDef = load("event-packs.json", eventPacksSchema, eventPacksJson);
export const EVENT_RELEASES: EventReleasesDef = load("event-releases.json", eventReleasesSchema, eventReleasesJson);
export const LOCATION_DROPS: LocationDropsDef = load("location-drops.json", locationDropsSchema, locationDropsJson);
export const EXPLORE_TUNING: ExploreTuningDef = load("explore-tuning.json", exploreTuningSchema, exploreTuningJson);
export const EXPLORE_DEPTH: ExploreDepthDef = load("explore-depth.json", exploreDepthSchema, exploreDepthJson);
export const PERIL_ZONES: PerilZonesDef = load("peril-zones.json", perilZonesSchema, perilZonesJson);
export const EXPLORE_FRONTIER: ExploreFrontierDef = load("explore-frontier.json", exploreFrontierSchema, exploreFrontierJson);
export const CRAFT_GUILD: CraftGuildDef = load("craft-guild.json", craftGuildSchema, craftGuildJson);
export const CRAFT_PATHS: CraftPathsDef = load("craft-paths.json", craftPathsSchema, craftPathsJson);
export const CRAFT_DEPTH: CraftDepthDef = load("craft-depth.json", craftDepthSchema, craftDepthJson);
export const STORY_ARC: StoryArcDef = load("story-arc.json", storyArcSchema, storyArcJson);
export const STORY_ARC2: StoryArc2Def = load("story-arc2.json", storyArc2Schema, storyArc2Json);
export const STORY_ARC3: StoryArc3Def = load("story-arc3.json", storyArc3Schema, storyArc3Json);
export const SECT_TURNCOAT: SectTurncoatDef = load("sect-turncoat.json", sectTurncoatSchema, sectTurncoatJson);
export const BLOODLINE: BloodlineDef = load("bloodline.json", bloodlineSchema, bloodlineJson);
export const DEVIATION: DeviationDef = load("deviation.json", deviationSchema, deviationJson);
export const COMBAT_ATTRS: CombatAttrsDef = load("combat-attrs.json", combatAttrsSchema, combatAttrsJson);
export const GAMBLE_NODES: GambleNodesDef = load("gamble-nodes.json", gambleNodesSchema, gambleNodesJson);
export const CACHE_SITES: CacheSitesDef = load("cache-sites.json", cacheSitesSchema, cacheSitesJson);
export const SELF_BURIED: SelfBuriedDef = load("self-buried.json", selfBuriedSchema, selfBuriedJson);
export const DAOYUN_BEAD: DaoyunBeadDef = load("daoyun-bead.json", daoyunBeadSchema, daoyunBeadJson);
export const TIME_COSTS: TimeCostsDef = load("time-costs.json", timeCostsSchema, timeCostsJson);
export const ACTION_POINTS: ActionPointsDef = load("action-points.json", actionPointsSchema, actionPointsJson);
export const CRAFT_SKILLS: CraftSkillsDef = load("craft-skills.json", craftSkillsSchema, craftSkillsJson);
export const CRAFT_LINKS: CraftLinksDef = load("craft-links.json", craftLinksSchema, craftLinksJson);
{
  const bad = (why: string) => new Error(`craft-links: ${why}`);
  const syn = CRAFT_LINKS.synergyTiers;
  if (syn.length === 0) throw bad("synergyTiers must be non-empty");
  for (let i = 0; i < syn.length; i++) {
    const t = syn[i]!;
    if (!Number.isInteger(t.minTotalLevels) || t.minTotalLevels < 5 || t.minTotalLevels > 16) throw bad(`synergyTiers[${i}].minTotalLevels must be an integer in [5,16]`);
    if (!Number.isInteger(t.cultPct) || t.cultPct <= 0 || t.cultPct > 50) throw bad(`synergyTiers[${i}].cultPct must be an integer in (0,50]`);
    if (i > 0 && (t.minTotalLevels <= syn[i - 1]!.minTotalLevels || t.cultPct <= syn[i - 1]!.cultPct)) throw bad("synergyTiers must be strictly increasing in both fields");
  }
  const ab = CRAFT_LINKS.alchemyBreakthrough;
  if (ab.length === 0) throw bad("alchemyBreakthrough must be non-empty");
  for (let i = 0; i < ab.length; i++) {
    const t = ab[i]!;
    if (!Number.isInteger(t.level) || t.level < 2 || t.level > 4) throw bad(`alchemyBreakthrough[${i}].level must be an integer in [2,4]`);
    if (!Number.isInteger(t.bonus) || t.bonus <= 0 || t.bonus > 20) throw bad(`alchemyBreakthrough[${i}].bonus must be an integer in (0,20]`);
    if (i > 0 && (t.level <= ab[i - 1]!.level || t.bonus <= ab[i - 1]!.bonus)) throw bad("alchemyBreakthrough must be strictly increasing in both fields");
  }
  if (!Number.isInteger(CRAFT_LINKS.readinessPerLineBonus) || CRAFT_LINKS.readinessPerLineBonus <= 0 || CRAFT_LINKS.readinessPerLineBonus > 10) throw bad("readinessPerLineBonus must be an integer in (0,10]");
  if (!Number.isInteger(CRAFT_LINKS.caveCraftBonusPerLevel) || CRAFT_LINKS.caveCraftBonusPerLevel <= 0 || CRAFT_LINKS.caveCraftBonusPerLevel > 10) throw bad("caveCraftBonusPerLevel must be an integer in (0,10]");
  if (!Number.isInteger(CRAFT_LINKS.caveAuraThreshold) || CRAFT_LINKS.caveAuraThreshold <= 0) throw bad("caveAuraThreshold must be a positive integer");
  if (!Number.isInteger(CRAFT_LINKS.caveAuraFullCultivation) || CRAFT_LINKS.caveAuraFullCultivation <= 0) throw bad("caveAuraFullCultivation must be a positive integer");
  const tt = CRAFT_LINKS.timeTiers;
  if (tt.length === 0) throw bad("timeTiers must be non-empty");
  for (let i = 0; i < tt.length; i++) {
    const t = tt[i]!;
    if (!Number.isInteger(t.minYears) || t.minYears <= 0) throw bad(`timeTiers[${i}].minYears must be a positive integer`);
    if (!Number.isInteger(t.yieldPct) || t.yieldPct <= 0 || t.yieldPct > 50) throw bad(`timeTiers[${i}].yieldPct must be an integer in (0,50]`);
    if (i > 0 && (t.minYears <= tt[i - 1]!.minYears || t.yieldPct <= tt[i - 1]!.yieldPct)) throw bad("timeTiers must be strictly increasing in both fields");
  }
}
export const TECHNIQUE_MASTERY: TechniqueMasteryDef = load("technique-mastery.json", techniqueMasterySchema, techniqueMasteryJson);
export const FORGE: ForgeDef = load("forge.json", forgeSchema, forgeJson);
export const ARTIFACT_SOURCES: ArtifactSourcesDef = load("artifact-sources.json", artifactSourcesSchema, artifactSourcesJson);
export const SECRET_REALMS: SecretRealmsDef = load("secret-realms.json", secretRealmsSchema, secretRealmsJson);
export const RELIC_SITES: RelicSitesDef = load("relic-sites.json", relicSitesSchema, relicSitesJson);
export const CAVE_ENCOUNTERS: CaveEncountersDef = load("cave-encounters.json", caveEncountersSchema, caveEncountersJson);
export const FORMS: FormsDef = load("forms.json", formsSchema, formsJson);
export const HERITAGE_CONTEST: HeritageContestDef = load("heritage-contest.json", heritageContestSchema, heritageContestJson);
export const WONDERS: WondersDef = load("wonders.json", wondersSchema, wondersJson);
export const SPIRIT_TREASURES: SpiritTreasuresDef = load("spirit-treasures.json", spiritTreasuresSchema, spiritTreasuresJson);
export const HUNT_BEASTS: HuntBeastsDef = load("hunt-beasts.json", huntBeastsSchema, huntBeastsJson);
export const BLUFF_ENCOUNTERS: BluffEncountersDef = load("bluff-encounters.json", bluffEncountersSchema, bluffEncountersJson);
export const BEAST_TIDE: BeastTideDef = load("beast-tide.json", beastTideSchema, beastTideJson);
export const ERA_EVENTS: EraEventsDef = load("era-events.json", eraEventsSchema, eraEventsJson);
export const CALAMITY_CHAIN: CalamityChainDef = load("calamity-chain.json", calamityChainSchema, calamityChainJson);
export const CALAMITY_DODGE: CalamityDodgeDef = load("calamity-dodge.json", calamityDodgeSchema, calamityDodgeJson);
export const SWEEP: SweepDef = load("sweep.json", sweepSchema, sweepJson);
export const YIELD_DECAY: YieldDecayDef = load("yield-decay.json", yieldDecaySchema, yieldDecayJson);
{
  const bad = (why: string) => new Error(`calamity-dodge/sweep/yield-decay: ${why}`);
  const D = CALAMITY_DODGE;
  if (!Number.isInteger(D.chancePct) || D.chancePct < 1 || D.chancePct > 100) throw bad(`calamity-dodge chancePct must be an integer in [1, 100] (got ${D.chancePct})`);
  if (D.skins.length < 1) throw bad("calamity-dodge skins must be non-empty");
  const skinIds = new Set<string>();
  for (const s of D.skins) { if (skinIds.has(s.id)) throw bad(`calamity-dodge skin id duplicated: ${s.id}`); skinIds.add(s.id); }
  if (D.failHpLoss <= 0 || D.rewardStones <= 0 || D.rewardOreCount <= 0 || D.rewardShard <= 0) throw bad("calamity-dodge rewards/failHpLoss must be positive");
  if (D.dcMin < 1 || D.dcBase <= D.dcMin) throw bad("calamity-dodge dc range invalid");
  const S = SWEEP;
  if (S.months !== 1) throw bad(`sweep months must be exactly 1 (got ${S.months})`);
  if (S.rewardStones <= 0 || S.rewardOreCount <= 0 || S.dcMin < 1 || S.dcBase <= S.dcMin) throw bad("sweep values invalid");
  const tiers = YIELD_DECAY.tiersPct;
  if (tiers.length !== 4 || tiers[0] !== 100 || tiers[1] !== 60 || tiers[2] !== 35 || tiers[3] !== 15) throw bad(`yield-decay tiersPct must be exactly [100, 60, 35, 15] (got ${JSON.stringify(tiers)})`);
}
export function dodgeSkinById(id: string): CalamityDodgeSkinDef | undefined {
  return CALAMITY_DODGE.skins.find((s) => s.id === id);
}
/** U-441：避劫判定难度——基准减境界斜率，下限 dcMin。 */
export function dodgeDcFor(realmIdx: number): number {
  return Math.max(CALAMITY_DODGE.dcMin, CALAMITY_DODGE.dcBase - CALAMITY_DODGE.dcDropPerRealm * Math.max(0, realmIdx));
}
/** U-387：刷图判定难度——基准减境界斜率，下限 dcMin。 */
export function sweepDcFor(realmIdx: number): number {
  return Math.max(SWEEP.dcMin, SWEEP.dcBase - SWEEP.dcDropPerRealm * Math.max(0, realmIdx));
}
/** U-386：本周在同一地点第 count 次（0 起）探索的收益保留倍率。 */
export function exploreDecayMult(count: number): number {
  const tiers = YIELD_DECAY.tiersPct;
  const pct = tiers[Math.min(Math.max(0, count), tiers.length - 1)] ?? 15;
  return pct / 100;
}

// ===== 第 14 批：U-004 转世特质 / U-005 传家宝 / U-006 轮回门票 /
// U-010 固定节点 / U-011·U-012 图鉴集满 =====
// 五张表的数值全在此处加载 + 自检钉死；状态与结算在 state.ts /
// actions-life.ts / actions-world.ts，展示在 respond.ts 的 lineage 段。
const statBonusSchema = z.strictObject({
  might: num.optional(), sense: num.optional(), fortune: num.optional(), body: num.optional(),
  maxHp: num.optional(), maxMp: num.optional(),
});
export type StatBonus = z.infer<typeof statBonusSchema>;

const rebirthTraitSchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(),
  tier: num, penaltyStat: z.enum(["might", "sense", "fortune", "body"]), penalty: num,
});
const rebirthTraitsSchema = z.strictObject({
  tierWeights: z.array(num),
  tiers: z.array(z.strictObject({ tier: num, rewardPct: num })),
  traits: z.array(rebirthTraitSchema),
});
export type RebirthTraitDef = z.infer<typeof rebirthTraitSchema>;
export type RebirthTraitsDef = z.infer<typeof rebirthTraitsSchema>;
export const REBIRTH_TRAITS: RebirthTraitsDef = load("rebirth-traits.json", rebirthTraitsSchema, rebirthTraitsJson);
{
  const bad = (why: string) => new Error(`rebirth-traits: ${why}`);
  const D = REBIRTH_TRAITS;
  if (D.tierWeights.length !== D.tiers.length) throw bad("tierWeights must align with tiers");
  if (D.tierWeights.some((w) => !Number.isInteger(w) || w <= 0)) throw bad("tierWeights must be positive integers");
  const tierSet = new Set<number>();
  let prevPct = 0;
  for (const t of [...D.tiers].sort((a, b) => a.tier - b.tier)) {
    if (!Number.isInteger(t.tier) || t.tier <= 0 || tierSet.has(t.tier)) throw bad(`tier invalid or duplicated: ${t.tier}`);
    tierSet.add(t.tier);
    if (!Number.isInteger(t.rewardPct) || t.rewardPct <= prevPct || t.rewardPct > 50) throw bad("rewardPct must be strictly increasing integers in (0,50]");
    prevPct = t.rewardPct;
  }
  const ids = new Set<string>();
  for (const t of D.traits) {
    if (ids.has(t.id)) throw bad(`trait id duplicated: ${t.id}`);
    ids.add(t.id);
    if (!tierSet.has(t.tier)) throw bad(`trait ${t.id} references unknown tier ${t.tier}`);
    if (!Number.isInteger(t.penalty) || t.penalty >= 0 || t.penalty < -5) throw bad(`trait ${t.id} penalty must be an integer in [-5,-1]`);
  }
  for (const tier of tierSet) {
    if (!D.traits.some((t) => t.tier === tier)) throw bad(`tier ${tier} has no traits`);
  }
}
export function rebirthTraitById(id: string): RebirthTraitDef | undefined {
  return REBIRTH_TRAITS.traits.find((t) => t.id === id);
}
export function rebirthTraitRewardPct(tier: number): number {
  return REBIRTH_TRAITS.tiers.find((t) => t.tier === tier)?.rewardPct ?? 0;
}

const heirloomSchema = z.strictObject({
  id: z.string(), name: z.string(), desc: z.string(),
  condition: z.strictObject({
    kind: z.enum(["totalWins", "masteredTechniques", "shards", "regretsRewritten", "livesCompleted"]),
    need: num, label: z.string(),
  }),
  bonus: statBonusSchema, bonusText: z.string(),
});
const heirloomsSchema = z.strictObject({ items: z.array(heirloomSchema) });
export type HeirloomDef = z.infer<typeof heirloomSchema>;
export type HeirloomsDef = z.infer<typeof heirloomsSchema>;
export const HEIRLOOMS: HeirloomsDef = load("heirlooms.json", heirloomsSchema, heirloomsJson);
{
  const bad = (why: string) => new Error(`heirlooms: ${why}`);
  const ids = new Set<string>();
  for (const h of HEIRLOOMS.items) {
    if (ids.has(h.id)) throw bad(`heirloom id duplicated: ${h.id}`);
    ids.add(h.id);
    if (!Number.isInteger(h.condition.need) || h.condition.need <= 0) throw bad(`heirloom ${h.id} condition.need must be a positive integer`);
    const vals = Object.values(h.bonus);
    if (vals.length === 0 || vals.some((v) => typeof v !== "number" || v <= 0 || v > 30)) throw bad(`heirloom ${h.id} bonus values must be in (0,30]`);
  }
  if (HEIRLOOMS.items.length === 0) throw bad("heirlooms must be non-empty");
}
export function heirloomById(id: string): HeirloomDef | undefined {
  return HEIRLOOMS.items.find((h) => h.id === id);
}

const regionTicketsSchema = z.strictObject({
  tickets: z.array(z.strictObject({ locationId: z.string(), mode: z.enum(["roster", "boss"]) })),
});
export type RegionTicketsDef = z.infer<typeof regionTicketsSchema>;
export const REGION_TICKETS: RegionTicketsDef = load("region-tickets.json", regionTicketsSchema, regionTicketsJson);
{
  const bad = (why: string) => new Error(`region-tickets: ${why}`);
  const seen = new Set<string>();
  for (const t of REGION_TICKETS.tickets) {
    if (seen.has(t.locationId)) throw bad(`ticket location duplicated: ${t.locationId}`);
    seen.add(t.locationId);
    const loc = LOCATIONS.find((l) => l.id === t.locationId);
    if (!loc) throw bad(`ticket location unknown: ${t.locationId}`);
    if (loc.minRealm < 1) throw bad(`ticket location ${t.locationId} is not realm-gated (minRealm < 1)`);
    if (t.mode === "roster" && !ENEMIES.some((e) => e.locations.includes(t.locationId))) throw bad(`roster ticket ${t.locationId} has no stationed enemies`);
    if (t.mode === "boss" && !SECRET_REALMS.realms.some((r) => r.locationId === t.locationId)) throw bad(`boss ticket ${t.locationId} has no secret-realm boss`);
  }
}
export function regionTicketDef(locationId: string): { locationId: string; mode: "roster" | "boss" } | undefined {
  return REGION_TICKETS.tickets.find((t) => t.locationId === locationId);
}

const nodeCacheSchema = z.strictObject({ nodeLocationId: z.string(), nodeName: z.string() });
export type NodeCacheDef = z.infer<typeof nodeCacheSchema>;
export const NODE_CACHE: NodeCacheDef = load("node-cache.json", nodeCacheSchema, nodeCacheJson);
{
  if (!LOCATIONS.some((l) => l.id === NODE_CACHE.nodeLocationId)) throw new Error(`node-cache: node location unknown: ${NODE_CACHE.nodeLocationId}`);
}

const codexMasterySchema = z.strictObject({
  bonuses: z.array(z.strictObject({
    codex: z.enum(["knowledge", "intel", "signin"]), label: z.string(),
    bonus: statBonusSchema, bonusText: z.string(),
  })),
  artifactReward: z.strictObject({ artifactId: z.string(), claimLocationId: z.string() }),
});
export type CodexMasteryDef = z.infer<typeof codexMasterySchema>;
export const CODEX_MASTERY: CodexMasteryDef = load("codex-mastery.json", codexMasterySchema, codexMasteryJson);
{
  const bad = (why: string) => new Error(`codex-mastery: ${why}`);
  const seen = new Set<string>();
  for (const b of CODEX_MASTERY.bonuses) {
    if (seen.has(b.codex)) throw bad(`codex bonus duplicated: ${b.codex}`);
    seen.add(b.codex);
    const vals = Object.values(b.bonus);
    if (vals.length === 0 || vals.some((v) => typeof v !== "number" || v <= 0 || v > 30)) throw bad(`codex ${b.codex} bonus values must be in (0,30]`);
  }
  const art = ARTIFACTS.find((a) => a.id === CODEX_MASTERY.artifactReward.artifactId);
  if (!art) throw bad(`artifactReward artifact unknown: ${CODEX_MASTERY.artifactReward.artifactId}`);
  // U-011「最强法宝」口径钉死：奖励法宝必须是全表门槛最高的一件。
  const maxMinRealm = Math.max(...ARTIFACTS.map((a) => a.minRealm));
  if (art.minRealm !== maxMinRealm) throw bad(`artifactReward must be the highest-gate artifact (minRealm ${maxMinRealm}), got ${art.id} (${art.minRealm})`);
  if (!LOCATIONS.some((l) => l.id === CODEX_MASTERY.artifactReward.claimLocationId)) throw bad(`artifactReward claim location unknown: ${CODEX_MASTERY.artifactReward.claimLocationId}`);
}

// 第 15 批（U-031/U-033/U-034/U-035/U-040/U-041）：结算天赋与道果
// 配置——评分选天赋的评级池（按本世评级 S/A/B/C 给三条候选的品阶
// 序列）、成就抽奖（轮回碑刻录每 marksPerDraw 条换一抽、品阶权重）、
// 固定天赋的成就门槛（历世刻录总数）、青莲道果每世孕育数。加载自
// 检：四档评级齐全且每档恰 3 条合法品阶、权重为正、门槛为正整数。
const talentLegacySchema = z.strictObject({
  scorePoolTiers: z.strictObject({
    S: z.array(z.enum(["gold", "purple", "blue"])),
    A: z.array(z.enum(["gold", "purple", "blue"])),
    B: z.array(z.enum(["gold", "purple", "blue"])),
    C: z.array(z.enum(["gold", "purple", "blue"])),
  }),
  lottery: z.strictObject({
    marksPerDraw: z.number().int().min(1).max(50),
    tierWeights: z.array(z.strictObject({ tier: z.enum(["gold", "purple", "blue"]), weight: z.number().int().min(1).max(1000) })).min(1),
  }),
  fixRequireMarks: z.number().int().min(1).max(200),
  daoFruitPerLife: z.number().int().min(1).max(5),
});
export type TalentLegacyDef = z.infer<typeof talentLegacySchema>;
export const TALENT_LEGACY: TalentLegacyDef = load("talent-legacy.json", talentLegacySchema, talentLegacyJson);
{
  const bad = (why: string) => new Error(`talent-legacy: ${why}`);
  for (const g of ["S", "A", "B", "C"] as const) {
    if (TALENT_LEGACY.scorePoolTiers[g].length !== 3) throw bad(`scorePoolTiers.${g} must have exactly 3 tiers`);
  }
  const tiersSeen = new Set(TALENT_LEGACY.lottery.tierWeights.map((w) => w.tier));
  if (tiersSeen.size !== TALENT_LEGACY.lottery.tierWeights.length) throw bad("lottery tierWeights duplicated");
}
export function scorePoolTiersFor(grade: string): ("gold" | "purple" | "blue")[] {
  const t = TALENT_LEGACY.scorePoolTiers;
  return grade === "S" ? t.S : grade === "A" ? t.A : grade === "B" ? t.B : t.C;
}

// ===== 第 16 批：U-014 因果结算与主动轮回 / U-037·U-038·U-039 功德
// （判官审判 / 换来世机缘 / 净化唤醒秘宝） / U-042 降生打包抽取 =====
// 功德口径（D-1 约束）：功德不是独立跨世货币——它只在每一世的轮
// 回结算里由本世终局业力折算出来（meritForKarma），只能在这次结
// 算里花（换机缘 / 唤醒秘宝），未花完的在轮回落定时散去、不入任
// 何跨世余额。判官审判（U-038）同读终局业力档 × 死因分类，判决
// 的开局加成在降生时落定。因果量（U-014）= 本世因果清单条目按性
// 质加权 + 终局业力绝对值折算，档位决定下世四维与灵根提升。
const causalitySettleSchema = z.strictObject({
  voluntaryNearEndMonths: z.number().int().min(1).max(120),
  kindWeights: z.strictObject({ "恩": z.number().int().min(0).max(10), "债": z.number().int().min(0).max(10), "仇": z.number().int().min(0).max(10) }),
  karmaPerPoint: z.number().int().min(1).max(1000),
  tiers: z.array(z.strictObject({
    minScore: z.number().int().min(1), name: z.string(), text: z.string(),
    boost: z.strictObject({ body: num, sense: num, fortune: num }),
    rootUp: z.boolean(),
  })).min(1),
});
export type CausalitySettleDef = z.infer<typeof causalitySettleSchema>;
export type CausalityTierDef = CausalitySettleDef["tiers"][number];
export const CAUSALITY_SETTLE: CausalitySettleDef = load("causality-settle.json", causalitySettleSchema, causalitySettleJson);
{
  const bad = (why: string) => new Error(`causality-settle: ${why}`);
  let prev = 0;
  for (const t of CAUSALITY_SETTLE.tiers) {
    if (t.minScore <= prev) throw bad("tiers minScore must be strictly increasing");
    prev = t.minScore;
    for (const v of [t.boost.body, t.boost.sense, t.boost.fortune]) {
      if (!Number.isInteger(v) || v < 0 || v > 10) throw bad(`tier ${t.name} boost values must be integers in [0,10]`);
    }
  }
}
/** U-014：因果量 → 命中的最高档（未达最低档为 null）。 */
export function causalityTierFor(score: number): CausalityTierDef | null {
  let hit: CausalityTierDef | null = null;
  for (const t of CAUSALITY_SETTLE.tiers) if (score >= t.minScore) hit = t;
  return hit;
}

const meritBonusSchema = statBonusSchema.extend({ stones: num.optional(), lifespanYears: num.optional() });
export type MeritBonus = z.infer<typeof meritBonusSchema>;
const meritSchema = z.strictObject({
  karmaPerMerit: z.number().int().min(1).max(1000),
  karmaTiers: z.array(z.strictObject({ key: z.string(), label: z.string(), minKarma: z.number().int().nullable() })).min(2),
  verdicts: z.array(z.strictObject({
    id: z.string(), karmaTier: z.string(), causeKind: z.string(), name: z.string(), text: z.string(),
    bonus: meritBonusSchema, bonusText: z.string(),
  })).min(1),
  fates: z.array(z.strictObject({
    id: z.string(), name: z.string(), desc: z.string(), cost: z.number().int().min(1).max(100),
    bonus: meritBonusSchema, bonusText: z.string(),
  })).min(1),
  dormantTreasures: z.array(z.strictObject({
    artifactId: z.string(), cost: z.number().int().min(1).max(100), desc: z.string(),
  })).min(1),
  extraAwakenStones: z.number().int().min(0).max(10000),
});
export type MeritDef = z.infer<typeof meritSchema>;
export type MeritFateDef = MeritDef["fates"][number];
export type MeritVerdictDef = MeritDef["verdicts"][number];
export const MERIT: MeritDef = load("merit.json", meritSchema, meritJson);
{
  const bad = (why: string) => new Error(`merit: ${why}`);
  const tierKeys = new Set(MERIT.karmaTiers.map((t) => t.key));
  if (tierKeys.size !== MERIT.karmaTiers.length) throw bad("karmaTiers keys duplicated");
  for (let i = 1; i < MERIT.karmaTiers.length; i++) {
    const prev = MERIT.karmaTiers[i - 1]?.minKarma ?? null;
    const cur = MERIT.karmaTiers[i]?.minKarma ?? null;
    if (cur !== null && prev !== null && cur >= prev) throw bad("karmaTiers minKarma must be strictly decreasing (null = floor tier, last only)");
    if (cur === null && i !== MERIT.karmaTiers.length - 1) throw bad("karmaTiers null minKarma only allowed on the last tier");
  }
  const causeKinds = new Set(["longevity", "backfire", "battle", "other", "any"]);
  const verdictSeen = new Set<string>();
  for (const v of MERIT.verdicts) {
    if (!tierKeys.has(v.karmaTier)) throw bad(`verdict ${v.id} references unknown karmaTier ${v.karmaTier}`);
    if (!causeKinds.has(v.causeKind)) throw bad(`verdict ${v.id} has unknown causeKind ${v.causeKind}`);
    const key = `${v.karmaTier}|${v.causeKind}`;
    if (verdictSeen.has(key)) throw bad(`verdict duplicated for ${key}`);
    verdictSeen.add(key);
  }
  for (const t of MERIT.karmaTiers) {
    if (!verdictSeen.has(`${t.key}|any`)) throw bad(`karmaTier ${t.key} has no fallback verdict (causeKind "any")`);
  }
  const fateIds = new Set(MERIT.fates.map((f) => f.id));
  if (fateIds.size !== MERIT.fates.length) throw bad("fates ids duplicated");
  const dormantSeen = new Set<string>();
  for (const d of MERIT.dormantTreasures) {
    if (!ARTIFACTS.some((a) => a.id === d.artifactId)) throw bad(`dormantTreasure references unknown artifact ${d.artifactId}`);
    if (dormantSeen.has(d.artifactId)) throw bad(`dormantTreasure duplicated: ${d.artifactId}`);
    dormantSeen.add(d.artifactId);
  }
}
/** U-038/U-039：本世终局业力 → 本次结算可花的功德（负业力不折功德）。 */
export function meritForKarma(karma: number): number {
  return Math.max(0, Math.floor(karma / MERIT.karmaPerMerit));
}
/** U-038：终局业力 → 功德档（配置表自高向低第一条命中）。 */
export function meritKarmaTierFor(karma: number): MeritDef["karmaTiers"][number] {
  for (const t of MERIT.karmaTiers) if (t.minKarma === null || karma >= t.minKarma) return t;
  return MERIT.karmaTiers[MERIT.karmaTiers.length - 1]!;
}
/** U-038：功德档 × 死因分类 → 判官判决（精确匹配优先、any 兜底，自检保证兜底存在）。 */
export function meritVerdictFor(karmaTierKey: string, causeKind: string): MeritVerdictDef {
  return MERIT.verdicts.find((v) => v.karmaTier === karmaTierKey && v.causeKind === causeKind)
    ?? MERIT.verdicts.find((v) => v.karmaTier === karmaTierKey && v.causeKind === "any")!;
}
export function meritFateById(id: string): MeritFateDef | undefined {
  return MERIT.fates.find((f) => f.id === id);
}
export function dormantTreasureByArtifactId(artifactId: string): MeritDef["dormantTreasures"][number] | undefined {
  return MERIT.dormantTreasures.find((d) => d.artifactId === artifactId);
}

const birthPacksSchema = z.strictObject({
  packs: z.array(z.strictObject({
    id: z.string(), name: z.string(), desc: z.string(),
    origin: z.string(), destinyId: z.string(), rootId: z.string(),
  })).min(3),
});
export type BirthPacksDef = z.infer<typeof birthPacksSchema>;
export type BirthPackDef = BirthPacksDef["packs"][number];
export const BIRTH_PACKS: BirthPacksDef = load("birth-packs.json", birthPacksSchema, birthPacksJson);
{
  const bad = (why: string) => new Error(`birth-packs: ${why}`);
  const ids = new Set(BIRTH_PACKS.packs.map((p) => p.id));
  if (ids.size !== BIRTH_PACKS.packs.length) throw bad("pack ids duplicated");
  for (const p of BIRTH_PACKS.packs) {
    if (!ORIGIN_POOL.includes(p.origin)) throw bad(`pack ${p.id} origin not in origin pool: ${p.origin}`);
    if (!DESTINIES.some((d) => d.id === p.destinyId)) throw bad(`pack ${p.id} references unknown destiny ${p.destinyId}`);
    if (!ROOTS.some((r) => r.id === p.rootId)) throw bad(`pack ${p.id} references unknown root ${p.rootId}`);
  }
}
export function birthPackById(id: string): BirthPackDef | undefined {
  return BIRTH_PACKS.packs.find((p) => p.id === id);
}

// ===== 第 17 批：U-007 轮回通天塔 / U-022 死亡掉落保留取舍 /
// U-052 存活年数折算永久属性点 / U-057 生死簿勾名 / U-062 每世
// 随机金手指 / U-074 结算点亮传承 perk =====
// 六项共用一张配置表（reincarnation-extras.json）：塔层与奖励、
// 掉落保留份额、存活折算比例与上限、勾名价、金手指池、perk 的
// 点亮条件与开局加成全在此处加载 + 自检钉死；状态与结算在
// state.ts / reincarnation.ts / actions-life.ts / actions-legacy.ts，
// 展示在 respond.ts。数值红线：六项都是新增通道，不改 Q1–Q18、
// Q12 记忆率、Q3 修为一成与既有赎回/功德口径。
const extrasBonusSchema = statBonusSchema.extend({ stones: num.optional(), lifespanYears: num.optional() });
export type ExtrasBonus = z.infer<typeof extrasBonusSchema>;
const reincarnationExtrasSchema = z.strictObject({
  tower: z.strictObject({
    floors: z.array(z.strictObject({
      floor: z.number().int().min(1), name: z.string(), power: z.number().int().min(0),
      dc: z.number().int().min(1),
      reward: z.strictObject({ legacy: z.number().int().min(0).max(100).optional(), points: z.number().int().min(0).max(100).optional() }),
      rewardText: z.string(),
    })).min(1),
  }),
  dropKeep: z.strictObject({
    keepSlots: z.number().int().min(1).max(10),
    stonesPerPick: z.number().int().min(1).max(100000),
    oresPerPick: z.number().int().min(1).max(100),
    baitPerPick: z.number().int().min(1).max(1000),
  }),
  survival: z.strictObject({
    yearsPerPoint: z.number().int().min(1).max(1000),
    maxTotalPoints: z.number().int().min(1).max(100),
  }),
  bookOfLife: z.strictObject({ cost: z.number().int().min(1).max(100) }),
  goldenFingers: z.array(z.strictObject({
    id: z.string(), name: z.string(), desc: z.string(),
    weight: z.number().int().min(1).max(1000),
    bonus: extrasBonusSchema, bonusText: z.string(),
    rewardPct: z.number().int().min(0).max(50),
  })).min(1),
  perks: z.array(z.strictObject({
    id: z.string(), name: z.string(), desc: z.string(),
    conditionKind: z.enum(["lives", "realm", "karma", "shards", "cultivation"]),
    conditionMin: z.number().int().min(0), conditionText: z.string(),
    bonus: extrasBonusSchema, bonusText: z.string(),
  })).min(1),
});
export type ReincarnationExtrasDef = z.infer<typeof reincarnationExtrasSchema>;
export type TowerFloorDef = ReincarnationExtrasDef["tower"]["floors"][number];
export type GoldenFingerDef = ReincarnationExtrasDef["goldenFingers"][number];
export type LegacyPerkDef = ReincarnationExtrasDef["perks"][number];
export const REINCARNATION_EXTRAS: ReincarnationExtrasDef = load("reincarnation-extras.json", reincarnationExtrasSchema, reincarnationExtrasJson);
{
  const bad = (why: string) => new Error(`reincarnation-extras: ${why}`);
  const floors = REINCARNATION_EXTRAS.tower.floors;
  for (let i = 0; i < floors.length; i++) {
    const f = floors[i]!;
    if (f.floor !== i + 1) throw bad(`tower floors must be numbered 1..N in order (got ${f.floor} at index ${i})`);
    if (i > 0) {
      const prev = floors[i - 1]!;
      if (f.power < prev.power) throw bad("tower floor power must be non-decreasing");
      if (f.dc <= prev.dc) throw bad("tower floor dc must be strictly increasing");
    }
    if (!f.reward.legacy && !f.reward.points) throw bad(`tower floor ${f.floor} has an empty reward`);
  }
  const fingerIds = new Set(REINCARNATION_EXTRAS.goldenFingers.map((g) => g.id));
  if (fingerIds.size !== REINCARNATION_EXTRAS.goldenFingers.length) throw bad("goldenFingers ids duplicated");
  const perkIds = new Set(REINCARNATION_EXTRAS.perks.map((p) => p.id));
  if (perkIds.size !== REINCARNATION_EXTRAS.perks.length) throw bad("perks ids duplicated");
}
export function towerFloorDef(floor: number): TowerFloorDef | undefined {
  return REINCARNATION_EXTRAS.tower.floors.find((f) => f.floor === floor);
}
export function goldenFingerById(id: string): GoldenFingerDef | undefined {
  return REINCARNATION_EXTRAS.goldenFingers.find((g) => g.id === id);
}
export function legacyPerkById(id: string): LegacyPerkDef | undefined {
  return REINCARNATION_EXTRAS.perks.find((p) => p.id === id);
}

// ===== 第 18 批：U-019 七重天机段位 / U-023 死亡中转区 / U-025
// 承世玉套装重配 / U-026 死亡解锁新开局池 / U-058 死法决定下世
// 身份档位 / U-063 结算评定决定下世出身与灵根档位 =====
// 六项共用一张配置表（rebirth-paths.json）：段位门槛与晋升礼包、
// 稀有命格隔离、出身三档（须恰好划分 ORIGIN_POOL 全池）、评级→
// 出身档下限/灵根档下限、横死出身档上限、中转区路线与出身子集、
// 死亡解锁条目（新出身/新命格全定义在本表）、承世玉被动套装与
// 点数预算全在此处加载 + 自检钉死；状态与结算在 state.ts /
// reincarnation.ts / actions-life.ts / actions-legacy.ts，展示在
// respond.ts。数值红线：六项只动降生抽选的候选池构成与承世玉
// 被动的开局落定，不改 Q11/Q13 抽选本体、Q12 记忆率、Q3 修为
// 一成与 d150 阈值。
const gradePathSchema = z.strictObject({
  originTierMin: z.number().int().min(0).max(2),
  rootTierMin: z.string(),
});
const rebirthPathsSchema = z.strictObject({
  tianji: z.strictObject({
    tiers: z.array(z.strictObject({
      tier: z.number().int().min(1), name: z.string(),
      minLives: z.number().int().min(0), minMarks: z.number().int().min(0),
      giftLegacy: z.number().int().min(0).max(100), giftPoints: z.number().int().min(0).max(100),
    })).length(7),
    rareDestinies: z.array(z.strictObject({
      destinyId: z.string(), minTier: z.number().int().min(1).max(7),
    })).min(1),
  }),
  originTiers: z.strictObject({
    tiers: z.array(z.strictObject({
      id: z.string(), name: z.string(), origins: z.array(z.string()).min(3),
    })).length(3),
  }),
  gradePaths: z.strictObject({ S: gradePathSchema, A: gradePathSchema, B: gradePathSchema, C: gradePathSchema }),
  violentDeathOriginTierMax: z.number().int().min(0).max(2),
  transitRoutes: z.array(z.strictObject({
    id: z.string(), name: z.string(), desc: z.string(), origins: z.array(z.string()),
  })).min(1),
  deathUnlocks: z.array(z.strictObject({
    id: z.string(), kind: z.enum(["origin", "destiny"]), name: z.string(), text: z.string(),
    conditionKind: z.enum(["cause", "lives"]),
    causeKind: z.string(), minRealmIdx: z.number().int().min(0), minLives: z.number().int().min(0),
    origin: z.string().optional(), destiny: destinySchema.optional(),
  })).min(1),
  jadeLoadout: z.strictObject({
    pointsPerLayer: z.number().int().min(1).max(20),
    maxPoints: z.number().int().min(1).max(50),
    passives: z.array(z.strictObject({
      id: z.string(), name: z.string(), desc: z.string(),
      cost: z.number().int().min(1).max(20),
      bonus: extrasBonusSchema, bonusText: z.string(),
    })).min(1),
  }),
});
export type RebirthPathsDef = z.infer<typeof rebirthPathsSchema>;
export type TianjiTierDef = RebirthPathsDef["tianji"]["tiers"][number];
export type DeathUnlockDef = RebirthPathsDef["deathUnlocks"][number];
export type JadePassiveDef = RebirthPathsDef["jadeLoadout"]["passives"][number];
export const REBIRTH_PATHS: RebirthPathsDef = load("rebirth-paths.json", rebirthPathsSchema, rebirthPathsJson);
// 自检引用 LIFE_SUMMARY / ROOT_TIERS（二者在本文件后段才加载），
// 故自检体挂成函数、在文件末尾 assertContentIntegrity 之前调用。
function assertRebirthPaths(): void {
  const bad = (why: string) => new Error(`rebirth-paths: ${why}`);
  const tiers = REBIRTH_PATHS.tianji.tiers;
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i]!;
    if (t.tier !== i + 1) throw bad(`tianji tiers must be numbered 1..7 in order (got ${t.tier} at index ${i})`);
    if (i > 0) {
      const prev = tiers[i - 1]!;
      if (t.minLives < prev.minLives || t.minMarks < prev.minMarks) throw bad("tianji thresholds must be non-decreasing");
      if (t.minLives === prev.minLives && t.minMarks === prev.minMarks) throw bad("tianji thresholds must strictly increase in at least one dimension");
    }
  }
  for (const r of REBIRTH_PATHS.tianji.rareDestinies) {
    if (!DESTINIES.some((d) => d.id === r.destinyId)) throw bad(`rare destiny ${r.destinyId} not in destinies.json`);
  }
  // 出身三档须恰好划分全池（不多不少、不重叠）——U-058/U-063 的
  // 档位映射全靠这张划分，缺一条或重一条都会让某些出身永不出现。
  const seenOrigin = new Map<string, string>();
  for (const t of REBIRTH_PATHS.originTiers.tiers) {
    for (const o of t.origins) {
      if (!ORIGIN_POOL.includes(o)) throw bad(`origin tier ${t.id} lists unknown origin ${o}`);
      if (seenOrigin.has(o)) throw bad(`origin ${o} appears in two tiers (${seenOrigin.get(o)} / ${t.id})`);
      seenOrigin.set(o, t.id);
    }
  }
  for (const o of ORIGIN_POOL) if (!seenOrigin.has(o)) throw bad(`origin ${o} is not in any tier`);
  const tierIds = new Set(REBIRTH_PATHS.originTiers.tiers.map((t) => t.id));
  if (tierIds.size !== 3) throw bad("origin tier ids duplicated");
  for (const [grade, gp] of Object.entries(REBIRTH_PATHS.gradePaths)) {
    if (gp.rootTierMin !== "" && !ROOT_TIERS.tiers.some((t) => t.id === gp.rootTierMin)) throw bad(`grade ${grade} rootTierMin ${gp.rootTierMin} is not a root tier`);
  }
  const routeIds = new Set(REBIRTH_PATHS.transitRoutes.map((r) => r.id));
  if (routeIds.size !== REBIRTH_PATHS.transitRoutes.length) throw bad("transit route ids duplicated");
  if (!routeIds.has("any")) throw bad("transit routes must include the default route \"any\"");
  for (const r of REBIRTH_PATHS.transitRoutes) {
    if (r.id !== "any" && r.origins.length < 3) throw bad(`transit route ${r.id} needs at least 3 origins`);
    for (const o of r.origins) if (!ORIGIN_POOL.includes(o)) throw bad(`transit route ${r.id} lists unknown origin ${o}`);
  }
  const unlockIds = new Set(REBIRTH_PATHS.deathUnlocks.map((u) => u.id));
  if (unlockIds.size !== REBIRTH_PATHS.deathUnlocks.length) throw bad("death unlock ids duplicated");
  for (const u of REBIRTH_PATHS.deathUnlocks) {
    if (u.kind === "origin") {
      if (!u.origin) throw bad(`death unlock ${u.id} is kind=origin but has no origin`);
      if (ORIGIN_POOL.includes(u.origin)) throw bad(`death unlock ${u.id} origin ${u.origin} already in the base pool`);
    } else {
      if (!u.destiny) throw bad(`death unlock ${u.id} is kind=destiny but has no destiny def`);
      if (DESTINIES.some((d) => d.id === u.destiny!.id)) throw bad(`death unlock ${u.id} destiny ${u.destiny!.id} already in destinies.json`);
    }
    if (u.conditionKind === "cause" && !LIFE_SUMMARY.causeKinds.some((k) => k.key === u.causeKind)) throw bad(`death unlock ${u.id} references unknown cause kind ${u.causeKind}`);
  }
  const passiveIds = new Set(REBIRTH_PATHS.jadeLoadout.passives.map((p) => p.id));
  if (passiveIds.size !== REBIRTH_PATHS.jadeLoadout.passives.length) throw bad("jade passive ids duplicated");
  for (const p of REBIRTH_PATHS.jadeLoadout.passives) {
    if (p.cost > REBIRTH_PATHS.jadeLoadout.maxPoints) throw bad(`jade passive ${p.id} costs more than the max budget`);
  }
}
// U-019：按历世世数（已了结的世数）与轮回碑刻录数现算天机段位
// ——取同时满足两道门槛的最高档；纯函数、无副作用，结算生成与
// 响应整形共用同一口径。
export function tianjiTierFor(lives: number, marks: number): TianjiTierDef {
  let cur = REBIRTH_PATHS.tianji.tiers[0]!;
  for (const t of REBIRTH_PATHS.tianji.tiers) {
    if (lives >= t.minLives && marks >= t.minMarks) cur = t;
  }
  return cur;
}
export function tianjiNextTier(tier: number): TianjiTierDef | undefined {
  return REBIRTH_PATHS.tianji.tiers.find((t) => t.tier === tier + 1);
}
export function rareDestinyMinTier(destinyId: string): number {
  return REBIRTH_PATHS.tianji.rareDestinies.find((r) => r.destinyId === destinyId)?.minTier ?? 0;
}
// U-058/U-063：出身名 → 档位序号（0 寒微 / 1 寻常 / 2 体面）；
// 解锁新出身不在三档表里，按寻常档计（返回 1）。
export function originTierIdxOf(origin: string): number {
  const tiers = REBIRTH_PATHS.originTiers.tiers;
  for (let i = 0; i < tiers.length; i++) if (tiers[i]!.origins.includes(origin)) return i;
  return 1;
}
export function transitRouteById(id: string) {
  return REBIRTH_PATHS.transitRoutes.find((r) => r.id === id);
}
export function deathUnlockById(id: string): DeathUnlockDef | undefined {
  return REBIRTH_PATHS.deathUnlocks.find((u) => u.id === id);
}
export function jadePassiveById(id: string): JadePassiveDef | undefined {
  return REBIRTH_PATHS.jadeLoadout.passives.find((p) => p.id === id);
}
// U-025：承世玉套装点数预算 = 祭练层数 × 每层点数（配置表），
// 封顶 maxPoints；已配被动的总价由调用方按 jadePassiveById 累加。
export function jadeBudgetFor(jadeLayers: number): number {
  return Math.min(REBIRTH_PATHS.jadeLoadout.maxPoints, Math.max(0, jadeLayers) * REBIRTH_PATHS.jadeLoadout.pointsPerLayer);
}
export function jadeLoadoutCost(ids: readonly string[]): number {
  return ids.reduce((sum, id) => sum + (jadePassiveById(id)?.cost ?? 0), 0);
}
// ===== 第 19 批：U-046 出身决定功法池 / U-053 镇族器物 / U-059
// 每世任务清单 / U-061 轮回信物（轮回书）/ U-066 本命法宝吞噬
// 进阶 / U-070 每世修为上限（轮回门槛） =====
// 六项共用一张配置表（legacy-paths.json）：出身→功法池映射（须
// 恰好划分 ORIGIN_POOL 全 36 出身、每池至少含凡阶体修与太虚引气
// 两门通用功法，保证任何出身都有法可学、无灵根起步功法恒在
// 池内）、镇族器物每世授法/解锁量、每世任务清单池与完成度奖励
// 档、轮回书价格与夹带清单、法宝吞噬进阶档位、每世修为上限表
// （按境界序号、上限恒大于修满该境所需累计修为，不锁死突破）。
// 状态与结算在 state.ts / reincarnation.ts / actions-life.ts /
// actions-legacy.ts，展示在 respond.ts。数值红线：六项都不改
// Q3 修为一成、Q12 记忆率、突破阈值与既有赎回/寄存口径。
const legacyPathsSchema = z.strictObject({
  originPools: z.array(z.strictObject({
    id: z.string(), name: z.string(), origins: z.array(z.string()).min(1),
    techniqueIds: z.array(z.string()).min(2),
  })).min(1),
  clanRelic: z.strictObject({
    name: z.string(), desc: z.string(),
    perLifeLegacyPoints: z.number().int().min(0).max(10),
    perLifePoints: z.number().int().min(0).max(20),
    teachTechniqueIds: z.array(z.string()).min(1),
  }),
  lifeTasks: z.strictObject({
    pickCount: z.number().int().min(1).max(8),
    pool: z.array(z.strictObject({
      id: z.string(), kind: z.enum(["explore", "arrive", "fight", "cultivate", "craft", "visit", "breakthrough", "sectChore"]),
      need: z.number().int().min(1).max(50), label: z.string(),
    })).min(4),
    rewardTiers: z.array(z.strictObject({
      minPct: z.number().int().min(0).max(100),
      legacy: z.number().int().min(0).max(20), points: z.number().int().min(0).max(50),
    })).min(1),
  }),
  reincarnationBook: z.strictObject({
    name: z.string(), desc: z.string(),
    price: z.number().int().min(1).max(50),
    carryPillsTotal: z.number().int().min(0).max(20),
    carryOresTotal: z.number().int().min(0).max(20),
    carryBait: z.number().int().min(0).max(50),
  }),
  artifactDevour: z.strictObject({
    tiers: z.array(z.strictObject({
      tier: z.number().int().min(1), points: z.number().int().min(1),
    })).min(1).max(9),
  }),
  lifeCultCaps: z.strictObject({
    capsByRealm: z.array(z.number().int().min(1)).min(5),
  }),
});
export type LegacyPathsDef = z.infer<typeof legacyPathsSchema>;
export type OriginPoolDef = LegacyPathsDef["originPools"][number];
export type LifeTaskDef = LegacyPathsDef["lifeTasks"]["pool"][number];
export const LEGACY_PATHS: LegacyPathsDef = load("legacy-paths.json", legacyPathsSchema, legacyPathsJson);
{
  const bad = (why: string) => new Error(`legacy-paths: ${why}`);
  // U-046：出身池须恰好划分全 36 出身（不多不少、不重叠），且
  // 每池恒含凡阶体修（无灵根起步功法）与太虚引气诀两门通用功
  // 法——任何出身都至少有法可学，池子再窄也不锁死开局。
  const seenOrigin = new Map<string, string>();
  for (const p of LEGACY_PATHS.originPools) {
    for (const o of p.origins) {
      if (!ORIGIN_POOL.includes(o)) throw bad(`origin pool ${p.id} lists unknown origin ${o}`);
      if (seenOrigin.has(o)) throw bad(`origin ${o} appears in two pools (${seenOrigin.get(o)} / ${p.id})`);
      seenOrigin.set(o, p.id);
    }
    for (const tid of p.techniqueIds) {
      if (!TECHNIQUES.some((t) => t.id === tid)) throw bad(`origin pool ${p.id} references unknown technique ${tid}`);
    }
    if (!p.techniqueIds.includes("tech_fangu")) throw bad(`origin pool ${p.id} must include tech_fangu (no-root starter)`);
    if (!p.techniqueIds.includes("tech_taixu")) throw bad(`origin pool ${p.id} must include tech_taixu (universal basic)`);
  }
  for (const o of ORIGIN_POOL) if (!seenOrigin.has(o)) throw bad(`origin ${o} is not in any pool`);
  const poolIds = new Set(LEGACY_PATHS.originPools.map((p) => p.id));
  if (poolIds.size !== LEGACY_PATHS.originPools.length) throw bad("origin pool ids duplicated");
  for (const tid of LEGACY_PATHS.clanRelic.teachTechniqueIds) {
    if (!TECHNIQUES.some((t) => t.id === tid)) throw bad(`clan relic teaches unknown technique ${tid}`);
  }
  const taskIds = new Set(LEGACY_PATHS.lifeTasks.pool.map((t) => t.id));
  if (taskIds.size !== LEGACY_PATHS.lifeTasks.pool.length) throw bad("life task ids duplicated");
  if (LEGACY_PATHS.lifeTasks.pickCount > LEGACY_PATHS.lifeTasks.pool.length) throw bad("life task pickCount exceeds pool size");
  for (let i = 1; i < LEGACY_PATHS.lifeTasks.rewardTiers.length; i++) {
    if (LEGACY_PATHS.lifeTasks.rewardTiers[i]!.minPct >= LEGACY_PATHS.lifeTasks.rewardTiers[i - 1]!.minPct) throw bad("life task reward tiers must be strictly descending by minPct");
  }
  for (let i = 1; i < LEGACY_PATHS.artifactDevour.tiers.length; i++) {
    const prev = LEGACY_PATHS.artifactDevour.tiers[i - 1]!;
    const cur = LEGACY_PATHS.artifactDevour.tiers[i]!;
    if (cur.tier !== prev.tier + 1 || cur.points <= prev.points) throw bad("devour tiers must be consecutive with strictly increasing points");
  }
  const caps = LEGACY_PATHS.lifeCultCaps.capsByRealm;
  for (let i = 1; i < caps.length; i++) if (caps[i]! <= caps[i - 1]!) throw bad("life cult caps must strictly increase by realm");
}
// U-046：出身名 → 功法池（解锁新出身等不在表里的出身返回
// undefined，调用方按不设限处理——新出身是奖励，不该反被池子锁）。
export function originPoolFor(origin: string): OriginPoolDef | undefined {
  return LEGACY_PATHS.originPools.find((p) => p.origins.includes(origin));
}
export function lifeTaskDefById(id: string): LifeTaskDef | undefined {
  return LEGACY_PATHS.lifeTasks.pool.find((t) => t.id === id);
}
// U-059：完成度（0–100 整数）→ 奖励档（表序自高而下取首个达标档）。
export function lifeTaskRewardFor(pct: number): { legacy: number; points: number } {
  for (const t of LEGACY_PATHS.lifeTasks.rewardTiers) if (pct >= t.minPct) return { legacy: t.legacy, points: t.points };
  return { legacy: 0, points: 0 };
}
// U-066：吞噬点数 → 进阶档位（0 = 未进阶）。
export function devourTierForPoints(points: number): number {
  let tier = 0;
  for (const t of LEGACY_PATHS.artifactDevour.tiers) if (points >= t.points) tier = t.tier;
  return tier;
}
export function devourNextTierPoints(points: number): number | null {
  for (const t of LEGACY_PATHS.artifactDevour.tiers) if (points < t.points) return t.points;
  return null;
}
// U-070：本世修为上限（按当前境界序号查表，超出表长按末档）。
export function lifeCultCapFor(realmIdx: number): number {
  const caps = LEGACY_PATHS.lifeCultCaps.capsByRealm;
  return caps[Math.min(Math.max(0, realmIdx), caps.length - 1)] ?? 0;
}
export const LEGENDS: LegendsDef = load("legends.json", legendsSchema, legendsJson);
// 第 20 批（U-069/U-120/U-078/U-090/U-097）共用一张配置表
// （revival-paths.json）：散功重修双形态（轮回草价/购买地点、感悟
// 换算系数、感悟→突破难度减免档）、全记忆机会总数、前世感悟的突
// 破难度减免与次数、失忆开局的记忆恢复阶段（按累计碎片数分档、
// 与主线五章对齐）。状态与结算在 state.ts / actions-dispersal.ts /
// actions-life.ts，展示在 respond.ts。数值红线：不改 Q3 修为一成、
// Q12 记忆率与封顶、突破阈值本体（感悟只走 modifier 链减难度）。
const revivalPathsSchema = z.strictObject({
  grassPriceStones: z.number().int().min(1).max(100000),
  grassShopLocationId: z.string().min(1),
  insightPerRealm: z.number().int().min(0).max(50),
  insightPerStage: z.number().int().min(0).max(50),
  insightPerTechLayer: z.number().int().min(0).max(20),
  insightTiers: z.array(z.strictObject({
    minInsight: z.number().int().min(1),
    breakDcDown: z.number().int().min(1).max(30),
  })).min(1).max(8),
  fullMemoryChances: z.number().int().min(1).max(10),
  pastInsightBreakDcDown: z.number().int().min(1).max(30),
  pastInsightCharges: z.number().int().min(1).max(5),
  recoveryStages: z.array(z.strictObject({
    minShards: z.number().int().min(0),
    label: z.string().min(1), text: z.string().min(1),
  })).min(2),
});
export type RevivalPathsDef = z.infer<typeof revivalPathsSchema>;
export type RecoveryStageDef = RevivalPathsDef["recoveryStages"][number];
export const REVIVAL_PATHS: RevivalPathsDef = load("revival-paths.json", revivalPathsSchema, revivalPathsJson);
{
  const bad = (why: string) => new Error(`revival-paths: ${why}`);
  if (!LOCATIONS.some((l) => l.id === REVIVAL_PATHS.grassShopLocationId)) throw bad("grassShopLocationId must be a known location");
  const tiers = REVIVAL_PATHS.insightTiers;
  for (let i = 1; i < tiers.length; i++) {
    if (tiers[i]!.minInsight <= tiers[i - 1]!.minInsight) throw bad("insightTiers minInsight must strictly increase");
    if (tiers[i]!.breakDcDown <= tiers[i - 1]!.breakDcDown) throw bad("insightTiers breakDcDown must strictly increase");
  }
  // U-078：恢复阶段须自 0 枚起、minShards 严格递增、末档恰为碎片
  // 总数（集齐 = 前尘尽复，与主线五章的末章门槛对齐）。
  const stages = REVIVAL_PATHS.recoveryStages;
  if (stages[0]!.minShards !== 0) throw bad("recoveryStages must start at 0 shards");
  for (let i = 1; i < stages.length; i++) if (stages[i]!.minShards <= stages[i - 1]!.minShards) throw bad("recoveryStages minShards must strictly increase");
  if (stages[stages.length - 1]!.minShards !== MAINLINE_TOTAL_SHARDS) throw bad("recoveryStages last stage must equal total shards");
}
// U-120：道境感悟量 → 当前突破难度减免档（未达首档为 0）。
export function daoInsightDcDown(insight: number): number {
  let down = 0;
  for (const t of REVIVAL_PATHS.insightTiers) if (insight >= t.minInsight) down = t.breakDcDown;
  return down;
}
// U-120：下一档感悟门槛（已达末档返回 null）。
export function daoInsightNextTierAt(insight: number): number | null {
  for (const t of REVIVAL_PATHS.insightTiers) if (insight < t.minInsight) return t.minInsight;
  return null;
}
// U-078：累计碎片数 → 当前记忆恢复阶段与下一阶段门槛。
export function memoryRecoveryStageFor(shards: number): { stage: RecoveryStageDef; nextAt: number | null } {
  let cur = REVIVAL_PATHS.recoveryStages[0]!;
  let nextAt: number | null = null;
  for (const s of REVIVAL_PATHS.recoveryStages) {
    if (shards >= s.minShards) cur = s;
    else { nextAt = s.minShards; break; }
  }
  return { stage: cur, nextAt };
}
// 第 21 批（U-082/U-083/U-088/U-089/U-091）共用一张配置表
// （memory-anchors.json）：望乡台生死簿反哺档（了结因果名数 →
// 四维反哺）、每世失物清单（失物/藏处/身份段/找回奖励）、玉简
// 载体（购买地点与三级价/效）、记忆觉醒年龄、劫力（满额与四
// 类历劫入账）。状态与结算在 state.ts / reincarnation.ts /
// actions-life.ts / actions-memory.ts，展示在 respond.ts。数值
// 红线：不改 Q12 记忆率与封顶（劫力/玉简都是判定之外的额外
// 通道）、不改主线碎片总数 9（失物只给传承点/轮回点）。
const statBoostSchema = z.strictObject({
  might: z.number().int().min(0).max(10), sense: z.number().int().min(0).max(10),
  fortune: z.number().int().min(0).max(10), body: z.number().int().min(0).max(10),
});
const memoryAnchorsSchema = z.strictObject({
  bookTiers: z.array(z.strictObject({
    minNames: z.number().int().min(1),
    label: z.string().min(1), text: z.string().min(1),
    boost: statBoostSchema,
  })).min(1).max(8),
  lostItems: z.strictObject({
    findChancePct: z.number().int().min(1).max(100),
    items: z.array(z.strictObject({
      id: z.string().min(1), name: z.string().min(1), locationId: z.string().min(1),
      text: z.string().min(1), identityText: z.string().min(1),
      legacyPoints: z.number().int().min(0).max(20),
      reincarnationPoints: z.number().int().min(0).max(20),
    })).min(3).max(12),
  }),
  jadeSlip: z.strictObject({
    shopLocationId: z.string().min(1),
    levels: z.array(z.strictObject({
      level: z.number().int().min(1), name: z.string().min(1),
      price: z.number().int().min(1).max(100000), text: z.string().min(1),
    })).min(1).max(5),
  }),
  awakenAge: z.number().int().min(1).max(30),
  tribulationPower: z.strictObject({
    maxCharge: z.number().int().min(10).max(1000),
    gains: z.strictObject({
      breakthrough: z.number().int().min(1).max(500),
      tribulation: z.number().int().min(1).max(500),
      calamity: z.number().int().min(1).max(500),
      dodge: z.number().int().min(1).max(500),
    }),
  }),
});
export type MemoryAnchorsDef = z.infer<typeof memoryAnchorsSchema>;
export type BookTierDef = MemoryAnchorsDef["bookTiers"][number];
export type LostItemDef = MemoryAnchorsDef["lostItems"]["items"][number];
export type JadeSlipLevelDef = MemoryAnchorsDef["jadeSlip"]["levels"][number];
export type StatBoost = z.infer<typeof statBoostSchema>;
export const MEMORY_ANCHORS: MemoryAnchorsDef = load("memory-anchors.json", memoryAnchorsSchema, memoryAnchorsJson);
{
  const bad = (why: string) => new Error(`memory-anchors: ${why}`);
  const tiers = MEMORY_ANCHORS.bookTiers;
  for (let i = 1; i < tiers.length; i++) {
    if (tiers[i]!.minNames <= tiers[i - 1]!.minNames) throw bad("bookTiers minNames must strictly increase");
    // 反哺只增不减：任一维不得随档位升高而回落（高档是低档的超集口径）。
    for (const k of ["might", "sense", "fortune", "body"] as const) {
      if (tiers[i]!.boost[k] < tiers[i - 1]!.boost[k]) throw bad(`bookTiers boost.${k} must not decrease across tiers`);
    }
  }
  const itemIds = new Set<string>();
  for (const it of MEMORY_ANCHORS.lostItems.items) {
    if (itemIds.has(it.id)) throw bad(`lostItems duplicate id ${it.id}`);
    itemIds.add(it.id);
    if (!LOCATIONS.some((l) => l.id === it.locationId)) throw bad(`lostItems ${it.id} references unknown location ${it.locationId}`);
    if (it.legacyPoints + it.reincarnationPoints <= 0) throw bad(`lostItems ${it.id} must grant some reward`);
  }
  if (!LOCATIONS.some((l) => l.id === MEMORY_ANCHORS.jadeSlip.shopLocationId)) throw bad("jadeSlip.shopLocationId must be a known location");
  const levels = MEMORY_ANCHORS.jadeSlip.levels;
  for (let i = 0; i < levels.length; i++) {
    if (levels[i]!.level !== i + 1) throw bad("jadeSlip levels must be sequential from 1");
    if (i > 0 && levels[i]!.price <= levels[i - 1]!.price) throw bad("jadeSlip prices must strictly increase");
  }
  const tp = MEMORY_ANCHORS.tribulationPower;
  for (const k of ["breakthrough", "tribulation", "calamity", "dodge"] as const) {
    if (tp.gains[k] > tp.maxCharge) throw bad(`tribulationPower gain ${k} exceeds maxCharge`);
  }
}
// U-082：生死簿已录名数 → 当前反哺档（未达首档返回 null）。
export function bookTierFor(totalNames: number): BookTierDef | null {
  let cur: BookTierDef | null = null;
  for (const t of MEMORY_ANCHORS.bookTiers) if (totalNames >= t.minNames) cur = t;
  return cur;
}
// U-082：下一档反哺门槛（已达末档返回 null）。
export function bookNextTierAt(totalNames: number): number | null {
  for (const t of MEMORY_ANCHORS.bookTiers) if (totalNames < t.minNames) return t.minNames;
  return null;
}
export function bookBoostText(boost: StatBoost): string {
  const parts: string[] = [];
  if (boost.might) parts.push(`战力 +${boost.might}`);
  if (boost.sense) parts.push(`神识 +${boost.sense}`);
  if (boost.fortune) parts.push(`机缘 +${boost.fortune}`);
  if (boost.body) parts.push(`体魄 +${boost.body}`);
  return parts.length > 0 ? parts.join("、") : "无";
}
export function lostItemById(id: string): LostItemDef | undefined {
  return MEMORY_ANCHORS.lostItems.items.find((i) => i.id === id);
}
export function jadeSlipLevelDef(level: number): JadeSlipLevelDef | undefined {
  return MEMORY_ANCHORS.jadeSlip.levels.find((l) => l.level === level);
}
export function jadeSlipMaxLevel(): number {
  return MEMORY_ANCHORS.jadeSlip.levels.length;
}
// 第 22 批（U-092/U-093/U-094/U-095/U-096）共用一张配置表
// （memory-remnants.json）：碎片真伪三态概率与验证耗时（U-092）、
// 死法→结算词条品质档权重（U-093）、残魂附镜多留段数（U-094）、
// 转世道书残页境界档→突破难度直减（U-095）、悟性折损带走比例
// 与封顶（U-096）。状态与结算在 state.ts / reincarnation.ts /
// actions-life.ts / actions-memory.ts，展示在 respond.ts。数值
// 红线：伪碎片永不计入 9 枚集齐数（U-092 防主线卡死靠验证揭
// 伪、不靠放宽总数）；词条档只改 U-049 词条池的出牌构成、不
// 改 Q12 记忆率；道书只加一种突破加成来源、不改 d150 阈值本
// 体（走 breakthroughCheckParams 的难度直减，与破禁法宝同口
// 径）；悟性折损对象是神识、不改修为一成。
const memoryRemnantsSchema = z.strictObject({
  shardAuth: z.strictObject({
    truePct: z.number().int().min(1).max(98),
    brokenPct: z.number().int().min(1).max(98),
    verifyMonths: z.number().int().min(1).max(12),
  }),
  boonTiers: z.strictObject({
    tiers: z.array(z.string().min(1)).min(1).max(6),
    kinds: z.record(z.string(), z.strictObject({
      label: z.string().min(1), note: z.string().min(1),
      weights: z.record(z.string(), z.number().int().min(0).max(100)),
    })),
  }),
  soulMirror: z.strictObject({
    extraFragments: z.number().int().min(1).max(6),
  }),
  daoBook: z.strictObject({
    tiers: z.array(z.strictObject({
      minRealmIdx: z.number().int().min(0).max(20),
      dcDown: z.number().int().min(1).max(30),
      text: z.string().min(1),
    })).min(1).max(8),
  }),
  insightCarry: z.strictObject({
    ratioPct: z.number().int().min(1).max(50),
    cap: z.number().int().min(1).max(30),
  }),
});
export type MemoryRemnantsDef = z.infer<typeof memoryRemnantsSchema>;
export type BoonTierKindDef = MemoryRemnantsDef["boonTiers"]["kinds"][string];
export type DaoBookTierDef = MemoryRemnantsDef["daoBook"]["tiers"][number];
export const MEMORY_REMNANTS: MemoryRemnantsDef = load("memory-remnants.json", memoryRemnantsSchema, memoryRemnantsJson);
{
  const bad = (why: string) => new Error(`memory-remnants: ${why}`);
  const sa = MEMORY_REMNANTS.shardAuth;
  if (sa.truePct + sa.brokenPct >= 100) throw bad("shardAuth truePct + brokenPct must leave room for fakePct (> 0)");
  const bt = MEMORY_REMNANTS.boonTiers;
  for (const kind of ["longevity", "battle", "other", "backfire"]) {
    const def = bt.kinds[kind];
    if (!def) throw bad(`boonTiers missing cause kind ${kind}`);
    let sum = 0;
    for (const [tier, w] of Object.entries(def.weights)) {
      if (!bt.tiers.includes(tier)) throw bad(`boonTiers kind ${kind} references unknown tier ${tier}`);
      sum += w;
    }
    if (sum !== 100) throw bad(`boonTiers kind ${kind} weights must sum to 100 (got ${sum})`);
  }
  const dbTiers = MEMORY_REMNANTS.daoBook.tiers;
  for (let i = 1; i < dbTiers.length; i++) {
    if (dbTiers[i]!.minRealmIdx <= dbTiers[i - 1]!.minRealmIdx) throw bad("daoBook tiers minRealmIdx must strictly increase");
    if (dbTiers[i]!.dcDown <= dbTiers[i - 1]!.dcDown) throw bad("daoBook tiers dcDown must strictly increase");
  }
}
// U-093：死因分类 → 词条品质档定义（未知分类回退横死低档 other）。
export function boonTierKindFor(causeKind: string): BoonTierKindDef {
  return MEMORY_REMNANTS.boonTiers.kinds[causeKind] ?? MEMORY_REMNANTS.boonTiers.kinds["other"]!;
}
// U-095：止步境界序号 → 道书残页档（未达首档返回 null）。
export function daoBookTierFor(realmIdx: number): DaoBookTierDef | null {
  let cur: DaoBookTierDef | null = null;
  for (const t of MEMORY_REMNANTS.daoBook.tiers) if (realmIdx >= t.minRealmIdx) cur = t;
  return cur;
}
// 第 23 批（U-098/U-099/U-101/U-102/U-103/U-104）共用一张配置
// 表（memory-seals.json）：忘情水封印段数与触景地点（U-098）、
// 陨丹开局概率与解除条件（U-099）、知识折算比例与单次封顶
// （U-101，Q29 已定：折轮回点且很少）、跨世底牌成长与加成
// （U-102）、记忆载体等级→多留段数上限（U-103，Q31 已定只做
// 加成）、斩三尸各部带走业力量与「留」折点（U-104）。状态与
// 结算在 state.ts / reincarnation.ts / actions-life.ts，展示在
// respond.ts。数值红线：忘情水只改恢复时机、陨丹只锁社交与
// 记忆展示——两者都不动 Q12 保留率与 d150 阈值；知识折算只
// 认本世新增知识量（跨世计数器防重复折算）；载体加成只多留
// 残片、无载体时 Q12 基础保留一字不动；三尸各部按 Q12 结果
// 打折（未保留时带走业力量减半），打折率本身不动。
const memorySealsSchema = z.strictObject({
  wangqing: z.strictObject({
    segments: z.number().int().min(1).max(8),
    triggers: z.array(z.strictObject({
      locationId: z.string().min(1), sceneText: z.string().min(1),
    })).min(2).max(12),
  }),
  fatePill: z.strictObject({
    chancePct: z.number().int().min(1).max(90),
    unlockRealmIdx: z.number().int().min(0).max(8),
    unlockShards: z.number().int().min(0).max(9),
  }),
  knowledge: z.strictObject({
    unitsPerPoint: z.number().int().min(1).max(20),
    capPerSettle: z.number().int().min(1).max(30),
  }),
  trumpCard: z.strictObject({
    name: z.string().min(1),
    maxLevel: z.number().int().min(1).max(10),
    exploreBonusPerLevel: z.number().int().min(0).max(10),
    hiddenBonusPctPerLevel: z.number().int().min(0).max(10),
  }),
  carrier: z.strictObject({
    maxExtra: z.number().int().min(1).max(8),
    jadeLevelCap: z.number().int().min(1).max(6),
  }),
  corpses: z.strictObject({
    goodCarryKarma: z.number().int().min(1).max(30),
    evilCarryKarma: z.number().int().min(-30).max(-1),
    leavePointsEach: z.number().int().min(0).max(5),
  }),
});
export type MemorySealsDef = z.infer<typeof memorySealsSchema>;
export type WangqingTriggerDef = MemorySealsDef["wangqing"]["triggers"][number];
export const MEMORY_SEALS: MemorySealsDef = load("memory-seals.json", memorySealsSchema, memorySealsJson);
{
  const bad = (why: string) => new Error(`memory-seals: ${why}`);
  const wq = MEMORY_SEALS.wangqing;
  if (wq.triggers.length < wq.segments) throw bad("wangqing triggers must cover segments");
  const seen = new Set<string>();
  for (const t of wq.triggers) {
    if (seen.has(t.locationId)) throw bad(`wangqing duplicate trigger location ${t.locationId}`);
    seen.add(t.locationId);
    if (!LOCATIONS.some((l) => l.id === t.locationId)) throw bad(`wangqing trigger location unknown: ${t.locationId}`);
  }
  // U-101 防膨胀验算：图鉴总知识量（全收录 + 全精通额外计 1）
  // 一次性全折也不得超过「图鉴全满 × 2 世」的量级——比例与封
  // 顶的乘积关系由 unitsPerPoint ≥ 4 与 capPerSettle ≤ 8 的
  // schema 上限保证，此处再验折算封顶恒小于评级发放的最低档，
  // 知识永远只是轮回点的小额来源（Q29）。
  if (MEMORY_SEALS.knowledge.capPerSettle > 8) throw bad("knowledge capPerSettle must stay a minor source (<= 8)");
}
// U-098：触景地点 id → 触发定义（未知地点返回 undefined）。
export function wangqingTriggerById(locationId: string): WangqingTriggerDef | undefined {
  return MEMORY_SEALS.wangqing.triggers.find((t) => t.locationId === locationId);
}
// 第 24 批（修为折损节）共用一张配置表（attrition.json）：器具
// 取低的境界档位上限（U-105：承世玉每层检定加成按 min(层数，
// 本世境界档位上限) 生效）、地牢战利品三档保全比例（U-107：
// 通关全额 / 主动收场 60% / 陨于地牢 30% 入土地庙寄存）、跌
// 落重修开局变体（U-113：概率/前世境界门槛/恢复加成）、封存
// 修为跨世接力（U-119：封存比例/寻回境界）、大突破境界特性
// 池（U-115：通道与仙命同名、数值独立小档、本世有效）。红
// 线：取低只压承世玉的持续检定收益，不动祭练层数本体与套装
// 预算；封存是一成继承之外的额外保留，比例经 sealPct 封顶
// （20% + 一成 10% = 至多三成，防变相全保留）；跌落加成只在
// 境界未追回前世时生效、追回即止。
const realmTraitSchema = z.strictObject({
  id: str, name: str, desc: str,
  channel: z.enum(["cultivatePct", "restHealPct", "exploreBonus", "combatBonus", "breakthroughBonus", "lifespanYears"]),
  value: num, effectText: str,
});
// 第 25 批（修为折损节续）五组新配置，同表维护：家族庄园
// （U-108 修为换家底 / U-118 死前金币升级庄园，共用一座庄园：
// 投入折点、等级门槛、每级惠及后代的开局灵石与修炼加成）、
// 丹药品质（U-116：破境丹三档品质与突破修正、自炼品质门槛）、
// 蓝图三步走（U-117：寻图概率/解锁传承点价/共鸣概率/图鉴池）、
// 根基感悟（U-121：根骨窥伺呈现概率与难度、重修加速与超越
// 奖励）、轮回推演带回（U-122：推演代价/次数/产出率/带回率）。
const pillTierSchema = z.strictObject({
  id: z.enum(["low", "mid", "high"]), name: str,
  breakthroughBonus: z.number().int().min(0).max(15),
});
const blueprintEntrySchema = z.strictObject({
  id: str, kind: z.enum(["artifact", "technique"]), itemId: str,
});
const attrition25Schema = {
  manor: z.strictObject({
    levelThresholds: z.array(z.number().int().positive()).min(1).max(9),
    stonesPerPoint: z.number().int().min(1).max(100),
    cultConvertPct: z.number().int().min(1).max(25),
    cultPerPoint: z.number().int().min(1).max(100),
    startStonesPerLevel: z.number().int().min(0).max(50),
    cultivatePctPerLevel: z.number().int().min(0).max(5),
  }),
  pillQuality: z.strictObject({
    tiers: z.array(pillTierSchema).length(3),
    alchemyMidLevel: z.number().int().min(1).max(9),
    alchemyHighLevel: z.number().int().min(2).max(12),
  }),
  blueprints: z.strictObject({
    findChancePct: z.number().int().min(1).max(25),
    unlockCostLegacy: z.number().int().min(1).max(5),
    resonanceChancePct: z.number().int().min(1).max(50),
    pool: z.array(blueprintEntrySchema).min(1).max(20),
  }),
  rootInsight: z.strictObject({
    presentChancePct: z.number().int().min(1).max(15),
    minRealmIdx: z.number().int().min(0).max(8),
    fightDcBase: z.number().int().min(30).max(110),
    fightDcPerRealm: z.number().int().min(0).max(12),
    recultivateBonusPct: z.number().int().min(1).max(100),
    surpassedBreakthroughBonus: z.number().int().min(0).max(12),
    surpassedCultivatePct: z.number().int().min(0).max(25),
    surrenderKarma: z.number().int().min(0).max(20),
    wardStones: z.number().int().min(0).max(200),
  }),
  simulation: z.strictObject({
    costLegacy: z.number().int().min(0).max(3),
    maxRuns: z.number().int().min(1).max(5),
    yieldPct: z.number().int().min(1).max(60),
    carryPct: z.number().int().min(1).max(20),
  }),
};
// 第 26 批（修为折损节收尾）四组新配置，同表维护：永久属性
// 池（U-125：力量/速度/防御/灵力四维分开加点、轮回保留已分配
// 点数，点数来源 = 每世按总修为折点、单世封顶；与 U-052 存活
// 折算的「自动均分」是两条独立通道）、星蕴星座（U-111/U-112：
// 节点走与仙命/境界特性同名的六通道、数值小档；轮回只留
// keepPct 的已点等级、余下按 legacyDivisor 折传承点；重洗每
// 世一次、退 respecPct）、道经残卷（U-127：探索拾得、随魂保
// 留、转世时指定一卷定向提升一项资质或灵植品质）、突破小游
// 戏（U-110：只做前置考验——完美给寿元奖励、失手走火付代
// 价，d150 判定阈值一字不动）。
const starNodeSchema = z.strictObject({
  id: str, name: str, desc: str, branch: str,
  channel: z.enum(["cultivatePct", "restHealPct", "exploreBonus", "combatBonus", "breakthroughBonus", "lifespanYears"]),
  value: num, max: z.number().int().min(1).max(5), effectText: str,
});
const attrition26Schema = {
  permPool: z.strictObject({
    cultPerPoint: z.number().int().min(100).max(5000),
    perLifeCap: z.number().int().min(1).max(20),
    attrCap: z.number().int().min(1).max(50),
    mightCombatPerPoint: z.number().int().min(0).max(3),
    speedExplorePerPoint: z.number().int().min(0).max(3),
    guardHpPerPoint: z.number().int().min(1).max(30),
    spiritCultPctPerPoint: z.number().int().min(0).max(5),
  }),
  starChart: z.strictObject({
    cultPerPoint: z.number().int().min(100).max(5000),
    perLifeCap: z.number().int().min(1).max(20),
    keepPct: z.number().int().min(10).max(90),
    legacyDivisor: z.number().int().min(1).max(10),
    respecPct: z.number().int().min(10).max(90),
    nodes: z.array(starNodeSchema).min(4).max(24),
  }),
  daoScroll: z.strictObject({
    findChancePct: z.number().int().min(1).max(25),
    holdCap: z.number().int().min(1).max(9),
    statBonus: z.number().int().min(1).max(10),
    herbYieldBonus: z.number().int().min(0).max(3),
    herbSellBonusPct: z.number().int().min(0).max(60),
  }),
  trial: z.strictObject({
    perfectLifespanYears: z.number().int().min(1).max(30),
    poorHpLossPct: z.number().int().min(0).max(50),
  }),
};
// 第 27 批六组新配置，同表维护：入魔倾向（U-129：每世自带、
// 随行为累积、到阈值触发魔化分支——行为加分三源：斗法击杀
// 名册敌手 / 走火被挡下存活 / 血祭坛下注；镇压走神识判定，
// 成功砍半、失败退到阈值下沿并伤气血；堕入魔道则本世魔化
// ——斗法加成 + 业力偏移）、转世形态（U-128：Q27 稀有分支
// ——入魔而死 → 魔化形态、死于走火入魔 → 残魂形态：修为继
// 承按形态比例再折、魔化另带业力偏移、残魂带神识加成与修
// 炼折损，皆只此一世）、梦中技艺（U-130：轮回推演即梦中历
// 世——每推演一次梦中多练一门技艺，降生按转化率折作真实
// 使用次数带回，与 U-122 的修为带回分轨）、劫力资粮
// （U-131：劫力在世可炼化作修为、未耗劫力在结算按点折作
// 下世修为资粮；与 U-091 攒满保记忆互斥——保了记忆便不再
// 折资粮）、残魂复活（U-100：Q26 代价高——息壤稀有掉落、
// 集齐可复活本世而非轮回，复活后本境修为按比例打折、重塑
// 肉身续寿）、技艺全保留清单（U-132：技艺清单范围由本表
// 定——副职四门的熟练度等级跨世不打折，落定为等级门槛次
// 数；U-126 传承槽的全额次数是其上的一条更强通道）。
const attrition27Schema = {
  demon: z.strictObject({
    threshold: z.number().int().min(20).max(300),
    fightKillGain: z.number().int().min(0).max(30),
    backfireSurviveGain: z.number().int().min(0).max(40),
    bloodAltarGain: z.number().int().min(0).max(40),
    suppressDcBase: z.number().int().min(30).max(110),
    suppressDcPerRealm: z.number().int().min(0).max(12),
    suppressCutPct: z.number().int().min(10).max(90),
    suppressFailDrop: z.number().int().min(1).max(50),
    suppressFailHpPct: z.number().int().min(0).max(50),
    embraceKarma: z.number().int().min(-100).max(0),
    embraceCombatBonus: z.number().int().min(0).max(12),
    formStartTendency: z.number().int().min(0).max(100),
  }),
  soulForm: z.strictObject({
    demonInheritPct: z.number().int().min(10).max(100),
    demonKarmaOffset: z.number().int().min(-100).max(0),
    remnantInheritPct: z.number().int().min(10).max(100),
    remnantSenseBonus: z.number().int().min(0).max(10),
    remnantCultivatePct: z.number().int().min(-30).max(0),
  }),
  dreamCraft: z.strictObject({
    usesPerRun: z.number().int().min(1).max(20),
    convertPct: z.number().int().min(1).max(90),
  }),
  tribulationFund: z.strictObject({
    refineCultPerPoint: z.number().int().min(1).max(20),
    salvageCultPerPoint: z.number().int().min(0).max(10),
  }),
  revival: z.strictObject({
    soilFindChancePct: z.number().int().min(1).max(10),
    soilHoldCap: z.number().int().min(1).max(5),
    soilNeed: z.number().int().min(1).max(3),
    keepCultPct: z.number().int().min(10).max(90),
    reviveHpPct: z.number().int().min(10).max(100),
    reviveYears: z.number().int().min(1).max(40),
  }),
  craftLegacy: z.strictObject({
    kinds: z.array(z.enum(["alchemy", "forge", "farm", "fish"])).min(1).max(4),
  }),
};
const attritionSchema = z.strictObject({
  jadeCapByRealm: z.array(z.number().int().min(0).max(99)).min(1).max(12),
  dungeonLoot: z.strictObject({
    orePerFloor: z.number().int().min(1).max(5),
    retreatKeepPct: z.number().int().min(0).max(100),
    deathKeepPct: z.number().int().min(0).max(100),
  }),
  fallen: z.strictObject({
    chancePct: z.number().int().min(1).max(90),
    minPrevRealmIdx: z.number().int().min(0).max(8),
    recoverBonusPct: z.number().int().min(1).max(100),
  }),
  sealedCultivation: z.strictObject({
    sealPct: z.number().int().min(1).max(40),
    retrieveRealmIdx: z.number().int().min(0).max(8),
  }),
  realmTraits: z.strictObject({
    drawCount: z.number().int().min(1).max(5),
    pool: z.array(realmTraitSchema).min(3).max(30),
  }),
  ...attrition25Schema,
  ...attrition26Schema,
  ...attrition27Schema,
});
export type AttritionDef = z.infer<typeof attritionSchema>;
export type RealmTraitDef = z.infer<typeof realmTraitSchema>;
export const ATTRITION: AttritionDef = load("attrition.json", attritionSchema, attritionJson);
{
  const bad = (why: string) => new Error(`attrition: ${why}`);
  // U-107 三档单调：通关 100% ≥ 收场 ≥ 陨落保全（撤退保全更多、
  // 死于 Boss 损失约 70%——deathKeepPct 须落在 20–40 区间）。
  if (ATTRITION.dungeonLoot.retreatKeepPct < ATTRITION.dungeonLoot.deathKeepPct) throw bad("dungeonLoot retreatKeepPct must be >= deathKeepPct");
  if (ATTRITION.dungeonLoot.deathKeepPct < 20 || ATTRITION.dungeonLoot.deathKeepPct > 40) throw bad("dungeonLoot deathKeepPct must stay near 30 (lose ~70%)");
  // U-119 防变相全保留：封存比例 + Q3 一成继承 ≤ 50%。
  if (ATTRITION.sealedCultivation.sealPct + 10 > 50) throw bad("sealedCultivation sealPct too high (seal + 10% inherit must stay <= 50%)");
  const ids = new Set<string>();
  for (const t of ATTRITION.realmTraits.pool) {
    if (ids.has(t.id)) throw bad(`realmTraits duplicate id ${t.id}`);
    ids.add(t.id);
  }
  if (ATTRITION.realmTraits.pool.length < ATTRITION.realmTraits.drawCount) throw bad("realmTraits pool smaller than drawCount");
  // 第 25 批自检：庄园门槛严格递增（等级只升不降）；丹药品质
  // 三档 id 恰为 low/mid/high 且修正不递减、上品封顶 10（防丹
  // 药成必胜手段：+10 仅为 d150 判定的一档修正）；蓝图池引
  // 用真实存在、不得与探索掉落池重叠（已在掉落池的物品无需
  // 蓝图）、id 不重复；推演带回率与修为一成同构（carryPct
  // ≤ 20 且产出率 × 带回率 ≤ 6%，防推演变相全保留）。
  const th = ATTRITION.manor.levelThresholds;
  for (let i = 1; i < th.length; i++) if ((th[i] ?? 0) <= (th[i - 1] ?? 0)) throw bad("manor levelThresholds must strictly increase");
  const tierIds = ATTRITION.pillQuality.tiers.map((t) => t.id).sort().join(",");
  if (tierIds !== "high,low,mid") throw bad("pillQuality tiers must be exactly low/mid/high");
  const bonusBy = (id: string) => ATTRITION.pillQuality.tiers.find((t) => t.id === id)?.breakthroughBonus ?? -1;
  if (!(bonusBy("low") <= bonusBy("mid") && bonusBy("mid") <= bonusBy("high"))) throw bad("pillQuality breakthroughBonus must be non-decreasing low<=mid<=high");
  if (bonusBy("high") > 10) throw bad("pillQuality high tier bonus must stay <= 10 (no pill-guaranteed breakthrough)");
  if (ATTRITION.pillQuality.alchemyHighLevel <= ATTRITION.pillQuality.alchemyMidLevel) throw bad("pillQuality alchemyHighLevel must exceed alchemyMidLevel");
  const dropIds = new Set(ARTIFACT_SOURCES.exploreDrop.pool.map((e) => e.artifactId));
  const bpIds = new Set<string>();
  for (const bp of ATTRITION.blueprints.pool) {
    if (bpIds.has(bp.id)) throw bad(`blueprints duplicate id ${bp.id}`);
    bpIds.add(bp.id);
    if (bp.kind === "artifact") {
      if (!ARTIFACTS.some((a) => a.id === bp.itemId)) throw bad(`blueprints references unknown artifact ${bp.itemId}`);
      if (dropIds.has(bp.itemId)) throw bad(`blueprints artifact ${bp.itemId} already in explore drop pool`);
    } else if (!TECHNIQUES.some((t) => t.id === bp.itemId)) throw bad(`blueprints references unknown technique ${bp.itemId}`);
  }
  if (ATTRITION.simulation.yieldPct * ATTRITION.simulation.carryPct > 600) throw bad("simulation yieldPct*carryPct must stay <= 600 (carry stays a small fraction)");
  // 第 26 批自检：星蕴节点 id 不重复、每级数值小档（单通道全
  // 点满的加成封顶验算：任一检定通道 ≤ +12、修炼 ≤ +20%、
  // 寿元 ≤ +24 年——星蕴是点缀层，不得盖过仙命/境界特性主
  // 通道）；永久属性池单项封顶验算（斗法/探索 ≤ +60、气血
  // ≤ +600、修炼 ≤ +100%——池子按世累积、须防远期膨胀打穿
  // 检定）；残卷拾得概率与持有上限有界；小游戏完美寿元奖
  // 励有界（只奖寿元、不碰判定）。
  const snIds = new Set<string>();
  const chanTotals = new Map<string, number>();
  for (const n of ATTRITION.starChart.nodes) {
    if (snIds.has(n.id)) throw bad(`starChart duplicate node id ${n.id}`);
    snIds.add(n.id);
    chanTotals.set(n.channel, (chanTotals.get(n.channel) ?? 0) + n.value * n.max);
  }
  for (const [ch, total] of chanTotals) {
    const cap = ch === "cultivatePct" ? 20 : ch === "lifespanYears" ? 24 : 12;
    if (total > cap) throw bad(`starChart channel ${ch} total ${total} exceeds cap ${cap}`);
  }
  const pp = ATTRITION.permPool;
  if (pp.attrCap * pp.mightCombatPerPoint > 60) throw bad("permPool might total combat bonus too high");
  if (pp.attrCap * pp.speedExplorePerPoint > 60) throw bad("permPool speed total explore bonus too high");
  if (pp.attrCap * pp.guardHpPerPoint > 600) throw bad("permPool guard total hp bonus too high");
  if (pp.attrCap * pp.spiritCultPctPerPoint > 100) throw bad("permPool spirit total cultivate pct too high");
  // 第 27 批自检：入魔倾向三源加分有界（单世自然累积的量级
  // 与阈值同阶——三源全走事件/判定门控，不得有无门槛刷分
  // 源）；镇压成功必把倾向压回阈值之下（cutPct < 100 且失
  // 败退幅 < 阈值，防镇压后立刻重摆事件刷判定）；魔化斗法
  // 加成小档（≤ +12，与星蕴单通道封顶同级）；转世形态的继
  // 承再折不得高于常态（形态是打折/偏移、不是增益通道）；
  // 梦中技艺转化率 < 100（梦中练的不等于亲手练的）；劫力
  // 资粮折算不得高于在世炼化价（防「攒着等死」优于「活着
  // 炼化」）；复活代价验算——复活保留的本境修为比例 + Q3
  // 一成继承口径互不叠加（复活是本世续命、不走继承），且
  // 息壤需求 ≥ 1、掉落概率 ≤ 10%（Q26：稀有、代价高）。
  const dm = ATTRITION.demon;
  if (dm.fightKillGain + dm.backfireSurviveGain + dm.bloodAltarGain > dm.threshold) throw bad("demon single-source gains must stay below threshold in sum");
  if (dm.suppressFailDrop >= dm.threshold) throw bad("demon suppressFailDrop must stay below threshold");
  if (dm.embraceCombatBonus > 12) throw bad("demon embraceCombatBonus too high");
  if (dm.formStartTendency >= dm.threshold) throw bad("demon formStartTendency must stay below threshold");
  const sf = ATTRITION.soulForm;
  if (sf.demonInheritPct > 100 || sf.remnantInheritPct > 100) throw bad("soulForm inherit pct must not exceed normal inherit");
  if (ATTRITION.dreamCraft.convertPct >= 100) throw bad("dreamCraft convertPct must stay below 100 (dream practice is not real practice)");
  if (ATTRITION.tribulationFund.salvageCultPerPoint > ATTRITION.tribulationFund.refineCultPerPoint) throw bad("tribulationFund salvage rate must not exceed refine rate");
  if (ATTRITION.revival.soilNeed < 1 || ATTRITION.revival.soilFindChancePct > 10) throw bad("revival soil must stay rare (Q26)");
  const clKinds = new Set(ATTRITION.craftLegacy.kinds);
  if (clKinds.size !== ATTRITION.craftLegacy.kinds.length) throw bad("craftLegacy kinds duplicate");
}
export type StarNodeDef = z.infer<typeof starNodeSchema>;
const STAR_NODE_BY_ID = new Map(ATTRITION.starChart.nodes.map((n) => [n.id, n]));
/** 第 26 批 U-111：星蕴节点 id → 定义（未知 id 返回 undefined）。 */
export function starNodeById(id: string): StarNodeDef | undefined {
  return STAR_NODE_BY_ID.get(id);
}
export type PillTierDef = z.infer<typeof pillTierSchema>;
export type BlueprintEntryDef = z.infer<typeof blueprintEntrySchema>;
/** U-117：蓝图条目 id → 定义（未知 id 返回 undefined）。 */
export function blueprintById(id: string): BlueprintEntryDef | undefined {
  return ATTRITION.blueprints.pool.find((b) => b.id === id);
}
/** U-116：丹药品质档 id → 定义（未知 id 回退下品）。 */
export function pillTierById(id: string): PillTierDef {
  return ATTRITION.pillQuality.tiers.find((t) => t.id === id) ?? ATTRITION.pillQuality.tiers[0]!;
}
/** U-105：本世境界下承世玉可生效的层数上限（境界序号越界取末档）。 */
export function jadeLayerCapFor(realmIdx: number): number {
  const caps = ATTRITION.jadeCapByRealm;
  return caps[Math.min(Math.max(0, realmIdx), caps.length - 1)] ?? 0;
}
const REALM_TRAIT_BY_ID = new Map(ATTRITION.realmTraits.pool.map((t) => [t.id, t]));
/** U-115：境界特性 id → 定义（未知 id 返回 undefined）。 */
export function realmTraitById(id: string): RealmTraitDef | undefined {
  return REALM_TRAIT_BY_ID.get(id);
}
export const CORPSE_REBIRTH: CorpseRebirthDef = load("corpse-rebirth.json", corpseRebirthSchema, corpseRebirthJson);
export const RETROCOGNITION: RetrocognitionDef = load("retrocognition.json", retrocognitionSchema, retrocognitionJson);
export const MINDSETS: MindsetsDef = load("mindsets.json", mindsetsSchema, mindsetsJson);
// U-013/U-017/U-018/U-064：本世小传与轮回碑配置——死因分类（match
// 子串按表序匹配、最后一类恒为兜底）、小传开篇/收束句池、保留分层
// 清单（清零/保留两栏的静态条目）、轮回碑成就刻录定义（metric 指
// LifeRecord 的既有字段：grade/age/realm/keepsakes/artifact/cause/
// talents）。加载自检：分类 key 唯一且 openings 覆盖每个 key、碑刻
// id 唯一、metric 合法、两栏非空——任一违反加载即抛错。
const lifeCauseKindSchema = z.strictObject({
  key: z.string(), label: z.string(), match: z.array(z.string()),
});
const lifeTierEntrySchema = z.strictObject({ label: z.string(), note: z.string() });
const steleMarkSchema = z.strictObject({
  id: z.string(), label: z.string(), desc: z.string(),
  metric: z.enum(["grade", "age", "realm", "keepsakes", "artifact", "cause", "talents"]),
  min: num.optional(), values: z.array(z.string()).optional(),
});
const lifeSummarySchema = z.strictObject({
  causeKinds: z.array(lifeCauseKindSchema),
  openings: z.record(z.string(), z.array(z.string())),
  closingsKept: z.array(z.string()),
  closingsSealed: z.array(z.string()),
  // U-109：tiers.permanent 为第 24 批补的第三栏「永久」——永久
  // 装备/被动/稀有资源与 Boss 关键道具解锁的区域，与 keep（跨
  // 世保留）分开列示；旧文件缺此栏时由下方默认值补空数组不合
  // 法——本文件随版本同发，恒有此栏。
  tiers: z.strictObject({ zero: z.array(lifeTierEntrySchema), keep: z.array(lifeTierEntrySchema), permanent: z.array(lifeTierEntrySchema) }),
  stele: z.array(steleMarkSchema),
  // U-085：轮回开箱稀有度分档——按赎回价（传承点）分档，升序、
  // 首档 minCost 恒 0（校验在下方自检块）。
  chestRarity: z.array(z.strictObject({ minCost: num, label: z.string() })),
});
export type LifeSummaryDef = z.infer<typeof lifeSummarySchema>;
export type SteleMarkDef = z.infer<typeof steleMarkSchema>;
export const LIFE_SUMMARY: LifeSummaryDef = load("life-summary.json", lifeSummarySchema, lifeSummaryJson);
{
  const keys = new Set<string>();
  for (const k of LIFE_SUMMARY.causeKinds) {
    if (keys.has(k.key)) throw new Error(`life-summary.json: 死因分类 key 重复 ${k.key}`);
    keys.add(k.key);
    const pool = LIFE_SUMMARY.openings[k.key];
    if (!pool || pool.length === 0) throw new Error(`life-summary.json: 死因分类 ${k.key} 缺开篇句池`);
  }
  if (LIFE_SUMMARY.closingsKept.length === 0 || LIFE_SUMMARY.closingsSealed.length === 0) throw new Error("life-summary.json: 收束句池为空");
  if (LIFE_SUMMARY.tiers.zero.length === 0 || LIFE_SUMMARY.tiers.keep.length === 0) throw new Error("life-summary.json: 保留分层清单两栏不得为空");
  const ids = new Set<string>();
  for (const s of LIFE_SUMMARY.stele) {
    if (ids.has(s.id)) throw new Error(`life-summary.json: 轮回碑刻录 id 重复 ${s.id}`);
    ids.add(s.id);
    if ((s.metric === "age" || s.metric === "keepsakes" || s.metric === "talents") && typeof s.min !== "number") throw new Error(`life-summary.json: 碑刻 ${s.id} 的 metric=${s.metric} 必须带 min`);
    if ((s.metric === "grade" || s.metric === "realm" || s.metric === "cause") && (!s.values || s.values.length === 0)) throw new Error(`life-summary.json: 碑刻 ${s.id} 的 metric=${s.metric} 必须带 values`);
  }
  // U-085：开箱稀有度分档须升序且首档 minCost = 0（任何赎回价都
  // 有档可落），档名不得为空。
  const cr = LIFE_SUMMARY.chestRarity;
  if (cr.length === 0 || cr[0]?.minCost !== 0) throw new Error("life-summary.json: chestRarity 首档 minCost 必须为 0");
  for (let i = 0; i < cr.length; i++) {
    const t = cr[i];
    if (!t || !t.label) throw new Error("life-summary.json: chestRarity 档名为空");
    if (i > 0 && t.minCost <= (cr[i - 1]?.minCost ?? 0)) throw new Error("life-summary.json: chestRarity minCost 必须严格升序");
  }
}
// U-085：按赎回价取开箱稀有度档名（最高一档满足 minCost ≤ cost）。
export function chestRarityLabelFor(cost: number): string {
  let label = LIFE_SUMMARY.chestRarity[0]?.label ?? "寻常";
  for (const t of LIFE_SUMMARY.chestRarity) if (cost >= t.minCost) label = t.label;
  return label;
}

// U-027 转世身职业池：轮回结算三选一转世身的「职业」维——职业
// 只给一份小小的降生附带（灵石/一枚丹药/某维 +1，量级与出身附
// 带同级），与出身、天赋打包成一位候选。加载自检：id 唯一、
// attr/pill 取值合法、数值非负、池至少 3 个（候选要抽三位）。
const professionSchema = z.strictObject({
  id: z.string(), name: z.string(), title: z.string(), desc: z.string(),
  stones: num, pill: z.string(), attr: z.string(), attrAmount: num,
});
const rebirthBodiesSchema = z.strictObject({ professions: z.array(professionSchema) });
export type ProfessionDef = z.infer<typeof professionSchema>;
export type RebirthBodiesDef = z.infer<typeof rebirthBodiesSchema>;
export const REBIRTH_BODIES: RebirthBodiesDef = load("rebirth-bodies.json", rebirthBodiesSchema, rebirthBodiesJson);
{
  const ids = new Set<string>();
  if (REBIRTH_BODIES.professions.length < 3) throw new Error("rebirth-bodies.json: 职业池至少 3 个（转世身候选抽三位）");
  for (const p of REBIRTH_BODIES.professions) {
    if (ids.has(p.id)) throw new Error(`rebirth-bodies.json: 职业 id 重复 ${p.id}`);
    ids.add(p.id);
    if (!Number.isInteger(p.stones) || p.stones < 0) throw new Error(`rebirth-bodies.json: 职业 ${p.id} 的 stones 须为非负整数`);
    if (!["", "heal", "cult", "brk"].includes(p.pill)) throw new Error(`rebirth-bodies.json: 职业 ${p.id} 的 pill 非法（须为 heal/cult/brk 或空）`);
    if (!["", "might", "sense", "fortune", "body"].includes(p.attr)) throw new Error(`rebirth-bodies.json: 职业 ${p.id} 的 attr 非法（须为四维之一或空）`);
    if (!Number.isInteger(p.attrAmount) || p.attrAmount < 0 || p.attrAmount > 3) throw new Error(`rebirth-bodies.json: 职业 ${p.id} 的 attrAmount 须为 0–3 的整数`);
    if ((p.attr === "") !== (p.attrAmount === 0)) throw new Error(`rebirth-bodies.json: 职业 ${p.id} 的 attr 与 attrAmount 须同有同无`);
  }
}
export function professionById(id: string): ProfessionDef | undefined {
  return REBIRTH_BODIES.professions.find((p) => p.id === id);
}
// U-027：职业附带的展示文案（候选卡与降生日志共用一处口径）。
export function professionBonusText(p: ProfessionDef): string {
  const parts: string[] = [];
  if (p.stones > 0) parts.push(`起始灵石 +${p.stones}`);
  if (p.pill) parts.push(`随身${p.pill === "heal" ? "回春丹" : p.pill === "cult" ? "修为丹" : "破境丹"} ×1`);
  if (p.attr) parts.push(`${p.attr === "might" ? "战力" : p.attr === "sense" ? "神识" : p.attr === "fortune" ? "机缘" : "体魄"} +${p.attrAmount}`);
  return parts.length > 0 ? parts.join("、") : "无额外附带";
}

// U-050 新手期保底：前 maxLifeNo 世里、尚无功法的角色在有残页
// 掉落的地点探索时必出可用功法残页（口径见 state.ts 的
// maybeDropTechniquePage）。加载自检：世数上限 1–10。
const rookieGuaranteeSchema = z.strictObject({ maxLifeNo: num });
export type RookieGuaranteeDef = z.infer<typeof rookieGuaranteeSchema>;
export const ROOKIE_GUARANTEE: RookieGuaranteeDef = load("rookie-guarantee.json", rookieGuaranteeSchema, rookieGuaranteeJson);
{
  if (!Number.isInteger(ROOKIE_GUARANTEE.maxLifeNo) || ROOKIE_GUARANTEE.maxLifeNo < 1 || ROOKIE_GUARANTEE.maxLifeNo > 10) throw new Error("rookie-guarantee.json: maxLifeNo 须为 1–10 的整数");
}

// U-080 知识即进度 · 敌手情报：每名敌手的作息（出没规律）与弱点
// 文案——与敌手交过手后记入跨世情报图鉴（state.intelCodex），
// 再遇时在斗法卡上明示。纯文案与记录，不进任何判定公式。
const enemyIntelSchema = z.strictObject({
  enemies: z.array(z.strictObject({ id: str, habit: z.string(), weakness: z.string() })),
});
export type EnemyIntelDef = z.infer<typeof enemyIntelSchema>;
export const ENEMY_INTEL: EnemyIntelDef = load("enemy-intel.json", enemyIntelSchema, enemyIntelJson);
export function enemyIntelById(id: string): { habit: string; weakness: string } | undefined {
  return ENEMY_INTEL.enemies.find((e) => e.id === id);
}

// U-169 宗门档案：青云宗的设定/功法/疗伤/驻地/行事风格/任务倾向/
// 等阶/道统——等阶读 sect-ranks.json，其余为档案文案，只做数据
// 与展示（行事风格对任务倾向的说明是文案口径，不改结算）。
const sectArchiveSchema = z.strictObject({
  sectName: str, tenet: str, lineage: str, base: str, healing: str,
  styleName: str, styleDesc: str, taskTendency: str, techniqueNames: z.array(str),
  // 第 30 批 U-160：门派成长路线落为实结算——专属功法池
  // （routeTechniqueIds，须与 techniqueNames 同指一门门功法，
  // 经 U-163 传功可学）、技能倾向（routeChoreBonus：宗门差
  // 事判定加成）、装备掉落倾向（routeDropStonesPct：斗法获
  // 胜缴获灵石加成 %）。两段 *Text 为档案展示文案，与数值同源。
  routeTechniqueIds: z.array(str).min(1).max(8),
  routeSkillText: str, routeDropText: str,
  routeChoreBonus: z.number().int().min(0).max(10),
  routeDropStonesPct: z.number().int().min(0).max(50),
});
export type SectArchiveDef = z.infer<typeof sectArchiveSchema>;
export const SECT_ARCHIVE: SectArchiveDef = load("sect-archive.json", sectArchiveSchema, sectArchiveJson);
{
  // 第 30 批 U-160：成长路线自检——专属功法池的每门功法必须
  // 真实存在，且其名称须与档案 techniqueNames 一一对应（档案
  // 文案与实结算同指一门门功法，不许两张皮）。
  const bad = (why: string) => new Error(`sect-archive: ${why}`);
  if (SECT_ARCHIVE.routeTechniqueIds.length !== SECT_ARCHIVE.techniqueNames.length) throw bad("routeTechniqueIds must match techniqueNames in length");
  SECT_ARCHIVE.routeTechniqueIds.forEach((id, i) => {
    const t = TECHNIQUES.find((x) => x.id === id);
    if (!t) throw bad(`routeTechniqueIds references unknown technique '${id}'`);
    if (t.name !== SECT_ARCHIVE.techniqueNames[i]) throw bad(`routeTechniqueIds[${i}] name mismatch with techniqueNames`);
  });
}

// U-174 宗门准入与灵根挂钩：拜入时按灵根查准入表定起始位阶
// （天灵根直入内门、废/无灵根先入杂役熬资历）；U-184 遗藏联动：
// 前世遗藏中有 legacyCost ≥ cacheBumpMinLegacyCost 的高品质遗藏
// 时，准入位阶沿位阶序上提一阶（至多提到内门）。加载自检：位阶
// 与灵根 id 必须存在、每个灵根至多被一条规则认领。
const sectAdmissionSchema = z.strictObject({
  entries: z.array(z.strictObject({ rootIds: z.array(str), rankId: str, note: str })),
  cacheBumpMinLegacyCost: num, cacheBumpNote: str,
});
export type SectAdmissionDef = z.infer<typeof sectAdmissionSchema>;
export const SECT_ADMISSION: SectAdmissionDef = load("sect-admission.json", sectAdmissionSchema, sectAdmissionJson);
export function admissionForRoot(rootId: string): { rankId: string; note: string } | undefined {
  return SECT_ADMISSION.entries.find((e) => e.rootIds.includes(rootId));
}

// U-170 宗门 gossip 时效台词：NPC 按当前世界状态（轮回后/时代/
// 妖潮备战窗口/量劫当环/已入宗门）说一句时效话，条件键见
// state.ts 的 gossipLineFor。纯文案，不改任何数值。
export const SECT_GOSSIP_WHEN = ["newLife", "eraTide", "eraRuins", "beastWindow", "calamity", "sectMember", "always"] as const;
export type SectGossipWhen = (typeof SECT_GOSSIP_WHEN)[number];
const sectGossipSchema = z.strictObject({
  lines: z.array(z.strictObject({ id: str, npcIds: z.array(str), when: z.enum(SECT_GOSSIP_WHEN), text: z.string() })),
});
export type SectGossipDef = z.infer<typeof sectGossipSchema>;
export const SECT_GOSSIP: SectGossipDef = load("sect-gossip.json", sectGossipSchema, sectGossipJson);

// U-187 宗门庇护：已入宗门者探索时仇敌寻仇概率按倍率下调；斗法
// 败北时宗门巡逻按概率解围（伤势全数避过）。数值只在此表，触发
// 点见 actions-play.ts（寻仇）与 state.ts 的 resolveFight（解围）。
const sectShelterSchema = z.strictObject({ ambushChanceMult: z.number(), patrolChance: z.number(), patrolText: str });
export type SectShelterDef = z.infer<typeof sectShelterSchema>;
export const SECT_SHELTER: SectShelterDef = load("sect-shelter.json", sectShelterSchema, sectShelterJson);
{
  if (!(SECT_SHELTER.ambushChanceMult > 0 && SECT_SHELTER.ambushChanceMult < 1)) throw new Error("sect-shelter.json: ambushChanceMult 须在 (0, 1) 内");
  if (!(SECT_SHELTER.patrolChance > 0 && SECT_SHELTER.patrolChance < 1)) throw new Error("sect-shelter.json: patrolChance 须在 (0, 1) 内");
}

// 第 28 批宗门经营与乘区配置（sect-estate.json）：
// - zones（U-133 本命法宝乘区）：修炼收益的百分比加成分四条
//   独立乘区——法则 / 本命法宝 / 洞天福地 / 分身。区内来源相
//   加（不互相 compounding）、封顶 capPct；区间相乘（各自一
//   乘、独立取整），谁也不稀释谁。成员归属在 state.ts 的
//   cultivationZonesOf 一处定死：法则 = 命格 + 仙命 + 境界特
//   性；本命法宝 = 法宝 cultPct；洞天福地 = 洞府阵盘 cavePct
//   （在洞府时）+ 家族庄园福荫 + 宗门宝地（U-136）；分身 =
//   本游戏暂无分身类加成来源，此区恒 ×1.00（框架与封顶先
//   立，来源出现时只在 cultivationZonesOf 增一行）。
// - realmSlots（U-134 境界解锁槽位阶梯）：九境各一档——本世
//   同修功法上限（techProgress 进度条目数，当前修习功法不占
//   此限）与承世玉套装件数上限；两列都随境界单调不减。
// - disciples（U-135 招募与安排 / U-141 随机生成）：招募价、
//   名册上限、资质表（权重抽取、月成长、产出倍率——天骄档
//   即「逆天弟子」：成长与产出显著高于常人，U-141 带飞）、
//   姓名池、特长池、修炼方向（苦修/丹道/器道/灵植/外务：
//   修炼倍率与月产出去向）、弟子境界门槛（累计修为 → 九境
//   序号，只供弟子自身进度展示与 U-140 攻伐战力，不碰主角
//   判定与继承数值）。
// - treasures（U-136 建设宝地）：可建宝地——一次性灵石 +
//   建设周期（月），建成后按等级给修炼加成（入洞天福地区
//   结算，只按宝地等级、不改 d150 与继承数值）。
// - ownSect（U-140 自建门派轻量经营）：筑基后耗灵石立派、
//   每月少量维护（欠费停弟子成长）、攻伐天下（冷却 + 胜率
//   基础值 + 赏罚灵石，全走进度条点击，不做 U-139 全套模拟）。
const sectEstateSchema = z.strictObject({
  zones: z.strictObject({
    order: z.array(z.enum(["law", "artifact", "cave", "avatar"])).length(4),
    names: z.strictObject({ law: str, artifact: str, cave: str, avatar: str }),
    caps: z.strictObject({
      law: z.number().int().min(0).max(200), artifact: z.number().int().min(0).max(200),
      cave: z.number().int().min(0).max(200), avatar: z.number().int().min(0).max(200),
    }),
  }),
  realmSlots: z.array(z.strictObject({
    techniqueCap: z.number().int().min(1).max(20), jadePieceCap: z.number().int().min(1).max(12),
  })).length(9),
  disciples: z.strictObject({
    rosterCap: z.number().int().min(1).max(30),
    recruitStones: z.number().int().min(0).max(1000), recruitContrib: z.number().int().min(0).max(100),
    surnames: z.array(str).min(4), givenNames: z.array(str).min(4),
    specialties: z.array(str).min(3),
    aptitudes: z.array(z.strictObject({
      id: str, name: str, weight: z.number().int().min(1).max(100),
      growthPerMonth: z.number().min(0.5).max(30), yieldMult: z.number().min(0.5).max(5),
    })).min(2).max(8),
    directions: z.array(z.strictObject({
      id: str, name: str, cultMult: z.number().min(0.1).max(3),
      yieldKind: z.enum(["none", "stones", "contrib"]), yieldPerMonth: z.number().min(0).max(10),
    })).min(2).max(8),
    realmThresholds: z.array(z.number().int().min(0)).length(9),
    lifespanMinYears: z.number().int().min(20).max(120), lifespanMaxYears: z.number().int().min(30).max(200),
  }),
  treasures: z.array(z.strictObject({
    id: str, name: str, desc: str,
    costStones: z.number().int().min(1).max(5000), buildMonths: z.number().int().min(1).max(24),
    maxLevel: z.number().int().min(1).max(5), cultPctPerLevel: z.number().int().min(1).max(10),
  })).min(1).max(8),
  ownSect: z.strictObject({
    minRealmIdx: z.number().int().min(0).max(8), foundStones: z.number().int().min(1).max(5000),
    upkeepPerMonth: z.number().int().min(0).max(50), defaultName: str,
    campaignCooldownMonths: z.number().int().min(1).max(36),
    campaignWinBasePct: z.number().int().min(5).max(95),
    campaignRewardBaseStones: z.number().int().min(0).max(1000),
    campaignLoseStones: z.number().int().min(0).max(500),
  }),
  // 第 29 批：squad（U-142 六人小队）/ grounds（U-144 驻地地
  // 块）/ activities（U-150 大比 / U-151 品剑 / U-152 簪花 /
  // U-153 内院选拔 / U-154 强榜）。
  squad: z.strictObject({
    maxMembers: z.number().int().min(1).max(12),
    perRealmBonus: z.number().int().min(0).max(10), cultDivisor: z.number().int().min(20).max(10000),
    bonusCap: z.number().int().min(1).max(40), injuryMonths: z.number().int().min(1).max(24),
    growthMult: z.number().min(0.1).max(1),
  }),
  grounds: z.strictObject({
    maxPlots: z.number().int().min(1).max(12),
    homeRestHealBonusPct: z.number().int().min(0).max(100),
    stableTravelCutPct: z.number().int().min(0).max(90),
    tavernIntelMonths: z.number().int().min(1).max(24),
    tavernStones: z.number().int().min(0).max(200), tavernContrib: z.number().int().min(0).max(50),
    buildings: z.array(z.strictObject({
      id: str, name: str, desc: str, effectText: str,
      costStones: z.number().int().min(1).max(5000), buildMonths: z.number().int().min(1).max(24),
    })).min(1).max(8),
  }),
  activities: z.strictObject({
    tournament: z.strictObject({
      rounds: z.number().int().min(1).max(9),
      dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20), dcPerRound: z.number().int().min(0).max(20),
      techniqueFallbackStones: z.number().int().min(0).max(1000),
      placements: z.array(z.strictObject({
        minWins: z.number().int().min(0).max(9), name: str,
        stones: z.number().int().min(0).max(2000), contrib: z.number().int().min(0).max(200),
        technique: z.boolean(),
      })).min(2).max(6),
    }),
    swordMeet: z.strictObject({
      inviteContrib: z.number().int().min(0).max(2000), inviteRankIdx: z.number().int().min(0).max(8),
      dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20),
      winContrib: z.number().int().min(0).max(200), winStones: z.number().int().min(0).max(2000),
    }),
    flowerMeet: z.strictObject({
      cycleYears: z.number().int().min(2).max(20), rounds: z.number().int().min(1).max(9),
      dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20), dcPerRound: z.number().int().min(0).max(20),
      pointsByWins: z.array(z.number().int().min(0).max(50)).min(2).max(10),
      championStones: z.number().int().min(0).max(3000),
      exchangeContribPerPoint: z.number().int().min(1).max(100),
    }),
    innerTrial: z.strictObject({
      fromRankId: str, dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20),
    }),
    rankBoard: z.strictObject({
      size: z.number().int().min(3).max(30),
      powerBase: z.number().int().min(0).max(500), powerStep: z.number().int().min(1).max(100), powerJitter: z.number().int().min(0).max(50),
      dcBase: z.number().int().min(1).max(140), dcPerPowerHalf: z.number().min(0).max(2),
      challengeContrib: z.number().int().min(0).max(200),
      tierPositions: z.array(z.number().int().min(1).max(30)).min(1).max(6),
      monthlyStonesByTier: z.array(z.number().int().min(0).max(1000)).min(1).max(6),
    }),
  }),
  // 第 30 批：wars（U-155 宗派大赛 / U-156 七脉会武 /
  // U-157 宗门战 / U-158 仙魔大战）。宗门声望（sectPrestige）
  // 本世制、base 起步、cap 封顶——一次大战定不了胜负。
  wars: z.strictObject({
    grandMeet: z.strictObject({
      cycleYears: z.number().int().min(2).max(20), rounds: z.number().int().min(1).max(9),
      dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20), dcPerRound: z.number().int().min(0).max(20),
      techniqueFallbackStones: z.number().int().min(0).max(2000),
      rivalSects: z.array(str).min(2).max(12),
      placements: z.array(z.strictObject({
        minWins: z.number().int().min(0).max(9), name: str,
        stones: z.number().int().min(0).max(3000), contrib: z.number().int().min(0).max(300),
        technique: z.boolean(),
      })).min(2).max(6),
    }),
    branchMeet: z.strictObject({
      cycleYears: z.number().int().min(2).max(20), rounds: z.number().int().min(1).max(9),
      dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20), dcPerRound: z.number().int().min(0).max(20),
      branches: z.array(z.strictObject({
        id: str, name: str,
        // 第 32 批 U-179：分峰拜师——每脉一位峰主（即本脉
        // 名师，U-178）与该脉的师承功法池（分峰决定师父人
        // 选与功法倾向）。
        masterName: str, masterTitle: str,
        techniqueIds: z.array(str).min(1).max(4),
      })).length(7),
      prestigeByWins: z.array(z.number().int().min(0).max(50)).min(2).max(10),
      placements: z.array(z.strictObject({
        minWins: z.number().int().min(0).max(9), name: str,
        stones: z.number().int().min(0).max(2000), contrib: z.number().int().min(0).max(200),
      })).min(2).max(6),
    }),
    sectWar: z.strictObject({
      prestigeBase: z.number().int().min(0).max(100), prestigeCap: z.number().int().min(1).max(100),
      discipleBonusPer: z.number().int().min(0).max(5), discipleBonusCap: z.number().int().min(0).max(30),
      modes: z.array(z.strictObject({
        id: str, name: str, desc: str,
        cycleYears: z.number().int().min(2).max(20),
        dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20),
        winPrestige: z.number().int().min(0).max(30), losePrestige: z.number().int().min(0).max(30),
        winStones: z.number().int().min(0).max(3000), winContrib: z.number().int().min(0).max(300),
      })).min(1).max(4),
    }),
    demonWar: z.strictObject({
      minRealmIdx: z.number().int().min(0).max(8), rounds: z.number().int().min(1).max(9),
      dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20), dcPerRound: z.number().int().min(0).max(20),
      winPrestige: z.number().int().min(0).max(40), losePrestige: z.number().int().min(0).max(40),
      winStonesPerWin: z.number().int().min(0).max(500),
      championStones: z.number().int().min(0).max(5000), championContrib: z.number().int().min(0).max(500),
      warDcShift: z.number().int().min(0).max(20),
    }),
  }),
  // 第 31 批：missions（U-173 派弟子外出办差攒资源 / U-177
  // 派弟子下秘境·折损风险）与 special（U-168 青云专属动作
  // 「青云剑阵参悟」）。弟子差遣期间不可修炼、不产出、不
  // 可编入小队，归来在弟子月结里落定（state.ts 的
  // settleDisciplesMonths）；秘境生还率按弟子境界查本表、
  // 派人之前在界面明示。
  missions: z.strictObject({
    errand: z.strictObject({
      name: str, months: z.number().int().min(1).max(24), costStones: z.number().int().min(0).max(1000),
      stonesBase: z.number().int().min(0).max(1000), stonesPerRealm: z.number().int().min(0).max(500),
      desc: str,
    }),
    realm: z.strictObject({
      name: str, months: z.number().int().min(1).max(24), costStones: z.number().int().min(0).max(1000),
      stonesBase: z.number().int().min(0).max(2000), stonesPerRealm: z.number().int().min(0).max(1000),
      surviveBasePct: z.number().int().min(1).max(99), survivePerRealmPct: z.number().int().min(0).max(30),
      surviveCapPct: z.number().int().min(1).max(99),
      desc: str,
    }),
  }),
  special: z.strictObject({
    name: str, desc: str,
    dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20),
    cultGain: z.number().int().min(0).max(500), contribGain: z.number().int().min(0).max(100),
    prestigeGain: z.number().int().min(0).max(30), failHpLoss: z.number().int().min(0).max(50),
  }),
  // 第 32 批：mentorship（U-178 名师拜师 + U-179 分峰师承，
  // 师父与功法池挂在 wars.branchMeet.branches 上）/ favors
  // （U-180 师门人情网）/ rebuild（U-171 重建破败宗门）/
  // facilities（U-172 仙府与造物设施）/ craftPosts（U-186
  // 副职声望入宗任职）/ champion（U-188 圣子争锋）/
  // tribeFall（U-183 部落覆灭开局）。
  mentorship: z.strictObject({
    desc: str,
    minContrib: z.number().int().min(0).max(2000), minRealmIdx: z.number().int().min(0).max(8),
    consultCultBase: z.number().int().min(0).max(1000), consultCultPerRealm: z.number().int().min(0).max(200),
    consultContrib: z.number().int().min(0).max(100),
  }),
  favors: z.strictObject({
    desc: str,
    giftStones: z.number().int().min(0).max(1000), giftFavor: z.number().int().min(1).max(50),
    helpFavor: z.number().int().min(1).max(50), cap: z.number().int().min(10).max(200),
    aidThreshold: z.number().int().min(1).max(200),
    aidCombatBonus: z.number().int().min(0).max(20), aidExploreBonus: z.number().int().min(0).max(20),
  }),
  rebuild: z.strictObject({
    siteName: str, desc: str,
    takeoverStones: z.number().int().min(0).max(5000),
    prosperityCap: z.number().int().min(10).max(1000),
    incomeDivisor: z.number().int().min(1).max(1000),
    rewardLegacyPoints: z.number().int().min(0).max(50), rewardStones: z.number().int().min(0).max(5000),
    builds: z.array(z.strictObject({
      id: str, name: str, desc: str,
      costStones: z.number().int().min(0).max(5000), prosperity: z.number().int().min(1).max(200),
    })).min(2).max(10),
  }),
  facilities: z.array(z.strictObject({
    id: str, name: str, desc: str,
    kind: z.enum(["cult", "alchemy", "forge", "farm", "fish"]),
    costStones: z.number().int().min(1).max(5000), buildMonths: z.number().int().min(1).max(24),
    maxLevel: z.number().int().min(1).max(5), pctPerLevel: z.number().int().min(1).max(30),
  })).min(1).max(8),
  craftPosts: z.strictObject({
    desc: str,
    posts: z.array(z.strictObject({
      id: str, craftKind: str, name: str,
      minLevel: z.number().int().min(1).max(9), rankId: str,
      stipendBonus: z.number().int().min(0).max(500),
      taskContrib: z.number().int().min(0).max(100), taskStones: z.number().int().min(0).max(500),
    })).min(1).max(8),
  }),
  champion: z.strictObject({
    desc: str,
    minRankIdx: z.number().int().min(0).max(8), minRealmIdx: z.number().int().min(0).max(8),
    rounds: z.number().int().min(1).max(9),
    dcBase: z.number().int().min(1).max(140), dcPerRealm: z.number().int().min(0).max(20), dcPerRound: z.number().int().min(0).max(20),
    winRankId: str,
    supportStones: z.number().int().min(0).max(5000), supportContrib: z.number().int().min(0).max(500),
    placements: z.array(z.strictObject({
      minWins: z.number().int().min(0).max(9), name: str,
      stones: z.number().int().min(0).max(5000), contrib: z.number().int().min(0).max(500),
      crown: z.boolean(),
    })).min(2).max(6),
  }),
  tribeFall: z.strictObject({
    desc: str,
    chancePct: z.number().int().min(1).max(50),
    stonesLossPct: z.number().int().min(0).max(90),
    legacyPoints: z.number().int().min(0).max(20),
    enemyIds: z.array(str).min(1).max(8),
  }),
  // 第 33 批：shelter（U-192 宗门庇护与避劫抉择）/
  // declinedHeritage（U-193 没落传承开局）/ bottleneck
  // （U-194 宗门瓶颈期）/ generations（U-195 辈分与任期
  // 制）/ stations（U-197 派驻循环任务）/ rootTest
  // （U-198 测灵根循环任务）。
  shelter: z.strictObject({
    desc: str,
    minRealmIdx: z.number().int().min(0).max(8),
    taskContribCost: z.number().int().min(0).max(2000),
    shelterCombatBonus: z.number().int().min(0).max(20),
    shelterExploreBonus: z.number().int().min(0).max(20),
    strifePrestigeLoss: z.number().int().min(0).max(50),
    strifeMonths: z.number().int().min(1).max(36),
  }),
  declinedHeritage: z.strictObject({
    desc: str,
    chancePct: z.number().int().min(1).max(50),
    steps: z.array(z.strictObject({
      name: str, desc: str,
      contribCost: z.number().int().min(0).max(5000),
    })).min(2).max(6),
    techniqueIds: z.array(str).min(1).max(4),
  }),
  bottleneck: z.strictObject({
    desc: str,
    stagnantLivesThreshold: z.number().int().min(1).max(10),
    yieldPenaltyPct: z.number().int().min(0).max(90),
    opportunityStones: z.number().int().min(0).max(5000),
    opportunityDcBase: z.number().int().min(1).max(140),
    opportunityDcPerRealm: z.number().int().min(0).max(20),
    opportunityCultGain: z.number().int().min(0).max(1000),
  }),
  generations: z.strictObject({
    desc: str,
    yearsPerGeneration: z.number().int().min(1).max(100),
    termYears: z.number().int().min(1).max(40),
    shareBonusPct: z.number().int().min(0).max(200),
  }),
  stations: z.strictObject({
    desc: str,
    stonesBase: z.number().int().min(0).max(100),
    stonesPerRealm: z.number().int().min(0).max(100),
  }),
  rootTest: z.strictObject({
    desc: str,
    costStones: z.number().int().min(0).max(1000),
    newborns: z.number().int().min(1).max(20),
    rootChancePct: z.number().int().min(1).max(60),
  }),
  // 第 34 批：growthLines（U-199 产业/人才/声望多条成长
  // 线）/ ledger（U-200 月度收支账）/ apprentice（U-206
  // 收徒与 U-207 接引人/守护者）/ precepts（U-208 宗门戒
  // 律与审判）/ statusLegacy（U-210 宗门地位随轮回爬升）。
  growthLines: z.strictObject({
    desc: str,
    maxLevel: z.number().int().min(1).max(10),
    costBase: z.number().int().min(0).max(5000),
    costGrowth: z.number().int().min(0).max(5000),
    industryYieldPctPerLevel: z.number().int().min(0).max(50),
    talentRosterPerLevel: z.number().int().min(0).max(5),
    prestigePerLevelPerMonth: z.number().int().min(0).max(10),
    lines: z.array(z.strictObject({ id: str, name: str, desc: str })).length(3),
  }),
  ledger: z.strictObject({
    desc: str,
    stipendPerDisciplePerMonth: z.number().int().min(0).max(50),
    loyaltyDropPerUnpaidMonth: z.number().int().min(0).max(100),
    loyaltyRecoverPerPaidMonth: z.number().int().min(0).max(100),
    loyaltyMax: z.number().int().min(1).max(100),
  }),
  apprentice: z.strictObject({
    desc: str,
    minRealmIdx: z.number().int().min(0).max(8),
    takeStones: z.number().int().min(0).max(5000),
    growthCultPerMonth: z.number().min(0).max(30),
    lifespanYears: z.number().int().min(20).max(200),
    bondGuideStones: z.number().int().min(0).max(2000),
    bondGuideCult: z.number().int().min(0).max(2000),
    bondGuardianStones: z.number().int().min(0).max(2000),
  }),
  precepts: z.strictObject({
    desc: str,
    infractionChancePct: z.number().int().min(0).max(100),
    fineStones: z.number().int().min(0).max(1000),
    seclusionMonths: z.number().int().min(1).max(24),
    expelThreshold: z.number().int().min(1).max(10),
    prestigeLossOnExpel: z.number().int().min(0).max(50),
    list: z.array(z.strictObject({ id: str, name: str, desc: str })).min(2).max(8),
  }),
  statusLegacy: z.strictObject({
    desc: str,
    contribPerRankIdx: z.number().int().min(0).max(200),
    prestigePerRankIdx: z.number().int().min(0).max(50),
    bumpMinRankIdx: z.number().int().min(0).max(5),
    bumpCapRankIdx: z.number().int().min(0).max(5),
  }),
  // 第 37 批 U-231：聚灵阵——布阵等级放大门下弟子月结成长
  // 与产出（costStones 按目标等级逐级列价、长度 = maxLevel）。
  spiritArray: z.strictObject({
    costStones: z.array(z.number().int().min(0).max(100000)),
    growthPctPerLevel: z.number().int().min(0).max(100),
    yieldPctPerLevel: z.number().int().min(0).max(100),
    maxLevel: z.number().int().min(1).max(10),
  }),
  // 第 37 批 U-232：弟子代工——指派弟子代工炼丹/炼器 months
  // 个月，期满按 资质分 + 特长对口加成 + d150 快照掷分 查品
  // 质表产出（炼丹得聚气丹、炼器得法器，槽占折灵石）。
  discipleCraft: z.strictObject({
    months: z.number().int().min(1).max(24),
    specialtyBonus: z.number().int().min(0).max(100),
    aptitudeScore: z.record(str, z.number().int().min(0).max(100)),
    quality: z.array(z.strictObject({
      minScore: z.number().int().min(0).max(400), name: str,
      pillCount: z.number().int().min(0).max(50), artifactTier: z.number().int().min(1).max(7),
    })),
    forgeFallbackStones: z.number().int().min(0).max(1000),
  }),
});
export type SectEstateDef = z.infer<typeof sectEstateSchema>;
export type DiscipleAptitudeDef = SectEstateDef["disciples"]["aptitudes"][number];
export type DiscipleDirectionDef = SectEstateDef["disciples"]["directions"][number];
export type TreasureSiteDef = SectEstateDef["treasures"][number];
export const SECT_ESTATE: SectEstateDef = load("sect-estate.json", sectEstateSchema, sectEstateJson);
export function discipleAptitudeById(id: string): DiscipleAptitudeDef | undefined {
  return SECT_ESTATE.disciples.aptitudes.find((a) => a.id === id);
}
export function discipleDirectionById(id: string): DiscipleDirectionDef | undefined {
  return SECT_ESTATE.disciples.directions.find((d) => d.id === id);
}
export function treasureSiteById(id: string): TreasureSiteDef | undefined {
  return SECT_ESTATE.treasures.find((t) => t.id === id);
}
export type GroundBuildingDef = SectEstateDef["grounds"]["buildings"][number];
export function groundBuildingById(id: string): GroundBuildingDef | undefined {
  return SECT_ESTATE.grounds.buildings.find((b) => b.id === id);
}
/** U-154：强榜某名次（1 起）的月结灵石（按档位表：名次 ≤ tierPositions[i] 取 monthlyStonesByTier[i]，越界取末档）。 */
export function rankMonthlyStonesFor(position: number): number {
  const rb = SECT_ESTATE.activities.rankBoard;
  for (let i = 0; i < rb.tierPositions.length; i++) {
    if (position <= (rb.tierPositions[i] ?? Infinity)) return rb.monthlyStonesByTier[i] ?? rb.monthlyStonesByTier[rb.monthlyStonesByTier.length - 1] ?? 0;
  }
  return rb.monthlyStonesByTier[rb.monthlyStonesByTier.length - 1] ?? 0;
}
/** U-154：挑战强榜某战力的判定难度。 */
export function rankChallengeDcFor(power: number): number {
  const rb = SECT_ESTATE.activities.rankBoard;
  return rb.dcBase + Math.round(power * rb.dcPerPowerHalf);
}
/** U-134：某境界档的槽位上限（同修功法 / 承世玉件数）。 */
export function realmSlotsFor(realmIdx: number): { techniqueCap: number; jadePieceCap: number } {
  const idx = Math.max(0, Math.min(SECT_ESTATE.realmSlots.length - 1, Math.floor(realmIdx) || 0));
  return SECT_ESTATE.realmSlots[idx] ?? { techniqueCap: 1, jadePieceCap: 1 };
}
/** U-135/U-141：弟子累计修为 → 弟子境界序号（0 起，只供弟子自身展示与攻伐战力）。 */
export function discipleRealmIdxFor(cult: number): number {
  const th = SECT_ESTATE.disciples.realmThresholds;
  let idx = 0;
  for (let i = 0; i < th.length; i++) if (cult >= (th[i] ?? 0)) idx = i;
  return idx;
}
{
  const bad = (why: string) => new Error(`sect-estate: ${why}`);
  // U-133：乘区顺序恒为 法则 → 本命法宝 → 洞天福地 → 分身（结
  // 算顺序写死在配置里，改顺序须改表并同步 cultivationZonesOf）。
  if (SECT_ESTATE.zones.order.join(",") !== "law,artifact,cave,avatar") throw bad("zones.order must be law,artifact,cave,avatar");
  // U-134：阶梯两列随境界单调不减（高境界槽位不得少于低境界）。
  for (let i = 1; i < SECT_ESTATE.realmSlots.length; i++) {
    const prev = SECT_ESTATE.realmSlots[i - 1]!; const cur = SECT_ESTATE.realmSlots[i]!;
    if (cur.techniqueCap < prev.techniqueCap || cur.jadePieceCap < prev.jadePieceCap) throw bad("realmSlots must be non-decreasing");
  }
  // U-141：资质 id 唯一；天骄（权重最低档即逆天弟子）的成长与
  // 产出必须显著高于权重最高档（带飞红线：growth ≥ 3 倍、
  // yieldMult ≥ 2 倍），否则「逆天」名不副实。
  const apts = SECT_ESTATE.disciples.aptitudes;
  if (new Set(apts.map((a) => a.id)).size !== apts.length) throw bad("disciple aptitude ids duplicated");
  const byWeight = [...apts].sort((a, b) => a.weight - b.weight);
  const rarest = byWeight[0]!; const commonest = byWeight[byWeight.length - 1]!;
  if (rarest.growthPerMonth < commonest.growthPerMonth * 3) throw bad("prodigy growthPerMonth must be >= 3x the commonest aptitude (U-141 带飞)");
  if (rarest.yieldMult < commonest.yieldMult * 2) throw bad("prodigy yieldMult must be >= 2x the commonest aptitude (U-141 带飞)");
  const dirIds = new Set(SECT_ESTATE.disciples.directions.map((d) => d.id));
  if (dirIds.size !== SECT_ESTATE.disciples.directions.length) throw bad("disciple direction ids duplicated");
  if (!dirIds.has("cultivate")) throw bad("disciples.directions must include the default 'cultivate'");
  const th = SECT_ESTATE.disciples.realmThresholds;
  if (th[0] !== 0) throw bad("disciple realmThresholds must start at 0");
  for (let i = 1; i < th.length; i++) if ((th[i] ?? 0) <= (th[i - 1] ?? 0)) throw bad("disciple realmThresholds must strictly increase");
  if (SECT_ESTATE.disciples.lifespanMaxYears <= SECT_ESTATE.disciples.lifespanMinYears) throw bad("disciple lifespan range inverted");
  const trIds = new Set(SECT_ESTATE.treasures.map((t) => t.id));
  if (trIds.size !== SECT_ESTATE.treasures.length) throw bad("treasure site ids duplicated");
  // 第 29 批：小队加成封顶不得失控（满编 6 人 × 单人上限仍须 ≤ bonusCap 的 2 倍，防斗法膨胀）。
  const sq = SECT_ESTATE.squad;
  if (sq.bonusCap > 40) throw bad("squad bonusCap too large");
  // U-144：驻地建筑 id 唯一、地块上限须容得下全部建筑。
  const gb = SECT_ESTATE.grounds;
  const gbIds = new Set(gb.buildings.map((b) => b.id));
  if (gbIds.size !== gb.buildings.length) throw bad("ground building ids duplicated");
  for (const need of ["home", "tavern", "stable", "prison"]) if (!gbIds.has(need)) throw bad(`grounds.buildings must include '${need}'`);
  if (gb.maxPlots < gb.buildings.length) throw bad("grounds.maxPlots must fit all buildings");
  // U-150：大比名次表按 minWins 严格递减、末位 minWins 必须为 0（任何胜场都有名次）。
  const pl = SECT_ESTATE.activities.tournament.placements;
  for (let i = 1; i < pl.length; i++) if ((pl[i]?.minWins ?? 0) >= (pl[i - 1]?.minWins ?? 0)) throw bad("tournament placements must strictly decrease by minWins");
  if ((pl[pl.length - 1]?.minWins ?? -1) !== 0) throw bad("tournament last placement minWins must be 0");
  if ((pl[0]?.minWins ?? 0) > SECT_ESTATE.activities.tournament.rounds) throw bad("tournament top placement minWins exceeds rounds");
  // U-152：簪花积分表长度 = 轮数 + 1 且单调不减。
  const fm = SECT_ESTATE.activities.flowerMeet;
  if (fm.pointsByWins.length !== fm.rounds + 1) throw bad("flowerMeet pointsByWins length must be rounds + 1");
  for (let i = 1; i < fm.pointsByWins.length; i++) if ((fm.pointsByWins[i] ?? 0) < (fm.pointsByWins[i - 1] ?? 0)) throw bad("flowerMeet pointsByWins must be non-decreasing");
  // U-153：内院选拔的起点位阶必须真实存在。
  if (!SECT_RANKS.some((r) => r.id === SECT_ESTATE.activities.innerTrial.fromRankId)) throw bad("innerTrial.fromRankId must be a sect rank");
  // U-154：强榜档位表等长且名次档严格递增。
  const rb = SECT_ESTATE.activities.rankBoard;
  if (rb.tierPositions.length !== rb.monthlyStonesByTier.length) throw bad("rankBoard tier tables length mismatch");
  for (let i = 1; i < rb.tierPositions.length; i++) if ((rb.tierPositions[i] ?? 0) <= (rb.tierPositions[i - 1] ?? 0)) throw bad("rankBoard tierPositions must strictly increase");
  if ((rb.tierPositions[rb.tierPositions.length - 1] ?? 0) < rb.size) throw bad("rankBoard last tierPosition must cover board size");
  // 第 30 批：wars 自检——大赛/会武名次表同大比口径（严格递
  // 减、末位 0、首位不超轮数）；七脉恰七脉且 id 唯一、声望表
  // 长度 = 轮数 + 1 且单调不减；宗门战模式 id 唯一、声望单次
  // 涨落不得超过封顶的三成（一次大战定不了胜负）；仙魔大战
  // 声望涨落同受此限。
  const checkPlacements = (label: string, list: { minWins: number }[], rounds: number) => {
    for (let i = 1; i < list.length; i++) if ((list[i]?.minWins ?? 0) >= (list[i - 1]?.minWins ?? 0)) throw bad(`${label} placements must strictly decrease by minWins`);
    if ((list[list.length - 1]?.minWins ?? -1) !== 0) throw bad(`${label} last placement minWins must be 0`);
    if ((list[0]?.minWins ?? 0) > rounds) throw bad(`${label} top placement minWins exceeds rounds`);
  };
  const w = SECT_ESTATE.wars;
  checkPlacements("grandMeet", w.grandMeet.placements, w.grandMeet.rounds);
  checkPlacements("branchMeet", w.branchMeet.placements, w.branchMeet.rounds);
  const brIds = new Set(w.branchMeet.branches.map((b) => b.id));
  if (brIds.size !== w.branchMeet.branches.length) throw bad("branchMeet branch ids duplicated");
  if (w.branchMeet.prestigeByWins.length !== w.branchMeet.rounds + 1) throw bad("branchMeet prestigeByWins length must be rounds + 1");
  for (let i = 1; i < w.branchMeet.prestigeByWins.length; i++) if ((w.branchMeet.prestigeByWins[i] ?? 0) < (w.branchMeet.prestigeByWins[i - 1] ?? 0)) throw bad("branchMeet prestigeByWins must be non-decreasing");
  const modeIds = new Set(w.sectWar.modes.map((m) => m.id));
  if (modeIds.size !== w.sectWar.modes.length) throw bad("sectWar mode ids duplicated");
  const swingCap = Math.floor(w.sectWar.prestigeCap * 0.3);
  for (const m of w.sectWar.modes) {
    if (m.winPrestige > swingCap || m.losePrestige > swingCap) throw bad(`sectWar mode '${m.id}' prestige swing exceeds 30% of cap`);
  }
  if (w.demonWar.winPrestige > Math.floor(w.sectWar.prestigeCap * 0.3) + 5 || w.demonWar.losePrestige > Math.floor(w.sectWar.prestigeCap * 0.3) + 5) throw bad("demonWar prestige swing too large");
  if (w.sectWar.prestigeBase > w.sectWar.prestigeCap) throw bad("sectWar prestigeBase exceeds cap");
  // 第 32 批自检——U-179：每脉师父不重名、师承功法池引用必
  // 须真实存在；U-171：重建建设项 id 唯一、繁荣合计须够达
  // 满格（否则重建永远完不成）；U-172：设施 id 唯一、kind=cult
  // 恰一座（仙府）；U-186：任职的副职/位阶引用必须真实存
  // 在；U-188：名次表同会战口径（严格递减、末位 0）、登位
  // 恰一档且为首位、目标位阶真实存在；U-183：仇敌引用必须
  // 是名册敌手；U-180：援手门槛不得高于人情封顶。
  const masterNames = new Set(w.branchMeet.branches.map((b) => b.masterName));
  if (masterNames.size !== w.branchMeet.branches.length) throw bad("branch master names duplicated");
  for (const b of w.branchMeet.branches) {
    for (const tid of b.techniqueIds) if (!TECHNIQUES.some((t) => t.id === tid)) throw bad(`branch '${b.id}' master pool references unknown technique '${tid}'`);
  }
  const rb32 = SECT_ESTATE.rebuild;
  const rbIds = new Set(rb32.builds.map((b) => b.id));
  if (rbIds.size !== rb32.builds.length) throw bad("rebuild build ids duplicated");
  if (rb32.builds.reduce((a, b) => a + b.prosperity, 0) < rb32.prosperityCap) throw bad("rebuild prosperity total below cap (重建永远完不成)");
  const facIds = new Set(SECT_ESTATE.facilities.map((f) => f.id));
  if (facIds.size !== SECT_ESTATE.facilities.length) throw bad("facility ids duplicated");
  if (SECT_ESTATE.facilities.filter((f) => f.kind === "cult").length !== 1) throw bad("facilities must include exactly one cult facility (仙府)");
  for (const post of SECT_ESTATE.craftPosts.posts) {
    if (!(post.craftKind in CRAFT_SKILLS.kinds)) throw bad(`craftPost '${post.id}' references unknown craft kind '${post.craftKind}'`);
    if (!SECT_RANKS.some((r) => r.id === post.rankId)) throw bad(`craftPost '${post.id}' references unknown rank '${post.rankId}'`);
  }
  const postIds = new Set(SECT_ESTATE.craftPosts.posts.map((p) => p.id));
  if (postIds.size !== SECT_ESTATE.craftPosts.posts.length) throw bad("craftPost ids duplicated");
  const ch = SECT_ESTATE.champion;
  checkPlacements("champion", ch.placements, ch.rounds);
  if (ch.placements.filter((p) => p.crown).length !== 1 || !ch.placements[0]?.crown) throw bad("champion must have exactly one crown placement at the top");
  if (!SECT_RANKS.some((r) => r.id === ch.winRankId)) throw bad("champion winRankId must be a sect rank");
  if (SECT_RANKS[ch.minRankIdx]?.id === ch.winRankId) throw bad("champion minRankIdx must be below the crown rank");
  for (const eid of SECT_ESTATE.tribeFall.enemyIds) if (!ENEMIES.some((e) => e.id === eid)) throw bad(`tribeFall references unknown enemy '${eid}'`);
  if (SECT_ESTATE.favors.aidThreshold > SECT_ESTATE.favors.cap) throw bad("favors aidThreshold exceeds cap");
  // 第 33 批自检——U-193：传承线索尽头的高阶功法引用必须
  // 真实存在且为地阶以上（低阶功法撑不起「高阶传承」）；
  // 线索台阶贡献价须逐级递增（越走越深、代价越重）；
  // U-198：单次测灵根的期望检出数不得超过名册上限的一半
  // （检出率封顶，避免弟子泛滥）。
  const dh = SECT_ESTATE.declinedHeritage;
  for (const tid of dh.techniqueIds) {
    const t = TECHNIQUES.find((x) => x.id === tid);
    if (!t) throw bad(`declinedHeritage references unknown technique '${tid}'`);
    if (t.grade !== "地" && t.grade !== "天") throw bad(`declinedHeritage technique '${tid}' must be 地阶 or 天阶`);
  }
  for (let i = 1; i < dh.steps.length; i++) if ((dh.steps[i]?.contribCost ?? 0) <= (dh.steps[i - 1]?.contribCost ?? 0)) throw bad("declinedHeritage steps contribCost must strictly increase");
  const rt = SECT_ESTATE.rootTest;
  if (rt.newborns * rt.rootChancePct / 100 > SECT_ESTATE.disciples.rosterCap / 2) throw bad("rootTest expected finds exceed half the roster cap (弟子泛滥)");
  if (SECT_ESTATE.shelter.strifePrestigeLoss > Math.floor(SECT_ESTATE.wars.sectWar.prestigeCap * 0.3)) throw bad("shelter strife prestige loss exceeds 30% of prestige cap");
  // 第 34 批自检——U-199：成长线恰三条且 id 唯一、固定为
  // 产业/人才/声望（respond 与结算按 id 取线，改名须同步）；
  // U-208：戒律 id 唯一、逐出声望损失同受会战三成上限约
  // 束；U-210：地位折算的定阶上提封顶不得越过长老阶（位
  // 阶表第 5 阶），且触发门槛不得高于封顶。
  const gl = SECT_ESTATE.growthLines;
  const glIds = gl.lines.map((l) => l.id);
  if (new Set(glIds).size !== glIds.length) throw bad("growthLines line ids duplicated");
  for (const need of ["industry", "talent", "prestige"]) if (!glIds.includes(need)) throw bad(`growthLines must include '${need}'`);
  const prIds = new Set(SECT_ESTATE.precepts.list.map((p) => p.id));
  if (prIds.size !== SECT_ESTATE.precepts.list.length) throw bad("precepts list ids duplicated");
  if (SECT_ESTATE.precepts.prestigeLossOnExpel > Math.floor(SECT_ESTATE.wars.sectWar.prestigeCap * 0.3)) throw bad("precepts expel prestige loss exceeds 30% of prestige cap");
  const sl = SECT_ESTATE.statusLegacy;
  if (sl.bumpCapRankIdx > 4 || sl.bumpMinRankIdx > sl.bumpCapRankIdx) throw bad("statusLegacy bump range invalid");
  if (!SECT_RANKS[sl.bumpCapRankIdx]) throw bad("statusLegacy bumpCapRankIdx must be a sect rank");
  // 第 37 批：聚灵阵价格表长度须与 maxLevel 对齐、逐级不降；
  // 弟子代工品质表 minScore 严格递减且末档 0（全覆盖）、资质
  // 分表须覆盖全部弟子资质 id。
  const sa = SECT_ESTATE.spiritArray;
  if (sa.costStones.length !== sa.maxLevel) throw bad("spiritArray.costStones 长度须等于 maxLevel");
  for (let i = 1; i < sa.costStones.length; i++) if (sa.costStones[i]! < sa.costStones[i - 1]!) throw bad("spiritArray.costStones 须逐级不降");
  const dc = SECT_ESTATE.discipleCraft;
  if (dc.quality.length === 0 || dc.quality[dc.quality.length - 1]!.minScore !== 0) throw bad("discipleCraft.quality 末档 minScore 须为 0");
  for (let i = 1; i < dc.quality.length; i++) if (!(dc.quality[i - 1]!.minScore > dc.quality[i]!.minScore)) throw bad("discipleCraft.quality minScore 须严格递减");
  for (const a of SECT_ESTATE.disciples.aptitudes) if (!(a.id in dc.aptitudeScore)) throw bad(`discipleCraft.aptitudeScore 缺资质 ${a.id}`);
}
export type BranchDef = SectEstateDef["wars"]["branchMeet"]["branches"][number];
export function branchById(id: string): BranchDef | undefined {
  return SECT_ESTATE.wars.branchMeet.branches.find((b) => b.id === id);
}
export type FacilityDef = SectEstateDef["facilities"][number];
export function facilityById(id: string): FacilityDef | undefined {
  return SECT_ESTATE.facilities.find((f) => f.id === id);
}
export type SectPostDef = SectEstateDef["craftPosts"]["posts"][number];
export function sectPostById(id: string): SectPostDef | undefined {
  return SECT_ESTATE.craftPosts.posts.find((p) => p.id === id);
}
export type RebuildBuildDef = SectEstateDef["rebuild"]["builds"][number];
export function rebuildBuildById(id: string): RebuildBuildDef | undefined {
  return SECT_ESTATE.rebuild.builds.find((b) => b.id === id);
}

// 第 30 批 U-159/U-163：入宗流派与宗门传功（sect-schools.json）
// ——四流派（剑/魔/体/法）各有判定加成方向与专属功法池；传功
// 按功法品阶分档：解锁境界（teachMinRealmByGrade）与贡献价
// （teachContribByGrade）。流派池互不重叠（池外功法——如九
// 秘——不归任何流派，任何流派都学得了，见 state.ts 的
// techniqueBlockedBySchool）。
const sectSchoolsSchema = z.strictObject({
  schools: z.array(z.strictObject({
    id: str, name: str, desc: str,
    channel: z.enum(["combat", "explore", "breakthrough", "rest"]),
    bonus: z.number().int().min(0).max(10),
    restHealPct: z.number().int().min(0).max(50),
    techniqueIds: z.array(str).min(1).max(8),
  })).length(4),
  teachContribByGrade: z.record(z.string(), z.number().int().min(0).max(1000)),
  teachMinRealmByGrade: z.record(z.string(), z.number().int().min(0).max(8)),
});
export type SectSchoolsDef = z.infer<typeof sectSchoolsSchema>;
export type SectSchoolDef = SectSchoolsDef["schools"][number];
export const SECT_SCHOOLS: SectSchoolsDef = load("sect-schools.json", sectSchoolsSchema, sectSchoolsJson);
export function schoolById(id: string): SectSchoolDef | undefined {
  return SECT_SCHOOLS.schools.find((s) => s.id === id);
}
/** 某门功法归属的流派（不在任何流派池里时为 undefined）。 */
export function schoolOfTechnique(techniqueId: string): SectSchoolDef | undefined {
  return SECT_SCHOOLS.schools.find((s) => s.techniqueIds.includes(techniqueId));
}
/** U-163：该品阶功法的传功解锁境界（表里没有的品阶按最高档处理）。 */
export function teachMinRealmFor(grade: string): number {
  const table = SECT_SCHOOLS.teachMinRealmByGrade;
  return table[grade] ?? Math.max(0, ...Object.values(table));
}
/** U-163：该品阶功法的传功贡献价（表里没有的品阶按最高价处理）。 */
export function teachContribFor(grade: string): number {
  const table = SECT_SCHOOLS.teachContribByGrade;
  return table[grade] ?? Math.max(0, ...Object.values(table));
}
{
  const bad = (why: string) => new Error(`sect-schools: ${why}`);
  const ids = new Set(SECT_SCHOOLS.schools.map((s) => s.id));
  if (ids.size !== SECT_SCHOOLS.schools.length) throw bad("school ids duplicated");
  for (const need of ["sword", "demon", "body", "law"]) if (!ids.has(need)) throw bad(`schools must include '${need}'`);
  const seen = new Set<string>();
  for (const s of SECT_SCHOOLS.schools) {
    for (const tid of s.techniqueIds) {
      if (!TECHNIQUES.some((t) => t.id === tid)) throw bad(`school '${s.id}' references unknown technique '${tid}'`);
      if (seen.has(tid)) throw bad(`technique '${tid}' appears in two school pools`);
      seen.add(tid);
    }
    // 通道与数值的对应关系写死：rest 流派只给休整回复、其余
    // 流派只给判定加成——防止配出「双吃」的流派。
    if (s.channel === "rest" && (s.bonus !== 0 || s.restHealPct <= 0)) throw bad(`school '${s.id}' rest channel must have bonus 0 and restHealPct > 0`);
    if (s.channel !== "rest" && (s.bonus <= 0 || s.restHealPct !== 0)) throw bad(`school '${s.id}' check channel must have bonus > 0 and restHealPct 0`);
  }
  const grades = new Set(TECHNIQUES.map((t) => t.grade));
  for (const g of grades) {
    if (!(g in SECT_SCHOOLS.teachContribByGrade)) throw bad(`teachContribByGrade missing grade '${g}'`);
    if (!(g in SECT_SCHOOLS.teachMinRealmByGrade)) throw bad(`teachMinRealmByGrade missing grade '${g}'`);
  }
}

// 第 31 批 U-161/U-162：开局宗门志向与差异化起手构筑
// （birth-sects.json）——六大宗门各定一种流派打法（映射到
// U-159 四流派之一：志向的判定加成与功法池锁定与入宗所选
// 流派同表同口径，见 state.ts 的 aspirationSchoolDefOf）；
// 起手构筑按「灵根（root:<灵根id>）」与「宗门志向
// （sect:<宗门id>）」两组键各配一套（初始功法 + 法宝 + 灵
// 石），降生时由 applyBirthBuilds 一并落定——构筑只影响起
// 手，不动九境成长曲线。
const birthSectsSchema = z.strictObject({
  sects: z.array(z.strictObject({
    id: str, name: str, schoolId: str, joinable: z.boolean(),
    styleText: str, tendencyText: str,
  })).length(6),
  builds: z.array(z.strictObject({
    key: str, label: str, text: str,
    techniqueId: str, artifactId: str, stones: z.number().int().min(0).max(1000),
  })).min(6),
  techniqueFallbackStones: z.number().int().min(0).max(1000),
  artifactFallbackStones: z.number().int().min(0).max(1000),
});
export type BirthSectsDef = z.infer<typeof birthSectsSchema>;
export type BirthSectDef = BirthSectsDef["sects"][number];
export type BirthBuildDef = BirthSectsDef["builds"][number];
export const BIRTH_SECTS: BirthSectsDef = load("birth-sects.json", birthSectsSchema, birthSectsJson);
export function birthSectById(id: string): BirthSectDef | undefined {
  return BIRTH_SECTS.sects.find((s) => s.id === id);
}
/** 起手构筑查表：key 为 root:<灵根id> 或 sect:<宗门id>。 */
export function birthBuildFor(key: string): BirthBuildDef | undefined {
  return BIRTH_SECTS.builds.find((b) => b.key === key);
}
{
  const bad = (why: string) => new Error(`birth-sects: ${why}`);
  const sectIds = new Set(BIRTH_SECTS.sects.map((s) => s.id));
  if (sectIds.size !== BIRTH_SECTS.sects.length) throw bad("sect ids duplicated");
  const schoolIds = new Set(SECT_SCHOOLS.schools.map((s) => s.id));
  let joinableCount = 0;
  for (const s of BIRTH_SECTS.sects) {
    if (!schoolIds.has(s.schoolId)) throw bad(`sect '${s.id}' maps to unknown school '${s.schoolId}'`);
    if (s.joinable) joinableCount++;
  }
  // 本游戏唯一可拜入的宗门是青云：joinable 恰一宗且须为
  // qingyun（志向自动落流派只对它成立，见 actions-play 的
  // join 分支）；其余五宗只定打法、无拜入门。
  if (joinableCount !== 1 || !BIRTH_SECTS.sects.some((s) => s.id === "qingyun" && s.joinable)) throw bad("exactly one joinable sect and it must be 'qingyun'");
  const rootIds = new Set(ROOTS.map((r) => r.id));
  const keys = new Set<string>();
  for (const b of BIRTH_SECTS.builds) {
    if (keys.has(b.key)) throw bad(`build key '${b.key}' duplicated`);
    keys.add(b.key);
    const [kind, ref] = b.key.split(":");
    if (kind === "root") { if (!ref || !rootIds.has(ref)) throw bad(`build '${b.key}' references unknown root`); }
    else if (kind === "sect") { if (!ref || !sectIds.has(ref)) throw bad(`build '${b.key}' references unknown sect`); }
    else throw bad(`build key '${b.key}' must start with root: or sect:`);
    if (b.techniqueId && !TECHNIQUES.some((t) => t.id === b.techniqueId)) throw bad(`build '${b.key}' references unknown technique '${b.techniqueId}'`);
    if (b.artifactId && !ARTIFACTS.some((a) => a.id === b.artifactId)) throw bad(`build '${b.key}' references unknown artifact '${b.artifactId}'`);
  }
  // 每个灵根都要有自己的起手构筑（U-162 按灵根差异化）。
  for (const r of ROOTS) if (!keys.has(`root:${r.id}`)) throw bad(`missing birth build for root '${r.id}'`);
  for (const s of BIRTH_SECTS.sects) if (!keys.has(`sect:${s.id}`)) throw bad(`missing birth build for sect '${s.id}'`);
}

// U-269 好感数值化：好感统一 0–100 量表，全部增减数值（结识/拜访/
// 双修成败/请教/指点/赠礼/决斗/和解/事件再会调整）与档位收进本表，
// 代码不再散落写死；数值与改前逐项一致（只配置化、不改数值）。
// 同表承载 U-225 同行际遇涨落、U-240 双修成败值、U-270 递减速率、
// U-271 高阶互动累积门槛、U-259 双向轴档位（轴 = 友好 +bond /
// 仇敌 −bond，档位由 friendTiers/enemyTiers 按轴的绝对值查）。
const affectionTierSchema = z.strictObject({ min: num, name: z.string() });
const affectionSchema = z.strictObject({
  meetSuccessMin: num, meetSuccessMax: num, meetFailMin: num, meetFailMax: num,
  visitMin: num, visitMax: num,
  dualSuccessBond: num, dualFailBond: num,
  guidanceBond: num, teachBond: num, giftBond: num,
  duelLoseBond: num, reconcileFailBond: num,
  eventAdjustBond: num,
  companionWinBond: num, companionLoseBond: num,
  decayPeriodMonths: num, decayAmount: num,
  dualGateBond: num, dualGateGifts: num, reconcileGateDuels: num,
  neutralTier: z.string(),
  friendTiers: z.array(affectionTierSchema), enemyTiers: z.array(affectionTierSchema),
});
export type AffectionDef = z.infer<typeof affectionSchema>;
export const AFFECTION: AffectionDef = load("affection.json", affectionSchema, affectionJson);
{
  const bad = (why: string) => new Error(`affection.json: ${why}`);
  const inScale = (v: number) => Number.isInteger(v) && v >= 0 && v <= 100;
  if (!(AFFECTION.meetSuccessMin <= AFFECTION.meetSuccessMax && inScale(AFFECTION.meetSuccessMin) && inScale(AFFECTION.meetSuccessMax))) throw bad("meetSuccess 区间须在 0–100 内且下限不大于上限");
  if (!(AFFECTION.meetFailMin <= AFFECTION.meetFailMax && inScale(AFFECTION.meetFailMin) && inScale(AFFECTION.meetFailMax))) throw bad("meetFail 区间须在 0–100 内且下限不大于上限");
  if (!(AFFECTION.visitMin <= AFFECTION.visitMax && inScale(AFFECTION.visitMin) && inScale(AFFECTION.visitMax))) throw bad("visit 区间须在 0–100 内且下限不大于上限");
  for (const k of ["dualSuccessBond", "dualFailBond", "guidanceBond", "teachBond", "giftBond", "duelLoseBond", "reconcileFailBond", "eventAdjustBond", "companionWinBond", "companionLoseBond", "decayAmount"] as const) {
    if (!inScale(AFFECTION[k]) || AFFECTION[k] <= 0) throw bad(`${k} 须为 1–100 的整数`);
  }
  if (!Number.isInteger(AFFECTION.decayPeriodMonths) || AFFECTION.decayPeriodMonths < 1) throw bad("decayPeriodMonths 须为正整数");
  if (!inScale(AFFECTION.dualGateBond)) throw bad("dualGateBond 须在 0–100 内");
  if (!Number.isInteger(AFFECTION.dualGateGifts) || AFFECTION.dualGateGifts < 0) throw bad("dualGateGifts 须为非负整数");
  if (!Number.isInteger(AFFECTION.reconcileGateDuels) || AFFECTION.reconcileGateDuels < 0) throw bad("reconcileGateDuels 须为非负整数");
  for (const [label, tiers] of [["friendTiers", AFFECTION.friendTiers], ["enemyTiers", AFFECTION.enemyTiers]] as const) {
    if (tiers.length === 0) throw bad(`${label} 不得为空`);
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      if (!t || !inScale(t.min) || !t.name) throw bad(`${label}[${i}] 的 min 须在 0–100 内且 name 非空`);
      if (i > 0 && !(tiers[i - 1]!.min > t.min)) throw bad(`${label} 的 min 须严格递减`);
    }
    if (tiers[tiers.length - 1]!.min !== 0) throw bad(`${label} 末档 min 须为 0（量表全覆盖）`);
  }
  if (!AFFECTION.neutralTier) throw bad("neutralTier 不得为空");
}

// 第 35 批：社交生活配置表（U-211 性格行为参数 / U-214 请教 /
// U-215 同住 / U-216 熟人委托 / U-220 NPC 寿终年龄段 / U-221
// 道侣加成档位 / U-226·U-227 传功门槛与转移）。全部数值只进
// 本表，结算代码不写死。
const socialTraitSchema = z.strictObject({
  name: str, giftPct: num, giftRefuse: z.boolean(), meetDcShift: num,
  proactiveMonthlyPct: num, proactiveBond: num,
});
const socialLifeSchema = z.strictObject({
  traits: z.record(str, socialTraitSchema),
  consult: z.strictObject({ dc: num, profUses: num, successBond: num, failBond: num }),
  cohabit: z.strictObject({ gateBond: num, bondPerMonth: num, nightTalkCult: num, nightTalkBond: num, sparCult: num, sparBond: num, sparFailHp: num, sparFailBond: num }),
  commission: z.strictObject({
    months: num, bond: num, failBond: num,
    kinds: z.array(z.strictObject({ id: str, name: str, needText: str, rewardStones: num })),
  }),
  npcDeath: z.strictObject({ ageFracMin: num, ageFracMax: num, successorBondPct: num }),
  partner: z.strictObject({
    cultivateTiers: z.array(z.strictObject({ minBond: num, pct: num })),
    breakthroughPerRealm: num, breakthroughCap: num,
  }),
  empower: z.strictObject({ gateBond: num, costCult: num, cooldownMonths: num, teachIncomePerCult: num }),
});
export type SocialLifeDef = z.infer<typeof socialLifeSchema>;
export type SocialTraitDef = z.infer<typeof socialTraitSchema>;
export const SOCIAL_LIFE: SocialLifeDef = load("social-life.json", socialLifeSchema, socialLifeJson);
{
  const bad = (why: string) => new Error(`social-life.json: ${why}`);
  const traitIds = new Set(Object.keys(SOCIAL_LIFE.traits));
  if (traitIds.size === 0) throw bad("traits 不得为空");
  for (const [id, t] of Object.entries(SOCIAL_LIFE.traits)) {
    if (!t.name) throw bad(`traits.${id} name 不得为空`);
    if (t.giftPct < -100 || t.giftPct > 200) throw bad(`traits.${id} giftPct 须在 -100..200`);
    if (t.proactiveMonthlyPct < 0 || t.proactiveMonthlyPct > 50) throw bad(`traits.${id} proactiveMonthlyPct 须在 0..50`);
  }
  for (const npc of NPCS) {
    if (!traitIds.has(npc.personality)) throw bad(`NPC ${npc.id} 的性格 ${npc.personality} 不在 traits 表`);
    if (!(npc.specialty in CRAFT_SKILLS.kinds)) throw bad(`NPC ${npc.id} 的所长 ${npc.specialty} 不是副职 id`);
    if (!Number.isInteger(npc.lifespanYears) || npc.lifespanYears < 30 || npc.lifespanYears > 2000) throw bad(`NPC ${npc.id} 寿数须为 30..2000 的整数年`);
  }
  const kinds = SOCIAL_LIFE.commission.kinds;
  if (kinds.length === 0) throw bad("commission.kinds 不得为空");
  if (new Set(kinds.map((k) => k.id)).size !== kinds.length) throw bad("commission.kinds id 须唯一");
  for (const k of kinds) if (k.rewardStones < 0) throw bad(`commission ${k.id} rewardStones 不得为负`);
  if (SOCIAL_LIFE.commission.months < 1 || SOCIAL_LIFE.commission.months > 36) throw bad("commission.months 须在 1..36");
  const tiers = SOCIAL_LIFE.partner.cultivateTiers;
  if (tiers.length === 0 || tiers[tiers.length - 1]!.minBond !== 0) throw bad("partner.cultivateTiers 末档 minBond 须为 0（全覆盖）");
  for (let i = 1; i < tiers.length; i++) if (!(tiers[i - 1]!.minBond > tiers[i]!.minBond)) throw bad("partner.cultivateTiers minBond 须严格递减");
  for (const t of tiers) if (t.pct < 0 || t.pct > 50) throw bad("partner.cultivateTiers pct 须在 0..50");
  if (!(SOCIAL_LIFE.npcDeath.ageFracMin > 0 && SOCIAL_LIFE.npcDeath.ageFracMin < SOCIAL_LIFE.npcDeath.ageFracMax && SOCIAL_LIFE.npcDeath.ageFracMax <= 1)) throw bad("npcDeath 年龄段须满足 0 < min < max <= 1");
  if (SOCIAL_LIFE.empower.gateBond < 1 || SOCIAL_LIFE.empower.gateBond > 100) throw bad("empower.gateBond 须在 1..100");
  if (SOCIAL_LIFE.empower.costCult < 1) throw bad("empower.costCult 须为正");
}
/** 第 35 批 U-211：按 NPC 查性格定义（未知性格回退中性参数）。 */
export function npcTraitDefOf(npc: NpcDef | undefined): SocialTraitDef {
  const t = npc ? SOCIAL_LIFE.traits[npc.personality] : undefined;
  return t ?? { name: "", giftPct: 0, giftRefuse: false, meetDcShift: 0, proactiveMonthlyPct: 0, proactiveBond: 0 };
}

// 第 36 批：关系路线配置表（U-212 多线结局试点 / U-213 道侣分化 /
// U-217 死亡间隙 / U-218 聊天结交 / U-219 红尘道侣 / U-222 道侣
// 配装上阵 / U-228 主线章节关系变化 / U-229 仇敌转道友）。全部
// 数值只进本表，结算代码不写死。
const socialRoutesSchema = z.strictObject({
  lines: z.strictObject({ gateBond: num, endingBond: num, rivalGrudge: num, pilotNpcIds: z.array(str), bondEnding: str, rivalEnding: str, fadeEnding: str }),
  partnerPath: z.strictObject({ gateBond: num, allyBond: num, allyCultPct: num, allyBreakBonus: num, rivalGrudge: num }),
  deathInterval: z.strictObject({ talks: num, talkBond: num, gatekeeperBond: num, gatekeeperName: str, gatekeeperTitle: str }),
  chat: z.strictObject({ dc: num, successBond: num, failBond: num, bondExisting: num }),
  mortal: z.strictObject({ npcId: str, outingKarma: num, outingHp: num, outingBond: num, cooldownMonths: num }),
  partnerGear: z.strictObject({ tiers: z.array(z.strictObject({ tier: num, name: str, cost: num, bonus: num })) }),
  chapterRelations: z.array(z.strictObject({ need: num, friendBond: num, partnerBond: num, masterBond: num, discipleBond: num, enemyBond: num })),
  chapterPromote: z.strictObject({ bond: num, title: str }),
  enemyTurn: z.strictObject({ jointGrudgeDown: num, neutralBond: num, turnCostStones: num }),
});
export type SocialRoutesDef = z.infer<typeof socialRoutesSchema>;
export type ChapterRelationDef = SocialRoutesDef["chapterRelations"][number];
export const SOCIAL_ROUTES: SocialRoutesDef = load("social-routes.json", socialRoutesSchema, socialRoutesJson);
{
  const bad = (why: string) => new Error(`social-routes.json: ${why}`);
  const npcIds = new Set(NPCS.map((n) => n.id));
  for (const id of SOCIAL_ROUTES.lines.pilotNpcIds) if (!npcIds.has(id)) throw bad(`lines.pilotNpcIds 含未知 NPC ${id}`);
  if (SOCIAL_ROUTES.lines.pilotNpcIds.length === 0) throw bad("lines.pilotNpcIds 不得为空（U-212 试点至少 1 位）");
  if (!npcIds.has(SOCIAL_ROUTES.mortal.npcId)) throw bad(`mortal.npcId ${SOCIAL_ROUTES.mortal.npcId} 不是已知 NPC`);
  const mortalNpc = NPCS.find((n) => n.id === SOCIAL_ROUTES.mortal.npcId);
  if (mortalNpc && mortalNpc.kind !== "partner") throw bad("mortal.npcId 必须是道侣类 NPC（红尘道侣只从道侣线转）");
  if (!(SOCIAL_ROUTES.lines.gateBond >= 1 && SOCIAL_ROUTES.lines.gateBond < SOCIAL_ROUTES.lines.endingBond && SOCIAL_ROUTES.lines.endingBond <= 100)) throw bad("lines 门槛须满足 1 ≤ gateBond < endingBond ≤ 100");
  if (!(SOCIAL_ROUTES.partnerPath.gateBond >= 1 && SOCIAL_ROUTES.partnerPath.gateBond <= 100)) throw bad("partnerPath.gateBond 须在 1..100");
  if (!Number.isInteger(SOCIAL_ROUTES.deathInterval.talks) || SOCIAL_ROUTES.deathInterval.talks < 1 || SOCIAL_ROUTES.deathInterval.talks > 9) throw bad("deathInterval.talks 须为 1..9 的整数");
  const tiers = SOCIAL_ROUTES.partnerGear.tiers;
  if (tiers.length === 0) throw bad("partnerGear.tiers 不得为空");
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i]!;
    if (t.tier !== i + 1) throw bad("partnerGear.tiers 的 tier 须自 1 起连续");
    if (t.cost < 0 || t.bonus < 0) throw bad("partnerGear cost/bonus 不得为负");
    if (i > 0 && !(t.bonus > tiers[i - 1]!.bonus)) throw bad("partnerGear bonus 须逐档递增");
  }
  const chapterNeeds = new Set(MAINLINE_CHAPTERS.map((ch) => ch.need));
  const seenNeeds = new Set<number>();
  for (const cr of SOCIAL_ROUTES.chapterRelations) {
    if (!chapterNeeds.has(cr.need)) throw bad(`chapterRelations need ${cr.need} 不是主线章节门槛`);
    if (seenNeeds.has(cr.need)) throw bad(`chapterRelations need ${cr.need} 重复`);
    seenNeeds.add(cr.need);
  }
  if (!(SOCIAL_ROUTES.chapterPromote.bond >= 1 && SOCIAL_ROUTES.chapterPromote.bond <= 100)) throw bad("chapterPromote.bond 须在 1..100");
  if (!(SOCIAL_ROUTES.enemyTurn.neutralBond >= 0 && SOCIAL_ROUTES.enemyTurn.neutralBond <= 100)) throw bad("enemyTurn.neutralBond 须在 0..100");
}
/** 第 36 批 U-228：按主线章节门槛（need = 累计碎片数）查关系变化行。 */
export function chapterRelationFor(need: number): ChapterRelationDef | undefined {
  return SOCIAL_ROUTES.chapterRelations.find((r) => r.need === need);
}
/** 第 36 批 U-222：按道侣配装档位查斗法判定加成（未配装为 0）。 */
export function partnerGearBonusFor(gearTier: number | undefined): number {
  if (!gearTier || gearTier < 1) return 0;
  return SOCIAL_ROUTES.partnerGear.tiers[gearTier - 1]?.bonus ?? SOCIAL_ROUTES.partnerGear.tiers[SOCIAL_ROUTES.partnerGear.tiers.length - 1]?.bonus ?? 0;
}

// 第 37 批：牵绊与成长线配置表（U-230 牵绊值·轮回后重逢 /
// U-233 同门镇民日常往来 / U-234 感情支线跨地图 / U-236 势力
// 关键人物 / U-237 同行者 / U-238 羁绊独立成长线 / U-239 关
// 系影响轮回结算 / U-241 双修好感档位 / U-242 赠礼档位解锁 /
// U-243 死亡社交节拍器）。全部数值只进本表，结算代码不写死。
const socialBondsSchema = z.strictObject({
  bond: z.strictObject({
    fatePerInteraction: num,
    tiers: z.array(z.strictObject({ minFate: num, keepPct: num, weight: num })),
  }),
  bondLine: z.strictObject({
    xpPerInteraction: num,
    levels: z.array(z.strictObject({
      level: num, xpNeed: num, bondNeed: num, giftsNeed: num, duelsNeed: num, name: str,
      partnerCultPct: num, visitBonus: num, guidanceBonus: num, teachPct: num,
    })),
  }),
  companions: z.strictObject({
    combatCap: num, combatPerRealm: num, leaveRealmGap: num,
    unlocks: z.array(z.strictObject({ minRealmIdx: num, npcIds: z.array(str) })),
  }),
  dailyRounds: z.strictObject({
    townBond: num, fellowBond: num, fellowFailBond: num, sparCult: num, sparHpLoss: num,
    errandChancePct: num, errandStonesMin: num, errandStonesMax: num,
  }),
  deathBeat: z.strictObject({
    tiers: z.array(z.strictObject({ deaths: num, bondBonus: num, line: str })),
  }),
  dualCult: z.strictObject({
    tiers: z.array(z.strictObject({ minBond: num, pct: num })),
  }),
  giftUnlocks: z.strictObject({
    tiers: z.array(z.strictObject({ minBond: num, name: str, dialogue: str, shopDiscountPct: num, partnerCultPct: num })),
  }),
  keyFigures: z.strictObject({
    figures: z.array(z.strictObject({ npcId: str, faction: str, scheme: str, introBondGate: num, introStones: num })),
  }),
  settle: z.strictObject({
    kindBase: z.strictObject({ partner: num, master: num, disciple: num, friend: num, enemy: num }),
    tierBonus: z.array(z.strictObject({ minBond: num, points: num })),
    pointsPerGradeStep: num,
  }),
  storylines: z.strictObject({
    lines: z.array(z.strictObject({
      npcId: str, ending: str,
      stages: z.array(z.strictObject({ locationId: str, gateBond: num, title: str, text: str, bondGain: num })),
    })),
  }),
});
export type SocialBondsDef = z.infer<typeof socialBondsSchema>;
export type BondLineLevelDef = SocialBondsDef["bondLine"]["levels"][number];
export type StorylineDef = SocialBondsDef["storylines"]["lines"][number];
export type KeyFigureDef = SocialBondsDef["keyFigures"]["figures"][number];
export const SOCIAL_BONDS: SocialBondsDef = load("social-bonds.json", socialBondsSchema, socialBondsJson);
{
  const bad = (why: string) => new Error(`social-bonds.json: ${why}`);
  const npcIds = new Set(NPCS.map((n) => n.id));
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  const bt = SOCIAL_BONDS.bond.tiers;
  if (bt.length === 0) throw bad("bond.tiers 不得为空");
  for (let i = 1; i < bt.length; i++) if (!(bt[i - 1]!.minFate > bt[i]!.minFate)) throw bad("bond.tiers minFate 须严格递减");
  for (const t of bt) {
    if (t.keepPct < 0 || t.keepPct > 100) throw bad("bond.tiers keepPct 须在 0..100");
    if (t.weight < 1 || t.weight > 10) throw bad("bond.tiers weight 须在 1..10");
  }
  const lv = SOCIAL_BONDS.bondLine.levels;
  if (lv.length === 0) throw bad("bondLine.levels 不得为空");
  for (let i = 0; i < lv.length; i++) {
    if (lv[i]!.level !== i + 1) throw bad("bondLine.levels 的 level 须自 1 起连续");
    if (i > 0 && !(lv[i]!.xpNeed > lv[i - 1]!.xpNeed)) throw bad("bondLine.levels xpNeed 须逐级递增");
  }
  const seenCompanion = new Set<string>();
  for (const u of SOCIAL_BONDS.companions.unlocks) {
    for (const id of u.npcIds) {
      if (!npcIds.has(id)) throw bad(`companions.unlocks 含未知 NPC ${id}`);
      if (seenCompanion.has(id)) throw bad(`companions.unlocks NPC ${id} 重复`);
      seenCompanion.add(id);
    }
  }
  if (SOCIAL_BONDS.companions.combatCap < 0 || SOCIAL_BONDS.companions.leaveRealmGap < 1) throw bad("companions combatCap/leaveRealmGap 不合");
  const db = SOCIAL_BONDS.deathBeat.tiers;
  if (db.length === 0) throw bad("deathBeat.tiers 不得为空");
  for (let i = 1; i < db.length; i++) if (!(db[i]!.deaths > db[i - 1]!.deaths && db[i]!.bondBonus > db[i - 1]!.bondBonus)) throw bad("deathBeat.tiers deaths 与 bondBonus 须逐档递增");
  const dt = SOCIAL_BONDS.dualCult.tiers;
  if (dt.length === 0 || dt[dt.length - 1]!.minBond !== 0) throw bad("dualCult.tiers 末档 minBond 须为 0（全覆盖）");
  for (let i = 1; i < dt.length; i++) if (!(dt[i - 1]!.minBond > dt[i]!.minBond)) throw bad("dualCult.tiers minBond 须严格递减");
  for (const t of dt) if (t.pct < 0 || t.pct > 50) throw bad("dualCult.tiers pct 须在 0..50");
  const gt = SOCIAL_BONDS.giftUnlocks.tiers;
  if (gt.length === 0) throw bad("giftUnlocks.tiers 不得为空");
  for (let i = 1; i < gt.length; i++) if (!(gt[i]!.minBond > gt[i - 1]!.minBond)) throw bad("giftUnlocks.tiers minBond 须逐档递增");
  for (const t of gt) if (t.shopDiscountPct < 0 || t.shopDiscountPct > 30 || t.partnerCultPct < 0 || t.partnerCultPct > 20) throw bad("giftUnlocks.tiers 折扣/加成越界");
  const seenFigure = new Set<string>();
  for (const f of SOCIAL_BONDS.keyFigures.figures) {
    if (!npcIds.has(f.npcId)) throw bad(`keyFigures 含未知 NPC ${f.npcId}`);
    if (seenFigure.has(f.npcId)) throw bad(`keyFigures NPC ${f.npcId} 重复`);
    seenFigure.add(f.npcId);
    if (!f.faction || !f.scheme) throw bad(`keyFigures ${f.npcId} faction/scheme 不得为空`);
  }
  const sb = SOCIAL_BONDS.settle.tierBonus;
  for (let i = 1; i < sb.length; i++) if (!(sb[i - 1]!.minBond > sb[i]!.minBond)) throw bad("settle.tierBonus minBond 须严格递减");
  if (SOCIAL_BONDS.settle.pointsPerGradeStep < 1) throw bad("settle.pointsPerGradeStep 须为正");
  const seenLine = new Set<string>();
  for (const line of SOCIAL_BONDS.storylines.lines) {
    if (!npcIds.has(line.npcId)) throw bad(`storylines 含未知 NPC ${line.npcId}`);
    if (seenLine.has(line.npcId)) throw bad(`storylines NPC ${line.npcId} 重复`);
    seenLine.add(line.npcId);
    if (line.stages.length < 2) throw bad(`storylines ${line.npcId} 至少 2 幕（跨地图展开）`);
    const seenLoc = new Set<string>();
    for (const s of line.stages) {
      if (!locIds.has(s.locationId)) throw bad(`storylines ${line.npcId} 含未知地点 ${s.locationId}`);
      if (seenLoc.has(s.locationId)) throw bad(`storylines ${line.npcId} 地点 ${s.locationId} 重复（支线须跨地图）`);
      seenLoc.add(s.locationId);
    }
    for (let i = 1; i < line.stages.length; i++) if (!(line.stages[i]!.gateBond > line.stages[i - 1]!.gateBond)) throw bad(`storylines ${line.npcId} gateBond 须逐幕递增`);
  }
}
/** 第 37 批 U-230：按跨世牵绊值查牵绊档（保留比例与重逢权重）。 */
export function bondTierFor(fate: number): SocialBondsDef["bond"]["tiers"][number] | null {
  for (const t of SOCIAL_BONDS.bond.tiers) if (fate >= t.minFate) return t;
  return null;
}
/** 第 37 批 U-238：按羁绊等级查成长线档（0 级无档）。 */
export function bondLineLevelFor(level: number): BondLineLevelDef | null {
  return SOCIAL_BONDS.bondLine.levels[level - 1] ?? null;
}
/** 第 37 批 U-238：某段关系当前羁绊档的增益（无档全 0）。 */
export function bondLineBonusOf(rel: { bondLevel?: number }): { partnerCultPct: number; visitBonus: number; guidanceBonus: number; teachPct: number } {
  const lv = bondLineLevelFor(rel.bondLevel ?? 0);
  return lv
    ? { partnerCultPct: lv.partnerCultPct, visitBonus: lv.visitBonus, guidanceBonus: lv.guidanceBonus, teachPct: lv.teachPct }
    : { partnerCultPct: 0, visitBonus: 0, guidanceBonus: 0, teachPct: 0 };
}
/** 第 37 批 U-241：双修收益按道侣情谊查档位加成 %（全覆盖表）。 */
export function dualCultPctFor(bond: number): number {
  for (const t of SOCIAL_BONDS.dualCult.tiers) if (bond >= t.minBond) return t.pct;
  return 0;
}
/** 第 37 批 U-242：按情谊查已达成的赠礼解锁档数（0 = 未解锁）。 */
export function giftTierCountFor(bond: number): number {
  let n = 0;
  for (const t of SOCIAL_BONDS.giftUnlocks.tiers) if (bond >= t.minBond) n++;
  return n;
}
/** 第 37 批 U-242：全关系已解锁的坊市买丹折扣 %（取最高一档）。 */
export function giftShopDiscountPct(relations: readonly { giftTier?: number }[]): number {
  let best = 0;
  for (const r of relations) {
    const t = SOCIAL_BONDS.giftUnlocks.tiers[(r.giftTier ?? 0) - 1];
    if (t) best = Math.max(best, t.shopDiscountPct);
  }
  return best;
}
/** 第 37 批 U-243：按已历死亡次数（= 已结算世数）查节拍器档。 */
export function deathBeatTierFor(deaths: number): SocialBondsDef["deathBeat"]["tiers"][number] | null {
  let best: SocialBondsDef["deathBeat"]["tiers"][number] | null = null;
  for (const t of SOCIAL_BONDS.deathBeat.tiers) if (deaths >= t.deaths) best = t;
  return best;
}
/** 第 37 批 U-234：按 NPC 查感情支线（无支线返回 undefined）。 */
export function storylineFor(npcId: string): StorylineDef | undefined {
  return SOCIAL_BONDS.storylines.lines.find((l) => l.npcId === npcId);
}
/** 第 37 批 U-236：按 NPC 查势力关键人物定义。 */
export function keyFigureFor(npcId: string): KeyFigureDef | undefined {
  return SOCIAL_BONDS.keyFigures.figures.find((f) => f.npcId === npcId);
}
/** 第 37 批 U-237：当前境界已解锁的同行者 NPC id 集合。 */
export function companionUnlockedIds(realmIdx: number): Set<string> {
  const out = new Set<string>();
  for (const u of SOCIAL_BONDS.companions.unlocks) if (realmIdx >= u.minRealmIdx) for (const id of u.npcIds) out.add(id);
  return out;
}
// 第 38 批：跨世与常驻配置表（U-244 救出 NPC 常驻 / U-246 盟
// 友危局相助 / U-247 残魂导师 / U-248 祭灵庇护所 / U-249 轻
// 松社交线 / U-250 复活执念 / U-252 跨世不对等 / U-254 送葬
// 悼念 / U-255 家族凝聚 / U-256 同参绑定）。数值只进本表。
const socialLegacySchema = z.strictObject({
  rescue: z.strictObject({
    chancePct: num, locations: z.array(str), forgeCostStones: num, shopHealPrice: num,
    taskRewardMin: num, taskRewardMax: num,
    pool: z.array(z.strictObject({ npcId: str, service: str, serviceName: str, text: str })),
  }),
  allyAssist: z.strictObject({
    minBond: num, cooldownMonths: num,
    tiers: z.array(z.strictObject({ minBond: num, chancePct: num, healPct: num })),
  }),
  cohesion: z.strictObject({ max: num, gatherBase: num, perDisciple: num, perFriend: num, gatherCap: num, assistChanceBonusMax: num }),
  mentor: z.strictObject({ name: str, title: str, awakenStones: num, guideCooldownMonths: num, guideCult: num, levelEveryGuides: num, maxLevel: num, levelCultBonusPct: num }),
  sanctuary: z.strictObject({ name: str, offerStones: num, protectMonths: num, healPct: num, guideCooldownMonths: num }),
  lightLines: z.strictObject({
    lines: z.array(z.strictObject({
      npcId: str,
      stages: z.array(z.strictObject({ gateFate: num, bondGain: num, text: str })),
    })),
  }),
  obsession: z.strictObject({ demonGain: num, cultPenaltyPct: num, resolveStones: num, resolveCult: num, resolveDemonDown: num }),
  funeral: z.strictObject({ shardBondGate: num, karmaTiers: z.array(z.strictObject({ minBond: num, karma: num })) }),
  asym: z.strictObject({ minFate: num, npcRemembersPct: num, playerRemembersPct: num, npcRemembersBond: num, playerRemembersFate: num }),
  coparam: z.strictObject({ bondStep: num, perBondStep: num, maxPct: num, cooldownMonths: num }),
});
export type SocialLegacyDef = z.infer<typeof socialLegacySchema>;
export type ResidentDef = SocialLegacyDef["rescue"]["pool"][number];
export type LightLineDef = SocialLegacyDef["lightLines"]["lines"][number];
export const SOCIAL_LEGACY: SocialLegacyDef = load("social-legacy.json", socialLegacySchema, socialLegacyJson);
{
  const bad = (why: string) => new Error(`social-legacy.json: ${why}`);
  const npcIds = new Set(NPCS.map((n) => n.id));
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  const seenRes = new Set<string>();
  for (const p of SOCIAL_LEGACY.rescue.pool) {
    if (!npcIds.has(p.npcId)) throw bad(`rescue.pool 含未知 NPC ${p.npcId}`);
    if (seenRes.has(p.npcId)) throw bad(`rescue.pool NPC ${p.npcId} 重复`);
    seenRes.add(p.npcId);
    if (!["forge", "shop", "task"].includes(p.service)) throw bad(`rescue.pool ${p.npcId} service 须为 forge/shop/task`);
    if (!p.text) throw bad(`rescue.pool ${p.npcId} text 不得为空`);
  }
  for (const id of SOCIAL_LEGACY.rescue.locations) if (!locIds.has(id)) throw bad(`rescue.locations 含未知地点 ${id}`);
  if (SOCIAL_LEGACY.rescue.chancePct < 1 || SOCIAL_LEGACY.rescue.chancePct > 100) throw bad("rescue.chancePct 须在 1..100");
  if (SOCIAL_LEGACY.rescue.taskRewardMin < 1 || SOCIAL_LEGACY.rescue.taskRewardMax < SOCIAL_LEGACY.rescue.taskRewardMin) throw bad("rescue 跑腿奖励区间不合");
  const at = SOCIAL_LEGACY.allyAssist.tiers;
  if (at.length === 0) throw bad("allyAssist.tiers 不得为空");
  for (let i = 1; i < at.length; i++) if (!(at[i - 1]!.minBond > at[i]!.minBond)) throw bad("allyAssist.tiers minBond 须严格递减");
  for (const t of at) {
    if (t.chancePct < 1 || t.chancePct > 90) throw bad("allyAssist chancePct 须在 1..90（出手概率封顶）");
    if (t.healPct < 1 || t.healPct > 90) throw bad("allyAssist healPct 须在 1..90");
  }
  if (SOCIAL_LEGACY.cohesion.max < 1 || SOCIAL_LEGACY.cohesion.gatherCap < 1) throw bad("cohesion max/gatherCap 须为正");
  if (SOCIAL_LEGACY.mentor.maxLevel < 1 || SOCIAL_LEGACY.mentor.levelEveryGuides < 1) throw bad("mentor 等级参数须为正");
  if (SOCIAL_LEGACY.sanctuary.healPct < 1 || SOCIAL_LEGACY.sanctuary.healPct > 90 || SOCIAL_LEGACY.sanctuary.protectMonths < 1) throw bad("sanctuary 参数不合");
  const seenLight = new Set<string>();
  for (const line of SOCIAL_LEGACY.lightLines.lines) {
    if (!npcIds.has(line.npcId)) throw bad(`lightLines 含未知 NPC ${line.npcId}`);
    if (seenLight.has(line.npcId)) throw bad(`lightLines NPC ${line.npcId} 重复`);
    seenLight.add(line.npcId);
    if (line.stages.length < 2) throw bad(`lightLines ${line.npcId} 至少 2 幕`);
    for (let i = 1; i < line.stages.length; i++) if (!(line.stages[i]!.gateFate > line.stages[i - 1]!.gateFate)) throw bad(`lightLines ${line.npcId} gateFate 须逐幕递增`);
  }
  if (SOCIAL_LEGACY.obsession.cultPenaltyPct < 0 || SOCIAL_LEGACY.obsession.cultPenaltyPct > 50) throw bad("obsession cultPenaltyPct 须在 0..50");
  const ft = SOCIAL_LEGACY.funeral.karmaTiers;
  if (ft.length === 0 || ft[ft.length - 1]!.minBond !== 0) throw bad("funeral.karmaTiers 末档 minBond 须为 0（全覆盖）");
  for (let i = 1; i < ft.length; i++) if (!(ft[i - 1]!.minBond > ft[i]!.minBond)) throw bad("funeral.karmaTiers minBond 须严格递减");
  const asy = SOCIAL_LEGACY.asym;
  if (asy.npcRemembersPct + asy.playerRemembersPct > 100) throw bad("asym 两路概率之和不得超过 100（余量为两忘）");
  if (SOCIAL_LEGACY.coparam.maxPct < 1 || SOCIAL_LEGACY.coparam.maxPct > 30 || SOCIAL_LEGACY.coparam.bondStep < 1) throw bad("coparam 参数不合（加成封顶 30）");
}
/** 第 38 批 U-244：按 NPC 查常驻者定义（未在救出池返回 undefined）。 */
export function residentFor(npcId: string): ResidentDef | undefined {
  return SOCIAL_LEGACY.rescue.pool.find((p) => p.npcId === npcId);
}
/** 第 38 批 U-249：按 NPC 查轻松社交线（无此线返回 undefined）。 */
export function lightLineFor(npcId: string): LightLineDef | undefined {
  return SOCIAL_LEGACY.lightLines.lines.find((l) => l.npcId === npcId);
}
/** 第 38 批 U-246：按情谊查盟友相助档（未达门槛返回 null）。 */
export function allyAssistTierFor(bond: number): SocialLegacyDef["allyAssist"]["tiers"][number] | null {
  if (bond < SOCIAL_LEGACY.allyAssist.minBond) return null;
  for (const t of SOCIAL_LEGACY.allyAssist.tiers) if (bond >= t.minBond) return t;
  return null;
}
/** 第 38 批 U-254：按生前情谊查送葬业力档。 */
export function funeralKarmaFor(bond: number): number {
  for (const t of SOCIAL_LEGACY.funeral.karmaTiers) if (bond >= t.minBond) return t.karma;
  return 0;
}
/** 第 38 批 U-256：同参绑定的修炼加成 %（按同参情谊分档、封顶）。 */
export function coparamCultPctFor(bond: number): number {
  const cfg = SOCIAL_LEGACY.coparam;
  return Math.min(cfg.maxPct, Math.floor(Math.max(0, bond) / cfg.bondStep) * cfg.perBondStep);
}

// 第 39 批：社交动态配置表（U-253 前世好友/家族跨世显形 /
// U-257 好感随势力境界动态变化 / U-258 阵营结盟 / U-260 故
// 人重逢修复恶化 / U-262 NPC 分组互动 / U-263 师父跨世固定
// / U-264 师父多身份滑动 / U-265 高境界 NPC 避世）。数值只
// 进本表。
const socialDynamicsSchema = z.strictObject({
  legacy: z.strictObject({ minFate: num, minBond: num, npcBondGain: num, npcFateGain: num, cacheStonesMin: num, cacheStonesMax: num }),
  standing: z.strictObject({
    realmPower: num, disciplePower: num, ownSectPower: num, cultPerPower: num, cultPowerCap: num,
    tiers: z.array(z.strictObject({ minPower: num, friendDelta: num, enemyDelta: num })),
  }),
  factions: z.strictObject({
    allyGateAvgBond: num, allyBondGain: num, opposedBondLoss: num, aidCooldownMonths: num,
    list: z.array(z.strictObject({ id: str, name: str, npcIds: z.array(str), opposedId: str, aidStones: num, aidCult: num })),
  }),
  reunion: z.strictObject({ minPastFate: num, repairCostStones: num, repairBond: num, repairFate: num, repairScore: num, worsenBond: num, worsenScore: num, pointsPerGradeStep: num }),
  groups: z.strictObject({
    healCostStones: num, healPct: num, sparCult: num, sparBond: num, sparCooldownMonths: num, reminisceBond: num, reminisceFate: num,
    list: z.array(z.strictObject({ id: str, name: str, npcIds: z.array(str) })),
  }),
  master: z.strictObject({
    baseBond: num, perLifeBond: num, lastBondKeepPct: num, maxStartBond: num, slidePartnerGateBond: num,
    identities: z.array(z.strictObject({ id: str, name: str, pct: num, bondShift: num, fateGain: num })),
  }),
  secluded: z.strictObject({
    list: z.array(z.strictObject({ npcId: str, tokenArtifactId: str, shardGate: num, visitBond: num })),
  }),
});
export type SocialDynamicsDef = z.infer<typeof socialDynamicsSchema>;
export type FactionDef = SocialDynamicsDef["factions"]["list"][number];
export type NpcGroupDef = SocialDynamicsDef["groups"]["list"][number];
export type SecludedDef = SocialDynamicsDef["secluded"]["list"][number];
export type MasterIdentityDef = SocialDynamicsDef["master"]["identities"][number];
export const SOCIAL_DYNAMICS: SocialDynamicsDef = load("social-dynamics.json", socialDynamicsSchema, socialDynamicsJson);
{
  const bad = (why: string) => new Error(`social-dynamics.json: ${why}`);
  const npcIds = new Set(NPCS.map((n) => n.id));
  const artIds = new Set(ARTIFACTS.map((a) => a.id));
  const lg = SOCIAL_DYNAMICS.legacy;
  if (lg.minFate < 1 || lg.minBond < 1 || lg.cacheStonesMin < 1 || lg.cacheStonesMax < lg.cacheStonesMin) throw bad("legacy 参数不合");
  const st = SOCIAL_DYNAMICS.standing.tiers;
  if (st.length === 0 || st[st.length - 1]!.minPower !== 0) throw bad("standing.tiers 末档 minPower 须为 0（全覆盖）");
  for (let i = 1; i < st.length; i++) if (!(st[i - 1]!.minPower > st[i]!.minPower)) throw bad("standing.tiers minPower 须严格递减");
  for (const t of st) if (t.friendDelta < 0 || t.friendDelta > 20 || t.enemyDelta < 0 || t.enemyDelta > 20) throw bad("standing 档位增量须在 0..20");
  const fIds = new Set<string>();
  for (const f of SOCIAL_DYNAMICS.factions.list) {
    if (fIds.has(f.id)) throw bad(`factions ${f.id} 重复`);
    fIds.add(f.id);
    if (f.npcIds.length === 0) throw bad(`factions ${f.id} 成员不得为空`);
    for (const id of f.npcIds) if (!npcIds.has(id)) throw bad(`factions ${f.id} 含未知 NPC ${id}`);
  }
  for (const f of SOCIAL_DYNAMICS.factions.list) {
    const opp = SOCIAL_DYNAMICS.factions.list.find((x) => x.id === f.opposedId);
    if (!opp) throw bad(`factions ${f.id} 的对头 ${f.opposedId} 不存在`);
    if (opp.opposedId !== f.id) throw bad(`factions ${f.id} 与 ${f.opposedId} 的对头关系须互指`);
  }
  if (SOCIAL_DYNAMICS.reunion.pointsPerGradeStep < 1) throw bad("reunion.pointsPerGradeStep 须为正");
  const gIds = new Set<string>();
  for (const g of SOCIAL_DYNAMICS.groups.list) {
    if (gIds.has(g.id)) throw bad(`groups ${g.id} 重复`);
    gIds.add(g.id);
    if (!["medic", "school", "old"].includes(g.id)) throw bad(`groups ${g.id} 须为 medic/school/old`);
    for (const id of g.npcIds) if (!npcIds.has(id)) throw bad(`groups ${g.id} 含未知 NPC ${id}`);
  }
  if (gIds.size !== 3) throw bad("groups 须恰含医缘/同窗/旧识三组");
  const mPct = SOCIAL_DYNAMICS.master.identities.reduce((s, i) => s + i.pct, 0);
  if (mPct !== 100) throw bad("master.identities 概率合计须为 100");
  if (SOCIAL_DYNAMICS.master.maxStartBond > 100 || SOCIAL_DYNAMICS.master.baseBond < 1) throw bad("master 初始情谊参数不合");
  const seenSec = new Set<string>();
  for (const s of SOCIAL_DYNAMICS.secluded.list) {
    if (!npcIds.has(s.npcId)) throw bad(`secluded 含未知 NPC ${s.npcId}`);
    if (seenSec.has(s.npcId)) throw bad(`secluded NPC ${s.npcId} 重复`);
    seenSec.add(s.npcId);
    if (!artIds.has(s.tokenArtifactId)) throw bad(`secluded ${s.npcId} 信物法宝 ${s.tokenArtifactId} 不存在`);
    if (s.shardGate < 1) throw bad("secluded shardGate 须为正");
  }
}
/** 第 39 批 U-258：按 id 查阵营（无此阵营返回 undefined）。 */
export function factionById(id: string): FactionDef | undefined {
  return SOCIAL_DYNAMICS.factions.list.find((f) => f.id === id);
}
/** 第 39 批 U-262：按 NPC 查所属分组（未分组返回 undefined）。 */
export function groupForNpc(npcId: string): NpcGroupDef | undefined {
  return SOCIAL_DYNAMICS.groups.list.find((g) => g.npcIds.includes(npcId));
}
/** 第 39 批 U-265：按 NPC 查避世定义（不避世返回 undefined）。 */
export function secludedFor(npcId: string): SecludedDef | undefined {
  return SOCIAL_DYNAMICS.secluded.list.find((s) => s.npcId === npcId);
}
/** 第 39 批 U-257：按势力值查好感动态档（势力口径见 state.powerScoreFor）。 */
export function standingTierFor(power: number): SocialDynamicsDef["standing"]["tiers"][number] {
  for (const t of SOCIAL_DYNAMICS.standing.tiers) if (power >= t.minPower) return t;
  return SOCIAL_DYNAMICS.standing.tiers[SOCIAL_DYNAMICS.standing.tiers.length - 1]!;
}
/** 第 39 批 U-264：按 0–99 的掷值查师父本世身份（概率表累计）。 */
export function masterIdentityFor(roll: number): MasterIdentityDef {
  let acc = 0;
  for (const i of SOCIAL_DYNAMICS.master.identities) {
    acc += i.pct;
    if (roll < acc) return i;
  }
  return SOCIAL_DYNAMICS.master.identities[SOCIAL_DYNAMICS.master.identities.length - 1]!;
}

/** 第 37 批 U-239：一段关系在轮回结算里的关系分（友好按类型
 * 基础分 + 情谊档位分；仇敌不计分）。 */
export function relationSettleScore(kind: string, bond: number): number {
  const base = SOCIAL_BONDS.settle.kindBase[kind as keyof SocialBondsDef["settle"]["kindBase"]] ?? 0;
  if (base <= 0) return 0;
  let bonus = 0;
  for (const t of SOCIAL_BONDS.settle.tierBonus) if (bond >= t.minBond) { bonus = t.points; break; }
  return base + bonus;
}
/** U-269：按关系类型与 bond 查档位名（友好查 friendTiers、仇敌查 enemyTiers）。 */
export function affectionTierFor(kind: string, bond: number): string {
  const tiers = kind === "enemy" ? AFFECTION.enemyTiers : AFFECTION.friendTiers;
  for (const t of tiers) if (bond >= t.min) return t.name;
  return tiers[tiers.length - 1]?.name ?? "";
}
/** U-259：双向好感轴——友好关系为 +bond、仇敌为 −bond，范围 −100..100。 */
export function affectionAxisOf(kind: string, bond: number): number {
  return kind === "enemy" ? -bond : bond;
}
/** U-259：按轴值查档位名（正轴查好感档、负轴查仇恨档、零为中性档）。 */
export function affectionAxisTierFor(axis: number): string {
  if (axis === 0) return AFFECTION.neutralTier;
  return affectionTierFor(axis < 0 ? "enemy" : "friend", Math.abs(axis));
}

// U-077/U-081 记忆指路与前世残魂文案：避坑文案按死因分类（key
// 须覆盖 life-summary 的全部分类）、路线/封印两段通用文案、残魂
// 阶段（按碎片数升序、首档 minShards = 0）。加载自检如下。
const remnantStageSchema = z.strictObject({ minShards: num, label: z.string(), text: z.string() });
const memoryGuideSchema = z.strictObject({
  causeAvoid: z.record(z.string(), z.string()),
  roadText: z.string(), sealedText: z.string(),
  remnantStages: z.array(remnantStageSchema),
});
export type MemoryGuideDef = z.infer<typeof memoryGuideSchema>;
export const MEMORY_GUIDE: MemoryGuideDef = load("memory-guide.json", memoryGuideSchema, memoryGuideJson);
{
  for (const k of LIFE_SUMMARY.causeKinds) {
    if (!MEMORY_GUIDE.causeAvoid[k.key]) throw new Error(`memory-guide.json: causeAvoid 缺死因分类 ${k.key} 的避坑文案`);
  }
  const stages = MEMORY_GUIDE.remnantStages;
  if (stages.length === 0 || stages[0]?.minShards !== 0) throw new Error("memory-guide.json: remnantStages 首档 minShards 必须为 0");
  for (let i = 1; i < stages.length; i++) {
    if ((stages[i]?.minShards ?? 0) <= (stages[i - 1]?.minShards ?? 0)) throw new Error("memory-guide.json: remnantStages minShards 必须严格升序");
  }
}
// U-081：按当前碎片数取残魂阶段（最高一档满足 minShards ≤ shards）。
export function remnantStageFor(shards: number): { minShards: number; label: string; text: string } {
  let cur = MEMORY_GUIDE.remnantStages[0] ?? { minShards: 0, label: "", text: "" };
  for (const s of MEMORY_GUIDE.remnantStages) if (shards >= s.minShards) cur = s;
  return cur;
}

// U-048/U-051 传承点赎回与入门定价：前世功法（知识图鉴里学过、
// 非本世所学）进轮回结算赎回池——赎回价直接用功法自带的
// legacyCost（与本世所学赎回同价，功法池里按品阶统一为
// 凡1/黄2/玄3/地4/天5，赎回 = 按印记待遇带走）；「入门」是另
// 一条便宜路（U-051）——只买一个入门资格，下一世从第一层从
// 头练，故入门价按品阶定且须低于同品阶赎回价（凡阶赎回本就
// 只值 1 点，入门与赎回同价 1 点，差别只在带不带层数）；道体
// （上一世命格）同进赎回池、固定价。加载自检：入门价表须覆
// 盖功法池的全部品阶、为正整数且不高于同品阶赎回价（黄阶起
// 须严格低于），道体价为正整数——任一违反加载即抛错。
const legacyRedeemSchema = z.strictObject({
  entryPriceByGrade: z.record(z.string(), num),
  destinyPrice: num,
});
export type LegacyRedeemDef = z.infer<typeof legacyRedeemSchema>;
export const LEGACY_REDEEM: LegacyRedeemDef = load("legacy-redeem.json", legacyRedeemSchema, legacyRedeemJson);
{
  for (const t of TECHNIQUES) {
    const ep = LEGACY_REDEEM.entryPriceByGrade[t.grade];
    if (typeof ep !== "number" || !Number.isInteger(ep) || ep <= 0) throw new Error(`legacy-redeem.json: entryPriceByGrade 缺品阶 ${t.grade} 的合法入门价`);
    if (ep > t.legacyCost) throw new Error(`legacy-redeem.json: 品阶 ${t.grade} 的入门价不得高于赎回价（功法自带 legacyCost）`);
    if (t.legacyCost > 1 && ep >= t.legacyCost) throw new Error(`legacy-redeem.json: 品阶 ${t.grade} 的入门价须低于赎回价（入门从头练、赎回按印记待遇带走）`);
  }
  if (!Number.isInteger(LEGACY_REDEEM.destinyPrice) || LEGACY_REDEEM.destinyPrice <= 0) throw new Error("legacy-redeem.json: destinyPrice 须为正整数");
}
// U-048：前世功法赎回价 = 功法自带 legacyCost（与本世赎回同价）。
export function legacyTechniquePriceFor(tech: TechDef): number {
  return tech.legacyCost;
}
// U-051：前世功法入门价（按品阶查表，不高于同品阶赎回价，自检保证）。
export function legacyEntryPriceFor(tech: TechDef): number {
  return LEGACY_REDEEM.entryPriceByGrade[tech.grade] ?? 1;
}

// U-056 前世遗憾清单：每世开局按上一世的未竟之事生成遗憾清单，
// 本世逐项了结，轮回结算时按完成度（完成项/总项）落进奖励档发
// 传承点/记忆碎片。加载自检：奖励档 minRatio 降序、首档恒为全
// 完成（minRatio = 1）、奖励非负整数；目标参数为正整数。
const regretRewardTierSchema = z.strictObject({ minRatio: num, legacy: num, shards: num });
// U-500：因果待办逐项勾销奖励（按遗憾类别查表；与 U-056 结算的
// 完成度奖励分开记账——勾销奖是「当世了结当世领」的小额即时奖，
// 完成度奖仍在轮回结算按比例发放，两条通道互不重复计算）。
const regretTodoRewardSchema = z.strictObject({ stones: num.optional(), cultivation: num.optional() });
const lifeRegretsSchema = z.strictObject({
  rewardTiers: z.array(regretRewardTierSchema),
  shardGoal: num, relationBondGoal: num,
  todoRewards: z.strictObject({
    realm: regretTodoRewardSchema, technique: regretTodoRewardSchema,
    cache: regretTodoRewardSchema, shards: regretTodoRewardSchema, relation: regretTodoRewardSchema,
  }),
});
export type LifeRegretsDef = z.infer<typeof lifeRegretsSchema>;
export const LIFE_REGRETS: LifeRegretsDef = load("life-regrets.json", lifeRegretsSchema, lifeRegretsJson);
{
  const tiers = LIFE_REGRETS.rewardTiers;
  if (tiers.length === 0 || tiers[0]?.minRatio !== 1) throw new Error("life-regrets.json: rewardTiers 首档 minRatio 必须为 1（全完成档）");
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    if (!t || t.minRatio <= 0 || t.minRatio > 1) throw new Error("life-regrets.json: rewardTiers minRatio 须在 (0, 1]");
    if (!Number.isInteger(t.legacy) || t.legacy < 0 || !Number.isInteger(t.shards) || t.shards < 0) throw new Error("life-regrets.json: rewardTiers 奖励须为非负整数");
    if (i > 0 && t.minRatio >= (tiers[i - 1]?.minRatio ?? 0)) throw new Error("life-regrets.json: rewardTiers minRatio 必须严格降序");
  }
  if (!Number.isInteger(LIFE_REGRETS.shardGoal) || LIFE_REGRETS.shardGoal <= 0) throw new Error("life-regrets.json: shardGoal 须为正整数");
  if (!Number.isInteger(LIFE_REGRETS.relationBondGoal) || LIFE_REGRETS.relationBondGoal <= 0 || LIFE_REGRETS.relationBondGoal > 100) throw new Error("life-regrets.json: relationBondGoal 须为 1–100 的整数");
  // U-500：五类遗憾的勾销奖励都必须至少给一样东西且数值为正整数。
  for (const [kind, rw] of Object.entries(LIFE_REGRETS.todoRewards)) {
    const has = (rw.stones ?? 0) > 0 || (rw.cultivation ?? 0) > 0;
    if (!has) throw new Error(`life-regrets.json: todoRewards.${kind} 至少须给灵石或修为其一`);
    for (const v of [rw.stones, rw.cultivation]) if (v !== undefined && (!Number.isInteger(v) || v <= 0)) throw new Error(`life-regrets.json: todoRewards.${kind} 奖励须为正整数`);
  }
}
// U-500：按遗憾类别取待办勾销奖励（未知类别返回空奖励，调用方不发）。
export function regretTodoRewardFor(kind: string): { stones?: number; cultivation?: number } {
  const table = LIFE_REGRETS.todoRewards as Record<string, { stones?: number; cultivation?: number }>;
  return table[kind] ?? {};
}
// U-056：按完成度取遗憾奖励档（表序即优先级，首个 minRatio ≤ ratio 的档）。
export function regretRewardFor(ratio: number): { legacy: number; shards: number } {
  for (const t of LIFE_REGRETS.rewardTiers) if (ratio >= t.minRatio) return { legacy: t.legacy, shards: t.shards };
  return { legacy: 0, shards: 0 };
}
export const STRONGHOLDS: StrongholdsDef = load("strongholds.json", strongholdsSchema, strongholdsJson);

// U-401：按地点取秘境定义（非秘境地点返回 undefined，调用方不掷
// 秘境槽位/Boss 判定，探索流程与改前逐字一致）。
export function secretRealmAt(locationId: string): SecretRealmDef | undefined {
  return SECRET_REALMS.realms.find((r) => r.locationId === locationId);
}

// U-425：按地点取遗府定义（非遗府地点返回 undefined，调用方不掷
// 遗府呈现判定，探索流程与改前逐字一致）。
export function relicSiteAt(locationId: string): RelicSiteDef | undefined {
  return RELIC_SITES.sites.find((s) => s.locationId === locationId);
}

// U-425：遗府探秘判定难度——地点基准 + 境界斜率（Q34 相对差距：
// 境界高了，前辈留下的封印也更深，难度同步缩放）；记进待决选项
// dc，玩家所见即结算所用（与 U-420/U-422 同口径）。
export function relicExploreDcFor(def: RelicSiteDef, realmIdx: number): number {
  return def.dcBase + RELIC_SITES.dcPerRealm * Math.max(0, realmIdx);
}

// U-425：遗府珍宝的人话名（地点卡/事件文案/日志共用，与服务端
// 发放同一份配置现算）：丹药通道 = 丹药名 × 数量；法宝通道 =
// 该档法宝一件（档名按法宝门槛境界取「X 境档法宝」）。
export function relicTreasureLabel(def: RelicSiteDef): string {
  const t = def.treasure;
  if (t.kind === "pill") return `${SHOP[t.pillId].name} ×${t.pillCount}`;
  return `${CLASSIC_REALMS[t.artifactMinRealm]?.name ?? ""}境档法宝一件`;
}

// U-426：按 id 取洞府奇遇皮（chooseOption 结算时按待决事件 id
// 回查；查无此皮时调用方按事件失效处理）。
export function caveSkinById(id: string): CaveSkinDef | undefined {
  return CAVE_ENCOUNTERS.skins.find((s) => s.id === id);
}

// U-426：洞府奇遇判定难度——皮基准 + 境界斜率（Q34 相对差距：
// 前辈的封印随来者境界同步缄深，与 U-425 遗府同口径）；记进
// 待决选项 dc，玩家所见即结算所用。
export function caveEncounterDcFor(skin: CaveSkinDef, realmIdx: number): number {
  return skin.dcBase + CAVE_ENCOUNTERS.dcPerRealm * Math.max(0, realmIdx);
}

// U-429：按 id 取奇物定义（chooseOption 结算时按待决事件 id
// 回查、角色页整形时按存档 wonderId 回查；查无此奇物时调用
// 方按未融入/事件失效处理）。
export function wonderById(id: string): WonderItemDef | undefined {
  return WONDERS.items.find((w) => w.id === id);
}

// U-442：按 id 取灵宝定义（chooseOption 结算时按待决事件 id
// 回查；查无此灵宝时调用方按事件失效处理）。
export function spiritTreasureById(id: string): SpiritTreasureItemDef | undefined {
  return SPIRIT_TREASURES.items.find((t) => t.id === id);
}

// U-442：观摩判定难度——相对差距标定（灵宝档位 vs 玩家境
// 界：档位每高一境难度 +dcPerGap，玩家境界追平/反超则同
// 步降低，下限 1）；记进待决选项 dc，玩家所见即结算所用
//（与 U-425/U-427 同口径）；结算侧另有钳制兜底（有效难
// 度 ≤ 骰面上限 −1），本函数只出基准难度。
export function spiritTreasureDcFor(item: SpiritTreasureItemDef, realmIdx: number): number {
  return Math.max(1, SPIRIT_TREASURES.dcBase + SPIRIT_TREASURES.dcPerGap * (item.tier - Math.max(0, realmIdx)));
}

// U-440：按环序取量劫环定义（环序收敛到 [0, rings.length)
// ——链状态推进与迁移初始化都只写此区间内的值，此处再兜
// 一层，越界按首环处理，绝不返回 undefined）。
export function calamityRingAt(ringIndex: number): CalamityRingDef {
  const rings = CALAMITY_CHAIN.rings;
  const idx = Number.isFinite(ringIndex) ? Math.floor(ringIndex) : 0;
  return rings[((idx % rings.length) + rings.length) % rings.length] ?? rings[0]!;
}

// U-440：按 id 取量劫环定义（chooseOption 结算时按待决事件
// id 回查；查无此环时调用方按事件失效处理）。
export function calamityRingById(id: string): CalamityRingDef | undefined {
  return CALAMITY_CHAIN.rings.find((r) => r.id === id);
}

// U-440：参与量劫判定难度——相对差距标定（环档位 vs 玩家
// 境界：档位每高一境难度 +dcPerGap，玩家境界追平/反超则
// 同步降低，下限 1）；记进待决选项 dc，玩家所见即结算所
// 用（与 U-442 同口径）；结算侧另有钳制兜底（有效难度 ≤
// 本场骰面上限 −1），本函数只出基准难度。
export function calamityDcFor(ring: CalamityRingDef, realmIdx: number): number {
  return Math.max(1, CALAMITY_CHAIN.dcBase + CALAMITY_CHAIN.dcPerGap * (ring.tier - Math.max(0, realmIdx)));
}

// U-440：参与成功修为量——按玩家境界给一笔（基准 + 每境
// 增量，量级与既有事件修为同档）；旁观修为按配置比例
//（watchCultivationPct）取其一部分（向下取整）。
export function calamityCultivationFor(realmIdx: number): number {
  return CALAMITY_CHAIN.cultivationBase + CALAMITY_CHAIN.cultivationPerRealm * Math.max(0, realmIdx);
}
export function calamityWatchCultivationFor(realmIdx: number): number {
  return Math.floor(calamityCultivationFor(realmIdx) * CALAMITY_CHAIN.watchCultivationPct / 100);
}

// U-431：按 id 取传说定义（chooseOption 结算时按待决事件 id
// 回查；查无此传说时调用方按事件失效处理）。
export function legendById(id: string): LegendDef | undefined {
  return LEGENDS.legends.find((l) => l.id === id);
}

// U-432：借尸凭据在某地点的呈现概率——古战场类地点（zones
// 名单）用各自的高权重概率，其余地点用基础概率。
export function corpseChancePctFor(locationId: string): number {
  return CORPSE_REBIRTH.zones.find((zn) => zn.locationId === locationId)?.chancePct ?? CORPSE_REBIRTH.baseChancePct;
}

// U-432：按 id 取逝者身份定义（chooseOption 结算时按待决标
// 记回查、轮回降生落定时按凭据回查；查无此身份时调用方按
// 事件失效/凭据失效处理）。
export function corpseIdentityById(id: string): CorpseIdentityDef | undefined {
  return CORPSE_REBIRTH.identities.find((i) => i.id === id);
}

// U-433：按 NPC id 取回溯档案（retrocognize 结算与呈现时回
// 查；查无此档案时调用方按不可回溯处理——加载自检保证全
// NPC 覆盖，正常流程恒有档案）。
export function retroProfileByNpc(npcId: string): RetroProfileDef | undefined {
  return RETROCOGNITION.profiles.find((p) => p.npcId === npcId);
}

// U-427：按 id 取非人形态定义（人形 "human" 与未知 id 皆返回
// undefined——调用方据此按人形世处理，形态守卫的唯一入口）。
export function formById(id: string): FormDef | undefined {
  return FORMS.forms.find((f) => f.id === id);
}

// U-427：按事件 id 在全部形态池里回查专属事件（chooseOption 结
// 算时按待决事件 id 回查，返回所属形态与事件本体；查无此事件
// 时调用方按事件失效处理）。事件 id 全池唯一（加载自检把关）。
export function formEventById(eventId: string): { form: FormDef; event: FormEventDef } | undefined {
  for (const form of FORMS.forms) {
    const event = form.events.find((e) => e.id === eventId);
    if (event) return { form, event };
  }
  return undefined;
}

// U-427：形态专属事件判定难度——事件基准 + 境界斜率（Q34 相对
// 差距，与 U-425/U-426 同口径）；记进待决选项 dc，玩家所见即
// 结算所用。
export function formEventDcFor(event: FormEventDef, realmIdx: number): number {
  return event.dcBase + FORMS.dcPerRealm * Math.max(0, realmIdx);
}

// U-434：按世数取当前心态档——档位表按 minLife 升序（加载自检
// 把关），取 minLife ≤ 世数的最后一档；世数 < 1（无角色推导）
// 回退首档。世数口径 = 当前角色 lifeNo（第 N 世当世即按第 N
// 世算），与 U-394 分包解锁同一口径。
export function mindsetTierForLife(lifeNo: number): MindsetTierDef {
  let tier = MINDSETS.tiers[0] as MindsetTierDef;
  for (const t of MINDSETS.tiers) if (lifeNo >= t.minLife) tier = t;
  return tier;
}

// U-434：按世数取下一档心态（已是最高档时返回 undefined）——
// 客户端「下一档解锁提示」与服务端同一份推导，所见即所解锁。
export function nextMindsetTierForLife(lifeNo: number): MindsetTierDef | undefined {
  return MINDSETS.tiers.find((t) => t.minLife > lifeNo);
}

// U-434：按世数取已解锁的全部心态子池事件（累计解锁——低档事
// 件升档后仍在池中）——每条带其所属档位（呈现/结算标记用）。
// 探索抽取的唯一入口：未解锁档的事件从不出现在返回值里。
export function mindsetPoolForLife(lifeNo: number): { tier: MindsetTierDef; event: MindsetEventDef }[] {
  const pool: { tier: MindsetTierDef; event: MindsetEventDef }[] = [];
  for (const tier of MINDSETS.tiers) {
    if (lifeNo < tier.minLife) continue;
    for (const event of tier.events) pool.push({ tier, event });
  }
  return pool;
}

// U-434：按事件 id 在全部心态子池里回查专属事件（chooseOption
// 结算时按待决事件 id 回查，返回所属档位与事件本体；查无此事
// 件时调用方按事件失效处理）。事件 id 全池唯一（加载自检）。
export function mindsetEventById(eventId: string): { tier: MindsetTierDef; event: MindsetEventDef } | undefined {
  for (const tier of MINDSETS.tiers) {
    const event = tier.events.find((e) => e.id === eventId);
    if (event) return { tier, event };
  }
  return undefined;
}

// U-434：心态专属事件判定难度——事件基准 + 境界斜率（Q34 相对
// 差距，与 U-427 形态事件同口径；心态档位本身不进难度公式）；
// 记进待决选项 dc，玩家所见即结算所用。
export function mindsetEventDcFor(event: MindsetEventDef, realmIdx: number): number {
  return event.dcBase + MINDSETS.dcPerRealm * Math.max(0, realmIdx);
}

// U-436：按地点取据点开辟定义（非适用地点返回 undefined，调用
// 方不掷呈现判定——呈现地点限配置表 sites 的荒漠/边荒类地点，
// 探索流程与改前逐字一致）。
export function strongholdSiteAt(locationId: string): StrongholdSiteDef | undefined {
  return STRONGHOLDS.sites.find((s) => s.locationId === locationId);
}

// U-436：据点开辟判定难度——地点基准 + 境界斜率（Q34 相对差
// 距，与 U-425/U-434 同口径）；记进待决选项 dc，玩家所见即结
// 算所用。
export function strongholdDcFor(site: StrongholdSiteDef, realmIdx: number): number {
  return site.dcBase + STRONGHOLDS.dcPerRealm * Math.max(0, realmIdx);
}

// U-428：按地点取险地传承争夺定义（非高危五区返回 undefined，
// 调用方不掷呈现判定，探索流程与改前逐字一致）。
export function heritageZoneAt(locationId: string): HeritageZoneDef | undefined {
  return HERITAGE_CONTEST.zones.find((zn) => zn.locationId === locationId);
}

// U-428：争夺者的强度标定（Q34 相对差距）——tier = 玩家当前境
// 界序号（钳在经典九境内）、might = 基准 + 每境增量；难度走既
// 有 combatDc 公式（combatDcFor），本函数只出 tier/might 两元，
// 与 U-423 守宝傀儡的标定同构。量级略高于同档普通敌手：元婴
// 档（realmIdx 3）tier 3 / might 38 → dc 162，同档普通敌手最
// 高 154（镇魔关魔将 tier 3 / might 30）。
export function heritageRivalStats(realmIdx: number): { tier: number; might: number } {
  const r = Math.max(0, Math.min(realmIdx, CLASSIC_REALMS.length - 1));
  return { tier: r, might: HERITAGE_CONTEST.rivalMightBase + HERITAGE_CONTEST.rivalMightPerRealm * r };
}

// U-430：按 id 取太古遗种定义（chooseOption 结算时按待决事
// 件 id 回查、角色页整形时按存档 huntArts 回查；查无此种时
// 调用方按事件失效/未学处理）。
export function huntBeastById(id: string): HuntSpeciesDef | undefined {
  return HUNT_BEASTS.species.find((s) => s.id === id);
}

// U-430：在某地点出没的遗种（出没倾向含此地点的全部种，非
// 猎杀地点返回空表，调用方不掷呈现判定，探索流程与改前逐字
// 一致）。
export function huntSpeciesAt(locationId: string): HuntSpeciesDef[] {
  return HUNT_BEASTS.species.filter((s) => s.locationIds.includes(locationId));
}

// U-430：遗种的强度标定（Q34 相对差距）——tier = 玩家当前境
// 界序号（钳在经典九境内）、might = 该种基准 + 每境增量；难
// 度走既有 combatDc 公式（combatDcFor），本函数只出 tier/
// might 两元，与 U-428 争夺者标定同构。量级：元婴档（realm-
// Idx 3）梼杌 dc 160 → 混沌 dc 168，与争夺者（162）同档、险
// 地越深的遗种越强，境界高了遗种同步变强，不会随升境变
// trivial。
export function huntBeastStats(species: HuntSpeciesDef, realmIdx: number): { tier: number; might: number } {
  const r = Math.max(0, Math.min(realmIdx, CLASSIC_REALMS.length - 1));
  return { tier: r, might: species.mightBase + species.mightPerRealm * r };
}

// U-437：按 id 取借势事件的皮（chooseOption 结算时按待决事
// 件 id 回查；查无此皮时调用方按事件失效收卡）。
export function bluffSkinById(id: string): BluffSkinDef | undefined {
  return BLUFF_ENCOUNTERS.skins.find((s) => s.id === id);
}

// U-437：对头的强度标定（Q34 相对差距）——tier = 玩家当前
// 境界序号（钳在经典九境内）、might = 该皮基准 + 每境增
// 量；难度走既有 combatDc 公式（combatDcFor），本函数只出
// tier/might 两元，与 U-428 争夺者、U-430 遗种标定同构。
// 量级略低于同档争夺者：路边拦路的对头不是冲着传承来的
// 顶尖对手——炼气档（realmIdx 0）dc 84–90、元婴档（realm-
// Idx 3）dc 156–162。
export function bluffFoeStats(skin: BluffSkinDef, realmIdx: number): { tier: number; might: number } {
  const r = Math.max(0, Math.min(realmIdx, CLASSIC_REALMS.length - 1));
  return { tier: r, might: skin.mightBase + skin.mightPerRealm * r };
}

// U-437：借势判定的基准难度（相对差距重标前的 d150 标尺难
// 度，掷骰时由 rollCheck 按探索 d80 等概率换算）——基准 +
// 每境增量 × 玩家境界序号：对头档位随玩家境界同步缩放，
// 与 FATE_TIER 的「与境界相称难度」斜率（每境 +7）同量级。
export function bluffDcFor(realmIdx: number): number {
  const r = Math.max(0, Math.min(realmIdx, CLASSIC_REALMS.length - 1));
  return BLUFF_ENCOUNTERS.bluffDcBase + BLUFF_ENCOUNTERS.bluffDcPerRealm * r;
}

// U-437：宗门声望折成的借势判定情境加成——每 sectBonusPer
// 点声望 +1、封顶 sectBonusCap（floor(sectContrib / 10)
// 封顶 5）；声望为 0（或未入宗门）时为 0，照常能借势、只
// 是没有这份加成。呈现（选项副文案）、结算（判定修正链）
// 与状态下发（respond 的 bluffEncounters.sectBonus）三处
// 共用本函数，玩家所见即结算所用。
export function bluffSectBonusFor(sectContrib: number): number {
  const raw = Math.floor(Math.max(0, sectContrib) / BLUFF_ENCOUNTERS.sectBonusPer);
  return Math.min(BLUFF_ENCOUNTERS.sectBonusCap, raw);
}

// ---------- U-438 百年妖兽之乱：世界历周期换算 ----------
// 世界年自 1 起、每 periodYears 年一轮（周期序号自 1 起）：
// 周期内年份 = ((世界年 − 1) mod 周期) + 1（1..100），预
// 警年 = warnYearInCycle（97）、大灾年 = periodYears
// （100）。纯函数只吃世界年，世界年本身由 state.ts 的
// worldYearOf 按世界累计月数现算。
/** U-438：世界年所属的百年周期序号（自 1 起）。 */
export function beastCycleOf(worldYear: number): number {
  const y = Math.max(1, Math.floor(worldYear));
  return Math.floor((y - 1) / BEAST_TIDE.periodYears) + 1;
}
/** U-438：世界年在周期内的年份（1..periodYears）。 */
export function beastYearInCycle(worldYear: number): number {
  const y = Math.max(1, Math.floor(worldYear));
  return ((y - 1) % BEAST_TIDE.periodYears) + 1;
}
/** U-438：第 cycle 个周期的预警年（世界年）。 */
export function beastWarnYearOf(cycle: number): number {
  return (Math.max(1, Math.floor(cycle)) - 1) * BEAST_TIDE.periodYears + BEAST_TIDE.warnYearInCycle;
}
/** U-438：第 cycle 个周期的大灾年（世界年）。 */
export function beastTideYearOf(cycle: number): number {
  return Math.max(1, Math.floor(cycle)) * BEAST_TIDE.periodYears;
}
/**
 * U-438：备战难度修正——已备战次数 × 每次修正（−2），
 * 封顶 prepModifierCap（−6）；次数先钳进 [0, prepMax]。
 * 呈现（备战卡与大灾选项副文案）、结算（判定修正链）与
 * 状态下发（respond 的 beastTide.difficultyModifier）三
 * 处共用本函数，玩家所见即结算所用。
 */
export function beastPrepModifierFor(prepCount: number): number {
  const n = Math.max(0, Math.min(BEAST_TIDE.prepMax, Math.floor(prepCount)));
  return Math.max(BEAST_TIDE.prepModifierCap, BEAST_TIDE.prepModifierPer * n);
}
/**
 * U-438：固守待援判定的基准难度（相对差距重标前的基准
 * 标尺难度，掷骰时由 rollCheck 按探索骰面等概率换算）——
 * 基准 + 每境增量 × 玩家境界序号：妖潮档位随玩家境界同
 * 步缩放，与借势判定标定（bluffDcFor）同构。
 */
export function beastHoldDcFor(realmIdx: number): number {
  const r = Math.max(0, Math.min(realmIdx, CLASSIC_REALMS.length - 1));
  return BEAST_TIDE.holdDcBase + BEAST_TIDE.holdDcPerRealm * r;
}
/**
 * U-438：妖潮敌手的强度标定（相对差距）——tier = 玩家
 * 当前境界序号（钳在经典九境内）、might = 基准 + 每境
 * 增量；难度走既有 combatDc 公式（resolveFight 内部查
 * 表），与借势对头、争夺者、遗种标定同构。
 */
export function beastFoeStats(realmIdx: number): { tier: number; might: number } {
  const r = Math.max(0, Math.min(realmIdx, CLASSIC_REALMS.length - 1));
  return { tier: r, might: BEAST_TIDE.foeMightBase + BEAST_TIDE.foeMightPerRealm * r };
}

/** U-439：按 id 取时代定义（tide 灵气潮汐 / ruins 遗迹开启）；未知 id 返回 undefined（平世与旧存档据此收敛）。 */
export function eraDefById(id: string | null | undefined): EraDef | undefined {
  return id ? ERA_EVENTS.eras.find((e) => e.id === id) : undefined;
}

// ---------- U-417 境界解锁新系统节奏 ----------
// 解锁表进独立配置表（content/realm-unlocks.json）：每到新境界解
// 锁一批玩法入口，解锁只控制入口可见性与服务端受理，不改各系统
// 内部规则、数值与判定。与 U-400 地点境界门槛并存不冲突：U-400
// 管旅行可达性（locUnlocked），本表管系统入口节奏。克制分档
// （2026-11-23 目标模式自主口径，用户事后可否决）：
// - 炼气（minRealm 0，开局全保留）：地点探索、随机探索·远征/探
//   秘、委托板与连环任务、本轮目标、副职、宗门、社交、坊市等基
//   础盘一律不锁——基础盘不进本表，进表即代表有门槛；
// - 筑基（1）：三界秘境固定掉落槽/Boss 系统激活（secret_realm_
//   slots；地点旅行门槛仍按 U-400，不叠加新锁）、试炼塔
//   （random_tower）；
// - 金丹（2）：翻格遇事件（grid_events，U-412）；
// - 元婴（3）：险地传承争夺（peril_heritage，U-428 已实装：
//   高危五区探索低概率呈现、应战计入每世一次）与猎杀夺宝
//   （hunt_treasure，U-430 已实装：高危五区探索低概率呈现太
//   古遗种、迎战夺宝骨学宝术、可重复呈现）；
// - 化神及以上（4+）：暂不新增锁定，仅在表外留档位（本表不设
//   minRealm ≥ 4 的行，需要时加行即可）。
// 解锁状态按角色当前境界序号直接推导（realmIdx >= minRealm），
// 不落盘、不新增存档字段：老存档读入即按现境界推导，突破跨档
// 后下一次响应即带新解锁状态。未解锁的呈现与 U-400 地点卡锁
// 定口径一致：入口显示为锁定态并明示「X 境解锁」，服务端同步
// 拦截并记 hint 日志（不静默）。kind=reserved 的预留行不挂任何
// 现有入口，客户端只在解锁总览里展示，不造空入口。
export type RealmUnlockKind = "system" | "reserved";
export interface RealmUnlockEntryDef { id: string; label: string; minRealm: number; kind: RealmUnlockKind; desc: string }
export interface RealmUnlocksDef { entries: RealmUnlockEntryDef[] }

const realmUnlocksSchema = z.strictObject({
  entries: z.array(z.strictObject({
    id: str, label: str, minRealm: num,
    kind: z.enum(["system", "reserved"]), desc: str,
  })),
});

export const REALM_UNLOCKS: RealmUnlocksDef = load("realm-unlocks.json", realmUnlocksSchema, realmUnlocksJson);
const REALM_UNLOCK_BY_ID = new Map(REALM_UNLOCKS.entries.map((e) => [e.id, e]));
export function realmUnlockById(id: string): RealmUnlockEntryDef | undefined {
  return REALM_UNLOCK_BY_ID.get(id);
}
/** 某入口的解锁门槛（境界序号）；未登记的 id 视为无门槛（0）。 */
export function realmUnlockMinRealm(id: string): number {
  return REALM_UNLOCK_BY_ID.get(id)?.minRealm ?? 0;
}
/** 按当前境界序号推导某入口是否已解锁（不读存档字段）。 */
export function realmEntryUnlocked(realmIdx: number, id: string): boolean {
  return realmIdx >= realmUnlockMinRealm(id);
}

// ---------- U-419 突破三选一境界特性（仙命） ----------
// 大境界突破（渡劫成功、正式升境）后三选一的被动特性：选定即
// 生效、直至下次大境界突破时替换；小境界升阶不触发、渡劫失败
// 不触发、轮回后清空。池子只在本表一处维护（content/immortal-
// fates.json）：全池 12 条仙命，每条只声明一条既有修正通道与数
// 值——cultivatePct 修炼收益 %（与命格/法宝 cultPct 同口径叠
// 乘）/ restHealPct 休整回血额外百分点（占气血上限，与 U-617
// 回春类法宝 healPct 同口径）/ exploreBonus 探索际遇判定情境
// 加成（加进 rollCheck 的 extraBonus，不动骰面与难度）/
// combatBonus 斗法判定情境加成（同上）/ breakthroughBonus 突
// 破判定情境加成（同上）/ actionPoints 年度行动点 +N（跨年回
// 满时叠加，选定当下即补同额）。红线：不新造系统、不改 Q34
// 骰面公式、不改任何判定阈值（难度 dc）与修为折损。每大境界
// 一档候选池（pools 按 targetRealm 1..8 各一档、每档 4 条），
// 渡劫成功时从目标境界档里种子化抽 3 条供选（恒 3 个可选、无
// 代价、必选）。触发与存档在 state.ts（concludeTribulation 胜
// 分支挂点 + Character.immortalFate / pendingImmortalFate），
// 选择动作 chooseImmortalFate 在 actions-play.ts，各通道的结
// 算挂点都在既有结算函数里读本表派生值。
export type ImmortalFateChannel = "cultivatePct" | "restHealPct" | "exploreBonus" | "combatBonus" | "breakthroughBonus" | "actionPoints";
export interface ImmortalFateDef {
  id: string; name: string; desc: string;
  channel: ImmortalFateChannel; value: number; effectText: string;
}
export interface ImmortalFatePoolDef { targetRealm: number; fateIds: string[] }
export interface ImmortalFatesDef { fates: ImmortalFateDef[]; pools: ImmortalFatePoolDef[] }
/** 三选一的抽取数（恒 3 个可选，配置自检锁死池档容量大于它）。 */
export const IMMORTAL_FATE_DRAW_COUNT = 3;

const immortalFateSchema = z.strictObject({
  id: str, name: str, desc: str,
  channel: z.enum(["cultivatePct", "restHealPct", "exploreBonus", "combatBonus", "breakthroughBonus", "actionPoints"]),
  value: num, effectText: str,
});
const immortalFatesSchema = z.strictObject({
  fates: z.array(immortalFateSchema),
  pools: z.array(z.strictObject({ targetRealm: num, fateIds: z.array(str) })),
});

export const IMMORTAL_FATES: ImmortalFatesDef = load("immortal-fates.json", immortalFatesSchema, immortalFatesJson);
const IMMORTAL_FATE_BY_ID = new Map(IMMORTAL_FATES.fates.map((f) => [f.id, f]));
export function immortalFateById(id: string): ImmortalFateDef | undefined {
  return IMMORTAL_FATE_BY_ID.get(id);
}
/** 按目标境界序号取该档候选池的仙命定义（顺序按配置表）；无对应档返回空数组。 */
export function immortalFatePoolFor(targetRealm: number): ImmortalFateDef[] {
  const pool = IMMORTAL_FATES.pools.find((p) => p.targetRealm === targetRealm);
  if (!pool) return [];
  return pool.fateIds.map((id) => IMMORTAL_FATE_BY_ID.get(id)).filter((f): f is ImmortalFateDef => !!f);
}

// ---------- U-402 随机探索（远征 / 探秘 / 试炼塔） ----------
// 三类通用随机探索玩法（2026-11-21 定稿口径）：不绑定任何地点、
// 无境界门槛，各走独立事件子池（content/random-explore.json，每
// 类 8 桩、共 24 桩），点入即一次探索行动（耗时与地点探索同键
// explore = 3 月），抽一桩摆成待决事件、走既有 chooseOption 结
// 算链（Q34 探索 d80、U-377 代价选项照常）。与 U-401 三界秘境
// 的区别：本池只是通用随机探索——产出只有普通资源（修为/灵石/
// 材料），不给传承点、不掉法宝、不给稀有丹药槽位类奖励；三类
// 只在事件文本与奖励配比上区分：远征偏灵石、探秘偏材料（选项
// grant：矿石/功法残页/丹药，均为已有材料类型，结算在 state.ts
// 的 settleRandomExploreGrant）、试炼塔偏修为。试炼塔不做层数
// 进度（爬塔分类是 U-403 的内容组织，不在本项）。模式事件不入
// 地点事件牌堆（EVENTS），地点探索的密度/隐藏埋点/U-401 槽位与
// 结算尾巴（残页/拾矿/法宝掉落三掷）都不挂到模式探索上——两边
// 互不干扰。结构与配比合法性由下方 schema + 加载自检把关。
export type RandomExploreModeId = "expedition" | "delve" | "tower";
export interface RandomExploreGrant { oreTier?: number; pill?: "heal" | "cult" | "brk"; pageTechId?: string }
export interface RandomExploreOptionDef extends EventOptionDef { grant?: RandomExploreGrant }
export interface RandomExploreEventDef {
  id: string; title: string; desc: string; art: string; commonality: number;
  options: RandomExploreOptionDef[];
}
export interface RandomExploreModeDef { id: RandomExploreModeId; label: string; events: RandomExploreEventDef[] }
export interface RandomExploreDef { modes: RandomExploreModeDef[] }

const rxEffectSchema = z.strictObject({
  cult: num.optional(), hp: num.optional(), mp: num.optional(), stones: num.optional(),
  karma: num.optional(), age: num.optional(), shard: num.optional(),
});
// U-377 代价结构与事件池同口径：只许五键、值须为负（加载自检复核）。
const rxCostSchema = z.strictObject({
  cult: num.optional(), hp: num.optional(), mp: num.optional(), stones: num.optional(), karma: num.optional(),
});
const rxGrantSchema = z.strictObject({
  oreTier: z.number().int().min(1).optional(),
  pill: z.enum(["heal", "cult", "brk"]).optional(),
  pageTechId: str.optional(),
});
const rxOptionSchema = z.strictObject({
  label: str, hint: str, attr: z.enum(["might", "sense", "fortune", "body"]), dc: num,
  okText: z.string(), ok: rxEffectSchema, failText: z.string(), fail: rxEffectSchema,
  cost: rxCostSchema.optional(),
  grant: rxGrantSchema.optional(),
});
const rxEventSchema = z.strictObject({
  id: str, title: str, desc: str, art: str, commonality: num,
  options: z.array(rxOptionSchema).min(2).max(3),
});
const randomExploreSchema = z.strictObject({
  modes: z.array(z.strictObject({
    id: z.enum(["expedition", "delve", "tower"]), label: str,
    events: z.array(rxEventSchema),
  })),
});

export const RANDOM_EXPLORE: RandomExploreDef = load("random-explore.json", randomExploreSchema, randomExploreJson);
// 模式事件的 EventDef 形态（供 presentDrawnEvent / chooseOption 的
// 既有结算链按普通事件对待）：locations 恒为空——它们不属于任何
// 地点，永不进地点牌堆（牌堆只由 EVENTS 建堆，与本表无关）。
export const RANDOM_EXPLORE_EVENTS: EventDef[] = RANDOM_EXPLORE.modes.flatMap((m) =>
  m.events.map((e) => ({ ...e, locations: [] as string[] })),
);
const RANDOM_EXPLORE_EVENT_BY_ID = new Map(RANDOM_EXPLORE_EVENTS.map((e) => [e.id, e]));
export function randomExploreModeById(id: string): RandomExploreModeDef | undefined {
  return RANDOM_EXPLORE.modes.find((m) => m.id === id);
}
export function randomExploreEventById(id: string): EventDef | undefined {
  return RANDOM_EXPLORE_EVENT_BY_ID.get(id);
}
export function isRandomExploreEventId(id: string): boolean {
  return RANDOM_EXPLORE_EVENT_BY_ID.has(id);
}
/** 某桩模式事件某个选项的材料附赠（成功时结算）；无附赠返回 undefined。 */
export function randomExploreGrantFor(eventId: string, optionIdx: number): RandomExploreGrant | undefined {
  for (const m of RANDOM_EXPLORE.modes) {
    const ev = m.events.find((e) => e.id === eventId);
    if (ev) return ev.options[optionIdx]?.grant;
  }
  return undefined;
}

// ---------- U-410 年度事件推演：年度大事件小池 ----------
// 一年一回合（2026-11-21 定稿口径）：累计月份跨入新的一年时，
// 固定排一次年度事件（触发点在 state.ts 的 settleAnnualEventYear，
// 与 U-409 行动点刷新同挂 advanceMonths 的跨年信号——先刷行动
// 点、再排年度事件）。抽池分两路：个人人生事件从现有全地点事
// 件池（EVENTS）按年抽取（不绑当前地点、避开最近 3 个的避重口
// 径沿用），外部大事件走本小池（content/annual-events.json，8
// 桩：妖潮/灵潮汛/旱魃/宗门大比/坊市庆典/天狗食日/流星雨/瘟
// 疫）；每年抽取时以 grandChancePct（配置，30%）的概率出大事件、
// 其余出个人事件。大事件与个人事件同形：二选一、走既有待决事件
// 机制与 chooseOption 结算链（Q34 探索 d80、U-377 代价照常），
// 结算只用既有奖惩类型（灵石/修为/气血/法力/业力——成败效果不
// 得带 shard/age：碎片是主线进度不是年度奖惩，age 会在结算中再
// 推进时钟、与「年度事件不耗月份」口径冲突，加载自检双双拦
// 下）；梗与意外只在文案里，不新增任何数值系统。年度事件不耗
// 月份、不耗行动点（由时间流逝触发）。结构合法性由下方 schema
// + 加载自检把关（恰 8 桩、id 不与 EVENTS/模式池撞车、稀有度权
// 重与事件池同一把尺、代价与 U-377 同口径）。
export interface AnnualEventsDef { grandChancePct: number; events: RandomExploreEventDef[] }

const annualEventsSchema = z.strictObject({
  grandChancePct: num,
  events: z.array(rxEventSchema),
});

export const ANNUAL_EVENTS: AnnualEventsDef = load("annual-events.json", annualEventsSchema, annualEventsJson);
// 大事件的 EventDef 形态（供待决事件构建与 chooseOption 结算链按
// 普通事件对待）：locations 恒为空——它们不属于任何地点，永不
// 进地点牌堆（牌堆只由 EVENTS 建堆，与本表无关）。
export const ANNUAL_EVENT_DEFS: EventDef[] = ANNUAL_EVENTS.events.map((e) => ({ ...e, locations: [] as string[] }));
const ANNUAL_EVENT_BY_ID = new Map(ANNUAL_EVENT_DEFS.map((e) => [e.id, e]));
export function annualEventById(id: string): EventDef | undefined {
  return ANNUAL_EVENT_BY_ID.get(id);
}
export function isAnnualEventId(id: string): boolean {
  return ANNUAL_EVENT_BY_ID.has(id);
}

// ---------- U-414 禁地夺丹：大境界突破的破境丹门槛与禁地 Boss ----------
// 大境界突破（境界序号递增：炼气→筑基→…→渡劫）做成目标事件：
// 必须持有破境丹（丹药囊 pills.brk ≥ 1）才可突破，丹在突破成功
// 时消耗 1 颗、失败不消耗；小境界（初期→中期→后期→大圆满）照
// 旧、不需要丹。破境丹的既有来源（坊市丹药商店、U-401 黄泉秘境
// 丹药槽、U-407 连环任务奖励等）全部保留，本项只加「持丹门槛 +
// 禁地夺丹通道」：角色处于某境大圆满（下一步即大境界突破）时，
// 可挑战对应禁地的 Boss 夺丹——Boss 按目标境界配表（本表 8 位，
// 对应筑基至渡劫八个目标境界），tier/might 沿 U-401 秘境 Boss 的
// 梯度口径（tier = 目标境界序号、might 每档 +6），战斗走既有斗
// 法结算链（Q34 斗法 d20，resolveFight），胜负只决定是否拿到破
// 境丹，不改突破成功率数值。挑战按一次斗法行动计（耗 1 个月 +
// 斗法行动点 6 点，扣费/耗时在动作层走既有 fight 键）。门槛拦截
// 与挑战结算在 state.ts（breakthroughPillBlockReason /
// settleBreakthroughBossFight），动作入口在 actions-world.ts 的
// challengeBreakthroughBoss。结构合法性由下方 schema + 加载自
// 检把关（恰 8 位、目标境界 1..8 各一、tier 与目标境界一致、
// might 正整数且随目标境界严格递增、id 不与敌手池/秘境 Boss
// 撞车——resolveFight 按名号回认胜负，撞名会串认）。
export interface BreakthroughBossDef {
  id: string; targetRealm: number; placeName: string;
  name: string; intro: string; tier: number; might: number;
}
export interface BreakthroughBossesDef { bosses: BreakthroughBossDef[] }

const breakthroughBossSchema = z.strictObject({
  id: str, targetRealm: num, placeName: str,
  name: str, intro: str, tier: num, might: num,
});
const breakthroughBossesSchema = z.strictObject({
  bosses: z.array(breakthroughBossSchema),
});

export const BREAKTHROUGH_BOSSES: BreakthroughBossesDef = load("breakthrough-boss.json", breakthroughBossesSchema, breakthroughBossJson);
/** 按目标境界序号取禁地 Boss（1..8 = 筑基..渡劫）；无对应返回 undefined。 */
export function breakthroughBossFor(targetRealm: number): BreakthroughBossDef | undefined {
  return BREAKTHROUGH_BOSSES.bosses.find((b) => b.targetRealm === targetRealm);
}

// ---------- U-415 渡劫仪式：雷劫化身表 ----------
// 大境界突破判定成功后不直接升境，先渡雷劫（定稿口径）：雷劫化
// 身按目标境界配表（8 档对应筑基至渡劫），强度梯度略低于同档禁
// 地 Boss（breakthrough-boss.json）——禁地夺丹是门槛、渡劫是仪式
// 战，难度定位不同，此强弱关系由下方加载自检强制（同档 might
// 必须严格小于禁地 Boss）。渡劫战走 Q34 斗法 d20 链（结算在
// state.ts 的 settleTribulationFight：同链掷骰与败北伤势公式，
// 但不另耗月份/行动点、不发斗法缴获、败北不致死——渡劫失败最
// 坏只是退回本境大圆满 + 战斗伤）。intro 为「雷劫来临」段的叙
// 事文案（化身登场），客户端仪式卡与日志直接展示。
export interface TribulationDef {
  id: string; targetRealm: number;
  name: string; intro: string; tier: number; might: number;
}
export interface TribulationsDef { avatars: TribulationDef[] }

const tribulationSchema = z.strictObject({
  id: str, targetRealm: num,
  name: str, intro: str, tier: num, might: num,
});
const tribulationsSchema = z.strictObject({
  avatars: z.array(tribulationSchema),
});

export const TRIBULATIONS: TribulationsDef = load("tribulation.json", tribulationsSchema, tribulationJson);
/** 按目标境界序号取雷劫化身（1..8 = 筑基..渡劫）；无对应返回 undefined。 */
export function tribulationFor(targetRealm: number): TribulationDef | undefined {
  return TRIBULATIONS.avatars.find((a) => a.targetRealm === targetRealm);
}

// ---------- U-416 属性共鸣 / 失衡 ----------
// 属性配比的隐藏状态（2026-11-21 定稿口径）：只读现有四维（战
// 力 / 神识 / 机缘 / 体魄，attrOf 口径、含天赋与法宝修正），不
// 新增任何属性——四维最高 / 最低的比值 ≤ resonanceMaxRatio
// （1.6）为「四象共鸣」，≥ imbalanceMinRatio（2.5）为「灵力失
// 衡」，中间为「平稳」。状态本身实时计算、不落盘（state.ts 的
// resonanceStateOf），属性一变状态即变；只有「灵力紊乱」
// debuff 的到期月份落盘（Character.resonanceDisorderUntil）。
// - 共鸣（隐藏效果）：修炼收益 +resonanceCultivateBonusPct%
//   （与既有加成链同口径叠乘、日志可见）；探索时按 resonance-
//   EncounterChancePct% 的概率把本程普通事件替换为共鸣奇遇
//   （encounters 恰 3 桩专属小事件，文案扣「四象调和」，奖惩
//   只用既有资源类型、不带 shard / age——口径与年度大事件同，
//   加载自检逐项核）。
// - 失衡：每次修炼 / 探索按 rampageChancePct% 的概率触发「灵
//   力暴走」一次性事件（rampageEvent，二选一：强压 / 顺导，走
//   既有待决事件卡 + chooseOption 结算链，但走 U-416 专属分
//   支：气血损失钳制不致死、绝不调 checkDeath），结算后留下
//   「灵力紊乱」debuff（持续 disorderMonths 个月：修炼收益
//   −disorderCultivatePenaltyPct%，到期自动消散）。暴走与紊乱
//   都只是事件内惩罚——绝不触发死亡 / 轮回 / Q35 走火入魔死亡
//   口径 / 记忆规则中的任何一条。
export interface ResonanceDef {
  resonanceMaxRatio: number;
  imbalanceMinRatio: number;
  resonanceCultivateBonusPct: number;
  resonanceEncounterChancePct: number;
  rampageChancePct: number;
  disorderMonths: number;
  disorderCultivatePenaltyPct: number;
  encounters: RandomExploreEventDef[];
  rampageEvent: RandomExploreEventDef;
}

const resonanceSchema = z.strictObject({
  resonanceMaxRatio: num, imbalanceMinRatio: num,
  resonanceCultivateBonusPct: num, resonanceEncounterChancePct: num,
  rampageChancePct: num, disorderMonths: num, disorderCultivatePenaltyPct: num,
  encounters: z.array(rxEventSchema),
  rampageEvent: rxEventSchema,
});

export const RESONANCE: ResonanceDef = load("resonance.json", resonanceSchema, resonanceJson);
// 共鸣奇遇与暴走事件的 EventDef 形态（供待决事件构建与
// chooseOption 结算链按普通事件对待）：locations 恒为空——它们
// 不属于任何地点，永不进地点牌堆（牌堆只由 EVENTS 建堆）。
export const RESONANCE_ENCOUNTER_DEFS: EventDef[] = RESONANCE.encounters.map((e) => ({ ...e, locations: [] as string[] }));
export const RAMPAGE_EVENT_DEF: EventDef = { ...RESONANCE.rampageEvent, locations: [] as string[] };
const RESONANCE_EVENT_BY_ID = new Map<string, EventDef>([
  ...RESONANCE_ENCOUNTER_DEFS.map((e) => [e.id, e] as const),
  [RAMPAGE_EVENT_DEF.id, RAMPAGE_EVENT_DEF],
]);
export function resonanceEventById(id: string): EventDef | undefined {
  return RESONANCE_EVENT_BY_ID.get(id);
}
export function isResonanceEventId(id: string): boolean {
  return RESONANCE_EVENT_BY_ID.has(id);
}

// ---------- U-412 每局翻格遇事件 ----------
// 3×3 覆面棋盘（2026-11-21 定稿口径）：开一局 = 一次探索行动
// （耗时与行动点与地点探索同键 explore = 3 个月 + 10 点，扣费在
// 动作层走既有 advanceActionMonths / spendActionPoints），生成
// 9 格覆面棋盘，格子类型在战斗 / 机缘 / 休整 / 狩猎 / 突破五类
// 中按配置权重（content/grid-explore.json 的 cellWeights）随机
// 分布。点翻一格亮出类型并触发对应事件：优先从现有事件池
// EVENTS 按类型过滤抽取（分类规则见下方 gridEventTypesFor），
// 走既有待决事件卡 + chooseOption 结算；某类在事件池中无可过
// 滤项时用配置表里的专属兜底小事件表（fallbackEvents，每类 2
// 桩，奖惩只用既有资源类型）。翻格本身不另耗月份 / 行动点（开
// 局已付）。章节与诗句只做风味：棋盘标题按境界取 chapters（九
// 境各一诗意章节名），每格翻开附 poems 里对应类型的一句短诗，
// 不新增任何数值。与地点探索互不干扰：不掷地点密度、不占隐
// 藏埋点、不动 U-401 槽位；翻格事件不挂地点探索尾部钩子（结
// 算侧由待决事件的 grid 标记跳过，见 actions-play 的
// chooseOption），抽取不读 eventDeck、不占牌堆名额。棋盘状态
// 进存档（state.ts 的 GridBoardState），轮回清空。
export type GridCellType = "combat" | "fortune" | "rest" | "hunt" | "breakthrough";
export const GRID_CELL_TYPES: GridCellType[] = ["combat", "fortune", "rest", "hunt", "breakthrough"];
export const GRID_CELL_LABELS: Record<GridCellType, string> = {
  combat: "战斗", fortune: "机缘", rest: "休整", hunt: "狩猎", breakthrough: "突破",
};
export interface GridFallbackEventDef extends RandomExploreEventDef { cellType: GridCellType }
export interface GridExploreDef {
  cellWeights: Record<GridCellType, number>;
  chapters: string[];
  poems: Record<GridCellType, string[]>;
  fallbackEvents: GridFallbackEventDef[];
}

const gridCellTypeSchema = z.enum(["combat", "fortune", "rest", "hunt", "breakthrough"]);
const gridExploreSchema = z.strictObject({
  cellWeights: z.strictObject({
    combat: num, fortune: num, rest: num, hunt: num, breakthrough: num,
  }),
  chapters: z.array(str),
  poems: z.strictObject({
    combat: z.array(str), fortune: z.array(str), rest: z.array(str),
    hunt: z.array(str), breakthrough: z.array(str),
  }),
  fallbackEvents: z.array(rxEventSchema.extend({ cellType: gridCellTypeSchema })),
});

export const GRID_EXPLORE: GridExploreDef = load("grid-explore.json", gridExploreSchema, gridExploreJson);
// 兜底小事件的 EventDef 形态（供 chooseOption 结算链按普通事件
// 对待）：locations 恒为空——它们只属于翻格棋盘，永不进地点牌堆。
export const GRID_FALLBACK_EVENT_DEFS: EventDef[] = GRID_EXPLORE.fallbackEvents.map((e) => ({ ...e, locations: [] as string[] }));
const GRID_FALLBACK_BY_ID = new Map(GRID_FALLBACK_EVENT_DEFS.map((e) => [e.id, e]));
export function gridFallbackEventById(id: string): EventDef | undefined {
  return GRID_FALLBACK_BY_ID.get(id);
}
export function isGridFallbackEventId(id: string): boolean {
  return GRID_FALLBACK_BY_ID.has(id);
}
/** 某类格子的兜底小事件（配置表序）；该类未配兜底时为空数组。 */
export function gridFallbackEventsFor(type: GridCellType): EventDef[] {
  return GRID_EXPLORE.fallbackEvents
    .filter((e) => e.cellType === type)
    .flatMap((e) => {
      const def = GRID_FALLBACK_BY_ID.get(e.id);
      return def ? [def] : [];
    });
}
/** 棋盘章节名：按境界序号取（越界钳到最后一章），九境各一章。 */
export function gridChapterFor(realmIdx: number): string {
  const idx = Math.max(0, Math.min(realmIdx, GRID_EXPLORE.chapters.length - 1));
  return GRID_EXPLORE.chapters[idx] ?? "";
}
/** 某类格子的诗句：按序号轮取（同一类内轮换，不新增数值）。 */
export function gridPoemFor(type: GridCellType, n: number): string {
  const lines = GRID_EXPLORE.poems[type];
  if (lines.length === 0) return "";
  return lines[Math.abs(Math.floor(n)) % lines.length] ?? "";
}

// U-412 格子类型过滤：把现有事件池的每桩事件按内容归类到五类
// 格子（可多归——一桩事件可同时是多个类型的候选，抽取时按格子
// 类型取候选集）。归类只读事件自身的标题 / 描述 / 选项标签与成
// 败效果签名，不改事件本体、不动牌堆：
// - 战斗：含斗法 / 对决 / 敌手类字眼，或有高难战力选项；
// - 狩猎：含妖兽 / 猎杀类字眼；
// - 休整：含休憩类字眼，或有可观的气血 / 法力恢复选项；
// - 突破：含指点 / 感悟类字眼，或有大额修为选项；
// - 机缘：含宝物 / 遗藏类字眼，或有大额灵石 / 碎片选项。
// 排除项（不进翻格池）：三界秘境专属事件（sr_ 前缀——地点专属
// 内容，且前置事件与 U-401 Boss 惊动绑定，翻格不碰）、接管洞府
// 事件 cave_takeover（地点专属结算）、带 loop 见好就收选项的事
// 件（加圈抉择链不带 grid 标记，混入会串结算口径）。
const GRID_TYPE_KEYWORDS: Record<GridCellType, string[]> = {
  combat: ["斗法", "对决", "挑战", "切磋", "攻关", "魔修", "魔潮", "斥候", "晋升战", "守灵", "拦路", "巡逻", "比试", "决斗"],
  fortune: ["藏宝", "遗府", "遗泽", "残图", "传承线索", "商队"],
  rest: ["避雨", "听书", "钟声", "头香", "沐浴", "木屋", "甘霖", "灵雨", "滴水", "茶摊", "垂钓"],
  hunt: ["妖兽", "兽潮", "兽王", "猎杀", "妖蟒", "老蛟", "蜂巢", "灵兽", "雪灵", "妖"],
  breakthrough: ["指点", "论道", "考校", "古铭", "经卷", "托梦", "传承", "炼体", "残局", "感悟", "顿悟", "梦"],
};
export function gridEventEligible(ev: EventDef): boolean {
  if (ev.id.startsWith("sr_")) return false;
  if (ev.id === "cave_takeover") return false;
  if (ev.options.some((o) => o.loop)) return false;
  return true;
}
export function gridEventTypesFor(ev: EventDef): GridCellType[] {
  if (!gridEventEligible(ev)) return [];
  const text = `${ev.title} ${ev.desc} ${ev.options.map((o) => o.label).join(" ")}`;
  const out = new Set<GridCellType>();
  for (const t of GRID_CELL_TYPES) {
    if (GRID_TYPE_KEYWORDS[t].some((k) => text.includes(k))) out.add(t);
  }
  if (ev.options.some((o) => (o.ok.hp ?? 0) >= 15 || (o.ok.mp ?? 0) >= 15)) out.add("rest");
  if (ev.options.some((o) => (o.ok.cult ?? 0) >= 45)) out.add("breakthrough");
  if (ev.options.some((o) => (o.ok.stones ?? 0) >= 45 || (o.ok.shard ?? 0) > 0)) out.add("fortune");
  if (ev.options.some((o) => o.attr === "might" && o.dc >= 85)) out.add("combat");
  return [...out];
}
/** 某类格子在现有事件池中的候选事件（翻格抽取的主池）。 */
export function gridEventPoolFor(type: GridCellType): EventDef[] {
  return EVENTS.filter((e) => gridEventTypesFor(e).includes(type));
}

// U-464：按阶位取矿石行（未知阶位返回 undefined，调用方不结算）。
export function forgeTierByTier(tier: number): ForgeTierDef | undefined {
  return FORGE.tiers.find((t) => t.tier === tier);
}

// U-464：某阶矿石能锻出的法宝候选——同一法宝池（artifacts.json）
// 里门槛境界恰为该阶 artifactRealm 的全部法宝，锻造不另立产出池、
// 不绕过 U-618 门槛（锻出后走 grantArtifact 统一赋予）。
export function forgeCandidatesFor(tierDef: ForgeTierDef): ArtifactDef[] {
  return ARTIFACTS.filter((a) => a.minRealm === tierDef.artifactRealm);
}

// U-620：按宗门位阶取赐宝行（该位阶无赐宝返回 undefined，晋升照
// 旧结算、不发宝）。
export function sectGrantForRank(rankId: string): ArtifactSectGrantDef | undefined {
  return ARTIFACT_SOURCES.sectGrants.find((g) => g.rankId === rankId);
}

// U-620：按委托 id 取赠宝行（该委托无赠宝返回 undefined，结算照
// 旧口径、只发原有奖励）。
export function commissionGrantFor(commissionId: string): ArtifactCommissionGrantDef | undefined {
  return ARTIFACT_SOURCES.commissionGrants.find((g) => g.commissionId === commissionId);
}

// U-482：某门副职在给定使用次数下的熟练度（派生量：次数 × 每次
// 熟练度，不另存字段）。
export function craftProficiencyFor(uses: number): number {
  return Math.max(0, Math.floor(uses)) * CRAFT_SKILLS.proficiencyPerUse;
}

// U-482：某门副职在给定使用次数下的等级行（取满足 minUses 的最
// 高档；等级表由加载自检保证首档 minUses=0，恒有行）。
export function craftLevelDefFor(uses: number): CraftLevelDef {
  let cur: CraftLevelDef = CRAFT_SKILLS.levels[0] ?? { level: 1, name: "入门", minUses: 0 };
  for (const l of CRAFT_SKILLS.levels) if (uses >= l.minUses) cur = l;
  return cur;
}

// U-482：下一等级行（已达最高档返回 null，供面板显示进度）。
export function craftNextLevelDef(uses: number): CraftLevelDef | null {
  const cur = craftLevelDefFor(uses);
  return CRAFT_SKILLS.levels.find((l) => l.level === cur.level + 1) ?? null;
}

// U-482：某门副职在给定等级下的破限产量加成%（取该等级对应的破
// 限行；入门档无加成 = 0）。未知副职返回 0（调用方只传四门）。
export function craftYieldPctFor(kind: string, level: number): number {
  if (!CRAFT_KINDS.includes(kind as CraftKind)) return 0;
  const def = CRAFT_SKILLS.kinds[kind as CraftKind];
  return def.breakthroughs.find((b) => b.level === level)?.yieldPct ?? 0;
}

// U-612：功法熟练度的单次涨幅（按施展来源查配置表）：combat =
// 斗法施展、cultivate = 修炼结算计入施展、practice = 在家练习
// （U-470/U-613 的入口未做之前无调用方，仅结算层预留）。
export function techniqueProfGainFor(source: TechniqueProfSource): number {
  if (source === "combat") return TECHNIQUE_MASTERY.combatGain;
  if (source === "cultivate") return TECHNIQUE_MASTERY.cultivateGain;
  return TECHNIQUE_MASTERY.practiceGain;
}

// U-614：印记强度收敛——坏值（NaN/非数）按满强度 100（与旧存档
// 缺字段同口径），越界收敛到 [0, 100]。全部印记读写都经此口。
export function clampImprint(t: number): number {
  if (typeof t !== "number" || !Number.isFinite(t)) return 100;
  return Math.min(100, Math.max(0, t));
}

// ---------- U-626 功法层数：派生量与防护 ----------
// 一门功法的总点数 = 总层数 × 每层点数；总层数为 null（无限层）
// 时总点数为 null——任何需要总点数的计算都先经此口拿到 null 再
// 防护，绝不拿无限值做除法/取模。
export function techTotalPoints(tech: TechDef): number | null {
  return tech.layers === null ? null : tech.layers * TECHNIQUE_MASTERY.pointsPerLayer;
}
// 总点数 → 层数分解（展示与结算共用）：layer 为当前所在层（1
// 起，攒满一层进下一层）；layerPoints 为本层内已攒点；修满全
// 部层数（points ≥ 总点数）时 layer = 总层数、layerPoints = 每
// 层点数（本层已满）、ratio = 1。无限层时 layer/layerPoints 照
// 常按每层点数分解（不依赖总层数），totalLayers/totalPoints 为
// null、ratio 恒 0（无「修满」概念，占比无从定义——衰减公式只
// 对曾精通条目用 p，而无限层功法永不精通、不会走到那里，此处
// 只是防护兜底）。
export interface TechLayerBreakdown {
  points: number; layer: number; layerPoints: number;
  pointsPerLayer: number; totalLayers: number | null; totalPoints: number | null;
  ratio: number;
}
export function techLayerBreakdown(tech: TechDef, rawPoints: number): TechLayerBreakdown {
  const ppl = TECHNIQUE_MASTERY.pointsPerLayer;
  const totalPoints = techTotalPoints(tech);
  const points = Math.max(0, Math.floor(Number.isFinite(rawPoints) ? rawPoints : 0));
  if (totalPoints !== null && points >= totalPoints) {
    return { points: totalPoints, layer: tech.layers ?? 0, layerPoints: ppl, pointsPerLayer: ppl, totalLayers: tech.layers, totalPoints, ratio: 1 };
  }
  return {
    points,
    layer: Math.floor(points / ppl) + 1,
    layerPoints: points % ppl,
    pointsPerLayer: ppl,
    totalLayers: tech.layers,
    totalPoints,
    ratio: totalPoints !== null && totalPoints > 0 ? points / totalPoints : 0,
  };
}
// 层数进度的玩家文案（日志/页面同源）：「第 N 层（本层 x/20 点）」
// 或修满时「第 N 层圆满」；无限层不提总数。
export function techLayerText(tech: TechDef, points: number): string {
  const b = techLayerBreakdown(tech, points);
  if (b.totalPoints !== null && b.ratio >= 1) return `第 ${b.layer} 层圆满`;
  return `第 ${b.layer} 层（本层 ${b.layerPoints}/${b.pointsPerLayer} 点）`;
}

// U-614：印记强度 t → 重学/带走待遇换算（连续自适应模型，用户
// 2026-11-18 定）：涨幅加成 = 下限 + round((满档 − 下限) × t/100)
// （整数百分比，t=100 → 满档 25%、t=0 → 下限 5%）。U-626：起
// 始待遇改按进度占比换算成总点数——起始占比% = round(满档起始
// 占比 × t/100)（t=100 → 10%、t=0 → 0%，与 U-614 的起始熟练
// 度 round(10×t/100)/100 等比例），起始总点数 = floor(总点数 ×
// 占比%)，层数与层内点由总点数经 techLayerBreakdown 派生。换
// 算只此一处，图鉴重学、免费带走、展示三方同源。
export function imprintStartRatioPct(t: number): number {
  return Math.round(TECHNIQUE_MASTERY.imprintFullStartPct * clampImprint(t) / 100);
}
export function imprintStartPointsFor(t: number, tech: TechDef): number {
  const total = techTotalPoints(tech);
  // 无限层无总点数可乘：防护兜底——按占比数值本身给点（不除以
  // 任何无限量、不崩溃）；本项无无限层功法，此路不实际触发。
  if (total === null) return imprintStartRatioPct(t);
  return Math.floor(total * imprintStartRatioPct(t) / 100);
}
export function imprintValuesFor(t: number, tech: TechDef): { startPoints: number; startRatioPct: number; gainBonusPct: number } {
  const c = clampImprint(t);
  const m = TECHNIQUE_MASTERY;
  return {
    startPoints: imprintStartPointsFor(c, tech),
    startRatioPct: imprintStartRatioPct(c),
    gainBonusPct: m.imprintFloorGainPct + Math.round((m.imprintFullGainPct - m.imprintFloorGainPct) * c / 100),
  };
}

// U-388：按 id 取委托定义（未知 id 返回 undefined，调用方不结算）。
export function commissionById(id: string): CommissionDef | undefined {
  return COMMISSIONS.commissions.find((d) => d.id === id);
}
export function questById(id: string): QuestDef | undefined {
  return QUESTS.quests.find((q) => q.id === id);
}
// U-408：按 id 取单轮目标定义（未知 id 返回 undefined，调用方不结算）。
export function roundGoalById(id: string): RoundGoalDef | undefined {
  return ROUND_GOALS.goals.find((g) => g.id === id);
}

// U-389：按 id 取限时帖定义（未知 id 返回 undefined，调用方不结算）。
export function timedEventById(id: string): TimedEventDef | undefined {
  return TIMED_EVENTS.postings.find((d) => d.id === id);
}

// U-390：按 id 取日常委托定义（未知 id 返回 undefined，调用方不结算）。
export function dailyCommissionById(id: string): DailyCommissionDef | undefined {
  return DAILY_COMMISSIONS.commissions.find((d) => d.id === id);
}

// U-391：按地点取签到点定义（一个地点至多一个签到点，加载自检保
// 证）；无签到点的地点返回 undefined，调用方不触发。
export function signInByLocation(locationId: string): SignInSpotDef | undefined {
  return SIGN_INS.spots.find((s) => s.locationId === locationId);
}

// U-392：按档位取档位定义（标签 + 故地重游小奖）；三档由 schema
// 保证齐备，恒有定义。
export function signInTierDef(tier: SignInTier): SignInTierDef {
  return SIGN_INS.tiers[tier];
}

// U-393：按地点取封印之蛋定义（一地点至多一枚，加载自检保证）；
// 没有蛋的地点返回 undefined，调用方不掷出现判定。
export function sealedEggAtLocation(locationId: string): SealedEggDef | undefined {
  return SEALED_EGGS.eggs.find((e) => e.locationId === locationId);
}

// U-394：事件所属的外传包（未被任何外传包认领的事件归本篇包——
// minLife 最小者；本篇包由加载自检保证恰有一个且 minLife 为 1）。
export function eventPackOf(eventId: string): EventPackDef {
  for (const p of EVENT_PACKS.packs) {
    if (p.eventIds.includes(eventId)) return p;
  }
  const base = EVENT_PACKS.packs.reduce((a, b) => (b.minLife < a.minLife ? b : a));
  return base;
}

// U-394：某事件在第 lifeNo 世是否已解锁（所属包的 minLife 不大于
// 本世世数）。牌堆建堆与抽取只按此判定成员，事件规则不动。
export function eventUnlockedForLife(eventId: string, lifeNo: number): boolean {
  return eventPackOf(eventId).minLife <= lifeNo;
}

// U-395：当前最新投放版本（配置表里最高批次；尚无新批次时为首发
// 的第 1 批）。新事件进池登记批次后，本值即随之推进。
export const CURRENT_EVENT_VERSION: number = EVENT_RELEASES.batches.reduce((m, b) => Math.max(m, b.version), 1);

// U-395：某事件的投放版本（被某批次认领则为该批次版本，未被认领
// 的是首发第 1 批）。新增事件进池时必须登记进批次（加载自检保证
// 一条事件至多被一个批次认领），标记只在本配置表一处维护。
export function eventReleaseVersion(eventId: string): number {
  for (const b of EVENT_RELEASES.batches) {
    if (b.eventIds.includes(eventId)) return b.version;
  }
  return 1;
}

// U-395：某事件是否已随投放版本 deckVersion 入世（投放版本不高于
// 本世牌堆版本）。牌堆建堆与抽牌本地点池按此判定成员——当世牌堆
// 版本在降生时落定，轮回开新世才推进到最新版本。
export function eventReleasedForDeck(eventId: string, deckVersion: number): boolean {
  return eventReleaseVersion(eventId) <= deckVersion;
}

// U-396：功法的品质档——由既有传承价派生（2 → 下品、3 → 中品、
// 4 → 上品），与功法池既有三档定价（修炼收益 +15/+20/+25%）一
// 一对应，不另立品质数值。
export function techniqueDropTier(t: TechDef): DropTier {
  return t.legacyCost <= 2 ? "low" : t.legacyCost === 3 ? "mid" : "high";
}

// U-396：按地点取掉落行（一地点至多一行，加载自检保证）；没有掉
// 落的地点返回 undefined，调用方不掷掉落判定。
export function locationDropAt(locationId: string): LocationDropDef | undefined {
  return LOCATION_DROPS.drops.find((d) => d.locationId === locationId);
}

// U-396：按档位取档位定义（标签 + 折作参悟 fallback）；三档由
// schema 保证齐备，恒有定义。
export function dropTierDef(tier: DropTier): DropTierDef {
  return LOCATION_DROPS.tiers[tier];
}

// U-399：按地点取探索调参行（加载自检保证每个现有地点恰有一行；
// 未知地点返回 undefined，调用方按无调参处理——不掷密度、照旧流程）。
export function exploreTuningFor(locationId: string): ExploreTuningRowDef | undefined {
  return EXPLORE_TUNING.locations[locationId];
}

// U-399：一份全新的本世埋点初始表（键 = 地点 id、值 = 配置表的
// hiddenSlots）——降生构造点与旧存档迁移补值共用同一来源，返回
// 新对象（调用方会就地扣减，不得共享配置表对象）。
export function defaultHiddenSlots(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [id, row] of Object.entries(EXPLORE_TUNING.locations)) out[id] = row.hiddenSlots;
  return out;
}

// U-399：事件密度的定性词（地图卡小字展示）：由 density 分档派生
// ——≥0.8「稠密」/ ≥0.65「适中」/ 其余「稀疏」；无调参行时回「适中」
// （加载自检保证现有地点恒有行，此回退只是防御）。
export function exploreDensityWord(locationId: string): string {
  const row = EXPLORE_TUNING.locations[locationId];
  if (!row) return "适中";
  return row.density >= 0.8 ? "稠密" : row.density >= 0.65 ? "适中" : "稀疏";
}

// U-418：按连续探索步数取纵深档——步数达到某档 minSteps 即入该
// 档（取达标的最高档）；步数 < 1（尚未在此地探索）回第一档（浅
// 层，基准档）。分档表由加载自检保证首档 minSteps = 1、门槛严
// 格递增，故恒有结果，末行回退只是防御。
export function exploreDepthTierFor(steps: number): ExploreDepthTierDef {
  let cur = EXPLORE_DEPTH.tiers[0];
  for (const t of EXPLORE_DEPTH.tiers) {
    if (steps >= t.minSteps) cur = t;
  }
  return cur ?? { id: "shallow", name: "浅层", minSteps: 1, combatDcBonus: 0, exploreDcBonus: 0, rewardMult: 1 };
}

// U-418：下一档（步数未达最高档时）——展示「再探 N 步入 X 层」
// 用；已在最高档时返回 undefined。
export function exploreDepthNextTier(steps: number): ExploreDepthTierDef | undefined {
  return EXPLORE_DEPTH.tiers.find((t) => steps < t.minSteps);
}

// U-420：按地点取高危定义（非高危地点返回 undefined，调用方不掷
// 致命际遇判定，探索流程与改前逐字一致）。
export function perilZoneAt(locationId: string): PerilZoneDef | undefined {
  return PERIL_ZONES.zones.find((z) => z.locationId === locationId);
}

// U-420：当前纵深步数下的致命际遇触发概率（%）——基础概率 + 按
// 纵深档序取的加成（档序与 explore-depth.json 的 tiers 同序，加
// 成数组长度由加载自检保证与档数一致；步数 < 1 按浅层档计）。
export function perilChancePctForSteps(steps: number): number {
  let idx = 0;
  EXPLORE_DEPTH.tiers.forEach((t, i) => { if (steps >= t.minSteps) idx = i; });
  return PERIL_ZONES.baseChancePct + (PERIL_ZONES.depthBonusPct[idx] ?? 0);
}

// U-420：迎战难度——地点基准 + 境界斜率（Q34 相对差距：凶物随
// 玩家境界同步变强）；记进待决选项 dc，玩家所见即结算所用。
export function perilFightDcFor(zone: PerilZoneDef, realmIdx: number): number {
  return zone.fightBaseDc + PERIL_ZONES.fightDcPerRealm * realmIdx;
}

// U-421：按 id 取高风险节点皮（未知 id 返回 undefined，调用方按
// 待决事件已失效处理，不掷骰不结算）。
export function gambleNodeById(id: string): GambleNodeDef | undefined {
  return GAMBLE_NODES.nodes.find((n) => n.id === id);
}

// U-422：按地点取遗藏埋点的模糊线索素材（覆盖由加载自检保证恰
// 好全部地点；未知地点返回 undefined 只是防御）。
export function cacheClueAt(locationId: string): CacheClueDef | undefined {
  return CACHE_SITES.clues.find((cl) => cl.locationId === locationId);
}

// U-422：线索档位封顶（0 初始 / 1 一次挖掘失败后 / 2 两次及以上
// ——感应近乎锁定）；察觉概率与线索文案都按封顶后的档位算。
export const CACHE_CLUE_TIER_MAX = 2;
export function cacheClueTierOf(tier: number | undefined): number {
  const t = typeof tier === "number" && Number.isFinite(tier) ? Math.floor(tier) : 0;
  return Math.min(CACHE_CLUE_TIER_MAX, Math.max(0, t));
}

// U-422：到对地点探索时察觉埋点的概率（%）——基础概率 + 每档
// 线索的加成，封顶 100（线索升满后到对地点必能察觉，只剩挖掘
// 判定这一关）。
export function cacheNoticeChancePct(tier: number | undefined): number {
  return Math.min(100, CACHE_SITES.noticeChancePct + cacheClueTierOf(tier) * CACHE_SITES.noticeBonusPerClueTier);
}

// U-422：挖掘判定难度——基准 + 境界斜率（Q34 相对差距：境界高
// 了，前世埋藏的封印也更深，难度同步缩放）；记进待决选项 dc，
// 玩家所见即结算所用。
export function cacheDigDcFor(realmIdx: number): number {
  return CACHE_SITES.digBaseDc + CACHE_SITES.digDcPerRealm * Math.max(0, realmIdx);
}

// U-423：守宝傀儡的强度标定（Q34 相对差距）——tier 随取回者当
// 前境界走（每境 +guardianTierPerRealm），埋宝地点的档位
// （minRealm 达到门槛）再 +guardianTierLocBonus，整体封顶
// guardianTierMax；might = 基准 + 每境增量。难度由既有
// combatDcFor(tier, might) 换算，本函数只出 tier/might 两元，
// 呈现（respond）与结算（state.settleSelfBuriedFight）共用。
export function selfBuriedGuardianStats(realmIdx: number, locationMinRealm: number): { tier: number; might: number } {
  const r = Math.max(0, realmIdx);
  const tierRaw = r * SELF_BURIED.guardianTierPerRealm + (locationMinRealm >= SELF_BURIED.guardianTierLocBonusMinRealm ? SELF_BURIED.guardianTierLocBonus : 0);
  return {
    tier: Math.min(SELF_BURIED.guardianTierMax, tierRaw),
    might: SELF_BURIED.guardianMightBase + r * SELF_BURIED.guardianMightPerRealm,
  };
}

// U-424：道蕴珠封印上限——本世当前修为 × capPct（向下取整）。
// 呈现（respond 的 daoyunConfig.sealCap）与封印动作的服务端校
// 验共用同一口径，玩家所见上限即拦截上限。
export function daoyunSealCapFor(cultivation: number): number {
  return Math.floor(Math.max(0, cultivation) * DAOYUN_BEAD.capPct);
}

// U-608：某动作的耗时月数（配置表 costs；键集由 schema 锁死，恒有值）。
export function timeCostMonths(key: TimeCostKey): number {
  return TIME_COSTS.costs[key];
}

// U-608：前往某目的地的旅行耗时月数（配置表 travelMonths，加载自
// 检保证每个现有地点恰有一行）；未知地点回退 1（调用方 travel 已
// 先校验地点存在，此回退只是防御）。
export function travelMonthsTo(locationId: string): number {
  return TIME_COSTS.travelMonths[locationId] ?? 1;
}

// U-409：降生时的累计月份（降生年龄 16 岁 × 每年月数，与
// actions-life 两处构造点的 totalMonths 初值同一口径）——年份序
// 号自此起算：降生所在的那一年为第 1 年。
export const BIRTH_TOTAL_MONTHS = 16 * 12;
// U-409：累计月份 → 当前年份序号（自降生起算）。年份是行动点刷
// 新的唯一信号：advanceMonths 推进后年份变大即跨入新的一年（见
// state.ts 的 settleActionPointYear）；旧存档的 actionYear 缺失
// 时由存档字段注册表按同一函数推导。累计月份不足降生值（理论
// 不达）时钳到第 1 年。
export function actionYearFor(totalMonths: number): number {
  const m = Number.isFinite(totalMonths) ? totalMonths : BIRTH_TOTAL_MONTHS;
  return Math.max(1, Math.floor((m - BIRTH_TOTAL_MONTHS) / TIME_COSTS.monthsPerYear) + 1);
}

// U-002：本世评级 → 本次轮回结算发放的轮回点（档位出自配置表；
// 未知评级不发放，不静默给档）。
export function reincarnationPointsForGrade(grade: string): number {
  const g = REINCARNATION_POINTS.grantByGrade;
  return grade === "S" ? g.S : grade === "A" ? g.A : grade === "B" ? g.B : grade === "C" ? g.C : 0;
}

// U-021：按 id 取「再战天道」强化项（未知 id 返回 undefined，调用方不结算）。
export function birthBoonById(id: string): BirthBoonDef | undefined {
  return REINCARNATION_POINTS.boons.find((b) => b.id === id);
}

// U-322：本世新收集的记忆碎片数 → 本次轮回结算的主线碎片档发放
// （分档出自配置表 shardTiers，取满足的最高档；未达最低档不发放）。
export function reincarnationPointsForShards(newShards: number): number {
  let points = 0;
  for (const t of REINCARNATION_POINTS.shardTiers) {
    if (newShards >= t.min) points = t.points;
  }
  return points;
}

// ---------- 跨池引用完整性自检（模块加载即跑，非法即抛错） ----------

function assertContentIntegrity(): void {
  const bad = (why: string) => new Error(`content: integrity check failed: ${why}`);
  const unique = (pool: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) { if (seen.has(id)) throw bad(`${pool} duplicate id ${id}`); seen.add(id); }
  };
  unique("roots", ROOTS.map((r) => r.id));
  unique("talents", TALENTS.map((t) => t.id));
  unique("artifacts", ARTIFACTS.map((a) => a.id));
  // U-618：法宝境界门槛自检——每件必须带合法门槛（整数境界序号、
  // 落在经典九境范围内）；缺失已由 schema 必填拦下，此处拦越界值。
  for (const a of ARTIFACTS) {
    if (!Number.isInteger(a.minRealm) || a.minRealm < 0 || a.minRealm >= CLASSIC_REALMS.length) throw bad(`artifact ${a.id} has invalid minRealm ${String(a.minRealm)}`);
    // U-617：fx 若声明必须非空（空对象等于没效果，属配置笔误）；
    // craftKind 只能修饰 craftPct（单写 craftKind 没有任何效果）。
    if (a.fx) {
      if (Object.keys(a.fx).length === 0) throw bad(`artifact ${a.id} has empty fx`);
      if (a.fx.craftKind !== undefined && a.fx.craftPct === undefined) throw bad(`artifact ${a.id} fx.craftKind without craftPct`);
      if (a.fx.bonus && Object.keys(a.fx.bonus).length === 0) throw bad(`artifact ${a.id} has empty fx.bonus`);
    }
  }
  unique("techniques", TECHNIQUES.map((t) => t.id));
  unique("treasures", TREASURES.map((t) => t.id));
  unique("locations", LOCATIONS.map((l) => l.id));
  unique("sect-ranks", SECT_RANKS.map((r) => r.id));
  unique("enemies", ENEMIES.map((e) => e.id));
  // U-080/U-169/U-170/U-174/U-185 跨表自检：情报须覆盖全部敌手；
  // 位阶 diceTier 须为非负整数且沿位阶序不递减（杂役与外门同为
  // 0——与 U-185 之前外门 idx 0 的骰面下限逐字一致，插入杂役不
  // 改任何既有位阶的宗门骰面）；准入表的位阶/灵根引用须存在且
  // 灵根不重复认领；gossip 的 NPC 引用须存在、id 唯一。
  {
    const enemyIds = new Set(ENEMIES.map((e) => e.id));
    const intelIds = new Set(ENEMY_INTEL.enemies.map((e) => e.id));
    for (const id of enemyIds) if (!intelIds.has(id)) throw bad(`enemy-intel missing enemy ${id}`);
    for (const id of intelIds) if (!enemyIds.has(id)) throw bad(`enemy-intel references unknown enemy ${id}`);
    let prevTier = 0;
    for (const r of SECT_RANKS) {
      if (!Number.isInteger(r.diceTier) || r.diceTier < 0) throw bad(`sect-rank ${r.id} has invalid diceTier ${r.diceTier}`);
      if (r.diceTier < prevTier) throw bad(`sect-rank ${r.id} diceTier decreases along rank order`);
      prevTier = r.diceTier;
    }
    const rankIds = new Set(SECT_RANKS.map((r) => r.id));
    const rootIds = new Set(ROOTS.map((r) => r.id));
    const claimedRoots = new Set<string>();
    for (const e of SECT_ADMISSION.entries) {
      if (!rankIds.has(e.rankId)) throw bad(`sect-admission references unknown rank ${e.rankId}`);
      for (const rid of e.rootIds) {
        if (!rootIds.has(rid)) throw bad(`sect-admission references unknown root ${rid}`);
        if (claimedRoots.has(rid)) throw bad(`sect-admission root ${rid} claimed twice`);
        claimedRoots.add(rid);
      }
    }
    unique("sect-gossip", SECT_GOSSIP.lines.map((l) => l.id));
    const gossipNpcIds = new Set(NPCS.map((n) => n.id));
    for (const l of SECT_GOSSIP.lines) {
      if (l.npcIds.length === 0) throw bad(`sect-gossip line ${l.id} has no npc`);
      for (const nid of l.npcIds) if (!gossipNpcIds.has(nid)) throw bad(`sect-gossip line ${l.id} references unknown npc ${nid}`);
    }
  }
  unique("npcs", NPCS.map((n) => n.id));
  unique("events", EVENTS.map((e) => e.id));
  unique("destinies", DESTINIES.map((d) => d.id));
  unique("names", NAME_POOL);
  unique("origins", ORIGIN_POOL);
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  const npcIds = new Set(NPCS.map((n) => n.id));
  // U-375 补做：事件稀有度权重自检——每条 commonality 必须为有限
  // 非负数，且与按最高难度分出的档位权重（EVENT_RARITY）逐条一致；
  // 错档（比如稀有事件误标常见权重）在加载时即抛错，不静默放行。
  for (const ev of EVENTS) {
    const w = ev.commonality;
    if (typeof w !== "number" || !Number.isFinite(w) || w < 0) throw bad(`event ${ev.id} has invalid commonality ${String(w)}`);
    const expected = EVENT_RARITY.weights[eventRarityTier(ev)];
    if (w !== expected) throw bad(`event ${ev.id} commonality ${w} does not match its rarity tier weight ${expected}`);
  }
  for (const ev of EVENTS) {
    for (const loc of ev.locations) if (!locIds.has(loc)) throw bad(`event ${ev.id} references unknown location ${loc}`);
    for (const opt of ev.options) {
      for (const rel of [opt.relOk, opt.relFail]) {
        if (rel && !npcIds.has(rel.npc)) throw bad(`event ${ev.id} references unknown npc ${rel.npc}`);
      }
    }
  }
  for (const e of ENEMIES) for (const loc of e.locations) if (!locIds.has(loc)) throw bad(`enemy ${e.id} references unknown location ${loc}`);
  if (MAINLINE_CHAPTERS.length === 0) throw bad("mainline chapters empty");
  for (let i = 1; i < MAINLINE_CHAPTERS.length; i++) {
    const prev = MAINLINE_CHAPTERS[i - 1]; const cur = MAINLINE_CHAPTERS[i];
    if (prev && cur && cur.need <= prev.need) throw bad("mainline chapter needs must strictly increase");
  }
  const lastChapter = MAINLINE_CHAPTERS[MAINLINE_CHAPTERS.length - 1];
  if (lastChapter && lastChapter.need !== MAINLINE_TOTAL_SHARDS) throw bad("last mainline chapter need must equal totalShards");
  // U-512：突破回忆须覆盖全部可升入的境界（realmIdx 1..8 各一段、不重不漏）。
  {
    const seen = new Set<number>();
    for (const m of MAINLINE_BREAKTHROUGH_MEMORIES) {
      if (!Number.isInteger(m.realmIdx) || m.realmIdx < 1 || m.realmIdx >= CLASSIC_REALMS.length) throw bad(`breakthroughMemories realmIdx ${m.realmIdx} out of range`);
      if (seen.has(m.realmIdx)) throw bad(`breakthroughMemories realmIdx ${m.realmIdx} duplicated`);
      seen.add(m.realmIdx);
    }
    for (let i = 1; i < CLASSIC_REALMS.length; i++) if (!seen.has(i)) throw bad(`breakthroughMemories missing realmIdx ${i}`);
  }
  // U-521：谜面揭示 needs 严格递增、首档为 0（开局即可见其一）、末档不超碎片总数。
  for (let i = 0; i < MAINLINE_RIDDLE_REVEALS.length; i++) {
    const r = MAINLINE_RIDDLE_REVEALS[i];
    if (!r) throw bad("riddleReveals contains empty entry");
    if (i === 0 && r.need !== 0) throw bad("riddleReveals first need must be 0");
    if (i > 0 && r.need <= (MAINLINE_RIDDLE_REVEALS[i - 1]?.need ?? 0)) throw bad("riddleReveals needs must strictly increase");
    if (r.need > MAINLINE_TOTAL_SHARDS) throw bad("riddleReveals need exceeds totalShards");
  }
  if (MAINLINE_RIDDLE_REVEALS.length === 0) throw bad("riddleReveals empty");
  // U-534：改写章节 needs 严格递增且为正整数。
  for (let i = 0; i < MAINLINE_REWRITE_CHAPTERS.length; i++) {
    const r = MAINLINE_REWRITE_CHAPTERS[i];
    if (!r || !Number.isInteger(r.need) || r.need <= 0) throw bad("rewriteChapters need must be a positive integer");
    if (i > 0 && r.need <= (MAINLINE_REWRITE_CHAPTERS[i - 1]?.need ?? 0)) throw bad("rewriteChapters needs must strictly increase");
  }
  if (MAINLINE_REWRITE_CHAPTERS.length === 0) throw bad("rewriteChapters empty");
  // U-526：命格被动清单每命格至少一条（清单由配置表统一管理，空清单即视为漏配）。
  for (const d of DESTINIES) if (!d.passives || d.passives.length === 0) throw bad(`destiny ${d.id} has empty passives (U-526)`);
  if (CAVE_UPGRADE_BASE.length === 0) throw bad("caveUpgradeBase empty");
  // U-384：经营日常触发概率自检——必须是 (0, 100] 的百分比数值，
  // 0 会让触发形式形同虚设、超过 100 无意义，加载即拦下。
  if (!(DAILY_EVENTS.chancePct > 0) || DAILY_EVENTS.chancePct > 100) throw bad(`daily-events chancePct ${DAILY_EVENTS.chancePct} out of range (0, 100]`);
  // U-388：委托板自检——张贴数/可接数为正整数且可接数不小于张贴数
  // 的一半（板别空转）；委托 id 唯一，委托人必须是现有 NPC、张贴处
  // 与目标地点必须是现有地点、宗门差事目标地点必须是青云山门（差
  // 事只能在山门办）、目标次数为正整数、奖励至少一项且各项为正数
  // （委托是付出后得报酬，不许倒扣）、结缘 NPC 必须存在。
  if (!Number.isInteger(COMMISSIONS.boardSize) || COMMISSIONS.boardSize <= 0) throw bad("commissions boardSize must be a positive integer");
  if (!Number.isInteger(COMMISSIONS.maxActive) || COMMISSIONS.maxActive <= 0) throw bad("commissions maxActive must be a positive integer");
  if (COMMISSIONS.commissions.length < COMMISSIONS.boardSize) throw bad("commissions pool smaller than boardSize");
  unique("commissions", COMMISSIONS.commissions.map((d) => d.id));
  for (const d of COMMISSIONS.commissions) {
    if (!npcIds.has(d.issuerNpc)) throw bad(`commission ${d.id} references unknown issuer npc ${d.issuerNpc}`);
    if (!locIds.has(d.boardLocationId)) throw bad(`commission ${d.id} references unknown board location ${d.boardLocationId}`);
    if (!locIds.has(d.locationId)) throw bad(`commission ${d.id} references unknown location ${d.locationId}`);
    if (d.objective.kind === "sectChore" && d.locationId !== "sect") throw bad(`commission ${d.id} sectChore objective must target sect`);
    if (!Number.isInteger(d.objective.need) || d.objective.need <= 0) throw bad(`commission ${d.id} objective need must be a positive integer`);
    const rewardVals = Object.values(d.reward);
    if (rewardVals.length === 0 || rewardVals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`commission ${d.id} reward must have positive values`);
    if (d.relOk && !npcIds.has(d.relOk.npc)) throw bad(`commission ${d.id} references unknown relOk npc ${d.relOk.npc}`);
  }
  // U-407：连环任务自检——同时可接数为正整数；任务 id 唯一，发
  // 布人必须是现有 NPC、张贴处必须是现有地点；每条任务至少一个
  // 阶段、阶段 id 在任务内唯一；目标次数为正整数，目标地点（若给）
  // 必须是现有地点，visit 目标必须给 npcId 且必须是现有 NPC，
  // npcId 给了也必须存在，sectChore 目标地点必须是青云山门（差事
  // 只能在山门办）；奖励（阶段/全链/分支即时）至少一项、除业力外
  // 各项为正数（业力可为负——分支抉择的代价，但不得为 0）；带
  // branch 的阶段不得再带 next，分支至少两个选项、选项 id 唯一；
  // 阶段图自首阶段起全部可达、无环、至少有一个终点阶段（无 next
  // 又无 branch），storyByBranch 的键必须是某个分支选项 id。
  if (!Number.isInteger(QUESTS.maxActive) || QUESTS.maxActive <= 0) throw bad("quests maxActive must be a positive integer");
  unique("quests", QUESTS.quests.map((q) => q.id));
  const checkQuestReward = (qid: string, where: string, r: QuestReward) => {
    const parts: [string, number | undefined][] = [
      ["stones", r.stones], ["cult", r.cult], ["legacy", r.legacy],
      ["pills.heal", r.pills?.heal], ["pills.cult", r.pills?.cult], ["pills.brk", r.pills?.brk],
    ];
    let any = false;
    for (const [k, v] of parts) {
      if (v === undefined) continue;
      any = true;
      if (!Number.isInteger(v) || v <= 0) throw bad(`quest ${qid} ${where} reward ${k} must be a positive integer`);
    }
    if (r.karma !== undefined) {
      any = true;
      if (!Number.isInteger(r.karma) || r.karma === 0) throw bad(`quest ${qid} ${where} reward karma must be a nonzero integer`);
    }
    if (!any) throw bad(`quest ${qid} ${where} reward must not be empty`);
  };
  for (const q of QUESTS.quests) {
    if (!npcIds.has(q.issuerNpc)) throw bad(`quest ${q.id} references unknown issuer npc ${q.issuerNpc}`);
    if (!locIds.has(q.boardLocationId)) throw bad(`quest ${q.id} references unknown board location ${q.boardLocationId}`);
    if (q.stages.length === 0) throw bad(`quest ${q.id} must have at least one stage`);
    unique(`quest ${q.id} stages`, q.stages.map((s) => s.id));
    const stageIds = new Set(q.stages.map((s) => s.id));
    const branchOptionIds = new Set<string>();
    for (const s of q.stages) {
      const o = s.objective;
      if (!Number.isInteger(o.need) || o.need <= 0) throw bad(`quest ${q.id} stage ${s.id} objective need must be a positive integer`);
      if (o.locationId !== undefined && !locIds.has(o.locationId)) throw bad(`quest ${q.id} stage ${s.id} references unknown objective location ${o.locationId}`);
      if (o.npcId !== undefined && !npcIds.has(o.npcId)) throw bad(`quest ${q.id} stage ${s.id} references unknown objective npc ${o.npcId}`);
      if (o.kind === "visit" && !o.npcId) throw bad(`quest ${q.id} stage ${s.id} visit objective requires npcId`);
      if (o.kind === "sectChore" && o.locationId !== "sect") throw bad(`quest ${q.id} stage ${s.id} sectChore objective must target sect`);
      if (s.reward) checkQuestReward(q.id, `stage ${s.id}`, s.reward);
      if (s.branch && s.next !== undefined) throw bad(`quest ${q.id} stage ${s.id} must not have both branch and next`);
      if (s.next !== undefined && !stageIds.has(s.next)) throw bad(`quest ${q.id} stage ${s.id} next references unknown stage ${s.next}`);
      if (s.branch) {
        if (s.branch.options.length < 2) throw bad(`quest ${q.id} stage ${s.id} branch needs at least two options`);
        unique(`quest ${q.id} stage ${s.id} branch options`, s.branch.options.map((op) => op.id));
        for (const op of s.branch.options) {
          branchOptionIds.add(op.id);
          if (!stageIds.has(op.next)) throw bad(`quest ${q.id} stage ${s.id} branch option ${op.id} next references unknown stage ${op.next}`);
          if (op.karma !== undefined && (!Number.isInteger(op.karma) || op.karma === 0)) throw bad(`quest ${q.id} stage ${s.id} branch option ${op.id} karma must be a nonzero integer`);
          if (op.reward) checkQuestReward(q.id, `stage ${s.id} branch option ${op.id}`, op.reward);
        }
      }
    }
    checkQuestReward(q.id, "final", q.finalReward);
    if (q.storyByBranch) for (const k of Object.keys(q.storyByBranch)) {
      if (!branchOptionIds.has(k)) throw bad(`quest ${q.id} storyByBranch key ${k} is not a branch option id`);
    }
    // 阶段图：自首阶段 DFS——全部阶段可达、无环、至少一个终点。
    const byStageId = new Map(q.stages.map((s) => [s.id, s]));
    const edgesOf = (s: QuestStageDef): string[] => s.branch ? s.branch.options.map((op) => op.next) : s.next !== undefined ? [s.next] : [];
    const seen = new Set<string>();
    const inStack = new Set<string>();
    let hasTerminal = false;
    const dfs = (sid: string): void => {
      if (inStack.has(sid)) throw bad(`quest ${q.id} stage graph has a cycle at ${sid}`);
      if (seen.has(sid)) return;
      const st = byStageId.get(sid);
      if (!st) return;
      seen.add(sid); inStack.add(sid);
      const edges = edgesOf(st);
      if (edges.length === 0) hasTerminal = true;
      for (const e of edges) dfs(e);
      inStack.delete(sid);
    };
    const first = q.stages[0];
    if (first) dfs(first.id);
    if (seen.size !== q.stages.length) throw bad(`quest ${q.id} has unreachable stages`);
    if (!hasTerminal) throw bad(`quest ${q.id} has no terminal stage`);
  }
  // U-408：单轮目标自检——候选数为正整数且不得超过目标池大小
  //（抽不出足数不重复候选即配置错误）；目标 id 唯一；目标次数为
  // 正整数；八种目标类型每种至少一条（候选随机才不至于长期缺类）；
  // 奖励走任务奖励同一核查（至少一项、除业力外为正数），另核量级
  // 上限：单轮目标只是引导，奖励须在 U-407 阶段奖同档或更低——
  // 灵石 ≤ 40、修为 ≤ 25，且不得给传承点/丹药（那是任务与秘境的
  // 地盘）。
  if (!Number.isInteger(ROUND_GOALS.candidateCount) || ROUND_GOALS.candidateCount <= 0) throw bad("round-goals candidateCount must be a positive integer");
  if (ROUND_GOALS.goals.length < ROUND_GOALS.candidateCount) throw bad("round-goals pool smaller than candidateCount");
  unique("round-goals", ROUND_GOALS.goals.map((g) => g.id));
  const goalKindsSeen = new Set<string>();
  for (const g of ROUND_GOALS.goals) {
    goalKindsSeen.add(g.objective.kind);
    if (!Number.isInteger(g.objective.need) || g.objective.need <= 0) throw bad(`round-goal ${g.id} objective need must be a positive integer`);
    checkQuestReward(g.id, "goal", g.reward);
    if (g.reward.stones !== undefined && g.reward.stones > 40) throw bad(`round-goal ${g.id} reward stones exceeds the small-reward cap 40`);
    if (g.reward.cult !== undefined && g.reward.cult > 25) throw bad(`round-goal ${g.id} reward cult exceeds the small-reward cap 25`);
    if (g.reward.legacy !== undefined || g.reward.pills !== undefined) throw bad(`round-goal ${g.id} reward must not grant legacy points or pills`);
  }
  for (const k of ["explore", "arrive", "fight", "cultivate", "hidden", "ore", "page", "stonesGain"]) {
    if (!goalKindsSeen.has(k)) throw bad(`round-goals pool has no goal of kind ${k}`);
  }
  // U-389：限时事件自检——与委托板同一批引用完整性（发布人/张贴处/
  // 目标地点/差事地点），另加限时口径：接取时限（limitDays）与挂
  // 帖时限（postDays）为正整数天数、天数折月口径（daysPerMonth，
  // U-610）为正整数、目标次数为正整数、奖励至少一项且
  // 各项为正数；声望四段逐段核——每段至少一项非零（四段都必须真
  // 的影响声望）、接/成段不得为负、不接/败段不得为正、数值必须为
  // 整数（声望只落既有 bond/sectContrib 字段，不新设货币）。
  if (!Number.isInteger(TIMED_EVENTS.boardSize) || TIMED_EVENTS.boardSize <= 0) throw bad("timed-events boardSize must be a positive integer");
  if (!Number.isInteger(TIMED_EVENTS.maxActive) || TIMED_EVENTS.maxActive <= 0) throw bad("timed-events maxActive must be a positive integer");
  if (!Number.isInteger(TIMED_EVENTS.daysPerMonth) || TIMED_EVENTS.daysPerMonth <= 0) throw bad("timed-events daysPerMonth must be a positive integer");
  if (TIMED_EVENTS.postings.length < TIMED_EVENTS.boardSize) throw bad("timed-events pool smaller than boardSize");
  unique("timed-events", TIMED_EVENTS.postings.map((d) => d.id));
  for (const d of TIMED_EVENTS.postings) {
    if (!npcIds.has(d.issuerNpc)) throw bad(`timed-event ${d.id} references unknown issuer npc ${d.issuerNpc}`);
    if (!locIds.has(d.boardLocationId)) throw bad(`timed-event ${d.id} references unknown board location ${d.boardLocationId}`);
    if (!locIds.has(d.locationId)) throw bad(`timed-event ${d.id} references unknown location ${d.locationId}`);
    if (d.objective.kind === "sectChore" && d.locationId !== "sect") throw bad(`timed-event ${d.id} sectChore objective must target sect`);
    if (!Number.isInteger(d.objective.need) || d.objective.need <= 0) throw bad(`timed-event ${d.id} objective need must be a positive integer`);
    if (!Number.isInteger(d.limitDays) || d.limitDays <= 0) throw bad(`timed-event ${d.id} limitDays must be a positive integer`);
    if (!Number.isInteger(d.postDays) || d.postDays <= 0) throw bad(`timed-event ${d.id} postDays must be a positive integer`);
    const rewardVals = Object.values(d.reward);
    if (rewardVals.length === 0 || rewardVals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`timed-event ${d.id} reward must have positive values`);
    const stages = [["accept", d.rep.accept, 1], ["success", d.rep.success, 1], ["ignore", d.rep.ignore, -1], ["fail", d.rep.fail, -1]] as const;
    for (const [stage, delta, sign] of stages) {
      const vals = [delta.bond, delta.sect].filter((v) => v !== undefined);
      if (vals.length === 0 || vals.every((v) => v === 0)) throw bad(`timed-event ${d.id} rep.${stage} must move reputation`);
      for (const v of vals) {
        if (!Number.isInteger(v)) throw bad(`timed-event ${d.id} rep.${stage} must be integers`);
        if (sign > 0 && v < 0) throw bad(`timed-event ${d.id} rep.${stage} must not be negative`);
        if (sign < 0 && v > 0) throw bad(`timed-event ${d.id} rep.${stage} must not be positive`);
      }
    }
  }
  // U-390：日常委托事件池自检——每批条数为正整数、池不小于一批；
  // U-611：刷新间隔（月）为正整数；
  // 委托 id 唯一，地点必须是现有地点、引用的事件必须存在且在该地
  // 点出没（进入地点即触发的前提）；引用的事件不得是每世一次的
  // cave_takeover（其专用结算不走日常口径），也不得带 loop 选项
  // （见好就收的抉择链不进日常结算口径，保证办妥判定只走普通选项
  // 的一次掷骰成败）；奖励至少一项且各项为正数，且按来源核口径——
  // 天庭朋友圈给稀有材料（灵石/修为等资源，不得夹带碎片）、地府委
  // 托必须给前世线索（shard ≥ 1，走既有记忆碎片字段）。
  if (!Number.isInteger(DAILY_COMMISSIONS.batchSize) || DAILY_COMMISSIONS.batchSize <= 0) throw bad("daily-commissions batchSize must be a positive integer");
  // U-611：刷新间隔（月）必须为正整数——0/负数会让每批刚刷新就过期、
  // 非整数与累计月份口径对不齐，加载即拦。
  if (!Number.isInteger(DAILY_COMMISSIONS.refreshIntervalMonths) || DAILY_COMMISSIONS.refreshIntervalMonths <= 0) throw bad("daily-commissions refreshIntervalMonths must be a positive integer");
  if (DAILY_COMMISSIONS.commissions.length < DAILY_COMMISSIONS.batchSize) throw bad("daily-commissions pool smaller than batchSize");
  unique("daily-commissions", DAILY_COMMISSIONS.commissions.map((d) => d.id));
  for (const d of DAILY_COMMISSIONS.commissions) {
    if (!locIds.has(d.locationId)) throw bad(`daily-commission ${d.id} references unknown location ${d.locationId}`);
    const ev = EVENTS.find((e) => e.id === d.eventId);
    if (!ev) throw bad(`daily-commission ${d.id} references unknown event ${d.eventId}`);
    if (!ev.locations.includes(d.locationId)) throw bad(`daily-commission ${d.id} event ${d.eventId} does not occur at ${d.locationId}`);
    if (d.eventId === "cave_takeover") throw bad(`daily-commission ${d.id} must not reference cave_takeover`);
    if (ev.options.some((o) => o.loop)) throw bad(`daily-commission ${d.id} event ${d.eventId} has loop options`);
    const rewardVals = Object.values(d.reward);
    if (rewardVals.length === 0 || rewardVals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`daily-commission ${d.id} reward must have positive values`);
    if (d.source === "heaven" && d.reward.shard) throw bad(`daily-commission ${d.id} heaven reward must be materials, not shards`);
    if (d.source === "underworld" && !(d.reward.shard && d.reward.shard >= 1)) throw bad(`daily-commission ${d.id} underworld reward must grant a past-life clue (shard >= 1)`);
  }
  // U-391：地点签到自检——签到点 id 唯一、一个地点至多一个签到点
  // （同一地点不重复签到的结构前提）、地点必须是现有地点；奖励三
  // 类逐类核引用与口径：灵石类只许 stones 一键且为正数（签到给的
  // 是灵石，不夹带别的资源）；功法类引用的功法必须存在于功法池；
  // 法宝类引用的法宝必须存在于法宝池；功法/法宝类的 fallback 至
  // 少一项且各项为正数（折作结算也是给东西，不许倒扣）。
  unique("sign-ins", SIGN_INS.spots.map((s) => s.id));
  unique("sign-ins.locations", SIGN_INS.spots.map((s) => s.locationId));
  const techIds = new Set(TECHNIQUES.map((t) => t.id));
  const artifactIds = new Set(ARTIFACTS.map((a) => a.id));
  for (const s of SIGN_INS.spots) {
    if (!locIds.has(s.locationId)) throw bad(`sign-in ${s.id} references unknown location ${s.locationId}`);
    const r = s.reward;
    if (r.kind === "stones") {
      const keys = Object.keys(r.effect);
      if (keys.length !== 1 || !(r.effect.stones && r.effect.stones > 0)) throw bad(`sign-in ${s.id} stones reward must be exactly { stones: >0 }`);
    } else {
      if (r.kind === "technique" && !techIds.has(r.techniqueId)) throw bad(`sign-in ${s.id} references unknown technique ${r.techniqueId}`);
      if (r.kind === "artifact" && !artifactIds.has(r.artifactId)) throw bad(`sign-in ${s.id} references unknown artifact ${r.artifactId}`);
      const fbVals = Object.values(r.fallback);
      if (fbVals.length === 0 || fbVals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`sign-in ${s.id} fallback must have positive values`);
    }
  }
  // U-392：签到图鉴分档自检——三档（schema 保证齐备）逐档核故地重
  // 游小奖：至少一项、只许灵石/修为两键（小奖是小额物资，不夹带
  // 碎片/寿元等）、各项为正数；且必须真的「小」——每档小奖总量须
  // 严格小于该档每个签到点的大奖参照总量（灵石类取 effect 总量、
  // 功法/法宝类取 fallback 总量），保证「不再重复给大奖、只给小
  // 额奖励」是配置层面的硬约束而非文案承诺。每档至少要有一个签
  // 到点用到（档位表不留空档）。
  const effectSum = (e: Effect): number => Object.values(e).reduce((a, v) => a + (typeof v === "number" ? v : 0), 0);
  for (const tier of ["common", "rare", "epic"] as const) {
    const td = SIGN_INS.tiers[tier];
    const rKeys = Object.keys(td.revisit);
    if (rKeys.length === 0 || rKeys.some((k) => k !== "stones" && k !== "cult")) throw bad(`sign-in tier ${tier} revisit must use only stones/cult keys`);
    const rVals = Object.values(td.revisit);
    if (rVals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`sign-in tier ${tier} revisit values must be positive`);
    const tierSpots = SIGN_INS.spots.filter((s) => s.tier === tier);
    if (tierSpots.length === 0) throw bad(`sign-in tier ${tier} has no spots`);
    const revisitSum = effectSum(td.revisit);
    for (const s of tierSpots) {
      const grandRef = s.reward.kind === "stones" ? effectSum(s.reward.effect) : effectSum(s.reward.fallback);
      if (!(revisitSum < grandRef)) throw bad(`sign-in tier ${tier} revisit total ${revisitSum} must be smaller than spot ${s.id} grand reference ${grandRef}`);
    }
  }
  // U-393：封印之蛋自检——出现概率为 (0, 100] 的整数、集齐门槛为
  // 正整数、蛋的总数不少于门槛（否则线索永远换不出）；蛋 id 唯
  // 一、一地点至多一枚（拾取按地点定位的结构前提）、埋藏地点必
  // 须是现有地点。蛋本身不带奖励字段（schema 已保证），线索只提
  // 示地点、不发奖励的口径在 state.ts 的结算里落实。
  if (!Number.isInteger(SEALED_EGGS.chancePct) || SEALED_EGGS.chancePct <= 0 || SEALED_EGGS.chancePct > 100) throw bad("sealed-eggs chancePct must be an integer in (0, 100]");
  if (!Number.isInteger(SEALED_EGGS.clueThreshold) || SEALED_EGGS.clueThreshold <= 0) throw bad("sealed-eggs clueThreshold must be a positive integer");
  if (SEALED_EGGS.eggs.length < SEALED_EGGS.clueThreshold) throw bad("sealed-eggs pool smaller than clueThreshold");
  unique("sealed-eggs", SEALED_EGGS.eggs.map((e) => e.id));
  unique("sealed-eggs.locations", SEALED_EGGS.eggs.map((e) => e.locationId));
  for (const e of SEALED_EGGS.eggs) {
    if (!locIds.has(e.locationId)) throw bad(`sealed-egg ${e.id} references unknown location ${e.locationId}`);
  }
  // U-394：外传分包自检——包 id 唯一；minLife 为正整数且互不相同
  // （两包同世解锁无法分辨先后）；恰有一个 minLife 为 1 的本篇包
  // 且它不得列 eventIds（本篇成员是余集）；外传包必须非空（空包
  // 解锁了个寂寞）、成员事件必须存在于事件池、同一事件不得被两
  // 个外传包重复认领。
  unique("event-packs", EVENT_PACKS.packs.map((p) => p.id));
  const packMinLives = EVENT_PACKS.packs.map((p) => p.minLife);
  if (new Set(packMinLives).size !== packMinLives.length) throw bad("event-packs minLife values must be distinct");
  const basePacks = EVENT_PACKS.packs.filter((p) => p.minLife === 1);
  if (basePacks.length !== 1) throw bad(`event-packs must have exactly one base pack with minLife 1, got ${basePacks.length}`);
  const eventIds = new Set(EVENTS.map((e) => e.id));
  const claimed = new Set<string>();
  for (const p of EVENT_PACKS.packs) {
    if (!Number.isInteger(p.minLife) || p.minLife <= 0) throw bad(`event-pack ${p.id} minLife must be a positive integer`);
    if (p.minLife === 1) {
      if (p.eventIds.length !== 0) throw bad(`event-pack ${p.id} is the base pack (minLife 1) and must not list eventIds (base membership is the complement)`);
      continue;
    }
    if (p.eventIds.length === 0) throw bad(`event-pack ${p.id} has no events (an unlockable pack must not be empty)`);
    for (const id of p.eventIds) {
      if (!eventIds.has(id)) throw bad(`event-pack ${p.id} references unknown event ${id}`);
      if (claimed.has(id)) throw bad(`event ${id} is claimed by more than one event pack`);
      claimed.add(id);
    }
  }
  // U-395：投放批次自检——版本必须为 ≥2 的整数（第 1 批是首发余
  // 集、不许显式登记，避免与余集口径双写漂移）且互不相同；批次
  // 必须非空（空批次投放了个寂寞）、成员事件必须存在于事件池、
  // 同一事件不得被两个批次重复认领（版本标记必须唯一确定）。
  const releaseVersions = EVENT_RELEASES.batches.map((b) => b.version);
  if (new Set(releaseVersions).size !== releaseVersions.length) throw bad("event-releases versions must be distinct");
  const releaseClaimed = new Set<string>();
  for (const b of EVENT_RELEASES.batches) {
    if (!Number.isInteger(b.version) || b.version < 2) throw bad(`event-release batch ${b.name} version must be an integer >= 2 (version 1 is the implicit launch batch)`);
    if (b.eventIds.length === 0) throw bad(`event-release batch v${b.version} has no events (a release batch must not be empty)`);
    for (const id of b.eventIds) {
      if (!eventIds.has(id)) throw bad(`event-release batch v${b.version} references unknown event ${id}`);
      if (releaseClaimed.has(id)) throw bad(`event ${id} is claimed by more than one release batch`);
      releaseClaimed.add(id);
    }
  }
  // U-396：地点掉落表自检——掉落概率为 (0, 100] 的整数；一地点
  // 至多一行掉落（按地点定位掉落的结构前提）、地点必须是现有地
  // 点、功法必须是现有功法；配置的品质档必须与功法既有传承价派
  // 生的品质档一致（地点只决定品质档，档不能靠文案虚标）；三档
  // 逐档核——标签非空（schema 已保证）、折作参悟 fallback 至少一
  // 项且各项为正数（折作也是给东西，不许倒扣）、每档至少被一个
  // 地点用到（档位表不留空档）；且三档的 fallback 总量须随档位
  // 严格递增（上品残页的参悟价值必须真的高于下品，与「不同地点
  // 掉不同品质」的口径在配置层面对齐）。
  if (!Number.isInteger(LOCATION_DROPS.chancePct) || LOCATION_DROPS.chancePct <= 0 || LOCATION_DROPS.chancePct > 100) throw bad("location-drops chancePct must be an integer in (0, 100]");
  unique("location-drops.locations", LOCATION_DROPS.drops.map((d) => d.locationId));
  const dropTechIds = new Set(TECHNIQUES.map((t) => t.id));
  const dropTierSums: Record<DropTier, number> = { low: 0, mid: 0, high: 0 };
  for (const tier of ["low", "mid", "high"] as const) {
    const td = LOCATION_DROPS.tiers[tier];
    const fbVals = Object.values(td.fallback);
    if (fbVals.length === 0 || fbVals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`location-drops tier ${tier} fallback must have positive values`);
    dropTierSums[tier] = fbVals.reduce((a, v) => a + (typeof v === "number" ? v : 0), 0);
    if (!LOCATION_DROPS.drops.some((d) => d.tier === tier)) throw bad(`location-drops tier ${tier} has no locations`);
  }
  if (!(dropTierSums.low < dropTierSums.mid && dropTierSums.mid < dropTierSums.high)) throw bad("location-drops tier fallback totals must strictly increase (low < mid < high)");
  for (const d of LOCATION_DROPS.drops) {
    if (!locIds.has(d.locationId)) throw bad(`location-drop at ${d.locationId} references unknown location`);
    if (!dropTechIds.has(d.techniqueId)) throw bad(`location-drop at ${d.locationId} references unknown technique ${d.techniqueId}`);
    const tech = TECHNIQUES.find((t) => t.id === d.techniqueId);
    if (tech && techniqueDropTier(tech) !== d.tier) throw bad(`location-drop at ${d.locationId} tier ${d.tier} does not match technique ${d.techniqueId} derived tier ${techniqueDropTier(tech)}`);
  }
  // U-399：探索调参表自检——隐藏发现概率为 (0, 100] 的整数；地点
  // 键集必须恰好覆盖全部现有地点（不多不少：漏一个地点探索就没
  // 密度可掷、多一个就是引用了不存在的地点）；density 为 [0, 1]
  // 的数（0 与 1 合法——0 = 此地永无际遇、1 = 步步有际遇，均为
  // 可用的调参极端）；hiddenSlots 为 [0, 5] 的整数（本表实际给
  // 1–3，上限留一级调参头寸，0 = 此地不埋隐藏要素）。
  if (!Number.isInteger(EXPLORE_TUNING.hiddenChancePct) || EXPLORE_TUNING.hiddenChancePct <= 0 || EXPLORE_TUNING.hiddenChancePct > 100) throw bad(`explore-tuning hiddenChancePct must be an integer in (0, 100] (got ${EXPLORE_TUNING.hiddenChancePct})`);
  const tuningIds = Object.keys(EXPLORE_TUNING.locations);
  if (tuningIds.length !== LOCATIONS.length) throw bad(`explore-tuning locations must cover exactly the ${LOCATIONS.length} locations (got ${tuningIds.length})`);
  for (const id of tuningIds) {
    if (!locIds.has(id)) throw bad(`explore-tuning references unknown location ${id}`);
    const row = EXPLORE_TUNING.locations[id];
    if (!row) throw bad(`explore-tuning location ${id} hole`);
    if (typeof row.density !== "number" || !(row.density >= 0) || !(row.density <= 1)) throw bad(`explore-tuning density for ${id} must be a number in [0, 1] (got ${row.density})`);
    if (!Number.isInteger(row.hiddenSlots) || row.hiddenSlots < 0 || row.hiddenSlots > 5) throw bad(`explore-tuning hiddenSlots for ${id} must be an integer in [0, 5] (got ${row.hiddenSlots})`);
  }
  for (const l of LOCATIONS) {
    if (!(l.id in EXPLORE_TUNING.locations)) throw bad(`explore-tuning missing location ${l.id}`);
  }
  // U-418：纵深挂钩表自检——至少一档；首档 minSteps 必须恰为 1
  // （第 1 步即入浅层）、combatDcBonus/exploreDcBonus 必须为 0、
  // rewardMult 必须恰为 1（浅层 = U-418 之前的基准口径，漂移即
  // 改旧行为）；其后各档 minSteps 严格递增、难度上浮为 [0, 20]
  // 的整数且不递减、回报倍率为 [1, 3] 且不递减（越深越难、回报
  // 越高是本表的立身之本，倒挂即拦）；档 id 不许重复。
  {
    const tiers = EXPLORE_DEPTH.tiers;
    if (tiers.length < 1) throw bad("explore-depth must define at least one tier");
    const seen = new Set<string>();
    let prevSteps = 0;
    let prevCombat = 0;
    let prevExplore = 0;
    let prevMult = 1;
    for (const [i, t] of tiers.entries()) {
      if (seen.has(t.id)) throw bad(`explore-depth duplicate tier id ${t.id}`);
      seen.add(t.id);
      if (!Number.isInteger(t.minSteps) || t.minSteps <= prevSteps) throw bad(`explore-depth tier ${t.id} minSteps must be a strictly increasing integer (got ${t.minSteps})`);
      prevSteps = t.minSteps;
      if (!Number.isInteger(t.combatDcBonus) || t.combatDcBonus < 0 || t.combatDcBonus > 20 || t.combatDcBonus < prevCombat) throw bad(`explore-depth tier ${t.id} combatDcBonus must be a non-decreasing integer in [0, 20] (got ${t.combatDcBonus})`);
      prevCombat = t.combatDcBonus;
      if (!Number.isInteger(t.exploreDcBonus) || t.exploreDcBonus < 0 || t.exploreDcBonus > 20 || t.exploreDcBonus < prevExplore) throw bad(`explore-depth tier ${t.id} exploreDcBonus must be a non-decreasing integer in [0, 20] (got ${t.exploreDcBonus})`);
      prevExplore = t.exploreDcBonus;
      if (typeof t.rewardMult !== "number" || !(t.rewardMult >= 1) || !(t.rewardMult <= 3) || t.rewardMult < prevMult) throw bad(`explore-depth tier ${t.id} rewardMult must be non-decreasing in [1, 3] (got ${t.rewardMult})`);
      prevMult = t.rewardMult;
      if (i === 0 && (t.minSteps !== 1 || t.combatDcBonus !== 0 || t.exploreDcBonus !== 0 || t.rewardMult !== 1)) throw bad("explore-depth first tier must be the baseline (minSteps 1, bonuses 0, rewardMult 1)");
    }
  }
  // U-420：高危区域表自检——基础概率必须为个位数百分比量级
  // （[1, 20]，致命际遇是低概率替换、不是日常）；纵深加成数组
  // 必须与纵深档数恰好同长、逐项为 [0, 5] 的整数且不递减、首项
  // 必须为 0（浅层不加成，与基础概率口径一致）；境界斜率为
  // [0, 30] 的整数；高危地点必须真实存在、不得重复、不得为空
  // （空表 = 本项形同虚设，拦下）；迎战基准难度为 [40, 160] 的
  // 整数（斗法基准标尺：寻仇 70 起、本地点敌手约 60–130），获
  // 胜缴获为非负整数。
  {
    if (!Number.isInteger(PERIL_ZONES.baseChancePct) || PERIL_ZONES.baseChancePct < 1 || PERIL_ZONES.baseChancePct > 20) throw bad(`peril-zones baseChancePct must be an integer in [1, 20] (got ${PERIL_ZONES.baseChancePct})`);
    if (PERIL_ZONES.depthBonusPct.length !== EXPLORE_DEPTH.tiers.length) throw bad(`peril-zones depthBonusPct must have exactly one entry per explore-depth tier (got ${PERIL_ZONES.depthBonusPct.length} vs ${EXPLORE_DEPTH.tiers.length})`);
    let prevBonus = 0;
    for (const [i, b] of PERIL_ZONES.depthBonusPct.entries()) {
      if (!Number.isInteger(b) || b < 0 || b > 5 || b < prevBonus) throw bad(`peril-zones depthBonusPct[${i}] must be a non-decreasing integer in [0, 5] (got ${b})`);
      if (i === 0 && b !== 0) throw bad("peril-zones depthBonusPct[0] must be 0 (shallow tier takes the base chance)");
      prevBonus = b;
    }
    if (!Number.isInteger(PERIL_ZONES.fightDcPerRealm) || PERIL_ZONES.fightDcPerRealm < 0 || PERIL_ZONES.fightDcPerRealm > 30) throw bad(`peril-zones fightDcPerRealm must be an integer in [0, 30] (got ${PERIL_ZONES.fightDcPerRealm})`);
    if (PERIL_ZONES.zones.length < 1) throw bad("peril-zones must define at least one high-peril location");
    const seenLoc = new Set<string>();
    for (const zn of PERIL_ZONES.zones) {
      if (seenLoc.has(zn.locationId)) throw bad(`peril-zones duplicate location ${zn.locationId}`);
      seenLoc.add(zn.locationId);
      if (!LOCATIONS.some((l) => l.id === zn.locationId)) throw bad(`peril-zones references unknown location ${zn.locationId}`);
      if (!Number.isInteger(zn.fightBaseDc) || zn.fightBaseDc < 40 || zn.fightBaseDc > 160) throw bad(`peril-zones ${zn.locationId} fightBaseDc must be an integer in [40, 160] (got ${zn.fightBaseDc})`);
      if (!Number.isInteger(zn.winStones) || zn.winStones < 0 || !Number.isInteger(zn.winCult) || zn.winCult < 0) throw bad(`peril-zones ${zn.locationId} win rewards must be non-negative integers`);
    }
  }
  // 第 50 批探索前沿表自检——四界必须恰好覆盖全部地点且不重
  // 叠（地点轮换的前提：每地点恰属一界）、立场覆盖只许引用现
  // 有 NPC；姿态两档寻仇倍率一降一升、机缘修正对称有界；身
  // 份表开局资源有界、职业对口类型合法、引荐 NPC 存在、悟道
  // 偏好地点存在；前传恰三步、每步恰两选项且难度在 d150 标
  // 尺内；手记折算封顶为正且不超每条；旅行奖励含结识一类；
  // 图谱节点 id 唯一、出边目标存在或为空（终点）、起点存在。
  {
    const ef = EXPLORE_FRONTIER;
    const badEf = (why: string) => new Error(`explore-frontier.json: ${why}`);
    const locIds = new Set(LOCATIONS.map((l) => l.id));
    const npcIdsEf = new Set(NPCS.map((n) => n.id));
    if (ef.realms.length !== 4) throw badEf(`realms must be exactly 4 (got ${ef.realms.length})`);
    const realmLocSeen = new Set<string>();
    for (const r of ef.realms) {
      if (r.locationIds.length === 0) throw badEf(`realm ${r.id} has no locations`);
      for (const lid of r.locationIds) {
        if (!locIds.has(lid)) throw badEf(`realm ${r.id} references unknown location ${lid}`);
        if (realmLocSeen.has(lid)) throw badEf(`location ${lid} claimed by more than one realm`);
        realmLocSeen.add(lid);
      }
      for (const nid of Object.keys(r.overrides)) if (!npcIdsEf.has(nid)) throw badEf(`realm ${r.id} stance override references unknown npc ${nid}`);
    }
    if (realmLocSeen.size !== locIds.size) throw badEf(`realms must cover every location exactly once (covered ${realmLocSeen.size} of ${locIds.size})`);
    if (!Number.isInteger(ef.realmShiftMonths) || ef.realmShiftMonths < 1 || ef.realmShiftMonths > 6) throw badEf("realmShiftMonths must be an integer in [1, 6]");
    if (!(ef.posture.low.ambushMult > 0 && ef.posture.low.ambushMult < 1)) throw badEf("posture.low ambushMult must be in (0, 1)");
    if (!(ef.posture.high.ambushMult > 1 && ef.posture.high.ambushMult <= 3)) throw badEf("posture.high ambushMult must be in (1, 3]");
    if (ef.posture.low.hiddenPct >= 0 || ef.posture.high.hiddenPct <= 0) throw badEf("posture hiddenPct must be negative for low and positive for high");
    if (ef.identities.length < 4) throw badEf("identities must define at least 4 assumed identities");
    const idSeen = new Set<string>();
    for (const idn of ef.identities) {
      if (idSeen.has(idn.id)) throw badEf(`duplicate identity ${idn.id}`);
      idSeen.add(idn.id);
      if (!Number.isInteger(idn.startStones) || idn.startStones < 0 || idn.startStones > 200) throw badEf(`identity ${idn.id} startStones must be an integer in [0, 200]`);
      if (idn.startCave !== 0 && idn.startCave !== 1) throw badEf(`identity ${idn.id} startCave must be 0 or 1`);
      if (!npcIdsEf.has(idn.profession.friendNpcId)) throw badEf(`identity ${idn.id} profession references unknown npc ${idn.profession.friendNpcId}`);
      if (!Number.isInteger(idn.profession.bonusStones) || idn.profession.bonusStones <= 0) throw badEf(`identity ${idn.id} profession bonusStones must be a positive integer`);
      for (const lid of idn.path.favoredLocationIds) if (!locIds.has(lid)) throw badEf(`identity ${idn.id} path references unknown location ${lid}`);
    }
    if (ef.prequel.steps.length !== 3) throw badEf("prequel must have exactly 3 steps");
    for (const st of ef.prequel.steps) {
      if (st.options.length !== 2) throw badEf(`prequel step ${st.title} must have exactly 2 options`);
      for (const o of st.options) if (!Number.isInteger(o.dc) || o.dc < 1 || o.dc > 150) throw badEf(`prequel step ${st.title} option dc must be an integer in [1, 150]`);
    }
    if (!Number.isInteger(ef.perilNotes.perNoteDc) || ef.perilNotes.perNoteDc <= 0 || !Number.isInteger(ef.perilNotes.maxDc) || ef.perilNotes.maxDc < ef.perilNotes.perNoteDc) throw badEf("perilNotes perNoteDc/maxDc invalid");
    if (!ef.wander.rewards.some((r) => r.kind === "meet")) throw badEf("wander rewards must include a meet outcome");
    if (!Number.isInteger(ef.passage.chancePct) || ef.passage.chancePct < 1 || ef.passage.chancePct > 20) throw badEf("passage chancePct must be an integer in [1, 20]");
    const nodeIds = new Set(ef.passage.nodes.map((n) => n.id));
    if (nodeIds.size !== ef.passage.nodes.length) throw badEf("passage node ids must be unique");
    if (!nodeIds.has(ef.passage.startId)) throw badEf("passage startId must be a node");
    for (const n of ef.passage.nodes) for (const o of n.options) {
      if (o.to !== "" && !nodeIds.has(o.to)) throw badEf(`passage node ${n.id} option targets unknown node ${o.to}`);
      if (!Number.isInteger(o.dc) || o.dc < 0 || o.dc > 150) throw badEf(`passage node ${n.id} option dc must be an integer in [0, 150]`);
    }
  }
  // 第 51 批副职行会表自检——三线牵制系数须为「透支打折、
  // 高境反哺」的有界整数（打折为负、反哺为正、劳损门槛不超
  // 上限）；双向解锁表两向都单调（实操阈值与加成递增、境界
  // 解锁序号递增且 outputId 唯一）；职位恰四席且门类合法、
  // 工钱产量为正、月产封顶为正；作坊折扣档研究门槛递增且折
  // 扣封顶 ≤40（防批量碾压单炼）、批量丹种只许既有三丹中的
  // 回春/修为两丹；契约生物等级与升级间隔有界；卡池恰覆盖
  // 四门副职、每池恰 3 张（计划风险项口径）、组合流派覆盖
  // 「流派 × 副职」全组合且加成为正；自研丹方阶位递增、境
  // 界门槛不减、丹效为正且只走回春/修为两条既有丹效通道；
  // 日程恰四选一且 id 唯一。
  {
    const cg = CRAFT_GUILD;
    const badCg = (why: string) => new Error(`craft-guild.json: ${why}`);
    const craftKinds = new Set(Object.keys(CRAFT_SKILLS.kinds));
    const tl = cg.triLine;
    if (!Number.isInteger(tl.strainPerCraft) || tl.strainPerCraft <= 0) throw badCg("triLine.strainPerCraft must be a positive integer");
    if (!Number.isInteger(tl.strainThreshold) || !Number.isInteger(tl.strainCap) || tl.strainThreshold <= 0 || tl.strainCap < tl.strainThreshold) throw badCg("triLine strain threshold/cap invalid");
    if (!(tl.strainYieldPct < 0 && tl.strainYieldPct >= -50) || !(tl.brokeYieldPct < 0 && tl.brokeYieldPct >= -50) || !(tl.criticalYieldPct < 0 && tl.criticalYieldPct >= -50)) throw badCg("triLine discount pcts must be in [-50, 0)");
    if (!(tl.realmYieldPct > 0 && tl.realmYieldPct <= 50)) throw badCg("triLine.realmYieldPct must be in (0, 50]");
    if (!Number.isInteger(tl.criticalLifeMonths) || tl.criticalLifeMonths <= 0 || tl.criticalLifeMonths > 36) throw badCg("triLine.criticalLifeMonths must be an integer in [1, 36]");
    let prevUses = 0, prevPct = 0;
    for (const t of cg.unlocks.craftTiers) {
      if (!Number.isInteger(t.totalUses) || t.totalUses <= prevUses) throw badCg("unlocks.craftTiers totalUses must be strictly increasing");
      if (!Number.isInteger(t.cultPct) || t.cultPct <= prevPct || t.cultPct > 30) throw badCg("unlocks.craftTiers cultPct must be strictly increasing and <= 30");
      prevUses = t.totalUses; prevPct = t.cultPct;
    }
    let prevRealm = -1; const outSeen = new Set<string>();
    for (const o of cg.unlocks.realmOutputs) {
      if (!Number.isInteger(o.realmIdx) || o.realmIdx <= prevRealm) throw badCg("unlocks.realmOutputs realmIdx must be strictly increasing");
      if (outSeen.has(o.outputId)) throw badCg(`unlocks.realmOutputs duplicate outputId ${o.outputId}`);
      outSeen.add(o.outputId); prevRealm = o.realmIdx;
    }
    if (cg.posts.length !== 4) throw badCg(`posts must be exactly 4 (got ${cg.posts.length})`);
    const postSeen = new Set<string>();
    for (const p of cg.posts) {
      if (postSeen.has(p.id)) throw badCg(`duplicate post ${p.id}`);
      postSeen.add(p.id);
      if (!craftKinds.has(p.craftKind)) throw badCg(`post ${p.id} references unknown craft kind ${p.craftKind}`);
      if (!(p.wagePerMonth > 0) || !(p.yieldPerMonth > 0) || !(p.yieldPerLevel >= 0)) throw badCg(`post ${p.id} wage/yield must be positive`);
    }
    if (!Number.isInteger(cg.monthlyYieldCap) || cg.monthlyYieldCap <= 0) throw badCg("monthlyYieldCap must be a positive integer");
    const ws = cg.workshop;
    if (!(ws.buildCost > 0) || !(ws.artisanWagePerMonth > 0) || !(ws.researchCostStones > 0)) throw badCg("workshop costs must be positive");
    if (!Number.isInteger(ws.researchDc) || ws.researchDc < 1 || ws.researchDc > 150) throw badCg("workshop.researchDc must be an integer in [1, 150]");
    let prevRes = -1, prevDisc = -1;
    for (const t of ws.discountTiers) {
      if (!Number.isInteger(t.research) || t.research <= prevRes) throw badCg("workshop.discountTiers research must be strictly increasing");
      if (!Number.isInteger(t.discountPct) || t.discountPct < prevDisc || t.discountPct > 40) throw badCg("workshop.discountTiers discountPct must be non-decreasing and <= 40");
      prevRes = t.research; prevDisc = t.discountPct;
    }
    if (!Number.isInteger(ws.batchMax) || ws.batchMax < 1 || ws.batchMax > 10) throw badCg("workshop.batchMax must be an integer in [1, 10]");
    for (const b of ws.batchKinds) {
      if (b.pill !== "heal" && b.pill !== "cult") throw badCg(`workshop batch pill ${b.pill} must be heal or cult`);
      if (!(b.costStones > 0)) throw badCg("workshop batch costStones must be positive");
    }
    const bst = cg.beast;
    if (!(bst.contractCost > 0) || !(bst.assistYieldPerLevel > 0)) throw badCg("beast contractCost/assistYieldPerLevel must be positive");
    if (!Number.isInteger(bst.levelEveryAssists) || bst.levelEveryAssists <= 0 || !Number.isInteger(bst.maxLevel) || bst.maxLevel < 2 || bst.maxLevel > 10) throw badCg("beast levelEveryAssists/maxLevel invalid");
    if (bst.species.length < 2) throw badCg("beast must define at least 2 species");
    const spSeen = new Set<string>();
    for (const s of bst.species) { if (spSeen.has(s.id)) throw badCg(`duplicate beast species ${s.id}`); spSeen.add(s.id); }
    if (!Number.isInteger(cg.pools.unlockLevel) || cg.pools.unlockLevel < 1) throw badCg("pools.unlockLevel must be a positive integer");
    if (cg.pools.byKind.length !== craftKinds.size) throw badCg("pools.byKind must cover every craft kind exactly once");
    const poolSeen = new Set<string>();
    for (const pk of cg.pools.byKind) {
      if (!craftKinds.has(pk.craftKind) || poolSeen.has(pk.craftKind)) throw badCg(`pool kind ${pk.craftKind} invalid or duplicated`);
      poolSeen.add(pk.craftKind);
      if (pk.cards.length !== 3) throw badCg(`pool ${pk.craftKind} must have exactly 3 cards`);
    }
    const schoolSet = new Set<string>([...Object.keys(COMBAT_BUILD.schools.beats), ...Object.values(COMBAT_BUILD.schools.enemySchoolById)]);
    const comboSeen = new Set<string>();
    for (const cb2 of cg.pools.combos) {
      const key = `${cb2.school}x${cb2.craftKind}`;
      if (comboSeen.has(key)) throw badCg(`duplicate combo ${key}`);
      comboSeen.add(key);
      if (!schoolSet.has(cb2.school)) throw badCg(`combo references unknown school ${cb2.school}`);
      if (!craftKinds.has(cb2.craftKind)) throw badCg(`combo references unknown craft kind ${cb2.craftKind}`);
      if (!(cb2.bonus > 0)) throw badCg("combo bonus must be positive");
    }
    for (const s of schoolSet) for (const k of craftKinds) if (!comboSeen.has(`${s}x${k}`)) throw badCg(`combo table missing ${s}x${k}`);
    let prevTier = 0, prevMinRealm = 0;
    for (const t of cg.recipes.tiers) {
      if (!Number.isInteger(t.tier) || t.tier <= prevTier) throw badCg("recipes.tiers tier must be strictly increasing");
      if (!Number.isInteger(t.minRealmIdx) || t.minRealmIdx < prevMinRealm) throw badCg("recipes.tiers minRealmIdx must be non-decreasing");
      prevTier = t.tier; prevMinRealm = t.minRealmIdx;
      if (t.kinds.length !== 2) throw badCg(`recipe tier ${t.tier} must define heal and cult kinds`);
      for (const kd of t.kinds) if (!Number.isInteger(kd.amount) || kd.amount <= 0) throw badCg(`recipe tier ${t.tier} kind ${kd.kind} amount must be a positive integer`);
    }
    if (!Number.isInteger(cg.recipes.dc) || cg.recipes.dc < 1 || cg.recipes.dc > 150) throw badCg("recipes.dc must be an integer in [1, 150]");
    if (!(cg.recipes.costStones > 0) || cg.recipes.nameParts.length < 3) throw badCg("recipes costStones/nameParts invalid");
    if (cg.schedule.focuses.length !== 4) throw badCg("schedule must have exactly 4 focuses");
    const focSeen = new Set<string>();
    for (const f of cg.schedule.focuses) {
      if (focSeen.has(f.id)) throw badCg(`duplicate schedule focus ${f.id}`);
      focSeen.add(f.id);
      if (!(f.multPct > 0)) throw badCg(`schedule focus ${f.id} multPct must be positive`);
    }
  }
  // 第 52 批副职精进表自检——八门杂学恰八门、id 唯一、门类
  // 映射只许四门既有副职、等级门槛严格递增且首档为 0、库存类
  // 产出必须有库存 id 与售价（与坊市价对齐防套利：售价不高于
  // 产出名义值）；随身洞天灵气月产/上限随等级单调、转化表奖
  // 励为正且灵气成本不超过上限（否则永远用不了）；十项技能恰
  // 十项、等级上限恰 100（计划原文）、每 10 级一档的档距合法；
  // 副职战斗牌辅助占比红线：auxMax × 2 ≤ mainDeckSize（辅助
  // 牌不得超过牌组半数，计划原文）；手动炼制恰三步（计划原
  // 文）、难度在 d150 域内、丹效只走回春/修为两条既有通道；
  // 丹药兑换防套利红线：每笔兑换的产出名义值不得高于投入丹
  // 药名义值（丹药定价与坊市灵石价对齐，pillValues 必须与
  // shop.json 的坊市基准价逐字一致）；制符恰 5 种基础符（计
  // 划风险项口径）、品阶 1..3、售价高于成本但毛利有界（售价
  // ≤ 成本 × 2，防制符碾压其他营生）；钻研/炼灵：熟练度上
  // 限与单点加成有界、炼灵次数有上限（计划风险项口径）。
  {
    const cp = CRAFT_PATHS;
    const badCp = (why: string) => new Error(`craft-paths.json: ${why}`);
    const craftKinds = new Set(Object.keys(CRAFT_SKILLS.kinds));
    if (cp.misc.arts.length !== 8) throw badCp(`misc arts must be exactly 8 (got ${cp.misc.arts.length})`);
    const artSeen = new Set<string>();
    for (const a of cp.misc.arts) {
      if (artSeen.has(a.id)) throw badCp(`duplicate misc art ${a.id}`);
      artSeen.add(a.id);
      if (a.craftKind && !craftKinds.has(a.craftKind)) throw badCp(`misc art ${a.id} references unknown craft kind ${a.craftKind}`);
      if (!(a.yieldBase > 0) || !(a.yieldPerLevel >= 0)) throw badCp(`misc art ${a.id} yield must be positive`);
      if (a.yieldKind === "stock" && (!a.stockId || !(a.sellPrice > 0))) throw badCp(`misc art ${a.id} stock yield needs stockId and sellPrice`);
    }
    let prevU = -1;
    for (const u of cp.misc.levelUses) {
      if (!Number.isInteger(u) || u <= prevU) throw badCp("misc levelUses must be strictly increasing integers");
      prevU = u;
    }
    if (cp.misc.levelUses[0] !== 0) throw badCp("misc levelUses must start at 0");
    if (!(cp.grotto.obtainCost > 0) || !(cp.grotto.maxLevel >= 1)) throw badCp("grotto obtainCost/maxLevel invalid");
    const qiCapMax = cp.grotto.qiCapBase + cp.grotto.qiCapPerLevel * (cp.grotto.maxLevel - 1);
    for (const cv of cp.grotto.conversions) {
      if (!(cv.qiCost > 0) || cv.qiCost > qiCapMax) throw badCp(`grotto conversion ${cv.id} qiCost must be in (0, ${qiCapMax}]`);
      if (!(cv.reward > 0)) throw badCp(`grotto conversion ${cv.id} reward must be positive`);
      if (cv.rewardKind === "craftUse" && !craftKinds.has(cv.craftKind)) throw badCp(`grotto conversion ${cv.id} references unknown craft kind ${cv.craftKind}`);
    }
    if (cp.skills.list.length !== 10) throw badCp(`skills list must be exactly 10 (got ${cp.skills.list.length})`);
    if (cp.skills.maxLevel !== 100) throw badCp("skills maxLevel must be exactly 100");
    const skillSeen = new Set<string>();
    for (const s of cp.skills.list) {
      if (skillSeen.has(s.id)) throw badCp(`duplicate skill ${s.id}`);
      skillSeen.add(s.id);
      if (!(s.rewardBase > 0) || !(s.rewardPerTier >= 0)) throw badCp(`skill ${s.id} reward must be positive`);
    }
    if (cp.battleCards.auxMax * 2 > cp.battleCards.mainDeckSize) throw badCp("battleCards aux cards must not exceed half the deck");
    const cardSeen = new Set<string>();
    for (const cd of cp.battleCards.cards) {
      if (cardSeen.has(cd.id)) throw badCp(`duplicate battle card ${cd.id}`);
      cardSeen.add(cd.id);
      if (!(cd.bonus >= 0) || !(cd.dmgReducePct >= 0) || !(cd.winStonesPct >= 0)) throw badCp(`battle card ${cd.id} effects must be non-negative`);
    }
    if (cp.manual.stepNames.length !== 3) throw badCp("manual refining must have exactly 3 steps");
    if (!Number.isInteger(cp.manual.dc) || cp.manual.dc < 1 || cp.manual.dc > 150) throw badCp("manual dc must be an integer in [1, 150]");
    for (const k of cp.manual.kinds) if (!(k.amount > 0)) throw badCp("manual kind amount must be positive");
    if (cp.barter.pillValues.heal !== SHOP.heal.base || cp.barter.pillValues.cult !== SHOP.cult.base) throw badCp("barter pillValues must match shop.json base prices");
    for (const t of cp.barter.trades) {
      const giveVal = cp.barter.pillValues[t.givePill] * t.giveCount;
      const getVal = cp.barter.itemValues[t.getKind] * t.getCount;
      if (getVal > giveVal) throw badCp(`barter trade ${t.id} output value ${getVal} exceeds input value ${giveVal} (arbitrage)`);
    }
    if (cp.talismans.list.length !== 5) throw badCp(`talismans must be exactly 5 base kinds (got ${cp.talismans.list.length})`);
    const talSeen = new Set<string>();
    for (const t of cp.talismans.list) {
      if (talSeen.has(t.id)) throw badCp(`duplicate talisman ${t.id}`);
      talSeen.add(t.id);
      if (!Number.isInteger(t.tier) || t.tier < 1 || t.tier > 3) throw badCp(`talisman ${t.id} tier must be in [1, 3]`);
      if (!(t.costStones > 0) || !(t.sellPrice > t.costStones) || t.sellPrice > t.costStones * 2) throw badCp(`talisman ${t.id} sellPrice must be in (cost, cost*2]`);
      if (!Number.isInteger(t.dc) || t.dc < 1 || t.dc > 150) throw badCp(`talisman ${t.id} dc must be an integer in [1, 150]`);
    }
    if (!(cp.refine.masteryCap > 0) || !(cp.refine.masteryBonusPerPoint > 0) || cp.refine.masteryBonusPerPoint > 5) throw badCp("refine mastery cap/bonus invalid");
    if (!(cp.refine.refineMax >= 1) || cp.refine.refineMax > 5) throw badCp("refine refineMax must be in [1, 5] (refining must have a cap)");
  }
  // 第 53 批副职纵深表自检——御兽（U-485）：培育等级门槛严
  // 格递增、首档 0、最高级与 maxLevel 一致（御兽物种不另立
  // 表：动作层只认 CRAFT_GUILD.beast 物种表、与 U-460 共用
  // 同一生物表，此处锁培育表自身口径）；卜卦（U-487）难度
  // 在 d150 域内、避劫月数有界；医术（U-489）：判定在域内、
  // 解锁情谊门槛在 [1,100]、和解情谊不越上限；散修闭环
  // （U-492）防碾压红线：每条谋生路线单轮净收益为正且不得
  // 超过 stipendCapPerRun（对齐宗门月俸量级，计划风险项口
  // 径）、换丹价必须与坊市基准价逐字一致（防闭环套利）；
  // 先经营（U-493）：阈值年数/灵石为正、修炼修正有界；主
  // 修（U-494）：方向恰为四门既有副职、主修加成为正、非主
  // 修修正为负且有界、终点实操门槛为正；行商（U-496）防套
  // 利红线：每笔易物的所得灵石名义值不得高于所出货物名义
  // 值（货物定价与坊市/兑换表同源）；炼丹深度（U-498）：
  // 丹方恰 12 个（计划口径：先从 12 个起步）、id 唯一、配
  // 药组合互不相同且恰 3 味药材（自由配药靠组合匹配）、品
  // 质恰 12 级且首尾为「常规/无暇」（计划原文）、熟练度恰
  // 四阶段且门槛递增、丹效只走回春/修为/破境三条既有通
  // 道；锻造深度（U-499）：走火扣寿元表恰 7 阶（与 forge
  // .json 七阶矿石同长）、逐阶为正且不超过单次上限（计划
  // 风险项口径：明示且有上限）、寿元下限为正。
  {
    const cd = CRAFT_DEPTH;
    const badCd = (why: string) => new Error(`craft-depth.json: ${why}`);
    let prevFed = -1;
    for (const f of cd.beast.levelFed) {
      if (!Number.isInteger(f) || f <= prevFed) throw badCd("beast levelFed must be strictly increasing integers");
      prevFed = f;
    }
    if (cd.beast.levelFed[0] !== 0) throw badCd("beast levelFed must start at 0");
    if (cd.beast.levelFed.length !== cd.beast.maxLevel) throw badCd("beast levelFed length must equal maxLevel");
    if (!(cd.beast.tameCost > 0) || !(cd.beast.feedCostStones > 0) || !(cd.beast.combatPerLevel > 0)) throw badCd("beast costs/combat invalid");
    if (!Number.isInteger(cd.divination.dc) || cd.divination.dc < 1 || cd.divination.dc > 150) throw badCd("divination dc must be an integer in [1, 150]");
    if (!(cd.divination.wardMonths > 0) || cd.divination.wardMonths > 60) throw badCd("divination wardMonths must be in (0, 60]");
    if (!Number.isInteger(cd.medic.dc) || cd.medic.dc < 1 || cd.medic.dc > 150) throw badCd("medic dc must be an integer in [1, 150]");
    if (!Number.isInteger(cd.medic.reconcileDc) || cd.medic.reconcileDc < 1 || cd.medic.reconcileDc > 150) throw badCd("medic reconcileDc must be an integer in [1, 150]");
    if (!(cd.medic.unlockBond > 0) || cd.medic.unlockBond > 100 || !(cd.medic.reconcileBond > 0) || cd.medic.reconcileBond > 100) throw badCd("medic bond thresholds must be in (0, 100]");
    const routeSeen = new Set<string>();
    for (const r of cd.cycle.routes) {
      if (routeSeen.has(r.id)) throw badCd(`duplicate cycle route ${r.id}`);
      routeSeen.add(r.id);
      const net = r.yieldStones - r.costStones;
      if (!(net > 0)) throw badCd(`cycle route ${r.id} net yield must be positive`);
      if (net > cd.cycle.stipendCapPerRun) throw badCd(`cycle route ${r.id} net yield ${net} exceeds stipend cap ${cd.cycle.stipendCapPerRun} (loose-cultivator loop must not crush sect stipend)`);
      if (r.craftKind && !(r.craftKind in CRAFT_SKILLS.kinds)) throw badCd(`cycle route ${r.id} references unknown craft kind ${r.craftKind}`);
    }
    if (cd.cycle.pillPrices.heal !== SHOP.heal.base || cd.cycle.pillPrices.cult !== SHOP.cult.base) throw badCd("cycle pillPrices must match shop.json base prices");
    if (!(cd.opener.thresholdYears > 0) || !(cd.opener.thresholdStones > 0) || !(cd.opener.cultPct > 0) || cd.opener.cultPct > 50) throw badCd("opener thresholds/cultPct invalid");
    const craftKindKeys = Object.keys(CRAFT_SKILLS.kinds).sort();
    if ([...cd.mainCraft.kinds].sort().join(",") !== craftKindKeys.join(",")) throw badCd("mainCraft kinds must be exactly the four craft kinds");
    if (!(cd.mainCraft.bonusPct > 0) || !(cd.mainCraft.offPct < 0) || cd.mainCraft.offPct < -60) throw badCd("mainCraft bonus/off pct invalid");
    if (!(cd.mainCraft.endpointUses > 0)) throw badCd("mainCraft endpointUses must be positive");
    const pedSeen = new Set<string>();
    for (const t of cd.peddle.trades) {
      if (pedSeen.has(t.id)) throw badCd(`duplicate peddle trade ${t.id}`);
      pedSeen.add(t.id);
      const unit = t.giveKind === "pill" ? cd.peddle.giveValues.pillHeal : t.giveKind === "herb" ? cd.peddle.giveValues.herb : t.giveId === "brew" ? cd.peddle.giveValues.brew : cd.peddle.giveValues.flag;
      if (t.getStones > unit * t.giveCount) throw badCd(`peddle trade ${t.id} output ${t.getStones} exceeds input value ${unit * t.giveCount} (arbitrage)`);
    }
    if (cd.alchemy.recipes.length !== 12) throw badCd(`alchemy recipes must be exactly 12 (got ${cd.alchemy.recipes.length})`);
    if (cd.alchemy.qualityNames.length !== 12) throw badCd("alchemy qualityNames must be exactly 12");
    if (cd.alchemy.qualityNames[0] !== "常规" || cd.alchemy.qualityNames[11] !== "无暇") throw badCd("alchemy qualityNames must run from 常规 to 无暇");
    if (cd.alchemy.stages.length !== 4) throw badCd("alchemy stages must be exactly 4");
    let prevStage = 0;
    for (const s of cd.alchemy.stages) {
      if (!(s.minLevel > prevStage)) throw badCd("alchemy stage minLevel must be strictly increasing");
      prevStage = s.minLevel;
    }
    const matIds = new Set(cd.alchemy.materials.map((m) => m.id));
    const comboSeen = new Set<string>();
    const recipeSeen = new Set<string>();
    for (const r of cd.alchemy.recipes) {
      if (recipeSeen.has(r.id)) throw badCd(`duplicate alchemy recipe ${r.id}`);
      recipeSeen.add(r.id);
      if (r.combo.length !== 3) throw badCd(`alchemy recipe ${r.id} combo must have exactly 3 materials`);
      for (const m of r.combo) if (!matIds.has(m)) throw badCd(`alchemy recipe ${r.id} references unknown material ${m}`);
      const key = [...r.combo].sort().join("+");
      if (comboSeen.has(key)) throw badCd(`alchemy recipe combo duplicated: ${key}`);
      comboSeen.add(key);
      if (!(r.amount > 0) || !(r.costStones > 0) || r.minStage < 1 || r.minStage > 4) throw badCd(`alchemy recipe ${r.id} amount/cost/minStage invalid`);
    }
    if (!Number.isInteger(cd.alchemy.dc) || cd.alchemy.dc < 1 || cd.alchemy.dc > 150) throw badCd("alchemy dc must be an integer in [1, 150]");
    if (cd.forgeDepth.backfireYearsByTier.length !== FORGE.tiers.length) throw badCd("forgeDepth backfireYearsByTier must cover every forge tier");
    for (const y of cd.forgeDepth.backfireYearsByTier) {
      if (!(y > 0) || y > cd.forgeDepth.backfireCapYears) throw badCd("forgeDepth backfire years must be positive and within the per-failure cap");
    }
    if (!(cd.forgeDepth.lifespanFloorYears > 0)) throw badCd("forgeDepth lifespanFloorYears must be positive");
  }
  // U-421：高风险探索节点表自检——触发概率为低概率量级（[1,
  // 20] 的整数）；单世次数上限为 [1, 10] 的整数（防刷闸门，不
  // 许关掉）；抵押档位恰 3 档、为 [1, 50] 的整数且严格递增、
  // 末档必须恰为 50（计划原文的抵押硬上限：一半，绝不一次赌
  // 光）；节点皮至少 2 种、id 不重复、文案齐备；赢注倍率为
  // [1, 1.5]；期望红线按 checks.ts 的基准胜率公式（BASELINE_
  // SIDES 150：胜率 = (151 − winDcBase)/150，摆注时 dc 已把基
  // 准修正加回、胜率与玩家气运无关）复核单注期望 = 胜率 × 倍
  // 率 − (1 − 胜率)：> +0.01（+1%/注）即拦下——配置漂移成可刷
  // 钱的正期望赌局时，加载期就抛错，不等上线才发现。
  {
    const G = GAMBLE_NODES;
    if (!Number.isInteger(G.chancePct) || G.chancePct < 1 || G.chancePct > 20) throw bad(`gamble-nodes chancePct must be an integer in [1, 20] (got ${G.chancePct})`);
    if (!Number.isInteger(G.maxPerLife) || G.maxPerLife < 1 || G.maxPerLife > 10) throw bad(`gamble-nodes maxPerLife must be an integer in [1, 10] (got ${G.maxPerLife})`);
    if (G.stakePcts.length !== 3) throw bad(`gamble-nodes stakePcts must have exactly 3 tiers (got ${G.stakePcts.length})`);
    let prevPct = 0;
    for (const [i, p] of G.stakePcts.entries()) {
      if (!Number.isInteger(p) || p < 1 || p > 50 || p <= prevPct) throw bad(`gamble-nodes stakePcts[${i}] must be a strictly increasing integer in [1, 50] (got ${p})`);
      prevPct = p;
    }
    if (G.stakePcts[G.stakePcts.length - 1] !== 50) throw bad("gamble-nodes stakePcts last tier must be exactly 50 (the half-of-current hard cap)");
    if (typeof G.winRewardMult !== "number" || !(G.winRewardMult >= 1) || !(G.winRewardMult <= 1.5)) throw bad(`gamble-nodes winRewardMult must be in [1, 1.5] (got ${G.winRewardMult})`);
    if (!Number.isInteger(G.winDcBase) || G.winDcBase < 40 || G.winDcBase > 140) throw bad(`gamble-nodes winDcBase must be an integer in [40, 140] (got ${G.winDcBase})`);
    const winProb = Math.min(1, Math.max(0, (151 - G.winDcBase) / 150));
    const evPerStake = winProb * G.winRewardMult - (1 - winProb);
    if (evPerStake > 0.01) throw bad(`gamble-nodes expected value per stake ${evPerStake.toFixed(4)} exceeds the +0.01 anti-farming line (win prob ${(winProb * 100).toFixed(1)}% × mult ${G.winRewardMult}) — lower winRewardMult or raise winDcBase`);
    if (G.nodes.length < 2) throw bad("gamble-nodes must define at least 2 node skins");
    const seenNode = new Set<string>();
    for (const n of G.nodes) {
      if (seenNode.has(n.id)) throw bad(`gamble-nodes duplicate node id ${n.id}`);
      seenNode.add(n.id);
      if (!n.title || !n.art || !n.desc) throw bad(`gamble-nodes node ${n.id} must carry title/art/desc`);
    }
  }
  // 第 54 批主线纵深表自检（story-arc.json）：锚点恰 9 条且
  // realmIdx 恰覆盖 0..8（与九境同长、计划 U-501「每境一个
  // 锚点」）；碎片叙事恰 9 枚且 index 恰 1..9（与 MAINLINE_
  // TOTAL_SHARDS 同步、U-502）；拼图恰 9 格且 shardIndex 恰
  // 1..9、有地点的格地点必须存在（U-503 只定分布）；寻访地
  // 点必须存在且不重复、给碎片节奏为正（U-506）；终局恰两
  // 条路线且 id 唯一、解锁境界在九境域内（U-508）；纠葛敌
  // 手必须存在且不重复（U-509）；三族立场恰人/神/魔三章且
  // need 严格递增、不超碎片总数（U-510）；尸体日志至少一条
  // （U-504）。
  {
    const SA = STORY_ARC;
    const badSa = (why: string) => new Error(`story-arc.json: ${why}`);
    if (SA.anchors.length !== 9) throw badSa(`anchors must be exactly 9 (got ${SA.anchors.length})`);
    const anchorIdx = SA.anchors.map((a) => a.realmIdx).sort((x, y) => x - y);
    if (anchorIdx.join(",") !== "0,1,2,3,4,5,6,7,8") throw badSa("anchors realmIdx must cover exactly 0..8");
    if (SA.shardStories.length !== MAINLINE_TOTAL_SHARDS) throw badSa(`shardStories must be exactly ${MAINLINE_TOTAL_SHARDS}`);
    const storyIdx = SA.shardStories.map((s) => s.index).sort((x, y) => x - y);
    if (storyIdx.join(",") !== Array.from({ length: MAINLINE_TOTAL_SHARDS }, (_, i) => i + 1).join(",")) throw badSa("shardStories index must cover exactly 1..totalShards");
    if (SA.puzzle.length !== MAINLINE_TOTAL_SHARDS) throw badSa(`puzzle must be exactly ${MAINLINE_TOTAL_SHARDS} slots`);
    const puzzleIdx = SA.puzzle.map((p) => p.shardIndex).sort((x, y) => x - y);
    if (puzzleIdx.join(",") !== storyIdx.join(",")) throw badSa("puzzle shardIndex must cover exactly 1..totalShards");
    for (const p of SA.puzzle) if (p.locationId && !LOCATIONS.some((l) => l.id === p.locationId)) throw badSa(`puzzle references unknown location ${p.locationId}`);
    const seekSeen = new Set<string>();
    for (const s of SA.seekSites) {
      if (!LOCATIONS.some((l) => l.id === s.locationId)) throw badSa(`seek site references unknown location ${s.locationId}`);
      if (seekSeen.has(s.locationId)) throw badSa(`duplicate seek site ${s.locationId}`);
      seekSeen.add(s.locationId);
    }
    if (!(SA.seekShardEvery > 0)) throw badSa("seekShardEvery must be positive");
    if (SA.finale.routes.length !== 2) throw badSa("finale must have exactly 2 routes");
    if (new Set(SA.finale.routes.map((r) => r.id)).size !== 2) throw badSa("finale route ids must be unique");
    if (!(SA.finale.unlockRealmIdx >= 0 && SA.finale.unlockRealmIdx <= 8)) throw badSa("finale unlockRealmIdx must be in [0, 8]");
    const foeSeen = new Set<string>();
    for (const f of SA.foes) {
      if (!ENEMIES.some((e) => e.id === f.enemyId)) throw badSa(`foe references unknown enemy ${f.enemyId}`);
      if (foeSeen.has(f.enemyId)) throw badSa(`duplicate foe ${f.enemyId}`);
      foeSeen.add(f.enemyId);
    }
    if (SA.factions.length !== 3) throw badSa("factions must be exactly 3 (human/god/demon)");
    if (SA.factions.map((f) => f.id).sort().join(",") !== "demon,god,human") throw badSa("factions must be human/god/demon");
    let prevNeed = 0;
    for (const f of [...SA.factions].sort((a, b) => a.need - b.need)) {
      if (!(f.need > prevNeed) || f.need > MAINLINE_TOTAL_SHARDS) throw badSa("faction needs must strictly increase within totalShards");
      prevNeed = f.need;
    }
    if (SA.corpseLogs.length < 1) throw badSa("corpseLogs must not be empty");
  }
  // 第 55 批主线续章表自检（story-arc2.json）：守护名册至少
  // 2 个且家人/宗门两类齐备、id 唯一、DC 在 d150 内（U-511）；
  // 纪元至少 2 个、每纪世数与碎片目标为正、两结局的出身偏
  // 向池条目必须都是 origins.json 的真实出身（U-513）；后续
  // 篇章 afterLives 严格递增（U-514）；倒叙恰 3 段且
  // shardNeed 恰 3/6/9（U-515，与计划「3/6/9 枚各一段」原
  // 文）；抉择点恰 3 个、每点恰 3 个选项且走向恰守正/逆天/
  // 逍遥各一、结局档恰覆盖三走向、名望档 min 严格递增且首
  // 档为 0（U-516）；隐藏终局年龄为 500（计划原文）、境界门
  // 在九境域内（U-518）；修复链恰 5 步、成本严格递增、境界
  // 门不降（U-519）；巨树 lore 恰 3 段、need 严格递增不超
  // 碎片总数、终局奖励为正（U-520）；死亡对话 deathNo 严
  // 格递增且为正（U-524）。
  {
    const S2 = STORY_ARC2;
    const badS2 = (why: string) => new Error(`story-arc2.json: ${why}`);
    if (S2.guard.targets.length < 2) throw badS2("guard targets must be at least 2");
    if (new Set(S2.guard.targets.map((t) => t.id)).size !== S2.guard.targets.length) throw badS2("guard target ids must be unique");
    if (!S2.guard.targets.some((t) => t.kind === "family") || !S2.guard.targets.some((t) => t.kind === "sect")) throw badS2("guard targets must cover family and sect");
    if (!(S2.guard.dc >= 1 && S2.guard.dc <= 150)) throw badS2("guard dc must be within d150");
    if (S2.eras.eras.length < 2) throw badS2("eras must be at least 2");
    if (!(S2.eras.livesPerEra >= 1) || !(S2.eras.shardGoal >= 1)) throw badS2("era livesPerEra/shardGoal must be positive");
    for (const oc of [S2.eras.outcomes.rise, S2.eras.outcomes.fall]) {
      if (oc.origins.length < 1) throw badS2(`era outcome ${oc.id} origin pool must not be empty`);
      for (const o of oc.origins) if (!ORIGIN_POOL.includes(o)) throw badS2(`era outcome ${oc.id} origin ${o} is not in the origin pool (origins.json)`);
    }
    let prevLives = 0;
    for (const ch of S2.bonusChapters) {
      if (!(ch.afterLives > prevLives)) throw badS2("bonusChapters afterLives must strictly increase");
      prevLives = ch.afterLives;
    }
    if (S2.flashbacks.length !== 3 || S2.flashbacks.map((f) => f.shardNeed).join(",") !== "3,6,9") throw badS2("flashbacks must be exactly 3 at shardNeed 3/6/9");
    if (S2.choices.points.length !== 3) throw badS2("choice points must be exactly 3");
    for (const p of S2.choices.points) {
      if (p.options.length !== 3) throw badS2(`choice point ${p.id} must have exactly 3 options`);
      if (p.options.map((o) => o.stance).sort().join(",") !== "free,guard,rebel") throw badS2(`choice point ${p.id} options must cover guard/rebel/free exactly once`);
    }
    if (S2.choices.endings.map((e) => e.stance).sort().join(",") !== "free,guard,rebel") throw badS2("choice endings must cover guard/rebel/free");
    let prevFame = -1;
    for (const t of S2.choices.fameTiers) {
      if (!(t.min > prevFame)) throw badS2("fameTiers min must strictly increase");
      prevFame = t.min;
    }
    if (S2.choices.fameTiers[0]?.min !== 0) throw badS2("fameTiers must start at 0");
    if (S2.hiddenFinale.ageYears !== 500) throw badS2("hiddenFinale ageYears must be 500 (plan text)");
    if (!(S2.hiddenFinale.realmIdx >= 0 && S2.hiddenFinale.realmIdx <= 8)) throw badS2("hiddenFinale realmIdx must be in [0, 8]");
    if (S2.repair.steps.length !== 5) throw badS2("repair steps must be exactly 5");
    let prevCost = 0; let prevRealm = 0;
    for (const s of S2.repair.steps) {
      if (!(s.stones > prevCost)) throw badS2("repair step stones must strictly increase");
      if (s.realmMin < prevRealm) throw badS2("repair step realmMin must not decrease");
      prevCost = s.stones; prevRealm = s.realmMin;
    }
    if (S2.finaleGoal.lore.length !== 3) throw badS2("finaleGoal lore must be exactly 3");
    let prevNeed2 = 0;
    for (const l of S2.finaleGoal.lore) {
      if (!(l.need > prevNeed2) || l.need > MAINLINE_TOTAL_SHARDS) throw badS2("finaleGoal lore needs must strictly increase within totalShards");
      prevNeed2 = l.need;
    }
    if (!(S2.finaleGoal.rewardPoints > 0)) throw badS2("finaleGoal rewardPoints must be positive");
    let prevDeath = 0;
    for (const d of S2.deathDialogues) {
      if (!(d.deathNo > prevDeath)) throw badS2("deathDialogues deathNo must strictly increase");
      prevDeath = d.deathNo;
    }
  }
  // 第 56 批主线收官表自检（story-arc3.json）：飞升剧情至少
  // 1 段（U-523）；至宝线索 shardNeed 严格递增不超碎片总数
  // （U-527）；祖符恰 8 枚、id 唯一、散落地点存在且不重复、
  // 集齐奖励为正（U-528，计划原文「八大祖符」）；篡改揭示
  // shardNeed 严格递增不超碎片总数（U-529）；记事册残页至
  // 少 2 页（U-533）；爬升线 peakRealm 严格递增且在九境域
  // 内、末节点恰为渡劫（U-535）；必死节点至少 2 个、id 唯
  // 一、期限为正、破局三型字段齐备且 foe 型敌手存在
  // （U-536）；终局双路线恰 2 条且 id 恰 sage/myth
  // （U-537，计划原文二选一）；碎片分线恰 3 条、无缝覆盖
  // 1..碎片总数（U-538）；身份加成档 shards/bonus 严格递
  // 增、末档恰满碎片、加成封顶 10 防膨胀（U-539，计划原
  // 文）；信物至少 1 件、id 唯一、留存地点存在（U-540）；
  // 神职碎片恰 9 枚、境界门不降且在九境域内、封神奖励为
  // 正（U-541）。
  {
    const S3 = STORY_ARC3;
    const badS3 = (why: string) => new Error(`story-arc3.json: ${why}`);
    if (S3.ascension.scenes.length < 1) throw badS3("ascension scenes must not be empty");
    let prevClue = 0;
    for (const cl of S3.treasure.clues) {
      if (!(cl.shardNeed > prevClue) || cl.shardNeed > MAINLINE_TOTAL_SHARDS) throw badS3("treasure clue shardNeeds must strictly increase within totalShards");
      prevClue = cl.shardNeed;
    }
    if (S3.runes.runes.length !== 8) throw badS3("runes must be exactly 8 (plan text: 八大祖符)");
    if (new Set(S3.runes.runes.map((r) => r.id)).size !== 8) throw badS3("rune ids must be unique");
    const runeLocs = new Set<string>();
    for (const r of S3.runes.runes) {
      if (!LOCATIONS.some((l) => l.id === r.locationId)) throw badS3(`rune ${r.id} references unknown location ${r.locationId}`);
      if (runeLocs.has(r.locationId)) throw badS3(`duplicate rune location ${r.locationId}`);
      runeLocs.add(r.locationId);
    }
    if (!(S3.runes.completeRewardPoints > 0)) throw badS3("runes completeRewardPoints must be positive");
    let prevTamper = 0;
    for (const rv of S3.tamper.reveals) {
      if (!(rv.shardNeed > prevTamper) || rv.shardNeed > MAINLINE_TOTAL_SHARDS) throw badS3("tamper reveal shardNeeds must strictly increase within totalShards");
      prevTamper = rv.shardNeed;
    }
    if (S3.chronicle.pages.length < 2) throw badS3("chronicle pages must be at least 2");
    let prevPeak = -1;
    for (const n of S3.climb.nodes) {
      if (!(n.peakRealm > prevPeak) || n.peakRealm > 8) throw badS3("climb peakRealm must strictly increase within [0, 8]");
      prevPeak = n.peakRealm;
    }
    if (S3.climb.nodes[S3.climb.nodes.length - 1]?.peakRealm !== 8) throw badS3("climb line must end at the top realm (8)");
    if (S3.doom.nodes.length < 2) throw badS3("doom nodes must be at least 2");
    if (new Set(S3.doom.nodes.map((n) => n.id)).size !== S3.doom.nodes.length) throw badS3("doom node ids must be unique");
    for (const n of S3.doom.nodes) {
      if (!(n.deadlineAgeMonths > 0)) throw badS3(`doom node ${n.id} deadlineAgeMonths must be positive`);
      if (n.breakKind === "realm") { if (n.breakRealm === undefined || n.breakRealm < 0 || n.breakRealm > 8) throw badS3(`doom node ${n.id} breakRealm must be in [0, 8]`); }
      else if (n.breakKind === "foe") { if (!n.foeId || !ENEMIES.some((e) => e.id === n.foeId)) throw badS3(`doom node ${n.id} references unknown foe ${n.foeId}`); }
      else if (n.breakKind === "stones") { if (!(n.stones !== undefined && n.stones > 0)) throw badS3(`doom node ${n.id} stones must be positive`); }
      else throw badS3(`doom node ${n.id} has unknown breakKind ${n.breakKind}`);
    }
    if (S3.grandRoutes.routes.length !== 2) throw badS3("grandRoutes must have exactly 2 routes");
    if (S3.grandRoutes.routes.map((r) => r.id).sort().join(",") !== "myth,sage") throw badS3("grandRoutes ids must be sage/myth");
    if (S3.shardLines.lines.length !== 3) throw badS3("shardLines must be exactly 3 lines");
    {
      let expectFrom = 1;
      for (const ln of S3.shardLines.lines) {
        if (ln.shardFrom !== expectFrom || ln.shardTo < ln.shardFrom) throw badS3("shardLines must cover shards contiguously from 1");
        expectFrom = ln.shardTo + 1;
      }
      if (expectFrom !== MAINLINE_TOTAL_SHARDS + 1) throw badS3("shardLines must cover all shards");
    }
    {
      let prevSh = 0; let prevBonus = 0;
      for (const t of S3.identityBonus.tiers) {
        if (!(t.shards > prevSh) || t.shards > MAINLINE_TOTAL_SHARDS) throw badS3("identityBonus tier shards must strictly increase within totalShards");
        if (!(t.bonus > prevBonus) || t.bonus > 10) throw badS3("identityBonus tier bonus must strictly increase and cap at 10 (anti-inflation, plan text)");
        prevSh = t.shards; prevBonus = t.bonus;
      }
      if (S3.identityBonus.tiers[S3.identityBonus.tiers.length - 1]?.shards !== MAINLINE_TOTAL_SHARDS) throw badS3("identityBonus last tier must be at full shards");
    }
    if (S3.keepsakes.items.length < 1) throw badS3("keepsakes must not be empty");
    if (new Set(S3.keepsakes.items.map((k) => k.id)).size !== S3.keepsakes.items.length) throw badS3("keepsake ids must be unique");
    for (const k of S3.keepsakes.items) if (!LOCATIONS.some((l) => l.id === k.locationId)) throw badS3(`keepsake ${k.id} references unknown location ${k.locationId}`);
    if (S3.godhood.fragments.length !== 9) throw badS3("godhood fragments must be exactly 9");
    let prevRealmMin = 0;
    for (const f of S3.godhood.fragments) {
      if (f.realmMin < prevRealmMin || f.realmMin > 8) throw badS3("godhood fragment realmMin must not decrease and stay within [0, 8]");
      prevRealmMin = f.realmMin;
    }
    if (!(S3.godhood.rewardPoints > 0)) throw badS3("godhood rewardPoints must be positive");
  }
  // 第 57 批宗门去留表自检（sect-turncoat.json）：再入降阶
  // 每条记录至少降 1 阶、封顶不超过位阶总数（U-164）；自创
  // 绝技至少集 2 池、单源点数代价为正、加成封顶不超过 30
  // 防膨胀（U-148，计划原文）；卧底目标至少 2 个、sectId 唯
  // 一、所授功法必须存在、功名需求为正、暴露概率在 (0, 100)
  // （U-181）；化名池非空、行事难度在 d150 域内（U-182）；
  // 重建教训档 count/bonusPct 严格递增（U-054）；迁徙档
  // count 严格递增、聚灵阵级不超过洞府聚灵阵上限 3（U-055，
  // 与 Q17 三级口径对齐）；气运兑换 id 唯一、kind 合法、价
  // 与量为正、丹药/矿石引用存在（U-060）；死亡间隙对话与
  // 赠礼 minDeaths 严格递增、赠礼 kind 合法（U-079）。
  {
    const TC = SECT_TURNCOAT;
    const badTC = (why: string) => new Error(`sect-turncoat.json: ${why}`);
    if (!(TC.exile.demotePerRecord >= 1)) throw badTC("exile demotePerRecord must be at least 1");
    if (!(TC.exile.demoteCap >= 1) || TC.exile.demoteCap > SECT_RANKS.length) throw badTC("exile demoteCap must be within the rank count");
    if (!(TC.createArt.minPools >= 2)) throw badTC("createArt minPools must be at least 2 (plan text: 两个以上门派)");
    if (!(TC.createArt.costPointsPerSource > 0)) throw badTC("createArt costPointsPerSource must be positive");
    if (!(TC.createArt.bonusCapPct > 0) || TC.createArt.bonusCapPct > 30) throw badTC("createArt bonusCapPct must cap at 30 (anti-inflation)");
    if (!(TC.createArt.totalPoints > 0) || !(TC.createArt.practiceGain > 0)) throw badTC("createArt practice numbers must be positive");
    if (TC.undercover.targets.length < 2) throw badTC("undercover targets must be at least 2");
    if (new Set(TC.undercover.targets.map((t) => t.sectId)).size !== TC.undercover.targets.length) throw badTC("undercover target sectIds must be unique");
    for (const t of TC.undercover.targets) {
      if (t.sectId === "qingyun") throw badTC("undercover target must not be the home sect");
      if (!TECHNIQUES.some((x) => x.id === t.techniqueId)) throw badTC(`undercover target ${t.sectId} references unknown technique ${t.techniqueId}`);
    }
    if (!(TC.undercover.meritNeed > 0) || !(TC.undercover.meritPerWork > 0)) throw badTC("undercover merit numbers must be positive");
    if (!(TC.undercover.exposeChancePct > 0 && TC.undercover.exposeChancePct < 100)) throw badTC("undercover exposeChancePct must be in (0, 100)");
    if (TC.alias.names.length < 1) throw badTC("alias names must not be empty");
    if (!(TC.alias.actDc > 0 && TC.alias.actDc <= 150)) throw badTC("alias actDc must be within the d150 range");
    if (!(TC.alias.exposeChancePct > 0 && TC.alias.exposeChancePct < 100)) throw badTC("alias exposeChancePct must be in (0, 100)");
    {
      let prevCount = 0; let prevBonus = 0;
      for (const t of TC.rebuild.tiers) {
        if (!(t.count > prevCount)) throw badTC("rebuild tier counts must strictly increase");
        if (!(t.bonusPct > prevBonus) || t.bonusPct > 100) throw badTC("rebuild tier bonusPct must strictly increase within 100");
        prevCount = t.count; prevBonus = t.bonusPct;
      }
      let prevMig = 0;
      for (const t of TC.migration.tiers) {
        if (!(t.count > prevMig)) throw badTC("migration tier counts must strictly increase");
        if (!(t.caveLevel >= 0 && t.caveLevel <= 3)) throw badTC("migration caveLevel must stay within the spirit-array cap of 3");
        if (!(t.stones >= 0)) throw badTC("migration stones must not be negative");
        prevMig = t.count;
      }
    }
    if (new Set(TC.fortune.items.map((i) => i.id)).size !== TC.fortune.items.length) throw badTC("fortune item ids must be unique");
    for (const it of TC.fortune.items) {
      if (!(it.cost > 0) || !(it.amount > 0)) throw badTC(`fortune item ${it.id} cost/amount must be positive`);
      if (it.kind === "pill") { if (!["heal", "cult", "brk"].includes(it.pillKind)) throw badTC(`fortune item ${it.id} has unknown pillKind ${it.pillKind}`); }
      else if (it.kind === "ore") { if (!FORGE.tiers.some((t) => t.id === it.oreId)) throw badTC(`fortune item ${it.id} references unknown ore ${it.oreId}`); }
      else if (!["stones", "cult"].includes(it.kind)) throw badTC(`fortune item ${it.id} has unknown kind ${it.kind}`);
    }
    {
      let prevD = 0;
      for (const d of TC.deathGap.dialogues) {
        if (!(d.minDeaths > prevD)) throw badTC("deathGap dialogue minDeaths must strictly increase");
        prevD = d.minDeaths;
      }
      let prevG = 0;
      for (const g of TC.deathGap.gifts) {
        if (!(g.minDeaths > prevG)) throw badTC("deathGap gift minDeaths must strictly increase");
        if (!["points", "stones"].includes(g.kind)) throw badTC(`deathGap gift kind ${g.kind} is unknown`);
        if (!(g.amount > 0)) throw badTC("deathGap gift amount must be positive");
        prevG = g.minDeaths;
      }
    }
  }
  // 第 58 批血脉传承表自检（bloodline.json）：诞育代价为正、
  // 每世子嗣上限在 [1, 5]（U-030：血脉是稀有可选项、不许泛
  // 滥成人口工厂）、道侣情谊门槛在 (0, 100]、后人在世世数
  // 至少 1（U-036 断绝判据须有意义）；继承面各项非负、灵石
  // 封顶为正且不超过新世开局量级（防血脉降生变印钞）；接力
  // 人脉门槛在 (0, 100]、功法快照上限为正（U-106）。
  {
    const BL = BLOODLINE;
    const badBL = (why: string) => new Error(`bloodline.json: ${why}`);
    if (!(BL.descendant.costStones > 0)) throw badBL("descendant costStones must be positive");
    if (!(BL.descendant.maxPerLife >= 1 && BL.descendant.maxPerLife <= 5)) throw badBL("descendant maxPerLife must stay within [1, 5]");
    if (!(BL.descendant.partnerBondMin > 0 && BL.descendant.partnerBondMin <= 100)) throw badBL("descendant partnerBondMin must be within (0, 100]");
    if (!(BL.descendant.spanLives >= 1)) throw badBL("descendant spanLives must be at least 1");
    if (BL.descendant.specialties.length < 1) throw badBL("descendant specialties must not be empty");
    if (new Set(BL.descendant.specialties).size !== BL.descendant.specialties.length) throw badBL("descendant specialties must be unique");
    if (!(BL.inherit.stonesPerManorLevel >= 0) || !(BL.inherit.stonesCap > 0) || BL.inherit.stonesCap > 300) throw badBL("inherit stones numbers must be sane (cap within 300)");
    if (!(BL.inherit.familyRepStart >= 0) || !(BL.inherit.fameStart >= 0)) throw badBL("inherit rep/fame starts must not be negative");
    if (!(BL.relay.contactBondMin > 0 && BL.relay.contactBondMin <= 100)) throw badBL("relay contactBondMin must be within (0, 100]");
    if (!(BL.relay.maxTechniques >= 1)) throw badBL("relay maxTechniques must be positive");
  }
  // 第 59 批走火入魔分级表自检（deviation.json）：重度占比
  // 须落在 (0, 100)——0 则 Q12 魂飞魄散永不触发、100 则
  // U-601 轻度分支成死代码，两头都拦；疗伤期至少 1 个月
  // （「须闭关疗伤」须有实际时长）；轻度气血/修为折损为
  // (0, 100) 的百分比（100 = 全损等于变相处死，与轻度
  // 「不死」口径冲突，拦）；定魂符价为正、持有上限在
  // [1, 9]、救回气血为 (0, 100)、救回修为折损为 (0, 100)。
  {
    const DV = DEVIATION;
    const badDV = (why: string) => new Error(`deviation.json: ${why}`);
    if (!(DV.heavyChancePct > 0 && DV.heavyChancePct < 100)) throw badDV("heavyChancePct must be within (0, 100)");
    if (!(DV.injuryMonths >= 1)) throw badDV("injuryMonths must be at least 1");
    if (!(DV.lightHpLossPct > 0 && DV.lightHpLossPct < 100)) throw badDV("lightHpLossPct must be within (0, 100)");
    if (!(DV.lightCultivationLossPct > 0 && DV.lightCultivationLossPct < 100)) throw badDV("lightCultivationLossPct must be within (0, 100)");
    if (!DV.talisman.name) throw badDV("talisman name must not be empty");
    if (!(DV.talisman.basePrice > 0)) throw badDV("talisman basePrice must be positive");
    if (!(DV.talisman.maxHeld >= 1 && DV.talisman.maxHeld <= 9)) throw badDV("talisman maxHeld must stay within [1, 9]");
    if (!(DV.talisman.rescueHpPct > 0 && DV.talisman.rescueHpPct < 100)) throw badDV("talisman rescueHpPct must be within (0, 100)");
    if (!(DV.talisman.rescueCultivationLossPct > 0 && DV.talisman.rescueCultivationLossPct < 100)) throw badDV("talisman rescueCultivationLossPct must be within (0, 100)");
  }
  // 第 61 批 U-615 战斗属性表自检（combat-attrs.json）：境界逐维
  // 权重必须为正（境界升则四维不降是属性面板的基本单调性）；速
  // 度吃机缘的比例与功法折灵力的比例为 (0, 100)；精通攻击加成为
  // 正；灵力吃修为的折算步长为正、封顶为正（封顶防老怪灵力一维
  // 独大——四维占比的平衡验算在 batch61test 里另跑样本核对）。
  {
    const CA = COMBAT_ATTRS;
    const badCA = (why: string) => new Error(`combat-attrs.json: ${why}`);
    for (const k of ["atk", "def", "spd", "ling"] as const) {
      if (!(CA.realmPerAttr[k] > 0)) throw badCA(`realmPerAttr.${k} must be positive`);
    }
    if (!(CA.spdFortunePct > 0 && CA.spdFortunePct < 100)) throw badCA("spdFortunePct must be within (0, 100)");
    if (!(CA.techniqueLingPct > 0 && CA.techniqueLingPct < 100)) throw badCA("techniqueLingPct must be within (0, 100)");
    if (!(CA.masteredAtkBonus > 0)) throw badCA("masteredAtkBonus must be positive");
    if (!(CA.lingCultPer > 0)) throw badCA("lingCultPer must be positive");
    if (!(CA.lingCultCap > 0)) throw badCA("lingCultCap must be positive");
  }
  // U-422：遗藏随机埋点表自检——察觉基础概率为 [30, 90] 的整
  // 数（到对地点探索要有实在的察觉机会、又不许变成必察觉）；
  // 线索档加成为 [0, 40] 的整数；挖掘基准难度为 [40, 160] 的
  // 整数、境界斜率为 [0, 20] 的整数（与既有检定基准同量级）；
  // 线索素材必须恰好覆盖全部地点、地点不重复、三段文案齐备，
  // 且任何一段都不得包含该地点的名字（防泄底红线：玩家界面只
  // 给方位/类别/地标，配置里混进地点名等于直接报点，加载期拦
  // 下）。埋点随机范围 = 全部地点（LOCATIONS），本表不另设名单。
  {
    const CS = CACHE_SITES;
    if (!Number.isInteger(CS.noticeChancePct) || CS.noticeChancePct < 30 || CS.noticeChancePct > 90) throw bad(`cache-sites noticeChancePct must be an integer in [30, 90] (got ${CS.noticeChancePct})`);
    if (!Number.isInteger(CS.noticeBonusPerClueTier) || CS.noticeBonusPerClueTier < 0 || CS.noticeBonusPerClueTier > 40) throw bad(`cache-sites noticeBonusPerClueTier must be an integer in [0, 40] (got ${CS.noticeBonusPerClueTier})`);
    if (!Number.isInteger(CS.digBaseDc) || CS.digBaseDc < 40 || CS.digBaseDc > 160) throw bad(`cache-sites digBaseDc must be an integer in [40, 160] (got ${CS.digBaseDc})`);
    if (!Number.isInteger(CS.digDcPerRealm) || CS.digDcPerRealm < 0 || CS.digDcPerRealm > 20) throw bad(`cache-sites digDcPerRealm must be an integer in [0, 20] (got ${CS.digDcPerRealm})`);
    if (CS.clues.length !== LOCATIONS.length) throw bad(`cache-sites clues must cover exactly the ${LOCATIONS.length} locations (got ${CS.clues.length})`);
    const seenClue = new Set<string>();
    for (const cl of CS.clues) {
      const loc = LOCATIONS.find((l) => l.id === cl.locationId);
      if (!loc) throw bad(`cache-sites references unknown location ${cl.locationId}`);
      if (seenClue.has(cl.locationId)) throw bad(`cache-sites duplicate clue for location ${cl.locationId}`);
      seenClue.add(cl.locationId);
      if (!cl.region || !cl.terrain || !cl.feature) throw bad(`cache-sites clue ${cl.locationId} must carry region/terrain/feature`);
      for (const [field, text] of [["region", cl.region], ["terrain", cl.terrain], ["feature", cl.feature]] as const) {
        if (text.includes(loc.name)) throw bad(`cache-sites clue ${cl.locationId} ${field} must not contain the location name "${loc.name}" (clues never name the burial site)`);
      }
    }
  }
  // U-424：道蕴珠表自检——封印上限比例必须落在 (0, 0.5]（计
  // 划原文定为本世修为的一成；上限过半会让「封印保全」压过正
  // 常轮回留存、破坏 Q3 的折损结构，加载期拦下）；封印/寻回
  // 双侧成本（行动点/月数）必须为非负整数且克制（行动点不超
  // 年度上限、月数不超过一年——本项定稿双 0，此处只锁值域防
  // 配置漂移成重税）；珠名与说明文案齐备。
  {
    const D = DAOYUN_BEAD;
    if (typeof D.capPct !== "number" || !(D.capPct > 0) || !(D.capPct <= 0.5)) throw bad(`daoyun-bead capPct must be in (0, 0.5] (got ${D.capPct})`);
    for (const [k, v] of [["sealActionPoints", D.sealActionPoints], ["retrieveActionPoints", D.retrieveActionPoints]] as const) {
      if (!Number.isInteger(v) || v < 0 || v > ACTION_POINTS.annualCap) throw bad(`daoyun-bead ${k} must be an integer in [0, ${ACTION_POINTS.annualCap}] (got ${v})`);
    }
    for (const [k, v] of [["sealMonths", D.sealMonths], ["retrieveMonths", D.retrieveMonths]] as const) {
      if (!Number.isInteger(v) || v < 0 || v > TIME_COSTS.monthsPerYear) throw bad(`daoyun-bead ${k} must be an integer in [0, ${TIME_COSTS.monthsPerYear}] (got ${v})`);
    }
    if (!D.beadName || !D.sealDesc) throw bad("daoyun-bead must carry beadName/sealDesc");
  }
  // U-608：细时钟耗时表自检——1 年必须恰为 12 个月（Q37 定夺的
  // 换算基数，年龄推导与旧存档迁移都按它算，不许配置漂移）；八
  // 个动作耗时必须为 [1, 12] 的整数（至少 1 个月——行动不能不耗
  // 时；至多 12 个月——单个动作不超过一年，与草稿锚点修炼 12 月
  // 对齐）；旅行表必须恰好覆盖全部现有地点（不多不少：漏一个地
  // 点旅行就没耗时、多一个就是引用了不存在的地点），每行耗时
  // 为 [1, 6] 的整数（Q37 草稿的旅行 1–6 月区间）。
  if (TIME_COSTS.monthsPerYear !== 12) throw bad(`time-costs monthsPerYear must be exactly 12 (got ${TIME_COSTS.monthsPerYear})`);
  for (const [k, v] of Object.entries(TIME_COSTS.costs)) {
    if (!Number.isInteger(v) || v < 1 || v > TIME_COSTS.monthsPerYear) throw bad(`time-costs cost ${k} must be an integer in [1, ${TIME_COSTS.monthsPerYear}] (got ${v})`);
  }
  const travelIds = Object.keys(TIME_COSTS.travelMonths);
  if (travelIds.length !== LOCATIONS.length) throw bad(`time-costs travelMonths must cover exactly the ${LOCATIONS.length} locations (got ${travelIds.length})`);
  for (const id of travelIds) {
    if (!locIds.has(id)) throw bad(`time-costs travelMonths references unknown location ${id}`);
    const v = TIME_COSTS.travelMonths[id];
    if (v === undefined || !Number.isInteger(v) || v < 1 || v > 6) throw bad(`time-costs travelMonths ${id} must be an integer in [1, 6] (got ${v})`);
  }
  for (const l of LOCATIONS) {
    if (!(l.id in TIME_COSTS.travelMonths)) throw bad(`time-costs travelMonths missing location ${l.id}`);
  }
  // U-409：年度行动点表自检——年度上限为正整数；九类耗点键集恰
  // 好（schema 已锁键集，这里核取值）：每类为 [0, annualCap] 的
  // 整数（单项耗点不得超过整池，否则该动作永远做不了）；休整
  // 必须恒为 0——这是「点数耗尽不死锁」的结构保证（休整逐月推
  // 进、跨年回满），配置改坏即拒绝加载。
  if (!Number.isInteger(ACTION_POINTS.annualCap) || ACTION_POINTS.annualCap <= 0) throw bad(`action-points annualCap must be a positive integer (got ${ACTION_POINTS.annualCap})`);
  for (const k of ACTION_POINT_KEYS) {
    const v = ACTION_POINTS.costs[k];
    if (!Number.isInteger(v) || v < 0 || v > ACTION_POINTS.annualCap) throw bad(`action-points cost ${k} must be an integer in [0, ${ACTION_POINTS.annualCap}] (got ${v})`);
  }
  if (ACTION_POINTS.costs.rest !== 0) throw bad(`action-points cost rest must be exactly 0 (rest is the never-deadlock valve; got ${ACTION_POINTS.costs.rest})`);
  // U-002：轮回点配置表自检——发放档位与价格必须为正整数。
  const rp = REINCARNATION_POINTS;
  for (const [k, v] of Object.entries({ ...rp.grantByGrade, attrCostPerPoint: rp.attrCostPerPoint, attrCapPerAttr: rp.attrCapPerAttr, resetCost: rp.resetCost })) {
    if (!Number.isInteger(v) || v <= 0) throw bad(`reincarnation-points ${k} must be a positive integer`);
  }
  // U-021：强化项自检——id 唯一、价格为正整数、效果至少一项且各项为正数。
  unique("reincarnation-points.boons", rp.boons.map((b) => b.id));
  for (const b of rp.boons) {
    if (!Number.isInteger(b.cost) || b.cost <= 0) throw bad(`reincarnation-points boon ${b.id} cost must be a positive integer`);
    const vals = Object.values(b.effect);
    if (vals.length === 0 || vals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`reincarnation-points boon ${b.id} effect must have positive values`);
  }
  // U-322：碎片分档自检——至少一档、门槛为正整数且严格递增、不超过
  // 碎片总数、发放为正整数且不随档位递减（高档不得低于低档）。
  if (rp.shardTiers.length === 0) throw bad("reincarnation-points shardTiers empty");
  for (let i = 0; i < rp.shardTiers.length; i++) {
    const t = rp.shardTiers[i];
    if (!t) throw bad("reincarnation-points shardTiers hole");
    if (!Number.isInteger(t.min) || t.min < 1 || t.min > MAINLINE_TOTAL_SHARDS) throw bad(`reincarnation-points shardTier min ${t.min} out of range`);
    if (!Number.isInteger(t.points) || t.points <= 0) throw bad(`reincarnation-points shardTier points ${t.points} must be a positive integer`);
    const prev = i > 0 ? rp.shardTiers[i - 1] : undefined;
    if (prev) {
      if (t.min <= prev.min) throw bad("reincarnation-points shardTier mins must strictly increase");
      if (t.points < prev.points) throw bad("reincarnation-points shardTier points must not decrease");
    }
  }
  // U-482：副职熟练度表自检——每次熟练度为正整数；等级至少两档、
  // 等级号自 1 连续、首档门槛为 0（新角色恒有等级）、门槛为非负整
  // 数且严格递增；每门副职的破限行须恰好覆盖 2..最高档各一行、
  // 产量加成为正整数且不越平衡上限（60%，与既有副职类法宝
  // craftPct 上限 40 同量级再留一级头寸）、随等级严格递增（高
  // 档不得弱于低档）。四门键集已由 schema 的 strictObject 锁死。
  const cs = CRAFT_SKILLS;
  if (!Number.isInteger(cs.proficiencyPerUse) || cs.proficiencyPerUse <= 0) throw bad(`craft-skills proficiencyPerUse must be a positive integer (got ${cs.proficiencyPerUse})`);
  if (cs.levels.length < 2) throw bad("craft-skills levels must have at least 2 tiers");
  for (let i = 0; i < cs.levels.length; i++) {
    const l = cs.levels[i];
    if (!l) throw bad("craft-skills levels hole");
    if (l.level !== i + 1) throw bad(`craft-skills level numbers must be consecutive from 1 (row ${i} has ${l.level})`);
    if (!Number.isInteger(l.minUses) || l.minUses < 0) throw bad(`craft-skills level ${l.level} minUses must be a non-negative integer`);
    if (i === 0 && l.minUses !== 0) throw bad("craft-skills first level minUses must be 0");
    const prev = i > 0 ? cs.levels[i - 1] : undefined;
    if (prev && l.minUses <= prev.minUses) throw bad("craft-skills level minUses must strictly increase");
  }
  const maxCraftLevel = cs.levels.length;
  for (const kind of CRAFT_KINDS) {
    const def = cs.kinds[kind];
    if (def.breakthroughs.length !== maxCraftLevel - 1) throw bad(`craft-skills ${kind} breakthroughs must cover levels 2..${maxCraftLevel} exactly once`);
    const seenLevels = new Set<number>();
    let prevYield = 0;
    for (const b of [...def.breakthroughs].sort((a, b2) => a.level - b2.level)) {
      if (!Number.isInteger(b.level) || b.level < 2 || b.level > maxCraftLevel) throw bad(`craft-skills ${kind} breakthrough level ${b.level} out of range`);
      if (seenLevels.has(b.level)) throw bad(`craft-skills ${kind} duplicate breakthrough level ${b.level}`);
      seenLevels.add(b.level);
      if (!Number.isInteger(b.yieldPct) || b.yieldPct <= 0 || b.yieldPct > 60) throw bad(`craft-skills ${kind} breakthrough level ${b.level} yieldPct must be an integer in [1, 60]`);
      if (b.yieldPct <= prevYield) throw bad(`craft-skills ${kind} breakthrough yieldPct must strictly increase with level`);
      prevYield = b.yieldPct;
    }
  }
  // U-612/U-626：功法层数表自检——每层点数/三路涨幅/精通档步长
  // 均为正整数；精通档步长须与功法既有 bonusPct 档位阶梯
  // （15/20/25，步长 5）同量级，上限 10——步长过大等于跳档，破
  // 坏「上升一档」的口径。功法逐门自检：总层数须为正整数或
  // null（无限层，字段预留）；品阶由 schema 枚举把关。
  const tm = TECHNIQUE_MASTERY;
  for (const f of ["pointsPerLayer", "combatGain", "cultivateGain", "practiceGain", "masteryBonusStepPct"] as const) {
    if (!Number.isInteger(tm[f]) || tm[f] <= 0) throw bad(`technique-mastery ${f} must be a positive integer (got ${tm[f]})`);
  }
  if (tm.masteryBonusStepPct > 10) throw bad(`technique-mastery masteryBonusStepPct ${tm.masteryBonusStepPct} must be at most 10 (one bonusPct tier step is 5)`);
  for (const t of TECHNIQUES) {
    if (t.layers !== null && (!Number.isInteger(t.layers) || t.layers <= 0)) throw bad(`techniques ${t.id} layers must be a positive integer or null (infinite) (got ${t.layers})`);
  }
  // U-627：无灵根自检——灵根池须含 noroot（四维由 roots.json 给
  // 定）；起步功法 tech_fangu 须存在且为体修类（无灵根开局自带
  // 它，若被改成法修则无灵根角色开局即学不了自己的起步功法）。
  if (!ROOTS.some((r) => r.id === NO_ROOT_ID)) throw bad(`roots must include the no-root entry (${NO_ROOT_ID})`);
  const starterTech = TECHNIQUES.find((t) => t.id === NO_ROOT_STARTER_TECH_ID);
  if (!starterTech) throw bad(`techniques must include the no-root starter technique (${NO_ROOT_STARTER_TECH_ID})`);
  if (starterTech.kind !== "体修") throw bad(`techniques ${NO_ROOT_STARTER_TECH_ID} must be 体修 (no-root starter)`);
  // U-614/U-626：印记换算参数自检——下限涨幅为 (0, 100) 的整数、
  // 满档涨幅须严格大于下限且不高于 100（换算区间须为正）；满档
  // 起始占比为 (0, 100) 的整数（重学只给一小截起步占比、不得开
  // 局即精通：起始占比 round(pct×t/100) ≤ pct < 100 恒成立）；
  // 衰减除数为不小于 1 的数（1/2 口径 = 除数 2；除数越小衰减越
  // 快，除数 1 时一世未精通即全放掉——拦掉小于 1 的离谱值防印
  // 记一世清零过快失去「渐淡」语义）。
  if (!Number.isInteger(tm.imprintFloorGainPct) || tm.imprintFloorGainPct <= 0 || tm.imprintFloorGainPct >= 100) throw bad(`technique-mastery imprintFloorGainPct must be an integer in (0, 100) (got ${tm.imprintFloorGainPct})`);
  if (!Number.isInteger(tm.imprintFullGainPct) || tm.imprintFullGainPct <= tm.imprintFloorGainPct || tm.imprintFullGainPct > 100) throw bad(`technique-mastery imprintFullGainPct must be an integer in (imprintFloorGainPct, 100] (got ${tm.imprintFullGainPct})`);
  if (!Number.isInteger(tm.imprintFullStartPct) || tm.imprintFullStartPct <= 0 || tm.imprintFullStartPct >= 100) throw bad(`technique-mastery imprintFullStartPct must be an integer in (0, 100) (got ${tm.imprintFullStartPct})`);
  if (typeof tm.imprintDecayDivisor !== "number" || !Number.isFinite(tm.imprintDecayDivisor) || tm.imprintDecayDivisor < 1) throw bad(`technique-mastery imprintDecayDivisor must be a finite number >= 1 (got ${tm.imprintDecayDivisor})`);
  // U-464：锻造表自检——恰 7 阶（与 U-499 的 7 阶矿石口径对齐）、
  // 阶号自 1 连续、id 唯一、artifactRealm 恒等于阶号（该阶矿石锻
  // 出该境界门槛的法宝）；难度/灵石代价/坊市价/掉落权重均为正整
  // 数且难度随阶严格递增（高阶更难锻）；每一阶在同一法宝池里至
  // 少有一件可锻法宝（产出走法宝池，池里无货的阶位不许存在）；
  // 探索掉矿概率为 (0, 100] 的整数百分点。
  const fg = FORGE;
  if (!Number.isInteger(fg.dropChancePct) || fg.dropChancePct <= 0 || fg.dropChancePct > 100) throw bad(`forge dropChancePct must be an integer in (0, 100] (got ${fg.dropChancePct})`);
  if (fg.tiers.length !== 7) throw bad(`forge tiers must be exactly 7 (got ${fg.tiers.length})`);
  const seenOreIds = new Set<string>();
  for (let i = 0; i < fg.tiers.length; i++) {
    const t = fg.tiers[i];
    if (!t) throw bad("forge tiers hole");
    if (t.tier !== i + 1) throw bad(`forge tier numbers must be consecutive from 1 (row ${i} has ${t.tier})`);
    if (seenOreIds.has(t.id)) throw bad(`forge duplicate ore id ${t.id}`);
    seenOreIds.add(t.id);
    if (t.artifactRealm !== t.tier) throw bad(`forge tier ${t.tier} artifactRealm must equal its tier (got ${t.artifactRealm})`);
    for (const f of ["dc", "stoneCost", "buyPrice", "dropWeight"] as const) {
      if (!Number.isInteger(t[f]) || t[f] <= 0) throw bad(`forge tier ${t.tier} ${f} must be a positive integer (got ${t[f]})`);
    }
    const prev = i > 0 ? fg.tiers[i - 1] : undefined;
    if (prev && t.dc <= prev.dc) throw bad("forge tier dc must strictly increase with tier");
    if (forgeCandidatesFor(t).length === 0) throw bad(`forge tier ${t.tier} has no artifacts in the shared pool at realm ${t.artifactRealm}`);
    // U-619：炼制双门槛自检——炼器等级须落在副职等级表内、境界须
    // 落在经典九境下标内且不高于所锻法宝的门槛境界（提前一境锻造
    // 是 minRealm = artifactRealm − 1 的既定口径，锻出先封存）；
    // 两道门槛随阶位单调不减，高阶不得比低阶更好开炉。
    const maxCraftLevel = CRAFT_SKILLS.levels.reduce((m, l) => Math.max(m, l.level), 0);
    if (!Number.isInteger(t.minCraftLevel) || t.minCraftLevel < 1 || t.minCraftLevel > maxCraftLevel) throw bad(`forge tier ${t.tier} minCraftLevel must be an integer in [1, ${maxCraftLevel}] (got ${t.minCraftLevel})`);
    if (!Number.isInteger(t.minRealm) || t.minRealm < 0 || t.minRealm >= CLASSIC_REALMS.length) throw bad(`forge tier ${t.tier} minRealm must be an integer realm index in [0, ${CLASSIC_REALMS.length}) (got ${t.minRealm})`);
    if (t.minRealm > t.artifactRealm) throw bad(`forge tier ${t.tier} minRealm ${t.minRealm} must not exceed its artifactRealm ${t.artifactRealm}`);
    if (prev && t.minCraftLevel < prev.minCraftLevel) throw bad("forge tier minCraftLevel must be non-decreasing with tier");
    if (prev && t.minRealm < prev.minRealm) throw bad("forge tier minRealm must be non-decreasing with tier");
  }
  // U-620：多途径获取表自检——三条新途径都不得凭空发宝、不得绕
  // 过法宝池与门槛：掉落概率为 (0, 100] 的整数百分点、掉落池非
  // 空且每件都是法宝池现有法宝、权重为正整数、池内不重复（同件
  // 法宝在池里只占一行，概率由权重表达）；宗门赐宝的位阶必须存
  // 在、一位阶至多赐一件、所赐必须是现有法宝；委托赠宝的委托必
  // 须存在、一委托至多赠一件、所赠必须是现有法宝；三处折作
  // occupiedFallback 至少一项且各项为正数（与签到 fallback 同口
  // 径：折作是给东西，不许倒扣）。
  const as = ARTIFACT_SOURCES;
  const asArtifactIds = new Set(ARTIFACTS.map((a) => a.id));
  const checkFallback = (where: string, fb: Effect) => {
    const vals = Object.values(fb);
    if (vals.length === 0 || vals.some((v) => typeof v !== "number" || !(v > 0))) throw bad(`artifact-sources ${where} occupiedFallback must have positive values`);
  };
  if (!Number.isInteger(as.exploreDrop.chancePct) || as.exploreDrop.chancePct <= 0 || as.exploreDrop.chancePct > 100) throw bad(`artifact-sources exploreDrop chancePct must be an integer in (0, 100] (got ${as.exploreDrop.chancePct})`);
  if (as.exploreDrop.pool.length === 0) throw bad("artifact-sources exploreDrop pool must not be empty");
  const seenDropIds = new Set<string>();
  for (const e of as.exploreDrop.pool) {
    if (!asArtifactIds.has(e.artifactId)) throw bad(`artifact-sources exploreDrop references unknown artifact ${e.artifactId}`);
    if (seenDropIds.has(e.artifactId)) throw bad(`artifact-sources exploreDrop duplicate artifact ${e.artifactId}`);
    seenDropIds.add(e.artifactId);
    if (!Number.isInteger(e.weight) || e.weight <= 0) throw bad(`artifact-sources exploreDrop weight for ${e.artifactId} must be a positive integer (got ${e.weight})`);
  }
  checkFallback("exploreDrop", as.exploreDrop.occupiedFallback);
  const rankIds = new Set(SECT_RANKS.map((r) => r.id));
  const seenGrantRanks = new Set<string>();
  for (const g of as.sectGrants) {
    if (!rankIds.has(g.rankId)) throw bad(`artifact-sources sectGrants references unknown sect rank ${g.rankId}`);
    if (seenGrantRanks.has(g.rankId)) throw bad(`artifact-sources sectGrants duplicate rank ${g.rankId}`);
    seenGrantRanks.add(g.rankId);
    if (!asArtifactIds.has(g.artifactId)) throw bad(`artifact-sources sectGrants references unknown artifact ${g.artifactId}`);
    checkFallback(`sectGrants ${g.rankId}`, g.occupiedFallback);
  }
  const commissionIds = new Set(COMMISSIONS.commissions.map((cm) => cm.id));
  const seenGrantCommissions = new Set<string>();
  for (const g of as.commissionGrants) {
    if (!commissionIds.has(g.commissionId)) throw bad(`artifact-sources commissionGrants references unknown commission ${g.commissionId}`);
    if (seenGrantCommissions.has(g.commissionId)) throw bad(`artifact-sources commissionGrants duplicate commission ${g.commissionId}`);
    seenGrantCommissions.add(g.commissionId);
    if (!asArtifactIds.has(g.artifactId)) throw bad(`artifact-sources commissionGrants references unknown artifact ${g.artifactId}`);
    checkFallback(`commissionGrants ${g.commissionId}`, g.occupiedFallback);
  }
  // U-401：秘境配置表自检——两概率为 (0, 100] 的整数百分点、典籍
  // 折点为正整数；逐界核：地点必须存在且一界一地点不重复、丹药
  // 数量为正整数、典籍品阶在该品阶下必须真有功法（否则典籍槽永
  // 远只能折点、等于空槽）、前置事件必须存在且确实在该地点出没
  // （前置永不触发 = Boss 永不现身，属配置笔误）、Boss 的境界档
  // 与战力为合法整数、传承点奖励为正整数、法宝奖励档在法宝池里
  // 必须真有法宝（否则大奖永远只能折灵石）、折作至少一项且各项
  // 为正数。
  const sr = SECRET_REALMS;
  if (!Number.isInteger(sr.slotChancePct) || sr.slotChancePct <= 0 || sr.slotChancePct > 100) throw bad(`secret-realms slotChancePct must be an integer in (0, 100] (got ${sr.slotChancePct})`);
  if (!Number.isInteger(sr.bossChancePct) || sr.bossChancePct <= 0 || sr.bossChancePct > 100) throw bad(`secret-realms bossChancePct must be an integer in (0, 100] (got ${sr.bossChancePct})`);
  if (!Number.isInteger(sr.techFallbackLegacyPoints) || sr.techFallbackLegacyPoints <= 0) throw bad(`secret-realms techFallbackLegacyPoints must be a positive integer (got ${sr.techFallbackLegacyPoints})`);
  if (sr.realms.length === 0) throw bad("secret-realms must define at least one realm");
  unique("secret-realms.locations", sr.realms.map((r) => r.locationId));
  unique("secret-realms.bosses", sr.realms.map((r) => r.boss.id));
  for (const r of sr.realms) {
    if (!locIds.has(r.locationId)) throw bad(`secret-realms references unknown location ${r.locationId}`);
    if (!Number.isInteger(r.pillCount) || r.pillCount <= 0) throw bad(`secret-realms ${r.locationId} pillCount must be a positive integer`);
    if (!TECHNIQUES.some((t) => t.grade === r.techGrade)) throw bad(`secret-realms ${r.locationId} techGrade ${r.techGrade} has no techniques in the pool`);
    const prelude = EVENTS.find((e) => e.id === r.preludeEventId);
    if (!prelude) throw bad(`secret-realms ${r.locationId} references unknown prelude event ${r.preludeEventId}`);
    if (!prelude.locations.includes(r.locationId)) throw bad(`secret-realms ${r.locationId} prelude event ${r.preludeEventId} does not occur at that location`);
    const b = r.boss;
    if (!Number.isInteger(b.tier) || b.tier < 0 || b.tier >= CLASSIC_REALMS.length) throw bad(`secret-realms boss ${b.id} tier out of range (got ${b.tier})`);
    if (!Number.isInteger(b.might) || b.might <= 0) throw bad(`secret-realms boss ${b.id} might must be a positive integer`);
    if (!Number.isInteger(b.legacyPoints) || b.legacyPoints <= 0) throw bad(`secret-realms boss ${b.id} legacyPoints must be a positive integer`);
    if (!ARTIFACTS.some((a) => a.minRealm === b.artifactMinRealm)) throw bad(`secret-realms boss ${b.id} artifactMinRealm ${b.artifactMinRealm} has no artifacts in the pool`);
    checkFallback(`boss ${b.id}`, b.occupiedFallback);
  }
  // U-425：遗府探秘表自检——呈现概率为 [1, 50] 的整数（固定地点
  // 的一次性际遇：太低等于没有、太高每步必撞）；难度境界斜率为
  // [0, 20] 的整数；高档胜势门槛为 [1, 60] 的整数（归一化胜势
  // 尺度上，成功者里要有实在比例够得着、又不能人人高档）；遗
  // 府恰 3 处（计划定数）、地点必须存在且不重复、文案齐备、基
  // 准难度为 [40, 160] 的整数（探索基准标尺）；传承品阶在该品
  // 阶下必须真有功法（否则高档永远只能折点、等于空档）；珍宝
  // 通道逐通道核：丹药数量为正整数、法宝档在法宝池里必须真有
  // 法宝、折作至少一项且各项为正数。
  {
    const RS = RELIC_SITES;
    if (!Number.isInteger(RS.chancePct) || RS.chancePct < 1 || RS.chancePct > 50) throw bad(`relic-sites chancePct must be an integer in [1, 50] (got ${RS.chancePct})`);
    if (!Number.isInteger(RS.dcPerRealm) || RS.dcPerRealm < 0 || RS.dcPerRealm > 20) throw bad(`relic-sites dcPerRealm must be an integer in [0, 20] (got ${RS.dcPerRealm})`);
    if (!Number.isInteger(RS.highMargin) || RS.highMargin < 1 || RS.highMargin > 60) throw bad(`relic-sites highMargin must be an integer in [1, 60] (got ${RS.highMargin})`);
    if (RS.sites.length !== 3) throw bad(`relic-sites must define exactly 3 sites (got ${RS.sites.length})`);
    unique("relic-sites.locations", RS.sites.map((s) => s.locationId));
    for (const s of RS.sites) {
      if (!locIds.has(s.locationId)) throw bad(`relic-sites references unknown location ${s.locationId}`);
      if (!s.title || !s.predecessor || !s.art || !s.desc) throw bad(`relic-sites ${s.locationId} must carry title/predecessor/art/desc`);
      if (!Number.isInteger(s.dcBase) || s.dcBase < 40 || s.dcBase > 160) throw bad(`relic-sites ${s.locationId} dcBase must be an integer in [40, 160] (got ${s.dcBase})`);
      if (!TECHNIQUES.some((t) => t.grade === s.techGrade)) throw bad(`relic-sites ${s.locationId} techGrade ${s.techGrade} has no techniques in the pool`);
      const t = s.treasure;
      if (t.kind === "pill") {
        if (!Number.isInteger(t.pillCount) || t.pillCount <= 0) throw bad(`relic-sites ${s.locationId} treasure pillCount must be a positive integer`);
      } else {
        if (!ARTIFACTS.some((a) => a.minRealm === t.artifactMinRealm)) throw bad(`relic-sites ${s.locationId} treasure artifactMinRealm ${t.artifactMinRealm} has no artifacts in the pool`);
        checkFallback(`relic ${s.locationId}`, t.occupiedFallback);
      }
    }
  }
  // U-426：前人洞府奇遇配置表自检——触发概率为 [1, 10] 的整数
  // （全图随机奇遇的低概率红线：太高会挤占普通事件层）；难度
  // 境界斜率为 [0, 20] 的整数；每世因果上限为 [1, 10] 的整数
  // （防刷闸门必须存在且克制）；洞府皮 2–3 种（计划口径）、id
  // 不重复、文案齐备、基准难度为 [40, 160] 的整数（探索基准
  // 标尺）；因果池至少 3 条且恩/债/仇三类齐备（缺一类则该性
  // 质永世不现、等于空类）、缘由非空；三类因果的业力定值须
  // 为 [-10, 10] 的整数且恩 > 债 > 仇（性质次序写反在加载时
  // 即拦下）；奖励通道：丹药数量与材料数量为正整数、法宝槽
  // 占折作至少一项且各项为正数。
  {
    const CE = CAVE_ENCOUNTERS;
    if (!Number.isInteger(CE.chancePct) || CE.chancePct < 1 || CE.chancePct > 10) throw bad(`cave-encounters chancePct must be an integer in [1, 10] (got ${CE.chancePct})`);
    if (!Number.isInteger(CE.dcPerRealm) || CE.dcPerRealm < 0 || CE.dcPerRealm > 20) throw bad(`cave-encounters dcPerRealm must be an integer in [0, 20] (got ${CE.dcPerRealm})`);
    if (!Number.isInteger(CE.maxKarmaPerLife) || CE.maxKarmaPerLife < 1 || CE.maxKarmaPerLife > 10) throw bad(`cave-encounters maxKarmaPerLife must be an integer in [1, 10] (got ${CE.maxKarmaPerLife})`);
    if (CE.skins.length < 2 || CE.skins.length > 3) throw bad(`cave-encounters must define 2-3 skins (got ${CE.skins.length})`);
    unique("cave-encounters.skins", CE.skins.map((s) => s.id));
    for (const s of CE.skins) {
      if (!s.title || !s.predecessor || !s.art || !s.desc) throw bad(`cave-encounters skin ${s.id} must carry title/predecessor/art/desc`);
      if (!Number.isInteger(s.dcBase) || s.dcBase < 40 || s.dcBase > 160) throw bad(`cave-encounters skin ${s.id} dcBase must be an integer in [40, 160] (got ${s.dcBase})`);
    }
    if (CE.karmaPool.length < 3) throw bad(`cave-encounters karmaPool must define at least 3 entries (got ${CE.karmaPool.length})`);
    for (const kind of ["恩", "债", "仇"] as const) {
      if (!CE.karmaPool.some((k) => k.kind === kind)) throw bad(`cave-encounters karmaPool is missing kind ${kind}`);
      const kv = CE.karmaByKind[kind];
      if (!Number.isInteger(kv) || kv < -10 || kv > 10) throw bad(`cave-encounters karmaByKind.${kind} must be an integer in [-10, 10] (got ${kv})`);
    }
    if (!(CE.karmaByKind["恩"] > CE.karmaByKind["债"] && CE.karmaByKind["债"] > CE.karmaByKind["仇"])) throw bad("cave-encounters karmaByKind must satisfy 恩 > 债 > 仇");
    for (const k of CE.karmaPool) {
      if (!k.reason) throw bad("cave-encounters karmaPool entries must carry a reason");
    }
    if (!Number.isInteger(CE.reward.pillCount) || CE.reward.pillCount <= 0) throw bad("cave-encounters reward pillCount must be a positive integer");
    if (!Number.isInteger(CE.reward.oreCount) || CE.reward.oreCount <= 0) throw bad("cave-encounters reward oreCount must be a positive integer");
    checkFallback("cave-encounters reward", CE.reward.occupiedFallback);
  }
  // U-402：随机探索配置表自检——三类齐备（远征/探秘/试炼塔）、每
  // 类恰 8 桩；事件 id 池内唯一且不与地点事件池（EVENTS）撞车
  // （chooseOption 按 id 查表，撞车会串池）；稀有度权重与事件池
  // 同一把尺（EVENT_RARITY 按最高选项难度分档）；产出红线：成
  // 败效果不得带 shard（前世线索是主线进度、不是普通资源），
  // 选项不得带 loop（加圈抉择的查表只认 EVENTS，模式池不挂此
  // 模板）；代价结构与 U-377 同口径（非空、各项为负）；材料附
  // 赠只能引用已有材料：矿石阶位须在锻造表里、残页功法须在功
  // 法池里；配比红线：远征成功灵石总量须大于修为总量的两倍、
  // 试炼塔反之、探秘至少 6 个选项带材料附赠——配比写反或写平
  // 在加载时即拦下。
  const rx = RANDOM_EXPLORE;
  const rxModeIds = rx.modes.map((m) => m.id);
  for (const want of ["expedition", "delve", "tower"] as const) {
    if (!rxModeIds.includes(want)) throw bad(`random-explore missing mode ${want}`);
  }
  if (rx.modes.length !== 3) throw bad(`random-explore must define exactly 3 modes (got ${rx.modes.length})`);
  unique("random-explore.modes", rxModeIds);
  const deckIds = new Set(EVENTS.map((e) => e.id));
  const forgeTiers = new Set(FORGE.tiers.map((t) => t.tier));
  const rxTechIds = new Set(TECHNIQUES.map((t) => t.id));
  const allRxIds: string[] = [];
  for (const m of rx.modes) {
    if (m.events.length !== 8) throw bad(`random-explore mode ${m.id} must have exactly 8 events (got ${m.events.length})`);
    let stonesSum = 0;
    let cultSum = 0;
    let grantCount = 0;
    for (const ev of m.events) {
      allRxIds.push(ev.id);
      if (deckIds.has(ev.id)) throw bad(`random-explore event ${ev.id} collides with a deck event id`);
      const tier = eventRarityTier({ ...ev, locations: [] });
      if (ev.commonality !== EVENT_RARITY.weights[tier]) throw bad(`random-explore event ${ev.id} commonality ${ev.commonality} does not match rarity tier ${tier} weight ${EVENT_RARITY.weights[tier]}`);
      for (const opt of ev.options) {
        if (opt.ok.shard || opt.fail.shard) throw bad(`random-explore event ${ev.id} option "${opt.label}" carries shard (mode events pay out ordinary resources only)`);
        if (opt.cost !== undefined) {
          const entries = Object.entries(opt.cost).filter(([, v]) => v !== undefined);
          if (entries.length === 0) throw bad(`random-explore event ${ev.id} option "${opt.label}" has an empty cost`);
          for (const [k, v] of entries) {
            if (typeof v !== "number" || !(v < 0)) throw bad(`random-explore event ${ev.id} option "${opt.label}" cost.${k} must be negative (got ${v})`);
          }
        }
        stonesSum += Math.max(0, opt.ok.stones ?? 0);
        cultSum += Math.max(0, opt.ok.cult ?? 0);
        if (opt.grant) {
          grantCount += 1;
          if (opt.grant.oreTier !== undefined && !forgeTiers.has(opt.grant.oreTier)) throw bad(`random-explore event ${ev.id} option "${opt.label}" grants unknown ore tier ${opt.grant.oreTier}`);
          if (opt.grant.pageTechId !== undefined && !rxTechIds.has(opt.grant.pageTechId)) throw bad(`random-explore event ${ev.id} option "${opt.label}" grants unknown technique page ${opt.grant.pageTechId}`);
        }
      }
    }
    if (m.id === "expedition" && !(stonesSum > cultSum * 2)) throw bad(`random-explore expedition must lean to stones (ok stones ${stonesSum} vs cult ${cultSum})`);
    if (m.id === "tower" && !(cultSum > stonesSum * 2)) throw bad(`random-explore tower must lean to cultivation (ok cult ${cultSum} vs stones ${stonesSum})`);
    if (m.id === "delve" && grantCount < 6) throw bad(`random-explore delve must carry at least 6 material grants (got ${grantCount})`);
  }
  unique("random-explore.events", allRxIds);

  // U-410 年度大事件小池自检：恰 8 桩；出大事件概率为 0–100 的
  // 整数（百分点）；事件 id 池内唯一且不与地点事件池（EVENTS）、
  // 随机探索模式池撞车（chooseOption 按 id 查表，撞车会串池）；
  // 稀有度权重与事件池同一把尺（EVENT_RARITY 按最高选项难度分
  // 档）；产出红线：成败效果只许既有奖惩五键（灵石/修为/气血/
  // 法力/业力），不得带 shard（主线进度）与 age（结算中再推进
  // 时钟，与「年度事件不耗月份」冲突）；代价结构与 U-377 同口
  // 径（非空、只许五键、各项为负）。
  const ae = ANNUAL_EVENTS;
  if (!Number.isInteger(ae.grandChancePct) || ae.grandChancePct < 0 || ae.grandChancePct > 100) throw bad(`annual-events grandChancePct must be an integer in [0, 100] (got ${ae.grandChancePct})`);
  if (ae.events.length !== 8) throw bad(`annual-events must define exactly 8 grand events (got ${ae.events.length})`);
  const aeIds: string[] = [];
  for (const ev of ae.events) {
    aeIds.push(ev.id);
    if (deckIds.has(ev.id)) throw bad(`annual-events event ${ev.id} collides with a deck event id`);
    if (RANDOM_EXPLORE_EVENT_BY_ID.has(ev.id)) throw bad(`annual-events event ${ev.id} collides with a random-explore event id`);
    const tier = eventRarityTier({ ...ev, locations: [] });
    if (ev.commonality !== EVENT_RARITY.weights[tier]) throw bad(`annual-events event ${ev.id} commonality ${ev.commonality} does not match rarity tier ${tier} weight ${EVENT_RARITY.weights[tier]}`);
    for (const opt of ev.options) {
      for (const eff of [opt.ok, opt.fail]) {
        if (eff.shard) throw bad(`annual-events event ${ev.id} option "${opt.label}" carries shard (grand events pay out ordinary resources only)`);
        if (eff.age) throw bad(`annual-events event ${ev.id} option "${opt.label}" carries age (annual events must not advance the clock)`);
      }
      if (opt.cost !== undefined) {
        const entries = Object.entries(opt.cost).filter(([, v]) => v !== undefined);
        if (entries.length === 0) throw bad(`annual-events event ${ev.id} option "${opt.label}" has an empty cost`);
        for (const [k, v] of entries) {
          if (typeof v !== "number" || !(v < 0)) throw bad(`annual-events event ${ev.id} option "${opt.label}" cost.${k} must be negative (got ${v})`);
        }
      }
    }
  }
  unique("annual-events.events", aeIds);

  // U-412 翻格配置自检：五类格子权重均为正整数（发牌按权重抽，
  // 0/负数会让某类永不出现）；章节名恰 9 个（九境各一章）；每类
  // 诗句至少 2 句（翻开时轮换）；兜底小事件每类恰 2 桩、id 池内
  // 唯一且不与地点事件池 / 随机探索模式池 / 年度大事件池撞车
  // （chooseOption 按 id 查表，撞车会串池）；稀有度权重与事件池
  // 同一把尺（EVENT_RARITY 按最高选项难度分档）；产出红线与年
  // 度大事件同口径：成败效果不得带 shard（主线进度）与 age（结
  // 算中再推进时钟，与「翻格不另耗月份」冲突）；代价与 U-377
  // 同口径（非空、只许五键、各项为负）。
  const ge = GRID_EXPLORE;
  for (const t of GRID_CELL_TYPES) {
    const w = ge.cellWeights[t];
    if (!Number.isInteger(w) || w <= 0) throw bad(`grid-explore cellWeights.${t} must be a positive integer (got ${w})`);
    if (ge.poems[t].length < 2) throw bad(`grid-explore poems.${t} must carry at least 2 lines (got ${ge.poems[t].length})`);
  }
  if (ge.chapters.length !== 9) throw bad(`grid-explore chapters must define exactly 9 chapter names (got ${ge.chapters.length})`);
  const gfIds: string[] = [];
  for (const t of GRID_CELL_TYPES) {
    const n = ge.fallbackEvents.filter((e) => e.cellType === t).length;
    if (n !== 2) throw bad(`grid-explore fallbackEvents must define exactly 2 events for cell type ${t} (got ${n})`);
  }
  for (const ev of ge.fallbackEvents) {
    gfIds.push(ev.id);
    if (deckIds.has(ev.id)) throw bad(`grid-explore fallback event ${ev.id} collides with a deck event id`);
    if (RANDOM_EXPLORE_EVENT_BY_ID.has(ev.id)) throw bad(`grid-explore fallback event ${ev.id} collides with a random-explore event id`);
    if (ANNUAL_EVENT_BY_ID.has(ev.id)) throw bad(`grid-explore fallback event ${ev.id} collides with an annual event id`);
    const tier = eventRarityTier({ ...ev, locations: [] });
    if (ev.commonality !== EVENT_RARITY.weights[tier]) throw bad(`grid-explore fallback event ${ev.id} commonality ${ev.commonality} does not match rarity tier ${tier} weight ${EVENT_RARITY.weights[tier]}`);
    for (const opt of ev.options) {
      for (const eff of [opt.ok, opt.fail]) {
        if (eff.shard) throw bad(`grid-explore fallback event ${ev.id} option "${opt.label}" carries shard (grid events pay out ordinary resources only)`);
        if (eff.age) throw bad(`grid-explore fallback event ${ev.id} option "${opt.label}" carries age (grid flips must not advance the clock)`);
      }
      if (opt.cost !== undefined) {
        const entries = Object.entries(opt.cost).filter(([, v]) => v !== undefined);
        if (entries.length === 0) throw bad(`grid-explore fallback event ${ev.id} option "${opt.label}" has an empty cost`);
        for (const [k, v] of entries) {
          if (typeof v !== "number" || !(v < 0)) throw bad(`grid-explore fallback event ${ev.id} option "${opt.label}" cost.${k} must be negative (got ${v})`);
        }
      }
    }
  }
  unique("grid-explore.fallbackEvents", gfIds);

  // U-414：禁地 Boss 表自检——恰 8 位、目标境界 1..8（筑基..渡
  // 劫）各一不缺不重；tier 须与目标境界一致（难度走 combatDcFor
  // 的 tier 口径，错位会让 Boss 难度与目标境界脱钩）；might 为
  // 正整数且随目标境界严格递增（沿 U-401 梯度，高境 Boss 不得
  // 弱于低境）；id/name 在敌手池与秘境 Boss 里不得撞车（斗法结
  // 算按敌手名号回认胜负，撞名会串认胜负）；禁地名与出场文案
  // 非空（客户端入口与日志直接展示）。
  const bb = BREAKTHROUGH_BOSSES;
  if (bb.bosses.length !== CLASSIC_REALMS.length - 1) throw bad(`breakthrough-boss must define exactly ${CLASSIC_REALMS.length - 1} bosses (got ${bb.bosses.length})`);
  unique("breakthrough-boss.ids", bb.bosses.map((b) => b.id));
  const enemyIds = new Set(ENEMIES.map((e) => e.id));
  const enemyNames = new Set(ENEMIES.map((e) => e.name));
  const srBossIds = new Set(SECRET_REALMS.realms.map((r) => r.boss.id));
  const srBossNames = new Set(SECRET_REALMS.realms.map((r) => r.boss.name));
  let prevMight = 0;
  for (let target = 1; target < CLASSIC_REALMS.length; target++) {
    const b = bb.bosses.find((x) => x.targetRealm === target);
    if (!b) throw bad(`breakthrough-boss missing boss for targetRealm ${target}`);
    if (b.tier !== target) throw bad(`breakthrough-boss ${b.id} tier ${b.tier} must equal targetRealm ${target}`);
    if (!Number.isInteger(b.might) || b.might <= 0) throw bad(`breakthrough-boss ${b.id} might must be a positive integer (got ${b.might})`);
    if (b.might <= prevMight) throw bad(`breakthrough-boss might must strictly increase with targetRealm (${b.id} has ${b.might}, previous ${prevMight})`);
    prevMight = b.might;
    if (enemyIds.has(b.id) || srBossIds.has(b.id)) throw bad(`breakthrough-boss id ${b.id} collides with an enemy / secret-realm boss id`);
    if (enemyNames.has(b.name) || srBossNames.has(b.name)) throw bad(`breakthrough-boss name ${b.name} collides with an enemy / secret-realm boss name`);
    if (!b.placeName || !b.intro) throw bad(`breakthrough-boss ${b.id} must carry placeName and intro`);
  }

  // U-415：雷劫化身表自检——恰 8 位、目标境界 1..8 各一不缺不
  // 重；tier 须与目标境界一致（难度走 combatDcFor 的 tier 口
  // 径）；might 为正整数、随目标境界严格递增，且同档必须严格
  // 低于禁地 Boss（定稿口径：禁地夺丹是门槛、渡劫是仪式战，
  // 难度定位不同——配反了服务端起不来）；id/name 在敌手池、
  // 秘境 Boss、禁地 Boss 里都不得撞车（斗法结算按名号回认胜
  // 负，撞名会串认）；来临叙事非空（仪式卡直接展示）。
  const tb = TRIBULATIONS;
  if (tb.avatars.length !== CLASSIC_REALMS.length - 1) throw bad(`tribulation must define exactly ${CLASSIC_REALMS.length - 1} avatars (got ${tb.avatars.length})`);
  unique("tribulation.ids", tb.avatars.map((a) => a.id));
  const bbIds = new Set(bb.bosses.map((b) => b.id));
  const bbNames = new Set(bb.bosses.map((b) => b.name));
  let prevTribMight = 0;
  for (let target = 1; target < CLASSIC_REALMS.length; target++) {
    const a = tb.avatars.find((x) => x.targetRealm === target);
    if (!a) throw bad(`tribulation missing avatar for targetRealm ${target}`);
    if (a.tier !== target) throw bad(`tribulation ${a.id} tier ${a.tier} must equal targetRealm ${target}`);
    if (!Number.isInteger(a.might) || a.might <= 0) throw bad(`tribulation ${a.id} might must be a positive integer (got ${a.might})`);
    if (a.might <= prevTribMight) throw bad(`tribulation might must strictly increase with targetRealm (${a.id} has ${a.might}, previous ${prevTribMight})`);
    prevTribMight = a.might;
    const boss = bb.bosses.find((x) => x.targetRealm === target);
    if (boss && a.might >= boss.might) throw bad(`tribulation ${a.id} might ${a.might} must be lower than breakthrough boss ${boss.id} might ${boss.might} (ritual fight, not a gate)`);
    if (enemyIds.has(a.id) || srBossIds.has(a.id) || bbIds.has(a.id)) throw bad(`tribulation id ${a.id} collides with an enemy / secret-realm boss / breakthrough boss id`);
    if (enemyNames.has(a.name) || srBossNames.has(a.name) || bbNames.has(a.name)) throw bad(`tribulation name ${a.name} collides with an enemy / secret-realm boss / breakthrough boss name`);
    if (!a.intro) throw bad(`tribulation ${a.id} must carry intro`);
  }

  // U-416：共鸣 / 失衡表自检——阈值口径（共鸣阈值 > 1 且 < 失衡
  // 阈值，两态不重叠、中间留平稳带）；概率与月数取值域（概率为
  // 0–100 的整数百分点、紊乱持续月数为正整数、修炼加成 / 惩罚
  // 为正整数百分点）；共鸣奇遇恰 3 桩、暴走事件恰 2 个选项
  // （强压 / 顺导二选一）；全部事件 id 池内唯一且不与地点事件
  // 池 / 随机探索模式池 / 年度大事件池 / 翻格兜底池撞车
  // （chooseOption 按 id 查表，撞车会串池）；稀有度权重与事件
  // 池同一把尺；产出红线与年度大事件同口径：成败效果不得带
  // shard（主线进度）与 age（结算中再推进时钟）；代价与 U-377
  // 同口径（非空、只许五键、各项为负）。
  const rs = RESONANCE;
  if (!(rs.resonanceMaxRatio > 1)) throw bad(`resonance resonanceMaxRatio must be > 1 (got ${rs.resonanceMaxRatio})`);
  if (!(rs.imbalanceMinRatio > rs.resonanceMaxRatio)) throw bad(`resonance imbalanceMinRatio ${rs.imbalanceMinRatio} must exceed resonanceMaxRatio ${rs.resonanceMaxRatio} (a balanced band must remain)`);
  for (const [k, v] of [["resonanceEncounterChancePct", rs.resonanceEncounterChancePct], ["rampageChancePct", rs.rampageChancePct]] as const) {
    if (!Number.isInteger(v) || v < 0 || v > 100) throw bad(`resonance ${k} must be an integer in [0, 100] (got ${v})`);
  }
  if (!Number.isInteger(rs.disorderMonths) || rs.disorderMonths <= 0) throw bad(`resonance disorderMonths must be a positive integer (got ${rs.disorderMonths})`);
  for (const [k, v] of [["resonanceCultivateBonusPct", rs.resonanceCultivateBonusPct], ["disorderCultivatePenaltyPct", rs.disorderCultivatePenaltyPct]] as const) {
    if (!Number.isInteger(v) || v <= 0 || v >= 100) throw bad(`resonance ${k} must be an integer in (0, 100) (got ${v})`);
  }
  if (rs.encounters.length !== 3) throw bad(`resonance encounters must define exactly 3 events (got ${rs.encounters.length})`);
  if (rs.rampageEvent.options.length !== 2) throw bad(`resonance rampageEvent must define exactly 2 options (got ${rs.rampageEvent.options.length})`);
  const rsIds: string[] = [];
  for (const ev of [...rs.encounters, rs.rampageEvent]) {
    rsIds.push(ev.id);
    if (deckIds.has(ev.id)) throw bad(`resonance event ${ev.id} collides with a deck event id`);
    if (RANDOM_EXPLORE_EVENT_BY_ID.has(ev.id)) throw bad(`resonance event ${ev.id} collides with a random-explore event id`);
    if (ANNUAL_EVENT_BY_ID.has(ev.id)) throw bad(`resonance event ${ev.id} collides with an annual event id`);
    if (GRID_FALLBACK_BY_ID.has(ev.id)) throw bad(`resonance event ${ev.id} collides with a grid fallback event id`);
    const tier = eventRarityTier({ ...ev, locations: [] });
    if (ev.commonality !== EVENT_RARITY.weights[tier]) throw bad(`resonance event ${ev.id} commonality ${ev.commonality} does not match rarity tier ${tier} weight ${EVENT_RARITY.weights[tier]}`);
    for (const opt of ev.options) {
      for (const eff of [opt.ok, opt.fail]) {
        if (eff.shard) throw bad(`resonance event ${ev.id} option "${opt.label}" carries shard (resonance events pay out ordinary resources only)`);
        if (eff.age) throw bad(`resonance event ${ev.id} option "${opt.label}" carries age (resonance events must not advance the clock)`);
      }
      if (opt.cost !== undefined) {
        const entries = Object.entries(opt.cost).filter(([, v]) => v !== undefined);
        if (entries.length === 0) throw bad(`resonance event ${ev.id} option "${opt.label}" has an empty cost`);
        for (const [k, v] of entries) {
          if (typeof v !== "number" || !(v < 0)) throw bad(`resonance event ${ev.id} option "${opt.label}" cost.${k} must be negative (got ${v})`);
        }
      }
    }
  }
  unique("resonance.events", rsIds);
  // U-417 境界解锁表自检：id 唯一、minRealm 为落在经典九境范围
  // 内的整数；已实装入口（秘境槽/Boss、试炼塔、翻格、传承争
  // 夺、猎杀夺宝）必须在表里——服务端拦截按 id 查表，缺行会
  // 让门槛静默失效。
  unique("realm-unlocks", REALM_UNLOCKS.entries.map((e) => e.id));
  for (const e of REALM_UNLOCKS.entries) {
    if (!Number.isInteger(e.minRealm) || e.minRealm < 0 || e.minRealm >= CLASSIC_REALMS.length) throw bad(`realm-unlocks ${e.id} has invalid minRealm ${String(e.minRealm)}`);
  }
  for (const id of ["secret_realm_slots", "random_tower", "grid_events", "peril_heritage", "hunt_treasure"]) {
    if (!REALM_UNLOCK_BY_ID.has(id)) throw bad(`realm-unlocks is missing required entry ${id}`);
  }

  // U-419 仙命池自检：全池恰 12 条、id 唯一；通道只许六条既有
  // 修正通道，数值按通道钳在小幅加成的量级内（百分比 ≤ 15、
  // 判定情境加成 ≤ 8、行动点 ≤ 3，且恒为正整数——仙命只做小
  // 幅加成，不改阈值）；候选池按目标境界 1..8 各一档不缺不重，
  // 每档恰 4 条、档内不重复、引用的仙命必须存在，且 12 条仙命
  // 至少在一档里出现（不养池外死条目）；效果文案非空（角色页
  // 与三选一面板直接展示）。
  const imf = IMMORTAL_FATES;
  if (imf.fates.length !== 12) throw bad(`immortal-fates must define exactly 12 fates (got ${imf.fates.length})`);
  unique("immortal-fates.fates", imf.fates.map((f) => f.id));
  const fateValueCap: Record<string, number> = { cultivatePct: 15, restHealPct: 15, exploreBonus: 8, combatBonus: 8, breakthroughBonus: 8, actionPoints: 3 };
  for (const f of imf.fates) {
    const cap = fateValueCap[f.channel] ?? 0;
    if (!Number.isInteger(f.value) || f.value <= 0 || f.value > cap) throw bad(`immortal-fates ${f.id} value ${String(f.value)} out of small-bonus range for channel ${f.channel} (1..${cap})`);
    if (!f.effectText) throw bad(`immortal-fates ${f.id} must carry effectText`);
  }
  if (imf.pools.length !== CLASSIC_REALMS.length - 1) throw bad(`immortal-fates pools must define exactly ${CLASSIC_REALMS.length - 1} realm pools (got ${imf.pools.length})`);
  const pooledFateIds = new Set<string>();
  for (let target = 1; target < CLASSIC_REALMS.length; target++) {
    const pool = imf.pools.find((p) => p.targetRealm === target);
    if (!pool) throw bad(`immortal-fates missing pool for targetRealm ${target}`);
    if (pool.fateIds.length !== 4) throw bad(`immortal-fates pool for targetRealm ${target} must carry exactly 4 fates (got ${pool.fateIds.length})`);
    unique(`immortal-fates.pool.${target}`, pool.fateIds);
    for (const id of pool.fateIds) {
      if (!IMMORTAL_FATE_BY_ID.has(id)) throw bad(`immortal-fates pool for targetRealm ${target} references unknown fate ${id}`);
      pooledFateIds.add(id);
    }
  }
  for (const f of imf.fates) {
    if (!pooledFateIds.has(f.id)) throw bad(`immortal-fates fate ${f.id} appears in no realm pool`);
  }
  // U-427：非人转世形态表自检——触发概率为克制低概率量级
  // （[1, 25] 的整数，不许调成常态）；形态事件呈现概率为
  // [1, 50] 的整数、难度境界斜率为 [0, 20] 的整数（与既有检
  // 定同量级）；形态池至少 1 形、id 不重复、文案齐备；四维倾
  // 斜为 [−10, 10] 的整数，且每形必须真有倾斜（四维全 0 且寿
  // 元倍率 = 1 的「假形态」拦下）；寿元倍率只许 [1, 2]（只加
  // 不减、量级克制）；每形专属事件至少 4 个（计划硬口径）、
  // 事件 id 全池唯一且不与地点事件池（EVENTS）撞车（choose-
  // Option 按 id 前缀分发，撞车会串池）、检定属性与文案齐备、
  // 基准难度 [40, 160]、成功奖励只许既有通道的非负整数（灵
  // 石/修为/业力），不得带 shard 等主线量。
  {
    const FM = FORMS;
    if (!Number.isInteger(FM.chancePct) || FM.chancePct < 1 || FM.chancePct > 25) throw bad(`forms chancePct must be an integer in [1, 25] (got ${FM.chancePct})`);
    if (!Number.isInteger(FM.eventChancePct) || FM.eventChancePct < 1 || FM.eventChancePct > 50) throw bad(`forms eventChancePct must be an integer in [1, 50] (got ${FM.eventChancePct})`);
    if (!Number.isInteger(FM.dcPerRealm) || FM.dcPerRealm < 0 || FM.dcPerRealm > 20) throw bad(`forms dcPerRealm must be an integer in [0, 20] (got ${FM.dcPerRealm})`);
    if (FM.forms.length < 1) throw bad("forms must define at least 1 form");
    unique("forms.forms", FM.forms.map((f) => f.id));
    const deckIds = new Set(EVENTS.map((e) => e.id));
    const allEventIds: string[] = [];
    for (const f of FM.forms) {
      if (f.id === "human") throw bad("forms form id \"human\" is reserved for the default human form");
      if (!f.name || !f.desc || !f.tiltText) throw bad(`forms form ${f.id} must carry name/desc/tiltText`);
      let tilted = f.lifespanMult !== 1;
      for (const k of ["might", "sense", "fortune", "body"] as const) {
        const v = f.attrDelta[k];
        if (!Number.isInteger(v) || v < -10 || v > 10) throw bad(`forms form ${f.id} attrDelta.${k} must be an integer in [-10, 10] (got ${v})`);
        if (v !== 0) tilted = true;
      }
      if (!tilted) throw bad(`forms form ${f.id} tilts nothing (all attrDelta 0 and lifespanMult 1) — a form must change this life's channels`);
      if (typeof f.lifespanMult !== "number" || !(f.lifespanMult >= 1) || !(f.lifespanMult <= 2)) throw bad(`forms form ${f.id} lifespanMult must be in [1, 2] (got ${f.lifespanMult})`);
      if (f.events.length < 4) throw bad(`forms form ${f.id} must define at least 4 exclusive events (got ${f.events.length})`);
      for (const ev of f.events) {
        allEventIds.push(ev.id);
        if (deckIds.has(ev.id)) throw bad(`forms event ${ev.id} collides with a deck event id`);
        if (!ev.title || !ev.art || !ev.desc || !ev.actLabel || !ev.winText || !ev.failText) throw bad(`forms event ${ev.id} must carry title/art/desc/actLabel/winText/failText`);
        if (!Number.isInteger(ev.dcBase) || ev.dcBase < 40 || ev.dcBase > 160) throw bad(`forms event ${ev.id} dcBase must be an integer in [40, 160] (got ${ev.dcBase})`);
        for (const [k, v] of Object.entries(ev.reward)) {
          if (v !== undefined && (!Number.isInteger(v) || v < 0)) throw bad(`forms event ${ev.id} reward.${k} must be a non-negative integer (got ${v})`);
        }
        if (!ev.reward.cult && !ev.reward.stones && !ev.reward.karma) throw bad(`forms event ${ev.id} reward must grant at least one of cult/stones/karma`);
      }
    }
    unique("forms.events", allEventIds);
  }
  // U-434：轮回心态表自检——呈现概率为 [1, 50] 的整数、难度境
  // 界斜率为 [0, 20] 的整数（与形态事件同量级）；档位恰 3 档、
  // 首档 minLife 恒为 1 且 minLife 严格递增（档位衔接无缝、无
  // 重叠——任一世数恰落一档）；基础档（首档）专属池必须为空
  // （基础池即既有全池，往里塞事件会让低世数角色也抽到「专属」
  // 事件，与解锁口径相悖）；后两档每池至少 6 个事件（计划硬口
  // 径）、档位名号/语气/叙事齐备；事件 id 全池唯一且不与地点事
  // 件池（EVENTS）撞车（chooseOption 按 id 前缀分发，撞车会串
  // 池）、检定属性与文案齐备、基准难度 [40, 160]、成功奖励只
  // 许既有通道的非负整数（灵石/修为/业力），不得带 shard 等主
  // 线量；心态只决定子池可见性与文案语气——本表没有任何判定
  // 修正字段，schema 层即锁死。
  {
    const MS = MINDSETS;
    if (!Number.isInteger(MS.chancePct) || MS.chancePct < 1 || MS.chancePct > 50) throw bad(`mindsets chancePct must be an integer in [1, 50] (got ${MS.chancePct})`);
    if (!Number.isInteger(MS.dcPerRealm) || MS.dcPerRealm < 0 || MS.dcPerRealm > 20) throw bad(`mindsets dcPerRealm must be an integer in [0, 20] (got ${MS.dcPerRealm})`);
    if (MS.tiers.length !== 3) throw bad(`mindsets must define exactly 3 tiers (got ${MS.tiers.length})`);
    unique("mindsets.tiers", MS.tiers.map((t) => t.id));
    const deckIds = new Set(EVENTS.map((e) => e.id));
    const allEventIds: string[] = [];
    MS.tiers.forEach((t, i) => {
      if (!t.name || !t.tone || !t.desc) throw bad(`mindsets tier ${t.id} must carry name/tone/desc`);
      if (!Number.isInteger(t.minLife) || t.minLife < 1) throw bad(`mindsets tier ${t.id} minLife must be a positive integer (got ${t.minLife})`);
      if (i === 0 && t.minLife !== 1) throw bad(`mindsets first tier minLife must be 1 (got ${t.minLife})`);
      const prev = MS.tiers[i - 1];
      if (prev && t.minLife <= prev.minLife) throw bad(`mindsets tier minLife must strictly increase (${prev.id} ${prev.minLife} -> ${t.id} ${t.minLife})`);
      if (i === 0 && t.events.length !== 0) throw bad("mindsets base tier must have an empty exclusive pool (the base pool is the existing full pool)");
      if (i > 0 && t.events.length < 6) throw bad(`mindsets tier ${t.id} must define at least 6 exclusive events (got ${t.events.length})`);
      for (const ev of t.events) {
        allEventIds.push(ev.id);
        if (deckIds.has(ev.id)) throw bad(`mindsets event ${ev.id} collides with a deck event id`);
        if (!ev.title || !ev.art || !ev.desc || !ev.actLabel || !ev.winText || !ev.failText) throw bad(`mindsets event ${ev.id} must carry title/art/desc/actLabel/winText/failText`);
        if (!Number.isInteger(ev.dcBase) || ev.dcBase < 40 || ev.dcBase > 160) throw bad(`mindsets event ${ev.id} dcBase must be an integer in [40, 160] (got ${ev.dcBase})`);
        for (const [k, v] of Object.entries(ev.reward)) {
          if (v !== undefined && (!Number.isInteger(v) || v < 0)) throw bad(`mindsets event ${ev.id} reward.${k} must be a non-negative integer (got ${v})`);
        }
        if (!ev.reward.cult && !ev.reward.stones && !ev.reward.karma) throw bad(`mindsets event ${ev.id} reward must grant at least one of cult/stones/karma`);
      }
    });
    unique("mindsets.events", allEventIds);
  }
  // U-428：险地传承争夺表自检——呈现概率为 [1, 10] 的整数（低
  // 概率红线，与 U-426 洞府奇遇同量级：太高会挤占普通事件层、
  // 也配不上「每世一次」的分量）；争夺者强度标定：基准战力为
  // [1, 60] 的整数、每境增量为 [0, 12] 的整数（与禁地 Boss 的
  // 14 + 6/境同量级）；争夺区恰为 U-420 高危五区（与 peril-
  // zones.json 名单逐一对齐——多一区则非险地也争、少一区则该
  // 险地永世不争，皆属配置笔误）、地点不重复、名号/配图/叙事
  // 齐备；两件传承的「顶格」口径锁死：功法必须存在且为天阶
  // （五阶之顶）、法宝必须存在且其门槛为全法宝池最高档（帝兵
  // 不得与寻常法宝同档）；无灵根折点为正整数、法宝槽占折作至
  // 少一项且各项为正数（折作是给东西，不许倒扣）。
  {
    const HC = HERITAGE_CONTEST;
    if (!Number.isInteger(HC.chancePct) || HC.chancePct < 1 || HC.chancePct > 10) throw bad(`heritage-contest chancePct must be an integer in [1, 10] (got ${HC.chancePct})`);
    if (!Number.isInteger(HC.rivalMightBase) || HC.rivalMightBase < 1 || HC.rivalMightBase > 60) throw bad(`heritage-contest rivalMightBase must be an integer in [1, 60] (got ${HC.rivalMightBase})`);
    if (!Number.isInteger(HC.rivalMightPerRealm) || HC.rivalMightPerRealm < 0 || HC.rivalMightPerRealm > 12) throw bad(`heritage-contest rivalMightPerRealm must be an integer in [0, 12] (got ${HC.rivalMightPerRealm})`);
    const perilLocs = new Set(PERIL_ZONES.zones.map((zn) => zn.locationId));
    if (HC.zones.length !== perilLocs.size) throw bad(`heritage-contest must define exactly one zone per peril zone (got ${HC.zones.length} vs ${perilLocs.size})`);
    unique("heritage-contest.zones", HC.zones.map((zn) => zn.locationId));
    for (const zn of HC.zones) {
      if (!perilLocs.has(zn.locationId)) throw bad(`heritage-contest zone ${zn.locationId} is not a peril zone (peril-zones.json)`);
      if (!zn.rivalName || !zn.art || !zn.intro) throw bad(`heritage-contest zone ${zn.locationId} must carry rivalName/art/intro`);
    }
    const hTech = TECHNIQUES.find((t) => t.id === HC.techniqueId);
    if (!hTech) throw bad(`heritage-contest references unknown technique ${HC.techniqueId}`);
    if (hTech.grade !== "天") throw bad(`heritage-contest technique ${HC.techniqueId} must be 天 grade (top tier, got ${hTech.grade})`);
    const hArtifact = ARTIFACTS.find((a) => a.id === HC.artifactId);
    if (!hArtifact) throw bad(`heritage-contest references unknown artifact ${HC.artifactId}`);
    const maxArtifactRealm = Math.max(...ARTIFACTS.map((a) => a.minRealm));
    if (hArtifact.minRealm !== maxArtifactRealm) throw bad(`heritage-contest artifact ${HC.artifactId} minRealm ${hArtifact.minRealm} must be the pool maximum ${maxArtifactRealm} (emperor-tier gate)`);
    if (!Number.isInteger(HC.techFallbackLegacyPoints) || HC.techFallbackLegacyPoints <= 0) throw bad(`heritage-contest techFallbackLegacyPoints must be a positive integer (got ${HC.techFallbackLegacyPoints})`);
    checkFallback("heritage-contest", HC.occupiedFallback);
  }
  // U-429：奇物改命表自检——呈现概率为 [1, 10] 的整数（低概
  // 率红线，与 U-426/U-428 同量级：奇物是改命之物，太高就配
  // 不上「万年难遇」）；修炼加成锁死 [5, 15] 的整数——这是
  // 计划风险注记「防修炼速度膨胀」的落点：奇物只是修炼结算
  // 链上众多有界乘数之一（验算见 WondersDef 注释，全乘数理
  // 论上限约 ×3.34），绝不许配成翻倍利器，「一档」口径由此
  // 锁死；奇物池恰 3 件、id 不重复、每件名号/配图/体质名/
  // 现世叙事/融入文案齐备（体质标示是角色页常驻行，缺一即
  // 残）。
  {
    const W = WONDERS;
    if (!Number.isInteger(W.chancePct) || W.chancePct < 1 || W.chancePct > 10) throw bad(`wonders chancePct must be an integer in [1, 10] (got ${W.chancePct})`);
    if (!Number.isInteger(W.cultivateBonusPct) || W.cultivateBonusPct < 5 || W.cultivateBonusPct > 15) throw bad(`wonders cultivateBonusPct must be an integer in [5, 15] (one tier only, got ${W.cultivateBonusPct})`);
    if (W.items.length !== 3) throw bad(`wonders must define exactly 3 items (got ${W.items.length})`);
    unique("wonders.items", W.items.map((w) => w.id));
    for (const w of W.items) {
      if (!w.name || !w.art || !w.constitution || !w.desc || !w.fuseText) throw bad(`wonders item ${w.id} must carry name/art/constitution/desc/fuseText`);
    }
  }
  // U-442：观摩灵宝表自检——呈现概率为 [1, 10] 的整数（低概
  // 率红线，与 U-429 奇物同量级：先天灵宝万年难遇，太高配
  // 不上「现世」二字）；灵宝池恰 4 件（用户定案：诛仙剑阵
  // ——四剑合并算一件 / 太极图 / 盘古幡 / 混沌钟）、id 不重
  // 复；档位与九境同标尺（整数 [0, 8]，决定相对差距难度）；
  // 难度标定克制（基准 [40, 120]、每档差距 [0, 15]——与既
  // 有探索事件 dcBase 家族量级 70–90 同档，结算侧另有钳制
  // 兜底必败）；全满层折修为为正整数 [10, 100]（一次修炼
  // 量的量级，绝不配成刷修为通道）；每件名号/配图/现世叙
  // 事/顿悟文案齐备（呈现与结算文案直接展示，缺一即残）。
  {
    const ST = SPIRIT_TREASURES;
    if (!Number.isInteger(ST.chancePct) || ST.chancePct < 1 || ST.chancePct > 10) throw bad(`spirit-treasures chancePct must be an integer in [1, 10] (got ${ST.chancePct})`);
    if (ST.items.length !== 4) throw bad(`spirit-treasures must define exactly 4 items (got ${ST.items.length})`);
    unique("spirit-treasures.items", ST.items.map((t) => t.id));
    if (!Number.isInteger(ST.dcBase) || ST.dcBase < 40 || ST.dcBase > 120) throw bad(`spirit-treasures dcBase must be an integer in [40, 120] (got ${ST.dcBase})`);
    if (!Number.isInteger(ST.dcPerGap) || ST.dcPerGap < 0 || ST.dcPerGap > 15) throw bad(`spirit-treasures dcPerGap must be an integer in [0, 15] (got ${ST.dcPerGap})`);
    if (!Number.isInteger(ST.fallbackCultivation) || ST.fallbackCultivation < 10 || ST.fallbackCultivation > 100) throw bad(`spirit-treasures fallbackCultivation must be an integer in [10, 100] (got ${ST.fallbackCultivation})`);
    for (const t of ST.items) {
      if (!Number.isInteger(t.tier) || t.tier < 0 || t.tier > 8) throw bad(`spirit-treasures item ${t.id} tier must be an integer in [0, 8] (got ${t.tier})`);
      if (!t.name || !t.art || !t.desc || !t.insightText) throw bad(`spirit-treasures item ${t.id} must carry name/art/desc/insightText`);
    }
  }
  // U-431：跨世旁观大事件表自检——呈现概率为 [1, 10] 的整数
  //（低概率红线，与 U-426/U-428/U-429 同量级：传说是隔世才
  // 遇一回的见闻，太高就配不上「传说」二字）；传说池至少 5
  // 则（计划硬口径）、id 不重复；每则名号/配图/旁观之身/旁
  // 观叙事/回响句齐备（见闻录与降生页背景引用直接展示，缺
  // 一即残），见证抉择恰两个（旁观只做见证与抉择记录，两
  // 个站位）、标签与抉择文案齐备；收益克制红线：一则至多
  // 一个抉择带收益（一则一得），收益只许 cult/stones/karma
  // 三条既有感悟通道且钳在小额（cult ≤ 20、stones ≤ 40、
  // |karma| ≤ 2、恒非负于 cult/stones）——旁观是见证，不是
  // 刷取通道；不产出记忆碎片、不带任何判定字段（schema 已
  // strictObject 把关，此处只核数值与文案）。
  {
    const L = LEGENDS;
    if (!Number.isInteger(L.chancePct) || L.chancePct < 1 || L.chancePct > 10) throw bad(`legends chancePct must be an integer in [1, 10] (got ${L.chancePct})`);
    if (L.legends.length < 5) throw bad(`legends must define at least 5 legends (got ${L.legends.length})`);
    unique("legends.legends", L.legends.map((l) => l.id));
    for (const l of L.legends) {
      if (!l.name || !l.art || !l.witnessForm || !l.desc || !l.echoText) throw bad(`legends legend ${l.id} must carry name/art/witnessForm/desc/echoText`);
      if (l.choices.length !== 2) throw bad(`legends legend ${l.id} must carry exactly 2 witness choices (got ${l.choices.length})`);
      let rewarded = 0;
      for (const ch of l.choices) {
        if (!ch.label || !ch.resultText) throw bad(`legends legend ${l.id} choice must carry label/resultText`);
        if (ch.reward) {
          rewarded += 1;
          const r = ch.reward;
          if (r.cult !== undefined && (!Number.isInteger(r.cult) || r.cult < 0 || r.cult > 20)) throw bad(`legends legend ${l.id} reward cult must be an integer in [0, 20] (got ${r.cult})`);
          if (r.stones !== undefined && (!Number.isInteger(r.stones) || r.stones < 0 || r.stones > 40)) throw bad(`legends legend ${l.id} reward stones must be an integer in [0, 40] (got ${r.stones})`);
          if (r.karma !== undefined && (!Number.isInteger(r.karma) || r.karma < -2 || r.karma > 2)) throw bad(`legends legend ${l.id} reward karma must be an integer in [-2, 2] (got ${r.karma})`);
        }
      }
      if (rewarded > 1) throw bad(`legends legend ${l.id} must carry at most one rewarded choice (one witness, one insight)`);
    }
  }
  // U-430：猎杀夺宝表自检——呈现概率为 [1, 10] 的整数（低概
  // 率红线，与 U-426/U-428/U-429 同量级）；已学宝术遗种的再
  // 现权重为 [1, 99] 的整数（必须真降权——等于 100 等于没
  // 降、为 0 等于学后绝迹，都与「权重下降」口径不符）；遗
  // 种池至少 4 种（计划硬口径）、id 与宝骨 id 皆不重复、宝
  // 骨 id 不与锻造矿石 id 撞车（同走 c.ores 材料通道，撞车
  // 会串账）；每种名号/配图/出场叙事/宝骨名号齐备，出没倾
  // 向至少一处且只能是 U-420 高危五区（非险地不许出没），
  // 且高危五区每区至少有一种出没（漏一区则该险地永世无猎
  // 杀）；强度标定与 U-428 争夺者同量级（基准战力 [1, 60]
  // 的整数、每境增量 [0, 12] 的整数）；宝术只许三条既有修
  // 正通道（combatBonus / cultivatePct / restHealPct），数
  // 值钳在 U-419 仙命同量级红线内（判定加成 ≤ 8、百分比 ≤
  // 15，恒为正整数——宝术只做小幅被动加成，不改阈值），名
  // 号/说明/效果文案齐备（角色页与猎杀弹窗直接展示）。
  {
    const HB = HUNT_BEASTS;
    if (!Number.isInteger(HB.chancePct) || HB.chancePct < 1 || HB.chancePct > 10) throw bad(`hunt-beasts chancePct must be an integer in [1, 10] (got ${HB.chancePct})`);
    if (!Number.isInteger(HB.learnedWeightPct) || HB.learnedWeightPct < 1 || HB.learnedWeightPct > 99) throw bad(`hunt-beasts learnedWeightPct must be an integer in [1, 99] (learned species must be rarer but not extinct, got ${HB.learnedWeightPct})`);
    if (HB.species.length < 4) throw bad(`hunt-beasts must define at least 4 species (got ${HB.species.length})`);
    unique("hunt-beasts.species", HB.species.map((s) => s.id));
    unique("hunt-beasts.bones", HB.species.map((s) => s.boneId));
    const perilLocs = new Set(PERIL_ZONES.zones.map((zn) => zn.locationId));
    const covered = new Set<string>();
    const baoshuValueCap: Record<string, number> = { combatBonus: 8, cultivatePct: 15, restHealPct: 15 };
    for (const s of HB.species) {
      if (!s.name || !s.art || !s.intro || !s.boneName) throw bad(`hunt-beasts species ${s.id} must carry name/art/intro/boneName`);
      if (FORGE.tiers.some((t) => t.id === s.boneId)) throw bad(`hunt-beasts species ${s.id} boneId ${s.boneId} collides with a forge ore id (same ores channel)`);
      if (s.locationIds.length < 1) throw bad(`hunt-beasts species ${s.id} must haunt at least one location`);
      unique(`hunt-beasts.${s.id}.locations`, s.locationIds);
      for (const locId of s.locationIds) {
        if (!perilLocs.has(locId)) throw bad(`hunt-beasts species ${s.id} haunts ${locId}, which is not a peril zone (peril-zones.json)`);
        covered.add(locId);
      }
      if (!Number.isInteger(s.mightBase) || s.mightBase < 1 || s.mightBase > 60) throw bad(`hunt-beasts species ${s.id} mightBase must be an integer in [1, 60] (got ${s.mightBase})`);
      if (!Number.isInteger(s.mightPerRealm) || s.mightPerRealm < 0 || s.mightPerRealm > 12) throw bad(`hunt-beasts species ${s.id} mightPerRealm must be an integer in [0, 12] (got ${s.mightPerRealm})`);
      const cap = baoshuValueCap[s.baoshu.channel] ?? 0;
      if (!Number.isInteger(s.baoshu.value) || s.baoshu.value <= 0 || s.baoshu.value > cap) throw bad(`hunt-beasts species ${s.id} baoshu value ${String(s.baoshu.value)} out of small-bonus range for channel ${s.baoshu.channel} (1..${cap})`);
      if (!s.baoshu.name || !s.baoshu.desc || !s.baoshu.effectText) throw bad(`hunt-beasts species ${s.id} baoshu must carry name/desc/effectText`);
    }
    for (const locId of perilLocs) {
      if (!covered.has(locId)) throw bad(`hunt-beasts no species haunts peril zone ${locId} (every peril zone must offer hunts)`);
    }
  }
  // U-437：借势/虚张声势表自检——呈现概率为 [1, 10] 的整数
  //（低概率红线，与 U-421 赌博节点/U-428 传承争夺同量级）；
  // 声望换算：每点基数 sectBonusPer 为 [1, 100] 的整数（换
  // 算式的分母，必须为正整数）、封顶 sectBonusCap 为 [1,
  // 10] 的整数（情境加成的量级红线：不得盖过属性天赋 +6
  // 的量级太多）；成功声望增量与失败声望扣减皆为 [1, 10]
  // 的正整数（声望只经既有 sectContrib 字段小幅进出、不
  // 成刷取通道）；借势难度标定：基准 bluffDcBase 为 [40,
  // 140] 的整数、每境增量 bluffDcPerRealm 为 [0, 12] 的整
  // 数（与 FATE_TIER 境界斜率同量级）；皮恰 3 个（计划硬
  // 口径：山匪拦路/别派弟子挑衅/妖修压境）、id 不重复，
  // 每皮皮名/配图/出场叙事/对头名号齐备（弹窗直接展示，
  // 缺一即残），对头配档与 U-428 争夺者同量级（基准战力
  // [1, 60] 的整数、每境增量 [0, 12] 的整数）。
  {
    const B = BLUFF_ENCOUNTERS;
    if (!Number.isInteger(B.chancePct) || B.chancePct < 1 || B.chancePct > 10) throw bad(`bluff-encounters chancePct must be an integer in [1, 10] (got ${B.chancePct})`);
    if (!Number.isInteger(B.sectBonusPer) || B.sectBonusPer < 1 || B.sectBonusPer > 100) throw bad(`bluff-encounters sectBonusPer must be an integer in [1, 100] (got ${B.sectBonusPer})`);
    if (!Number.isInteger(B.sectBonusCap) || B.sectBonusCap < 1 || B.sectBonusCap > 10) throw bad(`bluff-encounters sectBonusCap must be an integer in [1, 10] (got ${B.sectBonusCap})`);
    if (!Number.isInteger(B.successSectGain) || B.successSectGain < 1 || B.successSectGain > 10) throw bad(`bluff-encounters successSectGain must be an integer in [1, 10] (got ${B.successSectGain})`);
    if (!Number.isInteger(B.failSectLoss) || B.failSectLoss < 1 || B.failSectLoss > 10) throw bad(`bluff-encounters failSectLoss must be an integer in [1, 10] (got ${B.failSectLoss})`);
    if (!Number.isInteger(B.bluffDcBase) || B.bluffDcBase < 40 || B.bluffDcBase > 140) throw bad(`bluff-encounters bluffDcBase must be an integer in [40, 140] (got ${B.bluffDcBase})`);
    if (!Number.isInteger(B.bluffDcPerRealm) || B.bluffDcPerRealm < 0 || B.bluffDcPerRealm > 12) throw bad(`bluff-encounters bluffDcPerRealm must be an integer in [0, 12] (got ${B.bluffDcPerRealm})`);
    if (B.skins.length !== 3) throw bad(`bluff-encounters must define exactly 3 skins (got ${B.skins.length})`);
    unique("bluff-encounters.skins", B.skins.map((s) => s.id));
    for (const s of B.skins) {
      if (!s.name || !s.art || !s.intro || !s.foeName) throw bad(`bluff-encounters skin ${s.id} must carry name/art/intro/foeName`);
      if (!Number.isInteger(s.mightBase) || s.mightBase < 1 || s.mightBase > 60) throw bad(`bluff-encounters skin ${s.id} mightBase must be an integer in [1, 60] (got ${s.mightBase})`);
      if (!Number.isInteger(s.mightPerRealm) || s.mightPerRealm < 0 || s.mightPerRealm > 12) throw bad(`bluff-encounters skin ${s.id} mightPerRealm must be an integer in [0, 12] (got ${s.mightPerRealm})`);
    }
  }
  // U-438：百年妖兽之乱表自检——周期恒为 100 年（用户定
  // 夺口径「百年一次」，改周期须改计划）；预警年为周期内
  // 第 97 年（大灾前 3 年，备战窗口长度由此定死）；备战
  // 至多 3 次、每次修正 −2、封顶 −6（用户定夺口径：备战
  // 有意义又不刷成白给，三数互相咬合、任一改动都会破坏
  // 「3 次恰封顶」的对账）；备战代价：捐灵石 [1, 1000]
  // 的整数、加固灵石 [1, 1000] 的整数、加练/加固月数皆
  // [0, 12] 的整数（一动作至多耗一年，与细时钟单步同量
  // 级），加练的行动点成本键必须是行动点表的真实键（结
  // 算走 spendActionPoints 同一通道，键错 = 扣错池）；
  // 固守难度标定与借势同量级（基准 [40, 140]、每境增量
  // [0, 12]）；敌手名号齐备、配档与借势对头同量级（基
  // 准战力 [1, 60]、每境增量 [0, 12]）；结算数值：声望
  // 增减皆 [1, 10] 的正整数（声望只经 sectContrib 小幅
  // 进出、不成刷取通道）、灵石增减 [1, 1000] 的正整数
  // （一次性大灾结算的量级，不是日常经济通道）、失败气
  // 血扣减 [1, 100] 的正整数（结算内钳到留 1、绝不致
  // 死，数值再大也只是钳制口径的账面数）。
  {
    const T = BEAST_TIDE;
    if (T.periodYears !== 100) throw bad(`beast-tide periodYears must be exactly 100 (got ${T.periodYears})`);
    if (T.warnYearInCycle !== 97) throw bad(`beast-tide warnYearInCycle must be exactly 97 (got ${T.warnYearInCycle})`);
    if (T.prepMax !== 3) throw bad(`beast-tide prepMax must be exactly 3 (got ${T.prepMax})`);
    if (T.prepModifierPer !== -2) throw bad(`beast-tide prepModifierPer must be exactly -2 (got ${T.prepModifierPer})`);
    if (T.prepModifierCap !== -6) throw bad(`beast-tide prepModifierCap must be exactly -6 (got ${T.prepModifierCap})`);
    if (T.prepModifierPer * T.prepMax !== T.prepModifierCap) throw bad(`beast-tide prep modifier arithmetic broken (${T.prepModifierPer} * ${T.prepMax} != ${T.prepModifierCap})`);
    if (!Number.isInteger(T.prepDonateStones) || T.prepDonateStones < 1 || T.prepDonateStones > 1000) throw bad(`beast-tide prepDonateStones must be an integer in [1, 1000] (got ${T.prepDonateStones})`);
    if (!Number.isInteger(T.prepFortifyStones) || T.prepFortifyStones < 1 || T.prepFortifyStones > 1000) throw bad(`beast-tide prepFortifyStones must be an integer in [1, 1000] (got ${T.prepFortifyStones})`);
    if (!Number.isInteger(T.prepDrillMonths) || T.prepDrillMonths < 0 || T.prepDrillMonths > 12) throw bad(`beast-tide prepDrillMonths must be an integer in [0, 12] (got ${T.prepDrillMonths})`);
    if (!Number.isInteger(T.prepFortifyMonths) || T.prepFortifyMonths < 0 || T.prepFortifyMonths > 12) throw bad(`beast-tide prepFortifyMonths must be an integer in [0, 12] (got ${T.prepFortifyMonths})`);
    if (!(ACTION_POINT_KEYS as readonly string[]).includes(T.prepDrillActionPointKey)) throw bad(`beast-tide prepDrillActionPointKey must be an action-point key (got ${T.prepDrillActionPointKey})`);
    if (!Number.isInteger(T.holdDcBase) || T.holdDcBase < 40 || T.holdDcBase > 140) throw bad(`beast-tide holdDcBase must be an integer in [40, 140] (got ${T.holdDcBase})`);
    if (!Number.isInteger(T.holdDcPerRealm) || T.holdDcPerRealm < 0 || T.holdDcPerRealm > 12) throw bad(`beast-tide holdDcPerRealm must be an integer in [0, 12] (got ${T.holdDcPerRealm})`);
    if (!T.foeName) throw bad(`beast-tide foeName must be non-empty`);
    if (!Number.isInteger(T.foeMightBase) || T.foeMightBase < 1 || T.foeMightBase > 60) throw bad(`beast-tide foeMightBase must be an integer in [1, 60] (got ${T.foeMightBase})`);
    if (!Number.isInteger(T.foeMightPerRealm) || T.foeMightPerRealm < 0 || T.foeMightPerRealm > 12) throw bad(`beast-tide foeMightPerRealm must be an integer in [0, 12] (got ${T.foeMightPerRealm})`);
    if (!Number.isInteger(T.successSectGain) || T.successSectGain < 1 || T.successSectGain > 10) throw bad(`beast-tide successSectGain must be an integer in [1, 10] (got ${T.successSectGain})`);
    if (!Number.isInteger(T.failSectLoss) || T.failSectLoss < 1 || T.failSectLoss > 10) throw bad(`beast-tide failSectLoss must be an integer in [1, 10] (got ${T.failSectLoss})`);
    if (!Number.isInteger(T.successStones) || T.successStones < 1 || T.successStones > 1000) throw bad(`beast-tide successStones must be an integer in [1, 1000] (got ${T.successStones})`);
    if (!Number.isInteger(T.failStonesLoss) || T.failStonesLoss < 1 || T.failStonesLoss > 1000) throw bad(`beast-tide failStonesLoss must be an integer in [1, 1000] (got ${T.failStonesLoss})`);
    if (!Number.isInteger(T.evacuateStonesLoss) || T.evacuateStonesLoss < 1 || T.evacuateStonesLoss > 1000) throw bad(`beast-tide evacuateStonesLoss must be an integer in [1, 1000] (got ${T.evacuateStonesLoss})`);
    if (!Number.isInteger(T.failHpLoss) || T.failHpLoss < 1 || T.failHpLoss > 100) throw bad(`beast-tide failHpLoss must be an integer in [1, 100] (got ${T.failHpLoss})`);
  }
  // U-439：时代事件表自检——定夺口径锁死：全局倍率必须恰
  // 为 1.5（单档，收益与危险同乘这一档，不许第二种倍率）、
  // 潮汐走火倍率与掉落概率倍率必须与全局倍率同值、遗迹敌
  // 手档步恰为 1 档；触发概率为 [1, 100] 的整数、两皮权重
  // 为非负整数且不同时为 0（定夺值 30% 与 1:1 写在配置本
  // 体，沙箱验证可临时调概率/固定抽皮、验完恢复——区间校
  // 验只拦非法值，不拦验证性临时值）；潮汐走火封顶落在
  // (基础走火概率, 0.5] 内（危险同乘但不失控）；两皮的难
  // 度档步为 [1, 30] 的正整数（基准标尺重标档位、严禁以
  // 倍率直乘难度的口子）；两皮恰两行、id 恰为 tide/ruins、
  // 名号/叙事/效果说明齐备。
  {
    const E = ERA_EVENTS;
    if (!Number.isInteger(E.chancePct) || E.chancePct < 1 || E.chancePct > 100) throw bad(`era-events chancePct must be an integer in [1, 100] (got ${E.chancePct})`);
    if (E.multiplier !== 1.5) throw bad(`era-events multiplier must be exactly 1.5 (got ${E.multiplier})`);
    if (!Number.isInteger(E.tideWeight) || E.tideWeight < 0 || !Number.isInteger(E.ruinsWeight) || E.ruinsWeight < 0 || E.tideWeight + E.ruinsWeight < 1) throw bad(`era-events tideWeight/ruinsWeight must be non-negative integers, not both 0 (got ${E.tideWeight}/${E.ruinsWeight})`);
    if (!Number.isInteger(E.tideBreakthroughDcStep) || E.tideBreakthroughDcStep < 1 || E.tideBreakthroughDcStep > 30) throw bad(`era-events tideBreakthroughDcStep must be an integer in [1, 30] (got ${E.tideBreakthroughDcStep})`);
    if (E.tideBackfireMult !== E.multiplier) throw bad(`era-events tideBackfireMult must equal multiplier (got ${E.tideBackfireMult})`);
    if (!(E.tideBackfireCap > 0.15 && E.tideBackfireCap <= 0.5)) throw bad(`era-events tideBackfireCap must be in (0.15, 0.5] (got ${E.tideBackfireCap})`);
    if (!Number.isInteger(E.ruinsExploreDcStep) || E.ruinsExploreDcStep < 1 || E.ruinsExploreDcStep > 30) throw bad(`era-events ruinsExploreDcStep must be an integer in [1, 30] (got ${E.ruinsExploreDcStep})`);
    if (E.ruinsEnemyTierStep !== 1) throw bad(`era-events ruinsEnemyTierStep must be exactly 1 (got ${E.ruinsEnemyTierStep})`);
    if (E.dropChanceMult !== E.multiplier) throw bad(`era-events dropChanceMult must equal multiplier (got ${E.dropChanceMult})`);
    if (E.eras.length !== 2) throw bad(`era-events must define exactly 2 eras (got ${E.eras.length})`);
    unique("era-events.eras", E.eras.map((e) => e.id));
    for (const e of E.eras) {
      if (e.id !== "tide" && e.id !== "ruins") throw bad(`era-events era id must be tide or ruins (got ${e.id})`);
      if (!e.name || !e.desc || !e.effectText) throw bad(`era-events era ${e.id} must carry name/desc/effectText`);
    }
  }
  // U-440：跨轮回量劫链表自检——四环固定顺序锁死（id 恰
  // 为 longhan/wuyao/fengshen/xiyou 依次排列：环序即数组
  // 序，错位 = 链推进错乱）、档位为 [0, 8] 的整数且严格
  // 递增（环越靠后档位越高，定夺口径）；呈现概率为 [1,
  // 100] 的整数（定夺值 6 写在配置本体，沙箱验证可临时
  // 调高、验完恢复——区间校验只拦非法值，与 U-439 时代
  // 同口径）；参与成功传承点恰为 2、周期奖励恰为 5、旁
  // 观修为比例恰为 50（皆用户定夺值，改口径先改定夺再改
  // 表，自检不许放行第二种数值）；难度标定与 U-442 同家
  // 族（基准 [40, 120]、每档差距 [0, 15]，结算侧另有钳
  // 制兜底必败）；修为量级克制（基准 [1, 100]、每境增量
  // [0, 30]——与既有事件修为同档，不配成刷修为通道）；
  // 失败气血折损为 [1, 100] 的整数（结算内钳到留 1、绝
  // 不致死，数值再大也只是钳制口径的账面数）；每环名号/
  // 配图/现世叙事/参与成功/参与失败/旁观四段文案齐备
  //（呈现与结算文案直接展示，缺一即残）。
  {
    const CC = CALAMITY_CHAIN;
    if (!Number.isInteger(CC.chancePct) || CC.chancePct < 1 || CC.chancePct > 100) throw bad(`calamity-chain chancePct must be an integer in [1, 100] (got ${CC.chancePct})`);
    if (CC.joinLegacyPoints !== 2) throw bad(`calamity-chain joinLegacyPoints must be exactly 2 (got ${CC.joinLegacyPoints})`);
    if (CC.cycleLegacyPoints !== 5) throw bad(`calamity-chain cycleLegacyPoints must be exactly 5 (got ${CC.cycleLegacyPoints})`);
    if (CC.watchCultivationPct !== 50) throw bad(`calamity-chain watchCultivationPct must be exactly 50 (got ${CC.watchCultivationPct})`);
    if (!Number.isInteger(CC.dcBase) || CC.dcBase < 40 || CC.dcBase > 120) throw bad(`calamity-chain dcBase must be an integer in [40, 120] (got ${CC.dcBase})`);
    if (!Number.isInteger(CC.dcPerGap) || CC.dcPerGap < 0 || CC.dcPerGap > 15) throw bad(`calamity-chain dcPerGap must be an integer in [0, 15] (got ${CC.dcPerGap})`);
    if (!Number.isInteger(CC.cultivationBase) || CC.cultivationBase < 1 || CC.cultivationBase > 100) throw bad(`calamity-chain cultivationBase must be an integer in [1, 100] (got ${CC.cultivationBase})`);
    if (!Number.isInteger(CC.cultivationPerRealm) || CC.cultivationPerRealm < 0 || CC.cultivationPerRealm > 30) throw bad(`calamity-chain cultivationPerRealm must be an integer in [0, 30] (got ${CC.cultivationPerRealm})`);
    if (!Number.isInteger(CC.failHpLoss) || CC.failHpLoss < 1 || CC.failHpLoss > 100) throw bad(`calamity-chain failHpLoss must be an integer in [1, 100] (got ${CC.failHpLoss})`);
    if (CC.rings.length !== 4) throw bad(`calamity-chain must define exactly 4 rings (got ${CC.rings.length})`);
    const wantIds = ["longhan", "wuyao", "fengshen", "xiyou"];
    let prevTier = -1;
    CC.rings.forEach((r, i) => {
      if (r.id !== wantIds[i]) throw bad(`calamity-chain ring ${i} id must be ${wantIds[i]} (fixed order, got ${r.id})`);
      if (!Number.isInteger(r.tier) || r.tier < 0 || r.tier > 8) throw bad(`calamity-chain ring ${r.id} tier must be an integer in [0, 8] (got ${r.tier})`);
      if (r.tier <= prevTier) throw bad(`calamity-chain ring tiers must strictly increase (ring ${r.id} tier ${r.tier} <= previous ${prevTier})`);
      prevTier = r.tier;
      if (!r.name || !r.art || !r.desc || !r.joinText || !r.failText || !r.watchText) throw bad(`calamity-chain ring ${r.id} must carry name/art/desc/joinText/failText/watchText`);
    });
  }
  // U-432：借尸转生表自检——基础呈现概率为 [1, 10] 的整数
  //（低概率红线，与 U-426/U-429/U-431 同量级：凭据是改出
  // 身的门路，太高就配不上「稀有」二字）；二档概率为 [1,
  // 99] 的整数（两档都必须真能出：一档是常态、二档是彩
  // 头）；高权重地点名单不重复、地点皆实存、逐处概率为
  // [2, 20] 的整数且严格高于基础概率（权重高必须是真的
  // 高）；中档出身池至少 4 个、不重复、逐个都是出身池
  //（origins.json）的真实出身（借尸落定的出身必须与随机
  // 出身同源同池，不得凭空造出身）；具名身份池至少 3
  // 条、id 不重复，每条名号/来历叙事齐备、固定出身同为出
  // 身池真实出身、起始灵石附带钳在小额 [1, 100]（开局附
  // 带只垫底、不改经济量级）；两档的事件标题/配图/叙事文
  // 案齐备，二档叙事须带 {name}/{origin}/{bonusStones}/
  // {desc} 四个占位（呈现时按身份替换，缺占位即残文）。
  {
    const CR = CORPSE_REBIRTH;
    if (!Number.isInteger(CR.baseChancePct) || CR.baseChancePct < 1 || CR.baseChancePct > 10) throw bad(`corpse-rebirth baseChancePct must be an integer in [1, 10] (got ${CR.baseChancePct})`);
    if (!Number.isInteger(CR.identityChancePct) || CR.identityChancePct < 1 || CR.identityChancePct > 99) throw bad(`corpse-rebirth identityChancePct must be an integer in [1, 99] (got ${CR.identityChancePct})`);
    unique("corpse-rebirth.zones", CR.zones.map((zn) => zn.locationId));
    for (const zn of CR.zones) {
      if (!LOCATIONS.some((l) => l.id === zn.locationId)) throw bad(`corpse-rebirth zone ${zn.locationId} is not a real location`);
      if (!Number.isInteger(zn.chancePct) || zn.chancePct < 2 || zn.chancePct > 20 || zn.chancePct <= CR.baseChancePct) throw bad(`corpse-rebirth zone ${zn.locationId} chancePct must be an integer in [2, 20] above baseChancePct (got ${zn.chancePct})`);
    }
    if (CR.midOrigins.length < 4) throw bad(`corpse-rebirth midOrigins must define at least 4 mid-tier origins (got ${CR.midOrigins.length})`);
    unique("corpse-rebirth.midOrigins", CR.midOrigins);
    for (const o of CR.midOrigins) {
      if (!ORIGIN_POOL.includes(o)) throw bad(`corpse-rebirth midOrigin ${o} is not in the origin pool (origins.json)`);
    }
    if (CR.identities.length < 3) throw bad(`corpse-rebirth must define at least 3 named identities (got ${CR.identities.length})`);
    unique("corpse-rebirth.identities", CR.identities.map((i) => i.id));
    for (const i of CR.identities) {
      if (!i.name || !i.desc) throw bad(`corpse-rebirth identity ${i.id} must carry name/desc`);
      if (!ORIGIN_POOL.includes(i.origin)) throw bad(`corpse-rebirth identity ${i.id} origin ${i.origin} is not in the origin pool (origins.json)`);
      if (!Number.isInteger(i.bonusStones) || i.bonusStones < 1 || i.bonusStones > 100) throw bad(`corpse-rebirth identity ${i.id} bonusStones must be an integer in [1, 100] (got ${i.bonusStones})`);
    }
    if (!CR.corpseArt || !CR.corpseTitle || !CR.corpseDesc || !CR.identityArt || !CR.identityTitle || !CR.identityDesc) throw bad(`corpse-rebirth must carry corpse/identity art/title/desc`);
    for (const ph of ["{name}", "{origin}", "{bonusStones}", "{desc}"]) {
      if (!CR.identityDesc.includes(ph)) throw bad(`corpse-rebirth identityDesc must carry placeholder ${ph}`);
    }
  }
  // U-433：寿元回溯表自检——能力键锁死 "retrocognition"
  //（U-435 门闩按此键挂靠，本项不得改名）；U-435 解锁年龄
  // 为 [1, 30] 的整数、觉醒日志文案齐备；呈现概率为
  //[1, 10] 的整数（稀有红线，与 U-432 同量级）；机会上
  // 限为 [1, 5] 的整数（可攒但克制）；寿元定额锁死 5 年 =
  // 60 个月（costYears × 12 必须等于 costMonths——双写只为
  // 客户端年口径与服务端月口径同源，漂移即拦）；无遗藏兜
  // 底灵石钳在小额 [1, 60]（私藏线索只垫底、不改经济量
  // 级）；回溯档案恰好覆盖全部 NPC（每位 NPC 恰一条——回
  // 溯只对已结识者发动，缺谁谁就回溯不了）、npcId 不重
  // 复、所擅功法皆为功法池真实功法、隐藏标记与一生片段文
  // 案齐备；呈现文案齐备且带 {max}/{years}/{months} 三占
  // 位（呈现时按配置替换，缺占位即残文）。
  {
    const RT = RETROCOGNITION;
    if (RT.abilityKey !== "retrocognition") throw bad(`retrocognition abilityKey must be "retrocognition" (reserved for U-435; got ${RT.abilityKey})`);
    if (!Number.isInteger(RT.unlockAgeYears) || RT.unlockAgeYears < 1 || RT.unlockAgeYears > 30) throw bad(`retrocognition unlockAgeYears must be an integer in [1, 30] (got ${RT.unlockAgeYears})`);
    if (!RT.awakenLog) throw bad(`retrocognition must carry awakenLog (U-435 one-time awakening narrative)`);
    if (!RT.awakenLogRebirth) throw bad(`retrocognition must carry awakenLogRebirth (U-435 later-life awakening narrative, no age claim)`);
    if (!Number.isInteger(RT.chancePct) || RT.chancePct < 1 || RT.chancePct > 10) throw bad(`retrocognition chancePct must be an integer in [1, 10] (got ${RT.chancePct})`);
    if (!Number.isInteger(RT.maxChances) || RT.maxChances < 1 || RT.maxChances > 5) throw bad(`retrocognition maxChances must be an integer in [1, 5] (got ${RT.maxChances})`);
    if (RT.costYears !== 5 || RT.costMonths !== 60 || RT.costYears * 12 !== RT.costMonths) throw bad(`retrocognition cost must be locked at 5 years = 60 months (got ${RT.costYears}y/${RT.costMonths}m)`);
    if (!Number.isInteger(RT.fallbackStones) || RT.fallbackStones < 1 || RT.fallbackStones > 60) throw bad(`retrocognition fallbackStones must be an integer in [1, 60] (got ${RT.fallbackStones})`);
    if (RT.profiles.length !== NPCS.length) throw bad(`retrocognition profiles must cover exactly all ${NPCS.length} NPCs (got ${RT.profiles.length})`);
    unique("retrocognition.profiles", RT.profiles.map((p) => p.npcId));
    for (const p of RT.profiles) {
      if (!NPCS.some((n) => n.id === p.npcId)) throw bad(`retrocognition profile ${p.npcId} is not a real NPC`);
      if (!TECHNIQUES.some((t) => t.id === p.techniqueId)) throw bad(`retrocognition profile ${p.npcId} technique ${p.techniqueId} is not a real technique`);
      if (!p.hiddenMark || !p.life) throw bad(`retrocognition profile ${p.npcId} must carry hiddenMark/life`);
    }
    if (!RT.art || !RT.title || !RT.presentDesc) throw bad(`retrocognition must carry art/title/presentDesc`);
    for (const ph of ["{max}", "{years}", "{months}"]) {
      if (!RT.presentDesc.includes(ph)) throw bad(`retrocognition presentDesc must carry placeholder ${ph}`);
    }
  }
  // U-436：开辟据点表自检——呈现概率为 [1, 50] 的整数（边荒地
  // 的稳定盼头，不做稀有事件量级、也不满地乱刷）；据点上限锁
  // 死 3 处（计划原文「据点数量上限三处」）；年度产出克制：灵
  // 石定额 [1, 60]（15/处/年，三处满额 45/年——与既有经济量级
  // 相称，不改格局）、矿石 [1, 3] 件（走 forge.json 既有材料
  // 通道，矿种自检时核引用）；境界斜率 [0, 20]；适用地点恰为
  // 沉沙古城/北境雪原/万兽山脉三处边荒地（计划口径的荒漠/边
  // 荒类，地点必须真实存在、不得重复）；逐地文案齐备、desc
  // 带 {vein}/{oasis} 两占位（呈现时按抽中的名对替换，缺占位
  // 即残文）；名对池每地至少 2 对（同地二开不重名）、灵脉名
  // 全表唯一（据点清单里一眼分得清）。
  {
    const SH = STRONGHOLDS;
    if (!Number.isInteger(SH.chancePct) || SH.chancePct < 1 || SH.chancePct > 50) throw bad(`strongholds chancePct must be an integer in [1, 50] (got ${SH.chancePct})`);
    if (SH.maxStrongholds !== 3) throw bad(`strongholds maxStrongholds must be locked at 3 (plan text; got ${SH.maxStrongholds})`);
    if (!Number.isInteger(SH.stonesPerYear) || SH.stonesPerYear < 1 || SH.stonesPerYear > 60) throw bad(`strongholds stonesPerYear must be an integer in [1, 60] (got ${SH.stonesPerYear})`);
    if (!Number.isInteger(SH.orePerYear) || SH.orePerYear < 1 || SH.orePerYear > 3) throw bad(`strongholds orePerYear must be an integer in [1, 3] (got ${SH.orePerYear})`);
    if (!Number.isInteger(SH.dcPerRealm) || SH.dcPerRealm < 0 || SH.dcPerRealm > 20) throw bad(`strongholds dcPerRealm must be an integer in [0, 20] (got ${SH.dcPerRealm})`);
    if (!SH.title) throw bad(`strongholds must carry title`);
    const expectedSites = ["border", "sunken", "wilds"];
    if (SH.sites.length !== expectedSites.length) throw bad(`strongholds must define exactly ${expectedSites.length} sites (got ${SH.sites.length})`);
    unique("strongholds.sites", SH.sites.map((s) => s.locationId));
    const veinNames: string[] = [];
    for (const s of SH.sites) {
      if (!expectedSites.includes(s.locationId)) throw bad(`strongholds site ${s.locationId} is not one of the frontier locations (${expectedSites.join("/")})`);
      if (!LOCATIONS.some((l) => l.id === s.locationId)) throw bad(`strongholds site ${s.locationId} is not a real location`);
      if (!s.art || !s.desc || !s.winText || !s.failText) throw bad(`strongholds site ${s.locationId} must carry art/desc/winText/failText`);
      if (!Number.isInteger(s.dcBase) || s.dcBase < 40 || s.dcBase > 160) throw bad(`strongholds site ${s.locationId} dcBase must be an integer in [40, 160] (got ${s.dcBase})`);
      for (const ph of ["{vein}", "{oasis}"]) {
        if (!s.desc.includes(ph)) throw bad(`strongholds site ${s.locationId} desc must carry placeholder ${ph}`);
      }
      if (s.names.length < 2) throw bad(`strongholds site ${s.locationId} must define at least 2 name pairs (got ${s.names.length})`);
      for (const n of s.names) {
        if (!n.veinName || !n.oasisName) throw bad(`strongholds site ${s.locationId} name pair must carry veinName/oasisName`);
        veinNames.push(n.veinName);
      }
    }
    unique("strongholds.veinNames", veinNames);
    if (FORGE.tiers.length === 0) throw bad(`strongholds ore yield needs forge.json tiers (the existing ore channel)`);
  }
}

// ---------- 灵石经济扩展（第 6 批：U-287/289/290/302/304/305/306/309/310/311） ----------
// 配置表 spirit-economy.json：签到保底（U-302）、散修起家链鱼饵
// （U-287）、跑商货物与行情波幅（U-289）、炼药产出变现的品质倍率
// （U-290）、安全补给点（U-304）、丹药存着换法宝的存折点数
// （U-305）、买书优先指引文案（U-309）。材料合成（U-306）比例与
// 四类支出（U-310）/配额提示（U-311）不另立数值：合成走 forge.json
// 既有矿石阶梯、支出与配额只读既有账目与 time-costs.json。
import spiritEconomyJson from "./content/spirit-economy.json" with { type: "json" };

const spiritEconomySchema = z.object({
  stipend: z.object({ stones: z.number().int().positive() }).strict(),
  bait: z.object({
    gatherLocationIds: z.array(z.string().min(1)).min(1),
    gatherMin: z.number().int().positive(), gatherMax: z.number().int().positive(),
    price: z.number().int().positive(), chainStoneGoal: z.number().int().positive(),
  }).strict(),
  trade: z.object({
    holdCap: z.number().int().positive(), waveMin: z.number().positive(), waveSpan: z.number().positive(),
    goods: z.array(z.object({
      id: z.string().min(1), name: z.string().min(1),
      buyLocationId: z.string().min(1), sellLocationId: z.string().min(1),
      buyBase: z.number().int().positive(), sellBase: z.number().int().positive(),
    }).strict()).min(1),
  }).strict(),
  cashPill: z.object({ qualityMultByAlchemyLevel: z.array(z.number().positive()).min(1) }).strict(),
  supply: z.object({
    hpPct: z.number().positive(), stones: z.number().int().nonnegative(), maxPerMonth: z.number().int().positive(),
    // U-411：补给另给一颗丹药（pill 为丹药囊键 heal/cult/brk）——
    // 与 U-304 的回血/灵石同一次歇脚发放；补给不进 U-386 衰减。
    pill: z.enum(["heal", "cult", "brk"]), pillCount: z.number().int().positive(),
    points: z.array(z.object({ locationId: z.string().min(1), name: z.string().min(1) }).strict()).min(1),
  }).strict(),
  pillVault: z.object({
    points: z.object({ heal: z.number().int().positive(), cult: z.number().int().positive(), brk: z.number().int().positive() }).strict(),
    exchangePoints: z.number().int().positive(),
  }).strict(),
  guide: z.object({
    priorityText: z.string().min(1), noTechniqueText: z.string().min(1),
    noArtifactText: z.string().min(1), steadyText: z.string().min(1),
  }).strict(),
  // U-481 副职日常签到：连续签到档位表（streak = 连续不断签的月
  // 数）；每档奖励二选一——灵石，或对应阶矿石 oreCount 件。档位
  // 之外（streak 超过表尾）按末档封顶发放。
  craftSignin: z.object({
    tiers: z.array(z.object({
      streak: z.number().int().positive(), stones: z.number().int().positive(),
      oreTier: z.number().int().positive(), oreCount: z.number().int().positive(),
    }).strict()).min(1),
  }).strict(),
}).strict();

export type SpiritEconomyDef = z.infer<typeof spiritEconomySchema>;
export type TradeGoodDef = SpiritEconomyDef["trade"]["goods"][number];
export const SPIRIT_ECONOMY: SpiritEconomyDef = load("spirit-economy.json", spiritEconomySchema, spiritEconomyJson);
{
  const bad = (why: string) => new Error(`spirit-economy.json: ${why}`);
  const SE = SPIRIT_ECONOMY;
  if (SE.bait.gatherMax < SE.bait.gatherMin) throw bad("bait.gatherMax 不得小于 gatherMin");
  for (const id of SE.bait.gatherLocationIds) if (!LOCATIONS.some((l) => l.id === id)) throw bad(`bait.gatherLocationIds 含未知地点 ${id}`);
  const goodIds = new Set<string>();
  for (const g of SE.trade.goods) {
    if (goodIds.has(g.id)) throw bad(`trade.goods id 重复：${g.id}`);
    goodIds.add(g.id);
    if (!LOCATIONS.some((l) => l.id === g.buyLocationId)) throw bad(`trade good ${g.id} buyLocationId 未知：${g.buyLocationId}`);
    if (!LOCATIONS.some((l) => l.id === g.sellLocationId)) throw bad(`trade good ${g.id} sellLocationId 未知：${g.sellLocationId}`);
    if (g.buyLocationId === g.sellLocationId) throw bad(`trade good ${g.id} 买入与卖出地点不得相同`);
  }
  if (SE.trade.waveMin + SE.trade.waveSpan <= 0) throw bad("trade 行情波幅非法");
  for (const p of SE.supply.points) if (!LOCATIONS.some((l) => l.id === p.locationId)) throw bad(`supply.points 含未知地点 ${p.locationId}`);
  if (SE.supply.hpPct > 100) throw bad("supply.hpPct 不得超过 100");
  // U-481：签到档位 streak 严格递增、oreTier 必须是 forge.json 的真实阶位。
  const signinTiers = SE.craftSignin.tiers;
  for (let i = 0; i < signinTiers.length; i++) {
    const t = signinTiers[i];
    if (!t) throw bad("craftSignin.tiers 含空档");
    if (i > 0 && t.streak <= (signinTiers[i - 1]?.streak ?? 0)) throw bad("craftSignin.tiers streak 必须严格递增");
    if (!FORGE.tiers.some((ft) => ft.tier === t.oreTier)) throw bad(`craftSignin.tiers oreTier ${t.oreTier} 不是 forge.json 的真实阶位`);
  }
}
// U-481：按连续签到月数取档（达到的最高档；超过表尾按末档封顶）。
export function craftSigninTierFor(streak: number): SpiritEconomyDef["craftSignin"]["tiers"][number] | null {
  const tiers = SPIRIT_ECONOMY.craftSignin.tiers;
  let picked: SpiritEconomyDef["craftSignin"]["tiers"][number] | null = null;
  for (const t of tiers) if (streak >= t.streak) picked = t;
  return picked;
}

// ---------- 第 11 批：灵根档位对照（U-532）/ 炼器境界解锁表（U-486） ----------
// U-532 灵根档位对照表：把现有 11 种灵根按凡骨/武骨/仙骨三档归
// 类，只做对照展示、不改任何灵根数值。加载自检：每种灵根恰好
// 出现一次（漏归类或重复归类都加载即拦）。
const rootTiersSchema = z.strictObject({
  tiers: z.array(z.strictObject({
    id: str, label: str, desc: str, rootIds: z.array(str).min(1),
  })).min(1),
});
export type RootTiersDef = z.infer<typeof rootTiersSchema>;
export const ROOT_TIERS: RootTiersDef = load("root-tiers.json", rootTiersSchema, rootTiersJson);
{
  const seen = new Map<string, string>();
  for (const t of ROOT_TIERS.tiers) {
    for (const rid of t.rootIds) {
      if (!ROOTS.some((r) => r.id === rid)) throw new Error(`root-tiers.json: 未知灵根 ${rid}`);
      if (seen.has(rid)) throw new Error(`root-tiers.json: 灵根 ${rid} 被重复归类（${seen.get(rid)} / ${t.id}）`);
      seen.set(rid, t.id);
    }
  }
  for (const r of ROOTS) if (!seen.has(r.id)) throw new Error(`root-tiers.json: 灵根 ${r.id} 未归类`);
}
export function rootTierOf(rootId: string): RootTiersDef["tiers"][number] | undefined {
  return ROOT_TIERS.tiers.find((t) => t.rootIds.includes(rootId));
}

// U-486 炼器/炼宝境界解锁表：每境解锁哪一批可炼材料阶位，由本
// 表显式列明（forge.json 的 minRealm 仍是实际门槛，本表是它的
// 对照展示与一致性锁）。加载自检：九境齐全（realmIdx 0..8）、
// 每阶矿石恰好出现一次、且其解锁境界与 forge.json 的 minRealm
// 逐字一致——两处口径漂移加载即拦。
const forgeUnlocksSchema = z.strictObject({
  entries: z.array(z.strictObject({
    realmIdx: num, tierIds: z.array(str),
  })),
});
export type ForgeUnlocksDef = z.infer<typeof forgeUnlocksSchema>;
export const FORGE_UNLOCKS: ForgeUnlocksDef = load("forge-unlocks.json", forgeUnlocksSchema, forgeUnlocksJson);
{
  const bad = (why: string) => new Error(`forge-unlocks.json: ${why}`);
  if (FORGE_UNLOCKS.entries.length !== CLASSIC_REALMS.length) throw bad(`entries 须与九境等长（${CLASSIC_REALMS.length}）`);
  const seenTier = new Set<string>();
  FORGE_UNLOCKS.entries.forEach((e, i) => {
    if (e.realmIdx !== i) throw bad(`entries[${i}].realmIdx 须为 ${i}（按境界顺序排列）`);
    for (const tid of e.tierIds) {
      const tier = FORGE.tiers.find((t) => t.id === tid);
      if (!tier) throw bad(`未知矿石阶位 ${tid}`);
      if (seenTier.has(tid)) throw bad(`矿石阶位 ${tid} 重复出现`);
      seenTier.add(tid);
      if (tier.minRealm !== e.realmIdx) throw bad(`矿石 ${tid} 的解锁境界 ${e.realmIdx} 与 forge.json minRealm ${tier.minRealm} 不一致`);
    }
  });
  for (const t of FORGE.tiers) if (!seenTier.has(t.id)) throw bad(`矿石阶位 ${t.id} 未列入解锁表`);
}
export function tradeGoodById(id: string): TradeGoodDef | undefined {
  return SPIRIT_ECONOMY.trade.goods.find((g) => g.id === id);
}
export function supplyPointAt(locationId: string): { locationId: string; name: string } | undefined {
  return SPIRIT_ECONOMY.supply.points.find((p) => p.locationId === locationId);
}
// U-289 行情：按（累计月份 + 货物 + 买卖侧）纯哈希出 [0,1) 的波位，
// 报价 = 基准价 ×（waveMin + 波位 × waveSpan），取整至少 1。纯函数
// 不耗随机流：respond 展示的报价与动作结算价同源同值，本月内恒定、
// 跨月刷新——玩家据报价决定何时买、何地卖，倒卖价差由此而来。
export function tradeWaveFactor(totalMonths: number, key: string): number {
  const s = `${totalMonths}|${key}`;
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  const unit = ((h >>> 0) % 10000) / 10000;
  return SPIRIT_ECONOMY.trade.waveMin + unit * SPIRIT_ECONOMY.trade.waveSpan;
}
export function tradeBuyQuote(totalMonths: number, g: TradeGoodDef): number {
  return Math.max(1, Math.round(g.buyBase * tradeWaveFactor(totalMonths, `${g.id}:buy`)));
}
export function tradeSellQuote(totalMonths: number, g: TradeGoodDef): number {
  return Math.max(1, Math.round(g.sellBase * tradeWaveFactor(totalMonths, `${g.id}:sell`)));
}
// U-290 变现品质倍率：按炼丹熟练度等级查表（越级钳到表尾）。
export function cashPillQualityMult(alchemyLevel: number): number {
  const table = SPIRIT_ECONOMY.cashPill.qualityMultByAlchemyLevel;
  return table[Math.min(Math.max(0, alchemyLevel), table.length - 1)] ?? 1;
}
export function pillVaultPoints(pills: { heal: number; cult: number; brk: number }): number {
  const p = SPIRIT_ECONOMY.pillVault.points;
  return pills.heal * p.heal + pills.cult * p.cult + pills.brk * p.brk;
}

// ---------- 斗法扩展（第 7 批：U-328/333/340/353/355/360/364/366/367） ----------
// 配置表 combat-arts.json：斗法机缘掉落（U-328）、本命法宝翻盘
// 充能（U-333）、灵根—功法适配领悟失败率（U-340，适配表本体在
// state.ts 按灵根/功法五行查）、战前药囊与同名叠加（U-353/
// U-355）、虚神界切磋（U-360）、蓄力爆发（U-364）、胜后立威/
// 结仇（U-366）、战前针术（U-367）的全部数值一处入表。
import combatArtsJson from "./content/combat-arts.json" with { type: "json" };

const combatArtsSchema = z.object({
  fortune: z.object({
    chanceBasePct: z.number().min(0).max(100), chancePerTierPct: z.number().nonnegative(), chanceCapPct: z.number().min(0).max(100),
    weights: z.object({ pill: z.number().positive(), page: z.number().positive(), clue: z.number().positive(), shard: z.number().positive() }).strict(),
    pageFallbackCult: z.number().int().positive(),
  }).strict(),
  turnaround: z.object({ chargeMax: z.number().int().positive(), regenMonths: z.number().int().positive() }).strict(),
  affinity: z.object({ mismatchLearnFailPct: z.number().min(0).max(100) }).strict(),
  satchel: z.object({
    maxPills: z.number().int().positive(), cultBonusPerPill: z.number().int().positive(), healPctOfDamage: z.number().min(1).max(100),
    stackTiers: z.array(z.object({ count: z.number().int().positive(), bonus: z.number().int().positive() }).strict()).min(1),
  }).strict(),
  needle: z.object({ attr: z.string().min(1), dc: z.number().int().positive(), bonus: z.number().int().positive(), mpCost: z.number().int().nonnegative() }).strict(),
  spar: z.object({ maxPerMonth: z.number().int().positive(), rewardedPerMonth: z.number().int().positive(), cultWin: z.number().int().positive(), mpCost: z.number().int().nonnegative() }).strict(),
  charge: z.object({
    maxCount: z.number().int().positive(),
    tiers: z.array(z.object({ count: z.number().int().positive(), bonus: z.number().int().positive() }).strict()).min(1),
  }).strict(),
  posture: z.object({
    fameSect: z.number().int().positive(), fameStones: z.number().int().positive(),
    feudStones: z.number().int().positive(), feudDcBonus: z.number().int().positive(),
  }).strict(),
  // U-347 地牢速通计分（第 8 批）：层数/每层耗时/计分表（过层分、
  // 通关加成、耗时罚、受伤罚）/逐层敌手档位上限/通关奖励档。
  dungeon: z.object({
    floors: z.number().int().positive(), monthsPerFloor: z.number().int().positive(),
    scorePerFloor: z.number().int().positive(), clearBonus: z.number().int().nonnegative(),
    timePenaltyPerMonth: z.number().int().nonnegative(), injuryPenaltyPerHp: z.number().int().nonnegative(),
    tierCaps: z.array(z.number().int().nonnegative()).min(1),
    rewardTiers: z.array(z.object({ minScore: z.number().int().nonnegative(), stones: z.number().int().positive(), cult: z.number().int().positive() }).strict()).min(1),
  }).strict(),
  // U-359 约战闭环（第 8 批）：保证金/约战期限/NPC 战书有效期与
  // 送达概率/胜后扬名与结仇数值/败者代价/爽约声望罚。
  duel: z.object({
    deposit: z.number().int().positive(), duelMonths: z.number().int().positive(),
    offerValidMonths: z.number().int().positive(), offerChancePct: z.number().min(0).max(100),
    fameSect: z.number().int().positive(), fameStones: z.number().int().positive(),
    feudStones: z.number().int().positive(), loseStones: z.number().int().positive(),
    defaultFamePenalty: z.number().int().positive(),
  }).strict(),
}).strict();

export type CombatArtsDef = z.infer<typeof combatArtsSchema>;
export const COMBAT_ARTS: CombatArtsDef = load("combat-arts.json", combatArtsSchema, combatArtsJson);
{
  const bad = (why: string) => new Error(`combat-arts.json: ${why}`);
  const CA = COMBAT_ARTS;
  if (CA.fortune.chanceCapPct < CA.fortune.chanceBasePct) throw bad("fortune.chanceCapPct 不得小于 chanceBasePct");
  const tierCounts = new Set<number>();
  for (const t of CA.satchel.stackTiers) {
    if (t.count > CA.satchel.maxPills) throw bad(`satchel.stackTiers 层数 ${t.count} 超过药囊上限 ${CA.satchel.maxPills}`);
    if (tierCounts.has(t.count)) throw bad(`satchel.stackTiers count 重复：${t.count}`);
    tierCounts.add(t.count);
  }
  const chargeCounts = new Set<number>();
  let lastBonus = 0;
  for (const t of CA.charge.tiers) {
    if (t.count > CA.charge.maxCount) throw bad(`charge.tiers 层数 ${t.count} 超过蓄力上限 ${CA.charge.maxCount}`);
    if (chargeCounts.has(t.count)) throw bad(`charge.tiers count 重复：${t.count}`);
    if (t.bonus <= lastBonus) throw bad("charge.tiers 加成须随层数严格递增（蓄力越久越强、封顶明确）");
    chargeCounts.add(t.count); lastBonus = t.bonus;
  }
  if (CA.spar.rewardedPerMonth > CA.spar.maxPerMonth) throw bad("spar.rewardedPerMonth 不得超过 maxPerMonth（切磋奖励封顶）");
  if (!["might", "sense", "fortune", "body"].includes(CA.needle.attr)) throw bad(`needle.attr 未知属性：${CA.needle.attr}`);
  // U-347：逐层敌手档位上限须与层数对齐；奖励档按 minScore 严格
  // 递减排列（结算取首个达档），末档须为 0（任何通关都有保底档）。
  if (CA.dungeon.tierCaps.length !== CA.dungeon.floors) throw bad(`dungeon.tierCaps 长度 ${CA.dungeon.tierCaps.length} 与层数 ${CA.dungeon.floors} 不一致`);
  let lastMin = Infinity;
  for (const t of CA.dungeon.rewardTiers) {
    if (t.minScore >= lastMin) throw bad("dungeon.rewardTiers 须按 minScore 严格递减排列");
    lastMin = t.minScore;
  }
  if (lastMin !== 0) throw bad("dungeon.rewardTiers 末档 minScore 须为 0（通关保底档）");
}
// U-355 同名叠加：药囊内同名丹药件数 → 层数额外加成（达档取
// 最高档；质变表本体在配置 satchel.stackTiers）。
export function satchelStackBonus(count: number): number {
  let bonus = 0;
  for (const t of COMBAT_ARTS.satchel.stackTiers) if (count >= t.count) bonus = Math.max(bonus, t.bonus);
  return bonus;
}
// U-364 蓄力层数 → 下一场斗法加成（达档取最高档；未蓄力为 0）。
export function chargeBonusFor(count: number): number {
  let bonus = 0;
  for (const t of COMBAT_ARTS.charge.tiers) if (count >= t.count) bonus = Math.max(bonus, t.bonus);
  return bonus;
}
// U-328 机缘掉落概率%：基础 + 敌手档位加成，封顶。
export function fortuneChancePct(enemyTier: number): number {
  const f = COMBAT_ARTS.fortune;
  return Math.min(f.chanceCapPct, f.chanceBasePct + Math.max(0, enemyTier) * f.chancePerTierPct);
}
// U-347 地牢速通计分（第 8 批）：分数 = 过层数 × 每层分 + 通关
// 加成（仅通关）− 耗时（月）× 耗时罚 − 累计受伤 × 受伤罚，下限
// 0。结算（dungeon 动作）与展示（respond 的当前投影分）同源。
export function dungeonScoreFor(floorsCleared: number, monthsUsed: number, hpLost: number, completed: boolean): number {
  const d = COMBAT_ARTS.dungeon;
  return Math.max(0, floorsCleared * d.scorePerFloor + (completed ? d.clearBonus : 0) - monthsUsed * d.timePenaltyPerMonth - hpLost * d.injuryPenaltyPerHp);
}
// U-347 通关奖励档：按分数取首个达档（配置已校验严格递减、末
// 档 0），未通关不查此表。
export function dungeonRewardTierFor(score: number): { minScore: number; stones: number; cult: number } {
  for (const t of COMBAT_ARTS.dungeon.rewardTiers) if (score >= t.minScore) return t;
  return COMBAT_ARTS.dungeon.rewardTiers[COMBAT_ARTS.dungeon.rewardTiers.length - 1] ?? { minScore: 0, stones: 0, cult: 0 };
}

// ---------- 第 12 批副职扩展（U-483/U-477/U-484/U-488/U-490/U-491/U-471/U-472） ----------
// 六张新配置表：灵田种植线（herb-garden.json：灵药三档 + 掌天瓶催
// 熟 + 家族收集任务）、副职心得帖（craft-posts.json）、每世凡人职
// 业（mortal-jobs.json）、仙官杂役（official-duties.json）、任务大
// 厅（task-hall.json）、采集制作循环（gather-craft.json）。数值全
// 部在此入表，结算层（state.ts / actions-craft2.ts）只查表不写死；
// 加载自检钉死跨表引用（灵药↔丹药、任务↔灵药/矿石阶、职业↔NPC、
// 心得帖↔副职门类、采集地点存在），漂移即加载抛错。

const herbGardenSchema = z.strictObject({
  maxPlots: z.number().int().positive(),
  sellWaveMin: z.number().min(0).max(1),
  sellWaveSpan: z.number().nonnegative(),
  herbs: z.array(z.strictObject({
    id: str, name: str, tier: z.number().int().positive(), desc: str,
    seedCost: z.number().int().nonnegative(), growMonths: z.number().int().positive(),
    yieldCount: z.number().int().positive(), sellBase: z.number().int().positive(),
    pill: z.enum(["heal", "cult", "brk"]),
  })).min(1),
  bottle: z.strictObject({
    price: z.number().int().positive(), auraMax: z.number().int().positive(),
    auraRegenMonths: z.number().int().positive(), ripenMonthsPerAura: z.number().int().positive(),
  }),
  familyTasks: z.array(z.strictObject({
    id: str, title: str, desc: str, herbId: str,
    count: z.number().int().positive(), deadlineMonths: z.number().int().positive(),
    stones: z.number().int().positive(), rep: z.number().int().positive(),
  })).min(1),
});
export type HerbGardenDef = z.infer<typeof herbGardenSchema>;
export type HerbDef = HerbGardenDef["herbs"][number];
export type FamilyTaskDef = HerbGardenDef["familyTasks"][number];
export const HERB_GARDEN: HerbGardenDef = load("herb-garden.json", herbGardenSchema, herbGardenJson);
{
  const bad = (why: string) => new Error(`herb-garden.json: ${why}`);
  const herbIds = new Set<string>();
  const tiers = new Set<number>();
  for (const h of HERB_GARDEN.herbs) {
    if (herbIds.has(h.id)) throw bad(`灵药 id 重复：${h.id}`);
    herbIds.add(h.id);
    if (tiers.has(h.tier)) throw bad(`灵药档位重复：${h.tier}`);
    tiers.add(h.tier);
    // U-483 风险口径：灵药售价须低于其炼成丹药的坊市价（种田不碾压炼丹）。
    if (h.sellBase >= SHOP[h.pill].base) throw bad(`灵药 ${h.id} 售价 ${h.sellBase} 不低于对应丹药价 ${SHOP[h.pill].base}（种田收益不得碾压炼丹）`);
  }
  const taskIds = new Set<string>();
  for (const t of HERB_GARDEN.familyTasks) {
    if (taskIds.has(t.id)) throw bad(`家族任务 id 重复：${t.id}`);
    taskIds.add(t.id);
    if (!herbIds.has(t.herbId)) throw bad(`家族任务 ${t.id} 引用未知灵药 ${t.herbId}`);
  }
  if (HERB_GARDEN.sellWaveMin + HERB_GARDEN.sellWaveSpan <= 0) throw bad("售价行情波幅非法");
}
export function herbById(id: string): HerbDef | undefined {
  return HERB_GARDEN.herbs.find((h) => h.id === id);
}
export function familyTaskById(id: string): FamilyTaskDef | undefined {
  return HERB_GARDEN.familyTasks.find((t) => t.id === id);
}
// U-483 灵药售价行情：与跑商同口径的纯哈希月行情（respond 展示与
// 结算同源、本月恒定、跨月刷新）——基价 ×（waveMin + 波位 × span）。
export function herbSellQuote(totalMonths: number, h: HerbDef): number {
  const s = `${totalMonths}|${h.id}:herb`;
  let x = 2166136261;
  for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); }
  const unit = ((x >>> 0) % 10000) / 10000;
  return Math.max(1, Math.round(h.sellBase * (HERB_GARDEN.sellWaveMin + unit * HERB_GARDEN.sellWaveSpan)));
}

const craftPostsSchema = z.strictObject({
  comprehendDc: z.number().int().positive(),
  dieFaces: z.number().int().positive(),
  refreshMonths: z.number().int().positive(),
  posts: z.array(z.strictObject({
    id: str, craftKind: z.enum(["alchemy", "forge", "farm", "fish"]),
    title: str, text: str, profGain: z.number().int().positive(),
  })).min(1),
});
export type CraftPostsDef = z.infer<typeof craftPostsSchema>;
export type CraftPostDef = CraftPostsDef["posts"][number];
export const CRAFT_POSTS: CraftPostsDef = load("craft-posts.json", craftPostsSchema, craftPostsJson);
{
  const bad = (why: string) => new Error(`craft-posts.json: ${why}`);
  const ids = new Set<string>();
  for (const p of CRAFT_POSTS.posts) {
    if (ids.has(p.id)) throw bad(`心得帖 id 重复：${p.id}`);
    ids.add(p.id);
    // 读帖不碾压实操：一帖所得不得超过两回实操的熟练度（10/回）。
    if (p.profGain > CRAFT_SKILLS.proficiencyPerUse * 3) throw bad(`心得帖 ${p.id} 熟练度涨幅 ${p.profGain} 过大（读帖不得碾压实操）`);
  }
  if (CRAFT_POSTS.comprehendDc > CRAFT_POSTS.dieFaces) throw bad("领悟判定门槛超过骰面");
  for (const kind of ["alchemy", "forge", "farm", "fish"] as const) {
    if (!CRAFT_POSTS.posts.some((p) => p.craftKind === kind)) throw bad(`副职 ${kind} 没有心得帖`);
  }
}
export function craftPostById(id: string): CraftPostDef | undefined {
  return CRAFT_POSTS.posts.find((p) => p.id === id);
}

const mortalJobsSchema = z.strictObject({
  jobs: z.array(z.strictObject({
    id: str, name: str, wage: z.number().int().positive(), npcId: str, blurb: str,
  })).min(1),
});
export type MortalJobsDef = z.infer<typeof mortalJobsSchema>;
export type MortalJobDef = MortalJobsDef["jobs"][number];
export const MORTAL_JOBS: MortalJobsDef = load("mortal-jobs.json", mortalJobsSchema, mortalJobsJson);
{
  const bad = (why: string) => new Error(`mortal-jobs.json: ${why}`);
  const ids = new Set<string>();
  for (const j of MORTAL_JOBS.jobs) {
    if (ids.has(j.id)) throw bad(`职业 id 重复：${j.id}`);
    ids.add(j.id);
    if (!NPCS.some((n) => n.id === j.npcId)) throw bad(`职业 ${j.id} 引用未知 NPC ${j.npcId}`);
  }
}
export function mortalJobById(id: string): MortalJobDef | undefined {
  return MORTAL_JOBS.jobs.find((j) => j.id === id);
}
// U-490 职业限定事件引用校验：事件池里带 jobId 的事件，其职业必须
// 真实存在于职业表；且每个职业至少有一桩限定事件（限定事件池不空转）。
{
  const bad = (why: string) => new Error(`mortal-jobs.json/events: ${why}`);
  for (const ev of EVENTS) {
    if (ev.jobId && !mortalJobById(ev.jobId)) throw bad(`事件 ${ev.id} 引用未知职业 ${ev.jobId}`);
  }
  for (const j of MORTAL_JOBS.jobs) {
    if (!EVENTS.some((e) => e.jobId === j.id)) throw bad(`职业 ${j.id} 没有任何限定事件`);
  }
}
// 第 61 批 U-585 钩子引用跨表校验：事件选项 hooks 里 journey 的
// 目的地必须真实存在于地点表、grudge 的对方必须真实存在于 NPC
// 表（钩子名与参数形状已由 events-base 加载自检把关，这里只核
// 引用存在性，与 U-490 jobId 同口径）。
{
  const bad = (why: string) => new Error(`events/hooks: ${why}`);
  for (const ev of EVENTS) {
    for (const opt of ev.options) {
      for (const hook of opt.hooks ?? []) {
        if (hook.name === "journey" && hook.locationId && !LOCATIONS.some((l) => l.id === hook.locationId)) {
          throw bad(`事件 ${ev.id} 选项「${opt.label}」的 journey 钩子引用未知地点 ${hook.locationId}`);
        }
        if (hook.name === "grudge" && hook.npc && !NPCS.some((n) => n.id === hook.npc)) {
          throw bad(`事件 ${ev.id} 选项「${opt.label}」的 grudge 钩子引用未知 NPC ${hook.npc}`);
        }
      }
    }
  }
}

const officialDutiesSchema = z.strictObject({
  posts: z.array(z.strictObject({
    id: str, name: str, choreName: str, desc: str,
    stones: z.number().int().positive(), rep: z.number().int().positive(),
  })).min(1),
  streakTiers: z.array(z.strictObject({
    streak: z.number().int().positive(), bonusStones: z.number().int().positive(),
  })),
});
export type OfficialDutiesDef = z.infer<typeof officialDutiesSchema>;
export type OfficialPostDef = OfficialDutiesDef["posts"][number];
export const OFFICIAL_DUTIES: OfficialDutiesDef = load("official-duties.json", officialDutiesSchema, officialDutiesJson);
{
  const bad = (why: string) => new Error(`official-duties.json: ${why}`);
  const ids = new Set<string>();
  for (const p of OFFICIAL_DUTIES.posts) {
    if (ids.has(p.id)) throw bad(`仙官职位 id 重复：${p.id}`);
    ids.add(p.id);
  }
  let last = 0;
  for (const t of OFFICIAL_DUTIES.streakTiers) {
    if (t.streak <= last) throw bad("streakTiers 须按 streak 严格递增");
    last = t.streak;
  }
}
export function officialPostById(id: string): OfficialPostDef | undefined {
  return OFFICIAL_DUTIES.posts.find((p) => p.id === id);
}
// U-491 连班档：当前连续月数命中的最高档（未达首档返回 null）。
export function officialStreakTierFor(streak: number): OfficialDutiesDef["streakTiers"][number] | null {
  let picked: OfficialDutiesDef["streakTiers"][number] | null = null;
  for (const t of OFFICIAL_DUTIES.streakTiers) if (streak >= t.streak) picked = t;
  return picked;
}

const hallRewardSchema = z.strictObject({
  stones: z.number().int().nonnegative().optional(),
  cult: z.number().int().nonnegative().optional(),
  oreTier: z.number().int().positive().optional(),
  oreCount: z.number().int().positive().optional(),
  pill: z.enum(["heal", "cult", "brk"]).optional(),
});
const taskHallSchema = z.strictObject({
  maxActive: z.number().int().positive(),
  boardSize: z.number().int().positive(),
  tasks: z.array(z.strictObject({
    id: str, title: str, desc: str,
    type: z.enum(["craft", "fight", "explore"]),
    craftKind: z.enum(["alchemy", "forge", "farm", "fish"]).optional(),
    need: z.number().int().positive(), limitMonths: z.number().int().positive(),
    reward: hallRewardSchema,
  })).min(1),
});
export type TaskHallDef = z.infer<typeof taskHallSchema>;
export type HallTaskDef = TaskHallDef["tasks"][number];
export const TASK_HALL: TaskHallDef = load("task-hall.json", taskHallSchema, taskHallJson);
{
  const bad = (why: string) => new Error(`task-hall.json: ${why}`);
  const ids = new Set<string>();
  for (const t of TASK_HALL.tasks) {
    if (ids.has(t.id)) throw bad(`大厅任务 id 重复：${t.id}`);
    ids.add(t.id);
    if (t.type === "craft" && !t.craftKind) throw bad(`大厅任务 ${t.id} 是副职类却未指定 craftKind`);
    if (t.type !== "craft" && t.craftKind) throw bad(`大厅任务 ${t.id} 非副职类却带 craftKind`);
    if (t.reward.oreTier !== undefined && !FORGE.tiers.some((ft) => ft.tier === t.reward.oreTier)) throw bad(`大厅任务 ${t.id} 奖励矿石阶位 ${t.reward.oreTier} 不存在`);
    if ((t.reward.oreTier === undefined) !== (t.reward.oreCount === undefined)) throw bad(`大厅任务 ${t.id} 奖励矿石阶位与数量须成对出现`);
  }
  if (TASK_HALL.boardSize > TASK_HALL.tasks.length) throw bad("boardSize 超过任务总数");
}
export function hallTaskById(id: string): HallTaskDef | undefined {
  return TASK_HALL.tasks.find((t) => t.id === id);
}
// U-471 大厅奖励文案（respond 展示与结算日志同源）。
export function hallRewardText(t: HallTaskDef): string {
  const parts: string[] = [];
  if (t.reward.stones) parts.push(`灵石 +${t.reward.stones}`);
  if (t.reward.cult) parts.push(`修为 +${t.reward.cult}`);
  if (t.reward.oreTier) {
    const ore = FORGE.tiers.find((ft) => ft.tier === t.reward.oreTier);
    parts.push(`${ore?.name ?? "矿石"} ×${t.reward.oreCount ?? 1}`);
  }
  if (t.reward.pill) parts.push(`「${SHOP[t.reward.pill].name}」×1`);
  return parts.join(" · ") || "无";
}

const gatherCraftSchema = z.strictObject({
  gatherLocationIds: z.array(str).min(1),
  gather: z.strictObject({
    woodMin: z.number().int().nonnegative(), woodMax: z.number().int().nonnegative(),
    stoneMin: z.number().int().nonnegative(), stoneMax: z.number().int().nonnegative(),
  }),
  recipes: z.array(z.strictObject({
    id: str, name: str, desc: str, kind: z.enum(["weapon", "supply"]),
    tier: z.number().int().nonnegative(),
    cost: z.strictObject({ wood: z.number().int().nonnegative().optional(), stone: z.number().int().nonnegative().optional() }),
    mightBonus: z.number().int().nonnegative(),
    healPct: z.number().int().min(0).max(100), mpPct: z.number().int().min(0).max(100),
  })).min(1),
});
export type GatherCraftDef = z.infer<typeof gatherCraftSchema>;
export type GatherRecipeDef = GatherCraftDef["recipes"][number];
export const GATHER_CRAFT: GatherCraftDef = load("gather-craft.json", gatherCraftSchema, gatherCraftJson);
{
  const bad = (why: string) => new Error(`gather-craft.json: ${why}`);
  for (const locId of GATHER_CRAFT.gatherLocationIds) {
    if (!LOCATIONS.some((l) => l.id === locId)) throw bad(`采集地点不存在：${locId}`);
  }
  if (GATHER_CRAFT.gather.woodMax < GATHER_CRAFT.gather.woodMin || GATHER_CRAFT.gather.stoneMax < GATHER_CRAFT.gather.stoneMin) throw bad("采集产出区间非法");
  const ids = new Set<string>();
  const weaponTiers = new Set<number>();
  for (const r of GATHER_CRAFT.recipes) {
    if (ids.has(r.id)) throw bad(`配方 id 重复：${r.id}`);
    ids.add(r.id);
    if (!r.cost.wood && !r.cost.stone) throw bad(`配方 ${r.id} 没有材料成本`);
    if (r.kind === "weapon") {
      if (r.mightBonus <= 0) throw bad(`武器配方 ${r.id} 无斗法加成`);
      if (weaponTiers.has(r.tier)) throw bad(`武器档位重复：${r.tier}`);
      weaponTiers.add(r.tier);
    } else if (r.healPct <= 0 && r.mpPct <= 0) throw bad(`补给配方 ${r.id} 无回复效果`);
  }
}
export function gatherRecipeById(id: string): GatherRecipeDef | undefined {
  return GATHER_CRAFT.recipes.find((r) => r.id === id);
}

// 第 40 批：社交圈层配置表（U-272 NPC 话题库 / U-261 道友群
// 社交层 / U-266 灵修三阶段递进链 / U-267 痴情咒式燃命抉择
// / U-268 亦师亦敌双轨关系）。数值与文案只进本表；U-273 结
// 算羁绊回顾网无数值（纯读本世真实记录合成，见 reincarnation）。
const topicFollowupSchema = z.strictObject({ name: str, minBond: num, text: str });
const topicDefSchema = z.strictObject({
  id: str, name: str, category: str, minBond: num, text: str,
  followup: topicFollowupSchema.optional(),
});
const socialCircleSchema = z.strictObject({
  topics: z.strictObject({
    bondGain: num, pastFateGain: num,
    list: z.array(z.strictObject({ npcId: str, topics: z.array(topicDefSchema) })),
  }),
  circle: z.strictObject({
    feedSize: num, refreshMonths: num, chatBondGain: num, treasureBondGain: num,
    fameComplete: num, fameExpire: num, fameAbandon: num, taskDeadlineMonths: num,
    chatLines: z.array(z.strictObject({ npcId: str, text: str })),
    treasures: z.array(z.strictObject({ npcId: str, itemName: str, text: str })),
    tasks: z.array(z.strictObject({ id: str, name: str, needKind: str, needId: z.string(), needName: str, needCount: num, rewardStones: num, rewardCult: num, minFame: num })),
  }),
  tame: z.strictObject({
    feedHerbId: str, feedHerbName: str, feedBond: num, feedStageNeed: num,
    journeyBond: num, journeyCult: num, journeyStageNeed: num,
    giftCostStones: num, giftBond: num, giftStageNeed: num,
    stage1BondGate: num, stage2BondGate: num, stage3BondGate: num,
    togetherCult: num, togetherStage3Bonus: num, togetherCooldownMonths: num,
    stageNames: z.array(str),
    beasts: z.array(z.strictObject({ id: str, name: str, form: str, wish1: str, wish2: str, wish3: str })),
  }),
  sacrifice: z.strictObject({ lifespanCostYears: num, cultCostPct: num, partnerMinBond: num, partnerBondGain: num, partnerFateGain: num, enemyConvertBond: num }),
  dual: z.strictObject({ awakenMaxBond: num, startEnemy: num, teachGain: num, provokeGain: num, resolveGate: num }),
});
export type SocialCircleDef = z.infer<typeof socialCircleSchema>;
export type NpcTopicDef = z.infer<typeof topicDefSchema>;
export type CircleTaskDef = SocialCircleDef["circle"]["tasks"][number];
export type TameBeastDef = SocialCircleDef["tame"]["beasts"][number];
export const SOCIAL_CIRCLE: SocialCircleDef = load("social-circle.json", socialCircleSchema, socialCircleJson);
{
  const bad = (why: string) => new Error(`social-circle.json: ${why}`);
  const npcIds = new Set(NPCS.map((n) => n.id));
  const herbIds = new Set(HERB_GARDEN.herbs.map((h) => h.id));
  const oreIds = new Set(FORGE.tiers.map((t) => t.id));
  const seenNpc = new Set<string>();
  for (const entry of SOCIAL_CIRCLE.topics.list) {
    if (!npcIds.has(entry.npcId)) throw bad(`topics 含未知 NPC ${entry.npcId}`);
    if (seenNpc.has(entry.npcId)) throw bad(`topics NPC ${entry.npcId} 重复`);
    seenNpc.add(entry.npcId);
    const tIds = new Set<string>();
    for (const t of entry.topics) {
      if (tIds.has(t.id)) throw bad(`topics ${entry.npcId} 话题 ${t.id} 重复`);
      tIds.add(t.id);
      if (!["身世", "功法", "八卦", "前世"].includes(t.category)) throw bad(`topics ${entry.npcId}/${t.id} 类别须为身世/功法/八卦/前世`);
      if (t.minBond < 0 || t.minBond > 100) throw bad(`topics ${entry.npcId}/${t.id} minBond 须在 0..100`);
      if (t.followup && t.followup.minBond < t.minBond) throw bad(`topics ${entry.npcId}/${t.id} 嵌套回应门槛不得低于话题本身`);
    }
    for (const need of ["origin", "craft", "gossip", "past"]) if (!tIds.has(need)) throw bad(`topics ${entry.npcId} 缺话题 ${need}（身世/功法/八卦/前世四类须齐）`);
  }
  if (seenNpc.size !== NPCS.length) throw bad("topics 须覆盖全部 NPC");
  const cc = SOCIAL_CIRCLE.circle;
  if (cc.feedSize < 1 || cc.refreshMonths < 1 || cc.taskDeadlineMonths < 1) throw bad("circle 规模参数须为正");
  for (const l of cc.chatLines) if (!npcIds.has(l.npcId)) throw bad(`circle.chatLines 含未知 NPC ${l.npcId}`);
  for (const t of cc.treasures) if (!npcIds.has(t.npcId)) throw bad(`circle.treasures 含未知 NPC ${t.npcId}`);
  const taskIds = new Set<string>();
  for (const t of cc.tasks) {
    if (taskIds.has(t.id)) throw bad(`circle.tasks ${t.id} 重复`);
    taskIds.add(t.id);
    if (!["herb", "ore", "stones"].includes(t.needKind)) throw bad(`circle.tasks ${t.id} needKind 须为 herb/ore/stones`);
    if (t.needKind === "herb" && !herbIds.has(t.needId)) throw bad(`circle.tasks ${t.id} 灵草 ${t.needId} 不存在`);
    if (t.needKind === "ore" && !oreIds.has(t.needId)) throw bad(`circle.tasks ${t.id} 矿石 ${t.needId} 不存在`);
    if (t.needCount < 1) throw bad(`circle.tasks ${t.id} needCount 须为正`);
  }
  const tm = SOCIAL_CIRCLE.tame;
  if (!herbIds.has(tm.feedHerbId)) throw bad(`tame 投喂灵草 ${tm.feedHerbId} 不存在`);
  if (tm.stageNames.length !== 4) throw bad("tame.stageNames 须为四段（未结缘/道友/灵宠/道侣）");
  if (!(tm.stage1BondGate < tm.stage2BondGate && tm.stage2BondGate < tm.stage3BondGate)) throw bad("tame 三段情谊门槛须递增");
  const bIds = new Set<string>();
  for (const b of tm.beasts) {
    if (bIds.has(b.id)) throw bad(`tame.beasts ${b.id} 重复`);
    bIds.add(b.id);
  }
  if (bIds.size < 1) throw bad("tame.beasts 不得为空");
  const sf = SOCIAL_CIRCLE.sacrifice;
  if (sf.lifespanCostYears < 1 || sf.cultCostPct < 1 || sf.cultCostPct > 90) throw bad("sacrifice 代价参数不合");
  const du = SOCIAL_CIRCLE.dual;
  if (du.awakenMaxBond < 0 || du.awakenMaxBond > 60 || du.resolveGate < 1 || du.resolveGate > 100) throw bad("dual 门槛参数不合");
}
/** 第 40 批 U-272：某 NPC 的话题表（无表返回空数组）。 */
export function topicsForNpc(npcId: string): NpcTopicDef[] {
  return SOCIAL_CIRCLE.topics.list.find((e) => e.npcId === npcId)?.topics ?? [];
}
/** 第 40 批 U-261：按 id 查道友群委托模板。 */
export function circleTaskById(id: string): CircleTaskDef | undefined {
  return SOCIAL_CIRCLE.circle.tasks.find((t) => t.id === id);
}
/** 第 40 批 U-266：按 id 查灵修对象（妖修/灵兽）。 */
export function tameBeastById(id: string): TameBeastDef | undefined {
  return SOCIAL_CIRCLE.tame.beasts.find((b) => b.id === id);
}

// 第 41 批：灵石经济·产业经营配置表（U-274 灵田经营 / U-275
// 灵鱼养殖 / U-276 商铺经营 / U-277 矿脉长期资产 / U-278 产业
// 链轮换 / U-286 日常生产加工链 / U-288 挖矿采药采集链）。数
// 值与文案只进本表；月结（商铺/矿脉）在 state.settleEconomy-
// Assets，轮换系数在 state.chainMultPctOf。
const economyAssetsSchema = z.strictObject({
  farm: z.strictObject({
    highTier: num, highTierFarmLevel: num,
    levels: z.array(z.strictObject({ level: num, cost: num, yieldPct: num, extraPlots: num })).min(1),
  }),
  fish: z.strictObject({ fryCost: num, fryCount: num, cycleMonths: num, sellPerFish: num, diseaseChancePct: num, diseaseLossPct: num }),
  shop: z.strictObject({
    levels: z.array(z.strictObject({ level: num, cost: num, capacity: num, upkeep: num, pricePct: num })).min(1),
  }),
  mine: z.strictObject({ buyCost: num, monthlyStonesMin: num, monthlyStonesMax: num, oreChancePct: num, depletionPerMonth: num }),
  rotation: z.strictObject({ decayPctPerStreak: num, floorPct: num, chains: z.array(z.strictObject({ id: str, name: str })).min(1) }),
  crafting: z.strictObject({
    recipes: z.array(z.strictObject({
      id: str, name: str, desc: str, inputKind: z.enum(["herb", "fish"]), inputId: z.string(), inputName: str,
      inputCount: num, costStones: num, outputCount: num, sellPrice: num,
    })).min(1),
  }),
  gather: z.strictObject({
    locationIds: z.array(str).min(1), mineStonesMin: num, mineStonesMax: num, mineOreChancePct: num,
    herbCount: num, herbTier2ChancePct: num, decayStepPct: num, decayFloorPct: num,
  }),
});
export type EconomyAssetsDef = z.infer<typeof economyAssetsSchema>;
export type FarmLevelDef = EconomyAssetsDef["farm"]["levels"][number];
export type ShopLevelDef = EconomyAssetsDef["shop"]["levels"][number];
export type ProcessRecipeDef = EconomyAssetsDef["crafting"]["recipes"][number];
export const ECONOMY_ASSETS: EconomyAssetsDef = load("economy-assets.json", economyAssetsSchema, economyAssetsJson);
{
  const bad = (why: string) => new Error(`economy-assets.json: ${why}`);
  const farmLv = ECONOMY_ASSETS.farm.levels;
  for (let i = 0; i < farmLv.length; i++) {
    if (farmLv[i]!.level !== i + 1) throw bad("farm.levels 须自 1 起连续");
    if (i > 0 && (farmLv[i]!.cost <= farmLv[i - 1]!.cost || farmLv[i]!.yieldPct <= farmLv[i - 1]!.yieldPct)) throw bad("farm.levels 价目与产量加成须逐级递增");
  }
  const highHerb = HERB_GARDEN.herbs.find((h) => h.tier === ECONOMY_ASSETS.farm.highTier);
  if (!highHerb) throw bad(`farm.highTier ${ECONOMY_ASSETS.farm.highTier} 在灵药表里不存在（高阶灵植门槛无对象）`);
  if (ECONOMY_ASSETS.farm.highTierFarmLevel < 1 || ECONOMY_ASSETS.farm.highTierFarmLevel > farmLv.length) throw bad("farm.highTierFarmLevel 须落在灵田等级内");
  const fish = ECONOMY_ASSETS.fish;
  if (fish.fryCount < 1 || fish.cycleMonths < 1 || fish.diseaseChancePct < 0 || fish.diseaseChancePct > 100 || fish.diseaseLossPct < 0 || fish.diseaseLossPct > 100) throw bad("fish 参数不合");
  const shopLv = ECONOMY_ASSETS.shop.levels;
  for (let i = 0; i < shopLv.length; i++) {
    if (shopLv[i]!.level !== i + 1) throw bad("shop.levels 须自 1 起连续");
    if (i > 0 && (shopLv[i]!.cost <= shopLv[i - 1]!.cost || shopLv[i]!.capacity <= shopLv[i - 1]!.capacity)) throw bad("shop.levels 价目与容量须逐级递增");
    if (shopLv[i]!.pricePct <= 100) throw bad("shop 售价加成须高于平价（经营溢价）");
  }
  const mine = ECONOMY_ASSETS.mine;
  if (mine.monthlyStonesMax < mine.monthlyStonesMin || mine.depletionPerMonth < 1 || mine.depletionPerMonth > 100 || mine.oreChancePct < 0 || mine.oreChancePct > 100) throw bad("mine 参数不合");
  const rot = ECONOMY_ASSETS.rotation;
  const chainIds = new Set(rot.chains.map((ch) => ch.id));
  for (const need of ["farm", "fish", "shop", "mine"]) if (!chainIds.has(need)) throw bad(`rotation.chains 缺 ${need}`);
  if (rot.decayPctPerStreak < 1 || rot.floorPct < 1 || rot.floorPct > 100) throw bad("rotation 参数不合");
  const herbIds = new Set(HERB_GARDEN.herbs.map((h) => h.id));
  const rIds = new Set<string>();
  for (const r of ECONOMY_ASSETS.crafting.recipes) {
    if (rIds.has(r.id)) throw bad(`crafting.recipes ${r.id} 重复`);
    rIds.add(r.id);
    if (r.inputKind === "herb" && !herbIds.has(r.inputId)) throw bad(`crafting.recipes ${r.id} 原料灵草 ${r.inputId} 不存在`);
    if (r.inputCount < 1 || r.outputCount < 1 || r.sellPrice < 1) throw bad(`crafting.recipes ${r.id} 数量/售价须为正`);
  }
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  for (const id of ECONOMY_ASSETS.gather.locationIds) if (!locIds.has(id)) throw bad(`gather 地点 ${id} 不存在`);
  const g = ECONOMY_ASSETS.gather;
  if (g.mineStonesMax < g.mineStonesMin || g.decayFloorPct < 1 || g.decayFloorPct > 100) throw bad("gather 参数不合");
}
/** 第 41 批：灵田经营等级定义（越界返回 undefined）。 */
export function farmLevelDef(level: number): FarmLevelDef | undefined {
  return ECONOMY_ASSETS.farm.levels.find((l) => l.level === level);
}
/** 第 41 批：商铺等级定义（越界返回 undefined）。 */
export function shopLevelDef(level: number): ShopLevelDef | undefined {
  return ECONOMY_ASSETS.shop.levels.find((l) => l.level === level);
}
/** 第 41 批：加工配方定义。 */
export function processRecipeById(id: string): ProcessRecipeDef | undefined {
  return ECONOMY_ASSETS.crafting.recipes.find((r) => r.id === id);
}

// 第 42 批：洞府经营配置表（U-279 灵脉分层 / U-280 独立空间 /
// U-281 资源转化 / U-282 产材料与聚灵阵成长加速 / U-283 离线
// 修为）。数值只进本表；月结产材料在 state.settleCaveRealm、
// 离线修为在 state.syncCaveOffline（读档对齐）、灵脉加成在
// state.cultivationZonesOf 的洞天福地区、成长加速在 state.
// gainTechniqueProficiency。
const caveRealmSchema = z.strictObject({
  vein: z.strictObject({
    baseCapTier: num,
    tiers: z.array(z.strictObject({ tier: num, name: str, costStones: num, oreId: str, oreCount: num, cultPct: num })).min(1),
  }),
  space: z.strictObject({
    levels: z.array(z.strictObject({ level: num, name: str, costStones: num, oreId: str, oreCount: num })).min(1),
    yieldBonusPctPerLevel: num, offlineCapBonusHoursPerLevel: num,
  }),
  convert: z.strictObject({
    cycleMonths: num, maxItems: num,
    oreStonesBase: num, oreStonesPerTier: num, oreCultBase: num, oreCultPerTier: num,
    boneStones: num, boneCult: num, veinRateBonusPctPerLevel: num,
  }),
  produce: z.strictObject({ cycleMonths: num, oreCount: num, herbId: str, herbCount: num }),
  arrayGrowth: z.strictObject({ techGrowthPctPerCaveLevel: num }),
  offline: z.strictObject({ cultPerHourBase: num, cultPerHourPerVeinLevel: num, minMinutes: num, capHoursBase: num }),
});
export type CaveRealmDef = z.infer<typeof caveRealmSchema>;
export type CaveVeinTierDef = CaveRealmDef["vein"]["tiers"][number];
export type CaveSpaceLevelDef = CaveRealmDef["space"]["levels"][number];
export const CAVE_REALM: CaveRealmDef = load("cave-realm.json", caveRealmSchema, caveRealmJson);
{
  const bad = (why: string) => new Error(`cave-realm.json: ${why}`);
  const oreIds = new Set(FORGE.tiers.map((t) => t.id));
  const veinTiers = CAVE_REALM.vein.tiers;
  for (let i = 0; i < veinTiers.length; i++) {
    if (veinTiers[i]!.tier !== i + 1) throw bad("vein.tiers 须自 1 起连续");
    if (!oreIds.has(veinTiers[i]!.oreId)) throw bad(`vein.tiers ${veinTiers[i]!.tier} 材料矿石 ${veinTiers[i]!.oreId} 不存在`);
    if (i > 0 && (veinTiers[i]!.costStones <= veinTiers[i - 1]!.costStones || veinTiers[i]!.cultPct <= veinTiers[i - 1]!.cultPct)) throw bad("vein.tiers 价目与修炼加成须逐级递增");
  }
  if (CAVE_REALM.vein.baseCapTier < 1 || CAVE_REALM.vein.baseCapTier > veinTiers.length) throw bad("vein.baseCapTier 须落在灵脉层数内");
  const spaceLv = CAVE_REALM.space.levels;
  for (let i = 0; i < spaceLv.length; i++) {
    if (spaceLv[i]!.level !== i + 1) throw bad("space.levels 须自 1 起连续");
    if (!oreIds.has(spaceLv[i]!.oreId)) throw bad(`space.levels ${spaceLv[i]!.level} 材料矿石 ${spaceLv[i]!.oreId} 不存在`);
    if (i > 0 && spaceLv[i]!.costStones <= spaceLv[i - 1]!.costStones) throw bad("space.levels 价目须逐级递增");
  }
  if (CAVE_REALM.vein.baseCapTier + spaceLv.length < veinTiers.length) throw bad("空间满级时灵脉上限须能抵达最高层（baseCapTier + 空间等级数 < 灵脉层数，顶层灵脉永不可及）");
  const cv = CAVE_REALM.convert;
  if (cv.cycleMonths < 1 || cv.maxItems < 1 || cv.boneStones < 1 || cv.boneCult < 1) throw bad("convert 参数不合");
  if (!HERB_GARDEN.herbs.some((h) => h.id === CAVE_REALM.produce.herbId)) throw bad(`produce.herbId ${CAVE_REALM.produce.herbId} 在灵药表里不存在`);
  if (CAVE_REALM.produce.cycleMonths < 1) throw bad("produce.cycleMonths 须为正");
  const off = CAVE_REALM.offline;
  if (off.cultPerHourBase < 1 || off.minMinutes < 1 || off.capHoursBase < 1) throw bad("offline 参数不合");
}
/** 第 42 批：灵脉层定义（越界返回 undefined）。 */
export function caveVeinTierDef(tier: number): CaveVeinTierDef | undefined {
  return CAVE_REALM.vein.tiers.find((t) => t.tier === tier);
}
/** 第 42 批：洞府空间等级定义（越界返回 undefined）。 */
export function caveSpaceLevelDef(level: number): CaveSpaceLevelDef | undefined {
  return CAVE_REALM.space.levels.find((l) => l.level === level);
}
/** 第 42 批：当前空间等级下的灵脉可升上限层。 */
export function caveVeinCapTier(spaceLevel: number): number {
  return Math.min(CAVE_REALM.vein.tiers.length, CAVE_REALM.vein.baseCapTier + Math.max(0, spaceLevel));
}
/** 第 42 批：转化材料清单一项（ores 通道：锻造矿石按阶计价、宝骨按件计价）。 */
export interface CaveConvertItemDef { id: string; name: string; kind: "ore" | "bone"; stonesValue: number; cultValue: number }
export function caveConvertItems(): CaveConvertItemDef[] {
  const cv = CAVE_REALM.convert;
  const items: CaveConvertItemDef[] = FORGE.tiers.map((t) => ({
    id: t.id, name: t.name, kind: "ore" as const,
    stonesValue: cv.oreStonesBase + cv.oreStonesPerTier * (t.tier - 1),
    cultValue: cv.oreCultBase + cv.oreCultPerTier * (t.tier - 1),
  }));
  for (const s of HUNT_BEASTS.species) {
    items.push({ id: s.boneId, name: s.boneName, kind: "bone" as const, stonesValue: cv.boneStones, cultValue: cv.boneCult });
  }
  return items;
}
export function caveConvertItemById(id: string): CaveConvertItemDef | undefined {
  return caveConvertItems().find((i) => i.id === id);
}

// 第 43 批：交易/钱庄/赌坊配置表（U-291 交易坊 / U-292 万宝楼
// 拍卖 / U-293 自由摆摊 / U-294 钱庄活期 / U-295 钱庄定期 /
// U-296 转账 / U-297 赌坊 / U-298 赌石切源 / U-299 集市议价 /
// U-300 跨界以物易物）。数值只进本表；月结（挂单成交/到期、
// 拍卖结算、活期利息）在 state.settleTradeBank；可交易物清单
// 与参考价由下方 tradeTradableItems/tradeRefValue 按既有各表
// （灵药/丹药/锻造矿石与宝骨/灵鱼/加工成品）现算，不另立价目。
const tradeChanceBand = z.strictObject({ maxRatioPct: num, pct: num });
const tradeItemRef = z.strictObject({ itemKind: str, itemId: str, count: num });
const tradeBankSchema = z.strictObject({
  hall: z.strictObject({ maxListings: num, feePct: num, shelfMonths: num, chanceBands: z.array(tradeChanceBand).min(1) }),
  stall: z.strictObject({ chanceBands: z.array(tradeChanceBand).min(1) }),
  auction: z.strictObject({
    feePct: num, periodMonths: num, startMinPct: num, startMaxPct: num, npcMinPct: num, npcMaxPct: num,
    lots: z.array(tradeItemRef).min(1),
  }),
  bank: z.strictObject({ demandAnnualPct: num, fixedAnnualPct: num, fixedMinYears: num, fixedMaxYears: num, transferCap: num, transferFeePct: num }),
  gamble: z.strictObject({
    minBet: num, maxBet: num, monthCap: num,
    games: z.array(z.strictObject({ id: str, name: str, winPct: num, payoutPct: num })).min(1),
  }),
  gstone: z.strictObject({
    identifyBonusPerSense: num, identifyBonusCap: num, rareDc: num, commonDc: num, commonRewardPct: num, rareRewardPct: num,
    stones: z.array(z.strictObject({ id: str, name: str, price: num })).min(1),
  }),
  haggle: z.strictObject({ dc: num, bonusPerSense: num, bonusCap: num, successPct: num, failPct: num }),
  barter: z.strictObject({
    favorBonusPerTrade: num, favorBonusCap: num, highDc: num, midDc: num, highMultPct: num, lowMultPct: num,
    parties: z.array(z.strictObject({
      id: str, name: str, locationId: str,
      offers: z.array(z.strictObject({ giveKind: str, giveId: z.string(), giveCount: num, getKind: str, getId: z.string(), getCount: num })).min(1),
    })).min(1),
  }),
});
export type TradeBankDef = z.infer<typeof tradeBankSchema>;
export type TradeGambleGameDef = TradeBankDef["gamble"]["games"][number];
export type TradeBarterPartyDef = TradeBankDef["barter"]["parties"][number];
export const TRADE_BANK: TradeBankDef = load("trade-bank.json", tradeBankSchema, tradeBankJson);
/** 第 43 批：可交易物一项（itemKind 通道 + itemId + 名称 + 参考价——参考价取既有各表的基准售价，定价比率以此为准）。 */
export interface TradeItemDef { itemKind: "herb" | "pill" | "ore" | "fish" | "goods"; itemId: string; name: string; refValue: number }
export function tradeTradableItems(): TradeItemDef[] {
  const items: TradeItemDef[] = [];
  for (const h of HERB_GARDEN.herbs) items.push({ itemKind: "herb", itemId: h.id, name: h.name, refValue: h.sellBase });
  for (const k of ["heal", "cult", "brk"] as const) items.push({ itemKind: "pill", itemId: k, name: SHOP[k].name, refValue: SHOP[k].base });
  for (const ci of caveConvertItems()) items.push({ itemKind: "ore", itemId: ci.id, name: ci.name, refValue: ci.kind === "ore" ? (FORGE.tiers.find((t) => t.id === ci.id)?.buyPrice ?? ci.stonesValue) : ci.stonesValue });
  items.push({ itemKind: "fish", itemId: "fish", name: "灵鱼", refValue: ECONOMY_ASSETS.fish.sellPerFish });
  for (const r of ECONOMY_ASSETS.crafting.recipes) items.push({ itemKind: "goods", itemId: r.id, name: r.name, refValue: r.sellPrice });
  return items;
}
export function tradeItemDef(itemKind: string, itemId: string): TradeItemDef | undefined {
  return tradeTradableItems().find((i) => i.itemKind === itemKind && i.itemId === itemId);
}
/** 第 43 批：参考价（未知物返回 0）。 */
export function tradeRefValue(itemKind: string, itemId: string): number {
  return tradeItemDef(itemKind, itemId)?.refValue ?? 0;
}
/** 第 43 批：按定价比率查成交概率档（bands 须按 maxRatioPct 升序、末档兜底）。 */
export function tradeChancePct(bands: TradeBankDef["hall"]["chanceBands"], price: number, refValue: number): number {
  const ratioPct = refValue > 0 ? Math.floor(price * 100 / refValue) : 100000;
  for (const b of bands) if (ratioPct <= b.maxRatioPct) return b.pct;
  return bands[bands.length - 1]?.pct ?? 0;
}
/** 第 43 批：以物易物交易方（未知返回 undefined）。 */
export function barterPartyById(id: string): TradeBarterPartyDef | undefined {
  return TRADE_BANK.barter.parties.find((p) => p.id === id);
}
{
  const bad = (why: string) => new Error(`trade-bank.json: ${why}`);
  const tb = TRADE_BANK;
  if (tb.hall.maxListings < 1 || tb.hall.shelfMonths < 1 || tb.hall.feePct < 0 || tb.hall.feePct >= 100) throw bad("hall 参数不合");
  for (const bands of [tb.hall.chanceBands, tb.stall.chanceBands]) {
    for (let i = 0; i < bands.length; i++) {
      if (bands[i]!.pct < 0 || bands[i]!.pct > 100) throw bad("成交概率档须落在 0–100");
      if (i > 0 && bands[i]!.maxRatioPct <= bands[i - 1]!.maxRatioPct) throw bad("成交概率档 maxRatioPct 须升序");
      if (i > 0 && bands[i]!.pct > bands[i - 1]!.pct) throw bad("定价越高成交概率不得越高");
    }
  }
  if (tb.auction.periodMonths < 1 || tb.auction.startMinPct < 1 || tb.auction.startMaxPct < tb.auction.startMinPct || tb.auction.npcMaxPct < tb.auction.npcMinPct) throw bad("auction 参数不合");
  for (const lot of tb.auction.lots) {
    if (!tradeItemDef(lot.itemKind, lot.itemId)) throw bad(`auction.lots 拍品 ${lot.itemKind}:${lot.itemId} 不在可交易物清单`);
    if (lot.count < 1) throw bad("auction.lots count 须为正");
  }
  if (tb.bank.demandAnnualPct <= 0 || tb.bank.fixedAnnualPct <= tb.bank.demandAnnualPct) throw bad("定期利率须高于活期（计划原文：定期利率高、活期 0.1%）");
  if (tb.bank.fixedMinYears < 1 || tb.bank.fixedMaxYears < tb.bank.fixedMinYears || tb.bank.transferCap < 1) throw bad("bank 参数不合");
  if (tb.gamble.minBet < 1 || tb.gamble.maxBet < tb.gamble.minBet || tb.gamble.monthCap < tb.gamble.minBet) throw bad("gamble 参数不合");
  for (const g of tb.gamble.games) {
    if (g.winPct <= 0 || g.winPct >= 100 || g.payoutPct <= 100) throw bad(`gamble.games ${g.id} 参数不合`);
    if (g.winPct * g.payoutPct >= 100 * 100) throw bad(`gamble.games ${g.id} 期望收益须小于 1（防赌坊成为最优刷钱路线）`);
  }
  if (tb.gstone.commonDc < 1 || tb.gstone.rareDc <= tb.gstone.commonDc || tb.gstone.rareDc > 150 + tb.gstone.identifyBonusCap) throw bad("gstone 分档阈值不合");
  for (const s of tb.gstone.stones) if (s.price < 1) throw bad("gstone.stones 价须为正");
  if (tb.haggle.dc < 1 || tb.haggle.dc > 150 || tb.haggle.successPct <= 100 || tb.haggle.failPct >= 100 || tb.haggle.failPct < 1) throw bad("haggle 参数不合");
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  for (const p of tb.barter.parties) {
    if (!locIds.has(p.locationId)) throw bad(`barter.parties ${p.id} 地点 ${p.locationId} 不存在`);
    for (const o of p.offers) {
      if (o.giveKind !== "cult" && !tradeItemDef(o.giveKind, o.giveId)) throw bad(`barter.parties ${p.id} 给付物 ${o.giveKind}:${o.giveId} 不在可交易物清单`);
      if (o.getKind !== "cult" && !tradeItemDef(o.getKind, o.getId)) throw bad(`barter.parties ${p.id} 所得物 ${o.getKind}:${o.getId} 不在可交易物清单`);
      if (o.giveCount < 1 || o.getCount < 1) throw bad("barter offers 数量须为正");
    }
  }
}

// 第 44 批：灵石经济尾段配置表（U-301 坊市经营·黑河坊 /
// U-307 探索商店·休息点兑换 / U-308 宗门贡献兑换丹方炼器方 /
// U-313 灵石贸易外交筹码 / U-314 宗门月度灵石预算取舍 /
// U-319 轮回费用标价 / U-320 转生资本目标）。数值只进本表；
// 月结（坊市租金/月度预算）在 state.settleMarketHall；兑换比
// 率按地点浮动（locationRates，未列地点走 defaultRatePct）。
const marketHallSchema = z.strictObject({
  hall: z.strictObject({
    name: str, prestigePerStall: num,
    levels: z.array(z.strictObject({ level: num, cost: num, baseStalls: num, rentPerStall: num })).min(1),
  }),
  exchange: z.strictObject({
    defaultRatePct: num,
    locationRates: z.array(z.strictObject({ locationId: str, pct: num })),
    packs: z.array(z.strictObject({
      id: str, name: str, kind: z.enum(["stonesToHp", "hpToStones", "stonesToCult"]),
      costStones: num, hpCost: num, hpGain: num, stonesGain: num, cultGain: num,
    })).min(1),
  }),
  recipes: z.strictObject({
    items: z.array(z.strictObject({ id: str, name: str, craftKind: z.string(), contribCost: num, profGain: num })).min(1),
  }),
  diplomacy: z.strictObject({ influenceStonesPerStep: num, influenceGainPerStep: num, intelCost: num, supportStonesPerStep: num, supportContribPerStep: num }),
  budget: z.strictObject({ monthlyCap: num, cultNum: num, cultDen: num, contribNum: num, contribDen: num, auraNum: num, auraDen: num }),
  fee: z.strictObject({ reincarnationFee: num }),
  capital: z.strictObject({ target: num, legacyReward: num }),
});
export type MarketHallDef = z.infer<typeof marketHallSchema>;
export type MarketHallLevelDef = MarketHallDef["hall"]["levels"][number];
export type ExchangePackDef = MarketHallDef["exchange"]["packs"][number];
export type RecipeExchangeDef = MarketHallDef["recipes"]["items"][number];
export const MARKET_HALL: MarketHallDef = load("market-hall.json", marketHallSchema, marketHallJson);
/** 第 44 批 U-301：黑河坊某等级定义（0 = 未建）。 */
export function hallLevelDef(level: number): MarketHallLevelDef | undefined {
  return MARKET_HALL.hall.levels.find((l) => l.level === level);
}
/** 第 44 批 U-301：摊位数 = 基础摊位 + 宗门声望每 prestigePerStall 添 1 摊（声望高则摊位多，计划原文）。 */
export function hallStallsFor(level: number, prestige: number): number {
  const def = hallLevelDef(level);
  if (!def) return 0;
  return def.baseStalls + Math.floor(Math.max(0, prestige) / MARKET_HALL.hall.prestigePerStall);
}
/** 第 44 批 U-307：某地点的兑换比率（未列地点走缺省 100%）。 */
export function exchangeRatePctFor(locationId: string): number {
  return MARKET_HALL.exchange.locationRates.find((r) => r.locationId === locationId)?.pct ?? MARKET_HALL.exchange.defaultRatePct;
}
export function exchangePackById(id: string): ExchangePackDef | undefined {
  return MARKET_HALL.exchange.packs.find((p) => p.id === id);
}
export function recipeExchangeById(id: string): RecipeExchangeDef | undefined {
  return MARKET_HALL.recipes.items.find((i) => i.id === id);
}
{
  const bad = (why: string) => new Error(`market-hall.json: ${why}`);
  const mh = MARKET_HALL;
  const lv = mh.hall.levels;
  for (let i = 0; i < lv.length; i++) {
    if (lv[i]!.level !== i + 1) throw bad("hall.levels 等级须自 1 起连续");
    if (lv[i]!.cost < 1 || lv[i]!.baseStalls < 1 || lv[i]!.rentPerStall < 1) throw bad("hall.levels 价目/摊位/租金须为正");
    if (i > 0 && (lv[i]!.cost <= lv[i - 1]!.cost || lv[i]!.baseStalls < lv[i - 1]!.baseStalls || lv[i]!.rentPerStall < lv[i - 1]!.rentPerStall)) throw bad("hall.levels 价目/摊位/租金须随等级不降");
  }
  if (mh.hall.prestigePerStall < 1) throw bad("hall.prestigePerStall 须为正");
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  for (const r of mh.exchange.locationRates) {
    if (!locIds.has(r.locationId)) throw bad(`exchange.locationRates 地点 ${r.locationId} 不存在`);
    if (r.pct < 1) throw bad("exchange.locationRates 比率须为正");
  }
  if (mh.exchange.defaultRatePct < 1) throw bad("exchange.defaultRatePct 须为正");
  for (const p of mh.exchange.packs) {
    if (p.kind === "stonesToHp" && (p.costStones < 1 || p.hpGain < 1)) throw bad(`exchange.packs ${p.id} 灵石换气血参数不合`);
    if (p.kind === "hpToStones" && (p.hpCost < 1 || p.stonesGain < 1)) throw bad(`exchange.packs ${p.id} 气血换灵石参数不合`);
    if (p.kind === "stonesToCult" && (p.costStones < 1 || p.cultGain < 1)) throw bad(`exchange.packs ${p.id} 灵石换修为参数不合`);
    // 兑换不得套利：气血换石的得石须低于灵石换气血的等值成本（两包同量纲粗验）。
  }
  const tonic = mh.exchange.packs.find((p) => p.kind === "stonesToHp");
  const blood = mh.exchange.packs.find((p) => p.kind === "hpToStones");
  if (tonic && blood && blood.stonesGain * tonic.hpGain >= tonic.costStones * blood.hpCost) throw bad("exchange 气血↔灵石两包之间不得存在套利环");
  for (const it of mh.recipes.items) {
    if (it.contribCost < 1) throw bad(`recipes.items ${it.id} 贡献价须为正`);
    if (it.craftKind !== "" && !(it.craftKind in CRAFT_SKILLS.kinds)) throw bad(`recipes.items ${it.id} 的 craftKind ${it.craftKind} 不是副职 id`);
    if (it.craftKind !== "" && it.profGain < 1) throw bad(`recipes.items ${it.id} 有配方门类时熟练加成须为正`);
  }
  if (mh.diplomacy.influenceStonesPerStep < 1 || mh.diplomacy.influenceGainPerStep < 1 || mh.diplomacy.intelCost < 1 || mh.diplomacy.supportStonesPerStep < 1 || mh.diplomacy.supportContribPerStep < 1) throw bad("diplomacy 参数须为正");
  if (mh.budget.monthlyCap < 1 || mh.budget.cultDen < 1 || mh.budget.contribDen < 1 || mh.budget.auraDen < 1) throw bad("budget 参数不合");
  if (mh.fee.reincarnationFee < 0) throw bad("fee.reincarnationFee 不得为负");
  if (mh.capital.target < 1 || mh.capital.legacyReward < 1) throw bad("capital 参数须为正");
}

// 第 45 批：副货币三件套 + 跌落开局 + 成就点配置表（U-315
// 气运/国库兑换 / U-316 神位俸禄香火 / U-317 情绪·声望副货
// 币 / U-318 轮回跌落开局事件 / U-321 成就点兑换传承点）。
// 数值只进本表；入账钩子与月结在 state.ts（gainLuck /
// gainFame / settleSubCurrencies / syncAchievements），柜台动
// 作在 actions-batch45.ts，U-318 掷定在 actions-life 轮回落定。
const subCurrenciesSchema = z.strictObject({
  luck: z.strictObject({
    fightWin: num, breakthrough: num, sectMonthlyPerRankIdx: num,
    tributeStonesPerLuck: num, tributeMonthlyLuckCap: num,
    exchange: z.array(z.strictObject({
      id: str, name: str, kind: z.enum(["stones", "ore", "herb", "technique", "artifact"]),
      cost: num, stones: num, count: num, oreId: z.string(), herbId: z.string(),
      techId: z.string(), artifactId: z.string(), fallbackStones: num, text: str,
    })).min(1),
  }),
  god: z.strictObject({
    locationId: str, discipleIncensePer: num, discipleIncenseCap: num,
    tiers: z.array(z.strictObject({ rank: num, name: str, minRealmIdx: num, minKarma: num, stipendStones: num, incensePerMonth: num })).min(1),
    exchange: z.array(z.strictObject({
      id: str, name: str, kind: z.enum(["cult", "pillHeal", "stones", "lifespan"]),
      cost: num, cult: num, count: num, stones: num, years: num, text: str,
    })).min(1),
  }),
  fame: z.strictObject({
    fightWin: num, upsetBonus: num, upsetTier: num, commissionClaim: num, questClaim: num, monthlyCap: num,
    exchange: z.array(z.strictObject({
      id: str, name: str, kind: z.enum(["intel", "cult", "herb", "prestige"]),
      cost: num, count: num, cult: num, herbId: z.string(), prestige: num, text: str,
    })).min(1),
  }),
  fallOpen: z.strictObject({ minPrevRealmIdx: num, chancePct: num, wageMult: num }),
  achievements: z.strictObject({
    exchangeRate: num,
    list: z.array(z.strictObject({
      id: str, name: str, desc: str, metric: str, key: z.string(), min: num, points: num,
    })).min(40),
  }),
});
export type SubCurrenciesDef = z.infer<typeof subCurrenciesSchema>;
export type LuckExchangeDef = SubCurrenciesDef["luck"]["exchange"][number];
export type GodTierDef = SubCurrenciesDef["god"]["tiers"][number];
export type GodExchangeDef = SubCurrenciesDef["god"]["exchange"][number];
export type FameExchangeDef = SubCurrenciesDef["fame"]["exchange"][number];
export type AchievementDef = SubCurrenciesDef["achievements"]["list"][number];
export const SUB_CURRENCIES: SubCurrenciesDef = load("sub-currencies.json", subCurrenciesSchema, subCurrenciesJson);
export function luckExchangeById(id: string): LuckExchangeDef | undefined {
  return SUB_CURRENCIES.luck.exchange.find((i) => i.id === id);
}
export function godTierDef(rank: number): GodTierDef | undefined {
  return SUB_CURRENCIES.god.tiers.find((t) => t.rank === rank);
}
export function godExchangeById(id: string): GodExchangeDef | undefined {
  return SUB_CURRENCIES.god.exchange.find((i) => i.id === id);
}
export function fameExchangeById(id: string): FameExchangeDef | undefined {
  return SUB_CURRENCIES.fame.exchange.find((i) => i.id === id);
}
export function achievementById(id: string): AchievementDef | undefined {
  return SUB_CURRENCIES.achievements.list.find((a) => a.id === id);
}
{
  const bad = (why: string) => new Error(`sub-currencies.json: ${why}`);
  const sc = SUB_CURRENCIES;
  const oreIds = new Set(FORGE.tiers.map((t) => t.id));
  for (const it of sc.luck.exchange) {
    if (it.cost < 1) throw bad(`luck.exchange ${it.id} 气运价须为正`);
    if (it.kind === "stones" && it.stones < 1) throw bad(`luck.exchange ${it.id} 灵石量须为正`);
    if (it.kind === "ore" && (!oreIds.has(it.oreId) || it.count < 1)) throw bad(`luck.exchange ${it.id} 矿石引用不合`);
    if (it.kind === "herb" && (!herbById(it.herbId) || it.count < 1)) throw bad(`luck.exchange ${it.id} 灵草引用不合`);
    if (it.kind === "technique" && !TECHNIQUES.some((t) => t.id === it.techId)) throw bad(`luck.exchange ${it.id} 功法 ${it.techId} 不存在`);
    if (it.kind === "artifact" && !ARTIFACTS.some((a) => a.id === it.artifactId)) throw bad(`luck.exchange ${it.id} 法宝 ${it.artifactId} 不存在`);
    if (it.kind === "artifact" && it.fallbackStones < 1) throw bad(`luck.exchange ${it.id} 法宝折石须为正`);
  }
  if (sc.luck.fightWin < 0 || sc.luck.breakthrough < 0 || sc.luck.sectMonthlyPerRankIdx < 0) throw bad("luck 入账参数不得为负");
  if (sc.luck.tributeStonesPerLuck < 1 || sc.luck.tributeMonthlyLuckCap < 1) throw bad("luck 纳贡参数须为正");
  // 纳贡不得套利：换 1 点气运的灵石成本须高于国库拨石每点气运的得石。
  const stonesPack = sc.luck.exchange.find((i) => i.kind === "stones");
  if (stonesPack && stonesPack.stones / stonesPack.cost >= sc.luck.tributeStonesPerLuck) throw bad("luck 纳贡与国库拨石之间不得存在套利环");
  if (!LOCATIONS.some((l) => l.id === sc.god.locationId)) throw bad(`god.locationId ${sc.god.locationId} 不存在`);
  const gt = sc.god.tiers;
  for (let i = 0; i < gt.length; i++) {
    if (gt[i]!.rank !== i + 1) throw bad("god.tiers 神位须自 1 起连续");
    if (gt[i]!.stipendStones < 1 || gt[i]!.incensePerMonth < 1) throw bad("god.tiers 俸禄/香火须为正");
    if (i > 0 && (gt[i]!.minRealmIdx < gt[i - 1]!.minRealmIdx || gt[i]!.minKarma < gt[i - 1]!.minKarma || gt[i]!.stipendStones <= gt[i - 1]!.stipendStones)) throw bad("god.tiers 门槛与俸禄须随神位不降");
  }
  for (const it of sc.god.exchange) {
    if (it.cost < 1) throw bad(`god.exchange ${it.id} 香火价须为正`);
    if (it.kind === "cult" && it.cult < 1) throw bad(`god.exchange ${it.id} 修为量须为正`);
    if (it.kind === "pillHeal" && it.count < 1) throw bad(`god.exchange ${it.id} 丹药量须为正`);
    if (it.kind === "stones" && it.stones < 1) throw bad(`god.exchange ${it.id} 灵石量须为正`);
    if (it.kind === "lifespan" && it.years < 1) throw bad(`god.exchange ${it.id} 延寿年数须为正`);
  }
  if (sc.fame.fightWin < 0 || sc.fame.upsetBonus < 0 || sc.fame.commissionClaim < 0 || sc.fame.questClaim < 0 || sc.fame.monthlyCap < 1) throw bad("fame 入账参数不合（获取面须为行为清单内的非负值、月封顶为正）");
  for (const it of sc.fame.exchange) {
    if (it.cost < 1) throw bad(`fame.exchange ${it.id} 名望价须为正`);
    if (it.kind === "herb" && !herbById(it.herbId)) throw bad(`fame.exchange ${it.id} 灵草引用不合`);
    if (it.kind === "intel" && it.count < 1) throw bad(`fame.exchange ${it.id} 情报量须为正`);
    if (it.kind === "cult" && it.cult < 1) throw bad(`fame.exchange ${it.id} 修为量须为正`);
    if (it.kind === "prestige" && it.prestige < 1) throw bad(`fame.exchange ${it.id} 声望量须为正`);
  }
  if (sc.fallOpen.minPrevRealmIdx < 0 || sc.fallOpen.chancePct < 1 || sc.fallOpen.chancePct > 100 || sc.fallOpen.wageMult < 1) throw bad("fallOpen 参数不合");
  if (sc.achievements.exchangeRate < 1) throw bad("achievements.exchangeRate 须为正");
  const ACH_METRICS = new Set(["realm", "cult", "age", "karma", "karmaNeg", "stones", "craftUses", "craftKind", "mastered", "disciples", "quests", "commissions", "timed", "relations", "bond", "contrib", "cave", "depth", "breakFails", "sparWins", "gamble", "codex", "godRank", "hall", "luck", "fame", "fallOpen", "capital", "shardsLife", "talentsSeen", "lives", "deathKind"]);
  const seenAch = new Set<string>();
  for (const a of sc.achievements.list) {
    if (seenAch.has(a.id)) throw bad(`achievements ${a.id} id 重复`);
    seenAch.add(a.id);
    if (!ACH_METRICS.has(a.metric)) throw bad(`achievements ${a.id} 的 metric ${a.metric} 不在已知度量内`);
    if (a.points < 1) throw bad(`achievements ${a.id} 成就点须为正`);
    if (a.metric === "craftKind" && !(a.key in CRAFT_SKILLS.kinds)) throw bad(`achievements ${a.id} 的 key ${a.key} 不是副职 id`);
    // 第 61 批 U-560：死法成就的 key 必须是 life-summary 的死因分类键（结算时按 lifeCauseKindOf 对账）。
    if (a.metric === "deathKind" && !LIFE_SUMMARY.causeKinds.some((k) => k.key === a.key)) throw bad(`achievements ${a.id} 的 deathKind key ${a.key} 不是死因分类键`);
  }
}

// 第 46 批：斗法构筑配置表（U-339 丹田拼图 / U-334 流派
// 克制 / U-330 法宝套装 / U-336 境界卡池 / U-338 经脉内功 /
// U-335 道友助战 / U-337 神仙组合 / U-332 通天塔）。数值只
// 进本表；结算钩子在 state.ts（combatBuildOf / resolveFight），
// 柜台动作在 actions-batch46.ts。
const combatBuildSchema = z.strictObject({
  dantian: z.strictObject({
    gridsByRealmIdx: z.array(num).min(1),
    gradeGrids: z.record(z.string(), num),
    schoolByTech: z.record(z.string(), str),
  }),
  schools: z.strictObject({
    beats: z.record(z.string(), str),
    counterBonus: num, counteredPenalty: num,
    enemySchoolById: z.record(z.string(), str), defaultEnemySchool: str,
  }),
  sets: z.array(z.strictObject({
    id: str, name: str, techIds: z.array(str), artifactIds: z.array(str), comboName: str,
    tiers: z.array(z.strictObject({ count: num, bonus: num, comboRewardPct: num })).min(1),
  })).min(1),
  cards: z.array(z.strictObject({
    id: str, name: str, unlockRealmIdx: num, bonus: num, winStonesPct: num, dmgReducePct: num, desc: str,
  })).min(1),
  meridians: z.array(z.strictObject({ id: str, name: str, reqRealmIdx: num, bonus: num })).min(1),
  meridianRisk: z.strictObject({ injuryChancePct: num, injuryMonths: num, injuryPenalty: num }),
  assist: z.strictObject({
    tiers: z.array(z.strictObject({ minBond: num, chancePct: num, powerPct: num })).min(1),
    powerBase: num, powerPerRealm: num, bonusCap: num, cooldownMonths: num, failBondLoss: num,
  }),
  combos: z.array(z.strictObject({
    id: str, name: str, npcIds: z.array(str).min(2), minBond: num, bonus: num, skillName: str, skillStones: num,
  })),
  tower: z.strictObject({
    guardNames: z.array(str).min(1), mightBase: num, mightPerFloor: num, tierPerFloors: num, tierCap: num,
    rewardBands: z.array(z.strictObject({ minFloor: num, stones: num, cult: num })).min(1),
  }),
  // 第 47 批：斗法进阶——U-344 法宝固有词条 / U-343 Boss
  // 分层 / U-345 双流派技能 / U-346 六属性配点 / U-348 流
  // 派即卡组 / U-350 法宝符文神通搭配 / U-351 器灵器魂。
  artifactTags: z.record(z.string(), z.array(z.strictObject({ name: str, school: str })).min(1)),
  bosses: z.strictObject({
    tiers: z.array(z.strictObject({
      id: str, name: str, reqRealmIdx: num, cooldownMonths: num, tierAdd: num,
      mightBase: num, mightPerRealm: num, rewardStones: num, rewardCult: num, needsAssist: z.boolean(), desc: str,
    })).min(1),
  }),
  dualSkills: z.strictObject({
    slotsByRealmIdx: z.array(num).min(1), synergyBonus: num,
    skills: z.array(z.strictObject({ id: str, name: str, school: str, bonus: num, desc: str })).min(1),
  }),
  sixAttrs: z.strictObject({
    pointsByRealmIdx: z.array(num).min(1), bonusCap: num, reduceCap: num, stonesCap: num, cultCap: num,
    attrs: z.array(z.strictObject({ id: str, name: str, kind: str, weight: num, desc: str })).min(1),
  }),
  decks: z.strictObject({
    drawCount: num, mainCards: num, auxCards: num,
    mainSchools: z.array(z.strictObject({
      id: str, name: str, beats: str, losesTo: str,
      cards: z.array(z.strictObject({ name: str, bonus: num })).min(1),
    })).min(1),
    auxSchools: z.array(z.strictObject({ id: str, name: str, kind: str, value: num, desc: str })).min(1),
  }),
  loadout: z.strictObject({
    runes: z.array(z.strictObject({ id: str, name: str, bonus: num, winStonesPct: num, desc: str })).min(1),
    shentongs: z.array(z.strictObject({ id: str, name: str, bonus: num, winStonesPct: num, desc: str })).min(1),
    links: z.array(z.strictObject({ artifactId: str, runeId: str, shentongId: str, name: str, bonus: num, winStonesPct: num, desc: str })),
  }),
  spirit: z.strictObject({
    awakenCostStones: num, awakenDc: num, triggerChancePct: num, triggerBonus: num,
    soulMaxLevel: num, soulPerLevel: num, temperOreId: str, temperOrePerLevel: num, temperStonesPerLevel: num,
  }),
  // 第 48 批：斗法宿命——U-365 宿敌 / U-352 宿命之战 /
  // U-354 连锁词条 / U-356 词条拼装 / U-357 以命换能 /
  // U-358 九剑夺宝 / U-362 非战斗分支 / U-368 胜利反噬。
  fate: z.strictObject({
    nemesis: z.strictObject({ hatePerWin: num, hatePerLoss: num, rewardStones: num, rewardCult: num, mainlineWins: num, mightBase: num, mightPerRealm: num, tierAdd: num }),
    destiny: z.strictObject({ triggerAgePct: num, warnYearsBefore: num, rewardStones: num, rewardCult: num, tierAdd: num, mightAdd: num }),
    chains: z.array(z.strictObject({ id: str, name: str, needs: z.array(str).min(2), bonus: num, desc: str })).min(5),
    assembly: z.strictObject({
      carriers: z.array(z.strictObject({ id: str, name: str, bonus: num, desc: str })).min(1),
      cores: z.array(z.strictObject({ id: str, name: str, bonus: num, desc: str })).min(1),
      mods: z.array(z.strictObject({ id: str, name: str, bonus: num, desc: str })).min(1),
      synergies: z.array(z.strictObject({ carrierId: str, coreId: str, modId: str, name: str, bonus: num, desc: str })),
    }),
    lifeTrade: z.strictObject({ costsByTier: z.array(num).min(1), bonus: num, dmgReducePct: num, abilityName: str }),
    treasure: z.strictObject({
      entryFee: num, cooldownMonths: num, opponentCount: num, opponentMightBase: num, opponentMightStep: num,
      ranks: z.array(z.strictObject({ rank: num, stones: num, cult: num })).min(1),
    }),
    parley: z.strictObject({ talkCostStones: num, talkDc: num, talkRewardStones: num, intimidateDc: num, intimidateRewardStones: num, intimidateMonths: num, intimidateBonus: num, allyCostStones: num, allyDc: num, allyBonus: num, failMightAdd: num }),
    backlash: z.strictObject({ chancePct: num, durationMonths: num, cultBurst: num, demonBonus: num, huntedPenalty: num, mediateCostStones: num, secludeCostCult: num }),
    // 第 49 批：斗法终局——U-369 惨胜假死 / U-370 燃命抉择 /
    // U-372 斗剑大会 / U-373 本命法宝特效。
    finale: z.strictObject({
      pyrrhic: z.strictObject({ marginMax: num, hpPctMax: num, cultKeepPct: num, durationMonths: num, maxPerLife: num, combatPenalty: num }),
      burnLife: z.strictObject({ rows: z.array(z.strictObject({ peril: num, lifeYears: num, cultCost: num, karma: num, bond: num })).min(1) }),
      swordMeet: z.strictObject({
        cycleMonths: num, entryFee: num, rounds: num, oppMightBase: num, oppMightStep: num, sectWinContrib: num, sectLossContrib: num,
        rewards: z.array(z.strictObject({ wins: num, stones: num, cult: num, fame: num })).min(1),
      }),
      natalFx: z.strictObject({
        byArtifact: z.record(str, str),
        base: z.strictObject({ first: num, true: num, shieldPct: num, steal: num, reflect: num }),
        perLevel: z.strictObject({ first: num, true: num, shieldPct: num, steal: num, reflect: num }),
      }),
    }),
  }),
});
export type CombatBuildDef = z.infer<typeof combatBuildSchema>;
export type CombatSetDef = CombatBuildDef["sets"][number];
export type CombatCardDef = CombatBuildDef["cards"][number];
export type MeridianDef = CombatBuildDef["meridians"][number];
export type ComboDef = CombatBuildDef["combos"][number];
export type BossTierDef = CombatBuildDef["bosses"]["tiers"][number];
export type DualSkillDef = CombatBuildDef["dualSkills"]["skills"][number];
export type DeckMainDef = CombatBuildDef["decks"]["mainSchools"][number];
export type DeckAuxDef = CombatBuildDef["decks"]["auxSchools"][number];
export type LoadoutLinkDef = CombatBuildDef["loadout"]["links"][number];
export type FateChainDef = CombatBuildDef["fate"]["chains"][number];
export type AssemblyPartDef = CombatBuildDef["fate"]["assembly"]["carriers"][number];
export const COMBAT_BUILD: CombatBuildDef = load("combat-build.json", combatBuildSchema, combatBuildJson);
export function combatCardById(id: string): CombatCardDef | undefined {
  return COMBAT_BUILD.cards.find((cd) => cd.id === id);
}
export function meridianById(id: string): MeridianDef | undefined {
  return COMBAT_BUILD.meridians.find((m) => m.id === id);
}
export function comboById(id: string): ComboDef | undefined {
  return COMBAT_BUILD.combos.find((cb) => cb.id === id);
}
/** 第 47 批 U-344：某法宝的固有词条（配置定、不可拆装）。 */
export function artifactTagsOf(artifactId: string | null | undefined): { name: string; school: string }[] {
  if (!artifactId) return [];
  return COMBAT_BUILD.artifactTags[artifactId] ?? [];
}
/** 第 47 批 U-344：法宝词条的主流派（词条多数决、同数取首条）。 */
export function artifactTagSchoolOf(artifactId: string | null | undefined): string | null {
  const tags = artifactTagsOf(artifactId);
  if (tags.length === 0) return null;
  const counts = new Map<string, number>();
  for (const t of tags) counts.set(t.school, (counts.get(t.school) ?? 0) + 1);
  let best: string | null = null;
  let bestN = 0;
  for (const [school, n] of counts) if (n > bestN) { best = school; bestN = n; }
  return best;
}
/** 第 47 批 U-343：Boss 层级定义。 */
export function bossTierById(id: string): BossTierDef | undefined {
  return COMBAT_BUILD.bosses.tiers.find((t) => t.id === id);
}
/** 第 47 批 U-345：双流派技能定义。 */
export function dualSkillById(id: string): DualSkillDef | undefined {
  return COMBAT_BUILD.dualSkills.skills.find((s) => s.id === id);
}
/** 第 47 批 U-345：当前境界的技能位（只给位、不动境界数值）。 */
export function dualSkillSlotsOf(realmIdx: number): number {
  const g = COMBAT_BUILD.dualSkills.slotsByRealmIdx;
  return g[Math.min(realmIdx, g.length - 1)] ?? g[0] ?? 2;
}
/** 第 47 批 U-346：当前境界的六属性总点数（只给点、不动境界数值）。 */
export function sixAttrPointsOf(realmIdx: number): number {
  const g = COMBAT_BUILD.sixAttrs.pointsByRealmIdx;
  return g[Math.min(realmIdx, g.length - 1)] ?? g[0] ?? 10;
}
/** 第 47 批 U-348：卡组主流派 / 辅助派定义。 */
export function deckMainById(id: string): DeckMainDef | undefined {
  return COMBAT_BUILD.decks.mainSchools.find((m) => m.id === id);
}
export function deckAuxById(id: string): DeckAuxDef | undefined {
  return COMBAT_BUILD.decks.auxSchools.find((a) => a.id === id);
}
/** 第 47 批 U-350：符文 / 神通定义与三维联动查表。 */
export function runeById(id: string): CombatBuildDef["loadout"]["runes"][number] | undefined {
  return COMBAT_BUILD.loadout.runes.find((r) => r.id === id);
}
export function shentongById(id: string): CombatBuildDef["loadout"]["shentongs"][number] | undefined {
  return COMBAT_BUILD.loadout.shentongs.find((s) => s.id === id);
}
export function loadoutLinkOf(artifactId: string, runeId: string, shentongId: string): LoadoutLinkDef | undefined {
  if (!artifactId || !runeId || !shentongId) return undefined;
  return COMBAT_BUILD.loadout.links.find((l) => l.artifactId === artifactId && l.runeId === runeId && l.shentongId === shentongId);
}
/** 第 48 批 U-354：连锁词条定义。 */
export function fateChainById(id: string): FateChainDef | undefined {
  return COMBAT_BUILD.fate.chains.find((ch) => ch.id === id);
}
/** 第 48 批 U-356：拼装部件（载体/核心/修正三槽通用查表）。 */
export function assemblyPartById(slot: "carriers" | "cores" | "mods", id: string): AssemblyPartDef | undefined {
  return COMBAT_BUILD.fate.assembly[slot].find((p) => p.id === id);
}
/** 第 48 批 U-356：三槽齐备时命中的拼装协同（无则 undefined）。 */
export function assemblySynergyOf(carrierId: string, coreId: string, modId: string): CombatBuildDef["fate"]["assembly"]["synergies"][number] | undefined {
  if (!carrierId || !coreId || !modId) return undefined;
  return COMBAT_BUILD.fate.assembly.synergies.find((s) => s.carrierId === carrierId && s.coreId === coreId && s.modId === modId);
}
/** 第 48 批 U-357：以命换能的寿元代价（按敌手档位查表、超表取末档）。 */
export function lifeTradeCostOf(tier: number): number {
  const t = COMBAT_BUILD.fate.lifeTrade.costsByTier;
  return t[Math.min(Math.max(0, tier), t.length - 1)] ?? 2;
}
/** 第 48 批 U-358：夺宝排名奖励（超表取末档）。 */
export function treasureRankReward(rank: number): { stones: number; cult: number } {
  const r = COMBAT_BUILD.fate.treasure.ranks;
  return r[Math.min(Math.max(1, rank) - 1, r.length - 1)] ?? { stones: 0, cult: 0 };
}
/** 第 49 批 U-370：燃命代价/回报行（按危急档查表、超表取末档）。 */
export function burnLifeRowOf(peril: number): CombatBuildDef["fate"]["finale"]["burnLife"]["rows"][number] {
  const rows = COMBAT_BUILD.fate.finale.burnLife.rows;
  return rows[Math.min(Math.max(1, peril), rows.length) - 1] ?? rows[0]!;
}
/** 第 49 批 U-372：斗剑大会奖励（按胜场数查表）。 */
export function swordMeetRewardOf(wins: number): CombatBuildDef["fate"]["finale"]["swordMeet"]["rewards"][number] {
  const r = COMBAT_BUILD.fate.finale.swordMeet.rewards;
  return r[Math.min(Math.max(0, wins), r.length - 1)] ?? r[0]!;
}
/** 第 46 批 U-339：某功法的流派（剑/法/体，配置定）。 */
export function techSchoolOf(techId: string): string {
  return COMBAT_BUILD.dantian.schoolByTech[techId] ?? "法";
}
/** 第 46 批 U-334：某敌手的流派（配置定，未列者走缺省）。 */
export function enemySchoolOf(enemyId: string): string {
  return COMBAT_BUILD.schools.enemySchoolById[enemyId] ?? COMBAT_BUILD.schools.defaultEnemySchool;
}
/** 第 46 批 U-332：通天塔第 floor 层的守层敌手与奖励档（层数—难度—奖励递进表）。 */
export function combatTowerFloorDef(floor: number): { name: string; tier: number; might: number; stones: number; cult: number } {
  const t = COMBAT_BUILD.tower;
  const tier = Math.min(t.tierCap, Math.floor((floor - 1) / Math.max(1, t.tierPerFloors)));
  const name = t.guardNames[(floor - 1) % t.guardNames.length] ?? "守塔傀儡";
  let band = t.rewardBands[0]!;
  for (const b of t.rewardBands) if (floor >= b.minFloor) band = b;
  return { name: `${name}·第${floor}层`, tier, might: t.mightBase + floor * t.mightPerFloor, stones: band.stones, cult: band.cult };
}
{
  const bad = (why: string) => new Error(`combat-build.json: ${why}`);
  const cb = COMBAT_BUILD;
  const techIds = new Set(TECHNIQUES.map((t) => t.id));
  const artIds = new Set(ARTIFACTS.map((a) => a.id));
  const npcIds = new Set(NPCS.map((n) => n.id));
  const enemyIds = new Set(ENEMIES.map((e) => e.id));
  for (let i = 1; i < cb.dantian.gridsByRealmIdx.length; i++) {
    if (cb.dantian.gridsByRealmIdx[i]! < cb.dantian.gridsByRealmIdx[i - 1]!) throw bad("dantian.gridsByRealmIdx 须随境界不降");
  }
  for (const t of TECHNIQUES) {
    if (!(t.grade in cb.dantian.gradeGrids)) throw bad(`dantian.gradeGrids 缺品阶 ${t.grade}`);
    if (!cb.dantian.schoolByTech[t.id]) throw bad(`dantian.schoolByTech 缺功法 ${t.id} 的流派`);
  }
  for (const s of Object.values(cb.dantian.schoolByTech)) {
    if (!["剑", "法", "体"].includes(s)) throw bad(`流派 ${s} 不在剑/法/体三派内`);
  }
  // 克制环须闭合：三派两两有向且构成环（剑→法→体→剑）。
  const beats = cb.schools.beats;
  if (Object.keys(beats).length !== 3) throw bad("schools.beats 须恰为三派克制环");
  for (const [a, b] of Object.entries(beats)) {
    if (!["剑", "法", "体"].includes(a) || !["剑", "法", "体"].includes(b) || a === b) throw bad("schools.beats 克制关系不合");
    if (beats[b] === a) throw bad("schools.beats 不得互克（须为单向环）");
  }
  for (const id of Object.keys(cb.schools.enemySchoolById)) {
    if (!enemyIds.has(id)) throw bad(`schools.enemySchoolById 敌手 ${id} 不存在`);
  }
  if (!["剑", "法", "体"].includes(cb.schools.defaultEnemySchool)) throw bad("schools.defaultEnemySchool 不合");
  if (cb.schools.counterBonus < 0 || cb.schools.counteredPenalty < 0) throw bad("schools 克制修正不得为负");
  const seenSet = new Set<string>();
  for (const s of cb.sets) {
    if (seenSet.has(s.id)) throw bad(`sets ${s.id} id 重复`);
    seenSet.add(s.id);
    for (const tid of s.techIds) if (!techIds.has(tid)) throw bad(`sets ${s.id} 功法 ${tid} 不存在`);
    for (const aid of s.artifactIds) if (!artIds.has(aid)) throw bad(`sets ${s.id} 法宝 ${aid} 不存在`);
    for (let i = 0; i < s.tiers.length; i++) {
      if (s.tiers[i]!.count < 2) throw bad(`sets ${s.id} 套装档须自 2 件起`);
      if (i > 0 && (s.tiers[i]!.count <= s.tiers[i - 1]!.count || s.tiers[i]!.bonus < s.tiers[i - 1]!.bonus)) throw bad(`sets ${s.id} 档位件数须递增、加成不降`);
    }
    const maxTier = s.tiers[s.tiers.length - 1]!;
    if (maxTier.count > s.techIds.length + s.artifactIds.length) throw bad(`sets ${s.id} 最高档件数超过套装总件数、永不可达`);
  }
  const seenCard = new Set<string>();
  for (const cd of cb.cards) {
    if (seenCard.has(cd.id)) throw bad(`cards ${cd.id} id 重复`);
    seenCard.add(cd.id);
    if (cd.unlockRealmIdx < 0 || cd.bonus < 0 || cd.winStonesPct < 0 || cd.dmgReducePct < 0 || cd.dmgReducePct >= 100) throw bad(`cards ${cd.id} 参数不合`);
  }
  for (const m of cb.meridians) {
    if (m.reqRealmIdx < 0 || m.bonus < 1) throw bad(`meridians ${m.id} 参数不合`);
  }
  if (cb.meridianRisk.injuryChancePct < 0 || cb.meridianRisk.injuryChancePct > 100 || cb.meridianRisk.injuryMonths < 1 || cb.meridianRisk.injuryPenalty < 0) throw bad("meridianRisk 参数不合");
  for (let i = 1; i < cb.assist.tiers.length; i++) {
    if (cb.assist.tiers[i]!.minBond <= cb.assist.tiers[i - 1]!.minBond || cb.assist.tiers[i]!.chancePct < cb.assist.tiers[i - 1]!.chancePct) throw bad("assist.tiers 门槛须递增、概率不降");
  }
  for (const t of cb.assist.tiers) if (t.chancePct < 1 || t.chancePct > 100 || t.powerPct < 1 || t.powerPct > 100) throw bad("assist.tiers 参数不合");
  for (const combo of cb.combos) {
    for (const nid of combo.npcIds) if (!npcIds.has(nid)) throw bad(`combos ${combo.id} NPC ${nid} 不存在`);
    if (combo.bonus < 0 || combo.skillStones < 0 || combo.minBond < 0) throw bad(`combos ${combo.id} 参数不合`);
  }
  const bands = cb.tower.rewardBands;
  for (let i = 0; i < bands.length; i++) {
    if (bands[i]!.stones < 1 || bands[i]!.cult < 1) throw bad("tower.rewardBands 奖励须为正");
    if (i > 0 && (bands[i]!.minFloor <= bands[i - 1]!.minFloor || bands[i]!.stones < bands[i - 1]!.stones)) throw bad("tower.rewardBands 层界须递增、奖励不降");
  }
  if (cb.tower.tierPerFloors < 1 || cb.tower.tierCap < 0 || cb.tower.mightPerFloor < 0) throw bad("tower 参数不合");
  // 第 47 批自检：U-344 词条 / U-343 Boss / U-345 双流派 /
  // U-346 六属性 / U-348 卡组 / U-350 搭配 / U-351 器魂。
  for (const [aid, tags] of Object.entries(cb.artifactTags)) {
    if (!artIds.has(aid)) throw bad(`artifactTags 法宝 ${aid} 不存在`);
    if (tags.length < 1 || tags.length > 2) throw bad(`artifactTags ${aid} 词条须 1–2 条`);
    for (const t of tags) if (!["剑", "法", "体"].includes(t.school)) throw bad(`artifactTags ${aid} 词条流派 ${t.school} 不合`);
  }
  for (const a of ARTIFACTS) if (!cb.artifactTags[a.id]) throw bad(`artifactTags 缺法宝 ${a.id} 的固有词条`);
  let prevTierAdd = -1;
  for (const t of cb.bosses.tiers) {
    if (t.reqRealmIdx < 0 || t.cooldownMonths < 1 || t.rewardStones < 1 || t.rewardCult < 1) throw bad(`bosses ${t.id} 参数不合`);
    if (t.tierAdd <= prevTierAdd) throw bad("bosses 层级强度须随层递增（奖励梯度同向）");
    prevTierAdd = t.tierAdd;
  }
  if (!cb.bosses.tiers.some((t) => t.needsAssist)) throw bad("bosses 须有一层需道友助战（多人 Boss）");
  const dualSchools = new Map<string, number>();
  const seenDual = new Set<string>();
  for (const s of cb.dualSkills.skills) {
    if (seenDual.has(s.id)) throw bad(`dualSkills ${s.id} id 重复`);
    seenDual.add(s.id);
    if (!["剑", "道"].includes(s.school)) throw bad(`dualSkills ${s.id} 流派 ${s.school} 不在剑/道两系内`);
    if (s.bonus < 1) throw bad(`dualSkills ${s.id} 加成须为正`);
    dualSchools.set(s.school, (dualSchools.get(s.school) ?? 0) + 1);
  }
  if ((dualSchools.get("剑") ?? 0) < 5 || (dualSchools.get("道") ?? 0) < 5) throw bad("dualSkills 两系技能池须各 ≥5 个起步");
  for (let i = 1; i < cb.dualSkills.slotsByRealmIdx.length; i++) {
    if (cb.dualSkills.slotsByRealmIdx[i]! < cb.dualSkills.slotsByRealmIdx[i - 1]!) throw bad("dualSkills.slotsByRealmIdx 须随境界不降");
  }
  for (let i = 1; i < cb.sixAttrs.pointsByRealmIdx.length; i++) {
    if (cb.sixAttrs.pointsByRealmIdx[i]! < cb.sixAttrs.pointsByRealmIdx[i - 1]!) throw bad("sixAttrs.pointsByRealmIdx 须随境界不降");
  }
  const sixKinds = new Set<string>();
  for (const a of cb.sixAttrs.attrs) {
    if (!["bonus", "reduce", "stones", "cult"].includes(a.kind)) throw bad(`sixAttrs ${a.id} kind ${a.kind} 不合`);
    if (a.weight <= 0) throw bad(`sixAttrs ${a.id} 权重须为正`);
    sixKinds.add(a.kind);
  }
  if (cb.sixAttrs.attrs.length !== 6 || sixKinds.size !== 4) throw bad("sixAttrs 须六属性、四种去向（判定/减伤/缴获/修为各有其份，无单一最优）");
  if (cb.decks.mainCards + cb.decks.auxCards <= 0 || cb.decks.auxCards > (cb.decks.mainCards + cb.decks.auxCards) / 2) throw bad("decks 辅助派卡牌占比不得超过半数");
  for (const m of cb.decks.mainSchools) {
    if (m.cards.length !== cb.decks.mainCards) throw bad(`decks ${m.id} 主流派卡须恰 ${cb.decks.mainCards} 张（固定牌组）`);
    if (!["剑", "法", "体"].includes(m.beats) || !["剑", "法", "体"].includes(m.losesTo) || m.beats === m.losesTo) throw bad(`decks ${m.id} 克制表不合`);
    for (const cd of m.cards) if (cd.bonus < 1) throw bad(`decks ${m.id} 卡面加成须为正`);
  }
  for (const a of cb.decks.auxSchools) {
    if (!["bonus", "reduce", "stones", "cult"].includes(a.kind) || a.value < 1) throw bad(`decks.aux ${a.id} 参数不合`);
  }
  const runeIds = new Set(cb.loadout.runes.map((r) => r.id));
  const shenIds = new Set(cb.loadout.shentongs.map((s) => s.id));
  if (runeIds.size !== cb.loadout.runes.length || shenIds.size !== cb.loadout.shentongs.length) throw bad("loadout 符文/神通 id 重复");
  if (cb.loadout.links.length !== 10) throw bad("loadout 联动须先做 10 组已验证搭配");
  for (const l of cb.loadout.links) {
    if (!artIds.has(l.artifactId)) throw bad(`loadout.links 法宝 ${l.artifactId} 不存在`);
    if (!runeIds.has(l.runeId) || !shenIds.has(l.shentongId)) throw bad(`loadout.links ${l.name} 引用的符文/神通不存在`);
    if (l.bonus < 1) throw bad(`loadout.links ${l.name} 联动加成须为正`);
  }
  const sp = cb.spirit;
  if (sp.awakenCostStones < 1 || sp.awakenDc < 1 || sp.awakenDc > 150) throw bad("spirit 唤醒参数不合（d150 判定）");
  if (sp.triggerChancePct < 1 || sp.triggerChancePct > 50) throw bad("spirit 器灵触发概率须封顶 50% 以内（计划风险项）");
  if (sp.soulMaxLevel < 1 || sp.soulPerLevel < 1) throw bad("spirit 器魂等级表不合");
  if (!FORGE.tiers.some((t) => t.id === sp.temperOreId)) throw bad(`spirit 淬炼材料 ${sp.temperOreId} 不是矿石阶`);
  // 第 48 批自检：U-365 宿敌 / U-352 宿命 / U-354 连锁 /
  // U-356 拼装 / U-357 换能 / U-358 夺宝 / U-362 交涉 /
  // U-368 反噬。
  const ft = cb.fate;
  if (ft.nemesis.mainlineWins < 1 || ft.nemesis.hatePerWin < 1 || ft.nemesis.rewardStones < 1) throw bad("fate.nemesis 参数不合");
  if (ft.destiny.triggerAgePct < 10 || ft.destiny.triggerAgePct > 90 || ft.destiny.warnYearsBefore < 0) throw bad("fate.destiny 触发点须在寿元中段且预告为非负");
  const seenChain = new Set<string>();
  for (const ch of ft.chains) {
    if (seenChain.has(ch.id)) throw bad(`fate.chains ${ch.id} id 重复`);
    seenChain.add(ch.id);
    if (ch.bonus < 1 || ch.needs.length < 2) throw bad(`fate.chains ${ch.id} 参数不合（连锁须至少两件词条、加成为正）`);
  }
  const carrierIds = new Set(ft.assembly.carriers.map((p) => p.id));
  const coreIds = new Set(ft.assembly.cores.map((p) => p.id));
  const modIds = new Set(ft.assembly.mods.map((p) => p.id));
  for (const s of ft.assembly.synergies) {
    if (!carrierIds.has(s.carrierId) || !coreIds.has(s.coreId) || !modIds.has(s.modId)) throw bad(`fate.assembly.synergies ${s.name} 引用的部件不存在`);
    if (s.bonus < 1) throw bad(`fate.assembly.synergies ${s.name} 加成须为正`);
  }
  for (const p of [...ft.assembly.carriers, ...ft.assembly.cores, ...ft.assembly.mods]) if (p.bonus < 1) throw bad("fate.assembly 部件加成须为正");
  if (ft.lifeTrade.costsByTier.some((v) => v < 1) || ft.lifeTrade.bonus < 1 || ft.lifeTrade.dmgReducePct < 0 || ft.lifeTrade.dmgReducePct >= 100) throw bad("fate.lifeTrade 参数不合");
  if (ft.treasure.entryFee < 1 || ft.treasure.opponentCount < 1 || ft.treasure.ranks.length < ft.treasure.opponentCount + 1) throw bad("fate.treasure 排名表须覆盖全部名次");
  for (let i = 1; i < ft.treasure.ranks.length; i++) {
    if (ft.treasure.ranks[i]!.rank !== ft.treasure.ranks[i - 1]!.rank + 1 || ft.treasure.ranks[i]!.stones > ft.treasure.ranks[i - 1]!.stones) throw bad("fate.treasure 排名须连续、奖励不增");
  }
  for (const dc of [ft.parley.talkDc, ft.parley.intimidateDc, ft.parley.allyDc]) if (dc < 1 || dc > 150) throw bad("fate.parley 交涉判定须在 d150 内");
  if (ft.backlash.chancePct < 1 || ft.backlash.chancePct > 20) throw bad("fate.backlash 触发概率须为低概率（≤20%，计划风险项）");
  if (ft.backlash.demonBonus < 1 || ft.backlash.cultBurst < 1 || ft.backlash.durationMonths < 1) throw bad("fate.backlash 参数不合");
  // 第 49 批自检：U-369 惨胜假死 / U-370 燃命 / U-372 斗剑
  // 大会 / U-373 本命法宝特效。
  const fn = ft.finale;
  if (fn.pyrrhic.marginMax < 0 || fn.pyrrhic.hpPctMax < 1 || fn.pyrrhic.hpPctMax > 100 || fn.pyrrhic.cultKeepPct < 1 || fn.pyrrhic.cultKeepPct >= 100 || fn.pyrrhic.durationMonths < 1 || fn.pyrrhic.maxPerLife < 1) throw bad("finale.pyrrhic 参数不合（阈值/打折/恢复期/每世上限须合口径）");
  const perilSeen = new Set<number>();
  for (const row of fn.burnLife.rows) {
    if (perilSeen.has(row.peril)) throw bad(`finale.burnLife 危急档 ${row.peril} 重复`);
    perilSeen.add(row.peril);
    if (row.lifeYears < 1 || row.cultCost < 1 || row.karma < 0 || row.bond < 1) throw bad(`finale.burnLife 危急档 ${row.peril} 参数不合`);
  }
  if (fn.swordMeet.cycleMonths < 12 || fn.swordMeet.entryFee < 1 || fn.swordMeet.rounds < 1) throw bad("finale.swordMeet 参数不合");
  if (fn.swordMeet.rewards.length !== fn.swordMeet.rounds + 1) throw bad("finale.swordMeet 奖励表须覆盖 0..rounds 全部胜场数");
  for (let i = 0; i < fn.swordMeet.rewards.length; i++) {
    if (fn.swordMeet.rewards[i]!.wins !== i) throw bad("finale.swordMeet 奖励表胜场数须自 0 连续");
    if (i > 0 && (fn.swordMeet.rewards[i]!.stones < fn.swordMeet.rewards[i - 1]!.stones || fn.swordMeet.rewards[i]!.cult < fn.swordMeet.rewards[i - 1]!.cult)) throw bad("finale.swordMeet 奖励须随胜场不降");
  }
  const natalKinds = new Set(["first", "true", "shield", "steal", "reflect"]);
  for (const [aid, kind] of Object.entries(fn.natalFx.byArtifact)) {
    if (!artIds.has(aid)) throw bad(`finale.natalFx 法宝 ${aid} 不存在`);
    if (!natalKinds.has(kind)) throw bad(`finale.natalFx 法宝 ${aid} 特效 ${kind} 不在五种内（先手/真伤/护盾/吸血/反弹）`);
  }
  for (const v of [...Object.values(fn.natalFx.base), ...Object.values(fn.natalFx.perLevel)]) if (v < 0) throw bad("finale.natalFx 效果量不得为负");
  if (fn.natalFx.base.shieldPct + fn.natalFx.perLevel.shieldPct * 10 >= 100) throw bad("finale.natalFx 护盾减伤在最高等级下也不得达 100%");
}

assertRebirthPaths();
assertContentIntegrity();

// ===== 第 51 批副职行会助手（U-454~U-465） =====
/** U-458：按 id 取生产职位定义。 */
export function guildPostById(id: string): GuildPostDef | undefined {
  return CRAFT_GUILD.posts.find((p) => p.id === id);
}
/** U-459：按研究点数取作坊批量折扣档（门槛不高于当前研究点的最高档）。 */
export function workshopDiscountOf(research: number): { research: number; discountPct: number } {
  let cur = CRAFT_GUILD.workshop.discountTiers[0]!;
  for (const t of CRAFT_GUILD.workshop.discountTiers) if (research >= t.research) cur = t;
  return cur;
}
/** U-460：按 id 取契约生物物种。 */
export function beastSpeciesById(id: string): CraftGuildDef["beast"]["species"][number] | undefined {
  return CRAFT_GUILD.beast.species.find((s) => s.id === id);
}
/** U-461：某副职的专属卡池。 */
export function craftPoolOf(craftKind: string): CraftGuildDef["pools"]["byKind"][number] | undefined {
  return CRAFT_GUILD.pools.byKind.find((p) => p.craftKind === craftKind);
}
/** U-461：主职流派 × 副职的组合流派定义。 */
export function craftComboOf(school: string, craftKind: string): CraftGuildDef["pools"]["combos"][number] | undefined {
  return CRAFT_GUILD.pools.combos.find((cb) => cb.school === school && cb.craftKind === craftKind);
}
/** U-463：按阶位取自研丹方阶定义。 */
export function recipeTierOf(tier: number): CraftGuildDef["recipes"]["tiers"][number] | undefined {
  return CRAFT_GUILD.recipes.tiers.find((t) => t.tier === tier);
}
/** U-465：按 id 取日程专注定义。 */
export function scheduleFocusById(id: string): CraftGuildDef["schedule"]["focuses"][number] | undefined {
  return CRAFT_GUILD.schedule.focuses.find((f) => f.id === id);
}

// ===== 第 52 批副职精进助手（U-466~U-480） =====
/** U-466：按 id 取杂学门类定义。 */
export function miscArtById(id: string): CraftPathsDef["misc"]["arts"][number] | undefined {
  return CRAFT_PATHS.misc.arts.find((a) => a.id === id);
}
/** U-473：按 id 取技能定义。 */
export function skillById(id: string): CraftPathsDef["skills"]["list"][number] | undefined {
  return CRAFT_PATHS.skills.list.find((s) => s.id === id);
}
/** U-468：洞天在某等级下的灵气月产与上限（随等级单调，现算不存冗余）。 */
export function grottoRateOf(level: number): { perMonth: number; cap: number } {
  const g = CRAFT_PATHS.grotto;
  const lv = Math.max(1, Math.min(g.maxLevel, Math.floor(level) || 1));
  return { perMonth: g.qiPerMonth + g.qiPerMonthPerLevel * (lv - 1), cap: g.qiCapBase + g.qiCapPerLevel * (lv - 1) };
}
/** U-474：按 id 取副职战斗牌定义。 */
export function battleCardById(id: string): CraftPathsDef["battleCards"]["cards"][number] | undefined {
  return CRAFT_PATHS.battleCards.cards.find((cd) => cd.id === id);
}
/** U-478：按 id 取丹药兑换定义。 */
export function barterTradeById(id: string): CraftPathsDef["barter"]["trades"][number] | undefined {
  return CRAFT_PATHS.barter.trades.find((t) => t.id === id);
}
/** U-479：按 id 取符箓定义。 */
export function talismanById(id: string): CraftPathsDef["talismans"]["list"][number] | undefined {
  return CRAFT_PATHS.talismans.list.find((t) => t.id === id);
}

// ===== 第 53 批副职纵深助手（U-485~U-499） =====
/** U-492：按 id 取散修谋生路线定义。 */
export function cycleRouteById(id: string): CraftDepthDef["cycle"]["routes"][number] | undefined {
  return CRAFT_DEPTH.cycle.routes.find((r) => r.id === id);
}
/** U-496：按 id 取行商易物定义。 */
export function peddleTradeById(id: string): CraftDepthDef["peddle"]["trades"][number] | undefined {
  return CRAFT_DEPTH.peddle.trades.find((t) => t.id === id);
}
/** U-498：按 id 取深度炼丹丹方定义。 */
export function depthRecipeById(id: string): CraftDepthDef["alchemy"]["recipes"][number] | undefined {
  return CRAFT_DEPTH.alchemy.recipes.find((r) => r.id === id);
}
/** U-498：按配药组合（材料 id 集合，与顺序无关）取丹方——自由配药的匹配口径。 */
export function depthRecipeByCombo(materials: string[]): CraftDepthDef["alchemy"]["recipes"][number] | undefined {
  const key = [...materials].sort().join("+");
  return CRAFT_DEPTH.alchemy.recipes.find((r) => [...r.combo].sort().join("+") === key);
}
/** U-498：炼丹熟练度阶段序号（1..4，由 U-482 炼丹等级查四阶段表派生）。 */
export function alchemyStageOf(craftLevel: number): number {
  let stage = 1;
  CRAFT_DEPTH.alchemy.stages.forEach((s, i) => { if (craftLevel >= s.minLevel) stage = i + 1; });
  return stage;
}

// ===== 第 54 批主线纵深助手（U-501~U-510） =====
/** U-501：按境界序号取节奏锚点定义。 */
export function storyAnchorFor(realmIdx: number): StoryArcDef["anchors"][number] | undefined {
  return STORY_ARC.anchors.find((a) => a.realmIdx === realmIdx);
}
/** U-506：按地点 id 取寻访身世线索定义。 */
export function seekSiteByLocation(locationId: string): StoryArcDef["seekSites"][number] | undefined {
  return STORY_ARC.seekSites.find((s) => s.locationId === locationId);
}
/** U-509：按敌手 id 取前世纠葛定义。 */
export function storyFoeById(enemyId: string): StoryArcDef["foes"][number] | undefined {
  return STORY_ARC.foes.find((f) => f.enemyId === enemyId);
}

// ===== 第 55 批主线续章助手（U-511~U-524） =====
/** U-511：按 id 取守护目标定义。 */
export function guardTargetById(id: string): StoryArc2Def["guard"]["targets"][number] | undefined {
  return STORY_ARC2.guard.targets.find((t) => t.id === id);
}
/** U-511：本世守护目标——按世号在名册内轮定（同一世恒为同一目标）。 */
export function guardTargetForLife(lifeNo: number): StoryArc2Def["guard"]["targets"][number] {
  const list = STORY_ARC2.guard.targets;
  return list[Math.abs(lifeNo) % list.length] ?? list[0]!;
}
/** U-513：按纪元序号（0 起、按历世轮转）取纪元定义。 */
export function eraDefFor(eraIdx: number): StoryArc2Def["eras"]["eras"][number] {
  const list = STORY_ARC2.eras.eras;
  return list[Math.abs(eraIdx) % list.length] ?? list[0]!;
}
/** U-516：按抉择点 id 取定义。 */
export function storyChoicePointById(id: string): StoryArc2Def["choices"]["points"][number] | undefined {
  return STORY_ARC2.choices.points.find((p) => p.id === id);
}
/** U-516：按名望值取江湖声望档名。 */
export function fameTierNameOf(fame: number): string {
  let name = STORY_ARC2.choices.fameTiers[0]?.name ?? "";
  for (const t of STORY_ARC2.choices.fameTiers) if (fame >= t.min) name = t.name;
  return name;
}
/** U-519：第 n 步（0 起）修复步骤定义，越界返回 undefined。 */
export function repairStepAt(idx: number): StoryArc2Def["repair"]["steps"][number] | undefined {
  return STORY_ARC2.repair.steps[idx];
}

// ===== 第 56 批主线收官助手（U-523~U-541） =====
/** U-528：按 id 取祖符定义。 */
export function ancestralRuneById(id: string): StoryArc3Def["runes"]["runes"][number] | undefined {
  return STORY_ARC3.runes.runes.find((r) => r.id === id);
}
/** U-528：按地点取该地散落的祖符定义。 */
export function ancestralRuneAtLocation(locationId: string): StoryArc3Def["runes"]["runes"][number] | undefined {
  return STORY_ARC3.runes.runes.find((r) => r.locationId === locationId);
}
/** U-533：第 n 页（0 起）记事册残页定义，越界返回 undefined。 */
export function chroniclePageAt(idx: number): StoryArc3Def["chronicle"]["pages"][number] | undefined {
  return STORY_ARC3.chronicle.pages[idx];
}
/** U-536：按 id 取必死节点定义。 */
export function doomNodeById(id: string): StoryArc3Def["doom"]["nodes"][number] | undefined {
  return STORY_ARC3.doom.nodes.find((n) => n.id === id);
}
/** U-536：本世必死节点——按世号在节点表内轮定（同一世恒为同一节点）。 */
export function doomNodeForLife(lifeNo: number): StoryArc3Def["doom"]["nodes"][number] {
  const list = STORY_ARC3.doom.nodes;
  return list[Math.abs(lifeNo) % list.length] ?? list[0]!;
}
/** U-537：按 id 取终局双路线（圣人/大罗）定义。 */
export function grandRouteById(id: string): StoryArc3Def["grandRoutes"]["routes"][number] | undefined {
  return STORY_ARC3.grandRoutes.routes.find((r) => r.id === id);
}
/** U-539：按已集碎片数取当前生效的隐藏身份加成档（未达首档返回 undefined）。 */
export function identityTierFor(shards: number): StoryArc3Def["identityBonus"]["tiers"][number] | undefined {
  let tier: StoryArc3Def["identityBonus"]["tiers"][number] | undefined;
  for (const t of STORY_ARC3.identityBonus.tiers) if (shards >= t.shards) tier = t;
  return tier;
}
/** U-540：本世留下的信物——按世号在信物表内轮定。 */
export function keepsakeForLife(lifeNo: number): StoryArc3Def["keepsakes"]["items"][number] {
  const list = STORY_ARC3.keepsakes.items;
  return list[Math.abs(lifeNo) % list.length] ?? list[0]!;
}
/** U-540：按 id 取信物定义。 */
export function keepsakeById(id: string): StoryArc3Def["keepsakes"]["items"][number] | undefined {
  return STORY_ARC3.keepsakes.items.find((k) => k.id === id);
}
/** U-541：第 n 枚（0 起）神职碎片定义，越界返回 undefined。 */
export function godFragmentAt(idx: number): StoryArc3Def["godhood"]["fragments"][number] | undefined {
  return STORY_ARC3.godhood.fragments[idx];
}

// ===== 第 57 批宗门去留助手（U-054/U-055/U-060/U-079/U-146/U-147/U-148/U-164/U-181/U-182） =====
/** U-164：按叛出/被逐记录数算再入宗门时的定阶下调阶数（每条记录降一阶、封顶配置）。 */
export function exileDemoteSteps(records: number): number {
  return Math.min(SECT_TURNCOAT.exile.demoteCap, Math.max(0, records) * SECT_TURNCOAT.exile.demotePerRecord);
}
/** U-181：按 id 取卧底目标宗门定义。 */
export function undercoverTargetById(sectId: string): SectTurncoatDef["undercover"]["targets"][number] | undefined {
  return SECT_TURNCOAT.undercover.targets.find((t) => t.sectId === sectId);
}
/** U-054：按跨世重建次数取当前生效的教训加成档（未达首档返回 undefined）。 */
export function rebuildTierFor(count: number): SectTurncoatDef["rebuild"]["tiers"][number] | undefined {
  let tier: SectTurncoatDef["rebuild"]["tiers"][number] | undefined;
  for (const t of SECT_TURNCOAT.rebuild.tiers) if (count >= t.count) tier = t;
  return tier;
}
/** U-055：按第几次迁徙取灵脉档（超出表长取末档）。 */
export function migrationTierFor(count: number): SectTurncoatDef["migration"]["tiers"][number] | undefined {
  const tiers = SECT_TURNCOAT.migration.tiers;
  if (count < 1) return undefined;
  return tiers[Math.min(count, tiers.length) - 1];
}
/** U-060：按 id 取气运兑换条目。 */
export function fortuneItemById(id: string): SectTurncoatDef["fortune"]["items"][number] | undefined {
  return SECT_TURNCOAT.fortune.items.find((i) => i.id === id);
}
/** U-079：按死亡次数取已解锁的守门人对话（取 minDeaths 不超过死亡数的最后一档）。 */
export function deathGapDialogueFor(deaths: number): SectTurncoatDef["deathGap"]["dialogues"][number] | undefined {
  let d: SectTurncoatDef["deathGap"]["dialogues"][number] | undefined;
  for (const x of SECT_TURNCOAT.deathGap.dialogues) if (deaths >= x.minDeaths) d = x;
  return d;
}

// ===== 第 50 批探索前沿助手（U-443~U-453） =====
/** U-443：按 id 取界定义。 */
export function frontierRealmById(id: string): FrontierRealmDef | undefined {
  return EXPLORE_FRONTIER.realms.find((r) => r.id === id);
}
/** U-443：某地点所属的界（自检保证每地点恰属一界）。 */
export function frontierRealmOfLocation(locationId: string): FrontierRealmDef | undefined {
  return EXPLORE_FRONTIER.realms.find((r) => r.locationIds.includes(locationId));
}
/** U-443：某 NPC 在某界的立场（覆盖优先、否则该界默认立场）。 */
export function frontierStanceOf(realm: FrontierRealmDef, npcId: string): FrontierStance {
  return realm.overrides[npcId] ?? realm.defaultStance;
}
/** U-445：按 id 取身份定义。 */
export function frontierIdentityById(id: string): FrontierIdentityDef | undefined {
  return EXPLORE_FRONTIER.identities.find((i) => i.id === id);
}
/** U-452：按 id 取 Passage 图谱节点。 */
export function passageNodeById(id: string): ExploreFrontierDef["passage"]["nodes"][number] | undefined {
  return EXPLORE_FRONTIER.passage.nodes.find((n) => n.id === id);
}
/**
 * U-453 内容库注册表：事件池/地图/遗藏等内容按库组织、逐库
 * 独立加载与校验（load() 的报错带库文件名），本表把各库的
 * 条目数在加载完成后汇总成册，供 respond 下发与界面查阅——
 * 增删一个库只动它自己的文件与这一行，不改主流程。
 */
export const CONTENT_LIBRARIES: { id: string; name: string; count: number; note: string }[] = [
  { id: "events", name: "机缘事件池", count: EVENTS.length, note: "按稀有度/地区分文件（U-376），牌堆抽取" },
  { id: "locations", name: "地点图", count: LOCATIONS.length, note: "四界轮换按此图分区（U-443）" },
  { id: "artifacts", name: "法宝库", count: ARTIFACTS.length, note: "遗藏与锻造共用同一池" },
  { id: "techniques", name: "功法库", count: TECHNIQUES.length, note: "学会即入知识图鉴、跨世保留" },
  { id: "npcs", name: "人物名册", count: NPCS.length, note: "关系/立场/委托共用同一名册" },
  { id: "enemies", name: "敌手名册", count: ENEMIES.length, note: "斗法与险地共用同一名册" },
  { id: "commissions", name: "委托库", count: COMMISSIONS.commissions.length, note: "委托板接取式支线（U-388）" },
  { id: "passage", name: "图谱事件库（试点）", count: EXPLORE_FRONTIER.passage.nodes.length, note: "节点 + 出边有向图（U-452），先试点再推广" },
  { id: "frontier", name: "探索前沿表", count: EXPLORE_FRONTIER.identities.length + EXPLORE_FRONTIER.realms.length, note: "四界/身份/前传/旅行一表维护（第 50 批）" },
];

// 第 62 批宗门天下配置（sect-world.json）：宗门经营 P2 簇共用
// 一张表——U-139 全套开宗（品阶/开宗令）、U-205 一人小派（逐
// 境解锁）、U-137 灵山分堂（版图产出封顶）、U-138 资源平衡与
// 堂主任命（三账 + 四堂）、U-143 基地经营（跨世归属）、U-149
// 自创功法（组合生成封顶）、U-167/U-166 势力网络与敌友定夺
// （20 家）、U-189 站队（圣地/世家）、U-190 四方声望（对立联
// 动）。全部数值在此表内、加载期严格校验，月结全确定性。
const sectWorldSchema = z.strictObject({
  grand: z.strictObject({
    desc: str, minRealmIdx: z.number().int().min(0).max(8),
    tokenStones: z.number().int().min(1).max(100000), tokenLegacyPoints: z.number().int().min(1).max(50),
    tierNames: z.array(str).length(5),
    tierCostStones: z.array(z.number().int().min(0).max(100000)).length(5),
    tierDisciplesNeed: z.array(z.number().int().min(0).max(30)).length(5),
    tierTributeStonesPerMonth: z.number().int().min(0).max(100),
  }),
  solo: z.strictObject({
    desc: str, defaultName: str,
    foundStones: z.number().int().min(0).max(10000), expandStones: z.number().int().min(0).max(10000),
    recruitRealmIdx: z.number().int().min(0).max(8), preceptRealmIdx: z.number().int().min(0).max(8),
    offeringRealmIdx: z.number().int().min(0).max(8),
    offeringBaseStonesPerMonth: z.number().int().min(0).max(100),
    offeringPerRealmStones: z.number().int().min(0).max(100),
    offeringPerDiscipleStones: z.number().int().min(0).max(20),
    strictGrowthPct: z.number().int().min(0).max(100),
  }),
  branches: z.strictObject({
    desc: str, lightCap: z.number().int().min(0).max(10),
    defs: z.array(z.strictObject({
      id: str, name: str, kind: str, desc: str,
      costStones: z.number().int().min(0).max(100000), upkeepPerMonth: z.number().int().min(0).max(100),
      yieldStonesPerMonth: z.number().int().min(0).max(200),
      yieldFoodPerMonth: z.number().int().min(0).max(100),
      yieldMaterialsPerMonth: z.number().int().min(0).max(100),
      yieldContribPerMonth: z.number().int().min(0).max(100).optional(),
    })).min(3).max(10),
  }),
  granary: z.strictObject({
    desc: str,
    startFood: z.number().int().min(0).max(1000), startMaterials: z.number().int().min(0).max(1000),
    foodPerDisciplePerMonth: z.number().int().min(0).max(20),
    farmFoodPerMonth: z.number().int().min(0).max(50),
    materialsBasePerMonth: z.number().int().min(0).max(20),
    materialsPerBranchPerMonth: z.number().int().min(0).max(20),
    buyFoodStones: z.number().int().min(1).max(100), buyMaterialsStones: z.number().int().min(1).max(100),
    buyCapPerAction: z.number().int().min(1).max(500),
    deficitCultClawPerMonth: z.number().int().min(0).max(50),
    deficitLoyaltyLoss: z.number().int().min(0).max(20),
    postMinDiscipleRealmIdx: z.number().int().min(0).max(8),
    posts: z.array(z.strictObject({ id: str, name: str, desc: str, effectText: str })).length(4),
  }),
  homestead: z.strictObject({
    desc: str, claimStones: z.number().int().min(0).max(100000),
    prosperityMax: z.number().int().min(10).max(1000), prosperityRisePerMonth: z.number().int().min(0).max(50),
    retainerBaseCap: z.number().int().min(0).max(20), retainerPerProsperity: z.number().int().min(1).max(100),
    retainerMonthsPerHead: z.number().int().min(1).max(24), studyRetainerCutMonths: z.number().int().min(0).max(12),
    facilities: z.array(z.strictObject({
      id: str, name: str, desc: str,
      costStones: z.number().int().min(0).max(100000),
      prosperity: z.number().int().min(0).max(100),
      yieldStonesPerMonth: z.number().int().min(0).max(100),
    })).min(3).max(10),
  }),
  createTech: z.strictObject({
    desc: str, minRealmIdx: z.number().int().min(0).max(8),
    costStones: z.number().int().min(0).max(100000),
    powerAvgPct: z.number().int().min(50).max(200), powerCap: z.number().int().min(1).max(500),
    cultGainPerPower: z.number().int().min(0).max(100),
    signatureCultPerPowerDivisor: z.number().int().min(1).max(100),
  }),
  network: z.strictObject({
    desc: str,
    giftStones: z.number().int().min(0).max(10000), giftRelation: z.number().int().min(0).max(100),
    giftCooldownMonths: z.number().int().min(0).max(36),
    favorRelation: z.number().int().min(0).max(100), friendNeedRelation: z.number().int().min(0).max(100),
    enemyRelationCap: z.number().int().min(-100).max(0),
    raidCooldownMonths: z.number().int().min(0).max(36),
    raidBasePct: z.number().int().min(0).max(100), raidPowerDivisor: z.number().int().min(1).max(20),
    raidLoseStones: z.number().int().min(0).max(1000),
    factions: z.array(z.strictObject({
      id: str, name: str, kind: str, desc: str, camp: z.enum(["holy", "family", ""]),
      favorCostStones: z.number().int().min(0).max(100000),
      benefitKind: z.enum(["stones", "contrib", "prestige"]), benefitPerMonth: z.number().int().min(0).max(100),
      raidRewardStones: z.number().int().min(0).max(100000),
    })).length(20),
  }),
  camps: z.strictObject({
    desc: str,
    defs: z.array(z.strictObject({ id: z.enum(["holy", "family"]), name: str, desc: str })).length(2),
    allyRelationGain: z.number().int().min(0).max(100),
    rivalRelationLoss: z.number().int().min(-100).max(0), rivalRelationCap: z.number().int().min(-100).max(0),
    holyPrestigePerMonth: z.number().int().min(0).max(50),
    familyStonesPerMonth: z.number().int().min(0).max(100),
  }),
  powers: z.strictObject({
    desc: str,
    giftStones: z.number().int().min(0).max(10000), giftRep: z.number().int().min(0).max(50),
    giftRivalLoss: z.number().int().min(0).max(50),
    aidStones: z.number().int().min(0).max(10000), aidRep: z.number().int().min(0).max(50),
    aidRivalLoss: z.number().int().min(0).max(50), aidMinRealmIdx: z.number().int().min(0).max(8),
    aidCooldownMonths: z.number().int().min(0).max(36),
    tierThresholds: z.array(z.number().int().min(1).max(100)).length(3),
    tierStonesPerMonth: z.number().int().min(0).max(100),
    defs: z.array(z.strictObject({ id: str, name: str, desc: str, rivalId: str })).length(4),
  }),
});
export type SectWorldDef = z.infer<typeof sectWorldSchema>;
export type SectFactionDef = SectWorldDef["network"]["factions"][number];
export type SectBranchDef = SectWorldDef["branches"]["defs"][number];
export type SectPowerDef = SectWorldDef["powers"]["defs"][number];
export type HomesteadFacilityDef = SectWorldDef["homestead"]["facilities"][number];
export const SECT_WORLD: SectWorldDef = load("sect-world.json", sectWorldSchema, sectWorldJson);
export function sectFactionById(id: string): SectFactionDef | undefined {
  return SECT_WORLD.network.factions.find((f) => f.id === id);
}
export function sectBranchById(id: string): SectBranchDef | undefined {
  return SECT_WORLD.branches.defs.find((b) => b.id === id);
}
export function sectPowerById(id: string): SectPowerDef | undefined {
  return SECT_WORLD.powers.defs.find((p) => p.id === id);
}
export function homesteadFacilityById(id: string): HomesteadFacilityDef | undefined {
  return SECT_WORLD.homestead.facilities.find((f) => f.id === id);
}
/** U-167：势力关系值 → 档位名（同盟/友好/中立/冷淡/敌对）。 */
export function factionTierOf(relation: number): string {
  if (relation >= 60) return "同盟";
  if (relation >= 30) return "友好";
  if (relation > -30) return "中立";
  if (relation > -60) return "冷淡";
  return "敌对";
}
/** U-190：四方声望 → 档位（0 起，阈值表逐档）。 */
export function powerTierOf(rep: number): number {
  let tier = 0;
  for (const th of SECT_WORLD.powers.tierThresholds) if (rep >= th) tier += 1;
  return tier;
}

// 第 63 批宗门扩张配置（sect-expansion.json）：宗门 P2 余簇
// 共用一张表——U-191 教派格局与法宝争夺（教派/声望/法宝
// 三方双线）、U-201 势力扩张（占岛/合纵/攻占三式落点）、
// U-202 自开道场（跨世归属 + 按世讲道 + 万族盟约）、U-203
// 仙朝经营（王朝→皇朝→仙朝三阶 + 治世功绩）、U-204 天庭
// 官职（五阶职级 + 功绩晋升 + 月俸，人界可及部分）。全部
// 数值在此表内、加载期严格校验，月结全确定性。
const sectExpansionSchema = z.strictObject({
  creeds: z.strictObject({
    desc: str, minRealmIdx: z.number().int().min(0).max(8),
    joinStones: z.number().int().min(0).max(100000),
    prestigeCap: z.number().int().min(1).max(1000), prestigePerMonth: z.number().int().min(0).max(50),
    winPrestige: z.number().int().min(0).max(100), losePrestigeLoss: z.number().int().min(0).max(100),
    loseRelationLoss: z.number().int().min(0).max(100),
    contestStones: z.number().int().min(0).max(100000),
    contestCooldownMonths: z.number().int().min(0).max(36),
    contestBasePct: z.number().int().min(0).max(100), contestPrestigeDivisor: z.number().int().min(1).max(20),
    defs: z.array(z.strictObject({ id: str, name: str, desc: str })).length(3),
    relics: z.array(z.strictObject({
      id: str, name: str, desc: str, guardianFactionId: str,
      yieldStonesPerMonth: z.number().int().min(0).max(100),
    })).length(3),
  }),
  islands: z.strictObject({
    desc: str,
    allianceNeedRelation: z.number().int().min(0).max(100),
    assaultBasePct: z.number().int().min(0).max(100), assaultPowerDivisor: z.number().int().min(1).max(20),
    defs: z.array(z.strictObject({
      id: str, name: str, desc: str, mode: z.enum(["occupy", "alliance", "assault"]),
      allyFactionId: z.string(), costStones: z.number().int().min(0).max(100000),
      needDisciples: z.number().int().min(0).max(30),
      yieldStonesPerMonth: z.number().int().min(0).max(200),
    })).min(3).max(8),
  }),
  daoField: z.strictObject({
    desc: str, foundMinRealmIdx: z.number().int().min(0).max(8),
    foundStones: z.number().int().min(0).max(100000),
    preachStones: z.number().int().min(0).max(10000), preachCooldownMonths: z.number().int().min(0).max(36),
    preachGainBase: z.number().int().min(0).max(100), preachGainPerRealm: z.number().int().min(0).max(50),
    listenerCap: z.number().int().min(1).max(10000),
    covenantNeedListeners: z.number().int().min(1).max(10000),
    covenantStonesPerMonth: z.number().int().min(0).max(100),
    yieldPerTenListenersPerMonth: z.number().int().min(0).max(100),
  }),
  dynasty: z.strictObject({
    desc: str, foundStones: z.number().int().min(0).max(100000),
    tierNames: z.array(str).length(3),
    tierCostStones: z.array(z.number().int().min(0).max(100000)).length(3),
    tierMeritNeed: z.array(z.number().int().min(0).max(10000)).length(3),
    meritPerTierPerMonth: z.number().int().min(0).max(100),
    yieldPerTierPerMonth: z.number().int().min(0).max(100),
  }),
  court: z.strictObject({
    desc: str, minRealmIdx: z.number().int().min(0).max(8),
    rankNames: z.array(str).length(5),
    rankMeritNeed: z.array(z.number().int().min(0).max(10000)).length(5),
    meritPerRankPerMonth: z.number().int().min(0).max(100),
    salaryPerRankPerMonth: z.number().int().min(0).max(100),
  }),
});
export type SectExpansionDef = z.infer<typeof sectExpansionSchema>;
export type SectIslandDef = SectExpansionDef["islands"]["defs"][number];
export type SectRelicDef = SectExpansionDef["creeds"]["relics"][number];
export const SECT_EXPANSION: SectExpansionDef = load("sect-expansion.json", sectExpansionSchema, sectExpansionJson);
export function sectIslandById(id: string): SectIslandDef | undefined {
  return SECT_EXPANSION.islands.defs.find((d) => d.id === id);
}
export function sectRelicById(id: string): SectRelicDef | undefined {
  return SECT_EXPANSION.creeds.relics.find((r) => r.id === id);
}
export function sectCreedById(id: string): SectExpansionDef["creeds"]["defs"][number] | undefined {
  return SECT_EXPANSION.creeds.defs.find((d) => d.id === id);
}
// 加载期自检：法宝守护势力与合纵对象必须命中势力网络名册、
// 仙朝/天庭门槛表严格递增（与配置表口径一致，坏表启动即炸）。
{
  const factionIds = new Set(SECT_WORLD.network.factions.map((f) => f.id));
  for (const r of SECT_EXPANSION.creeds.relics) {
    if (!factionIds.has(r.guardianFactionId)) throw new Error(`sect-expansion: relic ${r.id} guardian ${r.guardianFactionId} not in network factions`);
  }
  for (const d of SECT_EXPANSION.islands.defs) {
    if (d.mode === "alliance" && !factionIds.has(d.allyFactionId)) throw new Error(`sect-expansion: island ${d.id} ally ${d.allyFactionId} not in network factions`);
  }
  const inc = (arr: number[], label: string) => {
    for (let i = 1; i < arr.length; i++) if ((arr[i] ?? 0) <= (arr[i - 1] ?? 0)) throw new Error(`sect-expansion: ${label} must strictly increase`);
  };
  inc(SECT_EXPANSION.dynasty.tierMeritNeed, "dynasty.tierMeritNeed");
  inc(SECT_EXPANSION.court.rankMeritNeed, "court.rankMeritNeed");
  if (SECT_EXPANSION.daoField.covenantNeedListeners > SECT_EXPANSION.daoField.listenerCap) {
    throw new Error("sect-expansion: covenantNeedListeners exceeds listenerCap");
  }
}

// 第 64 批跨世长卷配置（cross-life.json）：社交跨世簇与经
// 济跨世簇共用一张表——U-223 道侣常驻（牵绊门槛/重逢折
// 算）、U-224 随行灵物（物种/收服/培养/等级封顶）、U-235
// NPC 自主社交（推演周期/关系封顶/类别权重）、U-251 上
// 世弟子势力遗产（重逢情谊/据点积存）、U-284 家园经营
// （建价/产出/轮回保留率）、U-285 三类跨世产业（飞船/
// 洞天/秘境：置办/升阶/产出）、U-312 商道路线（交易加成
// 与三条整世路线）。全部数值在此表内、加载期严格校验。
const crossLifeSchema = z.strictObject({
  partner: z.strictObject({
    desc: str,
    fateThreshold: z.number().int().min(1).max(1000),
    reunionBondPct: z.number().int().min(0).max(100),
    reunionBondCap: z.number().int().min(1).max(100),
  }),
  companion: z.strictObject({
    desc: str,
    adoptLocations: z.array(str).min(1).max(12),
    adoptStones: z.number().int().min(0).max(100000),
    trainStones: z.number().int().min(0).max(100000),
    xpPerLevel: z.number().int().min(1).max(100),
    levelCap: z.number().int().min(1).max(100),
    yieldStonesPerLevelPerMonth: z.number().int().min(0).max(50),
    species: z.array(z.strictObject({ id: str, name: str, desc: str })).min(1).max(8),
  }),
  society: z.strictObject({
    desc: str,
    tickMonths: z.number().int().min(1).max(12),
    maxLinks: z.number().int().min(1).max(200),
    startStrength: z.number().int().min(1).max(100),
    driftPerTick: z.number().int().min(0).max(50),
    kindWeights: z.strictObject({
      friend: z.number().int().min(0).max(100), feud: z.number().int().min(0).max(100),
      love: z.number().int().min(0).max(100), family: z.number().int().min(0).max(100),
    }),
  }),
  legacy: z.strictObject({
    desc: str,
    outpostBaseStones: z.number().int().min(0).max(100000),
    outpostStonesPerDisciple: z.number().int().min(0).max(10000),
  }),
  home: z.strictObject({
    desc: str,
    maxLevel: z.number().int().min(1).max(20),
    keepPct: z.number().int().min(0).max(100),
    buildCosts: z.array(z.number().int().min(0).max(100000)).min(1).max(20),
    yieldStonesPerLevelPerMonth: z.number().int().min(0).max(100),
    oreCycleMonths: z.number().int().min(1).max(24),
    orePerLevelPerCycle: z.number().int().min(0).max(20),
  }),
  estates: z.strictObject({
    desc: str,
    defs: z.array(z.strictObject({
      id: str, name: str, desc: str,
      buildCost: z.number().int().min(0).max(100000),
      upgradeCosts: z.array(z.number().int().min(0).max(100000)).max(6),
      yieldPerLevelPerMonth: z.number().int().min(0).max(200),
    })).length(3),
  }),
  tradePath: z.strictObject({
    desc: str,
    bonusPct: z.number().int().min(0).max(100),
    defs: z.array(z.strictObject({ id: str, name: str, desc: str })).length(3),
  }),
});
export type CrossLifeDef = z.infer<typeof crossLifeSchema>;
export type CompanionSpeciesDef = CrossLifeDef["companion"]["species"][number];
export type EstateDef = CrossLifeDef["estates"]["defs"][number];
export const CROSS_LIFE: CrossLifeDef = load("cross-life.json", crossLifeSchema, crossLifeJson);
export function companionSpeciesById(id: string): CompanionSpeciesDef | undefined {
  return CROSS_LIFE.companion.species.find((s) => s.id === id);
}
export function estateById(id: string): EstateDef | undefined {
  return CROSS_LIFE.estates.defs.find((d) => d.id === id);
}
export function tradePathById(id: string): CrossLifeDef["tradePath"]["defs"][number] | undefined {
  return CROSS_LIFE.tradePath.defs.find((d) => d.id === id);
}
/** U-312：本世路线为商道时的交易收益系数（百分比整数；非商道恒 100、逐字不变）。 */
export function tradePathMultPct(c: { lifePath?: string }): number {
  return c.lifePath === "trade" ? 100 + CROSS_LIFE.tradePath.bonusPct : 100;
}
// 加载期自检：家园建价表长度须与等级上限一致、产业升阶
// 成本严格递增、社会权重非全零、灵物收服地点须在地点表内。
{
  if (CROSS_LIFE.home.buildCosts.length !== CROSS_LIFE.home.maxLevel) {
    throw new Error("cross-life: home.buildCosts length must equal home.maxLevel");
  }
  for (const d of CROSS_LIFE.estates.defs) {
    for (let i = 1; i < d.upgradeCosts.length; i++) {
      if ((d.upgradeCosts[i] ?? 0) <= (d.upgradeCosts[i - 1] ?? 0)) throw new Error(`cross-life: estate ${d.id} upgradeCosts must strictly increase`);
    }
    if (d.upgradeCosts.length > 0 && (d.upgradeCosts[0] ?? 0) <= d.buildCost) {
      throw new Error(`cross-life: estate ${d.id} first upgrade must cost more than build`);
    }
  }
  const w = CROSS_LIFE.society.kindWeights;
  if (w.friend + w.feud + w.love + w.family <= 0) throw new Error("cross-life: society kindWeights all zero");
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  for (const id of CROSS_LIFE.companion.adoptLocations) {
    if (!locIds.has(id)) throw new Error(`cross-life: companion adoptLocation ${id} not in locations`);
  }
  const pathIds = new Set(CROSS_LIFE.tradePath.defs.map((d) => d.id));
  if (!pathIds.has("trade")) throw new Error("cross-life: tradePath defs must include trade");
}

// 第 65 批：江湖外篇数值总表（expedition.json）——U-331
// 门派比拼（报名/三场/胜负声望）、U-342 百人大战三类分
// 流（门槛/场次/奖励表）、U-361 妖兽开局（概率/种族表：
// 境界对照九名/斗法修正/寿元倍率/四维倾斜）、U-363 资
// 源点长期对抗（争夺代价/胜场门槛/周期/月收益/守卫）、
// U-371 异世界规则试点（三界修正表）、U-385 探索反哺
// （划拨地点与比例档）、U-397 沙盘地图（落点/见闻）、
// U-404 探索登云塔（层数/DC/逐档奖励）。全部数值在此
// 表内、加载期严格校验。
const expeditionSchema = z.strictObject({
  clash: z.strictObject({
    desc: str,
    entryStones: z.number().int().min(0).max(100000),
    entryContrib: z.number().int().min(0).max(10000),
    bouts: z.number().int().min(1).max(9),
    winsNeeded: z.number().int().min(1).max(9),
    cooldownMonths: z.number().int().min(0).max(120),
    winStones: z.number().int().min(0).max(100000),
    winContrib: z.number().int().min(0).max(10000),
    loseContribLoss: z.number().int().min(0).max(10000),
    rivalNames: z.array(str).min(1).max(12),
    fighterTitles: z.array(str).min(1).max(9),
  }),
  grandWar: z.strictObject({
    desc: str,
    entryStones: z.number().int().min(0).max(100000),
    cooldownMonths: z.number().int().min(0).max(120),
    modes: z.array(z.strictObject({
      id: str, name: str, kindLabel: str, desc: str,
      reqRealmIdx: z.number().int().min(0).max(8),
      bouts: z.number().int().min(1).max(9),
      winsNeeded: z.number().int().min(1).max(9),
      winStones: z.number().int().min(0).max(100000),
      winCult: z.number().int().min(0).max(100000),
      winContrib: z.number().int().min(0).max(10000),
    })).length(3),
  }),
  race: z.strictObject({
    desc: str,
    chancePct: z.number().int().min(0).max(100),
    defs: z.array(z.strictObject({
      id: str, name: str, desc: str,
      fightBonus: z.number().int().min(-50).max(50),
      lifespanPct: z.number().int().min(10).max(500),
      attrDelta: z.strictObject({
        might: z.number().int().min(-20).max(20), sense: z.number().int().min(-20).max(20),
        fortune: z.number().int().min(-20).max(20), body: z.number().int().min(-20).max(20),
      }),
      realmTitles: z.array(str).length(9),
    })).min(1).max(8),
  }),
  resourceWar: z.strictObject({
    desc: str,
    contendContrib: z.number().int().min(0).max(10000),
    contendStones: z.number().int().min(0).max(100000),
    winsNeeded: z.number().int().min(1).max(9),
    cycleMonths: z.number().int().min(1).max(24),
    reclaimChancePct: z.number().int().min(0).max(100),
    points: z.array(z.strictObject({
      id: str, name: str, desc: str,
      yieldStones: z.number().int().min(0).max(1000),
      guardianName: str,
      guardianTierAdd: z.number().int().min(0).max(8),
      guardianMight: z.number().int().min(0).max(10000),
    })).min(1).max(8),
  }),
  worlds: z.strictObject({
    desc: str,
    entryStones: z.number().int().min(0).max(100000),
    durationMonths: z.number().int().min(1).max(120),
    defs: z.array(z.strictObject({
      id: str, name: str, desc: str,
      bodyBonus: z.number().int().min(-50).max(50),
      otherPenalty: z.number().int().min(-50).max(50),
      sensePerBonus: z.number().int().min(0).max(100),
      senseBasePenalty: z.number().int().min(-50).max(50),
      flatPenalty: z.number().int().min(-50).max(50),
    })).length(3),
  }),
  tithe: z.strictObject({
    desc: str,
    locations: z.array(str).min(1).max(15),
    options: z.array(z.number().int().min(0).max(100)).min(1).max(6),
  }),
  sandbox: z.strictObject({
    desc: str,
    omenChancePct: z.number().int().min(0).max(100),
    omenStonesMin: z.number().int().min(0).max(10000),
    omenStonesMax: z.number().int().min(0).max(10000),
    omenCultMin: z.number().int().min(0).max(10000),
    omenCultMax: z.number().int().min(0).max(10000),
    nodes: z.array(z.strictObject({ locationId: str, blurb: str })).min(1).max(20),
  }),
  tower: z.strictObject({
    desc: str,
    maxFloor: z.number().int().min(1).max(1000),
    dcBase: z.number().int().min(1).max(1000),
    dcPerFloor: z.number().int().min(0).max(100),
    floorStones: z.number().int().min(0).max(1000),
    floorCult: z.number().int().min(0).max(1000),
    rewardEvery: z.number().int().min(1).max(100),
    rewardStonesPerTier: z.number().int().min(0).max(10000),
    rewardCultPerTier: z.number().int().min(0).max(10000),
  }),
});
export type ExpeditionDef = z.infer<typeof expeditionSchema>;
export type RaceDef = ExpeditionDef["race"]["defs"][number];
export type WorldRuleDef = ExpeditionDef["worlds"]["defs"][number];
export type ResourcePointDef = ExpeditionDef["resourceWar"]["points"][number];
export type GrandWarModeDef = ExpeditionDef["grandWar"]["modes"][number];
export const EXPEDITION: ExpeditionDef = load("expedition.json", expeditionSchema, expeditionJson);
export function raceById(id: string): RaceDef | undefined {
  return EXPEDITION.race.defs.find((d) => d.id === id);
}
export function worldRuleById(id: string): WorldRuleDef | undefined {
  return EXPEDITION.worlds.defs.find((d) => d.id === id);
}
export function resourcePointById(id: string): ResourcePointDef | undefined {
  return EXPEDITION.resourceWar.points.find((d) => d.id === id);
}
export function grandWarModeById(id: string): GrandWarModeDef | undefined {
  return EXPEDITION.grandWar.modes.find((d) => d.id === id);
}
// 加载期自检：比拼胜场门槛不得超过场次、大战三类 id
// 恰为 pve/pvp/pvx、种族境界对照恰九阶、反哺地点与沙
// 盘落点须在地点表内、沙盘须覆盖全部地点、塔奖励档距
// 须整除层数上限口径（档距 ≤ 上限）。
{
  const X = EXPEDITION;
  if (X.clash.winsNeeded > X.clash.bouts) throw new Error("expedition: clash winsNeeded exceeds bouts");
  if (X.clash.fighterTitles.length < X.clash.bouts) throw new Error("expedition: clash fighterTitles fewer than bouts");
  const modeIds = X.grandWar.modes.map((m) => m.id).sort().join(",");
  if (modeIds !== "pve,pvp,pvx") throw new Error("expedition: grandWar modes must be pve/pvp/pvx");
  for (const m of X.grandWar.modes) {
    if (m.winsNeeded > m.bouts) throw new Error(`expedition: grandWar ${m.id} winsNeeded exceeds bouts`);
  }
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  for (const id of X.tithe.locations) {
    if (!locIds.has(id)) throw new Error(`expedition: tithe location ${id} not in locations`);
  }
  if (!X.tithe.options.includes(0) || !X.tithe.options.includes(100)) throw new Error("expedition: tithe options must include 0 and 100");
  for (const n of X.sandbox.nodes) {
    if (!locIds.has(n.locationId)) throw new Error(`expedition: sandbox node ${n.locationId} not in locations`);
  }
  if (X.sandbox.nodes.length !== locIds.size) throw new Error("expedition: sandbox nodes must cover every location");
  if (X.tower.rewardEvery > X.tower.maxFloor) throw new Error("expedition: tower rewardEvery exceeds maxFloor");
  if (X.sandbox.omenStonesMax < X.sandbox.omenStonesMin || X.sandbox.omenCultMax < X.sandbox.omenCultMin) {
    throw new Error("expedition: sandbox omen ranges inverted");
  }
}

// 第 66 批：纵深总表（deep-paths.json）——U-405 翻牌
// 副本轮回之境（门槛/体力/牌面参数/境中商店）、U-406
// 时光秘境三阶段六任务（复用 U-407 目标模型）、U-451
// 疆域扩张（区域表/点亮上限/月产）、U-456 副职独立路
// 线（主修—修正—独立终点表）、U-469 成长路径（路线
// —擅长修正—其余修正表 + 经验里程碑）、U-497 双轨
// （本境进度档：体修四档 / 神魂六档，Q32 口径）、
// U-507 冥界十八重 + 无间炼狱章节、U-517 三分支主线
// （分支—阶段门槛—至宝线索）、U-542 轮回之主展示
// （发布者设定 + 斩因果目标刻度，Q33 只展示）。全部
// 数值在此表内、加载期严格校验。
const deepRewardSchema = z.strictObject({
  stones: num.optional(), cult: num.optional(), karma: num.optional(), legacy: num.optional(),
});
const deepPathsSchema = z.strictObject({
  flip: z.strictObject({
    desc: str,
    reqRealmIdx: z.number().int().min(0).max(8),
    cooldownMonths: z.number().int().min(0).max(120),
    entryStones: z.number().int().min(0).max(100000),
    staminaMax: z.number().int().min(1).max(1000),
    staminaRegenPerMonth: z.number().int().min(0).max(1000),
    flipCost: z.number().int().min(1).max(100),
    gridSize: z.number().int().min(4).max(25),
    baseHp: z.number().int().min(1).max(100000),
    basePower: z.number().int().min(0).max(10000),
    monsterMightBase: z.number().int().min(0).max(100000),
    monsterMightPerFloor: z.number().int().min(0).max(10000),
    bossMightAdd: z.number().int().min(0).max(10000),
    dmgOnLosePct: z.number().int().min(0).max(100),
    forcePerMonster: z.number().int().min(0).max(10000),
    forcePerBoss: z.number().int().min(0).max(10000),
    treasureForceMin: z.number().int().min(0).max(10000),
    treasureForceMax: z.number().int().min(0).max(10000),
    springHealPct: z.number().int().min(0).max(100),
    trapDmgPct: z.number().int().min(0).max(100),
    xpPerMonster: z.number().int().min(0).max(10000),
    xpPerBoss: z.number().int().min(0).max(10000),
    xpPerLevel: z.number().int().min(1).max(100000),
    powerPerLevel: z.number().int().min(0).max(1000),
    hpPerLevel: z.number().int().min(0).max(10000),
    floorClearStones: z.number().int().min(0).max(100000),
    floorClearCult: z.number().int().min(0).max(100000),
    shop: z.array(z.strictObject({
      id: str, name: str, desc: str,
      cost: z.number().int().min(0).max(100000),
      powerAdd: z.number().int().min(0).max(1000),
      staminaAdd: z.number().int().min(0).max(1000),
      healPct: z.number().int().min(0).max(100),
    })).min(1).max(8),
  }),
  timeGate: z.strictObject({
    desc: str,
    entryStones: z.number().int().min(0).max(100000),
    reqRealmIdx: z.number().int().min(0).max(8),
    stages: z.array(z.strictObject({
      id: str, era: str, title: str, text: str,
      objective: questObjectiveSchema,
      reward: deepRewardSchema.optional(),
    })).min(3).max(12),
    finalReward: deepRewardSchema,
  }),
  frontier: z.strictObject({
    desc: str,
    attemptStones: z.number().int().min(0).max(100000),
    maxPoints: z.number().int().min(1).max(20),
    dcBase: z.number().int().min(1).max(1000),
    regions: z.array(z.strictObject({
      id: str, name: str, desc: str, baseLocationId: str,
      dcAdd: z.number().int().min(0).max(100),
      yieldKind: z.enum(["stones", "cult", "ore", "ore2"]),
      yieldAmount: z.number().int().min(0).max(100000),
      yieldLabel: str,
    })).min(1).max(12),
  }),
  craftRoute: z.strictObject({
    desc: str,
    cultPenaltyPct: z.number().int().min(-100).max(0),
    yieldPct: z.number().int().min(0).max(200),
    routes: z.array(z.strictObject({
      id: str, name: str, craftKind: z.string(),
      endpointName: str, endpointUses: z.number().int().min(1).max(100000),
      rewardStones: z.number().int().min(0).max(100000),
      rewardLegacy: z.number().int().min(0).max(100),
    })).length(5),
  }),
  growthPaths: z.strictObject({
    desc: str,
    bonusPct: z.number().int().min(0).max(200),
    offPct: z.number().int().min(-100).max(0),
    switchCostStones: z.number().int().min(0).max(100000),
    levelXp: z.array(z.number().int().min(1).max(1000000)).min(1).max(10),
    milestoneStonesPerLevel: z.number().int().min(0).max(10000),
    routes: z.array(z.strictObject({
      id: str, name: str, desc: str, channel: str,
    })).length(6),
  }),
  dualTrack: z.strictObject({
    desc: str,
    progressPerCultivate: z.number().int().min(1).max(100),
    progressCap: z.number().int().min(1).max(1000),
    bonusPerFull: z.number().int().min(0).max(100),
    dualSplitPct: z.number().int().min(1).max(99),
    bodyBands: z.array(str).length(4),
    soulBands: z.array(str).length(6),
  }),
  underworld: z.strictObject({
    desc: str,
    chapters: z.array(z.strictObject({ name: str, text: str })).length(18),
    abyss: z.strictObject({ name: str, text: str, shardNeed: z.number().int().min(0).max(99) }),
  }),
  branches: z.strictObject({
    desc: str,
    defs: z.array(z.strictObject({
      id: str, name: str, desc: str,
      stages: z.array(z.strictObject({
        title: str, text: str, clueText: str,
        reqShards: z.number().int().min(0).max(99),
        reqLives: z.number().int().min(0).max(999),
        reqRealmIdx: z.number().int().min(0).max(8),
      })).min(1).max(6),
    })).length(3),
    treasure: z.strictObject({
      name: str, desc: str,
      rewardStones: z.number().int().min(0).max(1000000),
      rewardLegacy: z.number().int().min(0).max(100),
    }),
  }),
  lord: z.strictObject({
    desc: str, name: str,
    tasks: z.array(z.strictObject({ title: str, text: str })).min(1).max(8),
    goalStages: z.array(z.strictObject({
      label: str, text: str,
      needLives: z.number().int().min(0).max(100000),
      needShards: z.number().int().min(0).max(99),
    })).min(2).max(8),
  }),
});
export type DeepPathsDef = z.infer<typeof deepPathsSchema>;
export type FlipShopItemDef = DeepPathsDef["flip"]["shop"][number];
export type TimeGateStageDef = DeepPathsDef["timeGate"]["stages"][number];
export type FrontierRegionDef = DeepPathsDef["frontier"]["regions"][number];
export type CraftRouteDef = DeepPathsDef["craftRoute"]["routes"][number];
export type GrowthPathDef = DeepPathsDef["growthPaths"]["routes"][number];
export type StoryBranchDef = DeepPathsDef["branches"]["defs"][number];
export const DEEP_PATHS: DeepPathsDef = load("deep-paths.json", deepPathsSchema, deepPathsJson);
export function flipShopItemById(id: string): FlipShopItemDef | undefined {
  return DEEP_PATHS.flip.shop.find((d) => d.id === id);
}
export function frontierRegionById(id: string): FrontierRegionDef | undefined {
  return DEEP_PATHS.frontier.regions.find((d) => d.id === id);
}
export function craftRouteById(id: string): CraftRouteDef | undefined {
  return DEEP_PATHS.craftRoute.routes.find((d) => d.id === id);
}
export function growthPathById(id: string): GrowthPathDef | undefined {
  return DEEP_PATHS.growthPaths.routes.find((d) => d.id === id);
}
export function growthPathByChannel(channel: string): GrowthPathDef | undefined {
  return DEEP_PATHS.growthPaths.routes.find((d) => d.channel === channel);
}
export function storyBranchById(id: string): StoryBranchDef | undefined {
  return DEEP_PATHS.branches.defs.find((d) => d.id === id);
}
// 加载期自检：翻牌商店 id 恰 book/flag/cushion、时光秘
// 境恰三时代各两阶段且阶段 id 唯一、疆域门户地点在地
// 点表内且资源点上限不超区域数、副职路线五条 id 唯一
// 且实操门类合法、成长路径六条通道恰覆盖六个通道、双
// 轨档名体修四 / 神魂六（Q32：只是本境进度档名）、冥
// 界恰十八重、分支恰三条且阶段门槛不降、轮回之主目
// 标刻度世数不降。
{
  const D = DEEP_PATHS;
  const shopIds = D.flip.shop.map((s) => s.id).sort().join(",");
  if (shopIds !== "book,cushion,flag") throw new Error("deep-paths: flip shop must be book/flag/cushion");
  if (D.flip.treasureForceMax < D.flip.treasureForceMin) throw new Error("deep-paths: flip treasure range inverted");
  const eras = D.timeGate.stages.map((s) => s.era);
  const eraCounts = new Map<string, number>();
  for (const e of eras) eraCounts.set(e, (eraCounts.get(e) ?? 0) + 1);
  if (eraCounts.size !== 3 || ![...eraCounts.values()].every((n) => n === 2)) {
    throw new Error("deep-paths: timeGate must have exactly 3 eras x 2 stages");
  }
  if (new Set(D.timeGate.stages.map((s) => s.id)).size !== D.timeGate.stages.length) throw new Error("deep-paths: timeGate stage ids not unique");
  for (const s of D.timeGate.stages) {
    if (s.objective.kind === "explore" && !s.objective.locationId) throw new Error(`deep-paths: timeGate ${s.id} explore objective needs locationId`);
    if (s.objective.kind === "visit" && !s.objective.npcId) throw new Error(`deep-paths: timeGate ${s.id} visit objective needs npcId`);
  }
  const locIds = new Set(LOCATIONS.map((l) => l.id));
  for (const r of D.frontier.regions) {
    if (!locIds.has(r.baseLocationId)) throw new Error(`deep-paths: frontier region ${r.id} base location not in locations`);
  }
  if (D.frontier.maxPoints > D.frontier.regions.length) throw new Error("deep-paths: frontier maxPoints exceeds regions");
  const routeIds = D.craftRoute.routes.map((r) => r.id);
  if (new Set(routeIds).size !== routeIds.length) throw new Error("deep-paths: craftRoute ids not unique");
  for (const r of D.craftRoute.routes) {
    if (r.craftKind && !["alchemy", "forge", "farm", "fish"].includes(r.craftKind)) throw new Error(`deep-paths: craftRoute ${r.id} craftKind not a real craft`);
  }
  const channels = D.growthPaths.routes.map((r) => r.channel).sort().join(",");
  if (channels !== "craft:alchemy,craft:forge,cultivate,demon,loot,trade") throw new Error("deep-paths: growthPaths channels must cover the six channels");
  for (let i = 1; i < D.growthPaths.levelXp.length; i++) {
    if ((D.growthPaths.levelXp[i] ?? 0) <= (D.growthPaths.levelXp[i - 1] ?? 0)) throw new Error("deep-paths: growthPaths levelXp must strictly increase");
  }
  for (const b of D.branches.defs) {
    for (let i = 1; i < b.stages.length; i++) {
      const p = b.stages[i - 1]!; const n = b.stages[i]!;
      if (n.reqShards < p.reqShards || n.reqLives < p.reqLives || n.reqRealmIdx < p.reqRealmIdx) {
        throw new Error(`deep-paths: branch ${b.id} stage requirements must not decrease`);
      }
    }
  }
  for (let i = 1; i < D.lord.goalStages.length; i++) {
    if ((D.lord.goalStages[i]?.needLives ?? 0) < (D.lord.goalStages[i - 1]?.needLives ?? 0)) throw new Error("deep-paths: lord goal stages lives must not decrease");
  }
}

// ---------- 第 68 批：收官总表（finale.json）——
// U-003 轮回营地（等级—投入—开局加成表，Q24 与洞府并
// 存分工）、挑战模式簇（U-032 模式本体 / U-530 十一世
// 飞升终点 / U-531 九世核心功法终点 + 资粮清单 / U-327
// 以命换资源包，Q21 合并一入口、Q22 只在挑战内）、
// U-028 天道规则修饰器（境界门槛 + 修饰器表）、飞升后
// 篇章（U-522 篇章 / U-543 仙界新地图 + 新规则 / U-176
// 飞升后自立宗门 / U-209 圣地庇护与复兴据点，D-5/Q25
// 完整版）。全部数值在此表内、加载期严格校验。
const finaleSchema = z.strictObject({
  camp: z.strictObject({
    desc: str,
    levels: z.array(z.strictObject({
      level: z.number().int().min(1).max(99),
      costLegacy: z.number().int().min(0).max(1000),
      startStones: z.number().int().min(0).max(100000),
      startCult: z.number().int().min(0).max(100000),
    })).min(1).max(10),
  }),
  challenge: z.strictObject({
    desc: str, coreName: str,
    coreRewardLegacy: z.number().int().min(0).max(100),
    goals: z.array(z.strictObject({
      id: str, name: str, desc: str,
      lives: z.number().int().min(1).max(99),
    })).length(2),
    supplies: z.array(z.strictObject({
      key: str, label: str, need: z.number().int().min(0).max(100000),
    })).min(1).max(8),
    tradePacks: z.array(z.strictObject({
      id: str, name: str, desc: str,
      nextStones: z.number().int().min(0).max(100000),
      nextCult: z.number().int().min(0).max(100000),
      pointsNow: z.number().int().min(0).max(1000),
    })).min(1).max(4),
  }),
  tiandao: z.strictObject({
    desc: str,
    reqRealmIdx: z.number().int().min(0).max(8),
    modifiers: z.array(z.strictObject({
      id: str, name: str, desc: str,
      fightBonus: z.number().int().min(-100).max(100),
      cultPct: z.number().int().min(-100).max(200),
      explorePct: z.number().int().min(-100).max(200),
    })).min(2).max(12),
  }),
  ascension: z.strictObject({
    desc: str,
    reqRealmIdx: z.number().int().min(0).max(8),
    carryRatePct: z.number().int().min(0).max(100),
    carryCap: z.number().int().min(0).max(100000),
    leaveFoundation: z.number().int().min(0).max(10),
    foundationYieldPct: z.number().int().min(0).max(500),
    gainMultiplierPct: z.number().int().min(1).max(1000),
    hurtMonths: z.number().int().min(0).max(120),
    discipleCost: z.number().int().min(0).max(100000),
    discipleBaseCap: z.number().int().min(0).max(100),
    discipleYield: z.number().int().min(0).max(1000),
    discipleUpkeep: z.number().int().min(0).max(1000),
    facilities: z.array(z.strictObject({
      id: str, name: str, desc: str,
      baseCost: z.number().int().min(0).max(100000),
      yieldPerLevel: z.number().int().min(0).max(1000),
    })).length(3),
    locations: z.array(z.strictObject({
      id: str, name: str, desc: str,
      dc: z.number().int().min(1).max(100),
      gainMin: z.number().int().min(0).max(100000),
      gainMax: z.number().int().min(0).max(100000),
    })).min(3).max(12),
    sanctuary: z.strictObject({
      name: str, desc: str,
      progressCap: z.number().int().min(1).max(10000),
      shelterPerMonth: z.number().int().min(0).max(1000),
      perLifeBase: z.number().int().min(0).max(1000),
      perLifePerRealm: z.number().int().min(0).max(100),
      counterCost: z.number().int().min(1).max(10000),
      counterReward: z.number().int().min(0).max(1000000),
    }),
    chapters: z.array(z.strictObject({ title: str, text: str })).length(5),
    rules: z.array(str).length(3),
  }),
});
export type FinaleDef = z.infer<typeof finaleSchema>;
export type ChallengeGoalDef = FinaleDef["challenge"]["goals"][number];
export type TradePackDef = FinaleDef["challenge"]["tradePacks"][number];
export type TiandaoModifierDef = FinaleDef["tiandao"]["modifiers"][number];
export type ImmortalFacilityDef = FinaleDef["ascension"]["facilities"][number];
export type ImmortalLocationDef = FinaleDef["ascension"]["locations"][number];
export const FINALE: FinaleDef = load("finale.json", finaleSchema, finaleJson);
export function challengeGoalById(id: string): ChallengeGoalDef | undefined {
  return FINALE.challenge.goals.find((g) => g.id === id);
}
export function tradePackById(id: string): TradePackDef | undefined {
  return FINALE.challenge.tradePacks.find((p) => p.id === id);
}
export function tiandaoModifierById(id: string): TiandaoModifierDef | undefined {
  return FINALE.tiandao.modifiers.find((m) => m.id === id);
}
export function immortalFacilityById(id: string): ImmortalFacilityDef | undefined {
  return FINALE.ascension.facilities.find((f) => f.id === id);
}
export function immortalLocationById(id: string): ImmortalLocationDef | undefined {
  return FINALE.ascension.locations.find((l) => l.id === id);
}
/** U-003：营地某级的开局加成行（level 0 = 无营地、全零）。 */
export function campLevelDef(level: number): { costLegacy: number; startStones: number; startCult: number } {
  const row = FINALE.camp.levels.find((l) => l.level === level);
  return row ? { costLegacy: row.costLegacy, startStones: row.startStones, startCult: row.startCult } : { costLegacy: 0, startStones: 0, startCult: 0 };
}
// 加载期自检：挑战终点恰 ascend/core 两项（Q21 二选一）、
// 资粮键恰 shards/camp/points/realm、营地等级自 1 连续
// 递增且成本不降、仙界设施恰 danfang/jiange/lingtian、
// 地点 DC 在掷点带内且收获区间不倒置、篇章恰五章。
{
  const F = FINALE;
  const goalIds = F.challenge.goals.map((g) => g.id).sort().join(",");
  if (goalIds !== "ascend,core") throw new Error("finale: challenge goals must be exactly ascend/core (Q21)");
  const supplyKeys = F.challenge.supplies.map((s) => s.key).sort().join(",");
  if (supplyKeys !== "camp,points,realm,shards") throw new Error("finale: challenge supplies keys must be shards/camp/points/realm");
  F.camp.levels.forEach((l, i) => {
    if (l.level !== i + 1) throw new Error("finale: camp levels must be consecutive from 1");
    if (i > 0 && l.costLegacy < (F.camp.levels[i - 1]?.costLegacy ?? 0)) throw new Error("finale: camp costs must not decrease");
  });
  const facIds = F.ascension.facilities.map((f) => f.id).sort().join(",");
  if (facIds !== "danfang,jiange,lingtian") throw new Error("finale: ascension facilities must be danfang/jiange/lingtian");
  if (new Set(F.ascension.locations.map((l) => l.id)).size !== F.ascension.locations.length) throw new Error("finale: immortal location ids not unique");
  for (const l of F.ascension.locations) {
    if (l.gainMax < l.gainMin) throw new Error(`finale: immortal location ${l.id} gain range inverted`);
  }
  if (new Set(F.tiandao.modifiers.map((m) => m.id)).size !== F.tiandao.modifiers.length) throw new Error("finale: tiandao modifier ids not unique");
  if (F.ascension.sanctuary.counterCost > F.ascension.sanctuary.progressCap) throw new Error("finale: sanctuary counter cost exceeds progress cap");
}

// ---------- 第 67 批：回合制斗法总表（turn-combat.json）——
// U-329 五行灵气回合制斗法 / U-341 多流派半实时战术 /
// U-616 单次结算迁移的全部数值：五行相生相克表、克制修
// 正、回合结构（先胜回合数/回合上限/双方势池/回合伤
// 害/灵力耗）、敌方五行偏置、灵根五行对照、五种战术
// （出招五行模式/固定加成/可否段间调战术）、御兽加成
// 与段间调战术（暂停点/次数上限/冷却罚）。引擎在
// state.ts 的 resolveTurnBattle；数值全为草案、可调。
const turnCombatSchema = z.strictObject({
  elements: z.array(z.strictObject({ id: str, name: str, beats: str, generates: str })).min(1),
  relation: z.strictObject({ counterBonus: num, counteredPenalty: num, feedBonus: num, drainedPenalty: num }),
  rounds: z.strictObject({ roundsToWin: num, maxRounds: num, poolBase: num, poolPerRealm: num, poolPerEnemyTier: num, dmgBase: num, dmgPerMargin: num, mpCostPerRound: num }),
  enemy: z.strictObject({ biasPct: num, schoolElements: z.record(z.string(), z.string()) }),
  rootElements: z.record(z.string(), z.string()),
  tactics: z.array(z.strictObject({
    id: str, name: str, desc: str,
    elementMode: z.enum(["rotate", "root", "fixed", "artifact"]),
    fixedElement: str.optional(), flatBonus: num, adjust: z.boolean(),
  })).min(1),
  beastBonus: z.strictObject({ perLevel: num, cap: num }),
  adjust: z.strictObject({ afterRounds: z.array(num), maxCount: num, cooldownPenalty: num }),
});
export type TurnCombatDef = z.infer<typeof turnCombatSchema>;
export type TurnTacticDef = TurnCombatDef["tactics"][number];
export type TurnElementDef = TurnCombatDef["elements"][number];
export const TURN_COMBAT: TurnCombatDef = load("turn-combat.json", turnCombatSchema, turnCombatJson);
export function turnTacticById(id: string): TurnTacticDef | undefined {
  return TURN_COMBAT.tactics.find((t) => t.id === id);
}
export function turnElementByName(name: string): TurnElementDef | undefined {
  return TURN_COMBAT.elements.find((e) => e.name === name);
}
/** 五行关系（以我方五行为准）：counter 我克敌 / countered 被克 /
 * feed 敌生我（得助）/ drained 我生敌（泄气）/ same 同行。 */
export function turnRelationOf(mine: string, foe: string): "counter" | "countered" | "feed" | "drained" | "same" {
  const me = turnElementByName(mine);
  const op = turnElementByName(foe);
  if (!me || !op) return "same";
  if (mine === foe) return "same";
  if (me.beats === foe) return "counter";
  if (op.beats === mine) return "countered";
  if (op.generates === mine) return "feed";
  if (me.generates === foe) return "drained";
  return "same";
}
export function turnRelationModifier(rel: ReturnType<typeof turnRelationOf>): number {
  const R = TURN_COMBAT.relation;
  if (rel === "counter") return R.counterBonus;
  if (rel === "countered") return -R.counteredPenalty;
  if (rel === "feed") return R.feedBonus;
  if (rel === "drained") return -R.drainedPenalty;
  return 0;
}
// 加载期自检：五行恰五、相克与相生各成单一环（每行恰
// 克一行、生一行、克≠生、目标都在表内）、灵根与流派五
// 行对照的目标都在表内、战术 id 唯一且 fixed 战术带固
// 定五行、先胜回合数不超回合上限、调战术暂停点在回合
// 上限内。
{
  const T = TURN_COMBAT;
  const names = T.elements.map((e) => e.name);
  if (T.elements.length !== 5 || new Set(names).size !== 5) throw new Error("turn-combat: elements must be exactly 5 distinct");
  const nameSet = new Set(names);
  for (const e of T.elements) {
    if (!nameSet.has(e.beats) || !nameSet.has(e.generates) || e.beats === e.generates || e.beats === e.name || e.generates === e.name) {
      throw new Error(`turn-combat: element ${e.name} beats/generates invalid`);
    }
  }
  // 相克成环：从任意一行沿 beats 走 5 步须回到起点且不重复。
  const beatsMap = new Map(T.elements.map((e) => [e.name, e.beats]));
  const genMap = new Map(T.elements.map((e) => [e.name, e.generates]));
  for (const [label, map] of [["beats", beatsMap], ["generates", genMap]] as const) {
    let cur = names[0] ?? "";
    const seen = new Set<string>();
    for (let i = 0; i < 5; i++) { seen.add(cur); cur = map.get(cur) ?? ""; }
    if (cur !== names[0] || seen.size !== 5) throw new Error(`turn-combat: ${label} is not a single 5-cycle`);
  }
  for (const [k, v] of Object.entries(T.rootElements)) {
    if (!nameSet.has(v)) throw new Error(`turn-combat: rootElements ${k} -> ${v} not an element`);
  }
  for (const [k, v] of Object.entries(T.enemy.schoolElements)) {
    if (!nameSet.has(v)) throw new Error(`turn-combat: schoolElements ${k} -> ${v} not an element`);
  }
  const tacticIds = T.tactics.map((t) => t.id);
  if (new Set(tacticIds).size !== tacticIds.length) throw new Error("turn-combat: tactic ids not unique");
  for (const t of T.tactics) {
    if (t.elementMode === "fixed" && (!t.fixedElement || !nameSet.has(t.fixedElement))) throw new Error(`turn-combat: tactic ${t.id} fixed mode needs a valid fixedElement`);
  }
  if (T.rounds.roundsToWin > T.rounds.maxRounds) throw new Error("turn-combat: roundsToWin exceeds maxRounds");
  for (const p of T.adjust.afterRounds) {
    if (p < 1 || p >= T.rounds.maxRounds) throw new Error("turn-combat: adjust pause point out of range");
  }
  if (T.enemy.biasPct < 0 || T.enemy.biasPct > 100) throw new Error("turn-combat: enemy biasPct out of range");
}
