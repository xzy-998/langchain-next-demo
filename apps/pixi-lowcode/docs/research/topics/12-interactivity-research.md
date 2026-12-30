# 第 12 轮：互动课件交互设计联网调研与「在途四件套」落地（国际平台、制作工具、模拟探究、学习科学、国内生态、分支叙事、前沿微交互、教师工作流）

- 调研时间：2026-12-29
- 调研规模：8 路并行联网调研（多代理工作流，13 个代理，约 204 万 tokens），8 路共登记 300 条来源（去重前），另有本地模板只读审计与 3 份方案评审裁决
- 调研问题：别人是怎么做课件的，交互度怎么才能拉满；本地 33 套模板缺什么；哪些能力能落在离线单文件 PixiJS 运行时里，不新增依赖、不破坏旧项目与 501 道计分题
- 原始结构化结果：
  - `12-interactivity-research.raw.json`（8 路完整字段：angle、summary、patterns、learningDesignRules、pitfalls、actionableIdeas 与全部来源 title/url/note）
  - `12-interactivity-research.judge.raw.json`（本地模板审计 localAudit + 三视角方案评审 finalJudge）

## 一、来源清单（均为实抓或检索核验过的真实链接，全量见 raw.json）

### 1. 互动课堂平台（global-platforms）

- [Nearpod — Formative Assessment Teaching Tools](https://nearpod.com/formative-assessment)（9 种互动活动目录）
- [Nearpod — What's new with Nearpod: Back to school 2025](https://nearpod.com/blog/updates-back-to-school-2025/)（自动判分拖拽、图片作选项）
- [Pear Deck — The Six Interactive Question Types](https://docs.goguardian.com/products/pear-deck/use-interactive-question-types)（List/Grid/Overlaid/Pie/箱线图、匿名投屏）
- [Kahoot! — Ways to play](https://kahoot.com/schools/ways-to-play/)（live/student-paced/team/accuracy）
- [Kahoot! Press — New AI-powered study tools for Back-to-School (2025-09)](https://kahoot.com/press/2025/09/22/new-ai-powered-study-tools-back-to-school/)（Accuracy Mode 无速度加成）
- [Wordwall — Solar system activities](https://discover.wordwall.net/solar-system-activities/)（Switch template 一份内容多玩法）
- [Mentimeter Help — How to create a Quiz Competition](https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition)（时间分 1000→500 或固定 1000）
- [Slido — Live polling features](https://www.slido.com/features-live-polling?lang=en)（词云、Quiz、Rating、Ranking）
- [Wooclap — Question types](https://www.wooclap.com/en/questions/)（20+ 题型、转盘、竞赛/团队模式）
- [ClassPoint — homepage](https://www.classpoint.io/)（拖拽对象、转盘选人、计时器、星星）
- [Formative Help — Add Show Your Work to any question](https://help.formative.com/en/articles/3883067-add-show-your-work-to-any-question-paid-teacher-school-district-license-feature)（任意题挂草稿画布）
- [Wayground（原 Quizizz）— homepage](https://wayground.com/)（一份活动多种运行方式）

### 2. 制作工具与编排范式（authoring-tools）

- [Storyline 360: Working with Triggers](https://www.articulatesupport.com/article/Storyline-360-Working-with-Triggers)（事件→条件 and/or→动作）
- [Storyline 360: Conditional Trigger Enhancements](https://www.articulatesupport.com/article/Storyline-360-Conditional-Trigger-Enhancements)（Add Else 分支）
- [Storyline 360: Working with Hotspots](https://www.articulatesupport.com/article/Storyline-360-Working-with-Hotspots)（隐形按钮、手型光标可关）
- [Rise 360: Lesson and Block Types](https://www.articulatesupport.com/article/Rise-Lesson-and-Block-Types)（Accordion/Tabs/Labeled Graphic/Process/Scenario/Sorting 等积木）
- [Rise 360: How to Use Sorting Activity Blocks](https://www.articulatesupport.com/article/Rise-How-to-Use-Sorting-Activity-Blocks)（≤4 类×80 项、对勾消失、错误抖动退回、首次尝试计数、键盘替代）
- [Rise 360: Control Course Navigation（Continue block）](https://help.rise.com/en/articles/2066420-control-course-navigation)（3 种完成类型）
- [H5P Interactive Video](https://h5p.org/interactive-video)（Go To 跳转、出现时暂停）
- [H5P Drag and Drop 教程](https://h5p.org/tutorial-drag-and-drop-question)（允许区 ≠ 正确答案、Retry、+1/−1 下限 0）
- [H5P Branching Scenario 教程页](https://h5p.org/tutorial-branching-scenario)
- [Cathy Moore: Build your first branching scenario with H5P](https://blog.cathy-moore.com/branching-scenario-h5p/)（3 决策 4 结局约 12 节点、jump-back）
- [Genially: Interactions and Animations](https://genially.com/features/interactions-and-animations/)（隐形热区、click to reveal、渐进披露）

### 3. 模拟与探究式学习（simulations）

- [PhysPort — How can I design an effective in-class student worksheet?](https://www.physport.org/recommendations/Entry.cfm?ID=93339)（≤4 页、约 3 个目标、挑战提示词）
- [PhysPort — How do I increase student interactivity when using PhET?](https://www.physport.org/recommendations/Entry.cfm?ID=93340)（ILD 步骤、预测后验证）
- [arXiv 2509.25769 — Integrating noise into PhET simulations](https://arxiv.org/html/2509.25769)（四屏逐层加控件、数据表拖变量进图）
- [GeoGebra Classroom — Step 4: Monitor Student Progress](https://www.geogebra.org/m/xtrcprek)（暂停、匿名、显示答案、全班条形图）
- [GeoGebra — How to create an Assessment Item](https://www.geogebra.org/m/ckmjstfx)（四布尔、分量 ✓/✘、部分分）
- [University of Galway OER — Using Activity Builder by Desmos](https://openpress.universityofgalway.ie/techtoolsforteaching/chapter/26-using-activity-builder-by-desmos-to-engage-students-during-class/)（Anonymize、Pause/Pacing）
- [Desmos Computation Layer 社区 — CL Newsletter, March 2021](https://cl.desmos.com/t/cl-newsletter-march-2021-our-favorites/5458)（句子开头、aggregate 全班图、coverText 逐页解锁）
- [ExploreLearning Gizmos — Quick Start Guide](https://schooldataleadership.org/solutions/solutions-digital-learning/quick-start-guides/gizmos-quick-start-guide)（Predict→Change→Observe→Explain）
- [Labster — Fuel Student Engagement with Labster Game-Based Learning](https://www.labster.com/blog/game-based)（freedom to fail、答错降分重做）
- [Brilliant — How Brilliant teaches math](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)（doing before explaining、脚手架淡出）
- [CK-12 — Pages Overview（PLIX）](https://info.ck12.org/pages-overview)（Play/Learn/Interact/eXplore）
- [D2L — What H5P makes possible: Interactive learning in action](https://www.d2l.com/en-apac/blog/what-h5p-makes-possible-interactive-learning-in-action/)（错答回退解释 + 第二次机会）

### 4. 学习科学证据（learning-science）

- [Wilson, Shenhav, Straccia & Cohen (2019). The Eighty Five Percent Rule](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/)（最优错误率 15.87%）
- [Kestin et al. (2025). AI tutoring outperforms in-class active learning](https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/)（单校短时后测，仅借用机制不作依据）
- [Cheng et al. (2025/2026) Seductive Details, Cognitive Load, and Learning](https://www.eurekalert.org/news-releases/1127304)（数字环境诱人细节 g≈−0.19）
- [Xu et al. (2025). Active learning's impact on student course performance](https://www.biorxiv.org/content/10.1101/2025.06.01.657285v1.full)（整体 g=0.519，高强度=≥2/3 课堂时间在任务上）
- [Cognitive load and pedagogical tension in multi-platform online learning（PLOS ONE）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0347566)（n=8,616，点击疲劳与刷课）
- [zyBooks / Wiley (2025). Research-Based Evidence for Interactive Engineering Homework](https://www.zybooks.com/research-based-evidence-for-interactive-engineering-homework/)（计入成绩后互动时长约 5 倍）
- [PhET Interactive Simulations — Research](https://phet.colorado.edu/en/research)（最少文字、需要引导）
- [H5P — Content types and applications](https://h5p.org/content-types-and-applications)（50+ 内容类型清单）
- [Rise 360: Choose Lesson and Block Types](https://help.rise.com/en/articles/2059261-choose-lesson-and-block-types)
- [Pear Deck Help: The Five Interactive Question Types](https://help.peardeck.com/migration/en/the-five-interactive-question-types)
- [Learning Design Alliance Wiki: Desmos Classroom Activities](https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md)（2–3 个对比回应、匿名）
- [Learning Design Alliance Wiki: Low-stakes quizzing](https://github.com/Learning-Design-Alliance/learning-wiki/blob/b881033edfa1368e72ab105f84ffef242a5bbcb4/strategies/low-stakes-quizzing.md)（每次 2–10 题分散、反馈必须）
- [Learning Design Alliance Wiki: Questioning techniques](https://github.com/Learning-Design-Alliance/learning-wiki/blob/45601452615bc8aeb40e483eb7601d0b8895642b/strategies/questioning-techniques.md)（等待 3–5 秒）

### 5. 国内互动课件生态（china-ecosystem）

- [人教数字教材操作帮助手册（PC 端，2025-09）](https://czpt.mypep.cn/pdf/%e4%ba%ba%e6%95%99%e6%95%b0%e5%ad%97%e6%95%99%e6%9d%90%e6%93%8d%e4%bd%9c%e5%b8%ae%e5%8a%a9%e6%89%8b%e5%86%8c%ef%bc%88PC%ef%bc%89.pdf)（页面作答 8 类、动态截图遮盖、演示模式）
- [101 教育PPT 解决方案页](https://ppt.ndhy.com/solution/)（抢答 3 秒倒计时、分组教学、生生互评）
- [101 教育PPT 白皮书](https://ppt.ndhy.com/m/n/whiteBook.shtml)（聚光灯/放大镜/计时器/随机点名/随机分组/抢答）
- [雨课堂官网](https://www.yuketang.cn/)（弹幕、投稿、随机点名、课上限时测验）
- [超星学习通《课堂活动——全部活动》](https://mooc1.chaoxing.com/mooc-ans/ztnodedetailcontroller/visitnodedetail?courseId=202992520&knowledgeId=454327651)（14 个互动控件、词云、抢答按名次设分）
- [云班课使用帮助](https://www.mosoteach.cn/mob/help.html)（举手/抢答/随机选人/投票问卷/头脑风暴）
- [希沃白板5课件的制作和使用（2025-02，含课堂活动 10 类模板清单）](https://i.yce21.cn/index.php?cid=49595&id=738460&r=space/school/theme/content/view)
- [鸿合官网：一线教师经验分享：巧用教学工具让你事半功倍](https://hitevision.com/portal/article/index/id/169/cid/1.html)（倒计时、蒙层擦除、分类达人）
- [新华网：希沃超能小希正式发布](https://www.xinhuanet.com/tech/20251222/6aac96e8a72a4f8a896b70c701ac4505/c.html)（AI 备课、智能体对话）
- [中国青年报：课堂上，教师如何与 AI“搭档”](https://zqb.cyol.com/pc/content/202609/08/content_430382.html)（多智能体辩论、前后两次投票、思维演进图）
- [WPS 365：AI 做培训课件主要功能有哪些](https://365.wps.cn/content/cb121ae0219645c78dd2c1fd415c3325.html)（互动测验、文档内直接作答）
- [iqboard：学校互动展示创意](https://iqboard.net/zh-CN/interactive-display-ideas/)（响应循环五要素、可用回合数估算）
- [Gamma 实战手册：核心功能](https://prod-site.jiangren.com.au/blog/gamma-guide-03-core-features)（Toggle 点击展开、Embed 交互嵌入）

### 6. 分支叙事与游戏机制（branching-games）

- [Articulate — Build Interactive Scenarios With The Simple 3C Framework](https://www.articulate.com/es-es/blog/build-interactive-scenarios-with-the-simple-3c-framework/)（Challenge→Choices→Consequences）
- [Serious Factory — Non-Linear E-Learning Scenarios: Design Without Building an Unmanageable Monster](https://seriousfactory.com/blog/en/branching-e-learning-scenarios-how-to-avoid-building-an-unmanageable-monster/)（收敛节点 + 变量、3×3×3=27 警告线）
- [QMUL TELT Magazine — H5P Branching Scenario: Choose Your Own Adventure](https://www.qmul.ac.uk/technology-enhanced-learning-team/telt-magazine/items/h5p-branching-scenario---choose-your-own-adventure.html)（3 决策点×2 选项起步、无死路）
- [ThingLink Blog — A Recipe for Branching Language Learning with Scenarios and AI](https://www.thinglink.com/blog/ideas-sparked-by-thinglink-a-recipe-for-branching-language-learning-with-scenarios-and-ai/)（11 分钟赶车情景、错后回决策点、Exit Ticket）
- [H5P.org Forum — Variables in the branching scenario](https://h5p.org/comment/39146)（无原生变量，动态评分模拟 324 结局）
- [UCI Libraries Research Guide — Twine SugarCube: Conditionals](https://guides.lib.uci.edu/twine/tutorial-conditionals)（<<set>>、<<if>>、四档结局）
- [TCEA TechNotes — Digital Breakouts 101](https://blog.tcea.org/digital-breakouts-101/)（8 种锁、WYSIWYG 线索顺序）
- [Breakout EDU — Breakout EDU: The Ultimate Post-Test Reset](https://resources.breakoutedu.com/blog/post-test-reset-for-your-classroom)（Lock of the Day、Breakout+）
- [Genially — Create an Escape Room](https://genially.com/create/escape-room/)
- [arXiv — Building AI Companions that Prioritise Learning over Performance](https://arxiv.org/html/2605.04816v1)（先尝试→提示→深挖→worked example、掌握度四级）
- [Mission.io — Blooket Games: Every Mode Ranked by What It Teaches](https://mission.io/blog/blooket-game-modes)（Paycheck Test、Luck Tax）
- [Mission.io — Gimkit Games: Every Mode Ranked by What It Teaches](https://mission.io/blog/gimkit-game-modes)（Boss Battle、共享金库）
- [Microsoft Learn — NPC Dialogue Command（Minecraft）](https://learn.microsoft.com/en-us/minecraft/creator/documents/npcdialogue?view=minecraft-bedrock-stable)（书页式对话、内联题与反馈）
- [MINE Docs — NPCs and Boards](https://raw.githubusercontent.com/francescolv/MINE/refs/heads/main/docs/guide/npc.md)（`[ ]/[x]` 内联题、@lesson 进度作用域）
- [ClassMana Docs — Switching from Classcraft](https://classmana.com/doc/classcraft-alternative/switching-from-classcraft)（Boss 战、随机事件）
- [PubMed — Unlocking knowledge: a meta-analysis of educational escape rooms](https://pubmed.ncbi.nlm.nih.gov/39266886/)（前后测 SMD=0.893）

### 7. 前沿微交互与无障碍（frontier-microinteractions）

- [H5P Drag and Drop](https://h5p.org/drag-and-drop)（一对一/一对多/多对多、按正确放置计分）
- [H5P Mark the Words](https://h5p.org/mark-the-words)（圈词 +1/−1、最低 0）
- [Curipod Help Center — Activity types](https://help.curipod.com/en/articles/739587-activity-types-in-curipod)（同伴投票、AI Feedback 可修改重交、Drawing）
- [FLTMAG — Curipod review](https://fltmag.com/curipod/)（计时 ±30 秒、冻结、Focus/Slides）
- [PlayPosit Knowledge Base — Non-mandatory engagements](https://knowledge.playposit.com/article/327-non-mandatory-engagements-within-playposit)（required/pauses、durational 互动）
- [WeVideo / PlayPosit — Self-paced learning](https://www.wevideo.com/interactivity/self-paced-learning)（jump points、retries、stacked interactions）
- [Khan Academy Blog — Making Essay Practice Easier with Writing Coach](https://blog.khanacademy.org/making-essay-practice-easier-and-feedback-better-with-writing-coach/)（一次一条建议、分阶段反馈）
- [WCAG 2.2 Understanding SC 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)（拖拽必须可单指针不拖拽完成）
- [WCAG 2.2 Understanding SC 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)（24×24 CSS px、间距公式）

### 8. 教师工作流与低代码编辑器（teacher-workflow）

- [Wordwall – Making an interactive activity without coding](https://discover.wordwall.net/interactive-activity-without-coding/)（选模板→填表单→自动生成）
- [TeachersFirst – Tech Tool of the Month: Wordwall – Part 2](https://teachersfirst.org/blog/2025/11/tech-tool-of-the-month-wordwall-part-2/)（<5 分钟创建、Switch Template）
- [H5P Content Types and Applications](https://h5p.org/content-types-and-applications)（容器型课件 Course Presentation / Interactive Book）
- [Nearpod Blog – How to create interactive lessons for students with Nearpod](https://nearpod.com/blog/tips-tricks-to-create-your-own-nearpod-lesson/)（导入 PPT 后逐页挂活动）
- [Nearpod Blog – 6 quick ways to use interactive classroom activities](https://nearpod.com/blog/6-quick-ways-to-use-interactive-activities-in-the-classroom/)（Quick Launch）
- [Genially – Templates](https://genially.com/templates/)（Games / Branching / Quizzes / Escape room 模板分类）
- [ClassPoint Blog – 5 Live Classroom Must-Dos For Better Learning](https://www.classpoint.io/blog/live-classroom)（自动收卷、Wheel of Names）
- [Kahoot! 题型指南（CMU 图书馆镜像）](https://docs.tlic.cmu.ac.th/dlps/cmu-kahoot/create/question-types)（测知识/收观点/信息页三分类）
- [Canva Design School – Prep custom lesson activities with Canva AI](https://www.canva.com/en/design-school/resources/prep-custom-lesson-activities-with-canva-ai/)（Introduce→Apply→Check 三段）
- [Curipod Blog – What's New in Curipod (2025)](https://curipod.com/c/blog-posts/whats-new-in-curipod-july-2025)（匿名参与、rubric 反馈）

## 二、8 路核心结论

1. **互动课堂平台（34 来源）**：拉高交互度靠三类机制，而不是再叠连击/徽章——低摩擦多模态作答并把班级答案聚合成可视化（柱状、箱线、100 分饼、象限）；一份内容多种玩法外壳（Wordwall Switch template、Wayground 多种运行方式）；课堂节奏编排（先承诺后揭示 Vote–Pair–Revote、暂停点、Quick Launch、转盘选人）。单机离线边界内可复刻的是「教师主导大屏 + 单机自测」，多设备实时同步与云 AI 不硬做。
2. **制作工具（43 来源）**：高频积木是 12 类学习动作（折叠揭示、标签页、图上探索、流程时序、情景判断、归类、翻卡、知识检查、按钮栈……），每个积木都要有「入口→判定→反馈→出口」四件套；编排层是触发器（事件→条件 and/or→动作 + Else）、Continue 门禁、Click to advance 渐进揭示、分支情景；拖拽字段最少集为「允许落点 ≠ 正确答案、attempts、retry、即时或提交判定、点选/键盘替代（WCAG 2.5.7）」；软上限为分类 ≤4 类×80 项、拖拽 ≤6 目标×6 源、分支 3 决策×4 结局。
3. **模拟探究（28 来源）**：分水岭不是动画多，而是「先猜后验→一次只改一个变量→每步留证据→说出解释」的闭环；每个操作要有两处以上可见变化（数值 + 图形/颜色/动画，首帧 <100ms），否则是假交互；目标挑战给容差与方向提示（“还差 0.37，再大一点”）；开放探索 3–10 分钟不显示分数倒计时；当前运行时缺的是变量变化触发、表达式赋值、图表/进度绑定与目标挑战。
4. **学习科学（37 来源）**：交互度 = 认知产出层级 × 节奏 × 反馈质量 × 难度匹配。Constructive 证据最扎实（自解释 g≈0.46、生成性任务 g≈0.41、概念图 g≈0.78、预问 g≈0.54）；elaborated feedback 0.49 远高于仅对错 0.05；每 3–5 分钟一个轻量检查点，每 8–12 分钟一个建构性任务；每页 1 个主交互 + 最多 1 个次级交互；最优错误率约 15.87%（首答正确率 80–85%）；可选互动没人做（69 人中 25 人未参与），必做且计入完成度才有效。
5. **国内生态（34 来源）**：希沃 10 类课堂活动（趣味/超级分类、知识配对、选词填空、分组竞争、记忆卡片、知识排序、球球拼词等）、蒙层刮擦+聚光灯+放大镜+幕布、大屏无设备时的抽选定格/抢答 3 秒队列、双人同屏 PK、弹幕→词云、拍照匿名互评与「互动导演台」；互动节拍口径为每 5 分钟一个可见动作、全员应答 3–5 次/分钟、第 5/13/21 分钟是插互动的位置；模拟班级数据必须标注「模拟班级」。
6. **分支叙事与游戏机制（37 来源）**：「小树 + 收敛 + 变量」——3–4 个决策点、每点 2–3 个可信选项、3 个结局，用 3C（Challenge→Choices→Consequences）写节点，先后果后反馈，错路 jump-back 回决策点；H5P Branching Scenario 没有变量，硬用结局模拟多变量会爆炸（实测 27 甚至 324 个结局），正好反证本项目的 variables + setVariable + branch 路线；Blooket/Gimkit 的 Paycheck Test（玩法奖励什么，学生就练什么）与 Luck Tax 控运气的原则适用于所有奖励设计。
7. **前沿微交互（45 来源）**：暂停点强制作答 + 1.5–2 秒入点预告、必答/可选/时段三档互动、点击两点式拖拽替代与键盘路径、grab/grabbing 光标与 200ms 吸附/250ms 回弹、按压确认 ≤100ms、入场 200–350ms decelerate 退场 60–75%、音效「低语不高喊」、颜色不是唯一信号；AI 角色从「给答案」转向「先追问、再提示、最后给范例」。
8. **教师工作流（42 来源）**：成熟产品都把「内容」和「玩法/模板」解耦；编辑器范式一致（选模板→填表单→自动生成可玩版本→预览试玩→发布）；高交互页面六块积木（标题目标→动词指令→操作区→即时反馈区→进度/收集条→下一步/重试/提示）；提问后先给 5–12 秒思考窗再开放作答；交互骨架由模板锁定、教师只改内容字段。

## 三、本地模板审计（改前基线）

- 规模：33 套模板 × 30 页 = 990 页；36,225 个节点；12,653 条启用交互（节点 9,951 / 页面 2,702）；520 道判题节点（quizChoice 251 / fillBlank 104 / matching 86 / sortable 79，计分题 501）。
- 控件存量：1,013 hotspot、622 flipCard、122 slider、113 tabs、125 timer、81 codeBlock、137 chart、114 table、186 progress、4,072 button；1,488 个变量（1,477 唯一名）。
- 结构问题：交互按用途分类中按压反馈 25.4%、纯跳转 19%、纯音频 9.4%、纯显隐/动画 14.3%、branch 7.9%、状态改写 15.1%——真正改状态/分支的仅约 23%；406/990 页既无题也无 branch；81 页没有任何可探索控件；74 页内容过薄。
- 手搓玩法没有进入奖励闭环：打地鼠 29 套 33 页、记忆翻牌 21 套 21 页、连点 15 套 16 页、投票 25 套 26 页、快问快答 20 套 22 页、情景决策 15 套 22 页、找错 12 套 14 页，共 169–217 页只写局部变量，不产生分数/连击/XP/星级/错题记录。
- 闲置与缺口：`matching.mode='drag'` 86 个未被使用；`classroom` 字段声明了但运行时未读取；`timeLimitSec` 全库 0/52 使用；747/990 页重复挂 keyDown f→全屏、280 页 keyDown r、221 页 keyDown 1；缺少拖拽分类、词库填空、找一找热区、滑块目标区间这四类直接操作积木。

## 四、评审裁决与本轮实际落地

评审（runtime / templates / engagement 三视角合并）给出 10 项本轮建议与 11 项 deferred，并指出第 0 步是先收口工作区里「在途四件套」——它们类型已声明、视图半成品、不承接就是白做。本轮据此只做第一步「在途操作积木收口 + 模板落地」，其余 9 项留作后续。

### 1. 拖拽分类（`sortable.mode='classify'`）

- 运行时：新增纯 Pixi 拖拽分类视图 `src/runtime/classifyView.ts`，支持拖拽卡片到分类框，也支持「点卡片再点分类框」、键盘 1–4 放置、Esc 取消；支持即时判定与统一判定（`instantCheck`）、错误抖动与次数消耗、揭示/重做/提示、结果写入变量 `'1'/'0'`、accessibleText 读屏说明；`scene.ts` 按 mode 分发，编辑器 `editorStage.ts` 与 `SortableFields.vue` 支持静态预览与字段编辑。
- 数据契约：`SortableNode.categories`（最多 4 组，`accepts` 允许一组多对一、跨组去重、未归属回第 1 类、空标签回退「分类 N」、颜色白名单）在 `types.ts`、`defaults.ts` 与 `validation.ts` normalize 显式拷贝；旧排序题行为不变。
- 模板接入 6 套（保留原 node id、题型与 501 道计分题总数，提示/解析/页面文案/richNotes 同步改写）：
  - `opticsLens` `ext20-sort`：5 种成像情况分为「倒立实像 / 正立虚像 / 不成像」。
  - `fractionIntro` `ext15-sort`：1/2、1/3、1/4、1/6、1/8 分为「大于 / 等于 / 小于 1/4」。
  - `sortingAlgorithms` `p27-sort`：6 条算法特征分为冒泡 / 选择 / 快速排序，变量 `sorting_sort_flow` 全量更名为 `sorting_sort_classify`（节点、状态文本、两处 branch、变量表 5 处）。
  - `chemistryNeutralization` `chem-salt-sort`：HCl、NaOH、NaCl、H₂SO₄、Ca(OH)₂、Na₂CO₃ 分为酸 / 碱 / 盐，页面标题同步改为「盐与复分解反应：酸、碱、盐分一分」。
  - `financialStatements` `fin-is-sort`：营业成本、管理费用、财务费用、营业外收入、营业外支出、所得税费用按利润表三层归类。
  - `componentGallery` `gal-ms-sort`：图表、表格、选择题、翻牌、标签页、步骤条分为内容展示 / 互动练习 / 版式布局。
- `quizHints.ts` 更新 4 处分类题专属三级提示（optics-lens、chem-salt-sort、fraction-intro、gal-ms-sort）。

### 2. 词卡填空（`fillBlank.wordBank / wordBankReuse`）

- 运行时：`fillBlankView.ts` 实现 DOM 词卡按钮点选填空（单次使用 / 可重复使用）、自动跳到下一空位、点击已填空位立即取回词卡（无需先选中空位）、退格清空、答案揭示与读屏说明；`styles.ts` 强化 `.plc-word-chip`（白底深字 1.5px 描边、投影、hover、已用虚线边框）。
- 布局修复：初版把词卡预留在填空行上方导致窄卡片（如光合作用 `photo-agri-blank`）第二空位被裁切、不可见。改为三段自适应布局：优先停靠在按钮行右侧（自动缩字号 13–18px 与内边距）；放不下时在按钮上方预留至多 2 行并校验填空行仍可完整显示；极端窄卡回退为按钮行单行横向滚动；编辑器静态绘制复用同一布局函数。
- 模板接入：`applyTemplateGameFeel` 新增 `buildAutoWordBank`，为满足条件（2–4 空、首答案 1–8 字、非全纯数字）的 fillBlank 自动生成词库，共 52/104 题生效，内容无需逐题手写。
- 编辑器：`FillBlankFields.vue` 提供「词卡填空（可选）/ 词库内容（最多 24）/ 可重复使用」。

### 3. 找一找热区（`hotspot.mode='find'`）

- 运行时：`basicViews.ts`（hotspotView）新增 find 模式，点中目标点显示绿色圈 + 打勾徽章 + 抖动，点到干扰项只给提示；全部找到后写入 `allFoundVariable` 并播放解锁音；`player.ts` 在舞台右上角显示 `.plc-find-chip`「找一找 x / total」→「全部找到」，页切换与 `buildActive` 时清理；`HotspotFields.vue` 支持模式与目标点编辑。
- 模板接入：`applyTemplateGameFeel` 的 `findPages` 自动把指定页热点切换为 find 模式，共 10 个模板文件、11 页、48 个目标点（chemistryNeutralization、componentGallery、evChargingResearch、fireSafety、flowpilot ×2、flowpilotQuickstart、investmentPromotion、javascriptDom、leanManufacturing、pythonBasics）。

### 4. 滑块目标区间（`slider.targetMin/targetMax/targetLabel`）

- 运行时：`sliderView.ts` 在滑轨上绘制目标带，进入区间时轨道给绿色光环并显示「✓ 已命中 xx」，离开即消失；accessibleText 增加目标区间说明；`SliderFields.vue` 提供「目标区间挑战（可选）」开关、下限/上限/区间名称。
- 数据契约：`validation.ts` 要求 low < high 并 clamp 到滑块范围，两项缺一忽略、相等忽略、默认标签「目标区间」，往返幂等。
- 模板接入 7 个滑块：photosynthesis `p28-slider-temp`（10–35 适宜温度）、firstAidCpr `fa-cp-depth`（5–6 目标深度）与 `fa-cp-rate`（100–120 目标频率）、englishAirport `brd-score-slider`（80–100 达标区）、tourGuide `spk-slider`（150–210 舒适语速）、pythagoras `pyth-ext15-slider`（3–6 坡度适中）、componentGallery `gal-sc-slider`（40–75 反应平稳区），阈值均与原有动态文本/分支条件一致。

### 5. 测试与产物

- `tests/validation.test.ts` 新增 1 条综合用例，覆盖 4 类字段的合法值、非法 mode 回退、去空/trim/截断/去重上限、分类空标签默认与跨组去重、target clamp/交换/相等忽略/只给一项忽略/默认标签与幂等性。
- 运行时重建：`public/runtime/pixi-lowcode-runtime.js` 923,324 B、`pixi-lowcode-runtime.css` 60,848 B。
- `demo-export/光合作用示例课件.html` 用最新运行时与模板刷新（体积见验证记录），未改动旧的 `勾股定理示例课件.html`。

## 五、验证记录

- `npx vue-tsc --noEmit`：通过，0 错误（在最终词卡布局与模板文案改动后复跑）。
- `node scripts/build-runtime.mjs`：成功，产物 923,324 B / 60,848 B。
- `tests/templates.test.ts` + `tests/templateContent.test.ts`：27 通过（33 套 × 30 页、501 道计分题、每题 3 条专属提示去重率与解析长度约束全部保持）；`tests/validation.test.ts`：39 通过。
- e2e 全量 38 条全部通过：batch1 `runtime / gameplay / template-gameplay` 13 通过（3.3 分钟）；batch2 `content / export / guide / a11y` 13 通过（1.7 分钟）；batch3 `editor / settings / storage / resilience` 12 通过（1.3 分钟）。
- 真实浏览器探针（Playwright，Chrome）：
  - 渲染：6 套分类页、词卡、找一找、滑块目标页全部无 pageerror / console error，分类布局目视正常。
  - 交互：找一找从 0/5 点到 5/5 后 chip 变为完成态；滑块拖到 8 cm 显示未命中目标深度 5–6 cm，频率仍显示已命中；光学分类用拖拽与键盘 1–4 完成 5 张卡，`__plcGame.snapshot().perNode['ext20-sort']` 为 `completed:true, firstTryCorrect:true, score:100, xp:55, attempts:1, revealed:false`；词卡点选、自动跳空、点击已填位取回、重新填入并提交判题完成（模板反馈文案「全部填对……」）。
  - 窄卡片专项：photosynthesis、englishAirport（2 页）、silk-zq、componentGallery、pythonBasics 共 6 张窄卡片的所有填空输入框可见、词卡宽度正常、无布局报错，目视确认右侧停靠与上方换行两种布局。
  - 编辑器字段：选择对应图层后 FillBlankFields / SliderFields / SortableFields / HotspotFields 均正确渲染新字段组，无 console error。

## 六、评审 10 项与本轮未落地部分

本轮完成第 1 项「在途操作积木收口 + 模板落地」。以下为评审通过但尚未实施的后续（全部字段可选、默认关闭、零新依赖）：

1. 必做闭环：Page.gate Continue 门禁（只锁前进、显示差项清单）、自动暂停检查点、探索完成度 explore.*。
2. 玩法奖励闭环：reportOutcome / outcomeSlots + 探索计数 + 启用已有 timeLimitSec / thinkSec / multi+submit + 结算错题回跳，把手搓玩法纳入 GameSession 分账。
3. 点击推进渐进揭示（Page.revealSequence）与蒙层刮擦 revealMask，并统一键盘优先级。
4. 表达式规则引擎 2.0：变量变化监听、表达式条件、Else、表达式赋值（shared/ruleEngine.ts）。
5. 变量驱动视图：chart / table / progress / 题干 / 选项 / 热区提示的 `{{ 表达式 }}` 绑定 + 调参实验台。
6. 先承诺后揭示：POE 预测锁 + 投票聚合 / Vote–Pair–Revote 两轮对比。
7. 反馈阶梯 2.0：三层过程性反馈、干扰项 feedback、分型提示冷却与回看、结构化自解释。
8. 分支情景 2.0：路径记录、结局收集、重走、branchGraph 体检与 BranchMap。
9. 互动节拍体检 interactionRhythm + 页面原型元数据 + 5 套最弱模板死页/薄页改造 + exitTicket 版式。
10. matching.mode='drag' 修复与 3 套试点。

评审 deferred（下一轮或明确不做）：教师大屏主持层 Host Dock + Quick Launch；计分三态与运行模式；学生画板 Show Your Work；对象状态与同页模态反馈层；参数化 GameShell（打地鼠/翻牌/连点壳）；团队棋盘与 Boss 血条；学习会话续存、错题回炉与自适应难度；33 套模板全量死页/薄页与 POE/投票迁移；段末小结 overlay；触感/无障碍全量底座与模板重复 keyDown 清理；反馈阶梯二期文案铺开。单机离线边界内明确不做：多端实时投票/扫码/班级码/服务器排行榜/云 AI 出题、内嵌互动视频、真压感与区域擦除画板、任何在线请求。

## 七、本轮涉及文件

- 运行时：`src/runtime/classifyView.ts`（新增）、`fillBlankView.ts`、`basicViews.ts`、`sliderView.ts`、`player.ts`、`scene.ts`、`styles.ts`、`types.ts`、`pageRaster.ts`、`pixiPools.ts`
- 共享类型与校验：`src/shared/types.ts`、`defaults.ts`、`validation.ts`
- 编辑器：`src/components/editor/inspector/fields/{FillBlankFields,HotspotFields,SliderFields,SortableFields}.vue`、`src/lib/editorStage.ts`、`src/components/PreviewModal.vue`
- 模板：`src/templates/{helpers,quizHints,opticsLens,fractionIntro,sortingAlgorithms,chemistryNeutralization,financialStatements,componentGallery,photosynthesis,firstAidCpr,englishAirport,tourGuide,pythagoras,evChargingResearch,fireSafety,flowpilot,flowpilotQuickstart,investmentPromotion,javascriptDom,leanManufacturing,pythonBasics,waterCycle}.ts`
- 测试：`tests/validation.test.ts`
- 产物：`public/runtime/pixi-lowcode-runtime.{js,css}`、`demo-export/光合作用示例课件.html`

## 八、评审 10 项与 deferred 后续全量落地（2026-12-30 补记）

原「六、未落地」所列 10 项以及 deferred 中可离线落地的项目已全部实施；明确不做项（多端实时投票 / 扫码 / 班级码 / 服务器排行榜 / 云 AI 出题、内嵌互动视频、真压感与区域擦除画板、任何在线请求）保持不做。全部改动仍为可选字段、默认关闭、零新增依赖、运行时无外部 URL / `url()` 与 `http(s)://`，模板规模保持 33 套 × 30 页 = 990 页、501 道计分题与既有计分题行为不变。

### 1. 运行时与共享层

- **必做闭环**：`Page.gate` 支持 `above / allAbove / explicit / score` 四种继续门禁（`?gate=off` 临时绕过、差项清单 `.plc-gate-hint`、`.plc-gate-locked` 状态与读屏播报）、`Page.checkpoints` 自动暂停检查点（hard 冻结作答 / soft 可继续 / optional 仅提示、预脉冲、重试、`cp_<id>` 结果变量、`reviewPageId` 复习跳转）、`ActivityProgressTracker` 与 `explore.*` 只读变量。
- **玩法奖励闭环**：`reportOutcome` / `outcomeSlots` 经 `GameSession` 独立分账，`playScore` / `playCorrect` 不计入必答与首次正确率分母；`timeLimitSec`、`thinkSec` 思考窗、提示冷却 / 揭示时机、`multi + checkMode:'submit'`、`partialCredit`、`wrongCauseTag` 与选项级 `feedback` 全部接入 `QuestionController` / `quizView`；结算错题回跳与重做。
- **渐进揭示与蒙层刮擦**：`Page.revealSequence` 渐进揭示、`RevealMaskController` 蒙层刮擦，并统一键盘优先级与读屏计数。
- **规则引擎 2.0**：`src/shared/ruleEngine.ts` 支持变量 watch、表达式条件、`elseActions`、`setVariable` 的 `set/add/toggle/eval` 与只读命名空间保护；`src/shared/expressionBindings.ts` 为 chart / table / progress / 题干 / 选项 / 热区提示提供表达式绑定与求值（含循环采样与上限保护）。
- **分支情景 2.0**：`Page.scenario`（decision / ending、`endingId` / `endingTitle` / `endingTier` / `replayToPageId`）、`scenario.*` 只读变量、`resetScenario` 重走与结局收集；`src/shared/branchGraph.ts` 与编辑器 `BranchMap.vue` 提供出边 / 不可达 / 死分支 / 时长偏差体检。
- **互动节拍与版式**：`src/shared/interactionRhythm.ts` 页面原型推断、被动连段 / 原型单一 / 多主交互 / 缺复盘告警；页面版式扩至 19 套（新增 `poe` / `votePair` / `exitTicket`），编辑器提供节拍体检面板与版式选择。
- **课堂主持与学习会话**：`HostDock`（随机抽人、抽取历史、快速跳页、暂停 / 继续、揭晓答案、团队题板入口）；`TeamBoardOverlay` + `challengeBoard.ts`（3×3 / 4×4 连线、队伍轮换、Boss 血条、连胜奖励卡）；`gameRules.ts` 计分三态（速度 / 信心 / 经典）与运行模式策略；`learningSession.ts` 提供 `SessionStore` 学习会话续存、`ReviewScheduler` 错题回炉与 80–85% 自适应建议，播放器显示「继续上次学习」提示条。
- **画板与游戏壳**：新增 `drawBoardView.ts`（学生画板：画笔 / 橡皮 / 撤销 / 清空 / 回放 / 完成写变量与读屏替代）与 `gameShellView.ts`（打地鼠 / 记忆翻牌 / 序列复现三种参数化壳，含 `exportSnapshot`）；`scene.ts` 分发使模板节点类型覆盖 23 类（勾股模板 22 / 23）。`matching.mode='drag'` 修复并用于试点。
- **本轮 e2e 期间修正**：模态节点打开时键盘只交给栈顶模态视图并屏蔽页面级 keyDown、默认翻页与按钮原生回车拦截；隐藏视图不消费键盘；切页时清理全部反馈并防御已销毁视图的弹性缩放（修复两轮投票后快速跳页偶发的 `Cannot read properties of null (reading 'x')`）。

### 2. 模板统一增强层（`src/templates/interactivityLayers.ts`）

`PROJECT_TEMPLATES` 与按需加载 `loadTemplateFactory` 在模板工厂产出后统一调用 `applyInteractivityLayers`，新增弹层节点均隐藏追加并在 `pageEnter` 通过 `show modal` 弹出（Esc / 点击遮罩关闭）。最终统计：

- 继续门禁 5 套试点：fraction-intro `frac-challenge`（explicit）、chemistry-neutralization `chem-page-review`（score，minScore 80）、photosynthesis `photo-lab`（above）、fire-safety `fire-page-challenge`（allAbove）、python-basics `py-arena`（above）；四种模式齐全，且不阻断既有模板遍历流程。
- 自动暂停检查点 5 套试点：fraction-intro（hard）、chemistry-neutralization（hard）、photosynthesis（soft）、fire-safety（soft）、python-basics（hard），均带 `preCueMs`、`retries:1`、`reviewPageId`。
- POE 预测锁 9 个节点 / 9 套模板：7 个隐藏模态预测卡（optics-lens、photosynthesis、chemistry-neutralization、fraction-intro、water-cycle、flowpilot、delivery-sop）加 2 个现有不计分选择题转 predict（sorting-algorithms、live-commerce）；提交锁定并写入节点变量与 `pred`，不计分。
- 理由自解释 4 套：fire-safety、first-aid-cpr、chemistry-neutralization、english-airport，选项带 `feedback` / `misconception`，选中即写 `explain_<id>` 并展示说明。
- 多选自查 3 套：contract-review、python-basics、javascript-dom（`multi:true, checkMode:'submit', scored:false`，各 2 个正确项）；现有计分多选 `ecs29-quiz` 与条件满足节点开启 `partialCredit`。
- 投票聚合 16 个节点：现有不计分投票题升级为 `poll`（预置票数、匿名、提交后揭晓、进页重置；`p27-poll [10,5,4,7]`、`fa-my-quiz [5,12,4]` 特殊票数）；contract-review 两轮投票（`contract-terms` 第一轮模态与 `contract-radar` 第二轮 `p27-poll` 共用 `contract_vote` 前缀与选项 ID，写入 `voteChanged` / `pollRate`）。
- 分支情景 3 套 9 页：contract-review、fire-safety、tour-guide，决策页模态选项 `nextPageId` 直达两个结局页，结局页配置 `scenario` 并由 `branchGraph` 验证无 warn。
- 打地鼠闭环保留 37 页 / 322 只地鼠：全部地鼠页追加 `outcomeSlots`（`scoreWeight:0.5`），每个地鼠点击交互追加 `reportOutcome`（`source:'game'`），纳入玩法分账且不污染必答统计。
- 选项级反馈 33 套模板：每套首道满足条件的计分选择题为干扰项补充 `option.feedback` 与 `wrongCauseTag`。
- 限时 / 思考窗 26 套模板：快问 / 限时 / 挑战页首道计分题设置 `thinkSec=5`、`timeLimitSec=45`（含 60 / 一分钟页面为 60）、`hintKinds=['orient','step','example']`、`hintCooldownMs=2000`。
- 画板 / 游戏壳节点：pythagoras `pyth-ext21-drawboard`、`pyth-ext29-gameshell`（记忆翻牌，符号 `3/4/5/6/8/10`），fraction-intro `fraction-intro-fold-drawboard`，english-airport `english-airport-memory-shell`。
- 页面原型补全：18 套模板显式声明页面原型，补齐 review / challenge / hook / branch 等原型；全部 33 套模板通过互动节拍基线（原型 ≥5、连续被动 ≤2、动手页 ≥12、非判题原型 ≥2、含复盘、无重复 keyDown 按键）。

### 3. 模板与共享层接入文件（本次补充）

- 模板：`src/templates/interactivityLayers.ts`（新增）、`src/templates/index.ts`、`src/templates/loaders.ts`；其余数据与文案改动分布在 33 套模板工厂及 `quizHints.ts` / `whackSkin.ts`。
- 运行时：`src/runtime/{player,scene,gameState,quizView,questionUi,styles,juiceFx,hostDock,teamBoard,drawBoardView,gameShellView,revealMask,classifyView,...}.ts`；共享层新增 `gate.ts`、`checkpoint.ts`、`ruleEngine.ts`、`expressionBindings.ts`、`branchGraph.ts`、`interactionRhythm.ts`、`learningSession.ts`、`challengeBoard.ts` 等。
- 编辑器：`ChoreographyFields.vue`、`BranchMap.vue`、`RevealMaskFields.vue`、`DrawBoardFields.vue`、`GameShellFields.vue`、`PagePropsEditor.vue`、`ActionListEditor.vue`、`InteractionEditor.vue`、`QuizBehaviorFields.vue`、`QuizFields.vue`、`TypeSpecificFields.vue`、`LeftPanel.vue`、`PageLayoutPicker.vue` 等。
- 测试：新增 `gate` / `checkpoint` / `ruleEngine` / `expressionBindings` / `branchGraph` / `learningSession` / `challengeBoard` / `hostDock` / `interactionRhythm` / `outcomeProtocol` / `playOutcome` / `playSkin` / `realisticSkins` / `whackSkin` / `templateSfx` / `templateContent` 等单元用例与 `e2e/interactivity.spec.ts`。

## 九、最终验证记录（2026-12-30 收尾）

- `npx vue-tsc --noEmit`：通过，0 错误（最终运行时键盘 / 反馈修复后复跑）。
- `npm test`：512 通过 / 0 失败（含 `tests/templates.test.ts` 23 类节点与 33 套模板行为断言、`tests/templateContent.test.ts` 501 道计分题、`tests/interactionRhythm.test.ts` 33 套模板节拍基线与增强层接入、`tests/templateAssets.test.ts` 19 套版式）。
- `npx vite build`：通过（exit 0，仅有 chunk 超过 500 kB 的提示）。
- `node scripts/build-runtime.mjs`：成功；`public/runtime/pixi-lowcode-runtime.js` 1,068,501 B、`pixi-lowcode-runtime.css` 74,759 B。
- `demo-export/光合作用示例课件.html` 已用最终运行时与含增强层模板刷新：2,379,371 B（低于 4 MB 告警线），内嵌项目包含 `photo-lab` 门禁与 POE 预测锁等增强节点，未改动旧的 `勾股定理示例课件.html`。
- 新增 `e2e/interactivity.spec.ts`：11 条用例，覆盖继续门禁与 `?gate=off`、hard / soft 检查点、POE 预测锁锁定、理由自解释与多选自查、两轮投票改票对比、分支情景双结局、画板与游戏壳、打地鼠玩法上报、主持台与团队题板、学习会话续存提示条。整跑结果 10 通过 + 1 条 worker 崩溃（`code=3221226505`，POE 用例 0 ms 未启动，属本机 Playwright worker 偶发崩溃）；单独复跑 `-g "POE 预测锁"` 通过（9.1 秒），此前整跑亦曾 11/11 全通过（1.3 分钟）。
- 既有 e2e 回归（分批复跑）：
  - `content.spec.ts`：单独 5/5 通过（37.9 秒，含 19 种内置版式断言）；与 gameplay/runtime 合并批次时曾遇一次 WebGL 上下文丢失（`.plc-context-overlay`）拦截点击，单跑通过。
  - `template-gameplay.spec.ts + a11y.spec.ts`：6/6 通过（3.3 分钟，含 33 套模板挂载遍历与光合作用流程）。
  - `export.spec.ts + guide.spec.ts + editor.spec.ts`：9/9 通过（2.1 分钟）。
  - `settings.spec.ts + storage.spec.ts + resilience.spec.ts`：7/7 通过（53.9 秒）。
  - `gameplay.spec.ts + runtime.spec.ts`：在合并批次中 gameplay 6 条与 runtime 5 条全部通过。
- 预览验证（预览工具，开发服务器 33090）：首页 33 套模板卡片正常；光合作用试看渲染正常、目录跳至 `photo-pigment` 弹出 POE 预测模态（选项 A/B/C、未选时禁用提交、Esc 关闭）；主持台面板（抽人 / 快速跳页 / 暂停 / 揭晓 / 团队题板）与 3×3 团队题板浮层显示正常；Python 入门试看目录跳至 `py-cond` 后 hard 检查点浮层正常弹出「暂停作答」并冻结页面时钟；以上过程控制台无 error。此前一次预览中检查点时钟停在 1700 ms，复核为预览页短暂不可见时的帧循环节流，页面可见后正常推进至 3000 ms 触发。
- 所有改动均未提交、未推送。
