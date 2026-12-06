// 轮回修仙跑团 — 第 50 批动作：探索前沿——多界轮换
// （U-443：四界穿梭，同一 NPC 在不同界立场按界切换，切换
// 只影响该界内的照面互动、不改跨世关系）、前传推演
// （U-448：以化身身份推演前人的一段历史，封闭三步链，走
// 完得前人感悟或碎片线索）、旅行式探索（U-450：付费启动
// 传送，误入陌生地域触发一串奇遇并结识新 NPC）。U-444
// 姿态切换也在此（数值面挂在 state 的寻仇/隐藏发现两处既
// 有概率上）；U-445/U-446/U-447 身份在降生落定（state 的
// applyBirthIdentity）、U-449 手记在 checkDeath 与摆事件
// 两处、U-452 图谱在探索呈现链与 chooseOption、U-453 库
// 注册表在 content.ts——均无独立动作。数值与文案全在配
// 置表 content/explore-frontier.json；本文件新增随机全走
// 只读快照种子（世号+步数/累计月份），不取 rngSeq、零挤
// 动。界轮换按旅行口径推进月份（界隙穿梭耗时），其余柜
// 台动作不耗行动点、不推进月份（与第 43~49 批柜台同口径）。

import { defineAction, z } from "@hatch/space-sdk";
import {
  EXPLORE_FRONTIER, LOCATIONS, NPCS, frontierRealmById, frontierStanceOf, locById,
} from "./data";
import {
  SAVE_ID, addRelation, advanceMonths, applyEffects, attrOf, checkDeath, currentRealmDef, grantShards, loadState, notePendingEventBlock, pushLog, saveState, stanceNameOf,
  type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch50Actions = {

  exploreFrontier: defineAction({
    description: "探索前沿（第 50 批）：realmShift 切换身处之界（U-443：itemId 为界 id，穿梭耗时推进月份，NPC 立场按界切换）；realmMeet 在当前界与一位已结识的 NPC 照面（U-443：itemId 为 NPC id，立场定情谊涨落，每组合每世一次，不改跨世关系）；postureSet 表态行事姿态（U-444：itemId 为 low 低调 / high 张扬 / off 未表态，姿态改寻仇与机缘两处既有概率）；prequelStep 推演前传一步（U-448：itemId 为选项序 0/1，三步走完按胜场结算前人感悟或碎片线索，每世一次）；wanderStart 启动传送开始旅行式探索（U-450：缴灵石、误入陌生地域并开启奇遇链）；wanderStep 续走一桩误入奇遇（U-450：奖励或结识新 NPC，链尽自止）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["realmShift", "realmMeet", "postureSet", "prequelStep", "wanderStart", "wanderStep"]),
      itemId: z.string().max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const ef = EXPLORE_FRONTIER;

      // ---------- U-443 界轮换 ----------
      if (args.kind === "realmShift") {
        const target = frontierRealmById(args.itemId ?? "");
        if (!target) { hint(state, c.lifeNo, "界隙无路——要去的界不在四界之列（人界/花界/天界/魔界）。"); await saveState(ctx, state); return toResponse(state); }
        const cur = currentRealmDef(c);
        if (target.id === cur.id) { hint(state, c.lifeNo, `你已身处「${target.name}」——界隙穿梭只为换界，在原地打转没有意义。`); await saveState(ctx, state); return toResponse(state); }
        c.worldRealm = target.id;
        advanceMonths(state, ef.realmShiftMonths);
        pushLog(state, c.lifeNo, "travel", `🌀 界轮换：你自「${cur.name}」踏入界隙，${ef.realmShiftMonths} 个月后在「${target.name}」睁开眼——${target.desc}同一批故人，在此界的立场已按界切换（照面时见分晓，跨世关系本身不动）。`);
        checkDeath(state, "界隙罡风");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-443 按界立场照面 ----------
      if (args.kind === "realmMeet") {
        const npcId = args.itemId ?? "";
        const rel = c.relations.find((r) => r.npcId === npcId);
        const npc = NPCS.find((n) => n.id === npcId);
        if (!rel || !npc) { hint(state, c.lifeNo, "照面要先有这个人——尚未结识的故人，无从谈起在此界的立场。先在社交里结识，再来照面。"); await saveState(ctx, state); return toResponse(state); }
        const realm = currentRealmDef(c);
        const mark = `${npcId}@${realm.id}`;
        c.realmMetMarks = c.realmMetMarks ?? [];
        if (c.realmMetMarks.includes(mark)) { hint(state, c.lifeNo, `这一世你已在「${realm.name}」与${npc.name}照过面了——同一界里，立场翻转只认第一次照面（每世每界每人一次）。`); await saveState(ctx, state); return toResponse(state); }
        c.realmMetMarks.push(mark);
        const stance = frontierStanceOf(realm, npcId);
        const delta = stance === "ally" ? ef.realmMeet.allyBond : stance === "foe" ? ef.realmMeet.foeBond : ef.realmMeet.neutralBond;
        rel.bond = Math.max(0, Math.min(100, rel.bond + delta));
        const stanceText = stance === "ally" ? "在此界与你同道而行" : stance === "foe" ? "在此界却与你立场翻转、拔刀相向" : "在此界只作中立观望";
        pushLog(state, c.lifeNo, "social", `🌀 界中照面：在「${realm.name}」，${npc.name}${stanceText}——立场「${stanceNameOf(stance)}」：情谊 ${delta >= 0 ? "+" : ""}${delta}（现 ${rel.bond}）。这只影响此界之内的这次互动：换一界再照面，立场另算；跨世关系与牵绊账一字未动。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-444 姿态表态 ----------
      if (args.kind === "postureSet") {
        const want = args.itemId ?? "";
        if (want !== "low" && want !== "high" && want !== "off") { hint(state, c.lifeNo, "姿态只有两路：低调藏拙，或张扬行事（也可收起姿态、未表态）。"); await saveState(ctx, state); return toResponse(state); }
        c.posture = want === "off" ? "" : want;
        if (want === "off") pushLog(state, c.lifeNo, "system", "🎭 行事姿态：你收起了表态——寻仇与机缘都回到常态（姿态修正清零）。");
        else {
          const p = want === "low" ? ef.posture.low : ef.posture.high;
          pushLog(state, c.lifeNo, "system", `🎭 行事姿态：你定下「${p.name}」——${p.desc}（寻仇概率 ×${p.ambushMult}、隐藏发现机缘 ${p.hiddenPct >= 0 ? "+" : ""}${p.hiddenPct} 个百分点，都挂在既有概率上、不新增数值体系。）`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-448 前传推演 ----------
      if (args.kind === "prequelStep") {
        if (c.prequelDone) { hint(state, c.lifeNo, "这一世的前传已经推演完了——前人的那段历史，一世只推演一遍（轮回后再来）。"); await saveState(ctx, state); return toResponse(state); }
        const stepIdx = c.prequelStep ?? 0;
        const step = ef.prequel.steps[stepIdx];
        const optIdx = Number(args.itemId ?? "0");
        const opt = step?.options[optIdx === 1 ? 1 : 0];
        if (!step || !opt) { hint(state, c.lifeNo, "推演无从落子——这一步的选项不在推演盘上。"); await saveState(ctx, state); return toResponse(state); }
        // 化身前人走这一步：判定走只读快照种子（同存档同
        // 操作同结果），加成取化身所凭的属性（玩家本人的
        // 属性即化身的凭仗，面板明示）。
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `prequel:${stepIdx}`, c.totalMonths));
        const dice = rng.int(1, 150);
        const bonus = attrOf(c, opt.attr);
        const success = dice + bonus >= opt.dc;
        if (success) c.prequelWins = (c.prequelWins ?? 0) + 1;
        c.prequelStep = stepIdx + 1;
        pushLog(state, c.lifeNo, "event", `📜 前传推演 · ${step.title}（第 ${stepIdx + 1}/${ef.prequel.steps.length} 步）：${step.text}你化身${ef.prequel.heroName}，选了「${opt.label}」——掷 ${dice} + ${bonus} = ${dice + bonus} vs 难度 ${opt.dc}，${success ? "成" : "败"}。${success ? opt.okText : opt.failText}`);
        if (c.prequelStep >= ef.prequel.steps.length) {
          c.prequelDone = true;
          const wins = c.prequelWins ?? 0;
          if (wins >= ef.prequel.reward.fullWins) {
            grantShards(state, ef.prequel.reward.shardReward);
            pushLog(state, c.lifeNo, "event_ok", `📜 前传推演走完：三步全胜——${ef.prequel.heroName}的感悟尽归你心，并牵出一条主线碎片线索（记忆碎片 1 枚，走既有碎片发放通道、真伪照旧例鉴定）。推演是化身参与，不是旁观：这段历史，你亲手走过一遍。`);
          } else {
            applyEffects(state, { cult: ef.prequel.reward.partialCult });
            pushLog(state, c.lifeNo, "event_ok", `📜 前传推演走完：${wins}/${ef.prequel.steps.length} 步走通——未竟全功，但前人感悟已有所得：修为 +${ef.prequel.reward.partialCult}（走既有入账通道）。`);
          }
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-450 旅行式探索：启动传送 ----------
      if (args.kind === "wanderStart") {
        if ((c.wanderLeft ?? 0) > 0) { hint(state, c.lifeNo, "你还在误入的奇遇链里——先把这一串奇遇走完，再启下一次传送。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < ef.wander.feeStones) { hint(state, c.lifeNo, `启动传送阵要 ${ef.wander.feeStones} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= ef.wander.feeStones;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "wander", c.totalMonths));
        const others = LOCATIONS.filter((l) => l.id !== c.locationId);
        const dest = rng.item(others) ?? others[0]!;
        const fromName = locById(c.locationId)?.name ?? c.locationId;
        c.locationId = dest.id;
        c.wanderLeft = ef.wander.chainLength;
        pushLog(state, c.lifeNo, "travel", `🧭 旅行式探索：传送阵光华大盛又骤然紊乱——你被卷离「${fromName}」，误入陌生地域「${dest.name}」（传送费 ${ef.wander.feeStones} 灵石已付）。陌生之地奇遇不断：接下来 ${ef.wander.chainLength} 桩奇遇等你一一走完（旅行只串事件、不新增地图，落点仍是既有地点）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-450 旅行式探索：续走奇遇 ----------
      if (args.kind === "wanderStep") {
        if ((c.wanderLeft ?? 0) <= 0) { hint(state, c.lifeNo, "眼下没有未走完的误入奇遇——先启动一次传送，才有奇遇可续。"); await saveState(ctx, state); return toResponse(state); }
        c.wanderLeft = (c.wanderLeft ?? 0) - 1;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "wander-step", c.totalMonths * 100 + (c.wanderLeft ?? 0)));
        let row = rng.item(ef.wander.rewards) ?? ef.wander.rewards[0]!;
        const locName = locById(c.locationId)?.name ?? c.locationId;
        if (row.kind === "meet") {
          const stranger = NPCS.find((n) => !c.relations.some((r) => r.npcId === n.id));
          if (stranger) {
            addRelation(state, c, stranger.id, "friend", ef.wander.meetBond, `结识于旅行误入「${locName}」的奇遇`);
            pushLog(state, c.lifeNo, "social", `🧭 误入奇遇（余 ${c.wanderLeft} 桩）：在「${locName}」，${row.text}——你与${stranger.name}就此结识（情谊 ${ef.wander.meetBond}，记入社交）。`);
          } else {
            row = ef.wander.rewards[0]!;
            applyEffects(state, { stones: row.amount });
            pushLog(state, c.lifeNo, "event_ok", `🧭 误入奇遇（余 ${c.wanderLeft} 桩）：在「${locName}」，${row.text}——灵石 +${row.amount}。`);
          }
        } else if (row.kind === "stones") {
          applyEffects(state, { stones: row.amount });
          pushLog(state, c.lifeNo, "event_ok", `🧭 误入奇遇（余 ${c.wanderLeft} 桩）：在「${locName}」，${row.text}——灵石 +${row.amount}。`);
        } else {
          applyEffects(state, { cult: row.amount });
          pushLog(state, c.lifeNo, "event_ok", `🧭 误入奇遇（余 ${c.wanderLeft} 桩）：在「${locName}」，${row.text}——修为 +${row.amount}。`);
        }
        if (c.wanderLeft <= 0) pushLog(state, c.lifeNo, "travel", `🧭 这一串误入奇遇走完了——你已在「${locName}」站稳脚跟，此后探索旅行照常。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
