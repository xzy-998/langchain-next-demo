# 第 23 轮：交叉验证与缺口补查（逐条核对第 01–20 轮来源、修订第 21/22 轮初稿）

- 编写时间：2026-12-26 21:05（调研阶段第 23 轮）
- 方法：逐份重读第 01–17 轮调研文档的「对《余烬裂隙》的落地建议 / 新增规则字段 / 自动化测试关注点」小节，与第 21 轮映射初稿、第 22 轮字段表逐项对照；本轮不新增外部检索（属于内部一致性核对轮），发现问题分为六类：`一致`、`数值/命名修订`、`设计修订`、`简化降级`、`源文档内部矛盾修复`、`研究外推（无直接来源）`。
- 输出：`R1–R80` 修订决定（下表），**第 24 轮 `99-design-mapping.md` 以本轮修订为准**；第 21/22 轮原稿保留作过程记录。

## 一、逐文档核对结果

| 来源轮次 | 核对要点 | 核对结论 | 修订编号 |
| --- | --- | --- | --- |
| 01 杀戮尖塔 | 手牌/能量/意图/格挡/稀有度/跳过/火堆/遗物/进阶 | 第 21/22 轮改为**回合制**（第 01 轮为实时能量恢复 1.6s 的折中方案），属用户点名「把杀戮尖塔做进去」后的设计升级；起始牌组、稀有度、火堆、进阶数值需对齐 | R1–R7 |
| 02 赌博机 | 21 点押注/赔付/庄家规则/老虎机符号/倍率/恩赐 | 符号表、黑杰克赔率、赌桌时机、双倍下注与源建议有差异；庄家追债/怜悯、轮盘赌、目标分宝箱未纳入 | R8–R13 |
| 03 搜打撤（6 方向并行） | 突袭时长、读条三档、背包/安全箱、撤离点、阵亡/保险、营地经济 | 第 21/22 轮选取了 6 个方向中的“核心循环”子集并做了简化；若干默认值（读条回退、容器数、范围）与源建议不符；未纳入项列为二期 | R14–R20 |
| 04 塔防 | 路径、塔种数值、升级/出售/索敌、经济、波次预告、点击建造 | 4 塔种数值/路径/升级倍率一致；升级费用比例、建塔点数、波次数、提前开波与源建议有差异；第 05/06 塔种为研究外推 | R21–R27 |
| 05 割草 | 疾风层数/衰减/档位、密度、恩赐、性能 | 叠层/上限/每层加成一致；衰减方式（逐层 vs 清空）与 10/15 层档位效果偏离源建议，需改回 | R28–R30 |
| 06 连战与双王 | 连战祝福池、阶段 2、双王令牌/狂暴/组合/距离上限 | 祝福应改为“6 种固定祝福抽 3 选 1”（非 6 候选混合池）；阶段 2 攻速 +10%；双王缺 `maxSeparation` 与伙伴干扰参数；6 场组合与最终场需按源建议改 | R31–R34 |
| 07 生存竞技场 | 90s 时间轴、补给三选一、精英潮、环形弹幕、接触上限、专属恩赐 | 精英数量（3 只）、精英潮减速刷怪、补给选项、弹幕为“连续阶段每 3.5 秒一轮（非两波）”、单发伤害/上限/无敌帧、来源默认流派 ember 均需对齐 | R35–R41 |
| 08 护送与占点 | 推车判定/回滚/检查点/加时/灵火补给/首领位置；占点三态/分数/加时/首占奖励 | 检查点回血 12% + 加 6 秒 + 停顿 1.5s + 刷 2 精英；玩家在灵火旁回血（非灵火自身回血）；加时条件（倒计时归零时玩家在圈内）；首领改在最终段；占点需加首占奖励/敌方反向/宽限；部分简化 | R42–R50 |
| 09 命运之门 | 稀有度权重分段、门类型、跳过/刷新/放逐、共鸣恩赐、诅咒门、模板节奏 | 稀有度分段应为 1–4/5–9/10+；需加“每 3 门至少 1 恩赐门/不重复类型”、诅咒门 30% 替换与三种诅咒门；共鸣改为自动激活并补源建议 4 组；模板首领改为 5/10/12 波 | R51–R56 |
| 10 限时挑战 | 综合评分四项、阈值/封顶/防偏科、连击倍率、PB、每日 3 词缀 | 评分口径与源建议差异较大（时间满分阈值 35%、生存按承伤、连击按最大连杀/出怪、无伤 8+全清 7、S 需 3 项 80%、失败封顶 B、D 档、连击每 5 连 +0.1/受击 −2 档/每 4 秒 −1 档），需整体改回 | R57–R60 |
| 11 无尽缩放 | 每轮倍率/移速/攻速/数量/词缀起始轮/宝箱金额/软上限公式/终末回廊 | 第 21/22 轮从第 1 轮加词缀、软上限公式不同、宝箱金币偏低、缺攻速/同屏上限；需对齐 | R61–R65 |
| 12 精英/诅咒 | 词缀 8 条与类别上限、奖励倍率、精英猎手、狂欢编排；诅咒 8 条、倍率、里程碑、Boss | 与源建议基本一致；补精英掉落加成、10 波狂欢细节、试炼等级 ≥8 给双王加词缀 | R66–R68 |
| 13 波次节奏 | 骨架字段与默认值 | 喘息波位置/倍率、精英波默认值、清波回血缺省需对齐；标准模板 20 波另行覆盖 | R69–R70 |
| 14 掉落与经济 | 词缀档位、保底、重铸、幸运软上限 | `affixCompoundEnabled` 缺失；若干字段名与源建议不一致（统一为源建议名） | R71–R72 |
| 15 手感反馈 | hitstop/屏震/飘字/闪光/偏好 | 一致；`shakeScale` 范围应为 0–1；`hitStopScale` 为研究外推扩展项 | R73 |
| 16 触控与手柄 | 摇杆尺寸/死区、辅助瞄准参数、手柄偏好、点击建造字段 | `touchHaptic` 默认应为 false、`gamepadVibrateStrength` 默认 1、`shakeScale` 范围；辅助瞄准常量与调试 API 未写入第 22 轮；点击建造补字段；安全区/热区补齐 | R74–R79 |
| 17 关卡布局 | towerPath/lane/snake 坐标、建塔点手写坐标（lane 12、snake 12）、覆盖率性质、障碍避让 | 建塔点数与范围需按源建议（snake 默认 12 点而非 16）；`spotCount` 范围 6–20；`pathHalfWidth` 24–60；`spotCoverageMin` 120–360 | R24–R26 |
| 18 模板系统 | schema v6、MIGRATIONS、RULE_FIELD_META、GameTemplate 字段、示例 17 | 一致；补 `runMigrations` 返回 `{config, fromVersion}` 与每版本 fixtures | R80 |
| 19 独立游戏/网页案例 | 首分钟脚本、货架、包体预算、模板示例 | 一致（第 21 轮已写入各模板首分钟教学拍与 17 示例） | — |
| 20 现有实现审计 | R1–R10、优先级、测试缺口 | 一致 | — |

