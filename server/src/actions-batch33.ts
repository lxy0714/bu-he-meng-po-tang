// 轮回修仙跑团 — 第 33 批动作：宗门世局与群像一簇——
// 封神榜威胁下的宗门庇护与避劫抉择（U-192：留宗受庇护
// 先办宗门差事立信、庇护判定加成走 fateCheckBonus 既有
// 通道、卷入教派争斗按月消磨宗门声望；出宗避劫脱离宗
// 门、失去宗门加成与师承）、没落传承线索推进（U-193：
// 降生抽中开局落定，入宗后按线索三步逐步解锁、最后承
// 袭高阶功法）、宗门瓶颈期寻访破境机缘（U-194：瓶颈跨
// 世记账在 state.sectStagnation，触发与破峰值解除在
// buildReincarnation，本动作是机缘解除路径）、派驻循
// 环任务（U-197：派弟子驻守世俗县城按月产出、随时召
// 回）、测灵根循环任务（U-198：每年一度、耗行动点与
// 灵石、检出者收入门下）。辈分与任期制（U-195）是数据
// 层：辈分/值年执事为派生量（state.ts 的 discipleGen-
// erationOf / termStewardOf），份额落在派驻产出加成与
// 轮回结算群像（U-196，buildReincarnation 现算快照）。
// 数值全在配置表 content/sect-estate.json 的新节。守卫
// 与既有动作同口径：无在世角色 / 有待决事件 / 资格不合
// 时只记提示、状态不动。随机只在测灵根一个新动作里取
// 号（新种子 key disciple:root-test），不挤动任何既有
// 流程的种子序列；寻机缘走既有探索判定链 rollCheck。

import { defineAction, z } from "@hatch/space-sdk";
import {
SECT_ESTATE, discipleRealmIdxFor, teachMinRealmFor, techById,
} from "./data";
import { weighted } from "./rng";
import {
advanceActionMonths, applyEffects, checkDeath, discipleGenerationOf, discipleInjured,
emptySectEvents, fateCheckBonus, generationLabelOf, loadState, notePendingEventBlock,
pushLog, realmsFor, recordTechniqueLearned, rngForNext, rollCheck, rosterCapOf, saveState,
spendActionPoints, stationYieldOf, techniqueBlockedByNoRoot,
techniqueBlockedByOrigin, termStewardOf,
type Character, type DiscipleState, type GameState,
} from "./state";
import { stateResponse, toResponse, type StateResponse } from "./respond";

function hint(state: GameState, lifeNo: number, text: string) {
  pushLog(state, lifeNo, "hint", text);
}

function ensureFields(c: Character) {
  if (!c.disciples) c.disciples = [];
  if (c.declinedHeritage === undefined) c.declinedHeritage = null;
  if (!c.sectEvents) c.sectEvents = emptySectEvents();
  const ev = c.sectEvents;
  const dflt = emptySectEvents();
  if (ev.shelterChoice === undefined) ev.shelterChoice = dflt.shelterChoice;
  if (ev.shelterStrifeAnchor === undefined) ev.shelterStrifeAnchor = dflt.shelterStrifeAnchor;
  if (ev.lastRootTestYear === undefined) ev.lastRootTestYear = dflt.lastRootTestYear;
  if (ev.lastOpportunityYear === undefined) ev.lastOpportunityYear = dflt.lastOpportunityYear;
}

/** 宗门内行事前置：须已入宗门且人在青云山门（与第 32 批同口径）。 */
function atSectWithRank(state: GameState, c: Character, label: string): boolean {
  if (!c.sectRankId) {
    hint(state, c.lifeNo, `${label}：这是宗门内的事——先去青云山门拜入青云宗，才有资格行事。`);
    return false;
  }
  if (c.locationId !== "sect") {
    hint(state, c.lifeNo, `${label}：此事在青云山门办——先启程前往青云山门。`);
    return false;
  }
  return true;
}

/** 门墙归属口径（与第 28 批同口径）：青云宗弟子在山门、自建门派在洞府。 */
function estateAffiliation(c: Character): "sect" | "own" | "" {
  if (c.sectRankId && c.locationId === "sect") return "sect";
  if (c.ownSect && c.locationId === "cave") return "own";
  return "";
}

