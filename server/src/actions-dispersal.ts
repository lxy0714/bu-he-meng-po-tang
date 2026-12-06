// 轮回修仙跑团 — 第 20 批动作：散功重修双形态（U-069）与轮回草
// 购买。触发与主动轮回同口径（Q19/Q30：突破失败过 / 修为卡瓶
// 颈 / 寿元将尽，判定共用 voluntaryRebirthEligibility），不做随
// 时可散；数值全在配置表 content/revival-paths.json，落定在
// state.ts 的 disperseCultivation。守卫与既有动作同口径：无角
// 色/已陨落/有待决事件/路线进行中/渡劫中不受理，不受理只记提
// 示日志、状态分毫不动。

import { defineAction, z } from "@hatch/space-sdk";
import { REVIVAL_PATHS, locById } from "./data";
import {
disperseCultivation, loadState, notePendingEventBlock, pushLog, saveState,
voluntaryRebirthEligibility, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const dispersalActions = {

  disperse: defineAction({
    description: "散功重修（U-069，D-4/Q19/Q20 定夺口径）：只在突破失败过、修为卡在瓶颈、寿元将尽三种当口开放（与主动轮回同源判定），不做随时可散。kind=scatter 散功重修（化凡）：境界与战力归零、仅重算寿元，散去的修为按配置换算成道境感悟保留（U-120，按本世水位记账、同世再散只补差额）；kind=grass 服轮回草重修：消耗一株轮回草，境界与战力原样保留、仅重算寿元，感悟不增不减；kind=buyGrass 在坊市按配置价购入一株轮回草（灵石不足/不在坊市只记提示）。已陨落、有待决事件、路线或渡劫进行中不受理。",
    request: z.object({ kind: z.enum(["scatter", "grass", "buyGrass"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.dead) {
        hint(state, c.lifeNo, "🍂 散功重修：这一世已经散场——散功是活着时的抉择，陨落之后只有轮回一途。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.route) {
        hint(state, c.lifeNo, "🍂 散功重修：你正走在一程分叉路线里——先收程，再议散功。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.tribulation) {
        hint(state, c.lifeNo, "🍂 散功重修：天劫当前，岂能散功——先把这一劫渡完再说。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "buyGrass") {
        const shopLoc = locById(REVIVAL_PATHS.grassShopLocationId);
        if (c.locationId !== REVIVAL_PATHS.grassShopLocationId) {
          hint(state, c.lifeNo, `🌿 轮回草：这等稀罕物只有${shopLoc?.name ?? "坊市"}的药行才有存货——你眼下不在那里。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < REVIVAL_PATHS.grassPriceStones) {
          hint(state, c.lifeNo, `🌿 轮回草：药行开价 ${REVIVAL_PATHS.grassPriceStones} 灵石一株，你手头只有 ${c.stones} 灵石——这草吃的是身家，攒够了再来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= REVIVAL_PATHS.grassPriceStones;
        c.reincarnationGrass = (c.reincarnationGrass ?? 0) + 1;
        pushLog(state, c.lifeNo, "shop", `🌿 轮回草：在${shopLoc?.name ?? "坊市"}药行以 ${REVIVAL_PATHS.grassPriceStones} 灵石购入轮回草一株（现有 ${c.reincarnationGrass} 株）——服下它，境界战力不失、只重算寿元；用它的当口与散功同规（突破失败后/卡瓶颈时/寿元将尽时）。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const elig = voluntaryRebirthEligibility(c);
      if (!elig.eligible) {
        hint(state, c.lifeNo, "🍂 散功重修：还不到时候——散功只在突破失败之后、修为卡在瓶颈之时、或寿元将尽之际开放（Q19 之规，防的是随时散功重开刷取）。你这一世，道还长着呢。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "grass" && (c.reincarnationGrass ?? 0) <= 0) {
        hint(state, c.lifeNo, `🌿 轮回草：你一株轮回草也没有——先去${locById(REVIVAL_PATHS.grassShopLocationId)?.name ?? "坊市"}药行买一株（${REVIVAL_PATHS.grassPriceStones} 灵石），或改走免费散功（境界归零、感悟保留）。`);
        await saveState(ctx, state); return toResponse(state);
      }
      disperseCultivation(state, c, args.kind);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
