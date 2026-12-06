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

import { Fragment, useEffect, useRef, useState } from "react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { playSfx, setMusicScene } from "./sfx";
import type { ActKind, BeastPrepKind, CommissionKind, DiscipleCraftArgs, DiscipleDispatchArgs, DisperseKind, DrawField, DuelKind, DungeonKind, EconomyKind, EconomyAssetsArgs, CaveRealmArgs, TradeBankArgs, MarketHallArgs, SubCurrencyArgs, CombatBuildArgs, CombatAdvanceArgs, CombatFateArgs, CombatFinaleArgs, ExploreFrontierArgs, CraftGuildArgs, CraftPathsArgs, CraftDepthArgs, StoryArcArgs, StoryArc2Args, StoryArc3Args, SectTurncoatArgs, SettleRoutesArgs, BloodlineArgs, HeirRelayArgs, InheritChoiceArgs, DeviationKitArgs, GatherCraftKind, HerbGardenArgs, LivelihoodArgs, OfficialKind, PointsAttr, QuestKind, RandomExploreMode, RoundGoalKind, SectActivityArgs, SectEstateArgs, SectWorldArgs, SectExpansionArgs, CrossLifeArgs, ExpeditionArgs, DeepDungeonArgs, DeepFrontierArgs, DeepGrowthArgs, DeepMainlineArgs, FinaleArgs, SectGrowthArgs, SectKind, SectGroupArgs, SectLegacyArgs, SectWarArgs, SelfBuryKind, SocialBondsArgs, SocialCircleArgs, SocialDynamicsArgs, SocialKind, SocialLegacyArgs, SocialLifeArgs, SocialRoutesArgs, State, TaskHallKind, TimedEventKind, TribulationStep } from "./types";
import { CHARACTER_STAT_DEFS, ENEMY_PORTRAITS, LOCATIONS, NPC_PORTRAITS, PLAN_LABEL, TREASURE_OPTIONS, heroImg, heroPortraitFor, tribulationImg } from "./display-data";
import { Bar, Dice, FateWheel, GameIcon, Seal, ageTextOf } from "./widgets";
import { CompanionPanel } from "./CompanionPanel";
import { SectWorldPanel } from "./SectWorldPanel";
import type { AppSettings } from "./settings";
import type { GameIconName } from "./game-icons";
import { PendingEventModal } from "./EventModal";
import { ReincarnationPanel, memoryPreview } from "./ReincarnationPanel";
import { TechniquesPage } from "./TechniquesPage";
import { KnowledgeCodexPage } from "./KnowledgeCodexPage";
import { ChronicleTimeline } from "./ChronicleTimeline";
import { CrossLifePanel } from "./CrossLifePanel";
import { ExpeditionPanel } from "./ExpeditionPanel";
import { GrowthPathsPanel } from "./GrowthPathsPanel";
import { DeepPathsPanel } from "./DeepPathsPanel";
import { FinalePanel } from "./FinalePanel";

// ---------- game board ----------

const FIELDS = actionFields<typeof Actions>();

const REL_META: Record<string, { icon: string; label: string }> = {
  partner: { icon: "侣", label: "道侣" },
  master: { icon: "师", label: "师父" },
  disciple: { icon: "徒", label: "徒弟" },
  friend: { icon: "友", label: "道友" },
  enemy: { icon: "仇", label: "仇敌" },
};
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

/* 第 26 批 U-110：突破小游戏「心神考验」——蓄力游标在金痕
   两侧往复，点「定」锁住一段：落在金痕（正中 ±6）记 2 分、
   银痕（±18）记 1 分、三段皆空记 0 分。三段总分 6 = 完美、
   ≤1 = 失手、其余 = 良好。成绩只决定奖惩（完美+判定通过奖
   寿元、失手走火散修为），突破判定本身仍走服务端 d100、阈
   值一字不动；可跳过（不带成绩，与从前逐字一致）。 */
function BreakthroughTrial({ onDone, onSkip, onCancel }: {
  onDone: (grade: "perfect" | "good" | "poor") => void;
  onSkip: () => void;
  onCancel: () => void;
}) {
  const [pos, setPos] = useState(0);
  const [locked, setLocked] = useState<number[]>([]);
  const posRef = useRef(0);
  const doneRef = useRef(false);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const phase = ((t - t0) / 9) % 200;
      const v = phase < 100 ? phase : 200 - phase;
      posRef.current = v;
      setPos(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const lock = () => {
    if (doneRef.current) return;
    const d = Math.abs(posRef.current - 50);
    const score = d <= 6 ? 2 : d <= 18 ? 1 : 0;
    const next = [...locked, score];
    setLocked(next);
    if (next.length >= 3) {
      doneRef.current = true;
      const total = next.reduce((a, b) => a + b, 0);
      onDone(total >= 6 ? "perfect" : total <= 1 ? "poor" : "good");
    }
  };
  return (
    <div className="mt-2 rounded-xl border-2 border-[var(--gold)] bg-[var(--surface)] p-3" role="group" aria-label="突破小游戏：心神考验">
      <p className="font-brush text-base font-black"><Seal ch="心" /> 心神考验 <span className="text-xs font-normal text-[var(--dim)]">大境界突破前置 · 三段蓄力定点</span></p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">游标往复游走，在它扫过正中金痕时点「定」锁住这一段：三段皆中金痕 = 完美（判定通过另奖寿元）；三段皆偏出银痕 = 失手（走火：本境修为前功尽弃）。判定本身仍是那颗 d100——考验只定奖惩，不动阈值。已定 {locked.length}/3 段{locked.length > 0 ? `（${locked.map((s) => (s === 2 ? "金痕" : s === 1 ? "银痕" : "偏了")).join(" · ")}）` : ""}。</p>
      <div className="relative mt-3 h-8 rounded-lg bg-[var(--surface2)]" aria-hidden>
        <div className="absolute top-0 h-full rounded bg-[var(--gold)] opacity-35" style={{ left: "32%", width: "36%" }} />
        <div className="absolute top-0 h-full bg-[var(--gold)]" style={{ left: "44%", width: "12%" }} />
        <div className="absolute top-0 h-full w-[3px] bg-[var(--red)]" style={{ left: `calc(${pos}% - 1px)` }} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={lock} className="rounded-lg bg-[var(--red)] px-4 py-2 text-sm font-bold text-[var(--on-bright)] transition active:scale-95" aria-label={`定住第 ${locked.length + 1} 段蓄力`}>定（第 {locked.length + 1} 段）</button>
        <button type="button" onClick={onSkip} className="rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-xs font-bold" aria-label="跳过心神考验，直接突破">跳过考验 · 直接突破</button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-bold text-[var(--dim)]" aria-label="取消突破">先不突破</button>
      </div>
    </div>
  );
}

export function GameBoard({ state, busy, pendingKey, choosePending, chooseFailed, chooseErrorText, appSettings, onOpenSettings, onAct, onTribulation, onChooseImmortalFate, onChooseRealmTrait, onToggleSealCultivation, onToggleManorStones, onToggleManorCult, onRunSimulation, onUnlockBlueprint, onAllocatePermAttr, onAllocateStarNode, onRespecStarChart, onRefineTribulation, onReviveRemnant, onSelectCraftInherit, onChooseDaoScroll, onSelectCorpseRebirth, onRetrocognize, onRandomExplore, onSweep, onStartGrid, onFlipGridCell, onCloseGrid, onChoose, onChooseRouteNode, onAbandonRoute, onTravel, onBury, onBuryItem, onRetrieveSelfBuried, onRetrieveDeathCache, onClaimNodeCache, onClaimCodexArtifact, onSealDaoyun, onRetrieveDaoyun, onJade, onPrepare, prepareFailed, onAllocatePoints, onResetDraw, onBuyBoon, onKeepsake, onSelectFreeTechnique, onSelectEntryTechnique, onSelectInheritFocus, onBuryDeathCache, onSelectBody, onSelectBoon, onSelectScoreTalent, onTalentLotteryDraw, onFixTalent, onSolidifyDestiny, onDaoFruitRoot, onDaoFruitTechnique, onToggleKeepTalent, onBuyMeritFate, onAwakenTreasure, onSelectPack, onChallengeTower, onToggleDropPick, onBookOfLife, onBuyReincarnationBook, onDevourArtifact, onDisperse, onBuyJadeSlip, onVerifyShards, onToggleFullMemory, onChooseCorpses, onSelectPerk, onSelectRoute, onToggleJadePassive, onVoluntaryRebirth, onReincarnate, onDraw, drawing, onChoice, onTalents, onSect, onSectEstate, onSectWorld, onSectExpansion, onCrossLife, onExpedition, onDeepDungeon, onDeepFrontier, onDeepGrowth, onDeepMainline, onFinale, onSectActivity, onSectWar, onBirthSect, onDiscipleDispatch, onSectSpecial, onSectLegacy, onSectGroup, onSectGrowth, onSocialLife, onSocialRoutes, onSocialBonds, onSocialLegacy, onSocialDynamics, onSocialCircle, onEconomyAssets, onCaveRealm, onTradeBank, onMarketHall, onSubCurrency, onCombatBuild, onCombatAdvance, onCombatFate, onCombatFinale, onExploreFrontier, onCraftGuild, onCraftPaths, onCraftDepth, onStoryArc, onStoryArc2, onStoryArc3, onSectTurncoat, onSettleRoutes, onBloodline, onHeirRelay, onInheritChoice, onDeviationKit, onRestoreSnapshot, onDiscipleCraft, onDeathTalk, onSetPlan, onRunPlan, onClearPlan, onFight, onSpar, onStance, onDungeon, onDuel, onChallengeBoss, onEconomy, onSocial, onCommission, onQuest, onRoundGoal, onRegretTodo, onCraftSignin, onTimedEvent, onBeastPrep, onForgeArtifact, onBuyOre, onLivelihood, onHerbGarden, onCraftPost, onMortalWork, onOfficialDuty, onTaskHall, onGatherCraft }: {
  state: State;
  busy: boolean;
  pendingKey: string | null;
  // 待决事件弹窗的提交状态（App 的 chooseM）：pending 供弹窗侦测
  // 结算落定、failed/errorText 供弹窗内错误呈现与手动重试。
  choosePending: boolean;
  chooseFailed: boolean;
  chooseErrorText: string | null;
  // 第 61 批 U-622：AI 陪跑面板的设置与去设置页入口（App 持有）。
  appSettings: AppSettings;
  onOpenSettings: () => void;
  onAct: (kind: ActKind, trial?: "perfect" | "good" | "poor") => void;
  onTribulation: (step: TribulationStep) => void;
  // U-419 仙命三选一：选定一条候选（fateId）。面板按钮只看自身
  // 提交状态（pendingKey 的 fate: 前缀），不吃全局 busy——沿
  // 2026-11-21 弹窗卡死修复的解耦口径，免得无关请求悬挂时把
  // 必选流程堵死。
  onChooseImmortalFate: (fateId: string) => void;
  // 第 24 批 U-115 境界特性三选一：选定一条候选（traitId）。
  // 与仙命同口径解耦：按钮只看 pendingKey 的 trait: 前缀。
  onChooseRealmTrait: (traitId: string) => void;
  // 第 24 批 U-119 封存修为抉择（结算面板内开关，透传给轮回面板）。
  onToggleSealCultivation: () => void;
  // 第 25 批：庄园双抉择 / 轮回推演（结算面板）与蓝图解锁（地图页）。
  onToggleManorStones: () => void;
  onToggleManorCult: () => void;
  onRunSimulation: () => void;
  onUnlockBlueprint: (blueprintId: string) => void;
  // 第 26 批：永久属性池加点 / 星蕴点亮与重洗（角色页）、副
  // 职传承与道经残卷抉择（结算面板，透传给 Reincarnation-
  // Panel）。
  onAllocatePermAttr: (attr: "might" | "speed" | "guard" | "spirit") => void;
  onAllocateStarNode: (nodeId: string) => void;
  onRespecStarChart: () => void;
  onRefineTribulation: () => void;
  onReviveRemnant: () => void;
  onSelectCraftInherit: (kind: "" | "alchemy" | "forge" | "farm" | "fish") => void;
  onChooseDaoScroll: (target: "" | "might" | "sense" | "fortune" | "body" | "herb") => void;
  // U-433 寿元回溯发动：对一位已结识 NPC（npcId）消耗 1 次机
  // 会 + 寿元 5 年换其一生的一条真信息；按钮只看自身提交状
  // 态（pendingKey 的 retro: 前缀），不吃全局 busy。
  onRetrocognize: (npcId: string) => void;
  onRandomExplore: (mode: RandomExploreMode) => void;
  onSweep: () => void;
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
  // U-043 取回死前埋宝：后世到埋宝地迎战守宝傀儡取回整批资源。
  onRetrieveDeathCache: () => void;
  // 第 14 批：U-010 土地庙取回历世寄存遗留 / U-011 图鉴集满领法宝。
  onClaimNodeCache: () => void;
  onClaimCodexArtifact: () => void;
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
  onKeepsake: (kind: "artifact" | "technique" | "treasure" | "destiny", id: string, locationId?: string) => void;
  onSelectFreeTechnique: (id: string) => void;
  // U-051 入门前世功法 / U-065 三选一继承抉择 / U-043 死前埋宝
  // （结算面板内的三个新动作）。
  onSelectEntryTechnique: (id: string) => void;
  onSelectInheritFocus: (focus: "talent" | "cultivation" | "artifact" | "") => void;
  onBuryDeathCache: (a: { locationId: string; stones: number; pillHeal: number; pillCult: number; pillBrk: number; oreId: string; oreCount: number }) => void;
  onSelectBody: (idx: number) => void;
  onSelectBoon: (talentId: string) => void;
  onSelectScoreTalent: (talentId: string) => void;
  onTalentLotteryDraw: () => void;
  onFixTalent: (talentId: string) => void;
  onSolidifyDestiny: () => void;
  onDaoFruitRoot: () => void;
  onDaoFruitTechnique: (techniqueId: string) => void;
  onToggleKeepTalent: (talentId: string) => void;
  onSelectCorpseRebirth: () => void;
  onBuyMeritFate: (fateId: string) => void;
  onAwakenTreasure: (artifactId: string) => void;
  onChallengeTower: () => void;
  onToggleDropPick: (key: string) => void;
  onBookOfLife: (choice: "memory" | "item" | "cancel", itemKind?: "heal" | "cult" | "brk") => void;
  onBuyReincarnationBook: () => void;
  onDevourArtifact: (oreId: string) => void;
  onDisperse: (kind: DisperseKind) => void;
  onBuyJadeSlip: () => void;
  onVerifyShards: () => void;
  onToggleFullMemory: () => void;
  onChooseCorpses: (part: "good" | "evil" | "self", choice: "carry" | "leave" | "cut") => void;
  onSelectPerk: (perkId: string) => void;
  onSelectRoute: (routeId: string) => void;
  onToggleJadePassive: (passiveId: string) => void;
  onSelectPack: (packId: string) => void;
  onVoluntaryRebirth: () => void;
  onReincarnate: (name: string) => void;
  onDraw: () => void;
  drawing: boolean;
  onChoice: (field: DrawField, random: boolean, value?: string) => void;
  onTalents: (ids: string[]) => void;
  onSect: (kind: SectKind) => void;
  onSectEstate: (args: SectEstateArgs) => void;
  onSectWorld: (args: SectWorldArgs) => void;
  onSectExpansion: (args: SectExpansionArgs) => void;
  onCrossLife: (args: CrossLifeArgs) => void;
  onExpedition: (args: ExpeditionArgs) => void;
  onDeepDungeon: (args: DeepDungeonArgs) => void;
  onDeepFrontier: (args: DeepFrontierArgs) => void;
  onDeepGrowth: (args: DeepGrowthArgs) => void;
  onDeepMainline: (args: DeepMainlineArgs) => void;
  onFinale: (args: FinaleArgs) => void;
  onSectActivity: (args: SectActivityArgs) => void;
  onSectWar: (args: SectWarArgs) => void;
  onBirthSect: (sectId: string) => void;
  onDiscipleDispatch: (args: DiscipleDispatchArgs) => void;
  onSectSpecial: () => void;
  onSectLegacy: (args: SectLegacyArgs) => void;
  onSectGroup: (args: SectGroupArgs) => void;
  onSectGrowth: (args: SectGrowthArgs) => void;
  onSocialLife: (args: SocialLifeArgs) => void;
  onSocialRoutes: (args: SocialRoutesArgs) => void;
  onSocialBonds: (args: SocialBondsArgs) => void;
  onSocialLegacy: (args: SocialLegacyArgs) => void;
  onSocialDynamics: (args: SocialDynamicsArgs) => void;
  onSocialCircle: (args: SocialCircleArgs) => void;
  onEconomyAssets: (args: EconomyAssetsArgs) => void;
  onCaveRealm: (args: CaveRealmArgs) => void;
  onTradeBank: (args: TradeBankArgs) => void;
  onMarketHall: (args: MarketHallArgs) => void;
  onSubCurrency: (args: SubCurrencyArgs) => void;
  onCombatBuild: (args: CombatBuildArgs) => void;
  onCombatAdvance: (args: CombatAdvanceArgs) => void;
  onCombatFate: (args: CombatFateArgs) => void;
  onCombatFinale: (args: CombatFinaleArgs) => void;
  onExploreFrontier: (args: ExploreFrontierArgs) => void;
  onCraftGuild: (args: CraftGuildArgs) => void;
  onCraftPaths: (args: CraftPathsArgs) => void;
  onCraftDepth: (args: CraftDepthArgs) => void;
  onStoryArc: (args: StoryArcArgs) => void;
  onStoryArc2: (args: StoryArc2Args) => void;
  onStoryArc3: (args: StoryArc3Args) => void;
  onSectTurncoat: (args: SectTurncoatArgs) => void;
  onSettleRoutes: (args: SettleRoutesArgs) => void;
  onBloodline: (args: BloodlineArgs) => void;
  onHeirRelay: (args: HeirRelayArgs) => void;
  onInheritChoice: (args: InheritChoiceArgs) => void;
  onDeviationKit: (args: DeviationKitArgs) => void;
  onRestoreSnapshot: () => void;
  onDiscipleCraft: (args: DiscipleCraftArgs) => void;
  onDeathTalk: (target: string) => void;
  onSetPlan: (steps: { kind: ActKind; count: number }[]) => void;
  onRunPlan: () => void;
  onClearPlan: () => void;
  onFight: (enemyId: string, prep?: { satchel?: ("heal" | "cult")[]; needle?: boolean }) => void;
  onSpar: (enemyId: string) => void;
  onStance: (on: boolean) => void;
  onDungeon: (kind: DungeonKind) => void;
  onDuel: (kind: DuelKind, args?: { enemyId?: string; choice?: "fame" | "feud" }) => void;
  onChallengeBoss: () => void;
  onEconomy: (kind: EconomyKind) => void;
  onSocial: (kind: SocialKind, relationId?: string) => void;
  onCommission: (kind: CommissionKind, commissionId: string) => void;
  onQuest: (kind: QuestKind, questId: string, optionId?: string) => void;
  onRoundGoal: (kind: RoundGoalKind, goalId?: string) => void;
  onRegretTodo: (index: number) => void;
  onCraftSignin: (kind: "stones" | "ore") => void;
  onTimedEvent: (kind: TimedEventKind, timedId: string) => void;
  onBeastPrep: (kind: BeastPrepKind) => void;
  onForgeArtifact: (tier: number) => void;
  onBuyOre: (tier: number) => void;
  onLivelihood: (a: LivelihoodArgs) => void;
  onHerbGarden: (a: HerbGardenArgs) => void;
  onCraftPost: (postId: string) => void;
  onMortalWork: () => void;
  onOfficialDuty: (kind: OfficialKind, postId?: string) => void;
  onTaskHall: (kind: TaskHallKind, taskId: string) => void;
  onGatherCraft: (kind: GatherCraftKind, recipeId?: string) => void;
}) {
  const c = state.character;
  const [tab, setTab] = useState<BoardTab>("role");
  // 第 61 批 U-622：AI 陪跑面板开关（面板本体见 CompanionPanel）。
  const [showCompanion, setShowCompanion] = useState(false);
  // 第 51 批：自研丹方的自拟丹名与批量份数（在途输入，只存本地）。
  const [recipeName, setRecipeName] = useState("");
  // 第 53 批：自由配药已选的三味材料（在途选择，只存本地）。
  const [mixMats, setMixMats] = useState<string[]>([]);
  const [batchCount, setBatchCount] = useState<Record<string, string>>({});
  // 第 47 批：六属性配点的点数输入（在途输入，只存本地）。
  const [sixDraft, setSixDraft] = useState<Record<string, string>>({});
  // 第 43 批：交易面板的定价/金额输入（未保存的在途输入，只存本地）。
  const [tradePrice, setTradePrice] = useState<Record<string, string>>({});
  const [tradeAmount, setTradeAmount] = useState<Record<string, string>>({});
  // 第 44 批：坊市经营面板的金额/预算输入（在途输入，只存本地）。
  const [hallAmount, setHallAmount] = useState<Record<string, string>>({});
  const [budgetPct, setBudgetPct] = useState<Record<string, string>>({});
  // U-014 主动轮回的两步行内确认（无 alert/confirm 的口径）。
  const [voluntaryConfirm, setVoluntaryConfirm] = useState(false);
  // 第 20 批 U-069 散功重修的两步行内确认（scatter/grass 两形态
  // 共用一个待确认槽，与主动轮回同口径、无系统弹框）。
  const [disperseConfirm, setDisperseConfirm] = useState<"scatter" | "grass" | null>(null);
  // 美术接入五期：音乐场景对位——死亡待结算（轮回结算面板常驻）用
  // 结算曲；渡劫仪式进行中（本游戏唯一的持续战斗流程，回合制斗法为
  // 单次动作内结算、无独立战斗界面）用斗法曲；修炼宗门页签用修炼曲；其余页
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
  // 第 28 批 U-140：自建门派名号输入（本地未提交输入，提交走 onSectEstate found）。
  const [sectNameDraft, setSectNameDraft] = useState("");
  // 编年史默认折叠（轮回历史页轻动）。
  const [showChronicle, setShowChronicle] = useState(false);
  // U-431：见闻录（跨世见证集）默认折叠，与编年史同口径。
  const [showLegends, setShowLegends] = useState(false);
  // U-398：游历日记（轻量条目）默认折叠，与见闻录同口径。
  const [showDiary, setShowDiary] = useState(false);
  // 本轮目标小条：无当前目标时候选列表的展开态。
  const [showGoalPick, setShowGoalPick] = useState(false);
  // U-086：轮回历史下的二级页面——"main" 为历史页本体（前世之谜/
  // 轮回树/编年史），"codex" 为知识图鉴（跨世学过的功法与精通记录）。
  const [historySub, setHistorySub] = useState<"main" | "codex">("main");
  // U-353/U-367 战前准备（纯输入状态，不进存档）：药囊预留的回
  // 春/聚气丹枚数与是否施针——点挑战时随斗法动作一并提交，服务
  // 端按持有数钳制；战罢保留选择，方便连战同配。
  const [prepHeal, setPrepHeal] = useState(0);
  const [prepCult, setPrepCult] = useState(0);
  const [prepNeedle, setPrepNeedle] = useState(false);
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
  // 第 26 批 U-110：突破小游戏（心神考验）开关——只在大境界
  // 突破时先开考验，成绩随 act 一并提交；小境界直接突破。
  const [trialOpen, setTrialOpen] = useState(false);
  const showSection = (cat: ExploreCategory | null) => exploreCat === "all" || (cat !== null && exploreCat === cat);
  if (!c) return null;
  const realmName = state.realmNames[c.realmIdx] ?? "炼气";
  const realmText = `${realmName}·${state.stageNames[c.stageIdx] ?? "初期"}`;
  const q5 = state.settings.q5.value;
  const showMap = q5 === "all";
  const showTree = q5 === "all" || q5 === "panel_tree";
  const canBreak = c.cultivation >= state.threshold && !c.pendingEvent && !state.tribulation.active && !state.fateSelection.active && !state.traitSelection.active && !c.dead;
  // U-419：仙命选择自身的提交状态（与全局 busy 解耦，见 props 注）。
  const fateChoosing = !!pendingKey?.startsWith("fate:");
  // 第 24 批 U-115：境界特性选择自身的提交状态（同仙命口径）。
  const traitChoosing = !!pendingKey?.startsWith("trait:");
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
          {/* 第 61 批 U-622：AI 陪跑入口（未开启时面板内说明并引导去设置页） */}
          <button type="button" onClick={() => setShowCompanion(true)} aria-label="打开 AI 陪跑面板"
            className="shrink-0 whitespace-nowrap rounded-full bg-[var(--gold-soft)] px-3.5 py-2 font-song text-sm font-black text-[var(--gold)]">
            <span className="inline-flex items-center gap-1.5"><GameIcon name="conversation" size={15} />AI 陪跑</span>
          </button>
        </div>
      </div>
      {showCompanion && (
        <CompanionPanel state={state} settings={appSettings} onOpenSettings={onOpenSettings} onClose={() => setShowCompanion(false)} />
      )}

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

      {/* ===== 第 65 批：江湖外篇（U-331/U-342/U-361/U-363/U-371/U-385/U-397/U-404） ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && !c.pendingEvent && (
        <ExpeditionPanel
          data={state.expedition}
          deep={state.deepPaths}
          stones={c.stones}
          contrib={c.sectContrib}
          busy={busy}
          locked={!!c.pendingEvent}
          onExpedition={onExpedition}
          onDeepDungeon={onDeepDungeon}
          onDeepFrontier={onDeepFrontier}
        />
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

      {/* ===== U-043 取回死前埋宝入口：后世站到死前埋宝的地点时
          出现——前世临终亲手藏下的一批资源由守宝傀儡守着（与
          U-423 同一守宝口径），迎战胜则整批必定取回、败则宝仍
          在原地可再战。 ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && state.deathCache && !state.deathCache.sameLife && state.deathCache.here && (
        <section aria-label="取回死前埋宝" className="rounded-[var(--radius)] border border-[var(--gold)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="藏" /> 取回死前埋宝 <span className="text-xs font-normal text-[var(--dim)]">第{state.deathCache.buriedLife}世临终所藏 · 就在此地</span></h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            第{state.deathCache.buriedLife}世的你临终在此藏下{state.deathCache.itemsText}，{state.deathCache.guardianName}守在原地
            <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">斗法难度 {state.deathCache.guardianDc}</span>
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">迎战取回：按一次斗法计（耗 {costOf("fight")} 月 · 行动点 {apCost("fight")}），胜则整批资源必定取回、原样返还行囊；败了宝仍在原地，养好伤还能再战。傀儡强度按此地档位与你当前境界标定。</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("fight")} onClick={onRetrieveDeathCache}
              aria-label={apShort("fight") ? `迎战${state.deathCache.guardianName}取回死前埋宝不可用：行动点不足，需 ${apCost("fight")} 点，余 ${ap.remaining} 点` : `迎战${state.deathCache.guardianName}，难度 ${state.deathCache.guardianDc}，胜则取回第${state.deathCache.buriedLife}世临终藏下的整批资源，耗 ${costOf("fight")} 个月、行动点 ${apCost("fight")}`}
              className="rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "deathcache:retrieve" ? "交手…" : `迎战${state.deathCache.guardianName} · 取回整批资源`}
            </button>
            {apShort("fight") && <span className="text-[11px] font-bold text-[var(--red)]">行动点不足（需 {apCost("fight")} · 余 {ap.remaining}）</span>}
            {(!!c.pendingEvent || !!c.route) && <span className="text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再来取宝。" : "正在分叉路线上，先走完这一程或收程再来取宝。"}</span>}
          </div>
        </section>
      )}

      {/* ===== U-010 固定节点领取：身在凡村且土地庙有历世寄存时
          出现——轮回落定时陨落者行囊余物（矿石/丹药/鱼饵）自
          动存进村口土地庙，与自选埋宝并存；整批取回、无守卫
          无判定（固定节点的规矩：已领奖励保留、不再散失）。 ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && state.lineage.nodeCache.has && state.lineage.nodeCache.atNode && (
        <section aria-label="土地庙取回遗留" className="rounded-[var(--radius)] border border-[var(--gold)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="庙" /> {state.lineage.nodeCache.nodeName} <span className="text-xs font-normal text-[var(--dim)]">第{state.lineage.nodeCache.fromLife}世存下的遗留 · 固定节点</span></h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            土地公替你收着历世存下的{state.lineage.nodeCache.itemsText}——轮回散不掉它们，什么时候来取都行。
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">固定节点领取：无守卫、无判定、不耗行动点，整批入行囊；取回后庙里清空。与自选地点的埋宝并存——那是另一笔账。</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={onClaimNodeCache}
              aria-label={`在${state.lineage.nodeCache.nodeName}取回历世寄存的遗留：${state.lineage.nodeCache.itemsText}`}
              className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "nodecache:claim" ? "取回中…" : "取回全部遗留"}
            </button>
            {(!!c.pendingEvent || !!c.route) && <span className="text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再来取。" : "正在分叉路线上，先走完这一程或收程再来取。"}</span>}
          </div>
        </section>
      )}

      {/* ===== U-011 图鉴集满领法宝：任一图鉴集满且本世未领、
          身在坊市时出现——到万宝阁领取最强法宝「无始帝钟」，
          每世限领一次；法宝槽已占用时按钮禁用并明示。 ===== */}
      {tab === "map" && mapSub === "main" && !c.dead && state.lineage.codexReward.anyComplete && !state.lineage.codexReward.claimedThisLife && state.lineage.codexReward.atClaimLocation && (
        <section aria-label="图鉴集满领取法宝" className="rounded-[var(--radius)] border border-[var(--gold)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="宝" /> 图鉴集满 · 万宝阁赠宝 <span className="text-xs font-normal text-[var(--dim)]">每世限领一次 · 轮回后重新领取</span></h2>
          <p className="mt-1.5 text-sm leading-relaxed">
            你有一本图鉴已经集满——万宝阁掌柜如约请出镇阁之宝「{state.lineage.codexReward.artifactName}」，只等你当面交割。
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">图鉴跨世保留，集满状态不因轮回清零；法宝领了就是本世的本命法宝，死后照常要靠传承点赎回，下一世集满可再来领。此宝门槛极高，境界未至时先封存、达境自动解封。</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || !!c.pendingEvent || !!c.route || !state.lineage.codexReward.slotFree} onClick={onClaimCodexArtifact}
              aria-label={state.lineage.codexReward.slotFree ? `在万宝阁领取图鉴集满奖励法宝${state.lineage.codexReward.artifactName}` : `领取${state.lineage.codexReward.artifactName}不可用：本命法宝槽已被占用`}
              className="rounded-full bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "codex:claim" ? "交割中…" : `领取「${state.lineage.codexReward.artifactName}」`}
            </button>
            {!state.lineage.codexReward.slotFree && <span className="text-[11px] font-bold text-[var(--red)]">本命法宝槽已被占用，本世先用着现在这件</span>}
            {(!!c.pendingEvent || !!c.route) && <span className="text-[11px] text-[var(--dim)]">{c.pendingEvent ? "有待决事件未处理，先了结它再来领。" : "正在分叉路线上，先走完这一程或收程再来领。"}</span>}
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
          {/* U-562：摘要行属性走 CHARACTER_STAT_DEFS 字段注册表渲染 */}
          {c.origin} · {c.rootName}{CHARACTER_STAT_DEFS.map((d) => (
            <Fragment key={d.key}> · <span className="inline-flex items-center gap-1"><GameIcon name={d.icon} size={12} {...(d.iconColor ? { color: d.iconColor } : {})} />{d.format(c, false)}</span></Fragment>
          ))}{c.destinyName ? ` · ${c.destinyName}` : ""}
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
          {/* 第 24 批 U-115 境界特性：与仙命并行的一层（同为大
              突破后三选一、本世有效、池子独立）；未得时不另占行 */}
          {c.realmTrait && (<>
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-1 font-bold text-[var(--on-bright)]">特性 · {c.realmTrait.name}</span>
            <span className="text-[var(--dim)]">{c.realmTrait.effectText}（与仙命并行，下次大境界突破时更替）</span>
          </>)}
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
          {c.destinyPassives.length > 0 && (
            <p className="w-full text-[11px] leading-relaxed text-[var(--dim)]">命格被动（只给被动禀赋、不直接改任何判定难度）：{c.destinyPassives.join("；")}</p>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="plant-roots" size={12} />灵根 · {c.rootName}</span>
          {c.formId !== "human" && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]" title={c.formDesc}>形态 · {c.formName}（{c.formTiltText}）</span>}
          <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">{c.sectRankName ? `青云宗 · ${c.sectRankName}（贡献 ${c.sectContrib}）` : "未入宗门"}</span>
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${c.artifactSealed ? "bg-[var(--gold-soft)] text-[var(--gold)]" : "bg-[var(--surface2)]"}`}><GameIcon name="wizard-staff" size={12} />本命法宝 · {c.artifactName ? (c.artifactSealed ? `${c.artifactName}（境界不足，暂不可用：需${c.artifactMinRealmName}境，当前${state.realmNames[c.realmIdx] ?? ""}境，达门槛自动解封）` : `${c.artifactName}（需${c.artifactMinRealmName}境 ✓）`) : (state.settings.q9.value === "from_start" ? "暂无" : "暂无（Q9：死后从所得中挑）")}</span>
          {c.techniqueName && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">功法 · {c.techniqueName}{c.techniqueProgress?.mastered ? " · 精通" : ""}</span>}
          {/* U-562：四维贴片走 CHARACTER_STAT_DEFS 注册表渲染 */}
          {CHARACTER_STAT_DEFS.filter((d) => d.group === "attr").map((d) => (
            <span key={d.key} className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name={d.icon} size={12} {...(d.iconColor ? { color: d.iconColor } : {})} />{d.format(c, true)}</span>
          ))}
          {/* 第 61 批 U-615：战斗属性派生面板（攻击/防御/速度/灵力 + 逐源列账，服务端按配置折算下发） */}
          {state.combatAttrs && (
            <div className="w-full rounded-lg border border-[var(--border)] px-3 py-2">
              <p className="font-bold">战斗属性 <span className="font-normal text-[var(--dim)]">由四维、境界、功法、永久属性池与修为沉淀按配置折算（派生面板；斗法判定仍走既有检定链）</span></p>
              <p className="mt-1.5 flex flex-wrap gap-1.5">
                <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold text-[var(--gold)]">攻击 {state.combatAttrs.atk}</span>
                <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold text-[var(--gold)]">防御 {state.combatAttrs.def}</span>
                <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold text-[var(--gold)]">速度 {state.combatAttrs.spd}</span>
                <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold text-[var(--gold)]">灵力 {state.combatAttrs.ling}</span>
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
                {state.combatAttrs.sources.map((s) => `${s.label}：攻 +${s.atk} · 防 +${s.def} · 速 +${s.spd} · 灵 +${s.ling}`).join("；")}
              </p>
            </div>
          )}
          {c.talentNames.map((t) => <span key={t} className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]"><GameIcon name="idea" size={12} />天赋 · {t}</span>)}
          {/* 第 26 批 U-127：道经残卷持有数与本世定向标示。 */}
          {c.daoScrolls > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">道经残卷 · {c.daoScrolls} 卷（轮回结算时可指定带走一卷）</span>}
          {c.daoBlessing && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">残卷定向 · {c.daoBlessing.label}（本世）</span>}
          {/* 第 26 批 U-125/U-111：永久属性池与星蕴的生效合计标示（加点区在下方专段）。 */}
          {(c.permPool.combatBonus > 0 || c.permPool.exploreBonus > 0 || c.permPool.hpBonus > 0 || c.permPool.cultPct > 0) && (
            <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">永久属性池{c.permPool.combatBonus > 0 ? ` · 斗法 +${c.permPool.combatBonus}` : ""}{c.permPool.exploreBonus > 0 ? ` · 探索 +${c.permPool.exploreBonus}` : ""}{c.permPool.hpBonus > 0 ? ` · 气血上限 +${c.permPool.hpBonus}` : ""}{c.permPool.cultPct > 0 ? ` · 修炼 +${c.permPool.cultPct}%` : ""}</span>
          )}
          {c.starChart.allocated > 0 && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">星蕴 · 已点 {c.starChart.allocated} 级（轮回留 {c.starChart.keepPct}%）</span>}
          {/* 第 27 批 U-129/U-128/U-100：入魔倾向/魔化、转世形态、息壤持有标示。 */}
          {c.demonized && <span className="rounded-full bg-[var(--red)] px-2.5 py-1 text-[var(--on-bright)]">已堕入魔道 · 斗法见长（本世）</span>}
          {!c.demonized && c.demonTendency > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">入魔倾向 · {c.demonTendency}/{c.demonThreshold}</span>}
          {c.soulForm === "demon" && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">转世形态 · 魔化</span>}
          {c.soulForm === "remnant" && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">转世形态 · 残魂（修炼打折）</span>}
          {c.remnantRevival.soil > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">息壤 · {c.remnantRevival.soil} 份（陨落可复活本世）</span>}
          {state.lineage.trait && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]" title={state.lineage.trait.desc}>
              转世特质 · {state.lineage.trait.name}（{state.lineage.trait.penaltyText}；本世奖励 +{state.lineage.trait.rewardPct}%）
            </span>
          )}
          {c.goldenFinger && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]" title={c.goldenFinger.desc}>
              本世金手指 · {c.goldenFinger.name}（{c.goldenFinger.bonusText}{c.goldenFinger.rewardPct > 0 ? `；本世奖励 +${c.goldenFinger.rewardPct}%` : ""}）
            </span>
          )}
          {state.lineage.heirlooms.filter((h) => h.owned).map((h) => (
            <span key={h.id} className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]" title={h.desc}>传家宝 · {h.name}（{h.bonusText}）</span>
          ))}
          {c.caveLevel > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">洞府聚灵阵 {c.caveLevel} 级（修炼 +{c.caveLevel * 3}）</span>}
          {c.breakBonus > 0 && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">破境助力 +{c.breakBonus}（下次突破消耗）</span>}
          {/* U-562：传承点/承世玉贴片同样走注册表（轮回点非角色字段，仍直写） */}
          {CHARACTER_STAT_DEFS.filter((d) => d.key === "legacyPoints").map((d) => (
            <span key={d.key} className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name={d.icon} size={12} {...(d.iconColor ? { color: d.iconColor } : {})} />{d.format(c, true)}</span>
          ))}
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name="cycle" size={12} />轮回点 {state.reincarnationPoints}（开局分配用）</span>
          {CHARACTER_STAT_DEFS.filter((d) => d.key === "jadeLayers").map((d) => (
            <span key={d.key} className="inline-flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1"><GameIcon name={d.icon} size={12} {...(d.iconColor ? { color: d.iconColor } : {})} />{d.format(c, true)}</span>
          ))}
          {c.fallenRebirth.active && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">跌落重修 · 追回{c.fallenRebirth.fromRealmName}境前修为 +{c.fallenRebirth.bonusPct}%</span>}
          {/* 第 32 批 U-183：部落覆灭复仇 chip（未了结时明示目标，已了结留痕）。 */}
          {state.sectEstate.legacy.tribeRevenge && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">{state.sectEstate.legacy.tribeRevenge.done ? "部落血仇已了结" : `部落血仇 · 待亲手击败「${state.sectEstate.legacy.tribeRevenge.enemyName}」`}</span>}
          {/* 第 25 批 U-108/U-118：家族庄园等级 chip（惠及后代的开局灵石与修炼加成）。 */}
          {state.manor.level > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">家族庄园 {state.manor.level} 级（后代开局灵石 +{state.manor.startStones} · 在世修炼 +{state.manor.cultivatePct}%）</span>}
          {/* 第 25 批 U-121：根基感悟 chip（未追回 = 重修加速；已追回 = 破而后立突破修正）。 */}
          {c.rootInsight.active && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">根基感悟 · 追回{c.rootInsight.peakRealmName}境前重修 +{c.rootInsight.recultivateBonusPct}%</span>}
          {c.rootInsight.surpassed && <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[var(--gold)]">破而后立 · 本世突破修正 +{c.rootInsight.surpassedBreakthroughBonus}</span>}
          {/* 第 25 批 U-116：破境丹品质分账 chip（有丹才显示）。 */}
          {(c.brkTiers.low + c.brkTiers.mid + c.brkTiers.high) > 0 && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">破境丹品质 · 下品 {c.brkTiers.low} / 中品 {c.brkTiers.mid} / 上品 {c.brkTiers.high}</span>}
          {c.sealedCultivation.has && <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">封存修为 {c.sealedCultivation.amount} 点（第 {c.sealedCultivation.fromLifeNo} 世封下 · 修至{c.sealedCultivation.retrieveRealmName}接力寻回）</span>}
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

        {/* U-124 数值化进度总览：功法修习进度与四门副职熟练度一律
            以进度条呈现（与上方气血/灵力/修为同一种读法）；功法
            无限层时总点数无上限，改以「层内进度条 + 总点数」读。 */}
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-bold text-[var(--dim)]">数值总览 · 功法与副职进度</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {c.techniqueProgress ? (
              c.techniqueProgress.totalPoints !== null ? (
                <Bar label={`功法 · ${c.techniqueName}（第 ${c.techniqueProgress.layer}/${c.techniqueProgress.totalLayers ?? "?"} 层${c.techniqueProgress.mastered ? " · 精通" : ""}）`} value={c.techniqueProgress.points} max={c.techniqueProgress.totalPoints} color="var(--gold)" icon="法" />
              ) : (
                <Bar label={`功法 · ${c.techniqueName}（第 ${c.techniqueProgress.layer} 层 · 本层进度，总点数 ${c.techniqueProgress.points}）`} value={c.techniqueProgress.layerPoints} max={c.techniqueProgress.pointsPerLayer} color="var(--gold)" icon="法" />
              )
            ) : (
              <p className="text-xs leading-relaxed text-[var(--dim)]">功法 · 尚未习得功法——探索际遇办妥后有机会拾得功法残页（新手期头几世内必出可用功法）。</p>
            )}
            {c.craftSkills.map((s) => (
              s.nextLevelAt !== null ? (
                <Bar key={s.kind} label={`${s.label} · ${s.levelName}（已用 ${s.uses} 次）`} value={s.uses} max={s.nextLevelAt} color="var(--accent)" icon={s.label.slice(0, 1)} />
              ) : (
                <p key={s.kind} className="text-xs leading-relaxed text-[var(--dim)]">{s.label} · {s.levelName}（已用 {s.uses} 次，已是最高一档）</p>
              )
            ))}
          </div>
        </div>

        {/* 灵石经济结构（第 6 批）：四类支出占比（U-310，只记账
            不改价格）+ 有限寿元配额提示（U-311，剩余月数按既有
            耗时配置折算还能做几轮生产/突破/修炼）。 */}
        <div className="mt-4">
          <p className="mb-1.5 text-xs font-bold text-[var(--dim)]">灵石账 · 四类支出（本世累计 {state.spiritEconomy.spending.total} 灵石）</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {([["功法", state.spiritEconomy.spending.technique], ["法宝", state.spiritEconomy.spending.artifact], ["丹药", state.spiritEconomy.spending.pill], ["洞府", state.spiritEconomy.spending.cave]] as const).map(([label, v]) => (
              <Bar key={label} label={label === "功法" ? `功法 · ${v} 灵石（功法走传承点赎回/残页参悟，无灵石花钱点）` : `${label} · ${v} 灵石${state.spiritEconomy.spending.total > 0 ? `（占 ${Math.round(v / state.spiritEconomy.spending.total * 100)}%）` : ""}`} value={v} max={Math.max(1, state.spiritEconomy.spending.total)} color="var(--gold)" icon={label.slice(0, 1)} />
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">寿元配额：余下约 {state.spiritEconomy.quota.monthsLeft} 个月——按现行耗时折算，还够生产（炼丹/炼器/灵田/垂钓）约 {state.spiritEconomy.quota.craftRounds} 轮、突破约 {state.spiritEconomy.quota.breakthroughRounds} 次、闭关修炼约 {state.spiritEconomy.quota.cultivateRounds} 轮。修炼、生产与突破之间怎么配，先看这笔账再动手。</p>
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
            {/* U-014 主动轮回（Q30）：只在三种当口开放——跌境过、
                卡在瓶颈、寿元将尽；两步行内确认，不弹系统框。 */}
            {state.voluntaryRebirth.eligible && !voluntaryConfirm && (
              <button type="button" disabled={busy} onClick={() => setVoluntaryConfirm(true)}
                aria-label="主动轮回：散功归尘、提前结束这一世，走正常轮回结算"
                className="rounded-full border border-[var(--seal)] px-3.5 py-2 text-xs font-bold text-[var(--seal)] disabled:opacity-40">
                主动轮回（{state.voluntaryRebirth.reasons.join("、")}）
              </button>
            )}
            {state.voluntaryRebirth.eligible && voluntaryConfirm && (
              <span className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs">
                <b>真的散功归尘？</b>这一世就此结束，照常走轮回结算（记忆保留率按横死口径）。
                <button type="button" disabled={busy} onClick={() => { setVoluntaryConfirm(false); onVoluntaryRebirth(); }}
                  aria-label="确认主动轮回，结束这一世"
                  className="rounded-full bg-[var(--seal)] px-3 py-1 font-bold text-white disabled:opacity-40">确认轮回</button>
                <button type="button" disabled={busy} onClick={() => setVoluntaryConfirm(false)}
                  aria-label="取消主动轮回"
                  className="rounded-full border border-[var(--border)] px-3 py-1 font-bold disabled:opacity-40">再想想</button>
              </span>
            )}
          </div>
        )}
      </section>
      )}

      {/* ===== 角色页：记忆指路（U-077）——凭上一世保留下来的记忆
          给这一世的路线与避坑提示；只来自上一世真实记录与残片，
          记忆封印时只给凭残片的避坑话。无上一世时整段不显示。 ===== */}
      {tab === "role" && state.memoryGuide && (
      <section aria-label="记忆指路" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="路" /> 记忆指路 <span className="text-xs font-normal text-[var(--dim)]">凭第{state.memoryGuide.lifeNo}世的记忆，给这一世提个醒</span></h2>
        <div className="mt-2 space-y-1.5">
          {state.memoryGuide.tips.map((t, i) => (
            <p key={i} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm leading-relaxed">
              <b>{t.title}</b>：{t.text}
            </p>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">{state.memoryGuide.kept ? "上一世记忆保留了下来，路线是照着记忆走的——世事无常，记忆只作参考。" : "上一世记忆已被封印，只余残片可凭——残片提到的死因与旧物，这一世多留个心眼。"}</p>
      </section>
      )}

      {/* ===== 角色页：记忆恢复（第 20 批 U-078）——失忆开局的
          恢复进度：累计记忆碎片数即恢复进度（与前世之谜主线
          同账），阶段文案按碎片数分档、与主线五章对齐；本世
          记忆封印时标「失忆中」。第一世尚无前世且一枚碎片都
          没有时整段不显示。 ===== */}
      {tab === "role" && (state.lives.length > 0 || c.memoryRecovery.shards > 0) && (
      <section aria-label="记忆恢复" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="忆" /> 记忆恢复 · {c.memoryRecovery.stageLabel} <span className="text-xs font-normal text-[var(--dim)]">碎片 {c.memoryRecovery.shards}/{c.memoryRecovery.totalShards} 即恢复进度{c.memoryRecovery.sealed ? " · 本世失忆中" : " · 本世记得前世"}</span></h2>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-valuenow={c.memoryRecovery.shards} aria-valuemin={0} aria-valuemax={c.memoryRecovery.totalShards} aria-label="记忆恢复进度">
          <span className="block h-full bg-[var(--accent)]" style={{ width: `${Math.round((c.memoryRecovery.shards / Math.max(1, c.memoryRecovery.totalShards)) * 100)}%` }} />
        </span>
        <p className="mt-2 text-sm leading-relaxed">{c.memoryRecovery.stageText}</p>
        {c.memoryAwakening.hasKeptMemory && !c.memoryAwakening.awakened && (
          <p className="mt-1.5 rounded-xl bg-[var(--gold-soft)] px-3 py-2 text-sm leading-relaxed">前世记忆待觉醒：上一世的记忆保留下来了，却还睡着——年满 {c.memoryAwakening.awakenAge} 岁才会醒，在那之前，前世种种只余梦境般的轮廓（觉醒只改时机，记得多少仍由陨落那一刻的判定说了算）。</p>
        )}
        {/* 第 23 批 U-098：忘情水封印进度——封着时上一世全文
            按封印展示，去触景地（旅行抵达/探索）逐段恢复。 */}
        {c.wangqing.total > 0 && (
          <div className="mt-1.5 rounded-xl bg-[var(--gold-soft)] px-3 py-2">
            <p className="text-sm font-bold">💧 忘情水封印 · 已恢复 {c.wangqing.restored}/{c.wangqing.total} 段</p>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-valuenow={c.wangqing.restored} aria-valuemin={0} aria-valuemax={c.wangqing.total} aria-label="忘情水恢复进度">
              <span className="block h-full bg-[var(--accent)]" style={{ width: `${Math.round((c.wangqing.restored / Math.max(1, c.wangqing.total)) * 100)}%` }} />
            </span>
            <p className="mt-1.5 text-sm leading-relaxed">{c.wangqing.active ? `上一世的记忆没丢，只是被忘情水封着——下一段沉在「${c.wangqing.nextLocationName}」的景致里，去那里旅行或探索，触景生情就会想起。尽数恢复前，上一世的小传与大事记按封印处理。` : "忘情水的封印已尽数解开——上一世的记忆，完整地回来了。"}</p>
          </div>
        )}
        {/* 第 23 批 U-099：陨丹封情——在身时社交全锁、记忆展
            示按封印处理，解除条件与进度常驻可见。 */}
        {c.fatePill.active && (
          <p className="mt-1.5 rounded-xl bg-[var(--gold-soft)] px-3 py-2 text-sm leading-relaxed">💊 陨丹封情：丹田里的陨丹封着你的情感——这一世社交全锁（结识/拜访/双修/赠礼/决斗/和解都不受理），上一世的记忆也按封印展示。解除条件：修为踏入{c.fatePill.unlockRealmName}（境界 {c.fatePill.realmIdx}/{c.fatePill.unlockRealmIdx}{c.fatePill.realmIdx >= c.fatePill.unlockRealmIdx ? " ✓" : ""}）、前世之谜碎片 {c.fatePill.shards}/{c.fatePill.unlockShards}{c.fatePill.shards >= c.fatePill.unlockShards ? " ✓" : ""}——两样齐了，丹自化开。</p>
        )}
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">{c.memoryRecovery.nextAt !== null ? `再集 ${c.memoryRecovery.nextAt - c.memoryRecovery.shards} 枚碎片，记忆再恢复一程。` : "碎片已集齐——前世之谜全然揭开，恢复走到尽头。"}碎片来自特定机缘事件与记忆保留（保留成功 +2 枚）：恢复进度本身就是前世之谜的主线进度。</p>
      </section>
      )}

      {/* ===== 角色页：永久属性池（第 26 批 U-125）+ 星蕴星座
          （U-111）——两条跨世成长轨：点数都由每世结算按总修
          为折入（角色页只加点/重洗，不凭空发点）；永久池四
          维轮回全保留，星蕴轮回按 keepPct 折损、余下折传承
          点。两段恒显示（池空时明示来路），不凭空占位造假。 */}
      <section className="cv-auto mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="池" /> 永久属性池 <span className="text-xs font-normal text-[var(--dim)]">未分配 {c.permPool.points} 点 · 每维上限 {c.permPool.attrCap}</span></h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">境界轮回只留一成，属性点留全份——这是二轨并行的另一轨。点数靠每一世的修为在轮回结算时折入；分到哪一维、这一世开局即生效，且之后每一世都在。</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {([
            { id: "might" as const, label: "力量", value: c.permPool.might, effect: `斗法检定 +${c.permPool.might}` },
            { id: "speed" as const, label: "速度", value: c.permPool.speed, effect: `探索检定 +${c.permPool.speed}` },
            { id: "guard" as const, label: "防御", value: c.permPool.guard, effect: `气血上限 +${c.permPool.guard * 10}` },
            { id: "spirit" as const, label: "灵力", value: c.permPool.spirit, effect: `修炼收益 +${c.permPool.spirit * 2}%` },
          ]).map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface2)] px-3 py-2">
              <span className="text-sm"><b>{a.label}</b> {a.value} 点<br /><span className="text-[11px] text-[var(--dim)]">{a.effect}</span></span>
              <button type="button" disabled={busy || c.permPool.points <= 0 || a.value >= c.permPool.attrCap} onClick={() => onAllocatePermAttr(a.id)} className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={`永久属性池：${a.label}加点（现 ${a.value} 点，未分配 ${c.permPool.points} 点）`}>+1</button>
            </div>
          ))}
        </div>
        {c.permPool.points <= 0 && <p className="mt-2 text-[11px] text-[var(--dim)]">池里暂无未分配点数——走完一世、轮回结算时按总修为折入（修得越深、折得越多，单世有封顶）。</p>}
      </section>

      <section className="cv-auto mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="星" /> 星蕴星座 <span className="text-xs font-normal text-[var(--dim)]">未点 {c.starChart.points} 点 · 已点 {c.starChart.allocated} 级 · 轮回留 {c.starChart.keepPct}%</span></h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">把星蕴点成星座：节点与仙命、境界特性同通道叠加。轮回时只留 {c.starChart.keepPct}% 的等级，摘下的按每 2 级折 1 点传承点；每一世可重洗一次（退 {c.starChart.respecPct}% 的等级回未点池，后点的先摘）。</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {c.starChart.nodes.map((n) => (
            <div key={n.id} className={`rounded-xl px-3 py-2 ${n.level > 0 ? "bg-[var(--gold-soft)]" : "bg-[var(--surface2)]"}`}>
              <p className="text-sm"><b>{n.name}</b> <span className="text-[11px] text-[var(--dim)]">{n.branch} · {n.level}/{n.max} 级</span></p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]" title={n.desc}>{n.effectText}</p>
              <button type="button" disabled={busy || c.starChart.points <= 0 || n.level >= n.max} onClick={() => onAllocateStarNode(n.id)} className="mt-1.5 rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={`点亮星蕴节点${n.name}（现 ${n.level}/${n.max} 级，未点星蕴 ${c.starChart.points} 点）`}>点亮 +1</button>
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy || !c.starChart.respecAvailable} onClick={() => onRespecStarChart()} className="rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={c.starChart.respecAvailable ? `星蕴重洗：退 ${c.starChart.respecPct}% 已点等级回未点池（本世一次）` : "星蕴重洗不可用（本世已重洗，或无可退等级）"}>重洗（本世一次 · 退 {c.starChart.respecPct}%）</button>
          {!c.starChart.respecAvailable && <span className="text-[11px] text-[var(--dim)]">{c.starChart.allocated === 0 ? "尚无已点星蕴可洗。" : "本世重洗已用过，或已点等级太少退不出 1 级。"}</span>}
        </div>
      </section>

      {/* ===== 角色页：劫力（第 21 批 U-091）——本世历劫（突破
          尝试/渡劫/参与量劫得成/躲过一劫）积下的劫力，攒满后
          本世陨落时在判定之外保记忆一次。 ===== */}
      {tab === "role" && !c.dead && (
      <section aria-label="劫力" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="劫" /> 劫力 · {c.tribulationPower.power}/{c.tribulationPower.max} <span className="text-xs font-normal text-[var(--dim)]">{c.tribulationPower.full ? "已攒满——本世陨落时保记忆一次" : "历劫积攒，攒满保记忆"}</span></h2>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-valuenow={c.tribulationPower.power} aria-valuemin={0} aria-valuemax={c.tribulationPower.max} aria-label="劫力进度">
          <span className="block h-full bg-[var(--seal)]" style={{ width: `${Math.round((c.tribulationPower.power / Math.max(1, c.tribulationPower.max)) * 100)}%` }} />
        </span>
        <p className="mt-2 text-sm leading-relaxed">{c.tribulationPower.full ? "劫力盈满：这一世若走到轮回那一步，纵然记忆判定没过，攒满的劫力也会替你把记忆保住一次（只保一次；走火入魔魂飞魄散、或规则明言只留法宝时，劫力也保不住）。" : "突破冲关、渡劫、投身量劫、躲过天劫——每历一劫，劫力多积一分。攒满之后，本世陨落时可在记忆判定之外额外保住记忆一次；没攒满的部分，随这一世散去。"}</p>
        {/* 第 27 批 U-131：劫力炼化——劫力不必等死，在世就能
            炼作修为（每点折的量与服务端同源：响应不下发单价，
            文案按服务端日志为准——此处只给动作入口与取舍提
            示，炼化量在日志里逐笔可查）。 */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy || c.tribulationPower.power <= 0} onClick={() => onRefineTribulation()} className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={c.tribulationPower.power > 0 ? `炼化全部劫力（现 ${c.tribulationPower.power} 点）作修为` : "无劫力可炼化"}>炼化劫力作修为</button>
          <span className="text-[11px] text-[var(--dim)]">{c.tribulationPower.power > 0 ? "劫难本身就是资源：炼掉换即时修为，还是攒满留着保记忆——二选一，炼化量在日志里逐笔可查。" : "暂无劫力——历劫才有，攒下了再来炼。"}</span>
        </div>
      </section>
      )}

      {/* ===== 角色页：入魔倾向（第 27 批 U-129）——随行为累
          积（斗法击杀名册敌手 / 走火被挡下存活 / 血祭坛下
          注），达阈值摆出魔化分支（堕入魔道或镇压魔心）；
          魔化之身另有本世标示与死后形态。 ===== */}
      {tab === "role" && !c.dead && (c.demonTendency > 0 || c.demonized || c.soulForm !== "") && (
      <section aria-label="入魔倾向" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="魔" /> 入魔倾向 · {c.demonized ? "已堕入魔道" : `${c.demonTendency}/${c.demonThreshold}`} {c.soulForm === "demon" && <span className="text-xs font-normal text-[var(--red)]">魔化形态转世之身</span>}{c.soulForm === "remnant" && <span className="text-xs font-normal text-[var(--dim)]">残魂形态转世之身（神识见长、聚气打折）</span>}</h2>
        {!c.demonized && (
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-valuenow={c.demonTendency} aria-valuemin={0} aria-valuemax={c.demonThreshold} aria-label="入魔倾向进度">
            <span className="block h-full bg-[var(--red)]" style={{ width: `${Math.round((c.demonTendency / Math.max(1, c.demonThreshold)) * 100)}%` }} />
          </span>
        )}
        <p className="mt-2 text-sm leading-relaxed">{c.demonized ? "魔气已入体：本世斗法更利、业力偏沉；这一世若陨落，魔念随魂过桥——下一世仍以魔化形态转世（继承再折、业力偏移）。" : "杀伐、血祭、与心魔照面——行为会一点点把魔念喂大。攒满那一刻，魔心会自己找上门：堕入魔道，还是亲手镇压，由你选。镇压得住一回，攒满了还会再来。"}</p>
        {c.remnantRevival.soil > 0 && <p className="mt-1 text-xs text-[var(--dim)]">息壤 ×{c.remnantRevival.soil}：陨落后、踏上轮回结算之前，可耗 {c.remnantRevival.need} 份复活本世（本境修为留 {c.remnantRevival.keepCultPct}%、死于寿终另续寿 {c.remnantRevival.reviveYears} 年）。</p>}
      </section>
      )}

      {/* ===== 角色页：跨世底牌（第 23 批 U-102）——「洞玄之
          眼」不随轮回清零，每世结算至多成长一级（本世止步境
          界达标才长），给探索检定与隐藏发现概率加成。 ===== */}
      {tab === "role" && c.trumpCard.level > 0 && (
      <section aria-label="跨世底牌" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="眼" /> 跨世底牌 · {c.trumpCard.name} {c.trumpCard.level} 级 <span className="text-xs font-normal text-[var(--dim)]">不随轮回清零 · 满 {c.trumpCard.maxLevel} 级</span></h2>
        <p className="mt-2 text-sm leading-relaxed">这是你每一世开局都带着的底牌：探索检定 +{c.trumpCard.exploreBonus}、隐藏发现概率 +{c.trumpCard.hiddenBonusPct}%——看山不是山的日子，它替你多看一层。{c.trumpCard.level < c.trumpCard.maxLevel ? `每世结算至多长一级：这一世止步${c.trumpCard.nextRealmName}（含）以上，结算时它再亮一分。` : "已至顶级——眼底再无遮拦。"}</p>
      </section>
      )}

      {/* ===== 角色页：每世失物与前世身份（第 21 批 U-083）——
          本世降生时丢失一件东西（第二世起），在藏处探索有概
          率找回，找回拼回一段前世身份；拼段进度跨世累计。 ===== */}
      {tab === "role" && (c.lostItem.has || state.identity.found > 0) && (
      <section aria-label="每世失物" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="失" /> 每世失物 · 前世身份 {state.identity.found}/{state.identity.total} <span className="text-xs font-normal text-[var(--dim)]">找回一件，拼回一段「我是谁」</span></h2>
        {c.lostItem.has && !c.lostItem.found && (
          <p className="mt-2 text-sm leading-relaxed">这一世丢了「{c.lostItem.name}」——多半还落在「{c.lostItem.locationName}」那一带{c.lostItem.here ? "（你此刻就在这里，探索时留心脚下）" : ""}。去那里探索，有机会寻回来：{c.lostItem.rewardText}。</p>
        )}
        {c.lostItem.has && c.lostItem.found && (
          <p className="mt-2 text-sm leading-relaxed">「{c.lostItem.name}」已经找回来了——这一世的失物有了着落。</p>
        )}
        {state.identity.segments.length > 0 && (
          <div className="mt-2 space-y-1.5">
            {state.identity.segments.map((s) => (
              <p key={s.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm leading-relaxed"><b>{s.name}</b>（寻回于{s.locationName}）：{s.identityText}</p>
            ))}
          </div>
        )}
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">失物只做身份的线索载体，不给主线碎片；集齐全部失物，前世身份即拼完整。</p>
      </section>
      )}

      {/* ===== 角色页：玉简（第 21 批 U-088）——魂养的记忆载
          体：在坊市买/逐级温养，持有它陨落时下一世自我认同
          被锚住；走火入魔碎简。 ===== */}
      {tab === "role" && !c.dead && (
      <section aria-label="玉简" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="简" /> 玉简 · {c.jadeSlip.level > 0 ? `${c.jadeSlip.level} 级「${c.jadeSlip.name}」` : "尚未持有"} <span className="text-xs font-normal text-[var(--dim)]">护自我认同不迷失</span></h2>
        <p className="mt-2 text-sm leading-relaxed">{c.jadeSlip.level > 0 ? c.jadeSlip.text : "一枚温润的玉简，魂养之物——在坊市古玉行请下它，此后每逢轮回，它都替你锚住「我是谁」：记忆纵被封印，自我之名也不会模糊。"}</p>
        {c.jadeSlip.nextName ? (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" disabled={busy || !c.jadeSlip.atShop || !c.jadeSlip.canAfford}
              onClick={onBuyJadeSlip}
              aria-label={c.jadeSlip.level > 0 ? `温养玉简到${c.jadeSlip.nextName}，需灵石 ${c.jadeSlip.nextPrice}` : `购买玉简${c.jadeSlip.nextName}，需灵石 ${c.jadeSlip.nextPrice}`}
              className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-sm font-bold text-[var(--on-bright)] disabled:opacity-40">
              {pendingKey === "buyjade" ? "温养中…" : c.jadeSlip.level > 0 ? `温养到「${c.jadeSlip.nextName}」· 灵石 ${c.jadeSlip.nextPrice}` : `请下「${c.jadeSlip.nextName}」· 灵石 ${c.jadeSlip.nextPrice}`}
            </button>
            <span className="text-[11px] text-[var(--dim)]">{!c.jadeSlip.atShop ? `只有身在${c.jadeSlip.shopName}古玉行时才能请/温养。` : !c.jadeSlip.canAfford ? `灵石不足（现有 ${c.stones}）。` : `在${c.jadeSlip.shopName}古玉行${c.jadeSlip.level > 0 ? "温养" : "请简"}。`}玉简随魂走、不随一世消散；唯独走火入魔魂飞魄散时，它会跟着碎掉。</span>
          </div>
        ) : (
          <p className="mt-1.5 text-[11px] text-[var(--dim)]">已是顶级——玉养到这个份上，再往上不是灵石能买的了。</p>
        )}
      </section>
      )}

      {/* ===== 角色页：因果待办清单（U-500，建在 U-056 前世遗憾
          清单之上）——降生时按上一世未竟之事立的清单，本世逐项
          了结；了结状态由服务端与轮回结算同源现算（regret-
          Todos），了结后可当世「勾销」领该项即时奖（与结算的完
          成度奖励分开记账）。第一世无前世、清单为空时整段不显示。 ===== */}
      {tab === "role" && state.regretTodos.total > 0 && (
      <section aria-label="因果待办清单" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="憾" /> 因果待办 <span className="text-xs font-normal text-[var(--dim)]">上一世留给这一世的未竟之事 · 已了结 {state.regretTodos.doneCount}/{state.regretTodos.total} 桩</span></h2>
        <ul className="mt-2 space-y-1.5">
          {state.regretTodos.items.map((r, i) => (
            <li key={i} className="flex items-start gap-2 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm leading-relaxed">
              <span aria-hidden>{r.claimed ? "☑" : r.done ? "☑" : "☐"}</span>
              <span className="flex-1">
                {r.label}
                <span className="mt-0.5 block text-[11px] text-[var(--dim)]">
                  {r.claimed ? "已勾销 · 奖励已领" : r.done ? `已了结 · 勾销可领：${r.rewardText}` : `未了结 · 勾销奖励：${r.rewardText}`}
                </span>
              </span>
              {r.done && !r.claimed && (
                <button type="button" disabled={busy} onClick={() => onRegretTodo(i)} aria-label={`勾销遗憾：${r.label}`}
                  className="flex-none rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-bold text-[var(--on-bright)] disabled:opacity-50">
                  {pendingKey === `regrettodo:${i}` ? "勾销中…" : "勾销领奖"}
                </button>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">勾销奖是当世了结当世领的小额即时奖；轮回结算时另按完成度给传承点（与记忆碎片）奖励，两笔分开记账、互不冲抵。了结与否只认这一世的真实行止，清单本身不给任何加成。</p>
      </section>
      )}

      {/* ===== 角色页：本世任务清单（第 19 批 U-059）——降生时
          掷定的这一世要做的事，进度只认本世真实行止；轮回结
          算时按完成度发奖（传承点 + 轮回点，档位见结算面
          板）。清单为空（极旧存档）时整段不显示。 ===== */}
      {tab === "role" && c.lifeTasks.length > 0 && (
      <section aria-label="本世任务清单" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="单" /> 本世任务清单 <span className="text-xs font-normal text-[var(--dim)]">这一世要做的事 · 已完成 {c.lifeTasks.filter((t) => t.done).length}/{c.lifeTasks.length} 条 · 轮回结算时按完成度发奖</span></h2>
        <ul className="mt-2 space-y-1.5">
          {c.lifeTasks.map((t) => (
            <li key={t.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm leading-relaxed">
              <span aria-hidden>{t.done ? "☑" : "☐"}</span> {t.label}
              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" aria-valuenow={t.progress} aria-valuemin={0} aria-valuemax={t.need} aria-label={`${t.label}进度`}>
                <span className="block h-full bg-[var(--accent)]" style={{ width: `${Math.min(100, Math.round((t.progress / Math.max(1, t.need)) * 100))}%` }} />
              </span>
              <span className="mt-0.5 block text-[11px] text-[var(--dim)]">{t.done ? "已完成" : `进度 ${t.progress}/${t.need}`}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">
          {c.cultCap.capped
            ? `轮回门槛：本世修为入账已达当前境界上限 ${c.cultCap.cap} 点——再修也不入账，先突破境界把门槛抬高，或安心过完这一世。`
            : `轮回门槛：本世修为入账 ${c.cultCap.gained}/${c.cultCap.cap} 点（每世每个境界都有入账上限，突破后上限随之抬高）。`}
        </p>
      </section>
      )}

      {/* ===== 角色页：出身功法池（第 19 批 U-046）——本世出身
          决定能学的功法池；池外的功法残页/赐法会折作参悟。
          出身不在映射表里（不设限）时整段不显示。 ===== */}
      {tab === "role" && c.originPool && (
      <section aria-label="出身功法池" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="池" /> 出身功法池 · {c.originPool.name} <span className="text-xs font-normal text-[var(--dim)]">出身「{c.origin}」这一世能学的功法</span></h2>
        <p className="mt-2 text-sm leading-relaxed">{c.originPool.techniqueNames.join("、")}</p>
        <p className="mt-1.5 text-[11px] text-[var(--dim)]">池外的功法，这一世的残页、赐法与传承都学不进来——机缘会折作参悟（或传承点）补偿，不会白丢；轮回赎回、镇族器物授法与夺来的传承不受此限。</p>
      </section>
      )}

      {/* ===== 角色页：本命法宝吞噬进阶（第 19 批 U-066）——喂
          矿石攒吞噬点数升档，档位随法宝跨轮回保留；每档给法
          宝自身涉及的每一维 +1（封存期间不生效）。无本命法
          宝时整段不显示。 ===== */}
      {tab === "role" && c.artifactId && (
      <section aria-label="本命法宝吞噬进阶" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="噬" /> 吞噬进阶 · 「{c.artifactName}」 <span className="text-xs font-normal text-[var(--dim)]">第 {c.devour.tier} 档 / 共 {c.devour.maxTier} 档 · 吞噬点数 {c.devour.points}{c.devour.nextAt ? ` · 距下一档还差 ${c.devour.nextAt - c.devour.points} 点` : " · 已是最高档"}</span></h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">把行囊里的矿石喂给本命法宝吞噬：矿石按阶位折点数（阶数即点数），点数与档位随法宝跨轮回保留。每升一档，法宝自身四维修正涉及的每一维 +1（无四维修正的纯功能法宝按战力 +1）；加成与法宝基础修正同一道境界门槛——封存期间不生效{c.artifactSealed ? "（当前正封存中）" : ""}。</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {c.devour.ores.map((o) => (
            <button key={o.id} type="button" disabled={busy || o.count <= 0} onClick={() => onDevourArtifact(o.id)}
              aria-label={`喂${o.tier}阶矿石${o.name}给本命法宝吞噬（行囊 ${o.count} 块，得 ${o.tier} 点）`}
              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold text-[var(--text)] disabled:opacity-40">
              喂「{o.name}」· {o.tier} 点（余 {o.count}）
            </button>
          ))}
        </div>
      </section>
      )}

      {/* ===== 角色页：散功重修（第 20 批 U-069/U-120）——双
          形态重开：散功（化凡）境界归零、感悟保留；轮回草保
          境界、只重算寿元。只在三种当口开放（与主动轮回同
          源），未到当口时整段只显示感悟与草的持有状态。两形
          态都走两步行内确认。 ===== */}
      {tab === "role" && !c.dead && (
      <section aria-label="散功重修" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="散" /> 散功重修 <span className="text-xs font-normal text-[var(--dim)]">道境感悟 {c.dispersal.insight} 点{c.dispersal.insightDcDown > 0 ? ` · 突破难度 −${c.dispersal.insightDcDown}` : ""}{c.dispersal.insightNextTierAt !== null ? ` · 再攒 ${c.dispersal.insightNextTierAt - c.dispersal.insight} 点感悟升下一档` : " · 感悟已至最高档"} · 轮回草 {c.dispersal.grass} 株</span></h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
          {c.dispersal.eligible
            ? <>当口已至（{c.dispersal.reasons.join("；")}）：<b>散功重修（化凡）</b>免费——境界与战力归零、年岁回到十六、仅重算寿元，散去的修为折作道境感悟留下（本次可得 +{c.dispersal.scatterGain}，感悟按本世曾达之境记账、同世再散只补差额），重修时感悟按档减突破难度；<b>服轮回草</b>则境界战力不失、只重算寿元（耗草 1 株）。两条路都不是死亡：这一世的人、物、关系都还在。</>
            : <>散功只在三种当口开放——突破失败之后、修为卡在瓶颈之时、寿元将尽之际（与主动轮回同规，防随时散功重开）。现在还不到时候：道还长着呢。感悟与轮回草先备着，到当口时来这里选形态。</>}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {c.dispersal.eligible && disperseConfirm !== "scatter" && (
            <button type="button" disabled={busy} onClick={() => setDisperseConfirm("scatter")}
              aria-label={`散功重修：境界归零、寿元重算，散去的修为折作道境感悟（本次 +${c.dispersal.scatterGain}）`}
              className="rounded-full border border-[var(--seal)] px-3 py-1.5 text-xs font-bold text-[var(--seal)] disabled:opacity-40">
              散功重修（化凡）· 感悟 +{c.dispersal.scatterGain}
            </button>
          )}
          {c.dispersal.eligible && disperseConfirm === "scatter" && (
            <span className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs">
              <b>真的散去一身修为？</b>境界回到炼气、年岁回到十六，从头再修；感悟留下。
              <button type="button" disabled={busy} onClick={() => { setDisperseConfirm(null); onDisperse("scatter"); }}
                aria-label="确认散功重修"
                className="rounded-full bg-[var(--seal)] px-3 py-1 font-bold text-white disabled:opacity-40">{pendingKey === "disperse:scatter" ? "散功中…" : "确认散功"}</button>
              <button type="button" disabled={busy} onClick={() => setDisperseConfirm(null)}
                aria-label="取消散功重修"
                className="rounded-full border border-[var(--border)] px-3 py-1 font-bold disabled:opacity-40">再想想</button>
            </span>
          )}
          {c.dispersal.eligible && c.dispersal.grass > 0 && disperseConfirm !== "grass" && (
            <button type="button" disabled={busy} onClick={() => setDisperseConfirm("grass")}
              aria-label="服轮回草重修：保留境界与战力，仅重算寿元（耗草一株）"
              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold text-[var(--text)] disabled:opacity-40">
              服轮回草（余 {c.dispersal.grass}）· 保境界
            </button>
          )}
          {c.dispersal.eligible && disperseConfirm === "grass" && (
            <span className="inline-flex flex-wrap items-center gap-2 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs">
              <b>服下轮回草？</b>境界战力不失，年岁回到十六、寿元按当前境界重算；耗草 1 株。
              <button type="button" disabled={busy} onClick={() => { setDisperseConfirm(null); onDisperse("grass"); }}
                aria-label="确认服轮回草重修"
                className="rounded-full bg-[var(--accent)] px-3 py-1 font-bold text-[var(--on-bright)] disabled:opacity-40">{pendingKey === "disperse:grass" ? "服草中…" : "确认服草"}</button>
              <button type="button" disabled={busy} onClick={() => setDisperseConfirm(null)}
                aria-label="取消服轮回草"
                className="rounded-full border border-[var(--border)] px-3 py-1 font-bold disabled:opacity-40">再想想</button>
            </span>
          )}
          {!c.dispersal.atGrassShop && (
            <span className="inline-flex items-center rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs text-[var(--dim)]">轮回草：去{c.dispersal.grassShopName}药行买（{c.dispersal.grassPrice} 灵石/株）</span>
          )}
          {c.dispersal.atGrassShop && (
            <button type="button" disabled={busy || !c.dispersal.canAffordGrass} onClick={() => onDisperse("buyGrass")}
              aria-label={`在${c.dispersal.grassShopName}购买一株轮回草（${c.dispersal.grassPrice} 灵石）`}
              className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold text-[var(--text)] disabled:opacity-40">
              {pendingKey === "disperse:buyGrass" ? "购买中…" : `买轮回草 · ${c.dispersal.grassPrice} 灵石${c.dispersal.canAffordGrass ? "" : "（灵石不足）"}`}
            </button>
          )}
        </div>
      </section>
      )}

      {/* ===== 角色页：境界图鉴（U-071）——本局境界体系逐境的寿元/
          气血/灵力基础盘与每小阶门槛、满境总门槛；当前境界高亮。
          纯展示：数值与服务端突破判定同源（同一份境界配置）。 ===== */}
      {tab === "role" && (
      <section aria-label="境界图鉴" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="境" /> 境界图鉴 <span className="text-xs font-normal text-[var(--dim)]">共 {state.realmCodex.realms.length} 境 · 每境四小阶（初期/中期/后期/大圆满）</span></h2>
        <div className="mt-2 space-y-1.5">
          {state.realmCodex.realms.map((r, i) => {
            const cur = i === state.realmCodex.currentRealmIdx;
            return (
              <div key={r.name} className={`rounded-xl px-3 py-2 ${cur ? "border-2 border-[var(--accent)] bg-[var(--accent-soft)]" : "bg-[var(--surface2)]"}`}>
                <p className="text-sm">
                  <b className="font-song">{r.name}</b>
                  {cur && <span className="ml-1.5 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">当前 · {state.stageNames[state.realmCodex.currentStageIdx] ?? ""}</span>}
                  <span className="ml-2 text-xs text-[var(--dim)]">寿元 {r.lifespan} 年 · 气血 {r.hp} · 灵力 {r.mp}</span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">
                  小阶门槛（累计修为）：{state.stageNames.map((s, si) => `${s} ${r.stageCaps[si] ?? ""}`).join(" · ")} · 修满全境共 {r.fullCost} 点{i < state.realmCodex.realms.length - 1 ? `，修满后冲${state.realmCodex.realms[i + 1]?.name ?? ""}境` : "，已是此界之巅"}。
                </p>
              </div>
            );
          })}
        </div>
      </section>
      )}

      {/* ===== 角色页：灵根档位对照（U-532）——凡骨/武骨/仙骨三
          档对照展示，本世灵根高亮，一眼看清废灵根所处的位置。
          纯展示：分组读配置表 root-tiers.json，不改灵根数值。 ===== */}
      {tab === "role" && (
      <section aria-label="灵根档位对照" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="根" /> 灵根档位 <span className="text-xs font-normal text-[var(--dim)]">三六九等对照 · 你这一世的灵根在第几档</span></h2>
        <div className="mt-2 space-y-1.5">
          {state.rootTiers.map((t) => (
            <div key={t.id} className={`rounded-xl px-3 py-2 ${t.roots.some((r) => r.current) ? "border-2 border-[var(--accent)] bg-[var(--accent-soft)]" : "bg-[var(--surface2)]"}`}>
              <p className="text-sm"><b className="font-song">{t.label}</b><span className="ml-2 text-xs text-[var(--dim)]">{t.desc}</span></p>
              <p className="mt-1 flex flex-wrap gap-1.5">
                {t.roots.map((r) => (
                  <span key={r.id} title={r.desc} className={`rounded-full px-2 py-0.5 text-[11px] ${r.current ? "bg-[var(--accent)] font-bold text-[var(--on-bright)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}>
                    {r.name}{r.current ? " · 本世" : ""}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* dice result（常驻：任何一页的行动结果都立刻可见） */}
      {c.lastRoll && !c.dead && <Dice roll={c.lastRoll} />}

      {/* 第 67 批回合制战报（U-329/U-616）：最近一场斗法的
          逐回合五行/对抗/伤害/势池——判定骰正显示这场斗法
          时呈现；胜后抉择（U-366，本场斗法自带）了结后骰面
          换成抉择结果，战报仍随之呈现一程；斗法构筑面板里
          另有常驻一份，最近一场随时可复盘。 */}
      {c.lastRoll && !c.dead && state.combatBuild.turns.lastBattle && (c.lastRoll.label === `斗法·${state.combatBuild.turns.lastBattle.enemyName}` || c.lastRoll.label.startsWith("胜后抉择")) && (() => {
        const lb = state.combatBuild.turns.lastBattle!;
        const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`).replace("-", "−");
        return (
          <section aria-label="回合制斗法战报" className="fade-slide-in rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="text-sm font-medium"><span className="seal">回合</span> 回合制战报 · 对{lb.enemyName}（{lb.tacticName}）——{lb.success ? "胜" : "败"}（回合 {lb.playerWins} 胜 {lb.enemyWins} 负{lb.turnaroundUsed ? " · 本命法宝翻盘回合定胜负" : ""}）</p>
            <p className="mt-0.5 text-xs text-[var(--dim)]">{lb.summary}</p>
            <div className="mt-2 space-y-1">
              {lb.rounds.map((r) => (
                <p key={r.round} className={`rounded-lg px-2 py-1 text-xs leading-relaxed ${r.win ? "bg-[var(--accent-soft)]" : "bg-[var(--surface2)]"}`}>
                  <b>第 {r.round} 回合</b>：你出 <b>{r.playerElement}</b> · 敌出 <b>{r.enemyElement}</b>（{r.relationText}{r.modifier !== 0 ? ` ${signed(r.modifier)}` : ""}）—— d20 掷 {r.dice}，总值 {r.total} vs 难度 {r.dc}，{r.win ? "胜" : "负"}，伤 {r.damage}（势池 我 {r.playerPool} / 敌 {r.enemyPool}）{r.note ? <span className="text-[var(--gold)]">〔{r.note}〕</span> : null}
                </p>
              ))}
            </div>
          </section>
        );
      })()}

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
          {/* 第 36 批 U-217：死亡间隙（冥府之家式）——结算生成
              之前先在忘川边与守门人、故人残影对谈：谈成的牵绊
              带入下一世、重逢时折算情谊。间隙对谈不耗行动点、
              共配置次数，谈完或踏入结算后关闭。 */}
          {!state.reincarnation && (
            <section aria-label="死亡间隙" className="fade-slide-in rounded-[var(--radius)] border-2 border-[var(--gold)] bg-[var(--surface)] p-4">
              <p className="font-brush text-lg font-black"><Seal ch="冥" /> 死亡间隙 · 忘川之畔</p>
              <p className="mt-1 text-sm leading-relaxed">魂还没过桥。守门人{state.socialRoutes.gatekeeperName}在桥头支着摊，这一世的故人残影也都在忘川边等你——趁结算之前，把没说完的话说完：谈成的牵绊会带入下一世，与那人重逢结识时折算成情谊（间隙对谈余 <span className="font-bold text-[var(--gold)]">{state.socialRoutes.deathTalksLeft}/{state.socialRoutes.deathTalksTotal}</span> 次）。</p>
              {state.socialRoutes.intervalCarry.length > 0 && <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">已谈成的牵绊：{state.socialRoutes.intervalCarry.map((x) => `${x.name} +${x.bond}`).join("、")}（下一世重逢时兑现）</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy || state.socialRoutes.deathTalksLeft <= 0} onClick={() => onDeathTalk("gatekeeper")} className="rounded-lg bg-[var(--gold)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={`与忘川守门人${state.socialRoutes.gatekeeperName}对谈：全体故人牵绊各加深，余 ${state.socialRoutes.deathTalksLeft} 次`}>{pendingKey === "deathtalk:gatekeeper" ? "对谈中…" : `与${state.socialRoutes.gatekeeperName}对谈（全体故人牵绊 +）`}</button>
                {c.relations.map((r) => (
                  <button key={r.npcId} type="button" disabled={busy || state.socialRoutes.deathTalksLeft <= 0} onClick={() => onDeathTalk(r.npcId)} className="rounded-lg bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`与故人${r.name}的残影对谈：牵绊加深，带入下一世，余 ${state.socialRoutes.deathTalksLeft} 次`}>{pendingKey === `deathtalk:${r.npcId}` ? "对谈中…" : `与${r.name}的残影对谈`}</button>
                ))}
              </div>
              {c.relations.length === 0 && <p className="mt-2 text-[11px] text-[var(--dim)]">这一世没结下什么关系——忘川边只有{state.socialRoutes.gatekeeperName}陪你说话。</p>}
            </section>
          )}
          {/* 第 27 批 U-100：残魂抉择门——已陨落、结算未生成、
              息壤足够时先摆这一门（复活只在结算生成之前可
              行）：选复活则本世续命，选踏入轮回则照常生成结
              算、此门关闭。无息壤时不摆此门、流程逐字不变。 */}
          {c.remnantRevival.canRevive && !state.reincarnation ? (
            <section aria-label="残魂复活抉择" className="fade-slide-in rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] p-4">
              <p className="font-brush text-lg font-black"><Seal ch="魂" /> 残魂未散 · 息壤在手</p>
              <p className="mt-1 text-sm leading-relaxed">你死了——但残魂还没散，手里攒着的息壤（{c.remnantRevival.soil} 份）正自行聚拢。这是「死亡即轮回」的稀有例外：耗 {c.remnantRevival.need} 份息壤重塑肉身、复活本世（本境修为只留 {c.remnantRevival.keepCultPct}%、气血半塑；若是寿终坐化，另续寿 {c.remnantRevival.reviveYears} 年）。一旦踏入轮回结算，跨世的账开始落册，复活之门就关了——选哪边，只在这一瞬。</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" disabled={busy} onClick={() => onReviveRemnant()} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={`以息壤复活本世（耗 ${c.remnantRevival.need} 份，本境修为留 ${c.remnantRevival.keepCultPct}%）`}>以息壤复活本世</button>
                <button type="button" disabled={busy} onClick={() => onPrepare()} className="rounded-lg border border-[var(--border)] bg-[var(--surface2)] px-4 py-2 text-sm font-bold transition active:scale-95 disabled:opacity-40" aria-label="放弃复活，踏入轮回结算">踏入轮回结算</button>
              </div>
            </section>
          ) : (
          <ReincarnationPanel state={state} busy={busy} prepareFailed={prepareFailed} onPrepare={onPrepare} onAllocatePoints={onAllocatePoints} onResetDraw={onResetDraw} onBuyBoon={onBuyBoon} onKeepsake={onKeepsake} onSelectFreeTechnique={onSelectFreeTechnique} onSelectEntryTechnique={onSelectEntryTechnique} onSelectInheritFocus={onSelectInheritFocus} onBuryDeathCache={onBuryDeathCache} onSelectBody={onSelectBody} onSelectBoon={onSelectBoon} onSelectScoreTalent={onSelectScoreTalent} onToggleKeepTalent={onToggleKeepTalent} onSelectCorpseRebirth={onSelectCorpseRebirth} onBuyMeritFate={onBuyMeritFate} onAwakenTreasure={onAwakenTreasure} onSelectPack={onSelectPack} onToggleDropPick={onToggleDropPick} onBookOfLife={onBookOfLife} onBuyReincarnationBook={onBuyReincarnationBook} onToggleFullMemory={onToggleFullMemory} onChooseCorpses={onChooseCorpses} onToggleSealCultivation={onToggleSealCultivation} onToggleManorStones={onToggleManorStones} onToggleManorCult={onToggleManorCult} onRunSimulation={onRunSimulation} onSelectCraftInherit={onSelectCraftInherit} onChooseDaoScroll={onChooseDaoScroll} onSelectPerk={onSelectPerk} onSelectRoute={onSelectRoute} onToggleJadePassive={onToggleJadePassive} onConfirm={onReincarnate} onDraw={onDraw} drawing={drawing} onChoice={onChoice} onTalents={onTalents} onBirthSect={onBirthSect} onSettleRoutes={onSettleRoutes} onInheritChoice={onInheritChoice} onRestoreSnapshot={onRestoreSnapshot} />
          )}
          {/* 第 68 批 U-003：轮回营地扩建只在结算期进行——
              结算面板之下另置营地一节（结算已生成时才摆得
              出投入钮；未生成结算时只作展示）。 */}
          {state.reincarnation && (
            <section aria-label="轮回营地扩建" className="fade-slide-in mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4">
              <p className="font-brush text-base font-black">⛺ 轮回营地 · 结算扩建</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                营地 {state.finale.camp.level}/{state.finale.camp.maxLevel} 级（累计投入 {state.finale.camp.invested} 点）——把本世带回的传承点投进营地，下一世开局即享加成。
                {state.finale.camp.nextLevel > 0
                  ? `扩到 ${state.finale.camp.nextLevel} 级需 ${state.finale.camp.nextCost} 点（当前可支配 ${state.finale.camp.availableLegacy} 点，赎回与入门已先占账），加成升至灵石 +${state.finale.camp.nextStartStones}、修为 +${state.finale.camp.nextStartCult}。`
                  : "营地已满级。"}
              </p>
              <button type="button" disabled={busy || !state.finale.camp.canInvest} onClick={() => onFinale({ kind: "campInvest" })}
                aria-label={state.finale.camp.canInvest ? `扩建轮回营地到 ${state.finale.camp.nextLevel} 级：投入 ${state.finale.camp.nextCost} 点传承点` : `扩建轮回营地不可用：${state.finale.camp.nextLevel === 0 ? "营地已满级" : `传承点不足（需 ${state.finale.camp.nextCost}、可支配 ${state.finale.camp.availableLegacy}）`}`}
                className="mt-2 rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                扩建营地{state.finale.camp.nextLevel > 0 ? ` → ${state.finale.camp.nextLevel} 级（${state.finale.camp.nextCost} 传承点）` : ""}
              </button>
            </section>
          )}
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
      ) : state.traitSelection.active ? (
        /* 境界特性三选一（第 24 批 U-115，常驻：与仙命同点摆出、
           排在仙命之后——仙命选完才轮到这里；三条候选恒可选、
           无代价、必选其一，选定即生效并替换上一境特性。按钮
           只看自身提交状态（traitChoosing），不吃全局 busy。 */
        <section aria-label="境界特性三选一" className="fade-slide-in overflow-hidden rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)]">
          <div className="p-4">
            <p className="font-brush text-lg font-black"><Seal ch="性" /> 境界特性 · {state.traitSelection.targetRealmName}境
              <span className="ml-2 text-xs font-normal text-[var(--dim)]">道基凝纹，三选其一——与仙命并行，各自独立</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed">踏入新境的这一程，你的道基凝出了三道纹路：选定一道即随身生效，一直陪你走到下一次大境界突破——届时旧纹更替、新纹再选。无代价、不耗行动点，三条任选其一。</p>
            {c.realmTrait && (
              <p className="mt-2 text-xs font-bold text-[var(--accent)]">当前特性「{c.realmTrait.name}」（{c.realmTrait.effectText}）在选定新特性之前仍然生效，选定当刻更替。</p>
            )}
            <div className="mt-3 space-y-2">
              {state.traitSelection.options.map((t) => (
                <button key={t.id} type="button" disabled={traitChoosing} onClick={() => onChooseRealmTrait(t.id)}
                  aria-label={`选定境界特性${t.name}：${t.effectText}`}
                  className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                  <span className="glyph-tile text-2xl" aria-hidden>{t.name.slice(0, 1)}</span>
                  <span className="flex-1">
                    <span className="block font-song text-base font-bold">{t.name}</span>
                    <span className="block text-xs text-[var(--dim)]">{t.desc}</span>
                    <span className="mt-0.5 block text-xs font-bold text-[var(--accent)]">{t.effectText}</span>
                  </span>
                  <span className="text-[var(--accent)]">{pendingKey === `trait:${t.id}` ? "…" : "▸"}</span>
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
            <button type="button" disabled={busy || !canBreak || apShort("breakthrough")} onClick={() => { if (bb.majorNext) setTrialOpen(true); else onAct("breakthrough"); }} className="rounded-xl bg-[var(--red)] p-3 text-center text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40" aria-label={!canBreak ? `突破境界，修为还差 ${state.threshold - c.cultivation}` : pillBlocked ? `突破境界不可用：${bb.pillBlockReason}` : apShort("breakthrough") ? `突破境界不可用：行动点不足，需 ${apCost("breakthrough")} 点，余 ${ap.remaining} 点` : `突破境界，耗行动点 ${apCost("breakthrough")}${bb.majorNext ? `，大境界突破，先过心神考验小游戏，持有破境丹 ${bb.pillCount} 颗，判定通过后须渡雷劫，渡劫成功、正式升境时消耗 1 颗` : ""}`}>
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

          {/* 第 26 批 U-110：突破小游戏（心神考验）——大境界突
              破前置：蓄力游标三段定点，金痕全中 = 完美（判定
              通过另奖寿元）、三段皆偏 = 失手（走火前功尽
              弃）；判定本身仍走服务端 d100，考验只定奖惩，也
              可跳过直接突破。 */}
          {trialOpen && (
            <BreakthroughTrial
              onDone={(grade) => { setTrialOpen(false); onAct("breakthrough", grade); }}
              onSkip={() => { setTrialOpen(false); onAct("breakthrough"); }}
              onCancel={() => setTrialOpen(false)}
            />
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
              {/* 第 25 批 U-116：大突破将消耗的破境丹品质与品质修正（渡劫成功时自最高档起消耗）。 */}
              {bp.majorNext && bp.pillTierName && (
                <p className="mt-1 text-[var(--dim)]">破境丹品质：本次大突破将服下 <b>{bp.pillTierName}</b>破境丹（渡劫成功时自最高档起消耗）{bp.pillQualityBonus > 0 ? <>，品质修正 <b>+{bp.pillQualityBonus}</b> 已计入上方修正</> : "，下品无额外修正"}。</p>
              )}
              <p className="mt-1">
                若失败：约 <b>{bp.lightPct}%</b> 只是经脉受损（气血 −{bp.failHpLoss}、修为折半）；约 <b className="text-[var(--red)]">{bp.severePct}%</b> <b className="text-[var(--red)]">走火入魔，当场陨落</b>。
                {bp.shieldPct > 0 && <span className="text-[var(--dim)]">（护持法宝有 {bp.shieldPct}% 概率挡下走火入魔，已计入上面的陨落概率）</span>}
              </p>
              <p className="mt-1 text-[var(--dim)]">
                {bp.pityFails > 0
                  ? <>连败保底：已连败 {bp.pityFails} 次，本次难度已减免 {bp.pityReduction}（封顶 {bp.pityCap}）；若再失败，下次减免 {bp.pityNextReduction}。</>
                  : <>连败保底：尚无连败记录；每次突破失败，下次难度 −5（叠满 −{bp.pityCap}），成功即清零。</>}
              </p>
              {(bp.insightReduction > 0 || bp.pastInsightCharges > 0 || bp.daoBookReduction > 0) && (
                <p className="mt-1 text-[var(--dim)]">
                  {bp.insightReduction > 0 && <>道境感悟：现有感悟 {bp.insight} 点，本次难度已再减 {bp.insightReduction}{bp.insightNextTierAt !== null ? `（再攒 ${bp.insightNextTierAt - bp.insight} 点升下一档）` : "（已至最高档）"}。</>}
                  {bp.pastInsightCharges > 0 && <>前世感悟：上一世记得牢——本次难度再减 {bp.pastInsightReduction}，只降这一次（余 {bp.pastInsightCharges} 次）。</>}
                  {bp.daoBookReduction > 0 && <>道书残页：前世留下的残页护着这一世——本次难度已再减 {bp.daoBookReduction}（整世有效）。</>}
                </p>
              )}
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
          {/* U-387 刷图收菜：碎片化刷图——耗 1 月、不耗行动点，
              一次机缘判定定收获（灵石/矿石/丹药三选一），失败
              空手无伤；刷图不设衰减、不占事件牌堆。 */}
          <button type="button" disabled={busy || !!c.pendingEvent || !!c.route} onClick={() => onSweep()} className="mt-2 w-full rounded-xl bg-[var(--surface2)] p-3 text-center transition active:scale-[0.99] disabled:opacity-40"
            aria-label="刷图收菜：耗 1 个月、不耗行动点，在当前地点刷一轮收罗天材地宝，一次机缘判定定收获，失败空手无伤，刷图不设衰减">
            <span className="font-brush text-2xl" aria-hidden>{pendingKey === "sweep" ? "…" : "刷"}</span>
            <span className="ml-2 font-song text-base font-bold">刷图收菜</span>
            <span className="ml-2 text-xs text-[var(--dim)]">耗 1 月 · 不耗行动点 · 判定收罗天材地宝（灵石 / 矿石 / 丹药），刷图不设衰减</span>
          </button>
          {locState && locState.exploreDecayPct < 100 && (
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">本地点本周探索际遇收益已降至 {locState.exploreDecayPct}%（同地点本周探索越多、际遇的灵石与修为越薄，四档 100% → 60% → 35% → 15%；事件触发概率不变，刷图与补给不受影响）。</p>
          )}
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
                    {s.timeYieldPct > 0 && <span className="font-bold text-[var(--gold)]">专研 {s.years} 年 · 熬年成色 +{s.timeYieldPct}%</span>}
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
          {/* 第 10 批副职联动：U-462 总等级→修炼 / U-476 炼丹线→突破 /
              U-467 三线备齐→突破 / U-457 洞府↔副职 / U-470 洞府练习。
              数值全部服务端按 craft-links.json 整形下发，只展示。 */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
            <p className="font-bold text-[var(--dim)]">副职联动 · 杂学成气候，处处生根</p>
            <p className="mt-1">
              四门副职总等级 <b>{state.craftLinks.totalLevels}</b>
              {state.craftLinks.synergyPct > 0
                ? <>：修炼收益 <b className="text-[var(--gold)]">+{state.craftLinks.synergyPct}%</b>（副职联动）</>
                : <>：总等级满 {state.craftLinks.synergyTiers[0]?.minTotalLevels ?? 6} 起，修炼收益开始吃副职联动加成</>}
              {" · "}炼丹 Lv{state.craftLinks.alchemyLevel} 给突破判定 <b>{state.craftLinks.alchemyBonus > 0 ? `+${state.craftLinks.alchemyBonus}` : "暂无加成（炼丹 Lv2 起）"}</b>
            </p>
            <p className="mt-1">
              突破三线备齐 <b>{state.craftLinks.readiness.count}/3</b>（材料 {state.craftLinks.readiness.materials ? "✓" : "缺"} · 法宝 {state.craftLinks.readiness.gear ? "✓" : "缺"} · 丹药 {state.craftLinks.readiness.pills ? "✓" : "缺"}）
              {state.craftLinks.readiness.bonus > 0
                ? <>：突破判定 <b className="text-[var(--gold)]">+{state.craftLinks.readiness.bonus}</b>（备齐不消耗，突破时只读持有）</>
                : <>：行囊里备下矿石、法宝、丹药，突破判定每线 +{state.craftLinks.readiness.perLineBonus}</>}
            </p>
            <p className="mt-1">
              洞府聚灵阵 {state.craftLinks.cave.level} 级 · 灵气攒进度 <b>{state.craftLinks.cave.aura}/{state.craftLinks.cave.auraThreshold}</b>
              {state.craftLinks.cave.atCave
                ? <>：正在洞府里营生，副职判定 <b className="text-[var(--gold)]">+{state.craftLinks.cave.craftBonusHere}</b>，成功一次灵气 +1，攒满{state.craftLinks.cave.level >= 3 ? "换修为" : "聚灵阵自动升一级"}</>
                : <>：去听涛洞府里做副职，判定按洞府等级加成、成功反哺洞府灵气</>}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button type="button" disabled={busy || apShort("craft") || !state.craftLinks.cave.atCave || !c.techniqueId} onClick={() => onAct("practice")}
                className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40"
                aria-label={!c.techniqueId ? "功法练习不可用：尚未学得功法" : !state.craftLinks.cave.atCave ? "功法练习不可用：须身在听涛洞府" : apShort("craft") ? `功法练习不可用：行动点不足，需 ${apCost("craft")} 点` : `在洞府练习功法，耗行动点 ${apCost("craft")}`}>
                {pendingKey === "act:practice" ? "…" : "📖 洞府练习功法"}
              </button>
              <span className="text-[11px] text-[var(--dim)]">
                {!c.techniqueId ? "先学一门功法，才有得练。" : !state.craftLinks.cave.atCave ? "练习与地点绑定：只在听涛洞府里练才涨精通，外出不计。" : `在洞府反复练习《${c.techniqueName}》，攒满层数即精通（耗 ${costOf("craft")} 月 · 行动点 ${apCost("craft")}）。`}
              </span>
            </div>
          </div>
          {/* 第 12 批副职扩展：灵田种植线（U-483/U-477/U-484）/ 心得
              帖（U-488）/ 凡人职业（U-490）/ 仙官杂役（U-491）/ 任务
              大厅（U-471）/ 采集制作（U-472）。数值全部服务端按六张
              配置表整形下发（state.sideWorks），此处只展示与发动作；
              地点/资源等拦截由服务端记明示日志，此处按钮置灰只作
              提示、不代替服务端判定。 */}
          {(() => {
            const sw = state.sideWorks;
            const hg = sw.herbGarden;
            return (
              <div className="mt-3 space-y-3">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                  <p className="font-bold text-[var(--dim)]">灵田药圃 · 种药自给（地块 {hg.plots.length}/{hg.maxPlots}{hg.atFields ? " · 正在百草灵田" : " · 种/收/接家族任务须去百草灵田"})</p>
                  <div className="mt-1.5 space-y-1.5">
                    {hg.herbs.map((h) => (
                      <div key={h.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-song text-sm font-bold">{h.name}</span>
                        <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5">{h.tier} 品 · 长 {h.growMonths} 月 · 种子 {h.seedCost} 灵石</span>
                        <span className="text-[var(--dim)]">行囊 {h.held} 株 · 坊市本月 {h.sellQuote} 灵石/株（是{h.pillName}的主料：种田稳、炼丹利）</span>
                        <button type="button" disabled={busy || !hg.atFields || apShort("craft")} onClick={() => onHerbGarden({ kind: "plant", herbId: h.id })}
                          aria-label={`种下${h.name}，种子${h.seedCost}灵石，耗行动点${apCost("craft")}`}
                          className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                          {pendingKey === "herbgarden:plant" ? "…" : "种下"}
                        </button>
                        <button type="button" disabled={busy || !hg.atMarket || h.held <= 0} onClick={() => onHerbGarden({ kind: "sell", herbId: h.id })}
                          aria-label={`在坊市卖出全部${h.name}，每株${h.sellQuote}灵石`}
                          className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">
                          卖出全部
                        </button>
                        <button type="button" disabled={busy || h.held <= 0 || apShort("craft")} onClick={() => onHerbGarden({ kind: "refine", herbId: h.id })}
                          aria-label={`用一株${h.name}自用炼丹，成则得${h.pillName}`}
                          className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">
                          炼成{h.pillName}
                        </button>
                      </div>
                    ))}
                  </div>
                  {hg.plots.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {hg.plots.map((p) => (
                        <div key={p.index} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🌱 {p.name}</span>
                          <span className="text-[var(--dim)]">{p.mature ? "已成熟，药香正浓" : `还差 ${p.monthsLeft} 个月成熟`}</span>
                          {p.mature ? (
                            <button type="button" disabled={busy || !hg.atFields} onClick={() => onHerbGarden({ kind: "harvest", plotIndex: p.index })}
                              aria-label={`收获${p.name}`}
                              className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">收获</button>
                          ) : (
                            <button type="button" disabled={busy || !hg.bottle.owned || hg.bottle.aura <= 0} onClick={() => onHerbGarden({ kind: "ripen", plotIndex: p.index })}
                              aria-label={`用掌天瓶催熟${p.name}，耗灵气1点、催熟${hg.bottle.ripenMonthsPerAura}个月`}
                              className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">掌天瓶催熟</button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="mt-2 text-[11px] text-[var(--dim)]">
                    掌天瓶：{hg.bottle.owned
                      ? <>已入手 · 灵气 {hg.bottle.aura}/{hg.bottle.auraMax}（每 {hg.bottle.regenMonths} 月自回 1 点，耗 1 点催熟 {hg.bottle.ripenMonthsPerAura} 个月）</>
                      : <>未入手 · 坊市宝行限量 {hg.bottle.price} 灵石一口（每世一口）</>}
                    {!hg.bottle.owned && (
                      <button type="button" disabled={busy || !hg.atMarket} onClick={() => onHerbGarden({ kind: "buyBottle" })}
                        aria-label={`在坊市宝行买掌天瓶，${hg.bottle.price}灵石`}
                        className="ml-2 rounded-full bg-[var(--gold)] px-3 py-1 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">买掌天瓶</button>
                    )}
                  </p>
                  <div className="mt-2 border-t border-[var(--border)] pt-2">
                    <p className="font-bold text-[var(--dim)]">家族收集任务 · 本世声望 {hg.family.rep} · 已办妥 {hg.family.completed} 桩{hg.atFields ? "" : "（接/交须去百草灵田）"}</p>
                    {hg.family.active ? (
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-song text-sm font-bold">{hg.family.active.title}</span>
                        <span className="text-[var(--dim)]">需{hg.family.active.herbName} ×{hg.family.active.count}（行囊 {hg.family.active.held}）· 余 {hg.family.active.monthsLeft} 月</span>
                        <button type="button" disabled={busy || !hg.atFields || hg.family.active.held < hg.family.active.count} onClick={() => onHerbGarden({ kind: "famClaim" })}
                          aria-label={`交齐家族任务${hg.family.active.title}`}
                          className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">交齐领赏</button>
                      </div>
                    ) : hg.family.offered.map((t) => (
                      <div key={t.id} className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-song text-sm font-bold">{t.title}</span>
                        <span className="text-[var(--dim)]">{t.desc}（{t.herbName} ×{t.count} · 限 {t.deadlineMonths} 月 · 灵石 +{t.stones} · 声望 +{t.rep}）</span>
                        <button type="button" disabled={busy || !hg.atFields} onClick={() => onHerbGarden({ kind: "famAccept", taskId: t.id })}
                          aria-label={`接取家族任务${t.title}`}
                          className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">接取</button>
                      </div>
                    ))}
                    {!hg.family.active && hg.family.offered.length === 0 && <p className="mt-1 text-[11px] text-[var(--dim)]">榜上的家族任务都办妥了——这一世，族里再无催要。</p>}
                  </div>
                </div>

                {/* 第 41 批产业经营：灵田经营（U-274）/ 灵鱼养殖
                    （U-275）/ 商铺经营（U-276）/ 矿脉（U-277）/
                    产业链轮换（U-278）/ 加工链（U-286）/ 采集链
                    （U-288）。数值全部服务端按 economy-assets.json
                    整形下发（state.economyAssets），此处只展示与发
                    动作；地点/资源拦截由服务端记明示日志。 */}
                {(() => {
                  const ea = state.economyAssets;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">产业经营 · 灵田 / 灵鱼 / 商铺 / 矿脉（四链轮换：连营同一条链收益递减，换一条链经营一轮即回满）</p>
                      <p className="mt-1 text-[var(--dim)]">
                        轮换系数：{ea.rotation.map((r) => `${r.name} ${r.multPct}%${r.streak > 0 ? `（连营 ${r.streak}）` : ""}`).join(" · ")}
                      </p>
                      <div className="mt-2 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🚜 灵田经营 {ea.farm.level} 级</span>
                          <span className="text-[var(--dim)]">{ea.farm.level > 0 ? `收获产量 +${ea.farm.yieldPct}% × 轮换 ${ea.farm.multPct}% · 地块上限 +${ea.farm.extraPlots}` : "尚未开垦经营：灵田还只是副职零活"}（种/收在上方药圃，须身在百草灵田）</span>
                          {ea.farm.nextCost > 0 && <button type="button" disabled={busy || apShort("craft") || !hg.atFields} onClick={() => onEconomyAssets({ kind: "farmUpgrade" })} aria-label={`开垦升级灵田经营到 ${ea.farm.level + 1} 级，${ea.farm.nextCost} 灵石，须身在百草灵田，耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "economyassets:farmUpgrade:" ? "…" : `开垦升级 · ${ea.farm.nextCost} 灵石`}</button>}
                          {ea.farm.level < ea.farm.highTierFarmLevel && <span className="text-[11px] text-[var(--dim)]">经营到 {ea.farm.highTierFarmLevel} 级可种 {ea.farm.highTier} 品灵植</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🐟 灵鱼养殖</span>
                          <span className="text-[var(--dim)]">{ea.fish.pondCount > 0 ? `塘里 ${ea.fish.pondCount} 尾${ea.fish.pondMonthsLeft > 0 ? ` · 还差 ${ea.fish.pondMonthsLeft} 个月长成` : " · 已长成可收"}` : `未投苗（一塘 ${ea.fish.fryCount} 尾 · 养 ${ea.fish.cycleMonths} 个月 · 收塘有病害减产之险）`} · 行囊灵鱼 {ea.fish.spiritFish} 尾 · 售价 {ea.fish.sellPerFish} 灵石/尾 × 轮换 {ea.fish.multPct}%（投/收须去飞瀑灵潭）</span>
                          {ea.fish.pondCount === 0 && <button type="button" disabled={busy || apShort("craft") || !ea.fish.atFalls} onClick={() => onEconomyAssets({ kind: "fishStock" })} aria-label={`在飞瀑灵潭投放灵鱼苗一塘，${ea.fish.fryCost} 灵石，耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "economyassets:fishStock:" ? "…" : `投苗 · ${ea.fish.fryCost} 灵石`}</button>}
                          {ea.fish.pondCount > 0 && ea.fish.pondMonthsLeft <= 0 && <button type="button" disabled={busy || apShort("craft") || !ea.fish.atFalls} onClick={() => onEconomyAssets({ kind: "fishHarvest" })} aria-label={`在飞瀑灵潭收获这一塘灵鱼，耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "economyassets:fishHarvest:" ? "…" : "收塘"}</button>}
                          {ea.fish.spiritFish > 0 && <button type="button" disabled={busy || !hg.atMarket} onClick={() => onEconomyAssets({ kind: "sellFish" })} aria-label={`在坊市卖出全部 ${ea.fish.spiritFish} 尾灵鱼`} className={btn}>卖灵鱼</button>}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🏪 商铺 {ea.shop.level > 0 ? `${ea.shop.level} 级` : "未开店"}</span>
                          <span className="text-[var(--dim)]">{ea.shop.level > 0 ? `月容量 ${ea.shop.capacity} 件 · 售价平价的 ${ea.shop.pricePct}% · 维护费 ${ea.shop.upkeep} 灵石/月 · 架上 ${ea.shop.stockUnits} 件（月结自动售出，须在坊市上架/取回）` : "在临渊坊市盘间铺子，上架自产灵草/丹药按月溢价售出"}</span>
                          {ea.shop.nextCost > 0 && <button type="button" disabled={busy || apShort("craft") || !ea.shop.atMarket} onClick={() => onEconomyAssets({ kind: "shopUpgrade" })} aria-label={`${ea.shop.level === 0 ? "在临渊坊市开店" : `商铺升到 ${ea.shop.level + 1} 级`}，${ea.shop.nextCost} 灵石，耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "economyassets:shopUpgrade:" ? "…" : `${ea.shop.level === 0 ? "开店" : "扩店"} · ${ea.shop.nextCost} 灵石`}</button>}
                          {ea.shop.level > 0 && ea.shop.stockUnits > 0 && <button type="button" disabled={busy || !ea.shop.atMarket} onClick={() => onEconomyAssets({ kind: "shopRetrieve" })} aria-label="取回商铺架上的全部货物回行囊" className={btn}>取回全部货物</button>}
                        </div>
                        {ea.shop.level > 0 && (
                          <div className="space-y-1 pl-1">
                            {ea.shop.stock.map((s) => (
                              <div key={`${s.kind}:${s.id}`} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span>{s.name}</span>
                                <span className="text-[var(--dim)]">架上 {s.count} · 行囊 {s.held} · 铺售价 {s.unitPrice} 灵石</span>
                                <button type="button" disabled={busy || !ea.shop.atMarket || s.held <= 0} onClick={() => onEconomyAssets({ kind: "shopStock", itemKind: s.kind as "herb" | "pill", itemId: s.id })} aria-label={`把行囊里的${s.name}全部上架商铺`} className={btn}>全部上架</button>
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">⛏️ 矿脉</span>
                          <span className="text-[var(--dim)]">{ea.mine.active ? `在产 · 枯竭进度 ${ea.mine.depletion}% · ${ea.mine.monthlyText} × 轮换 ${ea.mine.multPct}%（按月结算，不必亲临）` : `未持有：${ea.mine.monthlyText}，按月结算、会枯竭（购脉须去蛮荒野地）`}</span>
                          {!ea.mine.active && <button type="button" disabled={busy || apShort("craft") || !ea.mine.atWilds} onClick={() => onEconomyAssets({ kind: "mineBuy" })} aria-label={`在蛮荒野地购得一条矿脉，${ea.mine.buyCost} 灵石，耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "economyassets:mineBuy:" ? "…" : `购脉 · ${ea.mine.buyCost} 灵石`}</button>}
                        </div>
                      </div>
                      <div className="mt-2 border-t border-[var(--border)] pt-2">
                        <p className="font-bold text-[var(--dim)]">加工坊 · 生产 → 加工 → 经商（成品去坊市卖）</p>
                        <div className="mt-1 space-y-1.5">
                          {ea.crafting.recipes.map((r) => (
                            <div key={r.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="font-song text-sm font-bold">{r.name}</span>
                              <span className="text-[var(--dim)]">{r.desc}（原料 {r.inputText} · 现有原料 {r.inputHeld} · 成品 {r.held} 份 · 售价 {r.sellPrice} 灵石/份）</span>
                              <button type="button" disabled={busy || apShort("craft") || !r.canMake} onClick={() => onEconomyAssets({ kind: "process", recipeId: r.id })} aria-label={r.canMake ? `加工一份${r.name}，耗行动点 ${apCost("craft")}` : `加工${r.name}不可用：${r.blockText}`} className={btnMain}>{pendingKey === `economyassets:process:${r.id}` ? "…" : "加工一份"}</button>
                              {r.held > 0 && <button type="button" disabled={busy || !hg.atMarket} onClick={() => onEconomyAssets({ kind: "sellProcessed", recipeId: r.id })} aria-label={`在坊市卖出全部 ${r.held} 份${r.name}`} className={btn}>卖出全部</button>}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="mt-2 border-t border-[var(--border)] pt-2">
                        <p className="font-bold text-[var(--dim)]">采集 · 挖矿采药（亲手活计，与矿脉资产两回事）</p>
                        <p className="mt-1 text-[var(--dim)]">{ea.gather.atGatherLoc ? `正在${ea.gather.locName}：本地挖矿收益系数 ${ea.gather.minePct}% · 采药 ${ea.gather.herbPct}%（同地点同类采得越多系数越低，换地点回升）` : `采集地点：${ea.gather.locationNames}——去野外之地才能挖矿采药`}</p>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          <button type="button" disabled={busy || apShort("explore") || !ea.gather.atGatherLoc} onClick={() => onEconomyAssets({ kind: "gatherMine" })} aria-label={`在野外挖矿得灵石（偶得矿石），耗行动点 ${apCost("explore")}`} className={btnMain}>{pendingKey === "economyassets:gatherMine:" ? "…" : "⛏️ 挖矿"}</button>
                          <button type="button" disabled={busy || apShort("explore") || !ea.gather.atGatherLoc} onClick={() => onEconomyAssets({ kind: "gatherHerb" })} aria-label={`在野外采药得灵草，耗行动点 ${apCost("explore")}`} className={btnMain}>{pendingKey === "economyassets:gatherHerb:" ? "…" : "🌿 采药"}</button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 42 批洞府经营：灵脉分层（U-279）/ 独立空间
                    （U-280）/ 资源转化（U-281）/ 产材料与聚灵阵
                    成长加速（U-282）/ 离线修为（U-283）。数值全
                    部服务端按 cave-realm.json 整形下发
                    （state.caveRealm），此处只展示与发动作；地
                    点/资源拦截由服务端记明示日志。 */}
                {(() => {
                  const cr = state.caveRealm;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">洞府经营 · 灵脉 / 空间 / 转化（经营动作须身在听涛洞府）</p>
                      <div className="mt-2 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🏯 灵脉 {cr.vein.level > 0 ? `第 ${cr.vein.level} 层「${cr.vein.name}」` : "未引"}</span>
                          <span className="text-[var(--dim)]">{cr.vein.level > 0 ? `在洞府修炼 +${cr.vein.cultPct}%（入洞天福地乘区）` : "引一条灵脉进洞府，在洞府修炼才有加成"} · 当前空间下可升至 {cr.vein.capTier} 层</span>
                          {!cr.vein.maxed && !cr.vein.capBlocked && <button type="button" disabled={busy || apShort("craft") || !cr.atCave} onClick={() => onCaveRealm({ kind: "veinUpgrade" })} aria-label={`在听涛洞府引灵脉升至第 ${cr.vein.level + 1} 层${cr.vein.nextName}，${cr.vein.nextCost} 灵石与${cr.vein.nextOreText}（持有 ${cr.vein.nextOreHeld}），耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "caverealm:veinUpgrade::" ? "…" : `引「${cr.vein.nextName}」· ${cr.vein.nextCost} 灵石 + ${cr.vein.nextOreText}`}</button>}
                          {cr.vein.capBlocked && <span className="text-[11px] text-[var(--dim)]">再升一层须先扩建独立空间</span>}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🌌 独立空间 {cr.space.level > 0 ? `${cr.space.level} 级「${cr.space.name}」` : "未开辟"}</span>
                          <span className="text-[var(--dim)]">产材料量 +{cr.space.yieldBonusPct}% · 离线修为封顶 {cr.offline.capHours} 小时 · 灵脉上限 {cr.vein.capTier} 层</span>
                          {!cr.space.maxed && <button type="button" disabled={busy || apShort("craft") || !cr.atCave} onClick={() => onCaveRealm({ kind: "spaceExpand" })} aria-label={`在听涛洞府扩建独立空间至 ${cr.space.level + 1} 级${cr.space.nextName}，${cr.space.nextCost} 灵石与${cr.space.nextOreText}（持有 ${cr.space.nextOreHeld}），耗行动点 ${apCost("craft")}`} className={btnMain}>{pendingKey === "caverealm:spaceExpand::" ? "…" : `扩建「${cr.space.nextName}」· ${cr.space.nextCost} 灵石 + ${cr.space.nextOreText}`}</button>}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🔥 转化炉</span>
                          {cr.convert.active
                            ? <span className="text-[var(--dim)]">在炼：{cr.convert.itemText} → {cr.convert.toKind === "stones" ? "灵石" : "修为"} {cr.convert.amount}{cr.convert.monthsLeft > 0 ? ` · 还差 ${cr.convert.monthsLeft} 个月炼成` : " · 已炼成可收取"}</span>
                            : <span className="text-[var(--dim)]">空炉：投矿石/宝骨炼 {cr.convert.cycleMonths} 个月，二选一出灵石或修为（转化率 {cr.convert.ratePct}% · 单炉至多 {cr.convert.maxItems} 件）</span>}
                          {cr.convert.active && cr.convert.monthsLeft <= 0 && <button type="button" disabled={busy || !cr.atCave} onClick={() => onCaveRealm({ kind: "convertCollect" })} aria-label="回听涛洞府收取转化炉的产出" className={btnMain}>{pendingKey === "caverealm:convertCollect::" ? "…" : "收取产出"}</button>}
                        </div>
                        {!cr.convert.active && (
                          <div className="space-y-1 pl-1">
                            {cr.convert.items.filter((i) => i.held > 0).map((i) => (
                              <div key={i.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span>{i.name}{i.kind === "bone" ? "（宝骨）" : ""}</span>
                                <span className="text-[var(--dim)]">持有 {i.held} · 每件炼灵石 {i.stonesPer} / 炼修为 {i.cultPer}</span>
                                <button type="button" disabled={busy || apShort("craft") || !cr.atCave} onClick={() => onCaveRealm({ kind: "convertStart", itemId: i.id, count: 1, toKind: "stones" })} aria-label={`把 1 件${i.name}投入转化炉炼灵石，耗行动点 ${apCost("craft")}，须身在听涛洞府`} className={btn}>投 1 件炼灵石</button>
                                <button type="button" disabled={busy || apShort("craft") || !cr.atCave} onClick={() => onCaveRealm({ kind: "convertStart", itemId: i.id, count: 1, toKind: "cult" })} aria-label={`把 1 件${i.name}投入转化炉炼修为，耗行动点 ${apCost("craft")}，须身在听涛洞府`} className={btn}>投 1 件炼修为</button>
                                {i.held > 1 && <button type="button" disabled={busy || apShort("craft") || !cr.atCave} onClick={() => onCaveRealm({ kind: "convertStart", itemId: i.id, count: Math.min(i.held, cr.convert.maxItems), toKind: "stones" })} aria-label={`把至多 ${cr.convert.maxItems} 件${i.name}投入转化炉炼灵石，耗行动点 ${apCost("craft")}，须身在听涛洞府`} className={btn}>整批炼灵石</button>}
                              </div>
                            ))}
                            {cr.convert.items.every((i) => i.held <= 0) && <p className="text-[11px] text-[var(--dim)]">行囊里暂无可转化的矿石/宝骨——挖矿、探索与猎杀遗种都能攒下。</p>}
                          </div>
                        )}
                        <p className="text-[var(--dim)]">🏯 洞府产出：{cr.produce.active ? `${cr.produce.text} · 下批约 ${cr.produce.monthsLeft} 个月后` : "聚灵阵升起或引灵脉后，洞府按周期自产材料"} · 聚灵阵成长加速：在洞府参悟功法涨幅 +{cr.produce.arrayGrowthPct}% · 离线修为：{cr.offline.text}</p>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 43 批交易钱庄赌坊：交易坊（U-291）/ 万宝楼
                    拍卖（U-292）/ 市井摆摊（U-293）/ 钱庄活期
                    定期转账（U-294/U-295/U-296）/ 赌坊（U-297）/
                    赌石切源（U-298）/ 集市议价（U-299）/ 跨界以
                    物易物（U-300）。数值全部服务端按 trade-bank
                    .json 整形下发（state.tradeBank），此处只展示
                    与发动作；地点/资源拦截由服务端记明示日志。 */}
                {(() => {
                  const tk = state.tradeBank;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  const inputCls = "w-20 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1";
                  const amt = (k: string) => { const v = parseInt(tradeAmount[k] ?? "", 10); return Number.isFinite(v) && v > 0 ? v : 0; };
                  const setAmt = (k: string) => (e: { target: { value: string } }) => setTradeAmount((s) => ({ ...s, [k]: e.target.value }));
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">交易 · 钱庄 · 赌坊（坊市诸行皆在临渊坊市办）{tk.atMarket ? "" : " · 你现在不在坊市"}</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <p className="font-song text-sm font-bold">🏪 交易坊（挂 {tk.hall.count}/{tk.hall.max} · 成交扣 {tk.hall.feePct}% · {tk.hall.shelfMonths} 个月下架）与 🧺 摆摊（无手续费 · 卖得慢）</p>
                          {tk.listings.map((l) => (
                            <div key={l.id} className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                              <span>{l.kind === "hall" ? "🏪" : "🧺"} {l.name}</span>
                              <span className="text-[var(--dim)]">定价 {l.price}（参考价 {l.refValue}）{l.kind === "hall" ? ` · 约 ${l.monthsLeft} 个月后下架` : " · 不下架"}</span>
                              <button type="button" disabled={busy} onClick={() => onTradeBank({ kind: "unlist", listingId: l.id })} aria-label={`撤下挂单${l.name}退回行囊`} className={btn}>撤下</button>
                            </div>
                          ))}
                          {tk.items.filter((i) => i.held > 0).map((i) => {
                            const key = `${i.itemKind}:${i.itemId}`;
                            const pv = parseInt(tradePrice[key] ?? "", 10);
                            const price = Number.isFinite(pv) && pv > 0 ? pv : i.refValue;
                            return (
                              <div key={key} className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                                <span>{i.name}</span>
                                <span className="text-[var(--dim)]">持有 {i.held} · 参考价 {i.refValue}</span>
                                <input type="number" {...FIELDS.tradeBank.price} value={tradePrice[key] ?? ""} placeholder={String(i.refValue)} onChange={(e) => setTradePrice((s) => ({ ...s, [key]: e.target.value }))} aria-label={`${i.name}的挂单定价（灵石）`} className={inputCls} />
                                <button type="button" disabled={busy || !tk.atMarket} onClick={() => onTradeBank({ kind: "list", venue: "hall", itemKind: i.itemKind, itemId: i.itemId, price })} aria-label={`把一件${i.name}以 ${price} 灵石挂上交易坊，须身在临渊坊市`} className={btnMain}>{pendingKey === `tradebank:list:${i.itemId}:hall` ? "…" : "挂交易坊"}</button>
                                <button type="button" disabled={busy || !tk.atMarket} onClick={() => onTradeBank({ kind: "list", venue: "stall", itemKind: i.itemKind, itemId: i.itemId, price })} aria-label={`把一件${i.name}以 ${price} 灵石摆上市井摊，须身在临渊坊市`} className={btn}>{pendingKey === `tradebank:list:${i.itemId}:stall` ? "…" : "摆摊"}</button>
                                {(i.itemKind === "herb" || i.itemKind === "ore") && <button type="button" disabled={busy || !tk.atMarket || tk.haggle.angryMonthsLeft > 0} onClick={() => onTradeBank({ kind: "haggleSell", itemKind: i.itemKind, itemId: i.itemId })} aria-label={`在集市议价卖出一件${i.name}，须身在临渊坊市`} className={btn}>{pendingKey === `tradebank:haggleSell:${i.itemId}:` ? "…" : "议价卖出"}</button>}
                              </div>
                            );
                          })}
                          {tk.items.every((i) => i.held <= 0) && <p className="pl-1 text-[11px] text-[var(--dim)]">行囊里暂无可交易的东西。</p>}
                          <p className="pl-1 text-[11px] text-[var(--dim)]">议价（灵草/矿石宝骨）：判定 d150+{tk.haggle.bonus} ≥ {tk.haggle.dc} 按 {tk.haggle.successPct}% 抬价、否则按 {tk.haggle.failPct}% 低价成交且商人惹恼到次月{tk.haggle.angryMonthsLeft > 0 ? `（商人正恼着，约 ${tk.haggle.angryMonthsLeft} 个月后消气）` : ""}。</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🔨 万宝楼拍卖</span>
                          <span className="text-[var(--dim)]">本期拍品 {tk.auction.itemText} · 起拍 {tk.auction.startPrice} 灵石 · 约 {tk.auction.monthsLeft} 个月后落槌{tk.auction.myBid > 0 ? ` · 我的出价 ${tk.auction.myBid}（已冻结 ${tk.auction.myFrozen}）` : ""} · 成交手续费 {tk.auction.feePct}% 出价时预冻、落败全额解冻</span>
                          <input type="number" {...FIELDS.tradeBank.amount} value={tradeAmount["bid"] ?? ""} onChange={setAmt("bid")} aria-label="拍卖出价（灵石）" className={inputCls} />
                          <button type="button" disabled={busy || !tk.atMarket || amt("bid") < 1} onClick={() => onTradeBank({ kind: "bid", amount: amt("bid") })} aria-label={`在万宝楼拍卖出价 ${amt("bid")} 灵石，须身在临渊坊市`} className={btnMain}>{pendingKey?.startsWith("tradebank:bid:") ? "…" : "出价"}</button>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🏦 钱庄活期 {tk.bank.demand} 灵石</span>
                            <span className="text-[var(--dim)]">年利率 {tk.bank.demandPct}% · 随存随取</span>
                            <input type="number" {...FIELDS.tradeBank.amount} value={tradeAmount["bank"] ?? ""} onChange={setAmt("bank")} aria-label="活期存取金额（灵石）" className={inputCls} />
                            <button type="button" disabled={busy || !tk.atMarket || amt("bank") < 1} onClick={() => onTradeBank({ kind: "bankDeposit", amount: amt("bank") })} aria-label={`往钱庄活期存入 ${amt("bank")} 灵石，须身在临渊坊市`} className={btnMain}>存入</button>
                            <button type="button" disabled={busy || !tk.atMarket || amt("bank") < 1} onClick={() => onTradeBank({ kind: "bankWithdraw", amount: amt("bank") })} aria-label={`从钱庄活期取出 ${amt("bank")} 灵石，须身在临渊坊市`} className={btn}>取出</button>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            <span className="font-song font-bold">定期</span>
                            {tk.bank.fixedAmount > 0
                              ? <><span className="text-[var(--dim)]">{tk.bank.fixedAmount} 灵石 · {tk.bank.fixedYears} 年期 · 还差约 {tk.bank.fixedMonthsLeft} 个月到期（到期连本带利 {tk.bank.fixedMatureGain}）· 提前取按活期计息</span>
                                <button type="button" disabled={busy || !tk.atMarket} onClick={() => onTradeBank({ kind: "fixedWithdraw" })} aria-label="取出钱庄定期存单" className={btn}>取出定期</button></>
                              : <><span className="text-[var(--dim)]">单利年利率 {tk.bank.fixedPct}% · 期限 10–100 游戏年</span>
                                <input type="number" {...FIELDS.tradeBank.amount} value={tradeAmount["fixed"] ?? ""} onChange={setAmt("fixed")} aria-label="定期存入金额（灵石）" className={inputCls} />
                                <input type="number" {...FIELDS.tradeBank.years} value={tradeAmount["fixedYears"] ?? ""} onChange={setAmt("fixedYears")} aria-label="定期期限（游戏年）" className={inputCls} />
                                <button type="button" disabled={busy || !tk.atMarket || amt("fixed") < 1 || amt("fixedYears") < 1} onClick={() => onTradeBank({ kind: "fixedDeposit", amount: amt("fixed"), years: amt("fixedYears") })} aria-label={`存入定期 ${amt("fixed")} 灵石、${amt("fixedYears")} 年期，须身在临渊坊市`} className={btnMain}>存定期</button></>}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            <span className="font-song font-bold">转账</span>
                            <span className="text-[var(--dim)]">单笔上限 {tk.bank.transferCap} · 手续费 {tk.bank.transferFeePct}% · 家族声望 {tk.bank.familyRep}</span>
                            <input type="number" {...FIELDS.tradeBank.amount} value={tradeAmount["transfer"] ?? ""} onChange={setAmt("transfer")} aria-label="转账金额（灵石）" className={inputCls} />
                            <button type="button" disabled={busy || !tk.atMarket || amt("transfer") < 1} onClick={() => onTradeBank({ kind: "transfer", targetKind: "family", amount: amt("transfer") })} aria-label={`给家里转账 ${amt("transfer")} 灵石`} className={btn}>给家里</button>
                            {tk.bank.hasSect && <button type="button" disabled={busy || !tk.atMarket || amt("transfer") < 1} onClick={() => onTradeBank({ kind: "transfer", targetKind: "sect", amount: amt("transfer") })} aria-label={`往宗门公账转账 ${amt("transfer")} 灵石折贡献`} className={btn}>给宗门</button>}
                            {tk.bank.npcs.map((n) => (
                              <button key={n.npcId} type="button" disabled={busy || !tk.atMarket || amt("transfer") < 1} onClick={() => onTradeBank({ kind: "transfer", targetKind: "npc", npcId: n.npcId, amount: amt("transfer") })} aria-label={`给${n.name}转账 ${amt("transfer")} 灵石`} className={btn}>给{n.name}</button>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🎲 赌坊 · 本月「{tk.gamble.gameName}」</span>
                          <span className="text-[var(--dim)]">胜率 {tk.gamble.winPct}% · 赔付 {tk.gamble.payoutPct}% · 注码 {tk.gamble.minBet}–{tk.gamble.maxBet} · 本月已下注 {tk.gamble.monthBet}/{tk.gamble.monthCap}（赌局按月轮换）</span>
                          <input type="number" {...FIELDS.tradeBank.amount} value={tradeAmount["gamble"] ?? ""} onChange={setAmt("gamble")} aria-label="赌坊下注额（灵石）" className={inputCls} />
                          <button type="button" disabled={busy || !tk.atMarket || amt("gamble") < 1} onClick={() => onTradeBank({ kind: "gambleBet", amount: amt("gamble") })} aria-label={`在赌坊押 ${amt("gamble")} 灵石玩${tk.gamble.gameName}，须身在临渊坊市`} className={btnMain}>{pendingKey?.startsWith("tradebank:gambleBet:") ? "…" : "下注"}</button>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🪨 赌石切源</span>
                          <span className="text-[var(--dim)]">鉴别加成 +{tk.gstone.identifyBonus} · d150 ≥{tk.gstone.commonDc} 出普通源、≥{tk.gstone.rareDc} 出珍稀源</span>
                          {tk.gstone.stones.map((s) => (
                            <button key={s.id} type="button" disabled={busy || !tk.atMarket} onClick={() => onTradeBank({ kind: "gstoneBuy", stoneId: s.id })} aria-label={`买${s.name}并切源，${s.price} 灵石，须身在临渊坊市`} className={btn}>{pendingKey === `tradebank:gstoneBuy:${s.id}:` ? "…" : `${s.name} · ${s.price}`}</button>
                          ))}
                        </div>
                        <div>
                          <p className="font-song text-sm font-bold">⚖️ 跨界以物易物（不走灵石 · 每方每月一易 · 易得越多价越好谈）</p>
                          {tk.barter.map((p) => (
                            <div key={p.id} className="mt-1 pl-1">
                              <span>{p.name}</span>
                              <span className="text-[var(--dim)]"> · 在{p.locName} · 已易 {p.trades} 回{p.canTrade ? "" : " · 本月已易过"}</span>
                              {p.offers.map((o) => (
                                <div key={o.idx} className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 pl-2">
                                  <span className="text-[var(--dim)]">{o.giveText} → {o.getText}（所得随议价浮动 75%–150%）</span>
                                  <button type="button" disabled={busy || !p.atLoc || !p.canTrade || !o.canAfford} onClick={() => onTradeBank({ kind: "barter", partyId: p.id, offerIdx: o.idx })} aria-label={`与${p.name}以物易物：出${o.giveText}换${o.getText}，须身在${p.locName}`} className={btn}>{pendingKey === `tradebank:barter:${p.id}:` ? "…" : "易物"}</button>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 44 批坊市经营与经济尾段：黑河坊经营
                    （U-301）/ 休息点兑换（U-307）/ 宗门贡献
                    兑换（U-308）/ 贸易外交（U-313）/ 月度预
                    算（U-314）/ 转生资本（U-320）/ 轮回标价
                    （U-319）。数值全部服务端按 market-hall
                    .json 整形下发（state.marketHall），此处只
                    展示与发动作；拦截由服务端记明示日志。 */}
                {(() => {
                  const mh = state.marketHall;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  const inputCls = "w-20 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1";
                  const amt = (k: string) => { const v = parseInt(hallAmount[k] ?? "", 10); return Number.isFinite(v) && v > 0 ? v : 0; };
                  const setAmt = (k: string) => (e: { target: { value: string } }) => setHallAmount((s) => ({ ...s, [k]: e.target.value }));
                  const pct = (k: string, fallback: number) => { const v = parseInt(budgetPct[k] ?? "", 10); return Number.isFinite(v) && v >= 0 ? v : fallback; };
                  const setPct = (k: string) => (e: { target: { value: string } }) => setBudgetPct((s) => ({ ...s, [k]: e.target.value }));
                  const alloc = mh.budget.alloc;
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">坊市经营 · 黑河坊与经济尾段（宗门声望 {mh.prestige}）</p>
                      <div className="mt-2 space-y-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🏘️ 黑河坊{mh.hall.level > 0 ? ` ${mh.hall.level} 级` : "（未建）"}</span>
                          {mh.hall.level > 0
                            ? <span className="text-[var(--dim)]">摊位 {mh.hall.stalls} 个 · 月租约 {mh.hall.rentPerMonth} 灵石（声望越高摊位越多）</span>
                            : <span className="text-[var(--dim)]">在临渊坊市建坊收租，租金与摊位随宗门声望浮动</span>}
                          {mh.hall.nextCost > 0 && <button type="button" disabled={busy || !mh.atMarket} onClick={() => onMarketHall({ kind: "hallBuild" })} aria-label={`${mh.hall.level > 0 ? "扩建" : "建立"}黑河坊至 ${mh.hall.level + 1} 级，${mh.hall.nextCost} 灵石，须身在临渊坊市`} className={btnMain}>{pendingKey?.startsWith("markethall:hallBuild:") ? "…" : `${mh.hall.level > 0 ? "扩建" : "建坊"} · ${mh.hall.nextCost} 灵石`}</button>}
                          {mh.hall.level >= mh.hall.maxLevel && mh.hall.level > 0 && <span className="text-[var(--dim)]">已满级</span>}
                        </div>
                        <div>
                          <p className="font-song text-sm font-bold">♨️ 休息点兑换（此地比率 {mh.exchange.ratePct}% · 比率按地点浮动）</p>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {mh.exchange.packs.map((p) => (
                              <button key={p.id} type="button" disabled={busy} onClick={() => onMarketHall({ kind: "exchange", packId: p.id })} aria-label={`在休息点兑换${p.name}：${p.desc}`} className={btn}>{pendingKey === `markethall:exchange:${p.id}` ? "…" : `${p.name}（${p.desc}）`}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="font-song text-sm font-bold">📜 宗门贡献兑换（丹方 · 炼器方）{mh.hasSect ? "" : " · 未入宗门"}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {mh.recipes.map((r) => (
                              <button key={r.id} type="button" disabled={busy || !mh.hasSect} onClick={() => onMarketHall({ kind: "recipeBuy", itemId: r.id })} aria-label={`以宗门贡献 ${r.contribCost} 兑换${r.name}：${r.effectText}，须已入宗门`} className={btn}>{pendingKey === `markethall:recipeBuy:${r.id}` ? "…" : `${r.name} · 贡献 ${r.contribCost}（${r.effectText}）`}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🤝 贸易外交（灵石换影响力）</span>
                            <span className="text-[var(--dim)]">情报存量 {mh.diplomacy.intel}</span>
                            <input type="number" {...FIELDS.marketHall.amount} value={hallAmount["diplo"] ?? ""} onChange={setAmt("diplo")} aria-label="外交周旋投入灵石" className={inputCls} />
                            <button type="button" disabled={busy || !mh.hasSect || amt("diplo") < 1} onClick={() => onMarketHall({ kind: "diplomacyInfluence", amount: amt("diplo") })} aria-label={`以 ${amt("diplo")} 灵石经商结盟扩大宗门影响力：每 ${mh.diplomacy.influenceStones} 灵石宗门声望加 ${mh.diplomacy.influenceGain}，须已入宗门`} className={btnMain}>换影响力（每 {mh.diplomacy.influenceStones} 石 → 声望 +{mh.diplomacy.influenceGain}）</button>
                            <button type="button" disabled={busy || !mh.hasSect || amt("diplo") < 1} onClick={() => onMarketHall({ kind: "diplomacySupport", amount: amt("diplo") })} aria-label={`以 ${amt("diplo")} 灵石在门内周旋换支持：每 ${mh.diplomacy.supportStones} 灵石折宗门贡献 ${mh.diplomacy.supportContrib}，须已入宗门`} className={btn}>换支持（每 {mh.diplomacy.supportStones} 石 → 贡献 +{mh.diplomacy.supportContrib}）</button>
                            <button type="button" disabled={busy || !mh.atMarket} onClick={() => onMarketHall({ kind: "diplomacyIntel" })} aria-label={`在临渊坊市花 ${mh.diplomacy.intelCost} 灵石买一条情报`} className={btn}>买情报 · {mh.diplomacy.intelCost} 灵石</button>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">📊 宗门月度预算（每月至多拨 {mh.budget.monthlyCap} 灵石）</span>
                            <span className="text-[var(--dim)]">{alloc ? `现行：修炼 ${alloc.cult}% / 弟子 ${alloc.disciple}% / 洞府 ${alloc.cave}%` : "尚未立账"}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            <label>修炼 <input type="number" {...FIELDS.marketHall.cultPct} value={budgetPct["cult"] ?? String(alloc?.cult ?? 40)} onChange={setPct("cult")} aria-label="预算修炼占比（百分比）" className={inputCls} /></label>
                            <label>弟子 <input type="number" {...FIELDS.marketHall.disciplePct} value={budgetPct["disc"] ?? String(alloc?.disciple ?? 30)} onChange={setPct("disc")} aria-label="预算培养弟子占比（百分比）" className={inputCls} /></label>
                            <label>洞府 <input type="number" {...FIELDS.marketHall.cavePct} value={budgetPct["cave"] ?? String(alloc?.cave ?? 30)} onChange={setPct("cave")} aria-label="预算扩建洞府占比（百分比）" className={inputCls} /></label>
                            <button type="button" disabled={busy || !mh.hasSect} onClick={() => onMarketHall({ kind: "budgetSet", cultPct: pct("cult", alloc?.cult ?? 40), disciplePct: pct("disc", alloc?.disciple ?? 30), cavePct: pct("cave", alloc?.cave ?? 30) })} aria-label="按所填三向占比设定宗门月度预算，三向须凑满 100，须已入宗门" className={btnMain}>立账</button>
                            {alloc && <button type="button" disabled={busy || !mh.hasSect} onClick={() => onMarketHall({ kind: "budgetSet", cultPct: 0, disciplePct: 0, cavePct: 0 })} aria-label="撤下宗门月度预算分配，月结不再自动拨付" className={btn}>撤下预算</button>}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">💰 转生资本 {mh.capital.fund} / {mh.capital.target}</span>
                          <span className="text-[var(--dim)]">跨世不清零 · 攒满兑传承点 +{mh.capital.legacyReward} · 轮回标价 {mh.fee} 灵石（自新世起始灵石扣）</span>
                          <input type="number" {...FIELDS.marketHall.amount} value={hallAmount["capital"] ?? ""} onChange={setAmt("capital")} aria-label="存入转生资本的灵石数" className={inputCls} />
                          <button type="button" disabled={busy || amt("capital") < 1} onClick={() => onMarketHall({ kind: "capitalDeposit", amount: amt("capital") })} aria-label={`把 ${amt("capital")} 灵石存入转生资本账，跨世不清零`} className={btnMain}>存入</button>
                          <button type="button" disabled={busy || mh.capital.fund < mh.capital.target} onClick={() => onMarketHall({ kind: "capitalRedeem" })} aria-label={`转生资本攒满 ${mh.capital.target} 后兑换传承点 ${mh.capital.legacyReward}`} className={btn}>兑换传承点</button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 45 批副货币三件套与成就点：气运/国库
                    （U-315）/ 神位俸禄香火（U-316）/ 名望限
                    定池（U-317）/ 跌落开局（U-318）/ 成就点
                    （U-321）。数值全部服务端按 sub-currencies
                    .json 整形下发（state.subCurrencies），此处
                    只展示与发动作；拦截由服务端记明示日志。 */}
                {(() => {
                  const sub = state.subCurrencies;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  const inputCls = "w-20 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1";
                  const amt = (k: string) => { const v = parseInt(hallAmount[k] ?? "", 10); return Number.isFinite(v) && v > 0 ? v : 0; };
                  const setAmt = (k: string) => (e: { target: { value: string } }) => setHallAmount((s) => ({ ...s, [k]: e.target.value }));
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">副货币 · 气运 / 神位 / 名望（灵石之外的三本账）</p>
                      <div className="mt-2 space-y-2">
                        {sub.fallOpen.active && (
                          <p className="rounded bg-[var(--gold-soft)] px-2 py-1">🍂 <b>跌落开局</b>：上一世止步{sub.fallOpen.fromRealmName}境，这一世跌回凡尘、灵石从零赚起——打工工钱 ×{sub.fallOpen.wageMult}，直到挣下头一份工钱站稳脚跟。</p>
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🍀 仙朝气运 {sub.luck.balance}</span>
                            <span className="text-[var(--dim)]">靠斗法胜、突破、在宗月积攒；纳贡 {sub.luck.tributeStonesPerLuck} 灵石 → 1 点（本月还可纳 {sub.luck.tributeMonthLeft} 点）</span>
                            <input type="number" {...FIELDS.subCurrency.amount} value={hallAmount["tribute"] ?? ""} onChange={setAmt("tribute")} aria-label="纳贡投入灵石" className={inputCls} />
                            <button type="button" disabled={busy || amt("tribute") < sub.luck.tributeStonesPerLuck} onClick={() => onSubCurrency({ kind: "luckTribute", amount: amt("tribute") })} aria-label={`以 ${amt("tribute")} 灵石纳贡换仙朝气运，每 ${sub.luck.tributeStonesPerLuck} 灵石 1 点，本月限额余 ${sub.luck.tributeMonthLeft} 点`} className={btn}>纳贡</button>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {sub.luck.exchange.map((i) => (
                              <button key={i.id} type="button" disabled={busy || !i.affordable} onClick={() => onSubCurrency({ kind: "luckExchange", itemId: i.id })} aria-label={`以气运 ${i.cost} 在国库兑换${i.name}：${i.text}`} className={btn}>{pendingKey === `subcurrency:luckExchange:${i.id}` ? "…" : `${i.name} · 气运 ${i.cost}（${i.text}）`}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🏯 神位 · {sub.god.rankName}</span>
                            <span className="text-[var(--dim)]">{sub.god.rank > 0 ? `俸禄 ${sub.god.stipendStones} 灵石/月 · 香火 ${sub.god.incensePerMonth}/月 · 香火存量 ${sub.god.incense}` : "尚未受封——去云深寺受封，俸禄与香火按月发放（与宗门月俸两本账）"}</span>
                            {sub.god.next && <button type="button" disabled={busy || !sub.god.atTemple || !sub.god.next.realmOk || !sub.god.next.karmaOk} onClick={() => onSubCurrency({ kind: "godEnfeoff" })} aria-label={`${sub.god.rank > 0 ? "晋升" : "受封"}神位「${sub.god.next.name}」，须身在云深寺、境界达标且业力不低于 ${sub.god.next.minKarma}`} className={btnMain}>{pendingKey?.startsWith("subcurrency:godEnfeoff") ? "…" : `${sub.god.rank > 0 ? "晋升" : "受封"}「${sub.god.next.name}」${sub.god.atTemple ? "" : "（须去云深寺）"}`}</button>}
                            {!sub.god.next && sub.god.rank > 0 && <span className="text-[var(--dim)]">神位已至顶点</span>}
                          </div>
                          {sub.god.rank > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                              {sub.god.exchange.map((i) => (
                                <button key={i.id} type="button" disabled={busy || !i.affordable} onClick={() => onSubCurrency({ kind: "godExchange", itemId: i.id })} aria-label={`以香火 ${i.cost} 兑换${i.name}：${i.text}`} className={btn}>{pendingKey === `subcurrency:godExchange:${i.id}` ? "…" : `${i.name} · 香火 ${i.cost}（${i.text}）`}</button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🎭 名望 {sub.fame.balance}</span>
                            <span className="text-[var(--dim)]">靠斗法、打脸强敌、办妥委托与连环任务挣（本月已入 {sub.fame.monthGain}/{sub.fame.monthlyCap}）；兑换池是灵石商店没有的限定道具</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {sub.fame.exchange.map((i) => (
                              <button key={i.id} type="button" disabled={busy || !i.affordable} onClick={() => onSubCurrency({ kind: "fameExchange", itemId: i.id })} aria-label={`以名望 ${i.cost} 兑换${i.name}：${i.text}`} className={btn}>{pendingKey === `subcurrency:fameExchange:${i.id}` ? "…" : `${i.name} · 名望 ${i.cost}（${i.text}）`}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🏆 成就点 {sub.achievements.points}</span>
                            <span className="text-[var(--dim)]">本世已点亮 {sub.achievements.litCount}/{sub.achievements.total} 条 · 每 {sub.achievements.exchangeRate} 点换传承点 1 点</span>
                            <input type="number" {...FIELDS.subCurrency.amount} value={hallAmount["ach"] ?? ""} onChange={setAmt("ach")} aria-label="兑换传承点所用的成就点数" className={inputCls} />
                            <button type="button" disabled={busy || amt("ach") < sub.achievements.exchangeRate || amt("ach") > sub.achievements.points} onClick={() => onSubCurrency({ kind: "achExchange", amount: amt("ach") })} aria-label={`以 ${amt("ach")} 成就点兑换传承点，每 ${sub.achievements.exchangeRate} 点换 1 点`} className={btnMain}>兑换传承点</button>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1 pl-1">
                            {sub.achievements.list.map((a) => (
                              <span key={a.id} className={`rounded px-1.5 py-0.5 ${a.lit ? "bg-[var(--gold-soft)] font-bold" : "bg-[var(--surface2)] text-[var(--dim)]"}`} title={`${a.desc}（${a.progressText}）`}>{a.lit ? "🏆 " : ""}{a.name} · {a.points} 点{a.lit ? "" : `（${a.progressText}）`}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 46 批斗法构筑：丹田拼图（U-339）/ 流派
                    克制（U-334）/ 法宝套装（U-330）/ 境界招
                    式卡（U-336）/ 经脉内功（U-338）/ 道友助
                    战与组合技（U-335/U-337）/ 通天塔
                    （U-332）。数值全部服务端按 combat-build
                    .json 整形下发（state.combatBuild），此处
                    只展示与发动作；拦截由服务端记明示日志。 */}
                {(() => {
                  const bd = state.combatBuild;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">斗法构筑 · 丹田 / 流派 / 回合战术 / 套装 / 招式 / 经脉 / 助战 / 通天塔</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🧩 丹田 {bd.dantian.used}/{bd.dantian.capacity} 格</span>
                            <span className="text-[var(--dim)]">现行流派：{bd.dantian.school ? `${bd.dantian.school}派` : "无（未学功法）"}——格内功法组合定流派与套装件数；主修恒占丹田</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {bd.dantian.techs.map((t) => (
                              <button key={t.id} type="button" disabled={busy || t.isMain} onClick={() => onCombatBuild({ kind: "dantianSet", itemId: t.id })} aria-label={`${t.inDantian ? "将" : "把"}《${t.name}》${t.inDantian ? "自丹田卸下" : "装入丹田"}，${t.school}派，占 ${t.grids} 格${t.isMain ? "，主修功法恒占丹田不可卸" : ""}`} className={t.inDantian ? btnMain : btn}>{t.name}（{t.school}派 · {t.grids} 格{t.isMain ? " · 主修" : t.inDantian ? " · 已装" : ""}）</button>
                            ))}
                            {bd.dantian.techs.length === 0 && <span className="text-[var(--dim)]">本世还没学到功法——学了功法才能排布丹田。</span>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🔀 流派站位 · {bd.stance.current ? `${bd.stance.current}派` : "无"}</span>
                            <span className="text-[var(--dim)]">{bd.stance.beatsText}：克敌 +{bd.stance.counterBonus}、被克 −{bd.stance.counteredPenalty}；切换后下一场斗法正加成减半{bd.stance.switched ? "（已切换、待战）" : ""}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {["剑", "法", "体"].map((s) => (
                              <button key={s} type="button" disabled={busy || bd.stance.current === s} onClick={() => onCombatBuild({ kind: "stanceSet", itemId: s })} aria-label={`斗法站位切换为${s}派，切换后下一场斗法正加成减半`} className={bd.stance.current === s ? btnMain : btn}>{s}派</button>
                            ))}
                            <button type="button" disabled={busy || !bd.stance.current || bd.stance.current === bd.stance.natural} onClick={() => onCombatBuild({ kind: "stanceSet", itemId: "" })} aria-label="斗法站位改回随丹田的自然流派，切换后下一场斗法正加成减半" className={btn}>随丹田（{bd.stance.natural || "无"}派）</button>
                          </div>
                        </div>
                        {/* 第 67 批回合制斗法（U-329/U-341/U-616）：
                            战术选定（出招五行模式/固定加成/段间
                            调战术）+ 五行相生相克表 + 最近战报
                            摘要；逐回合战报在判定骰下方常驻区。 */}
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🌀 回合战术 · {bd.turns.tactics.find((t) => t.id === bd.turns.tacticId)?.name ?? "五行轮转"}</span>
                            <span className="text-[var(--dim)]">斗法已全面回合制：先赢 {bd.turns.roundsToWin} 回合或打空对方势池者胜，每回合耗灵力 {bd.turns.mpCostPerRound}；克制 +{bd.turns.counterBonus}、被克 −{bd.turns.counteredPenalty}、得生 +{bd.turns.feedBonus}、泄气 −{bd.turns.drainedPenalty}</span>
                          </div>
                          <p className="mt-0.5 pl-1 text-[var(--dim)]">五行：{bd.turns.elements.map((e) => `${e.name}克${e.beats}·${e.name}生${e.generates}`).join("；")}</p>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {bd.turns.tactics.map((t) => (
                              <button key={t.id} type="button" disabled={busy || t.active} onClick={() => onCombatBuild({ kind: "tacticSet", itemId: t.id })} aria-label={`回合制斗法战术改为「${t.name}」：${t.desc}（出手五行 ${t.elementText}、${t.flatText}、${t.adjustText}）`} className={t.active ? btnMain : btn}>{t.name}（{t.elementText} · {t.flatText}）</button>
                            ))}
                          </div>
                          <p className="mt-0.5 pl-1 text-[var(--dim)]">{bd.turns.tactics.find((t) => t.id === bd.turns.tacticId)?.desc ?? ""}段间暂停调战术：落后或吃克制亏时在第 3、5 回合前自动改走克制敌方惯用五行的路数（至多 2 次、调整后一回合招式未纯）。</p>
                          {bd.turns.lastBattle && (
                            <div className="mt-0.5 pl-1">
                              <p>最近战报：{bd.turns.lastBattle.summary}</p>
                              <div className="mt-1 space-y-1">
                                {bd.turns.lastBattle.rounds.map((r) => (
                                  <p key={r.round} className={`rounded-lg px-2 py-1 ${r.win ? "bg-[var(--accent-soft)]" : "bg-[var(--surface2)]"}`}>
                                    <b>第 {r.round} 回合</b>：你出 <b>{r.playerElement}</b> · 敌出 <b>{r.enemyElement}</b>（{r.relationText}{r.modifier !== 0 ? ` ${r.modifier > 0 ? `+${r.modifier}` : `−${-r.modifier}`}` : ""}）—— d20 掷 {r.dice}，总值 {r.total} vs 难度 {r.dc}，{r.win ? "胜" : "负"}，伤 {r.damage}（势池 我 {r.playerPool} / 敌 {r.enemyPool}）{r.note ? <span className="text-[var(--gold)]">〔{r.note}〕</span> : null}
                                  </p>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🧩 法宝套装</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {bd.sets.map((s) => (
                              <p key={s.id}><b>{s.name}</b>：{s.count}/{s.total} 件{s.bonus > 0 ? ` · 判定 +${s.bonus}` : ""}{s.comboActive ? ` · 组合技「${s.comboName}」已解锁（胜时缴获灵石放大）` : ""}<span className="text-[var(--dim)]">（{s.piecesText}）</span></p>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🃏 招式卡</span>
                            <span className="text-[var(--dim)]">境界即卡池：每晋一境解锁新招式，选定一张每场斗法自动生效</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {bd.cards.map((cd) => (
                              <button key={cd.id} type="button" disabled={busy || !cd.unlocked || cd.active} onClick={() => onCombatBuild({ kind: "cardSet", itemId: cd.id })} aria-label={`选定招式卡${cd.name}：${cd.desc}${cd.unlocked ? "" : "，境界未到尚未解锁"}`} className={cd.active ? btnMain : btn}>{cd.name}{cd.active ? " · 当前" : cd.unlocked ? "" : " · 未解锁"}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🧘 经脉内功</span>
                            <span className="text-[var(--dim)]">{bd.meridian.injuryMonthsLeft > 0 ? `内伤未愈（余 ${bd.meridian.injuryMonthsLeft} 月，斗法判定 −${bd.meridian.injuryPenalty}）` : "运行内功给斗法增益；越阶运行有概率留内伤（服回春丹或静养可愈）"}</span>
                            {bd.meridian.injuryMonthsLeft > 0 && <button type="button" disabled={busy || bd.meridian.healPills < 1} onClick={() => onCombatBuild({ kind: "meridianHeal" })} aria-label={`服一枚回春丹疗内伤，现有回春丹 ${bd.meridian.healPills} 枚`} className={btnMain}>服回春丹疗伤（余 {bd.meridian.healPills}）</button>}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {bd.meridian.list.map((m) => (
                              <button key={m.id} type="button" disabled={busy || m.active} onClick={() => onCombatBuild({ kind: "meridianSet", itemId: m.id })} aria-label={`运行经脉内功${m.name}，斗法判定加 ${m.bonus}${m.overRealm ? "，此功超出你当前境界，越阶运行有概率留下内伤" : ""}`} className={m.active ? btnMain : btn}>{m.name} +{m.bonus}{m.overRealm ? "（越阶）" : ""}{m.active ? " · 运行中" : ""}</button>
                            ))}
                            {bd.meridian.activeId && <button type="button" disabled={busy} onClick={() => onCombatBuild({ kind: "meridianSet", itemId: "" })} aria-label="停运当前经脉内功" className={btn}>停运</button>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🤝 道友助战</span>
                            <span className="text-[var(--dim)]">{bd.assist.pending ? `${bd.assist.pending.name}已应邀（下一场斗法判定 +${bd.assist.pending.bonus}${bd.assist.pending.comboName ? `，组合技「${bd.assist.pending.comboName}」配齐` : ""}）` : "邀一位道友助战下一场斗法：情谊越深越肯应邀、出手越重；组合道友情谊够时组合技自动配齐"}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {bd.assist.candidates.map((cd) => (
                              <button key={cd.npcId} type="button" disabled={busy || !!bd.assist.pending || cd.chancePct <= 0 || cd.cooldownMonthsLeft > 0} onClick={() => onCombatBuild({ kind: "assistInvite", itemId: cd.npcId })} aria-label={`邀${cd.name}助战下一场斗法，情谊 ${cd.bond}，应邀概率 ${cd.chancePct}%，出手判定加 ${cd.bonus}${cd.comboName ? `，可配组合技${cd.comboName}` : ""}${cd.cooldownMonthsLeft > 0 ? `，调息中余 ${cd.cooldownMonthsLeft} 月` : ""}`} className={btn}>{cd.name}（情谊 {cd.bond}{cd.chancePct > 0 ? ` · ${cd.chancePct}% 应邀` : " · 情谊尚浅"}{cd.cooldownMonthsLeft > 0 ? ` · 调息 ${cd.cooldownMonthsLeft} 月` : ""}{cd.comboName ? ` · 组合「${cd.comboName}」` : ""}）</button>
                            ))}
                            {bd.assist.candidates.length === 0 && <span className="text-[var(--dim)]">还没有结识的道友——先去社交结识，情谊处上去才邀得动。</span>}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-song text-sm font-bold">🗼 通天塔 · 已通关 {bd.tower.floor} 层</span>
                          <span className="text-[var(--dim)]">下一层守层者「{bd.tower.nextName}」（层奖励 灵石 +{bd.tower.nextStones}）——逐层递进、败不退层、点到为止不伤性命（与轮回通天塔的跨世闯层是两座塔）</span>
                          <button type="button" disabled={busy} onClick={() => onCombatBuild({ kind: "towerClimb" })} aria-label={`挑战通天塔第 ${bd.tower.floor + 1} 层，守层者${bd.tower.nextName}，胜得层奖励灵石 ${bd.tower.nextStones}`} className={btnMain}>{pendingKey === "combatbuild:towerClimb" ? "…" : `登第 ${bd.tower.floor + 1} 层`}</button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 47 批斗法进阶：法宝固有词条（U-344）/
                    Boss 分层（U-343）/ 双流派配招（U-345）/
                    六属性配点（U-346）/ 流派即卡组（U-348）/
                    法宝符文神通搭配（U-350）/ 器灵器魂
                    （U-351）。数值全部服务端按 combat-build
                    .json 整形下发（state.combatAdvance），此处
                    只展示与发动作；拦截由服务端记明示日志。 */}
                {(() => {
                  const ad = state.combatAdvance;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  const sixSum = ad.six.attrs.reduce((sum, a) => sum + (Math.max(0, parseInt(sixDraft[a.id] ?? "", 10) || 0)), 0);
                  const sixDirty = ad.six.attrs.some((a) => sixDraft[a.id] !== undefined && (parseInt(sixDraft[a.id] ?? "", 10) || 0) !== a.value);
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">斗法进阶 · 词条 / Boss / 配招 / 配点 / 卡组 / 搭配 / 器灵</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <span className="font-song text-sm font-bold">🏷️ 法宝固有词条</span>
                          <p className="mt-0.5 pl-1">{ad.artifactTags.artifactName ? <>当前法宝 <b>{ad.artifactTags.artifactName}</b> 自带词条：{ad.artifactTags.tagsText || "无"}——词条不可拆装、随法宝走；未手动站位时，词条主流派（{ad.artifactTags.school ? `${ad.artifactTags.school}派` : "无"}）定义这一场斗法的流派（组了卡组时改走卡组克制）。</> : "还没有法宝——法宝自带 1–2 条固有词条，词条主流派会定义斗法流派，得了法宝再来看。"}</p>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">👹 Boss 分层</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {ad.bosses.map((b) => (
                              <div key={b.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{b.name}</b>
                                <span className="text-[var(--dim)]">{b.desc} · 层奖 灵石 +{b.rewardStones} / 修为 +{b.rewardCult}{b.needsAssist ? " · 需道友助战预约在身" : ""}{b.cooldownMonthsLeft > 0 ? ` · 冷却余 ${b.cooldownMonthsLeft} 月` : ""}{!b.unlocked ? " · 境界未到" : ""}</span>
                                <button type="button" disabled={busy || !b.unlocked || b.cooldownMonthsLeft > 0 || (b.needsAssist && !b.hasAssist)} onClick={() => onCombatAdvance({ kind: "bossChallenge", itemId: b.id })} aria-label={`挑战${b.name}，层级奖励灵石 ${b.rewardStones}、修为 ${b.rewardCult}${b.needsAssist ? "，需先邀道友助战" : ""}`} className={btnMain}>挑战</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🎼 双流派配招 · {ad.dual.selected.length}/{ad.dual.slots} 招</span>
                            <span className="text-[var(--dim)]">剑系主攻 + 道系辅助自由组合，斗法时按序列依次触发{ad.dual.synergyActive ? `；剑道兼备，组合协同 +${ad.dual.synergyBonus} 生效中` : `；两系兼备另得组合协同 +${ad.dual.synergyBonus}`}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {ad.dual.skills.map((s) => (
                              <button key={s.id} type="button" disabled={busy || (!s.selected && ad.dual.selected.length >= ad.dual.slots)} onClick={() => onCombatAdvance({ kind: "dualSet", itemId: s.id })} aria-label={`${s.selected ? "自出战序列撤下" : "排入出战序列"}${s.school}系技能${s.name}：${s.desc}`} className={s.selected ? btnMain : btn}>{s.name}（{s.school} · +{s.bonus}{s.selected ? " · 已配" : ""}）</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🧮 六属性配点 · {ad.six.allocated}/{ad.six.points} 点</span>
                            <span className="text-[var(--dim)]">总点数按境界给、须恰好用满：攻/神/体折判定、防折减伤、速折缴获、灵折修为{ad.six.allocated > 0 ? `——现效果：判定 +${ad.six.effects.bonus}、减伤 ${ad.six.effects.dmgReducePct}%、缴获 +${ad.six.effects.winStonesPct}%、修为 +${ad.six.effects.winCultPct}%` : ""}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-1">
                            {ad.six.attrs.map((a) => (
                              <label key={a.id} className="flex items-center gap-1">
                                <span className="font-bold">{a.name}</span>
                                <input type="number" min={0} max={200} value={sixDraft[a.id] ?? String(a.value)} onChange={(e) => setSixDraft((d) => ({ ...d, [a.id]: e.target.value }))} aria-label={`六属性配点：${a.name}，${a.desc}`} className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1" />
                              </label>
                            ))}
                            <button type="button" disabled={busy || !sixDirty || sixSum !== ad.six.points} onClick={() => { const alloc: Record<string, number> = {}; for (const a of ad.six.attrs) alloc[a.id] = Math.max(0, parseInt(sixDraft[a.id] ?? "", 10) || 0); onCombatAdvance({ kind: "sixSet", alloc }); setSixDraft({}); }} aria-label={`保存六属性配点，六项合计须恰为 ${ad.six.points} 点，现填 ${sixSum} 点`} className={btnMain}>配点成型（{sixSum}/{ad.six.points}）</button>
                            {ad.six.allocated > 0 && <button type="button" disabled={busy} onClick={() => onCombatAdvance({ kind: "sixSet", alloc: {} })} aria-label="撤下六属性配点，点数尽数收回" className={btn}>撤下配点</button>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🂡 流派即卡组{ad.deck.mainId ? ` · ${ad.deck.mains.find((m) => m.id === ad.deck.mainId)?.name ?? ""}${ad.deck.auxId ? ` + ${ad.deck.auxes.find((a) => a.id === ad.deck.auxId)?.name ?? ""}` : ""}` : ""}</span>
                            <span className="text-[var(--dim)]">主流派 {ad.deck.totalCards - ad.deck.auxCards} 张主卡 + 辅助派 {ad.deck.auxCards} 张辅卡（辅卡不过半），开战抽 {ad.deck.drawCount} 张依次结算；组牌后克制改查主流派自带克制环</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {ad.deck.mains.map((m) => (
                              <button key={m.id} type="button" disabled={busy || m.active} onClick={() => onCombatAdvance({ kind: "deckSet", itemId: `main:${m.id}` })} aria-label={`卡组主流派选${m.name}：克${m.beats}、被${m.losesTo}克，主卡为${m.cardsText}`} className={m.active ? btnMain : btn}>{m.name}（克{m.beats}{m.active ? " · 主流派" : ""}）</button>
                            ))}
                            {ad.deck.auxes.map((a) => (
                              <button key={a.id} type="button" disabled={busy || a.active} onClick={() => onCombatAdvance({ kind: "deckSet", itemId: `aux:${a.id}` })} aria-label={`卡组辅助派选${a.name}：${a.desc}`} className={a.active ? btnMain : btn}>{a.name}（辅{a.active ? " · 已选" : ""}）</button>
                            ))}
                            {ad.deck.mainId && <button type="button" disabled={busy} onClick={() => onCombatAdvance({ kind: "deckSet", itemId: "" })} aria-label="散去流派卡组，斗法回到流派与丹田的既有结算" className={btn}>散组</button>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🧰 法宝 / 符文 / 神通搭配</span>
                            <span className="text-[var(--dim)]">法宝取当前持有件，符文、神通各选一；三者命中联动表另得联动加成{ad.loadout.linkName ? `——已成联动「${ad.loadout.linkName}」：${ad.loadout.linkDesc}` : ""}{ad.loadout.switched ? "（刚换过搭配：下一场斗法正加成减半）" : "；换搭配耗一次行动的工夫，下一场正加成减半"}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {ad.loadout.runes.map((r) => (
                              <button key={r.id} type="button" disabled={busy || r.active} onClick={() => onCombatAdvance({ kind: "loadoutSet", itemId: `rune:${r.id}` })} aria-label={`出战搭配换符文为${r.name}：${r.desc}，换搭配后下一场斗法正加成减半`} className={r.active ? btnMain : btn}>{r.name}{r.active ? " · 当前" : ""}</button>
                            ))}
                            {ad.loadout.shentongs.map((s) => (
                              <button key={s.id} type="button" disabled={busy || s.active} onClick={() => onCombatAdvance({ kind: "loadoutSet", itemId: `shen:${s.id}` })} aria-label={`出战搭配换神通为${s.name}：${s.desc}，换搭配后下一场斗法正加成减半`} className={s.active ? btnMain : btn}>{s.name}{s.active ? " · 当前" : ""}</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">👻 器灵 / 🔨 器魂{ad.spirit.artifactName ? ` · ${ad.spirit.artifactName}` : ""}</span>
                            <span className="text-[var(--dim)]">{ad.spirit.artifactName ? <>器魂 {ad.spirit.soulLevel}/{ad.spirit.soulMaxLevel} 级（判定 +{ad.spirit.soulBonus}）；器灵{ad.spirit.awakened ? `已苏醒（斗法 ${ad.spirit.triggerChancePct}% 概率自行出手 +${ad.spirit.triggerBonus}）` : `未苏醒（唤醒 ${ad.spirit.awakenCost} 灵石 + d150 ≥ ${ad.spirit.awakenDc}）`}；养成只认当前法宝，换法宝不继承</> : "还没有法宝——唤醒器灵、淬炼器魂都得先有一件法宝。"}</span>
                          </div>
                          {ad.spirit.artifactName && (
                            <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                              {!ad.spirit.awakened && <button type="button" disabled={busy} onClick={() => onCombatAdvance({ kind: "spiritAwaken" })} aria-label={`以 ${ad.spirit.awakenCost} 灵石唤醒${ad.spirit.artifactName}的器灵，掷一颗 d150 须不低于 ${ad.spirit.awakenDc}，失败灵石照耗`} className={btnMain}>唤醒器灵（{ad.spirit.awakenCost} 灵石）</button>}
                              <button type="button" disabled={busy || ad.spirit.soulLevel >= ad.spirit.soulMaxLevel} onClick={() => onCombatAdvance({ kind: "spiritTemper" })} aria-label={`淬炼${ad.spirit.artifactName}的器魂至 ${ad.spirit.soulLevel + 1} 级，需${ad.spirit.temperOreName} ${ad.spirit.temperOreNeed} 块（现有 ${ad.spirit.temperOreOwned}）与 ${ad.spirit.temperStoneCost} 灵石`} className={btn}>淬炼器魂（{ad.spirit.temperOreName}×{ad.spirit.temperOreNeed} + {ad.spirit.temperStoneCost} 灵石）</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 48 批斗法宿命：宿敌（U-365）/ 宿命之战
                    （U-352）/ 连锁词条（U-354）/ 词条拼装
                    （U-356）/ 以命换能（U-357）/ 九剑夺宝
                    （U-358）/ 非战斗分支（U-362）/ 胜利反噬
                    （U-368）。数值全部服务端按 combat-build
                    .json 的 fate 节整形下发（state.combatFate），
                    此处只展示与发动作；拦截由服务端记明示日志。 */}
                {(() => {
                  const fd = state.combatFate;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">斗法宿命 · 宿敌 / 宿命之战 / 连锁 / 拼装 / 换能 / 夺宝 / 交涉 / 反噬</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">⚔️ 本世宿敌 · {fd.nemesis.name}（{fd.nemesis.title}）</span>
                            <span className="text-[var(--dim)]">仇恨 {fd.nemesis.hate} · 主线推进 {fd.nemesis.progress}/{fd.nemesis.mainlineWins} · 战绩 {fd.nemesis.wins} 胜 {fd.nemesis.losses} 败 · 战力 {fd.nemesis.might}（胜得灵石 +{fd.nemesis.rewardStones}/修为 +{fd.nemesis.rewardCult}；胜则仇恨涨、败则被轻视）</span>
                            <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "nemesisFight" })} aria-label={`与本世宿敌${fd.nemesis.name}交手，胜则主线推进并得灵石 ${fd.nemesis.rewardStones}、修为 ${fd.nemesis.rewardCult}`} className={btnMain}>与宿敌交手</button>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🌌 宿命之战{fd.destiny.done ? " · 已了结" : fd.destiny.due ? " · 已临期！" : ` · ${fd.destiny.triggerAge} 岁临期（今 ${fd.destiny.ageYears} 岁）`}</span>
                            <span className="text-[var(--dim)]">{fd.destiny.done ? "这一世的命数之战已经打完。" : `寿元过半时必然到来、不可拒绝不可逃跑——提前 ${fd.destiny.warnYears} 年起面板预告于此；胜得宿命奖励灵石 +${fd.destiny.rewardStones}/修为 +${fd.destiny.rewardCult}，败则立即陨落入轮回结算`}</span>
                            {!fd.destiny.done && <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "fateFight" })} aria-label={fd.destiny.due ? "应宿命之战：不可拒绝，胜得宿命奖励，败则陨落进入轮回结算" : `宿命之战尚未临期，将在 ${fd.destiny.triggerAge} 岁到来，点击查看预告`} className={btnMain}>{fd.destiny.due ? "应宿命之战" : "查看预告"}</button>}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">⛓️ 连锁词条</span>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {fd.chains.map((ch) => (
                              <span key={ch.id} className={`rounded-full px-2.5 py-1 ${ch.active ? "bg-[var(--accent)] font-bold text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`} title={ch.desc}>{ch.name}（{ch.needsText} · +{ch.bonus}{ch.active ? " · 生效中" : ""}）</span>
                            ))}
                          </div>
                          <p className="mt-0.5 pl-1 text-[var(--dim)]">词条池 = 法宝固有词条 + 符文/神通 + 招式卡 + 配招 + 经脉——集齐连锁组合即自动触发，超出单件之和。</p>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🧩 词条拼装 · 载体 + 核心 + 修正{fd.assembly.bonus > 0 ? `（判定 +${fd.assembly.bonus}${fd.assembly.synergyName ? ` · 协同「${fd.assembly.synergyName}」` : ""}）` : ""}</span>
                            <span className="text-[var(--dim)]">三槽齐备才成型；已验证协同：{fd.assembly.synergiesText}</span>
                            {fd.assembly.carrierId && <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "assemblySet", itemId: "" })} aria-label="拆散词条拼装，三槽尽数卸下" className={btn}>拆散</button>}
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {fd.assembly.carriers.map((p) => (
                              <button key={p.id} type="button" disabled={busy || p.active} onClick={() => onCombatFate({ kind: "assemblySet", itemId: `carrier:${p.id}` })} aria-label={`拼装载体选${p.name}：${p.desc}，判定加 ${p.bonus}`} className={p.active ? btnMain : btn}>{p.name}（载体 +{p.bonus}{p.active ? " · 已装" : ""}）</button>
                            ))}
                            {fd.assembly.cores.map((p) => (
                              <button key={p.id} type="button" disabled={busy || p.active} onClick={() => onCombatFate({ kind: "assemblySet", itemId: `core:${p.id}` })} aria-label={`拼装核心选${p.name}：${p.desc}，判定加 ${p.bonus}`} className={p.active ? btnMain : btn}>{p.name}（核心 +{p.bonus}{p.active ? " · 已装" : ""}）</button>
                            ))}
                            {fd.assembly.mods.map((p) => (
                              <button key={p.id} type="button" disabled={busy || p.active} onClick={() => onCombatFate({ kind: "assemblySet", itemId: `mod:${p.id}` })} aria-label={`拼装修正选${p.name}：${p.desc}，判定加 ${p.bonus}`} className={p.active ? btnMain : btn}>{p.name}（修正 +{p.bonus}{p.active ? " · 已装" : ""}）</button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🔥 以命换能{fd.lifeTrade.armed ? " · 已蓄势" : ""}</span>
                            <span className="text-[var(--dim)]">蓄势后下一场斗法夺敌一项能力（判定 +{fd.lifeTrade.bonus}、败北减伤 {fd.lifeTrade.dmgReducePct}%），战后按敌手档位永扣寿元（{fd.lifeTrade.costsText}）、不可赎回，且获胜必引胜利反噬</span>
                            <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "lifeTradeArm" })} aria-label={fd.lifeTrade.armed ? "收回以命换能的蓄势，下一场斗法不再扣寿元" : "立誓以命换能：下一场斗法判定加成，战后按敌手档位永久扣除寿元，不可赎回"} className={fd.lifeTrade.armed ? btnMain : btn}>{fd.lifeTrade.armed ? "收势" : "蓄势换能"}</button>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🗡️ 九剑仙府夺宝</span>
                            <span className="text-[var(--dim)]">入场 {fd.treasure.entryFee} 灵石 · 同场 {fd.treasure.opponentCount} 名模拟对手按得分排名（对手是模拟的、奖励是真的）· {fd.treasure.ranksText}{fd.treasure.cooldownMonthsLeft > 0 ? ` · 冷却余 ${fd.treasure.cooldownMonthsLeft} 月` : ""}</span>
                            <button type="button" disabled={busy || fd.treasure.cooldownMonthsLeft > 0} onClick={() => onCombatFate({ kind: "treasureJoin" })} aria-label={`缴 ${fd.treasure.entryFee} 灵石参加九剑仙府夺宝，与模拟对手按得分排名争奖励`} className={btnMain}>入场夺宝</button>
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🕊️ 非战斗分支 · 谈判 / 威慑 / 结盟</span>
                          <p className="mt-0.5 pl-1 text-[var(--dim)]">谈判付 {fd.parley.talkCost} 灵石（d150 ≥ {fd.parley.talkDc}，成得资源 +{fd.parley.talkReward} 并勾销旧仇）· 威慑无本钱（≥ {fd.parley.intimidateDc}，成得 +{fd.parley.intimidateReward} 并留余威）· 结盟付 {fd.parley.allyCost} 灵石（≥ {fd.parley.allyDc}，成得对方助战下一场 +{fd.parley.allyBonus}）；任一分支失败即当场开打且敌方战力 +{fd.parley.failMightAdd}。</p>
                          <div className="mt-1 space-y-1 pl-1">
                            {fd.parley.enemies.map((e) => (
                              <div key={e.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{e.name}</b>
                                <span className="text-[var(--dim)]">{e.tier} 档{e.intimidatedMonthsLeft > 0 ? ` · 威慑余威余 ${e.intimidatedMonthsLeft} 月` : ""}</span>
                                <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "parley", itemId: `talk:${e.id}` })} aria-label={`与${e.name}谈判：付 ${fd.parley.talkCost} 灵石，掷 d150 不低于 ${fd.parley.talkDc} 则免战得资源，失败当场开打且敌方战力上升`} className={btn}>谈判</button>
                                <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "parley", itemId: `intimidate:${e.id}` })} aria-label={`威慑${e.name}：掷 d150 不低于 ${fd.parley.intimidateDc} 则对方退让，失败当场开打且敌方战力上升`} className={btn}>威慑</button>
                                <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "parley", itemId: `ally:${e.id}` })} aria-label={`与${e.name}结盟：付 ${fd.parley.allyCost} 灵石，掷 d150 不低于 ${fd.parley.allyDc} 则对方助战下一场斗法，失败当场开打且敌方战力上升`} className={btn}>结盟</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🩸 胜利反噬{fd.backlash.kind ? ` · ${fd.backlash.kind === "demon" ? "入魔" : "被追杀"}（余 ${fd.backlash.monthsLeft} 月）` : ""}</span>
                            <span className="text-[var(--dim)]">{fd.backlash.kind ? (fd.backlash.kind === "demon" ? `入魔中：斗法判定 +${fd.backlash.demonBonus}（魔气助战）；可闭关散修为 ${fd.backlash.secludeCostCult} 或备礼 ${fd.backlash.mediateCost} 灵石提前解除` : `被追杀中：斗法判定 −${fd.backlash.huntedPenalty}（追杀者寻隙）；可闭关散修为 ${fd.backlash.secludeCostCult} 或备礼 ${fd.backlash.mediateCost} 灵石提前解除`) : `斗法获胜有 ${fd.backlash.chancePct}% 概率引反噬（修为暴涨 +${fd.backlash.cultBurst}，却入魔或被追杀一阵）；以命换能获胜则必引反噬`}</span>
                            {fd.backlash.kind && <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "backlashResolve", itemId: "seclude" })} aria-label={`闭关散去修为 ${fd.backlash.secludeCostCult} 解除胜利反噬`} className={btn}>闭关解除（散修为 {fd.backlash.secludeCostCult}）</button>}
                            {fd.backlash.kind && <button type="button" disabled={busy} onClick={() => onCombatFate({ kind: "backlashResolve", itemId: "mediate" })} aria-label={`备礼 ${fd.backlash.mediateCost} 灵石和解，解除胜利反噬`} className={btn}>和解解除（{fd.backlash.mediateCost} 灵石）</button>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 49 批斗法终局：惨胜假死（U-369）/ 燃命抉择
                    （U-370）/ 斗剑大会（U-372）/ 本命法宝特效
                    （U-373）。数值全部服务端按 combat-build
                    .json 的 fate.finale 节整形下发（state
                    .combatFate.finale），此处只展示与发动作。 */}
                {(() => {
                  const fn = state.combatFate.finale;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">斗法终局 · 惨胜假死 / 燃命 / 斗剑大会 / 本命特效</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🎭 惨胜抉择{fn.pyrrhic.pending ? ` · 战利品暂存中（对${fn.pyrrhic.enemyName}）` : ""}{fn.feigned.active ? ` · 假死残存中（余 ${fn.feigned.monthsLeft} 月）` : ""}</span>
                            <span className="text-[var(--dim)]">{fn.pyrrhic.pending ? `惨胜的战利品（灵石 ${fn.pyrrhic.stones}、修为 ${fn.pyrrhic.cult}）正等你抉择：领取照常入账；或弃之假死——对外已死、仇敌停追、因果暂结，残存 ${fn.pyrrhic.durationMonths} 个月内斗法判定 −${fn.pyrrhic.combatPenalty}、修为按 ${fn.pyrrhic.cultKeepPct}% 留存单次打折，期满自解（本世已用 ${fn.pyrrhic.used}/${fn.pyrrhic.maxPerLife} 次）` : "斗法惨胜（赢得惨烈、气血见底）时，本场战利品会先暂存到这里等你抉择：领取，或弃之假死残存。"}</span>
                            {fn.pyrrhic.pending && <button type="button" disabled={busy} onClick={() => onCombatFinale({ kind: "pyrrhicClaim" })} aria-label={`领取惨胜暂存的战利品：灵石 ${fn.pyrrhic.stones}、修为 ${fn.pyrrhic.cult}`} className={btnMain}>领取战利品</button>}
                            {fn.pyrrhic.pending && <button type="button" disabled={busy} onClick={() => onCombatFinale({ kind: "pyrrhicFeign" })} aria-label="放弃全部战利品假死残存：对外已死、仇敌停追、因果暂结，修为打折，残存期内斗法受罚" className={btn}>弃利假死</button>}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🔥 燃命抉择 · 救濒死的故人</span>
                          <p className="mt-0.5 pl-1 text-[var(--dim)]">故人危急档按当下命数定（同年恒定）：燃寿元或燃修为相救，被救者存活、你得因果与情谊；燃寿元若把自己燃到寿限，即燃命陨落入轮回结算（死法照既有规则）。</p>
                          <div className="mt-1 space-y-1 pl-1">
                            {fn.burn.targets.map((t) => (
                              <div key={t.npcId} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{t.name}</b>
                                <span className="text-[var(--dim)]">情谊 {t.bond} · 危急 {t.peril} 档（燃寿元 {t.lifeYears} 年 / 燃修为 {t.cultCost}，得业力 +{t.karma}、情谊 +{t.bondGain}）</span>
                                <button type="button" disabled={busy} onClick={() => onCombatFinale({ kind: "burnLife", itemId: `${t.npcId}:life` })} aria-label={`燃寿元 ${t.lifeYears} 年救${t.name}：若燃至寿限将燃命陨落`} className={btn}>燃寿元救他（她）</button>
                                <button type="button" disabled={busy} onClick={() => onCombatFinale({ kind: "burnLife", itemId: `${t.npcId}:cult` })} aria-label={`燃修为 ${t.cultCost} 救${t.name}`} className={btn}>燃修为救他（她）</button>
                              </div>
                            ))}
                            {fn.burn.targets.length === 0 && <p className="text-[var(--dim)]">尚无故人——先在社交里结识几位，燃命才有可救之人。</p>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">⚔️ 斗剑大会{fn.swordMeet.titles > 0 ? ` · 本世夺冠 ${fn.swordMeet.titles} 次` : ""}</span>
                            <span className="text-[var(--dim)]">每 {fn.swordMeet.cycleMonths} 个月一届，跨门派比剑定恩怨：报名 {fn.swordMeet.entryFee} 灵石、三轮比剑（对手是模拟的、奖励是真的）· {fn.swordMeet.rewardsText}；代表本宗出战者，胜负另定宗门声望{fn.swordMeet.monthsLeft > 0 ? ` · 下届余 ${fn.swordMeet.monthsLeft} 月` : ""}</span>
                            <button type="button" disabled={busy || fn.swordMeet.monthsLeft > 0} onClick={() => onCombatFinale({ kind: "swordMeetJoin" })} aria-label={`缴 ${fn.swordMeet.entryFee} 灵石参加斗剑大会，三轮比剑定奖励与宗门声望`} className={btnMain}>赴斗剑大会</button>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">✨ 本命法宝特效{fn.natal.kind ? ` · ${fn.natal.artifactName}「${fn.natal.kindName}」${fn.natal.level} 级` : ""}</span>
                            <span className="text-[var(--dim)]">{fn.natal.kind ? `本命法宝在斗法中触发专属特效（每场每种至多一次、判定明细明示）：${fn.natal.kindName}效果量 ${fn.natal.amount}${fn.natal.kind === "shield" ? "%" : ""}——特效等级随该宝器魂等级提升` : "当前法宝没有战斗特效——青冥剑（先手）、玄龟甲（护盾）、天罚雷珠/无始帝钟（真伤）、诛仙针匣（吸血）、照妖镜（反弹）各有专属特效，斗法时在判定明细里明示"}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 50 批探索前沿：多界轮换（U-443）/ 行事姿态
                    （U-444）/ 身份·职业·悟道（U-445/U-446/
                    U-447）/ 前传推演（U-448）/ 险地手记
                    （U-449）/ 旅行误入（U-450）/ 图谱试点
                    （U-452）/ 内容库（U-453）。数值全部服务
                    端按 explore-frontier.json 整形下发（state
                    .exploreFrontier），此处只展示与发动作。 */}
                {(() => {
                  const xf = state.exploreFrontier;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">探索前沿 · 多界轮换 / 姿态 / 身份 / 前传 / 手记 / 旅行</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🌀 多界轮换 · 身处「{xf.realm.currentName}」</span>
                            <span className="text-[var(--dim)]">四界穿梭（穿梭耗时 {xf.realm.shiftMonths} 个月）：同一位故人在不同界立场不同——照面只改这一界内的这一次互动，不改跨世关系。</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {xf.realm.realms.map((r) => (
                              <button key={r.id} type="button" disabled={busy || r.current} onClick={() => onExploreFrontier({ kind: "realmShift", itemId: r.id })} aria-label={`穿梭到${r.name}：${r.desc}（辖地：${r.hereText}）`} className={r.current ? btnMain : btn}>{r.name}{r.current ? "（身处）" : ""}</button>
                            ))}
                          </div>
                          <div className="mt-1 space-y-1 pl-1">
                            {xf.realm.meets.map((m) => (
                              <div key={m.npcId} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{m.name}</b>
                                <span className="text-[var(--dim)]">情谊 {m.bond} · 在「{xf.realm.currentName}」的立场：{m.stanceName}{m.met ? " · 本世已在此界照过面" : ""}</span>
                                <button type="button" disabled={busy || m.met} onClick={() => onExploreFrontier({ kind: "realmMeet", itemId: m.npcId })} aria-label={`在${xf.realm.currentName}与${m.name}照面：立场为${m.stanceName}，情谊按界内立场涨落，每世每界每人一次`} className={btn}>在此界照面</button>
                              </div>
                            ))}
                            {xf.realm.meets.length === 0 && <p className="text-[var(--dim)]">尚无故人可照面——先在社交里结识几位。</p>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🎭 行事姿态{xf.posture.current ? ` · ${xf.posture.current === "low" ? xf.posture.lowName : xf.posture.highName}` : " · 未表态"}</span>
                            <span className="text-[var(--dim)]">低调：{xf.posture.lowDesc}张扬：{xf.posture.highDesc}当前寻仇概率倍率 ×{xf.posture.ambushMult}（含身份庇护）。</span>
                            <button type="button" disabled={busy || xf.posture.current === "low"} onClick={() => onExploreFrontier({ kind: "postureSet", itemId: "low" })} aria-label="定下低调藏拙姿态：寻仇概率减半、隐藏发现机缘减少" className={btn}>低调藏拙</button>
                            <button type="button" disabled={busy || xf.posture.current === "high"} onClick={() => onExploreFrontier({ kind: "postureSet", itemId: "high" })} aria-label="定下张扬行事姿态：隐藏发现机缘增加、寻仇概率大涨" className={btn}>张扬行事</button>
                            <button type="button" disabled={busy || !xf.posture.current} onClick={() => onExploreFrontier({ kind: "postureSet", itemId: "off" })} aria-label="收起姿态表态，寻仇与机缘回到常态" className={btn}>收起姿态</button>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🎭 本世身份{xf.identity.name ? ` · ${xf.identity.name}` : " · 未落定"}</span>
                            <span className="text-[var(--dim)]">{xf.identity.name ? `${xf.identity.desc}营生「${xf.identity.professionName}」（与${xf.identity.friendName}是旧识；办对口委托另加灵石 ${xf.identity.bonusStones}）；悟道走「${xf.identity.pathTag}」——在${xf.identity.favoredText}一带机缘 +${xf.identity.hiddenPct} 个百分点。${xf.identity.guard ? "身份带宗门庇护：寻仇概率减半。" : ""}` : "旧存档当世未落定身份，下一世降生时自动掷定。"}</span>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">📜 前传推演 · 化身{xf.prequel.heroName}{xf.prequel.done ? " · 本世已推演完" : ` · 第 ${Math.min(xf.prequel.step + 1, xf.prequel.totalSteps)}/${xf.prequel.totalSteps} 步`}</span>
                            <span className="text-[var(--dim)]">{xf.prequel.done ? `本世推演已走完（胜 ${xf.prequel.wins}/${xf.prequel.totalSteps} 步）：三步全胜得碎片线索，否则得前人感悟修为。一世只推演一遍。` : `「${xf.prequel.stepTitle}」${xf.prequel.stepText}已胜 ${xf.prequel.wins} 步——三步全胜牵出主线碎片线索。`}</span>
                          </div>
                          {!xf.prequel.done && (
                            <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                              {xf.prequel.options.map((o, i) => (
                                <button key={o.label} type="button" disabled={busy} onClick={() => onExploreFrontier({ kind: "prequelStep", itemId: String(i) })} aria-label={`推演这一步选「${o.label}」，难度 ${o.dc}`} className={btn}>{o.label}（难度 {o.dc}）</button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">📓 险地手记{xf.perilNotes.length > 0 ? ` · ${xf.perilNotes.length} 地有记` : ""}</span>
                            <span className="text-[var(--dim)]">{xf.perilNotes.length > 0 ? xf.perilNotes.map((p) => `「${p.locationName}」陨落 ${p.notes} 世 → 该地事件难度 −${p.discount}`).join("；") : "在高危地点陨落不是白死：地形与敌手情报记入跨世手记，下一世再闯该地、事件难度按手记降低。手记还空着。"}</span>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🧭 旅行式探索{xf.wander.left > 0 ? ` · 误入奇遇余 ${xf.wander.left} 桩` : ""}</span>
                            <span className="text-[var(--dim)]">缴 {xf.wander.feeStones} 灵石启动传送——可能误入陌生地域，触发 {xf.wander.chainLength} 桩奇遇串（得宝/参悟/结识新友），落点仍是既有地点。</span>
                            <button type="button" disabled={busy || xf.wander.left > 0} onClick={() => onExploreFrontier({ kind: "wanderStart" })} aria-label={`缴 ${xf.wander.feeStones} 灵石启动传送，误入陌生地域开启奇遇链`} className={btnMain}>启动传送</button>
                            <button type="button" disabled={busy || xf.wander.left <= 0} onClick={() => onExploreFrontier({ kind: "wanderStep" })} aria-label="续走一桩误入奇遇：得灵石、修为或结识新 NPC" className={btn}>续走奇遇</button>
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🗺️ 图谱事件（试点）{xf.passage.activeNode ? " · 正在走图" : ""}</span>
                            <span className="text-[var(--dim)]">事件写成节点 + 出边的有向图（{xf.passage.nodeCount} 个节点）：探索时 {xf.passage.chancePct}% 概率踏进「古庙夜话」图谱，选哪条边走哪个节点，走完有赏。内容库共 {xf.libraries.length} 个，各库独立成册：{xf.libraries.map((l) => `${l.name} ${l.count}`).join(" · ")}。</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 51 批副职行会：三线牵制（U-454）/ 双向解
                    锁（U-455）/ 职位分工（U-458）/ 作坊工匠
                    （U-459）/ 契约生物（U-460）/ 专属卡池
                    （U-461）/ 自研丹方（U-463）/ 日程制
                    （U-465）。数值全部服务端按 craft-guild
                    .json 整形下发（state.craftGuild），此处只
                    展示与发动作。 */}
                {(() => {
                  const gu = state.craftGuild;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">副职行会 · 三线牵制 / 双向解锁 / 职位 / 作坊 / 契约 / 卡池 / 丹方 / 日程</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">⚖️ 三线牵制 · 劳损 {gu.triLine.strain}/{gu.triLine.cap}（门槛 {gu.triLine.threshold}）</span>
                            <span className="text-[var(--dim)]">修为、寿元、资源三线互相牵制：副职实操攒劳损（越过门槛收益打折）、灵石见底{gu.triLine.broke ? "（已透支！）" : ""}与寿元将尽{gu.triLine.critical ? "（已临界！）" : ""}各有打折、高境反哺{gu.triLine.realmRelief ? "生效中" : "未及"}——当前副职成功收益修正 {gu.triLine.yieldPct >= 0 ? "+" : ""}{gu.triLine.yieldPct}%（休整按月消解劳损）。</span>
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🔓 双向解锁 · 累计实操 {gu.unlocks.totalUses} 次{gu.unlocks.cultPctNow > 0 ? ` · 修炼加成 +${gu.unlocks.cultPctNow}% 生效中` : ""}</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {gu.unlocks.craftTiers.map((t) => (
                              <div key={t.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-[var(--dim)]">{t.label}</span>
                                {t.claimed ? <span>已领取</span> : <button type="button" disabled={busy || !t.reached} onClick={() => onCraftGuild({ kind: "claimUnlock", itemId: t.id })} aria-label={`领取解锁：${t.label}`} className={btn}>{t.reached ? "领取" : `未达标（${gu.unlocks.totalUses}/${t.totalUses}）`}</button>}
                              </div>
                            ))}
                            {gu.unlocks.realmOutputs.map((o) => (
                              <div key={o.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-[var(--dim)]">{o.label}</span>
                                {o.claimed ? <span>已领取</span> : <button type="button" disabled={busy || !o.reached} onClick={() => onCraftGuild({ kind: "claimUnlock", itemId: o.id })} aria-label={`领取解锁：${o.label}`} className={btn}>{o.reached ? "领取" : "境界未到"}</button>}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🏭 生产职位分工 · 月产封顶 {gu.monthlyYieldCap} 灵石</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {gu.posts.map((p) => (
                              <div key={p.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{p.name}</b>
                                <span className="text-[var(--dim)]">{p.desc}产量 {p.yieldText} · 工钱 {p.wagePerMonth}/月 · 现任：{p.assignee ? p.assigneeName : "空缺"}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "postAssign", itemId: `${p.id}|hire` })} aria-label={`雇一名雇工上岗${p.name}，工钱 ${p.wagePerMonth} 灵石每月，产出按月结`} className={btn}>雇工上岗</button>
                                {gu.disciples.map((d) => (
                                  <button key={d.id} type="button" disabled={busy || p.assignee === d.id} onClick={() => onCraftGuild({ kind: "postAssign", itemId: `${p.id}|${d.id}` })} aria-label={`派弟子${d.name}（人手等级 ${d.level}）上岗${p.name}`} className={btn}>派{d.name}</button>
                                ))}
                                {p.assignee && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "postAssign", itemId: `${p.id}|` })} aria-label={`撤下${p.name}的上岗人手，停产停工钱`} className={btn}>撤岗</button>}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🔨 副职作坊{gu.workshop.built ? ` · 研究点 ${gu.workshop.research}/${gu.workshop.researchMax} · 批量折扣 ${gu.workshop.discountPct}%` : " · 未建"}</span>
                            <span className="text-[var(--dim)]">{gu.workshop.built ? `工匠${gu.workshop.artisan ? `在驻（月俸 ${gu.workshop.wagePerMonth}）` : "不在驻"}：研究攒点升折扣档，批量一次做多份、单份更便宜（折扣封顶防碾压单炼）。` : `在洞府建一间作坊（${gu.workshop.buildCost} 灵石），邀工匠入驻后可研究新配方与批量制作。`}</span>
                            {!gu.workshop.built && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "workshopBuild" })} aria-label={`花 ${gu.workshop.buildCost} 灵石在洞府建副职作坊`} className={btnMain}>建作坊</button>}
                            {gu.workshop.built && !gu.workshop.artisan && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "artisanHire" })} aria-label={`邀工匠入驻作坊，月俸 ${gu.workshop.wagePerMonth} 灵石`} className={btnMain}>邀工匠</button>}
                            {gu.workshop.artisan && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "research" })} aria-label={`让工匠研究一轮新配方，花 ${gu.workshop.researchCost} 灵石，成功攒研究点升批量折扣档`} className={btn}>研究（{gu.workshop.researchCost} 灵石）</button>}
                            {gu.workshop.artisan && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "artisanDismiss" })} aria-label="辞退工匠，月俸停付，研究与批量制作停摆" className={btn}>辞退工匠</button>}
                          </div>
                          {gu.workshop.artisan && (
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-1">
                              {gu.workshop.batchKinds.map((b) => (
                                <span key={b.pill} className="flex flex-wrap items-center gap-1.5">
                                  <input type="number" min={1} max={gu.workshop.batchMax} value={batchCount[b.pill] ?? "1"} onChange={(e) => setBatchCount((s) => ({ ...s, [b.pill]: e.target.value }))} aria-label={`批量制作${b.name}的份数，至多 ${gu.workshop.batchMax} 份`} className="w-14 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1" />
                                  <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "batchCraft", itemId: `${b.pill}|${batchCount[b.pill] ?? "1"}` })} aria-label={`批量制作${b.name}：单份 ${b.unitCost} 灵石（已按研究折扣算），一次做多份入丹药囊`} className={btn}>批量{b.name}（单份 {b.unitCost}）</button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🐾 契约生物{gu.beast.contracted ? ` · ${gu.beast.speciesName} Lv${gu.beast.level}（协助 ${gu.beast.assists} 次）` : " · 未契约"}</span>
                            <span className="text-[var(--dim)]">{gu.beast.contracted ? `按月协助${gu.beast.kindLabel}，产出 ${gu.beast.yieldPerMonth} 灵石/月（等级 × 定额、月结对账）；协助攒满升级，契约跨世长存、等级每世保留一半。` : `以 ${gu.beast.contractCost} 灵石契约一只生物帮你生产：种田、采矿、探索都行，随协助次数升级。`}</span>
                            {gu.beast.contracted && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "beastRelease" })} aria-label="与契约生物解约，协助产出停摆" className={btn}>解约</button>}
                          </div>
                          {!gu.beast.contracted && (
                            <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                              {gu.beast.species.map((s) => (
                                <button key={s.id} type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "beastContract", itemId: s.id })} aria-label={`以 ${gu.beast.contractCost} 灵石契约${s.name}：${s.desc}按月协助${s.kindLabel}并随协助升级`} className={btn}>契约{s.name}（擅{s.kindLabel}）</button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🃏 副职专属卡池{gu.pools.bonus > 0 ? ` · 斗法判定 +${gu.pools.bonus}` : ""}{gu.pools.comboName ? ` · 组合流派「${gu.pools.comboName}」` : ""}</span>
                            <span className="text-[var(--dim)]">{gu.pools.pools.map((p) => `${p.poolName}（Lv${p.level}${p.unlocked ? "，已解锁：" + p.cards.map((cd) => cd.name).join("、") : "，未解锁"}）`).join("；")}。每门副职一座专属卡池，主职流派 × 副职组合另出流派加成。</span>
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🧪 自研丹方 · 丹方册 {gu.recipes.book.length} 页</span>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 pl-1">
                            <input type="text" value={recipeName} onChange={(e) => setRecipeName(e.target.value)} maxLength={12} placeholder="自拟丹名（可空）" aria-label="自研丹方的自拟丹名，可留空由系统按材料命名" className="w-32 rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1" />
                            {gu.recipes.tiers.map((t) => t.kinds.map((k) => (
                              <button key={`${t.tier}-${k.kind}`} type="button" disabled={busy || !t.unlocked} onClick={() => onCraftGuild({ kind: "recipeResearch", itemId: `${t.tier}|${k.kind}|${recipeName}` })} aria-label={`自研 ${t.tier} 阶${k.kind === "heal" ? "疗伤" : "修为"}丹方「${k.name}」：花 ${gu.recipes.costStones} 灵石试研，成功入跨世丹方册，丹效 +${k.amount}${t.unlocked ? "" : `，需境界序号 ${t.minRealmIdx}`}`} className={btn}>{t.tier}阶{k.kind === "heal" ? "回春" : "培元"}方（丹效 +{k.amount}）</button>
                            )))}
                          </div>
                          <div className="mt-1 space-y-1 pl-1">
                            {gu.recipes.book.map((r) => (
                              <div key={r.idx} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>「{r.name}」</b>
                                <span className="text-[var(--dim)]">{r.tier} 阶 · {r.kind === "heal" ? `疗伤 +${r.amount}` : `修为 +${r.amount}`}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "recipeCraft", itemId: String(r.idx) })} aria-label={`按丹方「${r.name}」炼一枚自研丹，花 ${gu.recipes.craftCost} 灵石入自研丹库存`} className={btn}>按方炼丹（{gu.recipes.craftCost} 灵石）</button>
                              </div>
                            ))}
                            {gu.recipes.pills.map((p) => (
                              <div key={`pill-${p.idx}`} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>自研丹「{p.name}」×{p.count}</b>
                                <span className="text-[var(--dim)]">{p.kind === "heal" ? `疗伤 +${p.amount} 气血` : `修为 +${p.amount}`}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "useCustomPill", itemId: String(p.idx) })} aria-label={`服用自研丹「${p.name}」，按丹方丹效结算`} className={btnMain}>服用</button>
                              </div>
                            ))}
                            {gu.recipes.book.length === 0 && <p className="text-[var(--dim)]">丹方册还空着——在炼丹界面选「自研丹方」，研出的方子跨世保留、不失传。</p>}
                          </div>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-song text-sm font-bold">🗓️ 日程制 · 本年第 {gu.schedule.year} 年{gu.schedule.current ? "" : " · 未排专注"}</span>
                            <span className="text-[var(--dim)]">同一段时间只能选其一：选此即放弃彼的专注加成，跨年须重排。</span>
                          </div>
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-1">
                            {gu.schedule.focuses.map((f) => (
                              <button key={f.id} type="button" disabled={busy || f.active} onClick={() => onCraftGuild({ kind: "scheduleSet", itemId: f.id })} aria-label={`本年日程专注「${f.name}」：${f.desc}`} className={f.active ? btnMain : btn}>{f.name}{f.active ? "（本年专注）" : ""}</button>
                            ))}
                            {gu.schedule.current && <button type="button" disabled={busy} onClick={() => onCraftGuild({ kind: "scheduleSet", itemId: "off" })} aria-label="撤下本年日程专注，四项回到常态" className={btn}>撤下专注</button>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 66 批成长纵深：副职独立路线（U-456）/
                    成长路径（U-469）/ 双轨成长（U-497），数
                    值全部服务端按 deep-paths.json 整形下发
                    （state.deepPaths），此处只展示与发动作。 */}
                <GrowthPathsPanel
                  data={state.deepPaths}
                  stones={c.stones}
                  busy={busy}
                  locked={!!c.pendingEvent}
                  onDeepGrowth={onDeepGrowth}
                />

                {/* 第 52 批副职精进：八门杂学（U-466）/ 随身洞
                    天（U-468）/ 十项技能（U-473）/ 副职战斗牌
                    （U-474）/ 手动炼制（U-475）/ 丹药兑换
                    （U-478）/ 制符（U-479）/ 钻研炼灵（U-480）。
                    数值全部服务端按 craft-paths.json 整形下发
                    （state.craftPaths），此处只展示与发动作。 */}
                {(() => {
                  const pt = state.craftPaths;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">副职精进 · 杂学 / 洞天 / 技能 / 战斗牌 / 手炼 / 丹换 / 制符 / 炼灵</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <span className="font-song text-sm font-bold">🎣 八门杂学 · 各自独立成长（修习 {pt.misc.costStones} 灵石/次）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {pt.misc.arts.map((a) => (
                              <div key={a.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{a.name} Lv{a.level}</b>
                                <span className="text-[var(--dim)]">修习 {a.uses} 次{a.nextLevelAt > 0 ? ` · 下一级 ${a.nextLevelAt} 次` : " · 已满级"} · 本次产出：{a.yieldText}{a.stock > 0 ? ` · 库存 ${a.stock}（单价 ${a.sellPrice}）` : ""}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "miscPractice", itemId: a.id })} aria-label={`修习杂学${a.name}一次，耗 ${pt.misc.costStones} 灵石材料`} className={btn}>修习</button>
                                {a.stock > 0 && <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "miscSell", itemId: a.id === "brew" ? "brew" : "flag" })} aria-label={`整批卖出${a.name}存货 ${a.stock} 件`} className={btn}>整批卖出</button>}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🌌 随身洞天{pt.grotto.owned ? ` · ${pt.grotto.level} 级 · 灵气 ${pt.grotto.qi}/${pt.grotto.qiCap}（月积 ${pt.grotto.qiPerMonth}）` : " · 尚未开辟"}</span>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            {!pt.grotto.owned && <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "grottoObtain" })} aria-label={`以 ${pt.grotto.obtainCost} 灵石开辟随身洞天`} className={btnMain}>开辟洞天（{pt.grotto.obtainCost} 灵石）</button>}
                            {pt.grotto.owned && pt.grotto.level < pt.grotto.maxLevel && <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "grottoUpgrade" })} aria-label={`以 ${pt.grotto.upgradeCost} 灵石升级随身洞天`} className={btn}>升级（{pt.grotto.upgradeCost} 灵石）</button>}
                            {pt.grotto.owned && pt.grotto.conversions.map((cv) => (
                              <button key={cv.id} type="button" disabled={busy || pt.grotto.qi < cv.qiCost} onClick={() => onCraftPaths({ kind: "grottoConvert", itemId: cv.id })} aria-label={`${cv.name}：${cv.desc}耗洞天灵气 ${cv.qiCost}`} className={btn}>{cv.name}（灵气 {cv.qiCost}）</button>
                            ))}
                            {!pt.grotto.owned && <span className="text-[var(--dim)]">洞天里打坐、种药、学炼丹锻造自成循环，不依赖坊市。</span>}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">📈 十项技能 · 各练至 {pt.skills.maxLevel} 级（练习 {pt.skills.practiceCost} 灵石/次 · 每 {pt.skills.tierEvery} 级一档收益修正）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {pt.skills.list.map((s) => (
                              <div key={s.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{s.name} Lv{s.level}</b>
                                <span className="text-[var(--dim)]">练习 {s.uses} 次{s.nextLevelAt > 0 ? ` · 下一级 ${s.nextLevelAt} 次` : " · 已满级"} · {s.tier} 档 · {s.rewardText}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "skillPractice", itemId: s.id })} aria-label={`练习技能${s.name}一次，耗 ${pt.skills.practiceCost} 灵石耗材`} className={btn}>练习</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🎴 副职战斗牌 · 辅助 {pt.battleCards.selected.length}/{pt.battleCards.auxMax}（主组 {pt.battleCards.mainDeckSize} 张、辅助不得过半）{pt.battleCards.bonus > 0 || pt.battleCards.dmgReducePct > 0 || pt.battleCards.winStonesPct > 0 ? ` · 当前生效：判定 +${pt.battleCards.bonus}、减伤 ${pt.battleCards.dmgReducePct}%、缴获 +${pt.battleCards.winStonesPct}%` : ""}</span>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            {pt.battleCards.cards.map((cd) => (
                              <span key={cd.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-[var(--dim)]">{cd.name}{cd.inDeck ? (cd.active ? "（生效中）" : "（已入组、来源条件未满足）") : ""}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "deckToggle", itemId: cd.id })} aria-label={`${cd.inDeck ? "撤下" : "选入"}副职战斗牌${cd.name}：${cd.desc}`} className={cd.inDeck ? btnMain : btn}>{cd.inDeck ? "撤下" : "入组"}</button>
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🔥 手动炼制 · 三步亲手控火候（开炉 {pt.manual.costStones} 灵石 · 每步难度 {pt.manual.dc}）</span>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            {!pt.manual.session && pt.manual.kinds.map((k) => (
                              <button key={k.kind} type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "manualStart", itemId: k.kind })} aria-label={`手动开炉炼${k.name}，依次走${pt.manual.stepNames.join("、")}三步`} className={btn}>开炉炼{k.name}</button>
                            ))}
                            {pt.manual.session && <>
                              <span>炼「{pt.manual.session.kindName}」中：已过 {pt.manual.session.passes}/{pt.manual.session.step} 步 · 下一步「{pt.manual.session.nextStep}」</span>
                              <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "manualStep" })} aria-label={`手动炼制走下一步：${pt.manual.session.nextStep}`} className={btnMain}>走下一步 · {pt.manual.session.nextStep}</button>
                              <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "manualAbort" })} aria-label="弃掉这一炉手动炼制，备料不退" className={btn}>弃炉</button>
                            </>}
                            <span className="text-[var(--dim)]">三步全过出双份、过两步出单份、再少报废——一步一显，不黑盒。</span>
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">💱 丹药兑换 · 丹药是硬通货（不经灵石中转）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {pt.barter.map((t) => (
                              <div key={t.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{t.name}</b>
                                <span className="text-[var(--dim)]">{t.desc}出 {t.giveText} → 得 {t.getText}</span>
                                <button type="button" disabled={busy || !t.affordable} onClick={() => onCraftPaths({ kind: "barter", itemId: t.id })} aria-label={`丹药兑换${t.name}：出${t.giveText}，得${t.getText}`} className={btn}>兑换</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🧧 制符 · 五种基础符（备战 {pt.talismans.armed.length}/{pt.talismans.armMax}{pt.talismans.bonus > 0 || pt.talismans.dmgReducePct > 0 ? ` · 备战生效：判定 +${pt.talismans.bonus}、减伤 ${pt.talismans.dmgReducePct}%` : ""}）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {pt.talismans.list.map((t) => (
                              <div key={t.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{t.name}（{t.tier}品）</b>
                                <span className="text-[var(--dim)]">{t.desc}成本 {t.costStones} · 难度 {t.dc} · 售 {t.sellPrice} · 库存 {t.stock}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "talismanCraft", itemId: t.id })} aria-label={`制${t.name}一张，耗 ${t.costStones} 灵石符纸朱砂`} className={btn}>制符</button>
                                {t.stock > 0 && <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "talismanSell", itemId: t.id })} aria-label={`卖出一张${t.name}，得 ${t.sellPrice} 灵石`} className={btn}>卖一张</button>}
                                {t.stock > 0 && t.healAmount <= 0 && <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "talismanArm", itemId: t.id })} aria-label={`${pt.talismans.armed.includes(t.id) ? "收回" : "贴身备战"}${t.name}，下一场斗法自动催发并消耗`} className={pt.talismans.armed.includes(t.id) ? btnMain : btn}>{pt.talismans.armed.includes(t.id) ? "已备战" : "备战"}</button>}
                                {t.stock > 0 && t.healAmount > 0 && <button type="button" disabled={busy} onClick={() => onCraftPaths({ kind: "talismanUse", itemId: t.id })} aria-label={`贴${t.name}疗伤，恢复 ${t.healAmount} 气血`} className={btn}>贴符疗伤</button>}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">📜 钻研与炼灵 · 熟练度涨成功率、炼灵提品质（炼成涨名望）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {pt.refine.mastery.map((m) => (
                              <div key={m.kind} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{m.name}</b>
                                <span className="text-[var(--dim)]">钻研熟练度 {m.points}/{pt.refine.masteryCap}（炼丹检定 +{m.points * pt.refine.masteryBonusPerPoint}）</span>
                                <button type="button" disabled={busy || m.points >= pt.refine.masteryCap} onClick={() => onCraftPaths({ kind: "researchRecipe", itemId: m.kind })} aria-label={`钻研${m.name}一轮，耗 ${pt.refine.researchCost} 灵石`} className={btn}>钻研（{pt.refine.researchCost} 灵石）</button>
                              </div>
                            ))}
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <b>法宝炼灵{pt.refine.artifactName ? ` · ${pt.refine.artifactName}` : ""}</b>
                              <span className="text-[var(--dim)]">炼灵 {pt.refine.refineTier}/{pt.refine.refineMax} 档（斗法判定 +{pt.refine.refineBonus}，换宝失效）</span>
                              <button type="button" disabled={busy || !pt.refine.artifactName || pt.refine.refineTier >= pt.refine.refineMax} onClick={() => onCraftPaths({ kind: "refineArtifact" })} aria-label={`炼灵本命法宝一次，耗 ${pt.refine.refineCost} 灵石`} className={btn}>炼灵（{pt.refine.refineCost} 灵石）</button>
                            </div>
                            {pt.refine.pillRefines.map((p) => (
                              <div key={p.name} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>自研丹「{p.name}」</b>
                                <span className="text-[var(--dim)]">炼灵 {p.tier}/{pt.refine.refineMax} 档（丹效 {p.amount} → {p.effectiveAmount}）</span>
                                <button type="button" disabled={busy || p.tier >= pt.refine.refineMax} onClick={() => onCraftPaths({ kind: "refinePill", itemId: p.name })} aria-label={`炼灵自研丹${p.name}一次，耗 ${pt.refine.pillRefineCost} 灵石`} className={btn}>炼灵（{pt.refine.pillRefineCost} 灵石）</button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 第 53 批副职纵深：御兽（U-485）/ 卜卦（U-487）/
                    医术（U-489）/ 散修闭环（U-492）/ 先经营
                    （U-493）/ 主修（U-494）/ 行商（U-496）/ 炼丹
                    深度（U-498）/ 锻造深度（U-499）。数值全部服务
                    端按 craft-depth.json 整形下发（state
                    .craftDepth），此处只展示与发动作。 */}
                {(() => {
                  const dp = state.craftDepth;
                  const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40";
                  const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
                  return (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                      <p className="font-bold text-[var(--dim)]">副职纵深 · 御兽 / 卜卦 / 医术 / 谋生 / 经营 / 主修 / 行商 / 炼丹深度 / 锻造深度</p>
                      <div className="mt-2 space-y-2">
                        <div>
                          <span className="font-song text-sm font-bold">🐾 御兽培育 · 灵根之外的第二条成长线{dp.beast.tamed ? ` · ${dp.beast.speciesName} Lv${dp.beast.level}（培育 ${dp.beast.fed} 次 · 斗法助战 +${dp.beast.combatBonus}${dp.beast.focusActive ? " · 已被重点培养：修炼 +5%" : ""}）` : " · 尚未收服"}</span>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            {!dp.beast.tamed && dp.beast.species.map((sp) => (
                              <button key={sp.id} type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "beastTame", itemId: sp.id })} aria-label={`以 ${dp.beast.tameCost} 灵石收服灵兽${sp.name}：${sp.desc}`} className={btn}>收服{sp.name}（{dp.beast.tameCost} 灵石）</button>
                            ))}
                            {dp.beast.tamed && <>
                              <span className="text-[var(--dim)]">{dp.beast.level < dp.beast.maxLevel ? `下一级需培育 ${dp.beast.nextLevelAt} 次` : "已满级"} · 口粮：{dp.beast.herbName} ×{dp.beast.rationHerbs}（现有 {dp.beast.herbHeld}）· 与契约生物共用同一生物表，轮回折损一半不全失</span>
                              <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "beastFeed" })} aria-label={`喂养御兽一次，耗 ${dp.beast.feedCost} 灵石与 ${dp.beast.rationHerbs} 株${dp.beast.herbName}口粮`} className={btnMain}>喂养培育（{dp.beast.feedCost} 灵石 + 口粮）</button>
                              <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "beastRelease" })} aria-label="放归御兽，解开契约" className={btn}>放归</button>
                            </>}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🔮 卜卦推演 · 探机缘 / 避死劫（{dp.divination.costStones} 灵石/卦 · 难度 {dp.divination.dc}）{dp.divination.wardActive ? ` · 避劫符护身中（余 ${dp.divination.wardMonthsLeft} 月）` : ""}</span>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "divineOmen" })} aria-label="卜卦探机缘：推演揭示下一处机缘地点" className={btn}>探机缘</button>
                            <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "divineWard" })} aria-label={`推演避死劫：预告死劫并布下避劫符，${dp.divination.wardMonths} 个月内斗法致命一击留命一线`} className={btn}>避死劫</button>
                            {dp.divination.lastReveal && <span className="text-[var(--dim)]">上次推演：{dp.divination.lastReveal}</span>}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🩺 医术 · 救治结缘、误诊结仇、和解补救（救治耗回春丹 1 枚 · 难度 {dp.medic.dc} · 情谊 {dp.medic.unlockBond} 解锁隐藏委托与身世线）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {dp.medic.targets.length === 0 && <span className="text-[var(--dim)]">名册上还没有可救治的道友——先去社交里结识几位。</span>}
                            {dp.medic.targets.map((t) => (
                              <div key={t.npcId} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{t.name}</b>
                                <span className="text-[var(--dim)]">情谊 {t.bond}{t.unlocked ? " · 身世线已解锁" : ""}{t.hasCommission ? " · 有委托在身" : ""}</span>
                                <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "medicTreat", itemId: t.npcId })} aria-label={`以医术救治${t.name}，耗回春丹一枚，误诊有概率`} className={btn}>救治</button>
                              </div>
                            ))}
                            {dp.medic.feuds.map((t) => (
                              <div key={t.npcId} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{t.name}（误诊结仇）</b>
                                <span className="text-[var(--dim)]">仇怨 {t.bond} · 和解是误诊的补救途径</span>
                                <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "medicReconcile", itemId: t.npcId })} aria-label={`备 ${dp.medic.reconcileCost} 灵石赔礼，与${t.name}和解`} className={btnMain}>和解（{dp.medic.reconcileCost} 灵石）</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🧺 散修谋生闭环 · 副职赚灵石 → 灵石换丹 → 丹投修炼（累计净入 {dp.cycle.earned} 灵石 · 单轮净入上限 {dp.cycle.stipendCap}，不对宗门月俸碾压）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {dp.cycle.routes.map((r) => (
                              <div key={r.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{r.name}</b>
                                <span className="text-[var(--dim)]">备料 {r.costStones} → 产出 {r.yieldStones}（净入 {r.net}）· 已跑 {r.runs} 轮</span>
                                <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "cycleWork", itemId: r.id })} aria-label={`散修谋生${r.name}一轮：备料 ${r.costStones} 灵石，产出 ${r.yieldStones} 灵石`} className={btn}>谋生一轮</button>
                              </div>
                            ))}
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-[var(--dim)]">灵石换丹（坊市同价）：</span>
                              <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "cycleBuyPill", itemId: "heal" })} aria-label={`以 ${dp.cycle.pillPrices.heal} 灵石换一枚回春丹入囊`} className={btn}>换回春丹（{dp.cycle.pillPrices.heal} 灵石）</button>
                              <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "cycleBuyPill", itemId: "cult" })} aria-label={`以 ${dp.cycle.pillPrices.cult} 灵石换一枚修为丹入囊`} className={btn}>换修为丹（{dp.cycle.pillPrices.cult} 灵石）</button>
                            </div>
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🌾 开局节奏 · 先经营后仙途{dp.opener.mode === "manage" ? ` · 已经营 ${dp.opener.years} 年 / 投入 ${dp.opener.stonesIn} 灵石${dp.opener.active ? ` · 已达标：修炼 +${dp.opener.cultPct}%` : ` · 达标线 ${dp.opener.thresholdYears} 年且投入 ${dp.opener.thresholdStones} 灵石`}` : dp.opener.mode === "direct" ? " · 本世直入仙途" : " · 尚未定"}</span>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 pl-1">
                            {!dp.opener.mode && <>
                              <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "openerChoose", itemId: "manage" })} aria-label="定开局节奏为先经营：先经营家族势力攒资源人脉，达标后修炼提速" className={btnMain}>先经营再图仙途</button>
                              <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "openerChoose", itemId: "direct" })} aria-label="定开局节奏为直入仙途：开局即修炼" className={btn}>直入仙途</button>
                              <span className="text-[var(--dim)]">节奏可选、不强制——先经营慢起步、后提速；直入仙途起步快。</span>
                            </>}
                            {dp.opener.mode === "manage" && <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "manageInvest" })} aria-label={`经营一年：投入 ${dp.opener.costPerYear} 灵石与一年时间，经营产出 ${dp.opener.yieldPerYear} 灵石`} className={btnMain}>经营一年（投 {dp.opener.costPerYear} 灵石 · 产出 {dp.opener.yieldPerYear}）</button>}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🎯 每世主修 · 一世一方向（主修收益 +{dp.mainCraft.bonusPct}% / 其余 {dp.mainCraft.offPct}%{dp.mainCraft.current ? ` · 本世已定` : " · 尚未定，选定本世不可改"}）{dp.mainCraft.crowned ? " · 本世终点称号已领" : ""}</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {dp.mainCraft.kinds.map((k) => (
                              <div key={k.kind} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{k.label}{k.isMain ? "（主修）" : ""}</b>
                                <span className="text-[var(--dim)]">Lv{k.level} · 本世实操 {k.uses} 次{k.isMain ? ` · 终点进度 ${k.uses}/${dp.mainCraft.endpointUses}` : ""} · 当前收益修正 {k.yieldPct > 0 ? `+${k.yieldPct}` : k.yieldPct}%</span>
                                {!dp.mainCraft.current && <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "mainSet", itemId: k.kind })} aria-label={`定本世主修为${k.label}，选定后本世不可改`} className={btn}>定为主修</button>}
                                {k.isMain && !dp.mainCraft.crowned && <button type="button" disabled={busy || k.uses < dp.mainCraft.endpointUses} onClick={() => onCraftDepth({ kind: "mainClaim" })} aria-label={`领取本世主修终点称号：主修${k.label}实操满 ${dp.mainCraft.endpointUses} 次可领`} className={btnMain}>领本世终点</button>}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🧮 行商 · 以物易物经营人脉（已跑 {dp.peddle.runs} 趟 · 每趟人脉情谊 +{dp.peddle.bondPerTrade}）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {dp.peddle.trades.map((t) => (
                              <div key={t.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{t.name}</b>
                                <span className="text-[var(--dim)]">出 {t.giveText} → 得 {t.getStones} 灵石（与坊市价对齐、无套利）</span>
                                <button type="button" disabled={busy || !t.affordable} onClick={() => onCraftDepth({ kind: "peddle", itemId: t.id })} aria-label={`行商${t.name}：出${t.giveText}，得 ${t.getStones} 灵石并涨人脉`} className={btn}>跑商</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">⚗️ 炼丹体系深度 · 12 丹方 / 品质 12 级 / 熟练度四阶段（现：{dp.alchemyDepth.stageName}阶段 · 炼丹难度 {dp.alchemyDepth.dc}）</span>
                          <div className="mt-1 space-y-1 pl-1">
                            {dp.alchemyDepth.recipes.map((r) => (
                              <div key={r.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{r.name}</b>
                                <span className="text-[var(--dim)]">{r.kind === "heal" ? "疗伤" : r.kind === "cult" ? "修为" : "破境"}丹效 {r.amount} · 备料 {r.costStones} 灵石 · 配伍 {r.comboText}{r.unlocked ? "" : ` · 需${dp.alchemyDepth.stages[r.minStage - 1]?.name ?? ""}阶段`}</span>
                                <button type="button" disabled={busy || !r.unlocked} onClick={() => onCraftDepth({ kind: "depthAlchemy", itemId: r.id })} aria-label={`按深度丹方炼${r.name}，品质按判定在常规到无暇十二级里定档`} className={btn}>炼制</button>
                              </div>
                            ))}
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-[var(--dim)]">自由配药（选三味 · {dp.alchemyDepth.freeMixCost} 灵石）：</span>
                              {dp.alchemyDepth.materials.map((m) => (
                                <button key={m.id} type="button" disabled={busy} onClick={() => setMixMats((prev) => prev.includes(m.id) ? prev.filter((x) => x !== m.id) : prev.length >= 3 ? prev : [...prev, m.id])} aria-label={`${mixMats.includes(m.id) ? "撤下" : "选入"}配药材料${m.name}`} className={mixMats.includes(m.id) ? btnMain : btn}>{m.name}{mixMats.includes(m.id) ? " ✓" : ""}</button>
                              ))}
                              <button type="button" disabled={busy || mixMats.length !== 3} onClick={() => onCraftDepth({ kind: "depthFreeMix", itemId: mixMats.join(",") })} aria-label="以所选三味材料自由配药：合上丹方成丹，合不上只剩灰烬且不透露原因" className={btnMain}>开炉配药</button>
                              <span className="text-[var(--dim)]">探索式：合不上只报「炉中只剩灰烬」，不透露原因。</span>
                            </div>
                            {dp.alchemyDepth.pills.map((pl) => (
                              <div key={`${pl.name}-${pl.qualityIdx}`} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <b>{pl.name}（{pl.qualityName}）</b>
                                <span className="text-[var(--dim)]">单枚丹效 {pl.amount} · 库存 {pl.count} 枚</span>
                                <button type="button" disabled={busy} onClick={() => onCraftDepth({ kind: "useDepthPill", itemId: pl.name })} aria-label={`服用深度丹${pl.name}一枚，丹效 ${pl.amount}`} className={btn}>服用</button>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-song text-sm font-bold">🔨 锻造体系深度 · 走火扣寿元（失败惩罚逐阶明示、单次上限 {dp.forgeDepth.backfireCapYears} 年）</span>
                          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 pl-1">
                            {dp.forgeDepth.tiers.map((t) => (
                              <span key={t.tier} className="text-[var(--dim)]">{t.tier}阶{t.name}：失败走火 −{t.backfireYears} 年寿元</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                  <p className="font-bold text-[var(--dim)]">任务大厅 · 临渊坊市（已办妥 {sw.taskHall.completed} 桩 · 未办妥 {sw.taskHall.failed} 桩 · 同时可接 {sw.taskHall.maxActive} 桩）</p>
                  {sw.taskHall.active.map((t) => (
                    <div key={t.id} className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-song text-sm font-bold">{t.title}</span>
                      <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5">{t.typeLabel}</span>
                      <span className="text-[var(--dim)]">进度 {t.progress}/{t.need}{t.done ? " · 已达成，回大厅结算" : ` · 余 ${t.monthsLeft} 月`} · 报酬 {t.rewardText}</span>
                      {t.done
                        ? <button type="button" disabled={busy || !sw.taskHall.atMarket} onClick={() => onTaskHall("claim", t.id)} aria-label={`在大厅结算任务${t.title}`} className="rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">结算领赏</button>
                        : <button type="button" disabled={busy} onClick={() => onTaskHall("abandon", t.id)} aria-label={`撕下大厅任务${t.title}，无惩罚`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">撕下</button>}
                    </div>
                  ))}
                  {sw.taskHall.offered.map((t) => (
                    <div key={t.id} className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-song text-sm font-bold">{t.title}</span>
                      <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5">{t.typeLabel}</span>
                      <span className="text-[var(--dim)]">{t.desc}（办妥 {t.need} 回 · 限 {t.limitMonths} 月 · 报酬 {t.rewardText}）</span>
                      <button type="button" disabled={busy || !sw.taskHall.atMarket || sw.taskHall.active.length >= sw.taskHall.maxActive} onClick={() => onTaskHall("accept", t.id)} aria-label={`在大厅接取任务${t.title}`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">接取</button>
                    </div>
                  ))}
                  {sw.taskHall.offered.length === 0 && sw.taskHall.active.length === 0 && <p className="mt-1 text-[11px] text-[var(--dim)]">大厅的任务都办妥了。</p>}
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                  <p className="font-bold text-[var(--dim)]">采集制作 · 自采自制{sw.gatherCraft.gatherHere ? " · 此地可采集" : " · 采集去万兽山脉/北境雪原/天河飞瀑/百草灵田"}</p>
                  <p className="mt-1">材料：灵木 <b>{sw.gatherCraft.mats.wood}</b> · 山石 <b>{sw.gatherCraft.mats.stone}</b>
                    {sw.gatherCraft.weapon.id
                      ? <> · 在持武器 <b>{sw.gatherCraft.weapon.name}</b>（斗法判定 +{sw.gatherCraft.weapon.mightBonus}）</>
                      : <> · 尚无自制武器</>}
                    <button type="button" disabled={busy || !sw.gatherCraft.gatherHere || apShort("craft")} onClick={() => onGatherCraft("gather")}
                      aria-label={`在野外采集灵木与山石，耗行动点${apCost("craft")}`}
                      className="ml-2 rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                      {pendingKey === "gathercraft:gather" ? "…" : "采集一回"}
                    </button>
                  </p>
                  <div className="mt-1.5 space-y-1.5">
                    {sw.gatherCraft.recipes.map((r) => (
                      <div key={r.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-song text-sm font-bold">{r.name}</span>
                        <span className="text-[var(--dim)]">{r.desc}（灵木 ×{r.woodCost} · 山石 ×{r.stoneCost}{r.kind === "supply" ? ` · 行囊 ${r.held} 份` : ""}）</span>
                        <button type="button" disabled={busy || !r.affordable || apShort("craft")} onClick={() => onGatherCraft("make", r.id)}
                          aria-label={`制作${r.name}，耗灵木${r.woodCost}、山石${r.stoneCost}`}
                          className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">制作</button>
                        {r.kind === "supply" && (
                          <button type="button" disabled={busy || r.held <= 0} onClick={() => onGatherCraft("use", r.id)}
                            aria-label={`吃一份${r.name}，回气血${r.healPct}%、灵力${r.mpPct}%`}
                            className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">食用</button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                  <p className="font-bold text-[var(--dim)]">心得帖 · 读帖涨熟领悟（d{sw.craftPosts.dieFaces} ≥ {sw.craftPosts.comprehendDc} 全额、否则一半 · 每帖冷却 {sw.craftPosts.refreshMonths} 月 · 帖学只进熟练度、不计破限）</p>
                  <div className="mt-1.5 space-y-1.5">
                    {sw.craftPosts.posts.map((p) => (
                      <div key={p.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-song text-sm font-bold">{p.title}</span>
                        <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5">{p.kindLabel} +{p.profGain}</span>
                        <span className="text-[var(--dim)]">{p.cooldownLeft > 0 ? `冷却中（余 ${p.cooldownLeft} 月）` : "可读"}</span>
                        <button type="button" disabled={busy || p.cooldownLeft > 0 || apShort("craft")} onClick={() => onCraftPost(p.id)}
                          aria-label={`读心得帖${p.title}，${p.kindLabel}熟练度至多加${p.profGain}`}
                          className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">
                          {pendingKey === `craftpost:${p.id}` ? "…" : "读帖"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5 text-xs leading-relaxed">
                  <p className="font-bold text-[var(--dim)]">凡人营生与仙官差事</p>
                  <p className="mt-1">
                    {sw.mortalJob.has
                      ? <>本世职业 <b>{sw.mortalJob.name}</b>（工钱 {sw.mortalJob.wage} 灵石/月 · 引荐人 {sw.mortalJob.npcName}）：{sw.mortalJob.blurb}</>
                      : <>本世未掷中凡人职业（职业于降生时掷定，进行中的世不追溯补掷）。</>}
                    {sw.mortalJob.has && (
                      <button type="button" disabled={busy || !sw.mortalJob.here || sw.mortalJob.workedThisMonth} onClick={() => onMortalWork()}
                        aria-label={`打工一回（${sw.mortalJob.name}），得工钱${sw.mortalJob.wage}灵石，每月一次，须在凡村或坊市`}
                        className="ml-2 rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                        {pendingKey === "mortalwork" ? "…" : sw.mortalJob.workedThisMonth ? "本月已打工" : "打工一回"}
                      </button>
                    )}
                  </p>
                  <p className="mt-1.5">
                    仙官：{sw.official.hasPost
                      ? <>在任 <b>{sw.official.postName}</b>（{sw.official.choreName}）· 声望 {sw.official.rep} · 连班 {sw.official.streak} 月</>
                      : <>尚未任职{sw.official.canApply ? "（去青云山门申请）" : "（须先入宗门）"}</>}
                    {sw.official.hasPost && (
                      <button type="button" disabled={busy || sw.official.workedThisMonth || apShort("craft")} onClick={() => onOfficialDuty("chore")}
                        aria-label={`办一回仙官差事（${sw.official.choreName}），每月一次`}
                        className="ml-2 rounded-full bg-[var(--accent)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                        {pendingKey === "official:chore" ? "…" : sw.official.workedThisMonth ? "本月已办差" : "办差一回"}
                      </button>
                    )}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {sw.official.posts.map((p) => (
                      <button key={p.id} type="button" disabled={busy || !sw.official.canApply || !sw.official.atSect || p.current} onClick={() => onOfficialDuty("apply", p.id)}
                        aria-label={p.current ? `已在任${p.name}` : `在青云山门申请仙官职位${p.name}，办差得灵石${p.stones}、声望${p.rep}`}
                        className={`rounded-full px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40 ${p.current ? "bg-[var(--accent)] text-[var(--on-bright)]" : "bg-[var(--surface2)]"}`}>
                        {p.name} · {p.choreName}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--dim)]">仙官连班赏：{sw.official.streakTiers.map((t) => `连班 ${t.streak} 月 +${t.bonusStones} 灵石${t.reached ? "（已达）" : ""}`).join(" · ")}；断档超一年连班重记。</p>
                </div>
              </div>
            );
          })()}
          {/* U-464 锻造台 + U-619 炼制双门槛：选一阶矿石开炉锻造法
              宝——开炉须炼器等级与境界双门槛同时达标（逐阶明示要
              求，未达项由服务端整形写进不可锻原因）；过门槛后代价
              先付（矿石 1 块 + 灵石），副职 d60 判定（炼器熟练度定
              骰面下限），成功按品阶从同一法宝池产出、守 U-618 门
              槛，失败矿石报废不扣寿元。 */}
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <p className="text-xs font-bold text-[var(--dim)]">锻造台 · 以矿石锻造法宝（耗 {costOf("craft")} 月 · 行动点 {apCost("craft")} · 计入炼器熟练度）</p>
            {/* U-486 炼器境界解锁线：逐境列出新解锁的可炼材料阶位。 */}
            <p className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
              {state.forge.unlocks.map((u) => (
                <span key={u.realmIdx} className={`rounded-full px-2 py-0.5 ${u.current ? "bg-[var(--accent)] font-bold text-[var(--on-bright)]" : u.unlocked ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                  {u.realmName}境{u.items.length > 0 ? ` 解锁 ${u.items.join("、")}` : " · 无新解锁"}
                </span>
              ))}
            </p>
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
                    <span className="text-[var(--dim)]">持有 {t.owned} 块 · 难度 {t.dc} · 灵石 {t.stoneCost} · 失败走火 −{t.backfireYears} 年寿元（U-499）</span>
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
          {/* 材料向上合成（U-306）：同阶矿石 3 块合 1 块高一阶；
              7 阶九炼合一（9 块合炼一件 7 阶法宝）。耗时与行动点
              同锻造，合成只升材料品阶、不改丹药配方。 */}
          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--dim)]"><GameIcon name="crystal-cluster" size={13} />材料合成 · 三合一向上（耗 {costOf("craft")} 月 · 行动点 {apCost("craft")}）</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">低阶矿石 3 块合 1 块高一阶；7 阶矿石 9 块「九炼合一」可合炼出一件 7 阶法宝——边角料攒到极处，也能攒成绝世宝物。</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {state.forge.tiers.map((t) => (
                <button key={t.id} type="button" disabled={busy || !!c.pendingEvent || !!c.route || apShort("craft") || t.owned < (t.tier < 7 ? 3 : 9)} onClick={() => onLivelihood({ kind: "synthesize", tier: t.tier })}
                  aria-label={t.tier < 7 ? `把 3 块${t.tier}阶${t.name}合成 1 块${t.tier + 1}阶矿石，现有 ${t.owned} 块` : `九炼合一：9 块 7 阶${t.name}合炼一件法宝，现有 ${t.owned} 块`}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                  {t.tier < 7 ? `${t.tier}阶三合一（${t.owned}/3）` : `7阶九炼合一（${t.owned}/9）`}
                </button>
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
                    <span className="block text-[11px] text-white/85">{locked ? (ls?.lockReason ?? "") : l.desc}{!locked && !here ? (ls?.ticketed ? ` · 🎫 门票直入 · 0 月 · 行动点 ${apCost("travel")}` : ` · 启程 ${travelOf(l.id)} 月 · 行动点 ${apCost("travel")}`) : ""}{!locked && !here && apShort("travel") ? ` · 行动点不足（余 ${ap.remaining}）` : ""}{!locked && ls && ls.decayPct < 100 ? ` · 本周收益 ${ls.decayPct}%` : ""}{!locked && ls ? ` · 事件${ls.densityWord}` : ""}</span>
                    {ls?.ticketed && (
                      <span className="mt-0.5 block text-[11px] font-bold text-[#ffe9a8]" aria-label={`${l.name}已被征服：持轮回门票，免境界门槛、免赶路耗时`}>
                        🎫 已征服 · 轮回门票（免门槛 · 免赶路）
                      </span>
                    )}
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

      {/* ===== 地图探索页：家族庄园（第 25 批 U-108/U-118，跨世建设） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="家族庄园" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="庄" /> 家族庄园 <span className="text-xs font-normal text-[var(--dim)]">跨世建设 · 投入在轮回结算时抉择（剩余灵石折点 / 修为转建），落定入庄、只升不降 · 惠及后代：降生起始灵石与在世修炼按等级加成</span></h2>
          <p className="mt-2 text-xs leading-relaxed">
            当前 <b>{state.manor.level} 级</b> · 累计建设点 {state.manor.points}
            <span className="text-[var(--dim)]">（历世投入：灵石 {state.manor.stonesIn} · 转化修为 {state.manor.cultIn}）</span>
            {state.manor.nextLevelIn >= 0
              ? <span className="text-[var(--dim)]"> · 再攒 {state.manor.nextLevelIn} 点升 {state.manor.level + 1} 级</span>
              : <span className="text-[var(--dim)]"> · 已满级</span>}
          </p>
          <p className="mt-1 text-xs text-[var(--dim)]">福荫：后代降生起始灵石 +{state.manor.startStones} · 在世修炼 +{state.manor.cultivatePct}%（本世已在生效，见角色页签）。</p>
        </section>
      )}

      {/* ===== 地图探索页：血脉传承（第 58 批 U-030/U-036/U-245 子嗣与谱系 + U-106 传人接力承领）——数值读 state.bloodline / state.heirRelay，与服务端同源 ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="血脉传承" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="脉" /> 血脉传承 <span className="text-xs font-normal text-[var(--dim)]">与道侣育下子嗣、记入跨世谱系 · 轮回时可循血脉投胎回自家后人身上（结算页选路）· 后人在世 {state.bloodline.spanLives} 世、代代添丁才不断（断绝 = 失去血脉投胎资格，不另设惩罚）</span></h2>
          <p className="mt-2 text-xs leading-relaxed">
            {state.bloodline.broken
              ? <>谱系已于第 {state.bloodline.brokenLife} 世断绝——与道侣再育子嗣，可另开新谱。</>
              : state.bloodline.active
                ? <>谱系延续中：累计延续 {state.bloodline.continuations} 世 · 在世后人 {state.bloodline.descendants.length} 位{state.bloodline.myGeneration > 0 ? ` · 你是第 ${state.bloodline.myGeneration} 代` : ""}。血脉降生继承面：起始灵石 +{state.bloodline.inheritStones}（随庄园等级）、家族声望起步 {state.bloodline.familyRepStart}、名望起步 {state.bloodline.fameStart}。</>
                : <>尚未开谱：与道侣（情谊 ≥{state.bloodline.partnerBondMin}）育下第一名子嗣，血脉自此成谱。</>}
          </p>
          {state.bloodline.descendants.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {state.bloodline.descendants.map((d) => (
                <li key={d.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs">
                  <b>第 {d.generation} 代 · {d.name}</b>
                  <span className="text-[var(--dim)]"> 资质「{d.aptitudeName}」 · 特长{d.specialty} · 生于第 {d.bornLife} 世 · 还能在世 {d.spanLeftLives} 世{d.spanLeftLives <= 0 ? "（本世结算时寿终出册）" : ""}</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" disabled={busy || !state.bloodline.canBeget} onClick={() => onBloodline({ kind: "beget" })} aria-label={state.bloodline.canBeget ? `与道侣「${state.bloodline.partnerName}」育下子嗣：耗 ${state.bloodline.costStones} 灵石与一次社交行动，子嗣入血脉名册（本世 ${state.bloodline.bornThisLife}/${state.bloodline.maxPerLife}）` : `育下子嗣不可用：${state.bloodline.begetBlockedReason}`} className="mt-3 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">与道侣育下子嗣（{state.bloodline.costStones} 灵石 · 本世 {state.bloodline.bornThisLife}/{state.bloodline.maxPerLife}）</button>
          {!state.bloodline.canBeget && <span className="ml-2 text-xs text-[var(--dim)]">{state.bloodline.begetBlockedReason}</span>}
          {state.heirRelay.has && (
            <div className="mt-4 border-t border-[var(--border)] pt-3">
              <p className="font-brush text-sm font-black"><Seal ch="继" /> 传人接力 · {state.heirRelay.heirName}（第 {state.heirRelay.fromLife} 世的传人）保管着前世的衣钵</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">功法、技艺与人脉不断代——快照原样、不打折，逐项承领（每项耗一次社交行动）；修为仍按轮回一成规矩走，不在此列。{state.heirRelay.allClaimed ? "已全部承领完毕。" : ""}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {state.heirRelay.techniques.map((t) => (
                  <button key={t.id} type="button" disabled={busy || t.claimed || t.frozen} onClick={() => onHeirRelay({ kind: "claimTechnique", techniqueId: t.id })} aria-label={t.claimed ? `《${t.name}》已承领` : t.frozen ? `承领《${t.name}》不可用：该功法正被宗门冻结` : `承领功法《${t.name}》：按前世快照恢复进度 ${t.points} 点${t.mastered ? "（已精通）" : ""}、不打折`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">《{t.name}》{t.mastered ? " · 精通" : ""} · {t.points} 点{t.claimed ? " · 已承领" : t.frozen ? " · 已冻结" : ""}</button>
                ))}
                {state.heirRelay.craft.length > 0 && (
                  <button type="button" disabled={busy || state.heirRelay.craftClaimed} onClick={() => onHeirRelay({ kind: "claimCraft" })} aria-label={state.heirRelay.craftClaimed ? "技艺手感已承领" : `承领技艺手感：${state.heirRelay.craft.map((x) => `${x.label} ${x.uses} 次`).join("、")}——各门取本世与前世快照的较高值`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">技艺（{state.heirRelay.craft.map((x) => `${x.label} ${x.uses}`).join(" · ")}）{state.heirRelay.craftClaimed ? " · 已承领" : ""}</button>
                )}
                {state.heirRelay.contacts.length > 0 && (
                  <button type="button" disabled={busy || state.heirRelay.contactsClaimed} onClick={() => onHeirRelay({ kind: "claimContacts" })} aria-label={state.heirRelay.contactsClaimed ? "人脉已承领" : `承领人脉：${state.heirRelay.contacts.map((x) => `${x.name}（情谊 ${x.bond}）`).join("、")}——按前世情谊原样续上`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">人脉（{state.heirRelay.contacts.map((x) => x.name).join("、")}）{state.heirRelay.contactsClaimed ? " · 已承领" : ""}</button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ===== 地图探索页：蓝图（第 25 批 U-117，得图 → 解锁 → 共鸣遇合） ===== */}
      {tab === "map" && mapSub === "random" && !c.dead && (
        <section aria-label="蓝图" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="图" /> 蓝图 <span className="text-xs font-normal text-[var(--dim)]">探索时偶能拾得前人图谱（跨世保留）· 花 {state.blueprints.unlockCostLegacy} 点传承点解锁后入共鸣池，后世探索时有机会凭图遇合本体（每图每世至多一次）· 已解锁 {state.blueprints.entries.filter((e) => e.state === "unlocked").length}/{state.blueprints.entries.length}</span></h2>
          <div className="mt-3 space-y-2">
            {state.blueprints.entries.map((e) => (
              <div key={e.id} className={`flex flex-wrap items-center gap-2 rounded-xl border p-3 ${e.state === "unlocked" ? "border-[var(--gold)] bg-[var(--gold-soft)]" : e.state === "found" ? "border-[var(--border)] bg-[var(--surface)]" : "border-[var(--border)] bg-[var(--surface2)] opacity-70"}`}>
                <p className="min-w-0 flex-1 text-xs font-bold">
                  {e.name}
                  <span className="ml-2 font-normal text-[var(--dim)]">{e.kind === "artifact" ? "法宝蓝图" : "功法蓝图"} · {e.state === "unlocked" ? (e.claimedThisLife ? "已入池 · 本世已遇合" : "已入池 · 本世探索可遇合") : e.state === "found" ? "已得图 · 待解锁" : "未得图 · 探索时偶能拾得"}</span>
                </p>
                {e.state === "found" && (
                  <button type="button" disabled={busy} onClick={() => onUnlockBlueprint(e.id)}
                    aria-label={`解锁蓝图「${e.name}」，耗传承点 ${state.blueprints.unlockCostLegacy}`}
                    className="rounded-lg border-2 border-[var(--gold)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">
                    {pendingKey === `blueprint:${e.id}` ? "解锁中…" : `解锁（${state.blueprints.unlockCostLegacy} 传承点）`}
                  </button>
                )}
              </div>
            ))}
          </div>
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
              {c.sectRankName && <span className="ml-2 text-xs font-normal text-[var(--dim)]">贡献 {c.sectContrib}{c.sectNext ? ` · 晋升${c.sectNext.name}需贡献 ${c.sectNext.contribNeed} + ${state.realmNames[c.sectNext.realmNeed] ?? ""}境${c.sectNext.grantName ? ` · 晋升赐宝「${c.sectNext.grantName}」` : ""}` : " · 已至圣子"}</span>}
            </span>
            <span className="ml-auto text-[var(--accent)]" aria-hidden>{showSect ? "▾" : "▸"}</span>
          </button>
          {showSect && (<>
          <div className="mt-2 flex flex-wrap gap-2">
            {!c.sectRankName && (
              <button type="button" disabled={busy || !!c.pendingEvent || c.locationId !== "sect"} onClick={() => onSect("join")}
                aria-label={c.sectAdmission ? `拜入青云宗：按灵根准入将为${c.sectAdmission.rankName}${c.sectAdmission.cacheBumped ? "（前世遗藏联动，准入上提一阶）" : ""}` : "拜入青云宗"}
                className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">
                {c.locationId === "sect" ? `拜入青云宗${c.sectAdmission ? `（准入 · ${c.sectAdmission.rankName}）` : ""}` : "拜入宗门（需身在青云山门）"}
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
                  {c.sectNext ? `晋升${c.sectNext.name}${canPromote ? "" : "（条件未满）"}` : "已至圣子之位"}
                </button>
                <button type="button" disabled={busy || !!c.pendingEvent || c.sectRankId === "menial"} onClick={() => onSect("stipend")}
                  aria-label={c.sectRankId === "menial" ? "杂役弟子没有月俸：先接差事攒贡献，晋升外门弟子后才有月俸" : "领月俸，每世一次"}
                  className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
                  {c.sectRankId === "menial" ? "月俸（杂役无俸）" : "领月俸（每世一次）"}
                </button>
              </>
            )}
          </div>
          {/* U-174/U-184：未入门时明示准入结果——按灵根定阶、
              前世高品质遗藏可上提一阶，点拜入之前就看得见。 */}
          {!c.sectRankName && c.sectAdmission && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
              准入（按灵根）：{c.sectAdmission.note}，将为<b className="text-[var(--text)]">{c.sectAdmission.rankName}</b>。
              {c.sectAdmission.cacheBumped && <span className="font-bold text-[var(--gold)]">前世遗藏里有高品质宝物，山门看在家底份上，准入上提一阶。</span>}
            </p>
          )}
          {/* U-185：杂役熬资历进度——已历年月 + 晋升外门门槛。 */}
          {c.sectRankId === "menial" && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
              杂役熬资历：已历 {Math.floor(c.sectServiceMonths / 12)} 年 {c.sectServiceMonths % 12} 个月 · 贡献 {c.sectContrib}/{c.sectNext?.contribNeed ?? 30} 晋升外门弟子 · 杂役满十年宗门另记资历贡献 +10 · 在宗弟子探索时仇敌寻仇更少，斗法败北时宗门巡逻可能解围（宗门庇护）。
            </p>
          )}
          {c.sectRankName && c.sectRankId !== "menial" && (
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">宗门庇护：在宗弟子探索时仇敌忌惮宗门巡逻、寻仇概率减半；斗法败北时巡逻弟子可能赶到解围，伤势全数避过。</p>
          )}
          <p className="mt-1.5 text-[11px] text-[var(--dim)]">位阶越高，修炼越快（内门 +2 / 真传 +4 / 长老 +6 / 圣子 +8）；晋升内门 / 真传 / 长老时宗门另赐一件法宝（已持有本命法宝时折作灵石）；宗门身份不跨世继承，轮回后重新入门。</p>
          {/* 第 31 批 U-175：位阶特权表——当前位阶特权 + 下一阶特权（pools.sectRanks 全表口径）。 */}
          {c.sectRankId && (() => { const cur = state.pools.sectRanks.find((r) => r.id === c.sectRankId); const nxt = c.sectNext ? state.pools.sectRanks.find((r) => r.name === c.sectNext!.name) : undefined; return cur ? (
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
              <b className="text-[var(--text)]">{cur.name}特权</b>：{cur.privileges.length > 0 ? cur.privileges.join("；") : "暂无特权——先熬资历晋升。"}
              {nxt && <span> 下一阶<b className="text-[var(--text)]">{nxt.name}</b>：{nxt.privileges.join("；")}。</span>}
            </p>
          ) : null; })()}
          {/* U-169 宗门档案：设定/道统/驻地/疗伤/行事风格/任务倾向/传承功法 */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">青云宗 · 宗门档案 <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{state.sectArchive.styleName}</span></p>
            <dl className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[var(--dim)]">
              <div><dt className="inline font-bold text-[var(--text)]">宗旨</dt><dd className="inline">：{state.sectArchive.tenet}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">道统</dt><dd className="inline">：{state.sectArchive.lineage}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">驻地</dt><dd className="inline">：{state.sectArchive.base}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">疗伤</dt><dd className="inline">：{state.sectArchive.healing}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">行事风格</dt><dd className="inline">：{state.sectArchive.styleDesc}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">任务倾向</dt><dd className="inline">：{state.sectArchive.taskTendency}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">传承功法</dt><dd className="inline">：{state.sectArchive.techniqueNames.join("、")}</dd></div>
              {/* 第 30 批 U-160：门派成长路线（专属功法池/技能倾向/掉落倾向，均为实结算） */}
              <div><dt className="inline font-bold text-[var(--text)]">成长路线 · 专属功法池</dt><dd className="inline">：{state.sectArchive.routeTechniqueNames.join("、")}——青云弟子可经「宗门传功」学得（按境界解锁）</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">成长路线 · 技能倾向</dt><dd className="inline">：{state.sectArchive.routeSkillText}</dd></div>
              <div><dt className="inline font-bold text-[var(--text)]">成长路线 · 掉落倾向</dt><dd className="inline">：{state.sectArchive.routeDropText}</dd></div>
            </dl>
          </div>
          </>)}
        </section>
      )}

      {/* ===== 第 57 批：宗门去留（U-146 判门 / U-147 叛出 / U-148 自创绝技 / U-164 剥离与跨世惩罚 / U-181 卧底 / U-182 化名）——数值读 state.turncoat，与服务端同源 ===== */}
      {tab === "sect" && sectSub === "main" && !c.dead && (() => { const tc = state.turncoat; const alive = !c.dead; const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40"; const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40"; return (
        <section aria-label="宗门去留" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="去" /> 宗门去留 <span className="text-xs font-normal text-[var(--dim)]">叛出 · 判门 · 自创绝技 · 卧底 · 化名——进门容易，出门有价</span></h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
            剥离规矩（叛出/判门/被逐同此）：清位阶与宗门贡献、冻结本门绝学进阶（已学层数保留）、并记入跨世档案——每条记录让日后每次重新拜入的定阶降 {tc.demoteSteps > 0 ? "（当前档案 " + tc.betrayalRecords + " 条，降 " + tc.demoteSteps + " 阶）" : "一阶"}，封顶 2 阶。
            {tc.betrayalRecords > 0 && <> 你档案里现有 <b className="text-[var(--text)]">{tc.betrayalRecords} 条</b>叛出/被逐记录。</>}
            {tc.frozenTechs.length > 0 && <> 当前冻结中的本门功法：{tc.frozenTechs.map((t) => `《${t.name}》`).join("、")}（重新拜入即解冻）。</>}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy || !alive || !c.sectRankId || tc.undercover.active} onClick={() => onSectTurncoat({ kind: "leave" })} aria-label={!c.sectRankId ? "叛出宗门不可用：你尚未入门" : tc.undercover.active ? "叛出宗门不可用：卧底未了，先了结卧底" : "叛出宗门：清位阶与贡献、冻结本门绝学进阶、记一条跨世惩罚记录"} className={btn}>叛出宗门</button>
            <button type="button" disabled={busy || !alive || !tc.canDefect || tc.undercover.active} onClick={() => onSectTurncoat({ kind: "defect" })} aria-label={tc.canDefect ? "判门跳槽：本门绝学已学全，按规矩学成判门（剥离与记录同叛出）" : `判门跳槽不可用：须先学全本门绝学（现 ${tc.routeTechs.filter((t) => t.learned).length}/${tc.routeTechs.length} 门：${tc.routeTechs.map((t) => `${t.name}${t.learned ? "✓" : ""}`).join("、")}）`} className={btn}>判门跳槽{tc.canDefect ? "" : `（绝学 ${tc.routeTechs.filter((t) => t.learned).length}/${tc.routeTechs.length}）`}</button>
          </div>
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">自创绝技 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">汇集 {tc.artMinPools} 门以上绝学合成 · 每源耗 {tc.artCostPoints} 点使用点数 · 就绪来源 {tc.artReadyPools}/{tc.artMinPools}</span></p>
            {tc.customArt ? (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">《{tc.customArt.name}》——源出{tc.customArt.sourceNames.map((n) => `《${n}》`).join("、")}；修炼加成 +{tc.customArt.effectivePct}%（基础 +{tc.customArt.bonusPct}%{tc.customArt.mastered ? "，已精通升档" : ""}），绝技进度 {tc.customArt.points}/{tc.customArt.totalPoints} 点。</p>
                <button type="button" disabled={busy || !alive || tc.customArt.mastered} onClick={() => onSectTurncoat({ kind: "artPractice" })} aria-label={tc.customArt.mastered ? `《${tc.customArt.name}》已精通` : `单独修炼自创绝技《${tc.customArt.name}》：耗修炼行动点与月数，进度 + 点数，修满精通升档`} className={`mt-2 ${btn}`}>{tc.customArt.mastered ? "已精通" : `修炼《${tc.customArt.name}》`}</button>
              </>
            ) : (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{tc.artPools.map((p) => `${p.poolName}：${p.techName ? `《${p.techName}》${p.points} 点${p.ready ? "（就绪）" : ""}` : "未学"}`).join(" · ")}</p>
                <button type="button" disabled={busy || !alive || tc.artReadyPools < tc.artMinPools} onClick={() => onSectTurncoat({ kind: "createArt" })} aria-label={tc.artReadyPools < tc.artMinPools ? `自创绝技不可用：就绪来源只有 ${tc.artReadyPools} 门，须 ${tc.artMinPools} 门以上（每源绝学使用点数须攒够 ${tc.artCostPoints}）` : "合成自创绝技：扣各源绝学使用点数、按来源加成折算封顶"} className={`mt-2 ${btnMain}`}>合成自创绝技</button>
              </>
            )}
          </div>
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">卧底 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">潜入他宗积功名 · 期间原宗门差事/晋升/月俸冻结 · 暴露即被逐</span></p>
            {tc.undercover.active ? (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">正潜伏于「{tc.undercover.sectName}」：功名 {tc.undercover.merit}/{tc.undercover.meritNeed}（在青云山门办卧底差事积攒；满额功成——贡献与偷学的功法一并到账）。</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" disabled={busy || !alive || c.locationId !== "sect"} onClick={() => onSectTurncoat({ kind: "coverWork" })} aria-label={c.locationId !== "sect" ? "办卧底差事不可用：须身在青云山门交接" : "办卧底差事：耗宗门差事行动点与月数，功名 +1，有暴露之险"} className={btnMain}>办卧底差事{c.locationId !== "sect" ? "（须回山门）" : ""}</button>
                  <button type="button" disabled={busy || !alive} onClick={() => onSectTurncoat({ kind: "coverAbort" })} aria-label="放弃卧底：功名清零、无惩罚，原宗门事务解冻" className={btn}>放弃卧底</button>
                </div>
              </>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {tc.undercover.targets.map((t) => (
                  <button key={t.sectId} type="button" disabled={busy || !alive || !c.sectRankId} onClick={() => onSectTurncoat({ kind: "coverStart", itemId: t.sectId })} aria-label={!c.sectRankId ? "接卧底任务不可用：须先是青云弟子" : `接卧底任务潜入${t.sectName}：功成可得其功法《${t.techniqueName}》`} className={btn}>潜入{t.sectName}（图《{t.techniqueName}》）</button>
                ))}
              </div>
            )}
          </div>
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">化名双身份 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">切换耗行动点 · 暗中行事攒声望换灵石 · 败露则化名作废、名望受损</span></p>
            {!tc.alias.has ? (
              <button type="button" disabled={busy || !alive || c.realmIdx < tc.alias.minRealmIdx} onClick={() => onSectTurncoat({ kind: "aliasStart" })} aria-label={c.realmIdx < tc.alias.minRealmIdx ? `立化名不可用：须境界序号不低于 ${tc.alias.minRealmIdx}` : "立一个化名第二身份"} className={`mt-2 ${btnMain}`}>立化名{c.realmIdx < tc.alias.minRealmIdx ? `（须境界序号 ${tc.alias.minRealmIdx}）` : ""}</button>
            ) : tc.alias.exposed ? (
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">化名「{tc.alias.name}」已经败露作废——本世不可再立新名。</p>
            ) : (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">化名「{tc.alias.name}」· 声望 {tc.alias.rep} · 当前以{tc.alias.active ? "化名" : "本尊"}行事。</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" disabled={busy || !alive} onClick={() => onSectTurncoat({ kind: "aliasSwitch" })} aria-label={`切换身份（耗社交行动点）：现以${tc.alias.active ? "本尊" : "化名"}行事`} className={btn}>{tc.alias.active ? "换回本尊" : `换上化名「${tc.alias.name}」`}</button>
                  <button type="button" disabled={busy || !alive || !tc.alias.active} onClick={() => onSectTurncoat({ kind: "aliasAct" })} aria-label={!tc.alias.active ? "化名行事不可用：先切换成化名" : "以化名暗中行事：掷点判定，成则声望与灵石入账，败则可能败露"} className={btnMain}>化名行事</button>
                </div>
              </>
            )}
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">
            跨世重建账：历世重建 {tc.rebuilds.count} 次{tc.rebuilds.tierName ? ` · 教训档「${tc.rebuilds.tierName}」——日后重建宗门时繁荣到账 +${tc.rebuilds.bonusPct}%` : "（尚无成档教训）"}；迁徙重建累计 {tc.migrations} 次（结算期可选路）。
          </p>
        </section>
      ); })()}

      {/* ===== 修炼宗门页：宗门经营（第 28 批 U-135/U-136/U-140/U-141 + U-133 乘区 / U-134 槽位 / U-145 并行面板） ===== */}
      {tab === "sect" && sectSub === "main" && !c.dead && (
        <section aria-label="宗门经营" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="营" /> 宗门经营 <span className="text-xs font-normal text-[var(--dim)]">弟子 · 宝地 · 自建门派（本世经营，轮回不带走）</span></h2>

          {/* U-145 并行经营面板：门派建设与家园经营的加成汇总（只汇总、不新增数值） */}
          <div className="mt-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">经营总览 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">门派与家园并行 · 投入共用年度行动点（余 {state.sectEstate.panel.actionPointsRemaining}/{state.sectEstate.panel.actionPointsAnnual}）</span></p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">
              洞府聚灵阵 {state.sectEstate.panel.caveLevel} 级 · 灵田副职「{state.sectEstate.panel.farmLevelName || "未入门"}」 · 家族庄园 {state.sectEstate.panel.manorLevel} 级 · 宗门宝地修炼加成 +{state.sectEstate.panel.treasuresCultPct}% · 四乘区合计修炼加成约 +{state.sectEstate.panel.zonesTotalPct}%
            </p>
            {/* U-133 修炼乘区：四区独立结算、区内相加封顶、区间相乘 */}
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {c.multiplierZones.map((z) => (
                <div key={z.id} className="rounded-lg bg-[var(--surface2)] px-2 py-1.5">
                  <p className="text-xs font-bold">{z.name}区 <span className="text-[var(--accent)]">+{z.pct}%</span> <span className="font-normal text-[var(--dim)]">/ 封顶 {z.capPct}%</span></p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--dim)]">{z.sources.length ? z.sources.map((s) => `${s.label} +${s.pct}%`).join("、") : z.id === "avatar" ? "暂无分身类加成来源，此区恒 ×1.00" : "暂无来源"}</p>
                </div>
              ))}
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--dim)]">乘区口径：区内来源相加（不互相稀释）、区间相乘——法宝换了不吃命格的份，宝地建了不占法宝的区。境界槽位（U-134）：本世同修功法 {c.realmSlots.techniqueUsed}/{c.realmSlots.techniqueCap} 门 · 承世玉套装 {c.realmSlots.jadePieces}/{c.realmSlots.jadePieceCap} 件（随境界解锁）。</p>
          </div>

          {/* U-135/U-141 弟子名册 */}
          <div className="mt-3">
            <p className="font-song text-sm font-bold">门下弟子 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">{state.sectEstate.disciples.length}/{state.sectEstate.rosterCap} 人 · 成长与产出按月结算（推进时间时入账）</span></p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">宗门小队 {state.sectEstate.squad.size}/{state.sectEstate.squad.maxMembers} 人 · 斗法助战加成 +{state.sectEstate.squad.bonus}（封顶 +{state.sectEstate.squad.bonusCap}，与主角战力分开计）· 编队弟子出战操练、月成长减半 · 斗法败北随队弟子受伤休养</p>
            {state.sectEstate.disciples.length === 0 && <p className="mt-1 text-xs text-[var(--dim)]">名册空空。招募来的弟子资质、特长、寿元全凭天意——偶尔会招到万里挑一的天骄。</p>}
            <div className="mt-1.5 space-y-2">
              {state.sectEstate.disciples.map((d) => (
                <div key={d.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <p className="text-sm"><b>{d.name}</b> <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px]">资质 · {d.aptitudeName}</span> <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px]">特长 · {d.specialty}</span> <span className="ml-1 text-xs text-[var(--dim)]">{d.realmName}境 · 修为 {d.cult} · {d.ageYears}/{d.lifespanYears} 岁</span>{d.inSquad && <span className="ml-1 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">小队出战</span>}{d.injuredMonthsLeft > 0 && <span className="ml-1 rounded bg-[var(--red)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">受伤 · 余 {d.injuredMonthsLeft} 月</span>}{d.mission && <span className="ml-1 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold">{d.mission.kind === "errand" ? "外出办差" : "下秘境"} · 余 {d.mission.monthsLeft} 月</span>}{d.craftTask && <span className="ml-1 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold">{d.craftTask.kind === "alchemy" ? "代工炼丹" : "代工炼器"} · 余 {d.craftTask.monthsLeft} 月</span>}<span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px]">人情 · {d.favor}/{state.sectEstate.legacy.favors.cap}</span>{d.favorAiding && <span className="ml-1 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">援手已生效</span>}<span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px]">辈分 · {d.genLabel}</span>{d.isSteward && <span className="ml-1 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold">值年执事</span>}{d.stationed && <span className="ml-1 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold">驻守县城 · 月产 {d.stationStones} 灵石</span>}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <button type="button" disabled={busy || !!c.pendingEvent || (d.injuredMonthsLeft > 0 && !d.inSquad) || (!d.inSquad && state.sectEstate.squad.size >= state.sectEstate.squad.maxMembers)}
                      aria-label={d.inSquad ? `把${d.name}撤出小队` : `把${d.name}编入六人小队（斗法时助战）`}
                      onClick={() => onSectActivity({ kind: "squadToggle", discipleId: d.id })}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50 ${d.inSquad ? "bg-[var(--ink)] text-[var(--on-ink)]" : "bg-[var(--surface2)]"}`}>
                      {d.inSquad ? "撤出小队" : "编入小队"}
                    </button>
                    {/* 第 31 批 U-173/U-177：派弟子外出办差 / 下秘境（差遣中不成长、不产出、不出战）。 */}
                    {!d.mission && d.injuredMonthsLeft <= 0 && !d.inSquad && (
                      <>
                        <button type="button" disabled={busy || !!c.pendingEvent}
                          aria-label={`派${d.name}外出办差：${state.sectEstate.missions.errand.months} 个月，归来带回灵石 ${d.errandStones}（按弟子境界计）`}
                          onClick={() => onDiscipleDispatch({ discipleId: d.id, kind: "errand" })}
                          className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                          {pendingKey === "dispatch:errand" ? "差遣中…" : `外出办差（${state.sectEstate.missions.errand.months} 月 · +${d.errandStones} 灵石）`}
                        </button>
                        <button type="button" disabled={busy || !!c.pendingEvent || c.stones < state.sectEstate.missions.realm.costStones}
                          aria-label={`派${d.name}下秘境探宝：盘缠 ${state.sectEstate.missions.realm.costStones} 灵石，${state.sectEstate.missions.realm.months} 个月，生还率约 ${d.realmSurvivePct}%，归来带回灵石 ${d.realmStones}，折损则弟子陨落（永久损失）`}
                          onClick={() => onDiscipleDispatch({ discipleId: d.id, kind: "realm" })}
                          className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                          {pendingKey === "dispatch:realm" ? "差遣中…" : `下秘境（盘缠 ${state.sectEstate.missions.realm.costStones} · 生还 ${d.realmSurvivePct}% · +${d.realmStones} 灵石）`}
                        </button>
                      </>
                    )}
                    {d.mission && <span className="text-[11px] text-[var(--dim)]">差遣中：不成长、不产出、不出战，期满自动归来结算。</span>}
                    {/* 第 37 批 U-232：弟子代工炼丹/炼器（代工期
                        间不修炼、不产出，期满按资质与特长结算）。 */}
                    {!d.craftTask && !d.mission && !d.stationed && d.injuredMonthsLeft <= 0 && d.secludedMonthsLeft <= 0 && (
                      <>
                        <button type="button" disabled={busy || !!c.pendingEvent}
                          aria-label={`指派${d.name}代工炼丹：${state.sectEstate.spiritArray.craftMonths} 个月，期间不修炼、不走方向产出，期满按资质与特长产出聚气丹（品质凭本事）`}
                          onClick={() => onDiscipleCraft({ kind: "assign", discipleId: d.id, craft: "alchemy" })}
                          className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                          {pendingKey === `disciplecraft:assign:${d.id}` ? "指派中…" : `代工炼丹（${state.sectEstate.spiritArray.craftMonths} 月）`}
                        </button>
                        <button type="button" disabled={busy || !!c.pendingEvent}
                          aria-label={`指派${d.name}代工炼器：${state.sectEstate.spiritArray.craftMonths} 个月，期间不修炼、不走方向产出，期满按资质与特长产出一件法宝（品质凭本事）`}
                          onClick={() => onDiscipleCraft({ kind: "assign", discipleId: d.id, craft: "forge" })}
                          className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                          代工炼器（{state.sectEstate.spiritArray.craftMonths} 月）
                        </button>
                      </>
                    )}
                    {d.craftTask && (
                      <button type="button" disabled={busy || !!c.pendingEvent}
                        aria-label={`召回代工中的${d.name}：未到期召回无产出，恢复修炼与营生`}
                        onClick={() => onDiscipleCraft({ kind: "cancel", discipleId: d.id })}
                        className="rounded-full bg-[var(--ink)] px-2.5 py-1 text-[11px] font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-50">
                        {pendingKey === `disciplecraft:cancel:${d.id}` ? "召回中…" : "召回代工（无产出）"}
                      </button>
                    )}
                    {/* 第 33 批 U-197：派驻世俗县城（长期驻守、按月产出）与召回。 */}
                    {d.stationed ? (
                      <button type="button" disabled={busy || !!c.pendingEvent}
                        aria-label={`把驻守县城的${d.name}召回门中，恢复修炼与方向产出`}
                        onClick={() => onSectGroup({ kind: "stationRecall", discipleId: d.id })}
                        className="rounded-full bg-[var(--ink)] px-2.5 py-1 text-[11px] font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-50">
                        {pendingKey === "group:stationRecall" ? "召回中…" : "召回（恢复修炼）"}
                      </button>
                    ) : !d.mission && d.injuredMonthsLeft <= 0 && !d.inSquad && (
                      <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation}
                        aria-label={`派${d.name}驻守世俗县城：期间不可修炼、不可出战，改为按月产出灵石约 ${d.stationStones}（按弟子境界计，值年执事另有辈分份额加成）`}
                        onClick={() => onSectGroup({ kind: "stationAssign", discipleId: d.id })}
                        className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                        {pendingKey === "group:stationAssign" ? "派驻中…" : `派驻县城（月产 ${d.stationStones} 灵石）`}
                      </button>
                    )}
                    {d.stationed && <span className="text-[11px] text-[var(--dim)]">派驻中：不修炼、不走方向产出、不出战——县城供奉按月入账。</span>}
                    {/* 第 34 批：U-200 忠诚（自建门派欠俸掉忠诚、见底离宗）/ U-208 犯戒待审与审判三处置、罚闭关余月。 */}
                    <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px]">忠诚 · {d.loyalty}</span>
                    {d.secludedMonthsLeft > 0 && <span className="rounded bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-ink)]">罚闭关 · 余 {d.secludedMonthsLeft} 月</span>}
                    {d.pendingTrial && (
                      <>
                        <span className="rounded bg-[var(--red)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">犯戒待审 · {d.preceptName}（第 {d.infractions} 回）</span>
                        <button type="button" disabled={busy || !!c.pendingEvent || c.stones < state.sectEstate.group.growth.precepts.fineStones}
                          aria-label={`审判${d.name}：罚灵石 ${state.sectEstate.group.growth.precepts.fineStones}（门中公账出），以儆效尤`}
                          onClick={() => onSectGrowth({ kind: "preceptTrial", discipleId: d.id, penalty: "fine" })}
                          className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                          {pendingKey === "growth:preceptTrial" ? "审判中…" : `罚灵石 ${state.sectEstate.group.growth.precepts.fineStones}`}
                        </button>
                        <button type="button" disabled={busy || !!c.pendingEvent}
                          aria-label={`审判${d.name}：罚闭关 ${state.sectEstate.group.growth.precepts.seclusionMonths} 个月，期间不修炼不产出`}
                          onClick={() => onSectGrowth({ kind: "preceptTrial", discipleId: d.id, penalty: "seclusion" })}
                          className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                          罚闭关 {state.sectEstate.group.growth.precepts.seclusionMonths} 月
                        </button>
                        <button type="button" disabled={busy || !!c.pendingEvent}
                          aria-label={`审判${d.name}：逐出师门（名册除名，宗门声望 −${state.sectEstate.group.growth.precepts.prestigeLossOnExpel}）`}
                          onClick={() => onSectGrowth({ kind: "preceptTrial", discipleId: d.id, penalty: "expel" })}
                          className="rounded-full bg-[var(--red)] px-2.5 py-1 text-[11px] font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
                          逐出师门
                        </button>
                      </>
                    )}
                    {/* 第 32 批 U-180：师门人情——赠礼/帮忙逐人攒人情，达门槛同门在斗法与探索中援手。 */}
                    <button type="button" disabled={busy || !!c.pendingEvent || c.stones < state.sectEstate.legacy.favors.giftStones || d.favor >= state.sectEstate.legacy.favors.cap}
                      aria-label={`给同门${d.name}赠礼维系人情：耗灵石 ${state.sectEstate.legacy.favors.giftStones}，人情 +${state.sectEstate.legacy.favors.giftFavor}（现 ${d.favor}/${state.sectEstate.legacy.favors.cap}，攒到 ${state.sectEstate.legacy.favors.aidThreshold} 后斗法与探索有援手加成）`}
                      onClick={() => onSectLegacy({ kind: "favorGift", discipleId: d.id })}
                      className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "legacy:favorGift" ? "赠礼中…" : `赠礼（灵石 ${state.sectEstate.legacy.favors.giftStones} · 人情 +${state.sectEstate.legacy.favors.giftFavor}）`}
                    </button>
                    <button type="button" disabled={busy || !!c.pendingEvent || d.favor >= state.sectEstate.legacy.favors.cap}
                      aria-label={`帮同门${d.name}办事维系人情：耗行动点与时间，人情 +${state.sectEstate.legacy.favors.helpFavor}（现 ${d.favor}/${state.sectEstate.legacy.favors.cap}）`}
                      onClick={() => onSectLegacy({ kind: "favorHelp", discipleId: d.id })}
                      className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "legacy:favorHelp" ? "帮忙中…" : `帮忙（人情 +${state.sectEstate.legacy.favors.helpFavor}）`}
                    </button>
                    {state.sectEstate.directions.map((dir) => (
                      <button key={dir.id} type="button" disabled={busy || !!c.pendingEvent || d.direction === dir.id}
                        aria-label={`为${d.name}安排修炼方向：${dir.name}（${dir.yieldText}）`}
                        onClick={() => onSectEstate({ kind: "assign", discipleId: d.id, direction: dir.id })}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition active:scale-95 ${d.direction === dir.id ? "bg-[var(--accent)] text-[var(--on-bright)]" : "bg-[var(--surface2)]"}`}>
                        {dir.name}{d.direction === dir.id ? " · 修炼中" : ""}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || state.sectEstate.disciples.length >= state.sectEstate.rosterCap}
              aria-label={state.sectEstate.affiliation ? `招募弟子，耗灵石 ${state.sectEstate.recruitStones}${state.sectEstate.affiliation === "sect" ? `、宗门贡献 ${state.sectEstate.recruitContrib}` : ""}` : "招募弟子：需在青云山门（已入宗门）或听涛洞府（已自建门派）"}
              onClick={() => onSectEstate({ kind: "recruit" })}
              className="mt-2 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
              {pendingKey === "estate:recruit" ? "招募中…" : `招募弟子（灵石 ${state.sectEstate.recruitStones}${state.sectEstate.affiliation === "sect" ? ` · 贡献 ${state.sectEstate.recruitContrib}` : ""}）`}
            </button>
            {!state.sectEstate.affiliation && <span className="ml-2 text-[11px] text-[var(--dim)]">招募须在门墙内：青云山门（已入宗门）或听涛洞府（已自建门派）</span>}
          </div>

          {/* 第 37 批 U-231 聚灵阵：布阵等级放大门下弟子成长与产出 */}
          <div className="mt-3">
            <p className="font-song text-sm font-bold">聚灵阵 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">{state.sectEstate.spiritArray.level}/{state.sectEstate.spiritArray.maxLevel} 级 · 弟子成长 +{state.sectEstate.spiritArray.growthPct}% · 产出 +{state.sectEstate.spiritArray.yieldPct}%（随时间推进月结）</span></p>
            <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || state.sectEstate.spiritArray.level >= state.sectEstate.spiritArray.maxLevel || c.stones < state.sectEstate.spiritArray.nextCost}
              aria-label={state.sectEstate.spiritArray.level >= state.sectEstate.spiritArray.maxLevel ? "聚灵阵已满级" : `${state.sectEstate.spiritArray.level > 0 ? "升级" : "布设"}聚灵阵至第 ${state.sectEstate.spiritArray.level + 1} 级，耗灵石 ${state.sectEstate.spiritArray.nextCost}，弟子成长与产出按阵法等级放大，须在门墙内（山门或洞府）`}
              onClick={() => onSectEstate({ kind: "array" })}
              className="mt-1.5 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
              {state.sectEstate.spiritArray.level >= state.sectEstate.spiritArray.maxLevel ? "聚灵阵已满级" : `${state.sectEstate.spiritArray.level > 0 ? "升级" : "布设"}聚灵阵（灵石 ${state.sectEstate.spiritArray.nextCost}）`}
            </button>
            {!state.sectEstate.affiliation && <span className="ml-2 text-[11px] text-[var(--dim)]">布阵须在门墙内：青云山门（已入宗门）或听涛洞府（已自建门派）</span>}
          </div>

          {/* U-136 建设宝地 */}
          <div className="mt-3">
            <p className="font-song text-sm font-bold">宗门宝地 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">建成按等级给修炼加成（入洞天福地乘区）· 一次只能在建一处</span></p>
            {state.sectEstate.building && <p className="mt-1 text-xs text-[var(--gold)]">在建：「{state.sectEstate.building.name}」还差 {state.sectEstate.building.monthsLeft} 个月竣工（随时间推进落成）。</p>}
            <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3">
              {state.sectEstate.treasures.map((t) => (
                <div key={t.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <p className="text-sm font-bold">{t.name} <span className="ml-1 text-xs font-normal text-[var(--dim)]">{t.level}/{t.maxLevel} 级 · 修炼 +{t.cultPctPerLevel * t.level}%</span></p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{t.desc}</p>
                  <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || !!state.sectEstate.building || t.level >= t.maxLevel || c.stones < t.costStones}
                    aria-label={`${t.level > 0 ? "扩建" : "建设"}宝地${t.name}至第 ${t.level + 1} 级，耗灵石 ${t.costStones}、工期 ${t.buildMonths} 个月`}
                    onClick={() => onSectEstate({ kind: "build", treasureId: t.id })}
                    className="mt-1.5 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                    {t.building ? "在建中…" : t.level >= t.maxLevel ? "已满级" : `${t.level > 0 ? "扩建" : "建设"}（灵石 ${t.costStones} · ${t.buildMonths} 月）`}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 第 29 批 U-144 专属驻地地块（建在听涛洞府旁） */}
          <div className="mt-3">
            <p className="font-song text-sm font-bold">专属驻地 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">听涛洞府旁 · 地块 {state.sectEstate.grounds.plotsUsed}/{state.sectEstate.grounds.maxPlots} · 在洞府时动工，一次只能在建一处</span></p>
            {state.sectEstate.grounds.building && <p className="mt-1 text-xs text-[var(--gold)]">在建：「{state.sectEstate.grounds.building.name}」还差 {state.sectEstate.grounds.building.monthsLeft} 个月落成（随时间推进建成）。</p>}
            <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
              {state.sectEstate.grounds.buildings.map((b) => (
                <div key={b.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-2.5">
                  <p className="text-sm font-bold">{b.name} {b.built && <span className="ml-1 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">已建成</span>}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{b.desc}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--accent)]">{b.effectText}</p>
                  {!b.built && (
                    <button type="button" disabled={busy || !!c.pendingEvent || c.locationId !== "cave" || !!state.sectEstate.grounds.building || state.sectEstate.grounds.plotsUsed >= state.sectEstate.grounds.maxPlots || c.stones < b.costStones}
                      aria-label={`在驻地建设${b.name}，耗灵石 ${b.costStones}、工期 ${b.buildMonths} 个月，需在听涛洞府`}
                      onClick={() => onSectActivity({ kind: "groundsBuild", buildingId: b.id })}
                      className="mt-1.5 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {b.building ? "在建中…" : `建设（灵石 ${b.costStones} · ${b.buildMonths} 月）`}
                    </button>
                  )}
                </div>
              ))}
            </div>
            {c.locationId !== "cave" && <p className="mt-1 text-[11px] text-[var(--dim)]">驻地在听涛洞府旁——回洞府才能动工。</p>}
            {state.sectEstate.grounds.prisoners.length > 0 && (
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">牢房关押中：{state.sectEstate.grounds.prisoners.map((p) => p.name).join("、")}——关押期间其结仇难度加成失效。</p>
            )}
            {state.combatArts.feuds.length > 0 && state.sectEstate.grounds.buildings.find((b) => b.id === "prison")?.built && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {state.combatArts.feuds.filter((f) => !state.sectEstate.grounds.prisoners.some((p) => p.id === f.id)).map((f) => (
                  <button key={f.id} type="button" disabled={busy || !!c.pendingEvent}
                    aria-label={`把结仇的${f.name}关进驻地牢房`}
                    onClick={() => onSectActivity({ kind: "imprison", enemyId: f.id })}
                    className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                    关押{f.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 第 29 批 宗门会事：大比 / 品剑 / 簪花 / 内院选拔 / 强榜（在青云山门参加） */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">宗门会事 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">大比 · 品剑 · 簪花 · 选拔 · 强榜——都在青云山门办，各耗行动点（斗法档）</span></p>
            {!c.sectRankId && <p className="mt-1 text-[11px] text-[var(--dim)]">会事是宗门内的事——先拜入青云宗。</p>}
            {c.sectRankId && c.locationId !== "sect" && <p className="mt-1 text-[11px] text-[var(--dim)]">会事在青云山门办——先启程前往青云山门。</p>}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || state.sectEstate.activities.tournamentDone}
                aria-label="参加宗门大比：三轮同门斗法排名次，每年一届"
                onClick={() => onSectActivity({ kind: "tournament" })}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "activity:tournament" ? "大比中…" : state.sectEstate.activities.tournamentDone ? "宗门大比（今年已比）" : `宗门大比（${state.sectEstate.activities.tournamentRounds} 轮 · 每年一届）`}
              </button>
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || !state.sectEstate.activities.swordInvite || state.sectEstate.activities.swordDone}
                aria-label={`参加品剑大会：${state.sectEstate.activities.swordInviteText}`}
                onClick={() => onSectActivity({ kind: "swordMeet" })}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "activity:swordMeet" ? "比剑中…" : state.sectEstate.activities.swordDone ? "品剑大会（今年已参）" : state.sectEstate.activities.swordInvite ? "品剑大会（凭请柬）" : "品剑大会（未得请柬）"}
              </button>
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || !state.sectEstate.activities.flowerOpen || state.sectEstate.activities.flowerDone}
                aria-label={`参加簪花大会：${state.sectEstate.activities.flowerCycleYears} 年一届，五轮斗法按胜场记簪花积分`}
                onClick={() => onSectActivity({ kind: "flowerMeet" })}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "activity:flowerMeet" ? "簪花中…" : state.sectEstate.activities.flowerDone ? "簪花大会（本届已参）" : state.sectEstate.activities.flowerOpen ? "簪花大会（本届进行中）" : `簪花大会（${state.sectEstate.activities.flowerCycleYears} 年一届）`}
              </button>
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || state.sectEstate.activities.innerTrialState !== "open"}
                aria-label="参加内院选拔：外门弟子凭一场试炼直入内门，每年一届"
                onClick={() => onSectActivity({ kind: "innerTrial" })}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "activity:innerTrial" ? "选拔中…" : state.sectEstate.activities.innerTrialState === "alreadyInner" ? "内院选拔（已在内门）" : state.sectEstate.activities.innerTrialState === "doneThisYear" ? "内院选拔（今年已报）" : state.sectEstate.activities.innerTrialState === "tooLow" ? "内院选拔（限外门）" : "内院选拔（外门直入内门）"}
              </button>
              {state.sectEstate.activities.flowerPoints > 0 && (
                <button type="button" disabled={busy || !!c.pendingEvent}
                  aria-label={`把 ${state.sectEstate.activities.flowerPoints} 分簪花积分兑换为宗门贡献（1 分 = ${state.sectEstate.activities.flowerExchangeContribPerPoint} 贡献）`}
                  onClick={() => onSectActivity({ kind: "flowerExchange" })}
                  className="rounded-full bg-[var(--gold-soft)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                  簪花积分 {state.sectEstate.activities.flowerPoints} 分 · 兑换贡献（1 分 = {state.sectEstate.activities.flowerExchangeContribPerPoint}）
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">品剑请柬：{state.sectEstate.activities.swordInviteText}{state.sectEstate.activities.swordInvite ? "（你已接到请柬）" : ""}。簪花积分与大比奖励分开计，可兑换宗门贡献用于晋升。</p>
            {/* U-154 强榜 */}
            <div className="mt-2.5">
              <p className="text-xs font-bold">强榜 {state.sectEstate.activities.rankPosition > 0 ? <span className="text-[var(--accent)]">· 你位列第 {state.sectEstate.activities.rankPosition} 位（月俸 {state.sectEstate.activities.rankMonthlyStones} 灵石/月，按月结算）</span> : <span className="font-normal text-[var(--dim)]">· 你尚未上榜</span>}</p>
              {state.sectEstate.activities.rankBoard.length === 0 && <p className="mt-1 text-[11px] text-[var(--dim)]">榜单尚未揭晓——在山门发起第一次挑战时，本世强榜即生成。</p>}
              <div className="mt-1.5 space-y-1">
                {state.sectEstate.activities.rankBoard.map((r) => (
                  <div key={r.position} className={`flex items-center gap-2 rounded-lg px-2 py-1 text-[11px] ${r.isPlayer ? "bg-[var(--accent-soft)] font-bold" : "bg-[var(--surface2)]"}`}>
                    <span className="w-10 flex-none">第 {r.position} 位</span>
                    <span className="min-w-0 flex-1 truncate">{r.name}{r.isPlayer ? "（你占此位）" : ""}</span>
                    <span className="flex-none text-[var(--dim)]">战力 {r.power} · 月俸 {r.monthlyStones}</span>
                    <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || (state.sectEstate.activities.rankPosition > 0 && r.position >= state.sectEstate.activities.rankPosition)}
                      aria-label={`挑战强榜第 ${r.position} 位 ${r.name}`}
                      onClick={() => onSectActivity({ kind: "rankChallenge", rankPosition: r.position })}
                      className="flex-none rounded-full bg-[var(--surface)] px-2 py-0.5 font-bold transition active:scale-95 disabled:opacity-50">
                      挑战
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 第 30 批 宗门大战：大赛 / 会武 / 宗门战 / 仙魔大战 + 宗门声望（在青云山门参加） */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">宗门大战 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">大赛 · 会武 · 宗门战 · 仙魔大战——都在青云山门办，各耗行动点（斗法档）</span></p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">宗门声望 <b className="text-[var(--text)]">{state.sectEstate.wars.prestige} / {state.sectEstate.wars.prestigeCap}</b>——宗门战与仙魔大战的胜负涨落声望，封顶有度，一战定不了生死（本世计）。</p>
            {!c.sectRankId && <p className="mt-1 text-[11px] text-[var(--dim)]">大战是宗门的事——先拜入青云宗。</p>}
            {c.sectRankId && c.locationId !== "sect" && <p className="mt-1 text-[11px] text-[var(--dim)]">大战在青云山门办——先启程前往青云山门。</p>}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || !state.sectEstate.wars.grandOpen || state.sectEstate.wars.grandDone}
                aria-label={`参加宗派大赛：${state.sectEstate.wars.grandCycleYears} 年一届，多宗门联合，${state.sectEstate.wars.grandRounds} 轮跨宗斗法按胜场排名次，优胜得大量声望与奖励`}
                onClick={() => onSectWar({ kind: "grandMeet" })}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "war:grandMeet" ? "大赛中…" : state.sectEstate.wars.grandDone ? "宗派大赛（本届已参）" : state.sectEstate.wars.grandOpen ? `宗派大赛（${state.sectEstate.wars.grandRounds} 轮 · 本届进行中）` : `宗派大赛（${state.sectEstate.wars.grandCycleYears} 年一届）`}
              </button>
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || !state.sectEstate.wars.branchId || !state.sectEstate.wars.branchOpen || state.sectEstate.wars.branchDone}
                aria-label={`参加七脉会武：${state.sectEstate.wars.branchCycleYears} 年一届，按分峰对阵，优胜为本脉争声望并得个人奖励`}
                onClick={() => onSectWar({ kind: "branchMeet" })}
                className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "war:branchMeet" ? "会武中…" : !state.sectEstate.wars.branchId ? "七脉会武（先选分脉）" : state.sectEstate.wars.branchDone ? "七脉会武（本届已参）" : state.sectEstate.wars.branchOpen ? `七脉会武（替${state.sectEstate.wars.branchName}出战）` : `七脉会武（${state.sectEstate.wars.branchCycleYears} 年一届）`}
              </button>
              {state.sectEstate.wars.warModes.map((m) => (
                <button key={m.id} type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || !m.open || m.done}
                  aria-label={`参加宗门战·${m.name}：${m.desc}（胜声望 +${m.winPrestige}、败声望 −${m.losePrestige}）`}
                  onClick={() => onSectWar({ kind: "sectWar", modeId: m.id })}
                  className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                  {pendingKey === "war:sectWar" ? "出战中…" : m.done ? `${m.name}（本场已战）` : m.open ? `${m.name}（率队出战）` : `${m.name}（${m.cycleYears} 年一开）`}
                </button>
              ))}
              <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || state.sectEstate.wars.demonState !== "open"}
                aria-label={`参加仙魔大战：率宗门弟子与魔道对头硬碰硬，${state.sectEstate.wars.demonRounds} 阵定胜负，须达${state.sectEstate.wars.demonMinRealmName}境，每世至多一次`}
                onClick={() => onSectWar({ kind: "demonWar" })}
                className="rounded-full bg-[var(--seal)] px-3 py-1.5 text-[11px] font-bold text-[#f7f1de] transition active:scale-95 disabled:opacity-50">
                {pendingKey === "war:demonWar" ? "大战中…" : state.sectEstate.wars.demonState === "done" ? "仙魔大战（本世已战）" : state.sectEstate.wars.demonState === "locked" ? `仙魔大战（须达${state.sectEstate.wars.demonMinRealmName}境）` : "仙魔大战（率弟子对阵）"}
              </button>
            </div>
            {/* U-156 七脉归属与各脉声望 */}
            <div className="mt-2.5">
              <p className="text-xs font-bold">青云七脉 {state.sectEstate.wars.branchName ? <span className="text-[var(--accent)]">· 你归「{state.sectEstate.wars.branchName}」一脉（本世锁定）</span> : <span className="font-normal text-[var(--dim)]">· 你尚未选分脉（选一脉后替本脉出战会武）</span>}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {state.sectEstate.wars.branches.map((b) => (
                  <button key={b.id} type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || !!state.sectEstate.wars.branchId}
                    aria-label={b.isMine ? `你所属的分脉：${b.name}，本世声望 ${b.prestige}` : `选定分脉：${b.name}（本世锁定），该脉本世声望 ${b.prestige}`}
                    onClick={() => onSectWar({ kind: "branchPick", branchId: b.id })}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50 ${b.isMine ? "bg-[var(--accent-soft)]" : "bg-[var(--surface2)]"}`}>
                    {b.name} · 声望 {b.prestige}{b.isMine ? "（你这一脉）" : ""}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 第 31 批 U-168：青云宗专属动作——青云剑阵参悟（入宗 + 在山门，每年一次）。 */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">宗门专属动作 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">青云宗独有——别宗弟子学不来</span></p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{state.sectEstate.special.desc}</p>
            <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.special.canDo}
              aria-label={`青云剑阵参悟：${state.sectEstate.special.desc}（每年一次）`}
              onClick={() => onSectSpecial()}
              className="mt-2 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
              {pendingKey === "war:special" ? "参悟中…" : state.sectEstate.special.doneThisYear ? "青云剑阵参悟（今年已参悟）" : !c.sectRankId ? "青云剑阵参悟（先拜入青云宗）" : c.locationId !== "sect" ? "青云剑阵参悟（需身在青云山门）" : "青云剑阵参悟（每年一次）"}
            </button>
          </div>

          {/* 第 32 批 师承与传承：拜师/师承传功/请教（U-178/U-179）、重建破败宗门（U-171）、仙府与造物设施（U-172）、副职任职（U-186）、圣子争锋（U-188）、部落复仇（U-183） */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">师承与传承 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">拜师 · 重建 · 设施 · 任职 · 争锋（皆本世经营，轮回不带走）</span></p>

            {state.sectEstate.legacy.tribeRevenge && (
              <p className="mt-2 rounded-lg bg-[var(--gold-soft)] px-2.5 py-2 text-[11px] leading-relaxed">
                🩸 <b>部落血仇</b>：出身部落被「{state.sectEstate.legacy.tribeRevenge.enemyName}」踏破{state.sectEstate.legacy.tribeRevenge.stonesLost > 0 ? `，逃难时散去灵石 ${state.sectEstate.legacy.tribeRevenge.stonesLost}` : ""}——{state.sectEstate.legacy.tribeRevenge.done ? "此仇已亲手了结（因果清单留痕）。" : `复仇目标已写入因果清单：在斗法中亲手击败「${state.sectEstate.legacy.tribeRevenge.enemyName}」，得传承点 +${state.sectEstate.legacy.tribeRevenge.legacyPoints} 与一段记忆碎片线索。`}
              </p>
            )}

            {/* U-178/U-179 师承：分脉定师父，拜师后师承功法池开放、每年可请教 */}
            <div className="mt-2.5">
              <p className="text-xs font-bold">名师拜师 <span className="font-normal text-[var(--dim)]">· 师父人选由所属分脉决定（分峰拜师），师承功法池与人脉起点随师父而定</span></p>
              {state.sectEstate.legacy.mentorship.apprenticed ? (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">你的师父：{state.sectEstate.legacy.mentorship.branchName}{state.sectEstate.legacy.mentorship.masterTitle}「<b className="text-[var(--text)]">{state.sectEstate.legacy.mentorship.masterName}</b>」（本世已拜师，不再改投他峰）。</p>
                  <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || state.sectEstate.legacy.mentorship.consultDoneThisYear}
                    aria-label={`向师父${state.sectEstate.legacy.mentorship.masterName}请教：每年一次，得修为约 ${state.sectEstate.legacy.mentorship.consultCultGain}、宗门贡献 ${state.sectEstate.legacy.mentorship.consultContrib}（须在青云山门）`}
                    onClick={() => onSectLegacy({ kind: "consultMaster" })}
                    className="mt-1.5 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "legacy:consultMaster" ? "请教中…" : state.sectEstate.legacy.mentorship.consultDoneThisYear ? "向师父请教（今年已请教）" : `向师父请教（修为 +${state.sectEstate.legacy.mentorship.consultCultGain} · 贡献 +${state.sectEstate.legacy.mentorship.consultContrib}）`}
                  </button>
                </>
              ) : state.sectEstate.legacy.mentorship.branchId ? (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">你所属{state.sectEstate.legacy.mentorship.branchName}的峰主是{state.sectEstate.legacy.mentorship.masterTitle}「<b className="text-[var(--text)]">{state.sectEstate.legacy.mentorship.masterName}</b>」——拜师门槛：宗门贡献 ≥ {state.sectEstate.legacy.mentorship.minContrib}。拜师后本脉师承功法池开放传功，每年可请教一次。</p>
                  <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.legacy.mentorship.canApprentice || c.locationId !== "sect"}
                    aria-label={`正式拜师：拜入${state.sectEstate.legacy.mentorship.branchName}${state.sectEstate.legacy.mentorship.masterName}门下（需宗门贡献 ${state.sectEstate.legacy.mentorship.minContrib}、身在青云山门）`}
                    onClick={() => onSectLegacy({ kind: "apprentice" })}
                    className="mt-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "legacy:apprentice" ? "拜师中…" : `拜师（${state.sectEstate.legacy.mentorship.masterName}）`}
                  </button>
                </>
              ) : (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">先在上方会武区选定所属分脉——分峰决定师父人选与功法倾向，选了哪一脉，师父就是哪一脉的峰主。</p>
              )}
              {state.sectEstate.legacy.mentorship.techniques.length > 0 && (
                <div className="mt-1.5 space-y-1">
                  {state.sectEstate.legacy.mentorship.techniques.map((t) => (
                    <div key={t.id} className="flex items-center gap-2 rounded-lg bg-[var(--surface2)] px-2 py-1.5 text-[11px]">
                      <span className="min-w-0 flex-1"><b>《{t.name}》</b> <span className="rounded bg-[var(--ink)] px-1 py-0.5 text-[10px] font-bold text-[var(--on-ink)]">{t.grade}阶</span> <span className="ml-1 text-[var(--dim)]">师承 · {t.minRealmName}境解锁 · 贡献 {t.contribCost}</span></span>
                      <button type="button" disabled={busy || !!c.pendingEvent || t.state !== "open"}
                        aria-label={t.state === "open" ? `请师父传授师承功法《${t.name}》，耗宗门贡献 ${t.contribCost}` : `师承功法《${t.name}》暂不可学：${t.state === "noMaster" ? "尚未拜师" : t.state === "current" ? "正在修习" : t.state === "slotTaken" ? "功法槽已占用" : t.state === "lockedRealm" ? `须达${t.minRealmName}境` : t.state === "lackContrib" ? "宗门贡献不足" : "条件不合"}`}
                        onClick={() => onSectLegacy({ kind: "masterTeach", techniqueId: t.id })}
                        className="flex-none rounded-full bg-[var(--surface)] px-2.5 py-1 font-bold transition active:scale-95 disabled:opacity-50">
                        {pendingKey === "legacy:masterTeach" ? "传功中…" : t.state === "current" ? "修习中" : t.state === "open" ? "请师父传功" : t.state === "noMaster" ? "先拜师" : t.state === "lockedRealm" ? `${t.minRealmName}境解锁` : t.state === "lackContrib" ? "贡献不足" : t.state === "slotTaken" ? "槽已占" : "不可学"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* U-188 圣子争锋 */}
            <div className="mt-3">
              <p className="text-xs font-bold">圣子争锋 <span className="font-normal text-[var(--dim)]">· 候选资格：位阶达{state.sectEstate.legacy.champion.minRankName} + 境界达{state.sectEstate.legacy.champion.minRealmName}境；{state.sectEstate.legacy.champion.rounds} 轮斗法决圣子，败者保留候选资格</span></p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{state.sectEstate.legacy.champion.isHoly ? (state.sectEstate.legacy.champion.holyByContest ? "你已由争锋登上圣子之位——这一世的圣子就是你。" : "你已是圣子（由贡献晋升）——争锋的位子已经在你头上。") : `全胜登位得宗门资源扶持：灵石 +${state.sectEstate.legacy.champion.supportStones}、贡献 +${state.sectEstate.legacy.champion.supportContrib}，位阶直升圣子。`}</p>
              {!state.sectEstate.legacy.champion.isHoly && (
                <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.legacy.champion.eligible || c.locationId !== "sect" || state.sectEstate.legacy.champion.doneThisYear}
                  aria-label={`参加圣子争锋：${state.sectEstate.legacy.champion.rounds} 轮斗法，全胜登上圣子之位（每年一次，须在青云山门）`}
                  onClick={() => onSectLegacy({ kind: "champion" })}
                  className="mt-1.5 rounded-full bg-[var(--seal)] px-3 py-1.5 text-[11px] font-bold text-[#f7f1de] transition active:scale-95 disabled:opacity-50">
                  {pendingKey === "legacy:champion" ? "争锋中…" : state.sectEstate.legacy.champion.doneThisYear ? "圣子争锋（今年已参加）" : state.sectEstate.legacy.champion.eligible ? "参加圣子争锋（每年一次）" : "圣子争锋（候选资格未达）"}
                </button>
              )}
            </div>

            {/* U-186 副职任职 */}
            <div className="mt-3">
              <p className="text-xs font-bold">副职任职 <span className="font-normal text-[var(--dim)]">· 副职声望达标入宗任职：未入宗者凭手艺入宗定阶；任职差事领岗位俸禄与贡献</span></p>
              {state.sectEstate.legacy.craftPosts.currentId && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px]">现任岗位：<b>{state.sectEstate.legacy.craftPosts.currentName}</b></span>
                  <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect"}
                    aria-label="做一轮任职差事：领岗位俸禄与宗门贡献（须在青云山门）"
                    onClick={() => onSectLegacy({ kind: "postTask" })}
                    className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "legacy:postTask" ? "办差中…" : "任职差事（领俸禄）"}
                  </button>
                </div>
              )}
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                {state.sectEstate.legacy.craftPosts.posts.map((p) => (
                  <div key={p.id} className="rounded-lg bg-[var(--surface2)] px-2.5 py-2">
                    <p className="text-xs font-bold">{p.name} <span className="ml-1 font-normal text-[var(--dim)]">{p.craftKindName} {p.myLevel}/{p.minLevel} 级 · 入宗定阶{p.rankName}</span>{p.held && <span className="ml-1 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">在任</span>}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--dim)]">任职差事：灵石 +{p.taskStones + p.stipendBonus}（含岗位俸禄 {p.stipendBonus}）· 贡献 +{p.taskContrib}</p>
                    {!p.held && (
                      <button type="button" disabled={busy || !!c.pendingEvent || !p.levelMet}
                        aria-label={p.levelMet ? `申请任职${p.name}：凭${p.craftKindName} ${p.myLevel} 级声望入宗任职${!c.sectRankId ? `，放弃散修身份、入宗定阶${p.rankName}` : ""}` : `申请任职${p.name}：需${p.craftKindName}达 ${p.minLevel} 级（现 ${p.myLevel} 级）`}
                        onClick={() => onSectLegacy({ kind: "postApply", postId: p.id })}
                        className="mt-1 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                        {pendingKey === "legacy:postApply" ? "申请中…" : p.levelMet ? "申请任职" : `${p.craftKindName}声望不足`}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* U-172 仙府与造物设施 */}
            <div className="mt-3">
              <p className="text-xs font-bold">仙府与造物设施 <span className="font-normal text-[var(--dim)]">· 仙府给修炼加成（入洞天福地乘区），造物设施放大对应副职收益——是加成不是前置；一次在建一处</span></p>
              {state.sectEstate.legacy.facilities.building && <p className="mt-1 text-[11px] text-[var(--gold)]">在建：「{state.sectEstate.legacy.facilities.building.name}」还差 {state.sectEstate.legacy.facilities.building.monthsLeft} 个月竣工。</p>}
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                {state.sectEstate.legacy.facilities.list.map((f) => (
                  <div key={f.id} className="rounded-lg bg-[var(--surface2)] px-2.5 py-2">
                    <p className="text-xs font-bold">{f.name} <span className="ml-1 font-normal text-[var(--dim)]">{f.level}/{f.maxLevel} 级 · {f.kind === "cult" ? "修炼" : `${f.kindLabel}收益`} +{f.pctPerLevel * f.level}%</span></p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{f.desc}</p>
                    <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || !!state.sectEstate.legacy.facilities.building || f.level >= f.maxLevel || c.stones < f.costStones}
                      aria-label={`${f.level > 0 ? "扩建" : "建设"}设施${f.name}至第 ${f.level + 1} 级，耗灵石 ${f.costStones}、工期 ${f.buildMonths} 个月（须在青云山门或自建门派洞府）`}
                      onClick={() => onSectLegacy({ kind: "facilityBuild", facilityId: f.id })}
                      className="mt-1 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {f.building ? "在建中…" : f.level >= f.maxLevel ? "已满级" : `${f.level > 0 ? "扩建" : "建设"}（灵石 ${f.costStones} · ${f.buildMonths} 月）`}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* U-171 重建破败宗门 */}
            <div className="mt-3">
              <p className="text-xs font-bold">重建破败宗门 <span className="font-normal text-[var(--dim)]">· {state.sectEstate.legacy.rebuild.siteName}：投入灵石与时间种田、烹饪、建造装饰，繁荣满格即重建完成（与自建门派分开记账）</span></p>
              {!state.sectEstate.legacy.rebuild.taken ? (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{state.sectEstate.legacy.rebuild.desc}</p>
                  <button type="button" disabled={busy || !!c.pendingEvent || c.locationId !== "cave" || c.stones < state.sectEstate.legacy.rebuild.takeoverStones}
                    aria-label={`接手${state.sectEstate.legacy.rebuild.siteName}开始重建：垫付灵石 ${state.sectEstate.legacy.rebuild.takeoverStones}（须身在听涛洞府）`}
                    onClick={() => onSectLegacy({ kind: "rebuildTakeover" })}
                    className="mt-1.5 rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "legacy:rebuildTakeover" ? "接手中…" : c.locationId !== "cave" ? `接手${state.sectEstate.legacy.rebuild.siteName}（需回听涛洞府）` : `接手${state.sectEstate.legacy.rebuild.siteName}（灵石 ${state.sectEstate.legacy.rebuild.takeoverStones}）`}
                  </button>
                </>
              ) : (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">繁荣度 <b className="text-[var(--text)]">{state.sectEstate.legacy.rebuild.prosperity}/{state.sectEstate.legacy.rebuild.prosperityCap}</b> · 香火月入约 {state.sectEstate.legacy.rebuild.monthlyIncome} 灵石{state.sectEstate.legacy.rebuild.completed ? ` · 🎉 已重建完成（奖励传承点 +${state.sectEstate.legacy.rebuild.rewardLegacyPoints}、灵石 +${state.sectEstate.legacy.rebuild.rewardStones} 已发）` : ` · 满格奖励：传承点 +${state.sectEstate.legacy.rebuild.rewardLegacyPoints}、灵石 +${state.sectEstate.legacy.rebuild.rewardStones}`}</p>
                  <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                    {state.sectEstate.legacy.rebuild.builds.map((b) => (
                      <div key={b.id} className="rounded-lg bg-[var(--surface2)] px-2.5 py-2">
                        <p className="text-xs font-bold">{b.name} <span className="ml-1 font-normal text-[var(--dim)]">繁荣 +{b.prosperity}</span>{b.built && <span className="ml-1 rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">已建成</span>}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{b.desc}</p>
                        {!b.built && (
                          <button type="button" disabled={busy || !!c.pendingEvent || c.stones < b.costStones}
                            aria-label={`重建工程${b.name}：耗灵石 ${b.costStones} 与宗门差事时间，繁荣度 +${b.prosperity}`}
                            onClick={() => onSectLegacy({ kind: "rebuildBuild", buildId: b.id })}
                            className="mt-1 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                            {pendingKey === "legacy:rebuildBuild" ? "施工中…" : `开工（灵石 ${b.costStones}）`}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--dim)]">师门人情网：与每位同门的人情记在弟子名册卡上（赠礼/帮忙）——人情攒到 {state.sectEstate.legacy.favors.aidThreshold}，该同门在你斗法（+{state.sectEstate.legacy.favors.aidCombatBonus}）与探索（+{state.sectEstate.legacy.favors.aidExploreBonus}）时援手。人情只在本世有效。</p>
          </div>

          {/* 第 33 批 世局与群像：封神榜抉择（U-192）、没落传承线索（U-193）、宗门瓶颈期（U-194）、辈分与任期（U-195）、测灵根（U-198）；派驻（U-197）在弟子名册卡上、结算群像（U-196）在轮回结算页 */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">世局与群像 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">封神榜抉择 · 没落传承 · 瓶颈期 · 辈分任期 · 测灵根</span></p>

            {/* U-192 封神榜抉择 */}
            <div className="mt-2.5">
              <p className="text-xs font-bold">封神榜抉择 <span className="font-normal text-[var(--dim)]">· 封神榜威胁下的宗门庇护与站队：留宗受庇护但卷入教派争斗，出宗避劫但失去宗门加成（境界达{state.sectEstate.group.shelter.minRealmName}境起抉择，本世落定不可反悔）</span></p>
              {state.sectEstate.group.shelter.choice === "stay" ? (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">你已选择<b className="text-[var(--text)]">留宗受庇护</b>：宗门庇护生效中（斗法/探索判定 +{state.sectEstate.group.shelter.combatBonus}）；代价是卷入教派争斗——宗门声望每 {state.sectEstate.group.shelter.strifeMonths} 个月 −{state.sectEstate.group.shelter.strifePrestigeLoss}。受人庇护，与人共患难。</p>
              ) : state.sectEstate.group.shelter.choice === "flee" ? (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">你已选择<b className="text-[var(--text)]">出宗避劫</b>：这一世脱离宗门，独自面对榜上风波——宗门加成、师承与流派都留在了山上。</p>
              ) : (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{c.sectRankId ? `留宗：先耗宗门贡献 ${state.sectEstate.group.shelter.taskContribCost} 替宗门办一桩差事立信，庇护给斗法/探索判定 +${state.sectEstate.group.shelter.combatBonus}，但教派争斗每 ${state.sectEstate.group.shelter.strifeMonths} 个月消磨宗门声望 ${state.sectEstate.group.shelter.strifePrestigeLoss} 点。出宗：脱离宗门——加成、月俸、师承、流派一并失去（已学功法保留），独自避劫。` : "先拜入青云宗、境界达标后，封神榜的站队抉择才会落到你头上。"}</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.group.shelter.canDecide || c.locationId !== "sect" || c.sectContrib < state.sectEstate.group.shelter.taskContribCost}
                      aria-label={`留宗受庇护：耗宗门贡献 ${state.sectEstate.group.shelter.taskContribCost} 办宗门差事立信，得宗门庇护（斗法与探索判定 +${state.sectEstate.group.shelter.combatBonus}），代价是卷入教派争斗、宗门声望按月消磨（须在青云山门）`}
                      onClick={() => onSectGroup({ kind: "shelterDecide", choice: "stay" })}
                      className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "group:shelterDecide" ? "抉择中…" : `留宗受庇护（贡献 ${state.sectEstate.group.shelter.taskContribCost}）`}
                    </button>
                    <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.group.shelter.canDecide || c.locationId !== "sect"}
                      aria-label="出宗避劫：脱离宗门，失去宗门加成、月俸、任务权限、师承与流派（已学功法保留），独自避开封神榜风波（须在青云山门）"
                      onClick={() => onSectGroup({ kind: "shelterDecide", choice: "flee" })}
                      className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "group:shelterDecide" ? "抉择中…" : "出宗避劫（脱离宗门）"}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* U-193 没落传承线索 */}
            <div className="mt-3">
              <p className="text-xs font-bold">没落传承线索 <span className="font-normal text-[var(--dim)]">· 没落大派只剩炼气小门：低起点开局，保留一条高阶传承线索（降生时小概率抽中）</span></p>
              {state.sectEstate.group.heritage.active ? (
                state.sectEstate.group.heritage.done ? (
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">🎉 线索已走完——没落大派的高阶传承（{state.sectEstate.group.heritage.techniqueNames.join(" / ")}）已由你承袭到手。从炼气小门到高阶传承，这条路走通了。</p>
                ) : (
                  <>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">线索进度 <b className="text-[var(--text)]">{state.sectEstate.group.heritage.step}/{state.sectEstate.group.heritage.totalSteps}</b> · 下一步「{state.sectEstate.group.heritage.nextStepName}」：{state.sectEstate.group.heritage.nextStepDesc}（需宗门贡献 {state.sectEstate.group.heritage.nextContribCost}，在青云山门推进；线索尽头是{state.sectEstate.group.heritage.techniqueNames.join(" / ")}）</p>
                    <button type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || c.sectContrib < state.sectEstate.group.heritage.nextContribCost}
                      aria-label={`推进没落传承线索下一步「${state.sectEstate.group.heritage.nextStepName}」，耗宗门贡献 ${state.sectEstate.group.heritage.nextContribCost}（须在青云山门）`}
                      onClick={() => onSectGroup({ kind: "heritageClue" })}
                      className="mt-1.5 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "group:heritageClue" ? "推进中…" : `推进线索 · ${state.sectEstate.group.heritage.nextStepName}（贡献 ${state.sectEstate.group.heritage.nextContribCost}）`}
                    </button>
                  </>
                )
              ) : (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">你这一世没有抽中没落传承开局——那是没落大派子弟背的命：开局资源极少、无高阶功法，却有一条线索可走。</p>
              )}
            </div>

            {/* U-194 宗门瓶颈期 + U-195 辈分任期 + U-198 测灵根 */}
            <div className="mt-3">
              <p className="text-xs font-bold">宗门瓶颈期 <span className="font-normal text-[var(--dim)]">· 门庭整体境界长期停滞的反馈（跨世记账）</span></p>
              {state.sectEstate.group.bottleneck.active ? (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--gold)]">🧱 瓶颈期生效中：门庭已连续 {state.sectEstate.group.bottleneck.stagnantLives} 世止步于{state.sectEstate.group.bottleneck.bestRealmName}境上下——弟子产出 −{state.sectEstate.group.bottleneck.yieldPenaltyPct}%。破局：这一世走到超过{state.sectEstate.group.bottleneck.bestRealmName}境的更高处，或寻访一桩破境机缘。</p>
                  <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || c.stones < state.sectEstate.group.bottleneck.opportunityStones || state.sectEstate.group.bottleneck.opportunityDoneThisYear}
                    aria-label={`寻访破境机缘：耗灵石 ${state.sectEstate.group.bottleneck.opportunityStones} 与行动点，按探索判定掷定，成则瓶颈期解除、弟子产出恢复全额（每年一次，须在青云山门或自建门派洞府）`}
                    onClick={() => onSectGroup({ kind: "seekOpportunity" })}
                    className="mt-1.5 rounded-full bg-[var(--seal)] px-3 py-1.5 text-[11px] font-bold text-[#f7f1de] transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "group:seekOpportunity" ? "寻访中…" : state.sectEstate.group.bottleneck.opportunityDoneThisYear ? "寻访破境机缘（今年已寻访）" : `寻访破境机缘（灵石 ${state.sectEstate.group.bottleneck.opportunityStones} · 每年一次）`}
                  </button>
                </>
              ) : (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">门庭历世最高峰值：{state.sectEstate.group.bottleneck.bestRealmName}境 · 已连续停滞 {state.sectEstate.group.bottleneck.stagnantLives} 世（连续 {state.sectEstate.group.bottleneck.threshold} 世不破峰值即进入瓶颈期：弟子产出 −{state.sectEstate.group.bottleneck.yieldPenaltyPct}%，须寻机缘或破峰值解除）。</p>
              )}
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold">辈分与任期 <span className="font-normal text-[var(--dim)]">· {state.sectEstate.group.generations.yearsPerGeneration} 年一辈、能修炼者才给辈分；值年执事 {state.sectEstate.group.generations.termYears} 年一任、任满轮换</span></p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{state.sectEstate.group.generations.stewardName ? <>本任值年执事：<b className="text-[var(--text)]">{state.sectEstate.group.generations.stewardName}</b>（辈分最高者当值、同辈取修为最高）——执事的派驻产出另有辈分份额加成 +{state.sectEstate.group.generations.shareBonusPct}%；轮回结算时，后人按辈分分承门中余荫（见结算页「后人去向」）。每位弟子的辈分记在名册卡上。</> : "门下还没有弟子——辈分与任期从第一名弟子入册起算。"}</p>
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold">测灵根 <span className="font-normal text-[var(--dim)]">· 每年一度为门墙周边的新生儿测灵根，检出者收入门下</span></p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">一次测 {state.sectEstate.group.rootTest.newborns} 名新生儿，检出率约 {state.sectEstate.group.rootTest.rootChancePct}%（封顶防泛滥）；检出的孩子直接入册为弟子，资质按招募同一张权重表定（偶有天骄），名册满员则只记名待下回。</p>
              <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || c.stones < state.sectEstate.group.rootTest.costStones || state.sectEstate.group.rootTest.doneThisYear}
                aria-label={`为新生儿测灵根：耗灵石 ${state.sectEstate.group.rootTest.costStones} 与行动点，一次测 ${state.sectEstate.group.rootTest.newborns} 名，检出有灵根者收入门下（每年一次，须在青云山门或自建门派洞府）`}
                onClick={() => onSectGroup({ kind: "rootTest" })}
                className="mt-1.5 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                {pendingKey === "group:rootTest" ? "测灵根中…" : state.sectEstate.group.rootTest.doneThisYear ? "测灵根（今年已测）" : `测灵根（灵石 ${state.sectEstate.group.rootTest.costStones} · 每年一次）`}
              </button>
            </div>
          </div>

          {/* 第 34 批 经营与传承：成长线（U-199）、月度收支账（U-200）、收徒与继承摹本（U-206）、徒弟跨世接引（U-207）、戒律（U-208，审判钮在弟子名册卡上）、宗门地位爬升（U-210） */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">经营与传承 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">成长线 · 收支账 · 收徒 · 戒律 · 隔世资历</span></p>

            <div className="mt-2.5">
              <p className="text-xs font-bold">多条成长线 <span className="font-normal text-[var(--dim)]">· 产业 / 人才 / 声望三线独立升级、互不替代，各线分别投入灵石与时间</span></p>
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3">
                {state.sectEstate.group.growth.lines.map((l) => (
                  <div key={l.id} className="rounded-lg bg-[var(--surface2)] px-2.5 py-2">
                    <p className="text-xs font-bold">{l.name}线 · 第 {l.level} 级 <span className="font-normal text-[var(--accent)]">{l.effectText}</span></p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{l.desc}</p>
                    <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || l.level >= l.maxLevel || c.stones < l.nextCostStones}
                      aria-label={`投入${l.name}线：从第 ${l.level} 级抬到第 ${l.level + 1} 级，耗灵石 ${l.nextCostStones} 与宗门差事行动点（须在青云山门或自建门派洞府）`}
                      onClick={() => onSectGrowth({ kind: "investLine", lineId: l.id as "industry" | "talent" | "prestige" })}
                      className="mt-1.5 rounded-full bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "growth:investLine" ? "投入中…" : l.level >= l.maxLevel ? "已到顶" : `投入（灵石 ${l.nextCostStones}）`}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold">月度收支账 <span className="font-normal text-[var(--dim)]">· 自建门派每月自动结算：维护费与弟子俸禄都从账上走</span></p>
              {state.sectEstate.group.growth.ledger.active ? (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">门下 {state.sectEstate.group.growth.ledger.discipleCount} 名弟子：月俸共 <b className="text-[var(--text)]">{state.sectEstate.group.growth.ledger.stipendPerMonth} 灵石/月</b>、山门维护 {state.sectEstate.group.growth.ledger.upkeepPerMonth} 灵石/月，收入靠弟子营生与派驻上缴。{state.sectEstate.group.growth.ledger.arrearsMonths > 0 ? <span className="font-bold text-[var(--red)]">本世已累计欠俸 {state.sectEstate.group.growth.ledger.arrearsMonths} 个月——欠俸掉弟子忠诚（见名册卡），忠诚见底者自行离宗。</span> : "俸禄月月足额，弟子忠诚安稳。"}</p>
              ) : (
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">收支账是掌门的账——立起自家门派后，每月自动结算弟子俸禄：发得出，忠诚安稳；发不出，欠俸入账、忠诚下降，有人会寒心离宗。</p>
              )}
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold">亲传徒弟 <span className="font-normal text-[var(--dim)]">· {state.sectEstate.group.growth.apprentice.minRealmName}境后可收徒，徒弟承你功法与法宝的摹本</span></p>
              {state.sectEstate.group.growth.apprentice.has ? (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]"><b className="text-[var(--text)]">{state.sectEstate.group.growth.apprentice.name}</b> · {state.sectEstate.group.growth.apprentice.realmName}境 · {state.sectEstate.group.growth.apprentice.ageYears}/{state.sectEstate.group.growth.apprentice.lifespanYears} 岁{state.sectEstate.group.growth.apprentice.techniqueName ? ` · 已承功法摹本《${state.sectEstate.group.growth.apprentice.techniqueName}》` : " · 尚未指定功法摹本"}{state.sectEstate.group.growth.apprentice.artifactName ? ` · 已承法宝摹本「${state.sectEstate.group.growth.apprentice.artifactName}」` : ""}。你若陨落、他还活着，他会成为你下一世的接引人或遗藏守护者。</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <button type="button" disabled={busy || !!c.pendingEvent || !c.techniqueId}
                      aria-label="把当前修习功法的摹本指定给徒弟继承（原件保留，摹本不复制永久加成）"
                      onClick={() => onSectGrowth({ kind: "designateInherit", inheritKind: "technique" })}
                      className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "growth:designateInherit" ? "指定中…" : "指定功法摹本"}
                    </button>
                    <button type="button" disabled={busy || !!c.pendingEvent || !c.artifactId}
                      aria-label="把当前持有法宝的摹本指定给徒弟继承（原件保留，摹本不复制永久加成）"
                      onClick={() => onSectGrowth({ kind: "designateInherit", inheritKind: "artifact" })}
                      className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                      指定法宝摹本
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">亲传只收一个：徒弟随年月成长，可承你一门功法与一件法宝的摹本（你留原件）。</p>
                  <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.affiliation || c.stones < state.sectEstate.group.growth.apprentice.takeStones}
                    aria-label={`收亲传徒弟：须${state.sectEstate.group.growth.apprentice.minRealmName}境，耗灵石 ${state.sectEstate.group.growth.apprentice.takeStones} 与行动点（须在青云山门或自建门派洞府）`}
                    onClick={() => onSectGrowth({ kind: "takeApprentice" })}
                    className="mt-1.5 rounded-full bg-[var(--surface2)] px-3 py-1.5 text-[11px] font-bold transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "growth:takeApprentice" ? "收徒中…" : `收亲传徒弟（灵石 ${state.sectEstate.group.growth.apprentice.takeStones}）`}
                  </button>
                </>
              )}
              {state.sectEstate.group.growth.bond && (
                <div className="mt-2 rounded-lg bg-[var(--gold-soft)] px-2.5 py-2">
                  <p className="text-[11px] leading-relaxed"><b>{state.sectEstate.group.growth.bond.name}</b>（第 {state.sectEstate.group.growth.bond.fromLife} 世的亲传徒弟）正以「{state.sectEstate.group.growth.bond.roleLabel}」的身份等着你——{state.sectEstate.group.growth.bond.role === "guardian" ? "他替你守着前世遗藏，守到你来取。" : "他会指引你寻回前世遗藏。"}</p>
                  <button type="button" disabled={busy || !!c.pendingEvent}
                    aria-label={`与故人${state.sectEstate.group.growth.bond.name}相认，领取${state.sectEstate.group.growth.bond.roleLabel}的接引`}
                    onClick={() => onSectGrowth({ kind: "bondClaim" })}
                    className="mt-1.5 rounded-full bg-[var(--ink)] px-3 py-1.5 text-[11px] font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "growth:bondClaim" ? "相认中…" : "与故人相认"}
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold">戒律与审判 <span className="font-normal text-[var(--dim)]">· 弟子办差归来若犯戒，记一笔待审——审判钮在名册卡上</span></p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{state.sectEstate.group.growth.precepts.list.map((p) => `${p.name}：${p.desc}`).join(" ")} 处置三档：罚灵石 {state.sectEstate.group.growth.precepts.fineStones}（公账出）/ 罚闭关 {state.sectEstate.group.growth.precepts.seclusionMonths} 月 / 逐出师门（声望 −{state.sectEstate.group.growth.precepts.prestigeLossOnExpel}）；犯戒满 {state.sectEstate.group.growth.precepts.expelThreshold} 回者自动逐出。{state.sectEstate.group.growth.precepts.pendingCount > 0 ? <span className="font-bold text-[var(--red)]">眼下有 {state.sectEstate.group.growth.precepts.pendingCount} 笔待审——去名册卡上处置。</span> : "眼下无待审犯戒。"}</p>
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold">隔世资历 <span className="font-normal text-[var(--dim)]">· 宗门地位随轮回爬升</span></p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{state.sectEstate.group.growth.statusLegacy.rankName ? <>隔世名册记着你历世的最高位阶：<b className="text-[var(--text)]">{state.sectEstate.group.growth.statusLegacy.rankName}</b>。下一世再拜入青云宗，山门按资历折算：初始宗门贡献 +{state.sectEstate.group.growth.statusLegacy.contribBonus}、宗门声望 +{state.sectEstate.group.growth.statusLegacy.prestigeBonus}，位阶够高时定阶再上提一阶（封顶内门）。</> : "你还没在哪一世的宗门里爬到过像样的位阶——隔世名册是空的。在青云宗晋升过的位阶会记进名册，下一世拜入时折算成初始贡献与声望。"}</p>
            </div>
          </div>

          {/* 第 30 批 流派与传功：入宗选流派（U-159）+ 宗门传功（U-163，含 U-160 专属功法池） */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">流派与传功 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">入宗选流派定道途，传功按境界逐级解锁功法</span></p>
            {state.sectEstate.school.currentId ? (
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">你这一世的流派：<b className="text-[var(--text)]">{state.sectEstate.school.currentName}</b>（本世锁定，改换须先叛出宗门）。</p>
            ) : (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{c.sectRankId ? "拜入宗门后选一派道途：流派决定本世可学功法池与判定加成方向，选定后本世不可改换。" : "先拜入青云宗，再选流派。"}{c.birthSectId && <span className="font-bold text-[var(--gold)]"> 开局志向「{c.birthSectName}」已定流派为{c.birthSectSchoolName}——入宗选派只能选这一派（志向本世锁定）。</span>}</p>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {state.sectEstate.school.schools.map((s) => (
                    <button key={s.id} type="button" disabled={busy || !!c.pendingEvent || !c.sectRankId || c.locationId !== "sect" || (!!c.birthSectId && c.birthSectSchoolName !== s.name)}
                      aria-label={`选流派：${s.name}——${s.desc}（${s.bonusText}；本派功法池：${s.techniqueNames.join("、")}）`}
                      onClick={() => onSectWar({ kind: "schoolPick", schoolId: s.id })}
                      className="rounded-lg bg-[var(--surface2)] px-2.5 py-2 text-left transition active:scale-95 disabled:opacity-50">
                      <span className="text-xs font-bold">{s.name} <span className="ml-1 font-normal text-[var(--accent)]">{s.bonusText}</span>{c.birthSectSchoolName === s.name && <span className="ml-1 rounded bg-[var(--gold-soft)] px-1 py-0.5 text-[10px] font-bold">志向所定</span>}</span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--dim)]">{s.desc}</span>
                      <span className="mt-0.5 block text-[11px] text-[var(--dim)]">功法池：{s.techniqueNames.join("、")}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
            <div className="mt-2.5">
              <p className="text-xs font-bold">宗门传功 <span className="font-normal text-[var(--dim)]">· 按境界逐级解锁：未达境界的功法不可学；可学 = 本流派功法池 ∪ 青云专属功法池，价为宗门贡献</span></p>
              <div className="mt-1.5 space-y-1">
                {state.sectEstate.school.teach.map((t) => (
                  <div key={t.id} className="flex items-center gap-2 rounded-lg bg-[var(--surface2)] px-2 py-1.5 text-[11px]">
                    <span className="min-w-0 flex-1">
                      <b>《{t.name}》</b> <span className="rounded bg-[var(--ink)] px-1 py-0.5 text-[10px] font-bold text-[var(--on-ink)]">{t.grade}阶</span>
                      <span className="ml-1 text-[var(--dim)]">{t.source === "school" ? "本流派" : "青云专属"} · {t.minRealmName}境解锁 · 贡献 {t.contribCost}</span>
                      <span className="mt-0.5 block truncate text-[var(--dim)]">{t.desc}</span>
                    </span>
                    <button type="button" disabled={busy || !!c.pendingEvent || t.state !== "open"}
                      aria-label={t.state === "open" ? `请传功长老传授《${t.name}》，耗宗门贡献 ${t.contribCost}` : `《${t.name}》暂不可学：${t.state === "current" ? "正在修习" : t.state === "slotTaken" ? "功法槽已占用" : t.state === "lockedRealm" ? `须达${t.minRealmName}境` : t.state === "lackContrib" ? "宗门贡献不足" : t.state === "blockedRoot" ? "无灵根无法引气" : t.state === "blockedOrigin" ? "出身所限" : "尚未拜入宗门"}`}
                      onClick={() => onSectWar({ kind: "sectTeach", techniqueId: t.id })}
                      className="flex-none rounded-full bg-[var(--surface)] px-2.5 py-1 font-bold transition active:scale-95 disabled:opacity-50">
                      {pendingKey === "war:sectTeach" ? "传功中…" : t.state === "current" ? "修习中" : t.state === "open" ? "请传功" : t.state === "lockedRealm" ? `${t.minRealmName}境解锁` : t.state === "lackContrib" ? "贡献不足" : t.state === "slotTaken" ? "槽已占" : "不可学"}
                    </button>
                  </div>
                ))}
                {state.sectEstate.school.teach.length === 0 && <p className="text-[11px] text-[var(--dim)]">暂无可传功法。</p>}
              </div>
            </div>
          </div>

          {/* U-140 自建门派轻量经营 */}
          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="font-song text-sm font-bold">自建门派 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">轻量经营：立派 / 维护 / 攻伐，全走点击，不做全套掌门模拟</span></p>
            {state.sectEstate.ownSect ? (
              <>
                <p className="mt-1 text-xs leading-relaxed">
                  「{state.sectEstate.ownSect.name}」· 每月维护 {state.sectEstate.ownSect.upkeepPerMonth} 灵石{state.sectEstate.ownSect.arrears ? <span className="font-bold text-[var(--red)]"> · 欠费停摆中（弟子停长，攒灵石后随时间自动补缴）</span> : " · 运转中"} · 已攻伐 {state.sectEstate.ownSect.campaigns} 次 · 门下战力 {state.sectEstate.ownSect.power}
                </p>
                <button type="button" disabled={busy || !!c.pendingEvent || state.sectEstate.ownSect.campaignReadyInMonths > 0 || state.sectEstate.disciples.length === 0}
                  aria-label={state.sectEstate.ownSect.campaignReadyInMonths > 0 ? `攻伐天下冷却中，还需 ${state.sectEstate.ownSect.campaignReadyInMonths} 个月` : "率门下弟子攻伐天下，胜得灵石、败赔灵石"}
                  onClick={() => onSectEstate({ kind: "campaign" })}
                  className="mt-2 rounded-full bg-[var(--seal)] px-3.5 py-2 text-xs font-bold text-[#f7f1de] transition active:scale-95 disabled:opacity-50">
                  {pendingKey === "estate:campaign" ? "出征中…" : state.sectEstate.ownSect.campaignReadyInMonths > 0 ? `攻伐天下（冷却 ${state.sectEstate.ownSect.campaignReadyInMonths} 月）` : "攻伐天下"}
                </button>
                {state.sectEstate.disciples.length === 0 && <span className="ml-2 text-[11px] text-[var(--dim)]">门下无弟子，不能出征</span>}
              </>
            ) : (
              <>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">达{state.sectEstate.foundMinRealmName}境后可耗灵石 {state.sectEstate.foundStones} 开山立派：自立门户后回听涛洞府即可招募弟子、建宝地，门下有了战力还能攻伐天下。</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input type="text" {...FIELDS.sectEstate.name} value={sectNameDraft} onChange={(e) => setSectNameDraft(e.target.value)}
                    aria-label="自建门派名号（留空用默认名）" placeholder="门派名号（留空用默认）"
                    className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-sm" />
                  <button type="button" disabled={busy || !!c.pendingEvent || !state.sectEstate.canFound}
                    aria-label={`开宗立派，耗灵石 ${state.sectEstate.foundStones}，需达${state.sectEstate.foundMinRealmName}境`}
                    onClick={() => onSectEstate({ kind: "found", name: sectNameDraft.trim() || undefined })}
                    className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-50">
                    {pendingKey === "estate:found" ? "立派中…" : `开宗立派（灵石 ${state.sectEstate.foundStones}）`}
                  </button>
                </div>
                {!state.sectEstate.canFound && <p className="mt-1 text-[11px] text-[var(--dim)]">尚未满足立派条件（境界与灵石见上）。</p>}
              </>
            )}
          </div>
        </section>
      )}

      {/* ===== 第 62 批：宗门天下（U-139/U-205/U-137/U-138/U-143/U-149/U-167/U-166/U-189/U-190） ===== */}
      {tab === "sect" && sectSub === "main" && !c.dead && (
        <SectWorldPanel
          data={state.sectEstate.sectWorld}
          disciples={state.sectEstate.disciples}
          stones={c.stones}
          realmIdx={c.realmIdx}
          hasSectRank={!!c.sectRankId}
          busy={busy}
          locked={!!c.pendingEvent}
          onSectWorld={onSectWorld}
          expansion={state.sectEstate.sectExpansion}
          onSectExpansion={onSectExpansion}
        />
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
          <h2 className="font-brush text-base font-black"><Seal ch="斗" /> 斗法 <span className="text-xs font-normal text-[var(--dim)]">斗法骰 d20 · 战力计入骰面 vs 按敌手境界定的难度 · 赢得越漂亮奖越多，输得越惨伤越重 · 耗 {costOf("fight")} 月 · 行动点 {apCost("fight")} · {state.combatArts.fortuneText}</span></h2>
          {/* U-353/U-355/U-367 战前准备：药囊预留 + 针术（提交随挑战一并发出） */}
          <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
            <p className="text-xs font-bold">战前准备 <span className="font-normal text-[var(--dim)]">药囊至多预留 {state.combatArts.satchelMax} 枚（预留的丹药在本场之外不可用）：{state.combatArts.stackText}</span></p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs">
                回春丹
                <button type="button" disabled={busy || prepHeal <= 0} onClick={() => setPrepHeal(prepHeal - 1)} aria-label="减少药囊预留回春丹" className="rounded-full bg-[var(--surface2)] px-2 py-0.5 font-bold disabled:opacity-40">−</button>
                <b>{Math.min(prepHeal, c.pills.heal)}</b>
                <button type="button" disabled={busy || prepHeal >= Math.min(c.pills.heal, state.combatArts.satchelMax - prepCult)} onClick={() => setPrepHeal(prepHeal + 1)} aria-label="增加药囊预留回春丹" className="rounded-full bg-[var(--surface2)] px-2 py-0.5 font-bold disabled:opacity-40">+</button>
                <span className="text-[var(--dim)]">（囊中 {c.pills.heal}）</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs">
                聚气丹
                <button type="button" disabled={busy || prepCult <= 0} onClick={() => setPrepCult(prepCult - 1)} aria-label="减少药囊预留聚气丹" className="rounded-full bg-[var(--surface2)] px-2 py-0.5 font-bold disabled:opacity-40">−</button>
                <b>{Math.min(prepCult, c.pills.cult)}</b>
                <button type="button" disabled={busy || prepCult >= Math.min(c.pills.cult, state.combatArts.satchelMax - prepHeal)} onClick={() => setPrepCult(prepCult + 1)} aria-label="增加药囊预留聚气丹" className="rounded-full bg-[var(--surface2)] px-2 py-0.5 font-bold disabled:opacity-40">+</button>
                <span className="text-[var(--dim)]">（囊中 {c.pills.cult}）</span>
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs">
                <input type="checkbox" checked={prepNeedle} disabled={busy} onChange={(e) => setPrepNeedle(e.target.checked)} aria-label={`战前施针术：耗灵力 ${state.combatArts.needle.mpCost}，神识判定成功本场斗法加 ${state.combatArts.needle.bonus}`} />
                战前针术（耗灵力 {state.combatArts.needle.mpCost} · 成功本场 +{state.combatArts.needle.bonus} · 余灵力 {c.mp}）
              </label>
            </div>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {state.enemiesHere.map((e) => (
              <div key={e.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                {ENEMY_PORTRAITS[e.id] && <img src={ENEMY_PORTRAITS[e.id]} alt={`${e.name}的立绘`} className="h-20 w-14 shrink-0 rounded-lg object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="font-song text-sm font-bold">{e.name} <span className="ml-1 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] text-[var(--dim)]">{e.tierName}境 · 难度 {e.dc}</span>{e.intel && <span className="ml-1 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">已摸清</span>}{e.feud && <span className="ml-1 rounded bg-[var(--red)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">结仇 · 含恨更难缠</span>}</p>
                  <p className="mt-0.5 text-xs text-[var(--dim)]">{e.desc}</p>
                  {/* U-080 情报图鉴：交过手才有的作息与弱点，跨世保留 */}
                  {e.intel && (
                    <div className="mt-1.5 rounded-lg border border-[var(--gold)] bg-[var(--surface2)] px-2.5 py-1.5 text-[11px] leading-relaxed">
                      <p><span className="font-bold text-[var(--gold)]">前世情报</span>（交手 {e.intel.fought} 次 · 胜 {e.intel.won} 次）</p>
                      <p className="mt-0.5"><span className="font-bold">作息</span>：{e.intel.habit}</p>
                      <p className="mt-0.5"><span className="font-bold">弱点</span>：{e.intel.weakness}</p>
                    </div>
                  )}
                </div>
                <button type="button" disabled={busy || apShort("fight")} onClick={() => onFight(e.id, { satchel: [...Array(Math.min(prepHeal, c.pills.heal)).fill("heal"), ...Array(Math.min(prepCult, c.pills.cult)).fill("cult")] as ("heal" | "cult")[], needle: prepNeedle })}
                  aria-label={apShort("fight") ? `挑战${e.name}不可用：行动点不足，需 ${apCost("fight")} 点，余 ${ap.remaining} 点` : `挑战${e.name}，难度 ${e.dc}，耗行动点 ${apCost("fight")}`}
                  className="shrink-0 rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                  {pendingKey === `fight:${e.id}` ? "交手…" : <span className="inline-flex items-center gap-1"><GameIcon name="sword-brandish" size={13} />挑战</span>}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* U-360 虚神界切磋 / U-364 蓄力 / U-333 翻盘充能 / U-366 结仇名册 */}
      {tab === "sect" && sectSub === "main" && !c.dead && !c.pendingEvent && (
        <section aria-label="虚神界与蓄力" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="虚" /> 虚神界 · 蓄力 <span className="text-xs font-normal text-[var(--dim)]">切磋只在神识里过招：不伤本体、不耗寿元、不触发死亡 · 蓄力是隐忍的爆发：攒得越久，下一战越猛</span></h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">
              本命法宝翻盘充能 <b>{state.combatArts.artifactUsable ? `${state.combatArts.artifactCharge}/${state.combatArts.artifactChargeMax}` : "—"}</b>
              <span className="text-[var(--dim)]">{state.combatArts.artifactUsable ? "（斗法落败时自动重掷一次取优，随时间恢复）" : "（需本命法宝认主且未封存）"}</span>
            </span>
            <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">
              蓄力 <b>{state.combatArts.chargeCount}/{state.combatArts.chargeMax} 层</b>
              <span className="text-[var(--dim)]">（下一场斗法 +{state.combatArts.chargeBonusNext}，战后清零）</span>
            </span>
            <button type="button" disabled={busy} onClick={() => onStance(!state.combatArts.chargeStance)}
              aria-label={state.combatArts.chargeStance ? "解除蓄力姿态（已蓄层数保留）" : "开启隐忍蓄力：每完成一次非斗法行动蓄力加一层"}
              className="rounded-full bg-[var(--ink)] px-3 py-1.5 font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "stance" ? "…" : state.combatArts.chargeStance ? "蓄力中 · 解除姿态" : "开启隐忍蓄力"}
            </button>
            {state.combatArts.feuds.length > 0 && (
              <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">结仇名册：{state.combatArts.feuds.map((f) => f.name).join("、")}<span className="text-[var(--dim)]">（再战难度已上浮）</span></span>
            )}
          </div>
          <p className="mt-2 text-xs text-[var(--dim)]">虚神界切磋：本月余 {state.combatArts.sparLeft}/{state.combatArts.sparMaxPerMonth} 场，其中得奖余 {state.combatArts.sparRewardLeft} 场（胜一场修为 +{state.combatArts.sparCultWin}，败无惩罚、不占得奖名额；每场耗灵力 {state.combatArts.sparMpCost} 点）。</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {state.combatArts.sparFoes.map((f) => (
              <button key={f.id} type="button" disabled={busy || state.combatArts.sparLeft <= 0 || c.mp < state.combatArts.sparMpCost} onClick={() => onSpar(f.id)}
                aria-label={`虚神界切磋${f.name}，难度 ${f.dc}，本月余 ${state.combatArts.sparLeft} 场，每场耗灵力 ${state.combatArts.sparMpCost} 点`}
                className="rounded-full bg-[var(--surface2)] px-2.5 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                {pendingKey === `spar:${f.id}` ? "切磋…" : `切磋 ${f.name} · ${f.tierName}境`}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* U-347 地牢速通 / U-359 约战（第 8 批） */}
      {tab === "sect" && sectSub === "main" && !c.dead && !c.pendingEvent && (
        <section aria-label="地牢速通与约战" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="牢" /> 地牢速通 · 约战 <span className="text-xs font-normal text-[var(--dim)]">地牢比的是又快又稳：过层得分、耗时与受伤扣分；约战讲的是规矩：下战书、缴保证、胜后扬名或结仇</span></h2>

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-song text-sm font-bold">🏯 地牢速通</span>
              <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1">
                单人榜历世最佳 <b>{state.combatArts.dungeon.best ? `${state.combatArts.dungeon.best.score} 分（第 ${state.combatArts.dungeon.best.lifeNo} 世 · 过 ${state.combatArts.dungeon.best.floors} 层 · ${state.combatArts.dungeon.best.months} 个月）` : "暂无记录"}</b>
                <span className="text-[var(--dim)]"> · 累计 {state.combatArts.dungeon.runs} 程</span>
              </span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--dim)]">计分：{state.combatArts.dungeon.scoreText}。通关奖励档：{state.combatArts.dungeon.rewardTiers.map((t) => `${t.minScore} 分起 灵石 +${t.stones}/修为 +${t.cult}`).join("；")}。地牢里是真斗法——会受伤、会陨落，陨落本程作废。</p>
            {!state.combatArts.dungeon.active ? (
              <button type="button" disabled={busy} onClick={() => onDungeon("enter")}
                aria-label={`进入地牢速通，共 ${state.combatArts.dungeon.floorsTotal} 层，耗一次斗法行动点`}
                className="mt-2 rounded-full bg-[var(--ink)] px-3.5 py-2 text-xs font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40">
                {pendingKey === "dungeon:enter" ? "入场…" : `进入地牢（${state.combatArts.dungeon.floorsTotal} 层）`}
              </button>
            ) : (
              <div className="mt-2">
                <div className="flex flex-wrap gap-1.5">
                  {state.combatArts.dungeon.floors.map((f, i) => (
                    <span key={`${f.enemyId}-${i}`} className={`rounded-full px-2.5 py-1 text-xs ${f.cleared ? "bg-[var(--accent-soft)] text-[var(--accent)]" : f.current ? "bg-[var(--gold-soft)] font-bold" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                      第 {i + 1} 层 · {f.name}{f.cleared ? " ✓" : f.current ? ` · 难度 ${f.dc}` : ""}
                    </span>
                  ))}
                </div>
                <p className="mt-1.5 text-xs text-[var(--dim)]">已耗时 {state.combatArts.dungeon.monthsUsed} 个月 · 累计受伤 {state.combatArts.dungeon.hpLost} 点 · 此刻收场得分 {state.combatArts.dungeon.projectedScore}（通关另有加成与奖励档）。</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" disabled={busy} onClick={() => onDungeon("fight")}
                    aria-label={`闯地牢第 ${state.combatArts.dungeon.floor} 层`}
                    className="rounded-full bg-[var(--seal)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
                    {pendingKey === "dungeon:fight" ? "闯关…" : `闯第 ${state.combatArts.dungeon.floor} 层`}
                  </button>
                  <button type="button" disabled={busy} onClick={() => onDungeon("withdraw")}
                    aria-label="收场退出地牢：按已过层数记分，不发通关奖励"
                    className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                    {pendingKey === "dungeon:withdraw" ? "收场…" : "就此收场（记分不发奖）"}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-[var(--border)] pt-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-song text-sm font-bold">✉️ 约战</span>
              <span className="text-[var(--dim)]">下战书缴保证灵石 {state.combatArts.duel.deposit}，{state.combatArts.duel.duelMonths} 个月内赴约比斗（点到为止）；胜后二选一——扬名：声望 +{state.combatArts.duel.fameSect}、灵石 +{state.combatArts.duel.fameStones}；结仇：灵石 +{state.combatArts.duel.feudStones} 并记入结仇名册；保证金归胜者。败者认罚灵石 {state.combatArts.duel.loseStones}，爽约扣声望 {state.combatArts.duel.defaultFamePenalty} 并没收保证金。</span>
            </div>
            {!state.combatArts.duel.current ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {state.combatArts.duel.foesHere.length === 0 && <span className="text-xs text-[var(--dim)]">此地没有可约战的对手——去敌手盘踞的地方下战书。</span>}
                {state.combatArts.duel.foesHere.map((f) => (
                  <button key={f.id} type="button" disabled={busy || c.stones < state.combatArts.duel.deposit} onClick={() => onDuel("challenge", { enemyId: f.id })}
                    aria-label={`向${f.name}下战书，缴保证灵石 ${state.combatArts.duel.deposit}`}
                    className="rounded-full bg-[var(--surface2)] px-2.5 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40">
                    {pendingKey === "duel:challenge" ? "下书…" : `向 ${f.name} 下战书（保证 ${state.combatArts.duel.deposit} 灵石）`}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-2 text-xs">
                {state.combatArts.duel.current.phase === "offer" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold">{state.combatArts.duel.current.enemyName} 的战书 · 余 {state.combatArts.duel.current.monthsLeft} 个月</span>
                    <span className="text-[var(--dim)]">对方已备保证灵石 {state.combatArts.duel.current.deposit}——应约后 {state.combatArts.duel.duelMonths} 个月内在此地比斗。</span>
                    <button type="button" disabled={busy} onClick={() => onDuel("accept")} aria-label={`应下${state.combatArts.duel.current.enemyName}的战书`} className="rounded-full bg-[var(--ink)] px-3 py-1.5 font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40">{pendingKey === "duel:accept" ? "…" : "应约"}</button>
                    <button type="button" disabled={busy} onClick={() => onDuel("decline")} aria-label={`不应${state.combatArts.duel.current.enemyName}的战书，无任何代价`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">{pendingKey === "duel:decline" ? "…" : "不应约（无代价）"}</button>
                  </div>
                )}
                {state.combatArts.duel.current.phase === "scheduled" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 font-bold">约战 · {state.combatArts.duel.current.enemyName} @ {state.combatArts.duel.current.locationName} · 余 {state.combatArts.duel.current.monthsLeft} 个月</span>
                    <span className="text-[var(--dim)]">{state.combatArts.duel.current.initiator === "player" ? `你下的战书（保证灵石 ${state.combatArts.duel.current.deposit} 已缴）` : "你应下的战书"}；过期未赴 = 爽约。</span>
                    <button type="button" disabled={busy || !state.combatArts.duel.current.atLocation} onClick={() => onDuel("fight")} aria-label={state.combatArts.duel.current.atLocation ? `赴约与${state.combatArts.duel.current.enemyName}比斗，点到为止` : `须先回到${state.combatArts.duel.current.locationName}才能赴约`} className="rounded-full bg-[var(--seal)] px-3 py-1.5 font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">{pendingKey === "duel:fight" ? "比斗…" : state.combatArts.duel.current.atLocation ? "赴约比斗" : `先回到${state.combatArts.duel.current.locationName}`}</button>
                  </div>
                )}
                {state.combatArts.duel.current.phase === "won" && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-bold text-[var(--accent)]">约战胜 · {state.combatArts.duel.current.enemyName}</span>
                    <span className="text-[var(--dim)]">胜后二选一，不可兼得（保证灵石 {state.combatArts.duel.current.deposit} 归你）：</span>
                    <button type="button" disabled={busy} onClick={() => onDuel("settle", { choice: "fame" })} aria-label={`约战扬名：声望加 ${state.combatArts.duel.fameSect}，灵石加 ${state.combatArts.duel.fameStones}`} className="rounded-full bg-[var(--ink)] px-3 py-1.5 font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40">{pendingKey === "duel:settle" ? "…" : `扬名（声望 +${state.combatArts.duel.fameSect} · 灵石 +${state.combatArts.duel.fameStones}）`}</button>
                    <button type="button" disabled={busy} onClick={() => onDuel("settle", { choice: "feud" })} aria-label={`约战结仇：灵石加 ${state.combatArts.duel.feudStones}，${state.combatArts.duel.current.enemyName}记入结仇名册`} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 font-bold transition active:scale-95 disabled:opacity-40">{pendingKey === "duel:settle" ? "…" : `结仇（灵石 +${state.combatArts.duel.feudStones} · 记入名册）`}</button>
                  </div>
                )}
              </div>
            )}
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
            <span className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold" aria-label={`定魂符现有 ${state.deviation.talismans} 张：突破时若走火入魔入了重度，会自动消耗一张把你从魂飞魄散边上抢回来`}>
              🧧 {state.deviation.talismanName} ×{state.deviation.talismans}（重度走火自动抢救）
            </span>
          </div>
          {state.deviation.injured && (
            <p className="mt-2 rounded-xl bg-[var(--gold-soft)] px-3 py-2 text-xs leading-relaxed">
              🩹 <b>带伤疗养中</b>：走火入魔留下的伤还没好（还须静养 {state.deviation.injuryMonthsLeft} 个月）——这段时间<b>不可修炼、不可突破</b>；去休整一次即是闭关疗伤，伤好便能照常冲关。
            </p>
          )}
        </section>
      )}

      {/* ===== 第 64 批：跨世长卷（U-223/U-224/U-235/U-251/U-284/U-285/U-312） ===== */}
      {tab === "social" && socialSub === "main" && !c.dead && !c.pendingEvent && (
        <CrossLifePanel
          data={state.crossLife}
          stones={c.stones}
          busy={busy}
          locked={!!c.pendingEvent}
          onCrossLife={onCrossLife}
        />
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
          <button type="button" disabled={busy || c.stones < state.deviation.talismanPrice || state.deviation.talismans >= state.deviation.talismanMaxHeld} onClick={() => onDeviationKit({ kind: "buyTalisman" })}
            aria-label={`购买${state.deviation.talismanName}，${state.deviation.talismanPrice} 灵石：突破走火入魔入了重度时自动消耗一张抢救，只损修为不丢命；现有 ${state.deviation.talismans} 张，上限 ${state.deviation.talismanMaxHeld} 张`}
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 text-sm font-bold transition active:scale-[0.99] disabled:opacity-40">
            {pendingKey === "deviation:buyTalisman" ? "请符中…" : `🧧 符箓铺 · ${state.deviation.talismanName}（${state.deviation.talismanPrice} 灵石 · 现有 ${state.deviation.talismans}/${state.deviation.talismanMaxHeld}）：重度走火入魔时自动燃符抢救一次，只损修为、不魂飞魄散`}
          </button>
        </section>
      )}

      {/* ===== 坊市二级页：散修营生（第 6 批灵石经济扩展）——起家链
          鱼饵（U-287）/ 跑商倒卖（U-289）/ 自炼丹药变现（U-290）/
          丹药存折（U-305）/ 安全补给点（U-304）/ 签到保底状态
          （U-302）/ 买书指引（U-309）。报价与状态全读服务端
          spiritEconomy 整形段，与结算同源；地点不对时按钮照显、
          文案写明去处，服务端也会明示拦截。 ===== */}
      {tab === "social" && socialSub === "market" && !c.dead && !c.pendingEvent && (
        <section aria-label="散修营生" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
          <h2 className="font-brush text-base font-black"><Seal ch="营" /> 散修营生 <span className="text-xs font-normal text-[var(--dim)]">灵石 {c.stones} · 签到保底 {state.spiritEconomy.stipendDone ? `本月已领（每月首次做副职/差事发 ${state.spiritEconomy.stipendStones} 灵石）` : `本月未领：做一回副职或宗门差事即发 ${state.spiritEconomy.stipendStones} 灵石`}</span></h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{state.spiritEconomy.guide.priorityText} {state.spiritEconomy.guide.dynamicHint}</p>
          {/* U-481 副职日常签到：连续签到档位与待领奖励（二选一）。 */}
          <div className="mt-3 rounded-xl bg-[var(--surface2)] px-3 py-2">
            <p className="text-xs font-bold text-[var(--dim)]">副职签到 · 连续 {state.spiritEconomy.craftSignin.streak} 个月不断签（每月落定一回副职/锻造/差事记一签，断签超一年重记）</p>
            <p className="mt-1 flex flex-wrap gap-1.5">
              {state.spiritEconomy.craftSignin.tiers.map((t) => (
                <span key={t.streak} className={`rounded-full px-2 py-0.5 text-[11px] ${state.spiritEconomy.craftSignin.pendingStreak === t.streak ? "bg-[var(--gold)] font-bold text-[var(--on-bright)]" : t.reached ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}>
                  第 {t.streak} 档 · 灵石 {t.stones} / {t.oreName} ×{t.oreCount}
                </span>
              ))}
            </p>
            {state.spiritEconomy.craftSignin.pendingStreak > 0 && (() => {
              const t = state.spiritEconomy.craftSignin.tiers.find((x) => x.streak === state.spiritEconomy.craftSignin.pendingStreak);
              return t ? (
                <p className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold">第 {t.streak} 档奖励待领（二选一）：</span>
                  <button type="button" disabled={busy} onClick={() => onCraftSignin("stones")} aria-label={`签到领奖：灵石 ${t.stones}`}
                    className="rounded-lg bg-[var(--accent)] px-2.5 py-1 font-bold text-[var(--on-bright)] disabled:opacity-50">
                    {pendingKey === "craftsignin:stones" ? "领取中…" : `灵石 +${t.stones}`}
                  </button>
                  <button type="button" disabled={busy} onClick={() => onCraftSignin("ore")} aria-label={`签到领奖：${t.oreName} ${t.oreCount} 块`}
                    className="rounded-lg bg-[var(--accent)] px-2.5 py-1 font-bold text-[var(--on-bright)] disabled:opacity-50">
                    {pendingKey === "craftsignin:ore" ? "领取中…" : `${t.oreName} ×${t.oreCount}`}
                  </button>
                </p>
              ) : null;
            })()}
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[var(--dim)]"><GameIcon name="waterfall" size={13} />起家链 · 卖鱼饵（攒到 {state.spiritEconomy.bait.chainGoal} 灵石再投炼丹炼器）</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <button type="button" disabled={busy || !state.spiritEconomy.bait.gatherHere} onClick={() => onLivelihood({ kind: "gatherBait" })}
              aria-label="在飞瀑或凡村水边捞鱼饵，耗一个月"
              className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
              捞鱼饵（飞瀑/凡村水边 · 耗 1 月）{state.spiritEconomy.bait.gatherHere ? "" : " · 不在此地"}
            </button>
            <button type="button" disabled={busy || !state.spiritEconomy.bait.sellHere || state.spiritEconomy.bait.count <= 0} onClick={() => onLivelihood({ kind: "sellBait" })}
              aria-label={`在坊市卖出全部鱼饵，每份 ${state.spiritEconomy.bait.price} 灵石`}
              className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
              卖鱼饵 ×{state.spiritEconomy.bait.count}（{state.spiritEconomy.bait.price} 灵石/份 · 须在坊市）
            </button>
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[var(--dim)]"><GameIcon name="scales" size={13} />跑商倒卖 · 买低卖高（报价按月浮动 · 随身至多 {state.spiritEconomy.trade.holdCap} 件/种）</p>
          <div className="mt-1.5 grid gap-2">
            {state.spiritEconomy.trade.goods.map((g) => (
              <div key={g.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3">
                <p className="font-song text-sm font-bold">{g.name} <span className="text-[11px] font-normal text-[var(--dim)]">持有 {g.held} · {g.buyLocationName}进货 {g.buyQuote} 灵石 → {g.sellLocationName}出货 {g.sellQuote} 灵石（本月价）</span></p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <button type="button" disabled={busy || !g.buyHere || c.stones < g.buyQuote || g.held >= state.spiritEconomy.trade.holdCap} onClick={() => onLivelihood({ kind: "tradeBuy", goodId: g.id, qty: 1 })}
                    aria-label={`在${g.buyLocationName}买入一件${g.name}，${g.buyQuote} 灵石`}
                    className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">买入 1 件（{g.buyLocationName}）</button>
                  <button type="button" disabled={busy || !g.buyHere || c.stones < g.buyQuote * 5 || g.held + 5 > state.spiritEconomy.trade.holdCap} onClick={() => onLivelihood({ kind: "tradeBuy", goodId: g.id, qty: 5 })}
                    aria-label={`在${g.buyLocationName}买入五件${g.name}，共 ${g.buyQuote * 5} 灵石`}
                    className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">买入 5 件</button>
                  <button type="button" disabled={busy || !g.sellHere || g.held <= 0} onClick={() => onLivelihood({ kind: "tradeSell", goodId: g.id, qty: 1 })}
                    aria-label={`在${g.sellLocationName}卖出一件${g.name}，${g.sellQuote} 灵石`}
                    className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">卖出 1 件（{g.sellLocationName}）</button>
                  <button type="button" disabled={busy || !g.sellHere || g.held <= 0} onClick={() => onLivelihood({ kind: "tradeSell", goodId: g.id, qty: g.held })}
                    aria-label={`在${g.sellLocationName}卖出全部${g.name}，每件 ${g.sellQuote} 灵石`}
                    className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">卖出全部</button>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[var(--dim)]"><GameIcon name="round-potion" size={13} />自炼丹药变现 · 坊市直售（炼丹 Lv{state.spiritEconomy.cashPill.alchemyLevel} · 品质价 ×{state.spiritEconomy.cashPill.qualityMult}）</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {([["heal", "回春丹", state.spiritEconomy.cashPill.prices.heal, c.pills.heal], ["cult", "聚气丹", state.spiritEconomy.cashPill.prices.cult, c.pills.cult], ["brk", "破境丹", state.spiritEconomy.cashPill.prices.brk, c.pills.brk]] as const).map(([k, name, price, owned]) => (
              <span key={k} className="flex gap-2">
                <button type="button" disabled={busy || c.locationId !== "market" || owned <= 0} onClick={() => onLivelihood({ kind: "cashPill", pill: k })}
                  aria-label={`在坊市直售一颗${name}，得 ${price} 灵石`}
                  className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">售{name} +{price}（囊中 {owned}）</button>
                <button type="button" disabled={busy || owned <= 0} onClick={() => onLivelihood({ kind: "stashPill", pill: k })}
                  aria-label={`把一颗${name}存入丹药存折`}
                  className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">存{name}入存折</button>
              </span>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">丹药存折：回春丹 {state.spiritEconomy.pillVault.heal} · 聚气丹 {state.spiritEconomy.pillVault.cult} · 破境丹 {state.spiritEconomy.pillVault.brk}，现值 {state.spiritEconomy.pillVault.points}/{state.spiritEconomy.pillVault.exchangePoints} 点（回春 1 点 · 聚气 2 点 · 破境 3 点）——丹药的第三条去向：不吃、不卖，存着换法宝。</p>
          <button type="button" disabled={busy || c.locationId !== "market" || !state.spiritEconomy.pillVault.canExchange} onClick={() => onLivelihood({ kind: "exchangeVault" })}
            aria-label="用丹药存折点数在坊市换一件法宝"
            className="mt-1.5 w-full rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-bold transition active:scale-[0.99] disabled:opacity-40">
            存折换法宝（{state.spiritEconomy.pillVault.points}/{state.spiritEconomy.pillVault.exchangePoints} 点 · 须在坊市）
          </button>

          <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[var(--dim)]"><GameIcon name="night-sleep" size={13} />安全补给点 · 不耗寿元</p>
          <button type="button" disabled={busy || !state.spiritEconomy.supply.here || state.spiritEconomy.supply.usesLeft <= 0} onClick={() => onLivelihood({ kind: "supply" })}
            aria-label="在补给点歇脚：恢复气血、得少量灵石与一颗丹药，不耗月份，补给不进收益衰减"
            className="mt-1.5 w-full rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-bold transition active:scale-[0.99] disabled:opacity-40">
            {state.spiritEconomy.supply.here ? `${state.spiritEconomy.supply.placeName}歇脚补给（回血 ${state.spiritEconomy.supply.hpPct}% · 灵石 +${state.spiritEconomy.supply.stones} · ${state.spiritEconomy.supply.pillName} +${state.spiritEconomy.supply.pillCount} · 本月余 ${state.spiritEconomy.supply.usesLeft}/${state.spiritEconomy.supply.maxPerMonth} 次）` : "此地无补给点（坊市茶棚 / 飞瀑灵泉）"}
          </button>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">补给点可多次歇脚（每月限次）、不耗月份不折寿元；补给收益不进探索收益衰减。</p>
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
          <h2 className="font-brush text-base font-black"><Seal ch="人" /> 人际 <span className="text-xs font-normal text-[var(--dim)]">仇敌在前 · 点名字展开互动 · 道侣助修炼 · 师父减突破难度 · 仇敌仇怨 ≥30 会寻仇 · 社交互动耗行动点 {apCost("social")} · {state.affection.decayText}</span></h2>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={busy || !["market", "sect", "temple", "village", "fields", "arena"].includes(c.locationId) || apShort("social")} onClick={() => onSocial("meet")}
              aria-label={apShort("social") ? `广交道友不可用：行动点不足，需 ${apCost("social")} 点，余 ${ap.remaining} 点` : `广交道友，耗行动点 ${apCost("social")}`}
              className="rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40">
              {pendingKey === "social:meet:" ? "结识中…" : apShort("social") ? `广交道友（行动点不足 · 需 ${apCost("social")} · 余 ${ap.remaining}）` : `广交道友（耗 ${costOf("social")} 月 · 行动点 ${apCost("social")} · 在坊市/山门/古刹/凡村/灵田/论道台）`}
            </button>
            {/* 第 36 批 U-218：同屏聊天频道——不限地点，频道里
                有新人可结交、没新人时与旧友叙话。 */}
            <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialRoutes({ kind: "chat" })}
              aria-label={apShort("social") ? `同屏聊天结交不可用：行动点不足，需 ${apCost("social")} 点，余 ${ap.remaining} 点` : `进入同屏聊天频道结交仙友，耗行动点 ${apCost("social")}`}
              className="rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40">
              {pendingKey === "socialroutes:chat:" ? "聊天中…" : `同屏聊天结交（耗 ${costOf("social")} 月 · 行动点 ${apCost("social")}）`}
            </button>
          </div>
          {apShort("social") && c.relations.length > 0 && <p className="mt-2 text-[11px] font-bold text-[var(--red)]">行动点不足：社交互动需 {apCost("social")} 点，余 {ap.remaining} 点——跨入新的一年回满，或先休整消磨时光。</p>}
          {/* 第 35 批 U-221：道侣加成实时明示（修炼速度按情谊
              档位、突破助力按道侣境界，均服务端同源整形）。 */}
          {state.socialLife.partnerCultivatePct > 0 && <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]"><span className="font-bold text-[var(--text)]">道侣同修</span>：修炼收益 +{state.socialLife.partnerCultivatePct}%（按道侣情谊档位）{state.socialLife.partnerBreakthroughBonus > 0 && <> · 突破判定时道侣境界助力 +{state.socialLife.partnerBreakthroughBonus}</>}{state.socialLife.cohabitName && <> · 正与 <span className="font-bold text-[var(--text)]">{state.socialLife.cohabitName}</span> 同住（情谊按月涨）</>}</p>}
          {/* 第 37 批：跨世牵绊账（U-230）/ 死亡节拍器
              （U-243）/ 同行者（U-237）/ 赠礼折扣（U-242）
              现状汇总——全服务端同源整形，有内容才渲染。 */}
          {(state.socialBonds.pastBonds.length > 0 || state.socialBonds.deathBeatBonus > 0 || state.socialBonds.companionName || state.socialBonds.giftDiscountPct > 0) && <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">
            {state.socialBonds.pastBonds.length > 0 && <><span className="font-bold text-[var(--text)]">跨世牵绊</span>：{state.socialBonds.pastBonds.map((x) => `${x.name} ${x.fate}（重逢保留 ${x.keepPct}%）`).join("、")} </>}
            {state.socialBonds.deathBeatBonus > 0 && <>· <span className="font-bold text-[var(--text)]">死亡节拍器</span>：已历 {state.socialBonds.deaths} 世，新结识情谊 +{state.socialBonds.deathBeatBonus} </>}
            {state.socialBonds.companionName && <>· <span className="font-bold text-[var(--text)]">同行者</span>：{state.socialBonds.companionName}（斗法助战 +{state.socialBonds.companionBonus}）</>}
            {state.socialBonds.giftDiscountPct > 0 && <> · <span className="font-bold text-[var(--text)]">故人名头</span>：坊市买丹折扣 {state.socialBonds.giftDiscountPct}%</>}
          </p>}
          {/* 第 38 批：跨世与常驻一簇——常驻者（U-244）/ 残魂
              导师（U-247）/ 祭灵庇护（U-248）/ 复活执念
              （U-250）/ 待送葬（U-254）/ 家族凝聚（U-255）/
              同参（U-256）现状与入口，全服务端同源整形。 */}
          <div className="mt-2 rounded-lg bg-[var(--surface2)] px-3 py-2">
            <p className="text-[11px] leading-relaxed text-[var(--dim)]">
              <span className="font-bold text-[var(--text)]">常驻与跨世</span>：
              {state.socialLegacy.residents.length > 0 ? <>已救出常驻 {state.socialLegacy.residents.map((x) => x.name).join("、")}（回中转区可见）</> : <>尚未救出常驻者（去{state.socialLegacy.rescueLocations.join("、")}搜救，成功率 {state.socialLegacy.rescueChancePct}%）</>}
              {state.socialLegacy.mentor.awakened && <> · <span className="font-bold text-[var(--text)]">残魂导师</span> {state.socialLegacy.mentor.name}（{state.socialLegacy.mentor.level} 级 · 指点 {state.socialLegacy.mentor.guides} 次{state.socialLegacy.mentor.cooldownLeft > 0 ? ` · 冷却 ${state.socialLegacy.mentor.cooldownLeft} 月` : ""}）</>}
              {state.socialLegacy.sanctuary.active && <> · <span className="font-bold text-[var(--text)]">祭灵庇护</span>中（余 {state.socialLegacy.sanctuary.monthsLeft} 月）</>}
              {state.socialLegacy.obsession && <> · <span className="font-bold text-[var(--red)]">复活执念</span>：为{state.socialLegacy.obsession.name}（修炼 −{state.socialLegacy.obsession.cultPenaltyPct}%）</>}
              {state.socialLegacy.cohesion > 0 && <> · <span className="font-bold text-[var(--text)]">家族凝聚</span> {state.socialLegacy.cohesion}/{state.socialLegacy.cohesionMax}</>}
              {state.socialLegacy.coparam.name && <> · <span className="font-bold text-[var(--text)]">同参</span>：{state.socialLegacy.coparam.name}（修炼 +{state.socialLegacy.coparam.cultPct}%）</>}
              {state.socialLegacy.coparam.cooldownLeft > 0 && <> · 同参解绑冷却 {state.socialLegacy.coparam.cooldownLeft} 月</>}
              {state.socialLegacy.funerals.length > 0 && <> · <span className="font-bold text-[var(--text)]">待送葬</span>：{state.socialLegacy.funerals.map((f) => f.name).join("、")}</>}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {state.socialLegacy.rescueRemaining > 0 && <button type="button" disabled={busy || apShort("explore")} onClick={() => onSocialLegacy({ kind: "rescueAttempt" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`在险地搜救被困者：须身在${state.socialLegacy.rescueLocations.join("、")}，成功救出后其常驻中转区（跨世可见），耗行动点 ${apCost("explore")}`}>{pendingKey === "sociallegacy:rescueAttempt:" ? "… " : ""}搜救被困者</button>}
              {state.socialLegacy.residents.map((x) => <button key={x.npcId} type="button" disabled={busy || (x.service === "task" && (x.taskDone || apShort("social")))} onClick={() => onSocialLegacy({ kind: "residentService", npcId: x.npcId })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={x.service === "shop" ? `常驻药铺：在${x.name}处按本钱价买一枚回春丹` : x.service === "forge" ? `常驻铁匠：付工料钱请${x.name}代锻一件法宝` : x.taskDone ? `${x.name}的跑腿差事这一世已办过` : `常驻听差：托${x.name}跑腿办差得灵石（本世一次），耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallegacy:residentService:${x.npcId}` ? "… " : ""}{x.serviceName} · {x.name}</button>)}
              {!state.socialLegacy.mentor.awakened && <button type="button" disabled={busy} onClick={() => onSocialLegacy({ kind: "mentorAwaken" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`唤醒残魂导师：以 ${state.socialLegacy.mentor.awakenStones} 灵石温养本命法宝、唤醒寄魂其中的残魂导师（须法宝认主可用）；导师跨世长存`}>{pendingKey === "sociallegacy:mentorAwaken:" ? "… " : ""}唤醒残魂导师（{state.socialLegacy.mentor.awakenStones} 灵石）</button>}
              {state.socialLegacy.mentor.awakened && <button type="button" disabled={busy || apShort("social") || state.socialLegacy.mentor.cooldownLeft > 0} onClick={() => onSocialLegacy({ kind: "mentorGuide" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={state.socialLegacy.mentor.cooldownLeft > 0 ? `请导师指点不可用：导师调息中，还差 ${state.socialLegacy.mentor.cooldownLeft} 个月` : `请残魂导师${state.socialLegacy.mentor.name}指点：当前功法参悟精进（未习功法折修为），耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === "sociallegacy:mentorGuide:" ? "… " : ""}请导师指点</button>}
              {!state.socialLegacy.sanctuary.active && <button type="button" disabled={busy || c.locationId !== "village"} onClick={() => onSocialLegacy({ kind: "sanctuaryOffer" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={c.locationId === "village" ? `向${state.socialLegacy.sanctuary.name}供奉 ${state.socialLegacy.sanctuary.offerStones} 灵石求庇护：庇护期内斗法败北伤势被挽回一部分，并可请祭灵指点` : `供奉祭灵不可用：须身在凡间村落`}>{pendingKey === "sociallegacy:sanctuaryOffer:" ? "… " : ""}供奉祭灵（{state.socialLegacy.sanctuary.offerStones} 灵石）</button>}
              {state.socialLegacy.sanctuary.active && <button type="button" disabled={busy || apShort("social") || c.locationId !== "village" || state.socialLegacy.sanctuary.guideCooldownLeft > 0} onClick={() => onSocialLegacy({ kind: "sanctuaryGuide" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={c.locationId !== "village" ? `请祭灵指点不可用：须身在凡间村落` : state.socialLegacy.sanctuary.guideCooldownLeft > 0 ? `请祭灵指点不可用：祭灵神念调息中，还差 ${state.socialLegacy.sanctuary.guideCooldownLeft} 个月` : `请祭灵柳神指点：当前功法参悟精进（未习功法折修为）、功法线索入因果清单，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === "sociallegacy:sanctuaryGuide:" ? "… " : ""}请祭灵指点</button>}
              <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLegacy({ kind: "cohesionGather" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`经营家族凝聚：须身在青云山门、听涛洞府或凡间村落，弟子与友好故人越多凝聚涨得越多（现 ${state.socialLegacy.cohesion}/${state.socialLegacy.cohesionMax}）；凝聚放大危局时盟友相助的概率，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === "sociallegacy:cohesionGather:" ? "… " : ""}聚一聚 · 凝聚人心</button>
              {state.socialLegacy.obsession && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLegacy({ kind: "obsessionResolve" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`了结复活执念：付 ${state.socialLegacy.obsession.resolveStones} 灵石遍访高人后放下为${state.socialLegacy.obsession.name}的执念，修炼惩罚解除、入魔倾向回落，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === "sociallegacy:obsessionResolve:" ? "… " : ""}了结执念（{state.socialLegacy.obsession.resolveStones} 灵石）</button>}
              {!state.socialLegacy.obsession && state.socialLegacy.deadNpcs.map((d) => <button key={d.npcId} type="button" disabled={busy} onClick={() => onSocialLegacy({ kind: "obsessionTake", npcId: d.npcId })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`为已故的${d.name}立复活执念：入魔倾向上升、执念未结时修炼收益下降，执念记入因果清单`}>为{d.name}立复活执念</button>)}
              {state.socialLegacy.funerals.map((f) => <button key={f.npcId} type="button" disabled={busy || apShort("social")} onClick={() => onSocialLegacy({ kind: "funeralHold", npcId: f.npcId })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`为故人${f.name}送葬悼念：了结这段关系，业力按生前情谊 ${f.bond} 档 +${f.karma}${f.shard ? "，另得记忆碎片" : ""}，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallegacy:funeralHold:${f.npcId}` ? "… " : ""}为{f.name}送葬</button>)}
            </div>
          </div>
          {/* 第 39 批：社交动态一簇——前世显形（U-253）/ 好感
              随势（U-257）/ 阵营结盟（U-258）/ 重逢评分
              （U-260）/ 跨世师父（U-263）/ 避世高人（U-265）
              现状与入口，全服务端同源整形。 */}
          <div className="mt-2 rounded-lg bg-[var(--surface2)] px-3 py-2">
            <p className="text-[11px] leading-relaxed text-[var(--dim)]">
              <span className="font-bold text-[var(--text)]">世局与故人</span>：
              势力 <span className="font-bold text-[var(--text)]">{state.socialDynamics.standing.power}</span>（当前档：故人情谊 {state.socialDynamics.standing.friendDelta >= 0 ? "+" : ""}{state.socialDynamics.standing.friendDelta} · 仇怨 {state.socialDynamics.standing.enemyDelta >= 0 ? "+" : ""}{state.socialDynamics.standing.enemyDelta}{state.socialDynamics.standing.pending ? " · 有新变化待同步" : ""}）
              {state.socialDynamics.reunionScore !== 0 && <> · <span className="font-bold text-[var(--text)]">重逢评分</span> {state.socialDynamics.reunionScore > 0 ? "+" : ""}{state.socialDynamics.reunionScore}（结算时每 {state.socialDynamics.reunionPointsPerStep} 分折一步评级）</>}
              {state.socialDynamics.masterLegacy && <> · <span className="font-bold text-[var(--text)]">跨世师父</span>：{state.socialDynamics.masterLegacy.name}（已相伴 {state.socialDynamics.masterLegacy.lives} 世{state.socialDynamics.masterLegacy.metThisLife ? " · 本世已重逢" : " · 本世未重拜"}）</>}
              {state.socialDynamics.appearances.length > 0 && <> · <span className="font-bold text-[var(--text)]">前世显形</span>：{state.socialDynamics.appearances.map((a) => a.kind === "cache" ? `「${a.name}」遗藏（第 ${a.lifeNo} 世）` : `${a.name}（第 ${a.lifeNo} 世故人${a.metThisLife ? " · 已重逢" : " · 待重逢"}）`).join("、")}</>}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {state.socialDynamics.standing.pending && <button type="button" disabled={busy} onClick={() => onSocialDynamics({ kind: "standingSync" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label="同步好感动态：按当前势力与境界档位，把故人情谊与仇敌仇怨的档位增减补记入账（只补差值、不重复叠加）">{pendingKey === "socialdynamics:standingSync:" ? "… " : ""}同步声势人心</button>}
              {state.socialDynamics.appearances.filter((a) => a.kind === "npc" && a.metThisLife).map((a) => <button key={a.npcId} type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "legacyReunion", npcId: a.npcId })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`与前世故人${a.name}叙旧：他（她）以 NPC 之身在这一世再现，叙旧后情谊与牵绊入账、显形勾销，耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:legacyReunion:${a.npcId}` ? "… " : ""}与{a.name}叙前世旧</button>)}
              {state.socialDynamics.appearances.some((a) => a.kind === "cache") && <button type="button" disabled={busy || apShort("explore")} onClick={() => onSocialDynamics({ kind: "legacyClaimCache" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`掘出前世家族遗藏：上一世门人/门派留下的据点遗藏，灵石入账，耗行动点 ${apCost("explore")}`}>{pendingKey === "socialdynamics:legacyClaimCache:" ? "… " : ""}掘前世遗藏</button>}
              {state.socialDynamics.masterLegacy && !state.socialDynamics.masterLegacy.metThisLife && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "masterRebond" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`重拜师门：跨世师父${state.socialDynamics.masterLegacy.name}（已相伴 ${state.socialDynamics.masterLegacy.lives} 世）以本世新身份再现，重拜后初始情谊按相伴世数与上世情谊折算，本世身份当场掷定，耗行动点 ${apCost("social")}`}>{pendingKey === "socialdynamics:masterRebond:" ? "… " : ""}重拜师门 · {state.socialDynamics.masterLegacy.name}</button>}
              {state.socialDynamics.secluded.filter((s) => !s.met).map((s) => <button key={s.npcId} type="button" disabled={busy || apShort("social") || !s.unlocked} onClick={() => onSocialDynamics({ kind: "secludedVisit", npcId: s.npcId })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={s.unlocked ? `拜访避世高人${s.name}：机缘已到，叩关拜访、入故人名单，耗行动点 ${apCost("social")}` : `拜访避世高人${s.name}不可用：他（她）避世不出——需持有信物「${s.tokenName}」（现${s.hasToken ? "已持有" : "未持有"}）或前世之谜碎片集到 ${s.shardGate} 枚（现 ${s.shards} 枚）`}>{pendingKey === `socialdynamics:secludedVisit:${s.npcId}` ? "… " : ""}叩关 · {s.name}{s.unlocked ? "" : "（未解锁）"}</button>)}
              {state.socialDynamics.factions.map((f) => f.allied
                ? <button key={f.id} type="button" disabled={busy || apShort("social") || f.aidCooldownLeft > 0} onClick={() => onSocialDynamics({ kind: "factionAid", factionId: f.id })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={f.aidCooldownLeft > 0 ? `向${f.name}求援手不可用：刚援过不久，还差 ${f.aidCooldownLeft} 个月` : `向盟友${f.name}求援手：灵石 +${f.aidStones}、修为 +${f.aidCult}，耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:factionAid:${f.id}` ? "… " : ""}求援 · {f.name}</button>
                : <button key={f.id} type="button" disabled={busy || f.opposedAllied || f.avgBond < f.gateAvgBond} onClick={() => onSocialDynamics({ kind: "factionAlly", factionId: f.id })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={f.opposedAllied ? `与${f.name}结盟不可用：你已与其对头阵营结盟` : f.avgBond < f.gateAvgBond ? `与${f.name}结盟不可用：这一脉已结识成员（${f.memberNames.join("、")}，已识 ${f.metCount} 人）平均情谊 ${f.avgBond}/${f.gateAvgBond} 未达门槛` : `与${f.name}结盟：成员情谊小涨，对头阵营情谊下降；结盟后可向其求援手`}>{pendingKey === `socialdynamics:factionAlly:${f.id}` ? "… " : ""}结盟 · {f.name}（{f.avgBond}/{f.gateAvgBond}）</button>)}
            </div>
          </div>
          {/* 第 40 批：道友群（U-261）与灵修递进链（U-266）
              ——群消息/群委托/群声望与三位灵修对象的三段任务
              进度，全服务端同源整形。 */}
          <div className="mt-2 rounded-lg bg-[var(--surface2)] px-3 py-2">
            <p className="text-[11px] leading-relaxed text-[var(--dim)]">
              <span className="font-bold text-[var(--text)]">道友群</span>：群声望 <span className="font-bold text-[var(--text)]">{state.socialCircle.fame}</span>（接群委托完成 +3、逾期 −2、弃单 −1；声望够高才有重金委托）
              {state.socialCircle.task && <> · <span className="font-bold text-[var(--text)]">在办委托</span>：「{state.socialCircle.task.name}」需 {state.socialCircle.task.needText}（现有 {state.socialCircle.task.owned}），余 {state.socialCircle.task.monthsLeft} 个月，报酬 {state.socialCircle.task.rewardText}</>}
              {state.socialCircle.sacrificedForName && <> · <span className="font-bold text-[var(--red)]">本世燃命</span>：曾为{state.socialCircle.sacrificedForName}燃命（见轮回结算注记）</>}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <button type="button" disabled={busy || state.socialCircle.feedCurrent} onClick={() => onSocialCircle({ kind: "circleRefresh" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={state.socialCircle.feedCurrent ? "刷新道友群不可用：本期群消息已是最新（群消息按月分期刷新）" : "刷新道友群消息：看看群里这一期的闲聊、群委托与晒宝物"}>{pendingKey === "socialcircle:circleRefresh:" ? "… " : ""}{state.socialCircle.feedCurrent ? "群里暂无新消息" : "看看道友群"}</button>
              {state.socialCircle.feed.map((p) => p.kind === "chat"
                ? <button key={p.id} type="button" disabled={busy || apShort("social") || p.acted} onClick={() => onSocialCircle({ kind: "circleChat", postId: p.id })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`在道友群里搭话${p.posterName}：${p.text}${p.acted ? "（已搭过话）" : `，耗行动点 ${apCost("social")}`}`}>{pendingKey === `socialcircle:circleChat:${p.id}` ? "… " : ""}搭话 · {p.posterName}{p.acted ? "（已聊）" : ""}</button>
                : p.kind === "treasure"
                  ? <button key={p.id} type="button" disabled={busy || apShort("social") || p.acted} onClick={() => onSocialCircle({ kind: "circleTreasure", postId: p.id })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`围观${p.posterName}在道友群晒的宝物「${p.itemName}」：${p.text}${p.acted ? "（已围观）" : `，宝物来历记入因果清单，耗行动点 ${apCost("social")}`}`}>{pendingKey === `socialcircle:circleTreasure:${p.id}` ? "… " : ""}晒宝 · {p.itemName}{p.acted ? "（已看）" : ""}</button>
                  : <button key={p.id} type="button" disabled={busy || p.acted || !!state.socialCircle.task || state.socialCircle.fame < p.taskMinFame} onClick={() => onSocialCircle({ kind: "circleAccept", postId: p.id })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={p.acted ? `群委托「${p.taskName}」已接下` : state.socialCircle.task ? `接群委托「${p.taskName}」不可用：手上已有一单在办` : state.socialCircle.fame < p.taskMinFame ? `接群委托「${p.taskName}」不可用：要群声望 ${p.taskMinFame}（现 ${state.socialCircle.fame}）` : `接下群委托「${p.taskName}」：备齐 ${p.taskNeedText} 在限期内交付，报酬 ${p.taskRewardText}，完成涨群声望`}>{pendingKey === `socialcircle:circleAccept:${p.id}` ? "… " : ""}接委托 · {p.taskName}</button>)}
              {state.socialCircle.task && <button type="button" disabled={busy || apShort("social") || !state.socialCircle.task.canDeliver} onClick={() => onSocialCircle({ kind: "circleDeliver" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={state.socialCircle.task.canDeliver ? `交付群委托「${state.socialCircle.task.name}」：交出 ${state.socialCircle.task.needText}，得报酬 ${state.socialCircle.task.rewardText}、群声望 +3，耗行动点 ${apCost("social")}` : `交付群委托「${state.socialCircle.task.name}」不可用：需 ${state.socialCircle.task.needText}，现有 ${state.socialCircle.task.owned}`}>{pendingKey === "socialcircle:circleDeliver:" ? "… " : ""}交付群委托</button>}
              {state.socialCircle.task && <button type="button" disabled={busy} onClick={() => onSocialCircle({ kind: "circleAbandon" })} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`放弃群委托「${state.socialCircle.task.name}」：群声望 −1（逾期作废是 −2，如实放弃轻些）`}>{pendingKey === "socialcircle:circleAbandon:" ? "… " : ""}放弃委托</button>}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">
              <span className="font-bold text-[var(--text)]">灵修</span>：与开了灵智的灵兽/妖修走一条三段路——投喂结为<span className="font-bold text-[var(--text)]">道友</span>（愿一）、历练认主为<span className="font-bold text-[var(--text)]">灵宠</span>（愿二）、赠礼化形结为<span className="font-bold text-[var(--text)]">道侣</span>（愿三）；灵宠起可同修。
            </p>
            <div className="mt-1.5 space-y-1.5">
              {state.socialCircle.tames.map((t) => (
                <div key={t.beastId} className="rounded-lg bg-[var(--surface)] px-2.5 py-2">
                  <p className="text-[11px] leading-relaxed text-[var(--dim)]">
                    <span className="font-bold text-[var(--text)]">{t.name}</span> · <span className="font-bold text-[var(--gold)]">{t.stageName}</span> · 情谊 {t.bond}
                    {t.stage === 0 && <> · 投喂 {t.feeds}/{t.feedNeed}（情谊达 {t.stage1BondGate} 结道友，愿一「{t.wish1}」）</>}
                    {t.stage === 1 && <> · 历练 {t.journeys}/{t.journeyNeed}（情谊达 {t.stage2BondGate} 认灵宠，愿二「{t.wish2}」）</>}
                    {t.stage === 2 && <> · 赠礼 {t.gifts}/{t.giftNeed}（情谊达 {t.stage3BondGate} 化形结侣，愿三「{t.wish3}」）</>}
                    {t.stage === 3 && <> · 三愿已圆（愿三「{t.wish3}」）</>}
                    <span className="block">{t.form}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <button type="button" disabled={busy || apShort("social") || t.feedHerbOwned < 1} onClick={() => onSocialCircle({ kind: "tameFeed", beastId: t.beastId })} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={t.feedHerbOwned < 1 ? `投喂${t.name}不可用：需要一株${t.feedHerbName}（现有 0，去灵田种或探索采）` : `投喂${t.name}一株${t.feedHerbName}（现有 ${t.feedHerbOwned}）：情谊上升，第一阶段计投喂数，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:tameFeed:${t.beastId}` ? "… " : ""}投喂{t.feedHerbName}</button>
                    {t.stage >= 1 && <button type="button" disabled={busy || apShort("explore")} onClick={() => onSocialCircle({ kind: "tameJourney", beastId: t.beastId })} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={`带${t.name}历练：并肩走一趟险地，修为与情谊入账，第二阶段计历练数，耗行动点 ${apCost("explore")}`}>{pendingKey === `socialcircle:tameJourney:${t.beastId}` ? "… " : ""}带它历练</button>}
                    {t.stage >= 2 && <button type="button" disabled={busy || apShort("social") || c.stones < t.giftCostStones} onClick={() => onSocialCircle({ kind: "tameGift", beastId: t.beastId })} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={c.stones < t.giftCostStones ? `赠礼${t.name}不可用：需 ${t.giftCostStones} 灵石（现有 ${c.stones}）` : `赠${t.name}一份厚礼（${t.giftCostStones} 灵石）：情谊上升，第三阶段计赠礼数，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:tameGift:${t.beastId}` ? "… " : ""}赠礼（{t.giftCostStones} 灵石）</button>}
                    {t.stage >= 2 && <button type="button" disabled={busy || apShort("social") || t.togetherCooldownLeft > 0} onClick={() => onSocialCircle({ kind: "tameTogether", beastId: t.beastId })} className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40" aria-label={t.togetherCooldownLeft > 0 ? `与${t.name}同修不可用：刚同修过，还差 ${t.togetherCooldownLeft} 个月` : `与${t.name}同修：相对吐纳得修为${t.stage === 3 ? "（道侣同修，加成更高）" : ""}，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:tameTogether:${t.beastId}` ? "… " : ""}同修</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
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
              // U-271：高阶互动累积门槛（服务端同口径）——双修须
              // 情谊与赠礼双达标、和解须先切磋过；未达标置灰并在
              // 按钮与无障碍标签里写明还差什么。
              const dualGateOk = r.bond >= state.affection.dualGateBond && r.gifts >= state.affection.dualGateGifts;
              const reconcileGateOk = r.duels >= state.affection.reconcileGateDuels;
              return (
                <div key={r.npcId} className={`rounded-xl border p-3 ${isEnemy ? "border-[var(--red)] bg-[var(--bg)]" : "border-[var(--border)] bg-[var(--bg)]"}`}>
                  <button type="button" aria-expanded={open} onClick={() => setOpenNpc(open ? null : r.npcId)}
                    aria-label={`${open ? "收起" : "展开"}${r.name}的互动（${meta.label}，${isEnemy ? "仇怨" : "情谊"} ${r.bond}，${r.tierName}；好感轴 ${r.axis >= 0 ? "+" : ""}${r.axis}，${r.axisTierName}）`}
                    className="flex w-full flex-wrap items-center gap-2 text-left">
                    <span className="font-song text-sm font-bold"><Seal ch={meta.icon} /> {r.name}</span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)] ${isEnemy ? "bg-[var(--red)]" : "bg-[var(--accent)]"}`}>{meta.label}</span>
                    <span className="text-xs text-[var(--dim)]">{isEnemy ? "仇怨" : "情谊"} {r.bond} · {r.tierName}</span>
                    {r.personalityName && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">性情 · {r.personalityName}</span>}
                    {r.successor && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">故人之后</span>}
                    {r.cohabiting && <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">同住中</span>}
                    {r.bondTitle && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">{r.bondTitle}</span>}
                    {r.line && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">{r.line === "bond" ? "深交线" : "反目线"}{r.lineEnding ? ` · ${r.lineEnding}` : ""}</span>}
                    {r.partnerPath === "ally" && <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">同心道侣</span>}
                    {r.partnerKind === "mortal" && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">红尘道侣</span>}
                    {r.gearTier > 0 && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">配装 · {r.gearName}（斗法 +{r.gearBonus}）</span>}
                    {r.fate > 0 && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">牵绊 {r.fate}</span>}
                    {r.pastFate > 0 && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">跨世牵绊 {r.pastFate}</span>}
                    {r.asymMode === "npcRemembers" && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">他（她）记得你</span>}
                    {r.asymMode === "playerRemembers" && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">只有你记得</span>}
                    {r.asymMode === "forgotten" && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">两两相忘</span>}
                    {state.socialLegacy.coparam.npcId === r.npcId && <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">同参 · 修炼 +{state.socialLegacy.coparam.cultPct}%</span>}
                    {r.groupName && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">{r.groupName}组</span>}
                    {r.masterIdentityName && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">本世身份 · {r.masterIdentityName}</span>}
                    {r.reunionActed && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">重逢抉择已定</span>}
                    {r.bondLevel > 0 && <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]">羁绊 · {r.bondLevelName}</span>}
                    {r.giftTier > 0 && <span className="rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--dim)]">赠礼解锁 {r.giftTier} 档</span>}
                    {r.isCompanion && <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">同行中</span>}
                    {r.figureFaction && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">{r.figureFaction}{r.figureKnown ? " · 谋算已明" : " · 关键人物"}</span>}
                    {r.storyDone && <span className="rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">支线已完结</span>}
                    {isEnemy && r.bond >= 30 && <span className="text-xs font-bold text-[var(--red)]">仇怨已深，探索时可能被寻仇</span>}
                    <span className="ml-auto text-[var(--accent)]" aria-hidden>{open ? "▾" : "▸"}</span>
                  </button>
                  {open && (<>
                  {NPC_PORTRAITS[r.npcId] && <img src={NPC_PORTRAITS[r.npcId]} alt={`${r.name}的立绘`} className="mt-2 h-44 w-32 rounded-xl object-cover" />}
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`${isEnemy ? "仇怨" : "情谊"} ${r.bond}/100`}>
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${r.bond}%`, background: isEnemy ? "var(--red)" : "var(--accent)" }} />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">好感轴 <span className="font-bold text-[var(--text)]">{r.axis >= 0 ? "+" : ""}{r.axis}</span>（正为好感、负为仇恨 · {r.axisTierName}）· 累计赠礼 {r.gifts} 次 · 累计决斗 {r.duels} 次{!isEnemy && <> · 与此人同行经历的际遇也会涨落情谊</>}{r.kind === "friend" && r.specialtyName && <> · 所长：{r.specialtyName}（可请教涨熟练度）</>}{r.kind === "disciple" && r.cult > 0 && <> · 徒弟修为 {r.cult}（传功所攒，撑指点进项）</>}</p>
                  {r.commission && <p className="mt-1.5 rounded-lg bg-[var(--gold-soft)] px-2.5 py-1.5 text-[11px] leading-relaxed"><span className="font-bold">熟人委托 · {r.commission.name}</span>：{r.commission.needText} · 还剩 {r.commission.monthsLeft} 个月 · 报酬灵石 {r.commission.rewardStones}（逾期作罢、情谊要落）</p>}
                  {/* 第 37 批：牵绊账（U-230）/ 羁绊成长线下一档
                      （U-238）/ 感情支线下一幕（U-234）/ 势力谋
                      算（U-236）——全服务端同源整形。 */}
                  {(r.fate > 0 || r.pastFate > 0 || r.bondNext || r.storyNext || r.figureScheme) && <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">
                    {r.fate > 0 && <>牵绊值 <span className="font-bold text-[var(--text)]">{r.fate}</span>（互动积累，轮回后并入跨世牵绊账）</>}
                    {r.pastFate > 0 && <> · 跨世牵绊 <span className="font-bold text-[var(--gold)]">{r.pastFate}</span>（重逢按档保留情谊）</>}
                    {r.bondNext && <> · 羁绊经验 {r.bondXp} · {r.bondNext}</>}
                    {r.storyNext && <><br />感情支线：{r.storyNext}（亲赴其地、情谊达标后点「推进支线」）</>}
                    {r.lightNext && <><br />轻松闲谈：{r.lightNext}（牵绊达标后点「闲谈」；已聊 {r.lightStage}/{r.lightTotal} 幕）</>}
                    {r.figureScheme && <><br /><span className="font-bold text-[var(--gold)]">谋算 · </span>{r.figureScheme}</>}
                  </p>}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {!isEnemy && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("visit", r.npcId)} className={btn} aria-label={`拜访${r.name}，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:visit:${r.npcId}` ? "… " : ""}拜访</button>}
                    {r.kind === "partner" && <button type="button" disabled={busy || apShort("social") || !dualGateOk} onClick={() => onSocial("dual", r.npcId)} className={btn} aria-label={dualGateOk ? `与道侣${r.name}双修（有成败判定），耗 3 月、行动点 ${apCost("social")}` : `与道侣${r.name}双修不可用：高阶互动须情谊 ≥ ${state.affection.dualGateBond}（当前 ${r.bond}）且累计赠礼 ≥ ${state.affection.dualGateGifts} 次（已赠 ${r.gifts} 次）`}>{pendingKey === `social:dual:${r.npcId}` ? "… " : ""}{dualGateOk ? "双修" : `双修（需情谊 ${state.affection.dualGateBond} · 赠礼 ${r.gifts}/${state.affection.dualGateGifts}）`}</button>}
                    {r.kind === "master" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("guidance", r.npcId)} className={btn} aria-label={`向师父${r.name}请教，得破境助力，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:guidance:${r.npcId}` ? "… " : ""}请教（破境 +12）</button>}
                    {r.kind === "disciple" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("teach", r.npcId)} className={btn} aria-label={`指点徒弟${r.name}，得进项，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:teach:${r.npcId}` ? "… " : ""}指点（得进项）</button>}
                    {/* 第 35 批 U-227 师徒传功：U-226 好感门槛——情谊
                        未达门槛时按钮根本不渲染（不可见即不可传，
                        与服务端硬门槛同口径）。 */}
                    {r.kind === "disciple" && r.bond >= state.socialLife.empowerGateBond && <button type="button" disabled={busy || apShort("social") || c.cultivation < state.socialLife.empowerCostCult} onClick={() => onSocialLife({ kind: "empower", relationId: r.npcId })} className={btn} aria-label={c.cultivation >= state.socialLife.empowerCostCult ? `为徒弟${r.name}传功：耗自身修为 ${state.socialLife.empowerCostCult}，徒弟按境界差折算得修为，耗 3 月、行动点 ${apCost("social")}` : `为徒弟${r.name}传功不可用：需自身修为 ≥ ${state.socialLife.empowerCostCult}（当前 ${c.cultivation}）`}>{pendingKey === `sociallife:empower:${r.npcId}` ? "… " : ""}传功（耗修为 {state.socialLife.empowerCostCult}）</button>}
                    {/* 第 35 批：师兄弟一簇——请教技艺（U-214）/ 同住
                        与夜谈切磋（U-215）/ 熟人委托（U-216）。 */}
                    {r.kind === "friend" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLife({ kind: "consult", relationId: r.npcId })} className={btn} aria-label={`向师兄弟${r.name}请教其所长${r.specialtyName}：判定成功涨该副职熟练度，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallife:consult:${r.npcId}` ? "… " : ""}请教技艺（{r.specialtyName}）</button>}
                    {r.kind === "friend" && !r.cohabiting && <button type="button" disabled={busy || r.bond < state.socialLife.cohabitGateBond} onClick={() => onSocialLife({ kind: "cohabitStart", relationId: r.npcId })} className={btn} aria-label={r.bond >= state.socialLife.cohabitGateBond ? `邀师兄弟${r.name}同住：同住期间其情谊按月涨，解锁夜谈与切磋` : `邀${r.name}同住不可用：情谊需 ≥ ${state.socialLife.cohabitGateBond}（当前 ${r.bond}）`}>{r.bond >= state.socialLife.cohabitGateBond ? "邀同住" : `同住（需情谊 ${state.socialLife.cohabitGateBond}）`}</button>}
                    {r.cohabiting && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLife({ kind: "nightTalk", relationId: r.npcId })} className={btn} aria-label={`与同住的${r.name}秉烛夜谈：得修为与情谊，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallife:nightTalk:${r.npcId}` ? "… " : ""}夜谈</button>}
                    {r.cohabiting && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLife({ kind: "spar", relationId: r.npcId })} className={btn} aria-label={`与同住的${r.name}切磋：斗法判定，胜得修为、败损气血，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallife:spar:${r.npcId}` ? "… " : ""}切磋</button>}
                    {r.cohabiting && <button type="button" disabled={busy} onClick={() => onSocialLife({ kind: "cohabitEnd" })} className={btn} aria-label={`与${r.name}结束同住（搬离）`}>搬离</button>}
                    {r.kind === "friend" && !r.commission && <button type="button" disabled={busy} onClick={() => onSocialLife({ kind: "commissionAsk", relationId: r.npcId })} className={btn} aria-label={`接${r.name}的熟人委托：求丹、周转灵石或求切磋，限 ${state.socialLife.commissionMonths} 个月`}>{pendingKey === `sociallife:commissionAsk:${r.npcId}` ? "… " : ""}接委托</button>}
                    {r.kind === "friend" && r.commission && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLife({ kind: "commissionDone", relationId: r.npcId })} className={btn} aria-label={`交付${r.name}的委托「${r.commission.name}」：${r.commission.needText}，得报酬灵石 ${r.commission.rewardStones}，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallife:commissionDone:${r.npcId}` ? "… " : ""}交付委托</button>}
                    {/* 第 36 批 U-212：多线结局试点——试点 NPC 情谊达
                        门槛且未择线时摆出三条线（择定不可逆、走一条
                        关其余）；U-213：道侣情谊达门槛且未分化时摆
                        同心/反目双抉择（反目不可逆、按钮明示）。 */}
                    {state.socialRoutes.pilotNpcIds.includes(r.npcId) && !r.line && r.bond >= state.socialRoutes.lineGateBond && <>
                      <button type="button" disabled={busy} onClick={() => onSocialRoutes({ kind: "lineChoose", relationId: r.npcId, line: "bond" })} className={btn} aria-label={`与${r.name}择深交线：走向结局生死之交（情谊攒到 ${state.socialRoutes.lineEndingBond} 落定），择定不可逆、反目与相忘两线就此关闭`}>择线 · 深交</button>
                      <button type="button" disabled={busy} onClick={() => onSocialRoutes({ kind: "lineChoose", relationId: r.npcId, line: "rival" })} className={btn} aria-label={`与${r.name}择反目线：当场反目成仇、转为仇敌，择定不可逆、深交与相忘两线就此关闭`}>择线 · 反目成仇</button>
                      <button type="button" disabled={busy} onClick={() => onSocialRoutes({ kind: "lineChoose", relationId: r.npcId, line: "fade" })} className={btn} aria-label={`与${r.name}择相忘线：关系就此了结、写入编年史，择定不可逆`}>择线 · 相忘于江湖</button>
                    </>}
                    {r.kind === "partner" && !r.partnerPath && r.bond >= state.socialRoutes.partnerPathGateBond && <>
                      <button type="button" disabled={busy} onClick={() => onSocialRoutes({ kind: "partnerDecide", relationId: r.npcId, path: "ally" })} className={btn} aria-label={`与道侣${r.name}同心：路线落定为助力——修炼与突破额外加成、斗法助战，抉择不可逆`}>道侣抉择 · 同心助力</button>
                      <button type="button" disabled={busy} onClick={() => onSocialRoutes({ kind: "partnerDecide", relationId: r.npcId, path: "rival" })} className={btn} aria-label={`与道侣${r.name}反目：道侣转为宿敌仇敌、会来寻仇决斗，抉择不可逆，选错即成宿敌`}>道侣抉择 · 反目成仇（不可逆）</button>
                    </>}
                    {/* 第 36 批 U-219/U-222：红尘立约与同游（红尘道侣
                        不给修炼加成）、道侣配装升档。 */}
                    {r.kind === "partner" && r.npcId === state.socialRoutes.mortalNpcId && r.partnerKind !== "mortal" && <button type="button" disabled={busy} onClick={() => onSocialRoutes({ kind: "mortalVow", relationId: r.npcId })} className={btn} aria-label={`与${r.name}立红尘之约：转为红尘道侣——不再给修炼与渡劫加成，只开红尘同游与凡尘结局`}>立红尘之约</button>}
                    {r.kind === "partner" && r.partnerKind === "mortal" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialRoutes({ kind: "mortalOuting", relationId: r.npcId })} className={btn} aria-label={`与红尘道侣${r.name}同游：得业力与气血、情谊小涨，冷却 ${state.socialRoutes.mortalCooldownMonths} 个月，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `socialroutes:mortalOuting:${r.npcId}` ? "… " : ""}红尘同游</button>}
                    {r.kind === "partner" && r.partnerKind !== "mortal" && (() => { const nt = state.socialRoutes.gearTiers[r.gearTier]; return nt ? <button type="button" disabled={busy || c.stones < nt.cost} onClick={() => onSocialRoutes({ kind: "partnerEquip", relationId: r.npcId })} className={btn} aria-label={c.stones >= nt.cost ? `为道侣${r.name}配装升档至${nt.name}：花费 ${nt.cost} 灵石，斗法时她佩剑助战、判定 +${nt.bonus}` : `为道侣${r.name}配装${nt.name}不可用：需 ${nt.cost} 灵石（现有 ${c.stones}）`}>{pendingKey === `socialroutes:partnerEquip:${r.npcId}` ? "… " : ""}配装 · {nt.name}（{nt.cost} 灵石 · 斗法 +{nt.bonus}）</button> : <span className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold text-[var(--dim)]">配装已满档 · {r.gearName}</span>; })()}
                    {/* 第 36 批 U-229：仇敌转道友两步——先联手御敌
                        （前置），再摆和头酒转道友。 */}
                    {isEnemy && !r.jointDone && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialRoutes({ kind: "jointFight", relationId: r.npcId })} className={btn} aria-label={`与仇敌${r.name}联手御敌：斗法判定，胜则仇怨消减并完成和解前置，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `socialroutes:jointFight:${r.npcId}` ? "… " : ""}联手御敌（转道友前置）</button>}
                    {isEnemy && r.jointDone && <button type="button" disabled={busy || c.stones < state.socialRoutes.enemyTurnCostStones || apShort("social")} onClick={() => onSocialRoutes({ kind: "turnFriend", relationId: r.npcId })} className={btn} aria-label={c.stones >= state.socialRoutes.enemyTurnCostStones ? `与${r.name}摆和头酒转道友：花费 ${state.socialRoutes.enemyTurnCostStones} 灵石，关系转为道友、情谊重置为中立档 ${state.socialRoutes.enemyTurnNeutralBond}，耗 3 月、行动点 ${apCost("social")}` : `与${r.name}转道友不可用：和头酒需 ${state.socialRoutes.enemyTurnCostStones} 灵石（现有 ${c.stones}）`}>{pendingKey === `socialroutes:turnFriend:${r.npcId}` ? "… " : ""}转道友（和头酒 {state.socialRoutes.enemyTurnCostStones} 灵石）</button>}
                    {isEnemy && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocial("duel", r.npcId)} className={btn} aria-label={`与仇敌${r.name}决斗，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `social:duel:${r.npcId}` ? "… " : ""}决斗</button>}
                    {isEnemy && <button type="button" disabled={busy || c.stones < 50 || apShort("social") || !reconcileGateOk} onClick={() => onSocial("reconcile", r.npcId)} className={btn} aria-label={reconcileGateOk ? `与仇敌${r.name}和解，花费五十灵石，耗 3 月、行动点 ${apCost("social")}` : `与仇敌${r.name}和解不可用：先与他决斗切磋 ≥ ${state.affection.reconcileGateDuels} 次（已决斗 ${r.duels} 次），摸清斤两再讲和`}>{pendingKey === `social:reconcile:${r.npcId}` ? "… " : ""}{reconcileGateOk ? "和解（50 灵石）" : `和解（先切磋 ${r.duels}/${state.affection.reconcileGateDuels}）`}</button>}
                    <button type="button" disabled={busy || c.stones < 30 || apShort("social")} onClick={() => onSocial("gift", r.npcId)} className={btn} aria-label={`赠礼${r.name}，花费三十灵石、行动点 ${apCost("social")}，累计赠礼 ${r.gifts} 次`}>{pendingKey === `social:gift:${r.npcId}` ? "… " : ""}赠礼（30 灵石{isEnemy ? ` · 仇怨 −${state.affection.giftBond}` : ` · 情谊 +${state.affection.giftBond}`}）</button>
                    {/* 第 37 批：日常往来（U-233）/ 支线推进
                        （U-234）/ 引荐（U-236）/ 同行（U-237）/
                        羁绊晋升（U-238）——门槛与服务端守卫同
                        口径：地点不对置灰明示、服务端再兜底。 */}
                    {!isEnemy && <button type="button" disabled={busy || apShort("social") || !["village", "fields", "market"].includes(c.locationId)} onClick={() => onSocialBonds({ kind: "dailyVisit", relationId: r.npcId, mode: "town" })} className={btn} aria-label={["village", "fields", "market"].includes(c.locationId) ? `与${r.name}镇民往来：情谊小涨、偶遇镇民委托，耗 3 月、行动点 ${apCost("social")}` : `与${r.name}镇民往来不可用：须身在凡间村落、灵田或临渊坊市`}>{pendingKey === `socialbonds:dailyVisit:${r.npcId}` ? "… " : ""}日常往来 · 镇民</button>}
                    {!isEnemy && <button type="button" disabled={busy || apShort("social") || c.locationId !== "sect"} onClick={() => onSocialBonds({ kind: "dailyVisit", relationId: r.npcId, mode: "fellow" })} className={btn} aria-label={c.locationId === "sect" ? `与同门${r.name}切磋：斗法判定，胜负都涨情谊，耗 3 月、行动点 ${apCost("social")}` : `与${r.name}同门切磋不可用：须身在青云山门`}>{pendingKey === `socialbonds:dailyVisit:${r.npcId}` ? "… " : ""}日常往来 · 同门切磋</button>}
                    {r.storyNext && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialBonds({ kind: "storyAdvance", relationId: r.npcId })} className={btn} aria-label={`推进与${r.name}的感情支线：${r.storyNext}，须亲赴其地且情谊达标，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `socialbonds:storyAdvance:${r.npcId}` ? "… " : ""}推进支线</button>}
                    {r.figureFaction && !r.figureKnown && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialBonds({ kind: "figureIntro", relationId: r.npcId })} className={btn} aria-label={`完成对${r.name}（${r.figureFaction}）的引荐：有故人作保或付灵石投帖后，得知其谋算（入因果清单），耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `socialbonds:figureIntro:${r.npcId}` ? "… " : ""}完成引荐 · 探谋算</button>}
                    {!isEnemy && state.socialBonds.companionCandidates.some((x) => x.npcId === r.npcId) && !r.isCompanion && <button type="button" disabled={busy} onClick={() => onSocialBonds({ kind: "companionChoose", npcId: r.npcId })} className={btn} aria-label={`邀${r.name}结为同行者：斗法时并肩助战（按其境界折算），境界拉开过大自动离队`}>{pendingKey === `socialbonds:companionChoose:${r.npcId}` ? "… " : ""}结为同行者</button>}
                    {r.isCompanion && <button type="button" disabled={busy} onClick={() => onSocialBonds({ kind: "companionChoose", npcId: "" })} className={btn} aria-label={`与同行者${r.name}散伴：就此别过，往后可再结新的同行者`}>散伴</button>}
                    {r.bondNext && <button type="button" disabled={busy} onClick={() => onSocialBonds({ kind: "bondAdvance", relationId: r.npcId })} className={btn} aria-label={`与${r.name}羁绊晋升：${r.bondNext}，全达标才可晋升，解锁专属增益`}>{pendingKey === `socialbonds:bondAdvance:${r.npcId}` ? "… " : ""}羁绊晋升</button>}
                    {/* 第 38 批：轻松闲谈（U-249）/ 同参缔契与解绑（U-256）。 */}
                    {r.lightNext && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialLegacy({ kind: "lightChat", relationId: r.npcId })} className={btn} aria-label={`与${r.name}闲谈（轻松社交线）：${r.lightNext}，耗 3 月、行动点 ${apCost("social")}`}>{pendingKey === `sociallegacy:lightChat:${r.npcId}` ? "… " : ""}闲谈</button>}
                    {!isEnemy && r.groupId === "medic" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "groupHeal", relationId: r.npcId })} className={btn} aria-label={`请医缘组的${r.name}疗伤：付诊金回气血，耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:groupHeal:${r.npcId}` ? "… " : ""}疗伤</button>}
                    {!isEnemy && r.groupId === "school" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "groupSpar", relationId: r.npcId })} className={btn} aria-label={`与同窗组的${r.name}切磋：修为与情谊入账，带冷却，耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:groupSpar:${r.npcId}` ? "… " : ""}切磋</button>}
                    {!isEnemy && r.groupId === "old" && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "groupReminisce", relationId: r.npcId })} className={btn} aria-label={`与旧识组的${r.name}叙旧：情谊与牵绊入账、旧闻入因果清单，耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:groupReminisce:${r.npcId}` ? "… " : ""}叙旧</button>}
                    {r.reunionEligible && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "reunionRepair", relationId: r.npcId })} className={btn} aria-label={`修复与${r.name}的前世关系：备礼帮忙，情谊上涨、本世重逢评分加分（每段关系每世至多一次），耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:reunionRepair:${r.npcId}` ? "… " : ""}修复前缘</button>}
                    {r.reunionEligible && <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialDynamics({ kind: "reunionWorsen", relationId: r.npcId })} className={btn} aria-label={`与${r.name}翻前世旧账交恶：情谊下跌、本世重逢评分减分（每段关系每世至多一次），耗行动点 ${apCost("social")}`}>{pendingKey === `socialdynamics:reunionWorsen:${r.npcId}` ? "… " : ""}翻旧账</button>}
                    {r.kind === "master" && r.masterIdentity && <button type="button" disabled={busy || r.bond < state.socialDynamics.masterSlideGateBond} onClick={() => onSocialDynamics({ kind: "masterSlide", relationId: r.npcId, slideTo: "partner" })} className={btn} aria-label={r.bond < state.socialDynamics.masterSlideGateBond ? `师徒滑向道侣不可用：与${r.name}的情谊 ${r.bond}/${state.socialDynamics.masterSlideGateBond} 未达门槛` : `与师父${r.name}的关系滑动：师徒 → 道侣（情谊已达门槛，滑动后关系类型变更、不可逆）`}>{pendingKey === `socialdynamics:masterSlide:${r.npcId}` ? "… " : ""}滑向道侣</button>}
                    {r.kind === "master" && r.masterIdentity && (r.masterIdentity === "rival" || r.bond <= 20) && <button type="button" disabled={busy} onClick={() => onSocialDynamics({ kind: "masterSlide", relationId: r.npcId, slideTo: "enemy" })} className={btn} aria-label={`与师父${r.name}反目：师徒 → 仇敌（本世身份为命途仇敌或情谊已尽，滑动后关系类型变更、不可逆）`}>{pendingKey === `socialdynamics:masterSlide:${r.npcId}` ? "… " : ""}反目为仇</button>}
                    {/* 第 40 批 U-272 话题库：四类话题按情谊解锁、
                        身世/前世话题聊过后可追问（嵌套回应）。 */}
                    {r.topics.map((t) => <button key={t.id} type="button" disabled={busy || apShort("social") || t.locked} onClick={() => onSocialCircle({ kind: "topicAsk", relationId: r.npcId, topicId: t.id })} className={btn} aria-label={t.locked ? `与${r.name}深谈「${t.name}」（${t.category}）不可用：${isEnemy ? "仇怨" : "情谊"} ${r.bond}/${t.minBond} 未到能聊这个的份上` : `与${r.name}深谈话题「${t.name}」（${t.category}类${t.asked ? "，已聊过、可重温" : ""}）：话题回应见日志${t.category === "前世" ? "，首次聊此话题另投放因果线索" : ""}，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:topicAsk:${r.npcId}` ? "… " : ""}聊 · {t.name}{t.asked ? "（已聊）" : ""}</button>)}
                    {r.topics.filter((t) => t.asked && t.followup).map((t) => <button key={`${t.id}:f`} type="button" disabled={busy || apShort("social") || t.followup!.locked} onClick={() => onSocialCircle({ kind: "topicAsk", relationId: r.npcId, topicId: `${t.id}:f` })} className={btn} aria-label={t.followup!.locked ? `追问${r.name}「${t.followup!.name}」不可用：${isEnemy ? "仇怨" : "情谊"} ${r.bond}/${t.followup!.minBond} 未到份上` : `向${r.name}追问「${t.followup!.name}」：话题的嵌套回应，见日志，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:topicAsk:${r.npcId}` ? "… " : ""}追问 · {t.followup!.name}</button>)}
                    {/* 第 40 批 U-267 燃命抉择：道侣护命/仇敌换命，
                        每段关系每世一次，代价二选一。 */}
                    {(r.kind === "partner" || isEnemy) && !r.sacrificeActed && r.dualMaster < 0 && <>
                      <button type="button" disabled={busy || apShort("social") || (r.kind === "partner" && r.bond < state.socialCircle.sacrificePartnerMinBond)} onClick={() => onSocialCircle({ kind: "sacrifice", relationId: r.npcId, payWith: "lifespan" })} className={btn} aria-label={r.kind === "partner" && r.bond < state.socialCircle.sacrificePartnerMinBond ? `燃命护${r.name}不可用：情谊 ${r.bond}/${state.socialCircle.sacrificePartnerMinBond} 还不够深` : `燃命（寿元）：以 ${state.socialCircle.sacrificeLifespanYears} 年寿元为代价${r.kind === "partner" ? `护道侣${r.name}周全，情谊与牵绊大涨` : `换仇敌${r.name}存活、仇敌转为道友`}——每段关系每世至多一次，抉择记入轮回结算（不改保留率），耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:sacrifice:${r.npcId}` ? "… " : ""}{r.kind === "partner" ? "燃命护侣" : "燃命换仇"} · 寿元</button>
                      <button type="button" disabled={busy || apShort("social") || (r.kind === "partner" && r.bond < state.socialCircle.sacrificePartnerMinBond)} onClick={() => onSocialCircle({ kind: "sacrifice", relationId: r.npcId, payWith: "cultivation" })} className={btn} aria-label={r.kind === "partner" && r.bond < state.socialCircle.sacrificePartnerMinBond ? `燃命护${r.name}不可用：情谊 ${r.bond}/${state.socialCircle.sacrificePartnerMinBond} 还不够深` : `燃命（修为）：散去全身 ${state.socialCircle.sacrificeCultPct}% 修为为代价${r.kind === "partner" ? `护道侣${r.name}周全，情谊与牵绊大涨` : `换仇敌${r.name}存活、仇敌转为道友`}——每段关系每世至多一次，抉择记入轮回结算（不改保留率），耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:sacrifice:${r.npcId}` ? "… " : ""}{r.kind === "partner" ? "燃命护侣" : "燃命换仇"} · 修为</button>
                    </>}
                    {/* 第 40 批 U-268 亦师亦敌：双轨开启/养轨/了断。 */}
                    {r.kind === "master" && r.dualMaster < 0 && r.bond <= state.socialCircle.dualAwakenMaxBond && <button type="button" disabled={busy} onClick={() => onSocialCircle({ kind: "dualAwaken", relationId: r.npcId })} className={btn} aria-label={`揭破与师父${r.name}之间的双轨：师徒情谊已淡（${r.bond} ≤ ${state.socialCircle.dualAwakenMaxBond}），旧怨浮现——开启亦师亦敌双轨（师徒轨与敌对轨并存，按主导一轨结算）`}>{pendingKey === `socialcircle:dualAwaken:${r.npcId}` ? "… " : ""}揭破双轨 · 亦师亦敌</button>}
                    {r.dualMaster >= 0 && <>
                      <span className="inline-flex items-center rounded-full bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--dim)]">亦师亦敌：师 {r.dualMaster} / 敌 {r.dualEnemy}（现按{r.dominantKind === "enemy" ? "仇敌" : "师徒"}结算）</span>
                      <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialCircle({ kind: "dualTeach", relationId: r.npcId })} className={btn} aria-label={`向${r.name}执师礼请教：师徒轨上升，主导可能翻回师徒，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:dualTeach:${r.npcId}` ? "… " : ""}执师礼</button>
                      <button type="button" disabled={busy || apShort("social")} onClick={() => onSocialCircle({ kind: "dualProvoke", relationId: r.npcId })} className={btn} aria-label={`与${r.name}撄锋相逼：敌对轨上升，主导可能翻转为仇敌，耗行动点 ${apCost("social")}`}>{pendingKey === `socialcircle:dualProvoke:${r.npcId}` ? "… " : ""}撄其锋</button>
                      <button type="button" disabled={busy || r.dualMaster < state.socialCircle.dualResolveGate} onClick={() => onSocialCircle({ kind: "dualResolve", relationId: r.npcId, keep: "master" })} className={btn} aria-label={r.dualMaster < state.socialCircle.dualResolveGate ? `了断双轨只留师徒不可用：师徒轨 ${r.dualMaster}/${state.socialCircle.dualResolveGate} 分量不够` : `了断与${r.name}的双轨：说开旧怨、只留师徒一轨（不可逆）`}>{pendingKey === `socialcircle:dualResolve:${r.npcId}` ? "… " : ""}了断 · 只留师徒</button>
                      <button type="button" disabled={busy || r.dualEnemy < state.socialCircle.dualResolveGate} onClick={() => onSocialCircle({ kind: "dualResolve", relationId: r.npcId, keep: "enemy" })} className={btn} aria-label={r.dualEnemy < state.socialCircle.dualResolveGate ? `了断双轨只留敌对不可用：敌对轨 ${r.dualEnemy}/${state.socialCircle.dualResolveGate} 分量不够` : `了断与${r.name}的双轨：断绝师徒名分、只留敌对一轨（不可逆）`}>{pendingKey === `socialcircle:dualResolve:${r.npcId}` ? "… " : ""}了断 · 只留敌对</button>
                    </>}
                    {!isEnemy && ["partner", "master", "disciple"].includes(r.kind) && state.socialLegacy.coparam.npcId !== r.npcId && <button type="button" disabled={busy} onClick={() => onSocialLegacy({ kind: "coparamBind", npcId: r.npcId })} className={btn} aria-label={`与${r.name}缔结同参之契：本命法宝与同参绑定，修炼按同参情谊分档加成（封顶 +${state.socialLegacy.coparam.maxPct}%）；须本命法宝认主可用，同时只能缔一位`}>{pendingKey === `sociallegacy:coparamBind:${r.npcId}` ? "… " : ""}缔同参契</button>}
                    {state.socialLegacy.coparam.npcId === r.npcId && <button type="button" disabled={busy} onClick={() => onSocialLegacy({ kind: "coparamBind", npcId: "" })} className={btn} aria-label={`与同参${r.name}解绑：解开同参之契，解绑后一段时间内不可再缔新契`}>解同参契</button>}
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
                  {/* U-170 时效台词：随世道变的近闻，与此人互动后本世不再重复 */}
                  {state.npcGossip[r.npcId] && <p className="mt-2 rounded-lg bg-[var(--surface2)] px-2.5 py-1.5 text-[11px] leading-relaxed text-[var(--dim)]"><span className="font-bold text-[var(--text)]">近闻 · </span>{state.npcGossip[r.npcId]?.text}</p>}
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
        {/* 第 22 批 U-092：碎片真伪三态——新得的碎片先入未验
            匣（残缺待拼合/来路不明待验），验明前不计入上方枚
            数；验明时残缺片拼合计入、伪片揭穿丢弃（永不作
            数）。匣空时整段不显示。 */}
        {state.mainline.shardPending.total > 0 && (
          <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2">
            <p className="text-sm font-bold">🧩 未验匣 · 存疑碎片 {state.mainline.shardPending.total} 枚</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">
              其中残缺 {state.mainline.shardPending.broken} 枚（纹路断了，拼合后才作数）、来路不明 {state.mainline.shardPending.fake} 枚（真伪未明——若是赝片，验明即丢弃，永远凑不进那 {state.mainline.total} 枚里）。上面计的 {state.mainline.shards} 枚只数已验明的。
            </p>
            <button type="button" disabled={busy} onClick={onVerifyShards}
              aria-label={`验明碎片：静坐 ${state.mainline.shardPending.verifyMonths} 个月拼合验证未验匣里的 ${state.mainline.shardPending.total} 枚存疑碎片`}
              className="mt-2 rounded-full bg-[var(--ink)] px-4 py-2 text-sm font-bold text-[var(--on-ink)] disabled:opacity-40">
              {pendingKey === "verifyshards" ? "拼合中…" : `验明碎片（静坐 ${state.mainline.shardPending.verifyMonths} 个月）`}
            </button>
          </div>
        )}
        {/* U-512：九境突破里程碑回忆——每升入一个大境界当场给
            一段主线回忆并录入此册，未达的境界只留占位。 */}
        <div className="mt-3">
          <p className="text-xs font-bold text-[var(--dim)]">突破里程碑 · 九境回忆（已录 {state.mainline.breakthroughMemories.filter((m) => m.seen).length}/{state.mainline.breakthroughMemories.length}）</p>
          <div className="mt-1.5 space-y-1.5">
            {state.mainline.breakthroughMemories.map((m) => (
              m.seen ? (
                <details key={m.realmIdx} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <summary className="cursor-pointer text-sm font-bold">{m.title}</summary>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{m.text}</p>
                </details>
              ) : (
                <p key={m.realmIdx} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">？？？ · 突破至{m.realmName}境时，这一段回忆自会回来</p>
              )
            ))}
          </div>
        </div>
        {/* U-521：轮回谜面——世界观谜面随碎片揭示逐步点明，未
            揭开的只见档位、不见文字。 */}
        <div className="mt-3">
          <p className="text-xs font-bold text-[var(--dim)]">轮回谜面 · 众生无尽轮回却不自知</p>
          <div className="mt-1.5 space-y-1.5">
            {state.mainline.riddleReveals.map((r, i) => (
              r.unlocked ? (
                <p key={i} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm leading-relaxed">{r.text}</p>
              ) : (
                <p key={i} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">？？？ · 集齐 {r.need} 枚碎片后点明</p>
              )
            ))}
          </div>
        </div>
        {/* U-534：改写遗憾解锁章节——跨世累计改写（了结）的前世
            遗憾达档解锁，未解锁只见标题与门槛。 */}
        <div className="mt-3">
          <p className="text-xs font-bold text-[var(--dim)]">改写遗憾 · 跨世累计已改写 {state.mainline.regretsRewritten} 桩</p>
          <div className="mt-1.5 space-y-1.5">
            {state.mainline.rewriteChapters.map((ch) => (
              ch.unlocked ? (
                <details key={ch.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <summary className="cursor-pointer text-sm font-bold">{ch.title}</summary>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{ch.text}</p>
                </details>
              ) : (
                <p key={ch.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{ch.title} · 累计改写 {ch.need} 桩遗憾后解锁（现 {state.mainline.regretsRewritten} 桩）</p>
              )
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-[var(--dim)]">每世开局立下的前世遗憾清单（角色页「因果待办」），了结一桩即算改写一桩——轮回结算时计入累计，章节随累计数逐章解锁。</p>
        </div>
        {/* 第 54 批主线纵深：节奏锚点（U-501）/ 碎片逐枚叙事
            （U-502）/ 时间×地点拼图（U-503）/ 前世尸体凭吊
            （U-504）/ 寻山访水（U-506）/ 终局路线（U-508）/
            纠葛强敌（U-509）/ 三族立场（U-510）——数值与文案
            全在服务端 story-arc.json 下发，此处只展示与发动作。 */}
        {(() => {
          const sa = state.storyArc;
          const alive = !!state.character && !state.character.dead;
          const btn = "rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
          const btnMain = "rounded-full bg-[var(--ink)] px-3 py-1.5 text-xs font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40";
          return (
            <div className="mt-3">
              <p className="text-xs font-bold text-[var(--dim)]">主线纵深 · 从凡人到成仙的长线</p>
              <div className="mt-1.5 space-y-1.5">
                {sa.anchors.map((a) => (
                  <details key={a.realmIdx} className="rounded-xl bg-[var(--surface2)] px-3 py-2" open={a.reached && a.realmIdx === Math.max(...sa.anchors.filter((x) => x.reached).map((x) => x.realmIdx), -1)}>
                    <summary className="cursor-pointer text-sm font-bold">⚓ {a.title} <span className="text-[11px] font-normal text-[var(--dim)]">{a.reached ? "已抵达" : `未达 · ${a.realmName}境`}</span></summary>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{a.text}</p>
                    <p className="mt-0.5 text-[11px] text-[var(--gold)]">{a.pressure}</p>
                  </details>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">碎片叙事 · 每一枚都有自己的故事（已集 {sa.shardStories.filter((s) => s.collected).length}/{sa.shardStories.length}）</p>
              <div className="mt-1.5 space-y-1.5">
                {sa.shardStories.map((s) => (
                  s.collected ? (
                    <details key={s.index} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{s.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{s.text}</p>
                    </details>
                  ) : (
                    <p key={s.index} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{s.title} · 第 {s.index} 枚碎片集到后，这一段自会浮现</p>
                  )
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">碎片拼图 · 时间×地点排布（单世拼不齐，须多轮规划）</p>
              <div className="mt-1.5 space-y-1.5">
                {sa.puzzle.map((p) => (
                  <p key={p.shardIndex} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm">
                    <b className="font-song">第{p.shardIndex}枚 · {p.timeLabel} · {p.locationName}</b>
                    {p.collected && <span className="ml-1.5 rounded-full bg-[var(--gold)] px-2 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">已拼</span>}
                    {!p.collected && p.hereNow && <span className="ml-1.5 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">你正在此地</span>}
                    <span className="mt-0.5 block text-xs leading-relaxed text-[var(--dim)]">{p.note}</span>
                  </p>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">三族立场 · 同一个前世，三种看法</p>
              <div className="mt-1.5 space-y-1.5">
                {sa.factions.map((f) => (
                  f.unlocked ? (
                    <details key={f.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{f.name}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{f.text}</p>
                    </details>
                  ) : (
                    <p key={f.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{f.name} · 集齐 {f.need} 枚碎片后揭开（现 {state.mainline.shards} 枚）</p>
                  )
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">前世尸体 · 死亡现场（U-504）</p>
              {sa.corpse.has ? (
                <div className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <p className="text-sm">第{sa.corpse.lifeNo}世的你陨落在「{sa.corpse.locationName}」，尸身与语音日志都留在那里。{sa.corpse.claimed ? "你已经凭吊过了。" : sa.corpse.hereNow ? "你正在此地——可以凭吊。" : "赶到那里，才能凭吊。"}</p>
                  {sa.corpse.claimed && sa.corpse.logText && <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{sa.corpse.logText}</p>}
                  {!sa.corpse.claimed && <button type="button" disabled={busy || !alive || !sa.corpse.hereNow} onClick={() => onStoryArc({ kind: "visitCorpse" })} aria-label={sa.corpse.hereNow ? `凭吊第${sa.corpse.lifeNo}世的前世尸体，听完语音日志得线索` : `凭吊前世尸体不可用：须先赶到尸体所在的${sa.corpse.locationName}`} className={`mt-2 ${btnMain}`}>凭吊前世尸体</button>}
                </div>
              ) : (
                <p className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">尚无死亡现场——等有一世陨落，下一世的你自会循着记忆找回来。</p>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">寻山访水 · 身世线索（已寻 {sa.seek.found}/{sa.seek.total}，每满 {sa.seek.shardEvery} 处拼回 1 枚碎片）</p>
              <div className="mt-1.5 space-y-1.5">
                {sa.seek.sites.map((s) => (
                  <div key={s.locationId} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">{s.title}</b> <span className="text-[11px] text-[var(--dim)]">{s.locationName}{s.found ? " · 已寻得" : s.hereNow ? " · 你正在此地" : ""}</span></p>
                    {s.found && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{s.text}</p>}
                    {!s.found && <button type="button" disabled={busy || !alive || !s.hereNow} onClick={() => onStoryArc({ kind: "seekClue" })} aria-label={s.hereNow ? `在${s.locationName}寻访身世线索「${s.title}」` : `寻访「${s.title}」不可用：须身在${s.locationName}`} className={`mt-1.5 ${btn}`}>寻访此地线索</button>}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">终局路线 · 渡劫之前先定归处（大乘境起可选定，本世落定不改）</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {sa.finale.routes.map((r) => (
                  <button key={r.id} type="button" disabled={busy || !alive || sa.finale.realmIdx < sa.finale.unlockRealmIdx || !!sa.finale.current} onClick={() => onStoryArc({ kind: "chooseFinale", itemId: r.id })} aria-label={r.chosen ? `本世终局路线已定为${r.name}` : sa.finale.current ? `终局路线已定，不可再选${r.name}` : sa.finale.realmIdx < sa.finale.unlockRealmIdx ? `选${r.name}不可用：须先修到大乘境（现境界序号 ${sa.finale.realmIdx}）` : `定本世终局路线为${r.name}：${r.desc}`} className={r.chosen ? btnMain : btn}>{r.chosen ? `已定 · ${r.name}` : r.name}</button>
                ))}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{sa.finale.routes.map((r) => `${r.name}：${r.desc}`).join(" ")}</p>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">纠葛强敌 · 击败或放过，都掉一段前世纠葛（本世各一次）</p>
              <div className="mt-1.5 space-y-1.5">
                {sa.foes.map((f) => (
                  <div key={f.enemyId} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">{f.title}</b> <span className="text-[11px] text-[var(--dim)]">出没：{f.locationsText}{f.got ? " · 纠葛已了" : ""}</span></p>
                    {f.got && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{f.clue}</p>}
                    {!f.got && <button type="button" disabled={busy || !alive || !f.hereNow} onClick={() => onStoryArc({ kind: "foeSpare", itemId: f.enemyId })} aria-label={f.hereNow ? `放过${f.enemyName}，不战而得它的前世纠葛线索` : `放过${f.enemyName}不可用：它不在此处出没（出没于${f.locationsText}）`} className={`mt-1.5 ${btn}`}>放它一条生路</button>}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
        {/* 第 55 批主线续章：守护目标（U-511）/ 历史大势
            （U-513）/ 后续篇章（U-514）/ 倒叙（U-515）/ 主线
            抉择与声望结局（U-516）/ 隐藏终局（U-518）/ 丹田
            修复链（U-519）/ 巨树终局（U-520）/ 死亡对话
            （U-524）——数值与文案全在服务端 story-arc2.json
            下发，未解锁文本不下发，此处只展示与发动作。 */}
        {(() => {
          const a2 = state.storyArc.arc2;
          const alive = !!state.character && !state.character.dead;
          const btn = "rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
          const btnMain = "rounded-full bg-[var(--ink)] px-3 py-1.5 text-xs font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40";
          const stanceName = (s: string) => (s === "guard" ? "守正" : s === "rebel" ? "逆天" : s === "free" ? "逍遥" : s);
          return (
            <div className="mt-4">
              <p className="text-xs font-bold text-[var(--dim)]">主线续章 · 守护、纪元与终局</p>
              <p className="mt-2 text-xs font-bold text-[var(--dim)]">本世守护目标（护不住，这一世的线索就断档）</p>
              {a2.guard.has ? (
                <div className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <p className="text-sm"><b className="font-song">🛡️ {a2.guard.name}</b> <span className="text-[11px] text-[var(--dim)]">{a2.guard.kindLabel} · {a2.guard.status === "kept" ? "已护住" : a2.guard.status === "lost" ? "已失守 · 本世线索断档" : "未决断"}</span></p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{a2.guard.desc}</p>
                  {!a2.guard.status && <button type="button" disabled={busy || !alive} onClick={() => onStoryArc2({ kind: "guardDuty" })} aria-label={`迎护「${a2.guard.name}」：一生一次的守护决断，判定须达到 ${a2.guard.dc}，失守则本世线索断档`} className={`mt-2 ${btnMain}`}>提剑迎护（决断）</button>}
                  {a2.guard.broken && <p className="mt-1 text-[11px] text-[var(--red)]">断档中：本世寻访身世与强敌纠葛线索不再入账，下一世重查；已集碎片不清零。</p>}
                </div>
              ) : (
                <p className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">本世尚未落定守护目标——它在降生当刻定下，下一世自会到来。</p>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">历史大势 · 现在是「{a2.eras.currentEraName}」（本纪第 {a2.eras.livesIntoEra + 1}/{a2.eras.livesPerEra} 世 · 本纪新集碎片 {a2.eras.shardsThisEra}/{a2.eras.shardGoal} 定结局）</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{a2.eras.currentEraText}</p>
              {a2.eras.biasOrigins.length > 0 && <p className="mt-1 text-[11px] text-[var(--gold)]">上一纪结局的出身偏向生效中：下一世出身候选更偏向{a2.eras.biasOrigins.join("、")}一类命途。</p>}
              <div className="mt-1.5 space-y-1.5">
                {a2.eras.records.map((r) => (
                  <p key={r.eraIdx} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm">📜 {r.eraName} · 结局「{r.outcomeName}」<span className="text-[11px] text-[var(--dim)]">（本纪新集碎片 {r.gained} 枚）</span></p>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">后续篇章 · 轮回之后，故事接着写（已历 {state.lives.length} 世）</p>
              <div className="mt-1.5 space-y-1.5">
                {a2.bonusChapters.map((ch) => (
                  ch.unlocked ? (
                    <details key={ch.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{ch.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{ch.text}</p>
                    </details>
                  ) : (
                    <p key={ch.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{ch.title} · 历 {ch.afterLives} 世后解锁</p>
                  )
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">倒叙前世 · 每集齐 3 枚碎片，倒着讲一段</p>
              <div className="mt-1.5 space-y-1.5">
                {a2.flashbacks.map((f) => (
                  f.unlocked ? (
                    <details key={f.shardNeed} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{f.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{f.text}</p>
                    </details>
                  ) : (
                    <p key={f.shardNeed} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{f.title} · 集齐 {f.shardNeed} 枚碎片后倒叙</p>
                  )
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">主线抉择 · 江湖声望「{a2.choices.fameTierName}」（名望 {a2.choices.fame}）{a2.choices.endingName ? ` · 当前走向：${a2.choices.endingName}` : ""}</p>
              {a2.choices.endingText && <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{a2.choices.endingText}</p>}
              <div className="mt-1.5 space-y-1.5">
                {a2.choices.points.map((p) => (
                  <div key={p.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">⚖️ {p.title}</b>{p.chosenOptionId && <span className="ml-1.5 rounded-full bg-[var(--gold)] px-2 py-0.5 text-[10px] font-bold text-[var(--on-bright)]">已抉择</span>}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{p.text}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {p.options.map((o) => (
                        <button key={o.id} type="button" disabled={busy || !alive || !!p.chosenOptionId} onClick={() => onStoryArc2({ kind: "storyChoice", itemId: p.id, subId: o.id })} aria-label={p.chosenOptionId ? `抉择「${p.title}」已落子，不可再选「${o.label}」` : `在抉择「${p.title}」中选择「${o.label}」：走向${stanceName(o.stance)}${o.fame > 0 ? `，名望 +${o.fame}` : ""}`} className={o.chosen ? btnMain : btn}>{o.chosen ? `已选 · ${o.label}` : `${o.label}（${stanceName(o.stance)}${o.fame > 0 ? ` · 名望+${o.fame}` : ""}）`}</button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">隐藏终局 · 五百岁羽化（多世摸索才触及）</p>
              <div className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2">
                <p className="text-xs leading-relaxed text-[var(--dim)]">{a2.hiddenFinale.text}</p>
                <p className="mt-1 text-[11px] text-[var(--dim)]">本世年龄 {a2.hiddenFinale.ageNow}/{a2.hiddenFinale.ageYears} 岁{a2.hiddenFinale.ageMet ? " ✓" : ""} · 境界序号 {a2.hiddenFinale.realmIdx}/{a2.hiddenFinale.realmIdxNeed}{a2.hiddenFinale.realmMet ? " ✓" : ""} · 根骨四维合计 {a2.hiddenFinale.attrTotal}/{a2.hiddenFinale.attrTotalMin}{a2.hiddenFinale.attrMet ? " ✓" : ""}{a2.hiddenFinale.touched ? " · 三条齐备——羽化之门已在眼前" : ""}</p>
              </div>
              {a2.repair.applicable && (
                <>
                  <p className="mt-3 text-xs font-bold text-[var(--dim)]">丹田修复目标链 · 弱开局的明路（已修 {a2.repair.stepsDone}/{a2.repair.steps.length} 步）</p>
                  <div className="mt-1.5 space-y-1.5">
                    {a2.repair.steps.map((s, i) => (
                      <div key={s.name} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                        <p className="text-sm"><b className="font-song">第{i + 1}步 · {s.name}</b> <span className="text-[11px] text-[var(--dim)]">{s.stones} 灵石 · 境界门 {s.realmMin === 0 ? "炼气" : s.realmMin === 1 ? "筑基" : "金丹"}{s.done ? " · 已成" : s.current ? " · 当前步" : ""}</span></p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{s.desc}</p>
                        {s.current && <button type="button" disabled={busy || !alive} onClick={() => onStoryArc2({ kind: "repairStep" })} aria-label={`推进丹田修复第${i + 1}步「${s.name}」：耗灵石 ${s.stones}，须境界序号不低于 ${s.realmMin}`} className={`mt-1.5 ${btn}`}>推进这一步</button>}
                      </div>
                    ))}
                  </div>
                </>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">终局目标 · 巨树与不朽循环（碎片 {a2.finaleGoal.shards}/{a2.finaleGoal.totalShards}）</p>
              <div className="mt-1.5 space-y-1.5">
                {a2.finaleGoal.lore.map((l) => (
                  l.unlocked ? (
                    <details key={l.need} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{l.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{l.text}</p>
                    </details>
                  ) : (
                    <p key={l.need} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{l.title} · 集齐 {l.need} 枚碎片后揭开</p>
                  )
                ))}
              </div>
              {a2.finaleGoal.broken ? (
                <p className="mt-1.5 text-sm font-bold text-[var(--accent)]">🌳 不朽循环已打破——那一片叶子，落去了别处。</p>
              ) : (
                <button type="button" disabled={busy || !alive || a2.finaleGoal.shards < a2.finaleGoal.totalShards || !a2.finaleGoal.routeChosen} onClick={() => onStoryArc2({ kind: "breakCycle" })} aria-label={a2.finaleGoal.shards < a2.finaleGoal.totalShards ? `打破不朽循环不可用：须先集齐 ${a2.finaleGoal.totalShards} 枚碎片（现 ${a2.finaleGoal.shards} 枚）` : !a2.finaleGoal.routeChosen ? "打破不朽循环不可用：须先定下本世终局路线" : `打破不朽循环：得传承点 +${a2.finaleGoal.rewardPoints}，一世一次`} className={`mt-2 ${btnMain}`}>打破不朽循环（传承点 +{a2.finaleGoal.rewardPoints}）</button>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">死亡对话 · 死得越多，桥畔的人话越多（已死 {a2.deathsSoFar} 次）</p>
              <div className="mt-1.5 space-y-1.5">
                {a2.deathDialogues.map((d) => (
                  d.unlocked ? (
                    <details key={d.deathNo} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">🌉 第{d.deathNo}次死亡 · {d.speaker}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{d.text}</p>
                    </details>
                  ) : (
                    <p key={d.deathNo} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">第{d.deathNo}次死亡 · {d.speaker}还有一句话没说</p>
                  )
                ))}
              </div>
            </div>
          );
        })()}
        {/* 第 56 批主线收官：飞升剧情（U-523）/ 改写前世
            （U-525）/ 贯穿至宝（U-527）/ 八大祖符（U-528）/
            记忆篡改（U-529）/ 掌门记事册（U-533）/ 跨轮回爬
            升线（U-535）/ 必死节点（U-536）/ 终局双路线
            （U-537）/ 碎片分线（U-538）/ 隐藏身份加成
            （U-539）/ 前世信物（U-540）/ 代行神职（U-541）
            ——数值与文案全在服务端 story-arc3.json 下发，未
            解锁文本不下发，此处只展示与发动作。 */}
        {(() => {
          const a3 = state.storyArc.arc3;
          const alive = !!state.character && !state.character.dead;
          const btn = "rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
          const btnMain = "rounded-full bg-[var(--ink)] px-3 py-1.5 text-xs font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40";
          return (
            <div className="mt-4">
              <p className="text-xs font-bold text-[var(--dim)]">主线收官 · 飞升、祖符与封神</p>
              <p className="mt-2 text-xs font-bold text-[var(--dim)]">本世必死节点 · 破局才续命</p>
              {a3.doom.has ? (
                <div className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <p className="text-sm"><b className="font-song">☠️ {a3.doom.name}</b> <span className="text-[11px] text-[var(--dim)]">{a3.doom.broken ? "已破局 · 这一世续上了" : `未破局 · 期限还剩约 ${Math.floor(a3.doom.monthsLeft / 12)} 年 ${a3.doom.monthsLeft % 12} 个月`}</span></p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{a3.doom.text}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--gold)]">破局条件：{a3.doom.breakDesc}</p>
                  {a3.doom.broken && a3.doom.breakText && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{a3.doom.breakText}</p>}
                </div>
              ) : (
                <p className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">本世尚未落定必死节点——它在降生当刻定下，下一世自会到来。</p>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">飞升专属剧情 · 渡劫之巅才有的那一段</p>
              {a3.ascension.seen ? (
                <div className="mt-1.5 space-y-1.5">
                  {a3.ascension.scenes.map((s) => (
                    <details key={s.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">🌅 {s.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{s.text}</p>
                    </details>
                  ))}
                </div>
              ) : (
                <p className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">还没有哪一世走到过渡劫之巅——飞升的专属剧情，在第一次升入渡劫境的那一刻当场展开（一生只呈一次）。</p>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">贯穿至宝 · {a3.treasure.name}（围绕它揭开身世与大道真相）</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{a3.treasure.intro}</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.treasure.clues.map((cl) => (
                  cl.unlocked ? (
                    <details key={cl.shardNeed} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{cl.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{cl.text}</p>
                    </details>
                  ) : (
                    <p key={cl.shardNeed} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{cl.title} · 集齐 {cl.shardNeed} 枚碎片后揭开</p>
                  )
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">八大祖符 · 散落各处、集齐成道（已集 {a3.runes.found}/{a3.runes.total}）</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.runes.list.map((r) => (
                  <div key={r.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">🀄 {r.name}</b> <span className="text-[11px] text-[var(--dim)]">散落：{r.locationName}{r.found ? " · 已集得" : r.hereNow ? " · 你正在此地" : ""}</span></p>
                    {r.found && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{r.text}</p>}
                    {!r.found && <button type="button" disabled={busy || !alive || !r.hereNow} onClick={() => onStoryArc3({ kind: "runeSeek" })} aria-label={r.hereNow ? `在${r.locationName}寻取祖符「${r.name}」` : `寻取「${r.name}」不可用：须身在${r.locationName}`} className={`mt-1.5 ${btn}`}>在此寻符</button>}
                  </div>
                ))}
              </div>
              {a3.runes.found >= a3.runes.total && <p className="mt-1.5 text-sm font-bold text-[var(--accent)]">🀄 八符集齐，已成道（传承点 +{a3.runes.completeRewardPoints} 已入账）。</p>}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">记忆篡改 · 前世记忆未必可信</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.tamper.reveals.map((rv) => (
                  rv.unlocked ? (
                    <details key={rv.shardNeed} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">{rv.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{rv.text}</p>
                    </details>
                  ) : (
                    <p key={rv.shardNeed} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{rv.title} · 集齐 {rv.shardNeed} 枚碎片后揭示</p>
                  )
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">碎片分线 · 集齐一条线，解锁一段前世身份</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.shardLines.map((ln) => (
                  <div key={ln.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">{ln.name}</b> <span className="text-[11px] text-[var(--dim)]">碎片 {ln.shardFrom}~{ln.shardTo} 枚 · 已集 {ln.got}/{ln.shardTo - ln.shardFrom + 1}{ln.complete ? " · 已拼全" : ""}</span></p>
                    {ln.complete && <p className="mt-0.5 text-xs font-bold">{ln.identityTitle}</p>}
                    {ln.complete && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{ln.identityText}</p>}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">隐藏身份加成 · 碎片越深，手越稳（当前三路判定 +{a3.identityBonus.bonus}）</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.identityBonus.tiers.map((t) => (
                  <div key={t.shards} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">{t.title}</b> <span className="text-[11px] text-[var(--dim)]">集齐 {t.shards} 枚碎片 · 判定 +{t.bonus}{t.reached ? " · 已生效" : ""}</span></p>
                    {t.reached && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{t.text}</p>}
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">跨轮回境界线 · 从凡人到祖巫（历世最高境界序号 {a3.climb.peakRealm}）</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.climb.nodes.map((n) => (
                  <p key={n.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm">
                    <b className="font-song">{n.name}</b> <span className="text-[11px] text-[var(--dim)]">{n.reached ? "已抵达" : `未达 · 须历世修到境界序号 ${n.peakRealm}`}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[var(--dim)]">{n.text}</span>
                  </p>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">掌门记事册 · 每世补写一页（已补 {a3.chronicle.pagesDone}/{a3.chronicle.total} 页）</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.chronicle.pages.map((p, i) => (
                  p.unlocked ? (
                    <details key={p.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                      <summary className="cursor-pointer text-sm font-bold">📖 {p.title}</summary>
                      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{p.text}</p>
                    </details>
                  ) : (
                    <p key={p.title} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">{p.title} · 第 {i + 1} 页尚未补写</p>
                  )
                ))}
              </div>
              {a3.chronicle.pagesDone < a3.chronicle.total && <button type="button" disabled={busy || !alive || a3.chronicle.wroteThisLife} onClick={() => onStoryArc3({ kind: "chronicleWrite" })} aria-label={a3.chronicle.wroteThisLife ? "本世已补写过一页记事册，下一世再补下一页" : `补写掌门记事册第 ${a3.chronicle.pagesDone + 1} 页（每世至多一页）`} className={`mt-2 ${btn}`}>补写本世这一页</button>}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">前世信物 · 每世留一件，下世续前约</p>
              {a3.keepsake.has ? (
                <div className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <p className="text-sm"><b className="font-song">🎐 {a3.keepsake.name}</b> <span className="text-[11px] text-[var(--dim)]">第 {a3.keepsake.fromLife} 世所留 · 藏于{a3.keepsake.locationName}{a3.keepsake.claimed ? " · 已寻回" : a3.keepsake.hereNow ? " · 你正在此地" : ""}</span></p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{a3.keepsake.promise}</p>
                  {a3.keepsake.claimed && a3.keepsake.text && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{a3.keepsake.text}</p>}
                  {!a3.keepsake.claimed && <button type="button" disabled={busy || !alive || !a3.keepsake.hereNow} onClick={() => onStoryArc3({ kind: "followKeepsake" })} aria-label={a3.keepsake.hereNow ? `在${a3.keepsake.locationName}寻回上一世留下的信物「${a3.keepsake.name}」，续上未了之约` : `寻回「${a3.keepsake.name}」不可用：须身在${a3.keepsake.locationName}`} className={`mt-1.5 ${btn}`}>凭信物寻回</button>}
                </div>
              ) : (
                <p className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm text-[var(--dim)]">尚无信物留存——等有一世陨落，它自会留下一件信物，等下一世的你来寻。</p>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">代行神职 · 一世一职、集齐封神（神职碎片 {a3.godhood.fragments}/{a3.godhood.total}）</p>
              <div className="mt-1.5 space-y-1.5">
                {a3.godhood.list.map((f) => (
                  <div key={f.name} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                    <p className="text-sm"><b className="font-song">🏮 {f.name}</b> <span className="text-[11px] text-[var(--dim)]">境界门 序号 {f.realmMin}{f.got ? " · 已集得" : ""}</span></p>
                    {f.got && <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{f.text}</p>}
                  </div>
                ))}
              </div>
              {a3.godhood.sealed ? (
                <p className="mt-1.5 text-sm font-bold text-[var(--accent)]">🏮 已封神——九职集齐，神龛已立（传承点 +{a3.godhood.rewardPoints} 已入账）。</p>
              ) : (
                <button type="button" disabled={busy || !alive || a3.godhood.didThisLife} onClick={() => onStoryArc3({ kind: "godDuty" })} aria-label={a3.godhood.didThisLife ? "本世已代行过一职，下一世再行下一职" : `代行下一职「${a3.godhood.next.name}」集一枚神职碎片（须境界序号不低于 ${a3.godhood.next.realmMin}）`} className={`mt-2 ${btn}`}>代行下一职 · {a3.godhood.next.name}</button>
              )}
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">终局双路线 · 圣人还是大罗（须集满碎片并先定终局路线）</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {a3.grandRoutes.routes.map((r) => (
                  <button key={r.id} type="button" disabled={busy || !alive || !a3.grandRoutes.shardsReady || !a3.grandRoutes.routeReady || !!a3.grandRoutes.current} onClick={() => onStoryArc3({ kind: "grandRoute", itemId: r.id })} aria-label={r.chosen ? `本世终局大路已定为${r.name}` : a3.grandRoutes.current ? `终局大路已定，不可再选${r.name}` : !a3.grandRoutes.shardsReady ? `选${r.name}不可用：须先集满碎片` : !a3.grandRoutes.routeReady ? `选${r.name}不可用：须先定下本世终局路线（成仙/成魔）` : `定本世终局大路为${r.name}：${r.desc}`} className={r.chosen ? btnMain : btn}>{r.chosen ? `已定 · ${r.name}` : r.name}</button>
                ))}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{a3.grandRoutes.routes.map((r) => `${r.name}：${r.desc}`).join(" ")}</p>
              <p className="mt-3 text-xs font-bold text-[var(--dim)]">终局改写前世 · 集满碎片之后的那一枪（碎片 {a3.rewritePast.shards}/{a3.rewritePast.totalShards}）</p>
              {a3.rewritePast.done ? (
                <div className="mt-1.5 rounded-xl bg-[var(--surface2)] px-3 py-2">
                  <p className="text-sm font-bold">🔫 {a3.rewritePast.title} · 已改写</p>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{a3.rewritePast.text}</p>
                </div>
              ) : (
                <button type="button" disabled={busy || !alive || a3.rewritePast.shards < a3.rewritePast.totalShards} onClick={() => onStoryArc3({ kind: "rewritePast" })} aria-label={a3.rewritePast.shards < a3.rewritePast.totalShards ? `改写前世不可用：须先集满 ${a3.rewritePast.totalShards} 枚碎片（现 ${a3.rewritePast.shards} 枚）` : "改写前世：把那一枪打回过去（纯叙事奖励、一生一次）"} className={`mt-2 ${btnMain}`}>改写前世</button>
              )}
            </div>
          );
        })()}
      </section>
      )}

      {/* ===== 第 66 批主线纵深：冥界明线（U-507）/ 三分
          支主线（U-517）/ 轮回之主目标展示（U-542），数
          值全部服务端按 deep-paths.json 整形下发
          （state.deepPaths），冥界与轮回之主两节纯展示。 ===== */}
      {tab === "history" && historySub === "main" && !c.dead && (
        <DeepPathsPanel
          data={state.deepPaths}
          busy={busy}
          locked={!!c.pendingEvent}
          onDeepMainline={onDeepMainline}
        />
      )}

      {/* ===== 第 68 批收官长卷：轮回营地（U-003）/ 有限
          轮回挑战（U-032/U-530/U-531/U-327）/ 天道规则
          修饰器（U-028）/ 飞升后篇章（U-522/U-543/
          U-176/U-209），数值全部服务端按 finale.json 整
          形下发（state.finale）。营地扩建只在结算期可点，
          结算视图内另有同款入口（见死亡分支）。 ===== */}
      {tab === "history" && historySub === "main" && !c.dead && (
        <FinalePanel
          data={state.finale}
          busy={busy}
          locked={!!c.pendingEvent}
          onFinale={onFinale}
        />
      )}

      {/* ===== 轮回历史页：线索日志（U-505）——发现线索时自动记
          录（封印之蛋换线索/遗藏线索/主线章节揭开），带来源与
          关联对象，做成前世记忆碎片图鉴的线索册。纯记录展示，
          不改任何数值。 ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="线索日志" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="索" /> 线索日志 <span className="text-xs font-normal text-[var(--dim)]">发现过的线索自动入册 · 按关联回溯 · 共 {state.clueLog.length} 条（最近）</span></h2>
        {state.clueLog.length === 0 ? (
          <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">还没有记下任何线索。集齐封印之蛋换得的遗藏线索、斗法机缘翻出的旧图、主线章节的揭开，都会在发现的那一刻自动记进这本册子。</p>
        ) : (
          <ul className="mt-2 space-y-1.5">
            {state.clueLog.map((e) => (
              <li key={e.id} className="rounded-xl bg-[var(--surface2)] px-3 py-2">
                <p className="text-sm">
                  <span className="mr-1.5 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--gold)]">{e.kindLabel}</span>
                  <b className="font-song">{e.title}</b>
                  <span className="ml-1.5 text-[11px] text-[var(--dim)]">第 {e.lifeNo} 世 · 关联：{e.related}</span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{e.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}

      {/* ===== 轮回历史页：前世残魂（U-081）——封印的前世记忆以
          「残魂」叙事包装：苏醒进度即记忆碎片收集进度，阶段名号
          与叙事文案出自配置表，随碎片数推进；与前世之谜同源同
          数、两种读法。 ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="前世残魂" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
        <h2 className="font-brush text-base font-black"><Seal ch="魂" /> 前世残魂 <span className="text-xs font-normal text-[var(--dim)]">沉在识海深处的那一缕 · 随记忆碎片苏醒</span></h2>
        <div className="mt-2 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]" role="img" aria-label={`残魂苏醒进度 ${state.remnantSoul.shards}/${state.remnantSoul.total}，${state.remnantSoul.pct}%`}>
              <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${state.remnantSoul.pct}%` }} />
            </div>
          </div>
          <span className="shrink-0 text-xs font-bold">{state.remnantSoul.stageLabel} · {state.remnantSoul.shards}/{state.remnantSoul.total}</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{state.remnantSoul.text}</p>
        {state.remnantSoul.done && <p className="mt-1.5 text-xs font-bold text-[var(--gold)]">残魂已圆满苏醒——前世之谜的全貌，见上方「前世之谜」。</p>}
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

      {/* ===== 轮回历史页：轮回碑（U-064）——碑已认主，每世成就
          刻录其上，供后世查阅；刻录按服务端配置表逐世核对。 ===== */}
      {tab === "history" && historySub === "main" && state.lives.length > 0 && (
        <section aria-label="轮回碑" className="cv-auto">
          <h2 className="mb-2 font-brush text-lg font-black"><Seal ch="碑" /> 轮回碑 <span className="text-xs font-normal text-[var(--dim)]">碑已认主 · 每世成就刻于碑上，后世可查</span></h2>
          <div className="space-y-1.5 rounded-xl border-2 border-[var(--ink)] bg-[var(--surface)] p-3">
            {state.stele.map((s) => (
              <p key={s.lifeNo} className="text-sm leading-relaxed">
                <b>第{s.lifeNo}世{s.name ? ` · ${s.name}` : ""}</b>
                {s.marks.length > 0 ? (
                  <span className="ml-2 inline-flex flex-wrap gap-1 align-middle">
                    {s.marks.map((m) => (
                      <span key={m.id} title={m.desc} className="cursor-help rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--gold)]">{m.label}</span>
                    ))}
                  </span>
                ) : (
                  <span className="ml-2 text-xs text-[var(--dim)]">此世无碑刻——走完一生，自有后人评说。</span>
                )}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* ===== 轮回历史页：家传谱系（第 14 批）——U-005 传家宝
          全表与取得进度 / U-006 轮回门票与征服进度 / U-011·
          U-012 图鉴进度与集满之力 / U-010 土地庙寄存现状。 ===== */}
      {tab === "history" && historySub === "main" && (
        <section aria-label="家传谱系" className="cv-auto">
          <h2 className="mb-2 font-brush text-lg font-black"><Seal ch="谱" /> 家传谱系 <span className="text-xs font-normal text-[var(--dim)]">跨世留下的东西，都在这里对账</span></h2>
          <div className="space-y-3 rounded-xl bg-[var(--surface)] p-3">
            <div>
              <p className="text-sm font-bold">传家宝 <span className="text-xs font-normal text-[var(--dim)]">凭实力取得、永久保留，每世降生生效；与法宝不同——法宝是遗物，强力但死后要靠传承点赎回</span></p>
              <ul className="mt-1.5 space-y-1.5">
                {state.lineage.heirlooms.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-baseline gap-x-2 text-xs leading-relaxed">
                    <span className={`rounded px-1.5 py-0.5 font-bold ${h.owned ? "bg-[var(--gold)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{h.owned ? "已传家" : `${h.progress}/${h.need}`}</span>
                    <b>{h.name}</b>
                    <span className="text-[var(--dim)]">{h.owned ? h.bonusText : `取得条件：${h.conditionLabel}`}</span>
                    <span className="w-full text-[var(--dim)]">{h.desc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold">轮回门票 <span className="text-xs font-normal text-[var(--dim)]">打通一次、永久开路：凭票直入免境界门槛、免赶路耗时</span></p>
              <ul className="mt-1.5 space-y-1.5">
                {state.lineage.tickets.map((t) => (
                  <li key={t.locationId} className="flex flex-wrap items-baseline gap-x-2 text-xs leading-relaxed">
                    <span className={`rounded px-1.5 py-0.5 font-bold ${t.ticketed ? "bg-[var(--gold)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{t.ticketed ? "🎫 已开路" : t.mode === "boss" ? "击败秘境 Boss" : `驻地敌手 ${t.have}/${t.need} 已败`}</span>
                    <b>{t.locationName}</b>
                    {!t.ticketed && <span className="text-[var(--dim)]">{t.mode === "boss" ? "深入此地秘境、击败守关 Boss 即征服" : "把盘踞此地的敌手全部击败过一次即征服"}</span>}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold">图鉴集满 <span className="text-xs font-normal text-[var(--dim)]">图鉴跨世保留；集满给永久加成（每世降生生效），并可到坊市万宝阁领取最强法宝（每世限领一次）</span></p>
              <ul className="mt-1.5 space-y-1.5">
                {state.lineage.codices.map((cd) => (
                  <li key={cd.codex} className="flex flex-wrap items-baseline gap-x-2 text-xs leading-relaxed">
                    <span className={`rounded px-1.5 py-0.5 font-bold ${cd.complete ? "bg-[var(--gold)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{cd.complete ? "已集满" : `${cd.have}/${cd.total}`}</span>
                    <b>{cd.label}</b>
                    <span className="text-[var(--dim)]">{cd.complete ? `永久加成：${cd.bonusText}` : `集满后：${cd.bonusText}`}</span>
                  </li>
                ))}
              </ul>
              {state.lineage.codexReward.anyComplete && (
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
                  法宝领取：{state.lineage.codexReward.claimedThisLife ? "本世已领过——下一世集满状态仍在，可再到坊市领取。" : `本世未领——去${state.lineage.codexReward.claimLocationName}的万宝阁领取「${state.lineage.codexReward.artifactName}」（地图页会出现领取入口；法宝槽被占用时领不了）。`}
                </p>
              )}
            </div>
            {/* 第 19 批：U-053 镇族器物 / U-061 轮回书持有态对账。 */}
            <div>
              <p className="text-sm font-bold">镇族器物 · 轮回信物 <span className="text-xs font-normal text-[var(--dim)]">第一次轮回留下的器物与信物，此后每一世都在</span></p>
              <ul className="mt-1.5 space-y-1.5">
                <li className="flex flex-wrap items-baseline gap-x-2 text-xs leading-relaxed">
                  <span className={`rounded px-1.5 py-0.5 font-bold ${state.lineage.clanRelic.owned ? "bg-[var(--gold)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{state.lineage.clanRelic.owned ? "已镇族" : "未留下"}</span>
                  <b>「{state.lineage.clanRelic.name}」</b>
                  <span className="text-[var(--dim)]">{state.lineage.clanRelic.owned ? state.lineage.clanRelic.perLifeText : "完成第一次轮回时，它会留在族谱里——此后每世降生解锁传承并授法。"}</span>
                  <span className="w-full text-[var(--dim)]">{state.lineage.clanRelic.desc}</span>
                </li>
                <li className="flex flex-wrap items-baseline gap-x-2 text-xs leading-relaxed">
                  <span className={`rounded px-1.5 py-0.5 font-bold ${state.lineage.reincarnationBook.owned ? "bg-[var(--gold)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{state.lineage.reincarnationBook.owned ? "已持有" : "未买下"}</span>
                  <b>「{state.lineage.reincarnationBook.name}」</b>
                  <span className="text-[var(--dim)]">{state.lineage.reincarnationBook.owned ? state.lineage.reincarnationBook.carryText : `轮回结算时可一次性以 ${state.lineage.reincarnationBook.price} 传承点买下。${state.lineage.reincarnationBook.carryText}`}</span>
                  <span className="w-full text-[var(--dim)]">{state.lineage.reincarnationBook.desc}</span>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-bold">固定节点 · {state.lineage.nodeCache.nodeName} <span className="text-xs font-normal text-[var(--dim)]">与自选埋宝并存的固定领取点</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                {state.lineage.nodeCache.has
                  ? `庙里存着第${state.lineage.nodeCache.fromLife}世的遗留：${state.lineage.nodeCache.itemsText}——回山下凡村即可整批取回（地图页会出现领取入口）。`
                  : "庙里暂无寄存：每一世落定时，行囊里余下的矿石、丹药与鱼饵会自动存进来，下一世回凡村取回。"}
              </p>
            </div>
            {/* 第 15 批：天赋谱系 · 轮回青莲——U-040 道果（固化命
                格 U-035 / 提升灵根 / 固化神通）、U-033 成就抽奖、
                U-034 固定天赋，全在这块对账与操作。 */}
            <div>
              <p className="text-sm font-bold">天赋谱系 · 轮回青莲 <span className="text-xs font-normal text-[var(--dim)]">道果每世结束孕育一枚；成就即历世轮回碑刻录</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                🌸 道果 <b>{state.lineage.talentLegacy.daoFruit}</b> 枚{state.lineage.talentLegacy.pendingRootBoost ? " · 已兑换「下一世灵根提升一档」，等降生落定" : ""}；🪷 命格固化：{state.lineage.talentLegacy.solidifiedDestiny ? `「${state.lineage.talentLegacy.solidifiedDestiny.name}」（一证永证）` : "未固化"}；🎰 成就刻录 {state.lineage.talentLegacy.marks} 条，每 {state.lineage.talentLegacy.marksPerDraw} 条换一抽（可抽 {state.lineage.talentLegacy.drawsAvailable} 次）。
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" disabled={busy || state.lineage.talentLegacy.drawsAvailable <= 0}
                  aria-label={`成就抽奖换天赋：可抽 ${state.lineage.talentLegacy.drawsAvailable} 次`}
                  onClick={onTalentLotteryDraw}
                  className="rounded-full border-2 border-[var(--border)] px-3 py-2 text-xs font-bold disabled:opacity-40">
                  🎰 成就抽奖（余 {state.lineage.talentLegacy.drawsAvailable} 抽）
                </button>
                <button type="button" disabled={busy || state.lineage.talentLegacy.daoFruit < 1 || !state.lineage.talentLegacy.currentDestiny || state.lineage.talentLegacy.solidifiedDestiny?.id === state.lineage.talentLegacy.currentDestiny?.id}
                  aria-label="花一枚道果固化本世命格"
                  onClick={onSolidifyDestiny}
                  className="rounded-full border-2 border-[var(--border)] px-3 py-2 text-xs font-bold disabled:opacity-40">
                  🪷 固化本世命格{state.lineage.talentLegacy.currentDestiny ? `「${state.lineage.talentLegacy.currentDestiny.name}」` : ""}（道果 1）
                </button>
                <button type="button" disabled={busy || state.lineage.talentLegacy.daoFruit < 1 || state.lineage.talentLegacy.pendingRootBoost}
                  aria-label="花一枚道果兑换下一世灵根提升一档"
                  onClick={onDaoFruitRoot}
                  className="rounded-full border-2 border-[var(--border)] px-3 py-2 text-xs font-bold disabled:opacity-40">
                  🌸 灵根提升一档（道果 1{state.lineage.talentLegacy.pendingRootBoost ? " · 已兑换" : ""}）
                </button>
              </div>
              {state.lineage.talentLegacy.codexTechniques.some((t) => !t.mastered) && (
                <div className="mt-2">
                  <p className="text-xs font-bold text-[var(--dim)]">道果固化神通（花 1 枚，把一门学过的功法固化为精通，此后每世可经图鉴免费带走）</p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {state.lineage.talentLegacy.codexTechniques.filter((t) => !t.mastered).map((t) => (
                      <button key={t.id} type="button" disabled={busy || state.lineage.talentLegacy.daoFruit < 1}
                        aria-label={`花一枚道果固化神通《${t.name}》`}
                        onClick={() => onDaoFruitTechnique(t.id)}
                        className="rounded-full border-2 border-[var(--border)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">
                        《{t.name}》固化（道果 1）
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {state.lineage.talentLegacy.vault.length > 0 && (
                <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
                  抽奖天赋库：{state.lineage.talentLegacy.vault.map((t) => `「${t.name}」（${t.tier === "gold" ? "金" : t.tier === "purple" ? "紫" : "蓝"}）`).join("、")}——轮回结算时进天赋取舍候选，圈定才带入下一世。
                </p>
              )}
              <div className="mt-2">
                <p className="text-xs font-bold text-[var(--dim)]">固定天赋（成就刻录满 {state.lineage.talentLegacy.fixRequireMarks} 条可固定一项：每世必带、不重抽；点已固定项取消）{state.lineage.talentLegacy.marks < state.lineage.talentLegacy.fixRequireMarks ? `——还差 ${state.lineage.talentLegacy.fixRequireMarks - state.lineage.talentLegacy.marks} 条刻录` : ""}</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {state.lineage.talentLegacy.everHeldTalents.map((t) => {
                    const fixed = state.lineage.talentLegacy.fixedTalent?.id === t.id;
                    return (
                      <button key={t.id} type="button" disabled={busy}
                        aria-pressed={fixed}
                        aria-label={`${fixed ? "取消固定" : "固定"}天赋${t.name}：${t.desc}`}
                        onClick={() => onFixTalent(t.id)}
                        className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${fixed ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] text-[var(--dim)]"}`}>
                        {fixed ? "📌 已固定 · " : ""}{t.name}（{t.tier === "gold" ? "金" : t.tier === "purple" ? "紫" : "蓝"}）
                      </button>
                    );
                  })}
                  {state.lineage.talentLegacy.everHeldTalents.length === 0 && <span className="text-xs text-[var(--dim)]">尚无可固定的天赋（历世带过的、抽奖库里的才行）。</span>}
                </div>
              </div>
            </div>
            {/* 第 17 批 U-007：轮回通天塔——百世修为积累闯无尽
                关卡（本批十层），过关解锁专属轮回特权与奖励
                （传承点/轮回点），失败无惩罚、可反复挑战。 */}
            <div>
              <p className="text-sm font-bold">轮回通天塔 <span className="text-xs font-normal text-[var(--dim)]">历世修为汇成百世修为，闯塔换轮回特权</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                🗼 已闯至第 <b>{state.tower.floor}</b> 层 · 百世修为 <b>{state.tower.power}</b>（每世结算时按本世累计修为汇入，只增不减）。闯关按斗法检定，过关奖励传承点/轮回点，失败无惩罚。
              </p>
              {(() => {
                const next = state.tower.floors.find((f) => f.next);
                return next ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button type="button" disabled={busy || next.locked}
                      aria-label={`挑战通天塔第${next.floor}层${next.name}：需百世修为 ${next.power}，过关奖励 ${next.rewardText}`}
                      onClick={onChallengeTower}
                      className="rounded-full border-2 border-[var(--gold)] bg-[var(--gold-soft)] px-3 py-2 text-xs font-bold disabled:opacity-40">
                      🗼 闯第 {next.floor} 层「{next.name}」（需百世修为 {next.power}{next.locked ? `，还差 ${next.power - state.tower.power}` : ""}）· 奖励 {next.rewardText}
                    </button>
                  </div>
                ) : (
                  <p className="mt-2 text-xs font-bold text-[var(--gold)]">🗼 已登塔顶——十层尽破，轮回特权全开。</p>
                );
              })()}
              <div className="mt-2 space-y-1">
                {state.tower.floors.map((f) => (
                  <p key={f.floor} className={`text-xs leading-relaxed ${f.cleared ? "text-[var(--dim)]" : f.next ? "font-bold" : "text-[var(--dim)]"}`}>
                    {f.cleared ? "✓" : f.next ? "▶" : "·"} 第 {f.floor} 层「{f.name}」——门槛 百世修为 {f.power} · 奖励 {f.rewardText}{f.cleared ? "（已闯过）" : f.locked ? "（百世修为未达）" : ""}
                  </p>
                ))}
              </div>
            </div>
            {/* 第 18 批 U-019/U-026：七重天机段位与死亡解锁的开
                局池——段位硬隔离稀有命格池，晋升在轮回结算时
                发里程碑礼包；解锁条目跨世留在池子里。 */}
            <div>
              <p className="text-sm font-bold">七重天机 <span className="text-xs font-normal text-[var(--dim)]">轮回历程越深，稀有池开得越大</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                🌌 当前段位 <b>{state.tianji.name}</b>（历世 {state.tianji.lives} 世 · 轮回碑刻录 {state.tianji.marks} 条 · 历史最高第 {state.tianji.bestTier} 重）。
                {state.tianji.next
                  ? <>下一重「{state.tianji.next.name}」：历世 {state.tianji.next.minLives} 世、碑刻 {state.tianji.next.minMarks} 条，晋升礼包 {state.tianji.next.giftText}。</>
                  : "已至天机之巅。"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {state.tianji.rareDestinies.map((d) => (
                  <span key={d.id} className={`rounded-full border px-2.5 py-1 text-xs font-bold ${d.unlocked ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                    {d.unlocked ? "已入池" : `第 ${d.minTier} 重解锁`} · 命格「{d.name}」
                  </span>
                ))}
              </div>
              {state.deathUnlocks.length > 0 && (
                <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
                  🔓 死亡解锁（跨世，已并入降生抽选池）：{state.deathUnlocks.map((u) => `${u.name}（${u.kind === "origin" ? "新出身" : "新命格"}）`).join("、")}。
                </p>
              )}
            </div>
            {/* 第 21 批 U-082：生死簿名册——每世在望乡台了结的
                因果之名录入此册（同名只录一次），累计录名定反
                哺档，降生时反哺四维。 */}
            <div>
              <p className="text-sm font-bold">生死簿 · 望乡台名册 <span className="text-xs font-normal text-[var(--dim)]">了结的因果之名，录入此册、锚定不散</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                📖 已录 {state.bookRoster.total} 名{state.bookRoster.tierLabel ? <>，判作「{state.bookRoster.tierLabel}」档——每世降生反哺 {state.bookRoster.boostText}</> : "，尚未入反哺档"}{state.bookRoster.nextAt !== null ? `；再录 ${state.bookRoster.nextAt - state.bookRoster.total} 名入下一档` : "；反哺已至顶格"}。因果在洞府奇遇里结下（前人因果），在每世轮回的望乡台上了结录名。
              </p>
              {state.bookRoster.entries.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {state.bookRoster.entries.map((e, i) => (
                    <span key={i} className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px]" aria-label={`生死簿录名：${e.name}，${e.kind}，第${e.lifeNo}世了结`}>{e.name} · {e.kind} · 第{e.lifeNo}世</span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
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
                    {/* U-087 记忆分层 + U-084 记忆模糊二分：只有最近一世
                        可能在「清晰层」（上一世记忆保留成功时小传/大事
                        记全文可读）；记忆没保留下来时最近一世全文罩上
                        模糊、只余残片；更早的世一律沉入「储备层」，展
                        开也只见本世残片标签与全貌（悬停/长按读 detail）。 */}
                    {(() => {
                      const isLatest = idx === state.lives.length - 1;
                      // 第 21 批：U-089 未觉醒时保留记忆也按未保留处
                      // 理（只显示待觉醒）；U-088 玉简锚定
                      // （identityClear）时这一世全文不模糊。
                      // 第 23 批：U-098 忘情水未尽复 / U-099 陨丹在
                      // 身时，保留记忆也按封印展示（只改展示层，
                      // 记忆与判定本身不动）。
                      const memoryClear = c.memoryTier === life.lifeNo && !c.sealedMemory && c.memoryAwakening.awakened && !c.wangqing.active && !c.fatePill.active;
                      const clear = isLatest && (memoryClear || life.identityClear);
                      const frags = state.fragments.filter((f) => f.lifeNo === life.lifeNo);
                      return (<>
                        <p className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${clear ? "bg-[var(--accent)] text-[var(--on-bright)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{clear ? (memoryClear ? "清晰层 · 上一世记忆尚清" : "清晰层 · 玉简锚定认同") : "储备层 · 只余残片"}</span>
                          {isLatest && !clear && <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--gold)]">记忆模糊</span>}
                        </p>
                        {isLatest && clear && (<>
                          {/* U-013：本世小传（人生总结）随世记录存于此。 */}
                          {life.biography && <p className="mt-1.5 text-xs leading-relaxed"><span className="font-bold">本世小传：</span>{life.biography}</p>}
                          {/* U-018：寿终之世的逐年大事记（仪式回望）。 */}
                          {life.yearbook.length > 0 && (
                            <div className="mt-1.5">
                              <p className="text-xs font-bold">寿终回望 · 逐年大事记</p>
                              <ol className="mt-1 space-y-1">
                                {life.yearbook.map((y) => (
                                  <li key={y.age} className="flex gap-2 text-xs leading-relaxed">
                                    <span className="shrink-0 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[10px] font-bold">{y.age} 岁</span>
                                    <span>{y.text}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          )}
                        </>)}
                        {isLatest && !clear && (<>
                          {(life.biography || life.yearbook.length > 0) && (<>
                            <div className="memory-blur mt-1.5" aria-hidden>
                              {life.biography && <p className="text-xs leading-relaxed"><span className="font-bold">本世小传：</span>{life.biography}</p>}
                              {life.yearbook.length > 0 && <p className="mt-1 text-xs leading-relaxed">寿终回望 · 逐年大事记（{life.yearbook.length} 年）</p>}
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{c.memoryAwakening.hasKeptMemory && !c.memoryAwakening.awakened ? `前世记忆待觉醒：上一世的记忆保留下来了，却还睡着——年满 ${c.memoryAwakening.awakenAge} 岁觉醒后，小传与大事记才会清晰可读。` : c.fatePill.active ? "陨丹封情：上一世的记忆还在，只是被陨丹封着——修为踏入下一境、碎片再拼回几枚，丹化开后自会清晰（条件进度见角色页）。" : c.wangqing.active ? `忘情水封印：上一世的记忆被封成 ${c.wangqing.total} 段，已恢复 ${c.wangqing.restored} 段——去触景地（下一处「${c.wangqing.nextLocationName}」）走走，余下的会一段段回来。` : "记忆模糊：上一世的记忆没能保留下来，小传与大事记都看不真切了——能凭的只剩下面这些残片。"}</p>
                          </>)}
                          {frags.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {frags.map((f) => (
                                <span key={f.id} title={f.detail} className="cursor-help rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px]" aria-label={`第${f.lifeNo}世残片：${f.label}。${f.detail}`}>{f.label}</span>
                              ))}
                            </div>
                          )}
                        </>)}
                        {!isLatest && (
                          frags.length > 0 ? (
                            <>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {frags.map((f) => (
                                  <span key={f.id} title={f.detail} className="cursor-help rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px]" aria-label={`第${f.lifeNo}世残片：${f.label}。${f.detail}`}>{f.label}</span>
                                ))}
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">这一世已沉入储备层：小传与大事记不再展开，只余这些残片——把注意力停在残片上可读全貌。</p>
                            </>
                          ) : (
                            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">这一世已沉入储备层，连残片都没留下几片——只剩碑上与编年史里的记载可查。</p>
                          )
                        )}
                      </>);
                    })()}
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

      {/* ===== 轮回历史页：游历日记（U-398 轻量条目集，默认折叠） ===== */}
      {tab === "history" && historySub === "main" && state.travelDiary.length > 0 && (
        <section aria-label="游历日记" className="cv-auto">
          <button type="button" aria-expanded={showDiary} onClick={() => setShowDiary(!showDiary)}
            aria-label={`${showDiary ? "收起" : "展开"}游历日记，共 ${state.travelDiary.length} 条`}
            className="mb-2 flex w-full items-center font-brush text-lg font-black">
            <span><Seal ch="记" /> 游历日记 <span className="text-xs font-normal text-[var(--dim)]">一路际遇的小记 · 最近 {state.travelDiary.length} 条 · {showDiary ? "收起" : "展开查阅"}</span></span>
            <span className="ml-auto text-base text-[var(--accent)]" aria-hidden>{showDiary ? "▾" : "▸"}</span>
          </button>
          {showDiary && (
            <div className="space-y-1.5">
              {state.travelDiary.map((d) => (
                <div key={d.id} className="rounded-xl bg-[var(--surface)] px-3 py-2">
                  <p className="text-sm leading-relaxed">
                    <span className="mr-1.5 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[11px] text-[var(--dim)]">第{d.lifeNo}世 · {d.whenText}</span>
                    <span className="font-song font-bold">{d.eventTitle}</span>
                    <span className="text-[var(--dim)]"> · {d.locationName} · 抉择「{d.optionLabel}」· {d.success ? "得手" : "未成"}</span>
                  </p>
                </div>
              ))}
              <p className="text-xs text-[var(--dim)]">日记只记轻量条目——哪一世、在何处、遇了何事、作了什么抉择、成没成；细枝末节都在编年史里。</p>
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

      {/* ===== 轮回历史页：编年史时间线（第 60 批 U-594/U-595/U-559）——
          全量编年史按世成线、正序排布，可搜索、可按世筛选、可键盘
          逐条导航；前世条目在轮回后仍在此回看。 ===== */}
      {tab === "history" && historySub === "main" && (
      <section aria-label="编年史时间线" className="cv-auto mt-4">
        <h2 className="mb-2 font-brush text-lg font-black"><Seal ch="线" /> 编年史时间线 <span className="text-xs font-normal text-[var(--dim)]">历世纪事一条线 · 前世今生皆可回看</span></h2>
        <ChronicleTimeline chronicle={state.chronicle} />
      </section>
      )}
    </div>
  );
}
