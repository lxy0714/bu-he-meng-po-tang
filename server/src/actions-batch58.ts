// 轮回修仙跑团 — 第 58 批动作：血脉与传承——血脉子嗣诞育
// （U-030 的在世一面：与道侣育子嗣入跨世血脉名册）、传人
// 接力承领（U-106：下一世寻到传人后逐项承领功法/技艺/人
// 脉三张快照）、结算继承选路（U-030 血脉投胎 / U-015 宗门
// 成员继承 / U-016 弟子继承家业，三路互斥、结算期点选，
// 降生落定在 actions-life 的 reincarnate）。U-245 延续校验
// 与 U-036 断绝判定在 buildReincarnation 落定。数值与文案
// 全在配置表 content/bloodline.json；本批新增随机（子嗣姓
// 名/资质/特长）全走只读快照种子（存档 id + 世号 + 键 +
// 累计月份 + 本世已诞子嗣数），不取全局 rngSeq、不挤动既
// 有序列。在世动作耗行动点/月数走既有通道（social 键）；
// 结算动作不耗行动点、不推进月份。

import { defineAction, z } from "@hatch/space-sdk";
import {
  BLOODLINE, NAME_POOL, SECT_ESTATE, discipleAptitudeById, techById,
} from "./data";
import {
  advanceActionMonths, addRelation, bloodlineBornInLife, bloodlineHeirOf, checkDeath, heirCandidateOf,
  loadState, notePendingEventBlock, pushLog, recordTechniqueLearned, saveState, spendActionPoints,
  techProgressOf, SAVE_ID,
  type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch58Actions = {

  bloodline: defineAction({
    description: "血脉子嗣（第 58 批 U-030）：beget 与道侣育下子嗣——须有情谊达标的道侣在世、本世子嗣未满上限、灵石足够；子嗣入跨世血脉名册（姓名/资质/特长以只读快照种子掷定），谱系自此开启，轮回后可循血脉投胎回自家门庭（U-030）、每世有子嗣诞生即记延续（U-245）。",
    request: z.object({
      kind: z.enum(["beget"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!state.bloodline) state.bloodline = { active: false, broken: false, brokenLife: 0, continuations: 0, descendants: [] };
      const bl = state.bloodline;
      const cfg = BLOODLINE.descendant;

      if (args.kind === "beget") {
        const partner = c.relations.filter((r) => r.kind === "partner").sort((a, b) => b.bond - a.bond)[0];
        if (!partner) { hint(state, c.lifeNo, "延续血脉须先有一位道侣——两个人的香火，才续得下去。先去结识一位道侣、把情谊处深了再说。"); await saveState(ctx, state); return toResponse(state); }
        if (partner.bond < cfg.partnerBondMin) { hint(state, c.lifeNo, `与道侣「${partner.name}」的情谊还浅（${partner.bond} < ${cfg.partnerBondMin}）——子嗣之事，须得两心相契、情谊够深时才谈得上。`); await saveState(ctx, state); return toResponse(state); }
        const bornThisLife = bloodlineBornInLife(state, c.lifeNo);
        if (bornThisLife >= cfg.maxPerLife) { hint(state, c.lifeNo, `这一世已育有 ${bornThisLife} 名子嗣（每世上限 ${cfg.maxPerLife}）——儿女绕膝已是福分，血脉之事，下一世再续。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cfg.costStones) { hint(state, c.lifeNo, `养育子嗣要备下 ${cfg.costStones} 灵石的家底（现 ${c.stones}）——总不能让孩子生下来就喝西北风。`); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= cfg.costStones;
        // 子嗣的姓名/资质/特长以只读快照种子掷定（同存档同
        // 世同胎次必同结果），不取全局 rngSeq。
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `bloodline-beget:${bornThisLife}`, c.totalMonths));
        const name = rng.item(NAME_POOL);
        const apts = SECT_ESTATE.disciples.aptitudes;
        const totalWeight = apts.reduce((s, a) => s + a.weight, 0);
        let roll = rng.next() * totalWeight;
        let aptitude = apts[apts.length - 1]!;
        for (const a of apts) { roll -= a.weight; if (roll <= 0) { aptitude = a; break; } }
        const specialty = rng.item(cfg.specialties);
        // 代数口径：本世角色在谱中为第 G 代（血脉降生落定；
        // 随机出身开谱时本人即始祖 1 代），子嗣恒为 G+1 代。
        const myGeneration = c.bloodlineGeneration && c.bloodlineGeneration > 0 ? c.bloodlineGeneration : 1;
        const childGeneration = myGeneration + 1;
        const child = {
          id: `bl-${c.lifeNo}-${bornThisLife + 1}`,
          name, bornLife: c.lifeNo, generation: childGeneration,
          aptitudeId: aptitude.id, specialty,
        };
        const reopened = bl.broken;
        if (bl.broken) { bl.broken = false; bl.brokenLife = 0; }
        bl.active = true;
        bl.descendants.push(child);
        advanceActionMonths(state, "social");
        pushLog(state, c.lifeNo, "social", `🧬 血脉新丁：你与道侣「${partner.name}」育下一名子嗣——「${name}」（第 ${childGeneration} 代，资质「${discipleAptitudeById(aptitude.id)?.name ?? aptitude.id}」、特长${specialty}），已记入血脉名册（灵石 −${cfg.costStones}）。${reopened ? "断了的谱，又另开了一页——这是新的一谱了。" : "这一谱的香火，自他/她起往下续。"}日后你若陨落，轮回时可循血脉投胎、回到自家后人身上（结算页「继承之路」）；子嗣在世 ${cfg.spanLives} 世，记得代代添丁，香火才不断（U-245/U-036）。`);
        checkDeath(state, "操持家事时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),

  heirRelay: defineAction({
    description: "传人接力承领（第 58 批 U-106）：claimTechnique 逐门承领传人保管的功法进度（快照原样、不打折，被叛出冻结的功法不可承领）；claimCraft 一次性承领技艺手感（各门取本世与快照的较高值）；claimContacts 一次性承领人脉（快照中的故人按原情谊重新结识/加深）。须有传人接力账在册；每项承领耗一次社交行动。",
    request: z.object({
      kind: z.enum(["claimTechnique", "claimCraft", "claimContacts"]),
      techniqueId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      const relay = state.heirRelay;
      if (!relay) { hint(state, c.lifeNo, "没有传人接力账在册——上一世若有亲传徒弟或门下弟子接棒，结算时会在此立账。"); await saveState(ctx, state); return toResponse(state); }

      if (args.kind === "claimTechnique") {
        const snap = relay.techniques.find((t) => t.id === args.techniqueId);
        if (!snap) { hint(state, c.lifeNo, "接力账上没有这门功法——能承领的都在「血脉传承」面板里列着。"); await saveState(ctx, state); return toResponse(state); }
        if (relay.claimedTechs.includes(snap.id)) { hint(state, c.lifeNo, `《${techById(snap.id)?.name ?? snap.id}》已经承领过了——传人保管的那一份，已经交到你手里。`); await saveState(ctx, state); return toResponse(state); }
        if ((c.sectFrozenTechs ?? []).includes(snap.id)) { hint(state, c.lifeNo, `《${techById(snap.id)?.name ?? snap.id}》正被宗门冻结着（叛出/被逐的封印未解）——先解了封印，才谈得上承领。`); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        recordTechniqueLearned(state, c, snap.id);
        const cur = techProgressOf(c, snap.id);
        if (!c.techProgress) c.techProgress = {};
        c.techProgress[snap.id] = {
          points: Math.max(cur.points, snap.points),
          mastered: cur.mastered || snap.mastered,
          ...(cur.relearned ? { relearned: true } : {}),
          ...(cur.relearnImprint !== undefined ? { relearnImprint: cur.relearnImprint } : {}),
        };
        relay.claimedTechs.push(snap.id);
        advanceActionMonths(state, "social");
        pushLog(state, c.lifeNo, "social", `🕯️ 传人接力 · 承功法：你寻到了${relay.heirName}——前世的${relay.fromLife === c.lifeNo ? "师徒" : "衣钵传人"}把保管的《${techById(snap.id)?.name ?? snap.id}》原样交还：进度 ${snap.points} 点${snap.mastered ? "、已臻精通" : ""}，一分不打折（死亡不是清零，是换代接力）。`);
        checkDeath(state, "寻访传人时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "claimCraft") {
        if (relay.craftClaimed) { hint(state, c.lifeNo, "技艺手感已经承领过了——传人的那双手教给你的，已经长在你手上了。"); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        if (!c.craftUses) c.craftUses = {};
        const parts: string[] = [];
        for (const [kind, n] of Object.entries(relay.craftUses)) {
          if (n > (c.craftUses[kind] ?? 0)) { c.craftUses[kind] = n; parts.push(kind); }
        }
        relay.craftClaimed = true;
        advanceActionMonths(state, "social");
        pushLog(state, c.lifeNo, "social", `🕯️ 传人接力 · 承技艺：${relay.heirName}把前世的手艺一样样演示给你看——${parts.length > 0 ? `${parts.length} 门技艺的手感按前世的实操次数原样接上（取较高值、不打折）` : "你这一世的手感已不输前世，快照原样封存作罢"}。手艺这东西，断代最可惜。`);
        checkDeath(state, "寻访传人时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "claimContacts") {
        if (relay.contactsClaimed) { hint(state, c.lifeNo, "人脉已经承领过了——故人们都已重新认下你这位「故人之徒」。"); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        let renewed = 0;
        for (const snap of relay.contacts) {
          const existing = c.relations.find((r) => r.npcId === snap.npcId);
          if (existing) {
            if (snap.bond > existing.bond) { existing.bond = snap.bond; renewed++; }
          } else {
            addRelation(state, c, snap.npcId, snap.kind as "friend", snap.bond, `前世传人${relay.heirName}引见：这是先师的故人，情谊按前世原样续上`);
            renewed++;
          }
        }
        relay.contactsClaimed = true;
        advanceActionMonths(state, "social");
        pushLog(state, c.lifeNo, "social", `🕯️ 传人接力 · 承人脉：${relay.heirName}带着你逐一拜访前世的故人——${renewed} 段情谊按前世的原样续上了（不打折）：人走茶不凉，靠的就是有人替你把线牵着。`);
        checkDeath(state, "寻访传人时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),

  inheritChoice: defineAction({
    description: "结算继承选路（第 58 批）：mode=bloodline 血脉投胎（U-030：下一世顶长嗣之名降生、继承谱系代数与配置继承面）、sect 宗门成员继承（U-015：顶门下首徒/亲传徒弟之名、宗门位阶/贡献/自建门派/门下弟子与建设不断代）、estate 弟子继承家业（U-016：仅寿终坐化且有弟子时，遗留灵石与家族声望全数转移、不打折）、none 取消选定回随机出身。再点同一路为取消；三路互斥。仅轮回结算期可用；状态不合时只记提示。",
    request: z.object({
      mode: z.enum(["bloodline", "sect", "estate", "none"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }

      if (args.mode === "none" || re.inheritMode === args.mode) {
        re.inheritMode = "";
        pushLog(state, c.lifeNo, "birth", "🎲 继承之路 · 改主意：你收回了继承的念头——下一世还是照常随机出身，投胎去哪儿，听天由命。");
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.mode === "bloodline") {
        const heir = state.bloodline && !state.bloodline.broken ? bloodlineHeirOf(state) : null;
        if (!heir) { hint(state, c.lifeNo, "血脉名册上没有在世的后人——这一路走不通（先在世间与道侣育下子嗣、把谱续上）。"); await saveState(ctx, state); return toResponse(state); }
        re.inheritMode = "bloodline";
        pushLog(state, c.lifeNo, "birth", `🧬 继承之路 · 血脉投胎：你选了回到自家后人身上——下一世，你将是第 ${heir.generation} 代的「${heir.name}」（资质${discipleAptitudeById(heir.aptitudeId)?.name ?? heir.aptitudeId}、特长${heir.specialty}）：名字与谱系代数都按他/她落定，家族的产业与声望也有一份随你降生（继承面见血脉传承表）。随机出身的大门还开着——改主意趁现在。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.mode === "sect") {
        const cand = heirCandidateOf(c);
        if (!cand || !(c.sectRankId || c.ownSect || (c.disciples?.length ?? 0) > 0)) { hint(state, c.lifeNo, "这一世没有可继承的宗门身份与门下成员——宗门成员继承走不通（先拜入宗门或立派收徒）。"); await saveState(ctx, state); return toResponse(state); }
        re.inheritMode = "sect";
        pushLog(state, c.lifeNo, "birth", `🏯 继承之路 · 宗门成员继承：你选了以${cand.source}「${cand.name}」的身份继续——下一世顶他的名，宗门的位阶、贡献、自建门派与门下众人、未竟的委托都不断代，原样交到「你」手里（身份换人、香火不断）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.mode === "estate") {
        const cand = heirCandidateOf(c);
        if (!cand || !re.estateHeirName) { hint(state, c.lifeNo, "弟子继承家业只在寿终坐化、且有弟子在世时开放——这一世的死法或门下光景，都不合这条路。"); await saveState(ctx, state); return toResponse(state); }
        re.inheritMode = "estate";
        pushLog(state, c.lifeNo, "birth", `🏠 继承之路 · 弟子继承家业：你选了让${cand.source}「${cand.name}」继承全部家业——下一世顶他的名，这一世剩下的灵石（${c.stones}）与家族声望全数转移、一分不打折（庄园本就跨世长存、不在此列）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
