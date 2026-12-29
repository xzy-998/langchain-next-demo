# 第 21 轮：模板机制映射初稿（17 个模板的专属机制、怪物、首领、恩赐、主题、剧情）

- 编写时间：2026-12-26 20:25（调研阶段第 21 轮）
- 依据：第 01–20 轮调研文档（`topics/01`–`20`）与 `99-design-mapping.md` 的目标清单；本轮为综合设计轮，不新增外部检索。
- 目的：给出 17 个主题模板 + 空白项目的完整映射初稿（第 22 轮做规则字段与数值表定稿，第 23 轮交叉验证与补查，第 24 轮定稿为 `99-design-mapping.md` 与实现计划）。本稿中的数值为初稿，第 22/24 轮可微调，但字段命名与模板身份尽量保持稳定。
- **注意：本稿若干数值与细节已被第 23 轮修订（`topics/23-cross-validation.md` R1–R80）与第 24 轮定稿（`docs/research/99-design-mapping.md`）覆盖，实现以定稿为准。**

## 一、命名与身份对照（现名 → 目标名，模板 ID 不变，新增 2 个 ID）

| # | 模板 ID | 现名 → 目标名 | mode | pillar | 一句话签名（signature） | 优先级 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | standard | 余烬远征（不变） | standard | standard | 用三选一恩赐与装备构筑，按尖峰与喘息节奏打穿 20 波 | P1 |
| 2 | endless | 无尽试炼 → 无尽回廊 | endless | endless | 每轮轮回重新加码难度词缀，带着分数选择继续深入或撤离结算 | P1 |
| 3 | horde | 疾风割草 → 千军割草 | standard（+killRush） | horde | 在怪潮里不断杀敌维持疾风连杀层数，层数越高打得越快 | P0 |
| 4 | bossrush | 首领连战（不变） | bossrush | bossrush | 每斩一王三选一祝福，用连战构筑滚雪球挑战四王 | P1 |
| 5 | defense | 核心守卫（不变） | defense | tower | 在出怪路径旁选位建塔、升级并决定索敌优先级，守住核心 | P0 |
| 6 | survival | 永夜弹幕 → 绝境求生 | survival | survival | 在 90 秒里撑过弹幕与精英潮，用补给三选一补齐短板 | P1 |
| 7 | bounty | 猎杀契约 → 悬赏猎人 | bounty（+extraction） | extraction | 进图搜刮、读条捡宝、完成悬赏，从撤离点带着战利品活着离开 | P0 |
| 8 | escort | 灵火护送（不变） | escort | escort | 守在灵火旁把它推过三段长夜，清掉近身敌人才能继续前进 | P0 |
| 9 | capture | 影刃夺阵 → 据点争夺 | capture | capture | 在两处阵眼之间来回踩点，算好分数与加时抢下控制权 | P1 |
| 10 | gate | 命运之门（不变） | gate | draft | 每波之后三选一挑门：要稀有恩赐、金币还是血誓诅咒，权衡换取 | P1 |
| 11 | challenge | 限时试炼 → 沙漏试炼 | challenge | challenge | 倒计时内清波、连击、少挨打，用综合得分冲击 S 级和最快纪录 | P1 |
| 12 | twinboss | 双王车轮战 → 双王轮影 | bossrush（+twinBoss） | twinboss | 同一场内两位首领共用一枚进攻令牌，决定先杀谁、怎么应对另一位的狂暴 | P0 |
| 13 | elitecarnival | 精英狂欢（不变） | standard（+eliteAffix） | elite | 看词缀决定先打谁；击杀精英回血刷技能，用连杀滚起狂欢 | P0 |
| 14 | cursetrial | 诅咒试炼（不变） | standard（+curseTrial） | curse | 每两波签一份诅咒契约：代价真实、试炼等级更高、奖励倍率更大 | P0 |
| 15 | siege | 塔防围城 → 攻城塔防 | defense（snake + siege） | towerSiege | 在更长的蛇形路径上用 6 种塔对抗首领攻城，塔会被拆、要重建 | P1 |
| 16 | gamble | 新增：命运赌坊 | gamble（新 mode） | gamble | 把金币押上赌桌：21 点押注、每 8 杀转一次老虎机，用筹码 × 倍率滚雪球或及时收手 | P0（新） |
| 17 | deck | 新增：尖塔牌组 | deck（新 mode） | deck | 每回合抽 5 张、3 点能量，读懂敌人意图分配攻击与格挡，用牌组构筑爬上尖塔 | P0（新） |
| 18 | blank | 空白项目 | any | sandbox | 空白骨架，自由编排 | — |

- 模板 `TemplateId` 保留现有 15 个值并新增 `'gamble' | 'deck'`；`GameplayMode` 新增 `'gamble' | 'deck'`；其余模板的 mode 不变（horde/elitecarnival/cursetrial 用 `standard` + 专属规则；twinboss 用 `bossrush` + `twinBossEnabled`；siege 用 `defense` + `towerPath: 'snake'` + `siegeEnabled`；bounty 保留原 `bounty` 契约字段以兼容旧配置，新增 `extractionEnabled` 开关：为 true 走搜打撤循环，为 false 保留旧的限时悬赏猎杀逻辑）。
- 优先级说明：P0 = 用户点名或同质化最严重（塔防、搜打撤、赌坊、牌组、双王、诅咒试炼、精英狂欢、千军割草、灵火护送）；P1 = 中改模板与基线。实际实现顺序在第 24 轮按依赖与工期排定。

## 二、跨模板共享底座（所有模板受益，不单独属于某个模板）

1. **模板元数据**（第 18 轮）：`GameTemplate` 增加 `version/pillar/signature/features/example/recommendedPreset`；`build()` 写入 `meta.templateId` 与 `meta.templateVersion`。
2. **内容体系扩展**：
   - `EnemyType` 新增 16 种（见附录 A，其中 13 种即时制 + 3 种回合制）；`BossKind` 新增 7 种（见附录 B）；默认 `enemies`/`bosses` 配置补齐新条目，`validateGameConfig` 自动接受新类型。
   - `BoonDef` 增加可选 `exclusive?: true`（仅该模板配置内出现）、`requires?: string[]`（共鸣/前置条件，第 09 轮）；`BoonEffect` 增加 `{ kind: 'rule'; key: RuleBoonKey; value: number }` 与 `{ kind: 'trigger'; trigger: TriggerKey; effect: RuleBoonKey; value: number; cooldown?: number }` 两类（具体 key 在第 22 轮定稿），所有新增专属恩赐都用这两类。
3. **波次节奏骨架**（第 13 轮）：10 波模板统一采用「1 教学 → 2–3 构筑 → 4 精英 → 5 小 Boss → 6 喘息 → 7–8 混编 → 9 精英高压 → 10 终局 Boss」；通用成长 `waveHpGrowth 1.14`、`waveDmgGrowth 1.08`、`waveSpeedGrowth 0.015`（封顶 +25%）、`clearGold = 20 + 4×wave`、每波预算 `6 × 1.15^(wave−1)`。已有独立节奏的模板（survival/escort/capture/bounty/endless/deck/gamble）不套此骨架，按各自时间轴。
4. **掉落与经济通用规则**（第 14 轮）：词缀档位 T1–T5（每 2 波升一档，T4+ 可出现复合词条）；`luckSoftCap 60`（超出部分 25% 折算，150 之后 10% 折算）；清波保底 1 次掉落判定；精英波额外 1 次判定；小 Boss 必出史诗+、终局 Boss 必出传说；传奇词缀保底（连续 2 次史诗无传奇词缀则第 3 次必出）；铁匠重铸（`60 + 25×wave`，每局 3 次）；祭坛可选“定向套装掉落”。
5. **手感与无障碍**（第 15 轮）：hitstop（暴击 3–4 帧、重击 5–8 帧、击杀 6–10 帧、上限 0.2 秒、`reducedMotion` 关闭）；trauma² 屏震（`maxOffset × trauma²`，常规 2–4px、大事件 ≤12px）；飘字 `damageNumbers: 'all' | 'crit' | 'off'` 与同目标 0.18 秒聚合；全屏闪光 0.34 秒闸门；音效限频保持并新增模板音效。
6. **输入与交互**（第 16 轮）：触控摇杆死区与按钮放大；`aimAssist` 0–1（触控/手柄默认 0.6/0.5，鼠标 0）；点击建造两步确认与统一验证函数；手柄灵敏度/震动强度/死区。
7. **首分钟与货架**（第 19 轮）：每个模板 1 个内置示例 + 一键试玩；每个模板 1 个首分钟教学拍；模板卡片显示 `signature`、专属主题色、动态预览；失败 5 秒可读败因 + 立即重试；PB/本地榜/每日挑战/图鉴回流钩子。
8. **Boss 阶段 2（可选通用）**：`bossPhase2Enabled`（bossrush/twinboss 默认 true）：Boss 血量 50% 时移速 +15%、攻速 +20%、解锁第二阶段招式（按 Boss 类型表）。

## 三、模板逐项映射

> 每个模板包含：专属机制 / 规则字段 / 专属怪物与首领 / 专属恩赐 / 主题 / 剧情 / 首分钟教学拍 / 示例 / 验收断言。规则字段的完整范围与校验在第 22 轮给出。

### 1. standard 余烬远征 —— pillar: standard

- **专属机制**：20 波按尖峰/喘息骨架重排（1 教学、4/9/14 精英、5/10/15 小 Boss、6/11/16 喘息、20 终局 Boss）；词缀档位 T1–T5；掉落保底与幸运软上限；铁匠重铸；传奇词缀保底；祭坛（间隔 4）与连杀赏金（每 15 杀）保留；通用升级三选一（18 枚基础恩赐 + 4 枚模板专属）。
- **规则字段（新增）**：通用波次/掉落字段（`waveHpGrowth`、`waveDmgGrowth`、`waveSpeedGrowth`、`clearGoldBase`、`clearGoldGrowth`、`breatherWaveEnabled`、`affixTierEnabled`、`luckSoftCap`、`bossMinRarity`、`finalBossMinRarity`、`legendaryPityEnabled`、`forgeReforgeEnabled/Cost/Growth/Max`、`wavePreviewEnabled`）；模板级默认：`waveEventsEnabled true`、`altarInterval 4`、`killStreakStep 15`。
- **专属怪物**：无新普通怪（使用既有 9 种）；精英波固定 1–2 只带 1–2 条词缀的精英；`eliteAffixEnabled true`。
- **专属首领**：既有 4 王（`golem` 第 5 波、`warden` 第 10 波、`matriarch` 第 15 波、`overlord` 第 20 波），全部启用阶段 2（50% 血量）；专属套装「余烬守望」（2 件：防御 +6；3 件：清波回血 +1%；5 件：攻击 +10%、对 Boss 伤害 +10%）。
- **专属恩赐（4）**：
  - 「余烬之心」`emberHeart`：kind rule，`healOnWaveClearPct +4%`（叠 3）。
  - 「历练」`seasoning`：kind rule，`xpGain +10%`、每局首次升级三选一可重掷 1 次（叠 2，仅数值 + 次数 1）。
  - 「收藏家」`collector`：kind rule，`lootLuck +8`（叠 3）。
  - 「余烬护符」`emberCharm`：kind stat，防御 +6 且减伤 +2%（叠 3）。
- **主题**：琥珀金 + 深蓝（`THEME_PRESETS[0]`）；音乐场景 battle/boss；overline「余烬纪元 · 裂隙再临」。
- **剧情**：heroRole 余烬行者；intro：「余烬纪元的第一百个冬天，裂隙在王座下重新裂开。\n你从灰里拾起一柄仍在发烫的剑，身后的城邦只剩下最后一盏灯。\n踏过二十重潮汐，把裂缝重新缝上——这是余烬行者唯一的路。」；ending：「裂隙的哀嚎在第二十道门前停住，余烬凝成新的王座。\n你把剑插回灰里，听见远处有人重新点起了灯。」；vitoryTitle「裂隙已封印」/ defeatTitle「余烬熄灭」（沿用现文案）。
- **首分钟教学拍**：第 1 波 4 只 crawler + 1 archer（教学波，压力 ≈0.6）；第 1 次升级（约 20–30 秒）快照显示“三选一 · 可重掷”；第 2 波结束后首次祭坛预告；首个奖励 60 秒内出现。
- **示例**：`example-standard`「余烬远征 · 初火」glyph 烬，themeIndex 0，combatStyle ember；描述：“标准 20 波远征：熔核守卫、霜狱督军、虚空主母与深渊君王坐镇第 5/10/15/20 波，词缀精英、余烬祭坛与传奇保底一应俱全。”
- **验收断言**：20 波、4 王在第 5/10/15/20 波；50% 血量触发阶段 2；波 1 敌方数量 ≤5 且无精英；词缀档位随波次提升；小 Boss 必出史诗+、第 20 波必出传说；铁匠重铸扣费与次数；4 枚专属恩赐可从三选一池抽到；示例体检 0 错误。

### 2. endless 无尽回廊 —— pillar: endless

