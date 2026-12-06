// 轮回修仙跑团 — 第 45 批动作：灵石经济·副货币三件套与
// 成就点——气运/国库兑换（U-315：仙朝气运为副货币，靠行
// 事积累——斗法胜/突破/在宗月积/纳贡，入账钩子在 state
// 的 gainLuck 与 settleSubCurrencies；本文件只管纳贡与国
// 库兑换）、神位俸禄香火（U-316：云深寺受封神位、俸禄与
// 香火月结在 state.settleSubCurrencies，本文件管受封/晋
// 升与香火兑换修炼资源）、情绪/声望副货币（U-317：名望
// 靠行为清单获取——斗法/打脸/办差，入账钩子在 gainFame
// 与各结算点；本文件管限定道具兑换池，与灵石商店不重
// 叠）、成就点兑换传承点（U-321：成就点亮在 state.sync-
// Achievements，本文件管兑换）。U-318 跌落开局在
// actions-life 轮回落定处掷定。数值与文案全在配置表
// content/sub-currencies.json；柜台动作不耗行动点、不推
// 进月份（与第 43/44 批柜台同口径）；本文件无新增随机。

import { defineAction, z } from "@hatch/space-sdk";
import {
SUB_CURRENCIES, fameExchangeById, godExchangeById, godTierDef, luckExchangeById, techById,
} from "./data";
import {
artifactGrantOutcomeText, checkDeath, clampLifeCultGain, loadState, notePendingEventBlock, pushLog, recordTechniqueLearned, saveState, settleArtifactGrant, tradeGiveItem,
type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch45Actions = {

  subCurrency: defineAction({
    description: "副货币与成就点（第 45 批）：luckTribute 纳贡（U-315：灵石按率换仙朝气运、每月限额）；luckExchange 气运国库兑换（U-315：气运换功法/法宝/国库资源）；godEnfeoff 受封/晋升神位（U-316：须身在云深寺、境界与业力达标，俸禄香火按月发放）；godExchange 香火兑换（U-316：香火换修炼资源）；fameExchange 名望兑换（U-317：副货币专属限定池）；achExchange 成就点兑换传承点（U-321：跨世成就池按率兑换）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["luckTribute", "luckExchange", "godEnfeoff", "godExchange", "fameExchange", "achExchange"]),
      itemId: z.string().max(40).optional(),
      amount: z.number().int().min(1).max(1000000).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const sc = SUB_CURRENCIES;

      // ---------- U-315 纳贡：灵石换气运（每月限额） ----------
      if (args.kind === "luckTribute") {
        const amount = args.amount ?? 0;
        if (amount < sc.luck.tributeStonesPerLuck) { hint(state, c.lifeNo, `纳贡起步就得 ${sc.luck.tributeStonesPerLuck} 灵石换 1 点气运——${amount} 灵石，国库的门槛都够不着。`); await saveState(ctx, state); return toResponse(state); }
        if (amount > c.stones) { hint(state, c.lifeNo, `你只有 ${c.stones} 灵石，纳不了 ${amount} 的贡。`); await saveState(ctx, state); return toResponse(state); }
        if ((c.tributeMonthIdx ?? -1) !== c.totalMonths) { c.tributeMonthIdx = c.totalMonths; c.tributeMonthCount = 0; }
        const room = Math.max(0, sc.luck.tributeMonthlyLuckCap - (c.tributeMonthCount ?? 0));
        if (room <= 0) { hint(state, c.lifeNo, `本月纳贡已换满 ${sc.luck.tributeMonthlyLuckCap} 点气运——气运讲的是行事积攒，砸钱也只能砸到这个数，下月再来。`); await saveState(ctx, state); return toResponse(state); }
        const want = Math.floor(amount / sc.luck.tributeStonesPerLuck);
        const gain = Math.min(want, room);
        const spent = gain * sc.luck.tributeStonesPerLuck;
        c.stones -= spent;
        c.luckChi = (c.luckChi ?? 0) + gain;
        c.tributeMonthCount = (c.tributeMonthCount ?? 0) + gain;
        pushLog(state, c.lifeNo, "shop", `🍀 纳贡入国库：${spent} 灵石纳作国库资财，换仙朝气运 +${gain}（现 ${c.luckChi}）${gain < want ? `——本月纳贡额度只剩这么多，余下灵石没动` : ""}。气运本该靠行事一点点积，纳贡是拿国库资源垫一条近路，故而每月限额 ${sc.luck.tributeMonthlyLuckCap} 点。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-315 气运国库兑换 ----------
      if (args.kind === "luckExchange") {
        const item = args.itemId ? luckExchangeById(args.itemId) : undefined;
        if (!item) { hint(state, c.lifeNo, "先选定要换的东西——国库兑换牌上功法、法宝、国库资源都标着气运价。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.luckChi ?? 0) < item.cost) { hint(state, c.lifeNo, `「${item.name}」要气运 ${item.cost}，你现有 ${c.luckChi ?? 0}——气运靠行事积累：斗法、突破、在宗任职，都比攒灵石慢。`); await saveState(ctx, state); return toResponse(state); }
        if (item.kind === "technique" && c.techniqueId) { hint(state, c.lifeNo, `功法槽只容一门——你已在修习功法，《${item.name}》换来也无处安放，气运先留着。`); await saveState(ctx, state); return toResponse(state); }
        c.luckChi = (c.luckChi ?? 0) - item.cost;
        if (item.kind === "stones") {
          c.stones += item.stones;
          pushLog(state, c.lifeNo, "shop", `🍀 国库拨付：气运 −${item.cost}，国库拨下灵石 +${item.stones}（灵石现 ${c.stones}、气运余 ${c.luckChi}）。`);
        } else if (item.kind === "ore") {
          tradeGiveItem(c, "ore", item.oreId, item.count);
          pushLog(state, c.lifeNo, "shop", `🍀 国库矿藏：气运 −${item.cost}，自国库矿藏领下「${item.name.replace("国库", "")}」×${item.count} 入行囊（气运余 ${c.luckChi}）。`);
        } else if (item.kind === "herb") {
          tradeGiveItem(c, "herb", item.herbId, item.count);
          pushLog(state, c.lifeNo, "shop", `🍀 国库药圃：气运 −${item.cost}，领下灵草 ×${item.count} 入行囊（气运余 ${c.luckChi}）。`);
        } else if (item.kind === "technique") {
          const tech = techById(item.techId);
          c.techniqueId = item.techId;
          const info = recordTechniqueLearned(state, c, item.techId);
          pushLog(state, c.lifeNo, "shop", `🍀 气运换功法：气运 −${item.cost}，国库藏经阁取出《${tech?.name ?? item.name}》（${tech?.grade ?? ""}阶）授予你${info.relearned ? `——此功法已载于知识图鉴，前世参悟犹在：本世自 ${info.startPoints} 点起步、增长 +${info.gainBonusPct}%` : "，并录入知识图鉴"}（气运余 ${c.luckChi}）。这等功法，灵石在坊市里买不到——气运换的，是仙朝的家底。`);
        } else {
          const outcome = settleArtifactGrant(state, c, item.artifactId, { stones: item.fallbackStones });
          pushLog(state, c.lifeNo, "shop", `🍀 气运换法宝：气运 −${item.cost}——${outcome ? artifactGrantOutcomeText(state, c, item.artifactId, outcome, { stones: item.fallbackStones }) : `法宝「${item.name}」入库`}（气运余 ${c.luckChi}）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-316 受封/晋升神位 ----------
      if (args.kind === "godEnfeoff") {
        if (c.locationId !== sc.god.locationId) { hint(state, c.lifeNo, "受封神位得去云深寺——天庭的册封文书只在古刹的香火殿里颁。"); await saveState(ctx, state); return toResponse(state); }
        const cur = c.godRank ?? 0;
        const next = godTierDef(cur + 1);
        if (!next) { hint(state, c.lifeNo, `你已是「${godTierDef(cur)?.name ?? ""}」——神位四级已至顶点，俸禄香火照旧月月发放。`); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < next.minRealmIdx) { hint(state, c.lifeNo, `「${next.name}」之位须境界达标——你的境界还差着，先修行。`); await saveState(ctx, state); return toResponse(state); }
        if (c.karma < next.minKarma) { hint(state, c.lifeNo, `「${next.name}」之位看的是功德——业力须达 ${next.minKarma}，你现有 ${c.karma}。神位是给人供奉的，德行不够，香火不聚。`); await saveState(ctx, state); return toResponse(state); }
        c.godRank = next.rank;
        if (typeof c.godAnchorMonth !== "number" || c.godAnchorMonth <= 0) c.godAnchorMonth = c.totalMonths;
        pushLog(state, c.lifeNo, "sect", `🏯 ${cur === 0 ? "受封神位" : "神位晋升"}：云深寺香火殿里，天庭册封文书颁下——你受封为「${next.name}」。自此每月有俸禄灵石 ${next.stipendStones}、香火 ${next.incensePerMonth}（门下弟子供奉另有添份）按月发放，香火可在神位栏换修炼资源。这份俸禄的发放方是天庭神位体系，与宗门月俸两本账、互不相干。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-316 香火兑换修炼资源 ----------
      if (args.kind === "godExchange") {
        const item = args.itemId ? godExchangeById(args.itemId) : undefined;
        if (!item) { hint(state, c.lifeNo, "先选定要换的修炼资源——香火兑换牌在神位栏里。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.godRank ?? 0) <= 0) { hint(state, c.lifeNo, "你尚无神位——没有供奉，就没有香火可换。先去云深寺受封。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.incense ?? 0) < item.cost) { hint(state, c.lifeNo, `「${item.name}」要香火 ${item.cost}，你现有 ${c.incense ?? 0}——香火按月供奉积累，急不得。`); await saveState(ctx, state); return toResponse(state); }
        c.incense = (c.incense ?? 0) - item.cost;
        if (item.kind === "cult") {
          const gain = clampLifeCultGain(state, c, item.cult);
          c.cultivation += gain; c.totalCultivation += gain;
          pushLog(state, c.lifeNo, "sect", `🏯 香火兑换「${item.name}」：香火 −${item.cost}，愿力炼入修为 +${gain}${gain < item.cult ? "（本世修为上限钳制下实入）" : ""}（香火余 ${c.incense}）。`);
        } else if (item.kind === "pillHeal") {
          tradeGiveItem(c, "pill", "heal", item.count);
          pushLog(state, c.lifeNo, "sect", `🏯 香火兑换「${item.name}」：香火 −${item.cost}，供奉回春丹 ×${item.count} 入丹药囊（香火余 ${c.incense}）。`);
        } else if (item.kind === "stones") {
          c.stones += item.stones;
          pushLog(state, c.lifeNo, "sect", `🏯 香火兑换「${item.name}」：香火 −${item.cost}，供奉折作灵石 +${item.stones}（香火余 ${c.incense}）。`);
        } else {
          c.lifespan += item.years;
          pushLog(state, c.lifeNo, "sect", `🏯 香火兑换「${item.name}」：香火 −${item.cost}，万家供奉的愿力为你延寿 ${item.years} 年（寿元上限现 ${c.lifespan} 年，香火余 ${c.incense}）。`);
        }
        checkDeath(state, "香火兑换时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-317 名望兑换限定道具 ----------
      if (args.kind === "fameExchange") {
        const item = args.itemId ? fameExchangeById(args.itemId) : undefined;
        if (!item) { hint(state, c.lifeNo, "先选定要换的限定道具——名望兑换池与灵石商店不重叠，池子在副货币栏里。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.fame ?? 0) < item.cost) { hint(state, c.lifeNo, `「${item.name}」要名望 ${item.cost}，你现有 ${c.fame ?? 0}——名望靠行事挣：斗法、打脸、办妥委托与连环任务，清单之外的事不涨名望。`); await saveState(ctx, state); return toResponse(state); }
        if (item.kind === "prestige" && !c.sectRankId) { hint(state, c.lifeNo, "立碑扬名是给宗门挣脸面——你尚未入宗门，碑立给谁看？"); await saveState(ctx, state); return toResponse(state); }
        c.fame = (c.fame ?? 0) - item.cost;
        if (item.kind === "intel") {
          c.tavernIntel = (c.tavernIntel ?? 0) + item.count;
          pushLog(state, c.lifeNo, "shop", `🎭 名望兑换「${item.name}」：名望 −${item.cost}，情报存量 +${item.count}（现 ${c.tavernIntel}）——名声所至，不必花钱，消息自己找上门（名望余 ${c.fame}）。`);
        } else if (item.kind === "cult") {
          const gain = clampLifeCultGain(state, c, item.cult);
          c.cultivation += gain; c.totalCultivation += gain;
          pushLog(state, c.lifeNo, "shop", `🎭 名望兑换「${item.name}」：名望 −${item.cost}，受邀论道一场，修为 +${gain}${gain < item.cult ? "（本世修为上限钳制下实入）" : ""}（名望余 ${c.fame}）。`);
        } else if (item.kind === "herb") {
          tradeGiveItem(c, "herb", item.herbId, item.count);
          pushLog(state, c.lifeNo, "shop", `🎭 名望兑换「${item.name}」：名望 −${item.cost}，慕名者送来的谢仪入行囊（名望余 ${c.fame}）——这味药，灵石商店的货架上可没有。`);
        } else {
          if (c.sectEvents) c.sectEvents.sectPrestige = (c.sectEvents.sectPrestige ?? 0) + item.prestige;
          pushLog(state, c.lifeNo, "shop", `🎭 名望兑换「${item.name}」：名望 −${item.cost}，宗门为你立碑扬名，宗门声望 +${item.prestige}（现 ${Math.floor(c.sectEvents?.sectPrestige ?? 0)}，名望余 ${c.fame}）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-321 成就点兑换传承点 ----------
      if (args.kind === "achExchange") {
        const amount = args.amount ?? 0;
        const rate = sc.achievements.exchangeRate;
        if (amount < rate) { hint(state, c.lifeNo, `成就点每 ${rate} 点换传承点 1 点——${amount} 点还不够换一回。`); await saveState(ctx, state); return toResponse(state); }
        const pool = state.achievementPoints ?? 0;
        if (amount > pool) { hint(state, c.lifeNo, `成就池里只有 ${pool} 点，换不出 ${amount} 点。成就靠每世的真实行止点亮，急不得。`); await saveState(ctx, state); return toResponse(state); }
        const steps = Math.floor(amount / rate);
        const spent = steps * rate;
        state.achievementPoints = pool - spent;
        c.legacyPoints = (c.legacyPoints ?? 0) + steps;
        pushLog(state, c.lifeNo, "treasure", `🏆 成就点兑换：成就点 −${spent}（池余 ${state.achievementPoints}），换传承点 +${steps}（现 ${c.legacyPoints}）——一世世行止点亮的成就，到这一刻折成了能赎回装备的传承点。成就只是传承点的补充来源，大头仍在轮回结算本身。`);
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
