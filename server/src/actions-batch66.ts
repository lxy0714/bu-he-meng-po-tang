// 轮回修仙跑团 — 第 66 批动作：纵深簇（副本 / 疆域 /
// 成长路径 / 双轨 / 分支主线）。
// U-405 翻牌副本轮回之境（deepDungeon flipEnter /
// flipCard / flipShop / flipExit：体力约束、境中货币轮
// 回之力只在境中流通、牌面走只读快照种子）、U-406 时
// 光秘境入境（timeGateEnter：阶段推进在 state.bumpTi-
// meGate、与连环任务共用 U-407 钩子）、U-451 疆域扩张
// （frontierExpand：点亮区域 + 占资源点、月产在 state
// .settleFrontierMonths）、U-456 副职独立路线（choo-
// seCraftRoute：一世一选、终点结算在 state.checkCra-
// ftRouteEndpoint）、U-469 成长路径擅长（choosePath：
// 首选免费、转修收费）、U-497 双轨轨道（setTrackMo-
// de：进度入账在修炼结算、升境归零）、U-517 分支主线
// （advanceBranch / claimTreasure：跨世进度）。U-507
// 冥界明线与 U-542 轮回之主为纯展示（Q33 口径）、无
// 动作。数值全在 deep-paths.json；本批新增随机（翻牌
// 牌面、疆域探秘）全走只读快照种子、不取 rngSeq。柜
// 台动作不耗行动点、不推进月份。

import { defineAction, z } from "@hatch/space-sdk";
import {
  DEEP_PATHS, storyBranchById, craftRouteById, flipShopItemById, frontierRegionById, growthPathById, locById,
} from "./data";
import {
  SAVE_ID, checkCraftRouteEndpoint, loadState, notePendingEventBlock, pushLog, saveState,
  type FlipRunState, type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

/** U-405：体力按月恢复结算（锚点制、确定性）：把已存体
 * 力按锚点至今的月份补满至上限（旗子溢出部分不回扣）。 */
function settleFlipStamina(c: NonNullable<GameState["character"]>): number {
  const F = DEEP_PATHS.flip;
  if (c.flipStamina === undefined) {
    c.flipStamina = F.staminaMax;
    c.flipStaminaAnchor = c.totalMonths;
    return c.flipStamina;
  }
  const anchor = c.flipStaminaAnchor ?? c.totalMonths;
  const elapsed = Math.max(0, c.totalMonths - anchor);
  if (elapsed > 0 && c.flipStamina < F.staminaMax) {
    c.flipStamina = Math.min(F.staminaMax, c.flipStamina + elapsed * F.staminaRegenPerMonth);
  }
  c.flipStaminaAnchor = c.totalMonths;
  return c.flipStamina;
}

/** U-405：某层某张牌的牌面（只读快照种子掷定：世号 +
 * 层数 + 下标；门牌下标单独掷定、每层恰一张门）。 */
function flipCardKind(c: NonNullable<GameState["character"]>, run: FlipRunState, idx: number): "monster" | "treasure" | "spring" | "trap" | "door" {
  if (idx === run.doorIdx) return "door";
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `flip:card:${run.floor}:${idx}`, run.floor * 1000 + idx));
  const r = rng.next();
  if (r < 0.45) return "monster";
  if (r < 0.65) return "treasure";
  if (r < 0.8) return "spring";
  return "trap";
}

function flipDoorIdx(c: NonNullable<GameState["character"]>, floor: number): number {
  const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "flip:door", floor));
  return rng.int(0, DEEP_PATHS.flip.gridSize - 1);
}

/** U-405：境中升级结算（经验满档连升、战力与气血上限
 * 随级涨、升一级回一截气血）。 */
