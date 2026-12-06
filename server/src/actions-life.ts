// 轮回修仙跑团 — 降生与轮回动作：抽选命盘、创建角色、轮回结算与开启
// 下一世。从 actions.ts 原样拆分，规则未动。

import { defineAction, z } from "@hatch/space-sdk";
import { ACTION_POINTS, ARTIFACTS, ATTRITION, CALAMITY_CHAIN, CORPSE_REBIRTH, CRAFT_SKILLS, CURRENT_EVENT_VERSION, EVENT_PACKS, EVENT_RELEASES, FORGE, LEGACY_PATHS, LOCATIONS, MAINLINE_TOTAL_SHARDS, MEMORY_ANCHORS, MEMORY_SEALS, MERIT, NAME_POOL, NO_ROOT_ID, COMBAT_ARTS, REINCARNATION_EXTRAS, REINCARNATION_POINTS, REVIVAL_PATHS, ROOTS, ROOT_TIERS, TALENT_LEGACY, TALENTS, TECHNIQUES, TIME_COSTS, birthBoonById, birthPackById, birthSectById, defaultHiddenSlots, destinyById, discipleAptitudeById, dormantTreasureByArtifactId, locById, memoryRecoveryStageFor, meritFateById, migrationTierFor, professionById, talentById, techById, techLayerText, transitRouteById, treasureById, mortalJobById, MARKET_HALL, SUB_CURRENCIES, BLOODLINE } from "./data";
import {
achievementMarksOf, advanceCalamityChainAtRebirth, applyBirthBoons, applyBirthBoost, applyBirthBuilds, applyBirthForm, applyBirthIdentity, applyClanRelicBirth, applyFinaleBirth, assignGuardTarget, assignDoomNode, maybeApplyTribeFall, applyCultivationLevels, applyGoldenFingerBirth, applyJadeLoadout, applyLegacyPerk, applyLineageBirthBonuses, applyManorBirthright, applyRebirthTrait, applySurvivalLegacy, applyTalentsOnCreate, artifactGate, bloodlineHeirOf, cacheClueText, calamityChainOf, calamityRingOf, checkDeath, clampLifeCultGain, craftLevelFor, craftLevelFloorUses, deathCacheItemsText, defaultRelicSiteStates, defaultSecretRealmStates, depositNodeCache, eraDefOf, grantArtifact, grantNoRootStarterTechnique, grantShards, heirCandidateOf, imprintLabelFor, imprintTextFor, loadState, lotteryDrawsAvailable, manorLevelOf, maybeApplyDeclinedHeritage, meritSpentOf, pushLog, realmText, recordTechniqueLearned, rollBirthForm, rollBirthRace, applyBirthRace, rollEraForLife, rollLifeTasks, rollRebirthTrait, emptyCommissionState, emptyDailyState, emptyFamilyHerbState, emptyHallTaskState, emptyQuestState, emptyRoundGoalState, emptySectEvents, emptySectExpansion, emptySignInState, emptyTimedEventState, rollMortalJobId, rollLostItemForLife, ensureCommissionBoard, ensureDailyBoard, ensureTimedBoard, realmsFor, rngForNext, saveState, SAVE_ID, selfBuriedItemDef, settleBeastTideYear, shuffledEventDeck, starAllocatedTotal, starChartValue, starRemoveLevels, syncRetroGate, voluntaryRebirthEligibility, weekKeyOf, type BirthBoost, type BloodlineDescendant, type BuriedTreasure, type Character, type DeathCache
} from "./state";
import { ATTR_NAME } from "./events";
import { applyDestiny, buildLifeBiography, buildLifeRegrets, buildReincarnation, drawThree, makeBirthDraw, makeFragments, resolveChoice, rollRatedTalents, settleAchievementsAtDeath } from "./reincarnation";
import type { GameState } from "./state";
import { SeededRng, makeSeed, randomSet, uniformTable, weighted } from "./rng";
import { inheritanceConversion } from "./conversion";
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
      // U-042：手动改任一分项即解除打包（三项不再按打包一体落定）。
      draw.packId = null;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectBirthPack: defineAction({
    description: "降生打包抽取（U-042）：选定本副降生抽选掷出的一个打包（灵根档位+命格+身份一体），出身/命格/灵根三项即按打包落定（仍可逐项手动改选，改任一项即解除打包）；传空 id 为解除打包（三项保留当前值、改回分项抽）。打包只在本副抽选的候选内可选，角色在世时不受理。",
    request: z.object({ packId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      if (!state.birthDraw) state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), state.character?.talentIds ?? []);
      const draw = state.birthDraw;
      if (!args.packId) {
        draw.packId = null;
        await saveState(ctx, state);
        return toResponse(state);
      }
      const snap = (draw.packs ?? []).find((p) => p.id === args.packId);
      const def = snap ? birthPackById(snap.id) : undefined;
      if (!snap || !def) return toResponse(state);
      draw.origin = { pool: draw.origin.pool, value: def.origin, random: false };
      draw.destiny = { pool: draw.destiny.pool, value: def.destinyId, random: false };
      draw.root = { pool: draw.root.pool, value: def.rootId, random: false };
      draw.packId = def.id;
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
        // U-027/U-050：第一世无转世身职业、新手保底未用过。
        professionName: "", rookiePageLife: 0,
        // U-004/U-011：第一世无转世特质、图鉴奖励未领。
        traitId: "", codexArtifactClaimed: false,
        // 第 17 批 U-062：金手指在构造尾巴掷定落账（第一世也掷）。
        goldenFingerId: "",
        // U-056：第一世无前世，遗憾清单为空。
        lifeRegrets: [],
        // 第 19 批：U-059 本世任务清单在构造尾巴掷定（此处先
        // 空）；U-070 修为上限记账本世起算；U-066 吞噬进阶对
        // 齐状态本世起算（未落定过）。
        lifeTasks: [],
        lifeCultGained: 0, lifeCultCapLogged: false,
        artifactDevourAppliedFor: "", artifactDevourTierApplied: 0,
        // 第 20 批：U-069/U-120 感悟与轮回草本世起算（皆 0）；
        // U-097 前世感悟在构造后按记忆判定落定（见下方落定段）。
        daoInsight: 0, daoInsightGranted: 0,
        pastInsightCharges: 0, reincarnationGrass: 0,
        // 第 21 批：U-083 失物本世起算（第一世无前世可丢、空
        // 串）；U-091 劫力 0；U-089 记忆觉醒——第一世无保留记
        // 忆可觉醒，给 true（无物待醒）。
        lostItemId: "", lostItemFound: false,
        tribulationPower: 0, memoryAwakened: true,
        // 第 22 批 U-095：第一世无前世残页，道书直减为 0。
        daoBookDcDown: 0,
        // 第 23 批：U-098 第一世无前世记忆可封（null）；U-099
        // 陨丹只在第二世起的降生掷定，第一世恒无。
        wangqing: null, fatePill: false,
        // 第 24 批：第一世无前世可跌、无特性（U-113/U-115）。
        fallenRebirth: null, realmTraitId: "", pendingRealmTraits: null,
        brkTiers: { low: 0, mid: 0, high: 0 }, rootInsight: null, rootLossWarded: false, blueprintClaimed: [], permAlloc: { might: 0, speed: 0, guard: 0, spirit: 0 }, starNodes: {}, starRespecLife: 0, daoBlessing: null,
        // 第 27 批：第一世无入魔倾向、无转世形态、无息壤。
        demonTendency: 0, demonized: false, soulForm: "", revivalSoil: 0,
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
        // 第 28 批 U-135/U-136/U-140：弟子名册 / 宝地 / 自建门派皆本世制，第一世恒空。
        disciples: [], treasures: {}, treasureBuild: null, ownSect: null,
        squad: [], discipleInjuries: {}, grounds: {}, groundsBuild: null, groundsPrisoners: [], tavernIntel: 0, sectEvents: emptySectEvents(), sectSchoolId: "", birthSectId: draw.sectAspirationId ?? "", discipleFavors: {}, craftPostId: "", ruinedSect: null, facilities: {}, facilityBuild: null, tribeFall: null, declinedHeritage: null, sectLines: { industry: 0, talent: 0, prestige: 0 }, apprentice: null, sectBranches: [], sectGranary: { food: 0, materials: 0, posts: {}, deficit: false, stocked: false }, sectNetwork: { relations: {}, stances: {}, camp: "", lastGift: {}, lastRaid: {}, lastAid: {} }, powerReps: {}, createdTechs: [], sectSignature: "", foundingToken: 0, homesteadLife: { prosperity: 0, retainers: 0, retainerCarry: 0 }, sectExp: emptySectExpansion(), 
        weekKey: weekKeyOf(new Date()), groupCounts: {}, exploreCounts: {}, caveClaimedLife: 0,
        destinyId: "", sectRankId: "", sectContrib: 0, sectJoinedTotalMonths: 0, gossipSeen: [],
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
        // 灵石经济扩展（第 6 批）：鱼饵/跑商货物/丹药存折/签到保底/
        // 补给点/四类支出皆本世制，降生构造点给初值（轮回不带走）。
        bait: 0, tradeGoods: {}, pillVault: { heal: 0, cult: 0, brk: 0 },
        stipendMonth: -1, supplyMonth: -1, supplyUses: 0,
        spending: { technique: 0, artifact: 0, pill: 0, cave: 0 },
        // 副职联动（第 10 批）：洞府灵气攒进度与每门副职首练月份
        // 皆本世制，降生构造点给初值（轮回不带走）。
        caveAura: 0, craftFirstMonth: {},
        // 第 11 批：遗憾待办已勾销键集（U-500）与副职签到连续档
        // （U-481）皆本世制，降生构造点给初值（轮回不带走）。
        lifeRegretClaimed: [], craftSigninStreak: 0, craftSigninMonth: -1, craftSigninPendingStreak: 0,
        // 第 12 批副职扩展：灵田种植线/心得帖/凡人职业/仙官杂役/
        // 任务大厅/采集制作皆本世制，降生构造点给初值（轮回不带
        // 走）；凡人职业在构造尾巴掷定（洗牌之前，见下方）。
        herbs: {}, herbPlots: [], skyBottle: false, bottleAura: 0, bottleAuraMonth: -1,
        familyHerb: emptyFamilyHerbState(), familyRep: 0,
        craftBonusProf: {}, craftPostReads: {},
        mortalJobId: "", jobWorkMonth: -1,
        officialPostId: "", officialRep: 0, officialStreak: 0, officialMonth: -1,
        hallTasks: emptyHallTaskState(),
        gatherMats: {}, gatherWeaponId: "", gatherSupplies: {},
        // 斗法扩展（第 7 批）：翻盘充能降生满值、恢复锚点对齐降生
        // 月份；蓄力/结仇/切磋计数皆本世起算（轮回不带走）。
        artifactCharge: COMBAT_ARTS.turnaround.chargeMax, artifactChargeMonth: 16 * TIME_COSTS.monthsPerYear,
        chargeStance: false, chargeCount: 0, feuds: [], sparMonth: -1, sparCount: 0, sparWins: 0, dungeonRun: null, duel: null,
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
        relations: [], cohabitNpcId: "", deadNpcs: [], pills: { heal: 0, cult: 0, brk: 0 }, caveLevel: 0, breakBonus: 0,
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
      // 第 31 批 U-161/U-162：开局宗门志向落定（birthSectId 已
      // 在构造时按抽选写入）与差异化起手构筑（按灵根 + 志向
      // 两套配置落定，与 reincarnate 共用同一落定点）。
      if (c.birthSectId) {
        const aspSect = birthSectById(c.birthSectId);
        if (aspSect) pushLog(state, c.lifeNo, "birth", `🧭 开局定宗门：这一世降生便立下志向——「${aspSect.name}」。${aspSect.styleText}${aspSect.tendencyText}志向选定、本世锁定（流派打法自此而定）。`);
      }
      const firstBuildNote = applyBirthBuilds(state, c);
      if (firstBuildNote) pushLog(state, c.lifeNo, "birth", firstBuildNote);
      // 第 32 批 U-183：部落覆灭开局掷定（新种子流、未抽中
      // 时逐字不变）。
      const firstTribeNote = maybeApplyTribeFall(state, c);
      if (firstTribeNote) pushLog(state, c.lifeNo, "birth", firstTribeNote);
      // 第 33 批 U-193：没落传承开局掷定（只读快照种子、未
      // 抽中时逐字不变）。
      const firstHeritageNote = maybeApplyDeclinedHeritage(state, c);
      if (firstHeritageNote) pushLog(state, c.lifeNo, "birth", firstHeritageNote);
      // 第 50 批 U-445/U-446/U-447：身份取代落定（只读快照
      // 种子、每世必落一身份：资源/职业人际/悟道路线三段）。
      pushLog(state, c.lifeNo, "birth", applyBirthIdentity(state, c));
      // 第 55 批 U-511：本世守护目标落定（与 reincarnate 共
      // 用同一落定点、按世号轮定）。
      pushLog(state, c.lifeNo, "birth", assignGuardTarget(state, c));
      // 第 56 批 U-536：本世必死节点落定（与 reincarnate 共
      // 用同一落定点、按世号轮定；同点同步 U-539 身份加成）。
      pushLog(state, c.lifeNo, "birth", assignDoomNode(state, c));
      if (boostNote) pushLog(state, c.lifeNo, "birth", boostNote);
      if (boonNote) pushLog(state, c.lifeNo, "birth", boonNote);
      // U-042：第一世若选了降生打包，出身/命格/灵根已按打包落
      // 定（resolveChoice 读的是打包写进抽选三项的值），在此明示。
      const firstPack = draw.packId ? birthPackById(draw.packId) : undefined;
      if (firstPack) pushLog(state, c.lifeNo, "birth", `🎁 降生打包落定：这一世按打包「${firstPack.name}」降生——${firstPack.desc}`);
      // 第 14 批：U-005 传家宝 + U-012 图鉴集满的跨世永久被动在
      // 降生时一并落定（第一世恒无——条件都读跨世累计量，首世
      // 皆为 0；与 reincarnate 共用同一结算点）。
      const lineageNote = applyLineageBirthBonuses(state, c);
      if (lineageNote) pushLog(state, c.lifeNo, "birth", lineageNote);
      // 第 17 批：U-062 本世金手指掷定落账（每世开局抽一、第一
      // 世也掷）；U-052 存活折算永久点落定（新档池子为 0、恒无
      // 此行，与 reincarnate 共用同一落定点）。
      pushLog(state, c.lifeNo, "birth", applyGoldenFingerBirth(state, c));
      const firstSurvivalNote = applySurvivalLegacy(state, c);
      if (firstSurvivalNote) pushLog(state, c.lifeNo, "birth", firstSurvivalNote);
      // #60：本世中途分配记录随新角色清零（上一世的中途点数已随
      // 上一世落定，不带入新世的可退额度）。
      state.lifeAlloc = { might: 0, sense: 0, fortune: 0, body: 0 };
      state.character = c;
      // 第 25 批 U-108/U-118：庄园福荫落定（开局灵石按庄园等
      // 级拨付；第一世庄园恒 0 级、无声无息）。
      applyManorBirthright(state, c);
      // U-435：金手指门闩降生对齐——降生年龄恰为解锁年龄
      // （16 岁）时当场觉醒落定（永久标记 + 一次性觉醒日志
      // 随本次降生响应下发）；未达年龄的降生（构造存档）不
      // 触发，待其在游戏中跨过十六岁时由时间推进口觉醒。
      syncRetroGate(state);
      state.birthDraw = null;
      // U-490：本世凡人职业在洗牌之前掷定——职业限定事件据此入堆。
      c.mortalJobId = rollMortalJobId(state);
      { const job = mortalJobById(c.mortalJobId); if (job) pushLog(state, c.lifeNo, "birth", `🧑‍🌾 这一世投身凡尘，先操一份营生：${job.name}——${job.blurb}（打工在凡村/坊市的营生区，每月一次，工钱 ${job.wage} 灵石。）`); }
      // U-576：本世开局洗一副事件牌堆，本世探索从牌堆抽牌不重复。
      c.eventDeck = shuffledEventDeck(state);
      // U-388：新一世开局即贴满委托板（板面补齐口径见 state.ts）。
      ensureCommissionBoard(state);
      // U-389：新一世开局即挂满限时帖（挂帖年龄自降生之年起算）。
      ensureTimedBoard(state);
      // U-390：新一世开局即刷出降生之月的第一批日常委托（按月刷新
      // 口径见 state.ts 的 ensureDailyBoard，首次刷新不留痕）。
      ensureDailyBoard(state);
      // 第 19 批 U-059：本世任务清单在降生尾巴掷定（每世一份、
      // 开局明示，轮回结算时按完成度发奖）。
      c.lifeTasks = rollLifeTasks(state);
      pushLog(state, c.lifeNo, "birth", `📋 本世任务清单：这一世要做的事已经列好了——${c.lifeTasks.map((t) => t.label).join("；")}。做完几条、轮回结算时按完成度发奖（清单在角色页常驻可查）。`);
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
      // 第 59 批 U-552：轮回前自动存档快照——结算生成之前，
      // 先把死前一刻的整档状态序列化单独存一份（同世只存
      // 第一份、不覆盖）；结算成功后由 reincarnate 清除，
      // 结算出问题时玩家可在结算页用它恢复到结算前。
      if (!state.preReincarnationSnapshot || state.preReincarnationSnapshot.lifeNo !== c.lifeNo) {
        const frozen = { ...state, preReincarnationSnapshot: null, reincarnation: null };
        state.preReincarnationSnapshot = { lifeNo: c.lifeNo, payload: JSON.stringify(frozen) };
      }
      // 第 61 批 U-560：结算时成就评估——死法类成就在结算生成
      // 之前按本世真实死因对账点亮（注册表与点亮账与读档对齐
      // 共用，见 reincarnation.ts 的 settleAchievementsAtDeath）。
      settleAchievementsAtDeath(state, c);
      if (!state.reincarnation) state.reincarnation = buildReincarnation(state, c);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectKeepsake: defineAction({
    description: "轮回结算：点选一件保留候选（法宝/功法/遗藏/道体命格），用传承点赎回或取消；遗藏的埋点由天意在轮回落定时随机生成（U-422），不由玩家选地点。U-048：前世功法（图鉴里往世学过、非本世所学，按品阶定价）与道体（上一世命格，固定价）同进赎回池，赎回道体则下一世沿用该命格、不再另掷。",
    request: z.object({ kind: z.enum(["artifact", "technique", "treasure", "destiny"]), id: z.string().min(1), locationId: z.string().optional() }),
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
      // U-048：前世功法候选（pastLife 标记，图鉴里往世学过）同
      // 样可赎回——候选池本身即服务端生成的白名单，以候选的
      // pastLife 标记为准放行，不再限本世所学。
      if (args.kind === "technique" && c.techniqueId !== args.id && !cand.pastLife) return toResponse(state);
      // U-048：道体候选只许赎回上一世实际所带命格（候选池口径
      // 的服务端兜底）。
      if (args.kind === "destiny" && c.destinyId !== args.id) return toResponse(state);
      if (args.kind === "artifact") re.keepsakes = re.keepsakes.filter((k) => k.kind !== "artifact");
      if (args.kind === "technique") re.keepsakes = re.keepsakes.filter((k) => k.kind !== "technique");
      if (args.kind === "destiny") re.keepsakes = re.keepsakes.filter((k) => k.kind !== "destiny");
      // U-051：赎回带走与入门互斥（功法槽只有一门）——赎回选中
      // 某门功法时，若它正被选作入门，清掉入门选定（赎回优先，
      // 入门价不扣）。
      if (args.kind === "technique" && re.entryTechniqueId === args.id) re.entryTechniqueId = null;
      // U-422：遗藏不再要求（也不接受）玩家选埋藏地点——埋点在
      // 轮回落定时随机生成（见 reincarnate），此处即便传了
      // locationId 也忽略，keepsake 不落地点。
      const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
      // U-056/U-051：可支配传承点 = 旧余额 + 本世新得 + 遗憾奖励
      // − 已选入门的入门价（入门与赎回同池计价，账目一处对齐）。
      const entryCostNow = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
      if (keptCost + entryCostNow + cand.cost > c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0)) return toResponse(state);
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

  selectEntryTechnique: defineAction({
    description: "轮回结算（U-051）：选定一门前世功法「入门」带入下一世——候选为知识图鉴里往世学过、未精通、非本世所学的功法，按品阶付传承点入门价（恒低于赎回价）；降生时该功法落槽、从第一层从头练（免去找残页与重练的入门门槛，功法本身仍须后续修炼提升）。再点同一门取消、点另一门改选，传空串清空。与传承点赎回/图鉴免费带走互斥（功法槽只有一门）：选入门会清掉同门的赎回选定，赎回/免费带走优先落槽时入门不生效也不扣价。",
    request: z.object({ techniqueId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (!args.techniqueId) {
        if (re.entryTechniqueId) { re.entryTechniqueId = null; await saveState(ctx, state); }
        return toResponse(state);
      }
      const cand = (re.entryTechniqueCandidates ?? []).find((x) => x.id === args.techniqueId);
      if (!cand) return toResponse(state);
      if (re.entryTechniqueId === args.techniqueId) {
        re.entryTechniqueId = null;
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-627：下一世无灵根时引气类功法不可入门——与赎回/免费
      // 带走同口径拦截并明示（候选下发时已过滤，此处服务端兜底）。
      if (noRootBlocksTechnique(state, args.techniqueId)) {
        pushLog(state, c.lifeNo, "technique", `无灵根，无法引气：下一世天生无灵根、感应不到灵气——引气类功法「${cand.name}」不可入门带走，无灵根只能带体修类功法。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 传承点预算：旧余额 + 本世新得 + 遗憾奖励 − 已赎回支出，
      // 不够付入门价则不选定（面板已按预算置灰，此处服务端兜底）。
      const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
      if (keptCost + cand.cost > c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0)) return toResponse(state);
      re.entryTechniqueId = args.techniqueId;
      // 与赎回互斥：同门若已在赎回里选中，入门优先摘掉赎回选定
      // （赎回价不扣）；免费带走候选与入门候选不重叠（精通与
      // 未精通互斥），无需处理。
      re.keepsakes = re.keepsakes.filter((k) => !(k.kind === "technique" && k.id === args.techniqueId));
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectInheritFocus: defineAction({
    description: "轮回结算（U-065）：三选一继承抉择——在根骨天赋/修为境界/法宝灵宠里选定其一带入下一世，只带选中的那一条：talent = 天赋照常带入、修为不继承、法宝赎回不生效（价退还）；cultivation = 修为照常按规继承、天赋一概不带、法宝赎回不生效（价退还）；artifact = 法宝赎回生效且免价、修为不继承、天赋一概不带。传空串取消抉择、回到照常全通道继承。不花点数。",
    request: z.object({ focus: z.enum(["talent", "cultivation", "artifact", ""]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      re.inheritFocus = args.focus === "" ? null : args.focus;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  buryDeathCache: defineAction({
    description: "轮回结算（U-043）：死前埋宝——陨落者在结算期亲手定一处地点，把行囊里的一批资源（灵石/回春丹/修为丹/破境丹/一种矿石）藏入，留给后世：物品当场从陨落者行囊扣出（不埋也会随轮回清零），埋点自选任意地点；同一时间只许一处未取回的死前埋宝。后世到该地迎战守宝傀儡（与亲手埋宝同一守宝口径），胜则整批原样取回、败则仍在原地可再战；本世不可自挖。不花点数、不占结算挑选位。",
    request: z.object({
      locationId: z.string().min(1).max(40),
      stones: z.number().int().min(0).max(100000),
      pillHeal: z.number().int().min(0).max(999),
      pillCult: z.number().int().min(0).max(999),
      pillBrk: z.number().int().min(0).max(999),
      oreId: z.string().max(40),
      oreCount: z.number().int().min(0).max(999),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (state.deathCache) {
        pushLog(state, c.lifeNo, "hint", `已有一处未取回的死前埋宝：第${state.deathCache.buriedLife}世藏在「${state.deathCache.locationName}」的资源还没被取回——同一时间只许埋一处，先由后世到那里迎战守宝傀儡取回它，再埋新的。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const loc = locById(args.locationId);
      if (!loc) return toResponse(state);
      const oreDef = args.oreId && args.oreCount > 0 ? selfBuriedItemDef("ore", args.oreId) : null;
      if (args.oreId && args.oreCount > 0 && !oreDef) return toResponse(state);
      // 数量以陨落者行囊实存为准（超出实存的部分不埋、逐项钳
      // 制）：埋的是真实持有之物，不凭空生有。
      const stones = Math.min(args.stones, Math.max(0, c.stones));
      const pillHeal = Math.min(args.pillHeal, Math.max(0, c.pills.heal));
      const pillCult = Math.min(args.pillCult, Math.max(0, c.pills.cult));
      const pillBrk = Math.min(args.pillBrk, Math.max(0, c.pills.brk));
      const oreCount = oreDef ? Math.min(args.oreCount, Math.max(0, c.ores[args.oreId] ?? 0)) : 0;
      if (stones <= 0 && pillHeal <= 0 && pillCult <= 0 && pillBrk <= 0 && oreCount <= 0) {
        pushLog(state, c.lifeNo, "hint", "死前埋宝落空：你选的资源行囊里一样都没有（或数量为零）——埋宝埋的是真实持有之物，先选些真有的再来。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      c.stones -= stones;
      c.pills.heal -= pillHeal;
      c.pills.cult -= pillCult;
      c.pills.brk -= pillBrk;
      const ores: Record<string, number> = {};
      if (oreDef && oreCount > 0) { c.ores[args.oreId] = (c.ores[args.oreId] ?? 0) - oreCount; ores[args.oreId] = oreCount; }
      const dc: DeathCache = {
        stones, pills: { heal: pillHeal, cult: pillCult, brk: pillBrk }, ores,
        locationId: loc.id, locationName: loc.name, buriedLife: c.lifeNo,
      };
      state.deathCache = dc;
      pushLog(state, c.lifeNo, "treasure", `死前埋宝：临终之际，你把${deathCacheItemsText(dc)}亲手藏进「${loc.name}」，并留下一具守宝傀儡守在原地——这是留给来世的：后世的你到此地迎战守宝傀儡，胜之即可整批取回；本世不可自挖。藏下的资源已离开行囊（不藏也会随轮回清零）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectRebirthBody: defineAction({
    description: "轮回结算（U-027）：选定一位转世身候选作为下一世身份——候选由出身+职业+特质天赋打包（结算生成时掷定三位）；idx 为候选下标，再点同一位取消选定、点另一位改选，传 -1 清空。选定后降生时出身按候选落定（覆盖降生抽选的出身项）、职业附带（起始灵石/丹药/四维）落账、特质天赋并入天赋保留通道；与借尸转生互斥（借尸优先，选了借尸时转世身不生效）。不花任何点数。",
    request: z.object({ idx: z.number().int().min(-1).max(2) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const bodies = re.rebirthBodies ?? [];
      if (args.idx < 0) {
        if (re.chosenBodyIdx !== null) { re.chosenBodyIdx = null; await saveState(ctx, state); }
        return toResponse(state);
      }
      if (!bodies[args.idx]) return toResponse(state);
      re.chosenBodyIdx = re.chosenBodyIdx === args.idx ? null : args.idx;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectBoonTalent: defineAction({
    description: "轮回结算（U-049）：从结算词条三选一奖励池里选定一条词条（天赋）带入下一世——奖励池在结算生成时自天赋全池抽三（排除上一世已带与降生评级候选）；再点同一条取消、点另一条改选，传空串清空。降生时并入天赋保留通道，仍受天赋上限 3 约束（超出替换最旧）。不花任何点数。",
    request: z.object({ talentId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (!args.talentId) {
        if (re.boonTalentId) { re.boonTalentId = null; await saveState(ctx, state); }
        return toResponse(state);
      }
      const cand = (re.boonChoices ?? []).find((b) => b.id === args.talentId);
      if (!cand) return toResponse(state);
      re.boonTalentId = re.boonTalentId === args.talentId ? null : args.talentId;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectScoreTalent: defineAction({
    description: "轮回结算（U-031）：从结算评分池里选定一条天赋带入下一世——评分池在结算生成时按本世评级档（S/A/B/C，配置表 talent-legacy.json）自天赋池抽三，评分越高品阶越高；再点同一条取消、点另一条改选，传空串清空。降生时并入天赋保留通道，仍受天赋上限 3 约束。不花任何点数。",
    request: z.object({ talentId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (!args.talentId) {
        if (re.scoreTalentId) { re.scoreTalentId = null; await saveState(ctx, state); }
        return toResponse(state);
      }
      const cand = (re.scoreTalentChoices ?? []).find((b) => b.id === args.talentId);
      if (!cand) return toResponse(state);
      re.scoreTalentId = re.scoreTalentId === args.talentId ? null : args.talentId;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  talentLotteryDraw: defineAction({
    description: "成就抽奖换天赋（U-033）：历世轮回碑刻录每攒满配置条数（talent-legacy.json）换一抽——按品阶权重（蓝 60/紫 30/金 10）抽一条未入库的天赋存入跨世天赋库；天赋库里的天赋进轮回结算的天赋取舍候选（U-029），圈定才带入下一世。无可抽次数或全池已入库时只记提示日志、不消耗。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      state.talentVault ??= [];
      if (lotteryDrawsAvailable(state) <= 0) {
        pushLog(state, c.lifeNo, "system", `🎰 成就抽奖：刻录还差 ${TALENT_LEGACY.lottery.marksPerDraw - (achievementMarksOf(state) % TALENT_LEGACY.lottery.marksPerDraw)} 条才攒满一抽（历世轮回碑刻录共 ${achievementMarksOf(state)} 条，每 ${TALENT_LEGACY.lottery.marksPerDraw} 条换一抽）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const unowned = TALENTS.filter((t) => !state.talentVault.includes(t.id));
      if (unowned.length === 0) {
        pushLog(state, c.lifeNo, "system", "🎰 成就抽奖：天赋全池都已入你的跨世天赋库，这一抽先攒着，不消耗。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const rng = rngForNext(state, "talent-lottery");
      const tier = weighted(rng, TALENT_LEGACY.lottery.tierWeights.map((w) => ({ value: w.tier, commonality: w.weight })));
      const tierPool = unowned.filter((t) => t.tier === tier);
      const pick = weighted(rng, uniformTable(tierPool.length > 0 ? tierPool : unowned));
      if (!pick) return toResponse(state);
      state.talentVault.push(pick.id);
      state.lotteryDrawsUsed = (state.lotteryDrawsUsed ?? 0) + 1;
      pushLog(state, c.lifeNo, "system", `🎰 成就抽奖：轮回碑刻录攒满一抽——抽中天赋「${pick.name}」（${pick.tier === "gold" ? "金" : pick.tier === "purple" ? "紫" : "蓝"}）存入跨世天赋库：${pick.desc}下一回轮回结算时它会进天赋取舍候选，圈定即可带入下一世（仍受上限 3 约束）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  fixTalent: defineAction({
    description: "成就换天赋·固定（U-034）：历世轮回碑刻录总数达到配置门槛后，可把一条曾经拥有过的天赋（历世所带/本世所带/抽奖库）固定下来——固定项每世降生必带入（占天赋上限 3 的一格、不随轮回重抽），同时只固定一项；传已固定项或空串取消固定。未达门槛或天赋从未拥有过时只记提示日志。",
    request: z.object({ talentId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (!args.talentId || state.fixedTalentId === args.talentId) {
        if (state.fixedTalentId) {
          const old = talentById(state.fixedTalentId);
          state.fixedTalentId = "";
          pushLog(state, c.lifeNo, "system", `📌 固定天赋取消：「${old?.name ?? ""}」不再固定，下一世起不再必带。`);
          await saveState(ctx, state);
        }
        return toResponse(state);
      }
      const def = talentById(args.talentId);
      if (!def) return toResponse(state);
      const everHeld = new Set<string>([...(state.talentVault ?? []), ...c.talentIds, ...(state.lives ?? []).flatMap((l) => l.talents ?? [])]);
      if (!everHeld.has(args.talentId)) {
        pushLog(state, c.lifeNo, "system", `📌 固定天赋：你从未拥有过「${def.name}」，固定不了——只能固定历世带过、本世带着或抽奖库里的天赋。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const marks = achievementMarksOf(state);
      if (marks < TALENT_LEGACY.fixRequireMarks) {
        pushLog(state, c.lifeNo, "system", `📌 固定天赋：成就还不够——历世轮回碑刻录 ${marks}/${TALENT_LEGACY.fixRequireMarks} 条，攒满才能固定一项天赋。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.fixedTalentId = args.talentId;
      pushLog(state, c.lifeNo, "system", `📌 固定天赋：「${def.name}」已固定——${def.desc}此后每世降生必带（占天赋上限 3 的一格、不随轮回重抽）；同时只固定一项，再固定另一条即替换。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  solidifyDestiny: defineAction({
    description: "道果固化命格（U-035）：花 1 枚轮回青莲道果，把当前角色（在世或刚陨落待结算）的命格固化下来——一证永证，此后每世降生若未赎回道体，命格按固化的这条落定、不再另掷。道果不足或本世无命格时只记提示日志、不消耗。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      const destiny = c.destinyId ? destinyById(c.destinyId) : undefined;
      if (!destiny) {
        pushLog(state, c.lifeNo, "system", "🪷 道果固化命格：本世尚无命格可固化。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (state.solidifiedDestinyId === destiny.id) {
        pushLog(state, c.lifeNo, "system", `🪷 道果固化命格：命格「${destiny.name}」已经固化在身，不必再花道果。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if ((state.daoFruit ?? 0) < 1) {
        pushLog(state, c.lifeNo, "system", "🪷 道果固化命格：轮回青莲道果不足（每世结束孕育一枚），这一世的命格固化不了。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.daoFruit -= 1;
      state.solidifiedDestinyId = destiny.id;
      pushLog(state, c.lifeNo, "system", `🪷 道果固化命格：道果 −1（余 ${state.daoFruit}），命格「${destiny.name}」自此固化——一证永证，此后每世降生若未赎回道体，命格都按这一条落定、不再另掷。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  daoFruitRoot: defineAction({
    description: "道果提升灵根（U-040 之一）：花 1 枚轮回青莲道果，兑换「下一世灵根提升一档」——降生时若灵根未至仙骨档（且未被 Q2 设计树锁定），按灵根档位表升一档落定。已兑换待落定时重复点只记提示、不重复消耗。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (state.pendingRootBoost) {
        pushLog(state, c.lifeNo, "system", "🌸 道果·灵根提升：已经兑换过一回，正等下一世降生落定，不重复消耗道果。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if ((state.daoFruit ?? 0) < 1) {
        pushLog(state, c.lifeNo, "system", "🌸 道果·灵根提升：轮回青莲道果不足（每世结束孕育一枚）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.daoFruit -= 1;
      state.pendingRootBoost = true;
      pushLog(state, c.lifeNo, "system", `🌸 道果·灵根提升：道果 −1（余 ${state.daoFruit}）——下一世降生时灵根提升一档落定（已至仙骨档或灵根被设定锁定时顺延到能落定的那一世）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  daoFruitTechnique: defineAction({
    description: "道果固化神通（U-040 之二）：花 1 枚轮回青莲道果，把一门曾学过的功法直接固化为精通——知识图鉴记满精通印记，此后每世可经图鉴免费带走通道带走它（U-614 口径）。功法从未学过或已精通时只记提示日志、不消耗。",
    request: z.object({ techniqueId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      const tech = TECHNIQUES.find((t) => t.id === args.techniqueId);
      if (!tech) return toResponse(state);
      const entry = state.knowledgeCodex?.[args.techniqueId];
      if (!entry) {
        pushLog(state, c.lifeNo, "system", `🌸 道果固化神通：你从未学过《${tech.name}》，无从固化。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (entry.mastered) {
        pushLog(state, c.lifeNo, "system", `🌸 道果固化神通：《${tech.name}》已经精通固化在图鉴里，不必再花道果。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if ((state.daoFruit ?? 0) < 1) {
        pushLog(state, c.lifeNo, "system", "🌸 道果固化神通：轮回青莲道果不足（每世结束孕育一枚）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.daoFruit -= 1;
      state.knowledgeCodex[args.techniqueId] = { mastered: true, imprint: 100 };
      pushLog(state, c.lifeNo, "system", `🌸 道果固化神通：道果 −1（余 ${state.daoFruit}），《${tech.name}》已固化为精通——知识图鉴记满精通印记，此后每世都能经图鉴免费带走通道带走它。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  buyMeritFate: defineAction({
    description: "前世功德换来世机缘（U-039）：轮回结算期花本次结算的功德（由本世终局业力折算、只在本次结算内有效）换一件来世机缘（清单与定价出自配置表 merit.json，如女娲图观想），机缘在下一世降生时落定。每件机缘限换一次；功德不足、已换过、无结算时只记提示日志、状态不动。未花完的功德在轮回落定时散去，不留到下一次结算。",
    request: z.object({ fateId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const fate = meritFateById(args.fateId);
      if (!fate) {
        pushLog(state, c.lifeNo, "system", "📿 功德换机缘：机缘录里没有这一件——可换的机缘都在结算页的功德区里列着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if ((re.meritFateIds ?? []).includes(fate.id)) {
        pushLog(state, c.lifeNo, "system", `📿 功德换机缘：「${fate.name}」已经换下了——同一件机缘一世只换一次。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const left = (re.merit ?? 0) - meritSpentOf(re);
      if (left < fate.cost) {
        pushLog(state, c.lifeNo, "system", `📿 功德换机缘：功德不足——「${fate.name}」要 ${fate.cost} 功德，你这次结算只有 ${left} 可花（功德由本世终局业力折算，未花完的落定时散去）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.meritFateIds = [...(re.meritFateIds ?? []), fate.id];
      pushLog(state, c.lifeNo, "system", `📿 功德换机缘：功德 −${fate.cost}（余 ${(re.merit ?? 0) - meritSpentOf(re)}），换下来世机缘「${fate.name}」——${fate.desc}降生时落定：${fate.bonusText}。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  awakenDormantTreasure: defineAction({
    description: "功德净化唤醒秘宝（U-037）：轮回结算期花本次结算的功德（由本世终局业力折算、只在本次结算内有效）净化唤醒一件沉睡秘宝（清单与净化价出自配置表 merit.json，秘宝本体为既有法宝），秘宝在下一世降生时随你落定（法宝槽已被赎回法宝占用时折作灵石、多件唤醒时只有第一件认主、其余折作灵石）。每件限唤醒一次；功德不足、已唤醒、无结算时只记提示日志、状态不动。",
    request: z.object({ artifactId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const dormant = dormantTreasureByArtifactId(args.artifactId);
      const def = dormant ? ARTIFACTS.find((a) => a.id === dormant.artifactId) : undefined;
      if (!dormant || !def) {
        pushLog(state, c.lifeNo, "system", "📿 净化唤醒秘宝：功德池底没有这件秘宝——可唤醒的秘宝都在结算页的功德区里列着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if ((re.awakenedTreasureIds ?? []).includes(dormant.artifactId)) {
        pushLog(state, c.lifeNo, "system", `📿 净化唤醒秘宝：「${def.name}」已经唤醒了，正等下一世降生认主。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const left = (re.merit ?? 0) - meritSpentOf(re);
      if (left < dormant.cost) {
        pushLog(state, c.lifeNo, "system", `📿 净化唤醒秘宝：功德不足——唤醒「${def.name}」要 ${dormant.cost} 功德，你这次结算只有 ${left} 可花。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.awakenedTreasureIds = [...(re.awakenedTreasureIds ?? []), dormant.artifactId];
      pushLog(state, c.lifeNo, "system", `📿 净化唤醒秘宝：功德 −${dormant.cost}（余 ${(re.merit ?? 0) - meritSpentOf(re)}），${dormant.desc}——「${def.name}」将在下一世降生时随你落定（未达门槛先封存；法宝槽已被赎回法宝占用时折作灵石 ${MERIT.extraAwakenStones}）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  toggleSettlementTalent: defineAction({
    description: "轮回结算（U-029）：天赋取舍——在结算期亲自圈定带入下一世的天赋（候选 = 上一世已带天赋 + 降生抽选的新天赋），上限 3 项，未圈定的不带入下一世（清除）。首次点选时按当前默认（旧天赋 + 降生抽选已选）初始化取舍名单，之后逐项点选增删；已满 3 项时再点未选天赋不生效（须先取消一项）。一旦干预，降生按取舍名单落定（优先于降生抽选的天赋选择）。",
    request: z.object({ talentId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const draw = state.birthDraw;
      // U-033：成就抽奖天赋库里的天赋同为取舍候选（跨世库，玩家
      // 圈定才带入下一世）。
      const candidateIds = new Set<string>([...c.talentIds, ...(draw?.talentChoices ?? []).map((t) => t.id), ...(state.talentVault ?? [])]);
      if (!candidateIds.has(args.talentId)) return toResponse(state);
      if (re.talentKeepIds === null || re.talentKeepIds === undefined) {
        // 首次干预：以当前默认保留集（旧天赋 + 降生抽选已选，
        // 与未干预时的降生落定同口径）为初始名单。
        const init: string[] = [...c.talentIds];
        for (const id of draw?.chosenTalents ?? []) if (!init.includes(id)) init.push(id);
        re.talentKeepIds = init.slice(0, 3);
      }
      const list = re.talentKeepIds;
      const at = list.indexOf(args.talentId);
      if (at >= 0) list.splice(at, 1);
      else if (list.length < 3) list.push(args.talentId);
      // 已满 3 项时再点未选天赋：名单本身不动（硬拦），但仍要落
      // 盘——首次干预刚初始化的名单若在此早退不保存，玩家的取
      // 舍干预会被静默丢弃、降生仍走默认替换口径（U-029 沙箱
      // 实测发现：第 9→10 世圈定名单未生效）。
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  toggleFullMemory: defineAction({
    description: "全记忆机会（U-090）：轮回结算期选定/取消「用一次全记忆机会保这一世的记忆」——整个存档共 3 次（配置表 revival-paths.json），选定后若本次结算的记忆判定未保留，降生落定时改判记忆完整保留并扣一次机会；判定已保留时选定无意义（只记提示、不扣次）。设计树 Q3 处于「只留记忆/只留法宝」极端规则时不受理（规则优先于机会）。再点为取消，未落定前不扣次。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const hint = (text: string) => pushLog(state, c.lifeNo, "hint", text);
      if (re.useFullMemory) {
        re.useFullMemory = false;
        pushLog(state, c.lifeNo, "system", "🌕 全记忆机会收回：这一世不用了——机会留给更想记住的那一世（未落定，不扣次）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (state.settings.q3.value === "memory_only" || state.settings.q3.value === "artifact_only") {
        hint("🌕 全记忆：设计树 Q3 正行极端之规（只留记忆/只留法宝）——记忆的去留由规矩说了算，机会插不上手。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (re.memoryKept) {
        hint("🌕 全记忆：这一次的记忆判定已经过了——上一世记忆本就完整保留，用不着动用机会，别浪费。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if ((state.fullMemoryChances ?? 0) <= 0) {
        hint("🌕 全记忆：三次机会已经用完——往后的记忆，只能按 Q12 的判定（死法与境界）说话了。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.useFullMemory = true;
      pushLog(state, c.lifeNo, "system", `🌕 全记忆选定：这一世的记忆，你要完整带走——降生落定时改判保留并扣一次机会（现有 ${state.fullMemoryChances ?? 0} 次）。反悔还来得及：落定前再点一次即取消。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  chooseCorpses: defineAction({
    description: "斩三尸抉择（U-104）：轮回结算期把这一世的记忆/执念拆成善念、恶念、自身三部分，逐部选处置——带走（随魂入下一世：善念/恶念按配置折业力、自身化作一段清晰的自我之名残片；记忆未保留时按 Q12 打折、业力量减半）、留下（折作少量轮回点入池）、斩却（放下、随轮回散去）。未抉择的三部默认斩却。Q12 打折率本身一字不动，只加选择层。",
    request: z.object({
      part: z.enum(["good", "evil", "self"]),
      choice: z.enum(["carry", "leave", "cut"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (!re.corpses) re.corpses = { good: "cut", evil: "cut", self: "cut" };
      re.corpses[args.part] = args.choice;
      const partName = args.part === "good" ? "善念" : args.part === "evil" ? "恶念" : "自身";
      const choiceName = args.choice === "carry" ? "带走" : args.choice === "leave" ? "留下（折轮回点）" : "斩却（放下）";
      pushLog(state, c.lifeNo, "system", `⚖️ 斩三尸：你把这一世的「${partName}」圈定为【${choiceName}】——降生落定时按此处置（三部各按 Q12 结果打折，判定本身不改）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  toggleSealCultivation: defineAction({
    description: "封存修为抉择（U-119）：轮回结算期选定/取消「把这一世总修为的一部分封进跨世载体」——选定后降生落定时按配置比例（attrition.json，20%）把陨落者总修为封入跨世封存槽（在一成继承之外另行保留，防变相全保留的封顶验算在配置加载自检）；下一世（或再下世）修至配置境界（筑基）时接力寻回入账。再点为取消，未落定前不封任何修为。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      re.sealCultivation = !re.sealCultivation;
      const sealAmount = Math.floor(c.totalCultivation * ATTRITION.sealedCultivation.sealPct / 100);
      if (re.sealCultivation) {
        pushLog(state, c.lifeNo, "system", `🔗 封存修为选定：降生落定时，你这一世总修为（${c.totalCultivation} 点）的 ${ATTRITION.sealedCultivation.sealPct}%、约 ${sealAmount} 点，将封进随魂的载体——一成继承照旧，封存的是额外接力的一份，下一世修至${realmsFor(state.settings)[ATTRITION.sealedCultivation.retrieveRealmIdx]?.name ?? "下一境"}时寻回。反悔还来得及：落定前再点一次即取消。`);
      } else {
        pushLog(state, c.lifeNo, "system", "🔗 封存修为收回：这一世不封了——修为照旧只走一成继承，其余散归天地。");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  voluntaryRebirth: defineAction({
    description: "主动轮回（U-014，Q30 定夺口径）：只在突破失败过、修为已满本阶门槛卡在瓶颈、寿元将尽三种当口开放（判定与 respond 的 voluntaryRebirth 同源），不做随时可主动轮回；执行即提前结束本世——散功归尘、走正常陨落与轮回结算流程（修为照 Q3 只留一成、因果照常结算）。有待决事件或路线进行中时不受理，未到当口时只记提示日志、状态不动。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (c.pendingEvent) {
        pushLog(state, c.lifeNo, "system", "🔄 主动轮回：眼前还有未了的际遇（待决事件），先把它走完再谈轮回。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (c.route) {
        pushLog(state, c.lifeNo, "system", "🔄 主动轮回：你正走在一程分叉路线里，先收程再谈轮回。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const elig = voluntaryRebirthEligibility(c);
      if (!elig.eligible) {
        pushLog(state, c.lifeNo, "system", "🔄 主动轮回：还不到时候——主动轮回只在突破失败之后、修为卡在瓶颈之时、或寿元将尽之际开放（Q30 之规，防的是随时散功刷轮回）。你这一世，道还长着呢。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      pushLog(state, c.lifeNo, "system", `🔄 主动轮回：${elig.reasons.join("；")}。你盘膝坐下，散去一身修为——这一世，就到这里了。`);
      c.hp = 0;
      checkDeath(state, "主动轮回，散功归尘，自解于洞府之中");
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
      // 第 61 批 U-560：未经 prepareReincarnation 直接轮回时，
      // 死法成就在惰性构建结算前同样先对账（与 prepare 同口径，
      // achievementsLit 记账防重复点亮）。
      settleAchievementsAtDeath(state, c);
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

      // U-027：转世身落定准备——结算期已选定转世身且未选借尸
      // 时按候选降生（借尸优先：借尸那一世姓名/出身归凭据，转
      // 世身不生效）；职业附带在新世构造后、降生日志前落账。
      const body = !corpseUse && re.chosenBodyIdx !== null && re.chosenBodyIdx !== undefined
        ? ((re.rebirthBodies ?? [])[re.chosenBodyIdx] ?? null)
        : null;
      const bodyProf = body ? professionById(body.professionId) : undefined;

      // 第 58 批：继承之路落定准备——结算期选定的降生方式
      // （U-030 血脉投胎 / U-015 宗门成员继承 / U-016 弟子
      // 继承家业）在降生当刻复核仍可用（长嗣仍在名册且与结
      // 算快照同名、继承人仍是快照里那位），可用则其名压过
      // 随机姓名（与借尸具名身份同层；借尸优先——凭据是实
      // 物、且选借尸时继承选路不生效）；复核不过则落空、照
      // 常随机出身（落空说明在下方落定段记账）。资产兑现在
      // state.character = next 之后的第 58 批落定段。
      const inheritModeWanted = !corpseUse ? (re.inheritMode ?? "") : "";
      let inheritName: string | null = null;
      let inheritHeir: BloodlineDescendant | null = null;
      if (inheritModeWanted === "bloodline") {
        const heir = state.bloodline && !state.bloodline.broken ? bloodlineHeirOf(state) : null;
        if (heir && heir.name === re.bloodlineHeirName) { inheritHeir = heir; inheritName = heir.name; }
      } else if (inheritModeWanted === "sect" || inheritModeWanted === "estate") {
        const cand = heirCandidateOf(c);
        const snapName = inheritModeWanted === "sect" ? re.sectHeirName : re.estateHeirName;
        if (cand && snapName && cand.name === snapName) inheritName = cand.name;
      }

      const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
      const artifactKeep = re.keepsakes.find((k) => k.kind === "artifact");
      // U-065：三选一继承抉择的落定口径——未抉择（null）时全通
      // 道照常；选定其一时其余通道关闭：talent 只带天赋（修为
      // 不继承、法宝不生效）；cultivation 只带修为（天赋不带、
      // 法宝不生效）；artifact 只带法宝（免价生效、修为不继承、
      // 天赋不带）。被关闭的法宝赎回价在下方 legacyPoints 里退
      // 还（focusRefund），artifact 抉择下法宝免价同走退还口径。
      const focus = re.inheritFocus ?? null;
      const artifactSuppressed = focus === "talent" || focus === "cultivation";
      const artifactKeepCost = artifactKeep ? (re.keepsakeCandidates.find((x) => x.kind === "artifact" && x.id === artifactKeep.id)?.cost ?? 0) : 0;
      const focusRefund = artifactKeep && (artifactSuppressed || focus === "artifact") ? artifactKeepCost : 0;
      // Q12：死于走火入魔 = 魂飞魄散，赎回的本命法宝也碎裂，不带走。
      const artifact = !re.artifactShattered && artifactKeep && !artifactSuppressed ? (ARTIFACTS.find((a) => a.id === artifactKeep.id) ?? null) : null;
      const techniqueKeep = re.keepsakes.find((k) => k.kind === "technique");
      // U-048：道体赎回落定——赎回了上一世命格时，下一世命格按
      // 赎回的那条落定（不再走降生抽选的命格项）。
      const destinyKeep = re.keepsakes.find((k) => k.kind === "destiny");
      // U-051：入门功法落定——免费带走/赎回都未占功法槽时，入
      // 门选定的那门落槽（入门价在下方 legacyPoints 里扣；落槽
      // 后在 recordTechniqueLearned 之后把起始进度压回入门层）。
      const entryCand = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId) ?? null) : null;
      // U-614：免费带走的那一门（候选快照里查得到才算数）与赎回
      // 功法互斥（selectFreeTechnique 已保证不同时选中同一门）；
      // 功法槽只有一门，免费带走优先落槽。
      const freeCand = re.freeTechniqueId ? (re.freeTechniqueCandidates ?? []).find((f) => f.id === re.freeTechniqueId) ?? null : null;
      const carryTechniqueId = freeCand?.id ?? techniqueKeep?.id ?? entryCand?.id ?? null;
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
      // U-051：入门价只在入门功法真正落槽（未被无灵根拦截）时
      // 扣——被免费带走/赎回抢先占槽时不生效、不扣价（选择动
      // 作已互斥，此处兜底）。
      const entryCostCharged = entryCand && effectiveCarryId === entryCand.id && !freeCand && techniqueKeep?.id !== entryCand.id ? entryCand.cost : 0;
      const keptNames = [
        ...re.keepsakes
          .filter((k) => !(carryBlockedByNoRoot && k.kind === "technique" && k.id === carryTechniqueId))
          // U-065：抉择关闭法宝通道时，法宝不算带走（价已退还）。
          .filter((k) => !(artifactSuppressed && k.kind === "artifact"))
          .map((k) => re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.name ?? k.id),
        ...(freeCand && !carryBlockedByNoRoot ? [`${freeCand.name}（图鉴免费带走）`] : []),
        ...(entryCostCharged > 0 && entryCand ? [`${entryCand.name}（传承点入门）`] : []),
      ];
      // 第 20 批 U-090：全记忆机会落定——结算期选定动用、且结
      // 算的记忆判定未保留、机会还有余量时，本次轮回改判记忆
      // 完整保留并扣一次机会（整档共 REVIVAL_PATHS.fullMemory-
      // Chances 次，用完按 Q12）；判定已保留时不消耗（选定在
      // 动作层已拦截，此处兜底）。小传与前尘残片按落定后的
      // kept 生成：小传在此按 kept 重合成（与结算快照只差收束
      // 口径），不让玩家看见「封印版」小传却带着完整记忆降生。
      const fullMemoryUsed = !!re.useFullMemory && !re.memoryKept && (state.fullMemoryChances ?? 0) > 0;
      if (fullMemoryUsed) {
        state.fullMemoryChances = (state.fullMemoryChances ?? 0) - 1;
        pushLog(state, c.lifeNo, "birth", `🌕 全记忆：你在奈何桥头用掉了一次全记忆机会（余 ${state.fullMemoryChances} 次）——这一世的记忆不按判定打折，完整保留：上一世的一切，你都记得。`);
      }
      const memoryKeptEff = re.memoryKept || fullMemoryUsed;
      // 第 21 批 U-088：玉简认同锚定——陨落时玉简 ≥2 级且记
      // 忆未保留时，这一世的小传/大事记被玉简锚住、不按记忆
      // 模糊处理（identityClear 随记录落盘）。
      const jadeUnblur = (re.jadeAnchorLevel ?? 0) >= 2 && !memoryKeptEff;
      state.lives.push({
        lifeNo: c.lifeNo, name: c.name, realmText: realmText(c, state.settings), age: c.age,
        cause: c.deathCause ?? "陨落", grade: re.grade,
        artifactName: c.artifactName,
        keepsakes: keptNames,
        talents: [...c.talentIds],
        ...(jadeUnblur ? { identityClear: true } : {}),
        // U-013/U-018：结算时合成的本世小传与寿终逐年大事记原样
        // 转存（旧结算无此二字段时为空——不追溯合成）。U-090
        // 全记忆改判时小传按 kept 口径重合成（见上方）。
        biography: fullMemoryUsed ? buildLifeBiography(state, c, true) : (re.biography ?? ""),
        yearbook: re.yearbook ?? [],
      });
      // U-438：跨世世界历落账——本世存活月数（totalMonths，
      // 自降生起算的精确累计）在轮回落定的这一刻累加进
      // worldMonths，此后只增不减、任何轮回都不清零；新世
      // 的世界累计月数 = worldMonths + 新世 totalMonths
      //（worldYearOf），百年妖兽之乱的周期由此跨世连续。
      state.worldMonths = (typeof state.worldMonths === "number" && Number.isFinite(state.worldMonths) ? state.worldMonths : 0) + c.totalMonths;
      const frags = makeFragments(state, c, memoryKeptEff);
      state.fragments = [...frags, ...state.fragments].slice(0, 30);
      // 第 17 批 U-057：生死簿勾名「多保留一段记忆」在此落定——
      // 额外留一段上一世的真实记忆残片（取本世编年史里最近一
      // 条非降生/死亡/系统记账的亲历之事），随前尘残片一同入
      // 册；记忆保留判定本身（Q12）一字未动，勾名只多留这一段。
      if (re.bookChoice === "memory") {
        const deed = state.log.find((e) => e.lifeNo === c.lifeNo && !["birth", "death", "system", "setting"].includes(e.kind));
        const deedText = deed ? deed.text.replace(/^[^\u4e00-\u9fffA-Za-z0-9「『（(]+/u, "").trim().slice(0, 72) : "";
        state.logSeq += 1;
        state.fragments = [{
          id: state.logSeq, lifeNo: c.lifeNo,
          label: `生死簿勾名 · ${c.name}的临终一念`,
          detail: deedText
            ? `第${c.lifeNo}世 ${c.name}——生死簿上勾过名的那一段记忆，记得格外清楚：${deedText}`
            : `第${c.lifeNo}世 ${c.name}——生死簿上勾过名的那一段记忆：这一世临终回望，最放不下的，仍是自己走过的路。`,
        }, ...state.fragments].slice(0, 30);
      }
      // 第 21 批 U-088：玉简认同锚定落定——陨落时持有玉简
      // （快照 jadeAnchorLevel ≥1）且记忆未保留时，玉简替新
      // 世锚住一段「自我之名」残片（姓名/出身/止步境界/死
      // 因，整段清晰、不模糊）；3 级玉简认同永锚，记忆保留
      // 时同样多留这一段。记忆保留判定（Q12）本身一字未动，
      // 玉简只多锚这一段认同。
      const jadeAnchor = re.jadeAnchorLevel ?? 0;
      if (jadeAnchor >= 1 && (!memoryKeptEff || jadeAnchor >= 3)) {
        state.logSeq += 1;
        state.fragments = [{
          id: state.logSeq, lifeNo: c.lifeNo,
          label: `玉简护认同 · ${c.name}的自我之名`,
          detail: `第${c.lifeNo}世 ${c.name}——玉简护着你的自我认同：你叫${c.name}，出身${c.origin}，修至${realmText(c, state.settings)}，死于${c.deathCause ?? "陨落"}。${memoryKeptEff ? "记忆本就留存，这一节被玉简记得格外清楚。" : "记忆纵被封印，你仍确切地知道：上一世的那个人，就是你。"}`,
        }, ...state.fragments].slice(0, 30);
      }
      // 第 22 批 U-094：残魂附镜落定——结算快照里载体完好且
      // 记忆未保留时，从本世编年史里多留 extraCount 段亲历之
      // 事作前尘残片（取最近的非记账类日志，逐段清洗成一句）；
      // 记忆已保留（含全记忆改判）时残片无从多留、不入册。
      // 附镜只多留残片：记忆判定与封印标记一字未动。
      if (re.soulMirror && re.soulMirror.extraCount > 0 && !memoryKeptEff) {
        const deeds = state.log
          .filter((e) => e.lifeNo === c.lifeNo && !["birth", "death", "system", "setting"].includes(e.kind))
          .slice(-re.soulMirror.extraCount);
        const mirrorFrags = deeds.map((d, i) => {
          const text = d.text.replace(/^[^\u4e00-\u9fffA-Za-z0-9「『（(]+/u, "").trim().slice(0, 72);
          state.logSeq += 1;
          return {
            id: state.logSeq, lifeNo: c.lifeNo,
            label: `残魂附镜 · ${c.name}的残响（${i + 1}/${deeds.length}）`,
            detail: `第${c.lifeNo}世 ${c.name}——残魂附在「${re.soulMirror!.carrierName}」上，这一幕没有随记忆封印散去：${text || "这一世走过的路，器物都替你记着。"}`,
          };
        });
        if (mirrorFrags.length > 0) state.fragments = [...mirrorFrags, ...state.fragments].slice(0, 30);
      }
      // 第 23 批 U-103：记忆载体加成落定——载体完好时按快照
      // 多留残片：记忆未保留 → 多留本世亲历之事（与残魂附镜
      // 同源取材、另立标签分开记账）；记忆已保留 → 本世已无
      // 可多留，转而多留更早一世（上一世）编年史里的亲历之
      // 事。载体只加成：判定与封印标记一字未动。
      if (re.carrierBonus && re.carrierBonus.extraCount > 0) {
        const srcLifeNo = memoryKeptEff ? c.lifeNo - 1 : c.lifeNo;
        const deeds = state.log
          .filter((e) => e.lifeNo === srcLifeNo && !["birth", "death", "system", "setting"].includes(e.kind))
          .slice(-re.carrierBonus.extraCount);
        const carrierFrags = deeds.map((d, i) => {
          const text = d.text.replace(/^[^\u4e00-\u9fffA-Za-z0-9「『（(]+/u, "").trim().slice(0, 72);
          state.logSeq += 1;
          return {
            id: state.logSeq, lifeNo: srcLifeNo,
            label: `载体铭忆 · ${re.carrierBonus!.carrierName}（${i + 1}/${deeds.length}）`,
            detail: `第${srcLifeNo}世——${re.carrierBonus!.carrierName}替你铭记的一幕：${text || "走过的路，载体都替你记着。"}`,
          };
        });
        if (carrierFrags.length > 0) state.fragments = [...carrierFrags, ...state.fragments].slice(0, 30);
      }
      // 第 23 批 U-104：斩三尸「带走」三部的残片落定——带走
      // 的那部分以一段前尘残片的形式随魂入册（业力量与「留」
      // 折点在下方第 23 批落定段兑现）。残片只记其名目与抉
      // 择，不改记忆判定。
      {
        const corpseParts: { key: "good" | "evil" | "self"; label: string; text: string }[] = [
          { key: "good", label: "善念", text: `第${c.lifeNo}世 ${c.name}的善念——这一世行过的善、结过的缘，你亲手圈定带走：下一世的你，心里会先存着这一分善。` },
          { key: "evil", label: "恶念", text: `第${c.lifeNo}世 ${c.name}的恶念——这一世结下的怨、动过的狠，你没有斩、也没有放，亲手圈定带走：下一世的你，会带着这一分执念醒来。` },
          { key: "self", label: "自身", text: `第${c.lifeNo}世 ${c.name}的「自身」——名字、出身、走过的路，你亲手圈定带走：下一世睁开眼时，「我是谁」这一段格外清楚。` },
        ];
        const carriedFrags = corpseParts
          .filter((p) => (re.corpses?.[p.key] ?? "cut") === "carry")
          .map((p) => {
            state.logSeq += 1;
            return { id: state.logSeq, lifeNo: c.lifeNo, label: `斩三尸 · 带走${p.label}`, detail: p.text };
          });
        if (carriedFrags.length > 0) state.fragments = [...carriedFrags, ...state.fragments].slice(0, 30);
      }

      const q3 = state.settings.q3.value;
      const inheritRate = q3 === "recommended" ? 0.1 : q3 === "generous" ? 0.3 : 0;
      // 第 27 批 U-128：转世形态的修为打折——魔化/残魂形态降
      // 生时，继承修为在 Q3 口径之上再按形态比例折一层（形
      // 态是打折与偏移，不是增益）；凡人形态逐字不变。播报
      // 在下方 batch27Notes 落定段。
      const formInheritPct = re.soulForm === "demon" ? ATTRITION.soulForm.demonInheritPct : re.soulForm === "remnant" ? ATTRITION.soulForm.remnantInheritPct : 100;
      // U-065：抉择选了天赋/法宝时，修为通道关闭——继承修为为 0。
      // （此基数仍单独留一份：下方形态落定播报要报「基数 → 落定值」。）
      const inheritedBase = focus === "talent" || focus === "artifact" ? 0 : Math.floor(c.totalCultivation * inheritRate);
      // 第 61 批 U-580：继承修为整条折算改走 conversion.ts 的
      // 分布运算建模（比例缩放 → 取整 → U-065 通道关闭归零 →
      // 形态比例 → 取整，trace 逐步可验），数值与原字面公式逐
      // 字等价（batch61test 全矩阵验算）。
      const inherited = inheritanceConversion(c.totalCultivation, inheritRate, formInheritPct, focus === "talent" || focus === "artifact").value;
      // U-090：记忆是否保留以落定值为准（全记忆改判已在上方入账）。
      const memoryKept = memoryKeptEff;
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
      // U-040：道果兑换的「灵根提升一档」在此落定——Q2 锁定灵根
      // 时不落定（标记保留到能落定的那一世）；已在仙骨档（最高
      // 档）时同样保留标记。落定 = 换到上一档（root-tiers.json）
      // 里种子掷定的一条灵根，根骨四维随新灵根走下方构造。
      let birthRoot = root;
      let rootBoostedFrom = "";
      if ((state.pendingRootBoost ?? false) && !forcedRootId) {
        const tierIdx = ROOT_TIERS.tiers.findIndex((t) => t.rootIds.includes(root.id));
        const nextTier = tierIdx >= 0 ? ROOT_TIERS.tiers[tierIdx + 1] : undefined;
        if (nextTier) {
          const candidates = nextTier.rootIds.map((rid) => ROOTS.find((r) => r.id === rid)).filter((r) => !!r);
          const pick = weighted(rngForNext(state, "birth-root-boost"), uniformTable(candidates));
          if (pick) { rootBoostedFrom = root.name; birthRoot = pick; state.pendingRootBoost = false; }
        }
      }
      // 第 16 批 U-014：因果缠身的灵根提升在此落定——与道果提升
      // 同口径（Q2 锁定不落定、已至最高档不落定），以道果提升后
      // 的 birthRoot 为基准继续抬一档；与道果不同的是因果是一世
      // 一结算的快照，不落定也不顺延（没吃上的提升随本次结算散
      // 去，下世重新结因果）。
      let causalityRootFrom = "";
      if ((re.causality?.rootUp ?? false) && !forcedRootId) {
        const tierIdx = ROOT_TIERS.tiers.findIndex((t) => t.rootIds.includes(birthRoot.id));
        const nextTier = tierIdx >= 0 ? ROOT_TIERS.tiers[tierIdx + 1] : undefined;
        if (nextTier) {
          const candidates = nextTier.rootIds.map((rid) => ROOTS.find((r) => r.id === rid)).filter((r) => !!r);
          const pick = weighted(rngForNext(state, "birth-causality-root"), uniformTable(candidates));
          if (pick) { causalityRootFrom = birthRoot.name; birthRoot = pick; }
        }
      }

      // 天赋保留：旧天赋 + 本世新选（上限 3，超出时替换最旧的）。
      // U-029：玩家在结算期亲自圈定取舍名单（talentKeepIds 非
      // null）时按名单落定——名单外的旧/新天赋一律不带入（清
      // 除）；名单只认候选集（旧天赋 + 降生抽选候选）内的 id。
      let nextTalents: string[];
      if (focus === "cultivation" || focus === "artifact") {
        // U-065：抉择选了修为/法宝时，天赋通道关闭——旧天赋、降
        // 生抽选已选、词条与转世身特质一概不带入。
        nextTalents = [];
      } else if (re.talentKeepIds) {
        const valid = new Set<string>([...c.talentIds, ...draw.talentChoices.map((t) => t.id), ...(state.talentVault ?? [])]);
        nextTalents = [...new Set(re.talentKeepIds.filter((id) => valid.has(id)))].slice(0, 3);
      } else {
        nextTalents = [...c.talentIds];
        for (const id of draw.chosenTalents) {
          if (!nextTalents.includes(id)) { nextTalents.push(id); while (nextTalents.length > 3) nextTalents.shift(); }
        }
      }
      // U-049 结算词条与 U-027 转世身特质天赋：并入同一条保留通
      // 道（同上限 3、超出替换最旧）；词条只认奖励池快照里的
      // id，特质只认所选转世身快照里的 id。
      const extraTalents: string[] = [];
      if (re.boonTalentId && (re.boonChoices ?? []).some((b) => b.id === re.boonTalentId)) extraTalents.push(re.boonTalentId);
      // U-031：结算评分选定的天赋同走保留通道（同上限 3）。
      if (re.scoreTalentId && (re.scoreTalentChoices ?? []).some((b) => b.id === re.scoreTalentId)) extraTalents.push(re.scoreTalentId);
      if (body && body.talentId && TALENTS.some((t) => t.id === body.talentId)) extraTalents.push(body.talentId);
      if (focus !== "cultivation" && focus !== "artifact") {
        for (const id of extraTalents) {
          if (!nextTalents.includes(id)) { nextTalents.push(id); while (nextTalents.length > 3) nextTalents.shift(); }
        }
        // U-034：成就固定的天赋必带入——不在名单里时顶到首位，
        // 挤出时先挤最末尾的非固定项（固定项本身永不被挤出）。
        const fixedId = state.fixedTalentId ?? "";
        if (fixedId && TALENTS.some((t) => t.id === fixedId) && !nextTalents.includes(fixedId)) {
          nextTalents.unshift(fixedId);
          while (nextTalents.length > 3) {
            const dropAt = nextTalents.length - 1;
            nextTalents.splice(dropAt, 1);
          }
        }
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

      // U-056：新一世的遗憾清单在此生成——按刚终结那一世的未
      // 竟之事立项（此时本世赎回新埋的遗藏已入 state.buried，
      // 遗藏条的快照含它们，正是新一世要寻回的账）。
      const nextRegrets = buildLifeRegrets(state, c);
      // U-048：赎回了道体（上一世命格）时按赎回落定、不走抽选。
      // U-035：未赎回道体但有道果固化命格时按固化落定（一证永
      // 证、不另掷）；二者皆无才走降生抽选。
      const solidifiedDestinyId = !destinyKeep && (state.solidifiedDestinyId ?? "") && destinyById(state.solidifiedDestinyId) ? state.solidifiedDestinyId : "";
      const drawnDestinyId = destinyKeep ? destinyKeep.id : solidifiedDestinyId || resolveChoice(draw.destiny, rngForNext(state, "birth-choice:destiny"));
      const destiny = destinyById(drawnDestinyId);
      // U-427：本世形态掷定——第二世起按配置概率（forms.json
      // 的 chancePct，克制低概率）掷一次，命中自形态池抽一形；
      // 未命中即人形（默认）。形态只管本世，落定见下方构造与
      // applyBirthForm；第一世不经此路（createCharacter 恒人形）。
      // U-432：借尸转生与非人形态互斥——借的是人尸，借尸那一
      // 世必为人形，本次不掷形态（corpseUse 非空时 nextForm
      // 恒 null，连骰都不掷）。
      const nextForm = corpseUse ? null : rollBirthForm(state, c.lifeNo + 1);
      // 第 65 批 U-361：妖兽开局稀有分支掷定——只读快照种
      // 子（世号），不取 rngSeq；借尸世借的是人尸、必为人
      // 族（与形态互斥同口径）。命中种族时本世不再落形态
      // （同世只取其一、种族优先，见下方落定段）。
      const nextRace = corpseUse ? null : rollBirthRace(c.lifeNo + 1);
      // 第 17 批 U-057：生死簿勾名价在此结算——勾了名才扣，扣
      // 费钳制在本次落定后的余额内（钳底 0：勾名动作的投影守卫
      // 已先行拦截余额不足，此处只兜「先勾名、后追加赎回」的顺
      // 序交错，绝不把传承点扣成负数）。
      const legacyBeforeBook = c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) + (re.lifeTaskLegacy ?? 0) - keptCost - entryCostCharged + carryRefund + focusRefund;
      const bookCharged = re.bookChoice ? Math.min(REINCARNATION_EXTRAS.bookOfLife.cost, Math.max(0, legacyBeforeBook)) : 0;
      // 第 19 批 U-061：轮回书买价在此落定——选购了才扣，扣费
      // 在生死簿勾名价之后、同样钳底 0（选购动作的投影守卫已
      // 先行拦截余额不足，此处只兜顺序交错，绝不扣成负数）。
      const reBookCharged = re.bookBought ? Math.min(LEGACY_PATHS.reincarnationBook.price, Math.max(0, legacyBeforeBook - bookCharged)) : 0;
      // 第 25 批 U-122：推演代价在此落定——推演过才扣（次数 ×
      // 配置单价），扣费在勾名/轮回书之后、同样钳底 0（推演
      // 动作的投影守卫已先行拦截余额不足，此处只兜顺序交错）。
      const simCharged = re.simulation ? Math.min(re.simulation.runs * ATTRITION.simulation.costLegacy, Math.max(0, legacyBeforeBook - bookCharged - reBookCharged)) : 0;
      const next: Character = {
        name: corpseName ?? inheritName ?? ((args.name && args.name.trim()) ? args.name.trim().slice(0, 12) : weighted(rngForNext(state, "birth-name"), uniformTable(NAME_POOL))),
        origin: corpseOrigin ?? body?.origin ?? resolveChoice(draw.origin, rngForNext(state, "birth-choice:origin")), rootId: birthRoot.id, rootName: birthRoot.name,
        artifactId: artifact?.id ?? "", artifactName: artifact?.name ?? "", artifactBonusApplied: false,
        formId: nextForm?.id ?? "human",
        // U-027/U-050：职业按所选转世身落定（未选/借尸时为空）、
        // 新手保底记账随轮回重置（新世可重新触发一次）。
        professionName: body?.professionName ?? "", rookiePageLife: 0,
        // U-004/U-011：转世特质在构造后掷定落账（见下方）、图鉴
        // 集满法宝奖励本世未领。
        traitId: "", codexArtifactClaimed: false,
        // 第 17 批 U-062：金手指在降生落定段掷定（见下方第 17
        // 批落定块），构造时先空。
        goldenFingerId: "",
        // U-056：本世的遗憾清单（按上一世未竟之事生成，见上）。
        lifeRegrets: nextRegrets,
        // 第 19 批：U-059 本世任务清单在落定尾巴重新掷定（此处
        // 先空）；U-070 修为上限记账新世起算；U-066 吞噬进阶
        // 对齐状态新世起算（进阶点数本体在跨世表里、按法宝
        // id 记，带走同一件法宝时由 syncArtifactGate 重新落定）。
        lifeTasks: [],
        lifeCultGained: 0, lifeCultCapLogged: false,
        artifactDevourAppliedFor: "", artifactDevourTierApplied: 0,
        // 第 20 批：U-069/U-120 感悟与轮回草本世起算（皆 0）；
        // U-097 前世感悟在构造后按记忆判定落定（见下方落定段）。
        daoInsight: 0, daoInsightGranted: 0,
        pastInsightCharges: 0, reincarnationGrass: 0,
        // 第 21 批：U-083 失物在构造后掷定（见下方落定段，此处
        // 先空）；U-091 劫力本世重攒（0）；U-089 记忆觉醒按公
        // 式给值——降生 16 岁 ≥ 觉醒门槛（配置 awakenAge）时
        // 降生即觉醒，门槛被配置改高时由 syncMemoryAwakening
        // 在跨龄当刻补记。
        lostItemId: "", lostItemFound: false,
        tribulationPower: 0, memoryAwakened: 16 >= MEMORY_ANCHORS.awakenAge,
        // 第 22 批 U-095：道书残页直减在构造后落定（见下方第
        // 22 批落定段），构造时先 0。
        daoBookDcDown: 0,
        // 第 23 批：U-098 忘情水封印与 U-099 陨丹都在构造后落
        // 定（见下方第 23 批落定段），构造时先无封印/无陨丹。
        wangqing: null, fatePill: false,
        // 第 24 批：U-113 跌落变体在构造后掷定（见下方第 24 批
        // 落定段），构造时先非变体；U-115 特性新世恒空（首次
        // 大突破后才有待选/选定）。
        fallenRebirth: null, realmTraitId: "", pendingRealmTraits: null,
        brkTiers: { low: 0, mid: 0, high: 0 }, rootInsight: null, rootLossWarded: false, blueprintClaimed: [], permAlloc: { might: 0, speed: 0, guard: 0, spirit: 0 }, starNodes: {}, starRespecLife: 0, daoBlessing: null,
        // 第 27 批：U-128 转世形态在构造时先按结算快照落标
        // （魔化形态同步 demonized、倾向按配置起步；残魂形态
        // 的神识加成在下方 batch27 落定段入账）；U-129 倾向
        // 新世起算；U-100 息壤本世制、新世归 0。
        demonTendency: re.soulForm === "demon" ? ATTRITION.demon.formStartTendency : 0,
        demonized: re.soulForm === "demon",
        soulForm: re.soulForm ?? "",
        revivalSoil: 0,
        lifeNo: c.lifeNo + 1, realmIdx: 0, stageIdx: 0,
        cultivation: inherited, totalCultivation: inherited,
        hp: def.hp, maxHp: def.hp, mp: def.mp, maxMp: def.mp,
        // U-326 双层货币分层：灵石是局内（当世）货币，死后全清零，新世
        // 固定 50，与前世结余无关；跨局层轮回点/传承点永久保留、不受
        // 本次轮回影响。U-021 天道馈赠的开局灵石 +120 由 applyBirthBoons
        // 在这个 50 的基础上叠加，不受本项改动影响。
        // 第 27 批 U-128：魔化形态的阵营偏移——业力在跨世沿袭
        // 之上再按配置偏移一档（魔道之魂，天生偏沉）；凡人/
        // 残魂形态逐字不变。播报在下方 batch27Notes 落定段。
        stones: 50, karma: c.karma + (re.soulForm === "demon" ? ATTRITION.soulForm.demonKarmaOffset : 0),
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
        // 第 16 批修复：根骨四维取 birthRoot（道果/因果灵根提升
        // 落定后的灵根）——此前误取提升前的 root，提升只换了名
        // 号与 id、四维仍按旧灵根走，与 U-040 注释口径「根骨四
        // 维随新灵根走」不符（落定支此前从未在活档触发、未被测
        // 出）；无提升时 birthRoot === root，逐字不变。
        might: birthRoot.might, sense: birthRoot.sense, fortune: birthRoot.fortune, body: birthRoot.body,
        // 第 20 批修复：sealedMemory 只认记忆判定结果（memoryKept
        // 已含 U-090 全记忆改判）。此前这里多挂了一个「Q2=废灵根
        // 锁定 ⇒ 恒封印」的条件——Q2 是灵根锁定规则、与记忆无关，
        // 而废灵根正是定稿默认口径，结果每一世无论判定过没过都
        // 被标失忆：U-077 记忆指路的「记得前世」分支永不触发，
        // U-090 付了机会、日志称完整保留，角色却仍挂失忆标、
        // 同世并出 🌫️ 失忆开局日志，自相矛盾。故摘除该条件。
        sealedMemory: !memoryKept,
        memoryTier: memoryKept ? c.lifeNo : c.memoryTier,
        dead: false, deathCause: null, pendingEvent: null, lastRoll: null, route: null,
        // U-412：翻格棋盘随轮回清空——上一世未收的棋盘不带进新世。
        gridBoard: null,
        // U-415：渡劫仪式随轮回清空——上一世未了的雷劫不带进新世。
        tribulation: null,
        // U-419：仙命随轮回清空——新一世炼气无仙命，直至首次大突破。
        immortalFate: null, pendingImmortalFate: null,
        talentIds: nextTalents, techniqueId: effectiveCarryId,
        // U-056：遗憾奖励传承点与四项明细并行入账；U-051 入门价
        // 在此扣；U-065 被抉择关闭/免价的法宝赎回价在此退还。
        legacyPoints: c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) + (re.lifeTaskLegacy ?? 0) - keptCost - entryCostCharged + carryRefund + focusRefund - bookCharged - reBookCharged - simCharged,
        jadeLayers: c.jadeLayers,
        // 第 28 批 U-135/U-136/U-140：弟子 / 宝地 / 自建门派皆本世资产，轮回不带走、新世恒空。
        disciples: [], treasures: {}, treasureBuild: null, ownSect: null,
        squad: [], discipleInjuries: {}, grounds: {}, groundsBuild: null, groundsPrisoners: [], tavernIntel: 0, sectEvents: emptySectEvents(), sectSchoolId: "", birthSectId: draw.sectAspirationId ?? "", discipleFavors: {}, craftPostId: "", ruinedSect: null, facilities: {}, facilityBuild: null, tribeFall: null, declinedHeritage: null, sectLines: { industry: 0, talent: 0, prestige: 0 }, apprentice: null, sectBranches: [], sectGranary: { food: 0, materials: 0, posts: {}, deficit: false, stocked: false }, sectNetwork: { relations: {}, stances: {}, camp: "", lastGift: {}, lastRaid: {}, lastAid: {} }, powerReps: {}, createdTechs: [], sectSignature: "", foundingToken: 0, homesteadLife: { prosperity: 0, retainers: 0, retainerCarry: 0 }, sectExp: emptySectExpansion(), 
        weekKey: weekKeyOf(new Date()), groupCounts: {}, exploreCounts: {}, caveClaimedLife: 0,
        destinyId: "", sectRankId: "", sectContrib: 0, sectJoinedTotalMonths: 0, gossipSeen: [],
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
        // 灵石经济扩展（第 6 批）：鱼饵/跑商货物/丹药存折/签到保底/
        // 补给点/四类支出皆本世制，降生构造点给初值（轮回不带走）。
        bait: 0, tradeGoods: {}, pillVault: { heal: 0, cult: 0, brk: 0 },
        stipendMonth: -1, supplyMonth: -1, supplyUses: 0,
        spending: { technique: 0, artifact: 0, pill: 0, cave: 0 },
        // 副职联动（第 10 批）：洞府灵气攒进度与每门副职首练月份
        // 皆本世制，降生构造点给初值（轮回不带走）。
        caveAura: 0, craftFirstMonth: {},
        // 第 11 批：遗憾待办已勾销键集（U-500）与副职签到连续档
        // （U-481）皆本世制，降生构造点给初值（轮回不带走）。
        lifeRegretClaimed: [], craftSigninStreak: 0, craftSigninMonth: -1, craftSigninPendingStreak: 0,
        // 第 12 批副职扩展：灵田种植线/心得帖/凡人职业/仙官杂役/
        // 任务大厅/采集制作皆本世制，降生构造点给初值（轮回不带
        // 走）；凡人职业在构造尾巴掷定（洗牌之前，见下方）。
        herbs: {}, herbPlots: [], skyBottle: false, bottleAura: 0, bottleAuraMonth: -1,
        familyHerb: emptyFamilyHerbState(), familyRep: 0,
        craftBonusProf: {}, craftPostReads: {},
        mortalJobId: "", jobWorkMonth: -1,
        officialPostId: "", officialRep: 0, officialStreak: 0, officialMonth: -1,
        hallTasks: emptyHallTaskState(),
        gatherMats: {}, gatherWeaponId: "", gatherSupplies: {},
        // 斗法扩展（第 7 批）：翻盘充能降生满值、恢复锚点对齐降生
        // 月份；蓄力/结仇/切磋计数皆本世起算（轮回不带走）。
        artifactCharge: COMBAT_ARTS.turnaround.chargeMax, artifactChargeMonth: 16 * TIME_COSTS.monthsPerYear,
        chargeStance: false, chargeCount: 0, feuds: [], sparMonth: -1, sparCount: 0, sparWins: 0, dungeonRun: null, duel: null,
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
        relations: [], cohabitNpcId: "", deadNpcs: [], pills: { heal: 0, cult: 0, brk: 0 }, caveLevel: 0, breakBonus: 0,
      };
      // U-086/U-614：带走的功法（传承点赎回或图鉴免费带走）在新
      // 世即「重学」——它前世学过、知识图鉴必有收录，
      // recordTechniqueLearned 按图鉴当前印记 t 给起始熟练度并打
      // 本世重学标记（涨幅加成同按 t 换算）；万一图鉴缺失（极旧
      // 存档）则在此补收录、按初学处理。播报在降生日志后另记一条。
      const carryLearnInfo = effectiveCarryId ? recordTechniqueLearned(state, next, effectiveCarryId) : null;
      // U-051：入门带走的那门把起始进度压回入门层——入门买的
      // 只是免去重练门槛的资格，不是前世参悟：自第一层、0 点
      // 起步，无重学涨幅加成，功法本身仍须这一世从头修炼提升
      // （与赎回/免费带走按图鉴印记起步的口径明确区分）。
      if (entryCostCharged > 0 && entryCand && effectiveCarryId === entryCand.id) {
        if (!next.techProgress) next.techProgress = {};
        next.techProgress[entryCand.id] = { points: 0, mastered: false, relearned: true, relearnImprint: 0 };
      }
      // U-627：下一世为无灵根且功法槽空着（没带走体修功法）时，
      // 与第一世同口径自带凡阶体修《凡骨锻体篇》（修习中 + 图鉴
      // 收录）；带走的若是体修功法则槽已占、不覆盖。
      const starterGrantedNext = grantNoRootStarterTechnique(state, next);
      // U-618：赎回带走的法宝走统一赋予入口——新世自炼气起步，未达
      // 该宝门槛时先封存（加成不生效），境界达到门槛后自动解封；
      // 解封/封存的说明在下方降生日志之后另记一条。
      const artifactSealed = artifact ? grantArtifact(state, next, artifact) : false;
      // 第 16 批 U-037：功德唤醒的沉睡秘宝在此落定——第一件在法
      // 宝槽空着时认主（grantArtifact 同口径：未达门槛先封存）；
      // 槽已被赎回法宝占用、或第二件起，按配置折作灵石入账（播
      // 报在下方 batch16Notes 同批记账）。
      let awakenedSealed = false;
      let awakenedName = "";
      const awakenedDefs = (re.awakenedTreasureIds ?? []).flatMap((id) => { const d = ARTIFACTS.find((a) => a.id === id); return d ? [d] : []; });
      for (const [i, def] of awakenedDefs.entries()) {
        if (i === 0 && !next.artifactId) {
          awakenedSealed = grantArtifact(state, next, def);
          awakenedName = def.name;
        } else {
          next.stones += MERIT.extraAwakenStones;
        }
      }
      applyDestiny(next, drawnDestinyId);
      applyTalentsOnCreate(next);
      // 第 31 批 U-161/U-162：开局宗门志向（birthSectId 已在构
      // 造时按新抽选落定）与差异化起手构筑——赶在赎回法宝与
      // 带走功法落定之后落定：法宝槽/功法槽已被赎回物占着
      // 时构筑按配置折作灵石（赎回优先），播报收进
      // batch17Notes 与其余降生落定同批记账。
      const buildNoteNext = applyBirthBuilds(state, next);
      // U-427：形态修正落定——四维倾斜叠加到灵根四维上、寿元倍
      // 率叠乘到（命格/天赋已落定的）寿元上限上，只走既有通道；
      // 人形世 nextForm 为 null、逐字不变。
      // 第 65 批 U-361：掷中妖兽种族时种族优先——形态不落
      // （formId 归人形口径）、种族倾斜在此落定（四维叠加 +
      // 寿元倍率），斗法修正与境界对照名由 raceId 现查。
      if (nextRace) {
        next.formId = "human";
        next.raceId = nextRace.id;
        applyBirthRace(next, nextRace);
      } else if (nextForm) applyBirthForm(next, nextForm);
      // Q16：主线达成后，每世降生携带前世道果。
      if (state.mainline.done) { next.sense += 4; next.fortune += 4; }
      // Q16：上一世记忆保留成功，清晰的记忆凝成 2 枚碎片汇入前世之谜。
      // #54：若这 2 枚碎片恰好集满主线，grantShards 会在此刻给新世
      // 余额 +5（主线全解奖励，有其自己的具名日志行）——降生日志
      // 里同步注明，单看降生行也能逐项对齐。
      const mainlineWasDone = state.mainline.done;
      if (memoryKept) { state.character = next; grantShards(state, 2); }
      // 第 20 批 U-097：记忆保留成功 → 前世感悟——不返还修
      // 为，给新世自带「下一次突破难度降低」的感悟次数（配置
      // 表定量与次数，突破掷骰后消耗，见 dice.ts 的 pastInsi-
      // ghtModifier）；播报在下方降生日志里与主线注脚同批记账。
      if (memoryKept) next.pastInsightCharges = REVIVAL_PATHS.pastInsightCharges;
      const mainlineBonusNote = !mainlineWasDone && state.mainline.done ? "，另有前世之谜全解奖励 +5（记忆保留的 2 枚碎片集满主线，见上方主线日志）" : "";
      if (!memoryKept) next.sense = Math.max(5, next.sense - 3);
      // U-002：开局分配的轮回点属性加成在降生时落定（在记忆封印的神识
      // 扣减之后叠加，分配买到的加成不被封印吃掉），随后清空待分配。
      const boostNote = applyBirthBoost(state, next);
      // U-021：已购的「再战天道」强化项也在降生时一次性落定并清空。
      const boonNote = applyBirthBoons(state, next);
      // 第 14 批：U-004 转世特质在此掷定并落定代价（每世必有一
      // 项，第一世除外）；U-005 传家宝 + U-012 图鉴集满的跨世
      // 永久被动随后一并落定。播报在下方与 boostNote 同批记账。
      const traitNote = applyRebirthTrait(next, rollRebirthTrait(state));
      const lineageNote = applyLineageBirthBonuses(state, next);
      // 第 19 批 U-053：镇族器物每世授法/解锁传承在此落定（与
      // 传家宝被动同层：功法槽已被带走/起步功法占着时不授法，
      // 只解锁传承）。播报在下方与 lineageNote 同批记账。
      const clanRelicNote = applyClanRelicBirth(state, next);
      // 第 16 批降生落定：U-014 因果（灵根提升已在构造前落定、四
      // 维在此叠加）/ U-038 判官开局加成 / U-039 功德机缘——都在
      // 命格/天赋/家传被动落定之后叠加（与开局分配同层，不被记
      // 忆封印的神识扣减吃掉——封印扣减在上方已先行），播报收进
      // batch16Notes、与下方降生播报同批记账。
      const batch16Notes: string[] = [];
      if (causalityRootFrom) batch16Notes.push(`🔗 因果·灵根提升：上一世因果缠身——本世灵根自「${causalityRootFrom}」提升一档，落定为「${birthRoot.name}」。`);
      const czBoost = re.causality?.boost;
      if (czBoost && (czBoost.body || czBoost.sense || czBoost.fortune)) {
        next.body += czBoost.body; next.sense += czBoost.sense; next.fortune += czBoost.fortune;
        batch16Notes.push(`🔗 因果结算落定：上一世因果判作「${re.causality?.tierName}」（因果量 ${re.causality?.score}）——本世体魄 +${czBoost.body}、神识 +${czBoost.sense}、机缘 +${czBoost.fortune} 已入账。`);
      }
      if (re.judgment) {
        const jb = re.judgment.bonus;
        next.might += jb.might; next.sense += jb.sense; next.fortune += jb.fortune; next.body += jb.body;
        next.stones += jb.stones;
        if (jb.lifespanYears) next.lifespan += jb.lifespanYears;
        batch16Notes.push(`⚖️ 判官判决落定：「${re.judgment.name}」（${re.judgment.karmaTierLabel} · ${re.judgment.causeLabel}）——开局加成 ${re.judgment.bonusText} 已入账。`);
      }
      const boughtFates = (re.meritFateIds ?? []).flatMap((id) => { const f = meritFateById(id); return f ? [f] : []; });
      for (const f of boughtFates) {
        const b = f.bonus;
        next.might += b.might ?? 0; next.sense += b.sense ?? 0; next.fortune += b.fortune ?? 0; next.body += b.body ?? 0;
        next.stones += b.stones ?? 0;
        if (b.lifespanYears) next.lifespan += b.lifespanYears;
        if (b.maxHp) { next.maxHp += b.maxHp; next.hp += b.maxHp; }
        if (b.maxMp) { next.maxMp += b.maxMp; next.mp += b.maxMp; }
      }
      if (boughtFates.length > 0) batch16Notes.push(`📿 功德机缘落定：上一世功德换下的 ${boughtFates.map((f) => `「${f.name}」（${f.bonusText}）`).join("、")} 已在本世入账。`);
      const meritLeft = (re.merit ?? 0) - meritSpentOf(re);
      if ((re.merit ?? 0) > 0 && meritLeft > 0) batch16Notes.push(`📿 前世功德散去：本次结算的功德还剩 ${meritLeft} 没花——功德不跨结算留存，已随轮回散去。`);
      if (awakenedName) batch16Notes.push(`📿 秘宝唤醒落定：沉睡秘宝「${awakenedName}」随你降生认主${awakenedSealed ? "——新世境界未至（门槛见法宝说明），先行封存，境界达到后自动解封" : ""}。`);
      const foldedAwakened = awakenedDefs.slice(awakenedName ? 1 : 0);
      if (foldedAwakened.length > 0) batch16Notes.push(`📿 秘宝折石：${foldedAwakened.map((d) => `「${d.name}」`).join("、")} 无处认主（法宝槽已占或已有一件认主），按每件灵石 +${MERIT.extraAwakenStones} 折作灵石、已入账。`);
      const chosenPack = draw.packId ? birthPackById(draw.packId) : undefined;
      if (chosenPack && !corpseUse) batch16Notes.push(`🎁 降生打包落定：这一世按打包「${chosenPack.name}」降生——${chosenPack.desc}${body ? "（出身被所选转世身压过，打包只落定命格与灵根两项。）" : ""}`);
      // 第 17 批降生落定：U-074 传承 perk / U-062 本世金手指 /
      // U-052 存活折算 / U-057 勾名小物件 / U-022 掉落保留交付
      // ——都在命格/天赋/家传被动落定之后叠加（与第 16 批同层）；
      // 其中勾名物件与掉落交付要从陨落者行囊实存里扣，必须赶在
      // 下方 U-010 土地庙寄存（depositNodeCache 读 c 的行囊）之
      // 前处置，才不会同一件东西两处交付。播报收进 batch17Notes。
      const batch17Notes: string[] = [];
      if (next.birthSectId) {
        const aspSectNext = birthSectById(next.birthSectId);
        if (aspSectNext) batch17Notes.push(`🧭 开局定宗门：这一世立下志向——「${aspSectNext.name}」。${aspSectNext.styleText}${aspSectNext.tendencyText}志向选定、本世锁定（流派打法自此而定）。`);
      }
      if (buildNoteNext) batch17Notes.push(buildNoteNext);
      // 第 32 批 U-183：部落覆灭开局掷定（与 createCharacter
      // 共用同一落定点；未抽中时逐字不变）。
      const tribeNoteNext = maybeApplyTribeFall(state, next);
      if (tribeNoteNext) batch17Notes.push(tribeNoteNext);
      // 第 33 批 U-193：没落传承开局掷定（与 createCharacter
      // 共用同一落定点；未抽中时逐字不变）。
      const heritageNoteNext = maybeApplyDeclinedHeritage(state, next);
      if (heritageNoteNext) batch17Notes.push(heritageNoteNext);
      // 第 50 批 U-445/U-446/U-447：身份取代落定（与
      // createCharacter 共用同一落定点）。
      batch17Notes.push(applyBirthIdentity(state, next));
      // 第 55 批 U-511：本世守护目标落定（与 createCharacter
      // 共用同一落定点）。
      batch17Notes.push(assignGuardTarget(state, next));
      // 第 56 批 U-536：本世必死节点落定（与 createCharacter
      // 共用同一落定点；同点同步 U-539 身份加成档）。
      batch17Notes.push(assignDoomNode(state, next));
      // 第 57 批降生落定：U-055 迁徙灵脉（选了迁徙路线才兑
      // 现：聚灵阵按灵脉档起手、随行灵石入账）/ U-060 气运
      // 兑换交付（结算期换下的灵石/修为/丹药/矿石在此入新
      // 世行囊）/ U-079 死亡间隙赠礼灵石——未选/未换/未领
      // 时全为 0，逐字不变。
      if (re.migrationChosen) {
        const migTier = migrationTierFor(state.migrations ?? 0);
        if (migTier) {
          if (migTier.caveLevel > next.caveLevel) next.caveLevel = migTier.caveLevel;
          if (migTier.stones > 0) next.stones += migTier.stones;
          batch17Notes.push(`🧭 迁徙重建落定：这一世你弃了旧据点、在新灵脉旁醒来——「${migTier.name}」：洞府聚灵阵按新脉起手 ${next.caveLevel} 级${migTier.stones > 0 ? `、随行灵石 +${migTier.stones}` : ""}。地是新的，路要自己重新踩。`);
        }
      }
      {
        const fortuneParts: string[] = [];
        if ((re.fortuneStones ?? 0) > 0) { next.stones += re.fortuneStones; fortuneParts.push(`灵石 +${re.fortuneStones}`); }
        if ((re.fortuneCult ?? 0) > 0) { next.cultivation += re.fortuneCult; next.totalCultivation += re.fortuneCult; fortuneParts.push(`修为 +${re.fortuneCult}`); }
        const fp = re.fortunePills ?? { heal: 0, cult: 0, brk: 0 };
        const pillNames: Record<string, string> = { heal: "回春丹", cult: "修为丹", brk: "破境丹" };
        for (const k of ["heal", "cult", "brk"] as const) {
          if ((fp[k] ?? 0) > 0) { next.pills[k] += fp[k]; fortuneParts.push(`${pillNames[k]} ×${fp[k]}`); }
        }
        for (const [oreId, n] of Object.entries(re.fortuneOres ?? {})) {
          if (n > 0) { next.ores[oreId] = (next.ores[oreId] ?? 0) + n; fortuneParts.push(`${FORGE.tiers.find((t) => t.id === oreId)?.name ?? oreId} ×${n}`); }
        }
        if (fortuneParts.length > 0) batch17Notes.push(`🍀 气运兑换交付：上一世截下的气运换成的东西随你降生——${fortuneParts.join("、")}（已入新世行囊）。`);
      }
      if ((re.intervalGiftStones ?? 0) > 0) {
        next.stones += re.intervalGiftStones;
        batch17Notes.push(`🍵 守门人赠礼落定：孟婆塞的那包碎银随你到了这一世——起始灵石 +${re.intervalGiftStones}。`);
      }
      const perkNote = applyLegacyPerk(re, next);
      if (perkNote) batch17Notes.push(perkNote);
      batch17Notes.push(applyGoldenFingerBirth(state, next));
      const survivalNote = applySurvivalLegacy(state, next);
      if (survivalNote) batch17Notes.push(survivalNote);
      // 第 18 批 U-025：承世玉套装按跨世搭配落定（预算不足整套
      // 不落定、只留说明）；U-023：中转区所选路线记一笔（出身
      // 候选已在结算生成/选路时按路线塑形，此处只播报）。
      const jadeNote = applyJadeLoadout(state, next);
      if (jadeNote) batch17Notes.push(jadeNote);
      if (re.transitRouteId && re.transitRouteId !== "any") {
        const route = transitRouteById(re.transitRouteId);
        if (route) batch17Notes.push(`🧭 死亡中转区：你在奈何桥头选了「${route.name}」这条路——${route.desc}`);
      }
      if (bookCharged > 0) batch17Notes.push(`📖 生死簿勾名扣费：传承点 −${bookCharged} 已扣除（勾名${re.bookChoice === "memory" ? "换下一世多保留一段记忆" : "换下一世多带一件小物件"}，每世限一次）。`);
      const PILL_NAME17: Record<string, string> = { heal: "回春丹", cult: "修为丹", brk: "破境丹" };
      if (re.bookChoice === "memory") {
        batch17Notes.push(`📖 生死簿勾名 · 记忆：判官勾过的名没有白勾——这一世，你比旁人多带了一段上一世的记忆（已入前尘残片：「生死簿勾名 · ${c.name}的临终一念」）。`);
      }
      if (re.bookChoice === "item") {
        const kind = re.bookItemKind;
        if ((kind === "heal" || kind === "cult" || kind === "brk") && (c.pills[kind] ?? 0) > 0) {
          c.pills[kind] -= 1;
          next.pills[kind] += 1;
          batch17Notes.push(`📖 生死簿勾名 · 小物件：上一世行囊里的一颗${PILL_NAME17[kind]}被判官勾着名带了过来——这一世开局，丹药囊里多一颗${PILL_NAME17[kind]}（已从上一世行囊扣除，不与土地庙寄存重复）。`);
        } else {
          batch17Notes.push("📖 生死簿勾名 · 小物件落空：上一世行囊里那颗丹药在结算期间已被先行处置（死前埋宝/寄存先行一步），勾名无物可带——勾名价仍按生死簿的规矩扣除，不退。");
        }
      }
      {
        const dropCfg = REINCARNATION_EXTRAS.dropKeep;
        const dropParts: string[] = [];
        for (const key of re.dropPicks ?? []) {
          if (key === "stones") {
            const amt = Math.min(dropCfg.stonesPerPick, Math.max(0, c.stones));
            if (amt > 0) { next.stones += amt; dropParts.push(`灵石 +${amt}`); }
          } else if (key === "bait") {
            const amt = Math.min(dropCfg.baitPerPick, Math.max(0, c.bait ?? 0));
            if (amt > 0) { c.bait -= amt; next.bait = (next.bait ?? 0) + amt; dropParts.push(`鱼饵 +${amt}`); }
          } else if (key.startsWith("pill:")) {
            const kind = key.slice(5);
            if ((kind === "heal" || kind === "cult" || kind === "brk") && (c.pills[kind] ?? 0) > 0) {
              c.pills[kind] -= 1;
              next.pills[kind] += 1;
              dropParts.push(`${PILL_NAME17[kind]} +1`);
            }
          } else if (key.startsWith("ore:")) {
            const oreId = key.slice(4);
            const have = c.ores?.[oreId] ?? 0;
            const amt = Math.min(dropCfg.oresPerPick, have);
            if (amt > 0) {
              c.ores[oreId] = have - amt;
              next.ores[oreId] = (next.ores[oreId] ?? 0) + amt;
              dropParts.push(`${FORGE.tiers.find((t) => t.id === oreId)?.name ?? oreId} +${amt}`);
            }
          }
        }
        if (dropParts.length > 0) batch17Notes.push(`🎒 掉落保留交付：上一世圈定的死亡掉落按份额随你降生——${dropParts.join("、")}（交付量已从上一世行囊实存扣除、不与土地庙寄存重复计；未圈定的掉落已按规清零）。`);
        else if ((re.dropPicks ?? []).length > 0) batch17Notes.push("🎒 掉落保留落空：圈定的掉落物在结算期间已被先行处置殆尽（死前埋宝/寄存先行一步），无物可交付——保留份额就此作罢。");
      }
      // 第 19 批 U-061：轮回书夹带——本次结算选购的当刻置持有
      // 标记（买价已在上方落定扣除）；持有轮回书时，陨落者行
      // 囊按配置夹带清单（丹药总数/矿石总数/鱼饵上限）先行一
      // 批直接带入新世，赶在下方土地庙寄存之前扣除，不与寄
      // 存/掉落保留重复计。
      if (re.bookBought) state.reincarnationBookOwned = true;
      if (state.reincarnationBookOwned) {
        const bookCfg = LEGACY_PATHS.reincarnationBook;
        const bookParts: string[] = [];
        let pillBudget = bookCfg.carryPillsTotal;
        for (const kind of ["brk", "cult", "heal"] as const) {
          const take = Math.min(pillBudget, Math.max(0, c.pills[kind] ?? 0));
          if (take > 0) { c.pills[kind] -= take; next.pills[kind] += take; pillBudget -= take; bookParts.push(`${PILL_NAME17[kind]} ×${take}`); }
        }
        let oreBudget = bookCfg.carryOresTotal;
        for (const tier of FORGE.tiers) {
          if (oreBudget <= 0) break;
          const have = c.ores?.[tier.id] ?? 0;
          const take = Math.min(oreBudget, have);
          if (take > 0) { c.ores[tier.id] = have - take; next.ores[tier.id] = (next.ores[tier.id] ?? 0) + take; oreBudget -= take; bookParts.push(`${tier.name} ×${take}`); }
        }
        const baitTake = Math.min(bookCfg.carryBait, Math.max(0, c.bait ?? 0));
        if (baitTake > 0) { c.bait = (c.bait ?? 0) - baitTake; next.bait = (next.bait ?? 0) + baitTake; bookParts.push(`鱼饵 ×${baitTake}`); }
        if (reBookCharged > 0) batch17Notes.push(`📖 轮回书买价：传承点 −${reBookCharged} 已扣除——「${bookCfg.name}」自此随魂长驻，每逢轮回都替你夹带行囊（${bookCfg.desc}）。`);
        if (bookParts.length > 0) batch17Notes.push(`📖 轮回书夹带：书页翻动间，上一世行囊里的 ${bookParts.join("、")} 已先一步随你过桥、直接落进这一世的行囊（已从上一世行囊扣除，不与土地庙寄存重复计）。`);
      }
      // 第 21 批降生落定：U-082 生死簿反哺（按结算快照的反哺
      // 档叠加四维，与第 16 批因果落定同层）/ U-083 本世失物
      // 掷定（第二世起每世一件，藏处与身份段在配置表里）/
      // U-088 玉简锚定播报。播报收进 batch21Notes。
      const batch21Notes: string[] = [];
      if (re.bookRecord) {
        const bb = re.bookRecord.boost;
        if (bb.might || bb.sense || bb.fortune || bb.body) {
          next.might += bb.might; next.sense += bb.sense; next.fortune += bb.fortune; next.body += bb.body;
          batch21Notes.push(`📖 生死簿反哺落定：生死簿已录 ${re.bookRecord.total} 名、判作「${re.bookRecord.tierLabel}」档——本世 ${re.bookRecord.boostText} 已入账（因果锚定之馈，与因果结算的本世加成各论各的）。`);
        }
        if ((re.bookRecord.newNames ?? []).length > 0) {
          batch21Notes.push(`📖 望乡台录名：上一世了结因果里的 ${re.bookRecord.newNames.map((n) => `「${n}」`).join("、")} 已录入生死簿（名册共 ${re.bookRecord.total} 名，谱系页可查）。`);
        }
      }
      if (next.lifeNo >= 2) {
        const lost = rollLostItemForLife(state);
        if (lost) {
          next.lostItemId = lost.id;
          next.lostItemFound = false;
          batch21Notes.push(`🧳 每世失物：这一世睁眼时，你总觉得少了点什么——「${lost.name}」不见了。它多半还落在「${locById(lost.locationId)?.name ?? lost.locationId}」那一带，去那里探索，或许能寻回来（寻回能拼回一段前世身份）。`);
        }
      }
      if (jadeAnchor >= 1 && !memoryKeptEff) {
        batch21Notes.push(`🪬 玉简护认同：上一世的记忆虽被封印，${jadeAnchor >= 2 ? "温养以上的玉简把认同锚得更牢——上一世的小传与大事记都不模糊，整段可读；" : ""}你的自我之名被玉简稳稳锚住（已入前尘残片：「玉简护认同 · ${c.name}的自我之名」）。`);
      } else if (jadeAnchor >= 3) {
        batch21Notes.push(`🪬 玉简护认同：通灵玉简随魂而行——上一世的自我之名被额外锚定了一段（已入前尘残片：「玉简护认同 · ${c.name}的自我之名」）。`);
      }
      // 第 22 批降生落定：U-096 悟性折损带走（叠加新世神识，
      // 与第 16/21 批反哺同层、在封印扣减之后）/ U-095 道书
      // 残页（跨世残页落到本世突破直减后清空）。播报收进
      // batch22Notes。
      const batch22Notes: string[] = [];
      if ((re.insightCarry ?? 0) > 0) {
        next.sense += re.insightCarry;
        batch22Notes.push(`🧠 悟性折损落定：上一世折损带走的悟性 +${re.insightCarry} 已叠到这一世的神识上——前世参悟过的东西，这一世捡起来格外快。`);
      }
      if (state.daoBookPage) {
        const page = state.daoBookPage;
        next.daoBookDcDown = page.dcDown;
        state.daoBookPage = null;
        batch22Notes.push(`📜 道书残页落定：第 ${page.lifeNo} 世（止步${page.fromRealmName}）留下的转世道书残页随你降生——这一世每次突破，难度直减 ${page.dcDown}（残页只护这一世，阅后即散）。`);
      }
      if (re.soulMirror && re.soulMirror.extraCount > 0 && !memoryKeptEff) {
        batch22Notes.push(`🪞 残魂附镜落定：上一世的残魂附在「${re.soulMirror.carrierName}」上——记忆虽封，${re.soulMirror.extraCount} 段亲历之事以前尘残片的形式留了下来（见轮回历史）。`);
      }
      // 第 23 批降生落定：U-098 忘情水封印（快照在身且未动用
      // 全记忆机会时落到新世角色——全记忆是玩家花机会买的
      // 「完整」，不经忘情水）/ U-099 陨丹掷定（第二世起按
      // 配置概率）/ U-103 载体加成播报 / U-104 三尸兑现（带
      // 走业力按 Q12 结果打折、「留」折轮回点直入池）。播报
      // 收进 batch23Notes。
      const batch23Notes: string[] = [];
      if (re.wangqingSeal && !fullMemoryUsed) {
        next.wangqing = {
          total: re.wangqingSeal.total, restored: 0,
          pending: re.wangqingSeal.triggers.map((t) => t.locationId),
        };
        batch23Notes.push(`💧 忘情水落定：这一世睁开眼前，你先饮下了一碗忘情水——上一世的记忆没丢，只是被封成 ${re.wangqingSeal.total} 段，沉在${re.wangqingSeal.triggers.map((t) => `「${t.locationName}」`).join("、")}的景致里。去那些地方走走、触景生情，记忆会一段段回来（角色页「记忆恢复」卡可查进度）。`);
      } else if (re.wangqingSeal && fullMemoryUsed) {
        batch23Notes.push(`💧 忘情水豁免：你用掉的全记忆机会买的是「完整」——这一碗忘情水，不必喝了。`);
      }
      if (next.lifeNo >= 2 && rngForNext(state, "fate-pill").chance(MEMORY_SEALS.fatePill.chancePct / 100)) {
        next.fatePill = true;
        batch23Notes.push(`💊 陨丹随身：这一世睁开眼时，丹田里多了一枚来历不明的陨丹——它封着你的情感：这一世你结不了新缘、访不了旧友（社交全锁），上一世的记忆也像隔着一层雾（展示按封印处理）。解法写在丹上：修为踏入${realmsFor(state.settings)[MEMORY_SEALS.fatePill.unlockRealmIdx]?.name ?? "下一境"}、且前世之谜拼回 ${MEMORY_SEALS.fatePill.unlockShards} 枚碎片，陨丹自化（陨丹只锁往来与展示，根骨与判定分毫不动）。`);
      }
      if (re.carrierBonus && re.carrierBonus.extraCount > 0) {
        batch23Notes.push(`🧿 记忆载体落定：「${re.carrierBonus.carrierName}」（载体 ${re.carrierBonus.level} 级${re.carrierBonus.damaged ? "，本世封存受损、加成减半" : ""}）替你多铭记了 ${re.carrierBonus.extraCount} 段往事，已入前尘残片（「载体铭忆」）——载体只是加成，没它的时候，记忆照样是你的。`);
      }
      {
        const corpses = re.corpses ?? { good: "cut" as const, evil: "cut" as const, self: "cut" as const };
        const disc = memoryKeptEff ? 1 : 0.5;
        const discText = memoryKeptEff ? "记忆保留、按全额兑现" : "记忆未保留、按 Q12 打折（业力量减半）";
        const parts: string[] = [];
        if (corpses.good === "carry") {
          const k = Math.round(MEMORY_SEALS.corpses.goodCarryKarma * disc);
          next.karma += k;
          parts.push(`善念带走（业力 ${k >= 0 ? "+" : ""}${k}）`);
        } else if (corpses.good === "leave") parts.push("善念留下");
        if (corpses.evil === "carry") {
          const k = Math.round(MEMORY_SEALS.corpses.evilCarryKarma * disc);
          next.karma += k;
          parts.push(`恶念带走（业力 ${k >= 0 ? "+" : ""}${k}）`);
        } else if (corpses.evil === "leave") parts.push("恶念留下");
        if (corpses.self === "carry") parts.push("自身带走（自我之名入残片）");
        else if (corpses.self === "leave") parts.push("自身留下");
        const leaveCount = [corpses.good, corpses.evil, corpses.self].filter((x) => x === "leave").length;
        const leavePoints = leaveCount * MEMORY_SEALS.corpses.leavePointsEach;
        if (leavePoints > 0) state.reincarnationPoints += leavePoints;
        const cutCount = [corpses.good, corpses.evil, corpses.self].filter((x) => x === "cut").length;
        if (parts.length > 0 || cutCount < 3) {
          batch23Notes.push(`⚖️ 斩三尸落定：${parts.join("；")}${cutCount > 0 ? `${parts.length > 0 ? "；" : ""}斩却 ${cutCount} 部（放下了，随轮回散去）` : ""}${leavePoints > 0 ? `；「留」下的 ${leaveCount} 部折作轮回点 +${leavePoints}（已入池，余 ${state.reincarnationPoints}）` : ""}——三部各按你的抉择处置，${discText}。`);
        }
      }
      // 第 24 批降生落定：U-113 跌落重修掷定（上一世止步境界
      // 达配置门槛时按配置概率）/ U-119 封存修为入槽（结算期
      // 已选定时，按陨落者总修为的配置比例封入跨世槽、与既
      // 有未寻回存量叠加）。播报收进 batch24Notes。
      const batch24Notes: string[] = [];
      if (c.realmIdx >= ATTRITION.fallen.minPrevRealmIdx && rngForNext(state, "fallen-rebirth").chance(ATTRITION.fallen.chancePct / 100)) {
        next.fallenRebirth = { fromRealmIdx: c.realmIdx, fromRealmName: realmsFor(state.settings)[c.realmIdx]?.name ?? "" };
        batch24Notes.push(`🍂 跌落重修：上一世你止步${next.fallenRebirth.fromRealmName}境，这一世睁开眼却跌回了炼气——境界跌落、修为照旧只留一成，可前世的路你走过一遍：境界追回${next.fallenRebirth.fromRealmName}之前，修为入账 +${ATTRITION.fallen.recoverBonusPct}%（走过一遍的路，走得总比第一次快）。`);
      }
      if (re.sealCultivation) {
        const sealAmount = Math.floor(c.totalCultivation * ATTRITION.sealedCultivation.sealPct / 100);
        if (sealAmount > 0) {
          const prev = state.sealedCultivation?.amount ?? 0;
          state.sealedCultivation = { amount: prev + sealAmount, fromLifeNo: c.lifeNo };
          batch24Notes.push(`🔗 封存修为落定：你把上一世总修为（${c.totalCultivation} 点）的 ${ATTRITION.sealedCultivation.sealPct}%、共 ${sealAmount} 点，封进了随魂的载体里${prev > 0 ? `（连同此前未寻回的 ${prev} 点，槽中现有 ${prev + sealAmount} 点）` : ""}——这是一成继承之外的接力：这一世修至${realmsFor(state.settings)[ATTRITION.sealedCultivation.retrieveRealmIdx]?.name ?? "下一境"}，封印自解、修为接力入账；这一世寻不回也不丢，封着等再下一世。`);
        } else {
          batch24Notes.push(`🔗 封存修为：你选了封存，可上一世总修为太少（${c.totalCultivation} 点），按 ${ATTRITION.sealedCultivation.sealPct}% 折算不足 1 点——无可封之物，封存槽照旧。`);
        }
      }
      // 第 25 批降生落定：U-118 死前金币 / U-108 修为换家底
      // （结算期已选定时，陨落者剩余灵石全数、总修为的配置比
      // 例各自折建设点投进家族庄园，等级变化留痕）/ U-122 推
      // 演成果带回（推演所得按配置带回率折作新世修为入账、
      // 过每世上限钳制）。播报收进 batch25Notes。
      const batch25Notes: string[] = [];
      if (!state.manor) state.manor = { points: 0, stonesIn: 0, cultIn: 0 };
      if (re.manorStones || re.manorCult) {
        const levelBefore = manorLevelOf(state);
        if (re.manorStones && c.stones > 0) {
          const pts = Math.floor(c.stones / ATTRITION.manor.stonesPerPoint);
          if (pts > 0) {
            state.manor.points += pts; state.manor.stonesIn += c.stones;
            batch25Notes.push(`🏡 死前金币归庄：你选了把这一世剩下的 ${c.stones} 灵石全数投进家族庄园——灵石本要随死散去，如今折作建设点 +${pts}（每 ${ATTRITION.manor.stonesPerPoint} 灵石 1 点），庄园累计 ${state.manor.points} 点。`);
          } else {
            batch25Notes.push(`🏡 死前金币归庄：你选了投庄，可这一世只剩 ${c.stones} 灵石，按每 ${ATTRITION.manor.stonesPerPoint} 灵石 1 点折算不足 1 点——庄园照旧。`);
          }
        }
        if (re.manorCult) {
          const converted = Math.floor(c.totalCultivation * ATTRITION.manor.cultConvertPct / 100);
          const pts = Math.floor(converted / ATTRITION.manor.cultPerPoint);
          if (pts > 0) {
            state.manor.points += pts; state.manor.cultIn += converted;
            batch25Notes.push(`🏡 修为换家底：你把这一世总修为（${c.totalCultivation} 点）的 ${ATTRITION.manor.cultConvertPct}%、共 ${converted} 点，自「本将散去的九成」里转建庄园，折建设点 +${pts}（每 ${ATTRITION.manor.cultPerPoint} 点修为 1 点）——一成继承照旧分毫未动，庄园累计 ${state.manor.points} 点。`);
          } else {
            batch25Notes.push(`🏡 修为换家底：你选了转建，可这一世总修为（${c.totalCultivation} 点）按 ${ATTRITION.manor.cultConvertPct}% 折算不足 ${ATTRITION.manor.cultPerPoint} 点、换不出 1 点建设点——庄园照旧。`);
          }
        }
        const levelAfter = manorLevelOf(state);
        if (levelAfter > levelBefore) batch25Notes.push(`🏡 庄园升级：家族庄园升至 ${levelAfter} 级——自这一世起，后代开局灵石 +${levelAfter * ATTRITION.manor.startStonesPerLevel}、在世修炼收益 +${levelAfter * ATTRITION.manor.cultivatePctPerLevel}%，惠及所有后代。`);
      }
      if (re.simulation && re.simulation.gains > 0) {
        const carried = Math.floor(re.simulation.gains * ATTRITION.simulation.carryPct / 100);
        if (carried > 0) {
          const gain = clampLifeCultGain(state, next, carried);
          next.cultivation += gain; next.totalCultivation += gain;
          batch25Notes.push(`🔮 推演成果带回：轮回结算时你推演了 ${re.simulation.runs} 次、模拟中积下 ${re.simulation.gains} 点修为感悟——推演终究隔着一层梦，带回的只有 ${ATTRITION.simulation.carryPct}%：修为 +${gain}${gain < carried ? `（本世修为上限钳制下实入 ${gain} 点）` : ""}${simCharged > 0 ? `（推演代价传承点 −${simCharged} 已扣）` : ""}。模拟里走通的路，现实里只算走过一成，这就是推演与亲历的分别。`);
        } else {
          batch25Notes.push(`🔮 推演成果带回：推演所得（${re.simulation.gains} 点）按 ${ATTRITION.simulation.carryPct}% 折算不足 1 点——这一回的推演，只当看了一场梦。`);
        }
      }
      // 第 26 批降生落定：U-112 星蕴折损（已点等级只留配置
      // keepPct、摘下的等级按 legacyDivisor 折传承点入新世
      // 余额——与修为一成同构：留一部分、余下不浪费）/ U-111
      // 星蕴镜像与延龄星寿元落定 / U-125 永久属性池镜像与防
      // 御气血落定 / U-126 副职传承（只留圈定一门的本世熟练
      // 度，其余三门清零）/ U-127 道经残卷定向（消耗一卷：
      // 四维直加 + 定向标示，或灵植品质标示）。播报收进
      // batch26Notes。
      const batch26Notes: string[] = [];
      {
        if (!state.permPool) state.permPool = { points: 0, might: 0, speed: 0, guard: 0, spirit: 0 };
        if (!state.starChart) state.starChart = { points: 0, nodes: {} };
        const allocatedBefore = starAllocatedTotal(state.starChart.nodes);
        if (allocatedBefore > 0) {
          const keep = Math.floor(allocatedBefore * ATTRITION.starChart.keepPct / 100);
          const removed = allocatedBefore - keep;
          if (removed > 0) {
            const cut = starRemoveLevels(state.starChart.nodes, removed);
            state.starChart.nodes = cut.nodes;
            const legacyGain = Math.floor(removed / ATTRITION.starChart.legacyDivisor);
            if (legacyGain > 0) next.legacyPoints += legacyGain;
            batch26Notes.push(`✨ 星蕴折损：上一世点亮的星蕴共 ${allocatedBefore} 级——轮回如修为一般只留一部分：留 ${keep} 级（${ATTRITION.starChart.keepPct}%），摘下的 ${removed} 级按每 ${ATTRITION.starChart.legacyDivisor} 级折 1 点传承点、折得 +${legacyGain} 已入这一世余额${cut.lifespanYears > 0 ? `；摘下的星里含延龄星、其 ${cut.lifespanYears} 年寿元加成随星而散（本世寿元按留存的星重新落定）` : ""}。星还是那些星，只是疏了一半——想补回来，下一世再点。`);
          } else {
            batch26Notes.push(`✨ 星蕴留存：上一世点亮的星蕴共 ${allocatedBefore} 级，按 ${ATTRITION.starChart.keepPct}% 留存折算后一级不摘——星少，轮回也摘无可摘，整幅星图原样随你过桥。`);
          }
        }
        next.starNodes = { ...state.starChart.nodes };
        const starLifeYears = starChartValue(next, "lifespanYears");
        if (starLifeYears > 0) {
          next.lifespan += starLifeYears;
          batch26Notes.push(`✨ 延龄星落定：留存的延龄星还亮着——这一世寿元上限 +${starLifeYears} 年（星蕴命通道，降生当刻落定）。`);
        }
        next.permAlloc = { might: state.permPool.might, speed: state.permPool.speed, guard: state.permPool.guard, spirit: state.permPool.spirit };
        const permTotal = state.permPool.might + state.permPool.speed + state.permPool.guard + state.permPool.spirit;
        if (state.permPool.guard > 0) {
          const hpAdd = state.permPool.guard * ATTRITION.permPool.guardHpPerPoint;
          next.maxHp += hpAdd; next.hp += hpAdd;
        }
        if (permTotal > 0) {
          batch26Notes.push(`🧬 永久属性池落定：历世攒下的属性点早已分好——力量 ${state.permPool.might}（斗法 +${state.permPool.might * ATTRITION.permPool.mightCombatPerPoint}）、速度 ${state.permPool.speed}（探索 +${state.permPool.speed * ATTRITION.permPool.speedExplorePerPoint}）、防御 ${state.permPool.guard}（气血上限 +${state.permPool.guard * ATTRITION.permPool.guardHpPerPoint}）、灵力 ${state.permPool.spirit}（修炼 +${state.permPool.spirit * ATTRITION.permPool.spiritCultPctPerPoint}%）随你降生生效。境界只留一成，属性点留全份——这是二轨并行的另一轨。`);
        }
        const inheritKind = re.craftInherit ?? "";
        if (inheritKind && CRAFT_SKILLS.kinds[inheritKind as keyof typeof CRAFT_SKILLS.kinds]) {
          const uses = c.craftUses?.[inheritKind] ?? 0;
          const label = CRAFT_SKILLS.kinds[inheritKind as keyof typeof CRAFT_SKILLS.kinds].label;
          if (uses > 0) {
            next.craftUses = { [inheritKind]: uses };
            batch26Notes.push(`🛠️ 副职传承落定：宗门传承槽里留下的，是上一世的「${label}」——本世使用 ${uses} 次、熟练度 Lv${craftLevelFor(c, inheritKind)} 全额随你过桥；其余各门按技艺全保留只保等级门槛（见技艺全保留落定）。槽位只有一个，留哪一门，是上一世的你替这一世做的决定。`);
          } else {
            batch26Notes.push(`🛠️ 副职传承落空：你圈定了传承「${label}」，可上一世这一门一次都没练过——无熟练度可传，槽位空着过桥；其余各门按技艺全保留只保等级门槛（见技艺全保留落定）。`);
          }
        }
        const scrollTarget = re.daoScrollChoice ?? "";
        if (scrollTarget) {
          if ((state.daoScrolls ?? 0) > 0) {
            state.daoScrolls -= 1;
            if (scrollTarget === "herb") {
              next.daoBlessing = { target: "herb", label: "灵植品质提升一档" };
              batch26Notes.push(`📜 道经残卷落定：你带走的一卷残卷在这一世化作对草木的领悟——灵植品质提升一档：本世灵田收获每块 +${ATTRITION.daoScroll.herbYieldBonus} 株、坊市售价 +${ATTRITION.daoScroll.herbSellBonusPct}%（残卷余 ${state.daoScrolls} 卷）。`);
            } else if (scrollTarget === "might" || scrollTarget === "sense" || scrollTarget === "fortune" || scrollTarget === "body") {
              const statKey = scrollTarget as "might" | "sense" | "fortune" | "body";
              next[statKey] += ATTRITION.daoScroll.statBonus;
              next.daoBlessing = { target: scrollTarget, label: `${ATTR_NAME[statKey] ?? scrollTarget} +${ATTRITION.daoScroll.statBonus}` };
              batch26Notes.push(`📜 道经残卷落定：你带走的一卷残卷在这一世化作定向的修持——${ATTR_NAME[statKey] ?? scrollTarget} +${ATTRITION.daoScroll.statBonus} 已入根骨（残卷余 ${state.daoScrolls} 卷）。一卷只提一项，提哪一项，是上一世的你替这一世选的。`);
            }
          } else {
            batch26Notes.push("📜 道经残卷落空：你指定了要带走一卷残卷，可手里一卷都没有了（结算期间已被用掉？）——定向提升无从落定，这一指定就此作罢。");
          }
        }
      }
      // 第 27 批落定段（排在第 26 批段之后）：U-128 转世形
      // 态落定（残魂神识加成入账、形态播报；继承再折与业力
      // 偏移已在构造处落定）、U-132 技艺全保留（清单四门的
      // 熟练度等级门槛次数并入新世 craftUses——与第 26 批
      // U-126 传承槽的全额次数取大：槽位带全额、清单保等
      // 级，两条通道分开记账）、U-130 梦中技艺转化（推演梦
      // 中练习按转化率折作真实次数、叠加在保留之上）、
      // U-131 劫力资粮入账（过每世上限钳制）。播报收进
      // batch27Notes。
      const batch27Notes: string[] = [];
      {
        if (re.soulForm === "demon") {
          batch27Notes.push(`😈 魔化形态落定：这一世，你以魔化之身睁眼——修为继承在常轨之上再按 ${ATTRITION.soulForm.demonInheritPct}% 折过（${inheritedBase} → ${inherited}）、业力偏移 ${ATTRITION.soulForm.demonKarmaOffset}（现 ${next.karma}）、入魔倾向自 ${ATTRITION.demon.formStartTendency} 起步、本世即魔化（斗法检定 +${ATTRITION.demon.embraceCombatBonus}）。魔道之世，杀伐是常态——这一世若再入魔而死，下一世仍是魔化形态。`);
        } else if (re.soulForm === "remnant") {
          next.sense += ATTRITION.soulForm.remnantSenseBonus;
          batch27Notes.push(`👻 残魂形态落定：这一世，你以残魂之身睁眼——修为继承在常轨之上再按 ${ATTRITION.soulForm.remnantInheritPct}% 折过（${inheritedBase} → ${inherited}）、神识 +${ATTRITION.soulForm.remnantSenseBonus}（残魂感应敏于常人）、修炼收益 ${ATTRITION.soulForm.remnantCultivatePct}%（残魂聚气难）。记忆仍是封的：你记得的只有「自己曾经散过一次」这件事本身。`);
        }
        const legacyParts: string[] = [];
        for (const kind of ATTRITION.craftLegacy.kinds) {
          const floorUses = craftLevelFloorUses(c, kind);
          if (floorUses <= 0) continue;
          const cur = next.craftUses[kind] ?? 0;
          if (floorUses > cur) {
            next.craftUses[kind] = floorUses;
            const label = CRAFT_SKILLS.kinds[kind].label;
            legacyParts.push(`「${label}」Lv${craftLevelFor(c, kind)}（保底 ${floorUses} 次）`);
          }
        }
        if (legacyParts.length > 0) {
          batch27Notes.push(`🛠️ 技艺全保留：修为只留一成，技艺不打折——上一世练成的${legacyParts.join("、")}原样随你过桥（等级门槛次数落定；超出门槛的零头进度不带，传承槽圈定的那一门则全额带走，见副职传承落定）。手艺是刻在魂上的东西，轮回磨不掉。`);
        }
        const dreamCraft = re.simulation?.dreamCraft ?? {};
        const dreamParts: string[] = [];
        for (const kind of ATTRITION.craftLegacy.kinds) {
          const dreamUses = dreamCraft[kind] ?? 0;
          if (dreamUses <= 0) continue;
          const converted = Math.floor(dreamUses * ATTRITION.dreamCraft.convertPct / 100);
          if (converted <= 0) continue;
          next.craftUses[kind] = (next.craftUses[kind] ?? 0) + converted;
          dreamParts.push(`「${CRAFT_SKILLS.kinds[kind].label}」梦中 ${dreamUses} 次 → 转化 ${converted} 次`);
        }
        if (dreamParts.length > 0) {
          batch27Notes.push(`🌙 梦中能力带回：轮回推演里那几场梦中历世，练的不只是修为——${dreamParts.join("、")}（转化率 ${ATTRITION.dreamCraft.convertPct}%）。梦里的手感隔着一层梦，醒来只剩一部分，可那一部分，是真的留在了手上。`);
        }
        if ((re.tribulationSalvage ?? 0) > 0) {
          const gain = clampLifeCultGain(state, next, re.tribulationSalvage);
          next.cultivation += gain;
          next.totalCultivation += gain;
          if (gain > 0) batch27Notes.push(`🌩️ 劫力资粮入账：上一世未耗的劫力折作的修行资粮到了——修为 +${gain}${gain < re.tribulationSalvage ? `（本世修为上限钳制：${re.tribulationSalvage} 点里实入 ${gain} 点）` : ""}。历过的劫，一笔一笔，都在这一世的修行里兑了现。`);
        }
      }
      // U-010：陨落者行囊余物（矿石/丹药/鱼饵）在新世落定之际
      // 整批存入村口土地庙——旧角色 c 的行囊至此才算交割完毕
      // （结算期的赎回/死前埋宝都已先行处置，庙里收的是余物）。
      const nodeDepositNote = depositNodeCache(state, c);
      // U-432：二档逝者身份的开局附带——起始灵石在新世 50 基
      // 数与天道馈赠之后叠加（同一灵石通道、不新造货币），凭
      // 据消耗在此落定；一档无主尸身无附带。
      if (corpseUse && corpseUse.tier === "identity" && corpseUse.bonusStones > 0) next.stones += corpseUse.bonusStones;
      // U-027：转世身职业附带落账——与借尸附带同一批降生通道
      // （起始灵石叠加在新世 50 基数与天道馈赠之后、丹药入囊、
      // 四维直加在命格/天赋落定之后）；附带内容以职业配置表为
      // 准（bodyProf），候选快照的 bonusText 只是同一口径的展示。
      if (body && bodyProf) {
        if (bodyProf.stones > 0) next.stones += bodyProf.stones;
        if (bodyProf.pill === "heal" || bodyProf.pill === "cult" || bodyProf.pill === "brk") next.pills[bodyProf.pill] += 1;
        if (bodyProf.attr === "might" || bodyProf.attr === "sense" || bodyProf.attr === "fortune" || bodyProf.attr === "body") next[bodyProf.attr] += bodyProf.attrAmount;
      }
      // #60：本世中途分配记录随轮回清零（上一世的中途点数不带入
      // 新世的可退额度；降生生效的 birthBoost 点数本就不在此列）。
      state.lifeAlloc = { might: 0, sense: 0, fortune: 0, body: 0 };
      state.character = next;
      // 第 59 批 U-552：轮回落定 = 结算成功——轮回前快照
      // 使命完成，就此清除（防丢档备份只在结算期存在）。
      state.preReincarnationSnapshot = null;
      // 第 25 批 U-108/U-118：庄园福荫落定（开局灵石按庄园等
      // 级拨付——庄园是先辈一砖一瓦建起来的，福荫自第二世起
      // 才谈得上）。
      applyManorBirthright(state, next);
      // 第 58 批降生落定：继承之路兑现（复核已在构造前做
      // 完，此处只入账）——U-030 血脉投胎：长嗣出册成「你」
      // （名册减员）、谱系代数落定、继承面按配置表入账
      // （随庄园等级的起始灵石/家族声望/名望起步值，叠在庄
      // 园福荫之后）；U-015 宗门成员继承：位阶/贡献/自建门
      // 派/门下弟子（除去成为「你」的那位）/宗门建设/未竟
      // 委托不断代原样过户；U-016 弟子继承家业：遗留灵石
      // 全数转移（不清零的唯一例外，计划原文「全数转移、
      // 不打折」）、家族声望过户、自建门派与门下弟子过户。
      // 三路都没选或复核落空时逐字不变（落空只记一笔说明）。
      if (inheritHeir && state.bloodline) {
        state.bloodline.descendants = state.bloodline.descendants.filter((d) => d.id !== inheritHeir.id);
        const manorLv = manorLevelOf(state);
        const stonesBonus = Math.min(BLOODLINE.inherit.stonesCap, manorLv * BLOODLINE.inherit.stonesPerManorLevel);
        if (stonesBonus > 0) next.stones += stonesBonus;
        if (BLOODLINE.inherit.familyRepStart > 0) next.familyRep = Math.max(next.familyRep ?? 0, BLOODLINE.inherit.familyRepStart);
        if (BLOODLINE.inherit.fameStart > 0) next.fame = Math.max(next.fame ?? 0, BLOODLINE.inherit.fameStart);
        next.bloodlineGeneration = inheritHeir.generation;
        next.inheritMode = "bloodline";
        pushLog(state, next.lifeNo, "birth", `🧬 血脉投胎落定：这一世，你生在自己血脉的门庭里——第 ${inheritHeir.generation} 代「${inheritHeir.name}」，资质「${discipleAptitudeById(inheritHeir.aptitudeId)?.name ?? inheritHeir.aptitudeId}」、特长${inheritHeir.specialty}，都是家里早知道的事。家族产业分你一份：起始灵石 +${stonesBonus}（随庄园 ${manorLv} 级、封顶 ${BLOODLINE.inherit.stonesCap}）、家族声望起步 ${BLOODLINE.inherit.familyRepStart}、名望起步 ${BLOODLINE.inherit.fameStart}。谱系还剩 ${state.bloodline.descendants.length} 位后人在册——香火要续，还得靠这一世再添新丁。`);
      } else if (inheritName && inheritModeWanted === "sect") {
        next.sectRankId = c.sectRankId;
        next.sectContrib = c.sectContrib;
        next.sectJoinedTotalMonths = c.sectJoinedTotalMonths;
        next.ownSect = c.ownSect;
        next.disciples = (c.disciples ?? []).filter((d) => d.name !== inheritName);
        if (heirCandidateOf(c)?.source === "门下首徒") next.apprentice = c.apprentice;
        next.grounds = c.grounds ?? {};
        next.facilities = c.facilities ?? {};
        next.commissions = c.commissions;
        next.inheritMode = "sect";
        pushLog(state, next.lifeNo, "birth", `🏯 宗门成员继承落定：这一世，你以「${inheritName}」的身份继续——宗门的人、地、物与未竟之事一样没散：位阶${c.sectRankId ? "照旧" : ""}、贡献 ${c.sectContrib} 原样过户${c.ownSect ? `、自建门派「${c.ownSect.name}」照旧运转` : ""}、门下弟子 ${next.disciples.length} 人照旧在册、未竟的委托照旧挂着。死的是一个人，宗门这条线，没断。`);
      } else if (inheritName && inheritModeWanted === "estate") {
        const estateStones = Math.max(0, c.stones);
        next.stones += estateStones;
        next.familyRep = c.familyRep ?? 0;
        next.ownSect = c.ownSect;
        next.disciples = (c.disciples ?? []).filter((d) => d.name !== inheritName);
        if (heirCandidateOf(c)?.source === "门下首徒") next.apprentice = c.apprentice;
        next.inheritMode = "estate";
        pushLog(state, next.lifeNo, "birth", `🏠 弟子继承家业落定：师父寿终，弟子「${inheritName}」接下全部家业——遗留灵石 ${estateStones} 全数转移、一分不打折（这是灵石不清零的唯一例外：不是轮回带走的，是继承过户的）、家族声望 ${next.familyRep} 过户${c.ownSect ? `、门派「${c.ownSect.name}」照旧` : ""}、门下 ${next.disciples.length} 人照旧。以继承者的名义，继续走下去。`);
      } else if (inheritModeWanted) {
        pushLog(state, next.lifeNo, "birth", "🎲 继承之路落空：结算时选定的继承人/后人到降生当刻已不在原处（名册或门下已有变动）——这一世照常随机出身，继承的念头就此作罢。");
      }
      // 第 44 批 U-319：轮回费用标价——借尸轮回明码标价
      // （配置 fee.reincarnationFee，源书三十枚）。遗留灵石
      // 已按 U-326 口径全数清零、无从扣起，费用落为向新世
      // 起始灵石收取（庄园福荫等开局入账之后），且以起始灵
      // 石为上限、绝不扣成负数——费用 30 不高于 U-302 开局
      // 保底可支撑的水平，不卡死开局（计划联动口径）。
      {
        const feeDue = MARKET_HALL.fee.reincarnationFee;
        const fee = Math.min(feeDue, Math.max(0, next.stones));
        if (fee > 0) {
          next.stones -= fee;
          pushLog(state, next.lifeNo, "birth", `🎫 轮回标价：借尸轮回明码标价 ${feeDue} 灵石——上一世的遗留灵石已按轮回规矩清零，这笔费用从这一世的起始灵石里扣 ${fee}（余 ${next.stones}）。价码不高、童叟无欺：U-302 的开局保底月月都有，断不至于卡死在这一世的门槛上。`);
        }
      }
      // 第 45 批 U-318：轮回跌落开局事件——上一世止步高境
      // （配置 minPrevRealmIdx 以上）时按配置概率掷定（只读
      // 快照种子：陨落世号 + rngSeq 快照，不取 rngForNext、
      // 不挤动全局序列）。掷中即跌落桥段：高位者睁眼已在凡
      // 尘——起始灵石（轮回标价与各路福荫入账之后）在坠落
      // 中散尽、从零赚起，落 fallOpen 标记；标记在身时凡人
      // 打工工钱翻倍（actions-craft2 mortalWork），头一份工
      // 钱到手即「站稳脚跟」清标记。以事件形式触发、非每
      // 世必出；与 U-113 跌落重修（修为恢复加成）不同：本
      // 项跌的是灵石与身份，修为继承与跌落重修口径一字未
      // 动。与 U-303 每世随机职业不同：本项是一次性桥段。
      {
        const fo = SUB_CURRENCIES.fallOpen;
        if (c.realmIdx >= fo.minPrevRealmIdx) {
          const fallRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "fall-open", state.rngSeq ?? 0));
          if (fallRng.chance(fo.chancePct / 100)) {
            const fromName = realmsFor(state.settings)[c.realmIdx]?.name ?? "";
            const lost = Math.max(0, next.stones);
            next.stones = 0;
            next.fallOpen = { fromRealmName: fromName };
            pushLog(state, next.lifeNo, "birth", `🍂 跌落开局：上一世你止步${fromName}境，何等高位——这一世睁开眼，却已坠落凡尘：天上的一场变故把你打回原形，护身的灵光散尽、随身的 ${lost} 灵石在坠落里不知所踪，醒来时正躺在凡村口的草垛上，衣衫褴褛、两手空空。没人知道你曾是谁，你也不必指望谁认你——从零赚起吧：凡人的营生还在（打工工钱翻倍，直到你挣下头一份工钱、在这一世站稳脚跟）。高位者跌回凡人，路要一步一步重新走。`);
          }
        }
      }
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
      // 第 36 批 U-217：死亡间隙随轮回落定关闭（间隙谈成的
      // 牵绊在 intervalCarry 里跨世保留、不在此清）。
      state.deathInterval = null;
      // U-576：新一世开局重新洗一副事件牌堆（上一世的牌堆不跨世）。
      // U-490：新世凡人职业在洗牌之前掷定（每世随机、与前世无关）。
      next.mortalJobId = rollMortalJobId(state);
      { const job = mortalJobById(next.mortalJobId); if (job) pushLog(state, next.lifeNo, "birth", `🧑‍🌾 这一世投身凡尘，先操一份营生：${job.name}——${job.blurb}（打工在凡村/坊市的营生区，每月一次，工钱 ${job.wage} 灵石。）`); }
      next.eventDeck = shuffledEventDeck(state);
      // U-388：新一世开局即贴满委托板（板面补齐口径见 state.ts）。
      ensureCommissionBoard(state);
      // U-389：新一世开局即挂满限时帖（上一世的帖不跨世带入）。
      ensureTimedBoard(state);
      // U-390：新一世开局即刷出降生之月的第一批日常委托（上一世的
      // 日常委托不跨世带入，首次刷新不留痕）。
      ensureDailyBoard(state);
      // 第 19 批 U-059：本世任务清单随轮回重新掷定（上一世的清
      // 单已在结算时核对发奖，不跨世带入）。
      next.lifeTasks = rollLifeTasks(state);
      pushLog(state, next.lifeNo, "birth", `📋 本世任务清单：这一世要做的事已经列好了——${next.lifeTasks.map((t) => t.label).join("；")}。做完几条、轮回结算时按完成度发奖（清单在角色页常驻可查）。`);
      // 第 20 批 U-078：失忆开局——记忆封印的新世醒来时不记得
      // 前世，记忆碎片的收集进度即记忆恢复进度（与前世之谜主
      // 线同账）；恢复阶段与文案在角色页「记忆恢复」卡常驻。
      if (next.sealedMemory) {
        const rec = memoryRecoveryStageFor(state.mainline.shards);
        pushLog(state, next.lifeNo, "birth", `🌫️ 失忆开局：这一世醒来时，前世种种尽数沉在雾里（记忆恢复 · ${rec.stage.label}：已集碎片 ${state.mainline.shards}/${MAINLINE_TOTAL_SHARDS}）——重新修炼、集起碎片，就是把那个「曾经的我」一寸寸找回来的路。`);
      }
      // 第 20 批 U-097：前世感悟播报（记忆保留成功才有，见上
      // 方落定段）——下一次突破难度 −配置量，只降一次。
      if (memoryKept) {
        pushLog(state, next.lifeNo, "birth", `💡 前世感悟：上一世的记忆清晰留存，临关窍处的体悟也带了过来——本世下一次突破，难度 −${REVIVAL_PATHS.pastInsightBreakDcDown}（只降这一次，掷骰后感悟散去）。`);
      }
      applyCultivationLevels(state);
      pushLog(state, next.lifeNo, "birth",
        `第${next.lifeNo}世开启：${next.name}（${next.origin}，${next.rootName}${destiny ? `，命格「${destiny.name}」` : ""}）。本世评级 ${re.grade}，得传承点 ${re.legacyEarned}（#54 明细：境界点 ${re.legacyRealmPoints} + 阶段点 ${re.legacyStagePoints} + 评级加成 ${re.legacyGradePoints}${re.legacyArtifactBonus > 0 ? ` + 法宝加成 ${re.legacyArtifactBonus}（「${re.legacyArtifactName}」）` : ""}）${keptCost > 0 ? `，赎回保留支出 −${keptCost}` : ""}${carryRefund > 0 ? `，带走被无灵根拦截、赎回价退还 +${carryRefund}` : ""}${mainlineBonusNote}（余 ${next.legacyPoints}）。${fullMemoryUsed ? `🌕 全记忆改判：${re.memoryNote}——但你用掉了一次全记忆机会（余 ${state.fullMemoryChances} 次），这一世的记忆完整保留，不按判定封印。` : re.memoryNote}保留：${keptNames.join("、") || "无"}${re.artifactShattered && artifactKeep ? "（走火入魔魂飞魄散，赎回的法宝已碎裂）" : ""}；继承修为 ${inherited} 点${inheritRate > 0 ? `（前世总修为打折，只留${Math.round(inheritRate * 100)}%）` : ""}，今生起点 ${realmText(next, state.settings)}。`);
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
      // U-027：转世身的降生播报——选了哪位候选、出身/职业/特
      // 质如何落定、附带几何，逐项可对账；选了借尸时转世身被
      // 借尸压过（body 为 null），在此另记作废一行明示。
      if (body) {
        const talName = TALENTS.find((t) => t.id === body.talentId)?.name ?? "";
        pushLog(state, next.lifeNo, "birth", `🧬 转世身：这一世你选定的转世身是「${body.origin} · ${body.title}」——${body.desc}职业附带：${body.bonusText}，已入账；特质天赋${talName ? `「${talName}」` : ""}随身（天赋总数仍受上限 3 约束）。出身按转世身落定（不再走降生抽选的出身项），命格、灵根仍按降生抽选。`);
      } else if (corpseUse && re.chosenBodyIdx !== null && re.chosenBodyIdx !== undefined) {
        pushLog(state, next.lifeNo, "birth", `🧬 转世身未生效：这一世你选了借尸转生——借尸与转世身互斥，借尸优先，选定的转世身就此作罢，下一世的出身与职业归凭据落定。`);
      }
      // U-049：结算词条的降生播报（选了才记：带走哪条词条、
      // 与天赋上限的关系）。
      if (re.boonTalentId && (re.boonChoices ?? []).some((b) => b.id === re.boonTalentId)) {
        const boon = (re.boonChoices ?? []).find((b) => b.id === re.boonTalentId);
        pushLog(state, next.lifeNo, "birth", `🎟️ 结算词条：上一世结算开出的词条三选一，你带走了「${boon?.name ?? re.boonTalentId}」——${boon?.desc ?? ""}（已并入本世天赋，天赋总数仍受上限 3 约束，超出时替换最旧。）`);
      }
      // 第 15 批降生播报：U-031 评分天赋 / U-034 固定天赋 /
      // U-035 固化命格 / U-040 道果灵根提升——落定了才记，逐项
      // 可对账。
      if (re.scoreTalentId && (re.scoreTalentChoices ?? []).some((b) => b.id === re.scoreTalentId)) {
        const st = (re.scoreTalentChoices ?? []).find((b) => b.id === re.scoreTalentId);
        pushLog(state, next.lifeNo, "birth", `🏅 结算评分选天赋：上一世评级 ${re.grade} 开出的评分池里，你选定了「${st?.name ?? re.scoreTalentId}」——${st?.desc ?? ""}（已并入本世天赋，天赋总数仍受上限 3 约束。）`);
      }
      if ((state.fixedTalentId ?? "") && next.talentIds.includes(state.fixedTalentId) && focus !== "cultivation" && focus !== "artifact") {
        const ft = TALENTS.find((t) => t.id === state.fixedTalentId);
        pushLog(state, next.lifeNo, "birth", `📌 固定天赋：成就固定的「${ft?.name ?? state.fixedTalentId}」这一世照旧随身——固定项不随轮回重抽，每世必带（占天赋上限 3 的一格）。`);
      }
      if (solidifiedDestinyId && destiny) {
        pushLog(state, next.lifeNo, "birth", `🪷 道果固化命格：一证永证——命格按固化的「${destiny.name}」落定，不再另掷（赎回道体时以赎回为准）。`);
      }
      if (rootBoostedFrom) {
        pushLog(state, next.lifeNo, "birth", `🌸 道果·灵根提升：轮回青莲道果生效——本世灵根自「${rootBoostedFrom}」提升一档，落定为「${birthRoot.name}」。`);
      }
      // U-029：天赋取舍的降生播报（干预过才记：带走哪几项、
      // 清除了哪几项，账目可对）。
      if (re.talentKeepIds) {
        const keptNames = nextTalents.map((id) => TALENTS.find((t) => t.id === id)?.name ?? id);
        const dropped = [...c.talentIds, ...draw.talentChoices.map((t) => t.id)].filter((id, i, arr) => arr.indexOf(id) === i && !nextTalents.includes(id)).map((id) => TALENTS.find((t) => t.id === id)?.name ?? id);
        pushLog(state, next.lifeNo, "birth", `⚖️ 天赋取舍：按你在结算时圈定的名单带走天赋 ${nextTalents.length} 项${keptNames.length > 0 ? `（${keptNames.join("、")}）` : ""}${dropped.length > 0 ? `；未圈定的 ${dropped.join("、")} 就此清除、不入本世` : ""}。上限 3 项的规矩不变。`);
      }
      // U-427：非人世的降生标示——形态、来历与本世倾斜在开局
      // 即明示（角色页另有常驻标示）；形态只管本世，九境/突破/
      // 轮回结算与人形世无异，死后下一世重新掷形态。
      if (nextForm && !nextRace) {
        pushLog(state, next.lifeNo, "birth",
          `🐾 非人转世：这一世，你托生为「${nextForm.name}」。${nextForm.desc}本世倾斜：${nextForm.tiltText}。形态只管这一世——探索时还会遇上只属于${nextForm.name}的际遇；这一世终了，照常轮回，下一世重新掷形态（多半仍是人形）。`);
      }
      // 第 65 批 U-361：妖兽开局的降生标示——种族、境界对
      // 照与斗法修正在开局即明示（角色页与江湖外篇面板另
      // 有常驻标示）；种族只管本世，死后下一世重新掷（多
      // 半仍是人族，默认凡人开局不变，D-3 口径）。
      if (nextRace) {
        pushLog(state, next.lifeNo, "birth",
          `🐯 妖兽开局：轮回的岔路上，你这一世托生为「${nextRace.name}」——${nextRace.desc}妖修自有境界对照（${nextRace.realmTitles.join(" → ")}），斗法修正 ${nextRace.fightBonus >= 0 ? "+" : ""}${nextRace.fightBonus}、寿元按 ${nextRace.lifespanPct}% 计。这是稀有分支，不是常态：下一世多半还是人族（U-361）。`);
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
      // 第 14 批播报：转世特质 / 家传图鉴永久被动 / 土地庙寄存。
      pushLog(state, next.lifeNo, "birth", traitNote);
      if (lineageNote) pushLog(state, next.lifeNo, "birth", lineageNote);
      if (clanRelicNote) pushLog(state, next.lifeNo, "birth", clanRelicNote);
      if (nodeDepositNote) pushLog(state, next.lifeNo, "treasure", `🏯 固定节点寄存：${nodeDepositNote}`);
      // 第 16 批播报：因果/审判/功德机缘/秘宝/打包的降生落定。
      for (const n of batch16Notes) pushLog(state, next.lifeNo, "birth", n);
      // 第 17 批播报：perk/金手指/存活折算/勾名/掉落保留的降生落定。
      for (const n of batch17Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch21Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch22Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch23Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch24Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch25Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch26Notes) pushLog(state, next.lifeNo, "birth", n);
      for (const n of batch27Notes) pushLog(state, next.lifeNo, "birth", n);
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
      // U-051：入门带走的降生播报——价已扣、起点明示（第一层
      // 从头练，与赎回的重学待遇区分）。
      if (entryCostCharged > 0 && entryCand) {
        pushLog(state, next.lifeNo, "birth", `📘 传承点入门：上一世结算时你花 ${entryCostCharged} 传承点替这一世买下了《${entryCand.name}》的入门资格——免去找残页、重练入门的门槛，本世开局即修习中；但买的只是入门：自第 1 层、0 点从头练，无前世参悟加成，功法本身仍须这一世修炼提升。`);
      }
      // U-048：道体赎回的降生播报——命格按赎回落定，未走抽选。
      if (destinyKeep && destiny) {
        pushLog(state, next.lifeNo, "birth", `🧬 道体随魂：上一世的道体命格「${destiny.name}」在结算时以传承点赎回——这一世的命格就按它落定（不再走降生抽选的命格项），出身、灵根、天赋仍按抽选。`);
      }
      // U-065：三选一抉择的降生播报——带了哪一条、舍了哪两条，
      // 逐项写明（未抉择时不记此行，流程与改前逐字一致）。
      if (focus) {
        const focusName = focus === "talent" ? "根骨天赋" : focus === "cultivation" ? "修为境界" : "法宝灵宠";
        const dropped: string[] = [];
        if (focus !== "cultivation") dropped.push(`修为不继承（本可继承 ${Math.floor(c.totalCultivation * inheritRate)} 点）`);
        if (focus !== "talent") dropped.push("天赋一概不带");
        if (focus !== "artifact") dropped.push(artifactKeep ? "法宝赎回不生效（价已退还）" : "法宝不带");
        if (focus === "artifact" && artifactKeep) dropped.push("法宝免价带走");
        pushLog(state, next.lifeNo, "birth", `⚖️ 三选一继承：你在结算时抉择只带「${focusName}」这一条过桥——${dropped.join("；")}。其余两条就此留在上一世，这是抉择的价钱。`);
      }
      // U-056：新一世遗憾清单的降生播报——清单在角色页可查，
      // 本世了结几项，轮回结算时按完成度给传承点/碎片奖励。
      if (nextRegrets.length > 0) {
        pushLog(state, next.lifeNo, "birth", `📋 前世遗憾清单：上一世留给你 ${nextRegrets.length} 桩未竟之事——${nextRegrets.map((r) => r.label).join("；")}。这一世逐项了结，轮回结算时按完成度给传承点/记忆碎片奖励（清单在角色页可查）。`);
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
      // 第 68 批收官降生落定：U-003 营地开局加成 / U-327
      // 资粮包兑现 / U-028 天道修饰器掷定 / U-209 圣地复
      // 兴按世结算——各账为空或未达门槛时逐字不变（见
      // state.applyFinaleBirth）。
      applyFinaleBirth(state, c, next);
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
