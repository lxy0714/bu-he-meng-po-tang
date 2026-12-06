// 轮回修仙跑团 — 第 25 批动作：家族庄园双抉择（U-108 修为换
// 家底 / U-118 死前金币升级庄园）、轮回推演（U-122 模拟成果
// 部分带回）、蓝图解锁（U-117 三步走的第二步）。数值全在配
// 置表 content/attrition.json（manor / simulation / blue-
// prints 三节），庄园与蓝图本体在 state.ts。守卫与既有结算
// 动作同口径：无角色/未陨落/无结算时不受理，只记提示、状态
// 不动；推演与解锁的传承点守卫按结算投影余额（旧余额 + 本
// 次结算所得 − 已选赎回 − 已选入门 − 已推演代价）核对，与
// 生死簿勾名同一口径，扣费在降生落定时统一结算。

import { defineAction, z } from "@hatch/space-sdk";
import { ATTRITION, blueprintById } from "./data";
import {
blueprintItemName, loadState, pushLog, rngForNext, saveState,
type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

/** 结算期传承点投影余额（与生死簿勾名守卫同口径，另扣已推演代价）。 */
function projectedLegacy(state: GameState): number {
  const c = state.character;
  const re = state.reincarnation;
  if (!c || !re) return 0;
  const keptCost = (re.keepsakes ?? []).reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
  const entryCost = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
  const simCost = (re.simulation?.runs ?? 0) * ATTRITION.simulation.costLegacy;
  return c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) + (re.lifeTaskLegacy ?? 0) - keptCost - entryCost - simCost;
}

