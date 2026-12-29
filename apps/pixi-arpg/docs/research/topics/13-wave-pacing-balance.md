# 第 13 轮：波次节奏与数值平衡专题（DPS 压力模型 / 喘息波 / 精英波 / 掉落经济）

- 调研时间：2026-12-26 09:56（调研阶段第 13 轮）
- 对应范围：全部 10 波 / 多波模板的波次编排、敌人预算、成长曲线、奖励与掉落节奏
- 检索关键词：`tower defense wave design pacing breather wave elite wave DPS check balance`、`game design difficulty curve pacing tension release rest waves enemy HP damage scaling model`、`ARPG loot drop rate economy design gold sink drop rate psychology`、`roguelike wave based game enemy budget wave composition design spawn pacing analysis`

## 一、来源清单

- [Wave Progression for Arena Survival Games: Build & Test — Seele](https://www.seeles.ai/resources/blogs/how-to-build-wave-based-progression-for-an-original-game-inspired-by-brotato-with-ai)
- [Tower Defense 技能指南（压力曲线 / 波次数据 / 预告）— awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/2edd54a2af7234030770e862b155057df79988be/skills/genres/tower-defense/SKILL.md)
- [肉鸽割草游戏的怪物设计本质：注意力分配 — GameRes](https://www.gameres.com/901201971.html)
- [游戏战斗数值框架搭建入门 — GameRes](https://www.gameres.com/forum/t/485798)
- [How Risk Of Rain Increases Difficulty Over Time — Rock Paper Shotgun](https://www.rockpapershotgun.com/risk-of-rain-difficulty)
- [GDC：Left 4 Dead 的 AI Director 如何调节节奏与难度 — GDC Vault](https://gdcvault.com/play/1035589/)
- [Game design: difficulty and pacing（振荡式难度 / 自适应节奏周期）— GitHub](https://github.com/amurgola/lumabrowser/blob/d2b36cf16cd43a4f30e9a87630c584151d499fa5/extensions/game-mode/docs/game-design-difficulty-and-pacing.md)
- [Unity Game Loop 技能（难度曲线 / 强度曲线配置）— GitHub](https://github.com/nice-wolf-studio/unity-claude-skills/blob/a149d3e995420432f52b0899092daa4b069f441f/skills/unity-game-loop/SKILL.md)
- [Tower Defense Balancer（UNIFESP 学位论文：线性+二次+指数+正弦难度模型）](https://repositorio.unifesp.br/bitstreams/1155f898-c294-49a8-b869-618fddcac618/download)
- [NEAT 自动波次管理器论文（MMU：不可通关波次惩罚）](https://e-space.mmu.ac.uk/638996/1/s00779-024-01801-z.pdf)
- [《永远的蔚蓝星球》产品分析（塔防波次与怪物定位）— 17173](https://news.17173.com/content/07312025/155101653.shtml)
- [Dungeon Wipe: Dynamic Difficulty Adjustment with Power-Up Mechanics — ICEC 2024](https://icec2024.uea.edu.br/assets/files/papers/Dungeon%20Wipe%20Exploring%20Dynamic%20Difficulty%20Adjustment%20with%20Power-Up%20Mechanics.pdf)
- [Early Access Feedback: Open trade actively ruins ARPGs — Path of Exile 论坛](https://www.pathofexile.com/forum/view-thread/4021487/page/1)
- [Feedback on Abnormal Drop Rates and Mechanism Optimization — Path of Exile 论坛](https://www.pathofexile.com/forum/view-thread/3897997/page)
- [完美的游戏设计结构，复杂的《流放之路 2》— GameRes](https://www.gameres.com/914642.html)
- [这游戏有没有掉落池的说法？— NGA](https://ngabbs.com/read.php?tid=46579212)
- [Blizzard co-founder and Diablo designer on ARPG pacing and throwaway loot — Yahoo Tech](https://tech.yahoo.com/gaming/articles/blizzard-co-founder-diablo-designer-194753391.html)
- [Godot Roguelite 刷怪节奏 PR #354（4–5 只一组、3 秒间隔）— GitHub](https://github.com/Rawisl/Godot_Roguelite3D_Gr8/pull/354)

## 二、波次契约与数据驱动

- 每一波都应该是一份独立的“波次契约”，至少包含：**编号、时长/结束条件、刷怪时间表（开始时间、敌群、数量、间隔）、敌人预算、允许的敌人定位、奖励规则、完成条件、下一波预告**。数据与生成代码分离，改数值不碰遭遇逻辑。
- 结束条件三选一并必须明示：**计时结束**（到点即通关，剩余敌人消失或保留需说明）、**清场**（必须杀完）、**混合**（到点停止刷新，剩余敌人必须清完）。玩家必须能从 HUD 看出是哪种。
- 波内节拍：**开场（引入/重新引入威胁，留反应空间）→ 升级（新角度、角色组合、更密的刷怪）→ 峰值（迫使一次明确的走位或目标优先级决策）→ 释放（最后一个威胁被处理或计时将尽的信号）**。
- 反单调递增原则：**“每一波都比上一波难”会让玩家疲劳**，必须做 **尖峰 → 喘息 → 尖峰**；波次间过渡属于进程的一部分，不是空白等待（收掉落、选恩赐、回血、看预告）。
- 硬性状态不变量：一波只开始一次、只刷计划内容、只结算一次奖励、只在完成后进入过渡；**重开/读档/暂停后，过渡不能重复发奖**（Seeles 特别点出“重启后领取奖励”的测试用例）。

## 三、DPS 压力模型

- 核心问题：玩家可负担的输出是否跟得上每波敌人生命；**生命曲线与收入曲线必须一起设计、先算再测**。
- 压力定义：`压力 = 所需 DPS / 玩家持有 DPS × 效率系数`。**> 1.0 是不可通关的墙**；长期低压力是无聊波。目标区间 **0.6–0.95**，其间穿插喘息波；**第 1 波约 0.5–0.7——“第一波是教学，不是考试”**。
- 成长曲线：敌人生命按几何增长 **×1.12–1.18 / 波**；收入也必须几何增长（击杀赏金增长 + 敌人数量增长）。示例：×1.15 可支撑 30 波；×1.25 第 2 波就撞墙。
- 建造/消费节奏：理想状态玩家每 **1–2 波**能添置一次新防御；**连续 3–4 波不需要任何新投入说明平衡坏了**（节奏停滞、玩家失去兴趣）。
- 敌人定位就是“反懒人构筑”的工具：快速（克制慢速单体）、高甲（克制高频低伤）、飞行（绕开地面塔）、虫群（克制单体）、首领（生命尖峰）、再生/护盾（惩罚慢输出）。
- 预告：下一波的新敌人类型要**提前一波**在预览中亮相；新类型先单独出现再混编；波次数据带 `preview` 字段。
- 会话节奏（塔防）：波间短建造期、下一波预告、自信玩家的**提前召唤奖励**、2–3 倍速（乘时钟不乘帧率）。
- 数学侧证：UNIFESP 的塔防平衡论文用“线性 + 二次 + 指数 + **正弦**”复合曲线描述理想难度——正弦项就是尖峰/喘息交替的形式化；另一个自动波次管理器论文把“刷怪数超过出生点”列为不可通关惩罚项，本质上是在收敛同一压力窗口。

## 四、张力释放与节奏振荡

- **锯齿而非单调**：峰值之后给 **10–20 秒喘息**（掉落小高峰、商店、安全角），**最大尖峰要放在奖励之前**，每几分钟安排一个首领/里程碑。
- 自适应难度参考（GitHub 节奏文档）：强度 0–1，压力事件 +0.05–0.10、每秒衰减 0.01；相位周期 **休整 20–40 秒 / 建设 45–90 秒 / 峰值 10–20 秒 / 释放 15–30 秒**（一个完整循环 90–180 秒）。
- **Left 4 Dead AI Director**：导演调的是**节奏而不是难度**——振幅固定、只调频率；关键洞察是“**设计的强度 ≠ 玩家感受到的强度**”，玩家越艰难越容易雪崩（一波没清完下一波又来了）。要做的是测“感受强度”（掉血、血量/药水、存活人数），超过波动阈值时加/封顶/减刷怪预算，并用“战斗预算”（每只敌人的点成本）做难度档位。
- **Risk of Rain** 的不对称缩放：怪物**生命半指数增长**以匹配玩家指数级道具 DPS，**伤害半对数增长**以匹配玩家对数级血量成长、避免后期一击必杀；每 1 分钟一个小台阶（尽管每 5 分钟才敲钟），避免突兀跳档；曾尝试的“按杀速动态缩放”被移除了，因为它抹平了张弛。
- 结论：单机本地游戏慎用隐藏 DDA（破坏种子复现与可学习性）；优先用**固定波次表 + 明确的尖峰/喘息节奏**，DDA 仅作可选的“节奏导演”（只调刷新频率，不调伤害与血量）。

## 五、敌人构成与注意力预算

- **注意力预算公式**：`决策数量 × 单次决策时间 > 玩家认知带宽` 时，乐趣转疲劳。每个敌人都在喊“看我”就等于没有一只被看见。
- 三层分工：近战接触怪 = 背景填充（用来铺密度、验证构筑）；远程/特殊 = 前景信号（打断并迫使走位，优先处理）；精英 = 强制事件（立即转移注意力）。
- **威胁压缩**：普通怪只挂**一个**威胁标签，只有精英可以有复合标签；威胁维度（速度 / 血量 / 位置 / 数量）比怪物种类数更决定复杂度；普通怪若需要两句话以上解释威胁来源就是过度设计。
- 配比经验：土豆兄弟近战接触怪约一半、远程+冲锋合计 < 40%、其余为精英；吸血鬼幸存者全近战（0 远程）靠密度和节奏取胜；若给幸存者类塞 20% 远程会毁掉手感（同时要管走位、弹道预判和捡经验）。
- 精英/首领节奏要**固定可预期**：土豆兄弟 20 波，第 10、20 波必出 Boss，精英固定在第 11/14/17 波；吸血鬼幸存者每 5 分钟一个特殊节点（5/10/15/20/25 宝箱、精英、环境变化），30 分钟死神强制结束；弹壳特攻队约每 2 分钟一个 Boss。**首领间隔 2–5 分钟**符合人的注意力切换窗口。
- 精英/首领必须与普通怪明显不同（近战普攻 → 远程或召唤精英；匀速压力 → 范围/冲锋首领），把玩家从“收割模式”拉回“主动操作模式”。
- 三问自检：普通怪是否只有一个威胁标签？近战填充是否至少占一半？玩家能否说出距下一个 Boss 还有几分钟？

## 六、数值框架与掉落经济

- **先定时间目标，再倒推数值**（GameRes 战斗数值框架）：先定每波时长、无操作掉血窗口、Boss 击杀时间，再反推标准怪血量、英雄 DPS、敌人 DPS、Boss 血量。示例基准：标准怪 40 HP、英雄 20 伤害 / 0.5 秒、每波 15 只且每波 +5 只、Boss = 45 倍标准怪血量。
- 掉落经济（ARPG 讨论与 GameRes《流放之路 2》分析）：
  - 产出节奏有三根杠杆：**区域/等级门控、活动专属掉落、掉落概率**；顶级货币（镜子、神圣石）被 GGG 刻意排除在稀有度加成之外以抑制通胀。
  - **掉落概率按稀有度递减**，高价值物品天然指数级稀缺（物品强度与掉率近似正态分布 + 长尾）；带“稀有度/Magic Find”加成的系统要**软上限**（社区建议约 200–300% 封顶，超出部分转为普通装备），否则堆加成成为唯一解。
  - **消耗端必须有出口**：制作/赌博类玩法是货币的主要消耗池（sink），否则产出远大于消耗、通货迅速贬值；单机里出口可以是商店、祭坛刷新、建塔升级、赌坊押注、撤离/保险、重铸。
  - 心理面：Schultz 猴子实验（预期 → 渴求 → 挫败/愤怒）被用来解释掉落循环的强迫感——**可预期的小奖励（清波金币、每波保底掉落）+ 不预期的尖峰（稀有/传说掉落）**比纯随机更健康；幸存者偏差（别人的好运）会抬高玩家对掉率的预期，需要透明概率或保底计数。
  - 反面教训：Brevik 批评现代 ARPG“快速升级、一次性掉落、屏幕级清怪”廉价化了类型，强调旅程与节奏。
- 掉落节奏的推荐结构：**每波清场保底 1 次掉落**（品质随波次/幸运滚动）；精英必掉 1 次额外掉落；Boss 必掉史诗及以上；连杀/连闪等表现奖励走独立小池，避免“只有 Boss 掉东西”导致普通波无期待。

## 七、常见设计陷阱

1. **单调递增难度**：每波都比上波难 → 疲劳；需要尖峰 → 喘息 → 尖峰。
2. **压力 > 1.0 的隐形墙**：收入与生命曲线没有一起算，第 N 波突然打不动。
3. **只有血量膨胀**：波次变长但没有新决策；应用敌人定位和角度变化制造压力。
4. **波次预告缺失**：新敌人突然混编，玩家没有准备；“第一波是教学不是考试”。
5. **精英/Boss 位置随机**：玩家无法预期，焦虑；固定波次出精英/首领。
6. **远程怪比例过高**：毁掉割草手感；近战填充 ≥ 一半，远程+冲锋 < 40%。
7. **重复领奖**：重启/暂停/过渡重复触发，金币/掉落翻倍。
8. **掉落只有运气没有保底**：长尾空窗；每波保底 + 精英/Boss 必有。
9. **稀有度加成无上限**：一个属性通吃所有构筑；软上限 + 边际递减。
10. **只有产出没有消耗**：金币迅速无意义；每个模板都要有明确金币出口。
11. **隐藏动态难度调幅**：调血量/伤害会破坏种子复现和玩家对规则的信任；只调频率且明示。

## 八、对《余烬裂隙》的落地建议

### A. 波次契约与数据化

- 每波记录统一字段：`index, hpMul, dmgMul, speedMul, budget, groups[{at, kind, count, gap}], endRule('eliminate'|'timed'|'hybrid'), clearGold, clearHealPct, isEliteWave, isBossWave, preview`。
- 我们现有 10 波模板统一采用“尖峰 → 喘息 → 尖峰”模板骨架：
  - 波 1：教学波（压力约 0.55–0.65，只出基础怪，30–40 秒可清）。
  - 波 2–3：构筑波（正常压力 0.7–0.85，逐步引入新怪种）。
  - 波 4：精英波（固定 1–2 只精英，掉落 +1）。
  - 波 5：小 Boss 波（尖峰 0.95–1.05，必掉史诗+）。
  - 波 6：**喘息/整备波**（预算 −15–20%，金币 +20%，清场回血，给玩家整理构筑的窗口）。
  - 波 7–8：混合波（普通+精英+新怪种，压力 0.8–0.9）。
  - 波 9：精英高压波（压力 0.9–1.0，预告最终 Boss 机制）。
  - 波 10：终局 Boss 波（必掉传说保底，清场结算）。
- **波次预告**：HUD 目标面板显示下一波构成（“下一波：2 只精英 · 迅捷/爆裂”或“Boss：裁决者”），新怪种提前一波预告。
- **提前召唤**：清场后 8 秒整备期结束自动开下一波；主动提前开波给金币奖励（`towerEarlyCallBonus` 已在塔防调研中提出，可推广为通用 `earlyCallBonus`）。

### B. 成长与预算数值

- 生命成长：每波 **×1.14**（普通模板）或 **×1.12**（割草类）；伤害成长每波 **×1.08**（不对称缩放，避免后期一击必杀）；移速成长每波 +1.5%、总上限 +25%。
- 收入成长：击杀赏金不变、靠数量与精英掉率实现每波收入约 **×1.12–1.15**；清波金币 `clearGold = 20 + 4×wave`（塔防/撤离等独立经济模板另行覆盖）。
- 敌人预算：`budget(wave) = 6 × 1.15^(wave-1)` 点；普通怪 1 点、快速怪 1.2 点、坦克怪 1.8 点、远程 1.2 点、精英 3 点 + 词缀每条 +0.5 点、Boss 8–12 点；`groups` 按预算分配，普通波近战填充占数量 ≥ 50%。
- 压力自检（写进数值脚本与测试）：用基准 DPS（玩家初始 DPS × 预计成长）估算每波压力，要求落在 0.6–0.95（精英/Boss 波可到 1.0），连续 3 波以上低压力视为不合格；**波 1 ≤ 0.7**。
- 数值校验脚本（可离线运行，读取配置与波次表）：输出每波预算、估算压力、掉落期望、累计金币与累计消耗，超出区间给警告；后续 `validateGameConfig` 可给出“波次节奏体检”检查项。

### C. 掉落与经济节奏

- 通用掉落规则：每波清场保底 1 次掉落；精英波必出额外装备；Boss 必出史诗及以上（Boss 波结束给“宝箱 + 恩赐三选一”）；普通波约 35% 概率出装备、其余出金币/治疗。
- 幸运软上限：`有效幸运 = min(幸运, 150)`，超出部分每 10 点折算为 +1% 金币；避免“堆幸运通吃”。
- 金币出口按模板区分：塔防=建塔/升级（已调研）、赌坊=押注/筹码、搜打撤=营地装备/保险/扩容、试炼=祭坛刷新/重骰、通用=祭坛刷新（`10+6×count`）/治疗/重铸。
- 防重复领奖：清波奖励要有一次性标记（波次结算状态 `waveRewarded`），重开/暂停/读档后不得重复结算；测试“重启后领奖”。

### D. 新增规则字段建议

- `waveBudgetBase`（默认 6）、`waveBudgetGrowth`（默认 1.15）、`waveHpGrowth`（默认 1.14）、`waveDmgGrowth`（默认 1.08）、`waveSpeedGrowth`（默认 0.015，封顶 0.25）。
- `breatherWaveEnabled`（默认 true）、`breatherAfterWave`（默认 5，即小 Boss 后的一波）、`breatherBudgetMul`（默认 0.82）、`breatherGoldMul`（默认 1.2）。
- `eliteWaves`（默认 `[4,7,9]`）、`bossWave`（默认 10）、`wavePreviewEnabled`（默认 true）、`earlyCallBonus`（默认 20% 本波清波金币）。
- `clearGoldBase`（默认 20）、`clearGoldGrowth`（默认 4）、`clearHealPct`（默认 5%）。
- 与现有规则的关系：`towerClearBonus`/`towerEarlyCallBonus` 保留给塔防；其他模板用通用字段；`survival*`、`escort*`、`capture*` 等独立节奏模板不套 10 波骨架，但复用成长/掉落/软上限规则。

### E. 自动化测试关注点

- 波次表：10 波预算与 `groups` 数量总和一致；波 1 预算 ≤ 基础；喘息波预算低于相邻波且金币倍率更高；第 5/10 波 `isBossWave` 为真；精英波有固定精英。
- 成长：`hpMul` 每波约 ×1.14、`dmgMul` 约 ×1.08；移速成长封顶 +25%。
- 经济：`clearGold` 随波次线性增长；每波保底掉落数量；幸运软上限生效；金币出口扣费正确；重启/重复过渡不重复发奖励（`waveRewarded`）。
- 节奏：压力估算函数在基准配置下 10 波都落在 0.5–1.05 区间，且不是单调递增；`wavePreviewEnabled` 时下一波预告与实际下一波种类一致。
- 各模板：`waveHpGrowth` 与模板覆盖值能被 `validateGameConfig` 接受；超界值被夹紧或报错；旧配置迁移后获得默认值。
