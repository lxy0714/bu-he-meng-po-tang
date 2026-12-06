// 轮回修仙跑团 — 灵石经济扩展动作（第 6 批，配置表
// content/spirit-economy.json）：
// - U-287 坊市散修起家链：飞瀑/凡村捞鱼饵（耗 1 月）→ 坊市卖饵
//   得第一桶金；饵价固定小额，前期是爬坡、后期收益占比自然下
//   降；攒够配置目标灵石后日志给出「投炼丹/炼器」的下一步指引
//   （炼丹炼器走既有副职/锻造系统，本动作不另造产出）。
// - U-289 坊市跑商倒卖：货物在产地买入、销地卖出，买卖报价按
//   累计月份行情浮动（content.ts 的 tradeBuyQuote/tradeSellQuote
//   纯函数，respond 展示与结算同源）；持有上限读配置，防无限囤。
// - U-290 炼药产出变现：丹药囊里的丹药在坊市按品质价直售——
//   品质倍率随炼丹熟练度等级（既有 U-482 等级）查配置表；与
//   Q17 寄卖（每周一次、随机价）是两条渠道并存。拍卖场一面依
//   赖 U-292（P1 未实现），未在此虚构场所。
// - U-304 安全补给点：坊市茶棚/飞瀑灵泉歇脚——不耗月份（不耗
//   寿元）、只回气血与小额灵石，每月次数上限读配置。
// - U-411 安全补给点（商店与灵泉面）：与 U-304 同一补给点机
//   制的补给内容补全——补给另给丹药一颗（配置 pill/pill-
//   Count，进丹药囊）；补给点可多次触发（每月限次）且不耗
//   寿元，补给收益明确不进 U-386 收益衰减计算。
// - U-305 丹药存折：丹药第三种去向——从丹药囊存入存折，攒够
//   配置点数在坊市换一件一阶法宝（既有法宝池 grantArtifact，
//   门槛封存口径同锻造产出）。
// - U-306 材料向上合成：同阶矿石 3 块合 1 块高一阶（1–6 阶）；
//   7 阶九炼合一：9 块 7 阶合炼出一件 7 阶法宝（既有法宝池）。
//   合成只升材料品阶，不改丹药配方；耗时与行动点同锻造（副职档）。
// 一切拦截（不在场/资源不足/次数已满）都记明示原因的提示日志、
// 状态分毫不动，沿本项目明示口径，绝不静默失败。

