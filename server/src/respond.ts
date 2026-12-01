// 轮回修仙跑团 — 响应形状：zod schema 与内部状态 → 对外响应的整形。
// 从 actions.ts 原样拆分，字段与整形规则未动。

import { z } from "./platform";
import {
ACTION_POINTS, ARTIFACTS, CLASSIC_REALMS, COMMISSIONS, CRAFT_KINDS, CRAFT_SKILLS, CURRENT_EVENT_VERSION, DAILY_COMMISSIONS, DESTINIES, ENEMIES, EVENT_PACKS, EVENT_RELEASES, EXPLORE_DEPTH, FORGE, LOCATION_DROPS, LOCATIONS, MAINLINE_CHAPTERS, MAINLINE_TOTAL_SHARDS, NAME_POOL, NO_ROOT_ID, ORIGIN_POOL, QUESTS, REINCARNATION_POINTS, ROUND_GOALS, SEALED_EGGS, SECRET_REALMS, SECT_RANKS, SHOP, SIGN_INS, STAGES, TALENTS, TECHNIQUES, TECHNIQUE_MASTERY, TIME_COSTS, TREASURES, TIMED_EVENTS,
GRID_CELL_LABELS, REALM_UNLOCKS, RESONANCE, DAOYUN_BEAD, ERA_EVENTS, HERITAGE_CONTEST, HUNT_BEASTS, RELIC_SITES, RETROCOGNITION, STRONGHOLDS, WONDERS, BLUFF_ENCOUNTERS, bluffSectBonusFor, BEAST_TIDE, calamityRingAt, beastPrepModifierFor, beastTideYearOf, beastWarnYearOf, artifactById, breakthroughBossFor, caveUpgradeCost, combatDc, commissionById, commissionGrantFor, craftLevelDefFor, craftNextLevelDef, craftProficiencyFor, craftYieldPctFor, dailyCommissionById, daoyunSealCapFor, destinyById, dropTierDef, eventPackOf, eventReleaseVersion, exploreDensityWord, exploreDepthNextTier, exploreDepthTierFor, forgeCandidatesFor, formById, gridChapterFor, heritageZoneAt, huntBeastById, huntSpeciesAt, immortalFateById, imprintValuesFor, locById, npcById, perilZoneAt, questById, realmEntryUnlocked, relicSiteAt, relicTreasureLabel, roundGoalById, sectGrantForRank, sectRankById, shopPrice, strongholdSiteAt, talentById, techById, techGradeRank, techLayerBreakdown, techTotalPoints, timeCostMonths, timedEventById, travelMonthsTo, treasureById, tribulationFor,
type TechDef,
type TimeCostKey,
} from "./data";
import { EVENTS, formatEffectGains, type Effect } from "./events";
import { beastPrepWindowOpen, breakthroughBossEnemy, breakthroughPillBlockReason, breakthroughPreviewFor, cacheClueText, calamityChainOf, codexImprintOf, commissionObjectiveText, dailyBatchIsCurrent, dailyObjectiveText, decayMult, eraDefOf, exploreDepthStepsOf, forgeGateFor, immortalFateDefOf, imprintLabelFor, isMajorBreakthroughNext, lifespanMonthsLeft, locUnlocked, mindsetSummary, oreCountFor, questAvailable, questObjectiveText, questRewardText, questStageDepth, questStageTotal, realmsFor, resonanceDisorderMonthsLeft, resonanceStateOf, retroGateOpen, retroLifespanBlockReason, roundGoalObjectiveText, selfBuriedGuardianInfo, signInRevisitText, signInRewardText, techEffectiveBonusPctOf, techProgressOf, threshold, timedDaysText, timedNowDay, timedObjectiveText, timedRepText, tribulationEnemy, weekKeyOf, wonderDefOf, worldYearOf, type Character, type GameState, type Settings } from "./state";

// ---------- zod shapes ----------

