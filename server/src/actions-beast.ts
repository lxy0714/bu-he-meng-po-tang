// 轮回修仙跑团 — U-438 百年妖兽之乱 · 备战动作（真实服务端
// 动作）：妖潮预警后开启的备战窗口内（世界历预警年至大灾
// 触发为止），玩家在地图页顶部的备战卡上做三种备战——每
// 做一次，本轮大灾难度修正 −2（配置表 beast-tide.json），
// 至多 3 次、封顶 −6；第 4 次被拦下并明示「备战已足」。
// 备战只进大灾难度修正（结算时走判定修正链，见 state.ts
// 的 beastPrepModifierChain），不改判定阈值。
//
// 三种备战的代价全部出配置表：
// - donate 捐灵石：灵石 −prepDonateStones（100），0 个月、
//   0 行动点；
// - drill 差事加练：耗 prepDrillMonths（6）个月 + 宗门差
//   事档行动点（prepDrillActionPointKey = sectChore，走既
//   有 spendActionPoints 通道，点数不足由其明示原因）；
// - fortify 加固城防：灵石 −prepFortifyStones（60）+
//   prepFortifyMonths（3）个月，0 行动点。
// 资源不足一律记明示原因的提示日志、状态分毫不动（沿
// U-377/U-409 明示口径，绝不静默失败）；耗时动作走细时
// 钟 advanceMonths（跨年挂点照常：可能就此跨入大灾年排
// 队大灾），事后照既有口径 checkDeath（备战中寿元耗尽
// 即坐化，备战计数属世界历状态、不随本世清零）。

import { defineAction, z } from "@hatch/space-sdk";
import { BEAST_TIDE, beastPrepModifierFor, beastTideYearOf, type ActionPointKey } from "./data";
import {
actionPointCostOf, advanceMonths, beastPrepWindowOpen, checkDeath, loadState, notePendingEventBlock, pushLog, saveState, spendActionPoints, worldYearOf,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

export const beastActions = {
  beastPrep: defineAction({
    description: "百年妖兽之乱备战（U-438）：备战窗口内（妖潮预警后至大灾触发）在地图页备战卡做一次备战——donate 捐灵石（灵石按配置扣、0 个月 0 行动点）/ drill 差事加练（耗配置月数 + 宗门差事档行动点，走既有行动点通道）/ fortify 加固城防（灵石 + 月数）；每次备战使本轮大灾难度修正 −2，至多 3 次封顶 −6，第 4 次拦下并明示「备战已足」；窗口外、资源不足均明示原因不受理，备战计数随本轮周期走、大灾结算后清零。",
    request: z.object({
      kind: z.enum(["donate", "drill", "fortify"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      // 待决守卫（与全站动作一致：有待决事件先处理待决事件）。
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const bt = state.beastTide;
      const wy = worldYearOf(state);
      // 大灾已至守卫（跨世补发修正）：本周期大灾已排队/呈
      // 现（或世界年已到大灾年）时备战窗口已关闭——明示原
      // 因拦下，不许再为一场已经临城的大灾备战。
      const tideDue = !!bt && (bt.queuedKind === "tide" || c.pendingEvent?.beast?.kind === "tide" || wy >= beastTideYearOf(bt.handledCycle + 1));
      if (tideDue) {
        pushLog(state, c.lifeNo, "hint", "备战窗口已经关闭：百年大灾已临城，妖兽之乱就在眼前——备战是灾前三年的功课，如今只能迎战、固守或疏散凡人，先去处置这场大灾。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 窗口守卫：未预警/大灾已处置时不受理（备战卡窗口外本
      // 不渲染，此为服务端同口径兜底）。
      if (!bt || !beastPrepWindowOpen(state)) {
        pushLog(state, c.lifeNo, "hint", "现在不在备战窗口里：妖潮预警未至（或本轮大灾已处置），无从备战——等世界历临近百年大灾、预警传回山门后再来。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 次数守卫：第 4 次必须被拦下并明示「备战已足」。
      if (bt.prepCount >= BEAST_TIDE.prepMax) {
        pushLog(state, c.lifeNo, "hint", `备战已足：本轮大灾已备战 ${bt.prepCount} 次，难度修正已达封顶 ${beastPrepModifierFor(bt.prepCount)}——再做也只是白耗资源，留着灵石与时日，等大灾临城时见真章。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "donate") {
        if (c.stones < BEAST_TIDE.prepDonateStones) {
          pushLog(state, c.lifeNo, "hint", `捐灵石备战未成：需灵石 ${BEAST_TIDE.prepDonateStones}，你只有 ${c.stones}——先去坊市/探索攒些灵石再来，备战窗口还开着。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        c.stones -= BEAST_TIDE.prepDonateStones;
        bt.prepCount += 1;
        pushLog(state, c.lifeNo, "event", `🧱 备战 · 捐灵石（世界历第 ${wy} 年）：你捐出灵石 ${BEAST_TIDE.prepDonateStones}（现有 ${c.stones}）充作城防军资——本轮已备战 ${bt.prepCount}/${BEAST_TIDE.prepMax} 次，大灾难度修正 ${beastPrepModifierFor(bt.prepCount)}。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "drill") {
        // 行动点走既有通道：不足时 spendActionPoints 已记明
        // 示原因、状态分毫不动，据此中止（不扣月、不计数）。
        const apKey = BEAST_TIDE.prepDrillActionPointKey as ActionPointKey;
        if (!spendActionPoints(state, apKey)) { await saveState(ctx, state); return toResponse(state); }
        bt.prepCount += 1;
        pushLog(state, c.lifeNo, "event", `🧱 备战 · 差事加练（世界历第 ${wy} 年）：你以宗门差事的名义带队操练城防 ${BEAST_TIDE.prepDrillMonths} 个月（行动点 −${actionPointCostOf(apKey)}）——本轮已备战 ${bt.prepCount}/${BEAST_TIDE.prepMax} 次，大灾难度修正 ${beastPrepModifierFor(bt.prepCount)}。`);
        advanceMonths(state, BEAST_TIDE.prepDrillMonths);
        checkDeath(state, "备战加练时寿元耗尽");
        await saveState(ctx, state);
        return toResponse(state);
      }

      // fortify 加固城防：灵石 + 月数。
      if (c.stones < BEAST_TIDE.prepFortifyStones) {
        pushLog(state, c.lifeNo, "hint", `加固城防未成：需灵石 ${BEAST_TIDE.prepFortifyStones}，你只有 ${c.stones}——先去坊市/探索攒些灵石再来，备战窗口还开着。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      c.stones -= BEAST_TIDE.prepFortifyStones;
      bt.prepCount += 1;
      pushLog(state, c.lifeNo, "event", `🧱 备战 · 加固城防（世界历第 ${wy} 年）：你出灵石 ${BEAST_TIDE.prepFortifyStones}（现有 ${c.stones}）、督工 ${BEAST_TIDE.prepFortifyMonths} 个月，把城墙箭楼又加厚了一层——本轮已备战 ${bt.prepCount}/${BEAST_TIDE.prepMax} 次，大灾难度修正 ${beastPrepModifierFor(bt.prepCount)}。`);
      advanceMonths(state, BEAST_TIDE.prepFortifyMonths);
      checkDeath(state, "加固城防时寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
