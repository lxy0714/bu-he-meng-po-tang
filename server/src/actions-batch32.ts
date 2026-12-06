// 轮回修仙跑团 — 第 32 批动作：宗门师承与传承一簇——重
// 建破败宗门（U-171：雾谷旧宗接手经营、繁荣度一本账，与
// U-140 自建门派分开记）、仙府与造物设施建设（U-172：仙
// 府修炼加成入洞天福地乘区、造物设施放大对应副职收益，
// 是加成不是前置）、名师拜师（U-178：分脉定师父、达标拜
// 师、师承功法池传功、每年请教一次）、分峰拜师（U-179：
// 师父人选与功法倾向由所属分脉决定，与 U-156 选脉同点落
// 定）、师门人情网（U-180：同门人情逐人记、达门槛在斗法
// /探索中援手）、副职声望入宗任职（U-186：副职等级达标
// 申请任职、未入宗者凭手艺入宗定阶、任职差事领俸禄贡
// 献）、圣子争锋（U-188：候选资格 + 多轮斗法决圣子、败
// 者保留资格）。U-183 部落覆灭开局在降生落定点（state.ts
// 的 maybeApplyTribeFall）与 resolveFight 复仇钩子，不在
// 本文件。数值全在配置表 content/sect-estate.json 的新节。
// 守卫与既有动作同口径：无在世角色 / 有待决事件 / 资格不
// 合时只记提示、状态不动。本文件新动作不掷任何随机数
// （争锋判定走既有 Q34 斗法链 rollCheck），不新增种子
// key、不挤动既有共享种子序列。

