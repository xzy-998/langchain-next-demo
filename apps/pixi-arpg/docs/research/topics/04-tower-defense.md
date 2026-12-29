# 第 04 轮：塔防专题（线性路径 + 建塔升级 + 经济）

- 调研时间：2026-12-25 21:05（调研阶段第 4 轮；第 03 轮搜打撤专题已于 19:15 由并行调研完成）
- 对应模板：核心守卫（经典塔防）与攻城塔防（硬核长路径多塔种塔防）
- 检索关键词：`Kingdom Rush tower defense game design mechanics tower types upgrades economy wave design analysis`、`Bloons TD 6 tower defense design economy upgrade paths targeting priorities wave design analysis`、`塔防游戏 设计拆解 经济曲线 防御塔类型 克制 升级 出售 波次预告 路径布局`、`tower defense game design guide targeting priority first last strongest selling refund wave preview early call bonus`、`maze tower defense design Orcs Must Die GemCraft Element TD tower synergy trap combo wave scaling boss wave design`

## 一、来源清单

- [Tower Defense 设计指南（含 td_curve_check.py 压力模型）— gamedev-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/main/skills/genres/tower-defense/SKILL.md)
- [Tower Defense 设计指南参考实现（WAVES 数据结构、索敌、DPS 计算）— sickn33/agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/skills/tower-defense/references/guide.md)
- [Kingdom Rush — the wonderful Campaign level design — Game Developer](https://staging.gamedeveloper.com/design/kingdom-rush---the-wonderful-campaign-level-design)
- [Kingdom Rush: Origins 关卡设计拆解 — GameRes](https://www.gameres.com/690765.html)
- [Kingdom Rush 5: Alliance 评测 — Game8](https://game8.co/reviews/kingdom-rush-5-alliance/kingdom-rush-5-alliance-td-review)
- [Strategy: Bloons TD 6 — Bloons Wiki](https://www.bloonswiki.com/Strategy:Bloons_TD_6)
- [samuellid/btd6-strategy：90 地图 / 45 塔规划器 — GitHub](https://github.com/samuellid/btd6-strategy)
- [Master_Blooning_Device：收入曲线与威胁应对时间表 — GitHub](https://github.com/kLamAHS/Master_Blooning_Device)
- [Bloons, Bananas and mathematical survival（RBE 与收入衰减模型）— Tom Rocks Maths](https://tomrocksmaths.com/wp-content/uploads/2026/06/bloons-td-maths-essay-3-apryl-crucido-ramos.pdf)
- [Adapting Tower Defense（迷宫与路径设计）— Tokar](https://avant.edu.pl/wp-content/uploads/12.-Tokar-Adapting-Tower-Defense.pdf)
- [Orcs Must Die 陷阱连携与波次节奏攻略 — biligame](https://biligame.com.cn/chamber/wsrbxs3zkg2026mrstdxjdpccbkzn/)
- [Orcs Must Die Board Game: Best Trap Combos — Petersen Games](https://petersengames.com/blogs/news/orcs-must-die-best-trap-combos-strategy-guide)
- [GemCraft CS Quick tips — Armor Games](https://armorgames.com/community/thread/12289741/gemcraft-cs-quick-tips)

## 二、核心循环与定义

- 塔防只围绕一个平衡问题：**玩家买得起的 DPS 能否跟上每波敌人的血量**。两条曲线（敌人 HP 曲线、玩家收入曲线）必须一起设计，并用脚本在试玩前检查。
- 标准循环：准备期（用金币建塔 / 升级 / 出售，查看下一波预览）→ 开始波次 → 敌人沿路径走向终点，塔自动索敌开火 → 击杀得赏金、漏怪扣生命 → 清波得奖励 → 下一波更难。
- 玩家决策：造什么塔、造在哪、升级还是新建、要不要卖塔换位、索敌模式、什么时候呼叫下一波。压力来自“这一波能不能守住、这波收入够不够下一波升级”。
- 动作化变体（本项目的角色仍可在场内参战）：可把玩家视作一座“英雄单位”，但塔防的主体仍应是塔与路径。

## 三、路径与建造点

### 1. 三种路径模型

| 模型 | 做法 | 优点 | 风险 |
| --- | --- | --- | --- |
| 固定路线 fixed lanes | 预设路点连成一条或多条路线 | 节奏完全可控、易平衡、性能好 | 玩家不能改路 |
| 迷宫 mazing | 塔会阻挡/挤压路径 | 策略深、重玩性强 | 必须用寻路校验放置合法性（从终点 BFS 防封死） |
| 开放场地 + 流场 | 大量单位流动 | 适合超大群体 | 实现与平衡成本高 |

- 路点移动要把“剩余距离”带入下一段：高速敌人在拐角不能减速或冲过头；总行进时间应等于 `path_length / speed`（误差 1 tick 内）。
- 固定路线可实现“直道 / S 形 / 蛇形”等不同路线长度与拐角，拐角越多的路线越能放大建塔价值（参考 Orcs Must Die 的“拐角是最值钱的位置”）。

### 2. 建造点与塔位

- Kingdom Rush 使用**固定战略点**（不能自由摆放）：让玩家权衡“把便宜塔铺满”与“在关键点升级”。重要位置必须有建造点，否则玩家会感觉选择被否定。
- 多路径地图的钱要分摊到两边；只有隘口或交汇点能同时覆盖两条路；存在“绕路机制”时，入口和出口都是必须防守的区域。
- 建造点应沿路径分布并在路径两侧交错，覆盖路径长度大致均衡；塔的射程圈可视化，建造前可预览覆盖范围与预估 DPS。

## 四、塔职责与敌人克制

- 塔的职责：单体 DPS、溅射/AOE、减速/控制、对空、破甲、辅助光环。每座塔应有明确的定位与弱点。
- 每种敌人存在的意义是“**专门克制一种偷懒的建造方式**”：
  - 快速：克制慢速单体塔；重甲：克制高射速低伤害；飞行：无视只能打地面的塔；
  - 蜂群：克制单体；首领：血量尖峰；再生/护盾：惩罚低 DPS。
- Kingdom Rush 四大基础塔：弓箭（便宜、快、低伤、可对空）、法师（高破甲伤害、慢、短射程）、火炮（慢速 AOE、只打地面）、兵营（3 名士兵阻挡敌人近战）。
  - 兵营是关键机制：士兵把敌人锁在原地，让慢速高伤塔命中，形成“杀戮区”；第一波 3 只哥布林刚好被 3 名士兵挡住，无文字教学。
  - 敌人实例：Wulves（高速，测试拦截）、Shaman（治疗，需速杀）、Ogre（800 HP 检验持续输出）、Bandits（闪近战）、Brigands（高甲）、Gargoyles（飞行）、Dark Knights（DEF 80%）、Dark Slayer（1200 HP、DEF 95%）；Boss 无甲、超高血、召唤小兵、免疫秒杀与位移。
  - 强塔要有代价：Arcane Wizard 装填更慢，Holy Order 复活多 4 秒；强弱应对“让弱项先触发”而非互相抵消。
- Orcs Must Die 的连携原则：**控制先于伤害**（先减速/击退把敌人聚成一堆，再让伤害陷阱惩罚聚堆）；状态标签（火/冰/雷/酸）叠加产生乘法收益；物理陷阱对浮空敌人伤害翻倍；冻结敌人受物理伤害加成；不同陷阱组合比重复堆同类陷阱收益高。
- GemCraft 的“升级还是复制”：能一发秒杀时就复制更多塔应对蜂群；保留 1 个比其它高 1–2 级的主力宝石放在覆盖路径最长的中段；前线放低级的；塔位后方留空塔便于波中换宝石。

## 五、经济杠杆与数值

### 1. 关键杠杆表（gamedev-skills 指南）

| 杠杆 | 建议起点 | 原因 |
| --- | --- | --- |
| 第 1 波 | 初始金币可过，压力约 0.5–0.7 | 首波教学，不是考试 |
| 击杀赏金 | 前期主要收入；清波奖励后期变大 | 后期收入奖励存活而非刷怪 |
| 漏怪 | 扣生命 **并扣掉赏金** | 否则故意漏怪可能成为最优解 |
| 出售返还 | 已花费的 50–80% | 可重新布阵，但绝不免费 |
| 利息 | 可选、设上限 | 奖励存钱但会滚雪球 |
| 升级 | 与新建塔在“金币/DPS”上竞争力相当，层级递减 | “高塔流”与“铺塔流”都可行 |
| 提前召唤 | 按跳过的时间给金币奖励 | 熟练玩家加速节奏 |
| 索敌 | 每塔可设 first（默认）/last/strongest/weakest/closest | 对玩法的影响大于纯数值 |

- Kingdom Rush 的提前召唤：点击下一波提前放行，奖励等同于提前秒数的金币并加快法术冷却，但风险更高；漏怪仍给赏金但扣生命（Winter Wolves 的赏金/生命损失比 35/1，等于默许玩家放走它们）。
- 升级节奏：塔分数量塔、价值塔、科技塔三类；通常多建价值塔、余钱建数量塔、只重点投资少数科技塔。
- 防死亡螺旋：漏 1 个怪→钱少→下波更难→必输；用利息、提前召唤奖励或分段难度兜底。

### 2. 曲线与压力模型

- 敌人 HP 每波几何增长约 **×1.12–1.18**（指南脚本示例：×1.15 能撑 30 波，×1.25 第 2 波就撞墙）。
- 压力值 = 所需 DPS / 已有 DPS × 效率；目标区间 **0.6–0.95**，并在尖峰之间安排喘息波（spike → breather → spike），不要单调递增。
- 波次用数据描述：`groups: [{type, count, spacing}]` + `clear_bonus` + `preview`；生成间隔按游戏时钟计时，快进用倍增时钟而非帧率。
- Bloons TD 6 的威胁时间表（学习“威胁要先于其出现准备好”）：R24 隐身、R28 铅（需破甲）、R40 MOAB、R60 BFB、R63/76/78 陶瓷蜂群、R80 ZOMG；收入源需要 10–15 回合回本，可应急卖掉；R80 后收入衰减为 1.0 → 0.5 → 0.2 → 0.1 → 0.05 → 0.02，形成后期难度墙。
- RBE（等效血量）= Σ（数量 × 层级血量），用于波次强度计算与对比。

### 3. 索敌优先级

- `first`（默认）：路径进度最高（最靠近终点）的敌人——即使另一个敌人离塔更近。把 `closest` 当默认会让塔忽略即将到终点的敌人。
- `last`：守入口；`strongest`：优先打高血坦克；`weakest`：补刀拿赏金；`closest`：就近。
- 索敌改变玩法超过纯数值，应在建塔/选塔面板中可切换（快捷键循环）。

### 4. 波次预告与节奏

- 每种新敌人**提前一波预告**，并先单独出场再混编，让克制方法可学习而不是随机。
- 波间有短暂建造期、下一波预览、提前召唤奖励、2–3 倍快进开关。
- 节奏曲线：首波教学（压力 0.5–0.7）→ 铺垫 → 尖峰 → 喘息 → 更强的尖峰；玩家每 1–2 波就应有事可做（建塔/升级），空窗 3–4 波说明平衡失败。
- 新机制逐关引入：固定路线 → 双路线分摊 → 绕路 → 缓冲关 → 强敌；每关围绕一个概念并延续到后续关卡。

## 六、常见设计陷阱

1. 一座塔通吃：缺少克制它的敌人类型与升级收益递减。
2. 只看数值不看防线：没有下一波预览，特殊波次像是随机惩罚。
3. 漏怪还给全额赏金：故意放怪成为最优解。
4. 出售全额返还：没有重排成本，布局失去意义。
5. 波次单调递增：玩家很快疲惫；需要尖峰/喘息交替。
6. 高速敌人在拐角减速或冲过头：路点停止且不继承剩余距离。
7. 迷宫放置封死终点：没有从终点 BFS 校验。
8. 塔的默认索敌用 closest：漏怪频发。
9. 首波就上强度：第一波应是教学。
10. 计时用帧计数：慢机漂移；快进倍增帧率导致逻辑不同步。

## 七、对《余烬裂隙》的落地建议

> 目标：把现有「核心守卫 / 攻城塔防」从“核心周围自动生成几座塔”重做为真正的塔防：一条清晰路径出怪，玩家用金币沿路建造、升级、出售防御塔，并保留英雄参战与恩赐成长。

### 1. 路径出怪（新增规则 `towerPath`: `direct` | `lane` | `snake`）

- 默认 `direct` 保持旧行为（若编辑器关闭建塔模式）；开启 `towerBuildEnabled` 时使用路径：
  - `lane`（核心守卫，S 形单路）：入口 (86, 400) → (300, 400) → (300, 610) → (610, 610) → (610, 420) → (720, 400) 核心。路径长约 1150 px，适合 8 波轻量塔防。
  - `snake`（攻城塔防，蛇形长路）：入口 (86, 180) → (880, 180) → (880, 560) → (300, 560) → (300, 360) → (640, 360) → (720, 400) 核心。路径长约 2100 px，适合 10–12 波 + 多首领。
- 敌人 `spawnEnemy` 时记录 `pathWaypoint` 索引与 `pathProgress`，每帧沿路点移动并继承剩余距离；到达核心后进入攻击状态（可以继续复用现有 `updateEnemy` 的攻击逻辑，但距离目标改为核心）。
- 远程/飞行/召唤类在路径上也可边走边打（例如进入核心 320 范围后停下射击/施法），保证路径仍然是主压力线。
- 路径用地面箭头/微光虚线绘制，入口用“裂隙门”标识；HUD 显示剩余敌人数与核心血量。

### 2. 建造点与建塔菜单（新增规则 `towerSpotCount`、`towerBuildCost`）

- 沿路径两侧按弧长均匀采样 `towerSpotCount` 个建塔点（不覆盖核心与路径本身，与其他障碍物保持 ≥ 48 px）；每个建塔点是圆形底座 + 价格标记。
- 点击空建塔点（鼠标/触控，或数字键选择最近点）弹出 3–4 种塔的建造菜单：
  - **基础箭塔**（50 金）：单体 DPS，34 伤害 / 0.8 秒 / 射程 360，均衡。
  - **速射塔**（65 金）：18 伤害 / 0.35 秒 / 射程 320，高攻速低单发——克制快速目标，怕重甲。
  - **重炮塔**（90 金）：55 伤害 / 1.6 秒 / 射程 340，命中半径 90 的溅射——克制蜂群，慢。
  - **冰霜塔**（75 金）：14 伤害 / 1.0 秒 / 射程 330，减速 40% 持续 1.6 秒（可叠加刷新）——为其它塔创造输出窗口，自身低伤。
- 建塔扣金币（不足时按钮置灰并提示）；占用建塔点；塔顶部显示等级与当前索敌模式。

### 3. 升级、出售与索敌（`towerUpgradeCost`、`towerMaxLevel`、`towerSellRefundPct`）

- 点击已建塔弹出操作菜单：升级（最高 3 级）、出售（返还已投入金币的 70%）、切换索敌（first → last → strongest → weakest → closest）。
- 升级：2 级伤害 ×1.55、射程 +10%；3 级伤害 ×2.3、射程 +20%（升级费用 40/90，或按 `towerUpgradeCost × 等级` 计算）；每级略有攻速提升（不超过 15%）。高层级收益略微递减，保持“升级 vs 新建”两种路线都可行。
- 默认索敌 `first`（路径进度最高，即最靠近核心）；对重甲/首领可切 strongest；补刀可切 weakest。
- 塔的攻速/插件仍受 `towerPower` 特殊恩赐影响。

### 4. 经济（`towerStartGold`、`towerClearBonus`、`towerEarlyCallBonus`）

- 开局给 `towerStartGold`（建议 150–180 金），第 1 波只出少量慢速近战怪（3–5 只，压力 0.5–0.7）。
- 塔击杀的敌人赏金直接计入金币（或掉落在路径上自动被玩家/核心吸附）；玩家亲手击杀仍走掉落物。漏怪到达核心 → 核心扣血（沿用现有 `damageCore`）。
- 清波奖励 = `towerClearBonus + 波次 × 6`；休整期可点击「提前召唤下一波」按钮：按剩余休整秒数 × 2 金/秒给奖励，鼓励熟练玩家提速。
- 击杀首领给塔升级折扣或额外金币；核心修复保持 `coreRepairEnabled`（攻城塔防开启）。

### 5. 波次预告与节奏

- HUD 目标面板显示：下一波敌人构成（图标 × 数量）、是否有新敌人（新敌人提前一波以“新”标记高亮）、清波奖励与提前召唤按钮。
- 波次数据保持现有 `WaveDef`；在防御模板生成器中安排“尖峰→喘息→尖峰”：例如第 1 波教学（爬行者）、第 2 波弓手、第 3 波精英、第 4 波喘息（少量快速）、第 5 波首领/大群……
- 两个模板的差异化：
  - 核心守卫：单路 S 形、6 个建塔点、3 种塔（弓/炮/冰，速射可设为第 4 种开启）、无或 1 个首领、节奏轻快（8 波、约 6–8 分钟）、开启 `killStreak` 金币奖励。
  - 攻城塔防：蛇形长路、8 个建塔点、4 种塔全开、核心修复开启、祭坛开启、5 个首领（含最终双首领）、10 波、硬核；“漏怪扣核心”压力更大。

### 6. 界面与反馈

- 建塔点/塔的选中光圈与射程圈；建塔菜单按塔类型显示价格、伤害、攻速、射程、定位说明；金币不足按钮置灰。
- 敌人到核心/被击杀时飘字，漏怪时屏幕边缘红闪 + 核心受损音效；伤害数字与塔攻击弹道（箭/炮弹/冰雾）要清晰。
- 键盘：数字键 1–4 选择塔种、U 升级、X 出售、T 切换索敌（放在暂停/操作说明里）；关闭菜单用右键或 Esc。

### 7. 自动化测试关注点

- 路径移动：高速敌人走完全程耗时 ≈ 路径长 / 速度（误差 1–2 帧）；敌人不会穿过核心或卡死；`direct` 旧行为不回归。
- 建造：金币不足无法建塔；建塔扣款并占据建塔点；点击已建塔可升级/出售，出售返还 70% 并释放建塔点。
- 索敌：`first` 选择路径进度最高的敌人而非最近的敌人；`strongest` 选择当前血量最高的敌人。
- 经济：塔击杀赏金入账；清波奖励；提前召唤奖励随剩余时间递减。
- 模板：核心守卫与攻城塔防开启 `towerBuildEnabled` 且生成配置校验无错误；内置示例可正常开始第 1 波且第 1 波压力可承受。