## 二、修订决定明细（R1–R80）

### A. 尖塔牌组（源自第 01 轮）

- **R1 回合制确认（设计修订）**：采用回合制而非第 01 轮的实时能量恢复方案。理由：用户点名「杀戮尖塔」，而回合抽牌 + 3 能量 + 敌人意图预告 + 格挡清零是辨识度核心；实时攻击键位（1–5 出牌、空格结束回合）仅作输入映射。能量 `deck.energy 3`、手牌 `handSize 5`、每回合抽 `drawPerTurn 5`、回合开始格挡清零。
- **R2 起始牌组改为 10 张（数值修订）**：`startingDeckSize 10`；`startingDeck = 5×打击 + 4×防御 + 1×重击`（对齐第 01 轮 5 打击 + 4 防御 + 1 特殊与《杀戮尖塔》初始牌组）；「横扫」「余烬护盾」「燃尽」等放入卡池 (普通 60/37/3)。卡池维持 24 张。
- **R3 稀有度分组与首领牌（数值修订）**：`rarityWeights [60,37,3]`（普通战）、新增 `eliteRarityWeights [50,40,10]`（精英战，第 01 轮）、新增 `bossRarityPolicy 'epic'`（首领战奖励必出史诗，三选一）；名称映射：普通 = common、稀有 = uncommon、史诗 = rare（第 01 轮“首领必出稀有”对应本项目的史诗）。
- **R4 稀有保底一致**：`rarePityThreshold 2`、`rarePityStep 0.05`、`rarePityMax 0.4`（第 01 轮结论一致，不改）。
- **R5 火堆（营地）**：`campRestPct 0.3`（对齐《杀戮尖塔》30%）；`campUpgradePct 0.4`（第 01 轮建议“费用 −1 或效果 +50%”，简化为数值增幅 +40%，并允许卡牌 `upgradeDelta` 覆盖费用变化；第 01 轮“回 25%”作废）。
- **R6 进阶**：模板与示例默认 `ascension 0`（第 21 轮“示例默认 A5”改为 A0，保证首分钟友好）；`DECK_ASCENSION` 保留 11 档门槛（A1/A2/A4/A6/A8/A10/A12/A14/A16/A18/A20），第 01 轮 A1–A20 的其余档位（A3/A5 等）列入二期补足；`ascensionMax 20`。
- **R7 地图层数**：12 层（普通战 6、精英 2、营地 3、首领 1）保留；营地层 `[5, 9, 11]`、精英 `[4, 8]`、首领 `bossFloor 12` 保留；第 01 轮提到商店/删牌 → 列为二期（营地/祭坛删牌）。

### B. 命运赌坊（源自第 02 轮）

- **R8 符号表与三连效果（设计修订）**：用第 02 轮符号主题替换第 21/22 轮符号表；`GAMBLE_SYMBOLS`（8 种）：
  - `sword` 剑（common）：两连 攻速/攻击 +10%（8 秒）；三连 本波剩余时间攻击 +25%。
  - `shield` 盾（common）：两连 获得 6% 最大生命护盾；三连 本波受伤 −25% / 立即获得 12% 最大生命护盾。
  - `heart` 心（common）：两连 回复 6% 最大生命；三连 回复 15% 最大生命。
  - `coin` 币（common）：两连 金币 +`20 + 6×波次`；三连 金币 +`40 + 12×波次`。
  - `star` 星（rare）：两连 无；三连 立即一次恩赐三选一（不参与单格倍率）。
  - `dice` 骰（rare）：两连 随机 1–6 ×3 筹码；三连 随机 1–6 ×10 筹码。
  - `gem` 宝石（epic）：两连 倍率 +0.1；三连 倍率 +0.3。
  - `skull` 骷髅（legendary）：单格 无奖励且倍率 −`skullMultPenalty`（默认 0.3，不低于 `multStart`）；三连 厄运：下一波敌人伤害 +15%，但本波金币与幸运 +50%。
  - 稀有度权重仍按 `slotWeightsEarly {68,30,1.5,0.5}` / `slotWeightsLate {56,37.5,5,1.5}`（`slotWeightLateAfter 16`）；同稀有度内等概率。字段 `bombMultPenalty` 改名 `skullMultPenalty`，新增 `swordTriplePct 0.25`、`shieldTripleDrPct 0.25`、`shieldTripleShieldPct 0.12`、`heartTripleHealPct 0.15`、`coinTripleBase 40`、`coinTriplePerWave 12`、`skullCurseEnemyDmgPct 0.15`、`skullCurseGoldPct 0.5`。
- **R9 21 点赔率（数值修订）**：`blackjackPayout 3`、`winPayout 2`、`pushRefund 1`；新增 `doubleDownEnabled true`（翻倍：押注 ×2 且只再要 1 张）；庄家 `dealerStandsOn 17` 不变；要牌/停牌/收手保留（收手赔率表见第 22 轮 G6）。
- **R10 赌桌时机（数值修订）**：`tableInterval 1`（每波清场后开放一次，可跳过；开局第 1 波前有教学局），第 02 轮原意如此；若嫌频繁可在编辑器调 2。
- **R11 押注档位（简化降级）**：第 02 轮的固定 20/60/150 改为“占当前金币比例” `[0.1,0.25,0.5]` + `betMin 10`/`betMax 200`（随筹码增长自适应）；保留 `betTiersAbsolute` 作为二期可选。
- **R12 二期保留项**：庄家追债（输牌后下一波敌移速/数量 +10%、金币 +30%）、庄家怜悯（连输 2 次起手牌 ≥12 或免费重摇）、轮盘赌（每 3 波押红/黑/绿）、赌局目标分与庄家宝箱 → 全部进 P2，不进入 P0 字段。
- **R13 模式**：`mode: 'gamble'`（新增）与第 02 轮“standard + gamble 规则”不同，理由：需要独立 `GameState 'gamble'`、独立模板门控与示例；规则组 `rules.gamble.enabled` 作为运行时闸门。

