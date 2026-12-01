// 美术接入二期：轻量音效层（Web Audio API，纯客户端，不碰服务端）。
//
// - AudioContext 懒创建：只在首次用户手势（pointerdown/keydown 一次性
//   监听）后创建/resume；首个交互前绝不发声、绝不预加载解码（浏览器
//   自动播放限制）。
// - 每个音效首次触发时 fetch + decodeAudioData 进 AudioBuffer 缓存，
//   之后复用；每次播放用独立 AudioBufferSourceNode 接主增益节点，同
//   一音效可重叠触发不串音。
// - 主增益 = 设置音量（0–100 → 0–1，平方曲线）；音效关闭时 playSfx
//   直接返回、不发请求。
// - 环境音：单个循环 BufferSource + 独立增益（主增益的 0.6 倍），可
//   start/stop/切换；document hidden 时停环境音并 suspend，visible 时
//   按当前地点与开关状态恢复；setAmbient(null)（离开游戏页/回主菜单）
//   停干净不残响。
// - 全部失败静默降级：任何 fetch/decode/播放异常一律 try/catch 吞掉，
//   不弹窗、不写报错记录（绝不调用 reportClientError）、不影响游戏动作。
//
// 美术接入五期：背景音乐通道（与音效/环境音并行、互不干扰）。
// - 独立音乐总线增益（音乐音量，平方曲线），与音效开关/音量分开设置。
// - 每首曲子解码后以「声部」播放：循环接缝处用 2.5 秒交叉淡化把尾巴
//   叠进开头（素材多为带收尾淡出的完整曲目，硬循环会跳一下）；场景
//   切换用 1.5 秒淡出旧曲、淡入新曲。循环调度按 AudioContext 时钟判
//   定，切后台时上下文挂起、时钟冻结，调度自然暂停，回来自动续上。
// - 场景由 setMusicScene 驱动（App 管主菜单、GameBoard 管游戏内）；
//   音乐关闭时停播且不发请求；加载失败同样静默降级。
//
// 美术接入五期补遗（音乐扩充）：曲库扩到 18 首并建注册表（id/显示名/
// 作者/许可证/建议场景）；每场景播哪首由设置 musicTracks 决定（存曲
// 库 id，或 "random" = 进入场景时从建议场景匹配的曲目里随机挑一首）。
// 新增主音量 masterVolume（默认 70）：三条总线的实际增益都先乘主音
// 量再乘各自音量（平方曲线），环境音再乘 0.6（归音效通道管）。

