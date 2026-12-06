// 静态展示数据（与服务端游戏数据对应）：灵根、法宝、遗藏、地点与配图。

import heroImg from "./assets/hero.webp";
import portraitImg from "./assets/portrait.webp";
import marketImg from "./assets/market.webp";
import realmImg from "./assets/realm.webp";
import villageImg from "./assets/village.webp";
import tribulationImg from "./assets/tribulation.webp";
import caveImg from "./assets/cave.webp";
import fieldImg from "./assets/field.webp";
import arenaImg from "./assets/arena.webp";
import demonpassImg from "./assets/demonpass.webp";
import templeImg from "./assets/temple.webp";
import wildsImg from "./assets/wilds.webp";
import iceImg from "./assets/ice.webp";
import fallsImg from "./assets/falls.webp";
import sunkenImg from "./assets/sunken.webp";
import penglaiImg from "./assets/penglai.webp";
import underworldImg from "./assets/underworld.webp";

// 美术接入三期：水墨立绘（assets/portraits/，文件名即 id）
import npcLiuImg from "./assets/portraits/npc_liu.webp";
import npcAtangImg from "./assets/portraits/npc_atang.webp";
import npcXiaomanImg from "./assets/portraits/npc_xiaoman.webp";
import npcSweeperImg from "./assets/portraits/npc_sweeper.webp";
import npcHuimingImg from "./assets/portraits/npc_huiming.webp";
import npcTiesanImg from "./assets/portraits/npc_tiesan.webp";
import npcJinImg from "./assets/portraits/npc_jin.webp";
import npcWenImg from "./assets/portraits/npc_wen.webp";
import npcSunImg from "./assets/portraits/npc_sun.webp";
import npcZhaoImg from "./assets/portraits/npc_zhao.webp";
import npcLujzImg from "./assets/portraits/npc_lujz.webp";
import npcYewuhenImg from "./assets/portraits/npc_yewuhen.webp";
import ePythonImg from "./assets/portraits/e_python.webp";
import eGolemImg from "./assets/portraits/e_golem.webp";
import eApeImg from "./assets/portraits/e_ape.webp";
import eRobberImg from "./assets/portraits/e_robber.webp";
import eWolfImg from "./assets/portraits/e_wolf.webp";
import eBearImg from "./assets/portraits/e_bear.webp";
import eHeartdemonImg from "./assets/portraits/e_heartdemon.webp";
import eGuardImg from "./assets/portraits/e_guard.webp";
import eDemonlordImg from "./assets/portraits/e_demonlord.webp";
import heroYoungImg from "./assets/portraits/hero_young.webp";
import heroOldImg from "./assets/portraits/hero_old.webp";

export { arenaImg, caveImg, demonpassImg, fallsImg, fieldImg, heroImg, iceImg, marketImg, penglaiImg, portraitImg, realmImg, sunkenImg, templeImg, tribulationImg, underworldImg, villageImg, wildsImg };

// 美术接入四期：特殊事件配图（assets/events/，文件名 ev_<类型>）
import evRelicImg from "./assets/events/ev-relic.webp";
import evHeritageImg from "./assets/events/ev-heritage.webp";
import evSpiritImg from "./assets/events/ev-spirit.webp";
import evCalamityImg from "./assets/events/ev-calamity.webp";
import evBeasttideImg from "./assets/events/ev-beasttide.webp";
import evBeastwarningImg from "./assets/events/ev-beastwarning.webp";
import evPerilImg from "./assets/events/ev-peril.webp";
import evHuntImg from "./assets/events/ev-hunt.webp";
import evWonderImg from "./assets/events/ev-wonder.webp";
import evCaveImg from "./assets/events/ev-cave.webp";
import evCorpseImg from "./assets/events/ev-corpse.webp";
import evRetroImg from "./assets/events/ev-retro.webp";
import evStrongholdImg from "./assets/events/ev-stronghold.webp";
import evLegendImg from "./assets/events/ev-legend.webp";
import evGambleImg from "./assets/events/ev-gamble.webp";