### C. 悬赏猎人 · 搜打撤（源自第 03 轮）

- **R14 容器数量**：`lootPoints 5`（第 03 轮“一局 3–5 个容器”；第 21 轮 6 个改 5），范围 2–12；`lootItemsPerPoint [1,2]` 不变。
- **R15 突袭时长**：`raidSeconds 210`（第 03 轮核心循环方向主推），范围 90–420（原 30–600）。
- **R16 读条档位与回退**：`channelTiers [0.8, 1.6, 2.6]` 保留（落在第 03 轮 0.8–1.2 / 1.8–2.5 / 3.0 三档区间内）；`channelInterruptPct` 0.25 → **0.5**（受击回退 50%，对齐“保留 50%”/“回退 40–50%”的主流建议）；`extractInterruptPct 0.5` 不变。
- **R17 背包/安全箱范围**：`bagCap 8`（范围 4–12）、`safeSlots 2`（范围 0–4）；不改默认值。
- **R18 撤离点与读条**：`points 2`（范围 1–3）；`channelSeconds 6`（第 03 轮 5–6s 常见取值）；`raidsToWin 3` 不变。
- **R19 阵亡与保险（简化降级）**：`deathDropPct 0.7`（第 03 轮多方向建议“背包全掉、安全箱保留”即 1.0；单机休闲默认 0.7 软化挫败，编辑器可调 1.0 硬核）；`insureCost 40` 为固定金币（第 03 轮为带入价值 10–25% 或 15 金，简化为固定 40）；`insureReturnPct 0.5` 一致。结算页三栏「带出 / 流失 / 保留」写入 UI 设计。
- **R20 二期保留项**：三档配装（跑刀/标准/重装）与入场押金、商人声望/回收/修理/税费闭环、条件撤离点/付费撤离/拉闸撤离/撤离点关闭排程、悬赏凭证与追猎者/反伏击精英、噪音暴露系统、Tetris 网格背包（`slotSize`）、跨局遗落包找回、新手保护（前 3 局免费保险/跑刀券）、`Run Through` 判定 → 全部 P2；P0 只做核心闭环（搜刮读条、5 搜刮点、背包 8+2、2 撤离点 6 秒读条、阵亡掉落与安全箱、保险、悬赏 3 目标、犬王巡场、营地 4 项金币出口、3 次撤离通关、结算三栏）。

### D. 塔防（源自第 04/16/17 轮）

- **R21 建塔点数量与范围**：`spotCount` 默认 12（第 17 轮 lane/snake 手写坐标均 12 点；第 21 轮 snake 16 点改为“默认 12、可调至 20”），范围 6–20；`pathHalfWidth` 24–60（原 16–80）；`spotCoverageMin` 120–360（原 0–600）；验收性质：点距 ≥70、每点覆盖 ≥ `spotCoverageMin`、总覆盖 ≥85%、拐点 1.25× 射程内有塔位。
- **R22 升级费用比例**：`upgradeCostPct` [0.6, 1.0] → **[0.6, 1.2]**（接近第 04 轮 40/90 对 65–90 金塔的比值；箭塔 30/60、速射 39/78、重炮 54/108、冰霜 45/90、毒雾 51/102、雷电 66/132），并新增 `upgradeHasteBonus [0.1, 0.15]`（第 04 轮“每级攻速提升 ≤15%”）；Lv2 伤害 ×1.55 射程 +10%、Lv3 ×2.3 射程 +20% 不变。
- **R23 提前开波奖励**：保留 `earlyCallBonus 0.2`（清波金币的 20%，第 13 轮通用建议）；第 04 轮“剩余秒数 × 2 金/秒”作废（编辑器提示中说明）。
- **R24 塔种与波次（研究外推标注）**：第 04 轮只研究 4 塔种（箭/速射/重炮/冰霜），毒雾塔与雷电塔为第 21 轮按职责分类（持续伤害 / 连锁）外推，无直接来源数值，进入实现后必须用压力模型与 DPS/金币测试标定；`defense` 默认 `enabledKinds` 4 种、`siege` 6 种全开。波次：core 守卫 10 波（第 04 轮 8 波 → +2）、攻城 12 波（第 04 轮 10 波 → +2），理由：保证 6 分钟以上体验与 2 个新塔种的成长空间；波次编排见第 21 轮第 5/15 节，终局双王同场简版保留。
- **R25 点击建造字段（补入 `rules.tower`）**：`placeConfirmRequired true`、`placeCancelDragPx 12`、`sellUndoSeconds 2`、`spotHitRadius 56`（热区，兼容触控 15mm）、`spotRadius 30`；交互两步确认与 4 种非法原因（已被占用/超出建造范围/金币不足/会挡住出怪路径）写入验收。
- **R26 障碍物避让**：`obstacleCount`（旧平铺，0–8）在 lane/snake 下按 3–6 放置，与路径中心线距离 ≥ `pathHalfWidth + 40`、避开建塔点 64px 内、避开核心 128px；不影响 `direct` 旧逻辑。
- **R27 建塔点来源**：`computeTowerSpots` 优先返回第 17 轮手写坐标（lane 12 点 / snake 12 点）；`spotCount` 大于手写点数时用采样补足并逐一校验覆盖率，不满足则报校验警告。

### E. 千军割草（源自第 05 轮）

