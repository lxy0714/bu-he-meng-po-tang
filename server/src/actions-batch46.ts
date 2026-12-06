// 轮回修仙跑团 — 第 46 批动作：斗法构筑——丹田拼图排布
// （U-339：按境界给格数、功法按品阶占格，装配决定流派）、
// 流派站位切换（U-334：剑克法/法克体/体克剑的克制环，切换
// 的代价在 resolveFight 兑现——下一场正加成减半）、招式卡
// 选定（U-336：境界解锁卡池）、经脉内功运行与疗伤（U-338：
// 越阶运行有概率留内伤，服回春丹或静养痊愈）、道友助战邀
// 约（U-335：按情谊档两段判定——概率出手、出手给战力加成，
// 成功落 pendingAssist 预约、下一场斗法生效）、通天塔爬塔
// （U-332：逐层守塔敌手、层奖励递进、失败不退层）。套装
// （U-330）与组合技（U-337）无独立动作：套装按丹田/法宝自
// 动计件（state.activeSetsOf），组合技在助战邀约成功时按
// 组合表自动配齐（本文件 assistInvite）。数值与文案全在
// 配置表 content/combat-build.json；结算钩子在 state 的
// combatBuildOf / resolveFight。柜台动作不耗行动点、不推进
// 月份（与第 43/44/45 批柜台同口径）；爬塔走 resolveFight
// 本身的斗法耗时。本文件新增随机仅助战邀约与越阶行功两
// 处、皆只读快照种子（世号 + NPC/内功 id + 累计月份），不
// 取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
COMBAT_BUILD, combatCardById, meridianById, npcById, techById, combatTowerFloorDef,
type EnemyDef,
} from "./data";
import {
SAVE_ID, dantianCapacityOf, dantianTechsOf, dantianUsedGridsOf, loadState, notePendingEventBlock, playerSchoolOf, pushLog, resolveFight, saveState, techGridsOf,
type GameState,
} from "./state";
import { TURN_COMBAT, turnTacticById } from "./content";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch46Actions = {

  combatBuild: defineAction({
    description: "斗法构筑（第 46 批）：dantianSet 装配/卸下丹田功法（U-339：格数按境界、占用按品阶，主修恒占丹田）；stanceSet 切换斗法流派站位（U-334：空串 = 随丹田自然流派，切换后下一场斗法正加成减半）；cardSet 选定招式卡（U-336：须境界已解锁）；meridianSet 运行/停运经脉内功（U-338：越阶运行按快照种子掷内伤）；meridianHeal 服回春丹疗内伤（U-338）；assistInvite 邀道友助战（U-335：情谊达档才肯应邀、按档掷是否出手，成功预约下一场斗法，组合道友在场时 U-337 组合技自动配齐）；towerClimb 挑战通天塔下一层（U-332：守层敌手与层奖励按层递进、点到为止不致死、失败不退层）；tacticSet 选定回合制斗法战术（第 67 批 U-341：turn-combat.json 五种战术，定每回合出招五行模式与段间调战术，下一场斗法起生效）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["dantianSet", "stanceSet", "cardSet", "meridianSet", "meridianHeal", "assistInvite", "towerClimb", "tacticSet"]),
      itemId: z.string().max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const cb = COMBAT_BUILD;

      // ---------- U-339 丹田装配 / 卸下 ----------
      if (args.kind === "dantianSet") {
        const tech = args.itemId ? techById(args.itemId) : undefined;
        if (!tech) { hint(state, c.lifeNo, "先选定一门功法——丹田里能装的，都是你本世已学到手的功法。"); await saveState(ctx, state); return toResponse(state); }
        const learned = c.techniqueId === tech.id || (c.techProgress != null && tech.id in c.techProgress);
        if (!learned) { hint(state, c.lifeNo, `《${tech.name}》你本世还没学到手——没参悟过的功法，装不进丹田。`); await saveState(ctx, state); return toResponse(state); }
        const list = [...dantianTechsOf(c)];
        if (c.techniqueId && !list.includes(c.techniqueId)) list.unshift(c.techniqueId);
        const idx = list.indexOf(tech.id);
        if (idx >= 0) {
          if (tech.id === c.techniqueId) { hint(state, c.lifeNo, `《${tech.name}》是你正在主修的功法，恒占丹田一席——要换主修，先去学别的功法顶上。`); await saveState(ctx, state); return toResponse(state); }
          list.splice(idx, 1);
          c.dantianTechs = list;
          pushLog(state, c.lifeNo, "cultivate", `🧩 丹田排布：将《${tech.name}》自丹田卸下（现占 ${dantianUsedGridsOf(c)}/${dantianCapacityOf(c)} 格）。丹田里的功法组合决定你的斗法流派与套装件数，卸了这一门，流派可能就变了。`);
        } else {
          const used = list.reduce((sum, id) => sum + techGridsOf(id), 0);
          if (used + techGridsOf(tech.id) > dantianCapacityOf(c)) { hint(state, c.lifeNo, `丹田格数不够：《${tech.name}》占 ${techGridsOf(tech.id)} 格，现已用 ${used}/${dantianCapacityOf(c)} 格——先卸下一门，或等境界提升、丹田扩容。`); await saveState(ctx, state); return toResponse(state); }
          list.push(tech.id);
          c.dantianTechs = list;
          pushLog(state, c.lifeNo, "cultivate", `🧩 丹田排布：将《${tech.name}》装入丹田（现占 ${dantianUsedGridsOf(c)}/${dantianCapacityOf(c)} 格，现行流派：${playerSchoolOf(c) ?? "无"}派）。格内功法的组合决定斗法流派（U-334 克制查表）与套装件数（U-330）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-334 流派站位切换 ----------
      if (args.kind === "stanceSet") {
        const school = args.itemId ?? "";
        if (school !== "" && !["剑", "法", "体"].includes(school)) { hint(state, c.lifeNo, "流派只有剑、法、体三派（或随丹田自然流派）。"); await saveState(ctx, state); return toResponse(state); }
        const natural = playerSchoolOf(c);
        const current = c.stanceSchool ? c.stanceSchool : natural;
        const target = school === "" ? natural : school;
        if (target === current) { hint(state, c.lifeNo, `你眼下就是${current ? `「${current}」派站位` : "无流派"}，不用切换。`); await saveState(ctx, state); return toResponse(state); }
        c.stanceSchool = school;
        c.stanceSwitchPending = true;
        const beats = target ? cb.schools.beats[target] : undefined;
        pushLog(state, c.lifeNo, "fight", `🔀 流派切换：斗法站位改为${target ? `「${target}」派` : "随丹田自然流派"}${beats ? `——${target}克${beats}、被${Object.keys(cb.schools.beats).find((k) => cb.schools.beats[k] === target) ?? ""}所克` : ""}。临时换派、招式未纯：下一场斗法的正加成减半（切换的代价，只罚首战）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- 第 67 批 U-341 回合制战术选定 ----------
      if (args.kind === "tacticSet") {
        const t = args.itemId ? turnTacticById(args.itemId) : undefined;
        if (!t) { hint(state, c.lifeNo, "先选定一种战术——五行轮转/力压千钧/体修近身/御宝/御兽五种，定你回合制斗法每回合的出招五行与段间调战术。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.fightTacticId ?? "cycle") === t.id) { hint(state, c.lifeNo, `你眼下用的就是「${t.name}」战术，不用重选。`); await saveState(ctx, state); return toResponse(state); }
        c.fightTacticId = t.id;
        pushLog(state, c.lifeNo, "fight", `🌀 战术定盘：回合制斗法战术改为「${t.name}」——${t.desc}（下一场斗法起生效；每回合耗灵力 ${TURN_COMBAT.rounds.mpCostPerRound}、先赢 ${TURN_COMBAT.rounds.roundsToWin} 回合或打空对方势池者胜。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-336 招式卡选定 ----------
      if (args.kind === "cardSet") {
        const card = args.itemId ? combatCardById(args.itemId) : undefined;
        if (!card) { hint(state, c.lifeNo, "先选定一张招式卡——卡池按境界解锁，突破到新境界就有新招式入池。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < card.unlockRealmIdx) { hint(state, c.lifeNo, `「${card.name}」是更高境界的招式——你境界未到，卡池还没解锁到这一张。`); await saveState(ctx, state); return toResponse(state); }
        c.activeCardId = card.id;
        pushLog(state, c.lifeNo, "fight", `🃏 招式定盘：斗法招式选定「${card.name}」——${card.desc}（招式卡每场斗法自动生效，想换招随时来换。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-338 经脉内功运行 / 停运 ----------
      if (args.kind === "meridianSet") {
        const id = args.itemId ?? "";
        if (id === "") {
          if (!c.meridianId) { hint(state, c.lifeNo, "你眼下没有运行任何经脉内功。"); await saveState(ctx, state); return toResponse(state); }
          const old = meridianById(c.meridianId);
          c.meridianId = "";
          pushLog(state, c.lifeNo, "cultivate", `🧘 停运内功：「${old?.name ?? "内功"}」周天收束、归于丹田——斗法不再有经脉增益（内伤若在，仍须静养或服丹才愈）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const m = meridianById(id);
        if (!m) { hint(state, c.lifeNo, "先选定一条经脉内功。"); await saveState(ctx, state); return toResponse(state); }
        c.meridianId = m.id;
        if (m.reqRealmIdx > c.realmIdx) {
          const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `meridian-risk:${m.id}`, c.totalMonths));
          if (rng.chance(cb.meridianRisk.injuryChancePct / 100)) {
            c.innerInjuryUntil = c.totalMonths + cb.meridianRisk.injuryMonths;
            pushLog(state, c.lifeNo, "cultivate", `🩸 越阶行功出事了：以你现在的境界强行运行「${m.name}」，真气逆冲经脉——落下内伤隐疾，${cb.meridianRisk.injuryMonths} 个月内斗法判定 −${cb.meridianRisk.injuryPenalty}、经脉增益也不生效。服一枚回春丹可当场疗愈，或停运静养等它自愈。`);
          } else {
            pushLog(state, c.lifeNo, "cultivate", `🧘 越阶行功：「${m.name}」本是更高境界的内功，你勉力运转、险象环生，好在没伤着经脉——斗法判定 +${m.bonus}。只是下次换功重运，仍有 ${cb.meridianRisk.injuryChancePct}% 的概率留下内伤。`);
          }
        } else {
          pushLog(state, c.lifeNo, "cultivate", `🧘 经脉运行：「${m.name}」周天运转起来——斗法判定 +${m.bonus}（运行期间一直生效，换功或停运为止）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-338 内伤疗愈（回春丹） ----------
      if (args.kind === "meridianHeal") {
        if ((c.innerInjuryUntil ?? 0) <= c.totalMonths) { hint(state, c.lifeNo, "你经脉无伤，不必服丹疗伤。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.pills?.heal ?? 0) < 1) { hint(state, c.lifeNo, "丹药囊里没有回春丹——疗伤要么等内伤静养自愈，要么先去备一枚回春丹。"); await saveState(ctx, state); return toResponse(state); }
        c.pills.heal -= 1;
        c.innerInjuryUntil = 0;
        pushLog(state, c.lifeNo, "cultivate", `💊 服丹疗伤：一枚回春丹化开药力、温养经脉——内伤隐疾当场痊愈（回春丹余 ${c.pills.heal}）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-335 道友助战邀约（+ U-337 组合技配齐） ----------
      if (args.kind === "assistInvite") {
        const rel = c.relations.find((r) => r.npcId === args.itemId);
        if (!rel || rel.kind === "enemy") { hint(state, c.lifeNo, "先选定一位道友——仇敌可不会来给你助战。"); await saveState(ctx, state); return toResponse(state); }
        if (c.pendingAssist) { hint(state, c.lifeNo, `${c.pendingAssist.name}已应下助战之约（下一场斗法生效）——先打完这一场，再邀别人。`); await saveState(ctx, state); return toResponse(state); }
        if ((rel.inviteAssistUntil ?? 0) > c.totalMonths) { hint(state, c.lifeNo, `${rel.name}刚替你出过手，正在调息（还需 ${Math.max(0, (rel.inviteAssistUntil ?? 0) - c.totalMonths)} 个月）——换位道友邀邀看。`); await saveState(ctx, state); return toResponse(state); }
        let tier: { minBond: number; chancePct: number; powerPct: number } | undefined;
        for (const t of cb.assist.tiers) if (rel.bond >= t.minBond) tier = t;
        if (!tier) { hint(state, c.lifeNo, `你与${rel.name}的情谊还浅（${rel.bond}）——助战是把命搭一半的事，情谊至少 ${cb.assist.tiers[0]?.minBond ?? 30} 人家才肯应邀。先多往来，把情谊处上去。`); await saveState(ctx, state); return toResponse(state); }
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `assist-invite:${rel.npcId}`, c.totalMonths));
        if (!rng.chance(tier.chancePct / 100)) {
          rel.bond = Math.max(0, rel.bond - cb.assist.failBondLoss);
          pushLog(state, c.lifeNo, "social", `🤝 助战落空：你开口邀${rel.name}助战，对方婉言推说手头有事（情谊 ${rel.bond + cb.assist.failBondLoss} 档本有 ${tier.chancePct}% 的概率应邀）——被当面回绝，面上无光，情谊微降至 ${rel.bond}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const realm = npcById(rel.npcId)?.realm ?? 0;
        const power = cb.assist.powerBase + realm * cb.assist.powerPerRealm;
        const bonus = Math.min(cb.assist.bonusCap, Math.floor(power * tier.powerPct / 100));
        let combo: { name: string; bonus: number; skillName: string; skillStones: number } | undefined;
        for (const comboDef of cb.combos) {
          if (!comboDef.npcIds.includes(rel.npcId)) continue;
          const otherId = comboDef.npcIds.find((id) => id !== rel.npcId);
          const other = otherId ? c.relations.find((r) => r.npcId === otherId) : undefined;
          if (other && other.bond >= comboDef.minBond) { combo = { name: comboDef.name, bonus: comboDef.bonus, skillName: comboDef.skillName, skillStones: comboDef.skillStones }; break; }
        }
        c.pendingAssist = { npcId: rel.npcId, name: rel.name, bonus, ...(combo ? { comboName: combo.name, comboBonus: combo.bonus, comboSkillName: combo.skillName, comboStones: combo.skillStones } : {}) };
        rel.inviteAssistUntil = c.totalMonths + cb.assist.cooldownMonths;
        pushLog(state, c.lifeNo, "social", `🤝 道友应邀：${rel.name}一口应下——下一场斗法他（她）会出手助战，判定 +${bonus}（其战力按境界折 ${tier.powerPct}%、封顶 ${cb.assist.bonusCap}）。${combo ? `✨ 组合技配齐：${rel.name}与组合道友的情谊都够，「${combo.name}」的组合技「${combo.skillName}」也将在那场斗法一并施展（判定另 +${combo.bonus}、胜再夺灵石 +${combo.skillStones}）。` : ""}助战后他（她）需调息 ${cb.assist.cooldownMonths} 个月。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-332 通天塔爬塔 ----------
      if (args.kind === "towerClimb") {
        const floor = (c.towerFloor ?? 0) + 1;
        const def = combatTowerFloorDef(floor);
        const enemy: EnemyDef = { id: "tower_guard", name: def.name, desc: "通天塔守层者", tier: def.tier, might: def.might, locations: [] };
        pushLog(state, c.lifeNo, "fight", `🗼 通天塔第 ${floor} 层：守层者「${def.name}」拦路——塔中斗法点到为止，败了也只是退回第 ${c.towerFloor ?? 0} 层已通关处，不伤性命。`);
        resolveFight(state, c, enemy, undefined, { nonLethal: true });
        if (c.lastRoll?.success) {
          c.towerFloor = floor;
          c.stones += def.stones;
          pushLog(state, c.lifeNo, "fight", `🗼 登塔功成：通天塔第 ${floor} 层已通关——层奖励灵石 +${def.stones}（塔奖与斗法缴获分开结算）。下一层守层者更强（层数越高、敌手与奖励越高），随时可再来登塔。`);
        } else {
          pushLog(state, c.lifeNo, "fight", `🗼 登塔未成：这一层没打过去，你退回已通关的第 ${c.towerFloor ?? 0} 层——塔层进度不倒退，养好状态再来。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
