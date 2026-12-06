// 轮回修仙跑团 — 第 36 批动作：关系路线一簇——
// 多线结局试点（U-212：试点 NPC 择线——深交/反目/相忘，择线
// 不可逆、走一条线即关另一条线）、道侣分化（U-213：同心助
// 力或反目成仇，不可逆抉择）、聊天结交（U-218：同屏聊天频道
// 结交仙友）、红尘道侣（U-219：凡尘道侣不给修炼加成、只开
// 红尘同游）、道侣配装上阵（U-222：给道侣穿戴装备、战力折
// 算判定加成，结算在 state 的 resolveFight）、仇敌转道友
// （U-229：先联手御敌完成和解前置、再转道友，好感重置中立
// 档）。U-217 死亡间隙是独立动作 deathTalk（角色已陨落时才
// 受理，见文件末尾）；U-228 主线关系变化是结算层（state 的
// grantVerifiedShards），本文件无 kind。数值全在配置表
// content/social-routes.json；本文件不掷新随机（聊天/联手御敌
// 走既有 rollCheck 共享序列，与既有社交动作同口径）。

import { defineAction, z, type Ctx } from "@hatch/space-sdk";
import {
NPCS, SOCIAL_ROUTES, bondTierFor, npcById,
} from "./data";
import {
advanceActionMonths, applyEffects, checkDeath, loadState, notePendingEventBlock, noteRelationInteraction, pushLog, rollCheck, saveState,
spendActionPoints, type GameState, type Relation
} from "./state";
import { COMBAT_CHECK, duelDcFor, socialDcFor } from "./checks";
import { addRelation } from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function clampBond(rel: Relation) {
  rel.bond = Math.max(0, Math.min(100, rel.bond));
}

