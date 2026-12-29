# 第 17 轮：关卡布局与路径寻路专题（固定路径 / 建塔点采样 / 障碍物与碰撞）

- 调研时间：2026-12-26 17:55（调研阶段第 17 轮）
- 对应范围：塔防模板的路线与建塔点；`src/game/game.ts` 的 `FIELD` 边界、`spawnObstacles`、`pushOutOfObstacles`、`resolveObstacleCollisions`、`separateEnemies`、`pickSpawnPosition`、`getEnemyTarget`、`updateTowers`
- 检索关键词：`tower defense flow field pathfinding Dijkstra distance field vs A* grid maze building block path validation`、`tower defense map design lanes choke points build spots placement grid Kingdom Rush Bloons TD layout analysis`、`tower defense allow player built maze check path exists BFS after placing tower blocking path validation algorithm`、`top-down 2D game level layout design waypoint paths enemy steering separation collision circles obstacle avoidance`
- 现状基线（读代码确认，供后续落地对照）：
  - 逻辑画布 `W = 1440`、`H = 810`；可玩区域 `FIELD = { left: 72, top: 124, right: 1368, bottom: 716 }`（1296 × 592）。
  - 守核模式（defense）：`core` 在核心位置（半径 44，默认场地中心附近）；`towerCount`（0–6，clamp）座塔自动放在以核心为圆心、`towerRadius` 为半径的圆周上（角度均分，`towerKindsEnabled`/`towerKindMode` 决定塔种循环），**玩家不能建塔/选点**；`updateTowers(dt)` 自动索敌开火。
  - 敌人：`getEnemyTarget()` 在守核时返回核心、护送时返回灵火、其余追主角；敌人直线朝目标移动（各类型 `updateEnemy` 有自身 AI），**没有路径点/寻路/流场**；出生点由 `pickSpawnPosition()` 随机采样（避开主角 250、Boss 150、障碍半径 + 68，最多 30 次尝试）。
  - 障碍物：`spawnObstacles()` 生成 0–8 个圆形障碍（半径 24–34，种类 crate/pillar/crystal），随机散布并避开主角 150、中心 205、各塔 90 的禁区，彼此间隔 ≥ 128；`pushOutOfObstacles` 圆形推出（`minDist = obstacle.r + radius`，完全重叠时向 +x 推出半个距离）；`resolveObstacleCollisions` 对主角（半径 14 × 0.85）和非飞行敌人（`enemy.r × 0.82`）生效并夹回 FIELD 边界内；飞行敌人穿过障碍。
  - 敌人间分离：`separateEnemies()` 用空间哈希网格（cell ≥ max(48, maxR×2+8)，3×3 邻格）做圆-圆推开。
  - 缺口：无固定路线/路径点、无网格寻路与流场、无建塔点、无“堵路”校验、没有基于路径进度（First）的索敌；障碍物对直线追击的敌人只是推挤，没有与路径走廊做避让。

## 一、来源清单

