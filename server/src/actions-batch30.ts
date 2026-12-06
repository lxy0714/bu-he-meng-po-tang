// 轮回修仙跑团 — 第 30 批动作：宗门大战与流派一簇——宗派
// 大赛（U-155）、七脉会武（U-156）、宗门战（U-157）、仙魔
// 大战（U-158）、入宗选流派（U-159）、宗门传功（U-163，
// 兼 U-160 门派专属功法池的学法入口）。数值全在配置表
// content/sect-estate.json 的 wars 节、content/sect-schools
// .json 与 sect-archive.json 的路线字段。守卫与既有动作同
// 口径：无在世角色 / 有待决事件 / 资格不合时只记提示、状态
// 不动。会战类动作耗行动点走既有「fight」档、耗时走
// advanceActionMonths("fight")；判定走既有 Q34 斗法链
// rollCheck（COMBAT_CHECK 属性 + fateCheckBonus combat 通
// 道（含 U-159 流派加成）+ 小队加成），不改 d150 阈值。新
// 种子 key 四个（sect-grand / sect-branch / sect-war / sect-
// demonwar），只在本文件新动作里取号，不挤动任何既有流程
// 的种子序列。宗门声望（sectPrestige）本世制：起步查配置
// prestigeBase、封顶 prestigeCap，单次涨落受配置约束（一
// 次大战定不了胜负）。

