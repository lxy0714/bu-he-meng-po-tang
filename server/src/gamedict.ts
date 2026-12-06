// 轮回修仙跑团 — 数值字典与调参记录（第 60 批）。
//
// U-548 单文件数值表：全部境界/物品/敌人/地图/天赋/法则配置的
// 唯一入口。本游戏自 U-565 起内容本体在 content/*.json 分表存放
// （加内容只加数据），本模块把各表汇成一张 GAME_DICT 总表——
// 调参与评审只看这一处即可拿到全部数值表与其来源文件；各表本体
// 仍由 content.ts 做 zod 校验后加载，本模块只聚合引用、不复制
// 数值（改数值仍改 JSON，字典自动跟随，杜绝两处数值打架）。
//
// U-547 数值字典与调参 changelog 沉淀：FIELD_DICTIONARY 给核心
// 数值字段定统一命名（英文字段名 → 中文名/单位/归属表），
// TUNING_CHANGELOG 逐条记录数值变更（日期/表/字段/旧值→新值/
// 理由）。此后任何一批改数值，必须在 TUNING_CHANGELOG 追加一条
// （scripts/dictcheck.ts 校验格式与字典覆盖面）。
//
// U-549 actions 接口划分与错误码设计：ACTION_CATALOG 把全部
// 服务端 action 按「只读查询 query / 受控写入 command」两类登记，
// 错误统一走 actions.ts 的 withErrorLogging 出口（失败记入报错
// 记录槽并以同一形态抛回客户端）。新 action 必须在此登记分类，
// batch60test 以 Actions 全集对账，未登记即失败。

import {
  ACTION_POINTS, ARTIFACTS, CLASSIC_REALMS, COMBAT_ATTRS, COMMISSIONS, DEVIATION, ENEMIES,
  LOCATIONS, MAINLINE_CHAPTERS, NPCS, QUESTS, REINCARNATION_POINTS, ROOTS,
  SECT_RANKS, SHOP, TALENTS, TECHNIQUES, TIME_COSTS, TREASURES,
} from "./data";
import { EVENTS } from "./events-base";

/** U-548：数值总表。key = 逻辑表名，source = 本体文件，rows = 条数（对象表按字段计）。 */
export const GAME_DICT = {
  version: 1,
  tables: {
    realms: { source: "content/realms.json", data: CLASSIC_REALMS },
    roots: { source: "content/roots.json", data: ROOTS },
    talents: { source: "content/talents.json", data: TALENTS },
    artifacts: { source: "content/artifacts.json", data: ARTIFACTS },
    techniques: { source: "content/techniques.json", data: TECHNIQUES },
    locations: { source: "content/locations.json", data: LOCATIONS },
    enemies: { source: "content/enemies.json", data: ENEMIES },
    npcs: { source: "content/npcs.json", data: NPCS },
    shop: { source: "content/shop.json", data: SHOP },
    mainline: { source: "content/mainline.json", data: MAINLINE_CHAPTERS },
    timeCosts: { source: "content/time-costs.json", data: TIME_COSTS },
    actionPoints: { source: "content/action-points.json", data: ACTION_POINTS },
    reincarnationPoints: { source: "content/reincarnation-points.json", data: REINCARNATION_POINTS },
    sectRanks: { source: "content/sect-ranks.json", data: SECT_RANKS },
    treasures: { source: "content/treasures.json", data: TREASURES },
    commissions: { source: "content/commissions.json", data: COMMISSIONS },
    quests: { source: "content/quests.json", data: QUESTS },
    deviation: { source: "content/deviation.json", data: DEVIATION },
    combatAttrs: { source: "content/combat-attrs.json", data: COMBAT_ATTRS },
    events: { source: "content/events/*.json", data: EVENTS },
  },
} as const;

export type GameDictTable = keyof typeof GAME_DICT.tables;

