// 第 62 批宗门天下面板（宗门经营 P2 簇）：U-139 全套开宗、
// U-205 一人小派、U-137 灵山分堂、U-138 粮仓与堂主、U-143
// 基地经营、U-149 自创功法、U-167/U-166 势力网络与敌友定
// 夺、U-189 站队、U-190 四方声望。全部按钮走 onSectWorld
// （api.sectWorld），状态不合时服务端记提示日志，面板只呈
// 现 respond 下发的 sectWorld 段，不自算数值。

import { useState } from "react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import type { SectWorldArgs, SectExpansionArgs, State } from "./types";

const FIELDS = actionFields<typeof Actions>();

type SectWorld = State["sectEstate"]["sectWorld"];
type SectExpansion = State["sectEstate"]["sectExpansion"];
type Disciple = State["sectEstate"]["disciples"][number];

const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const btnGold = "rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";

export function SectWorldPanel({ data, disciples, stones, realmIdx, hasSectRank, busy, locked, onSectWorld, expansion, onSectExpansion }: {
  data: SectWorld;
  disciples: Disciple[];
  stones: number;
  realmIdx: number;
  hasSectRank: boolean;
  busy: boolean;
  locked: boolean;
  onSectWorld: (args: SectWorldArgs) => void;
  expansion: SectExpansion;
  onSectExpansion: (args: SectExpansionArgs) => void;
}) {
  const [soloName, setSoloName] = useState("");
  const [techA, setTechA] = useState("");
  const [techB, setTechB] = useState("");
  const [postPicks, setPostPicks] = useState<Record<string, string>>({});
  const dis = busy || locked;
  const mode = data.mode;
  const modeName = mode === "grand" ? `全套宗门 · ${data.tierName}` : mode === "light" ? "轻量门派" : mode === "solo" ? "一人小派" : "尚未立派";

  return (
    <section aria-label="宗门天下" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
      <h2 className="font-brush text-base font-black">宗门天下 <span className="ml-1 align-middle text-[11px] font-normal text-[var(--dim)]">开宗 · 版图 · 粮仓 · 基地 · 外交</span></h2>

      {/* ===== U-139 / U-205 门派形态 ===== */}
      <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface2)] p-3">
        <p className="text-sm"><b>门派形态 · {modeName}</b>
          {mode === "solo" && <span className="ml-2 text-xs text-[var(--dim)]">逐境解锁：筑基收徒 · 金丹立规{data.precept ? `（已立${data.precept === "strict" ? "严规" : "宽规"}）` : ""} · 元婴收供奉</span>}
          {mode === "grand" && <span className="ml-2 text-xs text-[var(--dim)]">品阶 {data.tier}/5 · 分堂上限 {data.branchCap} 处</span>}
          {mode === "light" && <span className="ml-2 text-xs text-[var(--dim)]">分堂上限 {data.branchCap} 处 · 金丹后可开宗立全套</span>}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {!mode && !hasSectRank && (
            <>
              <input type="text" {...FIELDS.sectWorld.name} aria-label="一人小派名号" placeholder="小派名号（可空）" value={soloName} onChange={(e) => setSoloName(e.target.value)}
                className="min-w-0 flex-1 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs" />
              <button type="button" disabled={dis || stones < data.soloFoundStones} className={btnMain}
                aria-label={`立一人小派：散修起步，灵石 ${data.soloFoundStones}，随境界逐项解锁收徒立规收供奉`}
                onClick={() => onSectWorld({ kind: "soloFound", name: soloName.trim() || undefined })}>
                立一人小派（灵石 {data.soloFoundStones}）
              </button>
            </>
          )}
          {mode === "solo" && (
            <>
              <button type="button" disabled={dis || realmIdx < data.recruitRealmIdx || stones < data.soloExpandStones} className={btnMain}
                aria-label={`扩为轻量门派：需筑基且灵石 ${data.soloExpandStones}`}
                onClick={() => onSectWorld({ kind: "expandSolo" })}>
                扩为轻量门派（灵石 {data.soloExpandStones}）
              </button>
              {realmIdx >= data.preceptRealmIdx && !data.precept && (
                <>
                  <button type="button" disabled={dis} className={btn} aria-label="立严规：弟子修行额外催长" onClick={() => onSectWorld({ kind: "setPrecept", precept: "strict" })}>立严规（催长修行）</button>
                  <button type="button" disabled={dis} className={btn} aria-label="立宽规：弟子自在修行" onClick={() => onSectWorld({ kind: "setPrecept", precept: "loose" })}>立宽规（自在安稳）</button>
                </>
              )}
            </>
          )}
          {mode === "light" && (
            <>
              <button type="button" disabled={dis || data.foundingToken >= 1 || stones < data.tokenStones} className={btn}
                aria-label={`购开宗令：灵石 ${data.tokenStones}，限持一枚`}
                onClick={() => onSectWorld({ kind: "buyToken" })}>
                购开宗令（灵石 {data.tokenStones}）{data.foundingToken >= 1 ? " · 已持有" : ""}
              </button>
              <button type="button" disabled={dis || realmIdx < data.grandMinRealmIdx || data.foundingToken < 1} className={btnGold}
                aria-label="开宗大典：金丹加开宗令，把轻量门派立成全套宗门"
                onClick={() => onSectWorld({ kind: "grandFound" })}>
                开宗大典（全套宗门）
              </button>
              <button type="button" disabled={dis || realmIdx < data.grandMinRealmIdx} className={btn}
                aria-label={`以传承点兑换开宗资格：传承点 ${data.tokenLegacyPoints}`}
                onClick={() => onSectWorld({ kind: "grandFound", useLegacy: true })}>
                传承点 {data.tokenLegacyPoints} 兑换开宗
              </button>
            </>
          )}
          {mode === "grand" && data.nextTierCost > 0 && (
            <button type="button" disabled={dis || stones < data.nextTierCost || disciples.length < data.nextTierDisciplesNeed} className={btnGold}
              aria-label={`升山门品阶：灵石 ${data.nextTierCost}，需弟子 ${data.nextTierDisciplesNeed} 人`}
              onClick={() => onSectWorld({ kind: "upgradeTier" })}>
              升品阶（灵石 {data.nextTierCost} · 需弟子 {data.nextTierDisciplesNeed} 人）
            </button>
          )}
        </div>
      </div>

      {/* ===== U-137 分堂 ===== */}
      {mode && (
        <div className="mt-3">
          <p className="font-song text-sm font-bold">灵山与分堂 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">已开 {data.branches.filter((b) => b.opened).length}/{data.branchCap} 处 · 产出与维护按月结算</span></p>
          <div className="mt-2 grid gap-2">
            {data.branches.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm"><b>{b.name}</b> <span className="text-[11px] text-[var(--dim)]">{b.kind} · 维护 {b.upkeepPerMonth}/月 · {b.yieldText}</span></p>
                  <p className="text-[11px] leading-relaxed text-[var(--dim)]">{b.desc}</p>
                </div>
                {b.opened
                  ? <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold">已开辟</span>
                  : <button type="button" disabled={dis || stones < b.costStones} className={btn}
                      aria-label={`开辟${b.name}：灵石 ${b.costStones}`}
                      onClick={() => onSectWorld({ kind: "openBranch", branchId: b.id })}>开辟（灵石 {b.costStones}）</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== U-138 粮仓与堂主 ===== */}
      {mode && (
        <div className="mt-3">
          <p className="font-song text-sm font-bold">粮仓与堂主 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">粮草 {data.granary.food}（月耗 {data.granary.foodNeedPerMonth}）· 材料 {data.granary.materials}（月耗 {data.granary.materialsNeedPerMonth}）{data.granary.deficit ? " · 上月失衡！" : ""}</span></p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" disabled={dis || stones < data.granary.buyFoodStones * 10} className={btn}
              aria-label={`采购粮草 10 份：灵石 ${data.granary.buyFoodStones * 10}`}
              onClick={() => onSectWorld({ kind: "buyFood", count: 10 })}>买粮草 ×10（灵石 {data.granary.buyFoodStones * 10}）</button>
            <button type="button" disabled={dis || stones < data.granary.buyMaterialsStones * 10} className={btn}
              aria-label={`采购材料 10 份：灵石 ${data.granary.buyMaterialsStones * 10}`}
              onClick={() => onSectWorld({ kind: "buyMaterials", count: 10 })}>买材料 ×10（灵石 {data.granary.buyMaterialsStones * 10}）</button>
          </div>
          <div className="mt-2 grid gap-2">
            {data.granary.posts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm"><b>{p.name}</b> <span className="text-[11px] text-[var(--dim)]">{p.effectText}{p.holderName ? ` · 现任 ${p.holderName}` : " · 空悬"}</span></p>
                  <p className="text-[11px] leading-relaxed text-[var(--dim)]">{p.desc}</p>
                </div>
                <select aria-label={`为${p.name}选任弟子（需筑基以上弟子）`} value={postPicks[p.id] ?? p.holderId}
                  onChange={(e) => setPostPicks((s) => ({ ...s, [p.id]: e.target.value }))}
                  className="rounded-full bg-[var(--surface)] px-2 py-1.5 text-xs">
                  <option value="">选弟子…</option>
                  {disciples.map((d) => <option key={d.id} value={d.id}>{d.name}（{d.realmName}境）</option>)}
                </select>
                <button type="button" disabled={dis || !(postPicks[p.id] ?? p.holderId)} className={btn}
                  aria-label={`任命所选弟子为${p.name}`}
                  onClick={() => onSectWorld({ kind: "appointPost", postId: p.id, discipleId: postPicks[p.id] ?? p.holderId })}>任命</button>
                {p.holderId && <button type="button" disabled={dis} className={btn}
                  aria-label={`撤下${p.name}`} onClick={() => onSectWorld({ kind: "dismissPost", postId: p.id })}>撤任</button>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== U-143 基地 ===== */}
      <div className="mt-3">
        <p className="font-song text-sm font-bold">村落基地 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">{data.homestead.claimed ? `繁荣 ${data.homestead.prosperity}/${data.homestead.prosperityTarget} · 门人 ${data.homestead.retainers}/${data.homestead.retainerCap} · 归属跨世保留（数值每世重起）` : "尚未认领 · 归属跨世保留"}</span></p>
        {!data.homestead.claimed ? (
          <button type="button" disabled={dis || stones < data.homestead.claimStones} className={btnMain + " mt-2"}
            aria-label={`认领村落基地：灵石 ${data.homestead.claimStones}，归属跨世保留`}
            onClick={() => onSectWorld({ kind: "claimHomestead" })}>认领基地（灵石 {data.homestead.claimStones}）</button>
        ) : (
          <>
            <div className="mt-2 grid gap-2">
              {data.homestead.facilities.map((f) => (
                <div key={f.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm"><b>{f.name}</b> <span className="text-[11px] text-[var(--dim)]">繁荣 +{f.prosperity} · 营生 {f.yieldStonesPerMonth} 灵石/月</span></p>
                    <p className="text-[11px] leading-relaxed text-[var(--dim)]">{f.desc}</p>
                  </div>
                  {f.built
                    ? <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-bold">已建成</span>
                    : <button type="button" disabled={dis || stones < f.costStones} className={btn}
                        aria-label={`建设${f.name}：灵石 ${f.costStones}，设施跨世保留`}
                        onClick={() => onSectWorld({ kind: "buildHomestead", facilityId: f.id })}>建设（灵石 {f.costStones}）</button>}
                </div>
              ))}
            </div>
            <button type="button" disabled={dis || data.homestead.retainers < 1 || !mode} className={btn + " mt-2"}
              aria-label="把基地门人招入自家门派名册作弟子"
              onClick={() => onSectWorld({ kind: "homesteadRecruit" })}>门人入册为弟子（现有门人 {data.homestead.retainers}）</button>
          </>
        )}
      </div>

      {/* ===== U-149 自创功法 ===== */}
      <div className="mt-3">
        <p className="font-song text-sm font-bold">自创功法 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">金丹后熔铸两门已学功法 · 全套宗门可立镇派</span></p>
        {data.createdTechs.length > 0 && (
          <div className="mt-2 grid gap-2">
            {data.createdTechs.map((t) => (
              <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
                <p className="min-w-0 flex-1 text-sm"><b>{t.name}</b> <span className="text-[11px] text-[var(--dim)]">威能 {t.power} · 熔铸自 {t.basedOnNames.join(" + ")}{data.signatureTechId === t.id ? " · 镇派功法" : ""}</span></p>
                {mode === "grand" && data.signatureTechId !== t.id && (
                  <button type="button" disabled={dis} className={btnGold}
                    aria-label={`立${t.name}为镇派功法：门下弟子每月受传功进益`}
                    onClick={() => onSectWorld({ kind: "setSignature", techId: t.id })}>立为镇派</button>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <select aria-label="自创功法所用第一门已学功法" value={techA} onChange={(e) => setTechA(e.target.value)} className="rounded-full bg-[var(--surface2)] px-2 py-1.5 text-xs">
            <option value="">第一门功法…</option>
            {data.learnedTechs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <select aria-label="自创功法所用第二门已学功法" value={techB} onChange={(e) => setTechB(e.target.value)} className="rounded-full bg-[var(--surface2)] px-2 py-1.5 text-xs">
            <option value="">第二门功法…</option>
            {data.learnedTechs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <button type="button" disabled={dis || realmIdx < data.createTechMinRealmIdx || !techA || !techB || techA === techB || stones < data.createTechCost} className={btnMain}
            aria-label={`熔铸自创功法：灵石 ${data.createTechCost}，需金丹且两门功法不同`}
            onClick={() => onSectWorld({ kind: "createTech", techA, techB })}>熔铸自创（灵石 {data.createTechCost}）</button>
        </div>
      </div>

      {/* ===== U-189 站队 + U-167/U-166 势力网 ===== */}
      <div className="mt-3">
        <p className="font-song text-sm font-bold">势力格局 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">{data.camp ? `已站队${data.camp === "holy" ? "圣地一脉" : "世家一脉"}（本世）` : "尚未站队"} · 定友需关系 ≥ {data.friendNeedRelation} · 赠礼 {data.giftStones} 灵石</span></p>
        {!data.camp && (
          <div className="mt-2 flex flex-wrap gap-2">
            {data.camps.map((cp) => (
              <button key={cp.id} type="button" disabled={dis} className={btn}
                aria-label={`站队${cp.name}：本方势力关系上升，对立方交恶并成为仇敌来源，本世不可更改`}
                onClick={() => onSectWorld({ kind: "chooseCamp", campId: cp.id })}>站队 · {cp.name}</button>
            ))}
          </div>
        )}
        <div className="mt-2 grid gap-2">
          {data.factions.map((f) => (
            <div key={f.id} className="rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
              <p className="text-sm"><b>{f.name}</b>
                <span className="ml-1 rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px]">{f.kind}</span>
                {f.camp && <span className="ml-1 rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px]">{f.camp === "holy" ? "圣地一脉" : "世家一脉"}</span>}
                <span className="ml-1 text-[11px] text-[var(--dim)]">关系 {f.relation} · {f.tier}{f.stance === "friend" ? " · 已定友（月回馈 " + f.benefitText + "）" : f.stance === "enemy" ? " · 已列敌册" : ""}</span>
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--dim)]">{f.desc}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <button type="button" disabled={dis || f.giftReadyInMonths > 0 || stones < data.giftStones} className={btn}
                  aria-label={`赠礼${f.name}：灵石 ${data.giftStones}，关系上升${f.giftReadyInMonths > 0 ? `，冷却还差 ${f.giftReadyInMonths} 个月` : ""}`}
                  onClick={() => onSectWorld({ kind: "giftFaction", factionId: f.id })}>赠礼{f.giftReadyInMonths > 0 ? `（${f.giftReadyInMonths} 月后）` : ""}</button>
                <button type="button" disabled={dis || stones < f.favorCostStones} className={btn}
                  aria-label={`替${f.name}办委托：垫付灵石 ${f.favorCostStones}，关系大幅上升`}
                  onClick={() => onSectWorld({ kind: "favorFaction", factionId: f.id })}>办委托（{f.favorCostStones}）</button>
                {f.stance !== "friend" && <button type="button" disabled={dis || f.relation < data.friendNeedRelation} className={btnMain}
                  aria-label={`与${f.name}定夺为友：需关系达到 ${data.friendNeedRelation}，定友后每月回馈 ${f.benefitText}`}
                  onClick={() => onSectWorld({ kind: "stanceFaction", factionId: f.id, stance: "friend" })}>定友</button>}
                {f.stance !== "enemy" && <button type="button" disabled={dis} className={btn}
                  aria-label={`把${f.name}定夺为敌：断绝回馈，可率门下讨伐夺利`}
                  onClick={() => onSectWorld({ kind: "stanceFaction", factionId: f.id, stance: "enemy" })}>定敌</button>}
                {f.stance && <button type="button" disabled={dis} className={btn}
                  aria-label={`撤回与${f.name}的敌友定夺，回到中立`}
                  onClick={() => onSectWorld({ kind: "stanceFaction", factionId: f.id, stance: "neutral" })}>撤回定夺</button>}
                {f.stance === "enemy" && <button type="button" disabled={dis || f.raidReadyInMonths > 0} className={btnGold}
                  aria-label={`率门下讨伐${f.name}：胜可缴获灵石 ${f.raidRewardStones}${f.raidReadyInMonths > 0 ? `，冷却还差 ${f.raidReadyInMonths} 个月` : ""}`}
                  onClick={() => onSectWorld({ kind: "raidFaction", factionId: f.id })}>讨伐（缴获 {f.raidRewardStones}）</button>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== U-190 四方声望 ===== */}
      <div className="mt-3">
        <p className="font-song text-sm font-bold">驭妖四方声望 <span className="ml-1 text-[11px] font-normal text-[var(--dim)]">声望 0–100 · 档位 25/50/75 解锁供奉 · 抬一方压对立方</span></p>
        <div className="mt-2 grid gap-2">
          {data.powers.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm"><b>{p.name}</b> <span className="text-[11px] text-[var(--dim)]">声望 {p.rep} · 第 {p.tier} 档 · 对立 {p.rivalName}</span></p>
                <p className="text-[11px] leading-relaxed text-[var(--dim)]">{p.desc}</p>
              </div>
              <button type="button" disabled={dis || stones < data.powerGiftStones} className={btn}
                aria-label={`赠礼${p.name}：灵石 ${data.powerGiftStones}，声望上升、对立的${p.rivalName}声望下降`}
                onClick={() => onSectWorld({ kind: "powerGift", powerId: p.id })}>赠礼（{data.powerGiftStones}）</button>
              <button type="button" disabled={dis || p.aidReadyInMonths > 0 || realmIdx < data.powerAidMinRealmIdx || stones < data.powerAidStones} className={btn}
                aria-label={`替${p.name}助战：灵石 ${data.powerAidStones}，需金丹，声望大涨${p.aidReadyInMonths > 0 ? `，冷却还差 ${p.aidReadyInMonths} 个月` : ""}`}
                onClick={() => onSectWorld({ kind: "powerAid", powerId: p.id })}>助战（{data.powerAidStones}）</button>
            </div>
          ))}
        </div>
      </div>

      {/* ===== 第 63 批：格局扩张（U-191/U-201/U-202/U-203/U-204） ===== */}
      <div className="mt-4 border-t border-[var(--border)] pt-3">
        <p className="font-brush text-sm font-black">格局扩张 <span className="ml-1 font-song text-[11px] font-normal text-[var(--dim)]\">教派 · 占岛 · 道场 · 仙朝 · 天庭</span></p>

        {/* U-191 教派与法宝 */}
        <p className="mt-2 text-sm"><b>教派格局</b>
          {expansion.creedId
            ? <span className="ml-2 text-xs text-[var(--dim)]\">已入{expansion.creeds.find((d) => d.id === expansion.creedId)?.name ?? "教"} · 教派声望 {expansion.creedPrestige}/{expansion.creedPrestigeCap}</span>
            : <span className="ml-2 text-xs text-[var(--dim)]\">尚未入局 · 筑基后择一教（灵石 {expansion.joinStones}）</span>}
        </p>
        {!expansion.creedId && (
          <div className="mt-2 flex flex-wrap gap-2">
            {expansion.creeds.map((d) => (
              <button key={d.id} type="button" disabled={dis || realmIdx < expansion.creedMinRealmIdx || stones < expansion.joinStones} className={btn}
                aria-label={`入${d.name}的局：灵石 ${expansion.joinStones}，入局后教派声望与法宝归属双线并行`}
                onClick={() => onSectExpansion({ kind: "chooseCreed", creedId: d.id })}>入{d.name}（{expansion.joinStones}）</button>
            ))}
          </div>
        )}
        <div className="mt-2 grid gap-2">
          {expansion.relics.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm"><b>{r.name}</b> <span className="text-[11px] text-[var(--dim)]\">{r.owner === "player" ? `在你手中 · 供奉灵石 ${r.yieldStonesPerMonth}/月` : `由${r.guardianName}代管`}</span></p>
                <p className="text-[11px] leading-relaxed text-[var(--dim)]">{r.desc}</p>
              </div>
              {r.owner !== "player" && (
                <button type="button" disabled={dis || !expansion.creedId || r.contestReadyInMonths > 0 || stones < expansion.contestStones} className={btnGold}
                  aria-label={`争夺${r.name}：灵石 ${expansion.contestStones}，需先入局，胜则法宝易主并涨教派声望，败则与${r.guardianName}结仇${r.contestReadyInMonths > 0 ? `，冷却还差 ${r.contestReadyInMonths} 个月` : ""}`}
                  onClick={() => onSectExpansion({ kind: "contestRelic", relicId: r.id })}>争夺（{expansion.contestStones}）</button>
              )}
            </div>
          ))}
        </div>

        {/* U-201 占岛扩张 */}
        <p className="mt-3 text-sm"><b>势力扩张</b> <span className="ml-2 text-xs text-[var(--dim)]\">占岛 · 合纵 · 攻占三式 · 需自家门派</span></p>
        <div className="mt-2 grid gap-2">
          {expansion.islands.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-2 rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-sm"><b>{i.name}</b> <span className="text-[11px] text-[var(--dim)]\">{i.mode === "occupy" ? `占岛 · 驻守弟子 ${i.needDisciples}` : i.mode === "alliance" ? `合纵 · 与${i.allyName}关系 ${i.allyRelation}/${i.allianceNeedRelation}` : "攻占 · 门下战力定胜算"} · 产出灵石 {i.yieldStonesPerMonth}/月{i.occupied ? " · 已在版图" : ""}</span></p>
                <p className="text-[11px] leading-relaxed text-[var(--dim)]">{i.desc}</p>
              </div>
              {!i.occupied && (
                <button type="button" disabled={dis || stones < i.costStones} className={btn}
                  aria-label={`${i.mode === "occupy" ? "占下" : i.mode === "alliance" ? "合纵共占" : "攻占"}${i.name}：灵石 ${i.costStones}，占下后每月产出灵石 ${i.yieldStonesPerMonth}`}
                  onClick={() => onSectExpansion({ kind: "expandIsland", islandId: i.id })}>{i.mode === "occupy" ? "占岛" : i.mode === "alliance" ? "合纵共占" : "攻占"}（{i.costStones}）</button>
              )}
            </div>
          ))}
        </div>

        {/* U-202 道场 / U-203 仙朝 / U-204 天庭 */}
        <div className="mt-3 grid gap-2">
          <div className="rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
            <p className="text-sm"><b>自开道场</b> <span className="text-[11px] text-[var(--dim)]\">{expansion.daoFounded ? `归属跨世 · 听道者 ${expansion.daoListeners}/${expansion.daoListenerCap}${expansion.daoCovenant ? " · 万族盟约已立" : ""}` : `未开辟 · 元婴后灵石 ${expansion.daoFoundStones}`}</span></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {!expansion.daoFounded && (
                <button type="button" disabled={dis || realmIdx < expansion.daoFoundMinRealmIdx || stones < expansion.daoFoundStones} className={btnMain}
                  aria-label={`开辟道场：灵石 ${expansion.daoFoundStones}，需元婴，道场归属跨世保留`}
                  onClick={() => onSectExpansion({ kind: "foundDaoField" })}>开辟道场（{expansion.daoFoundStones}）</button>
              )}
              {expansion.daoFounded && (
                <button type="button" disabled={dis || expansion.preachReadyInMonths > 0 || stones < expansion.preachStones} className={btn}
                  aria-label={`道场讲道：灵石 ${expansion.preachStones}，聚拢万族听道者${expansion.preachReadyInMonths > 0 ? `，冷却还差 ${expansion.preachReadyInMonths} 个月` : ""}`}
                  onClick={() => onSectExpansion({ kind: "preach" })}>讲道（{expansion.preachStones}）</button>
              )}
              {expansion.daoFounded && !expansion.daoCovenant && (
                <button type="button" disabled={dis || expansion.daoListeners < expansion.covenantNeedListeners} className={btnGold}
                  aria-label={`立万族盟约：需听道者 ${expansion.covenantNeedListeners}，立约后每月供奉灵石 ${expansion.covenantStonesPerMonth}`}
                  onClick={() => onSectExpansion({ kind: "makeCovenant" })}>立万族盟约（听道者 {expansion.daoListeners}/{expansion.covenantNeedListeners}）</button>
              )}
            </div>
          </div>
          <div className="rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
            <p className="text-sm"><b>仙朝经营</b> <span className="text-[11px] text-[var(--dim)]\">{expansion.dynastyTier > 0 ? `${expansion.dynastyTierName} · 治世功绩 ${expansion.dynastyMerit} · 岁入灵石 ${expansion.dynastyYieldPerMonth}/月` : `未立朝 · 需基地或门派根基，灵石 ${expansion.dynastyFoundStones}`}</span></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {expansion.dynastyTier === 0 && (
                <button type="button" disabled={dis || stones < expansion.dynastyFoundStones} className={btnMain}
                  aria-label={`立王朝：灵石 ${expansion.dynastyFoundStones}，需已认领基地或立有门派`}
                  onClick={() => onSectExpansion({ kind: "foundDynasty" })}>立王朝（{expansion.dynastyFoundStones}）</button>
              )}
              {expansion.dynastyTier > 0 && expansion.dynastyNextCost > 0 && (
                <button type="button" disabled={dis || expansion.dynastyMerit < expansion.dynastyNextMeritNeed || stones < expansion.dynastyNextCost} className={btnGold}
                  aria-label={`仙朝升阶：灵石 ${expansion.dynastyNextCost}，需治世功绩 ${expansion.dynastyNextMeritNeed}，现 ${expansion.dynastyMerit}`}
                  onClick={() => onSectExpansion({ kind: "upgradeDynasty" })}>升阶（功绩 {expansion.dynastyMerit}/{expansion.dynastyNextMeritNeed} · 灵石 {expansion.dynastyNextCost}）</button>
              )}
            </div>
          </div>
          <div className="rounded-[var(--radius)] bg-[var(--surface2)] p-2.5">
            <p className="text-sm"><b>天庭官职</b> <span className="text-[11px] text-[var(--dim)]\">{expansion.courtRank > 0 ? `${expansion.courtRankName} · 天庭功绩 ${expansion.courtMerit} · 月俸灵石 ${expansion.courtSalaryPerMonth}/月` : "未任职 · 金丹后可入天庭"}</span></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {expansion.courtRank === 0 && (
                <button type="button" disabled={dis || realmIdx < expansion.courtMinRealmIdx} className={btnMain}
                  aria-label="入天庭任职：需金丹，任职后按月领俸、积功绩逐级晋升"
                  onClick={() => onSectExpansion({ kind: "takeCourtPost" })}>入天庭任职</button>
              )}
              {expansion.courtRank > 0 && expansion.courtNextMeritNeed > 0 && (
                <button type="button" disabled={dis || expansion.courtMerit < expansion.courtNextMeritNeed} className={btnGold}
                  aria-label={`天庭晋升：需天庭功绩 ${expansion.courtNextMeritNeed}，现 ${expansion.courtMerit}`}
                  onClick={() => onSectExpansion({ kind: "promoteCourt" })}>晋升（功绩 {expansion.courtMerit}/{expansion.courtNextMeritNeed}）</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
