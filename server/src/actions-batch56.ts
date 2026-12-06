// 轮回修仙跑团 — 第 56 批动作：主线收官——改写前世
// （U-525：集满 9 枚碎片后一次、纯叙事奖励，既有集满奖
// 励一字不动）、祖符收集（U-528：身在祖符散落地点即可拾
// 取该符、跨世每符一次；集齐 8 枚成道、得配置传承点一
// 次）、掌门记事册（U-533：每世至多补写一页、按页序逐页
// 揭开、末页即门派覆灭真相）、终局双路线（U-537：须集满
// 碎片且已定 U-508 终局路线，本世二选一落定不改）、信物
// 寻回（U-540：上一世留下的信物在其藏处寻回、得线索与名
// 望）、代行神职（U-541：每世至多代行一职集一枚神职碎
// 片、按序须达境界门，集满 9 枚封神得配置传承点）。
// U-523 飞升剧情 / U-535 爬升线 / U-536 必死节点 / U-539
// 身份加成在 state 钩子落定（ascendAfterBreakthrough /
// checkDeath / resolveFight / grantVerifiedShards）；
// U-527 至宝线索 / U-529 篡改揭示 / U-538 碎片分线为配置
// + respond 按碎片数派生，无独立动作。数值与文案全在配
// 置表 content/story-arc3.json；本批动作全确定性结算、零
// 新增随机，rngSeq 零挤动。柜台动作不耗行动点、不推进
// 月份。

