// 轮回修仙跑团 — 第 29 批动作：宗门会事与驻地一簇——六人
// 小队编队（U-142）、驻地地块建设与牢房关押（U-144）、宗
// 门大比（U-150）、品剑大会（U-151）、簪花大会（U-152）、
// 内院选拔（U-153）、强榜比斗（U-154）。数值全在配置表
// content/sect-estate.json 的 squad / grounds / activities
// 三节。守卫与既有动作同口径：无在世角色 / 有待决事件 /
// 资格不合时只记提示、状态不动。会事类动作耗行动点走既有
// 「fight」档（斗法类 6 点，不动 U-409 配置表）、耗时走
// advanceActionMonths("fight")；判定走既有 Q34 斗法链
// rollCheck（COMBAT_CHECK 属性 + fateCheckBonus combat 通
// 道 + 小队加成），不改 d150 阈值。新种子 key 三个（sect-
// tournament / sect-rank:board 与花会对手名只在本文件新动
// 作里取号），不挤动任何既有流程的种子序列。

import { defineAction, z } from "@hatch/space-sdk";
import { COMBAT_CHECK } from "./checks";
import {
SECT_ESTATE, SECT_RANKS, TECHNIQUES, enemyById, groundBuildingById,
rankChallengeDcFor, sectGrantForRank, sectRankById,
} from "./data";
import {
advanceActionMonths, artifactGrantOutcomeText, checkDeath, discipleInjured,
emptySectEvents, fateCheckBonus, groundBuilt, loadState, notePendingEventBlock,
pushLog, recordTechniqueLearned, rngForNext, rollCheck, saveState,
settleArtifactGrant, spendActionPoints, squadCombatBonusOf,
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
  if (!c.grounds) c.grounds = {};
  if (!c.groundsPrisoners) c.groundsPrisoners = [];
  if (!c.sectEvents) c.sectEvents = emptySectEvents();
}

/** 会事通用前置：须已入宗门且人在青云山门。返回 false 时已记提示。 */
function atSectWithRank(state: GameState, c: Character, label: string): boolean {
  if (!c.sectRankId) {
    hint(state, c.lifeNo, `${label}：这是宗门内的会事——先去青云山门拜入青云宗，才有资格参加。`);
    return false;
  }
  if (c.locationId !== "sect") {
    hint(state, c.lifeNo, `${label}：会事在青云山门办——先启程前往青云山门。`);
    return false;
  }
  return true;
}

/** 一场会事斗法判定（Q34 斗法链：主角战力 + 小队加成，分开计）。 */
function meetRoll(state: GameState, c: Character, dc: number) {
  return rollCheck(state, c, COMBAT_CHECK.attr, dc, fateCheckBonus(c, "combat") + squadCombatBonusOf(c), [], "normal", { system: "combat" });
}

