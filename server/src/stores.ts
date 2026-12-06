// 轮回修仙跑团 — 状态 store 分区与分层存档登记（第 60 批）。
//
// U-564 服务端状态按 store 拆分：GameState 顶层字段按域归入
// 七个 store——skills（本世角色与修行）/ inventory（物品与收藏）/
// quests（主线与线索）/ hud（跨世资源）/ dialog（编年史与记录）/
// world（世界与关系沉淀）/ vm（设置与随机机）。归属在此一处登记，
// 新增顶层字段必须先来这里归店，否则 batch60test 覆盖对账失败。
//
// U-567 存档 = 序列化 store：serializeStores 把整档按 store 切成
// 分区对象（分区并集 = 全档、两两不交），存档本体仍是同一段
// JSON（U-596 存储层口径不变）；轮回变换只动 skills/session 面，
// 其余分区原样带走——变换面由 PER_LIFE_KEYS 一处声明。
//
// U-558 跨世 persistent 分层存档：PER_LIFE_KEYS 之外的全部顶层
// 字段即 persistent 层（轮回树/承世玉/碎片/编年史/跨世货币都在
// 此层），轮回结算只替换 character 并清算 session 面，机制上不
// 触碰 persistent 层；batch60test 以真实轮回全链实测该层关键
// 字段（碎片/轮回点/编年史条数/前世记录）在轮回前后不变。

import type { GameState } from "./state";

export type StoreName = "skills" | "inventory" | "quests" | "hud" | "dialog" | "world" | "vm" | "session";

export const STORE_OF_FIELD: Readonly<Record<string, StoreName>> = {
  settings: "vm", rulesLocked: "vm", rngSeq: "vm", rngState: "vm", worldMonths: "vm", flags: "vm",
  character: "skills", birthDraw: "skills", birthBoost: "skills", lifeAlloc: "skills", birthBoons: "skills",
  pendingRootBoost: "skills", sealedCultivation: "skills", solidifiedDestinyId: "skills", fixedTalentId: "skills", talentVault: "skills",
  lives: "dialog", log: "dialog", logSeq: "dialog", fragments: "dialog", travelDiary: "dialog",
  karmaLedger: "dialog", clueLog: "dialog", deathInterval: "dialog", witnessedLegends: "dialog", legacyAppearances: "dialog",
  mainline: "quests", branches: "quests", shardsAtLifeStart: "quests", eraRecords: "quests", eraShardBase: "quests", eraBiasOrigins: "quests",
  cycleBroken: "quests", ascensionSeen: "quests", pastRewritten: "quests", runesFound: "quests", chroniclePages: "quests",
  chronicleLastLife: "quests", godFragments: "quests", godLastLife: "quests", godSealed: "quests", seekCluesFound: "quests",
  corpseSite: "quests", keepsakeId: "quests", keepsakeFromLife: "quests", keepsakeClaimed: "quests",
  reincarnationPoints: "hud", achievementPoints: "hud", capitalFund: "hud", manor: "hud", permPool: "hud",
  starChart: "hud", daoFruit: "hud", daoScrolls: "hud", jadeSlipLevel: "hud", trumpCardLevel: "hud", lotteryDrawsUsed: "hud",
  buried: "inventory", selfBuried: "inventory", heirloomsOwned: "inventory", regionTickets: "inventory", jadeLoadout: "inventory",
  clanRelicOwned: "inventory", reincarnationBookOwned: "inventory", artifactDevour: "inventory", deathCache: "inventory", daoyunBead: "inventory",
  nodeCache: "inventory", signInCodex: "inventory", sealedEggs: "inventory", customRecipes: "inventory", blueprints: "inventory",
  sectStagnation: "world", apprenticeBond: "world", sectLegacy: "world", intervalCarry: "world", pastBonds: "world", homestead: "world", daoField: "world",
  eternalPartner: "world", spiritCompanion: "world", npcSociety: "world", pastCohort: "world", homeYard: "world", estates: "world",
  perilNotes: "world", contractBeast: "world", tameBeast: "world", rescuedResidents: "world", soulMentor: "world",
  asymModes: "world", masterLegacy: "world", regretsRewritten: "world", breakthroughMemoriesSeen: "world", climbPeakRealm: "world",
  betrayalRecords: "world", sectRebuilds: "world", migrations: "world", intervalGiftTier: "world", bloodline: "world",
  heirRelay: "world", corpseCredential: "world", dungeonBest: "world", dungeonRuns: "world", retroUnlocked: "world",
  beastTide: "world", calamityChain: "world", survivalAttrTotal: "world", towerFloor: "world", towerPower: "world",
  tianjiTier: "world", deathUnlocks: "world", fullMemoryChances: "world", bookRoster: "world", identityFound: "world",
  shardPending: "world", daoBookPage: "world", knowledgeCountedUnits: "world", knowledgeCodex: "world", intelCodex: "world",
  frontier: "world",
  camp: "world", challenge: "world", ascension: "world",
  reincarnation: "session", preReincarnationSnapshot: "session",
};

/** U-558/U-567：轮回时允许被替换/清算的字段（本世面 + 结算面）；其余全部属 persistent 层。 */
export const PER_LIFE_KEYS: readonly string[] = [
  "character", "birthDraw", "birthBoost", "lifeAlloc", "birthBoons", "reincarnation", "preReincarnationSnapshot",
];

export function isPersistentKey(key: string): boolean {
  return !PER_LIFE_KEYS.includes(key);
}

/** U-567：把整档按 store 切分区。分区并集恒等于全档键集、两两不交（结构由 Record 保证）。 */
export function serializeStores(state: GameState): Record<StoreName, Record<string, unknown>> {
  const out: Record<StoreName, Record<string, unknown>> = {
    skills: {}, inventory: {}, quests: {}, hud: {}, dialog: {}, world: {}, vm: {}, session: {},
  };
  const raw = state as unknown as Record<string, unknown>;
  for (const key of Object.keys(raw)) {
    const store = STORE_OF_FIELD[key];
    if (store) out[store][key] = raw[key];
  }
  return out;
}
