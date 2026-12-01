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

import bgmBattleUrl from "./assets/music/bgm-battle.mp3";
import bgmCultivateUrl from "./assets/music/bgm-cultivate.mp3";
import bgmExploreUrl from "./assets/music/bgm-explore.mp3";
import bgmMenuUrl from "./assets/music/bgm-menu.mp3";
import bgmSettleUrl from "./assets/music/bgm-settle.mp3";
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

export interface SfxSettings { sfxEnabled: boolean; sfxVolume: number; ambientEnabled: boolean; musicEnabled: boolean; musicVolume: number }

let settings: SfxSettings = { sfxEnabled: true, sfxVolume: 50, ambientEnabled: false, musicEnabled: true, musicVolume: 40 };

let actx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let ambientGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let unlocked = false;
const buffers = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<AudioBuffer | null>>();

function masterValue(): number {
  const v = Math.min(100, Math.max(0, settings.sfxVolume)) / 100;
  return v * v;
}

function musicValue(): number {
  const v = Math.min(100, Math.max(0, settings.musicVolume)) / 100;
  return v * v;
}

function ensureCtx(): AudioContext | null {
  if (!unlocked) return null;
  try {
    if (!actx) {
      const AC = window.AudioContext
        ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      actx = new AC();
      masterGain = actx.createGain();
      masterGain.gain.value = masterValue();
      masterGain.connect(actx.destination);
      ambientGain = actx.createGain();
      ambientGain.gain.value = masterValue() * 0.6;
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
    if (!c || !masterGain) return;
    const url = SFX_URLS[name];
    void loadBuffer(url).then((buf) => {
      try {
        if (!buf || !actx || !masterGain) return;
        const src = actx.createBufferSource();
        src.buffer = buf;
        src.connect(masterGain);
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

const MUSIC_URLS: Record<MusicScene, string> = {
  menu: bgmMenuUrl, explore: bgmExploreUrl, cultivate: bgmCultivateUrl,
  battle: bgmBattleUrl, settle: bgmSettleUrl,
};

const MUSIC_FADE = 1.5; // 场景切换淡入淡出（秒）
const MUSIC_XFADE = 2.5; // 循环接缝交叉淡化（秒）

interface MusicVoice { src: AudioBufferSourceNode; gain: GainNode; buffer: AudioBuffer; startedAt: number; scene: MusicScene }

let musicWanted: MusicScene | null = null;
let musicVoice: MusicVoice | null = null;
let musicTimer: number | null = null;
let musicLoadToken = 0;

function startMusicVoice(buf: AudioBuffer, scene: MusicScene, fadeSec: number): MusicVoice | null {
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
    return { src, gain, buffer: buf, startedAt: now, scene };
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
      const nv = startMusicVoice(v.buffer, v.scene, MUSIC_XFADE);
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
    if (musicVoice && musicVoice.scene === musicWanted) return;
    const c = ensureCtx();
    if (!c || !musicGain) return;
    const scene = musicWanted;
    const token = ++musicLoadToken;
    void loadBuffer(MUSIC_URLS[scene]).then((buf) => {
      try {
        if (!buf || !actx || !musicGain) return;
        if (token !== musicLoadToken) return; // 加载期间场景又变了
        if (!settings.musicEnabled || musicWanted !== scene || document.hidden) return;
        if (musicVoice && musicVoice.scene === scene) return;
        if (musicVoice) fadeOutMusicVoice(musicVoice, MUSIC_FADE);
        const nv = startMusicVoice(buf, scene, MUSIC_FADE);
        if (nv) { musicVoice = nv; ensureMusicTimer(); }
      } catch { /* 静默降级 */ }
    });
  } catch { /* 静默降级 */ }
}

/** 设定当前音乐场景（null = 停）。场景不变时重复调用无副作用。 */
export function setMusicScene(scene: MusicScene | null): void {
  musicWanted = scene;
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

/** 设置变更时由 App 同步进来：更新主/环境/音乐增益，关环境音即停、关音乐即淡出停播。 */
export function setSfxSettings(next: SfxSettings): void {
  settings = { sfxEnabled: next.sfxEnabled, sfxVolume: next.sfxVolume, ambientEnabled: next.ambientEnabled, musicEnabled: next.musicEnabled, musicVolume: next.musicVolume };
  try {
    if (actx && masterGain) masterGain.gain.value = masterValue();
    if (actx && ambientGain) ambientGain.gain.value = masterValue() * 0.6;
    if (actx && musicGain) musicGain.gain.value = musicValue();
  } catch { /* 静默降级 */ }
  if (!settings.ambientEnabled) stopAmbientSource();
  else syncAmbient();
  if (!settings.musicEnabled) stopMusic(MUSIC_FADE);
  else syncMusic();
}
