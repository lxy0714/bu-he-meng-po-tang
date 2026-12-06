// 轮回修仙跑团 — 第 55 批动作：主线续章——守护决断
// （U-511：本世守护目标在降生当刻已由 assignGuardTarget
// 落定，本动作是其一生一次的守护决断：斩妖护目标，快照
// d150 + 战力加成 vs 配置 DC；守住得线索、失守则本世线
// 索断档——寻访/纠葛线索本世不再入账、下一世重查，已集
// 碎片不清空）、主线抉择（U-516：三个抉择点各选一次，
// 选项定走向并给名望——走 gainFame 既有副货币通道、按月
// 封顶；结局档与声望档由 respond 按累计抉择与名望现算）、
// 丹田修复（U-519：仅无灵根开局，五步修复链按配置成本与
// 境界门逐步推进、每步记一条主线线索、走完经既有碎片通
// 道给 1 枚主线碎片）、打破循环（U-520：集齐 9 枚碎片且
// 已定终局路线后，一世一次亲手打破不朽循环，得配置传承
// 点、跨世留痕）。U-513 纪元结局与 U-524 死亡对话在
// state.checkDeath 落定；U-514 后续篇章 / U-515 倒叙 /
// U-518 隐藏终局为配置 + respond 派生展示，无独立动作。
// 数值与文案全在配置表 content/story-arc2.json；本批新增
// 随机仅守护决断一处、走只读快照种子（存档 id + 世号 +
// 累计月份），rngSeq 零挤动。柜台动作不耗行动点、不推进
// 月份。