- **专属机制**：8 波一轮循环（`endlessWaveMeta`）；每轮缩放：`hpMul = 1.22^(cycle−1)`、`dmgMul = 1.12^(cycle−1)`、移速 +3%/轮封顶 +30%；每轮 1 条轮换词缀（从 `endlessCycleModifiers` 池抽取：狂潮（敌人数量 +20%）/精英狂欢（精英 +2）/疾风（敌移速 +10%）/血月（敌伤 +10% 金币 +20%）/薄甲（玩家最大生命 −10% 金币 +25%）/双生（首领多 1 条词缀））；每轮末「轮回宝箱」：金币 + 恩赐三选一 + 回复 25% 生命，并弹出「继续深入 / 存分撤离」选择——撤离以当前得分结算并记录 `bestEndlessScore` 与评级（按轮数 S ≥12 / A ≥8 / B ≥5 / C ≥3）；第 12 轮后软上限：`hpMul` 超出部分按 √ 放缓（保证仍可推进但增长趋缓）；轮末首领按 golem → warden → matriarch → arbiter → mirage → overlord 轮换，第 2 轮起首领带 1 条随机词缀；保留 2 枚旧专属恩赐（洞察、壁垒）并新增 4 枚。
- **规则字段**：`endlessCycleHpMul 1.22`、`endlessCycleDmgMul 1.12`、`endlessCycleSpeedAdd 0.03`、`endlessCycleSpeedCap 0.3`、`endlessCycleModifierEnabled true`、`endlessCycleChestEnabled true`、`endlessChestHealPct 0.25`、`endlessBankEnabled true`、`endlessSoftCapCycle 12`；原有 `endlessExtraPerCycle`、`endlessElitePerCycle`、`endlessBossEnabled` 保留。
- **专属怪物**：无新普通怪；轮换词缀改变既有 9 种怪的数量/速度/伤害。
- **专属首领**：6 位既有首领按轮次轮换（每位都启用阶段 2，随轮次加 1 条词缀）。
- **专属恩赐（6，含 2 旧）**：
  - 「洞察」`insight`（旧）：经验 +12%（叠 5）。
  - 「壁垒」`aegis`（旧）：防御 +8（叠 5）。
  - 「轮回行者」`cycleWalker`：每通过 1 轮移速 +2%（叠 5，kind rule `endlessMovePct`）。
  - 「秘藏」`secretCache`：轮次宝箱金币 +25%（叠 3）。
  - 「余烬回生」`endlessRebirth`：轮末回血 +8%（叠 3）。
  - 「看破轮回」`cycleSight`：对首领伤害 +8%（叠 4）。
- **主题**：翡翠绿 + 暗紫（`THEME_PRESETS[3]`）；overline「无尽试炼 · 回廊轮回」；音乐用 battle，轮次 ≥6 切 boss 混音。
- **剧情**：heroName 循回者；intro：「回廊没有门，只有一段走不完的楼梯。\n每一步都会回到相似的风景，只是墙上的火把换了一种颜色。\n走到尽头的人会看见宝箱——也会被问到：还要再走一轮吗？」；ending：「你选择带着分数离开，回廊在身后继续旋转。\n最高处刻着你的名字，和一行小字：'这里没有尽头，只有更远的轮回。'」。
- **首分钟教学拍**：第 1 轮第 1 波 5 只 crawler（压力 ≈0.55）；HUD 显示“第 1 轮 · 第 1 波 / 8”；第 3 波后首个恩赐；第 8 波前提示“击败轮末首领可获得轮回宝箱”。
- **示例**：`example-endless`「回廊无尽」glyph 尽，themeIndex 3；描述：“八波一轮、循环无尽：每轮敌人指数增强并叠加一条轮换词缀，击败轮末首领开启轮回宝箱，可选择继续深入或存分撤离。”
- **验收断言**：第 2 轮 HP 系数 ≈1.22、伤害 ≈1.12；轮换词缀每轮 1 条且效果生效；轮末首领按序轮换且第 2 轮起带词缀；轮回宝箱触发恩赐三选一与 25% 回血；选择撤离后记录分数与评级并结束对局；第 13 轮 HP 系数按软上限计算；示例 0 错误。

### 3. horde 千军割草 —— pillar: horde

- **专属机制**：疾风连杀（`killRushEnabled`）：普怪击杀 +1 层、精英 +3 层、首领 +8 层，上限 15 层；每层 +2% 攻速、+1% 移速；3.5 秒无击杀清空（`killRushDecaySeconds`）；档位：5 层（拾取范围 +30%、移速再 +5%）、10 层（每 5 秒一次 0.4 秒冲击波 20% 攻击力）、15 层（击杀精英爆金币雨、立刻刷新闪避）；16 波（第 8 波 golem、第 16 波 overlord），`enemyHpPerWave 0.10` 更平缓、每波数量约为 standard 的 1.6 倍、同屏上限 90、精英/boss 比例降低；默认 `combatStyle: 'bow'`（灵弓自动瞄准），玩家更快更强；喘息波仍保留高密度小怪（“小潮”），保持割草不断连。
- **规则字段**：`killRushEnabled true`、`killRushNormalKills 1`、`killRushEliteKills 3`、`killRushBossKills 8`、`killRushMaxStacks 15`、`killRushAttackPerStack 0.02`、`killRushMovePerStack 0.01`、`killRushDecaySeconds 3.5`、`killRushTierStacks [5,10,15]`、`hordeEnemyCap 90`、`hordeDensityMul 1.6`、`hordeWaveCount 16`。
- **专属怪物**：`swarmling` 虫群幼体（成群 6–10 只、血 18、速 155、伤 5）、`leaper` 跃击者（血 58、速 110、每 3 秒跃击 120px 突进、伤害 10）；其余用既有 crawler/assassin/flyer 等填充。
- **专属首领**：`golem`（第 8 波，带 1 条精英词缀）、`overlord`（第 16 波，阶段 2 召唤虫群）。
- **专属恩赐（5）**：`windBreath`「疾风之息」连杀断连时间 +0.8 秒（叠 2）；`comboMaster`「连击大师」每层攻速额外 +0.2%（叠 3）；`bloodBlade`「血刃」连杀 ≥10 层时吸血 +1.5%（叠 2）；`galeHunter`「疾风猎手」移速 +6%（叠 3）；`stormEye`「风暴之眼」15 层冲击波范围 +50%（叠 1）。
- **主题**：青绿 + 亮黄；overline「千军割草 · 潮汐狂潮」；音乐 battle 高强度。
- **剧情**：heroRole 疾风猎手；intro：「潮水一样的兽群漫过原野，没人数得清它们有多少只。\n你只需要比它们更快。\n杀得越快，风就越听你的话——别让风停下来。」；ending：「最后一波潮水退去，原野上只剩你的脚印和满地余烬。\n风还在吹，它记得你的名字。」；victoryTitle「潮汐平息」/ defeatTitle「被潮水淹没」。
- **首分钟教学拍**：第 1 波 10 只 crawler 迅速入场；HUD 右侧出现连杀层数条（0/15）；第 1 次击杀即开始叠层，教学浮字“击杀不断，攻速移速越快”；第 3 波首次出现带 `leaper` 的波次并提示“精英 +3 层”。
- **示例**：`example-horde`「疾风千军」glyph 潮；描述：“16 波高密度怪潮：疾风连杀叠到 15 层触发冲击波与金币雨，灵弓自动瞄准让你专心走位收割。”
- **验收断言**：击杀叠层与 3.5 秒衰减；15 层上限；5/10/15 档位触发；10 层冲击波按 5 秒冷却触发；默认弓流派；16 波；swarmling/leaper 出现在波次中；HUD 连杀数据在 `getState()` 暴露；专属恩赐生效。

### 4. bossrush 首领连战 —— pillar: bossrush

- **专属机制**：4 波 4 王（golem → warden → matriarch → overlord，每波带少量护卫小怪）；击杀首领回复 30% 生命并弹出**连战祝福**：展示 6 枚候选（公共池 3 + 专属池 3），选 1 获得（`bossRushBlessingChoiceCount 6`）；Boss 阶段 2（50% 血量：移速 +15%、攻速 +20%、解锁二阶招式）；连胜层数实时显示；连战奖励掉落提高（`bossLuck 70`、`bossItemCount 8`）。
- **规则字段**：`bossRushHealPct 0.3`、`bossRushBlessingEnabled true`、`bossRushBlessingChoiceCount 6`、`bossPhase2Enabled true`、`bossRushEnrageAtPct 0.5`。
- **专属怪物**：无新普通怪；每波护卫小怪 2–4 只（crawler/archer/brute）。
- **专属首领**：4 位既有首领（带阶段 2 新招式）：golem「熔岩新星」（阶段 2：环形熔岩 6 发）、warden「霜獄脉冲」（阶段 2：全屏减速 2 秒 + 冰锥）、matriarch「虫群召回」（阶段 2：召唤 4 只 splitter）、overlord「深渊裂隙」（阶段 2：随机传送 + 陨石落点 3 处）。
- **专属恩赐（5）**：`kingSlayer`「弑王」对首领伤害 +8%（叠 4）；`kingBlood`「王血」击杀首领后 8 秒内攻击 +20%（叠 1，刷新）；`warHeart`「连战之心」击杀首领回血额外 +5%（叠 3）；`executioner`「处刑者」对 30% 血以下首领伤害 +15%（叠 2）；`emberShield`「余烬盾」击杀首领获得 15% 最大生命护盾（叠 2）。
- **主题**：熔金 + 赤红；overline「首领连战 · 四王试炼」。
- **剧情**：heroRole 弑王挑战者；intro：「四座王座上的名字早已被遗忘，只剩钟声每隔百年敲响一次。\n试炼场不设小径——每一层都有一头王在等你。\n杀掉它，拿走它的祝福，再去敲下一扇门。」；ending：「钟声停了。四顶王冠滚落在地，你把它们排成一排，像四枚磨旧的硬币。」；victoryTitle「四王伏诛」/ defeatTitle「挑战中止」。
- **首分钟教学拍**：开场 1.4 秒第 1 王 golem 登场，HUD 显示「王 1/4 · 熔核巨像」；顶部预告 4 王顺序；第一次击杀后弹出 6 选 1 祝福并高亮专属祝福。
- **示例**：`example-bossrush`「四王试炼」glyph 王；描述：“四波四王：每斩一王回复生命并从 6 枚连战祝福中选 1，首领半血进入第二阶段，第四王深渊君王会召唤裂隙陨石。”
- **验收断言**：4 波各 1 王且在 50% 血量触发阶段 2；击杀后回血 30% 并弹出 6 选 1；选中的祝福进入恩赐计数；连胜层数 +1；专属恩赐在候选池中；示例 0 错误。

### 5. defense 核心守卫 —— pillar: tower

- **专属机制**：经典线性塔防。固定单路线 `lane`：`(86,400) → (300,400) → (300,610) → (610,610) → (610,420) → (720,400)`；12 个建塔点（第 17 轮初稿坐标）；**4 塔种**：基础箭塔 50g（34 伤 / 0.8s / 射程 360）、速射塔 65g（18 伤 / 0.35s / 320）、重炮塔 90g（55 伤 / 1.6s / 340，溅射 90）、冰霜塔 75g（14 伤 / 1.0s / 330，减速 40% 持续 1.6s）；升级 Lv2 ×1.55 伤害 +10% 射程（60% 造价），Lv3 ×2.3 伤害 +20% 射程（100% 造价）；出售返还 70%；索敌 4 种（最前/最强/最近/最多血，默认最前，可逐塔切换）；起始金币 160；清波金币 `20 + 4×波`；提前召唤奖励 20% 清波金币；波次预告显示下一波构成（新敌种提前一波预告）；10 波：1 教学（crawler ×4）、2 crawler+archer、3 首见 runner、4 精英波（runner + shieldbearer ×2 + 1 词缀精英）、5 小 Boss `golem`、6 喘息（crawler ×6，金币 ×1.2）、7 混编、8 精英高压（shieldbearer ×3 + archer）、9 预告 Boss（brute ×2 + shaman ×2 + runner）、10 终局 `overlord`（+ shieldbearer 护卫）；核心 1500 血，无回复（`coreRepairEnabled false`），玩家协防但塔为主力（`towerDefensePlayerScale 0.6`：塔防中主角伤害 ×0.6，避免玩家单体碾压）；障碍物 2 个（路径走廊外，仅视觉/阻挡走位）。
- **规则字段**：`towerBuildEnabled true`、`towerPath 'lane'`、`towerPathHalfWidth 36`、`towerSpotCount 12`、`towerSpotCoverageMin 200`、`towerStartGold 160`、`towerBuildCost 50/65/90/75`（按塔种）、`towerUpgradeCostPct [0.6, 1.0]`、`towerSellRefundPct 0.7`、`towerMaxLevel 3`、`towerClearBonus`、`towerEarlyCallBonus 0.2`、`towerKindsEnabled true`、`towerKindMode 'all'`（可选 4 种；`cycle`/`rapid`/`cannon`/`frost` 作为旧值保留兼容）、`towerDefensePlayerScale 0.6`、`towerWavePreviewEnabled true`；旧字段 `towerCount/towerRadius/towerDamage/towerInterval/towerRange` 仅在 `towerBuildEnabled=false`（direct 兼容模式）生效。
- **专属怪物**：`runner` 疾行蛛（血 26、速 175、伤 6；克制慢速单体）、`shieldbearer` 持盾卫（血 90 + 护盾 40、速 70、伤 12；克制速射/冰霜低伤，重炮溅射有效）。
- **专属首领**：`golem`（第 5 波，小 Boss，血 ×0.7 作为中期尖峰）、`overlord`（第 10 波，终局 Boss，带阶段 2）。
- **专属恩赐（5）**：`engineer`「工程师」塔伤害 +8%（叠 3）；`bountyOrder`「赏金令」清波金币 +15%（叠 3）；`frostCore`「冰核」冰霜塔减速 +8%、减速时长 +0.2 秒（叠 2）；`armorPierce`「破甲弹」重炮塔对护盾/护甲目标伤害 +20%（叠 2）；`command`「号令」塔射程 +6%（叠 3）。
- **主题**：青绿 + 石金；overline「核心守卫 · 塔防试炼」；音乐 battle（Boss 波切 boss）。
- **剧情**：heroRole 守核者；intro：「城邦的心脏是一枚悬在广场中央的核，它一跳，城墙上的灯就亮一次。\n敌人从北边的旧路涌来，它们不看你——只想熄灭那枚核。\n沿着路线建起塔，把它们一只只留在路上。」；ending：「最后一只怪物倒在核心前，核的光重新照亮了整座城。\n你听见塔楼上的齿轮又开始转动，像一首很慢的歌。」；victoryTitle「核心无恙」/ defeatTitle「核心崩毁」。
- **首分钟教学拍**：第 1 波 4 只 crawler 沿路径入场；1 号建塔点高亮并提示“点空位 → 选箭塔 → 确认”；首座基础箭塔半价（25g）；清完第 1 波提示“可提前开波拿奖励”；第 2 波提示升级第 1 座塔；第 3 波提示切换索敌为“最前”。
- **示例**：`example-defense`「核心守卫 · 铁壁」glyph 核；描述：“单路线经典塔防：沿路径 12 个建塔点，4 种塔可建可升可卖，第 5 波熔核巨像、第 10 波深渊君王压境。”
- **验收断言**：路径点长度与敌人全程用时；12 个建塔点均合法且每个点射程覆盖路径 ≥200px、总覆盖 ≥85%；4 塔种造价/伤害/射程/射速正确；Lv2/Lv3 伤害与射程倍率正确；出售返还 70%；索敌 first 选择进度最大者；波次预告与下一波一致；起始金币 160；清波/提前召唤金币；核心失守即失败；示例 0 错误。