// 特殊/唯一型事件 → 专属配图（键与 EventModal 特殊说明段的事件标记
// 对应）。未配图的类型（形态际遇 form、心态际遇 mindset、借势虚张
// bluff）不在此表，自动回退既有 art 字段图。
export const EVENT_SPECIAL_ART: Record<string, string> = {
  relic: evRelicImg,
  heritage: evHeritageImg,
  spirit: evSpiritImg,
  calamity: evCalamityImg,
  beasttide: evBeasttideImg,
  beastwarning: evBeastwarningImg,
  peril: evPerilImg,
  hunt: evHuntImg,
  wonder: evWonderImg,
  cave: evCaveImg,
  corpse: evCorpseImg,
  retro: evRetroImg,
  stronghold: evStrongholdImg,
  legend: evLegendImg,
  gamble: evGambleImg,
};

// 待决事件头图解析：带特殊标记的事件优先用专属配图，其余走既有
// art 字段（ART_BY_KEY），再缺回退青冥秘境图。与三期立绘同口径：
// 只在呈现层解析，事件数据本身一字不改。
export function eventArtSrc(e: {
  art: string;
  calamity?: unknown; spirit?: unknown; heritage?: unknown; relic?: unknown;
  beast?: { kind?: string } | null; hunt?: unknown; wonder?: unknown;
  corpse?: unknown; retro?: unknown; legend?: unknown; stronghold?: unknown;
  peril?: unknown; gamble?: unknown; cave?: unknown;
}): string {
  const special = e.calamity ? EVENT_SPECIAL_ART.calamity
    : e.spirit ? EVENT_SPECIAL_ART.spirit
    : e.heritage ? EVENT_SPECIAL_ART.heritage
    : e.relic ? EVENT_SPECIAL_ART.relic
    : e.beast ? (e.beast.kind === "warning" ? EVENT_SPECIAL_ART.beastwarning : EVENT_SPECIAL_ART.beasttide)
    : e.hunt ? EVENT_SPECIAL_ART.hunt
    : e.wonder ? EVENT_SPECIAL_ART.wonder
    : e.corpse ? EVENT_SPECIAL_ART.corpse
    : e.retro ? EVENT_SPECIAL_ART.retro
    : e.legend ? EVENT_SPECIAL_ART.legend
    : e.stronghold ? EVENT_SPECIAL_ART.stronghold
    : e.peril ? EVENT_SPECIAL_ART.peril
    : e.gamble ? EVENT_SPECIAL_ART.gamble
    : e.cave ? EVENT_SPECIAL_ART.cave
    : null;
  return special ?? ART_BY_KEY[e.art] ?? realmImg;
}

// NPC 立绘：npc id → 图。缺图（未来新增 NPC 未配图时）调用方整块不渲染。
export const NPC_PORTRAITS: Record<string, string> = {
  npc_liu: npcLiuImg,
  npc_atang: npcAtangImg,
  npc_xiaoman: npcXiaomanImg,
  npc_sweeper: npcSweeperImg,
  npc_huiming: npcHuimingImg,
  npc_tiesan: npcTiesanImg,
  npc_jin: npcJinImg,
  npc_wen: npcWenImg,
  npc_sun: npcSunImg,
  npc_zhao: npcZhaoImg,
  npc_lujz: npcLujzImg,
  npc_yewuhen: npcYewuhenImg,
};

// 敌手立绘：enemy id → 图。e_tianjiao（天骄·陆九章）与 NPC 陆九章
// 是同一人，直接复用 npc_lujz 立绘。
export const ENEMY_PORTRAITS: Record<string, string> = {
  e_python: ePythonImg,
  e_golem: eGolemImg,
  e_ape: eApeImg,
  e_robber: eRobberImg,
  e_wolf: eWolfImg,
  e_bear: eBearImg,
  e_heartdemon: eHeartdemonImg,
  e_guard: eGuardImg,
  e_tianjiao: npcLujzImg,
  e_demonlord: eDemonlordImg,
};

