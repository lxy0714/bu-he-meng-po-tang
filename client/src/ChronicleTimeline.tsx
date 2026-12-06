// 第 60 批 U-594/U-595/U-559：编年史时间线视图。
// U-594：全量编年史按时间线呈现——每条一项，title 为「第 N 世 ·
// X 岁」，按时间正序（自旧到新）沿一条墨线排布；前世条目与本世
// 条目同列（U-559：轮回后仍可翻看前世编年史，按世筛选即可回到
// 任意一世）。U-595：顶部搜索框按正文/标题/类别过滤，列表可聚
// 焦，↑/↓ 键移动选中项、Enter 展开/收起长文，选中项自动滚入
// 视野——不自研时间线库，按本游戏既有水墨样式手排。

import { useMemo, useRef, useState } from "react";
import type { State } from "./types";

type Chronicle = State["chronicle"];
type Item = Chronicle["items"][number];

export function ChronicleTimeline({ chronicle }: { chronicle: Chronicle }) {
  const [query, setQuery] = useState("");
  const [lifeFilter, setLifeFilter] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(new Set());
  const listRef = useRef<HTMLDivElement>(null);

  // 存档 log 为新→旧，时间线按旧→新呈现。
  const ordered = useMemo(() => [...chronicle.items].reverse(), [chronicle.items]);
  const filtered = useMemo(() => {
    const q = query.trim();
    return ordered.filter((e) => {
      if (lifeFilter !== null && e.lifeNo !== lifeFilter) return false;
      if (!q) return true;
      return e.text.includes(q) || e.title.includes(q) || e.kindLabel.includes(q);
    });
  }, [ordered, query, lifeFilter]);

  const clampedActive = Math.min(active, Math.max(0, filtered.length - 1));

  function moveActive(next: number) {
    const idx = Math.max(0, Math.min(filtered.length - 1, next));
    setActive(idx);
    const el = listRef.current?.querySelector<HTMLElement>(`[data-chronicle-idx="${idx}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }

  function toggleExpand(item: Item) {
    setExpanded((prev) => {
      const nextSet = new Set(prev);
      if (nextSet.has(item.id)) nextSet.delete(item.id); else nextSet.add(item.id);
      return nextSet;
    });
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          placeholder="搜索编年史（正文 / 类别 / 世次）"
          aria-label="搜索编年史"
          className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent)]"
        />
        <select
          value={lifeFilter === null ? "" : String(lifeFilter)}
          onChange={(e) => { setLifeFilter(e.target.value === "" ? null : Number(e.target.value)); setActive(0); }}
          aria-label="按世筛选编年史"
          className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none"
        >
          <option value="">全部世</option>
          {chronicle.lives.map((n) => (
            <option key={n} value={n}>第 {n} 世</option>
          ))}
        </select>
      </div>
      <p className="mb-2 text-[11px] text-[var(--dim)]">
        共 {filtered.length} 条（全档 {chronicle.total} 条）· 点列表后可用 ↑ / ↓ 键逐条移动、Enter 展开长文；前世编年史在轮回后仍可在此回看。
      </p>
      <div
        ref={listRef}
        tabIndex={0}
        role="listbox"
        aria-label="编年史时间线"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); moveActive(clampedActive + 1); }
          else if (e.key === "ArrowUp") { e.preventDefault(); moveActive(clampedActive - 1); }
          else if (e.key === "Enter") { const item = filtered[clampedActive]; if (item) toggleExpand(item); }
        }}
        className="max-h-96 overflow-y-auto rounded-xl outline-none focus:ring-2 focus:ring-[var(--accent)]"
      >
        {filtered.length === 0 && (
          <p className="rounded-xl bg-[var(--surface)] p-3 text-sm text-[var(--dim)]">没有符合条件的编年史条目。</p>
        )}
        <ol className="relative space-y-1.5 border-l-2 border-[var(--border)] pl-4 ml-2">
          {filtered.map((e, i) => {
            const isActive = i === clampedActive;
            const isOpen = expanded.has(e.id);
            return (
              <li
                key={e.id}
                data-chronicle-idx={i}
                role="option"
                aria-selected={isActive}
                onClick={() => { setActive(i); toggleExpand(e); }}
                className={`relative cursor-pointer rounded-xl px-3 py-2 text-sm leading-relaxed ${isActive ? "bg-[var(--accent-soft)]" : "bg-[var(--surface)]"}`}
              >
                <span aria-hidden className="absolute -left-[21px] top-3 h-2 w-2 rounded-full bg-[var(--seal)]" />
                <span className="mr-1.5 rounded bg-[var(--surface2)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--dim)]">{e.title}</span>
                <span className="mr-1.5 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 text-[11px] text-[var(--gold)]">{e.kindLabel}</span>
                <span className={isOpen ? "" : "line-clamp-2"}>{e.text}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
