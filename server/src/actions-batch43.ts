// 轮回修仙跑团 — 第 43 批动作：灵石经济·交易钱庄赌坊一簇——
// 交易坊（U-291：玩家定价上架、至多 5 件、到期下架、成交手
// 续费 8%，规则补在既有寄卖之外的新托管渠道，与 Q17 每周寄
// 卖并存）、万宝楼拍卖（U-292：半期一拍、出价冻结灵石、跨
// 期结算、成交手续费 8%）、市井摆摊（U-293：无手续费无上限
// 无下架期、成交不确定）、钱庄活期（U-294：年利率 0.1%）/
// 定期（U-295：10–100 游戏年单利、提前支取按活期计息）/转
// 账（U-296：上限 50,000、手续费 2%，对象为 NPC/宗门/家
// 族账户）、赌坊（U-297：赌局按月轮换、单月下注上限、期望
// 收益 <1）、赌石切源（U-298：买石 → d150 鉴别分档）、集市
// 议价（U-299：d150 议价、失败惹恼商人到次月）、跨界以物
// 易物（U-300：与天庭/地府交易方物换物、价随好感与 d150
// 浮动）。数值与文案全在配置表 content/trade-bank.json；月
// 结（挂单/拍卖/利息）在 state.settleTradeBank；柜台动作不
// 耗行动点、不推进月份（与转化收取等即时动作同口径——交易
// 坊「至多 5 件」若按 craft 行动点计价，年 cap 内根本挂不
// 满；各线的滥用上限由件数/单月下注/每月一易/惹恼期各自
// 封顶）；本文件新随机全部走只读快照种子（计数器/月份），
// 不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
TRADE_BANK, barterPartyById, locById, tradeItemDef,
} from "./data";
import {
SAVE_ID, auctionLotForPeriod, auctionPeriodFor, checkDeath, clampLifeCultGain, loadState, notePendingEventBlock, pushLog, saveState, tradeGiveItem, tradeHeldCount, tradeTakeItem,
type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

/** 第 43 批：d150 一掷（只读快照种子：种子只读计数/月份，不取 rngSeq）。 */
function rollD150(_state: GameState, lifeNo: number, tag: string, seq: number): number {
  const rng = new SeededRng(makeSeed(SAVE_ID, lifeNo, tag, seq));
  return 1 + Math.floor(rng.next() * 150);
}

export const batch43Actions = {

  tradeBank: defineAction({
    description: "交易钱庄赌坊（第 43 批）：list 把一件行囊物品按自定价挂上交易坊（U-291：至多 5 件、到期下架、成交扣 8% 手续费）或市井摆摊（U-293：无手续费无上限、成交不确定）；unlist 撤下一件挂单退回行囊；bid 在万宝楼拍卖会出价（U-292：出价 + 8% 手续费一并冻结、跨期落槌、落败全额解冻）；bankDeposit/bankWithdraw 钱庄活期存取（U-294：年利率 0.1%）；fixedDeposit/fixedWithdraw 钱庄定期存取（U-295：10–100 游戏年单利、提前支取按活期计息）；transfer 向 NPC/宗门/家族账户转账（U-296：上限 50,000、手续费 2%）；gambleBet 在赌坊下注本月轮换赌局（U-297：单月下注有上限）；gstoneBuy 买源石并当场切源（U-298：d150 鉴别分档）；haggleSell 在集市议价卖出药材/兽材一件（U-299：d150 议价、失败按低价成交且商人惹恼到次月）；barter 与天庭/地府交易方以物易物（U-300：每方每月一易、所得随好感与 d150 浮动）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["list", "unlist", "bid", "bankDeposit", "bankWithdraw", "fixedDeposit", "fixedWithdraw", "transfer", "gambleBet", "gstoneBuy", "haggleSell", "barter"]),
      venue: z.enum(["hall", "stall"]).optional(),
      itemKind: z.string().max(20).optional(),
      itemId: z.string().max(60).optional(),
      price: z.number().int().min(1).max(1000000).optional(),
      listingId: z.number().int().min(1).optional(),
      amount: z.number().int().min(1).max(1000000).optional(),
      years: z.number().int().min(1).max(200).optional(),
      targetKind: z.enum(["npc", "sect", "family"]).optional(),
      npcId: z.string().max(60).optional(),
      stoneId: z.string().max(60).optional(),
      partyId: z.string().max(60).optional(),
      offerIdx: z.number().int().min(0).max(9).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const tb = TRADE_BANK;
      const atMarket = c.locationId === "market";
      const needMarket = async (): Promise<boolean> => {
        if (atMarket) return true;
        hint(state, c.lifeNo, "这一摊买卖得去临渊坊市办——交易坊、万宝楼、钱庄、赌坊都开在坊市里。");
        await saveState(ctx, state);
        return false;
      };

      // ---------- U-291/U-293 挂单 ----------
      if (args.kind === "list") {
        if (!(await needMarket())) return toResponse(state);
        const venue = args.venue ?? "hall";
        const def = args.itemKind && args.itemId ? tradeItemDef(args.itemKind, args.itemId) : undefined;
        if (!def) { hint(state, c.lifeNo, "先选定一件要卖的东西——灵草、丹药、矿石宝骨、灵鱼、加工成品都能挂。"); await saveState(ctx, state); return toResponse(state); }
        const price = args.price ?? 0;
        if (price < 1) { hint(state, c.lifeNo, "挂单得有个价——在交易面板里填好价钱再挂。"); await saveState(ctx, state); return toResponse(state); }
        const listings = c.tradeListings ?? [];
        if (venue === "hall" && listings.filter((l) => l.kind === "hall").length >= tb.hall.maxListings) {
          hint(state, c.lifeNo, `交易坊一家至多挂 ${tb.hall.maxListings} 件——先撤下一件、或等哪件卖出/下架再挂新的。市井摆摊倒是不限件数（就是卖得慢）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (tradeHeldCount(c, def.itemKind, def.itemId) <= 0) { hint(state, c.lifeNo, `行囊里没有「${def.name}」可挂——先攒下再说。`); await saveState(ctx, state); return toResponse(state); }
        const taken = tradeTakeItem(c, def.itemKind, def.itemId);
        if (!taken.ok) { hint(state, c.lifeNo, `行囊里没有「${def.name}」可挂——先攒下再说。`); await saveState(ctx, state); return toResponse(state); }
        const seq = (c.tradeListingSeq ?? 0) + 1;
        c.tradeListingSeq = seq;
        c.tradeListings = [...listings, {
          id: seq, kind: venue, itemKind: def.itemKind, itemId: def.itemId, name: def.name,
          price, listedMonth: c.totalMonths, settledMonth: c.totalMonths,
          ...(taken.brkTier ? { brkTier: taken.brkTier } : {}),
        }];
        pushLog(state, c.lifeNo, "shop", venue === "hall"
          ? `🏪 交易坊上架：「${def.name}」定价 ${price} 灵石挂出（参考价 ${def.refValue}）——坊里托管代卖，至多挂 ${tb.hall.shelfMonths} 个月、成交扣 ${tb.hall.feePct}% 手续费，到期没卖出就下架退回。`
          : `🧺 市井摆摊：「${def.name}」定价 ${price} 灵石在摊上摆出（参考价 ${def.refValue}）——摆摊不收手续费、不限件数、也不下架，代价是买家全凭缘分、没有兜底价，急用钱别指望它。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-291/U-293 撤单 ----------
      if (args.kind === "unlist") {
        const listings = c.tradeListings ?? [];
        const target = listings.find((l) => l.id === args.listingId);
        if (!target) { hint(state, c.lifeNo, "这件挂单已经不在了——卖掉了、下架了，或本就没挂过。"); await saveState(ctx, state); return toResponse(state); }
        tradeGiveItem(c, target.itemKind, target.itemId, 1, target.brkTier);
        c.tradeListings = listings.filter((l) => l.id !== target.id);
        pushLog(state, c.lifeNo, "shop", `${target.kind === "hall" ? "🏪 交易坊撤单" : "🧺 摆摊收摊"}：「${target.name}」撤了下来、退回行囊（定价 ${target.price} 灵石，没卖出就不收手续费）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-292 拍卖出价（冻结灵石） ----------
      if (args.kind === "bid") {
        if (!(await needMarket())) return toResponse(state);
        const period = auctionPeriodFor(c.totalMonths);
        const lot = auctionLotForPeriod(c.lifeNo, period);
        const amount = args.amount ?? 0;
        const old = c.auctionBid && c.auctionBid.period === period ? c.auctionBid : null;
        if (amount < lot.startPrice) { hint(state, c.lifeNo, `出价 ${amount} 灵石还没到起拍价 ${lot.startPrice}——万宝楼的门槛就是这个数。`); await saveState(ctx, state); return toResponse(state); }
        if (old && amount <= old.amount) { hint(state, c.lifeNo, `你已经出到 ${old.amount} 灵石了——加价得高过自己的上一口价。`); await saveState(ctx, state); return toResponse(state); }
        const fee = Math.floor(amount * tb.auction.feePct / 100);
        const frozen = amount + fee;
        const available = c.stones + (old?.frozen ?? 0);
        if (available < frozen) { hint(state, c.lifeNo, `出价 ${amount} 灵石要冻结 ${frozen}（含 ${tb.auction.feePct}% 成交手续费预冻），你手头加已冻的一共 ${available}，不够。`); await saveState(ctx, state); return toResponse(state); }
        c.stones = available - frozen;
        c.auctionBid = { period, amount, frozen };
        pushLog(state, c.lifeNo, "shop", `🔨 万宝楼拍卖出价：本期拍品「${lot.name}」×${lot.count}（起拍 ${lot.startPrice} 灵石），你出 ${amount} 灵石——连同 ${tb.auction.feePct}% 手续费共冻结 ${frozen} 灵石。落槌在下期开场时：压过场内暗标，拍品归你、冻结扣清；被人压过，冻结全额解冻退回。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-294 钱庄活期存/取 ----------
      if (args.kind === "bankDeposit" || args.kind === "bankWithdraw") {
        if (!(await needMarket())) return toResponse(state);
        const amount = args.amount ?? 0;
        if (args.kind === "bankDeposit") {
          if (amount > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，存不了 ${amount}。`); await saveState(ctx, state); return toResponse(state); }
          if (typeof c.bankAnchorMonth !== "number" || c.bankAnchorMonth <= 0) c.bankAnchorMonth = c.totalMonths;
          c.stones -= amount;
          c.bankDemand = (c.bankDemand ?? 0) + amount;
          pushLog(state, c.lifeNo, "shop", `🏦 钱庄活期存入 ${amount} 灵石（存银共 ${(c.bankDemand ?? 0)}）——年利率 ${tb.bank.demandAnnualPct}%，随存随取，利息按月积攒、满 1 灵石才结。钱庄的银柜比自家怀里稳当，利息就图个心安。`);
        } else {
          const held = c.bankDemand ?? 0;
          if (amount > held) { hint(state, c.lifeNo, `活期存银只有 ${held} 灵石，取不了 ${amount}。`); await saveState(ctx, state); return toResponse(state); }
          c.bankDemand = held - amount;
          c.stones += amount;
          pushLog(state, c.lifeNo, "shop", `🏦 钱庄活期取出 ${amount} 灵石入账（存银余 ${c.bankDemand}）——随存随取，说的就是这份方便。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-295 钱庄定期存/取 ----------
      if (args.kind === "fixedDeposit") {
        if (!(await needMarket())) return toResponse(state);
        if (c.bankFixed) { hint(state, c.lifeNo, `钱庄里已经有一笔定期了（${c.bankFixed.amount} 灵石、${c.bankFixed.termYears} 年期）——一户一笔，先取了再存新的。`); await saveState(ctx, state); return toResponse(state); }
        const years = args.years ?? 0;
        if (years < tb.bank.fixedMinYears || years > tb.bank.fixedMaxYears) { hint(state, c.lifeNo, `定期期限得在 ${tb.bank.fixedMinYears}–${tb.bank.fixedMaxYears} 游戏年之间（与寿元推进对齐）——${years} 年这个数，柜上不接。`); await saveState(ctx, state); return toResponse(state); }
        const amount = args.amount ?? 0;
        if (amount > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，存不了 ${amount}。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= amount;
        c.bankFixed = { amount, startMonth: c.totalMonths, termYears: years };
        pushLog(state, c.lifeNo, "shop", `🏦 钱庄定期存入 ${amount} 灵石、${years} 年期——单利年利率 ${tb.bank.fixedAnnualPct}%，到期连本带利 ${amount + Math.floor(amount * tb.bank.fixedAnnualPct / 100 * years)} 灵石；中途硬取也行，只是利息按活期 ${tb.bank.demandAnnualPct}% 重算。修仙之人寿元长，定期这点利，熬的是年份。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "fixedWithdraw") {
        if (!(await needMarket())) return toResponse(state);
        const f = c.bankFixed;
        if (!f) { hint(state, c.lifeNo, "钱庄里没有定期存单——先存一笔再说。"); await saveState(ctx, state); return toResponse(state); }
        const elapsedMonths = c.totalMonths - f.startMonth;
        const termMonths = f.termYears * 12;
        const matured = elapsedMonths >= termMonths;
        const interest = matured
          ? Math.floor(f.amount * tb.bank.fixedAnnualPct / 100 * f.termYears)
          : Math.floor(f.amount * tb.bank.demandAnnualPct / 100 * (elapsedMonths / 12));
        c.bankFixed = null;
        c.stones += f.amount + interest;
        pushLog(state, c.lifeNo, "shop", matured
          ? `🏦 定期到期：${f.termYears} 年期 ${f.amount} 灵石连本带利取出 +${f.amount + interest} 灵石（单利利息 ${interest}）——年份熬满了，利钱一文不少。`
          : `🏦 定期提前支取：${f.termYears} 年期才存了 ${Math.floor(elapsedMonths / 12)} 年，${f.amount} 灵石本金取回、利息按活期 ${tb.bank.demandAnnualPct}% 重算只得 ${interest}，共 +${f.amount + interest} 灵石——柜上的规矩，急用钱就得认这笔折损。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-296 转账 ----------
      if (args.kind === "transfer") {
        if (!(await needMarket())) return toResponse(state);
        const amount = args.amount ?? 0;
        if (amount > tb.bank.transferCap) { hint(state, c.lifeNo, `单笔转账上限 ${tb.bank.transferCap} 灵石——${amount} 这个数，钱庄不给走账。`); await saveState(ctx, state); return toResponse(state); }
        if (amount > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，转不出 ${amount}。`); await saveState(ctx, state); return toResponse(state); }
        const fee = Math.floor(amount * tb.bank.transferFeePct / 100);
        const net = amount - fee;
        const targetKind = args.targetKind ?? "family";
        if (targetKind === "npc") {
          const rel = c.relations.find((r) => r.npcId === args.npcId);
          if (!rel) { hint(state, c.lifeNo, "转账得有个认识的人——先与对方结下关系，再谈划账。"); await saveState(ctx, state); return toResponse(state); }
            c.stones -= amount;
          const gain = Math.max(1, Math.min(10, Math.floor(net / 200)));
          rel.bond = Math.max(0, Math.min(100, rel.bond + gain));
          pushLog(state, c.lifeNo, "shop", `🏦 转账：给${rel.name}划去 ${amount} 灵石（手续费 ${tb.bank.transferFeePct}% 计 ${fee}、对方实收 ${net}）——钱到情谊到，对方对你的情谊 +${gain}。`);
        } else if (targetKind === "sect") {
          if (!c.sectRankId) { hint(state, c.lifeNo, "你还没入宗门——宗门账户没你的户头，先入了宗再划。"); await saveState(ctx, state); return toResponse(state); }
            c.stones -= amount;
          const gain = Math.max(1, Math.min(100, Math.floor(net / 20)));
          c.sectContrib = (c.sectContrib ?? 0) + gain;
          pushLog(state, c.lifeNo, "shop", `🏦 转账：往宗门公账划去 ${amount} 灵石（手续费 ${fee}、实入 ${net}）——捐资助宗，折成宗门贡献 +${gain} 记在你名下。`);
        } else {
            c.stones -= amount;
          const gain = Math.max(1, Math.min(20, Math.floor(net / 100)));
          c.familyRep = (c.familyRep ?? 0) + gain;
          pushLog(state, c.lifeNo, "shop", `🏦 转账：给家里划去 ${amount} 灵石（手续费 ${fee}、实到 ${net}）——在外修行，钱寄回去，家族声望 +${gain}，家里人念你的好。`);
        }
        checkDeath(state, "转账时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-297 赌坊 ----------
      if (args.kind === "gambleBet") {
        if (!(await needMarket())) return toResponse(state);
        const g = tb.gamble;
        const game = g.games[c.totalMonths % g.games.length]!;
        const bet = args.amount ?? 0;
        if (bet < g.minBet || bet > g.maxBet) { hint(state, c.lifeNo, `赌坊的注码得在 ${g.minBet}–${g.maxBet} 灵石之间——${bet} 这个数，荷官不接。`); await saveState(ctx, state); return toResponse(state); }
        const monthBet = c.gambleMonthIdx === c.totalMonths ? (c.gambleMonthBet ?? 0) : 0;
        if (monthBet + bet > g.monthCap) { hint(state, c.lifeNo, `本月在赌坊已下注 ${monthBet} 灵石，再下 ${bet} 就过 ${g.monthCap} 的单月上限了——赌坊自己定的规矩：防的就是上头。歇一月再来。`); await saveState(ctx, state); return toResponse(state); }
        if (bet > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，下不了 ${bet} 的注。`); await saveState(ctx, state); return toResponse(state); }
        const seq = (c.gambleSeq ?? 0) + 1;
        c.gambleSeq = seq;
        c.gambleMonthIdx = c.totalMonths;
        c.gambleMonthBet = monthBet + bet;
        c.stones -= bet;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `gamble:den:${seq}`, 0));
        const win = rng.next() * 100 < game.winPct;
        if (win) {
          const payout = Math.floor(bet * game.payoutPct / 100);
          c.stones += payout;
          pushLog(state, c.lifeNo, "shop", `🎲 赌坊「${game.name}」：押 ${bet} 灵石——赢了！连本带利收回 ${payout} 灵石（净赚 ${payout - bet}）。荷官笑笑：赌坊的局轮着换，本月是「${game.name}」，下月又是一种；赢钱趁手气，见好就收。`);
        } else {
          pushLog(state, c.lifeNo, "shop", `🎲 赌坊「${game.name}」：押 ${bet} 灵石——输了，注码归庄。以小博大是赌坊的招牌，可这局的期望本就不足一两（胜率 ${game.winPct}%、赔付 ${game.payoutPct}%），久赌必输，坊里老人都懂。`);
        }
        checkDeath(state, "赌坊下注时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-298 赌石切源 ----------
      if (args.kind === "gstoneBuy") {
        if (!(await needMarket())) return toResponse(state);
        const stone = tb.gstone.stones.find((s) => s.id === args.stoneId);
        if (!stone) { hint(state, c.lifeNo, "先挑一块源石——粗皮、细纹、王纹，价钱眼力各不同。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < stone.price) { hint(state, c.lifeNo, `「${stone.name}」要 ${stone.price} 灵石，你只有 ${c.stones}。`); await saveState(ctx, state); return toResponse(state); }
        const seq = (c.gstoneSeq ?? 0) + 1;
        c.gstoneSeq = seq;
        c.stones -= stone.price;
        const identifyBonus = Math.min(tb.gstone.identifyBonusCap, Math.floor(c.sense) * tb.gstone.identifyBonusPerSense);
        const roll = rollD150(state, c.lifeNo, `gstone:cut:${seq}`, 0) + identifyBonus;
        if (roll >= tb.gstone.rareDc) {
          const gain = Math.floor(stone.price * tb.gstone.rareRewardPct / 100);
          c.stones += gain;
          pushLog(state, c.lifeNo, "shop", `🪨 切源：「${stone.name}」一刀下去宝光冲霄——切出了珍稀源（鉴别 ${roll} ≥ ${tb.gstone.rareDc}），围观的贩子当场出价 ${gain} 灵石收走（石价 ${stone.price}）。以小博大，博的就是这一刀。`);
        } else if (roll >= tb.gstone.commonDc) {
          const gain = Math.floor(stone.price * tb.gstone.commonRewardPct / 100);
          c.stones += gain;
          pushLog(state, c.lifeNo, "shop", `🪨 切源：「${stone.name}」切开有货——普通源（鉴别 ${roll} ≥ ${tb.gstone.commonDc}），卖了 ${gain} 灵石（石价 ${stone.price}），小赚不亏。鉴别加成只挪分档的运气，改不了刀下的规矩。`);
        } else {
          pushLog(state, c.lifeNo, "shop", `🪨 切源：「${stone.name}」一刀下去只有石粉（鉴别 ${roll}）——空石一块，${stone.price} 灵石打了水漂。赌石赌石，十赌九空，摊主可不退钱。`);
        }
        checkDeath(state, "切源时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-299 集市议价 ----------
      if (args.kind === "haggleSell") {
        if (!(await needMarket())) return toResponse(state);
        if (c.totalMonths < (c.merchantAngryUntilMonth ?? 0)) {
          hint(state, c.lifeNo, "上回砍价把坊市商人惹恼了——人家到下个月都不肯再跟你议价（买卖照旧，议价免谈）。");
          await saveState(ctx, state); return toResponse(state);
        }
        const def = args.itemKind && args.itemId ? tradeItemDef(args.itemKind, args.itemId) : undefined;
        if (!def || (def.itemKind !== "herb" && def.itemKind !== "ore")) { hint(state, c.lifeNo, "议价只对药材与兽材（灵草、矿石宝骨）开——丹药灵鱼那些，商人一口价不还口。"); await saveState(ctx, state); return toResponse(state); }
        if (tradeHeldCount(c, def.itemKind, def.itemId) <= 0) { hint(state, c.lifeNo, `行囊里没有「${def.name}」可卖——先攒下再来跟商人磨嘴皮。`); await saveState(ctx, state); return toResponse(state); }
        const taken = tradeTakeItem(c, def.itemKind, def.itemId);
        if (!taken.ok) { hint(state, c.lifeNo, `行囊里没有「${def.name}」可卖——先攒下再来跟商人磨嘴皮。`); await saveState(ctx, state); return toResponse(state); }
        const seq = (c.haggleSeq ?? 0) + 1;
        c.haggleSeq = seq;
        const bonus = Math.min(tb.haggle.bonusCap, Math.floor(c.sense) * tb.haggle.bonusPerSense);
        const roll = rollD150(state, c.lifeNo, `haggle:${seq}`, 0) + bonus;
        if (roll >= tb.haggle.dc) {
          const gain = Math.ceil(def.refValue * tb.haggle.successPct / 100);
          c.stones += gain;
          pushLog(state, c.lifeNo, "shop", `🗣️ 集市议价：「${def.name}」一番唇枪舌剑（议价 ${roll} ≥ ${tb.haggle.dc}），商人被说动了，按 ${tb.haggle.successPct}% 抬价成交 +${gain} 灵石（原价 ${def.refValue}）。`);
        } else {
          const gain = Math.max(1, Math.floor(def.refValue * tb.haggle.failPct / 100));
          c.stones += gain;
          c.merchantAngryUntilMonth = c.totalMonths + 1;
          pushLog(state, c.lifeNo, "shop", `🗣️ 集市议价：「${def.name}」砍价砍崩了（议价 ${roll} < ${tb.haggle.dc}）——商人脸一沉，只肯按 ${tb.haggle.failPct}% 低价收走 +${gain} 灵石，还放话：到下个月都不再跟你议价。`);
        }
        checkDeath(state, "议价时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-300 跨界以物易物 ----------
      if (args.kind === "barter") {
        const party = args.partyId ? barterPartyById(args.partyId) : undefined;
        if (!party) { hint(state, c.lifeNo, "先选定一位跨界交易方——天市垣的璇玑摊主在蓬莱仙岛，地府的孟婆在幽冥地府。"); await saveState(ctx, state); return toResponse(state); }
        if (c.locationId !== party.locationId) {
          const locName = locById(party.locationId)?.name ?? party.locationId;
          hint(state, c.lifeNo, `「${party.name}」在${locName}摆摊——物换物的买卖，得当面去谈。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const offer = party.offers[args.offerIdx ?? 0];
        if (!offer) { hint(state, c.lifeNo, "这位手里没这桩交换——换一桩看看。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.barterMonthBy?.[party.id] ?? -1) === c.totalMonths) { hint(state, c.lifeNo, `「${party.name}」这个月已经跟你易过一回了——跨界的规矩，一月一易，下月再来。`); await saveState(ctx, state); return toResponse(state); }
        const giveDef = tradeItemDef(offer.giveKind, offer.giveId);
        if (!giveDef || tradeHeldCount(c, offer.giveKind, offer.giveId) < offer.giveCount) {
          hint(state, c.lifeNo, `这桩交换要你拿出「${giveDef?.name ?? offer.giveId}」×${offer.giveCount}——行囊里不够。`);
          await saveState(ctx, state); return toResponse(state);
        }
        for (let i = 0; i < offer.giveCount; i++) tradeTakeItem(c, offer.giveKind, offer.giveId);
        const trades = (c.barterCounts?.[party.id] ?? 0) + 1;
        const favorBonus = Math.min(tb.barter.favorBonusCap, (trades - 1) * tb.barter.favorBonusPerTrade);
        const roll = rollD150(state, c.lifeNo, `barter:${party.id}:${c.totalMonths}`, 0) + favorBonus;
        const multPct = roll >= tb.barter.highDc ? tb.barter.highMultPct : roll >= tb.barter.midDc ? 100 : tb.barter.lowMultPct;
        const getCount = Math.max(1, Math.floor(offer.getCount * multPct / 100));
        c.barterCounts = { ...(c.barterCounts ?? {}), [party.id]: trades };
        c.barterMonthBy = { ...(c.barterMonthBy ?? {}), [party.id]: c.totalMonths };
        if (offer.getKind === "cult") {
          const gain = clampLifeCultGain(state, c, getCount);
          c.cultivation += gain;
          c.totalCultivation += gain;
          pushLog(state, c.lifeNo, "shop", `⚖️ 以物易物：「${giveDef.name}」×${offer.giveCount} 递给${party.name}，换回修为 +${gain}（议价 ${roll}、按 ${multPct}% 浮动${gain < getCount ? "、本世修为上限钳制下实入" : ""}）——跨界的买卖不走灵石标价，物与物当面两清；这是你们第 ${trades} 回打交道，好感攒着，价就好谈。`);
        } else {
          const getDef = tradeItemDef(offer.getKind, offer.getId);
          tradeGiveItem(c, offer.getKind, offer.getId, getCount, "mid");
          pushLog(state, c.lifeNo, "shop", `⚖️ 以物易物：「${giveDef.name}」×${offer.giveCount} 递给${party.name}，换回「${getDef?.name ?? offer.getId}」×${getCount}（议价 ${roll}、按 ${multPct}% 浮动）——不经过灵石，天庭地府各取所需；这是你们第 ${trades} 回打交道。`);
        }
        checkDeath(state, "以物易物时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
