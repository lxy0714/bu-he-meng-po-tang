// 轮回修仙跑团 — 第 42 批动作：灵石经济·洞府经营一簇——
// 灵脉分层升级（U-279：加成入 state.cultivationZonesOf 的洞
// 天福地区，聚灵阵三级既有数值不动）、独立空间扩建（U-280：
// 抬升灵脉上限/产出/离线封顶）、资源转化（U-281：投入特殊
// 资源——ores 通道的矿石与猎兽宝骨——经周期二选一产灵石
// 或修为，投入时按当刻灵脉层锁定转化率）、产材料与聚灵阵
// 成长加速（U-282：月结在 state.settleCaveRealm、成长加速在
// state.gainTechniqueProficiency）、离线修为（U-283：读档对
// 齐在 state.syncCaveOffline）。数值与文案全在配置表
// content/cave-realm.json；本文件无新随机。

import { defineAction, z } from "@hatch/space-sdk";
import {
CAVE_REALM, caveConvertItemById, caveSpaceLevelDef, caveVeinCapTier, caveVeinTierDef,
} from "./data";
import {
advanceActionMonths, checkDeath, clampLifeCultGain, loadState, notePendingEventBlock, oreCountFor, pushLog, saveState, spendActionPoints,
type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch42Actions = {

  caveRealm: defineAction({
    description: "洞府经营（第 42 批）：veinUpgrade 在听涛洞府引灵脉升层（U-279：花灵石与矿石，在洞府修炼时按层加成；可升上限随独立空间等级抬升）；spaceExpand 扩建洞府独立空间（U-280：花灵石与矿石，抬升灵脉上限、产材料量与离线修为封顶）；convertStart 把 ores 通道的矿石/宝骨投入洞府转化炉（U-281：经转化周期后二选一产灵石或修为，产出量在投入时按当刻灵脉层锁定）；convertCollect 收取已转化完成的产出（U-281）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["veinUpgrade", "spaceExpand", "convertStart", "convertCollect"]),
      itemId: z.string().max(60).optional(),
      count: z.number().int().min(1).max(999).optional(),
      toKind: z.enum(["stones", "cult"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const cr = CAVE_REALM;
      const atCave = c.locationId === "cave";

      // ---------- U-279 洞府灵脉分层：引脉升层 ----------
      if (args.kind === "veinUpgrade") {
        const lvl = c.caveVeinLevel ?? 0;
        const next = caveVeinTierDef(lvl + 1);
        if (!next) {
          hint(state, c.lifeNo, `洞府灵脉已经升到顶层（${lvl} 层）——这条脉再往上，就是传说中的祖脉了，不是灵石能引来的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cap = caveVeinCapTier(c.caveSpaceLevel ?? 0);
        if (lvl + 1 > cap) {
          hint(state, c.lifeNo, `洞府的独立空间还撑不住更高层的灵脉：当前空间等级下灵脉至多升到 ${cap} 层——先扩建独立空间（洞府经营区），空间大了，脉才引得进来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atCave) {
          hint(state, c.lifeNo, "引灵脉升层要人在听涛洞府——脉是引到洞府里的，你不在，阵眼无人主持。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < next.costStones) {
          hint(state, c.lifeNo, `引「${next.name}」要 ${next.costStones} 灵石（买脉种、布引灵阵），你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const oreHeld = oreCountFor(c, next.oreId);
        if (oreHeld < next.oreCount) {
          hint(state, c.lifeNo, `引「${next.name}」还要矿石材料 ×${next.oreCount}（行囊现有 ${oreHeld}）——挖矿、探索、猎兽都能攒下矿石材料。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        c.stones -= next.costStones;
        c.ores = { ...(c.ores ?? {}), [next.oreId]: oreHeld - next.oreCount };
        c.caveVeinLevel = lvl + 1;
        // U-282：首次引灵脉时落定产材料锚点（与聚灵阵首升同口径）。
        if (c.caveVeinLevel === 1 && typeof c.caveProduceAnchorMonth !== "number") c.caveProduceAnchorMonth = c.totalMonths;
        pushLog(state, c.lifeNo, "shop", `🏯 洞府灵脉升层：第 ${next.tier} 层「${next.name}」引成了（花灵石 ${next.costStones}、矿石材料 ×${next.oreCount}）——自此身处洞府修炼，灵脉按层给 +${next.cultPct}% 加成（入洞天福地乘区、与聚灵阵盘同区汇总）；聚灵阵三级的既有规矩一字未动，分层加的是新档位。${lvl + 1 >= cap && caveVeinTierDef(lvl + 2) ? "再往上引，洞府空间先得扩建。" : ""}`);
        checkDeath(state, "引灵脉时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-280 洞府独立空间：扩建 ----------
      if (args.kind === "spaceExpand") {
        const lvl = c.caveSpaceLevel ?? 0;
        const next = caveSpaceLevelDef(lvl + 1);
        if (!next) {
          hint(state, c.lifeNo, `洞府独立空间已经扩到顶（${lvl} 级）——袖里乾坤已成，再扩就是开天辟地了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atCave) {
          hint(state, c.lifeNo, "扩建独立空间要人在听涛洞府——空间是在你魂内/体内开辟的，人不到场，工匠无从下手。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < next.costStones) {
          hint(state, c.lifeNo, `扩建独立空间 ${next.level} 级「${next.name}」要 ${next.costStones} 灵石（开界石、稳空砂），你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const oreHeld = oreCountFor(c, next.oreId);
        if (oreHeld < next.oreCount) {
          hint(state, c.lifeNo, `扩建「${next.name}」还要矿石材料 ×${next.oreCount}（行囊现有 ${oreHeld}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        c.stones -= next.costStones;
        c.ores = { ...(c.ores ?? {}), [next.oreId]: oreHeld - next.oreCount };
        c.caveSpaceLevel = lvl + 1;
        pushLog(state, c.lifeNo, "shop", `🏯 独立空间扩建：第 ${next.level} 级「${next.name}」开辟完成（花灵石 ${next.costStones}、矿石材料 ×${next.oreCount}）——洞府自此是一方能长大的小天地：灵脉可升上限抬到 ${caveVeinCapTier(lvl + 1)} 层、洞府产材料量 +${cr.space.yieldBonusPctPerLevel * (lvl + 1)}%、离线修为封顶 ${cr.offline.capHoursBase + cr.space.offlineCapBonusHoursPerLevel * (lvl + 1)} 小时。空间是容量与上限，灵脉是等阶——两条线各走各的。`);
        checkDeath(state, "扩建洞府空间时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-281 洞府转化：投入特殊资源 ----------
      if (args.kind === "convertStart") {
        if (c.caveConvert) {
          hint(state, c.lifeNo, `转化炉里已经有一炉在炼了（${c.caveConvert.itemText} → ${c.caveConvert.toKind === "stones" ? "灵石" : "修为"} ${c.caveConvert.amount}${c.totalMonths >= c.caveConvert.readyMonth ? "，已经炼成、可以收取" : `，还差 ${c.caveConvert.readyMonth - c.totalMonths} 个月炼成`}）——一炉一炉来，先收了这炉再投新的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atCave) {
          hint(state, c.lifeNo, "投料进转化炉要人在听涛洞府——炉子安在洞府里。");
          await saveState(ctx, state); return toResponse(state);
        }
        const item = args.itemId ? caveConvertItemById(args.itemId) : undefined;
        if (!item) {
          hint(state, c.lifeNo, "转化炉只收战斗/探索得来的特殊材料（矿石与猎兽宝骨）——在洞府经营区选定一样再投。");
          await saveState(ctx, state); return toResponse(state);
        }
        const toKind = args.toKind ?? "stones";
        const held = oreCountFor(c, item.id);
        const count = Math.min(args.count ?? 1, cr.convert.maxItems, held);
        if (count <= 0) {
          hint(state, c.lifeNo, `行囊里没有「${item.name}」可投——挖矿、探索掉落与猎杀遗种得的宝骨都在 ores 材料通道里。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        const veinLvl = c.caveVeinLevel ?? 0;
        const ratePct = 100 + veinLvl * cr.convert.veinRateBonusPctPerLevel;
        const perItem = toKind === "stones" ? item.stonesValue : item.cultValue;
        const amount = Math.floor(perItem * count * ratePct / 100);
        c.ores = { ...(c.ores ?? {}), [item.id]: held - count };
        c.caveConvert = {
          readyMonth: c.totalMonths + cr.convert.cycleMonths,
          toKind, amount,
          itemText: `${item.name} ×${count}`,
        };
        pushLog(state, c.lifeNo, "shop", `🏯 洞府转化投料：「${item.name}」×${count} 投入转化炉，选定产出方向——${toKind === "stones" ? "灵石" : "修为"}（二选一、不可兼得）：按当刻灵脉 ${veinLvl} 层的转化率（${ratePct}%）锁定产出 ${amount}，${cr.convert.cycleMonths} 个月后炼成收取。妖材矿料在炉里化尽，换的是实打实的${toKind === "stones" ? "灵石" : "修为"}。`);
        checkDeath(state, "投料转化时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-281 洞府转化：收取 ----------
      if (args.kind === "convertCollect") {
        const conv = c.caveConvert;
        if (!conv) {
          hint(state, c.lifeNo, "转化炉是空的——先投一批矿石或宝骨进去炼。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atCave) {
          hint(state, c.lifeNo, "收取转化产出要回听涛洞府——炉子在洞府里，出炉的东西也得当面收。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.totalMonths < conv.readyMonth) {
          hint(state, c.lifeNo, `这一炉还没炼成：还差 ${conv.readyMonth - c.totalMonths} 个月——转化是慢功夫，催不得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.caveConvert = null;
        if (conv.toKind === "stones") {
          c.stones += conv.amount;
          pushLog(state, c.lifeNo, "shop", `🏯 转化出炉：${conv.itemText} 在炉中化尽，炼成灵石 +${conv.amount} 入账——战斗与探索得来的妖材矿料，就这样变成了能花的钱。`);
        } else {
          const gain = clampLifeCultGain(state, c, conv.amount);
          c.cultivation += gain;
          c.totalCultivation += gain;
          pushLog(state, c.lifeNo, "cultivate", `🏯 转化出炉：${conv.itemText} 在炉中化尽，炼成修为 +${gain} 入账${gain < conv.amount ? `（锁定产出 ${conv.amount}、本世修为上限钳制下实入 ${gain} 点）` : ""}——特殊资源不经坊市、不沾铜臭，直接化成了道行。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
