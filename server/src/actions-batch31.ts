// 轮回修仙跑团 — 第 31 批动作：开局宗门志向与弟子差遣一
// 簇——降生抽选选定宗门志向（U-161：六大宗门各定一种流
// 派打法，开局即定、本世锁定；志向落定与起手构筑在
// actions-life 的降生落定点，配置在 content/birth-sects
// .json）；派弟子外出办差（U-173：差遣期间不可修炼/产
// 出/编队，归来按弟子境界带回灵石、安全返回）与派弟子
// 下秘境（U-177：盘缠 + 更高收益，但归来按配置生还率掷
// 定生死、可能永久回不来——出发前明示风险；归来结算在
// state.ts 的 settleDisciplesMonths）；青云专属动作「青
// 云剑阵参悟」（U-168：青云一门一式，每年至多一次，判定
// 走既有 Q34 斗法链、加成只进 fateCheckBonus 既有通道）。
// 守卫与既有动作同口径：无在世角色 / 有待决事件 / 资格
// 不合时只记提示、状态不动。新种子 key 一个（disciple-
// realm，在弟子月结里取号），只在秘境归来结算时消耗，不
// 挤动任何既有流程的种子序列。

import { defineAction, z } from "@hatch/space-sdk";
import { COMBAT_CHECK } from "./checks";
import { SECT_ESTATE, birthSectById, discipleRealmIdxFor } from "./data";
import {
advanceActionMonths, applyEffects, checkDeath, discipleInjured, emptySectEvents,
fateCheckBonus, loadState, notePendingEventBlock, pushLog, rngForNext, rollCheck,
saveState, spendActionPoints, type Character, type GameState,
} from "./state";
import { makeBirthDraw } from "./reincarnation";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function ensureFields(c: Character) {
  if (!c.disciples) c.disciples = [];
  if (!c.discipleInjuries) c.discipleInjuries = {};
  if (!c.sectEvents) c.sectEvents = emptySectEvents();
  if (c.sectEvents.lastSpecialYear === undefined) c.sectEvents.lastSpecialYear = 0;
  if (c.birthSectId === undefined) c.birthSectId = "";
}

