# 第 14 轮：装备掉落与经济系统专题（稀有度 / 词缀 / 套装 / 金币产出与消耗）

- 调研时间：2026-12-26 09:58（调研阶段第 14 轮）
- 对应范围：`src/game/items.ts` 掉落与生成、五个稀有度、传奇词缀与套装、分解金币、各模板金币出口
- 检索关键词：`ARPG item rarity affix system design Diablo 2 3 4 item tiers affixes number by rarity legendary set bonus`、`game economy design gold sink source faucet single player crafting gambling vendor`、`Last Epoch item faction Circle of Fortune Merchant's Guild drop rate loot system`
- 现状基线（读 `src/game/items.ts` 确认，供后续落地对照）：
  - 5 档稀有度；`rollRarity` 权重为 `[max(6, 46 − luck×1.6), 32, max(4, 16 + luck×0.8), 5 + luck×0.55, 1 + luck×0.25]`，其中 `luck = (wave − 1) × 2 + bonus`。
  - 主属性按部位生长（`levelScale = 1 + (level − 1) × 0.16`，`rarityScale = rarityInfo.mult`）；随机词条数 = 稀有度序号（普通 0 条 → 传说 4 条），每条词条在剩余 10 项属性中无放回随机。
  - 史诗（3）50% / 55% 概率获得传奇词缀 / 套装，传说（4）100% 两者皆有；`preferredSetId` 有 65% 概率偏置。
  - 分解金币 `10 + rarity × 18 + level × 3`；有掉落过滤与自动分解、背包上限；精英与波次事件（猎杀 +15、诅咒 +15）提供幸运加成。
  - 缺口：幸运无软上限；词条无品质档位（同波次永远同档）；金币消耗入口随模板而异、通用出口少；没有 Boss/试炼保底掉落档位；没有目标 farming 手段。

## 一、来源清单

