// 轮回修仙跑团 — 第 53 批动作：副职纵深——御兽培育线
// （U-485：收服灵兽按培育程度成长、等级折战力挂 state
// .combatBuildOf、培育到顶档被重点培养给修炼加成；物种与
// U-460 契约生物共用同一生物表 craft-guild.json beast
// .species，本线只另记培育量）、卜卦/推演（U-487：探机缘
// 揭示走现有隐藏机缘口径 hiddenSlotsLeft、不另造机缘；避
// 死劫布避劫符，兑现点在 state.resolveFight 败北致死钳制
// 前）、医术（U-489：救治 NPC 耗回春丹、d150 误诊判定，
// 成功涨情谊、达档解锁其隐藏委托——委托走 U-216 熟人委托
// 同一字段由既有社交动作办妥；误诊情谊见底结仇、和解动
// 作给补救途径）、散修谋生闭环（U-492：炼丹/制符/采药三
// 门共用一个经济模板——副职产出换灵石、灵石按坊市价换丹
// 药、丹药再投入修炼，单轮净收益在配置自检里对齐月俸上
// 限）、先经营开局（U-493：每世开局可选先经营——按年投
// 入经营家族/势力攒资源与人脉，年数与投入双达阈值后修
// 炼速度修正上升，挂 actions-play 修炼结算链；不选/直入
// 仙途时逐字不变）、每世主修（U-494：本世选定一个主修副
// 职方向、选定不可改，主修收益上升/非主修下降挂 state
// .craftYieldPctOf，主修实操达门槛可领本世终点称号）、行
// 商易物（U-496：备货跑商以物易物、兑换表与坊市价对齐
// 防套利、每笔涨一位道友的人脉情谊）、炼丹体系深度
// （U-498：12 个固定丹方、品质 12 级、熟练度四阶段与
// U-482 共用同一炼丹等级口径、自由配药探索式——自配三
// 味材料，匹配不上只说「炉中只剩灰烬」不透露原因）、锻
// 造体系深度（U-499：走火扣寿元挂在既有 forgeArtifact 失
// 败分支，本文件只下发其表）。数值与文案全在配置表
// content/craft-depth.json；本文件新增随机只走只读快照种
// 子（世号+累计月份+各系统本世计数），不取 rngSeq、零挤
// 动。柜台动作不耗行动点、不推进月份（先经营的按年经营
// 是唯一例外：它本就是投入本世前期时间，逐年推进）。

import { defineAction, z } from "@hatch/space-sdk";
import {
  CRAFT_DEPTH, CRAFT_GUILD, CRAFT_SKILLS, HERB_GARDEN, LOCATIONS, SOCIAL_LIFE,
  beastSpeciesById, cycleRouteById, depthRecipeByCombo, depthRecipeById, locById, peddleTradeById,
} from "./data";
import {
  SAVE_ID, advanceMonths, alchemyStageFor, applyEffects, checkDeath, craftLevelFor, craftUsesFor, gainFame,
  herbCountFor, hiddenSlotsLeft, lifespanMonthsLeft, loadState, notePendingEventBlock, openerCultPctOf,
  pushLog, saveState, skillLevelOf, tameLevelOf,
  type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

// 只读快照种子掷骰：种子只由存档 id、世号、系统域与调用方
// 维护的本世计数拼成（同一状态重读得到同一掷），不取
// rngSeq、零挤动（与第 51/52 批同口径）。
function snapDice(state: GameState, scope: string, salt: number): number {
  const c = state.character!;
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, scope, c.totalMonths * 1000 + salt));
  return rng.int(1, 150);
}

const MAIN_TITLES: Record<string, string> = { alchemy: "丹圣", forge: "器圣", farm: "灵植圣手", fish: "钓圣" };
const kindLabel = (k: string): string => (CRAFT_SKILLS.kinds as Record<string, { label: string }>)[k]?.label ?? k;

