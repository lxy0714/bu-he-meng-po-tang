// 轮回修仙跑团 — 第 52 批动作：副职精进——八门杂学
// （U-466：八门各自独立成长与产出，映射四门既有副职的杂学
// 练习同时记一笔实操）、随身洞天（U-468：灵气月积在 state
// .settleCraftPaths，本文件管获得/升级/灵气转化）、十项技
// 能（U-473：练习涨级、每 10 级一档产量修正）、副职战斗牌
// （U-474：产出直接成牌入组，加成挂 state.combatBuildOf）、
// 手动炼制（U-475：选配方/配材料/控火候三步逐一判定、界面
// 一步一显）、丹药兑换（U-478：丹药作硬通货直接换药材/
// 矿石/功法心得，兑换表与坊市价对齐防套利）、制符（U-479：
// 五种基础符、品阶表，卖符/备战/贴符疗伤）、钻研与炼灵
// （U-480：钻研丹方涨熟练度挂炼丹检定、炼灵提法宝品质与
// 自研丹丹效、炼成涨名望在宗门立足）。数值与文案全在配置
// 表 content/craft-paths.json；本文件新增随机只走只读快照
// 种子（世号+累计月份+本世手动步数），不取 rngSeq、零挤
// 动。柜台动作不耗行动点、不推进月份（与第 43~51 批柜台同
// 口径），洞天灵气月积由时间推进口统一结算。

import { defineAction, z } from "@hatch/space-sdk";
import {
  CRAFT_GUILD, CRAFT_PATHS, FORGE, HERB_GARDEN, barterTradeById, battleCardById, grottoRateOf, miscArtById, skillById, talismanById,
} from "./data";
import {
  SAVE_ID, applyEffects, checkCraftRouteEndpoint, craftLevelFor, gainFame, herbCountFor, loadState, miscLevelOf, miscYieldOf, notePendingEventBlock,
  oreCountFor, pushLog, recipeMasteryOf, saveState, skillLevelOf, skillTierOf, tradeGiveItem, triLineYieldPctOf,
  type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

// 手动类判定共用的只读快照种子掷骰：种子只由存档 id、世号、
// 累计月份与本世手动步数拼成，步数在调用后 +1（同一状态重
// 读得到同一掷，不挤动全局 rngSeq）。
function manualRoll(state: GameState, scope: string): { dice: number; commit: () => void } {
  const c = state.character!;
  const step = c.manualAttempts ?? 0;
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, scope, c.totalMonths * 1000 + step));
  const dice = rng.int(1, 150);
  return { dice, commit: () => { c.manualAttempts = step + 1; } };
}

