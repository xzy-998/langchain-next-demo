# 第 19 轮：单机网页与独立游戏案例专题（热门同类作品 / 失败案例 / 留存与上手）

- 调研时间：2026-12-26 18:02（调研阶段第 19 轮）
- 对应范围：模板选择页与模板示例的上手体验、首次进入的 60 秒与 5 分钟、失败反馈、长期目标与回流钩子、网页发布时的加载与包体、低代码工坊的创作上手
- 检索关键词：`indie roguelike success case study Vampire Survivors Brotato Balatro retention onboarding lessons`、`web browser game html5 indie success Poki CrazyGames itch.io retention design lessons`、`indie game failure postmortem lessons overscope marketing wishlist launch`、`game onboarding tutorial first-time user experience retention D1 D7 metrics design analysis`

## 一、来源清单

- [Vampire Survivors: Reports & Industry Analysis — Game Industry Library](https://gameindustrylibrary.com/games/vampire-survivors?page=2)
- [肉鸽游戏退潮，幸存者-like 成为新的金矿？— GameRes](https://www.gameres.com/forum/t/901417)
- [肉鸽割草游戏的怪物设计本质：注意力分配 — GameRes](https://www.gameres.com/901201971.html)
- [“搏一搏”成独立游戏“新财富密码”！— GameLook](http://www.gamelook.com.cn/2026/05/593269/)
- [indie vs aaa 交叉分析（含 Balatro/VS 团队与预算粗估）— game-design-research](https://github.com/xxMARU/game-design-research/blob/e09ff88bd588733337bcdcc15d6a28c1da117d66/05-cross-analysis/indie-vs-aaa.md)
- [《杀戮尖塔 2》上线 1 周流水 1.4 亿+ / 50 万在线 — 17173](https://news.17173.com/content/03102026/144403942.shtml)
- [HTML5 Game Opportunity Report（Poki/CrazyGames/Yandex 指标、Stickman Hook 案例、留存基准）— GitHub](https://github.com/pocketagent98-ai/html5-game-opportunity-report)
- [Pesky Moles case study（Oblocze）— Techreviewer](https://techreviewer.co/companies/oblocze/pesky-moles)
- [No Storefront, No Gatekeepers: How the Web Rewrote the Odds for Small Studios — PlayFox](https://playfox.org/news/indie-dev-rise/)
- [Get Your First 1,000 Browser Game Players — Bounty Board](https://www.bountyboard.gg/blog/how-to-get-your-first-1000-browser-game-players)
- [Where now for Mass Effect? Plus… the rise of Poki — Game Industry Library](https://gameindustrylibrary.com/documents/where-now-for-mass-effect-plus-ken-kutaragis-console-fears-and-the-rise-of-poki)
- [Developer of Danchi Days reveals sales reached just a third of expectations — AUTOMATON WEST](https://automaton-media.com/en/game-development/developer-of-poignant-post-cozy-game-danchi-days-reveals-sales-reached-just-a-third-of-expectations-offers-candid-analysis-on-missteps-in-wishlist-conversion-and-marketing/)
- [Bramble Royale / Slothwerks：4 年开发、621 首周销量、35 峰值同接 — AUTOMATON](https://automaton-media.com/articles/newsjp/bramble-royale-slothwerks-20250409-334577/)
- [「開発期間7年・初週売上300本未満」— AUTOMATON](https://automaton-media.com/articles/newsjp/20260414-437278/)
- [“讲故事的游戏太难卖”：4 人 3 年不到 1000 份 — GameLook](http://www.gamelook.com.cn/2026/12/607603/)
- [How Sub-$200K Games Win Discovery and the Steam Algorithm — Naavik](https://naavik.co/podcast/how-sub-200k-games-win-discovery-and-the-steam-algorithm/)
- [血泪航线 Post Mortem — Steam 新闻](https://store.steampowered.com/news/app/2094580/view/516334711921967215)
- [2800 愿望单只卖 77 份 — 小米游戏中心](https://game.xiaomi.com/viewpoint/1393220466_1781776321175_100)
- [Onboarding and FTUE — Tutorials That Keep Players — gamestack GUIDE.md](https://github.com/rondorkerin/gamestack/blob/main/plugins/gamestack/skills/onboarding-and-teaching/GUIDE.md)
- [Onboarding and FTUE — LihFolk Vault V2](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/05%20UI%20and%20UX/Onboarding%20and%20FTUE%20-%20Tutorials%20That%20Keep%20Players.md)
- [What Your Day-30 Drop-Off Is Actually Telling You About Your Game's First Hour — vgm.co](https://vgm.co/blog/what-your-day-30-drop-off-is-actually-telling-you-about-your-game-s-first-hour)
- [How can I improve retention at every stage of the player lifecycle? — Unity Support](https://support.unity.com/hc/en-us/articles/29207701438868-How-can-I-improve-retention-at-every-stage-of-the-player-lifecycle)
- [混合休闲爆款打造：警惕“蔬菜汤”陷阱与核心玩法的护城河 — 17173](https://news.17173.com/content/02012026/231610891.shtml)
- [游戏新手流失怎么改善？围绕教学、难度与奖励设计运营策略 — ThinkingAI](https://www.thinkingai.cn/blog/bc790c9936/)
- [Welcome Journey: Mobile gaming（行为触发触达）— OneSignal](https://documentation.onesignal.com/docs/en/welcome-journey-mobile-gaming)

## 二、热门同类作品案例

### 1. Vampire Survivors（幸存者类鼻祖）

- 销量约 1000 万+（Game Industry Library 汇总），Luca Galante 基本单人开发；移动端坚持买断、不转 F2P，DLC 定位为内容而非数值。
- 设计要点（GameRes 注意力分配分析）：所有普通敌人只有“接触”一种攻击、**零远程敌人**，玩家注意力只分配给走位与经验拾取；固定节奏（每分钟密度递增，5/10/15/20/25 分钟特殊事件，30 分钟死神强制结束）——“可预期的难度让玩家愿意投入”。
- 市场结构：截至 2025 年 5 月，VS + Brotato + Deep Rock Galactic: Survivor 占幸存者类市场 **75%+**（寡头）；“爆款类型周期”分四阶段（原型 → 爆款 → 第二波小团队变体 → 工作室整合），**第二波是独立开发者机会最大的阶段**。
- 变体经验：Brotato 在**经济/玩法层**改动最大而胜出；20 Minutes Till Dawn 一度“把自动瞄准加回来”，说明额外机制难度会与类型极简吸引力相冲突。

### 2. Balatro（层叠留存系统的教科书）

- 销量 700 万+；核心是**易上手、高重玩性的核心循环**而非制作规模；发行策略靠传播与联动放大触达，不干预创作。
- 留存机制：商店重掷（$5 起，每次 +$1，可用优惠券降低）、存钱吃利息、可变比率奖励、近似命中（near-miss）心理、单局 vs 元进程分离；分析普遍指出它借鉴了赌场/博彩设计，并提醒“屏幕时长”思维的伦理边界。
- 社区粗估（非官方数据，仅供参考）：Balatro 1–2 人、<50 万美元预算、约 7500 万美元+收入；VS 2 人、<20 万美元、约 5000 万美元+。
- UGC/Mod 数据（GameDiscoverCo/Mod.io）：支持 UGC 的作品 2 年后并发 +75%、5 年后 +115%，每个 DLC 收入 +105%——长尾靠 mod 与更新。
- 系列延续：杀戮尖塔 2 上线一周流水 1.4 亿+、50 万在线（17173），说明牌组构筑赛道仍头部集中、头部作品拥有巨大势能。

### 3. 网页/浏览器案例

- 市场规模约 80 亿美元（2025–26）；2025 上半年新上线 HTML5 游戏 **15,000+**（同比约 2.7 倍）。
- Poki：月玩家 1 亿+、月游戏局数约 10 亿、2025 年 6.25 亿玩家；每天最多精选 1 款；公开强调 **session zero（第一局）** 多于长期留存；对克隆与重度工具生成作品直接拒绝。
- CrazyGames：月玩家 5000–6100 万，Tier-1 为主，不要求独占，两阶段上线（Basic Launch → 带 SDK/广告的 Full Launch）。
- itch.io：无审核、约 10 分钟上线，HTML5 打赏制；但约 80% 付费游戏月收入 $0–$50（长尾真实）。
- 收入现实：`局数 × 每局广告数 × eCPM ÷ 1000 × 分成`；中腰部门户作品约 $200–$2,000/月，头部 Poki 伙伴可达 €100 万/年；分成参考 Poki 50–100%、CrazyGames ~60%、GameDistribution 33%、GameMonetize 45%；玩家多搜品牌/门户词（“unblocked games”“cool math games”）而非“browser games”。

## 三、网页游戏留存基准与上手指南

- 留存/时长基准（HTML5 Opportunity Report 汇总）：
  - CrazyGames：平台平均 D1 ≈ **6.7%**，成功线 D1 10–15%；分品类 D1：动作 8.1%、文字 7.6%、解谜 6.2%、超休闲 6.0%、.io 5.7%；80%+ 玩家玩过 1 分钟、平均 10+ 分钟。
  - Poki：65%+ 转化为可玩、平均 5+ 分钟（模拟经营 10+）；测试门槛平均 3+ 分钟、25%+ 对局超过 3 分钟。
  - 分品类时长：解谜 21 分钟、文字 14、动作 13、超休闲 8.6、.io 9。
  - 典型会话：Poki 11–20 分钟、CrazyGames 约 30 分钟；每次会话玩 2–3 款；37% 一天玩多次。
  - 内容量参考：约 3 分钟一个循环、约 1 小时内容。
  - 移动端对照：D1 中位约 22%、D7 <4%、D30 0.7–0.8%，头部 1% 的 D1 达 64–68%。
- **加载时间/包体是第一杠杆**：Stickman Hook 从 40MB / 29.5 秒（转化 50%）优化到 6MB / 3.7 秒（转化 72%，+22% 对局量）；46% 的玩家曾因加载时间退出。Poki 要求首包 <8MB、无外部请求（不要 Google Fonts/CDN）、开着广告拦截也能玩；CrazyGames 首包 ≤50MB（移动首页 ≤20MB）、总量 ≤250MB、≤1500 文件；Yandex 未压缩 ≤100MB。
- 上手指南：
  - 跳过菜单，直接进入可玩状态；用画面/动效教学而不是文字墙；第一关要简单；“让最初的几分钟足够精彩”。
  - 缩略图是点击率第一因素（Poki 原话）：无文字、明亮、高对比；同时提供静态与动态版本。
  - 竖屏 + 移动优先；桌面与触控体验对等；低端机 60 FPS。
  - **原创性是硬门槛**：外观像克隆或目录重复品会被拒；某独立开发者复盘“游戏很有深度，但前两分钟让人以为是又一个普通合成塔防”，被拒、D1 仅 2%、约 100 名玩家——**浅的第一局会杀死深的游戏**。
  - 回流钩子：排行榜、个人最佳、每日种子、解锁元进程（Pesky Moles 报告 60%+ 回流玩家使用陷阱商店、单次 6+ 分钟）。
  - 技术卫生：不要启动画面/外链、广告拦截下可玩、`localStorage` 包 try/catch（无痕模式）、让平台控制广告节奏、Poki 不允许内购。
  - 第一局没打磨好之前不要买量：先上 itch.io 拿反馈，留存达标再冲 CrazyGames/Poki。

## 四、失败案例复盘（独立游戏）

- Danchi Days：55,000 愿望单，首周销量仅为预期的约 1/3；愿望单→购买转化仅 **2.2%**（预期 6–7%），早期粉丝来源 7.4%，而展会/广告来源远低；用“cozy”美术宣传但玩法没有 cozy 要素（种田、金钱、任务）→ 预期与体验错位。
- Bramble Royale（Slothwerks）：开发 4 年、仅 4,500 愿望单、首周 621 份、峰值同接 35 人；复盘归因于牌组构筑赛道 4 年间过度饱和、错过抢先体验/试玩版的窗口。
- Generation Exile：开发 7 年、35,000+ 愿望单、前 5 天不到 300 份（转化约 1%）；玩家对抢先体验的信任下滑。
- After the Wane：15,000+ 愿望单、10 场 Steam 活动、初期 100% 好评，仍不到 1,000 份——叙事/美术向游戏的愿望单更像“收藏夹”，奖项与媒体口碑不直接驱动算法流量。
- Mesoké：2,800 愿望单、首月 77 份（<3%）；美术驱动但玩法钩子不清晰；一篇坦诚的开发自述获得 150 万浏览后才带动销量。
- We. The Refugees 复盘：发行商带来的 2,000 愿望单多为低转化地区流量；展会展位的愿望单效果远不如线上营销； indie 必须从最早阶段就大声做市场。
- Naavik 两例：Fish Hunters 70K 愿望单、30K 销量，但带 bug 上线导致 20% 退款率，评价褒贬不一后 Steam 自然流量被杀；Final Sentence 预告片发布仅 7–10K 愿望单，实机玩法视频却自然爆到 300K。
- 正向信号：Jake Birkett 的 demo 把愿望单从 39K 拉到 72K（demo 健康度作为 go/no-go 信号）；Don't Scream Together 一个月 300K 愿望单但上线多人大规模问题导致“多半差评”，最终约 60 万份、评价褒贬不一。
- 共同教训：愿望单是虚荣指标（来源决定转化）；长开发周期会撞上赛道饱和；美术/氛围与玩法承诺错位；商店页说不清玩什么；首周评价与 bug 直接扼杀算法流量。

## 五、上手机制（FTUE）与留存方法

- 核心教学法：**每次只教一个新机制**；第一次接触时无后果（安全空间），第二次用（有代价但无替代解）检验掌握；绝不前置堆叠。工作记忆约同时容纳 3 个新事物。嵌入式教学有效，开局前的长篇灌输无效。
- 时间目标（gamestack 汇总）：
  - **第一次真正的乐趣**（玩家可控的核心玩法）在启动后 2–3 分钟内；此后每多 30 秒都会损失可测量的 D1（Candy Crush 5 秒内可操作）。
  - 遇到新机制后 **60 秒内**玩家应能自己找到核心动作，无需弹窗。
  - 教学到使用的间隔 <5 分钟，否则需要情境提示。
  - 前 5 分钟内必须有一次清晰的胜利与反馈（早于任何失败）。
  - 长期目标：第一局可见但够不着，20 分钟内可触及。
  - 锁与钥匙：教学期可见诱饵元素，15 分钟内解锁。
  - 强化：教过的机制在 30 分钟内必须被要求或奖励。
  - 安全空间检验：第一次遇到机制时能否不掉血/不丢进度？不能就要加缓冲。
- 指标：移动端 D1 28–33%、D7 8–13%、D30 ≈6%；无缝 FTUE 可让 D1 提升最多 50%（Segwise 2023）；隐性教学“无聊度”低 0.6/5，显性教学对中水平玩家学复杂机制“有用度”高 0.69/5 → **推荐混合**；上线前用 20 名录制被试做可玩性测试，上线第一天就开始埋点；D7/D1 比例目标约 50%，D1 差多为 FTUE/核心循环问题，D7 差多为内容单调；中文运营常用的 3-3-10-20 节奏（3 分钟基础操作、10 分钟沉浸、20 分钟完成一次完整核心循环）。
- 四拍结构（起承转合）：引入（无后果，如超级马里奥 1-1 填平的第一个坑、空洞骑士无害的地面凹坑）→ 测试（有代价、无替代路径，只靠目标机制通关，如传送门 1 号测试室）→ 组合（两个已掌握机制叠乘）→ 转折与收束（同一机制以意外方式再用一次，然后让玩家展示掌握并有明确的成功信号）。
- 展示而非讲述：一个不读任何文字的玩家也能通关；可互动感先于交互（尖刺=危险、闪光=可交互、光晕=重要）——“去掉全部文字，做 10 人首次观看研究，统计失败次数”；致命/不可逆机制先用 NPC 或环境演示；**后果优于警告**：失败后玩家 5 秒内能说出原因（Spelunky 的每次死亡都有单一清晰原因）；先锁后钥匙（旷野之息远处可见的海拉鲁城堡、空洞骑士够不着的平台）；即时投放（首次需要时才教）。
- 结构规则：每个关卡片段只加一个新东西（Celeste 每章一种新移动能力）；机制依赖图先拓扑排序再引入；每个可退出的教学步骤都是漏斗事件，先修最大流失点；回流玩家提供可查询的“玩过？”跳过标记，绝不让强制教学成为进入主内容的唯一路径。
- 中文运营诊断表：步骤完成率低且耗时长 = 提示/路径不清；跳过率高但正常完成 = 引导多余；通过前 3 关后不再回来 = 缺少下一目标；D1 会话极短 = 核心乐趣没有前置。护栏指标：跳过率、老玩家影响；一次只改一个变量并留对照组。
- 常见教学陷阱：伏击式引入（机制第一次出现就是致命的）、门被绕过（测试房有意外替代解法）、过早组合、虚假转折（把全新机制伪装成“收束”）、依赖文字、功能倾倒、前置灌水（10 分钟不可跳过的教学 ≈ 零机制留存）、盲目引入/死亡不明、假可互动感、看不到未来/无目标教学、冷开场失败（在任何胜利前先失败：账号墙、片头、服务条款、“乐趣前的苦役”）、不可跳过教学墙、教显而易见的、教后不强化、信息伏击、学习阶段就惩罚。

## 六、常见设计陷阱

1. **17 个模板 17 张皮**：每个模板承诺不同但前两分钟体验相同 → 玩家判定为“换皮”，与网页平台拒绝克隆同理（呼应第 18 轮）。
2. **“蔬菜汤”陷阱**：为了留存不断堆玩法功能而不打磨核心玩法护城河；每个模板的支柱机制必须够深（例如塔防的选位/升级/索敌要有真实取舍，而不是装饰性自动塔）。
3. **冷开场**：标题菜单 → 选模板 → 配置页 → 序章 → 第一波，超过 2–3 分钟才好玩；示例试玩应一键直达可玩状态。
4. **文字墙教学**：一段弹窗介绍 5 个系统；应按“一次一个、用到才教”。
5. **前置功能倾倒**：把全部规则、全部模板机制一次塞给新玩家；第一局只教支柱机制。
6. **死亡原因不明**：失败后玩家说不出为什么输；必须有 5 秒内可读的败因与快速重试。
7. **第一局太难/太长**：浅或挫败的第一局杀死深度游戏；第 1 波应为教学波（第 13 轮），第一奖励 <60 秒。
8. **没有跳过**：老玩家与回流玩家被迫重看教学/序章。
9. **只有第一局的爽，没有回流钩子**：缺 PB/本地榜/每日种子/图鉴解锁等长期目标。
10. **承诺与体验错位**：模板卡片/示例文案写得像 A，进去却是 B（Danchi Days 教训）。
11. **忽视加载与包体**：首包过大、外部字体/CDN、依赖网络；网页平台首包预算是硬指标。
12. **缩略图/卡片没有辨识度**：文字堆砌、灰暗、无动态预览 → 点击率低。
13. **闭门造车换虚荣指标**：只盯“愿望单/模板数量”而不看去重后的实际体验与留存；先打磨前 60 秒再谈推广。
14. **长周期追热点**：开发周期过长撞上赛道饱和（Bramble Royale）；小步快跑，持续做 demo/示例试玩。
15. **首周质量事故**：带 bug 上线招致差评后自然流量骤降；上线前脚本化验证与冒烟测试。

## 七、对《余烬裂隙》的落地建议

### A. 首次进入与模板上手（FTUE）

- **统一基础操作只教一次**：移动 / 普攻 / Q / E / 闪避 作为“基础篇”放在空白模板或首次进入任意示例时以 3 步隐性教学呈现（安全空间：第一波 2 只慢速怪，无失败风险，对应第 13 轮教学波）；之后各模板只教自己的支柱动词。
- **每个模板的第一分钟脚本（模板专属教学拍）**——每个模板只教一个新动词，且“无后果 → 测试 → 组合 → 转折”：
  - 塔防（核心守卫/塔防围城）：第 1 波单路线 4 只爬虫、2 个高亮建塔点；第 1 座基础箭塔免费或半价并引导“点空位 → 选塔 → 确认”；第 2 波教升级；第 3 波教索敌“最前”。
  - 搜打撤：安全屋内的首个搜刮读条（0.8 秒）→ 首次撤离点高亮倒计时 → 第 2 次教“死亡会掉落背包”。
  - 命运赌坊：免费筹码的第一次押注（明牌概率、小额上限）→ 教“收手/落袋” → 后续教老虎机连杀倍率。
  - 尖塔牌组：起手 5 张、3 点能量；第一回合只让出一张攻击牌（其余置灰或高亮可用牌）；第二回合教格挡与敌人意图。
  - 精英狂欢 / 诅咒试炼：第 1 只精英只带 1 条词缀并在地面预警；试炼第一次三选一有“跳过并回血”的明示。
- **一键开始示例**：模板卡片上提供「直接试玩示例」（跳过序章与配置，1–2 次点击进入 `playing` 状态）；示例序章可跳过（`intro` 已有字段，确保有“跳过”按钮且记录偏好）。
- **前 5 分钟必有一次胜利**：每个模板第 2–3 波之间固定给一次“小捷报”（首个专属恩赐/首次精英击杀/首个宝箱），并在 HUD 给出正反馈；第 1 个奖励（金币/装备/恩赐）出现在 60 秒内。
- **长期目标可见**：模板卡片与结算页展示“本模板可解锁/可挑战目标”（如塔防所有塔种 Lv3、试炼等级 III、牌组通关进阶 A5、赌坊单局 5000 筹码），第一局内可见但不可达（先锁后钥匙）。
- **失败 5 秒可读**：失败结算明确写出“第 N 波 · 被 X（词缀）击败 · 剩余血量 Y”，给出「立即重试」（保留已解锁的图鉴/记录）与「返回模板」；结算新增败因字段（引擎记录最后伤害来源与波次）。
- **回流钩子**（现有能力整合）：本地挑战榜、个人最佳（PB）、每日挑战种子与词缀、图鉴/成就；在模板卡片显示“我的最佳：…”；每日挑战按模板轮换（每天推荐一个模板的每日种子），保持新鲜感。

### B. 模板卡片与示例页（“货架”）

- 卡片内容：模板名 + `signature` 一句话（来自第 18 轮 `GameTemplate.signature`）+ 3 个亮点标签 + **动态缩略预览**（内嵌小 canvas 运行该模板示例的前 10 秒自动战斗/建塔片段，或预渲染的静态缩略图 + 动态 GIF/WebM；Poki 经验：缩略图是点击率第一因素，需无文字、明亮、高对比）。
- 模板按支柱分组展示（塔防 / 撤离 / 赌坊 / 牌组 / 割草 / 首领 / 生存 / 护送占点 / 波次 / 试炼 / 无限），避免 17 张样式完全相同的卡片造成“换皮”观感；每张卡片使用该模板专属主题色（`config.theme`）。
- 每组卡片下方一句“这一个模板独有的决策是……”，与游戏内首分钟实际体验一致（杜绝 Danchi Days 式承诺错位）。
- 示例数量：17 个模板各至少 1 个完整示例（第 18 轮 D 节），示例标题/描述强调其支柱动词；示例校验测试全部通过。

### C. 网页发布与加载性能（若发布到 Web/门户）

- 包体预算：在 CI 中记录 `dist` 体积（`npm run build` 后脚本输出 JS/CSS/资源大小），目标首屏 JS gzip ≤ 1.5–2MB、首包 ≤ 8MB（Poki 线）；Pixi 与引擎核心按需拆包，Electron 相关模块只在桌面端加载。
- 无外部请求：字体已使用系统字体栈（STKaiti 等），继续禁止 Google Fonts/CDN/遥测请求；页面在广告拦截开启时可玩；`localStorage` 访问需 try/catch（`prefs.ts` 的 `browserLocalStorage` 已做），无痕模式不崩。
- 离线可玩：PWA/Service Worker 可选；本地导出的独立 HTML 包保持无外部依赖。
- 缩略图/og 图片：为每个模板生成 1 张 1280×720 明亮无字缩略图（可在后续实现阶段用脚本截图），并在产物中提供静态版。

### D. 创作工坊（低代码用户）的上手

- 创作向导三步（对应第 18 轮的 WizardSpec）：选模板（看 `signature` 与示例）→ 填标题/主题/难度预设（balanced/relaxed/hardcore）→ 预览计划（显示将生成的规则摘要、波次数、专属机制、警告）→ 一键生成并进入试玩。
- 首次进入工坊给出一个 30 秒的“改一个数值看看变化”引导（例如把 `towerStartGold` 从 160 改成 220 → 试玩对比）；内置示例可直接“另存为我的作品”。
- 配置体检（现有 `validateGameConfig` / 一键修复）在工坊以“健康分 + 问题列表（带分组标签）”呈现；错误消息带字段中文名与修复按钮。

### E. 指标与验证（本地、离线、无遥测）

- 不上传任何数据；可选在本地 `metaProgress` 记录匿名对局统计（模板、首局时长、到达波次、重试次数）用于玩家自己查看“我的战绩”，同时作为冒烟测试数据源。
- 自动化冒烟（每模板示例）：
  - 从示例配置启动后，1 秒内进入 `playing`（无阻塞弹窗）；第 1 波在 45 秒内可清（教学波压力 ≤0.7）。
  - 首个奖励（金币/装备/恩赐/建塔提示）在 60 秒内出现。
  - 失败结算包含败因字段（波次 + 伤害来源）；重试后回到第 1 波且金币/生命重置。
  - 跳过序章后不重复出现。
  - 模板卡片/示例元数据包含 `signature` 与 `templateId`，且每个模板至少 1 个示例。
  - 包体预算断言：构建产物首包体积不超过设定阈值、构建产物中无 `http(s)://` 外部请求（`index.html` 与主 JS 扫描）。
- 体验验收清单（手动）：每个模板“不读文字 2 分钟内能否玩明白支柱动词”；“第一次死亡后 5 秒内能否说出死因”；“模板卡片是否一眼看出 17 个模板不是同一个游戏”。

## 八、给“17 模板特色化”总目标的启示（与第 18/20–24 轮的衔接）

- 用户的核心不满（“都是一个模板刻出来的”）与网页平台拒绝克隆、Danchi Days 承诺错位、浅第一局杀死深游戏是同一问题的不同侧面：**靠 signature verb + 专属内容 + 第一分钟体验 + 模板卡片货架**四件事共同解决。
- 反面提醒（“蔬菜汤”陷阱）：17 个模板每个都加 5 个浅功能，不如每个模板把 1 个支柱机制做深（例如塔防的选位/升级/索敌/经济闭环、牌组的能量/抽牌/意图/牌组精简、赌坊的押注/收手/爆牌、撤离的读条/背包/撤离点），其余差异化内容围绕支柱做深。
- 上线与推广顺序（若将来面向外部）：先把 1 个模板的前 60 秒打磨到极致并做可玩 demo/示例 → 再横向铺开 17 个模板 → 最后再谈推广；不要用“模板数量”当虚荣指标。