export const batch25Actions = {

  toggleManorStones: defineAction({
    description: "死前金币升级庄园抉择（U-118）：轮回结算期选定/取消「把这一世剩余灵石全部投进家族庄园」——选定后降生落定时按配置（attrition.json manor：每 10 灵石 1 点）把陨落者剩余灵石折作庄园建设点（灵石本随死亡清零，此举只给它一个去处，不改清零规则本身）；庄园等级惠及所有后代（开局灵石 + 在世修炼加成）。再点为取消，未落定前不投一分。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      re.manorStones = !re.manorStones;
      const pts = Math.floor(c.stones / ATTRITION.manor.stonesPerPoint);
      if (re.manorStones) {
        pushLog(state, c.lifeNo, "system", `🏡 死前金币归庄选定：降生落定时，你这一世剩下的 ${c.stones} 灵石将全数投进家族庄园，折建设点约 +${pts}（每 ${ATTRITION.manor.stonesPerPoint} 灵石 1 点）——金币带不走，庄园留得住。反悔还来得及：落定前再点一次即取消。`);
      } else {
        pushLog(state, c.lifeNo, "system", "🏡 死前金币归庄收回：这一世的灵石不投庄了——照旧随死散去，一分不剩。");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  toggleManorCult: defineAction({
    description: "修为换家底抉择（U-108）：轮回结算期选定/取消「把这一世总修为的一部分转建家族庄园」——选定后降生落定时按配置（attrition.json manor：总修为的 10% 自本将散去的九成中转出、每 20 点折 1 建设点）投进庄园；Q3 一成继承照旧分毫未动（转化率经配置自检封顶，防修为变相全保留）。庄园永久升级、惠及所有后代。再点为取消。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      re.manorCult = !re.manorCult;
      const converted = Math.floor(c.totalCultivation * ATTRITION.manor.cultConvertPct / 100);
      const pts = Math.floor(converted / ATTRITION.manor.cultPerPoint);
      if (re.manorCult) {
        pushLog(state, c.lifeNo, "system", `🏡 修为换家底选定：降生落定时，你这一世总修为（${c.totalCultivation} 点）的 ${ATTRITION.manor.cultConvertPct}%、约 ${converted} 点，将自「本将散去的九成」里转建家族庄园，折建设点约 +${pts}——一成继承照旧，这是散去之前先给后人留一座庄。反悔还来得及：落定前再点一次即取消。`);
      } else {
        pushLog(state, c.lifeNo, "system", "🏡 修为换家底收回：这一世不转建了——修为照旧只留一成，其余散归天地。");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  runSimulation: defineAction({
    description: "轮回推演（U-122）：轮回结算期以陨落者的一生为蓝本推演一次模拟历世——每次耗传承点（配置 1 点，结算投影余额守卫、降生落定时扣），推演所得 = 陨落者总修为的配置比例（30%）经种子流小幅浮动后入账累计；每次结算至多推演配置次数（3 次）。降生落定时，推演所得按带回率（10%，折损结构同修为一成）折作新世修为入账——模拟里走通的路，现实里只算走过一成。第 27 批 U-130：推演即梦中历世——每次推演另在梦中练一门技艺（按世号与次数轮转四门、每次积配置次梦中练习），降生时按梦境转化率折作真实使用次数带回（与修为带回分轨：梦里练的，醒来只剩一部分手感）。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (!re.simulation) re.simulation = { runs: 0, gains: 0, dreamCraft: {} };
      const sim = re.simulation;
      if (!sim.dreamCraft) sim.dreamCraft = {};
      if (sim.runs >= ATTRITION.simulation.maxRuns) {
        hint(state, c.lifeNo, `🔮 轮回推演：本次结算已推演 ${sim.runs} 次，到配置上限（${ATTRITION.simulation.maxRuns} 次）了——推演再多，梦就不是梦了，是逃。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (projectedLegacy(state) < ATTRITION.simulation.costLegacy) {
        hint(state, c.lifeNo, `🔮 轮回推演：传承点不足——推演一次要 ${ATTRITION.simulation.costLegacy} 点，按本次结算入账后的余额算，你可动的点数不够。先把赎回清单减一减，或这一世不推演。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const base = Math.floor(c.totalCultivation * ATTRITION.simulation.yieldPct / 100);
      const gain = Math.max(0, Math.floor(base * (0.8 + rngForNext(state, "simulation:run").next() * 0.4)));
      // 第 27 批 U-130：梦中技艺——推演即梦中历世，每次推演
      // 梦中另练一门技艺（按世号 + 已推演次数在四门间轮转、
      // 确定性轮转不掷骰），积梦中练习次数；降生时按转化率
      // 折作真实使用次数带回（折损/转化，不是原样搬运）。
      const dreamKinds = ["alchemy", "forge", "farm", "fish"] as const;
      const dreamKind = dreamKinds[(c.lifeNo + sim.runs) % dreamKinds.length] ?? "alchemy";
      sim.dreamCraft[dreamKind] = (sim.dreamCraft[dreamKind] ?? 0) + ATTRITION.dreamCraft.usesPerRun;
      sim.runs += 1;
      sim.gains += gain;
      pushLog(state, c.lifeNo, "system", `🔮 轮回推演（第 ${sim.runs}/${ATTRITION.simulation.maxRuns} 次）：你在识海里把这一生重走了一遍——走通的路、避开的坑，模拟里积下 ${gain} 点修为感悟（累计 ${sim.gains} 点，传承点 −${ATTRITION.simulation.costLegacy} 降生时扣）。降生落定时按 ${ATTRITION.simulation.carryPct}% 带回：模拟是梦，带回的只有一成。梦里还顺手练了 ${ATTRITION.dreamCraft.usesPerRun} 次「${dreamKind === "alchemy" ? "炼丹" : dreamKind === "forge" ? "炼器" : dreamKind === "farm" ? "灵田" : "垂钓"}」——梦中能力隔着一层梦，降生时按 ${ATTRITION.dreamCraft.convertPct}% 转化带回（U-130）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  unlockBlueprint: defineAction({
    description: "蓝图解锁（U-117 三步走之二）：把已获得的蓝图（探索拾得、状态 found）花传承点解锁（配置 2 点，在世角色的传承点余额守卫）——解锁后该图入跨世共鸣池：此后每一世探索时都有机会凭蓝图遇合图中的法宝/功法（新世开局即可遇到）。未得蓝图、已解锁或传承点不足时只记提示、状态不动。",
    request: z.object({ blueprintId: z.string().max(48) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      const bp = blueprintById(args.blueprintId);
      if (!bp) return toResponse(state);
      if (!state.blueprints) state.blueprints = {};
      const cur = state.blueprints[bp.id];
      if (cur === "unlocked") {
        hint(state, c.lifeNo, `📐 蓝图解锁：「${blueprintItemName(bp)}」的蓝图已经解锁了——它在共鸣池里，后世探索自会遇合，不必再解。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (cur !== "found") {
        hint(state, c.lifeNo, `📐 蓝图解锁：你还没有「${blueprintItemName(bp)}」的蓝图——先在探索里拾得图谱（得图是第一步），再谈解锁。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (c.legacyPoints < ATTRITION.blueprints.unlockCostLegacy) {
        hint(state, c.lifeNo, `📐 蓝图解锁：传承点不足——解锁要 ${ATTRITION.blueprints.unlockCostLegacy} 点，你只有 ${c.legacyPoints} 点。蓝图先收着，攒够了再解。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      c.legacyPoints -= ATTRITION.blueprints.unlockCostLegacy;
      state.blueprints[bp.id] = "unlocked";
      pushLog(state, c.lifeNo, "treasure", `📐 蓝图解锁：传承点 −${ATTRITION.blueprints.unlockCostLegacy}（余 ${c.legacyPoints}），「${blueprintItemName(bp)}」的蓝图就此解开封印、入了共鸣池——从这一刻起，每一世探索都有机会凭图遇合它（每图每世至多一次）。蓝图三步走：得图 ✓ → 解锁 ✓ → 入池遇合。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