- **R28 衰减改回逐层（设计修订）**：`decaySeconds 3.5` 无击杀后，每 `decayStepSeconds 0.5` 秒掉 1 层（而非一次清空）；`hurtResetsDecayTimer true`（受击不掉层但重置连杀计时）。新增字段 `decayStepSeconds 0.5`、`hurtResetsDecayTimer true`。
- **R29 档位效果合并（设计修订）**：5 层「起风」移速 +5% + 拾取范围 +30%（保留第 21/22 轮）；10 层「疾风」每 `tier10ShockwaveInterval 5` 秒一次 0.4 秒冲击波 20% 攻击力（风刃落地，保留）；15 层「风暴」新增 `tier15StormChance 0.2`（击杀 20% 概率释放 `tier15StormPct 0.6` 攻击力环形斩）+ 精英金币雨 + 刷新闪避（合并第 05 轮与第 21 轮）。
- **R30 其他**：`enemyCap 90`（第 05 轮 90–120 区间内，保留）；模板生成参数（第 05 轮）写入构建说明：`enemyHpPerWave ≈ 0.10`、每波数量 ×1.5–2、每 4 波精英群、`combatStyle: 'bow'`、祭坛间隔 4、连杀赏金保留；「落单敌人 >1600px 传回」列为 P2 引擎优化。

### F. 首领连战与双王轮影（源自第 06 轮）

- **R31 连战祝福改回固定池（设计修订）**：取消“6 候选（公共 3 + 专属 3）”方案，改为第 06 轮固定 6 种祝福随机抽 3 不重复、可叠层：`BOSS_RUSH_BLESSINGS` = 余烬回复（回复 35% 最大生命）、狂怒（攻击 +12%）、疾速（攻速 +10%）、坚壁（受伤 −10%）、猎手（暴击率 +8%）、余烬共鸣（技能伤害 +15%、冷却 −10%）。`bossRush.blessingChoiceCount 3`；删除 `blessingExclusiveCount`；`blessingPool` 常量不可编辑（二期可放开）；击杀回血 `bossRushHealPct 0.3`（twinboss 0.25）不变。
- **R32 阶段 2 数值**：`phase2Haste 0.1`、`phase2Move 0.1`（第 06 轮攻速 +10%；移速同步 +10%）；新增 `bossRushTransitionSeconds 1.2`（转场播报）、`phase2TransitionSeconds 1.2`（清弹幕 + 击退 + 亮相）；4 王阶段 2 新招表保留；「首领再战」入口复用“立即重试”（不保存进度）。
- **R33 双王参数补齐**：新增 `twinBoss.maxSeparation 620`（距玩家上限，超出向玩家/中心靠拢）；替换 `partnerSkillFreqMul` 为 `partnerGimmickEnabled true`、`partnerGimmickWindup 0.7`（伙伴场地干扰前摇 0.7 秒，可躲避）、`partnerGimmickMaxActive 1`（同时最多 1 个）；保留 `tokenInterval 3.5`、`tokenWarnTime 0.5`、`partnerHpMul 0.6`、`partnerDmgMul 0.75`、`enrageHealPct 0.3`、`enrageHaste 0.15`、`inheritMove true`。
- **R34 六场组合（数值修订）**：`TWIN_BOSS_ENCOUNTERS` 改为互补角色配对并保证最终场为君王 + 主母（第 06 轮）：`[golem,warden]`（慢重击 + 冻结弹幕）、`[arbiter,mirage]`（机关弹幕 + 分身突袭）、`[golem,matriarch]`（慢重击 + 召唤/瞬移）、`[warden,arbiter]`（冻结 + 机关）、`[mirage,matriarch]`（分身 + 召唤）、`[overlord,matriarch]`（终局：冲撞弹幕 + 召唤/瞬移）；护卫小怪数 `[2,2,3,3,4,4]`。狂暴时 1.5 秒清场击退 + 播报“×× 陨落，×× 狂暴”。

### G. 绝境求生（源自第 07 轮）

- **R35 补给时间点（修复源文档内部矛盾）**：第 07 轮同时出现“25/45 秒两次”与“30%/50%/70% 三次”两种说法；以时间轴叙述（25/45/65 秒）为准，`supplyAtPct [0.28, 0.5, 0.72]`（3 次）。
- **R36 补给三选一（设计修订）**：按第 07 轮：① 回复 `supplyHealPct 0.25` 最大生命并获得 `supplyShieldPct 0.1` 护盾；② 攻击与攻速 +`supplyBuffPct 0.15` 持续 `supplyBuffSeconds 10` 秒；③ 立即刷新 Q/E 冷却并令下次冷却减半。删除 `supplyDamageCutPct/supplyDamageCutSeconds`；`supplyHastePct/HasteSeconds` 改名 `supplyBuffPct/supplyBuffSeconds`。
- **R37 精英潮**：`eliteSurgeCount 3`（3 只带词缀精英）、`eliteSurgeSpawnIntervalMul 1.4`（触发期间常规刷怪间隔 ×1.4）、`eliteSurgeWarnSeconds 0.8`、`eliteSurgeAdvanceWarnSeconds 5`（提前 5 秒时间轴闪烁提示）、`eliteSurgeDropSupply true`（精英击杀必掉补给箱）。
- **R38 弹幕（设计修订）**：改为连续弹幕阶段（80–90 秒）：`barrageStartPct 0.89`（80 秒开始）、`barrageInterval 3.5`（每 3.5 秒一轮，非 0.5 秒）、`barrageCount 12`、`barrageGapDeg 45`、`barrageBulletSpeed 240`、`barrageBulletDamage 12`、`barrageBulletCap 36`（同屏上限）、`barrageHitIFrames 0.4`（命中无敌帧）、`barrageWarnSeconds 0.6`（预警光环）、`barrageStopRangedSpawn 2`（弹幕阶段暂停远程刷怪 2 秒）；删除 `barrageAtPct` 列表。
- **R39 结束阶段**：新增 `finaleSeconds 10`（最后 10 秒大倒计时/音效）；`clearOnTimer true` 不变；同屏上限读旧 `survivalEnemyCap 44`、出怪间隔 1.05、批量 3。
- **R40 接触上限与配比**：`contactCap 4` 不变；刷怪配比（前期 100% 近战；中期 60/25/15；后期 50/25/25 近战/快速/远程）写入模板构建说明；刷怪方向 2–3 个前期、后期四面。
- **R41 模板参数**：`combatStyle 'ember'`（第 21 轮示例表误写 bow，改回）、`survivalSeconds 90`、`survivalInterval 1.05`、`survivalBatch 3`、`altarEnabled false`、`waveEventsEnabled false`；专属恩赐可保留第 21 轮 4 枚并用第 07 轮「求生本能/绝境反击」思路调整（见 `99` 文档定稿）。

