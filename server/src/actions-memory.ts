// 轮回修仙跑团 — 第 21/22 批动作：玉简（U-088 记忆载体）的
// 购买与升级、验明碎片（U-092 碎片真伪验证）。玉简是魂养
// 之物：等级记在跨世字段 GameState.
// jadeSlipLevel（随魂走、不随一世消散），在坊市按配置价逐
// 级买/升（memory-anchors.json 的 jadeSlip.levels）；效果在
// 轮回结算/降生落定兑现（认同锚定，见 reincarnation.ts 的
// jadeAnchorLevel 快照与 actions-life.ts 的落定段），本动作
// 只管交易本身。守卫与轮回草购买同口径：无角色/已陨落/有
// 待决事件/路线或渡劫进行中不受理，不受理只记提示日志、状
// 态分毫不动；不在坊市、灵石不足、已达顶级同样只记提示。

import { defineAction, z } from "@hatch/space-sdk";
import { MEMORY_ANCHORS, MEMORY_REMNANTS, jadeSlipLevelDef, jadeSlipMaxLevel, locById } from "./data";
import { advanceMonths, checkDeath, grantVerifiedShards, loadState, notePendingEventBlock, pushLog, saveState, type GameState } from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const memoryActions = {

  buyJadeSlip: defineAction({
    description: "玉简买/升（U-088）：在坊市按配置价买下玉简或逐级温养升级（等级跨世保留、随魂走）——玉简是记忆载体：持有它陨落时，下一世的自我认同被锚住（1 级记忆封印时多留一段清晰的自我之名、2 级上一世全文不模糊、3 级记忆保留时亦锚定）；死于走火入魔玉简碎裂归 0。不在坊市、灵石不足或已达顶级时只记提示、不扣灵石。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.dead) {
        hint(state, c.lifeNo, "🪬 玉简：这一世已经散场——玉简是活着时温养的物，陨落之后只有轮回一途。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.route) {
        hint(state, c.lifeNo, "🪬 玉简：你正走在一程分叉路线里——先收程，再议温养玉简。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.tribulation) {
        hint(state, c.lifeNo, "🪬 玉简：天劫当前——先把这一劫渡完再说。");
        await saveState(ctx, state); return toResponse(state);
      }
      const shopLoc = locById(MEMORY_ANCHORS.jadeSlip.shopLocationId);
      if (c.locationId !== MEMORY_ANCHORS.jadeSlip.shopLocationId) {
        hint(state, c.lifeNo, `🪬 玉简：这等魂养之物只有${shopLoc?.name ?? "坊市"}的古玉行才有——你眼下不在那里。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const level = state.jadeSlipLevel ?? 0;
      const maxLevel = jadeSlipMaxLevel();
      if (level >= maxLevel) {
        hint(state, c.lifeNo, `🪬 玉简：你的「${jadeSlipLevelDef(level)?.name ?? "玉简"}」已是顶级——玉养到这个份上，再往上不是灵石能买的了。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const next = jadeSlipLevelDef(level + 1);
      if (!next) return toResponse(state);
      if (c.stones < next.price) {
        hint(state, c.lifeNo, `🪬 玉简：古玉行开价 ${next.price} 灵石${level > 0 ? `温养到「${next.name}」` : `请一枚「${next.name}」`}，你手头只有 ${c.stones} 灵石——魂养之物，急不得。`);
        await saveState(ctx, state); return toResponse(state);
      }
      c.stones -= next.price;
      state.jadeSlipLevel = next.level;
      pushLog(state, c.lifeNo, "shop", `🪬 玉简：在${shopLoc?.name ?? "坊市"}古玉行以 ${next.price} 灵石${level > 0 ? `把玉简温养到 ${next.level} 级「${next.name}」` : `请下一枚 1 级「${next.name}」`}（灵石余 ${c.stones}）——${next.text}玉简随魂走、不随一世消散；唯独走火入魔魂飞魄散时，它会跟着碎掉。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  verifyShards: defineAction({
    description: "验明碎片（U-092）：静坐拼合未验匣里的记忆碎片（耗时配置 verifyMonths 个月）——残缺片拼合后计入前世之谜主线，来路不明的伪片当场揭穿丢弃、永不计入 9 枚集齐数。未验匣为空、已陨落或有待决事件/路线/渡劫时只记提示、状态不动。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.dead) {
        hint(state, c.lifeNo, "🧩 验明碎片：这一世已经散场——未验的碎片随魂过桥，下一世再验也不迟。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.route) {
        hint(state, c.lifeNo, "🧩 验明碎片：你正走在一程分叉路线里——先收程，再静坐拼合。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.tribulation) {
        hint(state, c.lifeNo, "🧩 验明碎片：天劫当前——先把这一劫渡完再说。");
        await saveState(ctx, state); return toResponse(state);
      }
      const pending = state.shardPending ?? { broken: 0, fake: 0 };
      if (pending.broken <= 0 && pending.fake <= 0) {
        hint(state, c.lifeNo, "🧩 验明碎片：未验匣是空的——手里的碎片都已验明作数，没有存疑的。");
        await saveState(ctx, state); return toResponse(state);
      }
      const broken = pending.broken;
      const fake = pending.fake;
      state.shardPending = { broken: 0, fake: 0 };
      const months = MEMORY_REMNANTS.shardAuth.verifyMonths;
      advanceMonths(state, months);
      // 残缺片拼合走「已验明」通道入账（章节解锁/集满奖励同
      // grantShards 真片口径）；伪片只揭穿、不入任何账。
      if (broken > 0) grantVerifiedShards(state, broken);
      const parts: string[] = [];
      if (broken > 0) parts.push(`残缺 ${broken} 枚纹路接续、拼合完整——已计入前世之谜（现有 ${state.mainline.shards} 枚）`);
      if (fake > 0) parts.push(`另有 ${fake} 枚是赝片：纹路浮滑、气息不对，当场揭穿丢弃——伪片从不作数，也永远凑不进那 9 枚里`);
      pushLog(state, c.lifeNo, "mainline", `🧩 验明碎片：你静坐 ${months} 个月，把未验匣里的碎片逐枚拼对——${parts.join("；")}。`);
      checkDeath(state, "验碎片静坐时寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