export const batch33Actions = {

  sectGroup: defineAction({
    description: "宗门世局与群像（第 33 批）：shelterDecide 封神榜抉择（U-192：choice=stay 留宗受庇护——先耗宗门贡献办一桩宗门差事立信，庇护给斗法/探索判定加成，但卷入教派争斗按月消磨宗门声望；choice=flee 出宗避劫——脱离宗门，失去宗门加成、师承与流派，独自避劫；抉择本世落定不可反悔）；heritageClue 推进没落传承线索一步（U-193：须已抽中没落传承开局且已入宗，每步耗宗门贡献，走完最后一步承袭线索尽头的高阶功法——功法槽须空、境界与来路须合）；seekOpportunity 寻访破境机缘（U-194：仅瓶颈期可用，耗灵石与行动点、每年至多一次，按探索判定掷定，成则瓶颈解除并得一笔修为）；stationAssign/stationRecall 派驻与召回弟子（U-197：派驻驻守世俗县城，期间不可修炼/出战/差遣，改为按月产出灵石，产出按弟子境界结算、值年执事另有辈分份额加成）；rootTest 测灵根（U-198：每年一度，在山门或洞府为周边新生儿测灵根，耗行动点与灵石，检出有灵根者收入门下为弟子、资质按招募权重表定，名册满员只记名）。状态不合时只记提示。",
    request: z.object({
      kind: z.enum(["shelterDecide", "heritageClue", "seekOpportunity", "stationAssign", "stationRecall", "rootTest"]),
      choice: z.enum(["stay", "flee"]).optional(),
      discipleId: z.string().min(1).max(60).optional(),
    }),
    response: stateResponse,
    async handler(ctx, args): Promise<StateResponse> {
      const state = await loadState(ctx);
      const c = state.character;
      if (!c || c.dead) return toResponse(state);
      if (notePendingEventBlock(state)) { await saveState(ctx, state); return toResponse(state); }
      ensureFields(c);
      if (!state.sectStagnation) state.sectStagnation = { bestRealmIdx: 0, stagnantLives: 0, active: false };
      const ev = c.sectEvents;
      const realms = realmsFor(state.settings);

      // ---------- U-192 封神榜抉择：留宗受庇护 / 出宗避劫 ----------
      if (args.kind === "shelterDecide") {
        const cfg = SECT_ESTATE.shelter;
        if (!atSectWithRank(state, c, "⚖️ 封神榜抉择")) { await saveState(ctx, state); return toResponse(state); }
        if (ev.shelterChoice) {
          hint(state, c.lifeNo, ev.shelterChoice === "stay"
            ? "⚖️ 封神榜抉择：你已经选了留宗受庇护——榜上风波未平之前，这条路走到底（庇护加成生效中，争斗按月消磨宗门声望）。"
            : "⚖️ 封神榜抉择：你已经出宗避劫了——这一世与宗门再无瓜葛。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.realmIdx < cfg.minRealmIdx) {
          hint(state, c.lifeNo, `⚖️ 封神榜抉择：封神榜的风波还没吹到你头上——境界达${realms[cfg.minRealmIdx]?.name ?? ""}境（现${realms[c.realmIdx]?.name ?? ""}境）才轮得到你站队，先修行。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.choice === "stay") {
          if (c.sectContrib < cfg.taskContribCost) {
            hint(state, c.lifeNo, `⚖️ 留宗受庇护：庇护不是白拿的——先替宗门办一桩差事立信：需宗门贡献 ${cfg.taskContribCost}（现有 ${c.sectContrib}），攒够了再来领庇护。`);
            await saveState(ctx, state); return toResponse(state);
          }
          c.sectContrib -= cfg.taskContribCost;
          ev.shelterChoice = "stay";
          ev.shelterStrifeAnchor = c.totalMonths;
          pushLog(state, c.lifeNo, "sect", `⚖️ 封神榜抉择 · 留宗受庇护：封神榜的阴影压下来了——你替宗门办下了一桩棘手差事（宗门贡献 −${cfg.taskContribCost}），把名字留在了截教门墙之内。自今日起，宗门庇护落在你头上：斗法/探索判定 +${cfg.shelterCombatBonus}（宗门巡山与法阵都护着你）。代价同样清楚：教派争斗从此有你一份——宗门声望每 ${cfg.strifeMonths} 个月被争斗消磨 ${cfg.strifePrestigeLoss} 点。受人庇护，就要与人共患难。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.choice === "flee") {
          const rankName = c.sectRankId;
          ev.shelterChoice = "flee";
          c.sectRankId = "";
          ev.masterId = "";
          c.sectSchoolId = "";
          pushLog(state, c.lifeNo, "sect", `⚖️ 封神榜抉择 · 出宗避劫：封神榜的阴影压下来了——你把「${rankName}」的腰牌留在了山门石阶上，趁夜下了山。自今日起你不再是青云宗的人：宗门加成、月俸、任务权限、师承与流派，一并留在山上（已学功法不收回，但不可再进阶宗门之法）。榜上风波再大，大的是宗门的事——你一个人躲进山野，独自避劫。这不是叛宗：宗门没有追责，你也没有回头路，本世抉择落定。`);
          await saveState(ctx, state); return toResponse(state);
        }
        hint(state, c.lifeNo, "⚖️ 封神榜抉择：要留宗受庇护，还是出宗避劫——点明一条路再说。");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-193 没落传承线索 ----------
      if (args.kind === "heritageClue") {
        const cfg = SECT_ESTATE.declinedHeritage;
        const her = c.declinedHeritage;
        if (!her) {
          hint(state, c.lifeNo, "🏚️ 传承线索：你这一世没有没落传承的线索——那是没落大派子弟才背的命（降生时小概率抽中）。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (her.done) {
          hint(state, c.lifeNo, "🏚️ 传承线索：线索已经走完了——高阶传承已经承袭到手，这条线到此为止。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (!atSectWithRank(state, c, "🏚️ 传承线索")) { await saveState(ctx, state); return toResponse(state); }
        const stepDef = cfg.steps[her.step];
        if (!stepDef) { await saveState(ctx, state); return toResponse(state); }
        if (c.sectContrib < stepDef.contribCost) {
          hint(state, c.lifeNo, `🏚️ 传承线索 · 第 ${her.step + 1} 步「${stepDef.name}」：这一步要拿宗门贡献 ${stepDef.contribCost} 说话（现有 ${c.sectContrib}）——线索是给肯为门里出力的人留的。`);
          await saveState(ctx, state); return toResponse(state);
        }
        const isLast = her.step >= cfg.steps.length - 1;
        if (isLast) {
          // 最后一步：承袭高阶功法——守卫与传功同口径（槽
          // 空/境界/无灵根/出身池），不合时不扣贡献、不推进。
          const tech = cfg.techniqueIds.map((id) => techById(id)).find((t) => t && !techniqueBlockedByNoRoot(c, t) && !techniqueBlockedByOrigin(c, t));
          if (!tech) {
            hint(state, c.lifeNo, "🏚️ 传承线索 · 叩关：线索尽头的传承与你这一世的来路不合（无灵根引不了气/不在出身功法池里）——密地就在眼前，你却推不开这扇门。此世无缘，线索留待来世。");
            await saveState(ctx, state); return toResponse(state);
          }
          const minRealm = teachMinRealmFor(tech.grade);
          if (c.realmIdx < minRealm) {
            hint(state, c.lifeNo, `🏚️ 传承线索 · 叩关：密地里的《${tech.name}》是${tech.grade}阶传承，须达${realms[minRealm]?.name ?? ""}境才承得住——境界不到，硬承只会伤了根基。先修行，线索不会跑。`);
            await saveState(ctx, state); return toResponse(state);
          }
          if (c.techniqueId) {
            hint(state, c.lifeNo, "🏚️ 传承线索 · 叩关：你已在修习功法（功法槽只容一门）——承袭传承须等功法槽空出来，密地为你留着。");
            await saveState(ctx, state); return toResponse(state);
          }
          c.sectContrib -= stepDef.contribCost;
          her.step += 1;
          her.done = true;
          c.techniqueId = tech.id;
          const learnInfo = recordTechniqueLearned(state, c, tech.id);
          pushLog(state, c.lifeNo, "sect", `🏚️ 传承线索 · 第 ${her.step} 步「${stepDef.name}」走完：${stepDef.desc}密地石门在你面前轰然开启——没落大派压箱底的高阶传承《${tech.name}》（${tech.grade}阶）当面承袭（宗门贡献 −${stepDef.contribCost}${learnInfo.relearned ? `；此功法已载于知识图鉴，前世参悟犹在：本世自${learnInfo.startPoints} 点起步、增长 +${learnInfo.gainBonusPct}%` : "，并录入知识图鉴"}）。从炼气小门到高阶传承——这一条线索，你一步一步走通了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        c.sectContrib -= stepDef.contribCost;
        her.step += 1;
        pushLog(state, c.lifeNo, "sect", `🏚️ 传承线索 · 第 ${her.step} 步「${stepDef.name}」走完：${stepDef.desc}（宗门贡献 −${stepDef.contribCost}；线索进度 ${her.step}/${cfg.steps.length}——下一步「${cfg.steps[her.step]?.name ?? ""}」需宗门贡献 ${cfg.steps[her.step]?.contribCost ?? 0}。）低起点不可怕，可怕的是没有路——你这一世，有路。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-194 寻访破境机缘 ----------
      if (args.kind === "seekOpportunity") {
        const cfg = SECT_ESTATE.bottleneck;
        const stag = state.sectStagnation;
        if (!stag.active) {
          hint(state, c.lifeNo, "🌋 寻访破境机缘：门庭眼下没有瓶颈期——机缘是给卡住的人留的，先安心修行。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (estateAffiliation(c) === "") {
          hint(state, c.lifeNo, "🌋 寻访破境机缘：寻机缘要借门墙的典籍与人脉——青云宗弟子在青云山门寻，立了自家门派的回听涛洞府寻。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastOpportunityYear === c.actionYear) {
          hint(state, c.lifeNo, "🌋 寻访破境机缘：今年你已经四处寻访过一回了——机缘这东西，急不得，明年再寻。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.opportunityStones) {
          hint(state, c.lifeNo, `🌋 寻访破境机缘：寻访要备盘缠与打点灵石 ${cfg.opportunityStones}，现有 ${c.stones}——先攒够再出门。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "explore")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= cfg.opportunityStones;
        ev.lastOpportunityYear = c.actionYear;
        const dc = cfg.opportunityDcBase + cfg.opportunityDcPerRealm * c.realmIdx;
        const roll = rollCheck(state, c, "fortune", dc, fateCheckBonus(c, "explore"), [], "normal", { system: "explore" });
        advanceActionMonths(state, "explore");
        if (roll.success) {
          stag.active = false;
          stag.stagnantLives = 0;
          applyEffects(state, { cult: cfg.opportunityCultGain });
          pushLog(state, c.lifeNo, "sect", `🌋 破境机缘（判定 ${roll.total} ≥ ${dc}）：你在旧籍里翻到一则前人手记，又按图索骥寻到一处灵机未泄的古修洞府——盘桓数月，心头那层卡了多世的窗户纸捅破了：宗门瓶颈期解除（弟子产出恢复全额），你自己也借这股灵机涨了修为 +${cfg.opportunityCultGain}。家族三百年徘徊，等的就是这一线机缘。`);
        } else {
          pushLog(state, c.lifeNo, "sect", `🌋 寻访破境机缘（判定 ${roll.total} < ${dc}）：你按着旧籍与传闻跑了几个地方——古修洞府早被前人搬空，灵机未泄之地只是讹传。这一趟没寻到机缘（灵石 −${cfg.opportunityStones}），瓶颈期还在；明年再寻，或这一世走到超过${realms[stag.bestRealmIdx]?.name ?? ""}境的更高处，瓶颈自破。`);
        }
        checkDeath(state, "寻访机缘后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-197 派驻 / 召回 ----------
      if (args.kind === "stationAssign" || args.kind === "stationRecall") {
        const d = c.disciples.find((x) => x.id === args.discipleId);
        const label = args.kind === "stationAssign" ? "🏯 派驻县城" : "🏯 召回弟子";
        if (!d) {
          hint(state, c.lifeNo, `${label}：名册上没有这名弟子——派驻要记在具体人头上。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (args.kind === "stationRecall") {
          if (!d.stationed) {
            hint(state, c.lifeNo, `${label}：${d.name}眼下没在派驻——人在门里，不用召回。`);
            await saveState(ctx, state); return toResponse(state);
          }
          d.stationed = false;
          pushLog(state, c.lifeNo, "sect", `🏯 召回弟子：${d.name}自世俗县城交卸了驻守差事，回到门中——自此恢复修炼与方向产出，也能再领差遣、编入小队了。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (estateAffiliation(c) === "") {
          hint(state, c.lifeNo, `${label}：派驻是门墙里的差事——青云宗弟子在青云山门派人，立了自家门派的回听涛洞府派人。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (d.stationed) {
          hint(state, c.lifeNo, `${label}：${d.name}已经在县城驻守了——一个人占不了两个岗。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (d.mission) {
          hint(state, c.lifeNo, `${label}：${d.name}正在外差遣（还有 ${Math.max(0, d.mission.until - c.totalMonths)} 个月归来）——等他回来再派驻。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (discipleInjured(c, d.id)) {
          hint(state, c.lifeNo, `${label}：${d.name}正带伤休养——伤没好利索，派不出去。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if ((c.squad ?? []).includes(d.id)) {
          hint(state, c.lifeNo, `${label}：${d.name}编在宗门小队里——先把他撤出小队，再派他驻守。`);
          await saveState(ctx, state); return toResponse(state);
        }
        d.stationed = true;
        const y = stationYieldOf(c, d);
        const stewardNote = termStewardOf(c)?.id === d.id ? "他正是本任的值年执事——派驻产出另有辈分份额加成。" : "";
        pushLog(state, c.lifeNo, "sect", `🏯 派驻县城：${d.name}（${generationLabelOf(discipleGenerationOf(d))}、${realms[discipleRealmIdxFor(d.cult)]?.name ?? "炼气"}境）领了驻守世俗县城的差事——自此不可修炼、不可出战、不可再领差遣，改为按月产出灵石约 ${y}（县城供奉与灵米折石，产出与境界挂钩）。${stewardNote}县城需要有人镇着，门墙的香火也从那里续——随时可在名册里把他召回。`);
        await saveState(ctx, state); return toResponse(state);
      }

      // ---------- U-198 测灵根 ----------
      if (args.kind === "rootTest") {
        const cfg = SECT_ESTATE.rootTest;
        if (estateAffiliation(c) === "") {
          hint(state, c.lifeNo, "🔮 测灵根：测灵根是门墙里的事——青云宗弟子在青云山门测，立了自家门派的回听涛洞府测。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (ev.lastRootTestYear === c.actionYear) {
          hint(state, c.lifeNo, "🔮 测灵根：今年的测灵根已经办过了——新生儿就那么多，明年再测。");
          await saveState(ctx, state); return toResponse(state);
        }
        if (c.stones < cfg.costStones) {
          hint(state, c.lifeNo, `🔮 测灵根：测灵根要备灵石 ${cfg.costStones}（测灵盘耗损与席面），现有 ${c.stones}——先攒够再开测。`);
          await saveState(ctx, state); return toResponse(state);
        }
        if (!spendActionPoints(state, "sectChore")) { await saveState(ctx, state); return toResponse(state); }
        c.stones -= cfg.costStones;
        ev.lastRootTestYear = c.actionYear;
        advanceActionMonths(state, "sectChore");
        const dcfg = SECT_ESTATE.disciples;
        const rng = rngForNext(state, "disciple:root-test");
        const found: DiscipleState[] = [];
        let rooted = 0;
        for (let i = 0; i < cfg.newborns; i++) {
          if (!rng.chance(cfg.rootChancePct / 100)) continue;
          rooted++;
          if (c.disciples.length + found.length >= rosterCapOf(c)) continue;
          const name = `${rng.item(dcfg.surnames)}${rng.item(dcfg.givenNames)}`;
          const aptitude = weighted(rng, dcfg.aptitudes.map((a) => ({ value: a, commonality: a.weight })));
          const specialty = rng.item(dcfg.specialties) ?? dcfg.specialties[0]!;
          const lifespanYears = rng.int(dcfg.lifespanMinYears, dcfg.lifespanMaxYears);
          found.push({
            id: `d${state.rngSeq}t${i}`, name, aptitudeId: aptitude.id, specialty,
            direction: "cultivate", cult: 0, ageMonths: 8 * 12, lifespanYears, yieldCarry: 0,
          });
        }
        for (const d of found) c.disciples.push(d);
        const overflow = rooted - found.length;
        pushLog(state, c.lifeNo, "sect", rooted === 0
          ? `🔮 测灵根：测灵盘在 ${cfg.newborns} 名新生儿头顶转了一圈——一个亮的都没有（检出率约 ${cfg.rootChancePct}%）。灵根这事，强求不得，明年再测。（灵石 −${cfg.costStones}）`
          : `🔮 测灵根：${cfg.newborns} 名新生儿里测出 ${rooted} 个有灵根的孩子${found.length ? `——${found.map((d) => `${d.name}（资质「${dcfg.aptitudes.find((a) => a.id === d.aptitudeId)?.name ?? ""}」、特长${d.specialty}）`).join("、")}当场收入门下` : ""}${overflow > 0 ? `；名册已满，另有 ${overflow} 个孩子只记下名字住处，待名册有空再接` : ""}。（灵石 −${cfg.costStones}；检出率约 ${cfg.rootChancePct}%，封顶防泛滥）`);
        checkDeath(state, "测灵根后寿元耗尽");
        await saveState(ctx, state); return toResponse(state);
      }

      return toResponse(state);
    },
  }),
};
