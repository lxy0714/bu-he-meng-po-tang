// 轮回修仙跑团 — 斗法扩展动作（第 7 批）：虚神界切磋（U-360）与
// 隐忍蓄力姿态（U-364）。数值全在 content/combat-arts.json；切磋
// 走 Q34 斗法判定链（rollCheck system=combat）但不走 resolveFight
// ——不伤本体、不扣修为、不触发死亡/翻盘/机缘/胜后抉择，奖励
// 双封顶（每月场次 + 得奖胜场，败不占名额）、每场耗少量灵力，
// 防无风险刷修为。
// 第 8 批续加：地牢单人速通（U-347，dungeon）与约战闭环
// （U-359，duel）——两者都走既有 resolveFight 斗法结算本体，
// 数值同在 combat-arts.json（dungeon / duel 两节）。

import { defineAction, z } from "@hatch/space-sdk";
import { ATTRITION, COMBAT_ARTS, ENEMIES, FORGE, dungeonRewardTierFor, dungeonScoreFor, enemyById, forgeTierByTier, locById } from "./data";
import {
advanceMonths, applyEffects, checkDeath, clampLifeCultGain, loadState, notePendingEventBlock, pushLog, resolveFight, rngForNext, rollCheck, saveState, spendActionPoints, type GameState,
} from "./state";
import { combatDc } from "./data";
import { COMBAT_CHECK } from "./checks";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

// 第 24 批 U-107：战利品按保全比例折算——loot（矿石 id → 件
// 数）总件数 × keepPct 向下取整为可带走件数，按记账顺序逐件
// 取走（先攒的先带走）；返回带走的部分，余下即损失部分。
function takeLootPortion(loot: Record<string, number>, keepPct: number): Record<string, number> {
  const total = Object.values(loot).reduce((s, n) => s + n, 0);
  let keep = Math.floor(total * keepPct / 100);
  const kept: Record<string, number> = {};
  for (const [id, n] of Object.entries(loot)) {
    if (keep <= 0) break;
    const take = Math.min(n, keep);
    kept[id] = take;
    keep -= take;
  }
  return kept;
}
function lootText(loot: Record<string, number>): string {
  return Object.entries(loot).filter(([, n]) => n > 0)
    .map(([id, n]) => `${FORGE.tiers.find((t) => t.id === id)?.name ?? id} ×${n}`).join("、");
}

