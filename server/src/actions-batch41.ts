// 轮回修仙跑团 — 第 41 批动作：灵石经济·产业经营一簇——
// 灵田经营（U-274：开垦升级，产量加成/地块上限/高阶灵植门
// 槛挂在灵田种植线既有 plant/harvest 上，见 actions-craft2）、
// 灵鱼养殖（U-275）、商铺经营（U-276：开店/上架/取回，月结
// 在 state.settleEconomyAssets）、矿脉长期资产（U-277：购脉，
// 月结同上）、产业链轮换（U-278：系数在 state.chainMultPctOf，
// 周期记账挂各链完成点）、日常生产加工链（U-286）、挖矿采
// 药采集链（U-288）。数值与文案全在配置表 content/economy-
// assets.json；本文件新随机只有灵鱼病害与采集产出两处，均走
// 只读快照种子（世号/锚点/次序），不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
ECONOMY_ASSETS, FORGE, HERB_GARDEN, SHOP, farmLevelDef, herbById, locById, processRecipeById, shopLevelDef,
} from "./data";
import {
SAVE_ID, advanceActionMonths, chainMultPctOf, checkDeath, herbCountFor, loadState, noteChainCycle, notePendingEventBlock, pushLog, saveState, spendActionPoints,
type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch41Actions = {

  economyAssets: defineAction({
    description: "产业经营（第 41 批）：farmUpgrade 开垦升级灵田经营（U-274：产量加成、地块上限、高阶灵植门槛）；fishStock 在飞瀑灵潭投放鱼苗（U-275）；fishHarvest 收获灵鱼入行囊（U-275：收获时按快照种子掷病害减产）；sellFish 在坊市卖出全部灵鱼（U-275：按尾计价 × 轮换系数）；shopUpgrade 在坊市开店/升级商铺（U-276）；shopStock 把灵草/丹药上架商铺（U-276：月结按经营溢价自动售出）；shopRetrieve 取回全部上架库存（U-276）；mineBuy 在蛮荒野地购得一条矿脉（U-277：按月产灵石与矿石、会枯竭）；process 按配方加工成品（U-286：酿造/腌制/烹饪，原料灵草或灵鱼）；sellProcessed 在坊市卖出某样加工成品全部存货（U-286）；gatherMine 在采集地点挖矿得灵石与矿石（U-288：同地点同类采集收益递减）；gatherHerb 在采集地点采药得灵草（U-288：同上）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["farmUpgrade", "fishStock", "fishHarvest", "sellFish", "shopUpgrade", "shopStock", "shopRetrieve", "mineBuy", "process", "sellProcessed", "gatherMine", "gatherHerb"]),
      itemKind: z.enum(["herb", "pill"]).optional(),
      itemId: z.string().max(60).optional(),
      count: z.number().int().min(1).max(999).optional(),
      recipeId: z.string().max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const ea = ECONOMY_ASSETS;
      const atFields = c.locationId === "fields";
      const atMarket = c.locationId === "market";
      const atFalls = c.locationId === "falls";
      const atWilds = c.locationId === "wilds";
      const locName = locById(c.locationId)?.name ?? c.locationId;

      // ---------- U-274 灵田经营：开垦升级 ----------
      if (args.kind === "farmUpgrade") {
        const lvl = c.farmLevel ?? 0;
        const next = farmLevelDef(lvl + 1);
        if (!next) {
          hint(state, c.lifeNo, `灵田经营已经到顶（${lvl} 级）——这片田侍弄到这个份上，再往上就是仙田了，不是灵石能买来的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atFields) {
          hint(state, c.lifeNo, `开垦灵田要人在百草灵田——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < next.cost) {
          hint(state, c.lifeNo, `开垦灵田 ${lvl + 1} 级要 ${next.cost} 灵石（平整田垄、引灵泉、换灵土），你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        c.stones -= next.cost;
        c.farmLevel = lvl + 1;
        pushLog(state, c.lifeNo, "shop", `🚜 灵田经营 ${lvl + 1} 级：花 ${next.cost} 灵石把灵田重新开垦了一遍——田垄引了灵泉、地力翻了新：此后收获产量加成 +${next.yieldPct}%（再乘轮换系数）、药圃地块上限 +${next.extraPlots}${(lvl + 1) >= ea.farm.highTierFarmLevel ? `、${ea.farm.highTier} 品灵植（如${HERB_GARDEN.herbs.find((h) => h.tier === ea.farm.highTier)?.name ?? "高阶灵植"}）也侍弄得活了` : ""}。灵田自此是份正经营生，不再只是副职零活。`);
        checkDeath(state, "开垦灵田时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-275 灵鱼养殖：投苗 ----------
      if (args.kind === "fishStock") {
        if (c.fishPond) {
          hint(state, c.lifeNo, `灵潭里已经放了一塘鱼（${c.fishPond.count} 尾${c.totalMonths >= c.fishPond.readyMonth ? "，已经长成、可以收了" : `，还差 ${c.fishPond.readyMonth - c.totalMonths} 个月长成`}）——一塘一塘来，先收了这塘再投新的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atFalls) {
          hint(state, c.lifeNo, `投放鱼苗要去飞瀑灵潭——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < ea.fish.fryCost) {
          hint(state, c.lifeNo, `一塘鱼苗（${ea.fish.fryCount} 尾）要 ${ea.fish.fryCost} 灵石，你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        c.stones -= ea.fish.fryCost;
        c.fishPond = { count: ea.fish.fryCount, readyMonth: c.totalMonths + ea.fish.cycleMonths };
        pushLog(state, c.lifeNo, "shop", `🐟 灵鱼投苗：花 ${ea.fish.fryCost} 灵石买下 ${ea.fish.fryCount} 尾灵鱼苗放进飞瀑灵潭——鱼苗比灵植娇贵，要养 ${ea.fish.cycleMonths} 个月才成（灵田按茬收、灵鱼按塘收，周期更长）；养的过程中水质病害说不准，收塘时才见分晓。`);
        checkDeath(state, "投放鱼苗时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-275 灵鱼养殖：收获 ----------
      if (args.kind === "fishHarvest") {
        const pond = c.fishPond;
        if (!pond) {
          hint(state, c.lifeNo, "灵潭里没有在养的鱼——先投一塘鱼苗。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atFalls) {
          hint(state, c.lifeNo, `收鱼要回飞瀑灵潭——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.totalMonths < pond.readyMonth) {
          hint(state, c.lifeNo, `这塘鱼还没长成：还差 ${pond.readyMonth - c.totalMonths} 个月——鱼不像草，催不得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `fish:harvest:${pond.readyMonth}`, 0));
        const diseased = rng.next() * 100 < ea.fish.diseaseChancePct;
        const lost = diseased ? Math.floor(pond.count * ea.fish.diseaseLossPct / 100) : 0;
        const caught = pond.count - lost;
        c.fishPond = null;
        c.spiritFish = (c.spiritFish ?? 0) + caught;
        noteChainCycle(c, "fish");
        pushLog(state, c.lifeNo, "shop", diseased
          ? `🐟 灵鱼收塘（病害）：起网时才发现这塘鱼闹了病——${lost} 尾没保住，收下 ${caught} 尾入行囊（现有 ${c.spiritFish} 尾）。养殖的险就在这儿：周期长、变数多，不像灵田稳当。收下的鱼可卖给坊市，也可炭烤成菜卖更好的价（加工区）。`
          : `🐟 灵鱼收塘：${pond.count} 尾灵鱼条条肥壮，尽数收下入行囊（现有 ${c.spiritFish} 尾）——可卖给坊市，也可炭烤成菜卖更好的价（加工区）。灵鱼链这一轮算完（连营 ${(c.chainStreaks?.fish ?? 0)} 轮）。`);
        checkDeath(state, "收鱼时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-275 灵鱼变现 ----------
      if (args.kind === "sellFish") {
        const held = c.spiritFish ?? 0;
        if (held <= 0) {
          hint(state, c.lifeNo, "行囊里没有灵鱼可卖——先去灵潭养一塘、收一塘。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atMarket) {
          hint(state, c.lifeNo, `卖灵鱼要去临渊坊市——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const mult = chainMultPctOf(c, "fish");
        const gain = Math.floor(held * ea.fish.sellPerFish * mult / 100);
        c.spiritFish = 0;
        c.stones += gain;
        pushLog(state, c.lifeNo, "shop", `🐟 卖灵鱼：${held} 尾灵鱼卖给坊市食肆，${ea.fish.sellPerFish} 灵石/尾 × 轮换系数 ${mult}%，入账灵石 +${gain}。${mult < 100 ? "灵鱼链连营久了，食肆压价也狠——换条链经营一轮，价能回满。" : ""}`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-276 商铺：开店 / 升级 ----------
      if (args.kind === "shopUpgrade") {
        const lvl = c.shopLevel ?? 0;
        const next = shopLevelDef(lvl + 1);
        if (!next) {
          hint(state, c.lifeNo, `商铺已经到顶（${lvl} 级）——临渊坊市里，你这间铺子已经是数得着的门面了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atMarket) {
          hint(state, c.lifeNo, `${lvl === 0 ? "开店" : "扩店"}要人在临渊坊市——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < next.cost) {
          hint(state, c.lifeNo, `${lvl === 0 ? "盘下一间铺子" : "把铺子扩到 " + (lvl + 1) + " 级"}要 ${next.cost} 灵石（押金、货架、牌匾），你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        c.stones -= next.cost;
        c.shopLevel = lvl + 1;
        if (!c.shopStock) c.shopStock = { herbs: {}, pills: { heal: 0, cult: 0, brk: 0 } };
        c.shopAnchorMonth = c.totalMonths;
        pushLog(state, c.lifeNo, "shop", lvl === 0
          ? `🏪 商铺开张：花 ${next.cost} 灵石在临渊坊市盘下一间铺子——把自产的灵草/丹药上架（商铺区），每月按经营溢价（平价的 ${next.pricePct}%）自动售出、扣维护费 ${next.upkeep} 灵石/月，月容量 ${next.capacity} 件。铺子按月结算，与灵田按茬、灵鱼按塘的周期都不同。`
          : `🏪 商铺升至 ${lvl + 1} 级：花 ${next.cost} 灵石扩了门面——月容量 ${next.capacity} 件、售价溢价 ${next.pricePct}%、维护费 ${next.upkeep} 灵石/月。门面大了，货也得跟得上。`);
        checkDeath(state, "经营商铺时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-276 商铺：上架 ----------
      if (args.kind === "shopStock") {
        const lvl = c.shopLevel ?? 0;
        if (lvl <= 0) {
          hint(state, c.lifeNo, "还没有铺子可上架——先在坊市盘下一间商铺。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atMarket) {
          hint(state, c.lifeNo, `上架货物要人在临渊坊市的自家铺子里——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.shopStock) c.shopStock = { herbs: {}, pills: { heal: 0, cult: 0, brk: 0 } };
        const want = args.count ?? 999;
        if (args.itemKind === "herb") {
          const herb = args.itemId ? herbById(args.itemId) : undefined;
          if (!herb) { hint(state, c.lifeNo, "上架哪味灵草不明——在商铺库存里选定一味再来。"); await saveState(ctx, state); return toResponse(state); }
          const held = herbCountFor(c, herb.id);
          const move = Math.min(want, held);
          if (move <= 0) { hint(state, c.lifeNo, `行囊里没有「${herb.name}」可上架——先种一茬、收一茬。`); await saveState(ctx, state); return toResponse(state); }
          c.herbs[herb.id] = held - move;
          c.shopStock.herbs[herb.id] = (c.shopStock.herbs[herb.id] ?? 0) + move;
          pushLog(state, c.lifeNo, "shop", `🏪 上架：把 ${move} 株「${herb.name}」摆上自家铺子的货架（架上共 ${c.shopStock.herbs[herb.id]} 株）——月结时按经营溢价自动售出，不必守在坊市等行情。`);
        } else if (args.itemKind === "pill") {
          const pk = (args.itemId === "heal" || args.itemId === "cult" || args.itemId === "brk") ? args.itemId : undefined;
          if (!pk) { hint(state, c.lifeNo, "上架哪种丹药不明——在商铺库存里选定一种再来。"); await saveState(ctx, state); return toResponse(state); }
          const held = c.pills[pk];
          const move = Math.min(want, held);
          if (move <= 0) { hint(state, c.lifeNo, `丹药囊里没有${SHOP[pk].name}可上架——先炼几炉。`); await saveState(ctx, state); return toResponse(state); }
          c.pills[pk] = held - move;
          c.shopStock.pills[pk] += move;
          pushLog(state, c.lifeNo, "shop", `🏪 上架：把 ${move} 枚${SHOP[pk].name}摆上自家铺子的货架（架上共 ${c.shopStock.pills[pk]} 枚）——月结时按经营溢价自动售出。`);
        } else {
          hint(state, c.lifeNo, "上架的货物类别不明（灵草或丹药）。");
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-276 商铺：取回库存 ----------
      if (args.kind === "shopRetrieve") {
        if ((c.shopLevel ?? 0) <= 0 || !c.shopStock) {
          hint(state, c.lifeNo, "还没有铺子，自然也没有架上货可取。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atMarket) {
          hint(state, c.lifeNo, `取回货物要人在临渊坊市的自家铺子里——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        let units = 0;
        for (const h of HERB_GARDEN.herbs) {
          const n = c.shopStock.herbs[h.id] ?? 0;
          if (n > 0) { c.herbs = { ...(c.herbs ?? {}), [h.id]: herbCountFor(c, h.id) + n }; c.shopStock.herbs[h.id] = 0; units += n; }
        }
        for (const pk of ["heal", "cult", "brk"] as const) {
          const n = c.shopStock.pills[pk] ?? 0;
          if (n > 0) { c.pills[pk] += n; c.shopStock.pills[pk] = 0; units += n; }
        }
        if (units <= 0) hint(state, c.lifeNo, "货架上是空的——没有可取回的货。");
        else pushLog(state, c.lifeNo, "shop", `🏪 取回库存：把架上的 ${units} 件货全取回了行囊——铺子空转也要交维护费，没货的月份别硬撑。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-277 矿脉：购脉 ----------
      if (args.kind === "mineBuy") {
        if (c.mineVein) {
          hint(state, c.lifeNo, `你已经有一条在产的矿脉了（枯竭进度 ${c.mineVein.depletion}%）——一条脉吃干抹净，再探下一条。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atWilds) {
          hint(state, c.lifeNo, `探矿购脉要去蛮荒野地——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < ea.mine.buyCost) {
          hint(state, c.lifeNo, `买断一条矿脉要 ${ea.mine.buyCost} 灵石（探脉、立界、雇工），你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        c.stones -= ea.mine.buyCost;
        c.mineVein = { depletion: 0, anchorMonth: c.totalMonths };
        pushLog(state, c.lifeNo, "shop", `⛏️ 购得矿脉：花 ${ea.mine.buyCost} 灵石在蛮荒野地买断一条矿脉——与挖矿零活不同，这是长期资产：每月产灵石 ${ea.mine.monthlyStonesMin}–${ea.mine.monthlyStonesMax}（× 轮换系数）、${ea.mine.oreChancePct}% 概率出一块矿石（供炼器或出售），按月结算、不必亲临；但矿苗有限，枯竭进度 +${ea.mine.depletionPerMonth}%/月，挖空了得重新探。`);
        checkDeath(state, "购置矿脉时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-286 日常生产加工链：加工 ----------
      if (args.kind === "process") {
        const recipe = args.recipeId ? processRecipeById(args.recipeId) : undefined;
        if (!recipe) {
          hint(state, c.lifeNo, "没有这道加工配方——可加工的见产业经营区的加工坊。");
          await saveState(ctx, state); return toResponse(state);
        }
        const inputHeld = recipe.inputKind === "herb" ? herbCountFor(c, recipe.inputId) : (c.spiritFish ?? 0);
        if (inputHeld < recipe.inputCount) {
          hint(state, c.lifeNo, `加工「${recipe.name}」要${recipe.inputName} ×${recipe.inputCount}，你只有 ${inputHeld}——${recipe.inputKind === "herb" ? "去灵田种收，或采集采药" : "去灵潭养一塘鱼收上来"}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < recipe.costStones) {
          hint(state, c.lifeNo, `加工「${recipe.name}」的辅料钱要 ${recipe.costStones} 灵石，你只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "craft");
        if (recipe.inputKind === "herb") c.herbs[recipe.inputId] = inputHeld - recipe.inputCount;
        else c.spiritFish = inputHeld - recipe.inputCount;
        c.stones -= recipe.costStones;
        if (!c.processedGoods) c.processedGoods = {};
        c.processedGoods[recipe.id] = (c.processedGoods[recipe.id] ?? 0) + recipe.outputCount;
        pushLog(state, c.lifeNo, "craft_ok", `🍶 加工：${recipe.inputName} ×${recipe.inputCount}${recipe.costStones > 0 ? ` 与辅料 ${recipe.costStones} 灵石` : ""}下灶入坛，做成「${recipe.name}」×${recipe.outputCount}（现有 ${c.processedGoods[recipe.id]}）——生产链的利钱在加工这一环：原料贱、成品贵，去坊市卖成品（产业经营区）。`);
        checkDeath(state, "加工时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-286 加工成品变现 ----------
      if (args.kind === "sellProcessed") {
        const recipe = args.recipeId ? processRecipeById(args.recipeId) : undefined;
        if (!recipe) {
          hint(state, c.lifeNo, "卖哪样成品不明——在加工坊里选定一样再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        const held = c.processedGoods?.[recipe.id] ?? 0;
        if (held <= 0) {
          hint(state, c.lifeNo, `没有「${recipe.name}」可卖——先加工几份出来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atMarket) {
          hint(state, c.lifeNo, `卖成品要去临渊坊市——你现在在${locName}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const gain = held * recipe.sellPrice;
        if (!c.processedGoods) c.processedGoods = {};
        c.processedGoods[recipe.id] = 0;
        c.stones += gain;
        pushLog(state, c.lifeNo, "shop", `🍶 卖成品：${held} 份「${recipe.name}」卖给坊市商家，${recipe.sellPrice} 灵石/份，入账灵石 +${gain}——灵石经济藏在日常生产链里，不在商店的标价牌上。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-288 采集链：挖矿 / 采药 ----------
      if (args.kind === "gatherMine" || args.kind === "gatherHerb") {
        const g = ea.gather;
        if (!g.locationIds.includes(c.locationId)) {
          hint(state, c.lifeNo, `采集要去野外之地（${g.locationIds.map((id) => locById(id)?.name ?? id).join("、")}）——你现在在${locName}，这里没什么可挖可采的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cat = args.kind === "gatherMine" ? "mine" : "herb";
        const key = `${c.locationId}:${cat}`;
        if (!c.gatherCounts) c.gatherCounts = {};
        const times = c.gatherCounts[key] ?? 0;
        const pct = Math.max(g.decayFloorPct, 100 - g.decayStepPct * times);
        if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "explore");
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `gather:${key}:${times}`, 0));
        c.gatherCounts[key] = times + 1;
        if (cat === "mine") {
          const raw = g.mineStonesMin + Math.floor(rng.next() * (g.mineStonesMax - g.mineStonesMin + 1));
          const gain = Math.max(1, Math.round(raw * pct / 100));
          c.stones += gain;
          let oreText = "";
          if (rng.next() * 100 < g.mineOreChancePct) {
            const tiers = FORGE.tiers;
            const tier = tiers[Math.min(tiers.length - 1, Math.floor(rng.next() * tiers.length))]!;
            c.ores = { ...(c.ores ?? {}), [tier.id]: (c.ores[tier.id] ?? 0) + 1 };
            oreText = `，还刨出一块${tier.name}`;
          }
          pushLog(state, c.lifeNo, "explore", `⛏️ 挖矿：在${locName}刨了半天，挖出值 ${gain} 灵石的碎灵矿${oreText}（本地点挖矿第 ${times + 1} 次、收益系数 ${pct}%${pct <= g.decayFloorPct ? "，已经刨得差不多了——换个地点，或改采药，收益才回得来" : ""}）。这是亲手采集的一次性活计，与矿脉资产的按月结算两回事。`);
        } else {
          const tier2 = rng.next() * 100 < g.herbTier2ChancePct;
          const herb = herbById(tier2 ? "herb_purple" : "herb_dew")!;
          const gained = Math.max(1, Math.round(g.herbCount * pct / 100));
          c.herbs = { ...(c.herbs ?? {}), [herb.id]: herbCountFor(c, herb.id) + gained };
          pushLog(state, c.lifeNo, "explore", `🌿 采药：在${locName}的山野里采得「${herb.name}」×${gained}（本地点采药第 ${times + 1} 次、收益系数 ${pct}%${pct <= g.decayFloorPct ? "，这片山让采药人踩秃了——换个地点再来" : ""}）——灵草供炼丹，也供灵田之外的日子周转。`);
        }
        checkDeath(state, "采集时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
