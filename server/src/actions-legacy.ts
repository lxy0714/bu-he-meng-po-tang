// 轮回修仙跑团 — 第 17 批动作：轮回通天塔（U-007）/ 死亡掉落保
// 留取舍（U-022）/ 生死簿勾名（U-057）/ 传承 perk 勾选（U-074）。
// 数值全在配置表 content/reincarnation-extras.json；U-052 存活折
// 算与 U-062 金手指无玩家动作（结算生成时折算、降生时掷定落
// 定），不在本文件。守卫与既有结算动作同口径：无角色/未陨落/
// 无结算时静默返回；不受理的点选只记提示日志、状态分毫不动。

import { defineAction, z } from "@hatch/space-sdk";
import { FORGE, LEGACY_PATHS, ORIGIN_POOL, REBIRTH_PATHS, deathUnlockById, devourNextTierPoints, devourTierForPoints, jadeBudgetFor, jadeLoadoutCost, jadePassiveById, towerFloorDef, transitRouteById, REINCARNATION_EXTRAS } from "./data";
import { COMBAT_CHECK } from "./checks";
import {
devourPointsOf, jadePieceCapFor, loadState, notePendingEventBlock, oreCountFor, pushLog, realmText, rngForNext, rollCheck, saveState, syncArtifactGate, type GameState,
} from "./state";
import { drawThree } from "./reincarnation";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

// 第 18 批 U-026：已解锁的新出身清单（中转区随缘路线的全池 =
// 基础池 + 解锁出身，与 buildReincarnation 的入池口径一致）。
function unlockedOriginsOf(state: GameState): string[] {
  const out: string[] = [];
  for (const id of state.deathUnlocks ?? []) {
    const u = deathUnlockById(id);
    if (u?.kind === "origin" && u.origin) out.push(u.origin);
  }
  return out;
}

