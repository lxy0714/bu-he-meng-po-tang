// 轮回修仙跑团 — 第 34 批动作：宗门经营与传承一簇——
// 多条成长线投入（U-199：产业/人才/声望三线独立升级、各
// 投入灵石与时间，效果在 state 的月结与名册口径里现
// 算）、收徒（U-206：金丹后收亲传徒弟、指定功法与法宝
// 的继承摹本——原件保留、摹本不复制永久加成）、戒律审
// 判（U-208：弟子犯戒待审，由玩家在 罚灵石 / 罚闭关 /
// 逐出师门 三种处置里裁定；犯戒生成在 settleDisciples-
// Months 的办差归来分支、走只读快照种子）、徒弟接引领
// 取（U-207：陨落后徒弟的跨世接引在 buildReincarnation
// 落定，本动作是下一世的领取口）。月度收支账（U-200）
// 与宗门地位爬升（U-210）是结算层：前者在 settleSect-
// Ledger34 里按月自动结算（俸禄/忠诚/离宗），后者在
// buildReincarnation 记账、拜入落定（actions-play join）
// 折算，本文件无对应 kind。数值全在配置表 content/
// sect-estate.json 的新节。随机只在收徒取名一个新动作里
// 取号（新种子 key disciple:apprentice），不挤动任何既
// 有流程的种子序列。

