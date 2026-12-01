// 首页视图：角色面板、行动、事件、世界地图、轮回树、编年史。
// 分页（2026-11-13）：首页内部分 5 页——角色 / 地图探索 / 修炼宗门 /
// 社交经济 / 轮回历史，默认停在「角色」。只改排布：命轮与角色面板、宗门、
// 丹药囊等区块从原来的一整页长列里拆进各自的页；骰子结果与轮回结算
// 属于流程本身，常驻显示在分页签下方。规则、数值、存档与全部按钮
// 行为均未改动。（待决事件其后改走弹窗，见文件下方 EventModal 注。）
//
// 二级展开（2026-11-13，用户点名三项）：① 角色页贴片云与境界梯收进
// 「属性详情」折叠，主层只留命轮、进度条与一行摘要；② 人际改为总览行
// （仇敌置顶、组内情谊/仇怨高的在前），点名字展开情谊条与全部互动
// 按钮；③ 轮回树只默认展开最近两世，更早的世一行摘要、点开看全卡。
// 仍只改排布：所有按钮的接线、禁用条件与文案均未动。
//
// 待决事件弹窗（2026-11-21，用户批准）：待决事件的选择与结果改走
// EventModal 居中弹窗——有待决事件时覆盖全部页签/二级页呈现，选
// 完原地翻结果视图；页面流里不再有常驻事件卡。纯呈现层：事件内
// 容、选项、代价、判定与结算（服务端 chooseOption 链）一字未动；
// 渡劫三段与轮回结算仍在原位常驻。
//
// 信息架构整理（2026-11-21，用户批准方案，四页一次全整）：纯挪位置
// 与收纳方式，不改数值/规则/结算；角色页与主菜单不动。地图探索主屏
// 只留筛选条、本轮目标小条、地点探索与世界地图（秘境三槽状态并进
// 地点卡），模式探索+翻格+探索杂录信息面板入二级页「随机探索」，
// 委托板/连环/限时帖/日常委托/签到图鉴入二级页「委托」；修炼宗门
// 主屏留宗门（改默认折叠卡）/功法摘要/禁地夺丹/斗法，副职四门+熟
// 练度+锻造台+坊市矿行入二级页「副职」；社交经济主屏留人际/丹药
// 囊/洞府（归属含糊留原位），丹药铺/寄卖/遗藏/因果待办入二级页
// 「坊市」；轮回历史只把编年史改默认折叠。二级页均为页签内状态
// 切换（mapSub/sectSub/socialSub/historySub），切页签回来回主屏。

import { useEffect, useState } from "react";
import { playSfx, setMusicScene } from "./sfx";
import type { ActKind, BeastPrepKind, CommissionKind, DrawField, EconomyKind, PointsAttr, QuestKind, RandomExploreMode, RoundGoalKind, SectKind, SelfBuryKind, SocialKind, State, TimedEventKind, TribulationStep } from "./types";
import { ENEMY_PORTRAITS, LOCATIONS, NPC_PORTRAITS, PLAN_LABEL, TREASURE_OPTIONS, heroImg, heroPortraitFor, tribulationImg } from "./display-data";
import { Bar, Dice, FateWheel, GameIcon, Seal, ageTextOf } from "./widgets";
import type { GameIconName } from "./game-icons";
import { PendingEventModal } from "./EventModal";
import { ReincarnationPanel, memoryPreview } from "./ReincarnationPanel";
import { TechniquesPage } from "./TechniquesPage";
import { KnowledgeCodexPage } from "./KnowledgeCodexPage";

// ---------- game board ----------

const REL_META: Record<string, { icon: string; label: string }> = {
  partner: { icon: "侣", label: "道侣" },
  master: { icon: "师", label: "师父" },
  disciple: { icon: "徒", label: "徒弟" },
  friend: { icon: "友", label: "道友" },
  enemy: { icon: "仇", label: "仇敌" },
};
function bondTier(kind: string, bond: number): string {
  if (kind === "enemy") return bond >= 70 ? "不共戴天" : bond >= 45 ? "深仇大恨" : bond >= 20 ? "结怨" : "小隙";
  return bond >= 80 ? "生死之交" : bond >= 55 ? "莫逆之交" : bond >= 30 ? "相知" : "泛泛之交";
}

type BoardTab = "role" | "map" | "sect" | "social" | "history";
const BOARD_TABS: { id: BoardTab; gicon: GameIconName; label: string }[] = [
  { id: "role", gicon: "character", label: "角色" },
  { id: "map", gicon: "treasure-map", label: "地图探索" },
  { id: "sect", gicon: "pagoda", label: "修炼宗门" },
  { id: "social", gicon: "conversation", label: "社交经济" },
  { id: "history", gicon: "scroll-quill", label: "轮回历史" },
];

// 美术接入一期：地图地点类型标记（Game-icons，按地点 id 对位）——
// 渲染在地点卡地点名旁的半透明白底小牌上，压在图上可读。
const LOC_ICONS: Record<string, GameIconName> = {
  sect: "pagoda", market: "coins", realm: "crystal-ball", village: "village",
  cave: "cave-entrance", fields: "sprout", arena: "arena", demonfront: "gate",
  temple: "temple-gate", wilds: "mountains", border: "snowflake-1", falls: "waterfall",
  sunken: "castle", penglai: "island", underworld: "ghost",
};

// U-381 分叉路线：五种节点的展示文案（结算全在服务端，类型与既有
// 系统一一对应：战斗/精英=斗法、事件=牌堆事件、商店=行商买丹、休息=休整）。
const ROUTE_NODE_META: Record<string, { icon: string; label: string; sub: string }> = {
  combat: { icon: "战", label: "战斗", sub: "斗法 · 胜负按胜势差结算 · 耗 1 月" },
  elite: { icon: "锐", label: "精英", sub: "本地最强敌手 · 斗法结算 · 耗 1 月" },
  event: { icon: "缘", label: "事件", sub: "牌堆机缘 · 探索骰 d80 · 抉择不另耗时" },
  shop: { icon: "市", label: "商店", sub: "行商驻足 · 丹药与坊市同价" },
  rest: { icon: "憩", label: "休息", sub: "休整一月 · 回血 + 修为" },
};

// U-403 探索分类：探索内容按「爬塔 / 限时 / 单人挑战」三类组织，
// 分类是纯静态展示元数据——只决定地图探索页的筛选与小标签，不进
// 存档、不改任何入口的门槛、价格、耗时与结算。未实装的副本类内容
// （幻境、宝塔、九龙试炼、虚空境等）不造空入口、不留占位。
type ExploreCategory = "tower" | "timed" | "challenge";
const EXPLORE_CATEGORY_LABEL: Record<ExploreCategory, string> = { tower: "爬塔", timed: "限时", challenge: "单人挑战" };
const EXPLORE_FILTERS: { id: ExploreCategory | "all"; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "tower", label: "爬塔" },
  { id: "timed", label: "限时" },
  { id: "challenge", label: "单人挑战" },
];
// 入口卡片上的分类小标签（U-403）。
function CategoryTag({ cat }: { cat: ExploreCategory }) {
  return <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 align-middle text-[10px] font-bold text-[var(--gold)]">{EXPLORE_CATEGORY_LABEL[cat]}</span>;
}

// U-412 翻格遇事件：格子类型的展示字（类型 id 与池在服务端配置
// 表 grid-explore.json；此处只管格面呈现）。覆面格不显示类型——
// 服务端翻开前本就不下发类型，客户端无从窥牌。
const GRID_CELL_GLYPH: Record<string, string> = { combat: "战", fortune: "缘", rest: "憩", hunt: "猎", breakthrough: "悟" };

// U-402 随机探索：三类模式的展示文案（池与配比在服务端配置表
// random-explore.json；此处只管入口呈现）。三类只在文本与产出
// 倾向上区分：远征偏灵石、探秘偏材料、试炼塔偏修为。
// U-403 分类：远征/探秘归「单人挑战」，试炼塔归「爬塔」。
const RANDOM_EXPLORE_META: { mode: RandomExploreMode; icon: string; label: string; sub: string; category: ExploreCategory }[] = [
  { mode: "expedition", icon: "征", label: "远征", sub: "走镖护商 · 产出偏灵石", category: "challenge" },
  { mode: "delve", icon: "秘", label: "探秘", sub: "遗迹寻珍 · 产出偏材料（矿石/残页/丹药）", category: "challenge" },
  { mode: "tower", icon: "塔", label: "试炼塔", sub: "登塔闯关 · 产出偏修为", category: "tower" },
];

