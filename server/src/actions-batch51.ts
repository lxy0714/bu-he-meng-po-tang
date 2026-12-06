// 轮回修仙跑团 — 第 51 批动作：副职行会——三线牵制
// （U-454：劳损累积与牵制修正挂在 state 的 triLineYield-
// PctOf 与副职/休整结算点，本文件无独立动作）、双向解锁
// （U-455：产出达标领修炼加成、境界达标解锁新产出）、生
// 产职位分工（U-458：指派弟子/雇工上岗，产出与工钱在
// state.settleCraftGuild 按月结）、作坊与工匠（U-459：建
// 作坊/邀工匠/研究/批量制作）、契约生物（U-460：契约跨
// 世长存、协助与升级在月结）、副职卡池（U-461：加成挂在
// state.combatBuildOf，本文件无独立动作）、自研丹方
// （U-463：研方入跨世丹方册、按方炼丹、服自研丹）、日程
// 制（U-465：每年四选一专注，加成挂在修炼/副职/探索/社
// 交四处既有结算点）。数值与文案全在配置表 content/
// craft-guild.json；本文件新增随机只走只读快照种子（世
// 号+累计月份+研究点），不取 rngSeq、零挤动。柜台动作不
// 耗行动点、不推进月份（与第 43~50 批柜台同口径），月结
// 类产出由时间推进口统一结算。

