// 第 61 批 U-582：文案抽表 / 字符串表（来源 C-16 Yarn Spinner 的
// 字符串表思路）：事件与 NPC 的中文文案单独成一张表——每条文案
// 一个稳定 lineId、预留 markup（标记）与 voice（配音）两列，
// 代码按 key 引用（respond 下发待决事件时附各段的 lineId，见
// respond.ts 的 pendingEvent.lineIds），日后改文案、做校对或加
// 英文/配音时只动文案来源、不动判定逻辑。
//
// 单一事实源纪律：文案本体仍在 content 的事件池 / NPC 表里
// （U-565 配置化口径不变），本表在模块加载时由本体逐条派生——
// lineId 与文本一一对应、永不手抄第二份文案；batch61test 逐条
// 对账（事件标题/描述/选项标签/成败文本与 NPC 名/衔/述全覆盖、
// lineId 全局唯一）。markup/voice 两列本批恒为空串（预留列，
// 有内容时在此派生规则里填，不改表结构）。

import { EVENTS } from "./events-base";
import { NPCS } from "./data";

export interface StringLine { lineId: string; text: string; markup: string; voice: string }

function buildStringTable(): StringLine[] {
  const lines: StringLine[] = [];
  const push = (lineId: string, text: string) => { lines.push({ lineId, text, markup: "", voice: "" }); };
  for (const ev of EVENTS) {
    push(`ev.${ev.id}.title`, ev.title);
    push(`ev.${ev.id}.desc`, ev.desc);
    ev.options.forEach((opt, i) => {
      push(`ev.${ev.id}.opt${i}.label`, opt.label);
      push(`ev.${ev.id}.opt${i}.hint`, opt.hint);
      push(`ev.${ev.id}.opt${i}.okText`, opt.okText);
      push(`ev.${ev.id}.opt${i}.failText`, opt.failText);
    });
  }
  for (const npc of NPCS) {
    push(`npc.${npc.id}.name`, npc.name);
    push(`npc.${npc.id}.title`, npc.title);
    push(`npc.${npc.id}.desc`, npc.desc);
  }
  return lines;
}

export const STRING_TABLE: readonly StringLine[] = buildStringTable();

const BY_ID = new Map(STRING_TABLE.map((l) => [l.lineId, l]));

/** 按 lineId 查文案行（代码引用 key 的统一读口）。 */
export function stringLine(lineId: string): StringLine | undefined {
  return BY_ID.get(lineId);
}

/** 待决事件标题/描述两段的 lineId（respond 下发用；选项的 lineId 随待决选项自带，见 state.PendingOption.lineId）。 */
export function eventLineIds(eventId: string): { title: string; desc: string } {
  return { title: `ev.${eventId}.title`, desc: `ev.${eventId}.desc` };
}
