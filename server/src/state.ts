// 轮回修仙跑团 — 存档状态模型与引擎helper：设定默认值、存档读写（含旧存档
// 迁移）、境界/衰减/检定/效果结算。从 actions.ts 原样拆分，规则未动。

import type { Ctx } from "./platform";
import { GAME_SLOT, saveStorageFor } from "./storage";
import { applySaveFieldDefaults } from "./savefields";
import {
ACTION_POINTS, ACTION_POINT_LABELS, ANNUAL_EVENT_DEFS, ANNUAL_EVENTS, actionYearFor, ARTIFACTS, ARTIFACT_SOURCES, CLASSIC_REALMS, COMMISSIONS, CRAFT_SKILLS, CURRENT_EVENT_VERSION, DAILY_COMMISSIONS, ENEMIES, EXPLORE_TUNING, FORGE, LOCATION_DROPS, LOCATIONS, MAINLINE_CHAPTERS, MAINLINE_TOTAL_SHARDS, NO_ROOT_ID, NO_ROOT_STARTER_TECH_ID, ROUND_GOALS, SEALED_EGGS, SECRET_REALMS, SECT_RANKS, SELF_BURIED, SHOP, SHORT_REALMS, SIGN_INS, STAGES, TECHNIQUES, TECHNIQUE_MASTERY, TIME_COSTS, TIMED_EVENTS, TREASURES, artifactById, birthBoonById, cacheClueAt, cacheClueTierOf, combatDc, commissionById, craftLevelDefFor, craftProficiencyFor, craftYieldPctFor, dailyCommissionById, defaultHiddenSlots, dropTierDef, eventReleasedForDeck, eventUnlockedForLife, exploreDepthTierFor, exploreTuningFor, locById, locationDropAt, clampImprint, imprintValuesFor, npcById, questById, roundGoalById, randomExploreEventById, randomExploreModeById, sealedEggAtLocation, secretRealmAt, RELIC_SITES, relicTreasureLabel, selfBuriedGuardianStats, signInByLocation, signInTierDef, techById, techLayerBreakdown, techLayerText, techTotalPoints, techniqueProfGainFor, timeCostMonths, timedEventById, travelMonthsTo, CACHE_CLUE_TIER_MAX,
GRID_CELL_TYPES, GRID_EXPLORE, IMMORTAL_FATE_DRAW_COUNT, RESONANCE, CAVE_ENCOUNTERS, FORMS, HERITAGE_CONTEST, WONDERS, wonderById, SPIRIT_TREASURES, CORPSE_REBIRTH, RETROCOGNITION, STRONGHOLDS, mindsetPoolForLife, mindsetTierForLife, nextMindsetTierForLife, huntBeastById, huntBeastStats, formById, breakthroughBossFor, gridEventPoolFor, gridFallbackEventsFor, gridPoemFor, heritageRivalStats, heritageZoneAt, immortalFateById, immortalFatePoolFor, realmEntryUnlocked, tribulationFor,
BLUFF_ENCOUNTERS, bluffFoeStats, bluffSectBonusFor,
BEAST_TIDE, beastFoeStats, beastHoldDcFor, beastPrepModifierFor, beastTideYearOf, beastWarnYearOf,
ERA_EVENTS, eraDefById, type EraDef,
CALAMITY_CHAIN, calamityCultivationFor, calamityRingAt, calamityWatchCultivationFor, type CalamityRingDef,
type ActionPointKey, type ArtifactDef, type ArtifactFx, type BluffSkinDef, type BreakthroughBossDef, type CaveSkinDef, type CommissionDef, type CorpseIdentityDef, type DailyCommissionDef, type EnemyDef, type ExploreDepthTierDef, type ForgeTierDef, type FormDef, type FormEventDef, type GridCellType, type HeritageZoneDef, type HuntSpeciesDef, type ImmortalFateDef, type LegendChoiceDef, type LegendDef, type LocationDef, type MindsetEventDef, type MindsetTierDef, type QuestDef, type QuestObjectiveKind, type QuestReward, type QuestStageDef, type RandomExploreGrant, type RandomExploreModeId, type RealmDef, type RelKind, type RelicSiteDef, type RetroProfileDef, type RoundGoalDef, type RoundGoalKind, type SealedEggDef, type SecretRealmDef, type SignInSpotDef, type StrongholdSiteDef, type TalentDef, type TechDef, type TechniqueProfSource, type TimedEventDef, type TimedRepDelta, type TimeCostKey, type TribulationDef, type WonderItemDef, type SpiritTreasureItemDef
} from "./data";
import { ATTR_NAME, EVENTS, eventCostBlockReason, formatEffectGains, type Effect, type EventDef } from "./events";
import { SeededRng, makeSeed, randomSet, uniformTable, weighted, weightedDeckCards } from "./rng";
import { BREAKTHROUGH_PITY_CAP, assertModifierChain, assertRollMode, breakthroughPityModifier, breakthroughPityReduction, buildCheckDetail, evaluateDiceExpression, formatModifierTrace, runModifiersAfter, runModifiersBefore, type CheckDetail, type CheckModifier, type CheckModifierContext, type ModifierTraceEntry, type RollMode } from "./dice";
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
}
// U-570：lastRoll 除原有汇总数字外，带一份结构化判定明细（detail，
// 见 dice.ts 的 CheckDetail）；旧存档的 lastRoll 没有 detail，客户端
// 回退到原汇总展示，读入不受影响。
export interface LastRoll { label: string; dice: number; bonus: number; total: number; dc: number; success: boolean; text: string; detail?: CheckDetail }

