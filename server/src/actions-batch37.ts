// 轮回修仙跑团 — 第 37 批动作：牵绊与日常一簇——
// 日常往来（U-233：镇民往来得委托、同门切磋）、感情支线推
// 进（U-234：支线按地点分布、亲赴其地且情谊达标逐幕推
// 进、终幕落定专属结局）、势力关键人物引荐（U-236：引荐
// 任务 = 故人作保或灵石投帖，完成后谋算线索入因果清单）、
// 同行者结伴（U-237：按境界解锁名单结伴、斗法助战，离队
// 同步在 state 的 syncCompanion）、羁绊晋升（U-238：经验达
// 标且羁绊任务完成后晋升成长线等级）、弟子代工（U-232：
// 指派弟子代工炼丹/炼器，期满结算在 state 的 settleDisci-
// plesMonths）。U-230/U-239/U-241/U-242/U-243 的落点在
// state / reincarnation / actions-world，本文件无 kind。数
// 值全在配置表 content/social-bonds.json 与 sect-estate
// .json；本文件不掷新随机（切磋走既有 rollCheck 共享序列，
// 镇民委托走只读快照种子、不取 rngSeq、零挤动）。

import { defineAction, z } from "@hatch/space-sdk";
import {
SECT_ESTATE, SOCIAL_BONDS, bondLineLevelFor, companionUnlockedIds, keyFigureFor, locById, npcById, storylineFor,
} from "./data";
import {
SAVE_ID, advanceActionMonths, applyEffects, checkDeath, loadState, notePendingEventBlock, noteRelationInteraction, pushLog, recordClue, rollCheck, saveState,
spendActionPoints, type GameState, type Relation,
} from "./state";
import { COMBAT_CHECK, duelDcFor } from "./checks";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function clampBond(rel: Relation) {
  rel.bond = Math.max(0, Math.min(100, rel.bond));
}