export function GameBoard({ state, busy, pendingKey, choosePending, chooseFailed, chooseErrorText, onAct, onTribulation, onChooseImmortalFate, onSelectCorpseRebirth, onRetrocognize, onRandomExplore, onStartGrid, onFlipGridCell, onCloseGrid, onChoose, onChooseRouteNode, onAbandonRoute, onTravel, onBury, onBuryItem, onRetrieveSelfBuried, onSealDaoyun, onRetrieveDaoyun, onJade, onPrepare, prepareFailed, onAllocatePoints, onResetDraw, onBuyBoon, onKeepsake, onSelectFreeTechnique, onReincarnate, onDraw, drawing, onChoice, onTalents, onSect, onSetPlan, onRunPlan, onClearPlan, onFight, onChallengeBoss, onEconomy, onSocial, onCommission, onQuest, onRoundGoal, onTimedEvent, onBeastPrep, onForgeArtifact, onBuyOre }: {
  state: State;
  busy: boolean;
  pendingKey: string | null;
  // 待决事件弹窗的提交状态（App 的 chooseM）：pending 供弹窗侦测
  // 结算落定、failed/errorText 供弹窗内错误呈现与手动重试。
  choosePending: boolean;
  chooseFailed: boolean;
  chooseErrorText: string | null;
  onAct: (kind: ActKind) => void;
  onTribulation: (step: TribulationStep) => void;
  // U-419 仙命三选一：选定一条候选（fateId）。面板按钮只看自身
  // 提交状态（pendingKey 的 fate: 前缀），不吃全局 busy——沿
  // 2026-11-21 弹窗卡死修复的解耦口径，免得无关请求悬挂时把
  // 必选流程堵死。
  onChooseImmortalFate: (fateId: string) => void;
  // U-433 寿元回溯发动：对一位已结识 NPC（npcId）消耗 1 次机
  // 会 + 寿元 5 年换其一生的一条真信息；按钮只看自身提交状
  // 态（pendingKey 的 retro: 前缀），不吃全局 busy。
  onRetrocognize: (npcId: string) => void;
  onRandomExplore: (mode: RandomExploreMode) => void;
  onStartGrid: () => void;
  onFlipGridCell: (idx: number) => void;
  onCloseGrid: () => void;
  onChoose: (idx: number) => void;
  onChooseRouteNode: (idx: number) => void;
  onAbandonRoute: () => void;
  onTravel: (id: string) => void;
  onBury: (treasureId: string) => void;
  // U-423 亲手埋宝：埋下行囊里的一件实物（矿石/丹药）于当前地点；
  // 后世到埋宝地迎战守宝傀儡取回原物。
  onBuryItem: (itemKind: SelfBuryKind, itemId: string) => void;
  onRetrieveSelfBuried: () => void;
  // U-424 道蕴珠：把自选量修为封入道蕴珠封存在当前地点（上限
  // = 当前修为的一成）；后世到封存地直接寻回（无战斗无判定）。
  onSealDaoyun: (amount: number) => void;
  onRetrieveDaoyun: () => void;
  onJade: () => void;
  onPrepare: () => void;
  prepareFailed: boolean;
  onAllocatePoints: (attr: PointsAttr, delta: number) => void;
  onResetDraw: () => void;
  onBuyBoon: (boonId: string) => void;
  onKeepsake: (kind: "artifact" | "technique" | "treasure", id: string, locationId?: string) => void;
  onSelectFreeTechnique: (id: string) => void;
  onSelectCorpseRebirth: () => void;
  onReincarnate: (name: string) => void;
  onDraw: () => void;
  drawing: boolean;
  onChoice: (field: DrawField, random: boolean, value?: string) => void;
  onTalents: (ids: string[]) => void;
  onSect: (kind: SectKind) => void;
  onSetPlan: (steps: { kind: ActKind; count: number }[]) => void;
  onRunPlan: () => void;
  onClearPlan: () => void;
  onFight: (enemyId: string) => void;
  onChallengeBoss: () => void;
  onEconomy: (kind: EconomyKind) => void;
  onSocial: (kind: SocialKind, relationId?: string) => void;
  onCommission: (kind: CommissionKind, commissionId: string) => void;
  onQuest: (kind: QuestKind, questId: string, optionId?: string) => void;
  onRoundGoal: (kind: RoundGoalKind, goalId?: string) => void;
  onTimedEvent: (kind: TimedEventKind, timedId: string) => void;
  onBeastPrep: (kind: BeastPrepKind) => void;
  onForgeArtifact: (tier: number) => void;
  onBuyOre: (tier: number) => void;
}) {
  const c = state.character;
  const [tab, setTab] = useState<BoardTab>("role");
  // 美术接入五期：音乐场景对位——死亡待结算（轮回结算面板常驻）用
  // 结算曲；渡劫仪式进行中（本游戏唯一的持续战斗流程，单次斗法为
  // 即时结算、无战斗界面）用斗法曲；修炼宗门页签用修炼曲；其余页
  // 签（角色/地图探索/社交经济/轮回历史）用探索曲。场景值只随这几
  // 个信号变化，同一页内不反复切换。
  const musicScene = c && c.dead ? "settle" : c && state.tribulation.active ? "battle" : tab === "sect" ? "cultivate" : "explore";
  useEffect(() => { setMusicScene(musicScene); }, [musicScene]);
  // U-613：修炼宗门下的二级页面——"main" 为宗门页本体，"techniques"
  // 为功法页（已学功法总览）；离开修炼宗门页签时回到本体。
  // 信息架构整理（2026-11-21）：四页二级页统一沿用此口径——页签内
  // 状态切换、不新增路由；切走页签再回来一律回到该页主屏。
  // sectSub 增 "craft"（副职二级页：四门副职+熟练度+锻造台+矿行）。
  const [sectSub, setSectSub] = useState<"main" | "techniques" | "craft">("main");
  // 地图探索下的二级页面："random" 随机探索（模式探索+翻格+探索
  // 杂录信息面板）、"commissions" 委托（委托板/连环/限时帖/日常
  // 委托/签到图鉴）。主屏只留筛选条、本轮目标小条、地点探索与
  // 世界地图。
  const [mapSub, setMapSub] = useState<"main" | "random" | "commissions">("main");
  // 社交经济下的二级页面："market" 坊市（丹药铺/寄卖/遗藏/因果
  // 待办）。主屏留人际名单、丹药囊与洞府（归属含糊，按定案留原位）。
  const [socialSub, setSocialSub] = useState<"main" | "market">("main");
  // 宗门区收成默认折叠卡：折叠头显示宗门名与位阶摘要。
  const [showSect, setShowSect] = useState(false);
  // 编年史默认折叠（轮回历史页轻动）。
  const [showChronicle, setShowChronicle] = useState(false);
  // U-431：见闻录（跨世见证集）默认折叠，与编年史同口径。
  const [showLegends, setShowLegends] = useState(false);
  // 本轮目标小条：无当前目标时候选列表的展开态。
  const [showGoalPick, setShowGoalPick] = useState(false);
  // U-086：轮回历史下的二级页面——"main" 为历史页本体（前世之谜/
  // 轮回树/编年史），"codex" 为知识图鉴（跨世学过的功法与精通记录）。
  const [historySub, setHistorySub] = useState<"main" | "codex">("main");
  const [showFragments, setShowFragments] = useState(false);
  const [buryPick, setBuryPick] = useState(false);
  // U-423：亲手埋宝的选物展开态（纯显示状态，不进存档）。
  const [selfBuryPick, setSelfBuryPick] = useState(false);
  // U-424：道蕴珠封印量的输入框文本（纯输入状态，不进存档；
  // 上限与校验以服务端 daoyunConfig.sealCap 为准）。
  const [sealAmountText, setSealAmountText] = useState("");
  const [showAllLog, setShowAllLog] = useState(false);
  // 二级展开（2026-11-13）：属性详情默认收起、人际总览点开看互动、轮回树旧世默认一行摘要。
  const [showDetail, setShowDetail] = useState(false);
  const [openNpc, setOpenNpc] = useState<string | null>(null);
  const [openLives, setOpenLives] = useState<Record<number, boolean>>({});
  // U-403 地图探索页分类筛选：纯显示状态（不进存档）。整理后筛选
  // 只作用于地图主屏：地点卡与地点探索按「单人挑战」归类、本轮
  // 目标小条（cat 传 null）只在「全部」下出现、二级页入口行按其
  // 所含分类显隐（随机探索含爬塔+单人挑战、委托含限时+单人挑
  // 战）；二级页内部不再套筛选。筛选不锁任何入口、不改可用性
  // ——境界门槛等原有规则照旧。
  const [exploreCat, setExploreCat] = useState<ExploreCategory | "all">("all");
  const showSection = (cat: ExploreCategory | null) => exploreCat === "all" || (cat !== null && exploreCat === cat);
  if (!c) return null;
  const realmName = state.realmNames[c.realmIdx] ?? "炼气";
  const realmText = `${realmName}·${state.stageNames[c.stageIdx] ?? "初期"}`;
  const q5 = state.settings.q5.value;
  const showMap = q5 === "all";
  const showTree = q5 === "all" || q5 === "panel_tree";
  const canBreak = c.cultivation >= state.threshold && !c.pendingEvent && !state.tribulation.active && !state.fateSelection.active && !c.dead;
  // U-419：仙命选择自身的提交状态（与全局 busy 解耦，见 props 注）。
  const fateChoosing = !!pendingKey?.startsWith("fate:");
  // U-414：禁地夺丹面板（服务端按配置表整形下发）——majorNext 为
  // 下一步是否大境界突破；pillBlockReason 非空即持丹门槛未过（与
  // 服务端拦截日志同一文案），突破按钮据此明示、不静默置灰。
  const bb = state.breakthroughBoss;
  const pillBlocked = !!bb.pillBlockReason;
  // 突破风险预览（服务端按与结算同一参数链算好下发，此处只渲染）：
  // 成功率、失败后果分级与连败保底进度，点突破之前先看清。
  const bp = state.breakthroughPreview;
  const currentLoc = LOCATIONS.find((l) => l.id === c.locationId);
  const locState = state.locations.find((l) => l.id === c.locationId);
  const buriedHere = state.buried.filter((b) => b.locationId === c.locationId);
  const pendingBuried = state.buried.filter((b) => !b.found);
  // U-424 道蕴珠：配置整形（与服务端结算同一份配置）与成本文
  // 案——定稿双 0 时写作「不耗行动点与月份」，配置改值照实呈现；
  // 封印量输入在此做与服务端同口径的前置校验（1 ≤ 量 ≤ 上限），
  // 不合口径时按钮置灰并明示，服务端仍会复核拦截。
  const dy = state.daoyunConfig;
  const dyCostText = (ap: number, months: number) => (ap === 0 && months === 0 ? "不耗行动点与月份" : `耗行动点 ${ap} · ${months} 个月`);
  const sealParsed = Math.floor(Number(sealAmountText));
  const sealValid = sealAmountText.trim() !== "" && Number.isFinite(sealParsed) && sealParsed >= 1 && sealParsed <= dy.sealCap;
  const craftByLoc: Record<string, { kind: ActKind; label: string; icon: string; sub: string }> = {
    cave: { kind: "alchemy", label: "炼丹", icon: "丹", sub: "神识检定" },
    sect: { kind: "alchemy", label: "炼丹", icon: "丹", sub: "神识检定" },
    temple: { kind: "alchemy", label: "炼丹", icon: "丹", sub: "古刹丹房" },
    fields: { kind: "farm", label: "灵田劳作", icon: "田", sub: "稳收灵石" },
    falls: { kind: "fish", label: "垂钓", icon: "钓", sub: "飞瀑灵潭" },
    border: { kind: "fish", label: "垂钓", icon: "钓", sub: "冰湖垂钓" },
    market: { kind: "forge", label: "炼器", icon: "器", sub: "体魄检定" },
    wilds: { kind: "forge", label: "炼器", icon: "器", sub: "就地取材" },
  };
  const craft = craftByLoc[c.locationId] ?? { kind: "fish" as ActKind, label: "垂钓", icon: "钓", sub: "机缘检定" };
  // U-608 细时钟：行动/旅行耗时（月）现读服务端下发的配置表整形，
  // 按钮与说明文案据此标注，与服务端推进口径同一份配置。
  const costOf = (k: string) => state.timeCosts.costs.find((x) => x.key === k)?.months ?? 0;
  const travelOf = (id: string) => state.timeCosts.travel.find((x) => x.locationId === id)?.months ?? 0;
  // U-409 年度行动点：余量/年度上限/当前年份/九类耗点由服务端按
  // 配置表整形下发（c.actionPoints），按钮据此标注耗点、点数不
  // 足时置灰并明示原因（服务端同步拦截，双保险）。
  const ap = c.actionPoints;
  const apCost = (k: keyof typeof ap.costs) => ap.costs[k];
  const apShort = (k: keyof typeof ap.costs) => ap.remaining < apCost(k);
  const canPromote = !!c.sectNext && c.sectContrib >= c.sectNext.contribNeed && c.realmIdx >= c.sectNext.realmNeed;
  // U-417 境界解锁：解锁状态由服务端按当前境界推导下发（state.
  // realmUnlocks），客户端只据此呈现锁定态（与地点卡锁定同口
  // 径：置灰 + 明示「X 境解锁」），受理与否以服务端拦截为准。
  const unlockOf = (id: string) => state.realmUnlocks.entries.find((e) => e.id === id);
  const towerUnlock = unlockOf("random_tower");
  const gridUnlock = unlockOf("grid_events");
  const secretUnlock = unlockOf("secret_realm_slots");
  const towerLocked = !!towerUnlock && !towerUnlock.unlocked;
  const gridLocked = !!gridUnlock && !gridUnlock.unlocked;
  const secretLocked = !!secretUnlock && !secretUnlock.unlocked;

  return (
    <div className="space-y-4">
      {/* hero banner */}
      <div className="relative overflow-hidden rounded-[var(--radius)]">
        <img src={currentLoc?.img ?? heroImg} alt={`${currentLoc?.name ?? "青云山"}景色`} className="h-32 w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
          <div>
            <p className="font-brush text-lg font-black text-white">{c.name} · 第{c.lifeNo}世</p>
            <p className="text-xs text-white/85">{currentLoc?.name} · {c.origin} · {state.settings.q1.value === "solo" ? "单人 · GM 陪跑" : "预留同行 · 当前单人盘"}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 text-xs text-white"><GameIcon name="crystal-cluster" size={12} />灵石 {c.stones} · <GameIcon name="scales" size={12} />业力 {c.karma}</span>
        </div>
      </div>

      {/* U-409 年度行动点条（常驻显眼处）：余量/年限/年份一眼可见，
          跨入新的一年回满、余点不结转；休整不耗点，点数耗尽也不卡死 */}
      {!c.dead && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-2.5" role="img"
          aria-label={`行动点：余 ${ap.remaining}/${ap.cap}，第 ${ap.year} 年。跨入新的一年回满，余点不结转；休整不耗行动点`}>
          <span className="font-song text-sm font-black"><span className="inline-flex items-center gap-1"><GameIcon name="stopwatch" size={13} />行动点</span></span>
          <span className="font-song text-base font-black text-[var(--gold)]">余 {ap.remaining}<span className="text-xs font-bold text-[var(--dim)]">/{ap.cap}</span></span>
          <span className="text-xs font-bold">第 {ap.year} 年</span>
          <span className="h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]" aria-hidden>
            <span className="block h-full rounded-full bg-[var(--gold)] transition-all duration-500" style={{ width: `${Math.round((ap.remaining / ap.cap) * 100)}%` }} />
          </span>
          <span className="text-[11px] text-[var(--dim)]">跨入新的一年回满 · 余点不结转 · 休整不耗点</span>
        </div>
      )}

      {/* 首页分页签：5 页横向滚动，窄屏不截断 */}
      <div className="-mx-1 overflow-x-auto px-1 pb-0.5" role="tablist" aria-label="首页分页">
        <div className="flex min-w-max gap-1.5">
          {BOARD_TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => { if (t.id !== tab) playSfx("tab"); setTab(t.id); if (t.id !== "sect") setSectSub("main"); if (t.id !== "map") setMapSub("main"); if (t.id !== "social") setSocialSub("main"); if (t.id !== "history") setHistorySub("main"); }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 font-song text-sm font-black ${tab === t.id ? "bg-[var(--accent)] text-[var(--on-bright)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}>
              <span className="inline-flex items-center gap-1.5"><GameIcon name={t.gicon} size={15} />{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* U-403 地图探索页分类筛选：全部 / 爬塔 / 限时 / 单人挑战，
          点选后只显示该类入口；只影响显示，不锁入口、不改可用性。 */}
      {tab === "map" && mapSub === "main" && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="探索分类筛选">
          <span className="text-xs font-bold text-[var(--dim)]">探索分类</span>
          {EXPLORE_FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={exploreCat === f.id} aria-label={`按分类筛选探索：${f.label}`}
              onClick={() => setExploreCat(f.id)}
              className={`rounded-full px-3 py-1.5 font-song text-xs font-black transition active:scale-95 ${exploreCat === f.id ? "bg-[var(--ink)] text-[var(--on-ink)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* ===== U-438 妖潮将至备战卡：备战窗口内（妖潮预警后至
          大灾触发）才渲染，窗口外完全不出现、不留占位（沿
          U-613 口径）。世界历/备战次数/难度修正与三动作代价
          全读服务端下发（state.beastTide，与服务端结算同一
          份配置）；资源不足时按钮禁用并明示原因，与服务端
          拦截口径一致。 ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && state.beastTide.inWindow && (() => {
        const bt = state.beastTide;
        const prepFull = bt.prepCount >= bt.prepMax;
        const drillApShort = ap.remaining < bt.prepDrillActionPoints;
        const blocked = busy || !!c.pendingEvent || !!c.route;
        const blockedNote = c.pendingEvent ? "有待决事件未处理，先了结它再来备战。" : c.route ? "正在分叉路线上，先走完这一程或收程再来备战。" : null;
        return (
          <section aria-label="妖潮将至备战" className="rounded-[var(--radius)] border-2 border-[var(--red)] bg-[var(--surface)] p-4">
            <h2 className="font-brush text-base font-black text-[var(--red)]"><Seal ch="潮" /> 妖潮将至 <span className="text-xs font-normal text-[var(--dim)]">世界历第 {bt.worldYear} 年 · 百年大灾在第 {bt.tideYear} 年</span></h2>
            <p className="mt-1.5 text-sm leading-relaxed">
              北境兽潮正在集结，百年一次的妖兽之乱将叩击凡人城池。赶在大灾临城之前备战：至多备战 {bt.prepMax} 次，每次让大灾难度修正 −2（封顶 −6）。
              已备战 <b>{bt.prepCount}/{bt.prepMax}</b> 次 · 当前大灾难度修正 <b className="text-[var(--red)]">{bt.difficultyModifier}</b>{prepFull ? " · 备战已足" : ""}。
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" disabled={blocked || prepFull || c.stones < bt.prepDonateStones} onClick={() => onBeastPrep("donate")}
                aria-label={prepFull ? "捐灵石备战不可用：备战已足" : c.stones < bt.prepDonateStones ? `捐灵石备战不可用：灵石不足，需 ${bt.prepDonateStones}，现有 ${c.stones}` : `捐灵石备战：灵石减 ${bt.prepDonateStones}，不耗时，本轮大灾难度修正再减 2`}
                className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                {pendingKey === "beastprep:donate" ? "捐输…" : `捐灵石 · 灵石 −${bt.prepDonateStones}`}
              </button>
              <button type="button" disabled={blocked || prepFull || drillApShort} onClick={() => onBeastPrep("drill")}
                aria-label={prepFull ? "差事加练备战不可用：备战已足" : drillApShort ? `差事加练备战不可用：行动点不足，需 ${bt.prepDrillActionPoints} 点，余 ${ap.remaining} 点` : `差事加练备战：耗 ${bt.prepDrillMonths} 个月、行动点 ${bt.prepDrillActionPoints}，本轮大灾难度修正再减 2`}
                className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                {pendingKey === "beastprep:drill" ? "操练…" : `差事加练 · ${bt.prepDrillMonths} 月 · 行动点 ${bt.prepDrillActionPoints}`}
              </button>
              <button type="button" disabled={blocked || prepFull || c.stones < bt.prepFortifyStones} onClick={() => onBeastPrep("fortify")}
                aria-label={prepFull ? "加固城防备战不可用：备战已足" : c.stones < bt.prepFortifyStones ? `加固城防备战不可用：灵石不足，需 ${bt.prepFortifyStones}，现有 ${c.stones}` : `加固城防备战：灵石减 ${bt.prepFortifyStones}、耗 ${bt.prepFortifyMonths} 个月，本轮大灾难度修正再减 2`}
                className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                {pendingKey === "beastprep:fortify" ? "督工…" : `加固城防 · 灵石 −${bt.prepFortifyStones} · ${bt.prepFortifyMonths} 月`}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
              {prepFull
                ? "备战已足：城防、军资、操练都已到位，难度修正封顶 −6——剩下的，等大灾临城时见真章。"
                : <>大灾结算：守住得宗门声望 +{bt.successSectGain}、灵石 +{bt.successStones}；失守声望 −{bt.failSectLoss}、灵石 −{bt.failStonesLoss}、气血 −{bt.failHpLoss}（钳到至少留 1 点，绝不致死）；也可疏散凡人保人不保财。备战修正只进大灾判定难度，结算时在判定明细里留痕。</>}
              {!prepFull && c.stones < bt.prepDonateStones && c.stones < bt.prepFortifyStones && <span className="font-bold text-[var(--red)]"> 灵石不足（现有 {c.stones}）：捐灵石需 {bt.prepDonateStones}、加固城防需 {bt.prepFortifyStones}，先去攒些灵石再来。</span>}
              {!prepFull && drillApShort && <span className="font-bold text-[var(--red)]"> 行动点不足：差事加练需 {bt.prepDrillActionPoints} 点，余 {ap.remaining} 点（跨入新的一年回满）。</span>}
              {blockedNote && <span> {blockedNote}</span>}
            </p>
          </section>
        );
      })()}

      {/* ===== U-423 取回埋宝入口：后世站到亲手埋宝的地点时出现
          ——前世亲手埋下的实物由守宝傀儡守着，迎战（按一次斗法
          计）胜则必定取回原物、败则宝仍在原地可再战。本世亲手
          所埋不在此出现（本世不可自挖，口径见社交页坊市的亲手
          埋宝区）。 ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && state.selfBuried && !state.selfBuried.sameLife && state.selfBuried.here && (
        <section aria-label="取回埋宝" className="rounded-[var(--radius)] border border-[var(--gold)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="掘" /> 取回埋宝 <span className="text-xs font-normal text-[var(--dim)]">第{state.selfBuried.buriedLife}世亲手所埋 · 就在此地</span></h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            第{state.selfBuried.buriedLife}世的你在此亲手埋下「{state.selfBuried.itemName}」，{state.selfBuried.guardianName}守在原地
            <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">斗法难度 {state.selfBuried.guardianDc}</span>
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">迎战取回：按一次斗法计（耗 {costOf("fight")} 月 · 行动点 {apCost("fight")}），胜则原物必定取回、原样返还行囊；败了宝仍在原地，养好伤还能再战。傀儡强度按此地档位与你当前境界标定。</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("fight")} onClick={onRetrieveSelfBuried}
              aria-label={apShort("fight") ? `迎战${state.selfBuried.guardianName}取回${state.selfBuried.itemName}不可用：行动点不足，需 ${apCost("fight")} 点，余 ${ap.remaining} 点` : `迎战${state.selfBuried.guardianName}，难度 ${state.selfBuried.guardianDc}，胜则取回第${state.selfBuried.buriedLife}世亲手埋下的${state.selfBuried.itemName}，耗 ${costOf("fight")} 个月、行动点 ${apCost("fight")}`}
              className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "selfburied:retrieve" ? "交手…" : `迎战${state.selfBuried.guardianName} · 取回「${state.selfBuried.itemName}」`}
            </button>
            {apShort("fight") && <span className="text-[11px] font-bold text-[var(--red)]">行动点不足（需 {apCost("fight")} · 余 {ap.remaining}）</span>}
            {(!!c.pendingEvent || !!c.route) && <span className="text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再来取宝。" : "正在分叉路线上，先走完这一程或收程再来取宝。"}</span>}
          </div>
        </section>
      )}

      {/* ===== U-424 寻回道蕴珠入口：后世站到封存地点时出现——
          前世封入的修为没经过轮回折损、也没计入过继承，原封
          不动等在这里；寻回无守卫、无判定，直接全额入账（与
          U-423 取回埋宝的守宝傀儡斗法相区分）。本世亲手所封
          不在此出现（本世不可自取，口径见社交页坊市的道蕴珠
          区）。 ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && state.daoyunBead && !state.daoyunBead.sameLife && state.daoyunBead.here && (
        <section aria-label="寻回道蕴珠" className="rounded-[var(--radius)] border border-[var(--gold)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="珠" /> 寻回道蕴珠 <span className="text-xs font-normal text-[var(--dim)]">第{state.daoyunBead.sealedLife}世所封 · 就在此地</span></h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            第{state.daoyunBead.sealedLife}世的你在此把 <b>{state.daoyunBead.amount}</b> 点修为封入「{dy.beadName}」——它独立于轮回折损存续至今，没打折、也没计入过任何一世的继承。
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">寻回无守卫、无判定：封印本就是留给后世自己的。取回即全额计入本世修为（{dyCostText(dy.retrieveActionPoints, dy.retrieveMonths)}）。</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={onRetrieveDaoyun}
              aria-label={`寻回道蕴珠：第${state.daoyunBead.sealedLife}世封存的 ${state.daoyunBead.amount} 点修为全额计入本世修为，${dyCostText(dy.retrieveActionPoints, dy.retrieveMonths)}`}
              className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "daoyun:retrieve" ? "取珠…" : `寻回「${dy.beadName}」 · 修为 +${state.daoyunBead.amount}`}
            </button>
            {(!!c.pendingEvent || !!c.route) && <span className="text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再来寻珠。" : "正在分叉路线上，先走完这一程或收程再来寻珠。"}</span>}
          </div>
        </section>
      )}

      {/* ===== 角色页：命轮、角色面板 ===== */}
      {tab === "role" && (
      <section aria-label="角色面板" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <div className="flex gap-4">
          <img src={heroPortraitFor(c.totalMonths)} alt={`${c.name}的画像`} className="hidden h-44 w-32 shrink-0 rounded-xl object-cover sm:block" />
          <div className="min-w-0 flex-1">
            <FateWheel c={c} threshold={state.threshold} realmName={realmText} />
          </div>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <Bar label="气血" value={c.hp} max={c.maxHp} color="var(--red)" icon="血" gicon="heart-beats" />
          <Bar label="灵力" value={c.mp} max={c.maxMp} color="var(--accent)" icon="灵" gicon="magic-swirl" />
          <Bar label="修为（本阶）" value={c.cultivation} max={state.threshold} color="var(--gold)" icon="修" gicon="sparkles" />
          {/* U-609：寿元按月结算——条与数字都以月计（上限 = 寿元年数 × 每年月数），余月逐月递减，不再整年跳变 */}
          <Bar label="寿元（月）" value={Math.max(0, c.lifespan * state.timeCosts.monthsPerYear - c.totalMonths)} max={c.lifespan * state.timeCosts.monthsPerYear} color="#8a6d3b" icon="寿" gicon="hourglass" />
        </div>
        {/* U-609：寿元将尽提示按月口径——余寿不足一年（12 个月）时出现 */}
        {!c.dead && c.lifespan * state.timeCosts.monthsPerYear - c.totalMonths <= state.timeCosts.monthsPerYear && (
          <p className="mt-2 text-xs font-bold text-[var(--red)]">寿元将尽——余 {Math.max(0, c.lifespan * state.timeCosts.monthsPerYear - c.totalMonths)} 个月，大限将至，早做轮回打算。</p>
        )}
        {/* 摘要行：常用数值一眼可见，其余贴片与境界梯收进「属性详情」 */}
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          {c.origin} · {c.rootName} · <span className="inline-flex items-center gap-1"><GameIcon name="crossed-swords" size={12} />战力 {c.might}</span> · <span className="inline-flex items-center gap-1"><GameIcon name="third-eye" size={12} />神识 {c.sense}</span> · <span className="inline-flex items-center gap-1"><GameIcon name="clover" size={12} />机缘 {c.fortune}</span> · <span className="inline-flex items-center gap-1"><GameIcon name="muscle-up" size={12} />体魄 {c.body}</span> · <span className="inline-flex items-center gap-1"><GameIcon name="yin-yang" size={12} color="var(--seal)" />传承点 {c.legacyPoints}</span> · <span className="inline-flex items-center gap-1"><GameIcon name="gem-pendant" size={12} />承世玉 {c.jadeLayers} 层</span>{c.destinyName ? ` · ${c.destinyName}` : ""}
        </p>
        {/* U-416 属性共鸣/失衡：四维配比的实时状态（服务端按配置表整形下发，属性变化即时跟随） */}
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
          {c.resonance.state === "resonance" && (<>
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 font-bold text-[var(--on-bright)]">四象共鸣</span>
            <span className="text-[var(--dim)]">四维调和如一（最高/最低比值 {c.resonance.ratio}）：修炼收益 +{c.resonance.cultivateBonusPct}%，探索时或遇共鸣奇遇。</span>
          </>)}
          {c.resonance.state === "imbalance" && (<>
            <span className="rounded-full bg-[var(--red)] px-2.5 py-1 font-bold text-[var(--on-bright)]">灵力失衡</span>
            <span className="text-[var(--dim)]">四维悬殊（最高/最低比值 {c.resonance.ratio}）：修炼与探索时，体内灵力可能暴走。</span>
          </>)}
          {c.resonance.state === "balanced" && (<>
            <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 font-bold">四象平稳</span>
            <span className="text-[var(--dim)]">四维配比居中（最高/最低比值 {c.resonance.ratio}）：既无共鸣之利，也无失衡之险。</span>
          </>)}
          {c.resonance.disorderMonthsLeft > 0 && (
            <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold text-[var(--gold)]">灵力紊乱中 · 修炼收益 −{c.resonance.disorderPenaltyPct}% · 余 {c.resonance.disorderMonthsLeft} 个月消散</span>
          )}
        </p>
        {/* U-419 仙命：当前生效的境界特性（大突破渡劫成功后三选一，
            选定即生效、下次大突破时更替、轮回清空）；未获得时明示来路 */}
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
          {c.immortalFate ? (<>
            <span className="rounded-full bg-[var(--gold)] px-2.5 py-1 font-bold text-[var(--on-bright)]">仙命 · {c.immortalFate.name}</span>
            <span className="text-[var(--dim)]" title={c.immortalFate.desc}>{c.immortalFate.effectText}（{c.immortalFate.realmName}境所得，下次大境界突破时更替）</span>
          </>) : (
            <>
              <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 font-bold">仙命 · 未得</span>
              <span className="text-[var(--dim)]">大境界突破渡劫成功后，天授仙命三选一，选定即随身生效。</span>
            </>
          )}
        </p>
        {/* U-434 轮回心态：当前心态常驻标示——心态名 + 已历世数
            + 语气 + 下一档解锁提示（服务端按世数查配置表整形
            下发）；三档恒有一行（基础档也明示来路与下一档），
            心态只决定探索能遇上的专属事件池，不改任何判定。 */}
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
          <span className="rounded-full bg-[var(--ink)] px-2.5 py-1 font-bold text-[var(--on-ink)]">心态 · {state.mindset.name}</span>
          <span className="text-[var(--dim)]" title={state.mindset.desc}>已历 {state.mindset.lifeCount} 世 · 行事语气：{state.mindset.tone}{state.mindset.poolSize > 0 ? ` · 已解锁心态际遇 ${state.mindset.poolSize} 桩（探索时可能遇上）` : " · 暂无专属际遇，探索所遇即寻常世事"}{state.mindset.nextTierName ? ` · 再历 ${state.mindset.nextTierLife! - state.mindset.lifeCount} 世（第 ${state.mindset.nextTierLife} 世）解锁「${state.mindset.nextTierName}」心态际遇` : " · 已是行事最放得开的一档心态"}。心态只决定遇得上什么事，不改判定分毫。</span>
        </p>
        {/* U-427 本世形态（非人转世一世）：非人世常驻标示——形态
            名 + 本世倾斜 + 来历（服务端按配置表整形下发）；人形
            世不显示此行，页面与改前一致。形态只管本世，轮回重掷。 */}
        {c.formId !== "human" && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
            <span className="rounded-full bg-[var(--seal)] px-2.5 py-1 font-bold text-[var(--on-bright)]">本世形态 · {c.formName}</span>
            <span className="text-[var(--dim)]" title={c.formDesc}>非人转世（本世倾斜：{c.formTiltText}）——探索时会遇上只属于{c.formName}的际遇；形态只管这一世，轮回后重新掷定。</span>
          </p>
        )}
        {/* U-429 奇物改命：融入奇物后的体质常驻标示——奇物名 +
            体质名 + 体质变化文案 + 修炼加成（服务端按配置表整
            形下发）；未融入时不显示此行，页面与改前一致。体质
            只管本世，轮回清空、下一世可再遇再融。 */}
        {c.wonder && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 font-bold text-[var(--on-bright)]">奇物体质 · {c.wonder.constitution}</span>
            <span className="text-[var(--dim)]" title={c.wonder.fuseText}>融入奇物「{c.wonder.name}」改命：{c.wonder.fuseText}（修炼收益 +{c.wonder.cultivateBonusPct}%，本世常驻、不可取出）</span>
          </p>
        )}
        {/* U-439 本世时代：降生掷中时代事件时的整世常驻标示
            ——时代名 + 效果说明（服务端按配置表整形下发）；
            平世不显示此行，页面与改前一致。时代只管这一
            世，轮回即清、下一世重新掷。 */}
        {c.era && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
            <span className="rounded-full bg-[var(--gold)] px-2.5 py-1 font-bold text-[var(--on-bright)]">本世时代 · {c.era.name}</span>
            <span className="text-[var(--dim)]" title={c.era.desc}>{c.era.effectText}整世有效，轮回即清，下一世重新掷。</span>
          </p>
        )}
        {/* U-440 本世量劫：量劫链当环的整世常驻标示——环名 +
            周期/环序 + 本世结算状态（服务端按跨世链进度整
            形下发）；每世恒有一环，故此行恒显示（与时代标
            记的「掷中才显示」相区分）。链跨世长存：这一世
            走完，下一世接着走下一环。 */}
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
          <span className="rounded-full bg-[var(--ink)] px-2.5 py-1 font-bold text-[var(--on-ink)]">量劫 · {state.calamityChain.ringName}</span>
          <span className="text-[var(--dim)]">量劫链第 {state.calamityChain.cycle} 周期第 {state.calamityChain.ringIndex + 1} 环（四环轮转：龙汉初劫 → 巫妖量劫 → 封神之战 → 西游量劫）{state.calamityChain.settledThisLife === "joined" ? " · 本世已投身参与这一环" : state.calamityChain.settledThisLife === "watched" ? " · 本世已旁观完这一环" : " · 本世尚未亲历——探索时可能撞上量劫临世，没撞上也会在这一世结束时照样走完"}{state.calamityChain.cyclesCompleted > 0 ? ` · 已走满 ${state.calamityChain.cyclesCompleted} 个周期` : ""}。链跨世长存，轮回不清零。</span>
        </p>
        {/* U-432 借尸转生：持有凭据的常驻标示——凭据档位与来历
            （服务端照实下发）；未持有时不显示此行，页面与改前
            一致。凭据跨死亡保留到轮回结算，结算时可选借尸、
            不选作废。 */}
        {state.corpseCredential && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
            <span className="rounded-full bg-[var(--ink)] px-2.5 py-1 font-bold text-[var(--on-ink)]">借尸凭据 · {state.corpseCredential.tier === "identity" ? `逝者身份「${state.corpseCredential.name}」` : "无主尸身"}</span>
            <span className="text-[var(--dim)]">第{state.corpseCredential.foundLife}世在「{state.corpseCredential.foundLocationName}」收下，封存随身——这一世走到尽头时，轮回结算可借它转生{state.corpseCredential.tier === "identity" ? `（下一世姓名/出身按「${state.corpseCredential.name} · ${state.corpseCredential.origin}」落定，起始灵石 +${state.corpseCredential.bonusStones}）` : "（下一世出身落中档）"}；不选则作废，照常随机出身。</span>
          </p>
        )}
        {/* U-430 猎杀夺宝：本世已学宝术常驻标示——逐门宝术名 +
            效果 + 对应宝骨持有数（服务端按配置表整形下发）；
            未学任何宝术时不显示此行，页面与改前一致。宝术只
            管本世，轮回清空；宝骨在行囊（材料）里同为本世制。 */}
        {c.huntArts.length > 0 && (
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed">
            <span className="rounded-full bg-[var(--seal)] px-2.5 py-1 font-bold text-[var(--on-bright)]">宝术 · 已学 {c.huntArts.length} 门</span>
            {c.huntArts.map((a) => (
              <span key={a.speciesId} className="rounded-full bg-[var(--surface2)] px-2.5 py-1" title={a.desc}>
                {a.name}（猎{a.speciesName}所得）· {a.effectText} · {a.boneName} ×{a.boneCount}
              </span>
            ))}
            <span className="text-[var(--dim)]">猎杀太古遗种夺得的本世被动——斗法向宝术自下一场斗法起强化判定，以战养战；轮回清空。</span>
          </p>
        )}
        <button type="button" aria-expanded={showDetail} onClick={() => setShowDetail(!showDetail)}
          className="mt-2 rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95">
          属性详情 {showDetail ? "收起 ▴" : "展开 ▾"}
        </button>
        {showDetail && (<>
        <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">出身 · {c.origin}</span>
          {c.destinyName && <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]" title={c.destinyDesc}><GameIcon name="star-formation" size={12} />命格 · {c.destinyName}</span>}
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="plant-roots" size={12} />灵根 · {c.rootName}</span>
          {c.formId !== "human" && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]" title={c.formDesc}>形态 · {c.formName}（{c.formTiltText}）</span>}
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">{c.sectRankName ? `青云宗 · ${c.sectRankName}（贡献 ${c.sectContrib}）` : "未入宗门"}</span>
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${c.artifactSealed ? "bg-[var(--gold-soft)] text-[var(--gold)]" : "bg-[var(--surface2)]"}`}><GameIcon name="wizard-staff" size={12} />本命法宝 · {c.artifactName ? (c.artifactSealed ? `${c.artifactName}（境界不足，暂不可用：需${c.artifactMinRealmName}境，当前${state.realmNames[c.realmIdx] ?? ""}境，达门槛自动解封）` : `${c.artifactName}（需${c.artifactMinRealmName}境 ✓）`) : (state.settings.q9.value === "from_start" ? "暂无" : "暂无（Q9：死后从所得中挑）")}</span>
          {c.techniqueName && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">功法 · {c.techniqueName}{c.techniqueProgress?.mastered ? " · 精通" : ""}</span>}
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="crossed-swords" size={12} />战力 {c.might}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="third-eye" size={12} />神识 {c.sense}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="clover" size={12} />机缘 {c.fortune}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="muscle-up" size={12} />体魄 {c.body}</span>
          {c.talentNames.map((t) => <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]"><GameIcon name="idea" size={12} />天赋 · {t}</span>)}
          {c.caveLevel > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">洞府聚灵阵 {c.caveLevel} 级（修炼 +{c.caveLevel * 3}）</span>}
          {c.breakBonus > 0 && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">破境助力 +{c.breakBonus}（下次突破消耗）</span>}
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="yin-yang" size={12} color="var(--seal)" />传承点 {c.legacyPoints}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="cycle" size={12} />轮回点 {state.reincarnationPoints}（开局分配用）</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="gem-pendant" size={12} />承世玉 {c.jadeLayers} 层（检定 +{c.jadeLayers * 2}）</span>
          {c.sealedMemory && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">前世记忆封印中（识海深处）</span>}
          {!c.sealedMemory && c.lifeNo > 1 && <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[var(--accent)]">上一世记忆清晰</span>}
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="sparkles" size={12} />累计修为 {c.totalCultivation}</span>
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">本世已历 {c.totalMonths} 个月（细时钟 · 年龄 {ageTextOf(c)}）</span>
          {locState && locState.decayPct < 100 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">本地本周收益 {locState.decayPct}%（刷多了会衰减）</span>}
        </div>

        <div className="mt-4" role="img" aria-label={`境界梯：当前${realmText}`}>
          <p className="mb-1.5 text-xs font-bold text-[var(--dim)]">境界梯 · {state.realmNames.length} 境 × 初期/中期/后期/大圆满</p>
          <div className="flex flex-wrap items-end gap-1">
            {state.realmNames.map((r, i) => (
              <div key={r} className="flex flex-col items-center" style={{ marginBottom: `${Math.min(i * 3, 18)}px` }}>
                <span className={`rounded-lg px-2 py-1.5 font-song text-sm font-bold ${i < c.realmIdx ? "bg-[var(--gold)] text-[var(--on-bright)]" : i === c.realmIdx ? "bg-[var(--accent)] text-[var(--on-bright)] frontier-pulse" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{r}</span>
                {i === c.realmIdx && <span className="mt-0.5 text-[10px] text-[var(--accent)]">{state.stageNames[c.stageIdx]}</span>}
              </div>
            ))}
          </div>
        </div>
        </>)}

        {/* 承世玉祭练（埋遗藏在「社交经济」页）；路线进行中先走路线 */}
        {!c.dead && !c.pendingEvent && !c.route && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={busy || c.totalMonths + 5 * state.timeCosts.monthsPerYear >= c.lifespan * state.timeCosts.monthsPerYear} onClick={onJade}
              aria-label="祭练承世玉，献祭五年寿元叠一层永久加成"
              className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
              祭练承世玉（−5 年寿元，检定永久 +2）
            </button>
          </div>
        )}
      </section>
      )}

      {/* dice result（常驻：任何一页的行动结果都立刻可见） */}
      {c.lastRoll && !c.dead && <Dice roll={c.lastRoll} />}

      {/* 待决事件弹窗（2026-11-21）：有待决事件即覆盖呈现，不分
          页签/二级页；选择与结果都在弹窗内走完（见 EventModal）。
          角色已陨落时不弹——轮回结算流程（下方常驻区）接管。 */}
      {!c.dead && (
        <PendingEventModal event={c.pendingEvent} lastRoll={c.lastRoll} log={state.log}
          pendingKey={pendingKey}
          choosePending={choosePending} chooseFailed={chooseFailed} chooseErrorText={chooseErrorText}
          onChoose={onChoose} />
      )}

      {/* death / reincarnation（常驻：轮回结算流程不受分页影响） */}
      {c.dead ? (
        <>
          <p className="rounded-xl bg-[var(--gold-soft)] p-3 text-sm">记忆预判：{memoryPreview(c, state.settings.q3.value, state.settings.q7.value)}。进入结算后揭晓，并按评级发放传承点与天赋候选。</p>
          <ReincarnationPanel state={state} busy={busy} prepareFailed={prepareFailed} onPrepare={onPrepare} onAllocatePoints={onAllocatePoints} onResetDraw={onResetDraw} onBuyBoon={onBuyBoon} onKeepsake={onKeepsake} onSelectFreeTechnique={onSelectFreeTechnique} onSelectCorpseRebirth={onSelectCorpseRebirth} onConfirm={onReincarnate} onDraw={onDraw} drawing={drawing} onChoice={onChoice} onTalents={onTalents} />
        </>
      ) : state.tribulation.active ? (
        /* 渡劫仪式（U-415，常驻：大境界突破判定已过、雷劫未了之前
           诸事暂停——三段在此走完：雷劫来临 → 渡劫战 → 劫后结算，
           不另耗月份与行动点；胜则正式升境并消耗破境丹 1 颗，败
           则退回大圆满、修为与破境丹不损、保底不变） */
        <section aria-label="渡劫仪式" className="fade-slide-in overflow-hidden rounded-[var(--radius)] border-2 border-[var(--red)] bg-[var(--surface)]">
          <div className="relative">
            <img src={tribulationImg} alt="" loading="lazy" decoding="async" className="h-32 w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
              <p className="font-brush text-lg font-black text-white">渡劫 · 冲{state.tribulation.targetRealmName}境
                <span className="ml-2 align-middle text-xs font-normal text-white/85">{state.tribulation.phase === "arrival" ? "第一段 · 雷劫来临" : state.tribulation.phase === "battle" ? "第二段 · 渡劫战" : "第三段 · 劫后结算"}</span>
              </p>
            </div>
          </div>
          <div className="p-4">
            {state.tribulation.phase === "arrival" && (
              <>
                <p className="text-sm leading-relaxed">{state.tribulation.avatarIntro}</p>
                <p className="mt-2 text-xs font-bold text-[var(--gold)]">突破判定已过，境界之门近在咫尺——但须先渡过这一劫。渡劫期间其他行动一律暂停；三段都不另耗月份与行动点。</p>
                <button type="button" disabled={busy} onClick={() => onTribulation("face")}
                  aria-label={`迎劫：直面雷劫化身${state.tribulation.avatarName}，进入渡劫战`}
                  className="mt-3 flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                  <span className="glyph-tile text-2xl" aria-hidden>劫</span>
                  <span className="flex-1">
                    <span className="block font-song text-base font-bold">迎劫</span>
                    <span className="block text-xs text-[var(--dim)]">立于雷海正中，直面「{state.tribulation.avatarName}」——退无可退，唯有一战</span>
                  </span>
                  <span className="text-[var(--red)]">{pendingKey === "tribulation:face" ? "…" : "▸"}</span>
                </button>
              </>
            )}
            {state.tribulation.phase === "battle" && (
              <>
                <p className="text-sm leading-relaxed">雷海翻腾，「{state.tribulation.avatarName}」立于万雷之心，居高临下地看着你。这一战走斗法之规：胜负由一掷定音，败了会带伤——但雷劫留一线生机，绝不取你性命，更不会牵动走火入魔与轮回。</p>
                <p className="mt-2 text-xs font-bold text-[var(--gold)]">对手：{state.tribulation.avatarName} · 斗法难度 {state.tribulation.avatarDc}（掷骰时按斗法骰面换算）· 胜则正式升境，败则退回{realmName}大圆满</p>
                <button type="button" disabled={busy} onClick={() => onTribulation("fight")}
                  aria-label={`迎战雷劫化身${state.tribulation.avatarName}，难度 ${state.tribulation.avatarDc}`}
                  className="mt-3 flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                  <span className="glyph-tile text-2xl" aria-hidden>战</span>
                  <span className="flex-1">
                    <span className="block font-song text-base font-bold">迎战 {state.tribulation.avatarName}</span>
                    <span className="block text-xs text-[var(--dim)]">掷斗法骰迎击雷劫化身——胜负之外，还有战伤</span>
                  </span>
                  <span className="text-[var(--red)]">{pendingKey === "tribulation:fight" ? "…" : "▸"}</span>
                </button>
              </>
            )}
            {state.tribulation.phase === "settle" && (
              <>
                {state.tribulation.won ? (
                  <>
                    <p className="text-sm leading-relaxed">最后一道雷光散尽，劫云如退潮般向天边卷去。「{state.tribulation.avatarName}」的身影在云开处微微颔首，化作清光没入天际——这一劫，你渡过去了。只待领受劫果，{state.tribulation.targetRealmName}境的大门便正式为你敞开。</p>
                    <p className="mt-2 text-xs font-bold text-[var(--gold)]">领受劫果即正式升境，并在此刻消耗破境丹 1 颗（渡劫失败不消耗）。</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm leading-relaxed">劫云散尽，天光重新落回肩头。你还站在{realmName}大圆满的门槛上，衣衫焦破、气血翻涌——但境界未失、修为未损，破境丹也还好端端躺在丹药囊里。这一劫败了，不伤根本：养好伤，再来。</p>
                    <p className="mt-2 text-xs font-bold text-[var(--gold)]">领受劫果即退回{realmName}大圆满：修为全额退回、破境丹不消耗、连败保底不变，可再次突破冲关。</p>
                  </>
                )}
                <button type="button" disabled={busy} onClick={() => onTribulation("conclude")}
                  aria-label={state.tribulation.won ? `领受劫果：正式升入${state.tribulation.targetRealmName}境，消耗破境丹 1 颗` : `领受劫果：退回${realmName}大圆满，修为与破境丹不损`}
                  className="mt-3 flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                  <span className="glyph-tile text-2xl" aria-hidden>{state.tribulation.won ? "升" : "归"}</span>
                  <span className="flex-1">
                    <span className="block font-song text-base font-bold">领受劫果</span>
                    <span className="block text-xs text-[var(--dim)]">{state.tribulation.won ? `正式踏入${state.tribulation.targetRealmName}境（消耗破境丹 1 颗）` : `退回${realmName}大圆满，养好伤再冲${state.tribulation.targetRealmName}`}</span>
                  </span>
                  <span className="text-[var(--red)]">{pendingKey === "tribulation:conclude" ? "…" : "▸"}</span>
                </button>
              </>
            )}
          </div>
        </section>
      ) : state.fateSelection.active ? (
        /* 仙命三选一（U-419，常驻：渡劫已胜、升境已定，只差选定仙
           命这最后一步——沿用渡劫结算卡的样式，三条候选恒可选、
           无代价、必选其一；选定即生效并替换上一境仙命，突破流
           程至此收尾。按钮只看自身提交状态（fateChoosing），不
           吃全局 busy，无关请求悬挂也堵不死这个必选出口。 */
        <section aria-label="仙命三选一" className="fade-slide-in overflow-hidden rounded-[var(--radius)] border-2 border-[var(--gold)] bg-[var(--surface)]">
          <div className="p-4">
            <p className="font-brush text-lg font-black"><Seal ch="命" /> 仙命临身 · {state.fateSelection.targetRealmName}境
              <span className="ml-2 text-xs font-normal text-[var(--dim)]">渡劫已过、晋升落定——天授仙命三选一，选完这趟突破才算收尾</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed">三道仙命在你眼前垂落，各是一条随身的被动特性：选定即刻生效，一直陪你走到下一次大境界突破——届时旧命更替、新命再选。无代价、不耗行动点，三条任选其一。</p>
            {c.immortalFate && (
              <p className="mt-2 text-xs font-bold text-[var(--gold)]">当前仙命「{c.immortalFate.name}」（{c.immortalFate.effectText}）在选定新仙命之前仍然生效，选定当刻更替。</p>
            )}
            <div className="mt-3 space-y-2">
              {state.fateSelection.options.map((f) => (
                <button key={f.id} type="button" disabled={fateChoosing} onClick={() => onChooseImmortalFate(f.id)}
                  aria-label={`选定仙命${f.name}：${f.effectText}`}
                  className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                  <span className="glyph-tile text-2xl" aria-hidden>{f.name.slice(0, 1)}</span>
                  <span className="flex-1">
                    <span className="block font-song text-base font-bold">{f.name}</span>
                    <span className="block text-xs text-[var(--dim)]">{f.desc}</span>
                    <span className="mt-0.5 block text-xs font-bold text-[var(--gold)]">{f.effectText}</span>
                  </span>
                  <span className="text-[var(--gold)]">{pendingKey === `fate:${f.id}` ? "…" : "▸"}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : c.route ? (
        /* 分叉路线（U-381，常驻：路线进行中先选节点，选定即触发对应际遇并推进一层） */
        <section aria-label="分叉路线" className="fade-slide-in overflow-hidden rounded-[var(--radius)] border-2 border-[var(--gold)] bg-[var(--surface)]">
          <div className="p-4">
            <p className="font-brush text-lg font-black"><Seal ch="路" /> 分叉路线 · 第 {c.route.layer}/{c.route.totalLayers} 层
              <span className="ml-2 text-xs font-normal text-[var(--dim)]">{currentLoc?.name} · 三条岔路任选其一——走哪条，本身就是策略</span>
            </p>
            <div className="mt-2 flex gap-1" role="img" aria-label={`路线进度：第 ${c.route.layer} 层，共 ${c.route.totalLayers} 层`}>
              {Array.from({ length: c.route.totalLayers }).map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${c.route && i < c.route.layer ? "bg-[var(--gold)]" : "bg-[var(--surface2)]"}`} aria-hidden />
              ))}
            </div>
            <div className="mt-3 space-y-2">
              {c.route.nodes.map((n, i) => {
                const meta = ROUTE_NODE_META[n.type] ?? { icon: "途", label: n.type, sub: "" };
                const foe = n.enemyName ? `${n.enemyName}（${n.enemyTierName}境 · 难度 ${n.enemyDc}）` : "";
                return (
                  <button key={i} type="button" disabled={busy} onClick={() => onChooseRouteNode(i)}
                    aria-label={`选择${meta.label}节点${foe ? `：对手${foe}` : ""}，${meta.sub}`}
                    className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                    <span className="glyph-tile text-2xl" aria-hidden>{meta.icon}</span>
                    <span className="flex-1">
                      <span className="block font-song text-base font-bold">{meta.label}{foe && <span className="ml-2 text-sm text-[var(--red)]">{foe}</span>}</span>
                      <span className="block text-xs text-[var(--dim)]">{meta.sub}</span>
                    </span>
                    <span className="text-[var(--gold)]">{pendingKey === `route:${i}` ? "…" : "▸"}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" disabled={busy} onClick={onAbandonRoute}
              className="mt-3 rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
              就此收程（放弃本程路线，回到日常行动）
            </button>
          </div>
        </section>
      ) : tab === "role" ? (
        /* ===== 角色页：修炼 / 突破 / 休整 + 预设路线（探索与副职分别在地图探索、修炼宗门页） ===== */
        <section aria-label="行动" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <p className="mb-2.5 text-sm font-bold">这一程，做点什么？<span className="ml-2 text-xs font-normal text-[var(--dim)]">时间按月流逝（细时钟）：修炼耗 {costOf("cultivate")} 月 · 突破耗 {costOf("breakthrough")} 月 · 休整耗 {costOf("rest")} 月，余项见「地图探索」页的细时钟耗时表 · 本周同类收益会衰减 · 也可排预设路线自动连走（连走时行动点逐个动作扣，点数不足即停步并在编年史里明示）</span></p>
          <div className="grid grid-cols-3 gap-2 touch-manipulation">
            {/* U-627：无灵根角色的修炼动作即「炼体」（服务端按体魄驱动结算），按钮随灵根换口径 */}
            <button type="button" disabled={busy || apShort("cultivate")} onClick={() => onAct("cultivate")} className="rounded-xl bg-[var(--accent)] p-3 text-center text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40"
              aria-label={apShort("cultivate") ? `${c.rootId === "noroot" ? "炼体" : "修炼"}不可用：行动点不足，需 ${apCost("cultivate")} 点，余 ${ap.remaining} 点` : `${c.rootId === "noroot" ? "炼体" : "修炼"}，耗行动点 ${apCost("cultivate")}`}>
              <span className="block font-brush text-2xl" aria-hidden>{pendingKey === "act:cultivate" ? "…" : c.rootId === "noroot" ? "炼" : "修"}</span><span className="mt-1 flex items-center justify-center gap-1 text-sm font-bold"><GameIcon name="meditation" size={14} />{c.rootId === "noroot" ? "炼体" : "修炼"}</span><span className="block text-[11px] opacity-85">{apShort("cultivate") ? `行动点不足（需 ${apCost("cultivate")} · 余 ${ap.remaining}）` : `${c.rootId === "noroot" ? "以体魄锤炼 · 修为上升" : "修为上升"} · 行动点 ${apCost("cultivate")}`}</span>
            </button>
            <button type="button" disabled={busy || !canBreak || apShort("breakthrough")} onClick={() => onAct("breakthrough")} className="rounded-xl bg-[var(--red)] p-3 text-center text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={!canBreak ? `突破境界，修为还差 ${state.threshold - c.cultivation}` : pillBlocked ? `突破境界不可用：${bb.pillBlockReason}` : apShort("breakthrough") ? `突破境界不可用：行动点不足，需 ${apCost("breakthrough")} 点，余 ${ap.remaining} 点` : `突破境界，耗行动点 ${apCost("breakthrough")}${bb.majorNext ? `，大境界突破，持有破境丹 ${bb.pillCount} 颗，判定通过后须渡雷劫，渡劫成功、正式升境时消耗 1 颗` : ""}`}>
              <span className="block font-brush text-2xl" aria-hidden>{pendingKey === "act:breakthrough" ? "…" : "破"}</span><span className="mt-1 flex items-center justify-center gap-1 text-sm font-bold"><GameIcon name="upgrade" size={14} />突破</span><span className="block text-[11px] opacity-85">{!canBreak ? `还差 ${state.threshold - c.cultivation}` : pillBlocked ? "缺破境丹 · 先去禁地夺丹" : apShort("breakthrough") ? `行动点不足（需 ${apCost("breakthrough")} · 余 ${ap.remaining}）` : `${c.breakFails > 0 ? `渡关 · 保底−${Math.min(20, c.breakFails * 5)}` : "d100 渡关"}${bb.majorNext ? ` · 破境丹 ×${bb.pillCount}（渡劫成功耗 1）` : ""} · 行动点 ${apCost("breakthrough")}`}</span>
            </button>
            <button type="button" disabled={busy} onClick={() => onAct("rest")} className="rounded-xl bg-[var(--surface2)] p-3 text-center transition active:scale-95 disabled:opacity-40" aria-label="休整，不耗行动点">
              <span className="block font-brush text-2xl" aria-hidden>{pendingKey === "act:rest" ? "…" : "息"}</span><span className="mt-1 flex items-center justify-center gap-1 text-sm font-bold"><GameIcon name="night-sleep" size={14} />休整</span><span className="block text-[11px] text-[var(--dim)]">回血+修为 · 不耗行动点</span>
            </button>
          </div>

          {/* U-414：大境界突破的持丹门槛明示（与服务端拦截文案同
              一口径）——缺丹时在此写清原因与夺丹去处，不静默。 */}
          {pillBlocked && canBreak && (
            <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-[11px] font-bold leading-relaxed text-[var(--gold)]">{bb.pillBlockReason}</p>
          )}

          {/* 突破风险预览：成功率 / 失败后果分级 / 连败保底进度，
              全部为服务端按结算同源参数算好的下发值，此处只渲染。
              小境界与大境界突破共用此面板（majorNext 时注明判定
              通过后还须渡雷劫，破境丹等既有提示在按钮与上方保留）。 */}
          {bp.available && (
            <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-[11px] leading-relaxed">
              <p>
                <b>渡关成功率约 {bp.successPct}%</b>
                <span className="text-[var(--dim)]">（判定：骰面 {bp.diceLo}~{bp.diceHi} + 修正 {bp.bonus} ≥ 难度 {bp.dc}{bp.majorNext ? "；大境界突破，判定通过后还须渡雷劫" : ""}）</span>
              </p>
              <p className="mt-1">
                若失败：约 <b>{bp.lightPct}%</b> 只是经脉受损（气血 −{bp.failHpLoss}、修为折半）；约 <b className="text-[var(--red)]">{bp.severePct}%</b> <b className="text-[var(--red)]">走火入魔，当场陨落</b>。
                {bp.shieldPct > 0 && <span className="text-[var(--dim)]">（护持法宝有 {bp.shieldPct}% 概率挡下走火入魔，已计入上面的陨落概率）</span>}
              </p>
              <p className="mt-1 text-[var(--dim)]">
                {bp.pityFails > 0
                  ? <>连败保底：已连败 {bp.pityFails} 次，本次难度已减免 {bp.pityReduction}（封顶 {bp.pityCap}）；若再失败，下次减免 {bp.pityNextReduction}。</>
                  : <>连败保底：尚无连败记录；每次突破失败，下次难度 −5（叠满 −{bp.pityCap}），成功即清零。</>}
              </p>
            </div>
          )}

          {/* 预设路线：一次排好自动连走，省去重复点击 */}
          <div className="mt-3 rounded-xl bg-[var(--bg)] p-3">
            {c.quickPlan.length === 0 ? (
              <>
                <p className="text-xs font-bold text-[var(--dim)]">预设路线 · 排好后自动连走（单次最多 12 步，陨落即停）</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" disabled={busy} onClick={() => onSetPlan([{ kind: "cultivate", count: 5 }])} className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">闭关五年</button>
                  <button type="button" disabled={busy} onClick={() => onSetPlan([{ kind: "cultivate", count: 5 }, { kind: "rest", count: 1 }, { kind: "cultivate", count: 4 }])} className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">苦修九年</button>
                  <button type="button" disabled={busy} onClick={() => onSetPlan([{ kind: craft.kind, count: 3 }])} className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">{craft.icon} {craft.label}三回</button>
                  <button type="button" disabled={busy} onClick={() => onSetPlan([{ kind: "rest", count: 2 }])} className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">静养两月</button>
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <p className="min-w-0 flex-1 text-xs">路线未走完：<b>{c.quickPlan.map((s) => `${c.rootId === "noroot" && s.kind === "cultivate" ? "炼体" : PLAN_LABEL[s.kind] ?? s.kind}×${s.count}`).join(" → ")}</b></p>
                <button type="button" disabled={busy} onClick={onRunPlan} className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">{pendingKey === "plan" ? "执行中…" : "▶ 继续执行"}</button>
                <button type="button" disabled={busy} onClick={onClearPlan} className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">✕ 清空路线</button>
              </div>
            )}
          </div>
        </section>
      ) : tab === "map" && mapSub === "main" && !c.dead && showSection("challenge") ? (
        /* ===== 地图探索页：探索（触发事件，事件卡在本页上方结算） =====
            U-403 分类：地点探索归「单人挑战」。 */
        <section aria-label="探索" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <p className="mb-2.5 text-sm font-bold">在{currentLoc?.name}四下探索 <CategoryTag cat="challenge" /><span className="ml-2 text-xs font-normal text-[var(--dim)]">探索耗 {costOf("explore")} 月 · 行动点 {apCost("explore")} · 踏上分叉路线（共 5 层，每层三选一：战斗/精英/事件/商店/休息），节点在本页上方就地结算（节点不再另扣行动点）</span></p>
          {/* U-418 探索纵深：当前档与连探步数（服务端按配置表
              explore-depth.json 挂钩难度与回报，此处只展示）。 */}
          {state.exploreDepth.steps > 0 ? (
            <p className="mb-2.5 rounded-xl bg-[var(--gold-soft)] p-2.5 text-[11px] font-bold leading-relaxed text-[var(--gold)]"
              aria-label={`探索纵深${state.exploreDepth.tierName}：已连探 ${state.exploreDepth.steps} 步，路线敌手难度加 ${state.exploreDepth.combatDcBonus}，际遇难度加 ${state.exploreDepth.exploreDcBonus}，通用回报 ${state.exploreDepth.rewardMult} 倍`}>
              纵深{state.exploreDepth.tierName} · 已在「{currentLoc?.name}」连探 {state.exploreDepth.steps} 步：敌手难度 +{state.exploreDepth.combatDcBonus} · 际遇难度 +{state.exploreDepth.exploreDcBonus} · 通用回报 ×{state.exploreDepth.rewardMult}
              {state.exploreDepth.nextTierName ? ` · 再探 ${state.exploreDepth.nextTierSteps} 步入${state.exploreDepth.nextTierName}` : " · 已至最深处"}（换地点即重置）
            </p>
          ) : (
            <p className="mb-2.5 text-[11px] leading-relaxed text-[var(--dim)]">
              探索纵深：在同一地点连探可入纵深——{state.exploreDepth.tiers.slice(1).map((t) => `${t.minSteps} 步入${t.name}（回报 ×${t.rewardMult}）`).join("、")}；越深敌手与际遇越险、夺宝回报越高，换地点即重置。
            </p>
          )}
          <button type="button" disabled={busy || apShort("explore")} onClick={() => onAct("explore")} className="w-full rounded-xl bg-[var(--gold)] p-3 text-center text-[var(--on-bright)] transition active:scale-[0.99] disabled:opacity-40"
            aria-label={apShort("explore") ? `探索不可用：行动点不足，需 ${apCost("explore")} 点，余 ${ap.remaining} 点` : `探索，耗行动点 ${apCost("explore")}`}>
            <span className="font-brush text-2xl" aria-hidden>{pendingKey === "act:explore" ? "…" : "探"}</span>
            <span className="ml-2 inline-flex items-center gap-1.5 font-song text-base font-bold"><GameIcon name="compass" size={16} />探索</span>
            <span className="ml-2 text-xs opacity-85">{apShort("explore") ? `行动点不足（需 ${apCost("explore")} · 余 ${ap.remaining}）` : buriedHere.length > 0 ? "此地有前世遗藏！" : "踏上分叉路线"}</span>
          </button>
        </section>
      ) : tab === "sect" && sectSub === "craft" && !c.dead ? (
        /* ===== 修炼宗门页 · 二级页面：副职（炼丹/炼器/灵田/垂钓，
            随所在地点而定）+ 熟练度面板 + 锻造台 + 坊市矿行 ===== */
        <section aria-label="副职" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <button type="button" onClick={() => setSectSub("main")}
            className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95">
            ‹ 返回修炼宗门
          </button>
          <p className="mb-2.5 mt-3 text-sm font-bold">副职 · 在{currentLoc?.name}可做的营生<span className="ml-2 text-xs font-normal text-[var(--dim)]">耗 {costOf("craft")} 月 · 行动点 {apCost("craft")} · 换个地点，副职也跟着变</span></p>
          <button type="button" disabled={busy || apShort("craft")} onClick={() => onAct(craft.kind)} className="w-full rounded-xl bg-[var(--ink)] p-3 text-center text-[var(--on-ink)] transition active:scale-[0.99] disabled:opacity-40"
            aria-label={apShort("craft") ? `${craft.label}不可用：行动点不足，需 ${apCost("craft")} 点，余 ${ap.remaining} 点` : `${craft.label}，耗行动点 ${apCost("craft")}`}>
            <span className="font-brush text-2xl" aria-hidden>{pendingKey === `act:${craft.kind}` ? "…" : craft.icon}</span>
            <span className="ml-2 font-song text-base font-bold">{craft.label}</span>
            <span className="ml-2 text-xs opacity-85">{apShort("craft") ? `行动点不足（需 ${apCost("craft")} · 余 ${ap.remaining}）` : craft.sub}</span>
          </button>
          {/* U-482 熟练度面板：四门副职各自的使用次数/熟练度/等级与
              破限解锁（服务端按配置表整形下发，只展示）。等级同时
              决定副职判定 d60 的骰面下限，破限解锁成功收益加成。 */}
          <div className="mt-3 space-y-2">
            <p className="text-xs font-bold text-[var(--dim)]">熟练度 · 四门各自精进（等级定副职判定下限，破限解锁产量加成）</p>
            {c.craftSkills.map((s) => {
              const isHere = s.kind === craft.kind;
              const pct = s.nextLevelAt ? Math.min(100, Math.round((s.uses / s.nextLevelAt) * 100)) : 100;
              return (
                <div key={s.kind} className={`rounded-xl border p-2.5 ${isHere ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-song text-sm font-bold">{s.label}</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 font-bold">Lv{s.level} {s.levelName}</span>
                    <span className="text-[var(--dim)]">熟练度 {s.proficiency} · 本世已练 {s.uses} 次</span>
                    {s.yieldPct > 0 && <span className="font-bold text-[var(--gold)]">成功收益 +{s.yieldPct}%</span>}
                    {isHere && <span className="text-[var(--dim)]">（此地营生）</span>}
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`${s.label}熟练度进度：已练 ${s.uses} 次${s.nextLevelAt ? `，再练 ${s.nextLevelAt - s.uses} 次破限至${s.nextLevelName}` : "，已达最高等级"}`}>
                    <div className="h-full rounded-full bg-[var(--gold)] transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">
                    {s.nextLevelAt
                      ? <>再练 {s.nextLevelAt - s.uses} 次破限至 Lv{s.level + 1}「{s.nextLevelName}」：{s.breakthroughs.find((b) => b.level === s.level + 1)?.desc ?? ""}</>
                      : <>已臻最高等级：{s.breakthroughs[s.breakthroughs.length - 1]?.desc ?? ""}</>}
                    {" · "}已解锁：{s.breakthroughs.filter((b) => b.unlocked).length > 0 ? s.breakthroughs.filter((b) => b.unlocked).map((b) => `Lv${b.level} ${b.label}（+${b.yieldPct}%）`).join("、") : "暂无"}
                  </p>
                </div>
              );
            })}
          </div>
          {/* U-464 锻造台 + U-619 炼制双门槛：选一阶矿石开炉锻造法
              宝——开炉须炼器等级与境界双门槛同时达标（逐阶明示要
              求，未达项由服务端整形写进不可锻原因）；过门槛后代价
              先付（矿石 1 块 + 灵石），副职 d60 判定（炼器熟练度定
              骰面下限），成功按品阶从同一法宝池产出、守 U-618 门
              槛，失败矿石报废不扣寿元。 */}
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <p className="text-xs font-bold text-[var(--dim)]">锻造台 · 以矿石锻造法宝（耗 {costOf("craft")} 月 · 行动点 {apCost("craft")} · 计入炼器熟练度）</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">
              开炉须炼器等级与境界双门槛同时达标（逐阶见下方「门槛」行，缺哪项会明示）。过门槛后先付矿石 1 块与灵石，判定失败矿石报废、灵石不退（不伤寿元）。锻出之宝出自同一法宝池，境界未达其门槛先封存、达门槛自动解封。矿石来源：临渊坊市矿行购买，或探索际遇办妥后 {state.forge.dropChancePct}% 概率拾得。
              {c.artifactId ? <>你已有本命法宝「{c.artifactName}」——锻造成功将以新宝替换之，旧宝灵光散尽。</> : <>你尚无本命法宝。</>}
            </p>
            <div className="mt-2 space-y-2">
              {state.forge.tiers.map((t) => (
                <div key={t.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-song text-sm font-bold">{t.tier}阶 · {t.name}</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 font-bold">锻{t.artifactRealmName}门槛法宝</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 font-bold">门槛：炼器 Lv{t.minCraftLevel}「{t.minCraftLevelName}」· {t.minRealmName}境</span>
                    <span className="text-[var(--dim)]">持有 {t.owned} 块 · 难度 {t.dc} · 灵石 {t.stoneCost}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">可锻：{t.artifacts.join("、")}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <button type="button" disabled={busy || !!t.blockReason || !!c.pendingEvent || !!c.route || apShort("craft")} onClick={() => onForgeArtifact(t.tier)}
                      aria-label={t.blockReason ? `锻造${t.tier}阶法宝不可用：${t.blockReason}` : apShort("craft") ? `锻造${t.tier}阶法宝不可用：行动点不足，需 ${apCost("craft")} 点，余 ${ap.remaining} 点` : `以${t.name}锻造法宝，耗矿石一块、灵石${t.stoneCost}、行动点${apCost("craft")}`}
                      className="rounded-full bg-[var(--ink)] px-3.5 py-2 text-xs font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40">
                      {pendingKey === `forge:${t.tier}` ? "开炉中…" : "开炉锻造"}
                    </button>
                    {t.blockReason && <span className="text-[11px] font-bold text-[var(--red)]">{t.blockReason}</span>}
                    {!t.blockReason && apShort("craft") && <span className="text-[11px] font-bold text-[var(--red)]">行动点不足（需 {apCost("craft")} · 余 {ap.remaining}）</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* 坊市矿行（U-464）：七阶锻造矿石在此购买——整理后随锻造
              台迁入副职页，购买口径不变：仍须身在临渊坊市，价格同
              丹药按境界分档，买入不耗月。 */}
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--dim)]"><GameIcon name="ore" size={13} />坊市矿行 · 锻造矿石（价格按境界分档 · 买入不耗月）</p>
            {c.locationId === "market" ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {state.forge.tiers.map((t) => (
                  <button key={t.id} type="button" disabled={busy || c.stones < t.buyPrice} onClick={() => onBuyOre(t.tier)}
                    aria-label={`购买${t.tier}阶矿石${t.name}，${t.buyPrice} 灵石，现有 ${t.owned} 块`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-left transition active:scale-[0.98] disabled:opacity-40">
                    <span className="block font-song text-sm font-bold">{t.tier}阶 · {t.name}</span>
                    <span className="block text-[11px] text-[var(--dim)]">{t.buyPrice} 灵石 · 现有 {t.owned} 块 · 锻{t.artifactRealmName}门槛法宝</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">矿行在临渊坊市——身在坊市时，这里会摆出七阶矿石供购买（当前灵石 {c.stones}）。</p>
            )}
          </div>
        </section>
      ) : null}

      {/* ===== 地图探索页 · 二级页面返回（随机探索 / 委托共用） ===== */}
      {tab === "map" && mapSub !== "main" && (
        <div>
          <button type="button" onClick={() => setMapSub("main")}
            className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95">
            ‹ 返回地图探索
          </button>
        </div>
      )}

      {/* ===== 地图探索页 · 二级页面「随机探索」：模式探索（U-402
          远征 / 探秘 / 试炼塔） =====
          三类模式探索不绑地点：点入即一次探索行动（耗
          {costOf("explore")} 月，与地点探索同价），从该类独立事件
          子池抽一桩际遇，摆成待决事件在本页上方就地结算。三类只在
          文本与产出倾向上区分（远征偏灵石 / 探秘偏材料 / 试炼塔偏
          修为）；与地点探索互不干扰，预设路线不含模式探索。二级
          页内部不再套分类筛选，三模式恒全显示。U-417：试炼塔筑
          基解锁——未解锁时呈锁定态（与地点卡同口径：置灰 + 明示
          「筑基境解锁」），远征/探秘为炼气基础盘、无门槛。 */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="随机探索" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <p className="mb-2.5 text-sm font-bold">随机探索<span className="ml-2 text-xs font-normal text-[var(--dim)]">不绑地点 · 试炼塔{towerUnlock?.minRealmName ?? "筑基"}解锁、远征与探秘无门槛 · 每程耗 {costOf("explore")} 月 · 行动点 {apCost("explore")} · 各类自有际遇池，抽中何事全凭运气，事件卡在本页上方结算</span></p>
          <div className="space-y-2">
            {RANDOM_EXPLORE_META.map((m) => m.mode === "tower" && towerLocked ? (
              <div key={m.mode} aria-label={`随机探索 · 试炼塔未解锁：需${towerUnlock?.minRealmName ?? "筑基"}境解锁`}
                className="w-full rounded-xl bg-[var(--surface2)] p-3 text-left opacity-70">
                <span className="font-brush text-2xl text-[var(--dim)]" aria-hidden>锁</span>
                <span className="ml-2 font-song text-base font-bold">{m.label}</span>
                <span className="ml-2 rounded border border-current px-1.5 py-0.5 align-middle text-[10px] font-bold">{EXPLORE_CATEGORY_LABEL[m.category]}</span>
                <span className="ml-2 text-xs text-[var(--dim)]">{towerUnlock?.minRealmName ?? "筑基"}境解锁 · {m.sub}</span>
              </div>
            ) : (
              <button key={m.mode} type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("explore")} onClick={() => onRandomExplore(m.mode)}
                aria-label={apShort("explore") ? `随机探索 · ${m.label}不可用：行动点不足，需 ${apCost("explore")} 点，余 ${ap.remaining} 点` : `随机探索 · ${m.label}（${EXPLORE_CATEGORY_LABEL[m.category]}类）：${m.sub}，耗 ${costOf("explore")} 个月、行动点 ${apCost("explore")}`}
                className="w-full rounded-xl bg-[var(--ink)] p-3 text-left text-[var(--on-ink)] transition active:scale-[0.99] disabled:opacity-40">
                <span className="font-brush text-2xl" aria-hidden>{pendingKey === `rx:${m.mode}` ? "…" : m.icon}</span>
                <span className="ml-2 font-song text-base font-bold">{m.label}</span>
                <span className="ml-2 rounded border border-current px-1.5 py-0.5 align-middle text-[10px] font-bold">{EXPLORE_CATEGORY_LABEL[m.category]}</span>
                <span className="ml-2 text-xs opacity-85">{m.sub}</span>
              </button>
            ))}
          </div>
          {(!!c.pendingEvent || !!c.route) && <p className="mt-2 text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再启程。" : "正在分叉路线上，先走完这一程或收程再来。"}</p>}
        </section>
      )}

      {/* ===== 地图探索页：翻格遇事件（U-412） =====
          开一局 = 一次探索行动（耗 {costOf("explore")} 月 · 行动点
          {apCost("explore")}），3×3 九格覆面，格子类型在战斗/机缘/
          休整/狩猎/突破五类中随机分布；点翻一格亮出类型、附一句
          诗，并触发一桩按类型过滤的际遇（待决事件卡在本页上方结
          算，翻格本身不另耗月份/行动点）。棋盘进存档：中途去做别
          的事，回来续翻；9 格全翻本局结束，可收局或再开新局；也
          可随时主动收局（不退已付成本、无惩罚）。
          U-403 分类：翻格归「单人挑战」。整理后随模式探索同入
          「随机探索」二级页。U-417：翻格遇事件金丹解锁——未解锁
          时整段呈锁定态（与地点卡同口径），不显示开局入口。 */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="翻格遇事件" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <p className="mb-2.5 text-sm font-bold">翻格遇事件 <CategoryTag cat="challenge" /><span className="ml-2 text-xs font-normal text-[var(--dim)]">开一局耗 {costOf("explore")} 月 · 行动点 {apCost("explore")} · 3×3 九格覆面（战斗/机缘/休整/狩猎/突破随机分布），翻一格触发一桩对应际遇，翻格本身不另耗月份与行动点 · 棋盘会留着，去做别的事回来可续翻</span></p>
          {gridLocked ? (
            <div aria-label={`翻格遇事件未解锁：需${gridUnlock?.minRealmName ?? "金丹"}境解锁`}
              className="w-full rounded-xl bg-[var(--surface2)] p-3 text-left opacity-70">
              <span className="font-brush text-2xl text-[var(--dim)]" aria-hidden>锁</span>
              <span className="ml-2 font-song text-base font-bold">翻格遇事件</span>
              <span className="ml-2 text-xs text-[var(--dim)]">{gridUnlock?.minRealmName ?? "金丹"}境解锁 · 突破到{gridUnlock?.minRealmName ?? "金丹"}境后，九格棋盘自会为你铺开</span>
            </div>
          ) : c.gridBoard ? (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-brush text-base font-black">{c.gridBoard.chapter}<span className="ml-2 font-song text-xs font-normal text-[var(--dim)]">{realmName}境 · 已翻 {c.gridBoard.flippedCount}/{c.gridBoard.totalCells} 格</span></p>
                <div className="flex gap-2">
                  {c.gridBoard.flippedCount >= c.gridBoard.totalCells && (
                    <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("explore")} onClick={onStartGrid}
                      aria-label={apShort("explore") ? `再开一局翻格不可用：行动点不足，需 ${apCost("explore")} 点，余 ${ap.remaining} 点` : `再开一局翻格，耗 ${costOf("explore")} 个月、行动点 ${apCost("explore")}`}
                      className="rounded-full bg-[var(--gold)] px-3.5 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                      {pendingKey === "grid:start" ? "发牌中…" : "再开一局"}
                    </button>
                  )}
                  <button type="button" disabled={busy} onClick={onCloseGrid}
                    aria-label="收起当前翻格棋盘（已付成本不退，无惩罚）"
                    className="rounded-full bg-[var(--surface2)] px-3.5 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                    {pendingKey === "grid:close" ? "收局中…" : "收局"}
                  </button>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="翻格棋盘">
                {c.gridBoard.cells.map((cell, i) => cell.flipped ? (
                  <div key={i} className="flex min-h-24 flex-col items-center justify-center rounded-xl border border-[var(--gold)] bg-[var(--gold-soft)] p-2 text-center">
                    <span className="glyph-tile text-xl" aria-hidden>{cell.type ? (GRID_CELL_GLYPH[cell.type] ?? "格") : "格"}</span>
                    <span className="mt-1 font-song text-sm font-bold">{cell.typeName}格</span>
                    <span className="mt-0.5 text-[11px] leading-snug text-[var(--dim)]">{cell.poem}</span>
                  </div>
                ) : (
                  <button key={i} type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onFlipGridCell(i)}
                    aria-label={`翻开第 ${i + 1} 格（共 9 格，已翻 ${c.gridBoard?.flippedCount ?? 0} 格）`}
                    className="flex min-h-24 flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--ink)] p-2 text-center text-[var(--on-ink)] transition active:scale-[0.98] disabled:opacity-40">
                    <span className="font-brush text-2xl" aria-hidden>{pendingKey === `grid:flip:${i}` ? "…" : "格"}</span>
                    <span className="mt-1 text-[11px] opacity-85">覆面 · 点此翻开</span>
                  </button>
                ))}
              </div>
              {c.gridBoard.flippedCount >= c.gridBoard.totalCells
                ? <p className="mt-2 text-[11px] text-[var(--dim)]">九格尽翻，本局已翻完——收局，或再开一局。</p>
                : (!!c.pendingEvent || !!c.route) && <p className="mt-2 text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再续翻。" : "正在分叉路线上，先走完这一程或收程再续翻。"}</p>}
            </div>
          ) : (
            <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("explore")} onClick={onStartGrid}
              aria-label={apShort("explore") ? `翻格开局不可用：行动点不足，需 ${apCost("explore")} 点，余 ${ap.remaining} 点` : `翻格开局：铺开 3×3 覆面棋盘，耗 ${costOf("explore")} 个月、行动点 ${apCost("explore")}`}
              className="w-full rounded-xl bg-[var(--ink)] p-3 text-left text-[var(--on-ink)] transition active:scale-[0.99] disabled:opacity-40">
              <span className="font-brush text-2xl" aria-hidden>{pendingKey === "grid:start" ? "…" : "翻"}</span>
              <span className="ml-2 font-song text-base font-bold">开一局翻格</span>
              <span className="ml-2 rounded border border-current px-1.5 py-0.5 align-middle text-[10px] font-bold">{EXPLORE_CATEGORY_LABEL.challenge}</span>
              <span className="ml-2 text-xs opacity-85">{apShort("explore") ? `行动点不足（需 ${apCost("explore")} · 余 ${ap.remaining}）` : "九格覆面 · 翻格即遇事件 · 章节随境界而变"}</span>
            </button>
          )}
          {!c.gridBoard && (!!c.pendingEvent || !!c.route) && <p className="mt-2 text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再开局。" : "正在分叉路线上，先走完这一程或收程再来。"}</p>}
        </section>
      )}

      {/* ===== 地图探索页主屏：本轮目标小条（U-408 单轮目标制） =====
          整理后压成紧凑小条：有当前目标时只留目标名+进度+放弃，
          细节不再整卡平铺；无目标时候选列表点开即选。目标只做引
          导：不锁、不拦任何动作，完成得小额奖励，未完成无惩罚。 */}
      {tab === "map" && mapSub === "main" && !c.dead && showSection(null) && (
        <section aria-label="本轮目标" className="rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3">
          {state.roundGoal.current ? (
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
              <span className="font-song text-sm font-black"><Seal ch="标" /> 本轮目标 · {state.roundGoal.current.title}</span>
              <span className="text-xs text-[var(--dim)]">{state.roundGoal.current.objectiveText} · {state.roundGoal.current.progress}/{state.roundGoal.current.need} · 奖励 {state.roundGoal.current.rewardText}</span>
              <span className="h-2 min-w-14 flex-1 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`本轮目标进度 ${state.roundGoal.current.progress}/${state.roundGoal.current.need}`}>
                <span className="block h-full rounded-full bg-[var(--gold)] transition-all duration-500" style={{ width: `${Math.min(100, (state.roundGoal.current.progress / Math.max(1, state.roundGoal.current.need)) * 100)}%` }} />
              </span>
              <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onRoundGoal("abandon")}
                aria-label={`放弃本轮目标${state.roundGoal.current.title}并重新选，无惩罚`}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                {pendingKey === "goal:abandon:" ? "处理中…" : "放弃重选"}
              </button>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <span className="font-song text-sm font-black"><Seal ch="标" /> 本轮目标</span>
                <span className="text-xs text-[var(--dim)]">尚未定 · 从 {state.roundGoal.candidateCount} 个候选里选 1 个，进度随行动自动推进 · 完成得小奖 · 无惩罚{state.roundGoal.completedCount > 0 ? ` · 本世已完成 ${state.roundGoal.completedCount} 个` : ""}</span>
                <button type="button" aria-expanded={showGoalPick} onClick={() => setShowGoalPick(!showGoalPick)}
                  className="ml-auto rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95">
                  {showGoalPick ? "收起 ▴" : "选一个 ▾"}
                </button>
              </div>
              {showGoalPick && (
                <div className="mt-2.5 space-y-2">
                  {state.roundGoal.candidates.length === 0 && <p className="text-sm text-[var(--dim)]">候选正在备置——稍候片刻再看。</p>}
                  {state.roundGoal.candidates.map((g) => (
                    <div key={g.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5">
                      <span className="font-song text-sm font-bold">{g.title}</span>
                      <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{g.objectiveText}</span>
                      <span className="min-w-0 flex-1 text-[11px] text-[var(--dim)]">{g.text} · 奖励：{g.rewardText}</span>
                      <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => { onRoundGoal("choose", g.id); setShowGoalPick(false); }}
                        aria-label={`选定本轮目标${g.title}`}
                        className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                        {pendingKey === `goal:choose:${g.id}` ? "定目标中…" : "定为本轮目标"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ===== 地图探索页主屏：二级页入口行（随机探索 / 委托） =====
          入口行带分类标签；U-403 筛选口径：筛选某类时只显示含该
          类内容的入口——随机探索含爬塔（试炼塔）+单人挑战，委托
          含限时（限时帖）+单人挑战；「全部」显示全部入口。 */}
      {tab === "map" && mapSub === "main" && !c.dead && (exploreCat === "all" || exploreCat === "tower" || exploreCat === "challenge") && (
        <button type="button" onClick={() => setMapSub("random")}
          aria-label="进入随机探索：远征、探秘、试炼塔与翻格遇事件"
          className="flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-left transition active:scale-[0.99]">
          <span className="glyph-tile text-xl" aria-hidden>征</span>
          <span className="min-w-0 flex-1">
            <span className="font-song text-base font-bold">随机探索</span>
            <span className="ml-2"><CategoryTag cat="tower" /></span>
            <span className="ml-1"><CategoryTag cat="challenge" /></span>
            <span className="mt-0.5 block text-xs text-[var(--dim)]">远征 / 探秘 / 试炼塔三模式 · 翻格遇事件 · 探索杂录（封印之蛋 / 地点掉落 / 细时钟）</span>
          </span>
          <span className="text-lg text-[var(--accent)]" aria-hidden>›</span>
        </button>
      )}
      {tab === "map" && mapSub === "main" && !c.dead && (exploreCat === "all" || exploreCat === "timed" || exploreCat === "challenge") && (
        <button type="button" onClick={() => setMapSub("commissions")}
          aria-label="进入委托：委托板、连环任务、限时帖、日常委托与签到图鉴"
          className="flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-left transition active:scale-[0.99]">
          <span className="glyph-tile text-xl" aria-hidden>榜</span>
          <span className="min-w-0 flex-1">
            <span className="font-song text-base font-bold">委托</span>
            <span className="ml-2"><CategoryTag cat="timed" /></span>
            <span className="ml-1"><CategoryTag cat="challenge" /></span>
            <span className="mt-0.5 block text-xs text-[var(--dim)]">委托板 · 连环任务 · 限时帖 · 日常委托 · 签到图鉴{state.commissions.active.length > 0 ? ` · 进行中委托 ${state.commissions.active.length} 张` : ""}{state.timedEvents.active.length > 0 ? ` · 限时帖 ${state.timedEvents.active.length} 张` : ""}</span>
          </span>
          <span className="text-lg text-[var(--accent)]" aria-hidden>›</span>
        </button>
      )}

      {/* ===== 地图探索页主屏：境界解锁总览（U-417） =====
          解锁表逐行呈现：已解锁的明示、未解锁的明示门槛境界、
          预留档注明尚未实装。纯展示：状态由服务端按当前境界推
          导下发，突破跨档后本表与各入口锁定态同步变化。 */}
      {tab === "map" && mapSub === "main" && !c.dead && (
        <section aria-label="境界解锁" className="rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3">
          <p className="font-song text-sm font-black"><Seal ch="锁" /> 境界解锁 <span className="ml-1 text-xs font-normal text-[var(--dim)]">每突破一个大境界，开放一批新入口（当前{realmName}境）· 基础盘（地点探索 / 远征 / 探秘 / 委托 / 副职 / 宗门 / 社交 / 坊市）炼气起全开放</span></p>
          <div className="mt-2 space-y-1.5">
            {state.realmUnlocks.entries.map((e) => (
              <div key={e.id} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs">
                <span className={`font-song text-sm font-bold ${e.unlocked ? "" : "text-[var(--dim)]"}`}>{e.label}</span>
                {e.unlocked
                  ? <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 font-bold text-[var(--on-bright)]">已解锁</span>
                  : <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 font-bold text-[var(--dim)]">{e.minRealmName}境解锁{e.kind === "reserved" ? " · 预留" : ""}</span>}
                <span className="min-w-0 flex-1 text-[11px] text-[var(--dim)]">{e.desc}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：世界地图（旅行） =====
          U-403 分类：15 处地点探索归「单人挑战」。 */}
      {tab === "map" && mapSub === "main" && showMap && showSection("challenge") && (
        <section aria-label="世界地图" className="cv-auto">
          <h2 className="mb-2 font-brush text-lg font-black"><Seal ch="图" /> 世界地图 <CategoryTag cat="challenge" /> <span className="text-xs font-normal text-[var(--dim)]">点地点启程，耗时按目的地远近 1–6 月（各地点耗时见下方卡片与细时钟表）· 灰色为未解锁</span></h2>
          <div className="grid grid-cols-2 gap-2.5">
            {LOCATIONS.map((l) => {
              const here = c.locationId === l.id;
              const ls = state.locations.find((x) => x.id === l.id);
              const locked = ls?.locked ?? false;
              // 三界秘境（U-401）：秘境地点卡自带三槽状态行（丹药/
              // 典籍/Boss 领没领），原独立状态面板已撤除。
              const realm = state.secretRealms.realms.find((r) => r.locationId === l.id);
              // 遗府（U-425）：遗府地点卡自带本世探秘状态行（未探 /
              // 已探及探得结果），与秘境三槽行并列、互不混淆。
              const relic = state.relicSites.sites.find((r) => r.locationId === l.id);
              return (
                <button key={l.id} type="button" disabled={busy || here || c.dead || !!c.pendingEvent || !!c.route || locked || apShort("travel")} onClick={() => onTravel(l.id)}
                  aria-label={here ? `当前地点：${l.name}` : locked ? `${l.name}，未解锁：${ls?.lockReason ?? ""}` : apShort("travel") ? `前往${l.name}不可用：行动点不足，需 ${apCost("travel")} 点，余 ${ap.remaining} 点` : `前往${l.name}，耗行动点 ${apCost("travel")}`}
                  className={`relative overflow-hidden rounded-[var(--radius)] text-left disabled:opacity-90 ${here ? "ring-[3px] ring-[var(--gold)]" : ""}`}>
                  <img src={l.img} alt="" loading="lazy" decoding="async" className={`h-24 w-full object-cover ${locked ? "opacity-50 grayscale" : ""}`} />
                  <span className="absolute left-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[10px] font-bold text-white">单人挑战</span>
                  <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/75 to-transparent p-2 pt-6">
                    <span className="block font-song text-sm font-bold text-[var(--on-bright)]"><span className="mr-1.5 inline-flex translate-y-[3px] items-center justify-center rounded bg-white/85 p-[3px] text-[#262019]"><GameIcon name={LOC_ICONS[l.id] ?? "compass"} size={14} /></span>{pendingKey === `travel:${l.id}` ? "启程中…" : <>{locked ? "锁 " : ""}{l.name} {here && <span className="ml-1 rounded bg-[var(--gold)] px-1.5 py-0.5 text-[10px] text-[var(--on-bright)]">在此</span>}</>}</span>
                    <span className="block text-[11px] text-white/85">{locked ? (ls?.lockReason ?? "") : l.desc}{!locked && !here ? ` · 启程 ${travelOf(l.id)} 月 · 行动点 ${apCost("travel")}` : ""}{!locked && !here && apShort("travel") ? ` · 行动点不足（余 ${ap.remaining}）` : ""}{!locked && ls && ls.decayPct < 100 ? ` · 本周收益 ${ls.decayPct}%` : ""}{!locked && ls ? ` · 事件${ls.densityWord}` : ""}</span>
                    {!locked && ls?.peril && (
                      <span className="mt-0.5 block text-[11px] font-bold text-[#ffb3a0]" aria-label={`${l.name}是高危区域：探索时可能撞上致命际遇，迎战失败将当场横死；际遇出现时可无损撤退`}>
                        高危 · 有致命际遇（可撤退）
                      </span>
                    )}
                    {!locked && relic && (
                      <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={relic.probed
                        ? `遗府探秘：${relic.title}本世已探过——${relic.result === "heritage" ? "得功法传承" : relic.result === "treasure" ? "得仙缘珍宝" : "空手而归"}，本世不再呈现，轮回后重开`
                        : `遗府探秘：${relic.title}（${relic.predecessor}遗府）本世未探——在此探索时可能呈现，一探定乾坤：高档得${relic.techGrade}阶功法传承，低档得${relic.treasureLabel}，每世只可探一次`}>
                        {relic.probed
                          ? `遗府 ✓已探 · ${relic.result === "heritage" ? "得传承" : relic.result === "treasure" ? "得珍宝" : "空手而归"}（本世）`
                          : `遗府 · 未探（${relic.predecessor}遗府 · 每世一次）`}
                      </span>
                    )}
                    {/* U-428 修正：未达元婴（unlocked === false）时整行
                        不渲染——未解锁不留占位呈现，地图页不出现传承
                        争夺字样与两份传承名号，与服务端呈现拦截同口
                        径；解锁后（元婴+）才按本世状态呈现此行。 */}
                    {!locked && ls?.heritage && state.heritageContest.unlocked && (() => {
                      const hz = state.heritageContest.zones.find((z) => z.locationId === l.id);
                      const hs = state.heritageContest.state;
                      return (
                        <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={hs === "won" ? `险地传承争夺：本世传承已被你夺得，争夺已收官，轮回后重开`
                          : hs === "lost" ? `险地传承争夺：本世传承已被${hz?.rivalName ?? "争夺者"}夺走，争夺不再出现，轮回后重开`
                          : hs === "contested" ? `险地传承争夺：本世已应战，争夺待夺定`
                          : `险地传承争夺：天阶传承（${state.heritageContest.techniqueName} / ${state.heritageContest.artifactName}）可能在此现世，${hz?.rivalName ?? "有争夺者"}守候——呈现不计次、可退避，应战计入每世一次`}>
                          {hs === "won" ? "传承 ✓已夺得（本世）"
                            : hs === "lost" ? "传承 ✗已被夺走（本世）"
                            : hs === "contested" ? "传承 · 已应战待夺"
                            : "传承 · 未争（每世一次）"}
                        </span>
                      );
                    })()}
                    {/* U-430：未达元婴（unlocked === false）时整行不
                        渲染——与 U-428 修正同一口径（U-613）：未解
                        锁不留占位呈现，地图页不出现猎杀/遗种/宝术
                        字样；解锁后（元婴+）才按本世所学呈现此行。 */}
                    {!locked && ls?.hunt && state.huntBeasts.unlocked && (() => {
                      const beastsHere = state.huntBeasts.species.filter((s) => s.locationIds.includes(l.id));
                      if (beastsHere.length === 0) return null;
                      const summary = beastsHere.map((s) => s.learned ? `${s.name}宝术✓已学（${s.boneName} ×${s.boneCount}）` : `${s.name}出没（宝术「${s.artName}」未学）`).join("、");
                      return (
                        <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={`猎杀夺宝：${summary}——在此探索时可能现身，迎战胜则夺宝骨学宝术、败则受伤不致死，退避不计次；猎杀可重复呈现，已学宝术的遗种再现权重降为 ${state.huntBeasts.learnedWeightPct}%`}>
                          猎杀 · {beastsHere.map((s) => s.learned ? `${s.name} ✓宝术已学` : `${s.name} 出没`).join(" / ")}
                        </span>
                      );
                    })()}
                    {/* U-436：边荒三地（沉沙古城/北境雪原/万兽山脉）
                        的地点卡自带据点行——此地已开辟时报据点名与
                        年产，未开辟时明示可开辟（满额后明示已满）；
                        非适用地点整行不渲染。 */}
                    {!locked && ls?.strongholdSite && (() => {
                      const heldHere = state.strongholds.held.find((s) => s.locationId === l.id);
                      const full = state.strongholds.count >= state.strongholds.max;
                      return (
                        <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={heldHere
                          ? `开辟据点：你已在此地开辟据点「${heldHere.name}」——每年产出灵石 ${state.strongholds.stonesPerYear}、矿石 ${state.strongholds.orePerYear} 件，跨年自动入账；据点是本世家当，轮回清空`
                          : full
                            ? `开辟据点：你的据点已达上限 ${state.strongholds.max} 处，此地不再呈现开辟之机`
                            : `开辟据点：此地有灵脉与绿洲可开辟——在此探索时可能呈现，一次判定定成败；落成后每年产出灵石 ${state.strongholds.stonesPerYear}、矿石 ${state.strongholds.orePerYear} 件；据点上限 ${state.strongholds.max} 处（现有 ${state.strongholds.count} 处）`}>
                          {heldHere
                            ? `据点 ✓「${heldHere.name}」· 年产灵石 +${state.strongholds.stonesPerYear}`
                            : full
                              ? "据点 · 已满额"
                              : "据点 · 可开辟"}
                        </span>
                      );
                    })()}
                    {here && state.exploreDepth.steps > 0 && (
                      <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={`探索纵深${state.exploreDepth.tierName}，已连探 ${state.exploreDepth.steps} 步，通用回报 ${state.exploreDepth.rewardMult} 倍`}>
                        纵深{state.exploreDepth.tierName} · 连探 {state.exploreDepth.steps} 步 · 回报 ×{state.exploreDepth.rewardMult}
                      </span>
                    )}
                    {realm && !locked && secretLocked && (
                      <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={`秘境秘藏尚未激活：需${secretUnlock?.minRealmName ?? "筑基"}境解锁`}>
                        秘藏与秘境之主 · {secretUnlock?.minRealmName ?? "筑基"}境解锁后激活
                      </span>
                    )}
                    {realm && !locked && !secretLocked && (
                      <span className="mt-0.5 block text-[11px] font-bold text-white/95" aria-label={`秘境秘藏：丹药${realm.pillClaimed ? "已领" : "未领"}，典籍${realm.techClaimed ? "已领" : "未领"}，秘境之主${realm.bossDefeated ? "已击败" : realm.bossReady ? "已被惊动" : "沉睡中"}`}>
                        秘藏 丹药{realm.pillClaimed ? "✓" : "·未领"} 典籍{realm.techClaimed ? "✓" : "·未领"} 主{realm.bossDefeated ? "✓已败" : realm.bossReady ? "·已惊动" : "·沉睡"}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {/* U-436 我的据点：本世已开辟据点清单——只在确有据点
              时整段渲染（无据点不摆空占位，遵 U-613）；逐处报
              所在地点、据点名与开辟年份，年产定额与跨年口径在
              段首明示。 */}
          {state.strongholds.count > 0 && (
            <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3">
              <p className="font-song text-sm font-black"><Seal ch="据" /> 我的据点 <span className="ml-1 text-xs font-normal text-[var(--dim)]">{state.strongholds.count}/{state.strongholds.max} 处 · 每处每年产出灵石 +{state.strongholds.stonesPerYear}、随机矿石 {state.strongholds.orePerYear} 件，跨入新的一年自动入账（编年史有逐处年产记录）· 据点是本世家当，轮回清空</span></p>
              <div className="mt-2 space-y-1.5">
                {state.strongholds.held.map((s) => (
                  <p key={`${s.locationId}:${s.veinName}`} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="font-song font-bold">「{s.name}」</span>
                    <span className="text-xs text-[var(--dim)]">{s.locationName} · 第 {s.foundedYear} 年开辟 · 年产灵石 +{state.strongholds.stonesPerYear}、矿石 {state.strongholds.orePerYear} 件</span>
                  </p>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===== 地图探索页：委托板（U-388 接取式支线） ===== */}
      {tab === "map" && mapSub === "commissions" && !c.dead && (
        <section aria-label="委托板" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="榜" /> 委托板 <span className="text-xs font-normal text-[var(--dim)]">告示贴在各处（坊市告示墙 · 山门告示 · 村口老槐树 · 古刹布施榜）· 须身在张贴处揭榜与结算 · 无时限 · 不接无罚 · 同时可接 {state.commissions.maxActive} 张{state.commissions.completedCount > 0 ? ` · 本世已完成 ${state.commissions.completedCount} 件` : ""}</span></h2>

          {state.commissions.active.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-bold text-[var(--dim)]">已接委托</p>
              {state.commissions.active.map((a) => (
                <div key={a.id} className={`rounded-xl border p-3 ${a.done ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-song text-sm font-bold">{a.title}</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{a.issuerName} · {a.issuerTitle}</span>
                    {a.done
                      ? <span className="text-xs font-bold text-[var(--gold)]">✓ 目标已达成，回「{a.boardLocationName}」结算</span>
                      : <span className="text-xs text-[var(--dim)]">{a.objectiveText} · 进度 {a.progress}/{a.need}{a.atTarget ? " · 你正在目标地点" : ""}</span>}
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`委托进度 ${a.progress}/${a.need}`}>
                    <div className="h-full rounded-full bg-[var(--gold)] transition-all duration-500" style={{ width: `${Math.min(100, (a.progress / Math.max(1, a.need)) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--dim)]">报酬：{a.rewardText} · 结算处：「{a.boardLocationName}」告示处</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {a.done && (
                      <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !a.atBoard} onClick={() => onCommission("claim", a.id)}
                        aria-label={a.atBoard ? `结算委托${a.title}，领取报酬` : `结算委托${a.title}，需先回到${a.boardLocationName}`}
                        className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                        {pendingKey === `commission:claim:${a.id}` ? "结算中…" : a.atBoard ? "回板结算（听委托人讲讲这桩事）" : `回「${a.boardLocationName}」结算`}
                      </button>
                    )}
                    <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onCommission("abandon", a.id)}
                      aria-label={`放弃委托${a.title}，无惩罚`}
                      className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                      {pendingKey === `commission:abandon:${a.id}` ? "处理中…" : "撕榜放弃（无惩罚）"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 space-y-2">
            <p className="text-xs font-bold text-[var(--dim)]">板上张贴</p>
            {state.commissions.offered.length === 0 && <p className="text-sm text-[var(--dim)]">眼下告示处暂无新委托——旧榜办完或境界到了，新榜自然会贴出来。</p>}
            {state.commissions.offered.map((o) => (
              <div key={o.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-song text-sm font-bold">{o.title}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{o.issuerName} · {o.issuerTitle}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">贴于「{o.boardLocationName}」</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{o.brief}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">目标：{o.objectiveText} · 报酬：{o.rewardText} · 无时限</p>
                <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !o.atBoard || state.commissions.active.length >= state.commissions.maxActive} onClick={() => onCommission("accept", o.id)}
                  aria-label={o.atBoard ? `接取委托${o.title}` : `接取委托${o.title}，需先前往${o.boardLocationName}揭榜`}
                  className="mt-2 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                  {pendingKey === `commission:accept:${o.id}` ? "揭榜中…" : o.atBoard ? "揭榜接取" : state.commissions.active.length >= state.commissions.maxActive ? `已接满 ${state.commissions.maxActive} 张` : `去「${o.boardLocationName}」揭榜`}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：连环任务（U-407 多阶段任务模型） =====
          与委托板同区：多阶段故事链，阶段进度由引擎监听既有动作
          自动推进；分支点在此抉择；全链走完回张贴处结算。 */}
      {tab === "map" && mapSub === "commissions" && !c.dead && (
        <section aria-label="连环任务" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="环" /> 连环任务 <span className="text-xs font-normal text-[var(--dim)]">多阶段故事链 · 一桩连着一桩，办完前一阶段才揭下一阶段 · 阶段进度随你的行动自动推进（探索 / 抵达 / 斗法 / 修炼 / 副职 / 拜访 / 突破 / 差事）· 有的阶段末尾要你二选一，选哪条路，后面的阶段与结局都不同 · 须身在张贴处接取与结算 · 同时进行中 {state.quests.maxActive} 条 · 本世制，轮回不带走进度{state.quests.completedCount > 0 ? ` · 本世已完成 ${state.quests.completedCount} 条` : ""}</span></h2>

          {state.quests.active.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-bold text-[var(--dim)]">进行中的连环任务</p>
              {state.quests.active.map((a) => (
                <div key={a.id} className={`rounded-xl border p-3 ${a.done || a.awaitingBranch ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-song text-sm font-bold">{a.title}</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{a.issuerName} · {a.issuerTitle}</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">阶段 {a.stageNumber}/{a.stageTotal}</span>
                    {a.done
                      ? <span className="text-xs font-bold text-[var(--gold)]">✓ 全链走完，回「{a.boardLocationName}」结算</span>
                      : a.awaitingBranch
                        ? <span className="text-xs font-bold text-[var(--gold)]">抉择在即：在下方定夺</span>
                        : <span className="text-xs text-[var(--dim)]">当前阶段「{a.stageTitle}」· {a.objectiveText} · 进度 {a.progress}/{a.need}{a.atTarget ? " · 你正在目标地点" : ""}</span>}
                  </div>
                  {!a.done && !a.awaitingBranch && (
                    <>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`阶段进度 ${a.progress}/${a.need}`}>
                        <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-500" style={{ width: `${Math.min(100, (a.progress / Math.max(1, a.need)) * 100)}%` }} />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{a.stageText}</p>
                    </>
                  )}
                  {a.awaitingBranch && a.branch && (
                    <div className="mt-2">
                      <p className="text-xs leading-relaxed">{a.branch.prompt}</p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {a.branch.options.map((op) => (
                          <button key={op.id} type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onQuest("branch", a.id, op.id)}
                            aria-label={`在连环任务${a.title}中选择${op.label}，走向阶段${op.nextStageTitle}`}
                            className="rounded-xl border border-[var(--gold)] bg-[var(--surface)] p-3 text-left transition active:scale-95 disabled:opacity-40">
                            <span className="font-song text-sm font-bold">{op.label}</span>
                            <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--dim)]">{op.desc}</span>
                            <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{[op.karmaText, op.rewardText].filter(Boolean).join(" · ")}{op.nextStageTitle ? ` · 走向「${op.nextStageTitle}」` : ""}</span>
                            {pendingKey === `quest:branch:${a.id}` && <span className="mt-1 block text-[11px] text-[var(--dim)]">落定中…</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <p className="mt-1 text-[11px] text-[var(--dim)]">{a.stageRewardText ? `本阶段奖励：${a.stageRewardText} · ` : ""}全链奖励：{a.finalRewardText} · 结算处：「{a.boardLocationName}」</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {a.done && (
                      <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !a.atBoard} onClick={() => onQuest("claim", a.id)}
                        aria-label={a.atBoard ? `结算连环任务${a.title}，领取全链奖励` : `结算连环任务${a.title}，需先回到${a.boardLocationName}`}
                        className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                        {pendingKey === `quest:claim:${a.id}` ? "结算中…" : a.atBoard ? "回板结算（听发布人讲结局）" : `回「${a.boardLocationName}」结算`}
                      </button>
                    )}
                    <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onQuest("abandon", a.id)}
                      aria-label={`放弃连环任务${a.title}，无惩罚，进度不留`}
                      className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                      {pendingKey === `quest:abandon:${a.id}` ? "处理中…" : "放下任务（无惩罚）"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 space-y-2">
            <p className="text-xs font-bold text-[var(--dim)]">可接的连环任务</p>
            {state.quests.offered.length === 0 && <p className="text-sm text-[var(--dim)]">眼下暂无可接的连环任务——本世的链子都接下了或已走完，境界到了、地点解锁了，新链子自然会贴出来。</p>}
            {state.quests.offered.map((o) => (
              <div key={o.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-song text-sm font-bold">{o.title}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{o.issuerName} · {o.issuerTitle}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">贴于「{o.boardLocationName}」</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">共 {o.stageTotal} 阶段</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{o.brief}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">第一阶段「{o.firstStageTitle}」：{o.firstObjectiveText} · 全链奖励：{o.finalRewardText}</p>
                <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !o.atBoard || state.quests.active.length >= state.quests.maxActive} onClick={() => onQuest("accept", o.id)}
                  aria-label={o.atBoard ? `接取连环任务${o.title}` : `接取连环任务${o.title}，需先前往${o.boardLocationName}揭帖`}
                  className="mt-2 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                  {pendingKey === `quest:accept:${o.id}` ? "揭帖中…" : o.atBoard ? "揭帖接下" : state.quests.active.length >= state.quests.maxActive ? `已接满 ${state.quests.maxActive} 条` : `去「${o.boardLocationName}」揭帖`}
                </button>
              </div>
            ))}
          </div>

          {state.quests.completed.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-bold text-[var(--dim)]">本世已走完的连环任务</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {state.quests.completed.map((q) => (
                  <span key={q.id} className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--gold)]">✓ {q.title}</span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===== 地图探索页：限时帖（U-389 限时事件） =====
          U-403 分类：限时帖归「限时」。 */}
      {tab === "map" && mapSub === "commissions" && !c.dead && (
        <section aria-label="限时帖" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="帖" /> 限时帖 <CategoryTag cat="timed" /> <span className="text-xs font-normal text-[var(--dim)]">群友发布的限时委托 · 带倒计时（按天/月计）· 接帖后须在限期内办妥，超时即失败 · 接、成、败动声望（只记在发布人情谊与宗门贡献上），不接过期不动声望、也不再重挂· 须身在张贴处揭帖与交帖 · 同时可接 {state.timedEvents.maxActive} 张{state.timedEvents.completedCount > 0 ? ` · 本世已办妥 ${state.timedEvents.completedCount} 件` : ""}{state.timedEvents.failedCount > 0 ? ` · 失败 ${state.timedEvents.failedCount} 件` : ""}{state.timedEvents.lapsedCount > 0 ? ` · 过期 ${state.timedEvents.lapsedCount} 张` : ""}</span></h2>

          {state.timedEvents.active.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-bold text-[var(--dim)]">已接限时帖</p>
              {state.timedEvents.active.map((a) => (
                <div key={a.id} className={`rounded-xl border p-3 ${a.done ? "border-[var(--gold)] bg-[var(--gold-soft)]" : a.daysLeft <= 30 ? "border-[var(--red)] bg-[var(--bg)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-song text-sm font-bold">{a.title}</span>
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{a.issuerName} · {a.issuerTitle}</span>
                    {a.done
                      ? <span className="text-xs font-bold text-[var(--gold)]">✓ 已在限期内办妥，回「{a.boardLocationName}」交帖领赏（不再受时限约束）</span>
                      : <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${a.daysLeft <= 30 ? "bg-[var(--red)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>倒计时：剩 {a.leftText}</span>}
                    {!a.done && <span className="text-xs text-[var(--dim)]">{a.objectiveText} · 进度 {a.progress}/{a.need}{a.atTarget ? " · 你正在目标地点" : ""}</span>}
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`限时帖进度 ${a.progress}/${a.need}`}>
                    <div className="h-full rounded-full bg-[var(--red)] transition-all duration-500" style={{ width: `${Math.min(100, (a.progress / Math.max(1, a.need)) * 100)}%` }} />
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--dim)]">报酬：{a.rewardText} · 交帖处：「{a.boardLocationName}」 · 声望账：{a.repText}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {a.done && (
                      <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !a.atBoard} onClick={() => onTimedEvent("claim", a.id)}
                        aria-label={a.atBoard ? `交帖结算限时帖${a.title}，领取报酬与成功声望` : `交帖结算限时帖${a.title}，需先回到${a.boardLocationName}`}
                        className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                        {pendingKey === `timed:claim:${a.id}` ? "交帖中…" : a.atBoard ? "交帖领赏（听发布人说说这桩事）" : `回「${a.boardLocationName}」交帖`}
                      </button>
                    )}
                    <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onTimedEvent("abandon", a.id)}
                      aria-label={`撕掉限时帖${a.title}，按爽约结算失败声望`}
                      className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                      {pendingKey === `timed:abandon:${a.id}` ? "处理中…" : "撕帖爽约（按失败结声望）"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 space-y-2">
            <p className="text-xs font-bold text-[var(--dim)]">板上挂帖（挂满即过期沉底，不接也动声望）</p>
            {state.timedEvents.offered.length === 0 && <p className="text-sm text-[var(--dim)]">眼下暂无限时帖——旧帖办完、过期或境界到了，新帖自然会挂出来。</p>}
            {state.timedEvents.offered.map((o) => (
              <div key={o.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-song text-sm font-bold">{o.title}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{o.issuerName} · {o.issuerTitle}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">贴于「{o.boardLocationName}」</span>
                  <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${o.daysLeft <= 30 ? "bg-[var(--red)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>挂帖剩 {o.leftText}过期</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{o.brief}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">目标：{o.objectiveText} · 报酬：{o.rewardText} · 接帖后限时 {o.limitText}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">声望账：{o.repText}</p>
                <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !o.atBoard || state.timedEvents.active.length >= state.timedEvents.maxActive} onClick={() => onTimedEvent("accept", o.id)}
                  aria-label={o.atBoard ? `接取限时帖${o.title}，限时${o.limitText}` : `接取限时帖${o.title}，需先前往${o.boardLocationName}揭帖`}
                  className="mt-2 rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                  {pendingKey === `timed:accept:${o.id}` ? "揭帖中…" : o.atBoard ? "揭帖接下（开始倒计时）" : state.timedEvents.active.length >= state.timedEvents.maxActive ? `已接满 ${state.timedEvents.maxActive} 张` : `去「${o.boardLocationName}」揭帖`}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：今日委托（U-390 日常委托事件池） ===== */}
      {tab === "map" && mapSub === "commissions" && !c.dead && (
        <section aria-label="今日委托" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="日" /> 今日委托 <span className="text-xs font-normal text-[var(--dim)]">天庭朋友圈 · 地府委托 · 每月刷新一批（每过 1 个月换新批）· 不用接取——进入委托地点即触发 · 办妥当场兑付：天庭给稀有材料、地府给前世线索 · 没办妥不罚，下月整批换新{state.dailyCommissions.completedCount > 0 ? ` · 本世已办妥 ${state.dailyCommissions.completedCount} 件` : ""}</span></h2>

          <div className="mt-3 space-y-2">
            {state.dailyCommissions.pending.length === 0 && state.dailyCommissions.done.length === 0 && <p className="text-sm text-[var(--dim)]">这批委托还没刷出来——境界到了、地点解锁了，日子往前走一个月自然会刷新。</p>}
            {state.dailyCommissions.pending.map((d) => (
              <div key={d.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-song text-sm font-bold"><Seal ch={d.source === "heaven" ? "天" : "冥"} /> {d.title}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{d.sourceLabel}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{d.issuer}</span>
                  {d.atLocation
                    ? <span className="text-xs font-bold text-[var(--gold)]">你正在此地 · 抵达此地时即触发（本月尚未触发，多半是这桩际遇已被别处抽走，下月刷新再看）</span>
                    : <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">触发地：「{d.locationName}」</span>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{d.brief}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">触发：{d.objectiveText} · 办妥兑付：{d.rewardText} · 无接取 · 未办妥不罚</p>
              </div>
            ))}
            {state.dailyCommissions.done.map((d) => (
              <div key={d.id} className="rounded-xl border border-[var(--gold)] bg-[var(--gold-soft)] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-song text-sm font-bold">✓ {d.title}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{d.sourceLabel} · {d.issuer}</span>
                  <span className="text-xs font-bold text-[var(--gold)]">本月已办妥，奖励已当场兑付：{d.rewardText}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：签到图鉴（U-391 地点签到 + U-392 签到图鉴） ===== */}
      {tab === "map" && mapSub === "commissions" && !c.dead && (
        <section aria-label="签到图鉴" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="鉴" /> 签到图鉴 <span className="text-xs font-normal text-[var(--dim)]">到达指定地点即签到 · 即到即得，不用接取、没有时限 · 大奖每处每世一次（灵石 / 功法 / 法宝，按地点档位）· 图鉴跨世收录 {state.signIns.codexCount}/{state.signIns.codexTotal} 处 · 本世已签到 {state.signIns.signedCount}/{state.signIns.total} 处 · 已签过的地点再抵达不再重发大奖，只给按档小奖</span></h2>

          <div className="mt-2 flex flex-wrap gap-1.5" aria-label="图鉴分档收集进度">
            {[...new Map(state.signIns.spots.map((s) => [s.tier, s.tierLabel])).entries()].map(([tier, label]) => {
              const tierSpots = state.signIns.spots.filter((s) => s.tier === tier);
              const got = tierSpots.filter((s) => s.inCodex).length;
              return (
                <span key={tier} className={`rounded-full px-2 py-0.5 text-[11px] ${got === tierSpots.length ? "bg-[var(--gold)] font-bold text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{label}档图鉴 {got}/{tierSpots.length}</span>
              );
            })}
          </div>

          <div className="mt-3 space-y-2">
            {state.signIns.spots.map((s) => (
              <div key={s.id} className={`rounded-xl border p-3 ${s.signed ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-song text-sm font-bold">{s.signed ? "✓ " : ""}{s.title}</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{s.tierLabel}签到</span>
                  <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">签到地：「{s.locationName}」</span>
                  {s.inCodex && <span className="rounded bg-[var(--gold)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">图鉴已收录</span>}
                  {s.signed
                    ? <span className="text-xs font-bold text-[var(--gold)]">本世已签到，大奖已到账（见编年史）· 再抵达只给{s.tierLabel}档小奖</span>
                    : s.inCodex
                      ? <span className="text-xs text-[var(--dim)]">往世已收录图鉴 · 本世尚未签到，抵达「{s.locationName}」即发本世大奖</span>
                      : s.atLocation
                        ? <span className="text-xs font-bold text-[var(--gold)]">你正在此地 · 签到已在抵达时自动结算（见编年史）</span>
                        : <span className="text-xs text-[var(--dim)]">尚未到访 · 抵达「{s.locationName}」即自动签到并收录图鉴</span>}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{s.text}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">签到大奖：{s.rewardText}</p>
                <p className="mt-0.5 text-[11px] text-[var(--dim)]">故地重游（本世已签后再抵达）：{s.revisitText}，大奖不再重发</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：封印之蛋（U-393 封印之蛋式收集物） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="封印之蛋" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="印" /> 封印之蛋 <span className="text-xs font-normal text-[var(--dim)]">探索时各地点随机出现 · 拾取记入收集进度（跨世累计，不占丹药囊格子）· 每集齐 {state.sealedEggs.clueThreshold} 枚换一条前世遗藏线索——线索只提示遗藏地点，不直接发奖励 · 已收集 {state.sealedEggs.foundCount}/{state.sealedEggs.total}{state.sealedEggs.nextClueIn > 0 ? ` · 再集 ${state.sealedEggs.nextClueIn} 枚得下一条线索` : " · 蛋已拾尽"}</span></h2>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="progressbar" aria-valuenow={state.sealedEggs.foundCount} aria-valuemin={0} aria-valuemax={state.sealedEggs.total} aria-label="封印之蛋收集进度">
            <div className="h-full bg-[var(--gold)]" style={{ width: `${state.sealedEggs.total ? Math.round((state.sealedEggs.foundCount / state.sealedEggs.total) * 100) : 0}%` }} />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {state.sealedEggs.eggs.map((e) => (
              <span key={e.id} className={`rounded-full px-2 py-0.5 text-[11px] ${e.found ? "bg-[var(--gold)] font-bold text-[var(--on-bright)]" : e.atLocation ? "bg-[var(--accent)] font-bold text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                {e.found ? "蛋" : "·"} {e.name}（{e.locationName}）{e.found ? " 已拾" : e.atLocation ? " · 就在此地，探索有机会现身" : ""}
              </span>
            ))}
          </div>

          {state.sealedEggs.clues.length > 0 && (
            <div className="mt-3 space-y-2">
              {state.sealedEggs.clues.map((cl, i) => (
                <div key={i} className="rounded-xl border border-[var(--gold)] bg-[var(--gold-soft)] p-3">
                  <p className="text-xs font-bold">前世遗藏线索 · 第 {i + 1} 条（指向「{cl.locationName}」）</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{cl.text}</p>
                </div>
              ))}
              {state.sealedEggs.revealedLocationName && (
                <p className="text-[11px] text-[var(--dim)]">当前有一处无主前世遗藏的方位已被标出：「{state.sealedEggs.revealedLocationName}」——去那里探索即可循线寻见，取回前一直有效。</p>
              )}
            </div>
          )}
        </section>
      )}

      {/* ===== 地图探索页：事件外传分包（U-394 探索事件分包/外传） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="事件外传" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="传" /> 事件外传 <span className="text-xs font-normal text-[var(--dim)]">探索事件按外传分包 · 本篇自第一世起轮询，外传包在轮回达到指定世数后解锁、加入本世探索轮询（旧包不删除）· 当前第 {state.eventPacks.lifeNo} 世 · 本世事件池共 {state.eventPacks.poolTotal} 桩</span></h2>
          <div className="mt-3 space-y-2">
            {state.eventPacks.packs.map((p) => (
              <div key={p.id} className={`rounded-xl border p-3 ${p.unlocked ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                <p className="text-xs font-bold">
                  {p.name}
                  <span className="ml-2 font-normal text-[var(--dim)]">{p.id === "base" ? "第一世起" : `第 ${p.minLife} 世起解锁`} · {p.events.length} 桩际遇 · {p.unlocked ? "已解锁，本世探索可遇" : `尚未解锁（第 ${p.minLife} 世起）`}</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{p.desc}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.events.map((e) => (
                    <span key={e.id} className={`rounded-full px-2 py-0.5 text-[11px] ${p.unlocked ? "bg-[var(--surface)] font-bold" : "bg-[var(--surface)] text-[var(--dim)]"}`}>{e.title}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：事件分批投放（U-395 新增事件分批投放） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="事件投放" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="投" /> 事件投放 <span className="text-xs font-normal text-[var(--dim)]">新增事件按批次投放入池 · 当前最新第 {state.eventReleases.currentVersion} 批 · 本世牌堆按第 {state.eventReleases.lifeVersion} 批建堆——当世牌堆不受后来新批次影响，轮回开新世时自动纳入最新批次，旧存档无需重开</span></h2>
          <div className="mt-3 space-y-2">
            {state.eventReleases.batches.map((b) => (
              <div key={b.version} className={`rounded-xl border p-3 ${b.inThisLife ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                <p className="text-xs font-bold">
                  第 {b.version} 批{b.version > 1 ? ` · ${b.name}` : " · 首发批"}
                  <span className="ml-2 font-normal text-[var(--dim)]">{b.eventCount} 桩际遇 · {b.inThisLife ? "已随本世牌堆入世，探索可遇" : "尚未入世，轮回开新世后加入轮询"}</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{b.desc}</p>
                {b.events.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {b.events.map((e) => (
                      <span key={e.id} className={`rounded-full px-2 py-0.5 text-[11px] ${b.inThisLife ? "bg-[var(--surface)] font-bold" : "bg-[var(--surface)] text-[var(--dim)]"}`}>{e.title}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：地点掉落（U-396 按地点排布事件掉落） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="地点掉落" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="残" /> 地点掉落 <span className="text-xs font-normal text-[var(--dim)]">探索际遇按地点掉功法残页 · 在一处地点办妥际遇后有 {state.locationDrops.chancePct}% 机会拾得此地残页——地点只决定残页的功法与品质档（下品 / 中品 / 上品），不改际遇本身的出现机会 · 功法槽空着时学会该功法，已在修习功法时残页折作参悟</span></h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {state.locationDrops.drops.map((d) => (
              <div key={d.locationId} className={`rounded-xl border p-3 ${d.atLocation ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                <p className="text-xs font-bold">
                  {d.locationName}
                  <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold ${d.tier === "high" ? "bg-[var(--gold)] text-[var(--on-bright)]" : d.tier === "mid" ? "bg-[var(--accent)] text-[var(--on-bright)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}>{d.tierLabel}残页</span>
                  {d.atLocation && <span className="ml-2 font-normal text-[var(--dim)]">你正在此地</span>}
                </p>
                <p className="mt-1 text-xs leading-relaxed">功法残页 ·「{d.techniqueName}」<span className="text-[var(--dim)]">（{d.techniqueDesc}）</span></p>
                <p className="mt-0.5 text-[11px] text-[var(--dim)]">已在修习功法时折作参悟：{d.fallbackText}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 地图探索页：细时钟（U-608 细时钟核心与动作耗时配置表） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="细时钟" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="钟" /> 细时钟 <span className="text-xs font-normal text-[var(--dim)]">时间按月流逝 · 1 年 = {state.timeCosts.monthsPerYear} 个月，满 12 个月进 1 岁，年龄按「年+月」显示 · 你本世已历 {c.totalMonths} 个月（{ageTextOf(c)}）· 每个动作的耗时由配置表统一定，短动作省时、长动作费时</span></h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {state.timeCosts.costs.map((t) => (
              <span key={t.key} className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-xs">{t.label} · {t.months} 月</span>
            ))}
          </div>
          <p className="mt-3 text-xs font-bold text-[var(--dim)]">旅行耗时（按目的地远近）</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {state.timeCosts.travel.map((t) => (
              <span key={t.locationId} className={`rounded-full px-2.5 py-1 text-xs ${t.locationId === c.locationId ? "bg-[var(--gold-soft)] text-[var(--gold)]" : "bg-[var(--surface2)]"}`}>{t.locationName} · {t.months} 月{t.locationId === c.locationId ? "（在此）" : ""}</span>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">事件际遇里标注的「年」与祭练承世玉的 5 年寿元，同样按 12 个月一年折算推进；寿元按月结算：上限 = 寿元年数 × 12 个月，累计月份一跨上限即寿终坐化，寿元将尽的提示同样按月计。</p>
        </section>
      )}

      {/* ===== 修炼宗门页：宗门系统（Q14）——整理后收成默认折叠卡，
          折叠头显示宗门名与位阶摘要，展开内容与功能不变 ===== */}
      {tab === "sect" && sectSub === "main" && !c.dead && (
        <section aria-label="宗门" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <button type="button" aria-expanded={showSect} onClick={() => setShowSect(!showSect)}
            aria-label={`${showSect ? "收起" : "展开"}宗门区：青云宗${c.sectRankName ? `，当前位阶${c.sectRankName}，贡献 ${c.sectContrib}` : "，尚未入门"}`}
            className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-left">
            <span className="text-sm font-bold"><Seal ch="宗" /> 宗门 · 青云宗 {c.sectRankName ? <span className="ml-1 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[11px] text-[var(--on-bright)]">{c.sectRankName}</span> : <span className="ml-1 text-xs font-normal text-[var(--dim)]">尚未入门</span>}
              {c.sectRankName && <span className="ml-2 text-xs font-normal text-[var(--dim)]">贡献 {c.sectContrib}{c.sectNext ? ` · 晋升${c.sectNext.name}需贡献 ${c.sectNext.contribNeed} + ${state.realmNames[c.sectNext.realmNeed] ?? ""}境${c.sectNext.grantName ? ` · 晋升赐宝「${c.sectNext.grantName}」` : ""}` : " · 已至长老"}</span>}
            </span>
            <span className="ml-auto text-[var(--accent)]" aria-hidden>{showSect ? "▾" : "▸"}</span>
          </button>
          {showSect && (<>
          <div className="mt-2 flex flex-wrap gap-2">
            {!c.sectRankName && (
              <button type="button" disabled={busy || !!c.pendingEvent || c.locationId !== "sect"} onClick={() => onSect("join")}
                className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">
                {c.locationId === "sect" ? "拜入青云宗（成为外门弟子）" : "拜入宗门（需身在青云山门）"}
              </button>
            )}
            {c.sectRankName && (
              <>
                <button type="button" disabled={busy || !!c.pendingEvent || c.locationId !== "sect" || apShort("sectChore")} onClick={() => onSect("chore")}
                  aria-label={c.locationId === "sect" && apShort("sectChore") ? `宗门差事不可用：行动点不足，需 ${apCost("sectChore")} 点，余 ${ap.remaining} 点` : `宗门差事，耗行动点 ${apCost("sectChore")}`}
                  className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
                  {c.locationId === "sect" ? (apShort("sectChore") ? `宗门差事（行动点不足 · 需 ${apCost("sectChore")} · 余 ${ap.remaining}）` : `宗门差事（+贡献 · 耗 ${costOf("sectChore")} 月 · 行动点 ${apCost("sectChore")}）`) : "宗门差事（需身在青云山门）"}
                </button>
                <button type="button" disabled={busy || !!c.pendingEvent || !canPromote} onClick={() => onSect("promote")}
                  aria-label={c.sectNext ? `晋升为${c.sectNext.name}` : "已至最高位阶"}
                  className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">
                  {c.sectNext ? `晋升${c.sectNext.name}${canPromote ? "" : "（条件未满）"}` : "已至长老之位"}
                </button>
                <button type="button" disabled={busy || !!c.pendingEvent} onClick={() => onSect("stipend")}
                  className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
                  领月俸（每世一次）
                </button>
              </>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-[var(--dim)]">位阶越高，修炼越快（内门 +2 / 真传 +4 / 长老 +6）；晋升内门 / 真传 / 长老时宗门另赐一件法宝（已持有本命法宝时折作灵石）；宗门身份不跨世继承，轮回后重新入门。</p>
          </>)}
        </section>
      )}

      {/* ===== 修炼宗门页：功法（摘要 + U-613 功法页入口） ===== */}
      {tab === "sect" && sectSub === "main" && (
        <section aria-label="功法" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="法" /> 功法</h2>
          {c.techniqueName ? (
            <div className="mt-1.5">
              <p className="text-sm">当前修习 · <b>{c.techniqueName}</b>
                {c.techniqueProgress && <span className="ml-2 rounded bg-[var(--ink)] px-1.5 py-0.5 align-middle text-[11px] font-bold text-[var(--on-ink)]">{c.techniqueProgress.grade}阶</span>}
                {c.techniqueProgress && <span className="ml-2 text-xs text-[var(--dim)]">{c.techniqueProgress.kind}</span>}
                {c.techniqueProgress?.mastered && <span className="ml-2 rounded bg-[var(--seal)] px-1.5 py-0.5 align-middle text-[11px] font-bold text-[#f7f1de]">精通</span>}
                <span className="ml-2 text-xs text-[var(--dim)]">功法加成已计入检定与修炼</span></p>
              {c.techniqueProgress && (
                <div className="mt-2.5 max-w-md">
                  <Bar label={c.techniqueProgress.mastered ? `第 ${c.techniqueProgress.layer} 层 · 圆满` : `第 ${c.techniqueProgress.layer} 层`} value={c.techniqueProgress.layerPoints} max={c.techniqueProgress.pointsPerLayer} color="var(--gold)" icon="层" />
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
                    {c.techniqueProgress.mastered
                      ? <>已修满全部 {c.techniqueProgress.totalLayers ?? 0} 层，臻至精通：修炼加成 +{c.techniqueProgress.effectiveBonusPct}%（基础 +{c.techniqueProgress.bonusPct}% + 精通一档 +{c.techniqueProgress.masteryStepPct}%）。</>
                      : c.techniqueProgress.totalLayers !== null && c.techniqueProgress.totalPoints !== null
                        ? <>第 {c.techniqueProgress.layer}/{c.techniqueProgress.totalLayers} 层 · 本层 {c.techniqueProgress.layerPoints}/{c.techniqueProgress.pointsPerLayer} 点，距修满精通还差 {c.techniqueProgress.totalPoints - c.techniqueProgress.points} 点，精通后修炼加成自 +{c.techniqueProgress.bonusPct}% 提升至 +{c.techniqueProgress.bonusPct + c.techniqueProgress.masteryStepPct}%（上升一档）。</>
                        : <>第 {c.techniqueProgress.layer} 层 · 本层 {c.techniqueProgress.layerPoints}/{c.techniqueProgress.pointsPerLayer} 点，此功法层数无上限。</>}
                    斗法与修炼中施展此功法，都会攒进度点、攒满一层进下一层。
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-1.5 text-sm text-[var(--dim)]">尚未习得功法。功法可在轮回结算时用传承点赎回，带入下一世修习。</p>
          )}
          {/* U-613：功法页入口——已学功法总览在二级页面集中展示 */}
          <button type="button" onClick={() => setSectSub("techniques")}
            className="mt-3 rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95">
            功法页 · 已学功法总览 ›
          </button>
        </section>
      )}

      {/* ===== 修炼宗门页主屏：副职二级页入口行 ===== */}
      {tab === "sect" && sectSub === "main" && !c.dead && (
        <button type="button" onClick={() => setSectSub("craft")}
          aria-label={`进入副职：${craft.label}等四门营生、熟练度、锻造台与坊市矿行`}
          className="flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-left transition active:scale-[0.99]">
          <span className="glyph-tile text-xl" aria-hidden>{craft.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="font-song text-base font-bold">副职</span>
            <span className="ml-2 text-xs text-[var(--dim)]">此地可做 · {craft.label}</span>
            <span className="mt-0.5 block text-xs text-[var(--dim)]">炼丹 / 炼器 / 灵田 / 垂钓四门 · 熟练度 · 锻造台 · 坊市矿行</span>
          </span>
          <span className="text-lg text-[var(--accent)]" aria-hidden>›</span>
        </button>
      )}

      {/* ===== 修炼宗门页 · 二级页面：功法页（U-613） ===== */}
      {tab === "sect" && sectSub === "techniques" && (
        <TechniquesPage state={state} onBack={() => setSectSub("main")} />
      )}

      {/* ===== 修炼宗门页：禁地夺丹（U-414） =====
          大境界突破的目标事件入口，置于突破相关区域（宗门页、
          紧邻斗法区）：角色处于某境大圆满（下一步即大境界突破）
          时可挑战对应禁地的 Boss——按一次斗法行动计（耗
          {costOf("fight")} 月 · 行动点 {apCost("fight")}，走既有斗
          法结算），胜得破境丹 1 颗入丹药囊，败了无丹、可再战、
          不限次数。非大圆满时入口置灰并写明原因（当前不需要），
          不静默。破境丹另有坊市购买、黄泉鬼域秘境等既有来源，
          攒丹备用同样有效——门槛只认丹药囊里的颗数、不问来源。 */}
      {tab === "sect" && sectSub === "main" && !c.dead && (
        <section aria-label="禁地夺丹" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="禁" /> 禁地夺丹 <span className="text-xs font-normal text-[var(--dim)]">大境界突破须持破境丹（判定通过后须渡雷劫，渡劫成功、正式升境时消耗 1 颗；判定失败或渡劫失败都不消耗；小境界突破不需要）· 丹药囊现有破境丹 {c.pills.brk} 颗</span></h2>
          {bb.majorNext ? (
            <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="font-song text-sm font-bold">{bb.placeName} · {bb.bossName} <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{bb.targetRealmName}境门槛 · 斗法难度 {bb.bossDc}</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{bb.bossIntro}</p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">你已修至{realmName}大圆满，下一步冲{bb.targetRealmName}境。{c.pills.brk > 0 ? <>破境丹已备下（×{c.pills.brk}），也可再战一场多攒一颗。</> : <>丹药囊尚无破境丹——胜下这一场，丹即到手；坊市与黄泉鬼域秘境也出破境丹。</>}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("fight")} onClick={onChallengeBoss}
                  aria-label={apShort("fight") ? `挑战禁地 Boss ${bb.bossName}不可用：行动点不足，需 ${apCost("fight")} 点，余 ${ap.remaining} 点` : `挑战禁地 Boss：${bb.placeName}的${bb.bossName}，难度 ${bb.bossDc}，胜得破境丹一颗，耗 ${costOf("fight")} 个月、行动点 ${apCost("fight")}`}
                  className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                  {pendingKey === "boss" ? "交手…" : `挑战 ${bb.bossName}（夺破境丹）`}
                </button>
                {apShort("fight") && <span className="text-[11px] font-bold text-[var(--red)]">行动点不足（需 {apCost("fight")} · 余 {ap.remaining}）</span>}
                {(!!c.pendingEvent || !!c.route) && <span className="text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再来挑战。" : "正在分叉路线上，先走完这一程或收程再来挑战。"}</span>}
              </div>
            </div>
          ) : (
            <p className="mt-2 rounded-xl bg-[var(--bg)] p-3 text-[11px] leading-relaxed text-[var(--dim)]">
              当前不需要：你尚在{realmText}，大境界突破（境界递增，如炼气→筑基）才需要破境丹。修至本境大圆满后，此处会列出对应禁地的 Boss——胜之得破境丹 1 颗（按一次斗法计，耗 {costOf("fight")} 月 · 行动点 {apCost("fight")}，败了可再战）；坊市丹药商店、黄泉鬼域秘境等既有来源的破境丹同样作数，可提前攒下。
            </p>
          )}
        </section>
      )}

      {/* 斗法（Q15）：有待决事件时先处理事件 */}
      {tab === "sect" && sectSub === "main" && !c.dead && !c.pendingEvent && state.enemiesHere.length > 0 && (
        <section aria-label="斗法" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="斗" /> 斗法 <span className="text-xs font-normal text-[var(--dim)]">斗法骰 d20 · 战力计入骰面 vs 按敌手境界定的难度 · 赢得越漂亮奖越多，输得越惨伤越重 · 耗 {costOf("fight")} 月 · 行动点 {apCost("fight")}</span></h2>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {state.enemiesHere.map((e) => (
              <div key={e.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                {ENEMY_PORTRAITS[e.id] && <img src={ENEMY_PORTRAITS[e.id]} alt={`${e.name}的立绘`} className="h-20 w-14 shrink-0 rounded-lg object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="font-song text-sm font-bold">{e.name} <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{e.tierName}境 · 难度 {e.dc}</span></p>
                  <p className="mt-0.5 text-xs text-[var(--dim)]">{e.desc}</p>
                </div>
                <button type="button" disabled={busy || apShort("fight")} onClick={() => onFight(e.id)}
                  aria-label={apShort("fight") ? `挑战${e.name}不可用：行动点不足，需 ${apCost("fight")} 点，余 ${ap.remaining} 点` : `挑战${e.name}，难度 ${e.dc}，耗行动点 ${apCost("fight")}`}
                  className="shrink-0 rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                  {pendingKey === `fight:${e.id}` ? "交手…" : <span className="inline-flex items-center gap-1"><GameIcon name="sword-brandish" size={13} />挑战</span>}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== 社交经济页：丹药囊（Q17，坊市购买、随身服用、不耗年）
          ——归属含糊，按定案留主屏原位不迁 ===== */}
      {tab === "social" && socialSub === "main" && !c.dead && !c.pendingEvent && (
        <section aria-label="丹药囊" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="丹" /> 丹药囊 <span className="text-xs font-normal text-[var(--dim)]">丹药在临渊坊市购买，物价随境界涨 · 服用不耗年</span></h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || c.pills.heal <= 0} onClick={() => onEconomy("useHeal")}
              aria-label={`服用回春丹，恢复一半气血，现有 ${c.pills.heal} 枚`}
              className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">
              {pendingKey === "eco:useHeal" ? "… " : ""} 回春丹 ×{c.pills.heal}（回血 50%）
            </button>
            <button type="button" disabled={busy || c.pills.cult <= 0} onClick={() => onEconomy("useCult")}
              aria-label={`服用聚气丹，修为加 55，现有 ${c.pills.cult} 枚`}
              className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">
              {pendingKey === "eco:useCult" ? "… " : ""} 聚气丹 ×{c.pills.cult}（修为 +55）
            </button>
            <button type="button" disabled={busy || c.pills.brk <= 0} onClick={() => onEconomy("useBreak")}
              aria-label={`服用破境丹，下次突破加 15，现有 ${c.pills.brk} 枚`}
              className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">
              {pendingKey === "eco:useBreak" ? "… " : ""} 破境丹 ×{c.pills.brk}（突破 +15）
            </button>
          </div>
        </section>
      )}

      {/* ===== 社交经济页主屏：坊市二级页入口行 ===== */}
      {tab === "social" && socialSub === "main" && !c.dead && !c.pendingEvent && (
        <button type="button" onClick={() => setSocialSub("market")}
          aria-label="进入坊市：丹药铺、寄卖、埋下遗藏与因果待办"
          className="flex w-full items-center gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 text-left transition active:scale-[0.99]">
          <span className="glyph-tile text-xl" aria-hidden>市</span>
          <span className="min-w-0 flex-1">
            <span className="font-song text-base font-bold">坊市</span>
            <span className="ml-2 text-xs text-[var(--dim)]">灵石 {c.stones}{c.locationId === "market" ? " · 正在坊市，丹药铺开着" : " · 丹药铺须身在临渊坊市"}</span>
            <span className="mt-0.5 block text-xs text-[var(--dim)]">丹药铺 / 寄卖 · 埋下遗藏 · 亲手埋宝 · 道蕴珠 · 因果待办（前世遗藏）{pendingBuried.length > 0 ? ` · 待取回 ${pendingBuried.length} 处` : ""}{state.selfBuried ? ` · 亲手埋宝 1 处未取回` : ""}{state.daoyunBead ? ` · 道蕴珠 1 颗未寻回` : ""}{state.karmaLedger.length > 0 ? ` · 前人因果 ${state.karmaLedger.length} 条` : ""}</span>
          </span>
          <span className="text-lg text-[var(--accent)]" aria-hidden>›</span>
        </button>
      )}

      {/* ===== 社交经济页 · 二级页面「坊市」返回 ===== */}
      {tab === "social" && socialSub === "market" && (
        <div>
          <button type="button" onClick={() => setSocialSub("main")}
            className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95">
            ‹ 返回社交经济
          </button>
        </div>
      )}

      {tab === "social" && socialSub === "market" && !c.dead && !c.pendingEvent && c.locationId === "market" && (
        <section aria-label="坊市商店" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="市" /> 临渊坊市 · 丹药铺 <span className="text-xs font-normal text-[var(--dim)]">物价按你的境界分档（当前 {realmName}）· 灵石 {c.stones}</span></h2>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button type="button" disabled={busy || c.stones < state.shop.healPrice} onClick={() => onEconomy("buyHeal")}
              aria-label={`购买回春丹，${state.shop.healPrice} 灵石，恢复一半气血`}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.98] disabled:opacity-40">
              <span className="glyph-tile text-xl" aria-hidden>春</span>
              <span className="mt-0.5 block font-song text-sm font-bold">回春丹</span>
              <span className="block text-[11px] text-[var(--dim)]">回血 50% · {state.shop.healPrice} 灵石 · 囊中 {c.pills.heal}</span>
            </button>
            <button type="button" disabled={busy || c.stones < state.shop.cultPrice} onClick={() => onEconomy("buyCult")}
              aria-label={`购买聚气丹，${state.shop.cultPrice} 灵石，修为加 55`}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.98] disabled:opacity-40">
              <span className="glyph-tile text-xl" aria-hidden>气</span>
              <span className="mt-0.5 block font-song text-sm font-bold">聚气丹</span>
              <span className="block text-[11px] text-[var(--dim)]">修为 +55 · {state.shop.cultPrice} 灵石 · 囊中 {c.pills.cult}</span>
            </button>
            <button type="button" disabled={busy || c.stones < state.shop.breakPrice} onClick={() => onEconomy("buyBreak")}
              aria-label={`购买破境丹，${state.shop.breakPrice} 灵石，下次突破加 15`}
              className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.98] disabled:opacity-40">
              <span className="glyph-tile text-xl" aria-hidden>破</span>
              <span className="mt-0.5 block font-song text-sm font-bold">破境丹</span>
              <span className="block text-[11px] text-[var(--dim)]">突破 +15 · {state.shop.breakPrice} 灵石 · 囊中 {c.pills.brk}</span>
            </button>
          </div>
          <button type="button" disabled={busy || !state.shop.sellReady} onClick={() => onEconomy("sellPills")}
            className="mt-2 w-full rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-bold transition active:scale-[0.99] disabled:opacity-40">
            {pendingKey === "eco:sellPills" ? "寄卖中…" : state.shop.sellReady ? "寄卖一颗丹药（扣丹药囊里最多的一种 1 颗 · 本周一次）" : "本周已寄卖过丹药"}
          </button>
        </section>
      )}

      {/* 洞府：归属含糊（洞府经营非坊市买卖），按定案留主屏原位不迁 */}
      {tab === "social" && socialSub === "main" && !c.dead && !c.pendingEvent && c.locationId === "cave" && (
        <section aria-label="洞府" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="府" /> 听涛洞府 · 聚灵阵 {c.caveLevel} 级 <span className="text-xs font-normal text-[var(--dim)]">每级在此修炼 +3 修为/年 · 洞府随本世置办，轮回不带走</span></h2>
          <button type="button" disabled={busy || c.caveLevel >= 3 || c.stones < state.shop.caveCost} onClick={() => onEconomy("caveUpgrade")}
            className="mt-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
            {c.caveLevel >= 3 ? "聚灵阵已满级" : `${pendingKey === "eco:caveUpgrade" ? "布阵中…" : `升级聚灵阵（${state.shop.caveCost} 灵石）`}`}
          </button>
        </section>
      )}

      {!c.dead && !c.pendingEvent && tab === "social" && socialSub === "main" && (
        <section aria-label="人际关系" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="人" /> 人际 <span className="text-xs font-normal text-[var(--dim)]">仇敌在前 · 点名字展开互动 · 道侣助修炼 · 师父减突破难度 · 仇敌仇怨 ≥30 会寻仇 · 社交互动耗行动点 {apCost("social")}</span></h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy || !["market", "sect", "temple", "village", "fields", "arena"].includes(c.locationId) || apShort("social")} onClick={() => onSocial("meet")}
              aria-label={apShort("social") ? `广交道友不可用：行动点不足，需 ${apCost("social")} 点，余 ${ap.remaining} 点` : `广交道友，耗行动点 ${apCost("social")}`}
              className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "social:meet:" ? "结识中…" : apShort("social") ? `广交道友（行动点不足 · 需 ${apCost("social")} · 余 ${ap.remaining}）` : `广交道友（耗 ${costOf("social")} 月 · 行动点 ${apCost("social")} · 在坊市/山门/古刹/凡村/灵田/论道台）`}
            </button>
          </div>
          {apShort("social") && c.relations.length > 0 && <p className="mt-2 text-[11px] font-bold text-[var(--red)]">行动点不足：社交互动需 {apCost("social")} 点，余 {ap.remaining} 点——跨入新的一年回满，或先休整消磨时光。</p>}
          {/* U-433 寿元回溯：机会余量与定额代价常驻展示（服务端
              按配置与寿元账目整形下发）；机会只从探索稀有事件
              「回溯之机」得来，发动不耗行动点、只耗机会与寿元。
              U-435 金手指门闩：未解锁（第一世未满十六岁）时整
              段不渲染——不可见即不存在，不摆未解锁占位；解锁
              后随 c.retro.unlocked 下发状态整段出现。 */}
          {c.retro.unlocked && <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">
            <span className="font-bold text-[var(--text)]">寿元回溯</span>：回溯之机 <span className="font-bold text-[var(--gold)]">{c.retro.chances}/{c.retro.maxChances}</span> 次（探索稀有事件可得）
            · 发动一次耗机会 1 次 + 寿元 {c.retro.costYears} 年（{c.retro.costMonths} 个月，自寿元上限扣），余寿尚余 {c.retro.monthsLeft} 个月
            · 只对已结识之人发动，只看一生、不改其状态（好感/关系/存亡一字不动），换回功法线索、遗藏位置或隐藏关系其一
            {c.retro.chances < 1 && <span className="font-bold text-[var(--red)]"> · 现在没有可用机会，去各处探索碰「回溯之机」</span>}
            {c.retro.chances >= 1 && c.retro.blockReason && <span className="font-bold text-[var(--red)]"> · {c.retro.blockReason}</span>}
          </p>}
          {c.relations.length === 0 && <p className="mt-2 text-sm text-[var(--dim)]">这一世还没结下什么关系。去探索碰机缘（论道、采药、测灵台、古刹论道都可能结缘），或点「广交道友」。</p>}
          <div className="mt-2 space-y-2">
            {[...c.relations].sort((a, b) => (a.kind === "enemy" ? 0 : 1) - (b.kind === "enemy" ? 0 : 1) || b.bond - a.bond).map((r) => {
              const meta = REL_META[r.kind] ?? { icon: "友", label: r.kind };
              const isEnemy = r.kind === "enemy";
              const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
              const open = openNpc === r.npcId;
              return (
                <div key={r.npcId} className={`rounded-xl border p-3 ${isEnemy ? "border-[var(--red)] bg-[var(--bg)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                  <button type="button" aria-expanded={open} onClick={() => setOpenNpc(open ? null : r.npcId)}
                    aria-label={`${open ? "收起" : "展开"}${r.name}的互动（${meta.label}，${isEnemy ? "仇怨" : "情谊"} ${r.bond}，${bondTier(r.kind, r.bond)}）`}
                    className="flex w-full flex-wrap items-center gap-2 text-left">
                    <span className="font-song text-sm font-bold"><Seal ch={meta.icon} /> {r.name}</span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)] ${isEnemy ? "bg-[var(--red)]" : "bg-[var(--accent)]"}`}>{meta.label}</span>
                    <span className="text-xs text-[var(--dim)]">{isEnemy ? "仇怨" : "情谊"} {r.bond} · {bondTier(r.kind, r.bond)}</span>
                    {isEnemy && r.bond >= 30 && <span className="text-xs font-bold text-[var(--red)]">仇怨已深，探索时可能被寻仇</span>}
                    <span className="ml-auto text-[var(--accent)]" aria-hidden>{open ? "▾" : "▸"}</span>
                  </button>
                  {open && (<>
                  {NPC_PORTRAITS[r.npcId] && <img src={NPC_PORTRAITS[r.npcId]} alt={`${r.name}的立绘`} className="mt-2 h-44 w-32 rounded-xl object-cover" />}
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`${isEnemy ? "仇怨" : "情谊"} ${r.bond}/100`}>
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${r.bond}%`, background: isEnemy ? "var(--red)" : "var(--accent)" }} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {!isEnemy && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("visit", r.npcId)} className={btn} aria-label={`拜访${r.name}，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:visit:${r.npcId}` ? "… " : ""}拜访</button>}
                    {r.kind === "partner" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("dual", r.npcId)} className={btn} aria-label={`与道侣${r.name}双修，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:dual:${r.npcId}` ? "… " : ""}双修</button>}
                    {r.kind === "master" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("guidance", r.npcId)} className={btn} aria-label={`向师父${r.name}请教，得破境助力，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:guidance:${r.npcId}` ? "… " : ""}请教（破境 +12）</button>}
                    {r.kind === "disciple" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("teach", r.npcId)} className={btn} aria-label={`指点徒弟${r.name}，得进项，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:teach:${r.npcId}` ? "… " : ""}指点（得进项）</button>}
                    {isEnemy && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("duel", r.npcId)} className={btn} aria-label={`与仇敌${r.name}决斗，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:duel:${r.npcId}` ? "… " : ""}决斗</button>}
                    {isEnemy && <button type="button" disabled={busy || c.stones < 50 || apShort("social")} onClick={() => onSocial("reconcile", r.npcId)} className={btn} aria-label={`与仇敌${r.name}和解，花费五十灵石，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:reconcile:${r.npcId}` ? "… " : ""}和解（50 灵石）</button>}
                    <button type="button" disabled={busy || c.stones < 30 || apShort("social")} onClick={() => onSocial("gift", r.npcId)} className={btn} aria-label={`赠礼${r.name}，花费三十灵石、行动点 ${apCost("social")}`}>{pendingKey === `social:gift:${r.npcId}` ? "… " : ""}赠礼（30 灵石{isEnemy ? " · 仇怨 −12" : " · 情谊 +12"}）</button>
                    {/* U-433 寿元回溯：机会/寿元不足时置灰并写明原
                        因；发动不耗行动点，只耗机会 1 次 + 寿元
                        5 年，结算结果（哪一类信息）看结果区与日志。
                        U-435：未解锁时按钮不渲染（入口整段不可见）。 */}
                    {c.retro.unlocked && <button type="button" disabled={busy || c.retro.chances < 1 || !!c.retro.blockReason} onClick={() => onRetrocognize(r.npcId)} className={btn}
                      aria-label={c.retro.chances < 1 ? `回溯${r.name}的一生不可用：没有回溯之机（0/${c.retro.maxChances} 次），机会只从探索稀有事件得来` : c.retro.blockReason ? `回溯${r.name}的一生不可用：${c.retro.blockReason}` : `回溯${r.name}的一生，耗回溯之机 1 次与寿元 ${c.retro.costYears} 年（${c.retro.costMonths} 个月），得其功法线索、遗藏位置或隐藏关系其一，不改变其状态`}>
                      {pendingKey === `retro:${r.npcId}` ? "回溯中…" : `回溯一生（机会 1 · 寿元 ${c.retro.costYears} 年）`}
                    </button>}
                  </div>
                  {r.retroMark && <p className="mt-2 rounded-lg border border-[var(--gold)] bg-[var(--surface2)] px-2.5 py-1.5 text-[11px] leading-relaxed"><span className="font-bold text-[var(--gold)]">回溯所见 · 隐藏关系：</span>{r.retroMark}</p>}
                  </>)}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ===== 社交经济页 · 二级页面「坊市」：埋遗藏 + 因果待办（前世遗藏） ===== */}
      {tab === "social" && socialSub === "market" && !c.dead && !c.pendingEvent && (
        <section aria-label="埋下遗藏" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="藏" /> 埋下遗藏 <span className="text-xs font-normal text-[var(--dim)]">藏器于野，留待来世在同一地点探索取回 · 埋藏须封入等值的自有修为/灵石（埋多少、取回多少）</span></h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => setBuryPick(!buryPick)} aria-expanded={buryPick}
              className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
              在此地埋下遗藏
            </button>
          </div>
          {buryPick && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {TREASURE_OPTIONS.map((t) => {
                const already = state.buried.some((b) => b.treasureName === t.name);
                // 埋藏须真实封入等值自有资源（与取回所得等值）：付
                // 不起就预先禁用并写明缺什么，服务端同口径复核。
                const lacks: string[] = [];
                if (t.cult > 0 && c.cultivation < t.cult) lacks.push(`修为需 ${t.cult}（现有 ${c.cultivation}）`);
                if (t.stones > 0 && c.stones < t.stones) lacks.push(`灵石需 ${t.stones}（现有 ${c.stones}）`);
                const costText = [t.cult > 0 ? `修为 ${t.cult}` : "", t.stones > 0 ? `灵石 ${t.stones}` : ""].filter(Boolean).join("、");
                return (
                  <button key={t.id} type="button" disabled={busy || lacks.length > 0} onClick={() => { onBury(t.id); setBuryPick(false); }}
                    aria-label={`埋下${t.name}：封入${costText}，后世取回等值所得${lacks.length > 0 ? `；现在埋不下：${lacks.join("、")}` : ""}`}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left disabled:opacity-50">
                    <span className="glyph-tile text-xl" aria-hidden>{t.icon}</span>
                    <span className="ml-1 font-song text-sm font-bold">{t.name}</span>
                    <span className="mt-0.5 block text-[11px] text-[var(--dim)]">{t.desc} · 埋于{currentLoc?.name}{already ? "（本世已埋过同类）" : ""}</span>
                    <span className="mt-0.5 block text-[11px] font-bold text-[var(--gold)]">埋藏封入：{costText}（当场扣除）</span>
                    {lacks.length > 0 && <span className="mt-0.5 block text-[11px] font-bold text-[var(--red)]">埋不下：{lacks.join("、")}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ===== 社交经济页 · 二级页面「坊市」：亲手埋宝（U-423）
          与上方「埋下遗藏」严格分开：遗藏是模板宝物、封入等值
          资源、后世探索必取；亲手埋宝埋的是行囊里真实持有的一
          件实物（矿石材料/丹药），地点 = 当前所在地点，后世到
          该地迎战守宝傀儡、胜了才取回。 ===== */}
      {tab === "social" && socialSub === "market" && !c.dead && !c.pendingEvent && (
        <section aria-label="亲手埋宝" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="埋" /> 亲手埋宝 <span className="text-xs font-normal text-[var(--dim)]">从行囊选一件实物亲手埋在当前地点，留给来世打赢守宝傀儡取回 · 埋宝不耗行动点与月份 · 同一时间只许一处 · 本命法宝不可埋（自有传承通道）</span></h2>
          {state.selfBuried ? (
            <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="font-song text-sm font-bold">「{state.selfBuried.itemName}」<span className="ml-1 text-xs font-normal text-[var(--dim)]">第{state.selfBuried.buriedLife}世亲手埋于「{state.selfBuried.locationName}」 · {state.selfBuried.guardianName}守宝（斗法难度 {state.selfBuried.guardianDc}，随你的境界与地点档位标定）</span></p>
              {state.selfBuried.sameLife ? (
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">这是你本世亲手埋下的——埋宝是给来世的，本世不可自挖。等这一世走到尽头、轮回之后，再回到「{state.selfBuried.locationName}」迎战守宝傀儡取回。取回之前，不能再埋新的。</p>
              ) : state.selfBuried.here ? (
                <>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">你就站在埋宝处——迎战守宝傀儡（按一次斗法计，耗 {costOf("fight")} 月 · 行动点 {apCost("fight")}）：胜则原物必定取回，败了宝仍在原地、可再战。地图页也有同一个取回入口。</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button type="button" disabled={busy || !!c.route || apShort("fight")} onClick={onRetrieveSelfBuried}
                      aria-label={apShort("fight") ? `迎战${state.selfBuried.guardianName}取回${state.selfBuried.itemName}不可用：行动点不足，需 ${apCost("fight")} 点，余 ${ap.remaining} 点` : `迎战${state.selfBuried.guardianName}，难度 ${state.selfBuried.guardianDc}，胜则取回第${state.selfBuried.buriedLife}世亲手埋下的${state.selfBuried.itemName}，耗 ${costOf("fight")} 个月、行动点 ${apCost("fight")}`}
                      className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                      {pendingKey === "selfburied:retrieve" ? "交手…" : `迎战${state.selfBuried.guardianName} · 取回「${state.selfBuried.itemName}」`}
                    </button>
                    {apShort("fight") && <span className="text-[11px] font-bold text-[var(--red)]">行动点不足（需 {apCost("fight")} · 余 {ap.remaining}）</span>}
                    {!!c.route && <span className="text-[11px] text-[var(--dim)]">正在分叉路线上，先走完这一程或收程再来取宝。</span>}
                  </div>
                </>
              ) : (
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">前往「{state.selfBuried.locationName}」后，迎战守宝傀儡即可取回（到该地时地图页会出现取回入口）。取回之前，不能再埋新的。</p>
              )}
            </div>
          ) : (
            <>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => setSelfBuryPick(!selfBuryPick)} aria-expanded={selfBuryPick}
                  className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
                  在此地亲手埋宝（{currentLoc?.name}）
                </button>
              </div>
              {selfBuryPick && (() => {
                const buryables: { kind: SelfBuryKind; id: string; name: string; count: number; sub: string }[] = [
                  ...state.forge.tiers.filter((t) => t.owned > 0).map((t) => ({ kind: "ore" as SelfBuryKind, id: t.id, name: t.name, count: t.owned, sub: `${t.tier}阶矿石 · 材料` })),
                  ...(c.pills.heal > 0 ? [{ kind: "pill" as SelfBuryKind, id: "heal", name: "回春丹", count: c.pills.heal, sub: "丹药 · 回血 50%" }] : []),
                  ...(c.pills.cult > 0 ? [{ kind: "pill" as SelfBuryKind, id: "cult", name: "聚气丹", count: c.pills.cult, sub: "丹药 · 修为 +55" }] : []),
                  ...(c.pills.brk > 0 ? [{ kind: "pill" as SelfBuryKind, id: "brk", name: "破境丹", count: c.pills.brk, sub: "丹药 · 大境界突破门槛" }] : []),
                ];
                return buryables.length === 0 ? (
                  <p className="mt-2 rounded-xl bg-[var(--bg)] p-3 text-[11px] leading-relaxed text-[var(--dim)]">行囊里暂无可埋之物：矿石可探索拾得、或在坊市矿行买入；丹药在坊市丹药铺买。本命法宝不在此列——它自有传承通道（轮回结算赎回带走）。</p>
                ) : (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {buryables.map((it) => (
                      <button key={`${it.kind}:${it.id}`} type="button" disabled={busy} onClick={() => { onBuryItem(it.kind, it.id); setSelfBuryPick(false); }}
                        aria-label={`亲手埋下${it.name}于${currentLoc?.name}，留给来世迎战守宝傀儡取回，现有 ${it.count} 件，埋下 1 件`}
                        className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left disabled:opacity-50">
                        <span className="font-song text-sm font-bold">{it.name}</span>
                        <span className="ml-1 text-[11px] text-[var(--dim)]">×{it.count}</span>
                        <span className="mt-0.5 block text-[11px] text-[var(--dim)]">{it.sub} · 埋于{currentLoc?.name}</span>
                        <span className="mt-0.5 block text-[11px] font-bold text-[var(--gold)]">埋下 1 件（当场离开行囊）</span>
                      </button>
                    ))}
                  </div>
                );
              })()}
            </>
          )}
        </section>
      )}

      {/* ===== 社交经济页 · 二级页面「坊市」：道蕴珠（U-424）
          与上方「亲手埋宝」严格分开：亲手埋宝封的是行囊实物、
          取回要打守宝傀儡；道蕴珠封的是修为本身（自选量、上
          限为当前修为的一成），封存地 = 当前所在地点，后世亲
          自到该地直接寻回——无战斗无判定、全额入账。封印量当
          场同时扣出当前修为与本世累计修为：轮回继承只按未封
          印部分结算，封存部分不重复计入继承、寻回也不打折。 ===== */}
      {tab === "social" && socialSub === "market" && !c.dead && !c.pendingEvent && (
        <section aria-label="道蕴珠" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="珠" /> 道蕴珠 <span className="text-xs font-normal text-[var(--dim)]">把一部分修为封进实物、封存在当前地点，留给来世亲自寻回 · 封印上限 = 当前修为的一成 · 封印/寻回{dyCostText(dy.sealActionPoints, dy.sealMonths)} · 同一时间只许封存一颗 · 本世封下、本世不可自取</span></h2>
          {state.daoyunBead ? (
            <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
              <p className="font-song text-sm font-bold">封存修为 {state.daoyunBead.amount} 点<span className="ml-1 text-xs font-normal text-[var(--dim)]">第{state.daoyunBead.sealedLife}世封于「{state.daoyunBead.locationName}」 · 独立于轮回折损存续，不计入任何一世的继承</span></p>
              {state.daoyunBead.sameLife ? (
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">这是你本世亲手封下的——封印是给来世的，本世不可自取。等这一世走到尽头、轮回之后，再回到「{state.daoyunBead.locationName}」全额寻回。寻回之前，不能再封新的。</p>
              ) : state.daoyunBead.here ? (
                <>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">你就站在封存处——寻回无守卫、无判定（{dyCostText(dy.retrieveActionPoints, dy.retrieveMonths)}），封存修为全额计入本世修为。地图页也有同一个寻回入口。</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button type="button" disabled={busy || !!c.route} onClick={onRetrieveDaoyun}
                      aria-label={`寻回道蕴珠：第${state.daoyunBead.sealedLife}世封存的 ${state.daoyunBead.amount} 点修为全额计入本世修为，${dyCostText(dy.retrieveActionPoints, dy.retrieveMonths)}`}
                      className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                      {pendingKey === "daoyun:retrieve" ? "取珠…" : `寻回「${dy.beadName}」 · 修为 +${state.daoyunBead.amount}`}
                    </button>
                    {!!c.route && <span className="text-[11px] text-[var(--dim)]">正在分叉路线上，先走完这一程或收程再来寻珠。</span>}
                  </div>
                </>
              ) : (
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">亲自前往「{state.daoyunBead.locationName}」即可全额寻回（到该地时地图页会出现寻回入口）。寻回之前，不能再封新的。</p>
              )}
            </div>
          ) : (
            <>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">
                趁这一世还活着，把一部分修为凝作实质封进「{dy.beadName}」，封存在你此刻所在的「{currentLoc?.name}」。封印量当场从修为里扣出、同时退出本世的轮回留存基数——来世继承只按未封印的部分结算，封存的这一笔不重复计入、也不打折；它就封在这里跨世存续，直到后世的你亲自回到「{currentLoc?.name}」全额寻回。
              </p>
              <p className="mt-2 text-xs font-bold">当前修为 {c.cultivation} · 可封上限 {dy.sealCap} 点（当前修为的一成）</p>
              {dy.sealCap < 1 ? (
                <p className="mt-2 rounded-xl bg-[var(--bg)] p-3 text-[11px] leading-relaxed text-[var(--dim)]">当前修为不足 10 点，一成上限为 0——暂封不了。先修炼攒些修为，再来封珠。</p>
              ) : (
                <>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[["上限四分之一", Math.max(1, Math.floor(dy.sealCap / 4))], ["上限一半", Math.max(1, Math.floor(dy.sealCap / 2))], ["封满上限", dy.sealCap]].map(([label, val]) => (
                      <button key={label as string} type="button" disabled={busy} onClick={() => setSealAmountText(String(val))}
                        className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                        {label} · {val} 点
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 text-xs font-bold">
                      封印量
                      <input type="number" inputMode="numeric" min={1} max={dy.sealCap} value={sealAmountText}
                        onChange={(e) => setSealAmountText(e.target.value)}
                        aria-label={`封印量（点），至少 1、至多 ${dy.sealCap}（当前修为的一成）`}
                        className="w-24 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-bold" />
                      点
                    </label>
                    <button type="button" disabled={busy || !sealValid} onClick={() => { onSealDaoyun(sealParsed); setSealAmountText(""); }}
                      aria-label={sealValid ? `将 ${sealParsed} 点修为封入道蕴珠、封存在${currentLoc?.name}，留给来世寻回，${dyCostText(dy.sealActionPoints, dy.sealMonths)}` : `封印道蕴珠不可用：封印量须在 1 到 ${dy.sealCap} 点之间（当前修为的一成）`}
                      className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                      {pendingKey === "daoyun:seal" ? "封印…" : `封入「${dy.beadName}」· 存于${currentLoc?.name}`}
                    </button>
                    {sealAmountText.trim() !== "" && !sealValid && <span className="text-[11px] font-bold text-[var(--red)]">封印量须在 1–{dy.sealCap} 点之间（当前修为的一成）。</span>}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}

      {tab === "social" && socialSub === "market" && pendingBuried.length > 0 && (
        <section aria-label="因果待办" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="因" /> 因果待办 · 前世遗藏</h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {pendingBuried.map((b, i) => (
              b.veiled ? (
                // U-422：随机埋点遗藏——埋点保密，此处只给模糊线索
                // （方位/类别/地标），不报地点名；线索随挖掘失败逐
                // 步变清晰（服务端按档位拼装后下发）。
                <li key={i} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <span className="flex items-center gap-2">
                    <Seal ch="匣" />
                    <span className="flex-1">第{b.buriedLife}世所埋的「{b.treasureName}」<span className="text-xs text-[var(--dim)]">（埋点成谜）</span></span>
                  </span>
                  <span className="mt-1 block pl-9 text-xs leading-relaxed text-[var(--dim)]">{b.clue}</span>
                </li>
              ) : (
                <li key={i} className="flex items-center gap-2 rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <Seal ch="匣" />
                  <span className="flex-1">第{b.buriedLife}世埋于「{b.locationName}」的「{b.treasureName}」</span>
                  <span className="text-xs text-[var(--dim)]">{b.locationId === c.locationId ? "就在此地，探索即可取回" : `前往${b.locationName}探索取回`}</span>
                </li>
              )
            ))}
          </ul>
        </section>
      )}

      {/* ===== 社交经济页 · 二级页面「坊市」：因果清单 · 前人因果（U-426） ===== */}
      {tab === "social" && socialSub === "market" && state.karmaLedger.length > 0 && (
        <section aria-label="因果清单" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="果" /> 因果清单 · 前人因果 <span className="text-xs font-normal text-[var(--dim)]">洞府奇遇结下 · 跨世不清零 · 业力后果已按既有因果规则落账</span></h2>
          <ul className="mt-2 space-y-1.5 text-sm">
            {state.karmaLedger.map((k) => (
              <li key={k.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                <span className="flex items-center gap-2">
                  <Seal ch={k.kind} />
                  <span className="flex-1">与「{k.subject}」结下{k.kind}因 <span className="text-xs text-[var(--dim)]">第{k.lifeNo}世 · 于{k.locationName}</span></span>
                </span>
                <span className="mt-1 block pl-9 text-xs leading-relaxed text-[var(--dim)]">{k.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ===== 轮回历史页：轮回心态（U-434，跨世累计口径） ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="轮回心态" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="心" /> 轮回心态 <span className="text-xs font-normal text-[var(--dim)]">轮回越深，行事越放得开 · 只解锁际遇，不改判定</span></h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-relaxed">
          <span className="rounded-full bg-[var(--ink)] px-2.5 py-1 text-xs font-bold text-[var(--on-ink)]">当前心态 · {state.mindset.name}</span>
          <span className="text-[var(--dim)]">已历 {state.mindset.lifeCount} 世 · {state.mindset.tone}</span>
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{state.mindset.desc}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
          {state.mindset.nextTierName
            ? <>下一档：再历 <b className="text-[var(--text)]">{state.mindset.nextTierLife! - state.mindset.lifeCount}</b> 世——第 <b className="text-[var(--text)]">{state.mindset.nextTierLife}</b> 世起，心态转为「<b className="text-[var(--text)]">{state.mindset.nextTierName}</b>」，探索时会解锁一整池只属于那档心境的际遇（已解锁的际遇不会因升档消失）。</>
            : <>已是最高一档心态：试探与掀翻两池际遇（共 {state.mindset.poolSize} 桩）都已解锁，探索时都可能遇上。</>}
        </p>
      </section>
      )}

      {/* ===== 轮回历史页：前世之谜（Q16 轻主线，跨世累计） ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="前世之谜" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="谜" /> 前世之谜 <span className="text-xs font-normal text-[var(--dim)]">封印的前世记忆碎片 · 藏在机缘与轮回里 · 不集也不挡路</span></h2>
        <div className="mt-2 flex items-center gap-1.5" role="img" aria-label={`记忆碎片 ${state.mainline.shards}/${state.mainline.total}`}>
          {Array.from({ length: state.mainline.total }).map((_, i) => (
            <span key={i} className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${i < state.mainline.shards ? "bg-[var(--gold)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`} aria-hidden>{i < state.mainline.shards ? "片" : "·"}</span>
          ))}
          <span className="ml-1 text-xs text-[var(--dim)]">{state.mainline.shards}/{state.mainline.total} 枚</span>
          {state.mainline.done && <span className="rounded-full bg-[var(--gold)] px-2 py-0.5 text-[11px] font-bold text-[var(--on-bright)]">前世道果已成（每世神识/机缘 +4）</span>}
        </div>
        <div className="mt-2 space-y-1.5">
          {state.mainline.chapters.map((ch, i) => (
            ch.unlocked ? (
              <details key={ch.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2" open={i === state.mainline.chapters.filter((x) => x.unlocked).length - 1}>
                <summary className="cursor-pointer text-sm font-bold">第{i + 1}章 · {ch.title}</summary>
                <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{ch.text}</p>
              </details>
            ) : (
              <p key={ch.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">第{i + 1}章 · 集齐 {ch.need} 枚碎片揭开</p>
            )
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">碎片来源：古修遗府参悟禁制、前世托梦、秘境传承、接管前世洞府、高人温养法宝等机缘；轮回时记忆保留成功也会凝成 2 枚。</p>
      </section>
      )}

      {/* ===== 轮回历史页：知识图鉴入口（U-086，与前世之谜/轮回树并列） ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="知识图鉴" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="鉴" /> 知识图鉴 <span className="text-xs font-normal text-[var(--dim)]">历世学过的功法永久收录 · 轮回不清零 · 精通有记</span></h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
          {state.knowledgeCodex.count > 0
            ? <>已收录 <b className="text-[var(--text)]">{state.knowledgeCodex.count}</b> 门功法，其中 <b className="text-[var(--text)]">{state.knowledgeCodex.masteredCount}</b> 门曾臻精通、留有精通印记。后世重学图鉴在册的功法有图鉴之助：曾精通的按其印记深浅起步（印记越深、开局层数起点与增长加成越高），轮回结算时还可凭印记免费带走一门。</>
            : <>还没有收录任何功法。学到第一门功法时，它就会录入图鉴，从此轮回不清空；后世重学时还有图鉴之助。</>}
        </p>
        <button type="button" onClick={() => setHistorySub("codex")}
          className="mt-3 rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95">
          知识图鉴 · 历世所学总览 ›
        </button>
      </section>
      )}

      {/* ===== 轮回历史页 · 二级页面：知识图鉴（U-086） ===== */}
      {tab === "history" && historySub === "codex" && (
        <KnowledgeCodexPage state={state} onBack={() => setHistorySub("main")} />
      )}

      {/* ===== 轮回历史页：轮回树 ===== */}
      {tab === "history" && historySub === "main" && showTree && (
        <section aria-label="轮回树" className="cv-auto">
          <h2 className="mb-2 font-brush text-lg font-black"><Seal ch="轮" /> 轮回树 <span className="text-xs font-normal text-[var(--dim)]">最近两世展开，更早的世点开看详情</span></h2>
          <div className="relative space-y-2.5">
            <div className="absolute bottom-3 left-[15px] top-3 w-0.5 bg-[var(--border)]" aria-hidden />
            {state.lives.map((life, idx) => {
              const recent = idx >= state.lives.length - 2;
              const open = recent || !!openLives[life.lifeNo];
              if (!open) {
                return (
                  <div key={life.lifeNo} className="relative flex gap-3 pl-0">
                    <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] font-brush text-base" aria-hidden>世</span>
                    <button type="button" onClick={() => setOpenLives((s) => ({ ...s, [life.lifeNo]: true }))}
                      aria-label={`展开第${life.lifeNo}世详情：修至${life.realmText}，享年 ${life.age} 岁`}
                      className="flex-1 rounded-xl bg-[var(--surface)] px-3 py-2 text-left text-sm transition active:scale-[0.99]">
                      <b>第{life.lifeNo}世</b>{life.name ? ` · ${life.name}` : ""} · {life.realmText} <span className="text-xs text-[var(--dim)]">享年 {life.age} 岁</span>
                      <span className="float-right text-[var(--accent)]" aria-hidden>▸</span>
                    </button>
                  </div>
                );
              }
              return (
                <div key={life.lifeNo} className="relative flex gap-3 pl-0">
                  <span className="z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] font-brush text-base" aria-hidden>世</span>
                  <div className="flex-1 rounded-xl bg-[var(--surface)] p-3">
                    <p className="text-sm font-bold">第{life.lifeNo}世{life.name ? ` · ${life.name}` : ""} · {life.realmText} {life.grade && <span className="ml-1 rounded bg-[var(--gold)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">{life.grade} 级</span>} <span className="ml-1 text-xs font-normal text-[var(--dim)]">享年 {life.age} 岁</span></p>
                    <p className="mt-0.5 text-xs text-[var(--dim)]">死因：{life.cause}{life.artifactName ? ` · 本命法宝：${life.artifactName}` : ""}</p>
                    {life.keepsakes.length > 0 && <p className="mt-0.5 text-xs text-[var(--dim)]">带走：{life.keepsakes.join("、")}</p>}
                    {!recent && (
                      <button type="button" onClick={() => setOpenLives((s) => ({ ...s, [life.lifeNo]: false }))} className="mt-1.5 text-xs font-bold text-[var(--accent)]">收起 ▴</button>
                    )}
                  </div>
                </div>
              );
            })}
            <div className="relative flex gap-3">
              <span className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-brush text-base ${c.dead ? "bg-[var(--red)] text-[var(--on-bright)]" : "bg-[var(--gold)] text-[var(--on-bright)] frontier-pulse"}`} aria-hidden>{c.dead ? "陨" : "生"}</span>
              <div className={`flex-1 rounded-xl border-2 p-3 ${c.dead ? "border-[var(--red)] bg-[var(--surface)]" : "border-[var(--gold)] bg-[var(--gold-soft)]"}`}>
                <p className="text-sm font-bold">第{c.lifeNo}世 · {c.name} · {realmText} <span className="ml-1 text-xs font-normal text-[var(--dim)]">{c.dead ? "已陨落，待轮回" : `进行中 · ${ageTextOf(c)}`}</span></p>
                <p className="mt-0.5 text-xs text-[var(--dim)]">{c.origin} · {c.rootName}{c.artifactName ? ` · 本命法宝「${c.artifactName}」` : " · 尚无本命法宝"} · 累计修为 {c.totalCultivation}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===== 轮回历史页：前尘残片 ===== */}
      {tab === "history" && historySub === "main" && state.fragments.length > 0 && (
        <section aria-label="前尘残片">
          <button type="button" aria-expanded={showFragments} onClick={() => setShowFragments(!showFragments)} className="mb-2 font-brush text-lg font-black">
            <Seal ch="尘" /> 前尘残片 <span className="text-xs font-normal text-[var(--dim)]">前几世只剩这些关键词记得 · {showFragments ? "收起" : "展开查阅"}</span>
          </button>
          {showFragments && (
            <div className="flex flex-wrap gap-1.5">
              {state.fragments.map((f) => (
                <span key={f.id} title={f.detail} className="cursor-help rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs" aria-label={`第${f.lifeNo}世残片：${f.label}。${f.detail}`}>
                  第{f.lifeNo}世 · {f.label}
                </span>
              ))}
            </div>
          )}
          {showFragments && <p className="mt-1.5 text-xs text-[var(--dim)]">把注意力停在任一残片上可读全貌——记忆分层：只有上一世清晰，更早的世只剩残片。</p>}
        </section>
      )}

      {/* ===== 轮回历史页：见闻录（U-431 跨世旁观大事件的见证集，默认折叠） ===== */}
      {tab === "history" && historySub === "main" && state.witnessedLegends.length > 0 && (
        <section aria-label="见闻录" className="cv-auto">
          <button type="button" aria-expanded={showLegends} onClick={() => setShowLegends(!showLegends)}
            aria-label={`${showLegends ? "收起" : "展开"}见闻录，共 ${state.witnessedLegends.length} 则`}
            className="mb-2 flex w-full items-center font-brush text-lg font-black">
            <span><Seal ch="闻" /> 见闻录 <span className="text-xs font-normal text-[var(--dim)]">亲历见证的传说 · 共 {state.witnessedLegends.length} 则 · {showLegends ? "收起" : "展开查阅"}</span></span>
            <span className="ml-auto text-base text-[var(--accent)]" aria-hidden>{showLegends ? "▾" : "▸"}</span>
          </button>
          {showLegends && (
            <div className="space-y-1.5">
              {state.witnessedLegends.map((w) => (
                <div key={w.id} className="rounded-xl bg-[var(--surface)] px-3 py-2.5">
                  <p className="text-sm leading-relaxed">
                    <span className="mr-1.5 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[11px] text-[var(--dim)]">第{w.witnessLife}世见证</span>
                    <span className="font-song font-bold">{w.name}</span>
                    <span className="text-[var(--dim)]"> · 抉择「{w.choiceLabel}」</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">后世回响：{w.echoText}</p>
                </div>
              ))}
              <p className="text-xs text-[var(--dim)]">旁观只做见证：这些传说你不曾参战，却亲眼看完——它们自此是你后世的世界背景，新一世降生时也会带上一句。</p>
            </div>
          )}
        </section>
      )}

      {/* ===== 轮回历史页：编年史——整理后默认折叠，点头展开 ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="编年史" className="cv-auto">
        <button type="button" aria-expanded={showChronicle} onClick={() => setShowChronicle(!showChronicle)}
          aria-label={`${showChronicle ? "收起" : "展开"}编年史，共 ${state.log.length} 条`}
          className="mb-2 flex w-full items-center font-brush text-lg font-black">
          <span><Seal ch="史" /> 编年史 <span className="text-xs font-normal text-[var(--dim)]">共 {state.log.length} 条 · {showChronicle ? "收起" : "展开查阅"}</span></span>
          <span className="ml-auto text-base text-[var(--accent)]" aria-hidden>{showChronicle ? "▾" : "▸"}</span>
        </button>
        {showChronicle && (<>
        <div className="space-y-1.5">
          {state.log.length === 0 && <p className="rounded-xl bg-[var(--surface)] p-3 text-sm text-[var(--dim)]">尚无记录。</p>}
          {(showAllLog ? state.log : state.log.slice(0, 15)).map((e) => (
            <p key={e.id} className="rounded-xl bg-[var(--surface)] px-3 py-2 text-sm leading-relaxed">
              <span className="mr-1.5 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[11px] text-[var(--dim)]">第{e.lifeNo}世</span>{e.text}
            </p>
          ))}
        </div>
        {state.log.length > 15 && (
          <button type="button" aria-expanded={showAllLog} onClick={() => setShowAllLog(!showAllLog)} className="mt-2 w-full rounded-xl bg-[var(--surface)] py-2.5 text-sm font-bold text-[var(--accent)]">
            {showAllLog ? "▴ 只看最近 15 条" : `▾ 展开全部编年史（共 ${state.log.length} 条）`}
          </button>
        )}
        </>)}
      </section>
      )}
    </div>
  );
}