export const legacyActions = {

  challengeTower: defineAction({
    description: "轮回通天塔（U-007）：以历世积累的「百世修为」为门槛闯塔——从当前最高层的下一层起挑战，判定走 Q34 斗法骰（d20）对本层难度，过关即解锁该层的专属轮回特权奖励（传承点/轮回点，配置表 reincarnation-extras.json），每层奖励只领一次；败了无惩罚、可再战。积累不足下一层门槛时只记提示、状态不动；有待决事件或路线进行中不受理。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) {
        hint(state, c.lifeNo, "🗼 轮回通天塔：你正走在一程分叉路线里——先收程，再来闯塔。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const nextFloor = (state.towerFloor ?? 0) + 1;
      const def = towerFloorDef(nextFloor);
      if (!def) {
        hint(state, c.lifeNo, "🗼 轮回通天塔：你已经站在塔顶了——十层皆通，轮回特权尽在囊中，后世只需继续积累百世修为、把这条路走得更宽。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const power = state.towerPower ?? 0;
      if (power < def.power) {
        hint(state, c.lifeNo, `🗼 轮回通天塔 · 第 ${def.floor} 层「${def.name}」：塔门认的是百世修为积累——需 ${def.power} 点，你历世共积累 ${power} 点，还差 ${def.power - power} 点。多走几世、多攒些修为再来。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const roll = rollCheck(state, c, COMBAT_CHECK.attr, def.dc, 0, [], "normal", { system: "combat" });
      if (roll.success) {
        state.towerFloor = def.floor;
        const legacy = def.reward.legacy ?? 0;
        const points = def.reward.points ?? 0;
        if (legacy > 0) c.legacyPoints += legacy;
        if (points > 0) state.reincarnationPoints = (state.reincarnationPoints ?? 0) + points;
        c.lastRoll = { label: `轮回通天塔 · 第 ${def.floor} 层「${def.name}」`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: true, text: `百世修为托着你踏过第 ${def.floor} 层——轮回特权解锁：${def.rewardText}。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "fight", `🗼 通天塔过关：第 ${def.floor} 层「${def.name}」（判定明细：${roll.detail.text}）——专属轮回特权到账：${def.rewardText}（传承点余 ${c.legacyPoints}、轮回点余 ${state.reincarnationPoints}）。下一层需百世修为 ${towerFloorDef(def.floor + 1)?.power ?? "—"} 点。`);
      } else {
        c.lastRoll = { label: `轮回通天塔 · 第 ${def.floor} 层「${def.name}」`, dice: roll.dice, bonus: roll.bonus, total: roll.total, dc: roll.dc, success: false, text: `第 ${def.floor} 层「${def.name}」的塔灵不认你这一世的斤两——败下阵来，无惩罚，养足精神再战。`, detail: roll.detail };
        pushLog(state, c.lifeNo, "fight", `🗼 通天塔受挫：第 ${def.floor} 层「${def.name}」（判定明细：${roll.detail.text}）——塔灵纹丝不动。败无惩罚：百世修为积累 ${power} 点分毫未损，回去再攒些底蕴、或等根骨更强时再来。`);
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  toggleDropPick: defineAction({
    description: "死亡掉落保留取舍（U-022）：轮回结算期圈定要保留带走的死亡掉落物——从陨落者行囊的掉落存量（灵石/三丹/矿石/鱼饵）里选至多 keepSlots 项（配置表），每项按配置份额（灵石一份/丹药一颗/矿石若干/鱼饵一份）在下一世降生时交付新世，其余清零；交付量从陨落者行囊实存里扣，与土地庙寄存不重复计。再点已选项取消。存量里没有的项、超出保留上限时只记提示、状态不动。",
    request: z.object({ key: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const stock = re.dropStock ?? { stones: 0, pills: { heal: 0, cult: 0, brk: 0 }, ores: {}, bait: 0 };
      const key = args.key;
      const available = key === "stones" ? stock.stones > 0
        : key === "bait" ? stock.bait > 0
        : key.startsWith("pill:") ? ((stock.pills as unknown as Record<string, number>)[key.slice(5)] ?? 0) > 0
        : key.startsWith("ore:") ? (stock.ores[key.slice(4)] ?? 0) > 0
        : false;
      const picks = re.dropPicks ?? [];
      const at = picks.indexOf(key);
      if (at >= 0) {
        picks.splice(at, 1);
        re.dropPicks = picks;
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!available) {
        hint(state, c.lifeNo, "🎒 掉落保留：这一项不在掉落存量里——行囊里没有的东西，阎王也留不下来。可保留的都在结算页的掉落区里列着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (picks.length >= REINCARNATION_EXTRAS.dropKeep.keepSlots) {
        hint(state, c.lifeNo, `🎒 掉落保留：保留份额已满（${REINCARNATION_EXTRAS.dropKeep.keepSlots} 项）——死亡掉落只留一部分，其余清零，这是轮回的规矩。先取消一项再换。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      picks.push(key);
      re.dropPicks = picks;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  bookOfLife: defineAction({
    description: "生死簿勾名（U-057）：轮回结算期花传承点勾名一次（每世限一次，价见配置表）——选「多保留一段记忆」则下一世多带一段上一世的记忆残片；选「多带一件小物件」则下一世开局多带一颗上一世行囊里的丹药（须行囊实存）。改选不重复收费，取消（cancel）全额不扣。传承点不足（按本次结算入账后的投影余额计）时只记提示、状态不动；勾名价在轮回落定时从传承点余额扣除（钳底 0）。",
    request: z.object({
      choice: z.enum(["memory", "item", "cancel"]),
      itemKind: z.enum(["heal", "cult", "brk"]).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const cost = REINCARNATION_EXTRAS.bookOfLife.cost;
      if (args.choice === "cancel") {
        if (re.bookChoice) pushLog(state, c.lifeNo, "system", "📖 生死簿勾名作罢：判官把笔搁下了——这一世不勾名，传承点一分不扣。");
        re.bookChoice = "";
        re.bookItemKind = "";
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.choice === "item") {
        const kind = args.itemKind;
        const stock = re.dropStock?.pills as unknown as Record<string, number> | undefined;
        if (!kind || !stock || (stock[kind] ?? 0) <= 0) {
          hint(state, c.lifeNo, "📖 生死簿勾名：要带的小物件得是上一世行囊里真有的丹药——行囊里没有的，勾了名也变不出来。");
          await saveState(ctx, state);
          return toResponse(state);
        }
      }
      // 勾名价的余额守卫：按本次结算落定后的投影余额（旧余额 +
      // 结算所得 + 遗憾奖 − 已选赎回 − 已选入门）核对，与降生扣
      // 费同一口径的保守投影（抉择退还不计入，宁紧勿松）。
      if (!re.bookChoice) {
        const keptCost = (re.keepsakes ?? []).reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
        const entryCost = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
        const projected = c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) - keptCost - entryCost;
        if (projected < cost) {
          hint(state, c.lifeNo, `📖 生死簿勾名：传承点不足——勾名要 ${cost} 点，按本次结算入账后的余额算，你只有 ${Math.max(0, projected)} 点可动。先把赎回清单减一减，或这一世不勾名。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
      }
      re.bookChoice = args.choice;
      re.bookItemKind = args.choice === "item" ? (args.itemKind ?? "") : "";
      pushLog(state, c.lifeNo, "system", args.choice === "memory"
        ? `📖 生死簿勾名：判官提笔在你的名字下勾了一道——传承点 −${cost}（降生落定时扣）。下一世，你会多带走一段这一世的记忆。`
        : `📖 生死簿勾名：判官提笔在你的名字下勾了一道——传承点 −${cost}（降生落定时扣）。下一世开局，你会多带一颗这一世行囊里的丹药。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectLegacyPerk: defineAction({
    description: "传承 perk 勾选（U-074）：轮回结算期从本次结算点亮的传承 perk 候选里勾选至多一件带入下一世（开局加成降生时落定）；点已勾选项或传空 id 为取消勾选。不在候选里的 id 不受理（只记提示、状态不动）。",
    request: z.object({ perkId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      if (!args.perkId || re.perkId === args.perkId) {
        re.perkId = "";
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cand = (re.perkCandidates ?? []).find((p) => p.id === args.perkId);
      if (!cand) {
        hint(state, c.lifeNo, "🏅 传承 perk：这一件没有在本次结算点亮——perk 按本世结局与成就确定性点亮，能带走的都在结算页的 perk 区里列着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.perkId = cand.id;
      pushLog(state, c.lifeNo, "system", `🏅 传承 perk 勾选：「${cand.name}」——${cand.desc}下一世降生时落定：${cand.bonusText}。至多带一件，改主意点它取消、或改勾另一件。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectTransitRoute: defineAction({
    description: "死亡中转区选路（U-023）：轮回结算期在中转区为下一世选一条路线——随缘（全池）/宗门向/市井向/山野向；选定即按该路线的出身子集（配置表 rebirth-paths.json）重掷降生抽选的出身候选（只重掷出身，命格/灵根/天赋候选不动），路线记入结算快照、降生时播报。未知路线 id 不受理（只记提示、状态不动）。",
    request: z.object({ routeId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const route = transitRouteById(args.routeId);
      if (!route) {
        hint(state, c.lifeNo, "🧭 死亡中转区：没有这条路——中转区就四条路（随缘/宗门向/市井向/山野向），都在结算页的中转区里列着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.transitRouteId = route.id;
      if (state.birthDraw) {
        const pool = route.origins.length >= 3 ? route.origins : [...ORIGIN_POOL, ...unlockedOriginsOf(state)];
        const shaped = drawThree(pool, rngForNext(state, "transit-route"));
        state.birthDraw.origin = { pool: shaped, value: shaped[0] ?? "", random: true };
      }
      pushLog(state, c.lifeNo, "system", route.id === "any"
        ? "🧭 死亡中转区：你决定随缘而行——下一世的出身候选已按全池重掷，听凭天意。"
        : `🧭 死亡中转区：你选了「${route.name}」——${route.desc}出身候选已按这条路重掷。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  buyReincarnationBook: defineAction({
    description: "轮回信物 · 轮回书选购（U-061）：轮回结算期一次性以传承点买下轮回书（价见配置表 legacy-paths.json，降生落定时扣除）——买下后此后每逢轮回，轮回书按夹带清单（丹药/矿石/鱼饵各有上限）把陨落者行囊的一部分直接带入新世，先于土地庙寄存扣除、不重复计。再点为取消选购（未落定前不扣费）；已持有时不受理。传承点不足（按本次结算入账后的投影余额计）时只记提示、状态不动。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const cfg = LEGACY_PATHS.reincarnationBook;
      if (state.reincarnationBookOwned) {
        hint(state, c.lifeNo, `📖 轮回书：「${cfg.name}」已经在你魂里了——信物只买一次，此后每逢轮回都替你夹带行囊，不必再买。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (re.bookBought) {
        re.bookBought = false;
        pushLog(state, c.lifeNo, "system", "📖 轮回书选购作罢：书还在奈何桥头的摊子上——这一世不买，传承点一分不扣。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 买价守卫：按本次结算落定后的投影余额核对（与生死簿勾名
      // 同一口径的保守投影：旧余额 + 结算所得 + 遗憾奖 + 天机礼
      // 包 + 清单奖 − 已选赎回 − 已选入门，抉择退还不计入）。
      const keptCost = (re.keepsakes ?? []).reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
      const entryCost = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
      const projected = c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) + (re.lifeTaskLegacy ?? 0) - keptCost - entryCost;
      if (projected < cfg.price) {
        hint(state, c.lifeNo, `📖 轮回书：传承点不足——「${cfg.name}」要 ${cfg.price} 点，按本次结算入账后的余额算，你只有 ${Math.max(0, projected)} 点可动。先把赎回清单减一减，或这一世不买。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.bookBought = true;
      pushLog(state, c.lifeNo, "system", `📖 轮回书选购：你相中了「${cfg.name}」——传承点 −${cfg.price}（降生落定时扣）。${cfg.desc}`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  devourArtifact: defineAction({
    description: "本命法宝吞噬进阶（U-066）：把一块行囊里的矿石喂给本命法宝吞噬——矿石按其阶位折吞噬点数（阶数即点数），点数累计跨轮回保留（按法宝 id 记，进阶档位见配置表 legacy-paths.json）；每升一档，该法宝自身四维修正涉及的每一维 +1（无四维修正的纯功能法宝按战力 +1），加成与法宝基础修正同一道境界门槛（封存期间不生效）。无本命法宝、无此矿石或有待决事件时不受理（只记提示、状态不动）。",
    request: z.object({ oreId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!c.artifactId) {
        hint(state, c.lifeNo, "🗡️ 吞噬进阶：你还没有本命法宝——无宝可喂。先得一件法宝认主，再来谈吞噬进阶。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const tierDef = FORGE.tiers.find((t) => t.id === args.oreId);
      if (!tierDef || oreCountFor(c, args.oreId) <= 0) {
        hint(state, c.lifeNo, "🗡️ 吞噬进阶：行囊里没有这块矿石——吞噬只吃真材实料，坊市有售、探索可拾。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const before = devourPointsOf(state, c.artifactId);
      const tierBefore = devourTierForPoints(before);
      c.ores[args.oreId] = oreCountFor(c, args.oreId) - 1;
      const after = before + tierDef.tier;
      state.artifactDevour = { ...(state.artifactDevour ?? {}), [c.artifactId]: after };
      const tierAfter = devourTierForPoints(after);
      syncArtifactGate(state, c);
      const nextAt = devourNextTierPoints(after);
      pushLog(state, c.lifeNo, "artifact", tierAfter > tierBefore
        ? `🗡️ 吞噬进阶：「${c.artifactName}」吞下一块${tierDef.tier}阶矿石「${tierDef.name}」——灵光暴涨，进阶至第 ${tierAfter} 档（吞噬点数 ${after}）！法宝自身涉及的每一维属性 +1 已落定（与基础修正同一道门槛：封存期间不生效）；这份进阶随法宝跨轮回保留。${nextAt ? `下一档还需 ${nextAt - after} 点。` : "已是最高档。"}`
        : `🗡️ 吞噬进阶：「${c.artifactName}」吞下一块${tierDef.tier}阶矿石「${tierDef.name}」（吞噬点数 ${before} → ${after}，当前第 ${tierAfter} 档${nextAt ? `，距下一档还差 ${nextAt - after} 点` : ""}）。进阶点数随法宝跨轮回保留。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  toggleJadePassive: defineAction({
    description: "承世玉套装重配（U-025）：轮回结算期（中转区）佩/卸一件承世玉被动——被动池与点数价在配置表 rebirth-paths.json，搭配总价不得超过点数预算（当前角色祭练层数 × 每层点数、封顶）；超预算或未知被动不受理（只记提示、状态不动）。搭配跨世保留，降生时按搭配落定开局加成。",
    request: z.object({ passiveId: z.string().min(1).max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const def = jadePassiveById(args.passiveId);
      if (!def) {
        hint(state, c.lifeNo, "🪞 承世玉套装：没有这一件被动——套装池都在结算页的承世玉区里列着。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cur = [...(state.jadeLoadout ?? [])];
      const at = cur.indexOf(def.id);
      if (at >= 0) {
        cur.splice(at, 1);
        state.jadeLoadout = cur;
        pushLog(state, c.lifeNo, "system", `🪞 承世玉套装：卸下「${def.name}」（省 ${def.cost} 点）——当前搭配总价 ${jadeLoadoutCost(cur)}/${jadeBudgetFor(c.jadeLayers)} 点。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      // 第 28 批 U-134 境界解锁槽位阶梯：套装件数另受件数上
      // 限（按本世修到的境界查阶梯表 realmSlots.jadePieceCap，
      // 与点数预算并行、两道都过才佩得上）——境界越高、佩得
      // 越多；卸下不受此限。
      const pieceCap = jadePieceCapFor(c);
      if (cur.length >= pieceCap) {
        hint(state, c.lifeNo, `🪞 承世玉套装：件数已满——你这一世修到${realmText(c, state.settings)}，套装槽位上限 ${pieceCap} 件（境界解锁槽位阶梯，U-134），已佩 ${cur.length} 件。先卸下一件再换，或下一世修到更高境界再来多佩。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      const budget = jadeBudgetFor(c.jadeLayers);
      if (jadeLoadoutCost(cur) + def.cost > budget) {
        hint(state, c.lifeNo, `🪞 承世玉套装：点数预算不够——当前搭配 ${jadeLoadoutCost(cur)} 点、「${def.name}」要 ${def.cost} 点、预算共 ${budget} 点（祭练 ${c.jadeLayers} 层 × 每层 ${REBIRTH_PATHS.jadeLoadout.pointsPerLayer} 点）。先卸下一件、或把承世玉祭练得更深。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      cur.push(def.id);
      state.jadeLoadout = cur;
      pushLog(state, c.lifeNo, "system", `🪞 承世玉套装：佩上「${def.name}」（${def.bonusText}，${def.cost} 点）——当前搭配总价 ${jadeLoadoutCost(cur)}/${budget} 点，降生时落定。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
