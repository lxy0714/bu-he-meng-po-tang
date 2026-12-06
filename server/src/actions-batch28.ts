// 轮回修仙跑团 — 第 28 批动作：宗门经营一簇——弟子招募与
// 安排（U-135，生成见 U-141）、建设宝地（U-136）、自建门
// 派轻量经营的立派与攻伐（U-140）。数值全在配置表 content/
// sect-estate.json。守卫与既有动作同口径：无在世角色 / 有
// 待决事件 / 资格不合时只记提示、状态不动。招募与攻伐各用
// 一个新种子 key（disciple:recruit / ownsect:campaign），只
// 在本文件的新动作里取号，不挤动任何既有流程的种子序列；
// 弟子成长/产出/维护/宝地竣工全确定性结算（state.ts 的
// advanceMonths 挂点），不掷骰。

import { defineAction, z } from "@hatch/space-sdk";
import { SECT_ESTATE, discipleDirectionById, treasureSiteById } from "./data";
import { weighted } from "./rng";
import {
loadState, notePendingEventBlock, ownSectPowerOf,
pushLog, realmsFor, rngForNext, rosterCapOf, saveState,
type DiscipleState, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

/** 招募/建设的归属口径：青云宗弟子在山门行事、自建门派在洞府行事。返回 "sect" | "own" | ""。 */
function estateAffiliation(c: { sectRankId: string; ownSect: unknown; locationId: string }): "sect" | "own" | "" {
  if (c.sectRankId && c.locationId === "sect") return "sect";
  if (c.ownSect && c.locationId === "cave") return "own";
  return "";
}

export const batch28Actions = {

  sectEstate: defineAction({
    description: "宗门经营（第 28 批）：recruit 招募弟子（U-135/U-141：随机生成资质/特长/寿元，青云宗在山门招、自建门派在洞府招，耗灵石、在宗招另耗宗门贡献，名册满员不受理）；assign 为弟子安排修炼方向（苦修/丹道/器道/灵植/外务，方向定修炼倍率与月产出去向，成长与产出随时间推进月结）；build 建设/升级宝地（U-136：一次性灵石 + 建设周期，竣工按等级给修炼加成、入洞天福地乘区）；found 自建门派（U-140：筑基后耗灵石立派、每月维护、欠费停摆）；campaign 自建门派攻伐天下（U-140：按门下弟子战力掷胜负、冷却一年、胜得灵石败赔灵石）；array 布设/升级聚灵阵（第 37 批 U-231：逐级耗灵石，阵法等级放大门下弟子月结成长与产出）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["recruit", "assign", "build", "found", "campaign", "array"]),
      discipleId: z.string().min(1).max(60).optional(),
      direction: z.string().min(1).max(20).optional(),
      treasureId: z.string().min(1).max(40).optional(),
      name: z.string().max(12).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      if (!c.disciples) c.disciples = [];
      if (!c.treasures) c.treasures = {};
      const cfg = SECT_ESTATE.disciples;

      if (args.kind === "recruit") {
        const aff = estateAffiliation(c);
        // 第 62 批 U-205：一人小派逐境解锁——收徒要等筑基，
        // 炼气期的小派还只是一面旗（其余门派形态不受此限）。
        if (aff && c.ownSect?.mode === "solo" && c.realmIdx < 1) {
          hint(state, c.lifeNo, "🧑‍🎓 招募弟子：一人小派才刚立旗，你自己还是炼气修为——收徒一节要等你筑基后才解锁（U-205 逐境解锁：筑基收徒、金丹立规、元婴收供奉）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!aff) {
          hint(state, c.lifeNo, "🧑‍🎓 招募弟子：招募要在门墙之内行事——入了青云宗就去青云山门张榜，立了自家门派就回听涛洞府招人；两样都没有，先有个门墙再说。");
          await saveState(ctx, state); return toResponse(state);
        }
        // 第 34 批 U-199：名册上限走 rosterCapOf（基础上限 +
        // 人才成长线扩容）；人才线 0 级时与基础上限逐字一致。
        if (c.disciples.length >= rosterCapOf(c)) {
          hint(state, c.lifeNo, `🧑‍🎓 招募弟子：名册已满（${rosterCapOf(c)} 人）——门墙就这么大，再招进来也没地方安置（人才成长线可扩名册）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const needContrib = aff === "sect" ? cfg.recruitContrib : 0;
        if (c.stones < cfg.recruitStones || c.sectContrib < needContrib) {
          hint(state, c.lifeNo, `🧑‍🎓 招募弟子：安家费备不齐——需灵石 ${cfg.recruitStones}（现有 ${c.stones}）${needContrib ? `、宗门贡献 ${needContrib}（现有 ${c.sectContrib}）` : ""}，先攒够了再张榜。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cfg.recruitStones;
        if (needContrib) c.sectContrib -= needContrib;
        // U-141 弟子随机生成（千人千面）：姓名/资质/特长/寿元
        // 全随机——资质按权重表抽（天骄最稀有、成长与产出显
        // 著高于常人，即「逆天弟子带飞」，红线在配置自检锁
        // 死）；生成只在本动作取号（新种子 key），不挤动既
        // 有流程的种子序列。
        const rng = rngForNext(state, "disciple:recruit");
        const name = `${rng.item(cfg.surnames)}${rng.item(cfg.givenNames)}`;
        const aptitude = weighted(rng, cfg.aptitudes.map((a) => ({ value: a, commonality: a.weight })));
        const specialty = rng.item(cfg.specialties) ?? cfg.specialties[0]!;
        const lifespanYears = rng.int(cfg.lifespanMinYears, cfg.lifespanMaxYears);
        const disciple: DiscipleState = {
          id: `d${state.rngSeq}`, name, aptitudeId: aptitude.id, specialty,
          direction: "cultivate", cult: 0, ageMonths: 16 * 12, lifespanYears, yieldCarry: 0,
        };
        c.disciples.push(disciple);
        pushLog(state, c.lifeNo, "sect", `🧑‍🎓 招募弟子：榜文贴出${aff === "sect" ? "、宗门贡献" : ""}与安家灵石都花出去了——${name}背着行囊来投：资质「${aptitude.name}」、特长${specialty}、寿元约 ${lifespanYears} 年。${aptitude.id === "prodigy" ? "管事多看了两眼：这根骨，是万里挑一的天骄——好生栽培，这一门怕是要被这弟子带飞了。" : ""}先安排个修炼方向（苦修涨修为最快，丹道/器道/灵植/外务各有营生），余下的交给岁月（成长与产出按月结算，见角色页乘区与本区名册）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "assign") {
        const d = c.disciples.find((x) => x.id === args.discipleId);
        const dir = args.direction ? discipleDirectionById(args.direction) : undefined;
        if (!d || !dir) {
          hint(state, c.lifeNo, "🧑‍🎓 安排修炼：弟子或方向对不上——名册与方向都在宗门经营区里列着，照着点。");
          await saveState(ctx, state); return toResponse(state);
        }
        d.direction = dir.id;
        pushLog(state, c.lifeNo, "sect", `🧑‍🎓 安排修炼：${d.name}改走「${dir.name}」——${dir.id === "cultivate" ? "一心苦修，修为涨得最快，不事营生。" : dir.yieldKind === "contrib" ? "奔走外务，修为慢些，替门墙挣宗门贡献（无宗门身份时折作灵石）。" : "边修边营生，修为慢些，每月有灵石上缴。"}往后按月结算。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "build") {
        const def = args.treasureId ? treasureSiteById(args.treasureId) : undefined;
        if (!def) {
          hint(state, c.lifeNo, "🏗️ 建设宝地：没有这一处宝地——可建的宝地都在宗门经营区里列着。");
          await saveState(ctx, state); return toResponse(state);
        }
        const aff = estateAffiliation(c);
        if (!aff) {
          hint(state, c.lifeNo, "🏗️ 建设宝地：宝地得建在自家门墙里——青云宗弟子在青云山门动工，立了自家门派的回听涛洞府动工。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.treasureBuild) {
          const building = treasureSiteById(c.treasureBuild.id);
          hint(state, c.lifeNo, `🏗️ 建设宝地：「${building?.name ?? c.treasureBuild.id}」还在建（还差 ${Math.max(0, c.treasureBuild.readyTotalMonths - c.totalMonths)} 个月竣工）——一处一处来，工匠就这么多。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const level = c.treasures[def.id] ?? 0;
        if (level >= def.maxLevel) {
          hint(state, c.lifeNo, `🏗️ 建设宝地：「${def.name}」已是 ${def.maxLevel} 级满级，无可再建。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < def.costStones) {
          hint(state, c.lifeNo, `🏗️ 建设宝地：「${def.name}」${level > 0 ? `升第 ${level + 1} 级` : "动工"}需灵石 ${def.costStones}，现有 ${c.stones}——先攒够石料钱。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= def.costStones;
        c.treasureBuild = { id: def.id, readyTotalMonths: c.totalMonths + def.buildMonths };
        pushLog(state, c.lifeNo, "sect", `🏗️ 建设宝地：灵石 ${def.costStones} 拨下，「${def.name}」${level > 0 ? `扩建第 ${level + 1} 级` : "破土动工"}——工期 ${def.buildMonths} 个月，竣工后修炼加成 +${def.cultPctPerLevel * (level + 1)}%（入洞天福地乘区）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "found") {
        if (c.ownSect) {
          hint(state, c.lifeNo, `🏯 开宗立派：你已立下「${c.ownSect.name}」——一世一山门，不必再立。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const oc = SECT_ESTATE.ownSect;
        const realmName = realmsFor(state.settings)[oc.minRealmIdx]?.name ?? "筑基";
        if (c.realmIdx < oc.minRealmIdx) {
          hint(state, c.lifeNo, `🏯 开宗立派：立派得先有撑得起门面的境界——需达${realmName}境（现为${realmsFor(state.settings)[c.realmIdx]?.name ?? ""}境），境界不到，招不来人。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < oc.foundStones) {
          hint(state, c.lifeNo, `🏯 开宗立派：开山立派要先置办山门——需灵石 ${oc.foundStones}，现有 ${c.stones}。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const name = (args.name ?? "").trim() || oc.defaultName;
        c.stones -= oc.foundStones;
        c.ownSect = { name, foundedTotalMonths: c.totalMonths, arrears: false, campaigns: 0, lastCampaignTotalMonths: -oc.campaignCooldownMonths, mode: "light" };
        pushLog(state, c.lifeNo, "sect", `🏯 开宗立派：你在听涛洞府旁竖起山门——「${name}」自今日起开派（开山灵石 −${oc.foundStones}）。轻量经营就此开始：回洞府可招募弟子、建宝地，山门每月维护 ${oc.upkeepPerMonth} 灵石（欠费停摆、弟子停长），门下有了战力还能攻伐天下挣灵石。全套掌门模拟不在此列（U-139 另说），这一门走的是进度条点击的轻经营。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      // 第 37 批 U-231：聚灵阵——在门墙内布阵/升阵，逐级耗
      // 灵石（价格表按目标等级列价）；阵法等级在弟子月结时
      // 放大成长与产出（settleDisciplesMonths），弟子即宗门
      // 资产、加成只按阵法等级结算。
      if (args.kind === "array") {
        const aff = estateAffiliation(c);
        if (!aff) {
          hint(state, c.lifeNo, "🔯 布聚灵阵：阵要布在自家门墙里——青云宗弟子在青云山门布阵，立了自家门派的回听涛洞府布阵。");
          await saveState(ctx, state); return toResponse(state);
        }
        const sa = SECT_ESTATE.spiritArray;
        const level = c.spiritArrayLevel ?? 0;
        if (level >= sa.maxLevel) {
          hint(state, c.lifeNo, `🔯 布聚灵阵：聚灵阵已是 ${sa.maxLevel} 级满级——阵眼再多，灵气也引不动更多了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const cost = sa.costStones[level] ?? 0;
        if (c.stones < cost) {
          hint(state, c.lifeNo, `🔯 布聚灵阵：聚灵阵${level > 0 ? `升第 ${level + 1} 级` : "布设"}需灵石 ${cost}，现有 ${c.stones}——先攒够阵材钱。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.stones -= cost;
        c.spiritArrayLevel = level + 1;
        pushLog(state, c.lifeNo, "sect", `🔯 聚灵阵：灵石 ${cost} 拨下，聚灵阵${level > 0 ? `升至第 ${level + 1} 级` : "布设落成（第 1 级）"}——门中灵气肉眼可见地稠了：门下弟子修行速度 +${sa.growthPctPerLevel * (level + 1)}%、营生产出 +${sa.yieldPctPerLevel * (level + 1)}%（按阵法等级结算，随时间推进月结入账）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }

      if (args.kind === "campaign") {
        const oc = SECT_ESTATE.ownSect;
        if (!c.ownSect) {
          hint(state, c.lifeNo, "⚔️ 攻伐天下：先立下自家门派，才谈得上率门下攻伐。");
          await saveState(ctx, state); return toResponse(state);
        }
        const left = oc.campaignCooldownMonths - (c.totalMonths - c.ownSect.lastCampaignTotalMonths);
        if (left > 0) {
          hint(state, c.lifeNo, `⚔️ 攻伐天下：上一场攻伐的伤损还没养好——还需 ${left} 个月才能再出兵（攻伐冷却 ${oc.campaignCooldownMonths} 个月）。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!c.disciples.length) {
          hint(state, c.lifeNo, "⚔️ 攻伐天下：门下空无一人，你总不能一个人去攻伐天下——先招募弟子。");
          await saveState(ctx, state); return toResponse(state);
        }
        const power = ownSectPowerOf(c);
        const threshold = 30 + c.ownSect.campaigns * 25;
        const winPct = Math.max(10, Math.min(90, oc.campaignWinBasePct + (power - threshold)));
        const rng = rngForNext(state, "ownsect:campaign");
        const win = rng.int(1, 100) <= winPct;
        c.ownSect.campaigns += 1;
        c.ownSect.lastCampaignTotalMonths = c.totalMonths;
        if (win) {
          const gain = oc.campaignRewardBaseStones + power;
          c.stones += gain;
          pushLog(state, c.lifeNo, "sect", `⚔️ 攻伐天下：「${c.ownSect.name}」倾门而出（门下战力 ${power}、胜算约 ${winPct}%）——旗开得胜！缴获灵石 +${gain}，山门声威又涨一截（第 ${c.ownSect.campaigns} 次攻伐告捷，下一场的对手会更强）。`);
        } else {
          const loss = Math.min(c.stones, oc.campaignLoseStones);
          c.stones -= loss;
          pushLog(state, c.lifeNo, "sect", `⚔️ 攻伐天下：「${c.ownSect.name}」率门下出征（门下战力 ${power}、胜算约 ${winPct}%）——对手扎手，攻伐失利，抚恤与损耗灵石 −${loss}（第 ${c.ownSect.campaigns} 次攻伐）。弟子修为不损，养精蓄锐、下次再战。`);
        }
        await saveState(ctx, state);
        return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