function flipGainXp(run: FlipRunState, xp: number): string {
  const F = DEEP_PATHS.flip;
  run.xp += xp;
  let ups = 0;
  while (run.xp >= F.xpPerLevel) {
    run.xp -= F.xpPerLevel;
    run.level += 1;
    run.power += F.powerPerLevel;
    run.maxHp += F.hpPerLevel;
    run.hp = Math.min(run.maxHp, run.hp + F.hpPerLevel);
    ups += 1;
  }
  return ups > 0 ? `境中等级升至 ${run.level}（战力 ${run.power}、气血上限 ${run.maxHp}）——打怪攒经验、升级变强，是这境里的正道。` : "";
}

/** U-405：本程终结（气血耗尽或主动撤离）：已过层数的
 * 通关奖励在破门当刻已发，此处只收尾记账。 */
function flipEndRun(state: GameState, c: NonNullable<GameState["character"]>, reason: string) {
  const run = c.flipRun;
  if (!run) return;
  c.flipRun = null;
  pushLog(state, c.lifeNo, "explore", `🃏 轮回之境出境：${reason}本程止步第 ${run.floor} 层（境中等级 ${run.level}、余轮回之力 ${run.force} 随境门关闭散去——轮回之力只在境中流通，不出境、不跨世，U-405）。`);
}

