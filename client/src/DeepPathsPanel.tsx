// 第 66 批主线纵深面板：U-507 冥界轮回之秘（十八重
// 地狱 + 无间炼狱，世界观明线展示）、U-517 三条分支
// 主线（造化至宝贯穿始终）、U-542 轮回之主（Q33：
// 只做目标展示与发布者设定、无新系统）。按钮只走
// onDeepMainline（api.deepMainline）的分支推进与至宝
// 现世；冥界与轮回之主两节纯展示、无按钮。

import type { DeepMainlineArgs, State } from "./types";

type Deep = State["deepPaths"];

const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
const btnGold = "rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const card = "rounded-[var(--radius)] bg-[var(--surface2)] p-3";

export function DeepPathsPanel({ data, busy, locked, onDeepMainline }: {
  data: Deep;
  busy: boolean;
  locked: boolean;
  onDeepMainline: (args: DeepMainlineArgs) => void;
}) {
  const dis = busy || locked;
  const uw = data.underworld;
  const br = data.branches;
  const lord = data.lord;

  return (
    <section aria-label="主线纵深" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
      <h2 className="font-brush text-base font-black">主线纵深 <span className="ml-1 align-middle text-[11px] font-normal text-[var(--dim)]">冥界明线 · 三分支主线 · 轮回之主</span></h2>

      {/* ===== U-517 三条分支主线 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>三条分支主线</b>
          <span className="ml-2 text-xs text-[var(--dim)]">造化至宝贯穿始终 · 三线走完合流现世</span>
        </p>
        <div className="mt-2 grid gap-2">
          {br.defs.map((b) => (
            <div key={b.id} className="rounded-[var(--radius)] bg-[var(--surface)] p-2.5">
              <p className="text-xs"><b>{b.name}</b> <span className="text-[var(--dim)]">{b.doneStages}/{b.totalStages} 阶段 · {b.desc}</span></p>
              {b.clues.map((cl, i) => (
                <p key={i} className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">🔎 {cl}</p>
              ))}
              {b.nextTitle && (
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="min-w-0 flex-1 text-[11px] text-[var(--dim)]">下一阶段「{b.nextTitle}」· {b.nextReqText}</span>
                  <button type="button" disabled={dis || !b.ready} className={btn}
                    aria-label={b.ready ? `推进分支主线${b.name}的阶段「${b.nextTitle}」：${b.nextText}走完揭一片造化至宝线索` : `推进${b.name}「${b.nextTitle}」不可用：${b.nextReqText}未满足`}
                    onClick={() => onDeepMainline({ kind: "advanceBranch", branchId: b.id })}>推进此阶段</button>
                </div>
              )}
            </div>
          ))}
        </div>
        {br.allDone && !br.treasureClaimed && (
          <div className="mt-2">
            <button type="button" disabled={dis} className={btnGold}
              aria-label={`迎造化至宝现世：三条分支全部走完、线索合流，${br.treasureName}现世，得灵石 ${br.rewardStones}、传承点 ${br.rewardLegacy}（一生一次）`}
              onClick={() => onDeepMainline({ kind: "claimTreasure" })}>迎「{br.treasureName}」现世</button>
          </div>
        )}
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{br.treasureClaimed ? `「${br.treasureName}」已经现世——${br.treasureDesc}` : "每条分支逐阶段推进、每阶段揭一片至宝线索；三条线缺一不可。"}</p>
      </div>

      {/* ===== U-507 冥界轮回之秘 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>冥界 · 轮回之秘</b>
          <span className="ml-2 text-xs text-[var(--dim)]">十八重地狱 · 明线进度 {uw.progress}（历世 + 碎片）</span>
        </p>
        <div className="mt-2 grid gap-1.5">
          {uw.chapters.map((ch, i) => (
            <div key={i} className="rounded-[var(--radius)] bg-[var(--surface)] p-2">
              <p className="text-xs font-bold">{ch.unlocked ? ch.name : `第${i + 1}重 · 未揭`}</p>
              {ch.unlocked
                ? <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{ch.text}</p>
                : <p className="mt-0.5 text-[11px] text-[var(--dim)]">明线进度达到 {i + 1} 后揭开（历世之数 + 前世碎片）。</p>}
            </div>
          ))}
          <div className="rounded-[var(--radius)] bg-[var(--ink)] p-2 text-[var(--on-ink)]">
            <p className="text-xs font-bold">{uw.abyss.unlocked ? uw.abyss.name : "十八重之下 · 未揭"}</p>
            {uw.abyss.unlocked
              ? <p className="mt-0.5 text-[11px] leading-relaxed">{uw.abyss.text}</p>
              : <p className="mt-0.5 text-[11px]">十八重全揭 + 前世碎片 {uw.abyss.shards}/{uw.abyss.shardNeed} 后揭开。</p>}
          </div>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">轮回不是藏在结算里的机制，是六界摆在明面上的秩序——冥界章节随主线进度逐章揭开，只做世界观明线。</p>
      </div>

      {/* ===== U-542 轮回之主（目标展示） ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>{lord.name}</b>
          <span className="ml-2 text-xs text-[var(--dim)]">任务发布者 · 当前刻度「{lord.stageLabel}」{lord.nextLabel ? ` · 下一刻度「${lord.nextLabel}」` : ""}</span>
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{lord.desc}</p>
        <div className="mt-2 grid gap-1.5">
          {lord.tasks.map((t, i) => (
            <p key={i} className="text-[11px] leading-relaxed"><b>{t.title}</b> <span className="text-[var(--dim)]">{t.text}</span></p>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed"><b>后期目标 · 斩断因果</b> <span className="text-[var(--dim)]">{lord.stageText}</span></p>
      </div>
    </section>
  );
}
