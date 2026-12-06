// 轮回修仙跑团 — 第 63 批动作：宗门扩张（宗门 P2 余簇）。
// U-191 教派格局与法宝争夺双线（入局/声望/争夺，守护方结
// 仇）、U-201 势力扩张（占岛/合纵/攻占三式落点）、U-202
// 自开道场（跨世归属 + 讲道聚众 + 万族盟约）、U-203 仙朝
// 经营（王朝→皇朝→仙朝 + 治世功绩）、U-204 天庭官职（五
// 阶职级 + 功绩晋升，人界可及部分）。数值全在 sect-
// expansion.json；月结在 state.settleSectExpansionMonths。
// 新随机只有争夺/攻占两处胜负，均走只读快照种子（世号 +
// 累计月份锚点），不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
  SECT_EXPANSION, sectCreedById, sectFactionById, sectIslandById, sectRelicById,
} from "./data";
import {
  SAVE_ID, emptySectExpansion, emptySectNetwork, loadState, notePendingEventBlock,
  ownSectPowerOf, pushLog, saveState, type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch63Actions = {

  sectExpansion: defineAction({
    description: "宗门扩张（第 63 批）：chooseCreed 择教入局（U-191）；contestRelic 争夺出世法宝（U-191）；expandIsland 占岛/合纵/攻占扩张（U-201）；foundDaoField 自开道场（U-202，归属跨世）；preach 道场讲道聚听道者（U-202）；makeCovenant 立万族盟约（U-202）；foundDynasty 立王朝（U-203）；upgradeDynasty 仙朝升阶（U-203）；takeCourtPost 入天庭任职（U-204）；promoteCourt 天庭晋升（U-204）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum([
        "chooseCreed", "contestRelic", "expandIsland",
        "foundDaoField", "preach", "makeCovenant",
        "foundDynasty", "upgradeDynasty", "takeCourtPost", "promoteCourt",
      ]),
      creedId: z.string().max(20).optional(),
      relicId: z.string().max(40).optional(),
      islandId: z.string().max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!c.sectExp) c.sectExp = emptySectExpansion();
      if (!c.sectNetwork) c.sectNetwork = emptySectNetwork();
      if (!state.daoField) state.daoField = { founded: false };
      const exp = c.sectExp;
      const X = SECT_EXPANSION;

      // ---------- U-191 教派格局 ----------
      if (args.kind === "chooseCreed") {
        const def = args.creedId ? sectCreedById(args.creedId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏯 择教入局：阐、截、佛三教之外没有第四家——照着名单选。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (exp.creedId) {
          const cur = sectCreedById(exp.creedId);
          hint(state, c.lifeNo, `🏯 择教入局：你本世已入了${cur?.name ?? "教"}——教派格局是一世一局，改换门庭等下一世（或先叛出再议）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < X.creeds.minRealmIdx) {
          hint(state, c.lifeNo, "🏯 择教入局：教派之争是筑基之后的世界——炼气弟子还入不了这个局。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.creeds.joinStones) {
          hint(state, c.lifeNo, `🏯 择教入局：入局要备一份投名状礼，灵石 ${X.creeds.joinStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.creeds.joinStones;
        exp.creedId = def.id;
        pushLog(state, c.lifeNo, "sect", `🏯 择教入局：你正式入了${def.name}的局（投名状 −${X.creeds.joinStones} 灵石）——自此教派声望与法宝归属双线并行：声望每月缓积、争夺出世法宝能涨声望，法宝到手按月生供奉；争夺失败则与守护势力结仇（U-191）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "contestRelic") {
        const relic = args.relicId ? sectRelicById(args.relicId) : undefined;
        if (!relic) {
          hint(state, c.lifeNo, "🏯 争夺法宝：没有这件出世法宝——三件都在格局里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!exp.creedId) {
          hint(state, c.lifeNo, "🏯 争夺法宝：法宝争夺是教派格局里的事——先择一教入局，才有资格下场。");
          await saveState(ctx, state); return toResponse(state);
        }
        const owner = exp.relicOwners[relic.id] ?? relic.guardianFactionId;
        if (owner === "player") {
          hint(state, c.lifeNo, `🏯 争夺法宝：「${relic.name}」已经在你手里了——按月供奉照常入账，不必再争。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const last = exp.lastContest[relic.id] ?? -X.creeds.contestCooldownMonths;
        if (c.totalMonths - last < X.creeds.contestCooldownMonths) {
          hint(state, c.lifeNo, `🏯 争夺法宝：「${relic.name}」刚争过一场，余波未平——还差 ${X.creeds.contestCooldownMonths - (c.totalMonths - last)} 个月再争。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.creeds.contestStones) {
          hint(state, c.lifeNo, `🏯 争夺法宝：下场争夺要耗行动与盘缠，灵石 ${X.creeds.contestStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.creeds.contestStones;
        exp.lastContest[relic.id] = c.totalMonths;
        const guardian = sectFactionById(owner) ?? sectFactionById(relic.guardianFactionId);
        const winPct = Math.max(10, Math.min(90, X.creeds.contestBasePct + Math.floor(exp.creedPrestige / X.creeds.contestPrestigeDivisor)));
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `creed:contest:${relic.id}:${c.totalMonths}`, 0));
        const win = rng.int(1, 100) <= winPct;
        if (win) {
          exp.relicOwners[relic.id] = "player";
          exp.creedPrestige = Math.min(X.creeds.prestigeCap, exp.creedPrestige + X.creeds.winPrestige);
          pushLog(state, c.lifeNo, "sect", `🏯 法宝争夺：${sectCreedById(exp.creedId)?.name ?? "你"}一脉在${guardian?.name ?? "守护方"}手里夺下了「${relic.name}」（胜算约 ${winPct}%，凭教派声望 ${exp.creedPrestige - X.creeds.winPrestige} 撑场）——法宝归属自此归你，每月供奉灵石 +${relic.yieldStonesPerMonth}，教派声望 +${X.creeds.winPrestige}（现 ${exp.creedPrestige}）。声望线与法宝线分别结算，这就是双线（U-191；胜负走只读快照种子）。`);
        } else {
          exp.creedPrestige = Math.max(0, exp.creedPrestige - X.creeds.losePrestigeLoss);
          const net = c.sectNetwork;
          const gid = guardian?.id ?? relic.guardianFactionId;
          net.relations[gid] = Math.max(-100, (net.relations[gid] ?? 0) - X.creeds.loseRelationLoss);
          pushLog(state, c.lifeNo, "sect", `🏯 法宝争夺：争夺「${relic.name}」失手（胜算约 ${winPct}%）——教派声望 −${X.creeds.losePrestigeLoss}（现 ${exp.creedPrestige}），还与守护的${guardian?.name ?? "对方"}结了仇（关系 −${X.creeds.loseRelationLoss}，现 ${net.relations[gid]}）。代价笔笔入账，养精蓄锐再来（U-191）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-201 势力扩张 ----------
      if (args.kind === "expandIsland") {
        const isl = args.islandId ? sectIslandById(args.islandId) : undefined;
        if (!isl) {
          hint(state, c.lifeNo, "🏝️ 势力扩张：没有这座岛——四处落点都在格局扩张里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.ownSect) {
          hint(state, c.lifeNo, "🏝️ 势力扩张：扩张是以自家门派为单位的经营——先立下自己的门派，再谈版图。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (exp.islands.includes(isl.id)) {
          hint(state, c.lifeNo, `🏝️ 势力扩张：「${isl.name}」已经在你的版图里了——每月产出照常入账。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < isl.costStones) {
          hint(state, c.lifeNo, `🏝️ 势力扩张：${isl.mode === "assault" ? "攻占" : isl.mode === "alliance" ? "合纵共占" : "占下"}「${isl.name}」需灵石 ${isl.costStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const disciples = c.disciples ?? [];
        if (isl.mode === "occupy") {
          if (disciples.length < isl.needDisciples) {
            hint(state, c.lifeNo, `🏝️ 占岛：「${isl.name}」要派弟子驻守——需门下至少 ${isl.needDisciples} 名弟子（现 ${disciples.length}），先广纳门人。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= isl.costStones;
          exp.islands.push(isl.id);
          pushLog(state, c.lifeNo, "sect", `🏝️ 占岛：你派门下弟子驻守「${isl.name}」（置办 −${isl.costStones} 灵石）——岛上自此插起「${c.ownSect.name}」的旗，每月产出灵石 +${isl.yieldStonesPerMonth} 入账。势力扩张自此有了地图落点（U-201：岛屿作版图与资源点，不新增旅行地点）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (isl.mode === "alliance") {
          const ally = sectFactionById(isl.allyFactionId);
          const rel = c.sectNetwork.relations[isl.allyFactionId] ?? 0;
          if (rel < X.islands.allianceNeedRelation) {
            hint(state, c.lifeNo, `🏝️ 合纵连横：共占「${isl.name}」得先与${ally?.name ?? "对方"}连横——关系需 ${X.islands.allianceNeedRelation}（现 ${rel}），先在势力网络里赠礼办委托把关系经营上去。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= isl.costStones;
          exp.islands.push(isl.id);
          pushLog(state, c.lifeNo, "sect", `🏝️ 合纵连横：你与${ally?.name ?? "盟友"}歃盟共占「${isl.name}」（盟资 −${isl.costStones} 灵石，凭关系 ${rel} 连横）——分润每月灵石 +${isl.yieldStonesPerMonth} 入账。合纵连横与占岛、攻占并列三式，版图是经营出来的（U-201）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // assault
        if (disciples.length < Math.max(1, isl.needDisciples)) {
          hint(state, c.lifeNo, `🏝️ 攻占：「${isl.name}」是强攻的活——先有弟子可用（现 ${disciples.length}），空手掌门攻不了岛。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= isl.costStones;
        const power = ownSectPowerOf(c);
        const winPct = Math.max(10, Math.min(90, X.islands.assaultBasePct + Math.floor(power / X.islands.assaultPowerDivisor)));
        // 强攻无冷却：每次付费强攻都是一次新掷——种子带本
        // 岛强攻次数（只读快照、不取 rngSeq），同月连攻不会
        // 掷出同一个结果（第 63 批自测抓修：纯月份种子同月
        // 恒同果、败局永无翻盘机会）。
        const attempt = (exp.assaultCount[isl.id] ?? 0) + 1;
        exp.assaultCount[isl.id] = attempt;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `island:assault:${isl.id}:${c.totalMonths}:${attempt}`, 0));
        const win = rng.int(1, 100) <= winPct;
        if (win) {
          exp.islands.push(isl.id);
          pushLog(state, c.lifeNo, "sect", `🏝️ 攻占：你率「${c.ownSect.name}」门下强攻「${isl.name}」（军资 −${isl.costStones} 灵石、门下战力 ${power}、胜算约 ${winPct}%）——礁岛易手！每月产出灵石 +${isl.yieldStonesPerMonth} 入账（U-201；胜负走只读快照种子）。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `🏝️ 攻占：强攻「${isl.name}」失利（军资 −${isl.costStones} 灵石、胜算约 ${winPct}%）——弟子修为不损，军资白耗。养兵千日，岛还在对方手里，下回再来。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-202 自开道场 ----------
      if (args.kind === "foundDaoField") {
        if (state.daoField.founded) {
          hint(state, c.lifeNo, "🏯 开辟道场：你的道场已经开辟了——归属跨世保留，换世回来，道场还是你的（听道者与盟约每世重聚）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < X.daoField.foundMinRealmIdx) {
          hint(state, c.lifeNo, "🏯 开辟道场：开道场传道是元婴老祖的体面——境界未到，万族不会来听一个小辈讲道。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.daoField.foundStones) {
          hint(state, c.lifeNo, `🏯 开辟道场：辟场、立坛、刻碑需灵石 ${X.daoField.foundStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.daoField.foundStones;
        state.daoField.founded = true;
        pushLog(state, c.lifeNo, "sect", `🏯 自开道场：你在山外辟下一方道场（灵石 −${X.daoField.foundStones}）——道场归属自此跨世保留（U-202：与宗门经营并行、独立结算；每世回场讲道聚拢万族听道者，听道者满 ${X.daoField.covenantNeedListeners} 可立万族盟约）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "preach") {
        if (!state.daoField.founded) {
          hint(state, c.lifeNo, "🏯 道场讲道：先开辟自己的道场，才有坛可登。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.totalMonths - exp.lastPreachMonth < X.daoField.preachCooldownMonths) {
          hint(state, c.lifeNo, `🏯 道场讲道：上一场讲道余韵未散——还差 ${X.daoField.preachCooldownMonths - (c.totalMonths - exp.lastPreachMonth)} 个月再开坛。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.daoField.preachStones) {
          hint(state, c.lifeNo, `🏯 道场讲道：开坛设供需灵石 ${X.daoField.preachStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.daoField.preachStones;
        exp.lastPreachMonth = c.totalMonths;
        const gain = Math.min(X.daoField.listenerCap - exp.daoListeners, X.daoField.preachGainBase + c.realmIdx * X.daoField.preachGainPerRealm);
        exp.daoListeners += Math.max(0, gain);
        pushLog(state, c.lifeNo, "sect", `🏯 道场讲道：你登坛讲道一场（设供 −${X.daoField.preachStones} 灵石）——万族听道者 +${Math.max(0, gain)}（现 ${exp.daoListeners}，上限 ${X.daoField.listenerCap}）；听道者每满十人每月折供奉 ${X.daoField.yieldPerTenListenersPerMonth} 灵石，满 ${X.daoField.covenantNeedListeners} 人可立万族盟约（U-202）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "makeCovenant") {
        if (!state.daoField.founded) {
          hint(state, c.lifeNo, "🏯 万族盟约：盟约立在道场里——先开辟道场。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (exp.daoCovenant) {
          hint(state, c.lifeNo, "🏯 万族盟约：盟约本世已立——每月盟约供奉照常入账，换世重聚后再立。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (exp.daoListeners < X.daoField.covenantNeedListeners) {
          hint(state, c.lifeNo, `🏯 万族盟约：立约得有万族见证——听道者需 ${X.daoField.covenantNeedListeners}（现 ${exp.daoListeners}），先多讲几场道。`);
          await saveState(ctx, state); return toResponse(state);
        }
        exp.daoCovenant = true;
        pushLog(state, c.lifeNo, "sect", `🏯 万族盟约：${exp.daoListeners} 位听道者在道场歃血立约——万族盟约成！盟约每月供奉灵石 +${X.daoField.covenantStonesPerMonth} 入账，与听道者供奉分开结算（U-202）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-203 仙朝经营 ----------
      if (args.kind === "foundDynasty") {
        if (exp.dynastyTier > 0) {
          hint(state, c.lifeNo, `🏯 立王朝：你的${X.dynasty.tierNames[exp.dynastyTier - 1] ?? "王朝"}已经立着了——往上走的是升阶。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!state.homestead?.claimed && !c.ownSect) {
          hint(state, c.lifeNo, "🏯 立王朝：王朝立在世俗势力的根基上——先认领一处基地（U-143）或立下自己的门派，有了根基再谈建朝。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.dynasty.foundStones) {
          hint(state, c.lifeNo, `🏯 立王朝：建朝置官、铸玺立制需灵石 ${X.dynasty.foundStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.dynasty.foundStones;
        exp.dynastyTier = 1;
        pushLog(state, c.lifeNo, "sect", `🏯 立王朝：你以${state.homestead?.claimed ? "基地" : "门派"}为根基另立王朝（灵石 −${X.dynasty.foundStones}）——仙朝经营线自此开启：王朝→皇朝→仙朝三阶，每阶岁入与治世功绩按月积累，升阶需功绩达标（U-203；与宗门线并存、分开记账）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "upgradeDynasty") {
        if (exp.dynastyTier <= 0) {
          hint(state, c.lifeNo, "🏯 仙朝升阶：先立王朝，才谈得上升阶。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (exp.dynastyTier >= X.dynasty.tierNames.length) {
          hint(state, c.lifeNo, `🏯 仙朝升阶：已是「${X.dynasty.tierNames[X.dynasty.tierNames.length - 1]}」——万仙来朝，阶位到顶。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const next = exp.dynastyTier + 1;
        const meritNeed = X.dynasty.tierMeritNeed[next - 1] ?? 0;
        const cost = X.dynasty.tierCostStones[next - 1] ?? 0;
        if (exp.dynastyMerit < meritNeed) {
          hint(state, c.lifeNo, `🏯 仙朝升阶：升「${X.dynasty.tierNames[next - 1]}」需治世功绩 ${meritNeed}（现 ${exp.dynastyMerit}）——功绩按月按阶积累，治世急不得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🏯 仙朝升阶：升「${X.dynasty.tierNames[next - 1]}」需灵石 ${cost}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        exp.dynastyTier = next;
        pushLog(state, c.lifeNo, "sect", `🏯 仙朝升阶：礼成——你的势力自「${X.dynasty.tierNames[next - 2]}」升为「${X.dynasty.tierNames[next - 1]}」（灵石 −${cost}、功绩 ${exp.dynastyMerit} 已达标）：岁入升至每月 ${next * X.dynasty.yieldPerTierPerMonth} 灵石、功绩积累加快（U-203）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-204 天庭官职 ----------
      if (args.kind === "takeCourtPost") {
        if (exp.courtRank > 0) {
          hint(state, c.lifeNo, `🏯 天庭任职：你已是「${X.court.rankNames[exp.courtRank - 1] ?? ""}」——往上走的是晋升。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < X.court.minRealmIdx) {
          hint(state, c.lifeNo, "🏯 天庭任职：天庭的门槛是金丹——境界未到，连天曹小吏的缺都补不上。");
          await saveState(ctx, state); return toResponse(state);
        }
        exp.courtRank = 1;
        pushLog(state, c.lifeNo, "sect", `🏯 天庭任职：你补了天庭一个「${X.court.rankNames[0]}」的缺——神位职级晋升线自此开启：月俸每月 ${1 * X.court.salaryPerRankPerMonth} 灵石、功绩按月积累，功绩达标逐级晋升（U-204 人界可及部分；与宗门内晋升并行、互不替代，飞升后的天庭随飞升后篇章走）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "promoteCourt") {
        if (exp.courtRank <= 0) {
          hint(state, c.lifeNo, "🏯 天庭晋升：先入天庭任职，才谈得上晋升。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (exp.courtRank >= X.court.rankNames.length) {
          hint(state, c.lifeNo, `🏯 天庭晋升：已是「${X.court.rankNames[X.court.rankNames.length - 1]}」——人界可及的职级到顶，再往上是飞升之后的天庭了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const next = exp.courtRank + 1;
        const meritNeed = X.court.rankMeritNeed[next - 1] ?? 0;
        if (exp.courtMerit < meritNeed) {
          hint(state, c.lifeNo, `🏯 天庭晋升：升「${X.court.rankNames[next - 1]}」需天庭功绩 ${meritNeed}（现 ${exp.courtMerit}）——功绩按月按阶积累，熬资历急不得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        exp.courtRank = next;
        pushLog(state, c.lifeNo, "sect", `🏯 天庭晋升：诏令下——你升为「${X.court.rankNames[next - 1]}」（功绩 ${exp.courtMerit} 已达标）：月俸升至每月 ${next * X.court.salaryPerRankPerMonth} 灵石、功绩积累加快。从小吏到君临三界的阶梯，人界这一段你走完了 ${next}/${X.court.rankNames.length}（U-204）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
