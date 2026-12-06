// 轮回修仙跑团 — 第四轮动作：斗法（Q15）、灵石经济（Q17）、社交（Q18）。
// Q15：斗法记号（Q34）1d20[下限~上限]（战力计入骰面）vs 难度——难度按敌手境界定，
// 胜负浮动按胜势差结算（赢得越多奖越丰，输得越惨伤越重）。
// Q17：坊市商店（物价按境界分档）、寄卖丹药、丹药服用、洞府升级。
// Q18：关系从事件与结识中自然产生；道侣助修炼、师父减突破难度、
// 徒弟给进项、仇敌仇怨深了会寻仇（寻仇结算在 actions-play 的 chooseOption）。

import { defineAction, z } from "@hatch/space-sdk";
import {
AFFECTION, ARTIFACTS, CODEX_MASTERY, COMBAT_ARTS, ENEMIES, NODE_CACHE, NPCS, RETROCOGNITION, SHOP, SOCIAL_BONDS, SOCIAL_LEGACY, SOCIAL_LIFE, bondLineBonusOf, bondTierFor, dualCultPctFor, giftShopDiscountPct, giftTierCountFor, npcTraitDefOf, secludedFor, artifactById, breakthroughBossFor, caveUpgradeCost, enemyById, locById, retroProfileByNpc, satchelStackBonus, shopPrice
} from "./data";
import {
addBrkPill, addRelation, advanceActionMonths, activeArtifactFx, anyCodexComplete, applyEffects, bumpQuests, checkDeath, clampLifeCultGain, decayMult, gossipLineFor, grantArtifact, isMajorBreakthroughNext, loadState, nodeCacheEmpty, nodeCacheItemsText,
notePendingEventBlock, noteRelationInteraction, noteSpending, pushLog, realmsFor, resolveFight, retroGateUnlocked, retroLifespanBlockReason, rngForNext, rollCheck, saveState, secludedUnlocked, settleBreakthroughBossFight, settleRetrocognition, spendActionPoints, syncBrkTiers, weekKeyOf, type GameState,
} from "./state";
import { formatEffectGains, type Effect } from "./events";
import { stateResponse, toResponse, type StateResponse } from "./respond";
import { bellFloat, weighted } from "./rng";
import { DUEL_CHECK, SKILL_CHECKS, duelDcFor, socialDcFor } from "./checks";

// 静默失败修复（2026-11-12）：条件不满足（地点不对、关系类型不匹配、
// 资源不足等）时不再无声返回 ok，而是往编年史记一条说明原因的提示，
// 玩家点下按钮立刻能在编年史顶部看到为什么没生效。提示不改变任何状态。
function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

const REL_KIND_NAME: Record<string, string> = {
  partner: "道侣", master: "师父", disciple: "徒弟", friend: "道友", enemy: "仇敌",
};

