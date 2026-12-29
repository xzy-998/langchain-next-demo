# 第 03 轮：搜打撤专题（搜刮读条 / 背包与安全箱 / 撤离点 / 阵亡掉落 / 经济闭环）

- 调研时间：2026-12-25 19:10（调研阶段第 3 轮）
- 对应模板：悬赏猎人（bounty「猎杀契约」）→ 搜打撤改造
- 调研规模：6 个方向并行联网调研，194 个去重来源，54 个代表案例，82 条落地建议
- 检索关键词：`Tarkov raid extraction timer secure container insurance mechanics`、`暗区突围 搜刮读条 安全箱 撤离点 保险 机制`、`Delta Force extraction mode loot containers payout design`、`Hunt Showdown bounty contract extraction design`、`extraction shooter genre core loop risk reward analysis`、`搜打撤 品类 核心玩法 经济 跑刀 破产保护`、`Tetris inventory extraction shooter backpack weight design`

## 一、来源清单

- [搜打撤（维基百科）](https://zh.wikipedia.org/wiki/%E6%90%9C%E6%89%93%E6%92%A4)
- [为什么全世界都在搜打撤？（17173）](https://news.17173.com/content/04222025/185707873.shtml)
- [2025年爆款频出的赛道，搜打撤还能卷出哪些新方向？（GameRes）](https://www.gameres.com/forum/t/914785)
- [长线运营是PVE搜打撤的困境吗？（机核）](https://www.gcores.com/articles/220418)
- [Tarkov Run Through, MIA, KIA: What Each Status Means（SenseOS）](https://senseos.gg/guides/escape-from-tarkov/raid-end-statuses/)
- [Tarkov Time Explained: Raid Clock, Day and Night（SenseOS）](https://senseos.gg/guides/escape-from-tarkov/raid-time-and-day-night/)
- [Tarkov Insurance in 1.1.0: Faster Returns, Off in Season（Antewise）](https://game.antewise.com/guides/eft-insurance-changes/)
- [How Extraction Works In ABI — Exits, Conditions & Timers（Arena Breakout: Infinite）](https://arenabreakout-infinite.com/guides/how-extraction-works/)
- [【版本解读II】地图优化及撤离点调整，S12赛季局内体验升级（小米游戏社区）](http://game.xiaomi.com/viewpoint/1382733055_1742734800131_16)
- [暗区突围撤离时间到了会怎么样（9game）](https://www.9game.cn/aqtw/10350189.html)
- [《三角洲行动》万字测评——FPS赛道的“明日之星”（17173）](https://news.17173.com/content/10012025/191509103.shtml)
- [撤离点机制与搜打撤流程 — 三角洲行动（NTGame）](https://ntgame.com/delta-force/extraction-guide/)
- [三角洲行动怎么快速撤离（9game）](https://www.9game.cn/sjzxd/12188955.html)
- [Bounty Hunt (Random Contract)（Hunt: Showdown Wiki）](https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt)
- [Hunt: Showdown Extraction Points and Locked Extracts（Antewise）](https://game.antewise.com/guides/hunt-extraction-guide/)
- [Cómo funciona la extracción en Dark and Darker: portales de escape, cuerdas y cómo salir con vida（Metabot）](https://metabot.gg/es_ES/darkanddarker/guides/how-extraction-and-escape-portals-work)
- [Ruins（Dark and Darker Wiki，部分数值来自检索摘要中的历史修订）](https://darkanddarker.wiki.spellsandguns.com/index.php?title=Ruins)
- [The Cycle: Frontier review（PC Gamer）](https://www.pcgamer.com/the-cycle-frontier-review/)
- [Evac（The Cycle: Frontier Wiki；抓取返回 403，数据来自检索摘要）](https://thecyclefrontier.wiki/wiki/Evac)
- [Arc Raiders' Design Director On Extraction Shooters（Kotaku）](https://kotaku.com/arc-raiders-embark-extraction-virgil-watkins-interview-2000639879)
- [70万人在线！GameLook对话《Arc Raiders》制作人（检索摘要，含“贫困循环”表述）](https://www.gamelook.com.cn/2025/12/585120/)
- [Arc Raiders dev says the game’s first Expedition created “a dark pattern” as players hoarded wealth（FRVR）](https://frvr.com/blog/arc-raiders-dev-says-the-games-first-expedition-created-a-dark-pattern-as-players-hoarded-wealth-but-this-system-will-change/)
- [Extraction Shooter Map Level Design Whitepaper（GitHub: momowangOUO）](https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper)
- [[烽火] 合理讨论下烽火模式的经济学（NGA，检索摘要）](https://ngabbs.com/read.php?tid=42734076)
- [【中金互联网】“搜打撤”定义射击游戏新玩法（微信公众号，检索摘要）](http://mp.weixin.qq.com/s?__biz=Mzg2MzYwMjIwMA==&mid=2247492357&idx=1&sn=14419fd5dc78e2516bb9b4626351ca6e)
- [高压生存与自嘲叙事：《三角洲行动》鼠鼠文化的起源、发展与文化逻辑（机核，检索摘要）](https://www.gcores.com/articles/215212)
- [ARC Raiders free loadouts could be changing, say devs（GameRant，检索摘要）](https://gamerant.com/arc-raiders-free-loadouts-changes-possibility/)
- [《三角洲行动》全阿萨拉最安全的地方（17173，检索摘要中的容器搜刮约 3 秒/10 秒数据）](https://news.17173.com/content/05312026/214534646.shtml)
- [Escape from Tarkov — Daily and Weekly Operational Tasks](https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/)
- [Every Extraction Type in Tarkov: Paid, Flare, Co-op, Code-Word, and More](https://escapefromtarkov.party/en/guides/extraction-types-explained/)
- [Insurance in Tarkov: When You Get Your Gear Back (and When You Never Will)](https://escapefromtarkov.party/en/guides/insurance-guide/)
- [Playing Your Scav: Free Loadouts, Cooldowns, and Co-op Extracts](https://escapefromtarkov.party/en/guides/scav-run-guide/)
- [How Quests Work in Tarkov: Tasks, Failing, Dailies (SenseOS)](https://senseos.gg/guides/escape-from-tarkov/how-quests-work/)
- [Tarkov Hideout Guide 2026 – Upgrade Priority & Costs (KappaGuide)](https://kappaguide.com/hideout)
- [Scav Cooldown Mastery: Maximize Free Loot Per Hour (KappaGuide)](https://kappaguide.com/blog/scav-cooldown-strategy)
- [生存撤离射击品类物品投放反拆对比浅析（GameRes）](https://www.gameres.com/907792.html)
- [射击游戏中的新起之秀：谈谈搜打撤的不删档（机核）](https://www.gcores.com/articles/213096)
- [Arena Breakout: Infinite Secure Case Guide — Season 7 (timesaver.gg)](https://timesaver.gg/blog/arena-breakout-infinite-secure-case-guide)
- [搜刮效率与战利品取舍 — 塔科夫百科](https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/)
- [Hunt: Showdown How to Make Money (2026) — Antewise](https://game.antewise.com/guides/hunt-showdown-how-to-make-money/)
- [Whats gonna happen if i touch 0 Koen?（暗区突围：无限 Steam 讨论）](https://steamcommunity.com/app/2073620/discussions/0/564793434686310360)
- [暗区突围「悬赏名单」势力活动（7723）](https://3g.7723.cn/strategy/464179.html)
- [Escape from Tarkov hideout build cost index（Tarkov Market；抓取 403，数值来自检索摘要）](https://tarkov-market.com/economy/hideout)
- [Game Modes — Hunt: Showdown Wiki（抓取 402，数值来自检索摘要）](https://huntshowdown.fandom.com/wiki/Game_Modes)
- [Insurance — Escape from Tarkov Wiki（数值来自检索摘要）](https://escapefromtarkov.fandom.com/wiki/Insurance)
- [联动大金保底拿！终结者2联动玩法全攻略（每周悬赏 8 个/5 次刷新，OPPO 游戏中心论坛）](https://forum.cdo.oppomobile.com/read.php?fid=20364&tid=14284624)
- [暗区突围-终结者2联动（4399 官方攻略帖）](https://a.4399.cn/mobile/forum-threadDetail.html?tid=54905142&game_id=207834)
- [暗区突围手游有破产金吗 暗区突围多少算破产（9game）](https://www.9game.cn/aqtw/11028573.html)
- [ARC Raiders Fixes The Biggest Problem With The Extraction Shooter Genre (ScreenRant)](https://screenrant.com/arc-raiders-extraction-shooters-progression-reset-problems/)
- [How to Get Free Loadout in ARC Raiders（GameRant；抓取 SSL 失败，来自检索摘要）](https://gamerant.com/arc-raiders-free-loadout-explained/)
- [三角洲行动战备值怎么提升 门槛达标与省钱搭配（9game）](https://www.9game.cn/sjzxd/12255365.html)
- [NGA：兄弟们，你们觉得绝密起多少战备和多少撤离才能做到盈利](https://ngabbs.com/read.php?tid=47436625)
- [Extraction Shooter — Tarkov, Hunt Showdown（cannaspiel.de，检索摘要）](https://www.cannaspiel.de/genre/extraction-shooter-spiele/)
- [三角洲行动：确定不删档，大量新内容？（17173，检索摘要）](https://news.17173.com/z/lzyd/content/11212024/105055320.shtml)
- [暗区突围：无限 11月4日更新公告：搜索体验持续优化（Steam；正文未抓到，细节来自检索摘要）](https://store.steampowered.com/news/app/2073620/view/806833468634826190)
- [《暗区突围无限》更新公告：出金节狂欢 搜索体验优化（9game，检索摘要）](https://a.9game.cn/aqtw/11496752.html)
- [玩家实测：机密文件搜索时间多长（小红书，检索摘要）](https://www.xiaohongshu.com/discovery/item/68bd784d000000001d016c18)
- [《暗区突围》保险箱指南：2026 复合型与标准型对比（Buffget，检索摘要）](https://buffget.com/zh-TW/news/arena-breakout-secure-case-guide-composite-vs-standard-2026)
- [Press 'F' to extend extract time by 30 sec — Tarkov Community（7 秒读条来源，检索摘要）](https://tarkov.community/posts/2354/press-f-to-extend-extract-time-by-30-sec)
- [ARC Raiders Wiki: Extraction Points（实抓）](https://arcraiders.wiki/w/index.php?title=Extraction_Points)
- [ARC Raiders Wiki: ARC Orbiter（实抓）](https://arcraiders.wiki/w/index.php?title=ARC_Orbiter)
- [Hunt Showdown 官方博客：Hunt Audio: Readability, Realism, and Consistency（实抓）](https://www.huntshowdown.com/news/hunt-audio-readability-realism-and-consistency)
- [18183：三角洲行动零号大坝八个撤离点分别在哪（实抓）](https://www.18183.com/zhxz/8961332.html)
- [17173：三角洲行动 S10 瓦尔基里核电站/AZ3 超临界超全攻略（实抓）](https://news.17173.com/content/11142026/222531678.shtml)
- [Game Informer: Arc Raiders Review（实抓）](https://gameinformer.com/review/arc-raiders/consequential-and-worthwhile-multiplayer)
- [GameRes：GDC 2025 成为自己的英雄——《三角洲行动》的战斗设计法则（实抓）](https://www.gameres.com/912131.html)
- [GameRes：《ARC Raiders》：一款更适合欧美宝宝的『搜打撤』？（实抓）](https://www.gameres.com/916069.html)
- [Jank: Hunt: Showdown is still showing other extraction shooters how it's done（实抓）](https://www.jank.cool/hunt-showdown-is-still-showing-other-extraction-shooters-how-its-done/)
- [TapTap：玩法提案『重构撤离排位生态，分层匹配』（实抓）](https://www.taptap.cn/moment/875091631957607416?group_id=861748)
- [Rock Paper Shotgun: How Hunt: Showdown creates hot, dripping tension（仅检索摘要，原页抓取失败）](https://www.rockpapershotgun.com/how-hunt-showdown-creates-hot-dripping-tension)
- [GamesRadar+: Arc Raiders lead responds to complaints about late spawns（仅检索摘要）](https://www.gamesradar.com/games/third-person-shooter/that-really-sucks-arc-raiders-lead-responds-to-complaints-about-late-spawns-says-late-joiners-are-important-and-profit-way-more-but-embark-knows-its-annoying-to-have-no-time-for-objectives/)
- [Steam 新闻：Delta Force — Behind AZ3: Designing a Nuclear Crisis for Operations（正文抓取失败，仅检索摘要）](https://store.steampowered.com/news/app/2507950/view/685257749622164416)
- [TheGamer: ARC Raiders How To Extract（仅检索摘要）](https://www.thegamer.com/arc-raiders-extract-raider-hatch-raider-hatch-key-extraction-tips-guide-how-to/)
- [Game Rant: ARC Raiders dev explains why spawning late is actually a good thing（仅检索摘要；另见 GamesRadar+ 采访）](https://gamerant.com/arc-raiders-late-spawning-explained/)
- [36氪：火的不是『搜打撤』，而是藤子的『搜打撤』（仅检索摘要，页面被安全检测拦截）](https://m.36kr.com/p/3442381207443078)
- [chief.games: Snap and Salvage — ARC Raiders: loop, economy, design（仅检索摘要，TLS 抓取失败）](https://www.chief.games/snap-and-salvage-arc-raiders/)
- [Steam 社区讨论：Why is the extraction timer so short?（Hunt: Showdown，仅检索摘要）](https://steamcommunity.com/app/594650/discussions/8/1636417554434660495/)
- [tarkov.community: Bi-line maps suck (Like Lighthouse)（仅检索摘要）](https://tarkov.community/posts/2821/bi-line-maps-suck-like-lighthouse)
- [tarkov.community: non-trivial ideas to get rid of campers and rats（仅检索摘要）](https://tarkov.community/posts/11028/replying-to-nikita-x-post-non-trivial-ideas-to-get-rid-of-campers-and-rats)
- [TheBigBois: Marathon: The Extraction Shooter That Gets It Right（仅检索摘要，用于无安全口袋对比）](https://thebigbois.com/action/marathon-the-extraction-shooter-that-gets-it-right/)
- [机核《三角洲行动「烽火地带」系统拆解》](https://www.gcores.com/articles/201446)
- [17173《无需跑刀攒钱，三角洲行动国际服战备贷款系统实装》](https://news.17173.com/content/09112026/170915387.shtml)
- [游戏寿司《「搜打撤」中隐藏的数值付费》](https://gamesushi.cn/article/27e3dd3b-c219-808c-9344-e26fe214e028?theme=next)
- [游戏寿司《不再赛马，直接包场：拆解腾讯「搜打撤」战略》](https://gamesushi.cn/article/32b3dd3b-c219-80f7-954d-fdad06d774db)
- [虎嗅《腾讯通过三款游戏布局搜打撤赛道》](https://m.huxiu.com/article/4844530.html)
- [3楼猫《赛博西西弗斯的自我修养，全面拆解搜打撤游戏设计》](https://game.3loumao.org/387545404)
- [3楼猫《射击游戏中的新起之秀：聊聊搜打撤游戏的交易行》](https://game.3loumao.org/890097755)
- [机核《从〈EFT〉拆解，「搜打撤」玩法的成瘾设计与底层逻辑》](https://www.gcores.com/articles/219292)
- [塔科夫百科《战局流程与节奏》（2026-12 版本基线）](https://gtx950l.github.io/tarkov-encyclopedia/entries/raid-flow/)
- [GitHub tarkovlike-mobilell（搜打撤白盒原型）](https://github.com/xiaoyu821/tarkovlike-mobilell)
- [17173《〈燕云十六声〉全新玩法「渡尘墟」攻略》](https://news.17173.com/content/07132026/131550743.shtml)
- [17173《〈三角洲行动〉新图彻底翻车？说白了就是全员坐牢》](https://news.17173.com/content/06122026/160259792.shtml)
- [17173《〈PUBG：黑域撤离〉试玩：一块还有救的「屎味巧克力」》](https://newgame.17173.com/game-demo-1037423.html)
- [17173《〈燕云十六声〉联动塔科夫，〈永劫无间〉表示照搬塔科夫不合适》](https://news.17173.com/content/07202026/100546920.shtml)
- [触乐《一场主播办的〈三角洲行动〉比赛，怎么就坐满了万人体育场？》](https://www.chuapp.com/article/291493.html)
- [虎嗅《主播陈泽举办〈三角洲行动〉民间赛事创 211 万观看纪录》](https://m.huxiu.com/article/4819286.html)
- [少数派《把「搜打撤」玩成模拟经营，我在〈逃离鸭科夫〉实现「财务自由」》](https://sspai.com/post/105227)
- [搜狐《暗区突围经济系统全规则拆解 新手入坑指南》](https://www.sohu.com/a/1042927394_122678797)
- [博客园《[T.18] 团队项目：Beta 阶段项目展示》（北航软工「杰后余生」）](https://www.cnblogs.com/outstanding-youth/p/20672484)
- [掘金《不用游戏引擎，用 Canvas 2D 做一个〈逃离鸭科夫〉风格的搜打撤游戏》](https://juejin.cn/post/7686283257302925338)
- [萌娘百科《三角洲行动/地图》（仅检索摘要，页面抓取正文为空）](https://zh.moegirl.org.cn/zh-hans/%e4%b8%89%e8%a7%92%e6%b4%b2%e8%a1%8c%e5%8a%a8/%e5%9c%b0%e5%9b%be)
- [BitTopup《暗区突围 加密保险箱 3/3 指南》（仅检索摘要，第三方攻略）](https://bittopup.com/zh/article/Arena-Breakout-Encrypted-Safes-33-Guide-Season-4-Route)
- [VGO《三角洲的「养蛊经济学」》（仅检索摘要，抓取返回 403）](https://www.vgover.com/news/232854)
- [游研社《一场民间娱乐赛，创造了三角洲最传奇的「百万撤离」》（仅检索摘要，抓取返回 468）](https://www.yystv.cn/p/14091)
- [NGA《[新瓜]〈三角洲行动〉策划爆改撤离点引起大规模炎上》（仅检索摘要，抓取返回 403）](https://ngabbs.com/read.php?forder_by=postdatedesc&page=6&tid=45277835&rand=55)
- [NGA《这搜打撤其实还可以，但这个开箱子还要读秒是哪个大聪明想出来的？》（仅检索摘要）](https://ngabbs.com/read.php?tid=47319493&rand=825)
- [网易号《〈三角洲行动〉国庆大翻车，一场拷问灵魂的信任危机》（仅检索摘要）](https://www.163.com/dy/article/KBHD7JS9051481US.html)
- [今日头条《三角洲鼠鼠文化完整解析，百万玩家宁愿苟着也绝不猛攻》（仅检索摘要）](https://m.toutiao.com/article/7657395305867936291/?upstream_biz=toutiao_pc&source=m_redirect&wid=1791030127699)
- [17173《〈全球使命3〉中秋峡谷实况：那一把「贪还是撤」，你赌赢了吗？》（仅检索摘要）](https://news.17173.com/content/09282026/090145846.shtml)
- [新浪《航天摸出 9 格大红…撤离倒计时三秒狂奔》（仅检索摘要）](https://www.sina.cn/news/detail/5240681983377921.html)
- [小红书《三角洲大坝生存现状：安全箱里算微积分》（仅检索摘要）](https://www.xiaohongshu.com/discovery/item/6a57501400000000060204e0)
- [游戏那点事《对话销量破1000万大关！对话搜打撤「鼻祖」团队总监》（仅检索摘要）](http://www.nadianshi.com/2025/11/399908)
- [游侠网《三角洲行动黑话介绍》（仅检索摘要）](https://gl.ali213.net/html/2026-6/1781437.html)
- [TapTap《关于 3×3 安全箱任务体系的优化建议》（仅检索摘要）](https://www.taptap.cn/moment/871419284742475142)
- [微信公众号《校企共创，游你定义：〈创新实践〉杭电-网易游戏雷火合作课程顺利结业》（仅检索摘要，页面需验证）](http://mp.weixin.qq.com/s?__biz=MzI4OTUyNjQwNg==&mid=2247541891&idx=1&sn=c470acf97de7970ec418aecdd5cd5652)
- [9game《萤火突击零氪完整攻略 资源规划 每日必做 实战》（仅检索摘要）](https://www.9game.cn/yinghuotuji/12129294.html)
- [ARC Raiders 官方博客：Refining Risk and Reward](https://arcraiders.com/news/risk-and-reward-blog)
- [塔科夫百科（gtx950l）：保险机制](https://gtx950l.github.io/tarkov-encyclopedia/entries/insurance/)
- [SenseOS：How Insurance Works in Tarkov (Prapor, Therapist, Jaeger)](https://senseos.gg/guides/escape-from-tarkov/how-insurance-works/)
- [GameRes：射击游戏之【搜打撤的不可能三角】](https://www.gameres.com/911675.html)
- [GameRes：搜打撤简单分析](https://www.gameres.com/913078.html)
- [17173：《三角洲行动》抢物资：“先摸后拿”机制解析](https://news.17173.com/content/03242026/150444665.shtml)
- [17173：不带枪进峡谷？《全球使命3》“暗区闪击战”规则一次讲清](https://news.17173.com/content/09152026/145821647.shtml)
- [机核 GCORES：《三角洲行动》如何通过5秒搜+2秒鉴定制造“爽感”](https://www.gcores.com/articles/202922)
- [BWIKI：安全箱 - 《逃离塔科夫》官方 Wiki 镜像](https://wiki.biligame.com/eft/安全箱)
- [ALIS ProjectInventory：design_vision.md（Tetris 背包设计规范）](https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectInventory/docs/design_vision.md)
- [Timesaver：Delta Force Safe Box Guide（3×3 升级与赛季规则）](https://timesaver.gg/blog/delta-force-safe-box-guide-upgrade-3x3)
- [Antewise：Is Insurance Worth It in Delta Force? A Framework](https://game.antewise.com/guides/df-insurance-worth-it/)
- [Timesaver：Arena Breakout Infinite Insurance Explained（PC 版无付费保险）](https://timesaver.gg/blog/arena-breakout-infinite-insurance)
- [ARC Raiders Wiki：Containers（容器三档与动态掉落池）](https://arcraiders.wiki/wiki/Containers)
- [PCN Mobile：ARC Raiders PvP Ambush Guide（搜刮噪音与暴露）](https://pcnmobile.com/how-to-avoid-and-survive-pvp-ambushes-in-arc-raiders/)
- [GitHub：Quick-search-SPT-mod（原版搜索加速 3×，含初始延迟/逐件揭示）](https://github.com/gadjed/Quick-search-SPT-mod)
- [GitHub：LootSearchSpeed（初始延迟与逐件揭示倍率模组）](https://github.com/moon11yy/LootSearchSpeed)
- [TapTap：暗区 s13 新版本（保险箱 45 秒 / 解码器 / 30 秒优先拾取）](https://www.taptap.cn/moment/681590037703295926)
- [17173：《三角洲行动》跑刀、猛攻、日常通用保姆级教程｜全背包分级选择攻略](https://news.17173.com/content/05222026/174933278.shtml)
- [9game：《暗区突围》安全箱介绍](https://www.9game.cn/aqtw/10330648.html)
- [知乎：搜打撤游戏的安全箱错在哪里（抓取 403，来自检索摘要）](https://zhuanlan.zhihu.com/p/1907525632713269465)
- [暗区突围官方公众号：版本解读丨地图优化&局内系统优化调整说明（抓取遇验证墙，来自检索摘要）](http://mp.weixin.qq.com/s?__biz=Mzg5MzY0NTYyNA==&mid=2247556120&idx=2&sn=b3479e42c657f9bcf88f4bf799b98737)
- [The Cycle: Frontier Wiki：Insurance（抓取 403，来自检索摘要）](https://thecyclefrontier.wiki/w/index.php?title=Insurance&diff=18250&oldid=15186)
- [9game：风暴奇侠保险有什么用](https://www.9game.cn/fbqx/6783579.html)
- [GameRant：ARC Raiders Increase Max Stash & Backpack Storage Space](https://gamerant.com/arc-raiders-increase-max-inventory-backpack-stash-space/)
- [DualShockers：ARC Raiders How to Get More Safe Pockets](https://www.dualshockers.com/arc-raiders-how-to-get-more-safe-pockets/)
- [GameRant：ARC Raiders Update Changes Secret Nerfs（掠夺速度）](https://gamerant.com/arc-raiders-update-changes-secret-nerfs/)
- [GamesRadar：Embark confirms ARC Raiders looting speed change](https://www.gamesradar.com/games/third-person-shooter/embark-confirms-arc-raiders-new-update-broke-looting-speed-and-made-it-a-lot-slower-the-team-is-aware-of-this-as-its-not-intended/)
- [17173：游戏中“负重系统”会让主角超重就走不动，那为什么不一开始就限制背包格子？](https://news.17173.com/content/06082026/173758694.shtml)
- [Antewise：Escape From Tarkov Weight: Why You Cannot Sprint](https://game.antewise.com/guides/eft-weight-guide/)
- [LagoFast：How Much Does Escape From Tarkov Weigh: A Comprehensive Guide](https://www.lagofast.com/en/blog/how-much-does-escape-from-tarkov-weigh/)
- [oddba：SPT 模组「三角洲风味 Haavk 搜刮增强」（按稀有度分级读条：0.3/0.5/0.7/1.0/1.8/3.5 秒）](https://sns.oddba.cn/195927.html)
- [NGA：这搜打撤其实还可以，但这个开箱子还要读秒是哪个大聪明想出来的？](https://ngabbs.com/read.php?tid=47319493)
- [机核 GCORES 电台：《失落星船：马拉松》居然真就是搜打撤（撤离读秒口径，来自检索摘要）](https://www.gcores.com/radios/198490)
- [GitHub：GTI-2D Issue #10 房间匹配与撤离系统（duration 10000ms）](https://github.com/wangazhang/GTI-2D/issues/10)
- [GitHub：2767912451-creator/sou-da-che（4 个撤离点 90 秒轮换、站圈 8 秒）](https://github.com/2767912451-creator/sou-da-che)
- [MineBBS：WarZExtraction 撤离机制插件（enter-delay 10 秒等参数）](https://www.minebbs.com/resources/folia-warzextraction.14580/)
- [GitHub：Claude-Code-Game-Studios extraction chipset（bag-value / know-the-stakes 等设计清单）](https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/genres/chipsets/extraction.md)
- [Heroic Labs：How Game Reward Tables Work（两段式权重与空箱权重）](https://heroiclabs.com/blog/how-game-reward-tables-work/)
- [GitHub：YUAN-1226/delta_（容器掉落平衡复盘）](https://github.com/YUAN-1226/delta_)
- [9game：《三角洲行动》长弓溪谷车站保险开启方法（约 30 秒破译）](https://www.9game.cn/sjzxd/11520377.html)
- [微信公众号：三角洲出货规律不是玄学，容器路线和撤离时间都有讲究（容器格数速查，来自检索摘要）](http://mp.weixin.qq.com/s?__biz=MzcwOTMyNjg4NQ==&mid=2247483929&idx=1&sn=14cc112956ae1278f29546edc73f87dc)
- [微信公众号：容器出货大盘点 看完省一半搜索时间（来自检索摘要）](http://mp.weixin.qq.com/s?__biz=MzYyNTc1MDgwNg==&mid=2247484465&idx=1&sn=a1652ddbb1cb629dba8d53fc87e0bf26)
- [Escape from Tarkov Fandom：Secure containers（抓取 402，来自检索摘要）](https://escapefromtarkov.fandom.com/wiki/Secure_containers)
- [Antewise：Delta Force Safe Box Sizes, Upgrades and Permanence](https://game.antewise.com/guides/df-safe-box-sizes-permanent-upgrade/)
- [163：为什么越来越多三角洲玩家无所谓 3×3 安全箱了](https://www.163.com/dy/article/LD9O69HC0526SIK9.html)
- [《燕雲十六聲》「渡塵墟」玩法攻略-玩法詳解、裝備推薦與速刷路線｜OSLink](https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html)
- [燕云十六声中文维基·止戈（渡尘墟安全匣/声望参考，抓取 403，来自检索摘要）](https://yy16s.huijiwiki.com/wiki/%E6%AD%A2%E6%88%88)
- [《头号禁区》——把“搜打撤”做轻量化，走出了差异化路线｜小米游戏中心](https://game.xiaomi.com/viewpoint/1674478871_1791532432553_100)
- [头号禁区新手速通指南｜9game](https://9game.cn/biji/1280249.html)
- [不想逃离的“鸭科夫”｜触乐](http://www.chuapp.com/mobile.php?id=290974&c=Article&a=index)
- [撤离射击品类玩法设计指南：从核心循环到长线运营｜品乐科技](https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html)
- [The teleporter event and bosses — Risk of Rain 2 systems｜Game Design Lab](https://teemo.dev/game-design/risk-of-rain-2/systems/the-teleporter-event/)
- [Onboarding and the first session: Co systems｜Game Design Lab](https://teemo.dev/game-design/coop-extraction/systems/onboarding-and-the-first-session/)
- [Dev Log: Why Every Run Ends With a Countdown｜Neon Burrow](https://neonburrow.com/blog/devlog-extraction-design)
- [How MISFITZ Reinvents Extraction for Mobile｜Antihero Studios](https://antiherostudios.com/blog/how-misfitz-reinvents-extraction)
- [Darktide Dev Blog: Expeditions Vision & Game Design｜Fatshark](https://www.fatshark.se/news/darktides-new-game-mode-expeditions)
- [Darktide: 'Beyond the Hive' free update, out now! Patch 1.11.0 & Expeditions｜Fatshark](https://playdarktide.com/news/beyond-the-hive-free-update-out-now-patch-1-11-0-expeditions-game-mode)
- [Warhammer 40,000: Darktide – Beyond the Hive Preview｜MonsterVine](https://monstervine.com/2026/03/warhammer-40k-darktide-beyond-the-hive-preview/)
- [How Extraction Works in Dark and Darker: Escape Portals, Ropes, and Getting Out Alive｜metabot.gg](https://metabot.gg/en/darkanddarker/guides/how-extraction-and-escape-portals-work)
- [ARC Raiders vs Tarkov vs Delta Force: Cost of Dying｜MNEURIX](https://mneurix.quest/news/extraction-shooter-chooser-arc-raiders-tarkov-delta-force-2026/)
- [新作TPS『ARC Raiders』は、“『Escape from Tarkov』が難しい”と感じるプレイヤーも遊べる脱出シューターだった｜AUTOMATON](https://automaton-media.com/articles/columnjp/arcraiders-20251030-364112/)
- [『Marathon』レビュー。…本能的進化欲｜AUTOMATON](https://automaton-media.com/articles/impressionjp/marathon-20260321-431075/)
- [《失落星船：马拉松》Fami 通评测：紧张感、成就感、优越感在此交融｜篝火](https://gouhuo.qq.com/content/detail/0_20260311144223_kmYw51Gtx)
- [How to Make an Extraction Shooter With AI: Loot, Risk and the Run Home｜binkbink.ai](http://www.binkbink.ai/blog/how-to-make-an-extraction-shooter-with-ai)
- [Evolving the Extraction Genre: A Brief Roadmap to Achieving Greater Adoption｜Galaxy Interactive](https://www.galaxy.com/insights/perspectives/a-brief-roadmap-to-achieving-greater-adoption)
- [Hades: Small Analysis｜Miguel Marinheiro](https://miguelmarinheiro.com/2024/11/24/hades-small-analysis/)
- [zomvox PR #193: Make extraction visible during combat and add ranks, streak rewards, weather and haptics｜GitHub](https://github.com/jayjonesvip/zomvox/pull/193)
- [The screen after a raid is a dark stage… PR #985｜GitHub](https://github.com/OllySalanson/escape-from-pallet-town-web/pull/985)
- [Warrior Extraction｜Steam](https://store.steampowered.com/app/4968180/Warrior_Extraction?l=schinese)
- [Marathon ignores extraction shooter 'rules' and is better for it｜PC Gamer（正文抓取被截断，细节来自检索摘要）](https://www.pcgamer.com/games/fps/marathon-ignores-extraction-shooter-rules-and-is-better-for-it/)
- [Exfils '10-second countdown' muted when final active｜Marathon Help Center（抓取 403，来自检索摘要）](https://help.marathonthegame.com/hc/en-us/community/posts/51186674120468-Exfils-10-second-countdown-muted-when-final-active)
- [Hot Drop: Pocket Extraction Shooter｜GitHub（抓取 404，来自检索摘要）](https://github.com/Dynamicgamervenki/Pocket-Extraction-Shooter)
- [What Is Escape from Tarkov? PMC, Scav and the Basics｜tarkovkit（抓取 429，来自检索摘要）](https://tarkovkit.com/en/guides/beginner/what-is-tarkov)
- [How Mistfall Hunter Blends Soulslike Combat with Extraction Mechanics｜80.lv](https://80.lv/articles/interview-how-mistfall-hunter-blends-soulslike-combat-with-dark-fantasy-rpg-extraction-mechanics)
- [Hellforged Interview｜RPGamer（抓取 403，来自检索摘要）](https://rpgamer.com/2026/07/hellforged-interview/)
- [ARC Raiders Review: The First Mainstream Extraction Shooter｜Mobalytics（来自检索摘要）](https://mobalytics.gg/gamebase/guides/arc-raiders-review)
- [Comment Vampire Survivors a donné naissance au genre du “survivor-like”｜Epic Games Store（抓取 403，来自检索摘要）](https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven)

## 二、核心结论摘要

- **搜打撤核心循环与代表作品**：「搜打撤」（extraction shooter）的核心是三步决策链：带装进入 → 搜刮/交战（PvPvE）→ 在全局时钟结束前读完撤离条并带走战利品；失败（阵亡或超时）丢失带入与拾取，通常只有安全箱、保险或特殊栏位能保底。它与大逃杀的根本区别是「局内资产可结转局外 + 失败会损失带入资产」的全局经济闭环。代表作品的单局时长从 Dark and Darker 的 10–15 分钟到 EFT 的 20–50 分钟不等，但统一用「剩余约 1/3 时计时器转红 + 撤离读条（10–30 秒）+ 撤离点被竞争」制造末段风险；契约/悬赏目标（Hunt 的 Boss→Banish→Bounty Token）本质上都是「公开广播的风险事件」，用来把『打』的收益与『撤』的风险耦合。对 pixi-arpg 的悬赏猎人改造，最可行的不是照搬 PvP，而是把现有 5 轮 × 45 秒连战重构成 1 场 180–240 秒的突袭：搜刮读条（0.8–2.5 秒）、8 格背包 + 2 格安全箱、2–3 个撤离点（3 秒读条，受击/离圈重置）、阵亡掉背包、悬赏凭证不可入安全箱、局外三档配装与保险/修理回收口，并留出跑刀与连败安全网避免「贫困循环」。数值上建议以「目标撤离率 45–55%、每局期望净收益 = 入场成本×1.15–1.30、读条与倒计时按单局时长等比缩放」为校准锚点。
- **悬赏契约、商人经济、阵亡掉落与经济闭环（pixi-arpg 搜打撤改造调研）**：本调研为 pixi-arpg「悬赏猎人 / 猎杀契约」的搜打撤改造提供设计映射。围绕「悬赏契约、商人经济、阵亡掉落、经济闭环」检索并核实了《逃离塔科夫》《Hunt: Showdown 1896》《暗区突围》（含 Infinite）、《三角洲行动》《ARC Raiders》等产品的任务/悬赏、保险/安全箱、撤离点、藏身处、赛季重置与破产保护机制：执行 4 轮以上中英关键词检索，并对 13 个关键页面用 WebFetch 核实；其中 Tarkov Market、Hunt Wiki、ABI Steam 公告等页面返回 403/402/SSL/无正文，相关数字在各条目中标注为「来自检索摘要」。核心结论：搜打撤的可持续性不靠把 bounty 调硬，而靠建立「风险定价」闭环——用可预期的小额保底（线索、击杀奖、契约进度）兜住下限，用「仅撤离兑现」的大额悬赏（token、信物、带出装备）制造张力，用分层保护（2×2=4 格或 3×3=9 格安全箱、按价值 18%–28% 的保险、20–25 分钟冷却的免费征召局）控制破产风险，再用藏身处/维修/交易税/收益上限持续回收货币，并以 4–6 个月赛季或自愿转生做软重置。对 pixi-arpg 的直接映射：现有 bountyContracts / bountyTargets / bountySeconds / bountyModifierCount / bountyModifierStrength / bountyModifierEnabled / bountyLootEnabled 构成「限时连杀→即时掉落」的闭环，应拆成「接契约→搜刮读条→击杀悬赏目标→携带信物→撤离兑现→阵亡/安全箱/保险结算→商人声望与工坊回收」；当前持久化只有 localStorage 的 MetaProgress（成就/图鉴）与单局金币，尚无仓库与持久货币，建议先把 MetaProgress 扩成持久经济状态（契约板、商人声望、余烬币、仓库/安全箱）。
- **撤离点设计与局内节奏（悬赏猎人 / 猎杀契约 → 搜打撤）**：本方向围绕「撤离点如何制造抉择、以及整局节奏如何被时间与信息推动」展开，检索并核实了塔科夫、三角洲行动（零号大坝 / AZ3）、猎杀：对决、ARC Raiders 的一手规则与开发者设计口径，另有中文地图设计白皮书作方法论对照。核心结论：撤离点不是几个出口，而是由「常驻 / 随机 / 条件 / 付费 / 合作 / 丢包 / 限重」等条件与代价构成的决策矩阵；真正的张力来自「撤离读条（可被打断、会被观察）+ 撤离点逐个关闭与广播倒计时 + 暴露换收益（放逐/契约信标）」三件事叠加，而不是把倒计时做成归零即死的惩罚。蹲守问题主要来自地图结构（单入口、强观察位、读条定身、无替代路线），治理思路是提高伏击成本而非禁止伏击。对 pixi-arpg 的单机 ARPG 语境，多人撤离射击的「玩家蹲守、合作撤离」需要转译为 AI 伏击者/追猎者、双契约信标或召唤物护送等单机等价物；现有 bountyContracts / bountyTargets / bountySeconds / bountyModifier* / bountyLootEnabled 可迁移为「战局时钟 + 契约信标 + 撤离点字段族 + 终局广播」。来源可信度：带「实抓」标注的为 WebFetch 原文核实；标「检索摘要」的为搜索摘要（原页抓取失败或未逐一抓取），已在对应条目注明。
- **中文语境下的搜打撤实践与玩家认知**：本方向调研了中文社区与媒体对「搜打撤」的拆解（NGA、机核、触乐、虎嗅、3楼猫、游戏寿司、少数派、17173、TapTap、小红书、B站等）。行业共识是：「搜打撤」已从三字扩展为「带→搜→打→撤」四环节闭环——局外「带」是下注与压力下限，局内搜刮→交战→撤离后结算，撤离成功才算收益。玩家认知与黑话体系成熟（鼠鼠/跑刀/猛攻/老六/摸金/大红/免保/白给/丢包撤/堵桥/卡战备），安全箱（裤裆）+ 保险 + 跑刀/Scav 模式 + 战备贷款构成「破产保护」组合拳；搜刮读条被理解为「定身 + 有声 + 可打断」的风险窗口；撤离点是最大痛点与炎上源（三角洲 5 人超载、全图对角撤离）；经济核心矛盾是「不删档—物价正常—搜刮体验好」不可能三角，健康线是时均收入略高于装备损耗。直播/短视频传播来自「风险收益绑定 + 撤离才结算」的悬念与高光（陈泽杯 S1 峰值 211 万、S2 峰值 277.1 万/1.5 亿人次），但搜刮段视觉焦点弥散、避战最优解是赛事化硬伤。课堂/演示方面，北航课程项目、掘金《雾林行动》、开源 tarkovlike 等已给出 0.5–1s 读条、5–6s 撤离、2 个撤离点、单局 5–12 分钟的最小闭环参数，可直接映射到 pixi-arpg bounty 模板的现有字段（bountyContracts/bountyTargets/bountySeconds/bountyModifier*/bountyLootEnabled、loot.bagCap=30、loot.itemDropChance 等）。本报告为纯调研，未改动代码；代码落点参考：apps\pixi-arpg\src\game\types.ts、modes.ts、presets.ts、schema.ts、editor\editor.ts、game.ts、html-export.ts。
- **搜刮读条、战利品容器、背包与安全箱（悬赏猎人 / 猎杀契约 搜打撤改造）**：本轮调研聚焦悬赏猎人/猎杀契约改造为「搜打撤」时的四个互相咬合的子系统：搜刮读条、战利品容器、Tetris 背包与安全箱（附保险）。一手/社区数据给出的可复用默认值：单次搜刮 4–8 秒（三角洲 5 秒搜寻 + 2 秒鉴定；全球使命3 箱体 2/4/6/8 秒；高价值容器拉长到 45 秒级属 PvP 特例）、逐件显形 0.3–3 秒随稀有度递增（EFT 每件约 1–2 秒 + 约 2 秒初始延迟）、容器格数即出货预告（3×3 才出大红）、背包 4×5–6×8 整格矩形 + R 旋转 + 仅 1×1 堆叠、安全箱按 2×2→2×3→3×3→3×4 阶梯且禁入武器/护甲/消耗品、保险按保费 18–28% + 未被打捞才返 + 返还延迟结算。落地要点是把读条与「威胁/暴露」绑定（声音、不能移动、被打断、可续读），把安全箱做成有成本的押注而非无脑保险柜，并让背包价值/阵亡损失实时可见，形成「贪一点还是现在走」的决策。
- **短局低代码与课堂/演示场景改编**：短局搜打撤的可行公式是「两幕结构（自由搜刮→限时撤离）+ 可打断读条 + 有限缓冲（安全箱/保险）+ 失败保底」。把 20–40 分钟的传统单局压到 60–180 秒时，紧张感应来自读条窗口、撤离倒计时与背包价值取舍，而不是地图长度。对 pixi-arpg 的「悬赏猎人 / 猎杀契约」，建议默认 120 秒单局：0–60 秒搜刮/猎杀（2 个普通箱、1 个精英箱、1 个悬赏密匣，2 名守箱精英），60 秒或开启 2 箱后开放 2 个撤离点并进入 35–40 秒撤离窗口；6 格背包 + 2 格安全箱，4 秒撤离读条（离开按 50%/秒回落），阵亡掉落未入箱物品并由保险赔付 50%，前 2 局免费保险 + 首次阵亡保留 1 件。结算接入本地赏金账户与扩容/保险/祝福消费，形成 3–5 局一次的轻量经济闭环。

## 三、核心循环与代表作品

### Escape from Tarkov（逃离塔科夫）

2016 年开测的硬核写实 FPS 搜打撤，品类奠基作：20–50 分钟一局，撤离失败丢失全部带入与拾取（安全箱除外）。（https://senseos.gg/guides/escape-from-tarkov/raid-end-statuses/）

- 对局 20–50 分钟：Factory 20 / Customs 35 / Interchange、Lighthouse、Reserve、Streets 40 / Shoreline 45 / Icebreaker、Terminal 50；剩余 10 分钟计时转红
- 撤离需在撤离点完成读条；超时未撤算 MIA（与阵亡同罚）；KIA 丢失安全箱与特殊栏位外全部装备
- 安全箱：Alpha 2×2（4 格）→ Beta 3×2（6）→ Epsilon 4×2（8）→ Gamma 3×3（9）→ Kappa 3×4（12）；不能放武器、护甲、背包等
- 保险：Jaeger 1–2h / Therapist 6–10h / Prapor 12–20h 返还，仅当无人带出；Labs 等地图不可保；MIA 不返还
- Run Through：在局 <10 分钟或 XP<600 撤离，保留物品但全部失去战局内获得（FiR）标记
- 战局内时间 7 倍速；玩家 Scav 多数地图不早于开局 17 分钟入场
- 备注：tarkov.dev 3700 万场快照：存活 46.3%、阵亡 45.1%、Run Through 2.6%、MIA 0.2%。启示：三层保底（安全箱/保险/特殊栏位）＋明确的结算解释；「最短在局时长」罚则容易误伤新手，需在 UI 明示。

### 暗区突围 / Arena Breakout: Infinite

腾讯魔方 2022 年起的硬核拟真搜打撤（移动端先发、PC 为 Infinite），国内首个大规模手游搜打撤。（https://arenabreakout-infinite.com/guides/how-extraction-works/）

- 对局 30/35/45 分钟：农场、电视台 30，山谷、前线要塞 35，北山 45；剩余不足 10 分钟倒计时转红
- S12 统一：常驻/时间/身份牌等撤离点均需在撤离区域内等待 10 秒，中途离开进度清零重计
- 条件撤离 37 个：时间窗（开局 5–25 分钟，部分仅最后 10 分钟）、无背包、无金条箱、拉闸/开关、交身份牌、呼叫载具、击杀首领等
- 付费撤离 30,000 / 15,000 柯恩币，激活后独立倒计时
- 死亡或超时（迷失）丢失带入＋拾取全部；保留安全箱、钥匙链、近战武器；伪装潜入失败零损耗（检索摘要）
- 备注：设计亮点：统一 10 秒读条便于教学；条件撤离把「撤」做成路线解谜；伪装潜入充当零成本进场（类似 Scav）。

### 三角洲行动 · 烽火地带 / Hazard Operations

腾讯天美 PvPvE 搜打撤，2025 年让品类主流化的推手（DAU 4 月 1200 万→10 月 3000 万；2026 年初报道月活超 3200 万、日活超 1200 万）。（https://ntgame.com/delta-force/extraction-guide/）

- 对局约 25–30 分钟（零号大坝普通 30、机密约 25，中文攻略检索摘要），剩余 10 分钟预警
- 常规撤离站圈 10 秒；拉闸后 3 分钟倒计时并全图警报；付费撤离 10,000（普通）/40,000（机密）哈夫币，4 人缴满关闭
- 条件撤离：限重 <50kg / <30kg、丢包、开局约 8 分钟解锁、随机位置等
- 战备门槛：机密 112.5k / 187.5k，顶级 550k / 600k；潮汐监狱最高 78 万（17173 测评）
- 安全箱 1×2、2×2、2×3、3×3（顶级仅赛季任务）；Mandelbrick、武器配件等不可入安全箱
- 动态爆率（撤离/击杀/资源获取少则调高当局出货）＋平均 TTK 200ms→350ms，用战斗消耗抗通胀
- 备注：「战备门槛＋安全箱分级＋动态爆率」三件套是闭环核心；但 2026 年的「鼠鼠文化」与通胀争议说明只压爆率、不建回收渠道会把压力转嫁给玩家。

### Hunt: Showdown 1896 · Bounty Hunt

Crytek 的 PvPvE 赏金猎杀，最接近「悬赏契约」语义（兼具搜打撤与吃鸡特征）。（https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt）

- 45 分钟（1.9 前 60 分钟）；最后一个赏金 token 撤离后全场只剩 5 分钟；最多 12 人（1–3 人队，测试曾放宽至 15）
- 1–2 个 Boss＋可能的 Wild Target；3 条线索锁定 Boss 区域
- 击杀后 Banish 约 3 分钟并全图暴露；每个 Boss 产出 2 枚 Bounty Token，Wild Target 1 枚；同一猎人不能同时持同一 Boss 两枚
- 持 token 者在全图与暗视中被标出，同时获得约 5 秒/约 125–150 米暗视强化
- 3 个随机撤离点（wiki 摘要；攻略称各图数量不同）站圈 30 秒；全员离圈、队友倒地、敌人进圈都会取消/重置
- 2.9 版本起撤离点默认隐藏，靠线索、击杀、token 揭示；Bounty Clash 为 15 分钟单点变体
- 备注：把悬赏目标做成公开风险事件：击杀→读条→广播→携带→30 秒撤离，每一环都制造冲突。但单人/低配玩家很硬核，成品需匹配或低调模式兜底；时间压力与暴露是核心调味。

### Dark and Darker

Ironmace 的奇幻地牢 PvPvE 搜打撤＋大逃杀缩圈混合体，近战/法术向，单局最短的主流作品。（https://metabot.gg/es_ES/darkanddarker/guides/how-extraction-and-escape-portals-work）

- 每局 16 人（3 人队），10–15 分钟（Ruins 约 12:10、Inferno 约 11:10，wiki 历史修订摘要）
- Death Swarm 圆形收缩：Ruins 77%→70%→55%→45%→30%→15%→1%→0%，每阶段先展示后收缩
- 蓝门撤离（一次性单人）、红门继续下潜（更深楼层、更高风险与回报）、撤离绳可自选点撤离
- 撤离保留全部背包与 100% 经验；阵亡只留 50% 经验并丢失装备、工具与战利品
- High-Roller 入场 100 金币＋20 级角色；部分神殿 3 分钟刷新、祭坛可复活队友
- 备注：可借鉴「红门 vs 蓝门」的落袋/加注二元选择；固定 portal 点曾被批易被蹲守，后续改为静态撤离楼梯＋可用次数递减。10–15 分钟时长证明短局搜打撤成立，是 pixi-arpg 最接近的时长参照。

### The Cycle: Frontier

YAGER 的免费 PvPvE 搜打撤（2022 上线、2023 停服），是「风暴计时」设计的反面教材。（https://www.pcgamer.com/the-cycle-frontier-review/）

- 落地搜刮/战斗后在指定撤离点呼叫 Evac 飞船（Crescent Falls 3 个撤离点）
- 撤离序列：飞船飞行约 55 秒＋地面停留 15 秒＋起飞前警报 5 秒；飞船醒目且声响大，成为全场信标
- 风暴每局约 4–5 次；来前 10 分钟停刷怪并下雨，5 分钟/1 分钟两次警告；风暴约持续 4 分 40 秒，约每 10 秒随机落雷暴露位置
- 风暴期间无法呼叫撤离，只能躲进建筑等待；死亡丢失大部分战利品
- 后期 Cataclysm 事件反转规则：飞船只在风暴期间降落
- 备注：PC Gamer 评 55 分，批评风暴期不能撤离使游戏变成「在洞穴里干等」。教训：压力/惩罚机制应推动玩家移动与撤离，而不是静止等待。Evac 秒数来自 wiki 检索摘要（原页 403 抓取失败），PC Gamer 正文未给出这些数值。

### ARC Raiders

Embark Studios 2025 年付费买断的 PvPvE 搜打撤，主打可接近性、减少硬核惩罚。（https://kotaku.com/arc-raiders-embark-extraction-virgil-watkins-interview-2000639879）

- 永久免费配装（无附加条件）保证最低可玩质量
- 安全口袋可放任务物品，即使不撤离也能积累进度；部分任务/feats/trials 不要求撤离
- Scrappy 补给向连败玩家略微倾斜；晚进场玩家经济收益更高（官方说法，检索摘要）
- 官方遥测称撤离点蹲守「极低」；反蹲守：多撤离路线、更少撤离点、hatch key、信号弹、好奇无人机
- 长 TTK（满血满盾被先手仍有脱战窗口）；噪音陷阱、无人机等环境警觉设计；无趴下
- 备注：对新手/连败者的「经济安全网」是搜打撤留存关键；但首个 Expedition 的 500 万仓库门槛被设计师自己称为 dark pattern（逼玩家囤积），说明任何「存钱目标」都要防囤积。

### 《逃离塔科夫》：商人任务与每日/每周行动任务

11 名商人按忠诚等级发放剧情、支线与随机生成的行动任务（日常/周常），形成长线进度与声望/经济循环。（https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/）

- 支线按商人忠诚等级（LL）成组 2–4 个解锁，少数长链保留并提前展示关键奖励
- 日常 PMC 5 级解锁、周常 15 级解锁；失败或忽略仅过期，无额外惩罚
- 奖励：XP、卢布/欧元、随机物品、商人声望；日常 5–45 级约 3,782–10,532 XP、最高约 364,000 卢布、最多 5 件物品、+0.01 声望；46 级以上大幅提升
- 重掷需卢布（逐次涨价）并损失声望，按失败处理
- 目标类型：交物（需 Found-in-Raid）、击杀 Scav/PMC/首领、指定地点撤离等；做过的目标但未点击 Complete 仍会过期
- 1.1.0.0 后商人买价平均 +25%、卖价约 -20%、跳蚤市场手续费 3%→5%
- 备注：FIR 让带入装备不能交任务，保证局内搜刮有价值；任务完成但未点击 Complete 的日常/周常仍会过期，是一个明显的 UX 坑。

### 《逃离塔科夫》：安全箱、保险与 Scav 免费局

阵亡掉落的三层保护（安全箱 / 保险 / 免费低配局）+ 冷却，构成完整的风险缓冲。（https://escapefromtarkov.party/en/guides/insurance-guide/）

- 阵亡保留近战、指南针、臂章与安全箱内容；安全箱不能放武器、弹匣、手雷、背包、胸挂、头盔、夜视仪，1.0 起限制弹药；由安全箱带出的物品不具 Found-in-Raid
- 保险按物品价值计费（tarkov.dev 数据口径：Prapor 21%→18%、Therapist 28%→23%、Jaeger 45%→39%，随忠诚度下降）；仅返还未被拾取的装备；Prapor 24–36h、Therapist 12–24h；MIA 与 Lab 等地图不返还
- 消耗品、弹药、医疗、手雷不可投保；赛季角色无保险
- Scav 免费随机装备入场，基础冷却约 20–25 分钟；情报中心 L1/L2/L3 减 15%/25%/35%；Fence 声望可把冷却乘数压到 ×0.4；满配可 5–8 局/小时
- Scav 撤离 +0.01 声望，击杀非叛徒玩家 Scav -0.10（一次抵十次）
- 备注：保险的关键是「条件返还」而非保底：被拾取即永久损失；赛季角色禁用保险，是防通胀的强手段。部分保险费率与冷却数值来自检索摘要（数据站/社区口径），非官方公告。

### 《Hunt: Showdown 1896》：赏金悬赏结算

以 PvEvP 悬赏目标为核心的「撤离兑现型」经济，是悬赏契约最直接的参照。（https://game.antewise.com/guides/hunt-showdown-how-to-make-money/）

- 线索每个 50 赏金（死亡也结算）；击杀首领约 100（未撤离也算）；bounty token 只有撤离成功才兑现
- token 价值：单首领 150；双首领 125/100/75（按目标大小）；两人/三人队每首领 2 枚，单人每首领 1 枚
- 撤离奖励叠加 Random Contract +25/枚、Underdog（单人进三人局）+600/枚、剩余时间每分钟 +4 赏金
- Banish 约 2–3 分钟，期间全图暴露位置并回满血
- 撤离失败 XP 减半、未带出的 token 丢失；对局 45 分钟，最后一枚 token 被带出后缩到 5 分钟
- 风险兜底：免费猎人与廉价枪（Frontier 73C $41、Romero 77 $66）
- 备注：数值多来自社区 Wiki 与攻略（Game Modes 页抓取返回 402，来自检索摘要），不同版本有出入，适合作为比例参考而非精确基线。

### 《暗区突围》系列：每周悬赏、安全箱与破产备用金

不删档搜打撤的手游代表，围绕每周悬赏、安全箱分级与破产兜底控制留存与经济。（https://forum.cdo.oppomobile.com/read.php?fid=20364&tid=14284624）

- 每周悬赏：每周最多完成 8 个，5 次刷新；每次刷新重置未锁定任务进度（需先锁定）；每刷新 5 次必出最高难度；每周五 5:00 重置（官方联动攻略帖，检索摘要）
- 安全箱：1×2（2 格）免费/续期，2×2（4 格）约 500 点券/30 天，3×2（6 格）约 1,000 点券/30 天，3×3（9 格）靠赛季任务免费解锁（第三方攻略，检索摘要）
- 手机版加密保险箱需激活 45 秒；部分撤离点需消耗物品开启（行动区 10,000 / 封锁区 30,000 / 禁区 50,000 价值，可小队凑，媒体口径）
- 破产备用金/补助金：货币不足以支付战备配置时黑商在信用额度内垫付，后续收入按 10%–40% 分 4 档自动扣还（自媒体口径，官方原文未抓取到）
- 限时「稳赚模式」：撤离失败仍按身上物资价值的 70% 折算积分返还
- 备注：安全箱与备用金数值来自社区/媒体搜索摘要，具体以游戏内为准；网传「5 亿科恩币上限」仅见于自媒体，可信度低。

### 《三角洲行动》烽火地带：战备门槛、撤离点与不删档转生

以战斗消耗为主要回收口的搜打撤，代表「打」优先的取舍与门槛调节。（https://news.17173.com/content/10012025/191509103.shtml）

- 战备门槛（入场装备价值）：机密零号大坝约 112,500、机密航天约 187,500、绝密航天约 60 万、潮汐监狱 78 万 + 33 级；仅武器/头盔/护甲/胸挂/背包 5 类计入，弹药医疗不计
- 带入上限：常规 150 万 / 机密 300 万 / 绝密 600 万
- 撤离点三类：固定、随机绿烟、付费/拉闸；潮汐监狱另有丢包与直升机（最后 6 分钟）
- 抗通胀：典藏室把收益变为不可流转固定资产；护甲维修与更高带入成本；清图后带不走；TTK 从 200ms 提到 350ms
- 安全箱：基础 1×2、进阶 2×2、高级 2×3、顶级 3×3；顶级只能通过赛季任务解锁（S5 共 77 个任务），高价值大件多占 3×3
- 不删档 + 自愿转生：旧货币折算专属点数（社区爆料，官方未完整披露）
- 备注：玩家测算：机密大坝约 58% 撤离率 + KD 2.0 约打平；绝密约 33% 撤离率 + KD 2.4 才盈利。门槛按系统估值计算导致「破损装备/虚高估值」套利，是 pixi-arpg 设计带入价值时需避开的坑。

### 《暗区突围：无限》（PC）：安全箱与赛季规则

PC 版不删档运营，安全箱采用 30 天租赁与赛季任务解锁并行的模式。（https://timesaver.gg/blog/arena-breakout-infinite-secure-case-guide）

- 安全箱 2×2=4 格 / 3×3=9 格（Titanium，顶级）；内容物阵亡或撤离失败仍保留
- 付费租金约 30 天：官方渠道 500/1,000 点券档，2024 年 PCGN 报道 2,600 点券≈$24.99/月（口径不一）
- 3×3 免费途径：赛季任务、周年/节日体验卡（限时）
- 红弹（最高穿透弹药）不可放入安全箱，阵亡即掉
- 无装备保险；替代回收：补给找回装置、队友标记带出、Secure Ops
- 赛季不完整删档：仓库、柯恩币、等级、点券保留，仅段位与赛季任务重置；赛季 7 有普通 T4 / 封锁 T5 带入上限
- 备注：与手游版均有「安全箱内不能放某些物品」的禁令，这是防止保护层绕过核心风险的关键阀门。

### 《ARC Raiders》：免费套装、Scrappy 与 Expedition 重置

更偏 PvE 的搜打撤，以免费套装与设施被动产出降低新手/破产门槛，并用自愿重置维持经济。（https://screenrant.com/arc-raiders-extraction-shooters-progression-reset-problems/）

- Free Loadout：随机武器+弹药、1–2 投掷物、2 医疗包、1 固定 Augment、1 轻盾；无成本无冷却；仓库满载时不能使用；背包小、无安全格
- Scrappy：按设施等级、对局时长、是否撤离持续产出资源，失败局也有产出
- Expedition：约每 8 周一次的自愿重置，需投入约 $800k+ 资源；重置等级、技能点、仓库、硬币、任务、蓝图、工坊，保留外观、地图、Codex、Trials 与永久技能点/仓库格
- 新手通过任务奖励扩展仓库；社区建议先造后买
- 备注：ARC 的「免费套装无冷却但有副作用（弱装备/无安全格）」与「自愿重置需高额投入」提供了两种不同的保护/回收思路；部分数值来自检索摘要（原文抓取 SSL 失败）。

### 《逃离塔科夫》撤离点矩阵（常驻/随机/信号弹/付费/钥匙与供电/暗语/合作/时刻表/中转）

用多种条件与代价把撤离拆成一张选择矩阵：不同身份（PMC/Scav）、出生点、局内随机决定可用出口，双按 O 查看本局列表，带问号即需现场验证。（https://escapefromtarkov.party/en/guides/extraction-types-explained/）

- 常驻点：进圈等待读条，无条件
- 随机点：以绿色信号弹/绿烟/灯光在场景中提示开放；带 ? 的点位不保证存在
- 信号弹撤离：需 RSP-30 绿色信号弹或 26×75mm 绿弹，信号区与撤离区分离，一发覆盖整队但不覆盖路人
- 付费 V-Ex：按人付费（旧 5,000₽ 已作废，攻略站列约 20,000₽/人，受 Scav 好感影响），4–5 座，单次发车，离圈即失败
- 钥匙/供电/多步：如海关 ZB-013 需拉闸+钥匙；储备站 D-2 拉闸有 4 分钟窗口并响警报；实验室污水管约 80s 放水
- 暗语与地图：只能本局拾取，不能带出，同一局使用
- 装备/无背包：红隼冰镐+伞绳+不穿护甲；或要求背包为空
- 合作撤离：必须 PMC 与玩家 Scav 同时站圈，两名 PMC 或两名 Scav 无效，PvE 好友无效
- 时刻表：储备站装甲列车在本局剩余 16–12 分钟抵达、停靠 7 分钟，鸣笛提示；中转点不会存入战利品
- Run Through 判定：战斗/搜刮不足 200 XP 且局内不足 7 分钟，翻牌为『跑穿』并可能取消战中取得标记
- 备注：一手攻略站整理（Patch 1.1.5.0，2026-09 复核），可信度高，具体价格随版本变化。对本项目的价值：可当『撤离点条件类型字典』；合作撤离在单机可删，中转/时刻表机制可转译为『定时刷新的移动撤离点』。

### 《三角洲行动》零号大坝 8 处撤离点（6 类）

单张地图公开、完整的撤离点配置表，每点对应不同条件、读条时间、名额、费用与风险。（https://www.18183.com/zhxz/8961332.html）

- 固定常驻 ×2：西区公路口 / 东区山体隧道；无费用无负重门槛，抵达后等 10 秒撤离，无人数上限；单向机制：西侧出生只能走东侧固定点，反之亦然，且被长期蹲守，建议物资 30 万以内使用
- 随机临时 ×2：水泥厂南侧、游客中心南侧；每局 50% 概率刷新，开局 10 分钟后点亮，单次仅开放 90 秒随后关闭，无费用无负重
- 付费撤离 ×1：主变电站南侧河滩；开局 10 分钟解锁，费用常规 1 万 / 机密 4 万 / 终夜 10 万哈夫币，名额常规 4 人 / 机密 3 人，缴钱后 30 秒撤离，不限负重，点位掩体多、架枪位少
- 拉闸电梯 ×1：行政西楼或主变电站拉闸 → 全图警报 + 3 分钟倒计时 → 电梯圈内等 60 秒撤离；常规可拉 2 次、机密 1 次，无负重限制，多人可同时撤
- 限重坝顶 ×1：东北大坝顶部；常规 ≤50kg、机密/终夜 ≤30kg（算全身负重），达标等 10 秒；完全开阔、狙击位多；终夜无此点
- 丢包隧道 ×1：军营北侧维修隧道；丢弃全部背包、仅保留胸挂与口袋小件，无负重上限，等 10 秒；室内狭窄、远距架枪难覆盖；终夜开局 10 分钟后解锁
- 设计要点：固定点蹲人风险最高、随机点仅作备选、付费点隐蔽安全、拉闸点限时多人、坝顶限重轻装、隧道舍弃背包止损
- 备注：中文攻略站整理，数值完整可对照，可信度中高（可能随版本微调）。最适合直接翻译成 ModeRules 字段的参考表。

### 《三角洲行动》AZ3 超临界：辐射扩散驱动撤离点变位

用会扩散的辐射源作为可读压力，把『撤离点在哪』变成随威胁源变化的动态决策；官方设计博客口径是反对『简单惩罚计时器』，改用可读、可管理的压力与奖励信号。（https://news.17173.com/content/11142026/222531678.shtml）

- 开局显示 2 个候选辐射源（乏燃料处理厂 / 海水处理区），1 分钟后锁定并提示，随后画出最大扩散范围圆
- 辐射从原点向外扩散，红区逐渐填满圆，站在红区迅速叠辐射并触发负面效果
- 反应堆特殊撤离点在东西两侧二选一，由辐射源位置决定在相反侧（源在乏燃料厂开东侧，源在海水处理区开西侧）
- 两处手动开关：核心反应堆控制室灭火器旁、员工食堂冷柜旁，任一处开启特殊撤离
- 付费撤离点（石棺后）在超临界模式改为丢包撤离，名额 1 人，开局 10 分钟开启
- 进入门槛：干员行动等级 30、战备价值 60 万哈夫币（入场门槛本身也是一种风险筛选）
- 备注：来自中文攻略站实抓；另检索到 Steam 官方设计博客（Behind AZ3）强调辐射阶段与盖革计数器同时作为奖励信号、建筑空间由外到内层层收窄压力，但该页正文抓取失败，相关判断来自检索摘要，落地前需复核。

### 《猎杀：对决》Bounty Hunt：放逐承诺 → 带牌撤离

整局被设计成三段张力：追踪线索（Hunt）→ Boss 与放逐（Showdown）→ 带赏金令牌逃向撤离点（Pursuit）；撤离点的出现与暴露由玩家行为触发，而非只由时钟驱动。（https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt）

- 基础时钟 45 分钟；当最后一枚赏金令牌被带离地图，时钟压缩到 5 分钟，归零时不在撤离点附近者死亡并失去携带物
- 每击杀一个 Boss 产出 2 枚令牌（野怪 Boss 只 1 枚）；放逐过程长『a little over 3min』（约 200 秒，第三方数值未证实），期间向全图暴露位置
- 放逐完成给发起队伍全额回血，且能拉开全图争夺窗口（人类可达、但必须跑起来）
- 持牌者位置对所有队伍在地图与暗视中显形；一人不能同时拿同一 Boss 的两枚令牌；倒地掉牌可被任何人捡走、每次易主全图播报
- 线索防蹲：两支队伍靠近未调查线索时线索变红并发声；已调查线索留下孔洞作为痕迹
- 撤离点位于地图边缘、随机 3 处；社区与攻略记录读条约 30 秒（历史上 20 秒，随版本浮动），敌入圈/队友倒地/全队离圈会打断或重算，倒地队友干扰读条（官网 wiki 本页未写计时细节，属社区口径）
- 备注：wiki 为主要依据；30 秒读条、打断条件与 200 秒放逐来自检索摘要与 Steam 社区讨论，属未完全核实口径，写配置时按区间处理（读条 20–30s、放逐 180–200s）。

### 《ARC Raiders》撤离点排程关闭 + 广播倒计时 + 舱门钥匙

30 分钟战局里，电梯/地铁站/通风井各自带关闭倒计时，越晚开放的点越热；另有需要钥匙、无倒计时且无警报的 Raider Hatch，以及倒地也能撤离的宽松设计。（https://arcraiders.wiki/w/index.php?title=Extraction_Points）

- 战局 30 分钟，撤离点展示倒计时显示何时关闭；越晚剩下的点越热（Game Informer：departure points slowly deactivate as the match's 30-minute timer runs out）
- 电梯流程：激活控制台 → 警报与闪灯（同时惊动 ARC 机器与其他玩家）→ 约 15 秒到达（全程约 30–45 秒）→ 舱内控制台约 5 秒读条（受击重置）→ 入舱后约 2 分钟自动发车，一人按键全员撤离
- Raider Hatch：无关闭倒计时、无警报，10–15 秒后关闭、一次只过一人；钥匙来自商人 9,000 金币/24 小时限购/等级 12，或工作台制作、任务奖励、拾取
- 倒地（DBNO）玩家仍可爬向控制台激活并成功撤离
- 在撤离点关闭前一刻激活终端可把撤离延续过时钟（检索摘要提到『overtime/overtime 技巧』，wiki 确认临关闸前激活可避免失效）
- 终局倒计时：顶部计时器即 ARC Orbiter 倒计时；10/5/2 分钟三声由远及近的爆炸声与 Shani 广播（『10 分钟，赶紧出去』『5 分钟，找路回家』『2 分钟，最后机会』）；5 分钟起播放紧张音乐
- 变体：夜战移除舱门、减少电梯数量，换取更高稀有度掉落
- 备注：wiki 与 Game Informer 实抓；15s/5s/2min/9,000 金币等细节来自 TheGamer/GameRant 检索摘要，未逐页抓取，视为攻略口径。晚加入 17–25 分钟的争议见 pitfalls。

### 《三角洲行动》GDC 2025 战斗设计：TTK、二次救援、3–5 倍主动回报与压力曲线

腾讯天美 J3 战斗主策划公开的系统设计复盘，涉及 TTK 从 200ms 提到 350ms、二次救援、护甲维修、风险回报比与地图节奏。（https://www.gameres.com/912131.html）

- TTK 经 7 个测试版本从约 200ms 调至约 350ms，目的是让大胆操作有容错，同时保留战术张力
- 二次救援 + 护甲维修机制，使推进更敢打
- 战斗回报定位为躲避/藏匿策略的 3–5 倍（靠集中资源投放与高价值战利品实现）
- 半随机刷新：每局按规则刷新半数出生点、高价值容器每局重随机、随机事件（如导弹炸开新区域）以避免单一固定套路
- 地图按谜题设计，每个区域有独特策略挑战；压力随进程递增，在成功撤离时释放为个人史诗
- 技能设计遵循 OODA 反制窗口：如威龙大招 2.5s 引爆、6m 半径、约 6m/s 跑速、约 5s 重占位；动力推进 15s 冷却，击杀可重置
- 备注：GDC 2025 演讲的中文整理稿，属一手演讲转述，数据可信度高。对本题的启示：节奏曲线、TTK 与撤离释放感要和数值体系一起设计，而不是只改撤离点。

### 搜打撤地图设计白皮书：撤离点、蹲守、节奏与验收清单

中文社区整理的方法论长文，覆盖撤离点类型、蹲守四根因与反制、开局/中期/末期节奏、拓扑与距离段、遥测指标，可作为验收 Checklist。（https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）

- 规模案例：24–36 人、35–45 分钟战局、6 个命名区域
- 撤离点类型：普通/条件/一次性/付费/道具/事件撤离；强调不可完全对称
- 撤离点与高价值区必须拉开距离，否则会形成『打热点—立刻撤』抽干中后期
- 蹲守四根因：单入口、观察位过强、读条期间不可移动、缺少替代路线
- 反制清单：多入口、撤离短时声音暴露、烟雾/掩体、可打断读条、伏击位无补给、巡逻 AI、反观察路线、条件撤离
- 核心原则：允许埋伏，但埋伏必须有成本（时间投入、位置暴露、AI 干扰）
- 节奏三段：开局（路线分叉、不施压、少低强度 AI）→ 中期（枪声/警报/Boss 状态/被开箱与被舔包扩散信息）→ 末期（背包价值上升、弹药药品下降，心理从贪转保；用撤离时限、天气、巡逻、公共事件、关闭条件撤离施压，且压力必须来自可理解的规则而非随机惩罚）
- 高价值区需 ≥3 个进入方向与 ≥2 条退路；撤离路线要有可识别的风险段；单门/单桥/单楼梯是绞肉机信号
- 距离段 0–15 / 15–35 / 35–80 / 80+ 米；每 15–30 米给一次短暂停顿位
- 出生规则：前 10–20 秒不得互相看见；出生点需至少两条合理早期路线；做『出生—撤离』矩阵（距离、主路线数、暴露段长度、跨热点数、条件、平均到达时间）
- 遥测：撤离点附近击杀数、各撤离点使用率、首次遭遇时间、撤离成功率、带出价值、阵亡时背包价值等
- 备注：社区方法论而非官方数据，但结构完整、条目可执行，适合直接转成本项目验收与编辑器校验规则。案例规模（24–36 人/35–45 分钟）与 trakov 式多人局对应，单机需按比例缩小。

### 《三角洲行动》排位『公共闸 + 猛攻专属闸』玩家提案

针对『前期静默蹲守 → 残局扎堆公共闸』节奏的社区方案：用名额与解锁条件打散蹲守并鼓励分批交战。（https://www.taptap.cn/moment/875091631957607416?group_id=861748）

- 公共撤离闸保留 5 人上限、按抵达顺序占用、满员不可进入、无队伍归属，任何队伍可争夺；盟约因名额冲突被迫内讧
- 专属『猛攻闸』常态锁死，只有小队累计击杀达标后才全队解锁；常态锁死意味着任何人无法提前进闸房埋伏
- 左右两个独立闸点，便于分路，也避免防守方同时封锁
- 击杀达标队伍提前撤离；低冲突搜刮队在其离场后获得公共闸窗口
- 配套：评分权重向击杀、多队连杀与对局贡献倾斜，零击杀公共闸撤离『加分极少』；任何有效击杀给保底金币（不论是否撤离）
- 备注：TapTap 社区提案（非官方版本），但其问题诊断与机制拆解具体，适合作设计参考与反例讨论素材。

### 暗区突围 / 暗区突围：无限

腾讯魔方工作室的硬核搜打撤手游/端游，中文社区「搜打撤」认知的基准之一；以写实、高惩罚、跑刀文化著称。（https://news.17173.com/content/06122026/160259792.shtml）

- 核心循环：带入→搜刮→交战→撤离→结算；阵亡/超时除近战、钥匙链、安全箱外全部丢失
- 安全箱：新手免费约 2 格，可通过任务/回收装置扩容至 2×2
- 搜刮读条：开保险箱站定 12–18s（电子型 15–22s，第三方攻略口径），期间只能转视角；取消后箱子被标「已搜索」；金属声 20–30m 可闻
- 撤离点：固定/限时/条件（如不带背包）/拉闸（启动后 180s 倒计时、全图播报、可反复激活）/任务解锁
- 经济：商人联络人回收、交易行（手续费）、投保（约 8–12% 装备价值，跨赛季口径不一）、入场登记费、装备耐久修理
- 破产保护：跑刀（单局成本 <5 万 vs 猛攻 100–300 万）、伪装潜入/游荡者模式、低价值套装保险回收率更高
- 备注：玩家黄金法则「活着撤离 > 搜刮物资 > 击杀敌人」；社区自嘲跑刀是「唯一稳定不亏的赚钱方式」。对 pixi-arpg 最有参考价值的是：安全箱新手 2 格起步、跑刀与猛攻的成本梯度、读条时「只能转视角」的惩罚设计。数字多来自第三方攻略，跨赛季有浮动。

### 三角洲行动 · 烽火地带

腾讯天美 J3 的搜打撤主力产品，2025–2026 年国内讨论度最高的搜打撤；DAU 千万级（2025 年 4 月机核称 DAU 超 1200 万，2026 年触乐称为 5000 万），赛事、直播与短视频传播的中心。（https://news.17173.com/content/10012025/191509103.shtml）

- 安全箱四档：1×2 基础 / 2×2 进阶 / 2×3 付费赛季 / 3×3 赛季任务（金枪客任务需 75 万战备值，且限时）
- 搜刮简化：开箱即见物品，但高价值物品确认时间更长，密码保险箱需小游戏；抽屉类只需一次搜索
- 撤离点：常规站 10s；拉闸后 3~5 分钟倒计时、全图警报；限重 50kg/30kg；付费撤离 1 万/4 万/10 万哈夫币、站 30s；丢包撤需先丢背包；每局最多撤出 3 队 + 1 名丢包玩家
- 动态爆率 + SBMM/ELO：按撤离数、击杀数、资源获取调当局爆率与匹配；高价值图设战备门槛（如潮汐监狱 78 万）
- 破产保护：安全箱、制式装备券、彩蛋点、战备支援金（100 万起、上限 300 万、撤离后抽 20% 收益还款）
- 经济：交易行、手续费、装备耐久、官方回收与物资投放；战斗收益约为避战策略的 3–5 倍（GDC 2025 分享）
- 备注：2025 年 10 月的撤离点 5 人超载限制改动引发大规模炎上（公告 55.5 万评论、10 月 10 日罢游，检索摘要），是「撤离点规则动一分、口碑抖三抖」的典型；2026 年「烽火挑战」7 局赛制改用独立经济、同起跑线、7 局后重置来消解破产焦虑（检索摘要）。

### 逃离塔科夫（Escape from Tarkov）

搜打撤品类鼻祖（2016 年 alpha、2017 封测、2025 年 11 月正式服），中文社区的全部机制讨论几乎都从它出发。（https://gtx950l.github.io/tarkov-encyclopedia/entries/raid-flow/）

- 搜刮：容器/尸体物品默认隐藏，逐件搜索；搜索时站定、不能移动/开枪；搜索技能每级约 +1%、满级 +50% 且可同时搜两个容器
- 安全容器：Alpha 2×2(4 格) → Beta 3×2 → Epsilon 4×2 → Gamma 3×3 → Theta 4×2+1×2 → Kappa 3×4(12 格，The Collector 任务)
- 保险：三商人费率约 0.18–0.45× 装备价值，返还 1–20 小时不等；MIA、被他人带出、消耗品/弹药/钥匙/近战不赔
- 撤离点四类：常规、条件、随机、固定；撤离窗约占总时长 15%（如 30 分钟图第 25–30 分钟）
- Run Through 判定：撤离时不足 200 局内经验且未待满 7 分钟，则 FiR 状态作废；超时 MIA 全丢（安全箱除外）
- 战局节奏：抢点约 15% / 搜刮约 45% / 收尾约 25% / 撤离约 15%；SCAV 模式作为破产者的再就业通道
- 备注：伤害骨折对搜索的惩罚：右臂 -50%、左臂 -67%。社区总结的「三条最容易死的窗口：翻尸体、开容器、打药」是搜刮读条设计的理论依据。游戏时长 20–50 分钟，演示工坊需按比例缩放到 2–3 分钟。

### 萤火突击

网易的搜打撤手游（虚幻 4），主打「撤离即暴富，死亡即破产」，用宠物、火种箱等轻度化设计降低硬核门槛。（https://www.9game.cn/yinghuotuji/12129294.html）

- 安全箱 = 宠物背包，默认带保底收益；火种箱可跨赛季保存贵重大金
- 装备投保：角色页用货币给装备投保，期内损坏/丢失可申请赔偿
- 免费保险箱 + 「重返战场」：失败仍保留部分物资
- 地图多撤离点，部分需钥匙卡、限时或任务解锁；被击倒可公开坐标求救，复活后可回原地找包
- 经济：海蒂商店回收 + 寄卖市场；钥匙/材料可合成；新手「游荡者」人机模式练图
- 备注：代表了「轻度版搜打撤」路线：用宠物、保险、重返战场降低死亡痛感，适合参考如何让休闲玩家不被劝退。抓取失败的攻略来自检索摘要。

### Hunt: Showdown（猎杀对决）

Crytek 的 PVPVE 撤离射击，中文圈常称其为搜打撤「鼻祖」之一，但更强调「撤」而非「搜」，被称为 Huntlike。（http://www.nadianshi.com/2025/11/399908）

- 12 人（2 人组队）进图，线索→放逐 Boss→夺取赏金→撤离；携带赏金者全图高亮
- 赏金争夺替代缩圈，「猎杀结束，才是对决的开始」
- 声音即信息：枯枝、乌鸦、枪声全图可闻，信息故意不精确
- 低容错枪战：单发栓动/杠杆武器，TTK 极短，弹药稀缺
- 死亡惩罚：猎人永久消失，但设计目标是「会痛，但不要太痛」（约一小时可补回损失）
- 搜刮尸体机制改版：可搜走塔罗牌/治疗品或空身换 100 美元
- 备注：对 pixi-arpg 最有价值的观点是死亡惩罚的标尺——「约一小时可补回」与控制最大损失上限；以及「把信息做成不精确」的博弈。部分内容来自检索摘要（IGN 中国专访、游戏那点事/36 氪、触乐）。

### 燕云十六声 · 渡尘墟

2026 年 7 月与《逃离塔科夫》联动推出的 16 人摸金玩法，把搜打撤塞进武侠开放世界，是「玩法移植」的争议样本。（https://news.17173.com/content/07132026/131550743.shtml）

- 16 人同场摸金，单人/三人组队，河西沙漠图
- 安全匣：唯一兜底，初始容量有限，只有提前放入的贵重物才保留
- 撤离点：轻装撤离 ≤10 斤、付费撤离交 2000 货币、界碑撤离无负重上限但读条易被偷袭、限时撤离点
- 红/金/紫/蓝/白五品质 150 余种可回收物品；红色物品需声望 5 级鉴定；寻龙尺、屏息符、藏宝图等辅助道具
- 声望成长按带出价值、局内时长、击杀玩家评判
- 备注：玩家痛点：限定奖励强制绑定 PVP，休闲剧情玩家被迫参与；无有效掩体、被伏击只能死战。永劫无间制作人公开表达「直接套用塔科夫框架与武侠题材不适配」（检索摘要）。说明模板移植时必须重做「新手/休闲玩家入口」。

### 和平精英 · 地铁逃生

腾讯把搜打撤「轻量化」后嫁接进亿级 DAU 的和平精英，是广度路线的代表。（https://m.huxiu.com/article/4844530.html）

- 画面更明亮、UI 更直观；取消独立部位医疗与手动填弹
- 背包从「格子拼图」改为「容量制」
- 装备概率掉落制 + 免费保险箱提高容错
- 装备保险、局外养成；依靠 3700 万 DAU（GameLook 口径，检索摘要）做普及与赛事化
- 备注：对低代码工坊的启示：演示模板不必做格子拼图，容量制 + 概率掉落 + 免费保险箱就能保留搜打撤的八成分味。

### 逃离鸭科夫 + 搜打撤交易行

2025 年 10 月 Steam 上架、一个月卖出 100 万份的国产单机搜打撤（有媒体称「国产塔科夫」），玩家把它玩成模拟经营。（https://sspai.com/post/105227）

- NPC 收购价 8000 的 0.2 BTC，玩家市场可卖到 2.6 万–50 万，价差 3–60 倍
- 上架手续费高（标价 50 万的比特币需先付 68 万手续费），主动下架重上双倍手续费
- 矿机插满 12 张显卡，每 10 小时产 1 枚 0.2 BTC，形成稳定资源经济
- 玩家通过低买高卖空间晶体，两三小时把几万做到 50 多万，再到 500 万
- 备注：说明搜打撤的「撤离→变卖→倒卖→再入场」经济闭环本身就是玩法内容；但税率/手续费必须调好，否则会被套利或劝退。

### PUBG：黑域撤离（反面案例）

PUBG 宇宙的搜打撤新作试玩，被评「搜不爽、打不过、撤不了」。（https://newgame.17173.com/game-demo-1037423.html）

- 外围物资回报率低，搜索常常只出「垃圾」
- 核心区只剩随机刷新的「虫洞」撤离点：全图广播、启动缓慢、常刷在空旷地带
- 围绕虫洞的抢点战成为高概率行为，胜负取决于刷新位置而非技术
- 藏身处设施（武器制造台、科技研究站）提供永久成长
- 备注：对撤离点设计的直接警示：如果撤离点既少、又随机、又在空旷处，玩家会把失败归因于运气而非决策。演示模式应保证「至少一个稳定可用的撤离点」。

### 陈泽杯与搜打撤主播赛事（直播/短视频传播）

由主播陈泽发起的《三角洲行动》民间赛事，是中文搜打撤传播的标志性事件。（https://www.chuapp.com/article/291493.html）

- 赛制：单人三排（1 打 3）、绝密航天基地、按击杀数计分，强迫选手主动交战（源自社区「寻找魔王」整活）
- S1（2025.12 线上）：最高同时在线 211 万、21 次抖音热搜（7 次第一）、冠军奖金 110.3 万、参赛选手涨粉 430 万
- S2（2026.7 杭州）：1.5 亿人次观看、峰值 277.1 万、26 个热搜（16 个主榜 TOP10）、万人场馆几乎满座
- 节目效果：最后三分钟连斩三人 17 杀翻盘、半场开香槟、解说像说相声、选手摘耳机耳朵通红
- 备注：赛事化难题同样明显：视觉焦点弥散（「看人捡垃圾 20 分钟」）、「想赢就得怂，想爽就会死」、按物资计分受出金概率干扰。对模板的启示：撤离/读条/倒计时必须有强视觉与音效提示，才能成为「名场面」。

### 课堂与学生项目：北航「杰后余生」、掘金《雾林行动》、开源 tarkovlike

中文互联网上可复用的「搜打撤最小闭环」教学样本，适合作为低代码工坊演示与课堂的参考。（https://www.cnblogs.com/outstanding-youth/p/20672484）

- 北航软工项目：三局制、黑市整备、背包 3→6→9 格、常规撤离（倒计时后半段开放）与丢包撤离、Bot 开局冻结 5 秒、12 个自动化测试、Scrum 记录与用户反馈迭代
- 《雾林行动》（Canvas 2D）：按住 E 约 0.9s 搜刮，移动/治疗/换弹不推进；撤离累计 6s，离开/翻滚清空，范围内移动不清空；第二撤离点 60s 后开放；休闲/标准 12/8 分钟，13/19/24 敌人
- tarkovlike（Unity 移动端白盒）：站定 1s 搜刮；撤离绿圈 5s，离开缓慢回落；轻装/标准/重装 0/15k/45k 入场费；背包 18 格；5 张 JSON 数据表
- 白皮书：单局 35–45 分钟基准（可缩放），出生 10–20 秒不得被其他出生点架住，每 15–30 米一次掩体停顿
- 备注：课堂/演示的关键结论：0.5–1s 搜刮读条 + 5–6s 撤离读条 + 2 个撤离点 + 单局 5–12 分钟，是学生与独立原型验证 「搜打撤是否好玩」的最小可行参数集；杭电-网易雷火课程作业也采用「5 分钟单局、撤离停留 5 秒」的设定（检索摘要，微信页面需验证）。

### Escape from Tarkov（逃离塔科夫）

硬核搜打撤标杆：逐项搜刮、Tetris 背包/安全箱、商人保险与 FIR 规则共同构成风险体系。（https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/）

- 容器与尸体物品先遮蔽，需逐件搜索读条显形；搜索期间原地不动、不能开枪
- 社区/SPT 模组口径：约 2 秒初始 Searching 延迟 + 每件约 1–2 秒随机（官方不公布常数）
- Search 技能每级 +1%（满级 +50%），注意力（Attention）为主；满级 Elite 可同时搜 2 个容器且开箱即全显
- 右臂骨折/毁损搜索慢 50%，左臂慢 67%；腿骨折不降搜速但 −45% 移速
- 搜索顺序：先小后大（狗牌→口袋/胸挂→背包）；出发留 1×1 与 2×1 空格；不在尸体前整理背包
- 安全箱：Alpha 2×2(4)、Beta 3×2(6)、Epsilon 4×2(8)、Gamma 3×3(9)、Kappa 3×4(12)；死亡保留但失去 FIR、不能上跳蚤；枪械本体/弹匣/手雷/弹药/背包等不可放入
- 保险：Prapor 21→18%、Therapist 28→23%、Jaeger 45→39%（按忠诚度）；返还 12–20h / 6–10h / 1–2h；MIA、被拾走、AI 搜尸、邮件过期不返；消耗品/近战/安全箱不可投保
- 负重：基础超重约 26–27kg，2025-10 软核补丁上调 50% 后约 40kg，满超重约 79→119kg；力量每级 +0.6%
- 备注：搜索时长与负重阈值为社区/模组口径，官方不公布公式；保险返还时间采信 1.3.5.x 英文百科口径，英文 Fandom 旧版与新版本有分歧。安全箱靠版本/任务分层获取，是长线留存设计。

### 三角洲行动（Delta Force：Hazard Operations）

偏重「打」的搜打撤；容器读条、安全箱四档与装备保险围绕高风险高回报设计。（https://www.gcores.com/articles/202922）

- 5 秒寻找 + 2 秒鉴定：鉴定时长随物品价值/稀有度动态增加，鉴定期间完全被动（机核拆解）
- 容器散落：高密度资源区居中、低密度区在边界；高价值箱固定刷新在危险区
- 先摸后拿：先开容器有抬手动画，后开者直接进界面并继承已转圈数；双击搜索键可跳过伸手阶段；爆率归先开者
- 安全箱 4 档：2×1(2)→2×2(4)→2×3(6)→3×3(9)；枪/甲/头盔/配件不可放；3×3 为赛季任务链（或约 180 万合金）获取，赛季结束过期
- 2×3 大红物品只有 3×3 安全箱装得下；大保险柜需五位数滚动密码、黑客终端三位数密码，部分保险箱破译约 30 秒
- 装备保险：只保身上穿戴；撤离失败后在回收窗口内未被打捞则邮件返还（社区口径约 70% 赔付）；保费随赛季变动、官方未公布费率；存活率约 <70% 才划算
- 背包 12–45 格按品质分档；2×5 长枪与 3×4 大红决定「几何 > 总格数」；满配清图总格位约 60–65 格（背包 25 + 胸挂 17 + 副武器 10 + 口袋 5 + 安全箱 9）
- 备注：官方不公开掉率；社区指出存在战损补偿/动态掉率算法与安全箱赛季到期争议；保险具体费率随赛季变化，需以局内为准；3×3 安全箱获取途径各赛季有调整。

### 暗区突围（Arena Breakout / Infinite）

强调信息博弈与撤离自由的搜打撤；手游有保险，端游 ABI 无付费保险。（https://www.taptap.cn/moment/681590037703295926）

- S13：机密保险箱开启时间由 60 秒调整为 45 秒，并取消部分上锁房间的 1 分钟保护（官方版本解读，抓取遇验证墙，来自检索摘要）
- 非钥匙房保险箱需安装解码器：安装后 45 秒可搜索容器；安装者获 30 秒优先拾取权（TapTap 帖证实）
- 免保统一 45 秒倒计时并替换为大型保险柜；体验服爆料：高级武器箱需攻击 2 次解锁、高级文件箱需对红标 3 次或进度条满、军用终端需输密码/等进度条
- 社区实测：物品越贵搜索转圈越久（普通大金约一圈半，顶级物品转满两圈）
- 安全箱：1×2(2)/2×2(4)/2×3(6)/3×3(9)；3×3 为赛季任务限定；3×3 大红只装得进 3×3 安全箱
- 容器格数就是出货预告：3×3 才出坦克模型/名画/超算；多数小于 3×3 的容器（保险箱除外）可跳过
- ABI（PC）：无付费保险，靠 2×2/3×3 安全箱（点券租用）+ 物资回收装置（社区口径 2×3、每局 1 次）；S6 起红弹与弹匣不可入安全箱
- 备注：S13 官方公众号文章抓取时遇验证墙，相关数值来自检索摘要与 TapTap 帖；免保倒计时与高级容器交互规则来自体验服爆料，正式服可能微调。

### ARC Raiders

PvEvP 搜打撤，强调「以搜养建、以建养战」与较宽容的免费入场。（https://arcraiders.com/news/risk-and-reward-blog）

- 安全口袋 1 → 2 → 3 格（Looting MK.1/2/3 增强件）；免费装载没有安全口袋
- 背包容量约 10（基础）/18（MK.1）/22（MK.2）/20–24（MK.3 变体），负重 50/60kg（社区攻略口径，MK.3 各来源有冲突）
- 开容器是 Hold 交互：开口动画不可加速，物品逐件揭示，取消后进度清零；Looter's Instincts 最多 5 点，只缩短揭示阶段
- 1.13.0（2026-01-27）暗中放慢掠夺速度（社区报告揭示时长约 +30%），官方确认「之前的快是意外」
- 容器分三档（无/黄/红），只提高概率不保底；掉落表与区域相关（住宅区红柜出住宅物资），锁房/夜战会改池，应视为动态池
- 撤离点免费但随对局推进逐渐减少；Hatch Key 提供安静撤离，TT2 高玩 40% 使用 hatch（远超预期），小队 3-for-1
- 死亡仅保留 Safe Pocket 内物品；撤离失败有保底产出；开箱有声音且限制移动，是 PvP 伏击核心窗口
- 备注：官方博客未公布容器秒数、掉率与安全口袋尺寸，仅有 40% 与 3-for-1 两个硬数字；安全口袋/背包/负重来自社区攻略检索摘要，个别数值互相冲突。

### The Cycle: Frontier（风暴奇侠）

已停服的搜打撤，以「标准保险 + 高级打捞」双轨保险著称，公式公开且好算。（https://thecyclefrontier.wiki/w/index.php?title=Insurance&diff=18250&oldid=15186）

- 标准保险：保费为物品价值 20%（K-Marks）；若阵亡且被拾走，返还 50% 价值，净返还 30%；只保一局，武器配件不保
- Gear Salvage：Aurum 费用 10×(2^n−1)（1–5 件 = 10/30/70/150/310），或每件 1 个 Salvage Token；未被拾走全额返还物品，被拾走返 50% K-Marks
- 赔付送达延迟 6 小时（原 45 分钟，因复制漏洞上调），最多存 20 个包裹
- 高级保险覆盖武器配件，且撤离成功后仍持续生效
- 备注：数据来自 The Cycle: Frontier Wiki（抓取 403，来自检索摘要）与 9game 攻略摘要；游戏已停服，但公式仍是公开案例中最清楚的保险模型。

### 《全球使命3》「暗区闪击战」

国产单排 8 人搜打撤小模式，容器读条与撤离读秒最直白。（https://news.17173.com/content/09152026/145821647.shtml）

- 四档宝箱开箱读秒：金 8 秒、银 6 秒、铜 4 秒、铁 2 秒；读条期间不能还手、不能跑
- 物资越好的箱子越集中在危险区；另有带光柱散落道具，走近即拾
- 死亡：局内物资清零，只保留变身阶级；物资打包成写有玩家姓名的「背包」掉在尸体旁，可被逐个拾取
- 撤离：对局进行一段时间后开放（未给出具体时间），进圈站满 10 秒；读秒被打断、复活耗尽或超时 → 全部清零
- 备注：单人个人竞技、不能带道具入场；官方新闻稿未给对局时长、复活次数、背包容量与安全箱数值。

### 网格背包设计样本：ALIS ProjectInventory（含 Stygian Dev Log #11 参照）

开源/商业项目关于 Tetris 背包的成文设计规范，可直接照搬为工坊规则。（https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectInventory/docs/design_vision.md）

- 容器：手 2×2×2、口袋 2×2×2（最大 2×2 物品）、夹克 2×3×2（最大 2×3）、小背包 4×5=20 格、大背包 6×8=48 格
- 物品尺寸：硬币/钥匙 1×1、水瓶 1×2、手枪 2×2、步枪 2×5；R 键旋转 90°；拖拽时绿色合法/红色非法描边
- 只有 1×1 物品可叠层（按数量，60 发/格）；多格物品纯 2D 占位，不共享格子
- 背包不能套背包（防递归）；所有容器共享统一格尺寸；总容量不等于大件可放
- 负重与格子分离：格子管空间、重量管质量；80% 起软惩罚（更多耗体、减速、短冲刺），保留硬上限；容量随状态 100/80/60/40%
- 不追求 3D 装箱（NP-hard）：2D 格子是 UX 抽象，1 格≈5×5cm 仅作设定参考；半格空间故意浪费
- 备注：来自 ALIS 设计文档；Stygian Dev Log #11（Avowed 前身）说明其去掉独立体积属性、由格子占位与堆叠表达体积，并禁止容器嵌套。

### 《三角洲行动》搜打撤（Operations）

腾讯 F2P 搜打撤 FPS，读条节奏、安全箱分层与「搜打撤不可能三角」被中文社区反复拆解的品类标杆。（https://www.gcores.com/articles/202922）

- 搜刮：5 秒搜索 + 2 秒鉴定；高价值物品确认时间更长，鉴定期间不能移动、观察或射击
- 安全箱四档：1×2（2 格）/ 2×2（4 格）/ 2×3（6 格）/ 3×3（9 格），高级靠赛季、顶级靠赛季任务；禁放武器与大红
- 高爆率图设「战备」入场金额门槛（潮汐监狱 78 万游戏币）；按历史撤离/击杀/资源数据动态调爆率
- 「搜、打、撤」三者互相牵制：抬搜压打、抬打压搜、抬高撤率则压打与搜；平均 TTK 从 200ms 提至 350ms，并用超出背包容量的局内物资制造取舍
- 「先摸后拿」漏洞：后开箱者跳过伸手动画、继承转圈鉴定进度，容器爆率归先开者
- 备注：读条与安全箱数值可直接作为短局缩放参照；F2P 商业化不可照搬，但「入场门槛 + 安全箱限制物品 + 保险/税回收」的结构可复用。

### 《燕云十六声》渡尘墟

武侠开放世界里的搜打撤联动玩法：16 人同场、单人/1–3 人组队、纯冷兵器。（https://news.17173.com/content/07132026/131550743.shtml）

- 安全匣 4 格起步，声望 5 级到 6 格、最高 9 格（据灰机 wiki 与攻略检索摘要）；失败不掉
- 4 类撤离点：轻装（背包 ≤10 斤）、付费（2000 金宝钞）、界碑（开局 3 分钟后开放，读条 20 秒）、限时（开局 15 分钟开放，读条 3 分钟，检索摘要）
- 五档品质（红/金/紫/蓝/白）、150+ 可回收物，独立货币金宝钞
- 难度按带入价值分档：探沙关 <32 万、陷尘局 25–100 万（声望 4）、绝命途 >90 万（声望 7）
- 装备券（每日任务/活动）直接携整套配装入场；声望 5 级解锁文物鉴定
- 备注：20 秒界碑读条放到 120 秒短局会占 17%，必须缩到 3–5 秒；「安全匣随声望扩容」与「按带入价值分档」很适合做 pixi-arpg 的局外进度与新手门槛。

### 《头号禁区》（沐瞳/翼霖）

俯视角卡通 MOBA + 搜打撤手游，主打轻量化：官方/媒体口径单局 10 分钟以内，攻略稿称 3–5 分钟。（https://game.xiaomi.com/viewpoint/1674478871_1791532432553_100）

- 俯视角卡通渲染，降低跟枪与视角操作门槛；干员技能 + 四部位枪械改装
- 背包 12 格 + 安全箱（攻略称约 4 格，检索摘要；阵亡只丢未入箱物资）
- 四色品质白/蓝/紫/金，隔远可辨；白绿可弃、优先紫金
- 新手图资源集中、AI 强度低、爆率高；高难图高价值保险箱刷新概率提升
- 撤离三步法：提前 2 分钟标记撤离点 → 剩 60 秒出发 → 清场后按撤离键；安全区外持续掉血
- 备注：最接近「单屏 + 短局 + 课堂」的已上线参照；3–5 分钟说法只见于攻略，设计时以「10 分钟内的压缩版」为准。官方未公开读条秒数，需自行标定。

### Risk of Rain 2 传送器守点

第三人称肉鸽动作游戏的「传送器守点」：把推进/撤离做成一次 90 秒高潮事件。（https://teemo.dev/game-design/risk-of-rain-2/systems/the-teleporter-event/）

- 激活后 90 秒充能、60m 半径区域；按区域内玩家数/存活玩家数比例计算充能速率（4 人只站 1 人需 360 秒）
- Boss 未死时充能卡在 99%；开启期间关闭环境导演、启用 2× 预算的守点刷怪导演
- 奖励：(1 + Mountain 层数) × 玩家数 件道具，每件 15% 概率变成 Boss 专属道具；3 层 Mountain 把 736 预算抬到 2944
- Focused Convergence 使半径 ÷(2N)、充能 ×(1+0.3N)（上限 3 层）——用「缩小范围换速度」做风险交换
- 备注：90 秒对 120 秒整局过长，但「守点期间刷怪 + 倒计时 + 完成后一次性开奖」可压缩成 4–8 秒撤离读条 + 追兵潮；「范围/速度取舍」可做成祝福。

### Hunt: Showdown — Bounty Hunt

以赏金代币为核心的 PvPvE 撤离射击，主题与「悬赏猎人」最接近。（https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt）

- 对局 45 分钟（1.9 版由 60 分钟下调）；最后一枚 Bounty Token 被撤离后计时缩到 5 分钟，超时未到撤离点者死亡并失去全部携带
- 放逐 Boss 约 3 分钟，期间位置全图公开；Boss 掉 2 枚代币，Wild Target 掉 1 枚
- 拾取代币后携带者在全图与暗视中被标记，成为「被猎杀者」；同时获得 Dark Sight Boost（每枚 5 秒透视）与复活队友能力
- 代币不可队内转让，只能从尸体拾取；撤离读条约 30 秒、敌人进入半径会重置（检索摘要）
- 备注：把「击杀悬赏目标」与「携带凭证撤离」绑定、并让携带者被追猎，是最适合「悬赏猎人」的低成本反转高潮；短局可改为「拾取凭证后 10 秒追猎潮 + 凭证兑现双倍赏金」。

### Darktide: Expeditions

战锤 40K 砍杀 ARPG 的免费撤离模式，最贴近「ARPG 割草 + 搜打撤」的官方案例。（https://www.fatshark.se/news/darktides-new-game-mode-expeditions）

- 开局 15 分钟时钟；进入 Deadsider Sanctuary 恢复 +5 分钟（上限 15）；超时后腐化持续上门，但最多压到 1 HP 不直接死
- 可提前呼叫 Valkyrie 撤离，带回的 Tech-Remnants 记入解锁进度；单局约 10–30 分钟由玩家决定推进深度
- 难度按已进行时长、玩家行为、完成事项动态提高；越打越引怪
- POI 常需守点并完成图标配对黑客小游戏，期间被敌群围攻（MonsterVine 预览）
- 撤离区 30 秒计时在离开后回涨而非清零（Tech Test 3 后修改，检索摘要）
- 备注：三个规则可直接借用：提前撤离也计入进度、超时只压血不立刻结算、按局内时长动态加压；说明「时间压力」与「可主动提前撤」可以并存。

### Neon Burrow

独立街机式俯视角撤离小品，两幕结构与计分的范本。（https://neonburrow.com/blog/devlog-extraction-design）

- 第一幕无计时自由采集；收集 60% 种子即可武装核心（升级降到 50%/40%）
- 玩家必须亲自触碰核心才启动第二幕：32–40 秒逃离窗口 + 音乐加强 + 两名守卫苏醒
- 结算：每剩 1 秒 = 20 分、每剩 1 HP = 250 分（挨打换时间不划算）
- 失败仍保留 scrap 与 data 用于局外升级
- 调参方法：先量熟练玩家安全路线耗时，再加一次失误余量
- 备注：60–180 秒短局的最佳模板：可参数化的「提前撤离阈值（60%）」「撤离 32–40 秒」「时间/血量双计分」「失败保留进度」都能直接搬进悬赏契约。

### MISFITZ（Antihero Studios）

移动端社交撤离游戏，2.5–7 分钟一局，俯视角双摇杆。（https://antiherostudios.com/blog/how-misfitz-reinvents-extraction）

- 单局 2.5–7 分钟（对照 Tarkov 40 分钟以上）；从「失去战利品」到「再来一局」约 3 秒
- 战前只选 6 名角色之一 + 轻量工作台配置；砍掉背包俄罗斯方块、弹药分类与随机属性掉落
- 死亡损失未结算 Golden Bolts、装备、Relics；任何可用真钱购买物不受损
- 临时结盟可被任意一方撕毁，撕毁时双方可见倒计时
- 保持「损失要痛 + 时间短到想马上再来」的调校线
- 备注：证明短局是「浓缩」而不是缩水；3 秒重开线应成为 pixi-arpg 结算动画的硬约束，砍掉随机属性对比也值得学习。

### Marathon（Bungie）

25 分钟节奏 PvPvE 撤离射击，取消安全口袋，以「撤得快」替代「带得安全」。（https://gouhuo.qq.com/content/detail/0_20260311144223_kmYw51Gtx）

- 对局限时 25 分钟；快节奏打法 10 分钟内可满载而归；撤离点 2–3 处、通常 2–3 分钟可达（PC Gamer 检索摘要）
- 撤离：启动装置后约 30 秒无防备待机，随后圈内停留 10 秒；团队撤离点用一次即消失，迫使改用会引怪的追击撤离（Fami 通评测）
- 无安全箱/安全口袋；阵亡失去带入装备与局内拾取物
- 免费「赞助商套装」与特殊外壳「鲁克」降低入门损失；外围有初学者模式
- 未撤离但完成阵营契约仍可获得报酬；单排/三排分池匹配（AUTOMATON）
- 备注：适合作「硬核档」上限参考：无安全箱 + 30 秒撤离前置 + 10 秒圈内停留，证明紧张感可以来自撤离流程本身；课堂/新手默认档应保留 1–2 格安全箱。

### 《逃离鸭科夫》

单机 PvE 搜打撤，以「轻量化 + 友善化」出圈（销量破 200 万份）。（http://www.chuapp.com/mobile.php?id=290974&c=Article&a=index）

- 死亡原地留墓碑，复活后可回去取回；途中再死一次旧墓碑消失
- 游戏外提供 10 个回档时间点；难度可随时切换且掉落率、售价、强度不变
- 最低难度关闭视野遮蔽；唯一随难度变的只是「方块」资源掉落
- 单局约 16 分钟（游戏内 6:00–22:00），早期地图约 10 分钟即可返回安全屋
- 备注：单机/课堂场景没有多人通胀顾虑，可把「全损」改为「墓碑找回」；「难度可随时切换、无回报折扣」适合课堂演示与学情分层。

### Dark and Darker 撤离

奇幻地牢 PvPvE 撤离，用收缩毒圈 + 随机传送门控制节奏。（https://metabot.gg/en/darkanddarker/guides/how-extraction-and-escape-portals-work）

- 地图分 Early / Mid / Late / Collapse 四阶段，无统一屏幕倒计时，靠地图与蓝区判断
- 传送门随对局推进动态刷新（不固定），刷新时有漩涡特效与独特音效
- 开启传送门需数秒引导，期间完全无防备、可被打断、音效与动画会暴露位置
- 撤离绳可在自选位置脱出；下潜门通往更深更富楼层
- 备注：「无显式倒计时」对课堂/低代码演示是反例，必须显式化；可借鉴「开门引导暴露 + 音效预警」和「撤离绳＝一次性道具撤离点」。

### Warrior Extraction

割草 + 刷宝 + 撤离的独立 ARPG，把「现在撤还是贪下一波」做成每波一次的二选一。（https://store.steampowered.com/app/4968180/Warrior_Extraction?l=schinese）

- 每世界 10 波；每清一波开传送门：立即撤离保住全部战利品，或继续推进拿更多战利品与更强敌人，死在提取前则背包全失
- 每波传送门可选下一波词缀（Darkness / Volatile / Swarm / Ironhide / Gilded），第 7 波起词缀两两叠加
- 6 阶稀有度、5 个装备槽、数十个装备族；Boss 宝箱有专属掉落
- 两个世界（墓园、熔岩要塞）；击败三阶段 Boss 解锁 Hard 难度
- 备注：最贴合 ARPG 割草玩家的心智模型：不要「一局只撤一次」，而是每个 20–30 秒小高潮都给撤离选项，把赌性与构筑成长绑在一起。

### Hot Drop: Pocket Extraction Shooter

GitHub 上的 3 分钟俯视角 PvE roguelite 撤离原型（Unity/Android）。（https://github.com/Dynamicgamervenki/Pocket-Extraction-Shooter）

- 3 分钟一局，五阶段：DropIn → OuterSkirmish → GreedDecision → Extraction → PostRaid
- 3×3 个 20m×20m 区块拼接；中央 1 个高价值宝库；对角 2 个撤离停机坪，需 15 秒 hold 并惊动附近小队
- 死亡或超时失去本局背包战利品
- 奖励广告提供 Emergency Evac Insurance、2× Salvage Payout 等救济；前 3 局宽限期
- 备注：来源为检索摘要（仓库页抓取 404），仅作「3 分钟短局阶段划分 + GreedDecision 节点 + 对角撤离点」的方向参考，不引用其平衡数值。

### Hellforged（检索摘要）

horde-survivor + ARPG 刷宝 + 撤离的独立游戏（RPGamer 访谈）。（https://rpgamer.com/2026/07/hellforged-interview/）

- 风险与回报来自更高难度挑战，而不是更长时长
- 局内可通过困难目标进行装备精炼
- 提供安全槽位（secure slots）降低全损；可选难度词缀移除安全槽换取更高奖励
- 备注：抓取 403，仅据检索摘要；适合作「短局难度词缀」的设计点，不引用未经核实的数值。

## 四、关键机制拆解与数值经验

### 搜打撤核心循环与代表作品

- **品类定义与演化：局内外资产闭环是分水岭**：中文维基定义：「搜打撤」又称撤离射击游戏（extraction shooter），属战术射击分支，2016 年《逃离塔科夫》被视为首款，2017 年 PUBG 普及了「大地图＋搜刮」，但资产不跨局流通，所以不算搜打撤；2025 年该词在中文圈普及。三步核心是「搜」（探索拾取、击杀夺取）、「打」（PvPvE 对抗）、「撤」（限时抵达撤离点，局内物资结转局外，超时/阵亡失去所有物资）。17173 把品类本质归结为经济系统：开局分配资产→对局设资产门槛→目标为资产增值→局内消耗资产→失败则带入资产清零→资产归零后从低门槛重开；别名包括战术撤离、摸金、夺宝、塔科夫 Like。（来源：https://zh.wikipedia.org/wiki/%E6%90%9C%E6%89%93%E6%92%A4 , https://news.17173.com/content/04222025/185707873.shtml）
- **单局时长谱系与「红钟」预警：3–4 分钟短局可行**：EFT 13 张地图 20–50 分钟（Factory 20、Customs 35、Interchange/Lighthouse/Reserve/Streets 40、Shoreline 45、Icebreaker/Terminal 50）；暗区突围农场/电视台 30、山谷/前线要塞 35、北山 45；三角洲零号大坝普通约 30、机密约 25（中文攻略检索摘要）；Hunt: Showdown 45 分钟（1.9 前 60），最后一个 token 被带出后缩至 5 分钟；Dark and Darker 仅 10–15 分钟（Ruins 约 12:10）；The Cycle: Frontier 一局风暴 4–5 次。EFT、暗区、三角洲都在剩余 10 分钟把计时器转红（占全局 22%–33%）。对照 bounty 现 5×45 秒=225 秒：已落在 Dark and Darker 短局区间内，应把「一局」重新定义为一次 3–4 分钟突袭，而不是 5 场独立限时。（来源：https://senseos.gg/guides/escape-from-tarkov/raid-time-and-day-night/ , https://www.9game.cn/aqtw/10350189.html , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://darkanddarker.wiki.spellsandguns.com/index.php?title=Ruins）
- **撤离读条是风险聚焦点：10 秒读条、拉闸 3 分钟、可争夺 30 秒**：暗区 S12 把常驻/时间/身份牌撤离统一为「撤离区域内等待 10 秒」，离开即清零；三角洲常规撤离 10 秒、拉闸后 3 分钟全图警报倒计时、付费撤离 10,000（普通）/40,000（机密）哈夫币且 4 人缴满关闭、限重 <50kg/<30kg、可要求丢包；暗区付费撤离 30,000/15,000 柯恩币，条件撤离 5–25 分钟开放、部分仅最后 10 分钟，数据记录 37 个条件撤离；Hunt 站圈 30 秒，但全员离圈、队友倒地或敌人进圈都会取消/重置——撤离战的关键是「击倒」而非击杀；Hunt 2.9 后撤离点默认隐藏，靠线索、击杀、token 揭示；Dark and Darker 蓝门一次性单人、红门下潜、撤离绳自选点。地图设计白皮书还把「撤离点被杀率异常高」直接列为需要反蹲守的体检信号。（来源：http://game.xiaomi.com/viewpoint/1382733055_1742734800131_16 , https://ntgame.com/delta-force/extraction-guide/ , https://arenabreakout-infinite.com/guides/how-extraction-works/ , https://game.antewise.com/guides/hunt-extraction-guide/）
- **失败代价的三层保底：安全箱、保险与特殊栏位**：死亡与超时同罚（暗区称「迷失」，EFT 称 MIA），通常只剩安全箱与特殊栏位。安全箱容量：EFT Alpha 2×2/4 格、Beta 3×2/6、Epsilon 4×2/8、Gamma 3×3/9、Kappa 3×4/12；三角洲 1×2/2、2×2/4、2×3/6、3×3/9（顶级仅赛季任务）；暗区另保留钥匙链与近战武器。EFT 的 Run Through：在局不足 10 分钟或经验不足 600 就撤离，物品保留但全部失去「战局内获得」标记；MIA 时保险不返还。保险返还：Jaeger 1–2 小时、Therapist 6–10 小时、Prapor 12–20 小时，且仅当无人带出才返还，Labs 等地图不可保。tarkov.dev 3700 万场快照：存活 46.3%、阵亡 45.1%、Run Through 2.6%、MIA 0.2%——可作「目标撤离率 45–55%」的基准。（来源：https://senseos.gg/guides/escape-from-tarkov/raid-end-statuses/ , https://game.antewise.com/guides/eft-insurance-changes/ , https://news.17173.com/content/10012025/191509103.shtml , https://www.9game.cn/aqtw/10350189.html）
- **经济闭环：健康线、三旋钮与「不可能三角」**：中金研报（检索摘要）称健康通胀率应让「玩家每小时平均收入略高于装备损耗成本」，并列举删档、安全箱容量、动态物价、交易门槛等手段；三角洲「万字测评」提出「搜打撤不可能三角」：搜、打、撤三项不可同时得高分，抬高撤离得分就会通胀，于是用战备门槛（机密 112.5k/187.5k、顶级 550k/600k、潮汐监狱 78 万）与动态爆率（撤离/击杀/资源获取偏少则调高出货）压节奏；NGA 玩家侧经济学指出，只要「赚损比」持续为正，资产必然累积至通胀，因为地图资源无限而消耗端只有子弹、药与甲修；机核进一步指出 PVE 搜打撤必须从货币经济转向物品经济，三个耦合旋钮是「带入价值下限、撤离概率、撤离收益大小」；ARC Raiders 首个 Expedition 的 500 万仓库门槛被设计师自认是逼玩家囤积的 dark pattern。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://ngabbs.com/read.php?tid=42734076 , https://www.gcores.com/articles/220418 , http://mp.weixin.qq.com/s?__biz=Mzg2MzYwMjIwMA==&mid=2247492357&idx=1&sn=14419fd5dc78e2516bb9b4626351ca6e）
- **风险收益分区：低/中/高三层与可量化体检指标**：地图设计白皮书把地图当「风险—收益机器」：低风险低收益区（出生点、外圈、撤离通道，提供节奏与恢复，但不能成为免费财富源）、中风险稳定收益区（仓库、宿舍、检查站，是「可持续内容」，决定非顶尖玩家是否还有活路）、高风险高收益区（实验室、金库、Boss 巢，成本须来自进入条件、噪音暴露、AI 防守、空间压力、撤离距离，而非单纯堆稀有度）。可测指标：区域停留时长、开局 5 分钟进入率、区域死亡率、成功撤离者的区域访问组合、背包价值曲线、撤离成功率、各撤离点使用率、撤离点被杀率、空手撤离率、连败率；红线：高收益低死亡=刷钱路线、常被访问但撤离成功率极低=惩罚过重、撤离点击杀异常高=需要反蹲守。几何参数：出生后 10–20 秒内不互瞄、每个出生点 ≥2 条开局路线、每个高价值点 ≥3 入口 ≥2 退路、每 15–30 米一个掩护停顿；案例地图 24–36 人、35–45 分钟。（来源：https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://news.17173.com/content/10012025/191509103.shtml）
- **悬赏目标与撤离耦合：Hunt 的 Banish→Token→撤离，Dark and Darker 的红门**：Hunt: Showdown 的 Bounty Hunt 是「悬赏契约」最贴近的原型：45 分钟、1–2 个 Boss＋可能的 Wild Target、3 条线索；击杀后 Banish 约 3 分钟并全图暴露，完成后每个 Boss 产出 2 枚 Bounty Token（Wild Target 1 枚），同一猎人不能同时拿同一 Boss 两枚；持 token 者在全图与暗视中被标出（同时获得约 5 秒、约 125–150 米暗视强化），成为全场猎物；之后还要在 3 个随机撤离点站满 30 秒才能兑换；最后一个 token 离场后全场只剩 5 分钟；Bounty Clash 是 15 分钟单点变体。Dark and Darker 用「蓝门撤离 vs 红门下潜」提供「落袋 vs 加注」的二元抉择。映射到 pixi-arpg：契约目标不该只是「限时击杀计数」，而应产出可携带的悬赏凭证并触发全图广播，把「打」的收益与「撤」的风险耦合起来。（来源：https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://game.antewise.com/guides/hunt-extraction-guide/ , https://metabot.gg/es_ES/darkanddarker/guides/how-extraction-and-escape-portals-work）
- **新手安全网：ARC Raiders 的免费配装、安全口袋与「贫困循环」**：ARC Raiders 设计总监 Virgil Watkins 说转向搜打撤后把「可接近性」作为核心原则：永久可用的免费配装（no strings attached）、可放任务物品的安全口袋（不撤离也能积累进度）、向连败者倾斜的 Scrappy 材料补给、大量不要求撤离即可推进的任务与 feats/trials；战斗上用长 TTK（满血满盾被先手仍能脱离）、噪音陷阱、无人机与无趴下等设计缓和挫败。Embark CEO 采访（中文摘要）明确说要避免「贫困循环」：我什么都没有→拿刀进场→失败→再试。反面案例是 The Cycle: Frontier：风暴期间无法呼叫撤离，PC Gamer 只给 55 分，批评「在洞穴里干等」；而 17173 也提醒「失败无损失、胜利无奖励，乐趣就荡然无存」——安全网不等于取消风险。（来源：https://kotaku.com/arc-raiders-embark-extraction-virgil-watkins-interview-2000639879 , https://www.gamelook.com.cn/2025/12/585120/ , https://www.pcgamer.com/the-cycle-frontier-review/）
- **品类正在轻量化与去 PvP 化：ARPG 低代码工坊的切入窗口**：2025 年品类从垂直射击走向大众：三角洲行动 DAU 从 4 月 1200 万涨到 10 月 3000 万、暗区突围国庆 DAU 1000 万、和平精英「地铁逃生」5 月 DAU 3700 万；同时出现 PVE 搜打撤（《逃离鸭科夫》上线当日 Steam 国区新品第 1）、去 PvP 的《超自然行动组》和「X+搜打撤」的题材化变体。GameRes 判断未来路线是「门槛更低、玩法更差异化、体验更细分」；机核指出 PVE 搜打撤必须把重心从货币转向物品功能价值与局外建设。对 pixi-arpg 的低代码 ARPG 工坊来说，这是做单人/合作向轻量搜打撤的窗口：不必照搬 PvP 对抗，也能保留搜—打—撤的决策张力。（来源：https://www.gameres.com/forum/t/914785 , https://www.gcores.com/articles/220418 , https://news.17173.com/content/04222025/185707873.shtml）

**可执行参数**

- **单局总时长与计时预警线**：把 bounty 的 5 轮 × 45 秒（225 秒）改为 1 场 180–240 秒的突袭，默认 210 秒（可配 90–420）。剩余 25%（约 50 秒）计时转红并脉冲提示；最后 20 秒停刷普通怪、只刷追猎者；最后 30 秒关闭条件撤离点，只留 1 个常驻撤离点。长局基准为「剩余 10 分钟转红」，即 EFT 20–50 分钟的 20%–50%、三角洲 30 分钟的 33%；短局取 25% 更顺手。（来源：https://senseos.gg/guides/escape-from-tarkov/raid-time-and-day-night/ , https://www.9game.cn/aqtw/10350189.html , https://darkanddarker.wiki.spellsandguns.com/index.php?title=Ruins）
- **撤离读条时长与打断规则**：主撤离点读条 3 秒（可配 1.5–6 秒）：10 秒读条在 30 分钟局里占 0.55%，按 210 秒等比缩放约 1.2 秒，取手感下限 3 秒。读条期间移动超过 1 个身位、受击、或精英/追猎者进入 2 格半径 → 重置为 0；最后 0.6 秒完成锁定不可打断。条件撤离（拉闸/交凭证）改为：交互 1.5 秒启动 + 10–15 秒全图暴露倒计时 + 读条 3 秒。若做「凭证撤离」可提高为 8–10 秒，参考 Hunt 30 秒可争夺读条占其 45 分钟局约 1.1%。（来源：http://game.xiaomi.com/viewpoint/1382733055_1742734800131_16 , https://ntgame.com/delta-force/extraction-guide/ , https://game.antewise.com/guides/hunt-extraction-guide/）
- **背包与安全箱格数**：背包 8 格（可配 4–12）＋安全箱 2 格（可配 0–4）；普通装备占 1 格、高稀有/大型装备占 2 格、悬赏凭证占 1 格且不可入安全箱。安全箱内容在撤离失败时保留，但其中的物品不计入图鉴/首通解锁（对标 Tarkov 安全箱物品仅存活才获 FiR）。参照：EFT 安全箱 4–12 格、三角洲 2–9 格（顶级仅赛季任务）；短局取最小档 2 格，避免「安全箱=无风险」。（来源：https://senseos.gg/guides/escape-from-tarkov/raid-end-statuses/ , https://news.17173.com/content/10012025/191509103.shtml , https://ntgame.com/delta-force/extraction-guide/）
- **阵亡/超时丢失比例与结局判定**：三结局：撤离（背包＋安全箱全留）、阵亡 KIA（背包全丢、安全箱保留）、超时 MIA（同样全丢且保险不返）。轻量 Run Through：在局 <45 秒且未完成任何契约 → 物品保留但金币 -30%（并弹结算解释）。目标撤离率 45–55%（EFT 实测存活 46.3%、阵亡 45.1%）；新手首局给一次「保险返还 50%」。可选：阵亡掉落生成「遗物袋」原地保留 1 局，下一局可拾回 50%。（来源：https://senseos.gg/guides/escape-from-tarkov/raid-end-statuses/ , https://www.9game.cn/aqtw/10350189.html , https://arenabreakout-infinite.com/guides/how-extraction-works/）
- **搜刮读条与容器分档**：普通物资箱 0.8–1.2 秒、精英掉落/契约宝箱 1.8–2.5 秒、首领/核心宝箱 3 秒；读条必须站定，受击或移动即断；读条时显示「暴露 2 格」风险提示。三角洲普通容器约 3 秒、高价值约 10 秒（据检索摘要），按 210 秒短局压缩到 1/4；一局只放 3–5 个可搜容器，避免「搜」吃掉「打」与「撤」。（来源：https://news.17173.com/content/05312026/214534646.shtml , https://ntgame.com/delta-force/extraction-guide/）
- **入场配装与战备门槛**：三档入场：跑刀（0 成本，白装、无恩赐，带出金币 -20%）、标准（押金 100–150 金，推荐带装）、重装（押金 300–400 金，初始 1 条恩赐或词缀加成）。高价值契约区设「战备值」门槛（带入装备估值 ≥150 / 400），对标三角洲 112.5k/187.5k/550k/600k 与潮汐监狱 78 万、Dark and Darker High-Roller 100 金币＋20 级。连败 2 局发 1 张免费跑刀券（ARC 安全网）。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://ntgame.com/delta-force/extraction-guide/ , https://darkanddarker.wiki.spellsandguns.com/index.php?title=Ruins , https://kotaku.com/arc-raiders-embark-extraction-virgil-watkins-interview-2000639879）
- **撤离点数量、类型与开放窗口**：每局 2–3 个撤离点：1 个常驻（开局可用、地图另一侧）、1 个条件（交凭证/拉闸/完成 1 份契约后开启 10–15 秒窗口）、1 个随机（仅普通难度、位置每局变化）。条件点开局 30 秒后才显示、剩余 30 秒关闭；玩家进入撤离点 2 格内时小地图标出并发出 1 秒提示音。对标暗区 37 个条件撤离（5–25 分钟开放、部分仅最后 10 分钟）、三角洲拉闸 3 分钟、Hunt 2.9 后撤离点默认隐藏＋声音提示。（来源：https://arenabreakout-infinite.com/guides/how-extraction-works/ , http://game.xiaomi.com/viewpoint/1382733055_1742734800131_16 , https://game.antewise.com/guides/hunt-extraction-guide/ , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **经济闭环与通胀控制**：目标：每局期望净收益 = 入场成本 × 1.15–1.30；四个回收口：押金 10–20%、装备修理 10%、保险 15%（3 局后返 50%）、黑市手续费 5–8%；不要只靠压爆率，要加「物品经济」出口（高稀有装备分解为词缀/恩赐解锁材料）。监控：平均带出价值、撤离成功率、空手撤离率、连败率、每局净收益/成本比（>1.5 报警）。依据：中金「每小时收入略高于装备损耗」、NGA「赚损比持续为正必通胀」、三角洲「不可能三角」。（来源：http://mp.weixin.qq.com/s?__biz=Mzg2MzYwMjIwMA==&mid=2247492357&idx=1&sn=14419fd5dc78e2516bb9b4626351ca6e , https://ngabbs.com/read.php?tid=42734076 , https://www.gcores.com/articles/220418 , https://news.17173.com/content/10012025/191509103.shtml）
- **风险收益分区与一局空间结构**：一局切三档：外圈低风险（基础金币/药，占约 50% 面积，保证参与不给暴富）、中圈稳定产出（仓库/哨站，占约 35%，需有稳定收益）、核心高价值（悬赏契约目标/首领，占约 15%，需契约或钥匙进入，击杀后全图广播）。高价值点 ≥3 入口、≥2 退路；出生后前 5–8 秒不刷敌、不生成追猎者。白皮书原始参数：24–36 人、35–45 分钟、每 15–30 米一个掩护停顿、出生 10–20 秒内不互瞄；按 210 秒等比缩放。（来源：https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://news.17173.com/content/10012025/191509103.shtml）
- **悬赏凭证的暴露时长与加成**：击杀契约目标后：2 秒全图公告 + 6–10 秒小地图光柱（Hunt Banish 约 3 分钟/45 分钟≈6.7% 局时，210 秒约 14 秒，取 6–10 秒）；凭证占 1 格、不可入安全箱；持有者获得 +15% 金币或移速（Hunt token 暗视 5 秒/125–150m 的轻量版）；撤离成功后凭证才可兑换；阵亡凭证消失（对标 Delta Mandelbrick 不可入安全箱）。（来源：https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://game.antewise.com/guides/hunt-extraction-guide/ , https://ntgame.com/delta-force/extraction-guide/）
- **保险/返还延迟（局外循环）**：保险费用 = 装备估值 15%，阵亡后 3 局（或现实 10 分钟）返还，返还比例 50–80%；被其他目标/玩家拾走或超时 MIA 不返还。对标 Tarkov 的 Jaeger 1–2h / Therapist 6–10h / Prapor 12–20h 返还与领取窗口（1/7/10 天）、Labs 无保险。（来源：https://game.antewise.com/guides/eft-insurance-changes/ , https://senseos.gg/guides/escape-from-tarkov/raid-end-statuses/）
- **新手/连败安全网阈值**：首局：免费保险 1 次 + 免费跑刀券 1 张；连败 2 局：补给 +20%（ARC Scrappy 思路）；前 3 局不刷追猎者、不启用「重金」词缀；本地统计撤离成功率 <35% 时自动降追猎者/精英刷量。反面阈值：ARC 首个 Expedition 500 万仓库门槛造成囤积，不应设置「存钱到 X 才能解锁」式目标。（来源：https://kotaku.com/arc-raiders-embark-extraction-virgil-watkins-interview-2000639879 , https://www.gamelook.com.cn/2025/12/585120/ , https://frvr.com/blog/arc-raiders-dev-says-the-games-first-expedition-created-a-dark-pattern-as-players-hoarded-wealth-but-this-system-will-change/）

### 悬赏契约、商人经济、阵亡掉落与经济闭环（pixi-arpg 搜打撤改造调研）

- **悬赏结算应拆成「保底进展」与「撤离兑现」两段**：Hunt: Showdown 中线索每个 50 赏金（死亡也结算），击杀首领约 100（未撤离也算），但 bounty token（单首领 150，双首领 125/100/75）只有成功撤离才兑现，撤离失败 XP 减半。Tarkov 的每日/每周任务即使完成目标，只要在倒计时内没点 Complete 也会过期作废（无额外惩罚）。映射到 pixi-arpg：击杀悬赏目标先给「保底小奖」（金币/线索），契约主奖励（高稀有装备、声望、信物）放在带出并撤离后才结算。（来源：https://game.antewise.com/guides/hunt-showdown-how-to-make-money/ , https://huntshowdown.fandom.com/wiki/Game_Modes , https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/ , https://senseos.gg/guides/escape-from-tarkov/how-quests-work/）
- **阵亡掉落需要三层保护：安全箱 → 保险 → 免费/低价兜底**：Tarkov 阵亡只保留近战、指南针、臂章与安全箱内容；安全箱不能放武器/弹匣/手雷/背包/胸挂/头盔/夜视仪（1.0 起连弹药也限制），且安全箱带出物品不具 Found-in-Raid。保险按物品价值计费（tarkov.dev 口径：Prapor 21%→18%、Therapist 28%→23%、Jaeger 45%→39%），只在「未撤离且未被拾取」时返还（Prapor 24–36h、Therapist 12–24h），MIA 不返还，赛季角色禁用。ABI 无装备保险，安全箱 2×2=4 / 3×3=9 格且红弹不可入箱。结论：安全箱止血、保险是可购买的再保险、免费低配局是最后兜底。（来源：https://escapefromtarkov.fandom.com/wiki/Insurance , https://escapefromtarkov.party/en/guides/insurance-guide/ , https://timesaver.gg/blog/arena-breakout-infinite-secure-case-guide）
- **撤离是风险定价的总阀门：读条、人数、条件、费用都可调**：Tarkov 标准撤离读条约 7 秒（社区/检索摘要）；付费车撤离 20,000 卢布/人（旧版 5,000）、4–5 人、每局单次、须随身带现金，价格随 Fence 声望约 4×→0.3×；火车按时刻表（Reserve 剩余 16–12 分钟到站、停 7 分钟；Lighthouse 20–15 分钟到站）；还有无背包、红冰镐+伞绳、绿信号弹、合作等条件撤离；Run Through 阈值为 200 点战斗/搜刮 XP 或 7 分钟（否则 FiR 失效）。三角洲改用 3 类撤离点（固定 / 随机绿烟 / 拉闸）+ 入场战备门槛（机密零号大坝约 112,500、机密航天约 187,500、绝密航天约 60 万、潮汐监狱 78 万并需 33 级）。（来源：https://escapefromtarkov.party/en/guides/extraction-types-explained/ , https://news.17173.com/content/10012025/191509103.shtml , https://ngabbs.com/read.php?tid=47436625）
- **「搜刮读条」应与物品价值/容器类型挂钩，而非固定读条**：暗区突围：无限 2025-11-04 更新公告明确「按物品价值高低调整容器搜索耗时，大幅减少低价物品等待」；玩家实测普通容器约 2.25–3.17 秒，高价值物品读条更久（社区称「转一圈半/两圈」），加密保险箱第三方攻略称 12–22 秒 / 手机版需激活 45 秒。Tarkov 搜索时逐件揭示、不可移动/开火，专注技能 +2%/级（精英 +100%，50% 概率秒搜），右臂骨折搜索慢 50%、左臂慢 67%；社区共识是不要「搜干净」，按狗牌→任务/硬通货→胸挂→背包→武器护甲，并预留 1×1/2×1 空格。（来源：https://a.9game.cn/aqtw/11496752.html , https://www.xiaohongshu.com/discovery/item/68bd784d000000001d016c18 , https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://buffget.com/zh-TW/news/arena-breakout-secure-case-guide-composite-vs-standard-2026）
- **商人经济靠「声望门槛 + 价格调节 + 有限供给」三条腿**：Tarkov 1.1.0.0 后支线按忠诚等级（LL）成组 2–4 个解锁，日常/周常随机生成；完成日常 +0.01 商人声望（Fence 0.01–0.05），重掷花卢布并扣声望；商人收购价平均 +25%、售价约 -20%、跳蚤市场手续费 3%→5%。暗区/三角洲则用供给端锁上限：三角洲前 20% 武器只能局内获取；暗区只卖 0–2 级弹药、中高阶靠兑换或局内；ABI 赛季 7 限定普通 T4 / 封锁 T5 带入。结论：商人不应直接出售顶级装备，顶级货架应由声望 + 撤离带出解锁。（来源：https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/ , https://www.gameres.com/907792.html , https://timesaver.gg/blog/arena-breakout-infinite-secure-case-guide）
- **藏身处/工坊是最大的金币回收池，前期回本、后期奢侈**：Tarkov Market 藏身处建造成本指数约 115.6M 卢布（183 天区间 102.9M–125.6M；PvE ×1.25 ≈ 139M，赛季 ×2.04 ≈ 227M），其中 Stash 4 级约 45–52M 占 1/3–45%，所有建筑 1 级约 22–23%、1–3 级约 66–67%（原页 403，来自检索摘要）。KappaGuide 估总成本 40–60M，Lavatory L3 约 18k 卢布/小时，单 GPU 约 20 小时 1 比特币，Medstation L1 两天回本，Solar 省 50% 燃料。1.1.0.0 给许多建筑工程加卢布成本，让「钱」成为瓶颈；0.16.0.0 加 FiR 要求引发争议。三角洲「典藏室」把收益变成不可流转固定资产，是同构设计。（来源：https://tarkov-market.com/economy/hideout , https://kappaguide.com/hideout , https://www.gcores.com/articles/213096）
- **防通胀与防破产必须同时做：软重置 + 兜底资金 + 每周免费装备**：不删档的暗区已运营三年，靠「生产者（跑刀/垃圾佬）养消费者（猛攻哥）+ 交易税 + 局内损耗」回收货币；三角洲靠战备门槛 + 装甲维修 + 清图带不走 + 典藏室回收。Tarkov 赛季角色 4–6 个月重置；ARC Raiders 的 Expedition 约每 8 周自愿重置（需约 $800k 资源投入，保留外观/地图/图鉴/永久技能点与仓库格）；三角洲「转生」把旧货币折算专属点数（社区爆料）。防破产：暗区「备用金/破产补助金」（黑商在信用额度内垫付，收入按 10%–40% 分 4 档自动扣还，社区估算档位约 30 万/90 万/300 万，网传 5 亿上限仅见自媒体）；稳赚模式撤离失败返还 70% 物资价值积分；ABI 玩家报告首次归零一次性给约 100 万 Koen；ARC Free Loadout 无冷却但随机偏弱、无安全格。（来源：https://www.gcores.com/articles/213096 , https://news.17173.com/content/10012025/191509103.shtml , https://screenrant.com/arc-raiders-extraction-shooters-progression-reset-problems/ , https://steamcommunity.com/app/2073620/discussions/0/564793434686310360 , https://www.9game.cn/aqtw/11028573.html）
- **撤离率决定收益平衡线：收益 ≈ 撤离率×带出 −(1−撤离率)×带入 − 消耗**：三角洲玩家复盘：机密大坝约 60 万战备、KD 2.0、撤离率约 58% 时约打平；绝密约 65 万战备、KD 2.4、撤离率约 33% 才盈利；15% 撤离率配 400 万带出约有 90 万/局亏损容忍。Tarkov 常被引用的约 30% 生存率（70% 阵亡，德语类型综述，非官方数据），论坛玩家称前 50 小时撤离率低于 10%。pixi-arpg 若做阵亡全掉，建议普通难度瞄准 40%–55% 撤离率、高难 25%–35%，并用保底线索/击杀奖抬高下限。（来源：https://ngabbs.com/read.php?tid=47436625 , https://www.cannaspiel.de/genre/extraction-shooter-spiele/ , https://news.17173.com/content/10012025/191509103.shtml）
- **悬赏任务板本身是「可刷新、可保底、可锁定」的留存装置**：暗区突围联动「每周悬赏」：每周最多完成 8 个、5 次刷新、每次刷新重置未锁定任务进度（需先锁定）、每刷新 5 次必出最高「暗区难度」、每周五 5:00 重置（官方攻略帖检索摘要）。Tarkov 日常 PMC 5 级解锁、周常 15 级；5–45 级区间约 3,782–10,532 XP、最高约 364,000 卢布、最多 5 件物品、+0.01 声望，46 级以上显著提升；目标类型覆盖交物（128 条目）、到访（120）、击杀（161）、寻找（72）、放置（47）等。对 pixi-arpg：3 选 1 / 可刷新 / 可锁定的契约板能同时承担新手引导与长线目标。（来源：https://forum.cdo.oppomobile.com/read.php?fid=20364&tid=14284624 , https://a.4399.cn/mobile/forum-threadDetail.html?tid=54905142&game_id=207834 , https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/ , https://senseos.gg/guides/escape-from-tarkov/how-quests-work/）
- **新手保护的关键是「失败也有产出」与「低风险起步路径」**：ARC Raiders：Scrappy 按设施等级、对局时长、是否撤离持续产出资源，失败局也有回报；Free Loadout 免费随机套装（武器+弹药、1–2 投掷物、2 医疗包、1 轻盾、固定 Augment）无冷却但背包小且无安全格。Tarkov Scav 局随机装备免费入场，基础冷却约 20–25 分钟（tarkov.dev 25 分钟，KappaGuide 写 20 分钟），情报中心 L1/L2/L3 分别 -15%/-25%/-35%，Fence 声望满可乘 ×0.4，满配 5–8 局/小时；Scav 撤离 +0.01 声望，杀玩家 Scav -0.10。三角洲有装备券与廉价入门枪；ABI 每周免费装备券。（来源：https://gamerant.com/arc-raiders-free-loadout-explained/ , https://screenrant.com/arc-raiders-extraction-shooters-progression-reset-problems/ , https://kappaguide.com/blog/scav-cooldown-strategy , https://escapefromtarkov.party/en/guides/scav-run-guide/）

**可执行参数**

- **悬赏契约板（局外持久化）**：每周期 3 个契约（1 主 2 支），2 次免费刷新 + 第 3 次起花费金币（500 / 1,000 / 2,000 递增），刷新时未锁定契约进度清零、可锁定 1 个，刷新 3 次保底 1 个高难契约，7 天重置一次。契约目标固定 4 类：击杀 X 名精英、带出 1 枚信物、搜索 N 个容器、从指定撤离点撤离。依据暗区每周 8 个/5 次刷新/每 5 次保底/周五 5:00 重置，以及 Tarkov 日/周常的随机生成与重掷扣声望。（来源：https://forum.cdo.oppomobile.com/read.php?fid=20364&tid=14284624 , https://a.4399.cn/mobile/forum-threadDetail.html?tid=54905142&game_id=207834 , https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/ , https://senseos.gg/guides/escape-from-tarkov/how-quests-work/）
- **悬赏奖励两段式结算**：每份悬赏拆「保底」与「兑现」：击杀目标立即给 30% 金币/经验并记 1 点契约进度（阵亡保留 50%）；信物与高稀有装备只有撤离成功才结算。基础价值 100，每多 1 条词缀 ×1.25，剩余时间 <10 秒完成再 +20%。依据 Hunt 线索 50 死也结算、token 75–150 仅撤离兑现、剩余时间每分钟 +4 赏金。（来源：https://game.antewise.com/guides/hunt-showdown-how-to-make-money/ , https://huntshowdown.fandom.com/wiki/Game_Modes , https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/）
- **撤离点数量、读条与条件**：每局 3 个撤离点：A 固定点 7 秒无门槛；B 条件点（无背包 / 未携带某类物品 / 未击杀精英）10 秒；C 限时付费点（开局 2 分钟后开放，20–50 金币或 10% 带出价值，10 秒，单次）。读条须在圈内、受击可打断；读条中全图广播「撤离中」（类比 Hunt Banish 暴露位置）；最后 60 秒全部关闭并判负。（来源：https://escapefromtarkov.party/en/guides/extraction-types-explained/ , https://news.17173.com/content/10012025/191509103.shtml , https://ngabbs.com/read.php?tid=47436625）
- **入场价值 / 战备门槛分档**：按「带入装备估值」设 3 档：普通 0、精英 ≥ 8,000 金币等价（约 2.5× 基础装）、绝密 ≥ 25,000 金币等价（约 4× 基础装，最高档可到 10×），对应掉落品质倍率 1.0 / 1.35 / 1.8、敌人数量或词缀数 1.0 / 1.3 / 1.6。估值必须按装备「回收价」计算，而非系统标价，防止破损装备套利。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://ngabbs.com/read.php?tid=47436625 , https://www.9game.cn/sjzxd/12255365.html）
- **搜刮读条分档与打断**：按品质分档：白/绿 1.2–1.5s，蓝 2.0–2.5s，紫 3.0–4.0s，金 6.0–8.0s，红 10.0–12.0s，保险柜 12–20s。搜索时锁移动与攻击，受击立即打断并保留 50% 进度；金/红物品开始读条时给一次安全确认提示。依据暗区 Infinite 按价值调整搜索耗时、普通容器 2.25–3.17s、加密保险箱 12–22s、手机版加密保险箱 45s 激活。（来源：https://a.9game.cn/aqtw/11496752.html , https://www.xiaohongshu.com/discovery/item/68bd784d000000001d016c18 , https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://buffget.com/zh-TW/news/arena-breakout-secure-case-guide-composite-vs-standard-2026）
- **安全箱规格与禁入清单**：默认 2×2（4 格），通过成就/赛季任务解锁 3×3（9 格）；禁入：武器、护甲、背包、除绷带外的消耗品、最高稀有弹药、悬赏信物（信物必须占背包并随阵亡掉落）。安全箱内物品撤离失败保留，但带「安全箱带出」标记，不能用于悬赏交物（对应 Tarkov 安全箱带出无 FiR）。（来源：https://escapefromtarkov.party/en/guides/insurance-guide/ , https://timesaver.gg/blog/arena-breakout-infinite-secure-case-guide , https://buffget.com/zh-TW/news/arena-breakout-secure-case-guide-composite-vs-standard-2026）
- **保险（可购买的再保险）**：对武器/护甲/背包按当前价值 18%–25% 投保，声望每级 -1.5 个百分点（最低 12%）；返还条件：撤离失败且物品未被拾取（pixi-arpg 可简化 50% 概率或击杀者未带走）；延迟 2 局或 3 分钟后到账，5 局未领取作废；MIA/超时不给；赛季/挑战模式禁用。（来源：https://escapefromtarkov.fandom.com/wiki/Insurance , https://escapefromtarkov.party/en/guides/insurance-guide/）
- **商人声望与货架**：3 名商人（军需官/黑市/工匠），声望 0–5 级：每级解锁 2–4 件商品、买价 -5%/级、卖价 +2%/级（卖出基准价 = 售价 60%）；日常契约 +0.01–0.05 声望，重掷 -0.01；最高稀有装备与红/金弹药不出售，只能局内带出。依据 Tarkov 忠诚度解锁与 1.1.0.0 价格调整、三角洲前 20% 武器 raid-only。（来源：https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/ , https://www.gameres.com/907792.html , https://senseos.gg/guides/escape-from-tarkov/how-quests-work/）
- **金币回收池（sink）比例**：把单局净收益的 40%–55% 设计为可回收：装备维修（每件 15%–30% 价值）、仓库/安全箱扩容（4 级，总成本 ≈ 30 局净收益）、工坊 3 分支各 3 级（安全箱 / 保险折扣 / 商人议价）、交易行税 5%–15%（随次数累进）、周收益软上限（当周最高单局 ×3，超出转不可流转典藏/勋章）。依据 Tarkov 藏身处 115.6M 卢布中 Stash 4 级占 1/3–45%、三角洲典藏室。（来源：https://tarkov-market.com/economy/hideout , https://kappaguide.com/hideout , https://www.gcores.com/articles/213096 , https://news.17173.com/content/10012025/191509103.shtml）
- **破产保护与免费征召**：连续 2 局净亏损或余额 < 基础装成本时触发：① 一次性备用金 = 3–5 次基础装成本，后续收入 10%–40% 自动扣还；② 征召契约免费入场：随机白绿装、无安全箱、无保险，冷却 20 分钟（情报分支 L1/L2/L3 -15%/-25%/-35%，高声望再 ×0.4，可缩到 8 分钟）；③ 前 3 局新手保险免费，首局低烈度 AI 局；④ 每周 5 张免费装备券，周一补满。（来源：https://kappaguide.com/blog/scav-cooldown-strategy , https://escapefromtarkov.party/en/guides/scav-run-guide/ , https://steamcommunity.com/app/2073620/discussions/0/564793434686310360 , https://www.9game.cn/aqtw/11028573.html , https://screenrant.com/arc-raiders-extraction-shooters-progression-reset-problems/）
- **赛季 / 转生软重置**：赛季 6–8 周；赛季结束按声望/最高带出价值折算不可流转点数（保留 20%–50% 货币等价），保留成就、图鉴、外观、永久仓库格/技能点；满声望可主动转生获取 1 个永久槽位；不做强制删档。（来源：https://screenrant.com/arc-raiders-extraction-shooters-progression-reset-problems/ , https://news.17173.com/z/lzyd/content/11212024/105055320.shtml , https://escapefromtarkov.party/en/guides/daily-and-weekly-tasks/）
- **撤离率与收益平衡公式**：平衡式：预期净收益 = 撤离率 × 带出价值 − (1 − 撤离率) × 带入价值 − 消耗。普通难度目标撤离率 40%–55%、高难 25%–35%；用保底线索/击杀奖提供下限（建议 = 带入价值的 20%）。参考三角洲：约 58% 撤离率 + KD 2.0 打平，约 33% 撤离率需 KD 2.4 才盈利。（来源：https://ngabbs.com/read.php?tid=47436625 , https://www.cannaspiel.de/genre/extraction-shooter-spiele/ , https://news.17173.com/content/10012025/191509103.shtml）

### 撤离点设计与局内节奏（悬赏猎人 / 猎杀契约 → 搜打撤）

- **撤离点是『条件 × 代价』的选择矩阵，不是一个出口**：塔科夫把撤离拆成常驻、随机/条件（带 ? 需现场验证）、绿色信号弹、付费 V-Ex（按人付费，攻略站列约 20,000₽/人，4–5 座，单次发车）、钥匙/供电多步、暗语、合作（需 PMC+Scav 同站）、时刻表（装甲列车在剩余 16–12 分钟抵达、停 7 分钟）与中转；三角洲零号大坝 8 点 6 类：固定 10s 读条、随机 50% 出现/开局 10 分钟点亮/仅开 90s、付费 1 万–10 万哈夫币/3–4 名额/30s、拉闸全图警报 3 分钟倒计时 + 到圈等 60s、限重 50/30kg、丢包只留胸挂口袋。共同点：每个出口都用时间、暴露、金钱、负重或前置动作之一作代价。（来源：https://escapefromtarkov.party/en/guides/extraction-types-explained/ , https://www.18183.com/zhxz/8961332.html , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **撤离读条是博弈焦点，必须可打断、可观察、有代价**：ARC 电梯：激活后警报+闪灯 → 约 15 秒到达 → 舱内控制台约 5 秒读条（受击重置）→ 入舱后约 2 分钟自动发车；Raider Hatch 无警报、无倒计时，开启仅 10–15 秒且一次一人。Hunt 撤离读条约 30 秒（社区记录 20–30 秒随版本浮动），敌入圈、队友倒地、离圈会打断或重算。反面证据：白皮书把『读条期间不可移动』列为蹲守四根因之一，三角洲玩家提案要求『闸门常态锁死防提前埋伏 + 左右双闸』。读条应给反制窗口（可移动/可取消/可打断），而不是免费击杀窗口。（来源：https://arcraiders.wiki/w/index.php?title=Extraction_Points , https://www.thegamer.com/arc-raiders-extract-raider-hatch-raider-hatch-key-extraction-tips-guide-how-to/ , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://www.taptap.cn/moment/875091631957607416?group_id=861748）
- **战局节奏由『撤离点逐个关闭 + 广播坍缩』驱动**：ARC 30 分钟战局中撤离点各自带关闭倒计时、越晚剩下的点越热；ARC Orbiter 在剩余 10/5/2 分钟播放由远及近的爆炸声与 Shani 广播，5 分钟起播放紧张音乐；Hunt 45 分钟基础时钟在最后一枚赏金令牌离场后压缩到 5 分钟、归零仍在圈外者死亡；三角洲拉闸全图警报 3 分钟、AZ3 开局 1 分钟锁定辐射源并画出最大扩散圆、开局 10 分钟解锁 1 人丢包撤离。时间压力应是分阶段、可预读、且会改变地图可用选项的。（来源：https://gameinformer.com/review/arc-raiders/consequential-and-worthwhile-multiplayer , https://arcraiders.wiki/w/index.php?title=ARC_Orbiter , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://news.17173.com/content/11142026/222531678.shtml , https://www.18183.com/zhxz/8961332.html）
- **『越晚越热』与提前撤离：让见好就收和再贪一波都成立**：ARC 允许提前撤，但撤离点随时间关闭，最后一个点最危险；Hunt 用放逐（约 3 分钟全图暴露，wiki 称 a little over 3min）+ 两枚令牌 + 回满血把所有人拉向 Boss 点，真正的战斗发生在防守或争夺放逐的窗口；三角洲 GDC 2025 强调整局压力积累到成功撤离时释放。白皮书警告：撤离点离高价值区太近会形成『打热点—立刻撤』的固定路线，把中后期抽空；稳定常驻点要与热点保持路程。（来源：https://gameinformer.com/review/arc-raiders/consequential-and-worthwhile-multiplayer , https://www.gameres.com/912131.html , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **压力要可读、可管理，不要『简单惩罚计时器』**：三角洲 AZ3 官方设计博客主张避免『倒计时归零就失败』的简单惩罚：那会让玩家只在数字变差时才走，改为辐射阶段 + 盖革计数器的可读压力与奖励信号（正文抓取失败，内容来自检索摘要）；GDC 2025 讲压力随进程递增、在撤离成功时释放；白皮书要求末段压力来自可理解规则（撤离时限、天气变化、巡逻、公共事件、关闭条件撤离），而非随机惩罚；ARC 终局把 3 阶改 5 阶、前两阶不增加战斗压力且减少刷怪，用恐惧而非数量施压。（来源：https://store.steampowered.com/news/app/2507950/view/685257749622164416 , https://www.gameres.com/912131.html , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://arcraiders.wiki/w/index.php?title=ARC_Orbiter）
- **蹲守是地图结构问题：四根因 + 反制清单**：白皮书把撤离蹲守归因于单入口、观察位过强、读条期间玩家不可移动、缺少替代路线；反制为多入口撤离区、撤离短时声音暴露、烟雾/掩体、可打断读条、伏击位无补给、巡逻 AI、反观察路线、条件撤离；原则是『允许埋伏，但埋伏必须有成本』。塔科夫社区指出 bi-line 地图（半图出生必须横穿全图）与单通道会固化 spawn→蹲点→撤离循环，建议提供『更安全但对侧』与『更危险但居中』二选一；三角洲玩家提案用公共闸 5 人上限离间联盟、专属闸击杀解锁且常态锁死防埋伏、左右双闸来打散蹲守。（来源：https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://tarkov.community/posts/2821/bi-line-maps-suck-like-lighthouse , https://tarkov.community/posts/11028/replying-to-nikita-x-post-non-trivial-ideas-to-get-rid-of-campers-and-rats , https://www.taptap.cn/moment/875091631957607416?group_id=861748）
- **声音暴露是第二条时钟：枪声与警报会把位置广播出去**：Hunt 官方音频三原则是『可读性、真实、一致』，要求玩家靠听觉回答『是什么/在哪/什么状态』，AI 按 ambient→aware→combat 三级升级并各配一次性提示音；检索摘要记录枪声全图可听、长/中/短弹药响度分级、距离滤波约 0–30m 无 / 30–70m 轻 / 70m 以上强、声速 343m/s、噪音陷阱两段式（alerted→triggered）且乌鸦会朝猎人行进方向飞。白皮书把枪声、警报、Boss 状态、被开箱、尸体作为中期『信息扩散』来源。但 Hunt 的 All Ears 特质因过强被移除——暴露系统要克制。（来源：https://www.huntshowdown.com/news/hunt-audio-readability-realism-and-consistency , https://www.jank.cool/hunt-showdown-is-still-showing-other-extraction-shooters-how-its-done/ , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt）
- **搜/打/撤不可能三角与『安全网』的副作用**：17173 引知乎分析：搜高→玩家不打；打高→搜被压；撤高→没人打，且撤离过多会制造通胀、迫使设计者砍撤离点或加丢包条件，结论是不存在『三高』；业内梗是『暗区没有搜、塔科夫没有打、三角洲没有撤』。三角洲安全箱分 1×2 / 2×2 / 2×3 / 3×3（顶级 3×3 仅赛季任务可得），高价值大红常占 3×3，直接压低死亡成本；毫无安全位的设计（如 Marathon）则制造另一端的紧张。三角洲社区还提出『任何有效击杀都给保底金币，不论是否撤离』来缓和全损挫败。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://thebigbois.com/action/marathon-the-extraction-shooter-that-gets-it-right/ , https://www.taptap.cn/moment/875091631957607416?group_id=861748）

**可执行参数**

- **战局时长与三阶段占比**：建议单局 6–8 分钟，默认 420s：开局 0–20%（0–84s）低压探查，不刷精英、搜刮读条 1.5s；中期 20–75%（84–315s）契约猎杀 + 词缀精英 + 波次事件；末段 75–100%（315–420s）撤离点逐个关闭 + 广播 + 余烬裂隙/追猎者。依据：Hunt 45 分钟→最后一枚令牌离场后压缩至 5 分钟；ARC 30 分钟且 10/5/2 分钟三次广播、5 分钟起音乐；白皮书 35–45 分钟局的三段节奏。本作保留 bountyContracts=5 作为『局内可接契约数』而非 5 个 45 秒轮次。（来源：https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://arcraiders.wiki/w/index.php?title=ARC_Orbiter , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://gameinformer.com/review/arc-raiders/consequential-and-worthwhile-multiplayer）
- **撤离点数量、类型配比与保底**：每局 3 个撤离点（至少 1 个常驻/保底）：1 常驻（距高价值区至少 12–15 秒路程，读条 8–10s）+ 1 随机（50% 出现，开局 60–90 秒后点亮，仅开 60–90 秒）+ 1 条件或付费（开局 120 秒后解锁）。单机不设『合作撤离』，可改写为『双契约信标撤离』（同时持有 2 份契约可启用）或删去；『丢包撤离』作为常驻点的低配/止损变体。依据：零号大坝 8 点 6 类；塔科夫多类型；白皮书六类且强调撤离点不可对称。（来源：https://www.18183.com/zhxz/8961332.html , https://escapefromtarkov.party/en/guides/extraction-types-explained/ , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **撤离读条时长、暖机、打断与冷却**：站圈 1.5 秒暖机防误触 → 8 秒读条；读条中移速 -50%、可主动取消（回退 50% 进度）、受击打断并清零、出圈清零；中断后该撤离点 10 秒冷却；读条每 2 秒发一次声呐脉冲（小地图约 1.5 屏、持续 8 秒）。对照：零号大坝固定点 10s/付费 30s/拉闸电梯到圈等 60s；ARC 约 15s 到达 + 5s 内控台（受击重置）+ 2 分钟自动发车；Hunt 读条约 30s（社区 20–30s）。白皮书明确『读条期间不可移动』是蹲守根因，故保留可移动与可取消。（来源：https://www.18183.com/zhxz/8961332.html , https://arcraiders.wiki/w/index.php?title=Extraction_Points , https://www.thegamer.com/arc-raiders-extract-raider-hatch-raider-hatch-key-extraction-tips-guide-how-to/ , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **撤离点关闭排程（越晚越热）**：开局 3 个点全部可见（随机点显示『?』）；在战局 60% / 80% / 92% 时间点（420s 局对应 252s / 336s / 386s）依次关闭随机点 → 条件/付费点 → 常驻点，常驻点保留到最后 15 秒；小地图显示每个点关闭倒计时，关闭前 20 秒闪红。对照：ARC 各撤离点不同时间关闭、越晚剩下的越热；Hunt 末段 5 分钟坍缩；白皮书以撤离时限、天气、巡逻、公共事件、关闭条件撤离施压。（来源：https://gameinformer.com/review/arc-raiders/consequential-and-worthwhile-multiplayer , https://arcraiders.wiki/w/index.php?title=Extraction_Points , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **随机撤离点：概率/解锁/窗口/信号**：每局 50% 概率生成；按比例换算为开局后 60–90 秒点亮；单次开放 90 秒后直接关闭；不刷在核心热点 20 秒路程内；出现时全图只广播一次并伴随绿色烟雾/光柱等场景信号（可被侦察确认）。来源：零号大坝水泥厂南侧、游客中心南侧（50%、开局 10 分钟点亮、单次 90 秒）；塔科夫以绿色烟雾/信号弹作为随机点视觉提示。（来源：https://www.18183.com/zhxz/8961332.html , https://escapefromtarkov.party/en/guides/extraction-types-explained/）
- **付费撤离：定价、名额与读条**：建议费用 = 当前背包估值 × 10%（向上取整，最低 200 金币、封顶 2000），按难度档位 ×1/×2/×4；单机每局限 1 次、名额 1–2；缴费后读条 30 秒、不限负重；点位选在掩体多、远距离架枪位少的隐蔽处。对照：零号大坝付费点常规 1 万/机密 4 万/终夜 10 万，名额 4/3，缴钱后 30 秒撤离；塔科夫 V-Ex 按人约 20,000₽、4–5 座、单次发车。（来源：https://www.18183.com/zhxz/8961332.html , https://escapefromtarkov.party/en/guides/extraction-types-explained/）
- **条件撤离：拉闸/开关的广播与开启窗口**：拾取『闸刀/契约信标』后触发全图警报（文字 + 声效）与 120–180 秒倒计时；对应撤离点开启 90–120 秒；每局可拉 1–2 次；拉闸点与撤离点分处地图两端，强制跑图；闸门常规状态锁死，杜绝提前埋伏（社区提案）。对照：零号大坝拉闸全图警报、3 分钟倒计时、到圈等 60 秒、常规 2 次/机密 1 次；AZ3 反应堆东/西二选一由辐射原点决定，两处开关分别在控制室与员工食堂；塔科夫 D-2 拉闸 4 分钟窗口 + 警报。（来源：https://www.18183.com/zhxz/8961332.html , https://news.17173.com/content/11142026/222531678.shtml , https://escapefromtarkov.party/en/guides/extraction-types-explained/ , https://www.taptap.cn/moment/875091631957607416?group_id=861748）
- **限重与丢包撤离**：常驻点增加『轻装』判定：常规负重 ≤ 50kg / 高难 ≤ 30kg 时 10 秒读条，超重则读条 ×2 或不可用；『丢包撤离』保留 1–2 个安全格与口袋，丢弃背包其余物品，10 秒读条，放在最隐蔽、室内狭窄、远距架枪难覆盖的点位，作为满载但时间不足时的止损选项。对照：零号大坝坝顶 50kg/30kg、10s；丢包隧道只留胸挂口袋、10s、终夜 10 分钟后解锁；AZ3 石棺后丢包撤 1 名额、开局 10 分钟解锁。（来源：https://www.18183.com/zhxz/8961332.html , https://news.17173.com/content/11142026/222531678.shtml）
- **契约完成后的公开暴露（放逐结构）**：完成 1 份契约（击杀 bountyTargets 个精英）后：回血 30–50%；掉落 1 枚可带出的『赏金信物』（带出结算 ×2–×3）；全图广播 5 秒并将玩家暴露 20–30 秒（不是整局）；同时解锁 1 个条件撤离点。对照：Hunt 放逐约 3 分钟暴露（wiki『a little over 3min』，第三方 ~200 秒未证实），完成给 2 枚 token + 回满血，持牌者全程地图显形；白皮书要求 Boss 死亡可被其他人感知以引发第三方争夺。（来源：https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **终局广播、音乐升压与压力来源**：战局剩 120s/60s/30s 三次广播（文字 + 音效 + 时钟变红/心跳），60s 起音乐升压；剩 120s 刷新 1 只带词缀的『追猎者』精英沿撤离路线巡逻，剩 30s 再刷 1 只；不在 0 秒直接全图秒杀（可参照 Hunt 归零仍在外死亡，或 ARC 的 30 秒终局宽限 / 临关闸前激活可续命——见检索摘要）。对照：ARC 10/5/2 分钟播报、5 分钟起音乐、Orbiter 清场；Hunt 45→5 分钟。（来源：https://arcraiders.wiki/w/index.php?title=ARC_Orbiter , https://arcraiders.wiki/w/index.php?title=Extraction_Points , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt）
- **反伏击 AI 与滞留惩罚（单机版蹲守治理）**：撤离圈 15m 内不刷普通宝箱与高价值交互物；撤离点 2–3 个入口、1 条高危捷径 + 1 条低危绕路；玩家在圈内滞留 >12s 且未读条 → 标记『伏击者』，20s 后 1 只带迅捷/铁拳词缀的精英从最近入口进场（进场前 1.5s 预警）；读条中断 10s 冷却；伏击位附近不设补给点。对照：白皮书蹲守四根因与『埋伏必须有成本』；三角洲提案『专属闸常态锁死防提前埋伏 + 左右双闸』；塔科夫社区『滞留者有声/被 AI 追猎』提案。（来源：https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://www.taptap.cn/moment/875091631957607416?group_id=861748 , https://tarkov.community/posts/11028/replying-to-nikita-x-post-non-trivial-ideas-to-get-rid-of-campers-and-rats）
- **安全箱与阵亡掉落**：安全箱固定 1–2 格，只收『小件』（不可放武器与 3×3 级高价值物）；阵亡掉落背包其余全部；成功撤离才结算金币与装备。对照：三角洲保险箱 1×2 / 2×2 / 2×3 / 3×3（顶级 3×3 仅赛季任务），高价值『大红』常占 3×3；ARC 仅 1–2 件安全袋。安全箱越大，撤离博弈越弱。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://gameinformer.com/review/arc-raiders/consequential-and-worthwhile-multiplayer）
- **声音暴露半径（作用于 AI 感知）**：复用白皮书距离段：近战 15m、中程技能 35m、远程 80m、大招 80m 的声呐半径，小地图显示 2 秒波纹；潜行/静步 -50%；撤离读条固定 10m 脉冲每 2s。单机无真人，只驱动 AI 追猎者与伏击者寻路；不建议做 Hunt 式『全图可听』。依据：Hunt 官方音频『可读性/真实/一致』三原则（听到即可判断是什么/在哪/什么状态），社区记录的 0–30m 几乎无滤波、30–70m 轻度、70m 以上强滤波与 343m/s 声速延迟。（来源：https://www.huntshowdown.com/news/hunt-audio-readability-realism-and-consistency , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://www.jank.cool/hunt-showdown-is-still-showing-other-extraction-shooters-how-its-done/）

### 中文语境下的搜打撤实践与玩家认知

- **玩家心智模型已是「带→搜→打→撤」四环节，而非三字诀**：机核对《逃离塔科夫》的拆解指出多出的「带」（局外配装/下注）决定压力下限：带得越多，击杀机会越大、死亡损失越大，压力只在撤离时释放。3 楼猫进一步概括为「局内带出→局外成长→带入影响局内」的双循环与「峰终时刻」。暗区突围玩家攻略把黄金法则写成「活着撤离 > 搜刮物资 > 击杀敌人」。黑话体系已经固化：鼠鼠/跑刀/猛攻/老六/摸金/大红/免保/白给/丢包撤/堵桥/卡战备/坐牢。对 bounty 的启示：通关判定必须从「杀够 3 个精英」改为「带出才算数」。（来源：https://www.gcores.com/articles/219292 , https://game.3loumao.org/387545404 , https://news.17173.com/content/10012025/191509103.shtml , https://gl.ali213.net/html/2026-6/1781437.html）
- **搜刮读条被理解为「风险窗口」：定身 + 有声 + 可打断**：塔科夫容器/尸体物品默认隐藏，需逐件搜索，搜索时角色站定、不能开枪也不能移动；搜索速度主要看注意力，搜索技能每级约 +1%、满级约 +50% 且可同时搜两个容器；右臂骨折搜索慢 50%，左臂慢 67%。社区总结「三个最容易被杀的瞬间」：翻尸体、开容器、打药。暗区保险箱读条约 12–18 秒（电子型 15–22 秒，第三方攻略口径），开箱金属声 20–30 米可闻，中途取消箱子即被标为「已搜索」。三角洲把流程简化成开箱即见、但高价值物品确认更久、密码箱解谜。NGA 对「开箱子读秒」的争论给出正反两面：嫌拖沓，但也认可它能防偷箱、后期可加速。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://news.17173.com/content/10012025/191509103.shtml , https://bittopup.com/zh/article/Arena-Breakout-Encrypted-Safes-33-Guide-Season-4-Route , https://ngabbs.com/read.php?tid=47319493&rand=825）
- **安全箱 + 保险 + 低保构成死亡惩罚的「泄压阀」，但格数付费化会被认作隐蔽 P2W**：安全容器尺寸是核心成长线：塔科夫 Alpha 2×2(4 格) 起步、Kappa 3×4(12 格) 需完成 The Collector；三角洲四档 1×2 / 2×2 / 2×3（付费赛季）/ 3×3（赛季任务，金枪客任务要求 75 万战备且限时）；暗区新手免费仅 2 格。保险：塔科夫三商人约 0.18–0.45× 装备价值、返还 1–20 小时不等，MIA、被他人带出、消耗品/弹药/近战不赔；暗区投保约 8–12%（跨赛季有 5–8% 与 15–20% 两种口径），热门区实际回收率约 20%、低价值套装可达 70%。游戏寿司指出安全箱多出的格子等于「买一份保险→抬高带出下限→间接增加产出」，是包装成「战术选择」的数值付费。（来源：https://gamesushi.cn/article/27e3dd3b-c219-808c-9344-e26fe214e028?theme=next , https://m.huxiu.com/article/4844530.html , https://news.17173.com/content/10012025/191509103.shtml , https://takefu.cn/wz/dtgl/6757.html）
- **撤离点是中文社区最大痛点与炎上源**：2025 年 10 月《三角洲行动》给撤离点加「5 人超载限制」，B 站公告下评论飙至 55.5 万条，玩家发起 10 月 10 日罢游，社区总结为「搜又搜不到、打又打不赢、撤又撤不走」（检索摘要）。2026 年新图因「全图对角撤离 + 天然架枪位」被批「撤离点变坟场」，跑刀仔「十把里八把」被蹲。地图设计白皮书给出的准则是：撤离点要「可靠到足以制定计划，又危险到不能视为免费结算按钮」，倒计时应有声音暴露且可中断，并用多入口、软遮蔽、替代路线、巡逻 AI 做反蹲。玩家诉求是「半区对角撤离」与核心区专属拉闸。（来源：https://ngabbs.com/read.php?forder_by=postdatedesc&page=6&tid=45277835&rand=55 , https://www.163.com/dy/article/KBHD7JS9051481US.html , https://news.17173.com/content/06122026/160259792.shtml , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **撤离点条件已形成清晰类型学：常规 / 拉闸 / 限时 / 限重 / 付费 / 丢包 / 随机**：三角洲（检索摘要，萌娘百科页面抓取为空）：常规撤离站 10 秒；拉闸后 3 分钟倒计时（零号大坝工业电梯，普通可拉 2 次、机密 1 次）、双闸 5 分钟；限重 50kg（机密 30kg）；付费撤离 1 万/4 万/10 万哈夫币、站 30 秒离开重置；丢包撤必须先丢背包，大坝类地图 1 人撤出即关；每局最多撤出 3 支小队 + 1 名丢包玩家。渡尘墟：轻装撤离 ≤10 斤、付费撤离 2000 货币、界碑/限时点易被蹲。塔科夫分常规、条件、随机、固定四类，撤离窗约占总时长 15%。（来源：https://zh.moegirl.org.cn/zh-hans/%e4%b8%89%e8%a7%92%e6%b4%b2%e8%a1%8c%e5%8a%a8/%e5%9c%b0%e5%9b%be , https://news.17173.com/content/07132026/131550743.shtml , https://gtx950l.github.io/tarkov-encyclopedia/entries/raid-flow/ , https://www.gcores.com/articles/219292）
- **经济闭环受「不可能三角」约束，健康线是时均收入略高于装备损耗**：3 楼猫总结的「不可能三角」：不删档、物价正常、搜刮体验好三者最多取二——暗区选「不删档+稳定物价」牺牲搜刮体验（打工感），三角洲选「不删档+好搜刮」牺牲物价（大产大销）。健康状态被定义为「玩家时均收入略高于装备损耗成本」。通胀根源是货币超发（官方回收价、活动奖励），不是爆率；交易行约 13% 手续费、装备耐久/修理、限购、任务消耗是主要回收口；调控应「让玩家难以察觉」，否则每次暗改都会透支信任。（来源：https://game.3loumao.org/387545404 , https://game.3loumao.org/890097755 , https://www.sohu.com/a/1042927394_122678797 , https://sspai.com/post/105227）
- **动态爆率/补偿与「养蛊经济学」：能促留存，也可能击穿信任**：三角洲按玩家撤离数、击杀数、资源获取数调整当局爆率（某项偏少则调高，多次成功带出则下调高价值物资爆率），匹配采用 SBMM+ELO 并参考 K/D、撤离率、开局战备，被玩家称为「菜有奖励，强有惩罚」；高价值图设战备门槛（潮汐监狱 78 万）、进图前凑门槛叫「卡战备」。社区批评「破产—跑刀—攒钱—猛攻—再破产」循环与不透明爆率让玩家从与对手博弈变成与系统博弈（VGO/NGA，检索摘要）。游戏寿司警告：玩家一旦怀疑撤离失败源于数据干预，信用体系会瞬间崩塌。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://www.vgover.com/news/232854 , https://gamesushi.cn/article/32b3dd3b-c219-80f7-954d-fdad06d774db）
- **破产保护是一套组合拳，不是单一机制**：三角洲的组合：安全箱保底、制式装备券、彩蛋点（井盖/鸟窝）给边缘玩家「得吃」、以及国际服 S11 实装的战备支援金（新账号初始 100 万哈夫币、老账号最低 110 万、上限 300 万；升级 +1 万、杀 AI +7000、杀干员 +13000、带出每 100 价值 +1 且单次上限 2 万；撤离后自动抽 20% 收益还款、无利息；预设套装初级约 10 万、中级约 30 万）。塔科夫用 SCAV 模式（免费随机配装、中段进场）给破产者再就业；暗区有伪装潜入/游荡者与跑刀（单局成本 <5 万 vs 猛攻 100–300 万）。（来源：https://news.17173.com/content/09112026/170915387.shtml , https://www.gcores.com/articles/219292 , https://www.9game.cn/yinghuotuji/12129294.html）
- **直播/短视频适配来自悬念结构，但搜刮段与避战最优解是赛事化硬伤**：主播赛事数据：陈泽杯 S1 最高同时在线 211 万、21 次登抖音热搜（7 次第一）、冠军奖金 110.3 万、选手合计涨粉约 430 万；S2 累计观看 1.5 亿人次、峰值 277.1 万、26 个热搜（16 个进主榜 TOP10）、万人场馆几乎满座。看点来自「单人三排猛攻」、最后三分钟 17 杀逆转、半场开香槟、解说像说相声。短视频爆点集中在读条最后时刻、撤离倒计时剩 3 秒狂奔、9 格大红塞不进 2×2 安全箱「算微积分」、堵桥/背刺/翻车。但赛事化有结构性短板：视觉焦点弥散（「看人捡垃圾 20 分钟，最后死于不明冷枪」）、「想赢就得怂，想爽就会死」、按物资计分受出金概率干扰，需用规则（单人三排、寻找魔王、投票复活）强制交战。（来源：https://m.huxiu.com/article/4819286.html , https://www.chuapp.com/article/291493.html , https://m.huxiu.com/article/4844530.html , https://gamesushi.cn/article/32b3dd3b-c219-80f7-954d-fdad06d774db , https://www.sina.cn/news/detail/5240681983377921.html , https://www.xiaohongshu.com/discovery/item/6a57501400000000060204e0）
- **课堂/演示已有成熟的「最小闭环」参数样板，可直接映射到低代码工坊**：北航软工团队项目「杰后余生」：三局制、黑市整备、背包 3→6→9 格、常规撤离（倒计时后半段开放）与丢包撤离、Bot 开局冻结 5 秒、12 个自动化测试。掘金《雾林行动》：按住 E 约 0.9 秒搜刮（移动/治疗/换弹不推进）、撤离累计 6 秒（离开/翻滚清空）、第二撤离点 60 秒后开放、单局 8–12 分钟、13/19/24 敌人、奖励公式 success ? value + 200 + kills*40 + (quest ? 1200 : 0) : 0。开源 tarkovlike：站定 1 秒搜刮、绿圈 5 秒撤离（离开缓慢回落）、轻装/标准/重装 0/15k/45k 入场费、背包 18 格、5 张 JSON 数据表。白皮书建议商业化单局 35–45 分钟并给出遥测清单（撤离成功率、各撤离点使用率、单位时间带出价值、钥匙房开启率）。（来源：https://www.cnblogs.com/outstanding-youth/p/20672484 , https://juejin.cn/post/7686283257302925338 , https://github.com/xiaoyu821/tarkovlike-mobilell , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , http://mp.weixin.qq.com/s?__biz=MzI4OTUyNjQwNg==&mid=2247541891&idx=1&sn=c470acf97de7970ec418aecdd5cd5652）

**可执行参数**

- **搜刮读条时长（普通容器 vs 高价值容器）**：演示工坊按 1:5 缩放现实游戏：普通物资箱 0.8–1.2s、武器/精英箱 1.5–2.5s、悬赏保险箱 3–4s；读条期间移速×0、不可攻击，受击/移动打断（普通箱保留 50% 进度或清零，高价值箱清零）。依据：塔科夫逐件搜索且站定不能动；暗区保险箱 12–18s（电子 15–22s）过重，不适合 2–3 分钟一局的 ARPG；开源/学生原型 0.5–1s（普通）、1s 搜刮已成惯例。可配「搜索加速」成长：每级 +1%、满级 +50% 并可同时搜两个容器（塔科夫模型）。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://juejin.cn/post/7686283257302925338 , https://github.com/xiaoyu821/tarkovlike-mobilell , https://bittopup.com/zh/article/Arena-Breakout-Encrypted-Safes-33-Guide-Season-4-Route）
- **撤离读条时间**：常规撤离点 5–6s（离开范围/受击/翻滚清空，范围内普通移动不清空）；拉闸撤离 30s 倒计时（按三角洲 3 分钟=180s 缩放约 1/6），倒计时全图可见可中断；演示模式首局可给 3s。依据：塔科夫百科强调撤离读条要留余量；三角洲常规站 10s（检索摘要）；原型取 5s/6s 已成事实标准；《雾林行动》用向内收缩椭圆 + 6s 累计，离开/翻滚清空。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/raid-flow/ , https://juejin.cn/post/7686283257302925338 , https://github.com/xiaoyu821/tarkovlike-mobilell , https://zh.moegirl.org.cn/zh-hans/%e4%b8%89%e8%a7%92%e6%b4%b2%e8%a1%8c%e5%8a%a8/%e5%9c%b0%e5%9b%be）
- **单局时长与四段节奏比例**：按塔科夫 15% 抢点 / 45% 搜刮 / 25% 收尾 / 15% 撤离窗 的比例映射：演示单局 120–180s（bountySeconds 从 45 提到 120/180），即 18–27s 进图 / 54–81s 搜刮 / 30–45s 收尾 / 18–27s 撤离窗；硬核可到 300s。撤离窗开始用全图警报 + UI 变红提示。依据：塔科夫 20–50 分钟战局与撤离窗约占 15% 时长；白皮书建议 35–45 分钟为商业化基准；学生项目 5–12 分钟为可玩下限。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/raid-flow/ , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://www.cnblogs.com/outstanding-youth/p/20672484）
- **安全箱格数、获取与内容限制**：起始 2×2=4 格，局外成长到 3×3=9 格（对齐塔科夫 Alpha 4 格→Kappa 12 格、三角洲 1×2→3×3 四档、暗区新手 2 格）；只能放 1 格小件与贵重物，不能放武器/大件；局内可把背包物品转入，每次操作 0.5s 并短暂定身。工坊场景不要用付费卖格数（易被认作隐蔽 P2W），改用契约评价/声望解锁；给出「2×2 塞不下大红」的抉择事件。（来源：https://gamesushi.cn/article/27e3dd3b-c219-808c-9344-e26fe214e028?theme=next , https://news.17173.com/content/10012025/191509103.shtml , https://m.huxiu.com/article/4844530.html）
- **保险费率、返还与免责条款**：进场前可对带入装备投保，费率 10%（可调 8–15%）；阵亡且未被回收则 1 份契约后通过邮件/仓库返还；不保消耗品、弹药、近战武器、安全箱内物品；超时未撤（MIA）不赔；高档护甲/武器才值得投（低于约 3 局收益的装备不保）。依据：塔科夫三商人约 0.18–0.45× 价值、返还 1–20h；暗区约 8–12%（跨赛季 5–8% / 15–20% 口径并存）；暗区热门区实际回收率约 20%，低价值套装约 70%——演示可用「保险返还概率」按 50–70% 做随机返还。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/raid-flow/ , https://takefu.cn/wz/dtgl/6757.html , https://news.17173.com/content/10012025/191509103.shtml）
- **撤离点条件类型与对应数值**：每局开放 2 个撤离点：1 个常规 + 1 个随机/条件；条件示例——轻装撤离（背包已用格 ≤40%，对应渡尘墟 10 斤与三角洲 50kg）、付费撤离（50–200 金币，视作 1 万–4 万哈夫币的缩放）、丢包撤离（清空背包立即撤，1 次/局）、拉闸撤离（清场后拉闸，30s 倒计时）。不要设「撤离名额上限」（三角洲 5 人超载教训）。（来源：https://zh.moegirl.org.cn/zh-hans/%e4%b8%89%e8%a7%92%e6%b4%b2%e8%a1%8c%e5%8a%a8/%e5%9c%b0%e5%9b%be , https://news.17173.com/content/07132026/131550743.shtml , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **破产保护与「战备支援金」模型**：照搬三角洲战备支援金并等比缩放：资金阈值 200 金币触发；贷款/支援上限 = 5 套入门装备（约 1000 金币）；额度增长——行动等级 +1% 上限、击杀精英 +1 张装备券、带出每 100 价值 +1 额度且单次封顶 200；撤离后自动从收益扣 20% 还款、无利息；预设套装分「初级/中级」（约 10 万/30 万哈夫币 → 约 40/120 金币）；同时保留 0 成本「跑刀入场」。（来源：https://news.17173.com/content/09112026/170915387.shtml , https://news.17173.com/content/10012025/191509103.shtml）
- **交易税/手续费与金币沉没点**：卖出手续费 10–13%（建议 10%）、词缀刷新/重随收 20–50 金币、入场登记费按战备价值分档（如 3%/5%/8%）、装备耐久修理费 5%/局；限购与每日补货作为调节阀。目标是让单局期望「收入 ≈ 1.1–1.3× 装备损耗」，避免通胀与「越玩越穷」。依据：NGA 交易行手续费约 13%、搜狐称 S9 对低价值杂物降税、高价值稀有物资升税；鸭科夫高上架费与双倍下架费。（来源：https://game.3loumao.org/890097755 , https://www.sohu.com/a/1042927394_122678797 , https://sspai.com/post/105227）
- **死亡惩罚梯度与战斗/避战收益倍率**：阵亡损失：带入装备（可保险）+ 背包全部搜刮物 100%，安全箱与仓库保留；设 15 秒/1 局轻量复活或下局带出补偿，控制「一局损失 ≤ 总资产 15%」。战斗收益设为同时间搜刮收益的 3–5 倍（GDC 2025 三角洲数据），让精英悬赏目标成为必须争抢的高价值点；同时保留跑刀路线（单局成本 ≤ 总资产 5%）。（来源：https://www.gameres.com/912131.html , https://game.3loumao.org/387545404 , https://m.huxiu.com/article/4844530.html）
- **读条加速与「双开」成长**：词缀/恩赐给读条加速 -20% / -40%（不要超过 -50%，否则风险窗口失效）；终极条目可给「双开」：可同时搜索两个相邻容器但噪音半径 +50%。同时给负面：受伤状态（如「右臂骨折」）读条 -50%，对应塔科夫右臂 -50%/左臂 -67% 的设计。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://news.17173.com/content/10012025/191509103.shtml）
- **动态爆率/连败补偿与透明度**：可加「保底」：连续 2 局撤离失败后，下一局高价值容器产出概率 +20%、首杀精英必掉 1 件高稀有物；连续成功 3 局后回落。但必须在规则面板明确写出数值（工坊可见），不做暗改——三角洲动态爆率虽有效，但社区把不透明爆率称为「养蛊经济学」。（来源：https://news.17173.com/content/10012025/191509103.shtml , https://gamesushi.cn/article/32b3dd3b-c219-80f7-954d-fdad06d774db , https://www.vgover.com/news/232854）
- **出生保护与撤离点空间约束**：出生后 3–5 秒无敌/不刷怪（北航项目 Bot 开局冻结 5 秒、三角洲出生 10–20 秒不得被架）；撤离点不进入出生点视野、与高价值区保持距离、至少 2 个进入方向与软掩体；撤离路线每 15–30 米给一次掩体停顿。（来源：https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://www.cnblogs.com/outstanding-youth/p/20672484）
- **演示/直播节奏与传播数据参考**：演示局压到 60–180 秒、高光节点控制在每局 2–3 个（读条压秒成功、撤离倒计时 <3 秒、安全箱刚好塞满、大红带出）；参考陈泽杯「单人三排、按击杀计分」的造看点思路，可在演示模板内置「挑战规则」层（如限定词缀 + 按带出价值计分）而非只做开放沙盘。直播数据参考：S1 峰值 211 万、S2 峰值 277.1 万/1.5 亿人次。（来源：https://m.huxiu.com/article/4819286.html , https://www.chuapp.com/article/291493.html , https://m.huxiu.com/article/4844530.html）
- **学生/开源原型的「最小可行参数」**：若做课堂演示或快速原型验证，可直接采用：单局 8–12 分钟（演示缩到 2–3 分钟）；1 次搜刮 0.5–1s；撤离 5–6s；2 个撤离点（第二个 60s 后开放）；背包 6×4 或 18 格；稀有度权重 普通 60 / 稀有 30 / 史诗 9 / 传说 1；入场费 0 / 15k / 45k 三档；失败奖励 0，成功 = 带出价值 + 200 + 击杀×40 + 委托 1200。（来源：https://github.com/xiaoyu821/tarkovlike-mobilell , https://juejin.cn/post/7686283257302925338 , https://www.cnblogs.com/outstanding-youth/p/20672484）

### 搜刮读条、战利品容器、背包与安全箱（悬赏猎人 / 猎杀契约 搜打撤改造）

- **搜刮读条由「心流单元 + TTK」锚定：5 秒搜寻 + 2 秒鉴定**：机核对《三角洲行动》的拆解指出，读条本质是「搜容器」与「排除风险」的注意力二选一：5 秒来自工作记忆 3–5 秒与「5 秒是维持心流的最小策略单元」；2 秒鉴定锚定 FPS 的 TTK（1–2 秒），鉴定期间玩家完全被动，且物品越稀有/越贵鉴定越久。容器必须散落分布，玩家在容器间移动本身也在暴露信息。可复用默认值：单次搜刮总窗口 4–8 秒，普通箱 2–4 秒、顶级箱 6–8 秒。（来源：https://www.gcores.com/articles/202922 , https://news.17173.com/content/09152026/145821647.shtml , https://www.taptap.cn/moment/681590037703295926）
- **逐件显形是塔科夫的标志性节奏：约 2 秒初始延迟 + 每件 1–2 秒随机，可被技能与骨折改写**：EFT 容器内物品先遮蔽，需逐件搜索显形，期间原地不动、不能开枪。社区/SPT 模组口径：约 2 秒初始 Searching 延迟，之后每件约 1–2 秒随机（官方不公布常数）。Search 技能每级 +1%（满级 +50%），实际速度主要由 Attention 决定，满级 Elite 可同时搜 2 个容器且开箱即全显。右臂骨折/毁损搜索慢 50%，左臂慢 67%。玩家策略固定为：先小后大（狗牌→口袋/胸挂→背包）、出发留 1×1 与 2×1 空格、不在原地整理背包。（来源：https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://sns.oddba.cn/195927.html , https://github.com/moon11yy/LootSearchSpeed , https://github.com/gadjed/Quick-search-SPT-mod）
- **高价值容器读条被拉长到几十秒：暗区 S13 机密保险箱 45 秒 + 解码器 + 30 秒优先拾取**：官方版本解读与玩家实测：暗区突围 S13 将机密保险箱开启时间由 60 秒调整为 45 秒，并取消部分上锁房间的 1 分钟保护（官方公众号抓取遇验证墙，来自检索摘要）。非钥匙房保险箱需先安装解码器，安装后 45 秒可开始搜，安装者获 30 秒优先拾取权（TapTap 帖证实）。免保统一 45 秒倒计时并换大型保险柜；体验服爆料：高级武器箱需攻击 2 次解锁、高级文件箱需对红标 3 次或读满进度条。社区实测「越贵转圈越久」：普通大金约转一圈半、顶级物品转满两圈。（来源：https://www.taptap.cn/moment/681590037703295926 , http://mp.weixin.qq.com/s?__biz=Mzg5MzY0NTYyNA==&mid=2247556120&idx=2&sn=b3479e42c657f9bcf88f4bf799b98737 , https://www.xiaohongshu.com/discovery/item/68bd784d000000001d016c18 , https://news.17173.com/content/03242026/150444665.shtml）
- **容器格数/档位本身就是战利品语言：3×3 才出大红，档位提高概率但不保底**：三角洲与暗区玩家总结：容器内最大格子尺寸决定出货上限——保险柜 3×3 才出坦克模型/名画，服务器 3×3 才出超算；3×4/3×3 大红只有 3×3 安全箱装得下；多数小于 3×3 的容器（保险箱除外）可跳过。三角洲高价值容器数量固定（零号大坝 2 大保 + 2 黑客终端、航天基地 5 大保 + 4 黑客终端）。ARC Raiders 官方 Wiki 把容器分三档（无/黄/红），高档只提高概率不保底，且同一容器在不同区域、锁房、夜战下掉不同池，应视为位置相关的「动态池」。（来源：https://arcraiders.wiki/wiki/Containers , http://mp.weixin.qq.com/s?__biz=MzcwOTMyNjg4NQ==&mid=2247483929&idx=1&sn=14cc112956ae1278f29546edc73f87dc , https://news.17173.com/content/05312026/214534646.shtml , https://news.17173.com/content/03242026/150444665.shtml）
- **安全箱是「容量阶梯 + 类别禁令 + 获取门槛」的三重设计**：EFT：Alpha 2×2(4) → Beta 3×2(6) → Epsilon 4×2(8) → Gamma 3×3(9，版本专属，后续 The Unheard 也含) → Kappa 3×4(12，Collector 任务)；枪械本体、护甲、背包、弹药/投掷物等不可放；箱内物品死亡保留但失去 FIR、不能上跳蚤市场。三角洲：2×1(2) → 2×2(4) → 2×3(6) → 3×3(9)，3×3 靠赛季任务链（或约 180 万合金），赛季结束过期；2×3 大红只有 3×3 装得下。ARC Raiders：安全口袋 1/2/3 格，免费装载没有安全口袋。ABI：2×2/3×3 点券租用，S6 起红弹与弹匣不能入箱。共同点：安全箱必须「装得下但装不全」，用尺寸错位制造升级欲望。（来源：https://wiki.biligame.com/eft/安全箱 , https://timesaver.gg/blog/delta-force-safe-box-guide-upgrade-3x3 , https://news.17173.com/content/05312026/214534646.shtml , https://gamerant.com/arc-raiders-increase-max-inventory-backpack-stash-space/ , https://timesaver.gg/blog/arena-breakout-infinite-insurance , https://escapefromtarkov.fandom.com/wiki/Secure_containers）
- **保险的核心是「保费比例 + 是否被打捞 + 返还延迟」，不是必赔**：EFT 保险系数按商人/忠诚度：Prapor 21%→18%、Therapist 28%→23%、Jaeger 45%→39%；返还时间（1.3.5.x 口径）Prapor 12–20h、Therapist 6–10h、Jaeger 1–2h，邮件领取期 7 天/10 天/1 天；MIA、被玩家带走、被 AI 搜尸、邮件过期均不返；消耗品/近战/安全箱不可投保。The Cycle: Frontier 公式最清楚：标准保险 20% 保费，被拾返 50% 价值（净 30%）；Gear Salvage 用 Aurum 10×(2^n−1)（1–5 件 = 10/30/70/150/310）或每件 1 个 Salvage Token，未被拾全额返原物，赔付 6 小时后送达、最多 20 个包裹。三角洲社区口径：保费约等于装备战备价值、约 70% 赔付，存活率低于约 70% 才划算。ABI（PC）没有付费保险，用安全箱 + 物资回收装置替代。（来源：https://senseos.gg/guides/escape-from-tarkov/how-insurance-works/ , https://gtx950l.github.io/tarkov-encyclopedia/entries/insurance/ , https://thecyclefrontier.wiki/w/index.php?title=Insurance&diff=18250&oldid=15186 , https://www.9game.cn/fbqx/6783579.html , https://game.antewise.com/guides/df-insurance-worth-it/ , https://timesaver.gg/blog/arena-breakout-infinite-insurance）
- **Tetris 背包 + 负重双约束：格子管空间、重量管移动，主流收敛为「整格矩形 + 旋转 + 单层堆叠」**：ALIS 设计规范：手 2×2×2、口袋 2×2×2、夹克 2×3×2、小包 4×5=20 格、大包 6×8=48 格；物品 1×1/1×2/2×2/2×5；R 旋转 90°，绿框合法/红框非法；仅 1×1 可叠层（60 发/格）；背包不能套背包；总容量不等于大件可放；80% 负重起软惩罚，容量随状态 100/80/60/40%。EFT 社区口径：基础超重约 26–27kg，2025-10 软核补丁上调 50% 到约 40kg，满超重约 79→119kg，力量每级 +0.6%。三角洲背包 12–45 格按品质分档，社区强调「无隔断 > 总格数」：2×5 长枪、3×4 大红决定可用性；20→30 格的差价按 45% 撤离率约 2 次成功撤离回本。（来源：https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectInventory/docs/design_vision.md , https://news.17173.com/content/05222026/174933278.shtml , https://game.antewise.com/guides/eft-weight-guide/ , https://www.lagofast.com/en/blog/how-much-does-escape-from-tarkov-weigh/ , https://news.17173.com/content/06082026/173758694.shtml）
- **读条 = 暴露窗口：声音、不能移动、被打断；长读条是玩家最集中的负面反馈来源**：ARC Raiders：开容器是 Hold 交互，物品逐件揭示，取消后进度清零；1.13.0（2026-01-27）暗中放慢掠夺速度（社区报告揭示时长约 +30%），官方确认「之前的快是意外」；开箱有声音且限制移动，是 PvP 伏击的核心窗口。NGA 玩家吐槽「开箱子还要读秒」，全国使命3 金箱 8 秒被戏称「罚站亭」；支持方则认为读条是防偷箱与「开盲盒」情绪的来源。设计上应把读条与「二选一」绑定：要么缩短/可跳过（双击跳过伸手动画），要么用刷新敌人、噪音与视线把等待变成压力。（来源：https://gamerant.com/arc-raiders-update-changes-secret-nerfs/ , https://www.gamesradar.com/games/third-person-shooter/embark-confirms-arc-raiders-new-update-broke-looting-speed-and-made-it-a-lot-slower-the-team-is-aware-of-this-as-its-not-intended/ , https://pcnmobile.com/how-to-avoid-and-survive-pvp-ambushes-in-arc-raiders/ , https://news.17173.com/content/09152026/145821647.shtml , https://ngabbs.com/read.php?tid=47319493 , https://github.com/gadjed/Quick-search-SPT-mod）
- **经济闭环与阵亡规则：入场门槛、失败清零、安全箱保底、通胀/通缩与删档是同一件事**：「为什么全世界都在搜打撤」把品类定义为局内/局外资产流通：先发资产 → 达到门槛才能入局 → 局内增值/消耗 → 失败清零。经济失衡只有两种：通胀（产出远大于消耗）或通缩（打一局纯亏）；塔科夫用 wipe，三角洲承诺不删档被迫细调。「搜打撤简单分析」给两条硬约束：价格差 20 倍的装备数值提升可能不到 2 倍；「低端局产出、高端局回收」。ABI 入场门槛是硬数字：Lockdown Zone 最低 150,000、封顶 900,000，Forbidden Zone 450,000（机场 600,000）。「不可能三角」提醒：提高「搜」会牺牲「打」或「撤」，必须明确侧重。（来源：https://news.17173.com/content/04222025/185707873.shtml , https://www.gameres.com/913078.html , https://www.gameres.com/911675.html , https://timesaver.gg/blog/arena-breakout-infinite-insurance , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **把「贪婪」做成可见决策：背包价值实时累加 + 撤离点逐时减少 + 可中断的撤离读秒**：ARC Raiders 官方博客：撤离点免费但随对局推进逐渐减少，逼玩家在「多拿」与「少而险的出口」之间选择；付费/制作/拾取的 Hatch Key 提供安静撤离，TT2 高光玩家 40% 用 hatch（远超设计预期），小队 3-for-1，官方因此回炉。社区攻略强调留背包空位、别原地整理、先撤再说。通用设计清单（extraction chipset）把「bag value 随拾取攀升」列为让玩家看见自己贪心的关键。撤离读秒常见 8–10 秒（全球使命3、GTI-2D 示例 10000ms、WarZExtraction 默认 enter-delay 10 秒；网页版搜打撤 4 个撤离点 90 秒轮换、站圈 8 秒；Marathon 单人 30 秒 / 满员 10 秒，来自检索摘要），且应可中断、可重来。（来源：https://arcraiders.com/news/risk-and-reward-blog , https://pcnmobile.com/how-to-avoid-and-survive-pvp-ambushes-in-arc-raiders/ , https://news.17173.com/content/09152026/145821647.shtml , https://github.com/wangazhang/GTI-2D/issues/10 , https://github.com/2767912451-creator/sou-da-che , https://www.minebbs.com/resources/folia-warzextraction.14580/ , https://www.gcores.com/radios/198490 , https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/genres/chipsets/extraction.md）

**可执行参数**

- **单次搜刮总时长（工坊默认窗口）**：采用 4–8 秒窗口：普通箱 2 秒、精良箱 4 秒、稀有箱 6 秒、保险柜 8 秒（直接采用《全球使命3》2/4/6/8 秒档位）。引擎内拆成「搜寻基础时长 + 逐件鉴定」两段，总和 4–8 秒；高价值容器可到 10–15 秒。暗区 45 秒机密保险箱属多人 PvP 特例，单机工坊不建议照搬。锚点：三角洲 5 秒搜寻 + 2 秒鉴定，且鉴定 2 秒取自 TTK 1–2 秒。（来源：https://news.17173.com/content/09152026/145821647.shtml , https://www.gcores.com/articles/202922 , https://www.taptap.cn/moment/681590037703295926 , https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/）
- **逐件鉴定时长与稀有度档**：每件鉴定基础 0.3 秒，按稀有度递增：白 0.3 / 绿 0.5 / 蓝 0.8 / 紫 1.2 / 金 1.8 / 红（传奇）2.5 秒，上限 3 秒。可参考 SPT 社区模组按稀有度分级的 0.3/0.5/0.7/1.0/1.8/3.5 秒设定（模组自身设计，非原版）。轻量替代：开箱一次性显示全部，但每件拾取加 0.3 秒冷却。玩家可中途停止，只取已显形物品。（来源：https://sns.oddba.cn/195927.html , https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/ , https://www.taptap.cn/moment/681590037703295926 , https://www.xiaohongshu.com/discovery/item/68bd784d000000001d016c18 , https://www.gcores.com/articles/202922）
- **四档容器的开放时间与产出数量**：普通物资箱：2 秒，1–2 件；精良补给箱：4 秒，2–3 件；稀有保险柜：6 秒，3–4 件（至少 1 件蓝+）；悬赏宝库：8 秒，3–5 件（至少 1 件紫+，5% 出传奇）。每图固定高价值点 2–5 个（参照三角洲零号大坝 2 大保 + 2 黑客终端、航天基地 5 大保 + 4 黑客终端）。（来源：https://news.17173.com/content/09152026/145821647.shtml , https://arcraiders.wiki/wiki/Containers , http://mp.weixin.qq.com/s?__biz=MzcwOTMyNjg4NQ==&mid=2247483929&idx=1&sn=14cc112956ae1278f29546edc73f87dc , https://www.9game.cn/sjzxd/11520377.html）
- **稀有度权重、空箱率与动态池**：两段式抽取：先按权重抽稀有度，再在同档池内均匀抽物品。默认 白 60–70% / 绿 20–25% / 蓝 8–10% / 紫 3–4% / 金 0.8–1.5%；显式空箱权重 10–15%（表权重不封顶，差值即空箱率）；高价值容器 tierBoost 每档 ×1.5–2。嵌套表要公布有效概率（10% 稀有 × 5% 传奇 = 0.5%）。每件独立抽取 + 容器 min/max 件数约束；按区域/契约轮次/词缀做动态池，别写死单一表。（来源：https://heroiclabs.com/blog/how-game-reward-tables-work/ , https://arcraiders.wiki/wiki/Containers , https://github.com/YUAN-1226/delta_）
- **背包网格尺寸与物品尺寸（Tetris）**：默认背包 4×5=20 格（ALIS 小包基准），可配 4×6=24 / 5×5=25 / 5×6=30。物品占格：钥匙/钱币/材料 1×1；药/弹药 1×2；饰品 1×1–2×2；护甲 2×2；大件 2×3；悬赏核心/传奇 3×4；长武器 2×5。R 键旋转 90°；拖拽合法绿框、非法红框；仅 1×1 可堆叠（上限 5–10），其余单件占位；禁止背包套背包、禁止半格与异形格。（来源：https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectInventory/docs/design_vision.md , https://news.17173.com/content/05222026/174933278.shtml , https://timesaver.gg/blog/delta-force-safe-box-guide-upgrade-3x3）
- **背包容量阶梯与几何门槛**：容量阶梯可设 12 → 20 → 24 → 30 → 35–45 格（三角洲按品质的 12/15/20/21/24/28/30/35/40/45）；把 2×5 长枪、3×4 大红设为几何门槛，用无隔断矩形包模板（5×6 能放 3 把 2×5 长枪）。回本设计：20→30 格约等于「每次成功撤离多带 15% 战利品」，按 45% 撤离率约 2 次成功撤离回本（三角洲社区测算，可当工坊定价基准）。（来源：https://news.17173.com/content/05222026/174933278.shtml , https://timesaver.gg/blog/delta-force-safe-box-guide-upgrade-3x3 , https://news.17173.com/content/06082026/173758694.shtml）
- **安全箱格数阶梯与禁入清单**：2×2（4 格，初始）→ 2×3（6 格，完成 3 份契约）→ 3×3（9 格，完成 6–10 份契约或 Boss 首杀）→ 可选 3×4（12 格，全清/挑战奖励）。禁入：武器、护甲、头盔、胸挂、背包、消耗品（药/弹药/投掷物）；可放：钥匙、任务物、贵重品、材料、饰品。死亡保留。只有 3×3 能装下 3×4 悬赏核心，制造升级动机；参考 EFT 4/6/8/9/12 与三角洲 2/4/6/9 两套梯度。（来源：https://wiki.biligame.com/eft/安全箱 , https://timesaver.gg/blog/delta-force-safe-box-guide-upgrade-3x3 , https://news.17173.com/content/05312026/214534646.shtml , https://gamerant.com/arc-raiders-increase-max-inventory-backpack-stash-space/ , https://timesaver.gg/blog/arena-breakout-infinite-insurance）
- **安全箱的取出成本与使用限制（防无脑塞箱）**：放入瞬时；从安全箱取出 1.5–5 秒读条并暴露（可发声）；安全箱内物品不可在战斗中直接使用（需先取出）；每局放入次数上限 2–3 次，或把「替换已有格」也设为读条。参考知乎《安全箱错在哪里》的方案：放入瞬发、替换格子需读条、取出约 5 秒且不能操作和发声，让玩家在「落袋为安」与「给更大东西留位」之间取舍。（来源：https://zhuanlan.zhihu.com/p/1907525632713269465 , https://news.17173.com/content/05222026/174933278.shtml , https://gtx950l.github.io/tarkov-encyclopedia/entries/looting/）
- **保险保费、返还率与延迟**：保费 = 承保物品价值 × 18–28%（EFT 商人系数 Prapor 21→18%、Therapist 28→23%、Jaeger 45→39%；工坊可统一 20%）。返还：未被搜刮（或超时未取）→ 原物返还；被搜刮 → 返还 50% 价值（The Cycle 标准保险：20% 保费 → 50% 价值 → 净 30%）；返还延迟 1 份契约后 / 下一场开始。不可保：消耗品、安全箱、唯一任务物；不返：MIA/超时未撤、被拾走、邮件过期。界面给回本提示「存活率约 <70% 才划算」。（来源：https://senseos.gg/guides/escape-from-tarkov/how-insurance-works/ , https://gtx950l.github.io/tarkov-encyclopedia/entries/insurance/ , https://thecyclefrontier.wiki/w/index.php?title=Insurance&diff=18250&oldid=15186 , https://www.9game.cn/fbqx/6783579.html , https://game.antewise.com/guides/df-insurance-worth-it/ , https://timesaver.gg/blog/arena-breakout-infinite-insurance）
- **撤离读秒、中断与轮换**：进撤离圈站满 10 秒（全球使命3、GTI-2D 示例 duration 10000ms、WarZExtraction 默认 enter-delay 10 秒）；单人可设 15–30 秒、满员 10 秒（Marathon 口径，来自检索摘要）；读秒期间不能攻击、不能移动，移动/受击中断并可重新读秒（whitepaper 要求倒计时可中断）；撤离点按 90 秒周期轮换或随契约推进递减（网页版搜打撤 4 个撤离点 90 秒轮换、站圈 8 秒）；开启条件可设为「击杀当前契约目标后」或「对局 20 分钟后」。（来源：https://news.17173.com/content/09152026/145821647.shtml , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://github.com/2767912451-creator/sou-da-che , https://github.com/wangazhang/GTI-2D/issues/10 , https://www.minebbs.com/resources/folia-warzextraction.14580/ , https://www.gcores.com/radios/198490 , https://arcraiders.com/news/risk-and-reward-blog）
- **负重软上限（可选第二约束）**：负重 80% 起软惩罚（移速 −10%、体力恢复 −30%、不能冲刺）、100% 硬上限（ALIS 方向）；数值基准参考 EFT 社区口径：基础超重约 26–27kg，软核补丁后约 40kg，满超重约 79→119kg，力量每级 +0.6%。简化方案：默认只做格子不做重量（Ashes of Creation 认为 MMO 里负重管理不有趣，格子 + 形状即可），重量作为可选项。（来源：https://github.com/fallintodusk/alis/blob/main/Plugins/Features/ProjectInventory/docs/design_vision.md , https://game.antewise.com/guides/eft-weight-guide/ , https://www.lagofast.com/en/blog/how-much-does-escape-from-tarkov-weigh/ , https://news.17173.com/content/06082026/173758694.shtml）
- **阵亡掉落与「死亡包裹」**：阵亡时背包 + 穿戴装备掉为刻名包裹（可被敌人/队友逐个拾取，保留 60–120 秒或到本局结束），安全箱保留；本局悬赏进度清零。参考全球使命3「写有玩家姓名的背包，可逐个拾取」与三角洲「尸体回收窗口内未被打捞才返还」。阵亡结算弹出「损失清单 + 实际返还 + 保险触发状态」。（来源：https://news.17173.com/content/09152026/145821647.shtml , https://game.antewise.com/guides/df-insurance-worth-it/ , https://gtx950l.github.io/tarkov-encyclopedia/entries/insurance/）
- **经济闭环与入场门槛**：门槛参考 ABI：低阶 0、中阶 150,000、高阶 450,000（封顶 900,000；机场 Forbidden 600,000），工坊可折算为「带入装备评分」。收入：契约赏金 + 容器战利品 + 撤离奖励；支出：入场费/押金、保费、安全箱与背包升级、药品弹药。目标：局均产出 ≈ 消耗 × 1.0–1.1；「低端局产出、高端局回收」，高阶局携带量有限、回收大于产出。避免通胀（塔科夫 wipe 是权宜）也避免通缩（打一局纯亏会流失）。（来源：https://news.17173.com/content/04222025/185707873.shtml , https://www.gameres.com/913078.html , https://timesaver.gg/blog/arena-breakout-infinite-insurance , https://game.antewise.com/guides/df-insurance-worth-it/）
- **拾取交互反馈与「先摸后拿」**：开箱不做长抬手动画，双击交互跳过；多人/召唤物同开时后开者继承已转圈进度（反抢）；掉落归属按先开者（工坊单机需另配归属规则）；拾取时按稀有度音效升调 + 物品飞入对应格子 + 空格高亮；HUD 常驻「携带价值」与「阵亡损失」；提供一键拾取（≥蓝/≥紫）、一键整理、一键回血；搜索开始时放出声音/波纹并提示周围敌人。（来源：https://news.17173.com/content/03242026/150444665.shtml , https://www.taptap.cn/moment/681590037703295926 , https://arcraiders.com/news/risk-and-reward-blog , https://github.com/Donchitos/Claude-Code-Game-Studios/blob/abc0de79d6ceb0b5d7aa693945849b3937afbe6a/.claude/genres/chipsets/extraction.md , https://pcnmobile.com/how-to-avoid-and-survive-pvp-ambushes-in-arc-raiders/）

### 短局低代码与课堂/演示场景改编

- **搜刮读条的本质是「决策窗口 + 暴露窗口」，长度应对标 TTK 且随稀有度递增**：机核拆解《三角洲行动》的「5 秒搜索 + 2 秒鉴定」：5 秒被定义为维持心流的最小策略单元，同时也是对手获取位置信息的窗口；2 秒鉴定对标 FPS 1–2 秒 TTK，鉴定期间玩家完全被动，过短则没有风险、过长则压力盖过收益，高价值物品确认时间更长。17173 还指出「先摸后拿」漏洞：后开箱者可跳过伸手动画、继承前者的转圈鉴定进度，甚至蹭先开者的爆率。对 60–180 秒短局，建议按约 1/3 缩放为 1.0–2.5 秒（普通 1.2 秒、稀有 1.8 秒、密匣 2.4 秒），保证同一容器进度独立、取消即回退，不能出现「干等 5 秒」的空洞。（来源：https://www.gcores.com/articles/202922 , https://news.17173.com/content/03242026/150444665.shtml）
- **撤离读条是短局的高潮：要能被打断，但不能因一次失误被判死刑**：Risk of Rain 2 传送器需守 90 秒、60m 半径、按区域内玩家比例充能，Boss 未死卡在 99%，官方称这是「检验构筑能否跟上时钟的时刻」；Hunt: Showdown 放逐约 3 分钟且全图暴露，最后一枚赏金代币撤离后全局缩至 5 分钟；Darktide Expeditions 的 30 秒撤离计时在离开区域后不是清零而是「回涨」（Tech Test 3 后修改，据检索摘要）；渡尘墟界碑撤离读条 20 秒、限时撤离读条 3 分钟；Marathon 为约 30 秒前置 + 圈内 10 秒；社区原型 zomvox 用 8 秒 hold + 最后 3 秒提示。短局应缩到 3–5 秒（默认 4 秒），离开按 50%/秒回落、受击只暂停 1 秒，用有上限的追兵施压而不是无限刷怪。（来源：https://teemo.dev/game-design/risk-of-rain-2/systems/the-teleporter-event/ , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://playdarktide.com/news/beyond-the-hive-free-update-out-now-patch-1-11-0-expeditions-game-mode , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://github.com/jayjonesvip/zomvox/pull/193 , https://gouhuo.qq.com/content/detail/0_20260311144223_kmYw51Gtx）
- **压进 60–180 秒靠「两幕结构 + 达阈值即可开撤离 + 时间/血量双计分」，不是删内容**：Neon Burrow 每局两幕：第一幕无计时自由采集，收集 60% 种子即可武装核心（升级降到 50%/40%），玩家必须亲自触碰核心才启动第二幕——32–40 秒倒计时、音乐加强、双守卫苏醒；结算每剩 1 秒 = 20 分、每剩 1 HP = 250 分（防莽冲）；失败仍保留 scrap/data。MISFITZ 把 40 分钟以上一局压到 2.5–7 分钟并坚持「损失要痛、约 3 秒重开」；Marathon 25 分钟局、撤离点 2–3 分钟可达、约 15 分钟能体验完整一局。关键是把「何时收手」提前到开局 20–40 秒就让玩家面对。（来源：https://neonburrow.com/blog/devlog-extraction-design , https://antiherostudios.com/blog/how-misfitz-reinvents-extraction , https://gouhuo.qq.com/content/detail/0_20260311144223_kmYw51Gtx , https://automaton-media.com/articles/impressionjp/marathon-20260321-431075/ , https://www.pcgamer.com/games/fps/marathon-ignores-extraction-shooter-rules-and-is-better-for-it/）
- **安全箱与保险是「有限、有代价的缓冲层」，不是免死金牌**：Tarkov 安全容器从 2×2（4 格）到 3×4（12 格），但禁放弹药、护甲、大件等；保险只保部分装备、未被带走才延迟返还，MIA 与实验室不返（据检索摘要，保费约为商人估值的 18%–45%）；Delta Force 安全箱 1×2 / 2×2 / 2×3 / 3×3，禁武器与大红；ARC Raiders 安全口袋每格 1 件且通常禁武器；渡尘墟安全匣 4→6→9 格随声望扩容；《头号禁区》背包 12 格 + 安全箱（格数检索摘要约 4 格）。设计指南建议中高档装备可投保、死亡返还 50%–70%，保费本身是回收口；Marathon 则取消安全口袋、以「撤离点 2–3 分钟可达」替代。短局应走中间路线：1–2 格安全箱 + 50% 保险。（来源：https://tarkovkit.com/en/guides/beginner/what-is-tarkov , https://escapefromtarkov.fandom.com/wiki/Insurance , https://news.17173.com/content/10012025/191509103.shtml , https://mneurix.quest/news/extraction-shooter-chooser-arc-raiders-tarkov-delta-force-2026/ , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://9game.cn/biji/1280249.html , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://www.pcgamer.com/games/fps/marathon-ignores-extraction-shooter-rules-and-is-better-for-it/）
- **阵亡惩罚要「痛但可挽回」：墓碑、遗落包、保底产出是短局留人关键**：《逃离鸭科夫》单机 PvE 把全损改成原地墓碑：复活后可回去取回，途中再死旧墓碑消失，并给 10 个回档点；ARC Raiders 的 Scrappy 在玩家死亡后仍带回少量物资，死亡也给经验，多数任务不要求成功撤离，且未撤离完成阵营契约仍可获报酬；Neon Burrow 失败保留 scrap/data 用于局外升级；Galaxy 建议失败给部分奖励和可选保险。对短局：阵亡至少保留安全箱 + 击杀悬赏目标的即时赏金，并给一次「下局可取回的遗落包」或首次软失败。（来源：http://www.chuapp.com/mobile.php?id=290974&c=Article&a=index , https://automaton-media.com/articles/columnjp/arcraiders-20251030-364112/ , https://neonburrow.com/blog/devlog-extraction-design , https://gouhuo.qq.com/content/detail/0_20260311144223_kmYw51Gtx , https://www.galaxy.com/insights/perspectives/a-brief-roadmap-to-achieving-greater-adoption）
- **新手保护的关键是降低「第一次失败」的代价，而不是降低整体难度**：品乐指南给出三层新手保护：按带入装备估值分池、前 N 局新手池并减免死亡掉落、新手保险免费/半价；ARC 先 PvE 再 PvP 并给免费配装；三角洲用 Gear Tickets 免费补发基础装备；渡尘墟用装备券和按带入价值分档（探沙关 <32 万、陷尘局 25–100 万、绝命途 >90 万）；《头号禁区》新手图资源集中、AI 弱。Onboarding 研究建议首次乐趣 <90 秒、首个有意义选择 4–8 分钟（短局应压到 20–40 秒）、首局 8–12 分钟、首配额可让「合格但懵懂」的队伍一次过关并只对首次失败软处理。（来源：https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://automaton-media.com/articles/columnjp/arcraiders-20251030-364112/ , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://game.xiaomi.com/viewpoint/1674478871_1791532432553_100 , https://teemo.dev/game-design/coop-extraction/systems/onboarding-and-the-first-session/）
- **短局反馈要「三级听觉 + 可视化读条环 + 逐件掉落结算」，并防音频串扰**：zomvox 给 8 秒撤离 hold 加准星下方向/距离/所需时长、环形进度、离开后的琥珀暂停态（含剩余时间与返回距离），以及最后 3 秒提示音与可选震动，并接入减少动态效果默认值；Neon Burrow 坚持可读性优先于意外（计量条常显、目标文字说明下一步、陷阱提前预告）；结算屏重做案例（Pallet Town PR #985）用大号金色标题、金币滚动+硬币叮声、每件物品依次落入并带落地声、险胜时时钟变红、底部「下一单」卡；Marathon 社区反馈最后 10 秒撤离倒计时被更高优先级音频盖掉（检索摘要）；80.lv 对 Mistfall Hunter 的访谈同样把可读性置于演出之上。（来源：https://github.com/jayjonesvip/zomvox/pull/193 , https://neonburrow.com/blog/devlog-extraction-design , https://github.com/OllySalanson/escape-from-pallet-town-web/pull/985 , https://help.marathonthegame.com/hc/en-us/community/posts/51186674120468-Exfils-10-second-countdown-muted-when-final-active , https://80.lv/articles/interview-how-mistfall-hunter-blends-soulslike-combat-with-dark-fantasy-rpg-extraction-mechanics）
- **背包要「单格单件、品质+标价+一条词缀」，短局里属性对比表是节奏杀手**：MISFITZ 砍掉带随机属性的独立掉落与背包「俄罗斯方块」，因为玩家会站着比数值而不是看背后敌人；ARC Raiders 每件物品占 1 格 + 重量、弹药缩为 3 类；Marathon 因物品种类过多、堆叠过小被批无法快速比较；Delta Force 用色阶与标价、高价值物品确认更久，让玩家一眼判断价值。ARPG 玩家仍需要刷宝感，所以保留稀有度（白/蓝/紫/金）、金币标价和 1 条词缀即可；格子 4–8 格、单格单件、自动排序，并复用 pixi-arpg 的自动分解阈值（autoSalvageBelow）与背包页签。（来源：https://antiherostudios.com/blog/how-misfitz-reinvents-extraction , https://mobalytics.gg/gamebase/guides/arc-raiders-review , https://news.17173.com/content/10012025/191509103.shtml , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html）
- **经济闭环靠「入场门槛 + 保险/保管费/税 + 分层价值」回收，搜打撤不可能三高**：品乐指南给出高危区价值为安全区 5–10 倍、保险+交易税+耐久为回收口、顶级装备设入场门票；三角洲被总结为「搜打撤不可能三角」：抬搜压打、抬打压搜、抬高「撤」率则压打与搜，并设「战备」金额门槛（潮汐监狱 78 万游戏币）；渡尘墟按带入价值分档 32 万/25–100 万/>90 万；binkbink 建议把高价值箱数量减半；白皮书建议追踪单位时间带出价值、死亡时背包价值、空手撤离率、低装备玩家连续失败率。60–180 秒短局适合固定金币门槛 + 10% 保管费 + 5% 兑现税 + 每周上限。（来源：https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://news.17173.com/content/10012025/191509103.shtml , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , http://www.binkbink.ai/blog/how-to-make-an-extraction-shooter-with-ai , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **ARPG 割草玩家的节奏锚点：约 30 秒一次战斗、40 秒一次选择、每 30 秒一次正反馈**：Hades 第一区平均 6–8 分钟、单房约 30 秒、约每 40 秒做一次 boon 选择、每房难度约 +25%；Vampire Survivors 用 15–30 分钟跑局 + 高频正反馈、失败也给 meta 货币（检索摘要）；Darktide Expeditions 单局 10–30 分钟、15 分钟时钟、庇护所 +5 分钟；Warrior Extraction 每清一波开传送门（现在撤还是贪下一波，第 7 波起词缀两两叠加）；RoR2 每关 5–10 分钟 + 90 秒守点；Hunt Showdown 拾取代币后从猎人变猎物。对「悬赏猎人」：把 120 秒切成 3 个 30–40 秒的「箱→精英→箱」节拍，并在节点给「继续贪/现在撤」的二选一。（来源：https://miguelmarinheiro.com/2024/11/24/hades-small-analysis/ , https://store.epicgames.com/news/vampire-survivors-built-genre-autoshooter-bullet-heaven , https://www.fatshark.se/news/darktides-new-game-mode-expeditions , https://store.steampowered.com/app/4968180/Warrior_Extraction?l=schinese , https://teemo.dev/game-design/risk-of-rain-2/systems/the-teleporter-event/ , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt）

**可执行参数**

- **单局时长与两幕切分（bountyRaidSeconds / bountyLootPhaseSeconds）**：默认 120 秒（可调 60–180）：0–60 秒为搜刮/猎杀幕；60 秒到点或开启 2 个容器/击杀 1 名精英后开放撤离点，剩余 30–45 秒为撤离窗口；总倒计时归零＝阵亡。三档预设：新手 90 秒（窗口 45 秒）、标准 120 秒（窗口 35–40 秒）、硬核 150 秒（窗口 30 秒）。依据 Neon Burrow 32–40 秒逃脱窗口 + 60% 阈值、binkbink 小图 60 秒/大图 2 分钟、Marathon 25 分钟局且撤离点 2–3 分钟可达。（来源：https://neonburrow.com/blog/devlog-extraction-design , http://www.binkbink.ai/blog/how-to-make-an-extraction-shooter-with-ai , https://www.pcgamer.com/games/fps/marathon-ignores-extraction-shooter-rules-and-is-better-for-it/ , https://gouhuo.qq.com/content/detail/0_20260311144223_kmYw51Gtx）
- **搜刮读条与揭示（bountyLootChannelSeconds / 分级读条）**：普通容器 1.2 秒、稀有容器 1.8 秒、悬赏密匣 2.4 秒；稀有及以上再加 0.4–0.6 秒「鉴定」。范围 1.0–2.5 秒，所有容器读条总预算 ≤ 单局时长 12%–15%（120 秒局示例：2×1.2 + 1.8 + 2.4 = 6.6 秒，含移动约 8–12 秒）。读条中移速 −60%、不能攻击/冲刺；受击打断并回退 40%，主动移动归零。依据三角洲「5 秒搜索 + 2 秒鉴定」（对标 TTK 1–2 秒）按 1/3 缩放。（来源：https://www.gcores.com/articles/202922 , https://news.17173.com/content/03242026/150444665.shtml , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html）
- **撤离读条与衰减（bountyExtractSeconds / bountyExtractPoints）**：2 个撤离点（对角或两侧，距中心 400–600px）；读条 4 秒（范围 2–6 秒）；离开范围按 50%/秒回落、不清零；受击暂停 1 秒；读条中每 1.5 秒刷 2–3 只追兵（场上 ≤8 只）；场上剩余精英 ≥1 时读条速度 −30%；撤离点图标未开启灰 / 开启黄 / 可撤离绿。依据 Darktide 30 秒撤离计时离开后回涨（检索摘要）、渡尘墟界碑 20 秒/限时 180 秒、RoR2 90 秒守点、zomvox 8 秒 hold，按 1/6–1/10 缩放。（来源：https://playdarktide.com/news/beyond-the-hive-free-update-out-now-patch-1-11-0-expeditions-game-mode , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://teemo.dev/game-design/risk-of-rain-2/systems/the-teleporter-event/ , https://github.com/jayjonesvip/zomvox/pull/193 , http://www.binkbink.ai/blog/how-to-make-an-extraction-shooter-with-ai）
- **背包与安全箱（bountyBagSlots / bountySafeSlots）**：背包 6 格（范围 4–8），单格单件；每件只展示品质（白/蓝/紫/金）+ 金币标价 + 1 条词缀；安全箱 2 格（范围 1–3，硬核档 1 格），密匣/大件占 2 格；安全箱物品阵亡保留但兑现 ×70%（或扣 10% 保管费）；背包满自动替换最低价值物品并按 50% 折金；白装自动分解复用 autoSalvageBelow。参照 Tarkov 4–12 格且禁大件、Delta Force 1×2–3×3、渡尘墟 4/6/9 格、头号禁区 12 格背包+约 4 格安全箱、ARC 单格+重量。（来源：https://tarkovkit.com/en/guides/beginner/what-is-tarkov , https://news.17173.com/content/10012025/191509103.shtml , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://9game.cn/biji/1280249.html , https://mneurix.quest/news/extraction-shooter-chooser-arc-raiders-tarkov-delta-force-2026/ , https://antiherostudios.com/blog/how-misfitz-reinvents-extraction）
- **阵亡掉落与保险（bountyInsuranceRate / bountyInsurancePayout）**：阵亡或超时：背包未入箱物品全部掉落，结算展示遗失清单与价值。保险默认开：保费＝带入估值 10% 或固定 15 金币；赔付＝遗失价值 50%（范围 30%–70%，单局上限 120 金币）；超时不赔；安全箱物品与消耗品不参保。新手前 2 局保险免费，首次阵亡额外保留 1 件最高价值物品。可选：死亡点生成遗落包，下局可取回一次（100%，硬核档 50%），再死清空。依据品乐指南 50%–70% 返还与新手免费/半价、Tarkov MIA/实验室不返、鸭科夫墓碑。（来源：https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://escapefromtarkov.fandom.com/wiki/Insurance , https://mneurix.quest/news/extraction-shooter-chooser-arc-raiders-tarkov-delta-force-2026/ , http://www.chuapp.com/mobile.php?id=290974&c=Article&a=index , https://www.galaxy.com/insights/perspectives/a-brief-roadmap-to-achieving-greater-adoption）
- **物资分层与容器价值（bountyContainers / 各箱价值）**：每局 4 个容器：2 个普通箱（5–15 金币/件）、1 个精英看守箱（20–40）、1 个悬赏密匣（40–80，需击杀精英或钥匙）；密匣/高危价值为普通箱 5–8 倍（研究给出 5–10 倍）；高价值箱数量宁少勿多（研究建议减半）。单局潜在带出 100–200 金币，普通玩家实际带出 60–110。击杀精英额外掉 1 件 20–40 价值物 + 凭证（带出 +25 金币）。（来源：https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , http://www.binkbink.ai/blog/how-to-make-an-extraction-shooter-with-ai , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **结算公式与赏金经济（赏金账户与回收）**：安全带出 = 带出物品价值 + 剩余秒数×1 金币 + 剩余生命×0.1 金币（满血约 27）+ 击杀赏金（15/目标）+ 凭证赏金 25 − 10% 保管费 − 5% 兑现税。阵亡 = 安全箱×70% + 保险理赔 + 击杀赏金（保底保留）。赏金账户支出：保险 15、安全箱扩容 150（1→2）/400（2→3）、入场祝福 30–60、重抽词缀 20、高难门槛 100/300；目标新手每局净 30–60、熟练 80–140，3–5 局完成首次扩容；每周上限 1500 或赛季重置防通胀。（来源：https://neonburrow.com/blog/devlog-extraction-design , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://news.17173.com/content/10012025/191509103.shtml , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper）
- **新手保护与前三局（bountyNewbieProtectRuns）**：前 2–3 局：保险免费；首次阵亡触发软失败（不扣入场费、返还 50% 遗失价值、至少保留 1 件）；新手档 90 秒/3 箱/1 精英/无词缀/追兵每 2.5 秒 2 只；第 3 局后开放 2 精英与词缀。保底：击杀每个悬赏目标即时 +10 金币且阵亡保留。首次有意义选择安排在开局 20–40 秒（开箱/打精英/撤离三选一）。依据「首个有意义选择 4–8 分钟」在短局等比压缩、首配额让「合格但懵懂」队伍一次过，以及 ARC/三角洲/渡尘墟的免费或券制配装。（来源：https://teemo.dev/game-design/coop-extraction/systems/onboarding-and-the-first-session/ , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://www.galaxy.com/insights/perspectives/a-brief-roadmap-to-achieving-greater-adoption , https://automaton-media.com/articles/columnjp/arcraiders-20251030-364112/ , https://www.oslink.io/tw/blog/guide/where-winds-meet-transdust-ruins-guide.html , https://news.17173.com/content/10012025/191509103.shtml）
- **反馈节奏与音画提示（短局 ≤120 秒）**：每 25–40 秒一个高潮（箱→精英→撤离）；倒计时 <15 秒变红脉冲+每秒滴答，<5 秒三连高音；读条环显示剩余秒与返回距离，离开变琥珀暂停态；撤离中 BGM 抬升一档；最后 10 秒提示音设为最高优先级；结算逐件 0.25 秒落入、总动画 ≤2.5 秒可跳过、重开 ≤3 秒。HUD 常驻「背包 x/6 · 安全箱 x/2 · 撤离 30s 后开启」。（来源：https://github.com/jayjonesvip/zomvox/pull/193 , https://github.com/OllySalanson/escape-from-pallet-town-web/pull/985 , https://neonburrow.com/blog/devlog-extraction-design , https://miguelmarinheiro.com/2024/11/24/hades-small-analysis/ , https://antiherostudios.com/blog/how-misfitz-reinvents-extraction , https://help.marathonthegame.com/hc/en-us/community/posts/51186674120468-Exfils-10-second-countdown-muted-when-final-active）
- **词缀与风险放大（bountyModifier*）**：沿用 4 词缀池 + 强度 0–2 插值：重金（战利品 ×2，安全箱 −1 格、保险不赔）、迅捷（撤离读条 +50% 或撤离窗口 −25%）、铁壁（容器读条 +50%、精英守箱）、狂怒（搜刮读条时每 2 秒刷 2 只怪）；新增黑市契约（保险失效、带出 +50%）。若做连战变体，从第 3 份契约起词缀两两叠加（仿 Warrior Extraction 第 7 波）。（来源：https://store.steampowered.com/app/4968180/Warrior_Extraction?l=schinese , https://huntshowdown.wiki.gg/wiki/Game_Modes/Bounty_Hunt , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html）
- **防通胀调参纪律（每 5 局只改 1 个数）**：监控 4 个核心指标：带出价值/分钟、撤离成功率、死亡时背包价值、空手撤离率；若平均带出 >200 金币或 10 局 9 次撤离成功，先减半高价值箱数量，再缩短撤离窗口或增强追兵，最后才提门槛/加税；每次只改一个参数并跑 5 局。新手保护下死亡率过高（>60%）先查读条是否过长、撤离窗口是否 <15 秒。（来源：http://www.binkbink.ai/blog/how-to-make-an-extraction-shooter-with-ai , https://github.com/momowangOUO/extraction-shooter-map-level-design-whitepaper , https://www.pinlekeji.com/wiki/extraction-shooter-genre-design-guide.html , https://news.17173.com/content/10012025/191509103.shtml）

## 五、常见设计陷阱

- **把压力/惩罚做成「等待」**：The Cycle: Frontier 风暴期间不能呼叫撤离，PC Gamer 批评玩家只能「在洞穴里干等」。设计启示：任何高压阶段都应推动玩家移动、提前撤离或改道，而不是把玩家按在原地。pixi 若要加「风暴/夜幕」阶段，应让撤离点提前开启或危险区逼近核心，而不是禁用撤离。
- **过度惩罚引发贫困循环与 gear fear，但又不能取消风险**：塔科夫式硬核惩罚长期被批评；ARC Raiders 明确以避免「贫困循环」为设计原则。另一方面 17173 指出「失败无损失、胜利无奖励就没有乐趣」。需要中间值：安全箱（2 格）＋免费跑刀券＋保险＋连败补给，但保留「背包全丢、凭证消失」的真实代价。
- **只靠压爆率/加战斗消耗来抗通胀**：NGA 指出只要「赚损比」持续为正，资产必然累积至通胀；三角洲的动态爆率被批「菜有奖励、强有惩罚」；ARC 首个 Expedition 的 500 万门槛造成玩家囤积。必须有回收渠道（押金、修理、保险、黑市手续费）和物品经济出口（高稀有装备分解为解锁材料），而不是无限压低出货。
- **撤离点蹲守与唯一最优路线**：白皮书把「撤离点被杀率异常高」列为反蹲守信号；Dark and Darker 固定 portal 点曾被批容易被蹲；Hunt 2.9 改为默认隐藏撤离点＋声音提示；ARC 用多条撤离路线、hatch key、信号弹与无人机反蹲。pixi 至少要有 2–3 个撤离点或让条件撤离动态出现，且不要让撤离点紧邻高价值区。
- **时间预算冲突：「搜」与「撤」互相挤占**：Dark and Darker 攻略反复强调「别贪，沿着撤离路线搜」。pixi 若在 210 秒局内同时保留 45 秒/份的独立契约倒计时、搜刮读条、背包操作与撤离读条，玩家会放弃搜刮、退化成原地连战。应取消每份契约独立倒计时，只留全局突袭时钟，并让背包界面暂停或减速时间。
- **公开的悬赏目标变成「送死」**：Hunt 的 Banish 广播＋token 暴露让持有者成为全场猎物，单人/低配极难。pixi 是单人/合作 ARPG，没有对等 PvP 威胁，需要由 AI 追猎者、广播触发的精英潮和词缀放大来承担「打」的压力；否则「撤」没有张力，或者反过来压力过大逼玩家不拿凭证。
- **短局照搬长局数值，读条占比失衡**：10 秒读条在 30 分钟局里只占 0.55%，在 3.5 分钟局里占 4.8%；3 分钟 banish 在 45 分钟局占 6.7%。所有源自 EFT/三角洲/暗区/Hunt 的秒数都必须按单局时长等比缩放并设手感下限（如 3 秒读条、0.8 秒搜刮），否则节奏会停摆。
- **奖励与进度跨模式污染**：行业拆解提到搜打撤经济与常规模式共用货币会导致套利。pixi 已有每日挑战、本地挑战榜与多种玩法共用金币，若把搜打撤带出金币直接并入现有金币池，玩家会用低风险的波次/无尽模式刷钱反哺高风险玩法。应单列「猎人币」或设每日上限，并让高稀有装备以物品而非金币形式进入局外。
- **失败原因不透明，惩罚被误解**：EFT 的 Run Through 让不少新人不明白为何失去 FiR 标记。pixi 若引入最短在局时长或超时惩罚，必须在结算页逐项展示「结局（撤离/阵亡/超时）—带出了什么—损失了什么—为什么」，并在开局用 3 张卡片讲清规则。
- **安全箱过强 → 阵亡零成本，把风险定价架空**：若 9 格安全箱还能放武器、高价值弹药或悬赏信物，玩家会回到「零风险跑刀」：三角洲为此把 3×3 只放赛季任务，ABI 禁红弹入箱，Tarkov 限制弹药入箱并让安全箱带出无 FiR。pixi-arpg 若不设禁入清单与「安全箱带出不可交契约」，bounty 的阵亡掉落会形同虚设。
- **只惩罚不兜底 → 新手破产流失**：Tarkov 常被引用的约 30% 生存率与玩家自述前 50 小时撤离率 <10%，没有免费/低价入场就会流失；ARC 的 Free Loadout、Scav 冷却局、ABI 每周装备券、暗区备用金都在做同一件事。兜底必须有「副作用」（弱装备、无安全箱、冷却），否则会鼓励无风险摆烂。
- **奖励全挂在「撤离成功」→ 蹲撤离点/伏击成为最优解**：Hunt 给线索与击杀「死也结算」的保底，Tarkov 任务完成即得大部分奖励；若 pixi-arpg 把全部奖励放在撤离，玩家最优解会变成等别人带出再截胡，战斗与搜索都会退化。建议 50%–70% 保底、30%–50% 撤离兑现。
- **删档与通胀二选一 → 玩家资产清零抵触**：纯删档会招致反弹，纯不删档又会通胀（暗区靠三年不删档 + 生产者消费者 + 交易税，三角洲靠典藏室与维修回收）。pixi-arpg 应做「软重置 + 固定资产消耗 + 收益上限」，而不是全清。
- **读条体验失控 → 「开箱子读秒」挫败**：暗区 Infinite 2025-11 专门公告降低低价值物品搜索耗时；NGA 玩家吐槽「开箱子还要读秒」。读条若长于 3 秒且无反馈/无打断奖励，会严重拖慢节奏；应随价值分档并给进度、音效、可取消与受击打断。
- **战备门槛可套利 → 估值口径错误**：三角洲玩家用「破损装备按系统标价计值」卡门槛；pixi-arpg 若按装备标价或稀有度计算带入价值，会出现「穿垃圾装进高难图」的套利。必须按回收价或实际战力评分计算。
- **保险变成无条件保底 → 风险定价被抹平**：保险返还率若设太高，等同于把阵亡损失抹平；Tarkov 保险只在未被拾取时返还、赛季角色禁用。pixi-arpg 若做简化，至少要让保险「延迟返还 + 有概率损失 + 有费用」，并排除悬赏信物与安全箱内物品。
- **把倒计时做成『数字归零即败』的简单惩罚计时器**：失败原因不可读、无法提前应对时玩家只会抱怨系统；正确做法是让倒计时改变可选路径（关闭撤离点、开启条件撤离、改变圈）并提前广播。
- **撤离点对称、单入口，或贴着高价值区**：会形成『打热点—立刻撤』的固定路线并抽干中后期；半图出生必须横穿全图的 bi-line 布局还会固化 spawn rush 与蹲点。应做到撤离点不对称、至少 2 入口 2 退路、与热点保持路程。
- **读条期间定身/动画锁死且不可打断**：给蹲守零成本击杀窗口（白皮书四根因之一；塔科夫工厂开门动画、社区 8 秒读条金箱均为反例）。应保留可移动、可取消、受击可打断并设冷却。
- **撤离点过少、条件过死，或为了防通胀一味砍撤离**：会导致一局只撤得起一队、全图在最后排队蹲点，也把『搜/打/撤』挤成不可能三角；应同时增加撤离点数、延后丢包撤时间、限制拉闸次数，并保持至少 1 个可预期保底点。
- **读条时长设计在两端踩坑**：读条过短，追击方没有反制窗口（Hunt 社区争论 20–30 秒是否太短）；读条过长，蹲守者可反复介入并重置。解法是『基础时长 8–10 秒 + 可打断 + 中断后冷却 + 进度回退』，而不是单纯拉长或缩短。
- **公开暴露时长没有做可达性验证**：Hunt 的放逐时长是经数十轮测试调到『全图任何人都有机会赶到、但必须跑起来』；提前或过短会让争夺消失，过长则变成惩罚。
- **终局 Overtime 一开始就叠硬压力或全图清场**：ARC 因数据表现（玩家在第二阶段 Overtime 死太多）把 3 阶改 5 阶，前两阶不加战斗压力且同时减少刷怪；若直接用全图秒杀或爆量刷怪，玩家会觉得被系统坑而非自己决策失误。
- **安全箱过大、顶级安全箱可稳定带出高价值物**：阵亡掉落形同虚设，撤离博弈被削弱；但完全不给安全位又会让新手连续全损劝退。建议 1–2 格且限制可入箱物品类型，并保留少量保底收入（如击杀保底金币、跑撤保底）。
- **把大逃杀缩圈直接搬进搜打撤**：Crytek 明确拒绝 contracting circles，认为会破坏自由探索与信息博弈；AZ3 用可读的辐射扩散（有起点、有最大范围、有相反侧的撤离点）替代全图收缩。
- **声音暴露过强或过弱**：过强会催生单一支配策略（Hunt 的 All Ears 因过强被移除），过弱则人人『龟』、中期没有信息流动。单机模板更应把声音限定为 AI 寻路与预警通道而不是全图硬暴露。
- **剩余时间与限时目标冲突（晚加入的教训）**：ARC 玩家只剩 17–25 分钟时，周常、任务链、限时事件、钥匙房直接不可完成，设计主管公开承认『really sucks』；若做任何时间压缩/中途事件，必须同步按比例缩短目标与撤离窗口。
- **把『撤离点可被玩家封锁/摧毁』当默认规则**：社区提案也承认这会让最后三分钟变成全图饥饿游戏、惩罚普通玩家；类似地，『撤离点附近禁止舔包或造成伤害惩罚』会误伤合理的第三方介入。应惩罚的是无成本蹲守（时间、暴露、AI 干扰），而不是允许埋伏本身。
- **单机模板直接照搬多人『蹲守/合作撤离』**：pixi-arpg 是单机 ARPG：没有真人对手，合作撤离（PMC+Scav）无从成立。需转译为 AI 伏击者/追猎者、双契约信标、召唤物/护送等单机等价物，否则只是多了一个永远用不上的规则开关。
- **给撤离点设名额或超载上限**：三角洲 2025 年 10 月的「5 人超载限制」直接把可玩性争议升级为信任危机（55.5 万评论、罢游，检索摘要）。在单机/演示模板里绝对不能做「撤离点抢名额」；若要限制，用可解释的条件（限重、付费、丢包）替代。
- **撤离点变成「坟场」：位置单一、路线对角、周边全是架枪位**：三角洲新图「全图对角撤离」与 PUBG 黑域撤离的随机空旷虫洞，都导致玩家把失败归因于位置与运气。必须有至少一个稳定开放的撤离点、与出生点/高价值区保持距离、多入口与掩体，否则「撤不出」会吞掉全部正面体验。
- **「想赢就得怂」：避战成为最优解，战斗没有收益**：3 楼猫与游戏寿司都指出，如果撤离最优解是避战，观众和玩家都会流失。三角洲用「战斗收益 = 避战策略的 3–5 倍」和资源集中投放把打架与赚钱绑定。工坊里若只给搜刮金币而不给击杀回报，就会复刻这个陷阱。
- **读条过长或过碎：每件物品逐件读条、取消无反馈**：NGA 玩家直言「开箱子还要读秒是哪个大聪明想出来的」；塔科夫逐件搜索的硬核设计放到 2–3 分钟一局的演示里会变成纯拖沓。应拆成「容器级读条」（0.8–4s）+ 完成后一次性结算，读条必须有进度环、音效、可打断/可取消反馈，并给后期加速手段。
- **安全箱格数直接商业化或获取门槛过高**：游戏寿司论证了「多一格安全箱 = 买保险 = 间接提高产出」的隐蔽 P2W 逻辑；三角洲 3×3 任务要求 75 万战备、且限时，玩家抱怨「像打卡上班」，反而催生代练。工坊里应把安全箱格数与契约评价/声望解锁绑定，默认给足 2×2 起步。
- **经济失控：货币超发、通胀、越玩越穷**：不删档+高回收会把经济体推向通胀；3 楼猫的「不可能三角」意味着必须取舍。需要显式设计金币沉没点（税费、入场费、修理、重随）并把通胀预期写进规则说明，否则后期「摸金动力枯竭」。
- **把动态爆率做成暗改，击穿玩家信任**：三角洲动态爆率本是留存设计，但 VGO 等批评把玩家从「与对手博弈」推成「与系统博弈」；游戏寿司警告「一旦玩家觉得你有，信用体系瞬间崩塌」。工坊规则面板是透明的，这反而是优势：补偿机制应明示数值。
- **死亡惩罚「太痛」：全损 + 无保险 + 无低保**：《猎杀：对决》设计总监给出的尺子是「会痛，但不要太痛——约一小时可补回损失」。暗区全装 100–300 万 vs 跑刀 <5 万的梯度表明，没有低成本入口的搜打撤会把新手直接筛掉。至少要同时提供「跑刀入口 / 安全箱 / 制式装备券 / 保险」中的 2–3 项。
- **奖励强制绑定 PVP，牺牲休闲玩家**：《燕云十六声》渡尘墟把限定奖励绑到 16 人 PVP 搜打撤，导致剧情/风景玩家被迫参战、口碑两头落空；《永劫无间》制作人也批评直接套用塔科夫框架与武侠题材不适配。模板改造要给「单机/低对抗」路径留收益。
- **缺少结算复盘，玩家不知道「为什么死」**：掘金原型的做法是把所有成功/失败入口都汇入 finishRaid()，先判断 mode !== 'playing' 防重复结算，先收集背包快照、算收益、写档案再展示；同时给出失败原因（超时/阵亡/未撤离）。没有结算明细的失败最容易转化为差评。
- **读条过长且不可跳过 → 「罚站」，玩家最反感**：NGA 玩家直接吐槽「开箱子还要读秒」；《全球使命3》金箱 8 秒被戏称「罚站亭」；ARC Raiders 1.13.0 暗中调慢掠夺速度（社区报告约 +30% 揭示时长）引发争议。读条必须与威胁绑定（5 秒搜寻期间对手能赶到），单机无威胁时读条就是纯等待。对策：2–8 秒上限、双击跳过动画、显示精确读条与打断规则、给编辑者「关闭读条/加速」开关。
- **安全箱无成本 → 最优解变成「跑刀」，押注感消失**：知乎《搜打撤游戏的安全箱错在哪里》批评安全箱不需要决策就能使用，高价值物品入箱只考算数与手速；三角洲 3×3 靠赛季任务/合金获取且赛季回收，又引发付费与留存争议。对策：禁入类别、格数阶梯、取出读条与不可战斗内使用、每局放入次数上限；或让安全箱只能保「已投保」物品。
- **格子 + 重量双约束难以平衡，整理变成劳动**：UPV 论文直言可视网格易上手、难平衡；17173 讨论指出格子管数量、负重管速度，只留一个会削平设计，两个都做又容易「一味丢弃」。三角洲社区强调「只看总格数没用」——隔断/异形格让 2×5 长枪放不进 28 格的包。对策：整格矩形、默认无隔断、R 旋转、一键整理、拒绝半格/嵌套；默认只启用格子，重量作为可选规则。
- **多人/后开者抢箱，掉落归属与进度继承反客为主**：「先摸后拿」：先开者有抬手动画，后开者直接进界面并继承已转进度，甚至秒出；掉率归属还按先开者计算，出现「大红都进你包了又没了」。若工坊带召唤物/队友或联机，必须先定「谁是归属者」与「进度是否共享」规则，否则读条反而惩罚认真搜刮的人。
- **保险规则不完整 → 漏洞、重复赔付与玩家不信任**：The Cycle 曾因复制漏洞把赔付送达由 45 分钟上调到 6 小时；EFT 明确 MIA/被拾走/AI 搜尸/邮件过期不返，消耗品与安全箱不可保；ABI（PC）根本没有保险，却被攻略误传「15–20 分钟返还」。三角洲保费 ≈ 装备价值、赔付约 70%，存活率低于约 70% 才划算。对策：所有「不返」条件写进规则与 UI 提示；结算采用事务式一次发奖；不要照抄「保费 = 全额」这种反直觉比例。
- **掉率黑箱与种子不可复现**：三角洲被玩家质疑存在「战损补偿/动态掉率」算法；本项目既有约定也要求随机数不影响种子复现。搜刮/容器/掉落应走同一 RNG 与 seed，并在编辑器与导出说明里公布权重与有效概率；避免隐藏的动态修正，否则工坊作者与玩家都难以复盘。
- **读条边界条件未定义：读秒最后一秒、超时、掉线、暂停**：《绝区零》搜打撤出现「差 1 秒撤离失败」；《全球使命3》读秒被打断则全部清零；GTI-2D 把撤离判定准确率列为 100% 的要求；whitepaper 要求倒计时可中断并给可读反馈。需要在规则层明确：移动/受击/技能是否打断、打断后清零还是保留进度、剩余 0.5 秒宽限、超时与击杀同时发生的优先级。
- **容器/掉落表写死，全图只刷最短路线**：ARC Raiders 的容器表是位置相关动态池（住宅区红柜出住宅物资；锁房、夜战会改表）；三角洲社区也形成「<3×3 可跳过」的固定路线。若所有容器掉落相同，玩家会只走最短路径并跳过读条内容。对策：按区域/契约轮次/词缀改权重（tierBoost、zone table），每局随机 2–5 个高价值点，让「值不值得停下来搜」成为决策。
- **把长局读条原样搬进 60–180 秒短局**：三角洲 5s+2s、渡尘墟 20 秒、Marathon 30 秒前置 +10 秒、RoR2 90 秒，都是为 20–45 分钟局设计的。照搬到 120 秒局时，读条会占 20%–70% 时长，玩家大半时间在「干等」。对策：所有读条按时长比例缩放（搜刮 1.0–2.5 秒、撤离 3–5 秒），总读条 ≤ 单局 15%，并做成可取消。
- **撤离点变成「守尸点 / 必死陷阱」**：单一固定撤离点、读条离开即清零、读条期无限刷怪、受击直接重置，都会让撤离失败变成唯一结局：渡尘墟 20 秒读条常被偷袭、Darktide 为此在 Tech Test 3 后改成离开后回涨、白皮书列出「入口单一 / 倒计时不可移动 / 缺替代路线」等蹲守诱因。对策：2 个撤离点；离开按 50%/秒回落而非清零；受击只暂停 1 秒；追兵有数量上限；保留冲刺/位移或一次性撤离道具。
- **安全箱/保险给得太满，紧张感归零**：安全箱等于半个背包、保险 100% 赔付、超时也能拿全额，会让玩家无脑进场、不再计算「何时收手」。Marathon 转而取消安全口袋，MISFITZ 也明确说削弱损失会让撤离游戏退化成「多几步的死亡竞赛」。对策：安全箱 1–2 格且禁放大件、保险 50%–70% 且有上限、超时不赔、高难词缀可关闭保险。
- **死亡惩罚与新手保护两头做过头**：全损且首局必死会造成退坑（Galaxy 把「失去一切」的恐惧列为品类首要入门障碍）；全部保底又会让经济通胀、没有紧张感。ARC、三角洲、渡尘墟的共同做法是「第一段免费/券制，之后恢复真实风险」。对策：前 2 局软失败 + 免费保险 + 首次阵亡保留 1 件，第 3 局起恢复真实掉落；保底只覆盖「安全箱 + 击杀赏金」。
- **背包做成俄罗斯方块或属性对比表**：MISFITZ 因玩家站着比数值而砍掉随机属性掉落；Marathon 因物品种类过多、堆叠过小被批无法快速比较。短局里每次停下对比 3 秒以上都在破坏节奏。对策：单格单件、4–8 格、只显示品质 + 标价 + 1 条词缀，自动排序与自动分解低品质，不要做形状旋转与多页装备属性面板。
- **经济通胀：高价值箱过多、保底过高、没有回收口**：「搜打撤不可能三角」说明搜/打/撤三者不能同时拉满；binkbink 的修正规则是直接把高价值箱数量减半；缺少税、保险、扩容等回收口时金币会迅速贬值。对策：4 箱里仅 1 个密匣、价值 5–8 倍而非 20 倍；固定门槛 + 10% 保管费 + 5% 兑现税 + 每周上限；每 5 局只改 1 个数字。
- **超时/MIA/最后一秒规则不清，出现「拖时间吃保底」或「最后一秒被吞」**：Tarkov 规定 MIA 不返保险、实验室不返，否则玩家会故意拖到超时；Hunt 在最后一枚代币撤离后把全局缩到 5 分钟；Marathon 玩家反馈最后 10 秒撤离倒计时被高优先级音频盖掉（检索摘要）；渡尘墟攻略也提到读秒阶段被偷袭。对策：明确「超时＝阵亡且保险不赔」；最后 10 秒独立高优先级音轨 + 红闪 + 屏幕震动；结算分项列清「带出 / 掉落 / 理赔 / 保底」。
- **信息不可读：靠地图猜圈、没有显式倒计时**：Dark and Darker 不做统一屏幕倒计时、Darktide 靠腐化与毒气表达超时；这在 PvPvE 老手里可行，但课堂演示与新手看不懂「为什么突然失败」。Neon Burrow 明确「可读性优先于意外」，teemo 的上手分析也要求「先知道出口在哪，再知道里面有什么」。对策：显式倒计时 + 目标文字常驻 + 撤离点三态 + 「背包 x/6 · 安全箱 x/2 · 撤离 30s 后开启」HUD。
- **「搜」压过「打」，ARPG 割草玩家无聊**：如果地图跑动多、箱子多、精英少，割草玩家会变成「开箱模拟器」；反过来「打」压过「搜」则退化成原地刷怪。Hades 的节奏是 30 秒一房、40 秒一次奖励选择。对策：让精英守箱、击杀掉钥匙/解锁密匣、连杀提高下一箱品质；搜刮/移动时间 ≤ 40% 时长；每 25–40 秒必有一次战斗或二选一。
- **结算与重开太慢，短局复玩率崩**：MISFITZ 把「失去战利品→再来一局」压到约 3 秒；若结算屏堆长文、逐件动画 5 秒以上、重开还要点三次，60–180 秒短局的节奏优势会被抵消。对策：结算总动画 ≤2.5 秒可跳过、固定 5 行关键数字、底部直接放「再来一局」；重开 ≤3 秒。
- **把多人机制错配进单机/课堂场景**：「先摸后拿」、队友抢箱、队友倒地拖时间、撤离点被敌方蹲守等机制依赖多人；在 pixi-arpg 单屏单机里生搬只会增加规则噪音。若未来做联机，则必须按容器首次开启者锁定进度与掉落归属、撤离读条同步但不共享资格（参考 Darktide 全队计时、个人各自撤离）。
- **音频优先级与无障碍缺位**：多条提示音叠加时，最关键的最后几秒撤离提示反而可能被静音（Marathon 社区案例）；读条环无震动/无色弱形状编码也会让移动端或课堂投影看不清。对策：建立音效优先级表（撤离倒计时 > 受击 > 击杀 > 金币），为读条/撤离提供形状+颜色+文字三重编码，并尊重 reduced-motion。

## 六、对「悬赏猎人 / 猎杀契约」搜打撤改造的落地建议

### 搜打撤核心循环与代表作品

- [高 · 规则字段] 重定义单局结构：把 bounty 从「5 轮 × 45 秒限时连战」改成「1 场 210 秒的突袭（Raid）+ 3 份可自由安排的契约」。新增 ModeRules：bountyRaidSeconds（默认 210，范围 90–420）、bountyWarnRatio（默认 0.25，剩 25% 计时转红并脉冲）、bountyContractSlots（默认 3）；保留 bountyContracts 但语义改为「本局可完成的契约数（1–12）」，取消每份契约独立倒计时（或改为可选的软倒计时，只在超时后让目标逃逸但不判负）。
- [高 · 局内玩法] 搜刮读条与容器分档：新增可交互容器 LootContainer { kind, searchSeconds, rarityWeights, guaranteedItem }，三档：普通补给箱 0.8–1.2 秒、精英/契约目标掉落 1.8–2.5 秒、核心/首领宝箱 3 秒。读条必须站定、移动超过 1 格或受击即中断；读条环上方显示「暴露 2 格」风险提示；一局只放 3–5 个容器，避免「搜」挤占「打」与「撤」。
- [高 · 局内玩法] 背包与安全箱：bagSlots 默认 8（可配 4–12），safeBoxSlots 默认 2（可配 0–4）；物品增加 slotSize（普通 1 格、高稀有/大型 2 格）；悬赏凭证固定 1 格且不可入安全箱；安全箱内物品撤离失败保留，但不计入图鉴/首通解锁（对标 Tarkov 仅存活才获 FiR）。背包界面常驻显示「占用 / 估值 / 若阵亡将损失」。
- [高 · 局内玩法] 撤离点系统：每局 2–3 个撤离点——常驻 1 个（开局可用，位于地图另一侧）、条件 1 个（交悬赏凭证或击败 1 名契约目标后开启 10–15 秒窗口）、随机 1 个（仅普通难度，位置每局变化）。进入半径读条 3 秒，离圈/受击重置，最后 0.6 秒锁定；条件点开局 30 秒后才显示、最后 30 秒关闭；有人进入 2 格内时播放提示音并短暂暴露（对标 Hunt 马车/船笛）。
- [高 · 局内玩法] 阵亡、超时与结局判定：新增 RaidResult { outcome: 'extracted' \| 'kia' \| 'mia' \| 'runThrough', carriedValue, keptValue, lostValue, contractsDone, duration }。KIA/MIA 均丢失背包物品，安全箱保留；背包内物品生成「遗物袋」留在原地 1 局，下一局可拾回 50%（可关闭）；Run Through：在局 <45 秒且 0 契约 → 物品保留但金币 -30%；结算页逐项展示「带出 / 损失 / 净收益 / 失败原因」。
- [高 · 经济闭环] 局外「猎人营地」经济闭环：三档配装——跑刀（0 成本，白装，带出金币 -20%）、标准（押金 100–150 金，推荐配装）、重装（押金 300–400 金，开局 1 条恩赐/词缀）；回收口：押金 10–20%、修理 10%、保险 15%（3 局后返 50%）、黑市手续费 5–8%；高稀有装备可分解为词缀/恩赐解锁材料（物品经济出口，防货币空转）。面板显示「本局期望净收益/成本比」，目标区间 1.15–1.30，>1.5 标黄提示通胀。
- [中 · 局内玩法] 悬赏凭证与公开风险：击杀契约目标后掉落 1 格「悬赏凭证」并触发 2 秒全图公告 + 6–10 秒小地图光柱，同时刷 1 波追猎者/精英（替代 PvP 压力，让「撤」有张力）；持有者获得 +15% 金币或移速；完成契约后 15 秒内撤离额外 +20%（鼓励「落袋为安」）；阵亡时凭证消失（对标 Delta Mandelbrick）。
- [中 · 规则字段] 把现有四词缀改造成「风险放大器」并明示风险/收益：迅捷（目标移速+，击杀后暴露时长+50%）、铁壁（目标减伤+，掉落占格+1 且读条 +30%）、狂怒（目标主动追猎玩家、优先冲撤离点）、重金（凭证与金币 ×2，但引来更强追猎者且广播时间翻倍）。HUD 与编辑器为每个词缀显示「风险 +X / 收益 +Y」标签，保留 bountyModifierCount/Strength 的缩放语义。
- [中 · 编辑器] ModeRules 与配置体检：新增字段组——搜（bountyLootSearchSeconds、bountyContainerCount）、打（bountyRaidSeconds、bountyTargetEscapeSeconds）、撤（bountyExtractPoints、bountyExtractHoldSeconds、bountyExtractGated、bountyExtractRandom）、局外（bountyBagSlots、bountySafeBoxSlots、bountyInsuranceRate、bountyEntryFee、bountyDeathDropRatio、bountyRunThroughSeconds）。体检规则示例：extractHold < raidSeconds/2、safeBoxSlots ≤ bagSlots、容器总读条 ≤ raidSeconds×0.4、未设撤离点则阻止保存发布；提供「新手友好 / 硬核」两套预设。
- [高 · 界面反馈] HUD 与教学：顶部「突袭时钟」在最后 25% 转红并脉冲，旁边显示背包占用与估值；屏幕边缘给撤离点方向箭头与距离；读条环分「搜刮 / 撤离 / 拉闸」三色，读条时标明可被打断；首次进入用 3 张卡片讲清「搜→打→撤」「死掉掉背包、安全箱保留」「撤离读条会被打断」；结算页给出「为什么失败」。
- [中 · 模板] 新模板「猎杀契约 · 搜打撤」：作为独立 template 与 bounty 并列，复用现有波次、精英目标、词缀、装备掉落、恩赐、连杀与每日挑战；默认配置：3 份契约 × 1 目标、210 秒、2 撤离点（1 常驻 + 1 交凭证）、背包 8 + 安全箱 2、三档配装、保险开启、追猎者开关开启；模板描述明确「袋里多少，死了就掉多少」。
- [中 · 经济闭环] 新手/连败安全网：首局免费保险 1 次 + 跑刀券 1 张；连败 2 局后获得跑刀券并让补给材料 +20%（ARC Scrappy 思路）；前 3 局不刷追猎者、不启用重金词缀；当服务器/本地统计撤离成功率 <35% 时自动下调追猎者刷量与精英血量（沿用现有难度档位机制）；既保留风险又避免贫困循环。
- [中 · 界面反馈] 把「带出价值 / 净收益 / 存活时长」接入每日挑战与本地挑战榜，作为搜打撤独立排行维度；金币与普通模式分开记账或设每日上限，避免用无尽/波次模式刷钱反哺搜打撤经济（防止跨模式套利）。

### 悬赏契约、商人经济、阵亡掉落与经济闭环（pixi-arpg 搜打撤改造调研）

- [高 · 局内玩法] 把 bounty 从「限时连杀→即时掉落」改为「接契约→搜刮→击杀→携带信物→撤离兑现」循环：保留 bountyContracts 表示本局需带出的契约数，bountyTargets/bountySeconds 作为每份契约的悬赏时限；击杀目标后不再立刻掉金币与高稀有装备，而是掉 1 枚占 1 格的「契约信物」（阵亡即掉），撤离成功才按 bountyLootEnabled 结算金币与高稀有装备。
- [高 · 局内玩法] 新增阵亡掉落与安全箱/保险结算：ModeRules 增加 bountySafeBoxCols/Rows（默认 2×2=4 格，成就或赛季解锁 3×3=9 格）、bountyInsuranceRate（18%–25%）、bountyInsuranceDelay（2 局后返还）、bountyDropOnDeath（默认开）；阵亡时未保护的背包/装备掉落，安全箱内保留，已投保物品延迟返还，契约信物丢失，结算页分「带出 / 保险 / 损失」三栏。
- [高 · 规则字段] 搜刮读条分级与打断：新增 bountySearchTimes（低/中/高/保险箱，建议 1.2 / 2.5 / 6 / 12 秒）与 bountySearchInterrupt（受击打断并保留 50% 进度，搜索时禁移动/攻击）；读条进度条按物品稀有度分色，金/红物品开始读条时给屏幕边缘预警；对照暗区 Infinite 按价值调整搜索耗时、普通容器 2.25–3.17 秒与加密保险箱 12–22 秒的实测。
- [高 · 经济闭环] 悬赏契约板持久化：在 achievements.ts 的 MetaProgress 旁增加 contractBoard / activeContracts / rerollCount / lastRefreshAt；每 7 天刷 3 个契约（1 主 2 支），2 次免费刷新 + 递增金币刷新（500/1,000/2,000），可锁定 1 个，刷新 3 次保底高难契约；目标覆盖击杀、带出信物、搜索容器、指定撤离点；任务过期只失去奖励、不额外惩罚。
- [高 · 经济闭环] 商人声望与分级货架：持久化 merchants（军需官/黑市/工匠）声望 0–5 级，每级解锁 2–4 件商品、买价 -5%/级、卖价 +2%/级（卖出基准价 = 售价 60%）；日常契约 +0.01–0.05 声望、重掷 -0.01；最高稀有装备与红/金弹药不出售，只能局内带出（对照三角洲前 20% 武器 raid-only）。
- [高 · 局内玩法] 撤离点三类型与暴露读条：每局生成 3 个撤离点——固定 7 秒无门槛、条件 10 秒（无背包/未击杀精英/清空 2 个悬赏目标）、限时付费 10 秒（开局 2 分钟后开放，20–50 金币或 10% 带出价值，单次）；读条期间全图广播并显示 HUD 方向指示，最后 60 秒全部关闭；可配 bountyExtractPoints / bountyExtractSeconds / bountyExtractCloseAt。
- [中 · 经济闭环] 金币回收矩阵：引入持久化「余烬币」，单局结算后自动扣除装备修理 15%–30% 价值；工坊 3 分支（安全箱扩容 / 保险折扣 / 商人议价）各 3 级，总回收目标为净收益的 40%–55%；交易税 5%–15%；周收益软上限（当周最高单局 ×3，超出部分转不可流转「典藏/勋章」）。
- [中 · 规则字段] 破产保护三件套：余额低于基础装成本时触发一次性备用金（3–5 次基础装成本，后续收入 10%–40% 自动偿还）；「征召契约」免费入场（随机白绿装、无安全箱、无保险，冷却 20 分钟，工坊情报分支 -15%/-25%/-35% 后可缩至 8 分钟）；前 3 局保险免费，连续 3 局阵亡后下一局低烈度（敌人 -20% 或掉落 +20%）；新增开关 bountyBankruptcyProtection / bountyConscriptCooldown。
- [中 · 界面反馈] 搜打撤 HUD 与结算页：HUD 增加契约进度条（目标数/剩余秒）、背包格与单格价值、安全箱 4/9 格、撤离点雷达（可用/关闭/条件未满足）、按品质分色的搜索读条、「撤离中」全图提示；结算页三栏（带出折算 / 保险返还 / 阵亡损失）+ 本局风险收益比与历史撤离率。
- [中 · 模板] 新增「猎杀契约 · 搜打撤」模板与三套预设：在 studio/templates.ts 现有 bounty 模板旁派生——A「轻装跑刀」（征召契约、小背包、无安全箱）、B「标准猎杀」（2×2 安全箱、基础保险、3 个撤离点）、C「精英押宝」（3×3 安全箱、高价值装备、1 个限时撤离点 + 高词缀），模板说明中标出风险/收益与推荐玩法。
- [中 · 编辑器] 新字段接入 schema / validate / 一键修复 / 配置体检：在 types.ts ModeRules、schema.ts、validate.ts 增加并校验 bountySafeBoxCols/Rows（1–9 格）、bountyInsuranceRate（0–100）、bountySearchTimes（0.5–30 秒）、bountyExtractPoints（1–4）、bountyRerolls（0–10）、bountyBankruptcyBuffer（0–10 次基础装成本）；配置体检新增警告「安全箱格数 ≥ 背包格数 → 阵亡掉落失效」「撤离点 0 个 → 无法通关」「保险 0% 且无免费局 → 破产风险」，自动修复沿用 validate.ts 现有 bounty 分支写法。
- [低 · 局内玩法] 词缀从纯难度扩展为经济风险倍率：迅捷（时限压力，奖励 +10%）、铁壁（破甲消耗，奖励 +15%）、狂怒（伤害提升，奖励 +20%）、重金（金币 ×1.5）；bountyModifierStrength 控制斜率（每点强度 +5%）；目标击杀后掉 token 且必须带出，奖励与风险显式挂钩。
- [低 · 经济闭环] 赛季软重置与转生：赛季 6–8 周，赛季结束将货币的 20%–50% 折算为不可流转「典藏点数」，保留成就、图鉴、外观、永久仓库格/技能点；声望满级可主动「转生」（清空仓库、获得 1 个永久槽位），不强制删档。

### 撤离点设计与局内节奏（悬赏猎人 / 猎杀契约 → 搜打撤）

- [高 · 规则字段] 新增战局时钟并重构 bountyContracts 语义：保留 bountyContracts（默认仍为 5 份，含义从轮次改为『局内可接契约数』）与 bountySeconds（单份契约限时），新增 bountyRaidSeconds（默认 420s，战局总时长）、bountyBroadcastAt（默认 [120, 60, 30] 秒）、bountyContractExposeSeconds（默认 25s）。现有 game.ts 的 bountyRound/bountyLeft/bountyPhase 状态机改为 `phase: search\|hunt\|endgame\|extracted\|dead`；超时不再整局失败，而是该契约失效并转入追猎压力。落点：src/game/types.ts（ModeRules）、src/game/game.ts:643-645/1926-1975、src/editor/editor.ts:1233-1239。
- [高 · 规则字段] 新增撤离点字段族与类型开关：extractPointCount=3、extractAlwaysCount=1、extractRandomChance=50（%）、extractRandomOpenAt=60、extractRandomWindow=90（秒）、extractChannelSeconds=8、extractChannelWarmup=1.5、extractInterruptOnHit=true、extractChannelCancelRefund=50（%）、extractPointCooldown=10、extractPaidCostPct=10（背包估值抽成，最低 200 / 封顶 2000 金币）、extractPaidSlots=1、extractLockedBroadcast=20、extractLockWindow=90、extractCloseSchedule=[0.6, 0.8, 0.92]（战局时间比例）、extractWeightTier=50/30、extractDropBagKeepSlots=2。单机不设『合作撤离』，改为『双契约信标撤离』或省略。同步在 src/game/validate.ts 与 src/game/schema.ts 增加默认值与迁移（旧模板未设新字段时，以 bountySeconds×bountyContracts 作为战局时长并保持旧行为）。
- [高 · 局内玩法] 实现可打断、可移动的撤离读条：进圈 1.5s 暖机→8s 读条（移速 -50%、可主动取消回退 50%、受击打断清零、出圈清零、该点 10s 冷却）；读条期间每 2s 触发一次声呐脉冲（小地图半径约 1.5 屏、可见 8s）并伴随屏幕边缘涟漪。取消/打断要在 HUD 给明确文案（『读条中断——退回 4.0 秒』），避免玩家以为卡住。落点：src/game/game.ts 新增 extract 状态与 update 逻辑，ui.ts 读条环。
- [高 · 局内玩法] 落地三阶段节奏与撤离点关闭排程：0–20% 低压探查（不刷精英、宝箱读条 1.5s）；20–75% 契约猎杀 + 词缀精英 + 复用 waveEvents（把血月/金雨设为中后期事件）；75–100% 每 60s 关闭 1 个撤离点（随机点→付费/条件点→仅留常驻点至最后 15s）。开局一次全图广播 + 小地图显示每个点的开放/关闭倒计时；随机点小地图只显示『?』，靠近 20 格或使用侦察才揭示（塔科夫 '?' 设计）。
- [高 · 局内玩法] 单机版反伏击设计（把 PvP 蹲守转译为 AI 伏击）：撤离点布置 2–3 个入口与 1 条高危捷径 + 1 条低危绕路；撤离圈 15m 内不刷普通宝箱；玩家在圈内滞留 >12s 且未读条 → 标记『伏击者』，20s 后 1 只带迅捷/铁拳词缀的精英从最近入口进场（进场前 1.5s 地面震动/音效预警）；读条中断后 10s 冷却。原则是提高埋伏成本而非禁止埋伏（白皮书）。
- [中 · 局内玩法] 契约完成 = 一次『放逐式承诺』：完成 1 份契约后回血 30–50%，掉落 1 枚可带出的『赏金信物』（高倍结算），全图广播 5s、暴露状态持续 20–30s，并解锁一个本局条件撤离点。让玩家在『完成下一份契约』与『趁暴露结束前撤离』之间反复权衡。可把现有 bountyModifier 的『重金』词缀改为『完成契约后撤离奖励 ×1.5，但暴露时间 +10s』。
- [高 · 模板] 把 bounty 模板升级为『悬赏猎人 · 猎杀契约（搜打撤）』专属模板并配 1 个内置示例作品：预置 3 撤离点（1 常驻/1 随机/1 付费）、2 个契约信标、1 套搜打撤恩赐池（『踏风撤离』读条 -25%、『静默潜行』读条不发声呐、『重装押运』安全箱 +1 格但移速 -10%、『赏金嗅觉』显示随机撤离点）与专属成就（极限撤离：剩 5s 内撤离；空手而归：0 金币撤离；满载而归：单局带出 ≥X 金币）。改 presets.ts / templates.ts，编辑器描述与规则摘要同步更新。
- [中 · 经济闭环] 经济闭环与阵亡掉落：安全箱固定 1–2 格且只收小件（武器与 3×3 级高价值物不可入箱）；阵亡掉落背包其余全部；付费撤离在开始读条时按背包估值 10% 扣费（最低 200、最高 2000）；成功撤离按『契约完成数 × 连杀等级』结算额外金币；带出估值 <300 金币触发跑撤保底 10%；被伏击者击杀的掉落物可在原地留下一部分（降低全损挫败）。与现有 loot.bagCap、稀有度、金币倍率字段衔接。
- [中 · 界面反馈] HUD 与结算可读性：顶部时钟改三段色带（蓝→黄→红），120s 起每秒脉冲、60s 起音乐升压；撤离点卡片显示『类型图标 + 开放倒计时 + 读条进度 + 是否会被打断』；读条期有环形进度与『受击中断』提示；撤离成功结算面板逐件亮出带出物品并列出阵亡损失，给出 S/A/B/C 评级与金币明细（复用现有挑战评级 UI 思路）。
- [中 · 规则字段] 与既有系统联动：祭坛（altar）新增撤离类抉择——『献祭 50% 当前金币换随机撤离点揭示』或『献祭 1 个恩赐换读条免打断 1 次』；命运之门（gate）三选一加入『撤离保险』选项；killStreak 达阈值提升下一份契约词缀强度与金币倍率；waveEvents 的『血月』设为终局 60s 双倍掉落但声呐暴露 ×2。
- [中 · 编辑器] 编辑器『撤离点』分组与校验：在 editor.ts 悬赏契约规则区新增 extract 分组（类型开关 + 读条/关闭排程/付费/随机/限重字段），并在 ruleFeatureDefs 增加『撤离点系统』总开关；校验：至少 1 个常驻或保底点、读条 3–30s、随机窗口 ≤ 战局时长 - 60s、关闭排程覆盖到剩余 ≥15s、付费费用 ≤ 局内金币上限 80%；模式规则提示（editor.ts:756 / :1550 附近）输出『预计战局 7:00 · 3 个撤离点（常驻/随机/付费）· 终局 120/60/30 广播』摘要。同时给旧示例做 schema 迁移并补测试。
- [低 · 局内玩法] 末段空间压力『余烬裂隙扩张』（AZ3 辐射圈原型）：2 个候选裂隙原点，开局 60s 后锁定并显示最大扩散圈；红圈从最热区向外推进，踏入持续掉血/移速 -30%；落在圈内的撤离点读条 +50% 但开启『紧急撤离』短读条（4s）作为风险补偿；圈只做外扩不做全图全灭。
- [低 · 局内玩法] 声音暴露系统（只作用于 AI，不加 PvP）：按白皮书距离段设定声呐半径——近战 15m、中程技能 35m、远程 80m、大招 80m，小地图显示 2s 波纹；潜行/静步 -50%；撤离读条固定 10m 脉冲每 2s；精英追猎者与伏击者依据声呐事件寻路。加一个调试开关便于测试。

### 中文语境下的搜打撤实践与玩家认知

- [高 · 规则字段] 把 bounty 的 5 轮「限时猎杀」改为「行动四阶段（带→搜→打→撤）」：每份契约 = 一次潜入行动，开局先选带入配装/词缀下注（带），局内前 45% 时长搜刮容器与高价值点（搜），中段猎杀精英悬赏目标（打），最后 15% 开启撤离窗（撤）；完成契约的判定从「击杀数达标」改为「在时限内抵达撤离点并完成撤离读条」；五份契约全清且成功撤离为通关。现有 bountyContracts/bountyTargets/bountySeconds 可保留字段名但语义改为「行动数 / 每份精英目标数 / 单局时限」，默认 5 份 × 3 目标不变，bountySeconds 建议由 45 提到 120–180 秒以容纳三段节奏。落点：src/game/types.ts（ModeRules）、src/game/game.ts（bountyPhase 状态机，约 1938–2120 行）、src/game/ui.ts（目标面板文案）。
- [高 · 局内玩法] 实现「搜刮读条 + 风险窗口」：场景内放置可搜索容器（普通物资箱 0.8–1.2s、精英/武器箱 1.5–2.5s、悬赏保险箱 3.0–4.0s），读条期间玩家移速×0、不能攻击/冲刺，按移动/受击/使用技能打断；读条完成后弹出品质结算并给容器打「已搜」标记；读条时播放递减滴答声，并在 12 米半径内让敌人进入「警觉」状态（把现有敌人 AI 的警戒/追击状态机接上）；再给读条 2–3 档加速来源（恩赐/装备词缀 -20%/-40%；或「双开」终极效果），复刻塔科夫「搜索技能满级同时搜两个容器」。读条时间从规则字段读取，便于编辑器调节。
- [高 · 局内玩法] 把现有 loot.bagCap（默认 30）改造为「局内背包格」，并新增「安全箱」小网格（建议 2×2=4 格起步，局外成长到 3×3=9 格，默认规则 bountySafeSlots=4）：背包物品按品类占 1–4 格（枪械/大件多格、小件 1 格），撤离成功全部带出；阵亡只保留安全箱内物品，其余 100% 掉落。局内允许把背包物品拖入安全箱（消耗 0.5s 操作 + 短暂定身），安全箱不能放武器与超大件（红品质大件）——直接复刻三角洲/暗区的取舍：摸到大红却塞不进 2×2 时被迫「核算」是保留还是丢包。安全箱不必付费购买，改为通过契约评价/声望解锁，规避 P2W 争议。
- [高 · 局内玩法] 加入撤离点系统（每局随机开放 2 个）：(a) 常规撤离点——进入范围站定 5–6s，离开/受击清空进度，范围内普通移动不清空；(b) 条件撤离点——轻装撤离（背包已用格 ≤5 或 负重 ≤50% 时读条减半）、付费撤离（支付 bountyExtractCost，演示 50–200 金币，站 30s/清空重置）、丢包撤离（清空背包立即撤离，用于保命）；(c) 拉闸撤离——与现有波次/祭坛联动：清场后拉闸，全图警报 + 30s 倒计时（按 45→180s 缩放 3 分钟公式），倒计时结束人在圈内即撤出。HUD 上给撤离点方位箭头与倒计时大数字；最后 10% 时间进入「撤离窗」时全图提示。
- [高 · 经济闭环] 建立死亡掉落与保险/破产保护闭环（economy）：(1) 阵亡结算：带入装备价值按 bountyDeathDropPct（默认 100%）损失，背包搜刮物全丢，安全箱保留；结算页列出「带出 / 损失 / 保留」三栏。(2) 可选保险：进局前按带入装备价值的 bountyInsuranceRate（默认 10%，可调 8–15%）投保；阵亡且未被回收时 1 份契约后返还（复刻塔科夫 0.18–0.45× 与暗区 8–12% 的区间，演示取整）。(3) 破产保护：仓库金币低于 bountyLoanThreshold（如 200）时开放「战备支援金」——免费制式套装（初级/中级两档价值约 3/10 局平均收益）或贷款，撤离后自动抽 20% 收益还款；再提供 0 成本「跑刀入场」（仅基础武器，带出价值 ×0.8），让失败者总有翻身路径。
- [高 · 经济闭环] 重排经济闭环：把「搜刮所得」与「悬赏悬红」分成两条收益线并做金币沉没点。(1) 回收：撤离带出的物品按品质折算金币（复用 loot.goldMultiplier），商人回收价 = 基础价 ×0.7，随机出现 1–2 个「溢价求购」物品（×1.5–2.0），复刻鸭科夫 NPC 8000 vs 玩家市场 2.6 万–50 万的价差感；(2) 税：卖出手续费 10–13%（可配置），上架/刷新词缀另收费；(3) 消耗：入场费（按战备价值分档）、修理费（装备耐久）、词缀重随费用。目标让「玩家时均收入略高于装备损耗成本」，避免「越玩越穷」。
- [高 · 规则字段] 用精英悬赏目标把守高价值容器，拉开「战斗收益 3–5 倍」差距：每份契约的 bountyTargets（3）名精英中，1 名携带「悬赏凭证」（击杀后掉落并需 3s 读条拾取），1 名绑定高价值保险箱钥匙；纯搜刮流可以在时限内拿普通物资撤离（低收益低风险），打精英才能拿到红品质/倍率物品（高风险高收益）。现有词缀池（迅捷/铁壁/狂怒/重金）保留，并把「重金」改为「掉落价值 ×1.5，但该精英附近 2 个容器读条 +50%」，让词缀直接改变搜打撤取舍。
- [高 · 界面反馈] HUD 与结算页适配搜打撤：新增背包格/已装价值/安全箱状态条、搜索读条环（带剩余秒数）、撤离点方向与距离、撤离读条进度条、局内「已带出价值 vs 已损失价值」实时估算；结算页做三栏（安全箱保留 / 保险返还 / 永久损失）+ 复盘摘要（用时、击杀、搜索次数、撤离点、是否触发撤离窗），并给失败一局显示「下次建议」（如「剩余时间 25% 时应转入撤离」）。参考掘金原型的结算公式 success ? value + 200 + kills*40 + (quest ? 1200 : 0) : 0 与塔科夫四条止损线，把「贪还是撤」的判断点做成可见提示。
- [中 · 编辑器] 在编辑器规则面板新增「搜打撤」分组与校验（editor.ts 现有 bounty 字段区约 1235–1240 行、开关区约 1407 行）：bountySearchSeconds（普通箱）、bountyEliteSearchSeconds（高价值箱）、bountyExtractSeconds、bountyExtractPoints、bountySafeSlots（≤ 背包格数）、bountyBagSlots、bountyExtractCost、bountyDeathDropPct、bountyInsuranceRate、bountyEntryCost、bountyPayoutRate、bountyLoanThreshold/bountyLoanRepayPct（20%）；并加校验「撤离读条 < 时限×15%」「安全箱格数 ≤ 背包格数」「保险返还延迟 ≥1 行动」。难度预设同步缩放（presets.ts 148–150/186–188 的 bounty 分支）：轻松 = 读条×0.8/撤离 3s/安全箱 3×2/保险 5%；硬核 = 读条×1.3/撤离 7s/安全箱 2×2/无保险/死亡全损。
- [中 · 模板] 模板与预设：把 bounty 拆成 3 个可一键切换的搜打撤风格预设——「跑刀流」（低风险低门槛：0 入场费、安全箱 4 格、撤离点 3 个、精英词缀强度 0.85）、「猛攻队」（高投入高回报：入场费 200 金币、精英词缀强度 1.25、战斗收益 ×3）、「老六流」（撤离点条件更苛刻、敌人巡逻更密、重金词缀收益 ×1.5）——对标玩家黑话「鼠鼠/猛攻/老六」。同时更新 template 摘要与 html-export.ts 第 162–163 行的悬赏文案为搜打撤描述，保证导出作品与模板一致。
- [中 · 局内玩法] 反蹲与新手保护：撤离点周围保留 2 个以上入口与掩体，撤离点不刷在出生点视野内且与高价值区保持距离；开局 3 秒出生保护（参考北航项目 Bot 开局冻结 5 秒）；单机模式下撤离点不设名额上限、不设「超载失败」规则（吸取三角洲 5 人超载限制炎上教训）；可提供「撤离点潜伏精英」作为可预判的风险而非随机蹲点，并让小地图提前标出 2 个撤离点。
- [低 · 界面反馈] 面向短视频/课堂的高光反馈：为读条最后 0.5 秒成功、撤离倒计时 ≤3 秒进入撤离圈、安全箱刚好塞满、大红带出等节点加专属音效/慢动作/弹幕式飘字（如「极限撤离」「惊险」），并提供一键生成「本局战报卡」（带出价值、击杀、用时、关键词），适配陈泽杯式「最后一刻翻盘」与「3 秒撤离」的传播模式；类/演示模式可附「导演提示」旁白（复用现有 narrator/announce 机制）解释「贪还是撤」的决策点。

### 搜刮读条、战利品容器、背包与安全箱（悬赏猎人 / 猎杀契约 搜打撤改造）

- [高 · 规则字段] 新增 `bountySearch*` 规则字段组，把「搜刮读条」参数化：`bountySearchEnabled`（默认 true）、`bountySearchBaseSeconds`（1.2，0.3–4）、`bountySearchPerItemSeconds`（0.4，0–2）、`bountySearchRarityStep`（按稀有度每级 +0.3 秒，或显式数组 [0.3,0.5,0.8,1.2,1.8,2.5]）、`bountySearchResumePct`（0.5，被打断后续读比例）、`bountySearchHitPenaltySeconds`（0.5）、`bountySearchNoiseRadius`（240px）。在 `modes.ts` 默认配置、`rules` 校验（单件 0.3–3 秒、总读条 ≤ 10 秒）与编辑器 bounty 区块同步接入，并在 `html-export.ts` 的规则说明里补充。
- [高 · 局内玩法] 战利品容器实体 + 读条状态机：每份契约生成 2 个普通箱 + 1 个精英箱（击杀悬赏目标后掉落 1 个悬赏保险柜）；交互半径 90px，进入 searching 后角色固定、不能攻击，容器上方显示环形进度条与逐格翻开动画；移动超过 120px 取消（保留 `bountySearchResumePct` 进度），受击暂停 0.5 秒；搜完后进入拾取面板。
- [高 · 局内玩法] 逐件显形与稀有度时长：容器内物品初始显示为「?」，每件间隔 = `bountySearchPerItemSeconds` + 稀有度加成（白 0 / 绿 +0.2 / 蓝 +0.5 / 紫 +0.9 / 金 +1.6 秒，上限 3 秒）；玩家可中途停止，只取已显形物品；显形金/传奇时配套升调音效与轻微屏震；未取物品留在容器，再次打开无需重读。
- [高 · 规则字段] 四档容器的开放时间、产出与稀有度权重落地：普通箱 2 秒/1–2 件、精良箱 4 秒/2–3 件、稀有保险柜 6 秒/3–4 件、悬赏宝库 8 秒/3–5 件（必出 1 紫+）。两段式抽取：白 65 / 绿 22 / 蓝 9 / 紫 3.5 / 金 1.5（相对权重）+ 显式空箱权重 12%；每提升一档 `tierBoost` ×1.6。用统一的 `rollLoot(containerTier, rng)` 走既有种子 RNG，保证复现。
- [高 · 局内玩法] Tetris 背包：默认 4×5=20 格（可配 4×6 / 5×5 / 5×6），物品占格 1×1（钥匙/材料）、1×2（药/弹）、2×2（护甲）、2×3（大件）、3×4（悬赏核心/传奇）、2×5（长武器）；R 键旋转 90°，拖拽合法绿框/非法红框，仅 1×1 堆叠（上限 5–10）；禁止背包套背包、禁止半格与异形隔断，提供「一键整理」。
- [高 · 局内玩法] 安全箱（Secure Case）：初始 2×2（4 格），完成 3 / 6 / 10 份契约解锁 2×3（6 格）/ 3×3（9 格）/ 3×4（12 格）；禁入武器、护甲、头盔、胸挂、背包、消耗品；死亡保留。把 3×4 悬赏核心设为只能被 3×3 及以上安全箱带走，形成升级动机；规则增加 `bountySecureTier`（0–3）与 `bountySecureUseCastSeconds`（1.5）。
- [中 · 规则字段] 安全箱押注化：从安全箱取出物品需 1.5–5 秒读条并发出声音，期间不可操作；安全箱内物品不能在战斗中直接使用；每局放入安全箱最多 2–3 次；替换已有格子同样读条。避免「无脑塞箱」成为唯一最优解，让「落袋为安」与「留位给更大的东西」形成取舍。
- [高 · 经济闭环] 阵亡掉落 + 悬赏保险：阵亡时背包 + 穿戴装备掉为「刻名遗物箱」（60–120 秒内可被拾取，否则消失；本局悬赏进度清零），安全箱保留；新增 `bountyInsuranceEnabled`、`bountyInsurancePct`（20%）、`bountyInsurancePayoutPct`（0.5 或 1.0）、`bountyInsuranceDelayContracts`（1）、`bountyInsuranceMinValue`（500 金币起保）；被搜刮 / 超时 / MIA 不赔。局前界面显示「保费 / 阵亡可返 / 回本存活率（约 70%）」。
- [高 · 局内玩法] 撤离读秒与贪心决策：击杀当前契约目标后开启 1–2 个撤离点；进入后站满 `bountyExtractSeconds`（默认 10 秒）完成撤离，移动或受击中断并重新计时；读秒中显示精确倒计时与「差 X 秒」；每多完成一份契约，撤离点刷新延迟 +5 秒或数量 −1，让玩家在「继续贪」与「见好就收」之间取舍；撤离结算 = 背包 + 安全箱 + 契约赏金 − 保费。
- [中 · 界面反馈] 携带价值 HUD 与结算：常驻显示「携带价值」和「阵亡损失」（安全箱内容绿色、背包内容红色），拾取时数字 0.2 秒上跳；撤离成功弹出「带出估值 = 战利品 + 契约赏金 − 保费」；阵亡弹出损失清单与实际返还；把「每局战利品价值」接入统计与排行（对应 ARC 的 bag value 与 whitepaper 的「玩家死亡时背包价值」遥测指标）。
- [中 · 界面反馈] 开箱/拾取交互反馈与「先摸后拿」修正：开箱不做长抬手动画，双击交互键直接进入；拾取按稀有度升调 + 物品飞入对应格子 + 空格闪烁；提供「一键拾取 ≥ 紫」「一键整理」「一键回血」；若未来加入召唤物/队友，读条进度按归属者规则共享、掉落归开箱者，避免「后开者抢收益」。
- [中 · 局内玩法] 噪音与暴露：搜索开始时在 `bountySearchNoiseRadius`（默认 240px）内生成噪音波纹，吸引敌人或加快其巡逻；读条中屏幕边缘显示「暴露中」警示与「附近敌人 N」；提供搜刮向恩赐/词缀：「鹰眼」（读条 −20%）、「快手」（开箱动画 −0.5 秒）、「静音搜刮」（噪音半径 −50%，读条 +20%）、词缀「瘴气」（读条 +50%，掉落价值 +30%）。
- [高 · 编辑器] 编辑器与导出同步：在 `editor.ts` 的 bounty 区块新增「搜刮与容器」子组（四档容器秒数 [2,4,6,8]、每档件数 min/max、稀有度权重、背包宽高、安全箱档位与解锁契约数、保费/返还率、撤离秒数）；实时校验如「3×4 悬赏核心需要 3×3 安全箱」「背包至少 1 个 2×5 连续位」；摘要行与 `html-export.ts` 规则说明同步输出。
- [中 · 模板] 模板与示例作品：把 bounty 模板的定位从「5 轮限时契约连战」改写为「搜打撤：搜刮—猎杀—撤离」，内置示例换为新参数（契约 4 份 → 每份猎杀 3 名精英 + 3 个容器 + 1 次撤离选择），并配 3 个专属恩赐、2 个词缀与「悬赏核心（3×4）」传奇宝物；同步更新 README 与规则说明。
- [高 · 规则字段] 自动化测试与复现：新增规则测试覆盖读条完成/打断续读/逐件显形顺序、容器件数与权重边界、背包旋转/堆叠/满格拒绝、安全箱禁入与死亡保留、死亡包裹与保险不返条件、撤离读秒中断与结算、固定 seed 下战利品可复现；测试放在既有 `tests/features.test.mjs` 的 bounty 区块。

### 短局低代码与课堂/演示场景改编

- [高 · 规则字段] 在 ModeRules 新增「搜打撤规则组」并做配置迁移：`bountyRaidSeconds`（60–180，默认 120）、`bountyLootPhaseSeconds`（默认 60）、`bountyExtractSeconds`（默认 4）、`bountyExtractPoints`（默认 2）、`bountyContainers`（默认 4）、`bountyBagSlots`（默认 6）、`bountySafeSlots`（默认 2）、`bountyDeathDropMode`（safe-only / all）、`bountyInsuranceRate`（默认 0.1）、`bountyInsurancePayout`（默认 0.5，上限 120 金币）、`bountyNewbieProtectRuns`（默认 2）。旧 `bountyContracts`/`bountySeconds` 保留为「连战变体」并写 v3 迁移；`bountyTargets` 默认由 3 改 2；同步 `DEFAULT_MODE_RULES`、`types.ts`、`schema.ts` 读取范围。
- [高 · 局内玩法] 实现搜刮读条与物资容器：按 `bountyContainers` 生成 2 个普通箱（读条 1.2 秒）、1 个精英箱（1.8 秒）、1 个悬赏密匣（2.4 秒，需击杀精英或持钥匙解锁）。读条期间移速 −60%、不可攻击/冲刺；受击打断并回退 40%，主动移动取消；完成后三段揭示（0.15 秒阴影 → 0.3 秒轮廓 → 品质色+音效）。读条环/半径/进度衰减直接复用 capture 模式实现；容器进度与掉落绑定首开者，不做「先摸后拿」继承。
- [高 · 局内玩法] 精英守箱 + 悬赏密匣（Boss 巢穴搜刮）：把 `bountyTargets` 缩为 2 名精英，分别守在精英箱与密匣附近；击杀掉 1 件 20–40 价值物 + 1 枚「悬赏凭证」（不占格）并解锁密匣。把 `completeBountyContract` 的「全杀+回血+直接发金币装备」改为「清场回血 + 只结算击杀赏金，其余进战利品池等撤离」。持凭证时每 10 秒触发 4–6 只追兵；凭证带出 +25 金币，阵亡则失去。
- [高 · 局内玩法] 两幕节奏与撤离点：第 `bountyLootPhaseSeconds`（60）秒到点，或开 2 个容器/击杀 1 名精英后，开放 2 个对角撤离点（距场地中心 400–600px，图标三态灰→黄→绿）。长按 `bountyExtractSeconds`（4 秒）读条；离开范围以 50%/秒回落（不清零），受击暂停 1 秒；读条中每 1.5 秒从边缘刷 2–3 只追兵（场上上限 8），场内剩余精英时读条速度 −30%。完成→victory 带出结算；`bountyRaidSeconds` 归零未撤离→按阵亡结算（替换现在直接 `endRun(false)`）。
- [高 · 局内玩法] 6 格背包 + 2 格安全箱：新增局内背包槽（`bountyBagSlots` 默认 6），单格单件，每件只显示品质（白/蓝/紫/金）、金币标价与 1 条词缀；新增 2 格安全箱（密匣/大件占 2 格），拾取时金/紫优先自动入箱，可一键切换；背包满自动替换最低价值物品并 50% 折金；白装复用 `autoSalvageBelow` 自动分解。安全箱物品阵亡保留但结算兑现 ×70%；其余背包物品阵亡/超时全部掉落并记入「遗失价值」。
- [中 · 经济闭环] 保险与本地赏金账户：新增 `bountyInsuranceEnabled`（默认开），保费＝带入估值 10% 或固定 15 金币，赔付＝遗失价值 50%（可调 30–70%，上限 120 金币），超时不赔、安全箱不参保；前 `bountyNewbieProtectRuns`（2）局保险免费并附赠「首次阵亡保留 1 件最高价值物品」。结算写入本地 `bountyWallet`（放 record/metaProgress 新字段）：带出物品价值 + 剩余秒×1 + 剩余生命×0.1 + 击杀赏金 15/目标 − 10% 保管费 − 5% 兑现税；支出：保险 15、安全箱扩容 150/400、入场祝福 30–60、重抽词缀 20、高难门槛 100/300。
- [高 · 界面反馈] 短局 HUD 与三级反馈：顶栏常驻「背包 x/6 · 安全箱 x/2 · 撤离 30s 后开启」；倒计时 <15 秒变红脉冲+每秒滴答，<5 秒三连高音；读条环下方显示「剩余 2.7 秒 / 返回距离 120px」，离开后呈琥珀色暂停态；撤离中 BGM 抬升一档；最后 10 秒撤离提示音设为最高优先级，不被击杀/连杀音效覆盖。复用 `objectiveTitle/objectiveSub/objectiveRatio` 与 HUD 进度条。
- [高 · 界面反馈] EndView 结算改版：大号金色标题「安全带出 / 阵亡掉落」；金币滚动+硬币叮声；战利品按 0.25 秒/件依次落入「猎袋」并按品质播音效；剩余时间 <10 秒显示红色「险胜」；固定 5 行——带出物品、阵亡遗失、保险理赔、时间/生命奖励、赏金合计；底部「下一份契约预告 + 再来一局」卡片；总动画 ≤2.5 秒可点击跳过，重开 ≤3 秒。扩展 `EndView` 字段并接回 `showEnd`，预览模式仍不写战绩。
- [中 · 局内玩法] 每份契约后给「兑现离场 / 贪下一份」：保留旧 5 份契约作为「连战变体」，每份缩短为 30–40 秒微局；清完后出现传送门，选择立即兑现（结算当前背包+安全箱）或贪下一份（背包原样带入、阵亡全失、下一份词缀叠加；第 3 份起词缀两两叠加，仿 Warrior Extraction）。对原 bounty 玩家最平滑，同时每 30 秒提供一次二选一。
- [中 · 规则字段] 四个悬赏词缀改造为搜打撤词缀：重金＝战利品 ×2 但安全箱 −1 格且保险不赔；迅捷＝撤离读条 +50% 或撤离窗口 −25%；铁壁＝容器读条 +50%、精英守箱；狂怒＝搜刮读条时每 2 秒刷 2 只追兵；新增「黑市契约」＝保险失效、带出 +50%。强度沿用 `bountyModifierStrength`（0–2）线性插值，`bountyModifierCount` 控制池大小，不改 modifier 框架。
- [中 · 编辑器] 配置体检与一键修复新增搜打撤项：`validate.ts` 增加——读条总时长（容器数×平均读条 + 撤离读条）占单局 >15% 警告；撤离窗口 <15 秒警告；保险赔付 >80% 警告；安全箱 ≥ 背包格数警告；没有任何保底（击杀赏金/安全箱/新手保护）警告；容器数 > 单局秒数/15 警告。编辑器 ModeRules 面板按「搜刮/撤离/保险/经济」分组，显示 60–180 秒推荐区间并提供「一键套用推荐值」。
- [高 · 模板] 模板重构为三档预设：把 `buildBounty` 的「猎杀契约」改为「悬赏猎人 · 快搜快撤」（120 秒、4 箱、2 精英、6+2 格、2 撤离点、4 秒读条、保险 50%），并新增「试炼猎场（新手：90 秒/3 箱/1 精英/免费保险/首次阵亡保留 2 件）」与「黑市契约（硬核：150 秒/5 箱/3 精英/门槛 300/保险失效且带出 +50%）」。同步 `templates.ts` 的 description/tagline/highlights 与 `modes.ts` 的悬赏文案、目标与失败副标题。
- [中 · 界面反馈] 三步开场引导与新手保护提示：进入模式后依次弹 3 张内嵌卡片（「金箱要读条 2 秒，先清怪」「安全箱里的东西死了也不掉」「倒计时变红前到撤离点」），每条 ≤16 字、不依赖 hover tooltip；首局高亮撤离点与安全箱，首次开背包聚焦安全箱 2 格；首局失败弹「软失败：保险已赔付，保留 1 件战利品」；前 2 局 HUD 显示「新手保护：保险免费」。
- [中 · 局内玩法] 跨局遗落包找回：阵亡时在死亡点生成「遗落包」并写入本地存储（只保留最近 1 个）；下一局同模板开局显示地图标记，30 秒内拾取可取回 100%（硬核档 50%），再死一次旧包清空。新增 `bountyRecoveryEnabled` 与找回比例，作为「再来一局」的最强钩子（鸭科夫墓碑模式）。
- [低 · 局内玩法] 撤离点变体与一次性「悬赏绳」：新增轻装撤离（背包 ≤2 件时读条 2 秒、无追兵）、一次性悬赏绳（道具/祝福奖励，任意位置 2 秒读条撤离，用后消失）、付费撤离（消耗 30 金币、无追兵但收益 −20%）。作为祝福/门选项挂入现有 gate/altar UI，不新增独立界面。
- [低 · 经济闭环] 本地遥测与调参纪律：记录 5 个指标（首次开箱完成时间、容器开启数、撤离成功率、死亡时背包价值、带出价值/分钟），在结算小字与标题页「本周平均」展示；编辑器提示「每 5 局只改 1 个数字」「10 局 9 次撤离成功 → 撤离窗口或追兵失效」。指标口径对齐白皮书精简版。

## 七、与现有系统衔接备注

- 现有 bounty 规则字段：`bountyContracts`、`bountyTargets`、`bountySeconds`、`bountyModifierCount`、`bountyModifierStrength`、`bountyModifierEnabled`、`bountyLootEnabled`；新增搜打撤字段时应同步 `src/game/types.ts`（ModeRules）、`src/game/modes.ts`（DEFAULT_MODE_RULES 与 GAMEPLAY_MODES 描述）、`src/game/schema.ts`（读取与范围校验）、`src/editor` 规则面板与 `src/studio/templates.ts` 的 bounty 模板构建。
- 现有装备掉落、词缀、恩赐、连杀、波次与金币系统可复用为搜刮产物与撤离收益；阵亡掉落、安全箱、保险与经济闭环需新增运行时状态与结算 UI。

