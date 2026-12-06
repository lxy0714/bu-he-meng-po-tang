// 轮回修仙跑团 — 第 35 批动作：社交生活一簇——
// 请教提升技艺（U-214：向师兄弟请教其所长副职，d150 判定
// 成功涨对应技艺熟练度）、与师兄弟同住（U-215：同住状态 +
// 夜谈/切磋两件同住专属互动；同住情谊月涨在 state 的
// settleSocialLife35）、师兄弟委托（U-216：熟人委托接取与
// 交付，限时、逾期由月结作废）、师徒传功（U-227：好感达
// U-226 门槛才现此互动，玩家耗自身修为、徒弟按境界差折算
// 得修为，传功攒下的修为撑指点进项）。U-211 性格行为、
// U-220 NPC 寿终、U-221 道侣加成是结算层（state 月结 /
// actions-world 社交分支 / 修炼与突破链），本文件无 kind。
// 数值全在配置表 content/social-life.json；新随机只在委托
// 生成一处走只读快照种子（不取 rngSeq、零挤动）。

import { defineAction, z } from "@hatch/space-sdk";
import {
SOCIAL_LIFE, npcById,
} from "./data";
import {
SAVE_ID, advanceActionMonths, applyEffects, checkDeath, craftProficiencyOf, craftUsesFor,
loadState, notePendingEventBlock, noteRelationInteraction, pushLog, rollCheck, saveState,
spendActionPoints, type GameState, type Relation
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { COMBAT_CHECK, duelDcFor, socialDcFor } from "./checks";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function clampBond(rel: Relation) {
  rel.bond = Math.max(0, Math.min(100, rel.bond));
}

export const batch35Actions = {

  socialLife: defineAction({
    description: "社交生活（第 35 批）：consult 向师兄弟请教其所长副职（U-214：耗社交行动点、d150 判定，成功涨该副职熟练度并加情谊）；cohabitStart/cohabitEnd 与师兄弟同住/搬离（U-215：须情谊达配置门槛，同住期间对方情谊按月涨）；nightTalk/spar 同住专属互动（U-215：夜谈涨修为情谊、切磋走斗法判定）；commissionAsk/commissionDone 接取与交付熟人委托（U-216：求丹/周转灵石/求切磋三类，限期月数进配置表，逾期月结作废扣情谊）；empower 师徒传功（U-226/U-227：徒弟情谊达门槛才可传，玩家耗自身修为、徒弟按境界差折算得修为，有冷却）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["consult", "cohabitStart", "cohabitEnd", "nightTalk", "spar", "commissionAsk", "commissionDone", "empower"]),
      relationId: z.string().min(1).max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      // U-099 陨丹封情：与社交动作同口径全锁。
      if (c.fatePill) {
        hint(state, c.lifeNo, "💊 陨丹封情：丹田里那枚陨丹还封着你的情感——这一世你谁也亲近不起来，旧账也算不动。等修为踏入下一境、前世之谜再拼回几枚碎片，丹化了，路才重新开（条件进度见角色页）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!Array.isArray(c.deadNpcs)) c.deadNpcs = [];
      if (typeof c.cohabitNpcId !== "string") c.cohabitNpcId = "";
      const cfg = SOCIAL_LIFE;

      // 搬离不需要指定关系，其余 kind 都先定位关系。
      if (args.kind === "cohabitEnd") {
        const cur = c.relations.find((r) => r.npcId === c.cohabitNpcId);
        if (!c.cohabitNpcId) {
          hint(state, c.lifeNo, "🏠 你眼下独居，没有同住之人可搬离。");
        } else {
          pushLog(state, c.lifeNo, "social", `🏠 你搬出了同住的居所，与${cur?.name ?? "故人"}的同住就此结束——往后各修各的道，情谊靠走动维系。`);
          c.cohabitNpcId = "";
        }
        await saveState(ctx, state);
        return toResponse(state);
      }

      const rel = c.relations.find((r) => r.npcId === args.relationId);
      if (!rel) {
        hint(state, c.lifeNo, "这段关系已不在你的故人名单里了（对方已离世，或恩怨已了结）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const npc = npcById(rel.npcId);
      const npcRealm = npc?.realm ?? c.realmIdx;

      // ---------- U-214 请教提升技艺 ----------
      if (args.kind === "consult") {
        if (rel.kind !== "friend") {
          hint(state, c.lifeNo, `请教技艺要找师兄弟——${rel.name}不是你的师兄弟，这条路走不通（师父请教走「请教（破境）」、徒弟走「指点」）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!npc) { await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        const dc = socialDcFor(cfg.consult.dc, c.realmIdx, npcRealm);
        const roll = rollCheck(state, c, "sense", dc, 0, [], "normal", { system: "social", bond: rel.bond });
        const craftName = npc.specialty;
        const before = craftProficiencyOf(c, craftName);
        if (roll.success) {
          if (!c.craftUses) c.craftUses = {};
          c.craftUses[craftName] = craftUsesFor(c, craftName) + cfg.consult.profUses;
          rel.bond += cfg.consult.successBond; clampBond(rel);
          const after = craftProficiencyOf(c, craftName);
          c.lastRoll = { label: `请教·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `${rel.name}把压箱底的手艺倾囊相授，你听得入了神。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `📚 向${rel.name}请教${craftName === "alchemy" ? "炼丹" : craftName === "forge" ? "炼器" : craftName === "farm" ? "灵田" : "垂钓"}之道（判定明细：${roll.detail.text}）：一番指点胜过自己闷头摸索，熟练度 ${before} → ${after}，情谊 +${cfg.consult.successBond}（${rel.bond}）。`);
        } else {
          rel.bond += cfg.consult.failBond; clampBond(rel);
          c.lastRoll = { label: `请教·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `${rel.name}讲得云山雾罩，你似懂非懂——手艺这事，急不得。`, detail: roll.detail };
          pushLog(state, c.lifeNo, "social", `📚 向${rel.name}请教技艺不成（判定明细：${roll.detail.text}）：没听出门道，熟练度未涨，情谊 +${cfg.consult.failBond}（${rel.bond}）。`);
        }
        noteRelationInteraction(c, rel);
        advanceActionMonths(state, "social");
        checkDeath(state, "请教时寿元耗尽");
        await saveState(ctx, state);
        return toResponse(state);
      }

      // ---------- U-215 同住 ----------
      if (args.kind === "cohabitStart") {
        if (rel.kind !== "friend") {
          hint(state, c.lifeNo, `同住要找师兄弟——${rel.name}与你不是同门师兄弟，住不到一处去。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.bond < cfg.cohabit.gateBond) {
          hint(state, c.lifeNo, `同住得先处出交情：与${rel.name}的情谊 ${rel.bond}，还差 ${cfg.cohabit.gateBond - rel.bond} 才好开口邀人同住（门槛 ${cfg.cohabit.gateBond}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.cohabitNpcId === rel.npcId) {
          hint(state, c.lifeNo, `你已经与${rel.name}同住了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const prev = c.relations.find((r) => r.npcId === c.cohabitNpcId);
        c.cohabitNpcId = rel.npcId;
        pushLog(state, c.lifeNo, "social", `🏠 你邀${rel.name}搬来同住${prev ? `（${prev.name}搬回自家去）` : ""}：一处居所两盏灯，洞府的修炼加成两人共享——同住期间${rel.name}的情谊按月见涨，夜里还能秉烛夜谈、晨起切磋。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      const isCohabitant = c.cohabitNpcId !== "" && c.cohabitNpcId === rel.npcId;
      if (args.kind === "nightTalk" || args.kind === "spar") {
        if (!isCohabitant) {
          hint(state, c.lifeNo, `${args.kind === "nightTalk" ? "夜谈" : "切磋"}是同住才有的交情——你眼下没有与${rel.name}同住。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        if (args.kind === "nightTalk") {
          applyEffects(state, { cult: cfg.cohabit.nightTalkCult });
          rel.bond += cfg.cohabit.nightTalkBond; clampBond(rel);
          pushLog(state, c.lifeNo, "social", `🕯️ 与${rel.name}秉烛夜谈，从山下趣闻聊到修行关窍：修为 +${cfg.cohabit.nightTalkCult}，情谊 +${cfg.cohabit.nightTalkBond}（${rel.bond}）。`);
        } else {
          const roll = rollCheck(state, c, COMBAT_CHECK.attr, duelDcFor(npcRealm, 0), 0, [], "normal", { system: "combat" });
          if (roll.success) {
            applyEffects(state, { cult: cfg.cohabit.sparCult });
            rel.bond += cfg.cohabit.sparBond; clampBond(rel);
            c.lastRoll = { label: `切磋·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `晨起切磋，你略胜${rel.name}一招，彼此都得了印证。`, detail: roll.detail };
            pushLog(state, c.lifeNo, "social", `⚔️ 与同住的${rel.name}晨起切磋（判定明细：${roll.detail.text}）：你略胜一招，修为 +${cfg.cohabit.sparCult}，情谊 +${cfg.cohabit.sparBond}（${rel.bond}）。`);
          } else {
            applyEffects(state, { hp: -cfg.cohabit.sparFailHp });
            rel.bond += cfg.cohabit.sparFailBond; clampBond(rel);
            c.lastRoll = { label: `切磋·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `切磋落了下风，${rel.name}收势扶了你一把——输了招，没输交情。`, detail: roll.detail };
            pushLog(state, c.lifeNo, "social", `⚔️ 与同住的${rel.name}切磋落败（判定明细：${roll.detail.text}）：气血 −${cfg.cohabit.sparFailHp}，情谊 +${cfg.cohabit.sparFailBond}（${rel.bond}）。`);
          }
        }
        noteRelationInteraction(c, rel);
        advanceActionMonths(state, "social");
        checkDeath(state, "同住交游时寿元耗尽");
        await saveState(ctx, state);
        return toResponse(state);
      }

      // ---------- U-216 熟人委托 ----------
      if (args.kind === "commissionAsk") {
        if (rel.kind !== "friend") {
          hint(state, c.lifeNo, `熟人委托只在师兄弟之间流转——${rel.name}不是你的师兄弟。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.commission) {
          const k = cfg.commission.kinds.find((x) => x.id === rel.commission!.kindId);
          hint(state, c.lifeNo, `${rel.name}托你的「${k?.name ?? "委托"}」还没办完（限期还剩 ${Math.max(0, rel.commission.deadlineMonth - c.totalMonths)} 个月），先把手头这桩了了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // 委托种类按只读快照种子掷定（种子只读世号/对方/当
        // 前月份，不取 rngSeq、对既有随机序列零挤动）。
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `commission:${rel.npcId}`, c.totalMonths));
        const kindDef = cfg.commission.kinds[rng.int(0, cfg.commission.kinds.length - 1)] ?? cfg.commission.kinds[0]!;
        rel.commission = { kindId: kindDef.id, deadlineMonth: c.totalMonths + cfg.commission.months, rewardStones: kindDef.rewardStones };
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `📜 ${rel.name}托你一件事：「${kindDef.name}」——${kindDef.needText}，限 ${cfg.commission.months} 个月内办妥，报酬灵石 ${kindDef.rewardStones}、情谊另涨；逾期作罢还要落情谊。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "commissionDone") {
        const com = rel.commission;
        if (!com) {
          hint(state, c.lifeNo, `${rel.name}眼下没托你什么事——先接一桩委托再说交付。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const kindDef = cfg.commission.kinds.find((x) => x.id === com.kindId) ?? cfg.commission.kinds[0]!;
        if (com.kindId === "pill") {
          if ((c.pills?.heal ?? 0) < 1) {
            hint(state, c.lifeNo, `交付要一枚疗伤丹——你的丹药囊里没有（坊市丹药铺有售）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          c.pills.heal -= 1;
        } else if (com.kindId === "stones") {
          if (c.stones < 40) {
            hint(state, c.lifeNo, `周转要借出 40 灵石——你手头只有 ${c.stones}，先攒攒再来交付。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          c.stones -= 40;
        } else {
          // spar：切磋胜过对方才算办成；败了不交差、委托还在。
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          const roll = rollCheck(state, c, COMBAT_CHECK.attr, duelDcFor(npcRealm, 0), 0, [], "normal", { system: "combat" });
          c.lastRoll = { label: `委托切磋·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: roll.success, text: roll.success ? `切磋胜了${rel.name}，委托办成。` : `切磋没胜过${rel.name}，这桩委托还交不了。`, detail: roll.detail };
          if (!roll.success) {
            pushLog(state, c.lifeNo, "social", `📜 替${rel.name}办「${kindDef.name}」：切磋没胜过他（判定明细：${roll.detail.text}）——委托还在，限期 ${Math.max(0, com.deadlineMonth - c.totalMonths)} 个月，练练再来。`);
            noteRelationInteraction(c, rel);
            advanceActionMonths(state, "social");
            checkDeath(state, "办委托时寿元耗尽");
            await saveState(ctx, state);
            return toResponse(state);
          }
        }
        rel.commission = null;
        applyEffects(state, { stones: com.rewardStones });
        rel.bond += cfg.commission.bond; clampBond(rel);
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `📜 替${rel.name}办妥了「${kindDef.name}」：得报酬灵石 ${com.rewardStones}，情谊 +${cfg.commission.bond}（${rel.bond}）——熟人办事，办成才见交情。`);
        advanceActionMonths(state, "social");
        checkDeath(state, "办委托时寿元耗尽");
        await saveState(ctx, state);
        return toResponse(state);
      }

      // ---------- U-226/U-227 师徒传功 ----------
      if (args.kind === "empower") {
        if (rel.kind !== "disciple") {
          hint(state, c.lifeNo, `传功只在师徒之间——${rel.name}不是你的徒弟。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.bond < cfg.empower.gateBond) {
          hint(state, c.lifeNo, `传功是高阶互动：与${rel.name}的情谊 ${rel.bond}，未到门槛 ${cfg.empower.gateBond}——师徒情分不够，功传过去也接不住（U-226 门槛，配置表）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const lastEmp = rel.lastEmpowerMonth ?? -1;
        if (lastEmp >= 0 && c.totalMonths - lastEmp < cfg.empower.cooldownMonths) {
          hint(state, c.lifeNo, `上回给${rel.name}传功才过去 ${c.totalMonths - lastEmp} 个月——传功伤元气，隔 ${cfg.empower.cooldownMonths} 个月才能再传（还差 ${cfg.empower.cooldownMonths - (c.totalMonths - lastEmp)} 个月）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.cultivation < cfg.empower.costCult) {
          hint(state, c.lifeNo, `传功要耗自身修为 ${cfg.empower.costCult}——你眼下修为 ${c.cultivation}，不够分给徒弟的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        // 境界差越大、徒弟越接不住：折算系数按境界差递减封底。
        const diff = Math.max(0, c.realmIdx - npcRealm);
        const factor = diff <= 0 ? 1 : Math.max(0.4, 1 - 0.2 * diff);
        const gain = Math.max(1, Math.floor(cfg.empower.costCult * factor));
        c.cultivation -= cfg.empower.costCult;
        rel.cult = (rel.cult ?? 0) + gain;
        rel.lastEmpowerMonth = c.totalMonths;
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `🌀 你为徒弟${rel.name}传功：自身修为 −${cfg.empower.costCult}，${rel.name}按境界差接下 ${gain} 点修为（徒弟修为累计 ${rel.cult}——日后指点他办差，进项也跟着水涨船高）。传功是单向的给予，与道侣双修的互益不同。`);
        advanceActionMonths(state, "social");
        checkDeath(state, "传功时寿元耗尽");
        await saveState(ctx, state);
        return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