export const batch31Actions = {

  setBirthSect: defineAction({
    description: "开局选宗门定流派打法（第 31 批 U-161）：在降生抽选里选定本世的宗门志向（六大宗门之一，或传空串取消志向）——所选宗门决定整局打法（映射到剑/魔/体/法四流派之一：判定加成与功法池锁定与入宗流派同表同口径），降生时落到角色身上、本世锁定；志向为青云时拜入青云当刻流派自动落定，其余五宗本世无拜入门、只定打法。角色在世时不受理。",
    request: z.object({ sectId: z.string().max(40) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      if (state.character && !state.character.dead) return toResponse(state);
      if (!state.birthDraw) state.birthDraw = makeBirthDraw(rngForNext(state, "birth-draw"), state.character?.talentIds ?? []);
      if (args.sectId && !birthSectById(args.sectId)) return toResponse(state);
      state.birthDraw.sectAspirationId = args.sectId;
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  discipleDispatch: defineAction({
    description: "派弟子出任务（第 31 批）：errand 外出办差攒资源（U-173：差遣 months 个月，期间该弟子不可修炼、不产出、不可编入小队，归来按弟子境界带回灵石、安全返回）；realm 下秘境搏机缘（U-177：先付盘缠灵石，期间同上，归来收益更高，但按配置生还率——弟子境界越高越高——掷定生死，可能永久回不来，出发前明示）。归来结算挂弟子月结（settleDisciplesMonths），时间推进后自动落定。弟子带伤/已在差遣/已编入小队时不可派。",
    request: z.object({
      discipleId: z.string().min(1).max(60),
      kind: z.enum(["errand", "realm"]),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      const d = c.disciples.find((x) => x.id === args.discipleId);
      const label = args.kind === "errand" ? "🧳 派弟子办差" : "🗺️ 派弟子下秘境";
      if (!d) {
        hint(state, c.lifeNo, `${label}：名册上没有这名弟子。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (d.mission) {
        hint(state, c.lifeNo, `${label}：${d.name}已经在外差遣了（还有 ${Math.max(0, d.mission.until - c.totalMonths)} 个月归来）——等他回来再说。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (d.stationed) {
        hint(state, c.lifeNo, `${label}：${d.name}正驻守在世俗县城（U-197 派驻中）——先在宗门页把他召回，再派他出门。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (discipleInjured(c, d.id)) {
        hint(state, c.lifeNo, `${label}：${d.name}正带伤休养——伤没好利索，派不出去。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if ((c.squad ?? []).includes(d.id)) {
        hint(state, c.lifeNo, `${label}：${d.name}编在宗门小队里——先把他撤出小队，再派他出门。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const cfg = args.kind === "errand" ? SECT_ESTATE.missions.errand : SECT_ESTATE.missions.realm;
      if (cfg.costStones > 0 && c.stones < cfg.costStones) {
        hint(state, c.lifeNo, `${label}：下秘境要先备盘缠灵石 ${cfg.costStones}，你现有 ${c.stones}——盘缠不够，人派不出去。`);
        await saveState(ctx, state); return toResponse(state);
      }
      const realmIdx = discipleRealmIdxFor(d.cult);
      const stones = cfg.stonesBase + cfg.stonesPerRealm * realmIdx;
      if (cfg.costStones > 0) c.stones -= cfg.costStones;
      d.mission = { kind: args.kind, until: c.totalMonths + cfg.months, stones };
      if (args.kind === "errand") {
        pushLog(state, c.lifeNo, "sect", `🧳 派弟子办差：${d.name}领了差事出门——这一去 ${cfg.months} 个月，期间不可修炼、不产出、不可编入小队；归来按其境界带回灵石（约 ${stones}），办差是稳当差事，人安全返回。`);
      } else {
        const rc = SECT_ESTATE.missions.realm;
        const survivePct = Math.min(rc.surviveCapPct, rc.surviveBasePct + rc.survivePerRealmPct * realmIdx);
        pushLog(state, c.lifeNo, "sect", `🗺️ 派弟子下秘境：${d.name}备了盘缠灵石 ${rc.costStones}，一头扎进秘境——这一去 ${rc.months} 个月，期间不可修炼、不产出、不可编入小队；若能活着回来，按其境界带回灵石（约 ${stones}）。⚠️ 明示风险：秘境凶险，生还率约 ${survivePct}%（境界越高越高）——掷不过，人就回不来了（永久损失），这一节在派人之前先说清。`);
      }
      await saveState(ctx, state); return toResponse(state);
    },
  }),

  sectSpecial: defineAction({
    description: "宗门特殊动作（第 31 批 U-168）：青云专属动作「青云剑阵参悟」——拜入青云后解锁，每年至多一次：在演武场剑阵中参悟剑意，判定走 Q34 斗法链（主角战力 + 既有判定加成通道），成了得修为、宗门贡献与宗门声望，败了被剑气所伤；耗时与行动点走既有 fight 档。须已入宗门且人在青云山门。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      const cfg = SECT_ESTATE.special;
      if (!c.sectRankId) {
        hint(state, c.lifeNo, `🗡️ ${cfg.name}：这是青云一门的专属动作——先去青云山门拜入青云宗，才有资格入阵参悟。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.locationId !== "sect") {
        hint(state, c.lifeNo, `🗡️ ${cfg.name}：剑阵在青云山门演武场——先启程前往青云山门。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (c.sectEvents.lastSpecialYear === c.actionYear) {
        hint(state, c.lifeNo, `🗡️ ${cfg.name}：剑阵参悟贵在沉淀——今年你已经参悟过一次了，明年再来。`);
        await saveState(ctx, state); return toResponse(state);
      }
      if (!spendActionPoints(state, "fight")) { await saveState(ctx, state); return toResponse(state); }
      const dc = cfg.dcBase + cfg.dcPerRealm * c.realmIdx;
      const roll = rollCheck(state, c, COMBAT_CHECK.attr, dc, fateCheckBonus(c, "combat"), [], "normal", { system: "combat" });
      c.sectEvents.lastSpecialYear = c.actionYear;
      advanceActionMonths(state, "fight");
      if (roll.success) {
        applyEffects(state, { cult: cfg.cultGain });
        c.sectContrib += cfg.contribGain;
        const cap = SECT_ESTATE.wars.sectWar.prestigeCap;
        const ev = c.sectEvents;
        ev.sectPrestige = Math.max(0, Math.min(cap, (ev.sectPrestige ?? SECT_ESTATE.wars.sectWar.prestigeBase) + cfg.prestigeGain));
        pushLog(state, c.lifeNo, "sect", `🗡️ ${cfg.name}（青云专属动作）：你在演武场剑阵里走完一遭（判定明细：${roll.detail.text}）——剑意入心：修为 +${cfg.cultGain}、宗门贡献 +${cfg.contribGain}、宗门声望 +${cfg.prestigeGain}（现 ${ev.sectPrestige}/${cap}）。一门有一门的绝活，这是青云的。`);
      } else {
        applyEffects(state, { hp: -cfg.failHpLoss });
        pushLog(state, c.lifeNo, "sect", `🗡️ ${cfg.name}（青云专属动作）：剑阵的剑气比你想的烈（判定明细：${roll.detail.text}）——你被剑气所伤，气血 −${cfg.failHpLoss}，悻悻退出阵来。参悟这事急不得，明年再来。`);
      }
      checkDeath(state, "剑阵参悟后寿元耗尽");
      await saveState(ctx, state); return toResponse(state);
    },
  }),
};
