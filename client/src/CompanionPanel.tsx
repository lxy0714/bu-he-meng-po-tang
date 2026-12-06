// 第 61 批 U-622：AI 陪跑面板（游戏内）——设置页（U-621）定下的
// 连接与参数在这里真正用起来：与玩家自选厂商的模型对话，陪跑只
// 做解说、复盘与建议，不替玩家做决定、不直接改动存档。
//
// 通道纪律与设置页一致：本地模型（protocol=local）由浏览器直连
// 本机地址（callLocalAi）；云端厂商走服务端 aiChat 中转，Key 只
// 在单次请求里透传、不落盘不进存档。对话上下文按设置页的
// contextRounds 截断（只带最近 N 轮），并在面板上明示；存档摘
// 要按 sendSummary / summaryDetail 设置拼进系统提示。stream 开
// 启时回复逐字呈现（本地与中转通道均非真流式，呈现层逐字吐字）。

import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import { aiProviderUiById } from "./ai-providers";
import { buildSaveSummary, callLocalAi, type AppSettings } from "./settings";
import type { State } from "./types";

interface ChatMsg { role: "user" | "assistant"; content: string }

const QUICK_PROMPTS = ["复盘一下我这一世的得失", "眼下局势如何，下一步有什么建议？", "我卡在当前境界了，突破有什么讲究？"];

export function CompanionPanel({ state, settings, onOpenSettings, onClose }: {
  state: State;
  settings: AppSettings;
  onOpenSettings: () => void;
  onClose: () => void;
}) {
  const ai = settings.ai;
  const provider = aiProviderUiById(ai.providerId);
  const isLocal = provider?.protocol === "local";
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reveal, setReveal] = useState(-1); // 正在逐字呈现的字符数，-1 = 无
  const scrollRef = useRef<HTMLDivElement>(null);
  const revealTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [msgs, reveal]);
  useEffect(() => () => { if (revealTimer.current) clearInterval(revealTimer.current); }, []);

  if (!ai.enabled) {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4" role="dialog" aria-label="AI 陪跑">
        <div className="w-full max-w-lg rounded-t-2xl bg-[var(--surface)] p-5 shadow-xl sm:rounded-2xl">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-brush text-lg font-black">AI 陪跑</h2>
            <button type="button" onClick={onClose} aria-label="关闭陪跑面板" className="rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold">关闭</button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
            陪跑还没有开启。在设置页打开「AI 陪跑」总开关、选好厂商与模型后，回到这里就能与陪跑对话——它只做解说、复盘与建议，不替你做决定，也不直接改动存档。关闭时游戏由规则引擎 GM 独立运行，与现在完全一样。
          </p>
          <button type="button" onClick={onOpenSettings} className="mt-4 w-full rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--on-bright)]">
            去设置页开启 AI 陪跑
          </button>
        </div>
      </div>
    );
  }

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    setError("");
    setDraft("");
    const history: ChatMsg[] = [...msgs, { role: "user", content: text }];
    setMsgs(history);
    setSending(true);
    // 上下文截断：只带最近 contextRounds 轮（一轮 = 一问一答）。
    const maxMsgs = Math.max(1, ai.contextRounds) * 2;
    const trimmed = history.slice(-maxMsgs);
    const system = ai.sendSummary
      ? `${ai.systemPrompt}\n\n【当前存档摘要（由游戏按你的摘要设置自动生成）】\n${buildSaveSummary(state, ai.summaryDetail)}`
      : ai.systemPrompt;
    try {
      let reply = "";
      if (isLocal) {
        const r = await callLocalAi({
          baseUrl: ai.baseUrl, model: ai.model,
          messages: trimmed.map((m) => ({ role: m.role, content: m.content })),
          system, temperature: ai.temperature, maxTokens: ai.maxTokens,
        });
        if (!r.ok) { setError(r.error); return; }
        reply = r.text;
      } else {
        const args: { providerId: string; apiKey: string; model: string; thinking: typeof ai.thinking; baseUrl?: string; system: string; messages: ChatMsg[]; temperature: number; maxTokens: number } = {
          providerId: ai.providerId, apiKey: ai.apiKey, model: ai.model, thinking: ai.thinking,
          ...(ai.baseUrl ? { baseUrl: ai.baseUrl } : {}),
          system,
          messages: trimmed,
          temperature: ai.temperature, maxTokens: ai.maxTokens,
        };
        const r = await api.aiChat(args);
        if (!r.ok) { setError(r.error); return; }
        reply = r.text;
      }
      const withReply: ChatMsg[] = [...history, { role: "assistant", content: reply }];
      setMsgs(withReply);
      if (ai.stream && reply.length > 1) {
        setReveal(0);
        let n = 0;
        revealTimer.current = setInterval(() => {
          n += 3;
          if (n >= reply.length) {
            if (revealTimer.current) clearInterval(revealTimer.current);
            setReveal(-1);
          } else setReveal(n);
        }, 16);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4" role="dialog" aria-label="AI 陪跑">
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col rounded-t-2xl bg-[var(--surface)] shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] p-4">
          <div className="min-w-0">
            <h2 className="font-brush text-lg font-black">AI 陪跑</h2>
            <p className="mt-0.5 truncate text-xs text-[var(--dim)]">
              {provider?.name ?? ai.providerId} · {ai.model || "（未填模型）"}{isLocal ? " · 本地直连" : " · 云端中转"} · 只带最近 {ai.contextRounds} 轮上下文{ai.sendSummary ? " · 附存档摘要" : ""}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="关闭陪跑面板" className="flex-none rounded-full bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold">关闭</button>
        </div>

        <div ref={scrollRef} className="min-h-40 flex-1 space-y-3 overflow-y-auto p-4">
          {msgs.length === 0 && (
            <div>
              <p className="text-sm leading-relaxed text-[var(--dim)]">陪跑在此听候。可以问这一世的复盘、眼下的局势，或下一步的建议——它不替你做决定，也不直接改动存档。</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((q) => (
                  <button key={q} type="button" onClick={() => void send(q)} className="rounded-full border border-[var(--border)] bg-[var(--surface2)] px-3 py-1.5 text-xs font-bold">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
          {msgs.map((m, i) => {
            const isLast = i === msgs.length - 1;
            const shown = isLast && reveal >= 0 ? m.content.slice(0, reveal) : m.content;
            return (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-[var(--accent)] text-[var(--on-bright)]" : "bg-[var(--surface2)]"}`}>
                  {shown}
                  {isLast && reveal >= 0 && <span aria-hidden="true">▍</span>}
                </div>
              </div>
            );
          })}
          {sending && <p className="text-xs text-[var(--dim)]">陪跑思索中……</p>}
          {error && <p className="rounded-xl bg-[var(--gold-soft)] px-3 py-2 text-xs leading-relaxed text-[var(--gold)]">这一问没送出去：{error}</p>}
        </div>

        <form className="flex gap-2 border-t border-[var(--border)] p-3" onSubmit={(e) => { e.preventDefault(); void send(draft); }}>
          <label htmlFor="companion-input" className="sr-only">向陪跑提问</label>
          <input id="companion-input" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000}
            placeholder="问陪跑一句……" disabled={sending}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none" />
          <button type="submit" disabled={sending || !draft.trim()} className="flex-none rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-[var(--on-bright)] disabled:opacity-40">
            发送
          </button>
        </form>
      </div>
    </div>
  );
}