### 6. survival 绝境求生 —— pillar: survival

- **专属机制**：90 秒时间轴：0–25 秒开场波（每 1.05 秒 3 只，同屏上限 44）；25 秒与 45 秒空投补给，弹出三选一（回复 25% 生命 / 8 秒减伤 30% / 8 秒攻速 +25%）；50% 进度（45 秒）精英潮：2 只带 1 条词缀的精英 + 4 只护卫，清掉后回归正常刷怪；80 秒与 86 秒两波环形弹幕（每波 12 发、45° 缺口、每发 18 伤害、间隔 0.5 秒旋转）；`survivalContactCap 4`：贴身近战怪同屏最多 4 只（额外刷出的改为远程/待命）；计时归零清场（`survivalClearOnTimer true`）并结算，剩余场上敌人消失；敌人配比：近战接触 ≥ 50%、远程与特殊 < 40%、精英 ≤ 10%（第 13 轮）；玩家 280 血、初始攻速与移速沿用现模板。
- **规则字段**：`survivalTimelineEnabled true`、`survivalSupplyAtPct [0.28, 0.5]`（对应 25/45 秒）、`survivalSupplyChoiceCount 3`、`survivalEliteSurgeAtPct 0.5`、`survivalBarrageWaves [0.89, 0.96]`、`survivalBarrageCount 12`、`survivalBarrageGapDeg 45`、`survivalBarrageBulletDamage 18`、`survivalContactCap 4`、`survivalClearOnTimer true`；旧字段 `survivalSeconds/Interval/Batch/EnemyCap/SupplyEnabled/SupplyInterval/SupplyPacks/SupplyHealPct/EliteSurgeEnabled/EliteAtPct/BarrageEnabled` 保留，`survivalTimelineEnabled=false` 时走旧逻辑。
- **专属怪物**：无新普通类型；限定接触怪池为 `crawler/assassin/splitter`（近战），远程池 `archer/shaman`，特殊 `bomber/totem`；精英潮用既有精英 + 1 条词缀。
- **专属首领**：无传统 Boss；精英潮 = 2 只精英（`eliteHpMult 2.2`、`eliteDamageMult 1.25`、带 1 词缀）。
- **专属恩赐（5）**：`endurance`「耐久」最大生命 +40（叠 3）；`supplyExpert`「补给专家」补给回复 +10%（叠 2）；`barrageExpert`「弹幕专家」受到弹幕伤害 −15%（叠 2）；`survivalInstinct`「生存本能」生命 <30% 时移速 +15%（叠 1）；`lastStand`「余烬坚守」最后 15 秒伤害 +20%（叠 1）。
- **主题**：深蓝 + 冷青；overline「永夜弹幕 · 生存倒计时」。
- **剧情**：heroRole 永夜行者；intro：「永夜降临后的第九十天，城外的一切都会移动。\n你在一座废弃的钟楼下撑开灯，倒计时从 90 开始。\n撑到归零，黎明会替你把它们赶回去。」；ending：「倒计时归零的那一瞬，钟楼顶上的灯闪了一下。\n弹幕散尽，你听见很久没听过的声音——远处有人在敲晨钟。」；victoryTitle「撑过永夜」/ defeatTitle「永夜吞没」。
- **首分钟教学拍**：开局倒计时直接开始；10 秒内提示“撑到倒计时归零”；25 秒弹出首个补给三选一（高亮推荐项），45 秒精英潮前 3 秒预警。
- **示例**：`example-survival`「永夜求生」glyph 弹；描述：“90 秒弹幕生存：25/45 秒空投补给三选一，50% 进度精英潮，80 秒起两轮环形缺口弹幕，撑到归零即胜。”
- **验收断言**：90 秒时间轴事件按时触发（补给 2 次、精英潮 1 次、弹幕 2 波）；补给三选一可生效；接触怪同屏 ≤4；计时归零清场并结算胜利；关闭 `survivalTimelineEnabled` 后旧逻辑行为不变；专属恩赐生效；示例 0 错误。

### 7. bounty 悬赏猎人（搜打撤）—— pillar: extraction

- **专属机制**（`extractionEnabled true`）：210 秒突袭时限；场景开放场地（无障碍或少量障碍）内 6 个搜刮点（固定 6 个点位，每点 1–2 件战利品）；靠近搜刮点按住/点击读条：普通 0.8 秒、稀有 1.6 秒、传说 2.6 秒（`extractionChannelTiers`），读条中受击打断并回退 25% 进度；背包 8 格 + 安全箱 2 格（`extractionBagCap 8`、`extractionSafeSlots 2`、`extractionBagUpgrade` 可扩到 10/12 与 4 安全箱，营地购买）；2 个撤离点（`extractionPoints 2`，随机在地图两侧）——站在撤离圈内 6 秒读条（`extractionChannelSeconds 6`），受击打断重置 50%，读条完成即成功撤离并结算搜刮到的装备与金币；撤离失败条件：生命归零 → 阵亡：背包内装备 70% 丢失、金币 −20%、安全箱保留；保险：花金币为背包投保（`extractionInsureCost`），失败时返还 50% 已投保物品；悬赏目标（可选）：每局随机 3 个精英悬赏目标（在 3 个固定点刷新），击杀额外金币 + 高稀有装备（保留旧字段 `bountyTargets`）；营地（撤离成功后进入，`GameState` 营地面板或复用 `inventory`）：金币出口 = 回血药剂（`extractionCampHealCost`）、背包扩容、安全箱扩容、保险、重铸券；胜利条件：成功撤离 1 次即本局胜利（可连续多次出击，单模板示例为 3 次出击/3 次撤离目标，`extractionRaidsToWin 3`）；失败：阵亡且安全箱为空/金币耗尽视为本局失败？——简化：单次出击阵亡即结束本局（结算安全箱保留物），成功撤离满 `extractionRaidsToWin` 次通关。
- **规则字段**：`extractionEnabled true`、`extractionRaidSeconds 210`、`extractionChannelTiers [0.8,1.6,2.6]`、`extractionChannelInterruptPct 0.25`、`extractionBagCap 8`、`extractionSafeSlots 2`、`extractionPoints 2`、`extractionChannelSeconds 6`、`extractionExtractInterruptPct 0.5`、`extractionDeathDropPct 0.7`、`extractionDeathGoldLossPct 0.2`、`extractionInsureCost 40`、`extractionInsureReturnPct 0.5`、`extractionLootPoints 6`、`extractionRaidsToWin 3`、`extractionCampEnabled true`、`extractionBagUpgradeCost [80, 140]`、`extractionSafeUpgradeCost 120`、`extractionCampHealCost 25`、`extractionHoundmasterAt 0.6`；旧字段 `bountyContracts/bountyTargets/bountySeconds/bountyModifier*` 保留，`extractionEnabled=false` 时走旧悬赏猎杀逻辑（兼容旧配置与测试）。
- **专属怪物**：`scavenger` 拾荒鼠（血 35、速 150、不主动攻击；拾取场景中未拾取的掉落并逃向边缘，击杀掉回）、`hound` 猎犬（血 55、速 165、伤 9；追踪玩家，读条时打断）、`gunner` 枪手（血 70、速 80、远程 8 伤/1.4s，射程 360）。
- **专属首领**：`houndmaster`「猎场主 · 犬王」（新 boss；第 126 秒（60%）在中心区登场，血 2600；招式：召唤 2 只猎犬、飞扑 18 伤、咆哮打断 240 半径内读条；击杀必掉 1 件史诗+并给 1 个搜刮点升级为传说）。
- **专属恩赐（5）**：`lightHands`「轻装快手」搜刮读条 −15%（叠 2）；`safeCase`「保险箱」安全箱 +1 格（叠 2）；`hunterEye`「猎人之眼」搜刮点与悬赏掉落幸运 +12（叠 3）；`desperado`「亡命徒」撤离读条 −20%，阵亡金币损失减半（叠 1）；`greed`「贪婪」撤离结算金币 +20%（叠 3）。
- **主题**：军绿 + 锈橙；overline「悬赏猎人 · 搜打撤」；intro/ending 偏废土猎场。
- **剧情**：heroRole 悬赏猎人；intro：「裂隙撕开的那一夜，城邦的金库和怪物一起被卷进了废土。\n猎人营地在废墟边缘支起了灯：进去的人带回战利品，带不回来的人留下名字。\n搜刮、撤离、活着回来——这就是猎人的规矩。」；ending：「你把最后一只箱子放上营地的柜台，里面装着别人不敢来拿的东西。\n营地的灯照在你身上，有人在背后小声说：'又是他活着回来了。'」；victoryTitle「满载而归」/ defeatTitle「葬身废墟」。
- **首分钟教学拍**：进入突袭后 5 秒出现第 1 个搜刮点指引（“靠近并按住搜刮”），首个搜刮点固定为普通品质必得；60 秒内 HUD 方向箭头指向最近撤离点；首次开箱时提示“背包 8 格 · 安全箱 2 格”。
- **示例**：`example-bounty`「残域搜刮」glyph 猎；描述：“210 秒搜打撤：6 个搜刮点三档读条，8+2 背包与安全箱，2 个撤离点，阵亡掉落、保险与营地商店；猎场主·犬王在 126 秒巡场。”
- **验收断言**：搜刮点 6 个且三档读条时长正确；受击打断回退 25%；背包 8 格、安全箱 2 格；撤离读条 6 秒、受击回退 50%、完成即撤离成功；阵亡丢失 70% 背包与 20% 金币、安全箱保留；保险赔付 50%；营地商店 4 类消费扣费正确；悬赏目标 3 个与奖励；犬王 60% 时间登场；旧模式（`extractionEnabled=false`）测试继续通过；示例 0 错误。

### 8. escort 灵火护送 —— pillar: escort

- **专属机制**：灵火推车（Payload）：全程 3 段 + 2 个检查点（`escortSegments 3`、`escortCheckpoints 2`）；灵火沿固定路线推进（总时长 75 秒，`escortDuration`），推进条件：玩家在灵火 160px 内（`escortPushRadius`）且 120px 内无敌人（`escortContestRadius`）→ 推进；否则停止；玩家离开推车区超过 3 秒（`escortRollbackDelay`）→ 灵火以 0.25×（`escortRollbackRate`）速度回滚，但不回滚过最近检查点；推进时灵火每秒回复 1.5% 最大生命（`escortFlameRegenPct`），并给 220px 内玩家 +10% 攻速光环；到达检查点：清场当前敌人并回复 20% 灵火生命；第 2 段末 Boss `warden` 拦截（击杀后推进 15% 进度并回 10% 灵火血）；若 75 秒内未到终点 → 进入 20 秒加时（`escortOvertimeSeconds 20`，加时期间灵火不回血、不再回滚检查点，到达终点仍可胜利，超时失败）；胜利：灵火到达终点（100%）；失败：灵火生命归零或加时结束未到达。
- **规则字段**：`escortPushRadius 160`、`escortContestRadius 120`、`escortRollbackDelay 3`、`escortRollbackRate 0.25`、`escortFlameRegenPct 0.015`、`escortHasteAuraPct 0.1`、`escortHasteAuraRadius 220`、`escortCheckpointHealPct 0.2`、`escortOvertimeEnabled true`、`escortOvertimeSeconds 20`、`escortSegments 3`、`escortCheckpoints 2`、`escortBossAtSegment 2`、`escortBossKind 'warden'`；旧字段 `escortDuration/escortFlameHp/escortSpawnInterval/escortSpawnBatch` 保留。
- **专属怪物**：`lampkiller` 熄灯者（血 48、速 95、远程：每 2 秒向灵火发射 10 伤灯焰；玩家靠近 120px 内时向后跃 90px 逃跑 1.2 秒）；`flyer` 既有（优先飞向灵火）。
- **专属首领**：`warden` 霜狱督军（第 2 段末拦截；血量 ×0.6 作为中段尖峰）。
- **专属恩赐（4）**：`flameGuardian`「护火者」推车判定半径 +25%（叠 2）；`kindling`「薪火」灵火回血 +50%（叠 2）；`vigil`「守夜」灵火 200px 内敌人移速 −10%（叠 2）；`dawnlight`「晨光」到达检查点时额外回复 10% 灵火生命（叠 1）。
- **主题**：暖橙 + 夜空蓝；overline「长夜行灯 · 护送灵火」；音乐 battle。
- **剧情**：heroName 引火者；intro：「长夜吞没了整片原野，只有一簇灵火尚未熄灭。\n敌人循着光而来，它们不在乎你——只想吹灭那点火。\n护着它穿过三段长夜，走到黎明该出现的地方。」；ending：「灵火落入长夜尽头的灯台，原野上亮起第二颗太阳。\n你回头望了一眼来路，黑暗里已开满了细小的光。」（沿用现文案）；victoryTitle「灵火抵岸」/ defeatTitle「灯火熄灭」。
- **首分钟教学拍**：灵火出现在起点，第 1 批 3 只 crawler；HUD 进度条分 3 段并标出 2 个检查点；10 秒时提示“站在灵火旁，且周围无敌人才会前进”。
- **示例**：`example-escort`「余烬护送」glyph 护（沿用）；描述：“三段式推车护火：守在灵火旁才推进，离开或身边有敌人就会停；检查点回血、第 2 段末霜狱督军拦截、超时进入加时，熄灯者会远远地朝灵火放冷箭。”
- **验收断言**：推进/停止判定（玩家距离、敌人距离）；3 秒后回滚 0.25× 且不越过检查点；推进时灵火回血 1.5%/s 与 +10% 攻速光环；检查点回血与清场；第 2 段末 warden 登场且击杀推进进度；加时 20 秒；灵火归零失败；lampkiller 攻击灵火与靠近逃跑行为；专属恩赐；示例 0 错误。

