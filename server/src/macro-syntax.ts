// 第 61 批 U-551：叙事宏语法层（零依赖叶子模块——events-base 在
// 内容加载期用它校验宏写法，narrative.ts 在结算期用它执行；两边
// 共用同一份语法，写法与执行永不打架）。
//
// 借鉴 C-6 SugarCube 的变量宏：叙事内容里用「变量即状态」声明
// 数值变化与条件分支——
//   <<set $story.护送商队 = 1>>        给叙事变量赋值
//   <<set $bond.jin += 5>>             某位 NPC 情谊增减
//   <<set $stones -= 20>>              灵石增减
//   <<if $story.护送商队 >= 1>> … <<set …>> … <</if>>
// 可读变量：$story.<键>（叙事自著 flag，U-584）、$bond.<npcId>
// （该 NPC 当前情谊，未结识为 0）、$stones / $karma / $shards
// （本世主线碎片数）/ $realm（境界序号）/ $hp / $mp / $age。
// 可写变量：$story.*、$bond.*（须已结识）、$stones、$karma——
// 其余只读（写只读变量在加载校验期即拦下）。表达式只收数字字
// 面量、true/false 与单个 $变量（不做四则运算：宏是叙事层的赋
// 值与分支，不是第二套判定公式，数值口径仍归 actions）。

export type MacroExpr =
  | { kind: "num"; value: number }
  | { kind: "bool"; value: boolean }
  | { kind: "var"; path: string };

export type MacroStmt =
  | { type: "set"; path: string; op: "=" | "+=" | "-="; expr: MacroExpr }
  | { type: "if"; path: string; cmp: "==" | "!=" | ">=" | "<=" | ">" | "<"; expr: MacroExpr; body: MacroStmt[] };

const VAR_PATH = "[A-Za-z0-9_.\\u4e00-\\u9fff]+";
const SET_RE = new RegExp(`^set\\s+\\$(${VAR_PATH})\\s*(\\+=|-=|=)\\s*(.+)$`);
const IF_RE = new RegExp(`^if\\s+\\$(${VAR_PATH})\\s*(==|!=|>=|<=|>|<)\\s*(.+)$`);
const NUM_RE = /^-?\d+(?:\.\d+)?$/;
const VAR_RE = new RegExp(`^\\$(${VAR_PATH})$`);

export const READABLE_ROOTS: readonly string[] = ["story", "bond", "stones", "karma", "shards", "realm", "hp", "mp", "age"];
export const WRITABLE_ROOTS: readonly string[] = ["story", "bond", "stones", "karma"];

function rootOf(path: string): string {
  return path.split(".")[0] ?? "";
}

function parseExpr(raw: string, where: string): MacroExpr {
  const t = raw.trim();
  if (NUM_RE.test(t)) return { kind: "num", value: Number(t) };
  if (t === "true") return { kind: "bool", value: true };
  if (t === "false") return { kind: "bool", value: false };
  const m = VAR_RE.exec(t);
  if (m && m[1]) {
    if (!READABLE_ROOTS.includes(rootOf(m[1]))) throw new Error(`${where}: 未知变量 $${m[1]}（可读根只有 ${READABLE_ROOTS.join("/")}）`);
    return { kind: "var", path: m[1] };
  }
  throw new Error(`${where}: 表达式无法解析：「${t}」（只收数字、true/false 或单个 $变量）`);
}

/** 解析一段宏文本（可含多个 <<…>> 标签）为语句序列；语法错误抛 Error（带 where 定位）。 */
export function parseMacros(text: string, where: string): MacroStmt[] {
  const tags: string[] = [];
  const re = /<<([\s\S]*?)>>/g;
  let m: RegExpExecArray | null;
  let lastEnd = 0;
  while ((m = re.exec(text)) !== null) {
    const between = text.slice(lastEnd, m.index).trim();
    if (between) throw new Error(`${where}: 宏标签外混有正文「${between.slice(0, 20)}」——宏字段只放 <<…>> 标签`);
    tags.push((m[1] ?? "").trim());
    lastEnd = m.index + m[0].length;
  }
  const tail = text.slice(lastEnd).trim();
  if (tail) throw new Error(`${where}: 宏标签外混有正文「${tail.slice(0, 20)}」`);
  if (tags.length === 0) throw new Error(`${where}: 没有任何 <<…>> 宏标签`);
  let pos = 0;
  const parseBlock = (insideIf: boolean): MacroStmt[] => {
    const out: MacroStmt[] = [];
    while (pos < tags.length) {
      const tag = tags[pos]!;
      if (tag === "/if") {
        if (!insideIf) throw new Error(`${where}: <</if>> 没有配对的 <<if>>`);
        pos++;
        return out;
      }
      const setM = SET_RE.exec(tag);
      if (setM && setM[1] && setM[2]) {
        const path = setM[1];
        if (!WRITABLE_ROOTS.includes(rootOf(path))) throw new Error(`${where}: $${path} 只读，不可 <<set>>（可写根只有 ${WRITABLE_ROOTS.join("/")}）`);
        if ((rootOf(path) === "story" || rootOf(path) === "bond") && !path.includes(".")) throw new Error(`${where}: $${path} 须带子键（如 $story.某事 / $bond.<npcId>）`);
        out.push({ type: "set", path, op: setM[2] as "=" | "+=" | "-=", expr: parseExpr(setM[3] ?? "", where) });
        pos++;
        continue;
      }
      const ifM = IF_RE.exec(tag);
      if (ifM && ifM[1] && ifM[2]) {
        const path = ifM[1];
        if (!READABLE_ROOTS.includes(rootOf(path))) throw new Error(`${where}: 未知变量 $${path}`);
        pos++;
        const body = parseBlock(true);
        out.push({ type: "if", path, cmp: ifM[2] as MacroStmt extends { cmp: infer C } ? C : never, expr: parseExpr(ifM[3] ?? "", where), body });
        continue;
      }
      throw new Error(`${where}: 无法解析的宏标签 <<${tag}>>（只收 <<set $x op expr>>、<<if $x cmp expr>>、<</if>>）`);
    }
    if (insideIf) throw new Error(`${where}: <<if>> 没有配对的 <</if>>`);
    return out;
  };
  return parseBlock(false);
}

/** 校验一组宏（事件选项的 macros 字段）：逐条 parseMacros，任一非法即抛错。 */
export function validateMacros(macros: readonly string[], where: string): void {
  for (const text of macros) parseMacros(text, where);
}

/** 校验选项的 if 条件宏：必须是恰好一个 <<if …>> 标签（无正文体）。 */
export function parseConditionMacro(text: string, where: string): { path: string; cmp: string; expr: MacroExpr } {
  const tags = [...text.matchAll(/<<([\s\S]*?)>>/g)].map((x) => (x[1] ?? "").trim());
  if (tags.length !== 1 || text.replace(/<<[\s\S]*?>>/g, "").trim() !== "") {
    throw new Error(`${where}: if 条件宏必须是恰好一个 <<if $x cmp expr>> 标签`);
  }
  const m = IF_RE.exec(tags[0]!);
  if (!m || !m[1] || !m[2]) throw new Error(`${where}: if 条件宏无法解析：「${text}」`);
  if (!READABLE_ROOTS.includes(rootOf(m[1]))) throw new Error(`${where}: 未知变量 $${m[1]}`);
  return { path: m[1], cmp: m[2], expr: parseExpr(m[3] ?? "", where) };
}
