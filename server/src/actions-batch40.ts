// 轮回修仙跑团 — 第 40 批动作：社交圈层一簇——
// NPC 话题库（U-272）、道友群社交层（U-261）、灵修三阶段
// 递进链（U-266）、痴情咒式燃命抉择（U-267）、亦师亦敌双
// 轨关系（U-268）。U-273 结算羁绊回顾网无玩家动作面（结
// 算时按真实记录合成，见 state.buildReviewWeb）。数值与文
// 案全在配置表 content/social-circle.json；本文件唯一新随
// 机是道友群消息分桶掷定，走只读快照种子（世号 + 分桶
// 键），不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
SOCIAL_CIRCLE, circleTaskById, npcById, tameBeastById, topicsForNpc,
} from "./data";
import {
SAVE_ID, advanceActionMonths, applyEffects, checkDeath, loadState, notePendingEventBlock, noteRelationInteraction, pushLog, recordClue, saveState, spendActionPoints, syncDualKind,
type CirclePost, type GameState, type Relation, type TameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function clampBond(v: number) {
  return Math.max(0, Math.min(100, v));
}

/** U-261：当前分桶键（世号 + 月份桶）——同一桶内群消息不变。 */
function circleBucketKey(lifeNo: number, totalMonths: number): string {
  return `${lifeNo}:${Math.floor(totalMonths / SOCIAL_CIRCLE.circle.refreshMonths)}`;
}

/** U-261：按分桶键以只读快照种子掷定一期群消息（闲聊/群委
 * 托/晒宝物各一，委托按当前声望过滤模板池）。 */
function genCircleFeed(lifeNo: number, totalMonths: number, fame: number): CirclePost[] {
  const cc = SOCIAL_CIRCLE.circle;
  const key = circleBucketKey(lifeNo, totalMonths);
  const rng = new SeededRng(makeSeed(SAVE_ID, lifeNo, `circle:feed:${key}`, 0));
  const chats = rng.shuffle(cc.chatLines);
  const treasures = rng.shuffle(cc.treasures);
  const tasks = rng.shuffle(cc.tasks.filter((t) => fame >= t.minFame));
  const posts: CirclePost[] = [];
  const chat0 = chats[0];
  if (chat0) posts.push({ id: `${key}#0`, npcId: chat0.npcId, kind: "chat", text: chat0.text, itemName: "", taskId: "", acted: false });
  const task0 = tasks[0];
  if (task0) {
    const poster = chats[1] ?? chat0;
    if (poster) posts.push({ id: `${key}#1`, npcId: poster.npcId, kind: "task", text: task0.name, itemName: "", taskId: task0.id, acted: false });
  } else if (chats[1]) {
    posts.push({ id: `${key}#1`, npcId: chats[1].npcId, kind: "chat", text: chats[1].text, itemName: "", taskId: "", acted: false });
  }
  const tr0 = treasures[0];
  if (tr0) posts.push({ id: `${key}#2`, npcId: tr0.npcId, kind: "treasure", text: tr0.text, itemName: tr0.itemName, taskId: "", acted: false });
  return posts.slice(0, cc.feedSize);
}

/** U-266：取（或新建）一段灵修链状态。 */
function tameOf(c: { tames?: TameState[] }, beastId: string): TameState {
  if (!Array.isArray(c.tames)) c.tames = [];
  let t = c.tames.find((x) => x.beastId === beastId);
  if (!t) {
    t = { beastId, stage: 0, bond: 0, feeds: 0, journeys: 0, gifts: 0, lastTogetherMonth: -1 };
    c.tames.push(t);
  }
  return t;
}

export const batch40Actions = {

  socialCircle: defineAction({
    description: "社交圈层（第 40 批）：topicAsk 按话题字典与 NPC 深谈（U-272：身世/功法/八卦/前世四类话题按情谊解锁、支持嵌套追问，前世话题首问投放因果线索）；circleRefresh 刷新道友群消息（U-261：按月分桶掷定，桶内不变）；circleChat 在群里搭话（U-261：发布者情谊入账）；circleTreasure 围观群友晒宝物（U-261：宝物线索入因果清单）；circleAccept 接群委托（U-261：限时探索委托，至多一单）；circleDeliver 交付群委托（U-261：灵草/矿石/灵石交付，完成涨群声望）；circleAbandon 放弃群委托（U-261：群声望小跌）；tameFeed 投喂灵修对象（U-266：第一阶段任务）；tameJourney 携灵修对象历练（U-266：第二阶段任务）；tameGift 赠礼灵修对象（U-266：第三阶段任务）；tameTogether 与灵修对象同修（U-266：灵宠阶段解锁、道侣阶段加成更高）；sacrifice 燃命抉择（U-267：以寿元或修为为代价护道侣周全、或换仇敌存活转为道友，每段关系每世一次）；dualAwaken 揭破师徒名分下的敌意开启亦师亦敌双轨（U-268：师徒情谊淡薄时可用）；dualTeach 以师礼往来养师徒轨（U-268）；dualProvoke 以敌意往来养敌对轨（U-268：主导翻转时关系类型随之翻转）；dualResolve 双轨了断（U-268：一轨达标后只留一轨、双轨消解）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["topicAsk", "circleRefresh", "circleChat", "circleTreasure", "circleAccept", "circleDeliver", "circleAbandon", "tameFeed", "tameJourney", "tameGift", "tameTogether", "sacrifice", "dualAwaken", "dualTeach", "dualProvoke", "dualResolve"]),
      relationId: z.string().min(1).max(60).optional(),
      topicId: z.string().max(60).optional(),
      postId: z.string().max(80).optional(),
      beastId: z.string().max(60).optional(),
      payWith: z.enum(["lifespan", "cultivation"]).optional(),
      keep: z.enum(["master", "enemy"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      if (c.fatePill) {
        hint(state, c.lifeNo, "💊 陨丹封情：丹田里那枚陨丹还封着你的情感——这一世你谁也亲近不起来，话题、群聊、灵修与燃命抉择都无从谈起。等修为踏入下一境、前世之谜再拼回几枚碎片，丹化了，路才重新开（条件进度见角色页）。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cfg = SOCIAL_CIRCLE;
      if (!Array.isArray(c.circleFeed)) c.circleFeed = [];
      if (!Array.isArray(c.tames)) c.tames = [];

      // U-261 群委托逾期惰性结算：任何群动作前先核对限期
      // （逾期作废、声望按配置扣减，只结算一次）。
      if (c.circleTask && c.totalMonths > c.circleTask.deadlineMonth) {
        const t = circleTaskById(c.circleTask.taskId);
        c.circleFame = (c.circleFame ?? 0) + cfg.circle.fameExpire;
        pushLog(state, c.lifeNo, "social", `💬 道友群：你接的群委托「${t?.name ?? c.circleTask.taskId}」过了限期还没交付——群里的人等得心凉，委托作废，群声望 ${cfg.circle.fameExpire}（现 ${c.circleFame}）。接下的事办不到，比不接更伤名声。`);
        c.circleTask = null;
      }

      // ---------- U-272 按话题深谈 ----------
      if (args.kind === "topicAsk") {
        const rel = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel) {
          hint(state, c.lifeNo, "这位故人不在你的名单里了。");
          await saveState(ctx, state); return toResponse(state);
        }
        const rawId = args.topicId ?? "";
        const isFollow = rawId.endsWith(":f");
        const topicId = isFollow ? rawId.slice(0, -2) : rawId;
        const topic = topicsForNpc(rel.npcId).find((t) => t.id === topicId);
        if (!topic) {
          hint(state, c.lifeNo, `${rel.name}没有这个话题——话题库里只有身世/功法/八卦/前世四类（见关系卡的话题区）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!Array.isArray(rel.topicsAsked)) rel.topicsAsked = [];
        const askedKey = isFollow ? `${topicId}:f` : topicId;
        if (isFollow && !topic.followup) {
          hint(state, c.lifeNo, `「${topic.name}」这个话题没有可追问的了——他（她）知道的，都已经说了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (isFollow && !rel.topicsAsked.includes(topicId)) {
          hint(state, c.lifeNo, `得先聊过「${topic.name}」，才好追问下去——话题是一层一层往深里聊的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const gate = isFollow ? topic.followup!.minBond : topic.minBond;
        const bondNow = rel.kind === "enemy" ? rel.bond : rel.bond;
        if (bondNow < gate) {
          hint(state, c.lifeNo, rel.kind === "enemy"
            ? `「${isFollow ? topic.followup!.name : topic.name}」——${rel.name}冷笑一声，扭过头去。这种话题，要等你们之间的仇怨（现 ${rel.bond}）……不，要等交情到 ${gate} 才谈得起来。`
            : `「${isFollow ? topic.followup!.name : topic.name}」这个话题，${rel.name}笑着岔开了——你们的情谊（现 ${rel.bond}/${gate}）还没到能聊这个的份上。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const text = isFollow ? topic.followup!.text : topic.text;
        if (rel.topicsAsked.includes(askedKey)) {
          pushLog(state, c.lifeNo, "social", `🗣️ 重温旧话 · ${rel.name}「${isFollow ? topic.followup!.name : topic.name}」：${text}（这个话题你们已经聊透了，不再重复计情谊。）`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        rel.topicsAsked.push(askedKey);
        const gain = cfg.topics.bondGain;
        if (rel.kind === "enemy") {
          rel.bond = clampBond(rel.bond - gain);
          pushLog(state, c.lifeNo, "social", `🗣️ 深谈 · ${rel.name}「${isFollow ? topic.followup!.name : topic.name}」：${text}——话说开了，横在你们之间的仇怨淡了几分（仇怨 −${gain}，现 ${rel.bond}）。`);
        } else {
          rel.bond = clampBond(rel.bond + gain);
          pushLog(state, c.lifeNo, "social", `🗣️ 深谈 · ${rel.name}「${isFollow ? topic.followup!.name : topic.name}」：${text}（情谊 +${gain}，现 ${rel.bond}）`);
        }
        if (!isFollow && topic.category === "前世") {
          rel.fate = Math.min(100, (rel.fate ?? 0) + cfg.topics.pastFateGain);
          recordClue(state, "topic", `话题 · ${rel.name}的前世线索`, `与${rel.name}深谈「${topic.name}」时记下的话，已记入因果清单：${topic.text}`, rel.name);
          pushLog(state, c.lifeNo, "social", `🧩 前世线索：这段话不像闲谈——你把它记进了因果清单（牵绊 +${cfg.topics.pastFateGain}），留待日后与记忆碎片互相印证。`);
        }
        noteRelationInteraction(c, rel);
        checkDeath(state, "与故人深谈时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-261 道友群：刷新 ----------
      if (args.kind === "circleRefresh") {
        const key = circleBucketKey(c.lifeNo, c.totalMonths);
        if (c.circleFeedKey === key && c.circleFeed.length > 0) {
          hint(state, c.lifeNo, `道友群里暂时没有新消息——群消息每 ${cfg.circle.refreshMonths} 个月换一期，下一期还得等些日子。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.circleFeed = genCircleFeed(c.lifeNo, c.totalMonths, c.circleFame ?? 0);
        c.circleFeedKey = key;
        pushLog(state, c.lifeNo, "social", `💬 道友群：新一期的群消息来了（${c.circleFeed.map((p) => p.kind === "chat" ? `${npcById(p.npcId)?.name ?? p.npcId}闲聊` : p.kind === "task" ? `群委托「${p.text}」` : `${npcById(p.npcId)?.name ?? p.npcId}晒宝`).join("、")}）。群声望现 ${c.circleFame ?? 0}——声望越高，群里越有人愿意把好委托留给你。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-261 道友群：搭话 / 晒宝围观 ----------
      if (args.kind === "circleChat" || args.kind === "circleTreasure") {
        const post = c.circleFeed.find((p) => p.id === args.postId);
        const want = args.kind === "circleChat" ? "chat" : "treasure";
        if (!post || post.kind !== want) {
          hint(state, c.lifeNo, "这条群消息已经不在这一期里了——先刷新看看新一期的群消息。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (post.acted) {
          hint(state, c.lifeNo, "这条消息你已经互动过了——同一条消息，热乎劲只有一次。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        post.acted = true;
        const poster = npcById(post.npcId);
        const rel = c.relations.find((r) => r.npcId === post.npcId);
        const gain = args.kind === "circleChat" ? cfg.circle.chatBondGain : cfg.circle.treasureBondGain;
        if (args.kind === "circleChat") {
          if (rel && rel.kind !== "enemy") {
            rel.bond = clampBond(rel.bond + gain);
            noteRelationInteraction(c, rel);
            pushLog(state, c.lifeNo, "social", `💬 群里搭话：${poster?.name ?? post.npcId}说：「${post.text}」——你在群里接了几句话茬，一来二去，情谊 +${gain}（现 ${rel.bond}）。群聊的热闹，也是交情。`);
          } else {
            pushLog(state, c.lifeNo, "social", `💬 群里搭话：${poster?.name ?? post.npcId}说：「${post.text}」——你在群里接了几句话茬。${rel ? "只是你们之间的仇怨未消，这份热乎落不到实处。" : "你们还没正式结识，这份热乎先记在群里。"}`);
          }
        } else {
          recordClue(state, "circle", `晒宝 · ${post.itemName}`, `${poster?.name ?? post.npcId}在道友群里晒宝：「${post.text}」——宝物的来历已记入因果清单，留待印证。`, poster?.name ?? post.npcId);
          if (rel && rel.kind !== "enemy") {
            rel.bond = clampBond(rel.bond + gain);
            noteRelationInteraction(c, rel);
          }
          pushLog(state, c.lifeNo, "social", `💬 围观晒宝：${poster?.name ?? post.npcId}晒出「${post.itemName}」——${post.text}你在群里捧了场${rel && rel.kind !== "enemy" ? `，情谊 +${gain}（现 ${rel.bond}）` : ""}；宝物的来历已记入因果清单。`);
        }
        checkDeath(state, "在道友群里往来时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-261 道友群：接委托 ----------
      if (args.kind === "circleAccept") {
        const post = c.circleFeed.find((p) => p.id === args.postId);
        if (!post || post.kind !== "task") {
          hint(state, c.lifeNo, "这条群委托已经不在这一期里了。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (post.acted) {
          hint(state, c.lifeNo, "这条群委托你已经接下了（或已经作废）——同一条委托只能接一次。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.circleTask) {
          hint(state, c.lifeNo, "你手上已经有一单没交付的群委托了——群里的规矩：一单一单来，先交付或放弃，再接新的。");
          await saveState(ctx, state); return toResponse(state);
        }
        const t = circleTaskById(post.taskId);
        if (!t) {
          hint(state, c.lifeNo, "这条群委托的模板已经失效了。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.circleFame ?? 0) < t.minFame) {
          hint(state, c.lifeNo, `这单委托要群声望 ${t.minFame} 才接得到（现 ${c.circleFame ?? 0}）——先在群里把名声做起来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        post.acted = true;
        c.circleTask = { taskId: t.id, posterNpcId: post.npcId, deadlineMonth: c.totalMonths + cfg.circle.taskDeadlineMonths };
        pushLog(state, c.lifeNo, "social", `💬 接下群委托：「${t.name}」——${npcById(post.npcId)?.name ?? post.npcId}在群里托的事：备齐 ${t.needName} ×${t.needCount} 来交付，报酬灵石 ${t.rewardStones}${t.rewardCult > 0 ? `、修为 ${t.rewardCult}` : ""}，限期 ${cfg.circle.taskDeadlineMonths} 个月（逾期声望 ${cfg.circle.fameExpire}）。委托转成了限时任务，别拖。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-261 道友群：交付 / 放弃 ----------
      if (args.kind === "circleDeliver" || args.kind === "circleAbandon") {
        if (!c.circleTask) {
          hint(state, c.lifeNo, "你手上没有在办的群委托——先去群里接一单。");
          await saveState(ctx, state); return toResponse(state);
        }
        const t = circleTaskById(c.circleTask.taskId);
        if (!t) { c.circleTask = null; await saveState(ctx, state); return toResponse(state); }
        if (args.kind === "circleAbandon") {
          c.circleFame = (c.circleFame ?? 0) + cfg.circle.fameAbandon;
          pushLog(state, c.lifeNo, "social", `💬 放弃群委托：「${t.name}」你办不下去了，在群里如实说了——接单又弃单，群声望 ${cfg.circle.fameAbandon}（现 ${c.circleFame}）。如实说，总比拖到逾期强一点。`);
          c.circleTask = null;
          await saveState(ctx, state); return toResponse(state);
        }
        const owned = t.needKind === "herb" ? (c.herbs[t.needId] ?? 0) : t.needKind === "ore" ? (c.ores[t.needId] ?? 0) : c.stones;
        if (owned < t.needCount) {
          hint(state, c.lifeNo, `交付还差着：${t.needName} 需要 ${t.needCount}，你只有 ${owned}——先去备齐（灵草种灵田、矿石下矿/坊市、灵石靠营生），限期还剩 ${Math.max(0, c.circleTask.deadlineMonth - c.totalMonths)} 个月。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        if (t.needKind === "herb") c.herbs[t.needId] = owned - t.needCount;
        else if (t.needKind === "ore") c.ores[t.needId] = owned - t.needCount;
        else c.stones -= t.needCount;
        c.circleTask = null;
        c.circleFame = (c.circleFame ?? 0) + cfg.circle.fameComplete;
        applyEffects(state, { stones: t.rewardStones, cult: t.rewardCult });
        pushLog(state, c.lifeNo, "social", `💬 群委托交付：「${t.name}」办妥了——${t.needName} ×${t.needCount} 交到群里，报酬灵石 +${t.rewardStones}${t.rewardCult > 0 ? `、修为 +${t.rewardCult}` : ""}入账，群声望 +${cfg.circle.fameComplete}（现 ${c.circleFame}）。一诺千金，群里的人都看在眼里。`);
        checkDeath(state, "交付群委托时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-266 灵修递进链 ----------
      if (args.kind === "tameFeed" || args.kind === "tameJourney" || args.kind === "tameGift" || args.kind === "tameTogether") {
        const def = tameBeastById(args.beastId ?? "");
        if (!def) {
          hint(state, c.lifeNo, "没有这样一位灵修对象——可结缘的灵兽/妖修见「灵修」区。");
          await saveState(ctx, state); return toResponse(state);
        }
        const tm = cfg.tame;
        const t = tameOf(c, def.id);
        const stageName = tm.stageNames[t.stage] ?? "";
        if (args.kind === "tameFeed") {
          const have = c.herbs[tm.feedHerbId] ?? 0;
          if (have < 1) {
            hint(state, c.lifeNo, `投喂${def.name}要一株${tm.feedHerbName}——你灵田里/行囊里一株都没有（去灵田种，或探索采摘）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          c.herbs[tm.feedHerbId] = have - 1;
          t.bond = clampBond(t.bond + tm.feedBond);
          if (t.stage === 0) {
            t.feeds += 1;
            if (t.feeds >= tm.feedStageNeed && t.bond >= tm.stage1BondGate) {
              t.stage = 1;
              pushLog(state, c.lifeNo, "social", `🦜 灵修 · 结为道友：${def.name}吃了你 ${t.feeds} 株${tm.feedHerbName}，终于不再躲你——它开口说了第一句人话（结巴，但确实是人话）：「${def.wish1}」这一愿，算是圆了。你们正式结为道友（第一阶段达成），接下来带它历练，让它认你为主、为友（第二阶段：历练 ${tm.journeyStageNeed} 次且情谊 ${tm.stage2BondGate}）。`);
            } else {
              pushLog(state, c.lifeNo, "social", `🦜 灵修 · 投喂：你把一株${tm.feedHerbName}递到${def.name}跟前，它迟疑片刻，低头吃了（情谊 +${tm.feedBond}，现 ${t.bond}；投喂 ${t.feeds}/${tm.feedStageNeed}${t.bond < tm.stage1BondGate ? `，情谊还差 ${tm.stage1BondGate - t.bond} 才肯开口` : ""}）。`);
            }
          } else {
            pushLog(state, c.lifeNo, "social", `🦜 灵修 · 投喂：${def.name}熟门熟路地吃了${tm.feedHerbName}，蹭了蹭你的手（情谊 +${tm.feedBond}，现 ${t.bond}）。`);
          }
        } else if (args.kind === "tameJourney") {
          if (t.stage < 1) {
            hint(state, c.lifeNo, `${def.name}还没认你这个道友——先投喂结缘（第一阶段），它才肯跟你出门历练。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "explore");
          t.bond = clampBond(t.bond + tm.journeyBond);
          applyEffects(state, { cult: tm.journeyCult });
          if (t.stage === 1) {
            t.journeys += 1;
            if (t.journeys >= tm.journeyStageNeed && t.bond >= tm.stage2BondGate) {
              t.stage = 2;
              pushLog(state, c.lifeNo, "social", `🦜 灵修 · 认主为宠：与${def.name}并肩历练 ${t.journeys} 回，险处它替你挡过、乏时你背它走过——它当着你的面完成了「${def.wish2}」：从此它认你为主、随你行走（第二阶段达成：灵宠）。往后可与它同修；再以赠礼深结（第三阶段：赠礼 ${tm.giftStageNeed} 次且情谊 ${tm.stage3BondGate}），它愿化形与你结为道侣。`);
            } else {
              pushLog(state, c.lifeNo, "social", `🦜 灵修 · 历练：你带着${def.name}走了一趟险地，它在旁助你望风探路——修为 +${tm.journeyCult}、情谊 +${tm.journeyBond}（现 ${t.bond}；历练 ${t.journeys}/${tm.journeyStageNeed}${t.bond < tm.stage2BondGate ? `，情谊还差 ${tm.stage2BondGate - t.bond}` : ""}）。`);
            }
          } else {
            pushLog(state, c.lifeNo, "social", `🦜 灵修 · 历练：${def.name}陪你走了一趟险地，一人一灵配合愈发默契——修为 +${tm.journeyCult}、情谊 +${tm.journeyBond}（现 ${t.bond}）。`);
          }
        } else if (args.kind === "tameGift") {
          if (t.stage < 2) {
            hint(state, c.lifeNo, `赠礼深结是第三阶段的事——${def.name}现在是「${stageName}」，先走完前面的阶段（道友靠投喂、灵宠靠历练）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (c.stones < tm.giftCostStones) {
            hint(state, c.lifeNo, `给${def.name}备一份像样的礼要 ${tm.giftCostStones} 灵石——灵石不够，心意打折，它看得出来。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          c.stones -= tm.giftCostStones;
          t.bond = clampBond(t.bond + tm.giftBond);
          if (t.stage === 2) {
            t.gifts += 1;
            if (t.gifts >= tm.giftStageNeed && t.bond >= tm.stage3BondGate) {
              t.stage = 3;
              pushLog(state, c.lifeNo, "social", `🦜 灵修 · 化形结侣：${t.gifts} 份礼、${t.bond} 点情谊攒到今日——${def.name}在一阵灵光里化作人形，对你郑重一礼：「${def.wish3}」这一愿，它自己许了。从今日起，你们是道侣（第三阶段达成）：同修收益更高，这段缘分按道侣的份量记进这一世。`);
            } else {
              pushLog(state, c.lifeNo, "social", `🦜 灵修 · 赠礼：你备了份厚礼送给${def.name}，它珍而重之地收下（情谊 +${tm.giftBond}，现 ${t.bond}；赠礼 ${t.gifts}/${tm.giftStageNeed}${t.bond < tm.stage3BondGate ? `，情谊还差 ${tm.stage3BondGate - t.bond} 它才肯化形` : ""}）。`);
            }
          } else {
            pushLog(state, c.lifeNo, "social", `🦜 灵修 · 赠礼：${def.name}（人形）笑着收下你的礼（情谊 +${tm.giftBond}，现 ${t.bond}）——道侣之间，礼尚往来。`);
          }
        } else {
          if (t.stage < 2) {
            hint(state, c.lifeNo, `同修要等${def.name}认主为宠（第二阶段）之后——现在的它，还不肯把气息交给你调和。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (c.totalMonths - t.lastTogetherMonth < tm.togetherCooldownMonths && t.lastTogetherMonth >= 0) {
            hint(state, c.lifeNo, `你与${def.name}刚同修过不久——灵兽调息也需要时日（还差 ${tm.togetherCooldownMonths - (c.totalMonths - t.lastTogetherMonth)} 个月）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          t.lastTogetherMonth = c.totalMonths;
          const gain = tm.togetherCult + (t.stage === 3 ? tm.togetherStage3Bonus : 0);
          applyEffects(state, { cult: gain });
          t.bond = clampBond(t.bond + 2);
          pushLog(state, c.lifeNo, "social", `🦜 灵修 · 同修：你与${def.name}相对吐纳，灵气在人兽之间流转成环——修为 +${gain}${t.stage === 3 ? `（含道侣同修加成 +${tm.togetherStage3Bonus}）` : ""}、情谊 +2（现 ${t.bond}）。`);
        }
        checkDeath(state, "与灵修对象往来时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-267 燃命抉择 ----------
      if (args.kind === "sacrifice") {
        const rel = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel || (rel.kind !== "partner" && rel.kind !== "enemy")) {
          hint(state, c.lifeNo, "燃命抉择只在道侣与仇敌身上成立——为旁人，还到不了燃命的地步。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (typeof rel.dualMaster === "number" && typeof rel.dualEnemy === "number") {
          hint(state, c.lifeNo, `你与${rel.name}是亦师亦敌的双轨关系——这笔账太复杂，燃命之前，先把双轨了断成一轨再说（见关系卡的双轨区）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (rel.sacrificeActed) {
          hint(state, c.lifeNo, `你已经为${rel.name}燃过一次命了——命，一世只能燃一次给同一个人。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const sf = cfg.sacrifice;
        if (rel.kind === "partner" && rel.bond < sf.partnerMinBond) {
          hint(state, c.lifeNo, `燃命护侣，要先有足够深的情分：你与${rel.name}的情谊 ${rel.bond}/${sf.partnerMinBond} 还差一截——情不到，命燃不起来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const payWith = args.payWith ?? "lifespan";
        let costText = "";
        if (payWith === "cultivation") {
          const cost = Math.floor(c.totalCultivation * sf.cultCostPct / 100);
          if (cost < 1) {
            hint(state, c.lifeNo, "你这一身修为还太浅——拿修为燃命，凑不出足够的价。换寿元，或先修行一阵再说。");
            await saveState(ctx, state); return toResponse(state);
          }
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          c.totalCultivation -= cost;
          c.cultivation = Math.max(0, c.cultivation - cost);
          costText = `散去全身 ${sf.cultCostPct}% 的修为（${cost} 点）`;
        } else {
          if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
          advanceActionMonths(state, "social");
          c.lifespan -= sf.lifespanCostYears;
          costText = `燃去 ${sf.lifespanCostYears} 年寿元`;
        }
        rel.sacrificeActed = true;
        c.sacrificedFor = rel.npcId;
        if (rel.kind === "partner") {
          rel.bond = clampBond(rel.bond + sf.partnerBondGain);
          rel.fate = Math.min(100, (rel.fate ?? 0) + sf.partnerFateGain);
          pushLog(state, c.lifeNo, "social", `🕯️ 燃命护侣：绝境当前，你${costText}，把${rel.name}从鬼门关前生生拉了回来——痴情咒一般的一换。${rel.name}醒来时攥着你的手，半天说不出话：情谊 +${sf.partnerBondGain}（现 ${rel.bond}）、牵绊 +${sf.partnerFateGain}。这一笔，会记进这一世的轮回结算（保留率与评级不因此改变——你换的，是人，不是账）。`);
        } else {
          const oldBond = rel.bond;
          rel.kind = "friend";
          rel.bond = sf.enemyConvertBond;
          delete rel.dualMaster; delete rel.dualEnemy;
          pushLog(state, c.lifeNo, "social", `🕯️ 燃命换仇：${rel.name}命悬一线时，你${costText}，替这个与你结了 ${oldBond} 分仇怨的人挡下了死劫——他（她）怔了很久，把兵刃缓缓放下：仇敌 → 道友（情谊 ${sf.enemyConvertBond}）。以命换命的恩怨，从此两清；这一笔，会记进这一世的轮回结算（保留率与评级不因此改变）。`);
        }
        noteRelationInteraction(c, rel);
        checkDeath(state, "燃命之后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-268 亦师亦敌双轨 ----------
      if (args.kind === "dualAwaken" || args.kind === "dualTeach" || args.kind === "dualProvoke" || args.kind === "dualResolve") {
        const rel: Relation | undefined = c.relations.find((r) => r.npcId === args.relationId);
        if (!rel) {
          hint(state, c.lifeNo, "这位故人不在你的名单里了。");
          await saveState(ctx, state); return toResponse(state);
        }
        const du = cfg.dual;
        const hasDual = typeof rel.dualMaster === "number" && typeof rel.dualEnemy === "number";
        if (args.kind === "dualAwaken") {
          if (hasDual) {
            hint(state, c.lifeNo, `你与${rel.name}早已是亦师亦敌——双轨已开，不必再揭。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (rel.kind !== "master") {
            hint(state, c.lifeNo, "亦师亦敌只起于师徒——对方得先是你的师父，双轨才有落点。");
            await saveState(ctx, state); return toResponse(state);
          }
          if (rel.bond > du.awakenMaxBond) {
            hint(state, c.lifeNo, `你与${rel.name}师徒情谊尚深（${rel.bond}）——敌意要浮上来，得等情谊淡到 ${du.awakenMaxBond} 以下、旧怨压过了师恩的时候。`);
            await saveState(ctx, state); return toResponse(state);
          }
          rel.dualMaster = rel.bond;
          rel.dualEnemy = du.startEnemy;
          const flipped = syncDualKind(rel);
          pushLog(state, c.lifeNo, "social", `🎭 亦师亦敌：师恩淡了，旧怨浮了上来——你与${rel.name}之间，从今日起是两条轨并存：师徒 ${rel.dualMaster} / 敌对 ${rel.dualEnemy}。${flipped ? "敌对一轨已经压过师徒——旁人眼里，你们如今是仇人（关系按敌对结算）。" : "眼下仍是师徒一轨主导（关系按师徒结算），但敌意已经生根。"}往后以师礼往来养师徒轨、以敌意往来养敌对轨，主导翻转时，关系就按新主导结算。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!hasDual) {
          hint(state, c.lifeNo, `你与${rel.name}之间只有一条轨——先揭破双轨（师徒情谊淡薄时可用「揭破双轨」），才谈得上养轨与了断。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "dualResolve") {
          const keep = args.keep ?? "master";
          const val = keep === "master" ? rel.dualMaster! : rel.dualEnemy!;
          if (val < du.resolveGate) {
            hint(state, c.lifeNo, `了断双轨、只留${keep === "master" ? "师徒" : "敌对"}一轨，要那一轨先养到 ${du.resolveGate}（现 ${val}）——分量不够，断不干净。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (keep === "master") { const v = rel.dualMaster!; delete rel.dualMaster; delete rel.dualEnemy; rel.kind = "master"; rel.bond = v; }
          else { const v = rel.dualEnemy!; delete rel.dualMaster; delete rel.dualEnemy; rel.kind = "enemy"; rel.bond = v; }
          pushLog(state, c.lifeNo, "social", keep === "master"
            ? `🎭 双轨了断：你与${rel.name}把旧怨当面说开、付之一炬——亦师亦敌的日子结束了，从今往后只有师徒（情谊 ${rel.bond}）。`
            : `🎭 双轨了断：师恩抵不过旧怨——你与${rel.name}当面断了师徒名分，从今往后只有敌对（仇怨 ${rel.bond}）。这一断，不可回头。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "social");
        if (args.kind === "dualTeach") {
          rel.dualMaster = clampBond(rel.dualMaster! + du.teachGain);
          const flipped = syncDualKind(rel);
          pushLog(state, c.lifeNo, "social", `🎭 执师礼：你向${rel.name}执弟子之礼、请教如仪——师徒轨 +${du.teachGain}（师 ${rel.dualMaster} / 敌 ${rel.dualEnemy}）${flipped ? "。师恩重新压过敌意：这段关系自此按师徒结算。" : ""}`);
        } else {
          rel.dualEnemy = clampBond(rel.dualEnemy! + du.provokeGain);
          const flipped = syncDualKind(rel);
          pushLog(state, c.lifeNo, "social", `🎭 撄其锋：你当面顶撞、处处相逼——敌对轨 +${du.provokeGain}（师 ${rel.dualMaster} / 敌 ${rel.dualEnemy}）${flipped ? "。敌意压过了师恩：这段关系自此按仇敌结算（寻仇、决斗都按仇敌的规矩来）。" : ""}`);
        }
        noteRelationInteraction(c, rel);
        checkDeath(state, "与亦师亦敌之人往来时寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
