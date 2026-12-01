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
import gambleNodesJson from "./content/gamble-nodes.json" with { type: "json" };
import cacheSitesJson from "./content/cache-sites.json" with { type: "json" };
import selfBuriedJson from "./content/self-buried.json" with { type: "json" };
import daoyunBeadJson from "./content/daoyun-bead.json" with { type: "json" };
import timeCostsJson from "./content/time-costs.json" with { type: "json" };
import craftSkillsJson from "./content/craft-skills.json" with { type: "json" };
import techniqueMasteryJson from "./content/technique-mastery.json" with { type: "json" };
import forgeJson from "./content/forge.json" with { type: "json" };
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
import legendsJson from "./content/legends.json" with { type: "json" };
import corpseRebirthJson from "./content/corpse-rebirth.json" with { type: "json" };
import retrocognitionJson from "./content/retrocognition.json" with { type: "json" };
import mindsetsJson from "./content/mindsets.json" with { type: "json" };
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
// U-376：事件池不在本文件加载——事件类型/schema/稀有度分档/分桶归属
// 与五分文件合并都在 events-base.ts（事件组织法的基础文件），本文件
// 只转发其导出，保持既有 import 路径不变；跨池引用自检仍在下方跑。
import { EVENTS, EVENT_RARITY, eventRarityTier, type Effect, type EventDef, type EventOptionDef, type RelSpec } from "./events-base";
export { EVENTS, EVENT_LOOP, EVENT_RARITY, eventCostBlockReason, eventRarityTier, formatEffectGains, formatEventCost, loopDcFor, loopMultiplier, scaleEffectForLoop } from "./events-base";
export type { Effect, EventDef, EventOptionDef, RelSpec } from "./events-base";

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
export interface TechDef { id: string; name: string; desc: string; kind: TechKind; bonusPct: number; legacyCost: number; grade: TechGrade; layers: number | null }
// U-627 无灵根：灵根池第十一种（roots.json 的 noroot）与无灵根
// 开局自带的起步功法 id——两处各只在一处维护，创建/轮回降生与
// 各学习入口的拦截都读这里。
export const NO_ROOT_ID = "noroot";
export const NO_ROOT_STARTER_TECH_ID = "tech_fangu";
export interface TreasureDef { id: string; name: string; desc: string; legacyCost: number; effect: { stones?: number; cult?: number } }
export interface LocationDef { id: string; name: string; desc: string; minRealm: number; group: string }
export interface SectRankDef { id: string; name: string; contribNeed: number; realmNeed: number; stipend: number; cultivateBonus: number }
export interface EnemyDef { id: string; name: string; desc: string; tier: number; might: number; locations: string[] }
export interface MainlineChapter { need: number; title: string; text: string }
export interface ShopItemDef { name: string; base: number; desc: string }
export interface ShopDef { heal: ShopItemDef; cult: ShopItemDef; brk: ShopItemDef }
export type RelKind = "partner" | "master" | "disciple" | "friend" | "enemy";
// Q34：realm 为 NPC 境界序号（0 炼气 … 8 渡劫），供社交/决斗难度
// 按双方境界差计算（checks.ts 的 SOCIAL_REALM_DIFF / DUEL_CHECK）。
export interface NpcDef { id: string; name: string; title: string; desc: string; kind: RelKind; realm: number }
export interface DestinyDef {
  id: string; name: string; desc: string;
  might?: number; sense?: number; fortune?: number; body?: number;
  lifespanPct?: number; cultPct?: number; stones?: number; karma?: number;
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
});
const treasureSchema = z.strictObject({
  id: str, name: str, desc: str, legacyCost: num,
  effect: z.strictObject({ stones: num.optional(), cult: num.optional() }),
});
const locationSchema = z.strictObject({ id: str, name: str, desc: str, minRealm: num, group: str });
const sectRankSchema = z.strictObject({ id: str, name: str, contribNeed: num, realmNeed: num, stipend: num, cultivateBonus: num });
const enemySchema = z.strictObject({ id: str, name: str, desc: str, tier: num, might: num, locations: z.array(str) });
const chapterSchema = z.strictObject({ need: num, title: str, text: str });
const mainlineSchema = z.strictObject({ totalShards: num, caveUpgradeBase: z.array(num), chapters: z.array(chapterSchema) });
const realmsSchema = z.strictObject({ classicRealms: z.array(realmSchema) });
const shopItemSchema = z.strictObject({ name: str, base: num, desc: str });
const shopSchema = z.strictObject({ heal: shopItemSchema, cult: shopItemSchema, brk: shopItemSchema });
const npcSchema = z.strictObject({ id: str, name: str, title: str, desc: str, kind: relKindEnum, realm: num });
const destinySchema = z.strictObject({
  id: str, name: str, desc: str,
  might: num.optional(), sense: num.optional(), fortune: num.optional(), body: num.optional(),
  lifespanPct: num.optional(), cultPct: num.optional(), stones: num.optional(), karma: num.optional(),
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
export const GAMBLE_NODES: GambleNodesDef = load("gamble-nodes.json", gambleNodesSchema, gambleNodesJson);
export const CACHE_SITES: CacheSitesDef = load("cache-sites.json", cacheSitesSchema, cacheSitesJson);
export const SELF_BURIED: SelfBuriedDef = load("self-buried.json", selfBuriedSchema, selfBuriedJson);
export const DAOYUN_BEAD: DaoyunBeadDef = load("daoyun-bead.json", daoyunBeadSchema, daoyunBeadJson);
export const TIME_COSTS: TimeCostsDef = load("time-costs.json", timeCostsSchema, timeCostsJson);
export const ACTION_POINTS: ActionPointsDef = load("action-points.json", actionPointsSchema, actionPointsJson);
export const CRAFT_SKILLS: CraftSkillsDef = load("craft-skills.json", craftSkillsSchema, craftSkillsJson);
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
export const LEGENDS: LegendsDef = load("legends.json", legendsSchema, legendsJson);
export const CORPSE_REBIRTH: CorpseRebirthDef = load("corpse-rebirth.json", corpseRebirthSchema, corpseRebirthJson);
export const RETROCOGNITION: RetrocognitionDef = load("retrocognition.json", retrocognitionSchema, retrocognitionJson);
export const MINDSETS: MindsetsDef = load("mindsets.json", mindsetsSchema, mindsetsJson);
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

assertContentIntegrity();