### H. 灵火护送与据点争夺（源自第 08 轮）

- **R42 检查点**：`checkpointHealPct 0.12`（原 0.2）、新增 `checkpointTimeBonus 6`（秒）、`checkpointPauseSeconds 1.5`、`checkpointElites 2`（检查点触发时额外刷 2 只精英）；检查点锁定回滚点。
- **R43 灵火旁补给（设计修订）**：第 08 轮为“玩家在灵火 160px 内每秒回复 1.5% 最大生命并 +10% 攻速”；第 21/22 轮把 1.5% 误写成灵火自身回血。修订：新增 `playerRegenPct 0.015`（`playerRegenRadius = pushRadius`），`hasteAuraPct 0.1`、`hasteAuraRadius 220`（或 160，取 220 保留光环范围）；灵火自身仅通过检查点回血与恩赐回血（`escortFlameRegenPerSec`）；删除 `flameRegenPct`。
- **R44 加时（设计修订）**：倒计时归零时若玩家在灵火 `pushRadius` 内 → 进入加时，推进至下一检查点或终点即结束并给奖励；不在范围内直接失败。`overtimeEnabled true`、`overtimeSeconds 60`（安全上限，原 20 秒仅为固定加时改为上限）、`overtimeRewardGold`? 奖励写入结算说明。
- **R45 首领位置**：`bossAtSegment 3`（最终段守门，原 2）；`bossKind 'warden'`；`bossHpScale 0.6`、`bossProgressBonus 0.15`、`bossFlameHealPct 0.1` 保留。
- **R46 模板参数**：`escortDuration 90`（上限；推进速率 = 100%/90 秒 ≈ 22–25 秒/段）、`escortFlameHp 1000`、`escortSpawnInterval 1.4`、`escortSpawnBatch 3`、`combatStyle 'bow'`、`altarEnabled false`、`waveEventsEnabled false`；`segments 3`、`checkpoints 2`、`pushRadius 160`、`contestRadius 120`、`rollbackDelay 3`、`rollbackRate 0.25` 不变。
- **R47 护送恩赐（设计修订）**：5 枚 —「护送者」`escortGuardDamagePct`（灵火 160px 内伤害 +12%，叠 3）、「余烬共鸣」`escortFlameRegenPerSec`（灵火每秒回复 0.5% 最大生命，叠 3）、「坚定脚步」`escortRollbackRatePct`（−50%）+ `escortRollbackDelayBonus`（+2 秒）（叠 2）、「看护者」`escortFlameThornsPct`（灵火受击反弹 25% 伤害给攻击者，叠 2）、「护火者」`escortPushRadiusPct`（+25%，叠 2，保留第 21 轮）。
- **R48 占点首占奖励与反向**：新增 `captureRewardGoldBase 60`、`captureRewardGoldPerWave 12`、`captureRewardShockRadius 220`、`captureRewardHealPct 0.1`（首次占领：金币 `60+12×波`、半径 220 冲击波、回 10% 生命）；`enemyReverseRate 0.5`（仅敌人单独在圈内时反向削减玩家进度 50%）；`decayGraceSeconds 1`（无人时 1 秒宽限后以 50% 衰减）；`contestPause true` 只用于“双方同在圈内→冻结并保留”。
- **R49 占点加时**：保留 `overtimeEnabled true`、`overtimeSeconds 20`、`overtimeTriggerGap 5`（分差 ≤5 进入加时或平局）；第 08 轮“加时直到出现下一次无人争夺的持有跳变”以 20 秒上限简化（记录为简化）。
- **R50 占点其他**：`captureZones 2`、`captureSeconds 12`、`captureRadius 118`、`captureTimeLimit 150`、`captureSpawnInterval 1.6→1.0 递减`（引擎细节）、`doubleZoneBonus 1.5`（单点 1 分/秒、双点 3 分/秒）、`captureWaveOnCapture true` 保留；守门精英 / 专属恩赐按第 08 轮示例作为二期可选（P0 保留第 21 轮 4 枚）。

### I. 命运之门（源自第 09 轮）

- **R51 稀有度分段（修复源文档内部矛盾）**：第 09 轮开头写 60/32/8，第 110 行写分段 70/26/4（1–4 波）、55/35/10（5–9 波）、40/40/20（10+ 波）；采用分段版本，`rarityTier2StartWave 5`（原 4）、`rarityTier3StartWave 10`（原 8）；三段权重 `[70,26,4] / [55,35,10] / [40,40,20]` 不变。
- **R52 门池规则**：新增 `guaranteeBoonWithin 3`（每 3 扇门内至少出现 1 扇恩赐之门）、`noDuplicateTypes true`；第 09 轮提出的史诗门类型（天命之门/远征之心/王者之门）不单独新增门类型，改为“现有 7 种门按稀有度放大效果”（简化降级，P2 可加史诗门）。
- **R53 诅咒门**：新增 `curseGateChance 0.3`（`gateCurseEnabled` 开启时按 30% 替换一个非史诗选项）；诅咒门统一两行文案“获得：… / 代价：…”并标明范围；三种模板：黑焰契约（获得史诗或传说装备；本局最大生命 −8%）、血誓之门（攻击 +15%；本局敌人伤害 +10%）、短誓之门（未来 2 波金币与掉落 +50%；这 2 波敌人移速 +15%）。
- **R54 共鸣恩赐（设计修订）**：补入第 09 轮 4 组（共 10 组）：「炽刃共鸣」rage+swift（攻击 +18%、攻速 +8%）、「冰心共鸣」rime+bulwark（减伤 +8%、霜伤 +15%）、「熔金共鸣」greed+scholar（金币 +20%、经验 +20%）、「不朽共鸣」leech+harvest（击杀回血 +0.01），加第 21 轮 6 组；共鸣恩赐不进随机恩赐池、不叠层，满足 `requires` 后自动激活（简化替代“下一次三选一金框出现”，无每局 2 个上限）。
- **R55 模板节奏**：12 波；首领在 5、10、12 波（`golem`、`mirage`、`overlord`），首领波后第一扇门必为史诗档（`epicAfterBoss true`）；`gateChoices 3`、`gateCurseEnabled true`、`altarEnabled false`。
- **R56 二期**：命运宠儿/共鸣大师/骰子重掷/禁忌知识 4 枚第 09 轮恩赐、非门模板的 `boonSkipReward`、史诗门类型 → P2。

