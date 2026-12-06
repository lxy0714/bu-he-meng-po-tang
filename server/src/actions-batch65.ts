// 轮回修仙跑团 — 第 65 批动作：江湖外篇（斗法外延 +
// 探索扩张簇）。
// U-331 门派比拼（clashEnter：报名连打三场模拟门派队伍、
// 累计胜场定输赢、声望走 sectContrib）、U-342 百人大战
// （grandWarEnter：PVE/PVP/PVX 三类分流各表）、U-363
// 资源点争夺（contendPoint：守点斗法夺归属、月结在
// state.settleResourceWarMonths）、U-371 异世界规则试点
// （enterWorld：入界按月、修正落在 combatBuildOf）、
// U-385 探索反哺（setTithe 设划拨比例、poolWithdraw 调
// 度资源池；划拨落点在 applyEffects 的探索际遇灵石通
// 道）、U-397 沙盘地图（sandboxMove：耗行动步数移动、
// 抵达掷见闻）、U-404 探索登云塔（towerClimb：探索检
// 定逐层、失败退一层）。U-361 妖兽开局无动作（轮回降
// 生掷定，见 actions-life / state.rollBirthRace）。数值
// 全在 expedition.json；新随机（对手名号/沙盘见闻/塔检
// 定）全走只读快照种子，不取 rngSeq、零挤动。柜台动作
// 不耗行动点、不推进月份（沙盘移动耗行动步数 travel
// 键、斗法类走 resolveFight 本身的斗法时钟除外）。