export const batch36Actions = {

  socialRoutes: defineAction({
    description: "关系路线（第 36 批）：lineChoose 为试点 NPC 择关系线（U-212：bond 深交线/rival 反目线/fade 相忘线，情谊达门槛才可择、择定不可逆）；partnerDecide 道侣关键抉择（U-213：ally 同心助力/rival 反目成仇，情谊达门槛才现、不可逆）；chat 进入同屏聊天频道结交（U-218：耗社交行动点、d150 判定，成功结识新人、频道里没新人时与旧友叙话涨情谊）；mortalVow/mortalOuting 红尘道侣立约与同游（U-219：立约后道侣不再给修炼加成，同游得业力与气血，有冷却）；partnerEquip 给道侣配装（U-222：按配置档位花灵石升档，战力在斗法结算时折算判定加成）；jointFight/turnFriend 仇敌转道友两步（U-229：先与仇敌联手御敌完成和解前置，再付灵石转道友、情谊重置中立档）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["lineChoose", "partnerDecide", "chat", "mortalVow", "mortalOuting", "partnerEquip", "jointFight", "turnFriend"]),
      relationId: z.string().min(1).max(60).optional(),
      line: z.enum(["bond", "rival", "fade"]).optional(),
      path: z.enum(["ally", "rival"]).optional(),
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
      const cfg = SOCIAL_ROUTES;

      // ---------- U-218 同屏聊天结交（不指定关系） ----------
      if (args.kind === "chat") {
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        return finishChat(state, ctx);
      }

      const rel = c.relations.find((r) => r.npcId === args.relationId);
      if (!rel) {
        hint(state, c.lifeNo, "这段关系已不在你的故人名单里了（对方已离世，或恩怨已了结）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const npc = npcById(rel.npcId);
      const npcRealm = npc?.realm ?? c.realmIdx;

      // ---------- U-212 多线结局试点 ----------
      if (args.kind === "lineChoose") {
        if (!cfg.lines.pilotNpcIds.includes(rel.npcId)) {
          hint(state, c.lifeNo, `多线结局先在${cfg.lines.pilotNpcIds.length}位故人身上试点——${rel.name}的关系线暂只有一条，往后或有分岔。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((rel.line ?? "") !== "") {
          hint(state, c.lifeNo, `你与${rel.name}已经择了「${rel.line === "bond" ? "深交" : "反目"}」这条线——路线落定不可改，另一条线的选项就此关上了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.bond < cfg.lines.gateBond) {
          hint(state, c.lifeNo, `择线得先处出分量：与${rel.name}的${rel.kind === "enemy" ? "仇怨" : "情谊"} ${rel.bond}，未到门槛 ${cfg.lines.gateBond}——火候不到，谈不上走向哪条线。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const line = args.line;
        if (!line) { await saveState(ctx, state); return toResponse(state); }
        if (line === "fade") {
          c.relations = c.relations.filter((r) => r !== rel);
          if (c.cohabitNpcId === rel.npcId) c.cohabitNpcId = "";
          pushLog(state, c.lifeNo, "social", `🍃 你与${rel.name}在岔路口拱手作别——结局「${cfg.lines.fadeEnding}」写入编年史：不结道侣、不反目成仇，各走各的路，江湖再见也只是点头。此线就此关上。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (line === "rival") {
          rel.line = "rival";
          rel.lineEnding = cfg.lines.rivalEnding;
          rel.kind = "enemy";
          rel.bond = cfg.lines.rivalGrudge;
          rel.partnerPath = rel.partnerPath ?? "";
          pushLog(state, c.lifeNo, "social", `⚔️ 一席话说翻了脸：你与${rel.name}当场反目——结局走向「${cfg.lines.rivalEnding}」，关系转为仇敌（仇怨 ${rel.bond}）。深交那条线，就此关上了（择线不可逆）。`);
          noteRelationInteraction(c, rel);
          await saveState(ctx, state); return toResponse(state);
        }
        rel.line = "bond";
        if (rel.bond >= cfg.lines.endingBond) {
          rel.lineEnding = cfg.lines.bondEnding;
          pushLog(state, c.lifeNo, "social", `🌸 你与${rel.name}把话说定：这一世就走深交这条线——情谊已至 ${rel.bond}，结局「${cfg.lines.bondEnding}」写入编年史。反目那条线，就此关上了（择线不可逆）。`);
        } else {
          pushLog(state, c.lifeNo, "social", `🌸 你与${rel.name}把话说定：这一世就走深交这条线——情谊攒到 ${cfg.lines.endingBond}，结局「${cfg.lines.bondEnding}」自会落定。反目那条线，就此关上了（择线不可逆）。`);
        }
        noteRelationInteraction(c, rel);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-213 道侣路线分化 ----------
      if (args.kind === "partnerDecide") {
        if (rel.kind !== "partner") {
          hint(state, c.lifeNo, `道侣分化只在道侣之间——${rel.name}不是你的道侣。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((rel.partnerPath ?? "") !== "") {
          hint(state, c.lifeNo, `你与${rel.name}的道侣路线已经落定（${rel.partnerPath === "ally" ? "同心助力" : "反目成仇"}）——这是不可逆的抉择，没有第二次。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.bond < cfg.partnerPath.gateBond) {
          hint(state, c.lifeNo, `道侣的关键抉择还没到火候：与${rel.name}的情谊 ${rel.bond}，未到门槛 ${cfg.partnerPath.gateBond}——情分再深些，抉择自会摆到面前。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const path = args.path;
        if (!path) { await saveState(ctx, state); return toResponse(state); }
        if (path === "rival") {
          rel.partnerPath = "rival";
          rel.kind = "enemy";
          rel.bond = cfg.partnerPath.rivalGrudge;
          if (c.cohabitNpcId === rel.npcId) c.cohabitNpcId = "";
          pushLog(state, c.lifeNo, "social", `💔 同床异梦终成陌路：你与${rel.name}在抉择处选错了路——道侣反目成仇（仇怨 ${rel.bond}），自此她会来寻仇、与你决斗。助力那条线，就此断了（抉择不可逆，事前已明示）。`);
        } else {
          rel.partnerPath = "ally";
          rel.bond = Math.min(100, rel.bond + cfg.partnerPath.allyBond);
          pushLog(state, c.lifeNo, "social", `💞 你与${rel.name}在抉择处把手握紧：同心同德，道侣路线落定为「助力」——修炼额外 +${cfg.partnerPath.allyCultPct}%、突破助力额外 +${cfg.partnerPath.allyBreakBonus}，斗法时她也会佩剑助战（配装见 U-222）。宿敌那条线，就此断了（抉择不可逆）。`);
        }
        noteRelationInteraction(c, rel);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-219 红尘道侣 ----------
      if (args.kind === "mortalVow") {
        if (rel.kind !== "partner" || rel.npcId !== cfg.mortal.npcId) {
          hint(state, c.lifeNo, `红尘道侣只此一条线：凡尘里的${npc?.name ?? "那人"}——修行道侣求的是长生，红尘道侣求的是一世烟火，旁人转不了这条线。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((rel.partnerKind ?? "") === "mortal") {
          hint(state, c.lifeNo, `你与${rel.name}已是红尘道侣了——双人一剑、笑傲江湖，不必再立一回约。`);
          await saveState(ctx, state); return toResponse(state);
        }
        rel.partnerKind = "mortal";
        pushLog(state, c.lifeNo, "social", `🏮 你与${rel.name}说定了：不求同修长生，只求红尘作伴——自此她是你的红尘道侣：不再给你修炼与渡劫加成（红尘线不碰数值），换来的是一起游山玩水的专属时光（红尘同游）与凡尘结局。`);
        noteRelationInteraction(c, rel);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "mortalOuting") {
        if (rel.kind !== "partner" || (rel.partnerKind ?? "") !== "mortal") {
          hint(state, c.lifeNo, `红尘同游是红尘道侣才有的时光——先与${cfg.mortal.npcId === rel.npcId ? rel.name : "阿棠"}立下红尘之约再说。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const last = rel.lastMortalMonth ?? -1;
        if (last >= 0 && c.totalMonths - last < cfg.mortal.cooldownMonths) {
          hint(state, c.lifeNo, `上回同游才过去 ${c.totalMonths - last} 个月——红尘日子要慢慢过，隔 ${cfg.mortal.cooldownMonths} 个月再约（还差 ${cfg.mortal.cooldownMonths - (c.totalMonths - last)} 个月）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        rel.lastMortalMonth = c.totalMonths;
        applyEffects(state, { karma: cfg.mortal.outingKarma, hp: cfg.mortal.outingHp });
        rel.bond += cfg.mortal.outingBond; clampBond(rel);
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `🏮 与红尘道侣${rel.name}同游一日：泛舟、酿酒、看人间灯火——业力 +${cfg.mortal.outingKarma}、气血 +${cfg.mortal.outingHp}、情谊 +${cfg.mortal.outingBond}（${rel.bond}）。这一日没有修炼，只有日子本身。`);
        advanceActionMonths(state, "social");
        checkDeath(state, "红尘同游时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-222 道侣配装 ----------
      if (args.kind === "partnerEquip") {
        if (rel.kind !== "partner") {
          hint(state, c.lifeNo, `配装上阵只给道侣——${rel.name}不是你的道侣，剑给她也使不上。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((rel.partnerKind ?? "") === "mortal") {
          hint(state, c.lifeNo, `${rel.name}是红尘道侣——双人一剑说的是意气，不是让她佩剑上阵。配装只给修行道侣。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cur = rel.gearTier ?? 0;
        const nextTier = cfg.partnerGear.tiers[cur];
        if (!nextTier) {
          hint(state, c.lifeNo, `${rel.name}的配装已是最高档「${cfg.partnerGear.tiers[cfg.partnerGear.tiers.length - 1]!.name}」了——再好的剑，也得她使得动。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < nextTier.cost) {
          hint(state, c.lifeNo, `给${rel.name}配「${nextTier.name}」要 ${nextTier.cost} 灵石——你手头只有 ${c.stones}，先攒攒。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= nextTier.cost;
        rel.gearTier = nextTier.tier;
        pushLog(state, c.lifeNo, "social", `🗡️ 你为道侣${rel.name}配上「${nextTier.name}」（灵石 −${nextTier.cost}）：往后斗法，她佩剑随你上阵御敌，判定 +${nextTier.bonus}（道侣战力按配装与境界结算）。`);
        noteRelationInteraction(c, rel);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-229 仇敌转道友 ----------
      if (args.kind === "jointFight") {
        if (rel.kind !== "enemy") {
          hint(state, c.lifeNo, `联手御敌是仇敌之间才有的转机——${rel.name}不是你的仇敌。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.jointDone) {
          hint(state, c.lifeNo, `你与${rel.name}已经联手御敌过了——和解前置已备，直接「转道友」即可。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        const roll = rollCheck(state, c, COMBAT_CHECK.attr, duelDcFor(npcRealm, 0), 0, [], "normal", { system: "combat" });
        c.lastRoll = { label: `联手御敌·${rel.name}`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: roll.success, text: roll.success ? `妖兽压境，你与${rel.name}背靠背打退了它——打完对视一眼，谁都没先开口。` : `联手御敌没打过，你与${rel.name}各自挂彩退开——转机还没到。`, detail: roll.detail };
        if (roll.success) {
          rel.jointDone = true;
          rel.bond = Math.max(0, rel.bond - cfg.enemyTurn.jointGrudgeDown);
          pushLog(state, c.lifeNo, "social", `🤝 妖兽压境，你与仇敌${rel.name}被迫联手（判定明细：${roll.detail.text}）：背靠背打退妖兽，仇怨 −${cfg.enemyTurn.jointGrudgeDown}（${rel.bond}）——和解前置已成，往后可「转道友」。`);
        } else {
          pushLog(state, c.lifeNo, "social", `🤝 与${rel.name}联手御敌没打过（判定明细：${roll.detail.text}）：各自挂彩退开，仇怨未消——练练再来，转机还在。`);
        }
        noteRelationInteraction(c, rel);
        advanceActionMonths(state, "social");
        checkDeath(state, "联手御敌时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "turnFriend") {
        if (rel.kind !== "enemy") {
          hint(state, c.lifeNo, `${rel.name}不是你的仇敌，无仇可转。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!rel.jointDone) {
          hint(state, c.lifeNo, `仇敌转道友得先有转机：与${rel.name}「联手御敌」打退过同一头妖兽（救命之恩的前置），再谈转圜——眼下前置未成。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.enemyTurn.turnCostStones) {
          hint(state, c.lifeNo, `转道友要摆一桌和头酒：${cfg.enemyTurn.turnCostStones} 灵石——你手头只有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= cfg.enemyTurn.turnCostStones;
        rel.kind = "friend";
        rel.bond = cfg.enemyTurn.neutralBond;
        rel.jointDone = false;
        noteRelationInteraction(c, rel);
        pushLog(state, c.lifeNo, "social", `🍶 和头酒摆上：你与${rel.name}把联手御敌那夜的话说开了——仇敌转为道友，情谊重置为中立档 ${cfg.enemyTurn.neutralBond}（不是一笔勾销的好感，是重新开始的中立）。与主线推进的渐变（U-228）不同：这是特定事件后的当场转变。`);
        advanceActionMonths(state, "social");
        checkDeath(state, "化敌为友时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  deathTalk: defineAction({
    description: "死亡间隙对谈（第 36 批 U-217）：角色已陨落后、轮回结算前进入死亡间隙——与忘川守门人对谈（全体故人牵绊加深）或与某位故人的残影对谈（该故人牵绊加深）；间隙共可对谈配置次数，谈成的牵绊按牵绊值折算、带入下一世（下一世与该 NPC 重逢结识时兑现为情谊加成）。未陨落时不受理。",
    request: z.object({
      target: z.string().min(1).max(60),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || !c.dead) return toResponse(state);
      if (state.reincarnation) {
        hint(state, c.lifeNo, "🌫️ 轮回结算已经生成，死亡间隙就此关闭——间隙只在结算之前开着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cfg = SOCIAL_ROUTES.deathInterval;
      if (!state.deathInterval || state.deathInterval.lifeNo !== c.lifeNo) {
        state.deathInterval = { lifeNo: c.lifeNo, talksLeft: cfg.talks };
      }
      if (!state.intervalCarry || typeof state.intervalCarry !== "object") state.intervalCarry = {};
      if (state.deathInterval.talksLeft <= 0) {
        hint(state, c.lifeNo, "🌫️ 间隙里的对谈已经谈完了——孟婆在桥头催了：该去结算这一世了。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.target === "gatekeeper") {
        state.deathInterval.talksLeft -= 1;
        let n = 0;
        for (const rel of c.relations) {
          state.intervalCarry[rel.npcId] = (state.intervalCarry[rel.npcId] ?? 0) + cfg.gatekeeperBond;
          n++;
        }
        pushLog(state, c.lifeNo, "social", `🌫️ 死亡间隙 · 你与忘川守门人${cfg.gatekeeperName}对谈：她说，牵绊这东西，汤灌不下去——你这一世的 ${n} 段关系，牵绊各 +${cfg.gatekeeperBond}，都记在下一世重逢的账上（间隙对谈余 ${state.deathInterval.talksLeft} 次）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const rel = c.relations.find((r) => r.npcId === args.target);
      if (!rel) {
        hint(state, c.lifeNo, "间隙里没有这道残影——只有这一世真正结下关系的人，才会在忘川边等你。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.deathInterval.talksLeft -= 1;
      state.intervalCarry[rel.npcId] = (state.intervalCarry[rel.npcId] ?? 0) + cfg.talkBond;
      pushLog(state, c.lifeNo, "social", `🌫️ 死亡间隙 · 你与${rel.name}的残影对谈：生前没说完的话，在这里说完了——牵绊 +${cfg.talkBond}（累计 ${state.intervalCarry[rel.npcId]}），下一世与${rel.name}重逢结识时，这份牵绊会折算成情谊带到（间隙对谈余 ${state.deathInterval.talksLeft} 次）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};

// U-218 聊天结交的收尾（与 socialRoutes 同文件拆出，避免
// handler 主体过长）：频道里有新人时按判定结识（成功情谊按
// 配置、失败也混个脸熟）；没新人时与频道里情谊最低的旧友叙
// 话涨情谊。选人取池中第一位（频道是熟人圈的固定座次，不
// 另掷选人骰，与 meet 的全池等权抽取明确分开）。
async function finishChat(state: GameState, ctx: Ctx): Promise<StateResponse> {
  const c = state.character!;
  const cfg = SOCIAL_ROUTES;
  const known = new Set(c.relations.map((r) => r.npcId));
  const deadSet = new Set(c.deadNpcs ?? []);
  const pool = NPCS.filter((n) => n.kind !== "enemy" && !known.has(n.id) && !deadSet.has(n.id));
  const npc = pool[0];
  if (npc) {
    const dc = socialDcFor(cfg.chat.dc, c.realmIdx, npc.realm);
    const roll = rollCheck(state, c, "sense", dc, 0, [], "normal", { system: "social", bond: 0 });
    const bond = roll.success ? cfg.chat.successBond : cfg.chat.failBond;
    addRelation(state, c, npc.id, npc.kind, bond, `同屏聊天频道里结识（${npc.desc}）`);
    const newRel = c.relations.find((r) => r.npcId === npc.id);
    if (newRel) noteRelationInteraction(c, newRel);
    // 第 37 批 U-230：频道重逢同享跨世牵绊保留（与 meet 同口径）。
    {
      const fate = state.pastBonds?.[npc.id] ?? 0;
      const fateTier = bondTierFor(fate);
      if (fateTier && fateTier.keepPct > 0 && newRel) {
        const keep = Math.floor(fate * fateTier.keepPct / 100);
        if (keep > 0) {
          newRel.bond = Math.min(100, newRel.bond + keep);
          pushLog(state, c.lifeNo, "social", `🔗 前世牵绊：你与${npc.name}的牵绊 ${fate} 跨过了轮回——频道重逢，保留情谊 +${keep}（按牵绊档保留 ${fateTier.keepPct}% 折算，现 ${newRel.bond}）。`);
        }
      }
    }
    // U-217 牵绊兑现与 meet 同口径：频道重逢也算重逢。
    {
      const carry = state.intervalCarry?.[npc.id] ?? 0;
      if (carry > 0 && newRel) {
        newRel.bond = Math.min(100, newRel.bond + carry);
        pushLog(state, c.lifeNo, "social", `🌫️ 忘川牵绊兑现：死亡间隙里与${npc.name}残影谈成的话没有白费——频道重逢，情谊额外 +${carry}（${newRel.bond}）。`);
        delete state.intervalCarry[npc.id];
      }
    }
    c.lastRoll = { label: "聊天结交", dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: roll.success, text: roll.success ? `频道里与${npc.name}聊得投机，当场结为${npc.kind === "partner" ? "道侣" : npc.kind === "master" ? "师父" : npc.kind === "disciple" ? "徒弟" : "道友"}。` : `频道里与${npc.name}聊了几句，只混了个脸熟。`, detail: roll.detail };
    pushLog(state, c.lifeNo, "social", `💬 同屏聊天频道：与${npc.name}结识（判定明细：${roll.detail.text}），情谊 ${bond}——社交贯穿修仙全程，频道里的人也是人。`);
  } else {
    const friends = c.relations.filter((r) => r.kind !== "enemy").sort((a, b) => a.bond - b.bond);
    const target = friends[0];
    if (target) {
      target.bond = Math.min(100, target.bond + cfg.chat.bondExisting);
      noteRelationInteraction(c, target);
      pushLog(state, c.lifeNo, "social", `💬 同屏聊天频道：今儿没新人，你与${target.name}在频道里叙了叙旧，情谊 +${cfg.chat.bondExisting}（${target.bond}）。`);
    } else {
      pushLog(state, c.lifeNo, "social", "💬 同屏聊天频道：频道里飘着几句闲谈，可你这一世还没结下任何关系——先去广交道友结识几位，频道才热闹得起来。");
    }
  }
  advanceActionMonths(state, "social");
  checkDeath(state, "聊天结交时寿元耗尽");
  await saveState(ctx, state);
  return toResponse(state);
}