// U-347 地牢速通结算（通关/败北/收场共用）：按计分表折算分数、
// 记一程、刷新单人榜最佳；奖励档只在通关时按分数发放。调用方
// 负责在此之前清掉 c.dungeonRun 并处理陨落（陨落不走此结算）。
// 第 24 批 U-107：战利品分层在此兑现——通关（打赢末层守关
// Boss）全额带走本程战利品；主动收场/败北按配置 retreat-
// KeepPct（60%）折算带走，其余散落；陨于地牢不走本结算（见
// dungeon 动作的陨落分支：按 deathKeepPct 入土地庙寄存）。
function settleDungeonRun(state: GameState, completed: boolean, endText: string) {
  const c = state.character;
  if (!c || !c.dungeonRun) return;
  const run = c.dungeonRun;
  const monthsUsed = Math.max(0, c.totalMonths - run.startedMonth);
  const floorsCleared = completed ? run.floors.length : run.floorIdx;
  const score = dungeonScoreFor(floorsCleared, monthsUsed, run.hpLost, completed);
  state.dungeonRuns = (state.dungeonRuns ?? 0) + 1;
  const isBest = !state.dungeonBest || score > state.dungeonBest.score;
  if (isBest) state.dungeonBest = { score, lifeNo: c.lifeNo, floors: floorsCleared, months: monthsUsed };
  let rewardText = "";
  if (completed) {
    const tier = dungeonRewardTierFor(score);
    applyEffects(state, { stones: tier.stones, cult: tier.cult });
    rewardText = `通关奖励（${score} 分档）：灵石 +${tier.stones}、修为 +${tier.cult}。`;
  }
  // U-107 战利品兑现：通关 100% / 收场按配置比例折算入行囊。
  const loot = run.loot ?? {};
  const lootTotal = Object.values(loot).reduce((s, n) => s + n, 0);
  let lootLine = "";
  if (lootTotal > 0) {
    const kept = completed ? loot : takeLootPortion(loot, ATTRITION.dungeonLoot.retreatKeepPct);
    const keptTotal = Object.values(kept).reduce((s, n) => s + n, 0);
    for (const [id, n] of Object.entries(kept)) c.ores[id] = (c.ores[id] ?? 0) + n;
    lootLine = completed
      ? `战利品全额带走：${lootText(kept)}（打赢守关者，战利品分毫不失）。`
      : `战利品保全 ${ATTRITION.dungeonLoot.retreatKeepPct}%：带走 ${keptTotal > 0 ? lootText(kept) : "无"}，余下 ${lootTotal - keptTotal} 件散落在地牢里（收场/败北的规矩：保全大半，但带不走全部）。`;
  }
  pushLog(state, c.lifeNo, "fight", `🏯 地牢速通${completed ? "通关" : "收场"}：${endText}过层 ${floorsCleared}/${run.floors.length}、耗时 ${monthsUsed} 个月、累计受伤 ${run.hpLost} 点——得分 ${score}（每层 ${COMBAT_ARTS.dungeon.scorePerFloor} 分${completed ? ` + 通关加成 ${COMBAT_ARTS.dungeon.clearBonus}` : ""} − 耗时 ×${COMBAT_ARTS.dungeon.timePenaltyPerMonth} − 受伤 ×${COMBAT_ARTS.dungeon.injuryPenaltyPerHp}）。${rewardText}${lootLine}${isBest ? `🏆 新纪录！这就是单人榜的榜首——历世最佳 ${score} 分（第 ${c.lifeNo} 世）。` : `历世最佳仍是 ${state.dungeonBest?.score ?? 0} 分（第 ${state.dungeonBest?.lifeNo ?? 0} 世）。`}`);
  c.dungeonRun = null;
}

