// 第 68 批收官面板：U-003 轮回营地（跨世积累、与洞
// 府并存分工）、有限轮回挑战（U-032 模式本体倒计时 /
// U-530 十一世飞升 / U-531 九世核心功法资粮清单 /
// U-327 以命换资源）、U-028 天道规则修饰器、飞升后
// 篇章（U-522 篇章 / U-176 仙界立宗二选一 / U-543 仙
// 界新地图新规则 / U-209 圣地庇护与复兴）。按钮只走
// onFinale（api.finale）；营地扩建只在轮回结算期可点
// （结算视图里另有一处同款入口，见 GameBoard 死亡分支）。

import type { FinaleArgs, State } from "./types";

type Finale = State["finale"];

const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
const btnGold = "rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const card = "rounded-[var(--radius)] bg-[var(--surface2)] p-3";

export function FinalePanel({ data, busy, locked, onFinale }: {
  data: Finale;
  busy: boolean;
  locked: boolean;
  onFinale: (args: FinaleArgs) => void;
}) {
  const dis = busy || locked;
  const camp = data.camp;
  const ch = data.challenge;
  const td = data.tiandao;
  const asc = data.ascension;
  const running = ch.status === "running";

  return (
    <section aria-label="收官长卷" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
      <h2 className="font-brush text-base font-black">收官长卷 <span className="ml-1 align-middle text-[11px] font-normal text-[var(--dim)]">轮回营地 · 有限轮回挑战 · 天道规则 · 飞升后篇章</span></h2>

      {/* ===== U-003 轮回营地 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>轮回营地</b>
          <span className="ml-2 text-xs text-[var(--dim)]">跨世积累的永久载体 · 与洞府并存分工（营地管跨世、洞府管本世）</span>
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          营地 {camp.level}/{camp.maxLevel} 级（累计投入传承点 {camp.invested}）——当前开局加成：下一世灵石 +{camp.startStones}、修为 +{camp.startCult}。
          {camp.nextLevel > 0
            ? `扩到 ${camp.nextLevel} 级需在轮回结算时投入 ${camp.nextCost} 点传承点（带回的资源），加成升至灵石 +${camp.nextStartStones}、修为 +${camp.nextStartCult}。`
            : "营地已满级。"}
          {camp.inSettlement
            ? `眼下正是轮回结算期：可支配传承点 ${camp.availableLegacy}。`
            : "营地只在轮回结算时扩建——这一世走完、进了结算，再回来投。"}
        </p>
        <button type="button" disabled={dis || !camp.canInvest} className={`mt-2 ${btnGold}`}
          aria-label={camp.canInvest ? `扩建轮回营地到 ${camp.nextLevel} 级：投入 ${camp.nextCost} 点传承点，下一世开局灵石 +${camp.nextStartStones}、修为 +${camp.nextStartCult}` : `扩建轮回营地不可用：${!camp.inSettlement ? "只在轮回结算期可扩建" : camp.nextLevel === 0 ? "营地已满级" : `传承点不足（需 ${camp.nextCost}、可支配 ${camp.availableLegacy}）`}`}
          onClick={() => onFinale({ kind: "campInvest" })}>扩建营地{camp.nextLevel > 0 ? ` → ${camp.nextLevel} 级（${camp.nextCost} 传承点）` : ""}</button>
      </div>

      {/* ===== 有限轮回挑战（U-032/U-530/U-531/U-327） ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>有限轮回挑战</b>
          <span className="ml-2 text-xs text-[var(--dim)]">可选挑战模式 · 一个入口、开局二选一终点 · 不开启时主模式无限轮回不受影响</span>
        </p>
        {!running && ch.status !== "won" && (
          <>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              {ch.status === "lost" ? "上一局额度走完、终点未至，局已结束。" : ch.status === "abandoned" ? "上一局已弃。" : "还没有开过局。"}
              选一个终点开局——倒计时自本世起算，命轮上同步可见。
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ch.goals.map((g) => (
                <button key={g.id} type="button" disabled={dis} className={btn}
                  aria-label={`开启有限轮回挑战，终点选「${g.name}」：${g.desc}`}
                  onClick={() => onFinale({ kind: "challengeStart", goalId: g.id })}>开局 · {g.name}（{g.lives} 世）</button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{ch.goals.map((g) => `${g.name}：${g.desc}`).join(" ")}</p>
          </>
        )}
        {ch.status === "won" && (
          <p className="mt-1 text-xs leading-relaxed text-[var(--accent)]">🏆 上一局「{ch.goalName}」已经达成——想再战，重新开局即可。</p>
        )}
        {running && (
          <>
            <p className="mt-1 text-xs leading-relaxed">
              进行中 · 终点「<b>{ch.goalName}</b>」：本局第 <b>{ch.runLife}</b>/{ch.livesLimit} 世，命轮倒计时余 <b>{ch.livesLeft}</b> 世。
              {ch.goalId === "core" && !ch.coreDone && " 核心功法在第九世才修得，前八世只攒资粮。"}
              {ch.pendingPack && " 有一包以命换来的资粮待下一世降生兑现。"}
            </p>
            {ch.goalId === "core" && (
              <div className="mt-2 grid gap-1">
                {ch.supplies.map((s) => (
                  <p key={s.key} className="text-[11px] text-[var(--dim)]">{s.met ? "✅" : "⬜"} {s.label}：{s.have}/{s.need}</p>
                ))}
                <div className="mt-1">
                  <button type="button" disabled={dis || ch.runLife < ch.livesLimit} className={btnGold}
                    aria-label={ch.runLife < ch.livesLimit ? `修核心功法${ch.coreName}不可用：须到本局第九世（现第 ${ch.runLife} 世）` : `修核心功法${ch.coreName}：第九世、资粮齐备则修成达成挑战，得传承点 ${ch.coreRewardLegacy}`}
                    onClick={() => onFinale({ kind: "coreCultivate" })}>第九世修《{ch.coreName.replace(/[《》]/g, "")}》{ch.runLife < ch.livesLimit ? `（第 ${ch.runLife}/9 世）` : ""}</button>
                </div>
              </div>
            )}
            <p className="mt-2 text-[11px] font-bold text-[var(--dim)]">以命换资源（仅挑战内）：兵解此身，换一包——这一世就此结束、计入倒计时。</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {ch.packs.map((p) => (
                <button key={p.id} type="button" disabled={dis} className={btn}
                  aria-label={`以命换资源 · ${p.name}：${p.desc}兵解后本世结束`}
                  onClick={() => onFinale({ kind: "tradeLife", packId: p.id })}>{p.name}</button>
              ))}
              <button type="button" disabled={dis} className={btn}
                aria-label="放弃本局有限轮回挑战：倒计时停下，主模式照旧"
                onClick={() => onFinale({ kind: "challengeAbandon" })}>弃局</button>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{ch.packs.map((p) => `${p.name}：${p.desc}`).join(" ")}</p>
          </>
        )}
      </div>

      {/* ===== U-028 天道规则修饰器 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>天道规则</b>
          <span className="ml-2 text-xs text-[var(--dim)]">高境界轮回的全局修饰器 · 只加规则变体、不改判定阈值</span>
        </p>
        {td.current ? (
          <p className="mt-1 text-xs leading-relaxed">
            本世规则 · <b>{td.current.name}</b>：{td.current.desc}
            <span className="text-[var(--dim)]">（斗法 {td.current.fightBonus >= 0 ? "+" : ""}{td.current.fightBonus} · 修炼 {td.current.cultPct >= 0 ? "+" : ""}{td.current.cultPct}% · 探索灵石 {td.current.explorePct >= 0 ? "+" : ""}{td.current.explorePct}%）</span>
          </p>
        ) : (
          <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
            本世没有天道修饰器。上一世止步境界达到序号 {td.reqRealmIdx}（化神）以上时，天道会在下一世降生时掷定一条全局规则，整世有效。
          </p>
        )}
      </div>

      {/* ===== 飞升后篇章（U-522/U-543/U-176/U-209） ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>飞升后篇章</b>
          <span className="ml-2 text-xs text-[var(--dim)]">飞升不是终点 · 仙界新地图 + 新规则 · 仙晶自成经济</span>
        </p>
        {!asc.ascended && (
          <>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              还没有哪一世飞升过。渡劫境（境界序号 {asc.reqRealmIdx}）时可在此白日飞升——飞升结算二选一：
              带走（世俗灵石按 {asc.carryRatePct}% 折仙晶随身、封顶 {asc.carryCap}，宗门从零起步）或留下（灵石清零，换仙界宗门根基：产出 +{asc.foundationYieldPct}%）。
              飞升的那一世按功成坐化论进轮回结算；仙身自此留在仙界，往后每一世都能经营这份家业。
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" disabled={dis || !asc.canAscend} className={btnGold}
                aria-label={asc.canAscend ? `飞升并带走世俗物资：灵石按 ${asc.carryRatePct}% 折作仙晶（现可带 ${asc.carryPreview}），宗门无根基加成；本世就此功成坐化` : `飞升不可用：须渡劫境（境界序号 ${asc.reqRealmIdx}）`}
                onClick={() => onFinale({ kind: "ascend", choice: "carry" })}>飞升 · 带走（仙晶 +{asc.carryPreview}）</button>
              <button type="button" disabled={dis || !asc.canAscend} className={btnGold}
                aria-label={asc.canAscend ? `飞升并留下一切：灵石清零，换仙界宗门根基（产出 +${asc.foundationYieldPct}%）；本世就此功成坐化` : `飞升不可用：须渡劫境（境界序号 ${asc.reqRealmIdx}）`}
                onClick={() => onFinale({ kind: "ascend", choice: "leave" })}>飞升 · 留下（宗门根基）</button>
            </div>
          </>
        )}
        {asc.ascended && (
          <>
            <p className="mt-1 text-xs leading-relaxed">
              已于第 {asc.ascendedLife} 世飞升（{asc.choice === "carry" ? "带走世俗物资" : "留下一切、宗门有根基"}）——仙晶 <b>{asc.crystals}</b>，宗门月结净产 {asc.monthlyNet >= 0 ? "+" : ""}{asc.monthlyNet}/月（产出 {asc.monthlyGross} − 俸 {asc.monthlyUpkeep}）。
              {asc.hurtLeft > 0 && ` 真灵静养中（余 ${asc.hurtLeft} 个月），仙界行走暂停。`}
            </p>
            <div className="mt-2 grid gap-1.5">
              {asc.chapters.map((cp) => (
                <div key={cp.title} className="rounded-[var(--radius)] bg-[var(--surface)] p-2.5">
                  <p className="text-xs"><b>{cp.title}</b>{!cp.unlocked && <span className="ml-2 text-[var(--dim)]">未揭开</span>}</p>
                  {cp.unlocked && <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--dim)]">{cp.text}</p>}
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[var(--dim)]">{asc.rules.join(" ")}</p>

            <p className="mt-3 text-xs font-bold text-[var(--dim)]">仙界宗门 · 立宗经营（飞升后规则结算）</p>
            <div className="mt-1.5 grid gap-2">
              {asc.facilities.map((f) => (
                <div key={f.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface)] p-2.5">
                  <span className="min-w-0 flex-1 text-[11px]"><b>{f.name}</b> {f.level} 级 · 月产仙晶 {f.yieldNow} <span className="text-[var(--dim)]">{f.desc}</span></span>
                  <button type="button" disabled={dis || asc.crystals < f.cost} className={btn}
                    aria-label={asc.crystals >= f.cost ? `把${f.name}升到 ${f.level + 1} 级：耗仙晶 ${f.cost}` : `升${f.name}不可用：需仙晶 ${f.cost}、现有 ${asc.crystals}`}
                    onClick={() => onFinale({ kind: "buildFacility", facilityId: f.id })}>升级（{f.cost} 仙晶）</button>
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface)] p-2.5">
                <span className="min-w-0 flex-1 text-[11px]"><b>门下弟子</b> {asc.disciples}/{asc.discipleCap} 人 <span className="text-[var(--dim)]">每名月产与月俸见宗门月结；上限随设施总等级涨</span></span>
                <button type="button" disabled={dis || asc.crystals < asc.discipleCost || asc.disciples >= asc.discipleCap} className={btn}
                  aria-label={asc.disciples >= asc.discipleCap ? `招收弟子不可用：已满 ${asc.discipleCap} 人，先升级设施` : asc.crystals < asc.discipleCost ? `招收弟子不可用：需仙晶 ${asc.discipleCost}、现有 ${asc.crystals}` : `招收一名仙界弟子：耗仙晶 ${asc.discipleCost}`}
                  onClick={() => onFinale({ kind: "recruitDisciple" })}>招收弟子（{asc.discipleCost} 仙晶）</button>
              </div>
            </div>

            <p className="mt-3 text-xs font-bold text-[var(--dim)]">{asc.sanctuary.name} · 庇护与复兴</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{asc.sanctuary.desc}</p>
            {!asc.sanctuary.entered ? (
              <button type="button" disabled={dis} className={`mt-1.5 ${btn}`}
                aria-label={`进入${asc.sanctuary.name}：得庇护（仙界行走失败不伤真灵），复兴进度按月积、按世结`}
                onClick={() => onFinale({ kind: "enterSanctuary" })}>入圣地</button>
            ) : (
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="text-[11px]">复兴进度 {asc.sanctuary.progress}/{asc.sanctuary.progressCap}（庇护 +{asc.sanctuary.shelterPerMonth}/月 · {asc.sanctuary.perLifeText}）· 已反攻 {asc.sanctuary.counterattacks} 次</span>
                <button type="button" disabled={dis || !asc.sanctuary.canCounterattack} className={btnGold}
                  aria-label={asc.sanctuary.canCounterattack ? `圣地反攻：耗复兴进度 ${asc.sanctuary.counterCost}，夺回仙晶 ${asc.sanctuary.counterReward}` : `圣地反攻不可用：复兴进度须满 ${asc.sanctuary.progressCap}（现 ${asc.sanctuary.progress}）`}
                  onClick={() => onFinale({ kind: "counterattack" })}>反攻（+{asc.sanctuary.counterReward} 仙晶）</button>
              </div>
            )}

            <p className="mt-3 text-xs font-bold text-[var(--dim)]">仙界地图 · 行走（失败伤真灵、静养 {asc.hurtMonths} 月；圣地庇护免伤）</p>
            <div className="mt-1.5 grid gap-2">
              {asc.locations.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface)] p-2.5">
                  <span className="min-w-0 flex-1 text-[11px]"><b>{l.name}</b> <span className="text-[var(--dim)]">检定 {l.effDc}（原 {l.dc}，神识折算）· 收获 {l.gainText} 仙晶。{l.desc}</span></span>
                  <button type="button" disabled={dis || asc.hurtLeft > 0} className={btn}
                    aria-label={asc.hurtLeft > 0 ? `行走${l.name}不可用：真灵静养中（余 ${asc.hurtLeft} 个月）` : `行走仙界${l.name}：检定 ${l.effDc}，成则得 ${l.gainText} 仙晶，败则真灵受损静养 ${asc.hurtMonths} 月（圣地庇护免伤）`}
                    onClick={() => onFinale({ kind: "exploreImmortal", locationId: l.id })}>行走</button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