import { defineAction, z } from "@hatch/space-sdk";
import {
FORGE, SHOP, SPIRIT_ECONOMY, cashPillQualityMult, craftSigninTierFor, forgeCandidatesFor, forgeTierByTier,
locById, pillVaultPoints, supplyPointAt, tradeBuyQuote, tradeGoodById, tradeSellQuote,
} from "./data";
import {
advanceActionMonths, checkDeath, craftLevelFor, grantArtifact, loadState,
notePendingEventBlock, oreCountFor, pushLog, removeArtifactBonus, rngForNext, saveState, spendActionPoints,
type Character, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";
import { uniformTable, weighted } from "./rng";

function hint(state: GameState, lifeNo: number, text: string): void {
  pushLog(state, lifeNo, "hint", text);
}

const PILL_KEYS = ["heal", "cult", "brk"] as const;
type PillKey = (typeof PILL_KEYS)[number];

export const tradeActions = {
  livelihood: defineAction({
    description: "灵石经济扩展（第 6 批）：gatherBait 在飞瀑/凡村捞鱼饵（耗 1 月，U-287 起家链）、sellBait 在坊市卖出全部鱼饵；tradeBuy/tradeSell 跑商倒卖（U-289：产地买入、销地卖出，报价按月行情浮动、持有有上限）；cashPill 在坊市按炼丹品质价直售一颗自炼丹药（U-290）；supply 在坊市茶棚/飞瀑灵泉歇脚补给（U-304/U-411：不耗寿元、回血与小额灵石外加丹药一颗、每月限次、补给不进收益衰减）；stashPill 把一颗丹药存入丹药存折、exchangeVault 攒够点数换法宝（U-305）；synthesize 矿石向上合成（U-306：低阶三合一、七阶九炼合一出法宝）。",
    request: z.object({
      kind: z.enum(["gatherBait", "sellBait", "tradeBuy", "tradeSell", "cashPill", "supply", "stashPill", "exchangeVault", "synthesize"]),
      goodId: z.string().max(40).optional(),
      pill: z.enum(["heal", "cult", "brk"]).optional(),
      qty: z.number().int().min(1).max(20).optional(),
      tier: z.number().int().min(1).max(7).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const SE = SPIRIT_ECONOMY;
      const locName = locById(c.locationId)?.name ?? c.locationId;

      if (args.kind === "gatherBait") {
        if (!SE.bait.gatherLocationIds.includes(c.locationId)) {
          hint(state, c.lifeNo, `捞鱼饵要去飞瀑或凡村的水边——你现在在${locName}，水里没有饵。`);
        } else {
          const n = rngForNext(state, "bait:gather").int(SE.bait.gatherMin, SE.bait.gatherMax);
          c.bait = (c.bait ?? 0) + n;
          pushLog(state, c.lifeNo, "shop", `🎣 在${locName}水边翻石摸螺，捞得鱼饵 ${n} 份（现有 ${c.bait} 份）——拿到临渊坊市能卖几个钱，是散修起家的第一桶金。`);
          advanceActionMonths(state, "rest");
          checkDeath(state, "捞鱼饵时寿元耗尽");
        }
      }

      if (args.kind === "sellBait") {
        if (c.locationId !== "market") {
          hint(state, c.lifeNo, "卖鱼饵要去临渊坊市的渔具摊——你现在不在坊市。");
        } else if ((c.bait ?? 0) <= 0) {
          hint(state, c.lifeNo, "手里一份鱼饵都没有——先去飞瀑或凡村的水边捞些来。");
        } else {
          const gain = (c.bait ?? 0) * SE.bait.price;
          const had = c.bait ?? 0;
          c.bait = 0;
          c.stones += gain;
          pushLog(state, c.lifeNo, "shop", `把 ${had} 份鱼饵卖给坊市渔具摊，得灵石 +${gain}（每份 ${SE.bait.price}）。${c.stones >= SE.bait.chainStoneGoal ? `手头灵石已攒过 ${SE.bait.chainStoneGoal}——起家的第一桶金够了：接下来把灵石投进炼丹（坊市买丹/开炉炼丹）与炼器（矿行买矿、锻造台开炉），卖成品赚的才是长久钱。` : `离起家目标 ${SE.bait.chainStoneGoal} 灵石还差 ${SE.bait.chainStoneGoal - c.stones}，再捞几趟饵、或兼做副职攒一攒。`}`);
        }
      }

      if (args.kind === "tradeBuy" || args.kind === "tradeSell") {
        const good = args.goodId ? tradeGoodById(args.goodId) : undefined;
        const qty = args.qty ?? 1;
        if (!good) {
          hint(state, c.lifeNo, "跑商货物不明——在坊市页的跑商栏里选定货物再来。");
        } else if (args.kind === "tradeBuy") {
          const held = c.tradeGoods?.[good.id] ?? 0;
          const quote = tradeBuyQuote(c.totalMonths, good);
          const buyLocName = locById(good.buyLocationId)?.name ?? good.buyLocationId;
          if (c.locationId !== good.buyLocationId) {
            hint(state, c.lifeNo, `「${good.name}」要在${buyLocName}进货（本月价 ${quote} 灵石/件）——你现在在${locName}。`);
          } else if (held + qty > SE.trade.holdCap) {
            hint(state, c.lifeNo, `行囊装不下：${good.name}至多随身 ${SE.trade.holdCap} 件，你已有 ${held} 件，先卖掉些再进货。`);
          } else if (c.stones < quote * qty) {
            hint(state, c.lifeNo, `灵石不足：${good.name}本月进价 ${quote}/件，买 ${qty} 件要 ${quote * qty}，你只有 ${c.stones}。`);
          } else {
            c.stones -= quote * qty;
            c.tradeGoods = { ...(c.tradeGoods ?? {}), [good.id]: held + qty };
            pushLog(state, c.lifeNo, "shop", `🚚 跑商进货：在${buyLocName}以 ${quote} 灵石/件买入「${good.name}」×${qty}（现有 ${held + qty} 件）——运到${locById(good.sellLocationId)?.name ?? good.sellLocationId}出手，本月那边的价是 ${tradeSellQuote(c.totalMonths, good)} 灵石/件，价随月变，觉得不划算就压一压货。`);
          }
        } else {
          const held = c.tradeGoods?.[good.id] ?? 0;
          const quote = tradeSellQuote(c.totalMonths, good);
          const sellLocName = locById(good.sellLocationId)?.name ?? good.sellLocationId;
          if (c.locationId !== good.sellLocationId) {
            hint(state, c.lifeNo, `「${good.name}」要在${sellLocName}出手（本月价 ${quote} 灵石/件）——你现在在${locName}。`);
          } else if (held < qty) {
            hint(state, c.lifeNo, `手里「${good.name}」只有 ${held} 件，卖不出 ${qty} 件——先去${locById(good.buyLocationId)?.name ?? good.buyLocationId}进货。`);
          } else {
            c.tradeGoods = { ...(c.tradeGoods ?? {}), [good.id]: held - qty };
            c.stones += quote * qty;
            pushLog(state, c.lifeNo, "shop", `🚚 跑商出货：在${sellLocName}以 ${quote} 灵石/件卖出「${good.name}」×${qty}，入账灵石 +${quote * qty}（余 ${held - qty} 件）。跑商赚的是价差与脚程，灵石回笼后别忘了反哺修炼。`);
          }
        }
      }

      if (args.kind === "cashPill") {
        const pill: PillKey = args.pill ?? "heal";
        const level = craftLevelFor(c, "alchemy");
        const mult = cashPillQualityMult(level);
        const price = Math.max(1, Math.floor(SHOP[pill].base * mult));
        if (c.locationId !== "market") {
          hint(state, c.lifeNo, "丹药变现要去临渊坊市——你现在不在坊市。");
        } else if (c.pills[pill] <= 0) {
          hint(state, c.lifeNo, `丹药囊里没有「${SHOP[pill].name}」可卖——先炼一炉或买一颗。`);
        } else {
          c.pills[pill] -= 1;
          c.stones += price;
          pushLog(state, c.lifeNo, "shop", `把一颗自炼的「${SHOP[pill].name}」在坊市直售变现，入账灵石 +${price}（炼丹熟练度 Lv${level}，品质价 ×${mult}——炼丹等级越高，自家产出的成色越值钱）。`);
        }
      }

      if (args.kind === "supply") {
        const point = supplyPointAt(c.locationId);
        const used = c.supplyMonth === c.totalMonths ? (c.supplyUses ?? 0) : 0;
        if (!point) {
          hint(state, c.lifeNo, `这里没有安全补给点——坊市茶棚与飞瀑灵泉可以歇脚补给，你现在在${locName}。`);
        } else if (used >= SE.supply.maxPerMonth) {
          hint(state, c.lifeNo, `${point.name}本月已补给 ${used} 次（每月至多 ${SE.supply.maxPerMonth} 次）——补给点只作保底，下月再来。`);
        } else {
          const heal = Math.floor(c.maxHp * SE.supply.hpPct / 100);
          const before = c.hp;
          c.hp = Math.min(c.maxHp, c.hp + heal);
          c.stones += SE.supply.stones;
          // U-411：补给另给丹药一颗（配置 pill/pillCount，进丹
          // 药囊）——补给全程不耗月份、不折寿元，且补给收益不
          // 进 U-386 收益衰减计算（直发、不走 applyEffects）。
          c.pills[SE.supply.pill] += SE.supply.pillCount;
          c.supplyMonth = c.totalMonths;
          c.supplyUses = used + 1;
          pushLog(state, c.lifeNo, "rest", `🏮 在${point.name}歇脚补给：喝口热茶、就着泉气调息，气血恢复 ${c.hp - before} 点，店家还塞了 ${SE.supply.stones} 灵石的零碎活钱，又匀出一颗「${SHOP[SE.supply.pill].name}」塞进你的丹药囊（本月第 ${used + 1}/${SE.supply.maxPerMonth} 次；补给不耗月份、不折寿元，不进收益衰减，只作保底，不给修为与碎片）。`);
        }
      }

      if (args.kind === "stashPill") {
        const pill: PillKey = args.pill ?? "heal";
        if (c.pills[pill] <= 0) {
          hint(state, c.lifeNo, `丹药囊里没有「${SHOP[pill].name}」可存——先备下一颗再说。`);
        } else {
          c.pills[pill] -= 1;
          if (!c.pillVault) c.pillVault = { heal: 0, cult: 0, brk: 0 };
          c.pillVault[pill] += 1;
          pushLog(state, c.lifeNo, "shop", `把一颗「${SHOP[pill].name}」存入丹药存折（存折现值 ${pillVaultPoints(c.pillVault)} 点，攒满 ${SE.pillVault.exchangePoints} 点可在坊市换一件法宝）——丹药的第三条去向：不吃、不卖，存着换法宝。`);
        }
      }

      if (args.kind === "exchangeVault") {
        const vault: Character["pillVault"] = c.pillVault ?? { heal: 0, cult: 0, brk: 0 };
        const points = pillVaultPoints(vault);
        const tierDef = FORGE.tiers[0];
        const candidates = tierDef ? forgeCandidatesFor(tierDef).filter((a) => a.id !== c.artifactId) : [];
        if (c.locationId !== "market") {
          hint(state, c.lifeNo, "拿存折换法宝要去临渊坊市的宝行——你现在不在坊市。");
        } else if (points < SE.pillVault.exchangePoints) {
          hint(state, c.lifeNo, `存折点数不够：现有 ${points} 点，换法宝要 ${SE.pillVault.exchangePoints} 点（回春丹 1 点/聚气丹 2 点/破境丹 3 点）——再存几颗丹药。`);
        } else if (candidates.length === 0) {
          hint(state, c.lifeNo, "宝行柜上这一阶的法宝只剩你正持有的那件，无可兑换——存折点数原样保留。");
        } else {
          // 按点数从存折扣丹（回春→聚气→破境顺序），扣满兑换点数为止。
          let remaining = SE.pillVault.exchangePoints;
          const spent: string[] = [];
          for (const k of PILL_KEYS) {
            const per = SE.pillVault.points[k];
            while (remaining > 0 && vault[k] > 0) { vault[k] -= 1; remaining -= per; spent.push(SHOP[k].name); }
          }
          c.pillVault = vault;
          const def = weighted(rngForNext(state, "vault:exchange"), uniformTable(candidates));
          const oldName = c.artifactId ? c.artifactName : "";
          if (c.artifactId && c.artifactBonusApplied) removeArtifactBonus(c, c.artifactId);
          const sealed = grantArtifact(state, c, def);
          pushLog(state, c.lifeNo, "shop", `🏺 丹药存折兑换：交出存折里的丹药（${spent.join("、")}，共 ${SE.pillVault.exchangePoints} 点），宝行换给你法宝「${def.name}」——${def.desc}${oldName ? `原先的本命法宝「${oldName}」灵光散尽、就此让位。` : ""}${sealed ? "但此宝境界门槛未达，先行封存，达境后自动解封。" : "法宝认主，属性加成即刻生效。"}`);
        }
      }

      if (args.kind === "synthesize") {
        const tierNo = args.tier ?? 1;
        const tierDef = forgeTierByTier(tierNo);
        if (!tierDef) {
          hint(state, c.lifeNo, "合成品阶不明——在副职页的材料合成栏里选定品阶再来。");
        } else if (tierNo < 7) {
          const next = forgeTierByTier(tierNo + 1);
          if (!next) {
            hint(state, c.lifeNo, "这一阶之上再无更高阶矿石可合。");
          } else if (oreCountFor(c, tierDef.id) < 3) {
            hint(state, c.lifeNo, `材料不足：${tierDef.tier}阶「${tierDef.name}」要 3 块合 1 块${next.tier}阶「${next.name}」，你只有 ${oreCountFor(c, tierDef.id)} 块。`);
          } else if (!spendActionPoints(state, "craft")) {
            // 行动点不足：spendActionPoints 已记明示原因。
          } else {
            c.ores[tierDef.id] = oreCountFor(c, tierDef.id) - 3;
            c.ores[next.id] = oreCountFor(c, next.id) + 1;
            pushLog(state, c.lifeNo, "forge_ok", `⚗️ 材料合成：3 块${tierDef.tier}阶「${tierDef.name}」三合一，熔炼成 1 块${next.tier}阶「${next.name}」（现有 ${c.ores[next.id]} 块）——边角料向上攒，囤积本身就是成长。`);
            advanceActionMonths(state, "craft");
            checkDeath(state, "材料合成时寿元耗尽");
          }
        } else {
          const candidates = forgeCandidatesFor(tierDef).filter((a) => a.id !== c.artifactId);
          if (oreCountFor(c, tierDef.id) < 9) {
            hint(state, c.lifeNo, `九炼合一材料不足：7 阶「${tierDef.name}」要 9 块，你只有 ${oreCountFor(c, tierDef.id)} 块。`);
          } else if (candidates.length === 0) {
            hint(state, c.lifeNo, "七阶能炼的法宝只剩你正持有的那件——九炼合一无从下手，矿石原样保留。");
          } else if (!spendActionPoints(state, "craft")) {
            // 行动点不足：spendActionPoints 已记明示原因。
          } else {
            c.ores[tierDef.id] = oreCountFor(c, tierDef.id) - 9;
            const def = weighted(rngForNext(state, "synthesize:artifact"), uniformTable(candidates));
            const oldName = c.artifactId ? c.artifactName : "";
            if (c.artifactId && c.artifactBonusApplied) removeArtifactBonus(c, c.artifactId);
            const sealed = grantArtifact(state, c, def);
            pushLog(state, c.lifeNo, "forge_ok", `⚗️ 九炼合一：9 块 7 阶「${tierDef.name}」入炉九炼，绝世宝光冲霄——法宝「${def.name}」炼成认主！${oldName ? `原先的本命法宝「${oldName}」灵光散尽、就此让位。` : ""}${sealed ? "但此宝境界门槛未达，先行封存，达境后自动解封。" : "法宝认主，属性加成即刻生效。"}`);
            advanceActionMonths(state, "craft");
            checkDeath(state, "九炼合一时寿元耗尽");
          }
        }
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // U-481 副职日常签到领奖：连续签到跨档时由 state.ts 的
  // maybeAdvanceCraftSignin 置下待领档，本动作只管领取——灵石
  // 或矿石二选一、只领一次；无待领档时只记明示提示、状态不动。
  // 领取不耗月份、不耗行动点（签到是对已完成营生的追认）。
  craftSignin: defineAction({
    description: "副职日常签到领奖（U-481）：连续每月完成副职营生不断签可跨签到档（配置表 spirit-economy.json craftSignin），跨档后在此领取该档奖励——灵石或对应阶矿石二选一，只领一次；无待领档时不改变任何状态。",
    request: z.object({
      kind: z.enum(["stones", "ore"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const pending = c.craftSigninPendingStreak ?? 0;
      const tier = pending > 0 ? craftSigninTierFor(pending) : null;
      if (!tier || tier.streak !== pending) {
        hint(state, c.lifeNo, `🗓️ 副职签到：眼下没有待领的签到档奖励——每月落定一回副职营生记一签，连续签到跨档（第 1/2/3/4/5 档）时奖励在此待领（当前连续 ${c.craftSigninStreak ?? 0} 个月）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      c.craftSigninPendingStreak = 0;
      if (args.kind === "stones") {
        c.stones += tier.stones;
        pushLog(state, c.lifeNo, "shop", `🗓️ 副职签到领奖（第 ${tier.streak} 档）：你选了灵石——签到簿上这一档的赏格落袋，灵石 +${tier.stones}（连续签到 ${c.craftSigninStreak} 个月不断签的回响）。`);
      } else {
        const ore = forgeTierByTier(tier.oreTier);
        if (!ore) { await saveState(ctx, state); return toResponse(state); }
        c.ores[ore.id] = oreCountFor(c, ore.id) + tier.oreCount;
        pushLog(state, c.lifeNo, "shop", `🗓️ 副职签到领奖（第 ${tier.streak} 档）：你选了材料——${ore.tier}阶矿石「${ore.name}」×${tier.oreCount} 入行囊（现有 ${c.ores[ore.id]} 块；连续签到 ${c.craftSigninStreak} 个月不断签的回响）。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