import bgmBattleUrl from "./assets/music/bgm-battle.mp3";
import bgmCultivateUrl from "./assets/music/bgm-cultivate.mp3";
import bgmExploreUrl from "./assets/music/bgm-explore.mp3";
import bgmMenuUrl from "./assets/music/bgm-menu.mp3";
import bgmSettleUrl from "./assets/music/bgm-settle.mp3";
import bgmX06Url from "./assets/music/bgm-x06.mp3";
import bgmX07Url from "./assets/music/bgm-x07.mp3";
import bgmX08Url from "./assets/music/bgm-x08.mp3";
import bgmX09Url from "./assets/music/bgm-x09.mp3";
import bgmX10Url from "./assets/music/bgm-x10.mp3";
import bgmX11Url from "./assets/music/bgm-x11.mp3";
import bgmX12Url from "./assets/music/bgm-x12.mp3";
import bgmX13Url from "./assets/music/bgm-x13.mp3";
import bgmX14Url from "./assets/music/bgm-x14.mp3";
import bgmX15Url from "./assets/music/bgm-x15.mp3";
import bgmX16Url from "./assets/music/bgm-x16.mp3";
import bgmX17Url from "./assets/music/bgm-x17.mp3";
import bgmX18Url from "./assets/music/bgm-x18.mp3";
import ambCicadaUrl from "./assets/sfx/amb-cicada.ogg";
import ambDripUrl from "./assets/sfx/amb-drip.ogg";
import ambRainUrl from "./assets/sfx/amb-rain.ogg";
import ambWavesUrl from "./assets/sfx/amb-waves.ogg";
import ambWindUrl from "./assets/sfx/amb-wind.ogg";
import backfireUrl from "./assets/sfx/backfire.ogg";
import birthUrl from "./assets/sfx/birth.ogg";
import breakthroughFailUrl from "./assets/sfx/breakthrough-fail.ogg";
import breakthroughOkUrl from "./assets/sfx/breakthrough-ok.ogg";
import clickUrl from "./assets/sfx/click.ogg";
import coinBuyUrl from "./assets/sfx/coin-buy.ogg";
import coinSellUrl from "./assets/sfx/coin-sell.ogg";
import cultivateUrl from "./assets/sfx/cultivate.ogg";
import deathUrl from "./assets/sfx/death.ogg";
import diceUrl from "./assets/sfx/dice.ogg";
import eventCloseUrl from "./assets/sfx/event-close.ogg";
import eventOpenUrl from "./assets/sfx/event-open.ogg";
import fightDrawUrl from "./assets/sfx/fight-draw.ogg";
import fightHitUrl from "./assets/sfx/fight-hit.ogg";
import fightHurtUrl from "./assets/sfx/fight-hurt.ogg";
import forgeUrl from "./assets/sfx/forge.ogg";
import pickupUrl from "./assets/sfx/pickup.ogg";
import pillBottleUrl from "./assets/sfx/pill-bottle.ogg";
import pillUrl from "./assets/sfx/pill.ogg";
import reincarnateUrl from "./assets/sfx/reincarnate.ogg";
import successUrl from "./assets/sfx/success.ogg";
import tabUrl from "./assets/sfx/tab.ogg";
import travelUrl from "./assets/sfx/travel.ogg";

export type SfxName =
  | "click" | "tab" | "dice" | "event-open" | "event-close"
  | "cultivate" | "breakthrough-ok" | "breakthrough-fail" | "backfire" | "death"
  | "fight-draw" | "fight-hit" | "fight-hurt" | "coin-buy" | "coin-sell"
  | "pickup" | "pill" | "pill-bottle" | "forge" | "travel"
  | "birth" | "reincarnate" | "success";

export type AmbientName = "amb-drip" | "amb-waves" | "amb-cicada" | "amb-wind" | "amb-rain";

const SFX_URLS: Record<SfxName, string> = {
  click: clickUrl, tab: tabUrl, dice: diceUrl,
  "event-open": eventOpenUrl, "event-close": eventCloseUrl,
  cultivate: cultivateUrl,
  "breakthrough-ok": breakthroughOkUrl, "breakthrough-fail": breakthroughFailUrl,
  backfire: backfireUrl, death: deathUrl,
  "fight-draw": fightDrawUrl, "fight-hit": fightHitUrl, "fight-hurt": fightHurtUrl,
  "coin-buy": coinBuyUrl, "coin-sell": coinSellUrl,
  pickup: pickupUrl, pill: pillUrl, "pill-bottle": pillBottleUrl, forge: forgeUrl,
  travel: travelUrl, birth: birthUrl, reincarnate: reincarnateUrl, success: successUrl,
};

const AMBIENT_URLS: Record<AmbientName, string> = {
  "amb-drip": ambDripUrl, "amb-waves": ambWavesUrl, "amb-cicada": ambCicadaUrl,
  "amb-wind": ambWindUrl, "amb-rain": ambRainUrl,
};

export interface SfxSettings {
  sfxEnabled: boolean; sfxVolume: number; ambientEnabled: boolean;
  musicEnabled: boolean; musicVolume: number;
  // 五期补遗：主音量（默认 70）+ 每场景选曲（曲库 id 或 "random"）。
  masterVolume: number; musicTracks: Record<MusicScene, string>;
}

let settings: SfxSettings = {
  sfxEnabled: true, sfxVolume: 50, ambientEnabled: false,
  musicEnabled: true, musicVolume: 50,
  masterVolume: 70,
  musicTracks: { menu: "bgm-menu", explore: "bgm-explore", cultivate: "bgm-cultivate", battle: "bgm-battle", settle: "bgm-settle" },
};