### 9. capture 据点争夺 —— pillar: capture

- **专属机制**：2 据点（A/B）；占点读条 12 秒（`captureSeconds`）；站内 118px（`captureRadius`）且无敌人才推进；有敌人时进度暂停并保留；无人且无己方在圈内时进度以 50% 速率回落（`captureDecayRate 0.5`）；**分数制**：每占领 1 个据点每秒 +1 分（`captureScorePerSecond 1`），目标分 60（`captureTargetScore 60`），先到 60 分者胜；同时占领两据点 → 得分 ×1.5 且玩家获得区域 Buff（攻击 +10%，`captureZoneBuffPct 0.1`）；时限 150 秒；若结束时无人达到 60 分或分差 ≤5 → 20 秒加时（`captureOvertimeSeconds 20`，先达到目标或加时结束分高者胜）；每占 1 个据点触发一次反扑（精英刺客 2 + 持旗手 1）；第二次占点后 `arbiter` 出场（血量 ×0.6）阻止玩家；`bannerman` 在据点内使占领进度暂停并缓慢反向（−25%/秒）。
- **规则字段**：`captureScorePerSecond 1`、`captureTargetScore 60`、`captureContestPause true`、`captureDecayRate 0.5`、`captureOvertimeEnabled true`、`captureOvertimeSeconds 20`、`captureZoneBuffPct 0.1`、`captureDoubleZoneBonus 1.5`、`captureBossAtCaptures 2`；旧字段 `captureZones/captureSeconds/captureRadius/captureTimeLimit/captureSpawnInterval` 保留。
- **专属怪物**：`bannerman` 持旗手（血 75、速 85、伤 8；进入据点后使据点进度每秒 −25%）。
- **专属首领**：`arbiter` 机关裁决者（第二次占点后出场，血量 ×0.6；招式：机关射击与护盾）。
- **专属恩赐（4）**：`echoZone`「阵眼回响」占点期间攻速 +10%（叠 2）；`twinZone`「双阵」两据点同时占领时伤害 +15%（叠 2）；`holdGround`「固守」离开据点后进度衰减 −30%（叠 2）；`swiftStep`「疾步」据点内移速 +10%（叠 1）。
- **主题**：幽紫 + 冷蓝；overline「据点争夺 · 暗夜夺阵」。
- **剧情**：heroName 影刃；intro：「城邦的阵眼被敌潮占据，每一处都涌出新的爪牙。\n你带着一柄影刃潜入夜色，要在天亮前夺回所有阵眼。\n站进去，清干净，守住那道读条——时间不站在你这边。」；ending：「最后一处阵眼亮起幽紫的印记，敌潮像退去的潮水般消散。\n你甩去刃上的暗影，在天亮前隐入城邦的屋檐。」（沿用）；victoryTitle「阵眼尽夺」/ defeatTitle「阵眼失守」。
- **首分钟教学拍**：开局显示两据点与分数条（0/60）；提示“站进据点读条、清掉据点内敌人”；首个据点（A）30 秒内可占领；占下 A 后提示“守住它得分，或去抢 B 触发双阵”。
- **示例**：`example-capture`「影刃夺阵」glyph 占，themeIndex 4，combatStyle shadow；描述：“两据点分数争夺：占点读条 12 秒、目标 60 分、双阵加成与 20 秒加时；持旗手会拖住进度，第二次占点后裁决者登场。”
- **验收断言**：分数每秒累加与目标分 60 胜利；争夺暂停与 50% 衰减；双据点 ×1.5 与 Buff +10%；加时判定；bannerman 反向；arbiter 在第二次占点后出场；专属恩赐；示例 0 错误。

### 10. gate 命运之门 —— pillar: draft

- **专属机制**：每清一波开一次门（`gateChoices 3`，可配 2–4）；门稀有度按波次权重：波 1–3 为 70/26/4、波 4–7 为 55/35/10、波 8+ 为 40/40/20（普通/稀有/史诗，`gateRarityWeights`）；门池与效果：恩赐之门（普通：数值恩赐 1 枚；稀有：恩赐三选一；史诗：稀有恩赐 + 额外金币）、财富之门（金币 `30+8×波` × 稀有度倍率）、复苏之门（回复 25%/35%/50% 生命）、武装之门（获得 1 件史诗+ / 传说装备，按稀有度）、力量之门（2 波内攻击 +15%/20%/25%）、生机之门（本局最大生命 +40/+60/+80）、血誓之门（明码标价“获得/代价”：如“攻击 +20% / 每波开始受到 5% 最大生命伤害”）；**跳过**（`gateSkipEnabled`）：跳过得 `15 + 4×波` 金币 + 回复 4% 生命；**刷新**（`gateRefreshEnabled`）：花 `10 + 6 × 已刷新次数` 金币重掷当前三扇门；**放逐**（`gateBanishCount 2`）：每局 2 次，指定门外的一种门类型以后不再出现；**共鸣（双重）恩赐**：`requires: [boonA, boonB]` 的 6 枚组合恩赐，同时拥有前置两枚时自动激活并在 HUD 显示；祭坛关闭（`altarEnabled false`）；12 波：默认 11 波 + 终局 overlord（第 6 波 `mirage`）。
- **规则字段**：`gateSkipEnabled true`、`gateSkipGoldBase 15`、`gateSkipGoldPerWave 4`、`gateSkipHealPct 0.04`、`gateRefreshEnabled true`、`gateRefreshBaseCost 10`、`gateRefreshStepCost 6`、`gateBanishCount 2`、`gateRarityWeights`（可省略用默认三段）、`gateResonanceEnabled true`；旧字段 `gateChoices/gateCurseEnabled` 保留。
- **专属怪物**：无新普通怪；第 6 波 `mirage`、第 12 波 `overlord`（阶段 2）。
- **专属首领**：`mirage`（第 6 波，镜像守卫）、`overlord`（第 12 波，门扉尽头）。
- **专属恩赐（2 普通 + 6 共鸣）**：`gateKeeper`「拾门者」门内金币 +25%（叠 2）；`fateChip`「命运筹码」刷新费用 −30%（叠 1）；共鸣：`resonanceEmberFrost`「冰火同炉」（攻击 +10%，技能命中附加减速 1 秒；需「狂怒」+「霜噬」）；`resonanceThunder`「雷霆余烬」（暴击时对 2 个敌人溅射 25% 伤害；需「锋锐」+「奥能」）；`resonanceLeech`「噬魂护盾」（吸血 +2%，获得护盾时回复 10% 生命；需「噬魂」+「坚垒」）；`resonanceTitan`「巨像之怒」（最大生命 +10%，攻击 +6%；需「铁壁」+「巨像」）；`resonanceSlayer`「猎王之眼」（对首领 +12%，处决阈值 +5%；需「弑君」+「处决」）；`resonanceTime`「时之涟漪」（冷却 −8%，暴伤 +15%；需「时之沙」+「致命」）。
- **主题**：紫金 + 深空；overline「万门回廊 · 命运抉择」。
- **剧情**：heroName 推门者；intro/ending 沿用现有；victoryTitle「门后黎明」/ defeatTitle「困于门廊」。
- **首分钟教学拍**：第 1 波后第一组门弹出（3 张卡，带稀有度边框）；第 1 次必出 1 扇恩赐之门 + 1 扇金币/复苏之门 + 1 扇随机门；卡片下方显示“跳过 +N 金币回复 4%”按钮；第 2 次门提示可刷新/放逐。
- **示例**：`example-gate`「命门行者」glyph 门，themeIndex 4，combatStyle shadow（沿用）；描述：“每清一波三选一命运之门：按波次稀有度权重出 70/26/4 → 55/35/10 → 40/40/20，可跳过换金币、刷新、放逐；集齐组合触发 6 种共鸣恩赐。”
- **验收断言**：三档波次稀有度权重分布（固定种子容差）；跳过金币公式 `15+4×wave` 与回血 4%；刷新费用 `10+6×count`；放逐 2 次后对应门不再出现；共鸣恩赐在满足 `requires` 后生效；血誓门显示获得/代价；示例 0 错误。

### 11. challenge 沙漏试炼 —— pillar: challenge

- **专属机制**：210 秒倒计时清 8 波（wave 4 golem、wave 8 warden）；**综合评分 100**：时间分 40（剩余时间/总时限 ×40）+ 生存分 25（剩余生命/最大生命 ×25）+ 连击分 20（峰值连击倍率映射 ×1.0–2.0 → 归一化 ×20）+ 无伤与全清分 15（全程无伤 +15；受伤但未死 +8）；评级：S ≥ 90、A ≥ 75、B ≥ 58、C ≥ 40；连击：连续击杀提升连击倍率（每 10 连击 +0.1，上限 ×2.0；3 秒无击杀开始衰减，每秒 −0.2；受伤时 −0.3）；**每日试炼**：`challengeDailyEnabled` 时用 `hash(YYYY-MM-DD + configVersion + 'pixi-arpg')` 抽 3 条词缀（从 12+ 词缀池：现有 6 条 + 新增 6 条：精英强化（精英血 +20%）、弹幕干扰（定时 6 发弹幕）、回血抑制（回血 −30%）、冷却延长（技能冷却 +15%）、分裂增生（splitter 多 2 只）、宝箱稀缺（金币 −20%，掉落幸运 +20））；PB 分段记录（每段用时/分项得分/总分，`metaProgress` 存 `challengeBestBreakdown`）；结算与失败页提供「一键重试」按钮；结算展示评分分解与 S/A/B/C。
- **规则字段**：`challengeScoreMode 'composite'`、`challengeComboEnabled true`、`challengeComboStep 0.1`、`challengeComboMax 2.0`、`challengeComboDecayPerSec 0.2`、`challengeScoreWeights { time: 40, survival: 25, combo: 20, noHit: 15 }`、`challengeRankThresholds { S: 90, A: 75, B: 58, C: 40 }`、`challengeDailyEnabled true`、`challengeDailyModifierCount 3`；旧字段 `challengeSeconds/challengeModifierIds` 保留。
- **专属怪物**：复用 9 种；词缀池扩充到 12+ 改变敌人行为。
- **专属首领**：`golem`（第 4 波，血量 ×0.8）、`warden`（第 8 波，阶段 2）。
- **专属恩赐（4）**：`hourglassShard`「沙漏碎片」剩余时间 +10 秒（叠 2）；`comboEngine`「连击引擎」连击倍率上限 +0.2（叠 2）；`ironWall`「铁壁」生存分 +10%（叠 2）；`precision`「精准」暴击 +6%（叠 3）。
- **主题**：玫红 + 暗金；overline「沙漏试炼 · 限时挑战」。
- **剧情**：heroName 试炼者；intro：「试炼场的沙漏已经翻转。\n八波来敌、巨像与霜狱督军，都必须在倒计时归零前倒下。\n每多留下一秒，最终评级就更高一档。」；ending：「倒计时停在最后一刻之前，试炼场的钟声为胜利者长鸣。」（沿用）；victoryTitle「挑战达成」/ defeatTitle「挑战失败」。
- **首分钟教学拍**：倒计时立即开始，HUD 显示「目标：210 秒清 8 波 · 当前 S 线 150 秒预测」；第 1 波 4 只 crawler + 2 archer；击杀第 1 只怪时出现连击倍率条（×1.0）。
- **示例**：`example-challenge`「沙漏试炼」glyph 挑，themeIndex 2（沿用）；描述：“210 秒内清 8 波：综合评分 100（时间 40 / 生存 25 / 连击 20 / 无伤全清 15），S ≥ 90 分；每日试炼更换 3 条词缀，记录分项 PB 与一键重试。”
- **验收断言**：综合评分四项权重求和为 100 且满分 ≤100；阈值 90/75/58/40 映射正确；连击倍率增长/衰减/受伤惩罚；受伤后无伤分 = 8；每日词缀 3 条且同日期同配置确定；分项 PB 记录；一键重试重置状态；专属恩赐；示例 0 错误。

### 12. twinboss 双王轮影 —— pillar: twinboss

- **专属机制**：**同场双王**（`twinBossEnabled true`，不再使用 `bossQueue` 顺序出场）：每场同时生成两位 Boss；**进攻令牌**：只有持有令牌的首领主动进攻（追击/释放主招式），另一位伙伴在场边游走并以 50% 频率释放远程小招；令牌每 3.5 秒（`twinBossTokenInterval`）轮换一次，轮换前 0.5 秒出现「换令牌」预警光圈；伙伴系数：生命 ×0.6（`twinBossPartnerHpMul`）、伤害 ×0.75（`twinBossPartnerDmgMul`）；**狂暴**：一位倒下后，另一位回复 30% 最大生命（`twinBossEnrageHealPct`）、攻速 +15%（`twinBossEnrageHaste`）、解锁“继承招式”（继承倒下者的特征招式，按击杀顺序不同：先杀 A → B 继承 A 的招式；先杀 B → A 继承 B 的招式）；6 场编排：1 `golem + warden`、2 `matriarch + mirage`、3 `arbiter + golem`、4 `warden + mirage`、5 `arbiter + matriarch`、6 `overlord + arbiter`；每场 2–4 只护卫小怪（按场次 2/2/3/3/4/4）；击杀回血 25%（`bossRushHealPct 0.25`）+ 连战祝福三选一；波次 6 场；每场 Boss 阶段 2 与狂暴叠加（若一位先进入 50% 阶段 2，另一位未死时不会狂暴）。
- **规则字段**：`twinBossEnabled true`、`twinBossTokenInterval 3.5`、`twinBossTokenWarnTime 0.5`、`twinBossPartnerHpMul 0.6`、`twinBossPartnerDmgMul 0.75`、`twinBossEnrageHealPct 0.3`、`twinBossEnrageHaste 0.15`、`twinBossInheritMove true`、`twinBossPartnerSkillFreqMul 0.5`、`twinBossEncounters 6`；旧 `bossQueue` 仅在 `twinBossEnabled=false` 时使用。
- **专属怪物**：无新普通类型；每场护卫小怪（brute/archer/flyer/assassin/shaman/splitter 轮换）。
- **专属首领**：6 位既有首领两两组合 + 继承招式（无新 Boss 类型）；组合与继承表：
  - golem（熔核新星/砸地）→ 被继承：熔岩新星（6 发环形熔岩）；warden（霜獄脉冲/冰锥）→ 被继承：霜獄脉冲（全屏减速 2 秒）；matriarch（虫群/毒雾）→ 被继承：召唤 2 只 splitter；mirage（镜像分身/幻影弹）→ 被继承：分裂 3 枚追踪幻影弹；arbiter（机关射击/护盾）→ 被继承：机关护盾（15% 最大生命）；overlord（裂隙陨石/传送）→ 被继承：随机 2 处陨石落点。
