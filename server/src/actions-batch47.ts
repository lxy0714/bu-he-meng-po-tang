// 轮回修仙跑团 — 第 47 批动作：斗法进阶——Boss 分层挑战
// （U-343：个人/多人/跨服三层，境界门槛 + 挑战冷却 + 奖励
// 梯度，多人层须先有 U-335 道友助战预约、跨服层为明示的模
// 拟强敌）、双流派技能组合配招（U-345：剑/道两系技能位内
// 自由组合）、六属性配点（U-346：总点数按境界、合计须用
// 满）、流派卡组组牌（U-348：主流派 + 辅助派，固定牌组）、
// 法宝/符文/神通出战搭配（U-350：换搭配的代价在 resolve-
// Fight 兑现——下一场正加成减半）、器灵唤醒与器魂淬炼
// （U-351：唤醒走 d150 只读快照种子判定、淬炼耗矿石灵石
// 逐级加固定修正）。U-344 法宝固有词条与 U-349 渡劫化身无
// 独立动作：词条在 state.combatBuildOf 按持有法宝自动定流
// 派，渡劫化身由 U-415 渡劫仪式既有链呈现（本批核验销账）。
// 数值与文案全在配置表 content/combat-build.json；结算钩子
// 在 state 的 combatBuildOf / resolveFight。柜台动作不耗行
// 动点、不推进月份（与第 43~46 批柜台同口径）；Boss 挑战
// 走 resolveFight 本身的斗法耗时。本文件新增随机仅器灵唤
// 醒一处、为只读快照种子（世号 + 法宝 id + 累计月份），不
// 取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
COMBAT_BUILD, FORGE, bossTierById, dualSkillById, dualSkillSlotsOf, sixAttrPointsOf, deckMainById, deckAuxById, runeById, shentongById,
type EnemyDef,
} from "./data";
import {
SAVE_ID, loadState, notePendingEventBlock, pushLog, resolveFight, saveState,
type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch47Actions = {

  combatAdvance: defineAction({
    description: "斗法进阶（第 47 批）：bossChallenge 挑战分层 Boss（U-343：personal 个人 / multi 多人（须先邀道友助战预约）/ cross 跨服模拟，境界门槛与挑战冷却按层、奖励按层梯度）；dualSet 配招双流派技能（U-345：剑/道两系技能位内点选/撤下）；sixSet 六属性配点（U-346：alloc 六属性点数、合计须等于境界总点数，空对象 = 撤下配点）；deckSet 组流派卡组（U-348：itemId 为 main:<主流派 id> 或 aux:<辅助派 id>，空串 = 散组）；loadoutSet 换出战搭配（U-350：itemId 为 rune:<符文 id> 或 shen:<神通 id>，换搭配后下一场斗法正加成减半）；spiritAwaken 唤醒本命法宝器灵（U-351：耗灵石 + d150 判定）；spiritTemper 淬炼器魂（U-351：耗矿石与灵石逐级提升）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["bossChallenge", "dualSet", "sixSet", "deckSet", "loadoutSet", "spiritAwaken", "spiritTemper"]),
      itemId: z.string().max(40).optional(),
      alloc: z.record(z.string(), z.number().int().min(0).max(200)).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const cb = COMBAT_BUILD;

      // ---------- U-343 Boss 分层挑战 ----------
      if (args.kind === "bossChallenge") {
        const tier = args.itemId ? bossTierById(args.itemId) : undefined;
        if (!tier) { hint(state, c.lifeNo, "先选定一层 Boss——个人、多人、跨服三层，门槛与奖励各不相同。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < tier.reqRealmIdx) { hint(state, c.lifeNo, `「${tier.name}」的门槛在更高境界——你境界未到，它还不把你放在眼里。`); await saveState(ctx, state); return toResponse(state); }
        const readyAt = c.bossReadyAt?.[tier.id] ?? 0;
        if (readyAt > c.totalMonths) { hint(state, c.lifeNo, `「${tier.name}」刚被惊动过，正在休整（还需 ${readyAt - c.totalMonths} 个月才肯再战）——挑战冷却中。`); await saveState(ctx, state); return toResponse(state); }
        if (tier.needsAssist && !c.pendingAssist) { hint(state, c.lifeNo, `「${tier.name}」是多人 Boss——先去斗法构筑里邀一位道友助战（情谊达档应邀、预约在身），结伴才打得动。`); await saveState(ctx, state); return toResponse(state); }
        if (!c.bossReadyAt) c.bossReadyAt = {};
        c.bossReadyAt[tier.id] = c.totalMonths + tier.cooldownMonths;
        const enemy: EnemyDef = {
          id: `boss_${tier.id}`, name: tier.name, desc: tier.desc,
          tier: Math.min(9, c.realmIdx + tier.tierAdd), might: tier.mightBase + c.realmIdx * tier.mightPerRealm, locations: [],
        };
        if (tier.id === "cross") pushLog(state, c.lifeNo, "fight", `🌌 跨服 Boss 现身：所谓「跨服」，在单人跑团里是以你的境界为镜、模拟出的绝世强敌——对手是模拟的，奖励是真的。`);
        pushLog(state, c.lifeNo, "fight", `👹 挑战 Boss：「${tier.name}」——${tier.desc}。这一战按斗法之规结算（层奖励与斗法缴获分开记账），战后此层冷却 ${tier.cooldownMonths} 个月。`);
        resolveFight(state, c, enemy);
        if (c.lastRoll?.success) {
          c.stones += tier.rewardStones;
          c.cultivation += tier.rewardCult;
          pushLog(state, c.lifeNo, "fight", `🏆 Boss 讨伐功成：「${tier.name}」败退——层级奖励灵石 +${tier.rewardStones}、修为 +${tier.rewardCult}（按层梯度发放，与斗法缴获分开结算）。`);
        } else {
          pushLog(state, c.lifeNo, "fight", `👹 Boss 讨伐未成：「${tier.name}」还立在那里——层级奖励无从谈起，养好状态、冷却过后再来。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-345 双流派技能配招 ----------
      if (args.kind === "dualSet") {
        const skill = args.itemId ? dualSkillById(args.itemId) : undefined;
        if (!skill) { hint(state, c.lifeNo, "先选定一招——剑系主攻、道系辅助，两系技能都在配招盘上。"); await saveState(ctx, state); return toResponse(state); }
        const list = [...(c.dualSkillIds ?? [])];
        const idx = list.indexOf(skill.id);
        if (idx >= 0) {
          list.splice(idx, 1);
          c.dualSkillIds = list;
          pushLog(state, c.lifeNo, "fight", `🎼 配招撤下：「${skill.name}」自出战序列撤下（现配 ${list.length}/${dualSkillSlotsOf(c.realmIdx)} 招）。斗法时配招按序列依次触发、加成汇总入判定。`);
        } else {
          const slots = dualSkillSlotsOf(c.realmIdx);
          if (list.length >= slots) { hint(state, c.lifeNo, `技能位已满（${slots} 位，按境界给位）——先撤下一招，或等境界提升、技能位增多。`); await saveState(ctx, state); return toResponse(state); }
          list.push(skill.id);
          c.dualSkillIds = list;
          const schools = new Set(list.map((id) => dualSkillById(id)?.school));
          pushLog(state, c.lifeNo, "fight", `🎼 配招入列：「${skill.name}」（${skill.school}系，判定 +${skill.bonus}）排入出战序列第 ${list.length} 位（现配 ${list.length}/${slots} 招）${schools.size >= 2 ? `——剑道兼备，组合协同 +${cb.dualSkills.synergyBonus} 已生效` : ""}。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-346 六属性配点 ----------
      if (args.kind === "sixSet") {
        const alloc = args.alloc ?? {};
        const total = cb.sixAttrs.attrs.reduce((sum, a) => sum + (alloc[a.id] ?? 0), 0);
        if (total === 0) {
          c.sixAlloc = {};
          pushLog(state, c.lifeNo, "fight", `🧮 六属性配点撤下：点数尽数收回、不再成型——斗法回到未配点的结算。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const points = sixAttrPointsOf(c.realmIdx);
        if (total !== points) { hint(state, c.lifeNo, `配点须恰好用满：你现在境界共有 ${points} 点可配，已配 ${total} 点——一点加在此处就不能加在彼处，多一点少一点都不成型。`); await saveState(ctx, state); return toResponse(state); }
        const clean: Record<string, number> = {};
        for (const a of cb.sixAttrs.attrs) clean[a.id] = alloc[a.id] ?? 0;
        c.sixAlloc = clean;
        const text = cb.sixAttrs.attrs.map((a) => `${a.name} ${clean[a.id] ?? 0}`).join(" · ");
        pushLog(state, c.lifeNo, "fight", `🧮 六属性配点成型：${text}（共 ${points} 点）——攻/神/体折判定、防折败北减伤、速折缴获灵石、灵折获胜修为，四面各有其份，没有白点的属性。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-348 流派即卡组 ----------
      if (args.kind === "deckSet") {
        const raw = args.itemId ?? "";
        if (raw === "") {
          c.deckMain = "";
          c.deckAux = "";
          pushLog(state, c.lifeNo, "fight", `🂡 卡组散组：牌组拆散收起——斗法回到流派/丹田的既有结算。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const [slot, id] = raw.split(":");
        if (slot === "main") {
          const main = id ? deckMainById(id) : undefined;
          if (!main) { hint(state, c.lifeNo, "主流派只有剑修、法修、魔修三家——先选定一家作主流派。"); await saveState(ctx, state); return toResponse(state); }
          c.deckMain = main.id;
          pushLog(state, c.lifeNo, "fight", `🂡 卡组主流派定为「${main.name}」：${cb.decks.mainCards} 张主卡成组（${main.cards.map((cd) => cd.name).join("、")}），开战抽 ${cb.decks.drawCount} 张依次结算；主流派克制自成一环——${main.name}克${main.beats}、被${main.losesTo}所克。${c.deckAux ? "" : "再选一个辅助派（炼丹/炼器/行商/悟道），牌组才算齐整。"}`);
        } else if (slot === "aux") {
          const aux = id ? deckAuxById(id) : undefined;
          if (!aux) { hint(state, c.lifeNo, "辅助派只有炼丹、炼器、行商、悟道四家——先选定一家作辅助派。"); await saveState(ctx, state); return toResponse(state); }
          c.deckAux = aux.id;
          pushLog(state, c.lifeNo, "fight", `🂡 卡组辅助派定为「${aux.name}」：${cb.decks.auxCards} 张辅卡入组（全组 ${cb.decks.mainCards + cb.decks.auxCards} 张、辅卡占比 ${cb.decks.auxCards}/${cb.decks.mainCards + cb.decks.auxCards} 不过半）——${aux.desc}。`);
        } else {
          hint(state, c.lifeNo, "组牌要分主辅：先定主流派，再配辅助派。");
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-350 法宝/符文/神通出战搭配 ----------
      if (args.kind === "loadoutSet") {
        const raw = args.itemId ?? "";
        const [slot, id] = raw.split(":");
        const changed = () => {
          if (!c.loadoutSwitchPending) c.loadoutSwitchPending = true;
        };
        if (slot === "rune") {
          const rune = id ? runeById(id) : undefined;
          if (!rune) { hint(state, c.lifeNo, "先选定一枚符文——出战搭配是法宝一、符文一、神通一，各限一件。"); await saveState(ctx, state); return toResponse(state); }
          if (c.loadoutRuneId === rune.id) { hint(state, c.lifeNo, `符文已经是「${rune.name}」了，不用重换。`); await saveState(ctx, state); return toResponse(state); }
          c.loadoutRuneId = rune.id;
          changed();
          pushLog(state, c.lifeNo, "fight", `🧰 出战搭配换符文：「${rune.name}」——${rune.desc}。换搭配要耗一次行动的工夫：下一场斗法正加成减半（新搭配尚未磨合），之后恢复。`);
        } else if (slot === "shen") {
          const shen = id ? shentongById(id) : undefined;
          if (!shen) { hint(state, c.lifeNo, "先选定一门神通——出战搭配是法宝一、符文一、神通一，各限一件。"); await saveState(ctx, state); return toResponse(state); }
          if (c.loadoutShenId === shen.id) { hint(state, c.lifeNo, `神通已经是「${shen.name}」了，不用重换。`); await saveState(ctx, state); return toResponse(state); }
          c.loadoutShenId = shen.id;
          changed();
          pushLog(state, c.lifeNo, "fight", `🧰 出战搭配换神通：「${shen.name}」——${shen.desc}。换搭配要耗一次行动的工夫：下一场斗法正加成减半（新搭配尚未磨合），之后恢复。`);
        } else {
          hint(state, c.lifeNo, "出战搭配分符文与神通两槽——法宝即你当前持有的那件，不另选。");
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-351 唤醒器灵 ----------
      if (args.kind === "spiritAwaken") {
        if (!c.artifactId) { hint(state, c.lifeNo, "你手里还没有法宝——器灵无从唤起，先得一件法宝再说。"); await saveState(ctx, state); return toResponse(state); }
        if (c.spiritArtifactId === c.artifactId && c.artifactSpirit) { hint(state, c.lifeNo, `${c.artifactName}的器灵已经醒了——它正懒洋洋地盘在宝光里，不用再唤。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cb.spirit.awakenCostStones) { hint(state, c.lifeNo, `唤醒器灵要 ${cb.spirit.awakenCostStones} 灵石作引，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cb.spirit.awakenCostStones;
        // d150 判定走只读快照种子（世号 + 法宝 id + 累计月
        // 份），不取 rngSeq：同存档同操作同结果。
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `spirit-awaken:${c.artifactId}`, c.totalMonths));
        const roll = rng.int(1, 150);
        if (c.spiritArtifactId !== c.artifactId) { c.spiritArtifactId = c.artifactId; c.artifactSpirit = false; c.artifactSoulLevel = 0; }
        if (roll >= cb.spirit.awakenDc) {
          c.artifactSpirit = true;
          pushLog(state, c.lifeNo, "fight", `👻 器灵苏醒：${cb.spirit.awakenCostStones} 灵石化作引子沉入${c.artifactName}——d150 掷出 ${roll}（须 ≥ ${cb.spirit.awakenDc}），宝光深处一双眼睛缓缓睁开。自此斗法中它有 ${cb.spirit.triggerChancePct}% 的概率自行出手一次（判定 +${cb.spirit.triggerBonus}、每场至多一次）。`);
        } else {
          pushLog(state, c.lifeNo, "fight", `👻 唤醒落空：${cb.spirit.awakenCostStones} 灵石沉了下去——d150 掷出 ${roll}（须 ≥ ${cb.spirit.awakenDc}），${c.artifactName}里的那位只是翻了个身，又睡了回去。灵石已耗，下次再唤仍是这个价、这个判定。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-351 淬炼器魂 ----------
      if (args.kind === "spiritTemper") {
        if (!c.artifactId) { hint(state, c.lifeNo, "你手里还没有法宝——器魂无从淬起，先得一件法宝再说。"); await saveState(ctx, state); return toResponse(state); }
        if (c.spiritArtifactId !== c.artifactId) { c.spiritArtifactId = c.artifactId; c.artifactSpirit = false; c.artifactSoulLevel = 0; }
        const level = c.artifactSoulLevel ?? 0;
        if (level >= cb.spirit.soulMaxLevel) { hint(state, c.lifeNo, `${c.artifactName}的器魂已淬至 ${cb.spirit.soulMaxLevel} 级满级——再淬下去，宝身先受不了。`); await saveState(ctx, state); return toResponse(state); }
        const oreId = cb.spirit.temperOreId;
        const oreName = FORGE.tiers.find((t) => t.id === oreId)?.name ?? oreId;
        const oreNeed = cb.spirit.temperOrePerLevel * (level + 1);
        const stoneCost = cb.spirit.temperStonesPerLevel * (level + 1);
        if ((c.ores?.[oreId] ?? 0) < oreNeed) { hint(state, c.lifeNo, `淬炼第 ${level + 1} 级器魂要${oreName} ${oreNeed} 块，你只有 ${c.ores?.[oreId] ?? 0} 块——先去备料。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < stoneCost) { hint(state, c.lifeNo, `淬炼第 ${level + 1} 级器魂要 ${stoneCost} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.ores[oreId] = (c.ores[oreId] ?? 0) - oreNeed;
        c.stones -= stoneCost;
        c.artifactSoulLevel = level + 1;
        pushLog(state, c.lifeNo, "fight", `🔨 器魂淬炼：${oreNeed} 块${oreName}与 ${stoneCost} 灵石喂进炉火——${c.artifactName}的器魂淬至 ${level + 1} 级，斗法判定固定 +${(level + 1) * cb.spirit.soulPerLevel}（每级 +${cb.spirit.soulPerLevel}、查表结算）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