let actx: AudioContext | null = null;
let sfxBusGain: GainNode | null = null;
let ambientGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let unlocked = false;
const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<AudioBuffer | null>>();

// 总线增益：主音量 × 通道音量（各 0–100 → 0–1 相乘后平方曲线）。
// 任一滑杆变更都经 setSfxSettings 实时写回各总线节点。
function busValue(channelVolume: number): number {
  const m = Math.min(100, Math.max(0, settings.masterVolume)) / 100;
  const c = Math.min(100, Math.max(0, channelVolume)) / 100;
  const p = m * c;
  return p * p;
}

function sfxValue(): number {
  return busValue(settings.sfxVolume);
}

function musicValue(): number {
  return busValue(settings.musicVolume);
}

function ensureCtx(): AudioContext | null {
  if (!unlocked) return null;
  try {
    if (!actx) {
      const AC = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      sfxBusGain = actx.createGain();
      sfxBusGain.gain.value = sfxValue();
      sfxBusGain.connect(actx.destination);
      ambientGain = actx.createGain();
      ambientGain.gain.value = sfxValue() * 0.6;
      ambientGain.connect(actx.destination);
      musicGain = actx.createGain();
      musicGain.gain.value = musicValue();
      musicGain.connect(actx.destination);
    }
    if (actx.state === "suspended") void actx.resume().catch(() => { /* 静默 */ });
    return actx;
  } catch {
    return null;
  }
}

function loadBuffer(url: string): Promise<AudioBuffer | null> {
  const cached = buffers.get(url);
  if (cached) return Promise.resolve(cached);
  const pending = loading.get(url);
  if (pending) return pending;
  const p = (async (): Promise<AudioBuffer | null> => {
    try {
      const c = ensureCtx();
      if (!c) return null;
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.arrayBuffer();
      const buf = await c.decodeAudioData(data);
      buffers.set(url, buf);
      return buf;
    } catch {
      return null;
    } finally {
      loading.delete(url);
    }
  })();
  loading.set(url, p);
  return p;
}

/** 播放一次性音效。音效关闭 / 尚未手势解锁 / 任何异常时静默无声。 */
export function playSfx(name: SfxName): void {
  try {
    if (!settings.sfxEnabled) return;
    const c = ensureCtx();
    if (!c || !sfxBusGain) return;
    const url = SFX_URLS[name];
    void loadBuffer(url).then((buf) => {
      try {
        if (!buf || !actx || !sfxBusGain) return;
        const src = actx.createBufferSource();
        src.buffer = buf;
        src.connect(sfxBusGain);
        src.start();
      } catch { /* 静默降级 */ }
    });
  } catch { /* 静默降级 */ }
}

// ---------- 环境音 ----------

let ambientWanted: AmbientName | null = null;
let ambientSource: AudioBufferSourceNode | null = null;
let ambientPlaying: AmbientName | null = null;

function stopAmbientSource(): void {
  try { ambientSource?.stop(); } catch { /* 已停 */ }
  try { ambientSource?.disconnect(); } catch { /* 已断开 */ }
  ambientSource = null;
  ambientPlaying = null;
}

function syncAmbient(): void {
  try {
    if (!settings.ambientEnabled || !ambientWanted || document.hidden) { stopAmbientSource(); return; }
    if (ambientPlaying === ambientWanted && ambientSource) return;
    const c = ensureCtx();
    if (!c || !ambientGain) return;
    const name = ambientWanted;
    void loadBuffer(AMBIENT_URLS[name]).then((buf) => {
      try {
        if (!buf || !actx || !ambientGain) return;
        // 加载期间开关/地点/可见性变了就不再起播。
        if (!settings.ambientEnabled || ambientWanted !== name || document.hidden) return;
        stopAmbientSource();
        const src = actx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(ambientGain);
        src.start();
        ambientSource = src;
        ambientPlaying = name;
      } catch { /* 静默降级 */ }
    });
  } catch { /* 静默降级 */ }
}

/** 设定当前应播的环境音（null = 停）。地点切换、离开游戏页都走这里。 */
export function setAmbient(name: AmbientName | null): void {
  ambientWanted = name;
  syncAmbient();
}