- **专属恩赐（4）**：`kingSlayerTwin`「斩王」击杀一位后 6 秒内伤害 +20%（叠 1）；`insightTwin`「识破」持令牌者受到伤害 −12%（叠 2）；`reverseScale`「逆鳞」伙伴狂暴时你获得 8 秒攻速 +15%（叠 1）；`twinHunter`「双王猎人」范围技能伤害 +20%（叠 2）。
- **主题**：霜蓝 × 熔橙双色；overline「双王轮影 · 连战试炼」。
- **剧情**：heroName 弑王挑战者；intro：「试炼场的规则只有一条：每次推开一扇门，都会同时面对两位王。\n他们共用一枚进攻令牌，谁握着它，谁就进攻。\n看清楚令牌在谁手里，然后决定——先杀哪一个。」；ending：「最后一枚令牌落在地上，十二顶王冠滚作一团。\n你拄着武器站在试炼场中央，听见远处传来新挑战者的脚步声。」；victoryTitle「双王尽覆」/ defeatTitle「止步车轮」。
- **首分钟教学拍**：第 1 场 golem + warden 同时登场；HUD 双王血条与令牌图标；开场 3 秒浮字“只有持令牌的王会进攻”；第 1 次令牌轮换前 0.5 秒出现预警光环与音效提示。
- **示例**：`example-twinboss`「双王轮影」glyph 双，themeIndex 1（沿用）；描述：“六场同场双王：进攻令牌每 3.5 秒轮换，伙伴生命 ×0.6 / 伤害 ×0.75；一位倒下后另一位回血 30%、攻速 +15% 并继承倒下者的招式。”
- **验收断言**：同场两位 Boss 同时存在且 `bossQueue` 为空；令牌 3.5 秒轮换且仅持令牌者使用主招式；伙伴 HP/伤害系数正确；倒下一位后另一位回血 30%、攻速 +15%、获得继承招式；`twinBossEnabled=false` 时旧顺序逻辑保持；6 场编排；点击/触控无异常；示例 0 错误。

### 13. elitecarnival 精英狂欢 —— pillar: elite

- **专属机制**：词缀池扩充到 **8 条**（现有 5 条 + 新增 3 条）：进攻 = 爆裂、狂怒、迅捷、投石；防御 = 护盾、再生；召唤/控制 = 分裂、冰环；生成规则：精英词缀数 1–3（波 1–4 为 1–2 条，波 5+ 为 2–3 条），组合约束：进攻 ≤2、防御 ≤1、控制 ≤1，且不重复；每多 1 条词缀：幸运 +10、金币 +15%、经验 +20%；新词缀数值：**冰环**（0.8 秒地面预警后 90 半径冻结 1.2 秒，冷却 12 秒）、**投石**（0.9 秒前摇后 3 发固定落点圆，落点半径 70、伤害 1.2 倍、冷却 6 秒）、**再生**（每秒回复 2% 最大生命，受击后中断 3 秒）；**精英猎手**（`eliteSlayerEnabled`）：击杀精英回复 12% 最大生命并立刻刷新 Q/E 冷却；6 秒内再击杀精英 → 0.6 秒全屏冲击波（30% 攻击力）+ 飘字“精英猎手 ×N”；10 波骨架：1 精英初鸣（1 只 1 词缀）、2 迅捷先遣（1 只）、3 盾卫登场（2 只）、4 镜主扰阵（2 只 + `mirage` 小 Boss）、5 狂欢波（4 只 2–3 词缀精英 + 精英之王 `eliteking`）、6 喘息精英（2 只 2 词缀 + 金币 +20%）、7 裂殖狂潮（3 只）、8 熔核暴走（3 只 + `arbiter` 小 Boss）、9 词缀共鸣（3 只高压）、10 终焉精英（3 只 + `overlord` 阶段 2）；祭坛间隔 3；精英必掉装备（`eliteItemChance 1`）；精英词缀掉落加成合计（词缀数 × 上述百分比）；图鉴记录词缀应对说明。
- **规则字段**：`eliteAffixEnabled true`、`eliteAffixMaxCount 3`、`eliteAffixMinWaveFor3 5`、`eliteAffixCategoryLimits { offense: 2, defense: 1, control: 1 }`、`eliteAffixRewardLuckPerAffix 10`、`eliteAffixRewardGoldPct 0.15`、`eliteAffixRewardXpPct 0.2`、`eliteAffixFrostRingEnabled true`、`eliteAffixMortarEnabled true`、`eliteAffixRegenEnabled true`、`eliteSlayerEnabled true`、`eliteSlayerHealPct 0.12`、`eliteSlayerChainWindow 6`、`eliteSlayerShockwavePct 0.3`、`eliteSlayerShockwaveDuration 0.6`、`eliteKingEnabled true`；旧字段 `eliteAffixEnabled` 保留。
- **专属怪物**：既有 9 种均可带词缀；新增精英词缀行为（冰环/投石/再生）；`eliteking` 精英之王（BossKind 新增：3 条词缀、血量 ×3、掉宝箱）。
- **专属首领**：`eliteking`「精英之王」（第 5 波，3 词缀：爆裂 + 护盾 + 冰环，血量 ×3，掉宝箱：金币 + 恩赐三选一 + 史诗装备）；`mirage`（第 4 波，小 Boss 血量 ×0.6）、`arbiter`（第 8 波，血量 ×0.6）、`overlord`（第 10 波，阶段 2）。
- **专属恩赐（5）**：`hunter`「猎手」对精英伤害 +15%（叠 3）；`shieldBreaker`「破盾者」对护盾与再生目标伤害 +20%（叠 3）；`bountyHunter`「赏金猎人」精英掉落金币 +20%（叠 3）；`bloodbath`「浴血」击杀精英回复量 +50%（叠 2）；`elitePressure`「精英威压」精英血量 +20% 但受到伤害 +10%（叠 1，风险换收益）。
- **主题**：暗红 + 金；overline「精英狂潮 · 词缀盛宴」。
- **剧情**：heroName 狂潮猎手；intro/ending 沿用现有；victoryTitle「狂潮落幕」/ defeatTitle「被狂潮吞没」。
- **首分钟教学拍**：第 1 波 1 只带「迅捷」的精英（头顶短名 + 类别色环），击杀后飘字“精英猎手 · 回复 12% · 技能已刷新”；60 秒内出现第 1 只双词缀精英。
- **示例**：`example-elitecarnival`「精英狂欢 · 词缀盛宴」glyph 冠；描述：“十波精英狂潮：8 条词缀按三类组合上限生成，每多 1 条词缀奖励更高；击杀精英回血并刷新 Q/E，6 秒连杀触发全屏冲击波，第 5 波精英之王掉宝箱。”
- **验收断言**：词缀类别上限与数量规则（固定种子批量生成 200 只精英校验）；3 条新词缀行为（冰环预警 0.8 秒/冻结 1.2 秒；投石 3 发固定落点；再生受击中断）；词缀数→幸运/金币/经验加成；精英击杀回血 12% 与 Q/E 刷新；6 秒内第二次精英击杀触发冲击波；精英之王在第 5 波且带 3 词缀；专属恩赐；示例 0 错误。

### 14. cursetrial 诅咒试炼 —— pillar: curse

- **专属机制**：**自选诅咒契约 + 试炼等级**：开局与每 2 波清场后弹出「试炼祭坛」（复用 `ui.showChoice`），从 3 条诅咒中选 1 或跳过（跳过回复 20% 最大生命）；每条诅咒明码标价“获得/代价”并增加试炼等级（普通 +1、高危 +2）；诅咒池 8 条：血月契约（敌人伤害 +15%；金币与经验 +20%，+1）、疾风诅咒（敌人移速 +15% 与攻速 +10%；幸运 +20，+1）、薄甲契约（最大生命 −15%；每波清场额外 1 次恩赐三选一机会，+2）、贫瘠契约（金币获取 −30%；清波必掉 1 件史诗+，+2）、双生契约（精英 +1 且词缀 +1；精英掉落 +50%，+1）、狂潮契约（每波敌人 +25%；本波金币 +40%，+1）、枯竭契约（所有回复效果 −30%；技能冷却 −15%，+1）、无光契约（视野变暗 + 敌人伤害 +10%；暴击率 +12%，+1）；奖励：金币/经验倍率 `1 + 0.2 × 试炼等级`，幸运 `+5 × 试炼等级`；同项乘算总倍率夹在 0.5–3.0；里程碑：试炼等级 5 → 每波清场额外宝箱（金币），10 → 清波必掉史诗+，15 → 称号「负咒者」；结算与本地试炼榜记录 `bestTrialLevel`；保留每波天象（血月/金雨/猎杀/疾风作为波次事件，不与诅咒同项重复乘算）；10 波：1–4 普通、5 `arbiter`（小 Boss）、6–9 普通（7 双精英）、10 `overlord + mirage`（同场双王，复用双王令牌机制简版）；`hexpriest` 咒痕：被其命中的玩家叠加 1 层“咒痕”（每层受敌伤害 +2%，上限 5 层，清波清零）。
- **规则字段**：`curseTrialEnabled true`、`curseChoiceInterval 2`、`curseChoices 3`、`curseSkipHealPct 0.2`、`curseRewardPerLevel 0.2`、`curseLuckPerLevel 5`、`curseMultiplierMin 0.5`、`curseMultiplierMax 3.0`、`curseMilestones [5, 10, 15]`、`cursePoolIds`（8 条，可配置子集）、`curseTrialRecordEnabled true`；保留 `waveEventsEnabled true` 与每波 `event` 字段。
- **专属怪物**：`hexpriest` 咒术祭司（血 60、速 75、远程 7 伤/1.6s、命中叠加 1 层咒痕；优先站在远处）。
- **专属首领**：`arbiter`（第 5 波，小 Boss 血量 ×0.7）、`overlord + mirage`（第 10 波同场双王，简版令牌：每 4 秒轮换，无伙伴继承）。
- **专属恩赐（4）**：`cursedOne`「受咒者」每有 1 个诅咒攻击 +4%（叠 5）；`trialHeart`「试炼之心」试炼等级 ≥3 时受到伤害 −10%（叠 3）；`curseEater`「诅咒吞噬」每清一波回复 4% 最大生命（叠 4）；`emberGambler`「余烬赌徒」试炼等级 ≥5 时暴击伤害 +15%（叠 2）。
- **主题**：血红 + 黑金；overline「血月诅咒 · 极限试炼」。
- **剧情**：heroName 负咒者；intro/ending 沿用现有；victoryTitle「诅咒终结」/ defeatTitle「坠入诅咒」。
- **首分钟教学拍**：开局弹出「试炼祭坛」三选一（3 条诅咒 + “跳过并回复 20% 生命”），首条诅咒必为血月契约（保证理解）；选完后 HUD 顶部显示“试炼等级 1 · 奖励 ×1.2”与已生效诅咒图标。
- **示例**：`example-cursetrial`「血月诅咒」glyph 咒；描述：“十波自选诅咒试炼：每 2 波签一份诅咒契约（+1/+2 试炼等级），奖励倍率 1+0.2×等级，5/10/15 级里程碑；第 5 波裁决者，第 10 波君王与幻后同场。”
- **验收断言**：8 条诅咒效果逐条生效；开局 + 每 2 波弹出三选一且可跳过回血 20%；试炼等级累加（+1/+2）；奖励倍率与幸运随等级提升并夹在 0.5–3.0；里程碑 5/10/15 触发；`bestTrialLevel` 记录与榜排序；hexpriest 咒痕叠层/清零；第 10 波同场双王；专属恩赐；示例 0 错误。

### 15. siege 攻城塔防 —— pillar: towerSiege

