// 轮回结算面板：评级、传承点赎回、下一世降生抽选。

import { useEffect, useRef, useState } from "react";
import { actionFields } from "./fields";
import type { Actions } from "../../server/src/actions";
import type { Character, DrawField, PointsAttr, State } from "./types";
import { KEEPSAKE_ARTIFACTS, TREASURE_OPTIONS, tribulationImg } from "./display-data";
import { Seal, ageTextOf } from "./widgets";
import { BirthDrawPanel } from "./BirthDrawPanel";
import { PointsAllocator } from "./PointsAllocator";

// ---------- reincarnation settlement ----------

// 输入框的限制（长度等）直接取自服务端动作的请求 schema，与服务端
// 校验同源、不再手写（平台 v29 口径）。
const FIELDS = actionFields<typeof Actions>();

// 与服务端 buildReincarnation 的判定优先级保持一致：Q3 极端规则 >
// Q7 显式改选的按境界判定 > Q12 定稿公式。
export function memoryPreview(c: Character, q3: string, q7: string): string {
  const cause = c.deathCause ?? "";
  if (q3 === "artifact_only") return "按「只留法宝」之规（游戏规则 Q3）：记忆必封印，只剩本命法宝认得你";
  if (q3 === "memory_only") return "按「只留记忆」之规（游戏规则 Q3）：记忆必定保留，修为清零重来";
  if (cause.includes("走火入魔")) return "死于走火入魔，魂飞魄散——记忆全失（保留率 0%），本命法宝碎裂";
  // U-617：镇魂类法宝（镇魂塔）——持有且未封存（陨落时境界已达
  // 门槛）时保留率加配置百分点，与服务端结算同口径。
  const artPct = !c.artifactSealed ? (c.artifactMemoryPct ?? 0) : 0;
  if (q7 === "by_realm") {
    if (cause.includes("寿元") || cause.includes("坐化")) return "按 Q7「按境界判定」：坐化全留——记忆必定保留";
    if (c.realmIdx >= 3) return "按 Q7「按境界判定」：元婴以上全留——记忆必定保留";
    if (c.realmIdx >= 1) return `按 Q7「按境界判定」：筑基/金丹留七成——保留率 ${Math.min(100, 70 + artPct)}%${artPct ? `（含「${c.artifactName}」镇魂 +${artPct}%）` : ""}`;
    return `按 Q7「按境界判定」：炼气留四成——保留率 ${Math.min(100, 40 + artPct)}%${artPct ? `（含「${c.artifactName}」镇魂 +${artPct}%）` : ""}`;
  }
  const realmBonus = c.realmIdx * 5;
  const talentBonus = c.talentIds.includes("t_memory") ? 10 : 0;
  const pct = (base: number) => Math.min(50, base + realmBonus + talentBonus + artPct);
  const tail = `（Q12：基础 + 境界加成 ${realmBonus}%${talentBonus ? " + 宿慧深种 10%" : ""}${artPct ? ` + 「${c.artifactName}」镇魂 ${artPct}%` : ""}，封顶 50%）`;
  if (cause.includes("寿元") || cause.includes("坐化")) return `寿终坐化——保留率 ${pct(30)}%${tail}`;
  if (cause.includes("陨落")) return `战死陨落——保留率 ${pct(10)}%${tail}`;
  return `横死——保留率 ${pct(0)}%${tail}`;
}