/** 地点名 → 环境音对位（坊市、论道台等其余地点无环境音，返回 null）。 */
export function ambientForLocation(locationName: string): AmbientName | null {
  if (!locationName) return null;
  if (locationName.includes("秘境") || locationName.includes("鬼域")) return "amb-drip";
  if (locationName.includes("听涛") || locationName.includes("飞瀑") || locationName.includes("蓬莱")) return "amb-waves";
  if (locationName.includes("灵田") || locationName.includes("凡村") || locationName.includes("山门") || locationName.includes("万兽")) return "amb-cicada";
  if (locationName.includes("雪原") || locationName.includes("镇魔") || locationName.includes("沉沙")) return "amb-wind";
  if (locationName.includes("古刹")) return "amb-rain";
  return null;
}

// ---------- 背景音乐（美术接入五期） ----------

export type MusicScene = "menu" | "explore" | "cultivate" | "battle" | "settle";

// 曲库注册表（五期 5 首 + 补遗 13 首 = 18 首）：id 即文件名（稳定标识，
// 设置里的选曲存这个 id）；scenes 为建议场景——既是设置页与文档的对
// 位说明，也是「随机轮换」的抽选池口径。许可证口径与 DATA-PLAN 及
// 备料清单 SOURCES.md 一致，设置页关于栏按作者归组署名。
export interface MusicTrack {
  id: string; name: string; author: string; license: string;
  scenes: MusicScene[]; url: string;
}

const OTOMUSU_LICENSE = "免费授权（商用 OK、署名可选）";

export const MUSIC_TRACKS: MusicTrack[] = [
  { id: "bgm-menu", name: "All The Tea In China", author: "Shane Ivers", license: "CC BY 4.0", scenes: ["menu"], url: bgmMenuUrl },
  { id: "bgm-explore", name: "Shenyang", author: "Kevin MacLeod", license: "CC BY", scenes: ["explore"], url: bgmExploreUrl },
  { id: "bgm-cultivate", name: "竹林の茶楼", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["cultivate"], url: bgmCultivateUrl },
  { id: "bgm-battle", name: "Imperial China Cinematic", author: "Shane Ivers", license: "CC BY 4.0", scenes: ["battle"], url: bgmBattleUrl },
  { id: "bgm-settle", name: "雲海の古城と二胡", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["settle"], url: bgmSettleUrl },
  { id: "bgm-x06", name: "Ishikari Lore", author: "Kevin MacLeod", license: "CC BY 4.0", scenes: ["explore", "menu"], url: bgmX06Url },
  { id: "bgm-x07", name: "Guzheng City", author: "Kevin MacLeod", license: "CC BY 4.0", scenes: ["explore"], url: bgmX07Url },
  { id: "bgm-x08", name: "Senbazuru", author: "Kevin MacLeod", license: "CC BY 4.0", scenes: ["cultivate"], url: bgmX08Url },
  { id: "bgm-x09", name: "Eastern Thought", author: "Kevin MacLeod", license: "CC BY 4.0", scenes: ["cultivate", "menu"], url: bgmX09Url },
  { id: "bgm-x10", name: "朱塗りの回廊と鯉", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["explore", "menu"], url: bgmX10Url },
  { id: "bgm-x11", name: "初詣の鈴の音", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["menu"], url: bgmX11Url },
  { id: "bgm-x12", name: "茶畑の風と鶯", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["explore"], url: bgmX12Url },
  { id: "bgm-x13", name: "城下町のにぎわい", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["explore"], url: bgmX13Url },
  { id: "bgm-x14", name: "湯けむりの宿場町", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["cultivate", "explore"], url: bgmX14Url },
  { id: "bgm-x15", name: "城下町の夕暮れ雨", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["explore", "settle"], url: bgmX15Url },
  { id: "bgm-x16", name: "忍びの屋根づたい", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["battle"], url: bgmX16Url },
  { id: "bgm-x17", name: "武士の朝稽古", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["battle", "cultivate"], url: bgmX17Url },
  { id: "bgm-x18", name: "雪見障子のしらべ", author: "Otomusu", license: OTOMUSU_LICENSE, scenes: ["settle"], url: bgmX18Url },
];