- **专属机制**：`towerPath 'snake'`：`(86,180) → (880,180) → (880,560) → (300,560) → (300,360) → (640,360) → (720,400)`；16 个建塔点（第 17 轮 snake 坐标扩至 16 个，覆盖率 ≥ 85%）；**6 塔种**：基础箭塔 50g（34/0.8s/360）、速射塔 65g（18/0.35s/320）、重炮塔 90g（55/1.6s/340 溅射 90）、冰霜塔 75g（14/1.0s/330 减速 40% 1.6s）、毒雾塔 85g（9/0.9s/330，毒伤 6/s 持续 3 秒，可叠 2 层）、雷电塔 110g（40/1.3s/360，连锁 3 个目标，每个递减 25%）；塔升级 Lv2/Lv3（同 defense）；**塔可被摧毁**：塔 300 血；Boss 进入「攻城」状态：当 Boss 路径经过中段（距某座塔 ≤ 90px）时停步攻击该塔（每 2.2 秒 40 伤害），摧毁后继续前进；小怪 `sapper` 靠近塔（≤ 70px）自爆造成塔 40% 最大生命伤害；被毁后原建塔点可重建（`towerRebuildCostPct 0.5`）；12 波：1–3 普通（新怪 runner），4 攻城 Boss `golem`，5–7 混编（sapper 首见第 5 波），8 攻城 Boss `arbiter`，9–11 高压（shieldbearer ×2、sapper ×2、runner ×8），12 终局 `ramking`（新 Boss）+ `overlord` 同场（双王令牌简版）；每 2 波波次预告显示下一波攻城目标与 Boss；起始金币 180；清波金币 `24 + 5×波`；提前召唤奖励 20%；核心 1800 血、无回复；`towerDefensePlayerScale 0.5`。
- **规则字段**：`towerPath 'snake'`、`towerSpotCount 16`、`towerKindsEnabled true`、`towerKindMode 'all'`、`towerStartGold 180`、`towerBuildCost`（6 塔种）、`towerRebuildCostPct 0.5`、`towerHp 300`、`towerMaxLevel 3`、`towerClearBonus`（24+5×波）、`towerEarlyCallBonus 0.2`、`siegeEnabled true`、`siegeBossAttacksTower true`、`siegeBossTowerDps 18`（40 伤 / 2.2s）、`siegeBossTriggerRadius 90`、`sapperTowerDamagePct 0.4`、`siegeWaves 12`、`siegePreviewEnabled true`；原有 `coreHp` 1800、`towerCount` 旧值保留但 `towerBuildEnabled true` 时不使用。
- **专属怪物**：`sapper` 爆破工（血 45、速 120、伤 0（不攻击玩家）；靠近塔 ≤70px 自爆，扣塔 40% 最大生命，自身死亡）、`shieldbearer`（与 defense 共用）、`runner`（共用）。
- **专属首领**：`ramking`「破城之王 · 格罗姆」（新 Boss，第 12 波与 overlord 同场，血量 3600；招式：攻城锤（对最近塔 80 伤）、冲撞（直线 24 伤）、号令（召唤 2 只 sapper））；`golem`（第 4 波，血量 ×0.7，攻城状态攻击塔）、`arbiter`（第 8 波，血量 ×0.8，远程炮击塔）。
- **专属恩赐（5）**：`siegeAlert`「攻城警报」首领出现时塔攻速 +25%（叠 2）；`sapperCorps`「工程兵」重建费用 −40%（叠 2）；`venomExpert`「毒雾专家」毒雾塔伤害 +15%（叠 3）；`chainMaster`「连锁」雷电塔连锁目标 +1（叠 2）；`fortress`「壁垒」核心受到伤害 −10%（叠 2）。
- **主题**：铁灰 + 熔橙；overline「攻城塔防 · 王城攻防」。
- **剧情**：heroName 守城弓手；intro：「敌潮与首领一同围住了最后的城池，核心是城里唯一的光。\n它们带来了撞城的巨兽、炸塔的工兵和一位破城的王。\n沿着长路建起六种塔，守住核心，直到城外的号角彻底沉默。」；ending：「破城之王倒在核心之前，六种塔的光重新亮起。\n你放下灵弓，听见城门内外同时响起劫后余生的欢呼。」；victoryTitle「围城告捷」/ defeatTitle「城防陷落」。
- **首分钟教学拍**：第 1 波 4 只 crawler 沿蛇形路径行走，1 号建塔点高亮；首座基础箭塔半价（25g）；第 3 波结束时弹出预告“下一波：熔核巨像将攻击路径上的防御塔”。
- **示例**：`example-siege`「王城攻防」glyph 城；描述：“12 波硬核塔防：蛇形长路径、16 个建塔点、6 种塔与 Lv3 升级；首领进入攻城状态会拆塔，爆破工会自爆炸塔，塔被毁可半价重建。”
- **验收断言**：snake 路径长度与敌人用时；16 个建塔点合法且覆盖率达标；6 塔种数值（含毒雾持续与雷电连锁）；塔血量 300 与 Boss 攻城停步攻击；sapper 自爆扣塔 40% 并死亡；塔被毁后原位置可半价重建；12 波与攻城预告；ramking 第 12 波与 overlord 同场；专属恩赐；示例 0 错误。

### 16. gamble 命运赌坊（新增）—— pillar: gamble

- **专属机制**：金币即筹码，核心循环 = 战斗赚筹码 → 赌桌押注/老虎机结算 → 筹码 × 倍率滚雪球或及时收手。包含：
  - **21 点赌桌**：每 2 波清场后开放（`gambleTableInterval 2`，也可在开局触发一次教学局）；押注为当前金币的 10%–50%（`gambleBetSteps [0.1, 0.25, 0.5]`，下限 10 上限 200）；发牌：玩家两张明牌、庄家 1 明 1 暗；要牌/停牌；玩家爆牌（>21）立即输；庄家 17 点停牌；黑杰克（首两张 21）2.5 倍返还、普通胜 2 倍、平局退回；结算后回到波次整备；明牌概率与赔率显示在赌桌 UI。
  - **连杀老虎机**：每 8 次击杀（`gambleSlotEveryKills 8`）自动触发一次 spin（击杀第 8/16/24… 只时弹出 1.2 秒转轮动画与结算，不打断操作节奏：先记结果，后续以飘字/横幅显示）；转出 3 个符号；符号表（8 种）：铜币（普通，权重 68→56 随轮次/等级）、银币、金币、铃铛、骰子、宝石、星星、炸弹；稀有度权重（普通/稀有/史诗/传说）按调研两组数值：前 8 杀 68/30/1.5/0.5，之后 56/37.5/5/1.5（`gambleSlotWeightsEarly/Late`）；符号效果：金币（给 10–30 筹码）、铃铛（攻击 +10% 持续 8 秒）、骰子（随机 1–6 × 5 筹码）、宝石（倍率 +0.2 永久本局）、星星（免费重转 1 次）、炸弹（无奖励且倍率 −0.3，但不会低于 ×1.0）；
  - **筹码 × 倍率**：本局持有 `gambleMult`（初始 ×1.0，可由宝石/恩赐提升，最高 ×5.0）；所有老虎机金币结算 = `基础筹码 × 倍率`；21 点胜出额外按倍率乘算（`win = bet × payout × mult`，封顶不溢出）；HUD 显示筹码与当前倍率。
  - **破产保护**：金币 < 10 且连续 2 次赌桌输钱 → 发放 30 免费筹码（每局 1 次，`gambleBankruptProtection true`）。
  - **收手**：21 点每次要牌前可「收手」按当前点数对应赔率（1–16 点 1.2 倍、17–20 点 1.5 倍、21 点 2.5 倍）；赌桌结算后弹出「带着筹码离开赌桌 / 再押一局（同筹码上限）」；主动收手不会触发爆牌。
  - 10 波：1–4 普通、5 庄家 Boss `dealerking`、6–9 普通（6 波喘息：金币 +25%）、10 终局 `overlord` + `dealerking`（同场双王简版）；祭坛关闭（赌桌替代）；连杀赏金关闭（经济由赌桌承担）；掉落保底与通用规则保留。
- **规则字段**：`gambleEnabled true`、`gambleTableInterval 2`、`gambleBetSteps [0.1,0.25,0.5]`、`gambleBetMin 10`、`gambleBetMax 200`、`gambleDealerStandsOn 17`、`gambleBlackjackPayout 2.5`、`gambleWinPayout 2`、`gamblePushRefund 1`、`gambleSurrenderTable`（现金收手赔率表）、`gambleSlotEveryKills 8`、`gambleSlotSymbols`（符号池与权重）、`gambleSlotWeightsEarly { common: 68, rare: 30, epic: 1.5, legendary: 0.5 }`、`gambleSlotWeightsLate { common: 56, rare: 37.5, epic: 5, legendary: 1.5 }`、`gambleSlotWeightLateAfter 16`（击杀数）、`gambleMultStart 1`、`gambleMultMax 5`、`gambleBankruptProtection true`、`gambleBankruptGold 30`、`gambleBankruptStreak 2`。
- **专属怪物**：`chipImp` 骰子小鬼（血 42、速 100；每 2.5 秒掷 1–6 点：1–2 近身伤害 6、3–4 自身加速 2 秒、5 偷 5 金币、6 自爆 14 伤并掉 10 金币）；`cardShark` 牌桌恶棍（血 80、速 90、远程飞牌 9 伤/1.5s，被击杀额外掉 12 金币）。
- **专属首领**：`dealerking`「庄家 · 无面荷官」（新 Boss：血量 2400；招式：洗牌飞牌（扇形 5 张，每张 8 伤）、加注（偷取玩家 10% 金币并在 5 秒内击杀可拿回双倍）、爆牌（地面 3 个圆形预警 2 秒后爆炸 18 伤））；最终 `overlord + dealerking`（同场）。
- **专属恩赐（6）**：`loadedDice`「灌铅骰子」老虎机稀有以上符号权重 +20%（叠 2）；`luckyCharm`「幸运符」21 点平局改判胜（叠 1）；`chipMaster`「筹码大师」老虎机金币结算 +25%（叠 3）；`multManiac`「倍率狂人」倍率类符号效果 +20%（叠 2）；`cashOut`「见好就收」主动收手时保留 25% 押注（叠 2）；`bankruptInsurance`「破产保险」免费筹码 +30（叠 1）。
- **主题**：墨绿赌桌 + 金色筹码 + 暖红；overline「命运赌坊 · 筹码与倍率」；音乐 battle 带爵士/变拍；赌桌面板独立配色。
- **剧情**：heroRole 赌徒；intro：「裂隙深处开着一间没有招牌的赌坊。\n荷官不收门票，只收筹码——而筹码，就是你从怪物身上赢来的金币。\n坐下、下注、开牌。赢够了就起身，没人会拦你。问题是：你真的舍得走吗？」；ending：「你推开赌坊的门，身后是摊了一地的牌和荷官空空的牌靴。\n筹码在口袋里叮当作响——你忘了自己赢了多少，只记得每一次说'再来一局'时的心跳。」；victoryTitle「满盘皆赢」/ defeatTitle「血本无归」。
- **首分钟教学拍**：开局给 100 筹码并打一局“无风险教学 21 点”（押注固定 10、必赢演示），教“要牌/停牌/收手”；第 8 杀触发第一次老虎机（放慢到 1.5 秒演示）并弹出符号表说明；HUD 顶部显示“筹码 · 倍率 ×1.0”。
- **示例**：`example-gamble`「千金一掷」glyph 赌；描述：“十波赌坊生存：每 2 波开放 21 点赌桌押注收手，每 8 杀转一次老虎机，筹码结算 × 本局倍率（最高 ×5）；第 5 波庄家·无面荷官，第 10 波君王与庄家同场。”
- **验收断言**：21 点发牌/要牌/停牌/爆牌/庄家 17 停/黑杰克 2.5 倍/普通胜 2 倍/平局退回；收手赔率表；老虎机每 8 杀触发一次，符号权重分布（固定种子容差）；炸弹不使倍率低于 ×1.0；倍率上限 ×5；结算 = 基础 × 倍率；破产保护每局 1 次且需连输 2 次；赌桌每 2 波开放；chipImp 六面效果；dealerking 招式；同场终局；专属恩赐；示例 0 错误。

### 17. deck 尖塔牌组（新增）—— pillar: deck

- **专属机制**：回合制牌组战斗（`mode: 'deck'`）。
  - **回合流程**：玩家回合开始 → 格挡清零（默认；有恩赐可保留）→ 抽 5 张（`deckHandSize 5`、`deckDrawPerTurn 5`、`deckEnergy 3`）→ 出牌（攻击/技能/能力，消耗能量）→ 结束回合 → 敌方回合（每个敌人按头顶意图执行）→ 弃掉手牌（保留牌除外）→ 新回合。抽牌堆空时洗回弃牌堆；「消耗」牌本场移出牌堆。
  - **意图预告**：每个敌人头顶显示下一步意图图标 + 数值：攻击 X、攻击 X×N、格挡 G、强化（力量/易伤/虚弱）、塞牌（塞入状态牌）、未知（蓄力）。意图在敌方回合结束后刷新。
  - **状态/关键词**：易伤（受到伤害 +50%，2 回合）、虚弱（造成伤害 −25%，2 回合）、力量（每层每段伤害 +1）、灼伤（回合结束受到 2 伤害）、伤口（不可打出的状态牌）、护甲/格挡（回合开始清零）。
  - **起始牌组（12 张）**：5×「打击」（1 费，造成 6 伤害）、4×「防御」（1 费，获得 5 格挡）、1×「重击」（2 费，造成 8 伤害并施加 2 层易伤）、1×「横扫」（1 费，对所有敌人造成 5 伤害）、1×「余烬护盾」（1 费，获得 4 格挡并抽 1 张牌）。
  - **卡池**（约 24 张，按稀有度：普通 60 / 稀有 37 / 史诗 3 权重；每场战斗胜利后三选一（`deckCardRewardChoices 3`），可跳过（跳过金币 `10 + 3×层`）；Boss 奖励必为史诗；稀有保底：连续 2 次奖励未出稀有，之后每次 +5% 稀有率直到 +40%——第 01 轮结论）：每类给 6–10 张，例如攻击牌「烈焰斩」（2 费 14 伤 + 灼伤 2）、「连击」（1 费 4 伤 ×2）、「旋风」（2 费 全体 8 伤）、「处决」（2 费 12 伤，目标生命 <30% 改为 24）；技能牌「铁壁」（2 费 12 格挡）、「抽牌术」（1 费 抽 2）、「余烬爆发」（1 费 失去 3 生命换 2 能量）、「易伤诅咒」（1 费 施加 2 易伤 + 抽 1）；能力牌「战意」（1 费 每回合 +1 力量）、「余烬回响」（2 费 每回合开始获得 1 格挡）、「双刃」（1 费 每回合首张攻击牌额外造成 4 伤害）。
  - **地图与层数**：12 层单幕——1–3 普通战、4 精英战 → 5 营地 → 6–7 普通战 → 8 精英战 → 9 营地 → 10 普通战 → 11 营地 → 12 首领战；精英战奖励 1 件遗物 + 1 张稀有牌；普通战奖励金币 + 三选一牌；营地二选一：休息（回复 30% 最大生命，`deckCampRestPct 0.3`）或升级 1 张牌（升级数值 +30–50%）；宝箱层（可选）给遗物。
  - **遗物 = 恩赐**：开局携带 1 件本模板专属遗物，后续从精英战/宝箱获得；遗物效果同样通过扩展后的恩赐效果系统生效。
  - **Boss（3 位）**：第 4 层 `archivist`；第 8 层 `bellkeeper`；第 12 层 `spirelord`（各带阶段 2：50% 血量改变意图循环）。
  - **进阶**（`deckAscension` 0–20，默认 0；模板示例为 A5）：A1 精英血量 +10%、A2 普通敌人伤害 +10%、A4 普通敌人血量 +10%、A6 初始牌组 +1 张「伤口」、A8 营地休息 −30%、A10 首领血量 +15%、A12 敌人血量再 +10%、A14 精英伤害 +15%、A16 金币 −20%、A18 稀有保底较弱（+25% 而非 +40%）、A20 首领获得第 2 阶段强化。示例默认 `deckAscension 5`，可配置。
