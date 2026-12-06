// 轮回修仙跑团 — 第 12 批副职扩展动作（数值全在六张新配置表）：
// - U-483 灵田种植：百草灵田开圃种药（耗种子灵石与一季工夫），
//   灵药按品阶长成，收获入行囊；成熟的灵药可卖给坊市（售价按月
//   行情浮动、恒低于炼成丹药的价）或自用炼丹（过炼丹判定，成则
//   得对应丹药、败则药毁）。
// - U-477 掌天瓶：坊市宝行限量法器（每世一口），灵气自回；耗 1
//   点灵气催熟一块药圃（成熟月份按配置往前推）。
// - U-484 家族收集任务：灵田管事处接取（限期交齐指定灵药），
//   交齐得灵石外快与家族声望；过期回榜、不记过。
// - U-488 副职心得帖：读前辈心得帖涨对应副职熟练度——须过一次
//   d150 领悟判定（成全额、败一半），每帖有刷新冷却，读帖耗一
//   次副职行动；帖学熟练度只进熟练度数值、不计破限次数。
// - U-490 凡人职业打工：本世职业在降生时掷定；每月在凡村/坊市
//   打工一次得工钱，头回打工结识职业 NPC；职业限定事件在事件
//   池一侧（events-base 的 jobId 守卫）。
// - U-491 仙官杂役：入宗后在山门申请低阶仙官（司命/文书/药童）
//   一职，每月办差一次得灵石与仙官声望，连班跨档另有赏格。
// - U-471 任务大厅：坊市大厅接取式任务（副职/斗法/探索三类、
//   有限期），进度由既有行为推进（bumpHallTasks 钩子），回大厅
//   结算领赏；过期记一次未办妥、任务回榜，不罚资源。
// - U-472 采集制作：野外采集灵木/山石，制作自制武器（斗法判定
//   加成走 gatherWeaponBonus）与补给（食用回气血/灵力），形成
//   采集—制作—再采集的最小生存循环。
// 一切拦截（不在场/资源不足/次数已满/冷却未到）都记明示原因的
// 提示日志、状态分毫不动，沿本项目明示口径，绝不静默失败。

import { defineAction, z, type Ctx } from "@hatch/space-sdk";
import {
ATTRITION, CRAFT_LINKS, CRAFT_POSTS, ECONOMY_ASSETS, FORGE, GATHER_CRAFT, HERB_GARDEN, SHOP, SUB_CURRENCIES, TASK_HALL,
craftPostById, familyTaskById, farmLevelDef, gatherRecipeById, hallRewardText, hallTaskById, herbById, herbSellQuote,
locById, mortalJobById, npcById, officialPostById, officialStreakTierFor,
} from "./data";
import { SKILL_CHECKS } from "./checks";
import {
addBrkPill, brkTierForAlchemyLevel, addRelation, advanceActionMonths, applyEffects, bumpCommissions, bumpHallTasks, bumpQuests, bumpTimedEvents,
checkDeath, craftBonusFor, craftLevelFor, craftUsesFor, ensureFamilyHerbBoard, ensureHallBoard, gatherMatCountFor,
herbCountFor, loadState, maybeAdvanceCraftSignin, maybeGrantStipend, chainMultPctOf, noteChainCycle, notePendingEventBlock, pushLog, rngForNext,
rollCheck, saveState, settleBottleAura, spendActionPoints,
type Character, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string): void {
  pushLog(state, lifeNo, "hint", text);
}

/** 通用守卫：无角色/已陨落/待决事件/路线进行中时不受理（待决与
 * 路线口径与 livelihood 一致）。返回 true 表示已拦截并处理完。 */
async function blocked(ctx: Ctx, state: GameState): Promise<boolean> {
  const c = state.character;
  if (!c || c.dead) return true;
  if (notePendingEventBlock(state)) { await saveState(ctx, state); return true; }
  if (c.route) return true;
  return false;
}

