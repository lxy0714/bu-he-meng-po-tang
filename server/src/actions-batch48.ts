// 轮回修仙跑团 — 第 48 批动作：斗法宿命——每世宿敌
// （U-365：宿敌由世号确定性派生自 12 位 NPC 名册、与宿敌
// 的胜负联动主线推进与仇恨）、宿命之战（U-352：寿元过半
// 必然触发、不可拒绝、胜得宿命奖励、败即陨落入轮回结
// 算）、词条自由拼装（U-356：载体+核心+修正三槽）、以命
// 换能蓄势（U-357：下一场斗法夺敌一项能力、战后按敌手
// 档位永扣寿元，扣寿与反噬必触发在 state.resolveFight 落
// 账）、九剑仙府夺宝（U-358：缴入场费、多人同场模拟排名
// 争夺、明示模拟对手）、谈判/威慑/结盟非战斗分支
// （U-362：交涉判定走只读快照种子、失败转入斗法且敌方
// 战力上浮）、胜利反噬解除（U-368：闭关散修为 / 和解耗
// 灵石；反噬状态本身在 resolveFight 胜场落账）。连锁词条
// （U-354）无独立动作：在 state.combatBuildOf 按词条池自
// 动连锁。数值与文案全在配置表 content/combat-build.json
// 的 fate 节；本文件新增随机仅交涉判定与夺宝排名两处、
// 皆只读快照种子（世号+累计月份+对象），不取 rngSeq、零
// 挤动。柜台动作不耗行动点、不推进月份（与第 43~47 批柜
// 台同口径）；宿敌/宿命两战走 resolveFight 本身的斗法耗时。