export const worldActions = {

  fight: defineAction({
    description: "斗法（Q15/Q34；第 67 批 U-329/U-616 起全面回合制）：挑战当前地点的一名敌手——每回合双方各出一手五行灵气（金木水火土相生相克、克制修正查 turn-combat.json），回合内对抗继承 Q34 斗法 d20（战力计入骰面、难度等概率换算），累计回合胜场或打空对方势池定胜负，出招模式与段间调战术由战前选定的战术（U-341）决定，每回合耗灵力；胜负奖励与伤势按全场归一化胜势差浮动结算，耗时一年。可选战前准备（U-353/U-355/U-367）：satchel 预留丹药进战前药囊（上限查 combat-arts.json——聚气丹开战即服、按枚给本场判定加成，同名叠加达档另有质变加成；回春丹预留后在受伤时按顺序自动服用、未服下的退回丹药囊；预留的丹药在本场之外不可用），needle 施针术（耗灵力、先掷一次神识判定，成功得本场临时加成、失手无加成，增益仅本场有效）。U-328：获胜另掷一次机缘掉落（与缴获分开结算）；U-333：败局已定后本命法宝有充能时自动追加翻盘回合决胜一次；U-366：获胜后摆出胜后抉择待决事件（立威/结仇二选一）。",
    request: z.object({
      enemyId: z.string().min(1),
      satchel: z.array(z.enum(["heal", "cult"])).max(3).optional(),
      needle: z.boolean().optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const enemy = enemyById(args.enemyId);
      if (!enemy) {
        hint(state, c.lifeNo, "斗法无从下手：没有这名敌手。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!enemy.locations.includes(c.locationId)) {
        hint(state, c.lifeNo, `${enemy.name}不在此地出没——斗法要去它盘踞的地方。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-353 战前药囊组装：预留数不得超过持有数（构造请求按实
      // 际持有钳制并明示）；聚气丹开战即服（消耗），回春丹先扣
      // 入药囊、战后未服下的退回。药囊加成 = 聚气丹枚数 × 配置
      // 单枚加成 + U-355 同名叠加质变加成（达档取最高档）。
      const want = args.satchel ?? [];
      const wantHeal = want.filter((k) => k === "heal").length;
      const wantCult = want.filter((k) => k === "cult").length;
      const healIn = Math.min(wantHeal, c.pills.heal);
      const cultIn = Math.min(wantCult, c.pills.cult);
      if (healIn < wantHeal || cultIn < wantCult) {
        hint(state, c.lifeNo, `战前药囊：预留的丹药超过丹药囊持有数，已按实际持有装囊（回春丹 ${healIn} 枚、聚气丹 ${cultIn} 枚）。`);
      }
      const satchel = {
        bonus: cultIn * COMBAT_ARTS.satchel.cultBonusPerPill + (cultIn > 0 ? satchelStackBonus(cultIn) : 0),
        heals: healIn,
        usedHeals: 0,
      };
      // U-367 战前针术在行动点扣定后才施（见下方），此处先占位。
      let needleBonus = 0;
      // U-409：斗法耗行动点 6（配置表）——守卫已过、交手之前扣
      // 点，成败都扣；点数不足明示原因、不结算。路线节点战斗与
      // 秘境 Boss 战走 resolveFight 本体、不经本动作，不另扣点
      //（那一程探索已在启程时扣过探索点）。
      if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
      // 行动点扣定后才真正装囊扣丹（行动点不足时丹药一枚不动）。
      if (cultIn > 0) c.pills.cult -= cultIn;
      if (healIn > 0) c.pills.heal -= healIn;
      if (cultIn > 0 || healIn > 0) {
        pushLog(state, c.lifeNo, "fight", `🎒 战前药囊：预留回春丹 ${healIn} 枚、聚气丹 ${cultIn} 枚入囊${cultIn > 0 ? `（聚气丹开战即服：本场判定 +${cultIn * COMBAT_ARTS.satchel.cultBonusPerPill}${satchelStackBonus(cultIn) > 0 ? `，同名叠加质变再 +${satchelStackBonus(cultIn)}` : ""}）` : ""}——预留的丹药在本场之外不可用，回春丹未服下的战后退回。`);
      }
      // U-367 战前针术：灵力不足则明示、不施针（斗法照常）；够则
      // 先扣灵力再掷神识判定——成功加成并入药囊加成通道（仅本
      // 场有效、战罢即散），失手无加成、灵力照耗（计划口径）。
      if (args.needle) {
        if (c.mp < COMBAT_ARTS.needle.mpCost) {
          hint(state, c.lifeNo, `战前针术：灵力不足（需 ${COMBAT_ARTS.needle.mpCost}，余 ${c.mp}），这一场没有施针。`);
        } else {
          c.mp -= COMBAT_ARTS.needle.mpCost;
          const nroll = rollCheck(state, c, COMBAT_ARTS.needle.attr, COMBAT_ARTS.needle.dc, 0, [], "normal", { system: "craft" });
          if (nroll.success) {
            needleBonus = COMBAT_ARTS.needle.bonus;
            pushLog(state, c.lifeNo, "fight", `🪡 战前针术：银针落穴、灵力贯通——本场斗法判定 +${needleBonus}（判定明细：${nroll.detail.text}；增益仅本场有效）。`);
          } else {
            pushLog(state, c.lifeNo, "fight", `🪡 战前针术失手：针下灵力一滞，没能贯通经脉（判定明细：${nroll.detail.text}）——本场无针术加成，灵力照耗 ${COMBAT_ARTS.needle.mpCost}。`);
          }
        }
      }
      if (needleBonus > 0) satchel.bonus += needleBonus;
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      // 结算本体抽到 state.ts 的 resolveFight（与 U-381 路线战斗/精英
      // 节点共用同一结算，数值与文案逐字不变）；本动作只做守卫与周键。
      resolveFight(state, c, enemy, undefined, { satchel });
      // U-353：药囊回春丹未服下的退回丹药囊（聚气丹已服、不退）。
      const refund = satchel.heals - satchel.usedHeals;
      if (refund > 0) {
        c.pills.heal += refund;
        pushLog(state, c.lifeNo, "fight", `🎒 战前药囊：回春丹未用上 ${refund} 枚，已退回丹药囊。`);
      }
      // U-366 胜后立威/结仇二选一：斗法动作获胜且击败的是名册敌
      // 手、当前无待决事件时，摆出一张胜后抉择待决事件（两选项
      // 皆不掷骰，chooseOption 的 posture 分支结算）；落败/陨落/
      // 已有待决时不摆，逐字不变。
      if (!c.dead && !c.pendingEvent && c.lastRoll?.success && ENEMIES.some((e) => e.id === enemy.id)) {
        c.pendingEvent = {
          id: `posture:${enemy.id}`,
          title: "胜后抉择",
          desc: `${enemy.name}已败在你手下。这一战的余势怎么用，只在一念之间：立威扬名，乡里与宗门都会高看你一眼；或是把梁子结到底——放它走、记下这笔仇，它日后含恨再战更难缠，但你能多卷一份战利。`,
          art: enemy.locations[0] ?? "",
          options: [
            { label: "立威扬名", hint: `收剑立威：宗门声望 +${COMBAT_ARTS.posture.fameSect}、灵石 +${COMBAT_ARTS.posture.fameStones}（不掷骰）`, attr: "might", dc: 0 },
            { label: "结仇到底", hint: `放它走并记下这笔仇：灵石 +${COMBAT_ARTS.posture.feudStones}（战利）；${enemy.name}记入本世结仇名册，再战时其难度 +${COMBAT_ARTS.posture.feudDcBonus}（不掷骰）`, attr: "might", dc: 0 },
          ],
          posture: { enemyId: enemy.id, enemyName: enemy.name },
        };
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  challengeBreakthroughBoss: defineAction({
    description: "禁地夺丹（U-414）：处于某境大圆满时挑战对应禁地的 Boss（按目标境界配表），按一次斗法行动计（耗 1 个月 + 斗法行动点 6 点，走既有斗法结算），胜则破境丹 +1 入丹药囊、败则无丹可再战；非大圆满时明示原因不结算。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) {
        hint(state, c.lifeNo, "你正在分叉路线上——先走完这一程或收程，再来挑战禁地 Boss。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 资格：下一步即大境界突破（某境大圆满且有下一境）才有对
      // 应的禁地 Boss；其余情形明示原因、不扣点不结算。
      if (!isMajorBreakthroughNext(c, state.settings)) {
        const realms = realmsFor(state.settings);
        if (c.realmIdx >= realms.length - 1 && c.stageIdx >= 3) {
          hint(state, c.lifeNo, "你已至此界之巅，再无大境界可破——禁地夺丹当前不需要（破境丹的门槛只拦大境界突破）。");
        } else {
          const stageName = ["初期", "中期", "后期", "大圆满"][c.stageIdx] ?? "";
          hint(state, c.lifeNo, `禁地夺丹当前不需要：你尚在${realms[c.realmIdx]?.name ?? ""}${stageName}，修至大圆满、下一步即大境界突破时，才需备下破境丹、来此挑战对应禁地的 Boss。`);
        }
        await saveState(ctx, state);
        return toResponse(state);
      }
      const def = breakthroughBossFor(c.realmIdx + 1);
      if (!def) return toResponse(state);
      // U-409/U-608：按一次斗法行动计——斗法行动点 6 点（守卫已
      // 过、交手之前扣，成败都扣；点数不足明示原因、不结算）；
      // 耗时 1 个月由 resolveFight 内的 fight 键统一推进。
      if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      pushLog(state, c.lifeNo, "fight", `⚔️ 禁地夺丹：你踏入${def.placeName}，直面「${def.name}」——胜之夺破境丹，败了养好伤还能再战。`);
      settleBreakthroughBossFight(state);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  economy: defineAction({
    description: "灵石经济（Q17）：在坊市购买丹药（物价按境界分档）、寄卖丹药赚钱、服用丹药，或在听涛洞府升级洞府（聚灵阵）。",
    request: z.object({ kind: z.enum(["buyHeal", "buyCult", "buyBreak", "useHeal", "useCult", "useBreak", "sellPills", "caveUpgrade"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      // U-617：聚财/丹道类法宝（聚宝盆/药王鼎）在本 handler 内统一
      // 读取——买丹折扣、寄卖加成、服丹效果放大都走这一个 fx 快照；
      // 无此 fx 时各项逐字不变。
      const ecoFx = activeArtifactFx(state, c);

      if (args.kind === "buyHeal" || args.kind === "buyCult" || args.kind === "buyBreak") {
        const key = args.kind === "buyHeal" ? "heal" : args.kind === "buyCult" ? "cult" : "brk";
        const item = SHOP[key];
        // 第 37 批 U-242：赠礼解锁的故人名头折扣（全关系最高
        // 档）与法宝折扣同口径叠乘（都无时逐字不变）。
        const giftDiscPct = giftShopDiscountPct(c.relations);
        const basePrice = shopPrice(item.base, c.realmIdx);
        const price = Math.max(1, Math.floor(basePrice * (ecoFx?.shopDiscountPct ? 1 - ecoFx.shopDiscountPct / 100 : 1) * (giftDiscPct > 0 ? 1 - giftDiscPct / 100 : 1)));
        if (c.locationId !== "market") {
          hint(state, c.lifeNo, `买丹要去临渊坊市——你现在不在坊市，${item.name}无处买。`);
        } else if (c.stones < price) {
          hint(state, c.lifeNo, `灵石不足：${item.name}要 ${price} 灵石，你只有 ${c.stones}。`);
        } else {
          c.stones -= price;
          noteSpending(c, "pill", price);
          // 第 25 批 U-116：坊市买的破境丹是行货、记下品品质
          // （品质分账）；其余丹药与改前逐字一致。
          if (key === "brk") addBrkPill(c, "low");
          else c.pills[key] += 1;
          pushLog(state, c.lifeNo, "shop", `在临渊坊市购入「${item.name}」一枚，花费灵石 ${price}（${item.desc}）${giftDiscPct > 0 ? `——掌柜认得你故人的名头，按羁绊解锁的折扣让了 ${giftDiscPct}%` : ""}`);
        }
      }

      if (args.kind === "useHeal") {
        if (c.pills.heal <= 0) {
          hint(state, c.lifeNo, "丹药囊里没有回春丹可服——先去坊市买一颗。");
        } else {
          c.pills.heal -= 1;
          const before = c.hp;
          // U-617：药王鼎丹效放大——回春丹回复比例按配置百分比放大。
          c.hp = Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * 0.5 * (ecoFx?.pillPct ? 1 + ecoFx.pillPct / 100 : 1)));
          pushLog(state, c.lifeNo, "shop", `服下回春丹，气血恢复 ${c.hp - before} 点。`);
        }
      }
      if (args.kind === "useCult") {
        if (c.pills.cult <= 0) {
          hint(state, c.lifeNo, "丹药囊里没有聚气丹可服——先去坊市买一颗。");
        } else {
          c.pills.cult -= 1;
          // U-617：药王鼎丹效放大——聚气丹修为按配置百分比放大。
          const cultGain = Math.floor(55 * (ecoFx?.pillPct ? 1 + ecoFx.pillPct / 100 : 1));
          applyEffects(state, { cult: cultGain });
          pushLog(state, c.lifeNo, "shop", `服下聚气丹，药力化开，修为 +${cultGain}。`);
        }
      }
      if (args.kind === "useBreak") {
        if (c.pills.brk <= 0) {
          hint(state, c.lifeNo, "丹药囊里没有破境丹可服——先去坊市买一颗。");
        } else {
          c.pills.brk -= 1;
          // 第 25 批 U-116：直接服丹换助力时先耗下品（品质分账
          // 自下品起扣，与 syncBrkTiers 的短缺扣减同序）——好
          // 丹留给大突破渡劫时按品质给修正，不在这里白白吃掉。
          if (c.brkTiers) { syncBrkTiers(c); for (const k of ["low", "mid", "high"] as const) { if (c.brkTiers[k] > 0) { c.brkTiers[k] -= 1; break; } } }
          // U-617：药王鼎丹效放大——破境丹助力按配置百分比放大（助力上限 30 不变）。
          const brkGain = Math.floor(15 * (ecoFx?.pillPct ? 1 + ecoFx.pillPct / 100 : 1));
          c.breakBonus = Math.min(30, c.breakBonus + brkGain);
          pushLog(state, c.lifeNo, "shop", `服下破境丹，药力潜伏经脉——下一次突破检定 +${brkGain}（当前助力 +${c.breakBonus}，突破时消耗）。`);
        }
      }

      if (args.kind === "sellPills") {
        if (c.locationId !== "market") {
          hint(state, c.lifeNo, "寄卖丹药要去临渊坊市的丹铺——你现在不在坊市。");
        } else if (c.groupCounts["sellpills"]) {
          hint(state, c.lifeNo, "本周已寄卖过一次丹药了，下周再来。");
        } else {
          // 寄卖必须真扣丹药：优先扣丹药囊里数量最多的一种；一颗没有时
          // 只给提示，不发灵石，也不占用本周寄卖次数。
          const keys = ["heal", "cult", "brk"] as const;
          let sellKey: (typeof keys)[number] | null = null;
          for (const k of keys) {
            if (c.pills[k] > 0 && (sellKey === null || c.pills[k] > c.pills[sellKey])) sellKey = k;
          }
          if (sellKey === null) {
            hint(state, c.lifeNo, "没有可寄卖的丹药——丹药囊是空的，先去坊市买一颗丹药再来寄卖。");
          } else {
            c.pills[sellKey] -= 1;
            c.groupCounts["sellpills"] = 1;
            const baseGain = rngForNext(state, "economy:sell-pills").int(35, 70) + c.realmIdx * 15;
            // U-617：聚宝盆寄卖加成——入账按配置百分比放大（仍走 applyEffects 的富贵天赋修正）。
            const gain = ecoFx?.sellPct ? Math.floor(baseGain * (1 + ecoFx.sellPct / 100)) : baseGain;
            applyEffects(state, { stones: gain });
            pushLog(state, c.lifeNo, "shop", `把丹药囊里的一颗「${SHOP[sellKey].name}」寄卖给坊市丹铺（${SHOP[sellKey].name} −1），入账灵石 +${gain}（本周寄卖已达上限）。`);
          }
        }
      }

      if (args.kind === "caveUpgrade") {
        if (c.locationId !== "cave") {
          hint(state, c.lifeNo, "升级洞府聚灵阵要在听涛洞府进行——你现在不在洞府。");
        } else if (c.caveLevel >= 3) {
          hint(state, c.lifeNo, "聚灵阵已是三级满级，升无可升。");
        } else {
          const cost = caveUpgradeCost(c.caveLevel, c.realmIdx);
          if (c.stones < cost) {
            hint(state, c.lifeNo, `灵石不足：升级聚灵阵要 ${cost} 灵石，你只有 ${c.stones}。`);
          } else {
            c.stones -= cost;
            noteSpending(c, "cave", cost);
            c.caveLevel += 1;
            // 第 42 批 U-282：聚灵阵首次升起时落定产材料锚点
            // （此后按周期产材料，锚点制不漏不重）。
            if (c.caveLevel === 1 && typeof c.caveProduceAnchorMonth !== "number") c.caveProduceAnchorMonth = c.totalMonths;
            pushLog(state, c.lifeNo, "shop", `听涛洞府升级至 ${c.caveLevel} 级聚灵阵（花费灵石 ${cost}）：在此修炼每年前多得修为 +${c.caveLevel * 3}。`);
          }
        }
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  social: defineAction({
    description: "社交（Q18）：广交道友结识新关系；拜访道友、与道侣双修、向师父请教（得破境助力）、指点徒弟（得进项）、赠礼，以及与仇敌决斗或和解。好感增减与档位出自好感配置表（U-269），双修有成败检定（U-240），双修/和解有累积门槛（U-271：双修须情谊达标且累计赠礼够数、和解须先与该仇敌决斗切磋过），长期不互动的好感按月递减（U-270）。",
    request: z.object({
      kind: z.enum(["meet", "visit", "dual", "guidance", "teach", "gift", "duel", "reconcile"]),
      relationId: z.string().optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // 第 23 批 U-099：陨丹封情——陨丹在身时社交全锁（结识/
      // 拜访/双修/请教/指点/赠礼/决斗/和解一概不受理），只记
      // 提示、状态分毫不动；解除条件达成后由 syncFatePill 落
      // 定解锁。陨丹只锁往来，不动任何数值与判定。
      if (c.fatePill) {
        hint(state, c.lifeNo, "💊 陨丹封情：丹田里那枚陨丹还封着你的情感——这一世你谁也亲近不起来，旧账也算不动。等修为踏入下一境、前世之谜再拼回几枚碎片，丹化了，路才重新开（条件进度见角色页）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const wk = weekKeyOf(new Date());
      if (c.weekKey !== wk) { c.weekKey = wk; c.groupCounts = {}; c.exploreCounts = {}; }
      // U-617：社交类法宝（同心结）——情谊与仇怨的增减幅度按配置
      // 百分比放大（结识/拜访/双修/请教/指点/赠礼六处同口径）；无
      // 此 fx 时倍率恒为 1、各处数值逐字不变。
      const socialFx = activeArtifactFx(state, c);
      const bondGain = (base: number) => (socialFx?.socialPct ? Math.max(1, Math.floor(base * (1 + socialFx.socialPct / 100))) : base);

      if (args.kind === "meet") {
        if (!["market", "sect", "temple", "village", "fields", "arena"].includes(c.locationId)) {
          hint(state, c.lifeNo, "此地人迹罕至，广交道友要去坊市、青云山门、云深寺、凡间村落、灵田或论道台。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        const known = new Set(c.relations.map((r) => r.npcId));
        // 第 35 批 U-220：本世已寿终的 NPC 不再出现于结识池；
        // 活人结识遍了之后，池里换上已故者的后人（故人之后，
        // 每位故人只结识一位后人——后人关系带 successor 标
        // 记、名字与衣钵都沿用故人，家族连续性落在此处）。
        const deadSet = new Set(c.deadNpcs ?? []);
        // 第 39 批 U-265：避世中的高境界 NPC 不进结识池——无
        // 信物、碎片未达门槛时不可见、不可结识（解锁口径见
        // state.secludedUnlocked；已结识者不受影响）。
        const alivePool = NPCS.filter((n) => n.kind !== "enemy" && !known.has(n.id) && !deadSet.has(n.id) && !(secludedFor(n.id) && !secludedUnlocked(state, c, n.id)));
        const successorPool = alivePool.length === 0
          ? NPCS.filter((n) => n.kind !== "enemy" && !known.has(n.id) && deadSet.has(n.id) && !c.relations.some((r) => r.npcId === n.id && r.successor))
          : [];
        const pool = alivePool.length > 0 ? alivePool : successorPool;
        const isSuccessorMeet = alivePool.length === 0 && successorPool.length > 0;
        if (pool.length === 0) {
          hint(state, c.lifeNo, deadSet.size > 0 ? "能结识的人你都已结识遍了，故人之后也都见过——暂时没有新面孔。" : "能结识的人你都已结识遍了，暂时没有新面孔。");
          await saveState(ctx, state);
          return toResponse(state);
        }
        // U-409：社交动作耗行动点 6（配置表）——真正结识之前扣
        // 点；点数不足明示原因、不掷骰不耗时。
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        // U-575：结识人选同走权重表抽取（等权，概率不变）。
        // 第 37 批 U-230：牵绊够深者更易重逢——抽取权重按跨
        // 世牵绊档放大（无牵绊者权重 1、与等权逐字一致）。
        const npc = weighted(rngForNext(state, "social:meet-npc"), pool.map((n) => ({ value: n, commonality: bondTierFor(state.pastBonds?.[n.id] ?? 0)?.weight ?? 1 })));
        // U-563：广交道友检定出自检定配置表（SKILL_CHECKS.socialMeet）。
        // Q34：社交系统骰面 d40（下限随好感——初次结识按 0、上限随机
        // 缘）；难度按双方境界差动态算（socialDcFor）：对方境界高你
        // 越多越难亲近，低你越多越易结交。
        // 第 35 批 U-211：结识难度按对方性格修正（孤僻难近、
        // 外向易亲），只进难度不改骰面与阈值口径。
        const meetDc = socialDcFor(SKILL_CHECKS.socialMeet.dc, c.realmIdx, npc.realm) + npcTraitDefOf(npc).meetDcShift;
        const roll = rollCheck(state, c, SKILL_CHECKS.socialMeet.attr, meetDc, 0, [], "normal", { system: "social", bond: 0 });
        // U-577：初始情谊改走 bellFloat 正态波动（范围不变：成功 22–32、
        // 失败 10–18，只是取值集中在均值附近、极端跳变少；整数取整）。
        // U-269：区间端点进好感配置表（affection.json），数值不变。
        const bondRng = rngForNext(state, "social:meet-bond");
        let bond = bondGain(Math.round(roll.success ? bellFloat(bondRng, AFFECTION.meetSuccessMin, AFFECTION.meetSuccessMax) : bellFloat(bondRng, AFFECTION.meetFailMin, AFFECTION.meetFailMax)));
        // 第 35 批 U-220：故人之后的初始情谊按配置比例折算
        // （承的是故人的余荫，不是故人本人）。
        if (isSuccessorMeet) bond = Math.max(1, Math.floor(bond * SOCIAL_LIFE.npcDeath.successorBondPct / 100));
        addRelation(state, c, npc.id, npc.kind, bond, isSuccessorMeet ? `广交道友时结识了故人${npc.name}的后人，承其衣钵、续其名姓（${npc.desc}）` : `广交道友时结识（${npc.desc}）`);
        if (isSuccessorMeet) {
          const newRel = c.relations.find((r) => r.npcId === npc.id);
          if (newRel) newRel.successor = true;
        }
        // 第 37 批 U-230：轮回后重逢保留好感——跨世牵绊按档
        // 保留比例折算为情谊加成、叠加初始情谊（钳 100）；与
        // U-217 间隙牵绊分开记账、两路可叠加。无牵绊逐字不变。
        {
          const fate = state.pastBonds?.[npc.id] ?? 0;
          const fateTier = bondTierFor(fate);
          if (fateTier && fateTier.keepPct > 0) {
            const keep = Math.floor(fate * fateTier.keepPct / 100);
            const newRel = c.relations.find((r) => r.npcId === npc.id);
            if (keep > 0 && newRel) {
              newRel.bond = Math.min(100, newRel.bond + keep);
              pushLog(state, c.lifeNo, "social", `🔗 前世牵绊：你与${npc.name}的牵绊 ${fate} 跨过了轮回——重逢结识，保留情谊 +${keep}（按牵绊档保留 ${fateTier.keepPct}% 折算，现 ${newRel.bond}）。牵绊与记忆保留无关：记得多少是另一回事，缘分深浅是这一笔账。`);
            }
          }
        }
        // 第 36 批 U-217：死亡间隙谈成的牵绊在此兑现——下一
        // 世与该 NPC 重逢结识时，间隙牵绊按值折算为情谊加成
        // 叠加到初始情谊上（钳 100），兑现后清除该键（只兑现
        // 一次）。无结转时逐字不变。
        {
          const carry = state.intervalCarry?.[npc.id] ?? 0;
          if (carry > 0) {
            const newRel = c.relations.find((r) => r.npcId === npc.id);
            if (newRel) {
              newRel.bond = Math.min(100, newRel.bond + carry);
              pushLog(state, c.lifeNo, "social", `🌫️ 忘川牵绊兑现：死亡间隙里与${npc.name}残影谈成的话没有白费——重逢结识，情谊额外 +${carry}（${newRel.bond}）。`);
            }
            delete state.intervalCarry[npc.id];
          }
        }
        // 第 38 批 U-252：跨世重逢的不对等形态在此落定——轮
        // 回结算时按牵绊掷定的形态（asymModes）决定这段重逢
        // 的记忆格局：故人记得你（初始情谊额外加成）、只有
        // 你记得（牵绊先行入账）、或两两相忘（只留一条日志
        // 供玩家对照）；落定后清除该键、形态记到关系上供界
        // 面展示。无账目时逐字不变。
        {
          const mode = state.asymModes?.[npc.id] ?? "";
          if (mode) {
            const newRel = c.relations.find((r) => r.npcId === npc.id);
            if (newRel) {
              newRel.asymMode = mode;
              if (mode === "npcRemembers") {
                newRel.bond = Math.min(100, newRel.bond + SOCIAL_LEGACY.asym.npcRemembersBond);
                pushLog(state, c.lifeNo, "social", `🪞 跨世不对等：${npc.name}盯着你看了许久，忽然道：「我们……是不是在哪里见过？」——他（她）记得你，你却只记得个大概。这份先行的亲近让情谊额外 +${SOCIAL_LEGACY.asym.npcRemembersBond}（${newRel.bond}）。不对等的记忆，也是轮回的一部分。`);
              } else if (mode === "playerRemembers") {
                newRel.fate = Math.min(100, (newRel.fate ?? 0) + SOCIAL_LEGACY.asym.playerRemembersFate);
                pushLog(state, c.lifeNo, "social", `🪞 跨世不对等：你记得与${npc.name}的种种前尘，他（她）却只当你是初见的陌生人——你把千言万语咽回去，只道了句「有缘」。这份单方面的记得，先记成牵绊 +${SOCIAL_LEGACY.asym.playerRemembersFate}。`);
              } else {
                pushLog(state, c.lifeNo, "social", `🪞 跨世不对等：与${npc.name}擦肩重逢，两两相忘——前世种种，谁也不记得谁。干干净净，也是一种缘分。`);
              }
            }
            delete state.asymModes[npc.id];
          }
        }
        c.lastRoll = { label: "广交道友", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: roll.success, text: roll.success ? `与${npc.name}相谈甚欢，一见如故。` : `与${npc.name}寒暄几句，算是混了个脸熟。`, detail: roll.detail };
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
        checkDeath(state, "结交道友时寿元耗尽");
        await saveState(ctx, state);
        return toResponse(state);
      }

      const rel = c.relations.find((r) => r.npcId === args.relationId);
      if (!rel) {
        hint(state, c.lifeNo, "这段关系已不在你的故人名单里了（对方已离世，或恩怨已了结）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // U-271 高阶互动累积门槛（门槛值进 U-269 配置表）：双修须
      // 情谊 ≥ dualGateBond 且对道侣累计赠礼 ≥ dualGateGifts 次；
      // 和解须与该仇敌累计决斗（切磋）≥ reconcileGateDuels 次。
      // 门槛未过与类型不匹配同口径：只给提示、不扣行动点。
      const dualGateOk = rel.kind !== "partner" || (rel.bond >= AFFECTION.dualGateBond && (rel.gifts ?? 0) >= AFFECTION.dualGateGifts);
      const reconcileGateOk = rel.kind !== "enemy" || (rel.duels ?? 0) >= AFFECTION.reconcileGateDuels;
      // 第 35 批 U-211：赠礼按对方性格结算——清高者却而不受
      // （不受理、不扣点不扣石、只给提示）；贪财者加倍领情、
      // 孤僻者领情打折（giftPct 进 social-life.json 配置表）。
      const relNpc = NPCS.find((n) => n.id === rel.npcId);
      const relTrait = npcTraitDefOf(relNpc);
      const giftRefused = args.kind === "gift" && rel.kind !== "enemy" && relTrait.giftRefuse;
      const traitGiftBond = (base: number) => Math.max(1, Math.round(base * (1 + relTrait.giftPct / 100)));
      // U-409：社交动作耗行动点 6（配置表）——只对真正会执行的
      // 互动扣点（与下方各分支的执行条件同口径：关系类型匹配、
      // 赠礼/和解的灵石付得起）；类型不匹配等只给提示的调用不
      // 扣点。扣点在任何结算之前，成败都扣（赠礼无掷骰、送出
      // 即扣）。
      const socialWillRun =
        args.kind === "visit" ? rel.kind !== "enemy"
        : args.kind === "dual" ? rel.kind === "partner" && dualGateOk
        : args.kind === "guidance" ? rel.kind === "master"
        : args.kind === "teach" ? rel.kind === "disciple"
        : args.kind === "gift" ? c.stones >= 30 && !giftRefused
        : args.kind === "duel" ? rel.kind === "enemy"
        : args.kind === "reconcile" ? rel.kind === "enemy" && c.stones >= 50 && reconcileGateOk
        : false;
      if (socialWillRun && !spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
      const clampBond = () => { rel.bond = Math.max(0, Math.min(100, rel.bond)); };
      // U-270：本调用是否真正发生了一次互动（任一结算分支命中）
      // ——命中才在收尾时刷新该关系的递减空闲时钟；只给提示的
      // 调用（类型不匹配/门槛未过/灵石不足）不算往来。
      let interacted = false;

      if (args.kind === "visit" && rel.kind !== "enemy") {
        interacted = true;
        const visitRng = rngForNext(state, "social:visit");
        // U-577：拜访情谊增益改走 bellFloat 正态波动（范围 4–9 不变，
        // 取值集中在均值附近；整数取整）。U-269：端点进配置表。
        // 第 37 批 U-238：羁绊成长线给拜访的情谊增益（无档为 0）。
        const gain = bondGain(Math.round(bellFloat(visitRng, AFFECTION.visitMin, AFFECTION.visitMax))) + bondLineBonusOf(rel).visitBonus;
        rel.bond += gain; clampBond();
        // 2026-11-18 自测修复：拜访的额外收益（论道修为 / 业力 /
        // 道侣贴补灵石）此前只落账不记日志，玩家对不上账——结算
        // 前后实测差值（经天赋修正后的实际到手数）一并写进日志，
        // 与其他社交动作的记账口径一致。掷骰与结算顺序不变。
        const before = { cult: c.cultivation, karma: c.karma, stones: c.stones };
        applyEffects(state, { cult: 8 + visitRng.int(0, 10), karma: 1 });
        if (rel.kind === "partner") applyEffects(state, { stones: visitRng.int(0, 15) });
        const gains: Effect = {};
        if (c.cultivation !== before.cult) gains.cult = c.cultivation - before.cult;
        if (c.karma !== before.karma) gains.karma = c.karma - before.karma;
        if (c.stones !== before.stones) gains.stones = c.stones - before.stones;
        const gainText = formatEffectGains(gains);
        pushLog(state, c.lifeNo, "social", `登门拜访${rel.name}，叙谈半日，情谊 +${gain}（${rel.bond}）。${gainText ? `席间另有所获：${gainText}。` : ""}`);
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
        // U-407：登门拜访一回，推进连环任务当前阶段的「拜访」目标
        // （按被访 NPC 匹配；仇敌不可拜访、不在此列）。
        bumpQuests(state, "visit", { npcId: rel.npcId });
      }

      if (args.kind === "dual" && rel.kind === "partner" && dualGateOk) {
        interacted = true;
        // U-240 双修成败结算：双修先过一道检定（检定配置表
        // SKILL_CHECKS.dualCultivation，社交骰面、下限随情谊）——
        // 成功照旧得修为且情谊 +dualSuccessBond；失败无修为进账、
        // 情谊 −dualFailBond（成败值进 U-269 配置表）。成败都耗
        // 时、都扣行动点（上方已扣），失败不计本周收益衰减次数。
        const dualDc = socialDcFor(SKILL_CHECKS.dualCultivation.dc, c.realmIdx, NPCS.find((n) => n.id === rel.npcId)?.realm ?? c.realmIdx);
        const roll = rollCheck(state, c, SKILL_CHECKS.dualCultivation.attr, dualDc, 0, [], "normal", { system: "social", bond: rel.bond });
        if (roll.success) {
          const mult = decayMult(c.groupCounts["social"] ?? 0);
          // 第 37 批 U-241：双修收益按道侣情谊档位加成（好感
          // 越高收益越高、只按档位表结算——与 U-240 的成败结
          // 算分开；档位表全覆盖、最低档 +5%）。
          const dualPct = dualCultPctFor(rel.bond);
          // 第 19 批 U-070：双修入账同样过每世修为上限钳制。
          const gain = clampLifeCultGain(state, c, Math.max(1, Math.floor((30 + Math.floor(rel.bond / 2) + Math.floor(c.sense / 2)) * mult * (1 + dualPct / 100))));
          c.cultivation += gain; c.totalCultivation += gain;
          c.groupCounts["social"] = (c.groupCounts["social"] ?? 0) + 1;
          const dualBond = bondGain(AFFECTION.dualSuccessBond);
          rel.bond += dualBond; clampBond();
          c.lastRoll = { label: `双修·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `与${rel.name}同参双修，阴阳调和、心意相通。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `与道侣${rel.name}同参双修（判定明细：${roll.detail.text}），阴阳调和，修为 +${gain}${mult < 1 ? `（本周同类收益衰减至 ${Math.round(mult * 100)}%）` : ""}（含好感档位加成 +${dualPct}%：情谊 ${rel.bond - dualBond} 时查档），情谊 +${dualBond}（${rel.bond}）。`);
        } else {
          const dualBond = bondGain(AFFECTION.dualFailBond);
          rel.bond -= dualBond; clampBond();
          c.lastRoll = { label: `双修·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `与${rel.name}双修时灵气相冲，一时岔了气——这一回没修出什么，反倒生了些龃龉。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `与道侣${rel.name}双修不成（判定明细：${roll.detail.text}）：灵气相冲、双双岔气，修为无进，情谊 −${dualBond}（${rel.bond}）。`);
        }
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
      }

      if (args.kind === "guidance" && rel.kind === "master") {
        interacted = true;
        // 第 37 批 U-238：羁绊成长线给请教的破境助力增益（无档为 0）。
        const guideLineBonus = bondLineBonusOf(rel).guidanceBonus;
        c.breakBonus = Math.min(30, c.breakBonus + 12 + guideLineBonus);
        applyEffects(state, { cult: 20 });
        const guideBond = bondGain(AFFECTION.guidanceBond);
        rel.bond += guideBond; clampBond();
        pushLog(state, c.lifeNo, "social", `向师父${rel.name}请教关窍，师父三言两语点破迷津：修为 +20，下一次突破助力 +${12 + guideLineBonus}（当前 +${c.breakBonus}，突破时消耗${guideLineBonus > 0 ? `；含羁绊成长线增益 +${guideLineBonus}` : ""}），情谊 +${guideBond}（${rel.bond}）。`);
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
      }

      if (args.kind === "teach" && rel.kind === "disciple") {
        interacted = true;
        // 第 35 批 U-227：徒弟经传功攒下的修为撑指点进项（每
        // teachIncomePerCult 点修为 +1 灵石进项）——没传过功
        // 的徒弟 cult 为 0、进项逐字不变。
        // 第 37 批 U-238：羁绊成长线给指点进项的增益 %（无档为 0、逐字不变）。
        const teachPct = bondLineBonusOf(rel).teachPct;
        const gain = Math.floor((18 + Math.floor(rel.bond / 2) + Math.floor((rel.cult ?? 0) / SOCIAL_LIFE.empower.teachIncomePerCult)) * (1 + teachPct / 100));
        applyEffects(state, { stones: gain, karma: 2 });
        const teachBond = bondGain(AFFECTION.teachBond);
        rel.bond += teachBond; clampBond();
        pushLog(state, c.lifeNo, "social", `指点徒弟${rel.name}修行，徒弟替你办了几桩差事，进项灵石 +${gain}${teachPct > 0 ? `（含羁绊成长线增益 +${teachPct}%）` : ""}，情谊 +${teachBond}（${rel.bond}）。`);
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
      }

      if (args.kind === "gift") {
        if (giftRefused) {
          hint(state, c.lifeNo, `${rel.name}把礼推了回来：「无功不受禄。」——${relTrait.name}的人不收礼，送礼这条路在他这儿走不通，靠往来交心吧。`);
        } else if (c.stones < 30) {
          hint(state, c.lifeNo, `灵石不足：赠礼要备 30 灵石，你只有 ${c.stones}。`);
        } else {
        interacted = true;
        c.stones -= 30;
        // U-271：赠礼真实送出即计入本段关系的累计赠礼次数（双
        // 修累积门槛读此计数）；U-269：情谊/仇怨增减量进配置表。
        rel.gifts = (rel.gifts ?? 0) + 1;
        if (rel.kind === "enemy") {
          const giftBond = traitGiftBond(bondGain(AFFECTION.giftBond));
          rel.bond -= giftBond; clampBond();
          pushLog(state, c.lifeNo, "social", `备上一份厚礼送给${rel.name}，话没说透，礼先到了——仇怨 −${giftBond}（${rel.bond}）。`);
          if (rel.bond <= 0) { c.relations = c.relations.filter((r) => r !== rel); pushLog(state, c.lifeNo, "social", `与${rel.name}的仇怨就此化干戈为玉帛。`); }
        } else {
          const giftBond = traitGiftBond(bondGain(AFFECTION.giftBond));
          rel.bond += giftBond; clampBond();
          pushLog(state, c.lifeNo, "social", `赠礼${rel.name}（灵石 −30），对方郑重收下，情谊 +${giftBond}（${rel.bond}）${relTrait.giftPct !== 0 ? `（${relTrait.name}的性子，领情${relTrait.giftPct > 0 ? "格外多些" : "格外少些"}）` : ""}。`);
          // 第 37 批 U-242：赠礼后校验羁绊档位——情谊跨过新
          // 档位即解锁新对话与增益（档位表 giftUnlocks：坊市
          // 买丹折扣取全关系最高档、道侣档另给修炼加成，结
          // 算在 partnerCultivatePctOf 与买丹价格处）。
          const unlockedNow = giftTierCountFor(rel.bond);
          if (unlockedNow > (rel.giftTier ?? 0)) {
            rel.giftTier = unlockedNow;
            const gt = SOCIAL_BONDS.giftUnlocks.tiers[unlockedNow - 1]!;
            pushLog(state, c.lifeNo, "social", `🎁 羁绊解锁 · 「${gt.name}」：${rel.name}收下这份礼，沉默片刻，道：${gt.dialogue}${gt.shopDiscountPct > 0 ? `（增益解锁：坊市买丹凭故人名头享 ${gt.shopDiscountPct}% 折扣）` : ""}${gt.partnerCultPct > 0 && rel.kind === "partner" ? `（增益解锁：道侣修炼加成 +${gt.partnerCultPct}%）` : ""}`);
          }
        }
        }
      }

      if (args.kind === "duel" && rel.kind === "enemy") {
        interacted = true;
        // U-271：决斗即与该仇敌的一次切磋——计入累计切磋次数
        // （和解的累积门槛读此计数；决斗获胜关系即了结、计数随
        // 关系一同消散，不影响门槛语义）。
        rel.duels = (rel.duels ?? 0) + 1;
        // U-563：决斗难度公式出自检定配置表（checks.ts 的 DUEL_CHECK）。
        // Q34 相对差距：决斗走斗法骰面 d20，难度按对方境界计（境界差
        // 直接体现在难度上），不再按玩家自身境界。
        const npcRealm = NPCS.find((n) => n.id === rel.npcId)?.realm ?? c.realmIdx;
        const dc = duelDcFor(npcRealm, rel.bond);
        const roll = rollCheck(state, c, DUEL_CHECK.attr, dc, 0, [], "normal", { system: "combat" });
        if (roll.success) {
          const stones = 40 + c.realmIdx * 30;
          applyEffects(state, { stones, cult: 30, karma: 3 });
          c.lastRoll = { label: `决斗·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `你正面击败${rel.name}，多年仇怨一朝了结，还赢了彩头灵石 ${stones}。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `与仇敌${rel.name}决斗获胜（判定明细：${roll.detail.text}）：仇怨了结，灵石 +${stones}、修为 +30。`);
          c.relations = c.relations.filter((r) => r !== rel);
        } else {
          const dmg = 30 + c.realmIdx * 8;
          applyEffects(state, { hp: -dmg });
          rel.bond = Math.min(100, rel.bond + AFFECTION.duelLoseBond); // U-269：决斗落败仇怨增量进配置表
          c.lastRoll = { label: `决斗·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `你败给了${rel.name}，带伤退走——仇没报成，怨更深了。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `与仇敌${rel.name}决斗落败（判定明细：${roll.detail.text}）：气血 −${dmg}，仇怨 +${AFFECTION.duelLoseBond}（${rel.bond}）。`);
        }
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
      }

      if (args.kind === "reconcile" && rel.kind === "enemy" && c.stones < 50) {
        hint(state, c.lifeNo, `灵石不足：和解要备 50 灵石摆一桌酒，你只有 ${c.stones}。`);
      }

      if (args.kind === "reconcile" && rel.kind === "enemy" && c.stones >= 50 && reconcileGateOk) {
        interacted = true;
        // Q34：和解走社交骰面 d40（下限随仇怨、上限随机缘），难度按
        // 双方境界差动态算（socialDcFor）。
        const npcRealm = NPCS.find((n) => n.id === rel.npcId)?.realm ?? c.realmIdx;
        const reconcileDc = socialDcFor(SKILL_CHECKS.reconcile.dc, c.realmIdx, npcRealm);
        const roll = rollCheck(state, c, SKILL_CHECKS.reconcile.attr, reconcileDc, 0, [], "normal", { system: "social", bond: rel.bond });
        if (roll.success) {
          c.stones -= 50;
          applyEffects(state, { karma: 5 });
          c.lastRoll = { label: `和解·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `一桌酒、一席话，你与${rel.name}把话说开——五十灵石买个清净，值。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `与仇敌${rel.name}和解（判定明细：${roll.detail.text}）：花费灵石 50，仇怨一笔勾销。`);
          c.relations = c.relations.filter((r) => r !== rel);
        } else {
          c.stones -= 25;
          rel.bond = Math.min(100, rel.bond + AFFECTION.reconcileFailBond); // U-269：和解失败仇怨增量进配置表
          c.lastRoll = { label: `和解·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `${rel.name}酒照喝、钱照收，话却不肯说满——和解没成，还搭进去二十五灵石。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `与仇敌${rel.name}和解失败（判定明细：${roll.detail.text}）：花费灵石 25，仇怨 +${AFFECTION.reconcileFailBond}（${rel.bond}）。`);
        }
        advanceActionMonths(state, "social"); // U-608：社交耗时按细时钟配置表（social，配置表定 3 月）
      }

      // 关系类型不匹配：上面各分支都不会命中，这里统一给出原因，不再静默。
      const relName = REL_KIND_NAME[rel.kind] ?? "故人";
      if (args.kind === "visit" && rel.kind === "enemy") {
        hint(state, c.lifeNo, `${rel.name}是你的仇敌，仇怨未消，不会让你登门拜访——先和解，或决斗了结这段仇怨。`);
      }
      if (args.kind === "dual" && rel.kind !== "partner") {
        hint(state, c.lifeNo, `双修需要道侣关系——${rel.name}是你的${relName}，不是道侣。`);
      }
      if (args.kind === "dual" && rel.kind === "partner" && !dualGateOk) {
        hint(state, c.lifeNo, `双修是高阶互动，讲究情谊与往来双至：须与${rel.name}情谊 ≥ ${AFFECTION.dualGateBond}（当前 ${rel.bond}）且累计赠礼 ≥ ${AFFECTION.dualGateGifts} 次（已赠 ${rel.gifts ?? 0} 次）——先多拜访、备礼相赠，两样都够了再来同参。`);
      }
      if (args.kind === "reconcile" && rel.kind === "enemy" && !reconcileGateOk) {
        hint(state, c.lifeNo, `与${rel.name}和解之前，先真刀真枪切磋过一场再说：累计决斗 ≥ ${AFFECTION.reconcileGateDuels} 次（已决斗 ${rel.duels ?? 0} 次）——彼此摸清了斤两，才谈得上坐下来讲和。先点「决斗」与他过过招。`);
      }
      if (args.kind === "guidance" && rel.kind !== "master") {
        hint(state, c.lifeNo, `请教需要师父关系——${rel.name}是你的${relName}，不是师父。`);
      }
      if (args.kind === "teach" && rel.kind !== "disciple") {
        hint(state, c.lifeNo, `指点需要徒弟关系——${rel.name}是你的${relName}，不是徒弟。`);
      }
      if (args.kind === "duel" && rel.kind !== "enemy") {
        hint(state, c.lifeNo, `决斗只能向仇敌发起——${rel.name}是你的${relName}，与你无冤无仇。`);
      }
      if (args.kind === "reconcile" && rel.kind !== "enemy") {
        hint(state, c.lifeNo, `和解是说给仇敌听的——${rel.name}是你的${relName}，与你并无仇怨。`);
      }

      // U-270：真正发生过互动且关系尚在时，刷新这段关系的递减
      // 空闲时钟（决斗胜/和解成后关系已了结，不在此列）。
      if (interacted && c.relations.includes(rel)) noteRelationInteraction(c, rel);

      // U-170：与这位 NPC 互动过一次，他此刻的时效台词便算听
      // 过了——记入 gossipSeen，本世内同一条不再重复呈现（新
      // 台词要等世界状态变化出新条、或下一世）。meet 分支在上
      // 方已 return、不在此列：初见之人先听其言，下次互动再算
      // 听过。关系已被了结（决斗胜/和解成）时 rel 已不在名单，
      // gossipLineFor 只读状态、标记照记，无副作用。
      const heard = gossipLineFor(state, c, rel.npcId);
      if (heard) c.gossipSeen = [...(c.gossipSeen ?? []), heard.id];

      checkDeath(state, "社交往来中寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  retrocognize: defineAction({
    description: "寿元回溯（U-433）：对一位已结识 NPC 发动回溯——消耗回溯机会 1 次（探索稀有事件「回溯之机」攒得，上限 3 次）+ 寿元定额 5 年（60 个月，自寿元上限扣减、走既有寿元账目；剩余寿元须严格大于定额才付得起，不足时拦下并明示，绝不因回溯直接致死；不耗行动点、不推进月份），换回其一生里的一条真信息（三类之一，种子掷定：功法线索——揭示其所擅功法并对当前修习功法走既有参悟通道小额入账 / 遗藏位置——本世 U-422 随机埋点遗藏线索升一档，无遗藏时折为该 NPC 私藏线索的小额灵石 / 仇敌关系——揭示其隐藏关系标记并在社交界面标示）。回溯呈现该 NPC 的一生片段（配置文案池）；不改变被回溯者的任何状态数值（好感/关系/存亡一字不动，标记另存）。未结识的 NPC 不可回溯。U-435 金手指门闩：第一世十六岁觉醒前服务端同口径拦截并明示（未解锁时回溯之机不呈现、社交页回溯入口整段不可见，三层一致）；觉醒后永久解锁、跨世保留，第二世起开局即有。",
    request: z.object({ npcId: z.string().min(1) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      // U-435 金手指门闩（服务端与呈现/入口同口径）：未觉醒
      // 时构造请求也拦下并明示——推演前尘的本事要到第一世
      // 十六岁那年才在识海里苏醒；觉醒后随魂长驻、世世即有。
      if (!retroGateUnlocked(state)) {
        hint(state, c.lifeNo, `回溯之能尚未觉醒：推演前尘、回溯他人一生的金手指，要到第一世满 ${RETROCOGNITION.unlockAgeYears} 岁那年才会在识海里苏醒——未觉醒前，回溯之机不会现世、回溯入口也不会出现，你无从溯起任何人的一生。待觉醒之后，此能随魂长驻，第二世起开局即在。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const rel = c.relations.find((r) => r.npcId === args.npcId);
      if (!rel) {
        hint(state, c.lifeNo, "回溯无从溯起：此人尚未与你结识——未结识者的一生与你无关，先去结识（探索机缘或「广交道友」），再来回溯。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const profile = retroProfileByNpc(args.npcId);
      if (!profile) {
        hint(state, c.lifeNo, `回溯无从溯起：${rel.name}的生平不在回溯所及之内。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (Math.floor(c.retroChances ?? 0) < 1) {
        hint(state, c.lifeNo, `回溯之机不足：你手里没有可用的回溯机会（0/${RETROCOGNITION.maxChances} 次）——机会只从探索稀有事件「回溯之机」里得来，多去各处探索，遇上了记得收下。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const block = retroLifespanBlockReason(c);
      if (block) {
        hint(state, c.lifeNo, block);
        await saveState(ctx, state);
        return toResponse(state);
      }
      settleRetrocognition(state, args.npcId, profile);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- 第 14 批：U-010 固定节点取回 / U-011 图鉴法宝领取 ----------
  claimNodeCache: defineAction({
    description: "固定节点领取（U-010）：在山下凡村的村口土地庙取回历世寄存的遗留物（矿石/丹药/鱼饵，轮回落定时由陨落者行囊余物整批存入、多世未领累计）——整批入本世行囊、取回后庙里清空；已领之物不会随轮回散失。不耗行动点、不推进月份；不在凡村、庙里无存货或有待决事件时只记提示、不动状态。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.locationId !== NODE_CACHE.nodeLocationId) {
        hint(state, c.lifeNo, `土地庙在山下凡村：寄存的遗留物锁在${NODE_CACHE.nodeName}的供桌下——先回凡村，再来取回。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const nc = state.nodeCache;
      if (nodeCacheEmpty(nc) || !nc) {
        hint(state, c.lifeNo, `${NODE_CACHE.nodeName}的供桌下空空如也：还没有哪一世往这里存过东西——轮回落定时，行囊里余下的矿石、丹药与鱼饵会自动存进来。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const text = nodeCacheItemsText(nc);
      for (const [oreId, n] of Object.entries(nc.ores)) {
        if (n > 0) c.ores[oreId] = (c.ores[oreId] ?? 0) + n;
      }
      c.pills.heal += nc.pills.heal; c.pills.cult += nc.pills.cult; c.pills.brk += nc.pills.brk;
      c.bait += nc.bait;
      state.nodeCache = null;
      pushLog(state, c.lifeNo, "treasure", `🏯 ${NODE_CACHE.nodeName}取回遗留：第${nc.fromLife}世存下的${text}，整批取回入行囊——庙里就此清空，已领之物自此归你这一世所有。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  claimCodexArtifact: defineAction({
    description: "图鉴集满领法宝（U-011）：任一图鉴（功法/敌情/签到）集满后，可到临渊坊市万宝阁领取全表最强法宝「无始帝钟」为本命法宝——每世限领一次，轮回后图鉴保留、法宝需重新领取；本命法宝槽已被占用（已有法宝在身）时不可领；领取走 grantArtifact 统一口径（境界未达该宝门槛时封存、加成不生效，达门槛自动解封）。不在坊市、无图鉴集满、本世已领过或有待决事件时只记提示、不动状态。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const reward = CODEX_MASTERY.artifactReward;
      const def = artifactById(reward.artifactId) ?? ARTIFACTS.find((a) => a.id === reward.artifactId);
      if (!def) return toResponse(state);
      if (c.codexArtifactClaimed) {
        hint(state, c.lifeNo, `本世已领过图鉴集满的法宝奖励了：图鉴奖励每世限领一次——图鉴本身跨世保留，下一世集满状态仍在，可再来坊市领取（法宝需重新领取）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!anyCodexComplete(state)) {
        hint(state, c.lifeNo, "图鉴尚未集满：功法图鉴、敌情图鉴、签到图鉴任一集满，万宝阁才会把镇阁之宝请出来——先去把图鉴补齐。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (c.locationId !== reward.claimLocationId) {
        hint(state, c.lifeNo, `领取处在${locById(reward.claimLocationId)?.name ?? "坊市"}的万宝阁：图鉴集满的法宝要在那里当面交割——先去坊市，再来领取。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (c.artifactId) {
        hint(state, c.lifeNo, `本命法宝槽已有「${c.artifactName}」在身：图鉴奖励的「${def.name}」无处安放——法宝槽只有一个，本世先用着现在这件，下一世再来领。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const sealed = grantArtifact(state, c, def);
      c.codexArtifactClaimed = true;
      pushLog(state, c.lifeNo, "treasure", sealed
        ? `🏆 图鉴集满，万宝阁请出镇阁之宝「${def.name}」相赠——但此宝需${realmsFor(state.settings)[def.minRealm]?.name ?? ""}境方能认主，你当前境界未至，法宝封存于身、加成暂不生效，境界达到后自动解封。图鉴跨世保留，此后每世集满仍可再来领取（每世限领一次）。`
        : `🏆 图鉴集满，万宝阁请出镇阁之宝「${def.name}」相赠——本命法宝就此认主。图鉴跨世保留，此后每世集满仍可再来领取（每世限领一次）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

};
