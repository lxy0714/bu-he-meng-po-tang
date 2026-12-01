// 轮回修仙跑团 — 降生与轮回动作：抽选命盘、创建角色、轮回结算与开启
// 下一世。从 actions.ts 原样拆分，规则未动。

import { defineAction, z } from "./platform";
import { ACTION_POINTS, ARTIFACTS, CALAMITY_CHAIN, CORPSE_REBIRTH, CURRENT_EVENT_VERSION, EVENT_PACKS, EVENT_RELEASES, LOCATIONS, NAME_POOL, NO_ROOT_ID, REINCARNATION_POINTS, ROOTS, TALENTS, TIME_COSTS, birthBoonById, defaultHiddenSlots, destinyById, talentById, techById, techLayerText, treasureById } from "./data";
import {
advanceCalamityChainAtRebirth, applyBirthBoons, applyBirthBoost, applyBirthForm, applyCultivationLevels, applyTalentsOnCreate, artifactGate, cacheClueText, calamityChainOf, calamityRingOf, defaultRelicSiteStates, defaultSecretRealmStates, eraDefOf, grantArtifact, grantNoRootStarterTechnique, grantShards, imprintLabelFor, imprintTextFor, loadState, pushLog, realmText, recordTechniqueLearned, rollBirthForm, rollEraForLife, emptyCommissionState, emptyDailyState, emptyQuestState, emptyRoundGoalState, emptySignInState, emptyTimedEventState, ensureCommissionBoard, ensureDailyBoard, ensureTimedBoard, realmsFor, rngForNext, saveState, settleBeastTideYear, shuffledEventDeck, syncRetroGate, weekKeyOf, type BirthBoost, type BuriedTreasure, type Character
} from "./state";
import { ATTR_NAME } from "./events";
import { applyDestiny, buildReincarnation, drawThree, makeBirthDraw, makeFragments, resolveChoice, rollRatedTalents } from "./reincarnation";
import type { GameState } from "./state";
import { randomSet, uniformTable, weighted } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

// U-627：下一世的有效灵根 id 预览——与 reincarnate 的落定口径一
// 致（Q2 设计树锁定优先，否则取降生抽选的当前值；resolveChoice
// 对候选池内的值原样返回，故预览与最终落定相同）。结算期拦截
// 「无灵根下一世带走引气功法」用。
function nextLifeRootId(state: GameState): string {
  const q2v = state.settings.q2.value;
  if (q2v === "waste_root") return "waste";
  if (q2v === "reborn") return "heaven";
  return state.birthDraw?.root.value ?? "";
}
// 下一世为无灵根且目标功法是引气类（法修）时为真：赎回/免费带
// 走都不可选（候选下发已过滤，服务端在此同步拦截并明示）。
function noRootBlocksTechnique(state: GameState, techniqueId: string): boolean {
  return nextLifeRootId(state) === NO_ROOT_ID && techById(techniqueId)?.kind === "法修";
}
// U-439：本世时代的降生明示——掷中时代时在降生当刻记一
// 条编年史（时代名 + 来历 + 效果 + 整世有效、轮回即清；
// 这条日志同时就是编年史里的时代记录），平世不写时代行
//（不误示）。createCharacter 与 reincarnate 共用。
function logEraBirth(state: GameState, c: Character): void {
  const def = eraDefOf(c);
  if (!def) return;
  pushLog(state, c.lifeNo, "birth", `${def.id === "tide" ? "🌊" : "🗿"} 本世时代 · ${def.name}：${def.desc}${def.effectText}时代只罩这一世——这一世走到尽头，时代随之消散，下一世重新掷。`);
}
// U-440：本世量劫环的降生明示——每一世降生当刻必记一条
// 编年史（第几周期第几环 + 环名 + 参与/旁观/未亲历的走
// 法；这条日志同时就是编年史里的本环记录），与 U-439 时
// 代明示并排同格：时代掷中才记、量劫每世必记（链不掷
// 骰、每世恒有一环）。createCharacter 与 reincarnate 共用。
function logCalamityBirth(state: GameState, c: Character): void {
  const chain = calamityChainOf(state);
  const ring = calamityRingOf(state);
  pushLog(state, c.lifeNo, "birth", `本世量劫 · ${ring.name}：量劫链第 ${chain.cycle} 周期第 ${chain.ringIndex + 1} 环——四环（龙汉初劫 → 巫妖量劫 → 封神之战 → 西游量劫）轮转，这一世轮到「${ring.name}」。探索时可能撞上量劫临世：投身参与（成了有传承点与修为，败了也只伤气血、不取命），或站在岸边旁观（无风险、修为减半）；始终没撞上，这一环也会在这一世结束时照样走完，记作「未亲历」。链跨世长存、轮回不清零${chain.cyclesCompleted > 0 ? `；此前已走满 ${chain.cyclesCompleted} 个周期` : ""}。`);
}

