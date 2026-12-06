// 轮回修仙跑团 — 第 62 批动作：宗门天下（宗门经营 P2 簇）。
// U-139 开宗立派·全套掌门（开宗令/传承点资格 + 山门品阶）、
// U-205 一人小派起步（逐境解锁：筑基收徒/金丹立规/元婴收供
// 奉，筑基后可扩为轻量门派）、U-137 灵山与分堂（版图开辟、
// 月产与维护在 state.settleSectWorldMonths）、U-138 资源平衡
// 与堂主任命（粮仓三账 + 四堂任命，月结同上）、U-143 太吾
// 村式基地经营（认领跨世保留、建设施、门人招入弟子）、
// U-149 自创功法与自创宗门（两门功法组合生成 + 镇派功法）、
// U-167 宗门间关系网络 + U-166 敌友定夺（赠礼/委托/定夺/
// 讨伐）、U-189 宗门站队（圣地/世家二选一）、U-190 四方势
// 力声望（赠礼/助战、对立联动）。数值全在 sect-world.json。
// 本文件唯一新随机是讨伐胜负与基地门人入册资质，均走只读
// 快照种子（世号 + 累计月份锚点），不取 rngSeq、零挤动。

import { defineAction, z } from "@hatch/space-sdk";
import {
  SECT_ESTATE, SECT_WORLD, discipleRealmIdxFor, homesteadFacilityById,
  sectBranchById, sectFactionById, sectPowerById, techById,
} from "./data";
import {
  SAVE_ID, emptySectGranary, emptySectNetwork,
  learnedTechniqueIdsOf, loadState, notePendingEventBlock, ownSectModeOf,
  ownSectPowerOf, pushLog, rosterCapOf, saveState, sectBranchCapOf,
  type GameState,
} from "./state";
import { SeededRng, makeSeed, weighted } from "./rng";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

