// 第 61 批 U-580：修为折算的分布运算建模（来源 C-15 icepool
// 「数值即对象」思路）：轮回结算里「境界修为折算（只留一成）+
// 本命法宝加成 + 承世玉叠加」一类折算不再散写成一堆 if/else，
// 而是把待折算的量看作一个可运算的分布值（Conversion），依次
// 套用具名算子（比例缩放 scale / 向下取整 floor / 封顶 cap /
// 通道关闭 zero），每一步都记进 trace（算子名 + 前后值），结
// 算口径可单测、可验算、可在结算页/日志里逐项对账。
//
// 红线：本模块只改建模写法——折算比例与加成数值一字不动。
// actions-life 的继承修为链（Q3 比例 → U-065 通道关闭 → U-128
// 转世形态比例）与 reincarnation 的永久池/星蕴配额链（每点步
// 长 → 每世封顶）都改走本模块，batch61test 以改前的字面公式
// 做全矩阵等价验算，任一格不一致即失败。

export interface ConvStep { op: string; label: string; before: number; after: number }

export interface Conversion {
  readonly value: number;
  readonly steps: readonly ConvStep[];
  /** 按比例缩放（保底/加成等乘区），不取整——取整是独立算子。 */
  scale(label: string, factor: number): Conversion;
  /** 整除折算（配额步长）：用真除法不用乘倒数——乘倒数在整除
   * 边界会因浮点误差差出 1（如 9×(1/3) 略小于 3），与原公式的
   * total/perPoint 逐字等价只能靠真除法保证。 */
  divide(label: string, divisor: number): Conversion;
  /** 向下取整（修为/点数皆整数口径）。 */
  floor(label: string): Conversion;
  /** 封顶（每世上限类口径）。 */
  cap(label: string, max: number): Conversion;
  /** 通道关闭：整条折算归零（U-065 抉择选天赋/法宝时修为通道关闭）。 */
  zero(label: string): Conversion;
}

function makeConversion(value: number, steps: readonly ConvStep[]): Conversion {
  const push = (op: string, label: string, after: number): Conversion =>
    makeConversion(after, [...steps, { op, label, before: value, after }]);
  return {
    value,
    steps,
    scale: (label, factor) => push("scale", label, value * factor),
    divide: (label, divisor) => push("divide", label, value / divisor),
    floor: (label) => push("floor", label, Math.floor(value)),
    cap: (label, max) => push("cap", label, Math.min(max, value)),
    zero: (label) => push("zero", label, 0),
  };
}

/** 一条折算的起点：原始量（如死者总修为）。 */
export function conversionOf(value: number): Conversion {
  return makeConversion(value, []);
}

/**
 * 继承修为折算链（actions-life reincarnate 的落定公式，逐字等价）：
 * 起点 = 死者总修为 → ×Q3 继承比例（recommended 一成 / generous
 * 三成 / 其余 0）→ 取整 →（U-065 抉择关通道时归零）→ ×转世形态
 * 比例（U-128：魔化/残魂打折、凡人 100%）→ 取整。
 * focusClosed 时顺序与原代码一致：原代码是先按 focus 判 0 再乘
 * 形态比例——归零后乘任何比例仍是 0，两序等价，此处把 zero 记
 * 在形态缩放之前以便 trace 读作「先关通道、再论形态」。
 */
export function inheritanceConversion(totalCultivation: number, inheritRate: number, formPct: number, focusClosed: boolean): Conversion {
  let conv = conversionOf(totalCultivation)
    .scale(`继承比例 ×${inheritRate}`, inheritRate)
    .floor("继承基数取整");
  if (focusClosed) conv = conv.zero("抉择关闭修为通道（U-065）");
  return conv
    .scale(`转世形态比例 ×${formPct}%`, formPct / 100)
    .floor("形态折算取整");
}

/**
 * 配额折算链（reincarnation 的永久属性池 / 星蕴图每世入账，逐字
 * 等价）：起点 = 死者总修为 → ÷每点步长（divide 真除法）→ 取
 * 整 → 每世封顶。
 */
export function quotaConversion(totalCultivation: number, perPoint: number, perLifeCap: number, label: string): Conversion {
  return conversionOf(totalCultivation)
    .divide(`${label}步长 ÷${perPoint}`, perPoint)
    .floor(`${label}取整`)
    .cap(`${label}每世封顶 ${perLifeCap}`, perLifeCap);
}