import { defineAction, z } from "@hatch/space-sdk";
import { COMBAT_CHECK } from "./checks";
import {
CRAFT_SKILLS, SECT_ESTATE, SECT_RANKS, branchById, sectPostById, facilityById, rebuildBuildById,
sectRankById, teachMinRealmFor, techById,
} from "./data";
import {
advanceActionMonths, applyEffects, checkDeath, craftLevelFor, emptySectEvents,
fateCheckBonus, loadState, notePendingEventBlock, pushLog, realmsFor, rebuildBonusPctOf, recordTechniqueLearned,
rollCheck, saveState, sectTeachCostFor, spendActionPoints, squadCombatBonusOf,
techniqueBlockedByNoRoot, techniqueBlockedByOrigin,
type Character, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function ensureFields(c: Character) {
  if (!c.disciples) c.disciples = [];
  if (!c.discipleFavors) c.discipleFavors = {};
  if (c.craftPostId === undefined) c.craftPostId = "";
  if (c.ruinedSect === undefined) c.ruinedSect = null;
  if (!c.facilities) c.facilities = {};
  if (c.facilityBuild === undefined) c.facilityBuild = null;
  if (c.tribeFall === undefined) c.tribeFall = null;
  if (!c.sectEvents) c.sectEvents = emptySectEvents();
  const ev = c.sectEvents;
  const dflt = emptySectEvents();
  if (ev.masterId === undefined) ev.masterId = dflt.masterId;
  if (ev.lastConsultYear === undefined) ev.lastConsultYear = dflt.lastConsultYear;
  if (ev.lastChampionYear === undefined) ev.lastChampionYear = dflt.lastChampionYear;
  if (ev.holyByContest === undefined) ev.holyByContest = dflt.holyByContest;
}

/** 宗门内行事前置：须已入宗门且人在青云山门（与第 30 批同口径）。 */
function atSectWithRank(state: GameState, c: Character, label: string): boolean {
  if (!c.sectRankId) {
    hint(state, c.lifeNo, `${label}：这是宗门内的事——先去青云山门拜入青云宗，才有资格行事。`);
    return false;
  }
  if (c.locationId !== "sect") {
    hint(state, c.lifeNo, `${label}：此事在青云山门办——先启程前往青云山门。`);
    return false;
  }
  return true;
}

/** 建设归属口径（与第 28 批宝地同口径）：青云宗弟子在山门、自建门派在洞府。 */
function estateAffiliation(c: Character): "sect" | "own" | "" {
  if (c.sectRankId && c.locationId === "sect") return "sect";
  if (c.ownSect && c.locationId === "cave") return "own";
  return "";
}

export const batch32Actions = {

  sectLegacy: defineAction({
    description: "宗门师承与传承（第 32 批）：rebuildTakeover 接手雾谷旧宗开始重建（U-171）；rebuildBuild 投入灵石与时间做一项重建工程涨繁荣度（U-171，繁荣满格发重建完成奖励）；facilityBuild 建设/升级仙府与造物设施（U-172，一次在建一处、工期挂月结竣工）；apprentice 正式拜师（U-178：师父由所属分脉决定——U-179，须先选分脉、贡献与境界达标）；masterTeach 学师承功法（U-178/U-179：师父本脉功法池、按品阶境界解锁、贡献价与宗门传功同源）；consultMaster 向师父请教（U-178：每年一次，得修为与贡献）；favorGift/favorHelp 与同门弟子维系人情（U-180：赠礼耗灵石、帮忙耗行动点，人情达门槛同门在斗法/探索中援手）；postApply 副职声望入宗任职（U-186：副职等级达标申请岗位，未入宗者凭手艺入宗定阶）；postTask 任职差事（U-186：领岗位俸禄与宗门贡献）；champion 圣子争锋（U-188：真传以上 + 元婴以上候选，多轮斗法决圣子，胜者登位得资源扶持、败者保留候选资格）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["rebuildTakeover", "rebuildBuild", "facilityBuild", "apprentice", "masterTeach", "consultMaster", "favorGift", "favorHelp", "postApply", "postTask", "champion"]),
      buildId: z.string().min(1).max(40).optional(),
      facilityId: z.string().min(1).max(40).optional(),
      techniqueId: z.string().min(1).max(60).optional(),
      discipleId: z.string().min(1).max(60).optional(),
      postId: z.string().min(1).max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      const ev = c.sectEvents;
      const realms = realmsFor(state.settings);

      // ---------- U-171 重建破败宗门 ----------
      if (args.kind === "rebuildTakeover") {
        const cfg = SECT_ESTATE.rebuild;
        if (c.ruinedSect) {
          hint(state, c.lifeNo, `🏚️ 接手${cfg.siteName}：你已经接手了这处旧宗门——繁荣度 ${c.ruinedSect.prosperity}/${cfg.prosperityCap}，接着建就是了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.locationId !== "cave") {
          hint(state, c.lifeNo, `🏚️ 接手${cfg.siteName}：旧宗门在听涛洞府旁的雾谷里——先回洞府，再去谷里看看。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.takeoverStones) {
          hint(state, c.lifeNo, `🏚️ 接手${cfg.siteName}：接手要先垫一笔修缮押金灵石 ${cfg.takeoverStones}，现有 ${c.stones}——先攒够了再来接这副烂摊子。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cfg.takeoverStones;
        c.ruinedSect = { prosperity: 0, builds: {}, completed: false };
        pushLog(state, c.lifeNo, "sect", `🏚️ 重建破败宗门：你在雾谷接下了「${cfg.siteName}」——一处近乎毁灭的旧宗门：殿宇塌了半边、灵田荒着、灶房冷着，只剩一位守谷老人和满山雾气。押金灵石 −${cfg.takeoverStones}。往后投入灵石与时间，一项一项把田垦出来、灶烧起来、殿修回去——繁荣度满 ${cfg.prosperityCap}，这宗门就算重建完成了（繁荣还会按月带来香火灵石）。这本账只记繁荣度，与自建门派的经营账分开记。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "rebuildBuild") {
        const cfg = SECT_ESTATE.rebuild;
        const def = args.buildId ? rebuildBuildById(args.buildId) : undefined;
        if (!c.ruinedSect) {
          hint(state, c.lifeNo, "🏚️ 重建工程：先去雾谷接手旧宗门，才谈得上重建。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!def) {
          hint(state, c.lifeNo, "🏚️ 重建工程：没有这一项工程——可建的都在重建区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.ruinedSect.builds[def.id] ?? 0) > 0) {
          hint(state, c.lifeNo, `🏚️ 重建工程：「${def.name}」已经做完了——一项工程只做一次，换下一项。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < def.costStones) {
          hint(state, c.lifeNo, `🏚️ 重建工程：「${def.name}」需灵石 ${def.costStones}，现有 ${c.stones}——先攒够石料钱。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= def.costStones;
        c.ruinedSect.builds[def.id] = 1;
        // 第 57 批 U-054：跨世重建教训加成——历世有过宗门
        // 被灭/衰败后从头再来的经验时，本次繁荣到账按教训
        // 档放大（只加到账量、不改工程本身的成本与繁荣上
        // 限）；无重建记录时 bonusPct 为 0、逐字不变。
        const rebuildBonusPct = rebuildBonusPctOf(state);
        const prosperityGain = rebuildBonusPct > 0 ? Math.floor(def.prosperity * (1 + rebuildBonusPct / 100)) : def.prosperity;
        c.ruinedSect.prosperity = Math.min(cfg.prosperityCap, c.ruinedSect.prosperity + prosperityGain);
        advanceActionMonths(state, "sectChore");
        let doneNote = "";
        if (!c.ruinedSect.completed && c.ruinedSect.prosperity >= cfg.prosperityCap) {
          c.ruinedSect.completed = true;
          c.legacyPoints += cfg.rewardLegacyPoints;
          c.stones += cfg.rewardStones;
          doneNote = `🎉 繁荣满格——「${cfg.siteName}」重建完成！雾谷重新有了烟火气：田里有谷、灶上有火、殿前香客络绎。宗门重建的功德落定：传承点 +${cfg.rewardLegacyPoints}、四方贺仪灵石 +${cfg.rewardStones}。从破败到繁荣，这一门是你一手扶起来的。`;
        }
        pushLog(state, c.lifeNo, "sect", `🏚️ 重建工程：「${def.name}」做完（灵石 −${def.costStones}）——${def.desc}「${cfg.siteName}」繁荣度 ${c.ruinedSect.prosperity}/${cfg.prosperityCap}（香火月入约 ${Math.floor(c.ruinedSect.prosperity / cfg.incomeDivisor)} 灵石）${rebuildBonusPct > 0 ? `（跨世重建教训加成 +${rebuildBonusPct}%：历世从头再来的手感还在，本项繁荣到账 ${prosperityGain}）` : ""}。${doneNote}`);
        checkDeath(state, "重建工程后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-172 仙府与造物设施 ----------
      if (args.kind === "facilityBuild") {
        const def = args.facilityId ? facilityById(args.facilityId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏗️ 建设施：没有这一座设施——可建的都在设施区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        const aff = estateAffiliation(c);
        if (!aff) {
          hint(state, c.lifeNo, "🏗️ 建设施：设施得建在自家门墙里——青云宗弟子在青云山门动工，立了自家门派的回听涛洞府动工。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.facilityBuild) {
          const building = facilityById(c.facilityBuild.id);
          hint(state, c.lifeNo, `🏗️ 建设施：「${building?.name ?? c.facilityBuild.id}」还在建（还差 ${Math.max(0, c.facilityBuild.readyTotalMonths - c.totalMonths)} 个月竣工）——一处一处来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const level = c.facilities[def.id] ?? 0;
        if (level >= def.maxLevel) {
          hint(state, c.lifeNo, `🏗️ 建设施：「${def.name}」已是 ${def.maxLevel} 级满级，无可再建。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < def.costStones) {
          hint(state, c.lifeNo, `🏗️ 建设施：「${def.name}」${level > 0 ? `升第 ${level + 1} 级` : "动工"}需灵石 ${def.costStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= def.costStones;
        c.facilityBuild = { id: def.id, readyTotalMonths: c.totalMonths + def.buildMonths };
        pushLog(state, c.lifeNo, "sect", `🏗️ 建设施：灵石 ${def.costStones} 拨下，「${def.name}」${level > 0 ? `扩建第 ${level + 1} 级` : "破土动工"}——工期 ${def.buildMonths} 个月，竣工后${def.kind === "cult" ? `修炼加成 +${def.pctPerLevel * (level + 1)}%（入洞天福地乘区）` : `对应副职成功收益 +${def.pctPerLevel * (level + 1)}%`}。设施是加成不是前置：在建期间该干什么还干什么。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-178/U-179 拜师 / 师承传功 / 请教 ----------
      if (args.kind === "apprentice") {
        if (!atSectWithRank(state, c, "🧎 拜师")) { await saveState(ctx, state); return toResponse(state); }
        if (ev.masterId) {
          const cur = branchById(ev.masterId);
          hint(state, c.lifeNo, `🧎 拜师：你已拜在${cur?.name ?? ""}「${cur?.masterName ?? ""}」门下——一日为师，本世不再改投他峰。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const branch = ev.branchId ? branchById(ev.branchId) : undefined;
        if (!branch) {
          hint(state, c.lifeNo, "🧎 拜师：先在会武区选定所属分脉——分峰决定师父人选（U-179），没分脉就没师父可拜。");
          await saveState(ctx, state); return toResponse(state);
        }
        const cfg = SECT_ESTATE.mentorship;
        if (c.sectContrib < cfg.minContrib || c.realmIdx < cfg.minRealmIdx) {
          hint(state, c.lifeNo, `🧎 拜师：拜师要先挣够脸面——需宗门贡献 ${cfg.minContrib}（现有 ${c.sectContrib}）${cfg.minRealmIdx > 0 ? `、境界达${realms[cfg.minRealmIdx]?.name ?? ""}` : ""}，${branch.masterTitle}「${branch.masterName}」收徒是有门槛的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        ev.masterId = branch.id;
        pushLog(state, c.lifeNo, "sect", `🧎 拜师：你备齐拜师礼，在${branch.name}${branch.masterTitle}「${branch.masterName}」座前三叩首——自今日起，你是${branch.masterName}的弟子了。师父与宗门共同决定你的功法与人脉起点：本脉师承功法池（${branch.techniqueIds.map((t) => techById(t)?.name ?? t).join("、")}）经传功对你开放，每年还可向师父请教一次。师父本人就是你这一世最大的人脉。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "masterTeach") {
        if (!atSectWithRank(state, c, "📜 师承传功")) { await saveState(ctx, state); return toResponse(state); }
        const branch = ev.masterId ? branchById(ev.masterId) : undefined;
        if (!branch) {
          hint(state, c.lifeNo, "📜 师承传功：先拜了师，才有师承功法可传——去师承区拜师。");
          await saveState(ctx, state); return toResponse(state);
        }
        const tech = args.techniqueId ? techById(args.techniqueId) : undefined;
        if (!tech || !branch.techniqueIds.includes(tech.id)) {
          hint(state, c.lifeNo, `📜 师承传功：这门功法不在${branch.masterName}的师承池里——师承只传本脉的法（${branch.techniqueIds.map((t) => techById(t)?.name ?? t).join("、")}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const minRealm = teachMinRealmFor(tech.grade);
        if (c.realmIdx < minRealm) {
          hint(state, c.lifeNo, `📜 师承传功：《${tech.name}》是${tech.grade}阶功法，须达${realms[minRealm]?.name ?? ""}境师父才肯传——境界不到，师父只摇头。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (techniqueBlockedByNoRoot(c, tech)) {
          hint(state, c.lifeNo, `📜 师承传功：《${tech.name}》是引气类功法——无灵根，无法引气，师父也教不了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (techniqueBlockedByOrigin(c, tech)) {
          hint(state, c.lifeNo, `📜 师承传功：《${tech.name}》不在你这一世出身的功法池里，来路不同、学不到它。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.techniqueId === tech.id) {
          hint(state, c.lifeNo, `📜 师承传功：你正在修习《${tech.name}》——不用再传一遍。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.techniqueId) {
          hint(state, c.lifeNo, "📜 师承传功：你已在修习功法（功法槽只容一门）——传功学新法须等功法槽空出来。");
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = sectTeachCostFor(c, tech.grade);
        if (c.sectContrib < cost) {
          hint(state, c.lifeNo, `📜 师承传功：《${tech.name}》（${tech.grade}阶）传功需宗门贡献 ${cost}，你现有 ${c.sectContrib}——先攒够贡献再来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.sectContrib -= cost;
        c.techniqueId = tech.id;
        const learnInfo = recordTechniqueLearned(state, c, tech.id);
        pushLog(state, c.lifeNo, "sect", `📜 师承传功：${branch.masterName}亲自为你讲解《${tech.name}》（${tech.grade}阶）——师承之法贵在口传心授，宗门贡献 −${cost}${learnInfo.relearned ? `；此功法已载于知识图鉴，前世参悟犹在：本世自${learnInfo.startPoints} 点起步、增长 +${learnInfo.gainBonusPct}%` : "，并录入知识图鉴"}。这是${branch.name}一脉的看家本事，别脉弟子求都求不来。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "consultMaster") {
        if (!atSectWithRank(state, c, "🍵 请教")) { await saveState(ctx, state); return toResponse(state); }
        const branch = ev.masterId ? branchById(ev.masterId) : undefined;
        if (!branch) {
          hint(state, c.lifeNo, "🍵 请教：先拜了师，才有人可请教——去师承区拜师。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastConsultYear === c.actionYear) {
          hint(state, c.lifeNo, `🍵 请教：今年你已经向${branch.masterName}请教过了——师父的话要慢慢嚼，明年再来。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = SECT_ESTATE.mentorship;
        const gain = cfg.consultCultBase + cfg.consultCultPerRealm * c.realmIdx;
        ev.lastConsultYear = c.actionYear;
        advanceActionMonths(state, "sectChore");
        applyEffects(state, { cult: gain });
        c.sectContrib += cfg.consultContrib;
        pushLog(state, c.lifeNo, "sect", `🍵 请教：你备了茶，去${branch.name}向${branch.masterName}请教这一年的修行疑难——师父三言两语点破关窍：修为 +${gain}、宗门贡献 +${cfg.consultContrib}（师父在管事面前替你说了话）。名师指路，少走弯路。`);
        checkDeath(state, "请教后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-180 师门人情网 ----------
      if (args.kind === "favorGift" || args.kind === "favorHelp") {
        const d = c.disciples.find((x) => x.id === args.discipleId);
        const label = args.kind === "favorGift" ? "🎁 赠礼维系人情" : "🤝 帮忙维系人情";
        if (!d) {
          hint(state, c.lifeNo, `${label}：名册上没有这名同门——人情要记在具体人头上。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cfg = SECT_ESTATE.favors;
        const cur = c.discipleFavors[d.id] ?? 0;
        if (cur >= cfg.cap) {
          hint(state, c.lifeNo, `${label}：你与${d.name}的人情已经满格（${cfg.cap}）——再送再帮也是白费，情谊到了顶。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "favorGift") {
          if (c.stones < cfg.giftStones) {
            hint(state, c.lifeNo, `${label}：赠礼要备灵石 ${cfg.giftStones}，现有 ${c.stones}——空着手去，人情涨不了。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= cfg.giftStones;
          c.discipleFavors[d.id] = Math.min(cfg.cap, cur + cfg.giftFavor);
          pushLog(state, c.lifeNo, "sect", `🎁 师门人情：你备了份薄礼（灵石 −${cfg.giftStones}）送给同门${d.name}——人情 +${cfg.giftFavor}（现 ${c.discipleFavors[d.id]}/${cfg.cap}）。${(c.discipleFavors[d.id] ?? 0) >= cfg.aidThreshold ? `人情到了 ${cfg.aidThreshold}——往后你斗法与探索时，${d.name}会来援手（判定加成已生效）。` : `人情攒到 ${cfg.aidThreshold}，同门才肯在斗法与探索时援手。`}`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "social")) { await saveState(ctx, state); return toResponse(state); }
        c.discipleFavors[d.id] = Math.min(cfg.cap, cur + cfg.helpFavor);
        advanceActionMonths(state, "social");
        pushLog(state, c.lifeNo, "sect", `🤝 师门人情：你抽空帮同门${d.name}办了件棘手事——人情 +${cfg.helpFavor}（现 ${c.discipleFavors[d.id]}/${cfg.cap}）。${(c.discipleFavors[d.id] ?? 0) >= cfg.aidThreshold ? `人情到了 ${cfg.aidThreshold}——往后你斗法与探索时，${d.name}会来援手（判定加成已生效）。` : `人情攒到 ${cfg.aidThreshold}，同门才肯在斗法与探索时援手。`}人情只在本世有效，轮回不带走。`);
        checkDeath(state, "帮忙后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-186 副职声望入宗任职 ----------
      if (args.kind === "postApply") {
        const def = args.postId ? sectPostById(args.postId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🪪 入宗任职：没有这个岗位——可任的岗位都在任职区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        const kindLabel = CRAFT_SKILLS.kinds[def.craftKind as keyof typeof CRAFT_SKILLS.kinds]?.label ?? def.craftKind;
        const level = craftLevelFor(c, def.craftKind);
        if (level < def.minLevel) {
          hint(state, c.lifeNo, `🪪 入宗任职：「${def.name}」要凭手艺说话——需${kindLabel}达 ${def.minLevel} 级（现 ${level} 级），声望不够，堂里不会收。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.craftPostId === def.id) {
          hint(state, c.lifeNo, `🪪 入宗任职：你已经在任「${def.name}」了——一岗一世，不必重复申请。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const prev = c.craftPostId ? sectPostById(c.craftPostId) : undefined;
        c.craftPostId = def.id;
        let joinNote = "";
        if (!c.sectRankId) {
          c.sectRankId = def.rankId;
          c.sectJoinedTotalMonths = c.totalMonths;
          joinNote = `你本是散修——任职即入宗：自今日起放弃散修身份，凭${kindLabel} ${level} 级的手艺入青云宗任职，定阶「${sectRankById(def.rankId)?.name ?? def.rankId}」。`;
        }
        pushLog(state, c.lifeNo, "sect", `🪪 入宗任职：${joinNote}${prev ? `你卸下「${prev.name}」，` : ""}宗门凭你的${kindLabel}声望（${level} 级）授你「${def.name}」一职——任职后可在宗门里接任职差事，领岗位俸禄（灵石 +${def.stipendBonus}）与宗门贡献。手艺人走到哪里都有饭吃，这话在修仙界也作数。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "postTask") {
        const def = c.craftPostId ? sectPostById(c.craftPostId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🪪 任职差事：先申请一个任职岗位，才有堂里的差事可接——去任职区申请。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atSectWithRank(state, c, "🪪 任职差事")) { await saveState(ctx, state); return toResponse(state); }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        advanceActionMonths(state, "sectChore");
        const stones = def.taskStones + def.stipendBonus;
        c.stones += stones;
        c.sectContrib += def.taskContrib;
        pushLog(state, c.lifeNo, "sect", `🪪 任职差事：你在「${def.name}」的堂上办了一轮差事——堂里上下都挑不出错。岗位俸禄与差事酬劳一并发下：灵石 +${stones}（差事 ${def.taskStones} + 岗位俸禄 ${def.stipendBonus}）、宗门贡献 +${def.taskContrib}。`);
        checkDeath(state, "任职差事后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-188 圣子争锋 ----------
      if (args.kind === "champion") {
        if (!atSectWithRank(state, c, "👑 圣子争锋")) { await saveState(ctx, state); return toResponse(state); }
        const cfg = SECT_ESTATE.champion;
        const rankIdx = SECT_RANKS_IDX(c.sectRankId);
        if (c.sectRankId === cfg.winRankId) {
          hint(state, c.lifeNo, "👑 圣子争锋：你已是本世圣子——位子只有一个，已经在你头上了。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (rankIdx < cfg.minRankIdx || c.realmIdx < cfg.minRealmIdx) {
          hint(state, c.lifeNo, `👑 圣子争锋：争锋要先有候选资格——需位阶达「${sectRankById(SECT_RANKS_IDS[cfg.minRankIdx] ?? "")?.name ?? ""}」且境界达${realms[cfg.minRealmIdx]?.name ?? ""}境（现位阶 ${sectRankById(c.sectRankId)?.name ?? "无"}、${realms[c.realmIdx]?.name ?? ""}境）。资格不到，报名处不收。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastChampionYear === c.actionYear) {
          hint(state, c.lifeNo, "👑 圣子争锋：今年的争锋你已经参加过了——败了也保留候选资格，明年再来争。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
        let wins = 0;
        const lines: string[] = [];
        const pool = SECT_ESTATE.disciples;
        for (let r = 0; r < cfg.rounds; r++) {
          const foeName = `${pool.surnames[(r * 3 + c.lifeNo) % pool.surnames.length] ?? ""}${pool.givenNames[(r * 5 + c.lifeNo) % pool.givenNames.length] ?? ""}`;
          const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx + cfg.dcPerRound * r;
          const roll = rollCheck(state, c, COMBAT_CHECK.attr, dc, fateCheckBonus(c, "combat") + squadCombatBonusOf(c), [], "normal", { system: "combat" });
          if (roll.success) wins++;
          lines.push(`第 ${r + 1} 轮对圣子候选${foeName}（难度 ${dc}）：${roll.success ? "胜" : "负"}`);
        }
        const placement = cfg.placements.find((p) => wins >= p.minWins) ?? cfg.placements[cfg.placements.length - 1]!;
        ev.lastChampionYear = c.actionYear;
        advanceActionMonths(state, "fight");
        if (placement.crown) {
          c.sectRankId = cfg.winRankId;
          ev.holyByContest = true;
          c.stones += cfg.supportStones;
          c.sectContrib += cfg.supportContrib;
          pushLog(state, c.lifeNo, "sect", `👑 圣子争锋：${lines.join("；")}——${wins} 胜全胜！诸峰长老共同见证：你登上圣子之位（位阶直升「${sectRankById(cfg.winRankId)?.name ?? "圣子"}」），宗门资源扶持随之而下：灵石 +${cfg.supportStones}、宗门贡献 +${cfg.supportContrib}。圣子之位每世唯一，这一世，它是你的了。`);
        } else {
          c.stones += placement.stones;
          c.sectContrib += placement.contrib;
          pushLog(state, c.lifeNo, "sect", `👑 圣子争锋：${lines.join("；")}——${wins} 胜，名次「${placement.name}」：灵石 +${placement.stones}、宗门贡献 +${placement.contrib}。圣子之位今年旁落，但你的候选资格保留——明年再来争，位子还在那儿。`);
        }
        checkDeath(state, "圣子争锋后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};

// 位阶序号小工具（按 id 查序号、按序号查 id 各一份）。
function SECT_RANKS_IDX(rankId: string): number {
  return SECT_RANKS.findIndex((r) => r.id === rankId);
}
const SECT_RANKS_IDS: string[] = SECT_RANKS.map((r) => r.id);