export const combatActions = {

  spar: defineAction({
    description: "虚神界切磋（U-360）：神识入虚神界与任一名册敌手切磋——走 Q34 斗法判定（d20 vs 按敌手境界定的难度），胜得少量修为、败无惩罚；不伤本体、不扣修为、不耗寿元、不触发死亡，每场耗少量灵力，每月次数封顶、得奖按胜场封顶（combat-arts.json），切磋记录记入编年史。不耗行动点与月份。",
    request: z.object({ enemyId: z.string().min(1) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) {
        hint(state, c.lifeNo, "你正在分叉路线上——先走完这一程或收程，再入虚神界切磋。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const enemy = enemyById(args.enemyId);
      if (!enemy) {
        hint(state, c.lifeNo, "虚神界切磋：没有这名对手。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 本月计数：跨月自动清零（sparMonth 与当前累计月份对齐）。
      if (c.sparMonth !== c.totalMonths) { c.sparMonth = c.totalMonths; c.sparCount = 0; c.sparWins = 0; }
      if (c.sparCount >= COMBAT_ARTS.spar.maxPerMonth) {
        hint(state, c.lifeNo, `虚神界切磋：本月已切磋 ${c.sparCount} 场，神识也需歇一歇——下月再战（每月上限 ${COMBAT_ARTS.spar.maxPerMonth} 场）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 代价：每场耗少量灵力（计划原文），不耗寿元/行动点/月份。
      if (c.mp < COMBAT_ARTS.spar.mpCost) {
        hint(state, c.lifeNo, `虚神界切磋：灵力不足（需 ${COMBAT_ARTS.spar.mpCost} 点，你只有 ${c.mp} 点）——先调息恢复灵力再来。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      c.mp -= COMBAT_ARTS.spar.mpCost;
      // 得奖名额按胜场计：败不占名额（计划「败—无惩罚」）。
      const rewarded = c.sparWins < COMBAT_ARTS.spar.rewardedPerMonth;
      c.sparCount += 1;
      const roll = rollCheck(state, c, COMBAT_CHECK.attr, combatDc(enemy), 0, [], "normal", { system: "combat" });
      if (roll.success) {
        const rawGain = rewarded ? COMBAT_ARTS.spar.cultWin : 0;
        // 第 19 批 U-070：切磋感悟入账同样过每世修为上限钳制
        // （得奖名额按胜场计、与实际入账量分开：钳到 0 也算得奖）。
        const gain = rawGain > 0 ? clampLifeCultGain(state, c, rawGain) : 0;
        if (rawGain > 0) { c.cultivation += gain; c.sparWins += 1; }
        c.lastRoll = { label: `虚神界切磋·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `虚神界中你胜了 ${enemy.name} 一招——只是神识过招，本体无伤${gain > 0 ? `，切磋感悟化作修为 +${gain}` : "，本月得奖次数已满，这一胜只算练手"}。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "fight", `🥋 虚神界切磋胜：${enemy.name}（判定明细：${roll.detail.text}）${gain > 0 ? `，修为 +${gain}` : "，本月得奖已封顶、只算练手"}。本体无伤、不耗寿元（本月第 ${c.sparCount}/${COMBAT_ARTS.spar.maxPerMonth} 场）。`);
      } else {
        c.lastRoll = { label: `虚神界切磋·${enemy.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `虚神界中你败给了 ${enemy.name}——只是神识过招，败了也无惩罚，本体分毫无损。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "fight", `🥋 虚神界切磋败：${enemy.name}（判定明细：${roll.detail.text}）——败无惩罚、不伤本体（本月第 ${c.sparCount}/${COMBAT_ARTS.spar.maxPerMonth} 场）。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  stance: defineAction({
    description: "隐忍蓄力（U-364）：开启/解除蓄力姿态——蓄力中每完成一次非斗法行动蓄力 +1 层（封顶查 combat-arts.json），下一场斗法按层数表给判定加成、战后清零；解除姿态不清空已蓄层数（只是不再增长）。本动作本身不耗月份与行动点。",
    request: z.object({ on: z.boolean() }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (args.on && !c.chargeStance) {
        c.chargeStance = true;
        pushLog(state, c.lifeNo, "fight", `💥 隐忍蓄力：你收起锋芒、韬光养晦——自此每完成一次非斗法的行动，蓄力 +1 层（封顶 ${COMBAT_ARTS.charge.maxCount} 层），下一场斗法按层数倾泻加成、战后清零。`);
      } else if (!args.on && c.chargeStance) {
        c.chargeStance = false;
        pushLog(state, c.lifeNo, "fight", `💥 蓄力姿态解除：已蓄的 ${c.chargeCount} 层不散（下一场斗法照常倾泻），只是不再增长。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  dungeon: defineAction({
    description: "地牢单人速通（U-347）：enter 入场——耗一次斗法行动点，入场时按逐层敌手档位上限（combat-arts.json dungeon.tierCaps）种子化排定全程敌手并记下入场月份与气血；fight 闯当前层——走既有斗法结算（真实斗法：可受伤、可陨落，陨落则本程作废不记分），每层耗时 = 斗法本身 1 个月（resolveFight 的 fight 时钟）+ dungeon.monthsPerFloor 个月深入耗时，累计受伤按战前战后气血差累加（治疗不回扣）；败北即收场。withdraw 任意时刻收场。结算按计分表折分（过层分 + 通关加成 − 耗时罚 − 受伤罚，下限 0），记入跨世单人榜历世最佳；通关另按分数档发灵石/修为奖励，中途收场只记分不发奖；U-107 战利品分层：过层按守关者档位攒矿石战利品，通关全额带走、主动收场/败北保全 60%、陨于地牢保全 30% 入村口土地庙寄存（比例在 attrition.json）。",
    request: z.object({ kind: z.enum(["enter", "fight", "withdraw"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const D = COMBAT_ARTS.dungeon;
      if (args.kind === "enter") {
        if (c.route) {
          hint(state, c.lifeNo, "你正在分叉路线上——先走完这一程或收程，再入地牢。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (c.dungeonRun) {
          hint(state, c.lifeNo, "你已经在地牢里了——先把这一程闯完或收场，再谈下一程。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        // 代价：每次进入耗一次行动（斗法行动点，与斗法同价）。
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        const floors: string[] = [];
        for (let i = 0; i < D.floors; i++) {
          const cap = D.tierCaps[i] ?? 0;
          const exact = ENEMIES.filter((e) => e.tier === cap);
          const pool = exact.length > 0 ? exact : ENEMIES.filter((e) => e.tier <= cap);
          const foe = pool[rngForNext(state, "dungeon:floor").int(0, pool.length - 1)] ?? ENEMIES[0];
          if (foe) floors.push(foe.id);
        }
        c.dungeonRun = { floors, floorIdx: 0, startedMonth: c.totalMonths, hpLost: 0, loot: {} };
        const names = floors.map((id) => enemyById(id)?.name ?? id).join("、");
        pushLog(state, c.lifeNo, "fight", `🏯 踏入地牢：这一程共 ${floors.length} 层，守关者依次是 ${names}。速通计分：过层 ${D.scorePerFloor} 分/层、通关加成 ${D.clearBonus}，耗时每超过 1 个月 −${D.timePenaltyPerMonth} 分、累计受伤每 1 点 −${D.injuryPenaltyPerHp} 分——快，而且要稳。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!c.dungeonRun) {
        hint(state, c.lifeNo, "你不在地牢里——先入场，再闯关。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.kind === "withdraw") {
        settleDungeonRun(state, false, "你主动收场退出地牢——");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // fight：闯当前层。斗法本体走 resolveFight（与普通斗法同一
      // 结算：翻盘/蓄力/机缘/情报都照常），胜负以 lastRoll 为准。
      const run = c.dungeonRun;
      const enemy = enemyById(run.floors[run.floorIdx] ?? "");
      if (!enemy) { c.dungeonRun = null; await saveState(ctx, state); return toResponse(state); }
      const hpBefore = c.hp;
      resolveFight(state, c, enemy);
      run.hpLost += Math.max(0, hpBefore - c.hp);
      advanceMonths(state, D.monthsPerFloor);
      checkDeath(state, "地牢之中寿元耗尽");
      if (c.dead) {
        // 陨落于地牢：本程作废、不记分不入榜；run 字段就地清掉
        // （不留给响应整形误读），轮回构造点本也会给新世 null。
        // 第 24 批 U-107：死于守关者之手，战利品按配置 death-
        // KeepPct（30%，即损失约七成）折算——保全的那份入村
        // 口土地庙寄存（nodeCache，与 U-010 同槽：矿石可寄存、
        // 灵石不入庙），余下随尸身散落在地牢里。
        const deadLoot = run.loot ?? {};
        const deadTotal = Object.values(deadLoot).reduce((s, n) => s + n, 0);
        if (deadTotal > 0) {
          const kept = takeLootPortion(deadLoot, ATTRITION.dungeonLoot.deathKeepPct);
          const keptTotal = Object.values(kept).reduce((s, n) => s + n, 0);
          if (keptTotal > 0) {
            const store = state.nodeCache ?? { ores: {}, pills: { heal: 0, cult: 0, brk: 0 }, bait: 0, fromLife: c.lifeNo };
            for (const [id, n] of Object.entries(kept)) store.ores[id] = (store.ores[id] ?? 0) + n;
            store.fromLife = c.lifeNo;
            state.nodeCache = store;
            pushLog(state, c.lifeNo, "fight", `🏯 地牢战利品 · 死于守关者：本程攒下的 ${deadTotal} 件战利品损失约七成——保全 ${ATTRITION.dungeonLoot.deathKeepPct}%（${lootText(kept)}）已由庙祝收进村口土地庙寄存，下一世到凡村土地庙即可取回；余下 ${deadTotal - keptTotal} 件散落在地牢深处，再无人认领。`);
          }
        }
        c.dungeonRun = null;
        await saveState(ctx, state);
        return toResponse(state);
      }
      const won = !!c.lastRoll?.success && c.lastRoll.label === `斗法·${enemy.name}`;
      if (!won) {
        settleDungeonRun(state, false, `第 ${run.floorIdx + 1} 层败给了${enemy.name}，被抬出地牢——`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 第 24 批 U-107：过层当刻攒战利品——按守关者档位配矿
      // （forge 档位表：档位越高矿越好），件数查配置表。
      {
        const oreDef = forgeTierByTier(Math.min(4, Math.max(1, enemy.tier)));
        if (oreDef) {
          if (!run.loot) run.loot = {};
          run.loot[oreDef.id] = (run.loot[oreDef.id] ?? 0) + ATTRITION.dungeonLoot.orePerFloor;
        }
      }
      run.floorIdx += 1;
      if (run.floorIdx >= run.floors.length) {
        settleDungeonRun(state, true, "五层守关者尽数败在你手下——");
      } else {
        const next = enemyById(run.floors[run.floorIdx] ?? "");
        pushLog(state, c.lifeNo, "fight", `🏯 地牢第 ${run.floorIdx} 层已过（累计受伤 ${run.hpLost} 点、已耗时 ${c.totalMonths - run.startedMonth} 个月）——下一层守关者：${next?.name ?? ""}。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  duel: defineAction({
    description: "约战—比斗—扬名/结仇闭环（U-359）：challenge 向当前地点的名册敌手下战书——缴保证灵石（combat-arts.json duel.deposit）、约 duelMonths 个月内在此地比斗；accept/decline 应约或不应约对方送来的战书（不应约无代价）；fight 在约战地点、期限内赴约比斗——走既有斗法结算但点到为止（nonLethal，不致死），胜后进入 won 阶段；settle 胜后二选一：扬名（宗门声望 + 灵石 + 保证金归胜者）或结仇（败者记入结仇名册 + 战利灵石 + 保证金归胜者），二者不可兼得；败者按约定付出代价灵石（玩家下书时保证金另行没收）。爽约（scheduled 过期未赴）在读档结算时扣声望并没收保证金（settleDuel）。",
    request: z.object({
      kind: z.enum(["challenge", "accept", "decline", "fight", "settle"]),
      enemyId: z.string().min(1).optional(),
      choice: z.enum(["fame", "feud"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const DU = COMBAT_ARTS.duel;
      if (args.kind === "challenge") {
        if (c.duel) {
          hint(state, c.lifeNo, "你已有一份约战在身——先了结它，再下新的战书。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (c.dungeonRun) {
          hint(state, c.lifeNo, "你正在地牢速通中——先收场，再下战书。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        const enemy = args.enemyId ? enemyById(args.enemyId) : undefined;
        if (!enemy || !enemy.locations.includes(c.locationId)) {
          hint(state, c.lifeNo, "下战书要有个对手——挑一名正在此地盘踞的敌手。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (c.stones < DU.deposit) {
          hint(state, c.lifeNo, `下战书须先缴保证灵石 ${DU.deposit}，你只有 ${c.stones}——攒够了再来。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        applyEffects(state, { stones: -DU.deposit });
        c.duel = { enemyId: enemy.id, locationId: c.locationId, initiator: "player", phase: "scheduled", deposit: DU.deposit, deadlineMonth: c.totalMonths + DU.duelMonths };
        pushLog(state, c.lifeNo, "fight", `✉️ 战书已下：你缴下保证灵石 ${DU.deposit}，约 ${enemy.name} 于 ${DU.duelMonths} 个月内在此地比斗一场——胜者扬名、败者认罚；爽约则保证金没收、声望受损。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const d = c.duel;
      if (!d) {
        hint(state, c.lifeNo, "你眼下没有约战在身。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const foe = enemyById(d.enemyId);
      const foeName = foe?.name ?? "对手";
      if (args.kind === "accept") {
        if (d.phase !== "offer") { hint(state, c.lifeNo, "这份战书已经应下了——去赴约比斗吧。"); await saveState(ctx, state); return toResponse(state); }
        d.phase = "scheduled";
        d.deadlineMonth = c.totalMonths + DU.duelMonths;
        pushLog(state, c.lifeNo, "fight", `✉️ 应约：你收下 ${foeName} 的战书——${DU.duelMonths} 个月内在此地比斗一场。它备下的保证灵石 ${d.deposit} 已押在公证处：你胜，保证金归你；你败，按约认罚。爽约则声望受损。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.kind === "decline") {
        if (d.phase !== "offer") { hint(state, c.lifeNo, "战书已经应下，爽约要付代价——只能赴约或等它过期论处。"); await saveState(ctx, state); return toResponse(state); }
        c.duel = null;
        pushLog(state, c.lifeNo, "fight", `✉️ 不应约：你把 ${foeName} 的战书退了回去——不应约无任何代价，只是这场比斗就此作罢。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.kind === "fight") {
        if (d.phase !== "scheduled") { hint(state, c.lifeNo, d.phase === "won" ? "比斗已经胜了——先把胜后抉择定下来。" : "先应下这份战书，才能赴约比斗。"); await saveState(ctx, state); return toResponse(state); }
        if (c.dungeonRun) { hint(state, c.lifeNo, "你正在地牢速通中——先收场，再赴约。"); await saveState(ctx, state); return toResponse(state); }
        if (c.locationId !== d.locationId) {
          hint(state, c.lifeNo, `约战之地不在此地——回到「${locById(d.locationId)?.name ?? d.locationId}」，才能与${foeName}比斗。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        if (!foe) { c.duel = null; await saveState(ctx, state); return toResponse(state); }
        // 比斗：既有斗法结算、点到为止（不致死）；胜负以 lastRoll 为准。
        resolveFight(state, c, foe, undefined, { nonLethal: true });
        const won = !!c.lastRoll?.success && c.lastRoll.label === `斗法·${foe.name}`;
        if (won) {
          d.phase = "won";
          pushLog(state, c.lifeNo, "fight", `✉️ 约战胜：你胜了 ${foeName}——按约战的规矩，这一胜怎么收场由胜者定：扬名（声望与灵石、保证金归你），还是结仇（放它走、记下梁子、多卷一份战利）。`);
        } else {
          const pay = Math.min(DU.loseStones, Math.max(0, c.stones));
          if (pay > 0) applyEffects(state, { stones: -pay });
          pushLog(state, c.lifeNo, "fight", `✉️ 约战败：你败给了 ${foeName}——按约认罚：付出灵石 ${pay}${d.initiator === "player" ? `，下书时缴下的保证灵石 ${d.deposit} 一并没收` : ""}。约战就此了结。`);
          c.duel = null;
        }
        await saveState(ctx, state);
        return toResponse(state);
      }
      // settle：胜后二选一（扬名 / 结仇），保证金归胜者。
      if (d.phase !== "won") { hint(state, c.lifeNo, "还没分出胜负——先赴约比斗，胜了再谈收场。"); await saveState(ctx, state); return toResponse(state); }
      if (!foe) { c.duel = null; await saveState(ctx, state); return toResponse(state); }
      if (args.choice === "fame") {
        c.sectContrib += DU.fameSect;
        applyEffects(state, { stones: DU.fameStones + d.deposit });
        pushLog(state, c.lifeNo, "fight", `🏳️ 约战扬名：你收剑而立、声传四野——宗门声望 +${DU.fameSect}、灵石 +${DU.fameStones}，保证灵石 ${d.deposit} 按胜者归胜者的规矩归了你。${foeName}拱手认败，这场约战传为美谈。`);
      } else if (args.choice === "feud") {
        const already = Array.isArray(c.feuds) && c.feuds.includes(foe.id);
        if (!already) { c.feuds = [...(c.feuds ?? []), foe.id]; }
        applyEffects(state, { stones: DU.feudStones + d.deposit });
        pushLog(state, c.lifeNo, "fight", `🩸 约战结仇：你放 ${foeName} 离去、卷走战利灵石 +${DU.feudStones}，保证灵石 ${d.deposit} 一并归你——${already ? "它早已在你的结仇名册上，这笔仇又深了一层" : `它记入本世结仇名册，再战时含恨而战、难度 +${COMBAT_ARTS.posture.feudDcBonus}`}。`);
      } else {
        hint(state, c.lifeNo, "胜后抉择要选一边：扬名，还是结仇。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      c.duel = null;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