export const MUSIC_TRACK_BY_ID: Record<string, MusicTrack> = Object.fromEntries(MUSIC_TRACKS.map((t) => [t.id, t]));

/** 每场景的出厂选曲（= 五期原五首对位）。 */
export const DEFAULT_MUSIC_TRACKS: Record<MusicScene, string> = {
  menu: "bgm-menu", explore: "bgm-explore", cultivate: "bgm-cultivate",
  battle: "bgm-battle", settle: "bgm-settle",
};

/** 场景 → 实际要播的曲目：按设置选曲解析；"random" 从建议场景含本
 * 场景的曲目里随机挑一首（无匹配则全库随机）；id 不在曲库里回退默认。 */
function resolveTrackForScene(scene: MusicScene): MusicTrack {
  const sel = settings.musicTracks[scene];
  if (sel === "random") {
    const pool = MUSIC_TRACKS.filter((t) => t.scenes.includes(scene));
    const list = pool.length > 0 ? pool : MUSIC_TRACKS;
    return list[Math.floor(Math.random() * list.length)] ?? MUSIC_TRACKS[0]!;
  }
  return MUSIC_TRACK_BY_ID[sel] ?? MUSIC_TRACK_BY_ID[DEFAULT_MUSIC_TRACKS[scene]] ?? MUSIC_TRACKS[0]!;
}

const MUSIC_FADE = 1.5; // 场景切换淡入淡出（秒）
const MUSIC_XFADE = 2.5; // 循环接缝交叉淡化（秒）

interface MusicVoice { src: AudioBufferSourceNode; gain: GainNode; buffer: AudioBuffer; startedAt: number; trackId: string }

let musicWanted: MusicScene | null = null;
// 当前场景已解析出的曲目 id：进入场景时解析一次（"random" 只在进入
// 时抽一首），场景内循环/恢复都沿用它，不反复重抽。
let musicResolvedId: string | null = null;
let musicVoice: MusicVoice | null = null;
let musicTimer: number | null = null;
let musicLoadToken = 0;

function startMusicVoice(buf: AudioBuffer, trackId: string, fadeSec: number): MusicVoice | null {
  try {
    if (!actx || !musicGain) return null;
    const src = actx.createBufferSource();
    src.buffer = buf;
    const gain = actx.createGain();
    const now = actx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + fadeSec);
    src.connect(gain);
    gain.connect(musicGain);
    src.start();
    return { src, gain, buffer: buf, startedAt: now, trackId };
  } catch {
    return null;
  }
}

function fadeOutMusicVoice(v: MusicVoice, fadeSec: number): void {
  try {
    if (!actx) return;
    const now = actx.currentTime;
    v.gain.gain.cancelScheduledValues(now);
    v.gain.gain.setValueAtTime(v.gain.gain.value, now);
    v.gain.gain.linearRampToValueAtTime(0, now + fadeSec);
    v.src.stop(now + fadeSec + 0.1);
    v.src.onended = () => { try { v.gain.disconnect(); } catch { /* 已断开 */ } };
  } catch { /* 静默降级 */ }
}

function stopMusic(fadeSec: number): void {
  if (musicVoice) { fadeOutMusicVoice(musicVoice, fadeSec); musicVoice = null; }
}

// 循环调度：每 300ms 按上下文时钟检查是否临近曲尾，临近则起一个同曲
// 新声部交叉淡化接上。上下文挂起（切后台）时时钟冻结、state 非
// running，直接跳过，恢复后自动续判，不会提前触发或叠播。
function tickMusic(): void {
  try {
    if (!actx || !musicVoice) return;
    if (actx.state !== "running") return;
    const v = musicVoice;
    const loopAt = v.startedAt + v.buffer.duration - MUSIC_XFADE;
    if (actx.currentTime >= loopAt) {
      const nv = startMusicVoice(v.buffer, v.trackId, MUSIC_XFADE);
      if (nv) { fadeOutMusicVoice(v, MUSIC_XFADE); musicVoice = nv; }
    }
  } catch { /* 静默降级 */ }
}

