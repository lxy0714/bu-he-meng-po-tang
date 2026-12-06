// 轮回结算面板：评级、传承点赎回、下一世降生抽选。

import { useEffect, useRef, useState } from "react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import type { Character, DrawField, InheritChoiceArgs, PointsAttr, SettleRoutesArgs, State } from "./types";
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

// 天赋品阶的单字标（与天赋池的蓝/紫/金三档对应）。
const TIER_WORD: Record<string, string> = { blue: "蓝", purple: "紫", gold: "金" };
// U-085 开箱稀有度的字色：寻常淡墨、稀有青、绝世朱砂。
const RARITY_COLOR: Record<string, string> = { 寻常: "var(--dim)", 稀有: "var(--accent)", 绝世: "var(--seal)" };

export function ReincarnationPanel({ state, busy, prepareFailed, onPrepare, onAllocatePoints, onResetDraw, onBuyBoon, onKeepsake, onSelectFreeTechnique, onSelectEntryTechnique, onSelectInheritFocus, onBuryDeathCache, onSelectBody, onSelectBoon, onSelectScoreTalent, onToggleKeepTalent, onSelectCorpseRebirth, onBuyMeritFate, onAwakenTreasure, onSelectPack, onToggleDropPick, onBookOfLife, onBuyReincarnationBook, onToggleFullMemory, onChooseCorpses, onToggleSealCultivation, onToggleManorStones, onToggleManorCult, onRunSimulation, onSelectCraftInherit, onChooseDaoScroll, onSelectPerk, onSelectRoute, onToggleJadePassive, onConfirm, onDraw, drawing, onChoice, onTalents, onBirthSect, onSettleRoutes, onInheritChoice, onRestoreSnapshot }: {
  state: State;
  busy: boolean;
  prepareFailed: boolean;
  onPrepare: () => void;
  onAllocatePoints: (attr: PointsAttr, delta: number) => void;
  onResetDraw: () => void;
  onBuyBoon: (boonId: string) => void;
  onKeepsake: (kind: "artifact" | "technique" | "treasure" | "destiny", id: string, locationId?: string) => void;
  onSelectFreeTechnique: (id: string) => void;
  onSelectEntryTechnique: (id: string) => void;
  onSelectInheritFocus: (focus: "talent" | "cultivation" | "artifact" | "") => void;
  onBuryDeathCache: (a: { locationId: string; stones: number; pillHeal: number; pillCult: number; pillBrk: number; oreId: string; oreCount: number }) => void;
  onSelectBody: (idx: number) => void;
  onSelectBoon: (talentId: string) => void;
  onSelectScoreTalent: (talentId: string) => void;
  onToggleKeepTalent: (talentId: string) => void;
  onSelectCorpseRebirth: () => void;
  onBuyMeritFate: (fateId: string) => void;
  onAwakenTreasure: (artifactId: string) => void;
  onSelectPack: (packId: string) => void;
  onToggleDropPick: (key: string) => void;
  onBookOfLife: (choice: "memory" | "item" | "cancel", itemKind?: "heal" | "cult" | "brk") => void;
  onBuyReincarnationBook: () => void;
  onToggleFullMemory: () => void;
  onChooseCorpses: (part: "good" | "evil" | "self", choice: "carry" | "leave" | "cut") => void;
  // 第 24 批 U-119：封存修为抉择开关（结算期）。
  onToggleSealCultivation: () => void;
  // 第 25 批：庄园双抉择（on = 目标状态）与轮回推演。
  onToggleManorStones: () => void;
  onToggleManorCult: () => void;
  onRunSimulation: () => void;
  // 第 26 批：副职传承抉择（U-126）与道经残卷定向抉择（U-127）。
  onSelectCraftInherit: (kind: "" | "alchemy" | "forge" | "farm" | "fish") => void;
  onChooseDaoScroll: (target: "" | "might" | "sense" | "fortune" | "body" | "herb") => void;
  onSelectPerk: (perkId: string) => void;
  onSelectRoute: (routeId: string) => void;
  onToggleJadePassive: (passiveId: string) => void;
  onConfirm: (name: string) => void;
  onDraw: () => void;
  drawing: boolean;
  onChoice: (field: DrawField, random: boolean, value?: string) => void;
  onTalents: (ids: string[]) => void;
  /** U-161 开局宗门志向（下一世降生抽选）。 */
  onBirthSect: (sectId: string) => void;
  /** 第 57 批：结算路线（U-055 迁徙选路 / U-060 气运兑换）。 */
  onSettleRoutes: (args: SettleRoutesArgs) => void;
  /** 第 58 批：继承选路（U-030 血脉投胎 / U-015 宗门成员继承 / U-016 弟子继承家业）。 */
  onInheritChoice: (args: InheritChoiceArgs) => void;
  /** 第 59 批：恢复轮回前自动存档快照（U-552）。 */
  onRestoreSnapshot: () => void;
}) {
  const c = state.character;
  const re = state.reincarnation;
  const draw = state.birthDraw;
  const [nextName, setNextName] = useState("");
  // 第 59 批 U-552：轮回前快照恢复的二次确认（本地态）。
  const [snapshotConfirm, setSnapshotConfirm] = useState(false);
  // U-043 死前埋宝表单（本地输入态，提交才落服务端）：埋点与各
  // 项数量；数量以文本存、提交时转整数（服务端再按行囊实存钳制）。
  const [cacheLoc, setCacheLoc] = useState("");
  const [cacheStones, setCacheStones] = useState("");
  const [cacheHeal, setCacheHeal] = useState("");
  const [cacheCult, setCacheCult] = useState("");
  const [cacheBrk, setCacheBrk] = useState("");
  const [cacheOreId, setCacheOreId] = useState("");
  const [cacheOreCount, setCacheOreCount] = useState("");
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
  // U-065：抉择选了天赋/法宝时修为通道关闭，继承预览按 0 计。
  const inheritPreview = re && (re.inheritFocus === "talent" || re.inheritFocus === "artifact") ? 0 : Math.floor(c.totalCultivation * (state.settings.q3.value === "generous" ? 0.3 : state.settings.q3.value === "recommended" ? 0.1 : 0));
  // U-056：可支配传承点含遗憾完成度奖励（独立入账，与服务端同口径）。
  const budget = re ? c.legacyPoints + re.legacyEarned + re.regretReport.legacy : c.legacyPoints;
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
            <><p className="rounded-xl bg-[var(--surface2)] p-3 text-sm">传承点明细：境界点 <b>+{re.legacyRealmPoints}</b>（止步 {realmText}）+ 阶段点 <b>+{re.legacyStagePoints}</b> + 评级加成 <b>+{re.legacyGradePoints}</b>（{re.grade} 级）{re.legacyArtifactBonus > 0 && <> + 法宝加成 <b>+{re.legacyArtifactBonus}</b>（「{re.legacyArtifactName}」余泽）</>} = <b>+{re.legacyEarned}</b>，降生时入账；下方赎回保留的支出另扣，传承点余额变动与此明细逐项对齐。</p>
            {re.relationScore > 0 && <p className="rounded-xl bg-[var(--accent-soft)] p-3 text-sm">关系分 <b>+{re.relationScore}</b>：这一世的道侣、师徒与道友按关系类型与情谊档位折算成评级步数、已并入上方 {re.grade} 级评级——关系养得深，结算看得见（修为一成与记忆保留率不因此改变）。</p>}
            {re.reunionScore !== 0 && <p className="rounded-xl bg-[var(--accent-soft)] p-3 text-sm">重逢评分 <b>{re.reunionScore > 0 ? "+" : ""}{re.reunionScore}</b>：这一世与跨世故人重逢后的修复（加分）与交恶（减分）已折算成评级步数、并入上方 {re.grade} 级评级——前缘续得好坏，结算同样看得见。</p>}</>
          )}
          <p className="rounded-xl bg-[var(--gold-soft)] p-3 text-sm">记忆判定：{re.memoryNote}</p>
          {/* 第 57 批结算段：U-079 死亡间隙新话与赠礼 / U-054
              宗门之殇与重建账 / U-055 迁徙选路 / U-060 气运
              兑换——读 re.batch57，与服务端结算同源。 */}
          {re.batch57.deathGap.text && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="隙" /> 死亡间隙 · 守门人的新话</p>
              <p className="mt-1 text-sm leading-relaxed">{re.batch57.deathGap.text}</p>
              {re.batch57.deathGap.giftNote && <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{re.batch57.deathGap.giftNote}</p>}
            </div>
          )}
          {(re.batch57.rebuild.fallenNote || re.batch57.rebuild.count > 0) && (
            <p className="rounded-xl bg-[var(--surface2)] p-3 text-sm">
              {re.batch57.rebuild.fallenNote && <>🏚️ {re.batch57.rebuild.fallenNote} </>}
              跨世重建账：已记 {re.batch57.rebuild.count} 次{re.batch57.rebuild.tierName ? ` · 教训档「${re.batch57.rebuild.tierName}」——日后重建宗门时繁荣到账 +${re.batch57.rebuild.bonusPct}%` : ""}。
            </p>
          )}
          <div className="rounded-xl bg-[var(--surface2)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="迁" /> 迁徙重建 · 下一世的落脚处</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{re.batch57.migration.chosen ? `已定迁徙：下一世弃旧据点、迁往新灵脉——「${re.batch57.migration.nextTierName}」：聚灵阵 ${re.batch57.migration.nextCaveLevel} 级起手${re.batch57.migration.nextStones > 0 ? `、随行灵石 +${re.batch57.migration.nextStones}` : ""}，降生时兑现。` : `留在故地，还是迁往新灵脉？选迁徙，下一世按迁徙次数查档降生——下一档「${re.batch57.migration.nextTierName}」：聚灵阵 ${re.batch57.migration.nextCaveLevel} 级起手${re.batch57.migration.nextStones > 0 ? `、随行灵石 +${re.batch57.migration.nextStones}` : ""}。`}</p>
            <button type="button" disabled={busy} onClick={() => onSettleRoutes({ kind: "migration" })} aria-label={re.batch57.migration.chosen ? "取消迁徙：下一世仍回旧据点" : `选定迁徙重建：下一世按「${re.batch57.migration.nextTierName}」档降生`} className="mt-2 rounded-full bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">{re.batch57.migration.chosen ? "取消迁徙（回旧据点）" : "选定迁徙重建"}</button>
          </div>
          {re.batch57.fortune.carried > 0 && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="运" /> 气运兑换 · 把这一世的气运带回去 <span className="ml-1 text-xs font-normal text-[var(--dim)]">截存 {re.batch57.fortune.carried} · 已换 {re.batch57.fortune.spent} · 余 {re.batch57.fortune.left} 点（降生时交付）</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {re.batch57.fortune.items.map((it) => (
                  <button key={it.id} type="button" disabled={busy || !it.affordable} onClick={() => onSettleRoutes({ kind: "fortuneExchange", itemId: it.id })} aria-label={it.affordable ? `以 ${it.cost} 点气运兑换${it.name}：${it.text}` : `兑换${it.name}不可用：需 ${it.cost} 点气运，余 ${re.batch57.fortune.left} 点`} className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-bold disabled:opacity-40">{it.name} · {it.cost} 气运</button>
                ))}
              </div>
            </div>
          )}
          {/* 第 58 批结算段：继承之路（U-030 血脉投胎 / U-015
              宗门成员继承 / U-016 弟子继承家业，三路互斥）与
              血脉延续/断绝（U-245/U-036）、传人接力（U-106）
              的落定说明——读 re.batch58，与服务端同源；三路
              都不可用且无说明时整段不显示。 */}
          {(re.batch58.bloodline.available || re.batch58.sect.available || re.batch58.estate.available || re.batch58.bloodline.note || re.batch58.bloodline.brokenNote || re.batch58.relayNote) && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="承" /> 继承之路 · 下一世以谁的身份来</p>
              {re.batch58.bloodline.brokenNote && <p className="mt-1 text-sm leading-relaxed text-[var(--seal)]">🧬 {re.batch58.bloodline.brokenNote}</p>}
              {re.batch58.bloodline.note && <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🧬 {re.batch58.bloodline.note}</p>}
              {re.batch58.relayNote && <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🕯️ {re.batch58.relayNote}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {re.batch58.bloodline.available && (
                  <button type="button" disabled={busy} onClick={() => onInheritChoice({ mode: "bloodline" })} aria-label={re.batch58.mode === "bloodline" ? `取消血脉投胎：下一世仍随机出身` : `选定血脉投胎：下一世顶长嗣「${re.batch58.bloodline.heirName}」（第 ${re.batch58.bloodline.generation} 代）之名降生，继承灵石 ${re.batch58.bloodline.inheritStones}、家族声望起步 ${re.batch58.bloodline.familyRepStart}、名望起步 ${re.batch58.bloodline.fameStart}`} className={`rounded-full px-3.5 py-2 text-xs font-bold disabled:opacity-40 ${re.batch58.mode === "bloodline" ? "bg-[var(--seal)] text-[var(--on-bright)]" : "bg-[var(--surface)]"}`}>{re.batch58.mode === "bloodline" ? `✓ 血脉投胎 · ${re.batch58.bloodline.heirName}（已选，再点取消）` : `血脉投胎 · 回到「${re.batch58.bloodline.heirName}」身上（第 ${re.batch58.bloodline.generation} 代）`}</button>
                )}
                {re.batch58.sect.available && (
                  <button type="button" disabled={busy} onClick={() => onInheritChoice({ mode: "sect" })} aria-label={re.batch58.mode === "sect" ? "取消宗门成员继承：下一世仍随机出身" : `选定宗门成员继承：下一世以「${re.batch58.sect.heirName}」的身份继续，宗门位阶、贡献、自建门派、门下弟子与未竟委托不断代`} className={`rounded-full px-3.5 py-2 text-xs font-bold disabled:opacity-40 ${re.batch58.mode === "sect" ? "bg-[var(--seal)] text-[var(--on-bright)]" : "bg-[var(--surface)]"}`}>{re.batch58.mode === "sect" ? `✓ 宗门继承 · ${re.batch58.sect.heirName}（已选，再点取消）` : `宗门成员继承 · 以「${re.batch58.sect.heirName}」继续`}</button>
                )}
                {re.batch58.estate.available && (
                  <button type="button" disabled={busy} onClick={() => onInheritChoice({ mode: "estate" })} aria-label={re.batch58.mode === "estate" ? "取消弟子继承家业：下一世仍随机出身" : `选定弟子继承家业：下一世以「${re.batch58.estate.heirName}」的名义继续，遗留灵石 ${re.batch58.estate.stones} 与家族声望全数转移、不打折`} className={`rounded-full px-3.5 py-2 text-xs font-bold disabled:opacity-40 ${re.batch58.mode === "estate" ? "bg-[var(--seal)] text-[var(--on-bright)]" : "bg-[var(--surface)]"}`}>{re.batch58.mode === "estate" ? `✓ 家业继承 · ${re.batch58.estate.heirName}（已选，再点取消）` : `弟子继承家业 · 「${re.batch58.estate.heirName}」接家业（灵石 ${re.batch58.estate.stones} 全数过户）`}</button>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">{re.batch58.mode ? "已选定一路（再点同一路取消、点别路切换）；降生时兑现，名字按继承人落定、压过随机姓名与自填名。" : "不选任何一路，下一世照常随机出身——继承是可选项，从不强迫（D-3 定夺口径）。"}</p>
            </div>
          )}
          {/* 第 59 批结算段：本世快照（U-556，结算生成时定格
              的关键状态清单——境界/修为、好感、任务进度、法
              宝/遗藏、碎片）与轮回前快照恢复（U-552：结算生
              成前已把死前整档另存一份，出问题可整档恢复到
              结算前；恢复需二次点按确认）。 */}
          <div className="rounded-xl bg-[var(--surface2)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="照" /> 本世快照 · 定格在陨落这一刻</p>
            <p className="mt-1 text-sm leading-relaxed">
              止步于 <b>{re.lifeSnapshot.realmText || "—"}</b> · 本世修为 {re.lifeSnapshot.cultivation}（累计 {re.lifeSnapshot.totalCultivation}） · 记忆碎片 {re.lifeSnapshot.shards} 枚
              {re.lifeSnapshot.artifactName ? <> · 本命法宝「{re.lifeSnapshot.artifactName}」</> : null}
              {re.lifeSnapshot.buriedCount > 0 ? <> · 未取遗藏 {re.lifeSnapshot.buriedCount} 处</> : null}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              这一世办妥：委托 {re.lifeSnapshot.commissionsCompleted} 件 · 限时帖 {re.lifeSnapshot.timedCompleted} 帖 · 连环任务 {re.lifeSnapshot.questsCompleted} 条
              {re.lifeSnapshot.relations.length > 0 ? <> · 结下关系 {re.lifeSnapshot.relations.length} 段（{re.lifeSnapshot.relations.slice(0, 4).map((r) => `${r.name} ${r.bond}`).join("、")}{re.lifeSnapshot.relations.length > 4 ? "…" : ""}）</> : " · 这一世未结下什么关系"}
              。轮回的打折恢复（修为一成、赎回与记忆判定）都照这份快照对账。
            </p>
            {re.snapshot.has && (
              <div className="mt-2">
                {!snapshotConfirm ? (
                  <button type="button" disabled={busy} onClick={() => setSnapshotConfirm(true)} aria-label="恢复轮回前快照：把整档恢复到本次结算生成之前（死前状态），本次结算作废" className="rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">
                    🗂️ 已存一份轮回前快照（第 {re.snapshot.lifeNo} 世 · 结算生成前）——结算若出了岔子，可整档恢复
                  </button>
                ) : (
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[var(--seal)]">整档恢复到结算生成前？本次结算与之后的点选都会作废。</span>
                    <button type="button" disabled={busy} onClick={() => { setSnapshotConfirm(false); onRestoreSnapshot(); }} aria-label="确认恢复轮回前快照，整档回到结算生成前" className="rounded-full bg-[var(--seal)] px-3.5 py-2 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">确认恢复</button>
                    <button type="button" disabled={busy} onClick={() => setSnapshotConfirm(false)} aria-label="取消恢复轮回前快照" className="rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-bold disabled:opacity-40">不恢复了</button>
                  </span>
                )}
              </div>
            )}
          </div>
          {/* 第 40 批 U-267 燃命注记 / U-273 羁绊回顾网：回顾按
              本世真实相处记录合成，只展示、不改结算（评级/传承
              点/保留率一字不动）；无关系或旧结算时整段不显示。 */}
          {re.sacrificeNote && <p className="rounded-xl bg-[var(--accent-soft)] p-3 text-sm">🕯️ 燃命注记：{re.sacrificeNote}</p>}
          {re.reviewWeb.length > 0 && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="网" /> 羁绊回顾网 · 这一世的重要他人</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">按这一世的真实相处记录逐人回顾——回顾只展示，不改上方的评级与传承点；与成就不同，成就按条件点亮发奖，回顾网只记人。</p>
              <ul className="mt-2 space-y-1.5">
                {re.reviewWeb.map((w) => (
                  <li key={w.npcId} className="rounded-lg bg-[var(--surface)] px-2.5 py-2 text-sm leading-snug">
                    <span className="font-bold">{w.name}</span>
                    <span className="ml-1.5 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--dim)]">{{ partner: "道侣", master: "师父", disciple: "徒弟", friend: "道友", enemy: "仇敌" }[w.kind] ?? "故人"} · {w.kind === "enemy" ? "仇怨" : "情谊"} {w.bond}{w.fate > 0 ? ` · 牵绊 ${w.fate}` : ""}{w.months > 0 ? ` · 相处 ${w.months} 月` : ""}</span>
                    <span className="mt-0.5 block text-[13px] text-[var(--dim)]">{w.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* U-085 轮回结算开箱：本次结算逐项所得逐件列明——每件带
              稀有度分档（寻常/稀有/绝世，按传承点价值档映射）与明
              示口径（记忆保留率/赎回价/发放构成），开箱之前先把
              账摊开。旧结算（保留率 −1）整段不显示。 */}
          {re.chest.memoryChancePct >= 0 && re.chest.items.length > 0 && (
            <div className="rounded-xl border-2 border-[var(--gold)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="箱" /> 轮回开箱 · 本世所得逐项</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">这一世的收获都在这只箱子里：每件标了稀有度与来路口径——记忆保留率 {re.chest.memoryChancePct}%、赎回价、发放构成，逐项可对，没有暗箱。</p>
              <ul className="mt-2 space-y-1.5">
                {re.chest.items.map((it, i) => (
                  <li key={i} className="flex gap-2 rounded-lg bg-[var(--surface2)] px-2.5 py-2 text-sm leading-snug">
                    <span className="shrink-0 rounded px-1.5 py-0.5 text-[11px] font-black" style={{ color: RARITY_COLOR[it.rarity] ?? "var(--dim)", border: `1.5px solid ${RARITY_COLOR[it.rarity] ?? "var(--border)"}` }}>{it.rarity}</span>
                    <span className="min-w-0">
                      <b>{it.label}</b>
                      <span className="block text-xs text-[var(--dim)]">{it.detail}</span>
                      <span className="block text-[11px] font-bold text-[var(--gold)]">{it.rateText}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* U-038 地府判官审判：死后先过判官这一关——前世业力落
              档、死因定类，判决决定下一世的投胎开局加成（降生时
              落定）。旧结算无审判快照时整段不显示。 */}
          {re.judgment && (
            <div className="rounded-xl border-2 border-[var(--ink)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="判" /> 地府判官 · 审判</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">前世业力 {c.karma}，判入「{re.judgment.karmaTierLabel}」档；死因属「{re.judgment.causeLabel}」。判官据此定你下一世的投胎去向与开局——只影响开局，不动记忆保留与修为一成之规。</p>
              <p className="mt-2 font-song text-base font-bold">判词 · {re.judgment.name}</p>
              <p className="mt-0.5 text-sm leading-relaxed">{re.judgment.text}</p>
              <p className="mt-1.5 text-xs font-bold text-[var(--gold)]">下一世开局按判决落定：{re.judgment.bonusText}</p>
            </div>
          )}
          {/* 第 33 批 U-196 轮回结算群像：不只结算主角一人——
              同世族人/宗门后人的去向与继承（谁接任、谁陨落、
              谁突破），后人按辈分（U-195）分承门中余荫。结算
              生成时按本世宗门状态快照，无门人时整段不显示。 */}
          {re.attrition.groupPortrait.length > 0 && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="像" /> 后人去向 · 本世群像</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">你这一世走后，门里的人各自去了哪里：接任的接任、坐化的坐化、突破的突破——后人按辈分分承门中余荫，火尽薪传。</p>
              <ul className="mt-2 space-y-1.5">
                {re.attrition.groupPortrait.map((p, i) => (
                  <li key={i} className="rounded-lg bg-[var(--surface)] px-2.5 py-2 text-sm leading-snug">
                    <b>{p.name}</b>
                    <span className="block text-xs leading-relaxed text-[var(--dim)]">{p.fate}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {/* 第 34 批 U-207 徒弟去向：陨落时亲传徒弟尚活——
              下一世他是接引人或遗藏守护者（跨世接引已落
              state.apprenticeBond，下一世在宗门页领取）。 */}
          {re.attrition.apprenticeFate && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="徒" /> 徒弟守候 · 师徒缘续</p>
              <p className="mt-1 text-sm leading-relaxed">{re.attrition.apprenticeFate}</p>
            </div>
          )}
          {/* U-014 因果结算：本世结下的因果（清单条目 + 业力量级）
              在此当面结算，命中档位即给下一世根骨/灵根的提升，
              降生时落定。未入档时只显示因果量。 */}
          <div className="rounded-xl bg-[var(--surface2)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="果" /> 因果结算 · 本世因果量 {re.causality.score}</p>
            {re.causality.tierName ? (
              <>
                <p className="mt-1 text-sm leading-relaxed">判作「<b>{re.causality.tierName}</b>」——{re.causality.text}</p>
                <p className="mt-1 text-xs font-bold text-[var(--gold)]">下一世降生时落定：{re.causality.boostText}</p>
              </>
            ) : (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">这一世的因果牵连太浅，未入档——下一世不因这一世的因果得失根骨。因果量来自本世结下的因果清单与业力量级，恩、债、仇都算牵连。</p>
            )}
          </div>
          {/* U-039/U-037 功德：本世终局正业力折算的功德只在本次
              结算里花——换来世机缘（降生落定）、或净化唤醒沉睡
              秘宝（降生认主）；未花完的在开启下一世时散去。功德
              为 0 时整段不显示。 */}
          {re.merit.total > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="德" /> 前世功德 · 余 {re.merit.left} / {re.merit.total}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">功德由本世终局业力折算，只认这一世的账：只能在这次结算里花，未花完的在开启下一世时散去、不留下次。两处花法——换来世机缘、净化唤醒秘宝，都在下一世降生时落定。</p>
              <p className="mt-2.5 text-sm font-bold">换来世机缘</p>
              <div className="mt-1.5 space-y-1.5">
                {re.merit.fates.map((f) => (
                  <div key={f.id} className="flex items-center gap-2 rounded-lg bg-[var(--surface2)] px-2.5 py-2">
                    <span className="min-w-0 flex-1">
                      <b className="text-sm">{f.name}</b>
                      <span className="block text-xs leading-relaxed text-[var(--dim)]">{f.desc}（{f.bonusText}）</span>
                    </span>
                    {f.bought ? (
                      <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-black text-[var(--gold)]">已换下</span>
                    ) : (
                      <button type="button" disabled={busy || re.merit.left < f.cost} onClick={() => onBuyMeritFate(f.id)}
                        aria-label={`用 ${f.cost} 功德换来世机缘${f.name}：${f.bonusText}`}
                        className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">
                        {f.cost} 功德 · 换
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-sm font-bold">净化唤醒沉睡秘宝</p>
              <div className="mt-1.5 space-y-1.5">
                {re.merit.dormantTreasures.map((t) => (
                  <div key={t.artifactId} className="flex items-center gap-2 rounded-lg bg-[var(--surface2)] px-2.5 py-2">
                    <span className="min-w-0 flex-1">
                      <b className="text-sm">{t.name}</b>
                      <span className="block text-xs leading-relaxed text-[var(--dim)]">{t.purifyDesc}{t.desc}</span>
                    </span>
                    {t.awakened ? (
                      <span className="shrink-0 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-xs font-black text-[var(--gold)]">已唤醒</span>
                    ) : (
                      <button type="button" disabled={busy || re.merit.left < t.cost} onClick={() => onAwakenTreasure(t.artifactId)}
                        aria-label={`用 ${t.cost} 功德净化唤醒秘宝${t.name}`}
                        className="shrink-0 rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] disabled:opacity-40">
                        {t.cost} 功德 · 唤醒
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">秘宝降生认主的规矩：第一件占法宝槽（未达门槛先封存）；槽已被赎回法宝占用、或多唤醒的其余件，折作灵石入账。</p>
            </div>
          )}
          {/* 第 17 批 U-052：存活年数折算——本世享年折成的永久属
              性点已入跨世池，下一世降生时按四维轮转均分落定。 */}
          {(re.survivalGained > 0 || state.survivalAttrTotal > 0) && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="烛" /> 长生折算 · 存活年数换永久底子</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                {re.survivalGained > 0
                  ? `这一世活了 ${c.age} 年，按规矩折成 ${re.survivalGained} 点永久属性，已汇入跨世池（池中累计 ${state.survivalAttrTotal} 点）。`
                  : `跨世池中已累计 ${state.survivalAttrTotal} 点存活折算的永久属性。`}
                下一世降生时，池中全部点数按四维轮转均分加到开局属性上、池子随之清空——无论怎么死的，活得久总有回响。
              </p>
            </div>
          )}
          {/* 第 17 批 U-022：死亡掉落保留取舍——掉落物只许圈定
              有限几样按份额带走，其余照规清零；存量为空时整段
              不显示。 */}
          {re.dropKeep.entries.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="拾" /> 掉落保留 · 已圈 {re.dropKeep.pickedCount} / {re.dropKeep.keepSlots}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">死亡掉落的大半要清零，只许圈定 {re.dropKeep.keepSlots} 样按份额带进下一世（灵石、丹药、矿石、鱼饵各算一样）；交付时从上一世行囊实存里扣，不与土地庙寄存重复。再点一次已圈的可以取消。</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {re.dropKeep.entries.map((e) => (
                  <button key={e.key} type="button" disabled={busy} onClick={() => onToggleDropPick(e.key)}
                    aria-label={`${e.picked ? "取消圈定" : "圈定"}掉落物${e.label}，${e.amountText}`}
                    aria-pressed={e.picked}
                    className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${e.picked ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                    {e.picked ? "✓ " : ""}{e.label} · {e.amountText}
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* 第 17 批 U-057：生死簿勾名——每世限一次，消耗传承
              点换下一世多保留一段记忆或多带一件小物件。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="簿" /> 生死簿勾名 · {re.bookOfLife.cost} 传承点</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">判官笔下留情：每世限勾一次名，花 {re.bookOfLife.cost} 传承点（降生时结算扣除），换下一世多保留一段记忆，或多带一件行囊里的小物件。改选不重复收费，勾了名也能反悔取消。</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button type="button" disabled={busy} onClick={() => onBookOfLife("memory")}
                aria-label="生死簿勾名：下一世多保留一段记忆"
                aria-pressed={re.bookOfLife.choice === "memory"}
                className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${re.bookOfLife.choice === "memory" ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                {re.bookOfLife.choice === "memory" ? "✓ " : ""}勾名 · 多留一段记忆
              </button>
              {(["heal", "cult", "brk"] as const).map((k) => {
                const label = k === "heal" ? "回春丹" : k === "cult" ? "修为丹" : "破境丹";
                const n = re.bookOfLife.pills[k];
                const active = re.bookOfLife.choice === "item" && re.bookOfLife.itemKind === k;
                return (
                  <button key={k} type="button" disabled={busy || n <= 0} onClick={() => onBookOfLife("item", k)}
                    aria-label={`生死簿勾名：下一世多带一颗${label}（行囊 ${n} 颗）`}
                    aria-pressed={active}
                    className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${active ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                    {active ? "✓ " : ""}勾名 · 带一颗{label}（余 {n}）
                  </button>
                );
              })}
              {re.bookOfLife.choice && (
                <button type="button" disabled={busy} onClick={() => onBookOfLife("cancel")}
                  aria-label="取消生死簿勾名"
                  className="rounded-full border-2 border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold text-[var(--dim)] disabled:opacity-40">
                  取消勾名
                </button>
              )}
            </div>
          </div>
          {/* 第 19 批 U-059：本世任务清单核对——完成度与奖励
              在此明示（奖励已在结算时入账：传承点随降生、
              轮回点已入池）；无清单的旧世整段不显示。 */}
          {re.lifeTasks.total > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="单" /> 本世任务清单 · 完成 {re.lifeTasks.done} / {re.lifeTasks.total}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                {re.lifeTasks.done >= re.lifeTasks.total
                  ? `清单全数做完——奖励传承点 +${re.lifeTasks.legacy}（降生入账）、轮回点 +${re.lifeTasks.points}（已入池）。`
                  : re.lifeTasks.legacy + re.lifeTasks.points > 0
                    ? `按完成度发奖：传承点 +${re.lifeTasks.legacy}（降生入账）、轮回点 +${re.lifeTasks.points}（已入池）。下一世降生时还会再列一份新清单。`
                    : "这一世清单没做到发奖的完成度——没有奖励。下一世降生时还会再列一份新清单。"}
              </p>
            </div>
          )}
          {/* 第 19 批 U-061：轮回信物·轮回书——结算期一次性买
              下（传承点，降生落定时扣），此后每逢轮回夹带行
              囊；已持有时整段只显示持有态。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="书" /> 轮回信物 · 「{re.book.name}」</p>
            {re.book.owned ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">信物已在你魂里——{re.book.carryText}这一世的行囊也会照单夹带，不必再买。</p>
            ) : (
              <>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">{re.book.desc}一次性买下要 {re.book.price} 传承点（降生落定时扣，未落定前可反悔）。{re.book.carryText}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" disabled={busy} onClick={() => onBuyReincarnationBook()}
                    aria-label={re.book.bought ? `取消选购轮回书${re.book.name}` : `选购轮回书${re.book.name}，${re.book.price} 传承点`}
                    aria-pressed={re.book.bought}
                    className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${re.book.bought ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                    {re.book.bought ? `✓ 已选购 · 降生时扣 ${re.book.price} 传承点（再点取消）` : `买下「${re.book.name}」· ${re.book.price} 传承点`}
                  </button>
                </div>
              </>
            )}
          </div>
          {/* 第 20 批 U-090：全记忆机会——整档共 3 次，结算时
              指定用在哪一次轮回：判定未保留时改判完整保留并扣
              一次；已保留/规则拦截/次数用完时整段只显示说明。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="月" /> 全记忆 · 余 {re.fullMemory.chances} 次</p>
            {re.fullMemory.blockedByRule ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">设计树正行极端之规（只留记忆/只留法宝）——记忆的去留由规矩说了算，全记忆机会这回插不上手。</p>
            ) : re.fullMemory.alreadyKept ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">这一次的记忆判定已经过了——上一世记忆本就完整保留，用不着动用机会。机会留给判定没过的那一世（整档共 3 次）。</p>
            ) : re.fullMemory.chances <= 0 ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">三次全记忆机会已经用完——往后的记忆，只能按判定（死法与境界）说话了。</p>
            ) : (
              <>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">这次的记忆判定没过（保留率 {re.chest.memoryChancePct}%）。用掉一次全记忆机会，这一世的记忆就不按判定打折、完整带走——整档只有 3 次，用一次少一次；记忆保留成功的新世还会自带一次「前世感悟」（下一次突破难度降低）。落定前可反悔。</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button type="button" disabled={busy} onClick={() => onToggleFullMemory()}
                    aria-label={re.fullMemory.chosen ? "取消动用全记忆机会" : "动用一次全记忆机会，完整保留这一世的记忆"}
                    aria-pressed={re.fullMemory.chosen}
                    className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${re.fullMemory.chosen ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                    {re.fullMemory.chosen ? "✓ 已选定 · 落定时扣 1 次（再点取消）" : `用一次全记忆（余 ${re.fullMemory.chances} 次）`}
                  </button>
                </div>
              </>
            )}
          </div>
          {/* 第 21 批 U-082/U-088/U-091：望乡台——生死簿录名与
              反哺、劫力保记忆改判、玉简认同锚定，都是这一次轮
              回在记忆账上的额外落子；三者皆无时整段不显示。 */}
          {(re.bookRecord.total > 0 || re.bookRecord.tribulationMemory || re.bookRecord.jadeAnchorLevel > 0) && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="望" /> 望乡台 · 生死簿</p>
            {re.bookRecord.total > 0 && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                这一世了结的因果，名字都录进了生死簿{re.bookRecord.newNames.length > 0 ? <>：<b>{re.bookRecord.newNames.join("、")}</b>（本次新录）</> : "（无新录）"}。累计录名 {re.bookRecord.total} 名{re.bookRecord.tierLabel ? <>，判作「{re.bookRecord.tierLabel}」档</> : ""}——降生时反哺四维 {re.bookRecord.boostText}。同名只录一次，名册在谱系页可查。
              </p>
            )}
            {re.bookRecord.tribulationMemory && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🌩️ 劫力保记忆：这一世历劫攒满的劫力，在记忆判定之外把记忆保住了——这一次的记忆，是完整带走的。</p>
            )}
            {re.bookRecord.jadeAnchorLevel > 0 && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">玉简护认同：你的玉简（{re.bookRecord.jadeAnchorLevel} 级）替你锚住了自我之名——记忆纵有缺失或封印，「我是谁」这一段不会丢{re.bookRecord.jadeAnchorLevel >= 2 ? "；这一世的小传与大事记也不会被模糊" : ""}{re.bookRecord.jadeAnchorLevel >= 3 ? "，下一世还自带一段清晰的自我之名" : ""}。</p>
            )}
          </div>
          )}
          {/* 第 22 批 U-094/U-095/U-096：残魂附镜（器物多留残
              片）、转世道书残页（下世突破直减）、悟性折损带走
              （下世神识叠加）——皆无时整段不显示。 */}
          {(re.remnants.soulMirror.has || re.remnants.daoBook.has || re.remnants.insightCarry > 0) && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="残" /> 残篇 · 附镜与道书</p>
            {re.remnants.soulMirror.has && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🪞 残魂附镜：残魂附在「{re.remnants.soulMirror.carrierName}」上——器物不碎，记忆多留：这一世另有 {re.remnants.soulMirror.extraCount} 段亲历之事会以前尘残片的形式随你降生（记忆判定本身不改）。</p>
            )}
            {re.remnants.daoBook.has && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">📜 转世道书残页：这一世止步{re.remnants.daoBook.fromRealmName}，留下了一件残页——下一世每次突破，难度直减 {re.remnants.daoBook.dcDown}（残页只护一世）。</p>
            )}
            {re.remnants.insightCarry > 0 && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🧠 悟性折损带走：这一世的悟性按一成折损、封顶带走 +{re.remnants.insightCarry}——降生时叠到下一世的神识上。</p>
            )}
          </div>
          )}
          {/* 第 23 批 U-098/U-101/U-102/U-103：封印与底牌——忘
              情水封印（下世触景恢复）、知识折算轮回点、跨世底
              牌成长、记忆载体加成；皆无时整段不显示。 */}
          {(re.seals.wangqing.has || re.seals.knowledgePoints > 0 || re.seals.trumpCard.grew || re.seals.carrierBonus.has) && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="封" /> 封印与底牌</p>
            {re.seals.wangqing.has && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">💧 忘情水封印：保留下来的记忆，下一世要先过忘情水这一关——封成 {re.seals.wangqing.total} 段，沉在{re.seals.wangqing.triggerNames.map((n) => `「${n}」`).join("、")}的景致里，触景才想起一段（只改恢复时机，记得多少仍由判定说了算；动用全记忆机会则豁免）。</p>
            )}
            {re.seals.knowledgePoints > 0 && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">📚 知识折算：这一世新添的图鉴知识折得轮回点 +{re.seals.knowledgePoints}（已入池）——知识只是轮回点的小额来源，折过的永不再折。</p>
            )}
            {re.seals.trumpCard.grew && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">👁️ 跨世底牌：{re.seals.trumpCard.name}升至 {re.seals.trumpCard.level} 级——探索检定 +{re.seals.trumpCard.exploreBonus}，不随轮回清零，每一世开局都带着。</p>
            )}
            {re.seals.carrierBonus.has && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🧿 记忆载体：「{re.seals.carrierBonus.carrierName}」（载体 {re.seals.carrierBonus.level} 级{re.seals.carrierBonus.damaged ? "，本世封存受损、加成减半" : ""}）替你多留 {re.seals.carrierBonus.extraCount} 段记忆残片——载体只是加成，没它记忆照样按判定去留。</p>
            )}
          </div>
          )}
          {/* 第 23 批 U-104：斩三尸——善念/恶念/自身三部逐部
              抉择（带走/留下/斩却），默认全斩（随轮回散去）；
              降生落定时按抉择与记忆判定结果打折兑现。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="尸" /> 斩三尸 · 记忆与执念的处置</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">这一世的记忆与执念，拆成三部由你亲手处置：<b>带走</b>随魂入下一世（善念/恶念折作下世业力、自身化作一段清晰的自我之名；记忆没保留下来时按判定打折、业力量减半）；<b>留下</b>折作轮回点 1 点入池；<b>斩却</b>放下、随轮回散去。不选的默认斩却。</p>
            <div className="mt-2 space-y-1.5">
              {([
                { part: "good" as const, name: "善念", desc: "这一世行过的善、结过的缘" },
                { part: "evil" as const, name: "恶念", desc: "这一世结下的怨、动过的狠" },
                { part: "self" as const, name: "自身", desc: "名字、出身与走过的路——「我是谁」" },
              ]).map((row) => {
                const cur = re.seals.corpses[row.part];
                return (
                  <div key={row.part} className="flex flex-wrap items-center gap-1.5">
                    <span className="w-24 shrink-0 text-xs"><b>{row.name}</b><span className="block text-[10px] leading-tight text-[var(--dim)]">{row.desc}</span></span>
                    {([
                      { choice: "carry" as const, label: "带走" },
                      { choice: "leave" as const, label: "留下 · 折 1 点" },
                      { choice: "cut" as const, label: "斩却" },
                    ]).map((opt) => {
                      const active = cur === opt.choice;
                      return (
                        <button key={opt.choice} type="button" disabled={busy} onClick={() => onChooseCorpses(row.part, opt.choice)}
                          aria-label={`${row.name}处置：${opt.label}${active ? "（当前）" : ""}`}
                          aria-pressed={active}
                          className={`rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold disabled:opacity-40 ${active ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                          {active ? "✓ " : ""}{opt.label}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
          {/* 第 24 批 U-119：封存修为——结算期选定后，降生落定
              时把这一世总修为的配置比例封入跨世封存槽，下一世
              修至配置境界接力寻回（一成继承之外的额外保留）。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="封" /> 封存修为 · 跨世接力</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">修为照旧只留一成过桥——但你可以把这一世总修为的 <b>{re.attrition.sealCultivation.sealPct}%</b>（约 {re.attrition.sealCultivation.sealableAmount} 点）另行封进随魂的载体：下一世修至{re.attrition.sealCultivation.retrieveRealmName}，封印自解、这份修为接力入账；那一世寻不回也不丢，封着等再下一世。{re.attrition.sealCultivation.storedAmount > 0 ? `封存槽里已有往世封下的 ${re.attrition.sealCultivation.storedAmount} 点（未寻回），本次封存将叠加进去。` : ""}封存只占这一份，不动一成继承、记忆与赎回分毫。</p>
            <button type="button" disabled={busy} onClick={() => onToggleSealCultivation()}
              aria-label={re.attrition.sealCultivation.chosen ? "取消封存修为" : `封存修为：把总修为的 ${re.attrition.sealCultivation.sealPct}% 封入跨世载体`}
              aria-pressed={re.attrition.sealCultivation.chosen}
              className={`mt-2 rounded-lg border-2 px-3 py-2 text-xs font-bold disabled:opacity-40 ${re.attrition.sealCultivation.chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
              {re.attrition.sealCultivation.chosen ? `✓ 已选定封存（约 ${re.attrition.sealCultivation.sealableAmount} 点，落定时封入）` : `封存修为 ${re.attrition.sealCultivation.sealPct}%（约 ${re.attrition.sealCultivation.sealableAmount} 点）`}
            </button>
          </div>
          {/* 第 25 批 U-118/U-108：家族庄园双抉择——死前灵石建庄
              （剩余灵石全数折点）与修为换家底（自散去的九成中取
              配置比例转建、一成继承不动）；降生落定时一并入庄，
              庄园等级惠及后代（开局灵石/在世修炼，见地图页庄园区）。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="庄" /> 家族庄园 · 死前经营</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">灵石本随死清零——可以选把这一世剩下的灵石全数折成建设点投进家族庄园（每 10 灵石 1 点）；也可以把总修为的 {re.attrition.manorCult.convertPct}% 自「将散去的九成」里转建庄园（每 20 点转化修为 1 点，一成继承分毫不动）。庄园只升不降，等级越高，后代降生的起始灵石与在世修炼加成越厚。两项可同时选。</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => onToggleManorStones()}
                aria-label={re.attrition.manorStones.chosen ? "取消死前灵石建庄" : `死前灵石建庄：剩余灵石 ${re.attrition.manorStones.stones} 全数折建设点`}
                aria-pressed={re.attrition.manorStones.chosen}
                className={`rounded-lg border-2 px-3 py-2 text-xs font-bold disabled:opacity-40 ${re.attrition.manorStones.chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                {re.attrition.manorStones.chosen ? `✓ 灵石建庄（${re.attrition.manorStones.stones} 灵石 → ${re.attrition.manorStones.pointsGain} 点）` : `灵石建庄（约 ${re.attrition.manorStones.pointsGain} 点）`}
              </button>
              <button type="button" disabled={busy} onClick={() => onToggleManorCult()}
                aria-label={re.attrition.manorCult.chosen ? "取消修为转建庄园" : `修为转建庄园：总修为的 ${re.attrition.manorCult.convertPct}% 转建`}
                aria-pressed={re.attrition.manorCult.chosen}
                className={`rounded-lg border-2 px-3 py-2 text-xs font-bold disabled:opacity-40 ${re.attrition.manorCult.chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                {re.attrition.manorCult.chosen ? `✓ 修为转建（转化 ${re.attrition.manorCult.convertedAmount} → ${re.attrition.manorCult.pointsGain} 点）` : `修为转建（约 ${re.attrition.manorCult.pointsGain} 点）`}
              </button>
            </div>
          </div>
          {/* 第 25 批 U-122：轮回推演——结算期花传承点推演来世，
              所得按带回率折作下一世的修为入账（降生落定时兑现）。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="演" /> 轮回推演 · 模拟来世</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">趁魂魄未散，先在心里把来世推演一遍：每次耗 {re.attrition.simulation.costLegacy} 点传承点（至多 {re.attrition.simulation.maxRuns} 次），按这一世总修为的成数推演出一段「预修」成果；降生时按 {re.attrition.simulation.carryPct}% 带回、折作下一世的修为入账。推演只是预习，带回的只是零头——真修行还得下一世亲手来。</p>
            <p className="mt-1 text-xs">已推演 <b>{re.attrition.simulation.runs}/{re.attrition.simulation.maxRuns}</b> 次 · 累计推演所得 <b>{re.attrition.simulation.gains}</b> 点 · 降生带回约 <b>{re.attrition.simulation.carryAmount}</b> 点修为</p>
            {/* 第 27 批 U-130：梦中技艺——推演里梦中练过的手艺
                也按转化率折作下一世的真实次数（有梦中练习才显示）。 */}
            {re.attrition.simulation.dreamCraft.some((d) => d.dreamUses > 0) && (
              <p className="mt-1 text-xs">梦中技艺：{re.attrition.simulation.dreamCraft.filter((d) => d.dreamUses > 0).map((d) => `${d.name} 梦中 ${d.dreamUses} 次 → 转化 ${d.convertUses} 次`).join("、")}（梦中能力隔着一层梦，降生时按 {re.attrition.simulation.dreamConvertPct}% 折作真实练习）</p>
            )}
            <button type="button" disabled={busy || !re.attrition.simulation.canRun} onClick={() => onRunSimulation()}
              aria-label={re.attrition.simulation.canRun ? `轮回推演一次，耗传承点 ${re.attrition.simulation.costLegacy}` : "轮回推演不可用：次数已满或传承点不足"}
              className="mt-2 rounded-lg border-2 border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-xs font-bold disabled:opacity-40">
              {re.attrition.simulation.runs >= re.attrition.simulation.maxRuns ? "推演次数已满" : `推演一次（${re.attrition.simulation.costLegacy} 传承点）`}
            </button>
          </div>
          {/* 第 27 批 U-128/U-131：转世形态与劫力资粮——形态由
              死因/魔化定（稀有分支，结算生成即落册、降生兑
              现）；劫力资粮是未耗劫力的下世去向（已被保记忆
              核销则无资粮）。形态为凡人且无资粮时整段不显示。 */}
          {(re.attrition.soulForm.form !== "" || re.attrition.tribulationSalvage.cultAmount > 0 || re.attrition.tribulationSalvage.consumedByMemory) && (
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="形" /> 转世形态 · 劫力资粮</p>
            {re.attrition.soulForm.form === "demon" && <p className="mt-1 text-xs leading-relaxed">这一世，你是带着魔念走的——下一世将以<b>魔化形态</b>转世：修为继承再按 {re.attrition.soulForm.inheritPct}% 折、业力偏移 {re.attrition.soulForm.karmaOffset}、新世即魔化（斗法见长、入魔倾向自高处起步）。魔道转世是稀有分支，魔念一日不清，它世世跟随。</p>}
            {re.attrition.soulForm.form === "remnant" && <p className="mt-1 text-xs leading-relaxed">你这一世死于走火入魔、魂体碎裂——残魂凝聚不散，下一世将以<b>残魂形态</b>转世：修为继承再按 {re.attrition.soulForm.inheritPct}% 折、神识 +{re.attrition.soulForm.senseBonus}、修炼收益 {re.attrition.soulForm.cultivatePct}%（残魂聚气难）。</p>}
            {re.attrition.tribulationSalvage.consumedByMemory ? (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">劫力资粮：攒满的劫力已核销去保住记忆（U-091 通道），无余力可折——劫力一次只能花在一处。</p>
            ) : re.attrition.tribulationSalvage.cultAmount > 0 ? (
              <p className="mt-1 text-xs leading-relaxed">劫力资粮：未耗劫力 {re.attrition.tribulationSalvage.leftover} 点不散——折作 <b>{re.attrition.tribulationSalvage.cultAmount}</b> 点修行资粮，随降生入账（过本世修为上限钳制）。历过的劫，下一世继续还你。</p>
            ) : null}
          </div>
          )}
          {/* 第 26 批 U-126：副职传承——传承槽全额带走一门；
              第 27 批 U-132 起其余各门按技艺全保留保等级门槛。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="承" /> 副职传承 · 只留一门</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">宗门传承槽只有一个位置：在下面圈定一门副职，降生时这一门的熟练度（本世使用次数与等级）全额随你过桥；其余三门按「技艺全保留」只保住等级门槛次数（等级不打折、零头不带）。再点一次已圈定的即取消。</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {re.attrition.craftInherit.options.map((o) => {
                const active = re.attrition.craftInherit.chosen === o.kind;
                return (
                  <button key={o.kind} type="button" disabled={busy} onClick={() => onSelectCraftInherit(o.kind as "alchemy" | "forge" | "farm" | "fish")}
                    aria-label={`${active ? "取消传承" : "圈定传承"}副职${o.name}：本世使用 ${o.uses} 次、熟练度 ${o.level} 级`}
                    aria-pressed={active}
                    className={`rounded-lg border-2 px-3 py-2 text-xs font-bold disabled:opacity-40 ${active ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                    {active ? "✓ " : ""}{o.name}（{o.uses} 次 · Lv{o.level}）
                  </button>
                );
              })}
            </div>
          </div>
          {/* 第 26 批 U-127：道经残卷——指定带走一卷，定向提
              升下一世一项资质或灵植品质（降生落定时消耗）。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="卷" /> 道经残卷 · 定向提升</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">探索里拾得的残卷随魂保留（现有 {re.attrition.daoScroll.held} 卷）。指定一卷的去向：降生时消耗它，定向提升下一世的一项——四维直加，或灵植品质提升一档（灵田收获每块 +{re.attrition.daoScroll.herbYieldBonus} 株、售价 +{re.attrition.daoScroll.herbSellBonusPct}%）。一卷只提一项；不指定就不消耗。再点一次已选的即取消。</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {re.attrition.daoScroll.targets.map((t) => {
                const active = re.attrition.daoScroll.choice === t.id;
                return (
                  <button key={t.id} type="button" disabled={busy || re.attrition.daoScroll.held <= 0} onClick={() => onChooseDaoScroll(t.id as "might" | "sense" | "fortune" | "body" | "herb")}
                    aria-label={`${active ? "取消残卷定向" : "残卷定向"}：${t.label}`}
                    aria-pressed={active}
                    className={`rounded-lg border-2 px-3 py-2 text-xs font-bold disabled:opacity-40 ${active ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                    {active ? "✓ " : ""}{t.label}
                  </button>
                );
              })}
            </div>
            {re.attrition.daoScroll.held <= 0 && <p className="mt-2 text-[11px] text-[var(--dim)]">手里暂无残卷——探索时有机会在际遇余烬里拾得，拾到后回这里指定不迟（指定在降生落定前都有效）。</p>}
          </div>
          {/* 第 26 批 U-125/U-111/U-112：本世折入与星蕴折损预
              览——自动结算、无需操作，此处只作对账展示。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="轨" /> 双轨结算 · 永久池与星蕴</p>
            <p className="mt-1 text-xs leading-relaxed">这一世的修为已按规折入两条跨世轨：永久属性点 <b>+{re.attrition.permGained}</b>（降生后在角色页加点）、星蕴点 <b>+{re.attrition.starSettle.gained}</b>（未点余 {re.attrition.starSettle.points} 点）。星蕴已点 {re.attrition.starSettle.allocated} 级，降生时按 {re.attrition.starSettle.keepPct}% 折损：留 {re.attrition.starSettle.estKept} 级、摘 {re.attrition.starSettle.estRemoved} 级折传承点 +{re.attrition.starSettle.estLegacy}。境界仍只留一成——留全份的是这两轨。</p>
          </div>
          {/* 第 17 批 U-074：结算点亮的传承 perk——本局结局与成
              就点亮的传承勋记，勾选一枚带入下一世、降生时落定。
              （第 25 批修复：此注释此前未闭合、连同下方守卫行一
              并被吞进注释，勋记段在已发布版里不可见——现补全注
              释与守卫，恢复该段原貌。） */}
          {re.perks.candidates.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="勋" /> 传承勋记 · 本局点亮 {re.perks.candidates.length} 枚</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">这一局的结局与成就点亮了这些传承勋记——最多勾选一枚带入下一世，降生时落定。再点一次已选的可以取消。</p>
              <div className="mt-2 space-y-1.5">
                {re.perks.candidates.map((p) => {
                  const active = re.perks.chosenId === p.id;
                  return (
                    <button key={p.id} type="button" disabled={busy} onClick={() => onSelectPerk(p.id)}
                      aria-label={`${active ? "取消勾选" : "勾选"}传承勋记${p.name}：${p.bonusText}`}
                      aria-pressed={active}
                      className={`block w-full rounded-lg border-2 px-2.5 py-2 text-left disabled:opacity-40 ${active ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] bg-[var(--surface2)]"}`}>
                      <b className="text-sm">{active ? "✓ " : ""}{p.name}</b>
                      <span className="ml-1.5 text-xs font-bold text-[var(--gold)]">{p.bonusText}</span>
                      <span className="block text-xs leading-relaxed text-[var(--dim)]">{p.desc}（点亮条件：{p.conditionText}）</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {/* 第 18 批 U-019：七重天机段位——段位按历世世数与轮
              回碑刻录现算，晋升礼包在结算生成时发放；稀有命格
              按段位硬隔离，未到段位根本不进降生抽选池。 */}
          {re.tianji.to > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="机" /> 七重天机 · {re.tianji.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                段位按历世世数（{state.tianji.lives} 世）与轮回碑刻录（{state.tianji.marks} 条）现算，硬隔离稀有池——高阶命格不到段位绝不入池。
                {state.tianji.next
                  ? `下一重「${state.tianji.next.name}」：需历世 ${state.tianji.next.minLives} 世、碑刻 ${state.tianji.next.minMarks} 条，晋升礼包 ${state.tianji.next.giftText}。`
                  : "已至天机之巅，稀有池全开。"}
              </p>
              {re.tianji.to > re.tianji.from && re.tianji.from > 0 && (
                <p className="mt-1.5 text-sm leading-relaxed">🌌 本次结算晋升：自第 {re.tianji.from} 重升至「{re.tianji.name}」——{re.tianji.giftText}。</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {state.tianji.rareDestinies.map((d) => (
                  <span key={d.id} className={`rounded-full border px-2.5 py-1 text-xs font-bold ${d.unlocked ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                    {d.unlocked ? "已入池" : `第 ${d.minTier} 重解锁`} · 命格「{d.name}」
                  </span>
                ))}
              </div>
            </div>
          )}
          {/* 第 18 批 U-023/U-058/U-063/U-026：死亡中转区——魂
              归此处整备、选下一世的路再出发；这一世的死法与评
              级如何塑形了下一世的出身/灵根候选池，一并写明；
              本世之死新解锁的开局池条目也在此处播报。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="驿" /> 死亡中转区 · 选下一世的路</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">魂过奈何桥，先在中转区整备：选一条路，下一世的出身候选就按这条路重掷（只动出身，命格/灵根/天赋候选不因此变）。</p>
            {(re.paths.originNote || re.paths.rootNote) && (
              <div className="mt-1.5 space-y-0.5">
                {re.paths.originNote && <p className="text-xs leading-relaxed">⚖️ {re.paths.originNote}</p>}
                {re.paths.rootNote && <p className="text-xs leading-relaxed">⚖️ {re.paths.rootNote}</p>}
              </div>
            )}
            {re.newUnlocks.length > 0 && (
              <div className="mt-1.5 space-y-0.5">
                {re.newUnlocks.map((u) => (
                  <p key={u.id} className="text-xs leading-relaxed">🔓 新解锁 · {u.name}：{u.text}</p>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {re.transit.routes.map((r) => (
                <button key={r.id} type="button" disabled={busy} onClick={() => onSelectRoute(r.id)}
                  aria-label={`中转区选路：${r.name}——${r.desc}`}
                  aria-pressed={r.chosen}
                  className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${r.chosen ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                  {r.chosen ? "✓ " : ""}{r.name}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">{re.transit.routes.find((r) => r.chosen)?.desc ?? ""}</p>
            {state.deathUnlocks.length > 0 && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">开局池已解锁（跨世）：{state.deathUnlocks.map((u) => u.name).join("、")}——已并入降生抽选池。</p>
            )}
          </div>
          {/* 第 18 批 U-025：承世玉套装——阿卡那式被动按点数搭
              配，每世可在此重配；预算 = 祭练层数 × 每层点数
              （封顶），降生时按搭配落定开局加成。 */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="玉" /> 承世玉套装 · 已用 {re.jade.cost} / {re.jade.budget} 点</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
              承世玉祭练 {re.jade.layers} 层，每层换 2 点搭配额度（封顶 {re.jade.maxPoints} 点）：把被动按点数佩成一套，每世可在此重配，降生时按当前搭配落定开局加成。
              {re.jade.budget <= 0 ? "这一世的承世玉尚未祭练出层数——先在角色页把承世玉祭练起来，下一世才有额度可配。" : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {re.jade.passives.map((p) => (
                <button key={p.id} type="button" disabled={busy || (!p.worn && !p.affordable)} onClick={() => onToggleJadePassive(p.id)}
                  aria-label={`${p.worn ? "卸下" : "佩上"}承世玉被动${p.name}：${p.bonusText}，需 ${p.cost} 点——${p.desc}`}
                  aria-pressed={p.worn}
                  className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${p.worn ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--text)]" : "border-[var(--border)] bg-[var(--surface2)] text-[var(--dim)]"}`}>
                  {p.worn ? "✓ " : ""}{p.name} · {p.bonusText}（{p.cost} 点）
                </button>
              ))}
            </div>
          </div>
          {/* U-013 本世人生总结：由本世真实记录合成的小传，结算页
              展示、轮回落定后存进这一世的记录里（轮回树可查）。 */}
          {re.biography && (
            <div className="rounded-xl bg-[var(--surface2)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="传" /> 本世小传 · 第{c.lifeNo}世的人生总结</p>
              <p className="mt-1.5 text-sm leading-relaxed">{re.biography}</p>
            </div>
          )}
          {/* U-018 寿终专属结算仪式：只有寿终坐化之世才有逐年大
              事记——按岁回望这一生，再入轮回。 */}
          {re.yearbook.length > 0 && (
            <div className="rounded-xl border-2 border-[var(--gold)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="终" /> 寿终回望 · 逐年大事记</p>
              <p className="mt-1 text-xs text-[var(--dim)]">坐化之前，把这一生按年再走一遍——哪一年发生了什么，都记在这儿了。</p>
              <ol className="mt-2 space-y-1.5">
                {re.yearbook.map((y) => (
                  <li key={y.age} className="flex gap-2 text-sm leading-relaxed">
                    <span className="shrink-0 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[11px] font-bold">{y.age} 岁</span>
                    <span>{y.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {/* U-020 转生继承清单：带走/留下/清零三栏，数值按本次
              结算的实际状态列明，只展示不改规则。 */}
          <div>
            <p className="font-brush text-base font-black"><Seal ch="承" /> 转生继承清单</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {([
                ["带走", re.inheritance.carry, "var(--accent)"],
                ["留下", re.inheritance.leave, "var(--gold)"],
                ["清零", re.inheritance.zero, "var(--red)"],
              ] as const).map(([title, rows, color]) => (
                <div key={title} className="rounded-xl bg-[var(--surface2)] p-2.5">
                  <p className="text-sm font-black" style={{ color }}>{title}</p>
                  {rows.length === 0 ? (
                    <p className="mt-1 text-xs text-[var(--dim)]">无</p>
                  ) : (
                    <ul className="mt-1 space-y-1">
                      {rows.map((r, i) => (
                        <li key={i} className="text-xs leading-snug"><b>{r.label}</b>：{r.value}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
          {/* U-017 保留分层清单 + 第 24 批 U-109 第三栏「永久」：
              当世清零 / 跨世保留 / 永久（装备·被动·稀有资源与
              Boss 关键道具解锁的区域）三栏明示。 */}
          <div className="rounded-xl bg-[var(--surface2)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="层" /> 保留分层 · 什么过桥、什么留下</p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">修为按本局规则留 {state.inheritanceTiers.inheritRatePct}%（其余散归天地）；当前传承点 {state.inheritanceTiers.legacyPoints}、轮回点 {state.inheritanceTiers.reincarnationPoints}、记忆碎片 {state.inheritanceTiers.shards} 枚；已征服区域 {state.inheritanceTiers.ticketedRegions} 处凭票直入。</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div>
                <p className="text-sm font-black text-[var(--red)]">当世清零</p>
                <ul className="mt-1 space-y-1">
                  {state.inheritanceTiers.zero.map((t) => (
                    <li key={t.label} className="text-xs leading-snug"><b>{t.label}</b>——{t.note}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-black text-[var(--accent)]">跨世保留</p>
                <ul className="mt-1 space-y-1">
                  {state.inheritanceTiers.keep.map((t) => (
                    <li key={t.label} className="text-xs leading-snug"><b>{t.label}</b>——{t.note}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-black text-[var(--gold)]">永久 · 装备与解锁</p>
                <ul className="mt-1 space-y-1">
                  {state.inheritanceTiers.permanent.map((t) => (
                    <li key={t.label} className="text-xs leading-snug"><b>{t.label}</b>——{t.note}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          {/* U-114 显性继承规则公示：继承的规矩在结算页当面摊开——
              继承率、记忆保留率口径、天赋上限与清除规矩、跨世保留
              与清零的边界，数值都是本局规则与本次结算的实际数。 */}
          <div className="rounded-xl bg-[var(--surface2)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="规" /> 继承规则 · 明码公示</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-relaxed">
              <li>修为继承：本世累计修为按本局规则留 <b>{state.inheritanceTiers.inheritRatePct}%</b> 带入下一世，其余散归天地。</li>
              <li>记忆保留：按死法给基础率，再加境界与天赋等加成，<b>封顶 50%</b>{re.chest.memoryChancePct >= 0 ? <>；本次保留率 <b>{re.chest.memoryChancePct}%</b>，结果{re.memoryKept ? "保留（上一世清晰可查）" : "封印（只余前尘残片）"}</> : ""}。</li>
              <li>天赋带入：上限 <b>3 项</b>——结算时亲自圈定（见下方「天赋取舍」），未圈定的不带入下一世、就此清除；结算词条与转世身特质天赋也并入这 3 项，超出替换最旧。</li>
              <li>传承点：按本世境界、阶段与评级发放（明细见上方），跨世保留，赎回保留与开局都花它；轮回点按评级另发，只用于开局分配与强化，两池不混用。</li>
              <li>跨世保留：{state.inheritanceTiers.keep.map((t) => t.label).join("、")}；当世清零：{state.inheritanceTiers.zero.map((t) => t.label).join("、")}。</li>
            </ul>
          </div>
          {/* U-123 模拟带回 vs 轮回带回对照：左边是本世账面试算
              （这一世攒了多少），右边是过桥后实际入账的轮回带回
              （下一世真正拿到的），两列逐项对齐、差额即规则折损。 */}
          <div className="rounded-xl bg-[var(--surface2)] p-3">
            <p className="font-brush text-base font-black"><Seal ch="照" /> 带回对照 · 模拟账面 vs 轮回带回</p>
            <div className="mt-2 overflow-hidden rounded-lg border border-[var(--border)]">
              <table className="w-full text-left text-xs leading-relaxed">
                <thead>
                  <tr className="bg-[var(--surface)]">
                    <th className="px-2.5 py-1.5 font-bold">项目</th>
                    <th className="px-2.5 py-1.5 font-bold">模拟带回（本世账面）</th>
                    <th className="px-2.5 py-1.5 font-bold">轮回带回（实际入账）</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-[var(--border)]">
                    <td className="px-2.5 py-1.5 font-bold">修为</td>
                    <td className="px-2.5 py-1.5">累计 {c.totalCultivation} 点</td>
                    <td className="px-2.5 py-1.5">继承 {inheritPreview} 点（留 {state.inheritanceTiers.inheritRatePct}%）</td>
                  </tr>
                  <tr className="border-t border-[var(--border)]">
                    <td className="px-2.5 py-1.5 font-bold">传承点</td>
                    <td className="px-2.5 py-1.5">本世新得 +{re.legacyEarned}</td>
                    <td className="px-2.5 py-1.5">余额 {budget - keptCost}（赎回已扣 {keptCost}）</td>
                  </tr>
                  <tr className="border-t border-[var(--border)]">
                    <td className="px-2.5 py-1.5 font-bold">轮回点</td>
                    <td className="px-2.5 py-1.5">本世新得 +{re.pointsEarned + re.shardPointsEarned}</td>
                    <td className="px-2.5 py-1.5">余额 {state.reincarnationPoints} 点</td>
                  </tr>
                  <tr className="border-t border-[var(--border)]">
                    <td className="px-2.5 py-1.5 font-bold">记忆</td>
                    <td className="px-2.5 py-1.5">{re.chest.memoryChancePct >= 0 ? `保留率 ${re.chest.memoryChancePct}%` : "—"}</td>
                    <td className="px-2.5 py-1.5">{re.memoryKept ? "保留：上一世清晰可查" : "封印：只余前尘残片"}</td>
                  </tr>
                  <tr className="border-t border-[var(--border)]">
                    <td className="px-2.5 py-1.5 font-bold">天赋</td>
                    <td className="px-2.5 py-1.5">本世持有 {c.talentNames.length} 项</td>
                    <td className="px-2.5 py-1.5">{re.talentKeepIds ? `按取舍名单带 ${re.talentKeepIds.length} 项` : "未圈定：按默认（旧天赋 + 降生新选）"}，上限 3 项</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">模拟列是这一世的账面家当，轮回列是过桥的规矩折损之后、下一世真正能拿到的——两列的差，就是轮回的价钱。</p>
          </div>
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

          {/* U-027 转世身三选一：下一世的身份由出身+职业+特质天赋
              打包成三位候选，选定后降生按候选落定出身、职业附带
              落账、特质天赋并入天赋通道（仍受上限 3 约束）。与借
              尸转生互斥（借尸优先）。旧结算无候选时整段不显示。 */}
          {re.rebirthBodies.length > 0 && (
            <fieldset>
              <legend className="text-sm font-bold">转世身 · 三选一（下一世的出身与营生，不花点数）</legend>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                轮回路上摆着三具可投的身：出身、营生与一门特质天赋打包在一起。选定一位，下一世的出身就按他落定（覆盖下方降生抽选的出身项），职业附带（起始灵石/丹药/四维）降生时入账，特质天赋随身带入（天赋总数仍受上限 3 约束，超出替换最旧）；命格、灵根仍走降生抽选。不选则照常随机出身。再点同一位取消。
              </p>
              {re.corpseChosen && (
                <p className="mt-1.5 text-[11px] leading-snug font-bold text-[var(--gold)]">已选定借尸转生：借尸优先，转世身本次不生效（选了也不落账）——想走转世身，先在下方取消借尸。</p>
              )}
              <div className="mt-2 grid grid-cols-3 gap-2">
                {re.rebirthBodies.map((b, idx) => {
                  const chosen = re.chosenBodyIdx === idx;
                  return (
                    <button key={b.professionId + b.origin} type="button" disabled={busy}
                      aria-pressed={chosen}
                      aria-label={`${chosen ? "取消转世身" : "选定转世身"}：${b.origin}，${b.title}，职业附带${b.bonusText}，特质天赋${b.talentName}`}
                      onClick={() => onSelectBody(idx)}
                      className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                      <span className="glyph-tile text-2xl" aria-hidden>{b.professionName.slice(0, 1)}</span>
                      <span className="mt-1 block font-song text-sm font-bold">{b.origin}</span>
                      <span className="mt-0.5 block text-[11px] font-bold text-[var(--gold)]">{b.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{b.desc}</span>
                      <span className="mt-1 block text-[11px] font-bold">职业附带 · {b.bonusText}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">特质天赋「{b.talentName}」（{TIER_WORD[b.talentTier] ?? b.talentTier}）：{b.talentDesc}</span>
                      <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{chosen ? "✓ 已选定 · 再点取消" : "点此选定"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* U-049 结算词条三选一：本世结算开出的词条（天赋）奖励
              池——自天赋全池抽三（排除上一世已带与降生评级候选），
              选一条免费带入下一世，并入天赋通道仍受上限 3 约束。 */}
          {re.boonChoices.length > 0 && (
            <fieldset>
              <legend className="text-sm font-bold">结算词条 · 三选一奖励（免费带一条，不花点数）</legend>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                这一世的功业在结算时凝成三条词条，任选其一带入下一世：并入天赋，与旧天赋同受上限 3 约束（超出替换最旧）。再点同一条取消、点另一条改选；一条不选也不亏，词条就此散去。
              </p>
              {re.remnants.boonTierNote && (
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">🪦 死法定档：{re.remnants.boonTierNote}</p>
              )}
              <div className="mt-2 grid grid-cols-3 gap-2">
                {re.boonChoices.map((t) => {
                  const chosen = re.boonTalentId === t.id;
                  return (
                    <button key={t.id} type="button" disabled={busy}
                      aria-pressed={chosen}
                      aria-label={`${chosen ? "取消词条" : "带走词条"}${t.name}，${TIER_WORD[t.tier] ?? t.tier}阶天赋：${t.desc}`}
                      onClick={() => onSelectBoon(t.id)}
                      className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                      <span className="glyph-tile text-2xl" aria-hidden>词</span>
                      <span className="mt-1 block font-song text-sm font-bold">{t.name}</span>
                      <span className="mt-0.5 inline-block rounded bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--on-ink)]">{TIER_WORD[t.tier] ?? t.tier}阶</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{t.desc}</span>
                      <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{chosen ? "✓ 已带走 · 再点取消" : "点此带走"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* U-031 结算评分选天赋：按本世评级档开出的评分池——评
              级越高候选品阶越高，选一条带入下一世（与词条池并行
              互不相干，同受天赋上限 3 约束）。 */}
          {re.scoreTalentChoices.length > 0 && (
            <fieldset>
              <legend className="text-sm font-bold">结算评分 · 按本世评级选天赋（{re.grade} 级池，免费带一条）</legend>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                本世评级 {re.grade} 定池：评级越高，开出的候选品阶越高（S 级池含金阶）。任选一条带入下一世，与结算词条各选各的；并入天赋时同受上限 3 约束。再点同一条取消、点另一条改选。
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {re.scoreTalentChoices.map((t) => {
                  const chosen = re.scoreTalentId === t.id;
                  return (
                    <button key={t.id} type="button" disabled={busy}
                      aria-pressed={chosen}
                      aria-label={`${chosen ? "取消评分天赋" : "带走评分天赋"}${t.name}，${TIER_WORD[t.tier] ?? t.tier}阶天赋：${t.desc}`}
                      onClick={() => onSelectScoreTalent(t.id)}
                      className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                      <span className="glyph-tile text-2xl" aria-hidden>评</span>
                      <span className="mt-1 block font-song text-sm font-bold">{t.name}</span>
                      <span className="mt-0.5 inline-block rounded bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--on-ink)]">{TIER_WORD[t.tier] ?? t.tier}阶</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{t.desc}</span>
                      <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{chosen ? "✓ 已带走 · 再点取消" : "点此带走"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* U-029 天赋取舍：带入下一世的天赋由玩家亲自圈定，上限
              3 项，未圈定的清除——候选 = 上一世已带天赋 + 降生抽选
              里已选的新天赋。未干预时按默认（旧天赋 + 降生已选）
              显示，首次点选即按默认初始化名单再增删。 */}
          {re.pastTalents.length > 0 || state.lineage.talentLegacy.vault.length > 0 ? (
            <fieldset>
              <legend className="text-sm font-bold">天赋取舍 · 圈定带入下一世的天赋（上限 3 项，未选清除）</legend>
              {(() => {
                const chosenDraw = draw ? draw.talentChoices.filter((t) => draw.chosenTalents.includes(t.id)) : [];
                const vaultCands = state.lineage.talentLegacy.vault.filter((t) => !re.pastTalents.some((p) => p.id === t.id) && !chosenDraw.some((p) => p.id === t.id));
                const cands = [...re.pastTalents, ...chosenDraw.filter((t) => !re.pastTalents.some((p) => p.id === t.id)), ...vaultCands];
                const keptIds = re.talentKeepIds ?? [...re.pastTalents.map((t) => t.id), ...chosenDraw.map((t) => t.id)].slice(0, 3);
                return (<>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                    上一世的天赋不会自动跟人走：在这里亲自圈定要带入下一世的，最多 <b>3 项</b>，没圈中的就此清除、不入下世。当前圈定 <b>{keptIds.length}/3</b> 项{re.talentKeepIds === null ? "（尚未干预，按默认：旧天赋 + 降生抽选已选）" : ""}；已满 3 项时，先取消一项才能再圈新的。结算词条与转世身特质天赋在降生时另行并入，同样受上限约束。{vaultCands.length > 0 ? "成就抽奖天赋库里的天赋也在候选之列，圈定才带走。" : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {cands.map((t) => {
                      const kept = keptIds.includes(t.id);
                      return (
                        <button key={t.id} type="button" disabled={busy}
                          aria-pressed={kept}
                          aria-label={`${kept ? "取消带入" : "圈定带入"}天赋${t.name}：${t.desc}`}
                          onClick={() => onToggleKeepTalent(t.id)}
                          className={`rounded-full border-2 px-3 py-2 text-xs font-bold disabled:opacity-40 ${kept ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)] text-[var(--dim)]"}`}>
                          {kept ? "✓ " : ""}{t.name}（{TIER_WORD[t.tier] ?? t.tier}）· {t.desc}
                        </button>
                      );
                    })}
                  </div>
                </>);
              })()}
            </fieldset>
          ) : null}

          {/* 传承点赎回：法宝 / 功法 / 遗藏 */}
          <fieldset>
            <legend className="text-sm font-bold">用传承点赎回保留（法宝限一件；功法本世、前世各限一部；道体取上一世命格，限一道；遗藏不限；点数不够就得取舍）</legend>
            <div className="mt-2 space-y-3">
              {(["artifact", "technique", "treasure", "destiny"] as const).map((kind) => {
                const cands = re.keepsakeCandidates.filter((k) => k.kind === kind);
                // U-618：本命法宝候选只含本世实际持有的那一件；本世一
                // 件法宝都没有时，本命法宝挑选区整个不显示。功法同
                // 口径（2026-11-18 自测修复）：只含本世实际学过的那
                // 门，未学功法时功法挑选区整个不显示。
                if ((kind === "artifact" || kind === "technique") && cands.length === 0) return null;
                const lockedCand = kind === "artifact" ? cands.find((k) => k.locked) : undefined;
                return (
                <div key={kind}>
                  <p className="mb-1.5 text-xs font-bold text-[var(--dim)]">{kind === "artifact" ? "本命法宝（本世所得）" : kind === "technique" ? "功法（本世所学与前世所学）" : kind === "destiny" ? "道体（上一世命格）" : "前世遗藏（埋点由天意随机定，后世凭线索寻挖）"}</p>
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
                          <span className="glyph-tile text-2xl" aria-hidden>{kind === "artifact" ? (KEEPSAKE_ARTIFACTS.find((a) => a.id === k.id)?.icon ?? "剑") : kind === "technique" ? "法" : kind === "destiny" ? "命" : (TREASURE_OPTIONS.find((t) => t.id === k.id)?.icon ?? "匣")}</span>
                          <span className="mt-1 block font-song text-sm font-bold">{k.name}</span>
                          {kind === "technique" && k.pastLife && <span className="mt-0.5 inline-block rounded bg-[var(--accent)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--on-bright)]">前世所学</span>}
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

          {/* U-056 前世遗憾核对：这一世开始时立下的清单，结算当面
              核对了结几项——按完成度给传承点/记忆碎片奖励（已并
              入下方传承点结余与碎片入账）。 */}
          {re.regretReport.total > 0 && (
            <fieldset>
              <legend className="text-sm font-bold">前世遗憾 · 本世了结核对（{re.regretReport.doneCount}/{re.regretReport.total}）</legend>
              <ul className="mt-2 space-y-1.5">
                {re.regretReport.items.map((it, i) => (
                  <li key={i} className="rounded-xl bg-[var(--surface2)] px-3 py-2 text-sm leading-relaxed">
                    <span className={`mr-1.5 font-bold ${it.done ? "text-[var(--accent)]" : "text-[var(--red)]"}`}>{it.done ? "✓ 了结" : "✗ 未了"}</span>{it.label}
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 text-[11px] leading-snug text-[var(--dim)]">
                {re.regretReport.legacy > 0 || re.regretReport.shards > 0
                  ? <>完成度奖励已入账：传承点 +{re.regretReport.legacy}{re.regretReport.shards > 0 ? `、记忆碎片 +${re.regretReport.shards}` : ""}（含在下方传承点结余里，可直接用于赎回）。</>
                  : "未达奖励档（至少了结一项才有奖励），无奖励入账。"}
              </p>
            </fieldset>
          )}

          {/* U-051 传承点入门前世功法：图鉴里收着、这一世没练过的
              功法，用低于赎回价的入门价买一个「入门」——下一世
              直接带着这门功法降生，但从第一层、零熟练重新练（赎
              回则是带着原层数与熟练走）。与赎回、免费带走三者
              互斥，只带一部。 */}
          {re.entryTechniqueCandidates.length > 0 && (
            <fieldset>
              <legend className="text-sm font-bold">传承点入门 · 前世功法从头练（入门价低于赎回价，下一世自第一层起）</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {re.entryTechniqueCandidates.map((cand) => {
                  const chosen = re.entryTechniqueId === cand.id;
                  const afford = chosen || keptCost + cand.cost <= budget;
                  return (
                    <button key={cand.id} type="button" disabled={busy || !afford} aria-pressed={chosen}
                      aria-label={`${chosen ? "取消入门" : "入门"}${cand.name}，需传承点 ${cand.cost}，下一世自第一层从头练`}
                      onClick={() => onSelectEntryTechnique(cand.id)}
                      className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                      <span className="glyph-tile text-2xl" aria-hidden>法</span>
                      <span className="mt-1 block font-song text-sm font-bold">{cand.name}</span>
                      <span className="mt-0.5 inline-block rounded bg-[var(--ink)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--on-ink)]">{cand.grade}阶</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{cand.desc}</span>
                      <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{chosen ? "✓ 已定入门 · 再点取消" : `入门价 ${cand.cost} 传承点`}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-[var(--dim)]">入门与赎回、免费带走互斥：选了入门，赎回与免费带走的功法选择会一并取消（点数不够时按未选处理）。想带着原层数走，去上面赎回；想从头练，选这里更便宜。</p>
            </fieldset>
          )}

          {/* U-065 三选一继承抉择：不抉择 = 照旧四样都继承；抉择
              后只保所选一项，其余通道关闭——被放弃的赎回按原价
              退点，被压下的修为/天赋不折算。 */}
          <fieldset>
            <legend className="text-sm font-bold">三选一继承抉择（可选 · 不选则照旧）</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([
                { id: "talent" as const, glyph: "赋", title: "只保天赋", desc: "天赋保留照常（传承点赎回的那份也算）；修为不继承，法宝赎回作废退点，功法赎回与入门一并取消。" },
                { id: "cultivation" as const, glyph: "修", title: "只保修为", desc: "继承修为照常，还可赎回功法与遗藏；天赋全部不带走，法宝赎回作废退点。" },
                { id: "artifact" as const, glyph: "宝", title: "只保法宝", desc: "所选本命法宝免传承点直接带走；修为不继承、天赋全部不带走，功法赎回与入门一并取消。未选法宝时选此项等于空手过桥。" },
              ]).map((opt) => {
                const chosen = re.inheritFocus === opt.id;
                return (
                  <button key={opt.id} type="button" disabled={busy} aria-pressed={chosen}
                    aria-label={`${chosen ? "取消抉择" : "抉择"}：${opt.title}。${opt.desc}`}
                    onClick={() => onSelectInheritFocus(chosen ? "" : opt.id)}
                    className={`rounded-xl border-2 p-2.5 text-center disabled:opacity-40 ${chosen ? "border-[var(--gold)] bg-[var(--gold-soft)]" : "border-[var(--border)]"}`}>
                    <span className="glyph-tile text-2xl" aria-hidden>{opt.glyph}</span>
                    <span className="mt-1 block font-song text-sm font-bold">{opt.title}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-[var(--dim)]">{opt.desc}</span>
                    <span className="mt-1 block text-[11px] font-bold text-[var(--gold)]">{chosen ? "✓ 已抉择 · 再点取消" : "点此抉择"}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-[var(--dim)]">抉择只影响这一回轮回：放弃的通道不给任何折算补偿（法宝赎回退点除外）；不抉择时，天赋、修为、法宝、功法照旧四样都可继承。</p>
          </fieldset>

          {/* U-043 死前埋宝：把这一世行囊里的一批资源亲手藏进一
              处地点，后世到原地迎战守宝傀儡、胜则整批必定取回
              （与 U-423 一件实物埋宝并列，互不影响）。已有未取
              回的死前埋宝时只显示其存量、不再新埋。 */}
          <fieldset>
            <legend className="text-sm font-bold">死前埋宝 · 给后世留一批资源（可选）</legend>
            {state.deathCache ? (
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--dim)]">
                第{state.deathCache.buriedLife}世已在「{state.deathCache.locationName}」藏下{state.deathCache.itemsText}，尚未取回——一处死前埋宝未取回前，不能再埋新的。
              </p>
            ) : (
              <>
                <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                  这一世行囊现有：灵石 {c.stones}、疗伤丹 {c.pills.heal}、聚气丹 {c.pills.cult}、破境丹 {c.pills.brk}。挑一处地点，把灵石、丹药与一种矿石各填要藏的数量（都留空 = 不埋）——埋下即从这一世行囊扣除，后世到原地迎战守宝傀儡，胜则整批原样取回，败了宝仍在原地。
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <label className="text-xs font-bold text-[var(--dim)]">埋宝地点
                    <select value={cacheLoc} onChange={(e) => setCacheLoc(e.target.value)} aria-label="死前埋宝的埋藏地点"
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]">
                      <option value="">（选一处地点）</option>
                      {state.locations.map((l) => (<option key={l.id} value={l.id}>{l.name}</option>))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[var(--dim)]">灵石（余 {c.stones}）
                    <input type="number" inputMode="numeric" {...FIELDS.buryDeathCache.stones} value={cacheStones} onChange={(e) => setCacheStones(e.target.value)} aria-label={`要埋的灵石数量，最多 ${c.stones}`}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm outline-none focus:border-[var(--accent)]" />
                  </label>
                  <label className="text-xs font-bold text-[var(--dim)]">疗伤丹（余 {c.pills.heal}）
                    <input type="number" inputMode="numeric" {...FIELDS.buryDeathCache.pillHeal} value={cacheHeal} onChange={(e) => setCacheHeal(e.target.value)} aria-label={`要埋的疗伤丹数量，最多 ${c.pills.heal}`}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm outline-none focus:border-[var(--accent)]" />
                  </label>
                  <label className="text-xs font-bold text-[var(--dim)]">聚气丹（余 {c.pills.cult}）
                    <input type="number" inputMode="numeric" {...FIELDS.buryDeathCache.pillCult} value={cacheCult} onChange={(e) => setCacheCult(e.target.value)} aria-label={`要埋的聚气丹数量，最多 ${c.pills.cult}`}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm outline-none focus:border-[var(--accent)]" />
                  </label>
                  <label className="text-xs font-bold text-[var(--dim)]">破境丹（余 {c.pills.brk}）
                    <input type="number" inputMode="numeric" {...FIELDS.buryDeathCache.pillBrk} value={cacheBrk} onChange={(e) => setCacheBrk(e.target.value)} aria-label={`要埋的破境丹数量，最多 ${c.pills.brk}`}
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm outline-none focus:border-[var(--accent)]" />
                  </label>
                  <label className="text-xs font-bold text-[var(--dim)]">矿石（选一种）
                    <select value={cacheOreId} onChange={(e) => setCacheOreId(e.target.value)} aria-label="要埋的矿石种类"
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]">
                      <option value="">（不埋矿石）</option>
                      {state.forge.tiers.filter((t) => (c.ores[t.id] ?? 0) > 0).map((t) => (<option key={t.id} value={t.id}>{t.name}（余 {c.ores[t.id] ?? 0}）</option>))}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-[var(--dim)]">矿石数量
                    <input type="number" inputMode="numeric" {...FIELDS.buryDeathCache.oreCount} value={cacheOreCount} onChange={(e) => setCacheOreCount(e.target.value)} aria-label="要埋的矿石数量"
                      className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-sm outline-none focus:border-[var(--accent)]" />
                  </label>
                </div>
                <button type="button" disabled={busy || !cacheLoc}
                  aria-label="把填好的资源埋进所选地点，给后世取回"
                  onClick={() => onBuryDeathCache({
                    locationId: cacheLoc,
                    stones: Math.max(0, Math.floor(Number(cacheStones) || 0)),
                    pillHeal: Math.max(0, Math.floor(Number(cacheHeal) || 0)),
                    pillCult: Math.max(0, Math.floor(Number(cacheCult) || 0)),
                    pillBrk: Math.max(0, Math.floor(Number(cacheBrk) || 0)),
                    oreId: cacheOreId,
                    oreCount: Math.max(0, Math.floor(Number(cacheOreCount) || 0)),
                  })}
                  className="mt-2 w-full rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-bold disabled:opacity-40">
                  埋下这批资源（从这一世行囊扣除）
                </button>
              </>
            )}
          </fieldset>

          {/* 下一世降生抽选（Q13：各自独立随机/自选；姓名在下方自填或随机） */}
          <fieldset>
            <legend className="text-sm font-bold">下一世降生抽选 · 出身/命格/灵根/天赋各自独立（已有天赋 {c.talentNames.length}/3，新天赋将替换最旧的）</legend>
            <div className="mt-2">
              {draw ? (
                <BirthDrawPanel state={state} draw={draw} busy={busy || drawing} rootLockedId={lockedRoot}
                  onChoice={onChoice} onTalents={onTalents} onRedraw={onDraw} onSelectPack={onSelectPack} onBirthSect={onBirthSect} />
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

          {/* U-047 轮回推演预览：确认之前先看一眼下一世的大致走
              向——按当前全部选择（赎回/取舍/抉择/功德/打包/抽
              选）现算，改选即刷新；只展示、不改结算。 */}
          {re.preview.lines.length > 0 && (
            <div className="rounded-xl border border-dashed border-[var(--gold)] bg-[var(--surface)] p-3">
              <p className="font-brush text-base font-black"><Seal ch="演" /> 推演预览 · 下一世大致走向</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                {re.preview.lines.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}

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