export interface Keepsake { kind: "artifact" | "technique" | "treasure"; id: string; locationId?: string }
// Q18 社交：一段关系。bond 对友好关系是情谊（0–100），对仇敌是仇怨（0–100）。
export interface Relation { npcId: string; name: string; kind: RelKind; bond: number; note: string }
export interface Pills { heal: number; cult: number; brk: number }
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
  caveClaimedLife: number;
  destinyId: string; sectRankId: string; sectContrib: number;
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
}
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
}
export interface MemoryFragment { id: number; lifeNo: number; label: string; detail: string }
export interface PendingKeepsake {
  kind: "artifact" | "technique" | "treasure"; id: string; name: string; desc: string; cost: number;
  // U-618：仅法宝候选带门槛信息——minRealm/minRealmName 为该宝的境界
  // 使用门槛，locked 为本世止步境界未达门槛（候选仍列出、明示原因、
  // 不可点选），lockReason 是给玩家看的不可选原因。遗藏候选不带
  // 这些字段，口径不变。
  minRealm?: number; minRealmName?: string; locked?: boolean; lockReason?: string;
  // U-626：仅功法候选带品阶标识（grade，techniques.json 的 grade
  // 字段），结算面板据此在功法赎回卡上标品阶。
  grade?: string;
}
// Q13：降生抽选——出身/命格/灵根/天赋各自独立，各抽 3 个候选，
// 每项可随机（random=true）或自选其一（value 给出候选值）。
// 姓名不走抽选：自填，或降生时从姓名池全池随机（用户 2026-11-11 定）。
export interface BirthChoice { pool: string[]; value: string; random: boolean }
export interface BirthDraw {
  origin: BirthChoice; destiny: BirthChoice; root: BirthChoice;
  talentChoices: TalentDef[]; chosenTalents: string[];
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
export interface Reincarnation {
  grade: string; legacyEarned: number;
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
}
export interface LogEntry { id: number; lifeNo: number; kind: string; text: string }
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
  // U-426：跨世因果清单（前人因果活条目，只增不删、轮回不清
  // 零）；旧存档缺失时由存档字段注册表补 []（从未结过前人因
  // 果，与新档同口径）。
  karmaLedger: KarmaEntry[];
  // U-431：跨世见证集（旁观大事件的见证记录，只增不删、轮回
  // 不清零；每则传说全存档至多见证一次）；旧存档缺失时由存
  // 档字段注册表补 []（从未见证过传说，与新档同口径）。
  witnessedLegends: WitnessedLegend[];
  // U-432：借尸转生凭据单槽（见 CorpseCredential）——null =
  // 当前没有未使用的凭据。探索取得、本世内持有并跨死亡保
  // 留到轮回结算；轮回落定时清槽（选借尸则消耗、不选则作
  // 废）。旧存档缺失时由存档字段注册表补 null。
  corpseCredential: CorpseCredential | null;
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
  return { settings: defaultSettings(), rulesLocked: false, character: null, lives: [], log: [], logSeq: 0, fragments: [], karmaLedger: [], witnessedLegends: [], corpseCredential: null, retroUnlocked: false, buried: [], selfBuried: null, daoyunBead: null, reincarnation: null, birthDraw: null, mainline: { shards: 0, done: false }, shardsAtLifeStart: 0, reincarnationPoints: 0, birthBoost: null, lifeAlloc: { might: 0, sense: 0, fortune: 0, body: 0 }, birthBoons: [], signInCodex: [], knowledgeCodex: {}, sealedEggs: emptySealedEggState(), rngSeq: 0, rngState: null, worldMonths: 0, beastTide: emptyBeastTideState(), calamityChain: emptyCalamityChainState() };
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
export function locUnlocked(c: Character, loc: LocationDef): boolean {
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
    // U-390：日常委托按批刷新（读档期派生处理：本批已过期即整批
    // 换新——上批未办妥的就此作罢、不惩罚、无声望变动；角色已陨
    // 落时不刷新，本世日常委托随轮回清空）。
    // U-611：刷新前先把旧存档按年龄口径的 dayAge 对齐成累计月份
    // 口径的 batchMonth（当前批次保留、不连刷，见 migrateDailyClock）。
    migrateDailyClock(parsed);
    ensureDailyBoard(parsed);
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
    // U-626：功法层数读档迁移——当前角色 techProgress 里仍带旧
    // prof（0–100 熟练度）的条目按比例换算改写为 points（层数口
    // 径），已精通的修满；图鉴与印记不动。幂等，与图鉴回填同为
    // 读档期派生处理，结果随后续动作存档一并持久化；导入存档同
    // 经 loadState、一并覆盖。
    migrateTechProgressLayers(parsed);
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
  state.log.unshift({ id: state.logSeq, lifeNo, kind, text });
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
  // U-416：灵力紊乱到期结算挂同一时间推进口——累计月份越过到
  // 期月份即消散（记一条日志并清零），不依赖任何动作类型。
  settleResonanceDisorder(state);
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
    sectRankIdx: Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId)),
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
    sectRankIdx: Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId)),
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
    sectRankIdx: Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId)),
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
  advanceMonths(state, timeCostMonths(key));
}
/** 按目的地推进旅行耗时（配置表 travelMonths，1–6 月）。 */
export function advanceTravelMonths(state: GameState, locationId: string): void {
  advanceMonths(state, travelMonthsTo(locationId));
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

export function checkDeath(state: GameState, cause: string) {
  const c = state.character;
  if (!c || c.dead) return;
  if (c.hp <= 0) {
    c.hp = 0; c.dead = true; c.deathCause = cause;
    pushLog(state, c.lifeNo, "death", `第${c.lifeNo}世陨落：${cause}。享年${ageMonthsText(c.totalMonths)}，止步${realmText(c, state.settings)}。`);
  } else if (c.totalMonths >= lifespanMonthsOf(c)) {
    c.dead = true; c.deathCause = "寿元耗尽，坐化于洞府之中";
    pushLog(state, c.lifeNo, "death", `第${c.lifeNo}世寿终：享年${ageMonthsText(c.totalMonths)}，止步${realmText(c, state.settings)}。`);
  }
}
export function applyEffects(state: GameState, eff: Effect, opts?: { decayed?: boolean }) {
  const c = state.character;
  if (!c) return;
  const stonesBefore = c.stones;
  const resilient = c.talentIds.includes("t_resilient");
  const wealthy = c.talentIds.includes("t_wealth");
  const social = c.talentIds.includes("t_social");
  if (eff.cult) {
    let v = eff.cult;
    if (v > 0 && opts?.decayed) v = Math.max(1, Math.floor(v * decayMult(c.groupCounts[locById(c.locationId)?.group ?? ""] ?? 0)));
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
    if (v > 0 && wealthy) v = Math.floor(v * 1.5);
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

// Q16：发放记忆碎片；跨过章节门槛时记一笔，集满时主线达成（一次性奖励）。
export function grantShards(state: GameState, n: number) {
  const c = state.character;
  const before = state.mainline.shards;
  state.mainline.shards = Math.min(MAINLINE_TOTAL_SHARDS, before + n);
  if (state.mainline.shards <= before || !c) return;
  const unlocked = MAINLINE_CHAPTERS.filter((ch) => state.mainline.shards >= ch.need).length;
  const wasUnlocked = MAINLINE_CHAPTERS.filter((ch) => before >= ch.need).length;
  if (unlocked > wasUnlocked) {
    const ch = MAINLINE_CHAPTERS[unlocked - 1];
    if (ch) pushLog(state, c.lifeNo, "mainline", `🧩 前世之谜推进：记忆碎片 ${state.mainline.shards}/${MAINLINE_TOTAL_SHARDS}，揭开第${unlocked}章「${ch.title}」。`);
  }
  if (state.mainline.shards >= MAINLINE_TOTAL_SHARDS && !state.mainline.done) {
    state.mainline.done = true;
    c.legacyPoints += 5;
    pushLog(state, c.lifeNo, "mainline", "🧩 前世之谜全解：玄微真人的记忆尽数归位！得传承点 +5，此后每世降生携带前世道果（神识 +4、机缘 +4）。");
  }
}

// Q18：结下或加深一段关系（同 NPC 已有关系时只调整 bond，不重复建）。
export function addRelation(state: GameState, c: Character, npcId: string, kind: RelKind, bond: number, note: string) {
  const npc = npcById(npcId);
  if (!npc) return;
  const existing = c.relations.find((r) => r.npcId === npcId);
  if (existing) {
    existing.bond = Math.max(0, Math.min(100, existing.bond + (existing.kind === "enemy" ? bond : 10)));
    return;
  }
  c.relations.push({ npcId, name: npc.name, kind, bond, note });
  const kindLabel = kind === "partner" ? "道侣" : kind === "master" ? "师父" : kind === "disciple" ? "徒弟" : kind === "enemy" ? "仇敌" : "道友";
  pushLog(state, c.lifeNo, "social", kind === "enemy"
    ? `⚔️ 结下仇敌：${npc.name}（${npc.title}）——${note}仇怨 ${bond}，深了会来寻仇。`
    : `🤝 结下${kindLabel}：${npc.name}（${npc.title}）——${note}。`);
}
export function hasRelationKind(c: Character, kind: RelKind): boolean {
  return c.relations.some((r) => r.kind === kind);
}
export function bumpGroupCount(c: Character) {
  const g = locById(c.locationId)?.group ?? c.locationId;
  c.groupCounts[g] = (c.groupCounts[g] ?? 0) + 1;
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
  const pool = EVENTS.filter((e) => eventUnlockedForLife(e.id, lifeNo) && eventReleasedForDeck(e.id, deckVersion));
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
  const pool = EVENTS.filter((e) => e.locations.includes(c.locationId) && eventUnlockedForLife(e.id, c.lifeNo) && eventReleasedForDeck(e.id, c.deckVersion) && !(e.id === "cave_takeover" && c.caveClaimedLife === c.lifeNo));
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

export function rollCheck(state: GameState, c: Character, attr: string, dc: number, extraBonus = 0, modifiers: CheckModifier[] = [], rollMode: RollMode = "normal", opts: RollCheckOpts = {}): { dice: number; bonus: number; total: number; dc: number; success: boolean; detail: CheckDetail; scaledMargin: number } {
  assertRollMode(rollMode);
  const system: CheckSystem = opts.system ?? "explore";
  const attrValue = attrOf(c, attr);
  // U-563：承世玉每层加分出自检定配置表（extraPointsPerLevel.jadeLayer）。
  const jadeBonus = c.jadeLayers * CHECK_CONFIG.extraPointsPerLevel.jadeLayer;
  // Q34：本次掷骰的动态范围现算（不进存档）。撑起范围的属性被吸收
  // （absorbed）时不再进固定修正，防重复计算；基准修正 bonusBaseline
  // 仍按 d150 时代口径（属性 + 承世玉 + 额外加成）算，供难度等概率
  // 换算（rescaleDc）保持成功率曲线不变。
  const sectRankIdx = Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId));
  const range = diceRangeFor(system, {
    attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx, sectRankIdx, bond: opts.bond ?? 0, craftLevel: opts.craftLevel ?? 0,
  });
  const bonusBaseline = attrValue + jadeBonus + extraBonus;
  const bonus = bonusBaseline - (range.absorbed ? attrValue : 0);
  const dcScaled = rescaleDc(dc, bonusBaseline, bonus, range.lo, range.hi);
  const attrLabel = ATTR_NAME[attr] ?? attr;
  const bonusParts = [{ label: range.absorbed ? `${attrLabel}（计入骰面 ${range.lo}~${range.hi}）` : attrLabel, value: range.absorbed ? 0 : attrValue }];
  if (jadeBonus !== 0) bonusParts.push({ label: "承世玉", value: jadeBonus });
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
  // U-439：灵气潮汐世突破难度按相对差距下调一档（基准标
  // 尺档步 tideBreakthroughDcStep，灵气充沛、关窍易开）
  // ——潮汐收益侧的突破字段。本函数是结算与风险预览的共
  // 同参数点，预览显示的难度与成功率与实掷同源；平世与
  // 遗迹世不进此支、逐字不变。
  if (eraKindOf(c) === "tide") dc = Math.max(1, dc - ERA_EVENTS.tideBreakthroughDcStep);
  // U-419：突破类仙命的情境加成并入既有额外加成（与业力/破境助力
  // 同一构成，不动难度与骰面）。
  const extraBonus = breakthroughBonusFor(fx?.karmaShield && c.karma < 0 ? 0 : c.karma, c.talentIds, c.breakBonus) + fateCheckBonus(c, "breakthrough");
  return { dc, extraBonus, fx };
}

export interface BreakthroughPreview {
  majorNext: boolean;
  diceLo: number; diceHi: number; bonus: number; dc: number;
  successPct: number;
  pityFails: number; pityReduction: number; pityCap: number; pityNextReduction: number;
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
  const jadeBonus = c.jadeLayers * CHECK_CONFIG.extraPointsPerLevel.jadeLayer;
  const sectRankIdx = Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId));
  const range = diceRangeFor("breakthrough", {
    attr: BREAKTHROUGH_CHECK.attr, attrValue,
    fortune: attrOf(c, "fortune"), sense: attrOf(c, "sense"),
    realmIdx: c.realmIdx, sectRankIdx, bond: 0, craftLevel: 0,
  });
  const bonusBaseline = attrValue + jadeBonus + extraBonus;
  const bonus = bonusBaseline - (range.absorbed ? attrValue : 0);
  const dcScaled = rescaleDc(dc, bonusBaseline, bonus, range.lo, range.hi);
  const ctx: CheckModifierContext = { dc: dcScaled, bonus, dice: null, total: null, success: null };
  runModifiersBefore([breakthroughPityModifier(c)], ctx);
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
    lightPct: pct1(1 - severeProb), severePct: pct1(severeProb), shieldPct: pct1(shieldChance),
    failHpLoss: BREAKTHROUGH_CHECK.failHpLoss,
  };
}