const settingItem = z.object({ value: z.string(), confirmed: z.boolean() });
const settingsShape = z.object({
  q1: settingItem, q2: settingItem, q3: settingItem, q4: settingItem, q5: settingItem,
  q6: settingItem, q7: settingItem, q8: settingItem, q9: settingItem, q10: settingItem,
  q11: settingItem, q12: settingItem, q13: settingItem, q14: settingItem,
  q15: settingItem, q16: settingItem, q17: settingItem, q18: settingItem,
  // Q34（2026-11-14）：旧存档无此键时由 loadState 的默认值合并补齐。
  q34: settingItem,
});
const pendingEventShape = z.object({
  id: z.string(), title: z.string(), desc: z.string(), art: z.string(),
  options: z.array(z.object({
    label: z.string(), hint: z.string(), attr: z.string(), dc: z.number(),
    // U-377 代价模板：cost 为明码标价（可支付五键、值为负），
    // costBlocked 为付不起时的明示原因；无代价选项与旧存档皆缺省。
    cost: z.object({
      cult: z.number().optional(), hp: z.number().optional(), mp: z.number().optional(),
      stones: z.number().optional(), karma: z.number().optional(),
    }).optional(),
    costBlocked: z.string().optional(),
    // U-378 见好就收模板：loop 为真表示可加圈选项；无模板选项与旧
    // 存档皆缺省。
    loop: z.boolean().optional(),
  })),
  // U-379 三选一抉择模板：trio 为真表示三选一抉择事件，客户端据此
  // 标注；普通待决事件与旧存档皆缺省。
  trio: z.boolean().optional(),
  // U-380 多解事件模板：dual 为真表示双解法事件，客户端据此标注；
  // 普通待决事件与旧存档皆缺省。
  dual: z.boolean().optional(),
  // U-383 道德分叉模板：moral 为真表示道德分叉事件，客户端据此
  // 标注；普通待决事件与旧存档皆缺省。
  moral: z.boolean().optional(),
  // U-390 日常委托触发标记：仅日常委托触发的待决事件带此字段，
  // 客户端据此标注「今日委托」；普通待决事件与旧存档皆缺省。
  daily: z.object({ dailyId: z.string(), locationId: z.string() }).optional(),
  // U-410 年度事件标记：仅年度事件推演触发的待决事件带此字段
  //（year 所属年份序号、grand 是否年度大事件），客户端据此标注
  //「第 N 年 · 年度事件 / 年度大事件」；普通待决事件与旧存档皆缺省。
  annual: z.object({ year: z.number(), grand: z.boolean() }).optional(),
  // U-412 翻格标记：仅翻格触发的待决事件带此字段（cellType 为翻
  // 开的格子类型 id），客户端据此标注「翻格际遇 · X 格」；普通
  // 待决事件与旧存档皆缺省。
  grid: z.object({ cellType: z.string() }).optional(),
  // U-416 共鸣 / 暴走标记：仅共鸣奇遇与灵力暴走的待决事件带此
  // 字段（kind 为 encounter / rampage），客户端据此标注；普通
  // 待决事件与旧存档皆缺省。
  resonance: z.object({ kind: z.string() }).optional(),
  // U-378 见好就收进行状态：仅抉择待决事件（id 为 loop:<事件id>）
  // 带此字段，客户端据此可标注圈数；普通待决事件与旧存档皆缺省。
  loop: z.object({
    eventId: z.string(), optionIdx: z.number(), round: z.number(), baseDc: z.number(),
    gains: z.object({
      cult: z.number().optional(), hp: z.number().optional(), mp: z.number().optional(),
      stones: z.number().optional(), karma: z.number().optional(),
    }),
  }).optional(),
  // U-420 高危致命际遇标记：仅高危地点致命际遇的待决事件带此
  // 字段（locationId 为触发地点），客户端据此渲染致命风险警
  // 告；普通待决事件与旧存档皆缺省。
  peril: z.object({ locationId: z.string() }).optional(),
  // U-421 高风险探索节点标记：仅高风险节点（血祭坛/赌石摊/残
  // 破赌局）触发的待决事件带此字段（nodeId 节点皮、stakeKind
  // 选注阶段的抵押类型、stakes 三档注额），客户端据此渲染高风
  // 险注记；普通待决事件与旧存档皆缺省。
  gamble: z.object({ nodeId: z.string(), stakeKind: z.string().optional(), stakes: z.array(z.number()).optional() }).optional(),
  // U-425 遗府探秘标记：仅遗府探秘触发的待决事件带此字段
  // （locationId 为遗府所在地点），客户端据此标注「遗府探秘」；
  // 普通待决事件与旧存档皆缺省。
  relic: z.object({ locationId: z.string() }).optional(),
  // U-426：洞府奇遇标记（skinId 为洞府皮）——客户端据此标注
  // 「洞府奇遇」；旧存档待决事件缺省。
  cave: z.object({ skinId: z.string() }).optional(),
  // U-427：非人形态专属事件标记（formId 形态 id、eventId 专
  // 属事件 id）——客户端据此标注「形态际遇」（形态名读角色的
  // formName）；普通待决事件与旧存档皆缺省。
  form: z.object({ formId: z.string(), eventId: z.string() }).optional(),
  // U-428：险地传承争夺标记（locationId 争夺地点、rivalName
  // 争夺者名号）——争夺呈现与胜后抉择两段待决事件同带此字段，
  // 客户端据此标注「传承争夺」；普通待决事件与旧存档皆缺省。
  heritage: z.object({ locationId: z.string(), rivalName: z.string() }).optional(),
  // U-429：奇物现世标记（wonderId 现世奇物 id）——客户端据此
  // 标注「奇物现世」；普通待决事件与旧存档皆缺省。
  wonder: z.object({ wonderId: z.string() }).optional(),
  // U-442：观摩灵宝标记（treasureId 现世灵宝 id）——客户端据
  // 此标注「观摩灵宝」；普通待决事件与旧存档皆缺省。
  spirit: z.object({ treasureId: z.string() }).optional(),
  // U-440：量劫临世标记（ringId 当环 id）——客户端据此标
  // 注「量劫临世」；普通待决事件与旧存档皆缺省。
  calamity: z.object({ ringId: z.string() }).optional(),
  // U-430：猎杀夺宝标记（speciesId 现身遗种 id、locationId
  // 现身地点 id）——客户端据此标注「猎杀夺宝」；普通待决事
  // 件与旧存档皆缺省。
  hunt: z.object({ speciesId: z.string(), locationId: z.string() }).optional(),
  // U-437：借势/虚张声势标记（skinId 呈现的皮 id）——客户端
  // 据此标注「借势虚张」；普通待决事件与旧存档皆缺省。
  bluff: z.object({ skinId: z.string() }).optional(),
  // U-431：跨世旁观大事件标记（legendId 被见证的传说 id）——
  // 客户端据此标注「旁观大事件」；普通待决事件与旧存档皆缺省。
  legend: z.object({ legendId: z.string() }).optional(),
  // U-432：借尸转生凭据标记（tier 凭据档位 corpse 无主尸身 /
  // identity 逝者身份、identityId 二档具名身份 id、一档为空
  // 串）——客户端据此标注「借尸转生」；普通待决事件与旧存
  // 档皆缺省。
  corpse: z.object({ tier: z.string(), identityId: z.string() }).optional(),
  // U-433：寿元回溯标记（kind 恒为 chance）——客户端据此标注
  // 「回溯之机」；普通待决事件与旧存档皆缺省。
  retro: z.object({ kind: z.string() }).optional(),
  // U-434：轮回心态标记（tierId 事件所属心态档、eventId 专
  // 属事件 id）——客户端据此标注「心态际遇」；普通待决事件
  // 与旧存档皆缺省。
  mindset: z.object({ tierId: z.string(), eventId: z.string() }).optional(),
  // U-436：开辟据点标记（locationId 开辟地点、veinName/
  // oasisName 呈现时抽定的据点名对快照）——客户端据此标注
  // 「开辟据点」；普通待决事件与旧存档皆缺省。
  stronghold: z.object({ locationId: z.string(), veinName: z.string(), oasisName: z.string() }).optional(),
  // U-438：百年妖兽之乱标记（kind 为 warning 妖潮预警 /
  // tide 妖兽之乱本体、cycle 为所属百年周期序号）——客户
  // 端据此标注「妖潮预警 / 妖兽之乱」；普通待决事件与旧
  // 存档皆缺省。
  beast: z.object({ kind: z.string(), cycle: z.number() }).optional(),
});
// U-570：结构化判定明细（dice.ts 的 CheckDetail）；旧存档的 lastRoll
// 没有这一段，整段可选，缺失时客户端回退到汇总数字展示。
const checkDetailShape = z.object({
  expression: z.string(),
  // U-572：双掷明细（掷法 + 保留/舍弃的骰值）。U-572 之前的存档明细
  // 没有这三段，整段可选，缺失时客户端按普通 1d150 展示，读入不受影响。
  rollMode: z.enum(["normal", "advantage", "disadvantage"]).optional(),
  keptRolls: z.array(z.number()).optional(),
  droppedRolls: z.array(z.number()).optional(),
  // Q34：所属系统、基础骰面、本次动态上下限与归一化胜势差；Q34
  // 之前的存档明细没有这四段，整段可选。
  system: z.string().optional(),
  diceBase: z.number().optional(),
  diceLo: z.number().optional(),
  diceHi: z.number().optional(),
  scaledMargin: z.number().optional(),
  rolls: z.array(z.number()),
  diceTotal: z.number(),
  attrLabel: z.string(),
  bonusParts: z.array(z.object({ label: z.string(), value: z.number() })),
  bonus: z.number(),
  baseDc: z.number(),
  dc: z.number(),
  total: z.number(),
  margin: z.number(),
  success: z.boolean(),
  grade: z.enum(["success", "failure"]),
  modifierTrace: z.array(z.object({
    name: z.string(), label: z.string(), phase: z.enum(["before", "after"]),
    dcBefore: z.number(), dcAfter: z.number(), dcDelta: z.number(),
    bonusBefore: z.number(), bonusAfter: z.number(), bonusDelta: z.number(),
  })),
  text: z.string(),
});
const lastRollShape = z.object({
  label: z.string(), dice: z.number(), bonus: z.number(), total: z.number(), dc: z.number(),
  success: z.boolean(), text: z.string(),
  detail: checkDetailShape.optional(),
});
const characterShape = z.object({
  name: z.string(), origin: z.string(), rootId: z.string(), rootName: z.string(), artifactId: z.string(), artifactName: z.string(),
  // U-427 本世形态：formId 为存档原始字段（人形恒 "human"）；
  // formName/formDesc/formTiltText 为服务端按配置表 forms.json
  // 现查整形（人形时 formName 为「人形」、其余为空串）——角色
  // 页据此常驻标示本世形态与倾斜。只读展示：形态掷定与倾斜落
  // 定在服务端按同一份配置执行。
  formId: z.string(), formName: z.string(), formDesc: z.string(), formTiltText: z.string(),
  // U-439 本世时代原始字段：eraId 为存档原始值（"" = 平世 /
  // tide = 灵气潮汐 / ruins = 遗迹开启）；下方 era 为服务端
  // 按配置表整形后的展示形状（平世为 null）。
  eraId: z.string(),
  // U-618 本命法宝分级门槛：artifactSealed 为持有法宝但境界未达门槛
  // （封存不可用）；artifactMinRealm/Name 是该宝的门槛（无宝时 0/空串）。
  artifactSealed: z.boolean(), artifactMinRealm: z.number(), artifactMinRealmName: z.string(),
  // U-617：所持法宝的镇魂记忆加成（百分点，无此 fx 时 0）——供轮回
  // 结算面板的记忆预判与服务端 memoryOutcome 同口径相加。
  artifactMemoryPct: z.number(),
  // U-419 仙命：当前生效的仙命（服务端按存档 id 现查配置表整
  // 形——名称/说明/效果文案/通道/数值/获得境界名）；无仙命
  // （炼气未突破、老存档未追溯补发、轮回新世）时为 null。角
  // 色页据此展示「名称 + 效果」。只读展示：结算在服务端按同
  // 一份配置执行。
  immortalFate: z.object({
    id: z.string(), name: z.string(), desc: z.string(), effectText: z.string(),
    channel: z.string(), value: z.number(), realmName: z.string(),
  }).nullable(),
  // U-429 奇物改命：本世已融入的奇物与体质标示（服务端按存
  // 档 wonderId 现查配置表整形——奇物名/体质名/体质变化文
  // 案/修炼加成百分点）；未融入（本世尚未遇、已放弃、老存
  // 档、轮回新世）时为 null。角色页据此常驻展示体质标示。
  // 只读展示：结算在服务端按同一份配置执行。
  wonder: z.object({
    id: z.string(), name: z.string(), constitution: z.string(), fuseText: z.string(),
    cultivateBonusPct: z.number(),
  }).nullable(),
  // U-439 本世时代：服务端按存档 eraId 现查配置表 era-
  // events.json 整形——时代名/来历/效果说明/全局倍率；平
  // 世（没掷中时代事件、老存档不追溯补掷）时为 null。角
  // 色页据此整世常驻展示时代标记。只读展示：结算在服务
  // 端按同一份配置执行。
  era: z.object({
    id: z.string(), name: z.string(), desc: z.string(), effectText: z.string(),
    multiplier: z.number(),
  }).nullable(),
  // U-430 猎杀夺宝：本世已学宝术列表（服务端按存档 huntArts
  // 的遗种 id 现查配置表整形——遗种名/宝术名/说明/效果文案/
  // 通道/数值/宝骨名与行囊持有数）；未学任何宝术（老存档、
  // 轮回新世、尚未猎杀成功）时为空表。角色页据此常驻展示
  // 宝术与宝骨。只读展示：结算在服务端按同一份配置执行。
  huntArts: z.array(z.object({
    speciesId: z.string(), speciesName: z.string(),
    name: z.string(), desc: z.string(), effectText: z.string(),
    channel: z.string(), value: z.number(),
    boneName: z.string(), boneCount: z.number(),
  })),
  lifeNo: z.number(), realmIdx: z.number(), stageIdx: z.number(), cultivation: z.number(), totalCultivation: z.number(),
  hp: z.number(), maxHp: z.number(), mp: z.number(), maxMp: z.number(), stones: z.number(), karma: z.number(),
  age: z.number(), lifespan: z.number(), locationId: z.string(),
  // U-608 细时钟：本世累计月份（年龄由它推导，客户端据此显示「年+月」）。
  totalMonths: z.number(),
  // U-409 年度行动点：服务端按配置表 action-points.json 整形——
  // remaining 当前年份余量、cap 年度上限、year 当前年份序号
  //（自降生起算）、costs 九类动作耗点（客户端据此在按钮上标注
  // 耗点并在点数不足时置灰明示）。只读展示：扣点与刷新在服务
  // 端按同一份配置执行。
  actionPoints: z.object({
    remaining: z.number(), cap: z.number(), year: z.number(),
    costs: z.object({
      cultivate: z.number(), breakthrough: z.number(), explore: z.number(), fight: z.number(),
      craft: z.number(), sectChore: z.number(), social: z.number(), travel: z.number(), rest: z.number(),
    }),
  }),
  might: z.number(), sense: z.number(), fortune: z.number(), body: z.number(),
  // U-416 属性共鸣 / 失衡：服务端按配置表 resonance.json 实时整
  // 形——state 为当前配比状态（resonance 四象共鸣 / balanced 平
  // 稳 / imbalance 灵力失衡）、ratio 为四维最高 / 最低比值（保留
  // 两位小数）、disorderMonthsLeft 为灵力紊乱 debuff 剩余月数
  //（0 = 无紊乱）、cultivateBonusPct / disorderPenaltyPct 为配
  // 置里的修炼加成 / 紊乱惩罚百分点（客户端文案与服务端结算同
  // 一份配置）。只读展示：状态判定与结算在服务端按同一配置执行。
  resonance: z.object({
    state: z.string(), ratio: z.number(), disorderMonthsLeft: z.number(),
    cultivateBonusPct: z.number(), disorderPenaltyPct: z.number(),
  }),
  sealedMemory: z.boolean(), memoryTier: z.number(), dead: z.boolean(), deathCause: z.string().nullable(),
  pendingEvent: pendingEventShape.nullable(), lastRoll: lastRollShape.nullable(),
  // U-381 分叉路线：进行状态（当前层/总层数/本层三节点）；战斗与精英
  // 节点带敌手名、境界名与基准难度（生成时已定、明示给玩家选路）；
  // 无进行中路线与旧存档皆为 null。
  route: z.object({
    layer: z.number(), totalLayers: z.number(),
    nodes: z.array(z.object({
      type: z.string(),
      enemyId: z.string().optional(), enemyName: z.string().optional(),
      enemyTierName: z.string().optional(), enemyDc: z.number().optional(),
    })),
  }).nullable(),
  // U-412 翻格棋盘：进行中棋盘的整形——chapter 为当前境界的诗意
  // 章节名（配置表 grid-explore.json 按境界取），cells 恒 9 格：
  // 已翻格带类型 id / 类型名 / 翻开诗句，覆面格 type/typeName/
  // poem 恒为 null/空串（类型发牌时已定死在存档里，翻开前不下
  // 发、防窥牌）；flippedCount 为已翻数（9 = 本局翻完）。无进
  // 行中棋盘与旧存档皆为 null。
  gridBoard: z.object({
    chapter: z.string(),
    flippedCount: z.number(), totalCells: z.number(),
    cells: z.array(z.object({
      flipped: z.boolean(), type: z.string().nullable(), typeName: z.string(), poem: z.string(),
    })),
  }).nullable(),
  talentIds: z.array(z.string()), talentNames: z.array(z.string()), techniqueId: z.string().nullable(), techniqueName: z.string(),
  legacyPoints: z.number(), jadeLayers: z.number(),
  destinyId: z.string(), destinyName: z.string(), destinyDesc: z.string(),
  sectRankId: z.string(), sectRankName: z.string(), sectContrib: z.number(),
  // U-620：grantName = 晋升到下一位阶时宗门赐宝的法宝名（该位阶
  // 不在赐宝表里时为空串），晋升按钮旁明示，赐宝不再是暗奖。
  sectNext: z.object({ name: z.string(), contribNeed: z.number(), realmNeed: z.number(), grantName: z.string() }).nullable(),
  breakFails: z.number(), recentEvents: z.array(z.string()),
  quickPlan: z.array(z.object({ kind: z.string(), count: z.number() })),
  // U-433：relations 每条另带 retroMark（回溯已揭示的隐藏关
  // 系/敌意标记，未揭示为空串）——标记另存 retroMarks、整形
  // 时按 npcId 现查拼入，relations 本体（kind/bond/note）
  // 一字不动；character 级另有 retro 汇总段（见下方）。
  relations: z.array(z.object({ npcId: z.string(), name: z.string(), kind: z.string(), bond: z.number(), note: z.string(), retroMark: z.string() })),
  // U-433 寿元回溯汇总（服务端按存档与配置表整形）：chances
  // 本世已攒机会数、maxChances 上限、costYears/costMonths
  // 寿元定额、monthsLeft 剩余寿元月数（既有账目）、block-
  // Reason 付不起时的人话原因（付得起为 null，与服务端守
  // 卫同一函数 retroLifespanBlockReason）。社交页据此展示
  // 机会数、置灰并明示。只读展示：结算在服务端按同一份配
  // 置与同一守卫执行。
  retro: z.object({
    // U-435：unlocked 为金手指门闩状态（服务端按存档现算，
    // 与呈现/拦截同一谓词 retroGateOpen）——未解锁时社
    // 交页回溯入口整段不渲染（不可见即不存在，不摆占位）；
    // unlockAgeYears 为配置解锁年龄（第一世十六岁）。
    unlocked: z.boolean(), unlockAgeYears: z.number(),
    chances: z.number(), maxChances: z.number(),
    costYears: z.number(), costMonths: z.number(),
    monthsLeft: z.number(), blockReason: z.string().nullable(),
  }),
  pills: z.object({ heal: z.number(), cult: z.number(), brk: z.number() }),
  caveLevel: z.number(), breakBonus: z.number(),
  // U-482 副职熟练度：craftUses 为四门副职的本世使用次数（存档原
  // 始字段）；craftSkills 为服务端按配置表 craft-skills.json 整形
  // 的熟练度面板——每门的使用次数、熟练度、当前等级与名号、当前
  // 破限产量加成、下一档门槛与名号、四档破限行及解锁状态。只读
  // 展示：熟练度结算在副职行动里由服务端按同一份配置执行。
  craftUses: z.record(z.string(), z.number()),
  craftSkills: z.array(z.object({
    kind: z.string(), label: z.string(), uses: z.number(), proficiency: z.number(),
    level: z.number(), levelName: z.string(), yieldPct: z.number(),
    nextLevelAt: z.number().nullable(), nextLevelName: z.string(),
    breakthroughs: z.array(z.object({ level: z.number(), label: z.string(), desc: z.string(), yieldPct: z.number(), unlocked: z.boolean() })),
  })),
  // U-464 锻造矿石：本世七阶矿石持有数（存档原始字段，键 = 矿石
  // id）；锻造台与坊市矿行的整形在顶层 forge 段。
  ores: z.record(z.string(), z.number()),
  // U-612 功法熟练度；U-626 改层数口径：techProgress 为存档原始
  // 字段（键 = 功法 id，值 = {points 总点数, mastered 精通标记}）；
  // techniqueProgress 为服务端按配置表（techniques.json 的品阶/
  // 总层数 + technique-mastery.json 的每层点数）对当前修习功法
  // 整形的面板——品阶/总点数/当前层/层内点/每层点数/总层数/总
  // 点数（无限层时后两者为 null）/精通标记/基础加成/有效加成
  // （精通后上升一档）。未习功法时 techniqueProgress 为 null。
  // 只读展示：攒点结算在斗法与修炼里由服务端按同一份配置执行。
  techProgress: z.record(z.string(), z.object({ points: z.number(), mastered: z.boolean(), relearned: z.boolean().optional(), relearnImprint: z.number().optional() })),
  techniqueProgress: z.object({
    grade: z.string(),
    // U-627：功法类型（法修 = 引气类 / 体修 = 炼体类）。
    kind: z.string(),
    points: z.number(), layer: z.number(), layerPoints: z.number(),
    pointsPerLayer: z.number(), totalLayers: z.number().nullable(), totalPoints: z.number().nullable(),
    mastered: z.boolean(),
    bonusPct: z.number(), effectiveBonusPct: z.number(), masteryStepPct: z.number(),
    // U-086：本世这门功法是否为图鉴重学（涨幅带加成中）。
    relearned: z.boolean(),
  }).nullable(),
  // U-613 功法页：本世已学功法列表（功法槽只有一门——学到的即
  // 修习中、生效中；另含 techProgress 里留有记录的功法）。每门带
  // 名称/说明/品阶/基础加成/有效加成（精通升档后的实际值）/层
  // 数进度/精通标记/是否生效中，功法页只展示；未学功法不下
  // 发、不混入。
  techniques: z.array(z.object({
    id: z.string(), name: z.string(), desc: z.string(), grade: z.string(),
    // U-627：功法类型（法修 = 引气类 / 体修 = 炼体类），功法页小字标识。
    kind: z.string(),
    bonusPct: z.number(), effectiveBonusPct: z.number(),
    points: z.number(), layer: z.number(), layerPoints: z.number(),
    pointsPerLayer: z.number(), totalLayers: z.number().nullable(), totalPoints: z.number().nullable(),
    mastered: z.boolean(), masteryStepPct: z.number(), active: z.boolean(),
    // U-086：本世这门功法是否为图鉴重学（起始点数已给、涨幅带加成）。
    relearned: z.boolean(),
  })),
});
const talentShape = z.object({ id: z.string(), name: z.string(), tier: z.string(), desc: z.string() });
const birthChoiceShape = z.object({ pool: z.array(z.string()), value: z.string(), random: z.boolean() });
const birthDrawShape = z.object({
  origin: birthChoiceShape, destiny: birthChoiceShape, root: birthChoiceShape,
  talentChoices: z.array(talentShape), chosenTalents: z.array(z.string()),
});
const reincarnationShape = z.object({
  grade: z.string(), legacyEarned: z.number(),
  // #54：传承点结算明细分项（境界点/阶段点/评级加成/法宝加成），
  // 四项之和恒等于 legacyEarned；#54 前的旧结算四项为 0、客户端
  // 据此不显示明细行。
  legacyRealmPoints: z.number(), legacyStagePoints: z.number(),
  legacyGradePoints: z.number(), legacyArtifactBonus: z.number(),
  legacyArtifactName: z.string(),
  pointsEarned: z.number(),
  shardPointsEarned: z.number(), shardsThisLife: z.number(),
  // U-618：法宝候选额外带门槛字段（minRealm/minRealmName/locked/
  // lockReason，仅法宝候选有值）；法宝候选只含本世实际持有的那一
  // 件，本世无宝时数组里没有任何 kind=artifact 的条目。
  keepsakeCandidates: z.array(z.object({
    kind: z.string(), id: z.string(), name: z.string(), desc: z.string(), cost: z.number(),
    minRealm: z.number().optional(), minRealmName: z.string().optional(),
    locked: z.boolean().optional(), lockReason: z.string().optional(),
    // U-626：仅功法候选带品阶标识。
    grade: z.string().optional(),
  })),
  keepsakes: z.array(z.object({ kind: z.string(), id: z.string(), name: z.string(), locationId: z.string() })),
  keptCost: z.number(),
  // U-614：免费带走候选（图鉴曾精通功法，带印记衰减结算后的强
  // 度 t 与按 t 换算的待遇；图鉴无曾精通时为空数组）与已选定的
  // 免费带走功法 id（未选为空串——响应层把存档的 null 收敛成空
  // 串，客户端据此判已选）。已免费带走的那一门已从
  // keepsakeCandidates 里过滤、不再出现在赎回候选里（整形处过
  // 滤，存档候选池不动以便改选时恢复）。
  // U-626：带走待遇的开局起点按层数整形（startPoints 总点数 +
  // startLayer/startLayerPoints 派生层数），并带品阶标识。
  freeTechniqueCandidates: z.array(z.object({
    id: z.string(), name: z.string(), desc: z.string(), grade: z.string(),
    imprint: z.number(), imprintLabel: z.string(),
    startPoints: z.number(), startLayer: z.number(), startLayerPoints: z.number(),
    pointsPerLayer: z.number(), totalLayers: z.number().nullable(),
    gainBonusPct: z.number(),
  })),
  freeTechniqueId: z.string(),
  // U-627：下一世灵根是否为无灵根——为真时引气类功法已从赎回/
  // 免费带走候选下发里过滤（整形处过滤，存档候选池不动，改灵
  // 根后自动恢复），面板据此显示「无灵根，无法引气」说明。
  noRootNext: z.boolean(),
  chosenOrigin: z.string().nullable(),
  memoryKept: z.boolean(), memoryNote: z.string(),
  artifactShattered: z.boolean(),
  // U-432：借尸转生可选项——本次结算持有凭据的快照（tier 档
  // 位；二档带具名身份的 name/origin/bonusStones，一档为空/
  // 0；foundLife/foundLocationName 为凭据来历）与玩家是否已
  // 选定借尸（corpseChosen）。无凭据时 corpseOption 为 null，
  // 客户端整段不显示借尸区（遵 U-613）。
  corpseOption: z.object({
    tier: z.string(), identityId: z.string(), name: z.string(), origin: z.string(),
    bonusStones: z.number(), foundLife: z.number(), foundLocationName: z.string(),
  }).nullable(),
  corpseChosen: z.boolean(),
});
// U-388 委托板：板上张贴的委托（全量下发，atBoard 标记是否身在张
// 贴处——接取与结算都须身在张贴处）与已接委托（进度/是否达成/目
// 标地点）。委托定义、目标文案与奖励文案都由服务端按配置表整形，
// 客户端只展示与发动作。
const commissionOfferShape = z.object({
  id: z.string(), title: z.string(), brief: z.string(),
  issuerName: z.string(), issuerTitle: z.string(),
  boardLocationId: z.string(), boardLocationName: z.string(), atBoard: z.boolean(),
  locationName: z.string(), objectiveText: z.string(), rewardText: z.string(),
});
const commissionActiveShape = z.object({
  id: z.string(), title: z.string(),
  issuerName: z.string(), issuerTitle: z.string(),
  boardLocationId: z.string(), boardLocationName: z.string(), atBoard: z.boolean(),
  locationId: z.string(), locationName: z.string(), atTarget: z.boolean(), objectiveText: z.string(),
  progress: z.number(), need: z.number(), done: z.boolean(), rewardText: z.string(),
});
// U-407 连环任务：可接条目（首阶段目标与全链奖励明示、阶段数按
// 任务图深度计）、进行中条目（当前阶段标题/文案/目标/进度、停在
// 分支点时带 branch 抉择：选项含业力与即时奖励文案及走向的下一
// 阶段名）、本世已完成条目。定义与文案全部由服务端按配置表整
// 形，客户端只展示与发动作（接取/抉择/结算/放弃）。
const questOfferShape = z.object({
  id: z.string(), title: z.string(), brief: z.string(),
  issuerName: z.string(), issuerTitle: z.string(),
  boardLocationId: z.string(), boardLocationName: z.string(), atBoard: z.boolean(),
  stageTotal: z.number(), firstStageTitle: z.string(), firstObjectiveText: z.string(),
  finalRewardText: z.string(),
});
const questBranchShape = z.object({
  prompt: z.string(),
  options: z.array(z.object({
    id: z.string(), label: z.string(), desc: z.string(),
    karmaText: z.string(), rewardText: z.string(), nextStageTitle: z.string(),
  })),
});
const questActiveShape = z.object({
  id: z.string(), title: z.string(),
  issuerName: z.string(), issuerTitle: z.string(),
  boardLocationId: z.string(), boardLocationName: z.string(), atBoard: z.boolean(),
  stageId: z.string(), stageTitle: z.string(), stageText: z.string(),
  stageNumber: z.number(), stageTotal: z.number(),
  objectiveText: z.string(), atTarget: z.boolean(),
  progress: z.number(), need: z.number(), done: z.boolean(),
  stageRewardText: z.string(), finalRewardText: z.string(),
  awaitingBranch: z.boolean(), branch: questBranchShape.nullable(), branchChoice: z.string(),
});
// U-408 单轮目标：候选条目与当前目标条目共用一个形状（标题/念想
// 文案/目标文案/奖励文案）；当前目标另带 progress/need 进度。定
// 义与文案全部由服务端按配置表整形，客户端只展示与发动作（选
// 定/放弃）。无当前目标时 current 为 null、candidates 为本轮候
// 选；有当前目标时 candidates 为空。
const roundGoalItemShape = z.object({
  id: z.string(), title: z.string(), text: z.string(),
  objectiveText: z.string(), rewardText: z.string(),
});
// U-389 限时帖：板上挂帖（带挂帖倒计时 daysLeft = 还能挂几天、
// leftText 为天/月文案、接取时限 limitDays/limitText 与声望四段文
// 案 repText，接帖前代价全明示）与已接限时帖（带截止倒计时
// daysLeft = 还剩几天办妥；done 后倒计时不再约束交帖）。U-610：
// 倒计时按天/月计，时钟走累计月份折算天序。定义、目标/声望文案
// 与倒计时都由服务端按配置表与当前天序整形，客户端只展示与发
// 动作。
const timedOfferShape = z.object({
  id: z.string(), title: z.string(), brief: z.string(),
  issuerName: z.string(), issuerTitle: z.string(),
  boardLocationId: z.string(), boardLocationName: z.string(), atBoard: z.boolean(),
  locationName: z.string(), objectiveText: z.string(), rewardText: z.string(),
  limitDays: z.number(), limitText: z.string(), daysLeft: z.number(), leftText: z.string(), repText: z.string(),
});
const timedActiveShape = z.object({
  id: z.string(), title: z.string(),
  issuerName: z.string(), issuerTitle: z.string(),
  boardLocationId: z.string(), boardLocationName: z.string(), atBoard: z.boolean(),
  locationId: z.string(), locationName: z.string(), atTarget: z.boolean(), objectiveText: z.string(),
  progress: z.number(), need: z.number(), done: z.boolean(), rewardText: z.string(),
  daysLeft: z.number(), leftText: z.string(), repText: z.string(),
});
// U-390 日常委托：今日这一批委托（待办与已办妥分开下发）——来源
// （heaven 天庭朋友圈 / underworld 地府委托）、发布方名义、触发地
// 点与际遇名、奖励文案都由服务端按配置表整形；没有接取动作，客
// 户端只展示（进入地点即触发，待办卡上明示「去此地即触发」）。
const dailyItemShape = z.object({
  id: z.string(), title: z.string(), brief: z.string(),
  source: z.string(), sourceLabel: z.string(), issuer: z.string(),
  locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
  eventTitle: z.string(), objectiveText: z.string(), rewardText: z.string(),
});
// U-391 地点签到：全部签到点下发（地点/档位/标题/签到文案/奖励文
// 案），signed 标记本世是否已签、atLocation 标记是否正站在此地。
// 没有接取动作：到达即由服务端结算（旅行尾巴/读档），客户端只展示。
// U-392 签到图鉴：inCodex 标记该点是否已记入跨世图鉴、revisitText
// 是按档故地重游小奖文案（本世已签后再抵达只发这份小奖）。
const signInItemShape = z.object({
  id: z.string(), title: z.string(), text: z.string(),
  locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
  tier: z.string(), tierLabel: z.string(), rewardText: z.string(), signed: z.boolean(),
  inCodex: z.boolean(), revisitText: z.string(),
});

