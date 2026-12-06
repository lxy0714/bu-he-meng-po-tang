// 轮回修仙跑团 — 第 39 批动作：社交动态一簇——
// 前世显形兑现（U-253）、好感随势同步（U-257）、阵营结盟
// 与援手（U-258）、故人重逢修复/恶化（U-260）、NPC 分组
// 专属互动（U-262）、跨世师父重拜师门与身份滑动（U-263/
// U-264）、避世高人拜访（U-265）。U-253/U-263 的入账在
// state 的轮回结算钩子（settleLegacyAppearances /
// settleMasterLegacy）、U-260 的评分折步在 reincarnation、
// U-265 的结识池过滤在 actions-world 的 meet，本文件是各
// 项的玩家动作面。数值全在配置表 content/social-
// dynamics.json；本文件唯一新随机是师父身份掷定，走只读快
// 照种子（世号 + NPC id），不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
SOCIAL_CIRCLE, SOCIAL_DYNAMICS, factionById, groupForNpc, masterIdentityFor, npcById, secludedFor, standingTierFor,
} from "./data";
import {
SAVE_ID, addRelation, advanceActionMonths, applyEffects, checkDeath, loadState, notePendingEventBlock, noteRelationInteraction, powerScoreFor, pushLog, recordClue, saveState, secludedUnlocked, spendActionPoints, syncDualKind,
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

export const batch39Actions = {

  socialDynamics: defineAction({
    description: "社交动态（第 39 批）：legacyReunion 与前世显形的好友重逢叙旧（U-253：须本世已重逢结识，情谊/牵绊入账后显形条目清除）；legacyClaimCache 掘出前世家族遗藏（U-253：灵石按结算时掷定数入账）；standingSync 按当前势力/境界同步好感动态（U-257：势力档升降只补差值，友好情谊与仇敌仇怨随档增减）；factionAlly 与一阵营结盟（U-258：成员平均情谊达标才可结盟，结盟即得罪对头阵营）；factionAid 向已结盟阵营求援手（U-258：灵石/修为入账，带冷却）；reunionRepair 修复一段跨世重逢关系（U-260：付灵石赠礼帮忙，情谊涨、重逢评分加分）；reunionWorsen 与故人交恶（U-260：情谊跌、重逢评分减分）；groupHeal 医缘组疗伤（U-262：付灵石回气血）；groupSpar 同窗组切磋（U-262：修为/情谊入账，带冷却）；groupReminisce 旧识组叙旧（U-262：情谊/牵绊入账、线索入因果清单）；masterRebond 重拜跨世师父师门（U-263/U-264：按相伴世数与上世情谊折初始情谊，本世身份按配置概率掷定）；masterSlide 师父关系滑动（U-264：情谊达标可由师徒滑向道侣，命途仇敌身份或情谊尽时可滑向仇敌）；secludedVisit 拜访避世高人（U-265：须持信物法宝或前世之谜碎片达门槛，未解锁不可见）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["legacyReunion", "legacyClaimCache", "standingSync", "factionAlly", "factionAid", "reunionRepair", "reunionWorsen", "groupHeal", "groupSpar", "groupReminisce", "masterRebond", "masterSlide", "secludedVisit"]),
      relationId: z.string().min(1).max(60).optional(),
      npcId: z.string().max(60).optional(),
      factionId: z.string().max(60).optional(),
      slideTo: z.enum(["partner", "enemy"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      if (c.fatePill && !["legacyClaimCache", "standingSync"].includes(args.kind)) {
        hint(state, c.lifeNo, "💊 陨丹封情：丹田里那枚陨丹还封着你的情感——这一世你谁也亲近不起来，旧账也算不动。等修为踏入下一境、前世之谜再拼回几枚碎片，丹化了，路才重新开（条件进度见角色页）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cfg = SOCIAL_DYNAMICS;
      if (!Array.isArray(state.legacyAppearances)) state.legacyAppearances = [];
      if (!Array.isArray(c.factionAllies)) c.factionAllies = [];
      if (!c.factionAidMonths) c.factionAidMonths = {};

      // ---------- U-253 前世好友显形：重逢叙旧 ----------
      if (args.kind === "legacyReunion") {
        const npcId = args.npcId ?? "";
        const idx = state.legacyAppearances.findIndex((a) => a.kind === "npc" && a.npcId === npcId);
        const entry = idx >= 0 ? state.legacyAppearances[idx] : undefined;
        if (!entry) {
          hint(state, c.lifeNo, "前世显形账里没有这位故人——前世交情不够深的人，下一世不会以这种方式出现。");
          await saveState(ctx, state); return toResponse(state);
        }
        const rel = c.relations.find((r) => r.npcId === npcId);
        if (!rel) {
          hint(state, c.lifeNo, `${entry.name}的身影已在这一世某处出现了——先去广交道友与他（她）重逢结识，再来叙这段前世旧情。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        state.legacyAppearances.splice(idx, 1);
        rel.bond = clampBond(rel.bond + cfg.legacy.npcBondGain);
        rel.fate = Math.min(100, (rel.fate ?? 0) + cfg.legacy.npcFateGain);
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `🕯️ 前世显形：第 ${entry.lifeNo} 世的故人${entry.name}以 NPC 之身再现人间——你们对坐长谈，把前世没说完的话说完了：情谊 +${cfg.legacy.npcBondGain}（现 ${rel.bond}）、牵绊 +${cfg.legacy.npcFateGain}。显形账上这一笔，就此勾销。`);
        checkDeath(state, "与前世故人叙旧时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-253 前世家族显形：掘出遗藏 ----------
      if (args.kind === "legacyClaimCache") {
        const idx = state.legacyAppearances.findIndex((a) => a.kind === "cache");
        const entry = idx >= 0 ? state.legacyAppearances[idx] : undefined;
        if (!entry) {
          hint(state, c.lifeNo, "没有可掘的前世遗藏——上一世既无门人弟子、也无自建门派，家族无从显形。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "explore");
        state.legacyAppearances.splice(idx, 1);
        applyEffects(state, { stones: entry.stones });
        pushLog(state, c.lifeNo, "social", `🏺 前世遗藏：循着前世的记忆，你掘出了第 ${entry.lifeNo} 世「${entry.name}」留下的据点遗藏——封存的灵石 +${entry.stones} 完好入账。前世的家底，以这种方式在这一世续上了。`);
        checkDeath(state, "掘前世遗藏时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-257 好感随势力/境界动态变化 ----------
      if (args.kind === "standingSync") {
        const power = powerScoreFor(c);
        const tier = standingTierFor(power);
        const friendDiff = tier.friendDelta - (c.standingFriendApplied ?? 0);
        const enemyDiff = tier.enemyDelta - (c.standingEnemyApplied ?? 0);
        if (friendDiff === 0 && enemyDiff === 0) {
          hint(state, c.lifeNo, `你的势力（${power}）还停在原来的档上——故人们的态度没有新变化（境界、门人、修为再进一步，态度自会跟着变）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        let friendMoved = 0;
        let enemyMoved = 0;
        for (const rel of c.relations) {
          if (rel.kind === "enemy") {
            if (enemyDiff !== 0) { rel.bond = clampBond(rel.bond + enemyDiff); enemyMoved++; }
          } else if (friendDiff !== 0) {
            rel.bond = clampBond(rel.bond + friendDiff);
            friendMoved++;
          }
        }
        c.standingFriendApplied = tier.friendDelta;
        c.standingEnemyApplied = tier.enemyDelta;
        pushLog(state, c.lifeNo, "social", `⚖️ 声势传开：你如今的势力到了 ${power}（新档）——${friendDiff !== 0 ? `故人们待你${friendDiff > 0 ? "热络了几分" : "冷淡了几分"}（情谊 ${friendDiff > 0 ? "+" : ""}${friendDiff}，${friendMoved} 段关系）` : "故人情谊未动"}${enemyDiff !== 0 ? `；仇家那边${enemyDiff > 0 ? "愈发忌惮、仇怨见涨" : "仇怨稍减"}（${enemyDiff > 0 ? "+" : ""}${enemyDiff}，${enemyMoved} 段）` : ""}。势力强弱，人心先知——这笔账只按档位差补记，不重复叠加。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-258 阵营结盟 ----------
      if (args.kind === "factionAlly") {
        const f = factionById(args.factionId ?? "");
        if (!f) {
          hint(state, c.lifeNo, "没有这个阵营。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.factionAllies.includes(f.id)) {
          hint(state, c.lifeNo, `你已与${f.name}结盟——一盟既定，不必重盟。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.factionAllies.includes(f.opposedId)) {
          hint(state, c.lifeNo, `你已与${f.name}的对头结盟——两边讨好的事做不得，先与那边断了盟，才好投这边。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const memberRels = f.npcIds.map((id) => c.relations.find((r) => r.npcId === id)).filter((r) => !!r);
        if (memberRels.length === 0) {
          hint(state, c.lifeNo, `${f.name}的人你一个都还没结识——先去广交道友，把这一脉的人认全了再谈结盟。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const avg = Math.floor(memberRels.reduce((s, r) => s + r!.bond, 0) / memberRels.length);
        if (avg < cfg.factions.allyGateAvgBond) {
          hint(state, c.lifeNo, `与${f.name}结盟，要先得这一脉的信任：已结识成员平均情谊 ${avg}/${cfg.factions.allyGateAvgBond} 还差一截（多与${f.npcIds.map((id) => npcById(id)?.name ?? id).join("、")}往来）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.factionAllies.push(f.id);
        for (const r of memberRels) r!.bond = clampBond(r!.bond + cfg.factions.allyBondGain);
        let opposedHit = 0;
        for (const rel of c.relations) {
          const of = factionById(f.opposedId);
          if (of && of.npcIds.includes(rel.npcId) && rel.kind !== "enemy") {
            rel.bond = clampBond(rel.bond - cfg.factions.opposedBondLoss);
            opposedHit++;
          }
        }
        pushLog(state, c.lifeNo, "social", `🏳️ 阵营结盟：你与${f.name}歃血为盟——这一脉的人待你更亲近了（情谊 +${cfg.factions.allyBondGain}）${opposedHit > 0 ? `；消息传到对头那边，${opposedHit} 段关系的情谊 −${cfg.factions.opposedBondLoss}（结盟一方、得罪一方，本就是阵营的规矩）` : ""}。结盟之后，可向盟友求援手（见阵营区）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-258 阵营援手 ----------
      if (args.kind === "factionAid") {
        const f = factionById(args.factionId ?? "");
        if (!f || !c.factionAllies.includes(f.id)) {
          hint(state, c.lifeNo, "未结盟的阵营不会出手援你——先与这一脉结盟再说。");
          await saveState(ctx, state); return toResponse(state);
        }
        const last = c.factionAidMonths[f.id] ?? -100000;
        if (c.totalMonths - last < cfg.factions.aidCooldownMonths) {
          hint(state, c.lifeNo, `${f.name}刚援过你不久——盟友的情分也要省着用（还差 ${cfg.factions.aidCooldownMonths - (c.totalMonths - last)} 个月）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        c.factionAidMonths[f.id] = c.totalMonths;
        applyEffects(state, { stones: f.aidStones, cult: f.aidCult });
        pushLog(state, c.lifeNo, "social", `🏳️ 阵营援手：${f.name}遣人送来灵石 +${f.aidStones}、并以一脉秘传助你修为 +${f.aidCult}——盟友的援手，隔 ${cfg.factions.aidCooldownMonths} 个月可再求一次。`);
        checkDeath(state, "受阵营援手时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-260 故人重逢：修复 / 恶化 ----------
      if (args.kind === "reunionRepair" || args.kind === "reunionWorsen") {
        const rel = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel || rel.kind === "enemy") {
          hint(state, c.lifeNo, "重逢修复/恶化只对前世故人（友好关系）——这段关系不在此列。");
          await saveState(ctx, state); return toResponse(state);
        }
        const eligible = (rel.asymMode ?? "") !== "" || (state.pastBonds?.[rel.npcId] ?? 0) >= cfg.reunion.minPastFate;
        if (!eligible) {
          hint(state, c.lifeNo, `你与${rel.name}是这一世才结识的新交——没有前世可修复、也无旧怨可恶化（重逢抉择只对跨世重逢的故人：带不对等形态、或跨世牵绊 ≥ ${cfg.reunion.minPastFate}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.reunionActed) {
          hint(state, c.lifeNo, `你与${rel.name}这一世的重逢抉择已经做过了——修复也好、交恶也罢，一世只此一次。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "reunionRepair") {
          if (c.stones < cfg.reunion.repairCostStones) {
            hint(state, c.lifeNo, `修复一段前世关系要备礼、要帮忙，需 ${cfg.reunion.repairCostStones} 灵石——灵石不够，心意传不到。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          c.stones -= cfg.reunion.repairCostStones;
          rel.reunionActed = true;
          rel.bond = clampBond(rel.bond + cfg.reunion.repairBond);
          rel.fate = Math.min(100, (rel.fate ?? 0) + cfg.reunion.repairFate);
          c.reunionScore = (c.reunionScore ?? 0) + cfg.reunion.repairScore;
          noteRelationInteraction(c, rel);
          pushLog(state, c.lifeNo, "social", `🪞 重逢修复：你备下厚礼、又替${rel.name}办了桩难事，把前世那点没说开的疙瘩一一解开——情谊 +${cfg.reunion.repairBond}（现 ${rel.bond}）、牵绊 +${cfg.reunion.repairFate}；这段修复记入本世重逢评分 +${cfg.reunion.repairScore}（现 ${c.reunionScore}，结算时按 ${cfg.reunion.pointsPerGradeStep} 分折一步评级）。`);
        } else {
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          rel.reunionActed = true;
          rel.bond = clampBond(rel.bond - cfg.reunion.worsenBond);
          c.reunionScore = (c.reunionScore ?? 0) - cfg.reunion.worsenScore;
          noteRelationInteraction(c, rel);
          pushLog(state, c.lifeNo, "social", `🪞 重逢交恶：前世的旧账没压住，你与${rel.name}当场翻了脸——情谊 −${cfg.reunion.worsenBond}（现 ${rel.bond}）；这段交恶记入本世重逢评分 −${cfg.reunion.worsenScore}（现 ${c.reunionScore}，结算时按 ${cfg.reunion.pointsPerGradeStep} 分折一步评级）。有些缘分，续不上就是续不上。`);
        }
        checkDeath(state, "与故人重逢抉择时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-262 分组专属互动 ----------
      if (args.kind === "groupHeal" || args.kind === "groupSpar" || args.kind === "groupReminisce") {
        const rel = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel || rel.kind === "enemy") {
          hint(state, c.lifeNo, "这位故人不在你的友好名单里了。");
          await saveState(ctx, state); return toResponse(state);
        }
        const group = groupForNpc(rel.npcId);
        const want = args.kind === "groupHeal" ? "medic" : args.kind === "groupSpar" ? "school" : "old";
        if (!group || group.id !== want) {
          hint(state, c.lifeNo, `${rel.name}不在${want === "medic" ? "医缘" : want === "school" ? "同窗" : "旧识"}组里——这种互动只对本组故人开放（分组见关系卡）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "groupHeal") {
          if (c.hp >= c.maxHp) {
            hint(state, c.lifeNo, "你气血完足——医缘组的疗伤，用不上。");
            await saveState(ctx, state); return toResponse(state);
          }
          if (c.stones < cfg.groups.healCostStones) {
            hint(state, c.lifeNo, `请${rel.name}疗伤要付 ${cfg.groups.healCostStones} 灵石的诊金——灵石不够。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          c.stones -= cfg.groups.healCostStones;
          const heal = Math.max(1, Math.floor(c.maxHp * cfg.groups.healPct / 100));
          c.hp = Math.min(c.maxHp, c.hp + heal);
          noteRelationInteraction(c, rel);
          pushLog(state, c.lifeNo, "social", `🩹 医缘疗伤：${rel.name}替你把了脉、施了针（诊金 ${cfg.groups.healCostStones} 灵石）——气血回了 ${heal} 点（${c.hp}/${c.maxHp}）。医缘一组的交情，就是这么用的。`);
        } else if (args.kind === "groupSpar") {
          const last = rel.lastGroupSparMonth ?? -100000;
          if (c.totalMonths - last < cfg.groups.sparCooldownMonths) {
            hint(state, c.lifeNo, `你与${rel.name}刚切磋过——同窗较技也要养精神（还差 ${cfg.groups.sparCooldownMonths - (c.totalMonths - last)} 个月）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          rel.lastGroupSparMonth = c.totalMonths;
          rel.bond = clampBond(rel.bond + cfg.groups.sparBond);
          applyEffects(state, { cult: cfg.groups.sparCult });
          noteRelationInteraction(c, rel);
          pushLog(state, c.lifeNo, "social", `⚔️ 同窗切磋：你与${rel.name}在演武场上拆了百招，收手时都出了一身汗——修为 +${cfg.groups.sparCult}、情谊 +${cfg.groups.sparBond}（现 ${rel.bond}）。同窗一组的交情，是打出来的。`);
        } else {
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          rel.bond = clampBond(rel.bond + cfg.groups.reminisceBond);
          rel.fate = Math.min(100, (rel.fate ?? 0) + cfg.groups.reminisceFate);
          recordClue(state, "reminisce", `叙旧 · ${rel.name}`, `与${rel.name}叙旧时，他（她）提起一件你早忘了的旧事——细节对得上前世的某段记忆，已记入因果清单，留待日后印证。`, rel.name);
          noteRelationInteraction(c, rel);
          pushLog(state, c.lifeNo, "social", `🍶 旧识叙旧：你与${rel.name}温了一壶酒，把陈年旧事翻出来晒了晒——情谊 +${cfg.groups.reminisceBond}（现 ${rel.bond}）、牵绊 +${cfg.groups.reminisceFate}；席间一段旧闻已记入因果清单。旧识一组的交情，是熬出来的。`);
        }
        checkDeath(state, "与故人分组往来时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-263/U-264 重拜师门 ----------
      if (args.kind === "masterRebond") {
        const legacy = state.masterLegacy;
        if (!legacy) {
          hint(state, c.lifeNo, "你还没有一位跨世的师父——先在某一世拜下一位师父、与他（她）走到那一世的尽头，师徒线才会贯穿生死。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.relations.some((r) => r.npcId === legacy.npcId)) {
          hint(state, c.lifeNo, `${legacy.name}这一世已经在你的故人名单里了——师门已重拜，不必再拜。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.deadNpcs ?? []).includes(legacy.npcId)) {
          hint(state, c.lifeNo, `${legacy.name}这一世已经不在人世了——师徒重逢，只能等下一世。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        const m = cfg.master;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `master:identity:${legacy.npcId}`, 0));
        const identity = masterIdentityFor(Math.floor(rng.next() * 100));
        const kind = identity.id === "rival" ? "master" : "master";
        let bond = Math.min(m.maxStartBond, m.baseBond + (legacy.lives - 1) * m.perLifeBond + Math.floor(legacy.lastBond * m.lastBondKeepPct / 100) + identity.bondShift);
        bond = Math.max(5, bond);
        addRelation(state, c, legacy.npcId, kind, bond, `跨世师父${legacy.name}以「${identity.name}」之姿再现，你重拜师门（已相伴 ${legacy.lives} 世）`);
        const rel = c.relations.find((r) => r.npcId === legacy.npcId);
        if (rel) {
          rel.masterIdentity = identity.id;
          if (identity.fateGain > 0) rel.fate = Math.min(100, (rel.fate ?? 0) + identity.fateGain);
          // 第 40 批 U-268 接线：命途仇敌身份重拜落定即开启亦
          // 师亦敌双轨（师徒轨 = 初始情谊、敌对轨 = 配置起值，
          // kind/bond 由 syncDualKind 镜像主导轨；初始情谊恒
          // 高于敌对起值，故落定仍为师徒主导，与改前一致）。
          if (identity.id === "rival") {
            rel.dualMaster = rel.bond;
            rel.dualEnemy = SOCIAL_CIRCLE.dual.startEnemy;
            syncDualKind(rel);
          }
        }
        pushLog(state, c.lifeNo, "social", `🎓 重拜师门：跨了 ${legacy.lives} 世，${legacy.name}又出现在你面前——这一世，他（她）是「${identity.name}」${identity.id === "elder" ? "，道骨仙风、一望而知是世外高人" : identity.id === "mortal" ? "，一身布衣、混在凡人里讨生活，前世的道行半点不露" : "，眉宇间戾气未消，与你之间隔着一层说不清的敌意"}。你执弟子礼重拜师门，初始情谊 ${bond}（按相伴世数与上世情谊折算）。${identity.id === "rival" ? "这一世的师徒名分下藏着变数：情谊尽时可与他（她）反目为仇（见关系卡的滑动抉择）。" : `情谊养到 ${m.slidePartnerGateBond}，这一世的师徒名分还可能再滑一步（见关系卡）。`}`);
        checkDeath(state, "重拜师门时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-264 师父关系滑动 ----------
      if (args.kind === "masterSlide") {
        const rel = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel || rel.kind !== "master" || !(rel.masterIdentity ?? "")) {
          hint(state, c.lifeNo, "关系滑动只对跨世师父（重拜师门得来的、带本世身份的师徒关系）开放。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.slideTo === "partner") {
          if (rel.bond < cfg.master.slidePartnerGateBond) {
            hint(state, c.lifeNo, `师徒滑向道侣，要先有足够深的情谊：现 ${rel.bond}/${cfg.master.slidePartnerGateBond} 还差一截。`);
            await saveState(ctx, state); return toResponse(state);
          }
          rel.kind = "partner";
          // 第 40 批 U-268 对齐：滑动是终局抉择，落定时双轨消
          // 解（若本世身份曾开启亦师亦敌双轨）。
          delete rel.dualMaster; delete rel.dualEnemy;
          pushLog(state, c.lifeNo, "social", `💞 关系滑动：三世师徒、情愫暗生——你与${rel.name}的名分在这一世悄然滑动：师徒 → 道侣。旁人怎么看是旁人的事，这段因果，你们自己认了。（关系类型已变更，往后按道侣口径往来。）`);
        } else if (args.slideTo === "enemy") {
          if (rel.masterIdentity !== "rival" && rel.bond > 20) {
            hint(state, c.lifeNo, `你与${rel.name}情谊尚在（${rel.bond}）——无故反目，师门不容。这一滑只在两种情形下成立：师父本世是「命途仇敌」之姿，或你们的情谊已跌到 20 以下。`);
            await saveState(ctx, state); return toResponse(state);
          }
          rel.kind = "enemy";
          // 第 40 批 U-268 对齐：滑动落定即双轨消解——反目走
          // U-264 的一锤定音，仇怨沿用滑动前的情谊值（与第
          // 39 批原口径一致），双轨字段清除、不再并存。
          delete rel.dualMaster; delete rel.dualEnemy;
          pushLog(state, c.lifeNo, "social", `⚔️ 关系滑动：师徒反目——你与${rel.name}在这一世走到了对立面：师徒 → 仇敌（仇怨 ${rel.bond}）。前世的授业之恩与这一世的敌意并存，这正是轮回里最难解的一笔账。（关系类型已变更，往后按仇敌口径往来。）`);
        } else {
          hint(state, c.lifeNo, "要滑向哪里？道侣还是仇敌，得选一个。");
          await saveState(ctx, state); return toResponse(state);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-265 拜访避世高人 ----------
      if (args.kind === "secludedVisit") {
        const npcId = args.npcId ?? "";
        const def = secludedFor(npcId);
        const npc = npcById(npcId);
        if (!def || !npc) {
          hint(state, c.lifeNo, "这位不在避世高人之列。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.relations.some((r) => r.npcId === npcId)) {
          hint(state, c.lifeNo, `${npc.name}已经在你的故人名单里了——避世的门已经为你开过，不必再叩。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.deadNpcs ?? []).includes(npcId)) {
          hint(state, c.lifeNo, `${npc.name}这一世已经不在人世了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!secludedUnlocked(state, c, npcId)) {
          hint(state, c.lifeNo, `${npc.name}避世不出、无信物不可见——叩关的条件是：持有信物法宝，或前世之谜碎片集到 ${def.shardGate} 枚（现 ${state.mainline.shards} 枚）。机缘未到时，他（她）的名字都不会出现在你的结识名单里。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        addRelation(state, c, npcId, npc.kind, def.visitBond, `持信物/集碎片叩开避世之门，拜访${npc.name}（${npc.desc}）`);
        pushLog(state, c.lifeNo, "social", `🚪 叩关避世：机缘已到，你循着线索寻到${npc.name}的隐居处——他（她）避世多年，本不愿见人，看在信物与这段因果的份上，破例与你对坐了一炷香。${npc.name}入故人名单（情谊 ${def.visitBond}）。`);
        checkDeath(state, "拜访避世高人时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