import { defineAction, z } from "@hatch/space-sdk";
import {
  EXPEDITION, grandWarModeById, locById, resourcePointById, worldRuleById,
  type EnemyDef,
} from "./data";
import {
  SAVE_ID, loadState, notePendingEventBlock, pushLog, resolveFight,
  saveState, spendActionPoints, type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

/** 连打若干场 resolveFight、逐场数胜场；角色倒下即停。 */
function runBouts(state: GameState, c: NonNullable<GameState["character"]>, enemies: EnemyDef[]): number {
  let wins = 0;
  for (const enemy of enemies) {
    if (c.dead || c.hp <= 0) break;
    resolveFight(state, c, enemy);
    if (c.lastRoll?.success) wins += 1;
    if (c.dead || c.hp <= 0) break;
  }
  return wins;
}

export const batch65Actions = {

  expedition: defineAction({
    description: "江湖外篇（第 65 批）：clashEnter 报名门派比拼连打三场模拟队伍（U-331）；grandWarEnter 参加百人大战 PVE/PVP/PVX 三类分流（U-342）；contendPoint 争夺宗门资源点（U-363，归属月产在月结）；enterWorld 进入异世界规则试点三界（U-371）；setTithe 设探索反哺划拨比例、poolWithdraw 把势力资源池调度回个人灵石（U-385）；sandboxMove 在沙盘地图上移动（U-397，耗行动步数）；towerClimb 登探索云塔（U-404）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum([
        "clashEnter", "grandWarEnter", "contendPoint", "enterWorld",
        "setTithe", "poolWithdraw", "sandboxMove", "towerClimb",
      ]),
      modeId: z.string().max(20).optional(),
      pointId: z.string().max(40).optional(),
      worldId: z.string().max(20).optional(),
      locationId: z.string().max(40).optional(),
      pct: z.number().int().min(0).max(100).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const X = EXPEDITION;

      // ---------- U-331 门派比拼 ----------
      if (args.kind === "clashEnter") {
        const K = X.clash;
        if (!c.sectRankId && !c.ownSect) {
          hint(state, c.lifeNo, "⚔️ 门派比拼：你还没有门派——先入一处宗门或自立门派，才有资格挂门派的名头出战。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.clashNextAt ?? 0) > c.totalMonths) {
          hint(state, c.lifeNo, `⚔️ 门派比拼：上一场比拼刚散场，两家还在疗伤清点（还需 ${((c.clashNextAt ?? 0) - c.totalMonths)} 个月才再开）——冷却中。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < K.entryStones || c.sectContrib < K.entryContrib) {
          hint(state, c.lifeNo, `⚔️ 门派比拼：报名要灵石 ${K.entryStones}、宗门贡献 ${K.entryContrib}（现有灵石 ${c.stones}、贡献 ${c.sectContrib}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= K.entryStones;
        c.sectContrib -= K.entryContrib;
        c.clashNextAt = c.totalMonths + K.cooldownMonths;
        const rivalRng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "clash:rival", c.totalMonths));
        const rival = K.rivalNames[Math.min(K.rivalNames.length - 1, Math.floor(rivalRng.next() * K.rivalNames.length))] ?? "无名门派";
        const enemies: EnemyDef[] = K.fighterTitles.slice(0, K.bouts).map((title, i) => ({
          id: `clash_${i}`,
          name: `${rival}·${title}`,
          desc: `门派比拼的对手——按你本世的境界与宗门声望模拟出的${rival}队伍（非真人玩家）。`,
          tier: Math.min(9, Math.max(1, c.realmIdx + (i === K.bouts - 1 ? 1 : 0))),
          might: 20 + c.realmIdx * 10 + i * 8,
          locations: [],
        }));
        pushLog(state, c.lifeNo, "fight", `⚔️ 门派比拼开场：你代表自家门派迎战「${rival}」——对手是按你的境界与宗门声望模拟出的队伍（非真人玩家，这一点先说清）。三场定输赢（赢下 ${K.winsNeeded} 场为胜），报名灵石 −${K.entryStones}、贡献 −${K.entryContrib}。`);
        const wins = runBouts(state, c, enemies);
        if (!c.dead && wins >= K.winsNeeded) {
          c.stones += K.winStones;
          c.sectContrib += K.winContrib;
          pushLog(state, c.lifeNo, "fight", `🏆 门派比拼告捷：三场赢下 ${wins} 场——「${rival}」拱手认负。宗门声望（贡献）+${K.winContrib}、彩头灵石 +${K.winStones}（与各场斗法缴获分开结算，U-331）。`);
        } else if (!c.dead) {
          c.sectContrib = Math.max(0, c.sectContrib - K.loseContribLoss);
          pushLog(state, c.lifeNo, "fight", `🌧️ 门派比拼落败：三场只赢下 ${wins} 场（需 ${K.winsNeeded} 场）——宗门声望（贡献）−${K.loseContribLoss}。败了就败了，下一周期再报名讨回来（U-331）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-342 百人大战分流 ----------
      if (args.kind === "grandWarEnter") {
        const mode = args.modeId ? grandWarModeById(args.modeId) : undefined;
        if (!mode) {
          hint(state, c.lifeNo, "🏟️ 百人大战：先选一类分流——讨伐兽潮（PVE）/ 百人论道（PVP）/ 清场决胜（PVX），门槛与奖励各不相同。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < mode.reqRealmIdx) {
          hint(state, c.lifeNo, `🏟️ 百人大战·${mode.name}：这一类分流的门槛在更高境界——境界未到，名册上还排不上你。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.grandWarNextAt ?? 0) > c.totalMonths) {
          hint(state, c.lifeNo, `🏟️ 百人大战：大战刚落幕，场地还在清（还需 ${((c.grandWarNextAt ?? 0) - c.totalMonths)} 个月再开）——冷却中。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.grandWar.entryStones) {
          hint(state, c.lifeNo, `🏟️ 百人大战：报名要灵石 ${X.grandWar.entryStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.grandWar.entryStones;
        c.grandWarNextAt = c.totalMonths + X.grandWar.cooldownMonths;
        const mkBeast = (i: number): EnemyDef => ({
          id: `grandwar_beast_${i}`, name: `兽潮头领·第${i + 1}头`, desc: "兽潮潮头最凶的头领，百人结阵、各守一阵。",
          tier: Math.min(9, Math.max(1, c.realmIdx + 1)), might: 26 + c.realmIdx * 10 + i * 6, locations: [],
        });
        const mkDuelist = (i: number): EnemyDef => ({
          id: `grandwar_duelist_${i}`, name: `论道同道·第${i + 1}位`, desc: "按你的境界模拟出的同台同道（非真人玩家）。",
          tier: Math.min(9, Math.max(1, c.realmIdx + (i > 0 ? 1 : 0))), might: 22 + c.realmIdx * 10 + i * 8, locations: [],
        });
        const enemies: EnemyDef[] = mode.id === "pve"
          ? Array.from({ length: mode.bouts }, (_, i) => mkBeast(i))
          : mode.id === "pvp"
            ? Array.from({ length: mode.bouts }, (_, i) => mkDuelist(i))
            : [mkBeast(0), mkDuelist(1)];
        pushLog(state, c.lifeNo, "fight", `🏟️ 百人大战·${mode.name}（${mode.kindLabel}）开场：${mode.desc}共 ${mode.bouts} 场、赢下 ${mode.winsNeeded} 场为胜（报名灵石 −${X.grandWar.entryStones}）。`);
        const wins = runBouts(state, c, enemies);
        if (!c.dead && wins >= mode.winsNeeded) {
          c.stones += mode.winStones;
          c.cultivation += mode.winCult;
          c.totalCultivation += mode.winCult;
          c.sectContrib += mode.winContrib;
          pushLog(state, c.lifeNo, "fight", `🏆 百人大战·${mode.name}夺魁：${mode.bouts} 场赢下 ${wins} 场——分流奖励灵石 +${mode.winStones}、修为 +${mode.winCult}、宗门贡献 +${mode.winContrib}（${mode.kindLabel} 用自己的奖励表，与各场缴获分开结算，U-342）。`);
        } else if (!c.dead) {
          pushLog(state, c.lifeNo, "fight", `🌧️ 百人大战·${mode.name}：${mode.bouts} 场只赢下 ${wins} 场（需 ${mode.winsNeeded} 场），名次无缘——报名费不退，下一周期再来（U-342）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-363 资源点争夺 ----------
      if (args.kind === "contendPoint") {
        const def = args.pointId ? resourcePointById(args.pointId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "⚔️ 资源点争夺：先选一处资源点——青冥灵泉 / 赤铜矿脉 / 百草药谷，敌对宗门都盯着呢。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.resourcePoints) c.resourcePoints = {};
        const rec = c.resourcePoints[def.id] ?? (c.resourcePoints[def.id] = { held: false, wins: 0, anchorMonth: 0 });
        if (rec.held) {
          hint(state, c.lifeNo, `⚔️ 资源点争夺：「${def.name}」已经归本宗门了——按月产灵石 ${def.yieldStones} 入账，守好它，等周期末防敌对宗门反扑就是。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.sectContrib < X.resourceWar.contendContrib || c.stones < X.resourceWar.contendStones) {
          hint(state, c.lifeNo, `⚔️ 资源点争夺：每争一次要宗门贡献 ${X.resourceWar.contendContrib}、灵石 ${X.resourceWar.contendStones}（现有贡献 ${c.sectContrib}、灵石 ${c.stones}）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.sectContrib -= X.resourceWar.contendContrib;
        c.stones -= X.resourceWar.contendStones;
        const enemy: EnemyDef = {
          id: `resource_${def.id}`, name: def.guardianName, desc: `守在「${def.name}」的敌对宗门守卫——打赢一场，归属就往本宗门挪一步。`,
          tier: Math.min(9, Math.max(1, c.realmIdx + def.guardianTierAdd)), might: def.guardianMight + c.realmIdx * 6, locations: [],
        };
        pushLog(state, c.lifeNo, "fight", `⚔️ 资源点争夺：你带人扑向「${def.name}」——${def.desc}争夺代价贡献 −${X.resourceWar.contendContrib}、灵石 −${X.resourceWar.contendStones}，累计赢下 ${X.resourceWar.winsNeeded} 场即夺下归属。`);
        resolveFight(state, c, enemy);
        if (!c.dead && c.lastRoll?.success) {
          rec.wins += 1;
          if (rec.wins >= X.resourceWar.winsNeeded) {
            rec.held = true;
            rec.anchorMonth = c.totalMonths;
            pushLog(state, c.lifeNo, "sect", `🏯 资源点易帜：「${def.name}」累计胜场达标，正式归本宗门所有——自此每月产灵石 +${def.yieldStones}（月结入账）；每个 ${X.resourceWar.cycleMonths} 个月周期末，敌对宗门可能反扑夺回（U-363 长期对抗）。`);
          } else {
            pushLog(state, c.lifeNo, "sect", `⚔️ 资源点争夺推进：「${def.name}」累计胜场 ${rec.wins}/${X.resourceWar.winsNeeded}——再赢 ${X.resourceWar.winsNeeded - rec.wins} 场即可夺下归属（U-363）。`);
          }
        } else if (!c.dead) {
          pushLog(state, c.lifeNo, "sect", `🌧️ 资源点争夺受挫：「${def.name}」的守卫没打下来，累计胜场仍是 ${rec.wins}/${X.resourceWar.winsNeeded}——代价已付，下一周期再争（U-363）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-371 异世界规则试点 ----------
      if (args.kind === "enterWorld") {
        const def = args.worldId ? worldRuleById(args.worldId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🌐 异世界：先选一界——武道界（只认体修）/ 鬼蜮界（神识为王）/ 蛮荒界（外物不灵），规则各异、打法要换。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.worldRuleId && (c.worldRuleUntil ?? 0) > c.totalMonths) {
          const cur = worldRuleById(c.worldRuleId);
          hint(state, c.lifeNo, `🌐 异世界：你还在「${cur?.name ?? c.worldRuleId}」里（余 ${(c.worldRuleUntil ?? 0) - c.totalMonths} 个月到期自回）——一界未出，不入二界。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.worlds.entryStones) {
          hint(state, c.lifeNo, `🌐 异世界：跨界要灵石 ${X.worlds.entryStones} 做路引，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.worlds.entryStones;
        c.worldRuleId = def.id;
        c.worldRuleUntil = c.totalMonths + X.worlds.durationMonths;
        pushLog(state, c.lifeNo, "explore", `🌐 跨界：你踏入「${def.name}」——${def.desc}此界停留 ${X.worlds.durationMonths} 个月（到期自回），期间斗法判定按此界规则修正、逐场在判定明细明示（U-371 试点：先做三界，规则表可扩）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-385 探索反哺 ----------
      if (args.kind === "setTithe") {
        const pct = args.pct ?? -1;
        if (!X.tithe.options.includes(pct)) {
          hint(state, c.lifeNo, `🌊 探索反哺：划拨比例只有 ${X.tithe.options.join(" / ")} 三档——全归个人 / 分半 / 全归势力，照着选。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.exploreTithePct = pct;
        pushLog(state, c.lifeNo, "explore", pct === 0
          ? "🌊 探索反哺：划拨比例设为全归个人——秘境与深海探宝所得都归自己，势力资源池不再进账（U-385）。"
          : `🌊 探索反哺：划拨比例设为 ${pct}%——此后在秘境、沉没之城探宝所得灵石，结算当刻先划 ${pct}% 进势力资源池（池只累加、可整额调度回个人），余下归个人（U-385）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "poolWithdraw") {
        const pool = c.factionPool ?? 0;
        if (pool <= 0) {
          hint(state, c.lifeNo, "🌊 势力资源池：池里是空的——先在秘境/沉没之城探宝并设好划拨比例，池才会进账。");
          await saveState(ctx, state); return toResponse(state);
        }
        c.factionPool = 0;
        c.stones += pool;
        pushLog(state, c.lifeNo, "shop", `🌊 势力资源池调度：池中积存的灵石 ${pool} 整额调度回你个人名下——资源池本就是势力的余粮，用时取回、不设损耗（U-385）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-397 沙盘地图 ----------
      if (args.kind === "sandboxMove") {
        const node = args.locationId ? X.sandbox.nodes.find((n) => n.locationId === args.locationId) : undefined;
        if (!node || !locById(node.locationId)) {
          hint(state, c.lifeNo, "🗺️ 沙盘地图：图上没有这个落点——照着十五处地点选。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (node.locationId === c.locationId) {
          hint(state, c.lifeNo, `🗺️ 沙盘地图：你已经在「${locById(node.locationId)?.name ?? node.locationId}」了——换个落点再走。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "travel")) { await saveState(ctx, state); return toResponse(state); }
        c.locationId = node.locationId;
        const locName = locById(node.locationId)?.name ?? node.locationId;
        let omenText = "";
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `sandbox:omen:${node.locationId}`, c.totalMonths * 100000 + state.log.length));
        if (rng.chance(X.sandbox.omenChancePct / 100)) {
          if (rng.next() < 0.5) {
            const gain = rng.int(X.sandbox.omenStonesMin, X.sandbox.omenStonesMax);
            c.stones += gain;
            omenText = `路边摊主塞给你一把山货，转手竟卖了灵石 +${gain}——游历见闻，也是进账。`;
          } else {
            const gain = rng.int(X.sandbox.omenCultMin, X.sandbox.omenCultMax);
            c.cultivation += gain;
            c.totalCultivation += gain;
            omenText = `途中听一位老修讲了半段旧年间的斗法，你听得入神，修为 +${gain}——游历见闻，也是修行。`;
          }
        }
        pushLog(state, c.lifeNo, "travel", `🗺️ 沙盘行走：你按自己的意思往「${locName}」去——${node.blurb}${omenText}（U-397：走到哪、遇上什么由你决定，移动只耗行动步数、不设强制路线。）`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-404 探索登云塔 ----------
      if (args.kind === "towerClimb") {
        const T = X.tower;
        const floor = c.exploreTowerFloor ?? 0;
        if (floor >= T.maxFloor) {
          hint(state, c.lifeNo, `🗼 登云塔：你已经登顶第 ${T.maxFloor} 层了——塔顶之上，只有天了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const target = floor + 1;
        const dc = T.dcBase + target * T.dcPerFloor;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `explore-tower:${target}`, c.totalMonths * 100000 + state.log.length));
        const roll = rng.int(1, 100) + c.sense;
        if (roll >= dc) {
          c.exploreTowerFloor = target;
          c.stones += T.floorStones;
          c.cultivation += T.floorCult;
          c.totalCultivation += T.floorCult;
          let tierText = "";
          if (target % T.rewardEvery === 0) {
            const tier = target / T.rewardEvery;
            const bs = tier * T.rewardStonesPerTier;
            const bc = tier * T.rewardCultPerTier;
            c.stones += bs;
            c.cultivation += bc;
            c.totalCultivation += bc;
            tierText = `整十层大关另开一档奖励：灵石 +${bs}、修为 +${bc}（第 ${tier} 档，逐层解锁、越往上越厚）。`;
          }
          pushLog(state, c.lifeNo, "explore", `🗼 登云塔：你踏上第 ${target} 层——塔中禁制按神识验人（检定 ${roll} ≥ ${dc}，过）。本层所得灵石 +${T.floorStones}、修为 +${T.floorCult}。${tierText}（U-404 探索侧爬塔：靠探索推进、不走斗法，与通天塔分开记账。）`);
        } else {
          const back = Math.max(0, floor - 1);
          c.exploreTowerFloor = back;
          pushLog(state, c.lifeNo, "explore", `🗼 登云塔：第 ${target} 层的禁制把你推了回来（检定 ${roll} < ${dc}，未过）——退回第 ${back} 层歇脚，不扣修为，整顿后再上（U-404）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