- **规则字段**：`deckEnabled`（由 mode 决定）、`deckHandSize 5`、`deckEnergy 3`、`deckDrawPerTurn 5`、`deckStartingDeckSize 12`、`deckCardRewardChoices 3`、`deckSkipRewardGoldBase 10`、`deckSkipRewardGoldPerFloor 3`、`deckRarePityEnabled true`、`deckCampRestPct 0.3`、`deckCampUpgradePct 0.4`、`deckFloors 12`、`deckEliteFloors [4, 8]`、`deckCampFloors [5, 9, 11]`、`deckBossFloor 12`、`deckBossPool ['archivist','bellkeeper','spirelord']`、`deckAscension 0`、`deckAscensionMax 20`、`deckPotionEnabled false`（二期可加药水）、`deckCombatTimerEnabled false`。
- **专属怪物**：`spireCultist` 尖塔信徒（血 28；意图循环：仪式（获得 2 力量）→ 攻击 6 → 攻击 6）、`mawBeast` 巨口兽（血 42；意图：攻击 11 / 格挡 6 交替）、`knifeThrower` 投刃贼（血 30；意图：攻击 7×2 / 丢弃 1 张随机手牌）；精英变体：`eliteKnight` 尖塔骑士（血 70；意图：攻击 9 + 易伤 2 / 格挡 10）、`eliteWitch` 咒术女巫（血 60；意图：塞 2 张灼伤 / 攻击 8 全体）。
- **专属首领**：
  - `archivist`「典藏长 · 伊瑟琳」（第 4 层，血量 180；阶段 1 循环：翻阅（塞 2 张灼伤到抽牌堆）→ 知识碾压（攻击 16）→ 墨迹（攻击 6 并施加虚弱 2）；阶段 2（50%）：追加「禁书」（攻击 10 并塞 1 张伤口））。
  - `bellkeeper`「钟楼夫人 · 薇拉」（第 8 层，血量 280；阶段 1：钟鸣（攻击 10 全体 + 易伤 1）→ 守时（格挡 20）→ 敲钟（攻击 18）；阶段 2：每回合获得 3 力量）。
  - `spirelord`「尖塔之主 · 奥瑞恩」（第 12 层，血量 420；阶段 1：蓄能（获得 3 力量）→ 重击（攻击 30）→ 尖塔崩塌（攻击 8 全体并塞 1 张灼伤）；阶段 2 同理循环加强，血量 50% 后再循环加速）。
- **专属恩赐/遗物（6）**：`thornPendant`「荆棘吊坠」每回合首次受击反弹 3 伤害（叠 2）；`energyCore`「能量核心」每回合首次打出 2 费以上牌返还 1 能量（叠 1）；`emberTome`「余烬之书」战斗胜利回复 8% 最大生命（叠 3）；`drawCharm`「抽牌护符」每回合额外抽 1 张（叠 1）；`blockMaster`「格挡大师」回合开始保留 25% 格挡（叠 2）；`cardSoul`「牌魂」稀有牌权重 +10%（叠 2）。
- **主题**：羊皮纸米黄 + 尖塔暗紫；overline「尖塔牌组 · 攀登试炼」；音乐：battle 变奏（轻拨弦 + 鼓）。
- **剧情**：heroRole 攀登者；intro：「尖塔是从余烬裂隙里长出来的，每一层都有人守着旧日的牌。\n他们没有刀，只有一叠洗不完的牌——和读懂你下一步的眼睛。\n从第一层开始，抽牌、出牌、往上走。」；ending：「尖塔之主倒下时，整座塔安静了一瞬。\n你翻开他的牌堆，最后一张是空白的——像是留给下一个攀登者的。」；victoryTitle「塔顶风光」/ defeatTitle「坠落塔底」。
- **首分钟教学拍**：第 1 层普通战（2 只 spireCultist）；手牌 5 张、能量 3；第一回合仅高亮能量够的牌，浮字“点牌出牌 · 能量不足会变灰”；敌人头顶第一回合就显示意图（攻击 6）；结束回合按钮闪烁提示；胜利后弹出首个三选一牌奖励（含跳过金币）。
- **示例**：`example-deck`「尖塔攀登」glyph 塔；描述：“十二层卡牌构筑：手牌 5 / 能量 3，抽牌堆·弃牌堆·消耗堆轮转，敌人头顶意图预告；三选一牌奖励可跳过，营地休息或升级卡牌，三位首领与 20 级进阶。”
- **验收断言**：回合流程（抽 5、能量 3、格挡清零、弃牌/洗牌/消耗）；意图在敌方回合后刷新并与实际行为一致；起始牌组 12 张构成正确；三选一牌奖励权重与跳过金币；稀有保底计数；营地休息/升级；遗物生效；3 位首领在对应层出现且阶段 2 生效；进阶修正逐条生效（A1/A2/A4/A6/A8/A10…）；专属状态（易伤/虚弱/力量/灼伤/伤口）数值正确；示例 0 错误。

### 18. blank 空白项目 —— pillar: sandbox

- 保持最小骨架（3 波，按所选 mode 生成）；不配固定示例；`signature`「自由创作：任选玩法从零编排」；`features: []`；v6 新字段全部取默认值（例如 `towerBuildEnabled=false`、`extractionEnabled=false`、`curseTrialEnabled=false`、`gambleEnabled=false`），保证旧行为与旧测试不变。

## 四、附录 A：新增普通怪总表（EnemyType +16）

| id | 名称 | 血量 | 速度 | 伤害 | 行为/威胁标签 | 所属模板 |
| --- | --- | --- | --- | --- | --- | --- |
| runner | 疾行蛛 | 26 | 175 | 6 | 快速低血（克慢塔） | defense、siege |
| shieldbearer | 持盾卫 | 90（护盾 40%） | 70 | 12 | 带护盾（克高频低伤） | defense、siege |
| sapper | 爆破工 | 45 | 120 | 0 | 靠近塔自爆扣塔 40% 血 | siege |
| scavenger | 拾荒鼠 | 35 | 150 | 0 | 偷地上未拾取掉落并逃跑，击杀掉回 | bounty（搜打撤） |
| hound | 猎犬 | 55 | 165 | 9 | 追踪玩家、读条时打断 | bounty（搜打撤） |
| gunner | 枪手 | 70 | 80 | 8（远程 360，1.4s） | 远程压制 | bounty（搜打撤） |
| chipImp | 骰子小鬼 | 42 | 100 | 6 | 每 2.5 秒掷骰 1–6 点随机效果（伤害/加速/偷金币/自爆掉钱） | gamble |
| cardShark | 牌桌恶棍 | 80 | 90 | 9（远程 1.5s） | 飞牌远程、击杀额外掉 12 金币 | gamble |
| spireCultist | 尖塔信徒 | 28 | —（回合制） | 6 | 意图：仪式 → 攻击 6 | deck |
| mawBeast | 巨口兽 | 42 | — | 11 | 意图：攻击 11 / 格挡 6 交替 | deck |
| knifeThrower | 投刃贼 | 30 | — | 7×2 | 意图：攻击 7×2 / 丢弃 1 张随机手牌 | deck |
| swarmling | 虫群幼体 | 18 | 155 | 5 | 成群 6–10 只（背景填充） | horde |
| leaper | 跃击者 | 58 | 110 | 10 | 每 3 秒跃击 120px 突进 | horde |
| lampkiller | 熄灯者 | 48 | 95 | 10（对灵火，远程 2s） | 优先打灵火；玩家靠近 120px 后跃 90px 逃离 1.2s | escort |
| bannerman | 持旗手 | 75 | 85 | 8 | 进入据点后使进度 −25%/秒 | capture |
| hexpriest | 咒术祭司 | 60 | 75 | 7（远程 1.6s） | 命中叠加 1 层咒痕（每层受伤 +2%，上限 5，清波清零） | cursetrial |

> 说明：上表 16 个新 id 中与战斗节奏强相关的（runner/shieldbearer/sapper/scavenger/hound/gunner/chipImp/cardShark/swarmling/leaper/lampkiller/bannerman/hexpriest）为 13 个普通怪 + 3 个回合制敌人（spireCultist/mawBeast/knifeThrower）；如工期紧张，第 24 轮可将 `gunner`/`cardShark`/`leaper` 用既有远程/快速怪替代（保留其余），不影响支柱机制。

## 五、附录 B：新增首领总表（BossKind +7）

| id | 名称 | 所属模板 | 血量（基准） | 阶段与招式 |
| --- | --- | --- | --- | --- |
| eliteking | 精英之王 | elitecarnival | ×3 普通 Boss | 固定 3 词缀（爆裂 + 护盾 + 冰环）；近战重击 + 周期性冰环预警；掉宝箱 |
| houndmaster | 猎场主 · 犬王 | bounty（搜打撤） | 2600 | 召唤 2 猎犬 / 飞扑 18 / 咆哮打断 240 半径读条；击杀必掉史诗+并升级一个搜刮点 |
| dealerking | 庄家 · 无面荷官 | gamble | 2400 | 洗牌飞牌（扇形 5×8）/ 加注（偷 10% 金币，5 秒内击杀双倍拿回）/ 爆牌（3 处圆形预警 18）；阶段 2：每 8 秒再来一次“加注” |
| archivist | 典藏长 · 伊瑟琳 | deck（第 4 层） | 180 | 翻阅（塞 2 灼伤）/ 知识碾压 16 / 墨迹（6 + 虚弱 2）；阶段 2：禁书（10 + 伤口 1） |
| bellkeeper | 钟楼夫人 · 薇拉 | deck（第 8 层） | 280 | 钟鸣（全体 10 + 易伤 1）/ 守时（格挡 20）/ 敲钟 18；阶段 2：每回合 +3 力量 |
| spirelord | 尖塔之主 · 奥瑞恩 | deck（第 12 层） | 420 | 蓄能（+3 力量）/ 重击 30 / 尖塔崩塌（全体 8 + 灼伤 1）；阶段 2 加速循环 |
| ramking | 破城之王 · 格罗姆 | siege | 3600 | 攻城锤（最近塔 80）/ 冲撞（直线 24）/ 号令（召唤 2 爆破工）；阶段 2 攻城锤范围溅射 |
| （可选）eliteKnight / eliteWitch | 尖塔骑士 / 咒术女巫 | deck 精英 | 70 / 60 | 牌组模板的精英战敌人（可用 `elite` 标记而非 Boss） |

> 说明：dealerking 同时也作为 gamble 第 10 波与 overlord 同场的第二位 Boss；ramking 为 siege 终局 Boss；houndmaster 不是波次 Boss 而是 60% 时间登场的游荡 Boss。`eliteking`/`houndmaster`/`dealerking`/`archivist`/`bellkeeper`/`spirelord`/`ramking` 共 7 个新增 BossKind（尖塔精英用精英标记，不占 BossKind）。

## 六、附录 C：专属恩赐与目标字段速查（第 22 轮定稿）

| 模板 | 专属恩赐 id（数量） | 需要的新 effect key 示例 |
| --- | --- | --- |
| standard | emberHeart, seasoning, collector, emberCharm（4） | healOnWaveClearPct, lootLuck, 三选一重掷次数 |
| endless | insight*, aegis*, cycleWalker, secretCache, endlessRebirth, cycleSight（6） | endlessMovePct, endlessChestGoldPct, endlessRebirthPct, bossDamage（复用） |
| horde | windBreath, comboMaster, bloodBlade, galeHunter, stormEye（5） | killRushDecayBonus, killRushAttackPerStackBonus, lifestealAtStacks, killRushShockwaveRadiusPct |
| bossrush | kingSlayer, kingBlood, warHeart, executioner, emberShield（5） | bossDamage, attackAfterBossKillPct, healOnBossKillPct, executeBossDamagePct, shieldOnBossKillPct |
| defense | engineer, bountyOrder, frostCore, armorPierce, command（5） | towerDamagePct, clearGoldPct, frostSlowPct, mortarArmorBonusPct, towerRangePct |
| survival | endurance, supplyExpert, barrageExpert, survivalInstinct, lastStand（5） | maxHpFlat, supplyHealPct, barrageDamageTakenPct, lowHpMovePct, finalWindowDamagePct |
| bounty | lightHands, safeCase, hunterEye, desperado, greed（5） | channelSpeedPct, safeSlotsBonus, extractionLuck, extractSpeedPct/goldLossPct, extractGoldPct |
| escort | flameGuardian, kindling, vigil, dawnlight（4） | escortPushRadiusPct, escortFlameRegenPct, escortEnemySlowPct, escortCheckpointHealPct |
| capture | echoZone, twinZone, holdGround, swiftStep（4） | captureZoneAttackSpeedPct, doubleZoneDamagePct, captureDecayPct, captureZoneMovePct |
| gate | gateKeeper, fateChip + 6 共鸣（8） | gateGoldPct, gateRefreshDiscountPct, requires 组合触发 |
| challenge | hourglassShard, comboEngine, ironWall, precision（4） | bonusTimeSec, comboMaxBonus, survivalScorePct, critFlat |
| twinboss | kingSlayerTwin, insightTwin, reverseScale, twinHunter（4） | postKillDamagePct, tokenHolderDamageTakenPct, enrageAttackSpeedPct, aoeDamagePct |
| elitecarnival | hunter, shieldBreaker, bountyHunter, bloodbath, elitePressure（5） | eliteDamagePct, antiShieldDamagePct, eliteGoldPct, eliteHealPct, eliteHpPct/eliteDamageTakenPct |
| cursetrial | cursedOne, trialHeart, curseEater, emberGambler（4） | attackPerCursePct, trialLevelDamageTakenPct, curseWaveHealPct, critDamageAtTrialLevel |
| siege | siegeAlert, sapperCorps, venomExpert, chainMaster, fortress（5） | towerHasteOnBossPct, rebuildCostPct, poisonTowerDamagePct, chainTargetsBonus, coreDamageTakenPct |
| gamble | loadedDice, luckyCharm, chipMaster, multManiac, cashOut, bankruptInsurance（6） | slotRareWeightPct, pushBecomesWin, slotGoldPct, multSymbolPct, cashOutKeepPct, bankruptBonus |
| deck | thornPendant, energyCore, emberTome, drawCharm, blockMaster, cardSoul（6） | thornOnHit, refundEnergyOnBigCard, healAfterBattlePct, extraDrawPerTurn, blockRetainPct, rareWeightPct |

