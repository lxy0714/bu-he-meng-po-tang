// 轮回修仙跑团 — 第 54 批动作：主线纵深——凭吊前世尸体
// （U-504：陨落当刻 checkDeath 已把现场留在 GameState
// .corpseSite，下世到该地点凭吊读留音、得线索，一处现场
// 只凭吊一次）、寻山访水（U-506：到配置地点寻访身世线索，
// 跨世每地点一次、集齐节奏档经 grantVerifiedShards 给主线
// 碎片——与既有碎片通道同口径、总数封顶 9）、终局路线抉
// 择（U-508：大乘后渡劫前二选一——修道成仙 / 灭世成魔，
// 本世选定、只定路线不改渡劫判定）、强敌放过（U-509：纠
// 葛名册敌手在当前地点出没时可放它一条生路、不战而得同
// 一段纠葛线索；击败一途的掉落在 state.resolveFight 胜场
// 分支）。U-501 节奏锚点（升境当刻在 state 突破路径呈现）
// / U-502 碎片逐枚叙事 / U-503 时间×地点拼图分布 / U-510
// 三族立场分章均为配置 + respond 下发展示，无独立动作。
// 数值与文案全在配置表 content/story-arc.json；本文件无新
// 增随机（零 rng 取号、零挤动）。柜台动作不耗行动点、不
// 推进月份。