export const batch66Actions = {

  deepDungeon: defineAction({
    description: "纵深副本（第 66 批）：flipEnter 入轮回之境（U-405，渡劫境开启、每月可入一次）、flipCard 翻一张牌（耗体力：小怪/宝箱/灵泉/陷阱/守门 Boss）、flipShop 境中商店买技能书/旗子/蒲团（轮回之力结算）、flipExit 主动撤离出境；timeGateEnter 入时光秘境（U-406，三阶段任务复用 U-407 模型、进度随既有动作推进）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["flipEnter", "flipCard", "flipShop", "flipExit", "timeGateEnter"]),
      index: z.number().int().min(0).max(24).optional(),
      itemId: z.string().max(20).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const F = DEEP_PATHS.flip;

      // ---------- U-405 轮回之境 ----------
      if (args.kind === "flipEnter") {
        if (c.flipRun) {
          hint(state, c.lifeNo, "🃏 轮回之境：你已经在境中了——先把这一程走完（破门下层、撤离或倒下）再说。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < F.reqRealmIdx) {
          hint(state, c.lifeNo, "🃏 轮回之境：境门只对渡劫境（飞升门槛）敞开——境界未到，门上的轮回纹连亮都不亮。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.flipNextAt ?? 0) > c.totalMonths) {
          hint(state, c.lifeNo, `🃏 轮回之境：境门刚合上不久（还需 ${(c.flipNextAt ?? 0) - c.totalMonths} 个月再开）——单人限时挑战，急不得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < F.entryStones) {
          hint(state, c.lifeNo, `🃏 轮回之境：入境要灵石 ${F.entryStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= F.entryStones;
        c.flipNextAt = c.totalMonths + F.cooldownMonths;
        const stamina = settleFlipStamina(c);
        c.flipRun = {
          floor: 1, hp: F.baseHp, maxHp: F.baseHp, power: F.basePower, level: 1, xp: 0,
          force: 0, flips: 0, doorIdx: flipDoorIdx(c, 1), flipped: [], bossDown: false,
        };
        pushLog(state, c.lifeNo, "explore", `🃏 轮回之境：境门在你身后合上——第 1 层，${F.gridSize} 张牌背对着你（体力 ${stamina}/${F.staminaMax}，每翻一张耗 ${F.flipCost}、按月恢复）。翻牌全凭运气：小怪、宝箱、灵泉、陷阱，还有一张通向下一层的门——门的背后是守门 Boss。轮回之力只在境中流通：打怪与宝箱得、在境中商店花（U-405）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "flipCard") {
        const run = c.flipRun;
        if (!run) {
          hint(state, c.lifeNo, "🃏 轮回之境：你不在境中——先进境，牌才有的翻。");
          await saveState(ctx, state); return toResponse(state);
        }
        const idx = args.index ?? -1;
        // 门牌例外：守门 Boss 未破前门牌可重复翻（每次照
        // 耗体力再战 Boss），否则败一场即卡死本层。
        const isDoorRetry = idx === run.doorIdx && !run.bossDown && run.flipped.includes(idx);
        if (idx < 0 || idx >= F.gridSize || (run.flipped.includes(idx) && !isDoorRetry)) {
          hint(state, c.lifeNo, "🃏 轮回之境：这张牌翻不了——要么不在格子里，要么已经翻开过了。");
          await saveState(ctx, state); return toResponse(state);
        }
        const stamina = settleFlipStamina(c);
        if (stamina < F.flipCost) {
          hint(state, c.lifeNo, `🃏 轮回之境：体力只剩 ${stamina}，翻一张牌要 ${F.flipCost}——体力是这境里的命根子，等它按月恢复，或在商店买旗子补。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.flipStamina = stamina - F.flipCost;
        if (!isDoorRetry) run.flipped.push(idx);
        run.flips += 1;
        const kind = flipCardKind(c, run, idx);
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `flip:resolve:${run.floor}:${idx}`, c.totalMonths * 100000 + state.log.length));
        if (kind === "treasure") {
          const gain = rng.int(F.treasureForceMin, F.treasureForceMax);
          run.force += gain;
          pushLog(state, c.lifeNo, "explore", `🃏 翻牌·宝箱：第 ${run.floor} 层第 ${idx + 1} 张牌是一只旧木箱——轮回之力 +${gain}（现有 ${run.force}，去商店能换技能书/旗子/蒲团）。`);
        } else if (kind === "spring") {
          const heal = Math.max(1, Math.floor(run.maxHp * F.springHealPct / 100));
          run.hp = Math.min(run.maxHp, run.hp + heal);
          pushLog(state, c.lifeNo, "explore", `🃏 翻牌·灵泉：第 ${run.floor} 层第 ${idx + 1} 张牌后是一眼灵泉——气血回复 ${heal}（现 ${run.hp}/${run.maxHp}）。`);
        } else if (kind === "trap") {
          const dmg = Math.max(1, Math.floor(run.maxHp * F.trapDmgPct / 100));
          run.hp -= dmg;
          pushLog(state, c.lifeNo, "explore", `🃏 翻牌·陷阱：第 ${run.floor} 层第 ${idx + 1} 张牌下是机关——气血 −${dmg}（余 ${Math.max(0, run.hp)}/${run.maxHp}）。翻牌全凭运气，运气不好，就得拿气血垫。`);
          if (run.hp <= 0) flipEndRun(state, c, "你倒在陷阱边上，被境门吐了出来。");
        } else {
          const isBoss = kind === "door";
          const might = F.monsterMightBase + F.monsterMightPerFloor * (run.floor - 1) + (isBoss ? F.bossMightAdd : 0);
          const dc = might + 30;
          const roll = rng.int(1, 100) + run.power;
          if (roll >= dc) {
            const forceGain = isBoss ? F.forcePerBoss : F.forcePerMonster;
            run.force += forceGain;
            const xpNote = flipGainXp(run, isBoss ? F.xpPerBoss : F.xpPerMonster);
            if (isBoss) {
              c.stones += F.floorClearStones;
              c.cultivation += F.floorClearCult;
              c.totalCultivation += F.floorClearCult;
              const cleared = run.floor;
              run.floor += 1;
              run.flipped = [];
              run.flips = 0;
              run.bossDown = false;
              run.doorIdx = flipDoorIdx(c, run.floor);
              pushLog(state, c.lifeNo, "explore", `🃏 翻牌·破门：第 ${cleared} 层的守门 Boss 被你打散（检定 ${roll} ≥ ${dc}）——轮回之力 +${forceGain}、过层奖励灵石 +${F.floorClearStones}、修为 +${F.floorClearCult} 已入账。${xpNote}门后是第 ${run.floor} 层：${F.gridSize} 张新牌，背对着你。`);
            } else {
              pushLog(state, c.lifeNo, "explore", `🃏 翻牌·小怪：第 ${run.floor} 层第 ${idx + 1} 张牌后蹲着一只境中小怪——你抢先出手打散了它（检定 ${roll} ≥ ${dc}），轮回之力 +${forceGain}（现有 ${run.force}）。${xpNote}`);
            }
          } else {
            const dmg = Math.max(1, Math.floor(run.maxHp * F.dmgOnLosePct / 100));
            run.hp -= dmg;
            pushLog(state, c.lifeNo, "explore", `🃏 翻牌·${isBoss ? "守门 Boss" : "小怪"}：${isBoss ? `第 ${run.floor} 层的门后就是守门 Boss` : `第 ${run.floor} 层第 ${idx + 1} 张牌后蹲着一只境中小怪`}——你打不过它（检定 ${roll} < ${dc}），气血 −${dmg}（余 ${Math.max(0, run.hp)}/${run.maxHp}）。${isBoss ? "门还关着：攒经验升级、买本技能书，再来。" : "这只怪还蹲在原地——这张牌已经翻开，不用再翻它。"}`);
            if (run.hp <= 0) flipEndRun(state, c, "你倒在境中，被境门吐了出来。");
          }
        }
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "flipShop") {
        const run = c.flipRun;
        if (!run) {
          hint(state, c.lifeNo, "🃏 境中商店：摊子只摆在境里——你不在境中，摊主连眼皮都不抬。");
          await saveState(ctx, state); return toResponse(state);
        }
        const item = args.itemId ? flipShopItemById(args.itemId) : undefined;
        if (!item) {
          hint(state, c.lifeNo, "🃏 境中商店：摊上只有三样——技能书（涨战力）、旗子（补体力）、蒲团（回血），照着挑。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (run.force < item.cost) {
          hint(state, c.lifeNo, `🃏 境中商店：「${item.name}」要轮回之力 ${item.cost}，你只有 ${run.force}——先去翻牌打怪攒。`);
          await saveState(ctx, state); return toResponse(state);
        }
        run.force -= item.cost;
        let effect = "";
        if (item.powerAdd > 0) { run.power += item.powerAdd; effect = `战力涨到 ${run.power}`; }
        if (item.staminaAdd > 0) { c.flipStamina = settleFlipStamina(c) + item.staminaAdd; effect = `体力补到 ${c.flipStamina}`; }
        if (item.healPct > 0) { const heal = Math.max(1, Math.floor(run.maxHp * item.healPct / 100)); run.hp = Math.min(run.maxHp, run.hp + heal); effect = `气血回到 ${run.hp}/${run.maxHp}`; }
        pushLog(state, c.lifeNo, "shop", `🃏 境中商店：你花轮回之力 ${item.cost} 买下「${item.name}」——${item.desc}${effect}（余轮回之力 ${run.force}）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "flipExit") {
        if (!c.flipRun) {
          hint(state, c.lifeNo, "🃏 轮回之境：你不在境中，谈不上撤离。");
          await saveState(ctx, state); return toResponse(state);
        }
        flipEndRun(state, c, "你主动推开境门走了出来。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-406 时光秘境 ----------
      if (args.kind === "timeGateEnter") {
        const T = DEEP_PATHS.timeGate;
        if (c.timeGate && !c.timeGate.done) {
          const stage = T.stages[c.timeGate.stageIdx];
          hint(state, c.lifeNo, `⏳ 时光秘境：你已经在秘境里了——当前阶段「${stage?.era ?? ""}」· ${stage?.title ?? ""}（进度 ${c.timeGate.progress}/${stage?.objective.need ?? 0}），走完这一阶段才开下一阶段，跳不得。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.timeGate?.done) {
          hint(state, c.lifeNo, "⏳ 时光秘境：这一世你已经走完三个时代了——时光门一世只开一次，下一世再来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < T.reqRealmIdx) {
          hint(state, c.lifeNo, "⏳ 时光秘境：时光门要筑基境才推得动——境界未到，门纹丝不动。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < T.entryStones) {
          hint(state, c.lifeNo, `⏳ 时光秘境：入境要灵石 ${T.entryStones} 做引，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= T.entryStones;
        c.timeGate = { stageIdx: 0, progress: 0, done: false };
        const first = T.stages[0]!;
        pushLog(state, c.lifeNo, "explore", `⏳ 时光秘境：你推开时光门——第一站「${first.era}」。${first.text}三个时代、六桩任务，逐阶段走：未完成当前阶段，进不了下一阶段（阶段任务与连环任务同一套模型：探索/副职/斗法/拜访/修炼的进度随你平日的动作推进，U-406）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),

  deepFrontier: defineAction({
    description: "疆域扩张（第 66 批 U-451）：frontierExpand 在某疆域的门户地点探秘——成功点亮该区域并占下资源点（上限五处、按月定额产出），探索自此是地图扩张与资源占领的一部分。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["frontierExpand"]),
      regionId: z.string().max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const X = DEEP_PATHS.frontier;
      const def = args.regionId ? frontierRegionById(args.regionId) : undefined;
      if (!def) {
        hint(state, c.lifeNo, "🗺️ 疆域扩张：先选一处未名疆域——图上没这个名字。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (!state.frontier) state.frontier = { lit: [], points: [] };
      if (state.frontier.lit.includes(def.id)) {
        hint(state, c.lifeNo, `🗺️ 疆域扩张：「${def.name}」已经点亮了——它在图上亮着，资源点也好端端地按月产出（见疆域月结）。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.locationId !== def.baseLocationId) {
        hint(state, c.lifeNo, `🗺️ 疆域扩张：「${def.name}」的门户在「${locById(def.baseLocationId)?.name ?? def.baseLocationId}」——先赶到门户地点，再往未知里探。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.stones < X.attemptStones) {
        hint(state, c.lifeNo, `🗺️ 疆域扩张：探秘要灵石 ${X.attemptStones} 做路资，现有 ${c.stones}。`);
        await saveState(ctx, state); return toResponse(state);
      }
      c.stones -= X.attemptStones;
      const dc = X.dcBase + def.dcAdd;
      const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `frontier:${def.id}`, c.totalMonths * 100000 + state.log.length));
      const roll = rng.int(1, 100) + c.sense;
      if (roll >= dc) {
        state.frontier.lit.push(def.id);
        let occupyText = "";
        if (state.frontier.points.length < X.maxPoints) {
          state.frontier.points.push(def.id);
          occupyText = `资源点就此占下（${state.frontier.points.length}/${X.maxPoints}）：每月定额产出 ${def.yieldLabel}，月结入账。`;
        } else {
          occupyText = `只是资源点已占满 ${X.maxPoints} 处——这一处只点亮、不产出（地图扩张与资源占领是两本账）。`;
        }
        pushLog(state, c.lifeNo, "explore", `🗺️ 疆域点亮：你在「${locById(def.baseLocationId)?.name ?? ""}」外探通了「${def.name}」（检定 ${roll} ≥ ${dc}）——${def.desc}${occupyText}（U-451：探索不再是孤立事件，是把地图一寸寸点亮。）`);
      } else {
        pushLog(state, c.lifeNo, "explore", `🗺️ 疆域探秘：「${def.name}」的门户后雾障重重（检定 ${roll} < ${dc}），你退了回来——路资已耗，疆域还黑着，下次再探。`);
      }
      await saveState(ctx, state); return toResponse(state);
    },
  }),

  deepGrowth: defineAction({
    description: "成长纵深（第 66 批）：chooseCraftRoute 选本世副职独立路线（U-456：一世一选、终点以副职成就结算本世）；choosePath 选/转本世擅长成长路径（U-469：首选免费、转修收费，六路并行成长）；setTrackMode 选双轨轨道（U-497：体修/法修/双修，九境之下的本境进度侧重）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["chooseCraftRoute", "choosePath", "setTrackMode"]),
      routeId: z.string().max(20).optional(),
      mode: z.string().max(10).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const D = DEEP_PATHS;

      if (args.kind === "chooseCraftRoute") {
        const def = args.routeId ? craftRouteById(args.routeId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏆 副职独立路线：先选一条——丹道 / 器道 / 符道 / 植道 / 兽道，选了就是这一世的主修路线。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.craftRouteId) {
          const cur = craftRouteById(c.craftRouteId);
          hint(state, c.lifeNo, `🏆 副职独立路线：这一世你已经选了「${cur?.name ?? c.craftRouteId}」——一世一选、落定不改（与每世主修的轮换不是一回事），下一世再换。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.craftRouteId = def.id;
        pushLog(state, c.lifeNo, "goal", `🏆 副职独立成型：这一世你把「${def.name}」定为独立主修路线——代价先说清：修炼速度 ${D.craftRoute.cultPenaltyPct}%，${def.name}一道的副职收益 +${D.craftRoute.yieldPct}%；实操攒到 ${def.endpointUses} 次即达终点「${def.endpointName}」，以副职成就结算本世（灵石 +${def.rewardStones}、传承点 +${def.rewardLegacy}）。不走正统路线，也能成一世之名（U-456）。`);
        // 选路线当刻若既有实操已达标（先练后选），同点结算。
        checkCraftRouteEndpoint(state);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "choosePath") {
        const def = args.routeId ? growthPathById(args.routeId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🧭 成长路径：先选一条擅长——炼丹 / 炼器 / 经商 / 杀人夺宝 / 体修 / 魔修，六条路都在长，只有一条是你擅长的。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.growthPathId === def.id) {
          hint(state, c.lifeNo, `🧭 成长路径：你擅长的已经是「${def.name}」了——不用重选。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.growthPathId) {
          if (c.stones < D.growthPaths.switchCostStones) {
            hint(state, c.lifeNo, `🧭 成长路径转修：换擅长要灵石 ${D.growthPaths.switchCostStones} 做改道之资，现有 ${c.stones}。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= D.growthPaths.switchCostStones;
          const prev = growthPathById(c.growthPathId);
          c.growthPathId = def.id;
          pushLog(state, c.lifeNo, "goal", `🧭 成长路径转修：你花灵石 ${D.growthPaths.switchCostStones} 改道——擅长自「${prev?.name ?? ""}」换成「${def.name}」：${def.name}的对应收益 +${D.growthPaths.bonusPct}%，其余各路 ${D.growthPaths.offPct}%（各路经验账不清空、并行成长照旧，U-469）。`);
        } else {
          c.growthPathId = def.id;
          pushLog(state, c.lifeNo, "goal", `🧭 成长路径：这一世你选「${def.name}」为擅长——${def.desc}对应收益 +${D.growthPaths.bonusPct}%，其余五条路的对应收益 ${D.growthPaths.offPct}%；六条路的经验账并行着长、互不锁死，半途转修要花灵石改道（U-469）。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "setTrackMode") {
        const mode = args.mode ?? "";
        if (mode !== "body" && mode !== "soul" && mode !== "dual") {
          hint(state, c.lifeNo, "🥋 双轨成长：轨道只有三条——体修（修命）/ 法修（修性）/ 双修（两线各半），照着选。");
          await saveState(ctx, state); return toResponse(state);
        }
        const label = mode === "body" ? "体修·修命" : mode === "soul" ? "法修·修性" : "双修·性命同参";
        c.trackMode = mode;
        pushLog(state, c.lifeNo, "cultivate", `🥋 双轨成长：这一世你走「${label}」——修炼时${mode === "dual" ? "两条线各攒一半" : mode === "body" ? "体魄线攒本境进度" : "神魂线攒本境进度"}（体修线：${D.dualTrack.bodyBands.join("—")}；神魂线：${D.dualTrack.soulBands.join("—")}），进度满档折斗法判定加成、升境归零重走。先说清：双轨只是九境之内的修法侧重，境界永远只有九境一套（Q32 / U-497）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),

  deepMainline: defineAction({
    description: "分支主线（第 66 批 U-517）：advanceBranch 推进一条分支主线的当前阶段（阶段门槛查碎片/世数/境界、每阶段揭一片造化至宝线索）；claimTreasure 三分支走完后迎造化至宝现世领一次性大奖。U-507 冥界明线与 U-542 轮回之主为纯展示、无动作。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["advanceBranch", "claimTreasure"]),
      branchId: z.string().max(20).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const D = DEEP_PATHS.branches;
      if (!state.branches) state.branches = { progress: {}, treasureClaimed: false };
      const shards = state.mainline?.shards ?? 0;
      const livesDone = state.lives?.length ?? 0;

      if (args.kind === "advanceBranch") {
        const def = args.branchId ? storyBranchById(args.branchId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🧭 分支主线：先选一条分支——残图线 / 证道线 / 逆天线，三条线都通向同一件造化至宝。");
          await saveState(ctx, state); return toResponse(state);
        }
        const done = state.branches.progress[def.id] ?? 0;
        const stage = def.stages[done];
        if (!stage) {
          hint(state, c.lifeNo, `🧭 分支主线·${def.name}：这条线你已经走完了——至宝线索在手，去看另外两条线，或等三线合流迎至宝现世。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const lacks: string[] = [];
        if (shards < stage.reqShards) lacks.push(`前世碎片 ${shards}/${stage.reqShards}`);
        if (livesDone < stage.reqLives) lacks.push(`历世 ${livesDone}/${stage.reqLives} 世`);
        if (c.realmIdx < stage.reqRealmIdx) lacks.push(`境界序号 ${c.realmIdx}/${stage.reqRealmIdx}`);
        if (lacks.length > 0) {
          hint(state, c.lifeNo, `🧭 分支主线·${def.name}·${stage.title}：这一步还迈不过去——差的是：${lacks.join("、")}。主线不催人，先把碎片、世数与境界攒够。`);
          await saveState(ctx, state); return toResponse(state);
        }
        state.branches.progress[def.id] = done + 1;
        const allDone = D.defs.every((b) => (state.branches.progress[b.id] ?? 0) >= b.stages.length);
        pushLog(state, c.lifeNo, "mainline", `🧭 分支主线·${def.name}·${stage.title}：${stage.text}${stage.clueText}${allDone && !state.branches.treasureClaimed ? "三条分支至此全部走完——造化至宝的线索合流了，去迎它现世（分支主线面板）。" : `（${def.name}进度 ${done + 1}/${def.stages.length}，U-517）`}`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "claimTreasure") {
        if (state.branches.treasureClaimed) {
          hint(state, c.lifeNo, "🧭 造化至宝：它已经现世过了——至宝一生只迎一次，它的光还留在你的识海里。");
          await saveState(ctx, state); return toResponse(state);
        }
        const allDone = D.defs.every((b) => (state.branches.progress[b.id] ?? 0) >= b.stages.length);
        if (!allDone) {
          const left = D.defs.filter((b) => (state.branches.progress[b.id] ?? 0) < b.stages.length).map((b) => b.name).join("、");
          hint(state, c.lifeNo, `🧭 造化至宝：线索还没合流——${left}没走完，至宝不会现世。它贯穿三条分支始终，少一条都不行。`);
          await saveState(ctx, state); return toResponse(state);
        }
        state.branches.treasureClaimed = true;
        c.stones += D.treasure.rewardStones;
        c.legacyPoints += D.treasure.rewardLegacy;
        pushLog(state, c.lifeNo, "mainline", `🌟 造化至宝现世：「${D.treasure.name}」——${D.treasure.desc}现世之礼：灵石 +${D.treasure.rewardStones}、传承点 +${D.treasure.rewardLegacy} 已入账（U-517：三条分支走完才有的合流时刻）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