export const craft2Actions = {
  // ---------- U-483/U-477/U-484 灵田种植线 ----------
  herbGarden: defineAction({
    description: "灵田种植线（第 12 批）：plant 在百草灵田种下一株灵药（U-483：耗种子灵石与一季工夫，地块上限读配置）；harvest 收获已成熟的地块；sell 在坊市卖出某一味灵药的全部存货（售价按月行情、恒低于丹药价）；refine 自用一株灵药炼丹（过炼丹判定，成得对应丹药、败则药毁，计一回炼丹营生）；buyBottle 在坊市宝行买掌天瓶（U-477：每世限一口）；ripen 耗掌天瓶 1 点灵气催熟一块药圃；famAccept/famClaim 家族收集任务的接取与交齐结算（U-484）。",
    request: z.object({
      kind: z.enum(["plant", "harvest", "sell", "refine", "buyBottle", "ripen", "famAccept", "famClaim"]),
      herbId: z.string().max(40).optional(),
      plotIndex: z.number().int().min(0).max(20).optional(),
      taskId: z.string().max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (await blocked(ctx, state)) return toResponse(state);
      const c = state.character as Character;
      const locName = locById(c.locationId)?.name ?? c.locationId;
      const atFields = c.locationId === "fields";
      const atMarket = c.locationId === "market";

      if (args.kind === "plant") {
        const herb = args.herbId ? herbById(args.herbId) : undefined;
        if (!herb) {
          hint(state, c.lifeNo, "种什么灵药不明——在灵田药圃里选定一味再来。");
        } else if (!atFields) {
          hint(state, c.lifeNo, `种药要去百草灵田的药圃——你现在在${locName}。`);
        } else if (herb.tier >= ECONOMY_ASSETS.farm.highTier && (c.farmLevel ?? 0) < ECONOMY_ASSETS.farm.highTierFarmLevel) {
          // 第 41 批 U-274：高阶灵植须灵田经营等级达标才侍弄得活。
          hint(state, c.lifeNo, `「${herb.name}」是 ${herb.tier} 品灵植，娇贵难养——灵田经营不到 ${ECONOMY_ASSETS.farm.highTierFarmLevel} 级（现 ${c.farmLevel ?? 0} 级），种下去也活不成。先在产业经营区把灵田开垦升级。`);
        } else if ((c.herbPlots ?? []).length >= HERB_GARDEN.maxPlots + (farmLevelDef(c.farmLevel ?? 0)?.extraPlots ?? 0)) {
          hint(state, c.lifeNo, `药圃地块已满（${HERB_GARDEN.maxPlots + (farmLevelDef(c.farmLevel ?? 0)?.extraPlots ?? 0)} 块）——先收获一块成熟的再种新的。`);
        } else if (c.stones < herb.seedCost) {
          hint(state, c.lifeNo, `灵石不足：「${herb.name}」的种子要 ${herb.seedCost} 灵石，你只有 ${c.stones}。`);
        } else if (!spendActionPoints(state, "craft")) {
          // 行动点不足：已记明示原因。
        } else {
          c.stones -= herb.seedCost;
          const matureMonth = c.totalMonths + herb.growMonths;
          c.herbPlots = [...(c.herbPlots ?? []), { herbId: herb.id, plantedMonth: c.totalMonths, matureMonth }];
          pushLog(state, c.lifeNo, "craft_ok", `🌱 灵田种植：在药圃里种下「${herb.name}」（种子 −${herb.seedCost} 灵石），按品阶要长 ${herb.growMonths} 个月才成熟——日子在土里慢慢熬，急不得。`);
          advanceActionMonths(state, "craft");
          checkDeath(state, "种药时寿元耗尽");
        }
      }

      if (args.kind === "harvest") {
        const idx = args.plotIndex ?? -1;
        const plot = (c.herbPlots ?? [])[idx];
        const herb = plot ? herbById(plot.herbId) : undefined;
        if (!plot || !herb) {
          hint(state, c.lifeNo, "这块地块不存在——在药圃里选定一块再来。");
        } else if (!atFields) {
          hint(state, c.lifeNo, `收获要回百草灵田的药圃——你现在在${locName}。`);
        } else if (c.totalMonths < plot.matureMonth) {
          hint(state, c.lifeNo, `「${herb.name}」还没长成：还差 ${plot.matureMonth - c.totalMonths} 个月——${c.skyBottle ? "有掌天瓶在手，可以耗灵气催熟它。" : "或是寻一口掌天瓶催熟它（坊市宝行有售）。"}`);
        } else {
          c.herbPlots = (c.herbPlots ?? []).filter((_, i) => i !== idx);
          // 第 26 批 U-127：道经残卷定向「灵植」在身时，本世
          // 灵植品质提升一档——收获每块地多采配置株数（品质
          // 既高、成株率也高）；无定向时逐字不变。
          const scrollHerb = c.daoBlessing?.target === "herb";
          const yieldBase = herb.yieldCount + (scrollHerb ? ATTRITION.daoScroll.herbYieldBonus : 0);
          // 第 41 批 U-274/U-278：灵田经营等级给收获产量加成，
          // 再乘产业链轮换系数（连营灵田越久系数越低）；未开
          // 垦经营（0 级）时加成为 0、与改前逐字一致。收获即
          // 完成灵田链一个周期（连营 +1、其余链清零）。
          const farmDef = farmLevelDef(c.farmLevel ?? 0);
          const farmMult = chainMultPctOf(c, "farm");
          const farmBonus = farmDef ? Math.floor(yieldBase * farmDef.yieldPct / 100 * farmMult / 100) : 0;
          const yieldNow = yieldBase + farmBonus;
          noteChainCycle(c, "farm");
          c.herbs = { ...(c.herbs ?? {}), [herb.id]: herbCountFor(c, herb.id) + yieldNow };
          pushLog(state, c.lifeNo, "craft_ok", `🌿 收获灵药：「${herb.name}」长足了月份，采下 ${yieldNow} 株入行囊（现有 ${c.herbs[herb.id]} 株）${scrollHerb ? `——道经残卷定的向在草木上：这一世的灵植品质高了一档，每块地多采 ${ATTRITION.daoScroll.herbYieldBonus} 株` : ""}${farmBonus > 0 ? `——灵田经营 ${c.farmLevel} 级的产量加成（+${farmDef!.yieldPct}% × 轮换系数 ${farmMult}%）多采了 ${farmBonus} 株；灵田连营 ${(c.chainStreaks?.farm ?? 0)} 轮，再连着收、加成会被轮换系数压低，去经营别的链一轮即可回满` : ""}——可卖给坊市换灵石，也可自用炼丹（${SHOP[herb.pill].name}的主料）。`);
        }
      }

      if (args.kind === "sell") {
        const herb = args.herbId ? herbById(args.herbId) : undefined;
        const held = herb ? herbCountFor(c, herb.id) : 0;
        if (!herb) {
          hint(state, c.lifeNo, "卖哪味灵药不明——在药圃行囊里选定一味再来。");
        } else if (!atMarket) {
          hint(state, c.lifeNo, `卖灵药要去临渊坊市的药行——你现在在${locName}。`);
        } else if (held <= 0) {
          hint(state, c.lifeNo, `行囊里没有「${herb.name}」可卖——先去灵田种一茬、收一茬。`);
        } else {
          const quote = herbSellQuote(c.totalMonths, herb);
          // 第 26 批 U-127：灵植品质定向在身时，成色高一档、
          // 售价按配置上浮（行情本体不动，只抬这一世的货）。
          const scrollHerb = c.daoBlessing?.target === "herb";
          const quoteNow = scrollHerb ? Math.max(quote + 1, Math.floor(quote * (1 + ATTRITION.daoScroll.herbSellBonusPct / 100))) : quote;
          const gain = quoteNow * held;
          c.herbs = { ...(c.herbs ?? {}), [herb.id]: 0 };
          c.stones += gain;
          pushLog(state, c.lifeNo, "shop", `把 ${held} 株「${herb.name}」卖给坊市药行，本月行情 ${quote} 灵石/株${scrollHerb ? `，你这一世的灵植品质高一档、药行按 ${quoteNow} 灵石/株收` : ""}，入账灵石 +${gain}。药行掌柜说：这药若炼成「${SHOP[herb.pill].name}」能卖 ${SHOP[herb.pill].base}——种田是稳钱，炼丹才是利钱。`);
        }
      }

      if (args.kind === "refine") {
        const herb = args.herbId ? herbById(args.herbId) : undefined;
        if (!herb) {
          hint(state, c.lifeNo, "拿哪味灵药炼丹不明——在药圃行囊里选定一味再来。");
        } else if (herbCountFor(c, herb.id) <= 0) {
          hint(state, c.lifeNo, `行囊里没有「${herb.name}」——先去灵田种一茬、收一茬再来开炉。`);
        } else if (!spendActionPoints(state, "craft")) {
          // 行动点不足：已记明示原因。
        } else {
          c.herbs = { ...(c.herbs ?? {}), [herb.id]: herbCountFor(c, herb.id) - 1 };
          const cfg = SKILL_CHECKS.craft.alchemy;
          const levelBefore = craftLevelFor(c, "alchemy");
          const caveBonus = c.locationId === "cave" ? c.caveLevel * CRAFT_LINKS.caveCraftBonusPerLevel : 0;
          const roll = rollCheck(state, c, cfg.attr, cfg.dc, craftBonusFor(c, "alchemy") + caveBonus, [], "normal", { system: "craft", craftLevel: levelBefore });
          if (roll.success) {
            // 第 25 批 U-116：自炼破境丹按炼丹熟练度等级定品质
            // （等级查配置门槛：中品/上品），入账走品质分账；
            // 其余丹药与改前逐字一致。
            if (herb.pill === "brk") addBrkPill(c, brkTierForAlchemyLevel(levelBefore));
            else c.pills[herb.pill] += 1;
            pushLog(state, c.lifeNo, "craft_ok", `⚗️ 自用炼丹：一株「${herb.name}」入炉（判定明细：${roll.detail.text}）——丹成！「${SHOP[herb.pill].name}」×1 入丹药囊。自产主料炼自家丹，省下了坊市的高价收购。${herb.pill === "brk" ? `这一颗是自家丹炉出的货，成色按炼丹等级（Lv${levelBefore}）记为${brkTierForAlchemyLevel(levelBefore) === "high" ? "上品" : brkTierForAlchemyLevel(levelBefore) === "mid" ? "中品" : "下品"}——大突破时品质越高的破境丹，修正越足。` : ""}`);
          } else {
            pushLog(state, c.lifeNo, "craft_fail", `⚗️ 自用炼丹：一株「${herb.name}」入炉（判定明细：${roll.detail.text}）——火候差了一线，药性散尽，这一株灵药算是交了学费。`);
          }
          // 计一回炼丹营生：熟练度/签到/保底/各板进度与副职行动同口径。
          c.craftUses = { ...(c.craftUses ?? {}), alchemy: craftUsesFor(c, "alchemy") + 1 };
          if (!c.craftFirstMonth) c.craftFirstMonth = {};
          if (typeof c.craftFirstMonth.alchemy !== "number") c.craftFirstMonth.alchemy = c.totalMonths;
          advanceActionMonths(state, "craft");
          if (!c.dead) {
            bumpCommissions(state, "craft", c.locationId);
            bumpTimedEvents(state, "craft", c.locationId);
            bumpQuests(state, "craft", { locationId: c.locationId });
            bumpHallTasks(state, "craft", "alchemy");
            maybeGrantStipend(state);
            maybeAdvanceCraftSignin(state);
          }
          checkDeath(state, "炼丹时寿元耗尽");
        }
      }

      if (args.kind === "buyBottle") {
        const B = HERB_GARDEN.bottle;
        if (!atMarket) {
          hint(state, c.lifeNo, `买掌天瓶要去临渊坊市的宝行——你现在在${locName}。`);
        } else if (c.skyBottle) {
          hint(state, c.lifeNo, "你已经有一口掌天瓶了——宝行掌柜说此瓶每世只售有缘人一口，多买无益。");
        } else if (c.stones < B.price) {
          hint(state, c.lifeNo, `灵石不足：掌天瓶要 ${B.price} 灵石（限量法器），你只有 ${c.stones}。`);
        } else {
          c.stones -= B.price;
          c.skyBottle = true;
          c.bottleAura = B.auraMax;
          c.bottleAuraMonth = c.totalMonths;
          pushLog(state, c.lifeNo, "shop", `🏺 掌天瓶入手：${B.price} 灵石从宝行请回一口青玉小瓶——瓶中灵气充盈（${B.auraMax} 点），耗 1 点可催熟一块药圃 ${B.ripenMonthsPerAura} 个月的长势；灵气每 ${B.auraRegenMonths} 个月自回 1 点。自产炼丹材料的日子，从此不全看坊市脸色。`);
        }
      }

      if (args.kind === "ripen") {
        const idx = args.plotIndex ?? -1;
        const plot = (c.herbPlots ?? [])[idx];
        const herb = plot ? herbById(plot.herbId) : undefined;
        if (!c.skyBottle) {
          hint(state, c.lifeNo, "你还没有掌天瓶——坊市宝行有售（每世限一口），请回来再催熟。");
        } else if (!plot || !herb) {
          hint(state, c.lifeNo, "催熟哪块药圃不明——在药圃里选定一块再来。");
        } else if (c.totalMonths >= plot.matureMonth) {
          hint(state, c.lifeNo, `「${herb.name}」已经成熟了——直接收获即可，不必浪费掌天瓶的灵气。`);
        } else {
          settleBottleAura(c);
          if ((c.bottleAura ?? 0) < 1) {
            hint(state, c.lifeNo, `掌天瓶灵气已空——每 ${HERB_GARDEN.bottle.auraRegenMonths} 个月自回 1 点，攒够了再来催熟。`);
          } else {
            c.bottleAura = (c.bottleAura ?? 0) - 1;
            const before = plot.matureMonth;
            plot.matureMonth = Math.max(plot.plantedMonth, plot.matureMonth - HERB_GARDEN.bottle.ripenMonthsPerAura);
            const ripe = c.totalMonths >= plot.matureMonth;
            pushLog(state, c.lifeNo, "craft_ok", `🏺 掌天瓶催熟：瓶口青气落在「${herb.name}」的地块上，长势凭空窜了 ${before - plot.matureMonth} 个月（灵气余 ${c.bottleAura} 点）${ripe ? "——药香已起，这株灵药熟了，可以收获。" : `——还差 ${plot.matureMonth - c.totalMonths} 个月成熟。`}`);
          }
        }
      }

      if (args.kind === "famAccept" || args.kind === "famClaim") {
        ensureFamilyHerbBoard(state);
        const fh = c.familyHerb;
        if (args.kind === "famAccept") {
          const def = args.taskId ? familyTaskById(args.taskId) : undefined;
          if (!def) {
            hint(state, c.lifeNo, "接哪桩家族任务不明——在灵田的家族任务榜里选定一桩再来。");
          } else if (!atFields) {
            hint(state, c.lifeNo, `接家族收集任务要去百草灵田找族中管事——你现在在${locName}。`);
          } else if (fh.active) {
            hint(state, c.lifeNo, `手头已有一桩家族任务在办（「${familyTaskById(fh.active.taskId)?.title ?? fh.active.taskId}」）——先交了它，或等它过期再接新的。`);
          } else if (!fh.offered.includes(def.id)) {
            hint(state, c.lifeNo, `「${def.title}」眼下不在榜上——榜上是另外几桩，先看看那些。`);
          } else {
            fh.active = { taskId: def.id, deadlineMonth: c.totalMonths + def.deadlineMonths };
            fh.offered = fh.offered.filter((id) => id !== def.id);
            pushLog(state, c.lifeNo, "commission", `🌿 家族收集任务接下：「${def.title}」——${def.desc}限 ${def.deadlineMonths} 个月内交齐「${herbById(def.herbId)?.name ?? def.herbId}」×${def.count}，报酬灵石 +${def.stones}、家族声望 +${def.rep}。`);
          }
        } else {
          const a = fh.active;
          const def = a ? familyTaskById(a.taskId) : undefined;
          if (!a || !def) {
            hint(state, c.lifeNo, "手头没有进行中的家族任务可交——先去灵田管事处接一桩。");
          } else if (!atFields) {
            hint(state, c.lifeNo, `交家族任务要回百草灵田找管事——你现在在${locName}。`);
          } else if (herbCountFor(c, def.herbId) < def.count) {
            hint(state, c.lifeNo, `灵药还不齐：「${def.title}」要「${herbById(def.herbId)?.name ?? def.herbId}」×${def.count}，你行囊里只有 ${herbCountFor(c, def.herbId)} 株——先种够收够再来。`);
          } else {
            c.herbs = { ...(c.herbs ?? {}), [def.herbId]: herbCountFor(c, def.herbId) - def.count };
            c.stones += def.stones;
            c.familyRep = (c.familyRep ?? 0) + def.rep;
            fh.active = null;
            fh.doneIds = [...fh.doneIds, def.id];
            fh.completed += 1;
            ensureFamilyHerbBoard(state);
            pushLog(state, c.lifeNo, "commission", `🌿 家族任务办妥：「${def.title}」——交齐「${herbById(def.herbId)?.name ?? def.herbId}」×${def.count}，管事当场结了外快灵石 +${def.stones}，族里记你声望 +${def.rep}（本世家族声望 ${c.familyRep}）。`);
          }
        }
      }

      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- U-488 副职心得帖 ----------
  craftPost: defineAction({
    description: "副职心得帖（U-488）：读一帖前辈心得——耗一次副职行动，过 d150 领悟判定（配置 craft-posts.json），成功全额涨对应副职熟练度、失败只涨一半；每帖有刷新冷却（月），帖学熟练度只进熟练度数值、不计副职破限次数。",
    request: z.object({ postId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (await blocked(ctx, state)) return toResponse(state);
      const c = state.character as Character;
      const post = craftPostById(args.postId);
      if (!post) {
        hint(state, c.lifeNo, "这帖子不存在——在副职区的心得帖栏里选一帖再来。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const lastRead = c.craftPostReads?.[post.id];
      if (typeof lastRead === "number" && c.totalMonths - lastRead < CRAFT_POSTS.refreshMonths) {
        hint(state, c.lifeNo, `「${post.title}」刚读过不久——前辈的帖子要隔 ${CRAFT_POSTS.refreshMonths} 个月才有新领悟可得，还差 ${CRAFT_POSTS.refreshMonths - (c.totalMonths - lastRead)} 个月。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (!spendActionPoints(state, "craft")) { await saveState(ctx, state); return toResponse(state); }
      const roll = rngForNext(state, "post:comprehend").int(1, CRAFT_POSTS.dieFaces);
      const success = roll >= CRAFT_POSTS.comprehendDc;
      const gained = success ? post.profGain : Math.max(1, Math.floor(post.profGain / 2));
      c.craftBonusProf = { ...(c.craftBonusProf ?? {}), [post.craftKind]: (c.craftBonusProf?.[post.craftKind] ?? 0) + gained };
      const kindLabel = post.craftKind === "alchemy" ? "炼丹" : post.craftKind === "forge" ? "炼器" : post.craftKind === "farm" ? "灵田" : "垂钓";
      pushLog(state, c.lifeNo, success ? "craft_ok" : "craft_fail", `📜 心得帖「${post.title}」：${post.text}（领悟判定 d${CRAFT_POSTS.dieFaces} 掷 ${roll}，需 ≥${CRAFT_POSTS.comprehendDc}——${success ? `心领神会，${kindLabel}熟练度 +${gained}（全额）。` : `只悟到一半，${kindLabel}熟练度 +${gained}（帖学所得只进熟练度，破限还得靠实操次数）。`}`);
      advanceActionMonths(state, "craft");
      // 冷却自读完之月起算：标记落在推进之后（与打工/办差同口径）。
      c.craftPostReads = { ...(c.craftPostReads ?? {}), [post.id]: c.totalMonths };
      checkDeath(state, "读帖时寿元耗尽");
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- U-490 凡人职业打工 ----------
  mortalWork: defineAction({
    description: "凡人职业打工（U-490）：本世职业在降生时掷定（配置 mortal-jobs.json）——每月在凡村/坊市打一次工，得工钱灵石（按职业查表）；头一回打工结识本职业的引荐 NPC 入人际。职业限定事件走事件池的 jobId 守卫。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      void args;
      const state = await loadState(ctx);
      if (await blocked(ctx, state)) return toResponse(state);
      const c = state.character as Character;
      const job = c.mortalJobId ? mortalJobById(c.mortalJobId) : undefined;
      if (!job) {
        hint(state, c.lifeNo, "这一世没有凡人职业可打工——职业在降生时掷定，本世未掷中（旧存档不追溯补掷），下一世自有营生。");
      } else if (c.locationId !== "village" && c.locationId !== "market") {
        hint(state, c.lifeNo, `打工要去凡村或坊市——你现在在${locById(c.locationId)?.name ?? c.locationId}，凡人的活计不在这儿。`);
      } else if (c.jobWorkMonth === c.totalMonths) {
        hint(state, c.lifeNo, `本月已经打过一回工了（${job.name}，工钱 ${job.wage} 灵石）——凡人的活计按月结，下个月再来。`);
      } else if (!spendActionPoints(state, "craft")) {
        // 行动点不足：已记明示原因。
      } else {
        // 第 45 批 U-318：跌落开局之世在站稳脚跟前，打工工
        // 钱按配置翻倍——头一份工钱到手即清标记并留痕。
        const fallMult = c.fallOpen ? SUB_CURRENCIES.fallOpen.wageMult : 1;
        const wage = job.wage * fallMult;
        c.stones += wage;
        const npc = npcById(job.npcId);
        let meetNote = "";
        if (npc && !c.relations.some((r) => r.npcId === npc.id)) {
          addRelation(state, c, npc.id, npc.kind, 10, `因${job.name}的营生结识`);
          meetNote = `这份营生也让你结识了${npc.name}——往后在人际里能寻着${npc.kind === "enemy" ? "这位对头" : "这位"}了。`;
        }
        let fallNote = "";
        if (c.fallOpen) {
          fallNote = `🍂 跌落开局：自${c.fallOpen.fromRealmName}境跌回凡尘的人，第一份工钱挣得格外扎实（工钱 ×${fallMult}）——${wage} 灵石攥在手里，这一世算是站稳脚跟了。往后的路，从这 ${wage} 灵石开始。`;
          c.fallOpen = null;
        }
        pushLog(state, c.lifeNo, "shop", `🧑‍🌾 打工（${job.name}）：这个月在${c.locationId === "village" ? "凡村" : "坊市"}操持营生，工钱灵石 +${wage} 到手。${meetNote}${fallNote}`);
        advanceActionMonths(state, "rest");
        // 每月一次的标记必须落在时间推进之后：推进前赋值会被本回
        // 的耗时冲掉（workedThisMonth 立刻变回 false、守卫失效）
        // ——第 12 批沙箱实测抓修（办差 officialMonth 同口径）。
        c.jobWorkMonth = c.totalMonths;
        checkDeath(state, "打工时寿元耗尽");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- U-491 仙官杂役 ----------
  officialDuty: defineAction({
    description: "仙官杂役（U-491）：apply 在青云山门申请一个低阶仙官职位（司命小吏/文书/药童，配置 official-duties.json；须已入宗门，可改任）；chore 每月办一次差，得灵石与仙官声望，连续办差跨档（连班档）另有赏格，断档超一年重记。",
    request: z.object({
      kind: z.enum(["apply", "chore"]),
      postId: z.string().max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (await blocked(ctx, state)) return toResponse(state);
      const c = state.character as Character;
      if (args.kind === "apply") {
        const post = args.postId ? officialPostById(args.postId) : undefined;
        if (!post) {
          hint(state, c.lifeNo, "申请哪个职位不明——在宗门区的仙官栏里选定一职再来。");
        } else if (!c.sectRankId) {
          hint(state, c.lifeNo, "仙官是宗门任命的差事——你尚未入宗门，先去青云山门拜入宗门，再来申请职位。");
        } else if (c.locationId !== "sect") {
          hint(state, c.lifeNo, `申请仙官职位要去青云山门的司命堂——你现在在${locById(c.locationId)?.name ?? c.locationId}。`);
        } else if (c.officialPostId === post.id) {
          hint(state, c.lifeNo, `你已经在任「${post.name}」一职了——安心办差即可。`);
        } else {
          const was = c.officialPostId ? officialPostById(c.officialPostId)?.name : "";
          c.officialPostId = post.id;
          pushLog(state, c.lifeNo, "sect", `📜 仙官任命：${was ? `你辞了「${was}」，改任` : "司命堂当场用印，你领了"}「${post.name}」一职——${post.desc}往后每月来办一回差（${post.choreName}），灵石与声望都记在任上。`);
        }
      } else {
        const post = c.officialPostId ? officialPostById(c.officialPostId) : undefined;
        if (!post) {
          hint(state, c.lifeNo, "你还没有仙官职位——先入宗门、在青云山门申请一职（司命小吏/文书/药童），再来办差。");
        } else if (c.officialMonth === c.totalMonths) {
          hint(state, c.lifeNo, `本月已经办过一回差了（${post.choreName}）——仙官的差事按月办，下个月再来。`);
        } else if (!spendActionPoints(state, "craft")) {
          // 行动点不足：已记明示原因。
        } else {
          const gap = c.officialMonth < 0 ? Number.POSITIVE_INFINITY : c.totalMonths - c.officialMonth;
          const streak = gap <= 12 ? (c.officialStreak ?? 0) + 1 : 1;
          c.officialStreak = streak;
          c.officialRep = (c.officialRep ?? 0) + post.rep;
          const tier = officialStreakTierFor(streak);
          const tierBonus = tier && tier.streak === streak ? tier.bonusStones : 0;
          c.stones += post.stones + tierBonus;
          pushLog(state, c.lifeNo, "sect", `📜 仙官办差（${post.name} · ${post.choreName}）：这一回的差事办得妥帖，灵石 +${post.stones}、仙官声望 +${post.rep}（本世声望 ${c.officialRep}）${tierBonus ? `；连班满 ${streak} 个月跨档，堂上另赏灵石 +${tierBonus}` : ""}${gap > 12 && streak === 1 && (c.officialMonth >= 0) ? "；上回办差已隔了一年多，连班自 1 重新记起" : ""}。`);
          // 办差是按月办的差事，耗时走 rest 键（1 个月，与 mortalWork
          // 同口径）：早先误用 craft 键（6 个月），「连班满 N 个月」
          // 的档位文案与实际耗时对不上，且标记落在推进后月份上、
          // 下一回会被本月守卫挡死——第 12 批沙箱实测抓修。
          advanceActionMonths(state, "rest");
          c.officialMonth = c.totalMonths;
          checkDeath(state, "办差时寿元耗尽");
        }
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- U-471 任务大厅 ----------
  taskHall: defineAction({
    description: "任务大厅（U-471）：accept 在临渊坊市的大厅接一桩榜上任务（副职/斗法/探索三类，有限期、同时接取有上限，配置 task-hall.json）；进度由平日副职/斗法/探索自动推进；claim 在大厅结算已达成的任务领赏；abandon 撕下已接任务（无惩罚、任务回榜）。",
    request: z.object({
      kind: z.enum(["accept", "claim", "abandon"]),
      taskId: z.string().max(40),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (await blocked(ctx, state)) return toResponse(state);
      const c = state.character as Character;
      const ht = c.hallTasks;
      const def = hallTaskById(args.taskId);
      const atMarket = c.locationId === "market";
      if (!def) {
        hint(state, c.lifeNo, "这桩大厅任务不存在——在任务大厅的榜上选一桩再来。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.kind === "accept") {
        if (!atMarket) {
          hint(state, c.lifeNo, `接大厅任务要去临渊坊市的任务大厅——你现在在${locById(c.locationId)?.name ?? c.locationId}。`);
        } else if (ht.active.some((a) => a.taskId === def.id)) {
          hint(state, c.lifeNo, `「${def.title}」已经接在手里了——先把它办妥或撕下来。`);
        } else if (!ht.offered.includes(def.id)) {
          hint(state, c.lifeNo, `「${def.title}」眼下不在大厅榜上——榜上是另外几桩。`);
        } else if (ht.active.length >= TASK_HALL.maxActive) {
          hint(state, c.lifeNo, `手里的大厅任务已满（${TASK_HALL.maxActive} 桩）——先办妥或撕下一桩再接新的。`);
        } else {
          ht.active = [...ht.active, { taskId: def.id, progress: 0, done: false, deadlineMonth: c.totalMonths + def.limitMonths }];
          ensureHallBoard(state);
          pushLog(state, c.lifeNo, "commission", `🏛️ 大厅任务接下：「${def.title}」——${def.desc}限 ${def.limitMonths} 个月内办妥，报酬：${hallRewardText(def)}。平日做副职、斗法、探索都会推进它。`);
        }
      }
      if (args.kind === "claim") {
        const a = ht.active.find((x) => x.taskId === def.id);
        if (!a) {
          hint(state, c.lifeNo, `「${def.title}」不在你手里——先在大厅接下它。`);
        } else if (!a.done) {
          hint(state, c.lifeNo, `「${def.title}」还没办妥（进度 ${a.progress}/${def.need}）——办妥了再回大厅结算。`);
        } else if (!atMarket) {
          hint(state, c.lifeNo, `结算大厅任务要回临渊坊市的任务大厅——你现在在${locById(c.locationId)?.name ?? c.locationId}。`);
        } else {
          ht.active = ht.active.filter((x) => x.taskId !== def.id);
          ht.doneIds = [...ht.doneIds, def.id];
          ht.completed += 1;
          const eff: { stones?: number; cult?: number } = {};
          if (def.reward.stones) eff.stones = def.reward.stones;
          if (def.reward.cult) eff.cult = def.reward.cult;
          if (eff.stones || eff.cult) applyEffects(state, eff);
          let extra = "";
          if (def.reward.oreTier && def.reward.oreCount) {
            const ore = FORGE.tiers.find((t) => t.tier === def.reward.oreTier);
            if (ore) { c.ores[ore.id] = (c.ores[ore.id] ?? 0) + def.reward.oreCount; extra += `另有${ore.tier}阶矿石「${ore.name}」×${def.reward.oreCount}入行囊。`; }
          }
          if (def.reward.pill) { c.pills[def.reward.pill] += 1; extra += `另有一颗「${SHOP[def.reward.pill].name}」入丹药囊。`; }
          ensureHallBoard(state);
          pushLog(state, c.lifeNo, "commission", `🏛️ 大厅任务结算：「${def.title}」——大厅当场兑付报酬（${hallRewardText(def)}）。${extra}`);
        }
      }
      if (args.kind === "abandon") {
        if (!ht.active.some((x) => x.taskId === def.id)) {
          hint(state, c.lifeNo, `「${def.title}」不在你手里——没有可撕的任务。`);
        } else {
          ht.active = ht.active.filter((x) => x.taskId !== def.id);
          ensureHallBoard(state);
          pushLog(state, c.lifeNo, "commission", `🏛️ 大厅任务撕下：「${def.title}」——大厅不记过、不罚款，任务重新贴回榜上，想接随时再接。`);
        }
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  // ---------- U-472 采集制作循环 ----------
  gatherCraft: defineAction({
    description: "采集制作循环（U-472）：gather 在野外地点（万兽山脉/北境雪原/天河飞瀑/百草灵田）采集灵木与山石；make 按配方制作（自制武器换持、斗法判定加成按配方；补给入行囊）；use 吃一份自制补给回气血/灵力（不耗月份）。数值在 gather-craft.json。",
    request: z.object({
      kind: z.enum(["gather", "make", "use"]),
      recipeId: z.string().max(40).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (await blocked(ctx, state)) return toResponse(state);
      const c = state.character as Character;
      if (args.kind === "gather") {
        if (!GATHER_CRAFT.gatherLocationIds.includes(c.locationId)) {
          hint(state, c.lifeNo, `这里没什么可采集的——去万兽山脉、北境雪原、天河飞瀑或百草灵田的野地里寻灵木与山石，你现在在${locById(c.locationId)?.name ?? c.locationId}。`);
        } else if (!spendActionPoints(state, "craft")) {
          // 行动点不足：已记明示原因。
        } else {
          const g = GATHER_CRAFT.gather;
          const rng = rngForNext(state, "gather:craft");
          const wood = rng.int(g.woodMin, g.woodMax);
          const stone = rng.int(g.stoneMin, g.stoneMax);
          c.gatherMats = { ...(c.gatherMats ?? {}), wood: gatherMatCountFor(c, "wood") + wood, stone: gatherMatCountFor(c, "stone") + stone };
          pushLog(state, c.lifeNo, "craft_ok", `🪓 野外采集：在${locById(c.locationId)?.name ?? ""}的野地里转了一圈，拾得灵木 ×${wood}、山石 ×${stone}（现有灵木 ${c.gatherMats.wood}、山石 ${c.gatherMats.stone}）——攒够了就能自制武器与补给。`);
          advanceActionMonths(state, "rest");
          checkDeath(state, "采集时寿元耗尽");
        }
      }
      if (args.kind === "make" || args.kind === "use") {
        const recipe = args.recipeId ? gatherRecipeById(args.recipeId) : undefined;
        if (!recipe) {
          hint(state, c.lifeNo, "配方不明——在采集制作栏里选定一件再来。");
        } else if (args.kind === "make") {
          const woodCost = recipe.cost.wood ?? 0;
          const stoneCost = recipe.cost.stone ?? 0;
          if (gatherMatCountFor(c, "wood") < woodCost || gatherMatCountFor(c, "stone") < stoneCost) {
            hint(state, c.lifeNo, `材料不足：「${recipe.name}」要灵木 ×${woodCost}、山石 ×${stoneCost}，你有灵木 ${gatherMatCountFor(c, "wood")}、山石 ${gatherMatCountFor(c, "stone")}——先去野外采集。`);
          } else if (!spendActionPoints(state, "craft")) {
            // 行动点不足：已记明示原因。
          } else {
            c.gatherMats = { ...(c.gatherMats ?? {}), wood: gatherMatCountFor(c, "wood") - woodCost, stone: gatherMatCountFor(c, "stone") - stoneCost };
            if (recipe.kind === "weapon") {
              const old = c.gatherWeaponId ? gatherRecipeById(c.gatherWeaponId) : undefined;
              c.gatherWeaponId = recipe.id;
              pushLog(state, c.lifeNo, "forge_ok", `🗡️ 自制武器：「${recipe.name}」做成了${old ? `，换下原先的「${old.name}」（旧件拆作柴火，材料不返还）` : ""}——${recipe.desc}（斗法判定 +${recipe.mightBonus}，与法宝/宝术分开记账。）`);
            } else {
              c.gatherSupplies = { ...(c.gatherSupplies ?? {}), [recipe.id]: (c.gatherSupplies?.[recipe.id] ?? 0) + 1 };
              pushLog(state, c.lifeNo, "craft_ok", `🍙 自制补给：「${recipe.name}」备下一份（现有 ${c.gatherSupplies[recipe.id]} 份）——${recipe.desc}`);
            }
            advanceActionMonths(state, "craft");
            checkDeath(state, "制作时寿元耗尽");
          }
        } else {
          const held = recipe.kind === "supply" ? (c.gatherSupplies?.[recipe.id] ?? 0) : 0;
          if (recipe.kind !== "supply") {
            hint(state, c.lifeNo, `「${recipe.name}」是武器，不是吃食——补给在采集制作栏的补给一列里选。`);
          } else if (held <= 0) {
            hint(state, c.lifeNo, `行囊里没有「${recipe.name}」——先采集材料做一份。`);
          } else {
            c.gatherSupplies = { ...(c.gatherSupplies ?? {}), [recipe.id]: held - 1 };
            const hpBefore = c.hp;
            const mpBefore = c.mp;
            c.hp = Math.min(c.maxHp, c.hp + Math.floor(c.maxHp * recipe.healPct / 100));
            c.mp = Math.min(c.maxMp, c.mp + Math.floor(c.maxMp * recipe.mpPct / 100));
            pushLog(state, c.lifeNo, "rest", `🍙 吃下一份「${recipe.name}」：气血恢复 ${c.hp - hpBefore} 点、灵力恢复 ${c.mp - mpBefore} 点——自采自制的东西，吃着踏实（食用不耗月份）。`);
          }
        }
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