export const stateResponse = z.object({
  settings: settingsShape,
  // U-625：本局规则是否已锁定（新游戏规则设定页确认后为 true；
  // 客户端据此渲染游戏内规则页只读，设定页仅在未锁定时出现）。
  rulesLocked: z.boolean(),
  character: characterShape.nullable(),
  lives: z.array(z.object({
    lifeNo: z.number(), name: z.string(), realmText: z.string(), age: z.number(), cause: z.string(), grade: z.string(),
    artifactName: z.string(), keepsakes: z.array(z.string()), talents: z.array(z.string()),
  })),
  log: z.array(z.object({ id: z.number(), lifeNo: z.number(), kind: z.string(), text: z.string() })),
  fragments: z.array(z.object({ id: z.number(), lifeNo: z.number(), label: z.string(), detail: z.string() })),
  // U-426：跨世因果清单（前人因果活条目）——对象/缘由/性质/
  // 结下地点/世数照实下发，客户端在因果界面逐条可查；从未结
  // 过时为空数组。
  karmaLedger: z.array(z.object({ id: z.number(), lifeNo: z.number(), subject: z.string(), reason: z.string(), kind: z.string(), locationName: z.string() })),
  // U-431：跨世见证集（旁观大事件的见证记录）——传说名号/
  // 所选见证抉择/见证之世/后世回响句照实下发，客户端在轮回
  // 历史页「见闻录」逐条可查、降生页取最近一条作世界背景
  // 引用；从未见证过时为空数组。
  witnessedLegends: z.array(z.object({ id: z.number(), legendId: z.string(), name: z.string(), choiceLabel: z.string(), witnessLife: z.number(), echoText: z.string() })),
  // U-432：借尸转生凭据——当前持有的凭据照实下发（档位/二
  // 档具名身份快照/取得世数与地点，皆为玩家亲历信息、无保
  // 密项）；角色页据此常驻标示持有凭据，轮回结算的借尸选
  // 项读结算快照（reincarnation.corpseOption）。无凭据时
  // 为 null。
  corpseCredential: z.object({
    tier: z.string(), identityId: z.string(), name: z.string(), origin: z.string(),
    bonusStones: z.number(), foundLife: z.number(), foundLocationName: z.string(),
  }).nullable(),
  // U-434：轮回心态汇总（服务端按当前世数查配置表 mindsets
  // .json 现算——档位 id/名号/语气/档位叙事/已历世数/已解锁
  // 子池规模/下一档名号与解锁世数，最高档时 next 两项为
  // null）；心态不落存档，角色页与轮回历史页据此展示当前心
  // 态与下一档解锁提示，所见即服务端抽取口径。
  mindset: z.object({
    tierId: z.string(), name: z.string(), tone: z.string(), desc: z.string(), lifeCount: z.number(),
    poolSize: z.number(), nextTierName: z.string().nullable(), nextTierLife: z.number().nullable(),
  }),
  // U-422：veiled = 随机埋点遗藏——locationId/locationName 恒为空
  // 串（埋点保密，防客户端从下发数据里读出埋点），玩家只见 clue
  // 模糊线索；非 veiled 遗藏 clue 为空串、地点照旧下发。
  buried: z.array(z.object({ treasureName: z.string(), locationId: z.string(), locationName: z.string(), buriedLife: z.number(), found: z.boolean(), veiled: z.boolean(), clue: z.string() })),
  // U-423 亲手埋宝：未取回的一处亲手埋宝（物品/埋点/第几世所
  // 埋照实下发——地点是玩家自选的、非保密项，与 U-422 的随机
  // 埋点相反）；here = 当前就站在埋宝地，sameLife = 本世亲手
  // 所埋（本世不可自挖），guardianName/guardianDc = 守宝傀儡
  // 与按当前境界+地点档位标定的难度（与结算同值）。无未取回
  // 埋宝时为 null。
  selfBuried: z.object({
    itemKind: z.string(), itemName: z.string(), locationId: z.string(), locationName: z.string(), buriedLife: z.number(),
    here: z.boolean(), sameLife: z.boolean(), guardianName: z.string(), guardianDc: z.number(),
  }).nullable(),
  // U-424 道蕴珠：未寻回的一颗道蕴珠（封存修为量/封存地/第几
  // 世所封照实下发——封存地是玩家自选的、非保密项，与 U-422
  // 的随机埋点相反）；here = 当前就站在封存地，sameLife = 本
  // 世亲手所封（本世不可自取）。无未寻回道蕴珠时为 null。
  daoyunBead: z.object({
    amount: z.number(), locationId: z.string(), locationName: z.string(), sealedLife: z.number(),
    here: z.boolean(), sameLife: z.boolean(),
  }).nullable(),
  // U-424 道蕴珠配置整形（与服务端结算同一份配置）：珠名、上
  // 限比例、按当前角色现算的封印上限（sealCap，无角色时 0）
  // 与封印/寻回双侧成本（行动点/月数，定稿双 0）。
  daoyunConfig: z.object({
    beadName: z.string(), capPct: z.number(), sealCap: z.number(),
    sealActionPoints: z.number(), sealMonths: z.number(),
    retrieveActionPoints: z.number(), retrieveMonths: z.number(),
  }),
  reincarnation: reincarnationShape.nullable(),
  birthDraw: birthDrawShape.nullable(),
  // U-002 轮回点：跨世点数池余额、待降生生效的开局属性分配、数值配置
  // 表（发放档位与价格，客户端展示用，与服务端结算同一份配置）。
  reincarnationPoints: z.number(),
  birthBoost: z.object({ might: z.number(), sense: z.number(), fortune: z.number(), body: z.number() }).nullable(),
  // #60 修复：本世在世期间中途分配的轮回点记录（在世退点的可退
  // 上限，降生生效的 birthBoost 点数不在此列）；旧存档经注册表
  // 补全 0 后恒有值。
  lifeAlloc: z.object({ might: z.number(), sense: z.number(), fortune: z.number(), body: z.number() }),
  // U-021：已购待降生生效的「再战天道」强化项 id 列表。
  birthBoons: z.array(z.string()),
  pointsConfig: z.object({
    grantByGrade: z.object({ S: z.number(), A: z.number(), B: z.number(), C: z.number() }),
    attrCostPerPoint: z.number(), attrCapPerAttr: z.number(), resetCost: z.number(),
    boons: z.array(z.object({
      id: z.string(), name: z.string(), desc: z.string(), cost: z.number(),
      effect: z.object({ hp: z.number().optional(), mp: z.number().optional(), stones: z.number().optional(), lifespanPct: z.number().optional() }),
    })),
    // U-322：主线碎片分档发放表（与服务端结算同一份配置）。
    shardTiers: z.array(z.object({ min: z.number(), points: z.number() })),
  }),
  pools: z.object({
    names: z.array(z.string()), origins: z.array(z.string()),
    destinies: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    talents: z.array(talentShape),
    artifacts: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), minRealm: z.number(), minRealmName: z.string() })),
    treasures: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    sectRanks: z.array(z.object({ id: z.string(), name: z.string(), contribNeed: z.number(), realmNeed: z.number(), stipend: z.number() })),
  }),
  realmNames: z.array(z.string()),
  stageNames: z.array(z.string()),
  threshold: z.number(),
  locations: z.array(z.object({ id: z.string(), name: z.string(), locked: z.boolean(), lockReason: z.string(), decayPct: z.number(), densityWord: z.string(), peril: z.boolean(), relic: z.boolean(), heritage: z.boolean(), hunt: z.boolean(), strongholdSite: z.boolean() })),
  mainline: z.object({
    shards: z.number(), total: z.number(), done: z.boolean(),
    chapters: z.array(z.object({ title: z.string(), text: z.string(), need: z.number(), unlocked: z.boolean() })),
  }),
  enemiesHere: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), tierName: z.string(), dc: z.number() })),
  shop: z.object({ healPrice: z.number(), cultPrice: z.number(), breakPrice: z.number(), sellReady: z.boolean(), caveCost: z.number() }),
  // U-464 锻造法宝：七阶矿石整行下发——品阶/矿名/可锻法宝的门槛境
  // 界名/锻造难度/灵石代价/坊市价（已按境界分档）/持有数/该阶可
  // 锻法宝名（同一法宝池）/不可锻原因（空串 = 可锻）。判定与产出
  // 都在服务端按同一份配置表执行，客户端只展示与发动作。
  // U-619：另下发炼制双门槛的静态要求（炼器等级数/等级名/境界名），
  // 客户端逐阶明示；未达门槛时 blockReason 即门槛缺项文案。
  forge: z.object({
    dropChancePct: z.number(),
    tiers: z.array(z.object({
      tier: z.number(), id: z.string(), name: z.string(), artifactRealmName: z.string(),
      dc: z.number(), stoneCost: z.number(), buyPrice: z.number(), owned: z.number(),
      artifacts: z.array(z.string()), blockReason: z.string(),
      minCraftLevel: z.number(), minCraftLevelName: z.string(), minRealmName: z.string(),
    })),
  }),
  // U-388 委托板：同时可接数、本世已完成数、板上张贴与已接委托。
  commissions: z.object({
    maxActive: z.number(), completedCount: z.number(),
    offered: z.array(commissionOfferShape),
    active: z.array(commissionActiveShape),
  }),
  // U-407 连环任务：同时进行中上限、本世已完成数、可接条目、进行
  // 中条目（带当前阶段与分支抉择）、本世已完成条目。
  quests: z.object({
    maxActive: z.number(), completedCount: z.number(),
    offered: z.array(questOfferShape),
    active: z.array(questActiveShape),
    completed: z.array(z.object({ id: z.string(), title: z.string() })),
  }),
  // U-408 单轮目标：每轮候选数、本世已完成数、当前目标（带进度，
  // 未选时为 null）、本轮候选（有当前目标时为空）。
  roundGoal: z.object({
    candidateCount: z.number(), completedCount: z.number(),
    current: roundGoalItemShape.extend({ progress: z.number(), need: z.number() }).nullable(),
    candidates: z.array(roundGoalItemShape),
  }),
  // U-389 限时帖：同时可接数、本世办妥/失败/过期数、板上挂帖与已接限时帖（均带倒计时）。
  timedEvents: z.object({
    maxActive: z.number(), completedCount: z.number(), failedCount: z.number(), lapsedCount: z.number(),
    offered: z.array(timedOfferShape),
    active: z.array(timedActiveShape),
  }),
  // U-390 日常委托事件池：本批条数、本世已办妥数、本批待办与本批已办妥（U-611 起按月刷新、无接取动作）。
  dailyCommissions: z.object({
    batchSize: z.number(), completedCount: z.number(),
    pending: z.array(dailyItemShape),
    done: z.array(dailyItemShape),
  }),
  // U-391 地点签到：签到点总数、本世已签到数、全部签到点（到达即得、无接取动作）。
  // U-392 签到图鉴：codexCount/codexTotal 是跨世收集进度（已收录签到点数 / 签到点总数）。
  signIns: z.object({
    total: z.number(), signedCount: z.number(),
    codexCount: z.number(), codexTotal: z.number(),
    spots: z.array(signInItemShape),
  }),
  // U-086 知识图鉴（跨世）：已收录功法数 / 曾精通数、印记换算
  // 参数（与服务端结算同一份配置表）、条目列表（只含真实收录
  // 的功法：名称/说明/基础加成/是否曾精通/是否本世修习中/印记
  // 强度与按当前 t 换算的重学待遇）。没有接取动作：收录与加成
  // 由服务端在学会与熟练度结算时执行，客户端只展示。
  knowledgeCodex: z.object({
    count: z.number(), masteredCount: z.number(),
    // U-614：印记换算参数（与服务端结算同一份配置表）：满印记
    // （t=100）与下限（t=0）两端的待遇 + 衰减除数，图鉴页据此写
    // 明规则；每门曾精通功法的当前待遇在条目里按其 t 换算下发。
    // U-626：满印记起始待遇改占比口径（imprintFullStartPct =
    // 总进度的百分比，落盘时按各功法总点数换算成层数）。
    imprintFullStartPct: z.number(), imprintFullGainPct: z.number(),
    imprintFloorGainPct: z.number(), imprintDecayDivisor: z.number(),
    entries: z.array(z.object({
      id: z.string(), name: z.string(), desc: z.string(), bonusPct: z.number(), grade: z.string(),
      // U-627：功法类型（法修 = 引气类 / 体修 = 炼体类），图鉴小字标识。
      kind: z.string(),
      mastered: z.boolean(), current: z.boolean(),
      // U-614：印记强度 t（未精通过的条目无印记、恒按满值下发待
      // 遇口径值 100）、深浅展示名、按当前 t 换算的重学待遇。
      // U-626：重学起点按层数下发（relearnStartPoints 总点数 +
      // relearnStartLayer/relearnStartLayerPoints 派生层数）。
      imprint: z.number(), imprintLabel: z.string(),
      relearnStartPoints: z.number(), relearnStartLayer: z.number(), relearnStartLayerPoints: z.number(),
      pointsPerLayer: z.number(), totalLayers: z.number().nullable(),
      relearnGainBonusPct: z.number(),
    })),
  }),
  // U-393 封印之蛋：收集物总数、已拾数（跨世）、集齐门槛、距下一
  // 条线索还差几枚、全部蛋（埋藏地点/是否已拾/是否正在此地）、已
  // 换得的前世遗藏线索（只含被指地点与线索文案）、线索标出的无
  // 主遗藏所在地点名（未标出时为空串；只给地点，不给宝物名号）。
  // 没有接取动作：探索拾取由服务端结算，客户端只展示。
  sealedEggs: z.object({
    total: z.number(), foundCount: z.number(),
    clueThreshold: z.number(), nextClueIn: z.number(),
    eggs: z.array(z.object({
      id: z.string(), name: z.string(), text: z.string(),
      locationId: z.string(), locationName: z.string(),
      atLocation: z.boolean(), found: z.boolean(),
    })),
    clues: z.array(z.object({
      locationId: z.string(), locationName: z.string(),
      source: z.string(), text: z.string(),
    })),
    revealedLocationName: z.string(),
  }),
  // U-394 探索事件分包/外传：全部事件包（配置表顺序）与本世解锁
  // 状态——lifeNo 为当前世数（无角色时为下一世世数），每包带解锁
  // 世数 minLife、是否已解锁、成员事件数与成员事件名（本篇成员为
  // 未被外传认领的余集，在此展开）。只读展示：解锁在轮回建堆时由
  // 服务端按配置结算，客户端不参与判定。
  eventPacks: z.object({
    lifeNo: z.number(),
    poolTotal: z.number(),
    packs: z.array(z.object({
      id: z.string(), name: z.string(), desc: z.string(),
      minLife: z.number(), unlocked: z.boolean(),
      events: z.array(z.object({ id: z.string(), title: z.string() })),
    })),
  }),
  // U-395 新增事件分批投放：全部投放批次（首发第 1 批在最前，其成
  // 员为未被任何批次认领的余集，在此展开计数、事件名只下发新批
  // 次的）与两个版本数——currentVersion 为配置表当前最新投放版
  // 本，lifeVersion 为本世牌堆落定的投放版本（无角色时为最新版
  // 本，即下一世将落定的值）；inThisLife = 该批是否已随本世牌堆
  // 入世，未入世的批次将于轮回开新世时自动纳入，无需重开存档。
  // 只读展示：投放过滤在建堆/抽牌时由服务端按配置结算，客户端
  // 不参与判定。
  eventReleases: z.object({
    currentVersion: z.number(),
    lifeVersion: z.number(),
    batches: z.array(z.object({
      version: z.number(), name: z.string(), desc: z.string(),
      inThisLife: z.boolean(), eventCount: z.number(),
      events: z.array(z.object({ id: z.string(), title: z.string() })),
    })),
  }),
  // U-396 按地点排布事件掉落：掉落概率与全部掉落行（配置表顺序）
  // ——每行带地点名、品质档与档位标签、残页功法名与说明、已在修
  // 习功法时的折作参悟文案、是否正站在此地。只读展示：掉落在事
  // 件结算时由服务端按配置结算，客户端不参与判定。
  locationDrops: z.object({
    chancePct: z.number(),
    drops: z.array(z.object({
      locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
      tier: z.string(), tierLabel: z.string(),
      techniqueId: z.string(), techniqueName: z.string(), techniqueDesc: z.string(),
      fallbackText: z.string(),
    })),
  }),
  // U-608 细时钟：耗时配置表整形——每月数、八个动作耗时（带中文
  // 名）与逐目的地旅行耗时（带地点名，按地点表顺序）。只读展示：
  // 时间推进在各行动结算时由服务端按同一份配置执行，客户端不
  // 参与判定。
  timeCosts: z.object({
    monthsPerYear: z.number(),
    costs: z.array(z.object({ key: z.string(), label: z.string(), months: z.number() })),
    travel: z.array(z.object({ locationId: z.string(), locationName: z.string(), months: z.number() })),
  }),
  // U-401 秘境探索：三界秘境的固定掉落槽与隐藏 Boss 本世状态——
  // 丹药槽（丹药名/数量/是否已领）、典籍槽（品阶/是否已领）、
  // Boss（名号/出场文案/前置是否已触发/是否已击败）与两概率。
  // 只读展示：触发与结算在探索动作里由服务端按同一份配置执行。
  secretRealms: z.object({
    slotChancePct: z.number(), bossChancePct: z.number(),
    realms: z.array(z.object({
      locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
      pillName: z.string(), pillCount: z.number(), pillClaimed: z.boolean(),
      techGrade: z.string(), techClaimed: z.boolean(),
      bossName: z.string(), bossIntro: z.string(), bossReady: z.boolean(), bossDefeated: z.boolean(),
    })),
  }),
  // U-425 遗府探秘：三处遗府的本世探秘状态——呈现概率、高档胜
  // 势门槛与逐府整形（所在地点/遗府名/前辈名号/传承品阶/珍宝
  // 名/是否身在此地/本世是否已探/探得结果 heritage 传承 /
  // treasure 珍宝 / failed 失败，未探为空串）。只读展示：呈现
  // 与结算在探索动作里由服务端按同一份配置执行。
  relicSites: z.object({
    chancePct: z.number(), highMargin: z.number(),
    sites: z.array(z.object({
      locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
      title: z.string(), predecessor: z.string(),
      techGrade: z.string(), treasureLabel: z.string(),
      probed: z.boolean(), result: z.string(),
    })),
  }),
  // U-428 险地传承争夺：只读展示段——呈现概率、解锁态（U-417
  // 元婴）、本世争夺状态（"" 尚未应战 / contested 已应战待夺 /
  // won 已夺得 / lost 已被夺走）、两份传承的名号与争夺区逐行
  // 整形（争夺地点/地点名/争夺者名号/是否身在此地）。呈现与结
  // 算在探索动作里由服务端按同一份配置执行。
  heritageContest: z.object({
    chancePct: z.number(), unlocked: z.boolean(), state: z.string(),
    techniqueName: z.string(), artifactName: z.string(),
    zones: z.array(z.object({
      locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
      rivalName: z.string(),
    })),
  }),
  // U-430 猎杀夺宝：只读展示段——呈现概率、已学宝术遗种的再
  // 现权重、解锁态（U-417 元婴）与遗种池逐种整形（遗种名/出
  // 没地点名/宝骨名/宝术名与效果/本世是否已学/宝骨持有数）。
  // 呈现与结算在探索动作里由服务端按同一份配置执行。
  huntBeasts: z.object({
    chancePct: z.number(), learnedWeightPct: z.number(), unlocked: z.boolean(),
    species: z.array(z.object({
      id: z.string(), name: z.string(),
      locationIds: z.array(z.string()), locationNames: z.array(z.string()),
      boneName: z.string(), artName: z.string(), effectText: z.string(),
      learned: z.boolean(), boneCount: z.number(),
    })),
  }),
  // U-437 借势/虚张声势：只读展示段——呈现概率、三个皮逐皮
  // 整形（皮 id/皮名/对头名号）与当前宗门声望折成的判定情
  // 境加成（sectBonus，按既有 sectContrib 现算，与呈现副文
  // 案、结算修正链同一口径 bluffSectBonusFor；无角色时为
  // 0）。呈现与结算在探索动作里由服务端按同一份配置执行。
  bluffEncounters: z.object({
    chancePct: z.number(),
    skins: z.array(z.object({
      id: z.string(), name: z.string(), foeName: z.string(),
    })),
    sectBonus: z.number(),
  }),
  // U-438 百年妖兽之乱：状态下发段——跨世世界年与本轮周
  // 期、备战窗口是否开启（窗口外客户端完全不渲染备战
  // 卡）、已备战次数与当前难度修正（beastPrepModifierFor
  // 现算，与备战卡/大灾选项副文案/结算修正链同一数值）、
  // 本轮预警年/大灾年（世界年），以及备战三动作的代价与
  // 大灾结算数值（全出配置表 beast-tide.json，客户端据此
  // 标注按钮代价与置灰原因，服务端按同一份配置执行）。
  beastTide: z.object({
    worldYear: z.number(), cycle: z.number(),
    warnYear: z.number(), tideYear: z.number(),
    inWindow: z.boolean(),
    prepCount: z.number(), prepMax: z.number(), difficultyModifier: z.number(),
    prepDonateStones: z.number(),
    prepDrillMonths: z.number(), prepDrillActionPoints: z.number(),
    prepFortifyStones: z.number(), prepFortifyMonths: z.number(),
    foeName: z.string(),
    successSectGain: z.number(), successStones: z.number(),
    failSectLoss: z.number(), failStonesLoss: z.number(), failHpLoss: z.number(),
    evacuateStonesLoss: z.number(),
  }),
  // U-440 跨轮回量劫链：摘要下发段——当前周期数、本世环
  // 序与环名（服务端按跨世链进度现查配置表 calamity-
  // chain.json 整形）、本世当环结算状态（settledThisLife：
  // "" = 尚未结算 / joined = 已参与 / watched = 已旁
  // 观）、已完成周期数。角色页据此整世常驻展示量劫标
  // 记。只读展示：呈现、结算与推进在服务端按同一份配置
  // 执行；摘要里不带任何内部编号。
  calamityChain: z.object({
    cycle: z.number(), ringIndex: z.number(), ringName: z.string(),
    settledThisLife: z.string(), cyclesCompleted: z.number(),
  }),
  // U-436 开辟据点：只读展示段——呈现概率、据点上限与年度产
  // 出定额、适用地点逐行整形（地点/地点名/是否身在此地），以
  // 及本世已开辟据点清单（所在地点名/灵脉名/绿洲名/展示名/
  // 开辟年份）。呈现、开辟结算与跨年产出在服务端按同一份配
  // 置执行。
  strongholds: z.object({
    chancePct: z.number(), max: z.number(), count: z.number(),
    stonesPerYear: z.number(), orePerYear: z.number(),
    sites: z.array(z.object({
      locationId: z.string(), locationName: z.string(), atLocation: z.boolean(),
    })),
    held: z.array(z.object({
      locationId: z.string(), locationName: z.string(),
      veinName: z.string(), oasisName: z.string(), name: z.string(),
      foundedYear: z.number(),
    })),
  }),
  // U-417 境界解锁：解锁表（content/realm-unlocks.json）逐行整
  // 形——minRealmName 为门槛境界名、unlocked 按角色当前境界现算
  // （无角色时按炼气推导：仅 minRealm 0 的行解锁；本表无 0 行，
  // 故创建页全为未解锁展示）；kind=reserved 为预留档（无实际入
  // 口）。只读展示：受理拦截在服务端按同一份表执行。
  realmUnlocks: z.object({
    entries: z.array(z.object({
      id: z.string(), label: z.string(), desc: z.string(),
      minRealm: z.number(), minRealmName: z.string(),
      kind: z.string(), unlocked: z.boolean(),
    })),
  }),
  // U-418 探索纵深：当前地点的连探步数与纵深档整形——steps 为在
  // 当前地点连续探索的步数（换地点/轮回归零）、tierName 当前档、
  // 两路难度上浮与回报倍率皆查配置表 explore-depth.json 现算；
  // nextTierName/nextTierSteps 为下一档名与还差步数（已达最高档
  // 时 nextTierName 为空串、nextTierSteps 为 0）；tiers 为全档挂
  // 钩表（展示用）。无角色时 steps 0、浅层。只读展示：记账与结
  // 算在服务端按同一份配置执行。
  exploreDepth: z.object({
    steps: z.number(), tierName: z.string(),
    combatDcBonus: z.number(), exploreDcBonus: z.number(), rewardMult: z.number(),
    nextTierName: z.string(), nextTierSteps: z.number(),
    tiers: z.array(z.object({
      name: z.string(), minSteps: z.number(),
      combatDcBonus: z.number(), exploreDcBonus: z.number(), rewardMult: z.number(),
    })),
  }),
  // U-414 禁地夺丹：当前角色的夺丹面板整形——majorNext 为下一步
  // 是否大境界突破（决定入口可用与持丹门槛）；applicable 时给出
  // 对应禁地 Boss（目标境界名/禁地名/名号/出场文案/斗法难度）；
  // pillBlockReason 为持丹门槛的拦截文案（与服务端拦截日志同一
  // 口径，客户端据此在突破按钮与夺丹入口处明示）；无角色时全
  // 为缺省。只读展示：门槛与结算在服务端按同一份配置执行。
  breakthroughBoss: z.object({
    majorNext: z.boolean(), pillCount: z.number(),
    targetRealmName: z.string(), placeName: z.string(),
    bossName: z.string(), bossIntro: z.string(), bossDc: z.number(),
    pillBlockReason: z.string(),
  }),
  // UI-04/UI-15 突破风险预览：服务端按与突破结算同一条参数链
  // （state.ts 的 breakthroughPreviewFor）算好的只读整形——成功率
  // （百分比，一位小数）、生效难度/骰面范围/修正、连败保底进度
  // （已连败次数/本次减免/封顶/再败一次的减免）与失败后果分级
  // （lightPct/severePct 为「若失败」条件下的占比：经脉受损 vs
  // 走火入魔陨落；shieldPct 为护持法宝挡下走火的概率，无护持
  // 时 0；failHpLoss 为普通失败的气血折损，修为折半为文案口径）。
  // 前端只渲染、不另算。无角色/已陨落时为缺省（available false）。
  breakthroughPreview: z.object({
    available: z.boolean(), majorNext: z.boolean(),
    diceLo: z.number(), diceHi: z.number(), bonus: z.number(), dc: z.number(),
    successPct: z.number(),
    pityFails: z.number(), pityReduction: z.number(), pityCap: z.number(), pityNextReduction: z.number(),
    lightPct: z.number(), severePct: z.number(), shieldPct: z.number(),
    failHpLoss: z.number(),
  }),
  // U-415 渡劫仪式：当前角色的渡劫整形——active 为是否正处渡劫
  // 三段之中；phase 为当前段（arrival 雷劫来临 / battle 渡劫战
  // / settle 劫后结算）；化身按存档里的目标境界现查配置表（名
  // 号/来临叙事/斗法难度与服务端结算同一口径）；won 只在
  // settle 段有意义（战已打完、待领受劫果）；无角色/未渡劫时
  // 为缺省。只读展示：推进与结算在服务端（tribulation 动作）。
  tribulation: z.object({
    active: z.boolean(), phase: z.string(), targetRealmName: z.string(),
    avatarName: z.string(), avatarIntro: z.string(), avatarDc: z.number(),
    won: z.boolean(),
  }),
  // U-419 仙命三选一待选：active 为渡劫胜后是否正待选仙命；
  // options 为已抽定的 3 条候选（名称/说明/效果文案/通道/数
  // 值，服务端按存档候选 id 现查配置表整形，与结算同一份配
  // 置）；targetRealmName 为刚踏入的境界名。无待选时 active
  // 为 false、options 为空。只读展示：选定走 chooseImmortal-
  // Fate 动作。
  fateSelection: z.object({
    active: z.boolean(), targetRealmName: z.string(),
    options: z.array(z.object({
      id: z.string(), name: z.string(), desc: z.string(), effectText: z.string(),
      channel: z.string(), value: z.number(),
    })),
  }),
});
type StateResponse = z.infer<typeof stateResponse>;
type CharacterResponse = z.infer<typeof characterShape>;

