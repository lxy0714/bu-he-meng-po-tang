// 待决事件弹窗（2026-11-21，用户批准）：待决事件的选择与结果改走
// 居中弹窗——只要有待决事件，无论玩家在哪个页签或二级页，弹窗都
// 覆盖呈现（fixed 层级在底部导航 z-40 之上）；水墨宣纸纸卡样式沿
// 用既有事件卡。纯呈现层改造：事件内容、选项、代价、判定与结算
// 全在服务端既有 chooseOption 链里，本组件只负责摆与收。
//
// 弹窗规矩：
// - 不可随意关闭：无关闭按钮、点遮罩不关、不处理 Escape——选项
//   是必选环节，唯一出口是做出选择（结果视图的唯一出口是「继续」）。
// - 结果同弹窗内呈现：选完原地翻成结果视图——骰子（与页面流里同
//   一 Dice 组件、同一 lastRoll 口径）+ 本次结算新记的日志条目
//   （得失明细，与编年史同一份记录）；点「继续」才关。若结算后
//   已有下一个待决事件排队（年度事件、路线后续、加圈抉择等），
//   「继续」直接过渡到它的选择视图，不闪回页面。
// - 失败处理（吸取主菜单散功 bug 教训）：选项提交遇桥接/网络失败
//   时，错误显示在弹窗内部，选项保持可见可点供手动重试，弹窗绝
//   不关闭、绝不卡死；提交中选项禁用防连点重复结算。游戏动作不
//   自动重试的既有口径不变——靠玩家手动再点。
// - 选项禁用只看抉择自身的提交状态（choosePending/awaiting），
//   绝不看全局 busy（2026-11-21 卡死修复）：全局 busy 是全部动作
//   的合取，任一无关动作的请求悬而不落（桥接抖动挂起）就会把全
//   盘按钮连同弹窗选项一起置灰，而弹窗又无关闭出口——玩家被完
//   全堵死、表现为「存档卡住、按键都无法点」。抉择链只依赖自己
//   的 mutation 落定，与其他动作互不牵连。
// - 事件正文过长时弹窗内部滚动，结果视图的「继续」在卡外固定
//   底部栏，始终可达。

import { useEffect, useRef, useState } from "react";
import type { Character, State } from "./types";
import { eventArtSrc } from "./display-data";
import { Dice, Seal } from "./widgets";

type PendingEvent = NonNullable<Character["pendingEvent"]>;
type Roll = Character["lastRoll"];
type LogEntry = State["log"][number];

// U-377 代价模板：选项标价的展示文案（与 GameBoard 同口径、与
// 服务端 formatEventCost 一致）。
const COST_LABEL: Record<string, string> = { stones: "灵石", hp: "气血", mp: "法力", cult: "修为", karma: "业力" };
function costText(cost: { stones?: number; hp?: number; mp?: number; cult?: number; karma?: number }): string {
  return (["stones", "hp", "mp", "cult", "karma"] as const)
    .filter((k) => cost[k])
    .map((k) => `${COST_LABEL[k]} ${cost[k]}`)
    .join(" · ");
}

// U-412 翻格格子类型名（与 GameBoard 同一份展示表）。
const GRID_CELL_NAME: Record<string, string> = { combat: "战斗", fortune: "机缘", rest: "休整", hunt: "狩猎", breakthrough: "突破" };

type ResultSnapshot = {
  title: string;
  art: string;
  roll: Roll;
  entries: LogEntry[];
};