// 副职/情境天赋检定加成（炼丹/炼器/垂钓/灵田/赌石/镇魔与论道/草木
// 机缘）：加分表在 U-563 检定配置表（checks.ts 的 CRAFT_TALENT_POINTS /
// EVENT_TALENT_RULES）一处维护，此处只转发，数值逐字不变。
export function craftBonusFor(c: Character, kind: string): number {
  return craftTalentBonus(c.talentIds, kind);
}
// U-464：某阶矿石的持有数（存档字段 ores，缺键 = 0）。
export function oreCountFor(c: Character, oreId: string): number {
  const v = c.ores?.[oreId];
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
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
export function craftProficiencyOf(c: Character, kind: string): number {
  return craftProficiencyFor(craftUsesFor(c, kind));
}
// U-482：某门副职的熟练度等级（Q34 副职 d60 的「副职等级」新口径，
// 取代旧的天赋有无 1/0 代理；U-619 炼制双门槛读的炼器等级即
// craftLevelFor(c, "forge")）。等级表出自配置表 craft-skills.json。
export function craftLevelFor(c: Character, kind: string): number {
  return craftLevelDefFor(craftUsesFor(c, kind)).level;
}
// U-482：某门副职当前等级的破限产量加成%（成功收益放大，结算点
// 在 actions-play 的副职分支；入门档为 0）。
export function craftYieldPctOf(c: Character, kind: string): number {
  return craftYieldPctFor(kind, craftLevelFor(c, kind));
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

// 一门功法在当前角色身上的有效修炼加成%：未精通 = 功法基础
// bonusPct；已精通 = 基础 + 配置表精通档步长（上升一档）。
export function techEffectiveBonusPctOf(c: Character, tech: TechDef): number {
  return tech.bonusPct + (techProgressOf(c, tech.id).mastered ? TECHNIQUE_MASTERY.masteryBonusStepPct : 0);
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
  const cur = techProgressOf(c, tech.id);
  // U-086：本世重学的功法（图鉴在册）涨幅带一小个加成倍率——
  // 实际涨幅 = round(基础涨幅 × (1 + 加成%/100))，最低 1；初学
  // 按基础涨幅原样结算。U-614：加成% 按本世重学时锁定的印记强
  // 度快照（cur.relearnImprint，缺失按 t=100）换算。
  const baseGain = techniqueProfGainFor(source);
  const relearnValues = imprintValuesFor(cur.relearnImprint ?? 100, tech);
  const gain = cur.relearned
    ? Math.max(1, Math.round(baseGain * (1 + relearnValues.gainBonusPct / 100)))
    : baseGain;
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
// 把法宝的生效状态与当前境界对齐：该生效而未生效 → 补加成并记解封
// 日志；不该生效而生效中 → 收回加成（封存，法宝本身保留在栏位）。
// 角色已陨落时只对齐数值、不写日志（结算挑选的门槛另按陨落时境界
// 在 buildReincarnation 里判定，不读这里的加成状态）。
export function syncArtifactGate(state: GameState, c: Character): void {
  const gate = artifactGate(state, c);
  if (!gate.def) { c.artifactBonusApplied = false; return; }
  if (gate.usable && !c.artifactBonusApplied) {
    applyArtifactBonus(c, gate.def.id);
    c.artifactBonusApplied = true;
    if (!c.dead) pushLog(state, c.lifeNo, "artifact", `🗡️ 本命法宝解封：「${gate.def.name}」——境界已至${gate.minRealmName}，法宝认主，属性加成生效（${gate.def.desc}）。`);
  } else if (!gate.usable && c.artifactBonusApplied) {
    removeArtifactBonus(c, gate.def.id);
    c.artifactBonusApplied = false;
    if (!c.dead) pushLog(state, c.lifeNo, "artifact", `🔒 本命法宝封存：「${gate.def.name}」需${gate.minRealmName}境方能认主，当前境界不足——法宝保留在身、暂不可用，境界达到后自动解封。`);
  }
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

// ---------- Q15 斗法结算（fight 动作与 U-381 路线战斗/精英节点共用） ----------
// 自 actions-world 的 fight 动作原样抽出：难度按敌手境界定（combatDc），
// 掷斗法骰 d20（Q34，战力计入骰面），胜负奖励/伤势按归一化胜势差浮
// 动结算，耗时一年。调用方负责各自的守卫（地点校验、待决事件、路线
// 状态）与周衰减键刷新；结算数值与日志文案与抽出前逐字一致。
export function resolveFight(state: GameState, c: Character, enemy: EnemyDef, depth?: { tierName: string; combatDcBonus: number; rewardMult: number }, opts?: { nonLethal?: boolean; checkModifiers?: CheckModifier[] }): void {
  // U-563：斗法难度公式在检定配置表（COMBAT_CHECK / combatDcFor，
  // data.ts 的 combatDc 转发至此），数值逐字不变。
  // U-418：纵深探索的路线战斗/精英节点由调用方（chooseRouteNode）
  // 传入当前纵深档——敌手难度在既有 combatDc 之上加配置上浮、
  // 获胜缴获按配置倍率放大；不传（斗法动作、秘境 Boss、渡劫等
  // 其余调用方）时与 U-418 之前逐字一致。
  const dc = combatDc(enemy) + (depth?.combatDcBonus ?? 0);
  const depthDcNote = depth && depth.combatDcBonus > 0 ? `纵深${depth.tierName}：敌手难度 +${depth.combatDcBonus}。` : "";
  // Q34：斗法系统骰面 d20（上下限随战力现算）；胜势差用归一化值
  // （scaleMargin 换算回基准标尺），奖惩公式与数值结构不变。
  // U-419：斗法类仙命的情境加成走 extraBonus 既有通道（无此仙
  // 命时为 0、逐字不变）。
  // U-430：猎杀宝术的斗法判定加成同走 extraBonus 通道、与仙命
  // 分开记账叠加（huntArtCheckBonus，未学宝术时为 0、逐字不
  // 变）——宝术是「以战养战」的落点：前一场猎杀所得，自下一
  // 场斗法起强化判定。
  const roll = rollCheck(state, c, COMBAT_CHECK.attr, dc, fateCheckBonus(c, "combat") + huntArtCheckBonus(c), opts?.checkModifiers ?? [], "normal", { system: "combat" });
  const margin = roll.scaledMargin;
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
    applyEffects(state, { stones, cult, karma: enemy.tier >= 2 ? 3 : 1 });
    // U-388：斗法获胜推进本地点的「斗法」类委托进度（结算数值不变）。
    bumpCommissions(state, "fight", c.locationId);
    // U-389：斗法获胜同样推进本地点的「斗法」类限时帖进度。
    bumpTimedEvents(state, "fight", c.locationId);
    // U-407：斗法获胜同样推进连环任务当前阶段的「斗法」目标。
    bumpQuests(state, "fight", { locationId: c.locationId });
    const text = margin >= 40
      ? `摧枯拉朽！你以压倒之势击败${enemy.name}，缴获灵石 ${stones}、修为精进 ${cult}。`
      : `一番恶斗，你击败了${enemy.name}，缴获灵石 ${stones}、修为精进 ${cult}。`;
    const depthWinNote = depthMult ? `纵深${depth?.tierName ?? ""}夺宝：缴获与修为按 ×${depthMult} 结算。` : "";
    c.lastRoll = { label: `斗法·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: crit ? `${text}（天罚雷珠暴击：缴获与修为 ×1.5）` : text, detail: roll.detail };
    pushLog(state, c.lifeNo, "fight", `斗法胜：${enemy.name}（判定明细：${roll.detail.text}，胜势 +${margin}）：灵石 +${stones}、修为 +${cult}。${crit ? "天罚雷珠骤然炸响——暴击！缴获与修为按 ×1.5 结算。" : ""}${depthDcNote}${depthWinNote}`);
  } else {
    const dmg = 14 + enemy.tier * 9 + Math.min(34, Math.floor(-margin / 2));
    const hpBefore = c.hp;
    applyEffects(state, { hp: -dmg });
    // U-428 不致死口径（opts.nonLethal，传承争夺与 U-430 猎杀
    // 夺宝传入）：
    // 败北伤害钳制气血最低 1 点——争夺之战点到为止，这一战本身
    // 绝不致死；钳制后 hp ≥ 1，下方遁逃法宝分支（hp ≤ 0 才掷）
    // 自然不触发。钳制触发时文案与日志按实际扣减量（扣前气血
    // −1）打印并注明原伤，避免名义伤害与实际落点对不上账。不
    // 传 opts 的其余斗法调用方逐字不变。
    const clamped = !!opts?.nonLethal && c.hp < 1;
    if (clamped) c.hp = 1;
    const shownDmg = clamped ? Math.max(0, hpBefore - 1) : dmg;
    const clampNote = clamped ? `（此战点到为止：此击原可伤 ${dmg} 点，钳制不致死——实扣 ${shownDmg} 点，气血留 1 点）` : "";
    const text = (margin <= -40
      ? `完全不是对手——${enemy.name}的攻势如山压来，你重伤遁走，气血 −${shownDmg}。`
      : `你败给了${enemy.name}，带伤退走，气血 −${shownDmg}。`) + clampNote;
    c.lastRoll = { label: `斗法·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text, detail: roll.detail };
    pushLog(state, c.lifeNo, "fight", `斗法败：${enemy.name}（判定明细：${roll.detail.text}，败势 ${margin}）：气血 −${shownDmg}。${clampNote}${depthDcNote}`);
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
  }
  // U-612：斗法即施展——当前修习功法在本场斗法中施展一次，熟练
  // 度按配置表 combatGain 增长（胜负都算施展；resolveFight 每次
  // 斗法动作只结算一遍，同一动作内不重复刷）。臻至精通的明示由
  // gainTechniqueProficiency 记编年史。
  gainTechniqueProficiency(state, "combat");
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
export function bumpQuests(state: GameState, kind: QuestObjectiveKind, hook: { locationId?: string; npcId?: string } = {}): void {
  const c = state.character;
  if (!c || c.dead || !c.quests) return;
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
  // U-439：遗迹开启世地点掉落更易出——命中概率经 eraDropChancePct 放大（其余世原概率）。
  if (!rngForNext(state, "drop:page").chance(eraDropChancePct(c, LOCATION_DROPS.chancePct) / 100)) return false;
  const tech = techById(drop.techniqueId);
  if (!tech) return false;
  const td = dropTierDef(drop.tier);
  const locName = locById(c.locationId)?.name ?? c.locationId;
  // U-627：无灵根硬分流——残页是引气类功法时学不了，明示原因
  // 并按所在品质档 fallback 折作参悟（与槽位已占口径一致）。
  if (techniqueBlockedByNoRoot(c, tech)) {
    applyEffects(state, td.fallback);
    pushLog(state, c.lifeNo, "treasure", `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——「${tech.name}」的失传篇页（${tech.desc}）。无灵根，无法引气：这门引气类功法你天生感应不到灵气、学不了，残页只得折作参悟：${formatEffectGains(td.fallback)}（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
    return true;
  }
  if (!c.techniqueId) {
    c.techniqueId = tech.id;
    // U-086：学会当刻收录知识图鉴；图鉴已有 = 重学（起始熟练度
    // 与涨幅加成由 recordTechniqueLearned 落定，日志明示）。
    const learnInfo = recordTechniqueLearned(state, c, tech.id);
    // U-408：残页学会一门功法是单轮目标的一种可观测钩子（折作
    // 参悟/无灵根学不了不算学会，不推进）。
    bumpRoundGoal(state, "page", 1);
    pushLog(state, c.lifeNo, "treasure", learnInfo.relearned
      ? `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）。这门功法已载于知识图鉴，前世参悟犹在：重学入手，本世自${techLayerText(tech, learnInfo.startPoints)}起步、增长 +${learnInfo.gainBonusPct}%（精通印记·${imprintLabelFor(learnInfo.imprint)}，强度 ${imprintTextFor(learnInfo.imprint)}/100；此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`
      : `📜 地点掉落 · 功法残页：在「${locName}」的际遇余烬里，你拾得一页${td.label}功法残页——正是「${tech.name}」的失传篇页（${tech.desc}）残页入手、就地参悟，你学会了这门功法，并录入知识图鉴——学会即永久解锁，轮回不清空（此地掉落${td.label}残页，掉落表见地图页「地点掉落」）。`);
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
  if (!rngForNext(state, "explore:hidden").chance(EXPLORE_TUNING.hiddenChancePct / 100)) return false;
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
  const learnable = candidates.filter((t) => !techniqueBlockedByNoRoot(c, t));
  const tech = learnable[0];
  if (!tech) {
    c.legacyPoints += SECRET_REALMS.techFallbackLegacyPoints;
    const reason = candidates.length === 0
      ? `这一界的${def.techGrade}阶功法你已尽数习得，典籍无字可传`
      : `无灵根，无法引气：这一界的${def.techGrade}阶未学功法皆是引气类，你天生感应不到灵气、学不了`;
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
// 战斗本体走既有单次掷骰斗法链 resolveFight（Q34 斗法 d20、胜势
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
  const learnable = candidates.filter((t) => !techniqueBlockedByNoRoot(c, t));
  const tech = learnable[0];
  if (!tech) {
    c.legacyPoints += SECRET_REALMS.techFallbackLegacyPoints;
    const reason = candidates.length === 0
      ? `这一府的${def.techGrade}阶功法你已尽数习得，传承无字可传`
      : `无灵根，无法引气：这一府的${def.techGrade}阶未学功法皆是引气类，你天生感应不到灵气、学不了`;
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
 * ——应战即计入每世一次）：战斗本体走既有单次掷骰斗法链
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
 * 调用）：战斗本体走既有单次掷骰斗法链 resolveFight（Q34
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
 * 入时共用）：战斗本体走既有单次掷骰斗法链 resolveFight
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
 * 与扣点后调用）：战斗本体走既有单次掷骰斗法链 resolveFight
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
    sectRankIdx: Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId)),
    bond: 0, craftLevel: 0,
  });
  // 与 rollCheck 的 combat 口径逐字对齐：基准修正 = 属性 + 承世
  // 玉 + 情境加成；战力被骰面吸收，生效修正 = 基准修正 − 属性。
  const bonusBaseline = attrValue + c.jadeLayers * CHECK_CONFIG.extraPointsPerLevel.jadeLayer + fateCheckBonus(c, "combat") + huntArtCheckBonus(c);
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
 * 点后调用）：战斗本体走既有单次掷骰斗法链 resolveFight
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
  // U-427：非人形态的寿元倾斜（灵植 ×1.3）——寿元上限刚按新境
  // 界表刷新时按形态倍率重叠一次（与降生落定同一倍率，只在换
  // 境刷新当刻生效，不随小境界叠乘）；人形世 formDefOf 为
  // null、逐字不变。
  if (realmChanged) {
    const fd = formDefOf(c);
    if (fd && fd.lifespanMult !== 1) c.lifespan = Math.floor(c.lifespan * fd.lifespanMult);
  }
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
/** 休整回血额外百分点（restHealPct 通道，占气血上限）。 */
export function fateRestHealPct(c: Character): number { return immortalFateValue(c, "restHealPct"); }
/** 年度行动点加成（actionPoints 通道）。 */
export function fateActionPointsBonus(c: Character): number { return immortalFateValue(c, "actionPoints"); }
/**
 * 判定情境加成（exploreBonus / combatBonus / breakthroughBonus
 * 三通道）：只加进 rollCheck 的 extraBonus（判定总值的加成
 * 构成），不动 Q34 骰面公式、不动任何难度阈值——与天赋/业力
 * 等既有加成同一条通道。
 */
export function fateCheckBonus(c: Character, system: "explore" | "combat" | "breakthrough"): number {
  return immortalFateValue(c, system === "explore" ? "exploreBonus" : system === "combat" ? "combatBonus" : "breakthroughBonus");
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
    sectRankIdx: Math.max(0, SECT_RANKS.findIndex((r) => r.id === c.sectRankId)),
    bond: 0, craftLevel: 0,
  });
  // 与 rollCheck 的 combat 口径逐字对齐：基准修正 = 属性 + 承世
  // 玉 + 情境加成（渡劫链的 extraBonus = 仙命 + 宝术，与 settle-
  // TribulationFight 传参一致）；战力被骰面吸收，生效修正 = 基
  // 准修正 − 属性。
  const bonusBaseline = attrValue + c.jadeLayers * CHECK_CONFIG.extraPointsPerLevel.jadeLayer + fateCheckBonus(c, "combat") + huntArtCheckBonus(c);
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
    c.pills.brk = Math.max(0, c.pills.brk - 1);
    pushLog(state, c.lifeNo, "breakthrough", `破境丹药力在渡劫中化尽，助你稳住新境——消耗破境丹 1 颗（丹药囊余 ${c.pills.brk} 颗）。`);
    // U-407：大境界突破至此才算完成，推进连环任务的「突破」目标。
    bumpQuests(state, "breakthrough", {});
    // U-618：跨境后封存法宝可能达门槛，统一对齐自动解封。
    syncArtifactGate(state, c);
    // U-419：渡劫成功、晋升落定——进入仙命三选一（突破流程的
    // 收尾段）：从新境界档候选池抽 3 条摆成待选，选定才算收
    // 尾；渡劫失败分支不走这里、不触发仙命。
    presentImmortalFateChoices(state, trib.targetRealmIdx);
    if (c.realmIdx === realms.length - 1 && c.stageIdx === 3) {
      pushLog(state, c.lifeNo, "breakthrough", "已至此界之巅——再进一步，便是渡劫飞升。（本团当前以此为顶点）");
    }
  } else {
    c.cultivation += trib.spentCultivation;
    c.breakFails = trib.breakFailsBefore;
    pushLog(state, c.lifeNo, "breakthrough", `🌧️ 劫后结算：这一劫没能渡过，你退回${realmText(c, state.settings)}——境界未失、修为未损（本次冲关的修为已全额退回）、破境丹未消耗、连败保底不变。养好伤便可再次冲${targetName}：重新突破判定、再渡雷劫。`);
  }
  c.tribulation = null;
}