// U-620：委托奖励文案——原有报酬之外，配置了赠宝的委托（artifact
// -sources.json 的 commissionGrants）再缀一句赠宝注（法宝名与效
// 果、槽已占时的折作值），玩家揭榜前就看得见这件宝，不做暗奖；
// 无赠宝的委托文案与改前逐字一致。
function commissionRewardText(commissionId: string, reward: Effect): string {
  const base = formatEffectGains(reward);
  const grant = commissionGrantFor(commissionId);
  if (!grant) return base;
  const def = artifactById(grant.artifactId);
  const note = `另赠法宝「${def?.name ?? grant.artifactId}」（${def?.desc ?? ""}已有本命法宝时折作${formatEffectGains(grant.occupiedFallback)}）`;
  return base ? `${base}；${note}` : note;
}

// U-626：功法层数进度整形——总点数经配置表分解为当前层/层内点
// （techLayerBreakdown），品阶与总层数/总点数一并下发（无限层
// 时后两者为 null）。techniqueProgress 与 techniques 共用。
function techLayerShape(tech: TechDef, points: number) {
  const b = techLayerBreakdown(tech, points);
  return {
    grade: tech.grade, points: b.points, layer: b.layer, layerPoints: b.layerPoints,
    pointsPerLayer: b.pointsPerLayer, totalLayers: b.totalLayers, totalPoints: b.totalPoints,
  };
}