import { defineAction, z } from "@hatch/space-sdk";
import {
  MAINLINE_TOTAL_SHARDS, STORY_ARC2, fameTierNameOf, guardTargetById, repairStepAt, storyChoicePointById,
} from "./data";
import { SeededRng, makeSeed } from "./rng";
import {
  SAVE_ID, gainFame, grantVerifiedShards, isNoRoot, loadState, notePendingEventBlock, pushLog, recordClue, saveState,
  type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch55Actions = {

  storyArc2: defineAction({
    description: "主线续章（第 55 批）：guardDuty 守护决断（U-511：本世守护目标一生一次的决断，斩妖护目标快照判定；守住得线索、失守则本世线索断档）；storyChoice 主线抉择（U-516：itemId 为抉择点 id、subId 为选项 id，每点本世选一次，定走向并涨名望）；repairStep 丹田修复（U-519：仅无灵根开局，按修复链逐步推进，付灵石、须达境界门）；breakCycle 打破不朽循环（U-520：须集齐 9 枚碎片且已定终局路线，一世一次，得传承点）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["guardDuty", "storyChoice", "repairStep", "breakCycle"]),
      itemId: z.string().max(120).optional(),
      subId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const id = args.itemId ?? "";

      // ---------- U-511 守护决断 ----------
      if (args.kind === "guardDuty") {
        const target = guardTargetById(c.guardTargetId ?? "");
        if (!target) { hint(state, c.lifeNo, "本世还没有落定守护目标——守护目标在降生当刻定下，老存档的本世暂无此约，下一世自会落定。"); await saveState(ctx, state); return toResponse(state); }
        if (c.guardStatus) {
          hint(state, c.lifeNo, c.guardStatus === "kept"
            ? `「${target.name}」已经护住了——这一世的守护之约已了，不必再决断一次。`
            : `「${target.name}」已经失守、本世线索断档——这一世的守护之约已成定局，下一世重来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "guard-duty", c.totalMonths));
        const roll = rng.int(1, 150);
        const bonus = Math.floor(c.might / STORY_ARC2.guard.mightPerPoint);
        const total = roll + bonus;
        if (total >= STORY_ARC2.guard.dc) {
          c.guardStatus = "kept";
          recordClue(state, "guard", `守护 · ${target.name}`, `你护住了「${target.name}」。${target.desc}`, target.name);
          pushLog(state, c.lifeNo, "mainline", `🛡️ 守护决断 · ${target.name}：妖患压境，你提剑迎了上去（掷 ${roll} + 战力 ${bonus} = ${total}，须 ≥ ${STORY_ARC2.guard.dc}）——护住了。${target.desc}（守护线索已记入线索日志；这一世的故事，从「护住」开始讲。）`);
        } else {
          c.guardStatus = "lost";
          c.guardBroken = true;
          pushLog(state, c.lifeNo, "mainline", `🛡️ 守护决断 · ${target.name}：妖患压境，你拼尽全力仍差了一线（掷 ${roll} + 战力 ${bonus} = ${total}，须 ≥ ${STORY_ARC2.guard.dc}）——没能护住。本世线索断档：寻访与纠葛线索这一世不再入账，下一世重查（已集的 ${state.mainline.shards} 枚碎片一枚不清——断的只是这一世的线）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-516 主线抉择 ----------
      if (args.kind === "storyChoice") {
        const point = storyChoicePointById(id);
        if (!point) { hint(state, c.lifeNo, "主线抉择只有配置表上的那几个关口——旁的岔路不算数（抉择点在主线续章面板里）。"); await saveState(ctx, state); return toResponse(state); }
        const chosen = c.storyChoices ?? [];
        if (chosen.some((s) => s.startsWith(`${point.id}:`))) { hint(state, c.lifeNo, `「${point.title}」这一关你已经抉择过了——落子无悔，本世不再改口（下一世重走此路时再选）。`); await saveState(ctx, state); return toResponse(state); }
        const opt = point.options.find((o) => o.id === (args.subId ?? ""));
        if (!opt) { hint(state, c.lifeNo, `「${point.title}」的选项只有三条，挑一条再落子。`); await saveState(ctx, state); return toResponse(state); }
        c.storyChoices = [...chosen, `${point.id}:${opt.id}`];
        if (opt.fame > 0) gainFame(state, opt.fame);
        const stanceName = opt.stance === "guard" ? "守正" : opt.stance === "rebel" ? "逆天" : "逍遥";
        pushLog(state, c.lifeNo, "mainline", `⚖️ 主线抉择 · ${point.title}：${point.text}你选了——「${opt.label}」（走向：${stanceName}${opt.fame > 0 ? `；此事传开，江湖声望 +${opt.fame}（名望按月封顶、走既有通道），当前声望档「${fameTierNameOf(c.fame ?? 0)}」` : ""}。抉择攒够了，结局自会显形。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-519 丹田修复链 ----------
      if (args.kind === "repairStep") {
        if (!isNoRoot(c)) { hint(state, c.lifeNo, "丹田修复链只对丹田破碎的无灵根开局——你灵根完好，没有要修的东西（弱开局才有这条明路）。"); await saveState(ctx, state); return toResponse(state); }
        const done = c.repairSteps ?? 0;
        const step = repairStepAt(done);
        if (!step) { hint(state, c.lifeNo, "修复链五步已经走完了——丹田重生，这一世的弱开局正式翻篇。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < step.realmMin) { hint(state, c.lifeNo, `修复第 ${done + 1} 步「${step.name}」要先修到${step.realmMin === 1 ? "筑基" : "金丹"}境——根基未稳，硬修只会再碎一次。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < step.stones) { hint(state, c.lifeNo, `修复第 ${done + 1} 步「${step.name}」要 ${step.stones} 灵石的材料钱，你囊里只有 ${c.stones}——先攒够再来。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= step.stones;
        c.repairSteps = done + 1;
        recordClue(state, "repair", `丹田修复 · 第${done + 1}步 ${step.name}`, step.desc, "修复目标链");
        pushLog(state, c.lifeNo, "mainline", `🩹 丹田修复 · 第 ${done + 1}/${STORY_ARC2.repair.steps.length} 步「${step.name}」：${step.desc}（灵石 −${step.stones}；主线进度已记入线索日志。）`);
        if (c.repairSteps >= STORY_ARC2.repair.steps.length) {
          grantVerifiedShards(state, 1);
          pushLog(state, c.lifeNo, "mainline", `🩹 修复链走完：丹田重生那一刻，一段被弱开局压住的前世记忆浮了上来——拼回了一枚记忆碎片（走既有碎片发放通道、与各来源同池、总数封顶 ${MAINLINE_TOTAL_SHARDS}）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-520 打破不朽循环 ----------
      if (args.kind === "breakCycle") {
        if (state.cycleBroken) { hint(state, c.lifeNo, "不朽循环已经被你打破过一次了——那一片叶子落去了别处，往后的故事都是新写的。"); await saveState(ctx, state); return toResponse(state); }
        if (state.mainline.shards < MAINLINE_TOTAL_SHARDS) { hint(state, c.lifeNo, `打破循环要先集齐 ${MAINLINE_TOTAL_SHARDS} 枚记忆碎片、把巨树的 lore 读全——你如今集了 ${state.mainline.shards} 枚，还差 ${MAINLINE_TOTAL_SHARDS - state.mainline.shards} 枚。`); await saveState(ctx, state); return toResponse(state); }
        if (!c.finaleRoute) { hint(state, c.lifeNo, "打破循环之前，先在大乘之后把本世终局路线定下来（成仙还是成魔，主线纵深面板里选）——站位不定，手落不下去。"); await saveState(ctx, state); return toResponse(state); }
        state.cycleBroken = true;
        state.reincarnationPoints = (state.reincarnationPoints ?? 0) + STORY_ARC2.finaleGoal.rewardPoints;
        recordClue(state, "finale", "终局 · 打破不朽循环", "你把这一轮的叶，落向了别处。巨树仍在，循环已破——从今往后，每一世都是新写的。", "巨树");
        pushLog(state, c.lifeNo, "mainline", `🌳 打破不朽循环：九枚碎片在掌心拼成一片完整的叶，终局路线「${c.finaleRoute === "demon" ? "灭世成魔" : "修道成仙"}」是你站定的位置——你伸出手，把这一轮的叶落向了别处。巨树仍在，循环已破（传承点 +${STORY_ARC2.finaleGoal.rewardPoints} 已入账；此事一世一次、跨世留痕）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