- [《暗黑破坏神 2》物品掉落公式 — GameRes](https://www.gameres.com/849153.html)
- [《暗黑破坏神 2》怪物掉落概率教程 — GameRes](https://www.gameres.com/forum/t/849153)
- [D2R Game Mechanics Reference — GitHub (olegbl/d2rmm)](https://github.com/olegbl/d2rmm/blob/3cc0b1eee38f466e2bfcd285af9c9d467ae62830/.claude/d2r-game-mechanics.md)
- [Diablo II reference: rarity roles, affix tiers by item level — InventoryTetris Issue #299](https://github.com/lolesch/InventoryTetris/issues/299)
- [请教一个装备来源设定问题 — GameRes](https://www.gameres.com/forum/t/56870)
- [长读：暗黑 2 之后没有一个 ARPG 革新掉落系统 — Path of Exile 论坛](https://www.pathofexile.com/forum/view-thread/2892904)
- [D2 稀有装备为何出色（D3 论坛讨论）— Blizzard Forums](https://us.forums.blizzard.com/en/d3/t/d4-related-dbrunski-shows-what-made-rare-items-great-in-d2/47953/64)
- [暗黑 3 稀有度与传奇/套装讨论 — NGA](https://ngabbs.com/read.php?page=3&tid=33961932)
- [Last Epoch: Circle of Fortune vs Merchant's Guild — TheGamer](https://www.thegamer.com/last-epoch-which-faction-is-better/)
- [Last Epoch Season 5 Item Faction Updates — Maxroll](https://maxroll.gg/last-epoch/news/season-5-item-faction-updates)
- [Last Epoch Merchant's Guild / Bazaar 改进建议 — 官方论坛](https://forum.lastepoch.com/t/suggestions-for-improving-merchants-guild-bazaar-and-trading/79981/41)
- [《最后纪元》命运之环与商人公会区别 — 9game](https://www.9game.cn/news/11344043.html)
- [Game Economy Balancing With Spreadsheets — StraySpark](https://www.strayspark.studio/blog/game-economy-balancing-spreadsheets)
- [经济模拟模式（sink/faucet 比例）— skillpacks/using-simulation-tactics](https://github.com/tachyon-beep/skillpacks/blob/main/plugins/bravos-simulation-tactics/skills/using-simulation-tactics/economic-simulation-patterns.md)
- [game-balancing 经济设计参考 — dhruvjainin/absolute](https://github.com/dhruvjainin/absolute/blob/57ca1866b8b4ea31a23a0971d70814826c2db6f6/skills/game-balancing/references/economy-design.md)
- [“水槽”和“水龙头”：游戏经济模型的教训 — ChainCatcher](https://www.chaincatcher.com/article/2069487)
- [单机 RPG 经济账本示例（faucet/sink ledger）— GameDev README](https://raw.githubusercontent.com/hemibroscommunity-del/GameDev/main/README.md)
- [Machinations 单机 RPG 经济节点图（Realm of Echoes）](https://machinations.io/community/diagrams/c0ee59664d4211f190390abc5ce0dcc9)

## 二、暗黑 2：掉落生成管线（奠基模型）

- 生成顺序固定：**不掉落判定 → 宝箱/怪物 TC 抽取 → 物品类型 → 品质 → 词缀 → 无形标记 → 孔数 → 耐久奖励**；物品在掉落瞬间就定死所有属性，谁杀的、何时鉴定都不影响。
- 品质**从最稀有往下降序掷**：`Unique > Set > Rare > Magical > Superior > Normal > Low Quality`；魔法寻宝（MF）只在这一步生效。
- 失败回退：Unique/Set 掷中但没有合法物品（或怪物等级不够、本局已出过该暗金）时，回退为 3 倍/2 倍耐久的 Rare/Magical。
- 词缀数量：魔法 1 前缀 + 1 后缀（至少 1 条）；稀有最多 3 前缀 + 3 后缀（从 6 组候选对里挑）；合成 1 固定 + 1–4 条随机（按 ilvl 分档）；套装/暗金是固定词条。暗金掉率约 1/2000、稀有约 1/10（社区引用）。
- 门控：`ilvl`（来源等级）/`qlvl`（底材固定等级）/`alvl`（词缀等级）共同决定能出哪些词缀；暗金/套装要求怪物 Mlvl ≥ 物品 Qlvl；同一件暗金每局只能掉一次（防止刷同一件）。
- MF 边际递减：Unique `MF × 250/(MF + 250)`、Set `MF × 500/(MF + 500)`、Rare `MF × 600/(MF + 600)`、Magic 100% 生效；250% → 1000% MF 对暗金只多 102%。**更多 MF 永远有用但收益趋平**，作者建议不要为边际 MF 牺牲清怪速度。
- 设计要点：白/蓝装仍有价值（底材做符文之语、高变蓝装可胜暗金）——高品质不是唯一终点；暗金定位是“高端过渡”而非绝对毕业。
- 质量权重随 Qlvl 升高而下降：越高级的暗金/套装越难出；Boss 至少保底一件 Magical；人数影响不掉落概率与掉落数量。

## 三、暗黑 3 / 4 与流放之路：词缀数量与稀有度定位

- 暗黑 3：稀有 2–6 条词缀，然后传奇/套装；批判集中在“垂直数值膨胀”：大家最后都是 6 词缀，稀有无法与传奇竞争，远古又比普通多约 30%，套装变成唯一构筑模板。
- 暗黑 4（社区讨论中的理想形态）：魔法 = 单条最强普通词缀；稀有 = 最多 5 条；传奇 = 4 条普通 + 1 条传奇词缀；社区方案：稀有 6–7 条随机普通词缀，传奇 3–4 条普通 + 传奇词缀（传奇词缀约等于 3 条普通词缀），唯一装备完全由设计师定制专属词缀。
- 流放之路玩家长读方案：稀有度不该只决定“词条数量”，而应决定**词缀能深入多少层级/分支**（T1 力量 → T2 → T3 加属性 → T4 分叉出不同额外效果），让每个稀有度都有存在意义。
- 共同结论：
  1. 稀有度的差异应包含「数量 + 品质档位 + 特殊词缀」三层，而不是单纯把主属性乘大。
  2. 传奇词缀（改变玩法）与普通词缀（纯数值）要分开计价；传奇词缀强度约等于 2–3 条普通词缀。
  3. 随机词缀是长尾惊喜，固定/定制词缀（暗金、套装）是构筑锚点，两者比例要控制，否则要么全是过渡装、要么毕业件唯一。

## 四、最后纪元：目标 farming 与双阵营

- 把掉落获取拆成互斥的两个阵营：**命运之环（CoF）**只给自己加掉落、不加交易；**商人公会（MG）**开拍卖行（金币 + Favor）。为了容纳交易，全局掉率被下调约 30%，CoF 的加成就是在补偿不能交易。
- CoF 等级加成示例：R1 敌人 35% 概率掉双份；R4 套装掉落直接掉整组；R5 35% 概率双倍回响奖励；R6 词缀 50% 更可能升阶；R10 Boss 专属掉落 +150%；R11 稀有 25% 概率变升阶；总体大致 2–4 倍掉率与更好的词缀/暗金品质。
- 目标 farming（预言）：按槽位选择想要的奖励类型，靠 Favor 积攒充能，一次目标可消耗多充能换多次掉落；透镜可调节充能速度或词缀档位。
- 教训：纯随机（CoF）会出现“掉了很多但都不能用”的挫败感；有目标 farming 更好。拍卖行让“刷金币→买装备”形成自循环，但离线单机无效。社区建议两边都要有明确的目标 farming 而非纯 RNG。
- 单机启发：无交易环境下应强化**目标 farming 与保底**：Boss 专属套装偏置、精英/试炼保底、选套装方向的祭坛/恩赐，而不是靠堆掉率数值。

## 五、单机经济：水龙头与水池（Faucet / Sink）

- 核心配比：**水龙头（产出）≈ 1.1–1.3 × 水池（消耗）** 时玩家有持续积累感；每档进度都成立；水池/水龙头比 0.8–1.2 视为健康，< 0.8 通胀失控、> 1.3 通缩惩罚感。
- 价格 = 该等级每小时收入 × 价值小时数：武器 1–3 小时、消耗品不足 1 小时、大件 5–20 小时；NPC 买卖价差建议 50–60%，避免套利；合成链要保证 NPC 回收价低于成本。
- 常见水池：装备购买、消耗品、制作/合成费用、修理、快速旅行、住房与外观、重铸/抽奖；常见水龙头：怪物掉落、任务金币、采集出售、宝箱、探索奖励。
- 反面模式：
  - **垃圾装**（只配卖店）：做合成材料/分解、降低数量提高质量、给保留价值（套装/图鉴）。
  - **金币指数增长 vs 价格固定**：中期商店被秒空；用分档货币或随等级调整价格、增加按财富消耗的水池。
  - **囤积**：限时商店、消耗/修理、扩容上限。
  - **新手悬崖**：早期慷慨、少货币种类、关键物品不可卖/保底收入。
- 抽奖/赌博类水池（负期望）有效但被玩家最反感（被当作割韭菜），宜做成**可选、明码概率、有保底**的玩法（这正好对应命运赌坊的押注与提前收手设计）。
- 奖励节奏：**不定时奖励（平均每 15 杀 1 次稀有，可能有 10 杀空窗）+ 固定里程碑奖励（每 10 级/每 Boss）**组合，冲淡坏运气长尾。
- 验证：按每小时收入/支出模拟 100 小时，画出累计金币曲线，检查是否负金币或无限膨胀；记录金币产出/消耗分布、大件购买间隔。

## 六、常见设计陷阱

1. **稀有度只放大了主属性**：同部位高稀有永远碾压低稀有，低稀有度装备只值分解；应加词缀档位/词缀数量差异。
2. **高品质只是数值乘数**：传奇没有改变玩法 → 掉落无记忆点；传奇词缀必须是机制型。
3. **幸运无上限**：堆幸运成为唯一解；应软封顶 + 边际折算。
4. **只有 Boss 掉好东西**：普通波无期待；每波保底 + 精英额外 + Boss 保底。
5. **纯随机无目标 farming**：长尾空窗导致挫败；给目标偏置（选套装方向、Boss 专属）。
6. **无消耗出口**：金币迅速失去意义；每个模板都要有金币出口并验证产出/消耗比。
7. **随机词缀与固定套装比例失衡**：套装 2 件就碾压散件，或散件永远不如套装；套装 2/3/5 逐档激活的设计已较好，需保证 2 件套仅为小幅加成。
8. **自动分解误伤**：把套装/传奇词缀装备自动分解；需要保留规则与二次确认。
9. **重复掉同款暗金**：暗金每局唯一或保底转换（D2 经验）。
10. **掉落与战力评分脱节**：评分只看主属性会让真有用装备被低估；评分应纳入词条/套装/传奇词缀。

## 七、对《余烬裂隙》的落地建议

### A. 稀有度与词缀品质档位（推荐规则 `affixTierEnabled`，默认开启）

- 保留 5 档稀有度与现有权重；新增**词缀档位**：`tier = 1 + floor((wave − 1) / 2)`（波 1–2 为 T1，3–4 为 T2 … 封顶 T5），每条词条随机时在 `[tier−1, tier]` 中取；T2 起每档使词条数值约 +9%（T5 约 +36%），并允许高阶档位（T4+）出现“复合词条”（如攻击 + 攻速、暴击 + 暴伤），与流放之路“稀有度决定词缀深入层级”的思路一致。
- 稀有度决定词条数量（调整为与暗黑 2/3 对齐的分布）：普通 0–1 条（30% 出 1 条）、优秀 1 条、稀有 2 条、史诗 3 条、传说 4 条；同时在 `config.loot.rarities` 上可配置 `affixCount`（缺省沿用 `rarityIndex` 兼容旧配置）。
- 稀有度差异保持现状：`rarityScale`（主属性）+ 词条数 + 词缀档位；不再增加新稀有度层级（避免 D3 式垂直膨胀）。

### B. 幸运软上限与保底

- 幸运软上限：`有效幸运 = min(幸运, 60) + (幸运 − 60) × 0.25`（超出部分 25% 折算）；超过 150 的部分再 ×0.1。现有来源（精英 `eliteLuck`、猎杀/诅咒事件 +15）保持；并在装备详情/图鉴中展示“当前幸运与有效幸运”。
- 保底：
  - 清波（每波首次清场）保底 1 次掉落判定（基础概率 35% 出装备，不出则出金币/治疗）；
  - 精英波必掉 1 件、精英击杀按词缀数加幸运（第 12 轮结论）；
  - 小 Boss（第 5 波）必掉 1 件史诗及以上（`rarity ≥ 3`）；终局 Boss（第 10 波）必掉 1 件传说（`rarity = 4`，与 `legendaryAffixEnabled` 联动必带传奇词缀/套装）——Boss 掉落走 `generateItem(..., minRarity)` 并纳入 `preferredSetId` 偏置（保留 65%）。
  - 新增规则字段：`luckSoftCap`（默认 60）、`waveDropGuaranteed`（默认 true）、`bossMinRarity`（默认 3，终局 4）、`eliteWaveDropBonus`（默认 1 次额外判定）。

### C. 目标 farming 与套装

- 套装 2/3/5 件保持；建议确认 2 件套只是小幅（约 1–1.5 条普通词缀价值），4 件不存在、5 件为质变。
- 目标 farming：
  - 精英/诅咒试炼的祭坛选项里新增“定向掉落：选择一套套装，本局之后套装掉落 65% 偏置该套装”（复用 `preferredSetId`，每局限 1 次）；
  - Boss 专属套装：第 5/10 波 Boss 必掉当前“偏好套装”的部件；
  - 图鉴/成就：首次获得某套装/传奇词缀给额外奖励（与现有图鉴系统对接）。
- 传奇词缀保底：史诗 50% → 保留；传说 100%；连续 2 次史诗未出传奇词缀时第 3 次必出（保底计数，类似杀戮尖塔的稀有保底，存于对局状态即可）。

### D. 金币产出与消耗（按模板）

- 通用产出：击杀金币（现有 `6–12 × goldMultiplier × (1 + goldGain)`）、清波金币（第 13 轮：`20 + 4×wave`）、精英、Boss（现有 `30 + 12×wave` 等）、分解金币（`10 + rarity×18 + level×3`）；文档给出 10 波模板的期望金币表（击杀约 600–900、清波约 380、Boss/精英约 200–400、分解约 150–300 → 合计约 1400–2000/局）。
- 通用水池：
  - 铁匠重铸（新增，通用）：花金币 + 1 件史诗/传说装备重掷全部随机词条，价格 `60 + 25 × wave`，每局限 3 次；
  - 祭坛刷新（第 09 轮已提：`10 + 6×count`）；
  - 背包扩容/治疗（可选）；
  - 各模板专属：塔防建塔/升级/出售（第 04 轮）、命运赌坊押注与提前收手（第 02 轮）、搜打撤营地采购/保险/扩容（第 03 轮）、无尽回廊轮次宝箱/主动撤离（第 11 轮）。
- 配比目标：每个模板做一次 10 波（无尽/撤离按对应时长）的“水龙头/水池”模拟，目标产出 ≈ 1.1–1.3 × 基础水池（玩家不额外消费时也能在 8–10 波完成核心构筑），100 小时级模拟由离线脚本完成并写入测试断言（必要时只断言趋势与范围）。
- 防重复与误伤：
  - 清波保底标记 `waveDropGuaranteed` 每波一次；
  - 自动分解默认保留：带传奇词缀或套装的装备不自动分解（除非玩家显式调高阈值）；
  - `legendFound` 等图鉴统计在 `previewMode` 下不计数（现有逻辑已有，保持）。

### E. 新增规则字段汇总（供第 22 轮并入）

- `affixTierEnabled`（bool，默认 true）、`affixTierMax`（1–5，默认 5）、`affixCompoundEnabled`（bool，默认 true）、`rarityAffixCount`（可选数组，覆盖默认词条数）。
- `luckSoftCap`（默认 60）、`waveDropGuaranteed`（bool，默认 true）、`bossMinRarity`（默认 3）、`finalBossMinRarity`（默认 4）、`eliteWaveDropBonus`（默认 1）。
- `legendaryPityEnabled`（bool，默认 true）、`legendaryPityCount`（默认 2，连续 2 次史诗无传奇词缀后保底）。
- `forgeReforgeEnabled`（bool，默认 true）、`forgeReforgeCost`（默认 60）、`forgeReforgeGrowth`（默认 25）、`forgeReforgeMax`（默认 3）。
- `targetFarmEnabled`（bool，默认 true，祭坛可选套装定向）。

### F. 自动化测试关注点

- 掉落概率：固定种子下 `rollRarity` 各稀有度出现比例与权重一致（容差 ±2%）；幸运超软上限后收益递减（`luck=200` 的有效幸运明显低于线性外推，且不是 0）。
- 词缀：`affixTierEnabled` 下波 1 与波 9 的同部位同稀有度装备，词缀档位从 T1 提升到 T5；复合词条只在 T4+ 出现；`rarityAffixCount` 配置改变词条数量；词条不重复且不覆盖主属性。
- 保底：小 Boss 必出史诗+、终局 Boss 必出传说；精英波必掉；每波保底只触发一次（重开/重复过渡不重复）；传说保底计数在连续 2 次史诗无传奇词缀后触发。
- 自动分解：带传奇词缀/套装的装备在默认设置下不被自动分解；显式设置高阈值时才分解。
- 经济：10 波基准对局金币产出落在预估区间；铁匠重铸扣费正确且次数受限；金币不足时不可用；`preferredSetId` 65% 偏置在固定种子下命中率在容差内。
- 兼容：旧配置（无新字段）加载后使用默认值且 `validateGameConfig`/`autoFixGameConfig` 通过；`CURRENT_GAME_VERSION` 迁移后装备生成结果与旧版一致（除非显式开启新规则）。