export const lifeActions = {

  drawStart: defineAction({
    description: "为下一世降生重抽全部候选：出身、命格、灵根各抽 3 个（Q11/Q13 大随机池），天赋候选 3 个；姓名不走抽选（自填或降生时从姓名池随机）。开局与每次重抽时调用。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      // 轮回结算中重抽时，天赋候选保持评级池，只重抽出身/命格/灵根三项。
      if (state.character?.dead && state.reincarnation) {
        const keepTalents = state.birthDraw?.talentChoices ?? [];
        const keepChosen = state.birthDraw?.chosenTalents ?? [];
        state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), state.character.talentIds);
        if (keepTalents.length > 0) { state.birthDraw.talentChoices = keepTalents; state.birthDraw.chosenTalents = keepChosen; }
      } else {
        state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), state.character?.talentIds ?? []);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  abandonCreation: defineAction({
    description: "放弃未完成的第一世创建：创建角色不做保存、不断续——尚无角色且无前世时（第一世降生抽选未走完），作废服务端存下的降生抽选并解锁本局规则（rulesLocked 回 false，设定值保留），退出就当退出了。已有角色（含陨落待轮回）或已有前世时属进行中的存档，本动作不动任何字段。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (!state.character && state.lives.length === 0 && (state.birthDraw !== null || state.rulesLocked)) {
        state.birthDraw = null;
        state.rulesLocked = false;
        await saveState(ctx, state);
      }
      return toResponse(state);
    },
  }),

  setBirthChoice: defineAction({
    description: "降生抽选：为出身/命格/灵根中的一项选择「随机」或自选一个候选值（Q13 独立随机/自选；姓名不走抽选）。",
    request: z.object({
      field: z.enum(["origin", "destiny", "root"]),
      random: z.boolean(),
      value: z.string().max(20).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      if (!state.birthDraw) state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), state.character?.talentIds ?? []);
      const draw = state.birthDraw;
      const choice = draw[args.field];
      if (args.random) {
        choice.random = true;
        choice.value = weighted(rngForNext(state, `birth-choice:${args.field}`), uniformTable(choice.pool));
      } else if (args.value && choice.pool.includes(args.value)) {
        choice.random = false;
        choice.value = args.value;
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  setDrawTalents: defineAction({
    description: "降生抽选/轮回结算：从天赋候选中选定要带入这一世的天赋（最多 1 个新天赋）。",
    request: z.object({ talentIds: z.array(z.string()).max(3) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      if (!state.birthDraw) state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), state.character?.talentIds ?? []);
      state.birthDraw.chosenTalents = args.talentIds.filter((id) => state.birthDraw?.talentChoices.some((t) => t.id === id)).slice(0, 1);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  createCharacter: defineAction({
    description: "创建新一世角色：出身/命格/灵根/天赋按降生抽选结算（Q11 直接随机、Q13 独立自选），姓名用传入值、未传则从姓名池全池随机；Q2 锁定时灵根按设计树强制；Q9 为「开局自带」时按传入 artifactId 赋予一件本命法宝（U-618：境界未达该宝门槛时封存、加成不生效，达门槛自动解封），为定稿规则时第一世无本命法宝；U-439：降生时整世掷一次时代事件（30% 赶上、掷中后 50/50 抽灵气潮汐/遗迹开启，第一世也掷），掷中在降生日志明示、整世有效；U-440：第一世即量劫链第 1 周期第 1 环（龙汉初劫），降生日志必记本世所处量劫环、编年史留本环记录。",
    request: z.object({
      name: z.string().max(12).optional(),
      artifactId: z.string().max(20).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      if (state.lives.length > 0) return toResponse(state); // 后续世走 reincarnate
      const draw = state.birthDraw ?? makeBirthDraw(rngForNext(state, "birth-draw"));
      const q2Lock = state.settings.q2.value;
      const forcedRootId = q2Lock === "waste_root" ? "waste" : q2Lock === "reborn" ? "heaven" : null;
      const drawnRootId = resolveChoice(draw.root, rngForNext(state, "birth-choice:root"));
      const root = forcedRootId
        ? (ROOTS.find((r) => r.id === forcedRootId) ?? ROOTS[0])
        : (ROOTS.find((r) => r.id === drawnRootId) ?? ROOTS[0]);
      if (!root) throw new Error("invalid root");
      const realms = realmsFor(state.settings);
      const def = realms[0];
      if (!def) throw new Error("no realms");
      const drawnName = weighted(rngForNext(state, "birth-name"), uniformTable(NAME_POOL));
      const drawnOrigin = resolveChoice(draw.origin, rngForNext(state, "birth-choice:origin"));
      const drawnDestinyId = resolveChoice(draw.destiny, rngForNext(state, "birth-choice:destiny"));
      const destiny = destinyById(drawnDestinyId);
      const c: Character = {
        name: (args.name && args.name.trim()) ? args.name.trim().slice(0, 12) : drawnName,
        origin: drawnOrigin, rootId: root.id, rootName: root.name,
        artifactId: "", artifactName: "", artifactBonusApplied: false,
        // U-427：第一世恒人形（非人世只自第二世起按配置概率掷，
        // 见 reincarnate 的 rollBirthForm）。
        formId: "human",
        lifeNo: 1, realmIdx: 0, stageIdx: 0,
        cultivation: 0, totalCultivation: 0,
        hp: def.hp, maxHp: def.hp, mp: def.mp, maxMp: def.mp,
        stones: 50, karma: 0, age: 16, lifespan: def.lifespan,
        // U-608 细时钟：累计月份自降生起算 = 降生年龄 × 每年月数。
        totalMonths: 16 * TIME_COSTS.monthsPerYear,
        // U-409：行动点本世起算——满池、第 1 年。
        actionPoints: ACTION_POINTS.annualCap, actionYear: 1,
        // U-410：年度事件本世起算——第 1 年已记账（降生当年不触
        // 发）、无排队，下一个跨年起每年恰一次。
        annualEventYear: 1, annualEventQueued: false,
        // U-416：灵力紊乱 debuff 本世起算（无紊乱）。
        resonanceDisorderUntil: 0,
        locationId: "village",
        might: root.might, sense: root.sense, fortune: root.fortune, body: root.body,
        sealedMemory: q2Lock === "waste_root" || q2Lock === "artifact_only",
        memoryTier: 0,
        dead: false, deathCause: null, pendingEvent: null, lastRoll: null, route: null,
        // U-412：翻格棋盘本世起算（无进行中棋盘）。
        gridBoard: null,
        // U-415：渡劫仪式本世起算（无进行中渡劫）。
        tribulation: null,
        // U-419：仙命本世起算（炼气无仙命，直至首次大境界突破）。
        immortalFate: null, pendingImmortalFate: null,
        talentIds: [...draw.chosenTalents], techniqueId: null, legacyPoints: 0, jadeLayers: 0,
        weekKey: weekKeyOf(new Date()), groupCounts: {}, caveClaimedLife: 0,
        destinyId: "", sectRankId: "", sectContrib: 0,
        breakFails: 0, recentEvents: [], quickPlan: [], eventDeck: [],
        // U-395：第一世牌堆按当时最新投放版本落定（投放口径见 state.ts）。
        deckVersion: CURRENT_EVENT_VERSION,
        commissions: emptyCommissionState(),
        // U-407：连环任务本世起算（无进行中、无已完成）。
        quests: emptyQuestState(),
        // U-408：单轮目标本世起算（未选目标、候选由读档补齐）。
        roundGoal: emptyRoundGoalState(),
        timedEvents: emptyTimedEventState(),
        dailyCommissions: emptyDailyState(),
        signIns: emptySignInState(),
        craftUses: {},
        // U-612：功法熟练度本世起算（每门 0 起、未精通）。
        techProgress: {},
        ores: {},
        // U-399：隐藏要素埋点本世起算（每地点按配置表 hiddenSlots 满额）。
        hiddenSlots: defaultHiddenSlots(),
        // U-401：秘境固定掉落槽本世起算（三界各一份，全未领）。
        secretRealms: defaultSecretRealmStates(),
        // U-418：探索纵深本世起算（尚未在此地连探，步数 0、无计数地点）。
        exploreDepth: 0,
        exploreDepthLoc: "",
        // U-421：高风险探索节点本世呈现计数起算（尚未遇过）。
        gambleCount: 0,
        // U-426：前人洞府奇遇本世得因果计数起算（尚未结过）。
        caveKarmaCount: 0,
        // U-428：险地传承争夺本世起算（尚未应战，争夺仍可呈现）。
        heritageState: "",
        // U-429：奇物改命本世起算（尚未融入，奇物现世仍可呈现）。
        wonderId: "",
        // U-442：观摩灵宝本世起算（尚未观摩任何灵宝，四件皆可现世）。
        spiritViewed: [],
        // U-439：本世时代降生掷定（第一世也掷：30% 赶上时代
        // 事件、掷中后 50/50 抽灵气潮汐/遗迹开启；平世为空
        // 串、无任何效果）。掷法见 state.ts 的 rollEraForLife。
        eraId: rollEraForLife(state),
        // U-430：猎杀夺宝本世起算（尚未学得任何宝术）。
        huntArts: [],
        // U-433：寿元回溯本世起算（机会 0 次、未揭示任何标记）。
        retroChances: 0,
        retroMarks: {},
        // U-436：开辟据点本世起算（尚未开辟任何据点、产出记账
        // 自第 1 年起算，下一个跨年起按据点结算）。
        strongholds: [],
        strongholdYear: 1,
        // U-425：遗府探秘本世起算（三处遗府全未探）。
        relicSites: defaultRelicSiteStates(),
        relations: [], pills: { heal: 0, cult: 0, brk: 0 }, caveLevel: 0, breakBonus: 0,
      };
      applyDestiny(c, drawnDestinyId);
      applyTalentsOnCreate(c);
      // Q16：主线达成后，每世降生携带前世道果。
      if (state.mainline.done) { c.sense += 4; c.fortune += 4; }
      // Q9「开局自带一件」：设计树显式改选此项时，第一世降生即带一件
      // 所选本命法宝（服务端校验 id）；定稿规则下不赋予。U-618：赋予
      // 走统一入口 grantArtifact——降生境界（炼气）未达该宝门槛时法宝
      // 封存、加成不生效，境界达到门槛后自动解封，降生日志写明。
      const startArtifact = state.settings.q9.value === "from_start" && args.artifactId
        ? (ARTIFACTS.find((a) => a.id === args.artifactId) ?? null) : null;
      const startSealed = startArtifact ? grantArtifact(state, c, startArtifact) : false;
      // U-002：开局分配的轮回点属性加成在降生时落定（第一世点数恒为 0，
      // 此处通常无分配；逻辑与 reincarnate 共用同一结算点）。
      const boostNote = applyBirthBoost(state, c);
      // U-021：已购的「再战天道」强化项也在降生时一次性落定。
      const boonNote = applyBirthBoons(state, c);
      const artifactNote = startArtifact
        ? startSealed
          ? `本命法宝「${startArtifact.name}」自幼随身（设计树 Q9：开局自带），但此宝需${artifactGate(state, c).minRealmName}境方能认主——当前炼气，法宝封存暂不可用，境界达到后自动解封。`
          : `本命法宝「${startArtifact.name}」自幼随身（设计树 Q9：开局自带）。`
        : "";
      const talentNote = c.talentIds.length > 0 ? `天赋：${c.talentIds.map((id) => talentById(id)?.name ?? id).join("、")}。` : "";
      const destinyNote = destiny ? `命格「${destiny.name}」：${destiny.desc}` : "";
      if (q2Lock === "reborn") {
        c.cultivation = 90; c.totalCultivation = 90; c.sense += 6; c.stones += 100;
        pushLog(state, c.lifeNo, "birth", `${c.name}（${c.origin}）带着前世记忆睁开眼——转世重修，第一世便已站在炼气门槛之上。${artifactNote}${talentNote}${destinyNote}`);
      } else if (q2Lock === "waste_root") {
        pushLog(state, c.lifeNo, "birth", `${c.name} 出生于山下凡村，${c.origin}。测灵根时石碑毫无反应——废灵根。但没人知道，他脑海深处封着一世记忆。${artifactNote}${talentNote}${destinyNote}`);
      } else {
        pushLog(state, c.lifeNo, "birth", `${c.name} 出生于山下凡村，${c.origin}，${c.rootName}，${startArtifact ? artifactNote : "赤手空拳踏上仙途——本命法宝，要等第一世死后从所得中挑。"}${talentNote}${destinyNote}`);
      }
      // U-439：本世时代降生明示（掷中才记，平世不写时代行）。
      logEraBirth(state, c);
      // U-440：本世量劫环降生明示（每世必记：链第 1 周期第
      // 1 环自第一世起，环由跨世链进度决定、不掷骰）。
      logCalamityBirth(state, c);
      // U-627：无灵根开局自带凡阶体修《凡骨锻体篇》（修习中 +
      // 图鉴同步收录，走统一收录口）；非无灵根角色恒不触发。
      if (grantNoRootStarterTechnique(state, c)) {
        pushLog(state, c.lifeNo, "birth", `天生无灵根，感应不到灵气、引气无门——好在自幼打熬筋骨，开局自带凡阶体修功法《凡骨锻体篇》（已录入知识图鉴）：往后修炼改走炼体，修为全凭体魄锤炼，引气类功法这一世学不了。`);
      }
      if (boostNote) pushLog(state, c.lifeNo, "birth", boostNote);
      if (boonNote) pushLog(state, c.lifeNo, "birth", boonNote);
      // #60：本世中途分配记录随新角色清零（上一世的中途点数已随
      // 上一世落定，不带入新世的可退额度）。
      state.lifeAlloc = { might: 0, sense: 0, fortune: 0, body: 0 };
      state.character = c;
      // U-435：金手指门闩降生对齐——降生年龄恰为解锁年龄
      // （16 岁）时当场觉醒落定（永久标记 + 一次性觉醒日志
      // 随本次降生响应下发）；未达年龄的降生（构造存档）不
      // 触发，待其在游戏中跨过十六岁时由时间推进口觉醒。
      syncRetroGate(state);
      state.birthDraw = null;
      // U-576：本世开局洗一副事件牌堆，本世探索从牌堆抽牌不重复。
      c.eventDeck = shuffledEventDeck(state);
      // U-388：新一世开局即贴满委托板（板面补齐口径见 state.ts）。
      ensureCommissionBoard(state);
      // U-389：新一世开局即挂满限时帖（挂帖年龄自降生之年起算）。
      ensureTimedBoard(state);
      // U-390：新一世开局即刷出降生之月的第一批日常委托（按月刷新
      // 口径见 state.ts 的 ensureDailyBoard，首次刷新不留痕）。
      ensureDailyBoard(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  prepareReincarnation: defineAction({
    description: "角色陨落后生成轮回结算：本世评级、传承点、保留候选池、下一世降生抽选（出身/命格/灵根/天赋）与记忆保留判定（Q12）。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || !c.dead) return toResponse(state);
      if (!state.reincarnation) state.reincarnation = buildReincarnation(state, c);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectKeepsake: defineAction({
    description: "轮回结算：点选一件保留候选（法宝/功法/遗藏），用传承点赎回或取消；遗藏的埋点由天意在轮回落定时随机生成（U-422），不由玩家选地点。",
    request: z.object({ kind: z.enum(["artifact", "technique", "treasure"]), id: z.string().min(1), locationId: z.string().optional() }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const cand = re.keepsakeCandidates.find((k) => k.kind === args.kind && k.id === args.id);
      if (!cand) return toResponse(state);
      // Q12：走火入魔魂飞魄散，本命法宝碎裂——法宝类不可再赎回。
      if (args.kind === "artifact" && re.artifactShattered) return toResponse(state);
      // U-618：候选被门槛锁定（本世止步境界未达该宝使用门槛）时不可
      // 点选带走——客户端已禁用，此处服务端同步拦截，不结算。
      if (cand.locked) return toResponse(state);
      // U-614：已免费带走的那一门不得再走传承点赎回——客户端下发
      // 时已从赎回候选过滤，此处服务端同步拦截，不结算。
      if (args.kind === "technique" && re.freeTechniqueId && re.freeTechniqueId === args.id) return toResponse(state);
      const existingIdx = re.keepsakes.findIndex((k) => k.kind === args.kind && k.id === args.id);
      if (existingIdx >= 0) { re.keepsakes.splice(existingIdx, 1); await saveState(ctx, state); return toResponse(state); }
      // U-627：下一世为无灵根时引气类功法不可赎回带走——候选下
      // 发已过滤，此处服务端同步拦截并记一条明示日志（取消已选
      // 走上方 toggle、不受此限）。
      if (args.kind === "technique" && noRootBlocksTechnique(state, args.id)) {
        pushLog(state, c.lifeNo, "technique", `无灵根，无法引气：下一世天生无灵根、感应不到灵气——引气类功法「${cand.name}」不可赎回带走，无灵根只能带走体修类功法。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-618：法宝类只许赎回本世实际持有的那一件——候选池口径
      // （buildReincarnation）的服务端兜底，本世没持有过的法宝点选
      // 一律不结算（取消已选的走上方 toggle，不受此限）。
      if (args.kind === "artifact" && c.artifactId !== args.id) return toResponse(state);
      // 2026-11-18 自测修复：功法类同口径兜底——只许赎回本世实际
      // 学过的那门（techniqueId），未学过的功法点选一律不结算。
      if (args.kind === "technique" && c.techniqueId !== args.id) return toResponse(state);
      if (args.kind === "artifact") re.keepsakes = re.keepsakes.filter((k) => k.kind !== "artifact");
      if (args.kind === "technique") re.keepsakes = re.keepsakes.filter((k) => k.kind !== "technique");
      // U-422：遗藏不再要求（也不接受）玩家选埋藏地点——埋点在
      // 轮回落定时随机生成（见 reincarnate），此处即便传了
      // locationId 也忽略，keepsake 不落地点。
      const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
      if (keptCost + cand.cost > c.legacyPoints + re.legacyEarned) return toResponse(state);
      re.keepsakes.push({ kind: args.kind, id: args.id, locationId: args.kind === "treasure" ? undefined : args.locationId });
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectFreeTechnique: defineAction({
    description: "轮回结算（U-614）：从知识图鉴曾精通功法里自选一门免费带走（不花传承点、限一门）；再点同一门取消、点另一门改选，传空串清空。已选的那一门同时退出传承点赎回（若此前已赎回选中则自动取消赎回、传承点不扣）。候选与待遇在结算生成时按印记衰减结算后的图鉴快照为准。",
    request: z.object({ techniqueId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const candidates = re.freeTechniqueCandidates ?? [];
      if (!args.techniqueId) {
        if (re.freeTechniqueId) { re.freeTechniqueId = null; await saveState(ctx, state); }
        return toResponse(state);
      }
      const cand = candidates.find((f) => f.id === args.techniqueId);
      if (!cand) return toResponse(state);
      // U-627：下一世为无灵根时引气类功法不可免费带走——候选下
      // 发已过滤，此处服务端同步拦截并记一条明示日志。
      if (noRootBlocksTechnique(state, args.techniqueId)) {
        pushLog(state, c.lifeNo, "technique", `无灵根，无法引气：下一世天生无灵根、感应不到灵气——引气类功法「${cand.name}」不可免费带走，无灵根只能带走体修类功法。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (re.freeTechniqueId === args.techniqueId) {
        // 再点同一门 = 取消免费带走（赎回候选随下发过滤自动恢复）。
        re.freeTechniqueId = null;
      } else {
        re.freeTechniqueId = args.techniqueId;
        // 同一门若已在传承点赎回里选中，免费带走优先：摘掉赎回
        // 选中（keptCost 按 keepsakes 现算，摘掉即不扣传承点）。
        re.keepsakes = re.keepsakes.filter((k) => !(k.kind === "technique" && k.id === args.techniqueId));
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectCorpseRebirth: defineAction({
    description: "轮回结算（U-432）：选定或取消「借尸转生」——本次结算持有借尸凭据时多出的可选项（无凭据时本动作不生效、面板不显示该区）：选定后下一世姓名/出身按凭据落定（二档逝者身份：姓名与出身固定 + 起始灵石附带；一档无主尸身：出身落中档、姓名照常），其余降生字段（命格/灵根/天赋）仍走降生抽选；借尸那一世必为人形、不掷非人形态。再点一次取消、回到照常随机出身。与传承点赎回/免费带走并列独立，不花任何点数。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      // 无凭据的结算没有借尸选项（遵 U-613）——服务端同步拦截，
      // 不置位、不结算。
      if (!re.corpseOption) return toResponse(state);
      re.corpseChosen = !re.corpseChosen;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  reincarnate: defineAction({
    description: "确认轮回结算并开启下一世：写入前世记录与前尘残片，结算传承点、赎回保留与记忆判定（Q12）；下一世出身/命格/灵根/天赋按降生抽选结算（Q13），姓名用传入值、未传则从姓名池全池随机，宗门身份不跨世；U-427：新世形态按配置概率掷定（第二世起 8%，命中自灵体/灵兽/灵植池抽一形，未命中为人形），非人形态的四维/寿元倾斜降生当刻落定、专属事件子池只在本世该形态下可触发，形态不跨世；U-432：结算时持有借尸凭据且已选定借尸转生的，下一世姓名/出身按凭据落定（二档固定姓名/出身 + 起始灵石附带，一档出身自中档池掷定、姓名照常），凭据消耗、该世必为人形不掷形态；持有凭据但未选借尸的，凭据作废、照常随机出身（不跨多世囤积）；U-439：新世时代重新掷定（上一世时代标记与倍率不跨世残留），掷中在降生日志明示；U-440：轮回结算新增量劫链推进一步——结束世当环未结算的补记「未亲历」、链推进一环（四环一周期、轮回不清零），第四环走完时周期奖励传承点 +5 一次性发到新世（每周期只发一次），新世降生日志明示其所处量劫环。",
    request: z.object({ name: z.string().max(12).optional() }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (!c.dead) return toResponse(state);
      if (!state.reincarnation) state.reincarnation = buildReincarnation(state, c);
      const re = state.reincarnation;
      const draw = state.birthDraw ?? makeBirthDraw(rngForNext(state, "birth-draw"), c.talentIds);

      // U-432：借尸转生落定准备——结算快照里有凭据且玩家已选
      // 定借尸时，新世按凭据降生（corpseUse）；凭据本体无论选
      // 不选都在本次轮回清槽（选则消耗、不选则作废，不跨多
      // 世囤积）。一档无主尸身的出身在降生当刻自中档出身池掷
      // 定（种子流 birth-corpse-origin）；二档姓名/出身按具名
      // 身份固定。二者都只接管姓名/出身两项，命格/灵根/天赋
      // 仍走下方降生抽选原流程。
      const corpseUse = re.corpseChosen ? (re.corpseOption ?? null) : null;
      const corpseHeld = re.corpseOption ?? null;
      state.corpseCredential = null;
      const corpseOrigin = corpseUse
        ? corpseUse.tier === "identity"
          ? corpseUse.origin
          : weighted(rngForNext(state, "birth-corpse-origin"), uniformTable(CORPSE_REBIRTH.midOrigins))
        : null;
      const corpseName = corpseUse && corpseUse.tier === "identity" ? corpseUse.name : null;

      const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
      const artifactKeep = re.keepsakes.find((k) => k.kind === "artifact");
      // Q12：死于走火入魔 = 魂飞魄散，赎回的本命法宝也碎裂，不带走。
      const artifact = !re.artifactShattered && artifactKeep ? (ARTIFACTS.find((a) => a.id === artifactKeep.id) ?? null) : null;
      const techniqueKeep = re.keepsakes.find((k) => k.kind === "technique");
      // U-614：免费带走的那一门（候选快照里查得到才算数）与赎回
      // 功法互斥（selectFreeTechnique 已保证不同时选中同一门）；
      // 功法槽只有一门，免费带走优先落槽。
      const freeCand = re.freeTechniqueId ? (re.freeTechniqueCandidates ?? []).find((f) => f.id === re.freeTechniqueId) ?? null : null;
      const carryTechniqueId = freeCand?.id ?? techniqueKeep?.id ?? null;
      // U-627 兜底：下一世落定为无灵根而带走的是引气类功法时，
      // 带走不生效（无灵根，无法引气）——赎回的那门退还其传承点
      // 价（下方 legacyPoints 加回），免费带走的那门直接作罢。
      // 结算期候选过滤与点选拦截已先行，此处只兜「先选功法、后
      // 改灵根」等顺序交错；判定与拦截同源（noRootBlocksTechnique）。
      const carryBlockedByNoRoot = !!carryTechniqueId && noRootBlocksTechnique(state, carryTechniqueId);
      const effectiveCarryId = carryBlockedByNoRoot ? null : carryTechniqueId;
      const carryRefund = carryBlockedByNoRoot && techniqueKeep?.id === carryTechniqueId
        ? (re.keepsakeCandidates.find((x) => x.kind === "technique" && x.id === carryTechniqueId)?.cost ?? 0)
        : 0;
      const keptNames = [
        ...re.keepsakes
          .filter((k) => !(carryBlockedByNoRoot && k.kind === "technique" && k.id === carryTechniqueId))
          .map((k) => re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.name ?? k.id),
        ...(freeCand && !carryBlockedByNoRoot ? [`${freeCand.name}（图鉴免费带走）`] : []),
      ];
      state.lives.push({
        lifeNo: c.lifeNo, name: c.name, realmText: realmText(c, state.settings), age: c.age,
        cause: c.deathCause ?? "陨落", grade: re.grade,
        artifactName: c.artifactName,
        keepsakes: keptNames,
        talents: [...c.talentIds],
      });
      // U-438：跨世世界历落账——本世存活月数（totalMonths，
      // 自降生起算的精确累计）在轮回落定的这一刻累加进
      // worldMonths，此后只增不减、任何轮回都不清零；新世
      // 的世界累计月数 = worldMonths + 新世 totalMonths
      //（worldYearOf），百年妖兽之乱的周期由此跨世连续。
      state.worldMonths = (typeof state.worldMonths === "number" && Number.isFinite(state.worldMonths) ? state.worldMonths : 0) + c.totalMonths;
      const frags = makeFragments(state, c, re.memoryKept);
      state.fragments = [...frags, ...state.fragments].slice(0, 30);

      const q3 = state.settings.q3.value;
      const inheritRate = q3 === "recommended" ? 0.1 : q3 === "generous" ? 0.3 : 0;
      const inherited = Math.floor(c.totalCultivation * inheritRate);
      const memoryKept = re.memoryKept;
      const realms = realmsFor(state.settings);
      const def = realms[0];
      if (!def) throw new Error("no realms");

      // 下一世灵根（Q13）：Q2 锁定则按设计树，否则按降生抽选（可换根骨重修）。
      const q2Lock = state.settings.q2.value;
      const forcedRootId = q2Lock === "waste_root" ? "waste" : q2Lock === "reborn" ? "heaven" : null;
      const root = forcedRootId
        ? (ROOTS.find((r) => r.id === forcedRootId) ?? ROOTS[0])
        : (ROOTS.find((r) => r.id === resolveChoice(draw.root, rngForNext(state, "birth-choice:root"))) ?? ROOTS.find((r) => r.id === c.rootId) ?? ROOTS[0]);
      if (!root) throw new Error("no root");

      // 天赋保留：旧天赋 + 本世新选（上限 3，超出时替换最旧的）。
      const nextTalents = [...c.talentIds];
      for (const id of draw.chosenTalents) {
        if (!nextTalents.includes(id)) { nextTalents.push(id); while (nextTalents.length > 3) nextTalents.shift(); }
      }
      // U-422：遗藏类保留——埋点不再由玩家选：轮回落定时在全部
      // 15 处地点中随机生成并存档（veiled 埋点保密），后世凭模
      // 糊线索到对地点探索、察觉埋点后过一次挖掘判定才取回；
      // 遗藏的内容与价值（treasures.json）一律不动。玩家主动定
      // 点埋宝是 U-423 的 buryTreasure 动作，与此严格区分、不
      // 受影响。随机流独立（reincarnation:cache-site），逐件掷。
      const newCaches: BuriedTreasure[] = [];
      for (const k of re.keepsakes.filter((x) => x.kind === "treasure")) {
        const tr = treasureById(k.id);
        if (!tr) continue;
        const loc = rngForNext(state, "reincarnation:cache-site").item(LOCATIONS);
        if (!loc) continue;
        const entry: BuriedTreasure = { treasureId: tr.id, treasureName: tr.name, locationId: loc.id, locationName: loc.name, buriedLife: c.lifeNo, veiled: true, clueTier: 0 };
        state.buried.push(entry);
        newCaches.push(entry);
      }

      const drawnDestinyId = resolveChoice(draw.destiny, rngForNext(state, "birth-choice:destiny"));
      const destiny = destinyById(drawnDestinyId);
      // U-427：本世形态掷定——第二世起按配置概率（forms.json
      // 的 chancePct，克制低概率）掷一次，命中自形态池抽一形；
      // 未命中即人形（默认）。形态只管本世，落定见下方构造与
      // applyBirthForm；第一世不经此路（createCharacter 恒人形）。
      // U-432：借尸转生与非人形态互斥——借的是人尸，借尸那一
      // 世必为人形，本次不掷形态（corpseUse 非空时 nextForm
      // 恒 null，连骰都不掷）。
      const nextForm = corpseUse ? null : rollBirthForm(state, c.lifeNo + 1);
      const next: Character = {
        name: corpseName ?? ((args.name && args.name.trim()) ? args.name.trim().slice(0, 12) : weighted(rngForNext(state, "birth-name"), uniformTable(NAME_POOL))),
        origin: corpseOrigin ?? resolveChoice(draw.origin, rngForNext(state, "birth-choice:origin")), rootId: root.id, rootName: root.name,
        artifactId: artifact?.id ?? "", artifactName: artifact?.name ?? "", artifactBonusApplied: false,
        formId: nextForm?.id ?? "human",
        lifeNo: c.lifeNo + 1, realmIdx: 0, stageIdx: 0,
        cultivation: inherited, totalCultivation: inherited,
        hp: def.hp, maxHp: def.hp, mp: def.mp, maxMp: def.mp,
        // U-326 双层货币分层：灵石是局内（当世）货币，死后全清零，新世
        // 固定 50，与前世结余无关；跨局层轮回点/传承点永久保留、不受
        // 本次轮回影响。U-021 天道馈赠的开局灵石 +120 由 applyBirthBoons
        // 在这个 50 的基础上叠加，不受本项改动影响。
        stones: 50, karma: c.karma,
        age: 16, lifespan: def.lifespan, locationId: "village",
        // U-608 细时钟：新世累计月份同样自降生起算（不跨世累计）。
        totalMonths: 16 * TIME_COSTS.monthsPerYear,
        // U-409：行动点随轮回回满——新世满池、第 1 年重新起算。
        actionPoints: ACTION_POINTS.annualCap, actionYear: 1,
        // U-410：年度事件随轮回重新计年——新世第 1 年已记账、无
        // 排队，下一个跨年起每年恰一次。
        annualEventYear: 1, annualEventQueued: false,
        // U-416：灵力紊乱 debuff 本世起算（无紊乱）。
        resonanceDisorderUntil: 0,
        might: root.might, sense: root.sense, fortune: root.fortune, body: root.body,
        sealedMemory: !memoryKept || state.settings.q2.value === "waste_root",
        memoryTier: memoryKept ? c.lifeNo : c.memoryTier,
        dead: false, deathCause: null, pendingEvent: null, lastRoll: null, route: null,
        // U-412：翻格棋盘随轮回清空——上一世未收的棋盘不带进新世。
        gridBoard: null,
        // U-415：渡劫仪式随轮回清空——上一世未了的雷劫不带进新世。
        tribulation: null,
        // U-419：仙命随轮回清空——新一世炼气无仙命，直至首次大突破。
        immortalFate: null, pendingImmortalFate: null,
        talentIds: nextTalents, techniqueId: effectiveCarryId,
        legacyPoints: c.legacyPoints + re.legacyEarned - keptCost + carryRefund,
        jadeLayers: c.jadeLayers,
        weekKey: weekKeyOf(new Date()), groupCounts: {}, caveClaimedLife: 0,
        destinyId: "", sectRankId: "", sectContrib: 0,
        breakFails: 0, recentEvents: [], quickPlan: [], eventDeck: [],
        // U-395：新世牌堆版本推进到当时最新投放版本——上一世降生
        // 之后才投放的新批次事件随这一世入世（旧存档无需重开存
        // 档）；上一世的牌堆版本在下方投放播报里与此对比。
        deckVersion: CURRENT_EVENT_VERSION,
        commissions: emptyCommissionState(),
        // U-407：连环任务按世重置——未完成任务不跨世保留进度，已
        // 完成只进上一世的历史记录，新世从空状态重新接取。
        quests: emptyQuestState(),
        // U-408：单轮目标按世重置——当前目标与进度不跨世保留，
        // 新世从空状态重新选目标（候选由读档补齐）。
        roundGoal: emptyRoundGoalState(),
        timedEvents: emptyTimedEventState(),
        dailyCommissions: emptyDailyState(),
        signIns: emptySignInState(),
        craftUses: {},
        // U-612：功法熟练度不跨世带走（与副职熟练度同口径）——带
        // 走的功法在新世不带前世熟练度数值；U-086/U-614：该功法
        // 已在知识图鉴里（带走的功法前世必然学过、必在图鉴），
        // 按重学口径（图鉴当前印记 t 换算）落定起始熟练度与涨幅
        // 加成，见下方 recordTechniqueLearned。
        techProgress: {},
        ores: {},
        // U-399：隐藏要素埋点随轮回重置回配置表满额（本世制，不跨世带走剩余数）。
        hiddenSlots: defaultHiddenSlots(),
        // U-401：秘境固定掉落槽随轮回重置回全未领（本世制，三界各一份重新可领、Boss 重新可战）。
        secretRealms: defaultSecretRealmStates(),
        // U-418：探索纵深本世起算（尚未在此地连探，步数 0、无计数地点）。
        exploreDepth: 0,
        exploreDepthLoc: "",
        // U-421：高风险探索节点本世呈现计数随轮回重置（新世尚未遇过）。
        gambleCount: 0,
        // U-426：前人洞府奇遇本世得因果计数随轮回重置（新世尚未结过；因果条目在跨世清单、不随轮回清零）。
        caveKarmaCount: 0,
        // U-428：险地传承争夺随轮回重置（新世尚未应战，争夺重新可现；败北记下的仇因果在跨世清单、不随轮回清零）。
        heritageState: "",
        // U-429：奇物改命随轮回重置（新世尚未融入，奇物重新可遇可融；体质不跨世）。
        wonderId: "",
        // U-442：观摩灵宝随轮回重置（新世尚未观摩，四件灵宝重新可现可观；观摩记录不跨世）。
        spiritViewed: [],
        // U-439：本世时代随轮回重新掷定——上一世的时代标记
        // 与倍率不带进新世（整世有效、轮回即清）；新世照旧
        // 30% 掷、掷中后 50/50 抽皮，平世为空串。
        eraId: rollEraForLife(state),
        // U-430：猎杀夺宝随轮回重置（新世尚未学得宝术，遗种重新可猎；宝骨在 ores 里、同为本世制不带走）。
        huntArts: [],
        // U-433：寿元回溯随轮回重置（新世机会归零、已揭示标记清空；回溯得来的功法进度/线索/灵石皆已在本世落袋，不在此列）。
        retroChances: 0,
        retroMarks: {},
        // U-436：开辟据点随轮回清空（据点是本世家当——上一世开辟的灵脉绿洲不随魂走，新世重新勘定；产出记账自第 1 年重新起算）。
        strongholds: [],
        strongholdYear: 1,
        // U-425：遗府探秘随轮回重置回全未探（本世制，三处遗府重新可探）。
        relicSites: defaultRelicSiteStates(),
        relations: [], pills: { heal: 0, cult: 0, brk: 0 }, caveLevel: 0, breakBonus: 0,
      };
      // U-086/U-614：带走的功法（传承点赎回或图鉴免费带走）在新
      // 世即「重学」——它前世学过、知识图鉴必有收录，
      // recordTechniqueLearned 按图鉴当前印记 t 给起始熟练度并打
      // 本世重学标记（涨幅加成同按 t 换算）；万一图鉴缺失（极旧
      // 存档）则在此补收录、按初学处理。播报在降生日志后另记一条。
      const carryLearnInfo = effectiveCarryId ? recordTechniqueLearned(state, next, effectiveCarryId) : null;
      // U-627：下一世为无灵根且功法槽空着（没带走体修功法）时，
      // 与第一世同口径自带凡阶体修《凡骨锻体篇》（修习中 + 图鉴
      // 收录）；带走的若是体修功法则槽已占、不覆盖。
      const starterGrantedNext = grantNoRootStarterTechnique(state, next);
      // U-618：赎回带走的法宝走统一赋予入口——新世自炼气起步，未达
      // 该宝门槛时先封存（加成不生效），境界达到门槛后自动解封；
      // 解封/封存的说明在下方降生日志之后另记一条。
      const artifactSealed = artifact ? grantArtifact(state, next, artifact) : false;
      applyDestiny(next, drawnDestinyId);
      applyTalentsOnCreate(next);
      // U-427：形态修正落定——四维倾斜叠加到灵根四维上、寿元倍
      // 率叠乘到（命格/天赋已落定的）寿元上限上，只走既有通道；
      // 人形世 nextForm 为 null、逐字不变。
      if (nextForm) applyBirthForm(next, nextForm);
      // Q16：主线达成后，每世降生携带前世道果。
      if (state.mainline.done) { next.sense += 4; next.fortune += 4; }
      // Q16：上一世记忆保留成功，清晰的记忆凝成 2 枚碎片汇入前世之谜。
      // #54：若这 2 枚碎片恰好集满主线，grantShards 会在此刻给新世
      // 余额 +5（主线全解奖励，有其自己的具名日志行）——降生日志
      // 里同步注明，单看降生行也能逐项对齐。
      const mainlineWasDone = state.mainline.done;
      if (memoryKept) { state.character = next; grantShards(state, 2); }
      const mainlineBonusNote = !mainlineWasDone && state.mainline.done ? "，另有前世之谜全解奖励 +5（记忆保留的 2 枚碎片集满主线，见上方主线日志）" : "";
      if (!memoryKept) next.sense = Math.max(5, next.sense - 3);
      // U-002：开局分配的轮回点属性加成在降生时落定（在记忆封印的神识
      // 扣减之后叠加，分配买到的加成不被封印吃掉），随后清空待分配。
      const boostNote = applyBirthBoost(state, next);
      // U-021：已购的「再战天道」强化项也在降生时一次性落定并清空。
      const boonNote = applyBirthBoons(state, next);
      // U-432：二档逝者身份的开局附带——起始灵石在新世 50 基
      // 数与天道馈赠之后叠加（同一灵石通道、不新造货币），凭
      // 据消耗在此落定；一档无主尸身无附带。
      if (corpseUse && corpseUse.tier === "identity" && corpseUse.bonusStones > 0) next.stones += corpseUse.bonusStones;
      // #60：本世中途分配记录随轮回清零（上一世的中途点数不带入
      // 新世的可退额度；降生生效的 birthBoost 点数本就不在此列）。
      state.lifeAlloc = { might: 0, sense: 0, fortune: 0, body: 0 };
      state.character = next;
      // U-438 跨世补发修正：轮回结算完成统一做一次大灾状态
      // 对账——worldMonths 已累加本世月数、新世角色已落定，
      // 若本周期大灾年已到（含上一世恰殁于大灾年、轮回交替
      // 期错过触发年的情形）而大灾未结算且未排队，在此立即
      // 排队补发，随本次落盘在新世呈现，不再丢失。
      settleBeastTideYear(state);
      // U-440：量劫链推进——结束的那一世在此收尾：当环未
      // 结算的补记「未亲历」（advance 内部记账），链推进
      // 一环；第四环走完即一个周期完成，周期奖励（传承
      // 点 +配置 cycleLegacyPoints）一次性发到新世角色
      //（每个周期只发一次：发放与 cyclesCompleted 记账
      // 在同一次推进里落定，重复调用推进的是下一环、不
      // 会重发）。奖励日志紧随其后另记一条，与降生日志
      // 里的传承点余额对账（余额已含本笔）。
      const calamityAdvance = advanceCalamityChainAtRebirth(state, c.lifeNo);
      if (calamityAdvance.cycleCompleted) {
        next.legacyPoints += CALAMITY_CHAIN.cycleLegacyPoints;
        pushLog(state, next.lifeNo, "treasure", `量劫链 · 周期走满：自龙汉初劫起的四环（龙汉初劫 → 巫妖量劫 → 封神之战 → 西游量劫）至此全部走完——第 ${calamityChainOf(state).cyclesCompleted} 个周期完成，周期奖励传承点 +${CALAMITY_CHAIN.cycleLegacyPoints}（余 ${next.legacyPoints}）。每一环无论参与、旁观还是未亲历都算走完；新的一轮，已经从龙汉初劫重新转起。`);
      }
      // U-435：金手指门闩轮回对齐——已觉醒者标记随魂长驻
      // （sync 幂等无操作）；第一世未及十六岁便陨落的，第二
      // 世降生当刻按「第二世起开局即有」补觉醒落定。
      syncRetroGate(state);
      state.reincarnation = null;
      state.birthDraw = null;
      // U-576：新一世开局重新洗一副事件牌堆（上一世的牌堆不跨世）。
      next.eventDeck = shuffledEventDeck(state);
      // U-388：新一世开局即贴满委托板（板面补齐口径见 state.ts）。
      ensureCommissionBoard(state);
      // U-389：新一世开局即挂满限时帖（上一世的帖不跨世带入）。
      ensureTimedBoard(state);
      // U-390：新一世开局即刷出降生之月的第一批日常委托（上一世的
      // 日常委托不跨世带入，首次刷新不留痕）。
      ensureDailyBoard(state);
      applyCultivationLevels(state);
      pushLog(state, next.lifeNo, "birth",
        `第${next.lifeNo}世开启：${next.name}（${next.origin}，${next.rootName}${destiny ? `，命格「${destiny.name}」` : ""}）。本世评级 ${re.grade}，得传承点 ${re.legacyEarned}（#54 明细：境界点 ${re.legacyRealmPoints} + 阶段点 ${re.legacyStagePoints} + 评级加成 ${re.legacyGradePoints}${re.legacyArtifactBonus > 0 ? ` + 法宝加成 ${re.legacyArtifactBonus}（「${re.legacyArtifactName}」）` : ""}）${keptCost > 0 ? `，赎回保留支出 −${keptCost}` : ""}${carryRefund > 0 ? `，带走被无灵根拦截、赎回价退还 +${carryRefund}` : ""}${mainlineBonusNote}（余 ${next.legacyPoints}）。${re.memoryNote}保留：${keptNames.join("、") || "无"}${re.artifactShattered && artifactKeep ? "（走火入魔魂飞魄散，赎回的法宝已碎裂）" : ""}；继承修为 ${inherited} 点${inheritRate > 0 ? `（前世总修为打折，只留${Math.round(inheritRate * 100)}%）` : ""}，今生起点 ${realmText(next, state.settings)}。`);
      // U-439：新世时代降生明示（掷中才记；上一世的时代不
      // 跨世，新世掷到什么就是什么，平世不写时代行）。
      logEraBirth(state, next);
      // U-440：新世量劫环降生明示（每世必记：链已在上方推
      // 进一环，本世所处环即推进后的环）。
      logCalamityBirth(state, next);
      // U-432：借尸转生的降生播报——借了谁的尸、姓名/出身如
      // 何落定、附带几何，逐项可对账；持有凭据却没选借尸的，
      // 凭据作废在此明示（不跨多世囤积）。
      if (corpseUse) {
        pushLog(state, next.lifeNo, "birth", corpseUse.tier === "identity"
          ? `⚰️ 借尸转生：这一世，你借的是第${corpseUse.foundLife}世在「${corpseUse.foundLocationName}」收下的逝者身份——顶着「${corpseUse.name}」的名字、以「${corpseUse.origin}」的出身降生，还带着此人留下的一份家底（起始灵石 +${corpseUse.bonusStones}，已入账）。命格、灵根、天赋仍按降生抽选落定；借的是人尸，这一世必为人形，不掷非人形态。凭据已消耗。`
          : `⚰️ 借尸转生：这一世，你借的是第${corpseUse.foundLife}世在「${corpseUse.foundLocationName}」收下的无主尸身——出身不再全凭天意乱掷，落定为中档出身「${next.origin}」；姓名照常（自填或随机），命格、灵根、天赋仍按降生抽选落定；借的是人尸，这一世必为人形，不掷非人形态。凭据已消耗。`);
      } else if (corpseHeld) {
        pushLog(state, next.lifeNo, "birth", `⚰️ 借尸凭据作废：第${corpseHeld.foundLife}世在「${corpseHeld.foundLocationName}」收下的${corpseHeld.tier === "identity" ? `逝者身份「${corpseHeld.name}」` : "无主尸身"}没有用上——凭据只等这一回轮回，不选即作废，不跨多世囤积。这一世照常随机出身。`);
      }
      // U-427：非人世的降生标示——形态、来历与本世倾斜在开局
      // 即明示（角色页另有常驻标示）；形态只管本世，九境/突破/
      // 轮回结算与人形世无异，死后下一世重新掷形态。
      if (nextForm) {
        pushLog(state, next.lifeNo, "birth",
          `🐾 非人转世：这一世，你托生为「${nextForm.name}」。${nextForm.desc}本世倾斜：${nextForm.tiltText}。形态只管这一世——探索时还会遇上只属于${nextForm.name}的际遇；这一世终了，照常轮回，下一世重新掷形态（多半仍是人形）。`);
      }
      // U-422：本世新埋的随机埋点遗藏逐件记一条线索日志——新世
      // 开局即可在编年史与「因果待办」里凭线索寻挖；日志只给模
      // 糊线索、绝不报地点名（cacheClueText 口径，档位 0）。
      for (const b of newCaches) {
        pushLog(state, next.lifeNo, "treasure", `🧭 前世遗藏：第${b.buriedLife}世赎回的「${b.treasureName}」已由天意埋往他方，冥冥中只留一缕感应——${cacheClueText(state, b)}`);
      }
      // U-423：尚有未取回的亲手埋宝时，新世开局即明示埋点与取
      // 回法（与 U-422 的保密随机埋点相反：亲手埋宝的地点是玩
      // 家自己选的、明示无妨）——去该地迎战守宝傀儡，胜之取回。
      if (state.selfBuried) {
        const sb = state.selfBuried;
        pushLog(state, next.lifeNo, "treasure", `🗡️ 亲手埋宝：第${sb.buriedLife}世的你亲手在「${sb.locationName}」埋下了「${sb.itemName}」，守宝傀儡还守在原地——去那里迎战它，胜之即可取回原物（地图页到该地会出现取回入口）。`);
      }
      // U-424：尚有未寻回的道蕴珠时，新世开局即明示封存地与
      // 寻回法（与亲手埋宝同为玩家自选、明示无妨）——亲自到
      // 封存地直接取回，无战斗无判定、封存修为全额入账；本
      // 次继承修为已不含封存部分（封印当刻已扣出留存基数）。
      if (state.daoyunBead) {
        const bead = state.daoyunBead;
        pushLog(state, next.lifeNo, "treasure", `🔮 道蕴珠：第${bead.sealedLife}世的你把 ${bead.amount} 点修为封入道蕴珠、封存在「${bead.locationName}」——它独立于轮回折损存续至今（本次继承修为不含它）。亲自去到「${bead.locationName}」，即可全额寻回（地图页到该地会出现寻回入口）。`);
      }
      // 轮回点发放日志已前移到结算生成当刻（buildReincarnation）：
      // 那时余额未被开局分配消费，账目自洽（2026-11-18 自测修复）。
      if (boostNote) pushLog(state, next.lifeNo, "birth", boostNote);
      if (boonNote) pushLog(state, next.lifeNo, "birth", boonNote);
      if (artifact && artifactSealed) pushLog(state, next.lifeNo, "birth", `🗡️ 本命法宝「${artifact.name}」随轮回带走，但新世境界未至（需${artifactGate(state, next).minRealmName}境，当前炼气）——法宝封存于身、加成暂不生效，境界达到后自动解封认主。`);
      // U-627：无灵根带走拦截的降生播报（兜底路径才走到这里：
      // 结算期已先行过滤/拦截）与起步功法播报。
      if (carryBlockedByNoRoot && carryTechniqueId) {
        const blockedName = techById(carryTechniqueId)?.name ?? carryTechniqueId;
        pushLog(state, next.lifeNo, "birth", `无灵根，无法引气：这一世天生无灵根、感应不到灵气——原定带走的引气类功法「${blockedName}」学不了，未能带入本世${carryRefund > 0 ? `，赎回它的传承点 ${carryRefund} 已退还` : ""}。无灵根只能修习体修类功法。`);
      }
      if (starterGrantedNext) {
        pushLog(state, next.lifeNo, "birth", `天生无灵根，感应不到灵气、引气无门——好在自幼打熬筋骨，开局自带凡阶体修功法《凡骨锻体篇》（已录入知识图鉴）：往后修炼改走炼体，修为全凭体魄锤炼，引气类功法这一世学不了。`);
      }
      // U-086/U-614：带走功法的重学播报——图鉴之助在本世如何生效
      // 写明（待遇按降生当刻图鉴印记 t 换算，与结算候选快照同源：
      // 结算生成后到降生之间印记不再变化）。
      if (freeCand && carryLearnInfo?.relearned) {
        const freeTech = techById(freeCand.id);
        pushLog(state, next.lifeNo, "birth", `📖 知识图鉴：凭图鉴精通印记免费带走功法「${freeCand.name}」——不花传承点。此番属重学：${imprintLabelFor(carryLearnInfo.imprint)}（强度 ${imprintTextFor(carryLearnInfo.imprint)}/100），本世自${freeTech ? techLayerText(freeTech, carryLearnInfo.startPoints) : "第 1 层"}起步、增长 +${carryLearnInfo.gainBonusPct}%。`);
      } else if (techniqueKeep && carryLearnInfo?.relearned) {
        const keptName = re.keepsakeCandidates.find((x) => x.kind === "technique" && x.id === techniqueKeep.id)?.name ?? techniqueKeep.id;
        const keptTech = techById(techniqueKeep.id);
        pushLog(state, next.lifeNo, "birth", `📖 知识图鉴：赎回的功法「${keptName}」前世已收录于图鉴，此番属重学——前世参悟犹在，本世自${keptTech ? techLayerText(keptTech, carryLearnInfo.startPoints) : "第 1 层"}起步、增长 +${carryLearnInfo.gainBonusPct}%（精通印记·${imprintLabelFor(carryLearnInfo.imprint)}，强度 ${imprintTextFor(carryLearnInfo.imprint)}/100）。`);
      }
      // U-394：本世恰好达到解锁世数的外传包在此播报——新包事件已随
      // 本世牌堆建堆加入轮询（建堆过滤在 state.ts shuffledEventDeck）。
      for (const p of EVENT_PACKS.packs) {
        if (p.minLife === next.lifeNo && p.eventIds.length > 0) {
          pushLog(state, next.lifeNo, "birth", `📚 外传解锁：${p.name}——${p.desc}（${p.eventIds.length} 桩新际遇已加入本世探索轮询）`);
        }
      }
      // U-395：上一世降生之后才投放的新批次在此播报——其事件已随
      // 本世牌堆版本推进加入轮询（建堆过滤在 state.ts
      // shuffledEventDeck / drawEventFromDeck），旧存档无需重开。
      for (const b of EVENT_RELEASES.batches) {
        if (b.version > c.deckVersion && b.version <= next.deckVersion) {
          pushLog(state, next.lifeNo, "birth", `🆕 事件投放：${b.name}——${b.desc}（第 ${b.version} 批共 ${b.eventIds.length} 桩新增际遇已随这一世轮回入世，加入本世探索轮询）`);
        }
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- U-002 轮回点开局分配 + #60 在世中途分配 ----------
  // 轮回点两条花费路径：①降生阶段（无角色 / 角色已陨落待轮回）逐点
  // 分给四维初始属性（birthBoost 暂存、降生时落定，价格与单项上限
  // 出自配置表，减分原价退回）；②在世期间（#60 修复）中途分配——
  // 正数即刻落到当前角色四维并记入 state.lifeAlloc，负数只许退回
  // 本世中途分配过的点数（lifeAlloc 为上限，降生生效的点数不可退）。
  // 点数池与传承点完全分开：本组动作只读写 state.reincarnationPoints
  // / state.birthBoost / state.lifeAlloc，绝不碰 legacyPoints。
  // #60 口径：一切不受理情形一律记一条 hint 日志明示原因后原样返回
  // （与待决事件/境界门槛拦截同一口径），校验全过之前不改任何字段
  // ——绝不返回成功却无效果。

  allocatePoints: defineAction({
    description: "轮回点分配：降生阶段把轮回点逐点分给下一世的初始属性（birthBoost 暂存、降生时生效）；角色在世时为中途分配——正数扣点后立即加到当前角色四维、负数只退回本世中途分配过的点数，均受配置表单项上限与余额约束并记日志；余额不足、超单项上限、退点超本世中途记录等不受理情形记 hint 明示原因、状态不动。只花轮回点，不碰传承点。",
    request: z.object({
      attr: z.enum(["might", "sense", "fortune", "body"]),
      delta: z.number().int().min(-10).max(10),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const cfg = REINCARNATION_POINTS;
      const attrName = ATTR_NAME[args.attr] ?? args.attr;
      const c = state.character;
      // #60：不受理统一出口——记 hint 明示原因（编年史可见）、除日志
      // 外状态分毫不动，与全站拦截口径一致。
      const reject = async (lifeNo: number, reason: string): Promise<StateResponse> => {
        pushLog(state, lifeNo, "hint", reason);
        await saveState(ctx, state);
        return toResponse(state);
      };
      if (args.delta === 0) {
        return reject(c?.lifeNo ?? state.lives.length + 1, `轮回点分配未受理：调整量为 0，没有可分配的点数——给${attrName}加点请用正数、退点请用负数。`);
      }
      if (c && !c.dead) {
        // ---------- 在世中途分配（#60 修复） ----------
        const alloc: BirthBoost = state.lifeAlloc ?? { might: 0, sense: 0, fortune: 0, body: 0 };
        if (args.delta > 0) {
          if (alloc[args.attr] + args.delta > cfg.attrCapPerAttr) {
            return reject(c.lifeNo, `轮回点分配未受理：${attrName}本世中途分配已达 ${alloc[args.attr]} 点，再加 ${args.delta} 点会超过单项上限 ${cfg.attrCapPerAttr} 点——本次未扣点、属性未变。`);
          }
          const cost = args.delta * cfg.attrCostPerPoint;
          if (cost > state.reincarnationPoints) {
            return reject(c.lifeNo, `轮回点分配未受理：轮回点不足——给${attrName}加 ${args.delta} 点需 ${cost} 点，你只有 ${state.reincarnationPoints} 点。本次未扣点、属性未变。`);
          }
          const before = state.reincarnationPoints;
          state.reincarnationPoints -= cost;
          alloc[args.attr] += args.delta;
          state.lifeAlloc = alloc;
          c[args.attr] += args.delta;
          pushLog(state, c.lifeNo, "growth", `🔄 轮回点中途淬体：${attrName} +${args.delta}（现 ${c[args.attr]}），花费轮回点 ${cost}（余 ${before} → ${state.reincarnationPoints}）。此点已即刻生效，本世内可退回。`);
        } else {
          const back = -args.delta;
          if (back > alloc[args.attr]) {
            return reject(c.lifeNo, `轮回点退点未受理：${attrName}本世中途分配只有 ${alloc[args.attr]} 点，退不了 ${back} 点——降生时生效的开局分配不在中途记录里，不可在世退回。本次未退点、属性未变。`);
          }
          const refund = back * cfg.attrCostPerPoint;
          const before = state.reincarnationPoints;
          alloc[args.attr] -= back;
          state.lifeAlloc = alloc;
          c[args.attr] -= back;
          state.reincarnationPoints += refund;
          pushLog(state, c.lifeNo, "growth", `🔄 轮回点中途退点：${attrName} −${back}（现 ${c[args.attr]}），退回轮回点 ${refund}（余 ${before} → ${state.reincarnationPoints}）。`);
        }
        await saveState(ctx, state);
        return toResponse(state);
      }
      // ---------- 降生阶段分配（原 U-002 路径，暂存与生效不变） ----------
      const boost: BirthBoost = state.birthBoost ?? { might: 0, sense: 0, fortune: 0, body: 0 };
      const nextVal = boost[args.attr] + args.delta;
      // 越界（超单项上限 / 减到负数）或余额不足时整笔不结算：#60 起
      // 不再静默——记 hint 明示原因，暂存与余额分毫不动。
      if (nextVal < 0 || nextVal > cfg.attrCapPerAttr) {
        return reject(c?.lifeNo ?? state.lives.length + 1, `轮回点分配未受理：${attrName}的开局分配现为 ${boost[args.attr]} 点，本次调整后会 ${nextVal < 0 ? "低于 0" : `超过单项上限 ${cfg.attrCapPerAttr} 点`}——未做任何改动。`);
      }
      const cost = args.delta * cfg.attrCostPerPoint;
      if (cost > state.reincarnationPoints) {
        return reject(c?.lifeNo ?? state.lives.length + 1, `轮回点分配未受理：轮回点不足——给${attrName}加 ${args.delta} 点需 ${cost} 点，你只有 ${state.reincarnationPoints} 点。未做任何改动。`);
      }
      boost[args.attr] = nextVal;
      state.birthBoost = boost;
      state.reincarnationPoints -= cost;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  buyBirthBoon: defineAction({
    description: "轮回点开局强化（U-021）：购入或退订一项「再战天道」强化项（配置表 boons：气血/法力上限、寿元、开局灵石），购入扣轮回点、退订原价退回，降生时一次性生效；与 U-002 的属性分配/重置候选分开记账，同走轮回点池、不碰传承点。",
    request: z.object({ boonId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      const boon = birthBoonById(args.boonId);
      if (!boon) return toResponse(state);
      if (!state.birthBoons) state.birthBoons = [];
      const idx = state.birthBoons.indexOf(boon.id);
      if (idx >= 0) {
        // 退订：降生前可反悔，原价退回轮回点池。
        state.birthBoons.splice(idx, 1);
        state.reincarnationPoints += boon.cost;
      } else {
        // 购入：余额不足整笔不结算、不改状态；每项每世只购一份。
        if (state.reincarnationPoints < boon.cost) return toResponse(state);
        state.reincarnationPoints -= boon.cost;
        state.birthBoons.push(boon.id);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  resetDrawWithPoints: defineAction({
    description: "轮回点开局分配：花费轮回点（配置表定价）定向重置降生抽选的天赋候选与灵根候选——出身/命格不动、已选天赋清空；结算中重置时天赋仍走本世评级池。与免费的「全部重抽」分工：那个重抽全部四项，这个只换天赋与灵根。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      const draw = state.birthDraw;
      if (!draw) return toResponse(state);
      const cfg = REINCARNATION_POINTS;
      if (state.reincarnationPoints < cfg.resetCost) return toResponse(state);
      state.reincarnationPoints -= cfg.resetCost;
      // 灵根候选：与 drawStart/makeBirthDraw 同口径——Q2 锁定废灵根时灵根
      // 不重抽（保持锁定待掷，费用实际只换天赋），其余从灵根池重抽 3 个。
      if (state.settings.q2.value === "waste_root") {
        draw.root = { pool: ["waste"], value: "waste", random: false };
      } else {
        const rootPool = drawThree(ROOTS, rngForNext(state, "points-reset:root")).map((r) => r.id);
        draw.root = { pool: rootPool, value: rootPool[0] ?? draw.root.value, random: true };
      }
      // 天赋候选：轮回结算中仍按本世评级池重抽（与结算生成同一口径）；
      // 第一世开局则从天赋池不放回抽 3（排除项与 makeBirthDraw 一致）。
      if (state.character?.dead && state.reincarnation) {
        draw.talentChoices = rollRatedTalents(rngForNext(state, "points-reset:talents"), state.reincarnation.grade, state.character.talentIds);
      } else {
        const talentPool = TALENTS.filter((t) => !(state.character?.talentIds ?? []).includes(t.id));
        draw.talentChoices = randomSet(rngForNext(state, "points-reset:talents"), 3, talentPool);
      }
      draw.chosenTalents = [];
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

};