export const batch53Actions = {

  craftDepth: defineAction({
    description: "副职纵深（第 53 批）：beastTame 收服灵兽（U-485：itemId 为物种 id，与契约生物共用同一生物表）/ beastFeed 喂养培育（耗灵石与灵药口粮，培育量涨等级）/ beastRelease 放归；divineOmen 卜卦探机缘（U-487：揭示下一处机缘地点，走现有隐藏机缘口径）/ divineWard 推演避死劫（布避劫符，期内斗法致命一击留命一线）；medicTreat 救治 NPC（U-489：itemId 为 NPC id，耗回春丹 1 枚、误诊判定，成功涨情谊达档解锁隐藏委托，误诊结仇）/ medicReconcile 和解（itemId 为 NPC id，耗灵石，误诊结仇的补救途径）；cycleWork 散修谋生一轮（U-492：itemId 为路线 id，副职产出换灵石）/ cycleBuyPill 灵石换丹（itemId 为 heal|cult，按坊市价）；openerChoose 定开局节奏（U-493：itemId 为 manage 先经营 | direct 直入仙途）/ manageInvest 经营一年（投入灵石与一年时间，攒资源与人脉，双达阈值后修炼提速）；mainSet 定本世主修（U-494：itemId 为副职 kind，选定本世不可改）/ mainClaim 领主修终点称号（实操达门槛后）；peddle 行商易物（U-496：itemId 为易物 id，备货换灵石、涨人脉）；depthAlchemy 按深度丹方炼丹（U-498：itemId 为丹方 id，品质 12 级按判定 margin 定档）/ depthFreeMix 自由配药（itemId 为三味材料 id 逗号拼接，匹配不上只报灰烬不透露原因）/ useDepthPill 服用深度丹（itemId 为丹名）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["beastTame", "beastFeed", "beastRelease", "divineOmen", "divineWard", "medicTreat", "medicReconcile", "cycleWork", "cycleBuyPill", "openerChoose", "manageInvest", "mainSet", "mainClaim", "peddle", "depthAlchemy", "depthFreeMix", "useDepthPill"]),
      itemId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const cd = CRAFT_DEPTH;
      const id = args.itemId ?? "";

      // ---------- U-485 御兽培育线 ----------
      if (args.kind === "beastTame") {
        const sp = beastSpeciesById(id);
        if (!sp) { hint(state, c.lifeNo, "能收服的灵兽只有灵鹤、寻宝鼠、青牛三类——与契约生物共用同一张生物表，不在表上的收服不了。"); await saveState(ctx, state); return toResponse(state); }
        if (state.tameBeast) { hint(state, c.lifeNo, `你已收服了「${beastSpeciesById(state.tameBeast.speciesId)?.name ?? "灵兽"}」——御兽一线一世一兽，先放归再收新的。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cd.beast.tameCost) { hint(state, c.lifeNo, `收服灵兽要 ${cd.beast.tameCost} 灵石备下契约与兽栏，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cd.beast.tameCost;
        state.tameBeast = { speciesId: sp.id, fed: 0, dockedLife: c.lifeNo };
        pushLog(state, c.lifeNo, "craft_ok", `🐾 御兽：你以 ${cd.beast.tameCost} 灵石收服了${sp.name}（${sp.kindLabel}）——${sp.desc}从今往后它吃你的口粮、随你轮回（转世时培育折损一半、不全失）。喂养培育涨它的等级，等级折成斗法战力；培育到 ${cd.beast.focusLevel} 级，宗门也会因这头灵兽高看你一眼。这是灵根之外的第二条成长线。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "beastFeed") {
        const beast = state.tameBeast;
        if (!beast) { hint(state, c.lifeNo, "还没有收服灵兽——先收服一头，再谈喂养培育。"); await saveState(ctx, state); return toResponse(state); }
        const herb = HERB_GARDEN.herbs[0]!;
        if (c.stones < cd.beast.feedCostStones) { hint(state, c.lifeNo, `喂养一次要 ${cd.beast.feedCostStones} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        if (herbCountFor(c, herb.id) < cd.beast.rationHerbs) { hint(state, c.lifeNo, `灵兽口粮不够：喂养要 ${cd.beast.rationHerbs} 株「${herb.name}」作口粮，你行囊里只有 ${herbCountFor(c, herb.id)} 株——先去采药或坊市备粮。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cd.beast.feedCostStones;
        c.herbs = { ...(c.herbs ?? {}), [herb.id]: herbCountFor(c, herb.id) - cd.beast.rationHerbs };
        const before = tameLevelOf(state);
        beast.fed += 1;
        const level = tameLevelOf(state);
        const sp = beastSpeciesById(beast.speciesId);
        pushLog(state, c.lifeNo, "craft_ok", `🐾 御兽培育：喂${sp?.name ?? "灵兽"}吃下口粮（灵石 −${cd.beast.feedCostStones}、「${herb.name}」−${cd.beast.rationHerbs}）——培育 ${beast.fed} 次、等级 Lv${level}${level > before ? `（刚刚升级！斗法助战判定涨至 +${level * cd.beast.combatPerLevel}${level >= cd.beast.focusLevel ? `；培育到 ${cd.beast.focusLevel} 级，宗门开始重点培养你这一脉——修炼收益 +${cd.beast.focusCultPct}%` : ""}）` : ""}。培育投入查表折等级，等级再折战力。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "beastRelease") {
        const beast = state.tameBeast;
        if (!beast) { hint(state, c.lifeNo, "你没有收服中的灵兽，无兽可放。"); await saveState(ctx, state); return toResponse(state); }
        const sp = beastSpeciesById(beast.speciesId);
        state.tameBeast = null;
        pushLog(state, c.lifeNo, "craft_ok", `🐾 御兽：你解开契约，把${sp?.name ?? "灵兽"}放归山野——它回头望了你一眼，转身没入林深处。培育一场，缘尽于此（再收新兽从头培育）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-487 卜卦/推演 ----------
      if (args.kind === "divineOmen" || args.kind === "divineWard") {
        if (c.stones < cd.divination.costStones) { hint(state, c.lifeNo, `卜卦推演要 ${cd.divination.costStones} 灵石敬香起卦，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cd.divination.costStones;
        const salt = c.divCount ?? 0;
        const dice = snapDice(state, "divination", salt);
        c.divCount = salt + 1;
        c.skillUses = c.skillUses ?? {};
        c.skillUses.divination = (c.skillUses.divination ?? 0) + 1;
        const bonus = skillLevelOf(c, "divination");
        const ok = dice + bonus >= cd.divination.dc;
        if (args.kind === "divineOmen") {
          let best: { locId: string; left: number } | null = null;
          for (const loc of LOCATIONS) {
            const left = hiddenSlotsLeft(c, loc.id);
            if (left > 0 && (!best || left > best.left)) best = { locId: loc.id, left };
          }
          if (!best) {
            c.divLastReveal = "本世各处隐藏机缘都已探得差不多了——卦象平平，再无新机缘可指。";
            pushLog(state, c.lifeNo, "craft_ok", `🔮 卜卦探机缘：掷 ${dice} + 卜卦技能 ${bonus} = ${dice + bonus} vs 难度 ${cd.divination.dc}——卦象平平：本世各处隐藏机缘都已探得差不多了，再无新机缘可指（揭示走现有事件池与隐藏机缘口径，不另造机缘）。`);
          } else if (ok) {
            const loc = locById(best.locId);
            c.divLastReveal = `机缘在「${loc?.name ?? best.locId}」：那一带还藏着 ${best.left} 处未探的机缘。`;
            pushLog(state, c.lifeNo, "craft_ok", `🔮 卜卦探机缘：掷 ${dice} + 卜卦技能 ${bonus} = ${dice + bonus} vs 难度 ${cd.divination.dc}，卦象分明——下一处机缘在「${loc?.name ?? best.locId}」：那一带还藏着 ${best.left} 处未探的机缘（与探索隐藏发现同一口径），去那儿探索、走路线事件节点便有机会撞上。`);
          } else {
            const loc = locById(best.locId);
            c.divLastReveal = `机缘应在「${loc?.group ?? ""}」一带——卦象只够指个大概方向。`;
            pushLog(state, c.lifeNo, "craft_ok", `🔮 卜卦探机缘：掷 ${dice} + 卜卦技能 ${bonus} = ${dice + bonus} vs 难度 ${cd.divination.dc}，卦象混沌——只够断出机缘应在「${loc?.group ?? ""}」一带，具体在哪座山、哪条河，推演还差着火候（卜卦技能练高了再卜）。`);
          }
        } else {
          const leftMonths = lifespanMonthsLeft(c);
          if (ok) {
            c.divWardUntil = c.totalMonths + cd.divination.wardMonths;
            c.divLastReveal = leftMonths <= 12
              ? `死劫预告：你的寿元仅余约 ${leftMonths} 个月——死劫将至，避劫符已布下（${cd.divination.wardMonths} 个月内斗法致命一击留命一线）。`
              : `近期无迫近的死劫（寿元尚余约 ${leftMonths} 个月）；避劫符已布下（${cd.divination.wardMonths} 个月内斗法致命一击留命一线）。`;
            pushLog(state, c.lifeNo, "craft_ok", `🔮 推演避死劫：掷 ${dice} + 卜卦技能 ${bonus} = ${dice + bonus} vs 难度 ${cd.divination.dc}，推演有成——${leftMonths <= 12 ? `卦象示警：你的寿元仅余约 ${leftMonths} 个月，死劫将至！` : `卦象平稳：近期无迫近的死劫（寿元尚余约 ${leftMonths} 个月）。`}你依卦布下避劫符：${cd.divination.wardMonths} 个月内若斗法败北本该陨落，符替你挡下致命一击、留命一线（一次性，兑现点在斗法结算）。`);
          } else {
            pushLog(state, c.lifeNo, "craft_fail", `🔮 推演避死劫：掷 ${dice} + 卜卦技能 ${bonus} = ${dice + bonus} vs 难度 ${cd.divination.dc}——天机混沌，这一卦没推明白，避劫符没布成（灵石已耗）。`);
          }
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-489 医术 ----------
      if (args.kind === "medicTreat") {
        const rel = c.relations.find((r) => r.npcId === id);
        if (!rel) { hint(state, c.lifeNo, "要救治的人不在你的关系名册上——先结识对方，医术才有下手处。"); await saveState(ctx, state); return toResponse(state); }
        if (rel.kind === "enemy") { hint(state, c.lifeNo, `${rel.name}与你已是仇敌——先和解，再谈救治。`); await saveState(ctx, state); return toResponse(state); }
        if (c.pills.heal < 1) { hint(state, c.lifeNo, "救治要耗 1 枚回春丹入药，你丹药囊里一枚都没有——先炼出丹再来。"); await saveState(ctx, state); return toResponse(state); }
        c.pills.heal -= 1;
        const salt = c.medicTreats ?? 0;
        const dice = snapDice(state, "medic-treat", salt);
        c.medicTreats = salt + 1;
        c.skillUses = c.skillUses ?? {};
        c.skillUses.medicine = (c.skillUses.medicine ?? 0) + 1;
        const bonus = skillLevelOf(c, "medicine") * 2;
        if (dice + bonus >= cd.medic.dc) {
          rel.bond = Math.max(0, Math.min(100, rel.bond + cd.medic.treatBond));
          let unlockText = "";
          if (rel.bond >= cd.medic.unlockBond && !(c.medicUnlocked ?? []).includes(rel.npcId)) {
            c.medicUnlocked = [...(c.medicUnlocked ?? []), rel.npcId];
            if (!rel.commission) {
              const kinds = SOCIAL_LIFE.commission.kinds;
              const kindDef = kinds[salt % kinds.length] ?? kinds[0]!;
              rel.commission = { kindId: kindDef.id, deadlineMonth: c.totalMonths + SOCIAL_LIFE.commission.months, rewardStones: kindDef.rewardStones };
              unlockText = `救命之恩无以为报，${rel.name}向你吐露了身世与一桩心事——隐藏委托「${kindDef.name}」就此解锁（${kindDef.needText}，限 ${SOCIAL_LIFE.commission.months} 个月，在社交页办妥领赏）。`;
            } else {
              unlockText = `${rel.name}向你吐露了身世——这条线，自此对你敞开了。`;
            }
          }
          pushLog(state, c.lifeNo, "craft_ok", `🩺 医术救治：你以回春丹入药、针术辅佐，为${rel.name}诊治（掷 ${dice} + 医术技能加成 ${bonus} = ${dice + bonus} vs 难度 ${cd.medic.dc}，治愈）——情谊 +${cd.medic.treatBond}（${rel.bond}）。${unlockText}`);
        } else {
          rel.bond = Math.max(0, rel.bond - cd.medic.misBondLoss);
          let feudText = "";
          if (rel.bond <= 0) {
            rel.kind = "enemy";
            rel.bond = 20;
            c.medicFeuds = [...new Set([...(c.medicFeuds ?? []), rel.npcId])];
            feudText = `情谊跌尽，${rel.name}拂袖而去、与你结仇——误诊结仇不是死局：备下灵石去和解（见下方和解钮），还有挽回的余地。`;
          }
          pushLog(state, c.lifeNo, "craft_fail", `🩺 医术救治：这一诊误判了症结（掷 ${dice} + 医术技能加成 ${bonus} = ${dice + bonus} vs 难度 ${cd.medic.dc}，误诊）——${rel.name}病情反重，情谊 −${cd.medic.misBondLoss}（${rel.bond}）。${feudText}`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "medicReconcile") {
        const rel = c.relations.find((r) => r.npcId === id);
        if (!rel || rel.kind !== "enemy" || !(c.medicFeuds ?? []).includes(id)) { hint(state, c.lifeNo, "这位不在因误诊结仇的名册上——和解只解医术误诊结下的仇。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cd.medic.reconcileCostStones) { hint(state, c.lifeNo, `登门和解要 ${cd.medic.reconcileCostStones} 灵石备下赔礼，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cd.medic.reconcileCostStones;
        const salt = c.medicTreats ?? 0;
        const dice = snapDice(state, "medic-reconcile", salt);
        c.medicTreats = salt + 1;
        const bonus = skillLevelOf(c, "medicine") * 2;
        if (dice + bonus >= cd.medic.reconcileDc) {
          rel.kind = "friend";
          rel.bond = cd.medic.reconcileBond;
          c.medicFeuds = (c.medicFeuds ?? []).filter((x) => x !== id);
          pushLog(state, c.lifeNo, "craft_ok", `🕊️ 医术和解：你备下赔礼登门请罪（掷 ${dice} + 医术技能加成 ${bonus} = ${dice + bonus} vs 难度 ${cd.medic.reconcileDc}，成）——${rel.name}收下赔礼、揭过误诊那一页：仇敌转回道友，情谊回到 ${rel.bond}。一次误诊没有锁死这条线。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `🕊️ 医术和解：赔礼送到了，话却没说开（掷 ${dice} + 医术技能加成 ${bonus} = ${dice + bonus} vs 难度 ${cd.medic.reconcileDc}，败）——${rel.name}仍闭门不纳（赔礼灵石已耗），过些时日再试。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-492 散修谋生闭环 ----------
      if (args.kind === "cycleWork") {
        const route = cycleRouteById(id);
        if (!route) { hint(state, c.lifeNo, "散修谋生只有炼丹、制符、采药三条路线——不在闭环表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < route.costStones) { hint(state, c.lifeNo, `「${route.name}」备料要 ${route.costStones} 灵石，你只有 ${c.stones}——灵石不足，闭环转不起来。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= route.costStones;
        c.stones += route.yieldStones;
        const net = route.yieldStones - route.costStones;
        c.cycleRuns = c.cycleRuns ?? {};
        c.cycleRuns[route.id] = (c.cycleRuns[route.id] ?? 0) + 1;
        c.cycleEarned = (c.cycleEarned ?? 0) + net;
        if (route.craftKind) {
          c.craftUses = c.craftUses ?? {};
          c.craftUses[route.craftKind] = (c.craftUses[route.craftKind] ?? 0) + 1;
          c.triStrain = Math.min(CRAFT_GUILD.triLine.strainCap, (c.triStrain ?? 0) + CRAFT_GUILD.triLine.strainPerCraft);
        } else if (route.id === "cycleTalisman") {
          c.miscUses = c.miscUses ?? {}; c.miscUses.talisman = (c.miscUses.talisman ?? 0) + 1;
          c.skillUses = c.skillUses ?? {}; c.skillUses.talisman = (c.skillUses.talisman ?? 0) + 1;
        } else {
          c.miscUses = c.miscUses ?? {}; c.miscUses.herb = (c.miscUses.herb ?? 0) + 1;
          c.skillUses = c.skillUses ?? {}; c.skillUses.gather = (c.skillUses.gather ?? 0) + 1;
        }
        pushLog(state, c.lifeNo, "craft_ok", `🧺 散修谋生·${route.name}：备料 −${route.costStones} 灵石、产出卖出 +${route.yieldStones} 灵石（本轮净入 ${net}，闭环累计净入 ${c.cycleEarned}）——副职赚灵石、灵石换丹药、丹药再投入修炼，这就是散修的谋生闭环；单轮净入有对齐月俸的上限（配置自检锁死），碾压不了宗门月俸。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "cycleBuyPill") {
        if (id !== "heal" && id !== "cult") { hint(state, c.lifeNo, "闭环换丹只换回春丹与修为丹两样——不在换丹表上。"); await saveState(ctx, state); return toResponse(state); }
        const price = id === "heal" ? cd.cycle.pillPrices.heal : cd.cycle.pillPrices.cult;
        if (c.stones < price) { hint(state, c.lifeNo, `换一枚${id === "heal" ? "回春丹" : "修为丹"}要 ${price} 灵石（坊市同价），你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= price;
        if (id === "heal") c.pills.heal += 1; else c.pills.cult += 1;
        pushLog(state, c.lifeNo, "shop", `🧺 散修闭环·换丹：${price} 灵石换得${id === "heal" ? "回春丹" : "修为丹"} 1 枚入丹药囊（与坊市基准价逐字一致、配置自检锁死，无套利口子）——丹药再投入修炼，闭环合拢。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-493 先经营开局 ----------
      if (args.kind === "openerChoose") {
        if (id !== "manage" && id !== "direct") { hint(state, c.lifeNo, "开局节奏只有「先经营」与「直入仙途」两条——不在节奏表上。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.manageYears ?? 0) > 0) { hint(state, c.lifeNo, "你已经营上了路——节奏在投入第一年时就定死了，本世改不了。"); await saveState(ctx, state); return toResponse(state); }
        c.openerMode = id;
        pushLog(state, c.lifeNo, "craft_ok", id === "manage"
          ? `🌾 开局节奏：这一世你决定先经营家族/势力再图仙途——前期按年投入经营（${cd.opener.costPerYear} 灵石/年），攒资源与人脉；经营满 ${cd.opener.thresholdYears} 年且累计投入 ${cd.opener.thresholdStones} 灵石后，根基扎实、修炼速度 +${cd.opener.cultPct}%。节奏可选、不强制：这是你自己定的开局。`
          : "🌾 开局节奏：这一世你直入仙途——不先经营，开局即修炼（先经营的修炼修正与你无缘，胜在起步快）。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "manageInvest") {
        if ((c.openerMode ?? "") !== "manage") { hint(state, c.lifeNo, "你没选「先经营」的开局节奏——先在上方定下节奏，再按年经营。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cd.opener.costPerYear) { hint(state, c.lifeNo, `经营一年要投入 ${cd.opener.costPerYear} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cd.opener.costPerYear;
        c.manageYears = (c.manageYears ?? 0) + 1;
        c.manageStones = (c.manageStones ?? 0) + cd.opener.costPerYear;
        advanceMonths(state, 12);
        c.stones += cd.opener.yieldPerYear;
        let bondText = "";
        const friend = c.relations.find((r) => r.kind !== "enemy");
        if (friend) {
          friend.bond = Math.max(0, Math.min(100, friend.bond + cd.opener.bondPerYear));
          bondText = `经营中与${friend.name}走动更密，情谊 +${cd.opener.bondPerYear}（${friend.bond}）；`;
        }
        const pct = openerCultPctOf(c);
        pushLog(state, c.lifeNo, "craft_ok", `🌾 先经营：这一年你种田经营、打理家族/势力（投入 ${cd.opener.costPerYear} 灵石、耗一年光阴）——经营产出 +${cd.opener.yieldPerYear} 灵石入账，${bondText}已累计经营 ${c.manageYears} 年、投入 ${c.manageStones} 灵石${pct > 0 ? `——年数与投入双双达标，根基已成：修炼速度 +${pct}%（挂修炼结算链）` : `（达标线：${cd.opener.thresholdYears} 年且投入 ${cd.opener.thresholdStones} 灵石，达标后修炼速度 +${cd.opener.cultPct}%）`}。`);
        checkDeath(state, "经营岁月中寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-494 每世主修 ----------
      if (args.kind === "mainSet") {
        if (!cd.mainCraft.kinds.includes(id)) { hint(state, c.lifeNo, "主修方向只有炼丹、炼器、灵田、垂钓四门副职——不在主修表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.mainCraft) { hint(state, c.lifeNo, `你本世主修已定为「${kindLabel(c.mainCraft ?? "")}」——主修一世一选、选定不可改，轮换是下一世的事。`); await saveState(ctx, state); return toResponse(state); }
        c.mainCraft = id;
        pushLog(state, c.lifeNo, "craft_ok", `🎯 每世主修：这一世你主修「${kindLabel(id)}」——主修副职成功收益 +${cd.mainCraft.bonusPct}%，其余三门 −${Math.abs(cd.mainCraft.offPct)}%（查表修正、挂副职收益结算）；本世在主修上实操满 ${cd.mainCraft.endpointUses} 次，可领本世终点称号「${MAIN_TITLES[id] ?? "圣手"}」。一世药工、二世医修、三世丹圣——轮换主修正是轮回的玩法。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "mainClaim") {
        const main = c.mainCraft ?? "";
        if (!main) { hint(state, c.lifeNo, "还没定本世主修——先选定一门主修方向，再谈本世终点。"); await saveState(ctx, state); return toResponse(state); }
        if (c.mainCrowned) { hint(state, c.lifeNo, "本世终点称号已经领过了——一世一冠，下一世换个方向再冲。"); await saveState(ctx, state); return toResponse(state); }
        const uses = craftUsesFor(c, main);
        if (uses < cd.mainCraft.endpointUses) { hint(state, c.lifeNo, `主修「${kindLabel(main)}」本世实操 ${uses}/${cd.mainCraft.endpointUses} 次——还没到本世终点，再练 ${cd.mainCraft.endpointUses - uses} 次来领。`); await saveState(ctx, state); return toResponse(state); }
        c.mainCrowned = true;
        gainFame(state, cd.mainCraft.endpointFame);
        pushLog(state, c.lifeNo, "craft_level", `👑 本世终点：主修「${kindLabel(main)}」实操满 ${uses} 次——你领下了本世专属终点称号「${MAIN_TITLES[main] ?? "圣手"}」（名望按月封顶入账）。这一世的副职，走到了头；下一世，换个方向重新来过。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-496 行商易物 ----------
      if (args.kind === "peddle") {
        const trade = peddleTradeById(id);
        if (!trade) { hint(state, c.lifeNo, "行商易物只有丹药、药材、灵酒、阵旗四笔——不在易物表上。"); await saveState(ctx, state); return toResponse(state); }
        let haveText = "";
        if (trade.giveKind === "pill") {
          const have = trade.giveId === "heal" ? c.pills.heal : c.pills.cult;
          if (have < trade.giveCount) { hint(state, c.lifeNo, `「${trade.name}」要备货 ${trade.giveCount} 枚回春丹，你只有 ${have} 枚——货不齐，跑不了这一趟商。`); await saveState(ctx, state); return toResponse(state); }
          c.pills.heal -= trade.giveCount;
          haveText = `${trade.giveCount} 枚回春丹`;
        } else if (trade.giveKind === "herb") {
          const herb = HERB_GARDEN.herbs[0]!;
          if (herbCountFor(c, herb.id) < trade.giveCount) { hint(state, c.lifeNo, `「${trade.name}」要备货 ${trade.giveCount} 株「${herb.name}」，你只有 ${herbCountFor(c, herb.id)} 株——货不齐，跑不了这一趟商。`); await saveState(ctx, state); return toResponse(state); }
          c.herbs = { ...(c.herbs ?? {}), [herb.id]: herbCountFor(c, herb.id) - trade.giveCount };
          haveText = `${trade.giveCount} 株「${herb.name}」`;
        } else {
          const have = c.miscStock?.[trade.giveId] ?? 0;
          if (have < trade.giveCount) { hint(state, c.lifeNo, `「${trade.name}」要备货 ${trade.giveCount} 件存货，你只有 ${have} 件——货不齐，跑不了这一趟商。`); await saveState(ctx, state); return toResponse(state); }
          c.miscStock = { ...(c.miscStock ?? {}), [trade.giveId]: have - trade.giveCount };
          haveText = `${trade.giveCount} 件存货`;
        }
        c.stones += trade.getStones;
        const runsBefore = c.peddleRuns ?? 0;
        c.peddleRuns = runsBefore + 1;
        c.skillUses = c.skillUses ?? {};
        c.skillUses.trade = (c.skillUses.trade ?? 0) + 1;
        const friends = c.relations.filter((r) => r.kind !== "enemy");
        let bondText = "";
        if (friends.length > 0) {
          const target = friends[runsBefore % friends.length]!;
          target.bond = Math.max(0, Math.min(100, target.bond + cd.peddle.bondPerTrade));
          bondText = `这一趟与${target.name}打交道，人脉情谊 +${cd.peddle.bondPerTrade}（${target.bond}）`;
        } else {
          gainFame(state, 1);
          bondText = "买卖做出了名声（名望按月封顶入账）";
        }
        pushLog(state, c.lifeNo, "shop", `🧮 行商·${trade.name}：以 ${haveText} 易物出手，得 ${trade.getStones} 灵石（兑换率与坊市价对齐、配置自检锁死无套利）——${bondText}。以物易物经营人脉，用生意解决修炼资源问题。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-498 炼丹体系深度 ----------
      if (args.kind === "depthAlchemy" || args.kind === "depthFreeMix") {
        const stage = alchemyStageFor(c);
        const stageBonus = (stage - 1) * cd.alchemy.stageBonusPer;
        const levelBonus = craftLevelFor(c, "alchemy") * 4;
        if (args.kind === "depthAlchemy") {
          const recipe = depthRecipeById(id);
          if (!recipe) { hint(state, c.lifeNo, "深度丹方只有 12 个——不在丹方表上（丹方先从 12 个起步，不一次上 99 个）。"); await saveState(ctx, state); return toResponse(state); }
          if (stage < recipe.minStage) { hint(state, c.lifeNo, `「${recipe.name}」要炼丹熟练度${cd.alchemy.stages[recipe.minStage - 1]?.name ?? ""}阶段（第 ${recipe.minStage} 阶段）才使得，你现下是${cd.alchemy.stages[stage - 1]?.name ?? ""}阶段——熟练度与 U-482 共用同一张表，练上去再来。`); await saveState(ctx, state); return toResponse(state); }
          if (c.stones < recipe.costStones) { hint(state, c.lifeNo, `炼「${recipe.name}」要 ${recipe.costStones} 灵石备料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
          c.stones -= recipe.costStones;
          const salt = c.mixAttempts ?? 0;
          const dice = snapDice(state, "depth-alchemy", salt);
          c.mixAttempts = salt + 1;
          const total = dice + stageBonus + levelBonus;
          if (total < cd.alchemy.dc) {
            pushLog(state, c.lifeNo, "craft_fail", `⚗️ 炼丹（深度）·${recipe.name}：掷 ${dice} + 阶段加成 ${stageBonus} + 炼丹等级加成 ${levelBonus} = ${total} vs 难度 ${cd.alchemy.dc}，败——火候差了一线，材料报废（灵石不退）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          const qualityIdx = Math.min(cd.alchemy.qualityNames.length - 1, Math.floor((total - cd.alchemy.dc) / 8));
          const eff = Math.floor(recipe.amount * (100 + qualityIdx * cd.alchemy.qualityStepPct) / 100);
          c.depthPills = c.depthPills ?? [];
          const held = c.depthPills.find((p) => p.name === recipe.name && p.qualityIdx === qualityIdx);
          if (held) held.count += 1; else c.depthPills.push({ name: recipe.name, kind: recipe.kind, amount: eff, qualityIdx, count: 1 });
          pushLog(state, c.lifeNo, "craft_level", `⚗️ 炼丹（深度）·${recipe.name}：掷 ${dice} + 阶段加成 ${stageBonus} + 炼丹等级加成 ${levelBonus} = ${total} vs 难度 ${cd.alchemy.dc}，成——品质定在第 ${qualityIdx + 1} 级「${cd.alchemy.qualityNames[qualityIdx]}」（品质 12 级：常规→十纹→无暇，判定越出色品质越高），单枚丹效 ${eff}（基础 ${recipe.amount} × 品质 ${100 + qualityIdx * cd.alchemy.qualityStepPct}%），入深度丹库存。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // 自由配药：三味材料自配；匹配不上只报灰烬、不透露原因（计划原文探索式口径）。
        const mats = id.split(",").map((s) => s.trim()).filter(Boolean);
        const matOk = mats.length === 3 && new Set(mats).size === 3 && mats.every((m) => cd.alchemy.materials.some((x) => x.id === m));
        if (!matOk) { hint(state, c.lifeNo, "自由配药要恰好选三味不同的材料（灵芝/朱果/寒髓/星砂/蜜蜡/玉屑）——配伍不对，连炉都开不了。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cd.alchemy.freeMixCostStones) { hint(state, c.lifeNo, `自由配药要 ${cd.alchemy.freeMixCostStones} 灵石备料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cd.alchemy.freeMixCostStones;
        const salt = c.mixAttempts ?? 0;
        const dice = snapDice(state, "depth-freemix", salt);
        c.mixAttempts = salt + 1;
        const total = dice + stageBonus + levelBonus;
        const recipe = depthRecipeByCombo(mats);
        if (!recipe || stage < recipe.minStage || total < cd.alchemy.dc) {
          pushLog(state, c.lifeNo, "craft_fail", "⚗️ 自由配药：炉火渐熄，你揭开炉盖——炉中只剩灰烬。（配药探索式：错在哪儿，炉子不会告诉你。）");
          await saveState(ctx, state); return toResponse(state);
        }
        const qualityIdx = Math.min(cd.alchemy.qualityNames.length - 1, Math.floor((total - cd.alchemy.dc) / 8));
        const eff = Math.floor(recipe.amount * (100 + qualityIdx * cd.alchemy.qualityStepPct) / 100);
        c.depthPills = c.depthPills ?? [];
        const held = c.depthPills.find((p) => p.name === recipe.name && p.qualityIdx === qualityIdx);
        if (held) held.count += 1; else c.depthPills.push({ name: recipe.name, kind: recipe.kind, amount: eff, qualityIdx, count: 1 });
        pushLog(state, c.lifeNo, "craft_level", `⚗️ 自由配药：这一配竟合上了丹方「${recipe.name}」——掷 ${dice} + 阶段加成 ${stageBonus} + 炼丹等级加成 ${levelBonus} = ${total} vs 难度 ${cd.alchemy.dc}，成丹一枚，品质「${cd.alchemy.qualityNames[qualityIdx]}」、单枚丹效 ${eff}，入深度丹库存。自己摸出来的方子，记得最牢。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "useDepthPill") {
        const held = (c.depthPills ?? []).find((p) => p.name === id && p.count > 0);
        if (!held) { hint(state, c.lifeNo, "深度丹库存里没有这枚丹——先按深度丹方炼出丹来。"); await saveState(ctx, state); return toResponse(state); }
        held.count -= 1;
        c.depthPills = (c.depthPills ?? []).filter((p) => p.count > 0);
        if (held.kind === "heal") {
          const before = c.hp;
          c.hp = Math.min(c.maxHp, c.hp + held.amount);
          pushLog(state, c.lifeNo, "craft_ok", `💊 服深度丹：「${held.name}」（${cd.alchemy.qualityNames[held.qualityIdx] ?? "常规"}品质）服下，气血 ${before} → ${c.hp}（+${held.amount}、封顶气血上限）。`);
        } else if (held.kind === "cult") {
          applyEffects(state, { cult: held.amount });
          pushLog(state, c.lifeNo, "craft_ok", `💊 服深度丹：「${held.name}」（${cd.alchemy.qualityNames[held.qualityIdx] ?? "常规"}品质）服下，修为 +${held.amount}（走既有入账通道）。`);
        } else {
          c.breakBonus = Math.min(30, (c.breakBonus ?? 0) + held.amount);
          pushLog(state, c.lifeNo, "craft_ok", `💊 服深度丹：「${held.name}」（${cd.alchemy.qualityNames[held.qualityIdx] ?? "常规"}品质）服下，下一次突破检定 +${held.amount}（现累计 +${c.breakBonus}、封顶 +30）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
