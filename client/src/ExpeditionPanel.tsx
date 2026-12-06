// 第 65 批江湖外篇面板（斗法外延 + 探索扩张簇）：
// U-331 门派比拼、U-342 百人大战分流、U-361 妖兽开
// 局（展示本世种族）、U-363 资源点争夺、U-371 异世
// 界规则、U-385 探索反哺、U-397 沙盘地图、U-404 登
// 云塔。全部按钮走 onExpedition（api.expedition），状
// 态不合时服务端记提示日志，面板只呈现 respond 下发
// 的 expedition 段，不自算数值。

import type { DeepDungeonArgs, DeepFrontierArgs, ExpeditionArgs, State } from "./types";

type Expedition = State["expedition"];
type DeepPaths = State["deepPaths"];

const btn = "rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold transition active:scale-95 disabled:opacity-40";
const btnMain = "rounded-full bg-[var(--accent)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const btnGold = "rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-bold text-[var(--on-bright)] transition active:scale-95 disabled:opacity-40";
const card = "rounded-[var(--radius)] bg-[var(--surface2)] p-3";

export function ExpeditionPanel({ data, deep, stones, contrib, busy, locked, onExpedition, onDeepDungeon, onDeepFrontier }: {
  data: Expedition;
  deep: DeepPaths;
  stones: number;
  contrib: number;
  busy: boolean;
  locked: boolean;
  onExpedition: (args: ExpeditionArgs) => void;
  onDeepDungeon: (args: DeepDungeonArgs) => void;
  onDeepFrontier: (args: DeepFrontierArgs) => void;
}) {
  const dis = busy || locked;
  const clash = data.clash;
  const war = data.grandWar;
  const race = data.race;
  const rw = data.resourceWar;
  const worlds = data.worlds;
  const tithe = data.tithe;
  const tower = data.tower;

  return (
    <section aria-label="江湖外篇" className="rounded-[var(--radius)] bg-[var(--surface)] p-4">
      <h2 className="font-brush text-base font-black">江湖外篇 <span className="ml-1 align-middle text-[11px] font-normal text-[var(--dim)]">门派比拼 · 百人大战 · 资源点 · 异世界 · 反哺 · 沙盘 · 登云塔</span></h2>

      {/* ===== U-361 妖兽开局（本世种族标示） ===== */}
      {race.has && (
        <div className={`mt-3 ${card}`}>
          <p className="text-sm"><b>妖兽之身 · {race.name}</b>
            <span className="ml-2 text-xs text-[var(--dim)]">本境妖修称谓「{race.realmTitle}」 · 斗法修正 {race.fightBonus >= 0 ? "+" : ""}{race.fightBonus} · 寿元按 {race.lifespanPct}% 计</span>
          </p>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{race.desc}这一世你走的是妖修的路——境界仍是九境，只是妖修自有对照称谓；种族只管本世，下一世重新掷（稀有分支，非常态）。</p>
        </div>
      )}

      {/* ===== U-331 门派比拼 / U-342 百人大战 ===== */}
      <div className="mt-3 grid gap-2">
        <div className={card}>
          <p className="text-sm"><b>门派比拼</b>
            <span className="ml-2 text-xs text-[var(--dim)]">{clash.hasSect ? `报名灵石 ${clash.entryStones} · 贡献 ${clash.entryContrib} · 三场赢 ${clash.winsNeeded} 场为胜` : "尚无门派 · 入宗门或自立门派后可报名"}{clash.cooldownLeft > 0 ? ` · 冷却余 ${clash.cooldownLeft} 月` : ""}</span>
          </p>
          <div className="mt-2">
            <button type="button" disabled={dis || !clash.hasSect || clash.cooldownLeft > 0 || stones < clash.entryStones || contrib < clash.entryContrib} className={btnMain}
              aria-label={`报名门派比拼：灵石 ${clash.entryStones}、宗门贡献 ${clash.entryContrib}，与模拟出的敌对门派队伍连打三场，赢下 ${clash.winsNeeded} 场得灵石 ${clash.winStones} 与贡献 ${clash.winContrib}，败扣贡献 ${clash.loseContribLoss}；对手为模拟生成、非真人玩家`}
              onClick={() => onExpedition({ kind: "clashEnter" })}>报名比拼（胜 +{clash.winStones} 石 / +{clash.winContrib} 贡献）</button>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">对手是按你的境界与宗门声望模拟出的敌对门派队伍——不是真人玩家，先说清。声望走宗门贡献通道。</p>
        </div>

        <div className={card}>
          <p className="text-sm"><b>百人大战</b>
            <span className="ml-2 text-xs text-[var(--dim)]">报名灵石 {war.entryStones}{war.cooldownLeft > 0 ? ` · 冷却余 ${war.cooldownLeft} 月` : ""} · 三类分流各有门槛与奖励表</span>
          </p>
          <div className="mt-2 grid gap-2">
            {war.modes.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center gap-2">
                <span className="min-w-0 flex-1 text-xs"><b>{m.name}</b> <span className="text-[var(--dim)]">{m.kindLabel} · {m.bouts} 场赢 {m.winsNeeded} · 奖 {m.winStones} 石 / {m.winCult} 修为 / {m.winContrib} 贡献{m.realmOk ? "" : " · 境界未到"}</span></span>
                <button type="button" disabled={dis || war.cooldownLeft > 0 || !m.realmOk || stones < war.entryStones} className={m.id === "pvx" ? btnGold : btn}
                  aria-label={`参加百人大战${m.name}（${m.kindLabel}）：${m.desc}报名灵石 ${war.entryStones}`}
                  onClick={() => onExpedition({ kind: "grandWarEnter", modeId: m.id })}>参战</button>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">PVP 的对手同样是模拟同道（非真人）；PVX 先清兽潮、再与模拟同道决胜，两段都赢才算夺魁。</p>
        </div>
      </div>

      {/* ===== U-363 资源点争夺 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>宗门资源点</b>
          <span className="ml-2 text-xs text-[var(--dim)]">每争一场贡献 {rw.contendContrib} · 灵石 {rw.contendStones} · 累计赢 {rw.winsNeeded} 场夺归属 · 每 {rw.cycleMonths} 月防反扑</span>
        </p>
        <div className="mt-2 grid gap-2">
          {rw.points.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 text-xs"><b>{p.name}</b> <span className="text-[var(--dim)]">{p.held ? `已归本宗门 · 月产灵石 ${p.yieldStones}` : `胜场 ${p.wins}/${rw.winsNeeded} · 夺下后月产灵石 ${p.yieldStones}`}</span></span>
              {!p.held && (
                <button type="button" disabled={dis || contrib < rw.contendContrib || stones < rw.contendStones} className={btn}
                  aria-label={`争夺资源点${p.name}：贡献 ${rw.contendContrib}、灵石 ${rw.contendStones}，与守卫打一场，累计赢下 ${rw.winsNeeded} 场夺下归属、按月产灵石 ${p.yieldStones}`}
                  onClick={() => onExpedition({ kind: "contendPoint", pointId: p.id })}>争夺</button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">归属不是一劳永逸：每个周期末，敌对宗门都可能反扑夺回——这是和对家的一条长期对抗线。</p>
      </div>

      {/* ===== U-371 异世界规则 ===== */}
      <div className={`mt-3 ${card}`}>
        <p className="text-sm"><b>异世界规则</b>
          <span className="ml-2 text-xs text-[var(--dim)]">{worlds.currentId ? `身在「${worlds.currentName}」· 余 ${worlds.monthsLeft} 月到期自回` : `跨界灵石 ${worlds.entryStones} · 停留 ${worlds.durationMonths} 月 · 打法随界规变`}</span>
        </p>
        {!worlds.currentId && (
          <div className="mt-2 flex flex-wrap gap-2">
            {worlds.defs.map((d) => (
              <button key={d.id} type="button" disabled={dis || stones < worlds.entryStones} className={btn}
                aria-label={`进入异世界${d.name}：灵石 ${worlds.entryStones}，停留 ${worlds.durationMonths} 个月。${d.desc}`}
                onClick={() => onExpedition({ kind: "enterWorld", worldId: d.id })}>入{d.name}</button>
            ))}
          </div>
        )}
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{worlds.defs.map((d) => `${d.name}——${d.desc}`).join(" ")}</p>
      </div>

      {/* ===== U-385 探索反哺 / U-404 登云塔 ===== */}
      <div className="mt-3 grid gap-2">
        <div className={card}>
          <p className="text-sm"><b>探索反哺势力</b>
            <span className="ml-2 text-xs text-[var(--dim)]">{tithe.locationNames.join(" / ")}探宝灵石划拨 {tithe.pct}% · 资源池积存 {tithe.pool}</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {tithe.options.map((o) => (
              <button key={o} type="button" disabled={dis || tithe.pct === o} className={tithe.pct === o ? btnGold : btn}
                aria-label={`把探索反哺划拨比例设为 ${o}%：${o === 0 ? "全归个人" : o === 100 ? "全归势力" : "分半"}，对之后在${tithe.locationNames.join("、")}探宝所得灵石生效`}
                onClick={() => onExpedition({ kind: "setTithe", pct: o })}>{o === 0 ? "全归个人" : o === 100 ? "全归势力" : `划拨 ${o}%`}</button>
            ))}
            {tithe.pool > 0 && (
              <button type="button" disabled={dis} className={btnMain}
                aria-label={`把势力资源池的 ${tithe.pool} 灵石整额调度回个人名下，不设损耗`}
                onClick={() => onExpedition({ kind: "poolWithdraw" })}>调度回个人（{tithe.pool}）</button>
            )}
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">探索的收益不只归个人：划进资源池的那份是势力的余粮，池只累加、用时整额取回。</p>
        </div>

        <div className={card}>
          <p className="text-sm"><b>探索登云塔</b>
            <span className="ml-2 text-xs text-[var(--dim)]">已登 {tower.floor}/{tower.maxFloor} 层{tower.floor < tower.maxFloor ? ` · 下一层检定门槛 ${tower.nextDc}（掷值 + 神识）` : " · 已登顶"} · 每 {tower.rewardEvery} 层一档奖励</span>
          </p>
          {tower.floor < tower.maxFloor && (
            <div className="mt-2">
              <button type="button" disabled={dis} className={btnMain}
                aria-label={`登云塔再上一层：探索检定过关得灵石 ${tower.floorStones}、修为 ${tower.floorCult}，失败退回上一层、不扣修为`}
                onClick={() => onExpedition({ kind: "towerClimb" })}>登第 {tower.floor + 1} 层</button>
            </div>
          )}
          <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">靠探索推进的塔，与斗法侧的通天塔分开记账——层数本身就是成长阶梯。</p>
        </div>
      </div>

      {/* ===== U-397 沙盘地图 ===== */}
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <p className="font-brush text-sm font-black">沙盘地图 <span className="ml-1 font-song text-[11px] font-normal text-[var(--dim)]">十五处落点 · 走到哪由你定 · 移动耗行动步数</span></p>
        <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {data.sandbox.nodes.map((n) => (
            <button key={n.locationId} type="button" disabled={dis || n.here}
              className={n.here ? "rounded-[var(--radius)] bg-[var(--accent)] px-2 py-2 text-xs font-bold text-[var(--on-bright)]" : "rounded-[var(--radius)] bg-[var(--surface2)] px-2 py-2 text-xs font-bold transition active:scale-95 disabled:opacity-40"}
              aria-label={n.here ? `你正在${n.name}：${n.blurb}` : `走到${n.name}：${n.blurb}耗行动步数（行走）一格，抵达时或有游历见闻`}
              onClick={() => onExpedition({ kind: "sandboxMove", locationId: n.locationId })}>
              {n.name}{n.here ? " ·在此" : ""}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">地图只做落点与移动的载体、不设强制路线；抵达时偶有游历见闻（小得灵石或修为），多半只是见闻。</p>
      </div>

      {/* ===== 第 66 批 U-405 轮回之境（翻牌副本） ===== */}
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <p className="font-brush text-sm font-black">轮回之境 <span className="ml-1 font-song text-[11px] font-normal text-[var(--dim)]">翻牌副本 · 渡劫境开启 · 每月可入一次 · 体力 {deep.flip.stamina}/{deep.flip.staminaMax}</span></p>
        {!deep.flip.inRun ? (
          <div className="mt-2">
            <button type="button" disabled={dis || !deep.flip.realmOk || deep.flip.cooldownLeft > 0} className={btnMain}
              aria-label={!deep.flip.realmOk ? "入轮回之境不可用：须渡劫境（飞升门槛）" : deep.flip.cooldownLeft > 0 ? `入轮回之境不可用：境门冷却中，还需 ${deep.flip.cooldownLeft} 个月` : "进入翻牌副本轮回之境：3×3 翻牌格，翻牌耗体力，遇小怪、宝箱、灵泉、陷阱与守门 Boss，轮回之力只在境中流通"}
              onClick={() => onDeepDungeon({ kind: "flipEnter" })}>入轮回之境</button>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">{!deep.flip.realmOk ? "境门只对渡劫境敞开。" : deep.flip.cooldownLeft > 0 ? `境门冷却中（余 ${deep.flip.cooldownLeft} 月）。` : "翻牌全凭运气：打怪攒经验升级、破门下层；轮回之力在境中商店换技能书、旗子、蒲团。"}</p>
          </div>
        ) : (
          <div className="mt-2">
            <p className="text-xs text-[var(--dim)]">第 {deep.flip.floor} 层 · 气血 {deep.flip.hp}/{deep.flip.maxHp} · 战力 {deep.flip.power} · 等级 {deep.flip.level}（经验 {deep.flip.xp}/{deep.flip.xpPerLevel}）· 轮回之力 {deep.flip.force} · 体力 {deep.flip.stamina}</p>
            <div className="mt-2 grid max-w-[240px] grid-cols-3 gap-1.5">
              {Array.from({ length: deep.flip.gridSize }, (_, i) => {
                const opened = deep.flip.flipped.includes(i) && i !== deep.flip.retryIdx;
                const isRetry = i === deep.flip.retryIdx;
                return (
                  <button key={i} type="button" disabled={dis || opened} className={opened ? "rounded-[var(--radius)] bg-[var(--surface)] px-2 py-3 text-xs font-bold text-[var(--dim)]" : "rounded-[var(--radius)] bg-[var(--ink)] px-2 py-3 text-xs font-bold text-[var(--on-ink)] transition active:scale-95 disabled:opacity-40"}
                    aria-label={opened ? `第 ${deep.flip.floor} 层第 ${i + 1} 张牌：已翻开` : isRetry ? `再战守门 Boss（第 ${deep.flip.floor} 层门牌）：耗体力 ${deep.flip.flipCost}，打赢破门下层` : `翻开第 ${deep.flip.floor} 层第 ${i + 1} 张牌：耗体力 ${deep.flip.flipCost}，可能是小怪、宝箱、灵泉、陷阱或通向下一层的门`}
                    onClick={() => onDeepDungeon({ kind: "flipCard", index: i })}>{opened ? "已翻" : isRetry ? "门·再战" : "牌"}</button>
                );
              })}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {deep.flip.shop.map((s) => (
                <button key={s.id} type="button" disabled={dis || deep.flip.force < s.cost} className={btn}
                  aria-label={`境中商店买${s.name}：轮回之力 ${s.cost}。${s.desc}`}
                  onClick={() => onDeepDungeon({ kind: "flipShop", itemId: s.id })}>{s.name}（{s.cost} 力）</button>
              ))}
              <button type="button" disabled={dis} className={btn}
                aria-label="主动撤离轮回之境：本程结束，已得的过层奖励保留，余下轮回之力散去"
                onClick={() => onDeepDungeon({ kind: "flipExit" })}>撤离出境</button>
            </div>
          </div>
        )}
      </div>

      {/* ===== 第 66 批 U-406 时光秘境 ===== */}
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <p className="font-brush text-sm font-black">时光秘境 <span className="ml-1 font-song text-[11px] font-normal text-[var(--dim)]">三时代六阶段 · 入境灵石 {deep.timeGate.entryStones} · 阶段任务与连环任务同一套模型</span></p>
        {!deep.timeGate.entered ? (
          <div className="mt-2">
            <button type="button" disabled={dis || !deep.timeGate.realmOk || stones < deep.timeGate.entryStones} className={btnMain}
              aria-label={!deep.timeGate.realmOk ? "入时光秘境不可用：须筑基境" : `进入时光秘境：灵石 ${deep.timeGate.entryStones}，依次穿越青铜时代、黑暗时代、未来世界，每阶段一桩主题任务、完成才进下一阶段`}
              onClick={() => onDeepDungeon({ kind: "timeGateEnter" })}>推开时光门</button>
            <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">青铜时代、黑暗时代、未来世界——每阶段一桩主题任务，未完成当前阶段进不了下一阶段；进度随你平日的探索、副职、斗法、拜访、修炼推进。</p>
          </div>
        ) : deep.timeGate.done ? (
          <p className="mt-2 text-xs text-[var(--dim)]">本世已走完三个时代——时光门一世只开一次。</p>
        ) : (
          <div className="mt-2">
            <p className="text-xs"><b>{deep.timeGate.era} · {deep.timeGate.title}</b> <span className="text-[var(--dim)]">第 {deep.timeGate.stageIdx + 1}/{deep.timeGate.totalStages} 阶段 · {deep.timeGate.objectiveText} · 进度 {deep.timeGate.progress}/{deep.timeGate.need}</span></p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--dim)]">{deep.timeGate.text}</p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {deep.timeGate.stages.map((s, i) => (
                <span key={i} className={`rounded-full px-2 py-0.5 text-[11px] ${s.state === "done" ? "bg-[var(--accent-soft)] text-[var(--accent)]" : s.state === "current" ? "bg-[var(--gold-soft)] font-bold" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{s.era}·{s.title}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ===== 第 66 批 U-451 疆域扩张 ===== */}
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <p className="font-brush text-sm font-black">疆域扩张 <span className="ml-1 font-song text-[11px] font-normal text-[var(--dim)]">点亮新区域 · 资源点 {deep.frontier.pointsUsed}/{deep.frontier.maxPoints} · 探秘灵石 {deep.frontier.attemptStones}</span></p>
        <div className="mt-2 grid gap-2">
          {deep.frontier.regions.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 text-xs"><b>{r.name}</b> <span className="text-[var(--dim)]">{r.lit ? (r.held ? `已点亮 · 已占资源点 · ${r.yieldLabel}` : "已点亮 · 资源点已满、未占") : `门户在${r.baseName}${r.here ? "（你在此处）" : ""} · 占下后 ${r.yieldLabel}`}</span></span>
              {!r.lit && (
                <button type="button" disabled={dis || !r.here || stones < deep.frontier.attemptStones} className={btn}
                  aria-label={!r.here ? `探秘${r.name}不可用：须先赶到门户地点${r.baseName}` : `探秘疆域${r.name}：灵石 ${deep.frontier.attemptStones}，成功点亮该区域并占下资源点（每月 ${r.yieldLabel}）。${r.desc}`}
                  onClick={() => onDeepFrontier({ kind: "frontierExpand", regionId: r.id })}>探秘</button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--dim)]">探索不只是遇事：点亮的疆域在地图上留着、占下的资源点按月产出——轮回带不走地图。</p>
      </div>
    </section>
  );
}
