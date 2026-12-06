// 轮回修仙跑团 — 响应形状：zod schema 与内部状态 → 对外响应的整形。
// 从 actions.ts 原样拆分，字段与整形规则未动。

import { z } from "@hatch/space-sdk";
import {
ACTION_POINTS, ARTIFACTS, CLASSIC_REALMS, COMMISSIONS, CRAFT_KINDS, CRAFT_SKILLS, CURRENT_EVENT_VERSION, DAILY_COMMISSIONS, DESTINIES, ENEMIES, EVENT_PACKS, EVENT_RELEASES, EXPLORE_DEPTH, FORGE, FORGE_UNLOCKS, LOCATION_DROPS, LOCATIONS, MAINLINE_BREAKTHROUGH_MEMORIES, MAINLINE_CHAPTERS, MAINLINE_RIDDLE_REVEALS, MAINLINE_REWRITE_CHAPTERS, MAINLINE_TOTAL_SHARDS, NAME_POOL, NO_ROOT_ID, ORIGIN_POOL, QUESTS, REINCARNATION_POINTS, ROOTS, ROOT_TIERS, ROUND_GOALS, SEALED_EGGS, SECRET_REALMS, SECT_RANKS, SHOP, SIGN_INS, STAGES, TALENTS, TECHNIQUES, TECHNIQUE_MASTERY, TIME_COSTS, TREASURES, TIMED_EVENTS, regretTodoRewardFor,
AFFECTION, affectionAxisOf, affectionAxisTierFor, affectionTierFor, SOCIAL_LIFE, SOCIAL_ROUTES, SOCIAL_BONDS, SOCIAL_LEGACY, SOCIAL_DYNAMICS, SOCIAL_CIRCLE, topicsForNpc, circleTaskById, groupForNpc, standingTierFor, residentFor, lightLineFor, funeralKarmaFor, coparamCultPctFor, bondLineLevelFor, bondTierFor, companionUnlockedIds, deathBeatTierFor, giftShopDiscountPct, keyFigureFor, storylineFor, partnerGearBonusFor, npcTraitDefOf, GRID_CELL_LABELS, LIFE_SUMMARY, MEMORY_GUIDE, MERIT, REALM_UNLOCKS, RESONANCE, DAOYUN_BEAD, ERA_EVENTS, HERITAGE_CONTEST, HUNT_BEASTS, RELIC_SITES, RETROCOGNITION, STRONGHOLDS, WONDERS, BLUFF_ENCOUNTERS, bluffSectBonusFor, BEAST_TIDE, calamityRingAt, beastPrepModifierFor, beastTideYearOf, beastWarnYearOf, artifactById, birthPackById, breakthroughBossFor, caveUpgradeCost, chestRarityLabelFor, combatDc, commissionById, commissionGrantFor, craftLevelDefFor, craftNextLevelDef, craftYieldPctFor, dailyCommissionById, daoyunSealCapFor, destinyById, dropTierDef, eventPackOf, eventReleaseVersion, exploreDensityWord, exploreDepthNextTier, exploreDepthTierFor, forgeCandidatesFor, formById, gridChapterFor, heritageZoneAt, huntBeastById, huntSpeciesAt, immortalFateById, imprintValuesFor, locById, meritFateById, npcById, perilZoneAt, questById, realmEntryUnlocked, relicSiteAt, relicTreasureLabel, remnantStageFor, roundGoalById, sectGrantForRank, sectRankById, SECT_ADMISSION, SECT_ARCHIVE, SECT_ESTATE, SECT_SCHOOLS, BIRTH_SECTS, birthBuildFor, birthSectById, schoolById, teachContribFor, teachMinRealmFor, discipleAptitudeById, discipleDirectionById, discipleRealmIdxFor, treasureSiteById, groundBuildingById, rankMonthlyStonesFor, enemyById, admissionForRoot, enemyIntelById, shopPrice, strongholdSiteAt, talentById, techById, techGradeRank, techLayerBreakdown, techTotalPoints, timeCostMonths, timedEventById, travelMonthsTo, treasureById, tribulationFor, REINCARNATION_EXTRAS, goldenFingerById, REBIRTH_PATHS, deathUnlockById, jadeBudgetFor, jadeLoadoutCost, tianjiNextTier, tianjiTierFor,
LEGACY_PATHS, originPoolFor, lifeCultCapFor, devourTierForPoints, devourNextTierPoints,
SPIRIT_ECONOMY, cashPillQualityMult, pillVaultPoints, supplyPointAt, tradeBuyQuote, tradeSellQuote,
SECT_WORLD, SECT_EXPANSION, sectFactionById, factionTierOf, powerTierOf,
CROSS_LIFE, companionSpeciesById, tradePathById,
EXPEDITION, raceById, worldRuleById, DEEP_PATHS, TURN_COMBAT,
FINALE, campLevelDef, challengeGoalById, tiandaoModifierById,
CRAFT_LINKS,
HERB_GARDEN, herbById, herbSellQuote, familyTaskById, ECONOMY_ASSETS, farmLevelDef, shopLevelDef, CAVE_REALM, caveVeinTierDef, caveSpaceLevelDef, caveVeinCapTier, caveConvertItems, TRADE_BANK, tradeTradableItems, MARKET_HALL, hallLevelDef, hallStallsFor, exchangeRatePctFor, SUB_CURRENCIES, godTierDef, CRAFT_POSTS, mortalJobById, OFFICIAL_DUTIES, officialPostById, TASK_HALL, hallTaskById, hallRewardText, GATHER_CRAFT, gatherRecipeById,
COMBAT_BUILD, techSchoolOf, combatTowerFloorDef, artifactTagsOf, artifactTagSchoolOf, dualSkillSlotsOf, sixAttrPointsOf, loadoutLinkOf, burnLifeRowOf,
EXPLORE_FRONTIER, CONTENT_LIBRARIES, frontierStanceOf,
CRAFT_GUILD, workshopDiscountOf, beastSpeciesById,
CRAFT_PATHS, grottoRateOf,
CRAFT_DEPTH,
STORY_ARC,
STORY_ARC2, guardTargetById, eraDefFor, fameTierNameOf,
STORY_ARC3, doomNodeById, identityTierFor, keepsakeById,
SECT_TURNCOAT, BLOODLINE, DEVIATION, exileDemoteSteps, migrationTierFor, rebuildTierFor, schoolOfTechnique,
exploreDecayMult,
COMBAT_ARTS, chargeBonusFor, dungeonScoreFor, fortuneChancePct,
CODEX_MASTERY, HEIRLOOMS, NODE_CACHE, REGION_TICKETS, TALENT_LEGACY,
REVIVAL_PATHS, daoInsightDcDown, daoInsightNextTierAt, memoryRecoveryStageFor,
MEMORY_ANCHORS, MEMORY_REMNANTS, MEMORY_SEALS, bookTierFor, bookNextTierAt, bookBoostText, lostItemById, jadeSlipLevelDef, jadeSlipMaxLevel,
ATTRITION, JADE_PER_LAYER, realmTraitById,
type TechDef,
type TimeCostKey
} from "./data";
import { ATTR_NAME, EVENTS, formatEffectGains, type Effect } from "./events";
import { lifeCauseKindOf } from "./reincarnation";
import { achievementMarksOf, achievementMetricValue, activeSetsOf, alchemyBreakthroughBonus, dantianCapacityOf, dantianTechsOf, dantianUsedGridsOf, playerSchoolOf, techGridsOf, sixAttrEffectsOf, nemesisNpcOf, nemesisEnemyOf, fateTriggerAgeOf, fateDueOf, backlashKindOf, assemblyBonusOf, activeChainsOf, natalFxOf, feignedActive, burnPerilOf, currentRealmDef, identityDefOf, perilNoteDiscountOf, postureAmbushMult, triLineYieldPctOf, unlockCultPctOf, craftTotalUses, scheduleFocusOf, craftPoolBonusOf, craftRouteUsesFor, growthPathLevelOf, tameLevelOf, tameCombatBonusOf, tameCultPctOf, openerCultPctOf, mainCraftYieldPctOf, alchemyStageFor, miscUsesFor, miscLevelOf, miscYieldOf, skillUsesFor, skillLevelOf, skillTierOf, craftDeckBonusOf, talismanArmBonusOf, refineCombatBonusOf, recipeMasteryOf, anyCodexComplete, beastPrepWindowOpen, bottleAuraNow, codexProgress, craftProficiencyOf, gatherMatCountFor, gatherWeaponBonus, heirloomProgress, herbCountFor, tradeHeldCount, auctionLotForPeriod, auctionPeriodFor, breakthroughBossEnemy, breakthroughPillBlockReason, breakthroughPreviewFor, breakthroughReadiness, cacheClueText, calamityChainOf, codexImprintOf, commissionObjectiveText, craftLevelFor, craftUsesFor, craftSynergyCultPct, craftTimeYieldPctOf, craftTotalLevels, craftYearsOf, dailyBatchIsCurrent, dailyObjectiveText, decayMult, eraDefOf, exploreDepthStepsOf, forgeGateFor, gossipLineFor, immortalFateDefOf, imprintLabelFor, isMajorBreakthroughNext, lifeRegretDone, lifespanMonthsLeft, locUnlocked, lotteryDrawsAvailable, meritSpentOf, mindsetSummary, nodeCacheEmpty, nodeCacheItemsText, oreCountFor, questAvailable, questObjectiveText, questRewardText, questStageDepth, questStageTotal, realmsFor, regionConquest, regretKeyOf, resonanceDisorderMonthsLeft, resonanceStateOf, retroGateOpen, retroLifespanBlockReason, roundGoalObjectiveText, selfBuriedGuardianInfo, deathCacheGuardianInfo, deathCacheItemsText, daoInsightGainFor, effectiveJadeLayers, cultivationZonesOf, sectTeachCostFor, techniqueSlotCapFor, jadePieceCapFor, treasuresCultPctOf, ownSectPowerOf, squadCombatBonusOf, techniqueBlockedByNoRoot, techniqueBlockedByOrigin, discipleGenerationOf, generationLabelOf, rosterCapOf, stationYieldOf, termStewardOf, manorLevelOf, manorNextLevelIn, manorCultivatePct, blueprintItemName, companionCombatBonusOf, chainMultPctOf, partnerBreakthroughBonus, partnerCultivatePctOf, powerScoreFor, dominantKindOf, sanctuaryActive, secludedUnlocked, socialLegacyCultivatePctOf, permPoolCheckBonus, permPoolCultivatePct, starAllocatedTotal, shardsThisLifeOf, signInRevisitText, signInRewardText, steleMarksFor, techAffinityFor, techEffectiveBonusPctOf, techProgressOf, threshold, customArtBonusPctOf, bloodlineBornInLife, deviationInjured, learnedRouteTechsOf, learnedTechniqueIdsOf, timedDaysText, timedNowDay, timedObjectiveText, timedRepText, traitDefOf, traitRewardPctOf, tribulationEnemy, voluntaryRebirthEligibility, weekKeyOf, wonderDefOf, worldYearOf, combatAttributesOf, ownSectModeOf, sectBranchCapOf, sectPostHolderOf, homesteadProsperityTargetOf, homesteadRetainerCapOf, fightTacticOf, turnTacticProfile, type Character, type CultZone, type GameState, type Settings } from "./state";
import { flagSegments } from "./flags";
import { CONTENT_VERSION } from "./content-manifest";
import { eventLineIds, stringLine } from "./strings";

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
    // 第 61 批 U-582：本选项在字符串表里的 lineId（代码按 key 引
    // 用文案的落点）；旧存档待决事件缺省。
    lineId: z.string().optional(),
  })),
  // 第 61 批 U-582：标题/描述两段在字符串表里的 lineId。
  lineIds: z.object({ title: z.string(), desc: z.string() }).optional(),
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
  // U-441：避劫标记（skinId 劫皮 id）——客户端据此标注「避
  // 劫」；普通待决事件与旧存档皆缺省。
  dodge: z.object({ skinId: z.string() }).optional(),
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
  // U-027 本世职业名（转世身职业；未选转世身/第一世为空串）。
  professionName: z.string(),
  // 第 17 批 U-062 本世金手指：服务端按存档 goldenFingerId 现查
  // 配置表整形（名称/说明/开局加成文案/奖励加成百分点）；旧存
  // 档未掷定的世为 null。只读展示：掷定与落定在服务端按同一
  // 份配置执行。
  goldenFinger: z.object({
    id: z.string(), name: z.string(), desc: z.string(), bonusText: z.string(), rewardPct: z.number(),
  }).nullable(),
  // U-056 本世的前世遗憾清单（降生时按上一世未竟之事生成，第
  // 一世为空）：label 为人话条目，kind/target* 为核对锚（结算
  // 时服务端按本世真实记录判了结，客户端只展示清单本身）。
  lifeRegrets: z.array(z.object({ kind: z.string(), label: z.string(), targetId: z.string(), targetNum: z.number() })),
  // 第 19 批 U-046：本世出身的功法池（服务端按出身现查配置表
  // 整形——池名 + 池内功法名号）；出身不在映射表里（死亡解锁
  // 新出身等）时为 null（不设限）。角色页据此明示本世可学功法。
  originPool: z.object({ name: z.string(), techniqueNames: z.array(z.string()) }).nullable(),
  // 第 19 批 U-059：本世任务清单的局内实时状态（进度服务端按
  // 本世真实推进数整形，done = 已完成；空清单为空数组）。
  lifeTasks: z.array(z.object({ id: z.string(), label: z.string(), progress: z.number(), need: z.number(), done: z.boolean() })),
  // 第 19 批 U-070：每世修为上限（轮回门槛）状态——本世已入账
  // 正向修为 / 当前境界上限 / 是否已达上限。
  cultCap: z.object({ gained: z.number(), cap: z.number(), capped: z.boolean() }),
  // 第 20 批 U-069/U-120：散功重修双形态状态——触发当口（与
  // 主动轮回同源判定）、道境感悟量与当前突破减难度/下一档门
  // 槛、现在散功可换的感悟增量（按水位差额）、轮回草持有数/
  // 价格/是否身在坊市/灵石是否够买。
  dispersal: z.object({
    eligible: z.boolean(), reasons: z.array(z.string()),
    insight: z.number(), insightDcDown: z.number(), insightNextTierAt: z.number().nullable(),
    scatterGain: z.number(),
    grass: z.number(), grassPrice: z.number(), grassShopName: z.string(), atGrassShop: z.boolean(), canAffordGrass: z.boolean(),
  }),
  // 第 20 批 U-078：记忆恢复（失忆开局）状态——累计碎片数即
  // 恢复进度：当前阶段名号/文案、下一阶段门槛（集满为 null）、
  // 本世记忆是否处于封印（失忆）状态。
  memoryRecovery: z.object({
    shards: z.number(), totalShards: z.number(), stageLabel: z.string(), stageText: z.string(),
    nextAt: z.number().nullable(), sealed: z.boolean(),
  }),
  // 第 21 批 U-083：本世失物——是否有失物（第一世恒无）、失
  // 物名/藏处名/是否身在藏处/是否已找回/找回奖励文案。
  lostItem: z.object({
    has: z.boolean(), name: z.string(), locationName: z.string(), here: z.boolean(),
    found: z.boolean(), rewardText: z.string(),
  }),
  // 第 21 批 U-088：玉简——当前等级/名号/效文案、下一级名号
  // 与价格（顶级为 null/0）、是否身在坊市/灵石是否够、店铺名。
  jadeSlip: z.object({
    level: z.number(), name: z.string(), text: z.string(),
    nextName: z.string(), nextPrice: z.number(), maxLevel: z.number(),
    shopName: z.string(), atShop: z.boolean(), canAfford: z.boolean(),
  }),
  // 第 21 批 U-091：本世劫力——当前值/满额/是否已攒满（攒满
  // 后本世陨落保记忆一次）。
  tribulationPower: z.object({ power: z.number(), max: z.number(), full: z.boolean() }),
  // 第 21 批 U-089：记忆觉醒——是否有保留下来的上一世记忆、
  // 是否已觉醒可查、觉醒年龄门槛（未觉醒时客户端只显示待觉
  // 醒、上一世全文按未保留同口径模糊）。
  memoryAwakening: z.object({ hasKeptMemory: z.boolean(), awakened: z.boolean(), awakenAge: z.number() }),
  // 第 23 批 U-098：忘情水封印——是否封着（active = 尚有未
  // 恢复段）、已恢复/总段数、下一处触景地点名（尽复或无封
  // 印时为空串）。
  wangqing: z.object({
    active: z.boolean(), restored: z.number(), total: z.number(), nextLocationName: z.string(),
  }),
  // 第 23 批 U-099：陨丹情感封印——是否在身、解除条件与当
  // 前进度（境界序号/主线碎片数 vs 配置门槛）、下一境名号。
  fatePill: z.object({
    active: z.boolean(), realmIdx: z.number(), unlockRealmIdx: z.number(), unlockRealmName: z.string(),
    shards: z.number(), unlockShards: z.number(),
  }),
  // 第 23 批 U-102：跨世底牌——等级/最高等级/名号/探索检
  // 定加成/隐藏发现概率加成（百分点）/升下一级所需止步境
  // 界名（满级为空串）。
  trumpCard: z.object({
    level: z.number(), maxLevel: z.number(), name: z.string(),
    exploreBonus: z.number(), hiddenBonusPct: z.number(), nextRealmName: z.string(),
  }),
  // 第 19 批 U-066：本命法宝吞噬进阶状态——当前档位/点数/下
  // 一档所需点数（已满档为 null）/最高档，与可吞噬矿石的全表
  // 持有数（无本命法宝时 tier/points 为 0、ores 照常下发）。
  devour: z.object({
    tier: z.number(), points: z.number(), nextAt: z.number().nullable(), maxTier: z.number(),
    ores: z.array(z.object({ id: z.string(), name: z.string(), tier: z.number(), count: z.number() })),
  }),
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
  // 第 24 批 U-105：器具取低整形——本世境界下实际生效的承世
  // 玉层数与每层检定加分（与服务端 effectiveJadeLayers 同源）。
  jadeEffectiveLayers: z.number(), jadeBonusPerLayer: z.number(),
  // 第 24 批 U-113/U-115/U-119：跌落重修变体、境界特性、封
  // 存修为槽的角色页整形（数值全部服务端现算、与落定同源）。
  fallenRebirth: z.object({ active: z.boolean(), fromRealmName: z.string(), bonusPct: z.number() }),
  realmTrait: z.object({ id: z.string(), name: z.string(), effectText: z.string() }).nullable(),
  sealedCultivation: z.object({ has: z.boolean(), amount: z.number(), fromLifeNo: z.number(), retrieveRealmName: z.string() }),
  // 第 25 批 U-116/U-121：破境丹品质分账（下/中/上品计数）与
  // 根基感悟整形（active = 尽失后未追回、surpassed = 已破而
  // 后立；数值服务端现算、与落定同源）。
  brkTiers: z.object({ low: z.number(), mid: z.number(), high: z.number() }),
  rootInsight: z.object({ active: z.boolean(), surpassed: z.boolean(), peakRealmName: z.string(), recultivateBonusPct: z.number(), surpassedBreakthroughBonus: z.number() }),
  // 第 26 批 U-125/U-111/U-127：永久属性池（未分配点数 + 四
  // 维已分配 + 派生加成）、星蕴星座（未点点数 + 节点全表带
  // 本世等级 + 已点总数 + 本世可否重洗）、道经残卷（跨世持
  // 有数 + 本世定向标示）。
  permPool: z.object({
    points: z.number(), attrCap: z.number(),
    might: z.number(), speed: z.number(), guard: z.number(), spirit: z.number(),
    combatBonus: z.number(), exploreBonus: z.number(), hpBonus: z.number(), cultPct: z.number(),
  }),
  starChart: z.object({
    points: z.number(), allocated: z.number(), keepPct: z.number(), respecPct: z.number(),
    respecAvailable: z.boolean(),
    nodes: z.array(z.object({ id: z.string(), name: z.string(), branch: z.string(), desc: z.string(), effectText: z.string(), level: z.number(), max: z.number() })),
  }),
  daoScrolls: z.number(),
  daoBlessing: z.object({ target: z.string(), label: z.string() }).nullable(),
  // 第 27 批 U-129/U-128/U-100：入魔倾向（现值 + 阈值 + 是
  // 否已魔化）、本世转世形态（"" 凡人 / remnant / demon）、
  // 残魂复活整形（息壤持有/所需/复活保留比例/续寿年数/当
  // 前可否复活——可否复活与 reviveRemnant 守卫同源：已陨
  // 落、结算未生成、息壤足够）。
  demonTendency: z.number(), demonThreshold: z.number(), demonized: z.boolean(),
  soulForm: z.string(),
  remnantRevival: z.object({ soil: z.number(), need: z.number(), keepCultPct: z.number(), reviveYears: z.number(), canRevive: z.boolean() }),
  // 第 28 批 U-133/U-134：修炼乘区明细（四区各自的汇总 %、
  // 封顶与来源清单，服务端 cultivationZonesOf 现算、与修炼
  // 主链同源）与境界槽位阶梯现状（同修功法已用/上限、承世
  // 玉已佩/件数上限）。
  multiplierZones: z.array(z.object({
    id: z.string(), name: z.string(), pct: z.number(), capPct: z.number(),
    sources: z.array(z.object({ label: z.string(), pct: z.number() })),
  })),
  realmSlots: z.object({ techniqueCap: z.number(), techniqueUsed: z.number(), jadePieceCap: z.number(), jadePieces: z.number() }),
  destinyId: z.string(), destinyName: z.string(), destinyDesc: z.string(),
  // U-526：命格被动加成清单（配置表 destinies.json 统一管理，随命格下发展示）。
  destinyPassives: z.array(z.string()),
  sectRankId: z.string(), sectRankName: z.string(), sectContrib: z.number(),
  // 第 31 批 U-161：开局宗门志向（宗门名 + 映射流派名；未立志向为空串）。
  birthSectId: z.string(), birthSectName: z.string(), birthSectSchoolName: z.string(),
  // U-620：grantName = 晋升到下一位阶时宗门赐宝的法宝名（该位阶
  // 不在赐宝表里时为空串），晋升按钮旁明示，赐宝不再是暗奖。
  sectNext: z.object({ name: z.string(), contribNeed: z.number(), realmNeed: z.number(), grantName: z.string() }).nullable(),
  // U-174/U-184/U-185 宗门准入整形：sectAdmission 为未入门时按
  // 当前灵根现算的准入结果（将入位阶名 + 准入说明 + 遗藏联动
  // 是否上提），入门后为 null；sectServiceMonths 为已入门者自
  // 拜入起的历时月数（熬资历展示用），未入门为 0。
  sectAdmission: z.object({ rankName: z.string(), note: z.string(), cacheBumped: z.boolean() }).nullable(),
  sectServiceMonths: z.number(),
  breakFails: z.number(), recentEvents: z.array(z.string()),
  quickPlan: z.array(z.object({ kind: z.string(), count: z.number() })),
  // U-433：relations 每条另带 retroMark（回溯已揭示的隐藏关
  // 系/敌意标记，未揭示为空串）——标记另存 retroMarks、整形
  // 时按 npcId 现查拼入，relations 本体（kind/bond/note）
  // 一字不动；character 级另有 retro 汇总段（见下方）。
  // U-269/U-259：每条关系另带 tierName（服务端按好感配置表查的
  // 档位名）、axis（双向好感轴：友好 +bond、仇敌 −bond）与
  // axisTierName（按轴查的档位名，跨正负统一口径）；U-271：
  // gifts/duels 为累计赠礼/决斗次数（高阶互动门槛展示用）。
  relations: z.array(z.object({ npcId: z.string(), name: z.string(), kind: z.string(), bond: z.number(), note: z.string(), retroMark: z.string(), tierName: z.string(), axis: z.number(), axisTierName: z.string(), gifts: z.number(), duels: z.number(),
    // 第 35 批：personalityName 性格名（U-211）、specialty 所长
    // 副职 id 与 specialtyName 其名（U-214）、successor 故人之后
    // 标记（U-220）、cult 徒弟修为（U-227）、commission 在办熟
    // 人委托整形（U-216，无委托为 null）、cohabiting 是否正与
    // 玩家同住（U-215）。
    personalityName: z.string(), specialty: z.string(), specialtyName: z.string(), successor: z.boolean(), cult: z.number(),
    commission: z.object({ name: z.string(), needText: z.string(), monthsLeft: z.number(), rewardStones: z.number() }).nullable(),
    cohabiting: z.boolean(),
    // 第 36 批：line/lineEnding 关系路线与结局（U-212）、
    // partnerPath 道侣分化（U-213）、partnerKind 红尘标记
    // （U-219）、gearTier/gearName/gearBonus 道侣配装（U-222）、
    // jointDone 联手前置（U-229）、bondTitle 主线称号（U-228）。
    line: z.string(), lineEnding: z.string(), partnerPath: z.string(), partnerKind: z.string(),
    gearTier: z.number(), gearName: z.string(), gearBonus: z.number(), jointDone: z.boolean(), bondTitle: z.string(),
    // 第 37 批：fate 牵绊值与 pastFate 跨世牵绊（U-230）、
    // bondXp/bondLevel/bondLevelName/bondNext 羁绊成长线
    // （U-238：bondNext 为下一档的门槛与任务文案，满级为空
    // 串）、giftTier 赠礼解锁档数（U-242）、storyStage/
    // storyDone/storyNext 感情支线（U-234：storyNext 为下一
    // 幕标题/地点名/情谊门槛，无支线或已完结为空串）、
    // figureFaction/figureKnown/figureScheme 势力关键人物
    // （U-236：谋算只在已揭示时下发）、isCompanion 是否当前
    // 同行者（U-237）。
    fate: z.number(), pastFate: z.number(), bondXp: z.number(), bondLevel: z.number(), bondLevelName: z.string(), bondNext: z.string(),
    giftTier: z.number(), storyStage: z.number(), storyDone: z.boolean(), storyNext: z.string(),
    figureFaction: z.string(), figureKnown: z.boolean(), figureScheme: z.string(), isCompanion: z.boolean(),
    // 第 38 批：lightStage/lightNext 轻松社交线（U-249：
    // lightNext 为下一幕牵绊门槛文案，无此线或已聊完为空
    // 串）、asymMode 跨世不对等形态（U-252）。
    lightStage: z.number(), lightTotal: z.number(), lightNext: z.string(), asymMode: z.string(),
    // 第 39 批：groupId/groupName 分组（U-262）、masterIdentity
    // 师父本世身份（U-264）、reunionActed/reunionEligible 重逢
    // 抉择状态（U-260）。
    groupId: z.string(), groupName: z.string(), masterIdentity: z.string(), masterIdentityName: z.string(),
    reunionActed: z.boolean(), reunionEligible: z.boolean(),
    // 第 40 批：topics 话题库（U-272：逐话题的门槛/锁定/已问
    // 与嵌套追问状态，与服务端守卫同源）、sacrificeActed 燃
    // 命已用标记（U-267）、dualMaster/dualEnemy/dominantKind
    // 亦师亦敌双轨（U-268：无双轨时两值为 −1）。
    topics: z.array(z.object({
      id: z.string(), name: z.string(), category: z.string(), minBond: z.number(), locked: z.boolean(), asked: z.boolean(),
      followup: z.object({ name: z.string(), minBond: z.number(), locked: z.boolean(), asked: z.boolean() }).nullable(),
    })),
    sacrificeActed: z.boolean(),
    dualMaster: z.number(), dualEnemy: z.number(), dominantKind: z.string() })),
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
    years: z.number(), timeYieldPct: z.number(),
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
    // U-340：功法五行与对当前灵根的适配档（apt 适配 / neutral
    // 中性 / mismatch 不适配——不适配时有效加成减半）。
    element: z.string(), affinity: z.enum(["apt", "neutral", "mismatch"]),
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
    // U-340：功法五行与适配档（同 techniqueProgress 口径）。
    element: z.string(), affinity: z.enum(["apt", "neutral", "mismatch"]),
  })),
});
const talentShape = z.object({ id: z.string(), name: z.string(), tier: z.string(), desc: z.string() });
const birthChoiceShape = z.object({ pool: z.array(z.string()), value: z.string(), random: z.boolean() });
const birthDrawShape = z.object({
  origin: birthChoiceShape, destiny: birthChoiceShape, root: birthChoiceShape,
  talentChoices: z.array(talentShape), chosenTalents: z.array(z.string()),
  // U-042：降生打包候选（整形时按配置补全名称/说明/三项展示名）
  // 与已选定打包 id（未选为空串）。
  packs: z.array(z.object({
    id: z.string(), name: z.string(), desc: z.string(),
    origin: z.string(), destinyId: z.string(), destinyName: z.string(),
    rootId: z.string(), rootName: z.string(),
  })),
  packId: z.string(),
  // 第 31 批 U-161：开局宗门志向——已选定的志向 id（未立
  // 为空串）与六大宗门选项（各带映射流派名、打法说明与该
  // 宗门志向的起手构筑说明，U-162）。
  sectAspirationId: z.string(),
  sectOptions: z.array(z.object({
    id: z.string(), name: z.string(), schoolName: z.string(), joinable: z.boolean(),
    styleText: z.string(), tendencyText: z.string(), buildText: z.string(),
  })),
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
  // 第 37 批 U-239：本次结算的关系分（已折步数并入评级）。
  relationScore: z.number(),
  // 第 39 批 U-260：本次结算的重逢评分（已折步数并入评级）。
  reunionScore: z.number(),
  // 第 40 批 U-273：本次结算的羁绊回顾网（按本世真实相处记
  // 录合成，只展示不改结算）；U-267 燃命特殊注记。
  reviewWeb: z.array(z.object({ npcId: z.string(), name: z.string(), kind: z.string(), bond: z.number(), fate: z.number(), months: z.number(), text: z.string() })),
  sacrificeNote: z.string(),
  // U-618：法宝候选额外带门槛字段（minRealm/minRealmName/locked/
  // lockReason，仅法宝候选有值）；法宝候选只含本世实际持有的那一
  // 件，本世无宝时数组里没有任何 kind=artifact 的条目。
  keepsakeCandidates: z.array(z.object({
    kind: z.string(), id: z.string(), name: z.string(), desc: z.string(), cost: z.number(),
    minRealm: z.number().optional(), minRealmName: z.string().optional(),
    locked: z.boolean().optional(), lockReason: z.string().optional(),
    // U-626：仅功法候选带品阶标识。
    grade: z.string().optional(),
    // U-048：仅前世所学功法候选为真（图鉴旧学、非本世所学）。
    pastLife: z.boolean().optional(),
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
  // U-013/U-018：本世小传与寿终逐年大事记（结算生成时合成的快
  // 照；旧结算为空串/空数组，客户端不显示对应段落）。
  biography: z.string(),
  yearbook: z.array(z.object({ age: z.number(), text: z.string() })),
  // U-020：转生继承清单三栏（带走/留下/清零）——整形时按本次结
  // 算的实际状态现算（赎回选择、继承修为、未赎回候选、本世家
  // 当），客户端只展示。
  inheritance: z.object({
    carry: z.array(z.object({ label: z.string(), value: z.string() })),
    leave: z.array(z.object({ label: z.string(), value: z.string() })),
    zero: z.array(z.object({ label: z.string(), value: z.string() })),
  }),
  // U-027：转世身候选（出身+职业+特质天赋打包；talentName/
  // talentTier/talentDesc 为整形时按天赋池现查）与已选定下标
  // （未选为 −1；旧结算候选为空数组、面板整段不显示）。
  rebirthBodies: z.array(z.object({
    origin: z.string(), professionId: z.string(), professionName: z.string(),
    title: z.string(), desc: z.string(), talentId: z.string(),
    talentName: z.string(), talentTier: z.string(), talentDesc: z.string(),
    bonusText: z.string(),
  })),
  chosenBodyIdx: z.number(),
  // U-049：结算词条三选一奖励池与已选定词条 id（未选为空串）。
  boonChoices: z.array(talentShape),
  boonTalentId: z.string(),
  // U-031：结算评分池（按本世评级档抽三）与已选定 id（未选为空串）。
  scoreTalentChoices: z.array(talentShape),
  scoreTalentId: z.string(),
  // U-029：天赋取舍——pastTalents 为上一世已带天赋的全形（与
  // birthDraw.talentChoices 并列构成取舍候选）；talentKeepIds
  // 为玩家圈定的名单（null = 未干预，降生按既有口径）。
  pastTalents: z.array(talentShape),
  talentKeepIds: z.array(z.string()).nullable(),
  // U-051：入门前世功法候选（图鉴里往世学过、未精通、非本世
  // 所学，带按品阶定的入门价）与已选定入门功法 id（未选为空
  // 串）；entryCost 为已选入门的价（未选为 0，已并入 keptCost
  // 对账）。
  entryTechniqueCandidates: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), grade: z.string(), cost: z.number() })),
  entryTechniqueId: z.string(),
  entryCost: z.number(),
  // U-065：三选一继承抉择（"" = 未抉择、照常全通道继承；
  // talent/cultivation/artifact = 只带选中的那一条）。
  inheritFocus: z.string(),
  // U-056：上一世遗憾清单的本次核对结果——逐项了结与否 + 完
  // 成度奖励（传承点独立入账、碎片已并入主线）；total 为 0
  // 时客户端不显示本区。
  regretReport: z.object({
    items: z.array(z.object({ label: z.string(), done: z.boolean() })),
    doneCount: z.number(), total: z.number(), legacy: z.number(), shards: z.number(),
  }),
  // U-014：因果结算快照（tierName 为空串 = 因果量未入档，面板只
  // 显示量数；boostText 为命中档位的提升文案）。
  causality: z.object({
    score: z.number(), tierName: z.string(), text: z.string(),
    boostText: z.string(), rootUp: z.boolean(),
  }),
  // U-038：地府判官审判快照（业力档/死因/判词/开局加成文案）；
  // U-038 前的旧结算为 null，面板整段不显示。
  judgment: z.object({
    name: z.string(), text: z.string(), karmaTierLabel: z.string(),
    causeLabel: z.string(), bonusText: z.string(),
  }).nullable(),
  // U-037/U-039：功德——本次结算总量/已花/余量（现算）+ 来世机
  // 缘清单（bought = 已换下）+ 沉睡秘宝清单（awakened = 已唤
  // 醒；desc 为法宝本说明、purifyDesc 为净化来历文案）。
  merit: z.object({
    total: z.number(), spent: z.number(), left: z.number(),
    fates: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), cost: z.number(), bonusText: z.string(), bought: z.boolean() })),
    dormantTreasures: z.array(z.object({ artifactId: z.string(), name: z.string(), desc: z.string(), purifyDesc: z.string(), cost: z.number(), awakened: z.boolean() })),
  }),
  // 第 17 批 U-052：本次结算按享年折算入池的永久属性点数（池
  // 总量在顶层 survivalAttrTotal）。
  survivalGained: z.number(),
  // 第 17 批 U-022：死亡掉落保留取舍——掉落存量条目（key 为动
  // 作键、label/amountText 为展示、picked 为是否已圈定）+ 保
  // 留上限与已选数；存量全空时 entries 为空、面板整段不显示。
  dropKeep: z.object({
    keepSlots: z.number(), pickedCount: z.number(),
    entries: z.array(z.object({ key: z.string(), label: z.string(), amountText: z.string(), picked: z.boolean() })),
  }),
  // 第 17 批 U-057：生死簿勾名——价、当前选择（"" 未勾名 /
  // memory / item）与所带物件的丹药键；pills 为陨落者行囊三
  // 丹存量（勾名带物件的候选）。
  bookOfLife: z.object({
    cost: z.number(), choice: z.string(), itemKind: z.string(),
    pills: z.object({ heal: z.number(), cult: z.number(), brk: z.number() }),
  }),
  // 第 17 批 U-074：结算点亮的传承 perk 候选与已勾选 id（""
  // = 未勾选）；候选为空时面板整段不显示。
  perks: z.object({
    candidates: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), bonusText: z.string(), conditionText: z.string() })),
    chosenId: z.string(),
  }),
  // 第 18 批 U-019：本次结算的段位变动（from/to 序号 + 当前段
  // 位名 + 礼包文案）；旧结算 from/to 为 0、面板不显示。
  tianji: z.object({
    from: z.number(), to: z.number(), name: z.string(), giftText: z.string(), giftLegacy: z.number(),
  }),
  // 第 18 批 U-023：死亡中转区——当前所选路线与全部路线（选
  // 路即按路线出身子集重掷出身候选）。
  transit: z.object({
    routeId: z.string(),
    routes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), chosen: z.boolean() })),
  }),
  // 第 18 批 U-058/U-063：候选池塑形说明（死法压档/评级抬
  // 档）；两条都为空时面板不显示。
  paths: z.object({ originNote: z.string(), rootNote: z.string() }),
  // 第 18 批 U-026：本次结算新解锁的开局池条目（为空时面板不
  // 显示）。
  newUnlocks: z.array(z.object({ id: z.string(), name: z.string(), text: z.string() })),
  // 第 18 批 U-025：承世玉套装——祭练层数、点数预算、已花点
  // 数与全被动表（worn = 已佩）；预算为 0 时面板只显示说明。
  jade: z.object({
    layers: z.number(), budget: z.number(), cost: z.number(), maxPoints: z.number(),
    passives: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), cost: z.number(), bonusText: z.string(), worn: z.boolean(), affordable: z.boolean() })),
  }),
  // 第 19 批 U-059：本世任务清单核对结果（完成条数/总条数/
  // 奖励传承点与轮回点）；无清单时 total 为 0、面板不显示。
  lifeTasks: z.object({ done: z.number(), total: z.number(), legacy: z.number(), points: z.number() }),
  // 第 19 批 U-061：轮回书——是否已持有（跨世）/ 本次结算是
  // 否已选购 / 价格与夹带清单文案；已持有时面板只显示持有态。
  book: z.object({
    owned: z.boolean(), bought: z.boolean(), price: z.number(), name: z.string(), desc: z.string(), carryText: z.string(),
  }),
  // 第 20 批 U-090：全记忆机会——整档剩余次数 / 本次结算是
  // 否已选定动用 / 本次判定是否已保留（已保留时选定无意义）/
  // 是否被设计树 Q3 极端规则挡住（规则优先于机会）。
  fullMemory: z.object({
    chances: z.number(), chosen: z.boolean(), alreadyKept: z.boolean(), blockedByRule: z.boolean(),
  }),
  // 第 21 批 U-082/U-088/U-091：望乡台生死簿（本次新录名号/
  // 累计录名/反哺档与反哺文案；从未录名时 total 为 0）、玉简
  // 锚定等级快照、劫力保记忆改判标记。
  bookRecord: z.object({
    total: z.number(), newNames: z.array(z.string()), tierLabel: z.string(), boostText: z.string(),
    jadeAnchorLevel: z.number(), tribulationMemory: z.boolean(),
  }),
  // 第 22 批 U-093/U-094/U-095/U-096：记忆残篇簇——词条品质
  // 档说明（U-093）、残魂附镜快照（U-094，无附镜时 has 为
  // false）、道书残页（U-095，读跨世残页：结算生成时已刷新、
  // 降生落定后清空；has 为 false 时无残页）、悟性折损带走量
  // （U-096）。
  remnants: z.object({
    boonTierNote: z.string(),
    soulMirror: z.object({ has: z.boolean(), carrierName: z.string(), extraCount: z.number() }),
    daoBook: z.object({ has: z.boolean(), dcDown: z.number(), fromRealmName: z.string(), fromLifeNo: z.number() }),
    insightCarry: z.number(),
  }),
  // 第 23 批 U-098/U-101/U-102/U-103/U-104：封印与底牌簇——
  // 忘情水封印快照（U-098）、知识折算点数（U-101）、底牌等
  // 级与成长（U-102）、载体加成快照（U-103）、三尸抉择现值
  // 与各部处置文案（U-104）。
  seals: z.object({
    wangqing: z.object({ has: z.boolean(), total: z.number(), triggerNames: z.array(z.string()) }),
    knowledgePoints: z.number(),
    trumpCard: z.object({ level: z.number(), grew: z.boolean(), name: z.string(), maxLevel: z.number(), exploreBonus: z.number() }),
    carrierBonus: z.object({ has: z.boolean(), carrierName: z.string(), level: z.number(), extraCount: z.number(), damaged: z.boolean() }),
    corpses: z.object({ good: z.string(), evil: z.string(), self: z.string() }),
  }),
  // 第 24 批 U-119：封存修为——抉择现值、可封量（按陨落者总
  // 修为 × 配置比例现算）、封存槽现有存量与寻回境界名。
  attrition: z.object({
    sealCultivation: z.object({
      chosen: z.boolean(), sealPct: z.number(), sealableAmount: z.number(),
      storedAmount: z.number(), retrieveRealmName: z.string(),
    }),
    // 第 25 批 U-118/U-108/U-122：庄园双抉择（现值 + 落定折点
    // 预览）与轮回推演（次数/累计所得/带回预览/单价/余额守卫）。
    manorStones: z.object({ chosen: z.boolean(), stones: z.number(), pointsGain: z.number() }),
    manorCult: z.object({ chosen: z.boolean(), convertPct: z.number(), convertedAmount: z.number(), pointsGain: z.number() }),
    simulation: z.object({
      runs: z.number(), maxRuns: z.number(), gains: z.number(), carryPct: z.number(),
      carryAmount: z.number(), costLegacy: z.number(), canRun: z.boolean(),
      // 第 27 批 U-130：梦中技艺（梦中练习次数 + 降生转化量，
      // 按技艺清单四门逐门下发）。
      dreamCraft: z.array(z.object({ kind: z.string(), name: z.string(), dreamUses: z.number(), convertUses: z.number() })),
      dreamConvertPct: z.number(),
    }),
    // 第 27 批 U-128/U-131：转世形态（结算快照 + 落定口径）
    // 与劫力资粮（未耗劫力量 + 折作下世修为的量 + 是否已被
    // U-091 保记忆核销）。
    soulForm: z.object({
      form: z.string(), inheritPct: z.number(), karmaOffset: z.number(),
      senseBonus: z.number(), cultivatePct: z.number(),
    }),
    tribulationSalvage: z.object({ leftover: z.number(), cultAmount: z.number(), consumedByMemory: z.boolean() }),
    // 第 33 批 U-196：轮回结算群像（后人去向与继承，结算
    // 生成时快照；无门人时为空数组、客户端整段不显示）。
    groupPortrait: z.array(z.object({ name: z.string(), fate: z.string() })),
    apprenticeFate: z.string(),
    // 第 26 批 U-126/U-127：副职传承抉择（四门带陨落者本世
    // 使用次数/等级）与道经残卷定向抉择（持有数/已选对象/
    // 目标全表）；U-125/U-111/U-112：本次折入点数与星蕴折
    // 损预览（按当前星图现算：留存级数/摘下级数/折传承点）。
    craftInherit: z.object({
      chosen: z.string(),
      options: z.array(z.object({ kind: z.string(), name: z.string(), uses: z.number(), level: z.number() })),
    }),
    daoScroll: z.object({
      held: z.number(), choice: z.string(), statBonus: z.number(),
      herbYieldBonus: z.number(), herbSellBonusPct: z.number(),
      targets: z.array(z.object({ id: z.string(), label: z.string() })),
    }),
    permGained: z.number(),
    starSettle: z.object({
      gained: z.number(), points: z.number(), allocated: z.number(),
      keepPct: z.number(), estKept: z.number(), estRemoved: z.number(), estLegacy: z.number(),
    }),
  }),
  // 第 57 批结算段（U-054/U-055/U-060/U-079）：重建账快照 /
  // 迁徙选路与下一档预览 / 气运兑换表（截存/已换/剩余与逐
  // 条可否）/ 死亡间隙新对话与赠礼——读 sect-turncoat.json
  // 与本份结算现算。
  batch57: z.object({
    rebuild: z.object({ count: z.number(), tierName: z.string(), bonusPct: z.number(), fallenNote: z.string() }),
    migration: z.object({ chosen: z.boolean(), nextTierName: z.string(), nextCaveLevel: z.number(), nextStones: z.number() }),
    fortune: z.object({
      carried: z.number(), spent: z.number(), left: z.number(), stones: z.number(), cult: z.number(),
      items: z.array(z.object({ id: z.string(), name: z.string(), cost: z.number(), text: z.string(), kind: z.string(), affordable: z.boolean() })),
    }),
    deathGap: z.object({ text: z.string(), giftNote: z.string(), giftStones: z.number() }),
  }),
  // 第 58 批结算段（U-030/U-036/U-245/U-015/U-016/U-106）：
  // 继承之路三路的可否与快照（血脉长嗣/宗门继承人/家业继
  // 承人）、血脉延续与断绝说明、血脉降生继承面预览、传人
  // 接力落定说明——读 bloodline.json 与本份结算现算。
  batch58: z.object({
    mode: z.string(),
    bloodline: z.object({
      available: z.boolean(), heirName: z.string(), generation: z.number(),
      continued: z.boolean(), note: z.string(), brokenNote: z.string(),
      inheritStones: z.number(), familyRepStart: z.number(), fameStart: z.number(),
    }),
    sect: z.object({ available: z.boolean(), heirName: z.string() }),
    estate: z.object({ available: z.boolean(), heirName: z.string(), stones: z.number() }),
    relayNote: z.string(),
  }),
  // 第 59 批结算段（U-556/U-552）：本世关键状态快照（结
  // 算生成时定格的 C-18 清单）与轮回前自动存档快照的存
  // 在标记（payload 本体不下发，只给世号供恢复按钮）。
  lifeSnapshot: z.object({
    realmText: z.string(), cultivation: z.number(), totalCultivation: z.number(),
    relations: z.array(z.object({ npcId: z.string(), name: z.string(), kind: z.string(), bond: z.number() })),
    commissionsCompleted: z.number(), timedCompleted: z.number(), questsCompleted: z.number(),
    artifactName: z.string(), buriedCount: z.number(), shards: z.number(),
  }),
  snapshot: z.object({ has: z.boolean(), lifeNo: z.number() }),
  // U-047：轮回推演预览——按当前结算选择现算的下一世大致走向
  // （纯展示行：出身/命格/灵根/传承点/修为/天赋/法宝/功法/加
  // 成；玩家改选后随响应刷新，预览本身不写任何状态）。
  preview: z.object({ lines: z.array(z.string()) }),
  // U-085：轮回开箱——本次结算逐项所得的稀有度分档与明示口
  // 径（保留率/赎回价/发放口径），整形时按结算实际状态现算；
  // memoryChancePct 为 −1 时表示旧结算不追溯、客户端不显示。
  chest: z.object({
    memoryChancePct: z.number(),
    items: z.array(z.object({ label: z.string(), detail: z.string(), rarity: z.string(), rateText: z.string() })),
  }),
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
    // U-013/U-018：本世小传与寿终逐年大事记（旧世记录为空串/空
    // 数组，客户端不显示对应段落）。
    biography: z.string(),
    yearbook: z.array(z.object({ age: z.number(), text: z.string() })),
    // 第 21 批 U-088：玉简认同锚定（本世陨落时玉简 ≥2 级且记
    // 忆未保留时为 true，此世全文不按记忆模糊处理）。
    identityClear: z.boolean(),
  })),
  // U-017：保留分层清单——静态两栏出自配置表 life-summary.json，
  // inheritRatePct 与三项余额为当前状态现算（修为继承率随设计
  // 树 Q3 口径：推荐一成/宽厚三成/其余零）。
  inheritanceTiers: z.object({
    inheritRatePct: z.number(),
    legacyPoints: z.number(), reincarnationPoints: z.number(), shards: z.number(),
    zero: z.array(z.object({ label: z.string(), note: z.string() })),
    keep: z.array(z.object({ label: z.string(), note: z.string() })),
    // 第 24 批 U-109：第三栏「永久」（永久装备/被动/稀有资源
    // 与 Boss 关键道具解锁区域）+ 已凭票区域数。
    permanent: z.array(z.object({ label: z.string(), note: z.string() })),
    ticketedRegions: z.number(),
  }),
  // U-064：轮回碑刻录——按配置表成就定义对每世记录逐项核对的
  // 结果（state.ts steleMarksFor），客户端在轮回历史页按世查阅。
  stele: z.array(z.object({
    lifeNo: z.number(), name: z.string(),
    marks: z.array(z.object({ id: z.string(), label: z.string(), desc: z.string() })),
  })),
  // U-071：境界图鉴——当前境界体系（设计树 Q4 口径）逐境的基
  // 础盘（寿元/气血/灵力）与每小阶突破门槛、满境总门槛，及当
  // 前角色所在境界/小阶（客户端据此高亮）。纯展示、只读。
  realmCodex: z.object({
    realms: z.array(z.object({
      name: z.string(), lifespan: z.number(), hp: z.number(), mp: z.number(),
      stageCaps: z.array(z.number()), fullCost: z.number(),
    })),
    currentRealmIdx: z.number(), currentStageIdx: z.number(),
  }),
  // U-077：记忆指路——轮回后开局凭已保留的记忆给出的路线与避
  // 坑提示（只来自上一世真实记录与残片，纯展示、不改判定）；
  // 无上一世、角色已陨落（结算中）或第一世时为 null。
  memoryGuide: z.object({
    lifeNo: z.number(), kept: z.boolean(),
    tips: z.array(z.object({ title: z.string(), text: z.string() })),
  }).nullable(),
  // U-081：前世残魂——残魂苏醒进度即记忆碎片收集进度（阶段
  // 名号与叙事出自配置表 memory-guide.json，按碎片数现算）。
  remnantSoul: z.object({
    shards: z.number(), total: z.number(), pct: z.number(),
    stageLabel: z.string(), text: z.string(), done: z.boolean(),
  }),
  log: z.array(z.object({ id: z.number(), lifeNo: z.number(), kind: z.string(), text: z.string() })),
  // 第 61 批 U-584：flag 字典三段（值为 boolean|number 的平表）。
  flags: z.object({
    life: z.record(z.string(), z.union([z.boolean(), z.number()])),
    meta: z.record(z.string(), z.union([z.boolean(), z.number()])),
    story: z.record(z.string(), z.union([z.boolean(), z.number()])),
  }),
  // 第 61 批 U-615：战斗属性（四维 + 逐源列账）；无角色时 null。
  combatAttrs: z.object({
    atk: z.number(), def: z.number(), spd: z.number(), ling: z.number(),
    sources: z.array(z.object({ label: z.string(), atk: z.number(), def: z.number(), spd: z.number(), ling: z.number() })),
  }).nullable(),
  // 第 61 批 U-555：内容编译版本号。
  contentVersion: z.string(),
  // 第 60 批 U-594/U-595/U-559：编年史时间线——全量 log 按世分组
  // 成时间线条目（title =「第 N 世 · X 岁」），含前世条目（轮回后
  // 仍可回看，U-559）；客户端在此之上做搜索与键盘导航（U-595）。
  chronicle: z.object({
    total: z.number(),
    lives: z.array(z.number()),
    items: z.array(z.object({
      id: z.number(), lifeNo: z.number(), age: z.number().nullable(),
      kind: z.string(), kindLabel: z.string(), title: z.string(), text: z.string(),
    })),
  }),
  fragments: z.array(z.object({ id: z.number(), lifeNo: z.number(), label: z.string(), detail: z.string() })),
  // U-426：跨世因果清单（前人因果活条目）——对象/缘由/性质/
  // 结下地点/世数照实下发，客户端在因果界面逐条可查；从未结
  // 过时为空数组。
  karmaLedger: z.array(z.object({ id: z.number(), lifeNo: z.number(), subject: z.string(), reason: z.string(), kind: z.string(), locationName: z.string() })),
  // 第 21 批 U-082：生死簿名册——累计录名数、当前反哺档与下
  // 一档门槛（集满为 null）、反哺文案与名册条目（名号/性质/
  // 录入世数），客户端在谱系页展示。
  bookRoster: z.object({
    total: z.number(), tierLabel: z.string(), boostText: z.string(), nextAt: z.number().nullable(),
    entries: z.array(z.object({ name: z.string(), kind: z.string(), lifeNo: z.number() })),
  }),
  // 第 21 批 U-083：前世身份拼图——已拼回段数/总段数与逐段
  // （失物名/身份段文案/藏处名），客户端在角色页失物卡展示。
  identity: z.object({
    found: z.number(), total: z.number(),
    segments: z.array(z.object({ id: z.string(), name: z.string(), identityText: z.string(), locationName: z.string() })),
  }),
  // U-431：跨世见证集（旁观大事件的见证记录）——传说名号/
  // 所选见证抉择/见证之世/后世回响句照实下发，客户端在轮回
  // 历史页「见闻录」逐条可查、降生页取最近一条作世界背景
  // 引用；从未见证过时为空数组。
  witnessedLegends: z.array(z.object({ id: z.number(), legendId: z.string(), name: z.string(), choiceLabel: z.string(), witnessLife: z.number(), echoText: z.string() })),
  // U-398 游历日记：轻量条目（世号/时点/地点/事件/抉择/成败），
  // 轮回页折叠展示，服务端只下发最近 30 条（倒序）。
  travelDiary: z.array(z.object({ id: z.number(), lifeNo: z.number(), whenText: z.string(), locationName: z.string(), eventTitle: z.string(), optionLabel: z.string(), success: z.boolean() })),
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
  // U-043 死前埋宝：未取回的一处死前埋宝（内容清单 itemsText
  // 为服务端按存档现算的人话清单；埋点是玩家结算期自选的、
  // 非保密项）；here/sameLife/guardian 口径与亲手埋宝一致。
  // 无未取回埋宝时为 null。
  deathCache: z.object({
    itemsText: z.string(), locationId: z.string(), locationName: z.string(), buriedLife: z.number(),
    here: z.boolean(), sameLife: z.boolean(), guardianName: z.string(), guardianDc: z.number(),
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
  // U-014：主动轮回开放判定（Q30：突破失败过 / 卡瓶颈 / 寿元将
  // 尽才 eligible，reasons 为命中的当口文案；与动作守卫同源）。
  voluntaryRebirth: z.object({ eligible: z.boolean(), reasons: z.array(z.string()) }),
  // U-002 轮回点：跨世点数池余额、待降生生效的开局属性分配、数值配置
  // 表（发放档位与价格，客户端展示用，与服务端结算同一份配置）。
  reincarnationPoints: z.number(),
  // 第 17 批：U-052 存活折算永久属性点池（跨世累计，每世降生
  // 按轮转均分落定）；U-007 轮回通天塔——已闯最高层、百世修
  // 为积累与全层表（cleared 已闯过 / next 待闯的下一层 /
  // locked 百世修为未达门槛）。
  survivalAttrTotal: z.number(),
  tower: z.object({
    floor: z.number(), power: z.number(),
    floors: z.array(z.object({
      floor: z.number(), name: z.string(), power: z.number(), rewardText: z.string(),
      cleared: z.boolean(), next: z.boolean(), locked: z.boolean(),
    })),
  }),
  // 第 18 批 U-019：七重天机段位现状（现算段位/历史最高/下一
  // 重门槛/稀有命格隔离表）与 U-026 已解锁的开局池条目。
  tianji: z.object({
    tier: z.number(), name: z.string(), bestTier: z.number(),
    lives: z.number(), marks: z.number(),
    next: z.object({ tier: z.number(), name: z.string(), minLives: z.number(), minMarks: z.number(), giftText: z.string() }).nullable(),
    rareDestinies: z.array(z.object({ id: z.string(), name: z.string(), minTier: z.number(), unlocked: z.boolean() })),
  }),
  deathUnlocks: z.array(z.object({ id: z.string(), name: z.string(), kind: z.string(), text: z.string() })),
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
    sectRanks: z.array(z.object({ id: z.string(), name: z.string(), contribNeed: z.number(), realmNeed: z.number(), stipend: z.number(), stipendBonusPct: z.number(), teachDiscountPct: z.number(), privileges: z.array(z.string()) })),
  }),
  realmNames: z.array(z.string()),
  stageNames: z.array(z.string()),
  threshold: z.number(),
  locations: z.array(z.object({ id: z.string(), name: z.string(), locked: z.boolean(), lockReason: z.string(), decayPct: z.number(), exploreDecayPct: z.number(), densityWord: z.string(), peril: z.boolean(), relic: z.boolean(), heritage: z.boolean(), hunt: z.boolean(), strongholdSite: z.boolean(), ticketed: z.boolean() })),
  mainline: z.object({
    shards: z.number(), total: z.number(), done: z.boolean(),
    chapters: z.array(z.object({ title: z.string(), text: z.string(), need: z.number(), unlocked: z.boolean() })),
    // U-512 突破里程碑回忆（seen = 已录入图鉴）/ U-521 轮回谜面
    // 揭示（unlocked 按碎片数派生，未解锁只给档位不给文本）/
    // U-534 改写遗憾章节（unlocked 按跨世累计改写数派生）。
    breakthroughMemories: z.array(z.object({ realmIdx: z.number(), realmName: z.string(), title: z.string(), text: z.string(), seen: z.boolean() })),
    riddleReveals: z.array(z.object({ need: z.number(), text: z.string(), unlocked: z.boolean() })),
    rewriteChapters: z.array(z.object({ need: z.number(), title: z.string(), text: z.string(), unlocked: z.boolean() })),
    regretsRewritten: z.number(),
    // 第 22 批 U-092：未验碎片——残缺待拼合数 / 未明待验数 /
    // 合计与验明耗时（月）；shards 只数已验明的（真片 + 已拼
    // 合残片），伪片验明即丢弃、永不计入。
    shardPending: z.object({ broken: z.number(), fake: z.number(), total: z.number(), verifyMonths: z.number() }),
  }),
  // U-500 因果待办：本世前世遗憾清单的局内实时状态（了结判定与
  // 轮回结算共用 lifeRegretDone 同源现算；claimed = 已勾销领奖）。
  regretTodos: z.object({
    items: z.array(z.object({ label: z.string(), kind: z.string(), done: z.boolean(), claimed: z.boolean(), rewardText: z.string() })),
    doneCount: z.number(), total: z.number(),
  }),
  // U-505 线索日志（跨世，倒序最近 30 条）。
  clueLog: z.array(z.object({ id: z.number(), lifeNo: z.number(), kind: z.string(), kindLabel: z.string(), title: z.string(), text: z.string(), related: z.string() })),
  // 第 54 批主线纵深段：U-501 九境节奏锚点（reached 按本世境
  // 界与突破回忆录派生）/ U-502 碎片逐枚叙事（未集到的只给标
  // 题不给文本）/ U-503 时间×地点拼图分布 / U-504 前世尸体现
  // 场（claimed 前不下发留音全文）/ U-506 寻访身世线索进度 /
  // U-508 终局路线 / U-509 纠葛强敌名册 / U-510 三族立场分
  // 章（未解锁不给文本）——数值全部读 story-arc.json 与存档
  // 现算，与服务端结算同源。
  storyArc: z.object({
    anchors: z.array(z.object({ realmIdx: z.number(), realmName: z.string(), title: z.string(), text: z.string(), pressure: z.string(), reached: z.boolean() })),
    shardStories: z.array(z.object({ index: z.number(), title: z.string(), text: z.string(), collected: z.boolean() })),
    puzzle: z.array(z.object({ shardIndex: z.number(), timeLabel: z.string(), locationId: z.string(), locationName: z.string(), note: z.string(), collected: z.boolean(), hereNow: z.boolean() })),
    corpse: z.object({ has: z.boolean(), locationId: z.string(), locationName: z.string(), lifeNo: z.number(), claimed: z.boolean(), hereNow: z.boolean(), logText: z.string() }),
    seek: z.object({
      found: z.number(), total: z.number(), shardEvery: z.number(),
      sites: z.array(z.object({ locationId: z.string(), locationName: z.string(), title: z.string(), text: z.string(), found: z.boolean(), hereNow: z.boolean() })),
    }),
    finale: z.object({
      unlockRealmIdx: z.number(), realmIdx: z.number(), current: z.string(),
      routes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), chosen: z.boolean() })),
    }),
    foes: z.array(z.object({ enemyId: z.string(), enemyName: z.string(), title: z.string(), clue: z.string(), got: z.boolean(), hereNow: z.boolean(), locationsText: z.string() })),
    factions: z.array(z.object({ id: z.string(), name: z.string(), need: z.number(), text: z.string(), unlocked: z.boolean() })),
    // 第 55 批主线续章段（U-511~U-524）：守护目标与断档、
    // 历史大势纪元、后续篇章、倒叙、抉择与声望/结局档、隐
    // 藏终局条件、丹田修复链、巨树终局、死亡对话——全部读
    // story-arc2.json 与存档现算，未解锁文本一律不下发。
    arc2: z.object({
      guard: z.object({ has: z.boolean(), targetId: z.string(), name: z.string(), kindLabel: z.string(), desc: z.string(), status: z.string(), broken: z.boolean(), dc: z.number() }),
      eras: z.object({
        livesPerEra: z.number(), shardGoal: z.number(), currentEraIdx: z.number(), currentEraName: z.string(), currentEraText: z.string(),
        livesIntoEra: z.number(), shardsThisEra: z.number(), biasOrigins: z.array(z.string()),
        records: z.array(z.object({ eraIdx: z.number(), eraName: z.string(), outcomeId: z.string(), outcomeName: z.string(), gained: z.number() })),
      }),
      bonusChapters: z.array(z.object({ id: z.string(), title: z.string(), afterLives: z.number(), text: z.string(), unlocked: z.boolean() })),
      flashbacks: z.array(z.object({ shardNeed: z.number(), title: z.string(), text: z.string(), unlocked: z.boolean() })),
      choices: z.object({
        fame: z.number(), fameTierName: z.string(), dominantStance: z.string(), endingName: z.string(), endingText: z.string(),
        points: z.array(z.object({
          id: z.string(), title: z.string(), text: z.string(), chosenOptionId: z.string(),
          options: z.array(z.object({ id: z.string(), label: z.string(), stance: z.string(), fame: z.number(), chosen: z.boolean() })),
        })),
      }),
      hiddenFinale: z.object({ text: z.string(), ageYears: z.number(), ageNow: z.number(), realmIdxNeed: z.number(), realmIdx: z.number(), attrTotal: z.number(), attrTotalMin: z.number(), ageMet: z.boolean(), realmMet: z.boolean(), attrMet: z.boolean(), touched: z.boolean() }),
      repair: z.object({
        applicable: z.boolean(), stepsDone: z.number(), complete: z.boolean(),
        steps: z.array(z.object({ name: z.string(), desc: z.string(), stones: z.number(), realmMin: z.number(), done: z.boolean(), current: z.boolean() })),
      }),
      finaleGoal: z.object({
        shards: z.number(), totalShards: z.number(), routeChosen: z.boolean(), broken: z.boolean(), rewardPoints: z.number(),
        lore: z.array(z.object({ need: z.number(), title: z.string(), text: z.string(), unlocked: z.boolean() })),
      }),
      deathDialogues: z.array(z.object({ deathNo: z.number(), speaker: z.string(), text: z.string(), unlocked: z.boolean() })),
      deathsSoFar: z.number(),
    }),
    // 第 56 批主线收官段（U-523~U-541）：飞升剧情 / 改写前
    // 世 / 贯穿至宝 / 八大祖符 / 记忆篡改 / 掌门记事册 /
    // 跨轮回爬升线 / 必死节点 / 终局双路线 / 碎片分线 /
    // 隐藏身份加成 / 前世信物 / 代行神职——全部读
    // story-arc3.json 与存档现算，未解锁文本一律不下发。
    arc3: z.object({
      ascension: z.object({ seen: z.boolean(), scenes: z.array(z.object({ title: z.string(), text: z.string() })) }),
      rewritePast: z.object({ done: z.boolean(), shards: z.number(), totalShards: z.number(), title: z.string(), text: z.string() }),
      treasure: z.object({
        name: z.string(), intro: z.string(),
        clues: z.array(z.object({ shardNeed: z.number(), title: z.string(), text: z.string(), unlocked: z.boolean() })),
      }),
      runes: z.object({
        found: z.number(), total: z.number(), completeRewardPoints: z.number(),
        list: z.array(z.object({ id: z.string(), name: z.string(), locationId: z.string(), locationName: z.string(), text: z.string(), found: z.boolean(), hereNow: z.boolean() })),
      }),
      tamper: z.object({ reveals: z.array(z.object({ shardNeed: z.number(), title: z.string(), text: z.string(), unlocked: z.boolean() })) }),
      chronicle: z.object({
        pagesDone: z.number(), total: z.number(), wroteThisLife: z.boolean(),
        pages: z.array(z.object({ title: z.string(), text: z.string(), unlocked: z.boolean() })),
      }),
      climb: z.object({
        peakRealm: z.number(),
        nodes: z.array(z.object({ id: z.string(), name: z.string(), peakRealm: z.number(), text: z.string(), reached: z.boolean() })),
      }),
      doom: z.object({
        has: z.boolean(), nodeId: z.string(), name: z.string(), text: z.string(), broken: z.boolean(), breakText: z.string(),
        breakKind: z.string(), breakDesc: z.string(), deadlineAgeMonths: z.number(), ageMonthsNow: z.number(), monthsLeft: z.number(),
      }),
      grandRoutes: z.object({
        current: z.string(), shardsReady: z.boolean(), routeReady: z.boolean(),
        routes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), chosen: z.boolean() })),
      }),
      shardLines: z.array(z.object({ id: z.string(), name: z.string(), shardFrom: z.number(), shardTo: z.number(), got: z.number(), complete: z.boolean(), identityTitle: z.string(), identityText: z.string() })),
      identityBonus: z.object({
        bonus: z.number(), tierTitle: z.string(),
        tiers: z.array(z.object({ shards: z.number(), bonus: z.number(), title: z.string(), text: z.string(), reached: z.boolean() })),
      }),
      keepsake: z.object({ has: z.boolean(), id: z.string(), name: z.string(), locationId: z.string(), locationName: z.string(), fromLife: z.number(), claimed: z.boolean(), hereNow: z.boolean(), promise: z.string(), text: z.string() }),
      godhood: z.object({
        fragments: z.number(), total: z.number(), sealed: z.boolean(), rewardPoints: z.number(), didThisLife: z.boolean(),
        next: z.object({ name: z.string(), realmMin: z.number(), text: z.string() }),
        list: z.array(z.object({ name: z.string(), realmMin: z.number(), text: z.string(), got: z.boolean() })),
      }),
    }),
  }),
  // 第 14 批跨世谱系段：U-004 本世转世特质 / U-005 传家宝（全表
  // + 取得进度）/ U-006 轮回门票（门票地点 + 征服进度）/ U-010
  // 固定节点寄存 / U-011·U-012 图鉴进度与集满奖励——数值全部
  // 读五张新配置表与存档现算，与服务端结算同源。
  lineage: z.object({
    trait: z.object({ id: z.string(), name: z.string(), desc: z.string(), tier: z.number(), rewardPct: z.number(), penaltyText: z.string() }).nullable(),
    heirlooms: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), owned: z.boolean(), progress: z.number(), need: z.number(), conditionLabel: z.string(), bonusText: z.string() })),
    tickets: z.array(z.object({ locationId: z.string(), locationName: z.string(), mode: z.string(), have: z.number(), need: z.number(), ticketed: z.boolean() })),
    nodeCache: z.object({ has: z.boolean(), itemsText: z.string(), fromLife: z.number(), atNode: z.boolean(), nodeName: z.string() }),
    codices: z.array(z.object({ codex: z.string(), label: z.string(), have: z.number(), total: z.number(), complete: z.boolean(), bonusText: z.string() })),
    codexReward: z.object({ artifactName: z.string(), claimLocationName: z.string(), atClaimLocation: z.boolean(), claimedThisLife: z.boolean(), anyComplete: z.boolean(), slotFree: z.boolean() }),
    // 第 15 批：U-031/U-033/U-034/U-035/U-040/U-041 天赋谱系与道
    // 果段——道果余额与待落定标记、固化命格、固定天赋、成就刻录
    // 与抽奖余次、抽奖天赋库、曾拥有天赋全表（固定候选）、可固
    // 化神通的图鉴功法清单；数值全部读 talent-legacy.json 与存
    // 档现算，与服务端结算同源。
    talentLegacy: z.object({
      daoFruit: z.number(), pendingRootBoost: z.boolean(),
      solidifiedDestiny: z.object({ id: z.string(), name: z.string() }).nullable(),
      currentDestiny: z.object({ id: z.string(), name: z.string() }).nullable(),
      fixedTalent: talentShape.nullable(), fixRequireMarks: z.number(),
      marks: z.number(), marksPerDraw: z.number(), drawsAvailable: z.number(),
      vault: z.array(talentShape), everHeldTalents: z.array(talentShape),
      codexTechniques: z.array(z.object({ id: z.string(), name: z.string(), mastered: z.boolean() })),
    }),
    // 第 19 批：U-053 镇族器物（是否已留下 + 每世解锁文案）与
    // U-061 轮回书持有态——数值读 legacy-paths.json 与存档现算。
    clanRelic: z.object({ owned: z.boolean(), name: z.string(), desc: z.string(), perLifeText: z.string() }),
    reincarnationBook: z.object({ owned: z.boolean(), name: z.string(), desc: z.string(), price: z.number(), carryText: z.string() }),
  }),
  // U-532 灵根档位对照（凡骨/武骨/仙骨三档，current = 本世灵根）。
  rootTiers: z.array(z.object({
    id: z.string(), label: z.string(), desc: z.string(),
    roots: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), current: z.boolean() })),
  })),
  enemiesHere: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), tierName: z.string(), dc: z.number(), feud: z.boolean(), intel: z.object({ fought: z.number(), won: z.number(), habit: z.string(), weakness: z.string() }).nullable() })),
  // U-169 宗门档案（静态配置整形：设定/道统/驻地/疗伤/行事风格/
  // 任务倾向/传承功法；等阶走 sectRanks 段）。
  sectArchive: z.object({ sectName: z.string(), tenet: z.string(), lineage: z.string(), base: z.string(), healing: z.string(), styleName: z.string(), styleDesc: z.string(), taskTendency: z.string(), techniqueNames: z.array(z.string()),
    // 第 30 批 U-160：门派成长路线（专属功法池名称/技能倾向/掉落倾向——均为实结算口径的展示）。
    routeTechniqueNames: z.array(z.string()), routeSkillText: z.string(), routeDropText: z.string(), routeChoreBonus: z.number(), routeDropStonesPct: z.number() }),
  // 第 57 批宗门去留段（U-146/U-147/U-148/U-164/U-181/
  // U-182 + U-054 跨世账）：惩罚记录与再入降阶、冻结功法、
  // 本门绝学学全进度、自创绝技与来源池就绪态、卧底态与目
  // 标表、化名态、跨世重建账与迁徙次数——读 sect-turncoat
  // .json 与存档现算，与服务端结算同源。
  turncoat: z.object({
    betrayalRecords: z.number(), demoteSteps: z.number(),
    frozenTechs: z.array(z.object({ id: z.string(), name: z.string() })),
    routeTechs: z.array(z.object({ id: z.string(), name: z.string(), learned: z.boolean() })),
    canDefect: z.boolean(),
    customArt: z.object({ name: z.string(), bonusPct: z.number(), effectivePct: z.number(), points: z.number(), totalPoints: z.number(), mastered: z.boolean(), sourceNames: z.array(z.string()) }).nullable(),
    artPools: z.array(z.object({ pool: z.string(), poolName: z.string(), techId: z.string(), techName: z.string(), points: z.number(), ready: z.boolean() })),
    artCostPoints: z.number(), artMinPools: z.number(), artReadyPools: z.number(),
    undercover: z.object({
      active: z.boolean(), sectName: z.string(), merit: z.number(), meritNeed: z.number(),
      targets: z.array(z.object({ sectId: z.string(), sectName: z.string(), techniqueName: z.string(), text: z.string() })),
    }),
    alias: z.object({ has: z.boolean(), name: z.string(), rep: z.number(), active: z.boolean(), exposed: z.boolean(), minRealmIdx: z.number() }),
    rebuilds: z.object({ count: z.number(), tierName: z.string(), bonusPct: z.number(), tiers: z.array(z.object({ count: z.number(), name: z.string(), bonusPct: z.number(), reached: z.boolean() })) }),
    migrations: z.number(),
  }),
  // 第 58 批血脉谱系段（U-030/U-036/U-245）：谱系状态、在
  // 世后人名册（代数/资质/特长/余下在世世数）、本世诞育就
  // 绪态与拦截原因、血脉降生继承面——读 bloodline.json 与
  // 存档现算，与服务端结算同源。
  bloodline: z.object({
    active: z.boolean(), broken: z.boolean(), brokenLife: z.number(),
    continuations: z.number(), myGeneration: z.number(),
    descendants: z.array(z.object({
      id: z.string(), name: z.string(), bornLife: z.number(), generation: z.number(),
      aptitudeName: z.string(), specialty: z.string(), spanLeftLives: z.number(),
    })),
    canBeget: z.boolean(), begetBlockedReason: z.string(),
    partnerName: z.string(), partnerBond: z.number(), partnerBondMin: z.number(),
    costStones: z.number(), maxPerLife: z.number(), bornThisLife: z.number(), spanLives: z.number(),
    inheritStones: z.number(), familyRepStart: z.number(), fameStart: z.number(),
  }),
  // 第 58 批传人接力段（U-106）：接力账三张快照与承领进度
  // ——功法逐门（已承领/被冻结标记）、技艺清单、人脉清单。
  heirRelay: z.object({
    has: z.boolean(), heirName: z.string(), fromLife: z.number(),
    techniques: z.array(z.object({ id: z.string(), name: z.string(), points: z.number(), mastered: z.boolean(), claimed: z.boolean(), frozen: z.boolean() })),
    craft: z.array(z.object({ kind: z.string(), label: z.string(), uses: z.number() })),
    craftClaimed: z.boolean(),
    contacts: z.array(z.object({ npcId: z.string(), name: z.string(), kind: z.string(), bond: z.number() })),
    contactsClaimed: z.boolean(),
    allClaimed: z.boolean(),
  }),
  // 第 59 批走火护符段（U-601/U-602）：定魂符持有数与坊市
  // 现价、带伤状态与疗伤余期——读 deviation.json 与角色现
  // 算，与突破结算同源。
  deviation: z.object({
    talismanName: z.string(), talismans: z.number(), talismanPrice: z.number(),
    talismanMaxHeld: z.number(), atMarket: z.boolean(),
    injured: z.boolean(), injuryMonthsLeft: z.number(), injuryMonths: z.number(),
    heavyChancePct: z.number(),
  }),
  // U-080 情报图鉴汇总：已摸清敌手数 / 敌手总数（斗法卡上的逐
  // 敌手情报在 enemiesHere.intel）。
  intelCodex: z.object({ known: z.number(), total: z.number() }),
  // U-170 时效台词：键为 npcId，值为该 NPC 此刻可听的时效台词
  // （无可听时该键缺席）；与该 NPC 互动后服务端标记已听、本世
  // 内同一条不再下发。
  npcGossip: z.record(z.string(), z.object({ id: z.string(), text: z.string() })),
  // U-269/U-271/U-270：好感配置的只读展示段——赠礼增减量、双修
  // 累积门槛（情谊下限 + 赠礼次数）、和解累积门槛（决斗次数）、
  // 递减口径文案；数值全部读 affection.json，与服务端结算同源，
  // 客户端据此置灰高阶互动按钮并写明还差什么。
  // 灵石经济扩展（第 6 批）：起家链（U-287）/跑商报价（U-289，与
  // 结算同源现算）/变现品质价（U-290）/签到保底状态（U-302）/补
  // 给点余次（U-304）/丹药存折（U-305）/合成持有（U-306 走 forge
  // 段）/四类支出（U-310）/配额提示（U-311）/买书指引（U-309）。
  spiritEconomy: z.object({
    stipendStones: z.number(), stipendDone: z.boolean(),
    bait: z.object({ count: z.number(), price: z.number(), gatherHere: z.boolean(), sellHere: z.boolean(), chainGoal: z.number() }),
    trade: z.object({
      holdCap: z.number(),
      goods: z.array(z.object({
        id: z.string(), name: z.string(), held: z.number(),
        buyLocationName: z.string(), sellLocationName: z.string(),
        buyHere: z.boolean(), sellHere: z.boolean(), buyQuote: z.number(), sellQuote: z.number(),
      })),
    }),
    cashPill: z.object({ qualityMult: z.number(), alchemyLevel: z.number(), prices: z.object({ heal: z.number(), cult: z.number(), brk: z.number() }) }),
    supply: z.object({ here: z.boolean(), placeName: z.string(), usesLeft: z.number(), maxPerMonth: z.number(), hpPct: z.number(), stones: z.number(), pillName: z.string(), pillCount: z.number() }),
    pillVault: z.object({ heal: z.number(), cult: z.number(), brk: z.number(), points: z.number(), exchangePoints: z.number(), canExchange: z.boolean() }),
    spending: z.object({ technique: z.number(), artifact: z.number(), pill: z.number(), cave: z.number(), total: z.number() }),
    guide: z.object({ priorityText: z.string(), dynamicHint: z.string() }),
    quota: z.object({ monthsLeft: z.number(), craftRounds: z.number(), breakthroughRounds: z.number(), cultivateRounds: z.number() }),
    // U-481 副职日常签到：当前连续月数、待领档（0 = 无待领）与全档表。
    craftSignin: z.object({
      streak: z.number(), pendingStreak: z.number(),
      tiers: z.array(z.object({ streak: z.number(), stones: z.number(), oreName: z.string(), oreCount: z.number(), reached: z.boolean() })),
    }),
  }),
  // 副职联动（第 10 批）：U-462 总等级→修炼加成 / U-476 炼丹线→
  // 突破加成 / U-467 三线备齐 / U-457 洞府灵气与洞府内副职加成
  // 的只读展示段——数值全部读 craft-links.json 与存档现算，与服
  // 务端结算同源（突破加成已并入 breakthroughCheckParams，预览
  // 与实掷一致）。
  craftLinks: z.object({
    totalLevels: z.number(), synergyPct: z.number(),
    synergyTiers: z.array(z.object({ minTotalLevels: z.number(), cultPct: z.number(), reached: z.boolean() })),
    alchemyLevel: z.number(), alchemyBonus: z.number(),
    readiness: z.object({
      materials: z.boolean(), gear: z.boolean(), pills: z.boolean(),
      count: z.number(), perLineBonus: z.number(), bonus: z.number(),
    }),
    cave: z.object({
      level: z.number(), aura: z.number(), auraThreshold: z.number(),
      atCave: z.boolean(), craftBonusHere: z.number(),
    }),
  }),
  // 第 12 批副职扩展的只读展示段：灵田种植线（U-483/U-477/U-484）/
  // 心得帖（U-488）/凡人职业（U-490）/仙官杂役（U-491）/任务大厅
  // （U-471）/采集制作（U-472）——数值全部读六张新配置表与存档现
  // 算，与服务端结算同源（灵药售价行情 herbSellQuote、掌天瓶灵气
  // bottleAuraNow 均为纯现算、展示与结算同值）。
  sideWorks: z.object({
    herbGarden: z.object({
      atFields: z.boolean(), atMarket: z.boolean(), maxPlots: z.number(),
      herbs: z.array(z.object({
        id: z.string(), name: z.string(), tier: z.number(), desc: z.string(),
        seedCost: z.number(), growMonths: z.number(), yieldCount: z.number(),
        sellQuote: z.number(), pillName: z.string(), held: z.number(),
      })),
      plots: z.array(z.object({
        index: z.number(), herbId: z.string(), name: z.string(),
        monthsLeft: z.number(), mature: z.boolean(),
      })),
      bottle: z.object({
        owned: z.boolean(), price: z.number(), aura: z.number(), auraMax: z.number(),
        ripenMonthsPerAura: z.number(), regenMonths: z.number(),
      }),
      family: z.object({
        rep: z.number(), completed: z.number(),
        offered: z.array(z.object({ id: z.string(), title: z.string(), desc: z.string(), herbName: z.string(), count: z.number(), deadlineMonths: z.number(), stones: z.number(), rep: z.number() })),
        active: z.object({ id: z.string(), title: z.string(), herbName: z.string(), count: z.number(), held: z.number(), monthsLeft: z.number() }).nullable(),
      }),
    }),
    craftPosts: z.object({
      comprehendDc: z.number(), dieFaces: z.number(), refreshMonths: z.number(),
      posts: z.array(z.object({
        id: z.string(), craftKind: z.string(), kindLabel: z.string(), title: z.string(), text: z.string(),
        profGain: z.number(), cooldownLeft: z.number(), bonusProf: z.number(),
      })),
    }),
    mortalJob: z.object({
      has: z.boolean(), id: z.string(), name: z.string(), wage: z.number(), blurb: z.string(),
      npcName: z.string(), workedThisMonth: z.boolean(), here: z.boolean(),
    }),
    official: z.object({
      hasPost: z.boolean(), postId: z.string(), postName: z.string(), choreName: z.string(),
      rep: z.number(), streak: z.number(), workedThisMonth: z.boolean(),
      canApply: z.boolean(), atSect: z.boolean(),
      posts: z.array(z.object({ id: z.string(), name: z.string(), choreName: z.string(), desc: z.string(), stones: z.number(), rep: z.number(), current: z.boolean() })),
      streakTiers: z.array(z.object({ streak: z.number(), bonusStones: z.number(), reached: z.boolean() })),
    }),
    taskHall: z.object({
      atMarket: z.boolean(), maxActive: z.number(), completed: z.number(), failed: z.number(),
      offered: z.array(z.object({ id: z.string(), title: z.string(), desc: z.string(), typeLabel: z.string(), need: z.number(), limitMonths: z.number(), rewardText: z.string() })),
      active: z.array(z.object({ id: z.string(), title: z.string(), typeLabel: z.string(), progress: z.number(), need: z.number(), done: z.boolean(), monthsLeft: z.number(), rewardText: z.string() })),
    }),
    gatherCraft: z.object({
      gatherHere: z.boolean(),
      mats: z.object({ wood: z.number(), stone: z.number() }),
      weapon: z.object({ id: z.string(), name: z.string(), mightBonus: z.number() }),
      recipes: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), kind: z.string(),
        woodCost: z.number(), stoneCost: z.number(), mightBonus: z.number(),
        healPct: z.number(), mpPct: z.number(), held: z.number(), affordable: z.boolean(),
      })),
    }),
  }),
  // 斗法扩展（第 7 批）：翻盘充能（U-333）/战前药囊（U-353）/
  // 虚神界切磋余量（U-360）/蓄力姿态与层数（U-364）/结仇名册
  // （U-366）/针术参数（U-367）的只读展示段——数值全部读
  // combat-arts.json 与存档现算，与服务端结算同源。
  combatArts: z.object({
    artifactCharge: z.number(), artifactChargeMax: z.number(), artifactUsable: z.boolean(),
    satchelMax: z.number(), cultBonusPerPill: z.number(), stackText: z.string(),
    needle: z.object({ bonus: z.number(), mpCost: z.number(), dc: z.number() }),
    sparLeft: z.number(), sparRewardLeft: z.number(), sparMaxPerMonth: z.number(), sparCultWin: z.number(), sparMpCost: z.number(),
    sparFoes: z.array(z.object({ id: z.string(), name: z.string(), tierName: z.string(), dc: z.number() })),
    chargeStance: z.boolean(), chargeCount: z.number(), chargeMax: z.number(), chargeBonusNext: z.number(),
    feuds: z.array(z.object({ id: z.string(), name: z.string() })),
    fortuneText: z.string(),
    // U-347 地牢速通（第 8 批）：进行状态（无进行程时 active=false、
    // floors 为空）、当前投影分（此刻收场的分数，通关投影另加通
    // 关加成不在内——投影按已过层现算）、单人榜历世最佳与计分/
    // 奖励档说明，全部与服务端结算同源（dungeonScoreFor）。
    dungeon: z.object({
      active: z.boolean(), floor: z.number(), floorsTotal: z.number(),
      floors: z.array(z.object({ enemyId: z.string(), name: z.string(), tierName: z.string(), dc: z.number(), cleared: z.boolean(), current: z.boolean() })),
      monthsUsed: z.number(), hpLost: z.number(), projectedScore: z.number(),
      best: z.object({ score: z.number(), lifeNo: z.number(), floors: z.number(), months: z.number() }).nullable(),
      runs: z.number(), scoreText: z.string(),
      rewardTiers: z.array(z.object({ minScore: z.number(), stones: z.number(), cult: z.number() })),
    }),
    // U-359 约战（第 8 批）：当前约战（无时为 null）与规则数值。
    duel: z.object({
      current: z.object({
        enemyId: z.string(), enemyName: z.string(), locationName: z.string(), atLocation: z.boolean(),
        initiator: z.string(), phase: z.string(), deposit: z.number(), monthsLeft: z.number(),
      }).nullable(),
      deposit: z.number(), duelMonths: z.number(), fameSect: z.number(), fameStones: z.number(),
      feudStones: z.number(), loseStones: z.number(), defaultFamePenalty: z.number(),
      foesHere: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
  }),
  affection: z.object({
    giftBond: z.number(),
    dualGateBond: z.number(), dualGateGifts: z.number(), reconcileGateDuels: z.number(),
    decayText: z.string(),
  }),
  // 第 35 批社交生活汇总（服务端按 social-life.json 与存档整
  // 形）：同住对象、传功门槛与代价（U-226 显隐口径）、同住门
  // 槛、委托限期、道侣当前加成（U-221 修炼 %/突破助力）。
  socialLife: z.object({
    cohabitNpcId: z.string(), cohabitName: z.string(),
    cohabitGateBond: z.number(), empowerGateBond: z.number(), empowerCostCult: z.number(),
    commissionMonths: z.number(), partnerCultivatePct: z.number(), partnerBreakthroughBonus: z.number(),
  }),
  // 第 36 批关系路线汇总（服务端按 social-routes.json 与存档
  // 整形）：择线/分化门槛与试点名单、道侣配装档位表、红尘同游
  // 冷却月数、仇敌转道友代价、死亡间隙余次与牵绊结转清单。
  socialRoutes: z.object({
    lineGateBond: z.number(), lineEndingBond: z.number(), pilotNpcIds: z.array(z.string()),
    partnerPathGateBond: z.number(), mortalNpcId: z.string(), mortalCooldownMonths: z.number(),
    gearTiers: z.array(z.object({ tier: z.number(), name: z.string(), cost: z.number(), bonus: z.number() })),
    enemyTurnCostStones: z.number(), enemyTurnNeutralBond: z.number(),
    deathTalksLeft: z.number(), deathTalksTotal: z.number(), gatekeeperName: z.string(),
    intervalCarry: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number() })),
  }),
  // 第 37 批牵绊汇总（服务端按 social-bonds.json 与存档整
  // 形）：跨世牵绊账、死亡节拍器当前档、同行者现状与候选、
  // 赠礼折扣现状、羁绊成长线档位表。
  socialBonds: z.object({
    pastBonds: z.array(z.object({ npcId: z.string(), name: z.string(), fate: z.number(), keepPct: z.number() })),
    deaths: z.number(), deathBeatBonus: z.number(), deathBeatLine: z.string(),
    companionNpcId: z.string(), companionName: z.string(), companionBonus: z.number(),
    companionCandidates: z.array(z.object({ npcId: z.string(), name: z.string() })),
    giftDiscountPct: z.number(),
    bondLevels: z.array(z.object({ level: z.number(), name: z.string() })),
  }),
  // 第 38 批跨世与常驻汇总（服务端按 social-legacy.json 与存
  // 档整形）：常驻者与服务、残魂导师、祭灵庇护、复活执念、
  // 待送葬名单、家族凝聚、同参绑定——与服务端守卫同源。
  socialLegacy: z.object({
    residents: z.array(z.object({ npcId: z.string(), name: z.string(), service: z.string(), serviceName: z.string(), taskDone: z.boolean() })),
    rescueLocations: z.array(z.string()), rescueChancePct: z.number(), rescueRemaining: z.number(),
    mentor: z.object({ awakened: z.boolean(), name: z.string(), level: z.number(), guides: z.number(), awakenStones: z.number(), cooldownLeft: z.number() }),
    sanctuary: z.object({ name: z.string(), active: z.boolean(), monthsLeft: z.number(), offerStones: z.number(), guideCooldownLeft: z.number() }),
    obsession: z.object({ npcId: z.string(), name: z.string(), cultPenaltyPct: z.number(), resolveStones: z.number() }).nullable(),
    deadNpcs: z.array(z.object({ npcId: z.string(), name: z.string() })),
    funerals: z.array(z.object({ npcId: z.string(), name: z.string(), kind: z.string(), bond: z.number(), karma: z.number(), shard: z.boolean() })),
    cohesion: z.number(), cohesionMax: z.number(),
    coparam: z.object({ npcId: z.string(), name: z.string(), cultPct: z.number(), cooldownLeft: z.number(), maxPct: z.number() }),
    legacyCultPct: z.number(),
  }),
  // 第 39 批社交动态汇总（服务端按 social-dynamics.json 与存
  // 档整形）：前世显形账、势力好感档、阵营结盟与援手、重逢
  // 评分、跨世师父、避世高人——与服务端守卫同源。
  socialDynamics: z.object({
    appearances: z.array(z.object({ kind: z.string(), npcId: z.string(), name: z.string(), lifeNo: z.number(), stones: z.number(), metThisLife: z.boolean() })),
    standing: z.object({ power: z.number(), friendDelta: z.number(), enemyDelta: z.number(), appliedFriend: z.number(), appliedEnemy: z.number(), pending: z.boolean() }),
    factions: z.array(z.object({ id: z.string(), name: z.string(), memberNames: z.array(z.string()), metCount: z.number(), avgBond: z.number(), gateAvgBond: z.number(), allied: z.boolean(), opposedAllied: z.boolean(), aidStones: z.number(), aidCult: z.number(), aidCooldownLeft: z.number() })),
    reunionScore: z.number(), reunionPointsPerStep: z.number(),
    masterLegacy: z.object({ npcId: z.string(), name: z.string(), lives: z.number(), lastBond: z.number(), metThisLife: z.boolean() }).nullable(),
    masterSlideGateBond: z.number(),
    secluded: z.array(z.object({ npcId: z.string(), name: z.string(), unlocked: z.boolean(), met: z.boolean(), shardGate: z.number(), shards: z.number(), tokenName: z.string(), hasToken: z.boolean() })),
  }),
  // 第 40 批社交圈层汇总（服务端按 social-circle.json 与存档
  // 整形）：道友群（U-261：声望/本期消息/在办委托与可交付状
  // 态）、灵修递进链（U-266：逐对象的阶段/情谊/三段任务进
  // 度/下一阶段门槛）、燃命对象（U-267）——与服务端守卫同源。
  socialCircle: z.object({
    fame: z.number(),
    feedKey: z.string(), feedCurrent: z.boolean(),
    feed: z.array(z.object({ id: z.string(), npcId: z.string(), posterName: z.string(), kind: z.string(), text: z.string(), itemName: z.string(), acted: z.boolean(), taskName: z.string(), taskNeedText: z.string(), taskRewardText: z.string(), taskMinFame: z.number() })),
    task: z.object({ taskId: z.string(), name: z.string(), needText: z.string(), owned: z.number(), needCount: z.number(), canDeliver: z.boolean(), monthsLeft: z.number(), rewardText: z.string() }).nullable(),
    tames: z.array(z.object({ beastId: z.string(), name: z.string(), form: z.string(), stage: z.number(), stageName: z.string(), bond: z.number(), feeds: z.number(), journeys: z.number(), gifts: z.number(), feedNeed: z.number(), journeyNeed: z.number(), giftNeed: z.number(), stage1BondGate: z.number(), stage2BondGate: z.number(), stage3BondGate: z.number(), feedHerbName: z.string(), feedHerbOwned: z.number(), giftCostStones: z.number(), togetherCooldownLeft: z.number(), wish1: z.string(), wish2: z.string(), wish3: z.string() })),
    sacrificedForName: z.string(),
    dualAwakenMaxBond: z.number(), dualResolveGate: z.number(),
    sacrificeLifespanYears: z.number(), sacrificeCultPct: z.number(), sacrificePartnerMinBond: z.number(),
  }),
  // 第 41 批产业经营汇总（服务端按 economy-assets.json 与存档
  // 整形）：灵田经营（U-274）/ 灵鱼塘（U-275）/ 商铺（U-276：
  // 等级/库存/容量/维护费）/ 矿脉（U-277）/ 轮换系数（U-278：
  // 四链连营与系数）/ 加工配方（U-286）/ 采集衰减（U-288）——
  // 与服务端守卫与月结同源。
  economyAssets: z.object({
    farm: z.object({ level: z.number(), nextCost: z.number(), yieldPct: z.number(), extraPlots: z.number(), multPct: z.number(), highTier: z.number(), highTierFarmLevel: z.number() }),
    fish: z.object({ pondCount: z.number(), pondMonthsLeft: z.number(), fryCost: z.number(), fryCount: z.number(), cycleMonths: z.number(), sellPerFish: z.number(), spiritFish: z.number(), multPct: z.number(), atFalls: z.boolean() }),
    shop: z.object({
      level: z.number(), nextCost: z.number(), capacity: z.number(), upkeep: z.number(), pricePct: z.number(), multPct: z.number(), atMarket: z.boolean(),
      stock: z.array(z.object({ kind: z.string(), id: z.string(), name: z.string(), count: z.number(), unitPrice: z.number(), held: z.number() })),
      stockUnits: z.number(),
    }),
    mine: z.object({ active: z.boolean(), depletion: z.number(), buyCost: z.number(), monthlyText: z.string(), multPct: z.number(), atWilds: z.boolean() }),
    rotation: z.array(z.object({ chain: z.string(), name: z.string(), streak: z.number(), multPct: z.number() })),
    crafting: z.object({ recipes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), inputText: z.string(), canMake: z.boolean(), blockText: z.string(), sellPrice: z.number(), held: z.number(), inputHeld: z.number() })) }),
    gather: z.object({ atGatherLoc: z.boolean(), locName: z.string(), minePct: z.number(), herbPct: z.number(), locationNames: z.string() }),
  }),
  // 第 42 批洞府经营汇总（服务端按 cave-realm.json 与存档整
  // 形）：灵脉分层（U-279：当前层/加成/下一层价目与材料/空间
  // 上限）/ 独立空间（U-280：等级/扩建价目/三项上限）/ 转化炉
  // （U-281：在炼状态与可投材料清单——按当刻灵脉层现算两向
  // 产出率，与服务端锁定同源）/ 产材料（U-282：周期与下批
  // 倒计时、聚灵阵成长加速）/ 离线修为（U-283：费率与封顶）。
  caveRealm: z.object({
    atCave: z.boolean(),
    vein: z.object({ level: z.number(), name: z.string(), cultPct: z.number(), capTier: z.number(), nextName: z.string(), nextCost: z.number(), nextOreText: z.string(), nextOreHeld: z.number(), nextOreCount: z.number(), capBlocked: z.boolean(), maxed: z.boolean() }),
    space: z.object({ level: z.number(), name: z.string(), nextName: z.string(), nextCost: z.number(), nextOreText: z.string(), nextOreHeld: z.number(), nextOreCount: z.number(), maxed: z.boolean(), yieldBonusPct: z.number() }),
    convert: z.object({
      active: z.boolean(), itemText: z.string(), toKind: z.string(), amount: z.number(), monthsLeft: z.number(), cycleMonths: z.number(), ratePct: z.number(), maxItems: z.number(),
      items: z.array(z.object({ id: z.string(), name: z.string(), kind: z.string(), held: z.number(), stonesPer: z.number(), cultPer: z.number() })),
    }),
    produce: z.object({ active: z.boolean(), cycleMonths: z.number(), monthsLeft: z.number(), text: z.string(), arrayGrowthPct: z.number() }),
    offline: z.object({ active: z.boolean(), ratePerHour: z.number(), capHours: z.number(), text: z.string() }),
  }),
  // 第 43 批交易/钱庄/赌坊汇总（服务端按 trade-bank.json 与
  // 存档整形）：可交易物（持有/参考价）/ 挂单（U-291/U-293：
  // 渠道/定价/参考价/剩余月数）/ 拍卖（U-292：本期拍品/起拍
  // 价/我的出价与冻结）/ 钱庄（U-294 活期余额与利率、U-295
  // 定期存单与到期利、U-296 转账上限费率与可转账 NPC）/ 赌
  // 坊（U-297：本月轮换赌局与下注额）/ 赌石（U-298：源石价
  // 目与鉴别加成）/ 议价（U-299：商人状态）/ 易物（U-300：
  // 交易方/地点/好感/本月可易与各桩交换的给付与所得文案）。
  tradeBank: z.object({
    atMarket: z.boolean(),
    items: z.array(z.object({ itemKind: z.string(), itemId: z.string(), name: z.string(), held: z.number(), refValue: z.number() })),
    listings: z.array(z.object({ id: z.number(), kind: z.string(), name: z.string(), price: z.number(), refValue: z.number(), monthsLeft: z.number() })),
    hall: z.object({ count: z.number(), max: z.number(), feePct: z.number(), shelfMonths: z.number() }),
    auction: z.object({ itemText: z.string(), startPrice: z.number(), monthsLeft: z.number(), myBid: z.number(), myFrozen: z.number(), feePct: z.number() }),
    bank: z.object({
      demand: z.number(), demandPct: z.number(), fixedAmount: z.number(), fixedYears: z.number(), fixedMonthsLeft: z.number(), fixedMatureGain: z.number(), fixedPct: z.number(),
      transferCap: z.number(), transferFeePct: z.number(), npcs: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number() })),
      hasSect: z.boolean(), familyRep: z.number(),
    }),
    gamble: z.object({ gameName: z.string(), winPct: z.number(), payoutPct: z.number(), minBet: z.number(), maxBet: z.number(), monthBet: z.number(), monthCap: z.number() }),
    gstone: z.object({ stones: z.array(z.object({ id: z.string(), name: z.string(), price: z.number() })), identifyBonus: z.number(), commonDc: z.number(), rareDc: z.number() }),
    haggle: z.object({ angryMonthsLeft: z.number(), dc: z.number(), bonus: z.number(), successPct: z.number(), failPct: z.number() }),
    barter: z.array(z.object({
      id: z.string(), name: z.string(), locName: z.string(), atLoc: z.boolean(), trades: z.number(), canTrade: z.boolean(),
      offers: z.array(z.object({ idx: z.number(), giveText: z.string(), getText: z.string(), canAfford: z.boolean() })),
    })),
  }),
  // 第 44 批坊市经营与经济尾段汇总（服务端按 market-hall
  // .json 与存档整形）：黑河坊（U-301：等级/摊位/月租/升级
  // 价）/ 休息点兑换（U-307：兑换包与本地点比率）/ 贡献兑
  // 换（U-308：兑换牌与已得熟练）/ 贸易外交（U-313：三桩
  // 周旋的价目）/ 月度预算（U-314：当前分配与月拨上限）/
  // 转生资本（U-320：资本账/目标/兑换传承点）/ 轮回标价
  // （U-319：费用明示）。
  marketHall: z.object({
    atMarket: z.boolean(),
    hasSect: z.boolean(),
    prestige: z.number(),
    hall: z.object({ level: z.number(), maxLevel: z.number(), nextCost: z.number(), stalls: z.number(), rentPerMonth: z.number() }),
    exchange: z.object({ ratePct: z.number(), packs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })) }),
    recipes: z.array(z.object({ id: z.string(), name: z.string(), contribCost: z.number(), effectText: z.string() })),
    diplomacy: z.object({ influenceStones: z.number(), influenceGain: z.number(), intelCost: z.number(), supportStones: z.number(), supportContrib: z.number(), intel: z.number() }),
    budget: z.object({ monthlyCap: z.number(), alloc: z.object({ cult: z.number(), disciple: z.number(), cave: z.number() }).nullable() }),
    capital: z.object({ fund: z.number(), target: z.number(), legacyReward: z.number() }),
    fee: z.number(),
  }),
  // 第 45 批副货币三件套与成就点汇总（服务端按 sub-
  // currencies.json 与存档整形）：气运（U-315：余额/纳贡
  // 价与月限/国库兑换牌）/ 神位（U-316：神位/俸禄/香火/
  // 受封门槛/香火兑换牌）/ 名望（U-317：余额/当月入账与
  // 月封顶/限定兑换池）/ 跌落开局（U-318：标记与跌落前
  // 境界）/ 成就（U-321：跨世成就点池/兑换率/本世已点亮
  // 与全部成就的达成进度）。
  subCurrencies: z.object({
    luck: z.object({
      balance: z.number(), tributeStonesPerLuck: z.number(), tributeMonthLeft: z.number(),
      exchange: z.array(z.object({ id: z.string(), name: z.string(), cost: z.number(), text: z.string(), affordable: z.boolean() })),
    }),
    god: z.object({
      rank: z.number(), rankName: z.string(), incense: z.number(), atTemple: z.boolean(),
      stipendStones: z.number(), incensePerMonth: z.number(),
      next: z.object({ name: z.string(), realmOk: z.boolean(), karmaOk: z.boolean(), minKarma: z.number() }).nullable(),
      exchange: z.array(z.object({ id: z.string(), name: z.string(), cost: z.number(), text: z.string(), affordable: z.boolean() })),
    }),
    fame: z.object({
      balance: z.number(), monthGain: z.number(), monthlyCap: z.number(),
      exchange: z.array(z.object({ id: z.string(), name: z.string(), cost: z.number(), text: z.string(), affordable: z.boolean() })),
    }),
    fallOpen: z.object({ active: z.boolean(), fromRealmName: z.string(), wageMult: z.number() }),
    achievements: z.object({
      points: z.number(), exchangeRate: z.number(), litCount: z.number(), total: z.number(),
      list: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), points: z.number(), lit: z.boolean(), progressText: z.string() })),
    }),
  }),
  // 第 46 批斗法构筑（U-339/U-334/U-330/U-336/U-338/U-335/
  // U-337/U-332）：丹田（格数/装配/流派）、站位、套装件数、
  // 招式卡池、经脉内功与内伤、助战候选与预约、通天塔层数
  // ——全部服务端按 combat-build.json 整形下发，客户端只展
  // 示与发 combatBuild 动作。
  combatBuild: z.object({
    dantian: z.object({
      capacity: z.number(), used: z.number(), school: z.string(),
      techs: z.array(z.object({ id: z.string(), name: z.string(), school: z.string(), grids: z.number(), inDantian: z.boolean(), isMain: z.boolean() })),
    }),
    stance: z.object({ current: z.string(), natural: z.string(), switched: z.boolean(), counterBonus: z.number(), counteredPenalty: z.number(), beatsText: z.string() }),
    sets: z.array(z.object({ id: z.string(), name: z.string(), count: z.number(), total: z.number(), bonus: z.number(), comboName: z.string(), comboActive: z.boolean(), piecesText: z.string() })),
    cards: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), unlockRealmIdx: z.number(), unlocked: z.boolean(), active: z.boolean() })),
    meridian: z.object({
      activeId: z.string(), injuryMonthsLeft: z.number(), injuryPenalty: z.number(), healPills: z.number(),
      list: z.array(z.object({ id: z.string(), name: z.string(), reqRealmIdx: z.number(), bonus: z.number(), overRealm: z.boolean(), active: z.boolean() })),
    }),
    assist: z.object({
      pending: z.object({ name: z.string(), bonus: z.number(), comboName: z.string() }).nullable(),
      candidates: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number(), chancePct: z.number(), bonus: z.number(), cooldownMonthsLeft: z.number(), comboName: z.string() })),
    }),
    tower: z.object({ floor: z.number(), nextName: z.string(), nextTier: z.number(), nextStones: z.number(), nextCult: z.number() }),
    // 第 67 批回合制斗法（U-329/U-341/U-616）：五行相生
    // 相克表、回合结构、五种战术（当前角色口径的出手五
    // 行与加成预览）与最近一场回合制斗法的完整战报。
    turns: z.object({
      roundsToWin: z.number(), maxRounds: z.number(), mpCostPerRound: z.number(),
      counterBonus: z.number(), counteredPenalty: z.number(), feedBonus: z.number(), drainedPenalty: z.number(),
      elements: z.array(z.object({ name: z.string(), beats: z.string(), generates: z.string() })),
      tacticId: z.string(),
      tactics: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), active: z.boolean(), elementText: z.string(), flatText: z.string(), adjustText: z.string() })),
      lastBattle: z.object({
        enemyName: z.string(), tacticName: z.string(), success: z.boolean(),
        playerWins: z.number(), enemyWins: z.number(), turnaroundUsed: z.boolean(),
        playerPoolLeft: z.number(), enemyPoolLeft: z.number(), mpSpent: z.number(), summary: z.string(),
        rounds: z.array(z.object({ round: z.number(), playerElement: z.string(), enemyElement: z.string(), relationText: z.string(), modifier: z.number(), dice: z.number(), total: z.number(), dc: z.number(), win: z.boolean(), damage: z.number(), playerPool: z.number(), enemyPool: z.number(), note: z.string() })),
      }).nullable(),
    }),
  }),
  // 第 47 批斗法进阶（U-344/U-343/U-345/U-346/U-348/U-350/
  // U-351）：法宝词条、Boss 分层、双流派配招、六属性配点、
  // 流派卡组、出战搭配、器灵器魂——全部服务端按 combat-
  // build.json 整形下发，客户端只展示与发 combatAdvance。
  combatAdvance: z.object({
    artifactTags: z.object({ artifactName: z.string(), tagsText: z.string(), school: z.string() }),
    bosses: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), reqRealmIdx: z.number(), unlocked: z.boolean(), cooldownMonthsLeft: z.number(), needsAssist: z.boolean(), hasAssist: z.boolean(), rewardStones: z.number(), rewardCult: z.number() })),
    dual: z.object({
      slots: z.number(), selected: z.array(z.string()), synergyBonus: z.number(), synergyActive: z.boolean(),
      skills: z.array(z.object({ id: z.string(), name: z.string(), school: z.string(), bonus: z.number(), desc: z.string(), selected: z.boolean() })),
    }),
    six: z.object({
      points: z.number(), allocated: z.number(),
      attrs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), value: z.number() })),
      effects: z.object({ bonus: z.number(), dmgReducePct: z.number(), winStonesPct: z.number(), winCultPct: z.number() }),
    }),
    deck: z.object({
      mainId: z.string(), auxId: z.string(), drawCount: z.number(), totalCards: z.number(), auxCards: z.number(),
      mains: z.array(z.object({ id: z.string(), name: z.string(), beats: z.string(), losesTo: z.string(), cardsText: z.string(), active: z.boolean() })),
      auxes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), active: z.boolean() })),
    }),
    loadout: z.object({
      artifactName: z.string(), runeId: z.string(), shenId: z.string(), switched: z.boolean(), linkName: z.string(), linkDesc: z.string(),
      runes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), active: z.boolean() })),
      shentongs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), active: z.boolean() })),
    }),
    spirit: z.object({
      artifactName: z.string(), bound: z.boolean(), awakened: z.boolean(), soulLevel: z.number(), soulMaxLevel: z.number(), soulBonus: z.number(),
      awakenCost: z.number(), awakenDc: z.number(), triggerChancePct: z.number(), triggerBonus: z.number(),
      temperOreName: z.string(), temperOreNeed: z.number(), temperOreOwned: z.number(), temperStoneCost: z.number(),
    }),
  }),
  // 第 48 批斗法宿命（U-365/U-352/U-354/U-356/U-357/
  // U-358/U-362/U-368）：宿敌、宿命之战、连锁词条、词条
  // 拼装、以命换能、九剑夺宝、非战斗分支、胜利反噬——
  // 全部服务端按 combat-build.json 的 fate 节整形下发。
  combatFate: z.object({
    nemesis: z.object({ npcId: z.string(), name: z.string(), title: z.string(), hate: z.number(), progress: z.number(), mainlineWins: z.number(), wins: z.number(), losses: z.number(), might: z.number(), rewardStones: z.number(), rewardCult: z.number() }),
    destiny: z.object({ done: z.boolean(), due: z.boolean(), triggerAge: z.number(), ageYears: z.number(), warnYears: z.number(), rewardStones: z.number(), rewardCult: z.number() }),
    chains: z.array(z.object({ id: z.string(), name: z.string(), needsText: z.string(), bonus: z.number(), desc: z.string(), active: z.boolean() })),
    assembly: z.object({
      carrierId: z.string(), coreId: z.string(), modId: z.string(), bonus: z.number(), synergyName: z.string(),
      carriers: z.array(z.object({ id: z.string(), name: z.string(), bonus: z.number(), desc: z.string(), active: z.boolean() })),
      cores: z.array(z.object({ id: z.string(), name: z.string(), bonus: z.number(), desc: z.string(), active: z.boolean() })),
      mods: z.array(z.object({ id: z.string(), name: z.string(), bonus: z.number(), desc: z.string(), active: z.boolean() })),
      synergiesText: z.string(),
    }),
    lifeTrade: z.object({ armed: z.boolean(), bonus: z.number(), dmgReducePct: z.number(), costsText: z.string() }),
    treasure: z.object({ entryFee: z.number(), cooldownMonthsLeft: z.number(), opponentCount: z.number(), ranksText: z.string() }),
    parley: z.object({
      talkCost: z.number(), talkDc: z.number(), talkReward: z.number(), intimidateDc: z.number(), intimidateReward: z.number(), allyCost: z.number(), allyDc: z.number(), allyBonus: z.number(), failMightAdd: z.number(),
      enemies: z.array(z.object({ id: z.string(), name: z.string(), tier: z.number(), intimidatedMonthsLeft: z.number() })),
    }),
    backlash: z.object({ kind: z.string(), monthsLeft: z.number(), chancePct: z.number(), cultBurst: z.number(), demonBonus: z.number(), huntedPenalty: z.number(), mediateCost: z.number(), secludeCostCult: z.number() }),
    // 第 49 批斗法终局（U-369/U-370/U-372/U-373）：惨胜抉择 /
    // 假死残存 / 燃命救人 / 斗剑大会 / 本命法宝特效。
    finale: z.object({
      pyrrhic: z.object({ pending: z.boolean(), stones: z.number(), cult: z.number(), enemyName: z.string(), cultKeepPct: z.number(), durationMonths: z.number(), maxPerLife: z.number(), used: z.number(), combatPenalty: z.number() }),
      feigned: z.object({ active: z.boolean(), monthsLeft: z.number() }),
      burn: z.object({ targets: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number(), peril: z.number(), lifeYears: z.number(), cultCost: z.number(), karma: z.number(), bondGain: z.number() })) }),
      swordMeet: z.object({ entryFee: z.number(), rounds: z.number(), monthsLeft: z.number(), cycleMonths: z.number(), titles: z.number(), rewardsText: z.string() }),
      natal: z.object({ artifactName: z.string(), kind: z.string(), kindName: z.string(), level: z.number(), amount: z.number() }),
    }),
  }),
  // 第 50 批探索前沿整形段：四界与立场（U-443）/ 姿态
  // （U-444）/ 身份职业路线（U-445/U-446/U-447）/ 前传推演
  // （U-448）/ 险地手记（U-449）/ 旅行误入（U-450）/ 图谱
  // 试点（U-452）/ 内容库注册表（U-453）——数值全部来自
  // explore-frontier.json 与角色当前状态，客户端只展示与
  // 发动作。
  exploreFrontier: z.object({
    realm: z.object({
      currentId: z.string(), currentName: z.string(), shiftMonths: z.number(),
      realms: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), current: z.boolean(), hereText: z.string() })),
      meets: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number(), stance: z.string(), stanceName: z.string(), met: z.boolean() })),
    }),
    posture: z.object({ current: z.string(), lowName: z.string(), lowDesc: z.string(), highName: z.string(), highDesc: z.string(), ambushMult: z.number() }),
    identity: z.object({ id: z.string(), name: z.string(), desc: z.string(), guard: z.boolean(), professionName: z.string(), commissionKind: z.string(), bonusStones: z.number(), friendName: z.string(), pathTag: z.string(), favoredText: z.string(), hiddenPct: z.number() }),
    prequel: z.object({ heroName: z.string(), step: z.number(), totalSteps: z.number(), wins: z.number(), done: z.boolean(), stepTitle: z.string(), stepText: z.string(), options: z.array(z.object({ label: z.string(), dc: z.number() })) }),
    perilNotes: z.array(z.object({ locationId: z.string(), locationName: z.string(), notes: z.number(), discount: z.number() })),
    wander: z.object({ feeStones: z.number(), chainLength: z.number(), left: z.number() }),
    passage: z.object({ activeNode: z.string(), nodeCount: z.number(), chancePct: z.number() }),
    libraries: z.array(z.object({ id: z.string(), name: z.string(), count: z.number(), note: z.string() })),
  }),
  // 第 51 批副职行会整形段：三线牵制（U-454）/ 双向解锁
  // （U-455）/ 职位分工（U-458）/ 作坊工匠（U-459）/ 契约
  // 生物（U-460）/ 专属卡池（U-461）/ 自研丹方（U-463）/
  // 日程制（U-465）——数值全部来自 craft-guild.json 与角色
  // 当前状态现算，客户端只展示与发动作。
  craftGuild: z.object({
    triLine: z.object({ strain: z.number(), threshold: z.number(), cap: z.number(), yieldPct: z.number(), broke: z.boolean(), critical: z.boolean(), realmRelief: z.boolean() }),
    unlocks: z.object({
      totalUses: z.number(), cultPctNow: z.number(),
      craftTiers: z.array(z.object({ id: z.string(), label: z.string(), totalUses: z.number(), cultPct: z.number(), reached: z.boolean(), claimed: z.boolean() })),
      realmOutputs: z.array(z.object({ id: z.string(), label: z.string(), realmIdx: z.number(), reached: z.boolean(), claimed: z.boolean() })),
    }),
    posts: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), wagePerMonth: z.number(), yieldText: z.string(), assignee: z.string(), assigneeName: z.string() })),
    hireLevel: z.number(), monthlyYieldCap: z.number(),
    disciples: z.array(z.object({ id: z.string(), name: z.string(), level: z.number() })),
    workshop: z.object({ built: z.boolean(), buildCost: z.number(), artisan: z.boolean(), wagePerMonth: z.number(), research: z.number(), researchMax: z.number(), researchCost: z.number(), discountPct: z.number(), batchMax: z.number(), batchKinds: z.array(z.object({ pill: z.string(), name: z.string(), unitCost: z.number() })) }),
    beast: z.object({ contracted: z.boolean(), speciesId: z.string(), speciesName: z.string(), kindLabel: z.string(), level: z.number(), assists: z.number(), yieldPerMonth: z.number(), contractCost: z.number(), species: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), kindLabel: z.string() })) }),
    pools: z.object({ bonus: z.number(), notes: z.array(z.string()), pools: z.array(z.object({ craftKind: z.string(), poolName: z.string(), level: z.number(), unlocked: z.boolean(), cards: z.array(z.object({ name: z.string(), desc: z.string() })) })), comboName: z.string() }),
    recipes: z.object({ costStones: z.number(), craftCost: z.number(), book: z.array(z.object({ idx: z.number(), name: z.string(), tier: z.number(), kind: z.string(), amount: z.number() })), tiers: z.array(z.object({ tier: z.number(), minRealmIdx: z.number(), unlocked: z.boolean(), kinds: z.array(z.object({ kind: z.string(), name: z.string(), amount: z.number() })) })), pills: z.array(z.object({ idx: z.number(), name: z.string(), kind: z.string(), amount: z.number(), count: z.number() })) }),
    schedule: z.object({ current: z.string(), year: z.number(), focuses: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), active: z.boolean() })) }),
  }),
  // 第 52 批副职精进整形段：八门杂学（U-466）/ 随身洞天
  // （U-468）/ 十项技能（U-473）/ 副职战斗牌（U-474）/ 手
  // 动炼制（U-475）/ 丹药兑换（U-478）/ 制符（U-479）/ 钻
  // 研炼灵（U-480）——数值全部来自 craft-paths.json 与角色
  // 当前状态现算，客户端只展示与发动作。
  craftPaths: z.object({
    misc: z.object({
      costStones: z.number(),
      arts: z.array(z.object({ id: z.string(), name: z.string(), uses: z.number(), level: z.number(), nextLevelAt: z.number(), yieldText: z.string(), stock: z.number(), sellPrice: z.number() })),
    }),
    grotto: z.object({
      owned: z.boolean(), obtainCost: z.number(), level: z.number(), qi: z.number(), qiCap: z.number(), qiPerMonth: z.number(),
      upgradeCost: z.number(), maxLevel: z.number(),
      conversions: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), qiCost: z.number() })),
    }),
    skills: z.object({
      practiceCost: z.number(), maxLevel: z.number(), tierEvery: z.number(),
      list: z.array(z.object({ id: z.string(), name: z.string(), uses: z.number(), level: z.number(), tier: z.number(), rewardText: z.string(), nextLevelAt: z.number() })),
    }),
    battleCards: z.object({
      auxMax: z.number(), mainDeckSize: z.number(), selected: z.array(z.string()),
      bonus: z.number(), dmgReducePct: z.number(), winStonesPct: z.number(),
      cards: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), inDeck: z.boolean(), active: z.boolean() })),
    }),
    manual: z.object({
      costStones: z.number(), dc: z.number(), stepNames: z.array(z.string()),
      session: z.object({ kind: z.string(), kindName: z.string(), step: z.number(), passes: z.number(), nextStep: z.string() }).nullable(),
      kinds: z.array(z.object({ kind: z.string(), name: z.string(), amount: z.number() })),
    }),
    barter: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), giveText: z.string(), getText: z.string(), affordable: z.boolean() })),
    talismans: z.object({
      armMax: z.number(), armed: z.array(z.string()), bonus: z.number(), dmgReducePct: z.number(),
      list: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), tier: z.number(), costStones: z.number(), dc: z.number(), sellPrice: z.number(), stock: z.number(), healAmount: z.number() })),
    }),
    refine: z.object({
      researchCost: z.number(), masteryCap: z.number(), masteryBonusPerPoint: z.number(),
      mastery: z.array(z.object({ kind: z.string(), name: z.string(), points: z.number() })),
      artifactName: z.string(), refineTier: z.number(), refineMax: z.number(), refineCost: z.number(), refineBonus: z.number(),
      pillRefineCost: z.number(), pillRefinePctPerTier: z.number(),
      pillRefines: z.array(z.object({ name: z.string(), tier: z.number(), amount: z.number(), effectiveAmount: z.number() })),
    }),
  }),
  // 第 53 批副职纵深整形段：御兽（U-485）/ 卜卦（U-487）/
  // 医术（U-489）/ 散修闭环（U-492）/ 先经营（U-493）/ 主
  // 修（U-494）/ 行商（U-496）/ 炼丹深度（U-498）/ 锻造深
  // 度（U-499）——数值全部来自 craft-depth.json 与角色当前
  // 状态现算，客户端只展示与发动作。
  craftDepth: z.object({
    beast: z.object({
      tamed: z.boolean(), speciesId: z.string(), speciesName: z.string(), kindLabel: z.string(),
      fed: z.number(), level: z.number(), maxLevel: z.number(), nextLevelAt: z.number(),
      combatBonus: z.number(), focusLevel: z.number(), focusActive: z.boolean(),
      tameCost: z.number(), feedCost: z.number(), rationHerbs: z.number(), herbName: z.string(), herbHeld: z.number(),
      species: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), kindLabel: z.string() })),
    }),
    divination: z.object({
      costStones: z.number(), dc: z.number(), count: z.number(),
      wardActive: z.boolean(), wardMonthsLeft: z.number(), wardMonths: z.number(), lastReveal: z.string(),
    }),
    medic: z.object({
      dc: z.number(), unlockBond: z.number(), reconcileCost: z.number(),
      targets: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number(), unlocked: z.boolean(), hasCommission: z.boolean() })),
      feuds: z.array(z.object({ npcId: z.string(), name: z.string(), bond: z.number() })),
    }),
    cycle: z.object({
      earned: z.number(), stipendCap: z.number(),
      routes: z.array(z.object({ id: z.string(), name: z.string(), costStones: z.number(), yieldStones: z.number(), net: z.number(), runs: z.number() })),
      pillPrices: z.object({ heal: z.number(), cult: z.number() }),
    }),
    opener: z.object({
      mode: z.string(), costPerYear: z.number(), yieldPerYear: z.number(),
      years: z.number(), stonesIn: z.number(), thresholdYears: z.number(), thresholdStones: z.number(),
      cultPct: z.number(), active: z.boolean(),
    }),
    mainCraft: z.object({
      current: z.string(), crowned: z.boolean(), endpointUses: z.number(),
      bonusPct: z.number(), offPct: z.number(),
      kinds: z.array(z.object({ kind: z.string(), label: z.string(), uses: z.number(), level: z.number(), yieldPct: z.number(), isMain: z.boolean() })),
    }),
    peddle: z.object({
      runs: z.number(), bondPerTrade: z.number(),
      trades: z.array(z.object({ id: z.string(), name: z.string(), giveText: z.string(), getStones: z.number(), affordable: z.boolean() })),
    }),
    alchemyDepth: z.object({
      dc: z.number(), stage: z.number(), stageName: z.string(),
      stages: z.array(z.object({ stage: z.number(), name: z.string(), minLevel: z.number(), unlocked: z.boolean() })),
      qualityNames: z.array(z.string()),
      materials: z.array(z.object({ id: z.string(), name: z.string() })),
      freeMixCost: z.number(),
      recipes: z.array(z.object({ id: z.string(), name: z.string(), kind: z.string(), amount: z.number(), costStones: z.number(), minStage: z.number(), unlocked: z.boolean(), comboText: z.string() })),
      pills: z.array(z.object({ name: z.string(), kind: z.string(), amount: z.number(), qualityIdx: z.number(), qualityName: z.string(), count: z.number() })),
    }),
    forgeDepth: z.object({
      backfireCapYears: z.number(),
      tiers: z.array(z.object({ tier: z.number(), name: z.string(), backfireYears: z.number() })),
    }),
  }),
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
      // 第 53 批 U-499：该阶锻造失败的走火扣寿元年数（锻造前
      // 逐阶明示，服务端按同一张表扣除）。
      backfireYears: z.number(),
    })),
    // U-486 炼器境界解锁表：逐境列出该境新解锁的可炼材料阶位
    // （与 forge.json minRealm 同源、加载自检锁死一致）。
    unlocks: z.array(z.object({ realmIdx: z.number(), realmName: z.string(), items: z.array(z.string()), unlocked: z.boolean(), current: z.boolean() })),
  }),
  // 第 28 批宗门经营（U-135/U-136/U-140/U-141/U-145）：弟子
  // 名册（资质/特长/方向/修为/境界/寿数全服务端整形）、宝地
  // （等级/在建/加成）、自建门派（维护/欠费/攻伐冷却与战
  // 力）、并行经营汇总（U-145：洞府/灵田/宝地/庄园的加成汇
  // 总与行动点余量，只汇总展示、不新增数值）。
  // 第 64 批跨世长卷（U-223 道侣常驻 / U-224 随行灵物 /
  // U-235 世情网 / U-251 上世遗产 / U-284 家园 / U-285
  // 跨世产业 / U-312 整世路线）：跨世状态与配置整形，
  // 面板只呈现、不自算。
  crossLife: z.object({
    partner: z.object({
      has: z.boolean(), name: z.string(), fromLife: z.number(),
      fate: z.number(), fateThreshold: z.number(),
      reunionBond: z.number(), reunitedThisLife: z.boolean(),
    }),
    companion: z.object({
      has: z.boolean(), speciesName: z.string(), level: z.number(), levelCap: z.number(),
      xp: z.number(), xpPerLevel: z.number(), lives: z.number(),
      adoptStones: z.number(), trainStones: z.number(),
      adoptHere: z.boolean(), yieldPerMonth: z.number(),
      species: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    }),
    society: z.object({
      links: z.array(z.object({
        aName: z.string(), bName: z.string(), kind: z.string(), kindLabel: z.string(),
        strength: z.number(), sinceWorldYear: z.number(),
      })),
      maxLinks: z.number(),
    }),
    cohort: z.object({
      has: z.boolean(), fromLife: z.number(), sectName: z.string(),
      disciples: z.array(z.object({ name: z.string(), cult: z.number(), reunited: z.boolean() })),
      outpostClaimed: z.boolean(), outpostStones: z.number(),
    }),
    home: z.object({
      level: z.number(), maxLevel: z.number(), nextCost: z.number(),
      yieldPerMonth: z.number(), orePerCycle: z.number(), oreCycleMonths: z.number(),
      keepPct: z.number(),
    }),
    estates: z.array(z.object({
      id: z.string(), name: z.string(), desc: z.string(), level: z.number(), maxLevel: z.number(),
      nextCost: z.number(), yieldPerMonth: z.number(),
    })),
    path: z.object({
      current: z.string(), currentName: z.string(), bonusPct: z.number(),
      defs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    }),
  }),
  // 第 65 批江湖外篇（U-331 门派比拼 / U-342 百人大战 /
  // U-361 妖兽开局 / U-363 资源点 / U-371 异世界规则 /
  // U-385 探索反哺 / U-397 沙盘地图 / U-404 登云塔）：
  // 本世状态与配置整形，面板只呈现、不自算。
  expedition: z.object({
    clash: z.object({
      entryStones: z.number(), entryContrib: z.number(), bouts: z.number(), winsNeeded: z.number(),
      winStones: z.number(), winContrib: z.number(), loseContribLoss: z.number(),
      cooldownLeft: z.number(), hasSect: z.boolean(),
    }),
    grandWar: z.object({
      entryStones: z.number(), cooldownLeft: z.number(),
      modes: z.array(z.object({
        id: z.string(), name: z.string(), kindLabel: z.string(), desc: z.string(),
        reqRealmIdx: z.number(), realmOk: z.boolean(), bouts: z.number(), winsNeeded: z.number(),
        winStones: z.number(), winCult: z.number(), winContrib: z.number(),
      })),
    }),
    race: z.object({
      has: z.boolean(), name: z.string(), desc: z.string(),
      fightBonus: z.number(), lifespanPct: z.number(),
      realmTitle: z.string(),
      defs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    }),
    resourceWar: z.object({
      contendContrib: z.number(), contendStones: z.number(), winsNeeded: z.number(), cycleMonths: z.number(),
      points: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), yieldStones: z.number(),
        held: z.boolean(), wins: z.number(),
      })),
    }),
    worlds: z.object({
      entryStones: z.number(), durationMonths: z.number(),
      currentId: z.string(), currentName: z.string(), monthsLeft: z.number(),
      defs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    }),
    tithe: z.object({
      pct: z.number(), options: z.array(z.number()), pool: z.number(),
      locationNames: z.array(z.string()),
    }),
    sandbox: z.object({
      currentId: z.string(),
      nodes: z.array(z.object({ locationId: z.string(), name: z.string(), blurb: z.string(), here: z.boolean() })),
    }),
    tower: z.object({
      floor: z.number(), maxFloor: z.number(), nextDc: z.number(),
      rewardEvery: z.number(), floorStones: z.number(), floorCult: z.number(),
    }),
  }),
  // 第 66 批纵深（U-405 轮回之境 / U-406 时光秘境 /
  // U-451 疆域扩张 / U-456 副职独立路线 / U-469 成长路
  // 径 / U-497 双轨 / U-507 冥界明线 / U-517 分支主线 /
  // U-542 轮回之主展示）：状态与配置整形，面板只呈现。
  deepPaths: z.object({
    flip: z.object({
      reqRealmIdx: z.number(), realmOk: z.boolean(), cooldownLeft: z.number(),
      stamina: z.number(), staminaMax: z.number(), flipCost: z.number(), gridSize: z.number(),
      inRun: z.boolean(), floor: z.number(), hp: z.number(), maxHp: z.number(),
      power: z.number(), level: z.number(), xp: z.number(), xpPerLevel: z.number(),
      force: z.number(), flipped: z.array(z.number()), retryIdx: z.number(),
      shop: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), cost: z.number() })),
    }),
    timeGate: z.object({
      entryStones: z.number(), reqRealmIdx: z.number(), realmOk: z.boolean(),
      entered: z.boolean(), done: z.boolean(), stageIdx: z.number(), totalStages: z.number(),
      era: z.string(), title: z.string(), text: z.string(), objectiveText: z.string(),
      progress: z.number(), need: z.number(),
      stages: z.array(z.object({ era: z.string(), title: z.string(), state: z.string() })),
    }),
    frontier: z.object({
      attemptStones: z.number(), maxPoints: z.number(), pointsUsed: z.number(),
      regions: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), baseLocationId: z.string(),
        baseName: z.string(), here: z.boolean(), lit: z.boolean(), held: z.boolean(), yieldLabel: z.string(),
      })),
    }),
    craftRoute: z.object({
      currentId: z.string(), done: z.boolean(), cultPenaltyPct: z.number(), yieldPct: z.number(),
      routes: z.array(z.object({
        id: z.string(), name: z.string(), endpointName: z.string(), endpointUses: z.number(),
        uses: z.number(), chosen: z.boolean(), rewardStones: z.number(), rewardLegacy: z.number(),
      })),
    }),
    growthPaths: z.object({
      currentId: z.string(), bonusPct: z.number(), offPct: z.number(), switchCostStones: z.number(),
      routes: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), xp: z.number(), level: z.number(),
        nextLevelXp: z.number(), chosen: z.boolean(),
      })),
    }),
    dualTrack: z.object({
      mode: z.string(), body: z.number(), soul: z.number(), cap: z.number(),
      bodyBand: z.string(), soulBand: z.string(), bonusPerFull: z.number(),
      bodyBands: z.array(z.string()), soulBands: z.array(z.string()),
    }),
    underworld: z.object({
      progress: z.number(),
      chapters: z.array(z.object({ name: z.string(), text: z.string(), unlocked: z.boolean() })),
      abyss: z.object({ name: z.string(), text: z.string(), unlocked: z.boolean(), shardNeed: z.number(), shards: z.number() }),
    }),
    branches: z.object({
      treasureName: z.string(), treasureDesc: z.string(), treasureClaimed: z.boolean(),
      allDone: z.boolean(), rewardStones: z.number(), rewardLegacy: z.number(),
      defs: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), doneStages: z.number(), totalStages: z.number(),
        nextTitle: z.string(), nextText: z.string(), nextReqText: z.string(), ready: z.boolean(),
        clues: z.array(z.string()),
      })),
    }),
    lord: z.object({
      name: z.string(), desc: z.string(),
      tasks: z.array(z.object({ title: z.string(), text: z.string() })),
      stageLabel: z.string(), stageText: z.string(), nextLabel: z.string(),
    }),
  }),
  // 第 68 批收官（U-003 轮回营地 / U-032·U-530·U-531·
  // U-327 有限轮回挑战 / U-028 天道修饰器 / U-522·
  // U-543·U-176·U-209 飞升后篇章）：状态与配置整形，
  // 面板只呈现；未解锁的篇章文本不下发。
  finale: z.object({
    camp: z.object({
      level: z.number(), maxLevel: z.number(), invested: z.number(),
      startStones: z.number(), startCult: z.number(),
      nextLevel: z.number(), nextCost: z.number(), nextStartStones: z.number(), nextStartCult: z.number(),
      inSettlement: z.boolean(), availableLegacy: z.number(), canInvest: z.boolean(),
    }),
    challenge: z.object({
      status: z.string(), goalId: z.string(), goalName: z.string(), goalDesc: z.string(),
      livesLimit: z.number(), runLife: z.number(), livesLeft: z.number(),
      coreDone: z.boolean(), tradesUsed: z.number(), pendingPack: z.boolean(),
      coreName: z.string(), coreRewardLegacy: z.number(),
      goals: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), lives: z.number() })),
      supplies: z.array(z.object({ key: z.string(), label: z.string(), need: z.number(), have: z.number(), met: z.boolean() })),
      packs: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
    }),
    tiandao: z.object({
      reqRealmIdx: z.number(), prevRealmOk: z.boolean(),
      current: z.object({ id: z.string(), name: z.string(), desc: z.string(), fightBonus: z.number(), cultPct: z.number(), explorePct: z.number() }).nullable(),
    }),
    ascension: z.object({
      ascended: z.boolean(), ascendedLife: z.number(), canAscend: z.boolean(), reqRealmIdx: z.number(),
      choice: z.string(), carryRatePct: z.number(), carryCap: z.number(), carryPreview: z.number(),
      leaveFoundation: z.number(), foundationYieldPct: z.number(), foundation: z.number(),
      crystals: z.number(), gainMultiplierPct: z.number(), hurtMonths: z.number(), hurtLeft: z.number(),
      chapterStage: z.number(),
      chapters: z.array(z.object({ title: z.string(), text: z.string(), unlocked: z.boolean() })),
      rules: z.array(z.string()),
      facilities: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), level: z.number(), cost: z.number(), yieldNow: z.number() })),
      disciples: z.number(), discipleCost: z.number(), discipleCap: z.number(),
      monthlyGross: z.number(), monthlyUpkeep: z.number(), monthlyNet: z.number(),
      sanctuary: z.object({
        name: z.string(), desc: z.string(), entered: z.boolean(),
        progress: z.number(), progressCap: z.number(), shelterPerMonth: z.number(),
        perLifeText: z.string(), counterCost: z.number(), counterReward: z.number(),
        counterattacks: z.number(), canCounterattack: z.boolean(),
      }),
      locations: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), dc: z.number(), effDc: z.number(), gainText: z.string() })),
    }),
  }),
  sectEstate: z.object({
    rosterCap: z.number(), recruitStones: z.number(), recruitContrib: z.number(),
    affiliation: z.string(),
    directions: z.array(z.object({ id: z.string(), name: z.string(), cultMult: z.number(), yieldText: z.string() })),
    disciples: z.array(z.object({
      id: z.string(), name: z.string(), aptitudeName: z.string(), specialty: z.string(),
      direction: z.string(), directionName: z.string(), cult: z.number(), realmName: z.string(),
      ageYears: z.number(), lifespanYears: z.number(),
      inSquad: z.boolean(), injuredMonthsLeft: z.number(),
      // 第 31 批 U-173/U-177：差遣状态与两种差遣的预期收益/
      // 生还率（按该弟子境界现算，与服务端结算同源）。
      mission: z.object({ kind: z.string(), monthsLeft: z.number(), stones: z.number() }).nullable(),
      errandStones: z.number(), realmStones: z.number(), realmSurvivePct: z.number(),
      // 第 32 批 U-180：与该同门的人情值与援手状态。
      favor: z.number(), favorAiding: z.boolean(),
      // 第 33 批 U-195/U-197：辈分（序号与称谓）、是否为本
      // 任值年执事、派驻状态与派驻月产出（与服务端结算同源）。
      gen: z.number(), genLabel: z.string(), isSteward: z.boolean(),
      stationed: z.boolean(), stationStones: z.number(),
      // 第 34 批：U-200 忠诚 / U-208 犯戒记账与罚闭关余月。
      loyalty: z.number(), infractions: z.number(), pendingTrial: z.boolean(),
      preceptName: z.string(), secludedMonthsLeft: z.number(),
      // 第 37 批 U-232：代工状态（工种与剩余月数，无代工为 null）。
      craftTask: z.object({ kind: z.string(), monthsLeft: z.number() }).nullable(),
    })),
    // 第 37 批 U-231：聚灵阵现状（等级/满级/下一级价/当前加成）。
    spiritArray: z.object({
      level: z.number(), maxLevel: z.number(), nextCost: z.number(),
      growthPct: z.number(), yieldPct: z.number(), craftMonths: z.number(),
    }),
    // 第 31 批：弟子差遣（U-173/U-177）与青云专属动作（U-168）。
    missions: z.object({
      errand: z.object({ name: z.string(), months: z.number(), costStones: z.number(), desc: z.string() }),
      realm: z.object({ name: z.string(), months: z.number(), costStones: z.number(), desc: z.string() }),
    }),
    special: z.object({
      name: z.string(), desc: z.string(), cultGain: z.number(), contribGain: z.number(),
      prestigeGain: z.number(), doneThisYear: z.boolean(), canDo: z.boolean(),
    }),
    // 第 29 批：小队（U-142）/ 驻地（U-144）/ 宗门会事（U-150~U-154）。
    squad: z.object({ size: z.number(), maxMembers: z.number(), bonus: z.number(), bonusCap: z.number() }),
    grounds: z.object({
      maxPlots: z.number(), plotsUsed: z.number(),
      buildings: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), effectText: z.string(),
        costStones: z.number(), buildMonths: z.number(), built: z.boolean(), building: z.boolean(),
      })),
      building: z.object({ name: z.string(), monthsLeft: z.number() }).nullable(),
      prisoners: z.array(z.object({ id: z.string(), name: z.string() })),
    }),
    activities: z.object({
      year: z.number(),
      tournamentDone: z.boolean(), tournamentRounds: z.number(),
      swordInvite: z.boolean(), swordDone: z.boolean(), swordInviteText: z.string(),
      flowerOpen: z.boolean(), flowerDone: z.boolean(), flowerPoints: z.number(),
      flowerExchangeContribPerPoint: z.number(), flowerCycleYears: z.number(),
      innerTrialState: z.string(),
      rankBoard: z.array(z.object({ position: z.number(), name: z.string(), power: z.number(), monthlyStones: z.number(), isPlayer: z.boolean() })),
      rankPosition: z.number(), rankMonthlyStones: z.number(),
    }),
    // 第 30 批：宗门大战（U-155 大赛 / U-156 会武 / U-157 宗门战 / U-158 仙魔大战）与流派传功（U-159/U-160/U-163）。
    wars: z.object({
      prestige: z.number(), prestigeCap: z.number(),
      grandOpen: z.boolean(), grandDone: z.boolean(), grandCycleYears: z.number(), grandRounds: z.number(),
      branchId: z.string(), branchName: z.string(),
      branches: z.array(z.object({ id: z.string(), name: z.string(), prestige: z.number(), isMine: z.boolean() })),
      branchOpen: z.boolean(), branchDone: z.boolean(), branchCycleYears: z.number(), branchRounds: z.number(),
      warModes: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), cycleYears: z.number(), open: z.boolean(), done: z.boolean(), winPrestige: z.number(), losePrestige: z.number() })),
      demonState: z.string(), demonMinRealmName: z.string(), demonRounds: z.number(),
    }),
    school: z.object({
      currentId: z.string(), currentName: z.string(),
      schools: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), bonusText: z.string(), techniqueNames: z.array(z.string()), isMine: z.boolean() })),
      teach: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), grade: z.string(),
        source: z.string(), minRealmName: z.string(), realmMet: z.boolean(),
        contribCost: z.number(), state: z.string(),
      })),
    }),
    treasures: z.array(z.object({
      id: z.string(), name: z.string(), desc: z.string(), level: z.number(), maxLevel: z.number(),
      costStones: z.number(), buildMonths: z.number(), cultPctPerLevel: z.number(), building: z.boolean(),
    })),
    building: z.object({ name: z.string(), monthsLeft: z.number() }).nullable(),
    ownSect: z.object({
      name: z.string(), upkeepPerMonth: z.number(), arrears: z.boolean(),
      campaigns: z.number(), campaignReadyInMonths: z.number(), power: z.number(),
    }).nullable(),
    // 第 62 批宗门天下（U-139/U-205/U-137/U-138/U-143/U-149/
    // U-167/U-166/U-189/U-190）：门派形态与品阶、小派解锁、
    // 分堂、粮仓堂主、基地、自创功法、势力网、站队、四方声望。
    sectWorld: z.object({
      mode: z.string(), tier: z.number(), tierName: z.string(), precept: z.string(),
      foundingToken: z.number(), tokenStones: z.number(), tokenLegacyPoints: z.number(),
      grandMinRealmIdx: z.number(), nextTierCost: z.number(), nextTierDisciplesNeed: z.number(),
      soloFoundStones: z.number(), soloExpandStones: z.number(),
      recruitRealmIdx: z.number(), preceptRealmIdx: z.number(), offeringRealmIdx: z.number(),
      branches: z.array(z.object({
        id: z.string(), name: z.string(), kind: z.string(), desc: z.string(),
        costStones: z.number(), upkeepPerMonth: z.number(),
        yieldText: z.string(), opened: z.boolean(),
      })),
      branchCap: z.number(),
      granary: z.object({
        food: z.number(), materials: z.number(), deficit: z.boolean(),
        foodNeedPerMonth: z.number(), materialsNeedPerMonth: z.number(),
        buyFoodStones: z.number(), buyMaterialsStones: z.number(),
        posts: z.array(z.object({
          id: z.string(), name: z.string(), desc: z.string(), effectText: z.string(),
          holderId: z.string(), holderName: z.string(),
        })),
      }),
      homestead: z.object({
        claimed: z.boolean(), claimStones: z.number(),
        prosperity: z.number(), prosperityTarget: z.number(),
        retainers: z.number(), retainerCap: z.number(),
        facilities: z.array(z.object({
          id: z.string(), name: z.string(), desc: z.string(),
          costStones: z.number(), prosperity: z.number(), yieldStonesPerMonth: z.number(), built: z.boolean(),
        })),
      }),
      createdTechs: z.array(z.object({
        id: z.string(), name: z.string(), power: z.number(), basedOnNames: z.array(z.string()),
      })),
      signatureTechId: z.string(),
      learnedTechs: z.array(z.object({ id: z.string(), name: z.string() })),
      createTechCost: z.number(), createTechMinRealmIdx: z.number(),
      camp: z.string(),
      camps: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
      factions: z.array(z.object({
        id: z.string(), name: z.string(), kind: z.string(), desc: z.string(), camp: z.string(),
        relation: z.number(), tier: z.string(), stance: z.string(),
        favorCostStones: z.number(), benefitText: z.string(),
        giftReadyInMonths: z.number(), raidReadyInMonths: z.number(), raidRewardStones: z.number(),
      })),
      giftStones: z.number(), friendNeedRelation: z.number(),
      powers: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), rivalName: z.string(),
        rep: z.number(), tier: z.number(), aidReadyInMonths: z.number(),
      })),
      powerGiftStones: z.number(), powerAidStones: z.number(), powerAidMinRealmIdx: z.number(),
    }),
    // 第 63 批宗门扩张（U-191 教派与法宝 / U-201 占岛 /
    // U-202 道场 / U-203 仙朝 / U-204 天庭官职）：五线状态
    // 与配置整形，面板只呈现、不自算。
    sectExpansion: z.object({
      creedId: z.string(), creedPrestige: z.number(), creedPrestigeCap: z.number(),
      joinStones: z.number(), creedMinRealmIdx: z.number(),
      creeds: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
      contestStones: z.number(),
      relics: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), guardianName: z.string(),
        owner: z.string(), yieldStonesPerMonth: z.number(), contestReadyInMonths: z.number(),
      })),
      islands: z.array(z.object({
        id: z.string(), name: z.string(), desc: z.string(), mode: z.string(),
        allyName: z.string(), allyRelation: z.number(), allianceNeedRelation: z.number(),
        costStones: z.number(), needDisciples: z.number(), yieldStonesPerMonth: z.number(),
        occupied: z.boolean(),
      })),
      daoFounded: z.boolean(), daoFoundStones: z.number(), daoFoundMinRealmIdx: z.number(),
      daoListeners: z.number(), daoListenerCap: z.number(), daoCovenant: z.boolean(),
      covenantNeedListeners: z.number(), covenantStonesPerMonth: z.number(),
      preachStones: z.number(), preachReadyInMonths: z.number(),
      dynastyTier: z.number(), dynastyTierName: z.string(), dynastyMerit: z.number(),
      dynastyFoundStones: z.number(), dynastyNextCost: z.number(), dynastyNextMeritNeed: z.number(),
      dynastyYieldPerMonth: z.number(),
      courtRank: z.number(), courtRankName: z.string(), courtMerit: z.number(),
      courtMinRealmIdx: z.number(), courtNextMeritNeed: z.number(), courtSalaryPerMonth: z.number(),
    }),
    foundStones: z.number(), foundMinRealmName: z.string(), canFound: z.boolean(),
    panel: z.object({
      caveLevel: z.number(), farmLevelName: z.string(), manorLevel: z.number(),
      treasuresCultPct: z.number(), zonesTotalPct: z.number(),
      actionPointsRemaining: z.number(), actionPointsAnnual: z.number(),
    }),
    // 第 32 批：师承与传承（U-171 重建 / U-172 设施 /
    // U-178/U-179 师承 / U-180 人情参数 / U-186 任职 /
    // U-188 争锋 / U-183 复仇）。
    legacy: z.object({
      mentorship: z.object({
        desc: z.string(), minContrib: z.number(), minRealmName: z.string(),
        branchId: z.string(), branchName: z.string(),
        masterName: z.string(), masterTitle: z.string(),
        apprenticed: z.boolean(), canApprentice: z.boolean(),
        consultDoneThisYear: z.boolean(), consultCultGain: z.number(), consultContrib: z.number(),
        techniques: z.array(z.object({
          id: z.string(), name: z.string(), grade: z.string(),
          minRealmName: z.string(), realmMet: z.boolean(), contribCost: z.number(), state: z.string(),
        })),
      }),
      favors: z.object({
        desc: z.string(), giftStones: z.number(), giftFavor: z.number(), helpFavor: z.number(),
        cap: z.number(), aidThreshold: z.number(), aidCombatBonus: z.number(), aidExploreBonus: z.number(),
        aidActive: z.boolean(),
      }),
      rebuild: z.object({
        siteName: z.string(), desc: z.string(), takeoverStones: z.number(),
        taken: z.boolean(), prosperity: z.number(), prosperityCap: z.number(),
        monthlyIncome: z.number(), completed: z.boolean(),
        rewardLegacyPoints: z.number(), rewardStones: z.number(),
        builds: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string(), costStones: z.number(), prosperity: z.number(), built: z.boolean() })),
      }),
      facilities: z.object({
        building: z.object({ name: z.string(), monthsLeft: z.number() }).nullable(),
        list: z.array(z.object({
          id: z.string(), name: z.string(), desc: z.string(), kind: z.string(), kindLabel: z.string(),
          level: z.number(), maxLevel: z.number(), pctPerLevel: z.number(),
          costStones: z.number(), buildMonths: z.number(), building: z.boolean(),
        })),
      }),
      craftPosts: z.object({
        desc: z.string(), currentId: z.string(), currentName: z.string(),
        posts: z.array(z.object({
          id: z.string(), name: z.string(), craftKind: z.string(), craftKindName: z.string(),
          minLevel: z.number(), myLevel: z.number(), levelMet: z.boolean(),
          rankName: z.string(), stipendBonus: z.number(), taskContrib: z.number(), taskStones: z.number(),
          held: z.boolean(),
        })),
      }),
      champion: z.object({
        desc: z.string(), minRankName: z.string(), minRealmName: z.string(),
        rounds: z.number(), eligible: z.boolean(), doneThisYear: z.boolean(),
        isHoly: z.boolean(), holyByContest: z.boolean(),
        supportStones: z.number(), supportContrib: z.number(),
      }),
      tribeRevenge: z.object({ enemyId: z.string(), enemyName: z.string(), done: z.boolean(), legacyPoints: z.number(), stonesLost: z.number() }).nullable(),
    }),
    // 第 33 批：世局与群像（U-192 庇护抉择 / U-193 没落传
    // 承线索 / U-194 瓶颈期 / U-195 辈分任期参数 / U-198
    // 测灵根参数；U-197 派驻在弟子条目上、U-196 群像在结
    // 算快照上）。
    group: z.object({
      shelter: z.object({
        desc: z.string(), minRealmName: z.string(), taskContribCost: z.number(),
        choice: z.string(), canDecide: z.boolean(),
        combatBonus: z.number(), exploreBonus: z.number(), bonusActive: z.boolean(),
        strifePrestigeLoss: z.number(), strifeMonths: z.number(),
      }),
      heritage: z.object({
        desc: z.string(), active: z.boolean(), done: z.boolean(),
        step: z.number(), totalSteps: z.number(),
        nextStepName: z.string(), nextStepDesc: z.string(), nextContribCost: z.number(),
        techniqueNames: z.array(z.string()),
      }),
      bottleneck: z.object({
        desc: z.string(), active: z.boolean(), bestRealmName: z.string(),
        stagnantLives: z.number(), threshold: z.number(), yieldPenaltyPct: z.number(),
        opportunityStones: z.number(), opportunityDoneThisYear: z.boolean(),
      }),
      generations: z.object({
        desc: z.string(), yearsPerGeneration: z.number(), termYears: z.number(),
        shareBonusPct: z.number(), stewardName: z.string(),
      }),
      rootTest: z.object({
        desc: z.string(), costStones: z.number(), newborns: z.number(),
        rootChancePct: z.number(), doneThisYear: z.boolean(),
      }),
      // 第 34 批：经营与传承（U-199 成长线 / U-200 月度收
      // 支账 / U-206 收徒 / U-207 跨世接引 / U-208 戒律 /
      // U-210 地位爬升）。
      growth: z.object({
        lines: z.array(z.object({
          id: z.string(), name: z.string(), desc: z.string(),
          level: z.number(), maxLevel: z.number(), nextCostStones: z.number(),
          effectText: z.string(),
        })),
        ledger: z.object({
          desc: z.string(), active: z.boolean(), discipleCount: z.number(),
          stipendPerMonth: z.number(), upkeepPerMonth: z.number(),
          arrearsMonths: z.number(),
        }),
        apprentice: z.object({
          desc: z.string(), minRealmName: z.string(), takeStones: z.number(),
          has: z.boolean(), name: z.string(), realmName: z.string(),
          ageYears: z.number(), lifespanYears: z.number(),
          techniqueName: z.string(), artifactName: z.string(),
        }),
        bond: z.object({ name: z.string(), role: z.string(), roleLabel: z.string(), fromLife: z.number() }).nullable(),
        precepts: z.object({
          desc: z.string(), fineStones: z.number(), seclusionMonths: z.number(),
          expelThreshold: z.number(), prestigeLossOnExpel: z.number(),
          list: z.array(z.object({ id: z.string(), name: z.string(), desc: z.string() })),
          pendingCount: z.number(),
        }),
        statusLegacy: z.object({
          desc: z.string(), rankName: z.string(), contribBonus: z.number(), prestigeBonus: z.number(),
        }),
      }),
    }),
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
  // 第 25 批 U-108/U-118 家族庄园：等级（建设点查配置门槛派
  // 生）、累计建设点与两路投入原值、距下一级差额（满级为
  // −1）、惠及后代的开局灵石与修炼加成。只读展示：投入抉择
  // 在轮回结算（toggleManorStones / toggleManorCult）。
  manor: z.object({
    level: z.number(), points: z.number(), stonesIn: z.number(), cultIn: z.number(),
    nextLevelIn: z.number(), startStones: z.number(), cultivatePct: z.number(),
  }),
  // 第 25 批 U-117 蓝图：配置池全量条目与跨世进度（state 为
  // "" 未得图 / found 已得图待解锁 / unlocked 已解锁入池）、
  // 解锁价与本世是否已遇合。解锁走 unlockBlueprint 动作。
  blueprints: z.object({
    unlockCostLegacy: z.number(),
    entries: z.array(z.object({
      id: z.string(), kind: z.string(), itemId: z.string(), name: z.string(),
      state: z.string(), claimedThisLife: z.boolean(),
    })),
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
    // 第 20 批 U-120/U-097：道境感悟（量/当前减难度/下一档门
    // 槛）与前世感悟（剩余次数/单次减难度）。
    insight: z.number(), insightReduction: z.number(), insightNextTierAt: z.number().nullable(),
    pastInsightCharges: z.number(), pastInsightReduction: z.number(),
    // 第 22 批 U-095：道书残页直减（0 = 本世无残页）。
    daoBookReduction: z.number(),
    // 第 25 批 U-116：大突破将消耗的破境丹品质档名与品质修正。
    pillTierName: z.string(), pillQualityBonus: z.number(),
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
  // 第 24 批 U-115 境界特性三选一待选：与 fateSelection 同构
  // （候选现查 attrition.json 特性池）；选定走 chooseRealm-
  // Trait 动作。拦截顺序在仙命之后（服务端守卫同口径）。
  traitSelection: z.object({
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

function toCharacter(c: Character, settings: Settings, retroUnlockedFlag: boolean, sectAdmissionCacheRich = false, devourRecord: Record<string, number> = {}, mainlineShards = 0, jadeSlipLevel = 0, trumpCardLevel = 0, sealedCultivationStore: { amount: number; fromLifeNo: number } | null = null, permPoolStore: { points: number; might: number; speed: number; guard: number; spirit: number } | null = null, starChartStore: { points: number; nodes: Record<string, number> } | null = null, daoScrollsCount = 0, hasReincarnation = false, zones: CultZone[] = [], jadePieces = 0, pastBondsStore: Record<string, number> = {}): CharacterResponse {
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
    // 第 61 批 U-582：待决事件标题/描述的 lineId 注入（伪事件
    // loop:/duo: 等不在字符串表里时不注入，客户端按缺省处理）。
    pendingEvent: c.pendingEvent && stringLine(`ev.${c.pendingEvent.id}.title`)
      ? { ...c.pendingEvent, lineIds: eventLineIds(c.pendingEvent.id) }
      : c.pendingEvent,
    formName: formDef?.name ?? "人形",
    formDesc: formDef?.desc ?? "",
    formTiltText: formDef?.tiltText ?? "",
    // 第 17 批 U-062：本世金手指整形（定义现查配置表；无则 null）。
    goldenFinger: (() => {
      const gf = c.goldenFingerId ? goldenFingerById(c.goldenFingerId) : undefined;
      return gf ? { id: gf.id, name: gf.name, desc: gf.desc, bonusText: gf.bonusText, rewardPct: gf.rewardPct } : null;
    })(),
    // 第 19 批 U-046：本世出身功法池整形（定义现查配置表；出
    // 身不在映射表里时为 null = 不设限）。
    originPool: (() => {
      const p = originPoolFor(c.origin);
      return p ? { name: p.name, techniqueNames: p.techniqueIds.map((id) => techById(id)?.name ?? id) } : null;
    })(),
    // 第 19 批 U-059：本世任务清单实时状态（覆盖 ...c 的原始
    // 条目形状——进度钳到 need、done 现算）。
    lifeTasks: (c.lifeTasks ?? []).map((t) => ({
      id: t.id, label: t.label, progress: Math.min(t.count, t.need), need: t.need, done: t.count >= t.need,
    })),
    // 第 19 批 U-070：每世修为上限状态（上限按当前境界现查配
    // 置表，与服务端钳制同一份数据）。
    cultCap: (() => {
      const cap = lifeCultCapFor(c.realmIdx);
      const gained = c.lifeCultGained ?? 0;
      return { gained, cap, capped: gained >= cap };
    })(),
    // 第 20 批 U-069/U-120：散功重修状态（触发判定与主动轮回
    // 同源；感悟增量按水位差额现算，与服务端落定同一公式）。
    dispersal: (() => {
      const elig = c.dead ? { eligible: false, reasons: [] as string[] } : voluntaryRebirthEligibility(c);
      const insight = c.daoInsight ?? 0;
      return {
        eligible: elig.eligible, reasons: elig.reasons,
        insight, insightDcDown: daoInsightDcDown(insight), insightNextTierAt: daoInsightNextTierAt(insight),
        scatterGain: Math.max(0, daoInsightGainFor(c) - (c.daoInsightGranted ?? 0)),
        grass: c.reincarnationGrass ?? 0, grassPrice: REVIVAL_PATHS.grassPriceStones,
        grassShopName: locById(REVIVAL_PATHS.grassShopLocationId)?.name ?? "坊市",
        atGrassShop: c.locationId === REVIVAL_PATHS.grassShopLocationId,
        canAffordGrass: c.stones >= REVIVAL_PATHS.grassPriceStones,
      };
    })(),
    // 第 20 批 U-078：记忆恢复状态（累计碎片 → 阶段，与主线
    // 五章同一账；sealed = 本世记忆处于封印/失忆状态）。
    memoryRecovery: (() => {
      const rec = memoryRecoveryStageFor(mainlineShards);
      return {
        shards: mainlineShards, totalShards: MAINLINE_TOTAL_SHARDS,
        stageLabel: rec.stage.label, stageText: rec.stage.text, nextAt: rec.nextAt,
        sealed: !!c.sealedMemory,
      };
    })(),
    // 第 21 批 U-083：本世失物整形（定义现查配置表；无失物时
    // has=false、余字段为空）。
    lostItem: (() => {
      const def = c.lostItemId ? lostItemById(c.lostItemId) : undefined;
      if (!def) return { has: false, name: "", locationName: "", here: false, found: false, rewardText: "" };
      return {
        has: true, name: def.name,
        locationName: locById(def.locationId)?.name ?? def.locationId,
        here: c.locationId === def.locationId,
        found: !!c.lostItemFound,
        rewardText: `传承点 +${def.legacyPoints}、轮回点 +${def.reincarnationPoints}，并拼回一段前世身份`,
      };
    })(),
    // 第 21 批 U-088：玉简整形（等级读跨世字段、定义现查配置
    // 表；购买/升级动作在 actions-memory.ts）。
    jadeSlip: (() => {
      const level = Math.max(0, Math.min(jadeSlipMaxLevel(), jadeSlipLevel));
      const cur = jadeSlipLevelDef(level);
      const next = jadeSlipLevelDef(level + 1);
      return {
        level, name: cur?.name ?? "", text: cur?.text ?? "",
        nextName: next?.name ?? "", nextPrice: next?.price ?? 0, maxLevel: jadeSlipMaxLevel(),
        shopName: locById(MEMORY_ANCHORS.jadeSlip.shopLocationId)?.name ?? "坊市",
        atShop: c.locationId === MEMORY_ANCHORS.jadeSlip.shopLocationId,
        canAfford: next ? c.stones >= next.price : false,
      };
    })(),
    // 第 21 批 U-091：本世劫力整形（满额读配置，与服务端核
    // 销同一份数据）。
    tribulationPower: (() => {
      const max = MEMORY_ANCHORS.tribulationPower.maxCharge;
      const power = Math.max(0, Math.min(max, c.tribulationPower ?? 0));
      return { power, max, full: power >= max };
    })(),
    // 第 21 批 U-089：记忆觉醒整形（有保留记忆 = memoryTier
    // 命中且未封印；觉醒态读角色字段，与 syncMemoryAwaken-
    // ing 的落定同一口径）。
    memoryAwakening: {
      hasKeptMemory: c.memoryTier > 0 && !c.sealedMemory,
      awakened: !!c.memoryAwakened,
      awakenAge: MEMORY_ANCHORS.awakenAge,
    },
    // 第 23 批 U-098：忘情水封印整形（封印读角色字段、下一
    // 处触景地点 = pending 首位现查配置/地点表，与服务端恢
    // 复口径同一份数据）。
    wangqing: (() => {
      const wq = c.wangqing ?? null;
      if (!wq) return { active: false, restored: 0, total: 0, nextLocationName: "" };
      const nextId = wq.pending[0];
      return {
        active: wq.restored < wq.total,
        restored: wq.restored, total: wq.total,
        nextLocationName: nextId ? (locById(nextId)?.name ?? nextId) : "",
      };
    })(),
    // 第 23 批 U-099：陨丹整形（在身读角色标记、条件与进度
    // 现查配置表与主线碎片，与 syncFatePill 同一口径）。
    fatePill: {
      active: !!c.fatePill,
      realmIdx: c.realmIdx,
      unlockRealmIdx: MEMORY_SEALS.fatePill.unlockRealmIdx,
      unlockRealmName: realmsFor(settings)[MEMORY_SEALS.fatePill.unlockRealmIdx]?.name ?? "",
      shards: mainlineShards,
      unlockShards: MEMORY_SEALS.fatePill.unlockShards,
    },
    // 第 23 批 U-102：跨世底牌整形（等级由调用方传入跨世字
    // 段、加成按配置表现算，与 rollCheck 的探索口径同一份
    // 数据）。
    trumpCard: (() => {
      const level = Math.max(0, Math.min(MEMORY_SEALS.trumpCard.maxLevel, trumpCardLevel));
      return {
        level, maxLevel: MEMORY_SEALS.trumpCard.maxLevel, name: MEMORY_SEALS.trumpCard.name,
        exploreBonus: level * MEMORY_SEALS.trumpCard.exploreBonusPerLevel,
        hiddenBonusPct: level * MEMORY_SEALS.trumpCard.hiddenBonusPctPerLevel,
        nextRealmName: level < MEMORY_SEALS.trumpCard.maxLevel ? (realmsFor(settings)[level]?.name ?? "") : "",
      };
    })(),
    // 第 24 批 U-105：承世玉取低生效层数（与 rollCheck 同源）。
    jadeEffectiveLayers: effectiveJadeLayers(c),
    jadeBonusPerLayer: JADE_PER_LAYER,
    // 第 24 批 U-113：跌落重修整形（active = 本世是变体且尚
    // 未追回；追回当刻服务端已清标记，整形自然转非激活）。
    fallenRebirth: {
      active: !!c.fallenRebirth,
      fromRealmName: c.fallenRebirth?.fromRealmName ?? "",
      bonusPct: ATTRITION.fallen.recoverBonusPct,
    },
    // 第 24 批 U-115：当前境界特性整形（定义现查配置表）。
    realmTrait: (() => {
      const def = c.realmTraitId ? realmTraitById(c.realmTraitId) : undefined;
      return def ? { id: def.id, name: def.name, effectText: def.effectText } : null;
    })(),
    // 第 24 批 U-119：封存修为槽整形（槽本体由调用方传入；
    // 达配置境界时服务端已在时间推进/读档口接力寻回清槽，
    // 此处只展示尚封着的存量与寻回门槛）。
    sealedCultivation: {
      has: !!sealedCultivationStore && sealedCultivationStore.amount > 0,
      amount: sealedCultivationStore?.amount ?? 0,
      fromLifeNo: sealedCultivationStore?.fromLifeNo ?? 0,
      retrieveRealmName: realmsFor(settings)[ATTRITION.sealedCultivation.retrieveRealmIdx]?.name ?? "",
    },
    // 第 25 批 U-116：破境丹品质分账（读档已对账，此处原样下发）。
    brkTiers: { low: c.brkTiers?.low ?? 0, mid: c.brkTiers?.mid ?? 0, high: c.brkTiers?.high ?? 0 },
    // 第 25 批 U-121：根基感悟整形（追回当刻服务端已置
    // surpassed，整形自然转入破而后立态）。
    rootInsight: {
      active: !!c.rootInsight && !c.rootInsight.surpassed,
      surpassed: !!c.rootInsight?.surpassed,
      peakRealmName: c.rootInsight?.peakRealmName ?? "",
      recultivateBonusPct: ATTRITION.rootInsight.recultivateBonusPct,
      surpassedBreakthroughBonus: ATTRITION.rootInsight.surpassedBreakthroughBonus,
    },
    // 第 26 批 U-125：永久属性池整形（本体读跨世池、派生加
    // 成按本世镜像现算，与服务端结算同源）。
    permPool: {
      points: permPoolStore?.points ?? 0,
      attrCap: ATTRITION.permPool.attrCap,
      might: permPoolStore?.might ?? 0, speed: permPoolStore?.speed ?? 0,
      guard: permPoolStore?.guard ?? 0, spirit: permPoolStore?.spirit ?? 0,
      combatBonus: permPoolCheckBonus(c, "combat"),
      exploreBonus: permPoolCheckBonus(c, "explore"),
      hpBonus: (c.permAlloc?.guard ?? 0) * ATTRITION.permPool.guardHpPerPoint,
      cultPct: permPoolCultivatePct(c),
    },
    // 第 26 批 U-111：星蕴星座整形（节点全表带本世等级；重
    // 洗可用 = 本世未洗过且有星可摘）。
    starChart: {
      points: starChartStore?.points ?? 0,
      allocated: starAllocatedTotal(starChartStore?.nodes ?? {}),
      keepPct: ATTRITION.starChart.keepPct,
      respecPct: ATTRITION.starChart.respecPct,
      respecAvailable: (c.starRespecLife ?? 0) !== c.lifeNo && Math.floor(starAllocatedTotal(starChartStore?.nodes ?? {}) * ATTRITION.starChart.respecPct / 100) > 0,
      nodes: ATTRITION.starChart.nodes.map((n) => ({
        id: n.id, name: n.name, branch: n.branch, desc: n.desc, effectText: n.effectText,
        level: starChartStore?.nodes?.[n.id] ?? 0, max: n.max,
      })),
    },
    // 第 26 批 U-127：道经残卷持有数（跨世）与本世定向标示。
    daoScrolls: daoScrollsCount,
    // 第 27 批 U-129/U-128/U-100 整形（倾向/形态读角色字
    // 段；canRevive 与 reviveRemnant 守卫同源：已陨落、结
    // 算未生成（hasReincarnation 入参）、息壤足够）。
    demonTendency: Math.max(0, c.demonTendency ?? 0),
    demonThreshold: ATTRITION.demon.threshold,
    demonized: !!c.demonized,
    soulForm: c.soulForm ?? "",
    remnantRevival: {
      soil: Math.max(0, c.revivalSoil ?? 0),
      need: ATTRITION.revival.soilNeed,
      keepCultPct: ATTRITION.revival.keepCultPct,
      reviveYears: ATTRITION.revival.reviveYears,
      canRevive: !!c.dead && !hasReincarnation && (c.revivalSoil ?? 0) >= ATTRITION.revival.soilNeed,
    },
    // 第 28 批 U-133/U-134：乘区明细与槽位阶梯现状（与服务端
    // cultivationZonesOf / realmSlotsFor 同源现算）。
    multiplierZones: zones.map((z) => ({
      id: z.id, name: z.name, pct: z.pct, capPct: z.capPct,
      sources: z.sources.map((s) => ({ label: s.label, pct: s.pct })),
    })),
    realmSlots: {
      techniqueCap: techniqueSlotCapFor(c),
      techniqueUsed: Object.keys(c.techProgress ?? {}).filter((id) => id !== c.techniqueId).length,
      jadePieceCap: jadePieceCapFor(c),
      jadePieces,
    },
    daoBlessing: c.daoBlessing ?? null,
    // 第 19 批 U-066：本命法宝吞噬进阶状态（点数读跨世表、
    // 档位派生；矿石全表带行囊持有数，供吞噬区点选）。
    devour: (() => {
      const points = c.artifactId ? (devourRecord[c.artifactId] ?? 0) : 0;
      return {
        tier: devourTierForPoints(points), points,
        nextAt: devourNextTierPoints(points),
        maxTier: LEGACY_PATHS.artifactDevour.tiers.length,
        ores: FORGE.tiers.map((t) => ({ id: t.id, name: t.name, tier: t.tier, count: oreCountFor(c, t.id) })),
      };
    })(),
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
    relations: c.relations.map((r) => {
      const npcDef = npcById(r.npcId);
      const comDef = r.commission ? SOCIAL_LIFE.commission.kinds.find((k) => k.id === r.commission!.kindId) : undefined;
      return { ...r, retroMark: c.retroMarks?.[r.npcId] ?? "", tierName: affectionTierFor(r.kind, r.bond), axis: affectionAxisOf(r.kind, r.bond), axisTierName: affectionAxisTierFor(affectionAxisOf(r.kind, r.bond)), gifts: r.gifts ?? 0, duels: r.duels ?? 0,
        personalityName: npcTraitDefOf(npcDef).name, specialty: npcDef?.specialty ?? "", specialtyName: npcDef ? (CRAFT_SKILLS.kinds[npcDef.specialty as keyof typeof CRAFT_SKILLS.kinds]?.label ?? "") : "",
        successor: !!r.successor, cult: r.cult ?? 0,
        commission: r.commission && comDef ? { name: comDef.name, needText: comDef.needText, monthsLeft: Math.max(0, r.commission.deadlineMonth - c.totalMonths), rewardStones: r.commission.rewardStones } : null,
        cohabiting: !!c.cohabitNpcId && c.cohabitNpcId === r.npcId,
        line: r.line ?? "", lineEnding: r.lineEnding ?? "", partnerPath: r.partnerPath ?? "", partnerKind: r.partnerKind ?? "",
        gearTier: r.gearTier ?? 0, gearName: (r.gearTier ?? 0) > 0 ? (SOCIAL_ROUTES.partnerGear.tiers[(r.gearTier ?? 1) - 1]?.name ?? "") : "", gearBonus: partnerGearBonusFor(r.gearTier ?? 0), jointDone: !!r.jointDone, bondTitle: r.bondTitle ?? "",
        // 第 37 批整形：牵绊/羁绊成长线/赠礼档/支线/关键人物/
        // 同行者——数值读存档字段、文案与门槛现查配置表，与
        // 服务端守卫同源（所见即所拦）。
        fate: r.fate ?? 0, pastFate: pastBondsStore[r.npcId] ?? 0,
        bondXp: r.bondXp ?? 0, bondLevel: r.bondLevel ?? 0, bondLevelName: bondLineLevelFor(r.bondLevel ?? 0)?.name ?? "",
        bondNext: (() => { const nx = bondLineLevelFor((r.bondLevel ?? 0) + 1); return nx ? `晋「${nx.name}」：经验 ${nx.xpNeed} · ${r.kind === "enemy" ? "仇怨" : "情谊"} ${nx.bondNeed}${nx.giftsNeed > 0 ? ` · 赠礼 ${nx.giftsNeed} 次` : ""}${nx.duelsNeed > 0 ? ` · 决斗 ${nx.duelsNeed} 次` : ""}` : ""; })(),
        giftTier: r.giftTier ?? 0,
        storyStage: r.storyStage ?? 0, storyDone: !!r.storyDone,
        storyNext: (() => { const line = storylineFor(r.npcId); if (!line || r.storyDone) return ""; const st = line.stages[r.storyStage ?? 0]; return st ? `下一幕「${st.title}」· ${locById(st.locationId)?.name ?? st.locationId} · 情谊 ${st.gateBond}` : ""; })(),
        figureFaction: keyFigureFor(r.npcId)?.faction ?? "", figureKnown: !!r.figureKnown,
        figureScheme: r.figureKnown ? (keyFigureFor(r.npcId)?.scheme ?? "") : "",
        isCompanion: (c.companionNpcId ?? "") !== "" && c.companionNpcId === r.npcId,
        // 第 38 批整形：轻松社交线进度与下一幕门槛（U-249）、
        // 跨世不对等形态（U-252）——数值读存档、门槛现查配置。
        lightStage: r.lightStage ?? 0, lightTotal: lightLineFor(r.npcId)?.stages.length ?? 0,
        lightNext: (() => { const line = lightLineFor(r.npcId); if (!line) return ""; const st = line.stages[r.lightStage ?? 0]; return st ? `下一幕闲谈 · 牵绊 ${st.gateFate}` : ""; })(),
        asymMode: r.asymMode ?? "",
        // 第 39 批整形：分组（U-262）、师父本世身份（U-264）、
        // 重逢抉择资格（U-260：带不对等形态或跨世牵绊达门槛、
        // 且本世未用过）——与服务端守卫同源。
        groupId: groupForNpc(r.npcId)?.id ?? "", groupName: groupForNpc(r.npcId)?.name ?? "",
        masterIdentity: r.masterIdentity ?? "",
        masterIdentityName: r.masterIdentity ? (SOCIAL_DYNAMICS.master.identities.find((i) => i.id === r.masterIdentity)?.name ?? "") : "",
        reunionActed: !!r.reunionActed,
        reunionEligible: r.kind !== "enemy" && !r.reunionActed && ((r.asymMode ?? "") !== "" || (pastBondsStore[r.npcId] ?? 0) >= SOCIAL_DYNAMICS.reunion.minPastFate),
        // 第 40 批整形：话题库逐话题状态（U-272：门槛读配置、
        // 已问读存档，与服务端 topicAsk 守卫同源）、燃命标记
        // （U-267）、亦师亦敌双轨（U-268：无双轨为 −1）。
        topics: topicsForNpc(r.npcId).map((t) => {
          const asked = r.topicsAsked ?? [];
          return {
            id: t.id, name: t.name, category: t.category, minBond: t.minBond,
            locked: r.bond < t.minBond, asked: asked.includes(t.id),
            followup: t.followup ? { name: t.followup.name, minBond: t.followup.minBond, locked: r.bond < t.followup.minBond, asked: asked.includes(`${t.id}:f`) } : null,
          };
        }),
        sacrificeActed: !!r.sacrificeActed,
        dualMaster: typeof r.dualMaster === "number" ? r.dualMaster : -1,
        dualEnemy: typeof r.dualEnemy === "number" ? r.dualEnemy : -1,
        dominantKind: dominantKindOf(r) };
    }),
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
        element: tech.element, affinity: techAffinityFor(c, tech),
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
          element: t.element, affinity: techAffinityFor(c, t),
        };
      })
      .sort((a, b) => Number(b.active) - Number(a.active) || techGradeRank(b.grade) - techGradeRank(a.grade)),
    destinyName: destiny?.name ?? "",
    destinyDesc: destiny?.desc ?? "",
    destinyPassives: destiny?.passives ?? [],
    sectRankName: sectRankById(c.sectRankId)?.name ?? "",
    birthSectId: c.birthSectId ?? "",
    birthSectName: c.birthSectId ? (birthSectById(c.birthSectId)?.name ?? "") : "",
    birthSectSchoolName: c.birthSectId ? (schoolById(birthSectById(c.birthSectId)?.schoolId ?? "")?.name ?? "") : "",
    sectNext: nextRank ? { name: nextRank.name, contribNeed: nextRank.contribNeed, realmNeed: nextRank.realmNeed, grantName: artifactById(sectGrantForRank(nextRank.id)?.artifactId ?? "")?.name ?? "" } : null,
    // U-174/U-184/U-185：准入预告与在宗历时——与 sect 动作的 join
    // 分支同一口径现算（准入表查灵根、高品质遗藏上提一阶至多到
    // 内门），玩家点拜入之前就知道自己会入哪一阶、为什么。
    sectAdmission: (() => {
      if (c.sectRankId) return null;
      const adm = admissionForRoot(c.rootId);
      let rankId = adm?.rankId ?? "outer";
      let cacheBumped = false;
      // 遗藏品质查 GameState 级数据，toCharacter 只拿到角色本体，
      // 此处由 toResponse 注入（见下方 sectAdmissionCacheRich）。
      if (sectAdmissionCacheRich) {
        const order = SECT_RANKS.map((r) => r.id);
        const idx = order.indexOf(rankId);
        const innerIdx = order.indexOf("inner");
        if (idx >= 0 && idx < innerIdx) { rankId = order[idx + 1] ?? rankId; cacheBumped = true; }
      }
      return { rankName: sectRankById(rankId)?.name ?? rankId, note: adm?.note ?? "按例登记", cacheBumped };
    })(),
    sectServiceMonths: c.sectRankId ? Math.max(0, c.totalMonths - (c.sectJoinedTotalMonths ?? 0)) : 0,
    // U-482：熟练度面板整形——四门按配置表顺序逐门算派生量（熟练
    // 度/等级/下一档/破限解锁），客户端只展示不判定。
    craftSkills: CRAFT_KINDS.map((kind) => {
      const uses = Math.max(0, Math.floor(c.craftUses?.[kind] ?? 0));
      const lvl = craftLevelDefFor(uses);
      const next = craftNextLevelDef(uses);
      const def = CRAFT_SKILLS.kinds[kind];
      return {
        kind, label: def.label, uses,
        // U-488：面板熟练度含心得帖帖学所得（craftProficiencyOf 口径，
        // 与 state.ts 注释一致）；等级/破限仍只认 uses 实操次数。
        proficiency: craftProficiencyOf(c, kind),
        level: lvl.level, levelName: lvl.name,
        yieldPct: craftYieldPctFor(kind, lvl.level),
        years: craftYearsOf(c, kind),
        timeYieldPct: craftTimeYieldPctOf(c, kind),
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
  // U-386：本地点探索计数与组计数同周期（weekKey），过期周一律按 0 展示。
  const exploreCounts = c && c.weekKey === wk ? (c.exploreCounts ?? {}) : {};
  // U-020：转生继承清单三栏——按本次结算的实际状态现算（仅结算
  // 存在且有当事角色时有内容）：带走 = 继承修为/记忆判定/已赎回
  // 保留/免费带走/承世玉；留下 = 未赎回候选与未取回的遗藏（留在
  // 原地等后世）；清零 = 本世家当（灵石/丹药/宗门/修为余数）。
  const reForInheritance = state.reincarnation;
  const inheritance = (() => {
    const empty = { carry: [] as { label: string; value: string }[], leave: [] as { label: string; value: string }[], zero: [] as { label: string; value: string }[] };
    if (!reForInheritance || !c) return empty;
    const rate = state.settings.q3.value === "generous" ? 0.3 : state.settings.q3.value === "recommended" ? 0.1 : 0;
    // U-065：抉择选了天赋/法宝时修为通道关闭，继承修为按 0 列账。
    const inherited = reForInheritance.inheritFocus === "talent" || reForInheritance.inheritFocus === "artifact" ? 0 : Math.floor(c.totalCultivation * rate);
    const carry: { label: string; value: string }[] = [
      { label: "继承修为", value: `${inherited} 点（累计修为 ${c.totalCultivation} 留 ${Math.round(rate * 100)}%）` },
      { label: "记忆", value: reForInheritance.memoryKept ? "上一世记忆保留（更早世只剩残片）" : "记忆封印，只余前尘残片" },
    ];
    for (const k of reForInheritance.keepsakes) {
      const cand = reForInheritance.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id);
      carry.push({ label: cand ? (k.kind === "artifact" ? "本命法宝" : k.kind === "technique" ? "功法" : k.kind === "destiny" ? "道体命格" : "遗藏") : "保留", value: `${cand?.name ?? k.id}（传承点 ${cand?.cost ?? 0} 已赎回）` });
    }
    const freeTech = reForInheritance.freeTechniqueId ? (reForInheritance.freeTechniqueCandidates ?? []).find((f) => f.id === reForInheritance.freeTechniqueId) : null;
    if (freeTech) carry.push({ label: "功法（图鉴免费带走）", value: `${freeTech.name}（凭精通印记，不花传承点）` });
    const entryTech = reForInheritance.entryTechniqueId ? (reForInheritance.entryTechniqueCandidates ?? []).find((f) => f.id === reForInheritance.entryTechniqueId) : null;
    if (entryTech) carry.push({ label: "功法（传承点入门）", value: `${entryTech.name}（入门价 ${entryTech.cost} 传承点，下一世自第一层从头练）` });
    if (c.jadeLayers > 0) carry.push({ label: "承世玉", value: `${c.jadeLayers} 层随魂魄过桥` });
    carry.push({ label: "传承点", value: `余 ${c.legacyPoints + reForInheritance.legacyEarned + (reForInheritance.regretLegacy ?? 0) + (reForInheritance.lifeTaskLegacy ?? 0)}（含本世新得 +${reForInheritance.legacyEarned}${(reForInheritance.regretLegacy ?? 0) > 0 ? `、遗憾奖励 +${reForInheritance.regretLegacy}` : ""}${(reForInheritance.lifeTaskLegacy ?? 0) > 0 ? `、清单奖励 +${reForInheritance.lifeTaskLegacy}` : ""}，赎回支出另扣）` });
    carry.push({ label: "轮回点", value: `余 ${state.reincarnationPoints}（含本世发放 +${reForInheritance.pointsEarned + reForInheritance.shardPointsEarned}）` });
    const leave: { label: string; value: string }[] = [];
    for (const cand of reForInheritance.keepsakeCandidates) {
      if (reForInheritance.keepsakes.some((k) => k.kind === cand.kind && k.id === cand.id)) continue;
      if (cand.kind === "technique" && reForInheritance.freeTechniqueId === cand.id) continue;
      leave.push({ label: cand.kind === "artifact" ? "本命法宝" : cand.kind === "technique" ? "功法" : cand.kind === "destiny" ? "道体命格" : "遗藏", value: `${cand.name}——未赎回，留在这一世` });
    }
    for (const b of state.buried) leave.push({ label: "前世遗藏", value: `「${b.treasureName}」仍埋在原地，等后世寻回` });
    if (state.selfBuried) leave.push({ label: "亲手埋宝", value: `「${state.selfBuried.itemName}」埋于「${state.selfBuried.locationName}」，等后世取回` });
    if (state.deathCache) leave.push({ label: "死前埋宝", value: `一批资源藏于「${state.deathCache.locationName}」，等后世迎战守宝傀儡取回` });
    if (state.daoyunBead) leave.push({ label: "道蕴珠", value: `${state.daoyunBead.amount} 点修为封于「${state.daoyunBead.locationName}」，等后世寻回` });
    const zero: { label: string; value: string }[] = [
      { label: "灵石", value: `${c.stones} 枚全数散尽` },
      { label: "丹药", value: `回血丹 ${c.pills.heal} / 修为丹 ${c.pills.cult} / 破境丹 ${c.pills.brk} 一并清零` },
      { label: "宗门", value: `身份「${sectRankById(c.sectRankId)?.name ?? "散修"}」与贡献 ${c.sectContrib} 清零，洞府 ${c.caveLevel} 级归于无主` },
      { label: "修为余数", value: `${c.totalCultivation - inherited} 点散归天地` },
      { label: "人际关系", value: `本世 ${c.relations.length} 段关系留在本世` },
    ];
    return { carry, leave, zero };
  })();
  return {
    settings: state.settings,
    rulesLocked: state.rulesLocked,
    character: c ? toCharacter(c, state.settings, state.retroUnlocked, !!c && !c.sectRankId && state.buried.some((b) => b.buriedLife < c.lifeNo && (treasureById(b.treasureId)?.legacyCost ?? 0) >= SECT_ADMISSION.cacheBumpMinLegacyCost), state.artifactDevour ?? {}, state.mainline.shards, state.jadeSlipLevel ?? 0, state.trumpCardLevel ?? 0, state.sealedCultivation ?? null, state.permPool ?? null, state.starChart ?? null, state.daoScrolls ?? 0, !!state.reincarnation, cultivationZonesOf(state, c), (state.jadeLoadout ?? []).length, state.pastBonds ?? {}) : null,
    lives: state.lives.map((l) => ({ ...l, biography: l.biography ?? "", yearbook: l.yearbook ?? [], identityClear: l.identityClear ?? false })),
    // U-017：保留分层清单（静态两栏 + 当前口径现算）。
    inheritanceTiers: {
      inheritRatePct: state.settings.q3.value === "generous" ? 30 : state.settings.q3.value === "recommended" ? 10 : 0,
      legacyPoints: c ? c.legacyPoints + (state.reincarnation?.legacyEarned ?? 0) + (state.reincarnation?.regretLegacy ?? 0) + (state.reincarnation?.lifeTaskLegacy ?? 0) - (state.reincarnation ? state.reincarnation.keepsakes.reduce((sum, k) => sum + (state.reincarnation?.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0) + (state.reincarnation.entryTechniqueId ? ((state.reincarnation.entryTechniqueCandidates ?? []).find((x) => x.id === state.reincarnation?.entryTechniqueId)?.cost ?? 0) : 0) : 0) : 0,
      reincarnationPoints: state.reincarnationPoints,
      shards: state.mainline.shards,
      zero: LIFE_SUMMARY.tiers.zero, keep: LIFE_SUMMARY.tiers.keep,
      // 第 24 批 U-109：第三栏「永久」——永久装备/被动/稀有资
      // 源与 Boss 关键道具解锁的区域（静态清单出自配置表）+
      // 已凭票区域数现算（regionTickets 本体即关键道具解锁
      // 的落盘清单，跨世不清零）。
      permanent: LIFE_SUMMARY.tiers.permanent,
      ticketedRegions: (state.regionTickets ?? []).length,
    },
    // U-064：轮回碑刻录（按世核对配置表成就定义）。
    stele: state.lives.map((l) => ({ lifeNo: l.lifeNo, name: l.name, marks: steleMarksFor(l).map((s) => ({ id: s.id, label: s.label, desc: s.desc })) })),
    // U-071：境界图鉴（当前境界体系逐境基础盘 + 每阶门槛，现算）。
    realmCodex: {
      realms: realmsFor(state.settings).map((r, i) => ({
        name: r.name, lifespan: r.lifespan, hp: r.hp, mp: r.mp,
        stageCaps: [0, 1, 2, 3].map((s) => threshold(i, s)),
        fullCost: threshold(i, 3),
      })),
      currentRealmIdx: c?.realmIdx ?? 0, currentStageIdx: c?.stageIdx ?? 0,
    },
    // U-077：记忆指路——上一世真实记录（止步境界/死因）与本世
    // 记忆状态（清晰/封印）拼装的路线与避坑提示；只展示。
    memoryGuide: (() => {
      if (!c || c.dead || c.lifeNo < 2) return null;
      const last = state.lives[state.lives.length - 1];
      if (!last) return null;
      // 第 21 批 U-089：记忆保留下来但尚未觉醒（年龄未满配置
      // 门槛）时，指路只给一条待觉醒提示——觉醒前看不见前世
      // 的路（只改觉醒时机，保留与否仍由 Q12 说了算）。
      const keptRaw = c.memoryTier === last.lifeNo && !c.sealedMemory;
      if (keptRaw && !c.memoryAwakened) {
        return { lifeNo: last.lifeNo, kept: false, tips: [{ title: "前世记忆待觉醒", text: `你隐隐知道自己带着上一世的记忆——可它还睡着。要等年满 ${MEMORY_ANCHORS.awakenAge} 岁，那团雾才会散开；在那之前，前世的路，你还看不真切。` }] };
      }
      // 第 23 批 U-099：陨丹在身时记忆展示按封印处理——指路
      // 只给陨丹与解除进度（记忆本身没丢、判定没变，丹化即
      // 全解；优先级在忘情水之上：丹封的是「看」这一层）。
      if (c.fatePill) {
        const cfg = MEMORY_SEALS.fatePill;
        const realmName = realmsFor(state.settings)[cfg.unlockRealmIdx]?.name ?? "下一境";
        return { lifeNo: last.lifeNo, kept: false, tips: [{ title: "陨丹封情", text: `丹田里那枚陨丹封着你的情感——上一世的记忆明明还在，却像隔着一层雾，怎么也看不真切。解法：修为踏入${realmName}（今 ${c.realmIdx >= cfg.unlockRealmIdx ? "已达" : "未达"}）、前世之谜拼回 ${cfg.unlockShards} 枚碎片（今 ${state.mainline?.shards ?? 0} 枚）——两样齐了，丹自化开，记忆与人情一齐回来。` }] };
      }
      // 第 23 批 U-098：忘情水封着时指路只给封印进度与下一
      // 处触景地（外加凭残片避坑）——记忆没丢全，走到地方
      // 就逐段回来；尽复后恢复完整指路（只改时机）。
      if (keptRaw && c.wangqing && c.wangqing.restored < c.wangqing.total) {
        const wq = c.wangqing;
        const nextId = wq.pending[0];
        const nextName = nextId ? (locById(nextId)?.name ?? nextId) : "";
        const avoid = MEMORY_GUIDE.causeAvoid[lifeCauseKindOf(last.cause)] ?? "";
        const frags = state.fragments.filter((x) => x.lifeNo === last.lifeNo);
        const tips: { title: string; text: string }[] = [
          { title: "忘情水封印", text: `上一世的记忆被忘情水封成了 ${wq.total} 段，已触景恢复 ${wq.restored} 段。${nextName ? `下一段沉在「${nextName}」的景致里——去那里走走，触景生情，自会想起。` : ""}封印只改恢复的时机：记得多少，仍由陨落那一刻的判定说了算。` },
        ];
        if (avoid) tips.push({ title: "凭残片避坑", text: avoid });
        for (const f of frags.slice(0, 2)) tips.push({ title: `残片 · ${f.label}`, text: "细节还封在忘情水里，只余这个标题可查——它提到的事，这一世留个心眼。" });
        return { lifeNo: last.lifeNo, kept: false, tips };
      }
      const kept = keptRaw;
      const avoid = MEMORY_GUIDE.causeAvoid[lifeCauseKindOf(last.cause)] ?? "";
      const frags = state.fragments.filter((x) => x.lifeNo === last.lifeNo);
      const tips: { title: string; text: string }[] = [];
      if (kept) {
        tips.push({ title: "前世的路 · 路线", text: MEMORY_GUIDE.roadText.replace("{realm}", last.realmText) });
        if (avoid) tips.push({ title: "前世的路 · 避坑", text: avoid });
        for (const f of frags.slice(0, 2)) tips.push({ title: `记得 · ${f.label}`, text: f.detail });
      } else {
        tips.push({ title: "记忆封印", text: MEMORY_GUIDE.sealedText });
        if (avoid) tips.push({ title: "凭残片避坑", text: avoid });
        for (const f of frags.slice(0, 3)) tips.push({ title: `残片 · ${f.label}`, text: "细节已模糊，只余这个标题可查——它提到的事，这一世留个心眼。" });
      }
      return { lifeNo: last.lifeNo, kept, tips };
    })(),
    // U-081：前世残魂（苏醒进度 = 记忆碎片收集进度，现算）。
    remnantSoul: (() => {
      const stage = remnantStageFor(state.mainline.shards);
      return {
        shards: state.mainline.shards, total: MAINLINE_TOTAL_SHARDS,
        pct: MAINLINE_TOTAL_SHARDS > 0 ? Math.round((state.mainline.shards / MAINLINE_TOTAL_SHARDS) * 100) : 0,
        stageLabel: stage.label, text: stage.text, done: state.mainline.done,
      };
    })(),
    log: state.log.slice(0, 40),
    // 第 61 批 U-584：flag 字典下发（life 本世派生 / meta 跨世 /
    // story 叙事自著三段，内部键 __lifeNo 不下发）——U-588 控制
    // 面板主线进度视图的数据面在本段与 mainline 段。
    flags: flagSegments(state.flags),
    // 第 61 批 U-615：战斗属性面板（攻击/防御/速度/灵力 + 逐源
    // 列账）；无角色时为 null。
    combatAttrs: c ? combatAttributesOf(state, c) : null,
    // 第 61 批 U-555：当前内容编译版本号（compiled-manifest）。
    contentVersion: CONTENT_VERSION,
    chronicle: (() => {
      const KIND_LABELS: Record<string, string> = {
        hint: "提示", shop: "坊市", death: "陨落", birth: "降生", breakthrough: "突破",
        fight: "斗法", explore: "探索", event: "机缘", sect: "宗门", social: "社交",
        craft: "副职", reincarnate: "轮回", mainline: "主线", system: "系统",
      };
      const items = state.log.map((e) => ({
        id: e.id, lifeNo: e.lifeNo, age: typeof e.age === "number" ? e.age : null,
        kind: e.kind, kindLabel: KIND_LABELS[e.kind] ?? "纪事",
        title: typeof e.age === "number" ? `第 ${e.lifeNo} 世 · ${e.age} 岁` : `第 ${e.lifeNo} 世`,
        text: e.text,
      }));
      return { total: items.length, lives: [...new Set(items.map((i) => i.lifeNo))], items };
    })(),
    fragments: state.fragments,
    // U-426：跨世因果清单照实下发（条目皆为玩家可见信息，无保
    // 密项，与 U-422 遗藏埋点的防泄口径不相干）。
    karmaLedger: (state.karmaLedger ?? []).map((k) => ({ id: k.id, lifeNo: k.lifeNo, subject: k.subject, reason: k.reason, kind: k.kind, locationName: k.locationName })),
    // 第 21 批 U-082：生死簿名册整形（档位与反哺按累计录名数
    // 现查配置表，与结算快照同一份数据）。
    bookRoster: (() => {
      const roster = state.bookRoster ?? [];
      const tier = bookTierFor(roster.length);
      return {
        total: roster.length,
        tierLabel: tier?.label ?? "",
        boostText: tier ? bookBoostText(tier.boost) : "无",
        nextAt: bookNextTierAt(roster.length),
        entries: roster.map((r) => ({ name: r.name, kind: r.kind, lifeNo: r.lifeNo })),
      };
    })(),
    // 第 21 批 U-083：前世身份拼图整形（已找回的失物按配置表
    // 顺序拼段，文案读配置原文）。
    identity: (() => {
      const foundIds = state.identityFound ?? [];
      return {
        found: foundIds.length,
        total: MEMORY_ANCHORS.lostItems.items.length,
        segments: MEMORY_ANCHORS.lostItems.items
          .filter((i) => foundIds.includes(i.id))
          .map((i) => ({ id: i.id, name: i.name, identityText: i.identityText, locationName: locById(i.locationId)?.name ?? i.locationId })),
      };
    })(),
    // U-431：跨世见证集照实下发（条目皆为玩家可见信息——见证
    // 是玩家亲历的世界背景，无保密项）。
    witnessedLegends: (state.witnessedLegends ?? []).map((w) => ({ id: w.id, legendId: w.legendId, name: w.name, choiceLabel: w.choiceLabel, witnessLife: w.witnessLife, echoText: w.echoText })),
    // U-398：游历日记最近 30 条倒序下发（全量在存档里，页面折叠区展示）。
    travelDiary: (state.travelDiary ?? []).slice(-30).reverse().map((d) => ({ id: d.id, lifeNo: d.lifeNo, whenText: d.whenText, locationName: d.locationName, eventTitle: d.eventTitle, optionLabel: d.optionLabel, success: d.success })),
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
    // U-043：死前埋宝整形——存档本体的人话清单 + 派生呈现量
    // （here/sameLife/守宝傀儡，均按当前角色现算；无角色或无
    // 未取回埋宝时为 null）。
    deathCache: (() => {
      const dc = state.deathCache;
      if (!dc || !c) return null;
      const g = deathCacheGuardianInfo(state);
      return {
        itemsText: deathCacheItemsText(dc), locationId: dc.locationId, locationName: dc.locationName, buriedLife: dc.buriedLife,
        here: dc.locationId === c.locationId, sameLife: dc.buriedLife === c.lifeNo,
        guardianName: g?.name ?? "", guardianDc: g?.dc ?? 0,
      };
    })(),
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
      relationScore: state.reincarnation.relationScore ?? 0,
      reunionScore: state.reincarnation.reunionScore ?? 0,
      reviewWeb: state.reincarnation.reviewWeb ?? [],
      sacrificeNote: state.reincarnation.sacrificeNote ?? "",
      // U-614：已免费带走的那一门从赎回候选下发里过滤（存档候选
      // 池不动，改选/取消免费带走后自动恢复显示）；keptCost 仍按
      // 存档候选池全量查价（下方），账目不受过滤影响。
      keepsakeCandidates: state.reincarnation.keepsakeCandidates.filter((k) => !(k.kind === "technique" && state.reincarnation?.freeTechniqueId && k.id === state.reincarnation.freeTechniqueId) && !(noRootNext && k.kind === "technique" && techById(k.id)?.kind === "法修")),
      keepsakes: state.reincarnation.keepsakes.map((k) => ({
        kind: k.kind, id: k.id,
        name: k.kind === "artifact" ? (ARTIFACTS.find((a) => a.id === k.id)?.name ?? k.id) : k.kind === "technique" ? (techById(k.id)?.name ?? k.id) : k.kind === "destiny" ? (destinyById(k.id)?.name ?? k.id) : (treasureById(k.id)?.name ?? k.id),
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
      keptCost: state.reincarnation.keepsakes.reduce((sum, k) => sum + (state.reincarnation?.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0)
        // U-051：已选入门的入门价并入支出对账（与服务端落账同口径）。
        + (state.reincarnation.entryTechniqueId ? ((state.reincarnation.entryTechniqueCandidates ?? []).find((x) => x.id === state.reincarnation?.entryTechniqueId)?.cost ?? 0) : 0),
      chosenOrigin: state.reincarnation.chosenOrigin,
      memoryKept: state.reincarnation.memoryKept,
      memoryNote: state.reincarnation.memoryNote,
      artifactShattered: state.reincarnation.artifactShattered,
      // U-432：借尸选项快照与选定状态照实下发（旧结算经存档
      // 注册表补 null/false，无凭据时面板整段不显示）。
      corpseOption: state.reincarnation.corpseOption ? { ...state.reincarnation.corpseOption } : null,
      corpseChosen: state.reincarnation.corpseChosen ?? false,
      // U-013/U-018/U-020：小传、大事记与三栏继承清单（旧结算补
      // 空串/空数组；三栏按当前结算状态现算，见上方 inheritance）。
      biography: state.reincarnation.biography ?? "",
      yearbook: state.reincarnation.yearbook ?? [],
      inheritance,
      // U-027：转世身候选照实下发（特质天赋的名号/品阶/说明按
      // 天赋池现查拼接）；旧结算候选为空、面板整段不显示。
      rebirthBodies: (state.reincarnation.rebirthBodies ?? []).map((b) => {
        const t = talentById(b.talentId);
        return { ...b, talentName: t?.name ?? "", talentTier: t?.tier ?? "", talentDesc: t?.desc ?? "" };
      }),
      chosenBodyIdx: state.reincarnation.chosenBodyIdx ?? -1,
      // U-049：词条池与已选定词条（未选收敛为空串）。
      boonChoices: state.reincarnation.boonChoices ?? [],
      boonTalentId: state.reincarnation.boonTalentId ?? "",
      // U-031：评分池与已选定评分天赋（未选收敛为空串）。
      scoreTalentChoices: state.reincarnation.scoreTalentChoices ?? [],
      scoreTalentId: state.reincarnation.scoreTalentId ?? "",
      // U-029：上一世已带天赋全形 + 玩家取舍名单（未干预为 null）。
      pastTalents: (c?.talentIds ?? []).flatMap((id) => {
        const t = talentById(id);
        return t ? [{ id: t.id, name: t.name, tier: t.tier, desc: t.desc }] : [];
      }),
      talentKeepIds: state.reincarnation.talentKeepIds ?? null,
      // U-051：入门候选照实下发（下一世无灵根时引气类同赎回口
      // 径过滤，存档候选不动、改选灵根后恢复）；entryCost 与
      // keptCost 里的入门分量同值。
      entryTechniqueCandidates: (state.reincarnation.entryTechniqueCandidates ?? []).filter((x) => !(noRootNext && techById(x.id)?.kind === "法修")),
      entryTechniqueId: state.reincarnation.entryTechniqueId ?? "",
      entryCost: state.reincarnation.entryTechniqueId ? ((state.reincarnation.entryTechniqueCandidates ?? []).find((x) => x.id === state.reincarnation?.entryTechniqueId)?.cost ?? 0) : 0,
      // U-065：三选一抉择（未抉择收敛为空串）。
      inheritFocus: state.reincarnation.inheritFocus ?? "",
      // U-056：遗憾核对结果（结算生成时已核对落账，此处只整形）。
      regretReport: (() => {
        const items = state.reincarnation?.regretItems ?? [];
        return {
          items,
          doneCount: items.filter((i) => i.done).length, total: items.length,
          legacy: state.reincarnation?.regretLegacy ?? 0, shards: state.reincarnation?.regretShards ?? 0,
        };
      })(),
      // 第 16 批：U-014 因果快照照实下发（旧结算经注册表补零快照）。
      causality: (() => {
        const cz = state.reincarnation?.causality;
        return {
          score: cz?.score ?? 0, tierName: cz?.tierName ?? "", text: cz?.text ?? "",
          boostText: cz?.boostText ?? "", rootUp: cz?.rootUp ?? false,
        };
      })(),
      // U-038：审判快照照实下发（旧结算为 null）。
      judgment: state.reincarnation.judgment ? {
        name: state.reincarnation.judgment.name, text: state.reincarnation.judgment.text,
        karmaTierLabel: state.reincarnation.judgment.karmaTierLabel,
        causeLabel: state.reincarnation.judgment.causeLabel,
        bonusText: state.reincarnation.judgment.bonusText,
      } : null,
      // U-037/U-039：功德账——总量读快照、已花按已购清单现算，
      // 机缘/秘宝清单按配置全量下发并标已购/已唤醒。
      merit: (() => {
        const re = state.reincarnation;
        const spent = meritSpentOf(re);
        return {
          total: re?.merit ?? 0, spent, left: Math.max(0, (re?.merit ?? 0) - spent),
          fates: MERIT.fates.map((f) => ({
            id: f.id, name: f.name, desc: f.desc, cost: f.cost, bonusText: f.bonusText,
            bought: (re?.meritFateIds ?? []).includes(f.id),
          })),
          dormantTreasures: MERIT.dormantTreasures.flatMap((d) => {
            const def = artifactById(d.artifactId);
            if (!def) return [];
            return [{
              artifactId: d.artifactId, name: def.name, desc: def.desc, purifyDesc: d.desc,
              cost: d.cost, awakened: (re?.awakenedTreasureIds ?? []).includes(d.artifactId),
            }];
          }),
        };
      })(),
      // 第 17 批：U-052 折算点数照实下发；U-022 掉落存量按快照
      // 整形成条目（份额文案与服务端交付同一份配置）；U-057
      // 勾名状态与行囊三丹；U-074 点亮候选（条件文案现查配置）。
      survivalGained: state.reincarnation.survivalGained ?? 0,
      dropKeep: (() => {
        const re = state.reincarnation;
        const stock = re?.dropStock ?? { stones: 0, pills: { heal: 0, cult: 0, brk: 0 }, ores: {}, bait: 0 };
        const cfg = REINCARNATION_EXTRAS.dropKeep;
        const picks = re?.dropPicks ?? [];
        const entries: { key: string; label: string; amountText: string; picked: boolean }[] = [];
        const pillNames: Record<string, string> = { heal: "回春丹", cult: "修为丹", brk: "破境丹" };
        if (stock.stones > 0) entries.push({ key: "stones", label: `灵石（行囊 ${stock.stones}）`, amountText: `带走 ${Math.min(cfg.stonesPerPick, stock.stones)}`, picked: picks.includes("stones") });
        for (const k of ["heal", "cult", "brk"] as const) {
          const n = stock.pills[k] ?? 0;
          if (n > 0) entries.push({ key: `pill:${k}`, label: `${pillNames[k]}（行囊 ${n}）`, amountText: "带走 1 颗", picked: picks.includes(`pill:${k}`) });
        }
        for (const [oreId, n] of Object.entries(stock.ores)) {
          if (n > 0) entries.push({ key: `ore:${oreId}`, label: `${FORGE.tiers.find((t) => t.id === oreId)?.name ?? oreId}（行囊 ${n}）`, amountText: `带走 ${Math.min(cfg.oresPerPick, n)} 块`, picked: picks.includes(`ore:${oreId}`) });
        }
        if (stock.bait > 0) entries.push({ key: "bait", label: `鱼饵（行囊 ${stock.bait}）`, amountText: `带走 ${Math.min(cfg.baitPerPick, stock.bait)}`, picked: picks.includes("bait") });
        return { keepSlots: cfg.keepSlots, pickedCount: picks.length, entries };
      })(),
      bookOfLife: {
        cost: REINCARNATION_EXTRAS.bookOfLife.cost,
        choice: state.reincarnation.bookChoice ?? "",
        itemKind: state.reincarnation.bookItemKind ?? "",
        pills: state.reincarnation.dropStock?.pills ?? { heal: 0, cult: 0, brk: 0 },
      },
      perks: {
        candidates: (state.reincarnation.perkCandidates ?? []).map((p) => ({
          ...p,
          conditionText: REINCARNATION_EXTRAS.perks.find((d) => d.id === p.id)?.conditionText ?? "",
        })),
        chosenId: state.reincarnation.perkId ?? "",
      },
      // 第 18 批：U-019 段位变动快照（段位名按 to 现查配置）/
      // U-023 中转区路线表 / U-058·U-063 塑形说明 / U-026 新解
      // 锁 / U-025 承世玉套装（预算按陨落者祭练层数现算、已佩
      // 与可佩按当前搭配总价判定）。
      tianji: {
        from: state.reincarnation.tianjiFrom ?? 0,
        to: state.reincarnation.tianjiTo ?? 0,
        name: REBIRTH_PATHS.tianji.tiers.find((t) => t.tier === (state.reincarnation?.tianjiTo ?? 0))?.name ?? "",
        giftText: state.reincarnation.tianjiGiftText ?? "",
        giftLegacy: state.reincarnation.tianjiGiftLegacy ?? 0,
      },
      transit: {
        routeId: state.reincarnation.transitRouteId ?? "any",
        routes: REBIRTH_PATHS.transitRoutes.map((r) => ({
          id: r.id, name: r.name, desc: r.desc,
          chosen: r.id === (state.reincarnation?.transitRouteId ?? "any"),
        })),
      },
      paths: {
        originNote: state.reincarnation.originPathNote ?? "",
        rootNote: state.reincarnation.rootPathNote ?? "",
      },
      newUnlocks: (state.reincarnation.newUnlockIds ?? []).map((id) => {
        const u = deathUnlockById(id);
        return { id, name: u?.name ?? id, text: u?.text ?? "" };
      }),
      jade: (() => {
        const layers = c?.jadeLayers ?? 0;
        const budget = jadeBudgetFor(layers);
        const worn = state.jadeLoadout ?? [];
        const cost = jadeLoadoutCost(worn);
        return {
          layers, budget, cost, maxPoints: REBIRTH_PATHS.jadeLoadout.maxPoints,
          passives: REBIRTH_PATHS.jadeLoadout.passives.map((p) => ({
            id: p.id, name: p.name, desc: p.desc, cost: p.cost, bonusText: p.bonusText,
            worn: worn.includes(p.id),
            affordable: worn.includes(p.id) || cost + p.cost <= budget,
          })),
        };
      })(),
      // 第 19 批：U-059 清单核对快照直读结算 / U-061 轮回书
      // （持有态读跨世标记、选购态读结算快照、价与夹带文案读
      // 配置表，与服务端结算同一份数据）。
      lifeTasks: {
        done: state.reincarnation.lifeTaskDone ?? 0,
        total: state.reincarnation.lifeTaskTotal ?? 0,
        legacy: state.reincarnation.lifeTaskLegacy ?? 0,
        points: state.reincarnation.lifeTaskPoints ?? 0,
      },
      book: {
        owned: state.reincarnationBookOwned ?? false,
        bought: state.reincarnation.bookBought ?? false,
        price: LEGACY_PATHS.reincarnationBook.price,
        name: LEGACY_PATHS.reincarnationBook.name,
        desc: LEGACY_PATHS.reincarnationBook.desc,
        carryText: `每逢轮回夹带：丹药至多 ${LEGACY_PATHS.reincarnationBook.carryPillsTotal} 颗、矿石至多 ${LEGACY_PATHS.reincarnationBook.carryOresTotal} 块、鱼饵至多 ${LEGACY_PATHS.reincarnationBook.carryBait} 份（按行囊实存先行扣除、直接入新世，不与土地庙寄存重复）。`,
      },
      // 第 20 批 U-090：全记忆机会（余量读跨世字段、选定态读
      // 结算快照、规则拦截读设计树 Q3 当前值）。
      fullMemory: {
        chances: state.fullMemoryChances ?? 0,
        chosen: state.reincarnation.useFullMemory ?? false,
        alreadyKept: state.reincarnation.memoryKept,
        blockedByRule: state.settings.q3.value === "memory_only" || state.settings.q3.value === "artifact_only",
      },
      // 第 21 批：U-082 望乡台录名快照直读结算 / U-088 玉简
      // 等级快照 / U-091 劫力改判标记（皆读结算快照，与服务
      // 端落定同一份数据）。
      bookRecord: {
        total: state.reincarnation.bookRecord?.total ?? 0,
        newNames: state.reincarnation.bookRecord?.newNames ?? [],
        tierLabel: state.reincarnation.bookRecord?.tierLabel ?? "",
        boostText: state.reincarnation.bookRecord?.boostText ?? "无",
        jadeAnchorLevel: state.reincarnation.jadeAnchorLevel ?? 0,
        tribulationMemory: state.reincarnation.tribulationMemory ?? false,
      },
      // 第 22 批：词条档说明与附镜快照读结算、道书残页读跨
      // 世残页本体（结算生成时已按本世刷新）、悟性带走读结算。
      remnants: {
        boonTierNote: state.reincarnation.boonTierNote ?? "",
        soulMirror: {
          has: !!state.reincarnation.soulMirror,
          carrierName: state.reincarnation.soulMirror?.carrierName ?? "",
          extraCount: state.reincarnation.soulMirror?.extraCount ?? 0,
        },
        daoBook: {
          has: !!state.daoBookPage,
          dcDown: state.daoBookPage?.dcDown ?? 0,
          fromRealmName: state.daoBookPage?.fromRealmName ?? "",
          fromLifeNo: state.daoBookPage?.lifeNo ?? 0,
        },
        insightCarry: state.reincarnation.insightCarry ?? 0,
      },
      // 第 23 批：封印与底牌簇整形（皆读结算快照/跨世字段，
      // 与服务端落定同一份数据）。
      seals: {
        wangqing: {
          has: !!state.reincarnation.wangqingSeal,
          total: state.reincarnation.wangqingSeal?.total ?? 0,
          triggerNames: (state.reincarnation.wangqingSeal?.triggers ?? []).map((t) => t.locationName),
        },
        knowledgePoints: state.reincarnation.knowledgePoints ?? 0,
        trumpCard: {
          level: state.reincarnation.trumpCardLevel ?? 0,
          grew: state.reincarnation.trumpCardGrew ?? false,
          name: MEMORY_SEALS.trumpCard.name,
          maxLevel: MEMORY_SEALS.trumpCard.maxLevel,
          exploreBonus: (state.reincarnation.trumpCardLevel ?? 0) * MEMORY_SEALS.trumpCard.exploreBonusPerLevel,
        },
        carrierBonus: {
          has: !!state.reincarnation.carrierBonus,
          carrierName: state.reincarnation.carrierBonus?.carrierName ?? "",
          level: state.reincarnation.carrierBonus?.level ?? 0,
          extraCount: state.reincarnation.carrierBonus?.extraCount ?? 0,
          damaged: state.reincarnation.carrierBonus?.damaged ?? false,
        },
        corpses: {
          good: state.reincarnation.corpses?.good ?? "cut",
          evil: state.reincarnation.corpses?.evil ?? "cut",
          self: state.reincarnation.corpses?.self ?? "cut",
        },
      },
      // 第 24 批 U-119：封存修为整形（抉择读结算、可封量按陨
      // 落者总修为现算、存量读跨世封存槽——与降生落定同源）。
      attrition: {
        sealCultivation: {
          chosen: state.reincarnation.sealCultivation ?? false,
          sealPct: ATTRITION.sealedCultivation.sealPct,
          sealableAmount: Math.floor((c?.totalCultivation ?? 0) * ATTRITION.sealedCultivation.sealPct / 100),
          storedAmount: state.sealedCultivation?.amount ?? 0,
          retrieveRealmName: realmsFor(state.settings)[ATTRITION.sealedCultivation.retrieveRealmIdx]?.name ?? "",
        },
        // 第 25 批：庄园双抉择整形（折点预览与降生落定同源现算）。
        manorStones: {
          chosen: state.reincarnation.manorStones ?? false,
          stones: c?.stones ?? 0,
          pointsGain: Math.floor((c?.stones ?? 0) / ATTRITION.manor.stonesPerPoint),
        },
        manorCult: {
          chosen: state.reincarnation.manorCult ?? false,
          convertPct: ATTRITION.manor.cultConvertPct,
          convertedAmount: Math.floor((c?.totalCultivation ?? 0) * ATTRITION.manor.cultConvertPct / 100),
          pointsGain: Math.floor(Math.floor((c?.totalCultivation ?? 0) * ATTRITION.manor.cultConvertPct / 100) / ATTRITION.manor.cultPerPoint),
        },
        // 第 25 批 U-122：推演整形（canRun 与 runSimulation 的守
        // 卫同源：未满次数且投影余额够单价）。
        simulation: (() => {
          const sim = state.reincarnation.simulation;
          const re = state.reincarnation;
          const keptCost = (re.keepsakes ?? []).reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
          const entryCost = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
          const projected = (c?.legacyPoints ?? 0) + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) + (re.lifeTaskLegacy ?? 0) - keptCost - entryCost - (sim?.runs ?? 0) * ATTRITION.simulation.costLegacy;
          return {
            runs: sim?.runs ?? 0,
            maxRuns: ATTRITION.simulation.maxRuns,
            gains: sim?.gains ?? 0,
            carryPct: ATTRITION.simulation.carryPct,
            carryAmount: Math.floor((sim?.gains ?? 0) * ATTRITION.simulation.carryPct / 100),
            costLegacy: ATTRITION.simulation.costLegacy,
            canRun: (sim?.runs ?? 0) < ATTRITION.simulation.maxRuns && projected >= ATTRITION.simulation.costLegacy,
            // 第 27 批 U-130：梦中技艺逐门整形（梦中练习读推
            // 演快照、转化量按配置转化率现算，与降生落定同源）。
            dreamCraft: ATTRITION.craftLegacy.kinds.map((kind) => ({
              kind, name: CRAFT_SKILLS.kinds[kind].label,
              dreamUses: sim?.dreamCraft?.[kind] ?? 0,
              convertUses: Math.floor((sim?.dreamCraft?.[kind] ?? 0) * ATTRITION.dreamCraft.convertPct / 100),
            })),
            dreamConvertPct: ATTRITION.dreamCraft.convertPct,
          };
        })(),
        // 第 27 批 U-128：转世形态整形（形态读结算快照、数
        // 值读配置——与降生落定同一份口径）。
        soulForm: {
          form: state.reincarnation.soulForm ?? "",
          inheritPct: state.reincarnation.soulForm === "demon" ? ATTRITION.soulForm.demonInheritPct : state.reincarnation.soulForm === "remnant" ? ATTRITION.soulForm.remnantInheritPct : 100,
          karmaOffset: state.reincarnation.soulForm === "demon" ? ATTRITION.soulForm.demonKarmaOffset : 0,
          senseBonus: state.reincarnation.soulForm === "remnant" ? ATTRITION.soulForm.remnantSenseBonus : 0,
          cultivatePct: state.reincarnation.soulForm === "remnant" ? ATTRITION.soulForm.remnantCultivatePct : 0,
        },
        // 第 27 批 U-131：劫力资粮整形（折量读结算快照、未
        // 耗劫力量读陨落者字段、核销标记读 U-091 改判标记）。
        tribulationSalvage: {
          leftover: state.reincarnation.tribulationMemory ? 0 : Math.max(0, c?.tribulationPower ?? 0),
          cultAmount: state.reincarnation.tribulationSalvage ?? 0,
          consumedByMemory: !!state.reincarnation.tribulationMemory,
        },
        // 第 33 批 U-196：轮回结算群像（读结算快照）。
        groupPortrait: state.reincarnation.groupPortrait ?? [],
        // 第 34 批 U-207：徒弟去向（读结算快照）。
        apprenticeFate: state.reincarnation.apprenticeFate ?? "",
        // 第 26 批 U-126：副职传承整形（四门带陨落者本世使用
        // 次数与派生等级，抉择读结算——与降生落定同源）。
        craftInherit: {
          chosen: state.reincarnation.craftInherit ?? "",
          options: (["alchemy", "forge", "farm", "fish"] as const).map((kind) => ({
            kind, name: CRAFT_SKILLS.kinds[kind].label,
            uses: c?.craftUses?.[kind] ?? 0,
            level: c ? craftLevelFor(c, kind) : 0,
          })),
        },
        // 第 26 批 U-127：道经残卷整形（持有数读跨世存量、抉
        // 择读结算、目标全表固定五项）。
        daoScroll: {
          held: state.daoScrolls ?? 0,
          choice: state.reincarnation.daoScrollChoice ?? "",
          statBonus: ATTRITION.daoScroll.statBonus,
          herbYieldBonus: ATTRITION.daoScroll.herbYieldBonus,
          herbSellBonusPct: ATTRITION.daoScroll.herbSellBonusPct,
          targets: [
            { id: "body", label: `体魄 +${ATTRITION.daoScroll.statBonus}` },
            { id: "sense", label: `神识 +${ATTRITION.daoScroll.statBonus}` },
            { id: "fortune", label: `机缘 +${ATTRITION.daoScroll.statBonus}` },
            { id: "might", label: `战力 +${ATTRITION.daoScroll.statBonus}` },
            { id: "herb", label: "灵植品质提升一档" },
          ],
        },
        // 第 26 批 U-125：本次结算折入永久属性池的点数（结算
        // 生成时已入池，此处原样下发作对账）。
        permGained: state.reincarnation.permGained ?? 0,
        // 第 26 批 U-111/U-112：星蕴结算整形（本次折入读结
        // 算、未点余额与已点总数读跨世星图、折损预览按当前
        // 星图与降生落定同一算式现算）。
        starSettle: (() => {
          const allocated = starAllocatedTotal(state.starChart?.nodes ?? {});
          const estKept = Math.floor(allocated * ATTRITION.starChart.keepPct / 100);
          const estRemoved = allocated - estKept;
          return {
            gained: state.reincarnation.starGained ?? 0,
            points: state.starChart?.points ?? 0,
            allocated,
            keepPct: ATTRITION.starChart.keepPct,
            estKept, estRemoved,
            estLegacy: Math.floor(estRemoved / ATTRITION.starChart.legacyDivisor),
          };
        })(),
      },
        // 第 57 批结算段（U-054/U-055/U-060/U-079）：重建账
        // 快照、迁徙选路（下一档预览）、气运兑换表（可否之
        // 按余气运现算）、死亡间隙新对话与赠礼——全部读
        // sect-turncoat.json 与本份结算现算，与服务端同源。
        batch57: (() => {
          const re = state.reincarnation;
          const migNext = migrationTierFor((state.migrations ?? 0) + (re?.migrationChosen ? 0 : 1));
          const fortuneLeft = (re?.fortuneCarried ?? 0) - (re?.fortuneSpent ?? 0);
          return {
            rebuild: {
              count: re?.rebuildCount ?? 0, tierName: re?.rebuildTierName ?? "",
              bonusPct: re?.rebuildBonusPct ?? 0, fallenNote: re?.sectFallenNote ?? "",
            },
            migration: {
              chosen: !!re?.migrationChosen,
              nextTierName: migNext?.name ?? "", nextCaveLevel: migNext?.caveLevel ?? 0, nextStones: migNext?.stones ?? 0,
            },
            fortune: {
              carried: re?.fortuneCarried ?? 0, spent: re?.fortuneSpent ?? 0, left: fortuneLeft,
              stones: re?.fortuneStones ?? 0, cult: re?.fortuneCult ?? 0,
              items: SECT_TURNCOAT.fortune.items.map((it) => ({
                id: it.id, name: it.name, cost: it.cost, text: it.text, kind: it.kind,
                affordable: fortuneLeft >= it.cost,
              })),
            },
            deathGap: {
              text: re?.deathGapText ?? "", giftNote: re?.deathGapGiftNote ?? "", giftStones: re?.intervalGiftStones ?? 0,
            },
          };
        })(),
        // 第 58 批结算段：继承之路三路现算——可否只认结算
        // 快照（长嗣/继承人快照在 buildReincarnation 落定、
        // 此处不重掷），血脉继承面按当前庄园等级与降生落
        // 定同一算式现算。
        batch58: (() => {
          const re = state.reincarnation;
          return {
            mode: re?.inheritMode ?? "",
            bloodline: {
              available: !!re?.bloodlineHeirName,
              heirName: re?.bloodlineHeirName ?? "",
              generation: re?.bloodlineHeirGeneration ?? 0,
              continued: !!re?.bloodlineContinued,
              note: re?.bloodlineNote ?? "",
              brokenNote: re?.bloodlineBrokenNote ?? "",
              inheritStones: Math.min(BLOODLINE.inherit.stonesCap, manorLevelOf(state) * BLOODLINE.inherit.stonesPerManorLevel),
              familyRepStart: BLOODLINE.inherit.familyRepStart,
              fameStart: BLOODLINE.inherit.fameStart,
            },
            sect: { available: !!re?.sectHeirName, heirName: re?.sectHeirName ?? "" },
            estate: { available: !!re?.estateHeirName, heirName: re?.estateHeirName ?? "", stones: Math.max(0, c?.stones ?? 0) },
            relayNote: re?.heirRelayNote ?? "",
          };
        })(),
        // 第 59 批结算段：U-556 本世快照原样下发（旧结算由
        // 注册表补空快照，此处兜底同形）；U-552 快照只下发
        // 存在标记与世号，payload 本体不下发。
        lifeSnapshot: (() => {
          const re = state.reincarnation;
          const snap = re?.lifeSnapshot;
          return {
            realmText: snap?.realmText ?? "", cultivation: snap?.cultivation ?? 0, totalCultivation: snap?.totalCultivation ?? 0,
            relations: snap?.relations ?? [],
            commissionsCompleted: snap?.commissionsCompleted ?? 0, timedCompleted: snap?.timedCompleted ?? 0, questsCompleted: snap?.questsCompleted ?? 0,
            artifactName: snap?.artifactName ?? "", buriedCount: snap?.buriedCount ?? 0, shards: snap?.shards ?? 0,
          };
        })(),
        snapshot: {
          has: !!state.preReincarnationSnapshot,
          lifeNo: state.preReincarnationSnapshot?.lifeNo ?? 0,
        },
      // U-047：轮回推演预览——按玩家当前的结算选择（赎回/取舍/
      // 抉择/功德消费/降生抽选）现算下一世的大致走向，逐行只读
      // 展示；数字与降生落定同源现算（传承点为结余投影、修为按
      // Q3 比例），玩家改选后随响应即时刷新。预览不写任何状态。
      preview: (() => {
        const re = state.reincarnation;
        if (!re || !c) return { lines: [] as string[] };
        const draw = state.birthDraw;
        const lines: string[] = [];
        const pack = draw?.packId ? birthPackById(draw.packId) : undefined;
        if (re.corpseChosen && re.corpseOption) {
          lines.push(`出身走向：借尸转生——${re.corpseOption.tier === "identity" ? `顶「${re.corpseOption.name}」之名、以「${re.corpseOption.origin}」出身降生` : "借无主尸身，出身落中档"}（凭据之定，压过打包与抽选）。`);
        } else if (pack) {
          lines.push(`出身走向：按降生打包「${pack.name}」落定——出身「${pack.origin}」、命格「${destinyById(pack.destinyId)?.name ?? pack.destinyId}」、灵根「${ROOTS.find((r) => r.id === pack.rootId)?.name ?? pack.rootId}」（改任一分项即解除打包）。`);
        } else if (draw) {
          lines.push(`出身走向：出身「${draw.origin.value}」（${draw.origin.random ? "随机掷定" : "自选"}）、命格「${destinyById(draw.destiny.value)?.name ?? draw.destiny.value}」、灵根「${ROOTS.find((r) => r.id === draw.root.value)?.name ?? draw.root.value}」——降生抽选当前值，落定前可改。`);
        }
        const destinyKeep = re.keepsakes.find((k) => k.kind === "destiny");
        if (destinyKeep) lines.push(`命格来源：赎回的道体「${destinyById(destinyKeep.id)?.name ?? destinyKeep.id}」沿用，不再另掷。`);
        else if ((state.solidifiedDestinyId ?? "") && destinyById(state.solidifiedDestinyId)) lines.push(`命格来源：道果固化的「${destinyById(state.solidifiedDestinyId)?.name ?? ""}」落定（一证永证）。`);
        const rootUps: string[] = [];
        if (state.pendingRootBoost) rootUps.push("道果兑换的灵根提升一档");
        if (re.causality?.rootUp) rootUps.push("因果缠身的灵根提升一档");
        if (rootUps.length > 0) lines.push(`灵根提升：${rootUps.join(" + ")}将在降生时依次落定（已至最高档或被规则锁定则顺延）。`);
        const keptCost = re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0);
        const entryCost = re.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
        const projectedLegacy = c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.lifeTaskLegacy ?? 0) - keptCost - entryCost;
        lines.push(`传承点：降生入账 +${re.legacyEarned}${(re.regretLegacy ?? 0) > 0 ? ` + 遗憾奖励 ${re.regretLegacy}` : ""}，赎回/入门支出 −${keptCost + entryCost}，结余约 ${projectedLegacy}（三选一抉择的退还细目以降生日志为准）。`);
        const q3v = state.settings.q3.value;
        const rate = q3v === "recommended" ? 0.1 : q3v === "generous" ? 0.3 : 0;
        const focus = re.inheritFocus ?? "";
        // 第 27 批 U-128：转世形态再折与降生落定同源（预览同
        // 步打折并明示形态，免得玩家按常轨估错）。
        const formPct = re.soulForm === "demon" ? ATTRITION.soulForm.demonInheritPct : re.soulForm === "remnant" ? ATTRITION.soulForm.remnantInheritPct : 100;
        const inherited = Math.floor((focus === "talent" || focus === "artifact" ? 0 : Math.floor(c.totalCultivation * rate)) * formPct / 100);
        lines.push(`修为继承：约 ${inherited} 点（前世总修为 ${c.totalCultivation} 按 Q3 口径${focus === "talent" || focus === "artifact" ? "——三选一抉择已关闭修为通道" : `留 ${Math.round(rate * 100)}%`}${formPct < 100 ? `；转世形态（${re.soulForm === "demon" ? "魔化" : "残魂"}）再按 ${formPct}% 折` : ""}${re.memoryKept ? "；记忆保留，另凝 2 枚碎片入前世之谜" : "；记忆封印，神识 −3"}）。`);
        const talentNames: string[] = [];
        if (focus !== "cultivation" && focus !== "artifact") {
          if (re.talentKeepIds) talentNames.push(...re.talentKeepIds.map((id) => talentById(id)?.name ?? id));
          else talentNames.push(...c.talentIds.map((id) => talentById(id)?.name ?? id));
          if (re.boonTalentId) talentNames.push(`${talentById(re.boonTalentId)?.name ?? re.boonTalentId}（词条）`);
          if (re.scoreTalentId) talentNames.push(`${talentById(re.scoreTalentId)?.name ?? re.scoreTalentId}（评分）`);
          if ((state.fixedTalentId ?? "") && talentById(state.fixedTalentId)) talentNames.push(`${talentById(state.fixedTalentId)?.name ?? ""}（成就固定）`);
        }
        lines.push(focus === "cultivation" || focus === "artifact"
          ? "天赋：三选一抉择已关闭天赋通道，下一世不带任何天赋。"
          : `天赋：预计带入 ${talentNames.length > 0 ? talentNames.join("、") : "无"}（上限 3，超限替换最旧；抽选新天赋以最终所选为准）。`);
        const artifactKeep = re.keepsakes.find((k) => k.kind === "artifact");
        const awakenedNames = (re.awakenedTreasureIds ?? []).map((id) => artifactById(id)?.name ?? id);
        lines.push(artifactKeep
          ? `法宝：赎回的「${artifactById(artifactKeep.id)?.name ?? artifactKeep.id}」随身${re.artifactShattered ? "——但本世走火入魔魂飞魄散，法宝已碎裂，不会带走" : "（未达门槛先封存）"}${awakenedNames.length > 0 ? `；唤醒的秘宝 ${awakenedNames.join("、")} 因法宝槽已占，折作灵石` : ""}。`
          : awakenedNames.length > 0
            ? `法宝：功德唤醒的秘宝「${awakenedNames[0]}」随你降生（未达门槛先封存）${awakenedNames.length > 1 ? `；其余 ${awakenedNames.slice(1).join("、")} 折作灵石` : ""}。`
            : "法宝：不带法宝过桥，下一世重新寻觅。");
        const freeName = re.freeTechniqueId ? (re.freeTechniqueCandidates ?? []).find((f) => f.id === re.freeTechniqueId)?.name : undefined;
        const techKeep = re.keepsakes.find((k) => k.kind === "technique");
        lines.push(freeName
          ? `功法：图鉴免费带走《${freeName}》（按图鉴印记重学起步）。`
          : techKeep
            ? `功法：赎回《${re.keepsakeCandidates.find((x) => x.kind === "technique" && x.id === techKeep.id)?.name ?? techKeep.id}》随身（图鉴重学起步）。`
            : re.entryTechniqueId
              ? `功法：传承点入门《${(re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.name ?? re.entryTechniqueId}》（第 1 层从头练）。`
              : "功法：不带功法过桥，下一世重新寻觅（无灵根世自带凡阶体修起步功法）。");
        const boosts: string[] = [];
        if (re.judgment) boosts.push(`判官判决「${re.judgment.name}」：${re.judgment.bonusText}`);
        if (re.causality && re.causality.tierName) boosts.push(`因果「${re.causality.tierName}」：${re.causality.boostText}`);
        const fateNames = (re.meritFateIds ?? []).map((id) => meritFateById(id)?.name ?? id);
        if (fateNames.length > 0) boosts.push(`功德机缘：${fateNames.join("、")}`);
        if (boosts.length > 0) lines.push(`开局加成：${boosts.join("；")}。`);
        lines.push("以上为推演预览：只按当前选择推算大致走向，不改任何结算；改选后即时刷新，最终以点「开启下一世」时的降生日志为准。");
        return { lines };
      })(),
      // U-085：轮回开箱逐项现算——记忆（保留率明示）、传承点、
      // 轮回点、保留候选（稀有度按赎回价分档、赎回价明示）、
      // 天赋候选（稀有度按品阶）。只展示，不改任何数值。
      chest: (() => {
        const re = state.reincarnation;
        const mc = re.memoryChance ?? -1;
        const items: { label: string; detail: string; rarity: string; rateText: string }[] = [];
        items.push({
          label: "前世记忆",
          detail: re.memoryKept ? "记忆保留——上一世的经历清晰留存" : "记忆封印——只余前尘残片可查",
          rarity: re.memoryKept ? "稀有" : "寻常",
          rateText: mc >= 0 ? `保留率 ${mc}%（掷点与构成见上方记忆判定）` : "保留率见上方记忆判定",
        });
        items.push({
          label: `传承点 +${re.legacyEarned}`,
          detail: `本世评级 ${re.grade} 级的结算发放，降生时入账`,
          rarity: chestRarityLabelFor(re.legacyEarned),
          rateText: "境界点 + 阶段点 + 评级加成（+ 法宝加成），明细见上方",
        });
        items.push({
          label: `轮回点 +${re.pointsEarned}`,
          detail: "入跨世轮回点池（开局分配与强化用）",
          rarity: chestRarityLabelFor(re.pointsEarned),
          rateText: `按本世评级 ${re.grade} 档发放`,
        });
        for (const k of re.keepsakeCandidates) {
          items.push({ label: `保留候选「${k.name}」`, detail: k.desc, rarity: chestRarityLabelFor(k.cost), rateText: `赎回价 ${k.cost} 传承点` });
        }
        // U-056：遗憾清单核对结果入箱——了结几项、奖励几何逐项可对。
        if ((re.regretItems ?? []).length > 0) {
          const doneCount = (re.regretItems ?? []).filter((i) => i.done).length;
          items.push({
            label: `前世遗憾 · 了结 ${doneCount}/${(re.regretItems ?? []).length}`,
            detail: (re.regretItems ?? []).map((i) => `${i.done ? "✓" : "✗"} ${i.label}`).join("；"),
            rarity: doneCount === (re.regretItems ?? []).length ? "绝世" : doneCount > 0 ? "稀有" : "寻常",
            rateText: (re.regretLegacy ?? 0) > 0 || (re.regretShards ?? 0) > 0 ? `完成度奖励：传承点 +${re.regretLegacy ?? 0}${(re.regretShards ?? 0) > 0 ? `、记忆碎片 +${re.regretShards}` : ""}` : "未达奖励档，无奖励",
          });
        }
        for (const t of state.birthDraw?.talentChoices ?? []) {
          items.push({
            label: `天赋候选「${t.name}」`, detail: t.desc,
            rarity: t.tier === "gold" ? "绝世" : t.tier === "purple" ? "稀有" : "寻常",
            rateText: `品阶${t.tier === "gold" ? "金" : t.tier === "purple" ? "紫" : "蓝"}——按本世评级 ${re.grade} 的品阶池抽取`,
          });
        }
        return { memoryChancePct: mc, items };
      })(),
    } : null,
    // U-042：降生抽选整形——打包候选按配置补全名称/说明与命格/
    // 灵根展示名，packId 的 null 收敛为空串；其余字段照存档原样。
    birthDraw: state.birthDraw ? {
      ...state.birthDraw,
      packs: (state.birthDraw.packs ?? []).flatMap((p) => {
        const def = birthPackById(p.id);
        if (!def) return [];
        return [{
          id: def.id, name: def.name, desc: def.desc,
          origin: def.origin, destinyId: def.destinyId,
          destinyName: destinyById(def.destinyId)?.name ?? def.destinyId,
          rootId: def.rootId,
          rootName: ROOTS.find((r) => r.id === def.rootId)?.name ?? def.rootId,
        }];
      }),
      packId: state.birthDraw.packId ?? "",
      sectAspirationId: state.birthDraw.sectAspirationId ?? "",
      sectOptions: BIRTH_SECTS.sects.map((s) => ({
        id: s.id, name: s.name,
        schoolName: schoolById(s.schoolId)?.name ?? s.schoolId,
        joinable: s.joinable,
        styleText: s.styleText, tendencyText: s.tendencyText,
        buildText: birthBuildFor(`sect:${s.id}`)?.text ?? "",
      })),
    } : null,
    // U-014：主动轮回开放判定（Q30 口径，与动作守卫同源现算；
    // 角色不在世时恒关闭）。
    voluntaryRebirth: c && !c.dead ? voluntaryRebirthEligibility(c) : { eligible: false, reasons: [] as string[] },
    reincarnationPoints: state.reincarnationPoints,
    // 第 17 批：U-052 池总量照实下发；U-007 通天塔全层表按跨世
    // 状态整形（已闯/下一层/门槛未达）。
    survivalAttrTotal: state.survivalAttrTotal ?? 0,
    // 第 18 批 U-019/U-026：段位按「已了结世数 + 当前在世一世」
    // 与碑刻数现算（与结算生成的 livesDone 口径一致：在世时 =
    // lives.length + 1、无角色时 = lives.length）；bestTier 为历
    // 史最高（礼包按它发放）。稀有命格按段位标注是否已入池。
    tianji: (() => {
      const livesCount = (state.lives?.length ?? 0) + (state.character ? 1 : 0);
      const marks = achievementMarksOf(state);
      const cur = tianjiTierFor(livesCount, marks);
      const next = tianjiNextTier(cur.tier);
      return {
        tier: cur.tier, name: cur.name, bestTier: Math.max(state.tianjiTier ?? 1, cur.tier),
        lives: livesCount, marks,
        next: next ? { tier: next.tier, name: next.name, minLives: next.minLives, minMarks: next.minMarks, giftText: `传承点 +${next.giftLegacy}、轮回点 +${next.giftPoints}` } : null,
        rareDestinies: REBIRTH_PATHS.tianji.rareDestinies.map((r) => ({
          id: r.destinyId, name: destinyById(r.destinyId)?.name ?? r.destinyId, minTier: r.minTier, unlocked: cur.tier >= r.minTier,
        })),
      };
    })(),
    deathUnlocks: (state.deathUnlocks ?? []).map((id) => {
      const u = deathUnlockById(id);
      return { id, name: u?.name ?? id, kind: u?.kind ?? "", text: u?.text ?? "" };
    }),
    tower: {
      floor: state.towerFloor ?? 0,
      power: state.towerPower ?? 0,
      floors: REINCARNATION_EXTRAS.tower.floors.map((f) => ({
        floor: f.floor, name: f.name, power: f.power, rewardText: f.rewardText,
        cleared: f.floor <= (state.towerFloor ?? 0),
        next: f.floor === (state.towerFloor ?? 0) + 1,
        locked: (state.towerPower ?? 0) < f.power,
      })),
    },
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
      sectRanks: SECT_RANKS.map((r) => ({ id: r.id, name: r.name, contribNeed: r.contribNeed, realmNeed: r.realmNeed, stipend: r.stipend, stipendBonusPct: r.stipendBonusPct, teachDiscountPct: r.teachDiscountPct, privileges: r.privileges })),
    },
    // 第 57 批宗门去留段：全部读 sect-turncoat.json 与存档
    // 现算——惩罚记录/降阶预览、冻结功法、本门绝学进度、
    // 自创绝技与来源池就绪态（每池取已学绝学里点数最足的
    // 一门、够付合成代价才算就绪，与 createArt 同口径）、
    // 卧底态与目标表、化名态、跨世重建账档表、迁徙次数。
    turncoat: (() => {
      const TC = SECT_TURNCOAT;
      const learnedIds = c ? learnedTechniqueIdsOf(c) : [];
      const routeLearned = c ? learnedRouteTechsOf(c) : [];
      const poolOf = (id: string): string | null => SECT_ARCHIVE.routeTechniqueIds.includes(id) ? "qingyun" : (schoolOfTechnique(id)?.id ?? null);
      const poolName = (p: string) => p === "qingyun" ? "青云" : (schoolById(p)?.name ?? p);
      const pools = ["qingyun", "sword", "demon", "body", "law"].map((pool) => {
        let best: { id: string; points: number } | null = null;
        if (c) for (const id of learnedIds) {
          if (poolOf(id) !== pool) continue;
          const pts = techProgressOf(c, id).points;
          if (!best || pts > best.points) best = { id, points: pts };
        }
        return {
          pool, poolName: poolName(pool),
          techId: best?.id ?? "", techName: best ? (techById(best.id)?.name ?? best.id) : "",
          points: best?.points ?? 0,
          ready: !!best && best.points >= TC.createArt.costPointsPerSource,
        };
      });
      const rebuildTier = rebuildTierFor(state.sectRebuilds ?? 0);
      return {
        betrayalRecords: state.betrayalRecords ?? 0,
        demoteSteps: exileDemoteSteps(state.betrayalRecords ?? 0),
        frozenTechs: (c?.sectFrozenTechs ?? []).map((id) => ({ id, name: techById(id)?.name ?? id })),
        routeTechs: SECT_ARCHIVE.routeTechniqueIds.map((id) => ({ id, name: techById(id)?.name ?? id, learned: routeLearned.includes(id) })),
        canDefect: !!c?.sectRankId && routeLearned.length >= SECT_ARCHIVE.routeTechniqueIds.length,
        customArt: c?.customArt ? {
          name: c.customArt.name, bonusPct: c.customArt.bonusPct, effectivePct: customArtBonusPctOf(c),
          points: c.customArt.points, totalPoints: TC.createArt.totalPoints, mastered: c.customArt.mastered,
          sourceNames: c.customArt.sourceIds.map((id) => techById(id)?.name ?? id),
        } : null,
        artPools: pools,
        artCostPoints: TC.createArt.costPointsPerSource,
        artMinPools: TC.createArt.minPools,
        artReadyPools: pools.filter((p) => p.ready).length,
        undercover: {
          active: !!c?.undercover, sectName: c?.undercover?.sectName ?? "",
          merit: c?.undercover?.merit ?? 0, meritNeed: TC.undercover.meritNeed,
          targets: TC.undercover.targets.map((t) => ({
            sectId: t.sectId, sectName: t.sectName,
            techniqueName: techById(t.techniqueId)?.name ?? t.techniqueId, text: t.text,
          })),
        },
        alias: {
          has: !!c?.aliasIdentity, name: c?.aliasIdentity?.name ?? "",
          rep: c?.aliasIdentity?.rep ?? 0, active: !!c?.aliasIdentity?.active,
          exposed: !!c?.aliasIdentity?.exposed, minRealmIdx: TC.alias.minRealmIdx,
        },
        rebuilds: {
          count: state.sectRebuilds ?? 0, tierName: rebuildTier?.name ?? "", bonusPct: rebuildTier?.bonusPct ?? 0,
          tiers: TC.rebuild.tiers.map((t) => ({ count: t.count, name: t.name, bonusPct: t.bonusPct, reached: (state.sectRebuilds ?? 0) >= t.count })),
        },
        migrations: state.migrations ?? 0,
      };
    })(),
    // 第 58 批血脉谱系段：谱系账与后人名册原样下发（余下
    // 在世世数按当前世号现算）；诞育就绪态与拦截原因与
    // bloodline 动作的守卫同源现算（道侣/情谊/上限/灵石）。
    bloodline: (() => {
      const BL = BLOODLINE;
      const bl = state.bloodline ?? { active: false, broken: false, brokenLife: 0, continuations: 0, descendants: [] };
      const lifeNo = c?.lifeNo ?? (state.lives.length + 1);
      const partner = c ? c.relations.filter((r) => r.kind === "partner").sort((a, b) => b.bond - a.bond)[0] : undefined;
      const bornThisLife = c ? bloodlineBornInLife(state, c.lifeNo) : 0;
      let begetBlockedReason = "";
      if (!c || c.dead) begetBlockedReason = "本世已了结——血脉之事，下一世再续。";
      else if (!partner) begetBlockedReason = "尚无道侣——先结识一位道侣、把情谊处深。";
      else if (partner.bond < BL.descendant.partnerBondMin) begetBlockedReason = `与道侣「${partner.name}」情谊 ${partner.bond}，未及 ${BL.descendant.partnerBondMin}。`;
      else if (bornThisLife >= BL.descendant.maxPerLife) begetBlockedReason = `本世已育 ${bornThisLife} 名子嗣（上限 ${BL.descendant.maxPerLife}）。`;
      else if (c.stones < BL.descendant.costStones) begetBlockedReason = `灵石不足：养育子嗣需 ${BL.descendant.costStones}（现 ${c.stones}）。`;
      return {
        active: bl.active, broken: bl.broken, brokenLife: bl.brokenLife,
        continuations: bl.continuations,
        myGeneration: c?.bloodlineGeneration ?? 0,
        descendants: bl.descendants.map((d) => ({
          id: d.id, name: d.name, bornLife: d.bornLife, generation: d.generation,
          aptitudeName: discipleAptitudeById(d.aptitudeId)?.name ?? d.aptitudeId,
          specialty: d.specialty,
          spanLeftLives: Math.max(0, BL.descendant.spanLives - (lifeNo - d.bornLife)),
        })),
        canBeget: begetBlockedReason === "",
        begetBlockedReason,
        partnerName: partner?.name ?? "", partnerBond: partner?.bond ?? 0,
        partnerBondMin: BL.descendant.partnerBondMin,
        costStones: BL.descendant.costStones,
        maxPerLife: BL.descendant.maxPerLife,
        bornThisLife,
        spanLives: BL.descendant.spanLives,
        inheritStones: Math.min(BL.inherit.stonesCap, manorLevelOf(state) * BL.inherit.stonesPerManorLevel),
        familyRepStart: BL.inherit.familyRepStart,
        fameStart: BL.inherit.fameStart,
      };
    })(),
    // 第 58 批传人接力段：接力账原样下发（功法名/技艺名查
    // 表补齐、冻结标记按本世 sectFrozenTechs 现算）。
    heirRelay: (() => {
      const relay = state.heirRelay;
      if (!relay) {
        return {
          has: false, heirName: "", fromLife: 0,
          techniques: [], craft: [], craftClaimed: false,
          contacts: [], contactsClaimed: false, allClaimed: false,
        };
      }
      const frozen = c?.sectFrozenTechs ?? [];
      const techniques = relay.techniques.map((t) => ({
        id: t.id, name: techById(t.id)?.name ?? t.id, points: t.points, mastered: t.mastered,
        claimed: relay.claimedTechs.includes(t.id), frozen: frozen.includes(t.id),
      }));
      const craft = Object.entries(relay.craftUses).map(([kind, uses]) => ({
        kind, label: CRAFT_SKILLS.kinds[kind as keyof typeof CRAFT_SKILLS.kinds]?.label ?? kind, uses,
      }));
      const allClaimed = techniques.every((t) => t.claimed)
        && (craft.length === 0 || relay.craftClaimed)
        && (relay.contacts.length === 0 || relay.contactsClaimed);
      return {
        has: true, heirName: relay.heirName, fromLife: relay.fromLife,
        techniques, craft, craftClaimed: relay.craftClaimed,
        contacts: relay.contacts.map((ct) => ({ npcId: ct.npcId, name: ct.name, kind: ct.kind, bond: ct.bond })),
        contactsClaimed: relay.contactsClaimed,
        allClaimed,
      };
    })(),
    // 第 59 批走火护符段：定魂符持有/现价（Q17 物价口径、
    // 与买符结算同源）与带伤状态（疗伤余期按累计月份现
    // 算）；无角色时给缺省形。
    deviation: {
      talismanName: DEVIATION.talisman.name,
      talismans: c?.soulTalismans ?? 0,
      talismanPrice: c ? shopPrice(DEVIATION.talisman.basePrice, c.realmIdx) : DEVIATION.talisman.basePrice,
      talismanMaxHeld: DEVIATION.talisman.maxHeld,
      atMarket: c ? c.locationId === "market" : false,
      injured: c ? deviationInjured(c) : false,
      injuryMonthsLeft: c && deviationInjured(c) ? (c.deviationInjuryUntil ?? 0) - c.totalMonths : 0,
      injuryMonths: DEVIATION.injuryMonths,
      heavyChancePct: DEVIATION.heavyChancePct,
    },
    realmNames: realmsFor(state.settings).map((r) => r.name),
    stageNames: [...STAGES],
    threshold: c ? threshold(c.realmIdx, c.stageIdx) : 60,
    locations: LOCATIONS.map((l) => {
      // U-006：门票地点凭票直入——locked 与 travel 动作同源。
      const locked = c ? !locUnlocked(c, l, state.regionTickets) : l.minRealm > 0;
      const gate = l.id === "realm" && c && c.lifeNo >= 2 ? 0 : l.minRealm;
      return {
        id: l.id, name: l.name, locked,
        lockReason: locked ? `需${realmsFor(state.settings)[gate]?.name ?? ""}境${l.id === "realm" ? "（仅第一世）" : ""}` : "",
        decayPct: Math.round(decayMult(counts[l.group] ?? 0) * 100),
        // U-386：本地点探索际遇收益保留比例（按地点计数查四档
        // 表，与 chooseOption 的 exploreDecayed 结算同源），地
        // 图卡/当前位置小字展示。
        exploreDecayPct: Math.round(exploreDecayMult(exploreCounts[l.id] ?? 0) * 100),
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
        // U-006：本地点是否已持轮回门票（凭票直入、免赶路）。
        ticketed: (state.regionTickets ?? []).includes(l.id),
      };
    }),
    lineage: (() => {
      const trait = c ? traitDefOf(c) : undefined;
      const nc = state.nodeCache;
      const rewardDef = artifactById(CODEX_MASTERY.artifactReward.artifactId);
      return {
        trait: trait && c ? {
          id: trait.id, name: trait.name, desc: trait.desc, tier: trait.tier,
          rewardPct: traitRewardPctOf(c),
          penaltyText: `${ATTR_NAME[trait.penaltyStat] ?? trait.penaltyStat} ${trait.penalty}`,
        } : null,
        heirlooms: HEIRLOOMS.items.map((h) => ({
          id: h.id, name: h.name, desc: h.desc,
          owned: (state.heirloomsOwned ?? []).includes(h.id),
          progress: heirloomProgress(state, h), need: h.condition.need,
          conditionLabel: h.condition.label, bonusText: h.bonusText,
        })),
        tickets: REGION_TICKETS.tickets.flatMap((t) => {
          const prog = regionConquest(state, t.locationId);
          if (!prog) return [];
          return [{
            locationId: t.locationId, locationName: locById(t.locationId)?.name ?? t.locationId,
            mode: t.mode, have: prog.have, need: prog.need,
            ticketed: (state.regionTickets ?? []).includes(t.locationId),
          }];
        }),
        nodeCache: {
          has: !nodeCacheEmpty(nc),
          itemsText: nc && !nodeCacheEmpty(nc) ? nodeCacheItemsText(nc) : "",
          fromLife: nc?.fromLife ?? 0,
          atNode: c ? c.locationId === NODE_CACHE.nodeLocationId : false,
          nodeName: NODE_CACHE.nodeName,
        },
        codices: codexProgress(state).map((p) => ({
          codex: p.codex, label: p.label, have: p.have, total: p.total, complete: p.complete,
          bonusText: CODEX_MASTERY.bonuses.find((b) => b.codex === p.codex)?.bonusText ?? "",
        })),
        codexReward: {
          artifactName: rewardDef?.name ?? "",
          claimLocationName: locById(CODEX_MASTERY.artifactReward.claimLocationId)?.name ?? "",
          atClaimLocation: c ? c.locationId === CODEX_MASTERY.artifactReward.claimLocationId : false,
          claimedThisLife: c?.codexArtifactClaimed ?? false,
          anyComplete: anyCodexComplete(state),
          slotFree: c ? !c.artifactId : false,
        },
        talentLegacy: (() => {
          const shape = (id: string) => {
            const t = talentById(id);
            return t ? { id: t.id, name: t.name, tier: t.tier, desc: t.desc } : null;
          };
          const everHeld = new Set<string>([...(state.talentVault ?? []), ...(c?.talentIds ?? []), ...(state.lives ?? []).flatMap((l) => l.talents ?? [])]);
          const solidified = (state.solidifiedDestinyId ?? "") ? destinyById(state.solidifiedDestinyId) : undefined;
          const currentDestiny = c?.destinyId ? destinyById(c.destinyId) : undefined;
          const fixed = (state.fixedTalentId ?? "") ? shape(state.fixedTalentId) : null;
          return {
            daoFruit: state.daoFruit ?? 0,
            pendingRootBoost: state.pendingRootBoost ?? false,
            solidifiedDestiny: solidified ? { id: solidified.id, name: solidified.name } : null,
            currentDestiny: currentDestiny ? { id: currentDestiny.id, name: currentDestiny.name } : null,
            fixedTalent: fixed, fixRequireMarks: TALENT_LEGACY.fixRequireMarks,
            marks: achievementMarksOf(state), marksPerDraw: TALENT_LEGACY.lottery.marksPerDraw,
            drawsAvailable: lotteryDrawsAvailable(state),
            vault: (state.talentVault ?? []).flatMap((id) => { const s = shape(id); return s ? [s] : []; }),
            everHeldTalents: [...everHeld].flatMap((id) => { const s = shape(id); return s ? [s] : []; }),
            codexTechniques: TECHNIQUES
              .filter((t) => !!state.knowledgeCodex?.[t.id])
              .map((t) => ({ id: t.id, name: t.name, mastered: !!state.knowledgeCodex[t.id]?.mastered })),
          };
        })(),
        // 第 19 批：U-053 镇族器物持有态与 U-061 轮回书持有态
        // （文案/价读配置表，持有态读存档跨世标记）。
        clanRelic: {
          owned: state.clanRelicOwned ?? false,
          name: LEGACY_PATHS.clanRelic.name,
          desc: LEGACY_PATHS.clanRelic.desc,
          perLifeText: `持有后每世降生：传承点 +${LEGACY_PATHS.clanRelic.perLifeLegacyPoints}、轮回点 +${LEGACY_PATHS.clanRelic.perLifePoints}；本世尚无功法时按镇族所传授下一门功法入门。`,
        },
        reincarnationBook: {
          owned: state.reincarnationBookOwned ?? false,
          name: LEGACY_PATHS.reincarnationBook.name,
          desc: LEGACY_PATHS.reincarnationBook.desc,
          price: LEGACY_PATHS.reincarnationBook.price,
          carryText: `每逢轮回夹带：丹药至多 ${LEGACY_PATHS.reincarnationBook.carryPillsTotal} 颗、矿石至多 ${LEGACY_PATHS.reincarnationBook.carryOresTotal} 块、鱼饵至多 ${LEGACY_PATHS.reincarnationBook.carryBait} 份。`,
        },
      };
    })(),
    mainline: {
      shards: state.mainline.shards, total: MAINLINE_TOTAL_SHARDS, done: state.mainline.done,
      chapters: MAINLINE_CHAPTERS.map((ch) => ({ title: ch.title, text: ch.text, need: ch.need, unlocked: state.mainline.shards >= ch.need })),
      // U-512：突破回忆全表下发，seen 标记已录入图鉴的境界。
      breakthroughMemories: MAINLINE_BREAKTHROUGH_MEMORIES.map((m) => ({
        realmIdx: m.realmIdx,
        realmName: realmsFor(state.settings)[m.realmIdx]?.name ?? CLASSIC_REALMS[m.realmIdx]?.name ?? "",
        title: m.title, text: m.text,
        seen: (state.breakthroughMemoriesSeen ?? []).includes(m.realmIdx),
      })),
      // U-521：谜面揭示——未解锁档只下发档位、文本留空（谜面不剧透）。
      riddleReveals: MAINLINE_RIDDLE_REVEALS.map((r) => ({
        need: r.need, unlocked: state.mainline.shards >= r.need,
        text: state.mainline.shards >= r.need ? r.text : "",
      })),
      // U-534：改写章节——未解锁同样只给档位与标题，文本留空。
      rewriteChapters: MAINLINE_REWRITE_CHAPTERS.map((r) => ({
        need: r.need, title: r.title, unlocked: (state.regretsRewritten ?? 0) >= r.need,
        text: (state.regretsRewritten ?? 0) >= r.need ? r.text : "",
      })),
      regretsRewritten: state.regretsRewritten ?? 0,
      // 第 22 批 U-092：未验匣现况（跨世暂存直读）。
      shardPending: {
        broken: state.shardPending?.broken ?? 0,
        fake: state.shardPending?.fake ?? 0,
        total: (state.shardPending?.broken ?? 0) + (state.shardPending?.fake ?? 0),
        verifyMonths: MEMORY_REMNANTS.shardAuth.verifyMonths,
      },
    },
    // U-500 因果待办：与轮回结算共用 lifeRegretDone 同源现算。
    regretTodos: (() => {
      const list = c?.lifeRegrets ?? [];
      const shardsNow = shardsThisLifeOf(state);
      const items = list.map((r) => {
        const rw = regretTodoRewardFor(r.kind);
        const rewardParts: string[] = [];
        if (rw.stones) rewardParts.push(`灵石 +${rw.stones}`);
        if (rw.cultivation) rewardParts.push(`修为 +${rw.cultivation}`);
        return {
          label: r.label, kind: r.kind,
          done: c ? lifeRegretDone(state, c, r, shardsNow) : false,
          claimed: (c?.lifeRegretClaimed ?? []).includes(regretKeyOf(r)),
          rewardText: rewardParts.join("、"),
        };
      });
      return { items, doneCount: items.filter((i) => i.done).length, total: items.length };
    })(),
    // U-505 线索日志：倒序最近 30 条，kindLabel 为来源中文名。
    clueLog: (state.clueLog ?? []).slice(-30).reverse().map((e) => ({
      id: e.id, lifeNo: e.lifeNo, kind: e.kind,
      kindLabel: e.kind === "egg" ? "封印之蛋" : e.kind === "cache" ? "遗藏线索" : e.kind === "chapter" ? "主线章节" : e.kind === "corpse" ? "前世尸体" : e.kind === "seek" ? "寻访身世" : e.kind === "foe" ? "强敌纠葛" : e.kind === "death" ? "死亡对话" : e.kind === "guard" ? "守护之约" : e.kind === "repair" ? "丹田修复" : e.kind === "finale" ? "终局" : e.kind === "ascension" ? "飞升剧情" : e.kind === "rewrite" ? "改写前世" : e.kind === "rune" ? "祖符" : e.kind === "chronicle" ? "记事册" : e.kind === "keepsake" ? "前世信物" : e.kind === "god" ? "代行神职" : e.kind === "doom" ? "必死节点" : "线索",
      title: e.title, text: e.text, related: e.related,
    })),
    // 第 54 批主线纵深：与 story-arc.json 配置表同源现算；未
    // 集碎片的叙事文本、未解锁的三族章节、未凭吊的留音全文
    // 一律不下发（防剧透口径与 U-521/U-534 一致）。
    storyArc: (() => {
      const shards = state.mainline.shards;
      const seenRealms = state.breakthroughMemoriesSeen ?? [];
      const corpse = state.corpseSite ?? null;
      return {
        anchors: STORY_ARC.anchors.map((a) => ({
          realmIdx: a.realmIdx,
          realmName: realmsFor(state.settings)[a.realmIdx]?.name ?? CLASSIC_REALMS[a.realmIdx]?.name ?? "",
          title: a.title, text: a.text, pressure: a.pressure,
          reached: !!c && (c.realmIdx >= a.realmIdx || seenRealms.includes(a.realmIdx)),
        })),
        shardStories: STORY_ARC.shardStories.map((s) => ({
          index: s.index, title: s.title,
          text: shards >= s.index ? s.text : "",
          collected: shards >= s.index,
        })),
        puzzle: STORY_ARC.puzzle.map((p) => ({
          shardIndex: p.shardIndex, timeLabel: p.timeLabel, locationId: p.locationId,
          locationName: p.locationId ? (locById(p.locationId)?.name ?? p.locationId) : "无固定地点",
          note: p.note, collected: shards >= p.shardIndex,
          hereNow: !!c && !!p.locationId && c.locationId === p.locationId,
        })),
        corpse: {
          has: !!corpse,
          locationId: corpse?.locationId ?? "",
          locationName: corpse ? (locById(corpse.locationId)?.name ?? corpse.locationId) : "",
          lifeNo: corpse?.lifeNo ?? 0,
          claimed: corpse?.claimed ?? false,
          hereNow: !!c && !!corpse && c.locationId === corpse.locationId,
          logText: corpse?.claimed ? (STORY_ARC.corpseLogs[corpse.logIndex]?.text ?? "") : "",
        },
        seek: {
          found: (state.seekCluesFound ?? []).length,
          total: STORY_ARC.seekSites.length,
          shardEvery: STORY_ARC.seekShardEvery,
          sites: STORY_ARC.seekSites.map((s) => ({
            locationId: s.locationId,
            locationName: locById(s.locationId)?.name ?? s.locationId,
            title: s.title,
            text: (state.seekCluesFound ?? []).includes(s.locationId) ? s.text : "",
            found: (state.seekCluesFound ?? []).includes(s.locationId),
            hereNow: !!c && c.locationId === s.locationId,
          })),
        },
        finale: {
          unlockRealmIdx: STORY_ARC.finale.unlockRealmIdx,
          realmIdx: c?.realmIdx ?? 0,
          current: c?.finaleRoute ?? "",
          routes: STORY_ARC.finale.routes.map((r) => ({ id: r.id, name: r.name, desc: r.desc, chosen: (c?.finaleRoute ?? "") === r.id })),
        },
        foes: STORY_ARC.foes.map((f) => {
          const enemy = ENEMIES.find((e) => e.id === f.enemyId);
          return {
            enemyId: f.enemyId, enemyName: enemy?.name ?? f.enemyId, title: f.title,
            clue: (c?.foeClues ?? []).includes(f.enemyId) ? f.clue : "",
            got: (c?.foeClues ?? []).includes(f.enemyId),
            hereNow: !!c && !!enemy && enemy.locations.includes(c.locationId),
            locationsText: (enemy?.locations ?? []).map((l) => locById(l)?.name ?? l).join("、"),
          };
        }),
        factions: STORY_ARC.factions.map((f) => ({
          id: f.id, name: f.name, need: f.need,
          text: shards >= f.need ? f.text : "",
          unlocked: shards >= f.need,
        })),
        // 第 55 批主线续章（U-511~U-524）：全部现算派生，未
        // 解锁的篇章/倒叙/lore/死亡对话文本一律不下发。
        arc2: (() => {
          const livesDone = state.lives.length;
          const deathsSoFar = livesDone + (c?.dead ? 1 : 0);
          const guardTarget = c?.guardTargetId ? guardTargetById(c.guardTargetId) : undefined;
          const per = STORY_ARC2.eras.livesPerEra;
          const currentEraIdx = Math.floor(livesDone / per);
          const currentEra = eraDefFor(currentEraIdx);
          const chosenList = c?.storyChoices ?? [];
          const stanceCount: Record<string, number> = { guard: 0, rebel: 0, free: 0 };
          for (const entry of chosenList) {
            const [pid, oid] = entry.split(":");
            const pt = STORY_ARC2.choices.points.find((p) => p.id === pid);
            const op = pt?.options.find((o) => o.id === oid);
            if (op) stanceCount[op.stance] = (stanceCount[op.stance] ?? 0) + 1;
          }
          let dominantStance = "";
          let best = 0;
          for (const s of ["guard", "rebel", "free"]) if ((stanceCount[s] ?? 0) > best) { best = stanceCount[s] ?? 0; dominantStance = s; }
          const ending = STORY_ARC2.choices.endings.find((e) => e.stance === dominantStance);
          const hf = STORY_ARC2.hiddenFinale;
          const ageNow = c ? Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear) : 0;
          const attrTotal = c ? c.might + c.sense + c.fortune + c.body : 0;
          const ageMet = ageNow >= hf.ageYears;
          const realmMet = !!c && c.realmIdx >= hf.realmIdx;
          const attrMet = attrTotal >= hf.attrTotalMin;
          const repairDone = c?.repairSteps ?? 0;
          return {
            guard: {
              has: !!guardTarget, targetId: guardTarget?.id ?? "", name: guardTarget?.name ?? "",
              kindLabel: guardTarget ? (guardTarget.kind === "family" ? "家人" : "宗门") : "",
              desc: guardTarget?.desc ?? "", status: c?.guardStatus ?? "", broken: !!c?.guardBroken,
              dc: STORY_ARC2.guard.dc,
            },
            eras: {
              livesPerEra: per, shardGoal: STORY_ARC2.eras.shardGoal,
              currentEraIdx, currentEraName: currentEra.name, currentEraText: currentEra.text,
              livesIntoEra: livesDone % per,
              shardsThisEra: Math.max(0, shards - (state.eraShardBase ?? 0)),
              biasOrigins: state.eraBiasOrigins ?? [],
              records: (state.eraRecords ?? []).map((r) => ({
                eraIdx: r.eraIdx, eraName: eraDefFor(r.eraIdx).name, outcomeId: r.outcomeId,
                outcomeName: r.outcomeId === STORY_ARC2.eras.outcomes.rise.id ? STORY_ARC2.eras.outcomes.rise.name : STORY_ARC2.eras.outcomes.fall.name,
                gained: r.gained,
              })),
            },
            bonusChapters: STORY_ARC2.bonusChapters.map((ch) => ({
              id: ch.id, title: ch.title, afterLives: ch.afterLives,
              text: livesDone >= ch.afterLives ? ch.text : "",
              unlocked: livesDone >= ch.afterLives,
            })),
            flashbacks: STORY_ARC2.flashbacks.map((f) => ({
              shardNeed: f.shardNeed, title: f.title,
              text: shards >= f.shardNeed ? f.text : "",
              unlocked: shards >= f.shardNeed,
            })),
            choices: {
              fame: c?.fame ?? 0, fameTierName: fameTierNameOf(c?.fame ?? 0),
              dominantStance, endingName: ending?.name ?? "", endingText: ending?.text ?? "",
              points: STORY_ARC2.choices.points.map((p) => {
                const chosenEntry = chosenList.find((s) => s.startsWith(`${p.id}:`));
                const chosenOptionId = chosenEntry ? (chosenEntry.split(":")[1] ?? "") : "";
                return {
                  id: p.id, title: p.title, text: p.text, chosenOptionId,
                  options: p.options.map((o) => ({ id: o.id, label: o.label, stance: o.stance, fame: o.fame, chosen: o.id === chosenOptionId })),
                };
              }),
            },
            hiddenFinale: {
              text: hf.text, ageYears: hf.ageYears, ageNow, realmIdxNeed: hf.realmIdx, realmIdx: c?.realmIdx ?? 0,
              attrTotal, attrTotalMin: hf.attrTotalMin, ageMet, realmMet, attrMet,
              touched: ageMet && realmMet && attrMet,
            },
            repair: {
              applicable: !!c && c.rootId === NO_ROOT_ID,
              stepsDone: repairDone, complete: repairDone >= STORY_ARC2.repair.steps.length,
              steps: STORY_ARC2.repair.steps.map((s, i) => ({
                name: s.name, desc: s.desc, stones: s.stones, realmMin: s.realmMin,
                done: i < repairDone, current: i === repairDone,
              })),
            },
            finaleGoal: {
              shards, totalShards: MAINLINE_TOTAL_SHARDS, routeChosen: !!(c?.finaleRoute ?? ""),
              broken: !!state.cycleBroken, rewardPoints: STORY_ARC2.finaleGoal.rewardPoints,
              lore: STORY_ARC2.finaleGoal.lore.map((l) => ({
                need: l.need, title: l.title, text: shards >= l.need ? l.text : "", unlocked: shards >= l.need,
              })),
            },
            deathDialogues: STORY_ARC2.deathDialogues.map((d) => ({
              deathNo: d.deathNo, speaker: d.speaker,
              text: deathsSoFar >= d.deathNo ? d.text : "",
              unlocked: deathsSoFar >= d.deathNo,
            })),
            deathsSoFar,
          };
        })(),
        // 第 56 批主线收官（U-523~U-541）：全部现算派生，未
        // 解锁的至宝线索/篡改揭示/记事册残页/分线身份文本一
        // 律不下发；飞升剧情未呈时只给空场次；信物未寻回时
        // 只给约文不给全文。
        arc3: (() => {
          const S3 = STORY_ARC3;
          const doomNode = c?.doomNodeId ? doomNodeById(c.doomNodeId) : undefined;
          const doomBreakDesc = !doomNode ? "" : doomNode.breakKind === "realm"
            ? `在 ${Math.floor(doomNode.deadlineAgeMonths / 12)} 岁前修到境界序号 ${doomNode.breakRealm ?? 0}`
            : doomNode.breakKind === "foe" ? `在 ${Math.floor(doomNode.deadlineAgeMonths / 12)} 岁前击败劫眼之敌`
              : `在 ${Math.floor(doomNode.deadlineAgeMonths / 12)} 岁前攒够 ${doomNode.stones ?? 0} 灵石压命`;
          const keep = state.keepsakeId ? keepsakeById(state.keepsakeId) : undefined;
          const godDone = state.godFragments ?? 0;
          const godNext = S3.godhood.fragments[godDone];
          const idTier = identityTierFor(shards);
          return {
            ascension: {
              seen: !!state.ascensionSeen,
              scenes: state.ascensionSeen ? S3.ascension.scenes.map((s) => ({ title: s.title, text: s.text })) : [],
            },
            rewritePast: {
              done: !!state.pastRewritten, shards, totalShards: MAINLINE_TOTAL_SHARDS,
              title: S3.rewritePast.title, text: state.pastRewritten ? S3.rewritePast.text : "",
            },
            treasure: {
              name: S3.treasure.name, intro: S3.treasure.intro,
              clues: S3.treasure.clues.map((cl) => ({
                shardNeed: cl.shardNeed, title: cl.title,
                text: shards >= cl.shardNeed ? cl.text : "",
                unlocked: shards >= cl.shardNeed,
              })),
            },
            runes: {
              found: (state.runesFound ?? []).length, total: S3.runes.runes.length, completeRewardPoints: S3.runes.completeRewardPoints,
              list: S3.runes.runes.map((r) => ({
                id: r.id, name: r.name, locationId: r.locationId,
                locationName: locById(r.locationId)?.name ?? r.locationId,
                text: (state.runesFound ?? []).includes(r.id) ? r.text : "",
                found: (state.runesFound ?? []).includes(r.id),
                hereNow: !!c && c.locationId === r.locationId,
              })),
            },
            tamper: {
              reveals: S3.tamper.reveals.map((rv) => ({
                shardNeed: rv.shardNeed, title: rv.title,
                text: shards >= rv.shardNeed ? rv.text : "",
                unlocked: shards >= rv.shardNeed,
              })),
            },
            chronicle: {
              pagesDone: state.chroniclePages ?? 0, total: S3.chronicle.pages.length,
              wroteThisLife: !!c && (state.chronicleLastLife ?? 0) === c.lifeNo,
              pages: S3.chronicle.pages.map((p, i) => ({
                title: p.title, text: i < (state.chroniclePages ?? 0) ? p.text : "",
                unlocked: i < (state.chroniclePages ?? 0),
              })),
            },
            climb: {
              peakRealm: state.climbPeakRealm ?? 0,
              nodes: S3.climb.nodes.map((n) => ({
                id: n.id, name: n.name, peakRealm: n.peakRealm, text: n.text,
                reached: (state.climbPeakRealm ?? 0) >= n.peakRealm,
              })),
            },
            doom: {
              has: !!doomNode, nodeId: doomNode?.id ?? "", name: doomNode?.name ?? "",
              text: doomNode?.text ?? "", broken: !!c?.doomBroken,
              breakText: c?.doomBroken && doomNode ? doomNode.breakText : "",
              breakKind: doomNode?.breakKind ?? "", breakDesc: doomBreakDesc,
              deadlineAgeMonths: doomNode?.deadlineAgeMonths ?? 0,
              ageMonthsNow: c?.totalMonths ?? 0,
              monthsLeft: doomNode && c ? Math.max(0, doomNode.deadlineAgeMonths - c.totalMonths) : 0,
            },
            grandRoutes: {
              current: c?.grandRoute ?? "", shardsReady: shards >= MAINLINE_TOTAL_SHARDS, routeReady: !!(c?.finaleRoute ?? ""),
              routes: S3.grandRoutes.routes.map((r) => ({
                id: r.id, name: r.name, desc: r.desc, chosen: (c?.grandRoute ?? "") === r.id,
              })),
            },
            shardLines: S3.shardLines.lines.map((ln) => {
              const got = Math.max(0, Math.min(ln.shardTo, shards) - ln.shardFrom + 1);
              const complete = shards >= ln.shardTo;
              return {
                id: ln.id, name: ln.name, shardFrom: ln.shardFrom, shardTo: ln.shardTo,
                got: shards >= ln.shardFrom ? got : 0, complete,
                identityTitle: ln.identityTitle,
                identityText: complete ? ln.identityText : "",
              };
            }),
            identityBonus: {
              bonus: c?.identityBonus ?? 0, tierTitle: idTier?.title ?? "",
              tiers: S3.identityBonus.tiers.map((t) => ({
                shards: t.shards, bonus: t.bonus, title: t.title,
                text: shards >= t.shards ? t.text : "",
                reached: shards >= t.shards,
              })),
            },
            keepsake: {
              has: !!keep, id: keep?.id ?? "", name: keep?.name ?? "",
              locationId: keep?.locationId ?? "",
              locationName: keep ? (locById(keep.locationId)?.name ?? keep.locationId) : "",
              fromLife: state.keepsakeFromLife ?? 0, claimed: !!state.keepsakeClaimed,
              hereNow: !!c && !!keep && c.locationId === keep.locationId,
              promise: keep?.promise ?? "",
              text: state.keepsakeClaimed && keep ? keep.text : "",
            },
            godhood: {
              fragments: godDone, total: S3.godhood.fragments.length,
              sealed: !!state.godSealed, rewardPoints: S3.godhood.rewardPoints,
              didThisLife: !!c && (state.godLastLife ?? 0) === c.lifeNo,
              next: godNext ? { name: godNext.name, realmMin: godNext.realmMin, text: godNext.text } : { name: "", realmMin: 0, text: "" },
              list: S3.godhood.fragments.map((f, i) => ({
                name: f.name, realmMin: f.realmMin,
                text: i < godDone ? f.text : "",
                got: i < godDone,
              })),
            },
          };
        })(),
      };
    })(),
    // U-532 灵根档位对照：三档全表下发，current 标本世灵根所在。
    rootTiers: ROOT_TIERS.tiers.map((t) => ({
      id: t.id, label: t.label, desc: t.desc,
      roots: t.rootIds.map((rid) => {
        const root = ROOTS.find((r) => r.id === rid);
        return { id: rid, name: root?.name ?? rid, desc: root?.desc ?? "", current: !!c && c.rootId === rid };
      }),
    })),
    enemiesHere: c ? ENEMIES.filter((e) => e.locations.includes(c.locationId)).map((e) => {
      // U-080：交过手的敌手附情报（跨世图鉴现查 + 配置文案），
      // 没交过手的为 null——情报是打出来的，不是白给的。
      const entry = state.intelCodex?.[e.id];
      const intelDef = entry ? enemyIntelById(e.id) : undefined;
      return {
        id: e.id, name: e.name, desc: e.desc,
        tierName: realmsFor(state.settings)[e.tier]?.name ?? "",
        dc: combatDc(e) + (c && Array.isArray(c.feuds) && c.feuds.includes(e.id) ? COMBAT_ARTS.posture.feudDcBonus : 0),
        feud: !!(c && Array.isArray(c.feuds) && c.feuds.includes(e.id)),
        intel: entry && intelDef ? { fought: entry.fought, won: entry.won, habit: intelDef.habit, weakness: intelDef.weakness } : null,
      };
    }) : [],
    sectArchive: {
      sectName: SECT_ARCHIVE.sectName, tenet: SECT_ARCHIVE.tenet, lineage: SECT_ARCHIVE.lineage, base: SECT_ARCHIVE.base, healing: SECT_ARCHIVE.healing,
      styleName: SECT_ARCHIVE.styleName, styleDesc: SECT_ARCHIVE.styleDesc, taskTendency: SECT_ARCHIVE.taskTendency, techniqueNames: SECT_ARCHIVE.techniqueNames,
      routeTechniqueNames: SECT_ARCHIVE.routeTechniqueIds.map((id) => techById(id)?.name ?? id),
      routeSkillText: SECT_ARCHIVE.routeSkillText, routeDropText: SECT_ARCHIVE.routeDropText,
      routeChoreBonus: SECT_ARCHIVE.routeChoreBonus, routeDropStonesPct: SECT_ARCHIVE.routeDropStonesPct,
    },
    intelCodex: { known: Object.keys(state.intelCodex ?? {}).length, total: ENEMIES.length },
    npcGossip: c ? Object.fromEntries(c.relations.flatMap((r) => {
      const g = gossipLineFor(state, c, r.npcId);
      return g ? [[r.npcId, g] as const] : [];
    })) : {},
    spiritEconomy: (() => {
      const SE = SPIRIT_ECONOMY;
      const vault = c?.pillVault ?? { heal: 0, cult: 0, brk: 0 };
      const vaultPoints = pillVaultPoints(vault);
      const spending = c?.spending ?? { technique: 0, artifact: 0, pill: 0, cave: 0 };
      const monthsLeft = c ? lifespanMonthsLeft(c) : 0;
      const alchemyLevel = c ? craftLevelFor(c, "alchemy") : 0;
      const qualityMult = cashPillQualityMult(alchemyLevel);
      const supplyPoint = c ? supplyPointAt(c.locationId) : undefined;
      const supplyUsed = c && c.supplyMonth === c.totalMonths ? (c.supplyUses ?? 0) : 0;
      return {
        stipendStones: SE.stipend.stones,
        stipendDone: c ? c.stipendMonth === c.totalMonths : false,
        bait: {
          count: c?.bait ?? 0, price: SE.bait.price,
          gatherHere: c ? SE.bait.gatherLocationIds.includes(c.locationId) : false,
          sellHere: c ? c.locationId === "market" : false,
          chainGoal: SE.bait.chainStoneGoal,
        },
        trade: {
          holdCap: SE.trade.holdCap,
          goods: SE.trade.goods.map((g) => ({
            id: g.id, name: g.name, held: c?.tradeGoods?.[g.id] ?? 0,
            buyLocationName: locById(g.buyLocationId)?.name ?? g.buyLocationId,
            sellLocationName: locById(g.sellLocationId)?.name ?? g.sellLocationId,
            buyHere: c ? c.locationId === g.buyLocationId : false,
            sellHere: c ? c.locationId === g.sellLocationId : false,
            buyQuote: c ? tradeBuyQuote(c.totalMonths, g) : g.buyBase,
            sellQuote: c ? tradeSellQuote(c.totalMonths, g) : g.sellBase,
          })),
        },
        cashPill: {
          qualityMult, alchemyLevel,
          prices: {
            heal: Math.max(1, Math.floor(SHOP.heal.base * qualityMult)),
            cult: Math.max(1, Math.floor(SHOP.cult.base * qualityMult)),
            brk: Math.max(1, Math.floor(SHOP.brk.base * qualityMult)),
          },
        },
        supply: {
          here: !!supplyPoint, placeName: supplyPoint?.name ?? "",
          usesLeft: Math.max(0, SE.supply.maxPerMonth - supplyUsed),
          maxPerMonth: SE.supply.maxPerMonth, hpPct: SE.supply.hpPct, stones: SE.supply.stones,
          // U-411：补给另给的丹药（与 actions-trade 的 supply 结
          // 算同源读配置），客户端补给按钮文案明示。
          pillName: SHOP[SE.supply.pill].name, pillCount: SE.supply.pillCount,
        },
        pillVault: {
          heal: vault.heal, cult: vault.cult, brk: vault.brk,
          points: vaultPoints, exchangePoints: SE.pillVault.exchangePoints,
          canExchange: vaultPoints >= SE.pillVault.exchangePoints,
        },
        spending: {
          technique: spending.technique, artifact: spending.artifact, pill: spending.pill, cave: spending.cave,
          total: spending.technique + spending.artifact + spending.pill + spending.cave,
        },
        guide: {
          priorityText: SE.guide.priorityText,
          dynamicHint: !c ? "" : !c.techniqueId ? SE.guide.noTechniqueText : !c.artifactId ? SE.guide.noArtifactText : SE.guide.steadyText,
        },
        quota: {
          monthsLeft,
          craftRounds: Math.floor(monthsLeft / Math.max(1, TIME_COSTS.costs.craft)),
          breakthroughRounds: Math.floor(monthsLeft / Math.max(1, TIME_COSTS.costs.breakthrough)),
          cultivateRounds: Math.floor(monthsLeft / Math.max(1, TIME_COSTS.costs.cultivate)),
        },
        // U-481：签到连续档（与 state.ts 的 maybeAdvanceCraftSignin 同源现算）。
        craftSignin: {
          streak: c?.craftSigninStreak ?? 0,
          pendingStreak: c?.craftSigninPendingStreak ?? 0,
          tiers: SE.craftSignin.tiers.map((t) => ({
            streak: t.streak, stones: t.stones,
            oreName: FORGE.tiers.find((ft) => ft.tier === t.oreTier)?.name ?? "",
            oreCount: t.oreCount,
            reached: (c?.craftSigninStreak ?? 0) >= t.streak,
          })),
        },
      };
    })(),
    craftLinks: (() => {
      const totalLevels = c ? craftTotalLevels(c) : 0;
      const readiness = c ? breakthroughReadiness(c) : { materials: false, gear: false, pills: false, count: 0, bonus: 0 };
      return {
        totalLevels,
        synergyPct: c ? craftSynergyCultPct(c) : 0,
        synergyTiers: CRAFT_LINKS.synergyTiers.map((t) => ({ minTotalLevels: t.minTotalLevels, cultPct: t.cultPct, reached: totalLevels >= t.minTotalLevels })),
        alchemyLevel: c ? craftLevelFor(c, "alchemy") : 0,
        alchemyBonus: c ? alchemyBreakthroughBonus(c) : 0,
        readiness: { ...readiness, perLineBonus: CRAFT_LINKS.readinessPerLineBonus },
        cave: {
          level: c?.caveLevel ?? 0,
          aura: c?.caveAura ?? 0,
          auraThreshold: CRAFT_LINKS.caveAuraThreshold,
          atCave: c ? c.locationId === "cave" : false,
          craftBonusHere: c && c.locationId === "cave" ? c.caveLevel * CRAFT_LINKS.caveCraftBonusPerLevel : 0,
        },
      };
    })(),
    sideWorks: (() => {
      const kindLabelOf = (k: string) => (k === "alchemy" ? "炼丹" : k === "forge" ? "炼器" : k === "farm" ? "灵田" : "垂钓");
      const hallTypeLabel = (t: { type: string; craftKind?: string }) => (t.type === "craft" ? `副职 · ${kindLabelOf(t.craftKind ?? "")}` : t.type === "fight" ? "斗法" : "探索");
      const job = c?.mortalJobId ? mortalJobById(c.mortalJobId) : undefined;
      const offPost = c?.officialPostId ? officialPostById(c.officialPostId) : undefined;
      const weaponDef = c?.gatherWeaponId ? gatherRecipeById(c.gatherWeaponId) : undefined;
      return {
        herbGarden: {
          atFields: c ? c.locationId === "fields" : false,
          atMarket: c ? c.locationId === "market" : false,
          maxPlots: HERB_GARDEN.maxPlots + (c ? (farmLevelDef(c.farmLevel ?? 0)?.extraPlots ?? 0) : 0),
          herbs: HERB_GARDEN.herbs.map((h) => ({
            id: h.id, name: h.name, tier: h.tier, desc: h.desc,
            seedCost: h.seedCost, growMonths: h.growMonths, yieldCount: h.yieldCount,
            sellQuote: c ? herbSellQuote(c.totalMonths, h) : h.sellBase,
            pillName: SHOP[h.pill].name,
            held: c ? herbCountFor(c, h.id) : 0,
          })),
          plots: (c?.herbPlots ?? []).map((p, i) => ({
            index: i, herbId: p.herbId, name: herbById(p.herbId)?.name ?? p.herbId,
            monthsLeft: c ? Math.max(0, p.matureMonth - c.totalMonths) : 0,
            mature: c ? c.totalMonths >= p.matureMonth : false,
          })),
          bottle: {
            owned: !!c?.skyBottle,
            price: HERB_GARDEN.bottle.price,
            aura: c ? bottleAuraNow(c) : 0,
            auraMax: HERB_GARDEN.bottle.auraMax,
            ripenMonthsPerAura: HERB_GARDEN.bottle.ripenMonthsPerAura,
            regenMonths: HERB_GARDEN.bottle.auraRegenMonths,
          },
          family: {
            rep: c?.familyRep ?? 0,
            completed: c?.familyHerb?.completed ?? 0,
            offered: (c?.familyHerb?.offered ?? []).flatMap((id) => {
              const t = familyTaskById(id);
              return t ? [{ id: t.id, title: t.title, desc: t.desc, herbName: herbById(t.herbId)?.name ?? t.herbId, count: t.count, deadlineMonths: t.deadlineMonths, stones: t.stones, rep: t.rep }] : [];
            }),
            active: (() => {
              const a = c?.familyHerb?.active;
              const t = a ? familyTaskById(a.taskId) : undefined;
              if (!a || !t || !c) return null;
              return { id: t.id, title: t.title, herbName: herbById(t.herbId)?.name ?? t.herbId, count: t.count, held: herbCountFor(c, t.herbId), monthsLeft: Math.max(0, a.deadlineMonth - c.totalMonths) };
            })(),
          },
        },
        craftPosts: {
          comprehendDc: CRAFT_POSTS.comprehendDc,
          dieFaces: CRAFT_POSTS.dieFaces,
          refreshMonths: CRAFT_POSTS.refreshMonths,
          posts: CRAFT_POSTS.posts.map((p) => {
            const last = c?.craftPostReads?.[p.id];
            return {
              id: p.id, craftKind: p.craftKind, kindLabel: kindLabelOf(p.craftKind), title: p.title, text: p.text,
              profGain: p.profGain,
              cooldownLeft: c && typeof last === "number" ? Math.max(0, CRAFT_POSTS.refreshMonths - (c.totalMonths - last)) : 0,
              bonusProf: c ? Math.max(0, Math.floor(c.craftBonusProf?.[p.craftKind] ?? 0)) : 0,
            };
          }),
        },
        mortalJob: {
          has: !!job,
          id: job?.id ?? "",
          name: job?.name ?? "",
          wage: job?.wage ?? 0,
          blurb: job?.blurb ?? "",
          npcName: job ? (npcById(job.npcId)?.name ?? "") : "",
          workedThisMonth: c ? c.jobWorkMonth === c.totalMonths : false,
          here: c ? c.locationId === "village" || c.locationId === "market" : false,
        },
        official: {
          hasPost: !!offPost,
          postId: offPost?.id ?? "",
          postName: offPost?.name ?? "",
          choreName: offPost?.choreName ?? "",
          rep: c?.officialRep ?? 0,
          streak: c?.officialStreak ?? 0,
          workedThisMonth: c ? c.officialMonth === c.totalMonths : false,
          canApply: !!c?.sectRankId,
          atSect: c ? c.locationId === "sect" : false,
          posts: OFFICIAL_DUTIES.posts.map((p) => ({ id: p.id, name: p.name, choreName: p.choreName, desc: p.desc, stones: p.stones, rep: p.rep, current: c?.officialPostId === p.id })),
          streakTiers: OFFICIAL_DUTIES.streakTiers.map((t) => ({ streak: t.streak, bonusStones: t.bonusStones, reached: (c?.officialStreak ?? 0) >= t.streak })),
        },
        taskHall: {
          atMarket: c ? c.locationId === "market" : false,
          maxActive: TASK_HALL.maxActive,
          completed: c?.hallTasks?.completed ?? 0,
          failed: c?.hallTasks?.failed ?? 0,
          offered: (c?.hallTasks?.offered ?? []).flatMap((id) => {
            const t = hallTaskById(id);
            return t ? [{ id: t.id, title: t.title, desc: t.desc, typeLabel: hallTypeLabel(t), need: t.need, limitMonths: t.limitMonths, rewardText: hallRewardText(t) }] : [];
          }),
          active: (c?.hallTasks?.active ?? []).flatMap((a) => {
            const t = hallTaskById(a.taskId);
            return t ? [{ id: t.id, title: t.title, typeLabel: hallTypeLabel(t), progress: a.progress, need: t.need, done: a.done, monthsLeft: Math.max(0, a.deadlineMonth - (c?.totalMonths ?? 0)), rewardText: hallRewardText(t) }] : [];
          }),
        },
        gatherCraft: {
          gatherHere: c ? GATHER_CRAFT.gatherLocationIds.includes(c.locationId) : false,
          mats: { wood: c ? gatherMatCountFor(c, "wood") : 0, stone: c ? gatherMatCountFor(c, "stone") : 0 },
          weapon: { id: weaponDef?.id ?? "", name: weaponDef?.name ?? "", mightBonus: c ? gatherWeaponBonus(c) : 0 },
          recipes: GATHER_CRAFT.recipes.map((r) => ({
            id: r.id, name: r.name, desc: r.desc, kind: r.kind,
            woodCost: r.cost.wood ?? 0, stoneCost: r.cost.stone ?? 0,
            mightBonus: r.mightBonus, healPct: r.healPct, mpPct: r.mpPct,
            held: r.kind === "supply" ? (c?.gatherSupplies?.[r.id] ?? 0) : 0,
            affordable: c ? gatherMatCountFor(c, "wood") >= (r.cost.wood ?? 0) && gatherMatCountFor(c, "stone") >= (r.cost.stone ?? 0) : false,
          })),
        },
      };
    })(),
    combatArts: (() => {
      const CA = COMBAT_ARTS;
      const sparUsed = c && c.sparMonth === c.totalMonths ? c.sparCount : 0;
      const sparWon = c && c.sparMonth === c.totalMonths ? c.sparWins : 0;
      const stackText = CA.satchel.stackTiers.map((t) => `${t.count} 枚同名 +${t.bonus}`).join("、");
      return {
        artifactCharge: c?.artifactCharge ?? CA.turnaround.chargeMax,
        artifactChargeMax: CA.turnaround.chargeMax,
        artifactUsable: !!(c?.artifactId && c.artifactBonusApplied),
        satchelMax: CA.satchel.maxPills,
        cultBonusPerPill: CA.satchel.cultBonusPerPill,
        stackText: `聚气丹每枚 +${CA.satchel.cultBonusPerPill}；同名叠加质变：${stackText}；回春丹预留后受伤自动服用（每枚挽回本场伤害的 ${CA.satchel.healPctOfDamage}%）`,
        needle: { bonus: CA.needle.bonus, mpCost: CA.needle.mpCost, dc: CA.needle.dc },
        sparLeft: Math.max(0, CA.spar.maxPerMonth - sparUsed),
        sparRewardLeft: Math.max(0, CA.spar.rewardedPerMonth - sparWon),
        sparMpCost: CA.spar.mpCost,
        sparMaxPerMonth: CA.spar.maxPerMonth,
        sparCultWin: CA.spar.cultWin,
        sparFoes: ENEMIES.map((e) => ({ id: e.id, name: e.name, tierName: realmsFor(state.settings)[e.tier]?.name ?? "", dc: combatDc(e) })),
        chargeStance: !!c?.chargeStance,
        chargeCount: c?.chargeCount ?? 0,
        chargeMax: CA.charge.maxCount,
        chargeBonusNext: c ? chargeBonusFor(c.chargeCount ?? 0) : 0,
        feuds: (c?.feuds ?? []).flatMap((id) => {
          const e = ENEMIES.find((x) => x.id === id);
          return e ? [{ id: e.id, name: e.name }] : [];
        }),
        fortuneText: `斗法获胜另有 ${fortuneChancePct(0)}%–${fortuneChancePct(3)}% 机缘掉落（按敌手档位，掉丹药/功法残页/遗藏线索/碎片线索，与缴获分开结算）`,
        dungeon: (() => {
          const run = c?.dungeonRun ?? null;
          const monthsUsed = run && c ? Math.max(0, c.totalMonths - run.startedMonth) : 0;
          return {
            active: !!run,
            floor: run ? run.floorIdx + 1 : 0,
            floorsTotal: CA.dungeon.floors,
            floors: (run?.floors ?? []).map((id, i) => {
              const e = ENEMIES.find((x) => x.id === id);
              return { enemyId: id, name: e?.name ?? id, tierName: e ? (realmsFor(state.settings)[e.tier]?.name ?? "") : "", dc: e ? combatDc(e) : 0, cleared: !!run && i < run.floorIdx, current: !!run && i === run.floorIdx };
            }),
            monthsUsed,
            hpLost: run?.hpLost ?? 0,
            projectedScore: run && c ? dungeonScoreFor(run.floorIdx, monthsUsed, run.hpLost, false) : 0,
            best: state.dungeonBest ?? null,
            runs: state.dungeonRuns ?? 0,
            scoreText: `过层 ${CA.dungeon.scorePerFloor} 分/层 + 通关加成 ${CA.dungeon.clearBonus} − 耗时 ${CA.dungeon.timePenaltyPerMonth} 分/月 − 累计受伤 ${CA.dungeon.injuryPenaltyPerHp} 分/点；每层耗时 ${timeCostMonths("fight") + CA.dungeon.monthsPerFloor} 个月（斗法 ${timeCostMonths("fight")} + 深入 ${CA.dungeon.monthsPerFloor}），入场耗一次斗法行动点`,
            rewardTiers: CA.dungeon.rewardTiers.map((t) => ({ minScore: t.minScore, stones: t.stones, cult: t.cult })),
          };
        })(),
        duel: (() => {
          const d = c?.duel ?? null;
          const foe = d ? ENEMIES.find((x) => x.id === d.enemyId) : undefined;
          return {
            current: d && c ? {
              enemyId: d.enemyId, enemyName: foe?.name ?? d.enemyId,
              locationName: locById(d.locationId)?.name ?? d.locationId,
              atLocation: c.locationId === d.locationId,
              initiator: d.initiator, phase: d.phase, deposit: d.deposit,
              monthsLeft: d.phase === "won" ? 0 : Math.max(0, d.deadlineMonth - c.totalMonths),
            } : null,
            deposit: CA.duel.deposit, duelMonths: CA.duel.duelMonths,
            fameSect: CA.duel.fameSect, fameStones: CA.duel.fameStones,
            feudStones: CA.duel.feudStones, loseStones: CA.duel.loseStones,
            defaultFamePenalty: CA.duel.defaultFamePenalty,
            foesHere: c ? ENEMIES.filter((e) => e.locations.includes(c.locationId)).map((e) => ({ id: e.id, name: e.name })) : [],
          };
        })(),
      };
    })(),
    affection: {
      giftBond: AFFECTION.giftBond,
      dualGateBond: AFFECTION.dualGateBond, dualGateGifts: AFFECTION.dualGateGifts, reconcileGateDuels: AFFECTION.reconcileGateDuels,
      decayText: `长期不往来，情谊每 ${AFFECTION.decayPeriodMonths} 个月 −${AFFECTION.decayAmount}（只降情谊、不变关系、钳底 0）`,
    },
    socialLife: {
      cohabitNpcId: c?.cohabitNpcId ?? "",
      cohabitName: c?.cohabitNpcId ? (c.relations.find((r) => r.npcId === c.cohabitNpcId)?.name ?? "") : "",
      cohabitGateBond: SOCIAL_LIFE.cohabit.gateBond, empowerGateBond: SOCIAL_LIFE.empower.gateBond, empowerCostCult: SOCIAL_LIFE.empower.costCult,
      commissionMonths: SOCIAL_LIFE.commission.months,
      partnerCultivatePct: c ? partnerCultivatePctOf(c) : 0, partnerBreakthroughBonus: c ? partnerBreakthroughBonus(c) : 0,
    },
    socialRoutes: {
      lineGateBond: SOCIAL_ROUTES.lines.gateBond, lineEndingBond: SOCIAL_ROUTES.lines.endingBond, pilotNpcIds: SOCIAL_ROUTES.lines.pilotNpcIds,
      partnerPathGateBond: SOCIAL_ROUTES.partnerPath.gateBond, mortalNpcId: SOCIAL_ROUTES.mortal.npcId, mortalCooldownMonths: SOCIAL_ROUTES.mortal.cooldownMonths,
      gearTiers: SOCIAL_ROUTES.partnerGear.tiers,
      enemyTurnCostStones: SOCIAL_ROUTES.enemyTurn.turnCostStones, enemyTurnNeutralBond: SOCIAL_ROUTES.enemyTurn.neutralBond,
      deathTalksLeft: c?.dead ? (state.deathInterval && state.deathInterval.lifeNo === c.lifeNo ? state.deathInterval.talksLeft : SOCIAL_ROUTES.deathInterval.talks) : 0,
      deathTalksTotal: SOCIAL_ROUTES.deathInterval.talks, gatekeeperName: SOCIAL_ROUTES.deathInterval.gatekeeperName,
      intervalCarry: Object.entries(state.intervalCarry ?? {}).map(([npcId, bond]) => ({ npcId, name: npcById(npcId)?.name ?? npcId, bond })),
    },
    socialBonds: {
      pastBonds: Object.entries(state.pastBonds ?? {}).filter(([, fate]) => fate > 0).map(([npcId, fate]) => ({ npcId, name: npcById(npcId)?.name ?? npcId, fate, keepPct: bondTierFor(fate)?.keepPct ?? 0 })),
      deaths: state.lives.length,
      deathBeatBonus: deathBeatTierFor(state.lives.length)?.bondBonus ?? 0,
      deathBeatLine: deathBeatTierFor(state.lives.length)?.line ?? "",
      companionNpcId: c?.companionNpcId ?? "", companionName: c?.companionNpcId ? (npcById(c.companionNpcId)?.name ?? "") : "",
      companionBonus: c ? companionCombatBonusOf(c) : 0,
      companionCandidates: c ? c.relations.filter((r) => r.kind !== "enemy" && companionUnlockedIds(c.realmIdx).has(r.npcId)).map((r) => ({ npcId: r.npcId, name: r.name })) : [],
      giftDiscountPct: c ? giftShopDiscountPct(c.relations) : 0,
      bondLevels: SOCIAL_BONDS.bondLine.levels.map((l) => ({ level: l.level, name: l.name })),
    },
    socialLegacy: {
      residents: (state.rescuedResidents ?? []).map((npcId) => { const def = residentFor(npcId); return { npcId, name: npcById(npcId)?.name ?? npcId, service: def?.service ?? "", serviceName: def?.serviceName ?? "", taskDone: (c?.residentTasksDone ?? []).includes(npcId) }; }),
      rescueLocations: SOCIAL_LEGACY.rescue.locations.map((id) => locById(id)?.name ?? id), rescueChancePct: SOCIAL_LEGACY.rescue.chancePct,
      rescueRemaining: SOCIAL_LEGACY.rescue.pool.filter((p) => !(state.rescuedResidents ?? []).includes(p.npcId)).length,
      mentor: {
        awakened: !!state.soulMentor, name: state.soulMentor?.name ?? SOCIAL_LEGACY.mentor.name, level: state.soulMentor?.level ?? 0, guides: state.soulMentor?.guides ?? 0,
        awakenStones: SOCIAL_LEGACY.mentor.awakenStones,
        cooldownLeft: c && state.soulMentor ? Math.max(0, SOCIAL_LEGACY.mentor.guideCooldownMonths - (c.totalMonths - (c.lastMentorGuideMonth ?? -100000))) : 0,
      },
      sanctuary: {
        name: SOCIAL_LEGACY.sanctuary.name, active: c ? sanctuaryActive(c) : false,
        monthsLeft: c ? Math.max(0, (c.sanctuaryUntilMonth ?? 0) - c.totalMonths) : 0, offerStones: SOCIAL_LEGACY.sanctuary.offerStones,
        guideCooldownLeft: c ? Math.max(0, SOCIAL_LEGACY.sanctuary.guideCooldownMonths - (c.totalMonths - (c.lastSanctuaryGuideMonth ?? -100000))) : 0,
      },
      obsession: c?.obsession ? { npcId: c.obsession.npcId, name: c.obsession.name, cultPenaltyPct: SOCIAL_LEGACY.obsession.cultPenaltyPct, resolveStones: SOCIAL_LEGACY.obsession.resolveStones } : null,
      deadNpcs: c ? (c.deadNpcs ?? []).map((npcId) => ({ npcId, name: npcById(npcId)?.name ?? npcId })) : [],
      funerals: c ? (c.pendingFunerals ?? []).map((f) => ({ npcId: f.npcId, name: f.name, kind: f.kind, bond: f.bond, karma: funeralKarmaFor(f.bond), shard: f.bond >= SOCIAL_LEGACY.funeral.shardBondGate })) : [],
      cohesion: c?.cohesion ?? 0, cohesionMax: SOCIAL_LEGACY.cohesion.max,
      coparam: {
        npcId: c?.coparamNpcId ?? "", name: c?.coparamNpcId ? (c.relations.find((r) => r.npcId === c.coparamNpcId)?.name ?? npcById(c.coparamNpcId)?.name ?? "") : "",
        cultPct: c?.coparamNpcId ? coparamCultPctFor(c.relations.find((r) => r.npcId === c.coparamNpcId)?.bond ?? 0) : 0,
        cooldownLeft: c ? Math.max(0, (c.coparamCooldownUntilMonth ?? 0) - c.totalMonths) : 0, maxPct: SOCIAL_LEGACY.coparam.maxPct,
      },
      legacyCultPct: c ? socialLegacyCultivatePctOf(c) : 0,
    },
    socialDynamics: {
      appearances: (state.legacyAppearances ?? []).map((a) => ({ kind: a.kind, npcId: a.npcId, name: a.name, lifeNo: a.lifeNo, stones: a.stones, metThisLife: a.kind === "npc" ? !!c?.relations.some((r) => r.npcId === a.npcId) : false })),
      standing: (() => {
        const power = c ? powerScoreFor(c) : 0;
        const tier = standingTierFor(power);
        return {
          power, friendDelta: tier.friendDelta, enemyDelta: tier.enemyDelta,
          appliedFriend: c?.standingFriendApplied ?? 0, appliedEnemy: c?.standingEnemyApplied ?? 0,
          pending: !!c && (tier.friendDelta !== (c.standingFriendApplied ?? 0) || tier.enemyDelta !== (c.standingEnemyApplied ?? 0)),
        };
      })(),
      factions: SOCIAL_DYNAMICS.factions.list.map((f) => {
        const memberRels = f.npcIds.map((id) => c?.relations.find((r) => r.npcId === id)).filter((r) => !!r);
        return {
          id: f.id, name: f.name, memberNames: f.npcIds.map((id) => npcById(id)?.name ?? id),
          metCount: memberRels.length,
          avgBond: memberRels.length > 0 ? Math.floor(memberRels.reduce((s, r) => s + r!.bond, 0) / memberRels.length) : 0,
          gateAvgBond: SOCIAL_DYNAMICS.factions.allyGateAvgBond,
          allied: (c?.factionAllies ?? []).includes(f.id), opposedAllied: (c?.factionAllies ?? []).includes(f.opposedId),
          aidStones: f.aidStones, aidCult: f.aidCult,
          aidCooldownLeft: c ? Math.max(0, SOCIAL_DYNAMICS.factions.aidCooldownMonths - (c.totalMonths - (c.factionAidMonths?.[f.id] ?? -100000))) : 0,
        };
      }),
      reunionScore: c?.reunionScore ?? 0, reunionPointsPerStep: SOCIAL_DYNAMICS.reunion.pointsPerGradeStep,
      masterLegacy: state.masterLegacy ? { npcId: state.masterLegacy.npcId, name: state.masterLegacy.name, lives: state.masterLegacy.lives, lastBond: state.masterLegacy.lastBond, metThisLife: !!c?.relations.some((r) => r.npcId === state.masterLegacy!.npcId) } : null,
      masterSlideGateBond: SOCIAL_DYNAMICS.master.slidePartnerGateBond,
      secluded: SOCIAL_DYNAMICS.secluded.list.map((s) => ({
        npcId: s.npcId, name: npcById(s.npcId)?.name ?? s.npcId,
        unlocked: c ? secludedUnlocked(state, c, s.npcId) : false,
        met: !!c?.relations.some((r) => r.npcId === s.npcId),
        shardGate: s.shardGate, shards: state.mainline.shards,
        tokenName: artifactById(s.tokenArtifactId)?.name ?? s.tokenArtifactId,
        hasToken: !!c && c.artifactId === s.tokenArtifactId,
      })),
    },
    socialCircle: {
      fame: c?.circleFame ?? 0,
      feedKey: c?.circleFeedKey ?? "",
      feedCurrent: !!c && (c.circleFeedKey ?? "") === `${c.lifeNo}:${Math.floor(c.totalMonths / SOCIAL_CIRCLE.circle.refreshMonths)}` && (c.circleFeed ?? []).length > 0,
      feed: (c?.circleFeed ?? []).map((p) => {
        const t = p.kind === "task" ? circleTaskById(p.taskId) : undefined;
        return {
          id: p.id, npcId: p.npcId, posterName: npcById(p.npcId)?.name ?? p.npcId, kind: p.kind, text: p.text, itemName: p.itemName, acted: p.acted,
          taskName: t?.name ?? "", taskNeedText: t ? `${t.needName} ×${t.needCount}` : "", taskRewardText: t ? `灵石 ${t.rewardStones}${t.rewardCult > 0 ? ` · 修为 ${t.rewardCult}` : ""}` : "", taskMinFame: t?.minFame ?? 0,
        };
      }),
      task: (() => {
        if (!c?.circleTask) return null;
        const t = circleTaskById(c.circleTask.taskId);
        if (!t) return null;
        const owned = t.needKind === "herb" ? (c.herbs[t.needId] ?? 0) : t.needKind === "ore" ? (c.ores[t.needId] ?? 0) : c.stones;
        return {
          taskId: t.id, name: t.name, needText: `${t.needName} ×${t.needCount}`, owned, needCount: t.needCount,
          canDeliver: owned >= t.needCount, monthsLeft: Math.max(0, c.circleTask.deadlineMonth - c.totalMonths),
          rewardText: `灵石 ${t.rewardStones}${t.rewardCult > 0 ? ` · 修为 ${t.rewardCult}` : ""}`,
        };
      })(),
      tames: SOCIAL_CIRCLE.tame.beasts.map((b) => {
        const t = c?.tames?.find((x) => x.beastId === b.id);
        const tm = SOCIAL_CIRCLE.tame;
        return {
          beastId: b.id, name: b.name, form: b.form,
          stage: t?.stage ?? 0, stageName: tm.stageNames[t?.stage ?? 0] ?? "", bond: t?.bond ?? 0,
          feeds: t?.feeds ?? 0, journeys: t?.journeys ?? 0, gifts: t?.gifts ?? 0,
          feedNeed: tm.feedStageNeed, journeyNeed: tm.journeyStageNeed, giftNeed: tm.giftStageNeed,
          stage1BondGate: tm.stage1BondGate, stage2BondGate: tm.stage2BondGate, stage3BondGate: tm.stage3BondGate,
          feedHerbName: tm.feedHerbName, feedHerbOwned: c ? (c.herbs[tm.feedHerbId] ?? 0) : 0,
          giftCostStones: tm.giftCostStones,
          togetherCooldownLeft: t && t.lastTogetherMonth >= 0 ? Math.max(0, tm.togetherCooldownMonths - (c!.totalMonths - t.lastTogetherMonth)) : 0,
          wish1: b.wish1, wish2: b.wish2, wish3: b.wish3,
        };
      }),
      sacrificedForName: c?.sacrificedFor ? (npcById(c.sacrificedFor)?.name ?? c.sacrificedFor) : "",
      dualAwakenMaxBond: SOCIAL_CIRCLE.dual.awakenMaxBond, dualResolveGate: SOCIAL_CIRCLE.dual.resolveGate,
      sacrificeLifespanYears: SOCIAL_CIRCLE.sacrifice.lifespanCostYears, sacrificeCultPct: SOCIAL_CIRCLE.sacrifice.cultCostPct, sacrificePartnerMinBond: SOCIAL_CIRCLE.sacrifice.partnerMinBond,
    },
    economyAssets: (() => {
      const ea = ECONOMY_ASSETS;
      const farmLvl = c?.farmLevel ?? 0;
      const farmNext = farmLevelDef(farmLvl + 1);
      const shopLvl = c?.shopLevel ?? 0;
      const shopDef = shopLevelDef(shopLvl);
      const shopNext = shopLevelDef(shopLvl + 1);
      const stock = c?.shopStock ?? { herbs: {}, pills: { heal: 0, cult: 0, brk: 0 } };
      const stockRows: { kind: string; id: string; name: string; count: number; unitPrice: number; held: number }[] = [];
      for (const h of HERB_GARDEN.herbs) {
        stockRows.push({
          kind: "herb", id: h.id, name: h.name, count: stock.herbs[h.id] ?? 0,
          unitPrice: shopDef ? Math.max(1, Math.round(h.sellBase * shopDef.pricePct / 100)) : 0,
          held: c ? (c.herbs[h.id] ?? 0) : 0,
        });
      }
      for (const pk of ["heal", "cult", "brk"] as const) {
        stockRows.push({
          kind: "pill", id: pk, name: SHOP[pk].name, count: stock.pills[pk] ?? 0,
          unitPrice: shopDef ? Math.max(1, Math.round(SHOP[pk].base * shopDef.pricePct / 100)) : 0,
          held: c ? c.pills[pk] : 0,
        });
      }
      const gatherLoc = c ? ea.gather.locationIds.includes(c.locationId) : false;
      const decayPct = (key: string) => {
        const n = c?.gatherCounts?.[key] ?? 0;
        return Math.max(ea.gather.decayFloorPct, 100 - ea.gather.decayStepPct * n);
      };
      return {
        farm: {
          level: farmLvl, nextCost: farmNext?.cost ?? 0,
          yieldPct: farmLevelDef(farmLvl)?.yieldPct ?? 0,
          extraPlots: farmLevelDef(farmLvl)?.extraPlots ?? 0,
          multPct: c ? chainMultPctOf(c, "farm") : 100,
          highTier: ea.farm.highTier, highTierFarmLevel: ea.farm.highTierFarmLevel,
        },
        fish: {
          pondCount: c?.fishPond?.count ?? 0,
          pondMonthsLeft: c?.fishPond ? Math.max(0, c.fishPond.readyMonth - c.totalMonths) : 0,
          fryCost: ea.fish.fryCost, fryCount: ea.fish.fryCount, cycleMonths: ea.fish.cycleMonths,
          sellPerFish: ea.fish.sellPerFish, spiritFish: c?.spiritFish ?? 0,
          multPct: c ? chainMultPctOf(c, "fish") : 100,
          atFalls: c ? c.locationId === "falls" : false,
        },
        shop: {
          level: shopLvl, nextCost: shopNext?.cost ?? 0,
          capacity: shopDef?.capacity ?? 0, upkeep: shopDef?.upkeep ?? 0, pricePct: shopDef?.pricePct ?? 0,
          multPct: c ? chainMultPctOf(c, "shop") : 100,
          atMarket: c ? c.locationId === "market" : false,
          stock: stockRows,
          stockUnits: stockRows.reduce((s, r) => s + r.count, 0),
        },
        mine: {
          active: !!c?.mineVein, depletion: c?.mineVein?.depletion ?? 0,
          buyCost: ea.mine.buyCost,
          monthlyText: `每月灵石 ${ea.mine.monthlyStonesMin}–${ea.mine.monthlyStonesMax}、${ea.mine.oreChancePct}% 出一块矿石、枯竭 +${ea.mine.depletionPerMonth}%/月`,
          multPct: c ? chainMultPctOf(c, "mine") : 100,
          atWilds: c ? c.locationId === "wilds" : false,
        },
        rotation: ea.rotation.chains.map((ch) => ({
          chain: ch.id, name: ch.name, streak: c?.chainStreaks?.[ch.id] ?? 0,
          multPct: c ? chainMultPctOf(c, ch.id) : 100,
        })),
        crafting: {
          recipes: ea.crafting.recipes.map((r) => {
            const inputHeld = !c ? 0 : r.inputKind === "herb" ? (c.herbs[r.inputId] ?? 0) : (c.spiritFish ?? 0);
            return {
              id: r.id, name: r.name, desc: r.desc,
              inputText: `${r.inputName} ×${r.inputCount}${r.costStones > 0 ? ` + 灵石 ${r.costStones}` : ""}`,
              canMake: !!c && inputHeld >= r.inputCount && c.stones >= r.costStones,
              blockText: !c ? "" : inputHeld < r.inputCount ? `${r.inputName}不足（${inputHeld}/${r.inputCount}）` : c.stones < r.costStones ? `灵石不足（${c.stones}/${r.costStones}）` : "",
              sellPrice: r.sellPrice, held: c?.processedGoods?.[r.id] ?? 0, inputHeld,
            };
          }),
        },
        gather: {
          atGatherLoc: gatherLoc,
          locName: c ? (locById(c.locationId)?.name ?? c.locationId) : "",
          minePct: c && gatherLoc ? decayPct(`${c.locationId}:mine`) : 100,
          herbPct: c && gatherLoc ? decayPct(`${c.locationId}:herb`) : 100,
          locationNames: ea.gather.locationIds.map((id) => locById(id)?.name ?? id).join("、"),
        },
      };
    })(),
    caveRealm: (() => {
      const cr = CAVE_REALM;
      const veinLvl = c?.caveVeinLevel ?? 0;
      const spaceLvl = c?.caveSpaceLevel ?? 0;
      const veinDef = caveVeinTierDef(veinLvl);
      const veinNext = caveVeinTierDef(veinLvl + 1);
      const capTier = caveVeinCapTier(spaceLvl);
      const spaceDef = caveSpaceLevelDef(spaceLvl);
      const spaceNext = caveSpaceLevelDef(spaceLvl + 1);
      const oreName = (id: string) => caveConvertItems().find((i) => i.id === id)?.name ?? id;
      const ratePct = 100 + veinLvl * cr.convert.veinRateBonusPctPerLevel;
      const conv = c?.caveConvert ?? null;
      const produceActive = !!c && ((c.caveLevel ?? 0) >= 1 || veinLvl >= 1);
      const produceAnchor = c?.caveProduceAnchorMonth;
      const produceMonthsLeft = produceActive && typeof produceAnchor === "number"
        ? Math.max(0, cr.produce.cycleMonths - (c.totalMonths - produceAnchor) % cr.produce.cycleMonths)
        : cr.produce.cycleMonths;
      const offlineActive = produceActive;
      const offlineRate = cr.offline.cultPerHourBase + cr.offline.cultPerHourPerVeinLevel * veinLvl;
      const offlineCap = cr.offline.capHoursBase + spaceLvl * cr.space.offlineCapBonusHoursPerLevel;
      return {
        atCave: c ? c.locationId === "cave" : false,
        vein: {
          level: veinLvl, name: veinDef?.name ?? "未引灵脉", cultPct: veinDef?.cultPct ?? 0,
          capTier, nextName: veinNext?.name ?? "", nextCost: veinNext?.costStones ?? 0,
          nextOreText: veinNext ? `${oreName(veinNext.oreId)} ×${veinNext.oreCount}` : "",
          nextOreHeld: veinNext && c ? oreCountFor(c, veinNext.oreId) : 0,
          nextOreCount: veinNext?.oreCount ?? 0,
          capBlocked: !!veinNext && veinLvl + 1 > capTier,
          maxed: !veinNext,
        },
        space: {
          level: spaceLvl, name: spaceDef?.name ?? "未开辟",
          nextName: spaceNext?.name ?? "", nextCost: spaceNext?.costStones ?? 0,
          nextOreText: spaceNext ? `${oreName(spaceNext.oreId)} ×${spaceNext.oreCount}` : "",
          nextOreHeld: spaceNext && c ? oreCountFor(c, spaceNext.oreId) : 0,
          nextOreCount: spaceNext?.oreCount ?? 0,
          maxed: !spaceNext,
          yieldBonusPct: spaceLvl * cr.space.yieldBonusPctPerLevel,
        },
        convert: {
          active: !!conv, itemText: conv?.itemText ?? "", toKind: conv?.toKind ?? "",
          amount: conv?.amount ?? 0,
          monthsLeft: conv && c ? Math.max(0, conv.readyMonth - c.totalMonths) : 0,
          cycleMonths: cr.convert.cycleMonths, ratePct, maxItems: cr.convert.maxItems,
          items: caveConvertItems().map((i) => ({
            id: i.id, name: i.name, kind: i.kind, held: c ? oreCountFor(c, i.id) : 0,
            stonesPer: Math.floor(i.stonesValue * ratePct / 100),
            cultPer: Math.floor(i.cultValue * ratePct / 100),
          })),
        },
        produce: {
          active: produceActive, cycleMonths: cr.produce.cycleMonths, monthsLeft: produceMonthsLeft,
          text: `每 ${cr.produce.cycleMonths} 个月产矿石 ×${Math.max(cr.produce.oreCount, Math.floor(cr.produce.oreCount * (1 + spaceLvl * cr.space.yieldBonusPctPerLevel / 100)))} 与灵草 ×${Math.max(cr.produce.herbCount, Math.floor(cr.produce.herbCount * (1 + spaceLvl * cr.space.yieldBonusPctPerLevel / 100)))}（须聚灵阵已升或已引灵脉）`,
          arrayGrowthPct: (c?.caveLevel ?? 0) * cr.arrayGrowth.techGrowthPctPerCaveLevel,
        },
        offline: {
          active: offlineActive, ratePerHour: offlineRate, capHours: offlineCap,
          text: offlineActive ? `离线期间洞府按 ${offlineRate} 点/小时攒修为，单次封顶 ${offlineCap} 小时，下次打开时一次结算（只补修为）` : "聚灵阵未升、灵脉未引——洞府还攒不住离线灵气",
        },
      };
    })(),
    tradeBank: (() => {
      const tb = TRADE_BANK;
      const period = c ? auctionPeriodFor(c.totalMonths) : 0;
      const lot = c ? auctionLotForPeriod(c.lifeNo, period) : null;
      const myBid = c?.auctionBid && c.auctionBid.period === period ? c.auctionBid : null;
      const fixed = c?.bankFixed ?? null;
      const fixedElapsed = fixed && c ? c.totalMonths - fixed.startMonth : 0;
      const gambleGame = tb.gamble.games[(c?.totalMonths ?? 0) % tb.gamble.games.length]!;
      const itemName = (kind: string, id: string) => tradeTradableItems().find((i) => i.itemKind === kind && i.itemId === id)?.name ?? id;
      return {
        atMarket: c ? c.locationId === "market" : false,
        items: tradeTradableItems().map((i) => ({ itemKind: i.itemKind, itemId: i.itemId, name: i.name, held: c ? tradeHeldCount(c, i.itemKind, i.itemId) : 0, refValue: i.refValue })),
        listings: (c?.tradeListings ?? []).map((l) => ({
          id: l.id, kind: l.kind, name: l.name, price: l.price,
          refValue: tradeTradableItems().find((i) => i.itemKind === l.itemKind && i.itemId === l.itemId)?.refValue ?? 0,
          monthsLeft: l.kind === "hall" && c ? Math.max(0, tb.hall.shelfMonths - (c.totalMonths - l.listedMonth)) : 0,
        })),
        hall: { count: (c?.tradeListings ?? []).filter((l) => l.kind === "hall").length, max: tb.hall.maxListings, feePct: tb.hall.feePct, shelfMonths: tb.hall.shelfMonths },
        auction: {
          itemText: lot ? `${lot.name} ×${lot.count}` : "",
          startPrice: lot?.startPrice ?? 0,
          monthsLeft: c ? tb.auction.periodMonths - (c.totalMonths % tb.auction.periodMonths) : tb.auction.periodMonths,
          myBid: myBid?.amount ?? 0, myFrozen: myBid?.frozen ?? 0, feePct: tb.auction.feePct,
        },
        bank: {
          demand: c?.bankDemand ?? 0, demandPct: tb.bank.demandAnnualPct,
          fixedAmount: fixed?.amount ?? 0, fixedYears: fixed?.termYears ?? 0,
          fixedMonthsLeft: fixed ? Math.max(0, fixed.termYears * 12 - fixedElapsed) : 0,
          fixedMatureGain: fixed ? fixed.amount + Math.floor(fixed.amount * tb.bank.fixedAnnualPct / 100 * fixed.termYears) : 0,
          fixedPct: tb.bank.fixedAnnualPct,
          transferCap: tb.bank.transferCap, transferFeePct: tb.bank.transferFeePct,
          npcs: (c?.relations ?? []).map((r) => ({ npcId: r.npcId, name: r.name, bond: r.bond })),
          hasSect: !!c?.sectRankId, familyRep: c?.familyRep ?? 0,
        },
        gamble: {
          gameName: gambleGame.name, winPct: gambleGame.winPct, payoutPct: gambleGame.payoutPct,
          minBet: tb.gamble.minBet, maxBet: tb.gamble.maxBet,
          monthBet: c && c.gambleMonthIdx === c.totalMonths ? (c.gambleMonthBet ?? 0) : 0, monthCap: tb.gamble.monthCap,
        },
        gstone: {
          stones: tb.gstone.stones.map((s) => ({ id: s.id, name: s.name, price: s.price })),
          identifyBonus: c ? Math.min(tb.gstone.identifyBonusCap, Math.floor(c.sense) * tb.gstone.identifyBonusPerSense) : 0,
          commonDc: tb.gstone.commonDc, rareDc: tb.gstone.rareDc,
        },
        haggle: {
          angryMonthsLeft: c ? Math.max(0, (c.merchantAngryUntilMonth ?? 0) - c.totalMonths) : 0,
          dc: tb.haggle.dc,
          bonus: c ? Math.min(tb.haggle.bonusCap, Math.floor(c.sense) * tb.haggle.bonusPerSense) : 0,
          successPct: tb.haggle.successPct, failPct: tb.haggle.failPct,
        },
        barter: tb.barter.parties.map((p) => ({
          id: p.id, name: p.name, locName: locById(p.locationId)?.name ?? p.locationId,
          atLoc: c ? c.locationId === p.locationId : false,
          trades: c?.barterCounts?.[p.id] ?? 0,
          canTrade: !!c && (c.barterMonthBy?.[p.id] ?? -1) !== c.totalMonths,
          offers: p.offers.map((o, idx) => ({
            idx,
            giveText: `${itemName(o.giveKind, o.giveId)} ×${o.giveCount}`,
            getText: o.getKind === "cult" ? `修为 ${o.getCount}` : `${itemName(o.getKind, o.getId)} ×${o.getCount}`,
            canAfford: !!c && tradeHeldCount(c, o.giveKind, o.giveId) >= o.giveCount,
          })),
        })),
      };
    })(),
    marketHall: (() => {
      const mh = MARKET_HALL;
      const lvl = c?.hallLevel ?? 0;
      const prestige = c?.sectEvents?.sectPrestige ?? 0;
      const def = hallLevelDef(lvl);
      const rate = c ? exchangeRatePctFor(c.locationId) : mh.exchange.defaultRatePct;
      return {
        atMarket: c ? c.locationId === "market" : false,
        hasSect: !!c?.sectRankId,
        prestige: Math.floor(prestige),
        hall: {
          level: lvl, maxLevel: mh.hall.levels.length,
          nextCost: hallLevelDef(lvl + 1)?.cost ?? 0,
          stalls: hallStallsFor(lvl, prestige),
          rentPerMonth: def ? hallStallsFor(lvl, prestige) * def.rentPerStall : 0,
        },
        exchange: {
          ratePct: rate,
          packs: mh.exchange.packs.map((p) => ({
            id: p.id, name: p.name,
            desc: p.kind === "stonesToHp" ? `${p.costStones} 灵石 → 气血 +${Math.floor(p.hpGain * rate / 100)}`
              : p.kind === "hpToStones" ? `气血 −${p.hpCost} → 灵石 +${Math.floor(p.stonesGain * rate / 100)}`
              : `${p.costStones} 灵石 → 修为 +${Math.floor(p.cultGain * rate / 100)}`,
          })),
        },
        recipes: mh.recipes.items.map((i) => ({
          id: i.id, name: i.name, contribCost: i.contribCost,
          effectText: i.craftKind ? `${i.craftKind === "alchemy" ? "炼丹" : "炼器"}熟练 +${i.profGain}（现 ${c ? craftProficiencyOf(c, i.craftKind) : 0}）` : "发回春丹 ×1 入丹药囊",
        })),
        diplomacy: {
          influenceStones: mh.diplomacy.influenceStonesPerStep, influenceGain: mh.diplomacy.influenceGainPerStep,
          intelCost: mh.diplomacy.intelCost, supportStones: mh.diplomacy.supportStonesPerStep, supportContrib: mh.diplomacy.supportContribPerStep,
          intel: c?.tavernIntel ?? 0,
        },
        budget: { monthlyCap: mh.budget.monthlyCap, alloc: c?.budgetAlloc ?? null },
        capital: { fund: state.capitalFund ?? 0, target: mh.capital.target, legacyReward: mh.capital.legacyReward },
        fee: mh.fee.reincarnationFee,
      };
    })(),
    subCurrencies: (() => {
      const sc = SUB_CURRENCIES;
      const luckBal = c?.luckChi ?? 0;
      const fameBal = c?.fame ?? 0;
      const incense = c?.incense ?? 0;
      const godRank = c?.godRank ?? 0;
      const godTier = godTierDef(godRank);
      const godNext = godTierDef(godRank + 1);
      const tribUsed = c && (c.tributeMonthIdx ?? -1) === c.totalMonths ? (c.tributeMonthCount ?? 0) : 0;
      const litSet = new Set(c?.achievementsLit ?? []);
      return {
        luck: {
          balance: luckBal,
          tributeStonesPerLuck: sc.luck.tributeStonesPerLuck,
          tributeMonthLeft: Math.max(0, sc.luck.tributeMonthlyLuckCap - tribUsed),
          exchange: sc.luck.exchange.map((i) => ({ id: i.id, name: i.name, cost: i.cost, text: i.text, affordable: luckBal >= i.cost })),
        },
        god: {
          rank: godRank,
          rankName: godTier?.name ?? "未受封",
          incense,
          atTemple: c ? c.locationId === sc.god.locationId : false,
          stipendStones: godTier?.stipendStones ?? 0,
          incensePerMonth: godTier ? godTier.incensePerMonth + Math.min(sc.god.discipleIncenseCap, (c?.disciples ?? []).length * sc.god.discipleIncensePer) : 0,
          next: godNext ? {
            name: godNext.name,
            realmOk: c ? c.realmIdx >= godNext.minRealmIdx : false,
            karmaOk: c ? c.karma >= godNext.minKarma : false,
            minKarma: godNext.minKarma,
          } : null,
          exchange: sc.god.exchange.map((i) => ({ id: i.id, name: i.name, cost: i.cost, text: i.text, affordable: incense >= i.cost })),
        },
        fame: {
          balance: fameBal,
          monthGain: c && (c.fameMonthIdx ?? -1) === c.totalMonths ? (c.fameMonthGain ?? 0) : 0,
          monthlyCap: sc.fame.monthlyCap,
          exchange: sc.fame.exchange.map((i) => ({ id: i.id, name: i.name, cost: i.cost, text: i.text, affordable: fameBal >= i.cost })),
        },
        fallOpen: { active: !!c?.fallOpen, fromRealmName: c?.fallOpen?.fromRealmName ?? "", wageMult: sc.fallOpen.wageMult },
        achievements: {
          points: state.achievementPoints ?? 0,
          exchangeRate: sc.achievements.exchangeRate,
          litCount: litSet.size,
          total: sc.achievements.list.length,
          list: sc.achievements.list.map((a) => ({
            id: a.id, name: a.name, desc: a.desc, points: a.points, lit: litSet.has(a.id),
            progressText: c ? (a.metric === "karmaNeg" ? `现 ${achievementMetricValue(state, c, a)}（须 ≤ ${a.min}）` : `现 ${Math.floor(achievementMetricValue(state, c, a))} / ${a.min}`) : "",
          })),
        },
      };
    })(),
    // 第 46 批斗法构筑整形：丹田/站位/套装/卡池/经脉/助战/
    // 通天塔全按 combat-build.json 与服务端结算同源现算（助
    // 战候选的概率与加成与 assistInvite 的档位口径一致）。
    combatBuild: (() => {
      const cb = COMBAT_BUILD;
      const inDan = c ? dantianTechsOf(c) : [];
      const natural = c ? (playerSchoolOf(c) ?? "") : "";
      const learnedTechs = TECHNIQUES.filter((t) => c && (c.techniqueId === t.id || (c.techProgress != null && t.id in c.techProgress)));
      const assistTierFor = (bond: number) => {
        let t: { minBond: number; chancePct: number; powerPct: number } | undefined;
        for (const x of cb.assist.tiers) if (bond >= x.minBond) t = x;
        return t;
      };
      return {
        dantian: {
          capacity: c ? dantianCapacityOf(c) : 0,
          used: c ? dantianUsedGridsOf(c) : 0,
          school: natural,
          techs: learnedTechs.map((t) => ({ id: t.id, name: t.name, school: techSchoolOf(t.id), grids: techGridsOf(t.id), inDantian: inDan.includes(t.id), isMain: c?.techniqueId === t.id })),
        },
        stance: {
          current: c?.stanceSchool ? c.stanceSchool : natural,
          natural,
          switched: !!c?.stanceSwitchPending,
          counterBonus: cb.schools.counterBonus,
          counteredPenalty: cb.schools.counteredPenalty,
          beatsText: "剑克法、法克体、体克剑",
        },
        sets: cb.sets.map((s) => {
          const active = c ? activeSetsOf(c).find((a) => a.setId === s.id) : undefined;
          const techs = new Set(inDan);
          if (c?.techniqueId) techs.add(c.techniqueId);
          const count = s.techIds.filter((id) => techs.has(id)).length + (c && s.artifactIds.includes(c.artifactId) ? 1 : 0);
          const pieces = [
            ...s.techIds.map((id) => `${techById(id)?.name ?? id}${techs.has(id) ? "✓" : ""}`),
            ...s.artifactIds.map((id) => `${artifactById(id)?.name ?? id}${c && c.artifactId === id ? "✓" : ""}`),
          ].join("、");
          return { id: s.id, name: s.name, count, total: s.techIds.length + s.artifactIds.length, bonus: active?.bonus ?? 0, comboName: s.comboName, comboActive: (active?.comboRewardPct ?? 0) > 0, piecesText: pieces };
        }),
        cards: cb.cards.map((cd) => ({
          id: cd.id, name: cd.name, desc: cd.desc, unlockRealmIdx: cd.unlockRealmIdx,
          unlocked: c ? c.realmIdx >= cd.unlockRealmIdx : false,
          active: c?.activeCardId === cd.id,
        })),
        meridian: {
          activeId: c?.meridianId ?? "",
          injuryMonthsLeft: c ? Math.max(0, (c.innerInjuryUntil ?? 0) - c.totalMonths) : 0,
          injuryPenalty: cb.meridianRisk.injuryPenalty,
          healPills: c?.pills?.heal ?? 0,
          list: cb.meridians.map((m) => ({ id: m.id, name: m.name, reqRealmIdx: m.reqRealmIdx, bonus: m.bonus, overRealm: c ? m.reqRealmIdx > c.realmIdx : false, active: c?.meridianId === m.id })),
        },
        assist: {
          pending: c?.pendingAssist ? { name: c.pendingAssist.name, bonus: c.pendingAssist.bonus, comboName: c.pendingAssist.comboName ?? "" } : null,
          candidates: (c?.relations ?? []).filter((r) => r.kind !== "enemy").map((r) => {
            const t = assistTierFor(r.bond);
            const realm = npcById(r.npcId)?.realm ?? 0;
            const bonus = t ? Math.min(cb.assist.bonusCap, Math.floor((cb.assist.powerBase + realm * cb.assist.powerPerRealm) * t.powerPct / 100)) : 0;
            const combo = cb.combos.find((co) => co.npcIds.includes(r.npcId) && co.npcIds.some((id) => id !== r.npcId && (c?.relations ?? []).some((x) => x.npcId === id && x.bond >= co.minBond)));
            return { npcId: r.npcId, name: r.name, bond: r.bond, chancePct: t?.chancePct ?? 0, bonus, cooldownMonthsLeft: Math.max(0, (r.inviteAssistUntil ?? 0) - (c?.totalMonths ?? 0)), comboName: combo?.name ?? "" };
          }),
        },
        tower: (() => {
          const floor = (c?.towerFloor ?? 0) + 1;
          const def = combatTowerFloorDef(floor);
          return { floor: c?.towerFloor ?? 0, nextName: def.name, nextTier: def.tier, nextStones: def.stones, nextCult: def.cult };
        })(),
        // 第 67 批回合制斗法整形（U-329/U-341/U-616）：
        // 五行表与回合结构照 turn-combat.json 下发；战术预
        // 览（出手五行/固定加成）与引擎 turnTacticProfile
        // 同源现算；最近战报即角色 lastBattle 原样下发。
        turns: (() => {
          const T = TURN_COMBAT;
          const cur = c ? fightTacticOf(c) : T.tactics[0]!;
          const lb = c?.lastBattle ?? null;
          return {
            roundsToWin: T.rounds.roundsToWin, maxRounds: T.rounds.maxRounds, mpCostPerRound: T.rounds.mpCostPerRound,
            counterBonus: T.relation.counterBonus, counteredPenalty: T.relation.counteredPenalty,
            feedBonus: T.relation.feedBonus, drainedPenalty: T.relation.drainedPenalty,
            elements: T.elements.map((e) => ({ name: e.name, beats: e.beats, generates: e.generates })),
            tacticId: cur.id,
            tactics: T.tactics.map((t) => {
              const p = c ? turnTacticProfile(state, c, t) : null;
              return {
                id: t.id, name: t.name, desc: t.desc, active: cur.id === t.id,
                elementText: !p ? "" : t.elementMode === "rotate" ? `自${p.baseElement}起按相生序轮转` : `${p.baseElement}行`,
                flatText: p && p.flatBonus !== 0 ? `判定 +${p.flatBonus}` : "无固定加成",
                adjustText: t.adjust ? "可段间调战术" : "不作段间调整",
              };
            }),
            lastBattle: lb ? {
              enemyName: lb.enemyName, tacticName: lb.tacticName, success: lb.success,
              playerWins: lb.playerWins, enemyWins: lb.enemyWins, turnaroundUsed: lb.turnaroundUsed,
              playerPoolLeft: lb.playerPoolLeft, enemyPoolLeft: lb.enemyPoolLeft, mpSpent: lb.mpSpent, summary: lb.summary,
              rounds: lb.rounds.map((r) => ({
                round: r.round, playerElement: r.playerElement, enemyElement: r.enemyElement, relationText: r.relationText,
                modifier: r.modifier, dice: r.dice, total: r.total, dc: r.dc, win: r.win, damage: r.damage,
                playerPool: r.playerPool, enemyPool: r.enemyPool, note: r.note,
              })),
            } : null,
          };
        })(),
      };
    })(),
    // 第 47 批斗法进阶整形：法宝词条（U-344）/ Boss 分层
    // （U-343）/ 双流派配招（U-345）/ 六属性配点（U-346）/
    // 流派卡组（U-348）/ 出战搭配（U-350）/ 器灵器魂
    // （U-351）全按 combat-build.json 与服务端结算同源现算。
    combatAdvance: (() => {
      const cb = COMBAT_BUILD;
      const tags = c ? artifactTagsOf(c.artifactId) : [];
      const dualSelected = c?.dualSkillIds ?? [];
      const sixAlloc = c?.sixAlloc ?? {};
      const sixEffects = c ? sixAttrEffectsOf(c) : { bonus: 0, dmgReducePct: 0, winStonesPct: 0, winCultPct: 0 };
      const link = c ? loadoutLinkOf(c.artifactId, c.loadoutRuneId ?? "", c.loadoutShenId ?? "") : undefined;
      const soulLevel = c && c.artifactId && c.spiritArtifactId === c.artifactId ? (c.artifactSoulLevel ?? 0) : 0;
      const temperOreName = FORGE.tiers.find((t) => t.id === cb.spirit.temperOreId)?.name ?? cb.spirit.temperOreId;
      return {
        artifactTags: {
          artifactName: c?.artifactName ?? "",
          tagsText: tags.map((t) => `${t.name}（${t.school}派）`).join("、"),
          school: c ? (artifactTagSchoolOf(c.artifactId) ?? "") : "",
        },
        bosses: cb.bosses.tiers.map((t) => ({
          id: t.id, name: t.name, desc: t.desc, reqRealmIdx: t.reqRealmIdx,
          unlocked: c ? c.realmIdx >= t.reqRealmIdx : false,
          cooldownMonthsLeft: c ? Math.max(0, (c.bossReadyAt?.[t.id] ?? 0) - c.totalMonths) : 0,
          needsAssist: t.needsAssist, hasAssist: !!c?.pendingAssist,
          rewardStones: t.rewardStones, rewardCult: t.rewardCult,
        })),
        dual: {
          slots: c ? dualSkillSlotsOf(c.realmIdx) : 0,
          selected: dualSelected,
          synergyBonus: cb.dualSkills.synergyBonus,
          synergyActive: dualSelected.some((id) => cb.dualSkills.skills.find((s) => s.id === id)?.school === "剑") && dualSelected.some((id) => cb.dualSkills.skills.find((s) => s.id === id)?.school === "道"),
          skills: cb.dualSkills.skills.map((s) => ({ id: s.id, name: s.name, school: s.school, bonus: s.bonus, desc: s.desc, selected: dualSelected.includes(s.id) })),
        },
        six: {
          points: c ? sixAttrPointsOf(c.realmIdx) : 0,
          allocated: cb.sixAttrs.attrs.reduce((sum, a) => sum + Math.max(0, sixAlloc[a.id] ?? 0), 0),
          attrs: cb.sixAttrs.attrs.map((a) => ({ id: a.id, name: a.name, desc: a.desc, value: Math.max(0, sixAlloc[a.id] ?? 0) })),
          effects: sixEffects,
        },
        deck: {
          mainId: c?.deckMain ?? "", auxId: c?.deckAux ?? "",
          drawCount: cb.decks.drawCount, totalCards: cb.decks.mainCards + cb.decks.auxCards, auxCards: cb.decks.auxCards,
          mains: cb.decks.mainSchools.map((m) => ({ id: m.id, name: m.name, beats: m.beats, losesTo: m.losesTo, cardsText: m.cards.map((cd) => `${cd.name}+${cd.bonus}`).join("、"), active: c?.deckMain === m.id })),
          auxes: cb.decks.auxSchools.map((a) => ({ id: a.id, name: a.name, desc: a.desc, active: c?.deckAux === a.id })),
        },
        loadout: {
          artifactName: c?.artifactName ?? "", runeId: c?.loadoutRuneId ?? "", shenId: c?.loadoutShenId ?? "",
          switched: !!c?.loadoutSwitchPending, linkName: link?.name ?? "", linkDesc: link?.desc ?? "",
          runes: cb.loadout.runes.map((r) => ({ id: r.id, name: r.name, desc: r.desc, active: c?.loadoutRuneId === r.id })),
          shentongs: cb.loadout.shentongs.map((s) => ({ id: s.id, name: s.name, desc: s.desc, active: c?.loadoutShenId === s.id })),
        },
        spirit: {
          artifactName: c?.artifactName ?? "",
          bound: !!c?.artifactId && c.spiritArtifactId === c.artifactId,
          awakened: !!c?.artifactId && c.spiritArtifactId === c.artifactId && !!c.artifactSpirit,
          soulLevel, soulMaxLevel: cb.spirit.soulMaxLevel, soulBonus: soulLevel * cb.spirit.soulPerLevel,
          awakenCost: cb.spirit.awakenCostStones, awakenDc: cb.spirit.awakenDc,
          triggerChancePct: cb.spirit.triggerChancePct, triggerBonus: cb.spirit.triggerBonus,
          temperOreName, temperOreNeed: cb.spirit.temperOrePerLevel * (soulLevel + 1),
          temperOreOwned: c ? (c.ores?.[cb.spirit.temperOreId] ?? 0) : 0,
          temperStoneCost: cb.spirit.temperStonesPerLevel * (soulLevel + 1),
        },
      };
    })(),
    // 第 48 批斗法宿命整形：宿敌（U-365）/ 宿命之战
    // （U-352）/ 连锁词条（U-354）/ 词条拼装（U-356）/
    // 以命换能（U-357）/ 九剑夺宝（U-358）/ 非战斗分支
    // （U-362）/ 胜利反噬（U-368）全按 combat-build.json
    // 的 fate 节与服务端结算同源现算。
    combatFate: (() => {
      const ft = COMBAT_BUILD.fate;
      const npc = c ? nemesisNpcOf(c) : null;
      const nemEnemy = c ? nemesisEnemyOf(c) : null;
      const asm = c ? assemblyBonusOf(c) : { bonus: 0, synergyName: "", text: "" };
      const activeChainIds = new Set(c ? activeChainsOf(c).map((ch) => ch.id) : []);
      const bkKind = c ? backlashKindOf(c) : "";
      return {
        nemesis: {
          npcId: npc?.id ?? "", name: npc?.name ?? "", title: npc?.title ?? "",
          hate: c?.nemesisHate ?? 0, progress: c?.nemesisProgress ?? 0, mainlineWins: ft.nemesis.mainlineWins,
          wins: c?.nemesisWins ?? 0, losses: c?.nemesisLosses ?? 0, might: nemEnemy?.might ?? 0,
          rewardStones: ft.nemesis.rewardStones, rewardCult: ft.nemesis.rewardCult,
        },
        destiny: {
          done: !!c?.fateDone, due: c ? fateDueOf(c) : false,
          triggerAge: c ? fateTriggerAgeOf(c) : 0, ageYears: c ? Math.floor(c.totalMonths / 12) : 0,
          warnYears: ft.destiny.warnYearsBefore, rewardStones: ft.destiny.rewardStones, rewardCult: ft.destiny.rewardCult,
        },
        chains: ft.chains.map((ch) => ({ id: ch.id, name: ch.name, needsText: ch.needs.join(" + "), bonus: ch.bonus, desc: ch.desc, active: activeChainIds.has(ch.id) })),
        assembly: {
          carrierId: c?.assemblyCarrier ?? "", coreId: c?.assemblyCore ?? "", modId: c?.assemblyMod ?? "",
          bonus: asm.bonus, synergyName: asm.synergyName,
          carriers: ft.assembly.carriers.map((p) => ({ id: p.id, name: p.name, bonus: p.bonus, desc: p.desc, active: c?.assemblyCarrier === p.id })),
          cores: ft.assembly.cores.map((p) => ({ id: p.id, name: p.name, bonus: p.bonus, desc: p.desc, active: c?.assemblyCore === p.id })),
          mods: ft.assembly.mods.map((p) => ({ id: p.id, name: p.name, bonus: p.bonus, desc: p.desc, active: c?.assemblyMod === p.id })),
          synergiesText: ft.assembly.synergies.map((s) => `${s.name}（+${s.bonus}）`).join("、"),
        },
        lifeTrade: {
          armed: !!c?.lifeTradeArmed, bonus: ft.lifeTrade.bonus, dmgReducePct: ft.lifeTrade.dmgReducePct,
          costsText: ft.lifeTrade.costsByTier.map((v, i) => `敌手 ${i} 档扣 ${v} 年`).join(" · "),
        },
        treasure: {
          entryFee: ft.treasure.entryFee,
          cooldownMonthsLeft: c ? Math.max(0, (c.treasureReadyAt ?? 0) - c.totalMonths) : 0,
          opponentCount: ft.treasure.opponentCount,
          ranksText: ft.treasure.ranks.map((r) => `第 ${r.rank} 名 灵石 +${r.stones}/修为 +${r.cult}`).join(" · "),
        },
        parley: {
          talkCost: ft.parley.talkCostStones, talkDc: ft.parley.talkDc, talkReward: ft.parley.talkRewardStones,
          intimidateDc: ft.parley.intimidateDc, intimidateReward: ft.parley.intimidateRewardStones,
          allyCost: ft.parley.allyCostStones, allyDc: ft.parley.allyDc, allyBonus: ft.parley.allyBonus, failMightAdd: ft.parley.failMightAdd,
          enemies: ENEMIES.map((e) => ({ id: e.id, name: e.name, tier: e.tier, intimidatedMonthsLeft: c ? Math.max(0, (c.parleyMarks?.[e.id] ?? 0) - c.totalMonths) : 0 })),
        },
        backlash: {
          kind: bkKind, monthsLeft: bkKind && c ? Math.max(0, (c.backlashUntil ?? 0) - c.totalMonths) : 0,
          chancePct: ft.backlash.chancePct, cultBurst: ft.backlash.cultBurst, demonBonus: ft.backlash.demonBonus, huntedPenalty: ft.backlash.huntedPenalty,
          mediateCost: ft.backlash.mediateCostStones, secludeCostCult: ft.backlash.secludeCostCult,
        },
        finale: (() => {
          const fnl = ft.finale;
          const nfx = c ? natalFxOf(c) : null;
          const feigned = c ? feignedActive(c) : false;
          return {
            pyrrhic: {
              pending: !!c?.pyrrhicLoot, stones: c?.pyrrhicLoot?.stones ?? 0, cult: c?.pyrrhicLoot?.cult ?? 0, enemyName: c?.pyrrhicLoot?.enemyName ?? "",
              cultKeepPct: fnl.pyrrhic.cultKeepPct, durationMonths: fnl.pyrrhic.durationMonths, maxPerLife: fnl.pyrrhic.maxPerLife,
              used: c?.feignedUsed ?? 0, combatPenalty: fnl.pyrrhic.combatPenalty,
            },
            feigned: { active: feigned, monthsLeft: feigned && c ? Math.max(0, (c.feignedUntil ?? 0) - c.totalMonths) : 0 },
            burn: {
              targets: (c?.relations ?? []).filter((r) => r.kind !== "enemy").map((r) => {
                const peril = c ? burnPerilOf(c, r.npcId) : 1;
                const row = burnLifeRowOf(peril);
                return { npcId: r.npcId, name: r.name, bond: r.bond, peril, lifeYears: row.lifeYears, cultCost: row.cultCost, karma: row.karma, bondGain: row.bond };
              }),
            },
            swordMeet: {
              entryFee: fnl.swordMeet.entryFee, rounds: fnl.swordMeet.rounds,
              monthsLeft: c ? Math.max(0, (c.swordMeetNextAt ?? 0) - c.totalMonths) : 0,
              cycleMonths: fnl.swordMeet.cycleMonths, titles: c?.swordMeetTitles ?? 0,
              rewardsText: fnl.swordMeet.rewards.map((r) => `${r.wins} 胜 灵石 +${r.stones}/修为 +${r.cult}${r.fame > 0 ? `/名望 +${r.fame}` : ""}`).join(" · "),
            },
            natal: {
              artifactName: c?.artifactName ?? "", kind: nfx?.kind ?? "", kindName: nfx?.kindName ?? "",
              level: nfx?.level ?? 0, amount: nfx?.amount ?? 0,
            },
          };
        })(),
      };
    })(),
    // 第 50 批探索前沿整形段（U-443~U-453）：全部由配置表与
    // 角色当前状态现算，客户端只展示与发动作。
    exploreFrontier: (() => {
      const ef = EXPLORE_FRONTIER;
      const realm = c ? currentRealmDef(c) : ef.realms[0]!;
      const idn = c ? identityDefOf(c) : undefined;
      const stepIdx = c?.prequelStep ?? 0;
      const step = ef.prequel.steps[Math.min(stepIdx, ef.prequel.steps.length - 1)];
      return {
        realm: {
          currentId: realm.id, currentName: realm.name, shiftMonths: ef.realmShiftMonths,
          realms: ef.realms.map((r) => ({
            id: r.id, name: r.name, desc: r.desc, current: r.id === realm.id,
            hereText: r.locationIds.map((l) => locById(l)?.name ?? l).join("/"),
          })),
          meets: (c?.relations ?? []).map((rel) => {
            const stance = frontierStanceOf(realm, rel.npcId);
            return {
              npcId: rel.npcId, name: rel.name, bond: rel.bond,
              stance, stanceName: stance === "ally" ? "道友" : stance === "foe" ? "仇敌" : "中立",
              met: (c?.realmMetMarks ?? []).includes(`${rel.npcId}@${realm.id}`),
            };
          }),
        },
        posture: {
          current: c?.posture ?? "",
          lowName: ef.posture.low.name, lowDesc: ef.posture.low.desc,
          highName: ef.posture.high.name, highDesc: ef.posture.high.desc,
          ambushMult: c ? postureAmbushMult(c) : 1,
        },
        identity: {
          id: idn?.id ?? "", name: idn?.name ?? "", desc: idn?.desc ?? "", guard: !!c?.identityGuard,
          professionName: idn?.profession.name ?? "", commissionKind: idn?.profession.commissionKind ?? "", bonusStones: idn?.profession.bonusStones ?? 0,
          friendName: idn ? (npcById(idn.profession.friendNpcId)?.name ?? "") : "",
          pathTag: idn?.path.tag ?? "", favoredText: idn ? idn.path.favoredLocationIds.map((l) => locById(l)?.name ?? l).join("/") : "", hiddenPct: idn?.path.hiddenPct ?? 0,
        },
        prequel: {
          heroName: ef.prequel.heroName, step: stepIdx, totalSteps: ef.prequel.steps.length,
          wins: c?.prequelWins ?? 0, done: !!c?.prequelDone,
          stepTitle: step?.title ?? "", stepText: step?.text ?? "",
          options: (step?.options ?? []).map((o) => ({ label: o.label, dc: o.dc })),
        },
        perilNotes: Object.entries(state.perilNotes ?? {}).filter(([, n]) => n > 0).map(([locationId, notes]) => ({
          locationId, locationName: locById(locationId)?.name ?? locationId, notes,
          discount: perilNoteDiscountOf(state, locationId),
        })),
        wander: { feeStones: ef.wander.feeStones, chainLength: ef.wander.chainLength, left: c?.wanderLeft ?? 0 },
        passage: { activeNode: c?.passageNode ?? "", nodeCount: ef.passage.nodes.length, chancePct: ef.passage.chancePct },
        libraries: CONTENT_LIBRARIES,
      };
    })(),
    // 第 51 批副职行会整形段（U-454~U-465）：全部由配置表
    // 与角色当前状态现算，客户端只展示与发动作。
    craftGuild: (() => {
      const cg = CRAFT_GUILD;
      const claimed = c?.unlockClaimed ?? [];
      const assign = c?.postAssign ?? {};
      const beast = state.contractBeast ?? null;
      const beastSp = beast ? beastSpeciesById(beast.speciesId) : undefined;
      const disc = workshopDiscountOf(c?.workshopResearch ?? 0);
      const focus = c ? scheduleFocusOf(c) : undefined;
      const poolBonus = c ? craftPoolBonusOf(c) : { bonus: 0, notes: [] as string[] };
      const school = c ? playerSchoolOf(c) : null;
      return {
        triLine: {
          strain: c?.triStrain ?? 0, threshold: cg.triLine.strainThreshold, cap: cg.triLine.strainCap,
          yieldPct: c ? triLineYieldPctOf(state, c) : 0,
          broke: !!c && c.stones <= 0,
          critical: !!c && (c.lifespan * TIME_COSTS.monthsPerYear - c.totalMonths) <= cg.triLine.criticalLifeMonths,
          realmRelief: !!c && c.realmIdx >= cg.triLine.realmReliefRealmIdx,
        },
        unlocks: {
          totalUses: c ? craftTotalUses(c) : 0,
          cultPctNow: c ? unlockCultPctOf(c) : 0,
          craftTiers: cg.unlocks.craftTiers.map((t) => ({
            id: `craft:${t.totalUses}`, label: t.label, totalUses: t.totalUses, cultPct: t.cultPct,
            reached: !!c && craftTotalUses(c) >= t.totalUses, claimed: claimed.includes(`craft:${t.totalUses}`),
          })),
          realmOutputs: cg.unlocks.realmOutputs.map((o) => ({
            id: `realm:${o.outputId}`, label: o.label, realmIdx: o.realmIdx,
            reached: !!c && c.realmIdx >= o.realmIdx, claimed: claimed.includes(`realm:${o.outputId}`),
          })),
        },
        posts: cg.posts.map((p) => {
          const who = assign[p.id] ?? "";
          const d = who && who !== "hire" ? (c?.disciples ?? []).find((x) => x.id === who) : undefined;
          return {
            id: p.id, name: p.name, desc: p.desc, wagePerMonth: p.wagePerMonth,
            yieldText: `${p.yieldPerMonth} + 人手等级 × ${p.yieldPerLevel} 灵石/月`,
            assignee: who, assigneeName: who === "hire" ? "雇工" : (d?.name ?? ""),
          };
        }),
        hireLevel: cg.hireLevel, monthlyYieldCap: cg.monthlyYieldCap,
        disciples: (c?.disciples ?? []).map((d) => ({ id: d.id, name: d.name, level: discipleRealmIdxFor(d.cult) + 1 })),
        workshop: {
          built: !!c?.workshopBuilt, buildCost: cg.workshop.buildCost,
          artisan: !!c?.workshopArtisan, wagePerMonth: cg.workshop.artisanWagePerMonth,
          research: c?.workshopResearch ?? 0, researchMax: cg.workshop.researchMax, researchCost: cg.workshop.researchCostStones,
          discountPct: disc.discountPct, batchMax: cg.workshop.batchMax,
          batchKinds: cg.workshop.batchKinds.map((b) => ({ pill: b.pill, name: b.name, unitCost: Math.max(1, Math.floor(b.costStones * (100 - disc.discountPct) / 100)) })),
        },
        beast: {
          contracted: !!beast, speciesId: beast?.speciesId ?? "", speciesName: beastSp?.name ?? "",
          kindLabel: beastSp?.kindLabel ?? "", level: beast?.level ?? 0, assists: beast?.assists ?? 0,
          yieldPerMonth: beast ? beast.level * cg.beast.assistYieldPerLevel : 0,
          contractCost: cg.beast.contractCost,
          species: cg.beast.species,
        },
        pools: {
          bonus: poolBonus.bonus, notes: poolBonus.notes,
          pools: cg.pools.byKind.map((pk) => ({
            craftKind: pk.craftKind, poolName: pk.poolName,
            level: c ? craftLevelFor(c, pk.craftKind) : 0,
            unlocked: !!c && craftLevelFor(c, pk.craftKind) >= cg.pools.unlockLevel,
            cards: pk.cards,
          })),
          comboName: school && poolBonus.bonus > 0 ? (cg.pools.combos.find((x) => x.school === school && c && craftLevelFor(c, x.craftKind) >= cg.pools.unlockLevel)?.name ?? "") : "",
        },
        recipes: {
          costStones: cg.recipes.costStones, craftCost: Math.max(1, Math.floor(cg.recipes.costStones / 2)),
          book: (state.customRecipes ?? []).map((r, idx) => ({ idx, name: r.name, tier: r.tier, kind: r.kind, amount: r.amount })),
          tiers: cg.recipes.tiers.map((t) => ({
            tier: t.tier, minRealmIdx: t.minRealmIdx, unlocked: !!c && c.realmIdx >= t.minRealmIdx,
            kinds: t.kinds.map((k) => ({ kind: k.kind, name: k.name, amount: k.amount })),
          })),
          pills: (c?.customPills ?? []).map((p, idx) => ({ idx, name: p.name, kind: p.kind, amount: p.amount, count: p.count })),
        },
        schedule: {
          current: focus?.id ?? "", year: c ? Math.floor(c.totalMonths / TIME_COSTS.monthsPerYear) : 0,
          focuses: cg.schedule.focuses.map((f) => ({ id: f.id, name: f.name, desc: f.desc, active: focus?.id === f.id })),
        },
      };
    })(),
    craftPaths: (() => {
      const cp = CRAFT_PATHS;
      const deck = c ? craftDeckBonusOf(c) : { bonus: 0, dmgReducePct: 0, winStonesPct: 0, notes: [] as string[] };
      const tal = c ? talismanArmBonusOf(c) : { bonus: 0, dmgReducePct: 0, notes: [] as string[] };
      const refB = c ? refineCombatBonusOf(c) : { bonus: 0, notes: [] as string[] };
      const gr = c?.grotto ? grottoRateOf(c.grotto.level) : grottoRateOf(1);
      const sess = c?.manualSession ?? null;
      const sessKind = sess ? cp.manual.kinds.find((k) => k.kind === sess.kind) : undefined;
      const refineTierNow = c && c.artifactId && c.refineFor === c.artifactId ? (c.refineTier ?? 0) : 0;
      return {
        misc: {
          costStones: cp.misc.costStones,
          arts: cp.misc.arts.map((a) => {
            const uses = c ? miscUsesFor(c, a.id) : 0;
            const level = c ? miscLevelOf(c, a.id) : 1;
            const nextNeed = cp.misc.levelUses[level] ?? 0;
            return {
              id: a.id, name: a.name, uses, level,
              nextLevelAt: nextNeed,
              yieldText: `${a.yieldLabel} ${c ? miscYieldOf(c, a.id) : a.yieldBase}`,
              stock: a.yieldKind === "stock" ? (c?.miscStock?.[a.stockId] ?? 0) : 0,
              sellPrice: a.sellPrice,
            };
          }),
        },
        grotto: {
          owned: !!c?.grotto, obtainCost: cp.grotto.obtainCost,
          level: c?.grotto?.level ?? 0, qi: c?.grotto?.qi ?? 0,
          qiCap: gr.cap, qiPerMonth: gr.perMonth,
          upgradeCost: c?.grotto ? cp.grotto.upgradeCostPerLevel * c.grotto.level : 0,
          maxLevel: cp.grotto.maxLevel,
          conversions: cp.grotto.conversions.map((cv) => ({ id: cv.id, name: cv.name, desc: cv.desc, qiCost: cv.qiCost })),
        },
        skills: {
          practiceCost: cp.skills.practiceCostStones, maxLevel: cp.skills.maxLevel, tierEvery: cp.skills.tierEveryLevels,
          list: cp.skills.list.map((s) => {
            const uses = c ? skillUsesFor(c, s.id) : 0;
            const level = c ? skillLevelOf(c, s.id) : 0;
            const tier = c ? skillTierOf(c, s.id) : 0;
            const nextNeed = level < cp.skills.maxLevel ? cp.skills.perLevelBase * ((level + 1) * (level + 2)) / 2 : 0;
            return {
              id: s.id, name: s.name, uses, level, tier, nextLevelAt: nextNeed,
              rewardText: `单次练习得${s.rewardKind === "cult" ? "修为" : "灵石"} ${s.rewardBase + tier * s.rewardPerTier}（基础 ${s.rewardBase} + ${tier} 档 × ${s.rewardPerTier}）`,
            };
          }),
        },
        battleCards: {
          auxMax: cp.battleCards.auxMax, mainDeckSize: cp.battleCards.mainDeckSize,
          selected: c?.craftDeck ?? [],
          bonus: deck.bonus, dmgReducePct: deck.dmgReducePct, winStonesPct: deck.winStonesPct,
          cards: cp.battleCards.cards.map((cd) => ({
            id: cd.id, name: cd.name, desc: cd.desc,
            inDeck: (c?.craftDeck ?? []).includes(cd.id),
            active: !!c && (cd.source === "pill" ? (c.pills?.heal ?? 0) > 0 : cd.source === "artifact" ? !!c.artifactId : skillLevelOf(c, "trade") >= 1),
          })),
        },
        manual: {
          costStones: cp.manual.costStones, dc: cp.manual.dc, stepNames: cp.manual.stepNames,
          session: sess ? { kind: sess.kind, kindName: sessKind?.name ?? sess.kind, step: sess.step, passes: sess.passes, nextStep: cp.manual.stepNames[sess.step] ?? "" } : null,
          kinds: cp.manual.kinds.map((k) => ({ kind: k.kind, name: k.name, amount: k.amount })),
        },
        barter: cp.barter.trades.map((t) => ({
          id: t.id, name: t.name, desc: t.desc,
          giveText: `${t.giveCount} 枚${t.givePill === "heal" ? "回春丹" : "修为丹"}（现有 ${c ? (t.givePill === "heal" ? c.pills.heal : c.pills.cult) : 0}）`,
          getText: t.getKind === "herb" ? `灵药 ×${t.getCount}` : t.getKind === "ore" ? `一阶矿石 ×${t.getCount}` : `修为 +${t.getCount}`,
          affordable: !!c && (t.givePill === "heal" ? c.pills.heal : c.pills.cult) >= t.giveCount,
        })),
        talismans: {
          armMax: cp.talismans.armMax, armed: c?.talismanArm ?? [],
          bonus: tal.bonus, dmgReducePct: tal.dmgReducePct,
          list: cp.talismans.list.map((t) => ({
            id: t.id, name: t.name, desc: t.desc, tier: t.tier, costStones: t.costStones, dc: t.dc,
            sellPrice: t.sellPrice, stock: c?.talismanStock?.[t.id] ?? 0, healAmount: t.healAmount,
          })),
        },
        refine: {
          researchCost: cp.refine.researchCostStones, masteryCap: cp.refine.masteryCap, masteryBonusPerPoint: cp.refine.masteryBonusPerPoint,
          mastery: [{ kind: "heal", name: "回春丹方" }, { kind: "cult", name: "修为丹方" }].map((m) => ({ kind: m.kind, name: m.name, points: c ? recipeMasteryOf(c, m.kind) : 0 })),
          artifactName: c?.artifactName ?? "", refineTier: refineTierNow, refineMax: cp.refine.refineMax,
          refineCost: cp.refine.refineCostBase + cp.refine.refineCostPerTier * refineTierNow,
          refineBonus: refB.bonus,
          pillRefineCost: cp.refine.pillRefineCostStones, pillRefinePctPerTier: cp.refine.pillRefinePctPerTier,
          pillRefines: (c?.customPills ?? []).map((p) => {
            const tier = c?.pillRefine?.[p.name] ?? 0;
            return { name: p.name, tier, amount: p.amount, effectiveAmount: tier > 0 ? Math.floor(p.amount * (100 + tier * cp.refine.pillRefinePctPerTier) / 100) : p.amount };
          }),
        },
      };
    })(),
    // 第 53 批副职纵深整形段（U-485~U-499）：全部由配置表
    // 与角色当前状态现算，客户端只展示与发动作。
    craftDepth: (() => {
      const cd = CRAFT_DEPTH;
      const beast = state.tameBeast ?? null;
      const beastSp = beast ? beastSpeciesById(beast.speciesId) : undefined;
      const tameLevel = c ? tameLevelOf(state) : 0;
      const tameBonus = c ? tameCombatBonusOf(state) : { bonus: 0, notes: [] as string[] };
      const herb0 = HERB_GARDEN.herbs[0]!;
      const stage = c ? alchemyStageFor(c) : 1;
      const matName = (mid: string) => cd.alchemy.materials.find((m) => m.id === mid)?.name ?? mid;
      return {
        beast: {
          tamed: !!beast, speciesId: beast?.speciesId ?? "", speciesName: beastSp?.name ?? "",
          kindLabel: beastSp?.kindLabel ?? "", fed: beast?.fed ?? 0,
          level: tameLevel, maxLevel: cd.beast.maxLevel,
          nextLevelAt: tameLevel < cd.beast.maxLevel ? (cd.beast.levelFed[tameLevel] ?? 0) : 0,
          combatBonus: tameBonus.bonus, focusLevel: cd.beast.focusLevel,
          focusActive: !!c && tameCultPctOf(state) > 0,
          tameCost: cd.beast.tameCost, feedCost: cd.beast.feedCostStones, rationHerbs: cd.beast.rationHerbs,
          herbName: herb0.name, herbHeld: c ? herbCountFor(c, herb0.id) : 0,
          species: CRAFT_GUILD.beast.species,
        },
        divination: {
          costStones: cd.divination.costStones, dc: cd.divination.dc, count: c?.divCount ?? 0,
          wardActive: !!c && (c.divWardUntil ?? 0) > c.totalMonths,
          wardMonthsLeft: c ? Math.max(0, (c.divWardUntil ?? 0) - c.totalMonths) : 0,
          wardMonths: cd.divination.wardMonths, lastReveal: c?.divLastReveal ?? "",
        },
        medic: {
          dc: cd.medic.dc, unlockBond: cd.medic.unlockBond, reconcileCost: cd.medic.reconcileCostStones,
          targets: (c?.relations ?? []).filter((r) => r.kind !== "enemy").map((r) => ({
            npcId: r.npcId, name: r.name, bond: r.bond,
            unlocked: (c?.medicUnlocked ?? []).includes(r.npcId), hasCommission: !!r.commission,
          })),
          feuds: (c?.relations ?? []).filter((r) => r.kind === "enemy" && (c?.medicFeuds ?? []).includes(r.npcId)).map((r) => ({
            npcId: r.npcId, name: r.name, bond: r.bond,
          })),
        },
        cycle: {
          earned: c?.cycleEarned ?? 0, stipendCap: cd.cycle.stipendCapPerRun,
          routes: cd.cycle.routes.map((r) => ({
            id: r.id, name: r.name, costStones: r.costStones, yieldStones: r.yieldStones,
            net: r.yieldStones - r.costStones, runs: c?.cycleRuns?.[r.id] ?? 0,
          })),
          pillPrices: cd.cycle.pillPrices,
        },
        opener: {
          mode: c?.openerMode ?? "", costPerYear: cd.opener.costPerYear, yieldPerYear: cd.opener.yieldPerYear,
          years: c?.manageYears ?? 0, stonesIn: c?.manageStones ?? 0,
          thresholdYears: cd.opener.thresholdYears, thresholdStones: cd.opener.thresholdStones,
          cultPct: cd.opener.cultPct, active: !!c && openerCultPctOf(c) > 0,
        },
        mainCraft: {
          current: c?.mainCraft ?? "", crowned: !!c?.mainCrowned, endpointUses: cd.mainCraft.endpointUses,
          bonusPct: cd.mainCraft.bonusPct, offPct: cd.mainCraft.offPct,
          kinds: cd.mainCraft.kinds.map((k) => ({
            kind: k, label: CRAFT_SKILLS.kinds[k as keyof typeof CRAFT_SKILLS.kinds]?.label ?? k,
            uses: c ? craftUsesFor(c, k) : 0, level: c ? craftLevelFor(c, k) : 0,
            yieldPct: c ? mainCraftYieldPctOf(c, k) : 0, isMain: (c?.mainCraft ?? "") === k,
          })),
        },
        peddle: {
          runs: c?.peddleRuns ?? 0, bondPerTrade: cd.peddle.bondPerTrade,
          trades: cd.peddle.trades.map((t) => {
            const herb = HERB_GARDEN.herbs[0]!;
            const have = !c ? 0 : t.giveKind === "pill" ? (t.giveId === "heal" ? c.pills.heal : c.pills.cult)
              : t.giveKind === "herb" ? herbCountFor(c, herb.id) : (c.miscStock?.[t.giveId] ?? 0);
            return {
              id: t.id, name: t.name, getStones: t.getStones, affordable: have >= t.giveCount,
              giveText: t.giveKind === "pill" ? `${t.giveCount} 枚回春丹（现有 ${have}）`
                : t.giveKind === "herb" ? `${t.giveCount} 株${herb.name}（现有 ${have}）`
                : `${t.giveCount} 件${t.giveId === "brew" ? "灵酒" : "阵旗"}存货（现有 ${have}）`,
            };
          }),
        },
        alchemyDepth: {
          dc: cd.alchemy.dc, stage, stageName: cd.alchemy.stages[stage - 1]?.name ?? "",
          stages: cd.alchemy.stages.map((s, i) => ({ stage: i + 1, name: s.name, minLevel: s.minLevel, unlocked: stage >= i + 1 })),
          qualityNames: cd.alchemy.qualityNames,
          materials: cd.alchemy.materials,
          freeMixCost: cd.alchemy.freeMixCostStones,
          recipes: cd.alchemy.recipes.map((r) => ({
            id: r.id, name: r.name, kind: r.kind, amount: r.amount, costStones: r.costStones,
            minStage: r.minStage, unlocked: stage >= r.minStage,
            comboText: r.combo.map(matName).join(" + "),
          })),
          pills: (c?.depthPills ?? []).map((p) => ({
            name: p.name, kind: p.kind, amount: p.amount, qualityIdx: p.qualityIdx,
            qualityName: cd.alchemy.qualityNames[p.qualityIdx] ?? "常规", count: p.count,
          })),
        },
        forgeDepth: {
          backfireCapYears: cd.forgeDepth.backfireCapYears,
          tiers: FORGE.tiers.map((t) => ({
            tier: t.tier, name: t.name,
            backfireYears: cd.forgeDepth.backfireYearsByTier[t.tier - 1] ?? 0,
          })),
        },
      };
    })(),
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
          backfireYears: CRAFT_DEPTH.forgeDepth.backfireYearsByTier[t.tier - 1] ?? 0,
        };
      }),
      // U-486：逐境解锁表（forge-unlocks.json，与 forge.json minRealm 加载自检锁死一致）。
      unlocks: FORGE_UNLOCKS.entries.map((e) => ({
        realmIdx: e.realmIdx,
        realmName: realmsFor(state.settings)[e.realmIdx]?.name ?? CLASSIC_REALMS[e.realmIdx]?.name ?? "",
        items: e.tierIds.map((tid) => {
          const t = FORGE.tiers.find((ft) => ft.id === tid);
          return t ? `${t.tier}阶「${t.name}」` : tid;
        }),
        unlocked: c ? c.realmIdx >= e.realmIdx : e.realmIdx === 0,
        current: c ? c.realmIdx === e.realmIdx : e.realmIdx === 0,
      })),
    },
    // 第 28 批宗门经营整形（U-135/U-136/U-140/U-141/U-145）：
    // 全部现读存档与配置整形，结算口径与 actions-batch28 /
    // settleDisciplesMonths 同源；无角色时给空名册与静态表。
    crossLife: (() => {
      const X = CROSS_LIFE;
      const ep = state.eternalPartner ?? null;
      const comp = state.spiritCompanion ?? null;
      const cohort = state.pastCohort ?? null;
      const hy = state.homeYard ?? { level: 0, anchorMonth: 0, discountedFromLife: 0 };
      const kindLabels: Record<string, string> = { friend: "交友", feud: "结怨", love: "相爱", family: "成家" };
      return {
        partner: {
          has: !!ep, name: ep?.name ?? "", fromLife: ep?.fromLife ?? 0,
          fate: ep ? (state.pastBonds?.[ep.npcId] ?? 0) : 0,
          fateThreshold: X.partner.fateThreshold,
          reunionBond: ep ? Math.max(10, Math.min(X.partner.reunionBondCap, Math.floor((state.pastBonds?.[ep.npcId] ?? X.partner.fateThreshold) * X.partner.reunionBondPct / 100))) : 0,
          reunitedThisLife: !!ep && !!c && ep.reunitedLife === c.lifeNo,
        },
        companion: {
          has: !!comp,
          speciesName: comp ? (companionSpeciesById(comp.speciesId)?.name ?? "") : "",
          level: comp?.level ?? 0, levelCap: X.companion.levelCap,
          xp: comp?.xp ?? 0, xpPerLevel: X.companion.xpPerLevel,
          lives: comp?.lives ?? 0,
          adoptStones: X.companion.adoptStones, trainStones: X.companion.trainStones,
          adoptHere: !!c && X.companion.adoptLocations.includes(c.locationId),
          yieldPerMonth: (comp?.level ?? 0) * X.companion.yieldStonesPerLevelPerMonth,
          species: X.companion.species.map((s) => ({ id: s.id, name: s.name, desc: s.desc })),
        },
        society: {
          links: (state.npcSociety?.links ?? []).map((l) => ({
            aName: npcById(l.aId)?.name ?? l.aId, bName: npcById(l.bId)?.name ?? l.bId,
            kind: l.kind, kindLabel: kindLabels[l.kind] ?? l.kind,
            strength: l.strength,
            sinceWorldYear: Math.floor(l.sinceWorldMonth / 12) + 1,
          })),
          maxLinks: X.society.maxLinks,
        },
        cohort: {
          has: !!cohort, fromLife: cohort?.fromLife ?? 0, sectName: cohort?.sectName ?? "",
          disciples: (cohort?.disciples ?? []).map((d) => ({
            name: d.name, cult: Math.floor(d.cult),
            reunited: (cohort?.reunionsUsed ?? []).includes(d.name),
          })),
          outpostClaimed: cohort?.outpostClaimed ?? false,
          outpostStones: cohort ? X.legacy.outpostBaseStones + X.legacy.outpostStonesPerDisciple * cohort.disciples.length : 0,
        },
        home: {
          level: hy.level, maxLevel: X.home.maxLevel,
          nextCost: hy.level < X.home.maxLevel ? (X.home.buildCosts[hy.level] ?? 0) : 0,
          yieldPerMonth: hy.level * X.home.yieldStonesPerLevelPerMonth,
          orePerCycle: hy.level * X.home.orePerLevelPerCycle,
          oreCycleMonths: X.home.oreCycleMonths,
          keepPct: X.home.keepPct,
        },
        estates: X.estates.defs.map((d) => {
          const level = state.estates?.[d.id] ?? 0;
          const maxLevel = 1 + d.upgradeCosts.length;
          return {
            id: d.id, name: d.name, desc: d.desc, level, maxLevel,
            nextCost: level >= maxLevel ? 0 : (level === 0 ? d.buildCost : (d.upgradeCosts[level - 1] ?? 0)),
            yieldPerMonth: level * d.yieldPerLevelPerMonth,
          };
        }),
        path: {
          current: c?.lifePath ?? "",
          currentName: c?.lifePath ? (tradePathById(c.lifePath)?.name ?? "") : "",
          bonusPct: X.tradePath.bonusPct,
          defs: X.tradePath.defs.map((d) => ({ id: d.id, name: d.name, desc: d.desc })),
        },
      };
    })(),
    // 第 65 批江湖外篇整形（U-331/U-342/U-361/U-363/
    // U-371/U-385/U-397/U-404）：全部现读存档与配置整
    // 形，与 actions-batch65 / state 结算同源；无角色时
    // 给静态表与零值。
    expedition: (() => {
      const X = EXPEDITION;
      const race = c?.raceId ? raceById(c.raceId) : undefined;
      const world = c?.worldRuleId ? worldRuleById(c.worldRuleId) : undefined;
      const worldLeft = c && world ? Math.max(0, (c.worldRuleUntil ?? 0) - c.totalMonths) : 0;
      return {
        clash: {
          entryStones: X.clash.entryStones, entryContrib: X.clash.entryContrib,
          bouts: X.clash.bouts, winsNeeded: X.clash.winsNeeded,
          winStones: X.clash.winStones, winContrib: X.clash.winContrib, loseContribLoss: X.clash.loseContribLoss,
          cooldownLeft: c ? Math.max(0, (c.clashNextAt ?? 0) - c.totalMonths) : 0,
          hasSect: !!c && (!!c.sectRankId || !!c.ownSect),
        },
        grandWar: {
          entryStones: X.grandWar.entryStones,
          cooldownLeft: c ? Math.max(0, (c.grandWarNextAt ?? 0) - c.totalMonths) : 0,
          modes: X.grandWar.modes.map((m) => ({
            id: m.id, name: m.name, kindLabel: m.kindLabel, desc: m.desc,
            reqRealmIdx: m.reqRealmIdx, realmOk: !!c && c.realmIdx >= m.reqRealmIdx,
            bouts: m.bouts, winsNeeded: m.winsNeeded,
            winStones: m.winStones, winCult: m.winCult, winContrib: m.winContrib,
          })),
        },
        race: {
          has: !!race, name: race?.name ?? "", desc: race?.desc ?? "",
          fightBonus: race?.fightBonus ?? 0, lifespanPct: race?.lifespanPct ?? 100,
          realmTitle: race && c ? (race.realmTitles[c.realmIdx] ?? "") : "",
          defs: X.race.defs.map((d) => ({ id: d.id, name: d.name, desc: d.desc })),
        },
        resourceWar: {
          contendContrib: X.resourceWar.contendContrib, contendStones: X.resourceWar.contendStones,
          winsNeeded: X.resourceWar.winsNeeded, cycleMonths: X.resourceWar.cycleMonths,
          points: X.resourceWar.points.map((p) => {
            const rec = c?.resourcePoints?.[p.id];
            return {
              id: p.id, name: p.name, desc: p.desc, yieldStones: p.yieldStones,
              held: !!rec?.held, wins: rec?.wins ?? 0,
            };
          }),
        },
        worlds: {
          entryStones: X.worlds.entryStones, durationMonths: X.worlds.durationMonths,
          currentId: world && worldLeft > 0 ? world.id : "",
          currentName: world && worldLeft > 0 ? world.name : "",
          monthsLeft: worldLeft,
          defs: X.worlds.defs.map((d) => ({ id: d.id, name: d.name, desc: d.desc })),
        },
        tithe: {
          pct: c?.exploreTithePct ?? 0,
          options: X.tithe.options,
          pool: c?.factionPool ?? 0,
          locationNames: X.tithe.locations.map((id) => locById(id)?.name ?? id),
        },
        sandbox: {
          currentId: c?.locationId ?? "",
          nodes: X.sandbox.nodes.map((n) => ({
            locationId: n.locationId,
            name: locById(n.locationId)?.name ?? n.locationId,
            blurb: n.blurb,
            here: !!c && c.locationId === n.locationId,
          })),
        },
        tower: {
          floor: c?.exploreTowerFloor ?? 0, maxFloor: X.tower.maxFloor,
          nextDc: X.tower.dcBase + ((c?.exploreTowerFloor ?? 0) + 1) * X.tower.dcPerFloor,
          rewardEvery: X.tower.rewardEvery, floorStones: X.tower.floorStones, floorCult: X.tower.floorCult,
        },
      };
    })(),
    deepPaths: (() => {
      const D = DEEP_PATHS;
      const run = c?.flipRun ?? null;
      const tg = c?.timeGate;
      const tgStage = tg ? D.timeGate.stages[tg.stageIdx] : undefined;
      const shards = state.mainline?.shards ?? 0;
      const livesDone = state.lives?.length ?? 0;
      const uwProgress = livesDone + shards;
      const bandOf = (bands: string[], v: number) => bands[Math.min(bands.length - 1, Math.floor(v / D.dualTrack.progressCap * bands.length))] ?? "";
      const lordStage = (() => {
        let cur = D.lord.goalStages[0]!;
        let next = "";
        for (let i = 0; i < D.lord.goalStages.length; i++) {
          const s = D.lord.goalStages[i]!;
          const isFinal = s.needLives >= 999;
          const met = isFinal ? (state.branches?.treasureClaimed ?? false) : (livesDone >= s.needLives && shards >= s.needShards);
          if (met) cur = s;
          else if (!next) next = s.label;
        }
        return { cur, next };
      })();
      return {
        flip: {
          reqRealmIdx: D.flip.reqRealmIdx,
          realmOk: !!c && c.realmIdx >= D.flip.reqRealmIdx,
          cooldownLeft: c ? Math.max(0, (c.flipNextAt ?? 0) - c.totalMonths) : 0,
          stamina: c?.flipStamina ?? D.flip.staminaMax,
          staminaMax: D.flip.staminaMax, flipCost: D.flip.flipCost, gridSize: D.flip.gridSize,
          inRun: !!run, floor: run?.floor ?? 0, hp: run?.hp ?? 0, maxHp: run?.maxHp ?? 0,
          power: run?.power ?? 0, level: run?.level ?? 0, xp: run?.xp ?? 0, xpPerLevel: D.flip.xpPerLevel,
          force: run?.force ?? 0, flipped: run?.flipped ?? [],
          retryIdx: run && !run.bossDown && run.flipped.includes(run.doorIdx) ? run.doorIdx : -1,
          shop: D.flip.shop.map((s) => ({ id: s.id, name: s.name, desc: s.desc, cost: s.cost })),
        },
        timeGate: {
          entryStones: D.timeGate.entryStones, reqRealmIdx: D.timeGate.reqRealmIdx,
          realmOk: !!c && c.realmIdx >= D.timeGate.reqRealmIdx,
          entered: !!tg, done: !!tg?.done, stageIdx: tg?.stageIdx ?? 0,
          totalStages: D.timeGate.stages.length,
          era: tgStage?.era ?? "", title: tgStage?.title ?? "", text: tgStage?.text ?? "",
          objectiveText: tgStage ? questObjectiveText(tgStage) : "",
          progress: tg?.progress ?? 0, need: tgStage?.objective.need ?? 0,
          stages: D.timeGate.stages.map((s, i) => ({
            era: s.era, title: s.title,
            state: !tg ? "locked" : tg.done || i < tg.stageIdx ? "done" : i === tg.stageIdx ? "current" : "locked",
          })),
        },
        frontier: {
          attemptStones: D.frontier.attemptStones, maxPoints: D.frontier.maxPoints,
          pointsUsed: state.frontier?.points.length ?? 0,
          regions: D.frontier.regions.map((r) => ({
            id: r.id, name: r.name, desc: r.desc, baseLocationId: r.baseLocationId,
            baseName: locById(r.baseLocationId)?.name ?? r.baseLocationId,
            here: !!c && c.locationId === r.baseLocationId,
            lit: (state.frontier?.lit ?? []).includes(r.id),
            held: (state.frontier?.points ?? []).includes(r.id),
            yieldLabel: r.yieldLabel,
          })),
        },
        craftRoute: {
          currentId: c?.craftRouteId ?? "", done: !!c?.craftRouteDone,
          cultPenaltyPct: D.craftRoute.cultPenaltyPct, yieldPct: D.craftRoute.yieldPct,
          routes: D.craftRoute.routes.map((r) => ({
            id: r.id, name: r.name, endpointName: r.endpointName, endpointUses: r.endpointUses,
            uses: c ? craftRouteUsesFor(state, c, r.id) : 0,
            chosen: !!c && c.craftRouteId === r.id,
            rewardStones: r.rewardStones, rewardLegacy: r.rewardLegacy,
          })),
        },
        growthPaths: {
          currentId: c?.growthPathId ?? "", bonusPct: D.growthPaths.bonusPct, offPct: D.growthPaths.offPct,
          switchCostStones: D.growthPaths.switchCostStones,
          routes: D.growthPaths.routes.map((r) => {
            const xp = c?.pathXp?.[r.id] ?? 0;
            const lvl = c ? growthPathLevelOf(c, r.id) : 0;
            return {
              id: r.id, name: r.name, desc: r.desc, xp, level: lvl,
              nextLevelXp: D.growthPaths.levelXp[lvl] ?? 0,
              chosen: !!c && c.growthPathId === r.id,
            };
          }),
        },
        dualTrack: {
          mode: c?.trackMode ?? "", body: c?.trackBody ?? 0, soul: c?.trackSoul ?? 0,
          cap: D.dualTrack.progressCap,
          bodyBand: bandOf(D.dualTrack.bodyBands, c?.trackBody ?? 0),
          soulBand: bandOf(D.dualTrack.soulBands, c?.trackSoul ?? 0),
          bonusPerFull: D.dualTrack.bonusPerFull,
          bodyBands: D.dualTrack.bodyBands, soulBands: D.dualTrack.soulBands,
        },
        underworld: {
          progress: uwProgress,
          chapters: D.underworld.chapters.map((ch, i) => ({
            name: ch.name, text: uwProgress >= i + 1 ? ch.text : "", unlocked: uwProgress >= i + 1,
          })),
          abyss: {
            name: D.underworld.abyss.name,
            text: uwProgress >= D.underworld.chapters.length && shards >= D.underworld.abyss.shardNeed ? D.underworld.abyss.text : "",
            unlocked: uwProgress >= D.underworld.chapters.length && shards >= D.underworld.abyss.shardNeed,
            shardNeed: D.underworld.abyss.shardNeed, shards,
          },
        },
        branches: {
          treasureName: D.branches.treasure.name, treasureDesc: D.branches.treasure.desc,
          treasureClaimed: state.branches?.treasureClaimed ?? false,
          allDone: D.branches.defs.every((b) => (state.branches?.progress[b.id] ?? 0) >= b.stages.length),
          rewardStones: D.branches.treasure.rewardStones, rewardLegacy: D.branches.treasure.rewardLegacy,
          defs: D.branches.defs.map((b) => {
            const doneStages = state.branches?.progress[b.id] ?? 0;
            const next = b.stages[doneStages];
            const ready = !!next && !!c && shards >= next.reqShards && livesDone >= next.reqLives && c.realmIdx >= next.reqRealmIdx;
            return {
              id: b.id, name: b.name, desc: b.desc, doneStages, totalStages: b.stages.length,
              nextTitle: next?.title ?? "", nextText: next?.text ?? "",
              nextReqText: next ? `门槛：碎片 ${shards}/${next.reqShards} · 历世 ${livesDone}/${next.reqLives} 世 · 境界序号 ${c?.realmIdx ?? 0}/${next.reqRealmIdx}` : "",
              ready,
              clues: b.stages.slice(0, doneStages).map((s) => s.clueText),
            };
          }),
        },
        lord: {
          name: D.lord.name, desc: D.lord.desc,
          tasks: D.lord.tasks,
          stageLabel: lordStage.cur.label, stageText: lordStage.cur.text,
          nextLabel: lordStage.next,
        },
      };
    })(),
    finale: (() => {
      const F = FINALE;
      const camp = state.camp ?? { level: 0, invested: 0 };
      const campNow = campLevelDef(camp.level);
      const campNextRow = F.camp.levels[camp.level];
      const re = state.reincarnation;
      const inSettlement = !!c?.dead && !!re;
      const keptCost = re ? re.keepsakes.reduce((sum, k) => sum + (re.keepsakeCandidates.find((x) => x.kind === k.kind && x.id === k.id)?.cost ?? 0), 0) : 0;
      const entryCost = re?.entryTechniqueId ? ((re.entryTechniqueCandidates ?? []).find((x) => x.id === re.entryTechniqueId)?.cost ?? 0) : 0;
      const availableLegacy = c && re ? Math.max(0, c.legacyPoints + re.legacyEarned + (re.regretLegacy ?? 0) + (re.tianjiGiftLegacy ?? 0) - keptCost - entryCost) : 0;
      const ch = state.challenge ?? { goalId: "", status: "", startLifeNo: 0, shardsBase: 0, peakRealm: 0, coreDone: false, tradesUsed: 0, pendingPack: false, finishedLifeNo: 0 };
      const goal = ch.goalId ? challengeGoalById(ch.goalId) : undefined;
      const running = ch.status === "running";
      const runLife = running && c ? Math.max(1, c.lifeNo - ch.startLifeNo + 1) : 0;
      const supplyHave = (key: string): number => {
        if (key === "shards") return Math.max(0, (state.mainline?.shards ?? 0) - ch.shardsBase);
        if (key === "camp") return camp.level;
        if (key === "points") return state.reincarnationPoints ?? 0;
        if (key === "realm") return Math.max(ch.peakRealm, c?.realmIdx ?? 0);
        return 0;
      };
      const a = state.ascension ?? {
        ascended: false, ascendedLife: 0, choice: "", crystals: 0, facilities: {} as Record<string, number>,
        disciples: 0, foundation: 0, sanctuaryEntered: false, revivalProgress: 0, counterattacks: 0,
        spiritHurtUntilWorldMonth: 0, exploreCount: 0,
      };
      const A = F.ascension;
      const chapterStage = !a.ascended ? 0 : a.counterattacks >= 1 ? 4 : a.sanctuaryEntered ? 3 : Object.values(a.facilities).some((v) => v >= 1) ? 2 : 1;
      let gross = 0;
      for (const f of A.facilities) gross += (a.facilities[f.id] ?? 0) * f.yieldPerLevel;
      gross += a.disciples * A.discipleYield;
      if (a.foundation > 0) gross = Math.floor(gross * (1 + A.foundationYieldPct / 100));
      const upkeep = a.disciples * A.discipleUpkeep;
      const facLevels = A.facilities.reduce((sum, f) => sum + (a.facilities[f.id] ?? 0), 0);
      const S = A.sanctuary;
      return {
        camp: {
          level: camp.level, maxLevel: F.camp.levels.length, invested: camp.invested,
          startStones: campNow.startStones, startCult: campNow.startCult,
          nextLevel: campNextRow?.level ?? 0, nextCost: campNextRow?.costLegacy ?? 0,
          nextStartStones: campNextRow?.startStones ?? 0, nextStartCult: campNextRow?.startCult ?? 0,
          inSettlement, availableLegacy,
          canInvest: inSettlement && !!campNextRow && campNextRow.costLegacy <= availableLegacy,
        },
        challenge: {
          status: ch.status, goalId: ch.goalId, goalName: goal?.name ?? "", goalDesc: goal?.desc ?? "",
          livesLimit: goal?.lives ?? 0, runLife,
          livesLeft: running && goal ? Math.max(0, goal.lives - runLife) : 0,
          coreDone: ch.coreDone, tradesUsed: ch.tradesUsed, pendingPack: ch.pendingPack,
          coreName: F.challenge.coreName, coreRewardLegacy: F.challenge.coreRewardLegacy,
          goals: F.challenge.goals.map((g) => ({ id: g.id, name: g.name, desc: g.desc, lives: g.lives })),
          supplies: F.challenge.supplies.map((s) => {
            const have = supplyHave(s.key);
            return { key: s.key, label: s.label, need: s.need, have, met: have >= s.need };
          }),
          packs: F.challenge.tradePacks.map((p) => ({ id: p.id, name: p.name, desc: p.desc })),
        },
        tiandao: {
          reqRealmIdx: F.tiandao.reqRealmIdx,
          prevRealmOk: false,
          current: (() => {
            const m = c?.tiandaoModifierId ? tiandaoModifierById(c.tiandaoModifierId) : undefined;
            return m ? { id: m.id, name: m.name, desc: m.desc, fightBonus: m.fightBonus, cultPct: m.cultPct, explorePct: m.explorePct } : null;
          })(),
        },
        ascension: {
          ascended: a.ascended, ascendedLife: a.ascendedLife,
          canAscend: !!c && !c.dead && !a.ascended && c.realmIdx >= A.reqRealmIdx,
          reqRealmIdx: A.reqRealmIdx,
          choice: a.choice, carryRatePct: A.carryRatePct, carryCap: A.carryCap,
          carryPreview: c ? Math.min(A.carryCap, Math.floor(c.stones * A.carryRatePct / 100)) : 0,
          leaveFoundation: A.leaveFoundation, foundationYieldPct: A.foundationYieldPct, foundation: a.foundation,
          crystals: a.crystals, gainMultiplierPct: A.gainMultiplierPct, hurtMonths: A.hurtMonths,
          hurtLeft: Math.max(0, a.spiritHurtUntilWorldMonth - state.worldMonths),
          chapterStage,
          chapters: A.chapters.map((chp, i) => ({
            title: chp.title,
            text: i <= chapterStage ? chp.text : "",
            unlocked: i <= chapterStage,
          })),
          rules: [...A.rules],
          facilities: A.facilities.map((f) => {
            const level = a.facilities[f.id] ?? 0;
            return { id: f.id, name: f.name, desc: f.desc, level, cost: f.baseCost * (level + 1), yieldNow: f.yieldPerLevel * level };
          }),
          disciples: a.disciples, discipleCost: A.discipleCost,
          discipleCap: A.discipleBaseCap + facLevels,
          monthlyGross: gross, monthlyUpkeep: upkeep, monthlyNet: gross - upkeep,
          sanctuary: {
            name: S.name, desc: S.desc, entered: a.sanctuaryEntered,
            progress: a.revivalProgress, progressCap: S.progressCap, shelterPerMonth: S.shelterPerMonth,
            perLifeText: `每走完一世 +${S.perLifeBase} + 该世境界序号×${S.perLifePerRealm}`,
            counterCost: S.counterCost, counterReward: S.counterReward,
            counterattacks: a.counterattacks,
            canCounterattack: a.sanctuaryEntered && a.revivalProgress >= S.progressCap,
          },
          locations: A.locations.map((l) => ({
            id: l.id, name: l.name, desc: l.desc, dc: l.dc,
            effDc: Math.max(5, l.dc - Math.floor((c?.sense ?? 0) / 10)),
            gainText: `仙晶 ${Math.floor(l.gainMin * A.gainMultiplierPct / 100)}–${Math.floor(l.gainMax * A.gainMultiplierPct / 100)}`,
          })),
        },
      };
    })(),
    sectEstate: (() => {
      const estateCfg = SECT_ESTATE;
      const disciples = c?.disciples ?? [];
      const treasures = c?.treasures ?? {};
      const buildingDef = c?.treasureBuild ? treasureSiteById(c.treasureBuild.id) : undefined;
      const zonesTotal = c ? cultivationZonesOf(state, c).reduce((acc, z) => acc * (1 + z.pct / 100), 1) : 1;
      return {
        rosterCap: c ? rosterCapOf(c) : estateCfg.disciples.rosterCap,
        recruitStones: estateCfg.disciples.recruitStones,
        recruitContrib: estateCfg.disciples.recruitContrib,
        affiliation: !c ? "" : c.sectRankId && c.locationId === "sect" ? "sect" : c.ownSect && c.locationId === "cave" ? "own" : "",
        directions: estateCfg.disciples.directions.map((d) => ({
          id: d.id, name: d.name, cultMult: d.cultMult,
          yieldText: d.yieldKind === "none" ? "不事营生" : d.yieldKind === "contrib" ? `外务月产贡献约 ${d.yieldPerMonth}` : `营生月缴灵石约 ${d.yieldPerMonth}`,
        })),
        disciples: disciples.map((d) => ({
          id: d.id, name: d.name,
          aptitudeName: discipleAptitudeById(d.aptitudeId)?.name ?? d.aptitudeId,
          specialty: d.specialty,
          direction: d.direction,
          directionName: discipleDirectionById(d.direction)?.name ?? d.direction,
          cult: Math.floor(d.cult),
          realmName: realmsFor(state.settings)[discipleRealmIdxFor(d.cult)]?.name ?? "炼气",
          ageYears: Math.floor(d.ageMonths / 12),
          lifespanYears: d.lifespanYears,
          inSquad: (c?.squad ?? []).includes(d.id),
          injuredMonthsLeft: c ? Math.max(0, (c.discipleInjuries?.[d.id] ?? 0) - c.totalMonths) : 0,
          // 第 31 批 U-173/U-177：差遣状态（未差遣为 null）
          // 与两种差遣按该弟子境界现算的预期收益/生还率。
          mission: d.mission && c ? {
            kind: d.mission.kind,
            monthsLeft: Math.max(0, d.mission.until - c.totalMonths),
            stones: d.mission.stones,
          } : null,
          errandStones: estateCfg.missions.errand.stonesBase + estateCfg.missions.errand.stonesPerRealm * discipleRealmIdxFor(d.cult),
          realmStones: estateCfg.missions.realm.stonesBase + estateCfg.missions.realm.stonesPerRealm * discipleRealmIdxFor(d.cult),
          realmSurvivePct: Math.min(estateCfg.missions.realm.surviveCapPct, estateCfg.missions.realm.surviveBasePct + estateCfg.missions.realm.survivePerRealmPct * discipleRealmIdxFor(d.cult)),
          // 第 32 批 U-180：人情值与援手状态（与服务端
          // fellowAidBonus 同口径：达门槛即援手生效）。
          favor: c?.discipleFavors?.[d.id] ?? 0,
          favorAiding: (c?.discipleFavors?.[d.id] ?? 0) >= estateCfg.favors.aidThreshold,
          // 第 33 批 U-195/U-197：辈分与值年执事（派生量，
          // 与 termStewardOf 同源）、派驻状态与派驻月产出
          // （与 stationYieldOf 同源，结算前明示）。
          gen: discipleGenerationOf(d),
          genLabel: generationLabelOf(discipleGenerationOf(d)),
          isSteward: !!c && termStewardOf(c)?.id === d.id,
          stationed: !!d.stationed,
          stationStones: c ? stationYieldOf(c, d) : 0,
          // 第 34 批：U-200 忠诚（缺失 = 满值）、U-208 犯戒
          // 记账（待审标记/累计回数/所犯戒律名）与罚闭关余月。
          loyalty: d.loyalty ?? estateCfg.ledger.loyaltyMax,
          infractions: d.infractions ?? 0,
          pendingTrial: !!d.pendingTrial,
          preceptName: estateCfg.precepts.list.find((p) => p.id === d.lastPreceptId)?.name ?? "",
          secludedMonthsLeft: c ? Math.max(0, (d.secludedUntil ?? 0) - c.totalMonths) : 0,
          // 第 37 批 U-232：代工状态（与月结结算同源）。
          craftTask: d.craftTask && c ? { kind: d.craftTask.kind, monthsLeft: Math.max(0, d.craftTask.until - c.totalMonths) } : null,
        })),
        // 第 37 批 U-231：聚灵阵现状（等级/下一级价/加成现算）。
        spiritArray: {
          level: c?.spiritArrayLevel ?? 0,
          maxLevel: estateCfg.spiritArray.maxLevel,
          nextCost: (c?.spiritArrayLevel ?? 0) < estateCfg.spiritArray.maxLevel ? (estateCfg.spiritArray.costStones[c?.spiritArrayLevel ?? 0] ?? 0) : 0,
          growthPct: (c?.spiritArrayLevel ?? 0) * estateCfg.spiritArray.growthPctPerLevel,
          yieldPct: (c?.spiritArrayLevel ?? 0) * estateCfg.spiritArray.yieldPctPerLevel,
          craftMonths: estateCfg.discipleCraft.months,
        },
        // 第 31 批：弟子差遣配置（U-173 办差 / U-177 下秘境）
        // 与青云专属动作（U-168）的静态整形。
        missions: {
          errand: {
            name: estateCfg.missions.errand.name, months: estateCfg.missions.errand.months,
            costStones: estateCfg.missions.errand.costStones, desc: estateCfg.missions.errand.desc,
          },
          realm: {
            name: estateCfg.missions.realm.name, months: estateCfg.missions.realm.months,
            costStones: estateCfg.missions.realm.costStones, desc: estateCfg.missions.realm.desc,
          },
        },
        special: {
          name: estateCfg.special.name, desc: estateCfg.special.desc,
          cultGain: estateCfg.special.cultGain, contribGain: estateCfg.special.contribGain,
          prestigeGain: estateCfg.special.prestigeGain,
          doneThisYear: !!c && !!c.sectEvents && c.sectEvents.lastSpecialYear === c.actionYear,
          canDo: !!c && !!c.sectRankId && c.locationId === "sect",
        },
        squad: {
          size: c?.squad?.length ?? 0,
          maxMembers: estateCfg.squad.maxMembers,
          bonus: c ? squadCombatBonusOf(c) : 0,
          bonusCap: estateCfg.squad.bonusCap,
        },
        grounds: (() => {
          const gb = estateCfg.grounds;
          const builtMap = c?.grounds ?? {};
          const buildingDef = c?.groundsBuild ? groundBuildingById(c.groundsBuild.id) : undefined;
          return {
            maxPlots: gb.maxPlots,
            plotsUsed: Object.keys(builtMap).length,
            buildings: gb.buildings.map((b) => ({
              id: b.id, name: b.name, desc: b.desc, effectText: b.effectText,
              costStones: b.costStones, buildMonths: b.buildMonths,
              built: (builtMap[b.id] ?? 0) > 0,
              building: c?.groundsBuild?.id === b.id,
            })),
            building: c?.groundsBuild && buildingDef
              ? { name: buildingDef.name, monthsLeft: Math.max(0, c.groundsBuild.readyTotalMonths - c.totalMonths) }
              : null,
            prisoners: (c?.groundsPrisoners ?? []).map((id) => ({ id, name: enemyById(id)?.name ?? id })),
          };
        })(),
        activities: (() => {
          const ev = c?.sectEvents;
          const acts = estateCfg.activities;
          const year = c?.actionYear ?? 1;
          const rankIdx = c ? SECT_RANKS.findIndex((r) => r.id === c.sectRankId) : -1;
          const swordInvite = !!c && !!c.sectRankId && (c.sectContrib >= acts.swordMeet.inviteContrib || rankIdx >= acts.swordMeet.inviteRankIdx);
          const fromIdx = SECT_RANKS.findIndex((r) => r.id === acts.innerTrial.fromRankId);
          return {
            year,
            tournamentDone: !!ev && ev.lastTournamentYear === year,
            tournamentRounds: acts.tournament.rounds,
            swordInvite,
            swordDone: !!ev && ev.lastSwordYear === year,
            swordInviteText: `凭请柬入场：宗门贡献 ≥ ${acts.swordMeet.inviteContrib} 或位阶达${SECT_RANKS[acts.swordMeet.inviteRankIdx]?.name ?? "内门"}`,
            flowerOpen: (year - 1) % acts.flowerMeet.cycleYears === 0,
            flowerDone: !!ev && ev.lastFlowerYear === year,
            flowerPoints: ev?.flowerPoints ?? 0,
            flowerExchangeContribPerPoint: acts.flowerMeet.exchangeContribPerPoint,
            flowerCycleYears: acts.flowerMeet.cycleYears,
            innerTrialState: !c || !c.sectRankId ? "noSect" : rankIdx > fromIdx ? "alreadyInner" : rankIdx < fromIdx ? "tooLow" : ev && ev.lastTrialYear === year ? "doneThisYear" : "open",
            rankBoard: (ev?.rankBoard ?? []).map((r, i) => ({
              position: i + 1, name: r.name, power: r.power,
              monthlyStones: rankMonthlyStonesFor(i + 1),
              isPlayer: (ev?.rankPosition ?? 0) === i + 1,
            })),
            rankPosition: ev?.rankPosition ?? 0,
            rankMonthlyStones: ev && ev.rankPosition > 0 ? rankMonthlyStonesFor(ev.rankPosition) : 0,
          };
        })(),
        // 第 30 批：宗门大战整形（U-155/U-156/U-157/U-158）——
        // 全部现读存档与配置整形，届年/去重/门槛口径与
        // actions-batch30 的服务端守卫同源。
        wars: (() => {
          const ev = c?.sectEvents;
          const w = estateCfg.wars;
          const year = c?.actionYear ?? 1;
          const myBranch = w.branchMeet.branches.find((b) => b.id === (ev?.branchId ?? ""));
          return {
            prestige: ev?.sectPrestige ?? w.sectWar.prestigeBase,
            prestigeCap: w.sectWar.prestigeCap,
            grandOpen: (year - 1) % w.grandMeet.cycleYears === 0,
            grandDone: !!ev && ev.lastGrandYear === year,
            grandCycleYears: w.grandMeet.cycleYears,
            grandRounds: w.grandMeet.rounds,
            branchId: ev?.branchId ?? "",
            branchName: myBranch?.name ?? "",
            branches: w.branchMeet.branches.map((b) => ({
              id: b.id, name: b.name,
              prestige: ev?.branchPrestige?.[b.id] ?? 0,
              isMine: (ev?.branchId ?? "") === b.id,
            })),
            branchOpen: (year - 1) % w.branchMeet.cycleYears === 0,
            branchDone: !!ev && ev.lastBranchYear === year,
            branchCycleYears: w.branchMeet.cycleYears,
            branchRounds: w.branchMeet.rounds,
            warModes: w.sectWar.modes.map((m) => ({
              id: m.id, name: m.name, desc: m.desc, cycleYears: m.cycleYears,
              open: (year - 1) % m.cycleYears === 0,
              done: !!ev && ev.lastWarYears?.[m.id] === year,
              winPrestige: m.winPrestige, losePrestige: m.losePrestige,
            })),
            demonState: !c || !c.sectRankId ? "noSect" : ev?.demonWarOutcome ? "done" : c.realmIdx < w.demonWar.minRealmIdx ? "locked" : "open",
            demonMinRealmName: realmsFor(state.settings)[w.demonWar.minRealmIdx]?.name ?? "",
            demonRounds: w.demonWar.rounds,
          };
        })(),
        // 第 30 批：流派与传功整形（U-159/U-160/U-163）——可学
        // 列表 = 本流派功法池 ∪ 青云专属功法池，逐门带品阶解
        // 锁境界与贡献价、与服务端 sectTeach 守卫同口径；未达
        // 境界者在服务端不可学（列表里标 lockedRealm）。
        school: (() => {
          const cur = c?.sectSchoolId ? SECT_SCHOOLS.schools.find((s) => s.id === c.sectSchoolId) : undefined;
          const poolIds: { id: string; source: string }[] = [];
          if (cur) for (const id of cur.techniqueIds) poolIds.push({ id, source: "school" });
          for (const id of SECT_ARCHIVE.routeTechniqueIds) if (!poolIds.some((p) => p.id === id)) poolIds.push({ id, source: "sect" });
          return {
            currentId: c?.sectSchoolId ?? "",
            currentName: cur?.name ?? "",
            schools: SECT_SCHOOLS.schools.map((s) => ({
              id: s.id, name: s.name, desc: s.desc,
              bonusText: s.channel === "rest" ? `休整回复 +${s.restHealPct}%` : `${s.channel === "combat" ? "斗法" : s.channel === "explore" ? "探索" : "突破"}判定 +${s.bonus}`,
              techniqueNames: s.techniqueIds.map((id) => techById(id)?.name ?? id),
              isMine: (c?.sectSchoolId ?? "") === s.id,
            })),
            teach: poolIds.flatMap(({ id, source }) => {
              const t = techById(id);
              if (!t) return [];
              const minRealm = teachMinRealmFor(t.grade);
              const realmMet = !!c && c.realmIdx >= minRealm;
              // 第 31 批 U-175：传功价带位阶特权折扣（与服务端
              // sectTeach 结算同源 sectTeachCostFor）。
              const cost = c ? sectTeachCostFor(c, t.grade) : teachContribFor(t.grade);
              const teachState = !c || !c.sectRankId ? "noSect"
                : c.techniqueId === t.id ? "current"
                : c.techniqueId ? "slotTaken"
                : !realmMet ? "lockedRealm"
                : techniqueBlockedByNoRoot(c, t) ? "blockedRoot"
                : techniqueBlockedByOrigin(c, t) ? "blockedOrigin"
                : c.sectContrib < cost ? "lackContrib"
                : "open";
              return [{
                id: t.id, name: t.name, desc: t.desc, grade: t.grade,
                source, minRealmName: realmsFor(state.settings)[minRealm]?.name ?? "",
                realmMet, contribCost: cost, state: teachState,
              }];
            }),
          };
        })(),
        treasures: estateCfg.treasures.map((t) => ({
          id: t.id, name: t.name, desc: t.desc,
          level: treasures[t.id] ?? 0, maxLevel: t.maxLevel,
          costStones: t.costStones, buildMonths: t.buildMonths, cultPctPerLevel: t.cultPctPerLevel,
          building: c?.treasureBuild?.id === t.id,
        })),
        building: c?.treasureBuild && buildingDef
          ? { name: buildingDef.name, monthsLeft: Math.max(0, c.treasureBuild.readyTotalMonths - c.totalMonths) }
          : null,
        ownSect: c?.ownSect ? {
          name: c.ownSect.name,
          upkeepPerMonth: estateCfg.ownSect.upkeepPerMonth,
          arrears: c.ownSect.arrears,
          campaigns: c.ownSect.campaigns,
          campaignReadyInMonths: Math.max(0, estateCfg.ownSect.campaignCooldownMonths - (c.totalMonths - c.ownSect.lastCampaignTotalMonths)),
          power: ownSectPowerOf(c),
        } : null,
        sectWorld: (() => {
          const W = SECT_WORLD;
          const mode = c ? ownSectModeOf(c) : "";
          const tier = c?.ownSect?.tier ?? 1;
          const net = c?.sectNetwork;
          const granary = c?.sectGranary;
          const disciples = c?.disciples ?? [];
          const yieldText = (b: (typeof W.branches.defs)[number]) => [
            b.yieldStonesPerMonth > 0 ? `灵石 ${b.yieldStonesPerMonth}/月` : "",
            b.yieldFoodPerMonth > 0 ? `粮草 ${b.yieldFoodPerMonth}/月` : "",
            b.yieldMaterialsPerMonth > 0 ? `材料 ${b.yieldMaterialsPerMonth}/月` : "",
            (b.yieldContribPerMonth ?? 0) > 0 ? `贡献 ${b.yieldContribPerMonth}/月` : "",
          ].filter(Boolean).join(" · ");
          return {
            mode, tier,
            tierName: mode === "grand" ? (W.grand.tierNames[tier - 1] ?? "") : "",
            precept: c?.ownSect?.precept ?? "",
            foundingToken: c?.foundingToken ?? 0,
            tokenStones: W.grand.tokenStones, tokenLegacyPoints: W.grand.tokenLegacyPoints,
            grandMinRealmIdx: W.grand.minRealmIdx,
            nextTierCost: tier < W.grand.tierNames.length ? (W.grand.tierCostStones[tier] ?? 0) : 0,
            nextTierDisciplesNeed: tier < W.grand.tierNames.length ? (W.grand.tierDisciplesNeed[tier] ?? 0) : 0,
            soloFoundStones: W.solo.foundStones, soloExpandStones: W.solo.expandStones,
            recruitRealmIdx: W.solo.recruitRealmIdx, preceptRealmIdx: W.solo.preceptRealmIdx,
            offeringRealmIdx: W.solo.offeringRealmIdx,
            branches: W.branches.defs.map((b) => ({
              id: b.id, name: b.name, kind: b.kind, desc: b.desc,
              costStones: b.costStones, upkeepPerMonth: b.upkeepPerMonth,
              yieldText: yieldText(b),
              opened: (c?.sectBranches ?? []).some((x) => x.id === b.id),
            })),
            branchCap: c ? sectBranchCapOf(c) : 0,
            granary: {
              food: granary?.food ?? 0, materials: granary?.materials ?? 0,
              deficit: granary?.deficit ?? false,
              foodNeedPerMonth: disciples.length * W.granary.foodPerDisciplePerMonth,
              materialsNeedPerMonth: W.granary.materialsBasePerMonth + (c?.sectBranches?.length ?? 0) * W.granary.materialsPerBranchPerMonth,
              buyFoodStones: W.granary.buyFoodStones, buyMaterialsStones: W.granary.buyMaterialsStones,
              posts: W.granary.posts.map((p) => {
                const holder = c ? sectPostHolderOf(c, p.id) : null;
                return {
                  id: p.id, name: p.name, desc: p.desc, effectText: p.effectText,
                  holderId: holder?.id ?? "", holderName: holder?.name ?? "",
                };
              }),
            },
            homestead: {
              claimed: state.homestead?.claimed ?? false,
              claimStones: W.homestead.claimStones,
              prosperity: c?.homesteadLife?.prosperity ?? 0,
              prosperityTarget: homesteadProsperityTargetOf(state),
              retainers: c?.homesteadLife?.retainers ?? 0,
              retainerCap: homesteadRetainerCapOf(state),
              facilities: W.homestead.facilities.map((f) => ({
                id: f.id, name: f.name, desc: f.desc, costStones: f.costStones,
                prosperity: f.prosperity, yieldStonesPerMonth: f.yieldStonesPerMonth,
                built: (state.homestead?.facilities?.[f.id] ?? 0) > 0,
              })),
            },
            createdTechs: (c?.createdTechs ?? []).map((t) => ({
              id: t.id, name: t.name, power: t.power,
              basedOnNames: t.basedOn.map((id) => techById(id)?.name ?? id),
            })),
            signatureTechId: c?.sectSignature ?? "",
            learnedTechs: (c ? learnedTechniqueIdsOf(c) : []).map((id) => ({ id, name: techById(id)?.name ?? id })),
            createTechCost: W.createTech.costStones, createTechMinRealmIdx: W.createTech.minRealmIdx,
            camp: net?.camp ?? "",
            camps: W.camps.defs.map((d) => ({ id: d.id, name: d.name, desc: d.desc })),
            factions: W.network.factions.map((f) => {
              const relation = net?.relations[f.id] ?? 0;
              return {
                id: f.id, name: f.name, kind: f.kind, desc: f.desc, camp: f.camp,
                relation, tier: factionTierOf(relation),
                stance: net?.stances[f.id] ?? "",
                favorCostStones: f.favorCostStones,
                benefitText: f.benefitKind === "stones" ? `灵石 +${f.benefitPerMonth}/月` : f.benefitKind === "contrib" ? `贡献 +${f.benefitPerMonth}/月` : `宗门声望 +${f.benefitPerMonth}/月`,
                giftReadyInMonths: Math.max(0, W.network.giftCooldownMonths - ((c?.totalMonths ?? 0) - (net?.lastGift[f.id] ?? -W.network.giftCooldownMonths))),
                raidReadyInMonths: Math.max(0, W.network.raidCooldownMonths - ((c?.totalMonths ?? 0) - (net?.lastRaid[f.id] ?? -W.network.raidCooldownMonths))),
                raidRewardStones: f.raidRewardStones,
              };
            }),
            giftStones: W.network.giftStones, friendNeedRelation: W.network.friendNeedRelation,
            powers: W.powers.defs.map((p) => ({
              id: p.id, name: p.name, desc: p.desc,
              rivalName: W.powers.defs.find((x) => x.id === p.rivalId)?.name ?? "",
              rep: c?.powerReps[p.id] ?? 0,
              tier: powerTierOf(c?.powerReps[p.id] ?? 0),
              aidReadyInMonths: Math.max(0, W.powers.aidCooldownMonths - ((c?.totalMonths ?? 0) - (net?.lastAid[p.id] ?? -W.powers.aidCooldownMonths))),
            })),
            powerGiftStones: W.powers.giftStones, powerAidStones: W.powers.aidStones,
            powerAidMinRealmIdx: W.powers.aidMinRealmIdx,
          };
        })(),
        sectExpansion: (() => {
          const X = SECT_EXPANSION;
          const exp = c?.sectExp;
          const net = c?.sectNetwork;
          const tier = exp?.dynastyTier ?? 0;
          const rank = exp?.courtRank ?? 0;
          return {
            creedId: exp?.creedId ?? "", creedPrestige: exp?.creedPrestige ?? 0,
            creedPrestigeCap: X.creeds.prestigeCap,
            joinStones: X.creeds.joinStones, creedMinRealmIdx: X.creeds.minRealmIdx,
            creeds: X.creeds.defs.map((d) => ({ id: d.id, name: d.name, desc: d.desc })),
            contestStones: X.creeds.contestStones,
            relics: X.creeds.relics.map((r) => {
              const owner = exp?.relicOwners[r.id] ?? r.guardianFactionId;
              return {
                id: r.id, name: r.name, desc: r.desc,
                guardianName: sectFactionById(r.guardianFactionId)?.name ?? "",
                owner, yieldStonesPerMonth: r.yieldStonesPerMonth,
                contestReadyInMonths: Math.max(0, X.creeds.contestCooldownMonths - ((c?.totalMonths ?? 0) - (exp?.lastContest[r.id] ?? -X.creeds.contestCooldownMonths))),
              };
            }),
            islands: X.islands.defs.map((d) => ({
              id: d.id, name: d.name, desc: d.desc, mode: d.mode,
              allyName: d.allyFactionId ? (sectFactionById(d.allyFactionId)?.name ?? "") : "",
              allyRelation: d.allyFactionId ? (net?.relations[d.allyFactionId] ?? 0) : 0,
              allianceNeedRelation: X.islands.allianceNeedRelation,
              costStones: d.costStones, needDisciples: d.needDisciples,
              yieldStonesPerMonth: d.yieldStonesPerMonth,
              occupied: (exp?.islands ?? []).includes(d.id),
            })),
            daoFounded: state.daoField?.founded ?? false,
            daoFoundStones: X.daoField.foundStones, daoFoundMinRealmIdx: X.daoField.foundMinRealmIdx,
            daoListeners: exp?.daoListeners ?? 0, daoListenerCap: X.daoField.listenerCap,
            daoCovenant: exp?.daoCovenant ?? false,
            covenantNeedListeners: X.daoField.covenantNeedListeners,
            covenantStonesPerMonth: X.daoField.covenantStonesPerMonth,
            preachStones: X.daoField.preachStones,
            preachReadyInMonths: Math.max(0, X.daoField.preachCooldownMonths - ((c?.totalMonths ?? 0) - (exp?.lastPreachMonth ?? -X.daoField.preachCooldownMonths))),
            dynastyTier: tier,
            dynastyTierName: tier > 0 ? (X.dynasty.tierNames[tier - 1] ?? "") : "",
            dynastyMerit: exp?.dynastyMerit ?? 0,
            dynastyFoundStones: X.dynasty.foundStones,
            dynastyNextCost: tier >= 1 && tier < X.dynasty.tierNames.length ? (X.dynasty.tierCostStones[tier] ?? 0) : 0,
            dynastyNextMeritNeed: tier >= 1 && tier < X.dynasty.tierNames.length ? (X.dynasty.tierMeritNeed[tier] ?? 0) : 0,
            dynastyYieldPerMonth: tier * X.dynasty.yieldPerTierPerMonth,
            courtRank: rank,
            courtRankName: rank > 0 ? (X.court.rankNames[rank - 1] ?? "") : "",
            courtMerit: exp?.courtMerit ?? 0,
            courtMinRealmIdx: X.court.minRealmIdx,
            courtNextMeritNeed: rank >= 1 && rank < X.court.rankNames.length ? (X.court.rankMeritNeed[rank] ?? 0) : 0,
            courtSalaryPerMonth: rank * X.court.salaryPerRankPerMonth,
          };
        })(),
        foundStones: estateCfg.ownSect.foundStones,
        foundMinRealmName: realmsFor(state.settings)[estateCfg.ownSect.minRealmIdx]?.name ?? "筑基",
        canFound: !!c && !c.ownSect && c.realmIdx >= estateCfg.ownSect.minRealmIdx && c.stones >= estateCfg.ownSect.foundStones,
        panel: {
          caveLevel: c?.caveLevel ?? 0,
          farmLevelName: c ? craftLevelDefFor(c.craftUses?.farm ?? 0).name : "",
          manorLevel: manorLevelOf(state),
          treasuresCultPct: c ? treasuresCultPctOf(c) : 0,
          zonesTotalPct: Math.round((zonesTotal - 1) * 100),
          actionPointsRemaining: c ? Math.max(0, Math.min(ACTION_POINTS.annualCap, Math.floor(c.actionPoints ?? ACTION_POINTS.annualCap))) : ACTION_POINTS.annualCap,
          actionPointsAnnual: ACTION_POINTS.annualCap,
        },
        // 第 32 批：师承与传承整形（U-171/U-172/U-178/
        // U-179/U-180/U-186/U-188/U-183）——全部现读存档与
        // 配置整形，门槛/去重口径与 actions-batch32 同源。
        legacy: (() => {
          const ev = c?.sectEvents;
          const branchDef = ev?.branchId ? estateCfg.wars.branchMeet.branches.find((b) => b.id === ev.branchId) : undefined;
          const masterBranch = ev?.masterId ? estateCfg.wars.branchMeet.branches.find((b) => b.id === ev.masterId) : undefined;
          const shownBranch = masterBranch ?? branchDef;
          const ment = estateCfg.mentorship;
          const rankIdx = c ? SECT_RANKS.findIndex((r) => r.id === c.sectRankId) : -1;
          const champ = estateCfg.champion;
          const facBuildingDef = c?.facilityBuild ? estateCfg.facilities.find((f) => f.id === c.facilityBuild?.id) : undefined;
          const kindLabel = (kind: string) => kind === "cult" ? "修炼" : CRAFT_SKILLS.kinds[kind as keyof typeof CRAFT_SKILLS.kinds]?.label ?? kind;
          return {
            mentorship: {
              desc: ment.desc,
              minContrib: ment.minContrib,
              minRealmName: realmsFor(state.settings)[ment.minRealmIdx]?.name ?? "",
              branchId: ev?.branchId ?? "",
              branchName: branchDef?.name ?? "",
              masterName: shownBranch?.masterName ?? "",
              masterTitle: shownBranch?.masterTitle ?? "",
              apprenticed: !!ev?.masterId,
              canApprentice: !!c && !!c.sectRankId && !!branchDef && !ev?.masterId && c.sectContrib >= ment.minContrib && c.realmIdx >= ment.minRealmIdx,
              consultDoneThisYear: !!ev && !!c && ev.lastConsultYear === c.actionYear,
              consultCultGain: ment.consultCultBase + ment.consultCultPerRealm * (c?.realmIdx ?? 0),
              consultContrib: ment.consultContrib,
              techniques: (shownBranch?.techniqueIds ?? []).flatMap((tid) => {
                const t = techById(tid);
                if (!t) return [];
                const minRealm = teachMinRealmFor(t.grade);
                const realmMet = !!c && c.realmIdx >= minRealm;
                const cost = c ? sectTeachCostFor(c, t.grade) : teachContribFor(t.grade);
                const tState = !c || !c.sectRankId ? "noSect"
                  : !ev?.masterId ? "noMaster"
                  : c.techniqueId === t.id ? "current"
                  : c.techniqueId ? "slotTaken"
                  : !realmMet ? "lockedRealm"
                  : techniqueBlockedByNoRoot(c, t) ? "blockedRoot"
                  : techniqueBlockedByOrigin(c, t) ? "blockedOrigin"
                  : c.sectContrib < cost ? "lackContrib"
                  : "open";
                return [{ id: t.id, name: t.name, grade: t.grade, minRealmName: realmsFor(state.settings)[minRealm]?.name ?? "", realmMet, contribCost: cost, state: tState }];
              }),
            },
            favors: {
              desc: estateCfg.favors.desc,
              giftStones: estateCfg.favors.giftStones, giftFavor: estateCfg.favors.giftFavor,
              helpFavor: estateCfg.favors.helpFavor, cap: estateCfg.favors.cap,
              aidThreshold: estateCfg.favors.aidThreshold,
              aidCombatBonus: estateCfg.favors.aidCombatBonus, aidExploreBonus: estateCfg.favors.aidExploreBonus,
              aidActive: !!c && (c.disciples ?? []).some((d) => (c.discipleFavors?.[d.id] ?? 0) >= estateCfg.favors.aidThreshold),
            },
            rebuild: {
              siteName: estateCfg.rebuild.siteName, desc: estateCfg.rebuild.desc,
              takeoverStones: estateCfg.rebuild.takeoverStones,
              taken: !!c?.ruinedSect,
              prosperity: c?.ruinedSect?.prosperity ?? 0,
              prosperityCap: estateCfg.rebuild.prosperityCap,
              monthlyIncome: Math.floor((c?.ruinedSect?.prosperity ?? 0) / estateCfg.rebuild.incomeDivisor),
              completed: !!c?.ruinedSect?.completed,
              rewardLegacyPoints: estateCfg.rebuild.rewardLegacyPoints,
              rewardStones: estateCfg.rebuild.rewardStones,
              builds: estateCfg.rebuild.builds.map((b) => ({
                id: b.id, name: b.name, desc: b.desc, costStones: b.costStones, prosperity: b.prosperity,
                built: (c?.ruinedSect?.builds[b.id] ?? 0) > 0,
              })),
            },
            facilities: {
              building: c?.facilityBuild && facBuildingDef
                ? { name: facBuildingDef.name, monthsLeft: Math.max(0, c.facilityBuild.readyTotalMonths - c.totalMonths) }
                : null,
              list: estateCfg.facilities.map((f) => ({
                id: f.id, name: f.name, desc: f.desc, kind: f.kind, kindLabel: kindLabel(f.kind),
                level: c?.facilities?.[f.id] ?? 0, maxLevel: f.maxLevel, pctPerLevel: f.pctPerLevel,
                costStones: f.costStones, buildMonths: f.buildMonths,
                building: c?.facilityBuild?.id === f.id,
              })),
            },
            craftPosts: {
              desc: estateCfg.craftPosts.desc,
              currentId: c?.craftPostId ?? "",
              currentName: estateCfg.craftPosts.posts.find((p) => p.id === (c?.craftPostId ?? ""))?.name ?? "",
              posts: estateCfg.craftPosts.posts.map((p) => {
                const myLevel = c ? craftLevelFor(c, p.craftKind) : 1;
                return {
                  id: p.id, name: p.name, craftKind: p.craftKind,
                  craftKindName: CRAFT_SKILLS.kinds[p.craftKind as keyof typeof CRAFT_SKILLS.kinds]?.label ?? p.craftKind,
                  minLevel: p.minLevel, myLevel, levelMet: myLevel >= p.minLevel,
                  rankName: sectRankById(p.rankId)?.name ?? p.rankId,
                  stipendBonus: p.stipendBonus, taskContrib: p.taskContrib, taskStones: p.taskStones,
                  held: (c?.craftPostId ?? "") === p.id,
                };
              }),
            },
            champion: {
              desc: champ.desc,
              minRankName: SECT_RANKS[champ.minRankIdx]?.name ?? "",
              minRealmName: realmsFor(state.settings)[champ.minRealmIdx]?.name ?? "",
              rounds: champ.rounds,
              eligible: !!c && !!c.sectRankId && rankIdx >= champ.minRankIdx && c.realmIdx >= champ.minRealmIdx && c.sectRankId !== champ.winRankId,
              doneThisYear: !!ev && !!c && ev.lastChampionYear === c.actionYear,
              isHoly: !!c && c.sectRankId === champ.winRankId,
              holyByContest: !!ev?.holyByContest,
              supportStones: champ.supportStones, supportContrib: champ.supportContrib,
            },
            tribeRevenge: c?.tribeFall ? {
              enemyId: c.tribeFall.enemyId, enemyName: c.tribeFall.enemyName,
              done: c.tribeFall.done, legacyPoints: estateCfg.tribeFall.legacyPoints,
              stonesLost: c.tribeFall.stonesLost ?? 0,
            } : null,
          };
        })(),
        // 第 33 批：世局与群像整形（状态读角色/跨世瓶颈记
        // 账、数值读配置——与服务端守卫和结算同源）。
        group: {
          shelter: {
            desc: estateCfg.shelter.desc,
            minRealmName: realmsFor(state.settings)[estateCfg.shelter.minRealmIdx]?.name ?? "",
            taskContribCost: estateCfg.shelter.taskContribCost,
            choice: c?.sectEvents?.shelterChoice ?? "",
            canDecide: !!c && !!c.sectRankId && !(c?.sectEvents?.shelterChoice ?? "") && c.realmIdx >= estateCfg.shelter.minRealmIdx,
            combatBonus: estateCfg.shelter.shelterCombatBonus,
            exploreBonus: estateCfg.shelter.shelterExploreBonus,
            bonusActive: !!c && !!c.sectRankId && c?.sectEvents?.shelterChoice === "stay",
            strifePrestigeLoss: estateCfg.shelter.strifePrestigeLoss,
            strifeMonths: estateCfg.shelter.strifeMonths,
          },
          heritage: {
            desc: estateCfg.declinedHeritage.desc,
            active: !!c?.declinedHeritage,
            done: !!c?.declinedHeritage?.done,
            step: c?.declinedHeritage?.step ?? 0,
            totalSteps: estateCfg.declinedHeritage.steps.length,
            nextStepName: c?.declinedHeritage && !c.declinedHeritage.done ? estateCfg.declinedHeritage.steps[c.declinedHeritage.step]?.name ?? "" : "",
            nextStepDesc: c?.declinedHeritage && !c.declinedHeritage.done ? estateCfg.declinedHeritage.steps[c.declinedHeritage.step]?.desc ?? "" : "",
            nextContribCost: c?.declinedHeritage && !c.declinedHeritage.done ? estateCfg.declinedHeritage.steps[c.declinedHeritage.step]?.contribCost ?? 0 : 0,
            techniqueNames: estateCfg.declinedHeritage.techniqueIds.map((id) => techById(id)?.name ?? id),
          },
          bottleneck: {
            desc: estateCfg.bottleneck.desc,
            active: !!state.sectStagnation?.active,
            bestRealmName: realmsFor(state.settings)[state.sectStagnation?.bestRealmIdx ?? 0]?.name ?? "",
            stagnantLives: state.sectStagnation?.stagnantLives ?? 0,
            threshold: estateCfg.bottleneck.stagnantLivesThreshold,
            yieldPenaltyPct: estateCfg.bottleneck.yieldPenaltyPct,
            opportunityStones: estateCfg.bottleneck.opportunityStones,
            opportunityDoneThisYear: !!c && !!c?.sectEvents && c.sectEvents.lastOpportunityYear === c.actionYear,
          },
          generations: {
            desc: estateCfg.generations.desc,
            yearsPerGeneration: estateCfg.generations.yearsPerGeneration,
            termYears: estateCfg.generations.termYears,
            shareBonusPct: estateCfg.generations.shareBonusPct,
            stewardName: c ? termStewardOf(c)?.name ?? "" : "",
          },
          rootTest: {
            desc: estateCfg.rootTest.desc,
            costStones: estateCfg.rootTest.costStones,
            newborns: estateCfg.rootTest.newborns,
            rootChancePct: estateCfg.rootTest.rootChancePct,
            doneThisYear: !!c && !!c?.sectEvents && c.sectEvents.lastRootTestYear === c.actionYear,
          },
          // 第 34 批：经营与传承整形（等级/账目读角色与跨世
          // 状态、数值读配置——与服务端守卫和结算同源）。
          growth: {
            lines: estateCfg.growthLines.lines.map((l) => {
              const level = (c?.sectLines?.[l.id as "industry" | "talent" | "prestige"]) ?? 0;
              return {
                id: l.id, name: l.name, desc: l.desc,
                level, maxLevel: estateCfg.growthLines.maxLevel,
                nextCostStones: level >= estateCfg.growthLines.maxLevel ? 0 : estateCfg.growthLines.costBase + estateCfg.growthLines.costGrowth * level,
                effectText: l.id === "industry"
                  ? `弟子灵石产出 +${estateCfg.growthLines.industryYieldPctPerLevel * level}%`
                  : l.id === "talent"
                    ? `名册上限 +${estateCfg.growthLines.talentRosterPerLevel * level} 人`
                    : `宗门声望每月 +${estateCfg.growthLines.prestigePerLevelPerMonth * level}`,
              };
            }),
            ledger: {
              desc: estateCfg.ledger.desc,
              active: !!c?.ownSect,
              discipleCount: c?.disciples?.length ?? 0,
              stipendPerMonth: (c?.disciples?.length ?? 0) * estateCfg.ledger.stipendPerDisciplePerMonth,
              upkeepPerMonth: estateCfg.ownSect.upkeepPerMonth,
              arrearsMonths: c?.sectEvents?.ledgerArrearsMonths ?? 0,
            },
            apprentice: {
              desc: estateCfg.apprentice.desc,
              minRealmName: realmsFor(state.settings)[estateCfg.apprentice.minRealmIdx]?.name ?? "",
              takeStones: estateCfg.apprentice.takeStones,
              has: !!c?.apprentice,
              name: c?.apprentice?.name ?? "",
              realmName: realmsFor(state.settings)[discipleRealmIdxFor(c?.apprentice?.cult ?? 0)]?.name ?? "",
              ageYears: Math.floor((c?.apprentice?.ageMonths ?? 0) / 12),
              lifespanYears: c?.apprentice?.lifespanYears ?? 0,
              techniqueName: c?.apprentice?.techniqueId ? techById(c.apprentice.techniqueId)?.name ?? "" : "",
              artifactName: c?.apprentice?.artifactId ? artifactById(c.apprentice.artifactId)?.name ?? "" : "",
            },
            bond: state.apprenticeBond ? {
              name: state.apprenticeBond.name, role: state.apprenticeBond.role,
              roleLabel: state.apprenticeBond.role === "guardian" ? "遗藏守护者" : "接引人",
              fromLife: state.apprenticeBond.fromLife,
            } : null,
            precepts: {
              desc: estateCfg.precepts.desc,
              fineStones: estateCfg.precepts.fineStones,
              seclusionMonths: estateCfg.precepts.seclusionMonths,
              expelThreshold: estateCfg.precepts.expelThreshold,
              prestigeLossOnExpel: estateCfg.precepts.prestigeLossOnExpel,
              list: estateCfg.precepts.list,
              pendingCount: (c?.disciples ?? []).filter((d) => d.pendingTrial).length,
            },
            statusLegacy: {
              desc: estateCfg.statusLegacy.desc,
              rankName: state.sectLegacy?.rankId ? SECT_RANKS.find((r) => r.id === state.sectLegacy?.rankId)?.name ?? "" : "",
              contribBonus: estateCfg.statusLegacy.contribPerRankIdx * (state.sectLegacy?.rankIdx ?? 0),
              prestigeBonus: estateCfg.statusLegacy.prestigePerRankIdx * (state.sectLegacy?.rankIdx ?? 0),
            },
          },
        },
      };
    })(),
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
    // 第 25 批 U-108/U-118 庄园整形：等级/加成全部服务端现算
    // （与降生落定 applyManorBirthright 同源）。
    manor: {
      level: manorLevelOf(state),
      points: state.manor?.points ?? 0,
      stonesIn: state.manor?.stonesIn ?? 0,
      cultIn: state.manor?.cultIn ?? 0,
      nextLevelIn: manorNextLevelIn(state) ?? -1,
      startStones: manorLevelOf(state) * ATTRITION.manor.startStonesPerLevel,
      cultivatePct: manorCultivatePct(state),
    },
    // 第 25 批 U-117 蓝图整形：池全量下发（名称现查法宝/功法
    // 定义），进度读跨世表，本世遇合读角色 claimed 清单。
    blueprints: {
      unlockCostLegacy: ATTRITION.blueprints.unlockCostLegacy,
      entries: ATTRITION.blueprints.pool.map((bp) => ({
        id: bp.id, kind: bp.kind, itemId: bp.itemId, name: blueprintItemName(bp),
        state: state.blueprints?.[bp.id] ?? "",
        claimedThisLife: (c?.blueprintClaimed ?? []).includes(bp.id),
      })),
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
      const empty = { available: false, majorNext: false, diceLo: 0, diceHi: 0, bonus: 0, dc: 0, successPct: 0, pityFails: 0, pityReduction: 0, pityCap: 0, pityNextReduction: 0, insight: 0, insightReduction: 0, insightNextTierAt: null, pastInsightCharges: 0, pastInsightReduction: 0, daoBookReduction: 0, pillTierName: "", pillQualityBonus: 0, lightPct: 0, severePct: 0, shieldPct: 0, failHpLoss: 0 };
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
    // 第 24 批 U-115：境界特性待选整形（与 fateSelection 同构）。
    traitSelection: (() => {
      const empty = { active: false, targetRealmName: "", options: [] as { id: string; name: string; desc: string; effectText: string; channel: string; value: number }[] };
      if (!c || c.dead || !c.pendingRealmTraits) return empty;
      const pending = c.pendingRealmTraits;
      return {
        active: true,
        targetRealmName: realmsFor(state.settings)[pending.targetRealmIdx]?.name ?? "",
        options: pending.options
          .map((id) => realmTraitById(id))
          .filter((f): f is NonNullable<typeof f> => !!f)
          .map((f) => ({ id: f.id, name: f.name, desc: f.desc, effectText: f.effectText, channel: f.channel, value: f.value })),
      };
    })(),
  };
}

export type { StateResponse, CharacterResponse };