import { defineAction, z } from "@hatch/space-sdk";
import {
  CRAFT_GUILD, CRAFT_PATHS, TIME_COSTS, beastSpeciesById, guildPostById, recipeTierOf, scheduleFocusById, workshopDiscountOf,
} from "./data";
import {
  SAVE_ID, applyEffects, craftLevelFor, craftTotalUses, loadState, notePendingEventBlock, pushLog, saveState,
  type GameState,
} from "./state";
import { SeededRng, makeSeed } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch51Actions = {

  craftGuild: defineAction({
    description: "副职行会（第 51 批）：claimUnlock 领取双向解锁（U-455：itemId 为 craft:<实操阈值> 领产出→修炼加成，或 realm:<outputId> 领境界→新产出）；postAssign 指派生产职位（U-458：itemId 为 <职位id>|<弟子id 或 hire>，who 为空即撤岗，产出与工钱按月结）；workshopBuild 建洞府作坊 / artisanHire 邀工匠入驻 / artisanDismiss 辞退工匠 / research 工匠研究新配方（U-459：攒研究点升批量折扣档）/ batchCraft 批量制作（U-459：itemId 为 <丹种 heal|cult>|<份数>，按折扣价一次做多份入丹药囊）；beastContract 契约一只生物（U-460：itemId 为物种 id，契约跨世长存、按月协助生产并升级）/ beastRelease 解约；recipeResearch 自研丹方（U-463：itemId 为 <阶位>|<丹效 heal|cult>|<自拟丹名>，判定成功入跨世丹方册）/ recipeCraft 按自研丹方炼丹（itemId 为丹方序号，产出入自研丹库存）/ useCustomPill 服用自研丹（itemId 为库存序号，按丹方丹效结算）；scheduleSet 排本年日程（U-465：itemId 为专注 id 或 off 收起，四选一、跨年须重排）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["claimUnlock", "postAssign", "workshopBuild", "artisanHire", "artisanDismiss", "research", "batchCraft", "beastContract", "beastRelease", "recipeResearch", "recipeCraft", "useCustomPill", "scheduleSet"]),
      itemId: z.string().max(80).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (c.route) return toResponse(state);
      const cg = CRAFT_GUILD;
      const claimed = (c.unlockClaimed ??= []);

      // ---------- U-455 双向解锁领取 ----------
      if (args.kind === "claimUnlock") {
        const id = args.itemId ?? "";
        if (claimed.includes(id)) { hint(state, c.lifeNo, "这档解锁已经领过了——解锁一世领一次，领过的不重发。"); await saveState(ctx, state); return toResponse(state); }
        if (id.startsWith("craft:")) {
          const tier = cg.unlocks.craftTiers.find((t) => `craft:${t.totalUses}` === id);
          if (!tier) { hint(state, c.lifeNo, "没有这一档产出解锁——解锁表上查无此项。"); await saveState(ctx, state); return toResponse(state); }
          const total = craftTotalUses(c);
          if (total < tier.totalUses) { hint(state, c.lifeNo, `产出未达标：四门副职累计实操 ${total}/${tier.totalUses} 次——副职产出与修炼进度互相解锁，产出先行、修炼随后。`); await saveState(ctx, state); return toResponse(state); }
          claimed.push(id);
          pushLog(state, c.lifeNo, "craft_level", `🔓 双向解锁（产出 → 修炼）：${tier.label}——自此修炼收益 +${tier.cultPct}%（挂在既有修炼结算链上，与副职联动分开记账）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (id.startsWith("realm:")) {
          const out = cg.unlocks.realmOutputs.find((o) => `realm:${o.outputId}` === id);
          if (!out) { hint(state, c.lifeNo, "没有这一项境界解锁——解锁表上查无此项。"); await saveState(ctx, state); return toResponse(state); }
          if (c.realmIdx < out.realmIdx) { hint(state, c.lifeNo, `境界未到：此项解锁要等修到更高境界（当前境界序号 ${c.realmIdx}、需 ${out.realmIdx}）——修炼境界提升解锁新的副职产出，是双向解锁的另一向。`); await saveState(ctx, state); return toResponse(state); }
          claimed.push(id);
          pushLog(state, c.lifeNo, "craft_level", `🔓 双向解锁（境界 → 产出）：${out.label}——新产出已在副职行会面板开放。`);
          await saveState(ctx, state); return toResponse(state);
        }
        hint(state, c.lifeNo, "解锁 id 不在表上——从副职行会面板的解锁清单里选。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-458 生产职位指派 ----------
      if (args.kind === "postAssign") {
        const [postId = "", who = ""] = (args.itemId ?? "").split("|");
        const post = guildPostById(postId);
        if (!post) { hint(state, c.lifeNo, "没有这个生产职位——职位只有仙田/丹房/器坊/矿场四席。"); await saveState(ctx, state); return toResponse(state); }
        c.postAssign = c.postAssign ?? {};
        if (!who) {
          delete c.postAssign[postId];
          pushLog(state, c.lifeNo, "craft_ok", `🏭 职位分工：「${post.name}」撤岗——没人上岗就没有产出，也不用付工钱（玩家只做分配，产出按月结）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (who !== "hire") {
          const d = (c.disciples ?? []).find((x) => x.id === who);
          if (!d) { hint(state, c.lifeNo, "指派的人手不在弟子名册里——只能派在册弟子，或雇一名雇工。"); await saveState(ctx, state); return toResponse(state); }
          const busy = Object.entries(c.postAssign).find(([pid, w]) => w === who && pid !== postId);
          if (busy) { hint(state, c.lifeNo, `${d.name}已在「${guildPostById(busy[0])?.name ?? busy[0]}」上岗——一人只守一席，先撤那边的岗再调人。`); await saveState(ctx, state); return toResponse(state); }
        }
        c.postAssign[postId] = who;
        const whoName = who === "hire" ? `雇工（Lv${cg.hireLevel}）` : (c.disciples ?? []).find((x) => x.id === who)?.name ?? who;
        pushLog(state, c.lifeNo, "craft_ok", `🏭 职位分工：「${post.name}」由${whoName}上岗——工钱 ${post.wagePerMonth} 灵石/月，产量按人手等级查表（基础 ${post.yieldPerMonth} + 每级 ${post.yieldPerLevel}）/月，月产封顶 ${cg.monthlyYieldCap} 灵石；产出与工钱都在月结里对账，你只做分配、不必亲手操作。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-459 作坊 ----------
      if (args.kind === "workshopBuild") {
        if (c.workshopBuilt) { hint(state, c.lifeNo, "洞府里已经有一间副职作坊了——一间作坊够用，不必重复建。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cg.workshop.buildCost) { hint(state, c.lifeNo, `建作坊要 ${cg.workshop.buildCost} 灵石，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cg.workshop.buildCost;
        c.workshopBuilt = true;
        pushLog(state, c.lifeNo, "shop", `🔨 副职作坊：在听涛洞府辟出一间作坊（建坊 ${cg.workshop.buildCost} 灵石）——邀工匠入驻后可研究新配方、可批量制作（单份成本随研究点打折，折扣封顶 ${Math.max(...cg.workshop.discountTiers.map((t) => t.discountPct))}%）。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "artisanHire") {
        if (!c.workshopBuilt) { hint(state, c.lifeNo, "工匠得先有作坊才肯来——先在洞府建一间副职作坊。"); await saveState(ctx, state); return toResponse(state); }
        if (c.workshopArtisan) { hint(state, c.lifeNo, "作坊里已有工匠在驻——一位工匠守一间作坊，先辞退再换人也还是这一位（本批不做多工匠）。"); await saveState(ctx, state); return toResponse(state); }
        c.workshopArtisan = true;
        pushLog(state, c.lifeNo, "shop", `🔨 工匠入驻：一位老工匠搬进了作坊（月俸 ${cg.workshop.artisanWagePerMonth} 灵石，月结里扣付）——自此可点「研究」攒研究点升批量折扣档，也可批量制作丹药。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "artisanDismiss") {
        if (!c.workshopArtisan) { hint(state, c.lifeNo, "作坊里眼下没有工匠在驻，无人可辞。"); await saveState(ctx, state); return toResponse(state); }
        c.workshopArtisan = false;
        pushLog(state, c.lifeNo, "shop", "🔨 工匠辞退：工匠收拾工具离开了作坊——月俸停付，研究与批量制作随之停摆（作坊本身保留、研究点不清零）。");
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "research") {
        if (!c.workshopBuilt || !c.workshopArtisan) { hint(state, c.lifeNo, "研究要作坊里有工匠在驻——先建作坊、邀工匠，再谈研究新配方。"); await saveState(ctx, state); return toResponse(state); }
        const research = c.workshopResearch ?? 0;
        if (research >= cg.workshop.researchMax) { hint(state, c.lifeNo, `研究点已攒满 ${cg.workshop.researchMax} 点——工匠的手艺到了顶，批量折扣已是最高档。`); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < 2 && research >= 2 && !claimed.includes("realm:research2")) { hint(state, c.lifeNo, "研究二阶未解锁：研究点冲 2 点以上要先领取「境界 → 产出」解锁（金丹解锁作坊研究二阶，见解锁清单）。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cg.workshop.researchCostStones) { hint(state, c.lifeNo, `一轮研究要 ${cg.workshop.researchCostStones} 灵石打点材料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cg.workshop.researchCostStones;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "workshop-research", c.totalMonths * 10 + research));
        const dice = rng.int(1, 150);
        const bonus = craftLevelFor(c, "forge") * 5 + craftLevelFor(c, "alchemy") * 5;
        const success = dice + bonus >= cg.workshop.researchDc;
        if (success) {
          c.workshopResearch = research + 1;
          const disc = workshopDiscountOf(c.workshopResearch);
          pushLog(state, c.lifeNo, "craft_ok", `🔬 作坊研究：工匠埋首一轮（掷 ${dice} + 副职等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cg.workshop.researchDc}，成）——研究点 ${research} → ${c.workshopResearch}，批量折扣现为 ${disc.discountPct}%（研究越深、单份成本越低，折扣封顶防批量碾压单炼）。`);
        } else {
          pushLog(state, c.lifeNo, "craft_fail", `🔬 作坊研究：工匠这一轮没研出名堂（掷 ${dice} + 副职等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cg.workshop.researchDc}，败）——${cg.workshop.researchCostStones} 灵石的材料打了水漂，研究点不变。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "batchCraft") {
        if (!c.workshopBuilt || !c.workshopArtisan) { hint(state, c.lifeNo, "批量制作要作坊里有工匠在驻——先建作坊、邀工匠。"); await saveState(ctx, state); return toResponse(state); }
        const [pill = "", countRaw = "1"] = (args.itemId ?? "").split("|");
        const kindDef = cg.workshop.batchKinds.find((b) => b.pill === pill);
        const count = Math.max(1, Math.min(cg.workshop.batchMax, Math.floor(Number(countRaw) || 1)));
        if (!kindDef) { hint(state, c.lifeNo, "作坊批量只做回春丹与修为丹两样——丹种不在批量清单里。"); await saveState(ctx, state); return toResponse(state); }
        const disc = workshopDiscountOf(c.workshopResearch ?? 0);
        const unit = Math.max(1, Math.floor(kindDef.costStones * (100 - disc.discountPct) / 100));
        const total = unit * count;
        if (c.stones < total) { hint(state, c.lifeNo, `批量 ${count} 份「${kindDef.name}」要 ${total} 灵石（单份 ${unit}、已按研究折扣 ${disc.discountPct}% 算），你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= total;
        if (kindDef.pill === "heal") c.pills.heal += count; else c.pills.cult += count;
        c.craftUses = c.craftUses ?? {};
        c.craftUses.alchemy = (c.craftUses.alchemy ?? 0) + 1;
        c.triStrain = Math.min(cg.triLine.strainCap, (c.triStrain ?? 0) + cg.triLine.strainPerCraft);
        pushLog(state, c.lifeNo, "craft_ok", `🔨 批量制作：工匠开炉连作 ${count} 份「${kindDef.name}」入丹药囊（单份 ${unit} 灵石、研究折扣 ${disc.discountPct}%，共 ${total} 灵石）——一次做多份、单份更便宜，这正是作坊与工匠的用处；炼丹实操 +1、三线劳损 +${cg.triLine.strainPerCraft}。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-460 契约生物 ----------
      if (args.kind === "beastContract") {
        if (state.contractBeast) { hint(state, c.lifeNo, "你已有一只契约生物在侧——一人一契，先解约再换新契。"); await saveState(ctx, state); return toResponse(state); }
        const sp = beastSpeciesById(args.itemId ?? "");
        if (!sp) { hint(state, c.lifeNo, "契约名册上没有这种生物——可契约的只有灵鹤/寻宝鼠/青牛。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cg.beast.contractCost) { hint(state, c.lifeNo, `立契要 ${cg.beast.contractCost} 灵石（契约金），你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cg.beast.contractCost;
        state.contractBeast = { speciesId: sp.id, level: 1, assists: 0, dockedLife: c.lifeNo };
        pushLog(state, c.lifeNo, "craft_ok", `🐾 契约生物：你以 ${cg.beast.contractCost} 灵石与「${sp.name}」立契——${sp.desc}它按月协助${sp.kindLabel}（产出 = 等级 × ${cg.beast.assistYieldPerLevel} 灵石/月、月结对账），协助每满 ${cg.beast.levelEveryAssists} 次升一级（上限 Lv${cg.beast.maxLevel}）；契约跨世长存，等级每世按保留一半折算。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "beastRelease") {
        if (!state.contractBeast) { hint(state, c.lifeNo, "眼下没有契约生物在侧，无约可解。"); await saveState(ctx, state); return toResponse(state); }
        const sp = beastSpeciesById(state.contractBeast.speciesId);
        state.contractBeast = null;
        pushLog(state, c.lifeNo, "craft_ok", `🐾 解约：你与「${sp?.name ?? "灵兽"}」解了契约，放它归山——协助产出自此停摆，往后再契约须从 Lv1 重新攒协助。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-463 自研丹方 ----------
      if (args.kind === "recipeResearch") {
        const [tierRaw = "1", kind = "", ...nameParts] = (args.itemId ?? "").split("|");
        const tier = recipeTierOf(Math.floor(Number(tierRaw) || 1));
        if (!tier) { hint(state, c.lifeNo, "自研丹方只有配置表上的阶位——阶位不在表上。"); await saveState(ctx, state); return toResponse(state); }
        if (c.realmIdx < tier.minRealmIdx) { hint(state, c.lifeNo, `境界未到：${tier.tier} 阶自研丹方要境界序号 ≥ ${tier.minRealmIdx}（境界 → 产出解锁，见解锁清单），当前 ${c.realmIdx}。`); await saveState(ctx, state); return toResponse(state); }
        const kindDef = tier.kinds.find((k) => k.kind === kind);
        if (!kindDef) { hint(state, c.lifeNo, "丹效只有回春（疗伤）与培元（修为）两条既有通道——自研丹方不许造出表外丹效（防超模）。"); await saveState(ctx, state); return toResponse(state); }
        if (c.stones < cg.recipes.costStones) { hint(state, c.lifeNo, `自研一炉要 ${cg.recipes.costStones} 灵石的材料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cg.recipes.costStones;
        const nameWanted = nameParts.join("|").trim().slice(0, 12);
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, "recipe-research", c.totalMonths * 10 + (state.customRecipes?.length ?? 0)));
        const dice = rng.int(1, 150);
        const bonus = craftLevelFor(c, "alchemy") * 8;
        const success = dice + bonus >= cg.recipes.dc;
        if (!success) {
          pushLog(state, c.lifeNo, "craft_fail", `🧪 自研丹方：${tier.tier} 阶试研（掷 ${dice} + 炼丹等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cg.recipes.dc}，败）——材料报废、灵石不退，丹方册未添新页。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const autoName = `${cg.recipes.nameParts[rng.int(0, cg.recipes.nameParts.length - 1)]}${kindDef.kind === "heal" ? "回春" : "培元"}丹`;
        const name = nameWanted || autoName;
        state.customRecipes = state.customRecipes ?? [];
        state.customRecipes.push({ name, tier: tier.tier, kind: kindDef.kind, amount: kindDef.amount });
        pushLog(state, c.lifeNo, "craft_level", `🧪 自研丹方：${tier.tier} 阶试研（掷 ${dice} + 炼丹等级加成 ${bonus} = ${dice + bonus} vs 难度 ${cg.recipes.dc}，成）——你亲手研出丹方「${name}」（${kindDef.kind === "heal" ? `疗伤 +${kindDef.amount} 气血` : `修为 +${kindDef.amount}`}，丹效按投入阶位查表、不出既有丹效通道），已录入个人丹方册：跨世保留、轮回不失传。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "recipeCraft") {
        const idx = Math.floor(Number(args.itemId ?? "-1"));
        const recipe = (state.customRecipes ?? [])[idx];
        if (!recipe) { hint(state, c.lifeNo, "丹方册上没有这一页——先自研出丹方，才能按方炼丹。"); await saveState(ctx, state); return toResponse(state); }
        const cost = Math.max(1, Math.floor(cg.recipes.costStones / 2));
        if (c.stones < cost) { hint(state, c.lifeNo, `按方炼一炉要 ${cost} 灵石的材料，你只有 ${c.stones}——灵石不足。`); await saveState(ctx, state); return toResponse(state); }
        c.stones -= cost;
        c.customPills = c.customPills ?? [];
        const held = c.customPills.find((p) => p.name === recipe.name && p.kind === recipe.kind && p.amount === recipe.amount);
        if (held) held.count += 1; else c.customPills.push({ name: recipe.name, kind: recipe.kind, amount: recipe.amount, count: 1 });
        c.craftUses = c.craftUses ?? {};
        c.craftUses.alchemy = (c.craftUses.alchemy ?? 0) + 1;
        c.triStrain = Math.min(cg.triLine.strainCap, (c.triStrain ?? 0) + cg.triLine.strainPerCraft);
        pushLog(state, c.lifeNo, "craft_ok", `🧪 按方炼丹：照丹方「${recipe.name}」炼出一枚自研丹入库存（材料 ${cost} 灵石）——丹效 ${recipe.kind === "heal" ? `疗伤 +${recipe.amount}` : `修为 +${recipe.amount}`}，服用在行会面板的自研丹库存里点。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (args.kind === "useCustomPill") {
        const idx = Math.floor(Number(args.itemId ?? "-1"));
        const held = (c.customPills ?? [])[idx];
        if (!held || held.count <= 0) { hint(state, c.lifeNo, "自研丹库存里没有这一枚——先按丹方炼出丹来再服。"); await saveState(ctx, state); return toResponse(state); }
        held.count -= 1;
        if (held.count <= 0) c.customPills = (c.customPills ?? []).filter((_, i) => i !== idx);
        // 第 52 批 U-480：这枚丹名下的炼灵档位放大丹效（未炼
        // 灵时逐字不变）。
        const refineTier52 = c.pillRefine?.[held.name] ?? 0;
        const amount52 = refineTier52 > 0 ? Math.floor(held.amount * (100 + refineTier52 * CRAFT_PATHS.refine.pillRefinePctPerTier) / 100) : held.amount;
        const refineNote52 = refineTier52 > 0 ? `（炼灵 ${refineTier52} 档：丹效自 ${held.amount} 提至 ${amount52}）` : "";
        if (held.kind === "heal") {
          const before = c.hp;
          c.hp = Math.min(c.maxHp, c.hp + amount52);
          pushLog(state, c.lifeNo, "craft_ok", `💊 服自研丹「${held.name}」：气血 ${before} → ${c.hp}（丹方自带丹效 +${amount52}、封顶当前气血上限）${refineNote52}。`);
        } else {
          applyEffects(state, { cult: amount52 });
          pushLog(state, c.lifeNo, "craft_ok", `💊 服自研丹「${held.name}」：修为 +${amount52}（走既有入账通道、过每世修为上限钳制）${refineNote52}。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-465 日程制 ----------
      if (args.kind === "scheduleSet") {
        const want = args.itemId ?? "";
        const year = Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear);
        if (want === "off") {
          c.scheduleFocus = "";
          c.scheduleYear = year;
          pushLog(state, c.lifeNo, "system", "🗓️ 日程：你撤下了本年的专注——四项营生回到常态，哪样都不偏重（同一段时间只能选其一，不选也是一种选）。");
          await saveState(ctx, state); return toResponse(state);
        }
        const focus = scheduleFocusById(want);
        if (!focus) { hint(state, c.lifeNo, "日程只有四项：修炼功法 / 炼丹炼器 / 游历三界 / 结识道侣——同一段时间只能选其一。"); await saveState(ctx, state); return toResponse(state); }
        c.scheduleFocus = focus.id;
        c.scheduleYear = year;
        pushLog(state, c.lifeNo, "system", `🗓️ 日程：本年专注「${focus.name}」——${focus.desc}时间分配本身就是策略：选了此项，其余三项这一年都没有专注加成；跨年须重排。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
