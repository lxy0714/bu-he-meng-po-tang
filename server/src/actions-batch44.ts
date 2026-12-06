// 轮回修仙跑团 — 第 44 批动作：灵石经济·尾段一簇——
// 坊市经营（U-301：建黑河坊、租金与摊位随宗门声望浮动，
// 与 U-276 自家开铺卖货分工不同——本项是经营坊市本身收
// 租）、探索商店/休息点兑换（U-307：灵石/气血/修为互换、
// 兑换比率按地点浮动）、宗门贡献兑换丹方炼器方（U-308：
// 贡献换丹方残页/炼器图谱涨副职熟练、换丹房配给）、贸易
// 外交筹码（U-313：花灵石换宗门影响力/情报/支持，与
// U-301 收租分工不同——本项是花钱换影响力）、宗门月度
// 预算取舍（U-314：修炼/培养弟子/扩建洞府三向分配、月
// 结执行，月收支账本身是 U-200 既有账、本项只立取舍分
// 配层）、轮回费用标价（U-319：费用在 actions-life 轮回
// 落定处扣，见彼处注释）、转生资本目标（U-320：产业攒
// 资本存入跨世资本账、攒满兑换传承点）。数值与文案全在
// 配置表 content/market-hall.json；月结（租金/预算）在
// state.settleMarketHall；柜台动作不耗行动点、不推进月
// 份（与第 43 批柜台同口径）；本文件无新增随机。