import { defineAction, z } from "@hatch/space-sdk";
import {
SECT_ESTATE, artifactById, techById,
} from "./data";
import {
advanceActionMonths, applyEffects, checkDeath, emptySectEvents,
emptySectGrowthLines, loadState, notePendingEventBlock, pushLog, realmsFor,
rngForNext, saveState, spendActionPoints,
type Character, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function ensureFields(c: Character) {
  if (!c.disciples) c.disciples = [];
  if (!c.sectLines) c.sectLines = emptySectGrowthLines();
  if (c.apprentice === undefined) c.apprentice = null;
  if (!c.sectEvents) c.sectEvents = emptySectEvents();
  if (c.sectEvents.ledgerArrearsMonths === undefined) c.sectEvents.ledgerArrearsMonths = 0;
}

/** 门墙归属口径（与第 28/33 批同口径）：青云宗弟子在山门、自建门派在洞府。 */
function estateAffiliation(c: Character): "sect" | "own" | "" {
  if (c.sectRankId && c.locationId === "sect") return "sect";
  if (c.ownSect && c.locationId === "cave") return "own";
  return "";
}

export const batch34Actions = {

  sectGrowth: defineAction({
    description: "宗门经营与传承（第 34 批）：investLine 投入一条宗门成长线（U-199：lineId=industry 产业/talent 人才/prestige 声望，各线独立升级、耗灵石与宗门差事行动点，产业放大弟子灵石产出、人才扩名册、声望按月积攒宗门声望）；takeApprentice 收亲传徒弟（U-206：须金丹境、耗灵石，徒弟随年月成长）；designateInherit 指定徒弟的继承摹本（U-206：inheritKind=technique 把当前功法摹本给徒弟、inheritKind=artifact 把当前持有法宝摹本给徒弟，原件保留、摹本不复制永久加成）；preceptTrial 审判犯戒弟子（U-208：penalty=fine 罚灵石/seclusion 罚闭关/expel 逐出师门，犯戒由弟子办差归来时按戒律表掷定记账）；bondClaim 领取徒弟的跨世接引（U-207：上一世徒弟作接引人指引取回遗藏、或作遗藏守护者守住遗藏，领取后接引落定）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["investLine", "takeApprentice", "designateInherit", "preceptTrial", "bondClaim"]),
      lineId: z.enum(["industry", "talent", "prestige"]).optional(),
      inheritKind: z.enum(["technique", "artifact"]).optional(),
      discipleId: z.string().min(1).max(60).optional(),
      penalty: z.enum(["fine", "seclusion", "expel"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      if (!state.sectLegacy) state.sectLegacy = { rankIdx: 0, rankId: "" };
      const ev = c.sectEvents;
      const realms = realmsFor(state.settings);

      // ---------- U-199 成长线投入 ----------
      if (args.kind === "investLine") {
        const cfg = SECT_ESTATE.growthLines;
        const line = cfg.lines.find((l) => l.id === args.lineId);
        if (!line || !args.lineId) {
          hint(state, c.lifeNo, "🏗️ 成长线：产业、人才、声望——先点明要投入哪一条线再说。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (estateAffiliation(c) === "") {
          hint(state, c.lifeNo, "🏗️ 成长线：经营是门墙里的事——青云宗弟子在青云山门经营，立了自家门派的回听涛洞府经营。");
          await saveState(ctx, state); return toResponse(state);
        }
        const level = c.sectLines[args.lineId];
        if (level >= cfg.maxLevel) {
          hint(state, c.lifeNo, `🏗️ 成长线 · ${line.name}：这条线已经经营到第 ${cfg.maxLevel} 级、到顶了——门中的${line.name}，一时再难寸进。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = cfg.costBase + cfg.costGrowth * level;
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🏗️ 成长线 · ${line.name}：把${line.name}线从第 ${level} 级抬到第 ${level + 1} 级，要投入灵石 ${cost}（现有 ${c.stones}）——经营是一笔一笔砸出来的，先攒够再说。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= cost;
        c.sectLines[args.lineId] = level + 1;
        advanceActionMonths(state, "sectChore");
        const effectText = args.lineId === "industry"
          ? `门下弟子营生上缴的灵石自此 +${cfg.industryYieldPctPerLevel * (level + 1)}%`
          : args.lineId === "talent"
            ? `弟子名册上限自此 +${cfg.talentRosterPerLevel * (level + 1)} 人`
            : `宗门声望自此每月 +${cfg.prestigePerLevelPerMonth * (level + 1)}（封顶为止）`;
        pushLog(state, c.lifeNo, "sect", `🏗️ 成长线 · ${line.name} 第 ${level + 1} 级：你拨出灵石 ${cost}、亲自督办了一阵——${line.desc}这条线抬到了第 ${level + 1} 级：${effectText}。宗门不是靠一个人撑起来的，是一条线一条线经营出来的。`);
        checkDeath(state, "经营成长线后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-206 收徒 ----------
      if (args.kind === "takeApprentice") {
        const cfg = SECT_ESTATE.apprentice;
        if (c.apprentice) {
          hint(state, c.lifeNo, `🎓 收徒：你已经收了${c.apprentice.name}作亲传徒弟——亲传只收一个，先把这个教出来再说。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < cfg.minRealmIdx) {
          hint(state, c.lifeNo, `🎓 收徒：收徒传道是金丹真人才有的资格——境界达${realms[cfg.minRealmIdx]?.name ?? ""}境（现${realms[c.realmIdx]?.name ?? ""}境）再说。自己还没站稳，教不了别人。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (estateAffiliation(c) === "") {
          hint(state, c.lifeNo, "🎓 收徒：收徒要在门墙之内行礼——青云宗弟子在青云山门收，立了自家门派的回听涛洞府收。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.takeStones) {
          hint(state, c.lifeNo, `🎓 收徒：收徒要备束脩与见面礼灵石 ${cfg.takeStones}（现有 ${c.stones}）——先攒够再开山收徒。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= cfg.takeStones;
        const dcfg = SECT_ESTATE.disciples;
        const rng = rngForNext(state, "disciple:apprentice");
        const name = `${rng.item(dcfg.surnames)}${rng.item(dcfg.givenNames)}`;
        c.apprentice = { name, cult: 0, ageMonths: 12 * 12, lifespanYears: cfg.lifespanYears, techniqueId: "", artifactId: "" };
        advanceActionMonths(state, "sectChore");
        pushLog(state, c.lifeNo, "sect", `🎓 收徒：焚香、敬茶、叩首——${name}自今日起是你的亲传徒弟（束脩灵石 −${cfg.takeStones}）。他会随年月在你门下成长；你可以指定他继承你一门功法与一件法宝的摹本（你留原件、他得摹本）。你若陨落，他还活着的话，会成为你下一世的接引人或遗藏守护者——师徒的缘分，能续到下一世。`);
        checkDeath(state, "收徒后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-206 指定继承摹本 ----------
      if (args.kind === "designateInherit") {
        const ap = c.apprentice;
        if (!ap) {
          hint(state, c.lifeNo, "🎓 指定继承：你还没有亲传徒弟——先收了徒弟，才谈得上指定继承。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.inheritKind === "technique") {
          if (!c.techniqueId) {
            hint(state, c.lifeNo, "🎓 指定继承 · 功法：你自己眼下没有在修的功法——没有原件，就摹不出摹本。先学一门功法再说。");
            await saveState(ctx, state); return toResponse(state);
          }
          const tech = techById(c.techniqueId);
          ap.techniqueId = c.techniqueId;
          pushLog(state, c.lifeNo, "sect", `🎓 指定继承 · 功法摹本：你把《${tech?.name ?? c.techniqueId}》的摹本郑重交到${ap.name}手里——原件仍在你处，摹本只载功法本身、不带你半分永久加成（防的是有人拿摹本刷传承）。他日他凭这本摹本入门，你这一脉的功法就算传下去了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.inheritKind === "artifact") {
          if (!c.artifactId) {
            hint(state, c.lifeNo, "🎓 指定继承 · 法宝：你眼下没有持有法宝——没有原件，就摹不出摹本。先得一件法宝再说。");
            await saveState(ctx, state); return toResponse(state);
          }
          const art = artifactById(c.artifactId);
          ap.artifactId = c.artifactId;
          pushLog(state, c.lifeNo, "sect", `🎓 指定继承 · 法宝摹本：你把「${art?.name ?? c.artifactName}」的摹本交到${ap.name}手里——原件仍在你处，摹本形制虽似、威能另算，不复制原宝的任何永久加成。法宝传人，看的是这份心意与传承本身。`);
          await saveState(ctx, state); return toResponse(state);
        }
        hint(state, c.lifeNo, "🎓 指定继承：要指定功法摹本还是法宝摹本——点明一样再说。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-208 戒律审判 ----------
      if (args.kind === "preceptTrial") {
        const cfg = SECT_ESTATE.precepts;
        const d = c.disciples.find((x) => x.id === args.discipleId);
        if (!d) {
          hint(state, c.lifeNo, "⚖️ 戒律审判：名册上没有这名弟子——审判要落在具体人头上。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!d.pendingTrial) {
          hint(state, c.lifeNo, `⚖️ 戒律审判：${d.name}眼下没有待审的犯戒——没犯戒的人，审什么。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const precept = cfg.list.find((p) => p.id === d.lastPreceptId) ?? cfg.list[0]!;
        if (args.penalty === "fine") {
          if (c.stones < cfg.fineStones) {
            hint(state, c.lifeNo, `⚖️ 戒律审判 · 罚灵石：罚金 ${cfg.fineStones} 灵石由门中公账出——账上现有 ${c.stones}，凑不齐。先攒够灵石，或改判闭关/逐出。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= cfg.fineStones;
          d.pendingTrial = false;
          pushLog(state, c.lifeNo, "sect", `⚖️ 戒律审判 · 罚灵石：${d.name}犯「${precept.name}」（${precept.desc}）一案审结——罚灵石 ${cfg.fineStones}（门中公账出），以儆效尤。这是他第 ${d.infractions ?? 0} 回犯戒；再犯到第 ${cfg.expelThreshold} 回，按门规自动逐出。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.penalty === "seclusion") {
          d.pendingTrial = false;
          d.secludedUntil = c.totalMonths + cfg.seclusionMonths;
          pushLog(state, c.lifeNo, "sect", `⚖️ 戒律审判 · 罚闭关：${d.name}犯「${precept.name}」（${precept.desc}）一案审结——罚闭关 ${cfg.seclusionMonths} 个月：闭关期间不修炼、不产出、不可出战，关满才放出来。这是他第 ${d.infractions ?? 0} 回犯戒；再犯到第 ${cfg.expelThreshold} 回，按门规自动逐出。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.penalty === "expel") {
          c.disciples = c.disciples.filter((x) => x.id !== d.id);
          c.squad = (c.squad ?? []).filter((id) => id !== d.id);
          ev.sectPrestige = Math.max(0, ev.sectPrestige - cfg.prestigeLossOnExpel);
          pushLog(state, c.lifeNo, "sect", `⚖️ 戒律审判 · 逐出师门：${d.name}犯「${precept.name}」（${precept.desc}）一案审结——逐出师门，名册除名（宗门声望 −${cfg.prestigeLossOnExpel}：逐人出门，门墙的脸面也要跟着掉一层）。戒律立着，门墙才不散。`);
          await saveState(ctx, state); return toResponse(state);
        }
        hint(state, c.lifeNo, "⚖️ 戒律审判：罚灵石、罚闭关还是逐出师门——点明一桩处置再说。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-207 领取跨世接引 ----------
      if (args.kind === "bondClaim") {
        const cfg = SECT_ESTATE.apprentice;
        const bond = state.apprenticeBond;
        if (!bond) {
          hint(state, c.lifeNo, "🕯️ 故人接引：这一世没有等你的故人——那是上一世收过亲传徒弟、且徒弟在你陨落后还活着，才续得上的缘分。");
          await saveState(ctx, state); return toResponse(state);
        }
        state.apprenticeBond = null;
        if (bond.role === "guardian") {
          c.stones += cfg.bondGuardianStones;
          pushLog(state, c.lifeNo, "sect", `🕯️ 遗藏守护者：你循着前世的感应寻到藏处——${bond.name}（你第 ${bond.fromLife} 世的亲传徒弟）守在那里，鬓边已有了霜色。他把守了多年的遗藏交到你手里：这些年他替你挡下了三拨觊觎者的窥探，遗藏分毫未损，另有他攒下的供奉灵石 +${cfg.bondGuardianStones}。师徒一场——他守的不是宝，是你回来那条路。`);
        } else {
          applyEffects(state, { cult: cfg.bondGuideCult });
          c.stones += cfg.bondGuideStones;
          pushLog(state, c.lifeNo, "sect", `🕯️ 接引人：山道转弯处站着一个人——${bond.name}，你第 ${bond.fromLife} 世亲手教出来的徒弟。他说师父临终前他就知道，你还会回来。他领着你走完寻回前世遗藏的路，又把这些年替你攒的灵石 +${cfg.bondGuideStones} 塞给你，临别指点了一番修行（修为 +${cfg.bondGuideCult}）。轮回隔世，师徒还能再见一面——这一面过后，他也要去走自己的路了。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