export function gameDictRowCount(table: GameDictTable): number {
  const data = GAME_DICT.tables[table].data as unknown;
  if (Array.isArray(data)) return data.length;
  if (data && typeof data === "object") return Object.keys(data as Record<string, unknown>).length;
  return 0;
}

/** U-547：核心数值字段字典——字段命名全游戏统一以此为准。 */
export interface FieldDictEntry { field: string; label: string; unit: string; table: GameDictTable | "state"; note: string }
export const FIELD_DICTIONARY: readonly FieldDictEntry[] = [
  { field: "cultivation", label: "修为", unit: "点", table: "state", note: "当前小阶内修为；满 threshold 即可尝试突破" },
  { field: "totalCultivation", label: "总修为", unit: "点", table: "state", note: "本世累计获得修为（结算评级与折算基数）" },
  { field: "hp / maxHp", label: "气血 / 气血上限", unit: "点", table: "realms", note: "上限由境界基础盘决定" },
  { field: "mp / maxMp", label: "灵力 / 灵力上限", unit: "点", table: "realms", note: "上限由境界基础盘决定" },
  { field: "stones", label: "灵石", unit: "枚", table: "state", note: "局内层货币，死后清零（U-326）" },
  { field: "karma", label: "业力", unit: "点", table: "state", note: "影响突破难度与判官判决" },
  { field: "legacyPoints", label: "传承点", unit: "点", table: "state", note: "跨世货币，只赎装备/功法（U-002 分工）" },
  { field: "reincarnationPoints", label: "轮回点", unit: "点", table: "reincarnationPoints", note: "跨世货币，开局分配与再战天道（U-002/U-021）" },
  { field: "lifespan", label: "寿元", unit: "年", table: "realms", note: "境界基础寿元；age 达 lifespan 即寿终" },
  { field: "totalMonths", label: "累计月数", unit: "月", table: "timeCosts", note: "细时钟主轴，行动耗时皆以月计" },
  { field: "actionPoints", label: "行动点", unit: "点/年", table: "actionPoints", note: "年度上限见 action-points.json annualCap" },
  { field: "bond", label: "情谊", unit: "点（0–100）", table: "state", note: "NPC 关系值；关系类型由 kind 决定" },
  { field: "sectContrib", label: "宗门贡献", unit: "点", table: "sectRanks", note: "晋升门槛见 sect-ranks.json contribNeed" },
  { field: "shards", label: "记忆碎片", unit: "枚（0–9）", table: "mainline", note: "前世之谜主线进度，跨世累计" },
  { field: "breakFails", label: "突破连败", unit: "次", table: "state", note: "保底：每次失败下次难度递减（U-579 已验算）" },
  { field: "soulTalismans", label: "定魂符", unit: "张（0–3）", table: "deviation", note: "U-602 抢救道具持有数" },
  { field: "deviationInjuryUntil", label: "疗伤期至", unit: "累计月数", table: "deviation", note: "U-601 轻度走火/抢救后的带伤截止月" },
];

/** U-547：调参变更记录。此后改数值必须在此追加，旧条目不改写。 */
export interface TuningEntry { date: string; table: string; field: string; change: string; reason: string }
export const TUNING_CHANGELOG: readonly TuningEntry[] = [
  { date: "2026-12-04", table: "deviation.json", field: "heavyChancePct", change: "初版登记 35", reason: "第 59 批 U-601 走火入魔分轻重初版数值（草案，待用户追认）" },
  { date: "2026-12-04", table: "deviation.json", field: "talisman.basePrice / maxHeld", change: "初版登记 120 / 3", reason: "第 59 批 U-602 定魂符初版数值（草案，待用户追认）" },
  { date: "2026-12-04", table: "gamedict", field: "GAME_DICT / FIELD_DICTIONARY", change: "初版建立", reason: "第 60 批 U-548/U-547：数值总表与字段字典沉淀，自此变更逐条登记" },
  { date: "2026-12-04", table: "combat-attrs.json", field: "realmPerAttr / spdFortunePct / techniqueLingPct / masteredAtkBonus / lingCultPer / lingCultCap", change: "初版登记 6/5/3/6 · 40 · 20 · 4 · 500 · 40", reason: "第 61 批 U-615 战斗属性派生面板初版折算口径（派生展示，不改斗法判定）；spdFortunePct 初稿 25 验算时速度维境界来源占比 64% 过线，调到 40 后中盘样本四维单源占比全 ≤60%" },
  { date: "2026-12-04", table: "sub-currencies.json", field: "achievements.list", change: "新增 9 条（shardsLife/talentsSeen/lives 各 2 档 + deathKind 三死法）", reason: "第 61 批 U-560 成就注册表扩维：新度量与结算时死法成就，点数沿既有梯度（8–18 点）" },
];