### J. 沙漏试炼（源自第 10 轮）

- **R57 综合评分口径改回（设计修订）**：`challengeScore` 字段重定：
  - `mode: 'composite' | 'time'`（默认 composite；time 走原 S/A/B/C 速通评级）
  - 时间分 `weightTime 40`：剩余时间 ≥ `timeFullThreshold 0.35`×时限得满分，剩余 0 得 0，中间线性；`time = 40 × clamp(remaining/(0.35×limit), 0, 1)`。
  - 生存分 `weightSurvival 25`：承伤 ≤ `survivalDamageFullPct 0.15`×最大生命得满分，≥ `survivalDamageZeroPct 0.85` 得 0，中间线性（按累计承伤，非剩余血量）。
  - 连击分 `weightCombo 20`：`combo = 20 × clamp(最大连杀 / (已出敌人总数 × 0.8), 0, 1)`（`comboTargetFactor 0.8`）；连杀定义：间隔 ≤3 秒的连续击杀。
  - 无伤与全清分 `weightNoHit 15`：全程未受击 `noHitScore 8`；所有波次无漏怪 `fullClearScore 7`（有漏怪该部分 0）。删除 `noHitPartialScore`。
  - 阈值：`rankS 90`、`rankA 75`、`rankB 58`、`rankC 40`（<40 为 D）；**S 档需至少 `rankSMinCategories 3` 个分项达到 `rankSMinCategoryPct 0.8`**；未通关（超时/阵亡）封顶 `failRankCap 'B'`。
- **R58 连击倍率**：`comboStepKills 5`（每 5 连杀 +0.1，原 10）、`comboStep 0.1`、`comboMax 2.0`、`comboHurtTiers 2`（受击 −2 档，原 −0.3）、`comboDecayDelay 4`（4 秒无击杀后每 `comboDecayStepSeconds 4` 秒 −1 档）、`comboMilestones [20,40,60]`（飘字“连击达人”+ 小额回血/冷却缩减）；倍率只影响连击分与结算金币，不改攻击力。
- **R59 模板**：8 波、`challengeSeconds 210`、`challengeModifierIds` 选 2、`combatStyle 'storm'`、`altarEnabled false`；每日挑战 3 词缀、词缀池 12+、相邻两天不重复；种子 `hash(YYYY-MM-DD + configVersion + 'pixi-arpg')`；`dailyEnabled true`、`dailyModifierCount 3`、`dailySingleAttempt false`（可选开关，二期允许 UI 控制）；结算展示分项进度条 + 等级印章 + 与 PB 差值。
- **R60 专属恩赐**：保留第 21 轮 4 枚并补入第 10 轮「连击大师」（`comboWindowBonus 0.6` 秒）作为第 5 枚（可选）。

### K. 无尽回廊（源自第 11 轮）

- **R61 缩放参数补齐**：`hpMul 1.22`、`dmgMul 1.12`、`speedAdd 0.03`、`speedCap 0.3` 保留；新增 `attackSpeedAdd 0.02`、`attackSpeedCap 0.2`、`enemyCap 140`；保留旧 `endlessExtraPerCycle 2`、`endlessElitePerCycle 1`、`endlessBossEnabled true`。
- **R62 轮换词缀**：新增 `modifierStartCycle 3`（第 1–2 轮沿用标准节奏，第 3 轮起每轮 1 条）、`modifierNoRepeatPrev true`；`modifierPool` 改 8 条：`swift` 迅捷（敌移速 +12%）、`elite` 精英年代（精英数量翻倍且必带 1 词缀）、`armament` 军备（敌攻速 +15%）、`twin` 双王（首领血量 +30%）、`storm` 余烬风暴（波次事件频率翻倍）、`horde` 狂潮（出怪数量 +30%）、`curse` 诅咒回廊（玩家受伤 +10%、金币 +30%）、`bloodmoon` 血月（敌伤 +10%、金币 +20%）；词缀只在本轮生效。
- **R63 宝箱与结算**：`chestGoldBase 80`、`chestGoldPerCycle 30`（金币 `80+30×cycle`）；`chestHealPct 0.25`；宝箱恩赐三选一 + 首领后额外 1 件高稀有装备；主动撤离评级 S ≥12 轮 / A ≥8 / B ≥5 / C ≥3 轮（保留）；新增 `cycleStartRestSeconds 3`、`cycleStartHealPct 0.1`（每轮开始 3 秒喘息 + 回 10%）。
- **R64 软上限公式（明确化）**：cycle ≤ `softCapCycle 12` 时 `effHpMul = hpMul^(cycle−1)`；cycle > 12 时 `effHpMul = hpMul^((softCapCycle−1) + (cycle−softCapCycle)×softCapStep)`，`softCapStep 0.85`（删除 `softCapRate`）；`effDmgMul` 同式；乘数安全封顶 `maxMultiplierCap 1e12`。示例：第 12 轮指数 11；第 13 轮 11.85（原 12）；第 20 轮 17.8（原 19）。
- **R65 终末回廊（P1 可选）**：`endgameEnabled true`（cycle > `softCapCycle` 后所有敌人带 1 条词缀、首领波双王）；经济系数（金币 ×(1+0.15×cycle)）列 P2。专属恩赐保留第 21 轮 6 枚（含旧 2 枚），第 11 轮备选（贪婪之心/破界者）列为可替换。

### L. 精英狂欢与诅咒试炼（源自第 12 轮）

