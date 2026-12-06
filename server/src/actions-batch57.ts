// 轮回修仙跑团 — 第 57 批动作：宗门去留与结算路线——叛出
// （U-147：随时叛出、按 U-164 结算惩罚）、判门跳槽（U-146：
// 学完本门全部绝学后判门）、自创绝技（U-148：汇集两个以上
// 门派/流派的绝学合成、消耗各源绝学使用点数、单独修炼攒
// 点）、卧底（U-181：潜入他宗积功名、原宗门事务冻结、暴
// 露被逐走 U-164）、化名双身份（U-182：立化名、切换耗行
// 动点、暗中行事攒声望、可能败露）、结算路线（U-055 迁徙
// 重建选路、U-060 气运兑换带回）。U-164 剥离本體在 state
// 的 applySectExile（叛出/判门/被逐三路共用）；U-054 重建
// 记账在 buildReincarnation、教训加成落点在 actions-batch32
// 的 rebuildBuild；U-079 死亡间隙对话与赠礼在 buildRein-
// carnation 落定。数值与文案全在配置表 content/sect-turn-
// coat.json；本批新增随机（绝技命名/卧底暴露/化名行事）全
// 走只读快照种子（存档 id + 世号 + 累计月份），不取全局
// rngSeq、不挤动既有序列。在世动作耗行动点/月数走既有通
// 道；结算动作不耗行动点、不推进月份。