- [Tower defense balancing and pathing（fixed lanes / maze A* / flow field 三模型与 BFS 堵路校验）— awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/3c9662a0a9b2a20ca064035571e51d5fc990e569/skills/genres/tower-defense/references/balancing.md)
- [Tower Defense 流派技能指南（压力模型、preview、First 索敌、角落过冲）— awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/2edd54a2af7234030770e862b155057df79988be/skills/genres/tower-defense/SKILL.md)
- [Godot 塔防流派参考 — thedivergentai/Game-Dev-Agentic-Skills](https://github.com/thedivergentai/Game-Dev-Agentic-Skills/blob/db004d74c40686ca2f7a35fe067b119a9cda593e/skills/godot-master/references/genre-tower-defense.md)
- [grid placement validity: local cut analysis instead of reachability floods — agenticalgorithmengineering #047](https://github.com/chszlab/agenticalgorithmengineering/blob/af40c30bd76c784cf787b2769c2a59e1e3f762ab/knowledge-base/047-grid-placement-validity-local-cut.md)
- [feature: tower defense maze pathing — towers block paths, maze validation, path preview — abix-/endless Issue #107](https://github.com/abix-/endless/issues/107)
- [Flow field / A* / Dijkstra 塔防对比论文（Leo Nuotio, Theseus）](https://www.theseus.fi/bitstream/handle/10024/916474/Nuotio_Leo.pdf?sequence=2&isAllowed=y)
- [Comparação e Visualização de algoritmos de pathfinding（Unicamp PFG-26-20：48 组配置基准）](https://www.ic.unicamp.br/~reltech/PFG/2026/PFG-26-20.pdf)
- [hordepath（Rust 流场/A*/HPA* 库，增量修复与缓存）— GitHub](https://github.com/pirchh/hordepath)
- [dsh-map 2D 地图设计（D* Lite 动态障碍重规划、流场更新频率）— GitHub](https://github.com/123cxk312/dsh-map/blob/main/dsh-map-2d-design-v1.md)
- [塔防游戏里怪物为什么绕远路？Canvas 实测 A* 寻路 20 波 — 华为云社区](https://bbs.huaweicloud.com/blogs/499270)
- [塔防类游戏关卡分析 — GameRes](https://www.gameres.com/forum/t/452306)
- [Kingdom Rush vs Bloons TD 场地布局实验分析（HAW Hamburg 硕士论文）](https://reposit.haw-hamburg.de/bitstream/20.500.12738/7902/1/MasterThesis_CKlose_ZMGames_21052015.pdf)
- [Charles University 塔防论文（波次组成程序生成与波次预览 UI）](https://dspace.cuni.cz/bitstream/handle/20.500.11956/192911/130401300.pdf?sequence=1&isAllowed=y)
- [Arena layout（Phaser AE：流场、墙滑动、circleFree、lineClear、连通性保证）](https://phaser.io/packs/arena-layout)
- [Navigation Grid and Flow Field（Phaser AE：A* + 拉绳平滑、按半径避障）](https://phaser.io/packs/nav)
- [Cornell CS3152 Pathfinding 讲义（A*、路径平滑、路点 + 转向、分离）](https://www.cs.cornell.edu/courses/cs3152/2022sp/lectures/lecture22/slides-22.pdf)
- [Game AI architecture 技能指南（空间哈希分离、转向权重抵消、路点半径 > speed×dt）](https://skillhub.360.com/skills/gamedev-skills/awesome-gamedev-agent-skills/game-ai)
- [Top-Down 游戏设计指南（64px 瓦片、ASCII 符号、出生点周围 3+ 空格）— OpenGame](https://github.com/leigest519/OpenGame/blob/c9bea37786af524bf3bbe802f2b67d23816fa5c0/agent-test/docs/modules/top_down/design_rules.md)

## 二、三种地图与寻路模型

| 模型 | 代表 | 实现 | 优点 | 代价 |
| --- | --- | --- | --- | --- |
| 固定路径点（fixed lanes） | 王国保卫战、Bloons TD | 手工路径点数组；敌人记录路径进度标量 | 节奏完全可控；索敌默认“最前”（进度最大）O(1)；数值好算 | 策略空间较小；换路线要新关卡 |
| 网格迷宫（maze） | Desktop Tower Defense、Bloons 类迷宫图 | 塔占格；A*/流场重算；放置前 BFS 堵路校验 | 玩家创造路线，策略深度高 | 寻路与校验成本；需要防堵路/防传送；平衡难精算 |
| 开放场地 / 流场 | 大量敌人涌向同一目标 | 从目标做一次 Dijkstra 距离场 + 方向场；每敌 O(1) 查表 | 1 万敌人与 1 个敌人成本几乎相同；实现简单 | 权重变化时反应慢、路线可能次优；需要按体积膨胀障碍；有方向量化 |

- 塔防技能指南把三者列为标准选择：固定路径点最简单、绝大多数塔防采用；网格 + A* 才能支持迷宫造塔（“塔变化时重算路径，并禁止完全堵死目标的放置”）；流场适合超大群体、一次计算全员共享。
- 流场两阶段：① 从目标（一个或多个）向外做 Dijkstra/BFS 得到每格到目标的最小代价；② 每格存“指向代价最低邻格”的方向（8 邻格通常 8-bit）。查询 O(1)。目标移动或障碍变化时需重建。
- 算法对比（Nuotio 论文，Unity 塔防测试床）：流场最快、A* 居中、Dijkstra 最慢（示例 0.000143s vs 0.001295s vs 0.0127s）；但格权重变化时流场反应慢，路线平均代价高于 A*/Dijkstra，代价越多差距越大。Kumala & Istiono：流场在 3 个场景中都更快到达目标，缺点是超大图的显存。
- Unicamp 48 组基准：不存在普适最优算法；HPA* 在静态开阔地比 Dijkstra 快 18 倍，但动态时慢 14–39 倍（抽象图重建占 97–99% 时间）；**地图拓扑比算法更重要**——开阔地 100% 寻路成功，迷宫/房间地图失败率最高可达 99%（走廊里一个格子被堵就可能把目标隔离）。
- 流场更新节奏（dsh-map）：静态目标/障碍只在变化时算一次；动态障碍 2–5 Hz 双缓冲；移动目标 5–10 Hz；单位每帧只读。验证测试：距离场与 Dijkstra 0 误差；任意格沿下坡 100% 到达目标；2–5 Hz 更新下单位不穿墙、不抖动。
- `hordepath` 经验法则：共享同一目的地的单位超过几十个时，流场几乎总是比每单位 A* 便宜；注意 8 邻 Dijkstra 方向有量化（不是 eikonal 解），且没有“净空/体积”概念——要自己把墙向外膨胀单位半径。
- 视野与数值：A* 的 h=0 即 Dijkstra；可采纳启发式才能保证最优。塔防默认索敌应为 **“最前”（路径进度最大、离出口最近）而不是“最近”**；快速敌人经过尖角时容易停顿或过冲，必须把**剩余移动距离跨路径点结转**。
- 共性 bug：迷宫放置切断路径；快速单位在尖角停顿/过冲；波次中途建塔导致敌人瞬移；用“最近”索敌导致漏怪。

## 三、迷宫造塔的堵路校验

- 标准做法（试放 + 连通性检查）：
  1. 把候选塔占用的格子临时标记为不可通行；
  2. 从每个出生点（或从目标反向）做一次 BFS/洪泛，检查能否到达目标（多出生点/多目标要逐对检查）；
  3. 若任何出生点**或场上任何存活敌人**无法到达目标 → 拒绝放置并回滚；否则保存并让受影响敌人重新寻路。
  - 因为寻路查询本身就会返回“无路径”，所以这项检查几乎免费；塔变化时要使缓存路径失效并提供路径预览叠层（abix-/endless #107）。
  - Godot 示例：`AStarGrid2D.set_point_solid()` 后调用 `get_id_path(spawn, core)`，空则拒绝；Go 的 arena 包用 `ErrPathBlocked`、`SpawnsReachable()`、`CanPlace`、`RequirePath` 配置做同样的事，流场在 dirty 时重建。
- 性能优化（chszlab #047，针对每帧预览的大型网格）：
  - 全网格 8 连通 BFS 换成 4 连通扁平数组洪泛 + 预计算邻格位掩码 + 复用队列 → 17 倍提速；**无切角的 8 连通可达性 ≡ 4 连通可达性**（对角一步总可拆成两个正交步，“切角规则只改代价，不改可达性”）。
  - 本地割集分析：对障碍变化预计算 4 连通连通分量标签；取候选占位 F 的“侧格”（F 外与 F 正交相邻的可通行格），在 F 包围盒 + 边距（1→2→4→8→16→32→全图）内做走查；侧格全部互通则堵 F 不改变外部连通性，查询退化为标签比较。原流程 15.53 ms/次 → 0.0218 ms（约 712 倍），256² 30% 障碍从 3.0 ms → 0.10 ms。
  - 陷阱：封闭口袋（sealed pocket）必须与 F 一起排除，否则标签捷径会误报堵路；“最多只剩一条走查开放”时才能提前返回；对角切角 bug 若不制造“忽略占位”的阳性对照甚至测不出来。
  - 对我们 27×13 左右的网格（约 350 格），普通 BFS 一次 < 0.1 ms，**不需要**本地割集优化；但若未来网格变大或每帧预览，可按上述优化。
- 其他注意：
  - 均匀代价开阔网格上，堵住一格不一定让路径变长（华为云 Canvas 实测提醒）——迷宫图需要有边界墙/固定障碍迫使绕行，否则“迷宫”形同虚设。
  - 波次中途建塔：只对受影响的敌人重算，且保留进度比例或让新塔不占敌人当前所在格，避免瞬移；最好限定“波间建造”或在建造时暂停。
  - 塔不能放在出生点/目标/已占格/敌人当前位置；多出生点地图要每个出生点分别能到达目标（否则某条路的怪会卡住）。

## 四、关卡布局与建塔点设计

- 路线形态（GameRes 塔防关卡分析）：
  - **一维路线**（早期 War3 TD）：一条路走到底，两侧建塔，简单可控。
  - **多路线/多刷怪点**：迫使玩家判断哪条是主攻方向、决定资源倾斜，并天然形成**交汇点**。
  - **二维自由布阵**（COC）：策略空间大，但寻路与碰撞成本高、数值难精算，需大量经验验证。
- **交汇点**是战略价值最高的位置：适合 AOE 塔或让怪物停滞的召唤/阻挡类；固定建塔位时“重要的交汇点一定不能落下，否则玩家绝对会吐槽”。
- 固定建塔点（王国保卫战范式）：
  - 数量要足够，避免“全建满仍无法通关”的死局；位置要精巧。经验公式：**最后一波怪的总战力应小于“已通过波数累计资源 + 初始资源”可转化的塔战力**；打不过说明资源分配策略有误而非关卡无解。
  - 建塔点与路线的**射程交集**决定适合的塔种：交集大且长的位置适合输出塔；交集很小的角落适合兵营/阻挡类（不依赖射程）。
  - 王国保卫战会刻意保留一些纯美观/纯选择性的空位，但核心岔路口必有塔位。
  - 固定塔位让“塔总战力 vs 最后一波”的数学好算，适合数值可控的模板。
- 地图几何决定塔的价值（Bloons TD 6 分析）：长直道利好穿透/直线塔，蜿蜒路径利好范围塔——每关布局应让不同塔各有用武之地，这是**设计杠杆**而非偶然。
- 教学关：用几波特意配置的敌人展示各类塔的用途（先提示建穿透塔，再放肉盾怪），让玩家直观理解克制关系。
- 可交互场景（扩展趣味）：可破坏障碍（保卫萝卜：清障得奖励并开出新塔位）、可修复建筑（王国保卫战：修复猎手大厅召唤弓手）、建造前提（植物大战僵尸：泳池先放荷叶）、视野限制（大雾关卡压缩可视范围，迫使预留应急资源）。
- 波次与塔位配合：塔的性价比依赖下一波怪物提示，需由关卡 UI 呈现（第 13 轮波次预告）。
- 网格放置（Desktop TD）：粗网格（约 15×15）便于形成可迁移的技巧，但若没有障碍、地形和高度差，就是“一大块方格 + 直角路”；需要用地形/障碍制造瓶颈与视线遮挡。

## 五、转向、碰撞与障碍物

- 分层架构：感知 → 决策 → 路径（路点）→ 转向（速度）→ 动画；全局路由用网格/导航网格 + A*（拉绳平滑成直线段），局部移动用转向行为（朝路点 seek、群体分离、避障/贴墙滑动）。
- 路点推进：路点到达半径必须 **> 速度 × dt**，否则高速单位会绕着路点打转；过点后把超出距离结转到下一段（不浪费步长、不卡角）。
- 分离：`O(n²)` → **空间哈希**，格子边长约等于邻域半径（现有 `separateEnemies` 已是此做法，cell ≥ maxR×2+8）；注意转向权重相互抵消（seek + avoid = 在墙前冻结），需要优先级截断。
- 圆形碰撞与贴墙滑动：圆 vs 圆推出（现有 `pushOutOfObstacles`）；圆 vs 墙/障碍用贴墙滑动（沿切线方向移动）、`circleFree` 体积测试、`lineClear` 射线测试；出生点周围至少留 3 个空格（Top-Down 设计指南：64px 瓦片、ASCII 字符 '.' '#' 'P' 'E' 等）。
- 飞行单位可穿过地面障碍（现有逻辑）；路径走廊要清理障碍物，避免贴墙推出让沿路敌人抖动或偏离路线（走廊两侧至少留出 `enemy.r + 16` 的净空）。
- 流场方向量化：8 邻格方向只有 8 个角度，单位走起来会有锯齿感；可用“下一格中心 + 视线拉直”或 string pulling 平滑；圆体建议对拐角做 early turn-in 检查避免切角穿墙。

## 六、节奏与数值经验

- 固定路线：单路线长度建议 ≥ 1200–1600px 逻辑像素，走过全程约 10–18 秒（速度 70–140px/s）；两条路线时每条都要有独立塔位，交汇后合并段是最强防守区。
- 网格：单格 44–48px 时 1296×592 的 FIELD 可划为 **27×12 或 29×13** 格；塔占 1 格或 2×2；路径走廊半宽 ≈ 34–40px（能并排 1–2 只中型怪）；建造区与路径格不重叠。
- 建塔点采样（固定点模型）：
  - 数量：10–16 个；每个点距路径中心线 ≥ `半宽 + 40px`，点间距 ≥ 70px，距核心 ≥ 80px、距出生点 ≥ 90px。
  - 覆盖率：每个点的射程圈（基础塔 360、速射 320、重炮 340、冰霜 330）与路径相交长度 ≥ 200–240px（否则该点“废”）；所有点合计覆盖的路径长度 ≥ 路径总长的 85%；每个交汇点/关键拐角在 1.25× 射程内至少有 1 个点，长直道每 240–320px 至少 1 个点。
  - 自动采样：沿路径折线每隔约 110–140px 取法线方向 ±(半宽 + 48px) 的候选点，过滤边界/核心/出生点/障碍/间距后，用贪心集合覆盖保证每段路径至少被 1 个点覆盖，再补 2–4 个交汇点/拐角专属点。
  - 对称性：可选；左右手镜像不影响平衡，但“每侧各有近点与远点”更公平。
- 堵路校验阈值：所有出生点 + 场上敌人可达；校验耗时目标 < 1 ms（27×13 网格 BFS 远低于此）。
- 障碍物：塔防图中圆形障碍半径 24–34 可放在路径走廊外（净空 ≥ 44px）作为视觉与走位限制，但不能覆盖建塔点或压到路径；随机散布时避开路径走廊与所有建塔点。
- 敌人沿固定路径移动速度：可沿用现有各类型速度（约 60–160px/s），快速怪转弯不必减速但要结转剩余距离；波次生成时按路线分配（双路线 50/50 或按波次预设 70/30 主攻）。

## 七、常见设计陷阱

1. **迷宫堵路不校验**：玩家用塔封死出口导致怪物无路可走/原地卡死；必须试放 + BFS 拒绝。
2. **只检查出生点、不检查场上存活敌人**：塔插在敌人身后把区域封死，当前敌人无路可走。
3. **均匀代价空地不产生绕路**：没有边界墙与固定障碍的“迷宫”不会让敌人绕远；需要墙/障碍/不可建带。
4. **波次中途建塔导致瞬移或卡墙**：塔占用了敌人所在格；限定波间建造或做局部重算 + 位移推出。
5. **快速敌人到点不结转距离**：在拐角停顿/过冲/绕圈；到达半径 > speed×dt 并结转剩余距离。
6. **用“最近”索敌而不是“最前”**：漏掉快走到出口的残血怪；塔防默认 First = 路径进度最大。
7. **建塔点覆盖不足/漏掉交汇点**：关键位置没塔位被差评；每个交汇点必须有位、每段路都应有覆盖。
8. **建塔点过多或全图可建**：数值失控、玩家一眼看出最优解；固定点 10–16 个更易控制。
9. **障碍物压住路径或塔位**：沿路敌人被圆形障碍推出导致抖动/走偏；障碍与走廊保持净空。
10. **流场不按半径膨胀**：大体型怪穿墙/卡缝；障碍需按单位半径外扩，或按单位半径分档。
11. **路点半径过小**：高速敌人绕点打转（路点半径 ≤ speed×dt）。
12. **分离与寻路打架**：强分离把沿路队列推离走廊；走廊内降低分离权重、由路径方向主导。
13. **出生点周围无空格**：出生即被障碍/塔挤住；出生点周围留 3+ 空格并避开障碍。
14. **双路线难度失衡**：只给一条路配塔位或一条路过短；两条路都要有独立塔位与相近长度，汇合段作为共同防守区。
15. **迷宫图未做“无解”提示**：玩家放了塔却不知道为何被拒绝；需在预览上显示原因（会挡住出怪路径）。

## 八、对《余烬裂隙》的落地建议

### A. 路线数据模型（`towerPath` 扩展）

- 规则字段（延续第 04 轮）：`towerPath: 'direct' | 'lane' | 'snake' | 'maze'`（默认 `'direct'` 兼容现有守核模式）。
  - `'direct'`：保持现状（敌人直线冲核心，现有塔自动环绕）。
  - `'lane'`：单路线，路径点（来自第 04 轮）：`(86,400) → (300,400) → (300,610) → (610,610) → (610,420) → (720,400)`。
  - `'snake'`：蛇形单路线：`(86,180) → (880,180) → (880,560) → (300,560) → (300,360) → (640,360) → (720,400)`。
  - `'maze'`（可选，二期）：27×12 网格（cell 48px，起点 `FIELD.left=72, FIELD.top=124`），固定边界墙与若干不可建格，玩家在可建格上造塔改变路径（A* + 堵路校验）。
- 路径数据结构：`interface PathLane { id: string; points: Array<{x, y}>; totalLength: number; }`，初始化时预计算每段长度与累计长度；敌人新增 `laneId?: string; laneIndex?: number; laneProgress?: number`（累计走过的路径长度，用于 First 索敌与进度显示）。
- 敌人移动（固定路线）：`updateEnemy` 中当 `laneId` 存在时沿路径点推进：
  - 每帧移动量 `step = speed × dt`，计算到当前路径点剩余距离；若 `step >= remaining` 且不是最后一个点 → 位置设在路径点、`step -= remaining`、`laneIndex++` 继续推进（循环直到步长耗尽或用矢量朝向下一段，确保不超调不卡角）；到达终点（核心）后进入攻击/自爆逻辑。
  - 到达半径不单设阈值，而是用上述“逐步消耗步长”方式自然避免绕圈（或额外设 `max(10, speed*dt)` 作为最小判定）。
  - 路径线用 `Graphics` 画在 `modeLayer` 底部（半透明虚线/石板路风格），波次预告与建塔预览都以此为准。
- 索敌：塔的默认索敌优先级新增 `'first'`（路径进度最大，`laneProgress` 最大者最优先；direct 模式下退化为“最靠近核心”），也是所有新塔默认；保留 `'strongest'|'nearest'|'mostHp'` 可选。
- 出生点：`lane`/`snake` 模式在路径起点 `points[0]` 生成传送门（可带 ±20px 随机偏移但必须落在路径起点附近），不再使用 `pickSpawnPosition()`；`pickSpawnPosition` 仅用于 direct 模式。

### B. 建塔点（`towerSpots`）

- 新规则字段：`towerBuildEnabled`（bool，默认 lane/snake/maze 为 true、direct 为 false）、`towerPathHalfWidth`（默认 36，范围 24–60）、`towerSpotCount`（默认 12，范围 6–20）、`towerSpotCoverageMin`（默认 200，单位 px，范围 120–360）。
- 生成：为 `lane`/`snake` 预置手工坐标（避免随机性影响平衡与测试），同时提供 `sampleTowerSpots(lane, count, rules)` 自动采样工具函数（沿路径法线偏移法）并在测试中校验：
  - 例：`lane` 手工点（逻辑坐标，可按最终场地微调）：`[(236,336),(236,470),(236,566),(360,540),(490,566),(660,548),(660,500),(430,440),(360,412),(520,392),(610,352),(680,470)]`；
  - `snake` 手工点：`[(240,240),(440,248),(660,248),(860,248),(812,380),(840,470),(760,500),(480,500),(380,470),(360,424),(520,424),(600,384)]`。
  - 以上坐标在实现阶段用校验脚本输出每个点与路径的交集长度、覆盖率和与障碍/核心/出生点的距离，不满足则调整；测试断言用“覆盖率 ≥ 85%”“每点 ≥ 200px”“点距 ≥ 70px”等性质而非死盯坐标。
- 建塔点视觉：底座圆环（约 30px 半径，可点击热区 ≥ 56px，触控 15mm 按第 16 轮）；可建时淡金色呼吸，已占用实心；被选中时高亮 + 射程预览圈。
- 玩家建塔与升级/出售/索敌沿用第 04 轮数值（基础箭塔 50g、速射 65g、重炮 90g、冰霜 75g；Lv2 ×1.55 伤害 +10% 射程；Lv3 ×2.3 伤害 +20% 射程；出售返还 70%）；`towerStartGold` 150–180；`towerClearBonus` 与 `towerEarlyCallBonus` 继续生效；direct 模式下仍保留旧的自动塔逻辑以兼容现有测试/示例。
- 障碍物：`spawnObstacles()` 在 lane/snake/maze 模式下改为：先按路径走廊（`halfWidth + 40`）与建塔点（半径 64）建避让区，再随机放置 3–6 个圆形障碍（半径 24–34）在剩余区域；或直接按地图预置。障碍只做视觉与走位限制，不生成在路径上。
- 世界渲染层级：路径线/建塔底座 < 障碍物/塔 < 敌人/飘字 < 预警圈 < 触控按钮/HUD。

### C. 碰撞与移动细节

- `resolveObstacleCollisions` 保持现状（圆推出 + FIELD 夹边）；lane/snake 模式下沿路敌人因走廊无障碍不会被推挤；未来 maze 模式敌人仍走路径中心，塔格视为不可通行，不做“塔实体推挤”。
- `separateEnemies` 保持空间哈希；在路径走廊内可给分离力乘 0.6（或仅在重叠 > 2px 时推开），避免队列被横向挤出走廊；飞行敌人照常穿透障碍但受分离。
- `pickSpawnPosition` 保持不变（direct 模式用）；为 lane/snake 新增 `getLaneSpawn(laneId)`。
- `getEnemyTarget()` 不变：lane/snake 敌人的最终目标仍是核心（路径终点即核心位置），到达后 `damageCore`/自爆；攻城类敌人（如果未来有）沿路径走到塔附近停下攻击塔。

### D. 迷宫模式（`maze`，可放二期但预留接口）

- 网格：cell 48px，`cols = 27`、`rows = 12`（覆盖 1296×576，底部余 16px 作为边）；行/列坐标 → 世界坐标中心 `x = FIELD.left + (col + 0.5) * 48`、`y = FIELD.top + (row + 0.5) * 48`。
- 固定不可建格：边界一圈（防贴边绕行）、路径起点/终点周围 2×2、若干固定“岩石”格（按地图预置，制造强制绕行）；可建格为其余格。
- 寻路：从核心格做 BFS/Dijkstra 得到距离场与方向场（27×12×4 邻格或 8 邻格无切角，约 324 格，重建 < 0.1ms）；塔放置/出售时重建；敌人每帧读当前格方向（或沿路径点走，由 BFS 前驱回溯得到整条路径，再用“到中心 + 结转剩余距离”移动）。
- 放置校验 `canPlaceMazeTower(col, row)`：格必须在可建集合且为空；临时置 blocked 后 BFS 从每个出生点出发（或从核心反向）确认到达核心，并且场上每个存活敌人所在格也能到达核心；不通过返回 `{ ok: false, reason: '会挡住出怪路径' }`；通过则提交、重建流场/路径。
- 敌人在波次中途的重算：只对受影响敌人按剩余路径重算，或把敌人推到最近可通行格；禁止塔放在有敌人的格上。
- 若工作量过大，可先只做 `lane`/`snake`，把 `maze` 作为后续扩展（规则字段与 `canPlaceMazeTower` 接口先留好）。

### E. 新增规则字段汇总（供第 22 轮并入）

- `towerPath: 'direct' | 'lane' | 'snake' | 'maze'`（默认 `'direct'`）。
- `towerBuildEnabled`（bool）、`towerPathHalfWidth`（24–60，默认 36）、`towerSpotCount`（6–20，默认 12）、`towerSpotCoverageMin`（120–360，默认 200）。
- `towerMazeCell`（默认 48）、`towerMazeCols`（27）、`towerMazeRows`（12）、`towerMazeRocks`（可选坐标数组）。
- 已有但继续使用的：`towerCount`（direct 自动塔）、`towerRadius`、`towerRange`、`towerKindMode`、`towerKindsEnabled`、`towerBuildCost`、`towerUpgradeCost`、`towerSellRefundPct`、`towerMaxLevel`、`towerStartGold`、`towerClearBonus`、`towerEarlyCallBonus`。
- `validateGameConfig` 约束：`towerPath` 枚举合法；`towerPathHalfWidth` 使走廊在 FIELD 内（路径点距边界 ≥ halfWidth + 16）；建塔点必须全部落在 FIELD 内且不与路径/核心/出生点/障碍重叠；非法值 `autoFixGameConfig` 回退默认或剔除无效建塔点。

### F. 自动化测试关注点

- 路径：`lane`/`snake` 折线总长度与累计长度计算正确；模拟固定 dt 下敌人走完全程用时 ≈ 总长 / 速度（容差 ±2%），在拐角处不超调、不绕圈；`laneProgress` 单调递增且到达终点时等于总长。
- 索敌：`first` 优先级选 `laneProgress` 最大者；塔在射程内有两只敌人时必选最靠前者；direct 模式下退化为最靠近核心。
- 建塔点：`lane`/`snake` 的手工点数量、点距 ≥ 70、均在 FIELD 内、不与路径走廊/核心/出生点重叠；每点射程与路径交集 ≥ `towerSpotCoverageMin`；合计覆盖率 ≥ 85%；每个交汇/拐点 1.25× 射程内有塔位（用测试断言性质）。
- 出生：lane 模式首个敌人从路径起点出现；direct 模式仍使用随机 `pickSpawnPosition` 且避开障碍（现有行为不变）。
- 障碍：lane/snake 模式下所有障碍与路径中心线距离 ≥ `halfWidth + 40` 且不在建塔点 64px 内；沿路敌人经过时 `resolveObstacleCollisions` 不产生位移突变。
- 碰撞/分离：走廊内两敌重叠时被推开但不被推离路径 > 2×halfWidth；飞行敌人不受障碍影响（现有测试保持）。
- 迷宫（若实现）：26 个边界格与岩石格不可建；用塔围死出口的放置被拒绝且 `reason='会挡住出怪路径'`；正常放置后 BFS 仍可达；场上敌人在被围住的一侧时放置被拒绝；流场任意可通行格沿方向场 100% 到达核心；重建耗时 < 1 ms。
- 规则与兼容：`towerPath` 缺省为 `'direct'`，旧配置（无新字段）加载后 `validateGameConfig` / `autoFixGameConfig` 通过且守核模式行为与旧版一致；`towerSpotCount` 越界被夹紧或修复。
- 回归：现有 45 项测试、`npx tsc --noEmit`、`npm run build`、`node scripts/check-css.mjs` 全部通过。
