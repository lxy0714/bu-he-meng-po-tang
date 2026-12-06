// 轮回修仙跑团 — 第 38 批动作：跨世与常驻一簇——
// 救出 NPC 常驻与服务（U-244）、残魂导师唤醒与指点（U-247，
// 跨世）、祭灵供奉与指点（U-248）、轻松社交线（U-249）、复
// 活执念的立与解（U-250）、送葬/悼念（U-254，待送葬名单由
// state 的寿终结算快照入册）、家族凝聚经营（U-255）、同参
// 绑定/解绑（U-256）。U-246 盟友相助与 U-252 跨世不对等的
// 落点在 state（斗法败北分支 / 轮回结算）与 actions-world
// （结识落定），本文件无对应 kind。数值全在配置表
// content/social-legacy.json；本文件新随机只有搜救与跑腿两
// 处，均走只读快照种子（世号 + 累计月份 + 对象 id），不取
// rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
FORGE, SOCIAL_LEGACY, coparamCultPctFor, forgeCandidatesFor, funeralKarmaFor, lightLineFor, locById, npcById, residentFor,
} from "./data";
import {
SAVE_ID, activeArtifactFx, advanceActionMonths, applyEffects, checkDeath, gainDemonTendency, gainTechniqueProficiency, loadState, notePendingEventBlock, noteRelationInteraction, pushLog, recordClue, saveState, sanctuaryActive, settleArtifactGrant, spendActionPoints,
type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function clampBond(v: number) {
  return Math.max(0, Math.min(100, v));
}

export const batch38Actions = {

  socialLegacy: defineAction({
    description: "跨世与常驻（第 38 批）：rescueAttempt 在秘境/沉渊/妖关搜救被困者（U-244：救出后 NPC 常驻中转区，跨世可见）；residentService 使用常驻者服务（U-244：铁匠代锻得法宝/药铺本钱价买回春丹/跑腿杂差得灵石，本世每位一次跑腿）；mentorAwaken 唤醒寄魂于本命法宝的残魂导师（U-247：跨世长存）；mentorGuide 请导师指点（U-247：功法参悟或修为，带冷却，导师随指点成长）；sanctuaryOffer 向村口祭灵供奉求庇护（U-248：庇护期内斗法败北伤势被挽回一部分）；sanctuaryGuide 请祭灵指点（U-248：庇护期内、带冷却）；lightChat 推进轻松社交线（U-249：按牵绊门槛逐幕闲谈）；obsessionTake 为已故故人立复活执念（U-250：入魔倾向入账、执念未结时修炼受罚、执念记入因果清单）；obsessionResolve 了结执念（U-250：付灵石放下执念、倾向回落）；funeralHold 为待送葬名单中的故人送葬/悼念（U-254：业力按生前情谊结算、深情谊另留记忆碎片）；cohesionGather 经营家族凝聚（U-255：弟子与友好关系越多凝聚涨得越多，凝聚放大盟友相助概率）；coparamBind 与一位同参（道侣/师父/徒弟）绑定本命法宝（U-256：双方修炼互有加成按同参情谊分档，解绑有冷却）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["rescueAttempt", "residentService", "mentorAwaken", "mentorGuide", "sanctuaryOffer", "sanctuaryGuide", "lightChat", "obsessionTake", "obsessionResolve", "funeralHold", "cohesionGather", "coparamBind"]),
      relationId: z.string().min(1).max(60).optional(),
      npcId: z.string().max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      if (c.fatePill && ["lightChat", "obsessionTake", "funeralHold", "coparamBind"].includes(args.kind)) {
        hint(state, c.lifeNo, "💊 陨丹封情：丹田里那枚陨丹还封着你的情感——这一世你谁也亲近不起来，旧账也算不动。等修为踏入下一境、前世之谜再拼回几枚碎片，丹化了，路才重新开（条件进度见角色页）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cfg = SOCIAL_LEGACY;
      if (!Array.isArray(state.rescuedResidents)) state.rescuedResidents = [];
      if (!state.asymModes) state.asymModes = {};

      // ---------- U-244 搜救 ----------
      if (args.kind === "rescueAttempt") {
        if (!cfg.rescue.locations.includes(c.locationId)) {
          hint(state, c.lifeNo, `搜救要去险地——${cfg.rescue.locations.map((id) => locById(id)?.name ?? id).join("、")}这些地方，才有被困待救的人。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const remaining = cfg.rescue.pool.filter((p) => !state.rescuedResidents.includes(p.npcId));
        if (remaining.length === 0) {
          hint(state, c.lifeNo, "能救的人你都救出来了——他们都在中转区安顿着，回去就能见着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "explore");
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "rescue", c.totalMonths));
        if (rng.chance(cfg.rescue.chancePct / 100)) {
          const target = remaining[rng.int(0, remaining.length - 1)]!;
          state.rescuedResidents.push(target.npcId);
          pushLog(state, c.lifeNo, "social", `🆘 搜救成功：${target.text}`);
        } else {
          pushLog(state, c.lifeNo, "social", "🆘 你在险地里搜寻了许久，只找到些打斗与困兽的痕迹——这一趟没救到人，但路记下了：被困者的踪迹还在，下次再来未必落空。");
        }
        checkDeath(state, "搜救途中寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-244 常驻者服务 ----------
      if (args.kind === "residentService") {
        const npcId = args.npcId ?? "";
        const def = residentFor(npcId);
        if (!def || !state.rescuedResidents.includes(npcId)) {
          hint(state, c.lifeNo, "这位故人还没有被你救出常驻——先去险地把人救出来再说。");
          await saveState(ctx, state); return toResponse(state);
        }
        const npc = npcById(npcId);
        if (def.service === "shop") {
          if (c.stones < cfg.rescue.shopHealPrice) {
            hint(state, c.lifeNo, `孙药师的回春丹只收本钱价 ${cfg.rescue.shopHealPrice} 灵石——你眼下连这点灵石都凑不出。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= cfg.rescue.shopHealPrice;
          c.pills.heal += 1;
          pushLog(state, c.lifeNo, "shop", `💊 常驻药铺：孙药师按本钱价 ${cfg.rescue.shopHealPrice} 灵石卖你一枚回春丹（坊市价更高——救命之恩，他记着）。回春丹入囊（现有 ${c.pills.heal} 枚）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (def.service === "forge") {
          if (c.stones < cfg.rescue.forgeCostStones) {
            hint(state, c.lifeNo, `铁三代锻只收工料钱 ${cfg.rescue.forgeCostStones} 灵石——灵石不够，他也不好白烧一炉炭。`);
            await saveState(ctx, state); return toResponse(state);
          }
          const tierDef = FORGE.tiers[0];
          const candidates = tierDef ? forgeCandidatesFor(tierDef) : [];
          if (candidates.length === 0) { await saveState(ctx, state); return toResponse(state); }
          c.stones -= cfg.rescue.forgeCostStones;
          const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "resident:forge", c.totalMonths));
          const pick = candidates[rng.int(0, candidates.length - 1)]!;
          const outcome = settleArtifactGrant(state, c, pick.id, { stones: 60 });
          pushLog(state, c.lifeNo, "forge", `🔨 常驻铁匠：铁三闷头打了一炉，成的正是「${pick.name}」（工料 ${cfg.rescue.forgeCostStones} 灵石）${outcome === "usable" ? "——法宝已认主入手。" : outcome === "sealed" ? "——法宝入手，只是境界未到、暂且封存（境界到了自动解封）。" : "——你已有本命法宝在身，这件折作灵石 60 入账。"}`);
          await saveState(ctx, state); return toResponse(state);
        }
        // task：跑腿杂差（本世每位常驻者一次）
        if (!Array.isArray(c.residentTasksDone)) c.residentTasksDone = [];
        if (c.residentTasksDone.includes(npcId)) {
          hint(state, c.lifeNo, `${npc?.name ?? "这位常驻者"}的跑腿差事这一世已经办过了——人情有来有往，下一世再续。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `resident:task:${npcId}`, c.totalMonths));
        const stones = rng.int(cfg.rescue.taskRewardMin, cfg.rescue.taskRewardMax);
        c.residentTasksDone.push(npcId);
        applyEffects(state, { stones });
        pushLog(state, c.lifeNo, "social", `🧾 常驻听差：金不换替你跑了一趟腿、捎回几条坊间消息，辛苦钱与消息钱拢共折灵石 +${stones}。这一世他的差事算办完了。`);
        checkDeath(state, "听差往返间寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-247 残魂导师：唤醒 ----------
      if (args.kind === "mentorAwaken") {
        if (state.soulMentor) {
          hint(state, c.lifeNo, `${state.soulMentor.name}早已醒了——他（她）就寄在你的本命法宝里，随你轮回，不必再唤。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!activeArtifactFx(state, c)) {
          hint(state, c.lifeNo, "你隐约觉得本命法宝深处沉睡着一道残魂——可法宝未认主可用之前，唤不醒他（她）。先有一件认主可用的本命法宝，再来唤醒。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.mentor.awakenStones) {
          hint(state, c.lifeNo, `唤醒残魂导师需以 ${cfg.mentor.awakenStones} 灵石温养寄魂之器——灵石不够，残魂醒不过来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cfg.mentor.awakenStones;
        state.soulMentor = { name: cfg.mentor.name, level: 1, guides: 0 };
        pushLog(state, c.lifeNo, "social", `👴 残魂导师：你以灵石温养本命法宝，一道苍老的声音自宝光深处醒来——「老夫${cfg.mentor.name}，${cfg.mentor.title}。你唤醒了老夫，老夫便陪你走完这条轮回路：每一世，都能来请老夫指点一二。」导师跨世长存（轮回不清零），指点得多了，他（她）的道行也会慢慢回来。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-247 残魂导师：指点 ----------
      if (args.kind === "mentorGuide") {
        const mentor = state.soulMentor;
        if (!mentor) {
          hint(state, c.lifeNo, "本命法宝里还没有醒着的导师——先唤醒残魂导师，再来请他（她）指点。");
          await saveState(ctx, state); return toResponse(state);
        }
        const last = c.lastMentorGuideMonth ?? -100000;
        if (c.totalMonths - last < cfg.mentor.guideCooldownMonths) {
          hint(state, c.lifeNo, `${mentor.name}刚指点过你——他（她）的残魂需要歇一歇（还差 ${cfg.mentor.guideCooldownMonths - (c.totalMonths - last)} 个月）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        c.lastMentorGuideMonth = c.totalMonths;
        mentor.guides += 1;
        const newLevel = Math.min(cfg.mentor.maxLevel, 1 + Math.floor(mentor.guides / cfg.mentor.levelEveryGuides));
        const leveled = newLevel > mentor.level;
        mentor.level = newLevel;
        const prof = gainTechniqueProficiency(state, "practice");
        const cultGain = cfg.mentor.guideCult + (mentor.level - 1) * cfg.mentor.levelCultBonusPct;
        if (!prof) applyEffects(state, { cult: cultGain });
        pushLog(state, c.lifeNo, "social", `👴 导师指点：${mentor.name}就着你这一世的修行问了三句、点了两处——${prof ? `你当前功法的参悟随之精进（攒点 +${prof.gained}）` : `你未习功法可参，他（她）便把道理折作修为 +${cultGain}`}。${leveled ? `指点既多，残魂的道行也回来一分：导师升至 ${mentor.level} 级（指点效力随之见长）。` : ""}（导师指点每 ${cfg.mentor.guideCooldownMonths} 个月至多一次。）`);
        checkDeath(state, "聆听导师指点时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-248 祭灵供奉 ----------
      if (args.kind === "sanctuaryOffer") {
        if (c.locationId !== "village") {
          hint(state, c.lifeNo, "祭灵柳神在凡间村落的村口——供奉要亲赴村里。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (sanctuaryActive(c)) {
          hint(state, c.lifeNo, `柳神的庇护还在（余 ${Math.max(0, (c.sanctuaryUntilMonth ?? 0) - c.totalMonths)} 个月）——不必重复供奉。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.sanctuary.offerStones) {
          hint(state, c.lifeNo, `供奉祭灵需 ${cfg.sanctuary.offerStones} 灵石的香火——灵石不够，心意到了也不算数。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cfg.sanctuary.offerStones;
        c.sanctuaryUntilMonth = c.totalMonths + cfg.sanctuary.protectMonths;
        pushLog(state, c.lifeNo, "social", `🌿 祭灵庇护：你在村口老柳树下摆上供奉（灵石 −${cfg.sanctuary.offerStones}），柳枝无风自动——${cfg.sanctuary.name}受了你的香火。此后 ${cfg.sanctuary.protectMonths} 个月内，斗法败北时祭灵会替你挽回一部分伤势，庇护期内还可请祭灵指点（在村落）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-248 祭灵指点 ----------
      if (args.kind === "sanctuaryGuide") {
        if (c.locationId !== "village" || !sanctuaryActive(c)) {
          hint(state, c.lifeNo, "请祭灵指点，要人在凡间村落、且正受着柳神庇护。");
          await saveState(ctx, state); return toResponse(state);
        }
        const last = c.lastSanctuaryGuideMonth ?? -100000;
        if (c.totalMonths - last < cfg.sanctuary.guideCooldownMonths) {
          hint(state, c.lifeNo, `柳神刚指点过你——祭灵的神念也要歇息（还差 ${cfg.sanctuary.guideCooldownMonths - (c.totalMonths - last)} 个月）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        c.lastSanctuaryGuideMonth = c.totalMonths;
        const prof = gainTechniqueProficiency(state, "practice");
        if (!prof) applyEffects(state, { cult: cfg.mentor.guideCult });
        recordClue(state, "sanctuary", "祭灵指点", `柳神以枝条点在你的眉心：村里老人说，柳神记得每一代人的脸——它指点的不是功法，是「根要扎在哪里」。${prof ? "你当前功法的参悟随之精进。" : "你未习功法，道理折作修为入账。"}`, "凡间村落");
        pushLog(state, c.lifeNo, "social", `🌿 祭灵指点：柳神的枝条点在你眉心，一段不知年岁的道理缓缓淌进来——${prof ? `当前功法参悟精进（攒点 +${prof.gained}）` : `修为 +${cfg.mentor.guideCult}`}，功法线索已记入因果清单。（祭灵指点每 ${cfg.sanctuary.guideCooldownMonths} 个月至多一次。）`);
        checkDeath(state, "聆听祭灵指点时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-249 轻松社交线 ----------
      if (args.kind === "lightChat") {
        const rel = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel) {
          hint(state, c.lifeNo, "这段关系已不在你的故人名单里了。");
          await saveState(ctx, state); return toResponse(state);
        }
        const line = lightLineFor(rel.npcId);
        if (!line) {
          hint(state, c.lifeNo, `${rel.name}与你之间没有这样一条闲谈的线——轻松社交线只在几位故人身上（见其关系卡）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const stage = line.stages[rel.lightStage ?? 0];
        if (!stage) {
          hint(state, c.lifeNo, `你与${rel.name}的闲谈已经聊到了尽头——剩下的日子，尽是寻常往来了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((rel.fate ?? 0) < stage.gateFate) {
          hint(state, c.lifeNo, `与${rel.name}还没熟到能聊这些的地步——牵绊 ${rel.fate ?? 0}/${stage.gateFate}（多往来、多互动，牵绊自会涨）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        rel.lightStage = (rel.lightStage ?? 0) + 1;
        rel.bond = clampBond(rel.bond + stage.bondGain);
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `🍵 闲谈：${stage.text}（情谊 +${stage.bondGain}，现 ${rel.bond}；轻松社交线 ${rel.lightStage}/${line.stages.length}）`);
        checkDeath(state, "闲谈时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-250 立复活执念 ----------
      if (args.kind === "obsessionTake") {
        if (c.obsession) {
          hint(state, c.lifeNo, `你心里已经压着一桩执念了（为${c.obsession.name}）——一桩未了，又添一桩，人先垮了。先了结它再说。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const npcId = args.npcId ?? "";
        const npc = npcById(npcId);
        if (!npc || !(c.deadNpcs ?? []).includes(npcId)) {
          hint(state, c.lifeNo, "执念只为已故的故人而立——这位故人尚在人世（或已不在你的这一世里）。");
          await saveState(ctx, state); return toResponse(state);
        }
        c.obsession = { npcId, name: npc.name };
        gainDemonTendency(state, cfg.obsession.demonGain, `为复活${npc.name}立下执念`);
        recordClue(state, "obsession", `复活执念 · ${npc.name}`, `你立誓要寻回复活${npc.name}的法子——执念未消之前，修炼收益按 −${cfg.obsession.cultPenaltyPct}% 结算、入魔倾向已 +${cfg.obsession.demonGain}。执念若到寿终未了，便随这一世记进因果清单，来世仍可再寻。`, npc.name);
        pushLog(state, c.lifeNo, "social", `🕯️ 复活执念：${npc.name}的死讯压在你心口，你在灵前立誓——走遍千山，也要寻回复活他（她）的法子。执念在身：修炼收益 −${cfg.obsession.cultPenaltyPct}%、入魔倾向 +${cfg.obsession.demonGain}（执念愈深、魔念愈盛）；了结执念（付 ${cfg.obsession.resolveStones} 灵石遍访高人后放下，或寿终轮回）之前，这笔账一直记着。执念已记入因果清单。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-250 了结执念 ----------
      if (args.kind === "obsessionResolve") {
        const ob = c.obsession;
        if (!ob) {
          hint(state, c.lifeNo, "你心里没有压着的执念——无可了结。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.obsession.resolveStones) {
          hint(state, c.lifeNo, `了结执念要遍访高人、焚香问卜，需 ${cfg.obsession.resolveStones} 灵石——灵石不够，执念还得再压一阵。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        c.stones -= cfg.obsession.resolveStones;
        c.obsession = null;
        c.demonTendency = Math.max(0, (c.demonTendency ?? 0) - cfg.obsession.resolveDemonDown);
        applyEffects(state, { cult: cfg.obsession.resolveCult });
        pushLog(state, c.lifeNo, "social", `🕯️ 执念了结：你遍访高人问复活之法，得到的答案都一样——「回不来的人，是在提醒活着的人往前走。」你在${ob.name}灵前坐了一夜，天亮时把誓言收了回来。修为 +${cfg.obsession.resolveCult}（心结一开，滞涩尽去）、入魔倾向 −${cfg.obsession.resolveDemonDown}；修炼收益的执念惩罚就此解除。`);
        checkDeath(state, "了结执念时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-254 送葬/悼念 ----------
      if (args.kind === "funeralHold") {
        const list = c.pendingFunerals ?? [];
        const idx = list.findIndex((f) => f.npcId === (args.npcId ?? ""));
        const entry = idx >= 0 ? list[idx] : undefined;
        if (!entry) {
          hint(state, c.lifeNo, "待送葬名单里没有这位故人——人还活着，或葬已经送过了。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        list.splice(idx, 1);
        c.pendingFunerals = list;
        const karma = funeralKarmaFor(entry.bond);
        const shard = entry.bond >= cfg.funeral.shardBondGate;
        applyEffects(state, shard ? { karma, shard: 1 } : { karma });
        recordClue(state, "funeral", `送葬 · ${entry.name}`, `你为${entry.name}送了葬——生前情谊 ${entry.bond}，业力按档 +${karma}${shard ? "，情谊深重，葬礼上拾得一段关于他（她）的记忆碎片" : ""}。一段关系就此完结，名字留在编年史里。`, entry.name);
        pushLog(state, c.lifeNo, "social", `⚰️ 送葬：你为${entry.name}扶灵送葬，一路吹吹打打、一路无言——${entry.kind === "partner" ? "道侣" : entry.kind === "master" ? "师恩" : entry.kind === "disciple" ? "师生" : "交情"}一场，到此完结。业力 +${karma}（按生前情谊 ${entry.bond} 分档结算）${shard ? "；情谊太深，葬礼上你忽然想起一件他（她）生前的小事——记忆碎片 +1" : ""}。长生者送走故人，本就是修行的一部分。`);
        checkDeath(state, "送葬归途寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-255 家族凝聚 ----------
      if (args.kind === "cohesionGather") {
        if (!["sect", "cave", "village"].includes(c.locationId)) {
          hint(state, c.lifeNo, "凝聚人心要在自家地界——去青云山门、听涛洞府或凡间村落，与门人族人多走动。");
          await saveState(ctx, state); return toResponse(state);
        }
        const cur = c.cohesion ?? 0;
        if (cur >= cfg.cohesion.max) {
          hint(state, c.lifeNo, "家族凝聚已满——人心齐得像一个人，不必再聚了。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        const friends = c.relations.filter((r) => r.kind !== "enemy").length;
        const gain = Math.min(cfg.cohesion.gatherCap, cfg.cohesion.gatherBase + (c.disciples?.length ?? 0) * cfg.cohesion.perDisciple + friends * cfg.cohesion.perFriend);
        c.cohesion = Math.min(cfg.cohesion.max, cur + gain);
        pushLog(state, c.lifeNo, "social", `🏮 家族凝聚：你张罗了一场家宴/门内小聚——弟子 ${c.disciples?.length ?? 0} 人、友好故人 ${friends} 位，人心往一处拢了拢：凝聚 +${gain}（${c.cohesion}/${cfg.cohesion.max}）。凝聚高了，危局时盟友更愿意出手（出手概率按凝聚放大、封顶 +${cfg.cohesion.assistChanceBonusMax}%）。`);
        checkDeath(state, "聚会时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-256 同参绑定/解绑 ----------
      if (args.kind === "coparamBind") {
        const targetId = args.npcId ?? "";
        if (!targetId) {
          if ((c.coparamNpcId ?? "") !== "") {
            const old = c.relations.find((r) => r.npcId === c.coparamNpcId);
            c.coparamNpcId = "";
            c.coparamCooldownUntilMonth = c.totalMonths + cfg.coparam.cooldownMonths;
            pushLog(state, c.lifeNo, "social", `🔗 同参解绑：你与${old?.name ?? "同参"}解开了本命法宝的同参之契——契解之后 ${cfg.coparam.cooldownMonths} 个月内不可再缔新契（法宝也要缓一缓）。`);
          } else {
            hint(state, c.lifeNo, "眼下没有缔结同参之契——先选一位道侣、师父或徒弟缔结。");
          }
          await saveState(ctx, state); return toResponse(state);
        }
        if (!activeArtifactFx(state, c)) {
          hint(state, c.lifeNo, "同参之契缔在本命法宝上——法宝未认主可用之前，契缔不成。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.coparamCooldownUntilMonth ?? 0) > c.totalMonths) {
          hint(state, c.lifeNo, `上一道同参之契刚解开不久，法宝还在缓劲（余 ${Math.max(0, (c.coparamCooldownUntilMonth ?? 0) - c.totalMonths)} 个月）——冷却过了再缔新契。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const rel = c.relations.find((r) => r.npcId === targetId);
        if (!rel || !["partner", "master", "disciple"].includes(rel.kind)) {
          hint(state, c.lifeNo, "同参只能与道侣、师父或徒弟缔结——道友与仇敌都不在此列。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.coparamNpcId ?? "") === targetId) {
          hint(state, c.lifeNo, `${rel.name}已经是你的同参了——一契既缔，不必重缔。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.coparamNpcId ?? "") !== "") {
          hint(state, c.lifeNo, "本命法宝同时只能缔一位同参——先解开旧契（解绑有冷却），再缔新契。");
          await saveState(ctx, state); return toResponse(state);
        }
        c.coparamNpcId = targetId;
        pushLog(state, c.lifeNo, "social", `🔗 同参缔契：你以本命法宝${c.artifactName ? `「${c.artifactName}」` : ""}与${rel.name}缔结同参之契——灵根、本命、同参三者合一：往后你修炼时按同参情谊（现 ${rel.bond}）分档得 +${coparamCultPctFor(rel.bond)}% 加成（封顶 +${cfg.coparam.maxPct}%）；对方那一份，体现在他（她）与你的情谊日深上。更换同参须先解绑、且解绑后 ${cfg.coparam.cooldownMonths} 个月不可再缔。`);
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