import { defineAction, z } from "@hatch/space-sdk";
import {
  MAINLINE_TOTAL_SHARDS, STORY_ARC3, ancestralRuneAtLocation, chroniclePageAt, godFragmentAt, grandRouteById, keepsakeById,
} from "./data";
import {
  gainFame, loadState, notePendingEventBlock, pushLog, recordClue, saveState,
  type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch56Actions = {

  storyArc3: defineAction({
    description: "主线收官（第 56 批）：rewritePast 改写前世（U-525：须集满 9 枚碎片、一生一次、纯叙事奖励）；runeSeek 拾取祖符（U-528：须身在该符散落地点，跨世每符一次，集齐 8 枚成道得传承点）；chronicleWrite 补写掌门记事册（U-533：每世至多一页、逐页揭开）；grandRoute 终局双路线（U-537：itemId 为路线 id，须集满碎片且已定终局路线，本世落定不改）；followKeepsake 寻回信物（U-540：须身在信物藏处、信物须为上一世所留）；godDuty 代行神职（U-541：每世至多一职、按序须达境界门，集满 9 枚封神得传承点）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["rewritePast", "runeSeek", "chronicleWrite", "grandRoute", "followKeepsake", "godDuty"]),
      itemId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const shards = state.mainline.shards;

      // ---------- U-525 改写前世 ----------
      if (args.kind === "rewritePast") {
        if (state.pastRewritten) { hint(state, c.lifeNo, "前世已经改写过一次了——那一枪打回去之后，往后的每一页批注末尾都多了那行小字。不必再改，也不该再改。"); await saveState(ctx, state); return toResponse(state); }
        if (shards < MAINLINE_TOTAL_SHARDS) { hint(state, c.lifeNo, `改写前世要先集满 ${MAINLINE_TOTAL_SHARDS} 枚记忆碎片——枪口对着过去的人，手里得先攥齐全部的过去。你如今集了 ${shards} 枚，还差 ${MAINLINE_TOTAL_SHARDS - shards} 枚。`); await saveState(ctx, state); return toResponse(state); }
        state.pastRewritten = true;
        recordClue(state, "rewrite", STORY_ARC3.rewritePast.title, STORY_ARC3.rewritePast.text, "前世之谜");
        pushLog(state, c.lifeNo, "mainline", `🔫 ${STORY_ARC3.rewritePast.title}：${STORY_ARC3.rewritePast.text}（改写前世只作叙事奖励：集满碎片的既有奖励一字未动；此事一生一次、跨世留痕。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-528 祖符收集 ----------
      if (args.kind === "runeSeek") {
        const rune = ancestralRuneAtLocation(c.locationId);
        if (!rune) { hint(state, c.lifeNo, "此地没有祖符的气息——八大祖符各散一处，得到它们散落的地方才寻得见（主线收官面板里有散落地点）。"); await saveState(ctx, state); return toResponse(state); }
        if ((state.runesFound ?? []).includes(rune.id)) { hint(state, c.lifeNo, `「${rune.name}」已经在你识海里了——祖符一人一枚、多世不重复，这一处不必再寻。`); await saveState(ctx, state); return toResponse(state); }
        state.runesFound = [...(state.runesFound ?? []), rune.id];
        recordClue(state, "rune", `祖符 · ${rune.name}`, rune.text, rune.name);
        pushLog(state, c.lifeNo, "mainline", `🀄 祖符入手 · ${rune.name}（${state.runesFound.length}/${STORY_ARC3.runes.runes.length}）：${rune.text}`);
        if (state.runesFound.length >= STORY_ARC3.runes.runes.length) {
          state.reincarnationPoints = (state.reincarnationPoints ?? 0) + STORY_ARC3.runes.completeRewardPoints;
          pushLog(state, c.lifeNo, "mainline", `🀄 八符集齐 · 成道：八大祖符在识海里排成一圈缓缓转动——收集式主线的尽头不是一件宝物，是你走遍八处的这双脚（传承点 +${STORY_ARC3.runes.completeRewardPoints} 已入账）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-533 掌门记事册 ----------
      if (args.kind === "chronicleWrite") {
        const done = state.chroniclePages ?? 0;
        const page = chroniclePageAt(done);
        if (!page) { hint(state, c.lifeNo, "记事册的残页已经补齐了——门派覆灭的真相就在最后一页上，你读过了。册子合上时比打开时轻，因为有些事，知道了就不必再背着。"); await saveState(ctx, state); return toResponse(state); }
        if ((state.chronicleLastLife ?? 0) === c.lifeNo) { hint(state, c.lifeNo, "这一世已经补过一页了——记事册的规矩是一世一页：写得太急，字会替人撒谎。下一世再来补下一页。"); await saveState(ctx, state); return toResponse(state); }
        state.chroniclePages = done + 1;
        state.chronicleLastLife = c.lifeNo;
        recordClue(state, "chronicle", page.title, page.text, "掌门记事册");
        pushLog(state, c.lifeNo, "mainline", `📖 ${page.title}（记事册 ${state.chroniclePages}/${STORY_ARC3.chronicle.pages.length} 页）：${page.text}`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-537 终局双路线 ----------
      if (args.kind === "grandRoute") {
        const route = grandRouteById(args.itemId ?? "");
        if (!route) { hint(state, c.lifeNo, "终局双路线只有两条：证天道圣人，或超脱神话大罗——旁的路不在此列（主线收官面板里选）。"); await saveState(ctx, state); return toResponse(state); }
        if (c.grandRoute) { hint(state, c.lifeNo, `本世的终局大路已经定在「${grandRouteById(c.grandRoute)?.name ?? c.grandRoute}」上了——这种选择，一世只落一次子（下一世重新抉择）。`); await saveState(ctx, state); return toResponse(state); }
        if (shards < MAINLINE_TOTAL_SHARDS) { hint(state, c.lifeNo, `站到圣人/大罗的岔路口之前，先集满 ${MAINLINE_TOTAL_SHARDS} 枚碎片、把前世之谜走到尽头——你如今集了 ${shards} 枚。`); await saveState(ctx, state); return toResponse(state); }
        if (!c.finaleRoute) { hint(state, c.lifeNo, "先在大乘之后把本世终局路线定下来（成仙还是成魔，主线纵深面板里选）——小归处未定，大归处无从谈起。"); await saveState(ctx, state); return toResponse(state); }
        c.grandRoute = route.id;
        recordClue(state, "finale", `终局大路 · ${route.name}`, route.desc, "终局双路线");
        pushLog(state, c.lifeNo, "mainline", `🌌 终局双路线落定 · ${route.name}：${route.desc}（本世落定不改；路线只定归处，渡劫判定一字不改。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-540 信物寻回 ----------
      if (args.kind === "followKeepsake") {
        const keep = state.keepsakeId ? keepsakeById(state.keepsakeId) : undefined;
        if (!keep || (state.keepsakeFromLife ?? 0) < 1) { hint(state, c.lifeNo, "还没有上一世留下的信物——等有一世陨落，它自会把信物留在某处，等下一世的你去寻。"); await saveState(ctx, state); return toResponse(state); }
        if (state.keepsakeClaimed) { hint(state, c.lifeNo, `「${keep.name}」已经寻回过了——那段约续上之后，信物就只是件寻常旧物了，余下的路它陪你走，不必再『寻』一次。`); await saveState(ctx, state); return toResponse(state); }
        if ((state.keepsakeFromLife ?? 0) >= c.lifeNo) { hint(state, c.lifeNo, "这件信物是本世的你留下的——自己留给自己的东西不算线索，得等下一世的你来寻。"); await saveState(ctx, state); return toResponse(state); }
        if (c.locationId !== keep.locationId) { hint(state, c.lifeNo, `「${keep.name}」不在此处——它留在上一世说好的地方（主线收官面板里标了藏处），赶到那里才能寻回。`); await saveState(ctx, state); return toResponse(state); }
        state.keepsakeClaimed = true;
        if (STORY_ARC3.keepsakes.rewardFame > 0) gainFame(state, STORY_ARC3.keepsakes.rewardFame);
        recordClue(state, "keepsake", `前世信物 · ${keep.name}`, keep.text, keep.name);
        pushLog(state, c.lifeNo, "mainline", `🎐 信物寻回 · ${keep.name}（第 ${state.keepsakeFromLife} 世所留）：${keep.text}（未了之约已续：名望 +${STORY_ARC3.keepsakes.rewardFame}，走既有名望通道、按月封顶。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-541 代行神职 ----------
      if (args.kind === "godDuty") {
        if (state.godSealed) { hint(state, c.lifeNo, "你已经封过神了——九职集齐、神龛已立，代行神职这条轻主线走到头了。往后的每一世，值夜与巡河都只是寻常日子。"); await saveState(ctx, state); return toResponse(state); }
        if ((state.godLastLife ?? 0) === c.lifeNo) { hint(state, c.lifeNo, "这一世已经代行过一职了——神职是一世一职慢慢攒的，贪多只会把信任攒薄。下一世再行下一职。"); await saveState(ctx, state); return toResponse(state); }
        const frag = godFragmentAt(state.godFragments ?? 0);
        if (!frag) { hint(state, c.lifeNo, "神职碎片已经集齐了——只差封神落定（再行一职即触发是旧话；如今碎片已满，封神已在上一职落定）。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < frag.realmMin) { hint(state, c.lifeNo, `下一职「${frag.name}」要先修到境界序号 ${frag.realmMin}——神职认的不只是善心，还有扛得起这职位的肩膀。`); await saveState(ctx, state); return toResponse(state); }
        state.godFragments = (state.godFragments ?? 0) + 1;
        state.godLastLife = c.lifeNo;
        recordClue(state, "god", frag.name, frag.text, "代行神职");
        pushLog(state, c.lifeNo, "mainline", `🏮 ${frag.name}（神职碎片 ${state.godFragments}/${STORY_ARC3.godhood.fragments.length}）：${frag.text}`);
        if (state.godFragments >= STORY_ARC3.godhood.fragments.length) {
          state.godSealed = true;
          state.reincarnationPoints = (state.reincarnationPoints ?? 0) + STORY_ARC3.godhood.rewardPoints;
          pushLog(state, c.lifeNo, "mainline", `🏮 封神：九职集齐，神龛已立——你没有等来金册玉牒，只把名字签在神龛最下方（传承点 +${STORY_ARC3.godhood.rewardPoints} 已入账；封神跨世留痕）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
