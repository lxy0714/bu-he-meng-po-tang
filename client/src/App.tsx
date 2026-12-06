// 应用外壳：查询/变更接线与视图切换。各视图在独立文件里。

import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import type { ActKind, BeastPrepKind, CommissionKind, DiscipleCraftArgs, DiscipleDispatchArgs, DisperseKind, DrawField, DuelKind, DungeonKind, EconomyKind, EconomyAssetsArgs, CaveRealmArgs, TradeBankArgs, MarketHallArgs, SubCurrencyArgs, CombatBuildArgs, CombatAdvanceArgs, CombatFateArgs, CombatFinaleArgs, ExploreFrontierArgs, CraftGuildArgs, CraftPathsArgs, CraftDepthArgs, StoryArcArgs, StoryArc2Args, StoryArc3Args, SectTurncoatArgs, SettleRoutesArgs, BloodlineArgs, HeirRelayArgs, InheritChoiceArgs, DeviationKitArgs, GatherCraftKind, HerbGardenArgs, LivelihoodArgs, OfficialKind, PointsAttr, QuestKind, RandomExploreMode, RoundGoalKind, SectActivityArgs, SectEstateArgs, SectWorldArgs, SectExpansionArgs, CrossLifeArgs, ExpeditionArgs, DeepDungeonArgs, DeepFrontierArgs, DeepGrowthArgs, DeepMainlineArgs, FinaleArgs, SectGrowthArgs, SectKind, SectGroupArgs, SectLegacyArgs, SectWarArgs, SelfBuryKind, SettingKey, SocialBondsArgs, SocialCircleArgs, SocialDynamicsArgs, SocialKind, SocialLegacyArgs, SocialLifeArgs, SocialRoutesArgs, State, TaskHallKind, TimedEventKind, TribulationStep } from "./types";
import { TREE } from "./tree-data";
import { GameRules } from "./GameRules";
import { MainMenu } from "./MainMenu";
import { Creation } from "./Creation";
import { GameBoard } from "./GameBoard";
import { Encyclopedia } from "./Encyclopedia";
import { SettingsPage } from "./SettingsPage";
import { Seal, ThemeIcon } from "./widgets";
import { FONT_ZOOM, loadAppSettings, resolveTheme, saveAppSettings, useSystemDark, type AppSettings } from "./settings";
import { ambientForLocation, initSfx, playSfx, setAmbient, setMusicScene, setSfxSettings } from "./sfx";

// ---------- 页面报错回传 ----------
// 同一条报错 3 秒内只记一次，避免错误风暴把记录刷满。回传走裸 api 调用
// （不经 React Query），它自己失败时静默——记录链路不能连环报错。
// 桥接失败（Spaces bridge request failed）是宿主桥的临时抖动，不是游戏
// 本身的故障：game-state 读取会自动重试（见下方 stateQ），这类失败一律
// 不记为页面报错，免得控制面板被临时抖动刷满。
function isBridgeFailure(text: string): boolean {
  return text.includes("Spaces bridge request failed");
}
let lastReportKey = "";
let lastReportAt = 0;
function reportPageError(location: string, message: string, detail = "", onDone?: () => void) {
  if (isBridgeFailure(message) || isBridgeFailure(detail)) return;
  const key = `${location}|${message}`;
  const now = Date.now();
  if (key === lastReportKey && now - lastReportAt < 3000) return;
  lastReportKey = key;
  lastReportAt = now;
  const args: { location: string; message: string; detail?: string } = {
    location: location.slice(0, 160) || "页面未知位置",
    message: (message || "未知错误").slice(0, 1000),
  };
  if (detail) args.detail = detail.slice(0, 4000);
  api.reportClientError(args).then(() => onDone?.()).catch(() => { /* 记录失败静默 */ });
}
function errText(e: unknown): { message: string; detail: string } {
  if (e instanceof Error) return { message: e.message || e.name, detail: e.stack ?? "" };
  return { message: String(e), detail: "" };
}

// ---------- app shell ----------

