// 轮回修仙跑团 — 第 49 批动作：斗法终局——惨胜假死抉择
// （U-369：惨胜时战利品在 state.resolveFight 暂存，玩家在
// 此领取入账，或弃之以神躯/神识残存形式假死：对外已死、
// 仇敌停追、因果暂结，残存期内斗法受罚、修为单次打折，
// 期满自解且每世有上限，防无限假死逃债）、燃命抉择
// （U-370：故人濒死时燃自身寿元或修为相救，代价按危急档
// 查表，被救者存活、得因果与好感回报；燃命致死走既有
// checkDeath 死法分支、死因记燃命陨落，不另起保留率）、
// 斗剑大会（U-372：按世内周期开启、缴报名灵石、代表本宗
// 出战跨门派比剑，三轮模拟对手明示，胜负定个人奖励/名声
// 与宗门声望）。U-373 本命法宝特效无独立动作：在 state 的
// combatBuildOf / resolveFight 按法宝等级查表触发并入判定
// 明细。数值与文案全在配置表 content/combat-build.json 的
// fate.finale 节；本文件新增随机仅斗剑大会排名一处、走只
// 读快照种子（世号+累计月份），不取 rngSeq、零挤动。柜台
// 动作不耗行动点、不推进月份（与第 43~48 批柜台同口径）。