export const batch52Actions = {

  craftPaths: defineAction({
    description: "副职精进（第 52 批）：miscPractice 修习一门杂学（U-466：itemId 为杂学 id，产出按杂学等级查表、映射门类同时记既有副职实操）/ miscSell 卖出杂学库存（itemId 为库存 id，整批售出）；grottoObtain 获得随身洞天 / grottoUpgrade 升级洞天 / grottoConvert 灵气转化（U-468：itemId 为转化 id）；skillPractice 练习一项技能（U-473：itemId 为技能 id，练习涨级、每 10 级一档收益修正）；deckToggle 选/撤一张副职战斗牌（U-474：itemId 为牌 id，辅助牌至多 auxMax 张）；manualStart 手动炼制开炉（U-475：itemId 为丹种 heal|cult）/ manualStep 走下一步（三步逐一判定，全过品质升档出双份）/ manualAbort 弃炉；barter 以丹换物（U-478：itemId 为兑换 id）；talismanCraft 制符（U-479：itemId 为符箓 id）/ talismanSell 卖符（itemId 为符箓 id，卖一张）/ talismanArm 备战贴符（itemId 为符箓 id，再点撤下）/ talismanUse 贴符疗伤（itemId 为符箓 id，仅疗符）；researchRecipe 钻研丹方（U-480：itemId 为 heal|cult，熟练度涨炼丹检定加成）/ refineArtifact 炼灵法宝 / refinePill 炼灵自研丹（itemId 为丹名）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["miscPractice", "miscSell", "grottoObtain", "grottoUpgrade", "grottoConvert", "skillPractice", "deckToggle", "manualStart", "manualStep", "manualAbort", "barter", "talismanCraft", "talismanSell", "talismanArm", "talismanUse", "researchRecipe", "refineArtifact", "refinePill"]),
      itemId: z.string().max(80).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const cp = CRAFT_PATHS;
      const id = args.itemId ?? "";

      // ---------- U-466 八门杂学 ----------
      if (args.kind === "miscPractice") {
        const art = miscArtById(id);
        if (!art) { hint(state, c.lifeNo, "杂学只有八门：垂钓、采药、采矿、酿造、炼器、炼丹、符箓、阵法——门类不在表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cp.misc.costStones) { hint(state, c.lifeNo, `修习杂学要 ${cp.misc.costStones} 灵石备材料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cp.misc.costStones;
        c.miscUses = c.miscUses ?? {};
        const before = miscLevelOf(c, art.id);
        c.miscUses[art.id] = (c.miscUses[art.id] ?? 0) + 1;
        const level = miscLevelOf(c, art.id);
        const y = miscYieldOf(c, art.id);
        let yieldText = "";
        if (art.yieldKind === "stones") {
          const triPct = triLineYieldPctOf(state, c);
          const gain = Math.max(1, Math.floor(y * (100 + triPct) / 100));
          c.stones += gain;
          yieldText = `成活出坊折 ${gain} 灵石入账${triPct !== 0 ? `（三线牵制修正 ${triPct > 0 ? "+" : ""}${triPct}% 已计）` : ""}`;
        } else if (art.yieldKind === "herb") {
          const herb = HERB_GARDEN.herbs[0]!;
          tradeGiveItem(c, "herb", herb.id, y);
          yieldText = `采得「${herb.name}」×${y} 入行囊（现有 ${herbCountFor(c, herb.id)}）`;
        } else if (art.yieldKind === "ore") {
          const ore = FORGE.tiers[0]!;
          tradeGiveItem(c, "ore", ore.id, y);
          yieldText = `采得${ore.tier}阶矿石「${ore.name}」×${y} 入行囊（现有 ${oreCountFor(c, ore.id)}）`;
        } else if (art.yieldKind === "stock") {
          c.miscStock = c.miscStock ?? {};
          c.miscStock[art.stockId] = (c.miscStock[art.stockId] ?? 0) + y;
          yieldText = `${art.yieldLabel}（现有 ${c.miscStock[art.stockId]}，可在下方整批卖出）`;
        } else {
          const t = talismanById("fire")!;
          c.talismanStock = c.talismanStock ?? {};
          c.talismanStock[t.id] = (c.talismanStock[t.id] ?? 0) + y;
          yieldText = `画得「${t.name}」×${y} 入符箓囊（现有 ${c.talismanStock[t.id]}，制符一道与 U-479 共用同一符箓表）`;
        }
        if (art.craftKind) {
          c.craftUses = c.craftUses ?? {};
          c.craftUses[art.craftKind] = (c.craftUses[art.craftKind] ?? 0) + 1;
          c.triStrain = Math.min(CRAFT_GUILD.triLine.strainCap, (c.triStrain ?? 0) + CRAFT_GUILD.triLine.strainPerCraft);
        }
        pushLog(state, c.lifeNo, "craft_ok", `🎣 八门杂学·${art.name}（Lv${level}）：修习一次（材料 ${cp.misc.costStones} 灵石）——${yieldText}。八门各自独立成长：本门修习 ${c.miscUses[art.id]} 次${level > before ? `，杂学等级升至 Lv${level}（产出随等级查表上涨）` : ""}${art.craftKind ? "；这一门与既有副职相通，本次同时记一笔实操" : ""}。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "miscSell") {
        const art = cp.misc.arts.find((a) => a.yieldKind === "stock" && a.stockId === id);
        if (!art) { hint(state, c.lifeNo, "能整批卖出的只有灵酒与阵旗两样杂学库存。"); await saveState(ctx, state); return toResponse(state); }
        const n = c.miscStock?.[art.stockId] ?? 0;
        if (n <= 0) { hint(state, c.lifeNo, `库存里没有${art.name}的存货——先修习${art.name}攒下存货再卖。`); await saveState(ctx, state); return toResponse(state); }
        const gain = n * art.sellPrice;
        c.miscStock = { ...(c.miscStock ?? {}), [art.stockId]: 0 };
        c.stones += gain;
        pushLog(state, c.lifeNo, "shop", `🍶 杂学出货：${art.yieldLabel.replace(/入.*$/, "")}存货 ${n} 件整批卖出，得 ${gain} 灵石（单价 ${art.sellPrice}、与坊市价对齐，不留套利口子）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-468 随身洞天 ----------
      if (args.kind === "grottoObtain") {
        if (c.grotto) { hint(state, c.lifeNo, "你已有一座随身洞天在身——洞天随身，一座足矣。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cp.grotto.obtainCost) { hint(state, c.lifeNo, `开辟随身洞天要 ${cp.grotto.obtainCost} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cp.grotto.obtainCost;
        c.grotto = { level: 1, qi: 0, anchorMonth: c.totalMonths };
        pushLog(state, c.lifeNo, "craft_ok", `🌌 随身洞天：你以 ${cp.grotto.obtainCost} 灵石开辟了一座随身洞天——灵气按月自积（${grottoRateOf(1).perMonth}/月、上限 ${grottoRateOf(1).cap}），洞天里打坐、种药、学炼丹锻造各耗灵气，自给自足成一个小循环，不必事事依赖坊市。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "grottoUpgrade") {
        if (!c.grotto) { hint(state, c.lifeNo, "还没有随身洞天——先开辟洞天，再谈升级。"); await saveState(ctx, state); return toResponse(state); }
        if (c.grotto.level >= cp.grotto.maxLevel) { hint(state, c.lifeNo, `随身洞天已是最高 ${cp.grotto.maxLevel} 级——灵气月产与上限都到了顶。`); await saveState(ctx, state); return toResponse(state); }
        const cost = cp.grotto.upgradeCostPerLevel * c.grotto.level;
        if (c.stones < cost) { hint(state, c.lifeNo, `洞天升 ${c.grotto.level + 1} 级要 ${cost} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cost;
        c.grotto.level += 1;
        const rate = grottoRateOf(c.grotto.level);
        pushLog(state, c.lifeNo, "craft_ok", `🌌 洞天升级：随身洞天升至 ${c.grotto.level} 级（${cost} 灵石）——灵气月产 ${rate.perMonth}/月、上限 ${rate.cap}，自给循环转得更快。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "grottoConvert") {
        if (!c.grotto) { hint(state, c.lifeNo, "还没有随身洞天——洞天里的营生，得先有洞天。"); await saveState(ctx, state); return toResponse(state); }
        const cv = cp.grotto.conversions.find((x) => x.id === id);
        if (!cv) { hint(state, c.lifeNo, "洞天转化只有打坐、种药、参研丹道、参研器道四样——不在转化表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.grotto.qi < cv.qiCost) { hint(state, c.lifeNo, `洞天灵气不足：「${cv.name}」要 ${cv.qiCost} 点灵气，现只有 ${c.grotto.qi}——灵气按月自积，攒够再来。`); await saveState(ctx, state); return toResponse(state); }
        if (cv.rewardKind === "mastery" && recipeMasteryOf(c, "heal") >= cp.refine.masteryCap) { hint(state, c.lifeNo, `回春丹方熟练度已钻研到顶（${cp.refine.masteryCap}）——洞天灵气别再往这儿耗。`); await saveState(ctx, state); return toResponse(state); }
        c.grotto.qi -= cv.qiCost;
        let text = "";
        if (cv.rewardKind === "cult") { applyEffects(state, { cult: cv.reward }); text = `修为 +${cv.reward}（走既有入账通道）`; }
        else if (cv.rewardKind === "herb") { const herb = HERB_GARDEN.herbs[0]!; tradeGiveItem(c, "herb", herb.id, cv.reward); text = `催生「${herb.name}」×${cv.reward} 入行囊`; }
        else if (cv.rewardKind === "mastery") { c.recipeMastery = c.recipeMastery ?? {}; c.recipeMastery.heal = recipeMasteryOf(c, "heal") + cv.reward; text = `回春丹方熟练度 +${cv.reward}（现 ${c.recipeMastery.heal}，炼丹检定加成随之上涨）`; }
        else { c.craftUses = c.craftUses ?? {}; c.craftUses[cv.craftKind] = (c.craftUses[cv.craftKind] ?? 0) + cv.reward; text = `炼器实操 +${cv.reward} 次（喂副职熟练度）`; }
        pushLog(state, c.lifeNo, "craft_ok", `🌌 洞天转化·${cv.name}：耗洞天灵气 ${cv.qiCost}（余 ${c.grotto.qi}）——${text}。洞天内的循环不经坊市：灵气积于月、耗于用。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-473 十项技能 ----------
      if (args.kind === "skillPractice") {
        const sk = skillById(id);
        if (!sk) { hint(state, c.lifeNo, "技能只有十项：修炼、采集、炼丹、炼器、制符、御兽、卜卦、医术、行商、阵法——不在技能表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cp.skills.practiceCostStones) { hint(state, c.lifeNo, `练习技能要 ${cp.skills.practiceCostStones} 灵石置办耗材，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cp.skills.practiceCostStones;
        c.skillUses = c.skillUses ?? {};
        const before = skillLevelOf(c, sk.id);
        c.skillUses[sk.id] = (c.skillUses[sk.id] ?? 0) + 1;
        const level = skillLevelOf(c, sk.id);
        const tier = skillTierOf(c, sk.id);
        const reward = sk.rewardBase + tier * sk.rewardPerTier;
        if (sk.rewardKind === "cult") applyEffects(state, { cult: reward }); else c.stones += reward;
        pushLog(state, c.lifeNo, "craft_ok", `📈 十项技能·${sk.name}：练习一次（耗材 ${cp.skills.practiceCostStones} 灵石）得${sk.rewardKind === "cult" ? `修为 +${reward}` : `灵石 +${reward}`}——本技能 Lv${level}${level > before ? `（刚刚升级！）` : ""}、累计练习 ${c.skillUses[sk.id]} 次；每 ${cp.skills.tierEveryLevels} 级一档产量修正，现 ${tier} 档（单次收益 = 基础 ${sk.rewardBase} + 档位 × ${sk.rewardPerTier}），各技能各练至 ${cp.skills.maxLevel} 级封顶。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-474 副职战斗牌 ----------
      if (args.kind === "deckToggle") {
        const card = battleCardById(id);
        if (!card) { hint(state, c.lifeNo, "副职战斗牌只有三张：回春丹牌、法宝攻击牌、行商变换牌——不在牌表上。"); await saveState(ctx, state); return toResponse(state); }
        c.craftDeck = c.craftDeck ?? [];
        if (c.craftDeck.includes(card.id)) {
          c.craftDeck = c.craftDeck.filter((x) => x !== card.id);
          pushLog(state, c.lifeNo, "craft_ok", `🎴 副职战斗牌：撤下「${card.name}」——辅助牌组现有 ${c.craftDeck.length}/${cp.battleCards.auxMax} 张。`);
        } else {
          if (c.craftDeck.length >= cp.battleCards.auxMax) { hint(state, c.lifeNo, `辅助牌已满 ${cp.battleCards.auxMax} 张——辅助牌不得超过牌组半数（主组 ${cp.battleCards.mainDeckSize} 张），先撤一张再换。`); await saveState(ctx, state); return toResponse(state); }
          c.craftDeck.push(card.id);
          pushLog(state, c.lifeNo, "craft_ok", `🎴 副职战斗牌：「${card.name}」入组（${c.craftDeck.length}/${cp.battleCards.auxMax}）——${card.desc}副职产出不再只是货物，它直接进斗法牌组。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-475 手动炼制 ----------
      if (args.kind === "manualStart") {
        if (c.manualSession) { hint(state, c.lifeNo, "炉里正炼着一炉——先走完三步（或弃炉），再开新炉。"); await saveState(ctx, state); return toResponse(state); }
        const kindDef = cp.manual.kinds.find((k) => k.kind === id);
        if (!kindDef) { hint(state, c.lifeNo, "手动炼制只炼回春丹与修为丹两样——丹种不在表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cp.manual.costStones) { hint(state, c.lifeNo, `手动开炉要 ${cp.manual.costStones} 灵石备料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cp.manual.costStones;
        c.manualSession = { kind: kindDef.kind, step: 0, passes: 0 };
        pushLog(state, c.lifeNo, "craft_ok", `🔥 手动炼制：开炉炼「${kindDef.name}」（备料 ${cp.manual.costStones} 灵石）——接下来依次走三步：${cp.manual.stepNames.join(" → ")}，每步一次 d150 判定（难度 ${cp.manual.dc}）、一步一显；三步全过品质升档、出双份丹；过两步出单份；再少则报废。点「走下一步」开始第一步。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "manualStep") {
        const sess = c.manualSession;
        if (!sess) { hint(state, c.lifeNo, "炉还没开——先点手动炼制开炉，选好丹种再走三步。"); await saveState(ctx, state); return toResponse(state); }
        const kindDef = cp.manual.kinds.find((k) => k.kind === sess.kind) ?? cp.manual.kinds[0]!;
        const { dice, commit } = manualRoll(state, "manual-craft");
        const bonus = craftLevelFor(c, "alchemy") * 8 + (recipeMasteryOf(c, "heal") + recipeMasteryOf(c, "cult")) * cp.refine.masteryBonusPerPoint;
        const ok = dice + bonus >= cp.manual.dc;
        commit();
        sess.step += 1;
        if (ok) sess.passes += 1;
        const stepName = cp.manual.stepNames[sess.step - 1] ?? `第${sess.step}步`;
        if (sess.step < cp.manual.stepNames.length) {
          pushLog(state, c.lifeNo, ok ? "craft_ok" : "craft_fail", `🔥 手动炼制·${stepName}：掷 ${dice} + 炼丹加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.manual.dc}，${ok ? "过——火候稳住了" : "失手——这一步没控住"}（已过 ${sess.passes}/${sess.step} 步）。下一步：${cp.manual.stepNames[sess.step]}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const passes = sess.passes;
        c.manualSession = null;
        if (passes >= 3) {
          if (kindDef.kind === "heal") c.pills.heal += 2; else c.pills.cult += 2;
          pushLog(state, c.lifeNo, "craft_level", `🔥 手动炼制·收官：三步全过（${stepName} 掷 ${dice} + ${bonus} = ${dice + bonus}，过）——火候分毫不差，丹药品质升一档：出「${kindDef.name}」×2 入丹药囊。手动的功夫，贵在这份亲手掌控。`);
        } else if (passes === 2) {
          if (kindDef.kind === "heal") c.pills.heal += 1; else c.pills.cult += 1;
          pushLog(state, c.lifeNo, "craft_ok", `🔥 手动炼制·收官：三步过其二（末步${ok ? "过" : "失手"})——品质降一档：出「${kindDef.name}」×1 入丹药囊。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `🔥 手动炼制·收官：三步只过 ${passes} 步（末步${ok ? "过" : "失手"})——炉火失控，整炉报废，只剩灰烬（备料灵石不退）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "manualAbort") {
        if (!c.manualSession) { hint(state, c.lifeNo, "眼下没有开着的炉，无炉可弃。"); await saveState(ctx, state); return toResponse(state); }
        c.manualSession = null;
        pushLog(state, c.lifeNo, "craft_fail", "🔥 手动炼制：你弃了这一炉——半成品倒进渣斗，备料灵石不退（开炉的代价已付）。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-478 丹药兑换 ----------
      if (args.kind === "barter") {
        const trade = barterTradeById(id);
        if (!trade) { hint(state, c.lifeNo, "丹药兑换只有三笔：丹换药材、丹换矿石、丹换功法心得——不在兑换表上。"); await saveState(ctx, state); return toResponse(state); }
        const have = trade.givePill === "heal" ? c.pills.heal : c.pills.cult;
        if (have < trade.giveCount) { hint(state, c.lifeNo, `「${trade.name}」要 ${trade.giveCount} 枚${trade.givePill === "heal" ? "回春丹" : "修为丹"}，你只有 ${have} 枚——丹药是这条循环的硬通货，先炼出丹再来换。`); await saveState(ctx, state); return toResponse(state); }
        if (trade.givePill === "heal") c.pills.heal -= trade.giveCount; else c.pills.cult -= trade.giveCount;
        let got = "";
        if (trade.getKind === "herb") { const herb = HERB_GARDEN.herbs[0]!; tradeGiveItem(c, "herb", herb.id, trade.getCount); got = `「${herb.name}」×${trade.getCount} 入行囊`; }
        else if (trade.getKind === "ore") { const ore = FORGE.tiers[0]!; tradeGiveItem(c, "ore", ore.id, trade.getCount); got = `${ore.tier}阶矿石「${ore.name}」×${trade.getCount} 入行囊`; }
        else { applyEffects(state, { cult: trade.getCount }); got = `功法心得化修为 +${trade.getCount}`; }
        pushLog(state, c.lifeNo, "shop", `💱 丹药兑换·${trade.name}：${trade.giveCount} 枚${trade.givePill === "heal" ? "回春丹" : "修为丹"}出手——${got}。丹药直接换物、不经灵石中转，兑换率与坊市价对齐（无套利空间）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-479 制符 ----------
      if (args.kind === "talismanCraft") {
        const t = talismanById(id);
        if (!t) { hint(state, c.lifeNo, "基础符箓只有五种：烈火符、金刚符、神行符、回春符、破障符——不在符箓表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < t.costStones) { hint(state, c.lifeNo, `制「${t.name}」要 ${t.costStones} 灵石买符纸朱砂，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= t.costStones;
        const { dice, commit } = manualRoll(state, "talisman-craft");
        const bonus = miscLevelOf(c, "talisman") * 4 + skillLevelOf(c, "talisman");
        commit();
        c.miscUses = c.miscUses ?? {};
        c.miscUses.talisman = (c.miscUses.talisman ?? 0) + 1;
        c.skillUses = c.skillUses ?? {};
        c.skillUses.talisman = (c.skillUses.talisman ?? 0) + 1;
        if (dice + bonus >= t.dc) {
          c.talismanStock = c.talismanStock ?? {};
          c.talismanStock[t.id] = (c.talismanStock[t.id] ?? 0) + 1;
          // 第 66 批 U-456：制符成功累计张数（符道路线进度
          // 源）与符道路线终点结算同点挂钩。
          c.talismanMade = (c.talismanMade ?? 0) + 1;
          checkCraftRouteEndpoint(state);
          pushLog(state, c.lifeNo, "craft_ok", `🧧 制符：${t.tier}品「${t.name}」一笔画成（掷 ${dice} + 符道加成 ${bonus} = ${dice + bonus} vs 难度 ${t.dc}，成）入符箓囊（现有 ${c.talismanStock[t.id]}）——可卖 ${t.sellPrice} 灵石，也可贴身备战入斗法；符箓一道同时喂杂学符箓门与制符技能。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `🧧 制符：「${t.name}」笔意一滞、符纹断了（掷 ${dice} + 符道加成 ${bonus} = ${dice + bonus} vs 难度 ${t.dc}，败）——符纸朱砂报废、灵石不退，杂学与技能的练习次数照记。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "talismanSell") {
        const t = talismanById(id);
        if (!t) { hint(state, c.lifeNo, "符箓不在表上，卖不出去。"); await saveState(ctx, state); return toResponse(state); }
        const n = c.talismanStock?.[t.id] ?? 0;
        if (n <= 0) { hint(state, c.lifeNo, `符箓囊里没有「${t.name}」——先制出一张再卖。`); await saveState(ctx, state); return toResponse(state); }
        c.talismanStock = { ...(c.talismanStock ?? {}), [t.id]: n - 1 };
        c.stones += t.sellPrice;
        pushLog(state, c.lifeNo, "shop", `🧧 卖符：「${t.name}」一张出手，得 ${t.sellPrice} 灵石（成本 ${t.costStones}、售价与坊市价对齐）——制符是战斗与赚钱两条线并行的副职。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "talismanArm") {
        const t = talismanById(id);
        if (!t) { hint(state, c.lifeNo, "符箓不在表上，没法备战。"); await saveState(ctx, state); return toResponse(state); }
        if (t.healAmount > 0) { hint(state, c.lifeNo, `「${t.name}」是疗伤符、不入斗法——贴身催发疗伤用「贴符」即可。`); await saveState(ctx, state); return toResponse(state); }
        c.talismanArm = c.talismanArm ?? [];
        const idx = c.talismanArm.indexOf(t.id);
        if (idx >= 0) {
          c.talismanArm.splice(idx, 1);
          pushLog(state, c.lifeNo, "craft_ok", `🧧 备战符箓：收回「${t.name}」——现备战 ${c.talismanArm.length}/${cp.talismans.armMax} 张。`);
        } else {
          if (c.talismanArm.length >= cp.talismans.armMax) { hint(state, c.lifeNo, `备战符箓已满 ${cp.talismans.armMax} 张——贴身只带得下这些，先收回一张再换。`); await saveState(ctx, state); return toResponse(state); }
          const armed = c.talismanArm.filter((x) => x === t.id).length;
          if ((c.talismanStock?.[t.id] ?? 0) <= armed) { hint(state, c.lifeNo, `符箓囊里的「${t.name}」都已备战在身了——先制出更多再贴。`); await saveState(ctx, state); return toResponse(state); }
          c.talismanArm.push(t.id);
          pushLog(state, c.lifeNo, "craft_ok", `🧧 备战符箓：「${t.name}」贴身备好（${c.talismanArm.length}/${cp.talismans.armMax}）——下一场斗法自动催发（${t.battleBonus ? `判定 +${t.battleBonus}` : ""}${t.dmgReducePct ? `减伤 ${t.dmgReducePct}%` : ""}），战罢消耗。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "talismanUse") {
        const t = talismanById(id);
        if (!t || t.healAmount <= 0) { hint(state, c.lifeNo, "能贴身疗伤的只有回春符——这张符不是疗符。"); await saveState(ctx, state); return toResponse(state); }
        const n = c.talismanStock?.[t.id] ?? 0;
        if (n <= 0) { hint(state, c.lifeNo, "符箓囊里没有回春符——先制出一张再贴。"); await saveState(ctx, state); return toResponse(state); }
        c.talismanStock = { ...(c.talismanStock ?? {}), [t.id]: n - 1 };
        const before = c.hp;
        c.hp = Math.min(c.maxHp, c.hp + t.healAmount);
        pushLog(state, c.lifeNo, "craft_ok", `🧧 贴符疗伤：「${t.name}」贴身催发，气血 ${before} → ${c.hp}（+${t.healAmount}、封顶气血上限）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-480 钻研与炼灵 ----------
      if (args.kind === "researchRecipe") {
        if (id !== "heal" && id !== "cult") { hint(state, c.lifeNo, "能钻研的只有回春与修为两张既有丹方——钻研的是已有丹方，自研新方是另一回事（见行会面板）。"); await saveState(ctx, state); return toResponse(state); }
        const cur = recipeMasteryOf(c, id);
        if (cur >= cp.refine.masteryCap) { hint(state, c.lifeNo, `这张丹方已钻研到顶（熟练度 ${cp.refine.masteryCap}）——再钻也钻不出新东西了。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cp.refine.researchCostStones) { hint(state, c.lifeNo, `钻研一轮要 ${cp.refine.researchCostStones} 灵石耗材，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cp.refine.researchCostStones;
        const { dice, commit } = manualRoll(state, "recipe-research");
        const bonus = craftLevelFor(c, "alchemy") * 8;
        commit();
        if (dice + bonus >= cp.refine.researchDc) {
          c.recipeMastery = c.recipeMastery ?? {};
          c.recipeMastery[id] = cur + 1;
          pushLog(state, c.lifeNo, "craft_level", `📜 钻研丹方：${id === "heal" ? "回春" : "修为"}丹方钻研有得（掷 ${dice} + 炼丹等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.refine.researchDc}，成）——熟练度 ${cur} → ${cur + 1}，炼丹检定加成 +${cp.refine.masteryBonusPerPoint}（熟练生巧，成功率随钻研查表上涨）。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `📜 钻研丹方：这一轮钻研没摸着门道（掷 ${dice} + 炼丹等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.refine.researchDc}，败）——耗材报废、熟练度不变。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "refineArtifact") {
        if (!c.artifactId) { hint(state, c.lifeNo, "手里没有本命法宝——炼灵炼的是手里这件宝，先有宝再炼灵。"); await saveState(ctx, state); return toResponse(state); }
        const tier = c.refineFor === c.artifactId ? (c.refineTier ?? 0) : 0;
        if (tier >= cp.refine.refineMax) { hint(state, c.lifeNo, `「${c.artifactName}」已炼灵 ${cp.refine.refineMax} 次到顶——炼灵有次数上限，再炼灵性反而要散。`); await saveState(ctx, state); return toResponse(state); }
        const cost = cp.refine.refineCostBase + cp.refine.refineCostPerTier * tier;
        if (c.stones < cost) { hint(state, c.lifeNo, `炼灵一次要 ${cost} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cost;
        const { dice, commit } = manualRoll(state, "refine-artifact");
        const bonus = craftLevelFor(c, "forge") * 8;
        commit();
        if (dice + bonus >= cp.refine.refineDc) {
          c.refineTier = tier + 1;
          c.refineFor = c.artifactId;
          gainFame(state, cp.refine.fameOnSuccess);
          pushLog(state, c.lifeNo, "craft_level", `✨ 炼灵：${c.artifactName}炼灵成功（掷 ${dice} + 炼器等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.refine.refineDc}，成）——品质升至炼灵 ${c.refineTier} 档，斗法判定 +${c.refineTier * cp.refine.refineCombatPerTier}（换宝即失效）；炼出高品器物，宗门里也高看你一眼（名望按月封顶入账）。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `✨ 炼灵：这一炼灵性没养住（掷 ${dice} + 炼器等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.refine.refineDc}，败）——灵石耗了，品质不变。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "refinePill") {
        const held = (c.customPills ?? []).find((p) => p.name === id);
        if (!held) { hint(state, c.lifeNo, "自研丹库存里没有这枚丹——炼灵丹药炼的是自研丹，先按丹方炼出丹来。"); await saveState(ctx, state); return toResponse(state); }
        const tier = c.pillRefine?.[id] ?? 0;
        if (tier >= cp.refine.refineMax) { hint(state, c.lifeNo, `「${id}」已炼灵 ${cp.refine.refineMax} 次到顶——丹药炼灵同样有次数上限。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cp.refine.pillRefineCostStones) { hint(state, c.lifeNo, `丹药炼灵一次要 ${cp.refine.pillRefineCostStones} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cp.refine.pillRefineCostStones;
        const { dice, commit } = manualRoll(state, "refine-pill");
        const bonus = craftLevelFor(c, "alchemy") * 8;
        commit();
        if (dice + bonus >= cp.refine.refineDc) {
          c.pillRefine = c.pillRefine ?? {};
          c.pillRefine[id] = tier + 1;
          gainFame(state, cp.refine.fameOnSuccess);
          pushLog(state, c.lifeNo, "craft_level", `✨ 炼灵丹药：「${id}」炼灵成功（掷 ${dice} + 炼丹等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.refine.refineDc}，成）——炼灵 ${tier + 1} 档，服用时丹效 +${(tier + 1) * cp.refine.pillRefinePctPerTier}%；高品丹药在宗门里是硬通货，名望随之而来（按月封顶入账）。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `✨ 炼灵丹药：「${id}」这一炼药性没提上去（掷 ${dice} + 炼丹等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cp.refine.refineDc}，败）——灵石耗了，丹效不变。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