import { defineAction, z } from "@hatch/space-sdk";
import {
  SECT_ARCHIVE, SECT_TURNCOAT, fortuneItemById, migrationTierFor, schoolOfTechnique, techById, undercoverTargetById,
} from "./data";
import {
  advanceActionMonths, applySectExile, checkDeath, customArtBonusPctOf, learnedRouteTechsOf, learnedTechniqueIdsOf,
  loadState, notePendingEventBlock, pushLog, recordTechniqueLearned, saveState, spendActionPoints,
  techEffectiveBonusPctOf, techProgressOf, SAVE_ID,
  type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

/** U-148：功法所属的「门派/流派」池——青云专属池为一门、四流派池各为一门；不归任何池的（如九秘）不算门派绝学。 */
function artPoolOf(techniqueId: string): string | null {
  if (SECT_ARCHIVE.routeTechniqueIds.includes(techniqueId)) return "qingyun";
  return schoolOfTechnique(techniqueId)?.id ?? null;
}
function artPoolName(pool: string): string {
  if (pool === "qingyun") return "青云";
  return { sword: "剑修", demon: "魔修", body: "体修", law: "法修" }[pool] ?? pool;
}

export const batch57Actions = {

  sectTurncoat: defineAction({
    description: "宗门去留（第 57 批）：leave 叛出宗门（U-147：随时可叛、按 U-164 剥离加成并记跨世惩罚记录）；defect 判门跳槽（U-146：须学完本门全部绝学）；createArt 自创绝技（U-148：须集两个以上门派/流派的绝学、扣各源绝学使用点数、加成封顶）；artPractice 单独修炼自创绝技攒点（U-148）；coverStart 接卧底任务潜入他宗（U-181：itemId 为目标宗门 id）、coverWork 办卧底差事积功名（有暴露之险、暴露走 U-164 被逐）、coverAbort 放弃卧底；aliasStart 立化名第二身份（U-182）、aliasSwitch 切换身份（耗行动点）、aliasAct 以化名暗中行事（攒声望换灵石、可能败露）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["leave", "defect", "createArt", "artPractice", "coverStart", "coverWork", "coverAbort", "aliasStart", "aliasSwitch", "aliasAct"]),
      itemId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const TC = SECT_TURNCOAT;

      // ---------- U-147 叛出宗门 ----------
      if (args.kind === "leave") {
        if (!c.sectRankId) { hint(state, c.lifeNo, "你本就不在任何宗门名册上——无门可叛。先去青云山门拜入，进了门，才谈得上出门。"); await saveState(ctx, state); return toResponse(state); }
        if (c.undercover) { hint(state, c.lifeNo, "你正顶着卧底的身份在外行事——先把卧底这摊事了结（办满功名或放弃），再谈叛门。半途撂挑子，两边都不会认你。"); await saveState(ctx, state); return toResponse(state); }
        const note = applySectExile(state, c, "betray");
        pushLog(state, c.lifeNo, "sect", `🚪 叛出宗门：你把弟子令牌放在测灵台上，转身下山——${note}散修的日子自在，可自在从来都是有价的。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-146 判门跳槽 ----------
      if (args.kind === "defect") {
        if (!c.sectRankId) { hint(state, c.lifeNo, "判门的前提是身在门中——你如今是散修一个，无门可判。"); await saveState(ctx, state); return toResponse(state); }
        if (c.undercover) { hint(state, c.lifeNo, "卧底未了，判门免谈——先了结卧底身份。"); await saveState(ctx, state); return toResponse(state); }
        const learned = learnedRouteTechsOf(c);
        const total = SECT_ARCHIVE.routeTechniqueIds.length;
        if (learned.length < total) {
          const missing = SECT_ARCHIVE.routeTechniqueIds.filter((id) => !learned.includes(id)).map((id) => techById(id)?.name ?? id);
          hint(state, c.lifeNo, `判门跳槽的规矩是「拿完绝学再走」——本门绝学共 ${total} 门，你学了 ${learned.length} 门，还差${missing.map((n) => `《${n}》`).join("、")}。绝学没拿全就走，那叫叛逃，不叫判门。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const note = applySectExile(state, c, "defect");
        pushLog(state, c.lifeNo, "sect", `🎓 判门跳槽：本门 ${total} 门绝学你已尽数拿全——按江湖规矩，这叫学成判门，不叫背叛。${note}高阶的门派还在前头：职位与声望，都得重新挣起。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-148 自创绝技 ----------
      if (args.kind === "createArt") {
        if (c.customArt) { hint(state, c.lifeNo, `你已经有一门自创绝技《${c.customArt.name}》了——绝技贵精不贵多，先把这一门修到精通再说。`); await saveState(ctx, state); return toResponse(state); }
        const cfg = TC.createArt;
        // 按池分组：每池取已学绝学里使用点数最足、且够付合成代价的一门作来源。
        const byPool = new Map<string, { id: string; points: number }>();
        for (const id of learnedTechniqueIdsOf(c)) {
          const pool = artPoolOf(id);
          if (!pool) continue;
          const pts = techProgressOf(c, id).points;
          if (pts < cfg.costPointsPerSource) continue;
          const cur = byPool.get(pool);
          if (!cur || pts > cur.points) byPool.set(pool, { id, points: pts });
        }
        if (byPool.size < cfg.minPools) {
          hint(state, c.lifeNo, `自创绝技要汇集百家之长：须在 ${cfg.minPools} 个以上门派/流派各学得至少一门绝学、且每门绝学的使用点数攒够 ${cfg.costPointsPerSource}（合成要耗去这些点数）——你目前够格的来源只有 ${byPool.size} 门。跨世把别派的绝学赎回来学、把点数练足，再来合成。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const sources = [...byPool.entries()];
        let bonusSum = 0;
        for (const [, s] of sources) {
          const tech = techById(s.id);
          if (tech) bonusSum += techEffectiveBonusPctOf(c, tech);
          const cur = techProgressOf(c, s.id);
          if (!c.techProgress) c.techProgress = {};
          const entry = { points: Math.max(0, cur.points - cfg.costPointsPerSource), mastered: cur.mastered, ...(cur.relearned ? { relearned: true, relearnImprint: cur.relearnImprint } : {}) };
          c.techProgress[s.id] = entry;
        }
        const bonusPct = Math.min(cfg.bonusCapPct, Math.floor(bonusSum * cfg.bonusFactorPct / 100));
        const nameRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "create-art", c.totalMonths));
        const name = nameRng.item(cfg.names);
        c.customArt = { name, bonusPct, sourceIds: sources.map(([, s]) => s.id), points: 0, mastered: false };
        pushLog(state, c.lifeNo, "sect", `✨ 自创绝技：你把${sources.map(([p, s]) => `${artPoolName(p)}的《${techById(s.id)?.name ?? s.id}》`).join("与")}拆开、揉碎、再捏到一处——耗去每门绝学 ${cfg.costPointsPerSource} 点使用点数（原绝学保留、点数另练），捏出一门只属于你的《${name}》：修炼加成 +${bonusPct}%（按来源加成折算并封顶 ${cfg.bonusCapPct}%，绝技本身不改任何判定阈值）。它还嫩得很，得单独修炼攒点，修满 ${cfg.totalPoints} 点臻至精通再升一档。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-148 绝技单独修炼 ----------
      if (args.kind === "artPractice") {
        const art = c.customArt;
        if (!art) { hint(state, c.lifeNo, "你还没有自创绝技——先汇集两门以上的绝学合成一门，再来单独修炼。"); await saveState(ctx, state); return toResponse(state); }
        const cfg = TC.createArt;
        if (art.mastered) { hint(state, c.lifeNo, `《${art.name}》已经修至精通——绝技这条路你走到头了，它的加成（+${customArtBonusPctOf(c)}%）自会跟着你。`); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "cultivate")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "cultivate");
        art.points = Math.min(cfg.totalPoints, art.points + cfg.practiceGain);
        if (art.points >= cfg.totalPoints && !art.mastered) {
          art.mastered = true;
          pushLog(state, c.lifeNo, "sect", `✨ 绝技精通：《${art.name}》修满 ${cfg.totalPoints} 点，臻至精通——修炼加成自 +${art.bonusPct}% 升至 +${customArtBonusPctOf(c)}%（精通升档）。这门功夫从此在江湖上只有一个出处：你。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `✨ 修炼绝技：闭门把《${art.name}》从头到尾走了一遍（绝技进度 ${art.points}/${cfg.totalPoints} 点）——它不挂在任何门派的传承里，全靠你自己一寸一寸磨。`);
        }
        checkDeath(state, "修炼自创绝技时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-181 接受卧底任务 ----------
      if (args.kind === "coverStart") {
        const target = undercoverTargetById(args.itemId ?? "");
        if (!target) { hint(state, c.lifeNo, "卧底任务只对名册上那几家开（宗门去留面板里选）——旁的门派没有这条线。"); await saveState(ctx, state); return toResponse(state); }
        if (!c.sectRankId) { hint(state, c.lifeNo, "卧底是宗门派给自家弟子的差事——你先得是青云弟子，才有人把这条暗线交到你手上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.undercover) { hint(state, c.lifeNo, `你已经以卧底身份潜入「${c.undercover.sectName}」了——一条线吊着一个人，先把这一条走完。`); await saveState(ctx, state); return toResponse(state); }
        c.undercover = { sectId: target.sectId, sectName: target.sectName, merit: 0, techniqueId: target.techniqueId };
        pushLog(state, c.lifeNo, "sect", `🕵️ 卧底：戒律堂的灯亮了一夜——你接下了潜入「${target.sectName}」的任务。${target.text}（卧底期间：原宗门的差事、晋升、月俸一律冻结——明面上你只是个告假下山的弟子；积满 ${TC.undercover.meritNeed} 点功名即功成身退，宗门另有重赏；一旦暴露，按被逐论处、走 U-164 的剥离与记录。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-181 卧底差事 ----------
      if (args.kind === "coverWork") {
        const uc = c.undercover;
        if (!uc) { hint(state, c.lifeNo, "你眼下没有卧底身份——先在宗门去留面板里接一条卧底线。"); await saveState(ctx, state); return toResponse(state); }
        if (c.locationId !== "sect") { hint(state, c.lifeNo, "卧底差事要在青云山门交接——接头的人只在山门出现，你先回山门。"); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "sectChore");
        const cfg = TC.undercover;
        const roll = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "undercover", c.totalMonths));
        if (roll.chance(cfg.exposeChancePct / 100)) {
          const note = applySectExile(state, c, "expelled");
          pushLog(state, c.lifeNo, "sect", `🔥 卧底暴露：你在「${uc.sectName}」的一处破绽被人捏住了——身份文书连夜送回青云，戒律堂当众宣判：逐出山门。${note}两宗门的脸面都挂不住：这一局，你输得干干净净。`);
          checkDeath(state, "卧底暴露后寿元耗尽");
          await saveState(ctx, state); return toResponse(state);
        }
        uc.merit += cfg.meritPerWork;
        if (uc.merit >= cfg.meritNeed) {
          const tech = techById(uc.techniqueId);
          const already = learnedTechniqueIdsOf(c).includes(uc.techniqueId);
          if (!already) {
            recordTechniqueLearned(state, c, uc.techniqueId);
            if (!c.techniqueId) c.techniqueId = uc.techniqueId;
          }
          c.undercover = null;
          c.sectContrib += cfg.rewardContrib;
          pushLog(state, c.lifeNo, "sect", `🕵️ 卧底功成：功名积满——你把「${uc.sectName}」的门道誊成三册，连夜送回戒律堂，身退回山。宗门记你大功：宗门贡献 +${cfg.rewardContrib}${tech ? `；卧底这些日子偷学的《${tech.name}》也正式归你了${already ? "（本就会的，只是过了明路）" : c.techniqueId === uc.techniqueId ? "，已挂作修习中" : "，已录入你的功法进度"}——原宗门的差事、晋升、月俸自此解冻` : ""}。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `🕵️ 卧底差事：在「${uc.sectName}」又熬过一程——该看的看了、该记的记了，接头时功名 +${cfg.meritPerWork}（${uc.merit}/${cfg.meritNeed}）。身份还稳着，可每多留一天，破绽就多一分。`);
        }
        checkDeath(state, "办卧底差事时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-181 放弃卧底 ----------
      if (args.kind === "coverAbort") {
        if (!c.undercover) { hint(state, c.lifeNo, "你没有在卧的底，无须放弃。"); await saveState(ctx, state); return toResponse(state); }
        pushLog(state, c.lifeNo, "sect", `🕵️ 放弃卧底：你寻了个由头抽身回山——「${c.undercover.sectName}」那条线就此断了，已积的功名（${c.undercover.merit} 点）一笔勾销。戒律堂没说什么，只是把你的名字从那一页上划了——没惩罚，可也没有下一次了（本世可再接别的线）。原宗门事务解冻。`);
        c.undercover = null;
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-182 立化名 ----------
      if (args.kind === "aliasStart") {
        if (c.aliasIdentity && !c.aliasIdentity.exposed) { hint(state, c.lifeNo, `你已经有一个化名「${c.aliasIdentity.name}」了——一世两个影子，多了自己都认不清。`); await saveState(ctx, state); return toResponse(state); }
        if (c.aliasIdentity?.exposed) { hint(state, c.lifeNo, "你这一世的化名已经败露过了——江湖上正传着那张脸的故事，本世再立新名也是旧闻。再等下一世吧。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < TC.alias.minRealmIdx) { hint(state, c.lifeNo, `立化名行走江湖，得先有几分真本事傍身——修到境界序号 ${TC.alias.minRealmIdx} 再说（炼气期的影子，一戳就破）。`); await saveState(ctx, state); return toResponse(state); }
        const nameRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "alias", c.totalMonths));
        const name = nameRng.item(TC.alias.names);
        c.aliasIdentity = { name, rep: 0, active: false, exposed: false };
        pushLog(state, c.lifeNo, "sect", `🎭 双身份：从今夜起，江湖上多了一个叫「${name}」的人——没人知道他从哪儿来，你知道。他替你去谈那些本尊不便谈的交易、争那些本尊不便争的洞天（切换身份耗行动点；以化名暗中行事攒声望、换灵石，只是行事可能败露——败露了，化名作废、名望受损）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-182 切换身份 ----------
      if (args.kind === "aliasSwitch") {
        const al = c.aliasIdentity;
        if (!al) { hint(state, c.lifeNo, "你还没有化名——先立一个化名，才谈得上切换。"); await saveState(ctx, state); return toResponse(state); }
        if (al.exposed) { hint(state, c.lifeNo, `化名「${al.name}」已经败露作废了——那张脸，如今谁认出来都是麻烦。`); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        al.active = !al.active;
        pushLog(state, c.lifeNo, "sect", al.active
          ? `🎭 切换身份：你收起本尊的行头，换上「${al.name}」的脸——接下来暗中行事，走的都是化名的账。`
          : `🎭 切换身份：「${al.name}」退回暗处，你又是你自己了——化名攒下的声望（${al.rep}）还在那张脸的名下存着。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-182 化名行事 ----------
      if (args.kind === "aliasAct") {
        const al = c.aliasIdentity;
        if (!al) { hint(state, c.lifeNo, "没有化名，行不了暗事——先立化名。"); await saveState(ctx, state); return toResponse(state); }
        if (al.exposed) { hint(state, c.lifeNo, `化名「${al.name}」已败露——这张脸办不了事了。`); await saveState(ctx, state); return toResponse(state); }
        if (!al.active) { hint(state, c.lifeNo, `你眼下是本尊行事——先切换成化名「${al.name}」，再办暗事。`); await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        const cfg = TC.alias;
        const roll = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "alias-act", c.totalMonths));
        const dice = roll.int(1, 150);
        const total = dice + c.fortune;
        if (total >= cfg.actDc) {
          al.rep += cfg.repGain;
          const gain = cfg.stonesBase + al.rep * cfg.stonesPerRep;
          c.stones += gain;
          pushLog(state, c.lifeNo, "sect", `🎭 化名行事：「${al.name}」在暗处谈成了一笔本尊不便出面的交易（掷 ${dice} + 机缘 ${c.fortune} = ${total} ≥ ${cfg.actDc}）——灵石 +${gain}（按化名声望 ${al.rep} 折算），化名声望 +${cfg.repGain}（现 ${al.rep}）。钱货两清，无人知道这张脸的背后是谁。`);
        } else if (roll.chance(cfg.exposeChancePct / 100)) {
          al.exposed = true;
          al.active = false;
          const fameLoss = Math.min(cfg.fameLossOnExpose, Math.max(0, c.fame ?? 0));
          c.fame = Math.max(0, (c.fame ?? 0) - cfg.fameLossOnExpose);
          pushLog(state, c.lifeNo, "sect", `🔥 化名败露：「${al.name}」这一笔买卖办砸了（掷 ${dice} + 机缘 ${c.fortune} = ${total} < ${cfg.actDc}），更糟的是有人认出了那张脸背后的你——化名就此作废、本世不可再立，你的名望也跟着受损 −${fameLoss}。江湖上从此多了一段「${al.name}原来是……」的传闻。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `🎭 化名行事：「${al.name}」这一趟空手而归（掷 ${dice} + 机缘 ${c.fortune} = ${total} < ${cfg.actDc}）——对方精得很，没上钩；好在脸藏得严实，身份没露。`);
        }
        checkDeath(state, "以化名行事时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),

  settleRoutes: defineAction({
    description: "结算路线（第 57 批）：migration 选定/取消迁徙重建路线（U-055：放弃旧据点、下一世按迁徙次数查新灵脉档降生——聚灵阵级与随行灵石在降生时兑现）；fortuneExchange 气运兑换（U-060：itemId 为兑换条目 id，以陨落者本世所截气运换带回主世界之物——灵石/丹药/矿石/修为，降生时交付）。仅轮回结算期可用；状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["migration", "fortuneExchange"]),
      itemId: z.string().max(120).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }

      // ---------- U-055 迁徙重建选路 ----------
      if (args.kind === "migration") {
        if (re.migrationChosen) {
          re.migrationChosen = false;
          state.migrations = Math.max(0, (state.migrations ?? 0) - 1);
          pushLog(state, c.lifeNo, "birth", "🧭 迁徙重建 · 改主意：你收回了迁徙的念头——下一世还是回旧地方去，故地、旧脉、老邻居，什么都不换。");
          await saveState(ctx, state); return toResponse(state);
        }
        const nextCount = (state.migrations ?? 0) + 1;
        const tier = migrationTierFor(nextCount);
        re.migrationChosen = true;
        state.migrations = nextCount;
        pushLog(state, c.lifeNo, "birth", `🧭 迁徙重建：你决定放弃旧据点——${tier?.text ?? ""}（下一世降生时兑现：洞府聚灵阵按「${tier?.name ?? ""}」档起手${tier && tier.caveLevel > 0 ? ` ${tier.caveLevel} 级` : ""}${tier && tier.stones > 0 ? `、随行灵石 +${tier.stones}` : ""}。旧据点的好处从此与你无关，新天地的坏处也得你自己扛。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-060 气运兑换 ----------
      if (args.kind === "fortuneExchange") {
        const item = fortuneItemById(args.itemId ?? "");
        if (!item) { hint(state, c.lifeNo, "气运兑换表上没有这一条——能换的都在结算页的气运兑换区里列着。"); await saveState(ctx, state); return toResponse(state); }
        const left = (re.fortuneCarried ?? 0) - (re.fortuneSpent ?? 0);
        if (left < item.cost) { hint(state, c.lifeNo, `气运不足：「${item.name}」要 ${item.cost} 点气运，你截存的气运只剩 ${left} 点了（共截存 ${re.fortuneCarried ?? 0}、已换 ${re.fortuneSpent ?? 0}）。`); await saveState(ctx, state); return toResponse(state); }
        re.fortuneSpent = (re.fortuneSpent ?? 0) + item.cost;
        if (item.kind === "stones") re.fortuneStones = (re.fortuneStones ?? 0) + item.amount;
        else if (item.kind === "cult") re.fortuneCult = (re.fortuneCult ?? 0) + item.amount;
        else if (item.kind === "pill") {
          if (!re.fortunePills) re.fortunePills = { heal: 0, cult: 0, brk: 0 };
          const k = item.pillKind as "heal" | "cult" | "brk";
          re.fortunePills[k] = (re.fortunePills[k] ?? 0) + item.amount;
        } else if (item.kind === "ore") {
          if (!re.fortuneOres) re.fortuneOres = {};
          re.fortuneOres[item.oreId] = (re.fortuneOres[item.oreId] ?? 0) + item.amount;
        }
        pushLog(state, c.lifeNo, "birth", `🍀 气运兑换 · ${item.name}：耗气运 ${item.cost} 点（余 ${(re.fortuneCarried ?? 0) - re.fortuneSpent} 点）——${item.text}（降生时交付新一世。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