import { defineAction, z } from "@hatch/space-sdk";
import { COMBAT_CHECK } from "./checks";
import {
SECT_ARCHIVE, SECT_ESTATE, TECHNIQUES, schoolById, sectRankById, teachMinRealmFor, techById,
} from "./data";
import {
activeSquadOf, advanceActionMonths, aspirationSchoolDefOf, checkDeath, emptySectEvents,
fateCheckBonus, loadState, notePendingEventBlock, pushLog, realmsFor, recordTechniqueLearned, rngForNext,
rollCheck, saveState, schoolDefOf, sectTeachCostFor, spendActionPoints, squadCombatBonusOf,
techniqueBlockedByNoRoot, techniqueBlockedByOrigin, techniqueBlockedBySchool,
type Character, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function ensureFields(c: Character) {
  if (!c.squad) c.squad = [];
  if (!c.discipleInjuries) c.discipleInjuries = {};
  if (!c.sectEvents) c.sectEvents = emptySectEvents();
  const ev = c.sectEvents;
  const dflt = emptySectEvents();
  if (ev.lastGrandYear === undefined) ev.lastGrandYear = dflt.lastGrandYear;
  if (ev.branchId === undefined) ev.branchId = dflt.branchId;
  if (!ev.branchPrestige) ev.branchPrestige = {};
  if (ev.lastBranchYear === undefined) ev.lastBranchYear = dflt.lastBranchYear;
  if (!ev.lastWarYears) ev.lastWarYears = {};
  if (ev.sectPrestige === undefined) ev.sectPrestige = dflt.sectPrestige;
  if (ev.demonWarOutcome === undefined) ev.demonWarOutcome = dflt.demonWarOutcome;
  if (ev.demonWarYear === undefined) ev.demonWarYear = dflt.demonWarYear;
  if (c.sectSchoolId === undefined) c.sectSchoolId = "";
}

/** 会战通用前置：须已入宗门且人在青云山门。返回 false 时已记提示。 */
function atSectWithRank(state: GameState, c: Character, label: string): boolean {
  if (!c.sectRankId) {
    hint(state, c.lifeNo, `${label}：这是宗门内的事——先去青云山门拜入青云宗，才有资格参加。`);
    return false;
  }
  if (c.locationId !== "sect") {
    hint(state, c.lifeNo, `${label}：会事在青云山门办——先启程前往青云山门。`);
    return false;
  }
  return true;
}

/** 一场会战斗法判定（Q34 斗法链：主角战力 + 流派加成 + 小队加成，分开计）。 */
function warRoll(state: GameState, c: Character, dc: number, extraBonus = 0) {
  return rollCheck(state, c, COMBAT_CHECK.attr, dc, fateCheckBonus(c, "combat") + squadCombatBonusOf(c) + extraBonus, [], "normal", { system: "combat" });
}

/** 宗门声望结算：钳在 [0, 配置封顶] 内，返回实际落定的新值。 */
function shiftPrestige(c: Character, delta: number): number {
  const cap = SECT_ESTATE.wars.sectWar.prestigeCap;
  const ev = c.sectEvents;
  ev.sectPrestige = Math.max(0, Math.min(cap, (ev.sectPrestige ?? SECT_ESTATE.wars.sectWar.prestigeBase) + delta));
  return ev.sectPrestige;
}

/** 会战败北：随队出战弟子一同挂伤（与 resolveFight 同口径，挂伤在耗时推进之前落定）。 */
function injureSquadOnDefeat(state: GameState, c: Character) {
  const hurt = activeSquadOf(c);
  if (!hurt.length) return;
  if (!c.discipleInjuries) c.discipleInjuries = {};
  for (const d of hurt) c.discipleInjuries[d.id] = c.totalMonths + SECT_ESTATE.squad.injuryMonths;
  pushLog(state, c.lifeNo, "sect", `👥 小队伤损：${hurt.map((d) => d.name).join("、")}随你出战，这一败也都挂了伤——需休养 ${SECT_ESTATE.squad.injuryMonths} 个月（伤愈前不能助战、也不长修为）。`);
}

/** 名次发奖（大赛/会武共用）：夺魁传功走与宗门大比同一学法口径。 */
function grantTechniquePrize(state: GameState, c: Character, fallbackStones: number): string {
  if (!c.techniqueId) {
    const learnable = TECHNIQUES.filter((t) => !state.knowledgeCodex?.[t.id] && !techniqueBlockedByNoRoot(c, t) && !techniqueBlockedByOrigin(c, t) && !techniqueBlockedBySchool(c, t));
    const t = learnable[0];
    if (t) {
      c.techniqueId = t.id;
      recordTechniqueLearned(state, c, t.id);
      return `魁首之赏另有一门功法：长老当场传你《${t.name}》，并录入知识图鉴。`;
    }
  }
  c.stones += fallbackStones;
  return `魁首功法赏${c.techniqueId ? "因你已在修习功法" : "无可传之法"}，折作灵石 +${fallbackStones}。`;
}

export const batch30Actions = {

  sectWar: defineAction({
    description: "宗门大战与流派（第 30 批）：grandMeet 宗派大赛（U-155：三年一届、多宗门联合、四轮跨宗斗法按胜场排名次，优胜得大量声望贡献与灵石、魁首另得功法，败者按胜场给参与奖）；branchPick 选定本世所属分脉（U-156 前置：青云七脉选一、本世锁定）；branchMeet 七脉会武（U-156：两年一届、三轮分峰对阵，优胜为本脉争声望并得个人奖励，名次入编年史）；sectWar 宗门战（U-157：组队屠魔两年一开 / 异界入侵三年一开，率小队与同门集体斗法，胜负涨落宗门声望——封顶有度、一次大战定不了胜负，败北随队弟子受伤）；demonWar 仙魔大战（U-158：元婴后每世至多一次的剧情大战，五轮率弟子对阵，胜负大幅涨落宗门声望，余威/余创影响其后宗门战难度）；schoolPick 入宗选流派（U-159：剑/魔/体/法四选一、本世锁定，决定可学功法池与判定加成方向）；sectTeach 宗门传功（U-163：按境界逐级解锁功法——品阶定解锁境界与贡献价；可学 = 本流派功法池 ∪ 青云专属功法池（U-160），未达境界的功法不可学）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["grandMeet", "branchPick", "branchMeet", "sectWar", "demonWar", "schoolPick", "sectTeach"]),
      branchId: z.string().min(1).max(40).optional(),
      modeId: z.string().min(1).max(40).optional(),
      schoolId: z.string().min(1).max(40).optional(),
      techniqueId: z.string().min(1).max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      const ev = c.sectEvents;
      const wars = SECT_ESTATE.wars;

      if (args.kind === "schoolPick") {
        if (!atSectWithRank(state, c, "🧭 选流派")) { await saveState(ctx, state); return toResponse(state); }
        const def = args.schoolId ? schoolById(args.schoolId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🧭 选流派：没有这一派——剑修 / 魔修 / 体修 / 法修四派，在流派区里照着点。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.sectSchoolId) {
          hint(state, c.lifeNo, `🧭 选流派：你这一世已经选了「${schoolDefOf(c)?.name ?? c.sectSchoolId}」——流派选定后本世不可改换（改换须先叛出宗门）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // 第 31 批 U-161：开局立了宗门志向的，流派打法在开
        // 局即已定——入宗选派只能选志向所定的那一派。
        const aspSchool = aspirationSchoolDefOf(c);
        if (aspSchool && aspSchool.id !== def.id) {
          hint(state, c.lifeNo, `🧭 选流派：你开局立的宗门志向已把这一世的打法定为「${aspSchool.name}」——选派只能选这一派（志向在开局即定、本世锁定）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.sectSchoolId = def.id;
        pushLog(state, c.lifeNo, "sect", `🧭 入宗选流派：你在传功长老面前立下道途——这一世走「${def.name}」一脉。${def.desc}本派功法池自此对你开放（他派功法本世学不了），流派选定、本世锁定。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "sectTeach") {
        if (!atSectWithRank(state, c, "📜 宗门传功")) { await saveState(ctx, state); return toResponse(state); }
        const tech = args.techniqueId ? techById(args.techniqueId) : undefined;
        if (!tech) {
          hint(state, c.lifeNo, "📜 宗门传功：藏经阁里没有这门功法——可传的都在传功区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        const inSchoolPool = !!c.sectSchoolId && (schoolById(c.sectSchoolId)?.techniqueIds.includes(tech.id) ?? false);
        const inSectPool = SECT_ARCHIVE.routeTechniqueIds.includes(tech.id);
        if (!inSchoolPool && !inSectPool) {
          hint(state, c.lifeNo, c.sectSchoolId
            ? `📜 宗门传功：《${tech.name}》不在你这一世的可学之列——传功只授本流派（「${schoolDefOf(c)?.name ?? ""}」）功法与青云专属功法（${SECT_ARCHIVE.techniqueNames.join("、")}）。`
            : `📜 宗门传功：《${tech.name}》不在传功之列——未选流派时，传功只授青云专属功法（${SECT_ARCHIVE.techniqueNames.join("、")}）；选定流派后，本派功法池一并开放。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const minRealm = teachMinRealmFor(tech.grade);
        if (c.realmIdx < minRealm) {
          hint(state, c.lifeNo, `📜 宗门传功：《${tech.name}》是${tech.grade}阶功法，须达${realmsFor(state.settings)[minRealm]?.name ?? ""}境才解锁传功——宗门功法按境界逐级解锁，未达境界不可学（你的境界还差着）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (techniqueBlockedByNoRoot(c, tech)) {
          hint(state, c.lifeNo, `📜 宗门传功：《${tech.name}》是引气类功法——无灵根，无法引气，这门功法你学不了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (techniqueBlockedByOrigin(c, tech)) {
          hint(state, c.lifeNo, `📜 宗门传功：《${tech.name}》不在你这一世出身的功法池里，来路不同、学不到它。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.techniqueId === tech.id) {
          hint(state, c.lifeNo, `📜 宗门传功：你正在修习《${tech.name}》——不用再传一遍。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.techniqueId) {
          hint(state, c.lifeNo, `📜 宗门传功：你已在修习功法（功法槽只容一门）——传功学新法须等功法槽空出来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = sectTeachCostFor(c, tech.grade);
        if (c.sectContrib < cost) {
          hint(state, c.lifeNo, `📜 宗门传功：《${tech.name}》（${tech.grade}阶）传功需宗门贡献 ${cost}，你现有 ${c.sectContrib}——先攒够贡献再来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.sectContrib -= cost;
        c.techniqueId = tech.id;
        const learnInfo = recordTechniqueLearned(state, c, tech.id);
        pushLog(state, c.lifeNo, "sect", `📜 宗门传功：传功长老按你的境界与${inSchoolPool ? "流派" : "门派专属"}之列，将《${tech.name}》（${tech.grade}阶）授予你，宗门贡献 −${cost}${(sectRankById(c.sectRankId)?.teachDiscountPct ?? 0) > 0 ? `（位阶特权：传功价打了 ${100 - (sectRankById(c.sectRankId)?.teachDiscountPct ?? 0)} 折）` : ""}${learnInfo.relearned ? `——此功法已载于知识图鉴，前世参悟犹在：本世自${learnInfo.startPoints} 点起步、增长 +${learnInfo.gainBonusPct}%` : "，并录入知识图鉴"}。宗门功法按境界逐级解锁：境界越高，能学的越深。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "grandMeet") {
        if (!atSectWithRank(state, c, "🏯 宗派大赛")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = wars.grandMeet;
        if ((c.actionYear - 1) % cfg.cycleYears !== 0) {
          const nextIn = cfg.cycleYears - ((c.actionYear - 1) % cfg.cycleYears);
          hint(state, c.lifeNo, `🏯 宗派大赛：宗派大赛 ${cfg.cycleYears} 年一届——今年不是大赛之年（下一届在 ${nextIn} 年后）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastGrandYear === c.actionYear) {
          hint(state, c.lifeNo, "🏯 宗派大赛：这一届宗派大赛你已经参加过了——下一届再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const nameRng = rngForNext(state, "sect-grand");
        const pool = SECT_ESTATE.disciples;
        let wins = 0;
        const lines: string[] = [];
        for (let r = 0; r < cfg.rounds; r++) {
          const rivalSect = cfg.rivalSects[r % cfg.rivalSects.length]!;
          const foeName = `${nameRng.item(pool.surnames)}${nameRng.item(pool.givenNames)}`;
          const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx + cfg.dcPerRound * r;
          const roll = warRoll(state, c, dc);
          if (roll.success) wins++;
          lines.push(`第 ${r + 1} 轮对${rivalSect}的${foeName}（难度 ${dc}）：${roll.success ? "胜" : "负"}`);
        }
        const placement = cfg.placements.find((p) => wins >= p.minWins) ?? cfg.placements[cfg.placements.length - 1]!;
        ev.lastGrandYear = c.actionYear;
        c.stones += placement.stones;
        c.sectContrib += placement.contrib;
        let techNote = "";
        if (placement.technique) techNote = grantTechniquePrize(state, c, cfg.techniqueFallbackStones);
        advanceActionMonths(state, "fight");
        pushLog(state, c.lifeNo, "sect", `🏯 宗派大赛（${cfg.cycleYears} 年一届 · 多宗门联合）：${lines.join("；")}——${wins} 胜，名次「${placement.name}」：灵石 +${placement.stones}、声望贡献 +${placement.contrib}。${techNote}你这一战是替青云宗出战——胜场扬名，诸宗都记下了青云的名号（大赛名次已写入本世编年史）。`);
        checkDeath(state, "宗派大赛后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "branchPick") {
        if (!atSectWithRank(state, c, "🌿 选分脉")) { await saveState(ctx, state); return toResponse(state); }
        const def = wars.branchMeet.branches.find((b) => b.id === args.branchId);
        if (!def) {
          hint(state, c.lifeNo, "🌿 选分脉：青云没有这一脉——七脉都在会武区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.branchId) {
          const cur = wars.branchMeet.branches.find((b) => b.id === ev.branchId);
          hint(state, c.lifeNo, `🌿 选分脉：你这一世已归「${cur?.name ?? ev.branchId}」一脉——分脉选定后本世锁定（改换须走叛出）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        ev.branchId = def.id;
        pushLog(state, c.lifeNo, "sect", `🌿 分脉归属：你拜入青云「${def.name}」一脉——往后七脉会武，你替本脉出战，胜场为本脉争声望（分脉本世锁定）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "branchMeet") {
        if (!atSectWithRank(state, c, "🌿 七脉会武")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = wars.branchMeet;
        const myBranch = cfg.branches.find((b) => b.id === ev.branchId);
        if (!myBranch) {
          hint(state, c.lifeNo, "🌿 七脉会武：会武按分峰对阵——你还没有分脉归属，先在会武区选定一脉（七脉选一、本世锁定）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.actionYear - 1) % cfg.cycleYears !== 0) {
          const nextIn = cfg.cycleYears - ((c.actionYear - 1) % cfg.cycleYears);
          hint(state, c.lifeNo, `🌿 七脉会武：七脉会武 ${cfg.cycleYears} 年一届——今年不是会武之年（下一届在 ${nextIn} 年后）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastBranchYear === c.actionYear) {
          hint(state, c.lifeNo, "🌿 七脉会武：这一届会武你已经参加过了——下一届再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const nameRng = rngForNext(state, "sect-branch");
        const pool = SECT_ESTATE.disciples;
        const others = cfg.branches.filter((b) => b.id !== myBranch.id);
        let wins = 0;
        const lines: string[] = [];
        for (let r = 0; r < cfg.rounds; r++) {
          const foeBranch = others[r % others.length]!;
          const foeName = `${nameRng.item(pool.surnames)}${nameRng.item(pool.givenNames)}`;
          const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx + cfg.dcPerRound * r;
          const roll = warRoll(state, c, dc);
          if (roll.success) wins++;
          lines.push(`第 ${r + 1} 轮对${foeBranch.name}的${foeName}（难度 ${dc}）：${roll.success ? "胜" : "负"}`);
        }
        const placement = cfg.placements.find((p) => wins >= p.minWins) ?? cfg.placements[cfg.placements.length - 1]!;
        const prestige = cfg.prestigeByWins[wins] ?? 0;
        ev.lastBranchYear = c.actionYear;
        ev.branchPrestige[myBranch.id] = (ev.branchPrestige[myBranch.id] ?? 0) + prestige;
        c.stones += placement.stones;
        c.sectContrib += placement.contrib;
        advanceActionMonths(state, "fight");
        pushLog(state, c.lifeNo, "sect", `🌿 七脉会武（${cfg.cycleYears} 年一届）：你替「${myBranch.name}」出战——${lines.join("；")}——${wins} 胜，名次「${placement.name}」：灵石 +${placement.stones}、宗门贡献 +${placement.contrib}，为本脉争得声望 +${prestige}（「${myBranch.name}」本世声望 ${ev.branchPrestige[myBranch.id]}）。会武名次已写入本世编年史。`);
        checkDeath(state, "七脉会武后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "sectWar") {
        if (!atSectWithRank(state, c, "⚔️ 宗门战")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = wars.sectWar;
        const mode = cfg.modes.find((m) => m.id === args.modeId);
        if (!mode) {
          hint(state, c.lifeNo, "⚔️ 宗门战：没有这一场宗门战——组队屠魔与异界入侵都在会战区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.actionYear - 1) % mode.cycleYears !== 0) {
          const nextIn = mode.cycleYears - ((c.actionYear - 1) % mode.cycleYears);
          hint(state, c.lifeNo, `⚔️ 宗门战 · ${mode.name}：这一战 ${mode.cycleYears} 年一开——今年战事未启（下一场在 ${nextIn} 年后）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastWarYears[mode.id] === c.actionYear) {
          hint(state, c.lifeNo, `⚔️ 宗门战 · ${mode.name}：这一场你已经参战过了——下一场再来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        // 集体斗法：小队加成之外，门下弟子按人数折算集体战
        // 力（封顶）——宗门战打的是整个宗门的合力。
        const collective = Math.min(cfg.discipleBonusCap, (c.disciples ?? []).length * cfg.discipleBonusPer);
        // U-158 余威/余创：仙魔大战的结果影响其后宗门战难度。
        const dcShift = ev.demonWarOutcome === "win" ? -wars.demonWar.warDcShift : ev.demonWarOutcome === "lose" ? wars.demonWar.warDcShift : 0;
        const dc = mode.dcBase + mode.dcPerRealm * c.realmIdx + dcShift;
        const roll = warRoll(state, c, dc, collective);
        ev.lastWarYears[mode.id] = c.actionYear;
        if (!roll.success) injureSquadOnDefeat(state, c);
        advanceActionMonths(state, "fight");
        if (roll.success) {
          // U-160 门派路线·掉落倾向：会战缴获同走档案口径放大。
          const stones = Math.floor(mode.winStones * (1 + SECT_ARCHIVE.routeDropStonesPct / 100));
          c.stones += stones;
          c.sectContrib += mode.winContrib;
          const now = shiftPrestige(c, mode.winPrestige);
          pushLog(state, c.lifeNo, "sect", `⚔️ 宗门战 · ${mode.name}：你率小队与同门结阵迎敌（集体战力加成 +${collective + squadCombatBonusOf(c)}，判定明细：${roll.detail.text}）——胜！宗门声望 +${mode.winPrestige}（现 ${now}/${cfg.prestigeCap}），缴获灵石 +${stones}、宗门贡献 +${mode.winContrib}。${dcShift < 0 ? "仙魔大战的余威犹在，这一战敌势先怯了三分。" : ""}`);
        } else {
          const now = shiftPrestige(c, -mode.losePrestige);
          pushLog(state, c.lifeNo, "sect", `⚔️ 宗门战 · ${mode.name}：你率小队与同门结阵迎敌（集体战力加成 +${collective + squadCombatBonusOf(c)}，判定明细：${roll.detail.text}）——败下阵来。宗门声望 −${mode.losePrestige}（现 ${now}/${cfg.prestigeCap}）——声望升降有封顶，一战定不了宗门的生死，养精蓄锐、下场再战。${dcShift > 0 ? "仙魔大战新败未久，这一战敌势更盛。" : ""}`);
        }
        checkDeath(state, "宗门战后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "demonWar") {
        if (!atSectWithRank(state, c, "🔥 仙魔大战")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = wars.demonWar;
        if (ev.demonWarOutcome) {
          hint(state, c.lifeNo, `🔥 仙魔大战：这一世的仙魔大战已经打过了（${ev.demonWarOutcome === "win" ? "仙道获胜" : "魔道压境"}）——大战是世界事件链的节点，一世只逢一回。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < cfg.minRealmIdx) {
          hint(state, c.lifeNo, `🔥 仙魔大战：仙魔大战是元婴以上才够格踏入的战场——你眼下的境界还够不着（大战节点未至，先修行）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const demonNames = ["噬魂魔君", "血河老祖", "万骨魔尊", "幽冥鬼母", "裂天魔帅"];
        let wins = 0;
        const lines: string[] = [];
        for (let r = 0; r < cfg.rounds; r++) {
          const foeName = demonNames[r % demonNames.length]!;
          const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx + cfg.dcPerRound * r;
          const roll = warRoll(state, c, dc);
          if (roll.success) wins++;
          lines.push(`第 ${r + 1} 阵对${foeName}（难度 ${dc}）：${roll.success ? "胜" : "负"}`);
        }
        const won = wins * 2 > cfg.rounds;
        ev.demonWarOutcome = won ? "win" : "lose";
        ev.demonWarYear = c.actionYear;
        if (!won) injureSquadOnDefeat(state, c);
        advanceActionMonths(state, "fight");
        if (won) {
          const stones = cfg.winStonesPerWin * wins + (wins >= cfg.rounds ? cfg.championStones : 0);
          const contrib = wins >= cfg.rounds ? cfg.championContrib : Math.floor(cfg.championContrib / 2);
          c.stones += stones;
          c.sectContrib += contrib;
          const now = shiftPrestige(c, cfg.winPrestige);
          pushLog(state, c.lifeNo, "sect", `🔥 仙魔大战（世界事件 · 第 ${c.actionYear} 年）：你率宗门弟子与魔道对头硬碰硬——${lines.join("；")}——${wins} 胜，大战获胜！宗门声望 +${cfg.winPrestige}（现 ${now}/${wars.sectWar.prestigeCap}），战利灵石 +${stones}、宗门贡献 +${contrib}。${wins >= cfg.rounds ? "五阵全胜，魔道胆寒——这一战的余威，会让其后的宗门战都好打三分（敌势难度 −" + cfg.warDcShift + "）。" : "余威犹在：其后的宗门战敌势难度 −" + cfg.warDcShift + "。"}大战结果已写入本世编年史，并影响后续事件走向。`);
        } else {
          const now = shiftPrestige(c, -cfg.losePrestige);
          pushLog(state, c.lifeNo, "sect", `🔥 仙魔大战（世界事件 · 第 ${c.actionYear} 年）：你率宗门弟子与魔道对头硬碰硬——${lines.join("；")}——只胜 ${wins} 阵，大战落败。宗门声望 −${cfg.losePrestige}（现 ${now}/${wars.sectWar.prestigeCap}），随队弟子多有挂伤——新败未久，其后的宗门战敌势更盛（难度 +${cfg.warDcShift}）。大战结果已写入本世编年史，并影响后续事件走向。`);
        }
        checkDeath(state, "仙魔大战后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
