// 轮回修仙跑团 — 第 26 批动作：永久属性池加点（U-125）、
// 星蕴星座加点与重洗（U-111）、副职传承抉择（U-126）、道经
// 残卷定向抉择（U-127）。数值全在配置表 content/attrition.
// json（permPool / starChart / daoScroll 三节）。守卫与既有
// 动作同口径：无角色/状态不合时只记提示、状态不动；加点同
// 步跨世本体（GameState.permPool / starChart）与本世镜像
// （Character.permAlloc / starNodes），守卫读本体、效果读
// 镜像，两边恒一致。

import { defineAction, z } from "@hatch/space-sdk";
import { ATTRITION, CRAFT_SKILLS, starNodeById } from "./data";
import {
craftLevelFor, loadState, pushLog, saveState, starAllocatedTotal,
starRemoveLevels, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

const PERM_ATTRS = [
  { id: "might", label: "力量", effect: (v: number) => `斗法检定 +${v * ATTRITION.permPool.mightCombatPerPoint}` },
  { id: "speed", label: "速度", effect: (v: number) => `探索检定 +${v * ATTRITION.permPool.speedExplorePerPoint}` },
  { id: "guard", label: "防御", effect: (v: number) => `气血上限 +${v * ATTRITION.permPool.guardHpPerPoint}` },
  { id: "spirit", label: "灵力", effect: (v: number) => `修炼收益 +${v * ATTRITION.permPool.spiritCultPctPerPoint}%` },
] as const;

export const batch26Actions = {

  allocatePermAttr: defineAction({
    description: "永久属性池加点（U-125）：把池中未分配的永久属性点（每世结算按总修为折入、单世封顶）点到力量/速度/防御/灵力四维之一——力量每点斗法检定 +配置、速度每点探索检定 +配置、防御每点气血上限 +配置（当刻入账）、灵力每点修炼收益 +配置%。已分配点数轮回全保留（境界仍按一成折损，二轨并行），单维封顶读配置。池空、已达单维上限或无在世角色时只记提示。",
    request: z.object({ attr: z.enum(["might", "speed", "guard", "spirit"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (!state.permPool) state.permPool = { points: 0, might: 0, speed: 0, guard: 0, spirit: 0 };
      if (!c.permAlloc) c.permAlloc = { might: 0, speed: 0, guard: 0, spirit: 0 };
      const def = PERM_ATTRS.find((a) => a.id === args.attr)!;
      if (state.permPool.points <= 0) {
        hint(state, c.lifeNo, "🧬 永久属性池：池里没有未分配的点数了——点数靠每一世的修为折入（轮回结算时按总修为折算、单世封顶），活得越深、攒得越多。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (state.permPool[args.attr] >= ATTRITION.permPool.attrCap) {
        hint(state, c.lifeNo, `🧬 永久属性池：「${def.label}」已点满 ${ATTRITION.permPool.attrCap} 点（单维封顶，防一维独大）——换一维点，或留着点数等下一世再说。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.permPool.points -= 1;
      state.permPool[args.attr] += 1;
      c.permAlloc[args.attr] += 1;
      if (args.attr === "guard") {
        c.maxHp += ATTRITION.permPool.guardHpPerPoint;
        c.hp += ATTRITION.permPool.guardHpPerPoint;
      }
      pushLog(state, c.lifeNo, "system", `🧬 永久属性池加点：${def.label} +1（现 ${state.permPool[args.attr]} 点，${def.effect(state.permPool[args.attr])}）——这点根骨不随轮回折损，境界散了它还在（池中未分配余 ${state.permPool.points} 点）。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  allocateStarNode: defineAction({
    description: "星蕴星座加点（U-111）：把未点的星蕴点（每世结算按总修为折入、单世封顶）点亮一颗星座节点（每颗有等级上限）——节点走修炼/斗法/探索/突破/休整/寿元六通道、与仙命和境界特性同通道叠加分开记账；延龄星当刻加寿元上限。轮回时已点等级按 U-112 折损（只留配置比例、余下折传承点），重洗每世一次退配置比例。池空、节点已满级或无在世角色时只记提示。",
    request: z.object({ nodeId: z.string().max(48) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      const def = starNodeById(args.nodeId);
      if (!def) return toResponse(state);
      if (!state.starChart) state.starChart = { points: 0, nodes: {} };
      if (!c.starNodes) c.starNodes = {};
      const cur = state.starChart.nodes[def.id] ?? 0;
      if (state.starChart.points <= 0) {
        hint(state, c.lifeNo, "✨ 星蕴星座：没有未点的星蕴点了——星蕴靠每一世的修为折入（轮回结算时按总修为折算、单世封顶），修得越深，星图越亮。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (cur >= def.max) {
        hint(state, c.lifeNo, `✨ 星蕴星座：「${def.name}」已点满 ${def.max} 级——这一颗星亮到头了，换一颗点。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      state.starChart.points -= 1;
      state.starChart.nodes[def.id] = cur + 1;
      c.starNodes[def.id] = cur + 1;
      if (def.channel === "lifespanYears") c.lifespan += def.value;
      pushLog(state, c.lifeNo, "system", `✨ 星蕴点亮：「${def.name}」升至 ${cur + 1}/${def.max} 级（${def.effectText}）——星图是跨世的底子，只是轮回时要按 ${ATTRITION.starChart.keepPct}% 折损一遍（余下折传承点，不白摘）。未点星蕴余 ${state.starChart.points} 点。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  respecStarChart: defineAction({
    description: "星蕴重洗（U-111）：每世至多一次——按配置比例（respecPct）摘下已点星蕴等级退回未点池（按节点表逆序摘、后点的先摘），延龄星摘下同步扣回寿元上限（不低于当前年龄 +1）。重洗是「部分重洗而非全清」：退不回全部，剩下的等级照旧生效。本世已重洗过、或一颗星都没点时只记提示。",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (!state.starChart) state.starChart = { points: 0, nodes: {} };
      if (!c.starNodes) c.starNodes = {};
      if ((c.starRespecLife ?? 0) === c.lifeNo) {
        hint(state, c.lifeNo, "✨ 星蕴重洗：这一世已经重洗过一次了——重洗每世至多一次，星图不是泥团，不能反复揉。下一世再洗不迟。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const allocated = starAllocatedTotal(state.starChart.nodes);
      const refund = Math.floor(allocated * ATTRITION.starChart.respecPct / 100);
      if (allocated <= 0 || refund <= 0) {
        hint(state, c.lifeNo, "✨ 星蕴重洗：星图上没有可摘的星（或已点等级太少、按比例退不出 1 级）——先点亮几颗星，再谈重洗。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      const cut = starRemoveLevels(state.starChart.nodes, refund);
      state.starChart.nodes = cut.nodes;
      state.starChart.points += refund;
      c.starNodes = { ...cut.nodes };
      if (cut.lifespanYears > 0) c.lifespan = Math.max(c.age + 1, c.lifespan - cut.lifespanYears);
      c.starRespecLife = c.lifeNo;
      pushLog(state, c.lifeNo, "system", `✨ 星蕴重洗：摘下 ${refund} 级星蕴退回未点池（按 ${ATTRITION.starChart.respecPct}% 部分重洗、后点的先摘${cut.lifespanYears > 0 ? `，其中延龄星的 ${cut.lifespanYears} 年寿元加成一并扣回` : ""}）——未点星蕴现有 ${state.starChart.points} 点，重新点过；剩下的 ${allocated - refund} 级照旧亮着。重洗每世一次，这一世的份额用完了。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  selectCraftInherit: defineAction({
    description: "副职传承抉择（U-126）：轮回结算期在宗门传承槽里圈定一门副职（炼丹/炼器/灵田/垂钓）——降生落定时新世只保留这一门的本世使用次数（熟练度/等级随之保留），其余三门清零。再点同一门或传空键为取消；未圈定则四门照旧全清。槽位只有一个，防副职全保留膨胀。",
    request: z.object({ kind: z.enum(["", "alchemy", "forge", "farm", "fish"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const next = re.craftInherit === args.kind ? "" : args.kind;
      re.craftInherit = next;
      if (next) {
        const label = CRAFT_SKILLS.kinds[next as keyof typeof CRAFT_SKILLS.kinds].label;
        const uses = c.craftUses?.[next] ?? 0;
        pushLog(state, c.lifeNo, "system", `🛠️ 副职传承选定：传承槽里留下「${label}」——降生落定时，这一门上一世的使用次数（${uses} 次、熟练度 Lv${craftLevelFor(c, next)}）随你过桥，其余三门清零重练。反悔还来得及：落定前再点一次即取消。`);
      } else {
        pushLog(state, c.lifeNo, "system", "🛠️ 副职传承收回：传承槽空着过桥——四门副职照旧全清，下一世从零练起。");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),

  chooseDaoScroll: defineAction({
    description: "道经残卷定向抉择（U-127）：轮回结算期指定带走一卷道经残卷（探索拾得、随魂保留）的提升对象——四维之一（体魄/神识/机缘/战力，降生时直加配置点数）或灵植（下一世灵植品质提升一档：灵田收获产量与售价按配置加成）。降生落定时消耗一卷；再点同一对象或传空键为取消。手里无残卷时指定不受理。",
    request: z.object({ target: z.enum(["", "might", "sense", "fortune", "body", "herb"]) }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      const re = state.reincarnation;
      if (!c || !c.dead || !re) return toResponse(state);
      const next = re.daoScrollChoice === args.target ? "" : args.target;
      if (next && (state.daoScrolls ?? 0) <= 0) {
        hint(state, c.lifeNo, "📜 道经残卷：你手里一卷残卷都没有——残卷在探索的际遇余烬里拾得（随魂保留、上限见角色页），先拾到再谈带走。");
        await saveState(ctx, state);
        return toResponse(state);
      }
      re.daoScrollChoice = next;
      if (next === "herb") {
        pushLog(state, c.lifeNo, "system", `📜 道经残卷选定：带走一卷，定向提升下一世的灵植品质——灵田收获每块 +${ATTRITION.daoScroll.herbYieldBonus} 株、坊市售价 +${ATTRITION.daoScroll.herbSellBonusPct}%（降生落定时消耗一卷，现余 ${state.daoScrolls ?? 0} 卷）。反悔还来得及：落定前再点一次即取消。`);
      } else if (next) {
        const label = { might: "战力", sense: "神识", fortune: "机缘", body: "体魄" }[next];
        pushLog(state, c.lifeNo, "system", `📜 道经残卷选定：带走一卷，定向提升下一世的${label} +${ATTRITION.daoScroll.statBonus}（降生落定时消耗一卷、直入根骨，现余 ${state.daoScrolls ?? 0} 卷）。一卷只提一项。反悔还来得及：落定前再点一次即取消。`);
      } else {
        pushLog(state, c.lifeNo, "system", "📜 道经残卷收回：这一卷不带了——残卷留着，以后再说。");
      }
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