import { defineAction, z } from "@hatch/space-sdk";
import {
COMBAT_BUILD, assemblyPartById, enemyById, treasureRankReward,
type EnemyDef,
} from "./data";
import {
SAVE_ID, backlashKindOf, checkDeath, fateDueOf, fateTriggerAgeOf, grantShards, loadState, nemesisEnemyOf, nemesisNpcOf, notePendingEventBlock, pushLog, resolveFight, saveState,
type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch48Actions = {

  combatFate: defineAction({
    description: "斗法宿命（第 48 批）：nemesisFight 与本世宿敌交手（U-365：胜推进主线、仇恨涨，败被轻视、仇恨跌）；fateFight 应宿命之战（U-352：寿元过半后必然临期、不可拒绝，胜得宿命奖励、败即陨落）；assemblySet 拼装词条（U-356：itemId 为 carrier:/core:/mod:<部件 id>，空串 = 拆散）；lifeTradeArm 以命换能蓄势开关（U-357：下一场斗法生效、战后按敌手档位永扣寿元）；treasureJoin 参加九剑仙府夺宝（U-358：缴入场灵石、多人同场模拟排名争夺）；parley 交涉（U-362：itemId 为 talk:/intimidate:/ally:<敌手 id>，谈判/威慑/结盟替代开打，失败转入斗法且敌方战力上浮）；backlashResolve 解除胜利反噬（U-368：itemId 为 seclude 闭关散修为 / mediate 和解耗灵石）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["nemesisFight", "fateFight", "assemblySet", "lifeTradeArm", "treasureJoin", "parley", "backlashResolve"]),
      itemId: z.string().max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const ft = COMBAT_BUILD.fate;

      // ---------- U-365 宿敌交手 ----------
      if (args.kind === "nemesisFight") {
        const npc = nemesisNpcOf(c);
        const enemy = nemesisEnemyOf(c);
        pushLog(state, c.lifeNo, "fight", `⚔️ 宿敌相逢：${npc.name}（${npc.title}）——这一世与你命数相缠之人。胜负都记账：胜则主线推进、他（她）对你的仇恨 +${ft.nemesis.hatePerWin}；败则被他（她）轻视、仇恨 −${ft.nemesis.hatePerLoss}。`);
        resolveFight(state, c, enemy);
        if (!c.dead) {
          if (c.lastRoll?.success) {
            c.nemesisWins = (c.nemesisWins ?? 0) + 1;
            c.nemesisProgress = (c.nemesisProgress ?? 0) + 1;
            c.nemesisHate = Math.min(100, (c.nemesisHate ?? 0) + ft.nemesis.hatePerWin);
            c.stones += ft.nemesis.rewardStones;
            c.cultivation += ft.nemesis.rewardCult;
            pushLog(state, c.lifeNo, "fight", `⚔️ 宿敌败退：${npc.name}含恨而走（仇恨升至 ${c.nemesisHate}）——宿敌之战的胜场奖励灵石 +${ft.nemesis.rewardStones}、修为 +${ft.nemesis.rewardCult}（与斗法缴获分开结算），本世主线推进至 ${c.nemesisProgress}/${ft.nemesis.mainlineWins}。`);
            if (c.nemesisProgress === ft.nemesis.mainlineWins) {
              grantShards(state, 1);
              pushLog(state, c.lifeNo, "mainline", `📜 宿敌主线推进：连番胜过宿敌${npc.name}，这一世的命数主线向前迈了一大步——纠缠的因果牵出一段前世记忆碎片线索（碎片入账照旧例验真伪）。`);
            }
          } else {
            c.nemesisLosses = (c.nemesisLosses ?? 0) + 1;
            c.nemesisHate = Math.max(0, (c.nemesisHate ?? 0) - ft.nemesis.hatePerLoss);
            pushLog(state, c.lifeNo, "fight", `⚔️ 宿敌压阵：${npc.name}拂袖而去，眼里多了几分轻视（仇恨降至 ${c.nemesisHate}）——主线滞后在本世 ${c.nemesisProgress ?? 0}/${ft.nemesis.mainlineWins}，养好状态再战。`);
          }
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-352 宿命之战 ----------
      if (args.kind === "fateFight") {
        if (c.fateDone) { hint(state, c.lifeNo, "这一世的宿命之战已经了结——命数那一页翻过去了。"); await saveState(ctx, state); return toResponse(state); }
        if (!fateDueOf(c)) {
          const age = Math.floor(c.totalMonths / 12);
          hint(state, c.lifeNo, `宿命之战尚未临期：它会在你 ${fateTriggerAgeOf(c)} 岁（寿元过半）时必然到来——你如今 ${age} 岁，还有准备的时间（预告在此，届时不可拒绝、不可逃跑）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const base = nemesisEnemyOf(c);
        const enemy: EnemyDef = { ...base, name: `宿命之敌·${nemesisNpcOf(c).name}`, tier: Math.min(9, base.tier + ft.destiny.tierAdd), might: base.might + ft.destiny.mightAdd };
        pushLog(state, c.lifeNo, "fight", `🌌 宿命之战临期：寿元过半、命数叩门——这一战不可拒绝、不可逃跑。对手是与你因果最深的宿敌化身；胜则继续本世并得宿命奖励，败则立即陨落、进入轮回结算（死法与保留率照既有规则，本战不改）。`);
        resolveFight(state, c, enemy);
        if (!c.dead) {
          if (c.lastRoll?.success) {
            c.fateDone = true;
            c.stones += ft.destiny.rewardStones;
            c.cultivation += ft.destiny.rewardCult;
            pushLog(state, c.lifeNo, "fight", `🌌 宿命已改：你胜过了命数派来的这一战——宿命奖励灵石 +${ft.destiny.rewardStones}、修为 +${ft.destiny.rewardCult}（与斗法缴获分开结算），这一世的路还长。`);
          } else {
            pushLog(state, c.lifeNo, "death", `🌌 宿命难违：你败在了宿命之战里——这一世的命数到此为止，即刻进入轮回结算。`);
            c.hp = 0;
            checkDeath(state, "陨落于宿命之战");
          }
        } else {
          c.fateDone = true;
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-356 词条拼装 ----------
      if (args.kind === "assemblySet") {
        const raw = args.itemId ?? "";
        if (raw === "") {
          c.assemblyCarrier = ""; c.assemblyCore = ""; c.assemblyMod = "";
          pushLog(state, c.lifeNo, "fight", `🧩 词条拼装拆散：载体、核心、修正三槽尽数卸下——斗法回到未拼装的结算。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const [slot, id] = raw.split(":");
        const slotKey = slot === "carrier" ? "carriers" : slot === "core" ? "cores" : slot === "mod" ? "mods" : null;
        if (!slotKey || !id) { hint(state, c.lifeNo, "拼装要分三槽：先选载体（法杖），再选核心（法术），最后选修正（附加）。"); await saveState(ctx, state); return toResponse(state); }
        const part = assemblyPartById(slotKey, id);
        if (!part) { hint(state, c.lifeNo, "这件部件不在拼装目录里——载体、核心、修正都只能选目录中有的。"); await saveState(ctx, state); return toResponse(state); }
        if (slot === "carrier") c.assemblyCarrier = part.id;
        else if (slot === "core") c.assemblyCore = part.id;
        else c.assemblyMod = part.id;
        const slotName = slot === "carrier" ? "载体" : slot === "core" ? "核心" : "修正";
        const ready = !!(c.assemblyCarrier && c.assemblyCore && c.assemblyMod);
        pushLog(state, c.lifeNo, "fight", `🧩 词条拼装·${slotName}：「${part.name}」装入${slotName}槽（判定 +${part.bonus}）${ready ? "——三槽齐备、拼装成型，斗法时按部件组合结算" : "——三槽齐备才成型，还差其余槽位"}。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-357 以命换能蓄势 ----------
      if (args.kind === "lifeTradeArm") {
        if (c.lifeTradeArmed) {
          c.lifeTradeArmed = false;
          pushLog(state, c.lifeNo, "fight", `🔥 以命换能收势：誓言收回——下一场斗法不再夺能，也不会扣寿元。`);
        } else {
          c.lifeTradeArmed = true;
          pushLog(state, c.lifeNo, "fight", `🔥 以命换能蓄势：你立下誓言——下一场斗法将夺得敌方一项能力（判定 +${ft.lifeTrade.bonus}、败北减伤 ${ft.lifeTrade.dmgReducePct}%），战后按敌手档位永久扣除寿元（档位越高扣得越多，代价在开战前于判定明细明示）——燃去的寿元不可赎回，且获胜必引胜利反噬。想清楚再开战；再点一次可收势。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-358 九剑仙府夺宝 ----------
      if (args.kind === "treasureJoin") {
        const tr = ft.treasure;
        if ((c.treasureReadyAt ?? 0) > c.totalMonths) { hint(state, c.lifeNo, `九剑仙府的夺宝刚散场不久（还需 ${((c.treasureReadyAt ?? 0) - c.totalMonths)} 个月才再开启）——夺宝冷却中。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < tr.entryFee) { hint(state, c.lifeNo, `参加九剑仙府夺宝要缴入场灵石 ${tr.entryFee}，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= tr.entryFee;
        c.treasureReadyAt = c.totalMonths + tr.cooldownMonths;
        // 多人同场排名：对手为模拟生成（计划风险项明示）；
        // 排名掷定走只读快照种子，同存档同操作同结果。
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "treasure:jiujian", c.totalMonths));
        const myScore = rng.int(1, 150) + c.might + Math.floor(c.body / 2);
        let rank = 1;
        const lines: string[] = [];
        for (let i = 0; i < tr.opponentCount; i++) {
          const oppMight = tr.opponentMightBase + i * tr.opponentMightStep + c.realmIdx * 6;
          const oppScore = rng.int(1, 150) + oppMight;
          if (oppScore > myScore) rank += 1;
          lines.push(`模拟对手${i + 1}（战力 ${oppMight}）得分 ${oppScore}`);
        }
        const reward = treasureRankReward(rank);
        c.stones += reward.stones;
        c.cultivation += reward.cult;
        pushLog(state, c.lifeNo, "fight", `🗡️ 九剑仙府夺宝：缴入场灵石 ${tr.entryFee} 入场——同场 ${tr.opponentCount} 名对手均为模拟生成的修士（对手是模拟的，排名与奖励是真的）。你得分 ${myScore}（${lines.join("；")}），名列第 ${rank}——夺宝奖励灵石 +${reward.stones}、修为 +${reward.cult}（按排名表发放、与斗法缴获分开结算；名次靠后者只得参与奖）。下次开启在 ${tr.cooldownMonths} 个月后。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-362 谈判 / 威慑 / 结盟 ----------
      if (args.kind === "parley") {
        const raw = args.itemId ?? "";
        const [branch, enemyId] = raw.split(":");
        const enemy = enemyId ? enemyById(enemyId) : undefined;
        if (!enemy || !["talk", "intimidate", "ally"].includes(branch ?? "")) { hint(state, c.lifeNo, "先选定交涉对象与分支——谈判、威慑、结盟，各有代价与判定。"); await saveState(ctx, state); return toResponse(state); }
        const p = ft.parley;
        const dc = branch === "talk" ? p.talkDc : branch === "intimidate" ? p.intimidateDc : p.allyDc;
        const cost = branch === "talk" ? p.talkCostStones : branch === "ally" ? p.allyCostStones : 0;
        if (c.stones < cost) { hint(state, c.lifeNo, `${branch === "talk" ? "谈判" : "结盟"}要先付出 ${cost} 灵石作代价，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        if (cost > 0) c.stones -= cost;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `parley:${branch}:${enemy.id}`, c.totalMonths));
        const roll = rng.int(1, 150);
        if (roll >= dc) {
          if (branch === "talk") {
            c.stones += p.talkRewardStones;
            const hadFeud = Array.isArray(c.feuds) && c.feuds.includes(enemy.id);
            if (hadFeud) c.feuds = c.feuds.filter((f) => f !== enemy.id);
            pushLog(state, c.lifeNo, "fight", `🕊️ 谈判功成：你以 ${cost} 灵石为代价与${enemy.name}坐下来谈——d150 掷出 ${roll}（须 ≥ ${dc}），双方各退一步：你得资源灵石 +${p.talkRewardStones}（与所付代价分开记账）${hadFeud ? "，旧仇一笔勾销" : ""}，这一战免了。`);
          } else if (branch === "intimidate") {
            c.stones += p.intimidateRewardStones;
            if (!c.parleyMarks) c.parleyMarks = {};
            c.parleyMarks[enemy.id] = c.totalMonths + p.intimidateMonths;
            pushLog(state, c.lifeNo, "fight", `🐯 威慑功成：你气势压场——d150 掷出 ${roll}（须 ≥ ${dc}），${enemy.name}退让而去、留下灵石 +${p.intimidateRewardStones}；余威 ${p.intimidateMonths} 个月内再战它，判定 +${p.intimidateBonus}。`);
          } else {
            c.pendingAssist = { npcId: enemy.id, name: enemy.name, bonus: p.allyBonus };
            pushLog(state, c.lifeNo, "fight", `🤝 结盟功成：你让渡 ${cost} 灵石的收益与${enemy.name}达成同盟——d150 掷出 ${roll}（须 ≥ ${dc}），它答应为你助战下一场斗法（判定 +${p.allyBonus}、战后消耗）。`);
          }
        } else {
          const boosted: EnemyDef = { ...enemy, might: enemy.might + p.failMightAdd };
          pushLog(state, c.lifeNo, "fight", `💢 交涉失败：d150 掷出 ${roll}（须 ≥ ${dc}）——${branch === "intimidate" ? "威慑不成反激怒了对方，敌意上升" : "话不投机"}，${enemy.name}当场翻脸开打（敌方战力 +${p.failMightAdd}）。${cost > 0 ? `已付的 ${cost} 灵石不退。` : ""}`);
          resolveFight(state, c, boosted);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-368 反噬解除 ----------
      if (args.kind === "backlashResolve") {
        const kind = backlashKindOf(c);
        if (!kind) { hint(state, c.lifeNo, "你身上没有胜利反噬——入魔与追杀都离你很远。"); await saveState(ctx, state); return toResponse(state); }
        const bk = ft.backlash;
        if (args.itemId === "seclude") {
          if (c.cultivation < bk.secludeCostCult) { hint(state, c.lifeNo, `闭关散功解反噬要散去修为 ${bk.secludeCostCult}，你只有 ${c.cultivation}——修为不足，改走和解（${bk.mediateCostStones} 灵石）或等它到期自解。`); await saveState(ctx, state); return toResponse(state); }
          c.cultivation -= bk.secludeCostCult;
          c.backlashKind = ""; c.backlashUntil = 0;
          pushLog(state, c.lifeNo, "fight", `🧘 闭关解反噬：你闭关静坐、散去修为 ${bk.secludeCostCult} 涤荡心神——${kind === "demon" ? "入魔" : "被追杀"}状态就此解除（追杀者寻不到你的气息了）。`);
        } else if (args.itemId === "mediate") {
          if (c.stones < bk.mediateCostStones) { hint(state, c.lifeNo, `和解解反噬要 ${bk.mediateCostStones} 灵石作赔礼，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
          c.stones -= bk.mediateCostStones;
          c.backlashKind = ""; c.backlashUntil = 0;
          pushLog(state, c.lifeNo, "fight", `🕊️ 和解解反噬：你备下 ${bk.mediateCostStones} 灵石的赔礼托人说和——${kind === "demon" ? "入魔" : "被追杀"}状态就此解除，恩怨暂告一段落。`);
        } else {
          hint(state, c.lifeNo, "解除反噬有两条路：闭关散修为，或备礼和解——先选一条。");
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