function ensureMusicTimer(): void {
  if (musicTimer !== null || typeof window === "undefined") return;
  musicTimer = window.setInterval(tickMusic, 300);
}

function syncMusic(): void {
  try {
    if (!settings.musicEnabled || !musicWanted || document.hidden) { stopMusic(MUSIC_FADE); return; }
    if (!musicResolvedId) musicResolvedId = resolveTrackForScene(musicWanted).id;
    if (musicVoice && musicVoice.trackId === musicResolvedId) return;
    const c = ensureCtx();
    if (!c || !musicGain) return;
    const scene = musicWanted;
    const trackId = musicResolvedId;
    const track = MUSIC_TRACK_BY_ID[trackId] ?? MUSIC_TRACKS[0]!;
    const token = ++musicLoadToken;
    void loadBuffer(track.url).then((buf) => {
      try {
        if (!buf || !actx || !musicGain) return;
        if (token !== musicLoadToken) return; // 加载期间场景/选曲又变了
        if (!settings.musicEnabled || musicWanted !== scene || musicResolvedId !== trackId || document.hidden) return;
        if (musicVoice && musicVoice.trackId === trackId) return;
        if (musicVoice) fadeOutMusicVoice(musicVoice, MUSIC_FADE);
        const nv = startMusicVoice(buf, trackId, MUSIC_FADE);
        if (nv) { musicVoice = nv; ensureMusicTimer(); }
      } catch { /* 静默降级 */ }
    });
  } catch { /* 静默降级 */ }
}

/** 设定当前音乐场景（null = 停）。场景不变时重复调用无副作用；
 * 场景变化时重新解析选曲（"random" 在此刻抽定本场景这一首）。 */
export function setMusicScene(scene: MusicScene | null): void {
  if (scene !== musicWanted) {
    musicWanted = scene;
    musicResolvedId = scene ? resolveTrackForScene(scene).id : null;
  }
  syncMusic();
}

// ---------- 初始化与设置同步 ----------

let initialized = false;

/** 在 App 挂载时调用一次：注册手势解锁与可见性监听。 */
export function initSfx(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const unlock = () => {
    unlocked = true;
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
    ensureCtx();
    syncAmbient();
    syncMusic();
  };
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  document.addEventListener("visibilitychange", () => {
    try {
      if (document.hidden) {
        stopAmbientSource();
        if (actx && actx.state === "running") void actx.suspend().catch(() => { /* 静默 */ });
      } else {
        if (actx && actx.state === "suspended") void actx.resume().catch(() => { /* 静默 */ });
        syncAmbient();
        syncMusic();
      }
    } catch { /* 静默降级 */ }
  });
}

/** 设置变更时由 App 同步进来：更新三条总线增益（主音量实时生效），
 * 关环境音即停、关音乐即淡出停播；当前场景的选曲被改动时重新解析，
 * 正处该场景就立即切换到新选的曲子（syncMusic 按 trackId 比对换播）。 */
export function setSfxSettings(next: SfxSettings): void {
  const prevTrackSel = musicWanted ? settings.musicTracks[musicWanted] : null;
  settings = {
    sfxEnabled: next.sfxEnabled, sfxVolume: next.sfxVolume, ambientEnabled: next.ambientEnabled,
    musicEnabled: next.musicEnabled, musicVolume: next.musicVolume,
    masterVolume: next.masterVolume, musicTracks: { ...next.musicTracks },
  };
  try {
    if (actx && sfxBusGain) sfxBusGain.gain.value = sfxValue();
    if (actx && ambientGain) ambientGain.gain.value = sfxValue() * 0.6;
    if (actx && musicGain) musicGain.gain.value = musicValue();
  } catch { /* 静默降级 */ }
  if (musicWanted && prevTrackSel !== null && settings.musicTracks[musicWanted] !== prevTrackSel) {
    musicResolvedId = resolveTrackForScene(musicWanted).id;
  }
  if (!settings.ambientEnabled) stopAmbientSource();
  else syncAmbient();
  if (!settings.musicEnabled) stopMusic(MUSIC_FADE);
  else syncMusic();
}
