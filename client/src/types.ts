// 客户端共享类型：由服务端 Actions 的响应类型直接推导。

import { api, type ApiResponse } from "./api";

export type State = ApiResponse<typeof api, "getState">;
export type ErrorLogs = ApiResponse<typeof api, "getErrorLogs">;
export type ErrorLogEntry = ErrorLogs["logs"][number];
export type Character = NonNullable<State["character"]>;
export type BirthDraw = NonNullable<State["birthDraw"]>;
export type SettingKey = "q1" | "q2" | "q3" | "q4" | "q5" | "q6" | "q7" | "q8" | "q9" | "q10" | "q11" | "q12" | "q13" | "q14" | "q15" | "q16" | "q17" | "q18" | "q34";
export type ActKind = "cultivate" | "breakthrough" | "explore" | "rest" | "alchemy" | "forge" | "farm" | "fish" | "practice";
export type SectKind = "join" | "chore" | "promote" | "stipend";
export type SectEstateKind = "recruit" | "assign" | "build" | "found" | "campaign" | "array";
export interface SectEstateArgs { kind: SectEstateKind; discipleId?: string; direction?: string; treasureId?: string; name?: string }
export type SectWorldKind = "buyToken" | "grandFound" | "upgradeTier" | "soloFound" | "expandSolo" | "setPrecept" | "openBranch" | "buyFood" | "buyMaterials" | "appointPost" | "dismissPost" | "claimHomestead" | "buildHomestead" | "homesteadRecruit" | "createTech" | "setSignature" | "giftFaction" | "favorFaction" | "stanceFaction" | "raidFaction" | "chooseCamp" | "powerGift" | "powerAid";
export interface SectWorldArgs { kind: SectWorldKind; name?: string; branchId?: string; facilityId?: string; postId?: string; discipleId?: string; factionId?: string; powerId?: string; campId?: string; stance?: "friend" | "enemy" | "neutral"; precept?: "strict" | "loose"; techA?: string; techB?: string; techId?: string; count?: number; useLegacy?: boolean }
export type SectExpansionKind = "chooseCreed" | "contestRelic" | "expandIsland" | "foundDaoField" | "preach" | "makeCovenant" | "foundDynasty" | "upgradeDynasty" | "takeCourtPost" | "promoteCourt";
export interface SectExpansionArgs { kind: SectExpansionKind; creedId?: string; relicId?: string; islandId?: string }
export type CrossLifeKind = "seekPartner" | "adoptCompanion" | "trainCompanion" | "reuniteDisciple" | "claimOutpost" | "buildHome" | "estateInvest" | "choosePath";
export interface CrossLifeArgs { kind: CrossLifeKind; name?: string; estateId?: string; pathId?: string }
export type ExpeditionKind = "clashEnter" | "grandWarEnter" | "contendPoint" | "enterWorld" | "setTithe" | "poolWithdraw" | "sandboxMove" | "towerClimb";
export interface ExpeditionArgs { kind: ExpeditionKind; modeId?: string; pointId?: string; worldId?: string; locationId?: string; pct?: number }
export type DeepDungeonKind = "flipEnter" | "flipCard" | "flipShop" | "flipExit" | "timeGateEnter";
export interface DeepDungeonArgs { kind: DeepDungeonKind; index?: number; itemId?: string }
export interface DeepFrontierArgs { kind: "frontierExpand"; regionId?: string }
export type DeepGrowthKind = "chooseCraftRoute" | "choosePath" | "setTrackMode";
export interface DeepGrowthArgs { kind: DeepGrowthKind; routeId?: string; mode?: string }
export type DeepMainlineKind = "advanceBranch" | "claimTreasure";
export interface DeepMainlineArgs { kind: DeepMainlineKind; branchId?: string }
export type FinaleKind = "campInvest" | "challengeStart" | "challengeAbandon" | "tradeLife" | "coreCultivate" | "ascend" | "buildFacility" | "recruitDisciple" | "exploreImmortal" | "enterSanctuary" | "counterattack";
export interface FinaleArgs { kind: FinaleKind; goalId?: string; packId?: string; choice?: "carry" | "leave"; facilityId?: string; locationId?: string }
export type SectActivityKind = "squadToggle" | "groundsBuild" | "imprison" | "tournament" | "swordMeet" | "flowerMeet" | "flowerExchange" | "innerTrial" | "rankChallenge";
export interface SectActivityArgs { kind: SectActivityKind; discipleId?: string; buildingId?: string; enemyId?: string; rankPosition?: number }
export type SectWarKind = "grandMeet" | "branchPick" | "branchMeet" | "sectWar" | "demonWar" | "schoolPick" | "sectTeach";
export interface SectWarArgs { kind: SectWarKind; branchId?: string; modeId?: string; schoolId?: string; techniqueId?: string }
export interface DiscipleDispatchArgs { discipleId: string; kind: "errand" | "realm" }
export type SectLegacyKind = "rebuildTakeover" | "rebuildBuild" | "facilityBuild" | "apprentice" | "masterTeach" | "consultMaster" | "favorGift" | "favorHelp" | "postApply" | "postTask" | "champion";
export interface SectLegacyArgs { kind: SectLegacyKind; buildId?: string; facilityId?: string; techniqueId?: string; discipleId?: string; postId?: string }
export type SectGroupKind = "shelterDecide" | "heritageClue" | "seekOpportunity" | "stationAssign" | "stationRecall" | "rootTest";
export interface SectGroupArgs { kind: SectGroupKind; choice?: "stay" | "flee"; discipleId?: string }
export type SectGrowthKind = "investLine" | "takeApprentice" | "designateInherit" | "preceptTrial" | "bondClaim";
export interface SectGrowthArgs { kind: SectGrowthKind; lineId?: "industry" | "talent" | "prestige"; inheritKind?: "technique" | "artifact"; discipleId?: string; penalty?: "fine" | "seclusion" | "expel" }
export type SocialLifeKind = "consult" | "cohabitStart" | "cohabitEnd" | "nightTalk" | "spar" | "commissionAsk" | "commissionDone" | "empower";
export interface SocialLifeArgs { kind: SocialLifeKind; relationId?: string }
export type SocialRoutesKind = "lineChoose" | "partnerDecide" | "chat" | "mortalVow" | "mortalOuting" | "partnerEquip" | "jointFight" | "turnFriend";
export interface SocialRoutesArgs { kind: SocialRoutesKind; relationId?: string; line?: "bond" | "rival" | "fade"; path?: "ally" | "rival" }
export type SocialBondsKind = "dailyVisit" | "storyAdvance" | "figureIntro" | "companionChoose" | "bondAdvance";
export interface SocialBondsArgs { kind: SocialBondsKind; relationId?: string; mode?: "town" | "fellow"; npcId?: string }
export interface DiscipleCraftArgs { kind: "assign" | "cancel"; discipleId: string; craft?: "alchemy" | "forge" }
export type SocialLegacyKind = "rescueAttempt" | "residentService" | "mentorAwaken" | "mentorGuide" | "sanctuaryOffer" | "sanctuaryGuide" | "lightChat" | "obsessionTake" | "obsessionResolve" | "funeralHold" | "cohesionGather" | "coparamBind";
export interface SocialLegacyArgs { kind: SocialLegacyKind; relationId?: string; npcId?: string }
export type SocialDynamicsKind = "legacyReunion" | "legacyClaimCache" | "standingSync" | "factionAlly" | "factionAid" | "reunionRepair" | "reunionWorsen" | "groupHeal" | "groupSpar" | "groupReminisce" | "masterRebond" | "masterSlide" | "secludedVisit";
export interface SocialDynamicsArgs { kind: SocialDynamicsKind; relationId?: string; npcId?: string; factionId?: string; slideTo?: "partner" | "enemy" }
export type SocialCircleKind = "topicAsk" | "circleRefresh" | "circleChat" | "circleTreasure" | "circleAccept" | "circleDeliver" | "circleAbandon" | "tameFeed" | "tameJourney" | "tameGift" | "tameTogether" | "sacrifice" | "dualAwaken" | "dualTeach" | "dualProvoke" | "dualResolve";
export interface SocialCircleArgs { kind: SocialCircleKind; relationId?: string; topicId?: string; postId?: string; beastId?: string; payWith?: "lifespan" | "cultivation"; keep?: "master" | "enemy" }
export type EconomyAssetsKind = "farmUpgrade" | "fishStock" | "fishHarvest" | "sellFish" | "shopUpgrade" | "shopStock" | "shopRetrieve" | "mineBuy" | "process" | "sellProcessed" | "gatherMine" | "gatherHerb";
export interface EconomyAssetsArgs { kind: EconomyAssetsKind; itemKind?: "herb" | "pill"; itemId?: string; count?: number; recipeId?: string }
export type CaveRealmKind = "veinUpgrade" | "spaceExpand" | "convertStart" | "convertCollect";
export interface CaveRealmArgs { kind: CaveRealmKind; itemId?: string; count?: number; toKind?: "stones" | "cult" }
export type TradeBankKind = "list" | "unlist" | "bid" | "bankDeposit" | "bankWithdraw" | "fixedDeposit" | "fixedWithdraw" | "transfer" | "gambleBet" | "gstoneBuy" | "haggleSell" | "barter";
export interface TradeBankArgs { kind: TradeBankKind; venue?: "hall" | "stall"; itemKind?: string; itemId?: string; price?: number; listingId?: number; amount?: number; years?: number; targetKind?: "npc" | "sect" | "family"; npcId?: string; stoneId?: string; partyId?: string; offerIdx?: number }
export type MarketHallKind = "hallBuild" | "exchange" | "recipeBuy" | "diplomacyInfluence" | "diplomacyIntel" | "diplomacySupport" | "budgetSet" | "capitalDeposit" | "capitalRedeem";
export interface MarketHallArgs { kind: MarketHallKind; packId?: string; itemId?: string; amount?: number; cultPct?: number; disciplePct?: number; cavePct?: number }
export type SubCurrencyKind = "luckTribute" | "luckExchange" | "godEnfeoff" | "godExchange" | "fameExchange" | "achExchange";
export interface SubCurrencyArgs { kind: SubCurrencyKind; itemId?: string; amount?: number }
export type CombatBuildKind = "dantianSet" | "stanceSet" | "cardSet" | "meridianSet" | "meridianHeal" | "assistInvite" | "towerClimb" | "tacticSet";
export interface CombatBuildArgs { kind: CombatBuildKind; itemId?: string }
export type CombatAdvanceKind = "bossChallenge" | "dualSet" | "sixSet" | "deckSet" | "loadoutSet" | "spiritAwaken" | "spiritTemper";
export interface CombatAdvanceArgs { kind: CombatAdvanceKind; itemId?: string; alloc?: Record<string, number> }
export type CombatFateKind = "nemesisFight" | "fateFight" | "assemblySet" | "lifeTradeArm" | "treasureJoin" | "parley" | "backlashResolve";
export interface CombatFateArgs { kind: CombatFateKind; itemId?: string }
export type CombatFinaleKind = "pyrrhicClaim" | "pyrrhicFeign" | "burnLife" | "swordMeetJoin";
export interface CombatFinaleArgs { kind: CombatFinaleKind; itemId?: string }
export type ExploreFrontierKind = "realmShift" | "realmMeet" | "postureSet" | "prequelStep" | "wanderStart" | "wanderStep";
export interface ExploreFrontierArgs { kind: ExploreFrontierKind; itemId?: string }
export type CraftGuildKind = "claimUnlock" | "postAssign" | "workshopBuild" | "artisanHire" | "artisanDismiss" | "research" | "batchCraft" | "beastContract" | "beastRelease" | "recipeResearch" | "recipeCraft" | "useCustomPill" | "scheduleSet";
export interface CraftGuildArgs { kind: CraftGuildKind; itemId?: string }
export type CraftPathsKind = "miscPractice" | "miscSell" | "grottoObtain" | "grottoUpgrade" | "grottoConvert" | "skillPractice" | "deckToggle" | "manualStart" | "manualStep" | "manualAbort" | "barter" | "talismanCraft" | "talismanSell" | "talismanArm" | "talismanUse" | "researchRecipe" | "refineArtifact" | "refinePill";
export interface CraftPathsArgs { kind: CraftPathsKind; itemId?: string }
export type CraftDepthKind = "beastTame" | "beastFeed" | "beastRelease" | "divineOmen" | "divineWard" | "medicTreat" | "medicReconcile" | "cycleWork" | "cycleBuyPill" | "openerChoose" | "manageInvest" | "mainSet" | "mainClaim" | "peddle" | "depthAlchemy" | "depthFreeMix" | "useDepthPill";
export interface CraftDepthArgs { kind: CraftDepthKind; itemId?: string }
export type StoryArcKind = "visitCorpse" | "seekClue" | "chooseFinale" | "foeSpare";
export interface StoryArcArgs { kind: StoryArcKind; itemId?: string }
export type StoryArc2Kind = "guardDuty" | "storyChoice" | "repairStep" | "breakCycle";
export interface StoryArc2Args { kind: StoryArc2Kind; itemId?: string; subId?: string }
export type StoryArc3Kind = "rewritePast" | "runeSeek" | "chronicleWrite" | "grandRoute" | "followKeepsake" | "godDuty";
export interface StoryArc3Args { kind: StoryArc3Kind; itemId?: string }
export type SectTurncoatKind = "leave" | "defect" | "createArt" | "artPractice" | "coverStart" | "coverWork" | "coverAbort" | "aliasStart" | "aliasSwitch" | "aliasAct";
export interface SectTurncoatArgs { kind: SectTurncoatKind; itemId?: string }
export type SettleRoutesKind = "migration" | "fortuneExchange";
export interface SettleRoutesArgs { kind: SettleRoutesKind; itemId?: string }
export interface BloodlineArgs { kind: "beget" }
export type HeirRelayKind = "claimTechnique" | "claimCraft" | "claimContacts";
export interface HeirRelayArgs { kind: HeirRelayKind; techniqueId?: string }
export type InheritChoiceMode = "bloodline" | "sect" | "estate" | "none";
export interface InheritChoiceArgs { mode: InheritChoiceMode }
export interface DeviationKitArgs { kind: "buyTalisman" }
export type DrawField = "origin" | "destiny" | "root";
export type PointsAttr = "might" | "sense" | "fortune" | "body";
export type EconomyKind = "buyHeal" | "buyCult" | "buyBreak" | "useHeal" | "useCult" | "useBreak" | "sellPills" | "caveUpgrade";
export type SocialKind = "meet" | "visit" | "dual" | "guidance" | "teach" | "gift" | "duel" | "reconcile";
export type CommissionKind = "accept" | "claim" | "abandon";
export type QuestKind = "accept" | "branch" | "claim" | "abandon";
export type RoundGoalKind = "choose" | "abandon";
export type RandomExploreMode = "expedition" | "delve" | "tower";
export type TimedEventKind = "accept" | "claim" | "abandon";
export type TribulationStep = "face" | "fight" | "conclude";
// U-423 亲手埋宝的可埋物品类别：ore = 矿石材料、pill = 丹药
//（本命法宝不在此列——服务端 buryItem 对 artifact 类别显式拦截）。
export type SelfBuryKind = "ore" | "pill";
// U-438 百年妖兽之乱备战动作类别：donate 捐灵石 / drill 差事
// 加练 / fortify 加固城防（代价全在服务端配置表）。
export type BeastPrepKind = "donate" | "drill" | "fortify";
// 第 20 批 U-069 散功重修动作类别：scatter 散功（化凡）/
// grass 服轮回草 / buyGrass 坊市购草。
export type DisperseKind = "scatter" | "grass" | "buyGrass";
// 灵石经济扩展（第 6 批）营生动作：起家链捞饵/卖饵、跑商买/卖、
// 丹药变现、补给点、丹药存折存入/兑换、材料合成。
export type LivelihoodKind = "gatherBait" | "sellBait" | "tradeBuy" | "tradeSell" | "cashPill" | "supply" | "stashPill" | "exchangeVault" | "synthesize";
// 第 12 批副职扩展动作类别：灵田种植线（种/收/卖/炼/买瓶/催熟/
// 家族接/交）、仙官杂役（申请/办差）、任务大厅（接/结/撕）、采集
// 制作（采集/制作/食用）。心得帖与打工是单参数动作，不设类别型。
export type HerbGardenKind = "plant" | "harvest" | "sell" | "refine" | "buyBottle" | "ripen" | "famAccept" | "famClaim";
export interface HerbGardenArgs { kind: HerbGardenKind; herbId?: string; plotIndex?: number; taskId?: string }
export type OfficialKind = "apply" | "chore";
export type TaskHallKind = "accept" | "claim" | "abandon";
export type GatherCraftKind = "gather" | "make" | "use";
export type DungeonKind = "enter" | "fight" | "withdraw";
export type DuelKind = "challenge" | "accept" | "decline" | "fight" | "settle";
export interface LivelihoodArgs { kind: LivelihoodKind; goodId?: string; pill?: "heal" | "cult" | "brk"; qty?: number; tier?: number }