> `*` 为无尽模板已有的 2 枚旧恩赐；其余均为新增。合计新增专属恩赐约 75 枚，第 22 轮按“先机制后可读性”筛到每模板 4–6 枚进入实现，其余列为二期备选。

## 七、附录 D：新增规则字段分组总览（第 22 轮补齐默认值/范围/校验/编辑器入口）

- **波次与节奏**：`waveHpGrowth`、`waveDmgGrowth`、`waveSpeedGrowth`、`waveSpeedGrowthCap`、`clearGoldBase`、`clearGoldGrowth`、`breatherWaveEnabled`、`breatherAfterWave`、`breatherBudgetMul`、`breatherGoldMul`、`eliteWaves`、`bossWave`、`wavePreviewEnabled`、`earlyCallBonus`。
- **掉落与经济**：`affixTierEnabled`、`affixTierMax`、`affixCompoundEnabled`、`rarityAffixCount`、`luckSoftCap`、`waveDropGuaranteed`、`bossMinRarity`、`finalBossMinRarity`、`eliteWaveDropBonus`、`legendaryPityEnabled`、`legendaryPityCount`、`forgeReforgeEnabled`、`forgeReforgeCost`、`forgeReforgeGrowth`、`forgeReforgeMax`、`targetFarmEnabled`。
- **塔防（defense）**：`towerBuildEnabled`、`towerPath`（direct/lane/snake/maze）、`towerPathHalfWidth`、`towerSpotCount`、`towerSpotCoverageMin`、`towerStartGold`、`towerBuildCost`、`towerUpgradeCostPct`、`towerSellRefundPct`、`towerMaxLevel`、`towerClearBonus`、`towerEarlyCallBonus`、`towerKindMode`（新增 `'all'` 或改由 `towerBuildCost` 列表表达 6 塔种）、`towerDefensePlayerScale`、`towerWavePreviewEnabled`、`towerMazeCell/Cols/Rows/Rocks`。
- **攻城塔防（siege）**：`siegeEnabled`、`towerRebuildCostPct`、`towerHp`、`siegeBossAttacksTower`、`siegeBossTowerDps`、`siegeBossTriggerRadius`、`sapperTowerDamagePct`、`siegeWaves`、`siegePreviewEnabled`。
- **搜打撤（bounty/extraction）**：`extractionEnabled`、`extractionRaidSeconds`、`extractionChannelTiers`、`extractionChannelInterruptPct`、`extractionBagCap`、`extractionSafeSlots`、`extractionPoints`、`extractionChannelSeconds`、`extractionExtractInterruptPct`、`extractionDeathDropPct`、`extractionDeathGoldLossPct`、`extractionInsureCost`、`extractionInsureReturnPct`、`extractionLootPoints`、`extractionRaidsToWin`、`extractionCampEnabled`、`extractionBagUpgradeCost`、`extractionSafeUpgradeCost`、`extractionCampHealCost`、`extractionHoundmasterAt`。
- **赌坊（gamble）**：`gambleEnabled`、`gambleTableInterval`、`gambleBetSteps`、`gambleBetMin`、`gambleBetMax`、`gambleDealerStandsOn`、`gambleBlackjackPayout`、`gambleWinPayout`、`gamblePushRefund`、`gambleSurrenderTable`、`gambleSlotEveryKills`、`gambleSlotSymbols`、`gambleSlotWeightsEarly/Late`、`gambleSlotWeightLateAfter`、`gambleMultStart`、`gambleMultMax`、`gambleBankruptProtection`、`gambleBankruptGold`、`gambleBankruptStreak`。
- **牌组（deck）**：`deckEnabled`、`deckHandSize`、`deckEnergy`、`deckDrawPerTurn`、`deckStartingDeckSize`、`deckCardRewardChoices`、`deckSkipRewardGoldBase`、`deckSkipRewardGoldPerFloor`、`deckRarePityEnabled`、`deckCampRestPct`、`deckCampUpgradePct`、`deckFloors`、`deckEliteFloors`、`deckCampFloors`、`deckBossFloor`、`deckBossPool`、`deckAscension`、`deckAscensionMax`、`deckPotionEnabled`、`deckCombatTimerEnabled`。
- **千军割草**：`killRushEnabled`、`killRushNormalKills`、`killRushEliteKills`、`killRushBossKills`、`killRushMaxStacks`、`killRushAttackPerStack`、`killRushMovePerStack`、`killRushDecaySeconds`、`killRushTierStacks`、`hordeEnemyCap`、`hordeDensityMul`、`hordeWaveCount`。
- **连战与双王**：`bossRushBlessingChoiceCount`、`bossPhase2Enabled`、`twinBossEnabled`、`twinBossTokenInterval`、`twinBossTokenWarnTime`、`twinBossPartnerHpMul`、`twinBossPartnerDmgMul`、`twinBossEnrageHealPct`、`twinBossEnrageHaste`、`twinBossInheritMove`、`twinBossPartnerSkillFreqMul`、`twinBossEncounters`。
- **精英与诅咒**：`eliteAffixMaxCount`、`eliteAffixMinWaveFor3`、`eliteAffixCategoryLimits`、`eliteAffixRewardLuckPerAffix`、`eliteAffixRewardGoldPct`、`eliteAffixRewardXpPct`、`eliteAffixFrostRingEnabled`、`eliteAffixMortarEnabled`、`eliteAffixRegenEnabled`、`eliteSlayerEnabled`、`eliteSlayerHealPct`、`eliteSlayerChainWindow`、`eliteSlayerShockwavePct`、`eliteSlayerShockwaveDuration`、`eliteKingEnabled`、`curseTrialEnabled`、`curseChoiceInterval`、`curseChoices`、`curseSkipHealPct`、`curseRewardPerLevel`、`curseLuckPerLevel`、`curseMultiplierMin`、`curseMultiplierMax`、`curseMilestones`、`cursePoolIds`、`curseTrialRecordEnabled`。
- **命运之门**：`gateSkipEnabled`、`gateSkipGoldBase`、`gateSkipGoldPerWave`、`gateSkipHealPct`、`gateRefreshEnabled`、`gateRefreshBaseCost`、`gateRefreshStepCost`、`gateBanishCount`、`gateRarityWeights`、`gateResonanceEnabled`。
- **沙漏试炼**：`challengeScoreMode`、`challengeComboEnabled`、`challengeComboStep`、`challengeComboMax`、`challengeComboDecayPerSec`、`challengeScoreWeights`、`challengeRankThresholds`、`challengeDailyEnabled`、`challengeDailyModifierCount`。
- **灵火护送**：`escortPushRadius`、`escortContestRadius`、`escortRollbackDelay`、`escortRollbackRate`、`escortFlameRegenPct`、`escortHasteAuraPct`、`escortHasteAuraRadius`、`escortCheckpointHealPct`、`escortOvertimeEnabled`、`escortOvertimeSeconds`、`escortSegments`、`escortCheckpoints`、`escortBossAtSegment`、`escortBossKind`。
- **据点争夺**：`captureScorePerSecond`、`captureTargetScore`、`captureContestPause`、`captureDecayRate`、`captureOvertimeEnabled`、`captureOvertimeSeconds`、`captureZoneBuffPct`、`captureDoubleZoneBonus`、`captureBossAtCaptures`。
- **绝境求生**：`survivalTimelineEnabled`、`survivalSupplyAtPct`、`survivalSupplyChoiceCount`、`survivalEliteSurgeAtPct`、`survivalBarrageWaves`、`survivalBarrageCount`、`survivalBarrageGapDeg`、`survivalBarrageBulletDamage`、`survivalContactCap`、`survivalClearOnTimer`。
- **无尽回廊**：`endlessCycleHpMul`、`endlessCycleDmgMul`、`endlessCycleSpeedAdd`、`endlessCycleSpeedCap`、`endlessCycleModifierEnabled`、`endlessCycleChestEnabled`、`endlessChestHealPct`、`endlessBankEnabled`、`endlessSoftCapCycle`。
- **输入与反馈**（偏好类，非 ModeRules）：`hitStop`、`damageNumbers`、`shakeScale`、`touchDeadzone`、`touchJoystickMode`、`touchHaptic`、`aimAssist`、`gamepadSensitivity`、`gamepadVibrateStrength`、`gamepadInnerDeadzone`。

> 字段总量较大（约 200 个新字段），第 22 轮将按“必需/可选/二期”分级，并给出每组默认值、min/max、枚举与 `RULE_FIELD_META` 分组；第 24 轮确定最小实现集。

## 八、附录 E：17 个模板示例总表

| # | 示例 id | 标题 | glyph | 模板 | 主题 | 默认流派 | 一句话卖点 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | example-standard | 余烬远征 · 初火 | 烬 | standard | 0 | ember | 20 波四王标准远征 |
| 2 | example-endless | 回廊无尽 | 尽 | endless | 3 | ember | 每轮指数增强 + 轮次宝箱 + 存分撤离 |
| 3 | example-horde | 疾风千军 | 潮 | horde | 2 | bow | 16 波怪潮 + 疾风连杀 15 层 |
| 4 | example-bossrush | 四王试炼 | 王 | bossrush | 1 | ember | 四王 + 6 选 1 连战祝福 + 阶段 2 |
| 5 | example-defense | 核心守卫 · 铁壁 | 核 | defense | 0 | ember | 单路线 12 建塔点 + 4 塔种 |
| 6 | example-survival | 永夜求生 | 弹 | survival | 2 | bow | 90 秒时间轴 + 补给三选一 |
| 7 | example-bounty | 残域搜刮 | 猎 | bounty | 2 | bow | 210 秒搜打撤 + 8+2 背包 + 撤离点 |
| 8 | example-escort | 余烬护送 | 护 | escort | 0 | bow | 三段推车 + 检查点 + 加时 |
| 9 | example-capture | 影刃夺阵 | 占 | capture | 4 | shadow | 双据点分数 + 双阵加成 + 加时 |
| 10 | example-gate | 命门行者 | 门 | gate | 4 | shadow | 稀有度门 + 跳过/刷新/放逐 + 6 共鸣 |
| 11 | example-challenge | 沙漏试炼 | 挑 | challenge | 2 | storm | 综合评分 100 + S 级 + 每日 3 词缀 |
| 12 | example-twinboss | 双王轮影 | 双 | twinboss | 1 | frost | 同场双王 + 令牌轮换 + 狂暴继承 |
| 13 | example-elitecarnival | 精英狂欢 · 词缀盛宴 | 冠 | elitecarnival | 4 | storm | 8 词缀组合 + 精英猎手回馈 |
| 14 | example-cursetrial | 血月诅咒 | 咒 | cursetrial | 4 | shadow | 自选诅咒 + 试炼等级 + 奖励倍率 |
| 15 | example-siege | 王城攻防 | 城 | siege | 2 | bow | 蛇形长路 + 6 塔 + 首领攻城拆塔 |
| 16 | example-gamble | 千金一掷 | 赌 | gamble | 3 | ember | 21 点押注 + 每 8 杀老虎机 + 筹码×倍率 |
| 17 | example-deck | 尖塔攀登 | 塔 | deck | 4 | storm | 抽牌/能量/意图 + 12 层 + 3 首领 + 进阶 |

- 旧的 5 个示例（escort、twinboss、gate、challenge、endless）标题与 id 保持不变（描述按新机制更新），新增 12 个示例 id；`BuiltinExample` 增加 `template` 已有字段，全部示例补 `templateId` 绑定与体检测试。

## 九、附录 F：与调研轮次的对应关系

| 模板/主题 | 主要依据轮次 |
| --- | --- |
| standard 基线/掉落/节奏 | 第 13、14 轮（+ 第 09 轮祭坛/三选一） |
| endless 无尽回廊 | 第 11 轮 |
| horde 千军割草 | 第 05、13 轮 |
| bossrush 首领连战 | 第 06 轮 |
| defense / siege 塔防 | 第 04、16、17 轮 |
| survival 绝境求生 | 第 07、13 轮 |
| bounty 悬赏猎人（搜打撤） | 第 03、14 轮 |
| escort / capture | 第 08 轮 |
| gate 命运之门 | 第 09 轮 |
| challenge 沙漏试炼 | 第 10 轮 |
| twinboss 双王轮影 | 第 06 轮 |
| elitecarnival / cursetrial | 第 12 轮 |
| gamble 命运赌坊 | 第 02、10 轮（赌博心理/评级） |
| deck 尖塔牌组 | 第 01、09 轮（牌组/稀有度/遗物） |
| 手感、输入、上手、货架 | 第 15、16、19 轮 |
| 模板系统、schema、迁移、字段 | 第 18、20 轮 |
