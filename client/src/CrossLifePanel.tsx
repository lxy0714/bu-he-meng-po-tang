// 第 64 批跨世长卷面板（社交跨世簇 + 经济跨世簇）：
// U-223 道侣常驻、U-224 随行灵物、U-235 世情网、U-251
// 上世遗产、U-284 家园经营、U-285 跨世产业、U-312 整
// 世路线。全部按钮走 onCrossLife（api.crossLife），状态
// 不合时服务端记提示日志，面板只呈现 respond 下发的
// crossLife 段，不自算数值。

import type { CrossLifeArgs, State } from "./types";

type CrossLife = State["crossLife"];

const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const btnGold = "rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";

export function CrossLifePanel({ data, stones, busy, locked, onCrossLife }: {
  data: CrossLife;
  stones: number;
  busy: boolean;
  locked: boolean;
  onCrossLife: (args: CrossLifeArgs) => void;
}) {
  const dis = busy || locked;
  const p = data.partner;
  const comp = data.companion;
  const cohort = data.cohort;
  const home = data.home;

  return (
    <section aria-label="跨世长卷" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
      <h2 className="font-brush text-base font-black">跨世长卷 <span className="ml-1 align-middle text-[11px] font-normal text-[var(--dim)]">常驻道侣 · 灵物 · 世情 · 遗产 · 家园 · 产业 · 路线</span></h2>

      {/* ===== U-312 整世路线 ===== */}
      <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3">
        <p className="text-sm"><b>整世路线</b>
          {data.path.current
            ? <span className="ml-2 text-xs text-[var(--dim)]">本世走「{data.path.currentName}」{data.path.current === "trade" ? ` · 交易收益 +${data.path.bonusPct}%（修炼不变）` : ""} · 一世一选</span>
            : <span className="ml-2 text-xs text-[var(--dim)]">尚未择路 · 一世一选、落定不改</span>}
        </p>
        {!data.path.current && (
          <div className="mt-2 flex flex-wrap gap-2">
            {data.path.defs.map((d) => (
              <button key={d.id} type="button" disabled={dis} className={d.id === "trade" ? btnGold : btn}
                aria-label={`这一世走${d.name}路线：${d.desc}`}
                onClick={() => onCrossLife({ kind: "choosePath", pathId: d.id })}>{d.name}</button>
            ))}
          </div>
        )}
        {!data.path.current && <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">商道：精通商道、富甲一方——商铺月结毛利与交易坊/摆摊成交按 +{data.path.bonusPct}% 结算，修炼收益不变。闭关与行侠是另两条路，本批不另挂数值。</p>}
      </div>

      {/* ===== U-223 道侣常驻 / U-224 随行灵物 ===== */}
      <div className="mt-3 grid gap-2">
        <div className="rounded-[var(--radius)] bg-[var(--surface2)] p-3">
          <p className="text-sm"><b>道侣常驻</b>
            {p.has
              ? <span className="ml-2 text-xs text-[var(--dim)]">第 {p.fromLife} 世的{p.name} · 牵绊 {p.fate}/{p.fateThreshold}{p.reunitedThisLife ? " · 本世已重逢" : ""}</span>
              : <span className="ml-2 text-xs text-[var(--dim)]">暂无常驻 · 道侣牵绊达 {p.fateThreshold} 并走完一世，身份即跨世常驻</span>}
          </p>
          {p.has && !p.reunitedThisLife && (
            <div className="mt-2">
              <button type="button" disabled={dis} className={btnMain}
                aria-label={`循牵绊寻访${p.name}重逢：她是跨世常驻的道侣，重逢后以故人身份重续道侣之缘，情谊按牵绊折算为 ${p.reunionBond}`}
                onClick={() => onCrossLife({ kind: "seekPartner" })}>循牵绊寻访{p.name}（情谊折算 {p.reunionBond}）</button>
            </div>
          )}
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">常驻的是身份与牵绊：轮回不散、下一世以故人身份重逢；本世道侣加成仍按本世关系结算，两本账分开。</p>
        </div>

        <div className="rounded-[var(--radius)] bg-[var(--surface2)] p-3">
          <p className="text-sm"><b>随行灵物</b>
            {comp.has
              ? <span className="ml-2 text-xs text-[var(--dim)]">{comp.speciesName} · Lv{comp.level}/{comp.levelCap} · 相伴 {comp.lives} 世 · 寻宝反哺灵石 {comp.yieldPerMonth}/月</span>
              : <span className="ml-2 text-xs text-[var(--dim)]">尚未收服 · 山野之地（野地/飞瀑/边关/蓬莱）可收服，灵石 {comp.adoptStones}</span>}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {!comp.has && (
              <button type="button" disabled={dis || !comp.adoptHere || stones < comp.adoptStones} className={btnMain}
                aria-label={`收服随行灵物：灵石 ${comp.adoptStones}，须身在山野之地${comp.adoptHere ? "" : "（当前不在）"}，收服后等级整级跨世保留、只换主人`}
                onClick={() => onCrossLife({ kind: "adoptCompanion" })}>收服灵物（{comp.adoptStones}）</button>
            )}
            {comp.has && comp.level < comp.levelCap && (
              <button type="button" disabled={dis || stones < comp.trainStones} className={btn}
                aria-label={`培养灵物：灵石 ${comp.trainStones}，经验 ${comp.xp}，每 ${comp.xpPerLevel} 点经验升一级，满级 Lv${comp.levelCap}`}
                onClick={() => onCrossLife({ kind: "trainCompanion" })}>培养（{comp.trainStones} · 经验 {comp.xp}）</button>
            )}
          </div>
          {!comp.has && <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{comp.species.map((s) => s.name).join(" / ")}——哪只肯跟你走，看缘分。轮回后整级保留（与契约生物、御兽的折损口径不同）。</p>}
        </div>
      </div>

      {/* ===== U-251 上世遗产 ===== */}
      <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3">
        <p className="text-sm"><b>上世遗产</b>
          {cohort.has
            ? <span className="ml-2 text-xs text-[var(--dim)]">第 {cohort.fromLife} 世 · 弟子 {cohort.disciples.length} 人{cohort.sectName ? ` · 门派「${cohort.sectName}」` : ""}</span>
            : <span className="ml-2 text-xs text-[var(--dim)]">暂无遗产 · 上一世带出弟子或立下门派，轮回结算即记入此账</span>}
        </p>
        {cohort.has && (
          <div className="mt-2 grid gap-2">
            {cohort.disciples.map((d) => (
              <div key={d.name} className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 flex-1 text-xs">{d.name} <span className="text-[var(--dim)]">上世修为 {d.cult}{d.reunited ? " · 已重逢" : ""}</span></span>
                {!d.reunited && (
                  <button type="button" disabled={dis} className={btn}
                    aria-label={`与故人弟子${d.name}重逢：他会奉上孝敬灵石并与你印证修行`}
                    onClick={() => onCrossLife({ kind: "reuniteDisciple", name: d.name })}>重逢</button>
                )}
              </div>
            ))}
            {cohort.sectName && !cohort.outpostClaimed && (
              <div>
                <button type="button" disabled={dis} className={btnGold}
                  aria-label={`回上世门派「${cohort.sectName}」的遗留据点掘出积存：灵石 ${cohort.outpostStones}，只能掘一次`}
                  onClick={() => onCrossLife({ kind: "claimOutpost" })}>掘遗留据点（积存 {cohort.outpostStones}）</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== U-284 家园 / U-285 跨世产业 ===== */}
      <div className="mt-3 grid gap-2">
        <div className="rounded-[var(--radius)] bg-[var(--surface2)] p-3">
          <p className="text-sm"><b>家园经营</b>
            <span className="ml-2 text-xs text-[var(--dim)]">{home.level > 0 ? `${home.level}/${home.maxLevel} 级 · 产出灵石 ${home.yieldPerMonth}/月 · 每 ${home.oreCycleMonths} 月凝矿石 ${home.orePerCycle} 块` : "尚未动工"} · 轮回按 {home.keepPct}% 打折保留等级</span>
          </p>
          {home.level < home.maxLevel && (
            <div className="mt-2">
              <button type="button" disabled={dis || stones < home.nextCost} className={btnMain}
                aria-label={`建造家园到 ${home.level + 1} 级：灵石 ${home.nextCost}，建成后每月产出灵石与矿石材料，轮回打折保留`}
                onClick={() => onCrossLife({ kind: "buildHome" })}>{home.level === 0 ? "开建家园" : `扩建到 ${home.level + 1} 级`}（{home.nextCost}）</button>
            </div>
          )}
        </div>
        {data.estates.map((e) => (
          <div key={e.id} className="rounded-[var(--radius)] bg-[var(--surface2)] p-3">
            <p className="text-sm"><b>{e.name}</b>
              <span className="ml-2 text-xs text-[var(--dim)]">{e.level > 0 ? `${e.level}/${e.maxLevel} 级 · 产出灵石 ${e.yieldPerMonth}/月 · 死亡不清零` : "尚未置办 · 跨世资产、整级保留"}</span>
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{e.desc}</p>
            {e.level < e.maxLevel && (
              <div className="mt-2">
                <button type="button" disabled={dis || stones < e.nextCost} className={btn}
                  aria-label={`${e.level === 0 ? "置办" : "升阶"}${e.name}：灵石 ${e.nextCost}，置办后跨世保留、每月按等级产灵石`}
                  onClick={() => onCrossLife({ kind: "estateInvest", estateId: e.id })}>{e.level === 0 ? "置办" : `升到 ${e.level + 1} 级`}（{e.nextCost}）</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ===== U-235 世情网 ===== */}
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <p className="font-brush text-sm font-black">世情网 <span className="ml-1 font-song text-[11px] font-normal text-[var(--dim)]">NPC 之间自己过的日子 · 上限 {data.society.maxLinks} 条</span></p>
        {data.society.links.length === 0
          ? <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">世情尚未推演——日子往前走，世间的人会自己交友、结怨、相爱、成家，恩怨留在这张网上，谁与你有交情，见闻会记进编年史。</p>
          : (
            <div className="mt-2 grid gap-1.5">
              {data.society.links.map((l, i) => (
                <p key={i} className="text-xs leading-relaxed">
                  <b>{l.aName}</b> 与 <b>{l.bName}</b> · {l.kindLabel}
                  <span className="text-[var(--dim)]"> · 强度 {l.strength} · 自世界第 {l.sinceWorldYear} 年起</span>
                </p>
              ))}
            </div>
          )}
      </div>
    </section>
  );
}
