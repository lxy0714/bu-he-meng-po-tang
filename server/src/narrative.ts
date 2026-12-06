// 第 61 批 U-551 / U-585 执行层：叙事宏的求值与执行、事件选项
// 副作用钩子的统一分发。语法在 macro-syntax.ts（加载期校验与
// 本层执行共用同一份），本层只做「把声明落到状态上」：
// - 宏 <<set>> 写四处：story.* 叙事自著 flag（U-584 flag 字典）、
//   bond.<npcId> 既有关系的情谊（钳 0–100）、灵石（钳 ≥0）、业
//   力（不钳——业力本可为负）；写不下去的（未结识者的情谊）在
//   结算注记里明示跳过，不静默吞。
// - 钩子是具名副作用束：选项表只声明钩子名与参数（见 events-
//   base 的 EVENT_HOOKS 登记），chooseOption 结算后经本层
//   dispatchEventHooks 统一分发——闭关跳时（seclusion：推进月
//   份，疗伤期/限时帖等一切按月走的系统随之自然推进）、远行
//   （journey：已解锁地点间移动 + 推进月份）、结仇（grudge：
//   与指定 NPC 结下仇敌或把既有关系翻成仇敌）。
// 两条路都只在选项声明了 macros/hooks 时才动状态：未声明的选
// 项结算与改前逐字一致（batch61test 以合成事件全链实测）。

import { advanceMonths, addRelation, locUnlocked, type Character, type GameState } from "./state";
import { LOCATIONS, npcById } from "./data";
import { parseConditionMacro, parseMacros, type MacroExpr, type MacroStmt } from "./macro-syntax";
import type { EventHookCall } from "./events-base";

function varValue(state: GameState, c: Character, path: string): number {
  const [root, key] = path.split(".", 2) as [string, string | undefined];
  switch (root) {
    case "story": {
      const v = state.flags?.[`story.${key ?? ""}`];
      return typeof v === "number" ? v : v === true ? 1 : 0;
    }
    case "bond": {
      const rel = c.relations.find((r) => r.npcId === key);
      return rel ? rel.bond : 0;
    }
    case "stones": return c.stones;
    case "karma": return c.karma;
    case "shards": return Math.max(0, (state.mainline?.shards ?? 0) - (state.shardsAtLifeStart ?? 0));
    case "realm": return c.realmIdx;
    case "hp": return c.hp;
    case "mp": return c.mp;
    case "age": return c.age;
    default: return 0;
  }
}

function exprValue(state: GameState, c: Character, expr: MacroExpr): number {
  if (expr.kind === "num") return expr.value;
  if (expr.kind === "bool") return expr.value ? 1 : 0;
  return varValue(state, c, expr.path);
}

function compare(a: number, cmp: string, b: number): boolean {
  switch (cmp) {
    case "==": return a === b;
    case "!=": return a !== b;
    case ">=": return a >= b;
    case "<=": return a <= b;
    case ">": return a > b;
    case "<": return a < b;
    default: return false;
  }
}

/** 选项 if 条件宏求值：条件不成立 → 该选项在本待决事件里不呈现（presentDrawnEvent 过滤）。 */
export function macroConditionHolds(state: GameState, c: Character, text: string): boolean {
  const cond = parseConditionMacro(text, "ifMacro");
  return compare(varValue(state, c, cond.path), cond.cmp, exprValue(state, c, cond.expr));
}