- **R66 精英狂欢**：词缀/类别上限/奖励倍率/精英猎手（12% 回血 + 刷新 Q/E；6 秒内再杀 → 0.6 秒全屏冲击波 30% 攻击力 + 飘字“精英猎手 ×N”）与第 21/22 轮一致；新增 `eliteSlayerDropBonus 1`（击杀精英额外 1 件装备，与 `eliteItemChance` 叠加设上限）；词缀视觉：脚下类别色环（进攻红/防御蓝/控制青）、头顶词缀短名、图鉴“效果/应对”；10 波编排：第 5 波与第 10 波均为狂欢波，第 5 波 `eliteking`，第 10 波 `overlord + eliteking`（同场简版）+ 3 精英；`altarInterval 3`、`combatStyle 'storm'`、10 波。
- **R67 诅咒试炼**：8 条诅咒/试炼等级/奖励倍率 `1+0.2×level`/幸运 `+5×level`/里程碑 5-10-15/跳过回 20%/`bestTrialLevel` 与第 21/22 轮一致；新增 `bossAffixAtTrialLevel 8`（试炼等级 ≥8 时最终双王各多 1 条词缀，仍受类别上限约束）；`altarInterval 2`、`eliteAffixEnabled true`、`waveEventsEnabled true`（每波指定天象，不与诅咒同项重复乘算，总倍率 0.5–3.0）、`combatStyle 'shadow'`；第 5 波 `arbiter`，第 10 波 `overlord + mirage` 同场简版（`twinBoss` 简版参数：tokenInterval 4、inheritMove false、enrageHealPct 0）。
- **R68 一致项**：精英生成 200 只样本测试、词缀掉落奖励公式、3 条新词缀数值与测试点全部保留。

### M. 波次节奏、掉落、手感与输入（源自第 13–16 轮）

- **R69 节奏默认值**：`eliteWaves [4,7,9]`（原 [4,9,14]）、`breatherAfterWave 5`（表示第 5 波之后即第 6 波为喘息波，与第 13 轮默认值及第 21 轮骨架一致；原 6）、`breatherBudgetMul 0.82`（原 0.8）；新增 `clearHealPct 0.05`（清波回复 5%）；standard 20 波模板覆盖 `eliteWaves [4,9,14]`、首领 5/10/15/20。
- **R70 节奏其他**：`hpGrowthPerWave 1.14`、`dmgGrowthPerWave 1.08`、`speedGrowthPerWave 0.015`、`speedGrowthCap 0.25`、`clearGoldBase 20`、`clearGoldGrowth 4`、`budgetBase 6`、`budgetGrowth 1.15`、`previewEnabled true`、`earlyCallEnabled true`、`earlyCallBonus 0.2` 一致。
- **R71 掉落字段**：新增 `affixCompoundEnabled true`（保留 `compoundAffixMinTier 4`）；`affixCountByRarity` 改名 `rarityAffixCount`（可选覆盖数组，默认缺省 = rarityIndex）；`forgeReforgeCostBase/Growth` 改名 `forgeReforgeCost 60` / `forgeReforgeGrowth 25`；其余一致。
- **R72 掉落其他**：`affixTierWaveStep 2`、`affixTierMax 5`、`luckSoftCap 60`、`luckSoftCapRate 0.25`、`luckSecondCap 150`、`luckSecondCapRate 0.1`、`waveDropGuaranteed true`、`bossMinRarity 3`、`finalBossMinRarity 4`、`eliteWaveDropBonus 1`、`legendaryPityEnabled true`、`legendaryPityCount 2`、`forgeReforgeMax 3`、`targetFarmEnabled true` 与第 14 轮一致；`luckTooltipEnabled` 为研究外推 UI 项，保留为高级开关。
- **R73 手感偏好**：`shakeScale` 范围改 0–1（原 0–1.5），默认 1；`hitStopScale`（0–1.5，默认 1）标注为研究外推扩展（第 15 轮仅有 `hitStop` 开关）；`hitStop true`、`damageNumbers 'all'` 与第 15 轮一致；引擎常量（hitstop 上限 0.2s、时间缩放 0.08、trauma²、飘字聚合 0.18s、闪光闸门 0.34s、alpha 0.35、飘字上限 72）在实现计划中写明。
- **R74 触控偏好**：`touchHaptic` 默认 `false`（第 16 轮建议默认关）；`touchDeadzone 0.1`（0.05–0.25）、`touchJoystickMode 'floating'`、`aimAssist 0.6` 一致。
- **R75 手柄偏好**：`gamepadVibrateStrength` 默认 `1`（原 0.7）；`gamepadSensitivity 1`（0.5–1.5）、`gamepadInnerDeadzone 0.08`（0.04–0.2；原 0–0.2/0.08）一致；震动事件强度 0.3/0.5/0.7/1.0、80–120ms 冷却写入实现常量。
- **R76 辅助瞄准常量（写入实现计划，非配置）**：`AIM_RANGE 560`、Boss 放宽容差 720、评分 `distance × (1 + angleWeight × (1 − max(0, cosΔ)))`（`angleWeight = aimAssist × 0.6`）、迟滞 15%、切换冷却 0.35s、Boss 评分 ×0.85、瞄准最大角速度 12 rad/s（aimAssist 0 → 20、1 → 8）、投射物偏折 ≤ `4° × aimAssist`、手柄摩擦辅助 ±10° 锥内且转向速度 ×`lerp(1, 0.72, aimAssist)`、无目标时朝移动方向、调试 API `getAimTarget()`/`setAimAssist(v)`。
- **R77 触控布局常量（实现计划）**：摇杆底座 86、摇杆头 38、攻击键 r=54、技能/闪避键 r=40–44、按钮圆心距 ≥96、建塔点热区 56、安全区底部 20–34px、摇杆提示首次拖动后淡出；按钮大小预设（0.85/1/1.2）与自动攻击开关列 P2。
- **R78 点击建造字段**：见 R25（`rules.tower` 5 个字段）；键盘 1–4 选塔、U 升级、X 出售、T 切索敌、Esc 取消；手柄十字键选卡、A 确认、B 取消；确认仅按钮/第二次轻点触发，不在 `pointerup/pointerleave` 确认；`pointercancel` 清理；拖动 >12px 取消；`canPlaceTower` 4 种非法原因；出售 2 秒撤销。
- **R79 安全区与触控识别**：`prefersTouchControls` 自动识别不变（上一批未提交修复继续保留并补测试）。