export const batch29Actions = {

  sectActivity: defineAction({
    description: "宗门会事与驻地（第 29 批）：squadToggle 把弟子编入/撤出六人小队（U-142：小队战力按弟子境界与修为折算、封顶，进斗法判定加成通道与主角战力分开计；编队弟子月成长打折，斗法败北随队弟子受伤休养）；groundsBuild 在听涛洞府旁的驻地地块上建家园/酒馆/马厩/牢房（U-144：家园加休整回复、酒馆月结情报、马厩减旅行耗时、牢房可关押结仇敌手）；imprison 把一名结仇敌手关进牢房（关押期间其结仇难度加成失效）；tournament 宗门大比（U-150：每年一届、三轮同门斗法排名次发灵石/贡献、夺魁另得功法）；swordMeet 品剑大会（U-151：凭声望请柬入场、每年一场、胜得贡献与灵石）；flowerMeet 簪花大会（U-152：五年一届、五轮斗法按胜场记簪花积分，与大比奖励分开计）；flowerExchange 把簪花积分兑换为宗门贡献（用于晋升）；innerTrial 内院选拔（U-153：外门弟子凭试炼直入内门、与贡献晋升并行）；rankChallenge 强榜比斗（U-154：挑战榜上同门、胜者取代榜位得贡献，榜位按月结灵石）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["squadToggle", "groundsBuild", "imprison", "tournament", "swordMeet", "flowerMeet", "flowerExchange", "innerTrial", "rankChallenge"]),
      discipleId: z.string().min(1).max(60).optional(),
      buildingId: z.string().min(1).max(40).optional(),
      enemyId: z.string().min(1).max(60).optional(),
      rankPosition: z.number().int().min(1).max(30).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      const ev = c.sectEvents;
      const acts = SECT_ESTATE.activities;

      if (args.kind === "squadToggle") {
        const d = (c.disciples ?? []).find((x) => x.id === args.discipleId);
        if (!d) {
          hint(state, c.lifeNo, "👥 小队编队：名册里没有这名弟子——编队名单在宗门经营区里照着点。");
          await saveState(ctx, state); return toResponse(state);
        }
        const at = c.squad.indexOf(d.id);
        if (at >= 0) {
          c.squad.splice(at, 1);
          pushLog(state, c.lifeNo, "sect", `👥 小队编队：${d.name}退出小队，回去安心修炼（小队现有 ${c.squad.length}/${SECT_ESTATE.squad.maxMembers} 人）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (discipleInjured(c, d.id)) {
          hint(state, c.lifeNo, `👥 小队编队：${d.name}还带着伤（还需 ${Math.max(0, (c.discipleInjuries[d.id] ?? 0) - c.totalMonths)} 个月休养）——伤没好利索，不能出战。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (d.stationed) {
          hint(state, c.lifeNo, `👥 小队编队：${d.name}正驻守在世俗县城（U-197 派驻中）——人不在门内，不能出战；先在宗门页把他召回再说。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.squad.length >= SECT_ESTATE.squad.maxMembers) {
          hint(state, c.lifeNo, `👥 小队编队：小队已满 ${SECT_ESTATE.squad.maxMembers} 人——先撤下一人再编入。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.squad.push(d.id);
        pushLog(state, c.lifeNo, "sect", `👥 小队编队：${d.name}编入宗门小队（${c.squad.length}/${SECT_ESTATE.squad.maxMembers} 人）——往后斗法时随你出战（小队战力按弟子境界与修为折算、封顶 +${SECT_ESTATE.squad.bonusCap}，与你的战力分开计）；出战操练占工夫，月成长减半；若斗法败北，随队弟子会一同受伤休养 ${SECT_ESTATE.squad.injuryMonths} 个月。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "groundsBuild") {
        const def = args.buildingId ? groundBuildingById(args.buildingId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏠 驻地建设：没有这一处建筑——可建的都在驻地区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.locationId !== "cave") {
          hint(state, c.lifeNo, "🏠 驻地建设：驻地在听涛洞府旁——先回洞府再动工。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (groundBuilt(c, def.id)) {
          hint(state, c.lifeNo, `🏠 驻地建设：「${def.name}」已经建好了，一处地块只建一座。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.groundsBuild) {
          const building = groundBuildingById(c.groundsBuild.id);
          hint(state, c.lifeNo, `🏠 驻地建设：「${building?.name ?? c.groundsBuild.id}」还在建（还差 ${Math.max(0, c.groundsBuild.readyTotalMonths - c.totalMonths)} 个月）——一处一处来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const used = Object.keys(c.grounds).length;
        if (used >= SECT_ESTATE.grounds.maxPlots) {
          hint(state, c.lifeNo, `🏠 驻地建设：驻地地块已用满（${SECT_ESTATE.grounds.maxPlots} 块）——没有空地了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < def.costStones) {
          hint(state, c.lifeNo, `🏠 驻地建设：「${def.name}」需灵石 ${def.costStones}，现有 ${c.stones}——先攒够石料钱。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= def.costStones;
        c.groundsBuild = { id: def.id, readyTotalMonths: c.totalMonths + def.buildMonths };
        pushLog(state, c.lifeNo, "sect", `🏠 驻地建设：灵石 ${def.costStones} 拨下，「${def.name}」在听涛洞府旁破土动工——工期 ${def.buildMonths} 个月，落成后：${def.effectText}。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "imprison") {
        const enemy = args.enemyId ? enemyById(args.enemyId) : undefined;
        if (!groundBuilt(c, "prison")) {
          hint(state, c.lifeNo, "⛓️ 关押仇敌：驻地里还没有牢房——先在驻地建一间牢房。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!enemy || !(c.feuds ?? []).includes(enemy.id)) {
          hint(state, c.lifeNo, "⛓️ 关押仇敌：这人不在你的结仇名册里——牢房只关结了仇的对头。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.groundsPrisoners.includes(enemy.id)) {
          hint(state, c.lifeNo, `⛓️ 关押仇敌：${enemy.name}已经关在牢房里了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.groundsPrisoners.push(enemy.id);
        pushLog(state, c.lifeNo, "sect", `⛓️ 关押仇敌：你设法把结仇的${enemy.name}擒下，关进驻地牢房——人被关着，自然没法再含恨寻仇：往后与${enemy.name}斗法时，其结仇难度加成失效（仇怨本身不消，轮回后另算）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "tournament") {
        if (!atSectWithRank(state, c, "🏟️ 宗门大比")) { await saveState(ctx, state); return toResponse(state); }
        if (ev.lastTournamentYear === c.actionYear) {
          hint(state, c.lifeNo, "🏟️ 宗门大比：今年的大比已经比过了——大比一年一届，明年再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = acts.tournament;
        const nameRng = rngForNext(state, "sect-tournament");
        const pool = SECT_ESTATE.disciples;
        let wins = 0;
        const lines: string[] = [];
        for (let r = 0; r < cfg.rounds; r++) {
          const foeName = `${nameRng.item(pool.surnames)}${nameRng.item(pool.givenNames)}`;
          const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx + cfg.dcPerRound * r;
          const roll = meetRoll(state, c, dc);
          if (roll.success) wins++;
          lines.push(`第 ${r + 1} 轮对同门${foeName}（难度 ${dc}）：${roll.success ? "胜" : "负"}`);
        }
        const placement = cfg.placements.find((p) => wins >= p.minWins) ?? cfg.placements[cfg.placements.length - 1]!;
        ev.lastTournamentYear = c.actionYear;
        c.stones += placement.stones;
        c.sectContrib += placement.contrib;
        let techNote = "";
        if (placement.technique) {
          if (!c.techniqueId) {
            const learnable = TECHNIQUES.filter((t) => !state.knowledgeCodex?.[t.id] && !techniqueBlockedByNoRoot(c, t) && !techniqueBlockedByOrigin(c, t) && !techniqueBlockedBySchool(c, t));
            const t = learnable[0];
            if (t) {
              c.techniqueId = t.id;
              recordTechniqueLearned(state, c, t.id);
              techNote = `夺魁之赏另有一门功法：长老当场传你《${t.name}》，并录入知识图鉴。`;
            } else {
              c.stones += cfg.techniqueFallbackStones;
              techNote = `夺魁功法赏无可传之法，折作灵石 +${cfg.techniqueFallbackStones}。`;
            }
          } else {
            c.stones += cfg.techniqueFallbackStones;
            techNote = `夺魁功法赏因你已在修习功法，折作灵石 +${cfg.techniqueFallbackStones}。`;
          }
        }
        advanceActionMonths(state, "fight");
        pushLog(state, c.lifeNo, "sect", `🏟️ 宗门大比（第 ${c.actionYear} 年）：${lines.join("；")}——${wins} 胜，名次「${placement.name}」：灵石 +${placement.stones}、宗门贡献 +${placement.contrib}。${techNote}大比名次已写入本世编年史（大比一年一届）。`);
        checkDeath(state, "宗门大比后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "swordMeet") {
        if (!atSectWithRank(state, c, "🗡️ 品剑大会")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = acts.swordMeet;
        const rankIdx = SECT_RANKS.findIndex((r) => r.id === c.sectRankId);
        if (!(c.sectContrib >= cfg.inviteContrib || rankIdx >= cfg.inviteRankIdx)) {
          hint(state, c.lifeNo, `🗡️ 品剑大会：品剑大会凭请柬入场——请柬只发给声望达标的弟子（宗门贡献 ≥ ${cfg.inviteContrib}，或位阶达${SECT_RANKS[cfg.inviteRankIdx]?.name ?? "内门"}）。你眼下贡献 ${c.sectContrib}、位阶${sectRankById(c.sectRankId)?.name ?? ""}，还没接到请柬。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastSwordYear === c.actionYear) {
          hint(state, c.lifeNo, "🗡️ 品剑大会：今年的品剑大会已经参加过了——一年一场，明年再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx;
        const roll = meetRoll(state, c, dc);
        ev.lastSwordYear = c.actionYear;
        advanceActionMonths(state, "fight");
        if (roll.success) {
          c.stones += cfg.winStones;
          c.sectContrib += cfg.winContrib;
          pushLog(state, c.lifeNo, "sect", `🗡️ 品剑大会：你凭请柬入场，与各庄剑手过招（判定明细：${roll.detail.text}）——剑压群场，赢下这一场：宗门贡献 +${cfg.winContrib}、灵石 +${cfg.winStones}，名声也涨了一截。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `🗡️ 品剑大会：你凭请柬入场比剑（判定明细：${roll.detail.text}）——对手剑路老辣，你败下阵来，只记了个参与（败者无赏，明年再战）。`);
        }
        checkDeath(state, "品剑大会后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "flowerMeet") {
        if (!atSectWithRank(state, c, "🌸 簪花大会")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = acts.flowerMeet;
        if ((c.actionYear - 1) % cfg.cycleYears !== 0) {
          const nextIn = cfg.cycleYears - ((c.actionYear - 1) % cfg.cycleYears);
          hint(state, c.lifeNo, `🌸 簪花大会：簪花大会 ${cfg.cycleYears} 年一届——今年不是大会之年（下一届在 ${nextIn} 年后）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastFlowerYear === c.actionYear) {
          hint(state, c.lifeNo, "🌸 簪花大会：这一届簪花大会你已经参加过了——下一届再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const nameRng = rngForNext(state, "sect-flower");
        const pool = SECT_ESTATE.disciples;
        let wins = 0;
        const lines: string[] = [];
        for (let r = 0; r < cfg.rounds; r++) {
          const foeName = `${nameRng.item(pool.surnames)}${nameRng.item(pool.givenNames)}`;
          const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx + cfg.dcPerRound * r;
          const roll = meetRoll(state, c, dc);
          if (roll.success) wins++;
          lines.push(`第 ${r + 1} 轮对${foeName}：${roll.success ? "胜" : "负"}`);
        }
        const points = cfg.pointsByWins[wins] ?? 0;
        ev.lastFlowerYear = c.actionYear;
        ev.flowerPoints += points;
        const champion = wins >= cfg.rounds;
        if (champion) c.stones += cfg.championStones;
        advanceActionMonths(state, "fight");
        pushLog(state, c.lifeNo, "sect", `🌸 簪花大会（${cfg.cycleYears} 年一届）：${lines.join("；")}——${wins} 胜，簪花积分 +${points}（现有 ${ev.flowerPoints} 分，可在会事区兑换宗门贡献、用于晋升；与宗门大比的奖励分开计）。${champion ? `全胜夺魁！另得灵石 +${cfg.championStones}。` : ""}`);
        checkDeath(state, "簪花大会后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "flowerExchange") {
        if (ev.flowerPoints <= 0) {
          hint(state, c.lifeNo, "🌸 簪花积分兑换：你手头没有簪花积分——簪花大会五年一届，胜场攒分。");
          await saveState(ctx, state); return toResponse(state);
        }
        const gain = ev.flowerPoints * acts.flowerMeet.exchangeContribPerPoint;
        pushLog(state, c.lifeNo, "sect", `🌸 簪花积分兑换：${ev.flowerPoints} 分簪花积分全数兑换为宗门贡献 +${gain}（1 分 = ${acts.flowerMeet.exchangeContribPerPoint} 贡献）——积分可用于晋升，兑换后清零。`);
        ev.flowerPoints = 0;
        c.sectContrib += gain;
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "innerTrial") {
        if (!atSectWithRank(state, c, "🎓 内院选拔")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = acts.innerTrial;
        const fromIdx = SECT_RANKS.findIndex((r) => r.id === cfg.fromRankId);
        const myIdx = SECT_RANKS.findIndex((r) => r.id === c.sectRankId);
        if (myIdx > fromIdx) {
          hint(state, c.lifeNo, `🎓 内院选拔：你已是${sectRankById(c.sectRankId)?.name ?? ""}，在内门之列——选拔是给${sectRankById(cfg.fromRankId)?.name ?? "外门"}弟子留的另一条晋升路。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (myIdx < fromIdx) {
          hint(state, c.lifeNo, `🎓 内院选拔：选拔只对${sectRankById(cfg.fromRankId)?.name ?? "外门"}弟子开放——你眼下是${sectRankById(c.sectRankId)?.name ?? ""}，先凭贡献晋升到${sectRankById(cfg.fromRankId)?.name ?? "外门"}再来报名。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastTrialYear === c.actionYear) {
          hint(state, c.lifeNo, "🎓 内院选拔：今年的选拔你已经报过了——未通过者下期再报，明年再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const target = SECT_RANKS[fromIdx + 1];
        const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx;
        const roll = meetRoll(state, c, dc);
        ev.lastTrialYear = c.actionYear;
        advanceActionMonths(state, "fight");
        if (roll.success && target) {
          c.sectRankId = target.id;
          pushLog(state, c.lifeNo, "sect", `🎓 内院选拔：试炼场上你一路过关（判定明细：${roll.detail.text}）——选拔通过！即日起进入内门，成为${target.name}（选拔制与贡献晋升并行：这条路凭的是一场试炼，解锁内门功法与任务）。`);
          const grant = sectGrantForRank(target.id);
          if (grant) {
            const outcome = settleArtifactGrant(state, c, grant.artifactId, grant.occupiedFallback);
            if (outcome) pushLog(state, c.lifeNo, "sect", `🎁 宗门赐宝：${grant.text}——${artifactGrantOutcomeText(state, c, grant.artifactId, outcome, grant.occupiedFallback)}。`);
          }
        } else {
          pushLog(state, c.lifeNo, "sect", `🎓 内院选拔：试炼没能过关（判定明细：${roll.detail.text}）——选拔一年一度，未通过者可下期再报，贡献晋升那条路也照样走得通。`);
        }
        checkDeath(state, "内院选拔后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "rankChallenge") {
        if (!atSectWithRank(state, c, "🏆 强榜比斗")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = acts.rankBoard;
        if (!ev.rankBoard.length) {
          const rng = rngForNext(state, "sect-rank:board");
          const pool = SECT_ESTATE.disciples;
          const board: { name: string; power: number }[] = [];
          for (let i = 0; i < cfg.size; i++) {
            const power = cfg.powerBase + (cfg.size - i) * cfg.powerStep + rng.int(0, cfg.powerJitter);
            board.push({ name: `${rng.item(pool.surnames)}${rng.item(pool.givenNames)}`, power });
          }
          ev.rankBoard = board;
        }
        const pos = args.rankPosition ?? 0;
        const rival = ev.rankBoard[pos - 1];
        if (!rival) {
          hint(state, c.lifeNo, "🏆 强榜比斗：榜上没有这个名次——强榜共十位，照着榜单点。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.rankPosition > 0 && pos >= ev.rankPosition) {
          hint(state, c.lifeNo, `🏆 强榜比斗：你已位列第 ${ev.rankPosition} 位——只能挑战排在你前面的名次。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const dc = rankChallengeDcFor(rival.power);
        const roll = meetRoll(state, c, dc);
        const won = roll.success;
        advanceActionMonths(state, "fight");
        if (won) {
          ev.rankPosition = pos;
          ev.rankSettledTotalMonths = c.totalMonths;
          c.sectContrib += cfg.challengeContrib;
          pushLog(state, c.lifeNo, "sect", `🏆 强榜比斗：你挑战强榜第 ${pos} 位的${rival.name}（战力 ${rival.power}，判定明细：${roll.detail.text}）——胜！你取代其榜位，位列强榜第 ${pos} 位，宗门贡献 +${cfg.challengeContrib}。榜位每月结算一次奖励（按月推进时间时入账），榜位本身不影响境界。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `🏆 强榜比斗：你挑战强榜第 ${pos} 位的${rival.name}（战力 ${rival.power}，判定明细：${roll.detail.text}）——败下阵来，榜位不变，养精蓄锐再来。`);
        }
        checkDeath(state, "强榜比斗后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