import { defineAction, z } from "@hatch/space-sdk";
import {
MARKET_HALL, SECT_ESTATE, exchangePackById, exchangeRatePctFor, hallLevelDef, hallStallsFor, recipeExchangeById,
} from "./data";
import {
checkDeath, clampLifeCultGain, craftProficiencyOf, loadState, notePendingEventBlock, pushLog, saveState, tradeGiveItem,
type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch44Actions = {

  marketHall: defineAction({
    description: "坊市经营与经济尾段（第 44 批）：hallBuild 在临渊坊市建/升黑河坊（U-301：租金与摊位随宗门声望浮动、月结收租）；exchange 在探索休息点做资源兑换（U-307：灵石换气血/气血换灵石/灵石换修为，比率按地点浮动）；recipeBuy 用宗门贡献兑换丹方炼器方（U-308：残页/图谱涨副职熟练、配给发丹药）；diplomacyInfluence/diplomacyIntel/diplomacySupport 花灵石做贸易外交（U-313：换宗门影响力/情报/支持折贡献）；budgetSet 设定宗门月度预算三向分配（U-314：修炼/培养弟子/扩建洞府，月结执行）；capitalDeposit/capitalRedeem 转生资本存入与兑换（U-320：跨世资本账攒满目标换传承点）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["hallBuild", "exchange", "recipeBuy", "diplomacyInfluence", "diplomacyIntel", "diplomacySupport", "budgetSet", "capitalDeposit", "capitalRedeem"]),
      packId: z.string().max(40).optional(),
      itemId: z.string().max(40).optional(),
      amount: z.number().int().min(1).max(1000000).optional(),
      cultPct: z.number().int().min(0).max(100).optional(),
      disciplePct: z.number().int().min(0).max(100).optional(),
      cavePct: z.number().int().min(0).max(100).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const mh = MARKET_HALL;
      const atMarket = c.locationId === "market";

      // ---------- U-301 建/升黑河坊 ----------
      if (args.kind === "hallBuild") {
        if (!atMarket) { hint(state, c.lifeNo, "黑河坊得在临渊坊市置办——先去坊市，再谈建坊收租。"); await saveState(ctx, state); return toResponse(state); }
        const cur = c.hallLevel ?? 0;
        const next = hallLevelDef(cur + 1);
        if (!next) { hint(state, c.lifeNo, `黑河坊已经升到顶（${cur} 级）了——摊位 ${hallStallsFor(cur, c.sectEvents?.sectPrestige ?? 0)} 个、租子月月入账，不必再扩。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < next.cost) { hint(state, c.lifeNo, `${cur === 0 ? "建" : "升"}黑河坊需 ${next.cost} 灵石，你只有 ${c.stones}——先攒够本钱。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= next.cost;
        c.hallLevel = next.level;
        if (typeof c.hallAnchorMonth !== "number" || c.hallAnchorMonth <= 0) c.hallAnchorMonth = c.totalMonths;
        const stalls = hallStallsFor(next.level, c.sectEvents?.sectPrestige ?? 0);
        pushLog(state, c.lifeNo, "shop", `🏘️ ${cur === 0 ? "建坊" : "扩坊"}：黑河坊${cur === 0 ? "在临渊坊市边上立了起来" : `扩到了 ${next.level} 级`}（花费 ${next.cost} 灵石）——眼下 ${stalls} 个摊位（基础 ${next.baseStalls} + 宗门声望 ${Math.floor(c.sectEvents?.sectPrestige ?? 0)} 每 ${mh.hall.prestigePerStall} 添 1 摊），每摊月租 ${next.rentPerStall} 灵石、按月结清。声望越高、摊位越多、租子越厚；这收的是整坊的租，与自家开一间铺子卖货（U-276）不是一回事。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-307 探索休息点兑换 ----------
      if (args.kind === "exchange") {
        const pack = args.packId ? exchangePackById(args.packId) : undefined;
        if (!pack) { hint(state, c.lifeNo, "先选定一桩兑换——灵石换气血、气血换灵石、灵石换修为，三样都在休息点的兑换牌上。"); await saveState(ctx, state); return toResponse(state); }
        const rate = exchangeRatePctFor(c.locationId);
        if (pack.kind === "stonesToHp") {
          if (c.stones < pack.costStones) { hint(state, c.lifeNo, `「${pack.name}」要 ${pack.costStones} 灵石，你只有 ${c.stones}。`); await saveState(ctx, state); return toResponse(state); }
          if (c.hp >= c.maxHp) { hint(state, c.lifeNo, "气血正满——这会儿调息也是白花灵石，等伤了再来。"); await saveState(ctx, state); return toResponse(state); }
          c.stones -= pack.costStones;
          const gain = Math.min(c.maxHp - c.hp, Math.floor(pack.hpGain * rate / 100));
          c.hp += gain;
          pushLog(state, c.lifeNo, "explore", `♨️ 休息点兑换「${pack.name}」：花 ${pack.costStones} 灵石调息回气血 +${gain}（此地兑换比率 ${rate}%${rate !== 100 ? "，地点不同、行情不同" : ""}）——探索半路有个能拿灵石换口气的地方，比硬撑着强。`);
        } else if (pack.kind === "hpToStones") {
          if (c.hp <= pack.hpCost) { hint(state, c.lifeNo, `「${pack.name}」要耗 ${pack.hpCost} 点气血，你眼下 ${c.hp} 点——换完就得倒下，不成。`); await saveState(ctx, state); return toResponse(state); }
          c.hp -= pack.hpCost;
          const gain = Math.floor(pack.stonesGain * rate / 100);
          c.stones += gain;
          pushLog(state, c.lifeNo, "explore", `♨️ 休息点兑换「${pack.name}」：耗气血 ${pack.hpCost} 点、换灵石 +${gain}（此地兑换比率 ${rate}%）——拿命换钱的买卖，只应急，不可常做。`);
        } else {
          if (c.stones < pack.costStones) { hint(state, c.lifeNo, `「${pack.name}」要 ${pack.costStones} 灵石，你只有 ${c.stones}。`); await saveState(ctx, state); return toResponse(state); }
          c.stones -= pack.costStones;
          const gain = clampLifeCultGain(state, c, Math.floor(pack.cultGain * rate / 100));
          c.cultivation += gain;
          c.totalCultivation += gain;
          pushLog(state, c.lifeNo, "explore", `♨️ 休息点兑换「${pack.name}」：花 ${pack.costStones} 灵石燃石悟道，修为 +${gain}（此地兑换比率 ${rate}%${gain < Math.floor(pack.cultGain * rate / 100) ? "、本世修为上限钳制下实入" : ""}）——小额应急可以，指望它修成大道，不如老老实实打坐。`);
        }
        checkDeath(state, "休息点兑换时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-308 宗门贡献兑换 ----------
      if (args.kind === "recipeBuy") {
        if (!c.sectRankId) { hint(state, c.lifeNo, "贡献兑换是宗门库房的买卖——你尚未入宗门，贡献账上没你的名字。"); await saveState(ctx, state); return toResponse(state); }
        const item = args.itemId ? recipeExchangeById(args.itemId) : undefined;
        if (!item) { hint(state, c.lifeNo, "先选定要换的东西——丹方残页、炼器图谱、丹房配给，都在库房兑换牌上。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.sectContrib ?? 0) < item.contribCost) { hint(state, c.lifeNo, `「${item.name}」要宗门贡献 ${item.contribCost}，你现有 ${c.sectContrib ?? 0}——先做差事攒贡献。`); await saveState(ctx, state); return toResponse(state); }
        c.sectContrib = (c.sectContrib ?? 0) - item.contribCost;
        if (item.craftKind) {
          c.craftBonusProf = { ...(c.craftBonusProf ?? {}), [item.craftKind]: (c.craftBonusProf?.[item.craftKind] ?? 0) + item.profGain };
          const label = item.craftKind === "alchemy" ? "炼丹" : "炼器";
          pushLog(state, c.lifeNo, "sect", `📜 贡献兑换：「${item.name}」以宗门贡献 ${item.contribCost} 换下——研读之后${label}熟练 +${item.profGain}（现 ${craftProficiencyOf(c, item.craftKind)}）。丹方炼器方本就是拿贡献换的真传，灵石在库房里可买不来。`);
        } else {
          tradeGiveItem(c, "pill", "heal", 1);
          pushLog(state, c.lifeNo, "sect", `📜 贡献兑换：「${item.name}」以宗门贡献 ${item.contribCost} 换下——丹房按配给发下「回春丹」×1 入丹药囊。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-313 贸易外交 ----------
      if (args.kind === "diplomacyInfluence" || args.kind === "diplomacySupport") {
        if (!c.sectRankId) { hint(state, c.lifeNo, "外交周旋是替宗门办事——你尚未入宗门，花灵石也换不来宗门的影响力。"); await saveState(ctx, state); return toResponse(state); }
        const per = args.kind === "diplomacyInfluence" ? mh.diplomacy.influenceStonesPerStep : mh.diplomacy.supportStonesPerStep;
        const amount = args.amount ?? 0;
        if (amount < per) { hint(state, c.lifeNo, `这桩周旋起步就得 ${per} 灵石一份——${amount} 灵石，人家连茶都不会上。`); await saveState(ctx, state); return toResponse(state); }
        if (amount > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，拿不出 ${amount}。`); await saveState(ctx, state); return toResponse(state); }
        const steps = Math.floor(amount / per);
        const spent = steps * per;
        c.stones -= spent;
        if (args.kind === "diplomacyInfluence") {
          const cap = SECT_ESTATE.wars.sectWar.prestigeCap;
          const before = c.sectEvents?.sectPrestige ?? 0;
          if (c.sectEvents) c.sectEvents.sectPrestige = Math.min(cap, before + steps * mh.diplomacy.influenceGainPerStep);
          const gained = (c.sectEvents?.sectPrestige ?? 0) - before;
          pushLog(state, c.lifeNo, "sect", `🤝 贸易外交：以 ${spent} 灵石疏通商路、结好邻宗——宗门声望 +${gained}（现 ${Math.floor(c.sectEvents?.sectPrestige ?? 0)}${gained < steps * mh.diplomacy.influenceGainPerStep ? "，声望已近上限、溢出的不记" : ""}）。灵石不只是买东西的钱，也是门里门外周旋的筹码。`);
        } else {
          const gain = steps * mh.diplomacy.supportContribPerStep;
          c.sectContrib = (c.sectContrib ?? 0) + gain;
          pushLog(state, c.lifeNo, "sect", `🤝 门内周旋：以 ${spent} 灵石打点上下、换同门支持——折成宗门贡献 +${gain}（现 ${c.sectContrib}）。钱花在人情上，账记在贡献里。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "diplomacyIntel") {
        if (!atMarket) { hint(state, c.lifeNo, "买情报得去临渊坊市——茶楼酒肆里消息最灵通的地方就在那儿。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < mh.diplomacy.intelCost) { hint(state, c.lifeNo, `一条像样的情报要 ${mh.diplomacy.intelCost} 灵石，你只有 ${c.stones}。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= mh.diplomacy.intelCost;
        c.tavernIntel = (c.tavernIntel ?? 0) + 1;
        pushLog(state, c.lifeNo, "sect", `🤝 买情报：花 ${mh.diplomacy.intelCost} 灵石从坊市掮客手里买下一条情报（情报存量 ${c.tavernIntel}）——灵石开路，消息自来，这也是周旋的一种。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-314 宗门月度预算 ----------
      if (args.kind === "budgetSet") {
        if (!c.sectRankId) { hint(state, c.lifeNo, "月度预算是宗门的账——你尚未入宗门，无从分配。"); await saveState(ctx, state); return toResponse(state); }
        const cult = args.cultPct ?? 0, disc = args.disciplePct ?? 0, cave = args.cavePct ?? 0;
        if (cult + disc + cave === 0) {
          c.budgetAlloc = null;
          pushLog(state, c.lifeNo, "sect", "📊 宗门月度预算：已撤下预算分配——往后月结不再自动拨付，三处用度各自临时支应。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (cult + disc + cave !== 100) { hint(state, c.lifeNo, `三向分配得凑满 100%（现 ${cult + disc + cave}%）——修炼、培养弟子、扩建洞府，钱就这么多，多一分少一分都得对上账。`); await saveState(ctx, state); return toResponse(state); }
        c.budgetAlloc = { cult, disciple: disc, cave };
        if (typeof c.budgetAnchorMonth !== "number" || c.budgetAnchorMonth <= 0) c.budgetAnchorMonth = c.totalMonths;
        pushLog(state, c.lifeNo, "sect", `📊 宗门月度预算立账：修炼 ${cult}% / 培养弟子 ${disc}% / 扩建洞府 ${cave}%——每月至多拨 ${mh.budget.monthlyCap} 灵石按此分配执行（账上不足按余额封顶、同比例缩）。取舍从这个月开始算数。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-320 转生资本 ----------
      if (args.kind === "capitalDeposit") {
        const amount = args.amount ?? 0;
        if (amount < 1) { hint(state, c.lifeNo, "先填一笔要存入的灵石数——转生资本账在坊市面板的资本一栏里办。"); await saveState(ctx, state); return toResponse(state); }
        if (amount > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，存不了 ${amount} 进转生资本账。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= amount;
        state.capitalFund = (state.capitalFund ?? 0) + amount;
        pushLog(state, c.lifeNo, "shop", `💰 转生资本存入 ${amount} 灵石（资本账共 ${state.capitalFund} / 目标 ${mh.capital.target}）——这笔钱不随轮回散去，是产业一世世攒下的转生本钱；攒满目标，可兑换传承点 +${mh.capital.legacyReward}。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "capitalRedeem") {
        const fund = state.capitalFund ?? 0;
        if (fund < mh.capital.target) { hint(state, c.lifeNo, `转生资本还差 ${mh.capital.target - fund} 灵石才满 ${mh.capital.target} 的目标——先靠产业慢慢攒。`); await saveState(ctx, state); return toResponse(state); }
        state.capitalFund = fund - mh.capital.target;
        c.legacyPoints = (c.legacyPoints ?? 0) + mh.capital.legacyReward;
        pushLog(state, c.lifeNo, "shop", `💰 转生资本兑换：资本账满 ${mh.capital.target} 灵石，兑成传承点 +${mh.capital.legacyReward}（余 ${c.legacyPoints}）——凡人期与产业攒下的本钱，到这一刻才算真换成了跨世的底气（资本账余 ${state.capitalFund}）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
