# 游戏化与多动画课件 · 首轮全景调研（12 方向并行）

- 调研时间：2026-12-25 16:35 – 16:58（工作流 `wf_c45fbfd3-4ce`，12 个方向并行联网调研）
- 规模：12 个方向、394 个去重来源、99 个代表案例、168 条针对帧演工坊的落地建议（高优先级 87 条）
- 原始结构化结果：`docs/research/01-landscape-survey.raw.json`（各方向完整字段与全部来源链接）

## 总览

| # | 方向 | 核心结论 | 来源数 |
| --- | --- | --- | --- |
| 1 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） | 围绕「让课件像游戏而不是 PPT」，本次联网调研覆盖 Genially、Prezi、Nearpod、Pear Deck、ClassPoint、Articulate Storyline、H5P，以及希沃白板、101 教育 PPT、Focusky/万彩等工具的转场、交互、热点、拖拽、分支与动画编排，并补充了游戏手感/动效工程的一手规范（Pixi'VN、game-feel、choreograph 等）。核心结论：「活起来」不靠更多更炫的转场，而靠四层叠加——① 事件→动作→条件的触发器与图层状态机（Storyline/Genially/H5P）；② 100–300ms 内的即时反馈与分层演出（hit-stop/抖动/粒子/音效，PixiJS 同源规范）；③ 有意义的编排（TOGETHER/SEQUENCE/OVERLAP、30–80ms 非均匀错峰、每组 ≤300ms、每页 2–3 个动效对象） | 40 |
| 2 | 奖励、进度与结算可视化 | 针对「奖励、进度与结算可视化」，本次调研完成了 16 组中英文关键词检索，并对约 20 个关键来源做了网页抓取核实（覆盖设计规范、产品案例、学术元分析与中文行业实践）。核心结论：要让「帧演工坊」从「看 PPT」变成「像游戏」，关键不是堆更多动画，而是建立一条可感知的「反馈—奖励—进度—结算」闭环：①奖励按强度分级——单次作答 0.6–1.2 秒微庆祝（High-Five），小节 2–3 秒中庆祝，整课结算 4–8 秒的「加冕时刻」（Crowning），一节课只出现 1 次；②把结算页做成「胜利时刻」而非收据——星级/评级 + 分数滚动 + 个人最佳/成长对比 + 唯一主 CTA（写清下一关名称）+ 错题回看；③进度可视化遵循目标梯度效应——预填 15–20%、前快后慢、永不倒退、带终点标签、放在任务之后，避免进度条反噬；④奖励设计遵循自我决定理论（自主、胜任、归属），多用过程性/成长性的信 | 32 |
| 3 | 游戏化学习平台与机制 | 本维度围绕“游戏化学习平台与机制”完成 16 组关键词检索，并抓取核实 Duolingo 官方博客、Lenny's Newsletter 增长复盘、ClassDojo 批判研究、游戏手感指南、85% 最优学习率论文、Game Developer 动态难度分析、Octalysis 的 Microsoft Learn 案例等来源；Khan Academy 帮助页、部分 ClassDojo/T&F 页面、Minecraft 白皮书与白康微信文章因 403、验证码或超时未能直接抓取，相关数字来自可检索摘要并在条目中标注。 核心结论：课件“像 PPT”不是缺特效，而是缺“目标→挑战→即时多通道反馈→成长/结算→下一挑战”的闭环。游戏感的关键是 100ms 内起效的分层短反馈、常驻环境动画与节奏起伏；难度应维持在约 80–85% 成功率；用连击/连胜与掌握度提供长期牵引，同时用补签、重试、无降级、信息 | 30 |
| 4 | 课堂互动竞答与多人玩法 | 对 Kahoot、Quizizz/Wayground、Blooket、Gimkit、Wordwall、Baamboozle、Mentimeter 等 7 个课堂互动产品的调研表明：让课堂“像游戏”的关键不是题库，而是套在每道题外面的统一节奏与反馈层——倒计时与悬念音画、作答即时的多通道反馈（颜色/形状/音效/粒子/数字）、随速度衰减的计分与连击倍数、题间与结算的戏剧化排行榜揭晓，以及“同一题库切换多种元游戏”（经典、团队、生存、竞速、夺金、塔防、合作）的模式外壳。对帧演工坊最可行的路线是：不改现有 21 类互动节点与离线 HTML 导出，在其上叠加一个轻量“竞答导演层”（计分/连击/道具/排行/颁奖 + Web Audio 合成音效 + 粒子与震屏），并优先落地“无设备大屏模式”和“团队对战”两种课堂高频场景。以下所有数字均给出处；标注“第三方/非官方”的数值仅作参考。 | 38 |
| 5 | 微交互与游戏手感（Juice / Game Feel） | 本维度聚焦 Juice / Game Feel（微交互与游戏手感），交叉核实了英文一手演讲与综述（Juice it or lose it、The Art of Screenshake、樱井政博 Hit Stop、Pichlmair & Johansen 2021 综述、GameAnim 12 原则）、可调参考实现（Phaser Feel pack、PixelArtVFX Sandbox、debuff juice、gamedev-skills）、动效/人因/无障碍标准（Material 3 时长令牌、Nielsen 响应阈值、WCAG 2.3.1、ITU-R BT.1359-1）以及中文行业实践（GameRes/网易打击感、洛奈的命中反馈时序预算、学科网互动课件）。核心结论：从“像 PPT”变成“像游戏”的关键不是堆更多入场动画，而是建立一套按事件分档、跨通道同步、可关闭可降级的手感系统—— | 29 |
| 6 | 多动画编排与时间线节奏 | 调研结论：“像看 PPT”的根因不是动画数量不足，而是缺少时间维度的注意力编排。静态画面把信息平铺在同一帧，过程推断与视觉搜索都压给学习者；动画只有承担“时间性信号（signaling）+ 分段（segmenting）+ 节奏起伏”时才提升体验——元分析显示动画总体效应约 d≈0.37（程序性内容 1.06、装饰性 0.11 不显著），信号/提示原则约 d=0.24–0.38，内容本身简单清楚时动态幻灯片并不优于静态（ETR&D 2025）。 可落地的行业共识分四层：① 编排语法：同时/顺序/错峰三选一，每次交互只有一个主导焦点组，错峰 30–60ms/项、总时长封顶 400–800ms，退出不错峰且比进入快（60–75%）；② 时间线模型：一条主时钟 + 每片段 [start,end] 时间窗 + 相对位置关系（afterPrev/withPrev/overlap/label）+ 错峰分 | 34 |
| 7 | 动效设计原则与转场语言 | 调研方法：围绕「动效设计原则与转场语言」执行了 10+ 组 WebSearch（Disney 12 原则、Material 3 easing/duration tokens、Apple HIG Motion、IBM Carbon Motion、Material 转场与 choreography、match cut / zoom-through / parallax、中文游戏化课件、微交互动效规范、Mayer 多媒体学习、视差倍率、WCAG 2.3.3、PixiJS ticker、游戏化元分析；最后一轮中文 ISUX/微课时长检索时共享搜索预算耗尽），并用 WebFetch 逐条核实了关键来源（Material 官方 token 源文件与组件文档、Carbon、Apple HIG、W3C、PixiJS、HyperFrames / PicsArt / fy-code-animation / v | 35 |
| 8 | 声音与音乐反馈设计 | 围绕「游戏 UI 音效设计 / Duolingo 与 Kahoot 的声音反馈 / 正确·错误·连击·计时·转场·庆祝音效 / 循环音乐与闪避（ducking）/ Web Audio 程序化合成 / 静音与听觉无障碍」完成了 16 组不同关键词检索，并对 20+ 关键来源做了逐页抓取核实。核心结论：让课件“像游戏”的不是更响、更多的声音，而是六个可量化机制——（1）事件→固定语义音的声库：确认 50–200 ms、完成 ≤1 s，按功能 50–1200 ms 分级，以 600 Hz–2 kHz 中高频为主、UI 音高通 150–200 Hz、attack ≥1 ms；（2）错误反馈温和且独立（200–400 ms、增益 0.3–0.35），不刺耳、不羞辱，配正确答案+解析+重试；（3）音程即语义：上行五度=确认、下行五度=取消、小二度拍频=否定、上行大三琶音=成功、下行小三和弦=失败；（4 | 27 |
| 9 | 互动题型与玩法机制 | 核心结论：把「像 PPT」改成「像游戏」，关键不是给页面叠加更多入场动画，而是把 21 类互动节点改造成 10 秒级的「操作 → 即时反馈 → 容错重试 → 进度积累」闭环。证据来自四条线：① 游戏手感研究（CHI 2024，n=1699；NN/g 0.1s/1s/10s 时延阈值；一次成功事件 5–8 个微响应在约 100ms 内触发）证明即时、成功依赖、因果可读的反馈最能维持动机；② 课堂测验元分析（222 项研究、48,478 名学生、g=0.49）证明「低风险回忆 + 正确答案反馈」本身就是最强玩法；③ PhET、教育密室、交互视频、刚好学、飞象老师等案例给出可直接照抄的参数：每关 6 题/12 分/首对 2 分二对 1 分/0–3 星、三级提示（鼓励→线索→给答案 + 100/50/25/0 衰减）、60–90 秒一次互动、节点 ≤60 秒、首热点 ≤30 秒、每节点 ≤5 条分 | 32 |
| 10 | 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案） | 本轮围绕「叙事引导与角色系统」做了 20 余次中英文关键词检索（覆盖 14 组以上关键词）并对 20 余个关键页面做了 WebFetch 核实（Duolingo 官方博客与产品拆解、Valve 台词写作、CHI 鼓励文案实验、教育互动叙事论文、中文游戏化课件案例等；ACM/Springer/广州课程网站等少数页面返回 403/503 或为动态渲染，相关结论已在条目中标注为「检索摘要」）。核心结论：课件「像 PPT」的根因不是画风，而是缺少贯穿全程的「目标—角色—反馈—进展」回路——固定人设的向导负责情感与节奏，任务包装把知识点拆成 3–5 个有名字的子关卡，对白气泡按字数自适应节奏，反馈按稀缺度分三级，鼓励文案要具体、过程导向、可轮换，且所有引导必须可跳过、按需出现、有兜底。对「帧演工坊」最优先的三件事：① 在运行时新增 dialogue（对白气泡）与 guide（向导角色）节点；② 把任 | 47 |
| 11 | 动效技术实现与性能预算（PixiJS 8 / Web） | 核心结论：帧演工坊“像 PPT”的根因不在渲染能力，而在反馈编排与连续动效的缺失——当前的 48 个动画预设是“按对象逐个播”的孤立动画，缺少事件驱动的统一反馈层（缩放回弹 + 粒子 + 短震 + 顿帧 + 音效同帧触发）与跨页/循环的连续动效脚本；同时实时滤镜、逐对象 BlurFilter 与图形重绘在低端教室机上会直接吃掉 16.7ms 帧预算。PixiJS 8.24 已具备实现“游戏感”的全部零件：滤镜（Blur/ColorMatrix/Displacement，但每次至少 +1 render pass，必须设 filterArea、烘焙静态效果）、ParticleContainer（默认仅 position 动态、单纹理、单 draw call，但会打断批次）、Graphics 烘焙（generateTexture / cacheAsTexture）、Ticker（deltaTim | 37 |
| 12 | 国内课堂场景与教师使用习惯 | 国内常态课堂是「教师站讲台、全班看一块 75–86 寸大屏、学生基本无个人终端」的场景：希沃教学显示设备已进入 52% 以上中小学、覆盖约 300 万间教室与 1000 万教师；但校级统计显示希沃白板使用课次中 67.9% 只是「基础播放」、课堂活动（互动游戏）仅 6.5%，80% 以上应用停留在播放课件——这是「看 PPT 感」的行业根源。教师最强烈的诉求依次是：可控（逐击出现、暂停留帧、跳过、回退、重播）、看清（小学低年级 ≥24 号、中学 ≥20 号，后排可读、高对比、亮环境可读）、离线可用（U 盘拷 HTML、零外链）、备课成本低（希沃课堂活动平均 3 分钟制作）。游戏化与竞赛能显著提升参与（校级数据：互动频次 3.2→7.8 次/节、专注度 68.2%→79.5%；物理对比实验主动发言 16.8 vs 8.2 次/节），但公开个人排名、扣分、家长推送已触发全国舆情与政策红线。对「 | 28 |

## 高优先级落地建议汇总（按落点）

| 落点 | 落地建议 | 所属方向 |
| --- | --- | --- |
| 播放运行时 | 统一「手感层」：在 src/runtime/animator.ts 与 src/shared/animation.ts 之上补默认时长/缓动预算与 stagger 参数——入场默认 180–240ms easeOutCubic、退场 120–160ms easeIn、按压/点击反馈 ≤80ms、面板 200–280ms；给 AnimationClip 增加 stagger（默认 40–60ms 非均匀）与每组 ≤300ms 预算校验；让 afterPrev 按「等最长并发」语义执行，同时在编辑器推荐「With Previous + 显式 Delay」并自动换算累计时间。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 播放运行时 | 给 21 类互动节点接入统一「判定反馈管线」：quizChoice/fillBlank/sortable/matching/hotspot/slider 等判定后 ≤80ms 内先出结果状态（颜色/描边/图标），再按对错分支播放 180–260ms scale+粒子（正确）或 4px/200ms 抖动+红叉+解释气泡淡入约 150ms（错误）；判定期间锁重复提交，重试时先复位节点状态。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 播放运行时 | 实现三档反馈封装 feedback(kind: small\|medium\|large)：Small 0 hit-stop/0 抖动/0–4 粒子；Medium 50–60ms/0–4px/6–12 粒子；Large 100–120ms/6–12px/20–40 粒子；严格「震世界不震文字」、抖动 ≤12px/≤1°、100–300ms 衰减；扩展 src/runtime/effectView.ts 粒子池并加并发上限；prefers-reduced-motion 下降级为淡入+静态描边。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 播放运行时 | 新增「浮层/反馈层」节点（overlay layer）：打开时暂停底层动画与计时、拦截其他点击、按 ESC/按钮可关闭、关闭后复位；用于答对/答错/超时/通关/规则说明与惩罚，替代「每个反馈新建整页」（对应 Storyline 图层属性）。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 播放运行时 | 新增「自动演出序列」（auto performance）：页面进入后按 With Previous + Delay 累计时间线连续播放多个动画，顶部显示进度点/进度条并提供「跳过」直达终态（奖励型 600–1500ms 可跳过）；任何时刻不阻塞已可见按钮点击，重播先终止当前序列再从头/当前位置重定向。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 模板 | 对 11 套教学模板逐套做「游戏化关卡化」改写：每套至少 1 个钩子页 + 1 个可操作玩法 + 1 个总结回看。示例：光合作用=蒙层擦除/光照强度滑块→产氧条即时反馈；勾股定理=面积块拖拽拼合验证；山居秋暝=诗句排序+连线；凸透镜成像=滑块拖动→光路与像位置实时动画；丝绸之路=分支选路线→不同结局；水循环=拖拽云雨雪到阶段；酸碱中和=拖拽试剂→变色+计分；分数入门=披萨/巧克力块拖拽；火场逃生=分支选择（电梯/楼梯）→后果反馈+重试；Python 入门=代码行拖拽排序→正确后运行演示。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 编辑器 | 编辑器加「动画时间线」面板：显示本页所有 clip 的起止条、重叠与累计时间，可拖动改重叠；提供「一键错峰（40ms）」「按重要度排序」「重叠预览」按钮；实时提示总时长与 300ms 预算、每页动效对象数（>3 警告），并自动检测「After Previous 会等最长并发」并换算为 With Previous + Delay。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 编辑器 | 把动作列表升级为「触发器面板」：按作用域分组（页面 / 按键 / 变量 / 对象 / 播放器），每条显示事件 + 动作 + 条件（+if AND/OR、+Add Else），可拖动排序并高亮执行先后（主版→页面→图层）；内置配方：答对→音效+粒子+变量+1；答错→抖动+显示解释+允许重试；点击→揭示；定时→自动下一题；变量达阈值→解锁结局。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 声音 | 内建 WebAudio 音效合成器：用振荡器/噪声合成 pop、correct、wrong、whoosh、chime、penalty 等 8–12 个音色（不依赖外部音频文件），首次用户手势后启动 AudioContext；SFX 与背景音乐分轨、独立音量、可静音并持久化；成功/失败音色区分、重复音效变调、限制并发声道；导出时内联进单文件 HTML 保持离线可用。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| UX/课堂 | 结束页做「成长回看」：显示本次用时、答对/答错次数、最高连对、错题回顾（点击跳到对应页重做）、前测/后测进步条；排行榜可选、可隐藏、默认匿名/小组名，避免焦虑。 | 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排） |
| 播放运行时 | 在运行时新增「奖励总线 Reward Bus」：监听 quizChoice / fillBlank / matching / sortable / slider / stepper / hotspot 的正确与完成事件，统一维护 points、combo、maxCombo、correctCount、elapsedMs、stars、badges，并通过现有 hooks（setVariable / getVariables）与 branch 动作向模板暴露；同时广播 reward:gain、combo:change、level:complete 事件。接入点建议放在 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 及各 view 层，避免每个节点各算一套分。 | 奖励、进度与结算可视化 |
| 播放运行时 | 新增统一「反馈特效层 FeedbackFX」：按三档强度表（小/中/大）为每个判定事件统一发放缩放 pop、颜色闪、粒子、音效与 count-up 浮字；实现 0.55s 同类收益合并、同屏 ≤12 浮字池、连击音高 1+combo×0.1 与配色递进、0.3s 蓄力后揭晓；全局读取 prefers-reduced-motion 与课程内「减弱动效 / 静音」开关，并提供唯一触发入口防止重复播放。 | 奖励、进度与结算可视化 |
| 模板 | 为 11 套教学模板统一补一个「关卡结算页」：光合作用给 4 个概念掌握 + 3 星；勾股定理给 3 星 + 用时；火场逃生按用时/失误给 S/A/B/C；Python 入门给 XP + 等级；分数入门按 3 题正确数给星。页面包含星级/评级、总分 count-up、个人最佳、徽章、错题回看，以及唯一主 CTA「下一关：xxx」。优先用现有页面与 48 个动画预设搭建，不改引擎语义，从 src/templates 里的模板逐一补全。 | 奖励、进度与结算可视化 |
| 编辑器 | 编辑器左侧组件库新增「游戏化」分组：ScoreHud（顶栏 XP/星/连胜胶囊）、ComboMeter（连击计数与火焰）、StarRating（可配 3/5 星阈值）、BadgeWall/BadgeCard（含锁定进度 0–100）、ProgressPath（学习路径地图）、RewardChest（确定性内容揭晓动画）、ResultCard（结算页主体）。每个组件带属性面板：阈值、每节点分值、连击窗口（默认 700ms）、徽章条件，并复用现有动画预设作为入场/庆祝。 | 奖励、进度与结算可视化 |
| 导出 | 导出 HTML 时内嵌离线进度存储：以项目 id + schema 版本为 key 写入 localStorage，保存每页最佳星数、最高分、最高连击、已解锁徽章、学习日历（日期数组）与证书编号；提供「重置进度」「导出学习报告（JSON/PNG）」；读取失败时降级到内存态且不打断流程。相关代码在 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/exportHtml.ts 与 src/runtime/export-entry.ts。 | 奖励、进度与结算可视化 |
| 声音 | 用 Web Audio API 做零资源音效库（离线 HTML 无外部音频文件）：正确 = 随 combo 提半音的二音上行、错误 = 低频短音、里程碑 = 三音和弦、Crowning = 短号角；首次用户手势后解锁 AudioContext；设置面板提供 主音量/音效/静音，并与 prefers-reduced-motion 联动；连续音效做 ±3–6% 音高扰动与并发上限。 | 奖励、进度与结算可视化 |
| UX/课堂 | 把现有进度条改造为「里程碑进度」：起手 15–20%，按 3–5 个阶段分段（导入→探究→练习→挑战→总结），前段视觉跳跃大、临近结束放慢，永不倒退（失败时保持并转中性色），终点写「第 X 步 / 共 N 步」或下一关名称，50/75/100% 给 tick + 微庆祝；不要在任务开头显示预计总时长；已有 progress 节点可直接扩展样式与行为。 | 奖励、进度与结算可视化 |
| 播放运行时 | 在 src/runtime 新增 FeedbackDirector（挂到 PresentationPlayer）：统一监听 quizChoice、sortable、matching、fillBlank、slider、stepper、timer、hotspot、button 与 action 事件，按 small/medium/large 三档发起单次 feedback(tier,pos,meta) 包，同时驱动 PixiJS 动效（tween/粒子/闪白/缩放/数字弹出/镜头震动）与 WebAudio 音效；所有效果登记到同一时间轴，切页、stop、visibilitychange 时强制复位。验收：30ms 内连续触发不叠加卡死；顿帧结束后 timeScale 回到 1；静音+减动效时正误仍可读。 | 游戏化学习平台与机制 |
| 播放运行时 | 在 Pinia 增加 gameStore（导出 HTML 复用同一状态模块，并以 localStorage 持久化）：按关卡/知识点记录 attempts、accuracy、mastery(0/50/80/100)、combo、xp、stars、hint/reroll 次数、错题队列。把“翻页/播放完毕”与“掌握”解耦：只有完成交互并达到通关线（默认 10 题 8 对）才完成关卡并解锁下一关；提供 resetProgress 给教师与导出开始页。 | 游戏化学习平台与机制 |
| 播放运行时 | 实现 80–85% 目标正确率的自适应出题控制器：滚动统计最近 6 题，≥5/6 且连续 2 题正确→下一题升档（干扰项更强、提示更少）；≤3/6 或连错 2 题→降档并自动给脚手架提示/例题；每关最多调整 2 次。只影响后续题目，不扣已得 XP/星级；HUD 用“基础/巩固/进阶”标签透明显示，教师可关闭。模板只提供题库与难度元数据，算法留在 runtime。 | 游戏化学习平台与机制 |
| 模板 | 把 20 套模板升级为“关卡路径 + 连续场景动画”：11 套教学模板各提供 3–5 关关卡图（光合作用=光能收集→原料运输→产物释放→综合挑战；勾股定理=拼正方形→量边→证明；凸透镜成像=调焦→成像规律→生活应用；山居秋暝=诗境寻踪→意象连线→背诵挑战；火场逃生=侦察→报警→逃生路线→综合考核），每页至少 1 个常驻环境动画（粒子/呼吸/视差/流动箭头）+ 1 个可立即操作的目标，首屏设 1–2 分钟钩子；产品演示、数据大屏、融资路演只启用轻量节奏与微交互，不强加 XP/徽章/排行榜，并提供“游戏化强度：沉浸/轻量/关闭”。 | 游戏化学习平台与机制 |
| 编辑器 | 在编辑器 inspector 增加“游戏化规则”面板：按页面/关卡配置通关线、星级阈值、XP、提示/重抽次数、combo 规则、反馈档位、HUD 元素与结算层文案；在 src/shared/animationPresets.ts 为 48 个预设增加语义标签（correct/wrong/streak/levelup/complete/enter/ambient/idle/transition）与建议 tier，支持从事件下拉一键绑定；再加“一键游戏化”按钮，把“进入动画→常驻动效→交互反馈→结算”默认循环应用到整份项目并保留手动可改。 | 游戏化学习平台与机制 |
| 编辑器 | 新增“游戏化体检（Gamification Lint）”分析器，在编辑器与导出前都运行：检查纯静态/无交互页面、连续 >90 秒无交互段落、测验缺错误反馈或解析、同一 5 秒窗口 large 反馈 >1、闪烁 >3 次/秒、单动效 >1 秒、缺 reduced-motion 替代、对比度不足、纯出勤奖励、无通关阈值等；输出带页面/节点定位的清单与“一键修复”，并给出“PPT 感风险分”，用于量化改造前后差异。 | 游戏化学习平台与机制 |
| 声音 | 增加零素材的程序化 WebAudio 音效模块（不增导出体积）：correct（短促明亮，combo 音高 1.0/1.06/1.12/1.18/1.25，重复音随机 ±5–15%）、wrong（柔和低频双音，不刺耳）、levelup（3–5 音上行琶音）、settlement、countdown/tick、hover/click；首次用户交互解锁 AudioContext；提供全局静音/音量并持久化；与现有 HTMLAudioElement 旁白/配乐并存，旁白播放时自动压低音效（ducking）。验收：静音时结果仍可读，连点不爆音。 | 游戏化学习平台与机制 |
| UX/课堂 | 新增课堂 HUD 与“大屏模式”：顶部只保留 3–5 个元素（关卡名/进度、XP 条、combo 或周连胜、星级、设置）；投影模式自动放大字号与对比度（≥1.2×），支持方向键、空格与翻页笔；8–10 秒无操作触发轻微呼吸/箭头/角色提示，20 秒给可选提示（非模态）；HUD 不遮挡题目与操作区，可按页面/模板开关。 | 游戏化学习平台与机制 |
| UX/课堂 | 重做错题与结算为容错式：答错不扣心、不锁关；首错显示一行错因定位并可点提示，二次错展示分步解析并在 1 关后重现；每关结束显示 2–4 秒结算层（星级弹出、XP count-up、1–2 枚质量型徽章、最薄弱知识点、“再来一次/下一关”），课堂模式 5 秒自动继续、任意键跳过；课程结尾显示掌握度热力图与“薄弱点再来一关”。 | 游戏化学习平台与机制 |
| 导出 | 为独立 HTML 导出增加“课堂放映”与“学生自学”两种运行时预设：课堂模式关闭每日连胜与个人公开排名，开启大屏 HUD、自动继续与教师快捷键；自学模式启用本地周连胜（每周 3 次）、每周 1 次补签、个人最佳与间隔复习。导出时内联 FeedbackDirector、gameStore、WebAudio 音效与可访问性设置，零外部请求、离线可用，并在开始页提供“重置进度”“减少动效/静音”开关。 | 游戏化学习平台与机制 |
| 播放运行时 | 新增「竞答导演层」运行时：在现有 quizChoice、fillBlank、sortable、matching、slider 等节点外围包一个会话状态机（lobby→ready→countdown→answer→reveal→rank→final），用 Pinia 维护 score、streak、multiplier、combo、rank 与逐题统计；不改题目节点，只读取其既有对错结果（src/runtime/quizView.ts 中 quizChoice 已在作答后把 correct/wrong 写入变量，可在此发出统一答题事件并附加 quiz_points、quiz_streak、quiz_combo 变量），接入现有表达式与 branch。游戏层必须是可开/关的表现层，保证原变量和判题逻辑不被污染。 | 课堂互动竞答与多人玩法 |
| 播放运行时 | 倒计时悬念套件：把 src/runtime/timerView.ts 的 countdown 扩展为“竞答计时器”——环形进度 + 绿/黄/红三段（100%→50%→20%）、剩余 10s 叠加音乐层、5s 心跳与屏幕红边脉冲、3s 每秒升大二度；到点后先播约 1.5s 鼓点再触发揭晓事件；支持 5–120s 配置、读题缓冲 0.3–0.5s、暂停与“无计时（准确度）模式”。 | 课堂互动竞答与多人玩法 |
| 播放运行时 | 即时反馈 Juice 套件：在 quizView 的正确/错误态与 effectView 上接入统一反馈管线——选项按下 0.9/80ms 回弹、答对绿闪 + 对勾弹簧 300ms + 粒子 8–14 颗 + 浮字“+867”飞向总分牌 + 分数滚动 600ms、答错左右抖 120ms 且柔和音（不罚分、可重试）；复用并扩展 pixiPools 做对象池；按事件分级（单题/连击/整轮/冠军）控制特效规模，震屏只在连对≥3、全班答对、夺冠等事件启用（trauma²，最大 18px，衰减 1.6/s）；接入 src/runtime/accessibility.ts 现有的 prefersReducedMotion() 做降级（关震屏/缩放，保留颜色/文字）。 | 课堂互动竞答与多人玩法 |
| 播放运行时 | 题间排行榜与结算颁奖台：新增排行榜/颁奖组件，题间显示前 5 名 + “我的名次 + 距上一名 X 分”，用 FLIP 做排名换位 + 升降箭头；结算页从第 10 名（或参战人数）往上逐名揭晓（自动 150–250ms/名或主持人手动“下一位”），前三名按 3→2→1 颁奖台升起 + 彩带/光柱 + 音效；默认不公开后段分数，教师可切“隐藏排行榜 / 匿名 / 团队榜 / 进步榜”。 | 课堂互动竞答与多人玩法 |
| 声音 | Web Audio 合成音效库（零资源、可离线导出）：用单个 AudioContext（首次用户手势后创建）现场合成 tick（80ms、1Hz）、最后 3 秒升调（C5→D5→E5）、正确（C5→G5，250ms）、错误（C5→B4，200ms、约 70% 音量）、连击、揭晓鼓点、颁奖号角、过关四音（261/329/392/523Hz，间隔 150ms，总 800ms）、失败柔和低音；用 25ms 定时器 + 100ms 预排窗口调度；扩展 src/runtime/player.ts 的静音为 SFX/BGM 分轨（BGM 默认 30%、讲解/语音时 duck 到 0），新增 sfx 动作或由竞答层自动触发；导出 HTML 时内联同一段合成代码。 | 课堂互动竞答与多人玩法 |
| 编辑器 | 编辑器新增「竞答模式」配置页签（课件级 + 页面级）：计分公式（速度衰减 1000→500 / 固定 1000 / 不积分）、每题时长 5–120s 与默认值、连击起始与上限、双倍题标记（指定题号或每 N 题）、道具开关与数量（默认 3/局、可逐个关闭）、队伍数 2–4、公开榜人数（3/5/10/隐藏）、是否允许重答错题、是否启用音效/震动/震屏、是否启用“无设备大屏模式”。所有配置写入 project schema 并给默认值，老师可 1 分钟内套用到现有 20 套模板。 | 课堂互动竞答与多人玩法 |
| 模板 | 把 11 套教学课件升级为“讲解→竞答→复盘”三幕关卡链：在光合作用、勾股定理、水循环、凸透镜成像、酸碱中和、分数入门、丝绸之路、山居秋暝等模板中，在关键概念后插入 4–6 题快问快答（带计时环、连击、分数、即时反馈）；用现有 progress 节点做“关卡进度/班级能量条”或题目推进；保留“教师讲解模式（不计分）”一键切换。先做 2–3 套当样板，验证节奏后再批量复制。 | 课堂互动竞答与多人玩法 |
| 播放运行时 | 建立集中式 FeedbackDirector 与四档配方：新建 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/feelPresets.ts 与 .../src/runtime/feedbackDirector.ts，把“事件→通道配方”集中管理，提供 light/medium/heavy/custom 四档与全局强度 0–150%。首批事件：answer-correct、answer-wrong、drag-snap、sort-correct、slider-hit、step-complete、challenge-complete、page-enter；每档写死 trauma、hitstopMs、particles、floatText、flash、zoom、sfxId、duration/easing；统一接口 feel.emit(event, {x, y, nodeId, intensity})，在 quizView、fillBlankView、matchingView、sortableView、sliderView、stepperView 的判定分支调用，替代手写零散反馈。 | 微交互与游戏手感（Juice / Game Feel） |
| 播放运行时 | 压缩并重排时间尺度：给 PageAnimator 的入场加入 stagger：单元素 200–320ms（保留 easeOutBack/emphasized decelerate），同级元素延迟步进 40–80ms，整页主序列 ≤1.2s；当前 520–900ms 的 fade/rise 预设保留给环境/叙事型元素，主交互元素改用 pop-in（1.06→1，140–180ms）。为关键点击加 60–100ms 预备（先反向 4–6% 缩放或 4–6px 位移）与 180–220ms 跟随回弹；输入响应仍须在 100ms 内发生（预备与响应并行，不排队）。 | 微交互与游戏手感（Juice / Game Feel） |
| 播放运行时 | 新增独立 JuiceLayer（只作用于场景层，不震 HUD 与文字）：实现 trauma 震屏（maxOffset 4–6px@1080p、decay 2.0/s、exponent 2、sin 30Hz、旋转 ≤0.5°）、zoomPunch（1.05×/180ms）、粒子池（32–64 实例，单次 6–40 粒）与飘字池（12 实例，700ms 上浮 50px，末 30% 淡出，60–150ms 合并窗口）。所有效果使用真实时间 delta，切页/退出立即归零；顿帧只作可选通道（整题/挑战级 60–100ms），用 performance.now() 截止时间实现，不全局改 timeScale，避免影响音效与动画。 | 微交互与游戏手感（Juice / Game Feel） |
| 模板 | 20 套模板做“主事件”清单与改造：每页挑 1 个能证明学会的交互（光合作用光/暗反应切换、凸透镜滑块、勾股定理拼图、水循环阶段推进、Python 运行结果、火场逃生选择、酸碱中和滴定位移等），主事件用中/大档反馈；装饰元素只保留低幅循环（float/sway，位移 ≤20px）。保留“目标知识→操作动作→即时反馈→规律显现”四拍；每套模板至少 2–3 个关键节点带反馈配方；连错 3 次的题目挂“回看演示”。先试点光合作用（src/templates/photosynthesis.ts）、凸透镜（opticsLens.ts）、勾股定理（pythagoras.ts）3 套，再推广。 | 微交互与游戏手感（Juice / Game Feel） |
| 声音 | 新建 WebAudio 内联合成音效库 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/sfx.ts：运行时合成 8–10 个短音（tick 40–60ms、pop 70–100ms、correct 两声上行 120–180ms、wrong 温和下行 150ms、star 180–220ms、whoosh 150–200ms、combo 随连击升高、page 过渡 120ms），全部内联、不依赖外链；音高随机 ±5–10%，连击每 5 次 +1 半音；首次 pointerdown/keydown 解锁 AudioContext；默认音量 −12dB，提供总开关与静音记忆；并发上限 6 路，超限丢弃低优先级音效。 | 微交互与游戏手感（Juice / Game Feel） |
| 编辑器 | 在项目设置与节点属性中增加“手感”分组：全局强度（关/轻/标准/强 = 0/0.5/1/1.5 倍）、跟随系统减少动态、投影模式（震屏减半、禁用闪白）；每个互动节点可选“反馈档位：自动/轻/中/重/自定义”，自定义展开 6 个滑杆（震屏 px、顿帧 ms、粒子数、飘字、闪白帧、缩放/推镜）。增加“预览反馈”按钮：答对一次、答错一次、拖拽吸附一次，直接在当前画布叠加播放；参数写入项目 JSON，导出时随包携带。 | 微交互与游戏手感（Juice / Game Feel） |
| 导出 | 独立 HTML 导出确保零外链：把 feelPresets、粒子池、飘字池、合成音效与项目手感配置一起内联；导出前估算体积增量（目标 <25KB gzip、代码 <60KB min）；导出时生成降级策略（WebGL 失败、prefers-reduced-motion、hardwareConcurrency≤2 或省电模式 → 关闭闪白与粒子、震屏 50%、保留音效）。导出后自检：事件到首反馈延迟 ≤1 帧、所有计时走真实时间、timeScale 复位、切换页面后池清空。 | 微交互与游戏手感（Juice / Game Feel） |
| 播放运行时 | 在 AnimationClip 上增加 overlap / stagger 组编排语义：扩展 src/shared/types.ts 的 startMode 增加 'overlap'（delay 表示相对上一段结束前提前 X ms，如 -150ms），新增可选 group { id, order, each, amount, from:'start'\|'center'\|'edges'\|'random' }；在 src/shared/animation.ts 的 scheduleEnterClips 里先按 group/order 求错峰起点，再按 afterPrev/withPrev/overlap 求每段 [start,end] 窗口（参考 Flutter 单一主时钟 + Interval 与 GSAP position parameter）；默认组入场 each=80ms、总量封顶 900ms，保持现有 80ms 接续默认兼容。 | 多动画编排与时间线节奏 |
| 编辑器 | 把 TimelinePanel.vue 升级为场景编排面板：100ms 刻度 + 250/500ms 节拍吸附；顶部总时长预算条（2.5–4s 绿区、>6s 红区）；片段以组框显示可整组拖动、组内错峰步长/方向（顺序/中心向外/从边缘）可调；片段上显示“接续/重叠/同时”关系图标与 beat 标签；加入“聚焦/降权”轨与 step 标记；提供“预览三遍”“静音预览”“重播本步”按钮。 | 多动画编排与时间线节奏 |
| 播放运行时 | 新增页面级场景状态机与步骤引擎：状态 enter(0–700ms) → idle → focus → active → success/error → exit，每状态绑定一组 clip 与过渡（默认 150–250ms、可打断、success/error 支持 AnyState 进入）；把现有交互动作 playAnimation/stopAnimation/show/hide/toggle/wait/branch 包装为可取消的 step 序列，支持“上一步/重播本步/下一步”，wait 可被跳过；base 时间线层 + feedback additive 层（权重 0–1）避免反馈动画覆盖主体。 | 多动画编排与时间线节奏 |
| 播放运行时 | 内置“聚焦/降权（focus & dim）”行为：新增 focus 动作或 step 字段 focusNodeId；触发时目标节点 100%，其余节点 150–200ms 内 opacity→0.35、brightness→0.85、saturation→0.6，目标做 1.0→1.06→1.0（250–350ms）轻强调；离开步骤 200ms 自动恢复；同一时刻只允许一个焦点组。优先用于 quiz/slider/stepper/matching 的讲解步，直接解决“所有元素都在抢注意力”。 | 多动画编排与时间线节奏 |
| 模板 | 11 套教学课件模板按“节拍脚本”重排：每页 3–5 拍（情境/问题 → 关键对象 primary 入场 → 因果/变化分段演示（可重播）→ 归纳标注（聚焦+降权）→ 互动检测），组入场改错峰 each 80–200ms、总入场 ≤4s、每页点击 ≤1–2、只留一个焦点；优先光合作用、水循环、勾股定理、凸透镜成像、酸碱中和作为示范页；模板数据写入 focusNodeId 与 beat 元数据。 | 多动画编排与时间线节奏 |
| 播放运行时 | 实现“延续节点 / 共享元素（morph）”跨页过渡：节点可标记 sharedElement，页面切换（src/shared/transitionOptions.ts 增加 morph 选项）时按 node id 跨页匹配，在 250–450ms（大位移 500–700ms）内对 position/size/rotation/color/opacity 插值；缺对象用 opacity 0 或移出画外而非删除；未匹配时回退现有 TransitionType；先用于勾股定理拼图、水循环流程、光合作用能量流三处连续叙事。 | 多动画编排与时间线节奏 |
| 播放运行时 | 「交接式转场调度」重构 gotoPage：为每页转场增加交接配置（交接物＝节点 id 或热点、轴 X/Y/Z、方向 forward/back、范围局部/整屏）。实现 Vector Law：出口片段收尾 easeIn、入口片段开头 easeOut，入口时间轴前移一个窗口使出/入重叠；同轴同号；缩放符号一致（推 1→1.2 接 0.75→1，拉 1→0.8 接 1.25→1）。默认窗口 300–500ms、单侧位移 12%（1920 下约 ±230px）。转场期间保持可点击，允许中途打断直接结算到目标页；reduce-motion 时降级为 150–200ms 交叉淡入。 | 动效设计原则与转场语言 |
| 播放运行时 | 转场族扩充（在现有 12 种 TransitionType 上）：新增 sharedAxisX/Y/Z（300ms）、fadeThrough（300ms）、containerTransform（入 300/出 250ms）、zoomThrough（0.3–0.5s）、matchCut（锚点误差 ≤8px@1080p）、whipPan（0.16–0.35s，blur 8–20px）、circleIris（0.35–0.8s）、occluder/curtain 幕布（0–0.18s 收、0.18s 换页、0.18–0.55s 展开）。按关系自动推荐：同级翻页→sharedAxisX；上下步进→sharedAxisY；父子层级（热点→详情）→containerTransform/zoomThrough；无关联章节→fadeThrough；硬切可选。所有时长与缓动走 token 下拉而非自由输入。 | 动效设计原则与转场语言 |
| 模板 | 11 套教学模板「一模板一转场主题」并压缩入场：光合作用→zoomThrough/matchCut（叶绿体→光反应位点）；勾股定理→containerTransform/zoomThrough（正方形面积→斜边）；山居秋暝→sharedAxisX + 两层视差；凸透镜成像→push/zoomThrough；丝绸之路→sharedAxisX/pan + 三层视差；水循环→sharedAxisY + 粒子；酸碱中和→色彩洪泛（≥100ms 渐变，禁止爆闪）；分数入门→containerTransform（圆形披萨→分数条）；火场逃生→whipPan + 震屏（≤4px/100–180ms）+ 速度线；Python 入门→打字机 + matchCut。同时把模板中 520–560ms 入场统一压到 180–320ms，afterPrev 80ms 改为按项数 20–50ms、单页总长 ≤800ms。 | 动效设计原则与转场语言 |
| 播放运行时 | 反馈分层「juice 预算」：建立 EventFeedbackBus，为 21 类互动节点接入三档——小（点击/选中）80–150ms 缩放或涟漪；中（单题对错）150–300ms：答对 6–12 粒子 + 数字滚动 300–600ms（delta 当帧显示）、答错 0–4px 震屏 100–180ms + ≥100ms 渐变边光；大（连击 ≥3、通关）250–600ms：100–120ms hit-stop + 6–12px 震屏 150–300ms + 20–40 粒子。全部可配置、可按节点强度覆盖；震屏方向背离冲击源、文字不震；闪光 ≤3 次/秒。 | 动效设计原则与转场语言 |
| 编辑器 | 编辑态动效编排面板与「节奏体检」：时长下拉按 16 档 token 并显示区间标签；缓动预设直接显示 cubic-bezier 与语义（进入/离开/强调/弹簧）；「自动编排」按钮按节点数算 stagger（3–5→50ms、6–10→30ms、10+→20ms，总长≤800ms）并优先主焦点节点；lint 规则：入场 >400ms 警告、同级 delay 全 0 提示 all-at-once、整页同一入场预设提示 same-entrance、相邻页转场同族提示、转场 >600ms 警告、单页入场总长 >1s 警告。 | 动效设计原则与转场语言 |
| 导出 | 导出运行时一致性、降级与可访问性：导出的独立 HTML 内嵌同一套 token 与转场运行时；内置 prefers-reduced-motion 检测 + 页面内「减弱动效」开关（WCAG 2.3.3/2.2.2）；降级映射（去视差/震屏/缩放；stagger→0；crossfade ≤200ms；闪光改慢淡）；闪光 ≤3 次/秒；连续 2s FPS <45 时自动关视差/粒子或 ticker.maxFPS=30；导出配置内联 transition/handoff 元数据。 | 动效设计原则与转场语言 |
| UX/课堂 | 课堂投影节奏与阅读窗：新页内容稳定后才开始计阅读窗；autoAdvance 至少留 1.5–2s 阅读时间且动画进行中不翻页；可按页设置停留节拍（3–8s 后自动触发第 2 个 beat）；提供「教师投影模式」与「学生自主探索模式」两套节奏预设；翻页/拖拽动画允许中途打断（HIG 可取消），空格/方向键即时响应。 | 动效设计原则与转场语言 |
| 声音 | 新增零素材 Web Audio 音效引擎 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/soundEngine.ts：懒创建/首次可信 click 或 keydown 解锁 AudioContext；内置 18–22 个语义预设（tick、click、hover、confirm、cancel、success、error、deny、combo、milestone、whoosh、timerWarn、countdown、timeUp、fanfare），按本次配方表实现频率/时长/包络（如 confirm=三角波 E5→B5 220 ms；success=C5-E5-G5-C6 90 ms 间隔、1.1 s；error=220 ms 小二度或下行两音）；含 Master/Music/SFX/Voice 总线、并发 ≤4、30 ms 去重、±50 cents 变奏与 document.hidden 挂起；随 runtime 一起打包进独立 HTML，素材增量 0 KB。 | 声音与音乐反馈设计 |
| 声音 | 升级现有音频控制（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts）：单 muted 布尔 → Master/Music/SFX/Voice 四总线音量+静音，偏好持久化到 localStorage（如 plc.audio.v1）；静音按钮改 role="switch" + aria-checked + 明确可读标签，切换用 120–150 ms 淡出/淡入防爆音；控制条加音量弹层，滑块 0–1 先平方再映射 dB；默认 Master 0 dB、Music 0.15–0.25、SFX 按 0.25–0.8 层级；注册 M 快捷键静音。 | 声音与音乐反馈设计 |
| 播放运行时 | 为答题类节点接入“对/错/连击”：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/quizView.ts、matchingView.ts、fillBlankView.ts、sortableView.ts、sliderView.ts 在判定处同帧调用 feedbackBus.emit({type:'correct'\|'wrong', nodeId})；答对播约 1.1 s 上行大三琶音并触发节点弹跳/勾选动画，答错播约 220 ms 低增益小二度或下行音 + 正确答案高亮 + 解析与重试；连续答对 ≥2 题每级 +1 半音（上限 +5），5/10 连击触发过场 + 0.8–1.2 s fanfare；连错 2 次自动降级提示。 | 声音与音乐反馈设计 |
| 播放运行时 | D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/timerView.ts 增加阈值音效：countdown 模式 ≤10 s 计时器变黄 + 一次 340 ms 低音双拍；≤5 s 变红 + 0.5 s 脉冲（scale 1→1.1）并每秒一个 50–120 ms tick；=0 播 600–800 ms 时间到 stinger 并停表。用 lastWarned 保证每个阈值只响一次、暂停/离开页面不响；节点属性增加 sound: 'off'\|'gentle'\|'urgent'，默认 gentle，自主探索默认只保留 ≤5 s 视觉脉冲。 | 声音与音乐反馈设计 |
| 播放运行时 | 建立统一 feedbackBus（音效+动画+粒子+飘字）：预置小/中/大三级 tier（小=仅 40–120 ms tick；中=0.04–0.06 s 顿帧+flash；大=0.10–0.15 s 顿帧+zoom+数字）；playAnimation、答题、按钮等事件统一走 feedback(tier, event)，在 pointerup/click 处理函数同一调用栈触发（目标声音 ≤70 ms、视觉 ≤85 ms）；页面切换/重开/结束统一 resetAudioState()：停旧音、清连击与 lastWarned、复位一次性音效，防止上一轮声音串场。 | 声音与音乐反馈设计 |
| UX/课堂 | 无障碍与课堂 UX：控制条常驻静音（M）、音量弹层与“减少声音”模式（关 BGM/环境、保留关键反馈，偏好持久化）；所有关键反馈采用“颜色+图标+文字”视觉等价（正确：绿+✓+文案；错误：暖色+提示+重试）；加字幕/状态条显示 [答对]、【时间到】等（≥1.5 s、<40 字/行、≤2 行、aria-live="polite"）；尊重 prefers-reduced-motion（减抖动/闪光但保留音效与结果可读）；连错或低年级自动降级强度，并提供“安静模式”一键全静音。 | 声音与音乐反馈设计 |
| 播放运行时 | 为 6 类答题节点（quizChoice、fillBlank、sortable、matching、slider、hotspot）建立统一的「玩法内核」状态：attempts、hintLevel、result（none/partial/correct）、stars、usedHint；任何操作 ≤100ms 内给出视觉确认，判定与结算动画 150–400ms；答错不锁死输入，可持续修改并再次检查。这是最优先的一步，现有节点只有 correctText/wrongText 与 checkMode，没有尝试/提示/计分状态。 | 互动题型与玩法机制 |
| 播放运行时 | 实现三级提示阶梯 + 常驻「提示」按钮（灯泡）：第 1 次错只给成长型鼓励（「差一点，再试一次！」，禁用 Wrong/错误 等词）；第 2 次错给具体线索（算子级/区间/高亮关键区域）；第 3 次错展示答案并提供「换一道相似的」；同一错误重复出现时直接给完整纠正而不是重复同一级提示；计分按 100%/50%/25%/0% 衰减。 | 互动题型与玩法机制 |
| 播放运行时 | 加入关星级与掌握度：每题首次答对 2 分、第二次 1 分、之后 0 分；每关 6 题满分 12 分映射为 0–3 星；保留最好成绩；默认不设速度分，仅提供可选「竞速模式」且速度加成封顶在基础分 50%（如 1000 基础 + ≤500 速度 + 连对 +100 封顶 +500 + 连错 2 次后 comeback +300）。 | 互动题型与玩法机制 |
| 编辑器 | 扩展 SliderNode：增加 targetRange、tolerance、linkedTargets（一个滑块同时驱动数值、条/图表、颜色/曲线 ≥2 个表征）、predictPrompt（先选预测再拖动）、onSatisfied 的粒子/音效动作；每屏最多 2–4 个滑块；拖动时实时联动，满足目标区间时给一次大反馈并写入变量供后续分支判断。 | 互动题型与玩法机制 |
| 编辑器 | 在编辑器中加入「玩法预设」下拉，把 48 种动画与 21 类节点组合成 8 种玩法原型：拖拽分类、连线配对、排序闯关、填空回忆、热点探索、滑块探究、分支情境、综合 Boss 关；选择后自动写入尝试上限、提示阶梯、计分规则、反馈音效与粒子档位，老师只需替换内容与文案。 | 互动题型与玩法机制 |
| 模板 | 逐套改造 11 个教学模板，至少每套加入 1 个「任务关」：光合作用=叶绿体工厂三关（原料拖拽→光/暗反应排序→光强滑块看 O₂ 曲线）；酸碱中和=滴定滑块 + pH 变色 + 目标区间 7±0.2；凸透镜成像=物距/焦距滑块联动像距与成像性质；山居秋暝=诗句→意象连线 + 排序 + 填空；丝绸之路/水循环=地图热点探索或流程排序；火场逃生=分支情境 + 倒计时决策（每节点 ≤60 秒，选项 2–4，可返回重选）；Python 入门=代码填空 + 即时输出反馈。 | 互动题型与玩法机制 |
| 声音 | 建立反馈音效家族与「减少动效」开关：成功 chime、错误 soft thud、连对升调、完成 fanfare、发现 sparkle、翻牌/落位 tick，音高 ±5% 随机；音量与静音独立；每个事件先用 2–3 个通道（音效+粒子+缩放），大事件 5–8 个微响应在 ~100ms 内同时触发并回到静止，不要每次点击都放礼花。 | 互动题型与玩法机制 |
| 播放运行时 | 新增 dialogue（对白气泡）与 guide（向导角色）两类运行时节点。dialogue：speaker、text（≤32 字校验）、expression、advanceMode（click/auto）、cps（默认 16 字/秒）、autoDelayMs（默认 max(1.8s, 0.12s×字数) 上限 8s）、position（上/下/左/右）、tail、skipable；首次点击补全、再次推进；auto 模式在选项/暂停时冻结。guide：characterId、expression、size、idle（2–4s 呼吸 + 3–5s 眨眼）、reactionMap（correct→happy/cheer、wrong→think/worried、streak3→cheer、levelClear→celebrate）。落点：src/shared/types.ts、defaults.ts、animationPresets 兼容；src/runtime/ 新 view 并注册到 player.ts/scene.ts；导出注册进 src/runtime/export-entry.ts。 | 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案） |
| 播放运行时 | 新增三级反馈导演 feedbackDirector（src/runtime/ 新模块，与 effectView/animator 协作）：订阅 quizChoice/fillBlank/sortable/matching 的作答事件与 combo/score 变量；答对走微反馈（120–250ms 过冲 1.15–1.25→1.0 + 0–4 粒子 + 轻音 + 分数飘字 + 表情）→ 关卡结算（0.8–1.6s 序列、8–12 粒子、星级、计数滚动 300–600ms）→ 里程碑（2.5–4s 全屏、20–40 粒子、徽章/称号）；答错走柔和路径（≤4px 120ms 或仅图标/颜色 + 正确答案高亮 + 解释）；尊重 reducedMotion 与快速模式；最响反馈只给最稀有事件。 | 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案） |
| UX/课堂 | 建立 copyBank 文案库与轮换器（建议 src/shared/narrativeCopy.ts 或 src/lib/copyBank.ts）：按 correct / streak / levelClear / retry / hint / celebrate 分桶，每桶 4–6 条中文变体，支持 {remain}/{total}/{streak} 占位；规则：答错不正向表扬，用中性+提示；过程性具体表扬；进度临近句式（『还差 1 题满星』）；同一会话 5 条内不重复、不连续同句；每关具体表扬 1–2 次；禁止『太棒了』刷屏。 | 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案） |
| 编辑器 | 页面级叙事元数据 mission：{ chapterNo, title（≤12 字）, goal（≤24 字）, guideLine, rewardText, retryText, icon }，挂到 Page 或 Project.narrative；缺省从 page.name 生成。在 InspectorPanel/PagePropsEditor 增加『叙事』面板（角色、表情、气泡文本带字数提示、推进模式、预览按钮）；validation.ts 增加字数/空值校验；templates/helpers.ts 增加 missionCard() 辅助函数，让模板、运行时、导出共用同一份任务包装数据。 | 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案） |
| 模板 | 20 套模板的开篇改造：把『学习目标』长列表页替换为『任务简报卡』（向导 1 句 + 目标 ≤12 字 + 进度 x/y）；首关放 10–20 秒内凭图片/常识即可答对的第一题，答对给第一次具体表扬；引导 3–5 步、可跳过、可回看；其余目标折叠进『任务手册』/帮助，让首屏从『读』变成『做』（参考 Duolingo 第一题看图选 cat）。 | 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案） |
| 播放运行时 | 新增「反馈导演 FeedbackDirector」（src/runtime/feedback.ts）：统一语义事件 `emit('answer-correct'\|'answer-wrong'\|'drop-snap'\|'link-complete'\|'level-clear'\|'page-enter', payload)`，内部按 small/medium/large 三档同时调度缩放回弹、粒子数、trauma、hit-stop、flash、音效（同一回调内触发，0 帧延迟）。单一 owner 管理 trauma 与 hitStopUntil，用 performance.now()/elapsedMS 计时；21 类互动节点只发语义事件，不各自硬编码特效。 | 动效技术实现与性能预算（PixiJS 8 / Web） |
| 播放运行时 | 相机震动层：在 player 的 world 容器维护 originX/originY，抖动只改 world.x/y（tipLayer/HUD 不抖）；offset = trauma² × maxOffset(4–8px@1080p) × (sin(t*1.7), sin(t*2.3))，t += dt*30，decay 1.2/s；设置面板提供「屏幕震动 0–100%」默认 60%，reduced-motion 强制 0，localStorage 记忆。 | 动效技术实现与性能预算（PixiJS 8 / Web） |
| 播放运行时 | hit-stop：实现 `hitStop(ms, target?)`，默认只对中/大事件生效（答对 50ms、拖拽吸附 30ms 局部、关卡通过 90–120ms），全局 timeScale 0.05 且 cap 120–150ms；`deadline = max(deadline, now + ms)`，用真实时间恢复，冻结期间输入进队列；答错不启用顿帧。若用 timeScale，需让 animator 的时间来源与恢复逻辑不被缩放。 | 动效技术实现与性能预算（PixiJS 8 / Web） |
| 播放运行时 | 粒子对象池（src/runtime/particleFx.ts）：预生成程序绘制的圆/星/水滴图集纹理，预分配 128–256 个粒子，同屏峰值 A/B/C 档 = 300/150/80；>200 活跃时使用 ParticleContainer（只用 position 动态、设置 boundsArea、eventMode none），否则用 Sprite 池避免批处理打断；提供 `emitBurst(x,y,{count,colors,speed,gravity,life})`，可复用为光合作用气泡、水循环水滴、火场烟雾、中和气泡。 | 动效技术实现与性能预算（PixiJS 8 / Web） |
| 播放运行时 | PerformanceGovernor 性能看门狗：滚动统计最近 120 帧的 p90/p99 帧时间与 FPS；p90 > 20ms 连续 30 帧降 1 档、p90 < 10ms 连续 180 帧升 1 档；档位 L0 默认 → L1 关实时滤镜+粒子减半 → L2 DPR 1.5+粒子 25% → L3 DPR 1.25+maxFPS 30+停装饰循环 → L4 静态页；切档带 200ms 平滑并提示「已自动降低画质」（3 秒，可关）；F9 调试面板显示 FPS、帧耗时、粒子上限与当前档位。 | 动效技术实现与性能预算（PixiJS 8 / Web） |
| 模板 | 11 套教学课件加「连续动效脚本」：每页 2–3 个 2–4s 周期动效并错峰 0.2–0.4s——光合作用（光粒子→叶片→气孔开合→气泡上升）、水循环（蒸发→凝结→降水）、勾股定理（拖动顶点实时重绘+边长数字弹跳）、凸透镜成像（拖动物体→像距/像高连续变化）、酸碱中和（pH 色渐变+气泡）、火场逃生（烟雾扩散+路线高亮）；每套同时提供 reduce 下的静态替代（关键帧序列/淡入）。 | 动效技术实现与性能预算（PixiJS 8 / Web） |
| 播放运行时 | 默认「教师逐击推进 + 分段停靠点」：在 player.ts 把每页的入场/强调/互动/结语拆成 2–4 个 beat，每个 beat 结束即停，等待点击/空格/→/PageDown；新增 S 跳过本段、R 重播本段、Backspace 回退上一段；教师 HUD 常驻「第 2/4 段 · 按空格继续」；自动连播仅作为显式「演示模式」且随时可暂停。所有过场与结算面板结束必须回到停靠态，不得自动翻页。 | 国内课堂场景与教师使用习惯 |
| 播放运行时 | 「大屏可读性守门员」+ 投影工具栏：按舞台尺寸计算最小字号（1920×1080 正文 ≥32px、标题 ≥44–48px；1280×720 正文 ≥21px、标题 ≥30px）与对比度（正文 ≥7:1，最低 4.5:1），低于阈值在编辑器与导出报告中警告并给「一键放大/改浅底深字」；运行时提供放大镜、聚光灯遮罩、计时器 HUD、亮环境高对比主题与「静态降级」开关（复用现有标注/激光/空白屏能力）。 | 国内课堂场景与教师使用习惯 |
| 播放运行时 | 统一即时反馈层（quizView / matchingView / sortableView / fillBlankView / 拖拽热区等共用）：0.2–0.3 秒内给出颜色 + 图标 + 短音效 + 文字四联反馈；正确为绿色对勾 + 轻粒子，错误为橙色提示 + 解析且不扣分；连击从连续答对 2 次起显示、封顶 5 层；庆祝 ≤1.5 秒且不遮挡题干与按钮；同屏粒子 ≤60、滤镜 ≤2；prefers-reduced-motion 下降级为色块 + 文字。 | 国内课堂场景与教师使用习惯 |
| 播放运行时 | 无设备的全班互动包：抢答倒计时（教师按键开始/停止、大数字居中）、四选一/二选一「举手后教师代点」大按钮、随机点名（本课不重复、可关闭、只显示学号/昵称）、A/B/C 组触摸计分（+1/撤销、不记个人名）。适配 K-12 手机禁入课堂的常态。 | 国内课堂场景与教师使用习惯 |
| 模板 | 20 套模板统一改造成「开场任务 → 3–5 个关卡 → 阶段过场 → 结算复盘」的 12–20 分钟结构：每关至少 1 个互动节点，每 2 关插入 30 秒思考停靠；为每套模板写入课堂元数据（学段、学科、建议总时长、屏幕时间预算 ≤12 分钟、互动次数、教师操作步数、是否需学生设备=否）；教学类模板保持知识点准确。 | 国内课堂场景与教师使用习惯 |
| 模板 | 在关键提问与实验前插入「停一停/想一想」页：30 秒倒计时 + 举手/同桌讨论提示 + 继续按钮；课末固定「复盘卡」：1 句知识点总结、1 道迁移题、1 个生活连接。对应 debrief 研究与教师「活动后必须总结」的经验，防止只玩游戏不落实知识。 | 国内课堂场景与教师使用习惯 |
| 编辑器 | 编辑器新增「一键游戏化 / 一键节奏编排」：按页面与节点类型自动添加页转场、错峰入场、互动反馈、章节过场与结算页，生成可整体关闭的课堂模式预设；保证选模板→导出 ≤3 次点击、≤3 分钟；每个新配置默认值必须可直接上课。 | 国内课堂场景与教师使用习惯 |
| 导出 | 独立 HTML 导出做到「零外链 + 秒开 + U 盘可跑」：系统字体栈（微软雅黑/思源黑体/苹方）、WebAudio 合成音效、图片内嵌；外部请求数=0；file:// 双击即开、冷启动 <2 秒；导出前自动跑断网校验，显示「断网可用」、预估体积与降级策略；保留 reduced-motion 与静音记忆。 | 国内课堂场景与教师使用习惯 |
| UX/课堂 | 「上课前 30 秒」教师启动页与快捷键提示：封面显示环节目录、建议时长、互动次数与操作键（空格/→ 继续、S 跳过本段、R 重播、B 黑屏、F 全屏、1–9 跳段），3 秒后淡出；所有按钮 ≥48px、无 hover 依赖、支持翻页笔 PageUp/PageDown 与手机遥控；首次使用 3 步引导可跳过。 | 国内课堂场景与教师使用习惯 |

> 中低优先级建议与全部证据链接见下方各方向详情及原始 JSON。

## 各方向详情

### 1. 互动演示与课件工具的游戏化/动效体验机制（转场、交互、热点、拖拽、分支、动画编排）

**核心结论**：围绕「让课件像游戏而不是 PPT」，本次联网调研覆盖 Genially、Prezi、Nearpod、Pear Deck、ClassPoint、Articulate Storyline、H5P，以及希沃白板、101 教育 PPT、Focusky/万彩等工具的转场、交互、热点、拖拽、分支与动画编排，并补充了游戏手感/动效工程的一手规范（Pixi'VN、game-feel、choreograph 等）。核心结论：「活起来」不靠更多更炫的转场，而靠四层叠加——① 事件→动作→条件的触发器与图层状态机（Storyline/Genially/H5P）；② 100–300ms 内的即时反馈与分层演出（hit-stop/抖动/粒子/音效，PixiJS 同源规范）；③ 有意义的编排（TOGETHER/SEQUENCE/OVERLAP、30–80ms 非均匀错峰、每组 ≤300ms、每页 2–3 个动效对象）；④ 低风险重试 + 可见进度（星星/等级/徽章/连对/前测后测），配合关卡化、可重玩的模板。核对「帧演工坊」现状：已有 48 个动画预设、delay/afterPrev/withPrev 三种起始模式、playAnimation/show/hide/setVariable/branch/playAudio 等动作、13 种页面转场、彩纸/雪/泡泡粒子与 prefers-reduced-motion 支持，但缺统一的反馈速度预算、分层反馈封装、页内浮层状态机、自动演出序列、音效以及游戏化外壳，模板大多仍是一页一主题的线性流程——这是「像看 PPT」的主要来源。

#### 关键发现

- **触发器规则引擎（事件→动作→条件）才是「活起来」的骨架，而非页面转场**：Storyline 把触发器按作用域分为 Slide / Key-Press / Variable / Object / Player 五组，每条 = 动作 + 事件 + 可选条件（+if 支持 AND/OR，+Add Else 给备选动作）；主版触发器先于页面与图层触发器执行，同一事件按面板顺序依次触发，禁用触发器不发布。Genially 把触发器收敛为点击/悬停/定时三类，同一元素可配多个触发与多个动作，并配套显示/隐藏、跳转、缩放、拖拽对错分支、弹出窗口、标签提示。H5P 用「分支问题」路由到内容节点/另一个分支问题/结局屏，支持跳回已有分支与两种计分口径（按结局给分或沿路径累加）或不计分。对帧演工坊：需要把现有动作列表（gotoPage/playAnimation/show/setVariable/branch…）升级为可见的「触发器」模型，补齐按键、变量变化、时间线结束三类事件，并提供 +if/+else 与执行顺序可视化。（来源：https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers , https://www.articulatesupport.com/article/Storyline-360-Conditional-Trigger-Enhancements , https://genially.com/fr/fonctionnalites/interactions-et-animations-sans-code/ , https://help.h5p.com/hc/en-us/articles/19359871084829-Gu%C3%ADa-de-Branching-Scenario）
- **图层 = 状态机：用图层属性而不是新页面承载反馈/惩罚/通关**：Storyline 的图层属性把弹层行为工程化：阻止点击其他图层、暂停底层时间线、时间线结束时隐藏、重访时重置初始状态。迷宫课例用 5 个图层（Welcome / Instructions / Complete / Time's Up / Penalty）与 3 个变量（Score / Timer / Retry）：撞墙触发 3 秒 Penalty 图层（继续跑计时、锁方向键、扣 25 分、红光+小鸡音效），重试按钮把 Retry 置 True 以跳过开场解说，页面设为「重访重置」使重开干净；退出动画后用 Disabled 状态而非 Hidden 状态防止重复计分。对帧演工坊：页面内需要「反馈层/浮层」节点（打开时暂停底层动画、拦截误触、关闭可复位），避免为每个答对/答错/超时场景新建整页。（来源：https://www.thearticulatetrainer.com/how-do-i-use-gaming-elements-to-create-an-a-maze-ing-learner-experience/ , https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers）
- **反馈速度预算：0.1 秒是感知阈，输入响应 80–150ms、交互判定 ≤100ms**：游戏手感规范给出三级延迟阈值：0.1s 感觉即时、1s 不打断思维流、10s 注意力仍在任务上；输入响应（按下/弹出）用 ease-out 80–150ms，元素入场 ease-out 150–250ms，退场 ease-in 100–200ms，两点间移动 ease-in-out 弧线 250–600ms，面板/抽屉 200–300ms，场景 crossfade 300–500ms；「绝不能在点击与确认之间插入预备动作（anticipation）= 延迟」；计数器补间 300–600ms 但带符号差值必须立即可见。Pixi'VN 补充：按钮按下 100–160ms 缩到 0.93–0.97 带回弹，焦点移动 0–100ms，提示气泡 125–200ms，列表 stagger 30–80ms。微交互规范把时长分为 Instant 0–50ms、Fast 100–200ms、Normal 200–300ms、Slow 300–500ms、Dramatic 500–1000ms，并规定退出=进入的 60–75%、功能动效上限 400ms。游研社讨论提到 UI 淡入/补间的甜点默认值 0.63s，以及 Destiny 2 将集群手雷错开 ±0.06s 让每次爆炸被「分别感知」（staging）。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://skillhub.360.com/skills/solinkz/micro-interactions-skill/micro-interactions , https://www.yystv.cn/p/13763?lang=en）
- **缓动与可中断：UI 永不用 ease-in，新输入要从当前位置重定向而不是重启/排队**：Pixi'VN 明确「Never ease-in on UI」，并给出可直接取用的 cubic-bezier：进出场/响应 (0.23, 1, 0.32, 1)，屏上位移/变形 (0.77, 0, 0.175, 1)，抽屉/滑出 (0.32, 0.72, 0, 1)；线性只用于表示时间流逝的进度条/计时器；颜色/悬停用 ease。弹簧参数：触感类 bounce 0.1–0.3、罕见庆祝 0.3–0.5、需要等待的 UI（暂停菜单/确认框/设置）bounce 0；退出时长约为进场的 70–80% 且沿原路返回；按住确认线性填充 1–2s、松手 200ms 快速回弹；奖励/升级 600–1500ms 可跳过。核心原则：「新输入会从当前状态重定向动画，绝不归零重启或排队」；高频元素用 transition 而非 keyframes，弹簧被打断时保留速度。（来源：https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://skillrepo.dev/skills/emilkowalski/choreograph , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **编排语法：TOGETHER/SEQUENCE/OVERLAP 与 30–80ms 错峰，整组 ≤300ms**：emilkowalski choreograph 把任意两个动效元素的关系限定为四种：TOGETHER（默认，同一视觉对象/同一时刻）、SEQUENCE（仅当顺序承载阅读/因果意义时；后一个可略早启动做交叠衔接）、OVERLAP（顺序有意义但可同时出现，如 stagger）、CARRY（驱动父容器）。禁止统一错峰（延迟/距离/时长/缓动一致=节拍器，等价于线性缓动）；产品 UI stagger 30–80ms、整组约 300ms 内完成，长列表只错峰前几项；营销/首访可用 100–150ms 步长 + 0.5–0.6s 入场；副动画应在主动画最后 20% 时间窗内完成、同组约错开 40ms；退场同时发生、更短更简单，不做反向错峰；空闲提示首现约 2.5s、之后约 6s、交互时暂停。PPT 侧陷阱：WPS 指出 After Previous 实际等价于「等所有并发动画结束」（After ALL Previous），要精确重叠必须用 With Previous + 显式 Delay；微软 Q&A 同样建议用 Animation Pane 的 With Previous/After Previous + Delay 精调，并可用触发器做交互。（来源：https://skillrepo.dev/skills/emilkowalski/choreograph , https://www.wps.com/office-quick-solution/office-app-problems/how-to-fix-powerpoint-animation-timing-with-previous-vs-after-previous/ , https://learn.microsoft.com/en-ca/answers/questions/5700784/how-to-control-the-timing-and-order-of-multiple-an , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **运动要有意义且克制：每页 2–3 个动效对象、缩放 2–3 层、15 分钟 ≤20 步**：Prezi 的设计原则是「每一次运动都必须揭示关系」，用空间位置与尺寸编码含义，在章节边界和结尾回到总览提供上下文；限制缩放层级 2–3 级、15 分钟演讲 ≤20 个 zoom step、复杂图示缩放 1.5–2s；批评者指出过度缩放/旋转导致眩晕与分心，且 Prezi 适合空间/层级/非线性内容。Genially 教师实践建议每页最多 2–3 个动画对象、给非线性内容加菜单页、按钮要明显可点（文字/图标/阴影/变色）、发布前在手机与教室设备试放。Storyline 交互指南同样强调「一个优秀交互胜过四个平庸交互」、避免点击过载、小惊喜优于大 wow。（来源：https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas , https://prezi.com/page/i9cdbYVo4hJR1sSDmScyNJ/zoom-pan-and-connect-your-ideas , https://elpd.com.ua/ru/blog/genially-dlya-uchitelya-interaktivnaya-prezentaciya/ , https://www.fct-akademie.com/wp-content/uploads/2025/08/250825-Articulate-Storyline.pdf , https://prezi.com/blog/best-interactive-classroom-presentation-tools-2026/）
- **游戏化闭环三件套：即时反馈、低风险重试、可见进度（星星/等级/徽章/排行榜）**：ClassPoint 在 PowerPoint 内做实时星星（可加可减，学生设备同步）、等级与徽章（Settings→Gamification 可调升级所需星数）、排行榜（累计多场或单场口径，可随时调出也可隐藏）、Quiz Mode 按预设难度自动给星、随机点名转盘与小组星；公开课每课清零、保存班级跨场累计。Nearpod 的 Time to Climb 用计时爬山竞速做测验，每题后即时显示对错，教师可随时暂停做 teachable moment，同一套题前测/后测对比看成长；Draw It 做你画我猜，Matching Pairs 做翻牌竞速。希沃分组竞争把班级分两队、每队指定「操作代表」轮流上台、答对才得分并赢得下一轮；知识配对答错自动弹回。Storyline 迷宫用 3 秒惩罚层 + 扣 25 分 + Retry 变量跳过开场。（来源：https://www.classpoint.io/blog/gamify-lessons-in-powerpoint , https://nearpod.com/blog/gamify-lessons/ , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595 , https://www.thearticulatetrainer.com/how-do-i-use-gaming-elements-to-create-an-a-maze-ing-learner-experience/）
- **拖拽/热点/分支要设计显式的正确与错误两条反馈路径**：Genially 的拖拽按正确/错误触发不同动作；交互区可以是按钮、图片、文字甚至隐形区域；标签悬停/键盘聚焦显示提示；错误答案模糊+红叉+解释、正确答案放大+「下一步」；密室逃脱案例用标签交互给线索、关闭交互指示器防剧透，并借 S'CAPE 扩展提供挂锁、库存、条件变量、计时器。H5P 分支情景由分支问题、内容节点、跳转（含跳回早期分支）、结局屏（个性化反馈+分数）与可重命名的重开按钮构成；医学院生理学课例用「拖拽+即时定位反馈+多次重试」再进入「分支临床案例」，并指出 H5P 约 39 种互动内容类型多有即时反馈。希沃的课堂活动模板（趣味分类、超级分类、选词填空、知识配对、分组竞争、判断对错、趣味选择、记忆卡片、球球拼词、知识排序，新版 20+）与蒙层橡皮擦逐步揭示，都是「答错可再来」的低风险设计。（来源：https://genially.com/fr/fonctionnalites/interactions-et-animations-sans-code/ , https://zenodo.org/records/23360184/files/Gui%CC%81a%20Te%CC%81cnica%20y%20Pedago%CC%81gica%20para%20el%20Disen%CC%83o%20de%20Escape%20Rooms%20y%20Breakouts%20Educativos%20Virtuales%20con%20Genially%20y%20Extensiones%20S%E2%80%99CAPE_.pdf?download=1 , https://help.h5p.com/hc/en-us/articles/19359871084829-Gu%C3%ADa-de-Branching-Scenario , https://journals.physiology.org/doi/full/10.1152/advan.00007.2025 , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595）
- **反馈分层与声光参数：Small/Medium/Large 三档，抖动 ≤12px、hit-stop 33–120ms、闪烁 ≤3 次/秒**：game-feel 给出三档预算：Small 80–150ms、hit-stop 0、抖动 0、粒子 0–4；Medium 150–300ms、hit-stop 50–60ms（大冲击）、抖动 0–4px/100–180ms、粒子 6–12；Large 250–600ms、hit-stop 100–120ms、抖动 6–12px/150–300ms、粒子 20–40。屏震在 1080p 下常规 2–4px、上限 ≤12px、持续 100–300ms 带衰减，旋转 ≤1°，且「震世界不震文字」（HUD/按钮/数字保持静止）；hit-stop 2–4 帧（33–66ms）为常见、轻 2 重 3–4 暴击 5–6 帧、类 Smash 可达 8–12 帧、上限 30 帧。声音：每个动作有短确认音、成功/失败音色不同、每个音效都有视觉对应、效果与音乐分轨可静音且记忆设置、首次手势启动 AudioContext、重复音效微调音高、限制并发声道。光敏安全：任意 1 秒 ≤3 次闪烁（WCAG 2.3.1）、相对亮度变化 ≥10% 才算闪烁、渐变 ≥100ms。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://skillsmp.com/zh/creators/tranvietanh0/mechangelion/unitymechangelion-claude-skills-game-feel-juice , https://skillhub.360.com/skills/solinkz/micro-interactions-skill/micro-interactions）
- **PixiJS 渲染约束与中文工具的共同套路：离线可用、模板化活动、蒙层/聚光灯、奖励动画**：Pixi'VN 提醒：只用 transform/opacity、避免 transition: all、模糊遮罩控制在 ~20px 内且限定范围、PixiJS 每个滤镜都是额外渲染通道；粒子要池化并限制同时爆发数；用已过时间而非帧数驱动。中文工具侧：101 教育 PPT 白皮书列出 9 类互动习题（单选、多选、判断、投票、拼图、文本选择、魔方盒、字谜、选词填空）、5 类课堂活动（计时器、随机抽选、抢答、随堂测试、分组竞答）、奖励动画（气球、点赞、比心、送花）、聚光灯/放大镜/黑板、计时器支持正计时/倒计时并可语音「指定计时」、学科工具含算盘/面积比较/天平/杠杆平衡/模拟时钟/摸球/掷骰子；教程提到抢答有 3 秒倒计时、随机组队最多 20 组每组 20 人。希沃实践建议每个游戏 5–8 题、每课 1–2 个课堂活动、用「游戏+任务单」并在活动后做知识总结、单页 ≤10MB 并提前在教室设备试放。Focusky 用无限画布 + 3D 镜头（缩放/旋转/平移）替代翻页，镜头可设停留/转场时间与自动转场，300+ 对象动画（进入/强调/退出）、50+ 运动路径、点击一个元素可改变另一元素的属性/动画/透明度/样式。注意 101 部分课堂活动依赖网络（断网受限），离线导出必须自包含。（来源：https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://ppt.ndhy.com/m/n/whiteBook.shtml , https://www.teacher.com.cn/zhuanti/ckds2017/101ppt.PDF , https://baoku.360.cn/News/10470074702.html , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595 , http://www.focusky.com.cn/blog/2210.html , http://www.focusky.com.cn/blog/2613.html , https://www.appinn.com/focusky-28）

#### 代表案例

- **Genially（单页寻物游戏 + 密室逃脱）**（https://genially.com/fr/fonctionnalites/interactions-et-animations-sans-code/）：无代码互动演示平台：把每一页当成可交互场景，提供点击/悬停/定时触发、显示/隐藏、跳转、缩放、拖拽对错分支、弹出窗口、标签提示、25+ 种页面转场、彩带/掌声/雨效、计时器组件，并可用 Microsite 导航模式把播放变成按钮驱动的游戏流程。
  - 机制：单页寻物：10 个隐藏物品 + 可移动放大镜 + 拖拽配对 + 3 分钟计时 + 彩带庆祝
  - 机制：错误答案模糊 + 红叉 + 解释（成组揭示），正确答案放大 + 「下一步」按钮
  - 机制：隐形交互区、标签悬停提示、点击弹窗，一个元素可配多个触发与多个动作
  - 机制：拖拽按正确/错误触发不同动作；点击元素可播放音频
  - 机制：Microsite 模式锁定导航防误滑；escape room 关闭交互指示器防剧透
  - 机制：S'CAPE 扩展补上挂锁、库存、条件变量、计时器与验证式拖拽
  - 备注：实践约束：每页 2–3 个动画对象、按钮要显式可点（阴影/变色/图标+文字）、单页机制更容易复制维护。补充来源：tuto.com 寻物教程 https://fr.tuto.com/genially/jeu-objets-caches,220621.html ；Zenodo 密室逃脱指南 https://zenodo.org/records/23360184/files/Gui%CC%81a%20Te%CC%81cnica%20y%20Pedago%CC%81gica%20para%20el%20Disen%CC%83o%20de%20Escape%20Rooms%20y%20Breakouts%20Educativos%20Virtuales%20con%20Genially%20y%20Extensiones%20S%E2%80%99CAPE_.pdf?download=1 ；ELPD 教师指南 https://elpd.com.ua/ru/blog/genially-dlya-uchitelya-interaktivnaya-prezentaciya/ 。
- **Articulate Storyline 360（迷宫式计时游戏课例）**（https://www.thearticulatetrainer.com/how-do-i-use-gaming-elements-to-create-an-a-maze-ing-learner-experience/）：e-learning 课件工具，用触发器、图层、变量、状态与对象交会来做分支情景和游戏化测验；本案例是在一张幻灯片里做成完整计时迷宫小游戏。
  - 机制：5 个图层：Welcome / Starting Instructions / Complete / Time's Up / Penalty
  - 机制：3 个变量：Score、Timer、Retry（True/False）
  - 机制：离屏椭圆 1 秒运动路径循环，每完成一次 Timer 减 1 作为倒计时
  - 机制：方向键触发 4 条 0.10s、10px 相对起点的运动路径移动角色
  - 机制：撞墙：3 秒 Penalty 层 + 持续计时 + 锁方向键 + 红光状态 + 小鸡音效 + 扣 25 分
  - 机制：吃南瓜：+25/+75 分，退出动画 pop 出屏幕；用 Disabled 状态防重复计分
  - 机制：重试按钮置 Retry=True 跳过开场；freeform Pick Many + Shuffle 实现重玩随机化
  - 机制：图层属性：禁止点击其他层、暂停底层时间线、时间线结束隐藏、重访重置
  - 备注：验证「图层属性 + 变量 + 事件」就能在单页做出完整小游戏；页内反馈层比新建页面更干净。来源：https://www.thearticulatetrainer.com/how-do-i-use-gaming-elements-to-create-an-a-maze-ing-learner-experience/
- **H5P Branching Scenario（分支情景）+ 医学院生理学课例**（https://help.h5p.com/hc/en-us/articles/19359871084829-Gu%C3%ADa-de-Branching-Scenario）：开源互动内容库；Branching Scenario 是 composite 类型：用分支问题把 Text/Image/Course Presentation/Interactive Video 等内容节点组织成决策树，并以结局屏收束；基础内容类型另有 Drag and Drop、Drag the Words、Question Set 等约 39 种。
  - 机制：分支问题 → 内容节点 / 另一个分支问题 / 结局屏；支持跳回早期分支
  - 机制：两种计分口径（按结局给分 / 沿路径内容或选项累加）与不计分
  - 机制：每个分支内容或选项后可挂反馈；结局屏可个性化反馈 + 分数 + 可重命名的重开按钮
  - 机制：医学院课例：拖拽题对每个落点即时判对错并允许多次重试，再用分支情景做临床决策迁移
  - 机制：编辑器左侧问号教学面板提供计分设置指引
  - 备注：限制：分支问题历史上不能自环、不提供内置「后退」按钮；反馈文案需本地化。来源：https://help.h5p.com/hc/en-us/articles/19359871084829-Gu%C3%ADa-de-Branching-Scenario 、https://h5p.org/tutorial-branching-scenario 、https://journals.physiology.org/doi/full/10.1152/advan.00007.2025
- **Nearpod（Time to Climb / Draw It / Matching Pairs）**（https://nearpod.com/blog/gamify-lessons/）：整课互动平台，教师主导或学生自驱，包含投票、测验、Draw It、Drag & Drop、Matching Pairs、Collaborate Board、Interactive Video、VR Field Trip、PhET 模拟等，强调实时报告与 LMS 成绩回流。
  - 机制：Time to Climb：计时爬山竞速答题，每题后即时显示对错，教师可暂停做 teachable moment；同一套题前测/后测对比成长
  - 机制：Draw It：白板作画/标注，可玩你画我猜；协作绘制视觉故事、按指令画神秘图片
  - 机制：Matching Pairs：翻牌配对竞速，可做淘汰赛或复习热身
  - 机制：Interactive Videos：视频内嵌问题做答题对战，每组一设备促使先讨论再作答
  - 机制：VR Field Trips：用积分奖励细致观察的「I spy」寻宝
  - 机制：教师 Dashboard 可审阅、高亮或隐藏个别回答后再展示
  - 备注：游戏化原则：计分奖励进展、小组挑战促进协作、限时制造紧迫感、排行榜庆祝成就，但要注意不制造压力。
- **ClassPoint（PowerPoint 内的星星/等级/徽章/排行榜）**（https://www.classpoint.io/blog/gamify-lessons-in-powerpoint）：PowerPoint 插件式课堂互动系统（CRS）：学生用班级码在设备上作答，教师在放映态控制测验、投票、随机点名、计时器、标注与星星奖励。
  - 机制：实时星星：可按个人/全班加星或扣星，学生端即时更新；公开课每课清零，保存班级跨场累计
  - 机制：等级与徽章：累积星星升级并解锁徽章，升级所需星数可在 Settings→Gamification 自定义；可重置星数
  - 机制：排行榜：随时在放映工具栏调出，显示排名/星数/徽章，支持累计或单场口径；可隐藏以免挫败
  - 机制：Quiz Mode：按预设难度级别在交卷时自动给星
  - 机制：随机点名转盘/emoji 卡、计时器与秒表、8 种题型
  - 机制：分组星（Premium）：按小组加分用于团队竞赛
  - 备注：官方也提醒排行榜对部分学生可能产生挫败，协作场景可隐藏；扣星应作责任感培养而非惩罚。
- **希沃白板 EN5（课堂活动 + 蒙层 + 分组竞争）**（https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595）：国内课堂大屏白板软件，内置「课堂活动」游戏模板、蒙层、克隆、思维导图、计时器、随机点名等，学生直接在大屏上拖拽/点击，系统自动判分并放音效。
  - 机制：课堂活动模板：趣味分类、超级分类、选词填空、知识配对、分组竞争、判断对错、趣味选择、记忆卡片、球球拼词、知识排序（新版 20+ 游戏模板）
  - 机制：知识配对/超级分类：答错自动弹回，即时反馈
  - 机制：分组竞争：红蓝两队，每队指定操作代表轮流上台，答对才得分并赢得下一轮
  - 机制：蒙层：选中对象后加蒙层，授课时用橡皮擦逐步揭示（猜成语、诗词填空、刮刮卡、公式推导）
  - 机制：克隆拖动、随机点名 + 班级优化大师积分、计时器、放大镜、思维导图
  - 备注：课堂经验：每个游戏 5–8 题、每课 1–2 个活动避免疲劳；「游戏+任务单」并在活动后做知识总结；给观察员/评论员分配角色；单页 ≤10MB、课前在教室设备试放。补充：渭南市培训手册 http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=591472 。
- **101 教育 PPT（互动习题 + 课堂活动 + 奖励动画）**（https://ppt.ndhy.com/m/n/whiteBook.shtml）：备授课一体化软件，含互动习题、学科工具、课堂活动、授课工具与学生端互动课堂。
  - 机制：9 类可互动习题：单选、多选、判断、投票、拼图、文本选择、魔方盒、字谜、选词填空
  - 机制：5 类课堂活动：计时器、随机抽选、抢答、随堂测试、分组竞答
  - 机制：奖励/激励动画：气球、点赞、比心、送花（学生端）
  - 机制：授课工具：聚光灯（局部聚焦）、放大镜、黑板模板、计时器（正/倒计时，可语音「指定计时」）
  - 机制：学科工具：算盘、面积比较、天平、杠杆平衡、模拟时钟、摸球、掷骰子、排水法等
  - 机制：随机组队（最多 20 组×每组 20 人）、随机点名、课堂评价与总结
  - 备注：注意：部分课堂活动依赖网络（断网受限），离线导出不能照搬；需在教室设备试放。来源：https://baoku.360.cn/News/10470074702.html 、https://www.teacher.com.cn/zhuanti/ckds2017/101ppt.PDF
- **Focusky / 万彩演示大师（无限画布 + 3D 镜头转场）**（http://www.focusky.com.cn/blog/2210.html）：把演示做成电影式镜头运动的工具：无限画布上自由排布内容，用缩放/旋转/平移在元素之间「飞」，并内置对象动画、课堂活动与交互。
  - 机制：3D 镜头转场：放大切换、缩小切换、旋转切换、创意切换、普通切换；镜头播放顺序、停留时间、转场时间、自动转场均可自定义
  - 机制：300+ 对象动画（进入/强调/退出）与 50+ 运动路径、50+ 帧布局
  - 机制：点击一个元素可改变另一元素的属性、动画、透明度或样式（如点「地球」弹出旋转说明）
  - 机制：课堂活动/测试/小游戏、点击跳转、填空/选择；可交互角色升级为 AI 智能体
  - 机制：导出 PPT/EXE/PDF/HTML/视频；多人在线协作
  - 备注：适合做「镜头式」章节过渡与空间叙事，但要防眩晕（限制缩放层级与总步数）。来源：http://www.focusky.com.cn/blog/2210.html 、http://www.focusky.com.cn/blog/2613.html 、https://www.appinn.com/focusky-28
- **Prezi（空间路径叙事 + Learning Games beta）**（https://prezi.com/blog/best-interactive-classroom-presentation-tools-2026/）：以无限画布、框架与路径为核心的演示工具，用镜头缩放/平移/旋转串联非线性内容；2026 版新增 Learning Games 等互动功能。
  - 机制：Canvas→Frames→Path：位置与尺寸编码含义，大=主题、嵌套=细节
  - 机制：在章节边界与结尾回到总览，给观众「我在哪、从哪来、到哪去」的上下文
  - 机制：Learning Games beta：Jelly Game（60 秒快节奏）、Smarter than a chicken?（回合制）、Sentence Bridge（选句成桥）、Stairway to your knowledge（含低风险的「I don't know yet」选项）
  - 机制：实时投票、文字云、Q&A（匿名/点赞/主持人审核）、闪卡、音频摘要与自测
  - 机制：学生扫码加入、无需注册或装应用；支持 SCORM 导出
  - 备注：设计约束：2–3 个缩放层级、15 分钟 ≤20 个 zoom step、复杂图示 1.5–2s、24pt+ 字号、1–2 字体、2–3 主色；用约 20% 的能力，留 1–2 个戏剧性动作做关键时刻。来源：https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas 、https://prezi.com/page/i9cdbYVo4hJR1sSDmScyNJ/zoom-pan-and-connect-your-ideas
- **Pixi'VN 游戏 UI/UX 动效规范（PixiJS 同源基线）**（https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md）：面向 PixiJS 游戏 UI 的动效与反馈规范；帧演工坊也用 PixiJS 8.24，可直接照搬数值。
  - 机制：频率分档：每局上百次 ≤100ms；数十次 100–250ms；偶发 200–500ms；稀有/一次 600–1500ms
  - 机制：按钮按下 100–160ms 压到 0.93–0.97 并带回弹；焦点/选中移动 0–100ms；提示 125–200ms
  - 机制：面板/子菜单 150–300ms 从 0.95 缩放或短滑入；模态 200–400ms + 压暗；退出≈进场的 70–80% 且沿原路返回
  - 机制：进度条 200–400ms 即时主填充 + 延迟 ghost 残影；计数器 300–800ms 等宽数字；奖励 600–1500ms 可跳过
  - 机制：错误抖动几像素约 200ms；列表 stagger 30–80ms 非均匀；模糊遮罩 <20px 且限定范围
  - 机制：弹簧 bounce：触感 0.1–0.3、罕见庆祝 0.3–0.5、等待型 UI 为 0；新输入重定向不重启不排队
  - 备注：原话「Never ease-in on UI」；用 cubic-bezier(0.23,1,0.32,1) 等强曲线而非浏览器默认；只动 transform/opacity；每个 PixiJS 滤镜都是额外渲染通道。

#### 可执行参数与节奏经验

- **页面内输入响应与按压反馈**：点击/触摸后 0–100ms 内必须出现可见反馈（高亮+缩放+音效）；按钮按下 100–160ms 压到 0.93–0.97 后带回弹；焦点/选中移动 0–100ms；提示气泡 125–200ms；绝不在点击与确认之间插入预备动作。（来源：https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://skillhub.360.com/skills/solinkz/micro-interactions-skill/micro-interactions）
- **元素进场/退场/面板/模态时长**：进场 ease-out 150–250ms（可 5–10% 过冲），常用 cubic-bezier(0.23,1,0.32,1)；退场 ease-in 100–200ms，约为进场的 70–80%，沿进场路径反向；面板/子菜单 150–300ms 从 0.95 缩放或短滑入；模态 200–400ms 同时压暗背景；按住确认填充 1–2s 线性、松手 200ms 回弹；功能动效上限 400ms，装饰性上限 1s。（来源：https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://skillhub.360.com/skills/solinkz/micro-interactions-skill/micro-interactions , https://skillrepo.dev/skills/emilkowalski/choreograph）
- **页面/场景切换与镜头**：普通页切换用 crossfade 300–500ms；空间位移用 ease-in-out 弧线 250–600ms 并按距离缩放时长（如 clamp(0.15s, Δ/500, 0.27s)）；线性仅用于进度条/计时器。镜头式过渡：复杂图示 1.5–2s，缩放层级 ≤2–3，15 分钟 ≤20 个镜头步；章节切换 crossfade、同主题子页 zoom-to-rect。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://skillrepo.dev/skills/emilkowalski/choreograph , https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas , https://eprints.lse.ac.uk/72112/1/blogs.lse.ac.uk-Your%20essential%20how-to%20guide%20to%20using%20Prezi%20in%20an%20academic%20environment.pdf）
- **多动画编排与错峰（stagger）**：默认 TOGETHER；仅当顺序承载阅读/因果时用 SEQUENCE（后一个可在前一个结束前略微启动）；同节奏家族用 OVERLAP/stagger。stagger 30–80ms 且非均匀；整组 ≤300ms 内完成并在用户行动前结束；副动画在主动画最后 20% 完成、组内约错开 40ms；长列表只错峰前几项；每个容器只入场一次；高频/键盘 UI 不做 stagger；退场同时发生、更短，不做反向错峰。（来源：https://skillrepo.dev/skills/emilkowalski/choreograph , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://github.com/chteau/rbx-native/blob/1862406a8de08cbe0b3bd73124f1fb2ee0bc80bc/crates/rbx_studio/src/mcp/skills/ui-style-motion.md）
- **序列重叠的写法（避开 After Previous 陷阱）**：把「前一个结束后」改为「与上一个同时开始 + 显式 Delay」，并自动换算累计时间；在时间线面板显示真实起止条与总时长。WPS 指出 After Previous 等价于 After ALL Previous（等最长并发结束）；微软建议用 Animation Pane 的 With Previous/After Previous + Delay 精调，并用触发器限定交互序列。（来源：https://www.wps.com/office-quick-solution/office-app-problems/how-to-fix-powerpoint-animation-timing-with-previous-vs-after-previous/ , https://learn.microsoft.com/en-ca/answers/questions/5700784/how-to-control-the-timing-and-order-of-multiple-an , https://skillrepo.dev/skills/emilkowalski/choreograph）
- **反馈强度分层（Small/Medium/Large）**：Small：80–150ms、hit-stop 0、抖动 0、粒子 0–4、柔和提示音；Medium：150–300ms、hit-stop 50–60ms、抖动 0–4px/100–180ms、粒子 6–12、状态专属音；Large：250–600ms、hit-stop 100–120ms、抖动 6–12px/150–300ms、粒子 20–40、标志性音效。抖动上限 ≤12px（1080p 常规 2–4px）、旋转 ≤1°、100–300ms 衰减、震世界不震文字；hit-stop 2–4 帧（33–66ms）常见，可到 8–12 帧，上限 30 帧；计数器 300–600ms 补间但差值立即显示；大对象缩放/平移是前庭刺激需可关闭。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://skillsmp.com/zh/creators/tranvietanh0/mechangelion/unitymechangelion-claude-skills-game-feel-juice , https://skillhub.360.com/skills/solinkz/micro-interactions-skill/micro-interactions）
- **答错与重试反馈**：错误：抖动 4px/约 200ms + 红色描边/红叉 + 解释文字淡入约 150ms（复用 Genially「模糊+红叉+解释」的成组揭示），配对类答错自动弹回；允许无限或多次重试且不扣分；惩罚型可短时 3 秒惩罚层 + 扣 25 分；重试后页面与变量复位。（来源：https://genially.com/fr/fonctionnalites/interactions-et-animations-sans-code/ , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595 , https://www.thearticulatetrainer.com/how-do-i-use-gaming-elements-to-create-an-a-maze-ing-learner-experience/ , https://journals.physiology.org/doi/full/10.1152/advan.00007.2025）
- **奖励、庆祝与连对**：奖励/升级/解锁 600–1500ms，稀有、可跳过（跳过直达终态）；弹簧 bounce 触感 0.1–0.3、庆祝 0.3–0.5；庆祝粒子 20–40、池化并限并发；连续答对 3 次给 300–600ms 小庆祝，5 次给中庆祝但不打断操作；奖励音效准备 3 个变体轮换；闪烁 ≤3 次/秒（WCAG 2.3.1），亮度变化 ≥10% 才算闪烁，渐变 ≥100ms。（来源：https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://skillsmp.com/zh/creators/tranvietanh0/mechangelion/unitymechangelion-claude-skills-game-feel-juice）
- **游戏化进度与计分参数**：星星可加可减并即时同步；等级阈值在设置中可配（建议默认 5 星/级、每级递增）；排行榜支持「累计/单场」两种口径且可隐藏；Quiz Mode 按难度给星；前测/后测用同一套题并展示进步条；分组竞争 2 队、答对才得分并换轮；每活动 5–8 题、每课 1–2 个活动；抢答类倒计时 3 秒；60 秒快节奏小游戏（如 Jelly Game）作为热身。（来源：https://www.classpoint.io/blog/gamify-lessons-in-powerpoint , https://nearpod.com/blog/gamify-lessons/ , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595 , https://ppt.ndhy.com/m/n/whiteBook.shtml , https://prezi.com/blog/best-interactive-classroom-presentation-tools-2026/）
- **内容密度与动效克制**：每页最多 2–3 个动效对象；一帧一个主意；课件每页文字不超过约 5 行 + 一个视觉主体；缩放层级 2–3；15 分钟 ≤20 个镜头步；互动上「一个优秀交互胜过四个平庸」；课堂活动 5–8 题、每课 1–2 个，活动后做知识总结。（来源：https://elpd.com.ua/ru/blog/genially-dlya-uchitelya-interaktivnaya-prezentaciya/ , https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas , https://www.fct-akademie.com/wp-content/uploads/2025/08/250825-Articulate-Storyline.pdf , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595）
- **音效、无障碍与性能**：每个动作配短确认音，成功/失败音色区分，每个音效都有视觉对应；SFX 与音乐分轨、可静音并记忆；首次手势启动 AudioContext；重复音效微调音高、限并发声道。prefers-reduced-motion 下：去掉延迟与位移、保留透明度、关闭抖动/视差/镜头冲击、闪烁改为慢淡入，序列本身是解说时按帧跳转；闪烁 ≤3 次/秒。性能：只动 transform/opacity，blur ≤20px 且限定范围，粒子池化限并发，用已过时间而非帧数驱动。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md , https://skillrepo.dev/skills/emilkowalski/choreograph）

#### 常见设计陷阱

- **把「更多转场」当成「更像游戏」**：只把页面切换换成华丽过渡、页内仍是一页读完就翻页，用户照样觉得像 PPT；转场只负责场景切换（crossfade 300–500ms），「活起来」来自页内事件→状态→反馈与可重复的小循环。Genially 教师指南建议每页只有 2–3 个动画对象，Storyline 指南强调避免点击过载。
- **After Previous 的隐藏语义导致节奏错乱**：WPS 指出 After Previous 实际是 After ALL Previous（等最长并发动画结束），多条并发时会产生意外停顿；应改用 With Previous + 显式 Delay，或在时间线里拖动对齐重叠。
- **统一错峰 / 全员依次飞入**：所有元素延迟、距离、时长、缓动都一致会读成节拍器，等价于线性缓动；总时长轻易超过 1 秒，拖慢节奏并阻塞互动。应 30–80ms 非均匀错峰、整组 ≤300ms、只对前几项错峰。
- **过度缩放/旋转/3D 镜头导致眩晕**：Prezi 被批评「Zoomed Away」：过度 Zoom 与旋转造成眩晕与分心；应限制缩放层级 2–3、15 分钟 ≤20 步、复杂图示 1.5–2s，并在章节边界回到总览，尊重 reduced-motion。
- **动画阻塞交互或重触发叠加**：可见内容必须立即可点；被延迟的条目不能拖住用户要点的按钮；重新触发时先终止进行中的动画再从当前位置重定向，不要叠加或排队；序列被打断后仍须正确工作（choreograph/Pixi'VN）。
- **用 ease-in 或浏览器默认缓动做 UI**：进场/响应用 ease-in 会显得迟钝；默认 CSS 曲线太弱，廉价感明显。Pixi'VN 明确「Never ease-in on UI」，应使用 (0.23,1,0.32,1) 等强 ease-out 曲线；线性只用于时间显示。
- **状态/动画冲突导致重复计分或状态残留**：Storyline 迷宫案例中把已收集南瓜设为 Hidden 失败——退出动画会覆盖隐藏状态，改用 Disabled 状态并手动删图；同时页面需设为「重访重置」、变量在页面开始时重置，否则重玩会带着旧分数与旧状态。
- **反馈只靠颜色/声音，或闪烁过强**：违反无障碍与光敏安全：任意 1 秒闪烁不得超过 3 次（WCAG 2.3.1），亮度变化 ≥10% 才算闪烁；每个音效都要有视觉对应，不能只靠声音传递信息；不要只用红绿颜色区分对错（加上形状/图标/文案）；需提供 reduced-motion 与音效/音乐分轨静音。
- **排行榜、倒计时与扣分制造焦虑**：ClassPoint 官方也提醒排行榜会让部分学生挫败，协作场合宜隐藏；速度型排行榜对慢生与 ESL 学生不公；希沃指南强调不能只追分数，要「游戏+任务单」并在活动后总结。应提供无倒计时宽松模式、小组/匿名上榜、扣分仅作轻量后果。
- **活动堆砌与「伪互动」**：「点四个按钮不叫互动」——没有认知或情感后果的点击只是翻页；一节课 1–2 个活动、每个 5–8 题即可，多了挤压内容并造成疲劳。活动后要有总结与迁移（游戏后接任务单或测验），而不是纯追分。
- **性能与离线导出踩坑**：PixiJS 每个滤镜都是额外渲染通道，大范围 blur/多滤镜/每帧新建粒子会让教室低端机掉帧；应限制 blur ≤20px、粒子池化限并发、只动 transform/opacity。另 101 部分课堂活动依赖网络（断网受限），离线 HTML 导出必须自带音效与资源，单页 ≤10MB，并在教室设备上试放。

#### 对帧演工坊的落地建议

- [high]（播放运行时）统一「手感层」：在 src/runtime/animator.ts 与 src/shared/animation.ts 之上补默认时长/缓动预算与 stagger 参数——入场默认 180–240ms easeOutCubic、退场 120–160ms easeIn、按压/点击反馈 ≤80ms、面板 200–280ms；给 AnimationClip 增加 stagger（默认 40–60ms 非均匀）与每组 ≤300ms 预算校验；让 afterPrev 按「等最长并发」语义执行，同时在编辑器推荐「With Previous + 显式 Delay」并自动换算累计时间。
- [high]（播放运行时）给 21 类互动节点接入统一「判定反馈管线」：quizChoice/fillBlank/sortable/matching/hotspot/slider 等判定后 ≤80ms 内先出结果状态（颜色/描边/图标），再按对错分支播放 180–260ms scale+粒子（正确）或 4px/200ms 抖动+红叉+解释气泡淡入约 150ms（错误）；判定期间锁重复提交，重试时先复位节点状态。
- [high]（播放运行时）实现三档反馈封装 feedback(kind: small\|medium\|large)：Small 0 hit-stop/0 抖动/0–4 粒子；Medium 50–60ms/0–4px/6–12 粒子；Large 100–120ms/6–12px/20–40 粒子；严格「震世界不震文字」、抖动 ≤12px/≤1°、100–300ms 衰减；扩展 src/runtime/effectView.ts 粒子池并加并发上限；prefers-reduced-motion 下降级为淡入+静态描边。
- [high]（播放运行时）新增「浮层/反馈层」节点（overlay layer）：打开时暂停底层动画与计时、拦截其他点击、按 ESC/按钮可关闭、关闭后复位；用于答对/答错/超时/通关/规则说明与惩罚，替代「每个反馈新建整页」（对应 Storyline 图层属性）。
- [high]（播放运行时）新增「自动演出序列」（auto performance）：页面进入后按 With Previous + Delay 累计时间线连续播放多个动画，顶部显示进度点/进度条并提供「跳过」直达终态（奖励型 600–1500ms 可跳过）；任何时刻不阻塞已可见按钮点击，重播先终止当前序列再从头/当前位置重定向。
- [medium]（播放运行时）在 src/shared/transitionOptions.ts 的 13 种转场旁新增「镜头」类过渡：zoomToRect（按目标 group/热点包围盒计算相机缩放平移，450–600ms easeInOutCubic）、zoomOut（回总览）、pushCamera（跨区域平移）；章节切换默认 crossfade 300–500ms、同主题子页用镜头过渡；reduced-motion 降级为 fade。
- [medium]（播放运行时）加入「连对/进度」变量与 HUD：streak 连对计数、combo chip、本页/全课进度条（200–400ms 主填充 + 延迟 ghost 段）；连对 3 次 300–600ms 小庆祝、5 次中庆祝且不打断操作；提供「宽松模式」（无倒计时、可无限重试）与「挑战模式」（限时/扣分）两套规则。
- [high]（模板）对 11 套教学模板逐套做「游戏化关卡化」改写：每套至少 1 个钩子页 + 1 个可操作玩法 + 1 个总结回看。示例：光合作用=蒙层擦除/光照强度滑块→产氧条即时反馈；勾股定理=面积块拖拽拼合验证；山居秋暝=诗句排序+连线；凸透镜成像=滑块拖动→光路与像位置实时动画；丝绸之路=分支选路线→不同结局；水循环=拖拽云雨雪到阶段；酸碱中和=拖拽试剂→变色+计分；分数入门=披萨/巧克力块拖拽；火场逃生=分支选择（电梯/楼梯）→后果反馈+重试；Python 入门=代码行拖拽排序→正确后运行演示。
- [medium]（模板）为模板建立「动效风格包」：科学实验=稳重实验室（fade 200ms、easeOutCubic、低频 pop 音）；小学分数=弹跳糖果（bounce 0.4、stagger 60ms）；古诗=水墨（wipe 400–600ms、少动效）；火场=紧张（120–180ms 短促音）；每页动效对象 ≤3、每页 1 个视觉主体。
- [medium]（模板）首次进入的可交互对象做「空闲引导」：约 2.5s 后出现一次柔和脉冲/箭头提示（非闪烁），交互后暂停，约 6s 后再提示；可交互对象固定 hover 放大 1.06/100ms、按下 0.95/80ms、明显阴影 + 「点我/拖我」标签，模板自动补齐。
- [medium]（模板）新增 4 个玩法型模板并复用现有节点：① 分支情景（分支问题→内容/结局，支持按结局或沿途计分、可重开）；② 寻物/密室（隐形热点 + 3 分钟计时 + 条件解锁挂锁 + 彩带）；③ 竞速问答（Time to Climb 式赛道进度 + 每题即时反馈）；④ 连对挑战（连击、连对音阶、错题回顾）。
- [high]（编辑器）编辑器加「动画时间线」面板：显示本页所有 clip 的起止条、重叠与累计时间，可拖动改重叠；提供「一键错峰（40ms）」「按重要度排序」「重叠预览」按钮；实时提示总时长与 300ms 预算、每页动效对象数（>3 警告），并自动检测「After Previous 会等最长并发」并换算为 With Previous + Delay。
- [high]（编辑器）把动作列表升级为「触发器面板」：按作用域分组（页面 / 按键 / 变量 / 对象 / 播放器），每条显示事件 + 动作 + 条件（+if AND/OR、+Add Else），可拖动排序并高亮执行先后（主版→页面→图层）；内置配方：答对→音效+粒子+变量+1；答错→抖动+显示解释+允许重试；点击→揭示；定时→自动下一题；变量达阈值→解锁结局。
- [medium]（编辑器）建「反馈预设库」：为 21 类互动节点各配一套默认正确/错误反馈（颜色、文案、动效、音效、震动强度、是否可重试、加分/扣分），可一键套用「反馈皮肤」并批量改全局；错题解释字段带两级 hint，默认填好「为什么错」，避免只显示『错误』。
- [medium]（编辑器）按真实耗时审计：预览时显示点击到反馈的延迟、序列总时长、页面动效对象数、闪烁频率（>3/s 报错）、是否缺 reduced-motion 降级、是否阻塞可点击元素、重触发是否叠加，并生成「动效体检报告」与一键修复建议。
- [high]（声音）内建 WebAudio 音效合成器：用振荡器/噪声合成 pop、correct、wrong、whoosh、chime、penalty 等 8–12 个音色（不依赖外部音频文件），首次用户手势后启动 AudioContext；SFX 与背景音乐分轨、独立音量、可静音并持久化；成功/失败音色区分、重复音效变调、限制并发声道；导出时内联进单文件 HTML 保持离线可用。
- [medium]（导出）离线 HTML 导出内置「游戏化外壳」：统一 HUD（进度、星星、连对、可选倒计时、重玩按钮、结束页），变量与进度可选持久化到 localStorage 并可重置，键盘可操作（Enter/Space 确认、←→ 翻页、R 重置），并随导出附「课堂操作卡」（按键、重置方式、设备要求）。
- [medium]（导出）导出性能与降级：粒子池化并限制同屏 ≤40、blur ≤20px 且限定范围、避免每节点滤镜；导出时嵌入 prefers-reduced-motion 折叠方案与「低性能模式」开关；校验离线自包含（无外链音频/图片/字体），并附教室低端设备试放清单。
- [high]（UX/课堂）结束页做「成长回看」：显示本次用时、答对/答错次数、最高连对、错题回顾（点击跳到对应页重做）、前测/后测进步条；排行榜可选、可隐藏、默认匿名/小组名，避免焦虑。
- [medium]（UX/课堂）课堂投影 UX：提供可隐藏的教师控制条（空格暂停/继续、←→ 翻页、R 重置本页、T 计时、S 跳过动画），放映时隐藏编辑痕迹与交互指示器；大屏字号 ≥24pt、强对比、按钮阴影/变色明确可点；手机/学生端自适应。

#### 来源

- [Genially — Interactions & No-Code Animations（官方功能页）](https://genially.com/fr/fonctionnalites/interactions-et-animations-sans-code/)
- [Genially — Crea tu propio juego educativo（官方游戏设计指南）](https://view.genially.com/6a8644aaf2551c3af3549d43)
- [tuto.com — Genially: créer un jeu d'objets cachés en 1 slide（单页寻物游戏教程）](https://fr.tuto.com/genially/jeu-objets-caches,220621.html)
- [Zenodo — Guía Técnica y Pedagógica para el Diseño de Escape Rooms y Breakouts Educativos Virtuales con Genially y Extensiones S'CAPE](https://zenodo.org/records/23360184/files/Gui%CC%81a%20Te%CC%81cnica%20y%20Pedago%CC%81gica%20para%20el%20Disen%CC%83o%20de%20Escape%20Rooms%20y%20Breakouts%20Educativos%20Virtuales%20con%20Genially%20y%20Extensiones%20S%E2%80%99CAPE_.pdf?download=1)
- [ELPD — Genially для учителя: интерактивная презентация и игра（教师实践指南）](https://elpd.com.ua/ru/blog/genially-dlya-uchitelya-interaktivnaya-prezentaciya/)
- [Genially — Aumenta el engagement de tus usuarios con la gamificación（游戏中反馈机制演示）](https://genially.com/es/webinars/aumenta-engagement-gamificacion/)
- [Articulate Support — Storyline 360: Working with Triggers](https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers)
- [Articulate Support — Storyline 360: Conditional Trigger Enhancements](https://www.articulatesupport.com/article/Storyline-360-Conditional-Trigger-Enhancements)
- [The Articulate Trainer — How Do I Use Gaming Elements to Create an A-MAZE-ing Learner Experience?](https://www.thearticulatetrainer.com/how-do-i-use-gaming-elements-to-create-an-a-maze-ing-learner-experience/)
- [FCT Akademie — Tipps für interaktive Elemente in Articulate Storyline（PDF）](https://www.fct-akademie.com/wp-content/uploads/2025/08/250825-Articulate-Storyline.pdf)
- [H5P Help — Branching Scenario 指南](https://help.h5p.com/hc/en-us/articles/19359871084829-Gu%C3%ADa-de-Branching-Scenario)
- [H5P — Branching Scenario tutorial](https://h5p.org/tutorial-branching-scenario)
- [Advances in Physiology Education — Leveraging H5P plug-in technology to increase interactivity within an asynchronously delivered physiology lecture](https://journals.physiology.org/doi/full/10.1152/advan.00007.2025)
- [Nearpod — How to gamify your Nearpod lesson](https://nearpod.com/blog/gamify-lessons/)
- [Nearpod — 7 quick ways to use interactive classroom activities](https://nearpod.com/blog/6-quick-ways-to-use-interactive-activities-in-the-classroom/)
- [Prezi Blog — Best Interactive Classroom Presentation Tools in 2026](https://prezi.com/blog/best-interactive-classroom-presentation-tools-2026/)
- [Prezi — Narrative & Space: Mastering the Prezi Canvas](https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas)
- [Prezi — Zoom, pan and connect your ideas](https://prezi.com/page/i9cdbYVo4hJR1sSDmScyNJ/zoom-pan-and-connect-your-ideas)
- [LSE — Your essential how-to guide to using Prezi in an academic environment（PDF）](https://eprints.lse.ac.uk/72112/1/blogs.lse.ac.uk-Your%20essential%20how-to%20guide%20to%20using%20Prezi%20in%20an%20academic%20environment.pdf)
- [ClassPoint — 10 Easy Ways To Gamify Lessons In PowerPoint](https://www.classpoint.io/blog/gamify-lessons-in-powerpoint)
- [ClassPoint — 5 Live Classroom Must-Dos For Better Lessons](https://www.classpoint.io/blog/live-classroom)
- [i.yce21.cn — 希沃白板5课件的制作和使用（2025年2月）](https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595)
- [渭南市基础教育公共资源服务平台 — 希沃白板初中英语教师信息化教学培训手册](http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=591472)
- [101教育PPT 白皮书（官方产品功能页）](https://ppt.ndhy.com/m/n/whiteBook.shtml)
- [101教育PPT 产品白皮书（原入口，301 跳转）](https://ppt.101.com/m/n/whiteBook.shtml)
- [360宝库 — 101教育PPT怎么制作课件：模板资源、学科工具与互动功能操作指南](https://baoku.360.cn/News/10470074702.html)
- [101教育PPT 教程（PDF，授课工具栏/互动工具/学科工具）](https://www.teacher.com.cn/zhuanti/ckds2017/101ppt.PDF)
- [Focusky — 交互性课件制作，认准这一实用工具](http://www.focusky.com.cn/blog/2210.html)
- [Focusky — PPT动态效果如何做出来？从入门到进阶的完整动画制作指南](http://www.focusky.com.cn/blog/2613.html)
- [小众软件 — Focusky 动画演示大师](https://www.appinn.com/focusky-28)
- [HKUDS/Game-Anything — game-feel.md（游戏手感/反馈分层规范）](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md)
- [drincs-productions/pixi-vn — game-ui-ux.md（PixiJS 游戏 UI/UX 动效规范）](https://github.com/drincs-productions/pixi-vn/blob/29b54cf262dec4bf7afbab6eb14c674f79fc5269/skills/ui/game-ui-ux.md)
- [emilkowalski — choreograph（动效编排关系与错峰规则）](https://skillrepo.dev/skills/emilkowalski/choreograph)
- [游研社 — 从业者热议：不到一秒的时间窗口，对游戏开发意味着什么？](https://www.yystv.cn/p/13763?lang=en)
- [Micro-Interaction Architect（触发器-规则-反馈-循环模型与时长/弹簧表）](https://skillhub.360.com/skills/solinkz/micro-interactions-skill/micro-interactions)
- [WPS — How to Fix PowerPoint Animation Timing: With Previous vs After Previous](https://www.wps.com/office-quick-solution/office-app-problems/how-to-fix-powerpoint-animation-timing-with-previous-vs-after-previous/)
- [Microsoft Q&A — How to control the timing and order of multiple animations in PowerPoint](https://learn.microsoft.com/en-ca/answers/questions/5700784/how-to-control-the-timing-and-order-of-multiple-an)
- [chteau/rbx-native — ui-style-motion.md（UI 动效时长与 stagger 规则）](https://github.com/chteau/rbx-native/blob/1862406a8de08cbe0b3bd73124f1fb2ee0bc80bc/crates/rbx_studio/src/mcp/skills/ui-style-motion.md)
- [SkillsMP — game-feel-juice（hit-stop/抖动/输入延迟预算）](https://skillsmp.com/zh/creators/tranvietanh0/mechangelion/unitymechangelion-claude-skills-game-feel-juice)
- [Linköping University TDDE20 — Game feel 课程资料](https://www.ida.liu.se/~TDDE20/feel.en.shtml)

### 2. 奖励、进度与结算可视化

**核心结论**：针对「奖励、进度与结算可视化」，本次调研完成了 16 组中英文关键词检索，并对约 20 个关键来源做了网页抓取核实（覆盖设计规范、产品案例、学术元分析与中文行业实践）。核心结论：要让「帧演工坊」从「看 PPT」变成「像游戏」，关键不是堆更多动画，而是建立一条可感知的「反馈—奖励—进度—结算」闭环：①奖励按强度分级——单次作答 0.6–1.2 秒微庆祝（High-Five），小节 2–3 秒中庆祝，整课结算 4–8 秒的「加冕时刻」（Crowning），一节课只出现 1 次；②把结算页做成「胜利时刻」而非收据——星级/评级 + 分数滚动 + 个人最佳/成长对比 + 唯一主 CTA（写清下一关名称）+ 错题回看；③进度可视化遵循目标梯度效应——预填 15–20%、前快后慢、永不倒退、带终点标签、放在任务之后，避免进度条反噬；④奖励设计遵循自我决定理论（自主、胜任、归属），多用过程性/成长性的信息反馈和自主选择，警惕过度理由效应、公开实名排名与赌博式随机奖励；⑤在「导出独立 HTML 离线打开」的约束下，用 localStorage 存本机最佳成绩、徽章、学习日历、连续天数与证书编号，把账号级的连胜/联赛/排行榜降级为可选的相对榜或个人最佳。本方向最值得优先落地的是：统一的反馈特效层（三档强度 + 连击 + 数字滚动 + 音效）、统一的关卡结算页（11 套教学模板全覆盖）、以及里程碑式进度条。

#### 关键发现

- **奖励必须分级：高频「High-Five」与稀有「Crowning」形成强弱对比**：Yu-kai Chou 把胜利反馈分为 High-Five（1–2 秒的快速回馈：弹窗、音效、小动画，用于高频小成就）与 Crowning（5–10 秒以上、全屏注意力、极为稀有）；他明确说「每周一次的 Crowning 就退化成 High-Five」。游戏手感文档给出可执行的三档强度表：小事件 trauma 0.10–0.20、无 hit-stop、0–4 粒子；中事件 0.30–0.50、0.04–0.06s、6–12 粒子；大事件 0.70–1.00、0.10–0.15s、20–40 粒子，且大震动只留给重击/首领/通关。对帧演工坊的含义：单次正确作答只配微反馈（0.6–1.2s），章节小结配中反馈（2–3s），整课完成才配 4–8s 的全屏结算加冕。（来源：https://yukaichou.com/gamification-analysis/high-fives-and-crowning-two-game-design-techniques-for-your-win-states/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md , https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md）
- **结算页是「胜利时刻」而非「收据」：评级 + 指标条 + 单一主 CTA + 下一关名称**：Phaser 4 的 End-of-Stage 教程把 0–100 总分映射为 D/C/B/A/S（0/45/65/80/90 分界），刻意收窄高档位（A 80–89、S 90–100）让升级「像是挣来的」；评级字与印章 1.45→1、280ms Back.easeOut，仅 A/S 触发 22 粒子，S 额外从 1.8 起跳 + 80ms 震屏；三项指标条 350–500ms 错峰填充。MathBuddy 中文儿童结算页以 90%+ 得 3 星、60–89% 得 2 星、<60% 得 1 星；星从 500ms 起每 300ms 弹一颗，1.3s 吉祥物、1.7s 赞美文案、2.2s 按钮升起，提供孩子/家长双视角。Poodll 的 5 星结算页阈值为 1–18 / 19–38 / 39–58 / 59–78 / 79+，支持 Full（含逐题明细）/Simple/Custom。启示：结算页应一屏给全「星级/评级 + 得分滚动 + 个人最佳或成长对比 + 唯一主 CTA（写清下一关名字）+ 错题回看」。（来源：https://phaser.io/tutorials/game-mechanics/rank-grade , https://github.com/555cxh/jojomath_case , https://poodll.freshdesk.com/support/solutions/articles/19000182472）
- **进度条会反噬：起点、节奏、位置和终点标签比「有条进度条」更重要**：Irrational Labs 汇总 32 个实验的元分析：当早期进展低于用户预期时，进度条反而降低完成率；当前快后慢（前期大步推进、临近结束放慢）时提升完成率；SurveyMonkey 内部数据显示页面顶部百分比条增加退出率，底部条相对不用条提升完成；提前告知「约 10 分钟」会降低完成。目标梯度研究（Kivetz 等 2006）给出做法：预填约 15%、前期视觉跳跃大（33%→60%→80%→95%→100%）、绝不倒退、写明终点（「第 3 步 / 共 5 步」）、在 50%/75%/100% 设里程碑动画；只在真正接近时显示「还差 X 解锁 Y」。（来源：https://irrationallabs.com/blog/knowledge-cuts-both-ways-when-progress-bars-backfire/ , https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md）
- **连胜与每日目标是留存最强杠杆，但必须配冻结和修复机制**：Duolingo 官方博文：达到 7 天连胜的学习者次日继续使用的概率是未达者的 2.4 倍（另有 3.6 倍完成课程的说法，均为相关性数据）。因果证据来自 A/B 测试：把「每日目标」与「连胜」解耦，改成完成一节课即可续签后，D14 留存 +3.3%、DAU +1%、20 天后处于连胜中的日活占比 +10.5%（新用户 +19%）；一年后 7 天以上连胜者从约 1/3 升至一半以上；连胜延长动画让新用户 7 日留存 +1.7%。中文拆解补充了「连胜保护/冻结卡」「断签修复」「周/赛季重置的联赛分层」。课堂产品的风险是断签羞耻，应提供冻结、补做任务，并以「连续学习天数」替代「断签清零」。（来源：https://blog.duolingo.com/improving-the-streak/ , https://www.uisdc.com/duolinguo , https://www.pocketgamer.biz/speaker-spotlight-duolingos-osman-mansur/）
- **过度理由效应：外在奖励要用「信息性反馈」和自主选择，而不是可预期的付酬**：Deci、Koestner 与 Ryan（1999）对 128 项实验的元分析显示：参与依赖、完成依赖、表现依赖的奖励分别削弱自由选择的内在动机 d=−0.40、−0.36、−0.28；正向反馈提升自由选择行为 d=+0.33、自报兴趣 +0.31；实体/可预期奖励对儿童的负面影响更大。教育场景的徽章现场实验（Kyewski & Krämer, 2018，德国高校 Moodle 课程）发现徽章对动机与成绩没有显著提升，各组内在动机都随时间下降，且「仅自己可见」的徽章评价高于「同伴可见」。SDT 实证（Zhang 等 2025，483 名大学生）显示自主、胜任、归属三项需要都正向预测内在动机。落地原则：奖励努力、策略、成长（「你比上次少错 1 题」「掌握了 3/4 概念」），给难度/徽章展示/是否重玩的选择权，避免把分数与实物/名次强绑定。（来源：https://pubmed.ncbi.nlm.nih.gov/10589297/ , https://dlnext.acm.org/doi/10.1016/j.compedu.2017.11.006 , https://www.tandfonline.com/doi/abs/10.1080/10494820.2024.2412088 , https://sage.cnpereading.com/doi/10.1177/15554120241228125）
- **徽章与学习路径要「状态清晰 + 进度可见 + 稀有度分层」，公开排名要谨慎**：识字平台 LMS 设计给出可直接借用的数据结构：徽章分进度/能力/挑战/特殊四类，稀有度 common/rare/epic/legendary，未解锁记录 progress 0–100；等级 1–100，LV1→2 需 100 XP、LV2→3 需 150 XP，每 10 级解锁头像框/称号；任务分日/周/长期；宝箱分 bronze/silver/gold/diamond；排行榜只开放班级 Top 10、校级 Top 50、好友、周榜，支持匿名昵称、教师关闭。Duolingo 学习路径规范：80pt 节点、96pt 垂直间距、左右 ±60pt 波浪、当前节点 96pt 加脉冲环与「从这里继续」箭头、一屏 8–12 个节点形成动量，区分完成/进行中/锁定/金冠满星/传奇五种状态。排行榜系统综述与放疗教育研究（76.8% 喜欢但不少人感到压力）建议：仅按成绩排名最安全，低排名者受打击，相对榜（邻近名次）、Top-N 与个人最佳更友好。（来源：https://github.com/Youngger9765/chinese-literacy-platform/blob/9d4539b27f6149496ba501762a97f9edd9fe9345/docs/LMS_EXTENDED_SYSTEMS.md , https://github.com/lintendo/Axhub-Make/blob/45b7c6e6c197f242f3595806966ddec377cfdfbe/client/src/themes/duolingo-mobile/DESIGN.md , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077）
- **一次交互叠 5–8 层「果汁」且在 100ms 内到位；数字滚动、同类合并、连击递进**：游戏手感文档：输入后约 100ms 内要回答「有没有响应 / 发生了什么 / 得了多少」；重要反馈时长不低于 0.12–0.15s（25fps 下 0.08s 只有 2 帧）。按钮按下 0.9、80ms，松手 0.3s Back 缓动，悬停 1.06；面板 0.82→1 Back Out 0.26s。得分数字必须 count-up 而非跳变；0.55s 内同类收益合并、屏上浮字 ≤12 个；浮字 0.18s 上浮 30px → 0.45s 飞向计数器 → 计数器 Back Out 到 1.15/0.25s。连击音高按 1 + combo×0.1 递增、颜色 teal→yellow→orange→red→magenta、强度封顶约 5×；重复音效 ±3–6% 音高扰动。揭晓前留 0.3s 蓄力。转场、面板打开、过场期间门控庆祝；提供 reduce-motion、减弱闪烁、抖动 0–100%、独立音量开关。（来源：https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md , https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md , https://yukaichou.com/gamification-analysis/high-fives-and-crowning-two-game-design-techniques-for-your-win-states/）
- **开箱/收集/解锁：先蓄力、再分级揭晓；教育产品用确定性收集替代随机抽卡**：揭晓序列拆为 anticipation（蓄力/音高上行）→ reveal（闪光/爆发/横幅）→ payoff（数字/物品卡）→ settle。宝箱资产包做法：待机→专属开箱动作（转钥匙/开锁）→ 1–4 阶稀有度光效逐级增强 → 喷发 → 奖励逐件飞出、最稀有最后 → 可点击跳过，并提供减弱闪烁。Labubu 混合开箱论文提出 PAC 框架（pacing 节奏可调、agency 微型选择、co-presence），明示概率提升公平感，生理数据在蓄力/识别/庆祝三阶段各有唤醒峰值。York 的「Designing for Curiosity」研究（以《刺客信条》宝箱为例）指出：按稀有度分级感官反馈、给不同开箱音效、平衡可预测与惊喜、避免宝箱过密造成疲劳。反面证据：暗黑模式研究把「庆祝式反馈」列为把消费包装成奖励的手法，随机奖励 + 近失 + 稀缺 FOMO 对青少年风险高。因此课堂课件的宝箱应是「内容确定、仪式不确定」的收集/图鉴，不做概率抽卡。（来源：https://eprints.whiterose.ac.uk/id/eprint/229069/1/manuscript_Designing_for_Curiosity.pdf , https://dlnext.acm.org/doi/pdf/10.1145/3772363.3798946 , https://dl.acm.org/doi/10.1145/3831295 , https://www.cambridge.org/core/journals/irish-journal-of-psychological-medicine/article/gamings-hidden-gamble-are-we-betting-more-than-we-realise/50BF93F6CDB8DA64128A31A6C1AE24DA）
- **证书与可分享成果：把「学完」变成可带走、可验证的东西**：数字徽章研究指出：徽章是过程性里程碑（中段反馈），结业证书才是完成课程的主要外在动机与可分享凭证；设计上应与能力映射、标准透明、分等级（Bronze/Silver/Gold），并避免徽章膨胀导致新鲜感快速衰减。PracticeHub 的证书需求给出工程细节：幂等发放、唯一编号、分享 token 不可被猜测、默认不公开、公开页只读、可加入个人主页。Open Badges / 虚拟徽章平台强调可验证 + 可分享（LinkedIn/作品集）。对离线课件：完成全部关卡后用 Canvas 生成证书（姓名/学号、日期、星级、能力列表、编号），可打印为 PDF、可复制分享文案，数据全部留在本机不外传。（来源：https://www.virtualbadge.io/blog-articles/gamification-with-digital-badges-how-to-boost-learner-engagement-step-by-step , https://atomgit.com/Lingxi-HandsOn/PracticeHub/issues/810）
- **开场 60 秒内出现第一次「赢」，每 5 分钟完成 3 次以上核心循环**：FTUE 汇总（Roblox 生态实践）的时间表：进入可控 ≤10 秒、首次有意义的操作 10–20 秒、首次奖励 <60 秒（参考项目目标 40 秒）、5 分钟内完成 3 次以上核心循环、整个教程 <3 分钟；玩家 6–10 秒无进展就给提示（可 A/B 测 5s vs 10s）；早期步骤留存目标 ≥90%、教程完成率 ≥70%。中文 FTUE 拆解（Supersonic）给出 3 分钟 / 10 分钟 / 20 分钟递进节奏，并强调新手期奖励要即时而非延后一次性发放。对帧演工坊：每套模板第一屏应在 30–45 秒内安排一个「答对即得 +XP + 音效 + 浮字」的简单互动，之后每 60–90 秒至少一次微反馈。（来源：https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/05%20UI%20and%20UX/Onboarding%20and%20FTUE%20-%20Tutorials%20That%20Keep%20Players.md , http://news.yxrb.net/2025/0619/5643.html）

#### 代表案例

- **Duolingo（多邻国）学习路径 + 连胜 + 关卡完成页**（https://github.com/lintendo/Axhub-Make/blob/45b7c6e6c197f242f3595806966ddec377cfdfbe/client/src/themes/duolingo-mobile/DESIGN.md）：语言学习 App 的完整游戏化层：蜿蜒学习路径（阶段→单元→技能点）、连胜、XP、宝石、分级联赛与全屏关卡完成庆祝。
  - 机制：路径：80pt 圆形节点，96pt 垂直间距，左右 ±60pt 波浪偏移；当前节点 96pt + 脉冲环 + 「JUMP HERE」箭头；一屏 8–12 个节点；连接线为 8pt 虚线 #E5E5E5。
  - 机制：节点状态：已完成绿 #58CC02、进行中带脉冲环、锁定灰 #E5E5E5 + 锁图标、满星金冠 #FFC800、传奇紫 #CE82FF 闪粉；按下缩到 0.96。
  - 机制：关卡完成：整屏 #58CC02 接管（300ms 渐变），吉祥物 280pt 从下方弹入（500ms 弹簧），「+10 XP」22pt 白字带黄色辉光，8–12 片彩纸持续 1.2s，底部固定「CONTINUE」。
  - 机制：XP 圆环 800ms ease-out 填充；答对 300ms 弹簧 0→1.2→1；答错 400ms 水平抖动 ±6pt；按钮按下 80ms、松手 250ms 弹簧（阻尼 0.7）；节点点击 180ms 0.96→1.0。
  - 机制：连胜火焰 HUD 20pt / 详情 120pt，待机 2s 在 1.0–1.05 间呼吸；保连 1.0→1.2→1.0 弹簧 + 彩纸 + 欢呼声；断签变灰 #AFAFAF 加裂纹。
  - 备注：证据：7 天连胜者次日回访 2.4×；把连胜改为「每天一节课即续签」的 A/B 使 D14 留存 +3.3%、连胜占比 +10.5%。注意 streak 焦虑/guilt 的批评；离线导出版没有账号级联赛，需降级为“本机学习日历 + 连续天数 + 冻结/补签”。
- **Phaser 4 官方教程：End-of-Stage Rank & Grade Systems**（https://phaser.io/tutorials/game-mechanics/rank-grade）：可运行的结算页参考实现：三项 0–100 指标（SPEED / STYLE / LOOT）→ 平均分 → D / C / B / A / S 评级 + 印章环 + 粒子。
  - 机制：评级表：D 0–44、C 45–64、B 65–79、A 80–89、S 90–100；刻意收窄上档位（A 10 分、S 10 分），让升级“像是挣来的”。
  - 机制：动画：评级字与印章 1.45→1、280ms Back.easeOut；仅 A/S 触发 22 粒子爆发；S 额外从 1.8 起跳、220ms + 80ms 震屏；指标条 350–500ms 错峰填充 0→100，最后一条完成时盖印章。
  - 机制：一致性：必须用与屏幕显示相同的舍入值判定等级（否则会出现 90/100 却是 A）；快速连点前先 killTweensOf 防叠加。
  - 机制：计分：简单平均会让单项短板被掩护（100/100/70 仍得 S），建议加权（示例 speed×0.4 + style×0.4 + loot×0.2）或加硬门槛。
  - 备注：最适合作为帧演工坊「评级式计算器」蓝本；D 级不放彩纸，否则 S 不稀有。注意它没有失败页与重试文案，需自补。
- **MathBuddy（jojomath_case）儿童数学练习结算页闭环**（https://github.com/555cxh/jojomath_case）：开源案例：练习完成 → 过场 → 结果页 → 详情/奖励中心，包含孩子视角与家长（教师）视角两套信息架构。
  - 机制：三档表现：≥90% 得 3 星（金色 + 大庆祝）、60–89% 得 2 星（紫色 + 温和鼓励）、<60% 得 1 星（橙色 + 安慰）。
  - 机制：星序列：500ms 起每 300ms 弹一颗（弹簧缓动）；1.3s 吉祥物入场说话；1.7s 赞美文案淡入；2.2s 操作按钮升起；整体反馈节拍每 300–500ms 一次。
  - 机制：完成过场自动 2s 进入结果页；新成就卡片用边框辉光（不再整卡闪烁）；奖励领取幂等，重复请求返回 409 时不重播动画。
  - 机制：孩子视角：表现标题 + 0–3 星 + 吉祥物气泡 + 新徽章；家长视角：正确率变化、平均用时、已掌握/待加强技能、每周时长，折叠在次级面板。
  - 备注：最贴近课程/练习完结场景的中文参考；双视角可直接映射为“学生结算页 + 教师复盘页”。数据里包含 tier、0–3 星、鼓励语、吉祥物语、连续天数、个人最佳标记，可作为 ResultCard 的字段蓝本。
- **Poodll MiniLesson Finish Screen**（https://poodll.freshdesk.com/support/solutions/articles/19000182472）：Moodle 插件 MiniLesson 的可配置完成页：分数百分比 + 五星 + 逐题明细 + Try Again，支持 Full / Simple / Custom 三档。
  - 机制：五星阈值：0 无星；1–18=1 星；19–38=2 星；39–58=3 星；59–78=4 星；79+=5 星；黄星 + 灰星固定凑 5 颗。
  - 机制：Full 模式展示分数、五星、「See All Results」展开逐题得分/正确答案、返回课程与 Try Again（需剩余次数且二次确认）。
  - 机制：Custom 模式用 Mustache 模板替换整屏，可嵌入 HTML、Bootstrap 类与 Font Awesome 星形图标。
  - 备注：五星阈值很宽松（约每 20% 一档），适合低风险日常练习；课堂测评可收紧。Custom 模板不支持 JS、也无法按分档给不同文案，表达力有限——说明结算页参数应做成配置而非硬编码。
- **Microsoft Learn × The Octalysis Group 企业学习游戏化**（https://octalysisgroup.com/case-studies/microsoft-learn/）：对 Microsoft Azure 约 500 万份文档的学习路径做游戏化重构：XP 经济、徽章、成就、进度里程碑、每个知识检查后的可视化 win-state、社交学习团队。
  - 机制：XP 绑定「技能与知识掌握」和里程碑，而不是活动量；平衡奖励总量与成就难度。
  - 机制：每个 knowledge check 后给可视化 win-state；成就按不同水平的学习者可达成设计。
  - 机制：跨平台汇总 XP/成就，与同伴对比进度；团队与社区承担归属需要（Core Drive 5）。
  - 备注：报告称 90%+ 学习者持续推进，但未给出样本量、留存口径与方法论，仅作定性参考。可借鉴的是“XP 绑定掌握度与里程碑”，不要绑定点击次数。
- **华语识字平台 LMS 扩展系统设计文档**（https://github.com/Youngger9765/chinese-literacy-platform/blob/9d4539b27f6149496ba501762a97f9edd9fe9345/docs/LMS_EXTENDED_SYSTEMS.md）：一份完整的中文 K-12 游戏化系统数据结构设计：XP/金币/星星、徽章、等级、日/周/长期任务、宝箱与道具、排行榜隐私规则。
  - 机制：徽章四类（进度/能力/挑战/特殊）+ 四档稀有度（common/rare/epic/legendary）+ 未解锁进度 0–100。
  - 机制：等级 1–100：LV1→2 需 100 XP、LV2→3 需 150 XP，每 10 级解锁头像框/称号；任务分 daily/weekly/achievement 且带 progress 0–100 与奖励 JSON。
  - 机制：宝箱分 bronze/silver/gold/diamond 四档；道具含加速卡（双倍 XP）、提示卡、复活卡（一次重试）。
  - 机制：排行榜：班级 Top 10、校级 Top 50、好友、周榜；匿名昵称、仅 Top N + 本人名次、教师可关闭。
  - 备注：可直接作为帧演工坊“课程级奖励数据模型”的参考，但要裁剪：离线课件不需要货币和商品，保留星星/徽章/进度/收集卡即可。隐私设计（Top-N + 匿名 + 可关闭）值得照搬。
- **EduPlay 游戏化学习平台**（https://github.com/Muskankhan95/EduPlay）：开源学习平台：XP 与等级、全屏升级庆祝、连胜火焰与护盾、25 枚徽章、每周钻石联赛、技能树、45 秒 Blitz 竞技场。
  - 机制：升级：全屏模态 + 粒子彩纸 + Web Audio 合成号角（零资源、无音频文件）。
  - 机制：25 枚徽章分 Streaks/Learning/Mastery/Special 四类，锁定徽章显示解锁进度。
  - 机制：连胜火焰 + 连胜保护盾；Blitz Arena 45 秒快答带 combo 倍率；每周联赛前三领奖台与升降级。
  - 备注：零资源 Web Audio 合成音效与“锁定也显示进度”非常适合离线 HTML 导出；联赛/电竞化元素在课堂投影场景可能过度，建议只保留个人最佳与课内成就。
- **芯程 CorePath（华为云开发者作品）**（https://gallery.developer.huaweicloud.com/gallery/00646d82c4c00000）：STM32 桌面端学习激励平台：按专注系数折算「有效分钟」，叠加难度/首学/连胜加成产出 XP 与芯币，配套 30 枚成就、14 个称号、44 件商品、补签卡与连胜冻结卡。
  - 机制：有效学习分钟 = 专注系数折算的分钟数；难度、首次学习、连胜作为加成系数乘入 XP/芯币。
  - 机制：补签卡恢复断签、连胜冻结卡防止清零；称号可佩戴（14 个）。
  - 机制：30 枚成就 + 44 件芯币商品构成长期收集与兑换目标。
  - 备注：值得借鉴：用“有效投入/掌握”而不是“对错次数”计价，避免只刷快题；补签/冻结直接缓解断签焦虑。数据来自作品展示页，未公开实验效果。

#### 可执行参数与节奏经验

- **反馈强度三档（trauma / hit-stop / 粒子）**：小事件：trauma 0.10–0.20、无 hit-stop、0–4 粒子 + tick 音；中事件：0.30–0.50、0.04–0.06s、6–12 粒子 + 闪光；大事件：0.70–1.00、0.10–0.15s、20–40 粒子 + 闪光/推镜/数字。震动幅度 = trauma²，衰减约 1.2/s，抖动用正弦噪声而非逐帧随机；普通作答只用小档，章节完成用中档，整课通关才用大档。（来源：https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md）
- **单次作答反馈时序（可直接照抄）**：输入后 ≤100ms 至少出现 pop + 颜色闪 + 1 个音效；按下缩放 0.9 / 80ms，松手 0.3s Back 缓动，悬停 1.06；面板 0.82→1 Back Out 0.26s；答对 300ms 弹簧 0→1.2→1；答错 400ms 水平抖动 ±6pt；重要反馈最短 0.12–0.15s，不要 0.1s 以内一闪而过。（来源：https://github.com/lintendo/Axhub-Make/blob/45b7c6e6c197f242f3595806966ddec377cfdfbe/client/src/themes/duolingo-mobile/DESIGN.md , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md , https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md）
- **得分数字与浮字**：得分必须 count-up 滚动（约 0.4–0.8s，ease-out），不要直接跳变；浮字 0.18s 上浮 30px（Quad Out）→ 0.45s 飞向计分器（Quad In）→ 计分器 Back Out 到 1.15/0.25s；0.55s 内同类收益合并；同屏浮字 ≤12；重复音效音高 ±3–6% 扰动；大数字用等宽数字避免抖动。（来源：https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md）
- **连击（Combo）递进与封顶**：连击音高 = 1 + combo×0.1（封顶约 5×）；颜色按 teal→yellow→orange→red→magenta 递进；粒子数随连击增加但封顶；答错立即重置；连击窗口建议 0.6–0.8s 内继续作答或“连续无错”判定；连击只影响表现与结算加成，不改变题目难度。（来源：https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md , https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md）
- **星级 / 评级阈值**：三档星级（推荐用于单节）：完成=1 星；正确率 ≥60% 或完成全部关键互动=2 星；正确率 ≥90% 且无提示/限时内完成=3 星。评级制（用于整课）：D 0–44、C 45–64、B 65–79、A 80–89、S 90–100，高档位收窄；判定必须与屏幕显示的舍入值一致；简单平均会让短板被掩护，建议加权。五星制可参考 1–18 / 19–38 / 39–58 / 59–78 / 79+。（来源：https://github.com/555cxh/jojomath_case , https://phaser.io/tutorials/game-mechanics/rank-grade , https://poodll.freshdesk.com/support/solutions/articles/19000182472）
- **结算页动画时间线（2.5–3.5 秒揭示完，可跳过）**：0.0s 背景/遮罩 300ms 渐变；0.3s 标题 + 评级印章（1.45→1、280ms Back.easeOut）；0.5s 起每 300ms 弹一颗星（最多 3 颗）；0.8–1.2s 分数 count-up；1.3s 吉祥物/角色入场；1.7s 鼓励/成长文案；2.2s 主次按钮升起；指标条用 350–500ms 错峰 0→100。自动过场 ≤2s 且可跳过；仅 A/S 出粒子，S 可加 80ms 微震屏；转场/面板打开前门控庆祝。（来源：https://github.com/555cxh/jojomath_case , https://phaser.io/tutorials/game-mechanics/rank-grade , https://github.com/lintendo/Axhub-Make/blob/45b7c6e6c197f242f3595806966ddec377cfdfbe/client/src/themes/duolingo-mobile/DESIGN.md）
- **结算页信息结构**：一屏包含：①大号星级/评级（星 ≥64–100px，金色实心 vs 灰色描边）；②总分 + 本次 vs 个人最佳 + 正确率/用时；③新解锁徽章（进度 0–100 或“还差 X”）；④唯一主 CTA，文案写清下一关名称（如「下一关：光合作用的暗反应」）；⑤次级入口：重玩、错题回看；⑥可选折叠的教师/家长数据面板。错误文案避免负向评价（用“再试一次”而非“失败”）。（来源：https://github.com/555cxh/jojomath_case , https://phaser.io/tutorials/game-mechanics/rank-grade）
- **进度条与目标梯度**：起点预填 15–20%；分段进度（导入→探究→练习→挑战→总结 5 段）优于连续细条；前期视觉跳跃大（33%→60%→80%→95%→100%），绝不允许倒退（失败时保持或转中性色）；终点要有名字（「第 3 步 / 共 5 步」）；50%/75%/100% 给 tick 小动画；进度条放在任务后/页面底部而非顶部；任务 >5 分钟时不要预先显示预计总时长；只在差 ≤2 步时提示「还差 X 解锁 Y」。（来源：https://irrationallabs.com/blog/knowledge-cuts-both-ways-when-progress-bars-backfire/ , https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md）
- **连胜 / 每日学习节奏**：以「连续学习天数」呈现，7 天为第一个里程碑（徽章/称号）；每天 1 个小任务即可续签；默认给 1–2 次冻结/补签机会；断签后提供 1 次“补做 2–3 个互动即可恢复”的修复任务；不要用红色倒计时/凌晨清零制造焦虑；离线版把日期记在 localStorage。（来源：https://blog.duolingo.com/improving-the-streak/ , https://www.uisdc.com/duolinguo , https://gallery.developer.huaweicloud.com/gallery/00646d82c4c00000）
- **庆祝配比与频率**：High-Five（1–2s）：每个正确/错误反馈与每个小成就；中庆祝（2–3s）：每 1 个小节或 3–5 题连续正确；Crowning（5–10s+）：每章/整课仅 1 次，单次课堂 ≤2 次。经验法则：“每节课的 Crowning 不超过 1 次”，否则降级为 High-Five；用安静段落衬托高潮。（来源：https://yukaichou.com/gamification-analysis/high-fives-and-crowning-two-game-design-techniques-for-your-win-states/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md）
- **宝箱 / 收集 / 揭晓仪式**：序列：0.3s 蓄力（发光/音高上行）→ 1–4 阶稀有度光效（每阶 0.2–0.4s）→ 逐件飞出、最稀有最后 → 每件奖励停留 ≥1.5–2.5s 供阅读 → 总计 3–8s，全程可点击跳过；同时提供 reduce-motion（直接交叉淡入）与减弱闪烁。教育场景宝箱内容应为确定/可预期（知识卡、图鉴碎片、徽章），不做概率抽奖；收集册未解锁显示剪影 + 进度。（来源：https://eprints.whiterose.ac.uk/id/eprint/229069/1/manuscript_Designing_for_Curiosity.pdf , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md , https://dl.acm.org/doi/10.1145/3831295）
- **徽章与解锁展示**：每课 6–12 枚徽章，四类（进度/掌握/挑战/特别），稀有度 common/rare/epic/legendary；未解锁显示进度 0–100 与「还差 X」；默认仅学习者自己可见（研究显示私密徽章评价不低于公开）；解锁时 1.5–2.5s 卡片翻入 + 边框辉光（不要整卡闪烁）+ 短音效；避免每个动作都发徽章。（来源：https://github.com/Youngger9765/chinese-literacy-platform/blob/9d4539b27f6149496ba501762a97f9edd9fe9345/docs/LMS_EXTENDED_SYSTEMS.md , https://dlnext.acm.org/doi/10.1016/j.compedu.2017.11.006 , https://www.virtualbadge.io/blog-articles/gamification-with-digital-badges-how-to-boost-learner-engagement-step-by-step）
- **排行榜 / 对比**：默认只显示“个人最佳 + 班级平均 / 上次成绩”；若必须排名：只展示 Top 5–10 + 自身名次，或相对榜（相邻 ±2 名），匿名昵称，教师可关闭；不要把全量实名榜投到教室大屏。（来源：https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://link-hkg.springer.com/article/10.1007/s12528-026-09500-9 , https://github.com/Youngger9765/chinese-literacy-platform/blob/9d4539b27f6149496ba501762a97f9edd9fe9345/docs/LMS_EXTENDED_SYSTEMS.md）
- **可访问性与去噪**：全链路提供：减弱动效（取消缩放/抖动/位移，改交叉淡入）、减弱闪烁、抖动强度 0–100%、独立音量与静音；星组用 role="img" aria-label="3 颗星中获得 2 颗"；同一事件只允许一个代码层触发（避免重复音效/粒子），快速连点前先 killTweensOf；效果池化并设上限。（来源：https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md , https://phaser.io/tutorials/game-mechanics/rank-grade）

#### 常见设计陷阱

- **把 Crowning 用在普通题上（过度庆祝导致习惯化）**：Chou 明确说“每周一次的 Crowning 就变成 High-Five”。若每答对一题都全屏撒花，玩家很快不再注意。按三档强度分配，并限定每节课的 Crowning 只有 1 次。
- **结算页只报分数（收据式结算）**：缺少下一关入口、个人最佳对比、成长信息和错题回看，用户看完数字就离开。结算页必须是“胜利时刻”：评级 + 成长对比 + 唯一主 CTA（写清下一关名）+ 次按钮。
- **进度条从 0% 开始、前期拖沓、倒退或提前报总时长**：Irrational Labs 的 32 个实验元分析显示这些都会显著降低完成率（顶部百分比条甚至增加退出）；进度应前快后慢、永不倒退、带终点名称、放在任务后/页面底部。
- **公开实名排行榜伤害低排名者**：研究显示低排名学生会被打击、感到能力不足；放疗教育研究中 76.8% 喜欢排行榜但不少人感到压力或尴尬，且排行榜会降低部分女生/内向学生的参与。改用个人最佳、班级平均、相对榜（邻近名次）、Top-N、匿名与教师可关闭。
- **把可预期奖励/分数名次绑死，触发过度理由效应**：Deci 等元分析显示参与/完成/表现依赖的奖励会削弱内在动机；Kyewski & Krämer 的徽章实验没有显著收益，且私密可见反而评价更高。应多用过程性/成长性反馈（策略、进步、掌握），给难度与展示以自主选择，少发“实体化”奖品。
- **可变奖励走成赌博式设计**：不透明概率、近失、FOMO 倒计时、伪稀缺是暗黑模式研究的重点；“庆祝式反馈”也可能被用来把消费包装成奖励，青少年尤其敏感。教育课件应避免随机抽卡，宝箱内容确定性可预期，若确有随机必须明示概率且不可付费购买。
- **反馈层堆叠冲突：同一事件多处触发、连点叠加 tween、庆祝卡住流程**：要指定唯一的代码层触发放行（否则音效/粒子双倍）；快速连点前先 killTweensOf；转场、面板打开、过场期间门控庆祝；所有大动画可跳过；未完成的 tween 必须回到静止值。无 reduce-motion 选项会让部分用户不适。
- **忽略离线导出后的状态退化**：导出 HTML 无法使用账号级连胜、联赛、云端排行榜与证书校验。需要 localStorage 版本化 schema、重置进度、导出报告；存储不可用时要降级到内存态并友好提示，不能阻断学习流程。
- **只做视觉不做声音，或依赖触觉**：教室大屏/PC 没有触觉通道；Web Audio 需要首次用户手势后才能解锁。应提供合成音效（零资源、离线可用）、独立音量与静音，并把音效作为可选增强而非唯一反馈。
- **错误反馈使用羞辱/负向表达或扣分罚款**：儿童结算案例强调负面表述最小化。错题不扣分，用“再试一次/再挑战”，将错题清单变成回看入口；答对后补星补进度，把错误变成成长反馈。

#### 对帧演工坊的落地建议

- [high]（播放运行时）在运行时新增「奖励总线 Reward Bus」：监听 quizChoice / fillBlank / matching / sortable / slider / stepper / hotspot 的正确与完成事件，统一维护 points、combo、maxCombo、correctCount、elapsedMs、stars、badges，并通过现有 hooks（setVariable / getVariables）与 branch 动作向模板暴露；同时广播 reward:gain、combo:change、level:complete 事件。接入点建议放在 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 及各 view 层，避免每个节点各算一套分。
- [high]（播放运行时）新增统一「反馈特效层 FeedbackFX」：按三档强度表（小/中/大）为每个判定事件统一发放缩放 pop、颜色闪、粒子、音效与 count-up 浮字；实现 0.55s 同类收益合并、同屏 ≤12 浮字池、连击音高 1+combo×0.1 与配色递进、0.3s 蓄力后揭晓；全局读取 prefers-reduced-motion 与课程内「减弱动效 / 静音」开关，并提供唯一触发入口防止重复播放。
- [high]（模板）为 11 套教学模板统一补一个「关卡结算页」：光合作用给 4 个概念掌握 + 3 星；勾股定理给 3 星 + 用时；火场逃生按用时/失误给 S/A/B/C；Python 入门给 XP + 等级；分数入门按 3 题正确数给星。页面包含星级/评级、总分 count-up、个人最佳、徽章、错题回看，以及唯一主 CTA「下一关：xxx」。优先用现有页面与 48 个动画预设搭建，不改引擎语义，从 src/templates 里的模板逐一补全。
- [high]（编辑器）编辑器左侧组件库新增「游戏化」分组：ScoreHud（顶栏 XP/星/连胜胶囊）、ComboMeter（连击计数与火焰）、StarRating（可配 3/5 星阈值）、BadgeWall/BadgeCard（含锁定进度 0–100）、ProgressPath（学习路径地图）、RewardChest（确定性内容揭晓动画）、ResultCard（结算页主体）。每个组件带属性面板：阈值、每节点分值、连击窗口（默认 700ms）、徽章条件，并复用现有动画预设作为入场/庆祝。
- [medium]（编辑器）项目设置新增「奖励规则」页：按节点类型批量设置分值（quiz/fillBlank/matching/sortable 默认 +10，hotspot +5，slider +8；答错不扣分只重置 combo），配置星级/评级阈值、连击窗口、徽章列表（名称/图标/条件/稀有度），提供「轻松/标准/挑战」三套预设一键套用，并在编辑器内提供“跳到结算页预览”的试玩入口。
- [high]（导出）导出 HTML 时内嵌离线进度存储：以项目 id + schema 版本为 key 写入 localStorage，保存每页最佳星数、最高分、最高连击、已解锁徽章、学习日历（日期数组）与证书编号；提供「重置进度」「导出学习报告（JSON/PNG）」；读取失败时降级到内存态且不打断流程。相关代码在 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/exportHtml.ts 与 src/runtime/export-entry.ts。
- [medium]（导出）离线证书与分享卡：全部关卡完成后用 Canvas 生成证书（可选姓名/学号、日期、星级、掌握能力清单、唯一编号），支持「打印/另存 PDF」「复制成绩文案」；编号用随机不可猜测串，默认不公开、不上传服务器，全部本机生成；证书模板内置 2–3 套风格并适配 16:9 投影与 A4 打印。
- [high]（声音）用 Web Audio API 做零资源音效库（离线 HTML 无外部音频文件）：正确 = 随 combo 提半音的二音上行、错误 = 低频短音、里程碑 = 三音和弦、Crowning = 短号角；首次用户手势后解锁 AudioContext；设置面板提供 主音量/音效/静音，并与 prefers-reduced-motion 联动；连续音效做 ±3–6% 音高扰动与并发上限。
- [medium]（播放运行时）新增「学习路径地图」可选页：用现有 progress 节点 + 动画预设拼出蜿蜒路径（5 状态：锁定/可玩/进行中/完成/满星），当前节点加脉冲环与「从这里继续」箭头，每节点标注可得 XP/星，一屏 8–12 个节点；用页面变量记录进度，不做直线列表，不需要新的数据模型。
- [medium]（模板）做「收集册 / 知识图鉴」模板组件：每课 6–9 张知识卡或元素卡，完成对应互动解锁一张，未解锁显示剪影与「还差 X」；集齐触发一次 5–8 秒 Crowning；宝箱内容固定可预期（不做随机抽卡），揭晓序列可跳过并尊重减弱动效，避免宝箱过密造成疲劳。
- [medium]（UX/课堂）课堂投影模式（teaching mode）：进入后 HUD 放大 1.25–1.5×、结算页星 ≥64px、标题 ≥28–36px、强对比；默认隐藏个人排名与姓名，只显示本次成绩与班级平均；教师可一键「揭示答案/结果」避免提前泄露；大庆祝动画可一键跳过；退出后恢复学生自主探索视图。
- [high]（UX/课堂）把现有进度条改造为「里程碑进度」：起手 15–20%，按 3–5 个阶段分段（导入→探究→练习→挑战→总结），前段视觉跳跃大、临近结束放慢，永不倒退（失败时保持并转中性色），终点写「第 X 步 / 共 N 步」或下一关名称，50/75/100% 给 tick + 微庆祝；不要在任务开头显示预计总时长；已有 progress 节点可直接扩展样式与行为。
- [medium]（播放运行时）错题「再来一次」闭环：结算页列出错题与对应页面，点击回跳；答对后补回星数/进度且不扣分；配合 8 秒内的“卡住提示”（答错一次给第一条提示，再错给第二条），降低挫败并把错误反馈变成成长反馈。
- [medium]（UX/课堂）可访问性与合规开关：一键「减弱动效」（取消缩放/抖动/位移，改淡入淡出）、减弱闪烁、抖动强度与音量档位；星组用 role="img" + aria-label 表达「3 颗星中获得 2 颗」；不制造 FOMO（无倒计时稀缺、无随机概率、无强制排名）；排行榜只做可选相对榜/个人最佳；所有庆祝可跳过。

#### 来源

- [Yu-kai Chou: High-Five vs Crowning – Two Game Design Techniques for Your Win States](https://yukaichou.com/gamification-analysis/high-fives-and-crowning-two-game-design-techniques-for-your-win-states/)
- [Duolingo Blog: Improving the streak — Forming habits one lesson at a time](https://blog.duolingo.com/improving-the-streak/)
- [Duolingo Mobile Design System (DESIGN.md, Axhub-Make)](https://github.com/lintendo/Axhub-Make/blob/45b7c6e6c197f242f3595806966ddec377cfdfbe/client/src/themes/duolingo-mobile/DESIGN.md)
- [优设网：万字深度拆解多邻国产品设计](https://www.uisdc.com/duolinguo)
- [Phaser 4 Tutorials: End-of-Stage Rank & Grade Systems](https://phaser.io/tutorials/game-mechanics/rank-grade)
- [Irrational Labs: Knowledge Cuts Both Ways – When Progress Bars Backfire](https://irrationallabs.com/blog/knowledge-cuts-both-ways-when-progress-bars-backfire/)
- [Goal-Gradient Effect – UX Laws reference (aiocean/claude-plugins)](https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md)
- [MathBuddy 儿童数学练习结算/奖励闭环案例 (jojomath_case)](https://github.com/555cxh/jojomath_case)
- [Poodll MiniLesson: Finish Screen](https://poodll.freshdesk.com/support/solutions/articles/19000182472)
- [The Octalysis Group: Microsoft Learn case study](https://octalysisgroup.com/case-studies/microsoft-learn/)
- [华语识字平台 LMS 扩展系统设计 (LMS_EXTENDED_SYSTEMS.md)](https://github.com/Youngger9765/chinese-literacy-platform/blob/9d4539b27f6149496ba501762a97f9edd9fe9345/docs/LMS_EXTENDED_SYSTEMS.md)
- [EduPlay – Gamified Learning Platform (README)](https://github.com/Muskankhan95/EduPlay)
- [芯程 CorePath – 华为云开发者作品展示](https://gallery.developer.huaweicloud.com/gallery/00646d82c4c00000)
- [Game Feel and Juice (LihFolk Vault V2)](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/07%20Lighting%20VFX%20and%20Audio/Game%20Feel%20and%20Juice.md)
- [Onboarding and FTUE – Tutorials That Keep Players (LihFolk Vault V2)](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/05%20UI%20and%20UX/Onboarding%20and%20FTUE%20-%20Tutorials%20That%20Keep%20Players.md)
- [Game feel (juice) skill reference (agentic-awesome-skills)](https://github.com/sickn33/agentic-awesome-skills/blob/3071c6610129602fa661b5a790657e268e6e0e54/plugins/agentic-awesome-skills/skills/game-feel/SKILL.md)
- [Deci, Koestner & Ryan (1999): A meta-analytic review of extrinsic rewards on intrinsic motivation (PubMed 10589297)](https://pubmed.ncbi.nlm.nih.gov/10589297/)
- [Kyewski & Krämer (2018): To gamify or not to gamify? Badges field study](https://dlnext.acm.org/doi/10.1016/j.compedu.2017.11.006)
- [Zhang et al.: Causal mechanisms of psychological needs for online gamified learning (Interactive Learning Environments)](https://www.tandfonline.com/doi/abs/10.1080/10494820.2024.2412088)
- [Li et al.: The use of leaderboards in education – a systematic review (JCAL)](https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077)
- [Gamification design strategies to support basic psychological needs: scoping review (Journal of Computing in Higher Education)](https://link-hkg.springer.com/article/10.1007/s12528-026-09500-9)
- [Gamification is not Working: Why? (SAGE, Simulation & Gaming)](https://sage.cnpereading.com/doi/10.1177/15554120241228125)
- [When Fun Becomes Exploitation: Player Perceptions of Deceptive Design Patterns in Games (PACM HCI)](https://dl.acm.org/doi/10.1145/3831295)
- [Gaming's hidden gamble: are we betting more than we realise? (Cambridge Core)](https://www.cambridge.org/core/journals/irish-journal-of-psychological-medicine/article/gamings-hidden-gamble-are-we-betting-more-than-we-realise/50BF93F6CDB8DA64128A31A6C1AE24DA)
- [Designing for Curiosity (University of York / White Rose eprints)](https://eprints.whiterose.ac.uk/id/eprint/229069/1/manuscript_Designing_for_Curiosity.pdf)
- [Designing Hybrid Unboxing with Labubu: Configurable Suspense in Digital-Physical Reveals](https://dlnext.acm.org/doi/pdf/10.1145/3772363.3798946)
- [VirtualBadge: Gamification with Digital Badges – How to Boost Learner Engagement Step by Step](https://www.virtualbadge.io/blog-articles/gamification-with-digital-badges-how-to-boost-learner-engagement-step-by-step)
- [PracticeHub Issue #810: 为技能路线增加「学习成就 + 结业证书」](https://atomgit.com/Lingxi-HandsOn/PracticeHub/issues/810)
- [Supersonic 黄金 FTUE 设计法则（游戏日报）](http://news.yxrb.net/2025/0619/5643.html)
- [Trophies, achievements, and badges: Explaining differences in gamification motivation using SDT and hexad player-type](https://www.sciencedirect.com/science/article/pii/S2451958826000564)
- [Choosing Juice: A Study of Rewards and Feedback (Theseus thesis)](https://www.theseus.fi/bitstream/handle/10024/92268/Koskela_Tero.pdf)
- [Duolingo's Osman Mansur on the power of relentless optimisation (PocketGamer.biz)](https://www.pocketgamer.biz/speaker-spotlight-duolingos-osman-mansur/)

### 3. 游戏化学习平台与机制

**核心结论**：本维度围绕“游戏化学习平台与机制”完成 16 组关键词检索，并抓取核实 Duolingo 官方博客、Lenny's Newsletter 增长复盘、ClassDojo 批判研究、游戏手感指南、85% 最优学习率论文、Game Developer 动态难度分析、Octalysis 的 Microsoft Learn 案例等来源；Khan Academy 帮助页、部分 ClassDojo/T&F 页面、Minecraft 白皮书与白康微信文章因 403、验证码或超时未能直接抓取，相关数字来自可检索摘要并在条目中标注。

核心结论：课件“像 PPT”不是缺特效，而是缺“目标→挑战→即时多通道反馈→成长/结算→下一挑战”的闭环。游戏感的关键是 100ms 内起效的分层短反馈、常驻环境动画与节奏起伏；难度应维持在约 80–85% 成功率；用连击/连胜与掌握度提供长期牵引，同时用补签、重试、无降级、信息性反馈与可退出机制避免过度游戏化。对帧演工坊的映射：21 类互动节点是现成事件源，48 个动画预设需按语义与反馈档位重新编排，20 套模板要从“页面集合”升级为“关卡路径 + 连续场景动画 + 结算”，导出 HTML 需完整携带运行时状态、程序化音效与无障碍降级。

#### 关键发现

- **连胜的有效性来自「习惯 + 损失厌恶 + 可修复容错」，而不是简单的每日签到**：多邻国官方数据：达到 7 天连胜的学习者完成课程的概率为 3.6 倍；给新手加入连胜延长动画使 D7 留存 +1.7%；可同时装备 2 个连胜冻结使每日活跃学习者 +0.38%；7 天连胜押注实验的 D7 留存 +14%（D1/D14 也显著提升）；周末护符使一周后回访 +4%、断连概率 -5%。增长复盘还发现 10 天连胜与流失率大幅下降相关（存在选择偏差）。设计要点：小连胜（2→3 天相对增幅 +50%）靠成就感，长连胜靠损失厌恶；必须提供冻结/补签/护符等安全网，避免断签后的“破罐破摔”；课堂场景不能要求学生每天登录，应改造成“课时内连对 combo + 每周 3 次学习连续 + 每周 1 次补签”，连胜只影响外观/称号，不扣分、不锁关。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/ , https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/）
- **排行榜/联赛能显著拉高学习时长，但前提是同水平匹配、低门槛、可退出；公开积分榜在课堂里容易变成羞辱工具**：Duolingo 联赛改为按“上周参与度相似”匹配、每周晋级/降级、自动加入、不要求额外任务，仅靠日常学习即可晋级；结果总学习时长 +17%，“高投入学习者”（每天 ≥1 小时、每周 5 天）人数变为 3 倍。第三方整理其联赛共 10 层、每组最多 30 人、周结算，青铜前 20 晋级、白银前 15、黄金前 10、蓝宝石至珍珠前 7、黑曜石前 5、钻石无晋级（官方未公开固定升降级线，来源间存在冲突）。反面：ClassDojo 的公开积分与投影展示被批判研究视为把复杂行为简化为二元类别、过度依赖外在动机、带有监控与标签化风险；有教师报告学生出现“我会得到 Dojo 分吗？”的奖励依赖。建议：默认关闭个人公开排名；课堂采用 4–6 个匿名小组的团队进度榜，只显示前三与自己的位置，不设降级/负分/末位展示，或只与自己的历史最佳比较。（来源：https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://www.wikihow.com/Duolingo-Leagues-in-Order , https://mail.aare.edu.au/publications/aare-conference-papers/show/15304/are-there-better-ways-for-classroom-management-and-communication-a-critical-analysis-of-classdojo , https://www.tandfonline.com/doi/full/10.1080/01425692.2024.2407874）
- **掌握度（Mastery）与可降级的挑战机制，比“翻页/点过”更接近游戏化学习**：Khan Academy 帮助中心资料：每个技能 100 掌握分——Familiar 50（练习约 70–85%）、Proficient 80（练习/测验首次全对，首次全对可跳级）、Mastered 100（单元测验/课程挑战/掌握挑战全对）。Mastery Challenge 为 6 题覆盖 3 个技能（每技能 2 题），约 12 小时冷却；答错或跳过可能降级；只有挑战会让掌握度衰减，不随时间衰减。能量分奖励努力，看视频、做练习、编程挑战都给分，部分正确甚至失败也给少量；没有排行榜，徽章分 Meteorite/Moon/Earth/Sun/Black Hole 多档。启示：把“翻页=完成”改成“知识点/节点掌握状态”，用“见过 0→熟练 50→掌握 80/100”三档展示；错题在 1 关后与下次课重现；允许低风险降级和重试，不因一次答错锁死进度。（来源：https://khanacademy.zendesk.com/hc/en-us/articles/202487710-What-are-energy-points- , https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-course-and-unit-mastery- , https://support.khanacademy.org/hc/tr/articles/360007253831-What-is-self-paced-Mastery , https://support.khanacademy.org/hc/en-us/community/posts/4406784321805-How-do-I-master-unique-skills）
- **游戏感来自 100ms 内的多通道小反馈与严格的时长预算，而不是长时间大特效**：游戏手感指南指出：一次满足的命中通常是 5–8 个短促、夸张的响应在约 100ms 内同时发生（音效、粒子、顿帧、闪白、击退、震动、数字弹出）。小反馈：trauma 0.10–0.20、无顿帧、0–4 粒子、tick 音效；中反馈：0.30–0.50、顿帧 0.04–0.06s、6–12 粒子、闪白；大反馈：0.70–1.00、顿帧 0.10–0.15s、20–40 粒子、闪白/缩放/数字弹出。顿帧保持 <0.15s；震动按 trauma² 衰减（decay 1.2/s，max_offset 12×8、max_roll 0.06）；弹出过冲 scale 1.25/0.8、回弹 0.18s；重复音效音高随机 ±5–15%；闪白 ≤3 次/秒（WCAG 2.3.1）；必须提供震动 0–100%、减少闪烁、减少镜头运动，关闭全部效果时结果仍须可读。对帧演工坊：48 个动画预设应按语义/档位打标，由统一的 FeedbackDirector 按事件分发，并在切页、停止、页面隐藏时复位。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **最有效的挑战难度约在 80–85% 成功率；课堂里可落成“10 题 8 对通关 + 提示/重抽”**：Wilson 等 2019 年的 85% 规则：在高斯噪声二分类梯度下降任务中，最优错误率约 15.87%（约 85% 正确率），且阶梯法通常设定在 80–85%；接近 100% 正确会导致低学习率/无聊，过低正确率导致焦虑；作者强调结论针对简单二分类任务，不应机械推广为“所有学习都该 85 分”。Duolingo 将难度调到约 80% 正确率；白康“闯关游戏+AI伴学”每关 10 题、答对 8 题（80 分）通关，9 易 + 1 中，可选难度与行业情境，每关 1 次 AI 提示 + 1 次重抽，两层解锁；在两年 166 个知识点、1392 个资源上，无分数激励下参与率 43.0%/45.3%（基线 34.7%），参与学生 100% 通关，很多人重复挑战。建议：默认通关线 8/10、目标正确率带 80–85%；按最近 6 题滚动正确率微调下一题难度；连错 2 题自动给脚手架提示，不扣心、不锁关。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/ , https://www.tmtpost.com/7527033.html , http://mp.weixin.qq.com/s?__biz=Mzk0MDE4MDkwNA==&mid=2247551087&idx=1&sn=a95b4266bf76c478905fda6db1b50f20 , http://mp.weixin.qq.com/s?__biz=MzI0NzA0NDUzNQ==&mid=2247607755&idx=3&sn=6bd64dd1b7d33711460df523bcd342e1）
- **过度游戏化会挤出内在动机：奖励要绑定质量、信息性反馈优先、按学习者目标个性化**：Hanus & Fox 2015 的 16 周课堂对照实验（排行榜 + 徽章 + 金币）发现，游戏化班级的内在动机、满意度、学习赋权感随时间下降，期末成绩更低，且由内在动机中介；作者提醒强制参与 + 重奖励可能适得其反。ISR 田野实验发现，游戏化的表现反馈对掌握目标学习者反而降低自我调节学习，对表现趋近型学习者有帮助，说明需要个性化。2025 年综述指出约 40% 的游戏化干预基于理论，很多未区分内在/外在动机；“ludic paradox”批评把学习变成控制性调节与“点数化”，学生优化奖励而非学习。建议：奖励只与掌握质量/进步挂钩；采用信息性反馈（指出错因与下一步）而非泛泛“太棒了”；不强制排行榜；提供自主选择与退出；每节课最多 1–2 枚徽章，不把出勤/点击本身当奖励。（来源：https://dl.acm.org/doi/10.1016/j.compedu.2014.08.019 , https://pubsonline.informs.org/doi/full/10.1287/isre.2022.1123 , https://www.nature.com/articles/s41599-025-04670-w.pdf , https://www.sciencedirect.com/science/article/pii/S0732118X26000760 , https://sage.cnpereading.com/doi/10.1177/15554120241228125）
- **参与度不等于学习：游戏外壳必须承载目标知识，否则学生刷的是游戏不是题**：Prodigy 把 RPG 探索、宠物收集、战斗与数学题绑定，教师反馈低龄学生投入快（10–15 分钟/次、每周 3 次），但批评指出它更像“把选择题贴到游戏模板上”：有家长观察到 10 分钟游玩里真正答题不到 30 秒，错题缺诊断反馈，会员广告干扰；OpenEd 还提到学生“gaming the game”（快速点击、挑简单题、沉迷收集宠物而非数学）。Minecraft Education 的研究则显示自主建造、胜任感、归属感、协作与清晰教学意图才带来深层投入（爱尔兰教师报告学生自发组织、成为“小专家”，常问“什么时候再玩 Minecraft”），但并非所有游戏内行为都带来深度学习，需教师脚手架与课程对齐。建议：每个游戏动作必须直接调用目标知识（拖拽对应概念、滑块调出正确参数、排序反映过程），错误后给错因与再试，不做与学习无关的收集/游荡循环。（来源：https://www.theatlantic.com/technology/2026/05/homework-video-games-ed-tech/687198/ , https://opened.co/tools/prodigy-math , https://www.prodigygame.com/main-en/blog/parents-guide-to-prodigy , https://www.weareteachers.com/teacher-picks-prodigy-math/ , https://education.minecraft.net/content/dam/education-edition/learning-experiences/research_folder/Minecraft%20Educational%20Benefits%20Whitepaper.pdf , https://www.tandfonline.com/doi/full/10.1080/03323315.2023.2185276）
- **多动画要串成“目标—挑战—反馈—结算”循环，节奏比数量更重要**：Duolingo 用学习路径 + XP + 每日目标 + 任务；Microsoft Learn 案例用 XP 经济、跨技能层级的徽章、里程碑知识检查、排行榜、社交学习与个人目标，声称 90% 以上学习者持续推进（厂商案例，无方法学披露）。Minecraft 的开放性说明“玩家自己定的目标”是持续投入来源。结合游戏手感与节奏：40 分钟课堂可切成 1–2 分钟开场钩子 + 4–5 个 5–6 分钟小循环（30 秒情境动画→2–3 分钟交互→1 分钟检查→30–60 秒庆祝）+ 3–5 分钟综合挑战 + 2 分钟复盘；每个循环至少 1 次中反馈、每 5–8 分钟 1 次大反馈/结算；屏幕不应出现超过 3 秒完全静止；Mario Kart 式“橡皮筋”可用于保持题目难度贴近学生水平与悬念，但只调题目选择/提示，不削减领先者奖励，规则要对师生可见。（来源：https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://octalysisgroup.com/case-studies/microsoft-learn/ , https://education.minecraft.net/content/dam/education-edition/learning-experiences/research_folder/Minecraft%20Educational%20Benefits%20Whitepaper.pdf , https://www.gamedeveloper.com/design/game-changers-dynamic-difficulty , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）

#### 代表案例

- **Duolingo（多邻国）**（https://blog.duolingo.com/how-duolingo-streak-builds-habit/）：语言学习游戏化标杆：以学习路径/技能树选关，叠加 XP、每日目标、任务、连胜、每周联赛与宝石/红心经济，把长期学习拆成 5–15 分钟的小节。
  - 机制：学习路径选关：每节 5–15 分钟，完成得 XP（单节约 10–15），进度可见；每日目标与限时挑战提供短周期目标。
  - 机制：连胜火焰：达到 7 天者完成课程概率 3.6 倍；新手连胜延长动画使 D7 留存 +1.7%；可装备 2 个连胜冻结（+0.38% 日活）；7 天押注实验 D7 留存 +14%；周末护符使一周后回访 +4%、断连率 -5%。
  - 机制：每周联赛：按上周参与度相似匹配、自动加入、不要求额外任务，设晋级/降级；使总学习时长 +17%、高投入学习者（每天 ≥1 小时、每周 5 天）3 倍；可在设置中退出。
  - 机制：即时正误反馈、音效、连击、宝石与红心（5 次错误后需做练习恢复一颗）、每日/好友任务与里程碑动画。
  - 机制：猫头鹰 IP、个性化推送与图标变化，把召回延伸到课堂外。
  - 备注：证据最强的是连胜与联赛的 A/B/准实验数据，来自 Duolingo 官方博客与增长复盘；红心/生命值与每日登录压力适合自学产品，不适合直接搬进 40 分钟课堂。最值得借鉴的是“连胜 + 冻结/护符/补签”的容错组合，以及“同水平匹配、低门槛、可退出”的联赛设计。
- **Khan Academy（可汗学院）**（https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-course-and-unit-mastery-）：掌握式（mastery）学习平台：用技能掌握分、掌握挑战、能量分与徽章驱动练习，相比多邻国弱化公开竞争。
  - 机制：每技能 100 掌握分：Familiar 50（练习 70–85%）、Proficient 80（练习/测验首次全对，首次全对可跳级）、Mastered 100（单元测验/课程挑战/掌握挑战全对）。
  - 机制：Mastery Challenge：约 6 题覆盖 3 个技能（每技能 2 题），约 12 小时冷却；答错/跳过可能降级；只有挑战会让掌握度衰减，不随时间衰减。
  - 机制：Energy points 奖励努力：看视频、做练习、编程挑战都给分，部分正确甚至失败也给少量，避免打击。
  - 机制：徽章 5 档（Meteorite→Moon→Earth→Sun→Black Hole）与 Challenge Patches；无排行榜/公开档案，弱化社会比较。
  - 机制：每周连胜：一周内至少让 1 个技能达到 Proficient。
  - 备注：帮助中心页面直接抓取返回 403，等级/积分/挑战规则来自可检索的帮助中心与学习计划摘要。它是“掌握度 + 低社交压力”的代表，适合帧演工坊的知识点掌握、错题重现与间隔复习设计；但缺少即时反馈的游戏手感，需要与 FeedbackDirector 结合。
- **ClassDojo**（https://mail.aare.edu.au/publications/aare-conference-papers/show/15304/are-there-better-ways-for-classroom-management-and-communication-a-critical-analysis-of-classdojo）：课堂行为管理与家校沟通工具：教师实时给分/扣分，班级大屏展示学生头像与积分，家长端同步；常被当作课堂游戏化积分系统的原型。
  - 机制：教师一键实时加分/扣分，配合音效/视觉提示与头像变化，学生立刻看到反馈。
  - 机制：积分、徽章、头像、班级展示与家长端报告；部分教师进一步演化出 Dojo 币等奖励经济。
  - 机制：以个体行为为单位连续记录，教师可随时调整；大屏投影使反馈公开可见。
  - 机制：批判视角：持续可见的分数与等级构成监控式反馈，学生容易把注意力放在得分而非学习。
  - 备注：短期行为管理与参与度有正面报告，但多项批判研究指出：把复杂行为简化为二元类别、过度依赖外在动机、监控化与标签化；有教师报告学生出现“我会得到 Dojo 分吗？”的奖励依赖。课堂投影应避免公开个人负分与末位排名，改为小组/匿名/私密反馈。
- **Prodigy Math**（https://opened.co/tools/prodigy-math）：面向 1–8 年级的 RPG 化数学练习：角色、世界、宠物、战斗与任务，用答对数学题驱动战斗与成长；厂商称内置诊断与前置知识追踪。
  - 机制：角色/宠物/世界探索与回合制战斗，答对题才能施法或攻击；任务、徽章、季节活动驱动短期目标。
  - 机制：自适应诊断：入学隐形测评，按最近发展区调题；厂商称会追溯前置知识缺口（如分数比较→乘法口诀→跳数）。
  - 机制：教师端诊断、分组与指派作业；有一年级教师以 10–15 分钟/次、每周 3 次的学习中心轮转使用，科技时间 25–30 分钟。
  - 机制：强视觉包装与收集系统，把练习变成长线探索。
  - 备注：对不愿做题的学生吸引力强（教师评价见赞助栏目 We Are Teachers），但批评集中在“游戏与学习脱节”：有家长观察到 10 分钟游玩里真正答题不到 30 秒，错题缺诊断反馈、会员广告干扰；OpenEd 提到刷简单题、快速点击、收集宠物等 gaming the game。厂商的德州 STAAR +12.39 分是相关性数据，非随机对照。
- **Minecraft Education**（https://education.minecraft.net/content/dam/education-edition/learning-experiences/research_folder/Minecraft%20Educational%20Benefits%20Whitepaper.pdf）：沙盒游戏进课堂：用方块建造、红石/Code Builder 编程与协作项目承载 STEM 和跨学科学习。
  - 机制：开放沙盒与自定目标：学生自主决定做什么、怎么做（自主性）。
  - 机制：抽象概念变成可操作、可看见的方块世界（几何、电路、代码），世界即时响应操作。
  - 机制：协作建造、同伴互教，学生成为“小专家”；教师提供课程、脚手架与展示平台。
  - 机制：没有固定失败状态，试错成本低；Block-based Code Builder / Python 支持编程创作。
  - 备注：自决理论（自主/胜任/归属）、心流/沉浸与社交临场感是主要解释；爱尔兰小学教师报告高动机、学生自发组织与“什么时候再玩 Minecraft”。但研究也指出教师准备与课时限制、并非所有建造都带来深度学习，需要明确教学意图与教师引导；白皮书为厂商资料，需与独立研究交叉看。
- **Microsoft Learn（Octalysis 案例）**（https://octalysisgroup.com/case-studies/microsoft-learn/）：企业技术学习平台，与 Octalysis Group 合作的游戏化改造案例：XP、徽章、排行榜、社交学习与进度追踪。
  - 机制：XP 经济：用经验值衡量技能掌握，平衡每项成就的难度。
  - 机制：多层级徽章/成就，里程碑任务与知识检查触发奖励。
  - 机制：排行榜与可视化 win-state，面向竞争型学习者。
  - 机制：团队、社区、导师关系与社交学习；个人目标、学习路径与跨平台进度追踪。
  - 机制：按玩家类型分析并定制激励，避免单一类型主导体验。
  - 备注：页面称超过 90% 学习者持续推进，但未披露样本、对照与统计方法，属厂商案例；可借鉴“XP 经济 + 分层徽章 + 个人目标”，但不要把排行榜设为默认。
- **白康《过程参数检测及仪表》——闯关游戏 + AI 伴学**（http://mp.weixin.qq.com/s?__biz=Mzk0MDE4MDkwNA==&mid=2247551087&idx=1&sn=a95b4266bf76c478905fda6db1b50f20）：高校工科课堂的游戏化闯关实践：把课程知识点拆成关卡，AI 提供即时反馈、错因归因和提示，2025 年获评教育部人工智能教育应用创新案例。
  - 机制：每关 10 道核心题、答对 8 题（80 分）通关；9 易 + 1 中，题目不重复。
  - 机制：每关 1 次 AI 提示 + 1 次重抽机会；学生可选难度和行业情境。
  - 机制：两层关卡解锁：通过第一层解锁第二层。
  - 机制：AI 即时逐题反馈：解释、错因归因、知识缺口诊断，形成“答→讲→练→固”闭环。
  - 机制：自愿参与、不计入期末成绩；相关案例在 30 秒无作答时自动触发 AI 提示。
  - 备注：两年积累 166 个知识点、1392 个资源；无分数激励下参与率 43.0%/45.3%（基线 34.7%），参与学生 100% 通关且很多人重复挑战。微信文章抓取时触发验证，数据来自检索摘要；其“低门槛 + 即时归因 + 可重试 + 不计分”非常适合帧演工坊的课堂模式。
- **Mario Kart 系列（动态难度/节奏参照）**（https://www.gamedeveloper.com/design/game-changers-dynamic-difficulty）：竞速游戏中的“橡皮筋”动态难度：通过调整 AI 速度与按名次分配道具，让比赛保持悬念与紧凑节奏；不是学习产品，仅作为 pacing 与难度调节参照。
  - 机制：实时压缩首尾距离：领先时 AI 追赶，落后时 AI 减速并更易拿到强力翻盘道具。
  - 机制：按名次滑动分配道具，末位更易拿到逆转道具。
  - 机制：节奏紧凑：对手始终在身边，持续有互动与事件。
  - 机制：风险：易被利用、惩罚高水平操作（如 Wii 蓝龟壳），玩家察觉后觉得不公平。
  - 备注：游戏开发者分析建议不要暴露评测机制、要控制响应速度；God Hand 的可见 4 档难度条（最高档 DIE!）说明透明难度也能兼顾节奏与公平。对帧演工坊的启示：动态难度只调“下一题的难度/提示”，不削减领先者已得奖励，规则对师生可见、可关闭；不要做“你领先就给你加难度”的逆向惩罚。

#### 可执行参数与节奏经验

- **每关题量与通关阈值**：默认每关 10 题、答对 8 题（80%）通关；目标滚动正确率带 80–85%。星级建议：完成=1★，≥80%=2★，10/10 或 9/10 且未用提示/换题=3★（可配置）。不设低于 60% 的“失败”，改为提示后重试。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/ , https://www.tmtpost.com/7527033.html , http://mp.weixin.qq.com/s?__biz=Mzk0MDE4MDkwNA==&mid=2247551087&idx=1&sn=a95b4266bf76c478905fda6db1b50f20）
- **单次时长与课堂节奏**：自学单次 5–15 分钟；40 分钟课堂建议切成 1–2 分钟开场钩子 + 4–5 个 5–6 分钟小循环（30 秒情境动画→2–3 分钟交互→1 分钟检查→30–60 秒庆祝）+ 3–5 分钟综合挑战 + 2 分钟复盘。每 2–3 分钟至少 1 次中反馈，每 5–8 分钟 1 次大反馈/结算；连续无交互不超过 90 秒。（来源：https://www.tmtpost.com/7527033.html , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **XP、等级与星级**：建议默认：每题答对 10 XP、错后重试成功 5 XP、通关 +50、全对 +20；连对 3/5/8 可选 +2/+4/+6（单关封顶 +10）。每 150 XP 升 1 级，40 分钟课堂约 500–900 XP；等级只解锁外观/称号，不锁内容。知识点掌握度另行计算（0/50/80/100），不要用 XP 代替掌握。（来源：https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-course-and-unit-mastery- , https://www.tmtpost.com/7527033.html , https://octalysisgroup.com/case-studies/microsoft-learn/）
- **连胜、连击与修复**：课时内 combo：2/3/5/8 连对触发递增音高与粒子，不扣分。跨课时用“周连胜”：每周学习 3 次记 1 次，里程碑 3/5/10 次；每周 1 次补签/冻结，断连不清零历史最高；课堂模式默认不启用每日登录连胜。里程碑可定为 3、7、10 次（对应 Duolingo 的 7 天/10 天关键点），连胜只影响外观/称号。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/ , https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth）
- **联赛与排行榜**：默认关闭个人公开排名。如开启：按最近 2 周活跃度相似分组，每组 ≤30 人；周结算；只展示前 3 名与“我的名次”，不展示末位、不设降级与负分、可退出；个人历史最佳始终可见。班级大屏优先用 4–6 个匿名小组的团队进度榜，只统计完成度与正确率，不比较答题速度。（来源：https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://www.wikihow.com/Duolingo-Leagues-in-Order , https://mail.aare.edu.au/publications/aare-conference-papers/show/15304/are-there-better-ways-for-classroom-management-and-communication-a-critical-analysis-of-classdojo）
- **掌握度与间隔复习**：每个知识点用三档展示：见过 0（作答一次）→熟练 50（单题正确或 70–85%）→掌握 80（同技能再次全对/混合题全对）→精通 100（综合挑战全对）。错题在 1 关后和下次课（或 24 小时后）各重现一次；每 2 关安排 3–6 题混合复习挑战，自学模式冷却 12 小时、课堂模式记为每节课 1 次；只有挑战失败才降档，时间不衰减。（来源：https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-course-and-unit-mastery- , https://support.khanacademy.org/hc/tr/articles/360007253831-What-is-self-paced-Mastery , https://support.khanacademy.org/hc/en-us/community/posts/4406784321805-How-do-I-master-unique-skills）
- **即时反馈三档与首帧响应**：任何输入后 ≤100ms 出现首帧视觉响应；small（选中/悬停/小步正确）：80–150ms、0–4 粒子、无顿帧、tick 音；medium（答对/答错/拖拽完成）：300–500ms、顿帧 0.04–0.06s、6–12 粒子、闪白/轻震 trauma 0.3–0.5；large（通关/升级/连击里程碑）：600–900ms、顿帧 0.10–0.15s、20–40 粒子、缩放/数字弹出、trauma 0.7–1.0。顿帧总预算 <0.15s；同一 5 秒窗口 large 反馈 ≤1 次。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **镜头震动、弹性曲线与音效**：震动用 trauma² × strength，decay 1.2/s，max_offset (12,8)，max_roll 0.06；投影大屏可将强度默认降到 50%。弹出从 scale (1.25,0.8) 用 back-out 0.18s 回到 1；震动只作用于相机/视觉容器，不移动输入命中区；用真实时间衰减，切页/隐藏页面立即归零。音效：correct 随 combo 音高 1.0/1.06/1.12/1.18/1.25，重复音随机 ±5–15%；wrong 用柔和低频双音；levelup 用 3–5 音上行琶音；tick 间隔 60–80ms；首次交互解锁 AudioContext，提供全局静音。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **提示、重抽与错题容错**：每题首次答错显示 1 行错因定位与“再试一次”，第二次显示分步解析；每关 1 次提示（不扣 XP）+1 次换题；30 秒无操作自动给提示；题目难度默认 9 易 + 1 中，可按学段调整；不设红心/生命值，不锁关；错题进入队列并在 1 关后与下次课重现。（来源：http://mp.weixin.qq.com/s?__biz=Mzk0MDE4MDkwNA==&mid=2247551087&idx=1&sn=a95b4266bf76c478905fda6db1b50f20 , http://mp.weixin.qq.com/s?__biz=MzI0NzA0NDUzNQ==&mid=2247607755&idx=3&sn=6bd64dd1b7d33711460df523bcd342e1）
- **自适应难度**：最近 6 题滚动正确率：≥5/6（≥83%）且连续 2 题正确→下一题升一档（干扰项更强、提示更少）；≤3/6（≤50%）或连错 2 题→降一档并给脚手架例题；每关最多调 2 次；难度以“基础/巩固/进阶”透明显示，教师可关闭；只调题，不调已得奖励，不加速追赶领先者。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/ , https://www.tmtpost.com/7527033.html , https://www.gamedeveloper.com/design/game-changers-dynamic-difficulty）
- **任务与目标结构**：每节课 1 个主线任务（通关 3–5 关）+ 1 个支线任务（如“不提示完成 2 关”或“连对 8 题”）+ 每单元 1 个综合挑战；同时展示的任务不超过 3 个。完成后给 XP/外观/称号，不做“每日登录”强制任务；自学模式可用“每周完成 3 次、1 次补签”的周任务，课堂模式可由教师统一关闭。（来源：https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/ , https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://octalysisgroup.com/case-studies/microsoft-learn/）
- **徽章与奖励频率**：每节课徽章 ≤2 枚，绑定质量或进步（一次通关、错题逆袭、连对 8 题、帮助同伴），不给纯出勤/纯点击；每班每周最多新增 1 个称号；奖励以信息性反馈为主（“你把分子分母看反了，这次先对齐分母”），避免泛泛“太棒了”；不发放有价物品、不把奖励预期前置。（来源：https://dl.acm.org/doi/10.1016/j.compedu.2014.08.019 , https://pubsonline.informs.org/doi/full/10.1287/isre.2022.1123 , https://www.nature.com/articles/s41599-025-04670-w.pdf）
- **无障碍与课堂投影**：闪烁 ≤3 次/秒（WCAG 2.3.1）；提供减少闪动、减少镜头运动、震动 0–100%、静音开关，并尊重 prefers-reduced-motion。投影模式：字号 ≥1.2×、HUD 3–5 项、正文对比度 ≥4.5:1；大反馈可任意键/点击跳过且不影响作答；关闭全部动效后仍能靠文字+图标判断正误；页面隐藏或系统要求减少动效时禁用自动大反馈。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）

#### 常见设计陷阱

- **把游戏化做成“PPT + 特效”**：只给翻页加淡入、粒子或音效，仍然是一页一页线性阅读，没有目标、挑战、即时反馈、成长与结算；学生仍会觉得像 PPT。必须先改循环（目标→挑战→反馈→结算→下一关），再谈动效数量；每页至少有 1 个可操作目标和 1 个常驻环境动画。
- **浅层 PBL 与奖励挤出内在动机**：Hanus & Fox 的 16 周课堂实验显示，强制参与 + 排行榜 + 徽章 + 金币会让内在动机、满意度、赋权感下降，期末成绩更低。参与型、预期型、有形奖励最容易破坏兴趣；学生可能只为分数而学（“我会得到 Dojo 分吗？”）。奖励应绑定质量/进步，采用信息性反馈，提供自主选择与退出。
- **公开排名与负分羞辱**：ClassDojo 批判研究指出，把复杂行为简化为二元类别、公开投影积分与同伴比较，会造成监视感、标签化与后进生压力；公开扣分尤其容易引起羞辱和逃避。课堂投影默认不要展示个人排名与末位，改用匿名小组、只展示前三与自己的位置，或只与自己的历史最佳比较。
- **游戏与学习目标脱节（“巧克力裹西兰花”）**：Prodigy 式风险：有家长观察到 10 分钟游玩里真正答题不到 30 秒；学生可能刷简单题、快速点击、沉迷收集宠物，错题又缺少诊断反馈。Minecraft 的研究也表明，没有明确教学意图与教师脚手架，游戏行为未必带来深度学习。每个游戏动作都应直接调用目标知识，答错必须给错因与再试，禁止与学习无关的收集/游荡循环。
- **橡皮筋难度变成“惩罚高手”或“AI 作弊”**：Mario Kart 的动态难度能保持悬念，但也会被利用、惩罚高水平操作（Wii 蓝龟壳），玩家察觉不透明 AI 后觉得不公平。帧演工坊的自适应只能调整后续题目难度与提示，不应削减领先者已得奖励、缩短其时间或让其“被追赶”；规则要向师生可见、可关闭。
- **反馈过载、晕动与无障碍缺失**：顿帧超过 0.15s、强震、超过 3 次/秒的快闪、长时间循环粒子在大屏投影下容易致晕或干扰阅读；切页/隐藏页面不复位会导致持续抖动。必须提供减少动效、减少闪动、震动 0–100%、静音开关，并保证关闭全部效果时正误仍可读；不要用全局时间冻结破坏输入响应。
- **机制生搬硬套、忽略场景迁移**：Duolingo 曾复制 Gardenscapes 式步数计数器（有限答错机会），上线数月后留存与 DAU 完全中性，团队解散；Uber 式推荐计划仅带来 3% 新用户提升。说明不能把每日打卡、宝石、红心、降级直接搬进 40 分钟课堂：课堂没有每天登录，也不应公开排名；要先问“为何在原产品奏效、能否迁移、需要怎样改造”。
- **把“看过/翻页”当掌握，缺乏复习与降级**：线性课件一次播完就结束，短期新鲜感（novelty effect）过后容易遗忘；Khan 通过重复挑战、降级与只由挑战触发的衰减来维持掌握。没有错题重现、混合挑战与掌握度状态，游戏化只是短期包装，学习效果无法持续。
- **HUD/动效与教学内容争夺注意力**：顶部塞满进度、分数、徽章、倒计时、排行榜会压缩内容区，慢速环境动画过亮或循环过强会干扰读题；投影大屏更明显。HUD 控制在 3–5 个元素，环境动效低对比/慢速，高光只在事件发生时出现；产品演示、数据大屏、融资路演模板不应强行加 XP/徽章/排行榜。

#### 对帧演工坊的落地建议

- [high]（播放运行时）在 src/runtime 新增 FeedbackDirector（挂到 PresentationPlayer）：统一监听 quizChoice、sortable、matching、fillBlank、slider、stepper、timer、hotspot、button 与 action 事件，按 small/medium/large 三档发起单次 feedback(tier,pos,meta) 包，同时驱动 PixiJS 动效（tween/粒子/闪白/缩放/数字弹出/镜头震动）与 WebAudio 音效；所有效果登记到同一时间轴，切页、stop、visibilitychange 时强制复位。验收：30ms 内连续触发不叠加卡死；顿帧结束后 timeScale 回到 1；静音+减动效时正误仍可读。
- [high]（播放运行时）在 Pinia 增加 gameStore（导出 HTML 复用同一状态模块，并以 localStorage 持久化）：按关卡/知识点记录 attempts、accuracy、mastery(0/50/80/100)、combo、xp、stars、hint/reroll 次数、错题队列。把“翻页/播放完毕”与“掌握”解耦：只有完成交互并达到通关线（默认 10 题 8 对）才完成关卡并解锁下一关；提供 resetProgress 给教师与导出开始页。
- [high]（播放运行时）实现 80–85% 目标正确率的自适应出题控制器：滚动统计最近 6 题，≥5/6 且连续 2 题正确→下一题升档（干扰项更强、提示更少）；≤3/6 或连错 2 题→降档并自动给脚手架提示/例题；每关最多调整 2 次。只影响后续题目，不扣已得 XP/星级；HUD 用“基础/巩固/进阶”标签透明显示，教师可关闭。模板只提供题库与难度元数据，算法留在 runtime。
- [high]（模板）把 20 套模板升级为“关卡路径 + 连续场景动画”：11 套教学模板各提供 3–5 关关卡图（光合作用=光能收集→原料运输→产物释放→综合挑战；勾股定理=拼正方形→量边→证明；凸透镜成像=调焦→成像规律→生活应用；山居秋暝=诗境寻踪→意象连线→背诵挑战；火场逃生=侦察→报警→逃生路线→综合考核），每页至少 1 个常驻环境动画（粒子/呼吸/视差/流动箭头）+ 1 个可立即操作的目标，首屏设 1–2 分钟钩子；产品演示、数据大屏、融资路演只启用轻量节奏与微交互，不强加 XP/徽章/排行榜，并提供“游戏化强度：沉浸/轻量/关闭”。
- [high]（编辑器）在编辑器 inspector 增加“游戏化规则”面板：按页面/关卡配置通关线、星级阈值、XP、提示/重抽次数、combo 规则、反馈档位、HUD 元素与结算层文案；在 src/shared/animationPresets.ts 为 48 个预设增加语义标签（correct/wrong/streak/levelup/complete/enter/ambient/idle/transition）与建议 tier，支持从事件下拉一键绑定；再加“一键游戏化”按钮，把“进入动画→常驻动效→交互反馈→结算”默认循环应用到整份项目并保留手动可改。
- [high]（编辑器）新增“游戏化体检（Gamification Lint）”分析器，在编辑器与导出前都运行：检查纯静态/无交互页面、连续 >90 秒无交互段落、测验缺错误反馈或解析、同一 5 秒窗口 large 反馈 >1、闪烁 >3 次/秒、单动效 >1 秒、缺 reduced-motion 替代、对比度不足、纯出勤奖励、无通关阈值等；输出带页面/节点定位的清单与“一键修复”，并给出“PPT 感风险分”，用于量化改造前后差异。
- [high]（声音）增加零素材的程序化 WebAudio 音效模块（不增导出体积）：correct（短促明亮，combo 音高 1.0/1.06/1.12/1.18/1.25，重复音随机 ±5–15%）、wrong（柔和低频双音，不刺耳）、levelup（3–5 音上行琶音）、settlement、countdown/tick、hover/click；首次用户交互解锁 AudioContext；提供全局静音/音量并持久化；与现有 HTMLAudioElement 旁白/配乐并存，旁白播放时自动压低音效（ducking）。验收：静音时结果仍可读，连点不爆音。
- [high]（UX/课堂）新增课堂 HUD 与“大屏模式”：顶部只保留 3–5 个元素（关卡名/进度、XP 条、combo 或周连胜、星级、设置）；投影模式自动放大字号与对比度（≥1.2×），支持方向键、空格与翻页笔；8–10 秒无操作触发轻微呼吸/箭头/角色提示，20 秒给可选提示（非模态）；HUD 不遮挡题目与操作区，可按页面/模板开关。
- [high]（UX/课堂）重做错题与结算为容错式：答错不扣心、不锁关；首错显示一行错因定位并可点提示，二次错展示分步解析并在 1 关后重现；每关结束显示 2–4 秒结算层（星级弹出、XP count-up、1–2 枚质量型徽章、最薄弱知识点、“再来一次/下一关”），课堂模式 5 秒自动继续、任意键跳过；课程结尾显示掌握度热力图与“薄弱点再来一关”。
- [high]（导出）为独立 HTML 导出增加“课堂放映”与“学生自学”两种运行时预设：课堂模式关闭每日连胜与个人公开排名，开启大屏 HUD、自动继续与教师快捷键；自学模式启用本地周连胜（每周 3 次）、每周 1 次补签、个人最佳与间隔复习。导出时内联 FeedbackDirector、gameStore、WebAudio 音效与可访问性设置，零外部请求、离线可用，并在开始页提供“重置进度”“减少动效/静音”开关。
- [medium]（播放运行时）加入 PacingScheduler 节奏调度器：为每页/关卡记录进入时间、最近交互时间与预计时长；按“2–3 分钟至少一次 medium、5–8 分钟一次 large/结算”的节拍提示作者，并在运行时触发轻量环境变化（背景转场、进度节点点亮）；检测同一 5 秒窗口 large 过密时自动降级；连续 90 秒无交互时触发轻量推进（不弹模态）。
- [medium]（UX/课堂）提供轻量自主选择与外观奖励：开场可选“基础/进阶”难度或 2–3 条支线任务顺序；通关解锁 3–4 个主题/头像/徽章框（只影响外观，不加分、不影响排名）；结算页显示“个人最佳/上次对比”而非他人排名；教师可在课堂模式关闭选择以保持统一进度。
- [medium]（模板）为课堂投影设计“小组对战”关卡模板：4–6 个匿名小组共用题目与计时，答对得分、所有参与组都获得参与 XP；榜单只显示小组进度与前三名，不显示末位、不设降级与负分；教师用键盘控制开始/暂停/换题。直接复用现有 timer、quizChoice、progress 节点，并在导出课堂模式中默认开启。
- [medium]（编辑器）给编辑器增加“试玩 + 状态调试”模式：在预览窗口实时显示 mastery、accuracy、combo、XP 与错题队列；可单步触发 correct/wrong/streak/levelup/complete 事件预览对应动效与音效；检查 30ms 连续事件、切页复位、静音与减动效降级；试玩结果不写入项目数据。

#### 来源

- [How Duolingo's streak builds habit — Duolingo Blog (Osman Mansur, 2022)](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- [How streaks keep Duolingo learners committed to their language goals — Duolingo Blog (Kai Herng Loh, 2017)](https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/)
- [Duolingo 101: How to learn a language on Duolingo — Duolingo Blog](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/)
- [How Duolingo reignited user growth — Lenny's Newsletter (Jorge Mazal)](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- [揭秘多邻国的“上瘾”机制 — 钛媒体](https://www.tmtpost.com/7527033.html)
- [Duolingo Leagues in Order — wikiHow](https://www.wikihow.com/Duolingo-Leagues-in-Order)
- [What are energy points, badges, and avatars? — Khan Academy Help Center](https://khanacademy.zendesk.com/hc/en-us/articles/202487710-What-are-energy-points-)
- [What are course and unit mastery? — Khan Academy Help Center](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-course-and-unit-mastery-)
- [What is self-paced Mastery? — Khan Academy Help Center](https://support.khanacademy.org/hc/tr/articles/360007253831-What-is-self-paced-Mastery)
- [How do I master unique skills? — Khan Academy Community](https://support.khanacademy.org/hc/en-us/community/posts/4406784321805-How-do-I-master-unique-skills)
- [Are there better ways for classroom management and communication? A critical analysis of ClassDojo — AARE 2024](https://mail.aare.edu.au/publications/aare-conference-papers/show/15304/are-there-better-ways-for-classroom-management-and-communication-a-critical-analysis-of-classdojo)
- [Reshaping school discipline with metrics: an examination of teachers' disciplinary practices with ClassDojo — British Journal of Sociology of Education (2024)](https://www.tandfonline.com/doi/full/10.1080/01425692.2024.2407874)
- [My Son's Math Homework Is Essentially Just Pokémon — The Atlantic (2026)](https://www.theatlantic.com/technology/2026/05/homework-video-games-ed-tech/687198/)
- [We Tried Prodigy Math: What We Liked, What We Didn't — OpenEd](https://opened.co/tools/prodigy-math)
- [The Parents' Guide to Prodigy Math — Prodigy](https://www.prodigygame.com/main-en/blog/parents-guide-to-prodigy)
- [This Game-Based Math Learning Tool Has Become My Students' Favorite Classroom Activity — We Are Teachers](https://www.weareteachers.com/teacher-picks-prodigy-math/)
- [Minecraft Educational Benefits Whitepaper — Minecraft Education](https://education.minecraft.net/content/dam/education-edition/learning-experiences/research_folder/Minecraft%20Educational%20Benefits%20Whitepaper.pdf)
- [Teachers' experiences of using Minecraft Education in primary school: An Irish perspective — Irish Educational Studies (2023)](https://www.tandfonline.com/doi/full/10.1080/03323315.2023.2185276)
- [Evaluating Minecraft as a game-based metaverse platform: exploring gaming experience, social presence, and STEM outcomes — Interactive Learning Environments (2025)](https://www.tandfonline.com/doi/epdf/10.1080/10494820.2025.2459200)
- [Assessing the effects of gamification in the classroom — Computers & Education (Hanus & Fox, 2015)](https://dl.acm.org/doi/10.1016/j.compedu.2014.08.019)
- [Could Gamification Designs Enhance Online Learning Through Personalization? Lessons from a Field Experiment — Information Systems Research](https://pubsonline.informs.org/doi/full/10.1287/isre.2022.1123)
- [Gamification in modern education: reinventing learning through motivation, design, and evidence — Humanities and Social Sciences Communications (2025)](https://www.nature.com/articles/s41599-025-04670-w.pdf)
- [The ludic paradox: Why behavioral change through games requires agency, not control — ScienceDirect (2026)](https://www.sciencedirect.com/science/article/pii/S0732118X26000760)
- [Gamification is not Working: Why? — Simulation & Gaming (2025)](https://sage.cnpereading.com/doi/10.1177/15554120241228125)
- [Game Changers: Dynamic Difficulty — Game Developer (Adam Saltsman, 2009)](https://www.gamedeveloper.com/design/game-changers-dynamic-difficulty)
- [The Eighty Five Percent Rule for optimal learning — Nature Communications (Wilson et al., 2019; PMC full text)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/)
- [Game feel (juice) — awesome-gamedev-agent-skills (SKILL.md)](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md)
- [Microsoft Learn case study — The Octalysis Group](https://octalysisgroup.com/case-studies/microsoft-learn/)
- [师者｜白康：她把“闯关游戏”搬进工科专业课课堂 — 微信公众号](http://mp.weixin.qq.com/s?__biz=Mzk0MDE4MDkwNA==&mid=2247551087&idx=1&sn=a95b4266bf76c478905fda6db1b50f20)
- [人工智能教育与应用案例分享（一）\|\| “闯”出成效——AI个性化游戏化助学的托底培优实证探索 — 微信公众号](http://mp.weixin.qq.com/s?__biz=MzI0NzA0NDUzNQ==&mid=2247607755&idx=3&sn=6bd64dd1b7d33711460df523bcd342e1)

### 4. 课堂互动竞答与多人玩法

**核心结论**：对 Kahoot、Quizizz/Wayground、Blooket、Gimkit、Wordwall、Baamboozle、Mentimeter 等 7 个课堂互动产品的调研表明：让课堂“像游戏”的关键不是题库，而是套在每道题外面的统一节奏与反馈层——倒计时与悬念音画、作答即时的多通道反馈（颜色/形状/音效/粒子/数字）、随速度衰减的计分与连击倍数、题间与结算的戏剧化排行榜揭晓，以及“同一题库切换多种元游戏”（经典、团队、生存、竞速、夺金、塔防、合作）的模式外壳。对帧演工坊最可行的路线是：不改现有 21 类互动节点与离线 HTML 导出，在其上叠加一个轻量“竞答导演层”（计分/连击/道具/排行/颁奖 + Web Audio 合成音效 + 粒子与震屏），并优先落地“无设备大屏模式”和“团队对战”两种课堂高频场景。以下所有数字均给出处；标注“第三方/非官方”的数值仅作参考。

#### 关键发现

- **计分要“速度衰减但保底 50%”，并把掌握度与游戏分分开**：Kahoot 官方公式为 Points = round((1 − (responseTime / timer) / 2) × maxPoints)：单选最高 1000 分、多选每个正确项 500 分，答对最低仍得 50%（30 秒题 2 秒答约 967 分、20 秒答约 667 分），0.5 秒内作答免扣；Accuracy 模式改为固定分；Team 模式取队员平均分。Quizizz/Wayground 则把“游戏分”和“正确率”分开统计——道具只影响排行榜，不影响 accuracy。对帧演工坊的含义：计分层必须是可插拔表现层，不能污染 quizChoice 原有的对错判定与变量。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://mission.io/blog/kahoot-game-modes , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types）
- **连击、倍数与“有限一次性道具”构成风险—回报循环**：QuizRush 连对第 2 题起每题 +100，封顶 +500（x6），答错清零；旧版 Quizizz 手册为 3–5 连 +100、6–8 连 +200、9+ 连 +300（第三方资料）。Wayground 每局最多发 3 个一次性道具：2X、50-50、Time Freeze（冻结 1 题）、Immunity（重答 1 次）、Double Jeopardy（对则翻倍、错则清零）、Supersonic（20 秒内 1.5×）、Power Play（全体 20 秒 +50%）、Gift（+800 送他人）、Glitch（10 秒花屏、不计分）、Streak Saver/Booster。关键不是道具本身，而是数量上限、使用时机与数值上限。（来源：https://github.com/mattsue1003/quiz-rush , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://fliphtml5.com/xtjzv/jocg/Buku_Panduan_Penggunaan_Quizizz/74/）
- **同一套题库切换“元游戏”外壳，是复用率与新鲜感的杠杆**：Blooket 所有模式共用同一题库：Classic 同步答题、Racing 推进赛道、Gold Quest 答对开宝箱（偷/换/翻倍）、Monster Brawl 打怪升级、Tower Defense 答题赚币造塔、Battle Royale 淘汰后仍可观战；单局理想 5–10 分钟、免费 60 人 / Plus 300 人。Gimkit 的 28 种模式分 Tycoon 经济类与 2D 世界类，2D 上限 60 人、推荐 8–12 分钟；Kahoot 2026 年也把模式改称 experiences，并新增合作/运气类（Chill Art、The Lost Pyramid、Marble Race 等）。这对“帧演工坊 20 套模板 × 21 类节点”是最大的复用杠杆。（来源：https://blooketapp.com/blooket-game-modes-explained/ , https://gimkitinfo.com/gimkit-game-modes/ , https://gimkitjoin.uk/gimkit-game-modes/ , https://mission.io/blog/kahoot-game-modes）
- **倒计时不是一个数字，而是一条分层的悬念时间轴**：开源竞答与课堂实践的通用节奏：题目出现后 0.3–0.5 秒读题缓冲；倒计时环由绿→黄→红；余 10 秒叠加音乐层；余 5 秒出现心跳与屏幕红边脉冲；余 3 秒每秒升一个大二度（C5→D5→E5）；到点先播约 1.5 秒鼓点再同时揭晓；揭晓时展示答案分布柱状图，随后进入排行榜。AhaSlides 的排行榜从第 10 名往上逐名揭晓（可手动 Reveal next）；Kahoot 颁奖台按第 3→2→1 名升起。悬念的本质是“先给信号、延迟揭晓、逐级释放”。（来源：https://github.com/mattsue1003/quiz-rush , https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://git.beatherecord.com/yan/kidGames/raw/commit/627921f8a4b48a3efcb8e6819efa7da6d0b651fe/wiki/ART_PLAN.md , https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity）
- **每次作答要在约 100ms 内得到多通道确认，但大特效只留给稀有事件**：“juice”的通行做法是同一事件同时给颜色、缩放/形状、音效、粒子、飘字数字五层反馈：按钮 hover 1.06 + 上移 3px、按下 0.9（80ms）、回弹 300ms；答对时对勾 0→1.2→1.0 弹簧 300ms，浮字“+867”上浮入总分牌，分数滚动 600–800ms 且 tick 频率 12–20 次/秒；震屏用 trauma²，上限 18px、衰减 1.6/s；hit-stop 只给重击 70ms、暴击 110ms、击杀 160ms，超过 200ms 会被感知为卡顿；粒子池 ≤600（低端 ≤300）。必须尊重 prefers-reduced-motion，把震动/缩放降级为颜色与文字。（来源：https://raw.githubusercontent.com/hashgraph-online/awesome-codex-plugins/main/plugins/gdfsdjj145/awesome-game-skill/skills/hit-juice/SKILL.zh-CN.md , https://github.com/m4bwav/game-juice/blob/e789958ab3697a19ecc92ca6f05d39be499de00e/skills/juice-scan/references/engines/web.md , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/47%20Game%20Feel%20and%20Juice/Reward%20Moments%20and%20Celebrations.md）
- **声音是注意力的“第二通道”，但必须可关且能离线合成**：一项 593 名学生的 Kahoot 四条件研究（声音+积分 / 仅积分 / 仅声音 / 都无）显示：积分对投入度贡献最大，但声音显著提升专注、愉悦与动机，两者结合对注意力最有效；同时也有研究指出声音对部分学生是干扰，需要全局静音。离线合成的实战参数：80ms、1Hz 的“手表滴答”式 tick（不是警报）；最后 3 秒升调；答对 C5→G5 两音 250ms；答错 C5→B4 200ms、音量 70% 的柔和“boop”；过关四音 261/329/392/523Hz 间隔 150ms、共 800ms；BGM 音量 30%、语音时闪避到 0%；调度须用 25ms 定时器 + 100ms 预排窗口，而非裸 setInterval。（来源：https://acm-stag.literatumonline.com/doi/pdf/10.1145/3491102.3517581?download=true , https://git.beatherecord.com/yan/kidGames/raw/commit/627921f8a4b48a3efcb8e6819efa7da6d0b651fe/wiki/ART_PLAN.md , https://webaudioapi.com/book/Web_Audio_API_Boris_Smus_html/ch02.html , https://ircam-ismm.github.io/webaudio-tutorials/scheduling/timing-and-scheduling.html）
- **排行榜既要戏剧化又要低威胁：公开前 3–5 名，个人只看自己的名次与分差**：AhaSlides 只展示前 10 名（0 分不上榜），从第 10 名逐名揭晓到第 1（可手动 Reveal next），同分并列、下一名次跳过，手机端只显示自己的名次；Kahoot 题间显示前 5；QuizRush 给每个学生显示“距离前一名还差 X 分”。与此同时，系统综述与实证研究反复指出：公开排行榜 + 倒计时会让后段学生焦虑、自尊受损、把速度当唯一动机（浅层学习），高利害计分下感知压力显著升高，且持续低排名会把“警觉”变成挫败。结论不是取消竞争，而是公开范围可配、匿名、团队/进步榜、计时可关。（来源：https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://dl.acm.org/doi/fullHtml/10.1145/3568739.3568753 , https://www.sciencedirect.com/org/science/article/pii/S2292949526002439 , https://jurnal.unitri.ac.id/index.php/inteligensi/article/view/8123 , https://www.zenodo.org/records/22068970）
- **游戏化必须闭环到复盘，否则只是“换皮 PPT”**：QuizRush 在课后按题统计正确率与平均用时，正确率 <50% 的题自动标记“建议再讲解”，并支持同名单再玩一次；Wayground 提供 redemption 重答错题，Test 模式会关闭玩笑、道具与排行榜；Kahoot 官方 Playbook 建议每局 10–20 题、复杂题型至少 30 秒、中段与末题各放一道双倍分题、等至少 50% 学生加入再开始、开局先来一道人人能得分的简单题。对课件而言，竞答结束必须给出选项分布、错题回看、对应讲解页入口，否则新鲜感 1–2 次课就耗尽。（来源：https://github.com/mattsue1003/quiz-rush , https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://blooketapp.com/blooket-game-modes-explained/）

#### 代表案例

- **Kahoot!（2026 年“Experiences”游戏模式矩阵）**（https://mission.io/blog/kahoot-game-modes）：同步式课堂竞答的开创者。核心节奏是“读题—倒计时—作答—揭晓—题间排行”，并在 2026 年把游戏模式改称 experiences，扩展出十余种玩法（经典、团队、准确度、合作、策略、运气等）。
  - 机制：速度衰减计分（1000→500，0.5 秒内免扣）与准确度模式
  - 机制：四色答题块与形状图标，揭晓时显示选项分布柱状图
  - 机制：题间前 5 排行榜；结算颁奖台按第 3→2→1 名升台 + 彩带/号角
  - 机制：Team 模式按队员平均分；双倍分题；Confidence 押注（连对加成 50→100，答错同扣）
  - 机制：Marble Race 弹珠竞速的纯悬念感；The Lost Pyramid 每题 2 分钟讨论 + 置信度投票
  - 机制：Classic: Unplugged 无设备模式与 Chill Art 全班合作画画
  - 机制：大厅音乐/倒计时滴答营造赛前与读秒氛围
  - 备注：2026 年免费版含 Classic、Accuracy、最多 3 队的 Team 与 Classic: Unplugged，限制 40 人；其余新模式为付费。对帧演工坊而言，可借鉴的是“押注/置信度”“全班共享进度”“无设备模式”这三种低成本变体；其题库仍以再认回忆为主，不适合做高阶评估。
- **Quizizz / Wayground — 自定节奏竞答 + 道具系统**（https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types）：以学生自定节奏（Participant-paced）、团队对战为主，用每局有限的一次性“道具”把每道题变成带有取舍的小决策；同时把“游戏分”与“正确率”分开统计。
  - 机制：旧版计分：正确 600 分 + 速度 0–400 分；连对 3–5 / 6–8 / 9+ 分别每题 +100 / +200 / +300（第三方资料）
  - 机制：每局至多 3 个一次性道具：2X、50-50、Eraser、Immunity（重答一次）、Time Freeze、Double Jeopardy（对翻倍/错清零）、Supersonic（20 秒 1.5×）、Power Play（全体 20 秒 +50%）、Gift（+800 送给他人）、Glitch（10 秒花屏、不计分）、Streak Saver / Streak Booster
  - 机制：连击保护与连击加成道具，鼓励维持 streak
  - 机制：Test 模式关闭玩笑、道具、排行榜与救赎题；Redemption 题可重答错题
  - 机制：道具只影响 game score，不影响 accuracy 统计
  - 备注：“游戏分 ≠ 掌握度”的最佳范例。道具应在学生屏幕上以底部图标条呈现、点击即用、有明确确认；道具数量与强度必须设上限，否则会掩盖真实水平。
- **Blooket — 一套题库的“元游戏超市”**（https://blooketapp.com/blooket-game-modes-explained/）：把同一套题映射成 12 种以上实时玩法（Classic、Racing、Gold Quest、Battle Royale、Blook Rush、Monster Brawl、Café、Factory、Tower Defense 等），每局 5–10 分钟，免费 60 人、Plus 300 人。
  - 机制：Gold Quest：答对三选一宝箱（金币、倍率、偷、换、空箱），领先者保守、落后者搏翻盘；答错不扣分只推进
  - 机制：Tower Defense：答对得币→买塔→自动攻击怪物波次；按“策略 + 准确率”计
  - 机制：Monster Brawl：答对得 XP 升级、解锁技能，在地图上走位
  - 机制：Racing 推进赛道；Battle Royale 淘汰后仍可观战；Blook Rush 攻防偷 Blook
  - 机制：“同一题库反复重开、运气让冠军常换人”的超高复用
  - 机制：单局 5–10 分钟，答题频率高、自定节奏与同步节奏混用
  - 备注：对低代码工具最大的启示：玩法必须是配置项而不是重写题目；Gold Quest 的“低压力（不惩罚错误）+ 强翻盘”组合很适合课堂气氛，但随机事件频率必须受控。官方帮助页把部分模式标为 luck-based，不能当作评估。
- **Gimkit — 把答题变成经济系统与 2D 世界**（https://gimkitinfo.com/gimkit-game-modes/）：以“答对获得资源 → 购买升级/武器 → 改变局面”为核心，含 Tycoon 经济类与 2D 对战/合作类共 28 种模式；标准模式上限 500 人，2D 模式上限 60 人。
  - 机制：Tycoon 升级树：Money Per Question（$1→$5→$50→$100→$500…）、Streak Bonus（$1→$3→$10→$50…）、Multiplier（1×→1.5×→2×→3×→5×…）、Insurance（0%→10%→25%→40%→50%…）
  - 机制：正确约 = Multiplier × (MoneyPerQuestion + N × StreakBonus)；错题重置连击并扣钱（保险可减免）
  - 机制：Snowbrawl：答对得雪球→2D 投掷对战，快速复活，8–12 分钟/局，配 8–15 人/队的节奏最佳
  - 机制：Fishtopia：答对得鱼饵→钓鱼→卖出换现金→买票去稀有鱼岛；结束时未卖出的鱼不计分
  - 机制：The Floor Is Lava / One Way Out 全班共享血条或合作逃生；Trust No One 社交推理（最多 500 人）
  - 机制：游戏节奏的通用原则：准确率优先于速度、早期升级复利、不要囤到结束
  - 备注：最值得借鉴的是“资源—升级—复利”的长期动机结构，以及“全班共享血条/建造进度”的合作型设计（没有淘汰压力，适合混合能力班级）。对课件的最低成本映射：班级能量条 / 建造进度条 + 每题答对推进。
- **Wordwall — 模板即玩法（Gameshow Quiz 的低代码范式）**（https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity）：34 个互动模板 + 20 个打印模板，输入一套内容即可一键切换玩法（Quiz、Gameshow quiz、Maze chase、Whack-a-mole、Balloon pop、Airplane 等），并提供计时、生命值、难度等开关。
  - 机制：Gameshow quiz：倒计时（无 / 正计时 / 倒计时）、生命值滑块、每 N 题触发一次“奖命轮”的频率滑块
  - 机制：求助道具：50:50、×2 分数、Extra Time、Cheat（直接看答案）
  - 机制：关卡之间的奖命轮：翻牌或转盘赢取分数、倍率或额外生命；结束显示排行榜并可回顾答案
  - 机制：部分模板有难度设置与计时设置；Whack-a-mole 要求至少 5 个正确与 5 个错误选项
  - 机制：一次创建、一键切换模板：同一内容可换不同玩法反复练
  - 备注：与“帧演工坊 20 套模板 + 节点”最相似的产品。最值得抄的是“同一内容一键换玩法”和“生命值 + 求助 + 奖命轮”这三件低成本高反馈设计；其免费版功能受限，离线与传统投影仍是长期需求。
- **Baamboozle — 无需学生设备的“大屏格子题板”**（https://blog.baamboozle.com/baamboozle-power-ups/）：老师投影一块 8–48 格的编号题板，2–4 队轮流选格子、口头作答，老师点 OK/Oops 判分并随机触发 17 种道具；学生不需要账号和设备。
  - 机制：编号题板翻格子的“开箱”悬念，题面分值 5–25 分可自定义
  - 机制：17 种随机道具：Fairy 偷分、Rocket 直接第一、Banana 掉到最后、Star 翻倍、Seesaw 与对手换分、Eraser 清零、Virus 全场清零、Gold +50、Boom −50、Gift/Baam/Thief/Magnet/Shark/Lifesaver 5–25 分、Heart 送分、Trap 空过
  - 机制：三档模式：Quiz（纯问答）/ Classic（全部道具）/ Classic Jr（仅 Gift 与 Baam，适合低龄）
  - 机制：每队 10–20 秒计时、答错可跳过；题序随机，每局不同
  - 机制：选择题板大小 8/12/16/24/36/48，免费版最多 24 题、2–4 队
  - 备注：对帧演工坊离线单 HTML 导出最友好——一台电脑 + 投影即可。关键洞察是“反超道具让任何队随时能翻盘”，但道具必须可逐个开关、有 Classic Jr 这类低刺激档位。
- **Mentimeter — 嵌在演示里的“轻竞答”与 Top 10 累计榜**（https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition）：演示文稿中的 Quiz Competition 幻灯片：观众扫码/输入 6 位码进入，选头像与昵称；主持人按 Enter 或 Start countdown 开始每题倒计时。
  - 机制：倒计时到点或全员答完立即揭晓，手机端显示自己是否答对
  - 机制：计分：速度型 1000–500 分（正确答对按快慢），或固定 1000 分；答错/未答为 0；每题最短 15 秒
  - 机制：排行榜展示累计前 10 名，可放在每题后或只在最后
  - 机制：Quiz music 开关，可选用内置欢快曲目
  - 机制：主持人可手动把红叉改为绿勾（处理拼写差异）；团队可共用一台设备作答
  - 机制：最多支持 2000 名参与者
  - 备注：证明“不打断演示流程的轻量竞答”同样可达高参与；对课堂的启示是“讲一段—测一题—看前 10”的嵌入式节奏，适合作为竞答模块的默认轻量形态。

#### 可执行参数与节奏经验

- **单题计分公式**：基础分 1000，按用时线性衰减但保底 50%：`round((1 − (elapsed / timer) / 2) × base)`；elapsed < 0.5s 免扣；多选每题可设每正确项 500（按正确项累加）；双倍题 base×2。例：20s 题 2s 答得 950、10s 答得 750、20s 答得 500。必须同时提供“准确度模式”（固定 1000、无速度衰减）与“不积分模式”作为可选项。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition , https://mission.io/blog/kahoot-game-modes）
- **连击（streak）参数**：第 2 连对起每题 +100，x6 封顶 +500，答错清零（QuizRush 方案）；或旧版 Quizizz 阶梯：3–5 连 +100、6–8 连 +200、9+ 连 +300（第三方资料，可作二档预设）。连对 ≥3 才触发屏幕边缘发光/短粒子（≤0.8s）；UI 常驻火焰图标 + 数字弹跳 200ms；连击只加游戏分，不影响正确率统计。（来源：https://github.com/mattsue1003/quiz-rush , https://fliphtml5.com/xtjzv/jocg/Buku_Panduan_Penggunaan_Quizizz/74/ , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types）
- **每题倒计时时间轴**：题目出现 → 0.3–0.5s 读题缓冲（不计入扣分）→ 倒计时环 绿→黄→红（100%→50%→20%）→ 余 10s 叠音乐层 → 余 5s 心跳（约 60→90 BPM）+ 屏幕红边脉冲 → 余 3s 每秒升大二度（C5→D5→E5）→ 到点后约 1.5s 鼓点再同时揭晓 → 揭晓停留 3–5s（可点击继续）。默认时长：快问快答 10–15s、常规选择 20–30s、填空/排序/多步计算 30–45s，可配 5–120s；支持完全关闭计时。（来源：https://github.com/mattsue1003/quiz-rush , https://git.beatherecord.com/yan/kidGames/raw/commit/627921f8a4b48a3efcb8e6819efa7da6d0b651fe/wiki/ART_PLAN.md , https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event）
- **一局题量、时长与课型节奏**：每局 10–20 题、总时长 5–10 分钟。一节课拆 3 轮：热身 3–5 分钟（简单题、准确度模式、人人得分）→ 主体 8–12 分钟（团队/竞速/夺宝）→ 结算 2–3 分钟（颁奖 + 错题回看）。每题循环 20–35 秒：读题 2s + 作答 10–20s + 揭晓 3–5s + 排行 2–3s；中段（约第 5/10 题）与最后一题设为双倍分题；复杂题型每题至少 30 秒。（来源：https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event , https://blooketapp.com/blooket-game-modes-explained/ , https://gimkitinfo.com/gimkit-snowbrawl/）
- **揭晓与排行榜动画时序**：答案分布柱以 400–600ms 增长（柱顶标人数/百分比）；排行榜从第 10 名往第 1 名逐名揭示，自动间隔 150–250ms 或主持人手动“下一位”；行换位用 FLIP 250–400ms；分数滚动 600–800ms（tick 12–20 次/秒、音高渐升）；前三名颁奖台按 3→2→1 逐级升起，每级 300ms + 鼓点，冠军 1.0–1.5s 彩带/光柱。整场结算 ≤ 2–3 分钟，所有动画可点击跳过。（来源：https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://github.com/mattsue1003/quiz-rush , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/47%20Game%20Feel%20and%20Juice/Reward%20Moments%20and%20Celebrations.md）
- **即时反馈（juice）参数**：任何点击/选择 100ms 内必有视觉确认。按钮 hover 1.06 + 上移 3px、按下 0.9/80ms、回弹 300ms；答对：绿闪 120ms + 对勾 0→1.2→1.0（300ms）+ 粒子 8–14 颗 + 浮字“+867”上浮并飞入总分（500ms）+ 数字滚动 600ms + 音效；答错：左右抖 6px/120ms + 柔和音，不扣分、可重试。震屏用 trauma²（maxShake 18px、decay 1.6/s，仅连对 ≥3/全班答对/夺冠等事件）；hit-stop 仅重击 70ms、暴击 110ms、击杀 160ms，>200ms 会显卡顿；粒子池 ≤600（低端 ≤300）；prefers-reduced-motion 时取消震屏/缩放。（来源：https://raw.githubusercontent.com/hashgraph-online/awesome-codex-plugins/main/plugins/gdfsdjj145/awesome-game-skill/skills/hit-juice/SKILL.zh-CN.md , https://github.com/m4bwav/game-juice/blob/e789958ab3697a19ecc92ca6f05d39be499de00e/skills/juice-scan/references/engines/web.md , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/47%20Game%20Feel%20and%20Juice/Reward%20Moments%20and%20Celebrations.md）
- **离线音效合成清单（Web Audio）**：零音频文件、单 HTML 内联：tick 80ms @1Hz（手表滴答，不是警报）；最后 3 秒 C5→D5→E5；正确 C5→G5 两音 250ms（10ms attack）；错误 C5→B4 200ms、约 70% 音量；过关四音 261/329/392/523 Hz 间隔 150ms、总 800ms；失败用 400ms 柔和低音（不要蜂鸣器）；BGM 音量 30%、语音/提示时 duck 到 0；调度用 25ms setInterval + 100ms 预排窗口；提供全局静音与 SFX/BGM 分轨，环境噪声大的教室也能关。（来源：https://git.beatherecord.com/yan/kidGames/raw/commit/627921f8a4b48a3efcb8e6819efa7da6d0b651fe/wiki/ART_PLAN.md , https://webaudioapi.com/book/Web_Audio_API_Boris_Smus_html/ch02.html , https://ircam-ismm.github.io/webaudio-tutorials/scheduling/timing-and-scheduling.html , https://acm-stag.literatumonline.com/doi/pdf/10.1145/3491102.3517581?download=true）
- **道具与随机事件数值**：每局发 3 个一次性道具：2X（本题×2）、50-50（去掉一半错误项，至少留 1 个正确）、Time Freeze（冻结 1 题）、Immunity（重答 1 次）、Double Jeopardy（对×2/错清零）、Supersonic（20s 内 1.5×）、Power Play（全体 20s +50%）、Gift（+800 送给他人）。宝箱随机事件参考：+10/+20/+30/+40/+50/+100、×2、×3、偷对手 10%/25%、自己掉 10%/25%、互换、空箱。约束：单次随机事件影响 ≤ 总分 15%，领先 50% 玩家触发概率 30%、落后 50% 提高到 50%，关键题不触发随机，保证“可翻盘但不靠运气”。（来源：https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://blooket.fandom.com/wiki/Gold_Quest , https://blog.baamboozle.com/baamboozle-power-ups/ , https://blooketapp.com/blooket-gold-quest-game-mode/）
- **公开排行范围与团队计分**：默认只公开前 3–5 名（0 分不上榜），其余玩家只在个人屏幕看到“我的名次 + 距上一名 X 分”；教师可切换 匿名 / 隐藏排行榜 / 团队榜 / 进步榜。团队分 = 队员平均分（避免人数不等），2–4 队、每队 4–6 人；同分并列、下一名次跳过；记录每题选项分布供教师讲评。（来源：https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://mission.io/blog/kahoot-game-modes , https://github.com/mattsue1003/quiz-rush , https://dl.acm.org/doi/fullHtml/10.1145/3568739.3568753）
- **结算复盘与阈值**：按题统计正确率与平均用时，正确率 <50% 的题标红并显示“建议再讲解”；结算页提供个人报告（正确率、平均用时、最长连对、击败百分比）+ 全班前三 + 错题列表，可一键跳回错题对应的讲解页；“再玩一次”保留名单只重置分数；支持重答错题（redemption）。全员答对触发 1.0–1.5s 的“全班答对”庆祝（可跳过）；大庆祝只在首次夺冠/满连/全班答对等稀有节点出现。（来源：https://github.com/mattsue1003/quiz-rush , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://help.mentimeter.com/en/articles/4305015-how-to-host-the-quiz-competition , https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event）

#### 常见设计陷阱

- **把“计时 + 公开排行”当默认，把竞答变成焦虑制造机**：系统综述与多份实证研究指出：公开排行榜与倒计时会让低抗压、后段学生焦虑、自尊受损，甚至把“快”当成唯一目标转向浅层学习（有研究形容为“肾上腺素 vs 大脑空白”）；高利害计分下的感知压力显著高于低利害。缓解：竞答默认是形成性、低利害、不计入成绩；默认只公开前 3–5 名；个人只看自己名次与分差；提供匿名、团队榜、进步榜、关闭倒计时/准确度模式；教师端一键隐藏排行榜。
- **随机道具/倍率失控，变成“运气定胜负”，抹掉努力感**：Blooket Gold Quest 的偷/换让任何人可翻盘是优点，但若每 1–2 题就触发、或幅度过大，领先者的努力会被一次随机抹掉，产生“努力无用”与课堂争议；Kahoot 的 Marble Race 官方即标注为运气类、不适合评估。缓解：限制随机事件频率（如答对后 25–30% 触发）与影响上限（±15% 总分）；保留答对保底分；用“落后保护”而不是“领先惩罚”；关键题不触发随机；道具每局 ≤3 个且一次性。
- **每答必炸的过量“juice”，变成晕眩、噪音与可读性灾难**：每次命中都 hit-stop + 闪屏 + 震屏会“晕、烦”；hit-stop 超过 200ms 会被感知为卡顿；低端设备 25 FPS 下 0.08s 的缩放只占 2 帧，几乎不可见；多个全屏特效同时出现会遮挡题目。缓解：建立层级（tick < 单题反馈 < 连击 < 整轮 < 冠军），大特效只给稀有事件；单屏同时动画 ≤2 个；粒子池控量并按设备降级；严格遵守 prefers-reduced-motion；音效分轨可关、默认不刺耳。
- **只给题加“+10 分”，题库与反馈不变——新鲜感 1–2 节课就消退**：游戏化若只加分数/徽章而不改变学习交互，可能出现外在动机挤出、动机随时间下降（16 周跟踪研究与综述均有报告）；QuizRush、Wayground 都靠题型轮换、解析、错题重答与多模式维持新鲜度。缓解：每套模板内置 3 幕（讲解→竞答→复盘）；题型轮换；每题有解析与“为什么”反馈；多模式轮换（经典/团队/生存/竞速/无设备大屏）；每节课只玩 1–2 轮，作为奖励或形成性检测而非满堂灌。
- **依赖多端联网/WebSocket，课堂网络一断就冷场**：常见事故：校园网/防火墙阻断 WebSocket（Mentimeter 帮助页专门有“连接错误”条目）、手机时钟漂移、刷新丢状态、房主关页即结束、昵称不当。缓解：帧演工坊以“离线单 HTML + 大屏单机主持”为默认主路径（Baamboozle / Kahoot Unplugged 已验证）；如做多端，主机权威计时与判分、房间状态存 sessionStorage/localStorage 可恢复、支持重连、昵称过滤、开赛前等 ≥50% 加入；不要把实时同步设为强依赖。
- **忽视“无设备班级”与可访问性，形式大于受众**：很多课堂只有一块大屏投影，学生没有手机或不许使用。Wordwall 支持交互白板与学生轮流上台；Baamboozle 全程只要老师一台设备；Kahoot 2026 也专门推出 Unplugged 系列。可访问性方面还有色盲（四色答题块需加形状/字母图标双编码）、晕动敏感、听觉敏感、读写困难（时间压力）。缓解：单机大屏模式与多端模式同等重要；颜色 + 形状 + 文字三重编码；所有计时与音效可关；提供“暂停/跳过/重播揭晓”主持人控制。
- **结算拖沓、缺少退出与复盘，破坏下一段节奏**：颁奖动画若不可跳过或逐名揭示太长，会耗掉 2–3 分钟且学生注意力流失；Duolingo 的做法是可点击跳过、里程碑只在稀疏节点出现（1 周/1 月/100 天/365 天）。缓解：颁奖可手动逐名或一键揭晓；总时长 ≤ 2–3 分钟；结算页同时给出“错题→回看讲解”入口和“再玩一次”（同名单）；大庆祝只在“第一次夺冠/满连/全班答对”等稀有节点触发。

#### 对帧演工坊的落地建议

- [high]（播放运行时）新增「竞答导演层」运行时：在现有 quizChoice、fillBlank、sortable、matching、slider 等节点外围包一个会话状态机（lobby→ready→countdown→answer→reveal→rank→final），用 Pinia 维护 score、streak、multiplier、combo、rank 与逐题统计；不改题目节点，只读取其既有对错结果（src/runtime/quizView.ts 中 quizChoice 已在作答后把 correct/wrong 写入变量，可在此发出统一答题事件并附加 quiz_points、quiz_streak、quiz_combo 变量），接入现有表达式与 branch。游戏层必须是可开/关的表现层，保证原变量和判题逻辑不被污染。
- [high]（播放运行时）倒计时悬念套件：把 src/runtime/timerView.ts 的 countdown 扩展为“竞答计时器”——环形进度 + 绿/黄/红三段（100%→50%→20%）、剩余 10s 叠加音乐层、5s 心跳与屏幕红边脉冲、3s 每秒升大二度；到点后先播约 1.5s 鼓点再触发揭晓事件；支持 5–120s 配置、读题缓冲 0.3–0.5s、暂停与“无计时（准确度）模式”。
- [high]（播放运行时）即时反馈 Juice 套件：在 quizView 的正确/错误态与 effectView 上接入统一反馈管线——选项按下 0.9/80ms 回弹、答对绿闪 + 对勾弹簧 300ms + 粒子 8–14 颗 + 浮字“+867”飞向总分牌 + 分数滚动 600ms、答错左右抖 120ms 且柔和音（不罚分、可重试）；复用并扩展 pixiPools 做对象池；按事件分级（单题/连击/整轮/冠军）控制特效规模，震屏只在连对≥3、全班答对、夺冠等事件启用（trauma²，最大 18px，衰减 1.6/s）；接入 src/runtime/accessibility.ts 现有的 prefersReducedMotion() 做降级（关震屏/缩放，保留颜色/文字）。
- [high]（播放运行时）题间排行榜与结算颁奖台：新增排行榜/颁奖组件，题间显示前 5 名 + “我的名次 + 距上一名 X 分”，用 FLIP 做排名换位 + 升降箭头；结算页从第 10 名（或参战人数）往上逐名揭晓（自动 150–250ms/名或主持人手动“下一位”），前三名按 3→2→1 颁奖台升起 + 彩带/光柱 + 音效；默认不公开后段分数，教师可切“隐藏排行榜 / 匿名 / 团队榜 / 进步榜”。
- [high]（声音）Web Audio 合成音效库（零资源、可离线导出）：用单个 AudioContext（首次用户手势后创建）现场合成 tick（80ms、1Hz）、最后 3 秒升调（C5→D5→E5）、正确（C5→G5，250ms）、错误（C5→B4，200ms、约 70% 音量）、连击、揭晓鼓点、颁奖号角、过关四音（261/329/392/523Hz，间隔 150ms，总 800ms）、失败柔和低音；用 25ms 定时器 + 100ms 预排窗口调度；扩展 src/runtime/player.ts 的静音为 SFX/BGM 分轨（BGM 默认 30%、讲解/语音时 duck 到 0），新增 sfx 动作或由竞答层自动触发；导出 HTML 时内联同一段合成代码。
- [high]（编辑器）编辑器新增「竞答模式」配置页签（课件级 + 页面级）：计分公式（速度衰减 1000→500 / 固定 1000 / 不积分）、每题时长 5–120s 与默认值、连击起始与上限、双倍题标记（指定题号或每 N 题）、道具开关与数量（默认 3/局、可逐个关闭）、队伍数 2–4、公开榜人数（3/5/10/隐藏）、是否允许重答错题、是否启用音效/震动/震屏、是否启用“无设备大屏模式”。所有配置写入 project schema 并给默认值，老师可 1 分钟内套用到现有 20 套模板。
- [high]（模板）把 11 套教学课件升级为“讲解→竞答→复盘”三幕关卡链：在光合作用、勾股定理、水循环、凸透镜成像、酸碱中和、分数入门、丝绸之路、山居秋暝等模板中，在关键概念后插入 4–6 题快问快答（带计时环、连击、分数、即时反馈）；用现有 progress 节点做“关卡进度/班级能量条”或题目推进；保留“教师讲解模式（不计分）”一键切换。先做 2–3 套当样板，验证节奏后再批量复制。
- [medium]（模板）新增 4 个可复用“玩法页模板”：① 大屏经典竞答（单机、无学生设备）；② 团队对战（红蓝 2–4 队、轮流或同时作答、按平均分计）；③ 生存淘汰（3 条命、错 3 次转观战）；④ 竞速赛道（每题推进里程条、先到终点胜）。复用现有 pageTemplates / helpers 与 48 个动画预设，让老师能从任意一套教学内容一键“套玩法”。
- [medium]（播放运行时）无设备·大屏模式（Unplugged）：参照 Baamboozle 的 8–48 格编号题板 + 轮流选格 + 老师用键盘 OK/Oops 判定；参照 Kahoot Unplugged 的全班口头讨论后由老师点选答案；支持空格/Enter/←→ 快捷键、全场 10–20s 计时、题板翻格开箱动画。纯离线、只需一台投影电脑，覆盖没有手机或禁止用手机的课堂。
- [medium]（播放运行时）道具与反超机制（可选层）：每局 3 个一次性道具（2X、50-50、Time Freeze、Immunity、Double Jeopardy、Gift），学生端底部图标条点选即用并二次确认；答对后按概率触发“宝箱”随机事件（+10~+100、×2、×3、偷 10%/25%、掉 10%/25%、互换、空箱），遵守保底与上限（落后 50% 概率 50%、领先者 30%，单次影响 ≤ 总分 15%，关键题禁用），教师可整体禁用。
- [medium]（导出）离线导出与本地落盘：导出单 HTML 时把竞答层、合成音效、粒子与排行榜全部内联（不引入外链依赖）；排行榜与每题作答记录写 localStorage，结算页支持打印与下载 CSV；单机大屏即为完整玩法，多端联机只做可选增强（若做，主机权威计时、状态可 sessionStorage 恢复、重连与昵称过滤）。
- [medium]（UX/课堂）结算复盘与课堂控制：正确率 <50% 的题标红“建议再讲解”，展示每题选项分布柱；个人报告（正确率、平均用时、最长连对、击败%）+ 错题“回看讲解”按钮直接 gotoPage 到对应讲解页；“再玩一次”保留名单只重置分数；提供主持人控制条（暂停 / 跳过 / 重播揭晓 / 隐藏排行榜 / 一键静音），并保证色盲双编码（颜色+形状+文字）、可关计时与音效。
- [low]（模板）模板元信息标注“建议玩法 / 时长 / 题数 / 人数”：在 src/templates 的 meta 与模板封面页标注该模板适合“5 分钟热身（准确度模式）”“8–10 分钟团队赛”还是“无设备大屏”，并在编辑器模板库按玩法筛选；同时内置 1–2 个“课型预设”（热身→主体→复盘）帮助老师按课堂节奏直接开玩。

#### 来源

- [Kahoot! Support — How points work（计分公式）](https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work)
- [Kahoot! Support — (Playbook) Use Kahoot! for an event…（题量/计时/双倍分建议）](https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event)
- [Kahoot! 幫助中心（繁中）— 你的連勝紀錄是多少？](https://support.kahoot.com/hc/zh-tw/articles/41375862115347-%E4%BD%A0%E7%9A%84%E9%80%A3%E5%8B%9D%E7%B4%80%E9%8C%84%E6%98%AF%E5%A4%9A%E5%B0%91)
- [Mission.io — Kahoot Games: Every Mode Ranked by What It Teaches](https://mission.io/blog/kahoot-game-modes)
- [Wayground (Quizizz) 官方帮助 — Power-Ups & Their Types](https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types)
- [Buku Panduan Penggunaan Quizizz（旧版计分 600+400 / 连击阶梯）](https://fliphtml5.com/xtjzv/jocg/Buku_Panduan_Penggunaan_Quizizz/74/)
- [EngSoEasy — Quizizz 中文使用观察](https://engsoeasy.com/sites/quizizz-2.html)
- [Blooket Help — Blooket Game Mode Previews](https://help.blooket.com/hc/en-us/articles/31616660563479-Blooket-Game-Mode-Previews)
- [Blooket Help — Game Overview: Gold Quest](https://help.blooket.com/hc/en-us/articles/42100784373655-Game-Overview-Gold-Quest)
- [Blooket App — All Blooket Game Modes Explained](https://blooketapp.com/blooket-game-modes-explained/)
- [Blooket App — Gold Quest: How it Works + Classroom Tips](https://blooketapp.com/blooket-gold-quest-game-mode/)
- [Blooket Fandom — Gold Quest（宝箱清单，概率非官方）](https://blooket.fandom.com/wiki/Gold_Quest)
- [Gimkit Info — All Gimkit Game Modes Explained](https://gimkitinfo.com/gimkit-game-modes/)
- [Gimkit Info — Gimkit Snowbrawl: Rules, Tips & Winning Strategies](https://gimkitinfo.com/gimkit-snowbrawl/)
- [Gimkit Wiki — Tycoon（升级价格表）](https://gimkit.wiki/wiki/Tycoon)
- [Gimkit Join — Gimkit Game Modes（28 种模式与人数上限）](https://gimkitjoin.uk/gimkit-game-modes/)
- [Wordwall Help — How to create a Gameshow quiz activity](https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity)
- [Wordwall — Features（模板数与一键切换）](https://wordwall.net/features)
- [Baamboozle Blog — Everything You Need to Know About Baamboozle Power-Ups](https://blog.baamboozle.com/baamboozle-power-ups/)
- [Mentimeter Help — How to create a Quiz Competition](https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition)
- [Mentimeter Help — How to host the Quiz Competition](https://help.mentimeter.com/en/articles/4305015-how-to-host-the-quiz-competition)
- [AhaSlides Docs — Using the Themed Leaderboard slide](https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide)
- [QuizRush（GitHub，中文开源课堂竞答：玩法/公式/反馈/音效参数）](https://github.com/mattsue1003/quiz-rush)
- [en-games-1（GitHub，中文大屏课堂竞答：连击/拔河/彩带）](https://github.com/leelynnjaytop/en-games-1)
- [Duolingo Blog — You're on fire! Or, how we brought the streak milestone to life](https://blog.duolingo.com/streak-milestone-design-animation/)
- [优设 — 多邻国产品设计万字拆解（中文实践）](https://www.uisdc.com/duolinguo)
- [hit-juice SKILL（中文，震屏/顿帧/粒子调参表，兼容 PixiJS）](https://raw.githubusercontent.com/hashgraph-online/awesome-codex-plugins/main/plugins/gdfsdjj145/awesome-game-skill/skills/hit-juice/SKILL.zh-CN.md)
- [game-juice — engines/web.md（PixiJS 震屏/hit-stop 实现参考）](https://github.com/m4bwav/game-juice/blob/e789958ab3697a19ecc92ca6f05d39be499de00e/skills/juice-scan/references/engines/web.md)
- [kidGames ART_PLAN（Web Audio 合成音效精确参数）](https://git.beatherecord.com/yan/kidGames/raw/commit/627921f8a4b48a3efcb8e6819efa7da6d0b651fe/wiki/ART_PLAN.md)
- [Web Audio API — Perfect Timing and Latency（Boris Smus）](https://webaudioapi.com/book/Web_Audio_API_Boris_Smus_html/ch02.html)
- [IRCAM — Web Audio Timing and Scheduling（lookahead 调度）](https://ircam-ismm.github.io/webaudio-tutorials/scheduling/timing-and-scheduling.html)
- [ACM — The Challenges of Using Kahoot! in Teaching and Learning in Higher Education – A Systematic Review](https://dl.acm.org/doi/fullHtml/10.1145/3568739.3568753)
- [ACM — Subconscious Effects of Sound in Games（含 Kahoot 声音四条件研究综述）](https://acm-stag.literatumonline.com/doi/pdf/10.1145/3491102.3517581?download=true)
- [ScienceDirect — Gamified Formative Assessment in a First-Year Medical Morphology Course: Qualitative Study](https://www.sciencedirect.com/org/science/article/pii/S2292949526002439)
- [Zenodo — "I'm probably not even going to think about the questions"](https://www.zenodo.org/records/22068970)
- [Jurnal Unitri — Dinamika Resiliensi Matematis Mahasiswa (Wordwall & Quizizz)](https://jurnal.unitri.ac.id/index.php/inteligensi/article/view/8123)
- [LihFolk Vault — Reward Moments and Celebrations（奖励分级与节奏拆解）](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/47%20Game%20Feel%20and%20Juice/Reward%20Moments%20and%20Celebrations.md)
- [PixiJS Skills — pixijs-scene-particle-container（v8 粒子容器）](https://github.com/pixijs/pixijs-skills/blob/83760c6f53462ca9cecd68055041f5a8c94758ce/skills/pixijs-scene-particle-container/SKILL.md)

### 5. 微交互与游戏手感（Juice / Game Feel）

**核心结论**：本维度聚焦 Juice / Game Feel（微交互与游戏手感），交叉核实了英文一手演讲与综述（Juice it or lose it、The Art of Screenshake、樱井政博 Hit Stop、Pichlmair & Johansen 2021 综述、GameAnim 12 原则）、可调参考实现（Phaser Feel pack、PixelArtVFX Sandbox、debuff juice、gamedev-skills）、动效/人因/无障碍标准（Material 3 时长令牌、Nielsen 响应阈值、WCAG 2.3.1、ITU-R BT.1359-1）以及中文行业实践（GameRes/网易打击感、洛奈的命中反馈时序预算、学科网互动课件）。核心结论：从“像 PPT”变成“像游戏”的关键不是堆更多入场动画，而是建立一套按事件分档、跨通道同步、可关闭可降级的手感系统——在 0-100ms 内同时触发挤压回弹、定向粒子、飘字、短促震屏/推镜、可选顿帧与合成音效，并让反馈服务于“后果可读 + 学习闭环”。代码检查显示：当前 48 个动画预设的入场多为 520-900ms easeOutCubic，模板延迟链最高约 1.74s，答题/排序判定后只改颜色与文字，缺少顿帧、震屏、粒子、飘字与音效总线；建议先落地 FeedbackDirector + 三档配方 + WebAudio 内联音效，再改造模板。相关文件：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/animationPresets.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/animator.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/quizView.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/sortableView.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/accessibility.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/photosynthesis.ts。

#### 关键发现

- **手感不是特效清单，而是控制—空间—打磨三层；juice 必须服务于后果可读性**：Swink 将 Game Feel 定义为“real-time control of virtual objects in a simulated space, with interactions emphasized by polish”；Pichlmair 与 Johansen（2021，综述 200+ 来源）把 polish 拆成 tuning（物理参数）、juicing（放大反馈）、streamlining（输入宽容/意图解释），并指出 juice 是“反馈远大于输入”的放大，机械上并非必需但让互动更有分量。关键边界：过度 juice 会让真实机制难以解码；Kao 的大规模研究显示中等/高 juiciness 在体验、内在动机、游玩时长与表现上优于极端和为零。对帧演工坊：每次答对/答错都应让后果在 100ms 内跨通道可感，但正确区域、解释文字与下一步必须始终清晰。（来源：https://ar5iv.labs.arxiv.org/html/2011.09201 , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough-）
- **经典两讲的可复用方法：逐项叠加、按事件分级、留开关对比**：Juice it or lose it（Jonasson & Purho，2012）在 Breakout 克隆上逐项加入缓动、squash & stretch、粒子、屏幕震动、音效与颜色，追求“maximum output for minimum input”；The Art of Screenshake（Nijman / Vlambeer，2013）对刻意做闷的横版射击做了约 30 项微调：降低敌人血量、更大更快子弹、枪口闪光、命中停顿（sleep/pause on hit）、敌人击退、镜头 lerp/look-ahead、开火反方向镜头 kick、震屏、永久残骸/弹壳、33% 概率敌人死亡爆炸、低音增强 SFX、慢动作等。Game Developer 的报道确认了两讲的核心主张与 33% 随机爆炸等细节，但未给出完整参数表；流传的具体数值多来自后继实现。落地时应学“逐项添加 + 每项可关 + 对比测试”，而不是一次堆满。（来源：https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough- , https://www.youtube.com/watch?v=Fy0aCDmgnxg , https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games , https://www.youtube.com/watch?v=AJdEqssNZ-U , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **时间尺度要短：微交互 50–200ms、组件转场 250–400ms、大转场 450–600ms**：Material 3 时长令牌：short1–4 = 50/100/150/200ms，medium1–4 = 250/300/350/400ms，long1–4 = 450/500/550/600ms，extra-long1–4 = 700/800/900/1000ms；Nielsen 的 0.1s 是“感觉系统即时响应”的阈值。游戏手感更短：squash & stretch 回弹 0.18–0.25s、pop 0.15–0.2s、hit stop 0.04–0.15s、shake 0.1–0.4s（≤0.5s 消失）、zoom punch 0.1–0.25s。对照帧演工坊：入场预设 520–900ms（fadeIn 520ms、riseIn 560ms、bounceIn 880ms、bounce-entrance 900ms），模板延迟链最高到 960–1740ms，点击 pop 420ms、强调 pop 560ms、shake 540ms、页转场 480ms——整体偏“PPT 入场”，应压缩并改用 40–80ms stagger。（来源：https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html , https://m3.material.io/styles/motion/easing-and-duration/tokens-specs , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://debuff.jp/docs/game-feel , https://phaser.io/packs/feel/api , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **Hit Stop（命中停顿）是最强效也最需克制的通道：日常 40–100ms，硬上限约 150ms**：分级参考：轻击 2–3 帧/33–50ms（部分体系 1–2 帧/17–33ms），中击 3–4 帧/50–67ms，重击 5–8 帧/83–133ms，暴击/破防 8–12 帧/133–200ms；默认值 60–90ms（Phaser 0.08s、debuff 0.06s、gamedev-skills 0.08s）。网易认为一般 ≤0.3s 可接受，但长顿帧会拖累整体印象；洛奈建议顿帧不超过动作周期的 40%，并指出超过约 250ms 会被误读为掉帧。实现：以毫秒定义并按帧率换算（3 帧在 30/60/90/120fps 分别为 100/50/33.33/25ms）；同一目标重叠命中取最长 deadline，不累加；震屏与 UI 使用真实时间；顿帧期间音频不随 timeScale 变慢，需保持短促或同步降调。（来源：https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://debuff.jp/docs/game-feel , https://phaser.io/packs/feel/api , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://api.academy.163.com/course/careerArticle?course=324&isMaster=0 , https://blog.lonae.com/posts/2026-L0BdaD , https://pixelartvfx.com/game-feel/）
- **震屏与镜头冲击：trauma 平方模型 + 快速推拉；只动场景层，不动 HUD/文字**：推荐 Eiserloh 的 trauma 模型：trauma∈[0,1] 累加并 clamp，偏移 = maxOffset × trauma²，线性衰减 1.2–2.5/s（全量约 0.4–0.8s 归零）；默认 maxOffset 8–18px、strength 0.7。分档：轻 0.10–0.20 / 2–5px / 100–200ms / 20–30Hz；中 0.30–0.50 / 5–10px / 200–400ms / 15–20Hz；重 0.70–1.00 / 10–20px / 400–600ms / 10–15Hz；PixelArtVFX 另一套为 3/6/14px、44/34/22Hz、decay 14/9/5 per s。用 sin/Perlin 平滑噪声而非逐帧 random；方向沿受力方向或垂直于受击轴；旋转 ≤1°；1080p 投影下 2–6px 就足够；HUD/文字不参与。镜头冲击：Phaser zoomPunch 默认 0.1（10%）/0.25s，DMC5 Exceed 参考 1.1×/0.3s；GameRes 指出单纯放大无效，关键是“由静到动”的快速推拉。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://phaser.io/packs/feel/api , https://pixelartvfx.com/game-feel/ , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://debuff.jp/docs/game-feel , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.gameres.com/771894.html）
- **缩放回弹、飘字与粒子：定向、限量、合并、对象池，宁少勿糊**：Squash & stretch：幅度 10–30%（0.15 轻微 / 0.30 标准 / 0.60 仅卡通团块）；回弹 0.18–0.25s，用 easeOutBack/outBounce/elastic；pop 示例 scale 1.25×0.8 → 1 over 0.18s；落地 outBounce 0.3s。保持体积、缩放视觉子节点、不缩放碰撞/热区、支点放底部或中心。飘字：存活 600–900ms，上浮 40–150px（一般 40–60px，暴击 80–150px），最后 30% 淡出；暴击字号 1.5–1.6× 且 1.6→1 over 0.15s；合并窗口 60–150ms，可把 11 个同时飘字（占屏 28.5%）压到 1 个（2.6%），max_visible 12。粒子：轻 6–8、中 10–20、重 30–40、暴击 50–100，寿命 0.2–0.6s、速度 200–400px/s，沿受力方向锥形发射，否则像彩纸；必须对象池。（来源：https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://blog.lonae.com/posts/2026-L0BdaD , https://api.academy.163.com/course/careerArticle?course=324&isMaster=0 , https://pixelartvfx.com/game-feel/ , https://gamesbyai.win/guides/game-feel-with-ai/ , https://debuff.jp/docs/game-feel , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **预备动作与跟随/重叠动作：输入仍要在 100ms 内响应，但结果可以“先蓄力再弹出”**：Disney 12 原则在游戏中的映射：anticipation 是蓄力/前摇（蹲下再跳、收臂再出拳），对敌人/NPC 是 telegraph，应更长以保证可读；follow-through/overlapping action 是主体停下后服饰、手臂、镜头继续跟随，并应在动画结束前把控制权还给玩家。对交互组件：按下先以 4–6% 反向缩放或 4–8px 反向位移蓄力 60–100ms，再在 120–200ms 内弹出，随后 180–250ms 回弹；页内元素用 40–80ms stagger 形成重叠。注意度：预备动作不能推迟输入反馈，NN 的 0.1s 内必须已有可见响应（可与蓄力重叠），否则学生会觉得按钮“不灵”。（来源：https://www.gameanim.com/2019/05/15/the-12-principles-of-animation-in-video-games/ , https://www.gameres.com/771894.html , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://gamesbyai.win/guides/game-feel-with-ai/ , https://debuff.jp/docs/game-feel）
- **音效是离线课件性价比最高的一层：50–300ms 短音、±5–10% 变调、同一帧触发**：音画同步窗口很窄：ITU-R BT.1359-1 可察觉阈值约 +45ms（声先于画）到 −125ms（声滞后于画），可接受约 +90/−185ms；EBU R37 为 +40/−60ms；Steinmetz 认为 ±80ms 内可接受；相关研究还发现声音提前比滞后更烦人。实践：SFX 时长 100–500ms（基础命中 0.1–0.3s），同一事件与视觉同帧或 ≤45ms 内触发；音高随机 ±5–10% 防重复疲劳；连击每 5 次 +1 半音，暴击叠 +12 半音层，重击加 <100Hz 低频；并发 SFX ≤6，voice cap 16–32。独立 HTML 可用 WebAudio 合成并内联，避免外链丢失与解码延迟；首次用户手势解锁 AudioContext。（来源：https://ar5iv.labs.arxiv.org/html/2212.01686 , https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-F.pdf , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://blog.lonae.com/posts/2026-L0BdaD , https://gamesbyai.win/guides/game-feel-with-ai/ , https://www.nngroup.com/articles/response-times-3-important-limits/）
- **无障碍与安全：闪白 ≤3 次/秒，减少动态要真降通道，结果仍可读**：WCAG 2.3.1：任意 1 秒内一般闪光和/或红闪不超过 3 次，或同时闪烁面积 ≤0.006 sr（约 10° 视野的 25%，1024×768 参考屏下约 341×256px）；“一般闪光”指相对亮度变化 ≥10% 且较暗状态低于 0.80；饱和红更敏感。帧演工坊已有 prefers-reduced-motion 监听（src/runtime/accessibility.ts），应扩展为独立设置：震屏强度 0–100%（默认约 70%，reduced motion 时降到 0 或 1/4）、减少闪光（改用描边/着色）、减少镜头运动、关闭音效；所有通道都关闭后，对错、分数、下一步仍须可读。降级顺序：闪白/粒子 → 震屏幅度 → 音效层次 → 顿帧最后；目标 60fps，低端机先砍纯视觉增益。（来源：https://www.w3.org/TR/2016/NOTE-UNDERSTANDING-WCAG20-20161007/seizure-does-not-violate.html , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://debuff.jp/docs/game-feel , https://gamesbyai.win/guides/game-feel-with-ai/ , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://blog.lonae.com/posts/2026-L0BdaD）
- **课堂场景：juice 只负责“感觉到”，学习闭环负责“学会了”**：中文互动课件实践给出设计公式“目标知识 → 操作动作 → 即时反馈 → 规律显现”，并区分三层反馈：即时层（对错/星级/音效）、诊断层（典型错例，如误以为两边之和等于第三边能围成三角形）、补偿层（按正确率分层重讲/推送同类题）；建议连错三次弹出“回看演示”。文章把“只做点击播放、只做开场小游戏、课中无探究、课后无反馈”列为“假热闹”失分点，并强调动画只做三件事：把静态概念变连续过程、把空间结构变可旋转视角、把文本/历史情境变可进入场景。Hattie 反馈效应量约 0.70–0.79（高于 0.40 门槛），但反馈时机（即时/延迟）研究结论不一致；因此应该用 juice 强化“即时层”，用解释、回看、同类题完成“诊断/补偿层”，而不是只加星星和音效。（来源：https://about.xkw.com/new-detail/1146357 , https://education.ky.gov/curriculum/standards/kyacadstand/Documents/EBIP_6_Feedback.pdf , https://ar5iv.labs.arxiv.org/html/2011.09201）
- **帧演工坊现状：不是缺预设数量，而是缺“事件 → 多通道配方”的反馈总线**：代码检查：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/animationPresets.ts 共 48 个预设，已覆盖 pop/shake/pulse/flash/rubber-band/heartbeat/counterUp/typewriter/drawLine/chartReveal 等，但都是“节点级、单个预设级”；入场多为 520–900ms easeOutCubic，强调 pop 560ms、shake 540ms（linear）；.../src/templates/photosynthesis.ts 的入场延迟链有 0→240→540→960→1740ms；.../src/runtime/quizView.ts、sortableView.ts、fillBlankView.ts、matchingView.ts 在判定后只改颜色、边框与文字，没有振动、缩放、粒子、飘字、镜头或音效；.../src/runtime/animator.ts 已有统一求值/时间线与 reducedMotion 开关，是挂 FeedbackDirector 的天然位置。也就是说，已有“画布动效”，缺的是“事件驱动的短反馈编排”。（来源：https://phaser.io/packs/feel/api , https://pixelartvfx.com/game-feel/ , https://debuff.jp/docs/game-feel , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://gamesbyai.win/guides/game-feel-with-ai/）

#### 代表案例

- **Juice it or lose it（Martin Jonasson & Petri Purho，2012）**（https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough-）：2012 年 Nordic Game Jam / GDC Europe 的经典演讲（约 16 分钟），现场把一个平淡的 Breakout 克隆逐项加料，在不改规则的前提下证明“响应性”可以被设计出来。
  - 机制：用缓动/补间替代线性运动
  - 机制：挤压拉伸（squash & stretch）
  - 机制：粒子与碎屑
  - 机制：屏幕震动
  - 机制：音效（成功/失败区分、材质感、音高）
  - 机制：颜色区分与分数滚动
  - 机制：逐项叠加、每项可开关对比
  - 备注：Game Developer 的报道只给出“最大输出/最小输入”的理念与感官通道（听觉/视觉），没有官方数值表；YouTube 上有完整演讲录像。后继教程常引用 0.2s 补间、10px 震屏等值，应视为社区复现值而非演讲原文。方法论最值得移植：先做基线，再一次只加一种反馈并对比。
- **The Art of Screenshake（Jan Willem Nijman / Vlambeer，2013）**（https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games）：Nijman 在 Control Conference Amsterdam（INDIGO Classes）的演讲，对刻意做得很“闷”的横版射击做约 30 处微调，逐项展示动作游戏手感如何被建立；Game Developer 报道称演讲约 45 分钟。
  - 机制：降低敌人血量、提高射击频率、增加敌人数量
  - 机制：更大/更快子弹、枪口闪光、弹道拖尾
  - 机制：命中停顿（sleep/pause on hit）与受击白闪动画
  - 机制：敌人击退、玩家/枪械后坐力
  - 机制：镜头 lerp、look-ahead 与开火反方向镜头 kick
  - 机制：屏幕震动（与枪口方向相反的轻微震动）
  - 机制：永久残骸/弹壳/烟雾、33% 概率敌人死亡爆炸
  - 机制：低音增强 SFX 与慢动作
  - 备注：报道确认了“约 30 项微调”、反向震屏和 33% 随机爆炸；完整清单来自演讲整理。核心启示：手感是很多小改动的叠加与节奏，不是单个大特效；每项改动很便宜，但需要按事件频率与强度分层。
- **Super Smash Bros. / 樱井政博：Stop for Big Moments（Hit Stop / Boss Stop）**（https://automaton-media.com/en/news/20220824-15208/）：《任天堂明星大乱斗》创作者樱井政博在《Masahiro Sakurai on Creating Games》中讲解的“命中停顿/重要时刻停顿”，并用开发画面并排对比有/无顿帧的效果；他还提出“Boss Stop”（击破 Boss 时冻结画面）这一术语。
  - 机制：命中瞬间冻结攻防双方数帧，强化打击重量
  - 机制：关键击杀/ Boss 击破时全屏停顿
  - 机制：在 Smash 系列中大量、分级使用
  - 机制：通过并排对比说明“顿帧”与动作节奏的关系
  - 备注：这是把 hit stop 当作通用演出语法最直观的案例；具体帧数必须按动作周期和反馈层级调，格斗游戏常见的 5–15 帧不能直接照搬到课堂答题，建议只在重事件使用 60–100ms，并保持动作周期占比 ≤40%。
- **动作游戏反馈基准：Devil May Cry 5 / Celeste / Hades / Enter the Gungeon**（https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md）：raduacg/game-mechanics-optimizations 对多款动作游戏做的逐帧拆解汇总，可用于感性地校准不同强度事件该配多少顿帧、震屏、粒子与镜头缩放。
  - 机制：DMC5 普攻：4 帧/67ms 顿帧、±8px 震屏、20–40 粒子；Exceed：8 帧/133ms、±15px、100 粒子、1.1× 缩放 0.3s、闪白 0.2s；完美格挡：12 帧/200ms、0.25× 慢动作 0.5s
  - 机制：Celeste 冲刺：2 帧/33ms、5 个残影 0.3s、15–20 粒子、±3px 震屏
  - 机制：Hades 普攻：3 帧顿帧、±5px 垂直于受击方向的震屏、10–15 火花
  - 机制：Enter the Gungeon 开火：5–10px 后坐 0.1s、±2–5px 震屏、3 帧枪口火光、弹壳 0.5s
  - 机制：每个动作 3–5 层反馈叠加，目标 60fps
  - 备注：这些是社区拆解值而非官方源码，但量级有参考意义：普通事件约 2–4 帧/2–8px/10–20 粒子，大事件约 8–12 帧/15px/100 粒子。课堂投影建议再下调：普通 2–3 帧/2–4px/6–12 粒子，大事件 60–100ms/4–6px/20–40 粒子。
- **Phaser 3 game feel pack（Web 运行时参考实现）**（https://phaser.io/packs/feel/api）：Phaser 生态的 game feel 扩展包 API，把 shake/trauma、hitstop、slowMotion、zoomPunch、flash 封装成带默认值的调用；其内核相机思路与 PixiJS 课件运行时接近。
  - 机制：hitstop 默认 0.08s，重叠调用保留更长的剩余时间
  - 机制：shake 默认 power 6 / 0.3s；addTrauma 默认 0.3，traumaPower 18px、decay 2.5/s、exponent 2
  - 机制：zoomPunch 默认 0.1（10%）/ 0.25s，二次缓出
  - 机制：slowMotion 默认 0.3×/0.5s，rampOut 0.25s
  - 机制：flash 默认白色 / 0.25s / alpha 1
  - 备注：可直接作为“标准档”参数起点；需要注意其未覆盖的部分：HUD 不震、reduced-motion 降级、粒子并发上限、全局配置与课堂投影缩小倍数。
- **PixelArtVFX Game Feel Sandbox（三档预设与代码导出）**（https://pixelartvfx.com/game-feel/）：可在线拖动滑杆、实时预览并导出 Godot/Unity/Phaser 代码的 Game Feel 沙盒，提供 Subtle / Crisp / Heavy 三档预设与每通道常用范围。
  - 机制：hit stop：40 / 70 / 160ms（轻 30–60ms、重 100–200ms）
  - 机制：shake：3 / 6 / 14px，decay 14 / 9 / 5 per s，frequency 44 / 34 / 22Hz
  - 机制：hit flash：1 / 2 / 5 帧（白→黄，超过 6 帧会像色偏）
  - 机制：knockback：110 / 240 / 520px/s，damping 12 / 7 / 4.5
  - 机制：squash：0.15 / 0.30 / 0.60；sparks：8 / 18 / 40
  - 机制：建议按 60fps 帧数表换算（1/2/3/4/6/9/12/18 帧 = 17/33/50/67/100/150/200/300ms）
  - 备注：作者明确说明这些是动作游戏实践默认值而非研究结论；非常适合快速搭“三档预设”，但要按课堂场景整体下调一档（例如震屏 3–6px、粒子 8–18）。
- **Material Design 3 动效时长令牌**（https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html）：Material Design 3 的动效令牌体系，定义 UI 微交互、组件转场、全屏转场与环境动效的时长和缓动曲线。
  - 机制：short1–4：50 / 100 / 150 / 200ms
  - 机制：medium1–4：250 / 300 / 350 / 400ms
  - 机制：long1–4：450 / 500 / 550 / 600ms
  - 机制：extra-long1–4：700 / 800 / 900 / 1000ms
  - 机制：emphasized (0.2,0,0,1)、emphasized decelerate (0.05,0.7,0.1,1)、emphasized accelerate (0.3,0,0.8,0.15)；standard 系列用于小/工具型转场
  - 机制：M3 Expressive 正转向 spring 物理模型
  - 备注：这不是游戏手感资料，但为“页面与组件转场时长”提供权威锚点：课件微交互应落在 50–200ms，页内组件 250–400ms，页转场 260–400ms，环境循环 700–1000ms+；当前 480ms 页转场和 520–900ms 入场偏长。
- **学科网：公开课/赛课场景的 AI 互动课件实践**（https://about.xkw.com/new-detail/1146357）：国内一线教学实践文章，总结互动课件的设计公式、三层反馈、动画该做什么与“假热闹”失分点；虽非游戏手感参数文档，却给出了课堂里 juice 的边界。
  - 机制：设计公式：目标知识 → 操作动作 → 即时反馈 → 规律显现
  - 机制：三层反馈：即时层（对错/星级/音效）+ 诊断层（典型错例）+ 补偿层（分层重讲/同类题）
  - 机制：连错三次弹出“回看演示”
  - 机制：动画只做三件事：静态概念变连续过程、空间结构变可旋转视角、文本/历史情境变可进入场景
  - 机制：交互手段：拖拽建模、滑块控变量、随机对战、虚拟实验
  - 备注：文章明确把“只做点击播放、只做开场小游戏、课中无探究、课后无反馈”列为“假热闹”与技术堆砌；提示我们：手感反馈必须集中在最能证明学生学会的节点，且必须与解释、回看、同类题联动。

#### 可执行参数与节奏经验

- **事件分级与通道预算（轻/中/重）**：统一四档配方：轻（悬停、翻页、标签切换）trauma 0.10–0.20、顿帧 0、粒子 0–4、仅 tick/轻音；中（答对、拖拽吸附、滑块达标）trauma 0.30–0.50、顿帧 40–60ms、粒子 6–12、1–2 帧描边/着色、pop 音；重（整题完成、挑战成功、关键发现）trauma 0.70–1.00、顿帧 100–150ms、粒子 20–40、2–5 帧闪白/着色、1.05–1.08× 推镜、1.5× 飘字、上行音效。每事件 1 主通道 + 2–3 辅通道，总通道数 ≤4–5；常规悬停给 0–轻档。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://pixelartvfx.com/game-feel/ , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://phaser.io/packs/feel/api）
- **顿帧 Hit Stop 时长、上限与实现**：按 60fps 设计、以毫秒存储：轻 0–2 帧（0–33ms）、中 3–4 帧（50–67ms）、重 5–8 帧（83–133ms）、暴击/关键 8–12 帧（133–200ms）；默认 60–90ms（Phaser 0.08s、debuff 0.06s、gamedev-skills 0.08s）；硬上限 150ms，极端不超过 300ms，且占动作周期 ≤40%；同一目标重叠命中取最长 deadline 而非累加；顿帧期间震屏/UI 走真实时间；用 performance.now() 时间戳实现并确保退出/切页时恢复。（来源：https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://debuff.jp/docs/game-feel , https://phaser.io/packs/feel/api , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://api.academy.163.com/course/careerArticle?course=324&isMaster=0 , https://blog.lonae.com/posts/2026-L0BdaD , https://pixelartvfx.com/game-feel/）
- **震屏 trauma 模型与分档**：trauma∈[0,1] 累加并 clamp；偏移 = maxOffset × trauma²；线性衰减 1.2–2.5/s（推荐 1.5–2.5/s）；课堂投影建议 maxOffset 4–6px（1080p 的 0.2%–0.6%，不超过 8px）；轻 100–200ms、中 200–400ms、重 400–600ms（≤0.5s 归零）；频率 20–30Hz（轻）→15–20Hz（中）→10–15Hz（重）；方向沿受力/受击方向；用 sin/Perlin 平滑噪声而非逐帧 random；旋转 ≤1°（课堂 ≤0.5°）；只震场景/相机层，HUD、题目文字不震；reduced motion 时幅度降到 1/4 或 0。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://phaser.io/packs/feel/api , https://pixelartvfx.com/game-feel/ , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://debuff.jp/docs/game-feel , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **挤压拉伸与缩放回弹**：幅度 10–30%（0.15 轻微 / 0.30 标准 / 0.60 仅卡通团块）；回弹 0.18–0.25s，easeOutBack/outBounce/elastic；pop：1.25×0.8 → 1×1 over 0.18s；落地：1→0.7→1 over 0.22–0.3s；按钮按下 0.94–0.96× / 80–120ms 后回弹；保持体积；只缩放视觉子节点，碰撞/热区不缩放；支点：卡片用中心、角色/物体用底部；同一节点同时只保留一个缩放回弹并接管旧 tween。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://debuff.jp/docs/game-feel , https://pixelartvfx.com/game-feel/ , https://gamesbyai.win/guides/game-feel-with-ai/ , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md）
- **镜头推拉/缩放冲击（Zoom Punch）**：1.04–1.08×（课堂）/ 1.1×（强事件），150–250ms（推荐 180ms）：先快速放大再缓出回弹；Phaser 默认 0.1（10%）/0.25s，DMC5 参考 1.1×/0.3s；FOV/缩放上限约 +10–12%；只在重事件触发，避免与震屏同方向叠加；GameRes 强调“由静到动”的快速变化才有效，慢速持续推镜无效且易晕；可与 1–2 帧描边/暗角配合收束焦点。（来源：https://phaser.io/packs/feel/api , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://www.gameres.com/771894.html , https://gamesbyai.win/guides/game-feel-with-ai/）
- **飘字/数值弹出与合并**：存活 600–900ms（课堂 700ms）；上浮 40–80px（一般 40–60px，暴击 80–150px）；最后 30% 淡出；弹出缩放 1.6→1 over 0.15s（easeOutBack）；暴击 1.5× 字号/橙金色；合并窗口 60–150ms（同目标重复得分合并成累加值或 ×N）；同屏上限 12；对象池复用；位置在触发物上方，不遮挡解释/选项；字体按小/中/大档位而非无限线性增长。（来源：https://blog.lonae.com/posts/2026-L0BdaD , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://api.academy.163.com/course/careerArticle?course=324&isMaster=0 , https://debuff.jp/docs/game-feel , https://pixelartvfx.com/game-feel/ , https://gamesbyai.win/guides/game-feel-with-ai/）
- **粒子数量、寿命与方向**：正确/普通成功 6–12 粒；中等 10–20 粒；挑战完成 20–40 粒；重事件上限 40–50 粒（游戏暴击 50–100，课堂不建议）；寿命 0.2–0.6s（课堂 0.3–0.5s），速度 200–400px/s；沿受力/反馈方向做锥形或上向喷发，避免无方向均匀爆散（会像彩纸）；用语义色（正确绿/金、错误低饱和橙红）；对象池预分配 32–64 实例；低端先砍粒子。（来源：https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://pixelartvfx.com/game-feel/ , https://blog.lonae.com/posts/2026-L0BdaD , https://debuff.jp/docs/game-feel , https://gamesbyai.win/guides/game-feel-with-ai/）
- **时长与缓动令牌（含帧演工坊对齐）**：UI 微交互 50–200ms（M3 short1–4；hover 180–260ms、pop 150–200ms、按下 80–120ms）；组件/页内转场 250–400ms（页转场建议 260–320ms，当前 480ms）；大转场 450–600ms；环境循环 700–1000ms+。缓动：进入用 emphasized decelerate (0.05,0.7,0.1,1) 或 easeOutCubic；退出用 emphasized accelerate (0.3,0,0.8,0.15)；强调用 easeOutBack/elastic；预备用 easeIn；线性仅用于匀速循环。帧演工坊入场当前 520–900ms、延迟链 960–1740ms：改为单项 200–320ms、stagger 40–80ms、整页主序列 ≤1.2s。（来源：https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html , https://m3.material.io/styles/motion/easing-and-duration/tokens-specs , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://debuff.jp/docs/game-feel , https://gamesbyai.win/guides/game-feel-with-ai/）
- **音效时长、变调与音画同步**：短音 50–300ms（tick 40–60ms、pop 70–100ms、correct 120–180ms、wrong 150ms 柔和下行、star 180–220ms、whoosh 150–200ms）；画面与声音同帧或 ≤45ms；ITU-R BT.1359-1 可察觉窗口约 +45ms 至 −125ms，EBU R37 为 +40/−60ms；音高随机 ±5–10%；连击每 5 次 +1 半音；暴击叠 +12 半音层；重击加 <100Hz 低频；并发 SFX ≤6、voice cap 16–32；WebAudio 合成并内联，首次手势解锁，提供静音/音量记忆。（来源：https://ar5iv.labs.arxiv.org/html/2212.01686 , https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-F.pdf , https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md , https://blog.lonae.com/posts/2026-L0BdaD , https://gamesbyai.win/guides/game-feel-with-ai/ , https://www.nngroup.com/articles/response-times-3-important-limits/）
- **无障碍与安全阈值**：WCAG 2.3.1：任意 1 秒内一般闪光/红闪 ≤3 次，或同时闪烁面积 ≤0.006 sr（约 10° 视野的 25%，1024×768 下约 341×256px）；一般闪光 = 相对亮度变化 ≥10% 且暗态 <0.80；饱和红更敏感。课堂投影默认禁用全屏闪白，改用 1–2 帧描边/着色；设置项：震屏 0–100%、减少闪光、减少镜头运动、关闭音效、跟随系统 prefers-reduced-motion；全部降级后结果仍可读；降级顺序：闪白/粒子 → 震屏幅度 → 音效层次 → 顿帧最后。（来源：https://www.w3.org/TR/2016/NOTE-UNDERSTANDING-WCAG20-20161007/seizure-does-not-violate.html , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://debuff.jp/docs/game-feel , https://gamesbyai.win/guides/game-feel-with-ai/ , https://blog.lonae.com/posts/2026-L0BdaD）
- **帧率、真实时间与延迟预算**：顿帧/震屏/回弹全部用真实时间（performance.now() 派生 dt），避免顿帧冻结时画面停在偏移位置；顿帧以毫秒定义并按帧率换算/保底（30fps 下 3 帧 = 100ms，40ms 目标会变成 33.3ms；低端机建议直接按毫秒计时并允许 1 帧误差）；事件到首反馈目标 ≤16.7ms（1 帧），最迟 ≤45ms；60fps 总输入到呈现延迟约 43.3ms（输入 ≤1 帧 + 逻辑 2ms + 渲染 8ms + 呈现约 1 帧），120fps 约 26.7ms；并发事件 >6 次/秒时合并或降级。（来源：https://blog.lonae.com/posts/2026-L0BdaD , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://gamesbyai.win/guides/game-feel-with-ai/ , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-F.pdf）

#### 常见设计陷阱

- **把“加特效”当“做手感”：全事件、全通道堆满**：Kao 的大规模研究发现中等/高 juiciness 在玩家体验、内在动机与表现上优于极端和为零；GameRes 也指出同一时间最好只有一个视觉焦点，“特效越大越华丽越好”是低级错误；中文实践记录学生“过度关注动画效果和星星、追求速度不审题”。上线前做“关掉测试”：逐个关闭通道，若无人察觉其缺席就删掉；常规悬停/翻页只给小档或零反馈。
- **时长照搬 PPT 或照搬格斗游戏**：帧演工坊当前入场 520–900ms、延迟链到 1740ms，学生会先等动画再读内容；反过来把 DMC5 的 133–200ms 顿帧照搬到每道题，会让课堂节奏被切成卡顿。参照：UI 微交互 50–200ms、页转场 260–400ms、hitstop 40–100ms（硬上限 150ms）；大事件才允许更长的演出。
- **顿帧/震屏/回弹用缩放时间，导致冻结、跳变或卡住**：顿帧若通过全局 timeScale=0 实现，而震屏/UI 用被缩放的时间，会导致震动冻结在半偏移、回弹停在中间、结束后突然跳回；重叠命中若累加会变成 200ms+ 的长冻结。正确做法：镜头/UI 用 unscaled real-time，重叠取最长 deadline，退出/切页复位，音效不随 timeScale 变慢。
- **闪光与频闪安全：连击闪白很容易超过 3 次/秒**：WCAG 2.3.1 限制任意 1 秒内一般闪光/红闪 ≤3 次，或闪面积 ≤0.006 sr；饱和红更敏感。连击/连续答对时“每次闪一下”很容易超限。建议闪白只 1–2 帧/次、同一事件一次、间隔 >333ms，或改用描边/缩放/粒子；提供“减少闪光”开关；课堂投影默认不用全屏闪白。
- **音效不同步与独立 HTML 离线丢音**：独立 HTML 若引用外部音频，离线会静音或延迟；浏览器自动播放策略需首次手势解锁；音画偏差超过 +45ms（声早）或 −125ms（声晚）即可察觉，且声早更烦人。建议 WebAudio 合成短音并内联，事件触发时同帧调用；音频不随顿帧变慢，长顿帧会造成“声画错位”。
- **性能与副作用：每帧 new 粒子、全屏滤镜、缩放污染热区、震屏震到文字**：每次答题新建大量 Pixi 对象/滤镜/全屏后处理会让低端教室电脑掉帧；缩放若作用于节点根容器会改变点击热区/碰撞；震屏若作用于整个舞台会让文字和按钮一起晃动。建议对象池、单次粒子 ≤40、总活跃粒子 ≤200、目标 60fps；缩放用视觉子节点；震屏只作用于场景/相机容器；低端先砍闪白/粒子再降震屏。
- **只有红绿对错，没有诊断与补偿：学生只追星星不审题**：只把颜色从灰变绿/红，学生会把反馈理解为评判而非学习线索；中文实践记录显示游戏化课件可能出现“只追动画和星星、不审题”。应按“即时层（手感）→ 诊断层（错例/解释）→ 补偿层（同类题/回看演示）”组织；连错三次弹出回看演示；错误反馈温和、指向下一步。
- **滥用慢动作/持续推镜/大幅镜头运动：课堂眩晕与节奏拖慢**：慢动作 0.3–0.5× 持续 0.5s 以上、持续推镜或大幅震屏会引发部分学生眩晕并拖慢课堂；游戏里成立是因为玩家在主动操作，课堂投影中观众是被动观看。建议慢动作仅留关键节点（0.3–0.5×、≤0.5s），推镜 1.04–1.08×/150–220ms，震屏 2–6px，并默认尊重 reduced motion。

#### 对帧演工坊的落地建议

- [high]（播放运行时）建立集中式 FeedbackDirector 与四档配方：新建 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/feelPresets.ts 与 .../src/runtime/feedbackDirector.ts，把“事件→通道配方”集中管理，提供 light/medium/heavy/custom 四档与全局强度 0–150%。首批事件：answer-correct、answer-wrong、drag-snap、sort-correct、slider-hit、step-complete、challenge-complete、page-enter；每档写死 trauma、hitstopMs、particles、floatText、flash、zoom、sfxId、duration/easing；统一接口 feel.emit(event, {x, y, nodeId, intensity})，在 quizView、fillBlankView、matchingView、sortableView、sliderView、stepperView 的判定分支调用，替代手写零散反馈。
- [high]（播放运行时）压缩并重排时间尺度：给 PageAnimator 的入场加入 stagger：单元素 200–320ms（保留 easeOutBack/emphasized decelerate），同级元素延迟步进 40–80ms，整页主序列 ≤1.2s；当前 520–900ms 的 fade/rise 预设保留给环境/叙事型元素，主交互元素改用 pop-in（1.06→1，140–180ms）。为关键点击加 60–100ms 预备（先反向 4–6% 缩放或 4–6px 位移）与 180–220ms 跟随回弹；输入响应仍须在 100ms 内发生（预备与响应并行，不排队）。
- [high]（播放运行时）新增独立 JuiceLayer（只作用于场景层，不震 HUD 与文字）：实现 trauma 震屏（maxOffset 4–6px@1080p、decay 2.0/s、exponent 2、sin 30Hz、旋转 ≤0.5°）、zoomPunch（1.05×/180ms）、粒子池（32–64 实例，单次 6–40 粒）与飘字池（12 实例，700ms 上浮 50px，末 30% 淡出，60–150ms 合并窗口）。所有效果使用真实时间 delta，切页/退出立即归零；顿帧只作可选通道（整题/挑战级 60–100ms），用 performance.now() 截止时间实现，不全局改 timeScale，避免影响音效与动画。
- [high]（模板）20 套模板做“主事件”清单与改造：每页挑 1 个能证明学会的交互（光合作用光/暗反应切换、凸透镜滑块、勾股定理拼图、水循环阶段推进、Python 运行结果、火场逃生选择、酸碱中和滴定位移等），主事件用中/大档反馈；装饰元素只保留低幅循环（float/sway，位移 ≤20px）。保留“目标知识→操作动作→即时反馈→规律显现”四拍；每套模板至少 2–3 个关键节点带反馈配方；连错 3 次的题目挂“回看演示”。先试点光合作用（src/templates/photosynthesis.ts）、凸透镜（opticsLens.ts）、勾股定理（pythagoras.ts）3 套，再推广。
- [high]（声音）新建 WebAudio 内联合成音效库 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/sfx.ts：运行时合成 8–10 个短音（tick 40–60ms、pop 70–100ms、correct 两声上行 120–180ms、wrong 温和下行 150ms、star 180–220ms、whoosh 150–200ms、combo 随连击升高、page 过渡 120ms），全部内联、不依赖外链；音高随机 ±5–10%，连击每 5 次 +1 半音；首次 pointerdown/keydown 解锁 AudioContext；默认音量 −12dB，提供总开关与静音记忆；并发上限 6 路，超限丢弃低优先级音效。
- [high]（编辑器）在项目设置与节点属性中增加“手感”分组：全局强度（关/轻/标准/强 = 0/0.5/1/1.5 倍）、跟随系统减少动态、投影模式（震屏减半、禁用闪白）；每个互动节点可选“反馈档位：自动/轻/中/重/自定义”，自定义展开 6 个滑杆（震屏 px、顿帧 ms、粒子数、飘字、闪白帧、缩放/推镜）。增加“预览反馈”按钮：答对一次、答错一次、拖拽吸附一次，直接在当前画布叠加播放；参数写入项目 JSON，导出时随包携带。
- [high]（导出）独立 HTML 导出确保零外链：把 feelPresets、粒子池、飘字池、合成音效与项目手感配置一起内联；导出前估算体积增量（目标 <25KB gzip、代码 <60KB min）；导出时生成降级策略（WebGL 失败、prefers-reduced-motion、hardwareConcurrency≤2 或省电模式 → 关闭闪白与粒子、震屏 50%、保留音效）。导出后自检：事件到首反馈延迟 ≤1 帧、所有计时走真实时间、timeScale 复位、切换页面后池清空。
- [medium]（UX/课堂）把互动后的反馈组织成三层节奏：0–100ms 手感层（音/粒子/飘字/微缩放），100–300ms 结果层（正确/错误文字与解释），300–600ms 下一步层（继续按钮/提示/同类题）；同一题连错三次显示“回看演示”按钮，重播本页关键动画。错误反馈用柔和下行音 + 2–3px 轻推 + 低饱和橙描边；正确反馈用绿/金描边 + 6–12 粒子 + 连击计数；避免红闪与刺耳蜂鸣。同步记录首答正确率、连击与错例，作为教师端诊断层数据。
- [medium]（UX/课堂）提供“课堂投影 / 学生自主探究”双模式与安全开关：投影模式震屏 2–3px、禁用全屏闪白、粒子 8–12、音效音量适中且可一键静音；学生端允许标准/强反馈。设置面板提供“减少动态”“减少闪光”“震屏强度 0–100%”“音效开关”四项，写入 localStorage 并随独立 HTML 生效；验收标准是四项全关后，对错、分数、解释与下一步仍通过文字、颜色、边框与布局清晰可读。
- [medium]（播放运行时）加开发模式可观测面板与预算护栏：每帧显示活跃 tween、粒子/飘字数、音频并发、最近事件的首反馈延迟（目标 ≤16.7ms、最迟 ≤45ms）、顿帧 P50/P95、通道占用占比；每秒事件超过阈值（如 6 次）自动合并/降级；提供“一键关闭全部 juice”和“逐个关闭通道”测试开关，用于上线前删除无感效果。固定 60fps 目标与低端机降级顺序（闪白/粒子→震屏→音效层次→顿帧最后）。
- [medium]（编辑器）给 48 个动画预设加“手感族”标签与推荐场景，并新增 6–8 个 juice 专属预设：pop-back（1.25×0.8→1，180ms easeOutBack）、squash-land（1→0.7→1，220ms easeOutBounce）、stamp（1.4→1，140ms easeOutBack + 2 帧描边）、nudge-x（±6px，120ms）、pulse-ring（环形扩散 300ms）、number-roll（数字滚动 500ms）、confetti-burst（粒子发射器）、focus-push（1.06× 推镜 180ms）；把当前偏长偏淡的 pop 560ms / shake 540ms 降级为旧预设，交互强调默认使用新预设。

#### 来源

- [Game Developer — Video: Is your game 'juicy' enough?（Juice it or lose it 报道）](https://www.gamedeveloper.com/design/video-is-your-game-juicy-enough-)
- [YouTube — Juice it or lose it (Martin Jonasson & Petri Purho, 2012)](https://www.youtube.com/watch?v=Fy0aCDmgnxg)
- [Game Developer — Vlambeer co-founder shares advice on building better action games（The Art of Screenshake 报道）](https://www.gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)
- [YouTube — The Art of Screenshake (Jan Willem Nijman / Vlambeer, 2013)](https://www.youtube.com/watch?v=AJdEqssNZ-U)
- [YouTube — Game Maker's Toolkit: Secrets of Game Feel and Juice](https://www.youtube.com/watch?v=216_5nu4aVQ)
- [Pichlmair & Johansen (2021) — Designing Game Feel: A Survey](https://ar5iv.labs.arxiv.org/html/2011.09201)
- [gamedev-skills — Game feel (juice) 参数与实现指南](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md)
- [Phaser 3 game feel pack API](https://phaser.io/packs/feel/api)
- [PixelArtVFX — Game Feel Sandbox（三档预设与参数表）](https://pixelartvfx.com/game-feel/)
- [debuff.jp — Game feel 文档（@debuffjp/juice）](https://debuff.jp/docs/game-feel)
- [raduacg/game-mechanics-optimizations — G_05_screen_effects.md](https://raw.githubusercontent.com/raduacg/game-mechanics-optimizations/main/G_05_screen_effects.md)
- [Material Design 3 — M3MotionDuration tokens (pub.dev)](https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html)
- [Material Design 3 — Easing and duration tokens](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)
- [Nielsen Norman Group — Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- [W3C — Understanding SC 2.3.1: Three Flashes or Below Threshold](https://www.w3.org/TR/2016/NOTE-UNDERSTANDING-WCAG20-20161007/seizure-does-not-violate.html)
- [arXiv 2212.01686 — A subjective study of perceptual acceptability of audio-video desynchronization](https://ar5iv.labs.arxiv.org/html/2212.01686)
- [ITU-R BT.1359-1 — Relative Timing of Sound and Vision for Broadcasting](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-F.pdf)
- [Game Anim — The 12 Principles of Animation (In Video Games)](https://www.gameanim.com/2019/05/15/the-12-principles-of-animation-in-video-games/)
- [GameRes — 论打击的本质（2）-视觉理论及应用篇](https://www.gameres.com/771894.html)
- [GameRes — 写实动作游戏打击感个人实践与经验总结](https://www.gameres.com/901202502.html)
- [网易游戏学院 — 最畅爽的打击感从何而来？](https://api.academy.163.com/course/careerArticle?course=324&isMaster=0)
- [洛奈博客 — 客户端打击感工程 2026：命中反馈的时序与预算](https://blog.lonae.com/posts/2026-L0BdaD)
- [学科网 — 我悟了！公开课获奖用AI互动课件](https://about.xkw.com/new-detail/1146357)
- [GamesByAI — Game feel with AI: 12 juice techniques](https://gamesbyai.win/guides/game-feel-with-ai/)
- [HKUDS/Game-Anything — game-feel reference](https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md)
- [Automaton — Masahiro Sakurai launches a YouTube channel with the goal of making games more fun](https://automaton-media.com/en/news/20220824-15208/)
- [Epic Games Dev Community — [UEFN] Implementing Hit Stop](https://dev.epicgames.com/community/learning/tutorials/xdPGO/fortnite-uefn-implementing-hit-stop)
- [Kentucky Department of Education — EBIP 6: Feedback](https://education.ky.gov/curriculum/standards/kyacadstand/Documents/EBIP_6_Feedback.pdf)
- [GameIndustryLibrary — Math for Game Programmers: Juicing Your Cameras With Math (GDC 2016)](https://gameindustrylibrary.com/documents/math-for-game-programmers-juicing-your-cameras-with-math)

### 6. 多动画编排与时间线节奏

**核心结论**：调研结论：“像看 PPT”的根因不是动画数量不足，而是缺少时间维度的注意力编排。静态画面把信息平铺在同一帧，过程推断与视觉搜索都压给学习者；动画只有承担“时间性信号（signaling）+ 分段（segmenting）+ 节奏起伏”时才提升体验——元分析显示动画总体效应约 d≈0.37（程序性内容 1.06、装饰性 0.11 不显著），信号/提示原则约 d=0.24–0.38，内容本身简单清楚时动态幻灯片并不优于静态（ETR&D 2025）。

可落地的行业共识分四层：① 编排语法：同时/顺序/错峰三选一，每次交互只有一个主导焦点组，错峰 30–60ms/项、总时长封顶 400–800ms，退出不错峰且比进入快（60–75%）；② 时间线模型：一条主时钟 + 每片段 [start,end] 时间窗 + 相对位置关系（afterPrev/withPrev/overlap/label）+ 错峰分布器（each/amount/from/grid），GSAP 与 Flutter Cookbook 是可直接借鉴的两个样本；③ 节拍与节奏：lead 0–80ms / primary 120–240ms / follow +20–60ms / settle 80–180ms 四拍 + hold 100–200ms，无音频时 500–800ms 一个主要事件，“一个重点、其余降权到 30–50%”；④ 状态机与连续性：Rive / Unity 式 state machine + inputs + transitions + layers 管可重复进入/打断/分支，PowerPoint Morph / Keynote Magic Move 式共享元素插值管跨页连续变形，Duolingo 式“确认时刻”编排把强反馈集中在奖励与里程碑。

对帧演工坊（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode）：src/shared/types.ts 的 AnimationClip 已有 trigger(enter/click/hover/manual)、startMode(delay/afterPrev/withPrev)、delay/duration/easing/repeat/yoyo/keyframes；src/shared/animation.ts 的 scheduleEnterClips 按 flattenNodes 绘制序串行并默认 80ms 接续；src/components/editor/TimelinePanel.vue 可拖 delay/duration；EASING_OPTIONS 有 16 种缓动（含 bounce/elastic）。基础很好，但仍停留在“单节点动画”层：缺组级错峰、overlap 语义、场景状态机/步骤、焦点降权、节拍与总时长预算、共享元素变形、reduced-motion 降级与反馈确认时刻。建议按 ①编排语义 → ②时间线面板 → ③状态机/步骤 → ④模板节拍脚本 → ⑤确认时刻反馈 → ⑥可访问性/导出 六步改造，优先做 actionableIdeas 中 6 项 high。

#### 关键发现

- **“像看 PPT”的根因是时间维度缺位，不是动画数量不足——但动画也并非越多越好**：静态画面把所有信息平铺在同一帧，学习者要自己做视觉搜索、推断变化过程；动画的价值在于把注意力按时间依次引导到关键点（signaling / segmenting / learner control），而不是装饰。证据边界很清楚：Höffler & Leutner (2007) 元分析动画总体 d=0.37，但程序性/动态内容 d=1.06、装饰性动画 d=0.11 不显著；Cromley & Chen (2025) 对 Mayer 研究的再分析总体 g=0.37，其中 cueing g=0.24、animation principle g=0.26 不显著、segmentation g=0.19 不显著；Alpizar 等 (2020) 信号原则 d=0.38（29 研究 / 44 效应量 / N=2,726）；Mayer (2017) signaling 约 d=0.46；2025 ETR&D 的幻灯片动态性研究发现内容简单且标注清楚时，动态并不优于静态。落地含义：每段动画都要服务“当前讲解点”；复杂过程先分段、可重播、可暂停；简单清楚的页面宁可不加动画。（来源：https://www.sciencedirect.com/science/article/abs/pii/S0959475207001077 , https://www.sciencedirect.com/science/article/pii/S1747938X25000673 , https://rd.springer.com/article/10.1007/s11423-020-09748-7 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.12197 , https://link.springer.com/article/10.1007/s11423-025-10572-0）
- **编排只有三种基本语法（同时 / 顺序 / 错峰），且每次交互只允许一个主导焦点**：Adobe Spectrum 把编排归为 simultaneous（同一单元、等权重）、sequential（表达因果与重要性顺序）、staggered（制造节奏并声明“这些是一组”），并明确“每次交互只让最重要的元素或组主导”。错峰必须短延迟 + 总量封顶：UI 级每项 30–60ms（列表 40–80ms、密集网格 20–40ms），同时错峰项数 6–8 封顶，其余随最后一项一起出现；总错峰 ≤400ms，组揭示上限 600–800ms；下一项在前一项 40–60% 进度时开始；退出不参与错峰、同时快速离场（退出≈进入的 60–75%）。Cognite Aura 的 token 为 33 / 100 / 133ms。中文课堂实践给的是另一套更慢的节奏：组内 0.2–0.3s、组间 1–2s、单动画 0.3–0.5s（>0.8s 显拖沓），需要观众注意顺序时 0.2s 步进、快速填充时 0.1s。两种尺度分别对应“UI 手感”与“课堂讲述”。（来源：https://spectrum.adobe.com/foundations/motion/choreography , https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md , https://www.2dogppt.com/blog/ppt-animation-timing-for-multiple-elements , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md）
- **把一组动画写成“四拍 + 留白”的节拍表，节奏才像游戏而不是流水线**：可执行的四拍结构：lead 0–80ms（立即确认）、primary 120–240ms（主状态变化）、follow +20–60ms 偏移（辅助上下文更新）、settle 80–180ms（最终稳定）；三阶段占比 setup 20–30% → action 30–40% → resolution 30–40%，之后 hold 100–200ms 再进入下一拍；无音乐时建立“每 500–800ms 一次主要事件”的视觉脉冲，有音乐时 120 BPM 一拍=500ms、八分=250ms；每个 beat 只允许一个主导运动轴；演员分层按 primary → supporting → environment 顺序动。中文 PPT 实践同样强调留白：延迟 0.5–1s 让观众吸收后再出下一问题；结论/数据出现前刻意留 0.3–0.5s 制造期待；每页节奏不能都一样（翻到第五页就腻）。对帧演工坊：应把“节拍表”作为模板作者的一等输入（每页 3–5 拍），而不是让用户逐个给节点加动画。（来源：https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://www.2dogppt.com/blog/ppt-animation-purpose-and-settings , https://www.2dogppt.com/blog/ppt-animation-timing-for-multiple-elements）
- **“一次一个重点”必须靠聚焦与降权完成，否则同时运动 = 没有焦点**：Disney/Lasseter 的 staging 原则：同一时刻只让观众看到一个主意；在活跃场景中静止反而抓眼。动效里运动是最强的注意力抓取器，“when everything moves, nothing stands out”。可操作做法：当前重点 100% 不透明度，已完成内容压到 30–50%（或亮度 −60%）；层叠卡片让上一张缩小退后并约 50% 透明；复杂图表分步揭示而非一次全出；一个页面只有一条时间主线。“一个舞者主导、其余退后”比“所有人一起跳”更像游戏演出。（来源：https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://abstractopedia.org/mechanisms/motion_or_reveal_cue/ , https://learn.microsoft.com/en-us/windows/win32/lwef/animation-principles , https://dl.acm.org/doi/pdf/10.1145/37402.37407?cookieSet=1）
- **缓动与时长有可直接复用的语法：入场 ease-out、出场 ease-in、位移 ease-in-out、循环 linear**：永远不要对状态变化用 linear；同一组错峰只用同一缓动族（只变起始时间不换曲线）；项目内缓动 token 控制在 2–3 个。常用曲线：ease-out-quart cubic-bezier(0.25,1,0.5,1)、ease-out-expo (0.16,1,0.3,1)、Material standard (0.4,0,0.2,1)、ease-in-out-cubic (0.65,0,0.35,1)；overshoot（back-out 0.34,1.56,0.64,1）只留给奖励/勾选/成功；弹簧推荐 stiffness 400 / damping 30（利落）或 100 / 20（有份量），damping ratio <0.7 才有可见回弹。时长预算见 concreteParameters；另有两条经验：持续时间要先短再往上加（从 0.3s 起，第三遍还觉得慢就砍半），以及“同一页所有动画时长要一致”，0.3s 与 1.5s 混用会破坏节奏。（来源：https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://docs.cognite.com/cdf/aura/foundations/motion , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://www.2dogppt.com/blog/ppt-animation-parameters-and-workflow）
- **连续变形（Morph / Magic Move）是“最不像 PPT”的转场，前提是“对象跨页存活”**：PowerPoint Morph 加在第二页、Keynote Magic Move 加在第一页；两页必须都有同一对象（同名/同 ID 才互相变形）；要“消失”的对象不要删除，而是设为 0% 不透明度或移到画外；分组不一致会退化成淡入，需要“过场页”（Fade ~0.01s、Advance After 0s）；对象上残留的旧入场动画会先消失再重入。时长：小位移 0.5–0.7s、大形状 1–1.5s、长距离最多约 2s（默认 2s 太慢）；Morph 上叠文字逐词 0.3s；轻微倾斜 5–10° 更自然；Morph 期间 0.7–1s。Canva 则把“元素时间线（trim 出现/消失时刻 + 点击顺序 + 速度预设/精确时长）”做成核心编辑面。对帧演工坊：现有 transitionOptions.ts 只有 13 种固定全屏转场，没有“同节点跨页连续插值”；把关键图形/标题/量具标记为“延续节点”并按节点 ID 匹配，就能做拼图拼合、流程图生长这类连续叙事。（来源：https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://www.canva.com/help/edit-element-timing/）
- **时间线引擎的行业模型：一条主时钟 + 每片段一个时间窗 + 相对位置参数 + 错峰分布器**：GSAP 用 position parameter 描述关系而非绝对秒数：默认 +=0 接续；"<" 前一段开始；">" 前一段结束；"+=1" 留 1s；"-=0.5" 与上一段结束重叠 0.5s；百分比（如 "<25%"）进入上一段 25% 进度；label 锚定场景。stagger 高级对象提供 each（每项间隔）与 amount（总量均分给所有项），from 支持 start/center/edges/random/end，grid 按网格左上→右下分布，ease 可让起点向末端聚拢；函数形式 (i)=>i*0.1 返回“相对开始的累计延迟”。Flutter 官方样例更接近帧演工坊运行时：1 个 1000ms 的 AnimationController，5 个菜单项各映射一个 Interval（项 0：50–300ms，项 1：100–350ms……项 4：250–500ms），按钮 400–900ms 弹性弹出；50ms 错峰 + 250ms 单段 = 每项与下两项重叠，用重叠换总时长。帧演工坊的 scheduleEnterClips 已有 delay 绝对 / afterPrev（上一结束+delay）/ withPrev（上一开始+delay）并默认 80ms 接续，但没有 overlap（负 delay）、组错峰、label 与总时长预算——这是“更像游戏”最关键的一块拼图。（来源：https://gsap.com/resources/getting-started/Staggers/ , https://gsap.com/resources/position-parameter , https://docs.flutter.dev/cookbook/effects/staggered-menu-animation）
- **时间线管“一次演出”，状态机管“可重复进入、可打断、可分支的交互”**：Rive 把逻辑放进文件：state machine + inputs（boolean/number/trigger）+ transitions + 混合/分层，运行时只绑事件；Lottie 是烘焙后的时间线，逻辑写在应用代码里，playSegments 传多段时的已知 bug 是只循环最后一段（#3064，需 loop:false + 在 complete 事件里重调），这正说明“序列”要靠事件驱动状态机而非依赖库循环语义。Rive 重建案例：同一段动画 Lottie 267KB/数百烘焙关键帧 vs Rive 16KB + 骨骼/约束/状态机，还能交付多段动画与交互。Unity Animator 的过渡参数可直接借来做状态机规格：Exit Time（归一化，如 0.75）、Transition Duration（秒或归一化比例）、Transition Offset、Conditions（全部满足）、Interruption Source（可被谁打断）、AnyState；参数分 Float/Int/Bool/Trigger（Trigger 自动复位）；层分 Override/Additive 并按权重混合；常见坑是 Has Exit Time 让条件响应变慢、Trigger 没被消费卡住。帧演工坊的 playAnimation/stopAnimation/show/hide/toggle/wait/branch 动作已是“小型状态机”雏形，但缺状态定义、过渡时长、可打断性与层混合。（来源：https://framer.rive.app/blog/why-importing-lotties-isn-t-the-workflow-rive-was-built-for , https://github.com/airbnb/lottie-web/issues/3064 , https://docs.unity3d.com/6000.2/Documentation/Manual/AnimationStateMachines.html , https://docs.unity3d.com/6000.7/Documentation/Manual/class-Transition.html）
- **强反馈的核心是“确认时刻”的分层编排；工程复杂度在序列化与音画同步时会陡增**：Duolingo 公开数据：课后新增连胜延长动画（里程碑日有更华丽变体，如猫头鹰旋转变火凤凰）让新用户 7 日留存提升 1.7%（公司自报的相对提升，无公开基线/显著性）；7 日连胜学员完成课程概率 3.6×；2→3 天是 +50% 的连胜增长而 200→201 天只有 +0.5%，情绪回报集中在前几天。其设计文档强调“先节奏后画面”：用灰盒跑多轮 rough pass 测节奏与能量（“rough 不成立，精修也救不回来”），并把 instructional motion（拆步骤、省掉推断）与 motivational motion（情绪，应该便宜）分开预算；动画一旦被序列化或与声音同步，状态管理成本陡增。游戏感综述（Pichlmair & Johansen）把 feel 拆成 physicality（手感/物理参数）、amplification（juice 叠加反馈）、support（容错与意图理解）；juice 的中等到偏高体验最好，极端与零都差——所以“强反馈”要有剂量：分层叠加（动画+粒子+音效+顿帧）且短于事件、随事件权重缩放；高 juice 会遮盖机制。（来源：https://blog.duolingo.com/ko/what-is-duolingo-streak/ , https://blog.duolingo.com/streak-milestone-design-animation/ , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/animate-the-confirmation-moment.md , https://ar5iv.labs.arxiv.org/html/2011.09201）
- **降级与可访问性是编排的一部分，不是最后补丁**：Adobe Spectrum：reduced-motion 下 stagger/sequential 折叠为一次同时淡入，分组与顺序必须靠布局即可恢复；Abstractopedia 把运动视为视觉系统最强的抓取器，规则包括“不要自动循环”“短而有目的”“必须有 reduced-motion 回退”；gold standards：任何超过 5s 的自动播放必须有暂停控制，里程碑式延迟 1–2s 且可跳过，“强度 ∝ 后果 ÷ 频率”。Storyline 触发器指南要求：不要自动翻页、让学习者按自己节奏（WCAG 2.2.1）、提前告知重大变化、键盘可达、hover-only 不算数。对帧演工坊：课堂投影（教师控制）与学生自主探索（学生控制）是两种节奏，自动播放只能作为“可暂停的演示”，必须同时提供“下一步”手动控制点与重播本步。（来源：https://spectrum.adobe.com/foundations/motion/choreography , https://abstractopedia.org/mechanisms/motion_or_reveal_cue/ , https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers）
- **课堂投影与学生自主探索是两种节奏：需要“自动 + 可暂停 + 手动步进”双轨**：中文 PPT 实践把“控制节奏”列为动画四大用途之一：PPT 的四种用途是吸引注意、表达顺序、模拟变化、控制节奏（后两者最常用也最有效）。点击触发还是自动推进取决于讲者能否确定语速——自动推进的风险是“虽然在讲，但画面已经变了”；整场点击超过每页 2 次节奏就碎，目标 0–1 次；“一页讲一步时，翻页本身就是最稳的动画”。Storyline 的无障碍指南同样要求不要自动翻页（WCAG 2.2.1）。而学生自主探索需要可重播/可回看/可跳过的分段演示（动画的 transient 问题：错过的帧无法回看，需 segmentation + learner control）。落地：同一套节拍数据同时驱动两种模式——教师模式自动播 + 下一步/暂停；学生模式逐步 + 重播本步；导出时都保留键盘与按键操作。（来源：https://www.2dogppt.com/blog/ppt-animation-purpose-and-settings , https://www.2dogppt.com/blog/ppt-animation-parameters-and-workflow , https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers）

#### 代表案例

- **Adobe Spectrum 动效编排（Choreography）**（https://spectrum.adobe.com/foundations/motion/choreography）：Adobe 设计系统的动效编排规范：把多元素动效分成 simultaneous（同时，等权重单元）、sequential（顺序，表达因果与重要性）、staggered（错峰，制造节奏并声明“这些是一组”）三种模式，规定“每次交互只让最重要的元素或组主导”；reduced-motion 时错峰/顺序折叠为同帧淡入。
  - 机制：Spotlight one thing per interaction：每次交互只允许一个主导元素/组
  - 机制：按语义选模式：同一单元用同时、因果/重要级用顺序、列表/网格用错峰
  - 机制：错峰短延迟 + 总量封顶；长列表缩短延迟或整组一起动
  - 机制：降级：reduced-motion 下 stagger/sequential → 同时淡入，顺序与分组靠布局可恢复
  - 备注：规范只给定性约束（short、soon after），无毫秒值；可直接作为帧演工坊编排语义与 lint 规则的骨架，毫秒数另由 token 源补齐。
- **Cognite Aura Motion（设计系统 token）**（https://docs.cognite.com/cdf/aura/foundations/motion）：工业软件 Cognite 的 Aura 动效规范：以角色（productive / expressive）决定时长与是否值得动；给出 duration 200/500ms、stagger 33/100/133ms、4 条 easing token 与逐元素编排样表（下拉进入 233ms、图表入场 467ms + 线条 1333ms）。
  - 机制：角色分层：productive 默认快而克制，expressive 只在有叙事重量时用
  - 机制：stagger token：tight 33ms / default 100ms / wide 133ms
  - 机制：分层时序：数据线以 1333ms 慢画，不与 467ms 的主体容器抢注意力
  - 机制：禁回弹：easing 不 overshoot、stagger 不拖沓、落地不 bounce
  - 备注：把“什么该动、动多久、怎么错峰”token 化，可直接映射为帧演工坊的时长/缓动预设与时间线校验；500ms 上限偏 UI 产品，课堂叙事可放宽到 600–900ms，但“慢线不与主体抢”的思路值得照搬。
- **PowerPoint Morph / Keynote Magic Move**（https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md）：跨页共享元素插值：把每个界面状态（选中 tab、卡片堆叠、缩放、滑杆）做成一页，两页同名的对象从上一页的位置/大小/旋转/颜色/透明度连续变形到下一页；Morph 加在第二页，Magic Move 加在第一页。
  - 机制：共享元素连续变形（state-per-slide）替代硬切
  - 机制：对象跨页存活：要“消失”就 opacity 0 或移出画外，不能删除
  - 机制：同名/同 ID 才匹配；分组不一致加 pass-through 页（Fade 0.01s、Advance 0s）
  - 机制：时长分级：小位移 0.5–0.7s / 大形状 1–1.5s / 长距离 ≤2s（默认 2s 太慢）
  - 机制：焦点规则：当前 100%、其余 30–50% 透明度；上一张卡片缩小退后并约 50% 透明
  - 备注：限制：Google Slides 无 Morph；Keynote→PPT 导出会丢 Magic Move；对象上残留的入场动画会“消失再出现”；默认 2s 偏慢。帧演工坊现有页面过渡是 13 种固定全屏转场（src/shared/transitionOptions.ts），没有共享元素插值——这是补“连续多动画”最值钱的一块。
- **Canva 元素时间线（Element timing）与点击顺序**（https://www.canva.com/help/edit-element-timing/）：Canva 幻灯片编辑器把元素出现/消失做成时间线：Show element timing 在页面缩略图下方出现时间条，拖 trim 手柄改出现/消失时刻；支持速度预设（慢/中/快）与精确 intro/outro 时长、appear on click + 拖动点击顺序、创建动画（拖运动路径，单段最长 10 秒、每设计最多 50 个）、页面默认时长 5.0s。
  - 机制：元素级 trim 时间线（出现/消失窗口）
  - 机制：点击顺序构建逐步揭示
  - 机制：速度预设与精细 duration 并存
  - 机制：元素时间线与页面时长分离
  - 备注：帮助中心直连返回 403，以上来自检索摘要；已知坑：元素默认可能在出现数秒后消失，需把 outro 手柄拖到页面结束。其“元素级时间线 + 点击顺序”与帧演工坊 TimelinePanel 最接近，可参考 trim 手柄交互。
- **After Effects 关键帧节奏（blocking with holds）**（https://raw.githubusercontent.com/codepawl/creator-generalist/1de9b11014439ddf59a9bd615eddcc316b171ba7/plugins/3d-generalist/skills/animate-characters/references/motion-design-2d.md）：AE 动画师的节奏工作流：先用 hold keyframes 只 key 最大属性（先 rotation 后 position）做 blocking，把声音念出来找拍点；时序敲定后才上缓动与细节（Blocking → Refined → Secondary → Details 四轮）；F9 Easy Ease 只改速度曲线不改时长；不等距关键帧（早段紧凑、命中前拉大间隔、命中后 hold）制造力度。
  - 机制：先 hold 阻塞定时序，再上缓动（“easing hides bad timing”）
  - 机制：不等距关键帧制造力度；anticipation 小回摆把视线引到将动的对象
  - 机制：retiming：整体缩放关键帧间距与缓动；on twos（12fps）做手绘节奏
  - 机制：有多个对象时“anticipates 的那个会被看”——用 anticipation 分配注意力
  - 备注：对帧演工坊的启示：默认先让用户排拍点（hold / 拍点吸附），再选缓动；关键帧编辑器可加“加 hold”“加 anticip 回摆（±3%）”按钮；不要用缓动去救坏时序。
- **Rive State Machine 与 Lottie 时间线**（https://framer.rive.app/blog/why-importing-lotties-isn-t-the-workflow-rive-was-built-for）：Rive 把逻辑放进 .riv：state machine + inputs（bool/number/trigger）+ transitions + 分层/混合，运行时只绑事件；Lottie 是 AE 烘焙出的线性时间线，逻辑在应用代码（playSegments/goToAndPlay/setSpeed），多段序列需 loop:false + complete 事件重调（#3064：多段只循环最后一段）。
  - 机制：状态机管可重复进入/打断/分支，时间线管一次演出
  - 机制：inputs 把交互映射为命名触发器，设计改逻辑不必改代码
  - 机制：runtime 混合/分层（如 run + shoot 叠加）而非预烘焙全部组合
  - 机制：同一动画：Lottie 267KB/数百烘焙关键帧 vs Rive 16KB（骨骼 + 约束 + 状态机）
  - 备注：不必引入 Rive，但应把“页面场景状态机 + 每状态一组 clip + 过渡时长/可打断”作为帧演工坊运行时核心；Lottie 的分段 bug 说明序列应显式事件驱动，不能依赖库的循环语义。
- **Unity Animator 动画状态机**（https://docs.unity3d.com/6000.2/Documentation/Manual/AnimationStateMachines.html）：游戏引擎标准状态机：States + Transitions（Exit Time 归一化如 0.75、Transition Duration 秒/归一化、Transition Offset、Conditions 全部满足、Interruption Source）+ Parameters（Float/Int/Bool/Trigger，Trigger 自动复位）+ Layers（Override/Additive、Avatar Mask、layer weight、Synced Layers）+ AnyState + Blend Tree。
  - 机制：Exit Time / Transition Duration 控制衔接点与混合时长
  - 机制：AnyState 可从任意状态打断进入（受击/错误反馈）
  - 机制：Trigger 一次性事件 + 自动复位，避免长期占用
  - 机制：Layer 叠加：base 全身层 + upper-body additive 层，按权重混合
  - 机制：条件驱动时关掉 Has Exit Time，否则响应被拖慢
  - 备注：常见坑：参数名拼错静默失败、Has Exit Time 造成过渡迟滞、Trigger 未被消费卡住、上层权重覆盖全身。可直接借其参数命名做帧演工坊的“场景状态/过渡配置”面板。
- **Duolingo 连胜确认时刻与里程碑动画**（https://blog.duolingo.com/ko/what-is-duolingo-streak/）：Duolingo 在课后新增“连胜延长”确认动画（里程碑日有更华丽变体，如猫头鹰旋转变火凤凰；1 周/1 月/100 天/1 年节点），公开称新用户 7 日留存 +1.7%；设计上把里程碑当作游戏 power-up，强调“Timing is everything in animation”与多轮 rough pass 测节奏。
  - 机制：把“确认时刻”（计数递增、记录保存、完成标记）当作编排对象，而非只做结果页
  - 机制：先节奏后画面：灰盒 rough pass 先验证节奏与能量
  - 机制：里程碑/奖励做 1–2s 扩展时刻（可跳过），平时保持安静
  - 机制：instructional motion（拆步骤）与 motivational motion（情绪）分开预算
  - 机制：连胜增长前快后慢：2→3 天 +50%、200→201 天 +0.5%，情绪回报集中在前几天
  - 备注：1.7% 为公司自报相对提升（无公开基线/显著性）；7 日连胜学员完成课程概率 3.6×；动画一旦序列化或与音效同步，工程与状态管理成本陡增。对帧演工坊：quiz 正确/完成/里程碑可共用一套“确认时刻”模板。
- **Flutter Staggered Menu（单一主时钟 + Interval）**（https://docs.flutter.dev/cookbook/effects/staggered-menu-animation）：Flutter 官方错峰菜单样例：1 个 AnimationController 总长 1000ms；5 个菜单项各映射一个 Interval 窗口（项 0 50–300ms、项 1 100–350ms … 项 4 250–500ms），按钮 400–900ms 用 elasticOut 弹出；每项 easeOut 滑入 150px + 透明度。
  - 机制：一个主时钟驱动整段编排（可整体暂停/拖动/重播）
  - 机制：每元素一个归一化 Interval 窗口，支持重叠（50ms 错峰 < 250ms 单段）
  - 机制：收尾按钮延迟 150ms 再弹性弹出，作为重音（finale）
  - 机制：项用 easeOut、重音用 elasticOut，缓动分工明确
  - 备注：与帧演工坊 runtime 最贴近的数据模型：把每个 clip 表示为 [start,end] 窗口即可统一 stagger/接续/重叠；elasticOut 只给最后的“重音”元素，不滥用。
- **GSAP Timeline + Stagger（时间线引擎参考）**（https://gsap.com/resources/position-parameter）：GSAP Timeline 用 position parameter 描述片段关系（默认 +=0 接续、< 前段开始、> 前段结束、+=1 间隔、-=0.5 重叠、百分比、label），stagger 对象支持 each/amount/from(start\|center\|edges\|random\|end)/grid/axis/ease，也支持函数返回每项累计延迟。
  - 机制：用相对位置关系而非绝对秒数排程，改时长不全体错位
  - 机制：label 锚定场景，嵌套子时间线组成 master 时间线
  - 机制：stagger 分布器：each（间隔）与 amount（总量均分）二选一，from/grid 控制方向
  - 机制：嵌套 stagger 对象里的 repeat/callback 逐元素触发
  - 备注：帧演工坊已有 afterPrev/withPrev（对应 > 与 <）与 delay，但缺 overlap（-=）、label、each/amount/from；GSAP 的 API 命名与语法可直接借来做 startMode 扩展与 TimelinePanel 提示。
- **Articulate Storyline 触发器 / 状态 / 图层（e-learning 参照）**（https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers）：老牌课件工具的编排模型：Triggers（动作 + 时机 + 条件，面板自上而下执行、母版先于页面/图层）、States 与 Layers 分离（轻视觉变化用 state，带独立时间线与多对象的新内容用 layer）、Motion Path 可绑定时间点或 cue point、Layer 可暂停基础时间线并阻止点击其他层。
  - 机制：trigger 自上而下顺序 + 条件分支（if/else）作为步骤编排
  - 机制：state/layer 分离：轻变化用 state，带时间线的演出用 layer
  - 机制：cue point 同步（改时间线长度时 cue 仍跟着走）优于硬编码秒数
  - 机制：layer 属性（暂停基础时间线、阻止点击其他层、结束时隐藏）控制嵌套演出
  - 备注：对帧演工坊“教师演示 + 学生步进”双模式很有参考；其可访问性要求（不自动翻页、键盘可关闭层、重大变化前提示）应写入导出模板。

#### 可执行参数与节奏经验

- **单段动画时长预算（按用途）**：微反馈（按压缩放/勾选/悬停）80–150ms（按钮按下 scale 0.97 或上移 1px、80–100ms）；小状态（tooltip/下拉/小浮层）120–200ms 进 / 80–120ms 出；弹层/抽屉/弹窗/toast 200–300ms 进 / 150–200ms 出；页面/共享元素转场 250–450ms；主角/关键登场 500–900ms（一页最多 1 个）；环境循环周期 1.2–2s（PPT 参考：圆形路径 10s、生长 5s、旋转 10s）。课堂课件：入场 0.3–0.5s（>0.8s 显拖沓）、标题/重点 0.75s、次要/过渡 0.25s；退出 = 进入的 60–75%；距离翻倍约 ×1.3 时间；移动端 −20%；反馈 >200ms 会被感知为延迟。对照帧演工坊：fadeIn 520ms、riseIn/dropIn/slideIn* 560ms 偏慢一档，建议默认压到 320–450ms，仅“强调/主角”保留 500–700ms，退出预设统一压到进入的约 70%。（来源：https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://www.2dogppt.com/blog/ppt-animation-parameters-and-workflow , https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://docs.cognite.com/cdf/aura/foundations/motion）
- **错峰（stagger）步长、方向与总时长上限**：UI 卡片/列表：每项 30–60ms；列表 40–80ms；密集网格 20–40ms；可读行 60–100ms；叙事性 100–200ms（社区技能文档还给出微 20–40 / 标准 50–100 / 戏剧 100–200ms 档位）。课堂讲述：组内 0.2–0.3s；需注意顺序用 0.2s 步进（0.2/0.4/0.6/0.8），快速填充用 0.1s。上限：同时错峰项 ≤6–8；总错峰 ≤400ms（UI 级）/ 组揭示 ≤600–800ms；超出则缩短 delay 或整组一起动；长列表剩余项随最后一项一起出现。重叠：下一项在前一项 40–60% 进度处开始（stagger ≈ 0.4–0.6 × 单段时长）；Flutter 样例 50ms stagger / 250ms 时长 = 20% 处开始、总 1000ms。方向按阅读序（从上到下）或从焦点向外（center-out/edges/random 按用途）；同一错峰内只变起始时间不换缓动。帧演工坊落地：组入场默认 each=80ms、总量封顶 900ms；讲述型页 each=200ms、组间 1–2s；提供方向选项。（来源：https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md , https://www.2dogppt.com/blog/ppt-animation-timing-for-multiple-elements , https://docs.cognite.com/cdf/aura/foundations/motion , https://docs.flutter.dev/cookbook/effects/staggered-menu-animation , https://gsap.com/resources/getting-started/Staggers/ , https://github.com/PicsArt/gen-ai-skills/blob/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/CHOREOGRAPHY.md）
- **四拍节拍表（beat sheet）与留白**：lead 0–80ms（立即确认）→ primary 120–240ms（主变化）→ follow +20–60ms 偏移（辅助上下文）→ settle 80–180ms（稳定）；三阶段占比 setup 20–30% / action 30–40% / resolution 30–40%，每拍后 hold 100–200ms。无音频时每 500–800ms 一个主要事件；有音乐按 120 BPM：一拍 500ms、八分 250ms 可做时间线吸附。讲解停顿：关键点出现前 0.3–0.5s 制造期待，讲完一点后 0.5–1s 再出下一项，组间 1–2s。一页自动演示 2.5–4s 为宜、>6s 建议拆页或改为“下一步”；一页只承载一条时间主线；点击预算每页 ≤2 次（目标 0–1）；快/慢/静交替，不要每页同节奏。（来源：https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://www.2dogppt.com/blog/ppt-animation-purpose-and-settings , https://www.2dogppt.com/blog/ppt-animation-timing-for-multiple-elements）
- **焦点与降权参数**：当前焦点 100% 不透明度/亮度；非焦点 30–50% 不透明度或亮度 −60%，过渡 150–200ms，与强调同时开始（相差不超过 50ms）。强调脉冲 scale 1.0→1.06→1.0（250–350ms），easeOutBack 仅在奖励时刻；禁止无限 pulse；同一时刻只允许 1 个焦点组。层叠/画廊：后退卡片缩到 0.9–0.95 并约 50% 透明，侧边项降亮度。社区动效技能文档另给“1/3 规则”（3+ 元素时同时运动 ≤约 1/3；单段位移 >屏宽 1/3 需拆成位移+缩放/透明度两段），属经验规则，落地前建议小范围验证。帧演工坊落地：新增“聚焦/降权”一键行为（目标节点 + 其余 dim 0.35 + 200ms），模板步进随焦点切换自动恢复。（来源：https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://spectrum.adobe.com/foundations/motion/choreography , https://abstractopedia.org/mechanisms/motion_or_reveal_cue/ , https://github.com/PicsArt/gen-ai-skills/blob/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/CHOREOGRAPHY.md）
- **缓动 token 与推荐曲线**：固定 3 个语义 token：enter = cubic-bezier(0.16, 1, 0.3, 1)（或 easeOutQuart 0.25,1,0.5,1）；standard/in-out = cubic-bezier(0.65, 0, 0.35, 1) 或 Material (0.4, 0, 0.2, 1)；exit = cubic-bezier(0.67, 0, 0.83, 0.83)（或 easeInQuart）。奖励回弹：back-out cubic-bezier(0.34, 1.56, 0.64, 1)；弹簧 stiffness 400 / damping 30（利落）、100 / 20（有份量）；damping ratio <0.7 才有可见回弹。禁用：状态变化用 linear；同一错峰混多种缓动族；每个元素一种效果；默认入场用 bounce/elastic。帧演工坊现状：EASING_OPTIONS 有 16 种且包含 easeOutBounce/easeOutElastic/easeInOutBack；建议分三组展示（标准 / 回弹奖励 / 机械与循环），预设默认只用 easeOutCubic/Quart 等 3 个，back/elastic 标“奖励专用”。（来源：https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://docs.cognite.com/cdf/aura/foundations/motion , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://www.2dogppt.com/blog/ppt-animation-parameters-and-workflow）
- **Morph / 延续节点（跨页共享元素）参数**：小位移/换位 0.5–0.7s（约 500–700ms）；大形状 1–1.5s；长距离/旋转最多约 2s；默认 2s 太慢，调到 0.5–1s。文字叠在 Morph 上逐词淡入 0.3s（with previous）。倾斜 5–10° 更自然，避免“麻花”式旋转；同时改位置/旋转/大小/颜色/透明度。对象必须两页都存在：用 opacity 0 或移出画外，不能删除；同名/同 ID 匹配；分组不一致加 pass-through 页（Fade 0.01s、Advance After 0s）；清掉残留入场动画。转场总时长 0.5–1s、最大 1.5s；Canva 自定义运动路径单段 ≤10s。帧演工坊落地：页面级转场之外新增“延续节点”标记 + 250–450ms 插值（大位移 500–700ms），按 node id 匹配，缺失时回退现有 transition。（来源：https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md , https://www.canva.com/en_au/help/animate-designs/）
- **交互响应与确认时刻（成功 / 错误 / 里程碑）**：点击/按压视觉响应 <80ms（第一帧）；按钮按下 scale 0.97 或 translate 1px、80–100ms；反馈超过 200ms 会被感知为延迟。正确：目标 punch 0.94→1.04→1（150–250ms）+ 颜色/亮度闪 + 粒子 6–12 + 可选音效；错误：单次小抖动 ≤4px、250ms，不重复抖；连续正确用 combo 递增音高/强度；里程碑 1–2s 扩展时刻且可跳过。顿帧/震屏可选：中等事件 hit-stop 40–60ms、大事件 100–150ms，震屏只动相机、按 trauma² 衰减（社区游戏感数值，建议先小范围试用）。强度 ∝ 后果 ÷ 频率；5–8 类反馈通道尽量在 ~100ms 内起效；不要遮挡答案/图示。帧演工坊落地：quiz/fillBlank/matching/sortable 的反馈统一走“确认时刻”编排：视觉先行、音效随后、可跳过。（来源：https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md , https://ar5iv.labs.arxiv.org/html/2011.09201 , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/animate-the-confirmation-moment.md）
- **状态机与过渡参数**：页面级状态建议：enter(0–700ms) → idle → focus → active → success/error → exit，每状态绑定一组 clip。过渡默认 150–250ms；条件驱动时关闭 Has Exit Time（否则响应被拖慢），若用 exit time 取归一化 0.75；Interruption Source 明确为 Current State / Next State / AnyState；trigger 自动复位避免卡死。层：base override 时间线层 + feedback additive 层（权重 0–1），additive 只跑反馈，避免上层覆盖整个主体。可打断：新状态可在 0.2s 内覆盖旧动画（旧动画按进入时长的 60–75% 退出）。帧演工坊落地：把交互动作序列（playAnimation/show/hide/wait/branch）升级为 step 列表 + 可取消的等待，支持“重播本步/下一步”。（来源：https://docs.unity3d.com/6000.2/Documentation/Manual/AnimationStateMachines.html , https://docs.unity3d.com/6000.7/Documentation/Manual/class-Transition.html , https://framer.rive.app/blog/why-importing-lotties-isn-t-the-workflow-rive-was-built-for , https://github.com/airbnb/lottie-web/issues/3064）
- **循环/环境动画与暂停规则**：UI 环境循环 1.2–2s/周期；课件背景建议 4–10s 慢循环、幅度小；不要在核心内容上放无限装饰循环（只留给等待/陈述/提示）；打开弹层或测评时暂停循环；自动播放 >5s 必须能暂停；里程碑/庆祝动画 1–2s 可跳过。“三遍测试”：第三遍仍觉得慢就砍半（先短后长）；“静音测试”：不看声音能否从出现顺序读出信息，否则删动画；“删除测试”：删掉后页面没损失就删。每页动画总数建议 ≤6–8（“一页八个动画”是常见错误），每页只留一个焦点；同一页不要三种开始方式混用。（来源：https://www.2dogppt.com/blog/ppt-animation-parameters-and-workflow , https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md , https://abstractopedia.org/mechanisms/motion_or_reveal_cue/ , https://ar5iv.labs.arxiv.org/html/2011.09201）
- **音乐节拍与音效对齐**：以 120 BPM 为基准：1 拍 500ms、八分 250ms；关键事件（出现/变形/成功）对齐拍点；无音乐时视觉脉冲按 500–800ms/主要事件。音效在视觉起点后 0–50ms 触发（经验上声音略晚比提前更不易被察觉，需实测）；同一事件只用 1–2 个音效；combo 用递进音高；先做视觉再做音效（Duolingo 文档指出动画序列化 + 与声音同步会让工程与状态管理成本陡增）。帧演工坊：时间线可切 250/500ms 吸附；提供静音预览；导出默认静音、教师可一键开；教室投影避免持续 BGM 打断讲述。（来源：https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/animate-the-confirmation-moment.md , https://ar5iv.labs.arxiv.org/html/2011.09201）
- **可访问性与减少动效降级**：prefers-reduced-motion：错峰/顺序 → 同帧淡入（≤200ms）；保留分组与顺序的布局可读性；关闭位移与循环，保留透明度/状态变化。不自动翻页；自动演示必须有暂停/继续/重播/跳过；键盘可触发、可跳过；不用 hover-only；重大变化前告知并把焦点移到新内容；动画不承载唯一信息（关键结论/答案同时用文字与布局呈现）。帧演工坊：导出 HTML（src/shared/exportHtml.ts / src/runtime/export-entry.ts）增加 motion-reduce 分支；编辑器增加“减少动效”预览开关。（来源：https://spectrum.adobe.com/foundations/motion/choreography , https://abstractopedia.org/mechanisms/motion_or_reveal_cue/ , https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers , https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md）
- **帧演工坊时间线数据模型建议（对照现有实现）**：现有：src/shared/types.ts 的 AnimationClip{trigger(enter/click/hover/manual), startMode(delay/afterPrev/withPrev), delay, duration, easing, repeat, yoyo, keyframes}；src/shared/animation.ts 的 scheduleEnterClips 以 flattenNodes 绘制顺序串行排布并默认 80ms 接续（delay 模式为绝对延迟，afterPrev = 上一段结束 + delay，withPrev = 上一段开始 + delay）；TimelinePanel.vue 目前仅展示 enter 片段并可拖 delay/duration。建议新增：group {id, order, each, amount, from}；负 delay 语义（= overlap，提前 X ms）；startMode 增 'overlap'；label/cue；页面级 beat 预算（推荐 2500–4000ms，>6000ms 警告）；每 step 的焦点节点 id（用于 dim）；reducedMotion 行为（同帧淡入）。计算方式：先按 group/order 确定错峰起点，再按 afterPrev/withPrev/overlap 求各 clip 的 [start,end] 窗口（参考 Flutter 单一主时钟 + Interval 与 GSAP position parameter）。（来源：https://gsap.com/resources/position-parameter , https://gsap.com/resources/getting-started/Staggers/ , https://docs.flutter.dev/cookbook/effects/staggered-menu-animation , https://spectrum.adobe.com/foundations/motion/choreography）

#### 常见设计陷阱

- **把“多动画”做成“每页更多动画”**：一页 8 个动画、所有元素同时飞入、每个元素一种特效是中文 PPT 实践列出的首要错误；全设为“同时”等于没有动画，全设为“单击时”打断讲述，同一页混用三种开始方式更糟。正解：5 个元素先分成 3 组（标题 / 内容 / 图表），一组一次编排，只保留功能性、舞台性或表达性动画，其余删掉；每页只留一个焦点。
- **同时运动的元素太多，没有焦点**：运动是视觉系统最强的抓取器，“when everything moves, nothing stands out”；staging 要求同一时刻只给观众一个主意。多对象同时动会让视线在几个点之间来回跳。解法：焦点 100% / 其余 30–50% 降权、顺序或错峰、同一时刻只允许一个主角；3+ 元素时控制同时运动数量。
- **用绝对延迟排程，改一处全盘错位**：现有 scheduleEnterClips 中 delay 模式是绝对延迟、afterPrev/withPrev 是相对语义，混用时插入或改时长会让后续片段漂移；且排程按 flattenNodes 绘制顺序而非视觉阅读序（网格/堆叠应 center-out 或按行）。行业做法是用相对位置关系（<、>、-=、label）而非绝对秒数（GSAP），拖拽后仍保持相对语义。
- **错峰总时长失控、方向不对**：12 项 × 100ms = 1.2s，最后一项出现太晚；项数超过 6–8 应截断或整组一起动，总错峰 ≤400ms（UI）/ ≤600–800ms（组揭示）。方向不按阅读顺序（从下往上、随机）会让观众找不到重点；网格应从中心向外或按行，列表按阅读序。
- **循环 / 自动播放抢戏，教师与学生抢控制权**：核心内容上的无限 pulse/spin 持续抢注意力；自动翻页会在教师还没讲完时换画面；自动播放 >5s 没有暂停；学生自主探索与课堂投影共用一条硬编码时间线会互相冲突。需要“下一步 / 重播本步 / 暂停 / 跳过”和可暂停的演示模式。
- **缓动误用与节奏不一致**：状态变化用 linear 显得机械；同一错峰混用不同缓动族像坏了；全场 bounce/elastic/flip/spin 在正式课堂显得廉价；同一页混用 0.3s 和 1.5s 的时长破坏节奏；每个元素都换一种效果。应固定 2–3 个缓动 token，同一错峰只变起始时间。
- **退出动画 / 状态冲突导致动画残留**：Storyline 的经典坑：慢退出动画让本应隐藏的状态仍然可见；PowerPoint 里对象残留入场动画会在应该静止时“消失再出现”。退出应比进入快（60–75%）、不参与错峰，进入新状态前先明确取消旧片段，避免新旧片段同时争抢同一属性。
- **分段播放 / 烘焙时间线的循环陷阱**：Lottie playSegments 传多段只循环最后一段（#3064）；依赖库的循环语义而非显式状态机与 complete 事件重入，会出现竞态、重播与不可打断；多段 + 音效同步后的状态管理成本陡增（Duolingo 文档）。应使用显式 step / 状态机 + 可取消的 wait。
- **动画掩盖内容不足，静态导出与弱硬件失效**：动画只是把拥挤推迟几秒；不通过“静音播放测试”（不听声音能否从出现顺序读出信息）与“删除测试”的动画应删；导出 PDF / 打印 / 投影硬件差时动画消失或卡顿。必须提供静态首屏 / PDF 备份，并在真实投影设备上试放。
- **忽视可访问性、降级与反馈延迟**：没有 prefers-reduced-motion 回退（应折叠成同帧淡入）、键盘不可达、hover-only 交互、不提前告知重大变化；输入响应 >80ms 不即时、>200ms 像卡顿；过度 juice（Kao 研究：中等偏高最好，极端与零都差）会遮盖机制与答案。先修响应与节奏，再叠特效。
- **每页节奏雷同、没有留白**：每页同一节奏翻到第五页就腻；连续动画缺少 hold 100–200ms，眼睛还没落点就被下一段拉走；页面之间没有快 / 慢 / 静的对比。应有明确停顿（组间 1–2s、结论前 0.3–0.5s 期待）与整场节奏起伏。

#### 对帧演工坊的落地建议

- [high]（播放运行时）在 AnimationClip 上增加 overlap / stagger 组编排语义：扩展 src/shared/types.ts 的 startMode 增加 'overlap'（delay 表示相对上一段结束前提前 X ms，如 -150ms），新增可选 group { id, order, each, amount, from:'start'\|'center'\|'edges'\|'random' }；在 src/shared/animation.ts 的 scheduleEnterClips 里先按 group/order 求错峰起点，再按 afterPrev/withPrev/overlap 求每段 [start,end] 窗口（参考 Flutter 单一主时钟 + Interval 与 GSAP position parameter）；默认组入场 each=80ms、总量封顶 900ms，保持现有 80ms 接续默认兼容。
- [high]（编辑器）把 TimelinePanel.vue 升级为场景编排面板：100ms 刻度 + 250/500ms 节拍吸附；顶部总时长预算条（2.5–4s 绿区、>6s 红区）；片段以组框显示可整组拖动、组内错峰步长/方向（顺序/中心向外/从边缘）可调；片段上显示“接续/重叠/同时”关系图标与 beat 标签；加入“聚焦/降权”轨与 step 标记；提供“预览三遍”“静音预览”“重播本步”按钮。
- [high]（播放运行时）新增页面级场景状态机与步骤引擎：状态 enter(0–700ms) → idle → focus → active → success/error → exit，每状态绑定一组 clip 与过渡（默认 150–250ms、可打断、success/error 支持 AnyState 进入）；把现有交互动作 playAnimation/stopAnimation/show/hide/toggle/wait/branch 包装为可取消的 step 序列，支持“上一步/重播本步/下一步”，wait 可被跳过；base 时间线层 + feedback additive 层（权重 0–1）避免反馈动画覆盖主体。
- [high]（播放运行时）内置“聚焦/降权（focus & dim）”行为：新增 focus 动作或 step 字段 focusNodeId；触发时目标节点 100%，其余节点 150–200ms 内 opacity→0.35、brightness→0.85、saturation→0.6，目标做 1.0→1.06→1.0（250–350ms）轻强调；离开步骤 200ms 自动恢复；同一时刻只允许一个焦点组。优先用于 quiz/slider/stepper/matching 的讲解步，直接解决“所有元素都在抢注意力”。
- [high]（模板）11 套教学课件模板按“节拍脚本”重排：每页 3–5 拍（情境/问题 → 关键对象 primary 入场 → 因果/变化分段演示（可重播）→ 归纳标注（聚焦+降权）→ 互动检测），组入场改错峰 each 80–200ms、总入场 ≤4s、每页点击 ≤1–2、只留一个焦点；优先光合作用、水循环、勾股定理、凸透镜成像、酸碱中和作为示范页；模板数据写入 focusNodeId 与 beat 元数据。
- [high]（播放运行时）实现“延续节点 / 共享元素（morph）”跨页过渡：节点可标记 sharedElement，页面切换（src/shared/transitionOptions.ts 增加 morph 选项）时按 node id 跨页匹配，在 250–450ms（大位移 500–700ms）内对 position/size/rotation/color/opacity 插值；缺对象用 opacity 0 或移出画外而非删除；未匹配时回退现有 TransitionType；先用于勾股定理拼图、水循环流程、光合作用能量流三处连续叙事。
- [medium]（编辑器）在 src/shared/validation.ts 增加“节奏 lint + 一键修复”：检测一页动画 >8、同时开始 >3、错峰总长 >800ms、总入场 >6s、同页混用 3 种开始方式、无退出/循环过多、点击 >2、非奖励场景使用 bounce/elastic、无 reduced-motion 回退；给出修复建议（改 afterPrev、缩短 delay、合并成组、把降权加入焦点）并在检查面板显示“节奏分数”与拍点预览。
- [medium]（声音）时间线节拍吸附与反馈音效层：支持 250ms/500ms（120 BPM）吸附；事件音效在视觉起点后 0–50ms 触发、不早于视觉；quiz 正误反馈走“视觉先行（<80ms）→ 音效随后”，combo 用递进音高；奖励时刻只配 1–2 个专属音效；提供静音预览；导出默认静音、教师可一键开启，避免打断课堂讲述。
- [medium]（导出）导出 HTML 注入可访问性与播放控制层（src/shared/exportHtml.ts / src/runtime/export-entry.ts）：prefers-reduced-motion 下把错峰/顺序折叠为同帧淡入（≤200ms）并禁用位移循环；自动演示 >5s 显示暂停/继续/重播/跳过；wait 可被“下一步”取消；键盘可触发与跳过；导出 master timeline 支持暂停/重播，并附“静态首屏”备份。
- [medium]（UX/课堂）按“节奏用途”重组 48 个动画预设的展示与默认值：分成入场错峰组（默认 320–450ms、组 each 80ms）、焦点强调组（含降权）、奖励/成功组（back/elastic，标注“仅奖励时刻”）、环境循环组（慢、低幅、可暂停）；卡片标出推荐时长/错峰/适用场景；把 easeOutBounce/easeOutElastic 打“正式场合慎用”标签，并在面板内置“删除测试/静音测试”引导。
- [medium]（播放运行时）把 quiz/fillBlank/matching/sortable/slider 等互动节点统一接入“确认时刻”反馈编排：按压 <80ms（scale 0.97 / 上移 1px）；正确 = punch 0.94→1.04→1 + 颜色/亮度闪 + 粒子 6–12 + 可选音效；错误 = 单次小抖动 ≤4px/250ms + 提示（不惩罚）；连续正确 combo 递增；里程碑 1–2s 可跳过；slider 拖动 linear 实时、松手 spring 回弹；保证反馈不遮挡答案与图示。
- [medium]（模板）为每套模板加“节奏卡（beat card）”与双演播模式：每页元数据记录总时长、拍点、焦点、互动点、点击次数与节奏曲线（快/慢/静）；提供教师演示模式（自动 + 可暂停/下一步/跳过）与学生探索模式（手动步进、重播本步、可回看）；模板详情页展示预计时长与节奏起伏，帮助教师按课堂时间选页。

#### 来源

- [Adobe Spectrum — Choreography（动效编排）](https://spectrum.adobe.com/foundations/motion/choreography)
- [Motion Choreography Patterns — stolinski/motion-skills SKILL.md](https://raw.githubusercontent.com/stolinski/motion-skills/aa804dc26c6d863a7c79cc1dfe8f2f6a4912b069/skills/motion-choreography-patterns/SKILL.md)
- [Motion Design Craft — CHOREOGRAPHY.md（PicsArt/gen-ai-skills，检索摘要）](https://github.com/PicsArt/gen-ai-skills/blob/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/CHOREOGRAPHY.md)
- [Cognite Aura — Motion（时长/错峰/缓动 token 与编排样例）](https://docs.cognite.com/cdf/aura/foundations/motion)
- [PowerPoint Animation Recipes（fralapo/awesome-agent-skills，Ch.03）](https://raw.githubusercontent.com/fralapo/awesome-agent-skills/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md)
- [Animation Principles — Presentations（dylantarre/animation-principles）](https://raw.githubusercontent.com/dylantarre/animation-principles/83597134ba8ff59838270f94d7ac7282ffa3b54d/docs/01-by-domain/presentations.md)
- [2dogppt — ppt怎么做动画效果：一页五个元素，节奏怎么排](https://www.2dogppt.com/blog/ppt-animation-timing-for-multiple-elements)
- [2dogppt — PPT怎么制作动画效果：三个参数定生死，操作顺序定效率](https://www.2dogppt.com/blog/ppt-animation-parameters-and-workflow)
- [2dogppt — 怎么做ppt动画效果：用途与设置](https://www.2dogppt.com/blog/ppt-animation-purpose-and-settings)
- [gold-standards-in-ai — Motion and Delight](https://raw.githubusercontent.com/developerz-ai/gold-standards-in-ai/main/docs/frontend-craft/motion-and-delight.md)
- [Flutter Cookbook — Create a staggered menu animation](https://docs.flutter.dev/cookbook/effects/staggered-menu-animation)
- [GSAP — Staggers](https://gsap.com/resources/getting-started/Staggers/)
- [GSAP — Position Parameter](https://gsap.com/resources/position-parameter)
- [Abstractopedia — Motion or Reveal Cue](https://abstractopedia.org/mechanisms/motion_or_reveal_cue/)
- [Designing Game Feel: A Survey（arXiv 2011.09201）](https://ar5iv.labs.arxiv.org/html/2011.09201)
- [After Effects motion design reference（codepawl/creator-generalist）](https://raw.githubusercontent.com/codepawl/creator-generalist/1de9b11014439ddf59a9bd615eddcc316b171ba7/plugins/3d-generalist/skills/animate-characters/references/motion-design-2d.md)
- [Rive Blog — Why importing Lotties isn't what Rive was built for](https://framer.rive.app/blog/why-importing-lotties-isn-t-the-workflow-rive-was-built-for)
- [airbnb/lottie-web issue #3064 — multiple segments loop the last segment only](https://github.com/airbnb/lottie-web/issues/3064)
- [Unity Manual — Animation State Machine](https://docs.unity3d.com/6000.2/Documentation/Manual/AnimationStateMachines.html)
- [Unity Manual — Animation transitions](https://docs.unity3d.com/6000.7/Documentation/Manual/class-Transition.html)
- [Duolingo Blog — What is the Duolingo streak?（韩文版，含 1.7% 数据）](https://blog.duolingo.com/ko/what-is-duolingo-streak/)
- [Duolingo Blog — Streak milestone design and animation](https://blog.duolingo.com/streak-milestone-design-animation/)
- [Duolingo character systems — Animate the confirmation moment](https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/animate-the-confirmation-moment.md)
- [Articulate Support — Storyline 360: Working with Triggers](https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers)
- [Canva Help — Edit element timing in your designs](https://www.canva.com/help/edit-element-timing/)
- [Canva Help — Apply, change, or remove animations](https://www.canva.com/en_au/help/animate-designs/)
- [Microsoft Learn — Animation Principles](https://learn.microsoft.com/en-us/windows/win32/lwef/animation-principles)
- [Alpizar, Adesope & Wong (2020) — A meta-analysis of signaling principle in multimedia learning](https://rd.springer.com/article/10.1007/s11423-020-09748-7)
- [Cromley & Chen (2025) — A meta-analysis of Richard Mayer's multimedia learning research](https://www.sciencedirect.com/science/article/pii/S1747938X25000673)
- [Höffler & Leutner (2007) — Instructional animation versus static pictures: A meta-analysis](https://www.sciencedirect.com/science/article/abs/pii/S0959475207001077)
- [Mayer (2017) — Using multimedia for e-learning](https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.12197)
- [ETR&D (2025) — Static, dynamic, or human? The role of slide dynamics and instructor cues in video lectures](https://link.springer.com/article/10.1007/s11423-025-10572-0)
- [Lasseter (1987) — Principles of Traditional Animation Applied to 3D Computer Animation](https://dl.acm.org/doi/pdf/10.1145/37402.37407?cookieSet=1)
- [ArtStation Magazine — 12 Principles of Animation](https://magazine.artstation.com/2020/12/12-principles-of-animation/)

### 7. 动效设计原则与转场语言

**核心结论**：调研方法：围绕「动效设计原则与转场语言」执行了 10+ 组 WebSearch（Disney 12 原则、Material 3 easing/duration tokens、Apple HIG Motion、IBM Carbon Motion、Material 转场与 choreography、match cut / zoom-through / parallax、中文游戏化课件、微交互动效规范、Mayer 多媒体学习、视差倍率、WCAG 2.3.3、PixiJS ticker、游戏化元分析；最后一轮中文 ISUX/微课时长检索时共享搜索预算耗尽），并用 WebFetch 逐条核实了关键来源（Material 官方 token 源文件与组件文档、Carbon、Apple HIG、W3C、PixiJS、HyperFrames / PicsArt / fy-code-animation / vawe 转场文档、Game-Anything game feel、builder.io 视差、appypie、火星时代游戏化设计）。Mayer 与元分析数据来自检索摘要、未逐篇抓全文，引用时已给效应量。
核心结论：「像 PPT」不是动画太少，而是四件事同时出问题——(1) 没有「交接物」，每页靠 fade/crossfade 硬换；(2) 全员同一种缓动、同一时刻、同一种时长（帧演工坊现状：页面转场默认 fade 420ms + easeInOutCubic；12 种转场全是接缝转场；入场预设 520–560ms + easeOutCubic；模板入场默认 afterPrev 80ms）；(3) 缺「预备—冲击—回稳」三级反馈，答对与答错一样平；(4) 转场、入场、阅读窗互相抢时间。建议用 M3 token 做时长/缓动骨架（16 档时长、emphasized/standard 曲线），用「交接物 + 速度/方向/轴匹配」做章节转场语法，用 stagger 编排 + 分级 game feel 预算补反馈，并把 reduce-motion、闪光上限和低端机降级写进导出运行时。

#### 关键发现

- **Disney 12 原则落到 UI：预备 100–300ms → 冲击 1–3 帧 → 回稳 150–400ms（5–10% 过冲）的三段式反馈**：12 条原则里与互动课件最相关的是 anticipation、squash & stretch、follow through & overlapping action、slow in & slow out、timing、arcs、exaggeration、secondary action（Wikipedia 原文）。游戏化落地把它压缩成三段：预备 100–300ms（点击到确认之间不要加预备）→ 冲击 1–3 帧达峰值 → 回稳 150–400ms，用 ease-out 加 5–10% 过冲；数字滚动 300–600ms，但 +10/−15 这类增量要当帧显示；不同部件错开时间（overlapping）；弧线只用于位移路径，进入/退出屏幕保持直线。（来源：https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **Material 3 的 token 体系：16 档时长 + 10 条缓动，核心口诀是「进入 decelerate、离开 accelerate、linear 只给循环/进度」**：material-web 官方 token 源文件实测值：short1–4 = 50/100/150/200ms，medium1–4 = 250/300/350/400ms，long1–4 = 450/500/550/600ms，extra-long1–4 = 700/800/900/1000ms。缓动：emphasized 与 standard 都是 cubic-bezier(0.2,0,0,1)；emphasized-decelerate (0.05,0.7,0.1,1)、emphasized-accelerate (0.3,0,0.8,0.15)；standard-decelerate (0,0,0,1)、standard-accelerate (0.3,0,1,1)；legacy 系为 (0.4,0,0.2,1)/(0,0,0.2,1)/(0.4,0,1,1)；linear (0,0,1,1) 仅用于持续循环。M3 Expressive（2025）改以弹簧参数化：spatial 可过冲回弹、effects（颜色/透明度）damping=1.0 禁止回弹，分 fast/default/slow 三档且设备自适应（小元素 fast、全屏 slow）。（来源：https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss , https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md , https://github.com/aiskillstore/marketplace/blob/f108f525068de829cc136d341bda212011761326/skills/abhixv/m3-expressive/references/motion.md , https://m3.material.io/blog/m3-expressive-motion-theming）
- **Material 四种转场模式给出「按关系选转场」的矩阵与默认值，编排要求单一焦点 + 逐项 ≤20ms 级联**：container transform（容器关联，如卡片/热点→详情）：入 300ms（long1）/ 出 250ms（medium2），legacy standard cubic-bezier(0.4,0,0.2,1)，scrim #52000000，内容在形变中段交叉淡入。shared axis（有空间/导航关系）：300ms；X=同级左右（forward 向左、backward 向右）、Y=上下步进、Z=父子层级缩放，组合是 SlideDistance/Scale + FadeThrough。fade through（无强关联页面）：300ms，先出后入并带轻微重叠（第三方 m3-motion 实现入项 0.92→1 放大、出 90ms / 入 210ms）。fade（屏内元素显隐）：入 150ms / 出 75ms，linear。编排（m1 Choreography）：保持单一焦点，多项入场「每项开始间隔不超过 20ms」、按可预测顺序（左→右、上→下）依次出现，禁止全员同时出现；触摸点径向扩散。（来源：https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md , https://m1.material.io/motion/choreography.html , https://www.npmjs.com/package/@aphrody/m3-motion）
- **Carbon 的 productive / expressive 双档适合解决「常态动效 vs 章节高潮」的分级，时长只有 6 档：70/110/150/240/400/700ms**：productive：微妙、高效、任务型（按钮状态、下拉、表格）；expressive：高可见，仅用于少数重大时刻（页面加载、主操作点击、提醒）。时长随距离与尺寸非线性增长：fast-01 70ms、fast-02 110ms、moderate-01 150ms、moderate-02 240ms、slow-01 400ms、slow-02 700ms；微交互反馈 90–120ms。曲线：productive standard (0.2,0,0.38,0.9) / entrance (0,0,0.38,0.9) / exit (0.2,0,1,0.9)；expressive (0.4,0.14,0.3,1) / (0,0,0.3,1) / (0.4,0.14,1,1)。评估四问：purposeful / responsive / meticulous / unobtrusive——用户经常注意到就删掉。（来源：https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview）
- **Apple HIG：克制、可取消、不为高频交互加动效；游戏要稳定 30–60fps；周边视野运动与约 0.2Hz 持续振荡要避免**：HIG Motion 要点：动效必须有目的，不能盖过体验；关键信息不能只靠动效传达（配声音/触觉）；反馈方向符合手势物理预期（从顶部拉下的面板不要横向关闭）；简短精准；高频交互默认不加动效；不要等动画结束才响应交互（可取消）；游戏目标稳定 30–60fps 并让玩家以降画质换性能/续航；visionOS 避免周边视野运动、避免约 0.2Hz 的持续振荡、位移优先用淡入淡出而非位移动画、提供静止参照物。（来源：https://developer.apple.com/design/human-interface-guidelines/motion , https://raw.githubusercontent.com/Prisma-Labs-Dev/apple-skills/refs/heads/main/skills/hig/motion.md）
- **「像 PPT」的最大特征是「每个切都 crossfade / 所有元素同入场 / 没有交接物」；转场本质是交接物 + 速度匹配**：vawe 提炼 10 种幻灯片破绽：all-at-once、crossfade-every-cut、cut-and-fade-in、dead-gap、equal-shots、one-thing-scenes、same-entrance、same-in-out、static-holds、swap-no-carry；限制是相邻两切不得同族、同一族全片 ≤2 次、camera-through 全片 1 次。PicsArt 的 Vector Law 四条：轴一致（x 对 x、y 对 y、scale 对 scale）；方向同号（绝不镜像）；速度匹配（出口末段 ease-in、入口首段 ease-out，或镜像 cubic-bezier 如 power4.in+power4.out）；相位对齐（入口首关键帧前移一个转场长度，出/入窗口重叠整段转场）。默认单侧位移仅约画幅 12%（1920 下约 ±230px），窗口 0.3–0.5s；硬切是合法默认；共享元素应走 matched-element 动画而不是叠化。（来源：https://raw.githubusercontent.com/vawe-hq/vawe/f5082e68ef91ad515433b6c7f36e2e63d7bc410b/site/content/blog/transitions.md , https://raw.githubusercontent.com/PicsArt/gen-ai-skills/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/TRANSITIONS.md , https://raw.githubusercontent.com/heygen-com/hyperframes-community-skills/ba7a0bb6d3567d124c51f6074625043bfe0b32eb/skills/vox-explainer/references/velocity-matched-transitions.md）
- **转场可用参数直接抄：五段时序、锚点容差 0–8px、zoom-through 0.3–0.5s、模糊预算 10px/18–20px**：fy-code-animation 把转场拆成五段：准备 0.15–0.4s → 接近 → 交接 E_HANDOFF（1 帧硬切或 0.08–0.18s 材质交叠）→ 到达 → 阅读窗，且「转场时长不能抵扣完整阅读窗」；match cut 锚点误差 0–8px@1080p；zoomThrough 用对数缩放、factor 2–4 / 0.4–0.8s；whipPan 0.16–0.35s、blur 8–20px；方向擦除软边 0.03–0.12 画幅、0.3–0.7s；圆形揭示 0.35–0.8s；遮挡物/幕布：0–0.18s 收、0.18s 换页、0.18–0.55s 展开；shared axis 位移 40–100px、scale 0.88→1。HyperFrames：Continuation Cut 总约 0.6s（出 0.2–0.4s，入 ≥ 出）；Zoom-Through 总约 0.4s（0.2s 出 + 0.5s 入重叠）；推镜出口 1→1.2、入口 0.75→1，拉镜出口 1→0.8、入口 1.25→1；模糊：文字 10px、整屏 18–20px、Rack-Focus 峰值 8–12px 且每 8 秒最多一次；文字级联 stagger 0.022s、间隔 0.05s×0.84 衰减；失败模式包括 direction flip、magnitude mismatch、same-frame re-dock、dead air。（来源：https://github.com/Akillll-DuoHe/fy-code-animation/blob/d9a545afa393b2ffab4f36e87371691daf8e502c/recipes/transitions.md , https://raw.githubusercontent.com/heygen-com/hyperframes-community-skills/ba7a0bb6d3567d124c51f6074625043bfe0b32eb/skills/vox-explainer/references/velocity-matched-transitions.md , https://hyperframes.heygen.com/catalog）
- **「游戏感」有可量化的预算表：小 80–150ms / 中 150–300ms（重大 50–60ms hit-stop）/ 大 250–600ms（100–120ms hit-stop、6–12px 震屏、20–40 粒子）**：延迟预算：0.1s 感知即时、1s 思维不中断、10s 注意力上限（Nielsen 1993）。画面反馈分三档：小 80–150ms、hit-stop 0、震屏 0px、粒子 0–4；中 150–300ms、重大时 hit-stop 50–60ms、震屏 0–4px/100–180ms、粒子 6–12；大 250–600ms、hit-stop 100–120ms、震屏 6–12px/150–300ms、粒子 20–40。震屏上限 ≤12px、平移 + ≤1° 旋转、100–300ms 衰减、方向背离冲击源、HUD/文字不震；闪光 ≤3 次/秒（WCAG 2.3.1），改用 ≥100ms 渐变边光；曲线：输入响应 80–150ms ease-out，入场 150–250ms ease-out（可过冲），离场 100–200ms ease-in，面板 200–300ms，场景切换 crossfade 300–500ms，linear 只用于进度/计时；音效与视觉成对，重复音高 ±5%。（来源：https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.appypie.com/blog/mobile-app-animation-guide , https://raw.githubusercontent.com/vawe-hq/vawe/f5082e68ef91ad515433b6c7f36e2e63d7bc410b/site/content/blog/transitions.md）
- **教育场景的「反装饰」约束：动效要当 signaling 而非 seductive details；2023 年元分析显示游戏化对投入/动机有中—大效应**：Mayer 多媒体学习原则（JCAL 2017）效应量：coherence d=0.70（剔除有趣但无关的细节）、signaling d=0.46（箭头/高亮/聚光/动态对比）、temporal contiguity d=1.30、segmenting d=0.70、multimedia d=1.67；动画中的动态 signaling 研究（de Koning 等综述、Boucheix 等）显示 cue 有助于信息提取，但效果受设计与学习者前置知识影响。2023 元分析：游戏化翻转课堂 SMD=0.769；游戏化 engagement 0.65、游戏化学习 achievement 1.09、motivation 0.46。中文实践（小怪物挖沙子）用「叙事三段 + 操控节奏由用户掌控 + 长按彩蛋 + 奖杯结算动画 + 小车交接转场」增强沉浸；游戏节目式 PPT 研究则指出手动翻页会导致节奏不一致。（来源：https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.12197 , https://hilt.harvard.edu/wp-content/uploads/2018/08/HILT_SpeakerSeries_Mayerslides.pdf , https://www.tandfonline.com/doi/full/10.1080/10494820.2023.2209791 , https://journal.iistr.org/index.php/IJLREE/article/download/1911/1151/13330 , https://www.hxsd.com/information/8588/ , https://onlinelibrary.wiley.com/doi/pdf/10.1002/jdd.70229）
- **减少动效与光敏限制必须进入导出运行时：WCAG 2.3.3 要求交互触发动效可关闭，且降级不是全关**：WCAG 2.3.3（AAA）：交互触发的非必要动效必须可关闭（prefers-reduced-motion 或用户开关），2.2.2 管自动播放；动画（大小/形状/位置/深度变化）在范围内，纯颜色/透明度变化不算；降级保留 ≤200ms 的 opacity/颜色，去掉 slide/parallax/zoom/3D，stagger→0 同时淡入，脉冲改静态描边+图标，闪光改慢淡。风险阈值：视差倍率 >0.7 易晕动、避免约 0.2Hz 持续振荡、闪光 ≤3 次/秒。PixiJS canvas 不会自动响应 CSS 媒体查询，需在 JS 里 matchMedia 监听，并在导出页提供手动开关。（来源：https://w3c.github.io/wcag/understanding/animation-from-interactions , https://w3c.github.io/wcag/techniques/css/C39 , https://site.builder.io/blog/parallax-scrolling-effect , https://www.appypie.com/blog/mobile-app-animation-guide）

#### 代表案例

- **Material Design 3 Motion / Material Motion（Google）**（https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss）：Google 跨平台设计系统的动效规范：16 档时长 token + 10 条 cubic-bezier 缓动 token 为骨架，定义 container transform、shared axis、fade through、fade 四种转场模式；2025 年 M3 Expressive 进一步用弹簧（spatial/effects × fast/default/slow）替代固有时长。
  - 机制：container transform：卡片/列表项→详情的容器形变，入 300ms、出 250ms，内容在形变中段交叉淡入，读成「同一个东西被打开」
  - 机制：shared axis：X/Y/Z 轴映射导航关系（同级左右、上下步进、父子层级），300ms，位移 + 淡入淡出
  - 机制：fade through：无强关联页面 300ms，先出后入、轻微重叠，避免「同时叠化」
  - 机制：fade：屏内元素显隐入 150ms / 出 75ms，linear
  - 机制：choreography：单一焦点、可预测顺序逐项入场、相邻间隔 ≤20ms；新表面从触摸点径向展开
  - 机制：M3 Expressive 弹簧：spatial 可过冲回弹；effects（颜色/透明度）damping=1.0 禁止回弹；小元素 fast、全屏 slow；按压抬升 3dp→8dp
  - 备注：是「按关系选转场」最完整的公开矩阵，可直接把时长/缓动表落到帧演工坊的动效 token。m3.material.io 为 JS 渲染页面，数值取自官方 material-web token 源文件与 Material Motion 组件文档（GitHub）。
- **IBM Carbon Motion**（https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview）：IBM 企业级设计系统的动效规范：把动效分为 productive（高效、低调，任务型界面）与 expressive（高可见、少数重大时刻）两档，配 6 档时长与 6 条缓动曲线。
  - 机制：双风格分级：常态操作走 productive；页面加载、主操作、提醒才用 expressive，避免全程高能
  - 机制：时长 70/110/150/240/400/700ms，随距离与尺寸非线性增长
  - 机制：缓动：productive standard (0.2,0,0.38,0.9)、entrance (0,0,0.38,0.9)、exit (0.2,0,1,0.9)；expressive 对应 (0.4,0.14,0.3,1)/(0,0,0.3,1)/(0.4,0.14,1,1)
  - 机制：微交互反馈 90–120ms；对用户输入用 ease-out；永久离场用 exit 曲线加速离开
  - 机制：评估四问：purposeful / responsive / meticulous / unobtrusive——用户经常注意到就删掉
  - 备注：适合给帧演工坊建立「课堂常态=productive、章节高潮=expressive」两级动效风格，并把 6 档时长作为比 M3 更短更克制的第二套 token。
- **Apple HIG Motion（含游戏与 visionOS 条目）**（https://developer.apple.com/design/human-interface-guidelines/motion）：Apple 人机界面指南 Motion 章节：动效原则、反馈、可取消性、帧率、visionOS 与游戏条目。
  - 机制：purpose over decoration：动效服务体验，不喧宾夺主
  - 机制：brief & precise：短而准的反馈动画常比大动画更有效
  - 机制：motion optional / cancelable：不阻塞交互，用户可随手中断；关键信息不能只靠动效传达，需配声音/触觉
  - 机制：realistic feedback：反馈方向与手势一致（从顶部拉下的面板不要横向关闭）
  - 机制：avoid motion on frequent interactions：高频交互默认不加动效
  - 机制：games：稳定 30–60fps 并允许降画质换性能/续航；visionOS：避免周边视野运动、避免约 0.2Hz 持续振荡、位移优先用淡入淡出
  - 备注：对课堂投影场景很关键：老师连续翻页时不应每次都放长动效；拖拽、连线类交互要能中途打断。
- **HyperFrames 速度匹配转场体系（Vox explainer 风格）**（https://raw.githubusercontent.com/heygen-com/hyperframes-community-skills/ba7a0bb6d3567d124c51f6074625043bfe0b32eb/skills/vox-explainer/references/velocity-matched-transitions.md）：以「在速度峰值处切、切点两侧方向与速度匹配」为核心的转场技法文档与模板目录：Continuation Cut、Zoom-Through、Inverse Zoom、Rack-Focus Blur-Cut、Word-Cascade Cut，以及 Parallax Zoom/Unzoom、Text Match Cut、UI Focus Zoom、Camera Punch-In 等模板。
  - 机制：镜像缓动：出口 power4.in + 入口 power4.out 拼成 power4.inOut，速度在切点连续
  - 机制：缩放符号规则：推镜 1→1.2 接 0.75→1；拉镜 1→0.8 接 1.25→1，方向反了就读成弹回
  - 机制：模糊预算：文字 10px、整屏 18–20px、Rack-Focus 峰值 8–12px 且每 8 秒最多一次
  - 机制：位移只走画幅约 12%（1920 下约 230px），不整屏飞出
  - 机制：失败模式清单：direction flip、magnitude mismatch、same-frame re-dock、dead air、opacity 拖太久、分组滑动单曲线急停
  - 机制：文字级联：stagger 0.022s/词、间隔 0.05s 起按 ×0.84 衰减、Y 偏移三档 60–80/40–50/30–48px
  - 备注：电影级转场最直接的参数来源；Continuation Cut（总约 0.6s，出 0.2–0.4s，入 ≥ 出）与 Zoom-Through（总约 0.4s）适合做帧演工坊的章节转场与模板封面。
- **PicsArt motion-design-craft：TRANSITIONS.md（matched-element + Vector Law）**（https://raw.githubusercontent.com/PicsArt/gen-ai-skills/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/TRANSITIONS.md）：面向生成式动画/视频的转场规则文档：主张同一元素跨镜变形（smart animate）是主路径、接缝转场只是兜底，并给出四条接缝连续性铁律与自然时长窗口表。
  - 机制：matched-element：带同一 matchKey 的图层从 A 态动到 B 态、共享框架不动——「两帧共用元素还去 crossfade，就是在做幻灯片」
  - 机制：zoom 关系当作镜头运动：B 是 A 的放大局部时，用 scale/translate 把整幅画面推进到 B 的取景，而非叠化
  - 机制：Vector Law：轴一致、方向同号、镜像缓动（出 ease-in / 入 ease-out）、相位对齐（窗口重叠整段转场）
  - 机制：默认窗口 0.3–0.5s、单侧位移约画幅 12%，硬切是合法默认
  - 机制：自然窗口表：crossfade 0.3–0.6s、blur_dissolve 0.5–0.8s、slide 0.3–0.6s、zoom_through 0.3–0.5s、iris/shape_reveal 0.4–0.7s、page_curl 0.4–0.8s；stylized 仅用于强调节拍
  - 备注：对「像 PPT」的直接诊断：帧演工坊现有 12 种转场全是接缝转场、默认 fade，没有「同元素跨页延续」的机制；建议给页面/节点加 matchKey 语义。
- **「小怪物挖沙子」游戏化课件（火星时代中文实践）**（https://www.hxsd.com/information/8588/）：把互动题包装成故事的三段式课件设计：开始页（前情 + 动效氛围 + 操作指引动画 + ready go）→ 答题页（拖动小怪物挖通沙子拼词）→ 结束反馈页（奖杯 + 大幅鼓励动画 + 小车转场进下一关），并扩展到 240+ 题型。
  - 机制：叙事包装：开始—答题—结算三段，先给操作指引动画且允许跳过
  - 机制：操控节奏由用户掌控：快拖快挖、慢拖慢挖（跟手）
  - 机制：长按彩蛋：持续挖土、频率提高、随机掉宝石制造惊喜
  - 机制：转场有交接物：小怪物坐小车进入下一关
  - 机制：奖励时刻放大：结束页大幅鼓励动画 + 音效，传递情绪价值
  - 备注：中文行业里与「连续多动画 + 强反馈」最贴近的案例；可直接借鉴到帧演工坊的「开始页—任务页—结算页」模板结构与长按/连击彩蛋。
- **TES「Interactive Suitcase Quiz Game」与 Wiley 游戏节目式 PPT 研究**（https://www.tes.com/en-au/teaching-resource/interactive-suitcase-quiz-game-gamified-powerpoint-with-timer-feedback-and-recap-activity-13443298）：前者是游戏化 PPT 模板（30 秒自动计时、已答淡出、正确/错误反馈页、总结反思页）；后者是牙科教育期刊对「高速彩色方块动画 + 音效模拟综艺抽题」课堂实践的研究。
  - 机制：30 秒自动计时 + 已答淡出（状态可视）
  - 机制：正确/错误分支反馈页 + 结尾 recap
  - 机制：综艺式抽题：高速彩色方块 + 音效，制造随机与期待
  - 机制：研究发现：手动翻页会造成节奏不一致，说明系统内置节拍比靠老师临场点击更稳
  - 备注：说明「计时器 + 分支反馈 + 结算页」是已验证的游戏化课件骨架，但触发必须程序化、节奏可控，不能依赖手动翻页。

#### 可执行参数与节奏经验

- **Material 四种转场模式的时长与缓动默认值**：container transform：入 300ms / 出 250ms，legacy standard cubic-bezier(0.4,0,0.2,1)，scrim #52000000；shared axis：300ms，X=同级左右（forward 向左、back 向右）、Y=上下步进、Z=层级缩放；fade through：300ms（先出后入、轻微重叠）；fade：入 150ms / 出 75ms，linear。M3 新曲线：standard/emphasized (0.2,0,0,1)，emphasized-decelerate (0.05,0.7,0.1,1)，emphasized-accelerate (0.3,0,0.8,0.15)。页面级转场默认 300ms，尽量不超过 400ms。（来源：https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md , https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss , https://github.com/MiniMax-AI/skills/blob/main/skills/android-native-dev/references/motion-system.md）
- **全局动效时长阶梯（跨系统对照）**：微反馈（hover/按压/涟漪）50–100ms（Carbon 90–120ms）；短 100–200ms（开关、简单转场）；中 200–300ms（展开/揭示/弹层）；长 300–500ms（页面转场、复杂编排）；桌面端 150–200ms；上限 400–500ms，超过 600ms 基本不可接受。入场比出场长约 30–50%（出场取入场 70–80%）；距离翻倍时长约 ×1.3–1.6。参考阶梯：Carbon 70/110/150/240/400/700ms；Ant Design fast 100 / mid 200 / slow 300ms，页面级 150/300/450/600ms。（来源：https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview , https://www.appypie.com/blog/mobile-app-animation-guide , https://motion.ant.design/language/speed , https://github.com/MiniMax-AI/skills/blob/main/skills/android-native-dev/references/motion-system.md）
- **转场接缝四铁律（Vector Law）与默认位移**：轴一致（x 对 x、y 对 y、scale 对 scale）；方向同号（绝不镜像）；速度匹配（出口收尾 ease-in、入口开头 ease-out，或 power4.in + power4.out 镜像）；相位对齐（入口首帧前移一个转场窗口，使出/入窗口重叠整段转场）。默认窗口 0.3–0.5s，每侧位移约画幅 12%（1920 宽约 ±230px），不要整屏飞出；硬切是合法默认；无共同元素时用硬切或短叠化，不制造虚假物理因果。（来源：https://raw.githubusercontent.com/PicsArt/gen-ai-skills/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/TRANSITIONS.md , https://raw.githubusercontent.com/heygen-com/hyperframes-community-skills/ba7a0bb6d3567d124c51f6074625043bfe0b32eb/skills/vox-explainer/references/velocity-matched-transitions.md）
- **缩放穿越 zoom-through / 推拉镜头参数**：推镜：出口 scale 1→1.2、入口 0.75→1（两段同向放大）；拉镜：出口 1→0.8、入口 1.25→1。总时长 0.3–0.5s（总约 0.4s = 0.2s 出 + 0.5s 入重叠），或按对数插值 factor 2–4 / 0.4–0.8s。模糊：文字 ≤10px、整屏 18–20px、Rack-Focus 峰值 8–12px（上限 16–18px）且每 8 秒最多一次。cut 落在速度峰值，在 cut±0.1s 检查方向与量级；禁止同帧 re-dock 与空帧。（来源：https://raw.githubusercontent.com/heygen-com/hyperframes-community-skills/ba7a0bb6d3567d124c51f6074625043bfe0b32eb/skills/vox-explainer/references/velocity-matched-transitions.md , https://github.com/Akillll-DuoHe/fy-code-animation/blob/d9a545afa393b2ffab4f36e87371691daf8e502c/recipes/transitions.md）
- **逐项入场编排（stagger / cascade / hero-first）**：Material 官方：每项间隔 ≤20ms、按可预测顺序（左→右、上→下）从单焦点级联，禁止全员同时出现。落地参考：3–5 项 50ms、6–10 项 30ms、10+ 项 20ms，全体 stagger 总时长封顶 800ms；退出逆序且步长更紧（30ms）；hero-first：标题 0ms → 副文案 200ms → CTA 300–400ms → 配图 300ms，每一步在前一步结束前 200–400ms 开始（重叠）。（来源：https://m1.material.io/motion/choreography.html , https://raw.githubusercontent.com/soilmass/motion-design-agent/refs/heads/main/skills/sequencing/SKILL.md , https://github.com/MiniMax-AI/skills/blob/main/skills/android-native-dev/references/motion-system.md）
- **游戏感反馈预算（小 / 中 / 大三档）**：小：80–150ms、hit-stop 0ms、震屏 0px、粒子 0–4；中：150–300ms、重大时 hit-stop 50–60ms、震屏 0–4px/100–180ms、粒子 6–12；大：250–600ms、hit-stop 100–120ms、震屏 6–12px/150–300ms、粒子 20–40。震屏上限 ≤12px、100–300ms 衰减、平移 + ≤1° 旋转、方向背离冲击源、UI 与文字不震；数字滚动 300–600ms 但 delta 当帧出现；闪光 ≤3 次/秒，用 ≥100ms 渐变边光/暗角替代全屏爆闪。（来源：https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://raw.githubusercontent.com/vawe-hq/vawe/f5082e68ef91ad515433b6c7f36e2e63d7bc410b/site/content/blog/transitions.md）
- **缓动曲线选择表（含弹簧）**：对用户输入/入场：ease-out / emphasized-decelerate；离场：ease-in / emphasized-accelerate；屏内位移与尺寸：ease-in-out / emphasized；持续循环（进度、计时、旋转）：linear。弹性/过冲只用于 position/scale/rotation，过冲 5–10%，用可打断、可重定向的弹簧；颜色与透明度禁止过冲（effects damping=1.0），弹跳不得作用于透明度。（来源：https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://github.com/aiskillstore/marketplace/blob/f108f525068de829cc136d341bda212011761326/skills/abhixv/m3-expressive/references/motion.md , https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview）
- **视差层速比与防晕动阈值**：背景 0.1–0.3x、中景 0.4–0.6x、前景 0.7–0.9x、内容与文字 1.0x（可选 -0.2~-0.5x 反向漂浮）；相邻层差 10–30%（推荐区间 0.2–0.5），单层倍率不超过 0.7（超过易晕动）；最多 3 层（上限 5）；文字永远 1.0x；只动 transform + will-change；reduce-motion 时静态化。（来源：https://site.builder.io/blog/parallax-scrolling-effect , https://github.com/199-biotechnologies/motion-dev-animations-skill/blob/HEAD/examples/parallax-layers.md , https://github.com/nateherkai/scroll-craft/blob/75d81f74e83692add18cd7a8a8e078b8a887a579/plugins/nateherk-design/skills/scroll-craft/references/devices.md）
- **响应与渲染预算（引擎侧）**：输入→视觉响应目标 100ms 内（0.1s 感知即时；1s 思维连续；10s 注意力上限）；稳定 60fps（16.7ms/帧），游戏可接受 30–60fps 并允许降画质。PixiJS v8 ticker：maxFPS 默认 0（不限）可设 30 降级；minFPS 默认 10 用于夹紧 delta；动画用 ticker.deltaMS/deltaTime 计时而非帧数；只动 transform/opacity，不同时 tween width/height/top/left。（来源：https://pixijs.com/8.x/guides/concepts/render-loop , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.appypie.com/blog/mobile-app-animation-guide）
- **减少动效 / 光敏降级映射**：prefers-reduced-motion: reduce 或用户开关时：去震屏、视差、zoom punch、大位移；滑动/缩放→交叉淡入（≤150–200ms）或瞬时；stagger→0（同时淡入）；脉冲高亮→静态描边 + 图标；闪烁→慢淡；保留 opacity/颜色与必要状态反馈。WCAG 2.3.1：任意 1 秒内闪光 ≤3 次，避免饱和红全屏脉冲与高对比条纹。JS/Pixi 侧用 matchMedia('(prefers-reduced-motion: reduce)') 单独监听。（来源：https://w3c.github.io/wcag/understanding/animation-from-interactions , https://w3c.github.io/wcag/techniques/css/C39 , https://www.appypie.com/blog/mobile-app-animation-guide , https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **转场五段时序与阅读窗**：准备 0.15–0.4s（被交接物起势）→ 接近 → 交接 E_HANDOFF（1 帧硬切或 0.08–0.18s 材质交叠）→ 到达 → 阅读窗；转场时长不得抵扣阅读窗；单页入场序列总时长建议 ≤1s；同组镜头时长避免落在 ±15% 内（equal-shots）；每页至少 1 个与内容相关的 moving hold 避免 static-holds；相邻两切不得同族、同一族全片 ≤2 次、camera-through 全片 1 次。（来源：https://github.com/Akillll-DuoHe/fy-code-animation/blob/d9a545afa393b2ffab4f36e87371691daf8e502c/recipes/transitions.md , https://raw.githubusercontent.com/vawe-hq/vawe/f5082e68ef91ad515433b6c7f36e2e63d7bc410b/site/content/blog/transitions.md）
- **帧演工坊现状默认值与目标值对照**：现状（代码实测）：页面转场默认 fade 420ms + easeInOutCubic；12 种转场（none/fade/slide×4/push/zoom/flip/wipe/circle/blinds/cube）；入场预设 520–560ms + easeOutCubic；模板入场默认 afterPrev 80ms。目标：转场默认 300ms 并按进入/离开拆曲线；入场压到 180–320ms；stagger 改为按项数自适应 20–50ms、总长 ≤800ms；每个模板页指定 1 个交接物；让 12 种接缝转场升级为带交接语义的转场族。（来源：https://www.appypie.com/blog/mobile-app-animation-guide , https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss , https://m1.material.io/motion/choreography.html）

#### 常见设计陷阱

- **每个切都 crossfade、所有元素同一时刻同一预设入场（slideshow 破绽）**：vawe 的 10 种 tell 里 all-at-once、crossfade-every-cut、same-entrance、same-in-out、swap-no-carry 是最常见命中项；规则是相邻两切不得同族、同族全片 ≤2 次、每页入场按可预测顺序级联。当前帧演工坊默认转场 fade、入场 12 个预设共用 520–560ms easeOutCubic 且模板 afterPrev 仅 80ms，正好命中 same-entrance 与（弱）all-at-once。
- **没有交接物，A 退场回零速度、B 从零速度起身 → dead beat / swap-no-carry；方向或缩放符号镜像 → 弹回感与橡皮筋**：出口收尾用 ease-in、入口开头用 ease-out 且窗口重叠整段转场；同轴同号；推镜 1→1.2 接 0.75→1、拉镜 1→0.8 接 1.25→1，量级不匹配时模糊也遮不住；无共同元素就老实硬切，不要用花哨转场掩盖结构问题。切点附近 ±0.1s 检查方向和速度。
- **入场时长一味拉长，节奏拖沓**：520–560ms 入场 + 80ms 级联 + 420ms 转场，一页 4 个元素就要 1.5s 以上；推荐入场 150–250ms（最多 180–320ms）、stagger 20–50ms 且总长 ≤800ms，出场取入场 70–80%；超过 400–500ms 就读成迟钝，超过 600ms 基本不可接受（加载/进度除外）。
- **弹跳/过冲滥用，尤其是对 opacity/color 使用 spring 或弹性曲线**：M3 Expressive 明确规定 effects（颜色/透明度）damping=1.0 且永不过冲，spatial 才允许过冲回弹；弹跳淡入会读成故障（glitch）。过冲控制在 5–10%，只给 position/scale/rotation；squash & stretch、bounceIn 只用于图形/图标，不要用在整段文字或面板上。
- **动效装饰化、抢阅读窗、seductive details 降低学习**：Mayer coherence 原则（d=0.70）表明与内容无关的「有趣细节」会降低学习；转场时长不得抵扣新页阅读窗（交接后重新计阅读窗）；每页只围绕 1 个焦点做 signaling；游戏节目式 PPT 研究也发现手动触发会让节奏忽快忽慢，自动节拍比临场点击可靠。
- **视差/大幅缩放/闪光带来的晕动与光敏风险，以及 canvas 漏做 reduce-motion**：单层视差倍率 >0.7、大范围平移缩放、约 0.2Hz 持续振荡都易引发晕动；闪光每秒 ≤3 次（WCAG 2.3.1），用 ≥100ms 的渐变边光替代全屏爆闪；WCAG 2.3.3 要求用户可关闭交互触发动效。CSS 的 prefers-reduced-motion 管不到 PixiJS canvas 与内联 JS 动画，导出 HTML 要单独用 matchMedia 监听并给手动开关。
- **动画阻塞交互、不可取消，自动翻页与动画互相打架**：HIG 要求不要等动画结束才响应、高频交互不加动效；拖拽/连线必须可中途打断并跟手（小怪物挖沙子案例强调节奏由用户掌控）；autoAdvance 在转场或入场进行中必须暂停，否则会出现「动画还没播完就翻页」的断裂感。
- **性能与降级缺位，反而更像「卡顿的 PPT」**：同时 tween width/height/top/left、文字上用 20px 模糊、粒子无对象池或瞬间上百个、低端机没有降级都会掉帧；只动 transform/opacity、模糊按 10px/18–20px 分档、粒子对象池、PixiJS ticker minFPS=10 夹紧 delta 并支持 maxFPS=30 降级。

#### 对帧演工坊的落地建议

- [high]（播放运行时）「交接式转场调度」重构 gotoPage：为每页转场增加交接配置（交接物＝节点 id 或热点、轴 X/Y/Z、方向 forward/back、范围局部/整屏）。实现 Vector Law：出口片段收尾 easeIn、入口片段开头 easeOut，入口时间轴前移一个窗口使出/入重叠；同轴同号；缩放符号一致（推 1→1.2 接 0.75→1，拉 1→0.8 接 1.25→1）。默认窗口 300–500ms、单侧位移 12%（1920 下约 ±230px）。转场期间保持可点击，允许中途打断直接结算到目标页；reduce-motion 时降级为 150–200ms 交叉淡入。
- [high]（播放运行时）转场族扩充（在现有 12 种 TransitionType 上）：新增 sharedAxisX/Y/Z（300ms）、fadeThrough（300ms）、containerTransform（入 300/出 250ms）、zoomThrough（0.3–0.5s）、matchCut（锚点误差 ≤8px@1080p）、whipPan（0.16–0.35s，blur 8–20px）、circleIris（0.35–0.8s）、occluder/curtain 幕布（0–0.18s 收、0.18s 换页、0.18–0.55s 展开）。按关系自动推荐：同级翻页→sharedAxisX；上下步进→sharedAxisY；父子层级（热点→详情）→containerTransform/zoomThrough；无关联章节→fadeThrough；硬切可选。所有时长与缓动走 token 下拉而非自由输入。
- [high]（模板）11 套教学模板「一模板一转场主题」并压缩入场：光合作用→zoomThrough/matchCut（叶绿体→光反应位点）；勾股定理→containerTransform/zoomThrough（正方形面积→斜边）；山居秋暝→sharedAxisX + 两层视差；凸透镜成像→push/zoomThrough；丝绸之路→sharedAxisX/pan + 三层视差；水循环→sharedAxisY + 粒子；酸碱中和→色彩洪泛（≥100ms 渐变，禁止爆闪）；分数入门→containerTransform（圆形披萨→分数条）；火场逃生→whipPan + 震屏（≤4px/100–180ms）+ 速度线；Python 入门→打字机 + matchCut。同时把模板中 520–560ms 入场统一压到 180–320ms，afterPrev 80ms 改为按项数 20–50ms、单页总长 ≤800ms。
- [medium]（模板）每页加入「节拍（beat）」与 moving hold：定义 0–3 个节拍，入场后按 150–300ms 间隔依次触发二次动作（pulse/pop/highlight），避免进场后整页静止（static-holds）；静止页面保留 1 个 ambient 循环（呼吸/漂浮/粒子，周期 1.5–3s、幅度 ≤2% 或 ≤6px）。每 3–5 页安排一次强转场（camera-through 全片仅一次），其余用弱转场，避免相邻同族。
- [high]（播放运行时）反馈分层「juice 预算」：建立 EventFeedbackBus，为 21 类互动节点接入三档——小（点击/选中）80–150ms 缩放或涟漪；中（单题对错）150–300ms：答对 6–12 粒子 + 数字滚动 300–600ms（delta 当帧显示）、答错 0–4px 震屏 100–180ms + ≥100ms 渐变边光；大（连击 ≥3、通关）250–600ms：100–120ms hit-stop + 6–12px 震屏 150–300ms + 20–40 粒子。全部可配置、可按节点强度覆盖；震屏方向背离冲击源、文字不震；闪光 ≤3 次/秒。
- [high]（编辑器）编辑态动效编排面板与「节奏体检」：时长下拉按 16 档 token 并显示区间标签；缓动预设直接显示 cubic-bezier 与语义（进入/离开/强调/弹簧）；「自动编排」按钮按节点数算 stagger（3–5→50ms、6–10→30ms、10+→20ms，总长≤800ms）并优先主焦点节点；lint 规则：入场 >400ms 警告、同级 delay 全 0 提示 all-at-once、整页同一入场预设提示 same-entrance、相邻页转场同族提示、转场 >600ms 警告、单页入场总长 >1s 警告。
- [medium]（编辑器）预设库按原则重组与补齐：给 48 预设加元数据（时长/缓动/是否可降级/同族 id），补 6 类缺失预设——预备 anticipation（蓄力/下压）、跟随过冲 follow-through（5–10%）、弧线路径 arc、挤压拉伸 squash & stretch（仅图形图标）、速度线/幕布（speed-line、curtain）、镜头推入 camera punch-in；并限制 bounceIn 等只作用于 position/scale」，不得用于 opacity/color。
- [medium]（播放运行时）视差与镜头层（camera rig）：页面根容器挂 camera(x/y/scale)，背景层增加 depth 字段（背景 0.1–0.3x、中景 0.4–0.6x、前景 0.7–0.9x、内容 1.0x）；相邻层差 10–30%、最多 3 层、>0.7 在编辑器中告警；文字永远 1.0x；reduce-motion 全部归位。用于山居秋暝、丝绸之路、水循环。
- [medium]（播放运行时）弹簧与物理缓动：在 animator 的 EasingName 之外增加 Spring 类型（stiffness / damping / initialVelocity），只允许空间属性（x/y/scale/rotation）；opacity/color 走 cubic-bezier 且 damping=1；弹簧可被新输入打断并重定向（拖拽、快速翻页）。离线 HTML 中可预先采样为 CSS linear() 曲线或自定义 ticker 积分，保证不依赖外部库。
- [high]（导出）导出运行时一致性、降级与可访问性：导出的独立 HTML 内嵌同一套 token 与转场运行时；内置 prefers-reduced-motion 检测 + 页面内「减弱动效」开关（WCAG 2.3.3/2.2.2）；降级映射（去视差/震屏/缩放；stagger→0；crossfade ≤200ms；闪光改慢淡）；闪光 ≤3 次/秒；连续 2s FPS <45 时自动关视差/粒子或 ticker.maxFPS=30；导出配置内联 transition/handoff 元数据。
- [medium]（声音）声音桥与音效预算：每个转场/大事件配 80–150ms 声音桥（whoosh/chime），音频峰值对齐 E_HANDOFF；小/中/大反馈用不同音色，重复时音高 ±5% 防疲劳；声音必须有视觉 twin；首次用户手势后 resume AudioContext；导出支持静音与音量分离；模板内置默认音效包但不强制。
- [high]（UX/课堂）课堂投影节奏与阅读窗：新页内容稳定后才开始计阅读窗；autoAdvance 至少留 1.5–2s 阅读时间且动画进行中不翻页；可按页设置停留节拍（3–8s 后自动触发第 2 个 beat）；提供「教师投影模式」与「学生自主探索模式」两套节奏预设；翻页/拖拽动画允许中途打断（HIG 可取消），空格/方向键即时响应。
- [low]（播放运行时）性能预算与降级链：编辑器主关键帧仅暴露 transform/opacity（尺寸变化用 scale 实现）；模糊阈值：文字层 ≤10px、整屏 18–20px、不对文字做全屏 blur；粒子复用现有 pixiPools 并限制同屏 ≤40；ticker minFPS=10 夹紧 delta、空闲停渲染；低端机降级链：关视差→关粒子→maxFPS=30。

#### 来源

- [Wikipedia — Twelve basic principles of animation（Disney 12 条动画原则）](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)
- [Material Design 3 官方动效 token（material-web v0_192，16 档时长 + 10 条缓动）](https://raw.githubusercontent.com/material-components/material-web/main/tokens/versions/v0_192/_md-sys-motion.scss)
- [Material Components Android — Motion.md（四种转场模式的默认值与用法）](https://raw.githubusercontent.com/material-components/material-components-android/master/docs/theming/Motion.md)
- [Material Design — Choreography（单焦点、逐项 ≤20ms 级联、径向扩散）](https://m1.material.io/motion/choreography.html)
- [Material Design 3 — Motion overview](https://m3.material.io/styles/motion/overview)
- [M3 Expressive: New Motion System（Google 官方博客）](https://m3.material.io/blog/m3-expressive-motion-theming)
- [M3 Expressive motion 参考（spatial/effects 弹簧、damping=1.0）](https://github.com/aiskillstore/marketplace/blob/f108f525068de829cc136d341bda212011761326/skills/abhixv/m3-expressive/references/motion.md)
- [Android motion system 指南（M3 时长、缓动、编排、stagger、FAB 抬升）](https://github.com/MiniMax-AI/skills/blob/main/skills/android-native-dev/references/motion-system.md)
- [@aphrody/m3-motion（shared axis / fade through / container transform 时长与缩放实现）](https://www.npmjs.com/package/@aphrody/m3-motion)
- [IBM Carbon Design System — Motion overview（productive/expressive、时长与缓动）](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview)
- [Apple Human Interface Guidelines — Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- [Apple HIG Motion 文本镜像（WebFetch 核实用）](https://raw.githubusercontent.com/Prisma-Labs-Dev/apple-skills/refs/heads/main/skills/hig/motion.md)
- [W3C WCAG 2.3.3 Animation from Interactions — Understanding](https://w3c.github.io/wcag/understanding/animation-from-interactions)
- [W3C WCAG Technique C39 — prefers-reduced-motion](https://w3c.github.io/wcag/techniques/css/C39)
- [HyperFrames — Velocity-Matched Transitions（速度匹配转场参数与失败模式）](https://raw.githubusercontent.com/heygen-com/hyperframes-community-skills/ba7a0bb6d3567d124c51f6074625043bfe0b32eb/skills/vox-explainer/references/velocity-matched-transitions.md)
- [HyperFrames Catalog（Parallax Zoom、Zoom Through、Text Match Cut、Camera Punch-In 等模板）](https://hyperframes.heygen.com/catalog)
- [PicsArt motion-design-craft — TRANSITIONS.md（matched-element、Vector Law、自然窗口表）](https://raw.githubusercontent.com/PicsArt/gen-ai-skills/648a58496f8f96d5501bde671812ae8ddf8fc0dd/skills/motion-design-craft/references/TRANSITIONS.md)
- [fy-code-animation — 转场 recipes（五段时序、锚点 0–8px、zoomThrough、whipPan）](https://github.com/Akillll-DuoHe/fy-code-animation/blob/d9a545afa393b2ffab4f36e87371691daf8e502c/recipes/transitions.md)
- [vawe — Motion graphics transitions: 12 types, 10 mistakes（12 种交接家族与 10 种幻灯片破绽）](https://raw.githubusercontent.com/vawe-hq/vawe/f5082e68ef91ad515433b6c7f36e2e63d7bc410b/site/content/blog/transitions.md)
- [Game-Anything — game feel reference（三段式反馈、juice 预算、hit-stop/震屏/闪光/减动效）](https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md)
- [Appypie — Mobile App Animation Guide（200ms 法则、时长表、距离/频率规则）](https://www.appypie.com/blog/mobile-app-animation-guide)
- [Builder.io — Parallax scrolling effect（层速比、0.7 晕动阈值、3 层结构）](https://site.builder.io/blog/parallax-scrolling-effect)
- [199-biotechnologies — parallax-layers.md（视差层速比 0.1–1.0 与反向漂浮）](https://github.com/199-biotechnologies/motion-dev-animations-skill/blob/HEAD/examples/parallax-layers.md)
- [scroll-craft — devices.md（相邻视差层 10–30%、3 层为宜）](https://github.com/nateherkai/scroll-craft/blob/75d81f74e83692add18cd7a8a8e078b8a887a579/plugins/nateherk-design/skills/scroll-craft/references/devices.md)
- [MetaMotion — sequencing skill（stagger token 表、项数缩放、800ms 封顶、退出逆序、hero-first）](https://raw.githubusercontent.com/soilmass/motion-design-agent/refs/heads/main/skills/sequencing/SKILL.md)
- [火星时代 — 如何进行游戏化设计（小怪物挖沙子三段叙事、彩蛋、转场、240+ 题型）](https://www.hxsd.com/information/8588/)
- [火星时代 — UI 动效设计的原则和标准详解（中文动效规范译文）](https://www.hxsd.com/information/29031/)
- [Mayer — Using Multimedia for e-Learning (JCAL, 2017)（coherence/signaling/segmenting 效应量）](https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.12197)
- [Mayer — Harvard HILT 讲座幻灯片（多媒体学习原则效应量汇总）](https://hilt.harvard.edu/wp-content/uploads/2018/08/HILT_SpeakerSeries_Mayerslides.pdf)
- [Gamified flipped classroom meta-analysis (2023)（SMD=0.769）](https://www.tandfonline.com/doi/full/10.1080/10494820.2023.2209791)
- [Instructional Game Strategies: Meta-Analysis of Gamification and Game-Based Learning（engagement 0.65 / achievement 1.09）](https://journal.iistr.org/index.php/IJLREE/article/download/1911/1151/13330)
- [Wiley — Quiz Game Show With PowerPoint and Zoom（游戏节目式抽题课堂研究）](https://onlinelibrary.wiley.com/doi/pdf/10.1002/jdd.70229)
- [TES — Interactive Suitcase Quiz Game（30 秒计时、已答淡出、对错反馈页、recap）](https://www.tes.com/en-au/teaching-resource/interactive-suitcase-quiz-game-gamified-powerpoint-with-timer-feedback-and-recap-activity-13443298)
- [PixiJS v8 — Render Loop（ticker maxFPS/minFPS、deltaMS、targetFPMS）](https://pixijs.com/8.x/guides/concepts/render-loop)
- [Ant Motion — Speed（Ant Design 动效时长阶梯与缓动选择）](https://motion.ant.design/language/speed)

### 8. 声音与音乐反馈设计

**核心结论**：围绕「游戏 UI 音效设计 / Duolingo 与 Kahoot 的声音反馈 / 正确·错误·连击·计时·转场·庆祝音效 / 循环音乐与闪避（ducking）/ Web Audio 程序化合成 / 静音与听觉无障碍」完成了 16 组不同关键词检索，并对 20+ 关键来源做了逐页抓取核实。核心结论：让课件“像游戏”的不是更响、更多的声音，而是六个可量化机制——（1）事件→固定语义音的声库：确认 50–200 ms、完成 ≤1 s，按功能 50–1200 ms 分级，以 600 Hz–2 kHz 中高频为主、UI 音高通 150–200 Hz、attack ≥1 ms；（2）错误反馈温和且独立（200–400 ms、增益 0.3–0.35），不刺耳、不羞辱，配正确答案+解析+重试；（3）音程即语义：上行五度=确认、下行五度=取消、小二度拍频=否定、上行大三琶音=成功、下行小三和弦=失败；（4）即时与同帧：Duolingo 实测声音 15 ms、视觉 29 ms，目标声音 ≤70 ms、视觉 ≤85 ms，声音/动画/粒子/飘字由同一 feedback 调用同帧触发；（5）连击按半音/增益递进（第 2 连起，5/10 连给里程碑），最响的庆祝只给最稀有事件；（6）BGM 低音量（增益 0.15–0.25，96–120 BPM，按拍点切层），旁白/关键 stinger 闪避 −8～−12 dB（释放 300–500 ms），讲解/旁白页默认无 BGM。

课堂与无障碍边界：Kahoot! N=593 的 2×2 实验显示音频+积分明显提升“好玩”（92–94% vs 75%，p=0.0215）、讲座专注（82–84% vs 72%，p<0.0001）与课堂互动（欢呼、笑声、讨论），但自评“学到东西”无显著差异（p=0.7602），且部分学生因紧张想静音；因此声音只负责气氛、节奏与奖励感，学习信息必须由视觉/文字承载。WCAG 1.4.2（>3 s 自动音频需可停/可调零）与游戏无障碍清单要求：独立总线音量+持久化静音、每个关键音有视觉等价物、可读字幕（≥1.5 s、中文约 9 字/秒）、减少声音模式与 prefers-reduced-motion；中文课堂案例（希沃「知识闯关」、飞象老师「魔法农场」）同样采用“答对欢呼+鼓励动画、答错温和提示+解析+重试”。

工程可行性与现状：全部音效均可用 Web Audio 振荡器/噪声/滤波器/包络程序化合成，0 素材、0 字节、随独立 HTML 离线运行（同类实现见 GitHub 课堂课件 HarryPotterGamePresentation）；AudioContext 需在首次可信点击/按键内创建或 resume()，页面隐藏 suspend、可见 resume。现状基线：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 目前仅有旁白与一条素材音效轨（playAudio 动作），静音是单一布尔且未见持久化/aria 状态；quizView.ts、timerView.ts 等节点没有声音反馈——这是“像看 PPT”的主要缺口。建议落地顺序：程序化音效引擎 → 答题/计时/转场反馈 → 连击/里程碑 → BGM 与闪避 → 编辑器与模板 → 导出与无障碍。

#### 关键发现

- **声音是“事件→语义音”的系统，不是装饰；克制与对比决定效果**：Duolingo 把声音映射到事件类型而不是具体页面：答对永远使用同一枚音效（实测 40/40 次均为同一 mp3），轮换的只是 9 种夸赞文案；其设计文档强调“没有对比，juice 就变成噪音”，最响的庆祝只留给最稀有事件，并直言“声音先于一切的是不疲劳，而不是酷”。微软 Windows UX 指南同样要求“拿不准就不要用声音”，同一声音不连续播两次，出现越频繁越要低调；超过 10 次/分钟的动作不配音。声音只能补充视觉/文字，不能作为唯一信息通道。（来源：https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-design/references/sound-as-ux.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound , https://raw.githubusercontent.com/wondelai/skills/c172996495bed0fcd26896a9416b2093fd7073f0/plugins/ux-design/skills/microinteractions/references/feedback-patterns.md）
- **错误反馈要温和而非惩罚：独立音色 + 正确答案 + 重试引导**：Duolingo 给答错独立的 Match_Incorrect.mp3，红色横幅显示正确答案，红心 −1 配 500 ms 脉冲，并明确要求错误音“更柔和、不惩罚”，且与正确音仅凭听觉也能区分。课堂实证与 SRS 研究显示，夸张音效与排名会让部分学生尴尬、紧张、“丢脸”，并把注意力从内容转向情绪反应；中文课例则采用“答错温和提示+详细解析+引导重试”。建议：错误音 200–400 ms、增益 0.3–0.35（低于成功音），用下行音程或低通柔化，避免“蜂鸣+红闪+抖动+大音量”叠加，闪烁 ≤3 次/秒，连错 2 次自动降级提示。（来源：https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://www.tandfonline.com/doi/full/10.1080/14703297.2026.2703709?af=R , https://folk.idi.ntnu.no/alfw/publications/ECGBL2016-Effect_of_points_and_audio_in_Kahoot.pdf , https://rrt.jndjg.cn/studio/index.php?r=studio/post/view&sid=300550&id=41162 , https://news.hubeidaily.net/pc/c_4508153.html）
- **声学硬标尺：确认 50–200 ms、完成 ≤1 s、600 Hz–2 kHz 为主、attack ≥1 ms**：微反馈（按键）50–120 ms；UI 点击/切换 100–180 ms；成功反馈 200–400 ms；警告/倒计时 250–500 ms；阶段庆祝 400–800 ms；重大成就/通关 600–1200 ms；确认类 50–200 ms、完成类不超过 1 s。微软指南建议提示音为中高频（600 Hz–2 kHz）、短于 1 s、音量适中、非语音、非重复；工程上 UI 音统一高通 150–200 Hz，2–4 kHz 给清脆瞬态、8–12 kHz 给空气感；包络 attack 至少 1 ms（打击类 1–5 ms），指数衰减到 −80 dB，100–250 ms 尾音可高频连发，400–600 ms 留给庆祝，600 ms 以上只给稀有事件；方波用 4–7 kHz 低通柔化，三角波是 UI 默认友好音色。（来源：https://raw.githubusercontent.com/wondelai/skills/c172996495bed0fcd26896a9416b2093fd7073f0/plugins/ux-design/skills/microinteractions/references/feedback-patterns.md , https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md）
- **音程即语义：上行五度=确认、下行五度=取消、小二度拍频=否定、大三琶音=成功**：可直接用振荡器合成的语义音库：confirm = 三角波 E5(659.25)→B5(987.77) 上行纯五度，220 ms，两音相隔 70 ms，−12 dB；cancel = 同一对音 B5→E5 下行，200 ms；deny = 方波 G3(196)+G#3(207.65) 小二度约 12 Hz 拍频、900 Hz 低通、220 ms、−15 dB；success = C5-E5-G5-C6 上行大三琶音，90 ms 间隔，末音 800 ms 衰减，总长 1.1 s（方波高八度 −27 dB、7 kHz 低通）；failure = A4-F4-D4 下行小三和弦，160 ms 间隔，低通 2400→500 Hz 收窄 1 s，总长 1.3 s。另有 tick（40 ms，3.5 kHz 带通噪声+1.8 kHz 正弦）、whoosh（带通 300→2500 Hz 扫频 280 ms、总长 300 ms）、warn（120→50 Hz 双拍 340 ms）。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md）
- **手感来自同帧同步与反馈时延红线：声音 ≤70 ms、视觉 ≤85 ms**：Duolingo Web 实测（CHECK→结果）：答案变色中位 29 ms、反馈横幅进 DOM 12 ms、音效触发 15 ms（10–22 ms）；连击过场音效 19 ms；课程完成 fanfare 与结果页同帧出现（657/713/1860 ms）；其原则是“声音与动作在同一执行图中同步”，而不是后加。反馈建议分三级：小事件只给 tick，中事件 0.04–0.06 s 顿帧+flash，大事件 0.10–0.15 s 顿帧+zoom+飘字；任何冻结 <0.15 s 且不阻塞输入。页面重开/切换要停止旧音、重置连击与计时，避免上一轮 chime 串到下一轮。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-design/references/sound-as-ux.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md）
- **连击与奖励要递进且稀有：音高/增益递增，5/10 连给里程碑**：Duolingo 从连续答对第 2 题起显示 “N IN A ROW”，5 连与 10 连才触发全屏过场+独立音效+文案；5 分钟课程约 30+ 次小回报，但“把每个交互都做得一样 juicy 会抹平回报”。做法参考：金币连击 4 次拾取每 140 ms 一次，增益 0.90→0.90→0.95→1.00，180 ms 后接收束弧音，总长 0.95 s；也可每连击 +1 半音（最多 +5 半音，Tetris Effect 为逐半音升高并在断连时给解决和弦），学习类连击窗口建议 3–5 s。随机变奏 ±1 半音（≈±50 cents）与 ±2 dB，并发上限 4、30 ms 内去重；每分钟 >3 次的音效准备 ≥3 个变体，>10 次/分钟默认不配音。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://raw.githubusercontent.com/TheWizardsCode/ToneForge/main/docs/recipe-book/casual_coin_run_sequence.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md , https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md , https://github.com/raduacg/game-mechanics-optimizations/blob/a9879ba63aab7e464f14c3de142b90a99c3a3469/G_02_combo_multiplier_systems.md）
- **背景音乐必须让位：分层循环 + 闪避（ducking）+ 认知负荷边界**：成功/失败 stinger 自动把铺底压低 −8 dB；通用闪避：阈值约 −30 dB、比率 4:1–8:1、attack ≤10 ms、release 300–500 ms，或用音量 tween 到 −12 dB、约 0.25 s 下降、0.3–0.5 s 恢复（Web Audio setTargetAtTime 的 timeConstant 取目标时长/3 即达 95%）。BGM 增益 0.15–0.25，96–120 BPM，按拍/小节切层，场景切换 1.5 s 交叉淡化，循环间留 10–15 s 静默；教室/桌面响度约 −24 LUFS(±2)、移动 −18 LUFS(±2)，真峰值 ≤ −1 dBTP。多媒体学习研究（连贯效应/诱人细节）表明背景音乐/环境音会增加听觉工作记忆负荷，旁白或高认知负荷页应无 BGM 或极低并闪避。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md , https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md , https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games , https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf , https://www.sciencedirect.com/science/article/abs/pii/S1747938X12000413?via%3Dihub）
- **Web Audio 程序化合成可做到 0 素材 0 字节，但必须管好自动播放与生命周期**：合成音效 = 振荡器 + 噪声 + 滤波器 + 增益包络，零文件、零下载、可动态变调；AudioContext 在用户手势前一律 suspended（Chrome 71+ 起 Web Audio 受自动播放策略约束），应在首次可信 click/keydown（capture）内创建或 resume()；未解锁前不要排队播放。实测 baseLatency 5.3 ms、outputLatency 24 ms；document.hidden 时 suspend、可见时 resume；iOS 默认遵循静音键；短音效建议 48 kHz 单声道 64–96 kbps（Opus 优先、MP3/AAC 回退），全套音频预算约 1.5 MB/15 分钟，合成音效为 0 字节；OfflineAudioContext 可用于无头测试。同类落地：GitHub 上的《Harry Potter and the Game of Knowledge》课堂课件 42 页 PPT 转网页、零外部音频文件、A/B 两队计分、M 键静音、16:9 投影。（来源：https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/web-audio-platform.md , https://developer.chrome.com/blog/autoplay , https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices , https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games , https://github.com/fyltwjns/HarryPotterGamePresentation）
- **听觉无障碍与课堂听感决定默认值：静音、分总线、视觉等价物、字幕与减少声音**：WCAG 1.4.2：自动播放 >3 s 必须可暂停/停止，或提供与系统音量无关、可调到 0 的独立音量。提供 Master/Music/SFX/Voice 独立音量+静音（ARIA role="switch"、清晰标签、偏好持久化）；每个关键音有视觉等价物，做到“关掉声音仍可完整学习与通关”。非语音字幕用方括号写含义（如 [答对]、【计时结束】），最少 1.5 s、每行 <40 字、≤2 行、中文约 9 字/秒可读，aria-live="polite"；尊重 prefers-reduced-motion，提供“减少声音”模式并保存偏好；突然声不超过当前会话约 +10 LU、铺底不持续高于 8 kHz（实践值）。课堂实证（Kahoot!，N=593）：音效/音乐让教室出现笑声、欢呼、讨论，无音频组安静无互动；“好玩” 92–94% vs 75%（p=0.0215），讲座专注 82–84% vs 72%（p<0.0001），自评学习无显著差异（p=0.7602）。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/accessibility.md , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md , https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-design/references/sound-as-ux.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://folk.idi.ntnu.no/alfw/publications/ECGBL2016-Effect_of_points_and_audio_in_Kahoot.pdf , https://www.tandfonline.com/doi/full/10.1080/14703297.2026.2703709?af=R , https://www.audiokinetic.com/zh/blog/blind-accessibility-in-interactive-entertainment/ , https://news.hubeidaily.net/pc/c_4508153.html , https://rrt.jndjg.cn/studio/index.php?r=studio/post/view&sid=300550&id=41162）

#### 代表案例

- **Duolingo（多邻国）**（https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md）：全球语言学习 App；把每次作答做成多通道的奖励时刻，音效与动画/文案/进度条同帧触发，是“事件映射型音效 + 奖励阶梯”的标杆。
  - 机制：答对：永远同一枚 correct mp3（实测 40/40 次相同）+ 绿色卡片 + 400 ms 横幅 + 200 ms 过冲弹跳 + XP 动效；实测声音延迟中位 15 ms（10–22 ms），答案变色 29 ms。
  - 机制：答错：独立的 Match_Incorrect.mp3 + 红色横幅给出正确答案 + 红心 −1 配 500 ms 脉冲；错误音更柔和、不惩罚，错题重新排入复习。
  - 机制：连击：第 2 次连续答对起显示 “N IN A ROW”；5 连/10 连触发全屏过场、轮换文案与专属音效（实测音效 19 ms 触发）。
  - 机制：里程碑：课程完成 fanfare 与结果页同帧出现；夸赞文案 9 种轮换但音效不变；streak 开始反而没有音效，体现稀有度分级、不为响而响。
  - 机制：音量/静音：内容读音与奖励音分离；文档原则 “Honor mute aggressively”“A sound that fires when the device is muted is a brand cost”。
  - 备注：关键数据：5 分钟课程约 30+ 次小回报；声音 ≤70 ms、视觉 ≤85 ms 的验收线；“copy varies, sound identical”；反模式是 stock 样本音与用户未触发的环境音。对帧演工坊的启发：答对音固定、文案轮换；答错独立且温和；连击/里程碑分级；静音必须彻底。
- **Kahoot!（课堂游戏化答题）**（https://folk.idi.ntnu.no/alfw/publications/ECGBL2016-Effect_of_points_and_audio_in_Kahoot.pdf）：把教室变成电视游戏节目的答题平台：开场/说明、作答与计时、结果排行三段式声景，配合速度计分与即时正误反馈。
  - 机制：三段式音频：开场提示、作答期恒定节拍的比赛氛围音乐、结果期号角/管弦/上升铃音确认正确、下降音阶提示错误（据课堂音频分析）。
  - 机制：速度积分+限时：每题倒计时与速度得分放大紧张感与参与感。
  - 机制：2×2 现场实验（N=593，22 题）：有音频+积分时课堂最活跃——笑声、答对欢呼、题间讨论、学生跟着摇摆；无音频组课堂安静、无欢呼、无讨论；无音频无积分组能量最低。
  - 机制：量化结果：“好玩” 92%/94%/91% vs 75%（H=9.68, p=0.0215）；讲座期间保持专注 82%/84%/84% vs 72%（H=60.25, p<0.0001）；“学到东西” 95%/90%/98%/98%（H=1.17, p=0.7602，不显著）。
  - 备注：音频主要提升课堂活力、专注与愉悦，不直接提升自评学习；有学生反馈计时与声音造成紧张并主动静音。可借鉴其“游戏节目”声音框架，但帧演工坊应降低持续计时音乐压力、提供节点级/全局静音，并让声音不承担学习信息。
- **飞象老师「魔法农场：动物变身大挑战」（鸡兔同笼互动课件）**（https://rrt.jndjg.cn/studio/index.php?r=studio/post/view&sid=300550&id=41162）：AI 生成的小学数学互动课件，把“假设法”包装成两关（兔子抬腿术/小鸡长翅膀）的农场闯关，支持学生自主点击推进，并在后台回收通关/错误率数据。
  - 机制：答对：欢呼音效 + 动画；答错：温和提示并引导重试，而不是终止或羞辱。
  - 机制：每一步计算后立即给音效/动画反馈，降低计算过程的枯燥感。
  - 机制：关卡化叙事：两个关卡对应两种假设法，学生点击推进剧情；卡通风、明快色彩。
  - 机制：游戏即测评：后台显示谁已通关、哪一关错误率最高（如“小鸡长翅膀”），教师次日课堂讲评。
  - 备注：中文课堂案例中最贴近“低门槛互动课件”的做法：双轨反馈（欢快正确音 / 温和错误音）+ 重试 + 数据回流。不足是未公开时长/频率参数，需用本次调研的声学参数补齐；适合映射到 11 套教学模板。
- **希沃白板「知识闯关」（湖北谷城冷集二中地理课）**（https://news.hubeidaily.net/pc/c_4508153.html）：中学地理课用希沃白板把知识点做成关卡、分组抢答积分的中文课堂游戏化实践。
  - 机制：答对：白板立即弹出欢快音效和鼓励动画，教室里随之响起热烈掌声。
  - 机制：答错：系统给出温馨提示和详细解析，帮助学生理解而不是惩罚。
  - 机制：分组抢答积分：全组专注、抢答，原先走神的学生紧盯白板、生怕错过答题机会。
  - 备注：真实课堂证据：即时音效+动画+解析能提升注意力与参与；但“掌声”主要来自同学，课件应避免把音量做大。对模板设计的启示：答对给“短促欢快音效+鼓励动画”，答错给“温和提示+详细解析”，并与教师讲评衔接。
- **Harry Potter and the Game of Knowledge（GitHub 课堂游戏课件）**（https://github.com/fyltwjns/HarryPotterGamePresentation）：把 42 页 PPT 改造成网页课堂游戏，分 Team A/B 两队，面向投影仪/电视/笔记本的 16:9 演示。
  - 机制：答错：画面抖动 + 红框 + 魔法嗡鸣惩罚音；答对：金光 + 胜利和弦 + 答案条滑入。
  - 机制：全部音效由 Web Audio API 程序化合成（chimes、wands、explosions、clicks），零外部音频文件依赖。
  - 机制：主持人快捷键：空格/方向键翻页、T 换队、F 全屏、M 静音；面向投影现场使用。
  - 备注：与帧演工坊“导出独立 HTML 离线打开”最相似的同类实现，证明零素材合成音效可行；但“惩罚音 + 抖动”偏重，应按研究改为温和错误音并尊重 prefers-reduced-motion。M 快捷键静音、A/B 队切换、投影字号与 16:9 布局值得直接借鉴。
- **ToneForge 连击音序「Casual Coin Run」**（https://raw.githubusercontent.com/TheWizardsCode/ToneForge/main/docs/recipe-book/casual_coin_run_sequence.md）：程序化音效引擎的连击配方：4 次金币拾取 + 1 次收束弧音，总长 0.95 s，基频 800–1560 Hz。
  - 机制：时间表：0.00/0.14/0.28/0.42 s 四次拾取（间隔 140 ms），0.60 s 收束弧音（相隔 180 ms）。
  - 机制：增益：0.90→0.90→0.95→1.00→1.00，递增而非衰减，制造“越连越强”的积累感。
  - 机制：每个事件用不同 seed offset（0–4），保持自然连击同时结构一致，跨平台/跨运行可复现。
  - 备注：可直接借为“连对音阶”：140 ms 间隔适合快速连续答对；学习场景建议连击窗口 3–5 s，断连给短促下行/收束音并重置；页面重启时停止余音，避免上一轮音序串入下一轮。

#### 可执行参数与节奏经验

- **音效时长与尾音分级**：确认类 50–200 ms，完成类 ≤1 s；微反馈（按键）50–120 ms、UI 点击/切换 100–180 ms、成功反馈 200–400 ms、警告/倒计时 250–500 ms、阶段庆祝 400–800 ms、重大成就 600–1200 ms。尾音：常速反馈 100–250 ms；标准 250–400 ms；庆祝 400–600 ms；≥600 ms 只给稀有事件。（来源：https://raw.githubusercontent.com/wondelai/skills/c172996495bed0fcd26896a9416b2093fd7073f0/plugins/ux-design/skills/microinteractions/references/feedback-patterns.md , https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound）
- **频率、滤波与包络**：提示音以 600 Hz–2 kHz 为主（微软指南）；2–4 kHz 给清脆瞬态，8–12 kHz 给空气感；UI 音统一 HPF 150–200 Hz（闪光/铃声 200–250 Hz）。attack ≥1 ms（打击类 1–5 ms），指数衰减到 −80 dB；方波经 4–7 kHz 低通柔化，三角波作 UI 默认音色；避免 0 攻击起音造成 click 爆音。（来源：https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound , https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md）
- **音量层级与整机响度**：增益层级：微反馈 0.2–0.3；UI 交互 0.25–0.35；成功 0.3–0.5；警告 0.4–0.5；阶段完成 0.5–0.6；重大成就 0.6–0.8；BGM 0.15–0.25。整机响度：教室/桌面 −24 LUFS(±2)，移动 −18 LUFS(±2)，真峰值 ≤ −1 dBTP；滑块 0–1 先平方再转 dB，0 为真静音。（来源：https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md）
- **音程语义合成配方**：confirm=三角波 E5 659.25→B5 987.77 Hz（上行五度，220 ms，70 ms 间隔，−12 dB）；cancel=B5→E5 下行 200 ms；deny=G3 196+G#3 207.65 Hz 小二度拍频（≈12 Hz）、900 Hz 低通、220 ms、−15 dB；success=C5-E5-G5-C6 上行大三琶音（90 ms 间隔，末音衰减 800 ms，总 1.1 s）；failure=A4-F4-D4 下行小三和弦（160 ms 间隔，低通 2400→500 Hz/1 s，总 1.3 s）；warn=120→50 Hz 双拍 340 ms；whoosh=带通 300→2500 Hz 扫频 280 ms、总 300 ms。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md）
- **连击、里程碑与随机变奏**：连击从第 2 次连续答对开始；每次 +1 半音（上限 +5）；5 连/10 连触发过场+fanfare（主体 300–400 ms，完整庆祝 0.8–1.2 s）；学习类连击窗口 3–5 s。随机变奏 ±1 半音（≈±50 cents）与 ±2 dB；同音效并发 ≤4，30 ms 内重复触发合并；每分钟 >3 次需 ≥3 个变体，>10 次/分钟默认不配音。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/TheWizardsCode/ToneForge/main/docs/recipe-book/casual_coin_run_sequence.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md）
- **音乐分层、循环与闪避（ducking）**：BGM 96–120 BPM、2–4 层（pad/bass/pulse/lead），按小节/拍点切层，场景切换 1.5 s 交叉淡化，循环间 10–15 s 静默。闪避：关键 stinger 把铺底压 −8 dB；通用侧链阈值 −30 dB、比率 4:1–8:1、attack ≤10 ms、release 300–500 ms；或 tween 到 −12 dB、0.25 s 下降、0.3–0.5 s 恢复。Web Audio 用 gain.setTargetAtTime(target, now, duration/3)（3τ≈95%）；旁白时 BGM 默认 0 或 ≤0.1。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md , https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md）
- **计时器警告与压力控制**：倒计时 ≤10 s：计时器变黄 + 一次 340 ms 低音双拍；≤5 s：变红、0.5 s 脉冲（scale 1→1.1）+ 每秒一次 50–120 ms tick；0 s：600–800 ms “时间到” stinger 并停表。用 lastWarned 保证 10 s/5 s 各只响一次，1 s interval，暂停/离开页面不响；不要每页常驻滴答声或持续倒计时音乐（有学生因此紧张/静音）；探索模式默认只保留 5 s 视觉脉冲。（来源：https://github.com/Hack23/blacktrigram/issues/814 , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md , https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://folk.idi.ntnu.no/alfw/publications/ECGBL2016-Effect_of_points_and_audio_in_Kahoot.pdf）
- **反馈时延红线与同帧同步**：目标：声音 ≤70 ms、视觉 ≤85 ms；在 pointerup/click 的同一处理函数内触发，不先 await 网络或动画；Duolingo 实测声音 15 ms、横幅进 DOM 12 ms、视觉 29 ms。顿帧/冻结：中小事件 0.04–0.06 s，大事件 0.10–0.15 s，任何冻结 <0.15 s 且不阻塞输入；fanfare 与结果页同帧出现；重开/切页时停止旧音并重置连击。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-design/references/sound-as-ux.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md）
- **Web Audio 解锁、延迟与预算**：首次可信 click/keydown（capture）内创建或 resume AudioContext；未解锁前不排队播放；document.hidden 时 suspend、可见时 resume；latencyHint:'interactive'（实测 baseLatency 5.3 ms、outputLatency 24 ms）；iOS 默认遵循静音键；短音效 48 kHz 单声道 64–96 kbps（Opus 优先，MP3/AAC 回退），全套音频预算约 1.5 MB/15 分钟，合成音效 0 字节；OfflineAudioContext 用于无头测试。（来源：https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/web-audio-platform.md , https://developer.chrome.com/blog/autoplay , https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices , https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games）
- **无障碍、字幕与静音持久化**：Master/Music/SFX/Voice 独立音量 + 静音（role="switch"、aria-checked、清晰标签、localStorage 持久化）；自动播放 >3 s 必须可停或可调到 0；关键音配视觉等价物（颜色+图标+文字）；非语音字幕 [答对]/【计时结束】，≥1.5 s、<40 字/行、≤2 行、中文约 9 字/秒，aria-live="polite"；提供“减少声音”模式并尊重 prefers-reduced-motion；突然声 ≤当前会话 +10 LU、铺底不持续 >8 kHz（实践值）。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/accessibility.md , https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md , https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games）
- **错误反馈强度与形式**：错误音 200–400 ms、增益 0.3–0.35（低于成功音上沿）；用下行音程（B5→E5 或 A4-F4-D4）与低通柔化，不用刺耳蜂鸣/爆炸；与正确答案高亮、解析与重试同帧出现；连错 2 次自动降级提示；闪烁 ≤3 次/秒；不以静音/剥夺作为惩罚。（来源：https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md , https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md , https://www.tandfonline.com/doi/full/10.1080/14703297.2026.2703709?af=R , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）

#### 常见设计陷阱

- **把“每个交互都配音”当成游戏化**：高频声音会迅速造成疲劳，而且“安静的小庆祝”会显得平淡。微软指南：越常播放越要低调、同一声音不连续播两次、>10 次/分钟不配；Duolingo 直言“没有对比，juice 变成噪音”“把每次交互都做得一样 juicy 会抹平回报”。只给有意义的状态变化（对/错/连击/里程碑/计时阈值/转场）配音，并把增益 0.6–0.8、时长 0.8–1.2 s 的最响庆祝只留给稀有事件。
- **刺耳、惩罚性的错误音 + 红闪/抖动/大音量叠加**：研究中的学生直言“失败音很残酷”“不喜欢又大又尖的声音”，SRS 研究观察到尴尬、紧张、丢脸，注意力从内容转向情绪反应；Kahoot 也有学生因紧张想静音。错误音应 200–400 ms、增益 0.3–0.35、下行或低通柔化，配正确答案+解析+重试；避免多重负向刺激齐上，闪烁 ≤3 次/秒，连错 2 次自动降级提示。
- **背景音乐常驻，旁白/读题/讲解时也不让位**：背景音乐与环境音属于增加听觉工作记忆负荷的“诱人细节”，连贯效应与元分析显示平均会降低保持与迁移。BGM 应与旁白互斥或极低（≤0.1）；关键 stinger/旁白触发 −8～−12 dB、0.3–0.5 s 释放的闪避；BGM 增益 0.15–0.25、96–120 BPM、循环间 10–15 s 静默；提供“减少声音/课堂模式”并持久化偏好。
- **把声音当作唯一反馈通道，静音后就不会用**：课堂存在嘈杂、要求安静、无扬声器、学生怕尴尬或听力差异等场景；WCAG 与游戏无障碍清单要求“关掉声音仍可完整学习与通关”。每个关键音必须有视觉等价物（颜色+图标+文字/动画），非语音字幕条要可读（≥1.5 s、中文约 9 字/秒、≤2 行、aria-live），并提供分总线音量与静音；定时自动播放 >3 s 必须有停止或独立音量控制。
- **时序与生命周期失控：重叠堆积、跨轮串场、后台漏音、自动播放被拦**：无界 one-shot 会泄漏/叠加；同时发声 >4 个、尾音长于间隔、<30 ms 重复触发会变成“机关枪”；分离 stem 长循环会漂移，用帧时间同步音乐也会数秒内跑偏；页面切换/重开不重置连击会把上一轮 chime 播到下一轮；tab 隐藏不 suspend 会漏音；未解锁前排队播放会被策略拦截或丢音。用单 AudioContext、并发上限、30 ms 去重、visibilitychange 挂起、重开时 reset。
- **在设计机/耳机上调好，教室投影或手机扬声器上难听或听不见**：提示音应以 600 Hz–2 kHz 为主，避免低频（传播远、难定位、易惊扰）；投影仪/一体机通常单声道且低频弱。Duolingo 提醒要在咖啡店扬声器、最大音量耳机与静音状态下测试。用 −1 dBTP 头room、−24/−18 LUFS 目标，避免削波；注意代码里不要把 0 当作满音量、滑块先平方；提供“课堂投影”音色（单声道友好、HPF 180–200 Hz）和课前试音。
- **计时器持续滴答/游戏节目式音乐制造焦虑**：Kahoot 体验研究与学生反馈提到计时与声音会造成紧张、部分人选择静音；持续滴答本身也违反“同一声音不连续重复”的克制原则。只在 ≤10 s 一次低音双拍、≤5 s 每秒 tick 且到阈值只触发一次，=0 给“时间到” stinger；暂停/切页停表；提供节点级 sound: off/gentle/urgent，自主探索与低年级默认 gentle。
- **程序化音色廉价、风格不统一**：直接用裸方波/强蜂鸣会像旧游戏机；Duolingo 的反模式是 stock 样本音；微软要求所有声音像同一主题的变体。用三角波作 UI 默认、方波 4–7 kHz 低通、1–5 ms attack、指数衰减与短房间混响（0.2–0.3 s、8–12% wet）、±1 半音变奏；按项目/模板定义统一“声音主题”（如自然五声、科技脉冲、课堂轻快），所有预组成组设计与回归测试峰值/响度。

#### 对帧演工坊的落地建议

- [high]（声音）新增零素材 Web Audio 音效引擎 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/soundEngine.ts：懒创建/首次可信 click 或 keydown 解锁 AudioContext；内置 18–22 个语义预设（tick、click、hover、confirm、cancel、success、error、deny、combo、milestone、whoosh、timerWarn、countdown、timeUp、fanfare），按本次配方表实现频率/时长/包络（如 confirm=三角波 E5→B5 220 ms；success=C5-E5-G5-C6 90 ms 间隔、1.1 s；error=220 ms 小二度或下行两音）；含 Master/Music/SFX/Voice 总线、并发 ≤4、30 ms 去重、±50 cents 变奏与 document.hidden 挂起；随 runtime 一起打包进独立 HTML，素材增量 0 KB。
- [high]（声音）升级现有音频控制（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts）：单 muted 布尔 → Master/Music/SFX/Voice 四总线音量+静音，偏好持久化到 localStorage（如 plc.audio.v1）；静音按钮改 role="switch" + aria-checked + 明确可读标签，切换用 120–150 ms 淡出/淡入防爆音；控制条加音量弹层，滑块 0–1 先平方再映射 dB；默认 Master 0 dB、Music 0.15–0.25、SFX 按 0.25–0.8 层级；注册 M 快捷键静音。
- [high]（播放运行时）为答题类节点接入“对/错/连击”：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/quizView.ts、matchingView.ts、fillBlankView.ts、sortableView.ts、sliderView.ts 在判定处同帧调用 feedbackBus.emit({type:'correct'\|'wrong', nodeId})；答对播约 1.1 s 上行大三琶音并触发节点弹跳/勾选动画，答错播约 220 ms 低增益小二度或下行音 + 正确答案高亮 + 解析与重试；连续答对 ≥2 题每级 +1 半音（上限 +5），5/10 连击触发过场 + 0.8–1.2 s fanfare；连错 2 次自动降级提示。
- [high]（播放运行时）D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/timerView.ts 增加阈值音效：countdown 模式 ≤10 s 计时器变黄 + 一次 340 ms 低音双拍；≤5 s 变红 + 0.5 s 脉冲（scale 1→1.1）并每秒一个 50–120 ms tick；=0 播 600–800 ms 时间到 stinger 并停表。用 lastWarned 保证每个阈值只响一次、暂停/离开页面不响；节点属性增加 sound: 'off'\|'gentle'\|'urgent'，默认 gentle，自主探索默认只保留 ≤5 s 视觉脉冲。
- [high]（播放运行时）建立统一 feedbackBus（音效+动画+粒子+飘字）：预置小/中/大三级 tier（小=仅 40–120 ms tick；中=0.04–0.06 s 顿帧+flash；大=0.10–0.15 s 顿帧+zoom+数字）；playAnimation、答题、按钮等事件统一走 feedback(tier, event)，在 pointerup/click 处理函数同一调用栈触发（目标声音 ≤70 ms、视觉 ≤85 ms）；页面切换/重开/结束统一 resetAudioState()：停旧音、清连击与 lastWarned、复位一次性音效，防止上一轮声音串场。
- [medium]（播放运行时）BGM 分层与闪避：为页面增加 bgm 预设（程序化 96–120 BPM，2–4 层 pad/bass/pulse/lead，按页面/连击/答题进度叠层，拍点量化进入）；旁白或关键 stinger 播放时用 musicGain.gain.setTargetAtTime(0.25, now, 0.08) 约 0.25 s 压低 −12 dB、结束 0.4 s 恢复，stinger 总线自动把铺底压 −8 dB；页面切换 1.5 s 交叉淡化；循环间留 10–15 s 静默；旁白页默认 BGM 关闭或 ≤0.1。
- [medium]（播放运行时）转场与低价值交互轻音：gotoPage 按 PageTransition.duration 同步 whoosh（300 ms，带通 300→2500 Hz 扫频 280 ms；短转场只播前半段），页面进入只给 ≤150 ms 轻音或无声；按钮/标签页 click 100–180 ms、翻卡 120–180 ms 轻纸卡声、热点 200 ms pop、步骤条前进 200–300 ms 上升音阶；hover 仅桌面且 −18 dB/30 ms，触屏不播。
- [medium]（编辑器）在 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/components/editor/inspector/ActionListEditor.vue 新增 playSfx 动作（预设 id、音量、音高偏移、是否闪避音乐、冷却 ms、可选条件），在 InteractionEditor.vue 与 PagePropsEditor.vue 增加项目级“声音方案”（活泼/沉稳/极简/静音）、页面 BGM 与节点级音效开关；预设下拉带“试听”与时长/音高/适用场景标签（如“确认 220 ms”“里程碑 1.2 s，勿用于普通点击”），并支持 M 键试听静音。
- [medium]（编辑器）新增“声音体检”（导出前 lint）面板：扫描全部交互与节点，列出 ①>10 次/分钟的高频触发、②缺少视觉等价物/正确答案文字的关键音、③错误音 >400 ms 或增益 >0.4、④旁白与 BGM 同页共存、⑤BGM 增益 >0.25 或循环无静默；每项给一键修正（降级为 tick、叠加视觉、关闭 BGM、加闪避），并在导出对话框以警告展示。
- [medium]（模板）为 20 套模板配置默认声音方案：11 套教学模板以“答题双轨音+连击+里程碑”为骨架、BGM 默认关闭或极低（光合作用/水循环用低音量自然氛围垫底；火场逃生用 10 s/5 s 倒计时双拍+提示音；山居秋暝/丝绸之路用五声音阶拨弦的 confirm/success；勾股定理/凸透镜/Python 用轻科技脉冲）；产品演示/数据大屏/融资路演仅保留克制 UI click 与少量里程碑 stinger，避免抢讲解；每个模板明确写清答对/答错/连击/计时/转场五个事件。
- [medium]（导出）独立 HTML 导出（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/lib/exportProject.ts、exportExtras.ts 与导出对话框）：把音效预设参数 JSON 与 soundEngine 一并内联进 runtime，不引用任何外部音频 URL；导出选项增加“默认静音”“默认音乐音量”“课堂模式（关 BGM、保留反馈音）”与“课前试音”；iframe 嵌入提示 allow="autoplay"；运行时 document.hidden 自动 suspend；首屏首次交互显示“点击开启声音”解锁提示；导出前用 OfflineAudioContext 检查峰值/响度与预设存在性。
- [high]（UX/课堂）无障碍与课堂 UX：控制条常驻静音（M）、音量弹层与“减少声音”模式（关 BGM/环境、保留关键反馈，偏好持久化）；所有关键反馈采用“颜色+图标+文字”视觉等价（正确：绿+✓+文案；错误：暖色+提示+重试）；加字幕/状态条显示 [答对]、【时间到】等（≥1.5 s、<40 字/行、≤2 行、aria-live="polite"）；尊重 prefers-reduced-motion（减抖动/闪光但保留音效与结果可读）；连错或低年级自动降级强度，并提供“安静模式”一键全静音。
- [low]（声音）课堂投影声学校准：新增“教室投影”音色方案（单声道友好，UI 音 HPF 180–200 Hz、突出 600 Hz–2 kHz、避免低频与窄声像），Master 加限幅、真峰值 ≤ −1 dBTP、默认音量 60%；编辑器提供“课前试音”（tick/confirm/warn/milestone 各播一次）；在 README/教师手册写明投影一体机、笔记本扬声器与手机扬声器的差异，并把“关掉声音仍能完整完成课件”写入验收用例。

#### 来源

- [Microsoft Windows UX Guidelines — Sound（提示音频率、时长与克制原则）](https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound)
- [Microinteractions feedback patterns — Audio Feedback（时长表与触发频率阈值）](https://raw.githubusercontent.com/wondelai/skills/c172996495bed0fcd26896a9416b2093fd7073f0/plugins/ux-design/skills/microinteractions/references/feedback-patterns.md)
- [awesome-gamedev-agent-skills — audio-design（混音、响度、闪避、循环与变奏）](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/audio-design/SKILL.md)
- [fantasy-phonics audio-design SKILL（音量层级、功能时长、频段与尾音）](https://raw.githubusercontent.com/NeverSight/skills_feed/refs/heads/main/data/skills-md/matthewharwood/fantasy-phonics/audio-design/SKILL.md)
- [HKUDS/Game-Anything — GA-Audio Synthesis recipes（UI/世界音效合成配方）](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/recipes.md)
- [HKUDS/Game-Anything — GA-Audio Accessibility（听觉无障碍、字幕与减少声音）](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/accessibility.md)
- [HKUDS/Game-Anything — GA-Audio Web Audio platform（自动播放、延迟、编码与预算）](https://raw.githubusercontent.com/HKUDS/Game-Anything/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-audio/references/web-audio-platform.md)
- [Duolingo skill — Sound as UX（事件映射、同帧同步、静音与反模式）](https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-design/references/sound-as-ux.md)
- [Duolingo skill — Juicy feedback（正确/错误/里程碑的反馈设计）](https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md)
- [Duolingo Web 2026-10-08 Reward-layer measurements（奖励层与音效时延实测）](https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md)
- [pixel-cellar — Sound Bible template（UI 音效规则、变体与无障碍清单）](https://raw.githubusercontent.com/pixel-cellar/Claude-Code-Game-Studios/2c016ef53e7f6f5143cde15e0e1ddafb9f2b42d3/.claude/docs/templates/sound-bible.md)
- [MDN — AudioParam.setTargetAtTime()（时间常数与淡入淡出）](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime)
- [MDN — Web Audio API best practices（自动播放与用户控件）](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- [MDN — Audio for Web games（解锁、精灵图、拍点量化与循环同步）](https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games)
- [Chrome for Developers — Autoplay policy in Chrome（自动播放策略）](https://developer.chrome.com/blog/autoplay)
- [Hack23/blacktrigram #814 — Timer warning design（10 s/5 s 阈值、脉冲与一次性守卫）](https://github.com/Hack23/blacktrigram/issues/814)
- [fyltwjns/HarryPotterGamePresentation（课堂游戏课件的 Web Audio 程序化音效实现）](https://github.com/fyltwjns/HarryPotterGamePresentation)
- [Wang & Lieberoth (2016) — The effect of points and audio on concentration, engagement, enjoyment, learning, motivation, and classroom dynamics using Kahoot! (ECGBL 2016 PDF)](https://folk.idi.ntnu.no/alfw/publications/ECGBL2016-Effect_of_points_and_audio_in_Kahoot.pdf)
- [awesome-gamedev-agent-skills — game-feel（反馈分层、顿帧与可读性）](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md)
- [湖北日报：希沃白板赋能课堂 谷城冷集二中游戏化教学激活学习新引擎（中文课堂案例）](https://news.hubeidaily.net/pc/c_4508153.html)
- [飞象老师：AI 智能体生成「魔法农场」鸡兔同笼互动课件（中文课堂案例）](https://rrt.jndjg.cn/studio/index.php?r=studio/post/view&sid=300550&id=41162)
- [ToneForge recipe — Casual Coin Run Sequence（连击音序参数）](https://raw.githubusercontent.com/TheWizardsCode/ToneForge/main/docs/recipe-book/casual_coin_run_sequence.md)
- [Teaching in Higher Education — From passive responders to active creators: A case study of student engagement with SRSs（学生点名器游戏化反馈研究）](https://www.tandfonline.com/doi/full/10.1080/14703297.2026.2703709?af=R)
- [Audiokinetic 博客：借助互动音频增强游戏的可玩性（盲人/视障无障碍音频设计）](https://www.audiokinetic.com/zh/blog/blind-accessibility-in-interactive-entertainment/)
- [Moreno & Mayer (2000) — A coherence effect in multimedia learning（背景音乐/环境音与学习）](https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf)
- [Rey (2012) — A review of research and a meta-analysis of the seductive detail effect](https://www.sciencedirect.com/science/article/abs/pii/S1747938X12000413?via%3Dihub)
- [game-mechanics-optimizations — G_02_combo_multiplier_systems（连击音高递增与断连解决和弦）](https://github.com/raduacg/game-mechanics-optimizations/blob/a9879ba63aab7e464f14c3de142b90a99c3a3469/G_02_combo_multiplier_systems.md)

### 9. 互动题型与玩法机制

**核心结论**：核心结论：把「像 PPT」改成「像游戏」，关键不是给页面叠加更多入场动画，而是把 21 类互动节点改造成 10 秒级的「操作 → 即时反馈 → 容错重试 → 进度积累」闭环。证据来自四条线：① 游戏手感研究（CHI 2024，n=1699；NN/g 0.1s/1s/10s 时延阈值；一次成功事件 5–8 个微响应在约 100ms 内触发）证明即时、成功依赖、因果可读的反馈最能维持动机；② 课堂测验元分析（222 项研究、48,478 名学生、g=0.49）证明「低风险回忆 + 正确答案反馈」本身就是最强玩法；③ PhET、教育密室、交互视频、刚好学、飞象老师等案例给出可直接照抄的参数：每关 6 题/12 分/首对 2 分二对 1 分/0–3 星、三级提示（鼓励→线索→给答案 + 100/50/25/0 衰减）、60–90 秒一次互动、节点 ≤60 秒、首热点 ≤30 秒、每节点 ≤5 条分支与 2–4 个选项、密室 35 分钟 4 题 3 人；④ 帧演工坊代码现状显示 quizChoice/fillBlank/sortable/matching 仅有 correctText/wrongText 与 checkMode（quizChoice 有 instant/submit），缺少 attempts/hintLevel/score；slider 只读写数值、没有目标与联动反馈；hotspot 只有 pulse/tip；flipCard 的可点击提示弱——这些机制层缺口才是「像 PPT」的根因。调研期间完成 8 组以上关键词检索，WebSearch 配额用尽后改用 WebFetch 对一手 PDF/帮助文档逐条核实；建议落地顺序为：统一答题内核 → 三级提示 → 星级计分 → 滑块目标反馈 → 音效/粒子分级 → 逐套改写 11 个教学模板为「任务关—反馈—结算—debrief」结构。

#### 关键发现

- **「像游戏」的本质是成功依赖的即时反馈闭环，不是积分与排行榜**：CHI 2024 预注册实验（n=1699，2×2+对照，动作 RPG）显示：把强化反馈绑定在「动作成功」上（A+SD+V）时，效能感、胜任感、好奇心与自愿游玩时长最高——14.76 分钟 vs 标准反馈 13.31 分钟；而只放大反馈、不区分成功与否（A-SD-V）反而降低效能感与胜任感，原因是光效遮挡了「动作—结果」的因果链。好奇心每 +1 分对应愉悦感 +0.75~0.76、自愿游玩 +0.86~0.88 分钟。结论：帧演工坊的 48 种动画与粒子应挂在「答对/放对/连对/通关」上，而不是每次点击都放礼花。（来源：https://spiral.imperial.ac.uk/server/api/core/bitstreams/c6f924d7-1d28-43e6-809f-d317846940c2/content , https://doi.org/10.1145/3613904.3642656 , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/cf44d99a0315dabff6ac6f407c6ccc026190f16c/skills/disciplines/game-feel/SKILL.md）
- **反馈时延三档：0.1 秒=即时，1 秒=不断思路，10 秒=要有进度条**：Nielsen 的三档阈值：≤0.1 秒用户才感觉在「直接操作对象」，无需额外反馈；≤1 秒思路不断但已失去直接操作感，>1 秒要显示「正在处理」；>10 秒必须给百分比进度并可取消。游戏手感实践：可感知的视觉响应最好 ≤16ms（一帧），落地/结算动画 150–400ms 配 ease-out 与 5–10% 过冲，重要反馈动画不要短于 120–150ms（低帧率下会被吃掉）。帧演工坊的判定、吸附、翻牌、开锁都应压到 200–300ms 级。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/cf44d99a0315dabff6ac6f407c6ccc026190f16c/skills/disciplines/game-feel/SKILL.md）
- **课堂测验 + 正确答案反馈是最有力的「玩法」证据：g≈0.49，反馈优于无反馈**：Yang 等 2021 年 Psychological Bulletin 元分析纳入 222 项课堂研究、48,478 名学生：课堂测验相对对照 Hedges' g=0.49，覆盖 31 个学科与全学段，并迁移到未测内容；「提供正确答案反馈」优于「不提供」，反复测验优于单次，课后测验优于课前；填空、选择、简答、连线等题型均有效。把「看 PPT」改成「每 1–3 分钟做一次低风险回忆并立刻反馈」，本身就是最值钱的一步游戏化。（来源：https://psych.bnu.edu.cn/kxyj/xsxw/8b166840ad4046a8a5d491410010a7f0.htm , https://psycnet.apa.org/doiLanding?doi=10.1037%2Fbul0000309）
- **即时判对错并非万能：拖拽类宜整题提交后反馈，易持续误解的过程题才即时反馈**：Tracing Carbon 设计研究（Interactive Learning Environments，2025，瑞典 7–9 年级教师参与）原本对拖拽标签即时拒绝错误放置，教师指出这会鼓励「一直试到对」而不推理，于是改为整题提交后再反馈并追加小测；而画箭头类任务因多个碳转化过程同时发生，延迟反馈会让误解持续，遂保留即时反馈。其测验采用提交后三色逐项反馈：绿=正确、红=错误、黄=还需找出其它正确答案（不直接给答案）。帧演工坊 quizChoice 已有 instant/submit 两种 checkMode，可扩展为所有题型的通用字段。（来源：http://www.diva-portal.org/smash/get/diva2:1958188/FULLTEXT01.pdf）
- **提示要走「抽象→具体→给答案」三级阶梯，尽量按需触发、不要重复同一级**：battlemath 的三次尝试方案：第 1 错只给成长型鼓励；第 2 错给算子级线索（如「从 7 开始数 8 个」并给答案区间）；第 3 错展示答案并换一道相似题；得分按 100%/50%/25%/0% 衰减；禁用 Wrong/Incorrect/Error 字眼。Wauck & Fu 的自适应提示在探索指标低于阈值时触发，但每 15 步最多一次，且显示提示时短暂锁输入；Uppsala 论文指出自适应与定时提示都会给得比玩家想要的更多，玩家更偏好按需按钮。HAL 研究还显示：同一级提示重复出现会让人困惑，直接合并为一次完整纠正效果更好。（来源：https://github.com/JesseRWeigel/battlemath/issues/130 , http://umu.diva-portal.org/smash/get/diva2:1875098/FULLTEXT01.pdf , https://hal.science/hal-04142461v1/document）
- **PhET 的「游戏」是关卡 + 星星 + 首对计分，而不是排行榜**：Fraction Matcher 教师指南：两个标签页（假分数/带分数）各 8 关（分母上限 4→6→8→9→27→45→63→81，图形填充由有序到随机）；每局 6 题、满分 12 分；首次答对 2 分、第二次答对 1 分、之后 0 分；结束按星数显示（3 颗星=全对，10/12 分为部分星）；可随时退出、Refresh 在原难度生成新题、重玩显示最好成绩；点 Check 后出现数轴与大小关系符号，答对时笑脸 + 提示音。指南强调学生「无需说明就能上手」，探索而非明确讲解带来最多价值。（来源：https://phet.colorado.edu/files/teachers-guide/fraction-matcher-guide.pdf , https://phet.colorado.edu/en/about）
- **滑块/模拟类探究：隐式脚手架 + 即时联动因果，但要用预测—观察—解释兜住试错**：PhET 设计原则：提供交互、让不可见变可见、多表征（动画/图表/数字同步）、限制控件形成「隐式脚手架」，让学习者「不觉得被牵着走」仍能产出地探索；每次拖拽/调滑块都得到即时反馈以探查因果关系。CIET/NCERT 课件建议每屏 2–4 个变量、一个滑块对应一个概念、反馈在 1 秒内，并按 Predict→Manipulate→Observe→Compare→Explain→Reflect 循环。2024 年 IJ STEM Education 综述提醒：内嵌即时反馈若无外部支架与策略级反馈，部分学生会退化为试错依赖。Bret Victor 的 Explorable Explanations 同样强调：交互必须服务于解释，纯沙盒和「点一下才推进」都不是解释。（来源：https://phet.colorado.edu/en/about , https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00490-7 , https://www.ciet.ncert.gov.in/storage/app/public/files/17/webinar01/day4_Creating_Interactive.pdf , https://worrydream.com/ExplorableExplanations/）
- **热点与分支的节奏：60–90 秒一次互动、节点 ≤60 秒、首热点 ≤30 秒、每节点 ≤5 条分支**：TechSmith：每 60–90 秒安排一次互动，按 3 分钟/概念、5–7 分钟/流程切块，热点头号坑是「可点区域太多」。Kaltura 交互视频路径指南：每个节点 ≤60 秒；第一个热点在前 30 秒内出现；每个节点出边 ≤5；热点出现即可点击，要先让关键内容看完；提供返回主菜单的路径；链接多节点时热点提前约 10 秒出现以便预加载。Synthesia：选项 2–4 个防决策瘫痪，每个分支都要有出口（无死胡同），保留重来。Stornaway：已访问按钮置灰（Button Memory），悬停/点击/已访问三态要分别设计，热点可按时间出现而非一次全出。（来源：https://www.techsmith.com/blog/interactive-training-videos/ , https://knowledge.kaltura.com/help/pdfexport/id/5de3d9c06e121cd7133ba6b0 , https://www.synthesia.io/post/interactive-video , https://www.stornaway.io/place-buttons-and-images-anywhere-in-your-360-videos/）
- **课堂投影与自主探索是两套节奏；一套题应能派送多种玩法**：对比文章指出：Kahoot 全教室同一倒计时「奖励速度而非推理」，适合事实/词汇而非多步数学；Quizizz 自定步调没有公开倒计时，对慢思考者和焦虑学生更友好但「更安静」。刚好学（classtools）把题库与玩法解耦：选择/配对/排序题可派送 13 款游戏（选择 5 款单人游戏、配对 5 款、排序 3 款），Live Quiz 分「个人竞速 / 精熟练习（只算正确率、不计时） / 分组 PK」，计时可选 10/20/30/60 秒。→ 帧演工坊应默认自定步调，投影场景才开计时/连击。（来源：https://www.infinilearn.com/blog/quizizz-alternatives , https://github.com/kentxchang/classtools_cloudflare）
- **中文课堂实践已把「互动课件」做成闭环：拖拽/分类/匹配/闯关 + 逐选项错因诊断 + 数据回收**：飞象老师 2.0：点选、拖拽、分类、匹配、闯关、分组 PK，答对答错反馈嵌入答题流程，细节包括输入框随打字轻微跳动、提交按钮有明确按下反馈，并生成学生练习页和教师数据看板（提交情况、正确率、高频错题、个人作答记录）。TeachAny：逐选项错因诊断（如「你把 h 的符号搞反了」）、三级脚手架、ABT 叙事（And→But→Therefore）、ConcepTest 正确率控制在 30–70%、每卡约 75 字、每模块 1 个核心问题。（来源：https://m.163.com/dy/article/KTS6GH8K051480G7.html , https://github.com/weponusa/teachany/blob/452bf519f4f4e27574b87602ec8103148e44903f/README_CN.md）

#### 代表案例

- **PhET Fraction Matcher（分数匹配）**（https://phet.colorado.edu/files/teachers-guide/fraction-matcher-guide.pdf）：PhET 的分数等价匹配游戏模拟：把图形或分数拖到天平两端，点 Check 比较大小与等价性。
  - 机制：两个标签页（假分数/带分数）各 8 关，难度沿分母上限（4→6→8→9→27→45→63→81）与图形随机填充递增
  - 机制：每局 6 道挑战、满分 12 分：首次答对 2 分、第二次答对 1 分、其余 0 分
  - 机制：点 Check 后立即出现数轴图与大于/小于/等于符号，告知相对大小
  - 机制：答对时笑脸 + 提示音 + 匹配组飞入匹配盒
  - 机制：结算用 0–3 星显示（3 星=全对），重玩显示本会话最好成绩
  - 机制：Refresh 按钮在原难度重新生成挑战（随机表征）保证重玩性
  - 机制：随时可退出、可回首页选关看进度
  - 备注：教师指南强调学生「无需说明就能上手」，探索而非讲解带来最多价值；它是「关卡 + 星级 + 首对计分」的最佳参照，也说明不要用排行榜替代星级。
- **PhET 隐式脚手架系列（Energy Skate Park → Basics）**（https://www.compadre.org/OSP/items/detail.cfm?ID=12838）：PhET 通过限制控件、直觉界面、多表征联动与即时反馈，让学习者在「不觉得被引导」的探索中建立因果模型。
  - 机制：限制可调变量、去掉无关控件，形成隐式脚手架
  - 机制：拖拽/滑块后立即反馈，探查因果关系
  - 机制：动画、图表、数字多表征同步
  - 机制：用 think-aloud 访谈迭代，按学生困惑删改设计
  - 备注：PhET 的「游戏性」来自探索与挑战关而非积分；Perkins & Moore 2014 另文讨论了游戏元素与隐式脚手架的结合。
- **Open edX drag-and-drop v2 拖拽题**（https://github.com/hiteshkava/xblock-drag-and-drop-v2）：开源的拖拽分类题 XBlock，支持背景图、区域标签、图片项与干扰项。
  - 机制：Standard 模式：每次放置即时反馈，尝试不限次数
  - 机制：Assessment 模式：全部放完提交后统一反馈，可限制尝试次数，可用 Show Answer 临时展示正确位置
  - 机制：Decoy 干扰项（放错不扣分/漏放不得分）
  - 机制：默认得分公式 score = (C + D) / T
  - 机制：可设每个区域最多放几项，减少重叠
  - 备注：文档未提供 Reset 功能，Show Answer 只是临时放置；两种模式的切换正好对应「练习」与「评估」两种玩法场景。
- **Genially 拖拽活动**（https://help.genially.com/en_us/how-to-create-drag-and-drop-activities-SJIMkHnmbx）：演示工具内置的拖拽分类小游戏。
  - 机制：放错时元素回到原位并伴随小特效
  - 机制：可为成功、错误、完成三种状态分别配置动作
  - 机制：随机顺序、惩罚/提示等选项
  - 机制：无障碍：可点击选中元素再点击目标，不必拖拽
  - 机制：可选「提示元素可拖拽」与颜色/阴影提示
  - 机制：题干要求写明分类标准与干扰项
  - 备注：细节来自检索摘要，页面正文抓取被截断；其「失败回弹 + 可配置成功/错误动作」是低门槛落地拖拽反馈的最小集。
- **教育密室逃脱：Escaping the Daily Routine 与 HERDSA 两个案例**（http://newsletter.oapt.ca/files/escaping-the-daily-routine.html）：数字/混合式教育密室逃脱：学生按叙事在限定时间内解开谜题、获得密码或线索。
  - 机制：挑战→解答→奖励循环：解一题得密码/新线索/开锁
  - 机制：线性推进强制协作、避免空闲（4 题、3 人一队、角色轮换）
  - 机制：失败反馈叙事化（例如「锁闪红灯」「什么都没发生，再试一次」）
  - 机制：整场 35 分钟、4 道谜题；单挑战 1–3 分钟、难度分易/中/难
  - 机制：HERDSA：6 个递进任务、10 周课程嵌入、跨 8 国采用
  - 机制：提交校验使用「包含/区间」规则，容忍近似答案
  - 机制：结构化 debrief 必做，用来纠正误解、串回学习目标
  - 备注：教育密室适合已授内容的巩固与迁移，不适合首次新授；谜题必须只有一个合理解释；必须事先告知作答格式（大小写、数字写法）以防假阴性。
- **Kaltura Interactive Video Paths + Synthesia 交互视频**（https://knowledge.kaltura.com/help/pdfexport/id/5de3d9c06e121cd7133ba6b0）：用热点、分支与知识检查把视频做成可选择的路径。
  - 机制：每个节点 ≤60 秒；第一个热点在前 30 秒内出现
  - 机制：每个节点出边 ≤5 条；选项 2–4 个防决策瘫痪
  - 机制：链接多个节点时热点延后约 10 秒出现，留预加载时间
  - 机制：热点出现即可点击，必须先让关键内容播完
  - 机制：始终提供返回主菜单/熟悉节点的路径；每个分支有出口
  - 机制：分支兼作反馈：答对前进，答错先看简短解释再继续
  - 机制：自动跳转时显示可见计时器
  - 备注：帧演工坊的「分支情境」节点可直接照搬这些阈值，只需把视频节点换成分镜/场景。
- **刚好学 classtools（17 互动模块 / 13 款游戏派送）**（https://github.com/kentxchang/classtools_cloudflare）：中文互动课堂工具，同一题库可派送为多种玩法。
  - 机制：选择/排序/配对题可派送 13 款游戏：选择 5 款单人游戏、配对 5 款、排序 3 款（迷宫吃豆、贪吃蛇答题、记忆翻牌、电路连线、拖曳排序、过河踏石等）
  - 机制：Live Quiz 三种模式：个人竞速、精熟练习（只算正确率、不计时）、分组 PK（2–6 队）
  - 机制：单题计时可选 10/20/30/60 秒或手动
  - 机制：基础分 1000；速度加成最高 500；连对从第 2 题起 +100 逐次累加、封顶 +500；连错 2 次给 comeback +300
  - 机制：答对答错即时反馈 + 答案分布柱状图 + 班级正确率
  - 机制：报告列出正确率最低的 3 题并标记正确率低于 50% 的学生
  - 机制：暂停教师屏幕会冻结学生游戏且不扣命
  - 备注：直接是帧演工坊的参照：玩法层与题库层解耦；速度奖励封顶在基础分 50% 内，且有「精熟模式」兜底，避免奖励速度压过推理。
- **飞象老师 2.0 与 TeachAny（国内 AI 互动课件）**（https://m.163.com/dy/article/KTS6GH8K051480G7.html）：面向教师的 AI 互动课件与练习平台，强调课堂数据回收。
  - 机制：点选、拖拽、分类、匹配、闯关、分组 PK 等练习形式
  - 机制：答对答错反馈嵌入答题流程
  - 机制：输入框随打字轻微跳动、提交按钮有明确按下反馈
  - 机制：自动生成学生练习页 + 教师数据看板（提交情况、正确率、高频错题、个人记录）
  - 机制：TeachAny：逐选项错因诊断（指出具体误解）、三级脚手架、ABT 叙事开篇
  - 机制：ConcepTest 正确率控制在 30–70% 的讨论甜区；每卡约 75 字、每模块 1 个核心问题
  - 备注：验证了国内课堂对「即时反馈 + 数据回收」的刚需，以及「每关结束给掌握度报告」比单纯分数更有用。
- **Explorable Explanations（Bret Victor）**（https://worrydream.com/ExplorableExplanations/）：可探索解释：把可调参数的模型嵌入讲解文本，让读者通过「动手改假设」理解论证。
  - 机制：响应式文档：改参数即改结论
  - 机制：多表征联动（同一系统的多个视图同时变化）
  - 机制：可选深度：可只读不点，也可深入调参
  - 机制：作者必须给出引导与解释，不能是纯沙盒
  - 机制：降低操作摩擦（悬停/按键即查），把好奇心转化为探索
  - 备注：滑块探究与热点设计的理论锚点：交互必须服务于解释与因果，不是「点一下才继续」。

#### 可执行参数与节奏经验

- **反馈时延与动画时长**：点击/抓取视觉确认 ≤100ms（理想 ≤16ms 一帧）；判定 + 结算动画 150–400ms；重要事件动画 ≥120–150ms（低帧率下不被吃掉）；落地/弹出用 ease-out，可带 5–10% 过冲（示例：缩放 (1.3, 0.7) → 0.18s easeOutBack 回到 1）；>10 秒的操作必须给进度指示。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/cf44d99a0315dabff6ac6f407c6ccc026190f16c/skills/disciplines/game-feel/SKILL.md）
- **反馈分级（小/中/大）与叠加**：小：tick 音、0 粒子、无停顿；中：hit 音 + 6 粒子 + 约 50ms hit-stop + 轻度震动（trauma 0.4）；大：boom 音 + 30 粒子 + 约 120ms hit-stop + 0.06 闪白 + 缩放（trauma 0.8）。一次成功事件在约 100ms 内同时触发 5–8 个微响应；每个事件先用 2–3 个通道，够读即停；震动走衰减模型并给「减少震动/闪光」开关。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/cf44d99a0315dabff6ac6f407c6ccc026190f16c/skills/disciplines/game-feel/SKILL.md）
- **尝试次数、提示阶梯与计分衰减**：第 1 次错：只给成长型鼓励并保留作答；第 2 次错：给具体线索（如算子级示例、答案区间）；第 3 次错：展示答案并换相似题。三次尝试对应得分 100%/50%/25%/0%（或 PhET 2/1/0）；文案避免 Wrong/Incorrect/Error，用「还差一点」「再试一次」。（来源：https://github.com/JesseRWeigel/battlemath/issues/130 , https://phet.colorado.edu/files/teachers-guide/fraction-matcher-guide.pdf）
- **自动提示触发阈值**：同一题累计 2 次错误或停止操作 15–30 秒后可给轻提示；自动提示最小间隔约 15 次操作（或 ≥60 秒）；显示提示时可短暂锁定输入或等待确认；同一错误重复出现时直接给完整纠正，不重复同一级提示；提示按钮始终常驻，玩家可主动求助。（来源：http://umu.diva-portal.org/smash/get/diva2:1875098/FULLTEXT01.pdf , https://github.com/JesseRWeigel/battlemath/issues/130 , https://hal.science/hal-04142461v1/document）
- **关卡、题组与难度曲线**：每关 6 道挑战、满分 12 分、结算 0–3 星（首次全对 3 星）；难度用 8 级递进（示例：分母上限 4/6/8/9/27/45/63/81，图形由有序到随机）；概念检测题目标正确率 30–70%；每屏拖拽项 6–10 个；每张卡片约 75 字。（来源：https://phet.colorado.edu/files/teachers-guide/fraction-matcher-guide.pdf , https://github.com/weponusa/teachany/blob/452bf519f4f4e27574b87602ec8103148e44903f/README_CN.md , https://seriousfactory.com/blog/en/drag-drop-blocks-in-vts-editor-boost-active-learning/）
- **互动节奏与分支上限**：每 60–90 秒安排一次互动；单个节点文字/画面 ≤60 秒（视频/动画节点 60 秒内）；首个热点在 30 秒内出现；每节点出边 ≤5 条、选项 2–4 个；链接多节点时热点延后约 10 秒出现以供预载；每个分支都要有返回或重来路径。（来源：https://www.techsmith.com/blog/interactive-training-videos/ , https://knowledge.kaltura.com/help/pdfexport/id/5de3d9c06e121cd7133ba6b0 , https://www.synthesia.io/post/interactive-video）
- **密室/关卡时长与团队规模**：单次 35 分钟、4 道谜题、3 人一队；每个挑战 1–3 分钟；线性串行（可混合少量开放题）；课程内嵌可拉长为 10 周 6 个递进任务；结束必须有 debrief（来源未给时长，建议 5–10 分钟）。（来源：http://newsletter.oapt.ca/files/escaping-the-daily-routine.html , https://herdsa.org.au/herdsa-connect/do-you-need-guide-designing-physical-and-digital-educational-escape-rooms）
- **滑块/模拟控件**：每屏 2–4 个可调变量；每个滑块对应一个概念并驱动 ≥2 个联动表征（数值 + 图形/图表/颜色）；反馈 <1 秒；采用 Predict→Manipulate→Observe→Compare→Explain→Reflect 循环，而非纯自由拖动。（来源：https://phet.colorado.edu/en/about , https://www.ciet.ncert.gov.in/storage/app/public/files/17/webinar01/day4_Creating_Interactive.pdf , https://worrydream.com/ExplorableExplanations/）
- **课堂竞速计分（可选模式）**：基础分 1000；速度加成 ≤500（基础分 50%）；连对 +100 逐次累加、封顶 +500；连错 2 次后 comeback +300；计时四档 10/20/30/60 秒；默认「精熟模式」不计时、只算正确率。（来源：https://github.com/kentxchang/classtools_cloudflare）
- **强化反馈的成功依赖**：粒子/音效/弹字只绑定「动作成功」；普通点击只给 ≤100ms 的轻确认（缩放/高亮）。CHI'24：成功依赖的强化反馈把自愿游玩时长从 13.31 分钟提升到 14.76 分钟，而不区分成功的放大反馈反而降低效能感与胜任感。（来源：https://spiral.imperial.ac.uk/server/api/core/bitstreams/c6f924d7-1d28-43e6-809f-d317846940c2/content , https://doi.org/10.1145/3613904.3642656）
- **多选题的部分正确反馈**：提交后逐项着色：绿=已正确选中，红=选了错误项，黄=还有正确项未选；用「还需找出 2 个」等文案提示而不直接给答案。（来源：http://www.diva-portal.org/smash/get/diva2:1958188/FULLTEXT01.pdf）

#### 常见设计陷阱

- **即时逐项判错把学生推向「一直试到对」**：Tracing Carbon 的教师明确担忧：拖拽题若错误即刻被拒绝，部分学生只会不断试直到命中，脱离推理与深层学习；因此他们改为整题提交后反馈并追加小测。默认应「先让学生完成整题」，只在过程性误解会持续时才对单步即时判错。
- **把「加强反馈」做成与成功无关的点击特效**：CHI 2024 发现成功依赖的强化反馈提升动机，而不区分成功与否的放大反馈反而降低效能感与胜任感——光效还会遮挡命中/击杀反馈，破坏因果可读性。反馈必须挂在成功事件上、能清晰看见结果，并且会回到静止；不要把 48 种动画全堆到每次点击。
- **提示过早、过多或重复同一级**：God of War Ragnarök 的自动提示因「太直接、太急」遭玩家反感；Wauck & Fu 发现自适应与定时提示都会给得比玩家想要的更多；HAL 研究显示同一级提示重复出现会让人困惑，合并成一次完整纠正效果更好。应做常驻按需按钮 + 轻量自动触发 + 重复错误时直接给完整纠正。
- **翻转卡片没人点**：Tracing Carbon 的课堂测试发现学生「几乎不翻卡片」，团队把翻转改为带图标的点击目标、增加可见提示。帧演工坊 flipCard 的 hint 字段需要升级为明确的「可点击/可翻面」视觉标记与悬停态，并提供「全部展开」兜底，而不是把关键知识藏在翻面后。
- **填空题自动判定的假阴性**：大小写、空格、数字写法、单位、同义词都会让正确答案被判错（OAPT 提醒必须事先告知格式，并用「包含」规则放宽近似答案）。应对答案做规范化、多答案、区间/包含匹配，并在题干写明填写格式。
- **计时与排行榜奖励速度而非推理**：共享倒计时格式对慢思考者与焦虑学生结构性不利（Kahoot 被批评为奖励速度，不适合多步数学；Quizizz 自定步调更包容）。默认使用自定步调；速度分应封顶（例如 ≤基础分 50%），并保留「精熟模式」不计时只算正确率。
- **热点过多/遮挡内容、分支无出口、一次给太多选择**：TechSmith 把「创建太多可点击区域」列为热点第一坑；Kaltura 要求每节点 ≤5 条出边且提供返回主菜单的路径；Synthesia 建议 2–4 个选项并把「死胡同分支」列为要避免的坑；Stornaway 要求已访问按钮置灰。每屏热点建议 ≤7 个且不遮挡核心内容，分支必须可回退重选。
- **游戏化只是装饰、缺少 debrief**：对 Quizizz 的批评是「参与感只是调味，不是结构」；Gimkit 的策略层可能盖过内容；密室逃脱文献强调 debrief 是把游戏拉回学习目标、清除残留误解的必要环节，并指出密室更适合巩固而非首次新授。每个玩法关都要对应一个明确学习目标，结束后给「你发现了什么」回顾 + 迁移题。

#### 对帧演工坊的落地建议

- [high]（播放运行时）为 6 类答题节点（quizChoice、fillBlank、sortable、matching、slider、hotspot）建立统一的「玩法内核」状态：attempts、hintLevel、result（none/partial/correct）、stars、usedHint；任何操作 ≤100ms 内给出视觉确认，判定与结算动画 150–400ms；答错不锁死输入，可持续修改并再次检查。这是最优先的一步，现有节点只有 correctText/wrongText 与 checkMode，没有尝试/提示/计分状态。
- [high]（播放运行时）实现三级提示阶梯 + 常驻「提示」按钮（灯泡）：第 1 次错只给成长型鼓励（「差一点，再试一次！」，禁用 Wrong/错误 等词）；第 2 次错给具体线索（算子级/区间/高亮关键区域）；第 3 次错展示答案并提供「换一道相似的」；同一错误重复出现时直接给完整纠正而不是重复同一级提示；计分按 100%/50%/25%/0% 衰减。
- [high]（播放运行时）加入关星级与掌握度：每题首次答对 2 分、第二次 1 分、之后 0 分；每关 6 题满分 12 分映射为 0–3 星；保留最好成绩；默认不设速度分，仅提供可选「竞速模式」且速度加成封顶在基础分 50%（如 1000 基础 + ≤500 速度 + 连对 +100 封顶 +500 + 连错 2 次后 comeback +300）。
- [high]（编辑器）扩展 SliderNode：增加 targetRange、tolerance、linkedTargets（一个滑块同时驱动数值、条/图表、颜色/曲线 ≥2 个表征）、predictPrompt（先选预测再拖动）、onSatisfied 的粒子/音效动作；每屏最多 2–4 个滑块；拖动时实时联动，满足目标区间时给一次大反馈并写入变量供后续分支判断。
- [high]（编辑器）在编辑器中加入「玩法预设」下拉，把 48 种动画与 21 类节点组合成 8 种玩法原型：拖拽分类、连线配对、排序闯关、填空回忆、热点探索、滑块探究、分支情境、综合 Boss 关；选择后自动写入尝试上限、提示阶梯、计分规则、反馈音效与粒子档位，老师只需替换内容与文案。
- [high]（模板）逐套改造 11 个教学模板，至少每套加入 1 个「任务关」：光合作用=叶绿体工厂三关（原料拖拽→光/暗反应排序→光强滑块看 O₂ 曲线）；酸碱中和=滴定滑块 + pH 变色 + 目标区间 7±0.2；凸透镜成像=物距/焦距滑块联动像距与成像性质；山居秋暝=诗句→意象连线 + 排序 + 填空；丝绸之路/水循环=地图热点探索或流程排序；火场逃生=分支情境 + 倒计时决策（每节点 ≤60 秒，选项 2–4，可返回重选）；Python 入门=代码填空 + 即时输出反馈。
- [medium]（播放运行时）做热点探索的「发现式」闭环：每个热点三态（未发现/悬停/已发现），已发现置灰打勾（Button Memory），页头显示「已发现 x/y」，全部发现触发 confetti + 星级；每屏热点 ≤7 个且不遮挡核心内容；首个热点在 30 秒内出现；同时支持「点图标展开」替代「翻转卡片」（有研究显示学生几乎不翻卡片）。
- [medium]（播放运行时）补齐拖拽手感：抓取时放大 1.05x + 投影，有效落点用 easeOutBack 约 180ms 吸附（5–10% 过冲），无效落点 200ms 回弹 + 短促低音；拖动阈值 ≥8px、触控热区 ≥44px；保留「点选→点目标」的无拖拽操作路径；错误回弹后提供「与正确答案对比」视图而不是直接清空。
- [medium]（播放运行时）排序/连线做局部反馈与答案对比：利用 sortableView 已有的 statusByOrder，先提示「有 2 处位置不对」的层级信息而不是一次全红；提交后播放「你的答案 ↔ 正确答案」并排对照动画；多选题采用绿/红/黄三色逐项反馈（黄=还需找出其它正确项），不直接给答案。
- [medium]（播放运行时）分支情境节点升级：出边 ≤5、选项 2–4 个、每个节点文本 ≤75 字/≤60 秒；用现有 branch 动作 + variableName 记录选择路径；每个结果页都有「返回选择点重选」与「继续」；结算页回放玩家选择路径与后果，并给出 1 题迁移题。
- [high]（声音）建立反馈音效家族与「减少动效」开关：成功 chime、错误 soft thud、连对升调、完成 fanfare、发现 sparkle、翻牌/落位 tick，音高 ±5% 随机；音量与静音独立；每个事件先用 2–3 个通道（音效+粒子+缩放），大事件 5–8 个微响应在 ~100ms 内同时触发并回到静止，不要每次点击都放礼花。
- [medium]（导出）导出 HTML 内置「大屏演示 / 自主闯关」双模式：大屏模式支持键盘 1–4 选择、空格检查、方向键切页、教师暂停不扣命；自主模式每关独立计时或不计时，用 localStorage 持久化 attempts/hints/stars/best score，刷新或重进可恢复；离线包全部内嵌，不依赖网络。
- [medium]（UX/课堂）页头常驻关卡 HUD 与结算报告：显示「第 x/y 关 + 星数 + 进度条」，连击 streak 仅在自选玩法出现；结算页给出掌握度报告（首次答对率、平均尝试次数、使用提示次数、最易错 3 题），而不是只给总分。
- [medium]（模板）每套模板补「3 秒目标卡 + 30 秒 debrief 卡」：开场用一句话给出角色/任务/目标星数（「修好叶绿体工厂，拿下 3 颗星」），结尾用「你发现了什么」回顾三条规律 + 1 道迁移题——密室逃脱文献明确 debrief 不可省，否则游戏只是装饰。

#### 来源

- [Response Time Limits: Article by Jakob Nielsen (NN/g)](https://www.nngroup.com/articles/response-times-3-important-limits/)
- [Game Feel / Juice — gamedev-skills reference (timings, tiers, accessibility)](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/cf44d99a0315dabff6ac6f407c6ccc026190f16c/skills/disciplines/game-feel/SKILL.md)
- [How does Juicy Game Feedback Motivate? Testing Curiosity, Competence, and Effectance (CHI '24, n=1699)](https://spiral.imperial.ac.uk/server/api/core/bitstreams/c6f924d7-1d28-43e6-809f-d317846940c2/content)
- [How does Juicy Game Feedback Motivate? — ACM DOI](https://doi.org/10.1145/3613904.3642656)
- [PhET Interactive Simulations — About (research-based design principles)](https://phet.colorado.edu/en/about)
- [PhET Tips for Teachers — Fraction Matcher (levels, 2/1/0 scoring, stars)](https://phet.colorado.edu/files/teachers-guide/fraction-matcher-guide.pdf)
- [Guiding without feeling guided: Implicit scaffolding through interactive simulation design (PERC 2012)](https://www.compadre.org/OSP/items/detail.cfm?ID=12838)
- [北京师范大学心理学部：课堂测验提高学业成绩（Yang et al., 2021, Psychological Bulletin）](https://psych.bnu.edu.cn/kxyj/xsxw/8b166840ad4046a8a5d491410010a7f0.htm)
- [Testing (quizzing) boosts classroom learning: A systematic and meta-analytic review — APA PsycNet](https://psycnet.apa.org/doiLanding?doi=10.1037%2Fbul0000309)
- [Designing with multiple perspectives: an interactive learning environment for developing systems thinking (Interactive Learning Environments, 2025)](http://www.diva-portal.org/smash/get/diva2:1958188/FULLTEXT01.pdf)
- [Adaptive Hint System Enhancing User Experience in Puzzle Platformers (Uppsala University thesis)](http://umu.diva-portal.org/smash/get/diva2:1875098/FULLTEXT01.pdf)
- [battlemath issue #130: Replace wrong answer feedback with growth-mindset progressive hints](https://github.com/JesseRWeigel/battlemath/issues/130)
- [How to Repeat Hints: Improving AI-Driven Help in Open-Ended Learning Environments (HAL)](https://hal.science/hal-04142461v1/document)
- [Drag and Drop v2 — Open edX XBlock documentation (standard vs assessment mode)](https://github.com/hiteshkava/xblock-drag-and-drop-v2)
- [How to Create Drag-and-Drop Activities — Genially Help Center](https://help.genially.com/en_us/how-to-create-drag-and-drop-activities-SJIMkHnmbx)
- [Drag and Drop Blocks in VTS Editor: easily boost active learning — Serious Factory](https://seriousfactory.com/blog/en/drag-drop-blocks-in-vts-editor-boost-active-learning/)
- [Interactive Training Videos: Best Practices for Teams — TechSmith](https://www.techsmith.com/blog/interactive-training-videos/)
- [Plan and design an interactive video path — Kaltura Knowledge Center](https://knowledge.kaltura.com/help/pdfexport/id/5de3d9c06e121cd7133ba6b0)
- [How to Make Interactive Videos (+6 Video Templates) — Synthesia](https://www.synthesia.io/post/interactive-video)
- [Place buttons and images anywhere in your 360 videos — Stornaway.io](https://www.stornaway.io/place-buttons-and-images-anywhere-in-your-360-videos/)
- [Interactive Video vs Traditional Video: Why Engagement Wins — ThingLink](https://www.thinglink.com/blog/interactive-video-vs-traditional-video-why-engagement-wins/)
- [Escaping the Daily Routine: Game Based Learning and the Digital Escape Room — OAPT](http://newsletter.oapt.ca/files/escaping-the-daily-routine.html)
- [Do You Need a Guide? Designing Physical and Digital Educational Escape Rooms — HERDSA](https://herdsa.org.au/herdsa-connect/do-you-need-guide-designing-physical-and-digital-educational-escape-rooms)
- [Educational escape games in primary and secondary education: a framework synthesis review (Education Inquiry, 2025)](https://www.tandfonline.com/doi/full/10.1080/20004508.2025.2476271)
- [Explorable Explanations — Bret Victor](https://worrydream.com/ExplorableExplanations/)
- [刚好学 classtools：17 个互动模块与 13 款游戏派送（GitHub）](https://github.com/kentxchang/classtools_cloudflare)
- [TeachAny README_CN（错因诊断、三级脚手架、ConcepTest 30–70%）](https://github.com/weponusa/teachany/blob/452bf519f4f4e27574b87602ec8103148e44903f/README_CN.md)
- [飞象老师 2.0 版本升级：AI 课件与课堂数据回收（网易号）](https://m.163.com/dy/article/KTS6GH8K051480G7.html)
- [Gamification in Programming Education: A Zelda-Inspired RPG Approach (ICPEC 2026)](https://drops.dagstuhl.de/storage/01oasics/oasics-vol145-icpec2026/html/OASIcs.ICPEC.2026.7/OASIcs.ICPEC.2026.7.html)
- [Quizizz Alternatives for Math Class — Infinilearn (self-paced vs shared timer)](https://www.infinilearn.com/blog/quizizz-alternatives)
- [Employing technology-enhanced feedback and scaffolding to support deep science understanding using computer simulations (IJ STEM Education, 2024)](https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-024-00490-7)
- [Creating Interactive Simulations for Learning — CIET/NCERT webinar material](https://www.ciet.ncert.gov.in/storage/app/public/files/17/webinar01/day4_Creating_Interactive.pdf)

### 10. 叙事引导与角色系统（吉祥物/向导角色、对话气泡、任务包装、新手引导、剧情分支、世界观地图、章节开场与收尾、角色表情反应、鼓励/庆祝文案）

**核心结论**：本轮围绕「叙事引导与角色系统」做了 20 余次中英文关键词检索（覆盖 14 组以上关键词）并对 20 余个关键页面做了 WebFetch 核实（Duolingo 官方博客与产品拆解、Valve 台词写作、CHI 鼓励文案实验、教育互动叙事论文、中文游戏化课件案例等；ACM/Springer/广州课程网站等少数页面返回 403/503 或为动态渲染，相关结论已在条目中标注为「检索摘要」）。核心结论：课件「像 PPT」的根因不是画风，而是缺少贯穿全程的「目标—角色—反馈—进展」回路——固定人设的向导负责情感与节奏，任务包装把知识点拆成 3–5 个有名字的子关卡，对白气泡按字数自适应节奏，反馈按稀缺度分三级，鼓励文案要具体、过程导向、可轮换，且所有引导必须可跳过、按需出现、有兜底。对「帧演工坊」最优先的三件事：① 在运行时新增 dialogue（对白气泡）与 guide（向导角色）节点；② 把任务标题/目标/奖励文案做成页面级一等元数据并接入编辑器；③ 用 20 套模板试点「任务简报开篇→首题 10–20 秒可答对→三级庆祝→每课 2–3 个轻分支→关卡结算」，并对齐现有 48 个动画预设、effect 粒子与 WebAudio 合成音效。

#### 关键发现

- **向导角色的价值在「情感、反馈与节奏」，而非多讲知识：一个固定角色胜过每页换插画**：多邻国花约 18 个月设计 9 个角色群；Duo 的设计语言固定为 4 要素（几何身体+翅膀、大眼睛、独特轮廓、分离的脚），人类角色沿用同一套视觉语汇才像「同一个世界的人」。角色会「说出」学习者正在翻译的句子，因此出现在练习内部而非页边；每个角色有专属「答对」动画，连对时插入课中反应插帧。技术侧，10 个世界角色、40+ 语言、100+ 课程用 Rive 状态机驱动，20+ 口型，待机时点头、眨眼、眉毛微动，作答后切入对/错反应状态。研究侧提醒（检索摘要）：拟人化角色的 persona 评分主要提升体验与好感，对学习成绩的直接提升证据有限——所以角色应承担动机、反馈、节奏，不替代讲解。对「帧演工坊」：每套课件 1 主向导 + 0–2 配角足够，且必须有固定人设表（名字/身份/性格词/口头禅/表情集/禁忌）。（来源：https://blog.duolingo.com/building-character/ , https://blog.duolingo.com/world-character-visemes/ , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/a-fixed-cast-is-narrative-compression.md , https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?FId=eric_ej1289204）
- **角色要「固定人设 + 表情状态机」：把 5–6 种表情做成可编排的反应资源**：多邻国把性格当规格书而非装饰：官方表述大意是「不用在每次故事里解释 Lily 的动机，她那副冷淡无所谓的头像本身就替学习者完成了说明」（叙事压缩）。第三方整理文档总结为「a fixed cast is a commitment」：人设一旦固定，新页面、通知、配音、语气都要匹配同一规格，否则会被误读（Vikram 是反例，后来靠补全公寓场景而非改形象来补救）。对课件：定义 idle / think / happy / cheer / worried / celebrate 6 个状态；建立事件→状态映射（答对→happy/cheer、答错→think/worried、连对 3→cheer、关卡完成→celebrate）；待机用 2–4s 呼吸循环 + 3–5s 眨眼；状态切换 100–200ms 淡入。（来源：https://blog.duolingo.com/world-character-visemes/ , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/a-fixed-cast-is-narrative-compression.md , https://blog.duolingo.com/building-character/）
- **新手引导：先做后讲、首个成功 10–20 秒内、每步只教一件事，总步数 3–5 步**：多邻国拆解：27 屏引导中第 18 屏才到首个价值，6 个设置问题，注册前完成 12 道练习；第一题看图就能答（「Which one of these is cat?」），不需要任何目标语言基础；答题条出现「Excellent!」，连对到约 2/3 进度插入「Amazing! 5 in a row!」，课末「Lesson Complete!」+ XP 15 + 100%。中文复盘补充：练习拆成 1–2 分钟、10–15 题，几乎不出现连续相同题型；每一步都是轻决策，并在选完后立刻夸奖（「选信息前提示→选择→选完夸奖」）。反面证据：B 端数据（Pendo，847 款）5 步以上引导 63% 放弃、10 步以上 >81%，3→4 步流失最陡（48%）；Amplitude（1,247 款）76.3% 的静态 tooltip 3 秒内被关闭，仅 18.4% 的交互停留够读完。对课件：3–5 步、每步 1 个动作、文案 ≤30 字、跳过常驻、可回看，「学习目标」不要做成开场长列表。（来源：https://useronboarding.academy/onboarding-teardowns/duolingo , https://www.woshipm.com/evaluating/6229570.html , https://www.digia.tech/post/anatomy-of-a-great-in-app-onboarding-tour/ , https://raw.githubusercontent.com/edwardloopez/react-native-coachmark/refs/heads/main/docs/BEST_PRACTICES.md , https://www.toptal.com/designers/product-design/guide-to-onboarding-ux）
- **鼓励文案：正向或中性都优于没有；失败后硬夸与万能夸奖会反噬**：CHI EA 2016（Kao & Harrell，N=662，正向/负向/中性/无四组）发现：中性条件相比无文字显著提升 flow、immersion、affect；正向与中性整体 GEQ 最高；鼓励不等于反馈，它不必携带表现信息。教育心理侧（Dweck 系）指向过程性/具体表扬（「你多花的时间 + 用提纲，真的见效了」），避免能力/人格表扬（「你真聪明」）与失败后的固定能力归因。多邻国「能夸就夸」但强调要有理由：速度、数量、质量总有一个可夸点；引导按钮改写成承诺句（「Yes, I'll do it」）单次带来 7–10% 转化提升；连胜 7 天（哪怕每天 1 分钟）用户成为长期用户的可能性显著提高（报道称 240%）。文案技法还包括进度临近框架（「80% 了 / 还差 2 题」）而非只夸已完成。（来源：https://beta.canada.explore.openaire.eu/search/publication?pid=10.1145%2F2851581.2892335 , https://www.interventioncentral.org/student_motivation_growth_mindset , https://www.woshipm.com/evaluating/6229570.html , https://labs.invenglobal.com/articles/22843/please-stop-with-the-notifications-how-duolingo-became-a-global-phenomenon , https://docs.zbdpay.com/earn/sdk/player-comms）
- **庆祝按稀缺度分三级：微反馈 / 关卡结算 / 里程碑，绝不对每个动作全屏庆祝**：多邻国反馈体系分三层：每次作答的微反馈（音效+过冲缓动+绿闪+XP 飘动+角色反应五通道打包）、每节课结算层（动画序列+角色）、里程碑大庆祝（全屏接管；连胜 50/100/365/1000 天 Duo 变身凤凰，替换掉被评「可爱但不够庆祝」的数字气球，配一键分享卡）。原则：最响的反馈留给最稀有事件；反模式是每个动作后全屏庆祝，用户会学会直接跳过；「没有对比，juice 就变成噪音」。第三方整理给出的手感口径：正确反馈 5 要素、「20% 过冲读起来才有角色感」、5 分钟可承载 30+ 个微小情绪回报、视觉/音频/镜头 3 通道才有生命感。游戏手感规格：小事件 trauma 0.10–0.20、无 hit-stop、0–4 粒子；中 0.30–0.50、40–60ms、6–12 粒子；大 0.70–1.00、100–150ms、20–40 粒子；屏震 ≤12px、100–300ms；闪烁 ≤3 次/秒（WCAG 2.3.1）。（来源：https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/celebration-moments.md , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://blog.duolingo.com/streak-milestone-design-animation/ , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://www.latepost.com/news/dj_detail?id=2627）
- **任务包装要「结构性地嵌入」学习：3–5 个有名字的子关卡 + 频繁反馈，而不是开头贴一段剧情**：Crystal Island 叙事学习环境（Shores 等 2012，299 名五年级学生，检索摘要）发现：完成更多 quest 的学生内容学习与情境兴趣显著更高——quest 把复杂问题拆成可管理单元并提供频繁反馈。Novak（2015）对 11 项故事化教学对照研究的综述结论是效果混合，关键在是否「内在整合」；检索摘要显示仅在开头/结尾加过场的研究组间无差异，有效叙事特征包括分布式叙事、与任务内在整合的幻想、共情角色/虚拟代理、自适应与响应性。中文案例：东莞《中国美食》把识字课做成「报菜名→选食材→学烹饪→创意推荐」四关，数字人「中华小当家」同时负责情境引入和发布任务；高校案例集强调「每个互动只服务核心知识点」的做减法。（来源：https://rd.springer.com/chapter/10.1007/978-3-642-30950-2_59 , https://rd.springer.com/article/10.1007/s11423-015-9372-y , https://nro-dd.sagepub.com/lp/sage/why-story-matters-a-review-of-narrative-in-serious-games-pAOTzfVTvw , https://www.163.com/dy/article/LATJ2EH505129QAF.html , https://m.163.com/dy/article/L01IRPT30525CHLJ.html）
- **对白气泡是节奏工具：短句 + 打字机 + 首次点击补全/再次点击推进，自动推进按时长公式而非固定计时**：Yarn Spinner 的 Line Presenter 支持 Instant / By Letter / By Word / Custom 四种打字机模式，并有 Auto Advance 开关与「Delay before Advancing」（所有动画结束后再等 N 秒），还提供 RequestHurryUpLine 做「立即显示完当前句」。多份实现文档的惯例是 30–60 cps（示例默认 40 cps），首次点击/确认瞬间补全当前句，第二次点击才进入下一句。自动推进必须按字数：参考公式 1.0s + 0.04s/字（英文）；或 max(1.5s, 字数×单字时长)；有议题指出 10 字与 100 字共用固定 3s 是 bug。自动推进绝不能在打字中、出现选项、暂停、切后台时触发，也绝不自动选择选项。对中文课件建议 12–20 字/秒（默认约 16 字/秒），显示时长 max(1.8s, 字数×0.12s) 上限 8s。（来源：https://docs.yarnspinner.dev/components/dialogue-view/line-presenter , https://phaser.io/packs/dialogue , https://www.strayspark.studio/docs/godot-dialog-system/ui , https://github.com/carenalgas/popochiu/issues/540）
- **剧情分支：少而重的选择 + 5 秒内可见后果，避免循环与星型枢纽**：Academical 对照研究（静态 1.0 完成 28/49，动态 2.0 完成 22/69；约 20 分钟）发现：动态分支最大负反馈是「循环」（2.0 负评的 50%，1.0 为 0），玩家说「像在原地踩水、看不出进度」；星型/枢纽式对话让选项重复或回到旧节点，削弱胜任感与自主感。正面的是角色脸部表情随每次选择变化，以及玩家会主动去点「搞笑/离谱选项」来调节节奏、感受角色。「有意义的选项」标准（Hiwiller）：选项真正不同、有足够信息做决定、有后果、无支配性选项；JSET 2024 建议用「正确 vs 可能正确」加「理由选择」避免瞎猜；MeCo 研究（检索摘要）显示过度分支让玩家困惑、降低感知控制。对课件：全课 2–3 个关键选择点（每章 ≤1），2–3 个选项，菱形汇合，后果在 5 秒内以角色台词/提示/徽章呈现。（来源：https://ar5iv.labs.arxiv.org/html/2505.08891 , https://projects.cah.ucf.edu/mediaartsexhibits/elo2026proceedings.pdf , https://www.jstage.jst.go.jp/article/jsetstudy/2024/3/2024_JSET2024-3-A9/_pdf/-char/ja , https://pure.tue.nl/ws/portalfiles/portal/148358259/Braad_ECGBL_MeCo.pdf）
- **角色台词工程：上下文匹配 + 多变体 + 低频稀有句 + 优先级，像 Valve 写 barks 那样**：Game Developer 整理 Valve/L4D/Dota 的台词写作：让角色一直有「基线台词」，故事节拍才有底色，而不是从沉默中突然说话；稀有台词严格限量（Nick 的西装评论只在一张地图约 10% 概率出现）；台词按位置、队友是否存活、是否战斗中、玩家强度（AI Director intensity）分层，避免在激烈时刻说轻话；角色只知道玩家知道的事，台词不绑定敌人逻辑；每类事件写多份变体并按随机/洗牌抽取避免重复。Dota 2 约 95% 的写作精力在对话上；L4D 的 10,000+ 台词在发布前每句被听约 50 次。检索摘要提到 Valve Response System 用 Concepts/Criteria/Rules/Response Groups 四层匹配语境（官方 wiki 403 未抓取）。（来源：https://www.gamedeveloper.com/design/storytelling-without-stories-writing-for-infinite-replayability , https://www.gamedeveloper.com/game-platforms/opinion-making-storytelling-look-natural , https://developer.valvesoftware.com/wiki/Zh/Response_System）
- **「会烦人的向导」是最大风险：按需、可拒、可关、有兜底**：Clippy 的失败不在形象而在时机与记忆：它分不清新手与专家、记不住用户已拒绝建议 50 次、也不总能真的帮上忙；Navi 被吐槽的是重复的「Hey! Listen!」、不可跳过与建议含糊。评价向导的三个独立维度：人格魅力、有用性、打扰度。检索摘要显示 Catrambone 等的 agent 研究指出新手可能偏好主动型代理、熟手偏好被动响应型；Bouquet 等把伴侣设计拆成外观、感知/情商、个性、行为（上下文敏感、自主、主动）、交流、与玩家关系等维度。实践规则：默认响应式/按需；只在 8–12 秒无操作或连续 2 次错误时自动提示；提示后 20–30 秒内不再插话；已关闭/已看过的提示不重复；提示失败要有下一级更具体的兜底；提供静音、跳过、关闭角色、帮助中心重看。（来源：https://www.oreilly.com/library/view/she-ji-ren-gong-zhi-neng-jie-mian-chinese-edition/0642572353179/ch06.html , https://www.blacknerdproblems.com/a-tier-list-for-talking-tutorials/ , https://www.resetera.com/threads/most-annoying-tutorial-guide-or-helper.309364/ , https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?FId=eric_ej1289204）
- **中文游戏化课件的共性结构：一个数字人贯穿 + 3–5 个递进关卡 + 通关奖励 + 即时反馈 + 做减法**：中文案例普遍采用同一骨架：一个 AI 数字人角色贯穿全程，承担「情境导入、规则发布、评价激励」三种功能，再配 3–5 个递进关卡与即时反馈。东莞《中国美食》：四关（报菜名/选食材/学烹饪/创意推荐），读对菜名立刻显示菜品图作为通关奖励，AI 评委以鼓励为基调给亮点与改进建议，并把 AI 评价放在距下课约 10 分钟时提神，报道称识字写字完成率 >85%。开源课件《智慧乐园票价公约》：Live2D「小柿老师」置于右下角，点击角色即入口、气泡向上展开，5 关 + 每关最多 3 星（共 15 星）+ 三级可打印奖状 + 三级提示 + 7 类错误诊断 + 减少动效与静音。高校《课制创作图鉴》：藏书阁解谜、闯关快闪测试+积分、剧情侦探式+NPC 引导、时空穿越；经验是「每个互动只服务核心知识点」。检索摘要中的广州获奖课例《梯形大冒险》同样以 AI 数字人「熊猫奇奇」引导三条递进闯关路径（页面动态渲染未抓到正文）。（来源：https://www.163.com/dy/article/LATJ2EH505129QAF.html , https://github.com/ST-Glow/cal-learning-site , https://m.163.com/dy/article/L01IRPT30525CHLJ.html , https://gzcx.gzdjg.edu.cn/html/1/chengguozhanshi/zuopinxiangqing/index.html?id=1988780970690580481&itemVal=1965713740587438081）
- **世界观地图：空间化进度胜过百分比条，每个单元要有目标式命名和可见终点**：多邻国 2022-11-01 下线分支技能树，改为单一引导路径：一个圆点=一个关卡，圆点组成单元、单元组成章节；把不同技能关卡交错排列，把间隔复习内嵌进默认路线。核心判断「空间化进度读起来像旅行，进度条读起来像纳税」；单元名用能力句（如「能问路」而非「城市 3」）；每个单元都有可见终点（guidebook + Legendary 挑战）；反模式是「一根没有章节的线性进度条」。检索摘要还提到：加长路径（增加内容）提升学习指标，缩短课程反而有害。世界观地图案例：Upskill 用「世界随进度变化」（马车、城门开）而不是圆圈节点链；SkillQuest 用大陆=岗位群、国家=角色、州=技能、城市=任务、Boss=测评的层级地图。（来源：https://github.com/HKTITAN/duolingo/blob/main/skills/duo-gamification/references/progression-design.md , https://github.com/Din0saur5/Upskill-prototype , https://github.com/rishitha-1612/SkillQuest）

#### 代表案例

- **Duolingo 角色系统（Duo + 9 人角色群）**（https://blog.duolingo.com/building-character/）：语言学习 App 的向导吉祥物与角色群：Duo 是全程向导/伙伴，Lily、Junior、Zari 等性格角色会「说出」练习中的句子；角色与表情是练习反馈的一部分。
  - 机制：每个角色有专属「答对」动画；连对时插入课中反应动画（interstitial）
  - 机制：待机时点头、眨眼、眉毛微动；作答后进入对/错 reaction state
  - 机制：Rive 状态机驱动 20+ 口型（viseme），10 个世界角色覆盖 40+ 语言、100+ 课程
  - 机制：正确反馈五通道：音效 + 过冲缓动 + 绿闪 + XP 飘动 + 角色反应
  - 机制：里程碑（连胜 50/100/365/1000 天）Duo 变身凤凰 + 一键分享卡；动画「timing is everything」
  - 机制：latepost：答对/连胜点亮/开宝箱/变凤凰各有不同 iPhone 震动；连胜火焰动画试了十几版、耗时两个月
  - 备注：官方博客 + 第三方设计拆解文档（HKTITAN 仓库，非官方，毫秒/粒子数等数值需谨慎）。18 个月设计 9 个角色；官方另称 10 个世界角色。性格被当规格书；每个角色答对动画是标配。
- **Duolingo 27 屏新手引导与第一课**（https://useronboarding.academy/onboarding-teardowns/duolingo）：登录前的新手引导：27 屏、18 屏到首价值、6 个设置问题、注册前完成 12 道练习；用第一课本身完成教学。
  - 机制：第一题无门槛：看图选「cat」，无需目标语言基础
  - 机制：答题条「Excellent!」，连对约 2/3 进度插「Amazing! 5 in a row!」，课末「Lesson Complete!」+ XP 15 + 100%
  - 机制：两屏中场文案：「It can be hard to stay motivated…」→「…so Duolingo is designed to be fun like a game!」
  - 机制：日目标 5/10/15/20 分钟；「能夸就夸」；按钮用承诺句（「Yes, I'll do it」）
  - 机制：自评等级写成能力句（「I can discuss most topics in detail」）
  - 机制：课末奖励五连屏：Spanish Score 1、1 day streak、每日任务、5 gems 等
  - 备注：拆解方也批评：4 次点击耗在纯吉祥物屏、推荐来源问题服务营销、通知引导模仿浏览器弹窗、5 个奖励屏后仍要求注册；且 1 题后 5 个奖励屏容易稀释。可借鉴「先价值后注册 + 用第一课教学」。
- **Kahoot / Blooket / Gimkit 课堂竞答游戏**（https://pdfquiz.com/blog/do-classroom-quiz-games-improve-test-scores）：课堂大屏竞答与自定进度答题游戏：即时对错颜色与音效、倒计时环、连击/积分、领奖台与结算庆祝。
  - 机制：即时反馈：正确/错误不同色块与音效，题目间歇短
  - 机制：倒计时环（绿→黄→红）与最后 5 秒滴答、时间到提示音
  - 机制：连击/streak 与分数飘字；Blooket 答题后选宝箱的随机奖励，部分模式可偷分
  - 机制：结果页：领奖台从第 3 名依次揭晓 + 烟花/五彩纸屑
  - 机制：Blooket 答错约 3 秒内展示正确答案
  - 机制：Kahoot 全班注意力最高，但每分钟检索题量最低；建议做 8 分钟诊断而非长课
  - 备注：检索摘要称 Kahoot 元分析（43 研究、3,353 人）显示成绩 g≈0.77、保持 g≈1.49，但来源为二手汇总、未抓取原文；PDFQuiz 指出长动画与运气型排行榜有害、每 20 分钟 60 次检索优于 15 次；约 20% 教师报告过度使用后热情下降；应「准确性优先于速度」。
- **Crystal Island 叙事中心学习环境（quest 作为子问题）**（https://rd.springer.com/chapter/10.1007/978-3-642-30950-2_59）：以叙事驱动的科学探究学习环境：学生扮演角色在岛上完成一系列 quest，每个 quest 是复杂问题的一个可管理子目标。
  - 机制：把复杂问题拆成系列有名字的子任务（quests）
  - 机制：每个子任务给频繁反馈，形成短反馈回路
  - 机制：NPC/情节提供动机与情境化提示
  - 机制：任务进度与情境兴趣挂钩
  - 备注：Shores 等 2012（ITS）：299 名五年级学生，完成更多 quest 者内容学习与情境兴趣显著更高（部分相关而非纯因果）。全文未抓取（Springer 503），依据检索摘要与章节页。
- **Academical 1.0 vs 2.0：教育互动叙事的动态分支实验**（https://ar5iv.labs.arxiv.org/html/2505.08891）：教学「负责任研究行为」的视觉小说式互动叙事：静态 9 分支版 vs 动态线程版（StoryAssembler/Step，Unity），CHI 2025 workshop。
  - 机制：角色立绘对每次选择做表情反应（玩家最认可的反馈）
  - 机制：每句 1–2 个选项 → 动态版 4–6 个选项
  - 机制：动态版按学习目标门控分支，未达成则回环重试
  - 机制：包含非教学向的「搞笑选项」作节奏与角色塑造
  - 机制：玩家会记得「角色说话时的表情」并把它当作沉浸感来源
  - 备注：1.0 完成 28/49，2.0 完成 22/69，约 20 分钟；2.0 负评中 50% 是「循环/不知进度」；星型枢纽对话让玩家觉得选项重复；最短一次 2.0 会话 11 分钟出现 51 次对话选择。纯定性、样本小。
- **Valve 式 barks：Half-Life / Left 4 Dead / Dota 2 的角色响应台词**（https://www.gamedeveloper.com/design/storytelling-without-stories-writing-for-infinite-replayability）：不打断操作的角色对话系统：角色对玩家的小动作、环境、战况即时吐槽/提醒，让「反馈」本身变成角色声音。
  - 机制：持续基线台词 + 叙事节拍（避免从沉默中突然说话）
  - 机制：稀有台词限量：Nick 的西装评论只在 1 张地图约 10% 概率
  - 机制：按位置、队友存活、是否战斗中、玩家强度（AI Director intensity）门控
  - 机制：反馈即台词：受伤/被误伤/需要补给会被同伴提醒；赞美来自角色性格
  - 机制：台词写多份变体、随机/洗牌抽取；L4D 10,000+ 台词发布前每句听约 50 次
  - 机制：Dota 2 约 95% 写作精力花在对话上；角色只知玩家所知
  - 备注：Game Developer 两篇文章（作者转述 Valve 开发者）；Valve Response System 官方 wiki 403 未抓取，Concepts/Criteria/Rules/Response Groups 细节来自检索摘要。
- **东莞大岭山镇第二小学《中国美食》AI 数字人「中华小当家」**（https://www.163.com/dy/article/LATJ2EH505129QAF.html）：二年级识字课：AI 数字人作为向导与任务 NPC，把课堂包装成「学做菜、传美食」的四关任务。
  - 机制：数字人双身份：把学生带入情境 + 发布闯关任务；老师可省去串场台词
  - 机制：四关递进：报菜名 → 选食材 → 学烹饪 → 创意推荐（每关都有明确产出）
  - 机制：读对菜名屏幕立刻显示对应菜品图片＝即时通关奖励
  - 机制：AI 评委以鼓励为基调给创意菜亮点 + 改进建议
  - 机制：AI 评价安排在距下课约 10 分钟、学生易走神时提神
  - 备注：教师访谈式报道，非对照研究；报道称多数学生掌握生字、识字写字完成率 >85%。「一块屏幕、一个数字人、四个闯关任务」。
- **《智慧乐园票价公约》开源跨学科课件「小柿老师」Live2D 气泡助手**（https://github.com/ST-Glow/cal-learning-site）：五年级跨学科（数学+信息科技+道法）五关「轨道闸机解谜」互动课件；README 完整、可本地运行。
  - 机制：Live2D 角色「小柿老师」置于右下角，点击角色本身即入口，对话气泡向上展开
  - 机制：五关递进 + 每关最多三星（满分 15 星）+ 三级可打印奖状
  - 机制：三级脚手架提示 + 7 类错误诊断 + 个性化补救建议
  - 机制：第 4 关六步探究日志：问题→预测→实验→证据→解释→迁移
  - 机制：静音与减少动效模式；进度 localStorage 保存、JSON 导出、教师视角仪表盘
  - 机制：SVG 小车沿轨道播放 + 条件求值气泡 + 暂停/单步/错误回放
  - 备注：个人/学校开源项目，README 未给出学习效果数据，也未说明气泡触发与自动关闭时长；可作中文课件的参考实现。
- **Clippy 与 Navi：向导角色反例**（https://www.oreilly.com/library/view/she-ji-ren-gong-zhi-neng-jie-mian-chinese-edition/0642572353179/ch06.html）：微软 Office 助手 Clippy 与《塞尔达传说：时之笛》Navi，两个经典「烦人向导」。
  - 机制：主动弹出、无上下文识别（分不清新手与专家）
  - 机制：不记忆用户已拒绝的建议，反复提示
  - 机制：Navi：高频重复「Hey! Listen!」、不可跳过、建议含糊
  - 机制：对比：好向导应只在该出现时出现、有记忆、有兜底
  - 备注：来源为检索摘要与评论（O'Reilly《设计人工智能界面》、评论文章、论坛）；无一手实验数据。评价向导的三个独立维度：人格魅力、有用性、打扰度。
- **高校《课制创作图鉴》：师范生游戏化课件案例集**（https://m.163.com/dy/article/L01IRPT30525CHLJ.html）：一组高校师范生/学生创作的互动课件：藏书阁解谜、闯关式快闪测试、剧情侦探式、时空穿越等。
  - 机制：《渔家傲》「藏书阁解谜」：选项分析 + 解锁「知识锦囊」，人物动态解锁 + 专属配音
  - 机制：《Welcome to Dunhuang》「闯关式」：快闪测试 + 即时积分反馈
  - 机制：《寻找失落的平衡》「剧情侦探式」：找回平衡为主线任务，NPC 引导交互 + 魔镜特效
  - 机制：《DNA 是主要的遗传物质》「时空穿越」：学生化身「科学史分析员」
  - 机制：把复盘做成小游戏：可多次翻转的记背翻牌卡片
  - 备注：赛事经验集，案例描述较简略、无量化效果；核心经验是「做减法——每个互动只服务核心知识点」，以及「把静态图片改成可交互修复任务」。

#### 可执行参数与节奏经验

- **对白气泡：打字机速度与点击语义**：中文 12–20 字/秒（默认 16 字/秒），英文 30–60 cps（默认 40 cps）；提供「立即显示（Instant）」与慢/标准/快三档；打字中首次点击/空格/回车=瞬间补全当前句，第二次点击=推进下一句；逐字显示而不逐字弹跳；打字完成前不启动自动推进计时。（来源：https://docs.yarnspinner.dev/components/dialogue-view/line-presenter , https://phaser.io/packs/dialogue , https://www.strayspark.studio/docs/godot-dialog-system/ui）
- **对白气泡：自动推进时长公式**：自动推进 = max(1.8s, 0.10–0.15s × 字数)，封顶 8s；只在打字完成后开始计时；出现选项、暂停、切后台、测验/计时器运行时暂停自动推进；绝不自动选择选项。英文参考实现：1.0s + 0.04s/字；或 max(1.5s, 字数×单字时长)，上限 12s；禁止全屏固定 3s。（来源：https://docs.yarnspinner.dev/components/dialogue-view/line-presenter , https://github.com/carenalgas/popochiu/issues/540 , https://www.strayspark.studio/docs/godot-dialog-system/ui）
- **气泡文案长度与每页出现频次**：每屏 1 句、每句 1–2 行、中文 ≤32 字（目标 12–24 字），英文 ≤140 字符（要点落在前 60–80 字符）；每段对白 ≤3 句；每个教学页角色主动插话 ≤2–3 次（不含对错反馈）；一个气泡只讲一个意思；关键词高亮 ≤2 处；重要台词同步进 ARIA 文本。（来源：https://www.digia.tech/post/anatomy-of-a-great-in-app-onboarding-tour/ , https://raw.githubusercontent.com/edwardloopez/react-native-coachmark/refs/heads/main/docs/BEST_PRACTICES.md , https://docs.zbdpay.com/earn/sdk/player-comms）
- **新手引导：步数、首成功与延迟**：首关引导 3–5 步（最多 5 步）；第一题设计为 10–20 秒内无需先学知识即可答对（看图/常识）；每步 1 个动作、说明 ≤30 字；总时长 ≤60–90 秒；跳过按钮常驻；引导启动延迟 800–1000ms（冷启动 2500–3000ms）；只自动展示一次，可从帮助重看。反面阈值：5 步以上 63% 放弃、10 步以上 >81%；76.3% 静态 tooltip 3 秒内被关闭。（来源：https://raw.githubusercontent.com/edwardloopez/react-native-coachmark/refs/heads/main/docs/BEST_PRACTICES.md , https://www.toptal.com/designers/product-design/guide-to-onboarding-ux , https://www.digia.tech/post/anatomy-of-a-great-in-app-onboarding-tour/ , https://useronboarding.academy/onboarding-teardowns/duolingo）
- **庆祝分级：三层结构与时长**：Tier 1 微反馈（每次答对，120–250ms）：过冲缩放 1.15–1.25→1.0（easeOutBack，约 180ms）+ 0–4 粒子 + 轻音效 + 角色换表情 + 分数飘字；Tier 2 关卡结算（每关/每 5–10 分钟，0.8–1.6s 序列）：8–12 粒子 + 星级 + 计数滚动 300–600ms + 角色；Tier 3 里程碑（每章/全课，2.5–4s）：20–40 粒子 + 徽章/称号 + 分享文案，可跳过。最响的反馈只给最稀有事件。（来源：https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/celebration-moments.md , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://blog.duolingo.com/streak-milestone-design-animation/）
- **屏幕震动、hit-stop 与闪烁安全阈值**：屏震：日常 0；值得注意 2–4px；1080p 最大 ≤12px（默认上限 (12,8)px，roll ≤0.06–0.1 rad），持续 100–300ms，衰减 1.2/s，用正弦而非逐帧随机；hit-stop：中 40–60ms、大 100–150ms，任何情况 <150ms，发生期间缓冲输入；闪烁 ≤3 次/秒（WCAG 2.3.1），减少闪烁时用色调替代；提供震动强度 0–100% 与减少镜头运动开关，全关且静音时结果仍可读。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md）
- **角色表情状态与待机行为**：6 个状态：idle / think / happy / cheer / worried / celebrate；待机呼吸 2–4s 循环 + 眨眼 3–5s + 偶发眉毛；事件→状态切换 100–200ms 淡入；同屏只显示 1 个角色；角色高度约占画面 18–25%（1920×1080 约 200–270px）；每状态 1–2 张图（总 ≤8–10 张，SVG/WebP）；答对在 120ms 内给出表情变化。（来源：https://blog.duolingo.com/world-character-visemes/ , https://blog.duolingo.com/building-character/ , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/celebration-moments.md）
- **鼓励文案：变体数量、轮换与语气**：每个事件桶 4–6 条变体，同一会话 5 条内不重复、不连续两次同句；答错用中性+具体提示而非正向表扬；表扬描述过程/策略（「你先把条件圈出来再判断，很稳」），不评价天赋（「你真聪明」）；每关具体表扬 1–2 次 + 里程碑 1 次；用进度临近句式（「还差 1 题就满星 / 80% 了」）；禁止「太棒了！」刷屏。（来源：https://beta.canada.explore.openaire.eu/search/publication?pid=10.1145%2F2851581.2892335 , https://www.interventioncentral.org/student_motivation_growth_mindset , https://www.woshipm.com/evaluating/6229570.html , https://docs.zbdpay.com/earn/sdk/player-comms）
- **提示阶梯与停顿触发阈值**：HUD 常驻「提示」按钮；自动提示在 8–12s 无操作或连续 2 次错误后触发 1 条方向提示；3 次错误→分步提示；4 次错误→显示完整讲解/答案；每次只给 1 条；提示后 20–30s 内不再自动插话；已关闭的提示写入变量不再弹；提示不扣星或最多扣 1 星并说明。（来源：https://raw.githubusercontent.com/edwardloopez/react-native-coachmark/refs/heads/main/docs/BEST_PRACTICES.md , https://beta.canada.explore.openaire.eu/search/publication?pid=10.1145%2F2851581.2892335 , https://www.resetera.com/threads/most-annoying-tutorial-guide-or-helper.309364/ , https://www.blacknerdproblems.com/a-tier-list-for-talking-tutorials/）
- **剧情分支结构与结局数**：全课 2–3 个关键选择点（每章 ≤1），每点 2–3 个选项且都有合理性与足够信息；用菱形结构在 1–2 页内汇合；选择后 5 秒内出现可见差异（角色台词 + 提示句 + 徽章/称号）；结算页按变量显示 2–3 种结局称号；不做 4+ 条长路径、不做星型枢纽、不做反复回环；可保留 1 个「趣味选项」塑造角色。（来源：https://ar5iv.labs.arxiv.org/html/2505.08891 , https://projects.cah.ucf.edu/mediaartsexhibits/elo2026proceedings.pdf , https://www.jstage.jst.go.jp/article/jsetstudy/2024/3/2024_JSET2024-3-A9/_pdf/-char/ja , https://pure.tue.nl/ws/portalfiles/portal/148358259/Braad_ECGBL_MeCo.pdf）
- **关卡地图、章节命名与星级**：每章 5–7 个关卡节点（1 节点 = 1 教学目标），每 3–5 关组成一个命名单元；节点标题用能力句（「能说出光反应与暗反应的区别」）而非「第 3 页」；显示已完成/当前/锁定三态与 0–3 星；每单元有可见终点（徽章/挑战/结算）；不要用单一进度条；当前节点用 pulseLoop 呼吸。（来源：https://github.com/HKTITAN/duolingo/blob/main/skills/duo-gamification/references/progression-design.md , https://github.com/Din0saur5/Upskill-prototype , https://github.com/rishitha-1612/SkillQuest）
- **过场与结算时长占比**：章节开场任务卡 1.5–2.5s（标题 + ≤12 字目标 + 进度 x/y），可点击跳过；关卡结算 3–6s（星级 + 2–3 条要点 + 下一目标）；全屏大结算每 10–15 分钟最多 1 次；所有过场可跳过；全课过场+庆祝合计 ≤ 总时长 8–10%，避免挤压练习量（长动画会降低每分钟检索量）。（来源：https://pdfquiz.com/blog/do-classroom-quiz-games-improve-test-scores , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/celebration-moments.md , https://blog.duolingo.com/streak-milestone-design-animation/）
- **音效与触觉清单**：6–8 个内建合成音效：答对（上行 2–3 音）、答错（下行 2 音、柔和）、连击（每连 +1 半音，上限 5 级）、提示出现（轻 pop）、倒计时最后 5 秒、关卡完成（和弦/鼓点）、里程碑（更长号角）、过场 whoosh；单音效 ≤0.2–0.5s；正确/错误一耳可辨；UI hover 不发声；默认开启、一键静音；音量：音效 0.6、旁白 1.0；移动端答对/里程碑给短触觉。（来源：https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://www.latepost.com/news/dj_detail?id=2627）
- **角色设定表与世界观隐喻**：每套模板 1 主向导 + 0–2 配角；角色表含名字/身份、2 个性格词、1–2 句口头禅、5–6 个表情、3 条禁忌；世界观隐喻从固定池选 1 个（实验室/探险队/侦探社/时空穿越/训练营/指挥中心），同一模板所有页面与文案统一，不混用两个隐喻；配角只承担 1 个功能（提示、吐槽、评委）；新页面、结算、提示文案都要匹配同一人设。（来源：https://blog.duolingo.com/building-character/ , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/a-fixed-cast-is-narrative-compression.md , https://www.taylorfrancis.com/chapters/mono/10.1201/9781003441984-10/creating-scenes-dialogue-npcs-cutscenes-christopher-totten-adrian-sandoval?context=ubx）
- **课堂投影与可访问性底线**：1920×1080 下气泡正文 ≥34–40px、行高 ≥1.4、对比度 ≥4.5:1；每个气泡 ≤2 行；对错不能只靠颜色（同时给图标/文字/形状）；reduced-motion 下关闭屏震/粒子/过场动画但保留文字与状态变化；键盘可推进（空格/回车）与跳过（Esc）；角色主动台词可一键关闭（「安静模式」）。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md , https://www.toptal.com/designers/product-design/guide-to-onboarding-ux , https://raw.githubusercontent.com/edwardloopez/react-native-coachmark/refs/heads/main/docs/BEST_PRACTICES.md）

#### 常见设计陷阱

- **把叙事当贴皮（chocolate-dipped broccoli）**：只在开头/结尾加一段剧情过场，或给课件换一套角色皮肤，任务与学习机制无关。检索摘要显示仅加前情/过场的研究组间无差异；Novak 2015 的 11 项对照研究结果混合，关键在是否把叙事内嵌进任务、子目标与反馈。改法：每个任务至少绑定 1 个学习目标 + 1 个可见产出；角色台词只做「目标/提示/反馈」三件事，不写大段背景设定。
- **角色变成 Clippy / Navi：主动打断、重复、不可跳过、不记已拒绝**：Clippy 分不清新手与专家、记不住拒绝；Navi 的「Hey! Listen!」高频重复、不可跳过、建议含糊。改法：默认按需；自动提示只在 8–12s 无操作或连续 2 次错误后；提示后 20–30s 静默；已关闭不再弹；必须能跳过/静音/关角色；提示落空要有下一级兜底；熟手可用「安静模式」。
- **过度分支、回环与星型枢纽：玩家不知道自己在哪**：Academical 2.0 中 50% 负评是「循环」，星型枢纽让选项重复或回到旧节点，削弱胜任感与自主感；MeCo 研究发现过度分支让玩家困惑、降低感知控制；为分支而分支会退化成「包装过的选择题」。改法：2–3 个关键选择、菱形汇合、5 秒内给后果、始终显示进度；选项要有信息且有真实差异。
- **庆祝通胀：每个动作都全屏庆祝，用户学会跳过**：反模式是「每个动作后都一个全屏庆祝」；没有对比的 juice 变成噪音；正确与错误反馈若同样响，就失去区分度。改法：三级庆祝 + 按稀有度分配强度；微反馈 120–250ms、关卡结算 0.8–1.6s、里程碑 2.5–4s；全屏大庆祝每 10–15 分钟最多 1 次；所有庆祝可跳过。
- **失败后硬夸、万能夸奖与能力表扬**：Kao & Harrell 的结论是正向/中性优于无，但并不支持「失败后也要夸」；检索摘要提到后半程的泛泛正向文字会让玩家觉得假；教育心理证据反对「你真聪明」式能力表扬。改法：答错时给中性提示与下一步；表扬描述过程/策略；每桶 4–6 条变体轮换；同一句 5 条内不重复。
- **角色只是会说话的文本框，或人设散装**：「mentor as textbox」式的长段说明、lore 倾倒与超载新手引导都会让角色变成负担；人格不固定（不同页面不同口吻）会被误读——多邻国把固定人设当承诺（Vikram 反例，靠补全公寓场景来补救）。改法：一屏一意、台词 ≤32 字、动作导向；角色设定表写进模板与配置，所有页面/提示/结算统一语气。
- **过场与动画挤压练习量，课堂竞答被计时压力绑架**：检索来源指出长动画降低每分钟检索量（Kahoot 每分钟检索题量最低但全班注意力最高），速度计分惩罚慢读学生、引发焦虑；约 20% 教师报告过度使用后学生热情下降。改法：过场总时长 ≤8–10%；课堂以准确率优先，速度只做加分不做主分；每关 6–10 题，20–30 分钟一轮；关卡结算给错题复盘与「再来一次」。
- **气泡节奏失控：固定 3 秒自动推进、打字中跳句、自动选选项、长段落**：10 字和 100 字共用 3s 被明确视为 bug；自动推进未等打字完成、出现选项/暂停时仍计时、自动选答案都会破坏控制感。改法：按字数公式；打字中不启动计时；选项/暂停/切后台时冻结；点击补全→再点推进；提供 Instant 与慢/标准/快；每句 ≤2 行。
- **可访问性遗漏：只靠颜色、闪烁过度、无 reduced-motion 与静音**：仅用颜色区对错对色觉障碍学生无效；大幅闪烁超过 3 次/秒违反 WCAG 2.3.1；没有减少动效/静音会伤害光敏、晕动与注意力敏感学生；课堂投影下小字不可读。改法：图标+文字+颜色三重编码；闪烁 ≤3/s；reduced-motion 关闭屏震/粒子/过场但保留文字；键盘可达；气泡文本进 ARIA live；教师可一键安静模式。

#### 对帧演工坊的落地建议

- [high]（播放运行时）新增 dialogue（对白气泡）与 guide（向导角色）两类运行时节点。dialogue：speaker、text（≤32 字校验）、expression、advanceMode（click/auto）、cps（默认 16 字/秒）、autoDelayMs（默认 max(1.8s, 0.12s×字数) 上限 8s）、position（上/下/左/右）、tail、skipable；首次点击补全、再次推进；auto 模式在选项/暂停时冻结。guide：characterId、expression、size、idle（2–4s 呼吸 + 3–5s 眨眼）、reactionMap（correct→happy/cheer、wrong→think/worried、streak3→cheer、levelClear→celebrate）。落点：src/shared/types.ts、defaults.ts、animationPresets 兼容；src/runtime/ 新 view 并注册到 player.ts/scene.ts；导出注册进 src/runtime/export-entry.ts。
- [high]（播放运行时）新增三级反馈导演 feedbackDirector（src/runtime/ 新模块，与 effectView/animator 协作）：订阅 quizChoice/fillBlank/sortable/matching 的作答事件与 combo/score 变量；答对走微反馈（120–250ms 过冲 1.15–1.25→1.0 + 0–4 粒子 + 轻音 + 分数飘字 + 表情）→ 关卡结算（0.8–1.6s 序列、8–12 粒子、星级、计数滚动 300–600ms）→ 里程碑（2.5–4s 全屏、20–40 粒子、徽章/称号）；答错走柔和路径（≤4px 120ms 或仅图标/颜色 + 正确答案高亮 + 解释）；尊重 reducedMotion 与快速模式；最响反馈只给最稀有事件。
- [medium]（播放运行时）提示阶梯与停顿触发：在 player.ts 增加空闲/错误计数器——8–12s 无操作或连续 2 次错误→向导气泡给 1 条方向提示；3 次错误→分步提示；4 次→完整讲解；提示后 20–30s 不自动插话；『已关闭』写入变量不再弹；HUD 常驻提示按钮；提示台词优先级低于答对/答案揭晓台词，避免抢话。
- [high]（UX/课堂）建立 copyBank 文案库与轮换器（建议 src/shared/narrativeCopy.ts 或 src/lib/copyBank.ts）：按 correct / streak / levelClear / retry / hint / celebrate 分桶，每桶 4–6 条中文变体，支持 {remain}/{total}/{streak} 占位；规则：答错不正向表扬，用中性+提示；过程性具体表扬；进度临近句式（『还差 1 题满星』）；同一会话 5 条内不重复、不连续同句；每关具体表扬 1–2 次；禁止『太棒了』刷屏。
- [high]（编辑器）页面级叙事元数据 mission：{ chapterNo, title（≤12 字）, goal（≤24 字）, guideLine, rewardText, retryText, icon }，挂到 Page 或 Project.narrative；缺省从 page.name 生成。在 InspectorPanel/PagePropsEditor 增加『叙事』面板（角色、表情、气泡文本带字数提示、推进模式、预览按钮）；validation.ts 增加字数/空值校验；templates/helpers.ts 增加 missionCard() 辅助函数，让模板、运行时、导出共用同一份任务包装数据。
- [high]（模板）20 套模板的开篇改造：把『学习目标』长列表页替换为『任务简报卡』（向导 1 句 + 目标 ≤12 字 + 进度 x/y）；首关放 10–20 秒内凭图片/常识即可答对的第一题，答对给第一次具体表扬；引导 3–5 步、可跳过、可回看；其余目标折叠进『任务手册』/帮助，让首屏从『读』变成『做』（参考 Duolingo 第一题看图选 cat）。
- [medium]（模板）每套模板选定 1 个世界观隐喻 + 角色设定表：主向导 1 + 配角 0–2（如光合作用=植物实验室·叶博士；水循环=水滴冒险队；丝绸之路=商队向导；Python=机器人训练营；火场逃生=消防指挥中心）；固定 2 个性格词、1–2 句口头禅、6 个表情、3 条禁忌；写进模板注释与 mission/narrative 配置，供台词、结算、提示统一引用。
- [medium]（模板）每套模板加 2–3 个『轻分支』关键选择：用现有 variable + act.branch 实现（如光合作用『大棚补光/补 CO₂/控温』；火场逃生『先关电闸还是先救人』；丝绸之路『走哪条路』）；2–3 个选项，选后 5 秒内用向导台词 + 提示 + 徽章给出差异，1–2 页内汇合；结算按变量显示 2–3 种称号（如『光照策略师』）；禁止星型枢纽与反复回环。
- [medium]（模板）章节开场/收尾过场 + 世界观地图页：开场任务卡 1.5–2.5s、收尾结算 3–6s（星级 + 2–3 条要点 + 下一目标），均可跳过，总占比 ≤8–10%；地图页用 shape/icon/text 组成 5–7 节点（已完成/当前/锁定三态、0–3 星、每 3–5 关一个单元终点），当前节点用现有 pulseLoop，点击节点 gotoPage；完成关卡回地图后节点点亮并打勾。
- [medium]（模板）课堂节奏模板：每关 6–10 题、20–30 分钟一轮；关卡结算显示本关错题/薄弱点与『再挑战一次』（重置该关变量）；教师可切『安静模式』（关角色主动台词与音效）与『仅任务模式』（只显示任务卡/地图）；把 AI 评委式总结放在课程后段（如距下课约 10 分钟）提神，参考《中国美食》把 AI 评价放后段的做法。
- [medium]（声音）角色与反馈音效包（WebAudio 合成、无外部素材）：6–8 个 earcon——答对上行 2–3 音、答错下行 2 音柔和、连击每连 +1 半音（上限 5 级）、提示 pop、倒计时最后 5 秒滴答、关卡完成和弦/鼓点、里程碑号角、过场 whoosh；单音 ≤0.2–0.5s；正确/错误音色一耳可辨；hover 不发声；音量音效 0.6 / 旁白 1.0；静音开关持久化；移动端答对/里程碑短触觉。
- [medium]（导出）独立 HTML 导出适配：新 dialogue/guide 视图内联进 export-entry.ts；角色/气泡用内嵌 SVG 或小尺寸 WebP（每角色 ≤8–10 张、总预算 ≤60KB gzip 增量）；不请求外部字体；导出设置增加『精简剧情/快速模式』『静音』『减少动效』；确保离线打开时台词、表情、音效、庆祝均可播放；把 mission/copyBank 打包进导出 JSON。
- [medium]（UX/课堂）可访问性与键盘：气泡/结算文本进入 ARIA live（accessibleText）；空格/回车推进对白、Esc 跳过；reduced-motion 关闭屏震/粒子/过场但不隐藏文字与状态；对错用图标+文字+颜色三重编码；投影可读性底线（气泡正文 ≥34–40px、行高 ≥1.4、对比度 ≥4.5:1、每气泡 ≤2 行）；角色主动台词可一键关闭。
- [low]（播放运行时）低成本『角色关系值』：变量 guideAffinity（答对 +1、关卡完成 +2），结算页据此换 2–3 句角色评语/称号；不改变学习路径与分数，只增加关系感与回访动机；配置项放 Project.narrative，导出后随变量持久化。

#### 来源

- [Duolingo Blog — Building character: How a cast of characters can help you learn a language](https://blog.duolingo.com/building-character/)
- [Duolingo Blog — How Duolingo animates its characters (world-character-visemes)](https://blog.duolingo.com/world-character-visemes/)
- [Duolingo Blog — How we designed Duolingo's streak milestone animation](https://blog.duolingo.com/streak-milestone-design-animation/)
- [UserOnboarding Academy — Duolingo Onboarding Screens (2026): From First Tap to First Lesson](https://useronboarding.academy/onboarding-teardowns/duolingo)
- [人人都是产品经理 — 详解Duolingo：从设计细节到产品哲学](https://www.woshipm.com/evaluating/6229570.html)
- [晚点 LatePost — 绿色小鸟软件发疯始末丨晚点周末](https://www.latepost.com/news/dj_detail?id=2627)
- [InvenGlobal — "Please, stop with the notifications!" How Duolingo Became a Global Phenomenon](https://labs.invenglobal.com/articles/22843/please-stop-with-the-notifications-how-duolingo-became-a-global-phenomenon)
- [Game Developer — Storytelling Without Stories: Writing for Infinite Replayability](https://www.gamedeveloper.com/design/storytelling-without-stories-writing-for-infinite-replayability)
- [Game Developer — Opinion: Making Storytelling Look Natural](https://www.gamedeveloper.com/game-platforms/opinion-making-storytelling-look-natural)
- [ar5iv (arXiv 2505.08891) — "Clicking some of the silly options": Exploring Player Motivation in Static and Dynamic Educational Interactive Narratives](https://ar5iv.labs.arxiv.org/html/2505.08891)
- [ACM CHI EA '16 — Exploring the Effects of Encouragement in Educational Games (Kao & Harrell)（DOI 页 403，摘要经 OpenAIRE 核实）](https://dl.acm.org/doi/abs/10.1145/2851581.2892335)
- [OpenAIRE — Exploring the Effects of Encouragement in Educational Games 摘要页（实际抓取核实处）](https://beta.canada.explore.openaire.eu/search/publication?pid=10.1145%2F2851581.2892335)
- [gamedev-skills — Game feel (juice) 数值化手感规格](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/main/skills/disciplines/game-feel/SKILL.md)
- [Yarn Spinner Docs — Line Presenter](https://docs.yarnspinner.dev/components/dialogue-view/line-presenter)
- [Phaser — Native dialogue boxes（对话框包说明）](https://phaser.io/packs/dialogue)
- [StraySpark — Dialogue UI docs（打字机/自动推进参考实现）](https://www.strayspark.studio/docs/godot-dialog-system/ui)
- [Popochiu Issue #540 — text_speed semantics and hardcoded auto-continue duration](https://github.com/carenalgas/popochiu/issues/540)
- [网易 — 东莞大岭山镇第二小学：用AI「中华小当家」解锁识字新玩法](https://www.163.com/dy/article/LATJ2EH505129QAF.html)
- [GitHub — ST-Glow/cal-learning-site（《智慧乐园票价公约》开源跨学科课件）](https://github.com/ST-Glow/cal-learning-site)
- [网易 — 课制创作图鉴一览！速戳！](https://m.163.com/dy/article/L01IRPT30525CHLJ.html)
- [GitHub — HKTITAN/duolingo: celebration-moments.md（第三方整理，非官方）](https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/celebration-moments.md)
- [GitHub — HKTITAN/duolingo: juicy-feedback.md（第三方整理，非官方）](https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md)
- [GitHub — HKTITAN/duolingo: progression-design.md（第三方整理，非官方）](https://github.com/HKTITAN/duolingo/blob/main/skills/duo-gamification/references/progression-design.md)
- [GitHub — HKTITAN/duolingo: a-fixed-cast-is-narrative-compression.md（第三方整理，非官方）](https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-character-systems/references/a-fixed-cast-is-narrative-compression.md)
- [GitHub — react-native-coachmark BEST_PRACTICES.md](https://raw.githubusercontent.com/edwardloopez/react-native-coachmark/refs/heads/main/docs/BEST_PRACTICES.md)
- [Toptal — First Impressions – A Guide to Onboarding UX](https://www.toptal.com/designers/product-design/guide-to-onboarding-ux)
- [Digia — The Anatomy of a Great In-App Onboarding Tour](https://www.digia.tech/post/anatomy-of-a-great-in-app-onboarding-tour/)
- [PDFQuiz — Do Classroom Quiz Games Actually Improve Test Scores?](https://pdfquiz.com/blog/do-classroom-quiz-games-improve-test-scores)
- [ZBD Docs — Player Communication Guide（进度临近框架与语气规则）](https://docs.zbdpay.com/earn/sdk/player-comms)
- [Intervention Central — Growth Mindset Statements（过程性表扬 vs 能力表扬）](https://www.interventioncentral.org/student_motivation_growth_mindset)
- [Springer — The Role of Sub-problems: Supporting Problem Solving in Narrative-Centered Learning Environments（检索结果，页面 503 未抓取）](https://rd.springer.com/chapter/10.1007/978-3-642-30950-2_59)
- [Springer — A critical review of digital storyline-enhanced learning (Novak, 2015)（检索结果，未抓取全文）](https://rd.springer.com/article/10.1007/s11423-015-9372-y)
- [SAGE — Why Story Matters: A Review of Narrative in Serious Games（检索结果，未抓取全文）](https://nro-dd.sagepub.com/lp/sage/why-story-matters-a-review-of-narrative-in-serious-games-pAOTzfVTvw)
- [O'Reilly — 《设计人工智能界面》第 6 章（Clippy 案例；检索摘要）](https://www.oreilly.com/library/view/she-ji-ren-gong-zhi-neng-jie-mian-chinese-edition/0642572353179/ch06.html)
- [Black Nerd Problems — A Tier List for Talking Tutorials（检索摘要）](https://www.blacknerdproblems.com/a-tier-list-for-talking-tutorials/)
- [ResetEra — Most annoying tutorial guide or "helper"?（检索摘要）](https://www.resetera.com/threads/most-annoying-tutorial-guide-or-helper.309364/)
- [UCF ELO 2026 Proceedings — Players Making Decisions（有意义选项标准；检索结果）](https://projects.cah.ucf.edu/mediaartsexhibits/elo2026proceedings.pdf)
- [J-STAGE — JSET 2024 学习游戏分支选择设计研究（检索结果）](https://www.jstage.jst.go.jp/article/jsetstudy/2024/3/2024_JSET2024-3-A9/_pdf/-char/ja)
- [TU Eindhoven — MeCo branching narrative study (ECGBL)（检索结果）](https://pure.tue.nl/ws/portalfiles/portal/148358259/Braad_ECGBL_MeCo.pdf)
- [GitHub — Din0saur5/Upskill-prototype（世界观地图设计假说；检索结果）](https://github.com/Din0saur5/Upskill-prototype)
- [GitHub — rishitha-1612/SkillQuest（层级世界地图；检索结果）](https://github.com/rishitha-1612/SkillQuest)
- [广州市教师数字素养提升系列活动网站 — 《梯形大冒险》作品页（动态渲染未抓到正文；依据检索摘要）](https://gzcx.gzdjg.edu.cn/html/1/chengguozhanshi/zuopinxiangqing/index.html?id=1988780970690580481&itemVal=1965713740587438081)
- [Valve Developer Community — Response System（403 未抓取；仅检索摘要）](https://developer.valvesoftware.com/wiki/Zh/Response_System)
- [Taylor & Francis — World Design for Video Games: Creating Scenes, Dialogue, NPCs, and Cutscenes（检索摘要）](https://www.taylorfrancis.com/chapters/mono/10.1201/9781003441984-10/creating-scenes-dialogue-npcs-cutscenes-christopher-totten-adrian-sandoval?context=ubx)
- [fachportal-paedagogik — A Systematic Narrative Review of Agent Persona on Learning Outcomes（检索摘要）](https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?FId=eric_ej1289204)
- [ACM DIS 2025 — Designing Engagement: Visual Rhetoric and Agency in Duolingo（403 未抓取；仅检索摘要）](https://dl.acm.org/doi/full/10.1145/3772063.3841650)
- [ACM — Duo the owl enrolls through affect, while the streak counter enrolls through structure（检索摘要）](https://dl.acm.org/doi/pdf/10.1145/3772063)

### 11. 动效技术实现与性能预算（PixiJS 8 / Web）

**核心结论**：核心结论：帧演工坊“像 PPT”的根因不在渲染能力，而在反馈编排与连续动效的缺失——当前的 48 个动画预设是“按对象逐个播”的孤立动画，缺少事件驱动的统一反馈层（缩放回弹 + 粒子 + 短震 + 顿帧 + 音效同帧触发）与跨页/循环的连续动效脚本；同时实时滤镜、逐对象 BlurFilter 与图形重绘在低端教室机上会直接吃掉 16.7ms 帧预算。PixiJS 8.24 已具备实现“游戏感”的全部零件：滤镜（Blur/ColorMatrix/Displacement，但每次至少 +1 render pass，必须设 filterArea、烘焙静态效果）、ParticleContainer（默认仅 position 动态、单纹理、单 draw call，但会打断批次）、Graphics 烘焙（generateTexture / cacheAsTexture）、Ticker（deltaTime/minFPS/maxFPS/speed，注意 8.24 源码中 deltaMS 受 speed 缩放，真实计时要用 elapsedMS 或 performance.now()）、v8.16 回归的实验性 Canvas 回退（能力受限），以及请求不来的 WebGL 上下文丢失恢复流程。游戏手感的数值参考成熟：trauma 平方震屏（decay≈1.2/s、maxOffset 4–10px、频率 15–30Hz）、命中停顿 40–60ms（轻）/100–150ms（重，上限约 150ms）、缩放回弹 180ms back-ease、页面转场 250–350ms、微交互 100–200ms。可访问性不是可选项：WCAG 2.3.3 / 2.2.2 与 Xbox XAG 117 都要求动效可关到 0（震动/粒/闪烁独立滑杆）、>5s 自动并行动效提供暂停按钮、reduce 下改为 ≤200ms 透明度淡入淡出而非全局 0ms。体积方面：本项目导出运行时实测 844,823 B raw / 241.5KB gzip / 197.4KB brotli，官方 pixi.min.js 8.24.0 实测 919,821 B raw / 258.5KB gzip；离线 file:// 无 gzip 压缩且图片 base64 膨胀约 33%，需要建立导出体积预算并用 `manageImports:false` 裁剪未用扩展。建议落地路线：FeedbackDirector 事件总线 → 性能看门狗 PerformanceGovernor（5 档自适应，p90 帧时间阈值 20ms/10ms）→ 粒子对象池 + 烘焙滤镜 → 模板连续动效脚本与节点反馈配方 → 导出体积/静态页降级。

#### 关键发现

- **滤镜是最贵的单次效果，成本随挂载对象数增长**：每个滤镜至少增加 1 个额外 render pass；BlurFilter 默认 quality=4（即 4 次 pass），官方建议降低 quality、把滤镜挂到父容器而不是逐对象挂载、已知范围时设 `container.filterArea = new Rectangle(x,y,w,h)` 以免每帧递归测边界；全屏模糊设 `blur.repeatEdgePixels = true`，否则默认 padding 会把纹理请求从 1920×1080 推到 2048×2048（约 2 倍像素、多占一块大纹理）；不可见时 `filters = null` 释放显存；`resolution` 默认 1，设为 'inherit' 会显著增加显存与开销。v8.10 起可在 TextStyle 创建时传入 filters 烘焙进文本纹理，或用 `renderer.filters.generateFilteredTexture({ texture, filters })` 一次性烘焙，运行时 0 滤镜开销。结合项目：`src/runtime/viewUtils.ts` 的 `new BlurFilter({ strength, quality: 3 })` 与 `src/runtime/player.ts` 第 2028 行阴影 `new BlurFilter({ strength: 12, quality: 3 })` 是逐对象实时滤镜且未设 filterArea，应优先迁移。（来源：https://pixijs.com/8.x/guides/concepts/performance-tips , https://pixijs.com/8.x/guides/components/filters , https://pixijs.com/blog/8.10.0 , https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md）
- **Graphics 静态绘制很快、每帧重绘很慢；复杂图形应烘焙成纹理**：官方 performance tips：Graphics 在不修改几何时最快（改变换/alpha/tint 无影响）；约 100 points 以下的小 Graphics 可像 Sprite 一样合批，但“数百个复杂 Graphics 会变慢”。performance.md 补充：镶嵌后约 200 顶点以内可合批，曲线与描边会显著增加顶点；复杂静态 Graphics 用 `renderer.generateTexture(graphic)` 烘焙为 Sprite，并按 `getLocalBounds()` 的 b.x/b.y 还原裁剪偏移；或 `container.cacheAsTexture()` 把整棵静态子树缓存为一张纹理（子节点变更后必须 `updateCacheTexture()`，缓存尺寸需小于 GPU 最大纹理约 4096，与 mask 组合不稳定）；整层平移/转场用 `isRenderGroup: true` 而非 cacheAsTexture。每帧 clear() 后重建 200 行路径代价高。项目里 shapeView、chartView、draw.ts 在滑块拖动/图表过渡时重绘 Graphics，建议静态底图烘焙、只重绘变化部分。（来源：https://pixijs.com/8.x/guides/concepts/performance-tips , https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md , https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md）
- **ParticleContainer 可上千粒子单 draw call，但有限制且会打断批次**：ParticleContainer 专为轻量粒子设计（API 文档：可高速渲染 1000s particles）。所有粒子共享同一纹理源（适合图集帧）；粒子无子级、不能单独加滤镜/遮罩/交互；不自动计算 bounds，必须设 `boundsArea`，否则 bounds 为 (0,0,0,0)，开剔除时整批被裁掉；默认 `dynamicProperties` 仅 position=true，其余 vertex/rotation/uvs/color 默认 false，每多开一项就多一份逐粒子每帧计算/上传；直接改 `particleChildren` 或静态属性后必须调用 `update()`；ParticleContainer 是非批处理对象，会切断周围 Sprite 的批次，应单独成组。移动端/低端建议粒子数再减 50–75%。对帧演工坊：单次反馈 0–40 粒子、同屏 200 以内用对象池 Sprite 即可，同屏 200–1500 再切 ParticleContainer。（来源：https://pixijs.download/release/docs/scene.ParticleContainer.html , https://github.com/pixijs/pixijs/blob/ecd3797cf9b57766b045f3eea8388db9677744f8/skills/pixijs-scene-particle-container/SKILL.md , https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md , https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md）
- **Ticker 的 deltaMS 在 8.24 源码中受 speed 缩放，真实计时要用 elapsedMS/performance.now()**：v8 回调参数是 Ticker 实例而非 delta；`deltaTime = deltaMS * 0.06`（60fps 时≈1.0）；默认 minFPS=10 对应 `_maxElapsedMS=100ms`，maxFPS=0 不封顶；`speed` 会缩放时间流逝。关键细节：官方 Ticker 指南页写 deltaMS “不受 speed 影响”，但本地 8.24.0 源码 `node_modules/pixi.js/lib/ticker/Ticker.mjs` 中 `elapsedMS *= this.speed` 之后才赋给 `deltaMS`，而 `elapsedMS` 字段是 cap/speed 之前的原始帧间隔。因此动画位移/时长用 deltaMS（项目现有 `Math.min(100, deltaMS)` 合理），但顿帧恢复计时、震动衰减、倒计时、音频同步必须用 `elapsedMS` 或 `performance.now()`，否则 timeScale=0.05 时会被一起拖慢。另：应用渲染监听注册在 `UPDATE_PRIORITY.LOW`（源码值为 -25，指南页误写为 -50；HIGH=25/NORMAL=0/LOW=-25/UTILITY=-50），玩法与反馈回调应使用 HIGH/NORMAL 以在渲染前完成。（来源：https://pixijs.com/8.x/guides/components/ticker , https://pixijs.com/8.x/guides/migrations/v8）
- **Canvas 回退已回归但能力受限；项目当前导出运行时主动裁掉了它**：v8.16.0 起实验性 Canvas 2D 渲染器回归：设备无 WebGL/WebGPU 时自动回退，或 `preference: 'canvas'` 强制；官方称其体积更小、适合老硬件，但只支持核心场景（sprites、graphics、text、basic filters），滤镜、高级混合模式与部分基于着色器的效果不可用。Application 指南：`preference` 默认 'webgl'，未设置时依次尝试 WebGL→WebGPU→Canvas。项目 `vite.runtime.config.ts` 为控制体积把 WebGPURenderer 与 CanvasRenderer 替换成抛错桩，`player.ts` 用 `preference: 'webgl'`，因此无 WebGL 的教室机只能看到错误提示。建议保留提示的同时，利用已有 `src/runtime/pageRaster.ts` 的逐页 PNG 能力做「静态页降级」，或在体积允许时提供 Canvas 低端构建。（来源：https://pixijs.com/blog/8.16.0 , https://pixijs.com/8.x/guides/components/application , https://pixijs.com/8.x/guides/migrations/v8）
- **prefers-reduced-motion 必须由 JS 主动读取并监听，CSS 媒体查询管不到 WebGL/Canvas/rAF**：MDN：`reduce` 值自 2020-01 起广泛可用，Windows 11 对应 设置 > 辅助功能 > 视觉效果 > 动画效果；大物体缩放/平移是前庭运动诱因。WCAG 2.3.3（AAA）要求交互触发且非功能必需的动效可关闭，满足方式三选一：不用多余动画、提供开关、尊重系统 reduce；前庭障碍可致眩晕、恶心、偏头痛。Chrome 指南：不要在 reduce 下全局 `animation-duration: 0.01ms`（可能更突兀且杀死颜色过渡），应逐例嵌套媒体查询；reduce 下动画不运行会导致 `animationend/transitionend` 不触发；关闭后必须保留最终状态（不能停在 opacity:0）。推荐分层：Tier1 移除位移/缩放/旋转/震动/视差/自动循环；Tier2 用 ≤200ms 透明度淡入淡出替代；Tier3 保留淡入淡出、颜色过渡、焦点环、加载指示。项目已有 `prefersReducedMotion()` + change 监听，但 reduce 时页面转场直接硬切（`useTransition = ... && !this.reducedMotion`），可改为 ≤200ms 淡入淡出。（来源：https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion , https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html , https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/guides/ui-behaviors/motion.md , https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html）
- **Xbox 无障碍规范把镜头震动/晃动列为必须可关到 0 的选项；课堂场景应以局部反馈替代全屏震动**：XAG 117 原文要求 “Avoid the use of camera shake, camera bobbing effects, motion blur, mouse blur, and more or provide an option to turn off these behaviors”。示例：Halo Infinite 为径向模糊、屏幕震动、全屏特效、速度线提供 0–100% 独立滑杆并配 FOV 说明；Cyberpunk 2077 提供附加/次级镜头运动选项；ESO 有 head bob 滑杆。Xbox 无障碍功能标签验收会把滑杆最低只能到 10%、关闭后仍有残留效果判为不通过。映射到课堂：答错时不要全屏震屏（投影仪下更易眩晕），改用题目卡片局部 ±4px 抖动 150ms；大震动只用于通关/里程碑，默认强度 ≤60%，提供滑杆且能到 0。（来源：https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117 , https://gameaccessibilityguidelines.com/provide-an-option-to-turn-off-hide-all-non-interactive-elements , https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html）
- **游戏手感三板斧有成熟数值：trauma 平方震动、40–150ms 顿帧、180ms back-ease 缩放回弹**：GDC 2016 Squirrel Eiserloh“Juicing Your Cameras With Math”：trauma∈[0,1] 线性衰减，位移幅度 ∝ trauma²（或 ³），用相干噪声/正弦而非逐帧随机。game-feel 参考：decay≈1.2/s（约 0.83s 归零）；分级 small：trauma 0.10–0.20、无顿帧、0–4 粒子；medium：0.30–0.50、40–60ms、6–12 粒子；large：0.70–1.00、100–150ms、20–40 粒子。顿帧 timeScale≈0.05，单截止时间取最大值（不得相加），上限约 150ms，必须用真实时间恢复，期间输入缓冲。squash & stretch：起手 scale (1.25, 0.8)，180ms 用 back/out 收回到 1，围绕脚底/底部锚点缩放，不改布局中心。震动只作用于相机/世界容器偏移（最后应用），HUD 不参与；每帧随机偏移会“像静电抖动”而非震动。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md , https://www.youtube.com/watch?v=tu-Qe66AvtY , https://bevy.org/examples-webgpu/camera/2d-screen-shake/）
- **时长与缓动应有统一 token：微交互 100–200ms、页面转场 250–350ms、大场景 ≤500ms**：Material Design 3 duration tokens：short1–4 = 50/100/150/200ms；medium1–4 = 250/300/350/400ms；long1–4 = 450/500/550/600ms；extra-long = 700–1000ms（环境动效）。缓动（cubic-bezier）：emphasized/standard (0.2, 0, 0, 1)；emphasized decelerate (0.05, 0.7, 0.1, 1)；emphasized accelerate (0.3, 0, 0.8, 0.15)；standard accelerate (0.3, 0, 1, 1)；standard decelerate (0, 0, 0, 1)。M3 文档强调进入用减速、退出用加速，“Never use the same easing for both”。建议帧演工坊把 48 个预设归一到 100/200/300/450ms 四档 + 2–4s 循环，页面转场默认 300ms emphasized，进入减速、退出加速。（来源：https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt , https://m3.material.io/styles/motion/easing-and-duration/tokens-specs , https://m3.material.io/styles/motion/overview/specs , https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/guides/ui-behaviors/motion.md）
- **低端教室机的硬预算：16.7ms/帧、DPR 封顶 2（低端 1–1.25）、draw call 桌面≤100/移动≤50、不可见即停**：60fps = 16.67ms/帧，120Hz 屏 8.33ms/帧。3x DPR 比 2x 多 2.25 倍像素，3x→2x 少约 55% 填充像素；PixiJS 默认 resolution=1，项目已设「Math.min(2, dpr) + autoDensity」。低端档建议 DPR 1.25–1.5 或 1 并关 antialias；`ticker.maxFPS = 60` 可避免在 120/144Hz 屏上无上限渲染（WebKit 因功耗把 rAF 限在 60Hz，并建议低影响动画 24/30Hz）；标签页隐藏用 visibilitychange、画布离屏用 IntersectionObserver 停循环，恢复时 delta 钳制到约 0.05s。项目已有“静止两帧停 ticker”，可保留。持续 FPS<30 可逐 10% 降 resolution，FPS>55 回升，并加迟滞防抖动。建议三档：A 档 DPR≤2/antialias 开/实时滤镜≤2/粒子≤300/60fps；B 档 DPR 1.25–1.5/烘焙滤镜/粒子≤150/60fps；C 档 DPR 1/无滤镜/粒子≤80/30fps 或静态页。（来源：https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md , https://www.volcengine.com/article/4664084 , https://pixijs.com/8.x/guides/concepts/performance-tips , https://github.com/WebKit/explainers/blob/da0512d204ac4899c5d1dac82f1ed3902fcbaa72/animation-frame-rate/README.md）
- **对象池与零分配是避免“偶发卡一下”的关键；纹理销毁要分散到多帧**：官方 performance.md：频繁生成的对象应复用（切换 visible、重置属性）而非销毁重建；单帧销毁大量纹理会卡顿，建议每帧约 5 个分散销毁；应用重建用 `app.destroy({ releaseGlobalResources: true })`；PixiJS 内置 GC 默认每 30s 检查、闲置 60s 清理，可配 `gcActive/gcMaxUnusedTime/gcFrequency`（如 120000/60000）；`renderer.prepare.upload(stage)` 需 `import 'pixi.js/prepare'`，用于避免首帧上传尖峰。第三方基准（lite-object-pool，方向性数据）显示 5 万粒子用 SoA 约 2.1ms/帧、Map 约 9.8ms/帧，数组 splice 产生数十 MB 分配与 GC 抖动；x-76 issue 实践建议 acquire/release + reset + 固定对象形状 + swap-remove 替代每帧 filter()，用 DevTools Allocation 录 60s 验证池大小收敛。项目已有 BigPool/TexturePool 清理与 TextureStore 缓存，但还没有反馈实体对象池。（来源：https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md , https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md , https://github.com/PeshoVurtoleta/lite-object-pool , https://github.com/moamoamorte/x-76/issues/20）
- **独立 HTML 体积：离线 file:// 没有 gzip，内联运行时按原始体积解析；需建立导出预算与裁剪**：本地实测：`public/runtime/pixi-lowcode-runtime.js` 844,823 B（gzip 241.5KB / brotli 197.4KB）；官方 `pixi.js@8.24.0/dist/pixi.min.js` 919,821 B（gzip 258.5KB）；第三方 2026 实测最小 pixi 游戏（含引擎）171KB gzip。导出 HTML 把运行时直接内联（exportHtml.ts），离线 file:// 不走 HTTP 压缩，解析成本按 845KB raw 计；图片 base64 会膨胀约 33%；单文件实践指出大体积 base64 资源会拖慢解析、中文字体是体积大头，建议系统字体栈、素材去重，必要时 gzip + DecompressionStream。PixiJS v8 可用 `manageImports: false` 手动导入所需扩展裁剪（默认会带入 accessibility/app/events/filters/graphics/mesh/text/text-bitmap/text-html/sprite-* 等）；PR #11833 称简单项目树摇优化最多减约 15%。建议预算：无素材 ≤1.1MB、含素材 ≤4MB、>5MB 警告，导出对话框实时显示估算体积。（来源：https://unpkg.com/pixi.js@8.24.0/dist/pixi.min.js , https://pixijs.com/8.x/guides/migrations/v8 , https://venogame.com/zh-cn/javascript-youxi-yinqing-zenme-xuan-2026/ , https://github.com/andreamancuso/bytedist/blob/ec27d9f0f9fc1132da1eaef8fdec1238ac2b718c/docs/single-file-html.md , https://raw.githubusercontent.com/ohtaman/washi/81c8dcd13fe6a9861f29340c2046cc3b6963c864/skills/washi/references/single-html.md , https://github.com/pixijs/pixijs/pull/11833）
- **WebGL 上下文丢失在教室多标签页/休眠场景常见；恢复要保留学习状态**：上下文丢失可能由 GPU 复位、驱动更新、标签页切换、休眠、页面过载或同时存活过多 WebGL 上下文触发（浏览器上限因设备而异，常见约 8–16）；默认丢失后不会自行恢复。MDN：恢复后的上下文在 `webglcontextrestored` 事件触发前不可用；流程是在 `webglcontextlost` 中 `preventDefault()`、停 rAF/ticker、显示提示，在 `webglcontextrestored` 中重建资源；可用 `WEBGL_lose_context` 扩展的 `loseContext()/restoreContext()` 模拟测试。web-3d-perf 建议无 WebGL/上下文丢失时给静态图而不是空白。项目已监听 lost/restored 并暂停，但需确认恢复后 pageIndex、变量、测验答案、旁白位置不丢，且恢复失败有静态页兜底。（来源：https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context/restoreContext , https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md , https://pixijs.com/blog/8.16.0）
- **连续/循环动效必须提供暂停机制，课堂投影尤其需要**：WCAG 2.2.2（A）：自动开始、持续超过 5 秒且与其他内容并行呈现的移动/闪烁/滚动内容，必须提供可被键盘操作的暂停/停止/隐藏机制；自动更新内容没有 5 秒豁免；`prefers-reduced-motion` 不能替代该控件；多个并列动效建议共用一个总控。Chrome 指南同样要求可见、键盘可达的暂停按钮。闪烁/闪动不超过每秒 3 次（WCAG 2.3.1），避免大面积高亮白闪（可能诱发光敏性癫痫），可用 tint/亮度渐变替代。帧演工坊的循环预设（float/breathe/spinLoop/pulseLoop/sway/float-x 等）与自动翻页应受全局「暂停动画/自动播放」按钮控制（P 或空格）。（来源：https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html , https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/guides/ui-behaviors/motion.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md）

#### 代表案例

- **Halo Infinite — 无障碍设置里的动效强度滑杆**（https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117）：Xbox 无障碍规范 XAG 117 引用的示例：玩家可分别把径向模糊、屏幕震动、全屏特效、速度线等设置为 0–100% 的独立滑杆，另有 FOV（最高 97°）说明。
  - 机制：屏幕震动 0–100% 独立滑杆
  - 机制：全屏特效/速度线强度可调
  - 机制：FOV 与镜头舒适度选项
  - 机制：可完全关闭且设置持久化
  - 备注：证明强反馈与可关闭并不矛盾。课堂场景应把滑杆拆成「震动/粒子/闪烁」三项并持久化；验收上滑杆必须能到 0，关闭后不得残留效果。
- **Cyberpunk 2077 — additive / secondary camera motions**（https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117）：XAG 117 示例：在无障碍菜单提供「附加/次级镜头运动」档位（full 等），供晕动症玩家降低非主控镜头运动。
  - 机制：次级镜头运动强度可调
  - 机制：把镜头舒适度做成显式设置项
  - 备注：映射到 2D 课件：把「世界层/镜头位移」与「题目与 HUD 内容层」分离，只对世界层做可调震动；静止文本与按钮永远不跟着抖。
- **PixiJS v8.16 回归 Canvas 2D 渲染器（自动回退）**（https://pixijs.com/blog/8.16.0）：v8.16.0 重新加入实验性 Canvas 渲染器；设备没有 WebGL/WebGPU 时自动回退，也可用 `preference: 'canvas'` 强制；官方称其体积更小、适合老硬件，但只支持 core 场景（sprites/graphics/text/basic filters），滤镜、高级混合模式及部分 shader 效果不可用。
  - 机制：无 GPU 环境自动回退
  - 机制：基础滤镜仍可用（高级效果需关闭）
  - 机制：更小构建体积适配老设备
  - 备注：对教室老电脑很关键，但降级时要同步关闭依赖复杂滤镜/混合模式的反馈效果。帧演工坊当前构建把 CanvasRenderer 桩成抛错，只能显示提示；可考虑「静态页 PNG 降级」或单独低端包。
- **PixiJS v8.10 文本滤镜烘焙与 generateFilteredTexture**（https://pixijs.com/blog/8.10.0）：v8.10 起可在 TextStyle 创建时传入 filters，把描边/投影/模糊直接烘焙进文字纹理；`renderer.filters.generateFilteredTexture({ texture, filters })` 可离线把滤镜应用到纹理并返回结果。
  - 机制：标题/按钮阴影/发光零运行时滤镜成本
  - 机制：烘焙后的纹理作为 Sprite 直接参与批处理
  - 机制：动态文本可预烘焙多状态纹理（正常/高亮/按下）
  - 备注：当前项目大量实时 BlurFilter（quality 3）用于节点模糊与阴影，属于最值得迁移的部分；注意动态文本不要开 trim（需扫描 alpha，开销高），且缓存尺寸要低于 GPU 4096 上限。
- **Bevy 官方 2D Screen Shake 示例（trauma + 噪声）**（https://bevy.org/examples-webgpu/camera/2d-screen-shake/）：Bevy 引擎官方 WebGPU 示例，演示 trauma∈[0,1] 线性衰减、`pow(trauma, exponent)` 非线性幅度与 Perlin 噪声位移，且只作用于渲染 Transform。
  - 机制：trauma 平方/立方响应曲线
  - 机制：相干噪声位移（非逐帧随机）
  - 机制：只影响相机渲染层，不污染逻辑状态
  - 备注：与 GDC 2016 Squirrel Eiserloh「Juicing Your Cameras With Math」一致，是 2D 震动最易移植的参考实现；帧演工坊可在 world 容器上直接复刻。
- **学科网：公开课 AI 互动课件实践**（https://about.xkw.com/new-detail/1146357）：中文 K12 公开课案例总结：游戏化互动课件用于词汇、计算、概念辨析、闯关巩固；设计公式「目标知识→操作动作→即时反馈→规律显现」；三层反馈——即时层（对错/游戏星级）、诊断层（典型错例实时澄清）、补偿层（共性问题当场重讲、个性问题推同类题）；连续答错三次弹「回看演示」。
  - 机制：即时反馈（对错、星级）
  - 机制：闯关积分与随机对战
  - 机制：诊断层错例实时澄清
  - 机制：补偿层分层重讲/推同类题
  - 机制：连错 3 次触发回看演示
  - 备注：给「游戏化」划定教育边界：动效服务重难点可视化，不追求全屏动；只做点击播放/开场小游戏是「假热闹」。可直接用于设计反馈导演的分层事件与「连错 3 次」阈值，以及 templates 的连续动效脚本。

#### 可执行参数与节奏经验

- **帧预算与帧率封顶**：60fps=16.67ms/帧，120Hz 屏=8.33ms/帧；默认 `app.ticker.maxFPS=60`（低端档 30）；`minFPS` 设 30（默认 10 对应 100ms 上限），低端最大步长 33ms；位移/动画用 `ticker.deltaMS` 并钳制 0–50ms（项目当前钳到 100ms，偏宽）；顿帧恢复、震动衰减、倒计时用 `performance.now()`/`ticker.elapsedMS`。（来源：https://pixijs.com/8.x/guides/components/ticker , https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md , https://www.volcengine.com/article/4664084）
- **渲染分辨率 / DPR 分档**：`resolution: Math.min(devicePixelRatio, 2)` + `autoDensity: true`（项目已做）；A 档 DPR 2、antialias true；B 档 DPR 1.25–1.5、antialias false；C 档 DPR 1、无滤镜。3x→2x 约少 55% 填充像素；降档规则：连续 30 帧 p90 帧时间 >20ms 才降（步长 0.1，下限 0.6–1.0），连续 180 帧 p90 <10ms 才升。（来源：https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md , https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md , https://pixijs.com/8.x/guides/concepts/performance-tips）
- **实时滤镜预算**：同一帧实时滤镜 ≤2 个且挂在父容器；BlurFilter quality 1–3（默认 4），全屏模糊 `repeatEdgePixels=true`、resolution=1；必须设固定 `filterArea`；不用时 `filters=null`；静态标题/按钮/阴影改用 TextStyle filters 烘焙或 `generateFilteredTexture`/`generateTexture`，运行时 0 滤镜；每多一个滤镜至少多 1 个 render pass。（来源：https://pixijs.com/8.x/guides/components/filters , https://pixijs.com/8.x/guides/concepts/performance-tips , https://pixijs.com/blog/8.10.0 , https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md）
- **粒子上限（单次事件 / 同屏）**：单次事件：小 0–4、中 6–12、大 20–40 粒子；同屏活跃上限 A 档 300、B 档 150、C 档 80；活跃 >200 改用 ParticleContainer（共享图集纹理、`dynamicProperties:{position:true}`、必设 `boundsArea`、批量改后 `update()`）；低端/移动粒子数再减 50–75%。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md , https://pixijs.download/release/docs/scene.ParticleContainer.html , https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md）
- **屏幕震动（trauma 模型）**：trauma 0–1；事件增量 small 0.10–0.20 / medium 0.30–0.50 / large 0.70–1.00；衰减 `trauma -= 1.2*dt`（约 0.83s 归零，用真实时间）；偏移 = trauma² × maxOffset，maxOffset 4–8px@1080p（720p 投影 3–6px）；位移用 15–25Hz 的正弦叠加（如 sin(t*1.7)/sin(t*2.3)，t+=dt*30）或 Perlin 噪声，不用逐帧 random；只抖 world 容器，tipLayer/HUD 不抖；结束归零；默认强度 60%，提供 0–100% 滑杆，reduced-motion 强制 0。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md , https://www.youtube.com/watch?v=tu-Qe66AvtY , https://bevy.org/examples-webgpu/camera/2d-screen-shake/ , https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117）
- **命中停顿 hit-stop**：medium 40–60ms、large 100–150ms，硬上限 150ms；timeScale≈0.05；单截止时间 `deadline = max(deadline, performance.now()+ms)`，多次命中不相加；用真实时间计时并在结束后恢复进入前的时间倍率；冻结期间输入缓冲、不重复触发；教育场景优先局部冻结（仅目标对象/小组件），答错不顿帧，全局顿帧只留给通关/里程碑。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md , https://pixijs.com/8.x/guides/components/ticker）
- **缩放回弹 / squash & stretch**：按钮按下 1.0→0.96→1.0（80–100ms）；奖励弹入起手 scale (1.25, 0.8)，180ms 用 back/out 收回到 1；landing squash 0.10–0.25，100–200ms 恢复；围绕底部/脚底锚点缩放（不改布局中心）；悬停放大 1.03–1.05、150ms；连点先 kill 旧 tween 再重设基准；只作用于视觉子节点。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md , https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt）
- **页面转场时长 / 缓动 / 幅度**：微交互 100–200ms；页面转场默认 300ms（250–350ms 区间）；大场景/强调转场 400–500ms；环境循环 2–4s；进入用 emphasized decelerate `(0.05, 0.7, 0.1, 1)` 或 standard decelerate `(0, 0, 0, 1)`，退出用 accelerate `(0.3, 0, 0.8, 0.15)` / `(0.3, 0, 1, 1)`，双向 emphasized `(0.2, 0, 0, 1)`；同一转场进入和退出不要同一曲线；转场缩放幅度控制在 ±2–4% 以内；reduced-motion 改 ≤200ms 透明度淡入淡出。（来源：https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt , https://github.com/aldefy/compose-skill/blob/6e838c050468b8e4c1988f121033775326d38f20/skills/compose-expert/references/material3-motion.md , https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/guides/ui-behaviors/motion.md）
- **可访问性默认值、三档动效与暂停**：默认跟随 `prefers-reduced-motion`；提供「完整 / 适中 / 极简」三档 + 独立「震动 0–100%」「粒子 0–100%」「减弱闪烁」；极简档只保留 ≤200ms 透明度与颜色过渡；自动开始、持续 >5s 且并行呈现的循环动效必须有键盘可达的暂停/停止按钮（P 或空格），reduced-motion 不能替代该按钮；闪烁 ≤3 次/秒；reduce 下不要全局 `animation-duration:0.01ms`；关闭动效后保持最终可见状态。（来源：https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion , https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html , https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html , https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/guides/ui-behaviors/motion.md , https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117）
- **对象池与内存预算**：反馈实体预分配：粒子 128–256、飘字 16–24、高亮环 8–16；热路径零 new/数组字面量，死亡对象 swap-remove 回池；每帧最多销毁 5 张纹理；纹理 GC `gcActive:true, gcMaxUnusedTime:120000, gcFrequency:60000`（默认 30000/60000，按需调）；启动前 `prepare.upload` 预热；用 DevTools Allocation 录 60s 验证池大小收敛、不增长。（来源：https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md , https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md , https://github.com/moamoamorte/x-76/issues/20 , https://github.com/PeshoVurtoleta/lite-object-pool）
- **独立 HTML 体积预算与压缩**：预算：无素材 ≤1.1MB、含素材 ≤4MB、>5MB 强警告（离线 file:// 无 gzip，按 raw 解析；当前运行时 845KB、pixi.min.js 8.24 为 920KB raw/258KB gzip）；导出对话框实时估算并显示构成；素材 base64 膨胀约 33%，单图压到显示尺寸 2× 内（建议 ≤300KB），重复素材去重，中文不内嵌字体（系统字体栈）；用 `manageImports:false` 裁剪未用 PixiJS 扩展；必要时提供「文件夹模式」外链运行时/素材，避免单文件过大。（来源：https://unpkg.com/pixi.js@8.24.0/dist/pixi.min.js , https://pixijs.com/8.x/guides/migrations/v8 , https://github.com/andreamancuso/bytedist/blob/ec27d9f0f9fc1132da1eaef8fdec1238ac2b718c/docs/single-file-html.md , https://raw.githubusercontent.com/ohtaman/washi/81c8dcd13fe6a9861f29340c2046cc3b6963c864/skills/washi/references/single-html.md , https://github.com/pixijs/pixijs/pull/11833）
- **WebGL 上下文丢失 / 无 WebGL 降级**：`webglcontextlost`：`preventDefault()` + 停 ticker + 显示「画面恢复中…」；`webglcontextrestored`：重建当前页并恢复 pageIndex、变量、答案、旁白位置，恢复目标 <1s；提供「重新加载」按钮；用 `WEBGL_lose_context.loseContext()/restoreContext()` 做自动化回归；无 WebGL 时用导出内嵌的每页 960×540 PNG/WebP（pageRaster 生成，≤80KB/页）切静态翻页模式，而不是只显示错误文案；若引入 v8.16 Canvas 回退，需同时禁用滤镜/高级混合模式相关效果。（来源：https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context/restoreContext , https://pixijs.com/blog/8.16.0 , https://pixijs.com/8.x/guides/components/application , https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md）
- **首帧卡顿与文本/图元预热**：启动流程：建 app → `app.stop()` → `await app.renderer.prepare.upload(app.stage)` → `app.start()`；`import 'pixi.js/prepare'` 不在默认导入中，需手动引入；目标首次进入新页面首帧 <100ms；动态文字用 BitmapText 或缓存纹理，`Text.resolution` 在高 DPI 下可设 1 省显存，动态文本不开 `trim`；复杂静态 Graphics（>100–200 顶点）在页面构建时 `generateTexture` 烘焙并还原 localBounds 偏移。（来源：https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md , https://pixijs.com/blog/8.10.0 , https://pixijs.com/8.x/guides/concepts/performance-tips）
- **自适应性能看门狗阈值**：120 帧滚动窗口统计 p90 帧时间：p90 >20ms 连续 30 帧降 1 档；p90 <10ms 连续 180 帧升 1 档；5 档：L0 默认 → L1 实时滤镜关闭+粒子×0.5 → L2 DPR 1.5+粒子×0.25 → L3 DPR 1.25+maxFPS 30+停装饰循环 → L4 静态页；切档用 200ms 过渡并提示 3 秒；老师可在设置中锁定档位；调试面板 F9 显示 FPS/p90/当前档位/粒子上限。（来源：https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md , https://www.volcengine.com/article/4664084 , https://pixijs.com/8.x/guides/components/ticker）

#### 常见设计陷阱

- **把 v8 ticker 回调参数当作 delta 使用**：PixiJS v8 的 ticker 回调参数是 Ticker 实例，v7 的 `(dt) => x += dt` 写法在 v8 得到的是对象，运算产生 NaN。必须 `ticker.add((t) => { const dt = t.deltaMS; })`，并在迁移旧预设/动画代码时逐一排查。
- **混淆 deltaMS 与 elapsedMS，顿帧/震动衰减用错时间源**：8.24.0 源码里 `deltaMS` 经过 minFPS 上限与 speed 缩放，`elapsedMS` 才是原始帧间隔（官方指南页对 deltaMS 与 speed 的描述与源码不一致）。若用 deltaMS 做 hit-stop 恢复计时或震动衰减，timeScale=0.05 时计时器会被拖慢甚至永不触发，相机卡在偏移状态。真实时间逻辑统一用 `performance.now()` 或 `ticker.elapsedMS`。
- **滤镜逐对象挂载、不设 filterArea、全屏 blur 触发 2 的幂纹理膨胀、用完不清理**：每个滤镜额外 1 个及以上 render pass；同一滤镜应共享实例或挂父容器；不设 filterArea 会每帧测边界；BlurFilter 默认 padding 会把 1080p 全屏纹理推到 2048²（约 2 倍像素）；忘记 `filters = null` 会长期占显存。当前 viewUtils/player 的 BlurFilter(quality:3) 属于这一风险区。
- **动画热路径每帧 new 对象，触发 GC 尖峰**：粒子、tween、Vector、数组字面量、`.filter()` 每帧分配会导致 major GC（约 30ms 级别）造成多帧跌落；用对象池、固定对象形状、原地 swap-remove，并用 DevTools Allocation 录 60s 验证。基准显示数组 splice 在 5 万粒子规模下造成数十 MB 分配。
- **每帧 clear() 重绘复杂 Graphics，或只 draw 不清空导致指令无限累积**：Graphics 在几何不变时快，但每帧重建 200 行路径、曲线描边会让顶点暴涨无法合批；只 `drawRect` 不清理会让图形指令不断累积，最终内存暴涨甚至页面崩溃。静态部分烘焙成纹理，动态部分尽量用变换/alpha/tint。
- **屏幕震动用每帧 random、用被缩放时间衰减、抖 HUD 或逻辑对象**：逐帧随机产生“静电抖动”而非有方向的震动（应使用正弦叠加/Perlin 噪声）；用缩放后的 delta 衰减会在顿帧时把相机卡在偏离位置；抖动写进世界坐标/碰撞体/逻辑状态会导致命中与画面不同步；结束后不归零会留下偏移。只抖渲染层世界容器偏移，HUD/文本/按钮不参与。
- **hit-stop 时长为多次命中相加、用被缩放计时器、上限失控、阻塞输入**：间隔 30ms 的两次命中若各自计时会让较长顿帧提前结束；若相加则可能冻结数百毫秒像卡死；用缩放计时器在 timeScale=0.05 时几乎不走；120ms 以上对课堂节奏已是负担；冻结期间未缓冲的输入会丢失。应取最大截止时间、上限约 150ms、真实时间恢复、输入缓冲、已在顿帧期间跳过新顿帧。
- **只在 CSS 里处理 prefers-reduced-motion，或全局把时长设为 0.01ms**：CSS 媒体查询无法控制 PixiJS/Canvas/WebGL/rAF 里的动画；全局 `animation-duration:0.01ms !important` 会杀死颜色/背景等非位移状态过渡并可能让动画更突兀；若取消动画后元素停留在 opacity:0 或依赖 animationend 的清理逻辑，内容会永久消失。必须 JS 侧 matchMedia + change 监听、逐例处理、关闭后保留最终状态。
- **误以为 Canvas 渲染器回退拥有全部功能**：v8.16 Canvas 渲染器是实验性的，只覆盖核心场景与基础滤镜，高级混合模式、复杂滤镜、部分基于着色器的效果不可用且没有自定义 shader。若自动回退到 Canvas 但页面仍依赖 blur/displacement/ColorMatrixFilter，效果会缺失或报错。推出降级前需按能力集关闭相关效果并测试。
- **离线 HTML 体积失控与 file:// 兼容性**：离线 HTML 没有 gzip，845KB 运行时 + 内嵌图片 base64（膨胀约 33%）+ 中文字体很容易到数 MB；file:// 下相对 fetch 与外链模块可能被拦截，不能依赖外链 CDN/相对路径素材；内联脚本还需避免 `</script>` 截断（项目已有 safeInlineScript，需保持）。
- **高刷新率屏不封顶、后台/离屏仍渲染、恢复时 delta 不钳制**：120/144Hz 屏上 ticker 不封顶会以 120/144fps 渲染，帧预算从 16.7ms 降到 8.3ms，低端机发热掉电；切到后台或画布离屏继续 rAF 浪费电量；恢复时若 delta 很大且未钳制，动画会跳帧或穿过碰撞。设置 maxFPS=60、visibilitychange/IntersectionObserver 暂停、恢复时钳制 delta 到约 50ms。
- **把“游戏感”等同于全屏震动、闪烁与堆粒子**：教育场景中强震屏/高频闪烁会让前庭敏感学生不适，也会盖过知识点；学科网案例明确把“动画炫但学生只记住画面”和只做点击播放/开场小游戏列为“假热闹”。应以“目标知识→操作动作→即时反馈→规律显现”为准绳，反馈强度分级、默认克制、可关闭。

#### 对帧演工坊的落地建议

- [high]（播放运行时）新增「反馈导演 FeedbackDirector」（src/runtime/feedback.ts）：统一语义事件 `emit('answer-correct'\|'answer-wrong'\|'drop-snap'\|'link-complete'\|'level-clear'\|'page-enter', payload)`，内部按 small/medium/large 三档同时调度缩放回弹、粒子数、trauma、hit-stop、flash、音效（同一回调内触发，0 帧延迟）。单一 owner 管理 trauma 与 hitStopUntil，用 performance.now()/elapsedMS 计时；21 类互动节点只发语义事件，不各自硬编码特效。
- [high]（播放运行时）相机震动层：在 player 的 world 容器维护 originX/originY，抖动只改 world.x/y（tipLayer/HUD 不抖）；offset = trauma² × maxOffset(4–8px@1080p) × (sin(t*1.7), sin(t*2.3))，t += dt*30，decay 1.2/s；设置面板提供「屏幕震动 0–100%」默认 60%，reduced-motion 强制 0，localStorage 记忆。
- [high]（播放运行时）hit-stop：实现 `hitStop(ms, target?)`，默认只对中/大事件生效（答对 50ms、拖拽吸附 30ms 局部、关卡通过 90–120ms），全局 timeScale 0.05 且 cap 120–150ms；`deadline = max(deadline, now + ms)`，用真实时间恢复，冻结期间输入进队列；答错不启用顿帧。若用 timeScale，需让 animator 的时间来源与恢复逻辑不被缩放。
- [high]（播放运行时）粒子对象池（src/runtime/particleFx.ts）：预生成程序绘制的圆/星/水滴图集纹理，预分配 128–256 个粒子，同屏峰值 A/B/C 档 = 300/150/80；>200 活跃时使用 ParticleContainer（只用 position 动态、设置 boundsArea、eventMode none），否则用 Sprite 池避免批处理打断；提供 `emitBurst(x,y,{count,colors,speed,gravity,life})`，可复用为光合作用气泡、水循环水滴、火场烟雾、中和气泡。
- [high]（播放运行时）PerformanceGovernor 性能看门狗：滚动统计最近 120 帧的 p90/p99 帧时间与 FPS；p90 > 20ms 连续 30 帧降 1 档、p90 < 10ms 连续 180 帧升 1 档；档位 L0 默认 → L1 关实时滤镜+粒子减半 → L2 DPR 1.5+粒子 25% → L3 DPR 1.25+maxFPS 30+停装饰循环 → L4 静态页；切档带 200ms 平滑并提示「已自动降低画质」（3 秒，可关）；F9 调试面板显示 FPS、帧耗时、粒子上限与当前档位。
- [medium]（播放运行时）播放器设置面板 + 低配教室模式：画质（自动/高/中/低）、动效（完整/适中/极简/跟随系统）、屏幕震动滑杆、粒子滑杆、闪烁减弱；「低配教室」一键预设 = DPR 1、antialias false、maxFPS 30、无实时滤镜、粒子 ≤80、无震动；同一面板提供「暂停动画（P/空格）」总控，覆盖循环预设与自动翻页，满足 WCAG 2.2.2。
- [medium]（播放运行时）reduced-motion 分层降级：把当前「reduce 时硬切页面」改为 ≤200ms 透明度淡入淡出；Tier1 移除位移/缩放/旋转/震动/视差/循环装饰，Tier2 替换为淡入淡出，Tier3 保留颜色/描边/焦点环/对勾图标；入场动画直接到最终态（已有 finishEntrancesImmediately），补齐循环预设与标注动画；避免全局 0.01ms。
- [medium]（播放运行时）烘焙滤镜替换实时 Blur：把 src/runtime/viewUtils.ts 的逐对象 BlurFilter(quality:3) 与 src/runtime/player.ts 阴影 BlurFilter(strength:12, quality:3) 改为静态标题/阴影一次性烘焙（TextStyle filters 或 renderer.filters.generateFilteredTexture）；保留下来的动态 blur 降到 quality ≤2、设置固定 filterArea，全屏模糊加 repeatEdgePixels=true，并在节点隐藏/离场时释放 filter 实例。
- [high]（模板）11 套教学课件加「连续动效脚本」：每页 2–3 个 2–4s 周期动效并错峰 0.2–0.4s——光合作用（光粒子→叶片→气孔开合→气泡上升）、水循环（蒸发→凝结→降水）、勾股定理（拖动顶点实时重绘+边长数字弹跳）、凸透镜成像（拖动物体→像距/像高连续变化）、酸碱中和（pH 色渐变+气泡）、火场逃生（烟雾扩散+路线高亮）；每套同时提供 reduce 下的静态替代（关键帧序列/淡入）。
- [medium]（模板）21 类互动节点统一「命中反馈配方」并写进模板 preset：按钮 1.0→0.96→1.0（100ms）+轻音；拖拽吸附 pop(1.25,0.8)→1（180ms）+6–12 粒子+30ms 局部顿帧；连线成功沿曲线流光 300ms+对勾弹入；排序交换 220ms back-ease；填空正确 120ms 绿色描边+对勾；错误卡片 ±4px 3 次 150ms+红色描边（不震屏、不顿帧）；连续答错 3 次弹「回看演示」。
- [medium]（编辑器）编辑器「动效预算与无障碍检查器」：Inspector/时间轴显示当前页实时滤镜数、粒子峰值、循环动效数、同时入场数、最大位移元素数与预估首帧档位；阈值（实时滤镜 >2、粒子 >300、循环动效 >8、同时入场 >12）触发黄色提示并提供「一键降级」；每个动效要求选择 reduce 替代（静态/淡入），未选在导出前提示。
- [medium]（导出）导出体积预算与运行时裁剪：ExportDialog 实时显示运行时（当前 845KB）+ 项目 JSON + 素材 base64 的估算体积与构成；预算 1.1MB/4MB/5MB 三级提示；审计并在 vite.runtime.config.ts 中按需裁剪未用 PixiJS 扩展（text-html/text-bitmap/mesh/advanced-blend-modes 等，可配合 manageImports:false）；素材导出前自动压到显示 2× 以内、重复图片去重、优先 WebP/小尺寸。
- [medium]（导出）导出启动优化与无 WebGL 静态降级：启动时先停 ticker → `await renderer.prepare.upload(stage)` → 再 start；导出选项提供「无 WebGL 时显示静态页（+体积）」：用现有 pageRaster 生成每页 960×540 JPEG/WebP（≤80KB/页）内嵌，WebGL 初始化失败或连续恢复失败时切换为静态翻页模式并保留「开启硬件加速」提示；上下文恢复后恢复 pageIndex、变量与测验答案。
- [medium]（声音）反馈音效同帧与安静模式：把 effectAudioEl 播放绑定到 FeedbackDirector 的同一 emit 回调；音效裁到 80–200ms、单条 ≤20KB；提供安静模式（仅关键反馈音/全静音）与音量滑杆；顿帧只缩放视觉不动音频，首次交互后解锁播放。
- [low]（UX/课堂）课堂演示控制：播放条加「重播本页」「0.5x / 1x 慢速」「暂停动画」；0.5x 可通过 ticker.speed 实现（注意 speed 同时缩放 deltaMS，需确认所有动画和 duration 都走 ticker 时间，真实计时逻辑仍用 performance.now()）。

#### 来源

- [PixiJS 8.x Guide — Performance Tips](https://pixijs.com/8.x/guides/concepts/performance-tips)
- [PixiJS 8.x Guide — Ticker](https://pixijs.com/8.x/guides/components/ticker)
- [PixiJS 8.x Guide — Filters](https://pixijs.com/8.x/guides/components/filters)
- [PixiJS 8.x Guide — Application（渲染器选择与回退）](https://pixijs.com/8.x/guides/components/application)
- [PixiJS v8 Migration Guide（tree-shaking / manageImports）](https://pixijs.com/8.x/guides/migrations/v8)
- [PixiJS Blog — v8.16.0（Canvas 2D 渲染器回归）](https://pixijs.com/blog/8.16.0)
- [PixiJS Blog — v8.10.0（文本滤镜烘焙 / generateFilteredTexture）](https://pixijs.com/blog/8.10.0)
- [PixiJS skills — performance.md（对象池、cacheAsTexture、GC、prepare、批次）](https://raw.githubusercontent.com/pixijs/pixijs/dev/skills/pixijs/references/performance.md)
- [PixiJS API Docs — ParticleContainer（release）](https://pixijs.download/release/docs/scene.ParticleContainer.html)
- [PixiJS — ParticleContainer skill reference（GitHub）](https://github.com/pixijs/pixijs/blob/ecd3797cf9b57766b045f3eea8388db9677744f8/skills/pixijs-scene-particle-container/SKILL.md)
- [pixi.js@8.24.0 dist/pixi.min.js（体积实测）](https://unpkg.com/pixi.js@8.24.0/dist/pixi.min.js)
- [pixijs/pixijs PR #11833 — improves tree-shaking](https://github.com/pixijs/pixijs/pull/11833)
- [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [W3C WAI — Understanding SC 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [W3C WAI — Understanding SC 2.2.2 Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- [Chrome for Developers — Modern Web Guidance: Motion（原始 Markdown）](https://raw.githubusercontent.com/GoogleChrome/modern-web-guidance/main/skills/modern-web-guidance/guides/ui-behaviors/motion.md)
- [Chrome for Developers — Modern Web Guidance: Motion（网页版）](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion)
- [Xbox Accessibility Guideline 117 — Visual distractions and motion settings](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/117)
- [Game Accessibility Guidelines — Provide an option to turn off / hide all non interactive elements](https://gameaccessibilityguidelines.com/provide-an-option-to-turn-off-hide-all-non-interactive-elements)
- [MDN — WEBGL_lose_context: restoreContext()](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_lose_context/restoreContext)
- [gamedev-skills — game-feel SKILL.md（trauma / hit-stop / squash & stretch 数值）](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/refs/heads/main/skills/disciplines/game-feel/SKILL.md)
- [GDC 2016 — Math for Game Programmers: Juicing Your Cameras With Math（Squirrel Eiserloh）](https://www.youtube.com/watch?v=tu-Qe66AvtY)
- [Bevy — 2D Screen Shake example](https://bevy.org/examples-webgpu/camera/2d-screen-shake/)
- [Material Design 3 — Easing and duration tokens](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)
- [Material Design 3 — Motion overview specs](https://m3.material.io/styles/motion/overview/specs)
- [AndroidX MotionTokens.kt（M3 时长与缓动数值源）](https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt)
- [web-3d-perf skill（帧预算、draw call、DPR、降级、可见时暂停）](https://agentlefs.com/context/aykyusuf/crew-chief/skills/web-3d-perf/SKILL.md)
- [gamecodex — PixiJS v8 Performance Optimization Guide](https://app.unpkg.com/gamecodex@2.0.1/files/docs/pixijs-arch/guides/G10_performance_optimization.md)
- [火山引擎 — 如何在 pixi.js 中实现丝滑无卡顿运动](https://www.volcengine.com/article/4664084)
- [venogame — 2026 JavaScript 游戏引擎实测对比（PixiJS 8.24 体积/表现）](https://venogame.com/zh-cn/javascript-youxi-yinqing-zenme-xuan-2026/)
- [学科网 — 我悟了！公开课获奖用 AI 互动课件（游戏化与三层反馈）](https://about.xkw.com/new-detail/1146357)
- [ByteDist — Single-File HTML 文档（base64 膨胀、离线 file:// 限制）](https://github.com/andreamancuso/bytedist/blob/ec27d9f0f9fc1132da1eaef8fdec1238ac2b718c/docs/single-file-html.md)
- [WaSHI — Single-File Offline HTML App Guide](https://raw.githubusercontent.com/ohtaman/washi/81c8dcd13fe6a9861f29340c2046cc3b6963c864/skills/washi/references/single-html.md)
- [Bun docs — Standalone HTML](https://bun.com/docs/bundler/standalone-html.md)
- [WebKit explainer — Controlling Animation Frame Rate（高刷与功耗）](https://github.com/WebKit/explainers/blob/da0512d204ac4899c5d1dac82f1ed3902fcbaa72/animation-frame-rate/README.md)
- [lite-object-pool README（对象池与 GC 基准，方向性）](https://github.com/PeshoVurtoleta/lite-object-pool)
- [x-76 issue #20 — Object pooling for projectiles, particles and 3D meshes](https://github.com/moamoamorte/x-76/issues/20)

### 12. 国内课堂场景与教师使用习惯

**核心结论**：国内常态课堂是「教师站讲台、全班看一块 75–86 寸大屏、学生基本无个人终端」的场景：希沃教学显示设备已进入 52% 以上中小学、覆盖约 300 万间教室与 1000 万教师；但校级统计显示希沃白板使用课次中 67.9% 只是「基础播放」、课堂活动（互动游戏）仅 6.5%，80% 以上应用停留在播放课件——这是「看 PPT 感」的行业根源。教师最强烈的诉求依次是：可控（逐击出现、暂停留帧、跳过、回退、重播）、看清（小学低年级 ≥24 号、中学 ≥20 号，后排可读、高对比、亮环境可读）、离线可用（U 盘拷 HTML、零外链）、备课成本低（希沃课堂活动平均 3 分钟制作）。游戏化与竞赛能显著提升参与（校级数据：互动频次 3.2→7.8 次/节、专注度 68.2%→79.5%；物理对比实验主动发言 16.8 vs 8.2 次/节），但公开个人排名、扣分、家长推送已触发全国舆情与政策红线。对「帧演工坊」的结论：默认从「自动播完的动画」改为「教师控速的关卡节拍 + 每段可停可跳 + 0.2–0.3 秒即时反馈 + 大字号高对比 + 单文件离线」，并把 40 分钟课堂里的高刺激屏幕时间控制在约 12 分钟内。证据说明：校级报告与地方文件属方向性证据（单校自报、样本有限），元分析仅 11 项研究、异质性较高。主要落点：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/animator.ts、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/components/editor/、D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/export-entry.ts。

#### 关键发现

- **硬件高度普及但互动功能使用率极低：67.9% 是「基础播放」，课堂活动仅 6.5%**：希沃教学显示设备已进入全国 52% 以上中小学，覆盖约 300 万间教室、1000 万教师（21 世纪经济报道，2025）。但某校 2024-12—2025-02 的平台数据（89 名专任教师、3217 课次）显示：希沃白板 5 使用率 85.4%，使用课次中「基础播放（仅展示课件）」67.9%、「书写批注」25.0%、「课堂活动（互动游戏）」6.5%、「学科工具」0.6%；80% 以上应用停留在播放课件层面，高级功能使用率不足 10%。另一物理课题组调研也指出：超过 70% 教师只使用书写和播放，蒙层/拖拽/投屏/课堂活动等互动功能使用率低于 20%。结论：设备不是瓶颈，「像 PPT」是常态课的真实使用结构，改造成败在于能否让互动在常态课被低门槛触发。（来源：https://www.21jingji.com/article/20250625/herald/eb6b0e3491c256838a13c4d7dc46ab9b.html , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374）
- **教师第一需求是节奏控制：逐击出现、暂停留帧、跳过、回退，而不是自动连播**：腾讯云课堂实测总结：教师真正要的是「控制信息出现的时机」；用 A 键逐行揭示、R 键复位，淡入 0.2–0.3 秒即可，1 秒会被嫌拖沓；按键要避开空格等浏览器默认键；投屏要求「字号大、对比度高、键盘操作，不需要鼠标点小按钮」，并建议加翻页进度条、数字键 1–9 跳章节。Kahoot 教师社区请求直播中「暂停计时器」，官方回复暂不支持，只能改用 Lecturer 模式由教师手动决定下一题何时出现。Nearpod 把授课拆成 Live Participation（教师控速推进）、Student-Paced（学生自定节奏）、Front of Class（只投影、不要求学生设备）三种模式，并支持课中从 Live 切到 Student-Paced、实时白板与匿名展示答案。结论：帧演工坊应默认「教师逐击推进 + 关键段停靠」，自动连播仅是显式开启的演示模式。（来源：https://cloud.tencent.com.cn/developer/article/2763889 , https://support.kahoot.com/hc/en-us/community/posts/37489709200659-pause-the-timer-hosting-live , https://nearpod.com/pricing , https://mefmobile.org/how-to-use-nearpod-as-a-student-join-lessons-complete-activities-and-fix-problems/）
- **40 分钟课堂与 30% 屏幕时间上限，决定「讲一段、练一段」的节拍**：古蔺县教体局答复函规定：电子产品教学时长原则上不超过教学总时长 30%（40 分钟课约 12 分钟），要求避免过度装饰和复杂动画、避开强对比荧光色、「保证每屏最低停留时间，避免内容切换过快」。杜桥中学物理课题组把一节课分成情境导入 5–8 分钟、探究互动 20–25 分钟、总结应用 8–10 分钟。课件排版经验：按「概念→步骤→示例→练习」四页一轮，连续五页概念页注意力会流失，每部分控制在 5 页以内。校级数据也显示应用平台后课堂互动频次从 3.2 次/节升到 7.8 次/节、教师讲授占比从 78.5% 降到 67.3%。结论：运行时需要「40 分钟节拍器」，把高刺激动画/游戏总时长压在 10–12 分钟内，每 8–10 分钟安排一次互动或复盘。（来源：https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374 , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163）
- **大屏可读性是一组可执行数字：字号、对比度、行距、观看距离**：字号：地方规定小学低年级 ≥24 号、中学 ≥20 号（古蔺）；投影设计建议标题 ≥32 号、正文 ≥20 号（WPS）到正文 ≥28 号（2dogppt）；课堂常用 24–32pt（IQBoard）。观看距离：最远座位距离 ÷6 = 所需最小屏幕高度（看公式/代码用 ÷4）；75″ 屏 24pt 字高约 8.5mm，7m 内可辨、超过 8m 识别准确率降至约 72%；水平偏角 ≤45°；第一排 ≥2.2m、学生距屏 ≥3m 或屏对角线 4 倍。对比度与配色：投影应少用浅灰、避免深蓝+浅蓝中间色、避开荧光色；教室灯光更亮时浅底深字更稳；山东聊城答复函要求文字与背景色差值不低于 7:1。字体与行距：投影避开宋体/楷体/隶书，用微软雅黑/思源黑体；行距 1.3–1.5 倍（总结页 2 倍）；每页要点 ≤3 个、标题区 ≤1/3 页高（101 教育 PPT）。（来源：https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , https://www.wps.cn/article/dT2sb5WH.html , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , https://iqboard.net/best-display-size-for-front-of-classroom-visibility/ , https://ppt.ndhy.com/m/news/04232019/193311625.shtml , http://jyty.liaocheng.gov.cn/channel_l_sjytyjjytabl_zxta_tadf6915/doc_6953719b86d926e8c5359ca9.html）
- **互动游戏的正向证据明确：互动频次、专注度、发言与上台操作大幅提升，但前提是「人人有参与机会」**：某校 120 节常态课对比：互动频次 3.2→7.8 次/节（+143.8%），学生专注度（稳态比）68.2%→79.5%，教师讲授占比 78.5%→67.3%；1246 份学生问卷中 83.7% 认为课堂更有趣、78.2% 认为更易理解；教师 72 份问卷中 76.4% 认为提升效率。杜桥中学物理对比实验：实验班主动发言 16.8 次/节 vs 对照班 8.2 次/节；上台操作白板 4.2 次/节 vs 0 次；课堂活动参与率 100%；学业成绩效应量 d>1.39。希沃课堂活动官方称平均 3 分钟制作一份，覆盖趣味分类、超级分类、选词填空、知识配对、分组竞争。但课题组也承认：受设备限制，多数互动仅少数学生上台，参与机会不均衡。结论：每节课应安排 6–8 次全班可见互动，并保证 1–4 次学生上台/触摸操作，而不是只让 1–2 名「积极分子」点屏。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374 , https://easinote.seewo.com/baike）
- **竞赛与排行榜有红线：公开个人量化、排名、家长推送曾引发全国舆情；竞争对落后学生与初高中生有反效果**：班级优化大师 2016 年上线，覆盖 3000 万学生、380 万教师、约 80 亿条教师点评；2023 年调查报道显示：加减分尺度从 1–2 分到 10–20 分全凭主观，有学生两天被扣近 10 分；排名与评优、入队挂钩；家长需付 39.9 元/年才能看到班级排名；学生称公开扣分「很不好意思，同学会嘲笑」。教育部 2019 年文件要求统一使用的教育 App 不得收费、不得与成绩和评优挂钩，教师不得公开学生成绩和排名。某校数据：班级优化大师使用率 41.6%，主要用途是随机抽选学生 62.7%、行为加减分 28.3%、家校通知 9.0%，学科教师使用率仅 18.3%。国际元分析（Educational Psychology Review, 2025，45 项定性、11 项元分析）：游戏化对数学动机为小到中等正向（g=0.383），负面结果集中在强竞争、社会比较、外部奖励和适配不良的设计；难以获得的徽章与长期靠后的排行榜会降低参与（尤其低水平学生）；竞争元素还会提高原本高动机学生的「无动机」。结论：保留随机抽选、小组计分与个人进步反馈，砍掉个人公开榜、扣分、家长推送与末位展示。（来源：https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , https://link.springer.com/article/10.1007/s10648-025-10108-1 , https://link.springer.com/article/10.1007/s11423-023-10337-7）
- **离线是刚需：教室网络、U 盘与断网会直接让互动课件「罢工」**：某校报告把「网络稳定性不足、学生平板管理难度大、教师操作不熟练」列为主要障碍，其智慧课堂（希沃易课堂）使用率仅 28.1%；课题组对网络不稳定的对策是「建立本地缓存库，提前下载动画与情境视频，确保课堂演示零中断」。希沃快传针对的痛点：U 盘易丢失、易中毒、接口不足、识别异常；微信/钉钉传输可能泄露聊天信息、网速慢，还要提前约 5 分钟到教室登录下载；其方案是发送后大屏自动下载，大屏离线或关机也会在上线后自动下载。结论：帧演工坊的独立 HTML 必须单文件、零外部请求、file:// 直接打开、冷启动 <2 秒，才能适配教师拷 U 盘上课的真实链路。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374 , https://help.seewo.com/pcasst/mT5MitW2u9）
- **教师设备与操作习惯：手机控屏、翻页笔、触摸大屏、键盘快捷键；不要依赖鼠标小按钮**：101 教育 PPT 在授课侧提供放大镜、聚光灯、黑板、画笔、计时器、随机点名、随机组队、表扬动画（气球/点赞/比心）、生字卡等学科工具，并支持手机扫码控屏、手机变无线鼠标、手机投屏；截至 2020-01 累计安装用户 739 万。腾讯云实测要求「投屏可用——字号大、对比度高、键盘操作，不需要鼠标点小按钮」。某校报告：老年教师近半数「不会用、不敢用」，中年教师对复杂互动功能掌握不足；教师课堂上遇到技术问题无法即时解决。结论：操作路径 ≤3 步、按钮 ≥48px、支持键盘/翻页笔与手机遥控、避免 hover 与下拉小图标。（来源：https://8.ndhy.com/m/whiteBook.shtml?homeCode=2287 , https://cloud.tencent.com.cn/developer/article/2763889 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374）
- **K-12 学生手机禁入课堂：默认是「一台大屏 + 教师控台」，多人玩法必须同屏化**：教育部办公厅 2021 年通知：中小学生原则上不得将个人手机带入校园；确有需求须家长同意并书面申请，进校后统一保管、禁止带入课堂；不得用手机布置作业或要求学生用手机完成作业（2021 年《未成年人保护法》第七十条及 2025 年心理健康十条延续同一方向）。某校希沃易课堂使用率仅 28.1%，障碍是学生平板管理难、网络不稳、教师不熟练；四川大学督导数据：签到使用率 89.66%、课堂练习 75.86%，而「课堂提醒、弹幕、课堂抢答、资源同步」使用相对有限；雨课堂/学习通依赖手机与 PPT 插件，临时加题难、大并发卡顿。结论：帧演工坊不要设计「学生扫码加入」的 K-12 玩法，多人互动必须靠教师代点、小组代表上台、举手表决与触摸屏计分完成。（来源：https://www.gov.cn/zhengce/zhengceku/2021-02/01/content_5584120.htm , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , https://ee.scu.edu.cn/info/1116/12314.htm , https://www.icourse163.org/forum/1248079445/topic-1353440687.htm?pageIndex=1&sortType=1）
- **教师备课时间紧、倾向改现成资源：要「3 分钟可用」，不要「10 个参数可调」**：基于 CEPS 的研究（《苏州大学学报（教育科学版）》，2025）：我国中学教师平均周课时 13.83 小时，但周备课与批改作业各超过 11 小时，周总工时 46.58 小时；研究建议备课时长控制在约 10 小时、避免负担过重。某校数据：教师创建云课件 1247 份，其中 69.0% 是修改平台课件库资源、原创仅 31.0%；62.5% 教师认为希沃平台减轻了备课负担。杜桥中学课题组把「备课负担增加：交互课件制作耗时较多」列为待改进问题，提出制作标准化「即用包」与备课模板。希沃课堂活动平均 3 分钟制作一份。结论：编辑器应提供一键游戏化/自动节奏编排与可靠默认值，教师从选模板到导出 ≤3 次点击。（来源：https://mp.weixin.qq.com/s?__biz=Mzg2ODYzOTI1Mw==&mid=2247524055&idx=1&sn=62b1f6e5a4a3c08a25b86866ecea1349 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374 , https://easinote.seewo.com/baike）
- **游戏化要有分寸与复盘：动画/游戏过密会分散注意、课堂失控，活动后必须总结**：国内教师反思：为活跃氛围大量使用游戏后，课堂「唱唱跳跳」，学生走来走去、又叫又跑，课后理解肤浅；建议游戏前讲清规则与评分标准、适时适度。课件设计经验也指出：飞入、旋转切换等动画太多会分散注意力，建议克制。游戏化学习文献的共识是：学习效果主要来自游戏后的 debrief（复盘），游戏本身不保证学习；元分析也指出外部奖励难以长期维持动机。结论：限制每页动画密度与连续自动动画时长，保留留白/停靠页，每个活动后固定 1 句解析，每节课末 1–2 分钟复盘卡（发生了什么/为什么/用到哪）。（来源：https://yun.xgjy.cn/studio/index.php?r=studio/post/view&sid=300073&id=53638 , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , https://link.springer.com/article/10.1007/s10648-025-10108-1）

#### 代表案例

- **希沃白板 5「课堂活动」**（https://easinote.seewo.com/baike）：内置在希沃白板 5 中的游戏化活动模板库：趣味分类、超级分类、选词填空、知识配对、分组竞争等，官方称平均 3 分钟可制作一份，插入课件后在大屏上由学生拖拽/选择完成。
  - 机制：拖拽即时判定：拖错不生效、拖对触发动画
  - 机制：分组竞争与答题对抗
  - 机制：主题场景包装（奇幻森林、古风雅韵、天空之城等）
  - 机制：蒙层「刮刮乐」揭晓答案
  - 机制：与班级优化大师联动加分
  - 机制：活动结束正确率统计报告
  - 备注：某校统计课堂活动仅占希沃白板使用课次 6.5%，基础播放占 67.9%——「有玩法」不等于「会用」。教师经验：单次 5–8 题、游戏前讲清规则与评分标准、活动后必须做知识点总结；无学生终端时只有少数人上台操作，参与机会不均。
- **班级优化大师（希沃）**（https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml）：面向中小学的课堂行为激励与家校沟通工具：教师用触摸屏实时对学生加减分、随机抽选学生，系统生成周/月/学期排行榜并推送家长。
  - 机制：即时加减分，当场可见
  - 机制：周/月/学期排行榜与梯队
  - 机制：随机抽选学生
  - 机制：家校通知与报告
  - 机制：与希沃白板联动
  - 备注：2016 年上线，覆盖 3000 万学生、380 万教师、约 80 亿条点评；2023 年因公开量化、主观扣分、与评优挂钩、39.9 元/年看排名引发全国争议。反向启示：保留「随机抽选 62.7%」这类低风险功能，弃用个人公开榜与家长推送；教育部要求统一使用的 App 不得收费、不得与成绩评优挂钩。
- **雨课堂（学堂在线）**（https://www.icourse163.org/forum/1248079445/topic-1353440687.htm?pageIndex=1&sortType=1）：基于 PPT 插件与微信的轻量课堂互动工具：扫码签到、随堂测验、投票、弹幕/投稿、随机点名、学情统计，主要用于高校大班即时互动。
  - 机制：限时答题与实时统计
  - 机制：投票、弹幕/投稿、词云
  - 机制：随机点名
  - 机制：抢答
  - 机制：学情数据自动汇总
  - 备注：优点是轻、扫码即用；痛点是重度依赖 PPT 插件、题目需课前设计、临时加题难、大并发卡顿、免费版有课件大小/题量限制。教师高频只用签到、课堂练习等基础功能。启示：功能要少而稳，不要把游戏化建立在网络与账号上。
- **超星学习通**（https://ee.scu.edu.cn/info/1116/12314.htm）：覆盖课前—课中—课后的综合 LMS；课堂活动独立于 PPT，可现场出题、抢答、选人、测验、主题讨论。
  - 机制：抢答/选人
  - 机制：随堂测验与实时成绩
  - 机制：投票、主题讨论
  - 机制：任务点与进度
  - 机制：防切屏考试
  - 备注：四川大学督导数据：87.18% 课程样本开展 AI 建设，其中雨课堂 41.18%、学习通 38.24%；签到使用率 89.66%、课堂练习 75.86%，但弹幕、课堂抢答、资源同步等互动使用有限。学习通界面繁杂、入口深、高峰服务器易崩，容易变成「任务堆砌」。启示：教师偏好操作成熟、实施成本低的基础功能。
- **101 教育 PPT**（https://8.ndhy.com/m/whiteBook.shtml?homeCode=2287）：备授课一体化教学工具，常被当作免费 PPT 课件资源库 + 课堂工具插件：放映侧提供放大镜、聚光灯、黑板、画笔、计时器、随机点名/随机组队、表扬动画与学科工具，并支持手机扫码控屏。
  - 机制：放大镜/聚光灯局部聚焦
  - 机制：计时器正计时/倒计时
  - 机制：表扬动画（气球、点赞、比心）
  - 机制：随机点名/随机组队
  - 机制：手机投屏、手机变无线鼠标控屏
  - 机制：学科工具（生字卡、3D 实验等）
  - 备注：截至 2020-01 累计安装用户 739 万；其官方课件设计文章直面「字号小了后排看不见、字号大了配色刺眼」，建议 1.3–1.5 倍行距、每页不超过 3 个要点、用微软雅黑/思源黑体。启示：放大镜、聚光灯、计时器这类教学辅助工具比花哨动画更常被教师使用。
- **希沃快传（离线传输工作流）**（https://help.seewo.com/pcasst/mT5MitW2u9）：从备课电脑向教室大屏传文件的工具：发送后大屏自动下载，即使大屏离线或关机也会在上线后自动下载；每名教师有独立接收夹，首次扫码后免重复登录。
  - 机制：离线补传：大屏上线后自动下载
  - 机制：免重复登录、即点即播
  - 机制：多台一体机同时分发
  - 机制：定时自动清理
  - 备注：它揭示真实开课链路：U 盘易丢失/中毒/接口不足，微信/钉钉需提前约 5 分钟到教室登录下载。帧演工坊的独立 HTML 要能直接放进这条链路：拷进 U 盘、双击打开、无需网络与登录。
- **Nearpod（三种授课模式）**（https://nearpod.com/pricing）：互动课件平台，提供 Live Participation（教师控速）、Student-Paced（学生自定节奏）、Front of Class（只投影、不要求学生设备）三种模式；支持课中从 Live 切为学生自定节奏、实时白板与匿名展示。
  - 机制：教师统一推进/学生端跟随
  - 机制：实时教师仪表盘（回答、表情、举手）
  - 机制：匿名展示学生回答
  - 机制：实时白板/批注
  - 机制：课后报告
  - 机制：合作教学（多教师控速）
  - 备注：三种模式正好对应国内课堂的三种用法：常态课用 Front of Class + 教师推进；公开课/自习用 Student-Paced；不依赖学生手机。启示：把「教师控速 / 学生探索 / 纯投影」做成显式模式开关，而不是默认自动播放。
- **Kahoot!、Blooket、Gimkit（课堂竞答三模式）**（https://blog.scholarsail.com/blog/kahoot-vs-blooket-vs-gimkit）：国际主流课堂竞答游戏：Kahoot 由主持人统一推进每一题（教师控速）；Blooket 与 Gimkit 为学生各自在设备上刷题，并叠加街机/经济层。
  - 机制：倒计时与速度计分
  - 机制：Accuracy 模式取消速度加成
  - 机制：连击、金币/能量、升级与道具
  - 机制：排行榜与团队模式
  - 机制：主持人逐题推进 / Lecturer 模式
  - 机制：逐题报告
  - 备注：教师社区长期请求「暂停计时器」，官方称暂不支持并建议改用 Lecturer 模式；自定节奏模式下约一半时间在玩小游戏而非答题；Gimkit 经济层可能让学生优化金币而非内容。启示：默认教师控速；计时可选、可关闭速度加成；不做复杂经济系统。
- **杜桥中学「情境—探究—应用」希沃白板课堂模式**（http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374）：高中物理课题组把希沃白板功能（蒙层、拖拽配对、手机投屏、课堂活动分组竞争、计时器、虚拟仿真）嵌入三段式课堂：情境导入 5–8 分钟、探究互动 20–25 分钟、总结应用 8–10 分钟。
  - 机制：蒙层激疑
  - 机制：拖拽配对即判
  - 机制：分组竞争游戏
  - 机制：手机投屏定格瞬时现象
  - 机制：课堂活动数据报告精准点评
  - 机制：计时器控环节
  - 备注：对比实验：实验班主动发言 16.8 次/节 vs 对照班 8.2；上台操作白板 4.2 次/节 vs 0；课堂活动参与率 100%；成绩效应量 d>1.39。课题组也承认为：受设备限制多数互动仅少数学生上台、参与机会不均衡；交互课件制作耗时增加备课负担。启示：把三段式时间与「上台/操作机会」做成模板结构。

#### 可执行参数与节奏经验

- **大屏最小字号（按学段与投影取值）**：地方规定底线：小学低年级正文 ≥24 号、中学 ≥20 号；投影设计取更严值：标题 ≥32 号、正文 ≥28 号（部分排版建议正文 ≥20 号即可，但投影场景优先 28 号）。换算到 1920×1080 画布：正文 ≥32px、标题 ≥44–48px；若设计稿为 1280×720，对应正文 ≥21px、标题 ≥30px。运行时按画布宽高比自动换算，低于阈值给出警告并提供「一键放大」。（来源：https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , https://www.wps.cn/article/dT2sb5WH.html , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , https://iqboard.net/best-display-size-for-front-of-classroom-visibility/）
- **对比度与投影配色**：正文/背景对比度目标 ≥7:1（山东聊城答复函），最低不低于 WCAG AA 4.5:1（大号字 3:1）；教室灯光比会议室亮，统一用「浅底深字」更稳；少用浅灰、避免深蓝+浅蓝等中间色、避开强对比荧光色；一页强调色 ≤1 种（必要时 3–4 种须取自专业配色）；颜色不作为唯一对错信号，同时配图标/文字。（来源：http://jyty.liaocheng.gov.cn/channel_l_sjytyjjytabl_zxta_tadf6915/doc_6953719b86d926e8c5359ca9.html , https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , https://www.wps.cn/article/dT2sb5WH.html）
- **行距、每页要点与标题区**：行距 1.3–1.5 倍（内容页 1.5 倍、总结页可 2 倍）；每页要点 ≤3 个，超过就拆页；标题区高度 ≤ 页面 1/3；每页只讲 1 个知识点；步骤页拆 3–5 步、每步一句话。（来源：https://ppt.ndhy.com/m/news/04232019/193311625.shtml , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template）
- **观看距离、屏幕尺寸与教室光环境**：最远座位距离 ÷6 = 所需最小有效屏幕高度（看公式/代码/表格用 ÷4）；第一排座位 ≥2.2m；学生距屏 ≥3m 或屏对角线 4 倍；水平偏角 ≤45°；6–8m 教室配 75″、8–10m 配 86″；朝南教室正午照度可 >500 lux，屏亮 ≥350 nits；设计端按 16:9 出图，避免 <2px 细线与小字。（来源：https://iqboard.net/best-display-size-for-front-of-classroom-visibility/ , https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530）
- **课堂电子屏时间上限**：电子产品教学时长原则上不超过总时长 30%：40 分钟课约 12 分钟；高刺激游戏/动画总时长按此预算分配（如 3 段 × 3–4 分钟）；遵循 20-20-20 用眼规则；不使用时切黑屏/休屏；大段静态讲解页尽量少放自动动效。（来源：https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530）
- **40 分钟课堂节拍**：推荐模板节拍：开场 1–2 分钟；情境导入 5–8 分钟；探究互动 20–25 分钟（拆成 3–5 关，每关 2–4 分钟）；总结应用/复盘 8–10 分钟。页面按「概念→步骤→示例→练习」四页一轮；连续概念页 ≤4–5 页；每 8–10 分钟至少 1 次互动或复盘。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374 , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163）
- **单次活动/游戏时长与题量**：单关 100–180 秒；单轮课堂竞答 10–15 分钟；单轮题目 5–8 题（上限 8 题）；每题限时 15–30 秒；需 ≥25 秒阅读的长题不倒计时或延长到 45–60 秒；活动结束留 1–2 分钟复盘。（来源：https://blog.scholarsail.com/blog/kahoot-vs-blooket-vs-gimkit , https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template）
- **动画与反馈时长**：瞬时反馈（变色/图标/飘字）0.2–0.3 秒，最长 ≤0.4 秒；入场 200–350ms；页面/章节转场 400–600ms；奖励庆祝 0.8–1.5 秒、最长 2 秒且可点击跳过；同屏错峰间隔 60–120ms；叙事微停顿 0.3–0.8 秒、模拟延迟 2–4 秒；1 秒的揭示动画会被课堂实测判为拖沓。（来源：https://cloud.tencent.com.cn/developer/article/2763889 , https://seriousfactory.com/blog/en/wait-block-in-vts-editor-master-the-pace-of-your-trainings/ , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374）
- **自动推进与每屏最低停留**：默认不自动推进，由教师点击/按键进入下一段；若开启自动演示：每屏最低停留 ≥5 秒、每题 ≥15 秒；任何自动段必须支持暂停/跳过/重播；禁止在无倒计时的情况下自动翻到下一题；画面切换必须有可读的「停靠态」。（来源：https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , https://support.kahoot.com/hc/en-us/community/posts/37489709200659-pause-the-timer-hosting-live , https://nearpod.com/pricing）
- **教师快捷键与触控目标**：固定键位：→/↓/PageDown/空格=推进；←/↑/PageUp=回退；Home/End=首尾；F=全屏；B/W=黑/白屏；A=标注；L=激光；P=演讲者；N=备注；1–9=跳章节；S=跳过本段；R=重播本段。交互键避开空格等浏览器默认键；触控目标 ≥48×48px；不依赖 hover；兼容翻页笔 PageUp/PageDown 与手机遥控。（来源：https://cloud.tencent.com.cn/developer/article/2763889 , https://8.ndhy.com/m/whiteBook.shtml?homeCode=2287 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163）
- **每节课互动次数与参与面**：目标 6–8 次/40 分钟「全班可见互动」（对标实验校 3.2→7.8 次/节）；至少 1 次学生上台/触摸操作，争取 2–4 次（物理实验班 4.2 次/节 vs 0）；每次互动覆盖尽量多学生（齐答/举手/小组代表），避免仅 1–2 人操作大屏；活动参与率目标 100%。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374）
- **计分、星级与排名规则**：只加正分/不扣分；竞赛仅小组匿名，只展示前 3 名、不展示末位；不显示学生真实姓名（用组名/学号）；星级阈值示例：正确率 ≥60%→1 星、≥80%→2 星、≥95%→3 星，可重试；结算展示「本次 vs 上次」进步；成绩仅存当前会话、关闭即清、不推送家长；随机点名在本课内不重复、可关闭。（来源：https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://link.springer.com/article/10.1007/s10648-025-10108-1 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163）
- **制作与配置成本**：单一课堂活动制作 ≤3 分钟（希沃基准）；选模板→导出 ≤3 次点击；编辑器默认提供「一键游戏化/节奏编排」，每个机制有合理默认值与单开关；不要求教师逐页设置超过 3 个新参数；模板标注学段、学科、时长、互动次数、是否需学生设备（全部为否）。（来源：https://easinote.seewo.com/baike , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374）
- **离线导出与体积/启动预算**：导出单文件 HTML：外部请求数=0（系统字体栈「微软雅黑/思源黑体/苹方」；音效 WebAudio 合成；图片 base64）；file:// 与 U 盘可直接打开；首屏冷启动 <2 秒；无登录、无扫码、无 CDN；导出页显示「断网可用」、预估体积与降级策略；保留 reduced-motion 与静音偏好。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374 , https://help.seewo.com/pcasst/mT5MitW2u9）
- **课堂声音策略**：默认音量 30–40%，一键静音（M）且记住偏好；单音效 ≤200ms；答对上行双音、答错柔和短音（不刺耳、不惊吓）、连击最多叠 5 层、结算短旋律 ≤2 秒；默认不播循环 BGM；教师 HUD 提供音量滑杆与「仅教师听/全班听」；以中频为主适配老旧教室音箱。（来源：https://8.ndhy.com/m/whiteBook.shtml?homeCode=2287 , https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template）
- **动画密度与降级阈值**：同屏持续粒子 ≤60 个、滤镜层 ≤2；单页自动动画总时长 ≤6–8 秒；连续自动动画段 ≤15 秒，之后必须停靠等待；每页保留至少 1 个可读「留白/停靠」态；prefers-reduced-motion 时全部转场/入场改为 ≤150ms 淡入或直接完成，粒子与屏幕震动关闭；答错不扣生命、不锁死。（来源：https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template , https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530 , https://link.springer.com/article/10.1007/s10648-025-10108-1）

#### 常见设计陷阱

- **把「像游戏」误做成「自动播放的动画片」**：自动连播、长过场、强制走完的结算会夺走教师的节奏控制权，教师被迫等动画或反复点屏幕；一旦无法随时停下讲解，课堂会迅速退回「放视频」体验。对策：默认逐击推进、关键节点停靠、S 跳过 / R 重播；自动连播仅作为显式演示模式。
- **公开个人排行榜、行为扣分与家长推送**：班级优化大师式「个人量化 + 排名 + 家长可见」已引发全国舆情与政策风险，对慢反应、低分学生造成羞辱与焦虑。对策：默认不记名，只做小组、个人进步与匿名统计；不扣分、不展示末位、不推送家长、不落盘。
- **依赖学生手机扫码或 1:1 终端**：教育部明文禁止手机入课堂；某校希沃易课堂因平板管理难度大使用率仅 28.1%；扫码、登录、网络断开都会毁掉一节课。对策：所有多人玩法同屏化——教师代点、小组代表上台、举手表决、触摸屏计分。
- **把投影大屏当桌面显示器设计**：字号 <24 号、浅灰字、细体、复杂底纹、深蓝+浅蓝中间色、低对比度，在投影与亮教室下都会发灰，后排看到的是色块不是字；教室正午照度可 >500 lux。对策：字号地板、7:1 对比、浅底深字、每页 ≤3 要点，并用教室实机投影做验收。
- **动画、音效与特效密度过高**：每页飞入/旋转/闪烁、连续粒子、循环 BGM 会分散注意、盖住题干、让课堂失控吵闹；教师反思「游戏过多→唱唱跳跳、理解肤浅」。对策：设同屏粒子/自动动画上限、留白停靠、默认可静音、无循环 BGM、活动后复盘。
- **竞赛的幼稚感与失败挫败**：部分高年级学生认为分组竞赛形式幼稚；反应慢的学生在速度计分与公开排行下焦虑；答错惩罚音、扣生命、锁死会打击参与。对策：学段/严肃模式、小队匿名、错题不扣分、不限时或 Accuracy 计分、鼓励性反馈、可重试。
- **参数太多、教师配置负担过重**：中学教师周备课已超过 11 小时，交互课件制作比传统方式更耗时；若每个动画/节点新增 5–10 个配置项，教师会放弃或只用默认。对策：一键游戏化/自动编排、每个机制单开关、≤3 个可见参数、模板内置完整默认、3 分钟可上课。
- **离线与环境兼容性翻车**：导出 HTML 若引用 CDN 字体、外链音频或在线接口，教室断网/U 盘拷贝就会白屏；一体机 DPI 缩放会导致画面显示不全或错位；16:9/4:3 与 1080p/4K 缩放不一致。对策：零外部请求、系统字体栈、file:// 实测、DPI/窗口尺寸自适应、体积与冷启动预算。
- **用积分/徽章代替学习反馈（pointification）**：外部奖励短期拉升数量，但新异感消退后动机下降；元分析显示负面结果集中在外部奖励与强竞争；学生可能为金币/连击刷题而非理解。对策：积分只作过程反馈，重点做掌握、解析、进步与自主选择，避免复杂经济系统。
- **游戏结束没有复盘（debrief）**：国内教师经验与游戏学习文献都指出：活动后不总结，学生只记住「好玩」没记住知识；「只玩游戏不落实知识」是常见批评。对策：每个活动后固定 1 句总结/解析；每节课末 1–2 分钟复盘卡（发生了什么/为什么/用到哪）。

#### 对帧演工坊的落地建议

- [high]（播放运行时）默认「教师逐击推进 + 分段停靠点」：在 player.ts 把每页的入场/强调/互动/结语拆成 2–4 个 beat，每个 beat 结束即停，等待点击/空格/→/PageDown；新增 S 跳过本段、R 重播本段、Backspace 回退上一段；教师 HUD 常驻「第 2/4 段 · 按空格继续」；自动连播仅作为显式「演示模式」且随时可暂停。所有过场与结算面板结束必须回到停靠态，不得自动翻页。
- [high]（播放运行时）「大屏可读性守门员」+ 投影工具栏：按舞台尺寸计算最小字号（1920×1080 正文 ≥32px、标题 ≥44–48px；1280×720 正文 ≥21px、标题 ≥30px）与对比度（正文 ≥7:1，最低 4.5:1），低于阈值在编辑器与导出报告中警告并给「一键放大/改浅底深字」；运行时提供放大镜、聚光灯遮罩、计时器 HUD、亮环境高对比主题与「静态降级」开关（复用现有标注/激光/空白屏能力）。
- [high]（播放运行时）统一即时反馈层（quizView / matchingView / sortableView / fillBlankView / 拖拽热区等共用）：0.2–0.3 秒内给出颜色 + 图标 + 短音效 + 文字四联反馈；正确为绿色对勾 + 轻粒子，错误为橙色提示 + 解析且不扣分；连击从连续答对 2 次起显示、封顶 5 层；庆祝 ≤1.5 秒且不遮挡题干与按钮；同屏粒子 ≤60、滤镜 ≤2；prefers-reduced-motion 下降级为色块 + 文字。
- [medium]（播放运行时）「40 分钟课堂节拍器」与三套课堂模式：讲授（逐击、无得分、无倒计时）、闯关（每关 2–3 分钟、星级 + 进度 + 可重试）、测验（每题 15–30 秒、全班作答统计、无个人排行）；顶部显示「环节（导入/探究/巩固/总结）+ 建议时长 + 剩余段数」；每 8–10 分钟自动插入 30 秒「复盘停靠卡」。
- [high]（播放运行时）无设备的全班互动包：抢答倒计时（教师按键开始/停止、大数字居中）、四选一/二选一「举手后教师代点」大按钮、随机点名（本课不重复、可关闭、只显示学号/昵称）、A/B/C 组触摸计分（+1/撤销、不记个人名）。适配 K-12 手机禁入课堂的常态。
- [medium]（播放运行时）安全竞赛与进步反馈：竞赛模式默认小组匿名，只显示前 3 名、不显示末位；错题不扣分可重试；星级阈值公开（正确率 60%/80%/95% → 1/2/3 星）；结算展示「本次 vs 上次」进步值；提供小学/中学/严肃三档学段模式，自动调整文案、角色与特效强度。
- [medium]（播放运行时）给 48 种动画预设加「课堂可用性标签」：时长、是否循环、是否遮挡内容、是否支持 reduced-motion；编辑器默认只露 8–12 个「课堂常用」预设，其余折叠到高级；同屏自动动画总时长 ≤6–8 秒，连续自动段 ≤15 秒后必须停靠。
- [high]（模板）20 套模板统一改造成「开场任务 → 3–5 个关卡 → 阶段过场 → 结算复盘」的 12–20 分钟结构：每关至少 1 个互动节点，每 2 关插入 30 秒思考停靠；为每套模板写入课堂元数据（学段、学科、建议总时长、屏幕时间预算 ≤12 分钟、互动次数、教师操作步数、是否需学生设备=否）；教学类模板保持知识点准确。
- [high]（模板）在关键提问与实验前插入「停一停/想一想」页：30 秒倒计时 + 举手/同桌讨论提示 + 继续按钮；课末固定「复盘卡」：1 句知识点总结、1 道迁移题、1 个生活连接。对应 debrief 研究与教师「活动后必须总结」的经验，防止只玩游戏不落实知识。
- [high]（编辑器）编辑器新增「一键游戏化 / 一键节奏编排」：按页面与节点类型自动添加页转场、错峰入场、互动反馈、章节过场与结算页，生成可整体关闭的课堂模式预设；保证选模板→导出 ≤3 次点击、≤3 分钟；每个新配置默认值必须可直接上课。
- [medium]（编辑器）编辑器新增「课堂适配检查」面板：实时给出最小字号/对比度、每页要点数（≤3）、标题区（≤1/3 页高）、全课互动次数（目标 6–8 次/40 分钟）、高刺激屏幕时间占比（≤30%）、单页自动动画时长（≤8 秒）、动画/粒子密度；不通过项提供「一键修复」（放大字号、加停靠点、拆页、降动画）。
- [high]（导出）独立 HTML 导出做到「零外链 + 秒开 + U 盘可跑」：系统字体栈（微软雅黑/思源黑体/苹方）、WebAudio 合成音效、图片内嵌；外部请求数=0；file:// 双击即开、冷启动 <2 秒；导出前自动跑断网校验，显示「断网可用」、预估体积与降级策略；保留 reduced-motion 与静音记忆。
- [medium]（声音）课堂音效「短、轻、可静音」：默认音量 35%，M 一键静音并记忆；单音效 ≤200ms；答对上行双音、答错柔和短音、连击最多叠 5 层、结算短旋律 ≤2 秒；默认不播循环 BGM；教师 HUD 提供音量滑杆与「仅教师听/全班听」；以中频为主适配教室老旧音箱。
- [high]（UX/课堂）「上课前 30 秒」教师启动页与快捷键提示：封面显示环节目录、建议时长、互动次数与操作键（空格/→ 继续、S 跳过本段、R 重播、B 黑屏、F 全屏、1–9 跳段），3 秒后淡出；所有按钮 ≥48px、无 hover 依赖、支持翻页笔 PageUp/PageDown 与手机遥控；首次使用 3 步引导可跳过。
- [medium]（UX/课堂）课堂数据「当堂、匿名、不落盘」：得分/星级只存内存或 sessionStorage，关闭即清；不采集姓名、不推送家长；教师可选导出匿名统计 CSV（答对率、参与次数、各题正确率）；随机点名与小组分不跨课累计；默认关闭实时排行榜。

#### 来源

- [希沃平台初步应用数据分析报告（渭南市基础教育公共资源服务平台，2026-06-14）](http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=12&obj_id=142163)
- [希沃白板在物理课堂教学中的应用研究（课题结题报告，渭南市基础教育公共资源服务平台）](http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=592374)
- [古蔺县教育和体育局关于对县政协十一届六次会议第11-6-70号提案回复的函](https://gulin.gov.cn/hdjl/jytadf/zxtadf/content_110530)
- [学生一举一动皆量化打分？教育数字化「好经」别念歪了（中国教育在线，2023-06-01）](https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml)
- [教学课件PPT模板选型与排版实战：从模板下载到课堂出稿的关键步骤（WPS）](https://www.wps.cn/article/dT2sb5WH.html)
- [课件制作ppt模板：课件模板和汇报模板，差别在「看不看得完」（2dogppt）](https://www.2dogppt.com/blog/courseware-ppt-template-vs-report-template)
- [Best Display Size for Front-of-Classroom Visibility（IQBoard，引用 AVIXA DISCAS）](https://iqboard.net/best-display-size-for-front-of-classroom-visibility/)
- [老师，PPT课件这样设计会更美！（101教育PPT）](https://ppt.ndhy.com/m/news/04232019/193311625.shtml)
- [101教育PPT 产品功能介绍 / 白皮书（8.101.com）](https://8.ndhy.com/m/whiteBook.shtml?homeCode=2287)
- [希沃白板百度百科（easinote.seewo.com/baike）](https://easinote.seewo.com/baike)
- [希沃白板制作课堂活动的方法（ZOL下载）](https://xiazai.zol.com.cn/jiqiao/120283.html)
- [什么是希沃快传——走到教室，即刻授课（希沃帮助中心）](https://help.seewo.com/pcasst/mT5MitW2u9)
- [教育部办公厅关于加强中小学生手机管理工作的通知（教基厅函〔2021〕3号）](https://www.gov.cn/zhengce/zhengceku/2021-02/01/content_5584120.htm)
- [WorkBuddy 进阶教程：给网页课件加课堂交互（空表、按键揭示、复位）（腾讯云开发者社区）](https://cloud.tencent.com.cn/developer/article/2763889)
- [Kahoot vs Blooket vs Gimkit: Pacing, Caps and Pricing（ScholarSail）](https://blog.scholarsail.com/blog/kahoot-vs-blooket-vs-gimkit)
- [Gamification on Mathematics Engagement and Motivation in Secondary School and Higher Education: A Systematic Review and Meta-Analysis（Educational Psychology Review, 2025）](https://link.springer.com/article/10.1007/s10648-025-10108-1)
- [Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis and systematic review（ETR&D, 2023）](https://link.springer.com/article/10.1007/s11423-023-10337-7)
- [教学平台，软件评测（中国大学MOOC）](https://www.icourse163.org/forum/1248079445/topic-1353440687.htm?pageIndex=1&sortType=1)
- [电气工程学院本科教学督导工作简报2026年第1期（四川大学）](https://ee.scu.edu.cn/info/1116/12314.htm)
- [Guangdong Enterprise Captures Global Market with AI Education Solutions（21世纪经济报道）](https://www.21jingji.com/article/20250625/herald/eb6b0e3491c256838a13c4d7dc46ab9b.html)
- [Nearpod Pricing（Nearpod 官方）](https://nearpod.com/pricing)
- [How to Use Nearpod as a Student: Join and Complete Lessons（MEFMobile）](https://mefmobile.org/how-to-use-nearpod-as-a-student-join-lessons-complete-activities-and-fix-problems/)
- [李佳丽 梁会青｜教师减负提质应几何？——教师负担对学生发展的作用机制研究](https://mp.weixin.qq.com/s?__biz=Mzg2ODYzOTI1Mw==&mid=2247524055&idx=1&sn=62b1f6e5a4a3c08a25b86866ecea1349)
- [小学英语教学危机之反思（李国辉工作室）](https://yun.xgjy.cn/studio/index.php?r=studio/post/view&sid=300073&id=53638)
- [pause the timer hosting live（Kahoot 支持社区）](https://support.kahoot.com/hc/en-us/community/posts/37489709200659-pause-the-timer-hosting-live)
- [对政协十四届四次会议第144333号提案（关于中小学课堂教学合理使用电子产品、保护学生视力的建议）的答复（聊城市教体局）](http://jyty.liaocheng.gov.cn/channel_l_sjytyjjytabl_zxta_tadf6915/doc_6953719b86d926e8c5359ca9.html)
- [Wait Block VTS Editor: optimize the pace of your modules（Serious Factory）](https://seriousfactory.com/blog/en/wait-block-in-vts-editor-master-the-pace-of-your-trainings/)
- [ScreenSizeForPresentations（University of Freiburg ad-wiki）](https://ad-wiki.cs.uni-freiburg.de/research/HowTos/ScreenSizeForPresentations?action=raw&rev=3)