// 主角像按本世年数三档：少年（<30 年）/ 青年（30–60 年，复用既有
// portrait.webp）/ 老者（≥60 年）。
export function heroPortraitFor(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  if (years < 30) return heroYoungImg;
  if (years < 60) return portraitImg;
  return heroOldImg;
}

// ---------- static display data (mirrors server game data) ----------

export const ROOTS = [
  { id: "noroot", name: "无灵根", desc: "天生感应不到灵气，引气无门，唯有炼体入道。", stats: "战力10 · 神识5 · 机缘15 · 体魄20" },
  { id: "waste", name: "废灵根", desc: "灵根驳杂近乎于无，修炼极慢，机缘奇高。", stats: "战力8 · 神识10 · 机缘22 · 体魄12" },
  { id: "gold", name: "金灵根", desc: "锋锐无匹，剑修的好苗子。", stats: "战力20 · 神识10 · 机缘10 · 体魄13" },
  { id: "wood", name: "木灵根", desc: "生机绵长，体魄强健，最耐熬。", stats: "战力11 · 神识12 · 机缘11 · 体魄20" },
  { id: "water", name: "水灵根", desc: "神识敏锐，善于洞察先机。", stats: "战力10 · 神识20 · 机缘12 · 体魄10" },
  { id: "fire", name: "火灵根", desc: "性烈如火，斗法凶猛。", stats: "战力18 · 神识9 · 机缘10 · 体魄15" },
  { id: "earth", name: "土灵根", desc: "厚重沉稳，防御如山。", stats: "战力12 · 神识9 · 机缘11 · 体魄19" },
  { id: "thunder", name: "雷灵根", desc: "变异灵根，天雷亲和，爆发惊人。", stats: "战力21 · 神识11 · 机缘9 · 体魄12" },
  { id: "ice", name: "冰灵根", desc: "变异灵根，心如止水，神识凝练。", stats: "战力13 · 神识19 · 机缘10 · 体魄12" },
  { id: "swordbody", name: "先天剑体", desc: "特殊体质，天生剑骨。", stats: "战力22 · 神识12 · 机缘10 · 体魄11" },
  { id: "heaven", name: "天灵根", desc: "万中无一，转世大能的命格。", stats: "战力18 · 神识18 · 机缘16 · 体魄16" },
];
export const KEEPSAKE_ARTIFACTS = [
  { id: "sword", name: "青冥剑", icon: "剑", desc: "前世佩剑，战力 +4" },
  { id: "armor", name: "玄龟甲", icon: "甲", desc: "护身至宝，体魄 +4" },
  { id: "gourd", name: "聚灵葫芦", icon: "葫", desc: "聚天地灵气，神识 +4、机缘 +2" },
  { id: "bell", name: "镇魂铃", icon: "铃", desc: "铃声清心，神识 +3、体魄 +2" },
  { id: "mirror", name: "照妖镜", icon: "镜", desc: "镜照虚妄，机缘 +4" },
  { id: "needle", name: "诛仙针匣", icon: "针", desc: "九针如雨，战力 +3、神识 +2" },
  { id: "treasure_compass", name: "寻踪罗盘", icon: "盘", desc: "探索际遇成功收益 +25%" },
  { id: "concord_knot", name: "同心结", icon: "结", desc: "社交情谊增减幅度 +30%" },
  { id: "spirit_hoe", name: "青禾灵锄", icon: "锄", desc: "灵田劳作成功收益 +30%" },
  { id: "moon_rod", name: "钓月竿", icon: "竿", desc: "灵潭垂钓成功收益 +30%" },
  { id: "sect_token", name: "青云功勋令", icon: "令", desc: "宗门差事贡献 +30%" },
  { id: "spring_pendant", name: "回春佩", icon: "佩", desc: "休整回血额外 +15%" },
  { id: "spirit_banner", name: "聚灵幡", icon: "幡", desc: "修炼收益 +18%" },
  { id: "escape_shuttle", name: "遁光梭", icon: "梭", desc: "斗法致死时 35% 遁逃保命" },
  { id: "wealth_basin", name: "聚宝盆", icon: "盆", desc: "寄卖 +30% · 买丹 −10%" },
  { id: "jade_cauldron", name: "青玉丹炉", icon: "炉", desc: "炼丹成功收益 +35%" },
  { id: "forge_hammer", name: "玄铁铸锤", icon: "锤", desc: "炼器成功收益 +35%" },
  { id: "rhino_horn", name: "灵犀角", icon: "角", desc: "封印之蛋现身 +20% · 机缘 +2" },
  { id: "undying_lamp", name: "不灭心灯", icon: "灯", desc: "所受伤害减免 25%" },
  { id: "enlightenment_mat", name: "悟道蒲团", icon: "团", desc: "修炼 +10% · 突破难度 −4" },
  { id: "cave_array", name: "聚灵阵盘", icon: "阵", desc: "洞府内修炼收益 +25%" },
  { id: "pill_king_cauldron", name: "药王鼎", icon: "鼎", desc: "服丹效果 +35%" },
  { id: "purity_lotus", name: "净业宝莲", icon: "莲", desc: "负业力不拖累突破 · 神识 +2" },
  { id: "ban_breaker", name: "破禁锥", icon: "锥", desc: "突破难度 −10" },
  { id: "thunder_orb", name: "天罚雷珠", icon: "珠", desc: "斗法暴击 25% · 战力 +2" },
  { id: "soul_tower", name: "镇魂塔", icon: "塔", desc: "记忆保留率 +12%" },
  { id: "tribulation_umbrella", name: "混元渡劫伞", icon: "伞", desc: "走火入魔 50% 被挡下" },
  { id: "reincarnation_disk", name: "六道轮回盘", icon: "轮", desc: "轮回结算传承点/轮回点 +1" },
];
// 遗藏选项：cult/stones 是埋藏时须真实封入并当场扣除的自有资源
// （与服务端 treasures.json 的取回 effect 等值，埋多少取回多少）；
// 服务端 buryTreasure 按同一数值校验与扣除，此处仅供展示与禁用。
export const TREASURE_OPTIONS = [
  { id: "tr_pillbox", name: "丹匣", icon: "丹", desc: "埋给后世：取回得修为 +60", cult: 60, stones: 0 },
  { id: "tr_coffer", name: "灵石宝匣", icon: "匣", desc: "埋给后世：取回得灵石 +80", cult: 0, stones: 80 },
  { id: "tr_herbbox", name: "百草囊", icon: "草", desc: "埋给后世：取回得修为 +35、灵石 +40", cult: 35, stones: 40 },
  { id: "tr_scroll", name: "功法残卷匣", icon: "卷", desc: "埋给后世：取回得修为 +90", cult: 90, stones: 0 },
  { id: "tr_jadecase", name: "灵玉宝匣", icon: "玉", desc: "埋给后世：取回得灵石 +140", cult: 0, stones: 140 },
];
export const LOCATIONS = [
  { id: "sect", name: "青云山门", img: heroImg, desc: "灵气充沛 · 修炼+6" },
  { id: "market", name: "临渊坊市", img: marketImg, desc: "交易与奇遇之地" },
  { id: "realm", name: "青冥秘境", img: realmImg, desc: "古修遗府 · 修炼+4" },
  { id: "village", name: "山下凡村", img: villageImg, desc: "出生之地 · 休整最稳" },
  { id: "cave", name: "听涛洞府", img: caveImg, desc: "清修炼丹 · 修炼+5" },
  { id: "fields", name: "百草灵田", img: fieldImg, desc: "种药垂钓 · 稳收灵石" },
  { id: "arena", name: "天骄论道台", img: arenaImg, desc: "天骄争锋 · 需金丹" },
  { id: "demonfront", name: "镇魔关", img: demonpassImg, desc: "抗魔前线 · 需元婴 · 高危" },
  { id: "temple", name: "古刹云深寺", img: templeImg, desc: "坐禅养神 · 修炼+3" },
  { id: "wilds", name: "万兽山脉", img: wildsImg, desc: "猎兽采药 · 需筑基 · 高危" },
  { id: "border", name: "北境雪原", img: iceImg, desc: "冰灵之地 · 需筑基" },
  { id: "falls", name: "天河飞瀑", img: fallsImg, desc: "瀑下炼体 · 修炼+3" },
  { id: "sunken", name: "沉沙古城", img: sunkenImg, desc: "人间秘境 · 秘藏丹药/黄阶典籍/尸王" },
  { id: "penglai", name: "蓬莱洞天", img: penglaiImg, desc: "洞天福地 · 需筑基 · 秘藏丹药/玄阶典籍/守阙仙灵" },
  { id: "underworld", name: "黄泉鬼域", img: underworldImg, desc: "地府秘境 · 需元婴 · 秘藏丹药/地阶典籍/鬼将" },
];
export const ART_BY_KEY: Record<string, string> = {
  sect: heroImg, market: marketImg, realm: realmImg, village: villageImg,
  tribulation: tribulationImg, cave: caveImg, fields: fieldImg, arena: arenaImg, demonfront: demonpassImg,
  temple: templeImg, wilds: wildsImg, ice: iceImg, falls: fallsImg,
  sunken: sunkenImg, penglai: penglaiImg, underworld: underworldImg,
};
export const TIER_STYLE: Record<string, string> = {
  gold: "bg-[var(--gold)] text-white",
  purple: "bg-[var(--seal)] text-white",
  blue: "bg-[var(--accent)] text-white",
};
export const TIER_LABEL: Record<string, string> = { gold: "金", purple: "紫", blue: "蓝" };
export const PLAN_LABEL: Record<string, string> = { cultivate: "修炼", rest: "休整", alchemy: "炼丹", forge: "炼器", farm: "灵田", fish: "垂钓" };

