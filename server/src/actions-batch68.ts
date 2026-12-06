// 轮回修仙跑团 — 第 68 批动作：收官簇（轮回营地 /
// 有限轮回挑战 / 天道修饰器展示 / 飞升后篇章）。
// U-003 营地扩建（campInvest：只在轮回结算期、投本世
// 带回的传承点，Q24 与洞府并存分工；开局加成在降生
// 落定 state.applyFinaleBirth）；U-032 挑战本体
// （challengeStart 二选一终点开局 / challengeAbandon
// 弃局；倒计时在 respond 派生、判负在 checkDeath 尾
// settleChallengeAtDeath）；U-530 十一世飞升终点（胜
// 负在 ascend 落定）；U-531 九世核心功法（coreCul-
// tivate：第九世、资粮齐备才修得成）；U-327 以命换
// 资源（tradeLife：只在挑战进行中，兵解此身换下一世
// 资粮包或跨世轮回点，Q22 主模式不可用）；飞升后篇
// 章（ascend 渡劫飞升 + 二选一带走/留下 U-176、
// buildFacility / recruitDisciple 仙界自立宗门、
// exploreImmortal 仙界新地图行走 U-543、enterSanc-
// tuary / counterattack 圣地庇护与复兴 U-209；篇章
// 推进 U-522 由各里程碑派生）。数值全在 finale.json；
// 本批新增随机只有仙界行走一处、走只读快照种子（存
// 档 id + 世号 + 地点 + 行走次数），不取 rngSeq。柜
// 台动作不耗行动点、不推进月份（tradeLife 与 ascend
// 是主动终结本世的例外：它们就是那一世的句号）。

