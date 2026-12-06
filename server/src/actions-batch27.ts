// 轮回修仙跑团 — 第 27 批动作：劫力炼化（U-131）与残魂复
// 活（U-100）。数值全在配置表 content/attrition.json（trib-
// ulationFund / revival 两节）。守卫与既有动作同口径：状态
// 不合时只记提示、状态不动。残魂复活只在轮回结算生成之前
// 可行（结算一旦生成，跨世折点/入池已落账，不可回滚）——
// 客户端在「已陨落、未生成结算、息壤足够」时先摆残魂抉择，
// 玩家选了踏入轮回，复活之门即关。

import { defineAction, z } from "@hatch/space-sdk";
import { ATTRITION, MEMORY_ANCHORS } from "./data";
import {
clampLifeCultGain, lifespanMonthsOf, loadState, pushLog, saveState,
type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch27Actions = {

  refineTribulationPower: defineAction({
    description: "劫力炼化（U-131）：把本世历劫攒下的劫力全数炼化作修为资粮——每点劫力按配置折修为、经每世修为上限钳制入账，劫力清零。劫难本身就是资源：突破/渡劫/量劫/避劫攒下的劫力不必等死，在世就能花。代价是取舍：劫力攒满本可在陨落时保记忆一次（U-091），炼掉便没了。无劫力或无在世角色时只记提示。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      const power = Math.max(0, Math.min(MEMORY_ANCHORS.tribulationPower.maxCharge, c.tribulationPower ?? 0));
      if (power <= 0) {
        hint(state, c.lifeNo, "🌩️ 劫力炼化：你体内一丝劫力也无——劫力要历劫才有：突破冲关、渡劫、投身量劫、躲过天劫，历一劫攒一分，攒下了再来炼。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const raw = power * ATTRITION.tribulationFund.refineCultPerPoint;
      const gain = clampLifeCultGain(state, c, raw);
      c.cultivation += gain;
      c.totalCultivation += gain;
      c.tribulationPower = 0;
      pushLog(state, c.lifeNo, "system", `🌩️ 劫力炼化：你把历劫攒下的 ${power} 点劫力引入丹田、一寸寸炼成修为——修为 +${gain}${gain < raw ? `（本世修为上限钳制：${raw} 点里实入 ${gain} 点）` : ""}。劫难本身就是资源，这一笔账算清了。只是记住：劫力攒满本能在陨落时替你保住一次记忆（${MEMORY_ANCHORS.tribulationPower.maxCharge} 点），如今炼个干净——那道锚，没了。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  reviveRemnant: defineAction({
    description: "残魂复活（U-100，Q26：做、代价高）：陨落后、轮回结算生成之前，以残魂之姿耗去配置份数的息壤（探索稀有拾得的复活材料）重塑肉身、复活本世而非轮回——本境修为按配置比例打折，气血按配置比例重塑，死于寿终者另按配置续寿。复活是「死亡即轮回」的稀有例外：结算已生成、息壤不足或未陨落时不受理（只记提示）。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || !c.dead) return toResponse(state);
      if (state.reincarnation) {
        hint(state, c.lifeNo, "🌱 残魂复活：轮回结算已经生成、跨世的账都落了册——残魂再想回头也晚了。复活只在踏上结算之前那一瞬（下次陨落时，手里攒着息壤，先别急着过桥）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const need = ATTRITION.revival.soilNeed;
      if ((c.revivalSoil ?? 0) < need) {
        hint(state, c.lifeNo, `🌱 残魂复活：复活要 ${need} 份息壤，你只攒下 ${c.revivalSoil ?? 0} 份——材料未齐，残魂只能等轮回（息壤在探索的际遇余烬里稀有拾得，活着的时候就得攒）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cause = c.deathCause ?? "陨落";
      const cultBefore = c.cultivation;
      const cultAfter = Math.floor(cultBefore * ATTRITION.revival.keepCultPct / 100);
      const diedOfAge = c.totalMonths >= lifespanMonthsOf(c);
      c.revivalSoil = (c.revivalSoil ?? 0) - need;
      c.cultivation = cultAfter;
      c.dead = false;
      c.deathCause = null;
      c.pendingEvent = null;
      c.route = null;
      c.tribulation = null;
      c.dungeonRun = null;
      c.duel = null;
      c.hp = Math.max(1, Math.floor(c.maxHp * ATTRITION.revival.reviveHpPct / 100));
      if (diedOfAge) c.lifespan += ATTRITION.revival.reviveYears;
      pushLog(state, c.lifeNo, "birth", `🌱 残魂复活：${cause}——魂魄将散未散之际，你攒下的 ${need} 份息壤自行聚拢、重塑肉身：残魂回到了这具身体里，本世续上了。代价照约：本境修为按 ${ATTRITION.revival.keepCultPct}% 打折（${cultBefore} → ${cultAfter}）、气血重塑至 ${c.hp}/${c.maxHp}${diedOfAge ? `、息壤生机续寿 ${ATTRITION.revival.reviveYears} 年（寿元上限 ${c.lifespan} 年）` : ""}。复活是轮回的例外，不是常路——息壤余 ${c.revivalSoil ?? 0} 份，别指望回回都有。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
