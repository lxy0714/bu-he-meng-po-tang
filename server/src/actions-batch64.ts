// 轮回修仙跑团 — 第 64 批动作：跨世长卷（社交跨世簇 +
// 经济跨世簇）。
// U-223 道侣常驻陪伴（seekPartner 循牵绊重逢）、U-224
// 随行灵物（adoptCompanion 探索收服 / trainCompanion 培
// 养，等级整级跨世保留）、U-251 上世遗产（reuniteDisci-
// ple 故人弟子重逢 / claimOutpost 遗留据点）、U-284 家
// 园经营（buildHome 逐级建造、产出与打折在 state 月结/
// 结算钩子）、U-285 跨世产业（estateInvest 置办/升阶，
// 整级保留）、U-312 商道路线（choosePath 整世择路，交
// 易加成在 state 商铺/挂单结算点接入）。U-235 世情推演
// 无动作（advanceMonths 自动推演、respond 下发）。数值
// 全在 cross-life.json；新随机只有收服物种一处，走只读
// 快照种子，不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
  CROSS_LIFE, companionSpeciesById, estateById, tradePathById,
} from "./data";
import {
  SAVE_ID, addRelation, emptyHomeYard, loadState, notePendingEventBlock,
  pushLog, saveState, type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch64Actions = {

  crossLife: defineAction({
    description: "跨世长卷（第 64 批）：seekPartner 循牵绊寻访常驻道侣重逢（U-223）；adoptCompanion 在野外之地收服随行灵物、trainCompanion 培养灵物（U-224，等级整级跨世保留）；reuniteDisciple 与上世故人弟子重逢、claimOutpost 掘出上世门派遗留据点（U-251）；buildHome 逐级建造家园（U-284，等级轮回打折保留）；estateInvest 置办/升阶跨世产业飞船/洞天/秘境（U-285，整级保留不清零）；choosePath 整世择路（U-312，商道给交易收益加成）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum([
        "seekPartner", "adoptCompanion", "trainCompanion",
        "reuniteDisciple", "claimOutpost", "buildHome",
        "estateInvest", "choosePath",
      ]),
      name: z.string().max(40).optional(),
      estateId: z.string().max(40).optional(),
      pathId: z.string().max(20).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!state.homeYard) state.homeYard = emptyHomeYard();
      if (!state.estates) state.estates = {};
      const X = CROSS_LIFE;

      // ---------- U-223 道侣常驻重逢 ----------
      if (args.kind === "seekPartner") {
        const rec = state.eternalPartner;
        if (!rec) {
          hint(state, c.lifeNo, "💍 寻访道侣：常驻账上还没有名字——得先有一世把道侣的牵绊养过轮回的门槛（牵绊达标、轮回结算入账），故人才会跨世等你。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (rec.reunitedLife === c.lifeNo) {
          hint(state, c.lifeNo, `💍 寻访道侣：${rec.name}这一世已经与你重逢了——常驻的是身份，人已经在身边了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const fate = state.pastBonds?.[rec.npcId] ?? X.partner.fateThreshold;
        const bond = Math.max(10, Math.min(X.partner.reunionBondCap, Math.floor(fate * X.partner.reunionBondPct / 100)));
        const existing = c.relations.find((r) => r.npcId === rec.npcId);
        if (existing) {
          existing.kind = "partner";
          existing.bond = Math.max(existing.bond, bond);
          existing.note = `跨世常驻的道侣——第 ${rec.fromLife} 世结下的牵绊过了轮回的门槛，这一世循着牵绊重逢。`;
        } else {
          addRelation(state, c, rec.npcId, "partner", bond, `跨世常驻的道侣——第 ${rec.fromLife} 世结下的牵绊过了轮回的门槛，这一世循着牵绊重逢。`);
          // addRelation 的通用结识管线会给新关系叠小幅结
          // 识加成——常驻重逢的情谊以牵绊折算值为准，落
          // 定回折算值（本项口径优先于通用管线）。
          const created = c.relations.find((r) => r.npcId === rec.npcId);
          if (created) created.bond = bond;
        }
        rec.reunitedLife = c.lifeNo;
        pushLog(state, c.lifeNo, "social", `💍 故人重逢：你循着牵绊找到了${rec.name}——第 ${rec.fromLife} 世的道侣，换了人间、没换那份认得。她以故人身份与你重续道侣之缘，情谊按牵绊 ${fate} 折算为 ${bond} 落定（U-223 道侣常驻：身份跨世保留、加成按本世关系结算）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-224 随行灵物 ----------
      if (args.kind === "adoptCompanion") {
        if (state.spiritCompanion) {
          const cur = companionSpeciesById(state.spiritCompanion.speciesId);
          hint(state, c.lifeNo, `🐾 收服灵物：${cur?.name ?? "灵物"}已经跟着你了——一主一灵物，它跨世都不会跟丢，不必再收第二只。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!X.companion.adoptLocations.includes(c.locationId)) {
          hint(state, c.lifeNo, "🐾 收服灵物：灵物只在山野之地出没（蛮荒野地/飞瀑/极北边关/蓬莱）——坊市与村落里没有野生的灵物肯跟人走。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.companion.adoptStones) {
          hint(state, c.lifeNo, `🐾 收服灵物：收服要备下灵食与束灵索，灵石 ${X.companion.adoptStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.companion.adoptStones;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `companion:adopt:${c.totalMonths}`, 0));
        const sp = X.companion.species[Math.min(X.companion.species.length - 1, Math.floor(rng.next() * X.companion.species.length))]!;
        state.spiritCompanion = { speciesId: sp.id, level: 1, xp: 0, lives: 1, dockedLife: c.lifeNo };
        pushLog(state, c.lifeNo, "beast", `🐾 收服灵物：一只${sp.name}从草木间探出头，嗅了嗅你，竟自愿跟了上来（灵食束灵索 −${X.companion.adoptStones} 灵石）——${sp.desc}自此它随你行走、随你轮回：等级整级保留、只换主人（U-224；培养攒经验升等级，封顶 Lv${X.companion.levelCap}）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "trainCompanion") {
        const comp = state.spiritCompanion;
        if (!comp) {
          hint(state, c.lifeNo, "🐾 培养灵物：身边还没有灵物——先去山野之地收服一只。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (comp.level >= X.companion.levelCap) {
          hint(state, c.lifeNo, `🐾 培养灵物：${companionSpeciesById(comp.speciesId)?.name ?? "灵物"}已经 Lv${X.companion.levelCap} 满级——多世陪伴攒下的等级到了顶，再喂只是亲昵、不再长级（封顶防超模，计划风险口径）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < X.companion.trainStones) {
          hint(state, c.lifeNo, `🐾 培养灵物：一回培养要灵食丹砂，灵石 ${X.companion.trainStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= X.companion.trainStones;
        comp.xp += 1;
        const newLevel = Math.min(X.companion.levelCap, 1 + Math.floor(comp.xp / X.companion.xpPerLevel));
        const leveled = newLevel > comp.level;
        comp.level = newLevel;
        pushLog(state, c.lifeNo, "beast", `🐾 培养灵物：你喂它灵食、陪它吐纳一回（−${X.companion.trainStones} 灵石）——${companionSpeciesById(comp.speciesId)?.name ?? "灵物"}经验 ${comp.xp}/${X.companion.xpPerLevel * comp.level}${leveled ? `，灵光一闪，升到 Lv${comp.level}！` : "。"}等级会整级跟你过轮回（U-224），每月按等级衔回灵石寻宝反哺。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-251 上世遗产 ----------
      if (args.kind === "reuniteDisciple") {
        const cohort = state.pastCohort;
        if (!cohort || cohort.disciples.length === 0) {
          hint(state, c.lifeNo, "🏯 故人重逢：遗产账上没有上世弟子的名字——上一世亲手带出过弟子，轮回结算才会把他们记进跨世遗产。");
          await saveState(ctx, state); return toResponse(state);
        }
        const target = args.name ? cohort.disciples.find((d) => d.name === args.name) : cohort.disciples.find((d) => !cohort.reunionsUsed.includes(d.name));
        if (!target) {
          hint(state, c.lifeNo, "🏯 故人重逢：没有这位故人弟子（或这一轮遗产里的弟子都已重逢过了）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (cohort.reunionsUsed.includes(target.name)) {
          hint(state, c.lifeNo, `🏯 故人重逢：${target.name}这一轮已经寻到你了——师徒重逢过，剩下的路他们自己走。`);
          await saveState(ctx, state); return toResponse(state);
        }
        cohort.reunionsUsed.push(target.name);
        const gift = 20 + Math.floor(target.cult / 10);
        c.stones += gift;
        c.cultivation += 10;
        c.totalCultivation += 10;
        pushLog(state, c.lifeNo, "social", `🏯 故人弟子重逢：第 ${cohort.fromLife} 世你亲手带出的弟子${target.name}找上门来——他已修到能独当一面（上世修为 ${Math.floor(target.cult)}），见你这一世的模样，仍执弟子礼：奉上灵石 +${gift} 孝敬，又为你讲了一遍他这些年的修行，你听着也得了印证，修为 +10。师徒缘跨世重续，这就是遗产（U-251；情谊以这场重逢落定、不另立关系条目）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "claimOutpost") {
        const cohort = state.pastCohort;
        if (!cohort || !cohort.sectName) {
          hint(state, c.lifeNo, "🏯 遗留据点：遗产账上没有上世门派的名字——上一世立过自己的门派，轮回后它才会以遗留据点的模样留下来。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (cohort.outpostClaimed) {
          hint(state, c.lifeNo, `🏯 遗留据点：「${cohort.sectName}」的旧址已经掘过了——剩下的只有断壁残垣，积存早已取走。`);
          await saveState(ctx, state); return toResponse(state);
        }
        cohort.outpostClaimed = true;
        const stones = X.legacy.outpostBaseStones + X.legacy.outpostStonesPerDisciple * cohort.disciples.length;
        c.stones += stones;
        pushLog(state, c.lifeNo, "treasure", `🏯 遗留据点：你按着上一世的记忆摸回「${cohort.sectName}」的旧址——山门塌了半边，库房的地窖还封着：掘出积存灵石 +${stones}（底存 ${X.legacy.outpostBaseStones} + 弟子 ${cohort.disciples.length} 人份的香火积存）。势力以据点的模样留到了这一世（U-251）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-284 家园经营 ----------
      if (args.kind === "buildHome") {
        const hy = state.homeYard;
        if (hy.level >= X.home.maxLevel) {
          hint(state, c.lifeNo, `🏠 建造家园：家园已经 ${X.home.maxLevel} 级到顶——亭台池塘一应俱全，再建只是修缮、不再升级。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = X.home.buildCosts[hy.level] ?? 0;
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🏠 建造家园：建到 ${hy.level + 1} 级需灵石 ${cost}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        hy.level += 1;
        if (hy.anchorMonth <= 0) hy.anchorMonth = c.totalMonths;
        pushLog(state, c.lifeNo, "shop", `🏠 家园经营：你添砖加瓦，家园升到 ${hy.level} 级（−${cost} 灵石）——自此每月产出灵石 +${hy.level * X.home.yieldStonesPerLevelPerMonth}、每 ${X.home.oreCycleMonths} 个月凝出矿石材料 ${hy.level * X.home.orePerLevelPerCycle} 块入行囊。轮回后家园不清空：等级按 ${X.home.keepPct}% 打折保留，接着建（U-284）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-285 跨世产业 ----------
      if (args.kind === "estateInvest") {
        const def = args.estateId ? estateById(args.estateId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🌏 跨世产业：没有这号产业——跨世经营只认飞船、洞天、秘境三类（限量，计划风险口径）。");
          await saveState(ctx, state); return toResponse(state);
        }
        const level = state.estates[def.id] ?? 0;
        const maxLevel = 1 + def.upgradeCosts.length;
        if (level >= maxLevel) {
          hint(state, c.lifeNo, `🌏 跨世产业：「${def.name}」已经 ${maxLevel} 级到顶——跨世资产贵精不贵多。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = level === 0 ? def.buildCost : (def.upgradeCosts[level - 1] ?? 0);
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🌏 跨世产业：${level === 0 ? "置办" : "升阶"}「${def.name}」需灵石 ${cost}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        state.estates[def.id] = level + 1;
        pushLog(state, c.lifeNo, "shop", `🌏 跨世产业：你${level === 0 ? "置办下" : "升阶了"}「${def.name}」（−${cost} 灵石，现 ${level + 1} 级）——${def.desc}它记在你的跨世账上：死亡不清零、不打折，下一世照旧每月产灵石 +${(level + 1) * def.yieldPerLevelPerMonth}（U-285；与家园的打折保留是两本账）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-312 商道路线 ----------
      if (args.kind === "choosePath") {
        const def = args.pathId ? tradePathById(args.pathId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🧭 择路：路线只有商道、闭关、行侠三条——照着名单选。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.lifePath) {
          const cur = tradePathById(c.lifePath);
          hint(state, c.lifeNo, `🧭 择路：你这一世已经走了「${cur?.name ?? c.lifePath}」——整世路线一世一选、落定不改，改主意等下一世。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.lifePath = def.id;
        pushLog(state, c.lifeNo, "birth", `🧭 整世择路：你这一世选了「${def.name}」——${def.desc}${def.id === "trade" ? `交易类收益（商铺月结毛利、交易坊/摆摊成交）按 +${X.tradePath.bonusPct}% 结算，修炼收益一字不变：商道只加经济侧、不碰修炼数值（U-312）。` : "（U-312：路线即选择，本批不另挂数值加成。）"}`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