function applySet(state: GameState, c: Character, stmt: Extract<MacroStmt, { type: "set" }>, notes: string[]): void {
  const [root, key] = stmt.path.split(".", 2) as [string, string | undefined];
  const rhs = exprValue(state, c, stmt.expr);
  const combine = (cur: number): number => (stmt.op === "=" ? rhs : stmt.op === "+=" ? cur + rhs : cur - rhs);
  if (root === "story" && key) {
    if (!state.flags) state.flags = {};
    const flagKey = `story.${key}`;
    const cur = varValue(state, c, stmt.path);
    const next = combine(cur);
    // 赋值表达式是 true/false 字面量且用 = 时存布尔，其余存数值。
    state.flags[flagKey] = stmt.op === "=" && stmt.expr.kind === "bool" ? stmt.expr.value : next;
    notes.push(`叙事变量 $${stmt.path} ${stmt.op} ${stmt.expr.kind === "var" ? "$" + stmt.expr.path : String(stmt.expr.kind === "bool" ? stmt.expr.value : stmt.expr.value)}（现 ${String(state.flags[flagKey])}）`);
    return;
  }
  if (root === "bond" && key) {
    const rel = c.relations.find((r) => r.npcId === key);
    if (!rel) { notes.push(`叙事变量 $${stmt.path} 未生效：尚未结识 ${npcById(key)?.name ?? key}，情谊无从记起`); return; }
    const before = rel.bond;
    rel.bond = Math.max(0, Math.min(100, Math.round(combine(before))));
    notes.push(`${rel.name}情谊 ${before} → ${rel.bond}`);
    return;
  }
  if (root === "stones") {
    const before = c.stones;
    c.stones = Math.max(0, Math.round(combine(before)));
    notes.push(`灵石 ${before} → ${c.stones}`);
    return;
  }
  if (root === "karma") {
    const before = c.karma;
    c.karma = Math.round(combine(before));
    notes.push(`业力 ${before} → ${c.karma}`);
    return;
  }
  notes.push(`叙事变量 $${stmt.path} 未生效：该变量只读`);
}

function runStmts(state: GameState, c: Character, stmts: readonly MacroStmt[], notes: string[]): void {
  for (const stmt of stmts) {
    if (stmt.type === "set") applySet(state, c, stmt, notes);
    else if (compare(varValue(state, c, stmt.path), stmt.cmp, exprValue(state, c, stmt.expr))) runStmts(state, c, stmt.body, notes);
  }
}

/** 执行一组选项宏，返回结算注记（无宏/无生效项时为空数组）。 */
export function executeMacros(state: GameState, c: Character, macros: readonly string[]): string[] {
  const notes: string[] = [];
  for (const text of macros) runStmts(state, c, parseMacros(text, "macros"), notes);
  return notes;
}

// ---------- U-585 钩子执行层 ----------

/** 钩子分发：一组声明逐个执行，返回结算注记。钩子名合法性已在内容加载期由 EVENT_HOOKS 登记校验。 */
export function dispatchEventHooks(state: GameState, c: Character, hooks: readonly EventHookCall[]): string[] {
  const notes: string[] = [];
  for (const hook of hooks) {
    if (hook.name === "seclusion") {
      const months = Math.max(1, Math.floor(hook.months ?? 1));
      advanceMonths(state, months);
      notes.push(`钩子「闭关」：时光推进 ${months} 个月（疗伤期、限时帖与一切按月走的安排都随之往前走）`);
    } else if (hook.name === "journey") {
      const locId = hook.locationId ?? "";
      const loc = locId ? (LOCATIONS.find((l) => l.id === locId)?.name ?? null) : null;
      if (!locId || !loc) { notes.push("钩子「远行」未生效：目的地不在地点表里"); continue; }
      const locDef = LOCATIONS.find((l) => l.id === locId)!;
      if (!locUnlocked(c, locDef, state.regionTickets)) { notes.push(`钩子「远行」未生效：「${loc}」尚未解锁，去不了`); continue; }
      const months = Math.max(1, Math.floor(hook.months ?? 1));
      c.locationId = locId;
      advanceMonths(state, months);
      notes.push(`钩子「远行」：启程前往「${loc}」，路上走了 ${months} 个月`);
    } else if (hook.name === "grudge") {
      const npcId = hook.npc ?? "";
      const npc = npcId ? npcById(npcId) : undefined;
      if (!npc) { notes.push("钩子「结仇」未生效：对方不在 NPC 名册里"); continue; }
      const bond = Math.max(1, Math.min(100, Math.floor(hook.bond ?? 30)));
      const existing = c.relations.find((r) => r.npcId === npcId);
      if (existing && existing.kind !== "enemy") {
        existing.kind = "enemy";
        existing.bond = Math.max(existing.bond, bond);
        notes.push(`钩子「结仇」：与${npc.name}反目成仇（仇怨 ${existing.bond}）——深了会来寻仇`);
      } else if (!existing) {
        addRelation(state, c, npcId, "enemy", bond, "由事件抉择结下的仇怨。");
        notes.push(`钩子「结仇」：与${npc.name}结下仇怨 ${bond}`);
      } else {
        existing.bond = Math.min(100, existing.bond + bond);
        notes.push(`钩子「结仇」：与${npc.name}的旧仇又深了一层（仇怨 ${existing.bond}）`);
      }
    }
  }
  return notes;
}