export function ReincarnationPanel({ state, busy, prepareFailed, onPrepare, onAllocatePoints, onResetDraw, onBuyBoon, onKeepsake, onSelectFreeTechnique, onSelectCorpseRebirth, onConfirm, onDraw, drawing, onChoice, onTalents }: {
  state: State;
  busy: boolean;
  prepareFailed: boolean;
  onPrepare: () => void;
  onAllocatePoints: (attr: PointsAttr, delta: number) => void;
  onResetDraw: () => void;
  onBuyBoon: (boonId: string) => void;
  onKeepsake: (kind: "artifact" | "technique" | "treasure", id: string, locationId?: string) => void;
  onSelectFreeTechnique: (id: string) => void;
  onSelectCorpseRebirth: () => void;
  onConfirm: (name: string) => void;
  onDraw: () => void;
  drawing: boolean;
  onChoice: (field: DrawField, random: boolean, value?: string) => void;
  onTalents: (ids: string[]) => void;
}) {
  const c = state.character;
  const re = state.reincarnation;
  const draw = state.birthDraw;
  const [nextName, setNextName] = useState("");
  // 自动结算防重复守卫（修 React #185 更新深度超限）：onPrepare 由上层
  // 每次渲染新建，直接进 effect 依赖会让「已死且未结算」期间每次渲染都
  // 重发一次 prepare，mutation 状态变化又触发渲染，形成更新循环。这里
  // 回调只经 ref 持有最新值，effect 只依赖事实本身；同一世只自动发
  // 一次（按 lifeNo 记守卫），prepare 失败后放开守卫，改由下方
  // 「打开轮回结算」按钮手动重试（按钮直调 onPrepare，不经守卫）。
  const prepareRef = useRef(onPrepare);
  prepareRef.current = onPrepare;
  const autoFiredFor = useRef<number | null>(null);
  const deadNoSettlement = !!c?.dead && !re;
  const lifeNo = c?.lifeNo;
  useEffect(() => {
    if (prepareFailed) { autoFiredFor.current = null; return; }
    if (!deadNoSettlement || busy || lifeNo === undefined) return;
    if (autoFiredFor.current === lifeNo) return;
    autoFiredFor.current = lifeNo;
    prepareRef.current();
  }, [deadNoSettlement, lifeNo, prepareFailed, busy]);
  if (!c) return null;
  const q2Lock = state.settings.q2.value;
  const lockedRoot = q2Lock === "waste_root" ? "waste" : q2Lock === "reborn" ? "heaven" : null;
  const realmText = `${state.realmNames[c.realmIdx] ?? "炼气"}·${state.stageNames[c.stageIdx] ?? "初期"}`;
  const inheritPreview = Math.floor(c.totalCultivation * (state.settings.q3.value === "generous" ? 0.3 : state.settings.q3.value === "recommended" ? 0.1 : 0));
  const budget = re ? c.legacyPoints + re.legacyEarned : c.legacyPoints;
  const keptCost = re?.keptCost ?? 0;

  return (
    <section aria-label="轮回结算" className="fade-slide-in overflow-hidden rounded-[var(--radius)] border-2 border-[var(--gold)] bg-[var(--surface)]">
      <div className="relative">
        <img src={tribulationImg} alt="雷云压顶的陨落之景" className="h-36 w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-8">
          <p className="font-brush text-xl font-black text-white">第{c.lifeNo}世 · 陨落</p>
          <p className="text-sm text-white/90">{c.deathCause}。享年 {ageTextOf(c)}，止步 {realmText}。</p>
        </div>
      </div>

      {!re ? (
        <div className="p-4 text-center">
          <p className="text-sm text-[var(--dim)]">正在结算这一世的因果…</p>
          <button type="button" disabled={busy} onClick={onPrepare} className="mt-3 rounded-full bg-[var(--gold)] px-5 py-2.5 font-brush text-base font-black text-[var(--on-bright)] disabled:opacity-40"><Seal ch="轮" /> 打开轮回结算</button>
        </div>
      ) : (
        <div className="space-y-4 p-4">
          {/* 评级与传承点 */}
          <div className="grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-xl bg-[var(--surface2)] p-2.5"><p className="font-brush text-lg font-black text-[var(--seal)]">{re.grade} 级</p><p className="text-xs text-[var(--dim)]">本世评级</p></div>
            <div className="rounded-xl bg-[var(--surface2)] p-2.5"><p className="font-brush text-lg font-black">+{re.legacyEarned}</p><p className="text-xs text-[var(--dim)]">传承点（余 {budget - keptCost}）</p></div>
            <div className="rounded-xl bg-[var(--surface2)] p-2.5"><p className="font-brush text-lg font-black">{inheritPreview}</p><p className="text-xs text-[var(--dim)]">继承修为{state.settings.q3.value === "generous" ? "（留三成）" : state.settings.q3.value === "recommended" ? "（留一成）" : "（不留）"}</p></div>
          </div>
          {/* #54：传承点结算明细——四项具名分项之和恒等于上方
              「传承点 +N」，赎回支出在降生时另扣，余额变动逐项
              可对。#54 前生成的旧结算分项为 0、和不等于总数时
              整行不显示（不追溯拆分）。 */}
          {re.legacyRealmPoints + re.legacyStagePoints + re.legacyGradePoints + re.legacyArtifactBonus === re.legacyEarned && re.legacyEarned > 0 && (
            <p className="rounded-xl bg-[var(--surface2)] p-3 text-sm">传承点明细：境界点 <b>+{re.legacyRealmPoints}</b>（止步 {realmText}）+ 阶段点 <b>+{re.legacyStagePoints}</b> + 评级加成 <b>+{re.legacyGradePoints}</b>（{re.grade} 级）{re.legacyArtifactBonus > 0 && <> + 法宝加成 <b>+{re.legacyArtifactBonus}</b>（「{re.legacyArtifactName}」余泽）</>} = <b>+{re.legacyEarned}</b>，降生时入账；下方赎回保留的支出另扣，传承点余额变动与此明细逐项对齐。</p>
          )}
          <p className="rounded-xl bg-[var(--gold-soft)] p-3 text-sm">记忆判定：{re.memoryNote}</p>
          {/* U-424：道蕴珠独立于本次结算——继承只按未封印修为算
              （封印当刻已扣出留存基数，上方「继承修为」不含它），
              珠子跨世存续、不打折，来世到封存地全额寻回。 */}
          {state.daoyunBead && (
            <p className="rounded-xl bg-[var(--surface2)] p-3 text-sm">道蕴珠：第{state.daoyunBead.sealedLife}世封于「{state.daoyunBead.locationName}」的 <b>{state.daoyunBead.amount}</b> 点修为独立于本次结算之外——继承只按未封印的修为算（上方「继承修为」已不含它），珠子跨世存续、不打折、不消失；来世亲自到「{state.daoyunBead.locationName}」，即可全额寻回。</p>
          )}
          <p className="rounded-xl bg-[var(--accent-soft)] p-3 text-sm">轮回点：本世结算按 {re.grade} 级档位发放 <b>+{re.pointsEarned}</b>，当前余 <b>{state.reincarnationPoints}</b> 点——在下方「轮回点 · 开局分配」里给下一世加初始属性、重置天赋与灵根，或购入「再战天道」强化项，与传承点不混用。</p>
          {re.shardPointsEarned > 0 && (
            <p className="rounded-xl bg-[var(--accent-soft)] p-3 text-sm">主线轮回点：本世新集记忆碎片 <b>{re.shardsThisLife}</b> 枚（前世之谜），按碎片档另发放 <b>+{re.shardPointsEarned}</b>，已与评级发放同池入账（上方余额已含）。</p>
          )}
          {re.artifactShattered && (
            <p className="rounded-xl border-2 border-[var(--red)] bg-[var(--surface)] p-3 text-sm font-bold text-[var(--red)]">走火入魔 · 魂飞魄散：本命法宝已碎裂——下方「本命法宝」类不可赎回；功法与遗藏不受影响。</p>
          )}
          {/* U-627：下一世灵根为无灵根时，引气类功法已不在赎回/免费带走候选里（服务端过滤），此处明示口径 */}
          {re.noRootNext && (
            <p className="rounded-xl border-2 border-[var(--gold)] bg-[var(--surface)] p-3 text-sm font-bold">无灵根，无法引气：下一世天生无灵根、感应不到灵气——引气类（法修）功法不可带走，已不在下方候选里；只能带走体修类功法。若一门体修功法都没带走，下一世将自带凡阶体修《凡骨锻体篇》起步、改走炼体。在下方降生抽选里换掉无灵根，候选即恢复。</p>
          )}

          {/* U-614 图鉴免费带走：图鉴里曾精通的功法凭精通印记带走
              一门，不花传承点；图鉴无曾精通时整区不显示（与法宝挑
              选区同口径）。待遇按结算时印记强度换算：印记越深，下
              一世开局层数起点与增长加成越高。已选的那一门会从
              下方赎回候选里消失（服务端下发时过滤）。U-626：候选
              卡带品阶标识，开局起点按层数呈现。 */}
          {re.freeTechniqueCandidates.length > 0 && (
            <fieldset>
              <legend className="text-sm font-bold">图鉴免费带走 · 精通印记（不花传承点，限一门）</legend>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                知识图鉴里曾臻精通的功法，凭精通印记可直接带走一门：下一世开局即会、成为修习中功法，按印记深浅起步重学（开局层数与增长加成见各卡）。印记会随世变淡：哪一世没再精通它，它就淡一些，练得越接近修满淡得越少；淡到底也只余下限微光、永不消失。已免费带走的那一门不再出现在下方赎回候选里，传承点账目不受影响。
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {re.freeTechniqueCandidates.map((f) => {
                  const chosen = re.freeTechniqueId === f.id;
                  const segs = Math.round(f.imprint / 20);
                  const startText = `第 ${f.startLayer} 层（本层 ${f.startLayerPoints}/${f.pointsPerLayer} 点）`;
                  return (
                    <button key={f.id} type="button" disabled={busy}
                      aria-pressed={chosen}
                      aria-label={`${chosen ? "取消免费带走" : "免费带走"}${f.name}，${f.grade}阶功法，精通印记${f.imprintLabel}，下一世开局${startText}、增长 +${f.gainBonusPct}%`}
                      onClick={() => onSelectFreeTechnique(f.id)}
                      className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                      <span className="glyph-tile text-2xl" aria-hidden>法</span>
                      <span className="mt-1 block font-song text-sm font-bold">{f.name}</span>
                      <span className="mt-0.5 inline-block rounded bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--on-ink)]">{f.grade}阶</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{f.desc}</span>
                      <span className="mt-1.5 flex items-center justify-center gap-0.5" aria-hidden>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <span key={i} className={`h-1.5 w-4 rounded-full ${i < segs ? "bg-[var(--seal)]" : "bg-[var(--border)]"}`} />
                        ))}
                      </span>
                      <span className="mt-1 block text-[11px] font-bold text-[var(--seal)]">{f.imprintLabel} · 印记 {Number.isInteger(f.imprint) ? f.imprint : f.imprint.toFixed(1)}/100</span>
                      <span className="mt-0.5 block text-[11px] font-bold text-[var(--gold)]">{chosen ? `✓ 免费带走 · 开局${startText} · 增长 +${f.gainBonusPct}%` : `免费 · 开局${startText} · 增长 +${f.gainBonusPct}%`}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* 传承点赎回：法宝 / 功法 / 遗藏 */}
          <fieldset>
            <legend className="text-sm font-bold">用传承点赎回保留（法宝、功法各限一件，遗藏不限；点数不够就得取舍）</legend>
            <div className="mt-2 space-y-3">
              {(["artifact", "technique", "treasure"] as const).map((kind) => {
                const cands = re.keepsakeCandidates.filter((k) => k.kind === kind);
                // U-618：本命法宝候选只含本世实际持有的那一件；本世一
                // 件法宝都没有时，本命法宝挑选区整个不显示。功法同
                // 口径（2026-11-18 自测修复）：只含本世实际学过的那
                // 门，未学功法时功法挑选区整个不显示。
                if ((kind === "artifact" || kind === "technique") && cands.length === 0) return null;
                const lockedCand = kind === "artifact" ? cands.find((k) => k.locked) : undefined;
                return (
                <div key={kind}>
                  <p className="mb-1.5 text-xs font-bold text-[var(--dim)]">{kind === "artifact" ? "本命法宝（本世所得）" : kind === "technique" ? "功法（本世所学）" : "前世遗藏（埋点由天意随机定，后世凭线索寻挖）"}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {cands.map((k) => {
                      const kept = re.keepsakes.some((x) => x.kind === k.kind && x.id === k.id);
                      const shatteredBlocked = kind === "artifact" && re.artifactShattered;
                      const lockedBlocked = !!k.locked;
                      const afford = kept || keptCost + k.cost <= budget;
                      return (
                        <button key={k.id} type="button" disabled={busy || !afford || shatteredBlocked || lockedBlocked}
                          aria-pressed={kept}
                          aria-label={lockedBlocked ? `${k.name}不可选：${k.lockReason ?? "境界未达使用门槛"}` : `${kept ? "取消保留" : "保留"}${k.name}，需传承点 ${k.cost}`}
                          onClick={() => onKeepsake(kind, k.id)}
                          className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${kept ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                          <span className="glyph-tile text-2xl" aria-hidden>{kind === "artifact" ? (KEEPSAKE_ARTIFACTS.find((a) => a.id === k.id)?.icon ?? "剑") : kind === "technique" ? "法" : (TREASURE_OPTIONS.find((t) => t.id === k.id)?.icon ?? "匣")}</span>
                          <span className="mt-1 block font-song text-sm font-bold">{k.name}</span>
                          {kind === "technique" && k.grade && <span className="mt-0.5 inline-block rounded bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--on-ink)]">{k.grade}阶</span>}
                          <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{k.desc}</span>
                          <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{shatteredBlocked ? "已碎裂" : lockedBlocked ? `需${k.minRealmName ?? ""}境认主 · 本世未达` : kept ? `✓ 已保留${kind === "treasure" ? " · 埋点由天意定" : ""}` : `传承点 ${k.cost}${kind === "artifact" && k.minRealmName ? ` · 需${k.minRealmName}境` : ""}`}</span>
                        </button>
                      );
                    })}
                  </div>
                  {lockedCand?.lockReason && (
                    <p className="mt-1.5 text-[11px] leading-snug font-bold text-[var(--red)]">{lockedCand.lockReason}。</p>
                  )}
                  {kind === "treasure" && (
                    <p className="mt-1.5 text-[11px] leading-snug text-[var(--dim)]">遗藏的埋点不由你选：轮回落定时，天意会把它随机埋往世间一处地点，只留一缕模糊感应作线索——后世循线索到对的地方探索、察觉埋点，再过一道挖掘判定才能取回；挖不开不要紧，遗藏不失，线索还会更清晰。</p>
                  )}
                </div>
                );
              })}
            </div>
          </fieldset>

          {/* U-432 借尸转生：本世探索时收下的借尸凭据跨死亡保留
              到结算——持有时多出这一区（无凭据整区不显示，遵
              U-613），与赎回/免费带走并列、不花任何点数。选定
              后下一世姓名/出身按凭据落定（下方出身抽选随之不
              生效，命格/灵根/天赋照常），且借尸那一世必为人
              形、不掷非人形态；不选（或再点取消）则凭据作废、
              照常随机出身——凭据不跨多世囤积。 */}
          {re.corpseOption && (
            <fieldset>
              <legend className="text-sm font-bold">借尸转生 · 凭据在手（可选，不花点数）</legend>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                第{re.corpseOption.foundLife}世在「{re.corpseOption.foundLocationName}」收下的凭据随你走到了这一回结算。借尸转生只是多一条路：不选它，下方一切照旧——凭据就此作废，不留下回。
              </p>
              <button type="button" disabled={busy} aria-pressed={re.corpseChosen}
                aria-label={re.corpseOption.tier === "identity"
                  ? `${re.corpseChosen ? "取消借尸转生" : "借尸转生"}：借逝者身份「${re.corpseOption.name}」转生，下一世姓名落定为${re.corpseOption.name}、出身落定为${re.corpseOption.origin}，起始灵石 +${re.corpseOption.bonusStones}`
                  : `${re.corpseChosen ? "取消借尸转生" : "借尸转生"}：借无主尸身转生，下一世出身落进中档出身、降生时掷定，姓名照常`}
                onClick={onSelectCorpseRebirth}
                className={`mt-2 w-full rounded-xl border-2 p-3 text-left disabled:opacity-40 ${re.corpseChosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                <span className="flex items-center gap-3">
                  <span className="glyph-tile text-2xl" aria-hidden>尸</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-song text-sm font-bold">{re.corpseOption.tier === "identity" ? `逝者身份 · ${re.corpseOption.name}（${re.corpseOption.origin}）` : "无主尸身 · 无名无姓"}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">
                      {re.corpseOption.tier === "identity"
                        ? `借此人身份降生：姓名与出身就按此人落定，还带着他留下的一份家底（起始灵石 +${re.corpseOption.bonusStones}）；命格、灵根、天赋仍走下方降生抽选。`
                        : "借此尸身降生：出身不再全凭天意乱掷，落进一个中档出身（降生时掷定）；姓名照常自填或随机，命格、灵根、天赋仍走下方降生抽选。"}
                      借的是人尸——借尸那一世必为人形，不掷非人形态。
                    </span>
                    <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{re.corpseChosen ? "✓ 已选定借尸转生 · 再点取消（凭据随本次轮回消耗）" : "点此选定借尸转生（不选则凭据作废、照常随机出身）"}</span>
                  </span>
                </span>
              </button>
              {re.corpseChosen && (
                <p className="mt-1.5 text-[11px] leading-snug font-bold text-[var(--gold)]">已选定借尸：下方降生抽选里的「出身」一项不再生效{re.corpseOption.tier === "identity" ? "，姓名也按凭据落定、下方姓名框不再生效" : ""}；命格、灵根、天赋三项照常按抽选落定。</p>
              )}
            </fieldset>
          )}

          {/* 下一世降生抽选（Q13：各自独立随机/自选；姓名在下方自填或随机） */}
          <fieldset>
            <legend className="text-sm font-bold">下一世降生抽选 · 出身/命格/灵根/天赋各自独立（已有天赋 {c.talentNames.length}/3，新天赋将替换最旧的）</legend>
            <div className="mt-2">
              {draw ? (
                <BirthDrawPanel state={state} draw={draw} busy={busy || drawing} rootLockedId={lockedRoot}
                  onChoice={onChoice} onTalents={onTalents} onRedraw={onDraw} />
              ) : (
                <button type="button" disabled={drawing} onClick={onDraw} className="w-full rounded-xl bg-[var(--gold)] py-3 font-brush text-base font-black text-[var(--on-bright)] disabled:opacity-40">
                  {drawing ? "抽取中…" : "抽取下一世的命盘"}
                </button>
              )}
            </div>
          </fieldset>

          {/* U-002 轮回点开局分配：提升下一世初始属性 / 重置天赋与灵根候选 */}
          <PointsAllocator state={state} busy={busy || drawing} rootLocked={lockedRoot !== null}
            onAllocate={onAllocatePoints} onResetDraw={onResetDraw} onBuyBoon={onBuyBoon} />

          <div>
            <label htmlFor="next-life-name" className="text-sm font-bold">下一世姓名</label>
            <div className="mt-1.5 flex gap-2">
              <input id="next-life-name" {...FIELDS.reincarnate.name} value={nextName} onChange={(e) => setNextName(e.target.value)}
                placeholder="给下一世起个名字" className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-base outline-none focus:border-[var(--accent)]" />
              <button type="button" disabled={busy} aria-label="随机掷一个姓名填入"
                onClick={() => setNextName(state.pools.names[Math.floor(Math.random() * state.pools.names.length)] ?? "")}
                className="shrink-0 rounded-lg bg-[var(--surface2)] px-4 py-2.5 text-sm font-bold disabled:opacity-40">随机</button>
            </div>
            <p className="mt-1.5 text-xs text-[var(--dim)]">自己填，或点随机从姓名池里掷一个；留空的话，降生时也会随机掷定。</p>
          </div>

          <button type="button" disabled={busy} onClick={() => onConfirm(nextName.trim())}
            className="w-full rounded-[var(--radius)] bg-[var(--ink)] py-3.5 font-brush text-lg font-black text-[var(--on-ink)] disabled:opacity-40">
            <Seal ch="轮" /> 确认结算 · 开启第{c.lifeNo + 1}世
          </button>
          <p className="text-center text-xs text-[var(--dim)]">未赎回的法宝、功法将留在这一世；未取回的遗藏仍在原地等后世。</p>
        </div>
      )}
    </section>
  );
}
