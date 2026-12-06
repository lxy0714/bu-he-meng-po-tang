// 轮回修仙跑团 — 第 60 批动作：多存档槽（U-597）。
// 归档槽 archive-1/2/3（storage.ts 登记，saves 表行 id 11/12/13）
// 存主槽整档的不透明 JSON 副本：stash 把当前进度原样存入归档
// 槽、restore 把归档槽整档写回主槽（写前校验 payload 形态，坏
// 档不动主槽）、remove 清空归档槽。主槽 id=1 与报错记录 id=2 的
// 语义不变；槽间互不覆盖（storage.write 按行 id 限定）。
// 本文件无新增随机、不推进月份、不耗行动点。

import { defineAction, z } from "@hatch/space-sdk";
import { ARCHIVE_SLOTS, GAME_SLOT, saveStorageFor } from "./storage";
import { loadState, pushLog, saveState, type GameState } from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

const slotArg = z.number().int().min(1).max(3);

function slotName(slot: number): string {
  return ARCHIVE_SLOTS[slot - 1]!;
}

function validPayload(raw: string): boolean {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return !!parsed && typeof parsed === "object" && "character" in parsed && "settings" in parsed;
  } catch { return false; }
}

function hint(state: GameState, text: string) {
  const lifeNo = state.character?.lifeNo ?? state.lives.length + 1;
  pushLog(state, lifeNo, "hint", text);
}

const slotSummary = z.object({
  slot: z.number(), occupied: z.boolean(),
  name: z.string(), lifeNo: z.number(), lives: z.number(),
});

export const batch60Actions = {

  listSaveSlots: defineAction({
    description: "多存档槽一览（第 60 批 U-597）：列出三个归档槽的占用情况与所存进度的角色名/世号/已历世数，只读、不写存档。",
    request: z.object({}),
    response: z.object({ slots: z.array(slotSummary) }),
    async handler(ctx): Promise<{ slots: z.infer<typeof slotSummary>[] }> {
      const storage = saveStorageFor(ctx);
      const slots: z.infer<typeof slotSummary>[] = [];
      for (let i = 0; i < ARCHIVE_SLOTS.length; i++) {
        const raw = await storage.read(ARCHIVE_SLOTS[i]!);
        let name = "", lifeNo = 0, lives = 0;
        if (raw && validPayload(raw)) {
          try {
            const parsed = JSON.parse(raw) as { character?: { name?: string; lifeNo?: number } | null; lives?: unknown[] };
            name = parsed.character?.name ?? "";
            lifeNo = parsed.character?.lifeNo ?? 0;
            lives = Array.isArray(parsed.lives) ? parsed.lives.length : 0;
          } catch { /* 坏档按空槽报 */ }
        }
        slots.push({ slot: i + 1, occupied: !!raw && validPayload(raw), name, lifeNo, lives });
      }
      return { slots };
    },
  }),

  saveSlots: defineAction({
    description: "多存档槽操作（第 60 批 U-597）：stash 把当前整档原样存入指定归档槽（覆盖该槽旧档）；restore 把指定归档槽整档写回主槽（槽空或坏档时不动主槽、只记提示）；remove 清空指定归档槽。归档槽与主存档、报错记录互不覆盖。",
    request: z.object({
      kind: z.enum(["stash", "restore", "remove"]),
      slot: slotArg,
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const storage = saveStorageFor(ctx);
      const name = slotName(args.slot);
      if (args.kind === "stash") {
        const raw = await storage.read(GAME_SLOT);
        const state = await loadState(ctx);
        if (!raw) { hint(state, `归档槽 ${args.slot} 没存成：当前还没有可归档的进度。`); await saveState(ctx, state); return toResponse(state); }
        await storage.write(name, raw);
        hint(state, `📦 当前进度已原样存入归档槽 ${args.slot}——日后在设置页「多存档槽」可随时读回（读档会覆盖当前进度，先归档再读档最稳妥）。`);
        await saveState(ctx, state);
        return toResponse(state);
      }
      if (args.kind === "restore") {
        const raw = await storage.read(name);
        const state = await loadState(ctx);
        if (!raw || !validPayload(raw)) {
          hint(state, `归档槽 ${args.slot} 是空的（或已损坏），没有动当前进度。`);
          await saveState(ctx, state);
          return toResponse(state);
        }
        await storage.write(GAME_SLOT, raw);
        const restored = await loadState(ctx);
        hint(restored, `📦 已从归档槽 ${args.slot} 读回进度，回到那一刻的你了。`);
        await saveState(ctx, restored);
        return toResponse(restored);
      }
      // remove
      await storage.remove(name);
      const state = await loadState(ctx);
      hint(state, `归档槽 ${args.slot} 已清空。`);
      await saveState(ctx, state);
      return toResponse(state);
    },
  }),
};