import { defineAction, z } from "@hatch/space-sdk";
import {
  ENEMIES, MAINLINE_TOTAL_SHARDS, STORY_ARC, locById, seekSiteByLocation, storyFoeById,
} from "./data";
import {
  grantVerifiedShards, loadState, notePendingEventBlock, pushLog, recordClue, saveState,
  type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch54Actions = {

  storyArc: defineAction({
    description: "主线纵深（第 54 批）：visitCorpse 凭吊前世尸体（U-504：须身在尸体现场所在地点，读语音日志得线索、一处现场只凭吊一次）；seekClue 寻山访水（U-506：须身在配置寻访地点，跨世每地点得一条身世线索，集满每 seekShardEvery 处经既有碎片通道给 1 枚主线碎片）；chooseFinale 定终局路线（U-508：itemId 为路线 id，大乘境后可选定本世终局路线——修道成仙/灭世成魔，只定路线不改渡劫判定）；foeSpare 放过纠葛强敌（U-509：itemId 为敌手 id，须该敌手在当前地点出没，不战而得其前世纠葛线索，与击败掉落共用本世一次口径）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["visitCorpse", "seekClue", "chooseFinale", "foeSpare"]),
      itemId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const id = args.itemId ?? "";

      // ---------- U-504 凭吊前世尸体 ----------
      if (args.kind === "visitCorpse") {
        const site = state.corpseSite;
        if (!site) { hint(state, c.lifeNo, "还没有前世尸体现场可凭吊——上一世的尸身尚未留下，或已被岁月磨平了。"); await saveState(ctx, state); return toResponse(state); }
        if (site.claimed) { hint(state, c.lifeNo, `第${site.lifeNo}世的尸体现场你已经凭吊过了——留音听过、线索记下，不必再扰亡者清净。`); await saveState(ctx, state); return toResponse(state); }
        if (c.locationId !== site.locationId) {
          const locName = locById(site.locationId)?.name ?? site.locationId;
          hint(state, c.lifeNo, `前世尸体在「${locName}」——你陨落在那里的那一世，尸身与留音都留在原地。先赶到「${locName}」，再行凭吊。`);
          await saveState(ctx, state); return toResponse(state);
        }
        site.claimed = true;
        const logText = STORY_ARC.corpseLogs[site.logIndex]?.text ?? STORY_ARC.corpseLogs[0]!.text;
        const locName = locById(site.locationId)?.name ?? site.locationId;
        recordClue(state, "corpse", `前世尸体 · 第${site.lifeNo}世`, logText, locName);
        pushLog(state, c.lifeNo, "mainline", `🪦 凭吊前世尸体：在「${locName}」，你找到了第${site.lifeNo}世的自己——尸身早已化尘，唯留音犹在。${logText}（线索已记入线索日志；死亡现场只留信息，不留宝物——这是轮回给活人的唯一优待。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-506 寻山访水揭身世 ----------
      if (args.kind === "seekClue") {
        // 第 55 批 U-511：本世守护失守、线索断档——寻访线索
        // 不入账（断档只影响该世线索，下一世重查）。
        if (c.guardBroken) { hint(state, c.lifeNo, "本世守护已失、线索断档——这一世再寻访，身世线索也记不进去了。等下一世重查吧（已集碎片不清空）。"); await saveState(ctx, state); return toResponse(state); }
        const siteDef = seekSiteByLocation(c.locationId);
        const locName = locById(c.locationId)?.name ?? c.locationId;
        if (!siteDef) { hint(state, c.lifeNo, `「${locName}」没有可寻访的身世线索——寻访清单上的地点在主线纵深面板里写明了，去那些地方再试。`); await saveState(ctx, state); return toResponse(state); }
        const found = state.seekCluesFound ?? [];
        if (found.includes(siteDef.locationId)) { hint(state, c.lifeNo, `「${siteDef.title}」这条身世线索你已经寻得了——同一处线索只认第一次寻访，余下的去别处找。`); await saveState(ctx, state); return toResponse(state); }
        state.seekCluesFound = [...found, siteDef.locationId];
        const total = state.seekCluesFound.length;
        recordClue(state, "seek", `寻访身世 · ${siteDef.title}`, siteDef.text, locName);
        pushLog(state, c.lifeNo, "mainline", `🧭 寻山访水 · ${siteDef.title}：${siteDef.text}（身世线索 ${total}/${STORY_ARC.seekSites.length}，已记入线索日志。）`);
        if (total % STORY_ARC.seekShardEvery === 0) {
          grantVerifiedShards(state, 1);
          pushLog(state, c.lifeNo, "mainline", `🧩 寻访有成：${total} 条身世线索彼此印证，拼回了一枚记忆碎片（寻访每满 ${STORY_ARC.seekShardEvery} 处给 1 枚、与既有碎片同池、总数封顶 ${MAINLINE_TOTAL_SHARDS}）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-508 终局路线抉择 ----------
      if (args.kind === "chooseFinale") {
        const route = STORY_ARC.finale.routes.find((r) => r.id === id);
        if (!route) { hint(state, c.lifeNo, "终局路线只有两条——修道成仙，或灭世成魔；旁的路，劫前不算数。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < STORY_ARC.finale.unlockRealmIdx) {
          hint(state, c.lifeNo, `终局路线要在大乘境之后、渡劫之前才定得下来——你如今止步${c.realmIdx} 境，劫都没影，谈终局太早。先修到大乘再说。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.finaleRoute ?? "") === route.id) { hint(state, c.lifeNo, `你本世的终局路线已经定为「${route.name}」——劫前抉择，一经落定不改（要改，等下一世）。`); await saveState(ctx, state); return toResponse(state); }
        if (c.finaleRoute) {
          const cur = STORY_ARC.finale.routes.find((r) => r.id === c.finaleRoute);
          hint(state, c.lifeNo, `你本世已定下终局路线「${cur?.name ?? c.finaleRoute}」——劫前抉择落定不改，这一世就照这条路走到底。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.finaleRoute = route.id;
        pushLog(state, c.lifeNo, "mainline", `🌌 终局抉择：渡劫之前，你先把这一世的终局定了下来——「${route.name}」。${route.desc}（路线只定归处，渡劫判定一字不改；飞升/陨落之后，下一世重新抉择。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-509 放过纠葛强敌 ----------
      if (args.kind === "foeSpare") {
        // 第 55 批 U-511：断档之世放过强敌也不得线索。
        if (c.guardBroken) { hint(state, c.lifeNo, "本世守护已失、线索断档——这一世纵然放过它，那段前世纠葛也记不下来。下一世重查。"); await saveState(ctx, state); return toResponse(state); }
        const foe = storyFoeById(id);
        const enemy = ENEMIES.find((e) => e.id === id);
        if (!foe || !enemy) { hint(state, c.lifeNo, "能放的只有纠葛名册上的强敌——寻常敌手不在此列（名册在主线纵深面板里）。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.foeClues ?? []).includes(id)) { hint(state, c.lifeNo, `「${enemy.name}」的前世纠葛你已经了结过了（击败或放过，只记一次）——同一段纠葛，本世不再重复掉落。`); await saveState(ctx, state); return toResponse(state); }
        if (!enemy.locations.includes(c.locationId)) {
          const names = enemy.locations.map((l) => locById(l)?.name ?? l).join("、");
          hint(state, c.lifeNo, `「${enemy.name}」不在此处出没——它在${names}一带活动，去那里才能遇上它、谈放不放。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.foeClues = [...(c.foeClues ?? []), id];
        recordClue(state, "foe", `强敌纠葛 · ${foe.title}`, foe.clue, enemy.name);
        pushLog(state, c.lifeNo, "mainline", `🕊️ 放过强敌 · ${foe.title}：你收了剑，放「${enemy.name}」离去——它临去时回望的那一眼，把一段前世纠葛留给了你。${foe.clue}`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