export function App() {
  const queryClient = useQueryClient();
  // U-624：打开游戏先停在主菜单（"menu"），从菜单进各页。
  // U-625：点新游戏先进规则设定页（"setup"，可改、默认推荐值），
  // 确认锁定后才进创建（"game"）；游戏规则页（"rules"）从菜单与
  // 底部导航进入均为只读——本局规则已锁定，服务端同步拒绝修改。
  const [view, setView] = useState<"menu" | "setup" | "game" | "rules" | "encyclopedia" | "settings">("menu");
  // 导航门控（2026-11-16 用户反馈修复）：底部导航是「游戏内」导航，
  // 只在真正进了游戏才出现——置 true 的入口只有两个：主菜单「继续
  // 游戏」直达、或新游戏在规则设定页确认锁定后进创建；「返回主菜单」
  // 时清零。从主菜单进的设置/规则/百科是菜单层页面：不挂底部导航，
  // 只能用页首「返回主菜单」离开。此前设置页（从菜单进入）带着底部
  // 导航，点「首页」就绕过新游戏流程（规则设定 → 确认锁定）直接
  // 进了游戏，没存档时尤其明显；百科（从设定页「查看完整百科」
  // 进入）同理。规则设定页（setup）也因此只许从主菜单「新游戏」
  // 进入：游戏内任何入口都到不了它，游戏内「游戏规则」恒为只读页。
  const [enteredGame, setEnteredGame] = useState(false);
  // 动作失败的页面内明示（2026-11-21 卡死修复）：此前动作失败只回
  // 传记进报错记录（独立控制面板才看得见），游戏里毫无提示，玩家
  // 只觉得「点了没反应」；任一动作失败都在此留一条可见提示（可关
  // 闭），与报错回传并行不悖。
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  // busy 悬挂提示：全局 busy 是全部动作 pending 的合取，任一请求
  // 悬而不落（桥接抖动挂起、永不落定）就会把全盘按钮置灰到天荒
  // 地老——超过阈值仍未落定时明示并给刷新入口（进度都在服务端
  // 存档里，刷新不丢档），不再让玩家对着一盘灰按钮干等。
  const [busyStuck, setBusyStuck] = useState(false);
  // U-621 玩家设置（本机 localStorage）：AI 陪跑连接、主题/字号/动画等
  // 显示偏好。只存本机、不进存档；修改即落盘并即时应用到外壳。
  const [appSettings, setAppSettings] = useState<AppSettings>(() => loadAppSettings());
  const updateSettings = useCallback((next: AppSettings) => { setAppSettings(next); saveAppSettings(next); }, []);
  // game-state 读取对桥接失败自动重试：桥接抖动时多试几次（最多 6 次，
  // 退避 0.6s→12s 封顶），期间一直停留在「正在展开命盘…」，不闪报错；
  // 非桥接的真实错误只按常规重试 2 次后才走失败态。
  const stateQ = useQuery({
    queryKey: ["game-state"],
    queryFn: () => api.getState({}),
    retry: (failureCount, error) => (isBridgeFailure(error instanceof Error ? error.message : String(error)) ? failureCount < 6 : failureCount < 2),
    retryDelay: (attempt) => Math.min(600 * 2 ** attempt, 12000),
  });
  // 页面报错捕获：运行时错误、未处理 Promise 拒绝，以及 React Query 里
  // 数据读取/动作调用失败，统统回传记进报错记录（独立控制面板可查）。
  useEffect(() => {
    const refreshLogs = () => { void queryClient.invalidateQueries({ queryKey: ["error-logs"] }); };
    const onWindowError = (ev: ErrorEvent) => {
      const detail = ev.error instanceof Error ? (ev.error.stack ?? "") : `${ev.filename || ""}:${ev.lineno}:${ev.colno}`;
      reportPageError("页面运行时错误", ev.message || "未知运行时错误", detail, refreshLogs);
    };
    const onRejection = (ev: PromiseRejectionEvent) => {
      const t = errText(ev.reason);
      reportPageError("页面未处理 Promise 拒绝", t.message, t.detail, refreshLogs);
    };
    window.addEventListener("error", onWindowError);
    window.addEventListener("unhandledrejection", onRejection);

    const unsubMutations = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== "updated" || event.mutation.state.status !== "error" || !event.mutation.state.error) return;
      // 控制面板自身的清空/测试动作失败不重复记（面板上会直接显示失败态）。
      const fnText = String(event.mutation.options.mutationFn ?? "");
      if (fnText.includes("clearErrorLogs") || fnText.includes("reportClientError")) return;
      const t = errText(event.mutation.state.error);
      let vars = "";
      try { vars = JSON.stringify(event.mutation.state.variables)?.slice(0, 500) ?? ""; } catch { vars = ""; }
      reportPageError("页面动作调用失败", t.message, [vars ? `调用参数：${vars}` : "", t.detail].filter(Boolean).join("\n"), refreshLogs);
      // 同步在页面内明示（桥接失败是临时抖动、已在回传层过滤，但对
      // 玩家而言同样是「这一下没送出去」，一并明示并给出路）。
      setActionNotice(isBridgeFailure(t.message)
        ? "刚才那一下没能送达（连接抖动），这次操作没有生效——请再点一次。"
        : `刚才那一下没有生效（${t.message}）——请再点一次；若反复出现，可刷新页面，进度已保存在存档里。`);
    });
    const unsubQueries = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated" || event.query.state.status !== "error" || !event.query.state.error) return;
      const key = event.query.queryKey.join("/");
      if (key === "error-logs") return; // 报错记录本身读失败不再套娃
      const t = errText(event.query.state.error);
      reportPageError(`页面数据读取失败 · ${key}`, t.message, t.detail, refreshLogs);
    });
    return () => {
      window.removeEventListener("error", onWindowError);
      window.removeEventListener("unhandledrejection", onRejection);
      unsubMutations();
      unsubQueries();
    };
  }, [queryClient]);

  const apply = (data: State) => queryClient.setQueryData(["game-state"], data);
  const settingM = useMutation({ mutationFn: (a: { key: SettingKey; value: string }) => api.setSetting(a), onSuccess: apply });
  const createM = useMutation({ mutationFn: (a: { name?: string; artifactId?: string }) => api.createCharacter(a), onSuccess: (data) => { apply(data); playSfx("birth"); } });
  const drawM = useMutation({ mutationFn: () => api.drawStart({}), onSuccess: apply });
  // 降生抽选是纯选择状态（候选池已在本地 state 里）：乐观更新，点击瞬间就切换，
  // 不等服务端往返；服务端返回后以其结果为准，失败回滚到点击前。
  const choiceM = useMutation({
    mutationFn: (a: { field: DrawField; random: boolean; value?: string }) => api.setBirthChoice(a),
    onMutate: async (a) => {
      await queryClient.cancelQueries({ queryKey: ["game-state"] });
      const prev = queryClient.getQueryData<State>(["game-state"]);
      const draw = prev?.birthDraw;
      if (prev && draw) {
        const choice = draw[a.field];
        const nextChoice = a.random
          ? { ...choice, random: true, value: choice.pool[Math.floor(Math.random() * choice.pool.length)] ?? choice.value }
          : a.value && choice.pool.includes(a.value)
            ? { ...choice, random: false, value: a.value }
            : choice;
        if (nextChoice !== choice) {
          const nextDraw = { ...draw };
          nextDraw[a.field] = nextChoice;
          queryClient.setQueryData<State>(["game-state"], { ...prev, birthDraw: nextDraw });
        }
      }
      return { prev };
    },
    onError: (_err, _a, context) => { if (context?.prev) queryClient.setQueryData(["game-state"], context.prev); },
    onSuccess: apply,
  });
  const drawTalentsM = useMutation({
    mutationFn: (ids: string[]) => api.setDrawTalents({ talentIds: ids }),
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: ["game-state"] });
      const prev = queryClient.getQueryData<State>(["game-state"]);
      const draw = prev?.birthDraw;
      if (prev && draw) {
        const chosen = ids.filter((id) => draw.talentChoices.some((t) => t.id === id)).slice(0, 1);
        queryClient.setQueryData<State>(["game-state"], { ...prev, birthDraw: { ...draw, chosenTalents: chosen } });
      }
      return { prev };
    },
    onError: (_err, _ids, context) => { if (context?.prev) queryClient.setQueryData(["game-state"], context.prev); },
    onSuccess: apply,
  });
  const sectM = useMutation({ mutationFn: (kind: SectKind) => api.sect({ kind }), onSuccess: apply });
  const sectEstateM = useMutation({ mutationFn: (args: SectEstateArgs) => api.sectEstate(args), onSuccess: apply });
  const sectWorldM = useMutation({ mutationFn: (args: SectWorldArgs) => api.sectWorld(args), onSuccess: apply });
  const sectExpansionM = useMutation({ mutationFn: (args: SectExpansionArgs) => api.sectExpansion(args), onSuccess: apply });
  const crossLifeM = useMutation({ mutationFn: (args: CrossLifeArgs) => api.crossLife(args), onSuccess: apply });
  const expeditionM = useMutation({ mutationFn: (args: ExpeditionArgs) => api.expedition(args), onSuccess: apply });
  const deepDungeonM = useMutation({ mutationFn: (args: DeepDungeonArgs) => api.deepDungeon(args), onSuccess: apply });
  const deepFrontierM = useMutation({ mutationFn: (args: DeepFrontierArgs) => api.deepFrontier(args), onSuccess: apply });
  const deepGrowthM = useMutation({ mutationFn: (args: DeepGrowthArgs) => api.deepGrowth(args), onSuccess: apply });
  const deepMainlineM = useMutation({ mutationFn: (args: DeepMainlineArgs) => api.deepMainline(args), onSuccess: apply });
  const finaleM = useMutation({ mutationFn: (args: FinaleArgs) => api.finale(args), onSuccess: apply });
  const sectActivityM = useMutation({ mutationFn: (args: SectActivityArgs) => api.sectActivity(args), onSuccess: apply });
  const sectWarM = useMutation({ mutationFn: (args: SectWarArgs) => api.sectWar(args), onSuccess: apply });
  const birthSectM = useMutation({ mutationFn: (sectId: string) => api.setBirthSect({ sectId }), onSuccess: apply });
  const dispatchM = useMutation({ mutationFn: (args: DiscipleDispatchArgs) => api.discipleDispatch(args), onSuccess: apply });
  const sectSpecialM = useMutation({ mutationFn: () => api.sectSpecial({}), onSuccess: apply });
  const sectLegacyM = useMutation({ mutationFn: (args: SectLegacyArgs) => api.sectLegacy(args), onSuccess: apply });
  const sectGroupM = useMutation({ mutationFn: (args: SectGroupArgs) => api.sectGroup(args), onSuccess: apply });
  const sectGrowthM = useMutation({ mutationFn: (args: SectGrowthArgs) => api.sectGrowth(args), onSuccess: apply });
  const socialLifeM = useMutation({ mutationFn: (args: SocialLifeArgs) => api.socialLife(args), onSuccess: apply });
  const socialRoutesM = useMutation({ mutationFn: (args: SocialRoutesArgs) => api.socialRoutes(args), onSuccess: apply });
  const socialBondsM = useMutation({ mutationFn: (args: SocialBondsArgs) => api.socialBonds(args), onSuccess: apply });
  const discipleCraftM = useMutation({ mutationFn: (args: DiscipleCraftArgs) => api.discipleCraft(args), onSuccess: apply });
  const socialLegacyM = useMutation({ mutationFn: (args: SocialLegacyArgs) => api.socialLegacy(args), onSuccess: apply });
  const socialDynamicsM = useMutation({ mutationFn: (args: SocialDynamicsArgs) => api.socialDynamics(args), onSuccess: apply });
  const socialCircleM = useMutation({ mutationFn: (args: SocialCircleArgs) => api.socialCircle(args), onSuccess: apply });
  const economyAssetsM = useMutation({ mutationFn: (args: EconomyAssetsArgs) => api.economyAssets(args), onSuccess: apply });
  const caveRealmM = useMutation({ mutationFn: (args: CaveRealmArgs) => api.caveRealm(args), onSuccess: apply });
  const tradeBankM = useMutation({ mutationFn: (args: TradeBankArgs) => api.tradeBank(args), onSuccess: apply });
  const marketHallM = useMutation({ mutationFn: (args: MarketHallArgs) => api.marketHall(args), onSuccess: apply });
  const subCurrencyM = useMutation({ mutationFn: (args: SubCurrencyArgs) => api.subCurrency(args), onSuccess: apply });
  const combatBuildM = useMutation({ mutationFn: (args: CombatBuildArgs) => api.combatBuild(args), onSuccess: apply });
  const combatAdvanceM = useMutation({ mutationFn: (args: CombatAdvanceArgs) => api.combatAdvance(args), onSuccess: apply });
  const combatFateM = useMutation({ mutationFn: (args: CombatFateArgs) => api.combatFate(args), onSuccess: apply });
  const combatFinaleM = useMutation({ mutationFn: (args: CombatFinaleArgs) => api.combatFinale(args), onSuccess: apply });
  const exploreFrontierM = useMutation({ mutationFn: (args: ExploreFrontierArgs) => api.exploreFrontier(args), onSuccess: apply });
  const craftGuildM = useMutation({ mutationFn: (args: CraftGuildArgs) => api.craftGuild(args), onSuccess: apply });
  const craftPathsM = useMutation({ mutationFn: (args: CraftPathsArgs) => api.craftPaths(args), onSuccess: apply });
  const craftDepthM = useMutation({ mutationFn: (args: CraftDepthArgs) => api.craftDepth(args), onSuccess: apply });
  const storyArcM = useMutation({ mutationFn: (args: StoryArcArgs) => api.storyArc(args), onSuccess: apply });
  const storyArc2M = useMutation({ mutationFn: (args: StoryArc2Args) => api.storyArc2(args), onSuccess: apply });
  const storyArc3M = useMutation({ mutationFn: (args: StoryArc3Args) => api.storyArc3(args), onSuccess: apply });
  const sectTurncoatM = useMutation({ mutationFn: (args: SectTurncoatArgs) => api.sectTurncoat(args), onSuccess: apply });
  const settleRoutesM = useMutation({ mutationFn: (args: SettleRoutesArgs) => api.settleRoutes(args), onSuccess: apply });
  const bloodlineM = useMutation({ mutationFn: (args: BloodlineArgs) => api.bloodline(args), onSuccess: apply });
  const heirRelayM = useMutation({ mutationFn: (args: HeirRelayArgs) => api.heirRelay(args), onSuccess: apply });
  const inheritChoiceM = useMutation({ mutationFn: (args: InheritChoiceArgs) => api.inheritChoice(args), onSuccess: apply });
  const deviationKitM = useMutation({ mutationFn: (args: DeviationKitArgs) => api.deviationKit(args), onSuccess: apply });
  const restoreSnapshotM = useMutation({ mutationFn: () => api.restoreSnapshot({}), onSuccess: apply });
  const saveSlotsM = useMutation({ mutationFn: (args: { kind: "stash" | "restore" | "remove"; slot: number }) => api.saveSlots(args), onSuccess: apply });
  const deathTalkM = useMutation({ mutationFn: (target: string) => api.deathTalk({ target }), onSuccess: apply });
  const planM = useMutation({ mutationFn: (steps: { kind: ActKind; count: number }[]) => api.setQuickPlan({ steps: steps as { kind: "cultivate" | "rest" | "alchemy" | "forge" | "farm" | "fish"; count: number }[] }), onSuccess: apply });
  const runPlanM = useMutation({ mutationFn: () => api.runQuickPlan({}), onSuccess: apply });
  const clearPlanM = useMutation({ mutationFn: () => api.clearQuickPlan({}), onSuccess: apply });
  const actM = useMutation({
    mutationFn: (a: { kind: ActKind; trial?: "perfect" | "good" | "poor" }) => api.act({ kind: a.kind, trial: a.trial }),
    onSuccess: (data, a) => {
      apply(data);
      // 美术接入二期：按动作类别的完成音（突破/探索/休整/其余副职不另配：
      // 突破走 lastRoll 监视的突破音、探索的移动感由 travel 覆盖）。
      if (a.kind === "cultivate") playSfx("cultivate");
      else if (a.kind === "alchemy") playSfx("pill-bottle");
      else if (a.kind === "forge") playSfx("forge");
    },
  });
  const tribulationM = useMutation({ mutationFn: (step: TribulationStep) => api.tribulation({ step }), onSuccess: apply });
  // U-419 仙命三选一选定（chooseImmortalFate）：与游戏动作同一条
  // 失败明示链（全局 mutation 订阅），面板按钮自身只看 pendingKey
  // 的 fate: 前缀（见 GameBoard），不被全局 busy 牵连。
  const chooseFateM = useMutation({ mutationFn: (fateId: string) => api.chooseImmortalFate({ fateId }), onSuccess: apply });
  // 第 24 批 U-115 境界特性三选一选定（chooseRealmTrait）：与仙
  // 命同一条失败明示链，面板按钮只看 pendingKey 的 trait: 前缀。
  const chooseTraitM = useMutation({ mutationFn: (traitId: string) => api.chooseRealmTrait({ traitId }), onSuccess: apply });
  // 第 24 批 U-119 封存修为抉择（toggleSealCultivation）：结算
  // 面板内的开关，同一条失败明示链。
  const sealCultM = useMutation({ mutationFn: () => api.toggleSealCultivation({}), onSuccess: apply });
  // 第 25 批（U-108/U-118/U-122/U-117）：庄园双抉择、轮回推演、
  // 蓝图解锁——同一条失败明示链；蓝图按钮只看 pendingKey 的
  // blueprint: 前缀，结算面板按钮只看全局 busy。
  const manorStonesM = useMutation({ mutationFn: () => api.toggleManorStones({}), onSuccess: apply });
  const manorCultM = useMutation({ mutationFn: () => api.toggleManorCult({}), onSuccess: apply });
  const simM = useMutation({ mutationFn: () => api.runSimulation({}), onSuccess: apply });
  const unlockBlueprintM = useMutation({ mutationFn: (blueprintId: string) => api.unlockBlueprint({ blueprintId }), onSuccess: apply });
  // 第 26 批（U-125/U-111/U-126/U-127）：永久属性池加点、星
  // 蕴点亮/重洗、副职传承抉择、道经残卷定向抉择——同一条失
  // 败明示链。
  const permAllocM = useMutation({ mutationFn: (attr: "might" | "speed" | "guard" | "spirit") => api.allocatePermAttr({ attr }), onSuccess: apply });
  const starNodeM = useMutation({ mutationFn: (nodeId: string) => api.allocateStarNode({ nodeId }), onSuccess: apply });
  const starRespecM = useMutation({ mutationFn: () => api.respecStarChart({}), onSuccess: apply });
  const craftInheritM = useMutation({ mutationFn: (kind: "" | "alchemy" | "forge" | "farm" | "fish") => api.selectCraftInherit({ kind }), onSuccess: apply });
  const daoScrollM = useMutation({ mutationFn: (target: "" | "might" | "sense" | "fortune" | "body" | "herb") => api.chooseDaoScroll({ target }), onSuccess: apply });
  // 第 27 批（U-131/U-100）：劫力炼化、残魂复活——同一条失败明示链。
  const refineTribM = useMutation({ mutationFn: () => api.refineTribulationPower({}), onSuccess: apply });
  const reviveM = useMutation({ mutationFn: () => api.reviveRemnant({}), onSuccess: (data) => { apply(data); playSfx("reincarnate"); } });
  // U-432 借尸转生选定/取消：与游戏动作同一条失败明示链（全局
  // mutation 订阅），面板按钮自身只看全局 busy。
  const corpseM = useMutation({ mutationFn: () => api.selectCorpseRebirth({}), onSuccess: apply });
  // 第 16 批（U-014/U-037/U-039/U-042）：主动轮回、功德换机缘、
  // 唤醒秘宝、降生打包。
  const voluntaryM = useMutation({ mutationFn: () => api.voluntaryRebirth({}), onSuccess: apply });
  const meritFateM = useMutation({ mutationFn: (fateId: string) => api.buyMeritFate({ fateId }), onSuccess: apply });
  const awakenM = useMutation({ mutationFn: (artifactId: string) => api.awakenDormantTreasure({ artifactId }), onSuccess: apply });
  const packM = useMutation({ mutationFn: (packId: string) => api.selectBirthPack({ packId }), onSuccess: apply });
  // 第 17 批（U-007/U-022/U-057/U-074）：通天塔闯关、掉落保留
  // 取舍、生死簿勾名、传承 perk 勾选——同一条失败明示链。
  const towerM = useMutation({ mutationFn: () => api.challengeTower({}), onSuccess: apply });
  const dropPickM = useMutation({ mutationFn: (key: string) => api.toggleDropPick({ key }), onSuccess: apply });
  const bookM = useMutation({ mutationFn: (a: { choice: "memory" | "item" | "cancel"; itemKind?: "heal" | "cult" | "brk" }) => api.bookOfLife(a), onSuccess: apply });
  const buyBookM = useMutation({ mutationFn: () => api.buyReincarnationBook({}), onSuccess: apply });
  const devourM = useMutation({ mutationFn: (oreId: string) => api.devourArtifact({ oreId }), onSuccess: apply });
  // 第 20 批（U-069/U-090）：散功重修双形态与购轮回草、全记忆
  // 机会选定——同一条失败明示链。
  const disperseM = useMutation({ mutationFn: (kind: DisperseKind) => api.disperse({ kind }), onSuccess: apply });
  const fullMemoryM = useMutation({ mutationFn: () => api.toggleFullMemory({}), onSuccess: apply });
  // 第 21 批（U-088）：玉简买/升——同一条失败明示链。
  const buyJadeM = useMutation({ mutationFn: () => api.buyJadeSlip({}), onSuccess: apply });
  const verifyShardsM = useMutation({ mutationFn: () => api.verifyShards({}), onSuccess: apply });
  // 第 23 批（U-104）：斩三尸抉择——同一条失败明示链。
  const corpsesM = useMutation({ mutationFn: (a: { part: "good" | "evil" | "self"; choice: "carry" | "leave" | "cut" }) => api.chooseCorpses(a), onSuccess: apply });
  const perkM = useMutation({ mutationFn: (perkId: string) => api.selectLegacyPerk({ perkId }), onSuccess: apply });
  // 第 18 批（U-023/U-025）：中转区选路、承世玉套装重配。
  const routeSelectM = useMutation({ mutationFn: (routeId: string) => api.selectTransitRoute({ routeId }), onSuccess: apply });
  const jadePassiveM = useMutation({ mutationFn: (passiveId: string) => api.toggleJadePassive({ passiveId }), onSuccess: apply });
  // U-027 转世身选定 / U-049 结算词条选定 / U-029 天赋取舍：与游戏
  // 动作同一条失败明示链（全局 mutation 订阅），面板按钮只看 busy。
  const bodyM = useMutation({ mutationFn: (idx: number) => api.selectRebirthBody({ idx }), onSuccess: apply });
  const boonM = useMutation({ mutationFn: (talentId: string) => api.selectBoonTalent({ talentId }), onSuccess: apply });
  const keepTalentM = useMutation({ mutationFn: (talentId: string) => api.toggleSettlementTalent({ talentId }), onSuccess: apply });
  // 第 15 批：U-031 评分选天赋 / U-033 成就抽奖 / U-034 固定天赋 /
  // U-035 固化命格 / U-040 道果两用——同一条失败明示链，按钮只看 busy。
  const scoreTalentM = useMutation({ mutationFn: (talentId: string) => api.selectScoreTalent({ talentId }), onSuccess: apply });
  const lotteryM = useMutation({ mutationFn: () => api.talentLotteryDraw({}), onSuccess: apply });
  const fixTalentM = useMutation({ mutationFn: (talentId: string) => api.fixTalent({ talentId }), onSuccess: apply });
  const solidifyM = useMutation({ mutationFn: () => api.solidifyDestiny({}), onSuccess: apply });
  const daoRootM = useMutation({ mutationFn: () => api.daoFruitRoot({}), onSuccess: apply });
  const daoTechM = useMutation({ mutationFn: (techniqueId: string) => api.daoFruitTechnique({ techniqueId }), onSuccess: apply });
  // U-433 寿元回溯发动：与游戏动作同一条失败明示链（全局
  // mutation 订阅），按钮自身只看 pendingKey 的 retro: 前缀。
  // 回溯是状态定额结算（机会+寿元）——不做桥接失败自动重试，
  // 与全盘游戏动作同一口径（重试可能重复扣寿元）。
  const retroM = useMutation({ mutationFn: (npcId: string) => api.retrocognize({ npcId }), onSuccess: apply });
  const randomExploreM = useMutation({ mutationFn: (mode: RandomExploreMode) => api.randomExplore({ mode }), onSuccess: apply });
  const sweepM = useMutation({ mutationFn: () => api.sweep({}), onSuccess: apply });
  const startGridM = useMutation({ mutationFn: () => api.startGrid({}), onSuccess: apply });
  const flipGridM = useMutation({ mutationFn: (idx: number) => api.flipGridCell({ cellIdx: idx }), onSuccess: apply });
  const closeGridM = useMutation({ mutationFn: () => api.closeGrid({}), onSuccess: apply });
  const chooseM = useMutation({ mutationFn: (idx: number) => api.chooseOption({ optionIdx: idx }), onSuccess: apply });
  const routeM = useMutation({ mutationFn: (idx: number) => api.chooseRouteNode({ nodeIdx: idx }), onSuccess: apply });
  const abandonRouteM = useMutation({ mutationFn: () => api.abandonRoute({}), onSuccess: apply });
  const travelM = useMutation({ mutationFn: (id: string) => api.travel({ locationId: id }), onSuccess: apply });
  const buryM = useMutation({ mutationFn: (id: string) => api.buryTreasure({ treasureId: id }), onSuccess: apply });
  // U-423 亲手埋宝 / 取回埋宝：与游戏动作同一条失败明示链（全局
  // mutation 订阅），按钮自身只看 pendingKey 的 buryitem: /
  // selfburied: 前缀。取回是斗法类动作——不做桥接失败自动重试
  //（重试会重复结算，与全盘游戏动作同一口径）。
  const buryItemM = useMutation({ mutationFn: (a: { itemKind: SelfBuryKind; itemId: string }) => api.buryItem({ itemKind: a.itemKind, itemId: a.itemId }), onSuccess: apply });
  const retrieveBuriedM = useMutation({ mutationFn: () => api.retrieveSelfBuried({}), onSuccess: (data) => { apply(data); playSfx("pickup"); } });
  // U-424 封印 / 寻回道蕴珠：与游戏动作同一条失败明示链（全局
  // mutation 订阅），按钮自身只看 pendingKey 的 daoyun: 前缀。
  // 寻回是纯登记动作（无战斗无判定）——同样不做桥接失败自动
  // 重试，与全盘游戏动作同一口径。
  const sealDaoyunM = useMutation({ mutationFn: (amount: number) => api.sealDaoyun({ amount }), onSuccess: apply });
  const retrieveDaoyunM = useMutation({ mutationFn: () => api.retrieveDaoyun({}), onSuccess: (data) => { apply(data); playSfx("pickup"); } });
  const jadeM = useMutation({ mutationFn: () => api.sacrificeJade({}), onSuccess: apply });
  const prepareM = useMutation({ mutationFn: () => api.prepareReincarnation({}), onSuccess: apply });
  const allocateM = useMutation({ mutationFn: (a: { attr: PointsAttr; delta: number }) => api.allocatePoints(a), onSuccess: apply });
  const buyBoonM = useMutation({ mutationFn: (boonId: string) => api.buyBirthBoon({ boonId }), onSuccess: apply });
  const resetDrawM = useMutation({ mutationFn: () => api.resetDrawWithPoints({}), onSuccess: apply });
  const keepsakeM = useMutation({ mutationFn: (a: { kind: "artifact" | "technique" | "treasure" | "destiny"; id: string; locationId?: string }) => api.selectKeepsake(a), onSuccess: apply });
  const freeTechM = useMutation({ mutationFn: (techniqueId: string) => api.selectFreeTechnique({ techniqueId }), onSuccess: apply });
  // U-051 入门前世功法 / U-065 三选一继承抉择 / U-043 死前埋宝
  // 与取回：与游戏动作同一条失败明示链（全局 mutation 订阅）。
  const entryTechM = useMutation({ mutationFn: (techniqueId: string) => api.selectEntryTechnique({ techniqueId }), onSuccess: apply });
  const focusM = useMutation({ mutationFn: (focus: "talent" | "cultivation" | "artifact" | "") => api.selectInheritFocus({ focus }), onSuccess: apply });
  const buryDeathCacheM = useMutation({ mutationFn: (a: { locationId: string; stones: number; pillHeal: number; pillCult: number; pillBrk: number; oreId: string; oreCount: number }) => api.buryDeathCache(a), onSuccess: apply });
  const retrieveDeathCacheM = useMutation({ mutationFn: () => api.retrieveDeathCache({}), onSuccess: (data) => { apply(data); playSfx("pickup"); } });
  // 第 14 批：U-010 土地庙取回 / U-011 图鉴法宝领取（成功拾取音）。
  const claimNodeCacheM = useMutation({ mutationFn: () => api.claimNodeCache({}), onSuccess: (data) => { apply(data); playSfx("pickup"); } });
  const claimCodexArtifactM = useMutation({ mutationFn: () => api.claimCodexArtifact({}), onSuccess: (data) => { apply(data); playSfx("pickup"); } });
  const reincM = useMutation({ mutationFn: (name: string) => api.reincarnate(name ? { name } : {}), onSuccess: (data) => { apply(data); playSfx("reincarnate"); } });
  const fightM = useMutation({
    mutationFn: (a: { enemyId: string; satchel?: ("heal" | "cult")[]; needle?: boolean }) => api.fight(a.needle || (a.satchel && a.satchel.length > 0) ? a : { enemyId: a.enemyId }),
    onSuccess: (data) => {
      apply(data);
      // 斗法结算音：按返回 state 的 lastRoll 成败（命中/受击）。
      const lr = data.character?.lastRoll;
      if (lr) playSfx(lr.success ? "fight-hit" : "fight-hurt");
    },
  });
  // U-360 虚神界切磋 / U-364 蓄力姿态（第 7 批斗法扩展）。
  const sparM = useMutation({ mutationFn: (enemyId: string) => api.spar({ enemyId }), onSuccess: apply });
  const stanceM = useMutation({ mutationFn: (on: boolean) => api.stance({ on }), onSuccess: apply });
  // U-347 地牢速通 / U-359 约战闭环（第 8 批斗法扩展）。
  const dungeonM = useMutation({ mutationFn: (kind: DungeonKind) => api.dungeon({ kind }), onSuccess: apply });
  const duelM = useMutation({ mutationFn: (a: { kind: DuelKind; enemyId?: string; choice?: "fame" | "feud" }) => api.duel(a), onSuccess: apply });
  const bossM = useMutation({ mutationFn: () => api.challengeBreakthroughBoss({}), onSuccess: apply });
  const economyM = useMutation({
    mutationFn: (kind: EconomyKind) => api.economy({ kind }),
    onSuccess: (data, kind) => {
      apply(data);
      if (kind === "buyHeal" || kind === "buyCult" || kind === "buyBreak") playSfx("coin-buy");
      else if (kind === "sellPills") playSfx("coin-sell");
      else if (kind === "useHeal" || kind === "useCult" || kind === "useBreak") playSfx("pill");
    },
  });
  const socialM = useMutation({ mutationFn: (a: { kind: SocialKind; relationId?: string }) => api.social(a.relationId ? { kind: a.kind, relationId: a.relationId } : { kind: a.kind }), onSuccess: apply });
  const forgeM = useMutation({ mutationFn: (tier: number) => api.forgeArtifact({ tier }), onSuccess: apply });
  const buyOreM = useMutation({ mutationFn: (tier: number) => api.buyOre({ tier }), onSuccess: apply });
  const commissionM = useMutation({ mutationFn: (a: { kind: CommissionKind; commissionId: string }) => api.commission(a), onSuccess: (data, a) => { apply(data); if (a.kind === "claim") playSfx("success"); } });
  const questM = useMutation({ mutationFn: (a: { kind: QuestKind; questId: string; optionId?: string }) => api.quest(a.optionId ? { kind: a.kind, questId: a.questId, optionId: a.optionId } : { kind: a.kind, questId: a.questId }), onSuccess: (data, a) => { apply(data); if (a.kind === "claim") playSfx("success"); } });
  const goalM = useMutation({ mutationFn: (a: { kind: RoundGoalKind; goalId?: string }) => api.roundGoal(a.goalId ? { kind: a.kind, goalId: a.goalId } : { kind: a.kind }), onSuccess: apply });
  const regretTodoM = useMutation({ mutationFn: (index: number) => api.regretTodo({ index }), onSuccess: apply });
  const craftSigninM = useMutation({ mutationFn: (kind: "stones" | "ore") => api.craftSignin({ kind }), onSuccess: apply });
  const timedM = useMutation({ mutationFn: (a: { kind: TimedEventKind; timedId: string }) => api.timedEvent(a), onSuccess: apply });
  const beastPrepM = useMutation({ mutationFn: (kind: BeastPrepKind) => api.beastPrep({ kind }), onSuccess: apply });
  const livelihoodM = useMutation({ mutationFn: (a: LivelihoodArgs) => api.livelihood(a), onSuccess: apply });
  // 第 12 批副职扩展：灵田种植线 / 心得帖 / 凡人职业打工 / 仙官
  // 杂役 / 任务大厅 / 采集制作。
  const herbGardenM = useMutation({ mutationFn: (a: HerbGardenArgs) => api.herbGarden(a), onSuccess: apply });
  const craftPostM = useMutation({ mutationFn: (postId: string) => api.craftPost({ postId }), onSuccess: apply });
  const mortalWorkM = useMutation({ mutationFn: () => api.mortalWork({}), onSuccess: apply });
  const officialDutyM = useMutation({ mutationFn: (a: { kind: OfficialKind; postId?: string }) => api.officialDuty(a.postId ? { kind: a.kind, postId: a.postId } : { kind: a.kind }), onSuccess: apply });
  const taskHallM = useMutation({ mutationFn: (a: { kind: TaskHallKind; taskId: string }) => api.taskHall(a), onSuccess: apply });
  const gatherCraftM = useMutation({ mutationFn: (a: { kind: GatherCraftKind; recipeId?: string }) => api.gatherCraft(a.recipeId ? { kind: a.kind, recipeId: a.recipeId } : { kind: a.kind }), onSuccess: apply });
  // 散功重开是幂等动作（重复执行结果相同），桥接失败时自动重试
  // 3 次——2026-11-20 用户实测 bug：主菜单输完「不后悔」点确认，
  // 那次调用失败、确认弹窗又抢先关闭，失败提示被全屏菜单盖住，
  // 存档没清也无从重试，表现为「无法开新游戏」。除重试外，菜单/
  // 设置页的确认弹窗改成成功前不关、失败在弹窗内明示可重试
  //（见 MainMenu / SettingsPage 的 resetFailed 处理）；游戏动作的
  // 不重试口径不变（那些动作重试会重复结算，散功不会）。
  const resetM = useMutation({
    mutationFn: () => api.resetAll({}),
    onSuccess: apply,
    retry: (failureCount, error) => (isBridgeFailure(error instanceof Error ? error.message : String(error)) ? failureCount < 3 : false),
    retryDelay: (attempt) => Math.min(800 * 2 ** attempt, 6000),
  });
  // 创建角色不做保存：尚无角色、无前世（第一世创建未完成）时离开
  // 创建 = 放弃这次降生——服务端作废残留的降生抽选并解锁规则，
  // 退出就当退出了。已有角色/前世的进行中存档不受影响。
  const abandonM = useMutation({ mutationFn: () => api.abandonCreation({}), onSuccess: apply });
  const abandonMutate = abandonM.mutate;
  const abandonIfUnfinishedCreation = useCallback(() => {
    const s = queryClient.getQueryData<State>(["game-state"]);
    if (s && !s.character && s.lives.length === 0 && (s.birthDraw || s.rulesLocked)) abandonMutate();
  }, [queryClient, abandonMutate]);
  // U-625：规则设定页确认——服务端锁定本局规则后进创建。
  const lockRulesM = useMutation({
    mutationFn: () => api.confirmRules({}),
    onSuccess: (data) => { apply(data); setEnteredGame(true); setView("game"); },
  });
  // U-625：设定页一键恢复全部推荐——逐条顺序调用 setSetting（每次
  // 都以服务端返回的最新状态为准，避免并发写互相覆盖），最后一份
  // 响应即全部恢复后的状态。
  const [restoringAll, setRestoringAll] = useState(false);
  const restoreAllRecommended = useCallback(async () => {
    const cur = queryClient.getQueryData<State>(["game-state"]);
    if (!cur || restoringAll) return;
    setRestoringAll(true);
    try {
      let latest: State = cur;
      for (const n of TREE) {
        const rec = n.options.find((o) => o.recommended)?.value;
        if (rec !== undefined && latest.settings[n.key].value !== rec) {
          latest = await api.setSetting({ key: n.key, value: rec });
        }
      }
      apply(latest);
    } catch { /* 失败走全局报错回传；已恢复的条目以服务端为准，下次读取对齐 */ }
    setRestoringAll(false);
  }, [queryClient, restoringAll]);
  const busy = settingM.isPending || createM.isPending || actM.isPending || tribulationM.isPending || chooseFateM.isPending || corpseM.isPending || bodyM.isPending || boonM.isPending || keepTalentM.isPending || scoreTalentM.isPending || lotteryM.isPending || fixTalentM.isPending || solidifyM.isPending || daoRootM.isPending || daoTechM.isPending || retroM.isPending || randomExploreM.isPending || sweepM.isPending || startGridM.isPending || flipGridM.isPending || closeGridM.isPending || chooseM.isPending || routeM.isPending || abandonRouteM.isPending || travelM.isPending || reincM.isPending || prepareM.isPending || allocateM.isPending || buyBoonM.isPending || resetDrawM.isPending || keepsakeM.isPending || buryM.isPending || buryItemM.isPending || retrieveBuriedM.isPending || sealDaoyunM.isPending || retrieveDaoyunM.isPending || jadeM.isPending || choiceM.isPending || drawTalentsM.isPending || sectM.isPending || planM.isPending || runPlanM.isPending || clearPlanM.isPending || fightM.isPending || sparM.isPending || stanceM.isPending || dungeonM.isPending || duelM.isPending || bossM.isPending || economyM.isPending || livelihoodM.isPending || socialM.isPending || commissionM.isPending || questM.isPending || goalM.isPending || timedM.isPending || beastPrepM.isPending || forgeM.isPending || buyOreM.isPending || freeTechM.isPending || entryTechM.isPending || focusM.isPending || buryDeathCacheM.isPending || retrieveDeathCacheM.isPending || claimNodeCacheM.isPending || claimCodexArtifactM.isPending || regretTodoM.isPending || craftSigninM.isPending || herbGardenM.isPending || craftPostM.isPending || mortalWorkM.isPending || officialDutyM.isPending || taskHallM.isPending || gatherCraftM.isPending || voluntaryM.isPending || meritFateM.isPending || awakenM.isPending || packM.isPending || towerM.isPending || dropPickM.isPending || bookM.isPending || perkM.isPending || routeSelectM.isPending || jadePassiveM.isPending || buyBookM.isPending || devourM.isPending || disperseM.isPending || fullMemoryM.isPending || buyJadeM.isPending || verifyShardsM.isPending || corpsesM.isPending || manorStonesM.isPending || manorCultM.isPending || simM.isPending || unlockBlueprintM.isPending || refineTribM.isPending || reviveM.isPending || sectEstateM.isPending || sectWorldM.isPending || sectExpansionM.isPending || crossLifeM.isPending || expeditionM.isPending || deepDungeonM.isPending || deepFrontierM.isPending || deepGrowthM.isPending || deepMainlineM.isPending || finaleM.isPending || sectActivityM.isPending || sectWarM.isPending || birthSectM.isPending || dispatchM.isPending || sectSpecialM.isPending || sectLegacyM.isPending || sectGroupM.isPending || sectGrowthM.isPending || socialLifeM.isPending || socialRoutesM.isPending || socialBondsM.isPending || discipleCraftM.isPending || socialLegacyM.isPending || socialDynamicsM.isPending || socialCircleM.isPending || economyAssetsM.isPending || caveRealmM.isPending || tradeBankM.isPending || marketHallM.isPending || subCurrencyM.isPending || deathTalkM.isPending || deviationKitM.isPending || restoreSnapshotM.isPending;
  const pendingKey: string | null =
    retroM.isPending ? `retro:${retroM.variables}` :
    buryItemM.isPending ? `buryitem:${buryItemM.variables.itemKind}:${buryItemM.variables.itemId}` :
    retrieveBuriedM.isPending ? "selfburied:retrieve" :
    retrieveDeathCacheM.isPending ? "deathcache:retrieve" :
    claimNodeCacheM.isPending ? "nodecache:claim" :
    claimCodexArtifactM.isPending ? "codex:claim" :
    sealDaoyunM.isPending ? "daoyun:seal" :
    retrieveDaoyunM.isPending ? "daoyun:retrieve" :
    chooseFateM.isPending ? `fate:${chooseFateM.variables}` :
    chooseTraitM.isPending ? `trait:${chooseTraitM.variables}` :
    tribulationM.isPending ? `tribulation:${tribulationM.variables}` :
    bossM.isPending ? "boss" :
    startGridM.isPending ? "grid:start" :
    flipGridM.isPending ? `grid:flip:${flipGridM.variables}` :
    closeGridM.isPending ? "grid:close" :
    randomExploreM.isPending ? `rx:${randomExploreM.variables}` :
    sweepM.isPending ? "sweep" :
    sectEstateM.isPending ? `estate:${sectEstateM.variables.kind}` :
    sectWorldM.isPending ? `sectworld:${sectWorldM.variables.kind}` :
    sectActivityM.isPending ? `activity:${sectActivityM.variables.kind}` :
    sectWarM.isPending ? `war:${sectWarM.variables.kind}` :
    dispatchM.isPending ? `dispatch:${dispatchM.variables.kind}` :
    sectSpecialM.isPending ? "war:special" :
    sectLegacyM.isPending ? `legacy:${sectLegacyM.variables.kind}` :
    sectGroupM.isPending ? `group:${sectGroupM.variables.kind}` :
    sectGrowthM.isPending ? `growth:${sectGrowthM.variables.kind}` :
    socialLifeM.isPending ? `sociallife:${socialLifeM.variables.kind}:${socialLifeM.variables.relationId ?? ""}` :
    socialRoutesM.isPending ? `socialroutes:${socialRoutesM.variables.kind}:${socialRoutesM.variables.relationId ?? ""}` :
    socialBondsM.isPending ? `socialbonds:${socialBondsM.variables.kind}:${socialBondsM.variables.relationId ?? socialBondsM.variables.npcId ?? ""}` :
    socialLegacyM.isPending ? `sociallegacy:${socialLegacyM.variables.kind}:${socialLegacyM.variables.relationId ?? socialLegacyM.variables.npcId ?? ""}` :
    socialDynamicsM.isPending ? `socialdynamics:${socialDynamicsM.variables.kind}:${socialDynamicsM.variables.relationId ?? socialDynamicsM.variables.npcId ?? socialDynamicsM.variables.factionId ?? ""}` :
    socialCircleM.isPending ? `socialcircle:${socialCircleM.variables.kind}:${socialCircleM.variables.relationId ?? socialCircleM.variables.postId ?? socialCircleM.variables.beastId ?? ""}` :
    economyAssetsM.isPending ? `economyassets:${economyAssetsM.variables.kind}:${economyAssetsM.variables.itemId ?? economyAssetsM.variables.recipeId ?? ""}` :
    caveRealmM.isPending ? `caverealm:${caveRealmM.variables.kind}:${caveRealmM.variables.itemId ?? ""}:${caveRealmM.variables.toKind ?? ""}` :
    tradeBankM.isPending ? `tradebank:${tradeBankM.variables.kind}:${tradeBankM.variables.itemId ?? tradeBankM.variables.stoneId ?? tradeBankM.variables.partyId ?? ""}:${tradeBankM.variables.venue ?? ""}` :
    marketHallM.isPending ? `markethall:${marketHallM.variables.kind}:${marketHallM.variables.itemId ?? marketHallM.variables.packId ?? ""}` :
    subCurrencyM.isPending ? `subcurrency:${subCurrencyM.variables.kind}:${subCurrencyM.variables.itemId ?? ""}` :
    discipleCraftM.isPending ? `disciplecraft:${discipleCraftM.variables.kind}:${discipleCraftM.variables.discipleId}` :
    deathTalkM.isPending ? `deathtalk:${deathTalkM.variables}` :
    deviationKitM.isPending ? `deviation:${deviationKitM.variables.kind}` :
    restoreSnapshotM.isPending ? "snapshot:restore" :
    actM.isPending ? `act:${actM.variables}` :
    chooseM.isPending ? `choose:${chooseM.variables}` :
    routeM.isPending ? `route:${routeM.variables}` :
    travelM.isPending ? `travel:${travelM.variables}` :
    fightM.isPending ? `fight:${fightM.variables.enemyId}` :
    sparM.isPending ? `spar:${sparM.variables}` :
    stanceM.isPending ? "stance" :
    dungeonM.isPending ? `dungeon:${dungeonM.variables}` :
    duelM.isPending ? `duel:${duelM.variables.kind}` :
    economyM.isPending ? `eco:${economyM.variables}` :
    socialM.isPending ? `social:${socialM.variables.kind}:${socialM.variables.relationId ?? ""}` :
    commissionM.isPending ? `commission:${commissionM.variables.kind}:${commissionM.variables.commissionId}` :
    questM.isPending ? `quest:${questM.variables.kind}:${questM.variables.questId}` :
    goalM.isPending ? `goal:${goalM.variables.kind}:${goalM.variables.goalId ?? ""}` :
    regretTodoM.isPending ? `regrettodo:${regretTodoM.variables}` :
    craftSigninM.isPending ? `craftsignin:${craftSigninM.variables}` :
    forgeM.isPending ? `forge:${forgeM.variables}` :
    buyOreM.isPending ? `buyore:${buyOreM.variables}` :
    timedM.isPending ? `timed:${timedM.variables.kind}:${timedM.variables.timedId}` :
    beastPrepM.isPending ? `beastprep:${beastPrepM.variables}` :
    livelihoodM.isPending ? `livelihood:${livelihoodM.variables.kind}` :
    herbGardenM.isPending ? `herbgarden:${herbGardenM.variables.kind}` :
    craftPostM.isPending ? `craftpost:${craftPostM.variables}` :
    mortalWorkM.isPending ? "mortalwork" :
    officialDutyM.isPending ? `official:${officialDutyM.variables.kind}` :
    taskHallM.isPending ? `taskhall:${taskHallM.variables.kind}:${taskHallM.variables.taskId}` :
    gatherCraftM.isPending ? `gathercraft:${gatherCraftM.variables.kind}` :
    disperseM.isPending ? `disperse:${disperseM.variables}` :
    buyJadeM.isPending ? "buyjade" :
    verifyShardsM.isPending ? "verifyshards" :
    corpsesM.isPending ? `corpses:${corpsesM.variables.part}` :
    fullMemoryM.isPending ? "fullmemory" :
    unlockBlueprintM.isPending ? `blueprint:${unlockBlueprintM.variables}` :
    planM.isPending || runPlanM.isPending ? "plan" : null;

  // busy 悬挂看门狗：busy 持续 20 秒仍未落定，多半是某个请求悬而
  // 不落（桥接挂起），置灰会一直持续——亮出恢复提示（见渲染处）。
  useEffect(() => {
    if (!busy) { setBusyStuck(false); return; }
    const t = setTimeout(() => setBusyStuck(true), 20000);
    return () => clearTimeout(t);
  }, [busy]);

  const onChoice = (field: DrawField, random: boolean, value?: string) => choiceM.mutate({ field, random, value });
  const onTalents = (ids: string[]) => drawTalentsM.mutate(ids);

  // 传给子视图 effect 的回调必须身份稳定：内联箭头每次渲染都是新函数，
  // 曾让轮回面板的自动结算 effect 随渲染反复重发 prepare、触发 React
  // #185 更新循环。mutate 本身身份稳定，包一层 useCallback 即可。
  const prepareMutate = prepareM.mutate;
  const onPrepareStable = useCallback(() => prepareMutate(), [prepareMutate]);
  const drawMutate = drawM.mutate;
  const onDrawStable = useCallback(() => drawMutate(), [drawMutate]);

  const state = stateQ.data;
  const boardProps = state ? {
    state, busy, pendingKey,
    // 第 61 批 U-622：AI 陪跑面板的设置与去设置页入口。
    appSettings, onOpenSettings: () => setView("settings"),
    // 待决事件弹窗（EventModal）的提交状态：pending 供弹窗侦测结
    // 算落定，isError/error 供弹窗内错误呈现。onChoose 每次提交前
    // 先 reset 清掉上一次的失败态，弹窗内手动重试不背旧错误。
    choosePending: chooseM.isPending, chooseFailed: chooseM.isError,
    chooseErrorText: chooseM.isError ? errText(chooseM.error).message : null,
    onAct: (k: ActKind, trial?: "perfect" | "good" | "poor") => { playSfx("click"); actM.mutate({ kind: k, trial }); }, onTribulation: (step: TribulationStep) => tribulationM.mutate(step), onChooseImmortalFate: (fateId: string) => chooseFateM.mutate(fateId), onChooseRealmTrait: (traitId: string) => chooseTraitM.mutate(traitId), onToggleSealCultivation: () => sealCultM.mutate(), onToggleManorStones: () => manorStonesM.mutate(), onToggleManorCult: () => manorCultM.mutate(), onRunSimulation: () => simM.mutate(), onUnlockBlueprint: (id: string) => unlockBlueprintM.mutate(id), onAllocatePermAttr: (attr: "might" | "speed" | "guard" | "spirit") => permAllocM.mutate(attr), onAllocateStarNode: (nodeId: string) => starNodeM.mutate(nodeId), onRespecStarChart: () => starRespecM.mutate(), onRefineTribulation: () => refineTribM.mutate(), onReviveRemnant: () => reviveM.mutate(), onSelectCraftInherit: (kind: "" | "alchemy" | "forge" | "farm" | "fish") => craftInheritM.mutate(kind), onChooseDaoScroll: (target: "" | "might" | "sense" | "fortune" | "body" | "herb") => daoScrollM.mutate(target), onSelectCorpseRebirth: () => corpseM.mutate(), onRetrocognize: (npcId: string) => retroM.mutate(npcId), onRandomExplore: (mode: RandomExploreMode) => randomExploreM.mutate(mode), onSweep: () => { playSfx("click"); sweepM.mutate(); },
    onStartGrid: () => startGridM.mutate(), onFlipGridCell: (idx: number) => flipGridM.mutate(idx), onCloseGrid: () => closeGridM.mutate(),
    onChoose: (i: number) => { chooseM.reset(); chooseM.mutate(i); },
    onChooseRouteNode: (i: number) => routeM.mutate(i), onAbandonRoute: () => abandonRouteM.mutate(),
    onTravel: (id: string) => { playSfx("travel"); travelM.mutate(id); }, onBury: (id: string) => buryM.mutate(id), onJade: () => jadeM.mutate(),
    onBuryItem: (itemKind: SelfBuryKind, itemId: string) => buryItemM.mutate({ itemKind, itemId }),
    onRetrieveSelfBuried: () => retrieveBuriedM.mutate(),
    onSealDaoyun: (amount: number) => sealDaoyunM.mutate(amount),
    onRetrieveDaoyun: () => retrieveDaoyunM.mutate(),
    onPrepare: onPrepareStable, prepareFailed: prepareM.isError,
    onAllocatePoints: (attr: PointsAttr, delta: number) => allocateM.mutate({ attr, delta }),
    onBuyBoon: (boonId: string) => buyBoonM.mutate(boonId),
    onResetDraw: () => resetDrawM.mutate(),
    onKeepsake: (kind: "artifact" | "technique" | "treasure" | "destiny", id: string, locationId?: string) => keepsakeM.mutate({ kind, id, locationId }),
    onSelectFreeTechnique: (id: string) => freeTechM.mutate(id),
    onSelectEntryTechnique: (id: string) => entryTechM.mutate(id),
    onSelectInheritFocus: (focus: "talent" | "cultivation" | "artifact" | "") => focusM.mutate(focus),
    onBuryDeathCache: (a: { locationId: string; stones: number; pillHeal: number; pillCult: number; pillBrk: number; oreId: string; oreCount: number }) => buryDeathCacheM.mutate(a),
    onRetrieveDeathCache: () => retrieveDeathCacheM.mutate(),
    onClaimNodeCache: () => claimNodeCacheM.mutate(),
    onClaimCodexArtifact: () => claimCodexArtifactM.mutate(),
    onSelectBody: (idx: number) => bodyM.mutate(idx),
    onSelectBoon: (talentId: string) => boonM.mutate(talentId),
    onSelectScoreTalent: (talentId: string) => scoreTalentM.mutate(talentId),
    onTalentLotteryDraw: () => lotteryM.mutate(),
    onFixTalent: (talentId: string) => fixTalentM.mutate(talentId),
    onSolidifyDestiny: () => solidifyM.mutate(),
    onDaoFruitRoot: () => daoRootM.mutate(),
    onDaoFruitTechnique: (techniqueId: string) => daoTechM.mutate(techniqueId),
    onToggleKeepTalent: (talentId: string) => keepTalentM.mutate(talentId),
    onBuyMeritFate: (fateId: string) => meritFateM.mutate(fateId),
    onAwakenTreasure: (artifactId: string) => awakenM.mutate(artifactId),
    onSelectPack: (packId: string) => packM.mutate(packId),
    onChallengeTower: () => towerM.mutate(),
    onToggleDropPick: (key: string) => dropPickM.mutate(key),
    onBookOfLife: (choice: "memory" | "item" | "cancel", itemKind?: "heal" | "cult" | "brk") => bookM.mutate(itemKind ? { choice, itemKind } : { choice }),
    onBuyReincarnationBook: () => buyBookM.mutate(),
    onDevourArtifact: (oreId: string) => devourM.mutate(oreId),
    onDisperse: (kind: DisperseKind) => { playSfx("click"); disperseM.mutate(kind); },
    onBuyJadeSlip: () => { playSfx("click"); buyJadeM.mutate(); },
    onVerifyShards: () => { playSfx("click"); verifyShardsM.mutate(); },
    onToggleFullMemory: () => fullMemoryM.mutate(),
    onChooseCorpses: (part: "good" | "evil" | "self", choice: "carry" | "leave" | "cut") => corpsesM.mutate({ part, choice }),
    onSelectPerk: (perkId: string) => perkM.mutate(perkId),
    onSelectRoute: (routeId: string) => routeSelectM.mutate(routeId),
    onToggleJadePassive: (passiveId: string) => jadePassiveM.mutate(passiveId),
    onVoluntaryRebirth: () => voluntaryM.mutate(),
    onReincarnate: (name: string) => reincM.mutate(name),
    onDraw: onDrawStable, drawing: drawM.isPending, onChoice, onTalents,
    onSect: (kind: SectKind) => { playSfx("click"); sectM.mutate(kind); },
    onSectEstate: (args: SectEstateArgs) => { playSfx("click"); sectEstateM.mutate(args); },
    onSectWorld: (args: SectWorldArgs) => { playSfx("click"); sectWorldM.mutate(args); },
    onSectExpansion: (args: SectExpansionArgs) => { playSfx("click"); sectExpansionM.mutate(args); },
    onCrossLife: (args: CrossLifeArgs) => { playSfx("click"); crossLifeM.mutate(args); },
    onExpedition: (args: ExpeditionArgs) => { playSfx("click"); expeditionM.mutate(args); },
    onDeepDungeon: (args: DeepDungeonArgs) => { playSfx("click"); deepDungeonM.mutate(args); },
    onDeepFrontier: (args: DeepFrontierArgs) => { playSfx("click"); deepFrontierM.mutate(args); },
    onDeepGrowth: (args: DeepGrowthArgs) => { playSfx("click"); deepGrowthM.mutate(args); },
    onDeepMainline: (args: DeepMainlineArgs) => { playSfx("click"); deepMainlineM.mutate(args); },
    onFinale: (args: FinaleArgs) => { playSfx("click"); finaleM.mutate(args); },
    onSectLegacy: (args: SectLegacyArgs) => { playSfx("click"); sectLegacyM.mutate(args); },
    onSectGroup: (args: SectGroupArgs) => { playSfx("click"); sectGroupM.mutate(args); },
    onSectGrowth: (args: SectGrowthArgs) => { playSfx("click"); sectGrowthM.mutate(args); },
    onSocialLife: (args: SocialLifeArgs) => { playSfx("click"); socialLifeM.mutate(args); },
    onSocialRoutes: (args: SocialRoutesArgs) => { playSfx("click"); socialRoutesM.mutate(args); },
    onSocialBonds: (args: SocialBondsArgs) => { playSfx("click"); socialBondsM.mutate(args); },
    onSocialLegacy: (args: SocialLegacyArgs) => { playSfx("click"); socialLegacyM.mutate(args); },
    onSocialDynamics: (args: SocialDynamicsArgs) => { playSfx("click"); socialDynamicsM.mutate(args); },
    onSocialCircle: (args: SocialCircleArgs) => { playSfx("click"); socialCircleM.mutate(args); },
    onEconomyAssets: (args: EconomyAssetsArgs) => { playSfx("click"); economyAssetsM.mutate(args); },
    onCaveRealm: (args: CaveRealmArgs) => { playSfx("click"); caveRealmM.mutate(args); },
    onTradeBank: (args: TradeBankArgs) => { playSfx("click"); tradeBankM.mutate(args); },
    onMarketHall: (args: MarketHallArgs) => { playSfx("click"); marketHallM.mutate(args); },
    onSubCurrency: (args: SubCurrencyArgs) => { playSfx("click"); subCurrencyM.mutate(args); },
    onCombatBuild: (args: CombatBuildArgs) => { playSfx("click"); combatBuildM.mutate(args); },
    onCombatAdvance: (args: CombatAdvanceArgs) => { playSfx("click"); combatAdvanceM.mutate(args); },
    onCombatFate: (args: CombatFateArgs) => { playSfx("click"); combatFateM.mutate(args); },
    onCombatFinale: (args: CombatFinaleArgs) => { playSfx("click"); combatFinaleM.mutate(args); },
    onExploreFrontier: (args: ExploreFrontierArgs) => { playSfx("click"); exploreFrontierM.mutate(args); },
    onCraftGuild: (args: CraftGuildArgs) => { playSfx("click"); craftGuildM.mutate(args); },
    onCraftPaths: (args: CraftPathsArgs) => { playSfx("click"); craftPathsM.mutate(args); },
    onCraftDepth: (args: CraftDepthArgs) => { playSfx("click"); craftDepthM.mutate(args); },
    onStoryArc: (args: StoryArcArgs) => { playSfx("click"); storyArcM.mutate(args); },
    onStoryArc2: (args: StoryArc2Args) => { playSfx("click"); storyArc2M.mutate(args); },
    onStoryArc3: (args: StoryArc3Args) => { playSfx("click"); storyArc3M.mutate(args); },
    onSectTurncoat: (args: SectTurncoatArgs) => { playSfx("click"); sectTurncoatM.mutate(args); },
    onSettleRoutes: (args: SettleRoutesArgs) => { playSfx("click"); settleRoutesM.mutate(args); },
    onBloodline: (args: BloodlineArgs) => { playSfx("click"); bloodlineM.mutate(args); },
    onHeirRelay: (args: HeirRelayArgs) => { playSfx("click"); heirRelayM.mutate(args); },
    onInheritChoice: (args: InheritChoiceArgs) => { playSfx("click"); inheritChoiceM.mutate(args); },
    onDeviationKit: (args: DeviationKitArgs) => { playSfx("click"); deviationKitM.mutate(args); },
    onRestoreSnapshot: () => { playSfx("click"); restoreSnapshotM.mutate(); },
    onDiscipleCraft: (args: DiscipleCraftArgs) => { playSfx("click"); discipleCraftM.mutate(args); },
    onDeathTalk: (target: string) => { playSfx("click"); deathTalkM.mutate(target); },
    onSectActivity: (args: SectActivityArgs) => { playSfx("click"); sectActivityM.mutate(args); },
    onSectWar: (args: SectWarArgs) => { playSfx("click"); sectWarM.mutate(args); },
    onBirthSect: (sectId: string) => { playSfx("click"); birthSectM.mutate(sectId); },
    onDiscipleDispatch: (args: DiscipleDispatchArgs) => { playSfx("click"); dispatchM.mutate(args); },
    onSectSpecial: () => { playSfx("click"); sectSpecialM.mutate(); },
    onSetPlan: (steps: { kind: ActKind; count: number }[]) => planM.mutate(steps),
    onRunPlan: () => runPlanM.mutate(),
    onClearPlan: () => clearPlanM.mutate(),
    onFight: (id: string, prep?: { satchel?: ("heal" | "cult")[]; needle?: boolean }) => { playSfx("fight-draw"); fightM.mutate(prep ? { enemyId: id, ...prep } : { enemyId: id }); },
    onSpar: (id: string) => { playSfx("fight-draw"); sparM.mutate(id); },
    onStance: (on: boolean) => { playSfx("click"); stanceM.mutate(on); },
    onDungeon: (kind: DungeonKind) => { playSfx(kind === "fight" ? "fight-draw" : "click"); dungeonM.mutate(kind); },
    onDuel: (kind: DuelKind, args?: { enemyId?: string; choice?: "fame" | "feud" }) => { playSfx(kind === "fight" ? "fight-draw" : "click"); duelM.mutate(args ? { kind, ...args } : { kind }); },
    onChallengeBoss: () => bossM.mutate(),
    onEconomy: (kind: EconomyKind) => { playSfx("click"); economyM.mutate(kind); },
    onSocial: (kind: SocialKind, relationId?: string) => { playSfx("click"); socialM.mutate(relationId ? { kind, relationId } : { kind }); },
    onForgeArtifact: (tier: number) => forgeM.mutate(tier),
    onBuyOre: (tier: number) => buyOreM.mutate(tier),
    onCommission: (kind: CommissionKind, commissionId: string) => { playSfx("click"); commissionM.mutate({ kind, commissionId }); },
    onQuest: (kind: QuestKind, questId: string, optionId?: string) => { playSfx("click"); questM.mutate(optionId ? { kind, questId, optionId } : { kind, questId }); },
    onRoundGoal: (kind: RoundGoalKind, goalId?: string) => goalM.mutate(goalId ? { kind, goalId } : { kind }),
    onRegretTodo: (index: number) => { playSfx("click"); regretTodoM.mutate(index); },
    onCraftSignin: (kind: "stones" | "ore") => { playSfx("click"); craftSigninM.mutate(kind); },
    onTimedEvent: (kind: TimedEventKind, timedId: string) => timedM.mutate({ kind, timedId }),
    onBeastPrep: (kind: BeastPrepKind) => beastPrepM.mutate(kind),
    onLivelihood: (a: LivelihoodArgs) => { playSfx("click"); livelihoodM.mutate(a); },
    onHerbGarden: (a: HerbGardenArgs) => { playSfx("click"); herbGardenM.mutate(a); },
    onCraftPost: (postId: string) => { playSfx("click"); craftPostM.mutate(postId); },
    onMortalWork: () => { playSfx("click"); mortalWorkM.mutate(); },
    onOfficialDuty: (kind: OfficialKind, postId?: string) => { playSfx("click"); officialDutyM.mutate(postId ? { kind, postId } : { kind }); },
    onTaskHall: (kind: TaskHallKind, taskId: string) => { playSfx("click"); taskHallM.mutate({ kind, taskId }); },
    onGatherCraft: (kind: GatherCraftKind, recipeId?: string) => { playSfx("click"); gatherCraftM.mutate(recipeId ? { kind, recipeId } : { kind }); },
  } : null;
  const settledCount = state ? TREE.filter((n) => state.settings[n.key].confirmed).length : 0;

  // 新一世开启（或角色初次降生）时回到顶部，从新一世的面板开始看
  //（U-621：可在设置页「游戏」栏关闭此行为）。
  const lifeNo = state?.character?.lifeNo;
  const prevLife = useRef<number | undefined>(undefined);
  const autoScrollTop = appSettings.game.autoScrollTop;
  useEffect(() => {
    if (autoScrollTop && lifeNo !== undefined && prevLife.current !== undefined && lifeNo !== prevLife.current) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    prevLife.current = lifeNo;
  }, [lifeNo, autoScrollTop]);

  // 美术接入二期：音效层初始化（手势解锁监听只注册一次）与设置同步
  // （开关/音量/环境音开关变更即时生效；音效层本身静默降级，见 sfx.ts）。
  useEffect(() => { initSfx(); }, []);
  const sfxEnabled = appSettings.game.sfxEnabled;
  const sfxVolume = appSettings.game.sfxVolume;
  const ambientEnabled = appSettings.game.ambientEnabled;
  const musicEnabled = appSettings.game.musicEnabled;
  const musicVolume = appSettings.game.musicVolume;
  // 五期补遗：主音量与选曲一并同步（选曲对象每次变更都是新引用，
  // JSON 串作依赖键避免无关渲染反复下发；音频层按值比对当前场景）。
  const masterVolume = appSettings.game.masterVolume;
  const musicTracks = appSettings.game.musicTracks;
  const musicTracksKey = JSON.stringify(musicTracks);
  useEffect(() => {
    setSfxSettings({ sfxEnabled, sfxVolume, ambientEnabled, musicEnabled, musicVolume, masterVolume, musicTracks });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sfxEnabled, sfxVolume, ambientEnabled, musicEnabled, musicVolume, masterVolume, musicTracksKey]);

  // 美术接入五期：音乐场景——主菜单固定菜单曲；游戏内由 GameBoard
  // 按页签/状态驱动（见 GameBoard 的 setMusicScene 调用）；设置/规则/
  // 图鉴/创建等中间页不主动切换，沿用当前曲目不打断。
  useEffect(() => { if (view === "menu") setMusicScene("menu"); }, [view]);

  // 美术接入二期：状态监视对位——对比前后 state 的关键信号发声。
  // 服务端每次返回全新对象图，lastRoll 按内容签名比对（同一判定不
  // 重播）；首次见到角色只记基线不发声（读档进来不补播历史音）。
  const prevSfxRef = useRef<{ rollKey: string | null; pending: boolean; dead: boolean } | null>(null);
  useEffect(() => {
    const c = state?.character;
    if (!c) { prevSfxRef.current = null; return; }
    const lr = c.lastRoll;
    const rollKey = lr ? JSON.stringify([lr.label, lr.dice, lr.bonus, lr.total, lr.dc, lr.success, lr.text]) : null;
    const prev = prevSfxRef.current;
    prevSfxRef.current = { rollKey, pending: !!c.pendingEvent, dead: c.dead };
    if (!prev) return;
    if (rollKey !== prev.rollKey && lr) {
      playSfx("dice");
      // 突破判定只叠突破成败音，不叠其他通用音。
      if (lr.label === "突破") playSfx(lr.success ? "breakthrough-ok" : "breakthrough-fail");
    }
    const pending = !!c.pendingEvent;
    if (pending !== prev.pending) playSfx(pending ? "event-open" : "event-close");
    if (c.dead && !prev.dead) {
      const cause = c.deathCause ?? "";
      const latest = state.log[0]?.text ?? "";
      playSfx(cause.includes("走火入魔") || latest.includes("走火入魔") ? "backfire" : "death");
    }
  }, [state]);

  // 美术接入二期：环境音驱动——仅在游戏页且有角色时按当前地点对位；
  // 离开游戏页/回主菜单/无角色一律停。地点随 state 变化自动切换。
  useEffect(() => {
    if (!ambientEnabled || view !== "game" || !state?.character) { setAmbient(null); return; }
    const locName = state.locations.find((l) => l.id === state.character?.locationId)?.name ?? "";
    setAmbient(ambientForLocation(locName));
  }, [ambientEnabled, view, state]);

  // 主题三档（跟随系统/浅色/深色）：跟随系统时监听系统深浅色变化、
  // 实时解析，解析结果挂到 <html data-theme>，theme.css 里对应的变量
  // 块随之生效（优先级高于媒体查询）；colorScheme 同步给浏览器控件。
  const systemDark = useSystemDark();
  const resolvedTheme = resolveTheme(appSettings.game.theme, systemDark);
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);
  // 底部导航切页后回到页首：从长页面中段切过去时不落在新页半腰。
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view]);

  // 主菜单题屏滚动锁定：题屏是整幅画的固定画面，显示期间锁住
  // html/body 滚动与 overscroll（橡皮筋回弹也不许），离开菜单
  // 即恢复原值——锁定只在菜单期间生效，其他页面滚动照常。题屏
  // 本身另有 fixed 100dvh + overflow hidden 的容器（MainMenu）。
  useEffect(() => {
    if (view !== "menu") return;
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      htmlOverscroll: html.style.overscrollBehavior,
      bodyOverscroll: body.style.overscrollBehavior,
    };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      body.style.overscrollBehavior = prev.bodyOverscroll;
    };
  }, [view]);

  const animClass = appSettings.game.animations ? "" : "no-anim";

  return (
    <div className={`paper-grain min-h-screen bg-[var(--bg)] text-[var(--text)] ${animClass}`} style={{ zoom: FONT_ZOOM[appSettings.game.fontScale] }}>
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-32 pt-3">
        {stateQ.isPending && <p className="py-16 text-center text-[var(--dim)]">正在展开命盘…</p>}
        {stateQ.error && (
          <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 text-center">
            <p className="text-sm text-[var(--red)]">存档读取失败。</p>
            <button type="button" onClick={() => stateQ.refetch()} className="mt-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--on-bright)]">重试</button>
          </div>
        )}

        {state && view === "menu" && (
          <MainMenu state={state} tripleConfirm={appSettings.game.resetTripleConfirm} resetting={resetM.isPending} resetFailed={resetM.isError}
            onClearResetError={() => resetM.reset()}
            onContinue={() => { setEnteredGame(true); setView("game"); }}
            onNewGameDirect={() => { abandonIfUnfinishedCreation(); setView("setup"); }}
            onNewGameReset={() => resetM.mutate(undefined, { onSuccess: () => setView("setup") })}
            onOpenRules={() => setView("rules")}
            onOpenSettings={() => setView("settings")} />
        )}

        {/* U-625 规则设定页：新游戏的第一站——整局规则默认推荐值、
            可逐项改、含恢复推荐；确认后服务端锁定本局并进创建。
            已锁定的存档不会走到这里（新游戏必先散功重开解锁）。 */}
        {state && view === "setup" && (
          <GameRules state={state} picking={settingM.isPending} setup
            onPick={(key, value) => settingM.mutate({ key, value })}
            onOpenEncyclopedia={() => setView("encyclopedia")}
            onConfirmSetup={() => lockRulesM.mutate()}
            confirming={lockRulesM.isPending}
            onRestoreAll={restoreAllRecommended}
            restoringAll={restoringAll} />
        )}

        {/* U-625：游戏内规则页只读——显示本局锁定的规则，不可改。 */}
        {state && view === "rules" && (
          <GameRules state={state} picking={false} readOnly onPick={(key, value) => settingM.mutate({ key, value })} onOpenEncyclopedia={() => setView("encyclopedia")} />
        )}

        {view === "encyclopedia" && <Encyclopedia />}

        {/* 设置页散功成功后回主菜单并退出游戏内会话（导航门控）：
            存档已清空，留在设置页再从导航进游戏等于绕过新游戏流程。 */}
        {view === "settings" && (
          <SettingsPage settings={appSettings} onChange={updateSettings} state={state ?? null}
            onExportSave={async () => (await api.exportSave({})).json}
            onImportSave={async (json) => { apply(await api.importSave({ json })); }}
            onResetAll={() => resetM.mutate(undefined, { onSuccess: () => { setEnteredGame(false); setView("menu"); } })} resetting={resetM.isPending} resetFailed={resetM.isError}
            onClearResetError={() => resetM.reset()}
            onListSaveSlots={async () => (await api.listSaveSlots({})).slots}
            onSaveSlots={async (kind, slot) => { await saveSlotsM.mutateAsync({ kind, slot }); }} />
        )}

        {/* U-624 退出游戏（游戏内入口）：各页顶部回主菜单。
            关闭页面才是真退出。 */}
        {(view === "game" ? !!state : view !== "menu") && (
          <div className="mb-2 flex justify-end">
            <button type="button" onClick={() => { abandonIfUnfinishedCreation(); setEnteredGame(false); setView("menu"); }} aria-label="返回主菜单（退出游戏）"
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--dim)]">
              ‹ 返回主菜单
            </button>
          </div>
        )}

        {state && view === "game" && boardProps && (
          state.character ? (
            <GameBoard {...boardProps} />
          ) : (
            <Creation state={state} creating={createM.isPending} drawing={drawM.isPending}
              onDraw={onDrawStable} onChoice={onChoice} onTalents={onTalents} onSelectPack={(packId) => packM.mutate(packId)}
              onBirthSect={(sectId) => birthSectM.mutate(sectId)}
              onAllocatePoints={(attr, delta) => allocateM.mutate({ attr, delta })}
              onBuyBoon={(boonId) => buyBoonM.mutate(boonId)}
              onResetDraw={() => resetDrawM.mutate()}
              onCreate={(name, artifactId) => {
                const a: { name?: string; artifactId?: string } = {};
                if (name) a.name = name;
                if (artifactId) a.artifactId = artifactId;
                createM.mutate(a);
              }} />
          )
        )}

        {settingM.isError && <p className="mt-3 text-center text-sm text-[var(--red)]">设定保存失败，请重试。</p>}

        {/* 动作失败 / busy 悬挂的页面内明示（2026-11-21 卡死修复）：
            固定在底部导航上方，不被页面内容盖住；失败提示可关闭，
            悬挂提示给刷新入口（进度在服务端存档里，刷新不丢档）。 */}
        {(actionNotice || (busyStuck && busy)) && view !== "menu" && (
          <div className="fixed inset-x-0 z-40 mx-auto w-full max-w-3xl px-4" style={{ bottom: "calc(84px + env(safe-area-inset-bottom))" }} role="alert">
            <div className="flex items-start gap-3 rounded-[var(--radius)] border border-[var(--red)] bg-[var(--surface)] p-3 shadow-xl">
              <p className="min-w-0 flex-1 text-sm font-bold leading-relaxed text-[var(--red)]">
                {busyStuck && busy
                  ? "这一下迟迟没有回音，按钮暂时都被按住了——多半是连接卡住了。进度都保存在存档里，刷新页面即可恢复，不会丢档。"
                  : actionNotice}
              </p>
              {busyStuck && busy ? (
                <button type="button" onClick={() => window.location.reload()}
                  className="shrink-0 rounded-full bg-[var(--red)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)]">
                  刷新页面
                </button>
              ) : (
                <button type="button" onClick={() => setActionNotice(null)} aria-label="关闭失败提示"
                  className="shrink-0 rounded-full bg-[var(--surface2)] px-3.5 py-2 text-xs font-bold">
                  知道了
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* 主题切换悬浮按钮：右下角、底部导航上方，只显示当前档的单枚
          图标（阴阳=跟随系统 / 太阳=浅色 / 月亮=深色），点一下循环
          换档：跟随系统 → 浅色 → 深色 → 跟随系统。z-40 与底栏同层，
          散功确认弹窗（z-50）打开时仍在其上。U-625：规则设定页底部
          是确认栏，悬浮钮在该页隐藏以免与确认栏重叠。 */}
      {view !== "setup" && (() => {
        const theme = appSettings.game.theme;
        const next = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
        const label = theme === "system" ? "跟随系统（阴阳）" : theme === "light" ? "浅色（太阳）" : "深色（月亮）";
        const nextLabel = next === "system" ? "跟随系统" : next === "light" ? "浅色" : "深色";
        return (
          <button type="button" aria-label={`主题切换：当前${label}，点击切换为${nextLabel}`} title={`主题：${label}（点击切换）`}
            onClick={() => updateSettings({ ...appSettings, game: { ...appSettings.game, theme: next } })}
            className="fixed right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-lg"
            style={{ bottom: "calc(76px + env(safe-area-inset-bottom))" }}>
            <ThemeIcon kind={theme} />
          </button>
        );
      })()}

      {/* 底部导航：四页切换固定在屏幕底部，拇指可达、大按钮；选中项
          墨底金字，未选中项淡墨字（印章照旧朱砂）。z-40 低于散功确认
          弹窗（z-50），弹窗打开时导航让位。U-624：主菜单是独立的
          第一屏，不显示底部导航（菜单自带六项入口）。U-625：规则
          设定页同样不显示——设定页自带固定确认栏，走完确认才进
          游戏，避免中途从导航跳进未锁定的创建。导航门控（见上方
          enteredGame 注释）：仅游戏内会话显示；从主菜单进的设置/
          规则/百科不显示，杜绝从设置页点「首页」绕过新游戏流程
          直接进游戏。 */}
      {enteredGame && view !== "menu" && view !== "setup" && (
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]" aria-label="主导航">
        <div className="mx-auto flex w-full max-w-3xl px-1" role="tablist" aria-label="视图切换" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          {([
            { key: "game", seal: "首", label: "首页" },
            { key: "rules", seal: "规", label: "游戏规则" },
            { key: "encyclopedia", seal: "典", label: "百科" },
            { key: "settings", seal: "设", label: "设置" },
          ] as const).map((item) => {
            const active = view === item.key;
            return (
              <button key={item.key} type="button" role="tab" aria-selected={active}
                aria-label={item.key === "rules" && state ? `游戏规则，已定 ${settledCount}/${TREE.length}` : item.label}
                onClick={() => setView(item.key)}
                className={`flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 px-1 py-2 font-song ${active ? "bg-[var(--ink)] text-[var(--on-ink)]" : "text-[var(--dim)]"}`}>
                <span className="text-lg leading-none"><Seal ch={item.seal} /></span>
                <span className="text-xs font-black leading-none">{item.label}{item.key === "rules" && state ? ` ${settledCount}/${TREE.length}` : ""}</span>
              </button>
            );
          })}
        </div>
      </nav>
      )}
    </div>
  );
}