import { defineAction, z } from "@hatch/space-sdk";
import {
COMBAT_BUILD, burnLifeRowOf, swordMeetRewardOf,
} from "./data";
import {
SAVE_ID, applyEffects, burnPerilOf, checkDeath, gainFame, loadState, notePendingEventBlock, pushLog, saveState,
type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch49Actions = {

  combatFinale: defineAction({
    description: "斗法终局（第 49 批）：pyrrhicClaim 领取惨胜暂存的战利品（U-369）；pyrrhicFeign 放弃战利品假死残存（U-369：残存期内仇敌停追、因果暂结、斗法受罚、修为单次打折，期满自解、每世有上限）；burnLife 燃命救人（U-370：itemId 为 <npcId>:life 燃寿元 / <npcId>:cult 燃修为，代价按该故人危急档查表，被救者存活、得因果与情谊回报，燃命致死入既有轮回结算、死因记燃命陨落）；swordMeetJoin 参加斗剑大会（U-372：周期开启、缴报名灵石、代表本宗出战，三轮比剑定个人奖励/名声与宗门声望）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["pyrrhicClaim", "pyrrhicFeign", "burnLife", "swordMeetJoin"]),
      itemId: z.string().max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const fn = COMBAT_BUILD.fate.finale;

      // ---------- U-369 惨胜抉择：领取战利品 ----------
      if (args.kind === "pyrrhicClaim") {
        const loot = c.pyrrhicLoot;
        if (!loot) { hint(state, c.lifeNo, "眼下没有惨胜暂存的战利品——惨胜（胜得惨烈、气血见底）时战利品才会先暂存待你抉择。"); await saveState(ctx, state); return toResponse(state); }
        c.pyrrhicLoot = null;
        applyEffects(state, { stones: loot.stones, cult: loot.cult });
        pushLog(state, c.lifeNo, "fight", `🎒 惨胜战利品领取：你拖着伤体收起对${loot.enemyName}一战的缴获——灵石 +${loot.stones}、修为 +${loot.cult} 照常入账（与暂存前的结算分开记账，数目分文不少）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-369 惨胜抉择：假死残存 ----------
      if (args.kind === "pyrrhicFeign") {
        const loot = c.pyrrhicLoot;
        if (!loot) { hint(state, c.lifeNo, "假死须借惨胜之机——眼下没有惨胜暂存的战利品，无从诈死脱身。"); await saveState(ctx, state); return toResponse(state); }
        if ((c.feignedUsed ?? 0) >= fn.pyrrhic.maxPerLife) { hint(state, c.lifeNo, `这一世你已假死过 ${c.feignedUsed ?? 0} 次——诈死之术用多了便不灵了（每世至多 ${fn.pyrrhic.maxPerLife} 次），这批战利品还是领了吧。`); await saveState(ctx, state); return toResponse(state); }
        c.pyrrhicLoot = null;
        c.feignedUsed = (c.feignedUsed ?? 0) + 1;
        c.feignedUntil = c.totalMonths + fn.pyrrhic.durationMonths;
        const cultLoss = Math.floor(c.cultivation * (100 - fn.pyrrhic.cultKeepPct) / 100);
        if (cultLoss > 0) c.cultivation -= cultLoss;
        const huntedCleared = c.backlashKind === "hunted";
        if (huntedCleared) { c.backlashKind = ""; c.backlashUntil = 0; }
        pushLog(state, c.lifeNo, "fight", `🎭 假死残存：你弃了对${loot.enemyName}一战的全部战利品（灵石 ${loot.stones}、修为 ${loot.cult} 就此放弃），以神躯/神识残存之法诈死脱身——对外你已「死」了：仇敌停止追杀、因果暂结${huntedCleared ? "（被追杀的反噬也随「死讯」散去）" : ""}。代价是修为单次打折：散去修为 ${cultLoss}（按 ${fn.pyrrhic.cultKeepPct}% 留存结算，不改轮回折损规则）。残存之身未复元：${fn.pyrrhic.durationMonths} 个月内斗法判定 −${fn.pyrrhic.combatPenalty}，期满自解、恢复如常；本世假死已用 ${c.feignedUsed}/${fn.pyrrhic.maxPerLife} 次。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-370 燃命抉择 ----------
      if (args.kind === "burnLife") {
        const raw = args.itemId ?? "";
        const [npcId, mode] = raw.split(":");
        const rel = npcId ? c.relations.find((r) => r.npcId === npcId && r.kind !== "enemy") : undefined;
        if (!rel || (mode !== "life" && mode !== "cult")) { hint(state, c.lifeNo, "燃命救人要先选定一位濒死的故人与燃法——燃寿元，或燃修为。仇敌不在可救之列。"); await saveState(ctx, state); return toResponse(state); }
        const peril = burnPerilOf(c, rel.npcId);
        const row = burnLifeRowOf(peril);
        if (mode === "cult") {
          if (c.cultivation < row.cultCost) { hint(state, c.lifeNo, `燃修为救${rel.name}要燃去修为 ${row.cultCost}（危急 ${peril} 档），你只有 ${c.cultivation}——修为不足，改燃寿元（${row.lifeYears} 年）或先攒修为。`); await saveState(ctx, state); return toResponse(state); }
          c.cultivation -= row.cultCost;
          rel.bond = Math.min(100, rel.bond + row.bond);
          applyEffects(state, { karma: row.karma });
          pushLog(state, c.lifeNo, "fight", `🔥 燃命相救：${rel.name}命悬一线（危急 ${peril} 档），你燃去修为 ${row.cultCost} 为他（她）续命——人救回来了。这一燃结下因果：业力 +${row.karma}、与${rel.name}的情谊 +${row.bond}（燃命与 U-357 以命换能不同：那是斗法里换敌之能，这是救人）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // 燃寿元：只扣寿元上限（寿元数值规则本身不动）；扣后
        // 若已届寿限，即燃命致死——走既有 checkDeath 死法分
        // 支、死因记「燃命陨落」，保留判定照旧例、本项不改。
        c.lifespan = Math.max(1, c.lifespan - row.lifeYears);
        rel.bond = Math.min(100, rel.bond + row.bond);
        applyEffects(state, { karma: row.karma });
        const died = Math.floor(c.totalMonths / 12) >= c.lifespan;
        pushLog(state, c.lifeNo, "fight", `🔥 燃命相救：${rel.name}命悬一线（危急 ${peril} 档），你燃去寿元 ${row.lifeYears} 年为他（她）续命（寿元上限余 ${c.lifespan} 年）——人救回来了。这一燃结下因果：业力 +${row.karma}、与${rel.name}的情谊 +${row.bond}。${died ? "只是这一燃，把你自己的命也燃尽了。" : ""}`);
        if (died) {
          c.hp = 0;
          checkDeath(state, "燃命陨落");
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-372 斗剑大会 ----------
      if (args.kind === "swordMeetJoin") {
        const sm = fn.swordMeet;
        if ((c.swordMeetNextAt ?? 0) > c.totalMonths) { hint(state, c.lifeNo, `斗剑大会刚散场不久（还需 ${(c.swordMeetNextAt ?? 0) - c.totalMonths} 个月才再开）——大会按 ${sm.cycleMonths} 个月一届的周期举办，届时正邪各派都会派代表来定恩怨。`); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < sm.entryFee) { hint(state, c.lifeNo, `参加斗剑大会要缴报名灵石 ${sm.entryFee}，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= sm.entryFee;
        c.swordMeetNextAt = c.totalMonths + sm.cycleMonths;
        // 三轮比剑：对手为模拟生成的各派代表（明示模拟）；
        // 掷定走只读快照种子，同存档同操作同结果。
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "swordmeet", c.totalMonths));
        let wins = 0;
        const lines: string[] = [];
        for (let i = 0; i < sm.rounds; i++) {
          const oppMight = sm.oppMightBase + i * sm.oppMightStep + c.realmIdx * 6;
          const myScore = rng.int(1, 150) + c.might + Math.floor(c.body / 3);
          const oppScore = rng.int(1, 150) + oppMight;
          const won = myScore > oppScore;
          if (won) wins += 1;
          lines.push(`第 ${i + 1} 轮对模拟代表（战力 ${oppMight}）${myScore} 比 ${oppScore} ${won ? "胜" : "负"}`);
        }
        const reward = swordMeetRewardOf(wins);
        c.stones += reward.stones;
        c.cultivation += reward.cult;
        if (reward.fame > 0) gainFame(state, reward.fame);
        let sectNote = "";
        if (c.sectRankId) {
          if (wins >= 2) { c.sectContrib += sm.sectWinContrib; sectNote = `你代表本宗出战扬名——宗门声望（贡献）+${sm.sectWinContrib}，对头门派这一届只好把恩怨暂且按下。`; }
          else if (wins === 0) { const cut = Math.min(sm.sectLossContrib, c.sectContrib); c.sectContrib -= cut; sectNote = `你代表本宗出战尽墨——宗门声望（贡献）−${cut}，这一届的恩怨记在了本宗头上。`; }
          else sectNote = "你代表本宗出战互有胜负——宗门声望不变，恩怨留待下一届再定。";
        }
        if (wins === sm.rounds) c.swordMeetTitles = (c.swordMeetTitles ?? 0) + 1;
        pushLog(state, c.lifeNo, "fight", `⚔️ 斗剑大会：缴报名灵石 ${sm.entryFee} 入会——正邪各派代表齐聚定恩怨（同场代表均为模拟生成的剑手，对手是模拟的，胜负与奖励是真的）。${lines.join("；")}，共 ${wins} 胜——大会奖励灵石 +${reward.stones}、修为 +${reward.cult}${reward.fame > 0 ? `、名望 +${reward.fame}` : ""}（按胜场表发放、与斗法缴获分开结算）。${wins === sm.rounds ? `全胜夺冠！本世夺冠数 ${c.swordMeetTitles}。` : ""}${sectNote}下一届在 ${sm.cycleMonths} 个月后。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