export const batch62Actions = {

  sectWorld: defineAction({
    description: "宗门天下（第 62 批）：buyToken 购开宗令（U-139）；grandFound 立全套宗门（U-139：金丹 + 开宗令或传承点）；upgradeTier 升山门品阶（U-139）；soloFound 散修立一人小派（U-205）；expandSolo 小派扩为轻量门派（U-205）；setPrecept 小派立规（U-205）；openBranch 开辟灵山/分堂（U-137）；buyFood/buyMaterials 粮仓采购（U-138）；appointPost/dismissPost 堂主任命与撤换（U-138）；claimHomestead/buildHomestead 基地认领与建设（U-143）；homesteadRecruit 基地门人招入弟子（U-143）；createTech 自创功法（U-149）；setSignature 立镇派功法（U-149）；giftFaction/favorFaction 势力赠礼与办委托（U-167）；stanceFaction 敌友定夺（U-166）；raidFaction 讨伐敌对势力（U-166）；chooseCamp 宗门站队（U-189）；powerGift/powerAid 四方声望赠礼与助战（U-190）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum([
        "buyToken", "grandFound", "upgradeTier", "soloFound", "expandSolo", "setPrecept",
        "openBranch", "buyFood", "buyMaterials", "appointPost", "dismissPost",
        "claimHomestead", "buildHomestead", "homesteadRecruit",
        "createTech", "setSignature",
        "giftFaction", "favorFaction", "stanceFaction", "raidFaction", "chooseCamp",
        "powerGift", "powerAid",
      ]),
      name: z.string().max(12).optional(),
      branchId: z.string().max(40).optional(),
      facilityId: z.string().max(40).optional(),
      postId: z.string().max(40).optional(),
      discipleId: z.string().max(40).optional(),
      factionId: z.string().max(40).optional(),
      powerId: z.string().max(40).optional(),
      campId: z.string().max(20).optional(),
      stance: z.enum(["friend", "enemy", "neutral"]).optional(),
      precept: z.enum(["strict", "loose"]).optional(),
      techA: z.string().max(60).optional(),
      techB: z.string().max(60).optional(),
      techId: z.string().max(60).optional(),
      count: z.number().int().min(1).max(50).optional(),
      useLegacy: z.boolean().optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!c.disciples) c.disciples = [];
      if (!c.sectBranches) c.sectBranches = [];
      if (!c.sectGranary) c.sectGranary = emptySectGranary();
      if (!c.sectNetwork) c.sectNetwork = emptySectNetwork();
      if (!c.powerReps) c.powerReps = {};
      if (!c.createdTechs) c.createdTechs = [];
      const W = SECT_WORLD;
      const mode = ownSectModeOf(c);
      const net = c.sectNetwork;

      // ---------- U-139 开宗令与全套开宗 ----------
      if (args.kind === "buyToken") {
        if ((c.foundingToken ?? 0) >= 1) {
          hint(state, c.lifeNo, "🏯 开宗令：你已持有一枚开宗令——一世一令，多持无益。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < W.grand.tokenStones) {
          hint(state, c.lifeNo, `🏯 开宗令：此令由天庭宗门司颁下、坊间代售，需灵石 ${W.grand.tokenStones}，现有 ${c.stones}。也可以不用令：攒够传承点 ${W.grand.tokenLegacyPoints} 点直接兑换开宗资格。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= W.grand.tokenStones;
        c.foundingToken = (c.foundingToken ?? 0) + 1;
        pushLog(state, c.lifeNo, "sect", `🏯 开宗令：灵石 ${W.grand.tokenStones} 交割，一枚镌着宗门司印的开宗令入匣——有了它（或 ${W.grand.tokenLegacyPoints} 点传承点），金丹之后、轻派在手，便可把山门立成全套宗门（U-139）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "grandFound") {
        if (!c.ownSect) {
          hint(state, c.lifeNo, "🏯 开宗立派：全套开宗得先有山门——先在宗门经营里立下轻量门派（U-140），或以一人小派扩派，再来行开宗大典。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (mode === "grand") {
          hint(state, c.lifeNo, `🏯 开宗立派：「${c.ownSect.name}」已是全套宗门（${W.grand.tierNames[(c.ownSect.tier ?? 1) - 1] ?? ""}）——典礼办过一回就够了，往上走的是品阶。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (mode === "solo") {
          hint(state, c.lifeNo, "🏯 开宗立派：一人小派还只是一面旗——先扩为轻量门派（补齐灵石扩派），再行开宗大典。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < W.grand.minRealmIdx) {
          hint(state, c.lifeNo, `🏯 开宗立派：全套宗门得有金丹修为坐镇（需境界序号 ${W.grand.minRealmIdx}，现 ${c.realmIdx}）——掌门镇不住场子，分堂与堂主都无从谈起。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const byLegacy = !!args.useLegacy;
        if (byLegacy) {
          if (c.legacyPoints < W.grand.tokenLegacyPoints) {
            hint(state, c.lifeNo, `🏯 开宗立派：以传承点兑换资格需 ${W.grand.tokenLegacyPoints} 点，现有 ${c.legacyPoints} 点。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.legacyPoints -= W.grand.tokenLegacyPoints;
        } else {
          if ((c.foundingToken ?? 0) < 1) {
            hint(state, c.lifeNo, "🏯 开宗立派：开宗大典得有开宗令——先购一枚开宗令，或改以传承点兑换资格。");
            await saveState(ctx, state); return toResponse(state);
          }
          c.foundingToken -= 1;
        }
        c.ownSect.mode = "grand";
        c.ownSect.tier = 1;
        const sig = c.createdTechs[0];
        if (sig && !c.sectSignature) c.sectSignature = sig.id;
        pushLog(state, c.lifeNo, "sect", `🏯 开宗大典：「${c.ownSect.name}」自今日起是正经的全套宗门了——你即掌门（${byLegacy ? `传承点 −${W.grand.tokenLegacyPoints} 兑换资格` : "开宗令已呈验收讫"}）。山门品阶自「${W.grand.tierNames[0]}」起步：分堂上限随品阶、堂主任命齐备${sig ? `，自创功法「${sig.name}」奉为镇派功法` : ""}，宗门经营自此是核心玩法线（U-139）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "upgradeTier") {
        if (mode !== "grand" || !c.ownSect) {
          hint(state, c.lifeNo, "🏯 山门品阶：品阶是全套宗门的体面——先行开宗大典（U-139）。");
          await saveState(ctx, state); return toResponse(state);
        }
        const tier = c.ownSect.tier ?? 1;
        if (tier >= W.grand.tierNames.length) {
          hint(state, c.lifeNo, `🏯 山门品阶：「${c.ownSect.name}」已是「${W.grand.tierNames[W.grand.tierNames.length - 1]}」——品阶到顶，往后拼的是人和。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = W.grand.tierCostStones[tier] ?? 0;
        const need = W.grand.tierDisciplesNeed[tier] ?? 0;
        if (c.disciples.length < need) {
          hint(state, c.lifeNo, `🏯 山门品阶：升「${W.grand.tierNames[tier]}」需门下至少 ${need} 名弟子（现 ${c.disciples.length}）——品阶是人堆出来的，先广纳门人。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🏯 山门品阶：升「${W.grand.tierNames[tier]}」需修缮扩建灵石 ${cost}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        c.ownSect.tier = tier + 1;
        pushLog(state, c.lifeNo, "sect", `🏯 山门品阶：灵石 ${cost} 拨下大修山门——「${c.ownSect.name}」升为「${W.grand.tierNames[tier]}」（第 ${tier + 1} 阶）：分堂上限 ${sectBranchCapOf(c)} 处、品阶供奉每月 ${(tier + 1) * W.grand.tierTributeStonesPerMonth} 灵石。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-205 一人小派 ----------
      if (args.kind === "soloFound") {
        if (c.ownSect) {
          hint(state, c.lifeNo, `🏯 一人小派：你已立下「${c.ownSect.name}」——一世一山门。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.sectRankId) {
          hint(state, c.lifeNo, "🏯 一人小派：这条线是散修的路——你已拜入宗门，身有门墙，不必再从一面小旗起步（叛出/判门后再说）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < W.solo.foundStones) {
          hint(state, c.lifeNo, `🏯 一人小派：竖旗立派再小也要置办香案牌位，需灵石 ${W.solo.foundStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const name = (args.name ?? "").trim() || W.solo.defaultName;
        c.stones -= W.solo.foundStones;
        c.ownSect = { name, foundedTotalMonths: c.totalMonths, arrears: false, campaigns: 0, lastCampaignTotalMonths: -SECT_ESTATE.ownSect.campaignCooldownMonths, mode: "solo", precept: "" };
        pushLog(state, c.lifeNo, "sect", `🏯 一人小派：你在山道旁竖起一面小旗——「${name}」就此立派（灵石 −${W.solo.foundStones}）。门下只有你一个人，但这条线是逐境长出来的：筑基解锁收徒、金丹解锁立规、元婴解锁收供奉；筑基后补齐灵石可扩为轻量门派，再往上还有 U-139 的全套开宗（U-205）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "expandSolo") {
        if (mode !== "solo" || !c.ownSect) {
          hint(state, c.lifeNo, "🏯 扩派：只有一人小派需要扩派——先以散修身份立一面小旗。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < W.solo.recruitRealmIdx) {
          hint(state, c.lifeNo, "🏯 扩派：扩派与收徒同门槛——筑基之后，门派才撑得起轻量经营的摊子。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < W.solo.expandStones) {
          hint(state, c.lifeNo, `🏯 扩派：把小旗换成正经山门需补齐灵石 ${W.solo.expandStones}（连同立旗共 ${W.solo.foundStones + W.solo.expandStones}，与 U-140 直接立派同价），现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= W.solo.expandStones;
        c.ownSect.mode = "light";
        pushLog(state, c.lifeNo, "sect", `🏯 扩派：「${c.ownSect.name}」补齐山门规制，升为轻量门派——招募、建设、攻伐与维护都按 U-140 的轻经营走；金丹之后持开宗令，还能再行 U-139 开宗大典立全套宗门。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "setPrecept") {
        if (mode !== "solo" || !c.ownSect) {
          hint(state, c.lifeNo, "🏯 立规：立规是一人小派逐境解锁的一节——先立小派、修到金丹再说。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < W.solo.preceptRealmIdx) {
          hint(state, c.lifeNo, "🏯 立规：门规要等金丹才立——境界不到，规矩立了也没人服。");
          await saveState(ctx, state); return toResponse(state);
        }
        const p = args.precept;
        if (!p) { await saveState(ctx, state); return toResponse(state); }
        c.ownSect.precept = p;
        pushLog(state, c.lifeNo, "sect", p === "strict"
          ? `🏯 立规：「${c.ownSect.name}」立下严规——门下弟子修行额外催长（月结按配置落账），规矩森严、只问进益。`
          : `🏯 立规：「${c.ownSect.name}」立下宽规——门中不催不逼，弟子自在修行（无额外催长，胜在安稳）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-137 灵山与分堂 ----------
      if (args.kind === "openBranch") {
        const def = args.branchId ? sectBranchById(args.branchId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏯 开辟分堂：没有这一处——可开的分堂都在宗门天下里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.ownSect) {
          hint(state, c.lifeNo, "🏯 开辟分堂：分堂是自家门派的版图——先立下自己的门派。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.sectBranches.some((b) => b.id === def.id)) {
          hint(state, c.lifeNo, `🏯 开辟分堂：「${def.name}」已经开过了——同一处版图不重复开辟。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cap = sectBranchCapOf(c);
        if (c.sectBranches.length >= cap) {
          hint(state, c.lifeNo, `🏯 开辟分堂：现门派形态最多辖 ${cap} 处分堂（已 ${c.sectBranches.length}）——${mode === "solo" ? "一人小派未扩派前辖不了分堂，先扩派" : mode === "light" ? "轻量门派只辖一处，升全套宗门品阶可扩" : "升山门品阶可扩"}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < def.costStones) {
          hint(state, c.lifeNo, `🏯 开辟分堂：「${def.name}」开辟需灵石 ${def.costStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= def.costStones;
        c.sectBranches.push({ id: def.id, openedTotalMonths: c.totalMonths });
        pushLog(state, c.lifeNo, "sect", `🏯 版图开辟：「${def.name}」自今日起归「${c.ownSect.name}」辖制（开辟 −${def.costStones} 灵石）——每月维护 ${def.upkeepPerMonth} 灵石，产出${[def.yieldStonesPerMonth > 0 ? `灵石 ${def.yieldStonesPerMonth}` : "", def.yieldFoodPerMonth > 0 ? `粮草 ${def.yieldFoodPerMonth}` : "", def.yieldMaterialsPerMonth > 0 ? `材料 ${def.yieldMaterialsPerMonth}` : "", (def.yieldContribPerMonth ?? 0) > 0 ? `贡献 ${def.yieldContribPerMonth}` : ""].filter(Boolean).join("、")}，月结入账（U-137；产出封顶在此表内，不做无上限挂机）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-138 粮仓采购与堂主任命 ----------
      if (args.kind === "buyFood" || args.kind === "buyMaterials") {
        if (!c.ownSect) {
          hint(state, c.lifeNo, "🌾 粮仓采购：粮仓是自家门派的仓廪——先立下自己的门派。");
          await saveState(ctx, state); return toResponse(state);
        }
        const n = Math.min(args.count ?? 10, W.granary.buyCapPerAction);
        const isFood = args.kind === "buyFood";
        const price = isFood ? W.granary.buyFoodStones : W.granary.buyMaterialsStones;
        const cost = n * price;
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🌾 粮仓采购：${isFood ? "粮草" : "材料"} ${n} 份需灵石 ${cost}（每份 ${price}），现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        if (isFood) c.sectGranary.food += n; else c.sectGranary.materials += n;
        pushLog(state, c.lifeNo, "sect", `🌾 粮仓采购：${isFood ? "粮草" : "炼制材料"} ${n} 份入库（灵石 −${cost}）——仓里现有粮草 ${c.sectGranary.food}、材料 ${c.sectGranary.materials}。门中消耗按月结：弟子口粮每人每月 ${W.granary.foodPerDisciplePerMonth}、材料基础每月 ${W.granary.materialsBasePerMonth} 起（U-138）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "appointPost" || args.kind === "dismissPost") {
        const post = W.granary.posts.find((p) => p.id === args.postId);
        if (!post) {
          hint(state, c.lifeNo, "🏯 堂主任命：没有这一堂——四堂都在宗门天下里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.ownSect) {
          hint(state, c.lifeNo, "🏯 堂主任命：堂主是自家门派的职司——先立下自己的门派。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "dismissPost") {
          const holder = c.sectGranary.posts[post.id];
          delete c.sectGranary.posts[post.id];
          pushLog(state, c.lifeNo, "sect", `🏯 堂主任命：${post.name}之职撤下${holder ? `（原任弟子已卸任）` : ""}——职位空悬，效果自下月起不再结算。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const d = c.disciples.find((x) => x.id === args.discipleId);
        if (!d) {
          hint(state, c.lifeNo, "🏯 堂主任命：名册里没有这位弟子。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (discipleRealmIdxFor(d.cult) < W.granary.postMinDiscipleRealmIdx) {
          hint(state, c.lifeNo, `🏯 堂主任命：堂主得服众——需筑基以上弟子（${d.name}现为弟子境界序号 ${discipleRealmIdxFor(d.cult)}），再栽培些时日。`);
          await saveState(ctx, state); return toResponse(state);
        }
        for (const [pid, did] of Object.entries(c.sectGranary.posts)) {
          if (did === d.id && pid !== post.id) delete c.sectGranary.posts[pid];
        }
        c.sectGranary.posts[post.id] = d.id;
        pushLog(state, c.lifeNo, "sect", `🏯 堂主任命：${d.name}就任${post.name}——${post.effectText}（月结时逐项入账、可审计；一人只任一堂，改任即自动卸前职）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-143 基地经营 ----------
      if (args.kind === "claimHomestead") {
        if (state.homestead?.claimed) {
          hint(state, c.lifeNo, "🏡 基地：你名下已有一处基地——归属跨世保留，换世回来仍是你的（繁荣与门人每世重起）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < W.homestead.claimStones) {
          hint(state, c.lifeNo, `🏡 基地：认领一处村落驻地需灵石 ${W.homestead.claimStones}（置地、立契、刻祠堂名录），现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= W.homestead.claimStones;
        state.homestead = { claimed: true, facilities: state.homestead?.facilities ?? {} };
        pushLog(state, c.lifeNo, "sect", `🏡 基地认领：灵石 ${W.homestead.claimStones} 置下一处村落——地契刻进祠堂名录，这处基地自此归你所有、跨世保留（U-143：归属随存档走，繁荣与门人数值每世重起、不保留数值加成）。建起设施后繁荣逐月回升，村里按繁荣产出灵石、蓄养门人。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "buildHomestead") {
        const def = args.facilityId ? homesteadFacilityById(args.facilityId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏡 基地建设：没有这处设施——可建的都在宗门天下里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!state.homestead?.claimed) {
          hint(state, c.lifeNo, "🏡 基地建设：先认领一处基地，才谈得上建设。");
          await saveState(ctx, state); return toResponse(state);
        }
        if ((state.homestead.facilities[def.id] ?? 0) > 0) {
          hint(state, c.lifeNo, `🏡 基地建设：「${def.name}」已经建好了——设施清单跨世保留，不必重建。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < def.costStones) {
          hint(state, c.lifeNo, `🏡 基地建设：「${def.name}」需灵石 ${def.costStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= def.costStones;
        state.homestead.facilities[def.id] = 1;
        pushLog(state, c.lifeNo, "sect", `🏡 基地建设：「${def.name}」在村里落成（灵石 −${def.costStones}）——繁荣上限 +${def.prosperity}、每月营生 +${def.yieldStonesPerMonth} 灵石（按繁荣达成比例月结）。这处设施刻进地契，跨世保留。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "homesteadRecruit") {
        const life = c.homesteadLife ?? { prosperity: 0, retainers: 0, retainerCarry: 0 };
        if (!state.homestead?.claimed || (life.retainers ?? 0) < 1) {
          hint(state, c.lifeNo, "🏡 门人入册：基地里还没有蓄养成的门人——先经营基地、攒繁荣蓄门人。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.ownSect) {
          hint(state, c.lifeNo, "🏡 门人入册：门人入的是自家门派的名册——先立下自己的门派（一人小派需筑基后才能收徒）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (mode === "solo" && c.realmIdx < W.solo.recruitRealmIdx) {
          hint(state, c.lifeNo, "🏡 门人入册：一人小派收徒要等筑基（U-205 逐境解锁）。");
          await saveState(ctx, state); return toResponse(state);
        }
        // 名册上限与 U-135 招募同口径（基础 + 人才线）。
        if (c.disciples.length >= rosterCapOf(c)) {
          hint(state, c.lifeNo, "🏡 门人入册：门派名册已满——门人先在村里候着。");
          await saveState(ctx, state); return toResponse(state);
        }
        const cfg = SECT_ESTATE.disciples;
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `homestead:recruit:${c.totalMonths}:${life.retainers}`, 0));
        const name = `${rng.item(cfg.surnames)}${rng.item(cfg.givenNames)}`;
        const aptitude = weighted(rng, cfg.aptitudes.map((a) => ({ value: a, commonality: a.weight })));
        const specialty = rng.item(cfg.specialties) ?? cfg.specialties[0]!;
        const lifespanYears = rng.int(cfg.lifespanMinYears, cfg.lifespanMaxYears);
        c.disciples.push({
          id: `d-hs-${c.totalMonths}-${life.retainers}`, name, aptitudeId: aptitude.id, specialty,
          direction: "cultivate", cult: 0, ageMonths: 16 * 12, lifespanYears, yieldCarry: 0,
        });
        life.retainers -= 1;
        c.homesteadLife = life;
        pushLog(state, c.lifeNo, "sect", `🏡 门人入册：基地里蓄养的门人${name}正式拜入「${c.ownSect.name}」名册——资质「${aptitude.name}」、特长${specialty}。基地养人、宗门用人，两条线在此接上（U-143 × U-135；生成走只读快照种子，不挤全局随机序）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-149 自创功法与镇派 ----------
      if (args.kind === "createTech") {
        if (c.realmIdx < W.createTech.minRealmIdx) {
          hint(state, c.lifeNo, "🏯 自创功法：自创功法要金丹后的融会贯通——境界未到，拼不出新法门。");
          await saveState(ctx, state); return toResponse(state);
        }
        const a = args.techA ? techById(args.techA) : undefined;
        const b = args.techB ? techById(args.techB) : undefined;
        const learned = new Set(learnedTechniqueIdsOf(c));
        if (!a || !b || a.id === b.id || !learned.has(a.id) || !learned.has(b.id)) {
          hint(state, c.lifeNo, "🏯 自创功法：选两门已学的不同功法来熔铸——没学过的法门，拼不出东西。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < W.createTech.costStones) {
          hint(state, c.lifeNo, `🏯 自创功法：闭关熔铸要耗材，需灵石 ${W.createTech.costStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // 威能 = 两门功法成色（修炼加成 bonusPct + 层数 ×2）
        // 均值上浮、封顶——组合有限、不无限叠（U-149 风险口径）。
        const might = (t: typeof a) => t.bonusPct + (t.layers ?? 0) * 2;
        const power = Math.min(W.createTech.powerCap, Math.round((might(a) + might(b)) / 2 * W.createTech.powerAvgPct / 100));
        const name = `${a.name.slice(0, 1)}${b.name.slice(0, 1)}归元诀`;
        // 组合 id 只由功法对（无序）决定：同组合重复熔铸靠它
        // 拦下——带计数序号会让每个 id 都唯一、去重失效（第
        // 62 批自测抓修）。
        const pair = [a.id, b.id].sort();
        const id = `created-${pair[0]}-${pair[1]}`;
        if (c.createdTechs.some((t) => t.id === id)) {
          hint(state, c.lifeNo, `🏯 自创功法：这一组合已经熔铸出「${name}」了——换两门功法再试（组合有限、不无限叠）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= W.createTech.costStones;
        c.createdTechs.push({ id, name, power, basedOn: [a.id, b.id] });
        const gain = power * W.createTech.cultGainPerPower;
        c.cultivation += gain; c.totalCultivation += gain;
        pushLog(state, c.lifeNo, "sect", `🏯 自创功法：你把「${a.name}」与「${b.name}」熔铸一炉——新法门「${name}」成诀（威能 ${power}，取两门均值上浮后封顶 ${W.createTech.powerCap}）。融会贯通之际修为大涨 +${gain}。这门功法只属于你：立为全套宗门的镇派功法后，门下弟子每月受其传功进益（U-149）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      if (args.kind === "setSignature") {
        const t = c.createdTechs.find((x) => x.id === args.techId);
        if (!t) {
          hint(state, c.lifeNo, "🏯 镇派功法：先自创一门功法，才有镇派之宝可立。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (mode !== "grand") {
          hint(state, c.lifeNo, "🏯 镇派功法：镇派功法是全套宗门的体面——先行 U-139 开宗大典。");
          await saveState(ctx, state); return toResponse(state);
        }
        c.sectSignature = t.id;
        pushLog(state, c.lifeNo, "sect", `🏯 镇派功法：「${t.name}」刻上山门碑——自此为「${c.ownSect!.name}」镇派功法，门下弟子每月受传功进益（按威能 ${t.power} 折算、月结落账）。以自创功法立宗，这就是 U-149 说的自创宗门。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-167/U-166 势力网络 ----------
      if (args.kind === "giftFaction" || args.kind === "favorFaction" || args.kind === "stanceFaction" || args.kind === "raidFaction") {
        const f = args.factionId ? sectFactionById(args.factionId) : undefined;
        if (!f) {
          hint(state, c.lifeNo, "🤝 外交：没有这一家势力——二十家都在宗门天下里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        const rel = net.relations[f.id] ?? 0;
        if (args.kind === "giftFaction") {
          const last = net.lastGift[f.id] ?? -W.network.giftCooldownMonths;
          if (c.totalMonths - last < W.network.giftCooldownMonths) {
            hint(state, c.lifeNo, `🤝 赠礼：${f.name}那边刚收过你的礼——送礼太勤反而不值钱，隔 ${W.network.giftCooldownMonths} 个月再送（还差 ${W.network.giftCooldownMonths - (c.totalMonths - last)} 个月）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (c.stones < W.network.giftStones) {
            hint(state, c.lifeNo, `🤝 赠礼：一份拿得出手的礼要灵石 ${W.network.giftStones}，现有 ${c.stones}。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= W.network.giftStones;
          net.lastGift[f.id] = c.totalMonths;
          net.relations[f.id] = Math.min(100, rel + W.network.giftRelation);
          pushLog(state, c.lifeNo, "sect", `🤝 赠礼：厚礼送进${f.name}（灵石 −${W.network.giftStones}）——关系 ${rel} → ${net.relations[f.id]}。礼尚往来，关系到了档位才谈得上定夺敌友（U-167）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "favorFaction") {
          if (c.stones < f.favorCostStones) {
            hint(state, c.lifeNo, `🤝 办委托：${f.name}托的事要垫灵石 ${f.favorCostStones} 才办得成，现有 ${c.stones}。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.stones -= f.favorCostStones;
          net.relations[f.id] = Math.min(100, rel + W.network.favorRelation);
          pushLog(state, c.lifeNo, "sect", `🤝 办委托：你替${f.name}办成了一桩托付（垫付灵石 −${f.favorCostStones}）——关系 ${rel} → ${net.relations[f.id]}。定夺为友的门槛是关系 ${W.network.friendNeedRelation}，且得办成过事才作数（U-166）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "stanceFaction") {
          const s = args.stance;
          if (!s) { await saveState(ctx, state); return toResponse(state); }
          if (s === "friend") {
            if (net.camp && f.camp && f.camp !== net.camp) {
              hint(state, c.lifeNo, `🤝 定夺敌友：你已站队${net.camp === "holy" ? "圣地一脉" : "世家一脉"}——${f.name}是对立阵营的人，本世做不成友方（U-189 站队代价）。`);
              await saveState(ctx, state); return toResponse(state);
            }
            if (rel < W.network.friendNeedRelation) {
              hint(state, c.lifeNo, `🤝 定夺敌友：与${f.name}定友，关系先得到 ${W.network.friendNeedRelation}（现 ${rel}）——赠礼与办委托都能涨关系。`);
              await saveState(ctx, state); return toResponse(state);
            }
            net.stances[f.id] = "friend";
            pushLog(state, c.lifeNo, "sect", `🤝 定夺敌友：与${f.name}歃血定友——自此每月按约回馈（${f.benefitKind === "stones" ? `灵石 ${f.benefitPerMonth}` : f.benefitKind === "contrib" ? `贡献 ${f.benefitPerMonth}` : `宗门声望 ${f.benefitPerMonth}`}/月，月结入账）。这一定夺写进了存档（U-166）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (s === "enemy") {
            net.stances[f.id] = "enemy";
            net.relations[f.id] = Math.min(rel, W.network.enemyRelationCap);
            pushLog(state, c.lifeNo, "sect", `🤝 定夺敌友：${f.name}被你列入敌册——关系压至 ${net.relations[f.id]}，其任务回馈自此断绝；代价对等：你可以率门下讨伐它夺利（冷却 ${W.network.raidCooldownMonths} 个月），它也成了本世的仇敌来源（U-166）。`);
            await saveState(ctx, state); return toResponse(state);
          }
          delete net.stances[f.id];
          pushLog(state, c.lifeNo, "sect", `🤝 定夺敌友：与${f.name}的定夺撤回中立——回馈与讨伐都停，关系 ${net.relations[f.id] ?? 0} 不变，往后重新经营。`);
          await saveState(ctx, state); return toResponse(state);
        }
        // raidFaction
        if (net.stances[f.id] !== "enemy") {
          hint(state, c.lifeNo, `⚔️ 讨伐：${f.name}不在敌册上——先定夺为敌，再谈讨伐（无故兴兵不在此列）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.ownSect || !c.disciples.length) {
          hint(state, c.lifeNo, "⚔️ 讨伐：讨伐要率门下出征——先立派、再有弟子可用。");
          await saveState(ctx, state); return toResponse(state);
        }
        const last = net.lastRaid[f.id] ?? -W.network.raidCooldownMonths;
        if (c.totalMonths - last < W.network.raidCooldownMonths) {
          hint(state, c.lifeNo, `⚔️ 讨伐：上一场讨伐的伤损还没养好——还差 ${W.network.raidCooldownMonths - (c.totalMonths - last)} 个月。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const power = ownSectPowerOf(c);
        const winPct = Math.max(10, Math.min(90, W.network.raidBasePct + Math.floor(power / W.network.raidPowerDivisor)));
        const rng = new SeededRng(makeSeed(SAVE_ID, c.lifeNo, `network:raid:${f.id}:${c.totalMonths}`, 0));
        const win = rng.int(1, 100) <= winPct;
        net.lastRaid[f.id] = c.totalMonths;
        net.relations[f.id] = Math.max(-100, (net.relations[f.id] ?? 0) - 10);
        if (win) {
          c.stones += f.raidRewardStones;
          pushLog(state, c.lifeNo, "sect", `⚔️ 讨伐：你率「${c.ownSect.name}」门下讨伐${f.name}（门下战力 ${power}、胜算约 ${winPct}%）——旗开得胜，缴获灵石 +${f.raidRewardStones}！仇是越结越深了（关系再 −10，胜负走只读快照种子）。`);
        } else {
          const loss = Math.min(c.stones, W.network.raidLoseStones);
          c.stones -= loss;
          pushLog(state, c.lifeNo, "sect", `⚔️ 讨伐：讨伐${f.name}失利（胜算约 ${winPct}%）——抚恤损耗灵石 −${loss}，弟子修为不损。养精蓄锐，${W.network.raidCooldownMonths} 个月后再战。`);
        }
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-189 站队 ----------
      if (args.kind === "chooseCamp") {
        const camp = W.camps.defs.find((d) => d.id === args.campId);
        if (!camp) {
          hint(state, c.lifeNo, "🏯 站队：只有圣地与世家两队可站。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (net.camp) {
          hint(state, c.lifeNo, `🏯 站队：你本世已站了${net.camp === "holy" ? "圣地一脉" : "世家一脉"}——站队是一世一次的投名状，换世再议。`);
          await saveState(ctx, state); return toResponse(state);
        }
        net.camp = camp.id;
        const lines: string[] = [];
        for (const f of W.network.factions) {
          if (!f.camp) continue;
          if (f.camp === camp.id) {
            net.relations[f.id] = Math.min(100, (net.relations[f.id] ?? 0) + W.camps.allyRelationGain);
            lines.push(`${f.name} +${W.camps.allyRelationGain}`);
          } else {
            net.relations[f.id] = Math.min(W.camps.rivalRelationCap, (net.relations[f.id] ?? 0) + W.camps.rivalRelationLoss);
            if (net.stances[f.id] === "friend") delete net.stances[f.id];
            lines.push(`${f.name} ${W.camps.rivalRelationLoss}`);
          }
        }
        pushLog(state, c.lifeNo, "sect", `🏯 站队：你在圣地与世家的争端里把旗插向了「${camp.name}」——${lines.join("、")}。站队方每月另有站队之利（${camp.id === "holy" ? `宗门声望 +${W.camps.holyPrestigePerMonth}` : `灵石 +${W.camps.familyStonesPerMonth}`}），对立方自此是仇敌来源、不可定友。此事已写入本世编年史（U-189）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-190 四方声望 ----------
      if (args.kind === "powerGift" || args.kind === "powerAid") {
        const p = args.powerId ? sectPowerById(args.powerId) : undefined;
        if (!p) {
          hint(state, c.lifeNo, "🐉 四方声望：驭妖谷/岛/山/台只有四方——照着名单点。");
          await saveState(ctx, state); return toResponse(state);
        }
        const rival = sectPowerById(p.rivalId);
        const isAid = args.kind === "powerAid";
        if (isAid) {
          if (c.realmIdx < W.powers.aidMinRealmIdx) {
            hint(state, c.lifeNo, "🐉 助战：替一方助战得拿得出手的修为——金丹后再来。");
            await saveState(ctx, state); return toResponse(state);
          }
          const last = net.lastAid[p.id] ?? -W.powers.aidCooldownMonths;
          if (c.totalMonths - last < W.powers.aidCooldownMonths) {
            hint(state, c.lifeNo, `🐉 助战：${p.name}那边的战事刚歇——还差 ${W.powers.aidCooldownMonths - (c.totalMonths - last)} 个月再有新的。`);
            await saveState(ctx, state); return toResponse(state);
          }
        }
        const cost = isAid ? W.powers.aidStones : W.powers.giftStones;
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🐉 四方声望：${isAid ? "助战盘缠" : "赠礼"}需灵石 ${cost}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        const repGain = isAid ? W.powers.aidRep : W.powers.giftRep;
        const rivalLoss = isAid ? W.powers.aidRivalLoss : W.powers.giftRivalLoss;
        const before = c.powerReps[p.id] ?? 0;
        c.powerReps[p.id] = Math.min(100, before + repGain);
        if (rival) c.powerReps[rival.id] = Math.max(0, (c.powerReps[rival.id] ?? 0) - rivalLoss);
        if (isAid) net.lastAid[p.id] = c.totalMonths;
        pushLog(state, c.lifeNo, "sect", `🐉 四方声望：你${isAid ? `替${p.name}助战一场` : `给${p.name}送上一份厚礼`}（灵石 −${cost}）——${p.name}声望 ${before} → ${c.powerReps[p.id]}${rival ? `，对立的${rival.name}声望压至 ${c.powerReps[rival.id] ?? 0}` : ""}。四方声望 0–100、档位 25/50/75 逐档解锁供奉（U-190：抬一方必压对立方，账笔笔可查）。`);
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