/**
 * U-549：action 分类目录。query = 只读查询（不写存档），
 * command = 受控写入（经 withErrorLogging 统一错误出口）。
 * 未登记的 action 名按 command 处理（写入面从严），但
 * batch60test 要求全集显式登记——新 action 先来这里登记。
 */
export const QUERY_ACTIONS: ReadonlySet<string> = new Set([
  "getState",
  "exportSave",
  "listSaveSlots",
  "getErrorLogs",
]);

export type ActionClass = "query" | "command";
export function classifyAction(name: string): ActionClass {
  return QUERY_ACTIONS.has(name) ? "query" : "command";
}

/**
 * 第 61 批 U-566：游戏动作注册表（来源 A-06 Hades II 的动作注册
 * 思路）——游戏内动词（拜访/赠礼/双修/决斗/寄卖/洞府升级…）逐
 * 条登记其背后的服务端 action 与 kind 分发值，客户端按钮、AI
 * 陪跑（U-622）与帮助文案都从这一张表取「这个动词实际调哪个接
 * 口」，不再各处硬编码 action 名。登记纪律：action 必须是
 * Actions 全集里真实存在的动作、kind 必须是该 action 请求枚举
 * 里真实存在的值——batch61test 逐条对账（对不上即失败），防注
 * 册表与实现漂移。
 */
export interface ActionRegistryEntry { verb: string; label: string; action: string; kind?: string; note: string }
export const ACTION_REGISTRY: readonly ActionRegistryEntry[] = [
  { verb: "meet", label: "结识", action: "social", kind: "meet", note: "与 NPC 初次结识" },
  { verb: "visit", label: "拜访", action: "social", kind: "visit", note: "登门拜访已结识的 NPC" },
  { verb: "gift", label: "赠礼", action: "social", kind: "gift", note: "赠送礼物增进情谊" },
  { verb: "dual", label: "双修", action: "social", kind: "dual", note: "与道侣/知己双修" },
  { verb: "duel", label: "决斗", action: "social", kind: "duel", note: "与 NPC 约战决斗" },
  { verb: "guidance", label: "请前辈指点", action: "social", kind: "guidance", note: "向前辈请教修行" },
  { verb: "cultivate", label: "修炼", action: "act", kind: "cultivate", note: "打坐修炼积攒修为" },
  { verb: "breakthrough", label: "突破", action: "act", kind: "breakthrough", note: "冲击下一小阶/境界" },
  { verb: "explore", label: "探索", action: "act", kind: "explore", note: "探索当前地点（际遇来源）" },
  { verb: "rest", label: "休整", action: "act", kind: "rest", note: "休整恢复气血灵力" },
  { verb: "alchemy", label: "炼丹", action: "act", kind: "alchemy", note: "开炉炼丹" },
  { verb: "forge", label: "炼器", action: "act", kind: "forge", note: "炼制/精炼法宝" },
  { verb: "travel", label: "赶路", action: "travel", note: "前往另一地点" },
  { verb: "consign", label: "寄卖上架", action: "tradeBank", kind: "list", note: "把物品定价上架交易坊寄卖" },
  { verb: "caveUpgrade", label: "洞府升级", action: "economy", kind: "caveUpgrade", note: "升级洞府聚灵阵" },
];
