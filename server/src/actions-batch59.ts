// 轮回修仙跑团 — 第 59 批动作：走火护符与轮回前快照——
// 定魂符购入（U-602：坊市符箓铺按 Q17 物价口径售符、随
// 身携带，重度走火入魔时由突破结算自动消耗一张抢救，
// 本文件只管买入）、轮回前快照恢复（U-552：结算期把整
// 档恢复到 prepareReincarnation 落快照的那一刻；快照的
// 落盘在 actions-life 的 prepareReincarnation、清除在
// reincarnate 落定）。数值全在配置表 content/deviation
// .json。本文件无新增随机。

import { defineAction, z } from "@hatch/space-sdk";
import { DEVIATION, shopPrice } from "./data";
import {
  loadState, notePendingEventBlock, pushLog, saveState,
  type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch59Actions = {

  deviationKit: defineAction({
    description: "走火护符（第 59 批 U-602）：buyTalisman 在临渊坊市符箓铺买一张定魂符（价格按 Q17 物价随境界分档、持有有上限）——随身携带，重度走火入魔时自动消耗一张把人从魂飞魄散边上抢回来（只损修为、不死，落疗伤期）；不在坊市、灵石不足或已达上限时只记提示、不扣灵石。买符不耗行动点、不推进月份。",
    request: z.object({
      kind: z.enum(["buyTalisman"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }

      if (args.kind === "buyTalisman") {
        const cfg = DEVIATION.talisman;
        const held = c.soulTalismans ?? 0;
        if (c.locationId !== "market") { hint(state, c.lifeNo, `「${cfg.name}」是符箓铺的护命之物——须身在临渊坊市才买得到，先去坊市逛逛。`); await saveState(ctx, state); return toResponse(state); }
        if (held >= cfg.maxHeld) { hint(state, c.lifeNo, `怀里的「${cfg.name}」已攒到 ${held} 张（上限 ${cfg.maxHeld}）——符是护命的，不是攒着下崽的，够用了。`); await saveState(ctx, state); return toResponse(state); }
        const price = shopPrice(cfg.basePrice, c.realmIdx);
        if (c.stones < price) { hint(state, c.lifeNo, `一张「${cfg.name}」要 ${price} 灵石（现 ${c.stones}）——护命的东西从不便宜，先攒够灵石再说。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= price;
        c.soulTalismans = held + 1;
        pushLog(state, c.lifeNo, "shop", `🧧 在临渊坊市符箓铺请下一张「${cfg.name}」，花费灵石 ${price}（余 ${c.stones}）——符纸朱砂、镇魂定魄：万一哪回突破走火入了重度，它会自行燃起、替你把残魂抢回来（现有 ${c.soulTalismans} 张，每次走火限救一次）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      return toResponse(state);
    },
  }),

  restoreSnapshot: defineAction({
    description: "轮回前快照恢复（第 59 批 U-552）：把整档恢复到轮回结算生成前那一刻的自动快照（死前状态、结算未生成），用于结算出问题时防丢档；无快照时不动。恢复后快照随存档一并回到当时状态（当时尚无快照），再次生成结算时会重新落一份。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const snap = state.preReincarnationSnapshot;
      if (!snap) return toResponse(state);
      let restored: GameState | null = null;
      try {
        const parsed = JSON.parse(snap.payload) as GameState;
        if (parsed && typeof parsed === "object" && "character" in parsed && "settings" in parsed) restored = parsed;
      } catch { restored = null; }
      if (!restored) return toResponse(state);
      await saveState(ctx, restored);
      return toResponse(restored);
    },
  }),
};