import { defineAction, z } from "@hatch/space-sdk";
import {
  FINALE, challengeGoalById, immortalFacilityById, immortalLocationById, tradePackById,
} from "./data";
import {
  SAVE_ID, challengeRunLifeOf, challengeSuppliesOf, checkDeath, loadState, notePendingEventBlock,
  pushLog, recordClue, saveState, type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch68Actions = {

  finale: defineAction({
    description: "收官簇（第 68 批）：campInvest 轮回结算期扩建营地（U-003）；challengeStart 开有限轮回挑战（二选一终点，U-032/U-530/U-531）、challengeAbandon 弃局、tradeLife 挑战内以命换资源（U-327）、coreCultivate 第九世修核心功法（U-531）；ascend 渡劫飞升并二选一带走/留下（U-522/U-176）、buildFacility/recruitDisciple 仙界立宗（U-176）、exploreImmortal 行走仙界新地图（U-543）、enterSanctuary/counterattack 圣地庇护与复兴反攻（U-209）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["campInvest", "challengeStart", "challengeAbandon", "tradeLife", "coreCultivate", "ascend", "buildFacility", "recruitDisciple", "exploreImmortal", "enterSanctuary", "counterattack"]),
      goalId: z.string().max(20).optional(),
      packId: z.string().max(20).optional(),
      choice: z.enum(["carry", "leave"]).optional(),
      facilityId: z.string().max(20).optional(),
      locationId: z.string().max(20).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      const F = FINALE;

      // ---------- U-003 营地扩建（只在轮回结算期） ----------
      if (args.kind === "campInvest") {
        const re = state.reincarnation;
        if (!c.dead || !re) {
          hint(state, c.lifeNo, "⛺ 轮回营地：营地只在轮回结算时扩建（Q24 分工）——这一世还没走到结算的时候。");
          await saveState(ctx, state); return toResponse(state);
        }
        const camp = state.camp;
        const nextRow = F.camp.levels[camp.level];
        if (!nextRow) {
          hint(state, c.lifeNo, `⛺ 轮回营地：营地已到 ${camp.level} 级满级——带回的资源再多，也扩不出第六级了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
        const entryCost = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
        const available = c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) - keptCost - entryCost;
        if (nextRow.costLegacy > available) {
          hint(state, c.lifeNo, `⛺ 轮回营地：扩到 ${nextRow.level} 级要投 ${nextRow.costLegacy} 点传承点，你这世带回又没花掉的只有 ${Math.max(0, available)} 点（赎回保留与入门已先占了账）——先紧着赎回，营地下一世再扩。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // 扣账：先扣本世新得（legacyEarned）、再扣旧余额，
        // 与 reincarnate 的传承点结算公式同账（总和不变式）。
        let rest = nextRow.costLegacy;
        const fromEarned = Math.min(rest, Math.max(0, re.legacyEarned));
        re.legacyEarned -= fromEarned; rest -= fromEarned;
        if (rest > 0) c.legacyPoints -= rest;
        camp.level = nextRow.level;
        camp.invested += nextRow.costLegacy;
        pushLog(state, c.lifeNo, "system", `⛺ 轮回营地扩建：把本世带回的 ${nextRow.costLegacy} 点传承点投进营地——营地升到 ${camp.level} 级（累计投入 ${camp.invested} 点）。下一世开局即享加成：灵石 +${nextRow.startStones}、修为 +${nextRow.startCult}（U-003：营地管跨世积累、洞府管本世修炼，两者并存不合并）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- 以下诸项须本世在世 ----------
      if (c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const ch = state.challenge;

      // ---------- U-032 挑战开局（Q21：一入口、二选一终点） ----------
      if (args.kind === "challengeStart") {
        if (ch.status === "running") {
          hint(state, c.lifeNo, "⌛ 有限轮回挑战：已有一局在进行中——先把这一局走完（或弃局）再开新局。");
          await saveState(ctx, state); return toResponse(state);
        }
        const goal = args.goalId ? challengeGoalById(args.goalId) : undefined;
        if (!goal) {
          hint(state, c.lifeNo, "⌛ 有限轮回挑战：开局须先选一个终点——十一世飞升，或九世核心功法（二选一，Q21）。");
          await saveState(ctx, state); return toResponse(state);
        }
        state.challenge = {
          goalId: goal.id, status: "running", startLifeNo: c.lifeNo,
          shardsBase: state.mainline?.shards ?? 0, peakRealm: c.realmIdx,
          coreDone: false, tradesUsed: 0, pendingPack: false, finishedLifeNo: 0,
        };
        pushLog(state, c.lifeNo, "system", `⌛ 有限轮回挑战 · 开局：终点选定「${goal.name}」（${goal.lives} 世为限，倒计时自本世起算）。${goal.desc}（U-032/Q21：只有一个挑战入口、开局选终点；不开启时主模式无限轮回毫无影响。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "challengeAbandon") {
        if (ch.status !== "running") {
          hint(state, c.lifeNo, "⌛ 有限轮回挑战：眼下没有进行中的局可弃。");
          await saveState(ctx, state); return toResponse(state);
        }
        ch.status = "abandoned";
        ch.finishedLifeNo = c.lifeNo;
        pushLog(state, c.lifeNo, "system", "⌛ 有限轮回挑战 · 弃局：这一局就此作罢——命轮倒计时停下，主模式的无限轮回照旧。想再挑战，随时重新开局。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-327 以命换资源（Q22：只在挑战进行中） ----------
      if (args.kind === "tradeLife") {
        if (ch.status !== "running") {
          hint(state, c.lifeNo, "🩸 以命换资源：这条路只在有限轮回挑战里走得通（Q22）——主模式世数无限，花一世没有代价、也就不成抉择。先去开一局挑战。");
          await saveState(ctx, state); return toResponse(state);
        }
        const pack = args.packId ? tradePackById(args.packId) : undefined;
        if (!pack) {
          hint(state, c.lifeNo, "🩸 以命换资源：先选定要换的那一包——下一世的资粮包，还是当即入账的跨世加成。");
          await saveState(ctx, state); return toResponse(state);
        }
        ch.tradesUsed += 1;
        if (pack.pointsNow > 0) {
          state.reincarnationPoints += pack.pointsNow;
          pushLog(state, c.lifeNo, "system", `🩸 以命换资源 · ${pack.name}：跨世加成先落账——轮回点 +${pack.pointsNow}（余 ${state.reincarnationPoints}）。这一世的命，随后就兑付了。`);
        }
        if (pack.nextStones > 0 || pack.nextCult > 0) {
          ch.pendingPack = true;
          pushLog(state, c.lifeNo, "system", `🩸 以命换资源 · ${pack.name}：资粮包已封好（下一世开局灵石 +${pack.nextStones}、修为 +${pack.nextCult}，降生当刻兑现）。这一世的命，随后就兑付了。`);
        }
        c.hp = 0;
        checkDeath(state, "以命换资源：自愿兵解此身（有限轮回挑战内的抉择）");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-531 第九世修核心功法 ----------
      if (args.kind === "coreCultivate") {
        if (ch.status !== "running" || ch.goalId !== "core") {
          hint(state, c.lifeNo, `📿 核心功法${F.challenge.coreName}：只有选了「九世核心功法」终点的挑战局里，才有这一门功法可修。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const runLife = challengeRunLifeOf(state, c.lifeNo);
        const goal = challengeGoalById("core")!;
        if (runLife < goal.lives) {
          hint(state, c.lifeNo, `📿 核心功法${F.challenge.coreName}：前八世只攒资粮、不修此功——你眼下是本局第 ${runLife} 世，到第九世、资粮齐备，才真正修得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const supplies = challengeSuppliesOf(state);
        const unmet = supplies.filter((s) => !s.met);
        if (unmet.length > 0) {
          hint(state, c.lifeNo, `📿 核心功法${F.challenge.coreName}：第九世到了，但资粮还缺——${unmet.map((s) => `${s.label} ${s.have}/${s.need}`).join("；")}。这一世走完仍未修成，这一局就结束了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        ch.coreDone = true;
        ch.status = "won";
        ch.finishedLifeNo = c.lifeNo;
        c.legacyPoints += F.challenge.coreRewardLegacy;
        pushLog(state, c.lifeNo, "goal", `🏆 有限轮回挑战 · 达成：「九世核心功法」——前八世攒下的资粮在第九世一次兑现，${F.challenge.coreName}真正修成（传承点 +${F.challenge.coreRewardLegacy} 已入账）。轮回次数做成倒计时资源的这一局，你赢了（U-531）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-522/U-176 渡劫飞升（二选一带走/留下） ----------
      if (args.kind === "ascend") {
        const A = F.ascension;
        if (state.ascension.ascended) {
          hint(state, c.lifeNo, "🌤️ 飞升：你已经飞升过了——仙身在仙界立着，篇章在轮回页的「飞升后篇章」里继续。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < A.reqRealmIdx) {
          hint(state, c.lifeNo, `🌤️ 飞升：天门只对渡劫境（境界序号 ${A.reqRealmIdx}）开——你眼下止步序号 ${c.realmIdx}，还差着境界。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const choice = args.choice ?? "leave";
        const a = state.ascension;
        a.ascended = true;
        a.ascendedLife = c.lifeNo;
        a.choice = choice;
        if (choice === "carry") {
          const carried = Math.min(A.carryCap, Math.floor(c.stones * A.carryRatePct / 100));
          a.crystals += carried;
          a.foundation = 0;
          pushLog(state, c.lifeNo, "system", `🎒 飞升结算 · 带走：你把世俗物资带上天门——灵石 ${c.stones} 按 ${A.carryRatePct}% 折作仙晶 +${carried}（封顶 ${A.carryCap}）随身；代价是仙界宗门从零起步、没有根基加成（U-176 二选一）。`);
        } else {
          a.foundation = A.leaveFoundation;
          pushLog(state, c.lifeNo, "system", `🕊️ 飞升结算 · 留下：世俗物资一概留给人间（灵石就此清零、随轮回规矩走）——舍得干净，仙界宗门因此多了一分根基：设施与弟子产出 +${A.foundationYieldPct}%（U-176 二选一）。`);
        }
        pushLog(state, c.lifeNo, "mainline", `🌤️ 白日飞升：${c.name}于第 ${c.lifeNo} 世渡劫功成、天门大开——飞升不是终点，是新篇章的第一页：仙界新地图、新规则、仙界宗门与人族圣地，自此都在轮回页的「飞升后篇章」里展开（U-522/U-543）。本世按功成坐化论进轮回结算。`);
        recordClue(state, "ascension", "飞升 · 新篇章开启", "渡劫飞升之后，仙界篇章开启：仙界宗门、圣地与新地图自此可经营行走。", "飞升");
        // U-530：挑战「十一世飞升」终点的胜局落定（额度内飞升即胜）。
        if (ch.status === "running" && ch.goalId === "ascend") {
          const runLife = challengeRunLifeOf(state, c.lifeNo);
          const goal = challengeGoalById("ascend")!;
          if (runLife >= 1 && runLife <= goal.lives) {
            ch.status = "won";
            ch.finishedLifeNo = c.lifeNo;
            pushLog(state, c.lifeNo, "goal", `🏆 有限轮回挑战 · 达成：「十一世飞升」——本局第 ${runLife} 世（限 ${goal.lives} 世）渡劫飞升，额度内证道，这一局你赢了（U-530）。`);
          }
        }
        c.dead = true;
        c.deathCause = "渡劫飞升，功成坐化于天门之外";
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- 飞升后诸项（须已飞升） ----------
      const a = state.ascension;
      if (!a.ascended) {
        hint(state, c.lifeNo, "🌤️ 飞升后篇章：这一页还没翻开——先有一世渡劫飞升，仙界的门才开。");
        await saveState(ctx, state); return toResponse(state);
      }
      const A = F.ascension;

      // ---------- U-176 仙界立宗：建一处设施 ----------
      if (args.kind === "buildFacility") {
        const fac = args.facilityId ? immortalFacilityById(args.facilityId) : undefined;
        if (!fac) { hint(state, c.lifeNo, "🏯 仙界立宗：先选定要建的设施——丹房、剑阁还是灵田。"); await saveState(ctx, state); return toResponse(state); }
        const level = a.facilities[fac.id] ?? 0;
        const cost = fac.baseCost * (level + 1);
        if (a.crystals < cost) {
          hint(state, c.lifeNo, `🏯 仙界立宗：${fac.name}升到 ${level + 1} 级要 ${cost} 仙晶，你只有 ${a.crystals}——先去行走仙界地图攒些仙晶。`);
          await saveState(ctx, state); return toResponse(state);
        }
        a.crystals -= cost;
        a.facilities[fac.id] = level + 1;
        pushLog(state, c.lifeNo, "system", `🏯 仙界立宗 · ${fac.name}：耗仙晶 ${cost}，${fac.name}升到 ${level + 1} 级（月产仙晶 ${fac.yieldPerLevel * (level + 1)}）。飞升后自立宗门，丹房、剑阁、灵田，一砖一瓦都是新篇章的地基（U-176）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-176 仙界立宗：招一名弟子 ----------
      if (args.kind === "recruitDisciple") {
        const facLevels = A.facilities.reduce((sum, f) => sum + (a.facilities[f.id] ?? 0), 0);
        const cap = A.discipleBaseCap + facLevels;
        if (a.disciples >= cap) {
          hint(state, c.lifeNo, `🏯 仙界立宗：弟子已满 ${cap} 人（上限 = 基础 ${A.discipleBaseCap} + 设施总等级 ${facLevels}）——先把丹房剑阁灵田建起来，再广收门徒。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (a.crystals < A.discipleCost) {
          hint(state, c.lifeNo, `🏯 仙界立宗：招一名弟子要 ${A.discipleCost} 仙晶（安家与入门用度），你只有 ${a.crystals}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        a.crystals -= A.discipleCost;
        a.disciples += 1;
        pushLog(state, c.lifeNo, "system", `🏯 仙界立宗 · 收徒：耗仙晶 ${A.discipleCost}，第 ${a.disciples} 名弟子入门（每名弟子月产仙晶 ${A.discipleYield}、月耗俸晶 ${A.discipleUpkeep}）。仙界宗门的香火，自此续上了（U-176）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-543 行走仙界新地图 ----------
      if (args.kind === "exploreImmortal") {
        const loc = args.locationId ? immortalLocationById(args.locationId) : undefined;
        if (!loc) { hint(state, c.lifeNo, "🗺️ 仙界行走：先在仙界地图上选定一处去处。"); await saveState(ctx, state); return toResponse(state); }
        const hurtLeft = a.spiritHurtUntilWorldMonth - state.worldMonths;
        if (hurtLeft > 0) {
          hint(state, c.lifeNo, `🗺️ 仙界行走：真灵还没养好——还须静养 ${hurtLeft} 个月（仙界灵气狂暴，伤了真灵急不得；入了圣地庇护则失败不伤真灵）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        a.exploreCount += 1;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `immortal:explore:${loc.id}`, a.exploreCount));
        const roll = rng.int(1, 100);
        const dc = Math.max(5, loc.dc - Math.floor(c.sense / 10));
        if (roll >= dc) {
          const gain = Math.floor(rng.int(loc.gainMin, loc.gainMax) * A.gainMultiplierPct / 100);
          a.crystals += gain;
          pushLog(state, c.lifeNo, "explore", `🗺️ 仙界行走 · ${loc.name}：掷 ${roll} ≥ 检定 ${dc}（原 ${loc.dc}，神识 ${c.sense} 折 −${Math.floor(c.sense / 10)}）——满载而归，仙晶 +${gain}（仙界灵气狂暴、收获按 ${A.gainMultiplierPct}% 折算，余 ${a.crystals}）。${loc.desc}`);
        } else if (a.sanctuaryEntered) {
          pushLog(state, c.lifeNo, "explore", `🗺️ 仙界行走 · ${loc.name}：掷 ${roll} < 检定 ${dc}，这一趟空手而回——好在圣地庇护在身，真灵无损（U-209：庇护期内失败不伤真灵）。`);
        } else {
          a.spiritHurtUntilWorldMonth = state.worldMonths + A.hurtMonths;
          pushLog(state, c.lifeNo, "explore", `🗺️ 仙界行走 · ${loc.name}：掷 ${roll} < 检定 ${dc}——狂暴灵气反噬，真灵受损，须静养 ${A.hurtMonths} 个月才能再入仙界行走（U-543 新规则：仙界更残酷；入圣地庇护可免此伤）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-209 入圣地 ----------
      if (args.kind === "enterSanctuary") {
        if (a.sanctuaryEntered) {
          hint(state, c.lifeNo, "🕯️ 人族圣地：你已经在圣地的庇护之下了——低头积蓄，等复兴进度满格的那一天。");
          await saveState(ctx, state); return toResponse(state);
        }
        a.sanctuaryEntered = true;
        pushLog(state, c.lifeNo, "system", `🕯️ 入圣地：${A.sanctuary.name}的门为你开了一线——自此仙界行走失败不伤真灵，复兴进度按月积（${A.sanctuary.shelterPerMonth}/月）、按世结（每世 +${A.sanctuary.perLifeBase} + 境界×${A.sanctuary.perLifePerRealm}）。忍辱负重，是为了反攻那一天（U-209）。`);
        recordClue(state, "ascension", "圣地 · 忍辱积蓄", "入人族圣地：庇护飞升者、积蓄复兴之力，进度按月积、按世结。", A.sanctuary.name);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-209 复兴反攻 ----------
      if (args.kind === "counterattack") {
        const S = A.sanctuary;
        if (!a.sanctuaryEntered) {
          hint(state, c.lifeNo, "🕯️ 复兴反攻：还没入圣地——没有积蓄，谈何反攻。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (a.revivalProgress < S.progressCap) {
          hint(state, c.lifeNo, `🕯️ 复兴反攻：复兴进度 ${a.revivalProgress}/${S.progressCap} 还没满——忍辱积蓄的日子还没到头。`);
          await saveState(ctx, state); return toResponse(state);
        }
        a.revivalProgress -= S.counterCost;
        a.counterattacks += 1;
        a.crystals += S.counterReward;
        pushLog(state, c.lifeNo, "goal", `⚔️ 圣地反攻 · 第 ${a.counterattacks} 次：攒了这么多世的力量，一次打出去——夺回仙晶 +${S.counterReward}（余 ${a.crystals}），复兴进度回落到 ${a.revivalProgress}/${S.progressCap} 继续积蓄（U-209：庇护所终成复兴据点）。`);
        recordClue(state, "ascension", `圣地反攻 · 第 ${a.counterattacks} 次`, "复兴进度满格后反攻告捷：飞升之后的世界更残酷，但人族有了自己的声音。", A.sanctuary.name);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