export function PendingEventModal({ event, lastRoll, log, pendingKey, choosePending, chooseFailed, chooseErrorText, onChoose }: {
  event: PendingEvent | null;
  lastRoll: Roll;
  log: LogEntry[];
  pendingKey: string | null;
  choosePending: boolean;
  chooseFailed: boolean;
  chooseErrorText: string | null;
  onChoose: (idx: number) => void;
}) {
  // phase：choose = 选择视图（呈现当前待决事件）；result = 结果
  // 视图（呈现刚结算完那一桩的快照）。结果快照在提交成功的瞬间
  // 从新状态里摘出（骰子 + 水位线之后新记的日志），之后即便下一
  // 个待决事件已经排队压进 state，结果视图也先完整呈现这一桩。
  const [phase, setPhase] = useState<"choose" | "result">("choose");
  const [result, setResult] = useState<ResultSnapshot | null>(null);
  // 提交在途标记与提交瞬间的水位线：log 最新一条的 id（日志按
  // id 递增、最新在数组头），结算后 id 大于水位线的都是本次新记。
  const [awaiting, setAwaiting] = useState(false);
  const submittedRef = useRef<{ event: PendingEvent; roll: Roll; logWatermark: number } | null>(null);
  const wasChoosePending = useRef(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const visible = phase === "result" ? !!result : !!event;

  // 提交结算侦测：choosePending 由 true 落回 false 的那一拍即本
  // 次提交落定——失败则留在选择视图（错误条由 chooseFailed 呈现、
  // 选项恢复可点）；成功则摘快照翻结果视图。服务端兜底原样返回
  // （事件仍待决、无新日志、骰子未变）时不翻页，留在选择视图。
  useEffect(() => {
    const settled = wasChoosePending.current && !choosePending;
    wasChoosePending.current = choosePending;
    if (!settled || !awaiting) return;
    setAwaiting(false);
    if (chooseFailed) return;
    const sub = submittedRef.current;
    if (!sub) return;
    const entries = log.filter((e) => e.id > sub.logWatermark).sort((a, b) => a.id - b.id);
    const rollChanged = lastRoll !== sub.roll;
    if (entries.length > 0 || rollChanged) {
      setResult({ title: sub.event.title, art: eventArtSrc(sub.event), roll: rollChanged ? lastRoll : null, entries });
      setPhase("result");
    }
    submittedRef.current = null;
  }, [choosePending, chooseFailed, awaiting, log, lastRoll]);

  // 弹窗在场时锁住页面滚动（与主菜单题屏同口径），弹窗内部自滚。
  useEffect(() => {
    if (!visible) return;
    const html = document.documentElement;
    const body = document.body;
    const prev = { htmlOverflow: html.style.overflow, bodyOverflow: body.style.overflow };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => { html.style.overflow = prev.htmlOverflow; body.style.overflow = prev.bodyOverflow; };
  }, [visible]);

  // 视图切换时把焦点送进弹窗，读屏与键盘焦点不留在被遮住的页面上。
  useEffect(() => {
    if (visible) cardRef.current?.focus({ preventScroll: true });
  }, [visible, phase, event?.id]);

  if (!visible) return null;

  const submit = (idx: number) => {
    if (!event || awaiting || choosePending) return;
    submittedRef.current = { event, roll: lastRoll, logWatermark: log[0]?.id ?? 0 };
    setAwaiting(true);
    onChoose(idx);
  };

  const onContinue = () => {
    setResult(null);
    setPhase("choose");
    // phase 回到 choose 后：event 非空（排队中的下一桩）即直接呈
    // 现它的选择视图；为空则 visible 落空、弹窗关闭。
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true"
      aria-label={phase === "result" ? `事件结果：${result?.title ?? ""}` : `待决事件：${event?.title ?? ""}`}>
      {/* 遮罩：纯视觉压暗，不挂任何点击关闭——选项是必选环节 */}
      <div className="absolute inset-0 bg-black/55" aria-hidden />
      <div ref={cardRef} tabIndex={-1}
        className="fade-slide-in relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-[var(--radius)] border-2 border-[var(--accent)] bg-[var(--surface)] shadow-2xl outline-none sm:max-h-[calc(100dvh-2rem)]">
        {phase === "result" && result ? (
          <>
            <div className="relative flex-none">
              <img src={result.art} alt="" loading="lazy" decoding="async" className="h-28 w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
                <p className="font-brush text-lg font-black text-white">{result.title} · 结果</p>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {result.roll && <Dice roll={result.roll} />}
              {result.entries.length > 0 && (
                <div className={result.roll ? "mt-3 space-y-1.5" : "space-y-1.5"}>
                  {result.entries.map((e) => (
                    <p key={e.id} className={`text-sm leading-relaxed ${e.kind === "event_fail" ? "font-bold text-[var(--red)]" : e.kind === "hint" ? "text-[var(--gold)]" : ""}`}>{e.text}</p>
                  ))}
                </div>
              )}
              {!result.roll && result.entries.length === 0 && (
                <p className="text-sm text-[var(--dim)]">此事已了结。</p>
              )}
            </div>
            <div className="flex-none border-t border-[var(--border)] bg-[var(--surface)] p-3">
              <button type="button" onClick={onContinue} autoFocus
                aria-label={event ? "继续：处理下一个待决事件" : "继续：关闭结果"}
                className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 font-song text-base font-black text-[var(--on-bright)] transition active:scale-[0.99]">
                继续{event ? " · 尚有待决事件" : ""}
              </button>
            </div>
          </>
        ) : event ? (
          <>
            <div className="relative flex-none">
              <img src={eventArtSrc(event)} alt="" loading="lazy" decoding="async" className="h-28 w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
                <p className="font-brush text-lg font-black text-white">{event.title}</p>
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <p className="text-sm leading-relaxed">{event.desc}</p>
              {event.trio && <p className="mt-2 text-xs font-bold text-[var(--gold)]">三选一抉择：三种取向，三种后果——选定即结算，没有回头路。</p>}
              {event.dual && <p className="mt-2 text-xs font-bold text-[var(--gold)]">双解法：同一桩事，两条路——各走一次判定，收获的侧重各不相同，挑合你本事的那条。</p>}
              {event.moral && <p className="mt-2 text-xs font-bold text-[var(--gold)]">道德分叉：一念行善，一念夺宝——行善结好感与善缘，夺宝得横财也记恶缘与仇家，都记在因果账上。</p>}
              {event.annual && <p className="mt-2 text-xs font-bold text-[var(--gold)]">第 {event.annual.year} 年 · {event.annual.grand ? "年度大事件" : "年度事件"}：一年一度的际遇，由时光流转带来——不耗月份、不耗行动点，了结之后这一年才算翻篇。</p>}
              {event.grid && <p className="mt-2 text-xs font-bold text-[var(--gold)]">翻格际遇 · 「{GRID_CELL_NAME[event.grid.cellType] ?? event.grid.cellType}」格：翻开此格触发的际遇——就地结算，翻格本身不另耗月份与行动点，了结后回地图页续翻棋盘。</p>}
              {event.resonance?.kind === "encounter" && <p className="mt-2 text-xs font-bold text-[var(--gold)]">共鸣奇遇：四象调和牵引来的际遇——四维调和如一时才会遇上，只论眼前这一桩的得失。</p>}
              {event.resonance?.kind === "rampage" && <p className="mt-2 text-xs font-bold text-[var(--red)]">灵力暴走：四维失衡引来的体内之劫——强压或顺导，只伤气血灵力，绝不伤寿元、不动记忆；平息后会留下数月「灵力紊乱」，期间修炼收益打折。</p>}
              {event.peril && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed text-[var(--red)]">致命际遇：此事真的会死人——「迎战」一旦判定失败，你将当场横死，这一世就此终结（轮回时记忆按横死口径结算）。「抽身撤退」不掷骰、无损离开。明知风险再选迎战，败局即是死局。</p>}
              {event.gamble && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">高风险节点：此处认注——先选押气血还是灵石，再选押几成（最狠五成，绝不让你一次赌光）。一次判定定输赢：赢了按注赢回厚利，输了注当场扣去；押气血输了也至少留 1 点，赌命不真死。不想赌，选项里恒有「转身离开」，无损。</p>}
              {event.relic && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">遗府探秘：前辈仙友轮回转世时遗落的仙缘——此府每世只开一次。「深入探秘」掷出判定即算探过（成败均计次），本世不再呈现：成功得奖，胜势够高得功法传承、未及高档得仙缘珍宝；失败无奖。「暂且退去」不掷骰、不计次，遗府还会再现。</p>}
              {event.cave && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">洞府奇遇：前人遗下的洞府，有缘者得之。「伸手取物」过一次机缘判定：成功得前人遗物一件，同时与这位前辈结下一条因果（恩 / 债 / 仇），记入因果清单、跨世不清零；失败无奖无因果。因果一世至多结 3 条，结满后奇遇本世不再现身。「绕道而行」不掷骰、无得失。</p>}
              {event.form && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">形态际遇：这一桩只属于你这一世的形态——人形之身永远遇不上。行事过一次检定：成功得奖，失败无奖无惩；「转身离开」不掷骰、无得失。</p>}
              {event.heritage && (event.id.startsWith("heritage-choice:")
                ? <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">夺传承 · 二选一：你已胜过{event.heritage.rivalName}——九秘（天阶功法）与帝兵（顶级法宝）只能取其一，另一份就此散回天地。选定即落定，本世争夺收官。</p>
                : <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed text-[var(--red)]">传承争夺：天阶传承只认一个主人——与{event.heritage.rivalName}一战定归属。「呈现」不算数：「退避离开」不掷骰、无损、不计次，争夺还会在此地等你；一旦「迎战」，就计入本世这一次：胜了，九秘与帝兵二选一归你；败了，传承被对方夺走，本世不再出现（只记一条因果，不额外重罚；这一战点到为止——败北伤势钳制不致死，气血最低留 1 点，绝不会因此陨落）。</p>)}
              {event.wonder && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">奇物现世：万年难遇的奇物，只认一主。「融入体内」不掷骰、无代价——融入即改体质，本世修炼收益 +10%，与体质同寿、不可取出，一世只可融入一件，融入后奇物现世本世不再来。改命不改根：灵根分毫不动，纵是废灵根、无灵根，修炼一样快上这一档。「任它消散」不掷骰、无得失、不算数，奇物散回天地，本世仍可能再遇。</p>}
              {event.spirit && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">观摩灵宝：先天灵宝陈列于此，只可观摩、不可带走——看的是缘分与悟性。「凝神观摩」过一次机缘判定：成了，心有所悟，已学功法随机一门精进一层（都修满了，顿悟折作一笔修为）；不成也无惩罚，只留一段观摩经历。无论成败，这件灵宝这一世只现这一次，四件都观摩过后便不再现世（轮回后重新来过）。「转身离开」不掷骰、不计，灵宝还会再现。</p>}
              {event.calamity && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">量劫临世：跨轮回的量劫链转到了这一环——四环（龙汉初劫 → 巫妖量劫 → 封神之战 → 西游量劫）一轮一周期，走满一轮另有周期奖励。「参与量劫」过一次机缘判定：成了，传承点 +2、修为按境界给一笔；败了只折气血（至少留 1 点，绝不会死在这里），无其他惩罚。「旁观其变」不掷骰、无风险，修为是参与得成的一半，没有传承点。选定即是这一环的结局，本世不会再临第二次；这一世始终没撞上它，轮回时也会照样走完、记作「未亲历」。</p>}
              {event.dodge && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">避劫：这一劫不是冲着你的命来的。「运转身法，避开这一劫」过一次机缘判定（探索检定）：躲过去，天道按例给一份固定档压惊赏——灵石、矿石材料、前世线索碎片其一；没躲过只受些轻伤（气血折损、至少留 1 点），绝不致死。「硬扛过去」不掷骰：同样的轻伤、无奖励——劫皮换了三副面孔（雷劫余烬、罡风劫、心魔劫影），躲法都一样。</p>}
              {event.hunt && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">猎杀夺宝：太古遗种现身——猎的是它自己的宝骨与宝术（与传承争夺不同：不争现成传承，夺的是目标的能力）。「猎杀」走一场斗法：胜了，宝骨入行囊、宝术归你（同种宝术只学一次，再猎同种只得宝骨）；败了按斗法口径受伤，但点到为止、不致死（气血最低留 1 点），养好伤还能再来。猎杀可重复呈现，宝术到手后该种遗种会变稀有。胜得的宝术若是斗法向的，自下一场斗法起强化你的判定——以战养战。「退避离开」不掷骰、无损、不计次。</p>}
              {event.bluff && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">借势虚张：对头还没摸清你的深浅——把家长辈包装成「隐世老祖」，用名头与宗门声望唬人。「借势唬人」过一次机缘检定（宗门声望按每 10 点 +1、上限 +5 折成判定修正）：唬住了，无伤解围、宗门声望 +2；被识破，宗门声望 −3，且当场开打。「硬扛开打」直接动手：胜则解围，败则受伤了事。两条动手路径都点到为止、不致死（气血最低留 1 点）。「转身退走」不掷骰、零代价、什么都不变。这位「隐世老祖」纯属虚构，与任何真人都没关系。</p>}
              {event.beast?.kind === "warning" && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">妖潮预警：百年大灾将至的预警——选定即了结本事件，备战窗口随之开启：大灾触发之前，地图页顶部常驻「妖潮将至」备战卡，可捐灵石、差事加练、加固城防（至多 3 次，每次大灾难度修正 −2、封顶 −6）。</p>}
              {event.beast?.kind === "tide" && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">妖兽之乱：百年大灾临城，三选定处置——「出城迎击」与潮头大妖决战（斗法判定），「固守待援」据城死守（一次检定），「疏散凡人」不战保人。三条路都不会让你死在这里：败北气血最低留 1 点、绝不走死亡流程。备战修正已计入迎击与固守的判定难度，明细里可见。</p>}
              {event.corpse && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">借尸凭据：死者尸身/身份是改出身的门路——「收下凭据」不掷骰、无代价，凭据封存随身、本世内持有、跨死亡保留到轮回结算；结算时多出「借尸转生」一项可选：选了，下一世姓名/出身按凭据落定（无主尸身落中档出身、逝者身份按其人落定并带一份起始灵石家底），命格、灵根、天赋仍走降生抽选，且那一世必为人形；不选则凭据作废、照常随机出身，绝不卡住轮回。凭据只认一具——已持有时不再现世。「不取离开」不掷骰、无得失、不算数，本世仍可能再遇。</p>}
              {event.retro && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">回溯之机：一段凝固的时光碎片——「收下」不掷骰、无代价，机会记入本世（至多攒 3 次，满了不再现世）；日后在社交页对已结识之人发动：耗机会 1 次 + 寿元 5 年（60 个月），只看其一生、不改其状态，换回功法线索、遗藏位置或隐藏关系其一。「任它散去」不掷骰、无得失、不算数，碎片散回长河，本世仍可能再遇。</p>}
              {event.mindset && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">心态际遇：这一桩行事，是轮回攒下的心境才做得出的——历世尚浅时连念头都不会动，未达档的人永远遇不上。行事过一次检定：成功得奖，失败无奖无惩；「收手离开」不掷骰、无得失。心态只决定你遇得上什么事，不替你把事做得更容易。</p>}
              {event.stronghold && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">开辟据点：荒漠边荒才有的机缘——在此地勘得灵脉与绿洲，便能开辟一处归你名下的据点。「开辟据点」过一次机缘检定：成了，据点「{event.stronghold.veinName} · {event.stronghold.oasisName}」落定，自下一年起每年产出灵石与矿石、跨年自动入账；不成，只留叙事——不开辟、无产出、无惩罚。「暂且放弃」不掷骰、无得失、不算数，本世仍可能再遇。据点至多 3 处，是这一世的家当，轮回不带走。</p>}
          {event.legend && <p className="mt-2 rounded-xl bg-[var(--gold-soft)] p-2.5 text-xs font-bold leading-relaxed">旁观大事件：这一幕是传说，你只是见证者——不参战、不掷骰、改变不了它分毫。两个选项都是见证站位，选定即记录：这则传说一生只见证一次，记入轮回历史页的「见闻录」、写入编年史，并成为你后世的世界背景。其中一个站位或许留一份小小的见证感悟，另一个纯然见证——都不产出记忆碎片。</p>}
              {event.loop && <p className="mt-2 text-xs font-bold text-[var(--gold)]">见好就收 · 已探 {event.loop.round} 圈：继续加圈，难度与收益同涨；见好就收，累计收获全数落袋。</p>}
              {chooseFailed && !choosePending && (
                <p role="alert" className="mt-3 rounded-xl bg-[var(--gold-soft)] p-3 text-sm font-bold leading-relaxed text-[var(--red)]">
                  抉择未能送达{chooseErrorText ? `（${chooseErrorText}）` : ""}——事件尚未结算，弹窗不会关。请重新点选一次选项。
                </p>
              )}
              <div className="mt-3 space-y-2">
                {event.options.map((o, i) => (
                  <button key={i} type="button" disabled={choosePending || awaiting || !!o.costBlocked} onClick={() => submit(i)}
                    aria-label={`选择：${o.label}，${o.hint}${o.dc > 0 ? `，难度 ${o.dc}` : ""}${o.cost ? `，代价：${costText(o.cost)}，选定即付` : ""}${o.costBlocked ? `，不可选：${o.costBlocked}` : ""}${o.loop ? "，见好就收型：成功后可继续加圈或收手" : ""}`}
                    className="flex w-full items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-left transition active:scale-[0.99] disabled:opacity-50">
                    <span className="glyph-tile text-2xl" aria-hidden>骰</span>
                    <span className="flex-1">
                      <span className="block font-song text-base font-bold">{o.label}</span>
                      <span className="block text-xs text-[var(--dim)]">{o.hint}{o.dc > 0 ? ` · 掷骰判定 · 基准难度 ${o.dc}（掷骰时按本系统骰面换算）` : " · 不掷骰"}</span>
                      {o.cost && <span className="mt-0.5 block text-xs font-bold text-[var(--gold)]">代价：{costText(o.cost)}（选定即付，成败不退）</span>}
                      {o.costBlocked && <span className="mt-0.5 block text-xs font-bold text-[var(--red)]">{o.costBlocked}</span>}
                      {o.loop && <span className="mt-0.5 block text-xs font-bold text-[var(--accent)]">见好就收型：成功后可抉择——继续加圈（难度与收益同涨）或收手保住已得收获</span>}
                    </span>
                    <span className="text-[var(--accent)]">{pendingKey === `choose:${i}` ? "…" : "▸"}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[var(--dim)]"><Seal ch="决" /> 此事悬而未决——做出抉择之前，弹窗不会散去，其他行动也一律暂停。</p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