// 第 61 批 U-562：角色属性展示走字段注册表——每个展示字段登记
// {key, 标签, 图标, 取值格式化}，摘要行与属性详情的贴片都从这
// 张表渲染，新增属性只改这一处（两处渲染不再各写一份硬编码）。
// icon 为 game-icons 的图标名；iconColor 缺省走当前文字色。
// format 的 detail=true 时给详情贴片用的长文案（如承世玉的生效
// 层数注记），摘要行用短文案。
import type { Character } from "./types";
import type { GameIconName } from "./game-icons";

export interface CharacterStatDef {
  key: string;
  label: string;
  icon: GameIconName;
  iconColor?: string;
  group: "attr" | "meta";
  format: (c: Character, detail: boolean) => string;
}

export const CHARACTER_STAT_DEFS: CharacterStatDef[] = [
  { key: "might", label: "战力", icon: "crossed-swords", group: "attr", format: (c) => `战力 ${c.might}` },
  { key: "sense", label: "神识", icon: "third-eye", group: "attr", format: (c) => `神识 ${c.sense}` },
  { key: "fortune", label: "机缘", icon: "clover", group: "attr", format: (c) => `机缘 ${c.fortune}` },
  { key: "body", label: "体魄", icon: "muscle-up", group: "attr", format: (c) => `体魄 ${c.body}` },
  { key: "legacyPoints", label: "传承点", icon: "yin-yang", iconColor: "var(--seal)", group: "meta", format: (c) => `传承点 ${c.legacyPoints}` },
  {
    key: "jadeLayers", label: "承世玉", icon: "gem-pendant", group: "meta",
    format: (c, detail) => `承世玉 ${c.jadeLayers} 层${detail ? `（检定 +${c.jadeEffectiveLayers * c.jadeBonusPerLayer}${c.jadeEffectiveLayers < c.jadeLayers ? ` · 器具取低：本世境界生效 ${c.jadeEffectiveLayers} 层` : ""}）` : ""}`,
  },
];