function toCharacter(c: Character, settings: Settings, retroUnlockedFlag: boolean): CharacterResponse {
  const destiny = destinyById(c.destinyId);
  const rankIdx = SECT_RANKS.findIndex((r) => r.id === c.sectRankId);
  const nextRank = rankIdx >= 0 ? SECT_RANKS[rankIdx + 1] : undefined;
  // U-618：法宝门槛展示字段——封存 = 持有法宝但加成未生效（境界未
  // 达门槛）；门槛名按当前境界体系取，越界时回退经典九境名。
  const artifactDef = artifactById(c.artifactId);
  // U-427：本世形态整形——定义现查配置表（人形/未知 id 时回退
  // 人形文案），角色页常驻标示用。
  const formDef = formById(c.formId);
  return {
    ...c,
    formName: formDef?.name ?? "人形",
    formDesc: formDef?.desc ?? "",
    formTiltText: formDef?.tiltText ?? "",
    // U-409：行动点整形（覆盖 ...c 里的原始 actionPoints 数字字
    // 段）——余量钳到 [0, cap] 展示（存档值由结算维护，此处只防
    // 御异常值），年份与耗点表全部现读存档/配置，与服务端扣点
    // 口径同一份数据。
    actionPoints: {
      remaining: Math.max(0, Math.min(ACTION_POINTS.annualCap, Math.floor(c.actionPoints ?? ACTION_POINTS.annualCap))),
      cap: ACTION_POINTS.annualCap,
      year: c.actionYear ?? 1,
      costs: ACTION_POINTS.costs,
    },
    // U-416：共鸣 / 失衡状态整形——状态与比值由 state.ts 的
    // resonanceStateOf 按当前四维实时计算（不读存档状态字段），
    // 紊乱剩余月数按到期月份与累计月份现算；加成 / 惩罚百分点
    // 直读配置表，与服务端结算同一份数据。
    resonance: {
      state: resonanceStateOf(c).kind,
      ratio: Math.round(resonanceStateOf(c).ratio * 100) / 100,
      disorderMonthsLeft: resonanceDisorderMonthsLeft(c),
      cultivateBonusPct: RESONANCE.resonanceCultivateBonusPct,
      disorderPenaltyPct: RESONANCE.disorderCultivatePenaltyPct,
    },
    artifactSealed: !!artifactDef && !c.artifactBonusApplied,
    artifactMinRealm: artifactDef?.minRealm ?? 0,
    artifactMinRealmName: artifactDef ? (realmsFor(settings)[artifactDef.minRealm]?.name ?? CLASSIC_REALMS[artifactDef.minRealm]?.name ?? "") : "",
    artifactMemoryPct: artifactDef?.fx?.memoryPct ?? 0,
    // U-419：当前仙命整形——存档只存 id + 获得境界序号，名称/
    // 说明/效果/通道/数值现查配置表（覆盖 ...c 里的原始存档
    // 形状）；无仙命为 null。
    immortalFate: (() => {
      const def = immortalFateDefOf(c);
      if (!def || !c.immortalFate) return null;
      return {
        id: def.id, name: def.name, desc: def.desc, effectText: def.effectText,
        channel: def.channel, value: def.value,
        realmName: realmsFor(settings)[c.immortalFate.realmIdx]?.name ?? CLASSIC_REALMS[c.immortalFate.realmIdx]?.name ?? "",
      };
    })(),
    // U-429：奇物体质整形——存档只存 wonderId，名号/体质/
    // 融入文案现查配置表、加成百分点直读配置（与服务端结算
    // 同一份数据）；未融入为 null。
    wonder: (() => {
      const def = wonderDefOf(c);
      if (!def) return null;
      return {
        id: def.id, name: def.name, constitution: def.constitution, fuseText: def.fuseText,
        cultivateBonusPct: WONDERS.cultivateBonusPct,
      };
    })(),
    // U-439：本世时代整形——存档只存 eraId，名号/来历/
    // 效果说明/倍率现查配置表（覆盖 ...c 里的原始 eraId
    // 字段形状）；平世为 null，角色页不显示时代行。
    era: (() => {
      const def = eraDefOf(c);
      if (!def) return null;
      return {
        id: def.id, name: def.name, desc: def.desc, effectText: def.effectText,
        multiplier: ERA_EVENTS.multiplier,
      };
    })(),
    // U-430：已学宝术整形——存档只存遗种 id，宝术名号/效果/
    // 宝骨名现查配置表、宝骨数读既有材料通道 ores（覆盖 ...c
    // 里的原始 id 表）；id 已不在池中时跳过该条（不凭空展示）。
    huntArts: (c.huntArts ?? []).flatMap((id) => {
      const def = huntBeastById(id);
      if (!def) return [];
      return [{
        speciesId: def.id, speciesName: def.name,
        name: def.baoshu.name, desc: def.baoshu.desc, effectText: def.baoshu.effectText,
        channel: def.baoshu.channel, value: def.baoshu.value,
        boneName: def.boneName, boneCount: c.ores?.[def.boneId] ?? 0,
      }];
    }),
    // U-433：关系整形——每条关系按 npcId 拼入已揭示的隐藏标
    // 记（retroMarks 现查；未揭示为空串），关系本体（kind/
    // bond/note）原样带出、回溯从不改动它们；retro 汇总段
    // 按配置与既有寿元账目整形（blockReason 与服务端守卫
    // 同一函数，所见即所拦）。
    relations: c.relations.map((r) => ({ ...r, retroMark: c.retroMarks?.[r.npcId] ?? "" })),
    retro: {
      unlocked: retroGateOpen(retroUnlockedFlag, c),
      unlockAgeYears: RETROCOGNITION.unlockAgeYears,
      chances: Math.max(0, Math.floor(c.retroChances ?? 0)),
      maxChances: RETROCOGNITION.maxChances,
      costYears: RETROCOGNITION.costYears,
      costMonths: RETROCOGNITION.costMonths,
      monthsLeft: lifespanMonthsLeft(c),
      blockReason: retroLifespanBlockReason(c),
    },
    // U-381：路线节点整形——敌手 id 换成可展示的名字/境界/难度。
    route: c.route ? {
      layer: c.route.layer, totalLayers: c.route.totalLayers,
      nodes: c.route.nodes.map((n) => {
        const e = n.enemyId ? ENEMIES.find((x) => x.id === n.enemyId) : undefined;
        // U-418：战斗/精英节点的展示难度含当前纵深档上浮（与
        // chooseRouteNode 结算时传给 resolveFight 的口径一致——
        // 纵深在路线进行中恒定，所见即所结算）。
        const depthDc = e && (n.type === "combat" || n.type === "elite") ? exploreDepthTierFor(exploreDepthStepsOf(c)).combatDcBonus : 0;
        return e
          ? { type: n.type, enemyId: e.id, enemyName: e.name, enemyTierName: realmsFor(settings)[e.tier]?.name ?? "", enemyDc: combatDc(e) + depthDc }
          : { type: n.type };
      }),
    } : null,
    // U-412：翻格棋盘整形——覆面格的类型与诗句不下发（翻开前窥
    // 不得），已翻格全量给出；章节名按当前境界现取配置表。
    gridBoard: c.gridBoard ? {
      chapter: gridChapterFor(c.realmIdx),
      flippedCount: c.gridBoard.cells.filter((x) => x.flipped).length,
      totalCells: c.gridBoard.cells.length,
      cells: c.gridBoard.cells.map((x) => x.flipped
        ? { flipped: true, type: x.type, typeName: GRID_CELL_LABELS[x.type] ?? x.type, poem: x.poem }
        : { flipped: false, type: null, typeName: "", poem: "" }),
    } : null,
    talentNames: c.talentIds.map((id) => talentById(id)?.name ?? id),
    techniqueName: techById(c.techniqueId)?.name ?? "",
    // U-612/U-626：当前修习功法的层数面板整形——总点数与精通标
    // 记读存档字段 techProgress，层数分解/品阶/每层点数读配置
    // 表，有效加成按精通档口径（精通 = 基础 bonusPct + 档步长）
    // 现算，客户端只展示。
    techniqueProgress: (() => {
      const tech = techById(c.techniqueId);
      if (!tech) return null;
      const tp = techProgressOf(c, tech.id);
      return {
        ...techLayerShape(tech, tp.points),
        kind: tech.kind,
        mastered: tp.mastered,
        bonusPct: tech.bonusPct, effectiveBonusPct: techEffectiveBonusPctOf(c, tech),
        masteryStepPct: TECHNIQUE_MASTERY.masteryBonusStepPct,
        relearned: !!tp.relearned,
      };
    })(),
    // U-613：已学功法列表整形——与 techniqueProgress 同源同口径
    // （techProgressOf / techEffectiveBonusPctOf / 配置表），只读
    // 展示、不参与任何结算：生效中（当前修习）的排首位，其余按
    // 品阶由高到低（U-626）、同品阶按功法配置表顺序。
    techniques: TECHNIQUES
      .filter((t) => c.techniqueId === t.id || (c.techProgress ? t.id in c.techProgress : false))
      .map((t) => {
        const tp = techProgressOf(c, t.id);
        return {
          id: t.id, name: t.name, desc: t.desc, kind: t.kind,
          bonusPct: t.bonusPct, effectiveBonusPct: techEffectiveBonusPctOf(c, t),
          ...techLayerShape(t, tp.points),
          mastered: tp.mastered,
          masteryStepPct: TECHNIQUE_MASTERY.masteryBonusStepPct,
          active: c.techniqueId === t.id,
          relearned: !!tp.relearned,
        };
      })
      .sort((a, b) => Number(b.active) - Number(a.active) || techGradeRank(b.grade) - techGradeRank(a.grade)),
    destinyName: destiny?.name ?? "",
    destinyDesc: destiny?.desc ?? "",
    sectRankName: sectRankById(c.sectRankId)?.name ?? "",
    sectNext: nextRank ? { name: nextRank.name, contribNeed: nextRank.contribNeed, realmNeed: nextRank.realmNeed, grantName: artifactById(sectGrantForRank(nextRank.id)?.artifactId ?? "")?.name ?? "" } : null,
    // U-482：熟练度面板整形——四门按配置表顺序逐门算派生量（熟练
    // 度/等级/下一档/破限解锁），客户端只展示不判定。
    craftSkills: CRAFT_KINDS.map((kind) => {
      const uses = Math.max(0, Math.floor(c.craftUses?.[kind] ?? 0));
      const lvl = craftLevelDefFor(uses);
      const next = craftNextLevelDef(uses);
      const def = CRAFT_SKILLS.kinds[kind];
      return {
        kind, label: def.label, uses,
        proficiency: craftProficiencyFor(uses),
        level: lvl.level, levelName: lvl.name,
        yieldPct: craftYieldPctFor(kind, lvl.level),
        nextLevelAt: next ? next.minUses : null,
        nextLevelName: next ? next.name : "",
        breakthroughs: def.breakthroughs.map((b) => ({ level: b.level, label: b.label, desc: b.desc, yieldPct: b.yieldPct, unlocked: lvl.level >= b.level })),
      };
    }),
  };
}
export function toResponse(state: GameState): StateResponse {
  const c = state.character;
  // U-627：下一世灵根预览（与 actions-life 的 nextLifeRootId 同口
  // 径：Q2 锁定优先、否则降生抽选当前值）——结算中且下一世为无
  // 灵根时，引气类功法从赎回/免费带走候选下发里过滤（存档候选
  // 池不动，改选灵根后自动恢复显示）。
  const q2v = state.settings.q2.value;
  const nextRootId = q2v === "waste_root" ? "waste" : q2v === "reborn" ? "heaven" : state.birthDraw?.root.value;
  const noRootNext = !!state.reincarnation && nextRootId === NO_ROOT_ID;
  const wk = weekKeyOf(new Date());
  const counts = c && c.weekKey === wk ? c.groupCounts : {};
  return {
    settings: state.settings,
    rulesLocked: state.rulesLocked,
    character: c ? toCharacter(c, state.settings, state.retroUnlocked) : null,
    lives: state.lives,
    log: state.log.slice(0, 40),
    fragments: state.fragments,
    // U-426：跨世因果清单照实下发（条目皆为玩家可见信息，无保
    // 密项，与 U-422 遗藏埋点的防泄口径不相干）。
    karmaLedger: (state.karmaLedger ?? []).map((k) => ({ id: k.id, lifeNo: k.lifeNo, subject: k.subject, reason: k.reason, kind: k.kind, locationName: k.locationName })),
    // U-431：跨世见证集照实下发（条目皆为玩家可见信息——见证
    // 是玩家亲历的世界背景，无保密项）。
    witnessedLegends: (state.witnessedLegends ?? []).map((w) => ({ id: w.id, legendId: w.legendId, name: w.name, choiceLabel: w.choiceLabel, witnessLife: w.witnessLife, echoText: w.echoText })),
    // U-432：借尸转生凭据照实下发（无凭据为 null）。
    corpseCredential: state.corpseCredential ? { ...state.corpseCredential } : null,
    // U-434：轮回心态汇总——全部现算（state.ts mindsetSummary），不读存档字段。
    mindset: mindsetSummary(state),
    // U-422：随机埋点（veiled）遗藏的埋点不下发——地点 id 与名
    // 都置空，只给按当前线索档位拼装的模糊线索（cacheClueText，
    // 含锁定地点的境界未至明示）；既有遗藏照旧下发地点。
    buried: state.buried.map((b) => b.veiled
      ? { treasureName: b.treasureName, locationId: "", locationName: "", buriedLife: b.buriedLife, found: false, veiled: true, clue: cacheClueText(state, b) }
      : { treasureName: b.treasureName, locationId: b.locationId, locationName: b.locationName, buriedLife: b.buriedLife, found: false, veiled: false, clue: "" }),
    // U-423：亲手埋宝整形——存档本体 + 三个派生呈现量（here /
    // sameLife / 守宝傀儡名与难度，均按当前角色现算；无角色或
    // 无未取回埋宝时为 null）。
    selfBuried: (() => {
      const sb = state.selfBuried;
      if (!sb || !c) return null;
      const g = selfBuriedGuardianInfo(state);
      return {
        itemKind: sb.itemKind, itemName: sb.itemName, locationId: sb.locationId, locationName: sb.locationName, buriedLife: sb.buriedLife,
        here: sb.locationId === c.locationId, sameLife: sb.buriedLife === c.lifeNo,
        guardianName: g?.name ?? "", guardianDc: g?.dc ?? 0,
      };
    })(),
    // U-424：道蕴珠整形——存档本体 + 两个派生呈现量（here /
    // sameLife，按当前角色现算；无角色或无未寻回道蕴珠时为
    // null）。daoyunConfig 为配置表原样 + 按当前修为现算的封
    // 印上限（与 sealDaoyun 的服务端校验同一函数）。
    daoyunBead: (() => {
      const bead = state.daoyunBead;
      if (!bead || !c) return null;
      return {
        amount: bead.amount, locationId: bead.locationId, locationName: bead.locationName, sealedLife: bead.sealedLife,
        here: bead.locationId === c.locationId, sameLife: bead.sealedLife === c.lifeNo,
      };
    })(),
    daoyunConfig: {
      beadName: DAOYUN_BEAD.beadName, capPct: DAOYUN_BEAD.capPct,
      sealCap: c ? daoyunSealCapFor(c.cultivation) : 0,
      sealActionPoints: DAOYUN_BEAD.sealActionPoints, sealMonths: DAOYUN_BEAD.sealMonths,
      retrieveActionPoints: DAOYUN_BEAD.retrieveActionPoints, retrieveMonths: DAOYUN_BEAD.retrieveMonths,
    },
    reincarnation: state.reincarnation ? {
      grade: state.reincarnation.grade,
      legacyEarned: state.reincarnation.legacyEarned,
      legacyRealmPoints: state.reincarnation.legacyRealmPoints ?? 0,
      legacyStagePoints: state.reincarnation.legacyStagePoints ?? 0,
      legacyGradePoints: state.reincarnation.legacyGradePoints ?? 0,
      legacyArtifactBonus: state.reincarnation.legacyArtifactBonus ?? 0,
      legacyArtifactName: state.reincarnation.legacyArtifactName ?? "",
      pointsEarned: state.reincarnation.pointsEarned,
      shardPointsEarned: state.reincarnation.shardPointsEarned ?? 0,
      shardsThisLife: state.reincarnation.shardsThisLife ?? 0,
      // U-614：已免费带走的那一门从赎回候选下发里过滤（存档候选
      // 池不动，改选/取消免费带走后自动恢复显示）；keptCost 仍按
      // 存档候选池全量查价（下方），账目不受过滤影响。
      keepsakeCandidates: state.reincarnation.keepsakeCandidates.filter((k) => !(k.kind === "technique" && state.reincarnation?.freeTechniqueId && k.id === state.reincarnation.freeTechniqueId) && !(noRootNext && k.kind === "technique" && techById(k.id)?.kind === "法修")),
      keepsakes: state.reincarnation.keepsakes.map((k) => ({
        kind: k.kind, id: k.id,
        name: k.kind === "artifact" ? (ARTIFACTS.find((a) => a.id === k.id)?.name ?? k.id) : k.kind === "technique" ? (techById(k.id)?.name ?? k.id) : (treasureById(k.id)?.name ?? k.id),
        locationId: k.locationId ?? "",
      })),
      // U-626：候选开局起点按层数整形；U-626 前生成的旧结算快照
      // 只有 startProf（0–100 口径）时，按该功法总点数等比例换算
      // 回 startPoints 再分解（总点数为 null 的无限层走防护兜底，
      // 见 legacyProfToPoints 同口径——此处直接按占比给点）。
      freeTechniqueCandidates: (state.reincarnation.freeTechniqueCandidates ?? []).filter((f) => !(noRootNext && techById(f.id)?.kind === "法修")).map((f) => {
        const tech = techById(f.id);
        const total = tech ? techTotalPoints(tech) : null;
        const startPoints = typeof f.startPoints === "number" && Number.isFinite(f.startPoints)
          ? f.startPoints
          : typeof f.startProf === "number" && Number.isFinite(f.startProf)
            ? (total !== null ? Math.floor(Math.min(100, Math.max(0, f.startProf)) / 100 * total) : Math.floor(f.startProf))
            : 0;
        const b = tech ? techLayerBreakdown(tech, startPoints) : null;
        return {
          id: f.id, name: f.name, desc: f.desc, grade: tech?.grade ?? "",
          imprint: f.imprint, imprintLabel: imprintLabelFor(f.imprint),
          startPoints, startLayer: b?.layer ?? 1, startLayerPoints: b?.layerPoints ?? 0,
          pointsPerLayer: b?.pointsPerLayer ?? TECHNIQUE_MASTERY.pointsPerLayer,
          totalLayers: b?.totalLayers ?? null,
          gainBonusPct: f.gainBonusPct,
        };
      }),
      freeTechniqueId: state.reincarnation.freeTechniqueId ?? "",
      noRootNext,
      keptCost: state.reincarnation.keepsakes.reduce((sum, k) => sum + (state.reincarnation?.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0),
      chosenOrigin: state.reincarnation.chosenOrigin,
      memoryKept: state.reincarnation.memoryKept,
      memoryNote: state.reincarnation.memoryNote,
      artifactShattered: state.reincarnation.artifactShattered,
      // U-432：借尸选项快照与选定状态照实下发（旧结算经存档
      // 注册表补 null/false，无凭据时面板整段不显示）。
      corpseOption: state.reincarnation.corpseOption ? { ...state.reincarnation.corpseOption } : null,
      corpseChosen: state.reincarnation.corpseChosen ?? false,
    } : null,
    birthDraw: state.birthDraw,
    reincarnationPoints: state.reincarnationPoints,
    birthBoost: state.birthBoost,
    lifeAlloc: state.lifeAlloc ?? { might: 0, sense: 0, fortune: 0, body: 0 },
    birthBoons: state.birthBoons ?? [],
    pointsConfig: REINCARNATION_POINTS,
    pools: {
      names: NAME_POOL, origins: ORIGIN_POOL,
      destinies: DESTINIES.map((d) => ({ id: d.id, name: d.name, desc: d.desc })),
      talents: TALENTS,
      artifacts: ARTIFACTS.map((a) => ({ id: a.id, name: a.name, desc: a.desc, minRealm: a.minRealm, minRealmName: realmsFor(state.settings)[a.minRealm]?.name ?? CLASSIC_REALMS[a.minRealm]?.name ?? "" })),
      treasures: TREASURES.map((t) => ({ id: t.id, name: t.name, desc: t.desc })),
      sectRanks: SECT_RANKS.map((r) => ({ id: r.id, name: r.name, contribNeed: r.contribNeed, realmNeed: r.realmNeed, stipend: r.stipend })),
    },
    realmNames: realmsFor(state.settings).map((r) => r.name),
    stageNames: [...STAGES],
    threshold: c ? threshold(c.realmIdx, c.stageIdx) : 60,
    locations: LOCATIONS.map((l) => {
      const locked = c ? !locUnlocked(c, l) : l.minRealm > 0;
      const gate = l.id === "realm" && c && c.lifeNo >= 2 ? 0 : l.minRealm;
      return {
        id: l.id, name: l.name, locked,
        lockReason: locked ? `需${realmsFor(state.settings)[gate]?.name ?? ""}境${l.id === "realm" ? "（仅第一世）" : ""}` : "",
        decayPct: Math.round(decayMult(counts[l.group] ?? 0) * 100),
        // U-399：事件密度定性词（由配置表 density 分档派生，地图卡小字展示）。
        densityWord: exploreDensityWord(l.id),
        // U-420：高危标记（配置表 peril-zones.json 名单），地图卡
        // 据此明示「高危·有致命际遇」——风险在踏入之前就可见。
        peril: !!perilZoneAt(l.id),
        // U-425：遗府标记（配置表 relic-sites.json 名单），地图
        // 卡据此明示此处有前辈遗府（探没探过、探得如何看
        // relicSites 整形）。
        relic: !!relicSiteAt(l.id),
        // U-428：传承争夺标记（配置表 heritage-contest.json
        // 名单，与 U-420 高危五区对齐），地图卡据此明示此处
        // 有传承争夺（解锁与本世状态看 heritageContest 整
        // 形）。
        heritage: !!heritageZoneAt(l.id),
        // U-430：猎杀出没标记（配置表 hunt-beasts.json 的出
        // 没倾向名单），地图卡据此明示此处有太古遗种出没
        // （解锁与本世所学看 huntBeasts 整形；未解锁时地图
        // 卡整行不渲染，遵 U-613）。
        hunt: huntSpeciesAt(l.id).length > 0,
        // U-436：据点开辟地标记（配置表 strongholds.json 名
        // 单：沉沙古城/北境雪原/万兽山脉），地图卡据此明示此
        // 处可开辟据点（已开辟的据点与产出看 strongholds 整
        // 形）。
        strongholdSite: !!strongholdSiteAt(l.id),
      };
    }),
    mainline: {
      shards: state.mainline.shards, total: MAINLINE_TOTAL_SHARDS, done: state.mainline.done,
      chapters: MAINLINE_CHAPTERS.map((ch) => ({ title: ch.title, text: ch.text, need: ch.need, unlocked: state.mainline.shards >= ch.need })),
    },
    enemiesHere: c ? ENEMIES.filter((e) => e.locations.includes(c.locationId)).map((e) => ({
      id: e.id, name: e.name, desc: e.desc,
      tierName: realmsFor(state.settings)[e.tier]?.name ?? "",
      dc: combatDc(e),
    })) : [],
    shop: {
      healPrice: c ? shopPrice(SHOP.heal.base, c.realmIdx) : SHOP.heal.base,
      cultPrice: c ? shopPrice(SHOP.cult.base, c.realmIdx) : SHOP.cult.base,
      breakPrice: c ? shopPrice(SHOP.brk.base, c.realmIdx) : SHOP.brk.base,
      sellReady: c ? !counts["sellpills"] : false,
      caveCost: c && c.caveLevel < 3 ? caveUpgradeCost(c.caveLevel, c.realmIdx) : 0,
    },
    // U-464 锻造台整形：逐阶算坊市价（Q17 按境界分档）、持有数与
    // 不可锻原因（与 forgeArtifact 的服务端守卫同口径：U-619 双
    // 门槛 / 候选为空 / 缺矿石 / 灵石不足，顺序一致——门槛排最前，
    // 未达门槛时 blockReason 逐项列出缺的门槛）；无角色时价取基准
    // 价、持有 0。
    forge: {
      dropChancePct: FORGE.dropChancePct,
      tiers: FORGE.tiers.map((t) => {
        const owned = c ? oreCountFor(c, t.id) : 0;
        const candidates = forgeCandidatesFor(t);
        const forgeable = c ? candidates.filter((a) => a.id !== c.artifactId) : candidates;
        const gate = c ? forgeGateFor(state, c, t) : null;
        const blockReason = !c ? ""
          : gate && !gate.open ? gate.missing.join("；")
          : forgeable.length === 0 ? `此阶能锻的法宝只有你正持有的那件，无可再锻`
          : owned < 1 ? `缺矿石：没有${t.tier}阶「${t.name}」`
          : c.stones < t.stoneCost ? `灵石不足：需 ${t.stoneCost}，你只有 ${c.stones}`
          : "";
        return {
          tier: t.tier, id: t.id, name: t.name,
          artifactRealmName: realmsFor(state.settings)[t.artifactRealm]?.name ?? CLASSIC_REALMS[t.artifactRealm]?.name ?? "",
          dc: t.dc, stoneCost: t.stoneCost,
          buyPrice: c ? shopPrice(t.buyPrice, c.realmIdx) : t.buyPrice,
          owned,
          artifacts: candidates.map((a) => a.name),
          blockReason,
          minCraftLevel: t.minCraftLevel,
          minCraftLevelName: CRAFT_SKILLS.levels.find((l) => l.level === t.minCraftLevel)?.name ?? "",
          minRealmName: realmsFor(state.settings)[t.minRealm]?.name ?? CLASSIC_REALMS[t.minRealm]?.name ?? "",
        };
      }),
    },
    // U-388 委托板整形：id → 委托人/地点名/目标文案/奖励文案；无角
    // 色（创建页）时为空板。
    commissions: {
      maxActive: COMMISSIONS.maxActive,
      completedCount: c?.commissions?.completedCount ?? 0,
      offered: (c?.commissions?.board ?? []).flatMap((id) => {
        const d = commissionById(id);
        if (!d) return [];
        const issuer = npcById(d.issuerNpc);
        return [{
          id: d.id, title: d.title, brief: d.brief,
          issuerName: issuer?.name ?? "", issuerTitle: issuer?.title ?? "",
          boardLocationId: d.boardLocationId,
          boardLocationName: locById(d.boardLocationId)?.name ?? d.boardLocationId,
          atBoard: !!c && c.locationId === d.boardLocationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          objectiveText: commissionObjectiveText(d),
          rewardText: commissionRewardText(d.id, d.reward),
        }];
      }),
      active: (c?.commissions?.active ?? []).flatMap((a) => {
        const d = commissionById(a.id);
        if (!d) return [];
        const issuer = npcById(d.issuerNpc);
        return [{
          id: d.id, title: d.title,
          issuerName: issuer?.name ?? "", issuerTitle: issuer?.title ?? "",
          boardLocationId: d.boardLocationId,
          boardLocationName: locById(d.boardLocationId)?.name ?? d.boardLocationId,
          atBoard: !!c && c.locationId === d.boardLocationId,
          locationId: d.locationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          atTarget: !!c && c.locationId === d.locationId,
          objectiveText: commissionObjectiveText(d),
          progress: a.progress, need: d.objective.need, done: a.done,
          rewardText: commissionRewardText(d.id, d.reward),
        }];
      }),
    },
    // U-407 连环任务整形：可接列表由定义 + 本世状态派生（quest-
    // Available，与接取动作同一口径）；进行中条目把当前阶段的标
    // 题/文案/目标/进度与分支抉择一并整形（分支选项带业力与即时
    // 奖励文案、走向的下一阶段名）。无角色（创建页）时为空。
    quests: {
      maxActive: QUESTS.maxActive,
      completedCount: c?.quests?.completedCount ?? 0,
      offered: (c && c.quests ? QUESTS.quests.filter((d) => questAvailable(c, d)) : []).map((d) => {
        const issuer = npcById(d.issuerNpc);
        const first = d.stages[0];
        return {
          id: d.id, title: d.title, brief: d.brief,
          issuerName: issuer?.name ?? "", issuerTitle: issuer?.title ?? "",
          boardLocationId: d.boardLocationId,
          boardLocationName: locById(d.boardLocationId)?.name ?? d.boardLocationId,
          atBoard: !!c && c.locationId === d.boardLocationId,
          stageTotal: questStageTotal(d),
          firstStageTitle: first?.title ?? "",
          firstObjectiveText: first ? questObjectiveText(first) : "",
          finalRewardText: questRewardText(d.finalReward),
        };
      }),
      active: (c?.quests?.active ?? []).flatMap((a) => {
        const d = questById(a.id);
        if (!d || !c) return [];
        const issuer = npcById(d.issuerNpc);
        const stage = d.stages.find((s) => s.id === a.stageId);
        if (!stage) return [];
        const branch = a.awaitingBranch && stage.branch ? {
          prompt: stage.branch.prompt,
          options: stage.branch.options.map((op) => ({
            id: op.id, label: op.label, desc: op.desc,
            karmaText: op.karma ? `业力 ${op.karma > 0 ? "+" : ""}${op.karma}` : "",
            rewardText: op.reward ? questRewardText(op.reward) : "",
            nextStageTitle: d.stages.find((s) => s.id === op.next)?.title ?? "",
          })),
        } : null;
        return [{
          id: d.id, title: d.title,
          issuerName: issuer?.name ?? "", issuerTitle: issuer?.title ?? "",
          boardLocationId: d.boardLocationId,
          boardLocationName: locById(d.boardLocationId)?.name ?? d.boardLocationId,
          atBoard: c.locationId === d.boardLocationId,
          stageId: stage.id, stageTitle: stage.title, stageText: stage.text,
          stageNumber: questStageDepth(d, stage.id), stageTotal: questStageTotal(d),
          objectiveText: questObjectiveText(stage),
          atTarget: !!stage.objective.locationId && c.locationId === stage.objective.locationId,
          progress: a.progress, need: stage.objective.need, done: a.done,
          stageRewardText: stage.reward ? questRewardText(stage.reward) : "",
          finalRewardText: questRewardText(d.finalReward),
          awaitingBranch: a.awaitingBranch, branch, branchChoice: a.branchChoice,
        }];
      }),
      completed: (c?.quests?.completedIds ?? []).flatMap((id) => {
        const d = questById(id);
        return d ? [{ id: d.id, title: d.title }] : [];
      }),
    },
    // U-408 单轮目标整形：当前目标由存档 currentId 查定义整形（带
    // 进度 progress/need）；候选只在无当前目标时下发（存档 candida-
    // tes 已由 loadState 补齐，这里只做定义整形与失效过滤）。无角
    // 色（创建页）时 current 为 null、candidates 为空。
    roundGoal: {
      candidateCount: ROUND_GOALS.candidateCount,
      completedCount: c?.roundGoal?.completedCount ?? 0,
      current: (() => {
        const g = c?.roundGoal;
        if (!g || !g.currentId) return null;
        const d = roundGoalById(g.currentId);
        if (!d) return null;
        return {
          id: d.id, title: d.title, text: d.text,
          objectiveText: roundGoalObjectiveText(d),
          rewardText: questRewardText(d.reward),
          progress: g.progress, need: d.objective.need,
        };
      })(),
      candidates: (c?.roundGoal && !c.roundGoal.currentId ? c.roundGoal.candidates : []).flatMap((id) => {
        const d = roundGoalById(id);
        return d ? [{
          id: d.id, title: d.title, text: d.text,
          objectiveText: roundGoalObjectiveText(d),
          rewardText: questRewardText(d.reward),
        }] : [];
      }),
    },
    // U-389 限时帖整形：id → 发布人/地点名/目标文案/奖励文案/声望
    // 四段文案；倒计时按当前天序现算（U-610：挂帖 daysLeft = 挂
    // 满过期的剩余天数、已接 daysLeft = 截止天序的剩余天数，
    // leftText 为天/月文案；到期项已在 loadState 的 settleTimed-
    // Events 里结清，不会出现负数，仍以 0 兜底防陈旧内存状态）。
    // 无角色（创建页）时为空板。
    timedEvents: {
      maxActive: TIMED_EVENTS.maxActive,
      completedCount: c?.timedEvents?.completedCount ?? 0,
      failedCount: c?.timedEvents?.failedCount ?? 0,
      lapsedCount: c?.timedEvents?.lapsedCount ?? 0,
      offered: (c?.timedEvents?.board ?? []).flatMap((p) => {
        const d = timedEventById(p.id);
        if (!d || !c) return [];
        const issuer = npcById(d.issuerNpc);
        const daysLeft = Math.max(0, p.postedDay + d.postDays - timedNowDay(c));
        return [{
          id: d.id, title: d.title, brief: d.brief,
          issuerName: issuer?.name ?? "", issuerTitle: issuer?.title ?? "",
          boardLocationId: d.boardLocationId,
          boardLocationName: locById(d.boardLocationId)?.name ?? d.boardLocationId,
          atBoard: c.locationId === d.boardLocationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          objectiveText: timedObjectiveText(d),
          rewardText: formatEffectGains(d.reward),
          limitDays: d.limitDays, limitText: timedDaysText(d.limitDays),
          daysLeft, leftText: timedDaysText(daysLeft),
          repText: timedRepText(d),
        }];
      }),
      active: (c?.timedEvents?.active ?? []).flatMap((a) => {
        const d = timedEventById(a.id);
        if (!d || !c) return [];
        const issuer = npcById(d.issuerNpc);
        const daysLeft = Math.max(0, a.deadlineDay - timedNowDay(c));
        return [{
          id: d.id, title: d.title,
          issuerName: issuer?.name ?? "", issuerTitle: issuer?.title ?? "",
          boardLocationId: d.boardLocationId,
          boardLocationName: locById(d.boardLocationId)?.name ?? d.boardLocationId,
          atBoard: c.locationId === d.boardLocationId,
          locationId: d.locationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          atTarget: c.locationId === d.locationId,
          objectiveText: timedObjectiveText(d),
          progress: a.progress, need: d.objective.need, done: a.done,
          rewardText: formatEffectGains(d.reward),
          daysLeft, leftText: timedDaysText(daysLeft),
          repText: timedRepText(d),
        }];
      }),
    },
    // U-390 日常委托整形：本批待办/已办妥的 id → 来源/发布方/地点
    // 名/际遇名/目标文案/奖励文案；本批以读档时 ensureDailyBoard
    // 按累计月份刷新为准（U-611：批次已过期未刷新的陈旧内存状态
    // 按空批下发，dailyBatchIsCurrent 与服务端同一口径）。无角色
    // （创建页）时为空批。
    dailyCommissions: {
      batchSize: DAILY_COMMISSIONS.batchSize,
      completedCount: c?.dailyCommissions?.completedCount ?? 0,
      pending: (c && c.dailyCommissions && dailyBatchIsCurrent(c) ? c.dailyCommissions.pending : []).flatMap((id) => {
        const d = dailyCommissionById(id);
        if (!d || !c || c.dailyCommissions.doneIds.includes(id)) return [];
        return [{
          id: d.id, title: d.title, brief: d.brief,
          source: d.source, sourceLabel: d.source === "heaven" ? "🌤️ 天庭朋友圈" : "🌙 地府委托",
          issuer: d.issuer,
          locationId: d.locationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          atLocation: c.locationId === d.locationId,
          eventTitle: EVENTS.find((e) => e.id === d.eventId)?.title ?? d.eventId,
          objectiveText: dailyObjectiveText(d),
          rewardText: formatEffectGains(d.reward),
        }];
      }),
      done: (c && c.dailyCommissions && dailyBatchIsCurrent(c) ? c.dailyCommissions.doneIds : []).flatMap((id) => {
        const d = dailyCommissionById(id);
        if (!d || !c) return [];
        return [{
          id: d.id, title: d.title, brief: d.brief,
          source: d.source, sourceLabel: d.source === "heaven" ? "🌤️ 天庭朋友圈" : "🌙 地府委托",
          issuer: d.issuer,
          locationId: d.locationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          atLocation: c.locationId === d.locationId,
          eventTitle: EVENTS.find((e) => e.id === d.eventId)?.title ?? d.eventId,
          objectiveText: dailyObjectiveText(d),
          rewardText: formatEffectGains(d.reward),
        }];
      }),
    },
    // U-391 地点签到整形：配置表全部签到点 → 地点名/档位标签/奖励
    // 文案（服务端按配置整形），signed 取角色本世已签列表、atLocation
    // 取当前所在地；无角色（创建页）时 signed 全为否。
    // U-392 签到图鉴整形：档位标签改读配置 tiers（与分档结算同一份
    // 配置）、inCodex 取跨世图鉴清单、revisitText 是按档小奖文案、
    // codexCount/codexTotal 是跨世收集进度。
    signIns: {
      total: SIGN_INS.spots.length,
      signedCount: c?.signIns?.count ?? 0,
      codexCount: state.signInCodex?.length ?? 0,
      codexTotal: SIGN_INS.spots.length,
      spots: SIGN_INS.spots.map((s) => ({
        id: s.id, title: s.title, text: s.text,
        locationId: s.locationId,
        locationName: locById(s.locationId)?.name ?? s.locationId,
        atLocation: !!c && c.locationId === s.locationId,
        tier: s.tier,
        tierLabel: SIGN_INS.tiers[s.tier].label,
        rewardText: signInRewardText(s),
        signed: !!c && (c.signIns?.done ?? []).includes(s.id),
        inCodex: (state.signInCodex ?? []).includes(s.id),
        revisitText: signInRevisitText(s),
      })),
    },
    // U-086 知识图鉴整形：存档图鉴（键 = 功法 id）与功法配置表
    // 按配置顺序对齐成条目——只下发真实收录过的功法，未学过的
    // 不出现；current 标记本世正在修习的那一门。U-614：印记强
    // 度与换算待遇逐条现算下发，图鉴页与服务端结算同源。
    knowledgeCodex: (() => {
      const codex = state.knowledgeCodex ?? {};
      const entries = TECHNIQUES
        .filter((t) => t.id in codex)
        .map((t) => {
          // U-614：印记强度与按当前 t 换算的重学待遇逐条下发（未
          // 精通过的条目无印记、按满值口径，见 codexImprintOf）。
          // U-626：条目带品阶，重学起点按该功法总点数换算成层数
          // 下发；条目按品阶由高到低排序（同品阶保持配置顺序）。
          const imprint = codexImprintOf(codex[t.id]);
          const values = imprintValuesFor(imprint, t);
          const b = techLayerBreakdown(t, values.startPoints);
          return {
            id: t.id, name: t.name, desc: t.desc, bonusPct: t.bonusPct, grade: t.grade, kind: t.kind,
            mastered: !!codex[t.id]?.mastered,
            current: !!c && c.techniqueId === t.id,
            imprint, imprintLabel: imprintLabelFor(imprint),
            relearnStartPoints: values.startPoints, relearnStartLayer: b.layer, relearnStartLayerPoints: b.layerPoints,
            pointsPerLayer: b.pointsPerLayer, totalLayers: b.totalLayers,
            relearnGainBonusPct: values.gainBonusPct,
          };
        })
        .sort((a, b) => techGradeRank(b.grade) - techGradeRank(a.grade));
      return {
        count: entries.length,
        masteredCount: entries.filter((e) => e.mastered).length,
        imprintFullStartPct: TECHNIQUE_MASTERY.imprintFullStartPct,
        imprintFullGainPct: TECHNIQUE_MASTERY.imprintFullGainPct,
        imprintFloorGainPct: TECHNIQUE_MASTERY.imprintFloorGainPct,
        imprintDecayDivisor: TECHNIQUE_MASTERY.imprintDecayDivisor,
        entries,
      };
    })(),
    // U-393 封印之蛋整形：配置表全部蛋 → 埋藏地点名/是否已拾（跨
    // 世收集清单）/是否正在此地；nextClueIn 是距下一条线索还差的
    // 枚数（蛋已拾尽时为 0）；clues 只下发被指地点与线索文案；
    // revealedLocationName 只给无主遗藏的所在地点（线索已公开的信
    // 息），不下发宝物 id/名号——宝物要到现场取回时才揭晓。
    sealedEggs: {
      total: SEALED_EGGS.eggs.length,
      foundCount: state.sealedEggs?.totalFound ?? 0,
      clueThreshold: SEALED_EGGS.clueThreshold,
      nextClueIn: (state.sealedEggs?.totalFound ?? 0) >= SEALED_EGGS.eggs.length
        ? 0
        : SEALED_EGGS.clueThreshold - ((state.sealedEggs?.totalFound ?? 0) % SEALED_EGGS.clueThreshold),
      eggs: SEALED_EGGS.eggs.map((e) => ({
        id: e.id, name: e.name, text: e.text,
        locationId: e.locationId,
        locationName: locById(e.locationId)?.name ?? e.locationId,
        atLocation: !!c && c.locationId === e.locationId,
        found: (state.sealedEggs?.found ?? []).includes(e.id),
      })),
      clues: (state.sealedEggs?.clues ?? []).map((cl) => ({
        locationId: cl.locationId, locationName: cl.locationName,
        source: cl.source, text: cl.text,
      })),
      revealedLocationName: state.sealedEggs?.revealed?.locationName ?? "",
    },
    // U-394 外传分包整形：按配置表顺序下发全部包；成员事件名由事
    // 件池现查（本篇包成员 = 未被任何外传包认领的事件）；unlocked
    // 按本世世数与包 minLife 现算，与建堆过滤同一口径。
    eventPacks: {
      lifeNo: c?.lifeNo ?? state.lives.length + 1,
      // 本世事件池总数 = 已解锁分包且已随本世牌堆版本入世的事件合
      // 计，与本世牌堆建堆张数一致（U-394 分包过滤 ∧ U-395 投放
      // 过滤，牌堆成员即本池事件按权重洗序）。
      poolTotal: EVENTS.filter((e) => eventPackOf(e.id).minLife <= (c?.lifeNo ?? state.lives.length + 1) && eventReleaseVersion(e.id) <= (c?.deckVersion ?? CURRENT_EVENT_VERSION)).length,
      packs: EVENT_PACKS.packs.map((p) => ({
        id: p.id, name: p.name, desc: p.desc,
        minLife: p.minLife,
        unlocked: p.minLife <= (c?.lifeNo ?? state.lives.length + 1),
        events: EVENTS.filter((e) => eventPackOf(e.id).id === p.id).map((e) => ({ id: e.id, title: e.title })),
      })),
    },
    // U-395 投放批次整形：首发第 1 批（余集）置于最前，其后按版本
    // 升序排配置批次；inThisLife 按本世牌堆版本现算，与建堆过滤同
    // 一口径。首发批只下发计数（80 桩事件名已在 eventPacks 段全量
    // 展开，不重复下发），新批次下发成员事件名。
    eventReleases: {
      currentVersion: CURRENT_EVENT_VERSION,
      lifeVersion: c?.deckVersion ?? CURRENT_EVENT_VERSION,
      batches: [
        {
          version: 1, name: "首发批", desc: "游戏首发时便在池中的探索事件，自第一批起投放。",
          inThisLife: true,
          eventCount: EVENTS.filter((e) => eventReleaseVersion(e.id) === 1).length,
          events: [],
        },
        ...[...EVENT_RELEASES.batches].sort((a, b) => a.version - b.version).map((b) => ({
          version: b.version, name: b.name, desc: b.desc,
          inThisLife: b.version <= (c?.deckVersion ?? CURRENT_EVENT_VERSION),
          eventCount: b.eventIds.length,
          events: b.eventIds.map((id) => ({ id, title: EVENTS.find((e) => e.id === id)?.title ?? id })),
        })),
      ],
    },
    // U-396 掉落表整形：按配置表顺序下发全部掉落行；地点名/功法
    // 名由内容池现查，折作参悟文案按所在档位 fallback 现算，与服
    // 务端结算同一份配置。
    locationDrops: {
      chancePct: LOCATION_DROPS.chancePct,
      drops: LOCATION_DROPS.drops.map((d) => {
        const tech = techById(d.techniqueId);
        const td = dropTierDef(d.tier);
        return {
          locationId: d.locationId,
          locationName: locById(d.locationId)?.name ?? d.locationId,
          atLocation: !!c && c.locationId === d.locationId,
          tier: d.tier, tierLabel: td.label,
          techniqueId: d.techniqueId,
          techniqueName: tech?.name ?? d.techniqueId,
          techniqueDesc: tech?.desc ?? "",
          fallbackText: formatEffectGains(td.fallback),
        };
      }),
    },
    // U-608 细时钟整形：动作耗时按固定展示顺序下发（键 → 中文名在
    // 此一处映射），旅行耗时按地点表顺序；数值全部现读配置表，与
    // 服务端推进口径同一份配置。
    timeCosts: {
      monthsPerYear: TIME_COSTS.monthsPerYear,
      costs: ([
        ["cultivate", "修炼"], ["breakthrough", "突破"], ["explore", "探索"], ["rest", "休整"],
        ["fight", "斗法"], ["craft", "副职"], ["sectChore", "宗门差事"], ["social", "社交"],
      ] as [TimeCostKey, string][]).map(([key, label]) => ({ key, label, months: timeCostMonths(key) })),
      travel: LOCATIONS.map((l) => ({
        locationId: l.id,
        locationName: l.name,
        months: travelMonthsTo(l.id),
      })),
    },
    // U-401 秘境整形：配置表三界逐界下发，槽位状态取角色本世记
    // 录（无角色时全为未领/未触发）；丹药名现查商店表，与服务端
    // 发放同一份配置。
    secretRealms: {
      slotChancePct: SECRET_REALMS.slotChancePct,
      bossChancePct: SECRET_REALMS.bossChancePct,
      realms: SECRET_REALMS.realms.map((r) => {
        const st = c?.secretRealms?.[r.locationId];
        return {
          locationId: r.locationId,
          locationName: locById(r.locationId)?.name ?? r.locationId,
          atLocation: !!c && c.locationId === r.locationId,
          pillName: SHOP[r.pillId].name, pillCount: r.pillCount, pillClaimed: !!st?.pillClaimed,
          techGrade: r.techGrade, techClaimed: !!st?.techClaimed,
          bossName: r.boss.name, bossIntro: r.boss.intro, bossReady: !!st?.bossReady, bossDefeated: !!st?.bossDefeated,
        };
      }),
    },
    // U-425 遗府整形：配置表三府逐府下发，探秘状态取角色本世
    // 记录（无角色时全为未探）；珍宝名由配置现算，与服务端发
    // 放同一份配置。
    relicSites: {
      chancePct: RELIC_SITES.chancePct,
      highMargin: RELIC_SITES.highMargin,
      sites: RELIC_SITES.sites.map((s) => {
        const st = c?.relicSites?.[s.locationId];
        return {
          locationId: s.locationId,
          locationName: locById(s.locationId)?.name ?? s.locationId,
          atLocation: !!c && c.locationId === s.locationId,
          title: s.title, predecessor: s.predecessor,
          techGrade: s.techGrade, treasureLabel: relicTreasureLabel(s),
          probed: !!st?.probed, result: st?.result ?? "",
        };
      }),
    },
    // U-428 险地传承争夺整形：配置表逐区下发（争夺者名号随区
    // 固定），解锁态按 U-417 表现算（realmEntryUnlocked 与服务
    // 端拦截同一口径），本世状态读角色 heritageState（无角色
    // 时按尚未应战下发）；两份传承名号由配置现查，与服务端发
    // 放同一份配置。
    heritageContest: {
      chancePct: HERITAGE_CONTEST.chancePct,
      unlocked: realmEntryUnlocked(c?.realmIdx ?? 0, "peril_heritage"),
      state: c?.heritageState ?? "",
      techniqueName: techById(HERITAGE_CONTEST.techniqueId)?.name ?? "",
      artifactName: artifactById(HERITAGE_CONTEST.artifactId)?.name ?? "",
      zones: HERITAGE_CONTEST.zones.map((zn) => ({
        locationId: zn.locationId,
        locationName: locById(zn.locationId)?.name ?? zn.locationId,
        atLocation: !!c && c.locationId === zn.locationId,
        rivalName: zn.rivalName,
      })),
    },
    // U-430 猎杀夺宝整形：遗种池逐种下发（出没地点名随配置现
    // 查），解锁态按 U-417 表现算（realmEntryUnlocked 与服务
    // 端拦截同一口径），本世所学读角色 huntArts、宝骨数读既
    // 有材料通道 ores（无角色时按未学/零骨下发）；宝术名号与
    // 效果由配置现查，与服务端结算同一份配置。
    huntBeasts: {
      chancePct: HUNT_BEASTS.chancePct,
      learnedWeightPct: HUNT_BEASTS.learnedWeightPct,
      unlocked: realmEntryUnlocked(c?.realmIdx ?? 0, "hunt_treasure"),
      species: HUNT_BEASTS.species.map((s) => ({
        id: s.id, name: s.name,
        locationIds: s.locationIds,
        locationNames: s.locationIds.map((id) => locById(id)?.name ?? id),
        boneName: s.boneName, artName: s.baoshu.name, effectText: s.baoshu.effectText,
        learned: !!c && (c.huntArts ?? []).includes(s.id),
        boneCount: c?.ores?.[s.boneId] ?? 0,
      })),
    },
    // U-437 借势/虚张声势整形：配置表逐皮下发（皮名与对头名
    // 号随配置固定），sectBonus 按角色当前宗门声望（既有
    // sectContrib 字段）现算——与借势选项副文案、结算判定
    // 修正链同一数值（bluffSectBonusFor）；无角色时为 0。
    bluffEncounters: {
      chancePct: BLUFF_ENCOUNTERS.chancePct,
      skins: BLUFF_ENCOUNTERS.skins.map((s) => ({
        id: s.id, name: s.name, foeName: s.foeName,
      })),
      sectBonus: c ? bluffSectBonusFor(c.sectContrib) : 0,
    },
    // U-438 百年妖兽之乱整形：世界年/周期/年表按跨世世界
    // 历现算（worldYearOf），窗口与修正读跨世推演状态
    //（beastPrepWindowOpen / beastPrepModifierFor），代价
    // 与结算数值直读配置——与备战动作、大灾呈现/结算同
    // 一份数据，玩家所见即结算所用。待处置周期 = 已处置
    // 周期 + 1，预警年/大灾年按该周期换算（大灾已处置后
    // 指向下一周期）。
    beastTide: (() => {
      const bt = state.beastTide;
      const wy = worldYearOf(state);
      const pendingCycle = (bt?.handledCycle ?? 0) + 1;
      return {
        worldYear: wy, cycle: pendingCycle,
        warnYear: beastWarnYearOf(pendingCycle), tideYear: beastTideYearOf(pendingCycle),
        inWindow: beastPrepWindowOpen(state),
        prepCount: bt?.prepCount ?? 0, prepMax: BEAST_TIDE.prepMax,
        difficultyModifier: beastPrepModifierFor(bt?.prepCount ?? 0),
        prepDonateStones: BEAST_TIDE.prepDonateStones,
        prepDrillMonths: BEAST_TIDE.prepDrillMonths,
        prepDrillActionPoints: ACTION_POINTS.costs[BEAST_TIDE.prepDrillActionPointKey as keyof typeof ACTION_POINTS.costs] ?? 0,
        prepFortifyStones: BEAST_TIDE.prepFortifyStones, prepFortifyMonths: BEAST_TIDE.prepFortifyMonths,
        foeName: BEAST_TIDE.foeName,
        successSectGain: BEAST_TIDE.successSectGain, successStones: BEAST_TIDE.successStones,
        failSectLoss: BEAST_TIDE.failSectLoss, failStonesLoss: BEAST_TIDE.failStonesLoss, failHpLoss: BEAST_TIDE.failHpLoss,
        evacuateStonesLoss: BEAST_TIDE.evacuateStonesLoss,
      };
    })(),
    // U-440 量劫链摘要整形：链状态经 calamityChainOf 归一
    // 读取（与服务端呈现/结算/推进同一口径），环名按环序
    // 现查配置表；无角色（尚未降生）时同样下发当前链进度
    //（新档为第 1 周期第 1 环）。
    calamityChain: (() => {
      const chain = calamityChainOf(state);
      return {
        cycle: chain.cycle, ringIndex: chain.ringIndex,
        ringName: calamityRingAt(chain.ringIndex).name,
        settledThisLife: chain.settled, cyclesCompleted: chain.cyclesCompleted,
      };
    })(),
    // U-436 开辟据点整形：配置表适用地点逐地地下发，本世已开
    // 辟据点读角色 strongholds（无角色/未开辟时为空表）；产出
    // 定额直读配置，与服务端跨年结算同一份数据。
    strongholds: {
      chancePct: STRONGHOLDS.chancePct,
      max: STRONGHOLDS.maxStrongholds,
      count: c?.strongholds?.length ?? 0,
      stonesPerYear: STRONGHOLDS.stonesPerYear,
      orePerYear: STRONGHOLDS.orePerYear,
      sites: STRONGHOLDS.sites.map((s) => ({
        locationId: s.locationId,
        locationName: locById(s.locationId)?.name ?? s.locationId,
        atLocation: !!c && c.locationId === s.locationId,
      })),
      held: (c?.strongholds ?? []).map((s) => ({
        locationId: s.locationId,
        locationName: s.locationName,
        veinName: s.veinName, oasisName: s.oasisName,
        name: `${s.veinName} · ${s.oasisName}`,
        foundedYear: s.foundedYear,
      })),
    },
    // U-417 境界解锁整形：解锁状态按当前境界现算（realmEntry-
    // Unlocked 与服务端拦截同一口径），不读存档字段；无角色时
    // 按境界序号 0 推导。
    realmUnlocks: {
      entries: REALM_UNLOCKS.entries.map((e) => ({
        id: e.id, label: e.label, desc: e.desc,
        minRealm: e.minRealm,
        minRealmName: realmsFor(state.settings)[e.minRealm]?.name ?? CLASSIC_REALMS[e.minRealm]?.name ?? "",
        kind: e.kind,
        unlocked: realmEntryUnlocked(c?.realmIdx ?? 0, e.id),
      })),
    },
    // U-418 探索纵深整形：步数取角色在当前地点的连探计数（计数
    // 地点与当前地点不一致时按 0，见 exploreDepthStepsOf），档位
    // 与下一档皆由配置表派生，不读冗余存档字段。
    exploreDepth: (() => {
      const steps = c ? exploreDepthStepsOf(c) : 0;
      const tier = exploreDepthTierFor(steps);
      const next = exploreDepthNextTier(steps);
      return {
        steps,
        tierName: tier.name,
        combatDcBonus: tier.combatDcBonus,
        exploreDcBonus: tier.exploreDcBonus,
        rewardMult: tier.rewardMult,
        nextTierName: next?.name ?? "",
        nextTierSteps: next ? next.minSteps - steps : 0,
        tiers: EXPLORE_DEPTH.tiers.map((t) => ({
          name: t.name, minSteps: t.minSteps,
          combatDcBonus: t.combatDcBonus, exploreDcBonus: t.exploreDcBonus, rewardMult: t.rewardMult,
        })),
      };
    })(),
    // U-414 禁地夺丹整形：Boss 按角色当前境界现查配置表（目标境
    // 界 = 当前境界 +1），难度走 combatDc 与服务端结算同一口径；
    // 门槛文案与服务端 breakthroughPillBlockReason 同一函数。
    breakthroughBoss: (() => {
      const empty = { majorNext: false, pillCount: 0, targetRealmName: "", placeName: "", bossName: "", bossIntro: "", bossDc: 0, pillBlockReason: "" };
      if (!c || c.dead) return empty;
      const majorNext = isMajorBreakthroughNext(c, state.settings);
      const def = majorNext ? breakthroughBossFor(c.realmIdx + 1) : undefined;
      return {
        majorNext,
        pillCount: c.pills.brk,
        targetRealmName: def ? (realmsFor(state.settings)[def.targetRealm]?.name ?? "") : "",
        placeName: def?.placeName ?? "",
        bossName: def?.name ?? "",
        bossIntro: def?.intro ?? "",
        bossDc: def ? combatDc(breakthroughBossEnemy(def)) : 0,
        pillBlockReason: breakthroughPillBlockReason(state) ?? "",
      };
    })(),
    // UI-04/UI-15 突破风险预览整形：与突破结算同一参数链现算
    // （state.ts 的 breakthroughPreviewFor，只读不掷骰）。
    breakthroughPreview: (() => {
      const empty = { available: false, majorNext: false, diceLo: 0, diceHi: 0, bonus: 0, dc: 0, successPct: 0, pityFails: 0, pityReduction: 0, pityCap: 0, pityNextReduction: 0, lightPct: 0, severePct: 0, shieldPct: 0, failHpLoss: 0 };
      if (!c || c.dead) return empty;
      return { available: true, ...breakthroughPreviewFor(state, c) };
    })(),
    // U-415 渡劫仪式整形：化身按存档目标境界现查配置表，难度走
    // combatDc 与服务端渡劫战结算同一口径。
    tribulation: (() => {
      const empty = { active: false, phase: "", targetRealmName: "", avatarName: "", avatarIntro: "", avatarDc: 0, won: false };
      if (!c || c.dead || !c.tribulation) return empty;
      const trib = c.tribulation;
      const def = tribulationFor(trib.targetRealmIdx);
      return {
        active: true,
        phase: trib.phase,
        targetRealmName: realmsFor(state.settings)[trib.targetRealmIdx]?.name ?? "",
        avatarName: def?.name ?? "",
        avatarIntro: def?.intro ?? "",
        avatarDc: def ? combatDc(tribulationEnemy(def)) : 0,
        won: trib.won,
      };
    })(),
    // U-419 仙命三选一待选整形：候选按存档里的候选 id 现查配置
    // 表（顺序即抽定时顺序）；无待选时为缺省。
    fateSelection: (() => {
      const empty = { active: false, targetRealmName: "", options: [] as { id: string; name: string; desc: string; effectText: string; channel: string; value: number }[] };
      if (!c || c.dead || !c.pendingImmortalFate) return empty;
      const pending = c.pendingImmortalFate;
      return {
        active: true,
        targetRealmName: realmsFor(state.settings)[pending.targetRealmIdx]?.name ?? "",
        options: pending.options
          .map((id) => immortalFateById(id))
          .filter((f): f is NonNullable<typeof f> => !!f)
          .map((f) => ({ id: f.id, name: f.name, desc: f.desc, effectText: f.effectText, channel: f.channel, value: f.value })),
      };
    })(),
  };
}

export type { StateResponse, CharacterResponse };