export const batch37Actions = {

  socialBonds: defineAction({
    description: "牵绊与日常（第 37 批）：dailyVisit 日常往来（U-233：town 镇民往来——身在村落/灵田/坊市与道友走动，情谊涨、偶遇镇民委托得灵石；fellow 同门切磋——身在山门与同门/师父/徒弟切磋一场，胜负都涨情谊）；storyAdvance 推进感情支线（U-234：支线幕目按地点分布，须亲赴该地且情谊达标，终幕落定专属结局）；figureIntro 完成势力关键人物的引荐（U-236：有故人情谊达标作保、或付灵石投帖，完成后其谋算线索记入因果清单）；companionChoose 结为同行者（U-237：须已结识、友好且在当前境界解锁名单内，同行者斗法助战；传空 npcId 为散伴）；bondAdvance 羁绊晋升（U-238：羁绊经验达标且羁绊任务——情谊/赠礼/决斗计数——完成后晋升一级，解锁专属增益）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["dailyVisit", "storyAdvance", "figureIntro", "companionChoose", "bondAdvance"]),
      relationId: z.string().min(1).max(60).optional(),
      mode: z.enum(["town", "fellow"]).optional(),
      npcId: z.string().max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      if (c.fatePill) {
        hint(state, c.lifeNo, "💊 陨丹封情：丹田里那枚陨丹还封着你的情感——这一世你谁也亲近不起来，旧账也算不动。等修为踏入下一境、前世之谜再拼回几枚碎片，丹化了，路才重新开（条件进度见角色页）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cfg = SOCIAL_BONDS;

      // ---------- U-237 结为同行者（不指定关系、传 npcId） ----------
      if (args.kind === "companionChoose") {
        const targetId = args.npcId ?? "";
        if (!targetId) {
          if ((c.companionNpcId ?? "") !== "") {
            const old = npcById(c.companionNpcId ?? "");
            c.companionNpcId = "";
            pushLog(state, c.lifeNo, "social", `🧭 你与同行者${old?.name ?? "故人"}在岔路口拱手作别——同行一场，各走各路（随时可再结新的同行者）。`);
          } else {
            hint(state, c.lifeNo, "眼下没有同行者——先结识一位故人，再邀其同行。");
          }
          await saveState(ctx, state); return toResponse(state);
        }
        const rel = c.relations.find((r) => r.npcId === targetId);
        const npc = npcById(targetId);
        if (!rel || !npc || rel.kind === "enemy") {
          hint(state, c.lifeNo, "同行者得是已结识的故人——仇敌与生人，都不在同行之列。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!companionUnlockedIds(c.realmIdx).has(targetId)) {
          hint(state, c.lifeNo, `你如今的境界，还邀不动${rel.name}同行——同行者随境界解锁：境界再高些，能同行的人自会多起来（或对方境界太高，眼下还攀不上）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.companionNpcId ?? "") === targetId) {
          hint(state, c.lifeNo, `${rel.name}已经与你同行了——不必再邀一回。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.companionNpcId = targetId;
        pushLog(state, c.lifeNo, "social", `🧭 结伴同行：${rel.name}收拾行囊与你结伴——往后斗法他（她）会并肩助战（按其境界 ${npc.realm} 折算判定加成、封顶 +${cfg.companions.combatCap}）；境界拉开 ${cfg.companions.leaveRealmGap} 境以上，他（她）会自动离队。同行者随境界与选择而变，这一程的人未必是下一程的人。`);
        await saveState(ctx, state); return toResponse(state);
      }

      const rel = c.relations.find((r) => r.npcId === args.relationId);
      if (!rel) {
        hint(state, c.lifeNo, "这段关系已不在你的故人名单里了（对方已离世，或恩怨已了结）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const npc = npcById(rel.npcId);
      const npcRealm = npc?.realm ?? c.realmIdx;

      // ---------- U-233 日常往来 ----------
      if (args.kind === "dailyVisit") {
        const mode = args.mode ?? "town";
        if (mode === "town") {
          if (!["village", "fields", "market"].includes(c.locationId)) {
            hint(state, c.lifeNo, "镇民往来要在人间烟火处——去凡间村落、灵田或临渊坊市，再与道友走动。");
            await saveState(ctx, state); return toResponse(state);
          }
          if (rel.kind === "enemy") {
            hint(state, c.lifeNo, `与${rel.name}是仇敌——日常往来是朋友之间的事，仇要另算。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          rel.bond += cfg.dailyRounds.townBond; clampBond(rel);
          noteRelationInteraction(c, rel);
          // 镇民委托：只读快照种子掷定（种子只读世号 + 累计
          // 月份 + NPC id，不取 rngSeq、零挤动）。
          const erng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `daily:errand:${rel.npcId}`, c.totalMonths));
          let errandText = "";
          if (erng.chance(cfg.dailyRounds.errandChancePct / 100)) {
            const stones = erng.int(cfg.dailyRounds.errandStonesMin, cfg.dailyRounds.errandStonesMax);
            c.stones += stones;
            errandText = `席间一位镇民托了桩跑腿的委托，你顺手办了，得灵石 +${stones}——日常往来里，藏着镇民的信任（委托由往来解锁）。`;
          }
          pushLog(state, c.lifeNo, "social", `🏘️ 日常往来：你在${locById(c.locationId)?.name ?? "镇上"}与${rel.name}喝了碗茶、叙了叙家常，情谊 +${cfg.dailyRounds.townBond}（${rel.bond}）。${errandText}`);
          advanceActionMonths(state, "social");
          checkDeath(state, "日常往来时寿元耗尽");
          await saveState(ctx, state); return toResponse(state);
        }
        // fellow 同门切磋
        if (c.locationId !== "sect") {
          hint(state, c.lifeNo, "同门切磋要在青云山门——回山门去，再与同门过招。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.kind === "enemy") {
          hint(state, c.lifeNo, `与${rel.name}是仇敌——切磋是同门之间的事，仇敌有决斗那条路。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        const roll = rollCheck(state, c, COMBAT_CHECK.attr, duelDcFor(npcRealm, 0), 0, [], "normal", { system: "combat" });
        if (roll.success) {
          rel.bond += cfg.dailyRounds.fellowBond; clampBond(rel);
          applyEffects(state, { cult: cfg.dailyRounds.sparCult });
          pushLog(state, c.lifeNo, "social", `🥋 同门切磋：你与${rel.name}在演武场过了一场（判定明细：${roll.detail.text}）——点到为止，你略胜一筹：情谊 +${cfg.dailyRounds.fellowBond}（${rel.bond}）、修为 +${cfg.dailyRounds.sparCult}。切磋由日常往来解锁，输赢都不伤和气。`);
        } else {
          rel.bond += cfg.dailyRounds.fellowFailBond; clampBond(rel);
          applyEffects(state, { hp: -cfg.dailyRounds.sparHpLoss });
          pushLog(state, c.lifeNo, "social", `🥋 同门切磋：你与${rel.name}在演武场过了一场（判定明细：${roll.detail.text}）——你输了半招，挂了点彩（气血 −${cfg.dailyRounds.sparHpLoss}），情谊反倒 +${cfg.dailyRounds.fellowFailBond}（${rel.bond}）：打出来的交情，也是交情。`);
        }
        noteRelationInteraction(c, rel);
        advanceActionMonths(state, "social");
        checkDeath(state, "同门切磋时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-234 感情支线推进 ----------
      if (args.kind === "storyAdvance") {
        const line = storylineFor(rel.npcId);
        if (!line) {
          hint(state, c.lifeNo, `${rel.name}没有专属感情支线——不是每段关系都有跨越山海的故事，有些交情，平平淡淡也是真。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.storyDone) {
          hint(state, c.lifeNo, `你与${rel.name}的支线已经走完了——结局「${line.ending}」写入了编年史，不必再走一遍。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const stage = line.stages[rel.storyStage ?? 0];
        if (!stage) { await saveState(ctx, state); return toResponse(state); }
        if (c.locationId !== stage.locationId) {
          hint(state, c.lifeNo, `支线下一幕「${stage.title}」在${locById(stage.locationId)?.name ?? stage.locationId}——感情支线跨地图展开，得亲赴其地，这一幕才演得下去。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.bond < stage.gateBond) {
          hint(state, c.lifeNo, `支线下一幕「${stage.title}」要情谊 ${stage.gateBond} 才开启——你与${rel.name}如今情谊 ${rel.bond}，火候未到。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        rel.storyStage = (rel.storyStage ?? 0) + 1;
        rel.bond += stage.bondGain; clampBond(rel);
        const isFinal = rel.storyStage >= line.stages.length;
        if (isFinal) rel.storyDone = true;
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `🎞️ 感情支线 · ${rel.name}（第 ${rel.storyStage}/${line.stages.length} 幕「${stage.title}」）：${stage.text}情谊 +${stage.bondGain}（${rel.bond}）。${isFinal ? `支线完成，专属结局「${line.ending}」落定。` : `下一幕在${locById(line.stages[rel.storyStage]?.locationId ?? "")?.name ?? ""}，情谊达 ${line.stages[rel.storyStage]?.gateBond ?? 0} 后开启。`}`);
        advanceActionMonths(state, "social");
        checkDeath(state, "推进支线时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-236 势力关键人物引荐 ----------
      if (args.kind === "figureIntro") {
        const fig = keyFigureFor(rel.npcId);
        if (!fig) {
          hint(state, c.lifeNo, `${rel.name}不是哪方势力的关键人物——寻常故人，没有谋算可探。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.figureKnown) {
          hint(state, c.lifeNo, `${rel.name}的谋算你已经知道了——线索在因果清单里记着，不必再探一回。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const voucher = c.relations.find((r) => r.npcId !== rel.npcId && r.kind !== "enemy" && r.bond >= fig.introBondGate);
        if (!voucher && c.stones < fig.introStones) {
          hint(state, c.lifeNo, `探${rel.name}的谋算得先完成引荐：或有一位情谊 ≥ ${fig.introBondGate} 的故人作保，或备 ${fig.introStones} 灵石投帖——两样都未齐（灵石现有 ${c.stones}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        let introText: string;
        if (voucher) {
          introText = `${voucher.name}亲自作保引荐`;
        } else {
          c.stones -= fig.introStones;
          introText = `你备下 ${fig.introStones} 灵石投帖拜见`;
        }
        rel.figureKnown = true;
        noteRelationInteraction(c, rel);
        recordClue(state, "figure", `势力谋算 · ${fig.faction}`, fig.scheme, rel.name);
        pushLog(state, c.lifeNo, "social", `🗝️ 势力关键人物 · ${rel.name}（${fig.faction}）：${introText}，酒过三巡，对方终于把话说透——${fig.scheme}`);
        advanceActionMonths(state, "social");
        checkDeath(state, "拜会关键人物时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-238 羁绊晋升 ----------
      if (args.kind === "bondAdvance") {
        const curLevel = rel.bondLevel ?? 0;
        const next = bondLineLevelFor(curLevel + 1);
        if (!next) {
          hint(state, c.lifeNo, `你与${rel.name}的羁绊已至最高档「${bondLineLevelFor(curLevel)?.name ?? ""}」——轮回不渝，再无可晋。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const misses: string[] = [];
        if ((rel.bondXp ?? 0) < next.xpNeed) misses.push(`羁绊经验 ${rel.bondXp ?? 0}/${next.xpNeed}（多与他（她）互动积累）`);
        if (rel.bond < next.bondNeed) misses.push(`${rel.kind === "enemy" ? "仇怨" : "情谊"} ${rel.bond}/${next.bondNeed}`);
        if ((rel.gifts ?? 0) < next.giftsNeed) misses.push(`累计赠礼 ${rel.gifts ?? 0}/${next.giftsNeed} 次`);
        if ((rel.duels ?? 0) < next.duelsNeed) misses.push(`累计决斗 ${rel.duels ?? 0}/${next.duelsNeed} 次`);
        if (misses.length > 0) {
          hint(state, c.lifeNo, `羁绊晋升「${next.name}」的任务还没完成：${misses.join("；")}——羁绊升级要完成羁绊任务，不是光靠对话点缀。`);
          await saveState(ctx, state); return toResponse(state);
        }
        rel.bondLevel = next.level;
        noteRelationInteraction(c, rel);
        const benefitText = rel.kind === "partner" ? `道侣同修额外 +${next.partnerCultPct}%` : rel.kind === "master" ? `请教破境助力额外 +${next.guidanceBonus}` : rel.kind === "disciple" ? `指点进项 +${next.teachPct}%` : `拜访情谊额外 +${next.visitBonus}`;
        pushLog(state, c.lifeNo, "social", `🌿 羁绊晋升：你与${rel.name}的羁绊升至第 ${next.level} 档「${next.name}」——真挚羁绊自成一条成长线，与战斗、炼器并列：专属增益解锁（${benefitText}，另拜访情谊 +${next.visitBonus} 对友好关系生效）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  discipleCraft: defineAction({
    description: "弟子代工（第 37 批 U-232）：assign 指派一名弟子代工炼丹（alchemy）或炼器（forge）——代工期（配置月数）内该弟子不修炼、不走方向产出，期满按资质与特长对口结算产出（炼丹得聚气丹、炼器得法宝，品质按能力与 d150 快照判定）；cancel 召回代工中的弟子（未到期召回无产出）。弟子在差遣/派驻/闭关/带伤时不受理。",
    request: z.object({
      kind: z.enum(["assign", "cancel"]),
      discipleId: z.string().min(1).max(60),
      craft: z.enum(["alchemy", "forge"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!c.disciples) c.disciples = [];
      const d = c.disciples.find((x) => x.id === args.discipleId);
      if (!d) {
        hint(state, c.lifeNo, "名册里没有这位弟子——照着名册点。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "cancel") {
        if (!d.craftTask) {
          hint(state, c.lifeNo, `${d.name}眼下没有在代工——无可召回。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const wasKind = d.craftTask.kind;
        d.craftTask = null;
        pushLog(state, c.lifeNo, "sect", `🧑‍🎓 弟子代工：你把${d.name}从${wasKind === "alchemy" ? "丹房" : "器房"}召回了——未到期的活计就此作罢，没有产出，人回门内恢复修炼与营生。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const craft = args.craft;
      if (!craft) { await saveState(ctx, state); return toResponse(state); }
      if (d.craftTask) {
        hint(state, c.lifeNo, `${d.name}正在代工${d.craftTask.kind === "alchemy" ? "炼丹" : "炼器"}（还差 ${Math.max(0, d.craftTask.until - c.totalMonths)} 个月期满）——先等他（她）出炉，或召回再改派。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (d.mission) {
        hint(state, c.lifeNo, `${d.name}正在外出${d.mission.kind === "errand" ? "办差" : "下秘境"}——人不在门内，代工派不了。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (d.stationed) {
        hint(state, c.lifeNo, `${d.name}正在世俗县城驻守——先召回驻地，再谈代工。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if ((d.secludedUntil ?? 0) > c.totalMonths) {
        hint(state, c.lifeNo, `${d.name}正在罚闭关——关满了再派活。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const months = SECT_ESTATE.discipleCraft.months;
      d.craftTask = { kind: craft, until: c.totalMonths + months };
      pushLog(state, c.lifeNo, "sect", `🧑‍🎓 弟子代工：${d.name}领了${craft === "alchemy" ? "炼丹" : "炼器"}的活计，进${craft === "alchemy" ? "丹房" : "器房"}闭关 ${months} 个月——代工期间不修炼、不走方向产出，期满按其资质（${d.aptitudeId}）与特长（${d.specialty}）结算产出，品质凭本事说话。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
