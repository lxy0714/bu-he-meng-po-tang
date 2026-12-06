// 第 66 批成长纵深面板：U-456 副职独立路线（主修—
// 修正—独立终点）、U-469 成长路径（六路并行 + 自选
// 擅长）、U-497 体修/法修双轨（九境之下的本境进度侧
// 重）。全部按钮走 onDeepGrowth（api.deepGrowth），面
// 板只呈现 respond 下发的 deepPaths 段、不自算数值。

import type { DeepGrowthArgs, State } from "./types";

type Deep = State["deepPaths"];

const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const btnGold = "rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const card = "rounded-[var(--radius)] bg-[var(--surface2)] p-3";

export function GrowthPathsPanel({ data, stones, busy, locked, onDeepGrowth }: {
  data: Deep;
  stones: number;
  busy: boolean;
  locked: boolean;
  onDeepGrowth: (args: DeepGrowthArgs) => void;
}) {
  const dis = busy || locked;
  const cr = data.craftRoute;
  const gp = data.growthPaths;
  const dt = data.dualTrack;

  return (
    <section aria-label="成长纵深" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
      <h2 className="font-brush text-base font-black">成长纵深 <span className="ml-1 align-middle text-[11px] font-normal text-[var(--dim)]">副职独立路线 · 成长路径 · 双轨成长</span></h2>

      {/* ===== U-456 副职独立路线 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>副职独立路线</b>
          <span className="ml-2 text-xs text-[var(--dim)]">{cr.currentId ? (cr.done ? "本世终点已达成" : "已定主修路线") : "未选路线"} · 代价：修炼 {cr.cultPenaltyPct}% · 路线门类收益 +{cr.yieldPct}%</span>
        </p>
        <div className="mt-2 grid gap-2">
          {cr.routes.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 text-xs"><b>{r.name}</b> <span className="text-[var(--dim)]">终点「{r.endpointName}」· 实操 {r.uses}/{r.endpointUses}{r.chosen ? (cr.done ? " · 已达成" : " · 本世主修") : ""}</span></span>
              {!cr.currentId && (
                <button type="button" disabled={dis} className={btn}
                  aria-label={`选${r.name}为本世副职独立路线：一世一选、落定不改；修炼速度 ${cr.cultPenaltyPct}%，${r.name}副职收益 +${cr.yieldPct}%，实操满 ${r.endpointUses} 次达终点${r.endpointName}、以副职成就结算本世（灵石 ${r.rewardStones}、传承点 ${r.rewardLegacy}）`}
                  onClick={() => onDeepGrowth({ kind: "chooseCraftRoute", routeId: r.id })}>选此路线</button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">与每世主修（轮换）不是一回事：独立路线一世一选、有自己的终点——不走正统修仙路线，也能成一世之名。</p>
      </div>

      {/* ===== U-469 成长路径 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>成长路径</b>
          <span className="ml-2 text-xs text-[var(--dim)]">擅长 +{gp.bonusPct}% · 其余 {gp.offPct}% · 转修灵石 {gp.switchCostStones} · 六路并行成长</span>
        </p>
        <div className="mt-2 grid gap-2">
          {gp.routes.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 text-xs"><b>{r.name}</b> <span className="text-[var(--dim)]">经验 {r.xp} · 第 {r.level} 里程{r.nextLevelXp > 0 ? ` · 下一里程 ${r.nextLevelXp}` : " · 已满"}{r.chosen ? " · 本世擅长" : ""}</span></span>
              {!r.chosen && (
                <button type="button" disabled={dis || (!!gp.currentId && stones < gp.switchCostStones)} className={gp.currentId ? btn : btnMain}
                  aria-label={gp.currentId ? `转修擅长为${r.name}：灵石 ${gp.switchCostStones}，${r.name}对应收益 +${gp.bonusPct}%、其余各路 ${gp.offPct}%，各路经验账不清空` : `选${r.name}为本世擅长路径：${r.desc}对应收益 +${gp.bonusPct}%、其余五路 ${gp.offPct}%`}
                  onClick={() => onDeepGrowth({ kind: "choosePath", routeId: r.id })}>{gp.currentId ? "转修此路" : "选为擅长"}</button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">六条路各有经验账：炼丹/炼器认副职实操、经商认商铺成交月、夺宝认斗法胜场、体修认修炼、魔修认业力深重时的斗法胜场——没选的那几条也在长，只是慢些。</p>
      </div>

      {/* ===== U-497 双轨成长 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>双轨成长</b>
          <span className="ml-2 text-xs text-[var(--dim)]">{dt.mode ? `本境进度：体魄 ${dt.body}/${dt.cap}「${dt.bodyBand}」· 神魂 ${dt.soul}/${dt.cap}「${dt.soulBand}」` : "未选轨道"} · 满档一路折判定 +{dt.bonusPerFull}</span>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {([["body", "体修·修命"], ["soul", "法修·修性"], ["dual", "双修"]] as const).map(([m, label]) => (
            <button key={m} type="button" disabled={dis || dt.mode === m} className={dt.mode === m ? btnGold : btn}
              aria-label={`选双轨轨道${label}：${m === "body" ? `修炼攒体魄线进度（${dt.bodyBands.join("—")}）` : m === "soul" ? `修炼攒神魂线进度（${dt.soulBands.join("—")}）` : "修炼时两线各攒一半"}，进度满档折斗法判定加成、升境归零；双轨只是九境之内的修法侧重`}
              onClick={() => onDeepGrowth({ kind: "setTrackMode", mode: m })}>{label}</button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">体修线（{dt.bodyBands.join("—")}）与神魂线（{dt.soulBands.join("—")}）只是本境内的进度档：升了境，两线归零重走——境界永远只有九境一套，没有第二张境界表。</p>
      </div>
    </section>
  );
}