### N. 模板系统与迁移（源自第 18/20 轮）

- **R80 模板与 schema**：`GameTemplate` 增加 `version/pillar/signature/features/example/recommendedPreset`；`meta.templateId/templateVersion`；schema v6 采用步骤化 `MIGRATIONS` 数组与 `runMigrations(config)` 返回 `{ config, fromVersion }`，拒绝高于当前版本的配置并隔离损坏数据，每版本 1 份 fixtures（v1–v6）测试；`RULE_FIELD_META` 由元数据生成校验/自动修复/编辑器；模板专属恩赐 `exclusive: true`、共鸣 `requires: [a,b]`、`extraEffects`。

## 三、源文档内部矛盾与修复记录

| 文档 | 矛盾点 | 采用值 |
| --- | --- | --- |
| 03 搜打撤 | 突袭时长 120 / 210 / 420 秒多种；读条 0.8–1.2 / 1.2–2.5 / 0.8/1.6/2.6 / 1.2/2.5/6/12 秒；背包 6 / 8 / 20 格；安全箱 2 / 4 格；撤离读条 3 / 4 / 6 / 8 / 10 秒；保险 10% / 15% / 18–25% | 突袭 210、读条 3 档 [0.8,1.6,2.6]、背包 8、安全箱 2、撤离读条 6、保险固定 40 金返还 50%（单机演示口径） |
| 04 塔防 | 建塔点 6 / 8（第 04 轮） vs 12 / 12（第 17 轮手写） | 默认 12（lane 与 snake），可调 6–20 |
| 07 生存 | 补给 25/45 秒两次 vs 30%/50%/70% 三次；精英 2 只 vs 3 只 | 25/45/65 秒三次；精英 3 只 |
| 09 命运之门 | 稀有度 60/32/8 vs 分段 70/26/4、55/35/10、40/40/20；分段 1–4/5–9/10+ vs 4/8 | 分段 70/26/4 @1–4、55/35/10 @5–9、40/40/20 @10+ |
| 10 挑战 | 阈值 S/A/B/C/D（5 档） vs 第 21 轮 4 档 | 5 档（D <40），S 需 3 项 ≥80% |
| 11 无尽 | 软上限 “^0.85 次幂” 未给公式 | `softCapStep 0.85` 线性削减每轮指数增量（第 12 轮后） |
| 01 尖塔 | 起始牌组 10 张 vs 第 21 轮 12 张；营地回血 25% vs 30% | 10 张；营地 30% |

## 四、缺口清单与二期（P2）候选

1. **命运赌坊 P2**：庄家追债、庄家怜悯、轮盘赌、赌局目标分与庄家宝箱、绝对押注档位。
2. **悬赏猎人 P2**：三档配装与押金、商人声望/回收/修理/税费、条件撤离点/付费撤离/拉闸撤离/关闭排程、悬赏凭证与追猎者、反伏击精英、噪音暴露系统、Tetris 网格背包、跨局遗落包找回、新手保护与跑刀券、`Run Through` 判定、结算页逐件动画。
3. **塔防 P2**：守门精英、首领击杀给塔折扣、迷宫模式（先留字段与 `canPlaceMazeTower` 接口）、自动开波、塔插件。
4. **尖塔牌组 P2**：A3/A5 等其余进阶档位补足到 20 条、药水系统、商店/删牌节点、第二幕。
5. **无尽 P2**：终末回廊全量效果、经济系数、无尽榜分数公式细分。
6. **命运之门 P2**：史诗门类型（天命/远征之心/王者）、第 09 轮 4 枚门专属恩赐、非门模板 `boonSkipReward`。
7. **生存/护送/占点 P2**：可选补给任务（余烬信标）、守门精英、占点专属恩赐第 08 轮版本替换评估。
8. **输入 P2**：按钮大小预设、自动攻击开关、触控长按连点替代、手柄多绑定、长按攻击切换。
9. **兼容性测试**：现有 45 项测试（`features/rules/content/export-smoke`）在实现时必须全部保持通过；v5 旧配置迁移 v6 后 `validateGameConfig` 0 错误、`autoFixGameConfig` 不改动语义。

## 五、遗留风险（供第 24 轮在实现计划中处理）

1. **规模风险**：17 个模板全部达到“专属动词 + 专属内容 + 专属经济 + 专属示例 + 首分钟脚本”的完整度工作量巨大（约 200+ 新字段、16 新怪、7 新王、70+ 专属恩赐、2 个新 mode、1 个回合制子系统、1 个搜打撤子系统、1 个塔防子系统、1 个赌坊子系统）。第 24 轮需给出**分期交付顺序 + 每期可验收的最小完整集**，以及“若实现工期不足时的降级边界”（允许延长，用户已授权）。
2. **数值未实机标定**：塔种（尤其外推的毒雾/雷电）、赌坊符号、牌组卡牌、搜打撤经济、无尽缩放的数值均为文档推导，实现后必须用调试 API 自动模拟（如 30 轮无尽、200 只精英词缀样本、100 局搜打撤撤离率、塔防每波压力 0.6–0.95）回归。
3. **回合制与 ARPG 引擎的边界**：`deck` 模式需要独立的回合状态机与渲染层（手牌/能量/意图图标/格挡条），不能污染现有实时 `simulate` 循环；建议 `deck.ts` 独立模块 + `GameState 'deck'` 分支，`game.ts` 只做转发与渲染。
4. **存档与兼容**：`GameConfig` v6 新增 `config.deck` 与 18 个规则组，`metaProgress` 需新增 `bestEndlessScore/bestTrialLevel/challengeBestBreakdown/deckAscensionBest/extractionStats` 等本地记录字段，需在 `schema.ts` 归一化时给出默认值并测试旧存档迁移。
5. **包体预算**：第 19 轮网页平台基准（≤50MB 初始、≤20MB 移动端）；新内容为纯代码/配置，预计增量 < 200KB，不新增素材体积；实现后 `npm run build` 检查主包大小并在文档记录。
6. **`03-extraction-shooter.raw.json`（328KB 原始抓取文件）**：内容已蒸馏进 `03-extraction-shooter.md`，第 24 轮清理临时文件时一并删除。
