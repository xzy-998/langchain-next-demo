# 第 11 轮：优秀案例拆解（Duolingo、Khan/PhET/Desmos、Genially/Prezi/Nearpod、Blooket/Gimkit/Wordwall/希沃等课堂游戏平台、游戏 UI 动效案例、跨案例「去 PPT 感」套路提炼）

- 调研时间：2026-12-26 08:49（调研阶段第 11 轮）
- 调研规模：6 个方向并行联网调研、164 个去重来源、50 个代表案例、85 条落地建议（高优先级 39 条）
- 调研问题：Duolingo 课程体验与反馈栈拆解、Khan Academy/PhET/Desmos/GeoGebra 互动教学、Genially/Prezi/Nearpod/Canva 去 PPT 感套路、Blooket/Gimkit/Wordwall/希沃/101 教育 PPT/万彩动画大师、游戏 UI 动效与动画产品案例、跨案例提炼可复用设计模式与优先级
- 原始结构化结果：`11-case-studies.raw.json`（各方向完整字段与全部来源链接）

## 一、来源清单

- [Pecinová & Křížová (2025), Simplifying didactic game design with online tools, J. Phys.: Conf. Ser. 3155 012019](https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019)
- [同文开放获取 PDF（正文已抓取解析：Blooket 3 秒纠错、宝箱、循环、Gimkit 测试反馈）](https://beta.iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019/pdf)
- [Gautier & Alagic (2025), The Effectiveness of Game-Based Flipped Learning on Academic Achievement and Engagement, The Advocate 30(2)](https://files.eric.ed.gov/fulltext/EJ1493233.pdf)
- [Salayová (2024), Komplexný prehľad a porovnanie interaktívnych kvízových platforiem, CASALC Review（摘要）](https://journals.muni.cz/casalc-review/article/view/38863)
- [Blooketiq — Blooket Game Modes: Full List & Count (2026)](https://blooketiq.com/blooket-game-modes/)
- [blooketapp — How to Host a Blooket Game: Teacher's Step-by-Step Guide](https://blooketapp.com/how-to-host-a-blooket-game/)
- [Mission.io — Blooket Games: Every Mode Ranked by What It Teaches](https://mission.io/blog/blooket-game-modes)
- [Blooket Help Center — Blooket Game Mode Previews（抓取 403，仅用检索摘要）](https://help.blooket.com/hc/en-us/articles/31616660563479-Blooket-Game-Mode-Previews)
- [Tech & Learning — What is Gimkit And How Can I Use It To Teach?](https://www.techlearning.com/how-to/what-is-gimkit-and-how-can-it-be-used-for-teaching-tips-and-tricks)
- [Gimkit Creative Forum — 教育/趣味模式与能量系统实现（起始 1000、每 0.25s 扣 10、+250、−100）](https://forum.creative.gimkit.com/t/how-to-make-an-educational-and-fun-mode-how-to-make-an-energy-system-difficulty-1-10/168771)
- [wikiHow — All Gimkit Game Modes & How to Play Them（抓取失败，仅用检索摘要）](https://www.wikihow.com/Gimkit-Game-Modes)
- [Gimkit Wiki — Tycoon（抓取 403，仅用检索摘要）](https://gimkit.wiki/wiki/Tycoon)
- [Sîrghi 论文 PDF（附录 10.3 逐条对照 Wordwall 18 个模板官方说明）](https://anacec.md/files/Sirghi-teza.pdf)
- [Wordwall Help Center — Templates（抓取 403，仅用检索摘要）](https://content.wordwall.net/hc/en-gb/sections/360005042778-Templates)
- [reemo — Baamboozle: No-Device Classroom Games & Plus Cap](https://reemo.site/sites/baamboozle)
- [Ready to Tell (XJTLU) — Baamboozle: Gamifying Grammar and Vocabulary Review](https://readytotell-xjtlu.com/project/2025-collection/baamboozle-gamifying-grammar-and-vocabulary-review/)
- [Baamboozle 官网（抓取失败：TLS 连接断开）](https://www.baamboozle.com/)
- [希沃白板（EasiNote）帮助中心入口（说明手册 PDF 由此下载）](https://help.seewo.com/easinote)
- [希沃白板5 使用说明书 2024 PDF（课堂活动 10 类、趣味分类经典/竞争模式、动画与音效、蒙层、计时器）](https://cstore-public.seewo.com/faq-service/uwiwvnxjhimpjhjxhnvvjlwhquphihhh?Expires=2113605452&OSSAccessKeyId=LTAI5tDfDk7waUMpMY5x13JB&Signature=G8rp31owbn6FUI%2BP7Ld9ZuAwTPg%3D&response-content-disposition=attachment%3Bfilename%3D%22%E8%AF%B4%E6%98%8E%E4%B9%A6-%E5%B8%8C%E6%B2%83%E7%99%BD%E6%9D%BF%5B%E7%AE%80%E7%A7%B0%EF%BC%9AEasiNote%5D2024.pdf%22%3Bfilename%2A%3Dutf-8%27%27%25E8%25AF%25B4%25E6%2598%258E%25E4%25B9%25A6-%25E5%25B8%258C%25E6%25B2%2583%25E7%2599%25BD%25E6%259D%25BF%255B%25E7%25AE%2580%25E7%25A7%25B0%25EF%25BC%259AEasiNote%255D2024.pdf)
- [希沃白板5课件的制作和使用（远安县旧县中心小学，列出课堂活动模板与示例）](https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595)
- [ZOL 教程 — 希沃白板制作课堂活动的方法](https://xiazai.zol.com.cn/jiqiao/120283.html)
- [101 教育PPT 白皮书（互动习题、课堂工具、表扬动画、学科工具、739 万装机）](https://ppt.ndhy.com/m/n/whiteBook.shtml)
- [101 教育PPT 官方教学案例：利用 101 教育PPT 打造高效英语课堂](https://ppt.ndhy.com/news/teacher/12242020/175537.shtml)
- [360 宝库 — 101 教育PPT 极速版怎么制作互动课件](https://baoku.360.cn/News/200000775502.html)
- [360 宝库 — 101 教育PPT 极速版 古诗词互动课件](https://baoku.360.cn/News/200000775503.html)
- [万彩动画大师官网（无限画布与创意镜头、时间轴、2000+ 模板、30000+ 素材、2000+ 动画效果）](https://www.animiz.cn/)
- [《中小学数字化教学》2021 年第 4 期第 95 页（万彩/优芽/Focusky 等动画微课工具对比）](https://zxxszhjx.pep.com.cn/ebook/20210400/files/basic-html/page95.html)
- [Focusky 博客 — 免费微课制作软件推荐（优芽互动电影的游戏试题）](http://www.focusky.com.cn/blog/2264.html)
- [优芽（yoya.com）官网](https://www.yoya.com/)
- [希沃官网（EN5 课件上线 17 亿+、希沃白板产品入口）](https://www.seewo.com/)
- [Duolingo Blog — You're on fire! Or, how we brought the streak milestone to life（连胜里程碑设计，一手）](https://blog.duolingo.com/streak-milestone-design-animation/)
- [Duolingo Blog — Building character: designing Duolingo's cast of characters（角色系统，一手）](https://blog.duolingo.com/building-character/)
- [Duolingo Blog — Lip syncing lessons: the next step in bringing our characters to life（Rive/口型/40+ 语言，一手）](https://blog.duolingo.com/world-character-visemes/)
- [Rive Blog — Duolingo's AI-powered Video Call brings Lily to life with Rive（8 头 × 8 身 = 64+ 组合，<1MB，一手）](https://framer.rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- [Duolingo Blog — Improving Duolingo, one experiment at a time（实验平台，2000+ 实验，一手）](https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time/)
- [Duolingo Blog — How our learners (that's you!) help improve Duolingo（学习实验前后测，一手）](https://blog.duolingo.com/how-duolingo-works-with-learners/)
- [Duolingo Blog — Duolingo's Android performance case study and DAU growth（200+ A/B、转化率 91%→94.7%，一手）](https://blog.duolingo.com/android-app-performance/)
- [Duolingo Blog — Elevating craft: How we refreshed our core tabs（设计克制原则，一手）](https://blog.duolingo.com/core-tabs-redesign/)
- [Duolingo Blog — How we developed our addictive and delightful widget（Duo 情绪状态与提醒，一手）](https://blog.duolingo.com/widget-feature/)
- [Duolingo Design Hub（design.duolingo.com 目前重定向至此，官方设计内容入口）](https://blog.duolingo.com/hub/design/)
- [ux-audit — Duolingo Web 2026-10-08 reward-measurements.md（逐事件毫秒实测，第三方走查）](https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md)
- [ux-audit — Duolingo Web 2026-10-08 summary.md（评分 7.1/10、无障碍 4/10、P1 缺陷清单）](https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md)
- [ux-audit — Teardown: habit and wellness apps（Duolingo 连胜/反馈/留存数据汇总，[S]/[O]/[H] 分级）](https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/habit-wellness.md)
- [ux-audit — Small rewards in real apps（奖励/习惯机制 A/B 数字汇总表）](https://raw.githubusercontent.com/ioannis100/ux-audit/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/dopamine/apps-in-practice.md)
- [Meliwat/awesome-ios-design-md — Duolingo (iOS) DESIGN.md（社区逆向设计规格，非官方）](https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md)
- [HKTITAN/duolingo — juicy-feedback.md（第三方 AI 生成的拆解文档，仅作参考）](https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md)
- [优设 — 200个国家+5亿用户学语言首选！万字深度拆解多邻国产品设计（中文产品拆解）](https://www.uisdc.com/duolinguo)
- [60fps.design — Duolingo Lesson Complete State（结算页动效顺序拆解，无 ms 数值）](https://60fps.design/shots/duolingo-lesson-complete-state)
- [ACM — Duo the owl enrolls through affect, while the streak counter enrolls through structure（学术分析，仅检索摘要，未成功抓取）](https://dl.acm.org/doi/pdf/10.1145/3772063)
- [拆解任天堂教科书般的界面动效设计（GameRes，已抓取核实）](https://www.gameres.com/forum/t/889193)
- [手游《纪念碑谷》交互设计特点分析（GameRes，已抓取核实）](https://www.gameres.com/forum/t/449924)
- [Making the impossible possible in Monument Valley（Game Developer，已抓取核实）](https://www.gamedeveloper.com/design/making-the-impossible-possible-in-i-monument-valley-i-)
- [Can I fix Zelda's UI using Unity?（GMTK / usecaddie，已抓取核实）](https://usecaddie.app/s/can-i-fix-zeldas-ui-using-unity)
- [Motion — Apple Human Interface Guidelines（已抓取 markdown 源文核实）](https://developer.apple.com/design/human-interface-guidelines/motion)
- [2025 winners and finalists — Apple Design Awards（已抓取核实）](https://developer.apple.com/design/awards/2025/)
- [Behind the appealing design of CapWords — Apple Developer（已抓取核实）](https://developer.apple.com/articles/capwords/)
- [Motion.md — material-components-android（已通过 jsDelivr 抓取核实）](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)
- [MotionTokens.kt — AOSP Compose Material 3（已抓取核实）](https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt)
- [Easing and duration – Material Design 3（页面 JS 渲染，仅得标题，数值以 AOSP 源码为准）](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)
- [M3MotionDuration class — pub.dev（已抓取核实，16 档时长）](https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html)
- [Duolingo DESIGN.md（oh-my-design-cli，社区整理，已抓取核实）](https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md)
- [Duolingo juicy-motion.md（HKTITAN/duolingo，社区整理，已抓取核实）](https://cdn.jsdelivr.net/gh/HKTITAN/duolingo@main/skills/duo-design/references/juicy-motion.md)
- [Headspace Brand Guidelines — Motion（检索摘要，抓取被截断）](https://live.standards.site/headspace/motion)
- [Disney Principles — UI Adapted（aiskillstore/lottiefiles，社区整理，已抓取核实）](https://cdn.jsdelivr.net/gh/aiskillstore/marketplace@922a3a85d3a701145f13f315c8c111cc4fba15a6/skills/lottiefiles/motion-design/director/disney-principles.md)
- [Gaming & Entertainment Animation Principles（dylantarre/animation-principles，已抓取核实）](https://github.com/dylantarre/animation-principles/blob/main/docs/08-by-industry/gaming-entertainment.md)
- [Game feel and juice — HKUDS/Game-Anything（已抓取核实）](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md)
- [アクションゲームにおける画面振動演出の単独効果と組み合わせ効果に関する基礎的検討 — DiGRA Japan 2026（已抓取摘要页核实）](https://www.jstage.jst.go.jp/article/digrajprocsummer/2026/0/2026_11/_article/-char/en)
- [Quantifying Hit Feedback Preferences in 2D Action Games — ACM 2025（原文 403，来自检索摘要）](https://dl.acm.org/doi/pdf/10.1145/3772363.3798911)
- [Screen shake and delay effects on Sense of Agency — Royal Society Open Science 2026（原文 403，来自检索摘要）](https://trs.silverchair.com/rsos/article-pdf/doi/10.1098/rsos.251930/6123304/rsos.251930.pdf)
- [Celebration screens in apps: success, confetti, and achievements that mean something — Screens Design（已抓取核实）](https://screensdesign.com/articles/mobile-app-celebration-screen-examples/)
- [计数彩纸 — 运动规格示例（aiskillstore，社区整理，已抓取核实）](https://github.com/aiskillstore/marketplace/blob/f108f525068de829cc136d341bda212011761326/skills/threerocks/sweety-handdraw-video/dependencies/omniailab-ai-director/examples/motion/%E9%95%9C%E5%A4%B4%E5%8D%A1/%E6%95%B0%E6%8D%AE/%E8%AE%A1%E6%95%B0%E5%BD%A9%E7%BA%B8.md)
- [如何评价游戏《糖豆人：终极淘汰赛》？—— 知乎讨论（检索摘要，低置信度）](https://www.zhihu.com/question/411382847)
- [Genially — Interactions and animations（官方功能页）](https://genially.com/features/interactions-and-animations/)
- [Genially — Interaktionen und Animationen ohne Code（德文官方功能页）](https://genially.com/de/funktionen/interaktionen-und-animationen-ohne-code/)
- [Genially — Interactive Game Experience: Rear Window（官方案例拆解）](https://genially.com/gamification/rear-window/)
- [Genially — Mastering Genially: An Interactive Escape Room Workshop（社区 deck）](https://view.genially.com/6a22feb83d82e17a4a2a67d9)
- [Genially — Mastering the Digital Escape Room: A Genially Guide（社区 deck）](https://view.genially.com/6b06d7cfe9800846f4fc4c9f)
- [Prezi — Mastering the Mountain Trail Zoom](https://prezi.com/page/vUW76cvh3XhoypyqLYTtTK/mastering-the-mountain-trail-zoom)
- [Prezi — Narrative & Space: Mastering the Prezi Canvas](https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas)
- [Hess (2011) — Fly: Expressive and Conveying Planar Presentations（RWTH Aachen 硕士论文，含 50 份公开 Prezi 的内容分析）](https://hci.rwth-aachen.de/publications/hess2011a.pdf)
- [Helion360 — Dynamic Prezi Presentations With Advanced Animation](https://helion360.com/blog/dynamic-prezi-presentations-advanced-animation-techniques)
- [Helion360 — Prezi-Style Animation With Voiceover: What It Actually Takes](https://helion360.com/blog/prezi-style-animation-synchronized-voiceover-upgrade)
- [Tutkit — Designing Prezi Presentations: A Guide with Three Practical Examples](https://www.tutkit.com/en/text-tutorials/28337-prezi-presentations-design-guide-with-three-practical-examples)
- [Microsoft Support — Morph transition: Tips and tricks（挪威语版）](https://support.microsoft.com/nb-no/powerpoint/morph-transition-tips-and-tricks)
- [awesome-agent-skills — ch03 PowerPoint Animation Recipes（含时长/错峰/触发器数值）](https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md)
- [ppt-master — animations.md（PowerPoint 动效参考：默认 0.4s/0.2s、Morph 规则）](https://raw.githubusercontent.com/hugohe3/ppt-master/main/skills/ppt-master/references/animations.md)
- [Hubsite365 — PowerPoint: Reveal Timeline with Morph](https://www.hubsite365.com/en-ww/pro-office-365/crm-pages/reveal-timeline-images-in-powerpoint-with-morph-transition-df35a11a-a72d-4fd9-bdf1-42d74b07f13c.htm)
- [ExpertSlides — Dynamic Presentations: Morph, Animations, Interactive Slides](https://expertslides.com/guides/dynamic-presentations)
- [Nearpod — Formative Assessment Teaching Tools（9 类活动）](https://nearpod.com/formative-assessment)
- [Nearpod Blog — How to monitor student progress with real-time formative assessment data](https://nearpod.com/blog/monitoring-student-progress-formative-assessment/)
- [Nearpod — 官网首页（22,000+ 课程库；2023 调查 n=1,025：92%/87%/87%）](https://nearpod.com/)
- [EconEdLink — Nearpod Updates: 21–22 Academic Year（PDF：Live→Student-Paced、Drag & Drop、Collaborate、Time to Climb、22,000+ 课程拆分）](http://www.econedlink.org/wp-content/uploads/2022/06/Nearpod-Updates_-21-22-Academic-Year-1.pdf)
- [Pear Deck — 官网首页（14.2M 学生、97.2%/96.5% 数据）](https://www.peardeck.com/)
- [Nielsen Norman Group — Animation purpose in UX（animation-purpose-ux）](https://www.nngroup.com/articles/animation-purpose-ux/)
- [Nielsen Norman Group — Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- [Zenodo — A Systematic Literature Review on the Use of Nearpod for Interactive Learning（2015–2025 文献计量）](https://zenodo.org/records/15796591)
- [FEMS Microbiology Letters — Making room for interactivity: using Nearpod to enhance engagement in lectures (McClean & Crowe, 2017)](https://academic.oup.com/femsle/article/364/6/fnx052/3063743)
- [Zenodo — Guía Técnica y Pedagógica para el Diseño de Escape Rooms y Breakouts Educativos Virtuales con Genially y S'CAPE](https://zenodo.org/records/23360184)
- [ELPD Blog — Genially for Teachers: Interactive Presentations & Games](https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/)
- [Cogent Education (Taylor & Francis) — Evaluating the effectiveness of Nearpod's interactive science modules in Saudi middle schools（检索摘要；原页抓取 403）](https://www.tandfonline.com/doi/full/10.1080/2331186X.2025.2580078)
- [Canva Help Center — 调整影片播放：自动播放、循环播放或速度（检索摘要；抓取 403）](https://www.canva.cn/en/help/adjust-video-playback-cn/)
- [Canva Help Center — 裁剪影片并变更场景持续时间（检索摘要；抓取 403）](https://www.canva.com/zh_tw/help/trim-videos/)
- [Canva Help Center — 将图片转换为视频（检索摘要；抓取 403）](https://www.canva.cn/help/image-to-video/)
- [Revistas UP Panamá — Nearpod EFL 研究（检索摘要；未抓取）](https://revistas.up.ac.pa/index.php/centros/article/download/6601/5105/10908)
- [CyL Digital — Anima tus presentaciones con Genially（研讨会 PDF，检索摘要；未抓取）](https://www.cyldigital.es/system/files/selflearning/files/webinar_Anima%20tus%20presentaciones%20con%20Genially..pdf)
- [PhET Research（科罗拉多大学博尔德分校 PhET 官方研究页：研发流程、4–6 人/版次访谈、engaged exploration）](https://phet.colorado.edu/en/research)
- [Podolefsky, Perkins & Adams (2010), Factors promoting engaged exploration with computer simulations, Phys. Rev. ST PER 6, 020117](https://journals.aps.org/prper/abstract/10.1103/PhysRevSTPER.6.020117)
- [Adams (2009), A Balance: Effective Levels of Guidance for Student Engagement and Learning（PhET 报告幻灯片，已抓取并提取文本）](https://cwsei.ubc.ca/files/outcomes/events/Adams_talk_Feb09.pdf)
- [Learning Design Alliance Wiki — Desmos Classroom Activities（已抓取）](https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md)
- [Learning Design Alliance Wiki — Embed puzzles and challenges in simulations（已抓取）](https://raw.githubusercontent.com/Learning-Design-Alliance/learning-wiki/refs/heads/main/strategies/embed-puzzles-and-challenges-in-sims.md)
- [GeoGebra 官方教程 — Monitoring Student Progress（Classroom 缩略图、HIDE NAMES、PAUSE、柱状图，已抓取）](https://www.geogebra.org/m/xtrcprek)
- [Paulauskaitė (2026), Interactive Mathematics Teaching and Learning Using the GeoGebra Tool（KTU 硕士论文，18 份工作表 / N=44 实证，已抓取并提取）](https://epubl.ktu.edu/object/elaba:301100445/301100445.pdf)
- [DiCerbo (2025), Formative Assessment in a Digital Learning Platform（Khan Academy 第一方章节，已抓取并提取）](https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf)
- [Cargile (2018), The Impact of Blended Learning with Khan Academy and Projects on Motivation in a Mathematics Classroom（博士论文，已抓取并提取）](https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline)
- [Rajabov (2026), The Effectiveness of GeoGebra and Desmos Interactive Platforms in Mathematics Education: A Comprehensive Pedagogical Evaluation and Synthesis（Zenodo，已抓取并提取）](https://zenodo.org/records/20286406/files/1301-1307.pdf?download=1)
- [Muchuweni, Jojo & Kariyana (2026), Operationalizing engaged learning in secondary mathematics through Amplify Activity Builder: A systematic literature review（Pedagogical Research，23 项研究，已抓取并提取）](https://www.pedagogicalresearch.com/download/operationalizing-engaged-learning-in-secondary-mathematics-through-amplify-activity-builder-a-18926.pdf)
- [Khan Academy Help Center — How do Khan Academy's Mastery levels work?（WebFetch 403，内容来自检索摘要）](https://support.khanacademy.org/hc/en-us/articles/5548760867853-How-do-Khan-Academy-s-Mastery-levels-work)
- [Khan Academy Community — How do I master unique skills?（WebFetch 403，掌握挑战 6 题/3 技能/12 小时冷却来自检索摘要）](https://support.khanacademy.org/hc/en-us/community/posts/4406784321805-How-do-I-master-unique-skills)
- [Khan Academy Fandom Wiki — Energy Points（WebFetch 402，点数来自检索摘要）](https://khanacademy.fandom.com/wiki/Energy_Points)
- [ALAS-KA consts.py（Khan Academy 数据分析项目常量；WebFetch 503，点数衰减常量来自检索摘要）](https://raw.githubusercontent.com/jruiperezv/ALAS-KA/master/consts.py)
- [College Board SAT – Khan Academy Practice: Teacher Training Facilitators Guide（能量点 75/100 等数据来自检索摘要）](https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf)
- [CHI 2020 — Auditory Display in Interactive Science Simulations: Description and Sonification Support Interaction and Enhance Opportunities for Learning（WebFetch 403，内容来自检索摘要）](https://dlnext.acm.org/doi/fullHtml/10.1145/3313831.3376886)
- [International Journal of STEM Education (2024) — Embedded feedback is a tool for supporting knowledge construction with simulations（WebFetch 503，内容来自检索摘要）](https://preview-stemeducationjournal.springeropen.com/counter/pdf/10.1186/s40594-024-00490-7.pdf)
- [EBSCO 文献检索结果页（PhET 引导层级 85/68/9% 与 Molecule Polarity 数据来自检索摘要）](https://research.ebsco.com/c/ylm4lv/search/results?q=AR+%22Perkins%2C+Katherine+K.%22&skipResultsFetch=true&sqId=sq%3A76fc97c4-a155-4787-91e1-15b0fb5edc4d)
- [Wikipedia — Gamification of learning](https://en.wikipedia.org/wiki/Gamification_of_learning)
- [Wikipedia — Gamification](https://en.wikipedia.org/wiki/Gamification)
- [Wikipedia — Kahoot!](https://en.wikipedia.org/wiki/Kahoot!)
- [Wikipedia — Duolingo](https://en.wikipedia.org/wiki/Duolingo)
- [Wikipedia — PhET Interactive Simulations](https://en.wikipedia.org/wiki/PhET_Interactive_Simulations)
- [Wikipedia — DragonBox](https://en.wikipedia.org/wiki/DragonBox)
- [Wikipedia — Khan Academy](https://en.wikipedia.org/wiki/Khan_Academy)
- [Wikipedia — H5P](https://en.wikipedia.org/wiki/H5P)
- [Assertion-Evidence 幻灯片改造法官网](https://www.assertion-evidence.org/)
- [Wikipedia — Mastery learning](https://en.wikipedia.org/wiki/Mastery_learning)
- [Wikipedia — Bloom's 2 sigma problem](https://en.wikipedia.org/wiki/Bloom%27s_2_sigma_problem)
- [Wikipedia — Visible Learning](https://en.wikipedia.org/wiki/Visible_Learning)
- [Wikipedia — Educational game](https://en.wikipedia.org/wiki/Educational_game)
- [Wikipedia — Overjustification effect](https://en.wikipedia.org/wiki/Overjustification_effect)
- [Wikipedia — Self-determination theory](https://en.wikipedia.org/wiki/Self-determination_theory)
- [Wikipedia — Flow (psychology)](https://en.wikipedia.org/wiki/Flow_(psychology))
- [Wikipedia — Testing effect](https://en.wikipedia.org/wiki/Testing_effect)
- [Wikipedia — Generation effect](https://en.wikipedia.org/wiki/Generation_effect)
- [Wikipedia — Spacing effect](https://en.wikipedia.org/wiki/Spacing_effect)
- [Wikipedia — Desirable difficulty](https://en.wikipedia.org/wiki/Desirable_difficulty)
- [Wikipedia — Cognitive load](https://en.wikipedia.org/wiki/Cognitive_load)
- [Wikipedia — Split attention effect](https://en.wikipedia.org/wiki/Split_attention_effect)
- [Wikipedia — Worked-example effect](https://en.wikipedia.org/wiki/Worked-example_effect)
- [Wikipedia — Peak–end rule](https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule)
- [Wikipedia — Serial-position effect](https://en.wikipedia.org/wiki/Serial-position_effect)
- [Wikipedia — Zeigarnik effect](https://en.wikipedia.org/wiki/Zeigarnik_effect)
- [Wikipedia — Hick's law](https://en.wikipedia.org/wiki/Hick%27s_law)
- [Wikipedia — Game feel](https://en.wikipedia.org/wiki/Game_feel)
- [Wikipedia — Death by PowerPoint](https://en.wikipedia.org/wiki/Death_by_PowerPoint)
- [Nielsen Norman Group — Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/)
- [Nielsen Norman Group — Animation duration（Laubheimer, 2020）](https://www.nngroup.com/articles/animation-duration/)
- [Nielsen Norman Group — Chunking（Moran, 2016）](https://www.nngroup.com/articles/chunking/)
- [Laws of UX — Doherty Threshold](https://lawsofux.com/doherty-threshold/)
- [Laws of UX — Hick's Law](https://lawsofux.com/hicks-law/)
- [Carbon Design System — Motion overview（时长 token 与缓动）](https://carbondesignsystem.com/elements/motion/overview/)
- [Atlassian Design System — Motion foundations](https://atlassian.design/foundations/motion)
- [web.dev — Animations guide（transform/opacity 性能）](https://web.dev/articles/animations-guide)
- [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [W3C WCAG 2.2 — SC 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [W3C WCAG 2.2 — SC 2.3.1 Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)

## 二、核心结论摘要

- **第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影）**：本轮拆解了 8 个对标产品，结论可归纳为四句话。第一，课堂游戏平台的共同骨架是「一份题库 + 多种玩法外壳」：Blooket 一个题库套 29 种模式（2026 赛季 8：19 免费 / 10 Plus），Wordwall 18 个免费模板一键 Switch Template 不丢内容，希沃白板 10 类课堂活动每类多套视觉模板——教师只备一次内容。第二，把知识点变成玩法靠三种转换：换操作隐喻（Wordwall：拖拽配对、翻牌、打地鼠、迷宫跑酷、开飞机、气球）、换目标与资源（Blooket 的金币/偷分/开宝箱/造塔，Gimkit 的货币/升级/道具/能量条）、换社交结构（Baamboozle 零设备投屏格子 + 教师 Okay/Oops 判分，希沃分组竞争/分组竞争排行）。第三，动画与反馈在平台里都是「短、准、有开关」：Blooket 答错后 3 秒内给出正确答案、题目耗尽自动循环、整局 timeout；Gimkit 投影只显示游戏指标（高度/鱼数）不显示题目；希沃把「动画音效」做成课堂活动的开关属性，元素动画分为出现/动作/消失（动作可设轨迹、时长、延时、强度、音效），蒙层用橡皮擦揭示，计时器默认 5 分钟；101 教育 PPT 用气球/点赞/比心三种点击触发的表扬动画 + 实时柱状/饼图统计；万彩动画大师则以 2000+ 模板、2000+ 动效、镜头轨道见长但没有答题/分支闭环。第四，必须有证据意识：IOP 2025 实测与 ERIC 2025 的四周对照实验显示，游戏化（Gimkit/Blooket）主要提升满意度与兴趣（愿继续学习 4.54 / 4.13 / 3.73，5 分制；后测与兴趣 r=0.314），学业增益与传统组无显著差异（+35.19% vs +39.42%，p=0.07）；Gimkit 30 名受访学生多数因「跳不上去」而不喜欢，Kahoot 被指计时与常驻分数造成压力。对帧演工坊的直接含义：现有 quizChoice / matching / sortable / fillBlank 视图主要靠颜色、对勾/叉号与文案切换给出结果，缺「瞬态反馈动效层」与「玩法外壳」；应优先补齐反馈手感（300–600ms 动效 + 短音效）、连击/能量/积分 HUD、宝箱随机事件，以及「同一题一键换玩法」的模板变体，同时把温和/竞技模式与结算错题回顾做成默认。
- **第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件）**：第 11 轮以 Duolingo 为样本：完成 4 组关键词 WebSearch（设计系统/动效、游戏化拆解、A/B 实验、音效）+ 约 15 次 WebFetch 核实一手博客、实测走查与社区逆向规范（第 5–6 组检索因本轮共享 WebSearch 配额用尽未能执行，改为对已获 URL 深挖）。核心结论：Duolingo 的“像游戏”不是靠某个大奖，而是靠一套“毫秒级、固定因果、分层稀缺”的反馈系统——实测 CHECK 后 27–29ms 变色、14–15ms 出声，一条正确回答同时触发 5 个通道（变色 / 固定音效 / 横幅 400ms 上滑 / 进度条 400ms / 200ms 过冲 pop），一节完美课 25–30 个奖励节拍；而最响的全屏庆祝只在 5 连击、10 连击、课末结算、连胜里程碑四个稀有节点出现。它用“连击（课内）+ 心（容错）+ 结算（收束）+ 连胜（跨天）”四层节奏把 3–5 分钟一课切成连续小高潮，并用 Rive 状态机把角色做成 8×8 可组合模块（整包 <1MB）支撑“每个正确都有反应”。所有机制都经过 A/B：3 年 2000+ 实验、学习指标是护栏；新连胜动画让新用户 D7 +1.7%，“一课即保连胜”让 D14 +3.3%。迁移到帧演工坊（5–15 分钟课堂课件）应保留“毫秒反馈栈 + 连击高潮 + 结算仪式 + 错题回收 + 角色反应”，必须剔除“扣命 / 付费墙 / 跨天断签 / 超长 onboarding”，并把验收指标从“毫秒”扩展到“答完第一题比例 / 整课完成率 / 正确率”。当前代码差距：src/runtime/quizView.ts 与 matchingView.ts 只有静态 statusText + 颜色变化，src/runtime/player.ts 只有 narration + 单通道 effectAudioEl，没有事件音效库、连击或结算系统——这是从“看 PPT”走向“像游戏”最直接的改造面。
- **第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究）**：本轮拆解了任天堂（动物森友会、塞尔达：智慧的再现）、纪念碑谷、CapWords（2025 Apple Design Awards 获奖语言学习 App）、Duolingo、Material 3/Material Motion、Headspace、Apple HIG Motion，以及近三年关于震屏、hitstop、慢动作和输入延迟的实证研究。核心结论：优秀游戏与动画产品的界面动效不是「更花哨」，而是把每段动效归因到明确目的（反馈 / 连接 / 表达），再用一套受限的 token（时长 16 档 50–1000ms、6 条标准曲线、弹簧阻尼比 spatial 0.9 / effects 1.0）统一全站语汇；转场按「有无共享图形起点」选模式（container transform 300/250ms、shared axis 300ms、fade through 300ms、fade 150/75ms）；冲击类反馈的有效窗口刚性地落在 100–200ms，到 400ms 组合增益归零；回弹与夸张只授权给庆祝，错误反馈要克制；庆祝要限频（首次成功才全屏、去重、可跳过、静音也可读）；任何动效都必须有 reduced-motion 与文字/声音替代通道，且不得阻塞操作。对「帧演工坊」最直接的抓手是：把现有 16 种 cubic-bezier 与 420ms 默认转场升级为 token 体系；给 21 类互动节点统一「按下回弹 + 答对/答错三拍反馈」；把 11 套教学模板的入场改为错峰 30–80ms、同屏总预算 ≤800ms、主角晚 100–200ms 的编排。证据可信度提示：Duolingo、Headspace、ACM 2025、RSOS 2026、糖豆人的部分数值来自社区整理或检索摘要（已完成抓取的已注明），Among Us、Kahoot、Stardew Valley 本轮未找到可信的一手动效规范，不做编造。
- **第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单**：本轮把 Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint Morph 拆成五层「去 PPT 感」机制：① 互动闭环（操作→可见后果；hotspot、tooltip、弹窗、显示/隐藏、拖拽、放大、渐进呈现）；② 空间叙事（总览→钻取→回览、镜头 zoom 时长分级）；③ 对象连续性（跨页 Morph 配对）；④ 游戏结构（30 分钟时间盒、4–5 关、hub、重试与进度）；⑤ 节奏与课堂社交（每页 2–3 动效、构建 0.3–0.5s / 转场 0.5–1.5s / 镜头 0.8–3s、实时聚合与匿名分享）。对照帧演工坊现状（21 类节点、48 个动画预设、12 种页转场 + none、离线单文件 HTML）：交互原子已齐但用得太少——11 套教学模板共 118 页、约 1811 次 animate()，约 94% 是 enter 自动入场，click 仅 34 次、hover 仅 4 次，平均约 15.3 次入场/页；每套模板混用 9–11 种转场（460–620ms）；转场只作用于整页容器（zoom 只是 0.9→1.0 的整页淡入），没有跨页对象延续（Morph）与镜头层（zoom-to / 总览地图），也没有持久关卡地图与课堂聚合。最高价值改造：跨页 Morph、镜头层 + 总览地图、章节 hub 与关卡状态、统一反馈管线与可供性提示、统一转场语法并把 enter 收敛为每页 1 主线 + ≤2 辅助。说明：本轮共完成 9 次 WebSearch（覆盖 6 组关键词）后共享配额用尽，关键来源均以 WebFetch 逐页核实；Canva 帮助中心、Cogent Education 与 UP Panamá 因 403/未抓取，相关内容在条目中标注为「检索摘要」。
- **第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法**：本轮把四家平台的「非 PPT」做法收敛成一条闭环：可操作（直接操纵对象/变量）→ 即时变化（操作层连续响应 + 任务级即时反馈）→ 引导反思（阶梯提示/示例解法/对比讨论/间隔复现）。五条支柱：① 把讲解换成一可操纵的模型（Desmos 滑块无延迟、GeoGebra 拖点、PhET 只暴露影响现象的控制项并把「看不见的变可见」）；② 反馈分两层——操作层同一帧内连续联动，答题层离散反馈用 1–2 句理由 + 「重试/看解法」；③ 把掌握写成学生听得懂的规则（KA：<70% 尝试、70–99% 熟悉、100% 熟练，混合测评再答对才「掌握」；掌握挑战 6 题覆盖 3 技能、12 小时冷却）；④ 课堂编排三件套：暂停、匿名、挑 2–3 个对比回答讨论（Desmos/GeoGebra Classroom）；⑤ 游戏化长在学科里（Marbleslides 任务级反馈、Polygraph 猜谜、PhET 嵌入式小谜题），外在奖励（能量点）只标「努力」不标「掌握」。关键反面教训：KA 旧版「用提示就不算分」导致学生宁可不求助；即时对错若不要求先预测，会退化成按钮抽奖；引导过重会把探索行为从 85% 压到 9%；约 1/5 学生会机械拖动而分心；不到 30% 教师会去看数据仪表盘。对照帧演工坊现状（已有 slider / quizChoice / fillBlank / sortable / matching 与 setVariable、branch 条件动作，但交互事件里没有「值变化」事件、没有三级提示与示例解法、没有尝试计数与掌握度状态机、没有课堂暂停/对比展示），最优先的是补上 valueChange 事件 + 数值区间条件、答题反馈「重试/看解法」分流、三级提示阶梯、掌握度状态机与 11 套教学模板的「可操纵主控变量」改造。注：标「检索摘要」的数字因其原页 403/503/证书错误未能抓取核实，已在对应条目注明。
- **第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级）**：调研说明：本轮共享 WebSearch 预算（200 次，同轮所有子代理共用）在检索开始前已耗尽，原计划的 4 组关键词 WebSearch 未能执行；未改用其他搜索方式绕过限制，改为对已知的一手规范、学术条目与案例页面直接 WebFetch 核实（成功抓取 40+ 页；抓取失败或仅返回空壳的页面一律未引用）。因此以下所有 URL 均来自实际抓取成功的页面，不依赖检索摘要。 核心结论：把「像 PPT 的课件」改造成游戏化多动画体验，差距不在动画数量，而在 5 件事——① 每屏一个可行动目标（断言句标题 + 1 组视觉证据 + 1 个主动作）；② 观众从「看」变「做」（每 2–3 页 1 次主动检索，答完立即有反馈动作组）；③ 动画从「入场装饰」变成「因果反馈」（≤100ms 响应、0.3–1.2s 完成、每页动画总时长可控）；④ 连续叙事线 + 可见进度/掌握度（不是积分排行）；⑤ 有峰终的结算仪式。 报告内容：7 个阶段（开场 0–10 秒、导入、讲解、练习、过渡、小结、结算）的「普通课件 vs 游戏化课件」逐项对比；12 条可复用设计模式（每条含学习效果、开发成本、适用场景、反例）；13 组可直接落地的数字参数；9 条常见陷阱；以及对帧演工坊的 P0/P1/P2 建议（P0：答题事件通道 + 三套反馈动作组 + 11 套教学模板改造 + 结算页 + 去 PPT 化体检器 + 跳过/补齐动画；P1：聚焦镜头、进度/掌握度、语义音效包、节拍预设、PhET 式探究页、导出双模式、低动效；P2：分支剧情、变式题、课堂竞赛、混音规则）。本仓库核查发现：`src/runtime/quizView.ts` 判题后只 setVariable + rebuild，没有触发动画/音效的通道；11 套教学模板末页多为「课堂小结/结课寄语/课程结束说明」，缺统一结算组件；模板已内嵌 5 种合成 WAV 提示音（chime/alert/click/sparkle/gong），但 11 套教学模板中只有 pythagoras 显式多处使用；runtime 已具备 reducedMotion 钩子与 prefers-reduced-motion 监听。

## 三、机制拆解与代表案例

### 3.1 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影）

#### 关键发现

- **核心产品结构：一套内容 + 多种玩法外壳（模板即玩法）**：Blooket 用同一套题目（多选/判断/填空）套 29 种模式（2026 第 8 赛季：19 免费 / 10 Plus），每个模式标注两项技能（Speed/Accuracy/Strategy/Memory/Luck/Dexterity）、难度（Simple/Normal/Complex）与建议时长 5–8 分钟；Wordwall 免费 18 个模板，一键 Switch Template 即可把同一份内容换一种玩法且不丢内容；希沃白板课堂活动 10 类、每类多套视觉模板，属性面板可一键换模板。三者共同点：内容与玩法解耦，教师只需备一次题。（来源：https://blooketiq.com/blooket-game-modes/ , https://blooketapp.com/how-to-host-a-blooket-game/ , https://anacec.md/files/Sirghi-teza.pdf , https://help.seewo.com/easinote）
- **Blooket 的反馈与节奏：3 秒纠错、题目自动循环、整局超时、各自节奏**：IOP 2025 实测记录：答对后从三个宝箱中选一个（加金、扣金、偷金或换金）；学生答错后 3 秒内显示正确答案；题目集耗尽后自动重复；整局由教师设 timeout 结束；学生各自按自己的节奏推进，积分排行常驻屏幕左侧。各模式建议时长：Classic 5、Racing 5、Gold Quest 7、Battle Royale 7、Cyber Hack 8、Tower Defense 7 分钟；Blooket 免费版 60 人、Plus 约 $60/年（mission.io）。（来源：https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019 , https://blooketapp.com/how-to-host-a-blooket-game/ , https://mission.io/blog/blooket-game-modes）
- **Gimkit 的直播式经济学：升级、道具、能量与随机事件**：答对赚货币（2D 模式叫 energy，经营模式叫 cash），答错扣钱；可买永久升级（Money Per Question、Streak Bonus、Multiplier、Insurance 等）和一次性道具。道具（检索摘要，wikihow/gimkit.wiki 抓取 403/402）：Minute to Win It 60 秒内 2×、Mini/Mega Bonus 单题 2×/5×、Discounter 升级 −25%、Gift 送他人 +25%、Subtractor −20%、Shield、Second Chance、Fifty Fifty；道具价 = 基础价 + 当前余额百分比。2D 模式（Don't Look Down、Capture the Flag、Snowbrawl、Dig It Up、Fishtopia、Humans vs. Zombies、Boss Battle）把答题变成移动能量；Tycoon（原 Classic，2024-07-31 更名）做经营。投影只显示游戏指标（高度、鱼数）不显示题目，教师设模式、timeout、允许中途加入，赛后有完整班级统计。（来源：https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019 , https://www.techlearning.com/how-to/what-is-gimkit-and-how-can-it-be-used-for-teaching-tips-and-tricks , https://www.wikihow.com/Gimkit-Game-Modes , https://gimkit.wiki/wiki/Tycoon）
- **可抄的数值平衡：Gimkit Creative 社区能量参数**：社区教程给出可直接复用的能量数值：起始能量约 1000；Movement Meter 每 0.25 秒扣 10（= 40/秒）；答对 +250、答错 −100（保证答对净正）；能量耗尽不是出局，而是降速到 0.25 / 0.5 / 0.75 倍，另有「Education / Fun」分支可一键关闭能量机制。这套「错有惩罚但不判死」的思路适合帧演工坊的专注/进度条。（来源：https://forum.creative.gimkit.com/t/how-to-make-an-educational-and-fun-mode-how-to-make-an-energy-system-difficulty-1-10/168771）
- **Wordwall：把辨认题换成不同操作隐喻，反馈即动画**：18 个免费模板逐条玩法（Sîrghi 论文附录对照官方措辞）：Match up 拖关键词到定义；Matching pairs 翻两张配对；Group sort 拖入正确分组；Open the box 逐个开箱揭晓；Whack-a-mole 地鼠动画出现只打对的；Maze chase 跑向正确答案并躲敌人；Airplane 用触屏或键盘飞向正确答案；Balloon pop 打爆带词气球匹配卡通火车车厢；Gameshow quiz 限时多选 + 救场 + bonus round；True/False 快速闪现限时尽可能多答对；另有 Random wheel、Unjumble、Anagram、Missing word、Find the match、Labelled diagram、Random cards。教师可设每题答题时间、题目乱序、结束显示答案；结果进 My results；免费账号限 5 个活动（检索摘要）。（来源：https://anacec.md/files/Sirghi-teza.pdf , https://content.wordwall.net/hc/en-gb/sections/360005042778-Templates）
- **Baamboozle：零设备、教师主持、格子悬念**：一台电脑投屏编号格子，学生口头抢答、喊格子号，教师点 Check 看答案后点 Okay/Oops 手动判分。Classic 模式的格子随机藏 Power-up：翻倍、交换分数、偷 5/10/15/20 分、移到第一、−50 分、不得分、重置等；Questions Only 关闭道具；Classic Jr 用更温和的道具（检索摘要）。Plus 解锁井字棋/记忆/四子连珠/宾果/蛇梯棋/足球。约 24 题、免费 4 队 / Plus 8 队（35–40 人班每队 9–10 人（reemo））、典型 10–20 分钟（实测案例 15 分钟）。不足：只有队伍分，无个人学情，不可导出。（来源：https://reemo.site/sites/baamboozle , https://readytotell-xjtlu.com/project/2025-collection/baamboozle-gamifying-grammar-and-vocabulary-review/ , https://www.baamboozle.com/）
- **希沃白板课堂活动：官方说明书里的 10 类模板与全套反馈开关**：《希沃白板5 使用说明书》确认 10 类课堂活动：趣味分类、超级分类、知识配对、选词填空、分组竞争、判断对错、趣味选择、记忆卡片、知识排序、球球拼词；每类提供多套视觉模板（如梦幻岛屿、奇幻森林、古风雅韵、天空之城、海上日出、拔河比赛）与「制作秘籍」。趣味分类把知识点做成小动物拖进对应容器，可选经典模式或竞争模式（竞争模式积分排行、适合多组）。课堂活动属性面板可换模板、换背景、编辑元素、开关「动画音效」。辅助手段：蒙层（备课时隐藏、授课时橡皮擦揭示）、计时器（默认 5 分钟倒计时，可 +/− 并全屏）、抽选题（可设抽选人数）。教师实践建议：5–8 题、单次 ≤5 分钟、游戏后做知识总结（检索摘要）。（来源：https://help.seewo.com/easinote , https://i.yce21.cn/index.php?r=space/school/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595 , https://xiazai.zol.com.cn/jiqiao/120283.html）
- **希沃的动画与动效模型：出现 / 动作 / 消失 + 轨迹 + 音效**：页面转场动画可「应用到全部页」；元素动画分三类：出现（多种效果，可设延时、持续时长、方向、音效）、动作（沿直线或自定义轨迹移动，可设持续时长、延时、强度、音效）、消失（5 种效果）。另有动画顺序列表（可拖拽排序、按顺序预览、修改样式、触发源）。这说明「动画 + 音效」在国产白板里是元素级属性而非独立面板，对帧演工坊动画面板的参数组织有直接参照。（来源：https://help.seewo.com/easinote）
- **101 教育 PPT：互动习题 + 课堂工具 + 表扬动画 + 实时统计**：官方白皮书列出互动习题：单选、多选、判断、投票、拼图、文本选择、魔方盒、字谜游戏、选词填空；官方英语课堂案例补充连连看、猜词游戏、记忆卡片。互动课堂含花名册、抢答、随机点名、随机组队、课堂评价、发送任务、截图发题。表扬动画为气球、点赞、比心，点击即在幻灯片上触发。学科工具含天平、掷骰子、摸球、模拟时钟、排水法、波的叠加、光的偏振；部分动画支持快进/暂停、开闭字幕、角色扮演。答题实时统计以柱状图/饼图呈现；极速版插入互动练习共 6 步（选题型→填题与选项→设正确答案与分值→调显示样式和动画效果→确定）。截至 2020-01-31 累计装机 739 万。（来源：https://ppt.ndhy.com/m/n/whiteBook.shtml , https://ppt.ndhy.com/news/teacher/12242020/175537.shtml , https://baoku.360.cn/News/200000775502.html）
- **万彩动画大师与优芽：动画强不等于互动强**：万彩动画大师官网：无限画布 + 创意镜头、时间轴、2000+ 模板、30000+ 素材、2000+ 动画效果（运动/文字/转场）、动态角色库、粒子与 3D、280 万+ 注册用户；教研文章称其一页一场景、时间轴多轨类似 Camtasia、镜头推拉缩放类似 Focusky，人物出场顺序需注意。官网未列交互、分支、试题能力——本质是视频化动画。优芽互动电影是网页端情境动画，可在动画中嵌入「游戏试题」（选择题、填空题），但角色与场景可定制性有限、自动配音效果一般。（来源：https://www.animiz.cn/ , https://zxxszhjx.pep.com.cn/ebook/20210400/files/basic-html/page95.html , http://www.focusky.com.cn/blog/61.html , https://www.yoya.com/）
- **证据边界：游戏化提升满意度与兴趣，但不自动提升学业成绩**：ERIC EJ1493233（Gautier & Alagic, 2025）：46 名六年级学生分 GBFL（14）/ 翻转（16）/ 传统（16）三组，同一教师、4 周、每周 200 分钟、20 题前后测。前测→后测：GBFL 49.09%→84.29%（+35.19%），翻转 +35.60%，传统 +39.42%；组间无显著差异（p=0.07）。满意度（5 分制）：理解程度 4.00 / 3.94 / 3.87，兴趣 4.00 / 3.63 / 3.47，「愿意继续这样学」4.54 / 4.13 / 3.73（p=0.146）；GBFL 后测与兴趣相关 r=0.314。IOP 2025 的 30 人反馈则指出 Gimkit 多数学生因「跳不上去」而不喜欢，Kahoot 被抱怨题目长、时间紧、常驻分数令人紧张，LearningApps（无时限、可重试、无竞争）反而被部分学生偏好。（来源：https://files.eric.ed.gov/fulltext/EJ1493233.pdf , https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019）

#### 代表案例

- **Blooket**（https://blooketiq.com/blooket-game-modes/）：美国课堂答题游戏平台：同一套题目（多选/判断/填空）套 29 种游戏模式（2026 第 8 赛季：19 免费 / 10 Plus；官方 Help Center 口径为“over 15”）。
  - 机制：题干共享、玩法换皮：Classic（同题竞速）、Gold Quest（答对开三选一宝箱：加金、扣金、偷/换）、Racing、Blook Rush（攻击或防守）、Cyber Hack（猜同学密码“黑”账户）、Tower Defense（答对买塔防波）、Café/Factory（经营升级）、Battle Royale 等
  - 机制：每个模式标注两项技能（Speed/Accuracy/Strategy/Memory/Luck/Dexterity）、难度（Simple/Normal/Complex）与建议时长 5–8 分钟（Classic 5、Racing 5、Gold Quest 7、Battle Royale 7、Cyber Hack 8、Tower Defense 7）
  - 机制：答错 3 秒内露出正确答案；题目耗尽自动循环；整局设 timeout；学生各自按自己节奏作答，排行榜常驻屏幕左侧；部分模式有存档（Tower Defense / Café）
  - 机制：代币产出有差异：Classic 每题最高 3 枚，Café/Factory/Racing/Deceptive Dinos 每题 2 枚
  - 机制：奖励可外接课堂实物：作业免做券、贴纸、解压玩具、Lion Pride Bucks 抽奖券（ERIC 实证研究中的用法）
  - 备注：最值得抄的是「题库与玩法解耦」。mission.io 指出全部模式只检验回忆、不要求迁移；Cyber Hack 的高分反映的是黑客技巧而非知识（排行榜失真）。官方 Game Mode Previews 页面抓取 403，模式数量与技能标签综合 blooketiq、blooketapp、mission.io 与检索摘要。
- **Gimkit**（https://www.techlearning.com/how-to/what-is-gimkit-and-how-can-it-be-used-for-teaching-tips-and-tricks）：自称 “live learning game show” 的直播式答题游戏，核心是一套游戏内货币经济（答对赚、答错扣，买升级与道具）。
  - 机制：答对赚货币（2D 模式叫 energy，经营模式叫 cash），答错扣钱；货币用于永久升级（Money Per Question、Streak Bonus、Multiplier、Insurance 等，据检索摘要）与一次性道具
  - 机制：道具（据检索摘要，抓取失败）：Minute to Win It（60 秒内 2×）、Mini/Mega Bonus（单题 2×/5×）、Discounter（升级 −25%）、Gift（送他人 +25%）、Subtractor（−20%）、Shield、Second Chance、Fifty Fifty、Rebooter、Clapinator；道具价 = 基础价 + 当前余额的一定百分比
  - 机制：2D 模式把答题变成移动能量：Don't Look Down（跳得更高）、Capture the Flag、Snowbrawl、Dig It Up、Fishtopia、Humans vs. Zombies、Boss Battle 等；也有经营类 Tycoon（2024-07-31 由 Classic 更名）与 Super Rich 等变体规则
  - 机制：投影只显示游戏指标（高度、鱼数等）不显示题目；教师赛前设模式、timeout、是否允许中途加入；赛后给出班级统计（题数、正确率、逐题表现）
  - 机制：Gimkit Creative 社区可自建能量系统：起始 1000、Movement Meter 每 0.25s 扣 10（40/s）、答对 +250、答错 −100，归零可改为降速 0.25/0.5/0.75 倍
  - 备注：IOP 论文作者评价其游戏性为所列平台最强，但 30 名学生里多数因“跳不上去”而不喜欢——操作性会掩盖知识掌握；Tech & Learning 指出教师看板将游戏表现与学科能力分开呈现。免费版每局 5 人（Tech & Learning，可能已调整）、Pro $14.99/月或 $59.98/年。道具清单来自检索摘要（wikihow / gimkit.wiki 抓取 403/402）。
- **Wordwall**（https://anacec.md/files/Sirghi-teza.pdf）：模板化小游戏平台：免费 18 个模板，同一份内容可一键 Switch Template 换成另一种玩法，还可打印成纸质版。
  - 机制：模板即玩法：Match up（拖关键词到定义）、Matching pairs（翻两张配对）、Group sort（拖入正确分组）、Open the box（逐个开箱揭晓）、Whack-a-mole（地鼠动画出现，只打对的）、Maze chase（跑向正确答案并躲敌人）、Airplane（触屏/键盘飞向正确答案）、Balloon pop（打爆带词气球匹配卡通火车车厢）、Random wheel（转盘抽题/抽人）、Random cards、Gameshow quiz（限时多选 + 救场 + bonus round）、True/False（快速闪现限时抢答尽可能多）、Missing word、Unjumble、Anagram、Find the match、Labelled diagram
  - 机制：教师可设每题答题时间、题目乱序（每题变体不同）、结束后显示答案；结果进入 My results 供教师查看
  - 机制：模板可一键切换且保留内容；可嵌入图片与音频；免费账号限制 5 个活动（检索摘要）
  - 机制：反馈靠即时的对/错判定与角色化动画呈现（地鼠、气球、转盘、迷宫、飞机），核心是「同一认知任务换操作隐喻」
  - 备注：官方 Help Center 与 wordwall.net/templates 抓取均 403，模板说明以 Sîrghi 论文附录（逐条对照 Wordwall 官方措辞）为准；Gameshow quiz 救场/奖励回合、免费活动数来自该论文与检索摘要。
- **Baamboozle**（https://reemo.site/sites/baamboozle）：零设备课堂团队抢答：教师一台电脑投屏编号格子，学生口头抢答，教师点 Check → Okay/Oops 手动判分。
  - 机制：格子 + 隐藏事件：Classic 模式下每格除题目外随机藏 Power-up（翻倍、交换分数、偷 5/10/15/20 分、移到第一、−50 分、不得分、重置等）；Questions Only 关闭全部道具
  - 机制：Classic Jr 为低龄提供更温和的道具；Plus 解锁井字棋、记忆、四子连珠、宾果、蛇梯棋、足球等棋盘模式
  - 机制：约 24 题；免费 4 队 / Plus 8 队（35–40 人班会被分成 9–10 人一队）；典型 10–20 分钟（实测案例 15 分钟）
  - 机制：主题图标替换数字格子；每格题目可设不同分值；「最后才知道赢家」的悬念来自隐藏事件
  - 备注：对帧演工坊的启示是「零设备 + 教师主持 + 格子悬念」；缺点是只有队伍分、无个人学情、不能导出，负向道具可能打击弱队。题量、Classic Jr、偷分档位依据检索摘要；baamboozle.com 抓取失败（TLS 断开）；15 分钟案例来自 XJTLU 项目文章。
- **希沃白板 课堂活动（EasiNote 5）**（https://help.seewo.com/easinote）：国内一体机装机率极高的备课授课软件，内置 10 类「课堂活动」小游戏模板，另配蒙层、计时器、抽选题、随机点名、抢答与元素动画系统。
  - 机制：10 类活动（官方说明书）：趣味分类、超级分类、知识配对、选词填空、分组竞争、判断对错、趣味选择、记忆卡片、知识排序、球球拼词；每类多套视觉模板（梦幻岛屿、奇幻森林、古风雅韵、天空之城、海上日出、拔河比赛等）并附「制作秘籍」
  - 机制：趣味分类把知识点做成小动物拖进对应容器；可选经典模式 / 竞争模式（竞争模式有积分排行，适合多组竞争）
  - 机制：课堂活动属性面板：一键换模板、换背景样式/颜色、编辑元素、开关「动画音效」
  - 机制：辅助工具：蒙层（备课时隐藏元素，授课时用橡皮擦擦除揭示）、计时器（默认倒计时 5 分钟，+/− 调节，可全屏）、抽选题（设定抽选人数随机抽人）
  - 机制：动画系统：页面转场动画（可「应用到全部页」）；元素动画分 出现（多种效果，可设延时/时长/方向/音效）、动作（直线或自定义轨迹，可设时长/延时/强度/音效）、消失（5 种效果）
  - 备注：最贴近帧演工坊「编辑器 + 课堂投影」形态的国产对照：模板、元素、动画、音效全在属性面板内闭环。一线教师建议题量 5–8 题、单次 ≤5 分钟、游戏后做知识总结（检索摘要）。来源：希沃白板5 使用说明书 2024 PDF（help.seewo.com/easinote 提供）+ i.yce21 课件制作讲义 + ZOL 教程。
- **101 教育 PPT**（https://ppt.ndhy.com/m/n/whiteBook.shtml）：覆盖备授课与互动课堂的国产教学软件（移动控屏、花名册、抢答、互动习题、AI 助教）；截至 2020-01-31 累计装机 739 万。
  - 机制：互动习题：单选、多选、判断、投票、拼图、文本选择、魔方盒、字谜游戏、选词填空；官方教学案例另提连连看、猜词游戏、记忆卡片
  - 机制：互动课堂：花名册、抢答、随机点名、随机组队、课堂评价、发送任务、截图发题、学生工具箱；学生用手机/平板/电脑答题，要求同网
  - 机制：表扬动画：气球、点赞、比心，点击即在幻灯片上触发动画；另有放大镜、黑板、聚光灯、计时器等课堂工具
  - 机制：学科工具与动画资源：天平、掷骰子、摸球、模拟时钟、排水法、波的叠加、光的偏振等演示动画；部分动画支持快进/暂停、开闭字幕、角色扮演
  - 机制：实时答题统计以柱状图/饼图展示；极速版插入互动练习 6 步（选题型 → 填题与选项 → 设正确答案和分值 → 调显示样式和动画效果 → 确定）
  - 备注：101 的强项是「课堂工具 + 动画资源 + 实时统计」，不是玩法外框；对帧演工坊的启示是「分值/统计」应成为题目的原生属性，而非事后补。来源：101 白皮书、官方英语课堂案例、360 宝库极速版教程。
- **万彩动画大师（Animiz）**（https://www.animiz.cn/）：桌面端 MG 动画/微课制作软件，主打「一页一场景」与时间轴 + 创意镜头。
  - 机制：官方：无限画布 + 创意镜头（自由推拉摇移）、清晰直观的时间轴、2000+ 模板、30000+ 素材、2000+ 动画效果（分运动/文字/转场三类）、动态角色库、粒子和 3D 效果一键导入；280 万+ 注册用户；Win/Mac + 微信小程序 + 在线 AI 生成动画
  - 机制：教研文章：一页为一场景，时间轴与多轨道类似 Camtasia，镜头推拉缩放类似 Focusky；需注意人物出场顺序，操作难度高于 PPT 与优芽
  - 机制：官网未列出交互、分支、触发或试题能力 → 本质是视频化动画而非互动课件
  - 备注：动画表现力上限的参照（镜头、轨道、角色、粒子），但没有答题/分支/反馈闭环——正说明「动画强 ≠ 互动强」，帧演工坊应把镜头语法接在互动闭环里用。来源：animiz.cn、中小学数字化教学 2021(4)。
- **优芽互动电影**（https://zxxszhjx.pep.com.cn/ebook/20210400/files/basic-html/page95.html）：网页端情境动画制作平台（拖拽式，场景 + 角色 + 动作/表情/对话），以「游戏试题」嵌入微课。
  - 机制：可嵌入游戏试题（选择题、填空题）强化课堂互动
  - 机制：创建方式分空白、模块、剧本、PPT 四种；配自动配音（效果一般）
  - 机制：角色与场景风格较多但可定制性有限，场景相对固定
  - 备注：属「动画 + 简单试题」路线。与万彩（纯动画）、101（工具+习题+统计）构成国内三档定位；官网 yoya.com 仅能确认品牌与动画产品线。来源：中小学数字化教学 2021(4) 第 95 页、focusky 博客、yoya.com。

### 3.2 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件）

#### 关键发现

- **反馈必须在 100ms 内落到第一像素：Duolingo 实测 CHECK→变色 27–29ms、音效 14–15ms、DOM 12ms**：ux-audit 2026-10-08 用 pointerup + rAF + CDP 录屏测量 Duolingo Web（n=21 次 CHECK、18 次选项点按、26 次 CONTINUE）：选项点按首像素中位 20ms（14–33）、音效 9ms（5–19）；CHECK→结果首像素 29ms（23–41）、DOM 12ms（7–20）、音效 15ms（10–22）；CONTINUE→下一题 34ms；配对第二下 90ms（偏慢）；退出确认 bottom sheet 是 81ms（唯一未能达到 ≤85ms）。走查自定阈值：视觉 ≤85ms、声音 ≤70ms。帧演工坊当前的 quizView/matchingView 只有静态 statusText + 颜色变化，无动画与音效，这是与“像游戏”差距最大的一处（src/runtime/quizView.ts、matchingView.ts）。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md）
- **一次正确 = 5 通道同时开火，一节完美课 25–30 个奖励节拍**：实测 Duolingo 答对同时触发：绿卡变色（~29ms）、绿横幅 clip-path 上滑 400ms ease、进度条 width 400ms ease + 高光、200ms 过冲 pop（cubic-bezier(.35,1.8,.35,.83)）、卡片 sparkle、一条固定正确 mp3、9 变体表扬文案轮换（Great job! / Nice! / Good job! / Nicely done! / Correct! / Excellent! / Amazing! / Awesome! / Great!）。12 题完美课约 30 个课内 beat（每 5–10 秒一次小情绪收益）；12–14 题/课，机器配速 77–164 秒（真人 3–5 分钟）；对照：Duolingo 要求短课“每天 5–10 分钟完成一课”。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://www.uisdc.com/duolinguo）
- **连击是课内微连胜，也是“最响反馈”的塔尖：2 连对起显示，5/10 连对全屏彩蛋**：第 2 个连对起顶部出现 “N IN A ROW” 标签（实测观察到 2…11）；第 5 连对起进度条由绿转橙黄；第 5 和第 10 连对触发全屏 interstitial（“Cool! 5 in a row!” / “Outstanding! 10 in a row!”），角色滑入、实测约 0.7s 结束。重要细节：实测连击 interstitial 本身是静音的，走查者一度误把下一题语音当连击音。设计原则是“最响的反馈只留给最稀有的事件”——所有交互同样 juicy 反而变成噪音。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md）
- **失败有自己的 juice，且与成功在音画上必须“不可混淆”**：答错：红横幅显示正确答案（“Correct solution: agua”）+ 独立错误音（下行音，扫兴但不刺耳）+ 扣 1 心（500ms 心跳脉冲）+ 错题在课末以 “Let's review the exercises you missed!” 重排并带 PREVIOUS MISTAKE 标签；首次答错弹窗解释规则；心归零弹“免费补满”。走查 40/40 次正确 CHECK 播放同一 mp3——音效固定、绝不随机。另有原则：“失败也是一个时刻，只是更柔和的时刻，不是死胡同”。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md）
- **角色靠“模块化 + 状态机”而非逐帧：8 头 × 8 身 = 64+ 组合，整包 <1MB，10 角色 20+ 口型覆盖 40+ 语言**：Duolingo 有 10 个 World Characters，每个 20+ 口型 viseme，覆盖 40+ 语言 / 100+ 课程，用 Rive 状态机驱动（单个运行时文件 + 时序数据，远小于视频）。Lily 视频通话案例：8 个头部动画 × 8 个身体动画动态组合出 64+ 中性待机变化以避免重复；nested artboards 让头/身独立；event-triggered 表情；最终 .riv <1MB。每个角色都有各自的答对奖励动画，课中还有奖励连续答对的 interstitial 动画。角色设计 18 个月，Duo 由 4 个主构件（简单造型、大眼睛、独特体型、分离的脚）统一。（来源：https://blog.duolingo.com/world-character-visemes/ , https://framer.rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life , https://blog.duolingo.com/building-character/）
- **结算页 = 单一 CTA + 数字滚动 + 分层揭示：全屏 #58CC02、Duo 280pt、8–12 片彩纸 1.2s**：流程：三点 loading（1200ms 循环）→ 结算屏在 656–1858ms 出现，号角与角色动画同帧；三张统计卡（Total XP / Speedy / Great）依次滑入并数字滚动，starburst 旋转，Claim XP 按钮最后滑入。社区逆向规格：绿色全屏 #58CC02、Duo 280pt、“LESSON COMPLETE!” 28pt、3 张卡 300ms 交叉淡入、Duo 500ms 弹簧上滑、XP 环 800ms ease-out 且每 25% 一次触感、彩纸 1.2s。审计发现首次结算链 9 次点按 / 22 秒，后续课 3–4 次；建议压到 4 拍且可跳过。（来源：https://60fps.design/shots/duolingo-lesson-complete-state , https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md）
- **连胜里程碑走“游戏 power-up 变身”路线：火焰→凤凰，多轮 rough animation 专调 rhythm & energy**：里程碑设在 1 周 / 1 月 / 100 天 / 365 天；因“保持火焰不灭”的成语跨文化不通，改成 Duo 变身凤凰（跨文化通用、呼应旗帜/纹章上的鸟），把里程碑当作视频游戏里的 power-up。团队做了多轮 rough animation 专门实验“rhythm and energy”再细化；旧版“Duo 举数字气球”因“可爱但不够有庆祝感”被弃。上线后 iOS/Android 上更多人保持连胜（官方无数字）；第三方汇总：新连胜动画让新用户 D7 +1.7%，7 日连胜者次日回访 2.4×、完成课程 3.6×。（来源：https://blog.duolingo.com/streak-milestone-design-animation/ , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/habit-wellness.md , https://raw.githubusercontent.com/ioannis100/ux-audit/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/dopamine/apps-in-practice.md）
- **学习路径（Path）是“最成功机制”，但开场是反例：11 屏 onboarding、19 次点按、81 秒才到第一道正确题**：路径：节点 80pt 圆（当前 96pt）、纵向 ~96pt、±60pt 波浪偏移；返回路径时节点环 1500ms ease 填充，出现 START 气泡 + 宝箱，桌面临近提示 +10 XP；XP 前置告知“本单元可得 XX 经验”。负面：首次进入需 11 个 onboarding 屏、19 次点按、81 秒（快进 36 秒）才到第一次正确；首次结算链 9 次点按；第一课还插了 ≥4.06s 无按钮的“分数解锁”死段。5–15 分钟课堂必须砍掉这些。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md , https://raw.githubusercontent.com/ioannis100/ux-audit/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/dopamine/apps-in-practice.md）
- **实验方法论：3 年 2000+ 实验、每周数百并行；假设先行、臂设计编码真实决策、学习指标当护栏**：实验平台强制四项：目的、臂的数量与结构、谁可见、预期结果；模板化指标 + 通用指标（“绝不上线损害学习体验的实验”）；渐进放量，坏实验暂停修复而非当结论。案例：桌面 Leaderboards 与 Friends 冲突，于是跑两个变体臂（Friends 留在侧栏 vs 移到个人页）；iOS Leaderboards 同时提升 started/completed lessons 才全量；Plus 离线广告虽增收，但留存与 DAU 下滑 → 直接否决。学习实验用前后测：专门语法课 36%→86%（+50 点）vs 对照 40%→54%（+14 点）。（来源：https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time/ , https://blog.duolingo.com/how-duolingo-works-with-learners/）
- **性能实验用“转化率”而非毫秒做目标：安卓 2024 年 200+ A/B，app open 转化 91%→94.7%、5 秒以上启动 39%→8%**：Duolingo 把“关键步骤完成率（app open / session start / session end）”作为性能目标，并把 app open conversion 升为公司级护栏指标，防止其他实验悄悄回退。成果：入门机 app open 转化 91%→94.7%；等待 5 秒以上启动 39%→8%；延迟广告库初始化省 ~1.5s、每天约少 2 万人放弃；站点可用性检查非阻塞让启动快 15%；“会话结束页先展示”让感知延迟降 60%+；排行榜/任务刷新延后 5 秒反而改善 session start 与 DAU。对帧演工坊：应测“首屏可交互时间 + 答完第一题比例 + 整课完成率”，而不是仅测毫秒。（来源：https://blog.duolingo.com/android-app-performance/）
- **长期留存靠“低门槛 + 可恢复”的机制；奖励/习惯类 A/B 有公开数字可参照**：把 streak 与每日 XP 目标拆开（一课即可保 streak）：D14 +3.3%、DAU +1%、新用户 +19%、7+ 天连胜者 +40%；2 次可装备 Streak Freeze：日活 +0.38%；Streak Wager：D7 +14%；成就徽章 DAU +2.4%；好友 +116%；排行榜学习时长 +17%；通知红点 DAU +6%（约 20 分钟工作量）；“Hi, it's Duo” 推送 DAU +5%（距上次会话 23.5 小时）；成长型思维文案 D14 +7.2%，优于“你真棒”式夸奖。4 年约 600 个 streak 实验、成功率 ~50%；把 streak 降到一题反而没提升。（来源：https://raw.githubusercontent.com/ioannis100/ux-audit/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/dopamine/apps-in-practice.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/habit-wellness.md）
- **设计克制与无障碍：删掉“不传递信号的装饰”，Duolingo Web 无障碍仅 4/10**：2026 核心 tabs 改版删掉占位性装饰插画（“占空间却不传达任何有用信息”）、去多余容器、字体层级压到最少样式；原则：“一致性必须服务目的、简化必须保留清晰、craft 让学习‘感觉’更好”。无障碍走查（5 轮复核）6 个 P1：缺 :focus-visible、无 role="status" 播报对错、XP/连胜数字不可读、深浅主题标签对比错误、禁缩放、退出 X/返回/爱心无可访问名称；总分 7.1/10（Clarity 7, Feel 8, Pull 8, Trust 7, Craft 8, Performance 6, Content 7, Accessibility 4）。另有 25–30 个奖励节拍/课的密度可作为“不冷场”的量化参考。（来源：https://blog.duolingo.com/core-tabs-redesign/ , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md）
- **“奖励要提前命名”与“空场”是审计指出的两个高频缺口**：走查发现 Duolingo 课内“下一个奖励被命名”只算部分通过（连击阈值与课末 XP 没有提前告知）；积分/宝箱步骤只有视觉没有文字命名（gem 步甚至失败项）；结算后奖励链过长。对课件设计的启发：在每道题旁提前告诉学生“再连对 2 题触发彩蛋”“本关奖励是什么”，并消灭超过 4 秒的无操作停留（Duolingo 那次 ≥4.06s 的分数解锁段被点名）。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md）

#### 代表案例

- **答题即时反馈栈（Correct / Wrong Feedback Stack）**：Duolingo 每道题点 CHECK 后的瞬时反馈层：视觉、动画、进度、音效、文案五个通道在同一帧内同时开火，用户感到“一按就有反应”。
  - 机制：变色先行：正确/错误卡片在 27–29ms 内完成变色（DOM 变化 12ms，首像素 29ms）
  - 机制：音效 14–15ms 起播，正确音 40/40 次完全相同；错误音单独一条（下行、不刺耳）
  - 机制：横幅 clip-path 上滑 400ms ease + 进度条 width 400ms ease + 200ms 过冲 pop（cubic-bezier(.35,1.8,.35,.83)）+ 卡片 sparkle
  - 机制：表扬文案 9 变体轮换：Great job! / Nice! / Good job! / Nicely done! / Correct! / Excellent! / Amazing! / Awesome! / Great!
  - 机制：错误时显示正确答案并扣 1 心（500ms 心跳脉冲），错题在课末重排
  - 备注：数据来自 ux-audit 2026-10-08 的 Duolingo Web 走查（n=21 次 CHECK）。关键阈值：视觉 ≤85ms、声音 ≤70ms。帧演工坊目前 quizView/matchingView 只有静态 statusText + 颜色，没有动效与音效。
- **连击（Combo）与 5 / 10 连击彩蛋**：课内连续答对计数，把一段连续正确变成不断升温的“小高潮”，并在 5 / 10 连对时给一次全屏奖励。
  - 机制：第 2 连对起顶部出现 “N IN A ROW” 标签（实测观察到 2…11）
  - 机制：第 5 连对起进度条由绿转橙黄
  - 机制：第 5 和第 10 连对触发全屏 interstitial（“Cool! 5 in a row!” / “Outstanding! 10 in a row!”），角色滑入，实测约 0.7s 结束
  - 机制：实测 combo interstitial 本身静音（避免叠音），连对音效来自后续题面
  - 备注：这是反馈金字塔塔尖：最响的反馈留给最稀有事件。课堂版不要每连对都放全屏——会打断读题、拖慢 5–15 分钟课时；可缩为 3/6 阈值。
- **生命值爱心（Hearts）与错题回收**：5 颗心＝课内容错额度：错一题扣一颗（500ms 心跳脉冲），心归零弹免费补满；错题不浪费，课末集中复习。
  - 机制：心 −1：500ms 脉冲 + 错误音 + 红横幅显示正确答案
  - 机制：首次错误弹窗解释规则（“Each mistake costs 1 heart!”）
  - 机制：心归零 → 免费补满 modal（无付费墙）
  - 机制：错题在课末以 “Let's review the exercises you missed!” 重排，带 PREVIOUS MISTAKE 标签
  - 机制：商店：补心 350 宝石、连胜保护 200 宝石（货币化压力点）
  - 备注：研究指出失心会引发挫败（FSU 小样本 7 人中有人因失心/广告/等 24 小时恢复而沮丧）。课堂场景应去货币化、去惩罚，只保留“错题回收”这个真正有学习价值的部分。
- **课末结算页 Lesson Complete**：把一节课的收获压缩成一次 1–2 秒的仪式化总结：角色 + 3 个数字 + 唯一按钮。
  - 机制：过场：三点 loading（1200ms 循环）→ 号角与角色动画同帧出现，实测 656–1858ms 才切到结算屏
  - 机制：三张统计卡（TOTAL XP / Speedy / Great）依次滑入、数字滚动、starburst 旋转
  - 机制：全屏 #58CC02、Duo 280pt、“LESSON COMPLETE!” 28pt、“+10 XP” 22pt 发光、8–12 片彩纸/1.2s
  - 机制：时序：300ms 交叉淡入、500ms 弹簧上滑、800ms XP 环 ease-out（每 25% 一次触感）
  - 机制：唯一 CTA：“Claim XP”/ CONTINUE 最后滑入
  - 备注：ux-audit 观察到首次结算链 9 次点按 / 22 秒，后续课 3–4 次；建议压到 4 个节拍且可跳过。另外“下一个奖励是什么”在课内未命名（仅部分通过）。
- **连胜里程碑：从火苗到凤凰（power-up 叙事）**：把连续天数做成可升级的视觉资产：1 周 / 1 月 / 100 天 / 365 天各一次“角色变身”，以视频游戏 power-up 的思路替代静态插画。
  - 机制：里程碑触发：7 天 / 30 天 / 100 天 / 365 天
  - 机制：变身叙事：Duo 物理变形为凤凰（通用性优于“保持火焰不灭”的成语）
  - 机制：多轮 rough animation 专门调“rhythm and energy”
  - 机制：次数驱动换色与升级：火焰随天数增长变色，30 天升级；可分享的里程碑卡片
  - 机制：配套：连胜保护道具、开局送 2 次免费保护
  - 备注：官方只说 iOS/Android 上“更多人保持连胜”，无公开数字；第三方汇总称新连胜动画让新用户 D7 +1.7%。对课堂：迁移成“单元/关卡里程碑”，不是跨天签到。
- **角色系统：10 个 World Characters + Rive 状态机**：把角色反应做成可组合的模块，而不是给每个反应单独做动画：少量资产 × 状态机 = 大量组合。
  - 机制：10 个角色、每角色 20+ 口型 viseme，覆盖 40+ 语言、100+ 课程
  - 机制：8 个头部动画 × 8 个身体动画 = 64+ 中性待机变化（Lily AI 通话案例）
  - 机制：nested artboards 让头、身独立运动；event-triggered 表情；AI 响应与动画同步
  - 机制：每个角色答对时有专属奖励动画；课中 interstitial 奖励连续答对
  - 机制：待机：眨眼、点头、挑眉；整包 .riv <1MB
  - 备注：Rive 是 Duolingo 的选择但不是唯一解：帧演工坊在 PixiJS 里用 sprite 分层 + 状态机可达到同样效果，关键是模块化与事件驱动，而不是序列帧。
- **学习路径与开场：Path 节点 + 11 屏 onboarding（正反两面）**：首页把课程组织成可视化学习路径（节点、当前节点放大、波浪偏移、进度环），以及开课前那套被审计点名的超长 onboarding。
  - 机制：节点 80pt 圆（当前 96pt），纵向 ~96pt、±60pt 波浪偏移
  - 机制：返回路径时节点环 1500ms ease 填充；出现 START 气泡 + 宝箱；桌面提示 +10 XP
  - 机制：XP 前置告知：“本单元可得 XX 经验”；结算后再提示“复习再得 XX 经验”
  - 机制：反例：11 个 onboarding 屏、19 次点按、81 秒才到第一道正确题（快进也要 36 秒）
  - 备注：Duolingo 增长负责人称 home path 是“可能最成功的机制”（无公开数字），但 2022 年大改版曾遭用户反弹。5–15 分钟课堂绝不能照搬开场长度，只借“进度可见 + 路径可预期 + 下一奖励命名”。
- **实验平台与护栏指标（Test everything）**：Duolingo 内部统一实验平台：每个实验强制填写目的、实验臂、谁可见、预期结果；模板化指标 + 通用护栏；渐进放量。
  - 机制：规模：3 年 2000+ 实验，每周数百个并行；2024 年安卓性能 200+ A/B
  - 机制：臂的设计要编码真实决策：桌面 Leaderboards 试了“Friends 放侧栏”与“放个人页”两个变体
  - 机制：假设先行 + 成功/失败基线；每晚自动报告
  - 机制：护栏：“绝不上线损害学习体验的实验”；Plus 离线广告虽增收但伤留存/DAU → 否决
  - 机制：以转化率而非毫秒为目标；app open 转化 91%→94.7%，5 秒以上启动 39%→8%，并把 app open conversion 升为公司级护栏
  - 备注：对帧演工坊的迁移：把“答完第一题比例 / 整课完成率 / 正确率提升”作为主指标与护栏，导出 HTML 加轻量本地统计，按班级分桶做 2–3 臂对照。
- **设计克制：核心 tabs 改版删掉装饰**：2026 年 Duolingo 核心 tabs 视觉改版：删掉不传递信息的装饰插画、去容器、精简字体层级。
  - 机制：原则：一致性要服务目的；简化必须保留清晰；craft 让学习“感觉”变好
  - 机制：删掉大型纯色插画头图（“占空间却不传递信息”），改用留白分组
  - 机制：字体层级压到“最少样式”
  - 备注：直接对应“像看 PPT”的观感：动画和装饰若只填满画面而不传达状态/因果，就是噪音。

### 3.3 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究）

#### 关键发现

- **任天堂界面动效的取舍标准：反馈、连接、表达，三者皆不满足即删**：对《集合啦！动物森友会》的逐帧拆解把界面动效归为三目的：反馈（选中/按下两态）、连接（转场）、表达（用快慢传递情绪与世界观）。它反对「把图标整体放大一定比例或整体循环浮动」，而是拆开元素让各部件有不同运动方式，用有弹性的缓动曲线、圆润图形与柔和色彩来避免生硬。转场按「有没有图形起点」分三式：扩大式（主图形自中心膨胀铺满全屏，原图标渐出、控件渐次出现）、刷入式（自下而上波浪遮罩）、渐入式（只变透明度，用于只有轮廓图标的硬件按钮切换）。（来源：https://www.gameres.com/forum/t/889193）
- **Material Motion 四类转场有可直接采用的默认时长、阈值与弹簧参数**：Material Components Android 源码级默认值：container transform 进入 300ms（motionDurationLong1）、退出 250ms（motionDurationMedium2），standard 缓动 cubic-bezier(0.4, 0, 0.2, 1)，遮罩 #52000000（32% 黑）；shared axis 300ms；fade through 300ms；fade 进入 150ms、退出 75ms。container transform 阈值区间：fade 0.0–0.25（返回 0.6–0.9）、scale 0.0–1.0、shape mask 0.0–0.75（返回 0.3–0.9）。M3 时长 token 共 16 档：short1 50ms → extraLong4 1000ms；M3 Expressive 弹簧 token：spatial 阻尼比 0.9 / 刚度 700（fast 1400、slow 300），effects 阻尼比 1.0 / 刚度 1600（fast 3800、slow 800）——即位移类允许轻微回弹，透明度与颜色类不回弹。（来源：https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md , https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt , https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html）
- **Duolingo 的时长分层与「回弹只授权给庆祝」**：社区整理的 Duolingo 动效 token：fast 150ms（按钮按压/悬停）、standard 250ms（页面切换、反馈条滑出、选项选中）、celebrate 400–600ms（XP 数字滚动、进度填充、成功揭示）、confetti 800ms+；缓动 ease-enter (0,0,0.2,1)、ease-exit (0.4,0,1,1)、ease-standard (0.4,0,0.2,1)、ease-bounce (0.34,1.56,0.64,1)，且 bounce「只在庆祝语境被授权，别处会显得不严肃」。标志性按压是按钮下压 4px、底部厚边收拢（150ms），松手弹回。另一份社区整理强调微交互 200–300ms 黄金带（<100ms 像故障、>400ms 像延迟），默认用弹簧而非 ease，用户触发的动效禁用线性。注意：Duolingo 没有公开的官方设计系统站点，这些数值来自社区仓库，应作参考而非权威。（来源：https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md , https://cdn.jsdelivr.net/gh/HKTITAN/duolingo@main/skills/duo-design/references/juicy-motion.md）
- **Apple HIG：动效要短、准、可取消、可关掉，且不能是唯一反馈通道**：HIG Motion 明确：动效要有目的、不能只靠动效传达重要信息（需辅以触觉与声音）；反馈动效应遵循手势与预期、追求简洁精准；应用中避免给高频交互叠加动效；「让用户可取消动效」——不要让人等动画播完才能操作；游戏建议默认维持 30–60fps 的顺畅体验。visionOS 部分提醒：避免视野边缘的运动，避免约 0.2Hz 的持续振荡（易引起不适），需要换位置时先淡出再淡入，避免让人持续旋转世界。（来源：https://developer.apple.com/design/human-interface-guidelines/motion）
- **游戏手感实证：冲击类特效 100–200ms 最优，到 400ms 反而失效**：DiGRA Japan 2026 配对比较实验（5 条件：震屏、hitstop、慢动作及两种组合）发现 0.1–0.2s 时组合条件显著优于任一单独条件（加性效应），慢动作与 hitstop 的差异被「遮蔽」；到 0.4s 两种增益都消失，组合条件退化到与单独震屏持平。ACM 2025 用户调参研究（N=16 调参 + N=116 验证，检索摘要）报告 hitstop 平均偏好约 0.126s，蓄力攻击约需 1.7 倍强度，个体差异达 6 倍，应给预设档位与调节；Royal Society Open Science 2026（检索摘要）显示输入到命中延迟 0→600→1200ms 时控制感（SoA）从 7.76 降到 4.74。工程参考：常规提示震屏 2–4px（1080p）、上限 12px、持续 100–300ms 衰减、旋转 ≤1°、HUD 不跟着抖；Smash 类 hitstop 约 8 帧（133ms）～12 帧（200ms），上限 30 帧。（来源：https://www.jstage.jst.go.jp/article/digrajprocsummer/2026/0/2026_11/_article/-char/en , https://dl.acm.org/doi/pdf/10.1145/3772363.3798911 , https://trs.silverchair.com/rsos/article-pdf/doi/10.1098/rsos.251930/6123304/rsos.251930.pdf , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **Disney 12 原则已有可配置的 UI 数值：预备动作 100–200ms、入场比退场长 30–50%**：社区 UI 改编版给出具体数：预备动作 100–200ms、幅度为主线动作的 10–20%（按钮先缩约 3%、卡片先反向移动 5–10px），<150ms 的微反馈省略；子元素落后父元素 50–150ms，尾部元素停止时间错开 100–200ms；入场比退场长 30–50%，入场 ease-out、退场 ease-in、屏内状态变化 ease-in-out、环境循环 sine；线性只用于旋转、进度条、计时器；挤压拉伸约 [1.2, 0.8] / [0.85, 1.15]，冲击 2–4 帧（30–65ms）、恢复 4–8 帧（65–130ms）；分层舞台把背景降到 40–60% 不透明度、主角晚 100–200ms 入场；弧线路径中点垂直偏移 10–20px；次级动作幅度 30–50% 且晚 50–100ms；过冲 10–30%、旋转 ±5–15°。另一份游戏动画表：按钮 100ms ease-out、菜单切换 200ms ease-out、成就弹出 500ms spring、卡片翻转 300ms ease-in-out、胜利演出 1000–2000ms。（来源：https://cdn.jsdelivr.net/gh/aiskillstore/marketplace@922a3a85d3a701145f13f315c8c111cc4fba15a6/skills/lottiefiles/motion-design/director/disney-principles.md , https://github.com/dylantarre/animation-principles/blob/main/docs/08-by-industry/gaming-entertainment.md）
- **庆祝与结算的规则重点在「频率与可读性」，不只是视觉强度**：Screens Design 总结：只有首次成功才播完整庆祝，后续成功保留同一确认页但去掉完整动画；不可串联两个全屏庆祝；庆祝必须在写入/确认之后触发；撤销后应抑制庆祝；必须支持 reduced-motion；关掉声音与动效时成功仍要可读；彩纸播放时不要求精确点击；用稳定的完成 key 去重（重试、恢复、返回都不得重播）。一份社区彩纸运动规格给出可复用数：数字滚动 0.3–2.6s（easeOutQuart，前 1/3 时间跑完 2/3 数值）；彩纸/冲击环比数字落定提前 0.04s（约 5 帧）抢拍——0–0.02s 像同时，超过 0.08s 像脱节；彩纸 52 片（<30 显稀、>80 遮数字），重力 900–1420、初速 vx 150–450、vy −230 至 −450、自旋 ±750°、单片错峰 ≤0.06s、总长 4.6s。（来源：https://screensdesign.com/articles/mobile-app-celebration-screen-examples/ , https://github.com/aiskillstore/marketplace/blob/f108f525068de829cc136d341bda212011761326/skills/threerocks/sweety-handdraw-video/dependencies/omniailab-ai-director/examples/motion/%E9%95%9C%E5%A4%B4%E5%8D%A1/%E6%95%B0%E6%8D%AE/%E8%AE%A1%E6%95%B0%E5%BD%A9%E7%BA%B8.md）
- **视觉引导靠「可达节点高亮」与「加速 + 位置指示」，而不是更多文字**：Monument Valley 在每个可行走面布节点，区分可达/不可达；只有几何转到 snap 位时才重算连接；高亮节点随几何变化而移动，用来抵消触屏误触并指引路线；必要时用小面积颜色差异标出玩家容易忽略的元素。Zelda: Echoes of Wisdom 的回响菜单每步滑动约 0.1s 补间；长按会按加速值把补间时长除以该值，代价是高速与回绕时迷失方位，解法是顶部加位置指示器；把 100+ 图标收成纵向列（约 55 项）或分 5 类分页（36 个/页）可显著减少滚动；环形菜单在 16 项内可用、116 项不可用。（来源：https://www.gamedeveloper.com/design/making-the-impossible-possible-in-i-monument-valley-i- , https://usecaddie.app/s/can-i-fix-zeldas-ui-using-unity）
- **2025 Apple Design Awards 学习类获奖作品：用有意义的微动画消化等待，用多通道反馈加深记忆**：2025 ADA 已不设 Education 单独类别。学习类代表是 Delight and Fun 获奖的 CapWords（拍照转贴纸学单词）：管线为「拍摄 → 去背景 → 确认 → 展示」，用一段「微动画」遮住后台识别耗时，「确认」这一步同时是 UX 缓冲；每张闪卡切换配真实环境录音（撕票、轻敲纸张）帮助记忆，团队把「点图—看动画—获反馈」描述为提升 3 岁以上用户记忆保持的多感官回路。同届其他作品体现共同点：puffies 提供 Reduce Motion、高对比与轮廓专注设置；Art of Fauna 提供配色主题、完整 VoiceOver 与恐惧症豁免设置；PBJ — The Musical 用手工剪纸动画、触感与镜头角度变化。（来源：https://developer.apple.com/design/awards/2025/ , https://developer.apple.com/articles/capwords/）
- **Headspace 把动效当成品牌规范：按帧率分层，并禁止默认缓动**：Headspace Brand Guidelines 给出三条动效原则 Intentional / Energetic / Dynamic；按帧率分层：12fps 用于俏皮、叙事、兴奋的片段，24fps 用于放松、环境与教学（呼吸循环、环境运动），60fps 只用于应用内技术性动效（加载器、Lottie、UI）；文字按层级显现（标题与短语逐词、长句与下三分之一逐行、呼吸练习逐字）；明确反对「懒散漂移」动画、easy ease 或默认缓动设置。此条来自检索摘要，页面正文抓取被截断，引用时请标注。（来源：https://live.standards.site/headspace/motion）

#### 代表案例

- **《集合啦！动物森友会》界面动效系统（任天堂）**（https://www.gameres.com/forum/t/889193）：Switch 社交模拟游戏，其菜单、弹窗与全屏页面切换被设计社区当作「界面动效教科书」逐帧拆解。
  - 机制：三目的取舍：反馈、连接、表达，不满足任意一条即可删
  - 机制：反馈拆元素：图标拆成多个元素各走不同节奏；选中控件右下角有来回运动的小白手；斜条纹横向移动表示选中
  - 机制：转场三式：扩大式（主图形自中央膨胀铺满全屏、原图标渐出、控件渐次出现）、刷入式（自下而上波浪遮罩）、渐入式（仅透明度，对应无图形起点的硬件按钮切换）
  - 机制：气泡弹窗：头顶先出零碎小气泡 → 放大到弹窗底图大小 → 回弹 → 在最大尺寸附近炸出碎气泡并迅速消失
  - 机制：老式动画黑场：不断缩小的圆形镂空遮罩，镂空消失后放大露出新场景（离岛坐飞机时变蓝并加入装饰）
  - 机制：几乎每个界面操作都配专属音效，音画一体
  - 备注：已核实（GameRes 中文拆解）。原文只给了按 30fps 截帧，未提供毫秒数值与曲线参数，需结合 M3/Disney 数值表补齐；它的价值是「转场结构与选择逻辑」，不是参数。
- **《塞尔达传说：智慧的再现》回响（Echoes）菜单（任天堂，GMTK 复刻分析）**（https://usecaddie.app/s/can-i-fix-zeldas-ui-using-unity）：任天堂 2024 年作品，回响以单行横向长列表呈现（后期 120+ 图标），GMTK 用 Unity 复刻并对比五种替代布局。
  - 机制：每步滑动约 0.1s 的 DOTween 补间，避免一帧跳变
  - 机制：长按加速：加速值随按住时长增大，补间时长除以该加速值
  - 机制：首尾回绕（wrap-around）
  - 机制：高速与回绕会丢失方位 → 顶部加位置指示器补救
  - 机制：布局压缩：纵向列 100+ → 约 55 项；5 类分页 36 项/页；环形菜单 16 项内可用、116 项不可用；螺旋菜单由摇杆速度直接控制加速
  - 备注：已核实（usecaddie 转载 GMTK 拆解）。核心教训是「菜单形状决定动效节奏、速度与玩家能注意到什么」，没有放之四海皆准的布局。
- **《纪念碑谷》（ustwo games）**（https://www.gamedeveloper.com/design/making-the-impossible-possible-in-i-monument-valley-i-）：2014 年视错觉解谜游戏，以极简 UI、节点式导航与「可达节点高亮」的视觉引导著称。
  - 机制：可行走面布节点，按深度排序决定遮挡关系
  - 机制：仅在几何到达 snap 位时才重算节点连接；同一位置可放两个节点分别代表梯子与地面
  - 机制：节点分可达/不可达，高亮节点随几何变化而移动，用来补偿触屏精度并引导路线
  - 机制：过关后先出现游戏名，再缓慢过渡到选关页并提示完成与解锁，构成「休息拍」
  - 机制：对话不用气泡，在画面中央缓慢显现；界面采用透明浮层与线性图标，尽量不打断画面
  - 机制：建筑移动、镜头切换、NPC 对话都做成缓慢动画，避免生硬跳转
  - 备注：已核实（Game Developer 采访 tech director Peter Pashley；GameRes 交互设计分析）。前者给工程机制，后者给体验节奏，均未给毫秒数值。
- **CapWords（HappyPlan Tech，2025 Apple Design Award Delight and Fun 获奖）**（https://developer.apple.com/articles/capwords/）：拍照把日常物品抠成可收集动画贴纸的语言学习 App，目标 3 岁以上。
  - 机制：管线：拍摄 → 去背景 → 确认 → 展示；用一段「微动画」遮住后台 AI 识别耗时
  - 机制：「确认」步骤既是用户意图确认，也是买到的技术缓冲时间
  - 机制：每张闪卡切换配真实环境录音（撕票、轻敲纸张），帮助单词记忆
  - 机制：Neural Voice 合成发音 + AVAudioEngine 播放
  - 机制：贴纸收集作为奖励面，闪卡复习形成回路
  - 备注：已核实（Apple Developer 开发者文章与 ADA 2025 获奖页）。文章未给任何动画时长/曲线；可借鉴的是「用有意义的微动画消化等待」的模式。
- **Duolingo 动效规范（社区整理）**（https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md）：全球语言学习 App。Duolingo 没有公开的官方设计系统站点，社区仓库整理了其时长/缓动 token 与微交互规则。
  - 机制：时长 token：fast 150ms / standard 250ms / celebrate 400–600ms / confetti 800ms+ / instant 0ms
  - 机制：缓动 token：enter (0,0,0.2,1)、exit (0.4,0,1,1)、standard (0.4,0,0.2,1)、bounce (0.34,1.56,0.64,1)
  - 机制：标志性按压：按钮下压 4px、厚边收拢（150ms），松手弹回
  - 机制：进度条用 standard 250ms / ease-standard 填充
  - 机制：庆祝序列：XP 滚数 + 徽章/连胜火苗 ease-bounce 放大 + confetti 800ms+
  - 机制：reduced-motion 必做：去掉 confetti 与回弹、时长压向 instant、转简单淡入淡出，但保留庆祝文案
  - 机制：动效与音频作为同一同步单元（Android 端 ABC 用 awaitAll 同时等图标脉冲与音频）
  - 备注：数值来自社区仓库（oh-my-design-cli、HKTITAN/duolingo），非官方规范；duolingo 相关页面经 jsDelivr 抓取核实。引用时应标注可信度。
- **Material 3 / Material Motion 动效体系（Google / Android）**（https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md）：Android 官方动效体系，提供可直接落代码的时长/缓动/弹簧 token 与四种转场模式的默认配置。
  - 机制：16 档时长 token：short 50/100/150/200ms，medium 250/300/350/400ms，long 450/500/550/600ms，extra-long 700/800/900/1000ms
  - 机制：emphasized 与 standard 两套曲线各含 base / decelerate / accelerate
  - 机制：弹簧 token：spatial 阻尼比 0.9、stiffness 700（fast 1400 / slow 300）；effects 阻尼比 1.0、stiffness 1600（fast 3800 / slow 800）
  - 机制：container transform：进入 300ms（motionDurationLong1）、退出 250ms（motionDurationMedium2），standard 缓动；含 fade/scale/shape mask 阈值；遮罩 #52000000（32% 黑）
  - 机制：shared axis 300ms；fade through 300ms；fade 进入 150ms、退出 75ms
  - 备注：以 AOSP 的 MotionTokens.kt 和 material-components-android 的 Motion.md 源码文档为准（均已抓取核实）；m3.material.io 页面为 JS 渲染，抓取只返回标题。
- **Headspace 动效品牌规范**（https://live.standards.site/headspace/motion）：冥想 App 的动效品牌规范（2024 年 9 月版）。
  - 机制：三条原则：Intentional（用层级与节奏控制注意力）、Energetic（敏捷、用速度曲线）、Dynamic（分层构图 + 动画点缀）
  - 机制：按帧率分层：12fps 俏皮/叙事/兴奋，24fps 放松/环境/教学（呼吸循环、环境运动），60fps 只用于应用内技术性动效（加载器、Lottie、UI）
  - 机制：文本显现：标题与短语逐词、长句与下三分之一逐行、呼吸练习逐字
  - 机制：反模式：懒散漂移动画、easy ease 或默认缓动、在 X/Y 轴缩放嘴部
  - 备注：来自检索摘要：页面抓取被截断，只返回标题，数值与原则以搜索摘要为准，落地前建议复核。
- **Apple Human Interface Guidelines — Motion**（https://developer.apple.com/design/human-interface-guidelines/motion）：Apple 平台人机界面指南的动效章节（2025-09-09 更新 Liquid Glass 相关指引）。
  - 机制：purposeful：不做无目的动效；motion optional：不用作唯一信息通道，需同时用触觉与声音
  - 机制：反馈动效应符合手势与预期、简洁精准
  - 机制：应用中避免给高频交互叠加动效
  - 机制：让用户可取消动效：不要让人等动画播完才能操作
  - 机制：游戏默认维持 30–60fps 体验
  - 机制：visionOS：避免视野边缘的运动；避免约 0.2Hz 的持续振荡；换位置用淡出-淡入；避免持续旋转世界
  - 备注：已通过 HIG 的 markdown 源文抓取核实（内容完整）。
- **游戏手感实证：屏幕震动、hitstop、慢动作与输入延迟**（https://www.jstage.jst.go.jp/article/digrajprocsummer/2026/0/2026_11/_article/-char/en）：DiGRA Japan 2026、ACM 2025 与 Royal Society Open Science 2026 三份关于冲击反馈参数的研究。
  - 机制：DiGRA 2026：0.1–0.2s 时组合条件显著高于任一单独条件（加性效应），慢动作与 hitstop 的差异被遮蔽；0.4s 时增益消失，组合条件回落到与单独震屏持平
  - 机制：ACM 2025（检索摘要）：N=16 参数调整 + N=116 玩法验证；hitstop 平均偏好约 0.126s；蓄力攻击约需 1.7× 表现强度；个体差异约 6 倍
  - 机制：RSOS 2026（检索摘要）：输入到命中延迟 0/600/1200ms 时，控制感 SoA 从 7.76 降到 4.74
  - 机制：工程上限：震屏 2–4px（1080p）/ 最大 12px / 100–300ms 衰减 / 旋转 ≤1°；hitstop 约 133–200ms，上限 30 帧；闪光 ≤3 次/秒（WCAG 2.3.1）
  - 备注：DiGRA 摘要页已抓取核实；ACM 与 RSOS 原文 403，数据来自检索摘要（已标注）。
- **《糖豆人》的失败与结算演出（检索摘要级证据）**（https://www.zhihu.com/question/411382847）：多人闯关综艺游戏，以「输得开心」的失败演出与结算舞台著称。
  - 机制：淘汰时豆子被推下台、被柱子从下方顶飞等 Ragdoll 演出，把失败变成笑点
  - 机制：淘汰后有 15–20s 观战期（检索摘要）
  - 机制：开局用约 4–6s 的过场动画教规则
  - 机制：高饱和配色、充气玩具质感、头重脚轻比例，让笨拙跌倒显得「有意为之」
  - 备注：仅来自检索摘要（知乎讨论与对 GDC 2021 Joe Walsh「Designing for Failure」的转述），未取得一手记录，「15–20s」「4–6s」需复核。课堂场景不能照搬长演出。

### 3.4 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单

#### 关键发现

- **去 PPT 感的本质是「操作→可见后果」的闭环，不是给幻灯片加动画**：Genially 官方把交互做成一等公民：Hotspots（任意元素含不可见区域可点）、Tooltips（hover/focus 弹出）、Pop-up 弹窗、show/hide（渐进呈现/切换/聚焦）、Drag & Drop（正确与错误目标各自触发动作）、Paint、Full screen 放大、Scroll to anchor、Web links、Click-to-play audio、Program content 定时触发；同一元素可挂 click 与 hover 两套触发器、多个动作，另有 25+ 转场与可调 delay/duration/speed 的定时动画、confetti/applause 等特效。NN/g 的渐进披露研究：先给必要信息、按需展开可提升可学习性/效率/错误率，但层级超过约 2 层易迷路、多个入口不利。CyL Digital 的 Genially 研讨会（检索摘要）把交互定义为「用户动作 + 可见后果，不是动画，也不是漫无目的的点击」。本地对照：11 套教学模板共 118 页，按源码中 animate( 出现次数约 1811 次（≈15.3 次/页），trigger 覆写 click 仅 34 次、hover 仅 4 次、manual 69 次，其余约 94% 是 enter 自动入场——学生「看」远多于「做」，这是像 PPT 的第一原因。（来源：https://genially.com/features/interactions-and-animations/ , https://www.nngroup.com/articles/progressive-disclosure/ , https://genially.com/de/funktionen/interaktionen-und-animationen-ohne-code/ , https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/）
- **Genially 逃生室/游戏化模板已形成可复用配方：30 分钟时间盒 + 4–5 关 + hub + 重试**：官方社区 deck《Mastering the Digital Escape Room》给出标准步骤：4–6 句情境故事交代地点/事件/任务/紧迫感/时限 → Start 按钮 → 谜题页（答对进下一关，答错进 Try Again 页并带返回按钮）→ 透明热点 + tooltip/弹窗/跳页揭隐藏线索 → 至少 4 个谜题、3 位通关密码 → 最后「You escaped!」页；全程 30 分钟倒计时。ELPD 指南补充：4–5 个任务、每页 2–3 个动画对象为上限、取消默认下一页/上一页、每页都留回菜单的入口、答错给解释 + Try again。Rear Window 案例展示更细的手法：hover→Zoom 表示可用、hover→Wobble 表示锁定；复制的关卡菜单页本身就是进度界面；离屏 Timer（00:01）触发弹窗、字幕错峰入场；数字锁逐位解锁、错位给 tooltip。Zenodo 指南收录 40+ 个 S'CAPE 扩展（DND、GICODE、CHRONOS 等），也说明 Genially 原生缺变量/计分，需要外挂脚本。（来源：https://view.genially.com/6b06d7cfe9800846f4fc4c9f , https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://genially.com/gamification/rear-window/ , https://view.genially.com/6a22feb83d82e17a4a2a67d9 , https://zenodo.org/records/23360184）
- **Prezi 的空间叙事有实证：总览→钻取→回览、层级 ≤3、旋转要克制；反模式多是 PPT 习惯残留**：Hess（2011，RWTH Aachen 硕士论文）分析 2010-07-01 Prezi explore 前 73 篇中筛出的 50 份公开演示：36 份有意义布局、14 份装饰性；有意义布局分 3 类——Topic Area 29、Drama 4、Developing 3；36/50 层级不超过 3 级（4–6 级 12 份、>6 级 2 份）；33/50 使用总览（17 份预看 + 回顾、16 份仅预看、1 份仅回顾）；29/50 把旋转当装饰（常见 90°+ 反向旋转，损害空间认知），仅 3 份有意义；9/50 把矩形框当幻灯片框；5 份路径在主题区内来回跳、5 份缺总览、3 份两者兼有；常见手法是把脚注缩到不可辨认，再在路径中放大揭示。Prezi 官方案例 Mountain Trail：最优 zoom 3 秒、最多 12 个路径步、单图 ≤10MB 建议 4K、8 站约 12 分钟、缓入缓出、前景/背景叠层。Helion360 给出课堂现场版参数：镜头 0.8–1.5 秒、每焦点停留 0.5–1.5 秒、对象入场错峰 0.3–0.5 秒、3–5 个主主题 × 每个 2–4 个子屏、典型 20–30 帧。（来源：https://hci.rwth-aachen.de/publications/hess2011a.pdf , https://prezi.com/page/vUW76cvh3XhoypyqLYTtTK/mastering-the-mountain-trail-zoom , https://helion360.com/blog/dynamic-prezi-presentations-advanced-animation-techniques , https://helion360.com/blog/prezi-style-animation-synchronized-voiceover-upgrade , https://prezi.com/page/ckwzdulwq4jf/narrative-space-mastering-the-prezi-canvas , https://www.tutkit.com/en/text-tutorials/28337-prezi-presentations-design-guide-with-three-practical-examples）
- **Morph 把「翻页」变成「同一对象的连续运动」——帧演工坊正好缺这一环**：微软官方 Morph 指南：Morph 施加在目标页（第二页），上一页与目标页上同类型且同名的「!!名称」对象会被强制配对（Selection Pane 中 Ctrl+A 改名）；!! 对象不会与无前缀对象配对；每个 !!名称 在单页唯一；Effect Options 分 Objects / Words / Characters 三档；图表只做交叉淡化，不做几何 morph；有多个洞的自定义形状无法几何变形；两个形状的编辑点数量与绘制方向要大致一致。官方页未规定时长，实践指南给出共识：默认 2 秒太慢、常规 ~1 秒；小位移 0.5–0.7 秒、大形状 1–1.5 秒、极限 ~2 秒；hover-zoom 用 Mouse Over + 0.3–0.5 秒 Morph；整体转场 0.5–1 秒、不超过 1.5 秒；hubsite365 建议约 1 秒/页且各页一致。帧演工坊现有 13 种页面转场（12 种 + none）全部在 player.ts 里对整页容器（old.root/next.root）做 alpha/position/scale 变换——zoom 仅是整页 0.9→1.0 的淡入；节点 ID 只在页内有效，没有跨页对象配对机制。（来源：https://support.microsoft.com/nb-no/powerpoint/morph-transition-tips-and-tricks , https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://expertslides.com/guides/dynamic-presentations , https://www.hubsite365.com/en-ww/pro-office-365/crm-pages/reveal-timeline-images-in-powerpoint-with-morph-transition-df35a11a-a72d-4fd9-bdf1-42d74b07f13c.htm , https://raw.githubusercontent.com/hugohe3/ppt-master/main/skills/ppt-master/references/animations.md）
- **动效有可验证的预算：每页 2–3 个动画对象、一屏一个主运动、时长与错峰有区间**：ELPD：每页 2–3 个动画对象已是上限；ExpertSlides：「一屏一个运动读起来像电影，三个同时读起来像混乱」，构建动画 0.3–0.7 秒、Morph 最长约 2 秒；awesome-agent-skills 的 PowerPoint 配方：入场 0.3–0.5 秒（Fade 0.3 秒，1 秒被称为 an eternity 并造成空等），新信息应在点击后约 0.3 秒内出现，错峰 0.1 秒（快速铺满）或 0.2 秒步进（需要被感知），循环类 5–10 秒并关闭 Smooth Start/End，非活动元素 30% 不透明度、遮罩约 70%；ppt-master 默认转场 fade 0.4 秒、动效 0.4 秒、stagger 0.2 秒。NN/g：无目的的装饰性动效是可用性测试里的挫败来源，多个同时动画互相削弱，且运动会被周边视觉强制注意。本地对照：11 套教学模板的预设频次 top5 是 riseIn 641、fadeIn 538、zoomIn 266、pop 62、slideInRight 60，几乎全为入场——把「自动播完入场」当默认，正撞上「一屏三运动」的预算红线。（来源：https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://expertslides.com/guides/dynamic-presentations , https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://www.nngroup.com/articles/animation-purpose-ux/ , https://raw.githubusercontent.com/hugohe3/ppt-master/main/skills/ppt-master/references/animations.md）
- **转场要有统一语法；当前每套教学模板混用 9–11 种页面转场**：ExpertSlides 建议整套演示保持一种转场风格（例如全程 Fade 或 Morph），而不是逐页更换；转场 0.5–1 秒、绝不超过 1.5 秒；直通页可用 0.01 秒 Fade + 0 秒自动换片。Hess 的研究同样显示，总览和一致的空间语法帮助观众建立方位感，每页变换语法会破坏它。本地统计：photosynthesis 的 11 页混用 9 种转场（fade×2、slideLeft×3、slideUp、zoom、wipe、circle、cube、blinds），pythagoras 10 种、poemMountainAutumn 11 种、opticsLens 11 种，时长集中在 460–620ms，且全部是整页级转场。对观众来说每翻一页都在换「镜头语法」，这是「像 PPT 转场秀」的直接来源。（来源：https://expertslides.com/guides/dynamic-presentations , https://hci.rwth-aachen.de/publications/hess2011a.pdf , https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md）
- **课堂互动的价值在「实时聚合 + 匿名分享 + 即时反馈」，离线单机需做降级方案**：Nearpod 官方列出 9 类活动：Drag & Drop、Draw It、Open-Ended Question、Quiz、Poll、Collaborate Board、Fill in the Blanks、Matching Pairs、Time to Climb；教师可在 Live 与 Student-Paced 间多次切换（可只对某组或某几页）；Teacher View 实时看所有学生答案，可匿名投屏讲评，可对 Draw It 加贴纸/批注并把批注存入学生报告；课后有 Summary/Activity/Student 报告并可导出 CSV/PDF。官方 PDF 的课堂配方：Collaborate Board 收集观点 → 学生给 Top 5 点赞 → 用 Annotate 在空白表格上逐条做利弊分析；分组 → 分配 Drag & Drop 页 → 切 Student-Paced 限时提交 → 组长讲解。官网引用 2023 年调查（1,025 名教师/教育者）：92% 提升学生参与、87% 学生更能连接内容、87% 改善现场教学体验；课程库 22,000+（8,500 互动课、10,200 互动视频、3,300 游戏与活动）。帧演工坊是离线单文件 HTML 导出，没有多端同步层，需要「教师端计票/答案墙 + 计时 + 结果卡」的降级实现。（来源：https://nearpod.com/formative-assessment , https://nearpod.com/blog/monitoring-student-progress-formative-assessment/ , https://nearpod.com/ , http://www.econedlink.org/wp-content/uploads/2022/06/Nearpod-Updates_-21-22-Academic-Year-1.pdf）
- **效果研究旁证：互动要匹配学习目标——开放题/游戏化强，纯投票弱**：Cogent Education 2025 的沙特初中准实验（检索摘要；原页抓取 403）：使用 quizzes、simulations、collaborative boards、polls 与 live participation，3 周内前测→后测平均 +23 分，约 5.2 个模块、每模块约 13 分钟、每生约 30 次互动，感知评分（理解/趣味/参与）均 >4.1/5（参与 4.20）。Zenodo 的 2015–2025 文献计量：Nearpod 相关研究自 2019 年上升、2024 年达峰，结论集中在参与度与学习成效，STEM 与在线场景更明显；主要障碍是基础设施、数字鸿沟与教师培训。FEMS 2017 的 Ulster 试点（摘要）：poll、drawing tool、open-ended question 学生反馈积极，少数担心校园 Wi-Fi。Pear Deck 官网：2022–23 学年 14.2M 学生使用，97.2% 认同提升参与、96.5% 认同支持主动学习（2021 调查）。但 UP Panamá 的 EFL 研究（检索摘要）里活动参与度排序为开放题 48% > 互动演示 46% > 测验 39% > 游戏 28% > 视频 21% > 协作板 12% > 投票 3%——互动形式不是越花越好。（来源：https://www.tandfonline.com/doi/full/10.1080/2331186X.2025.2580078 , https://zenodo.org/records/15796591 , https://academic.oup.com/femsle/article/364/6/fnx052/3063743 , https://www.peardeck.com/ , https://revistas.up.ac.pa/index.php/centros/article/download/6601/5105/10908）
- **Canva 路线的启示：把「页面时长 + 元素时间 + 模板节拍」做成可继承的默认值**：Canva 帮助中心信息来自检索摘要（原页抓取 403）：只有文字/图片的页面默认 5 秒，含 11 秒视频的页面播 11 秒；时间线可单独设置文字/图片/视频的出现与消失；页面时长用时钟图标改；「应用到全部页面」对演示有效、对视频设计无效；视频速度 0.25x–2x、可循环播放；从视频模板定制时转场与时间保持不变，只替换片段与文字；AI 图生视频固定 5 秒且无声音，每段视频/图片只能选一个 shader 动画。这与帧演工坊现有能力可对接：已有 autoAdvanceSec（每页自动翻页秒数）、旁白 narration、durationMin（模板建议课时），但模板没有「每页目标停留时长 / 节拍预算」元数据，编辑器也不提示「动画总时长 > 停留预算」。（来源：https://www.canva.cn/en/help/adjust-video-playback-cn/ , https://www.canva.com/zh_tw/help/trim-videos/ , https://www.canva.cn/help/image-to-video/）
- **克制与无障碍：动画只做四件事，课堂投影要有降级档**：NN/g 把动画的合法用途归为四类：反馈（确认动作已生效）、状态改变（如铅笔图标变成保存图标）、空间隐喻与导航（层级放大缩小、前进过程滑入）、可供性强化（卡片从底部升起暗示下拉）；装饰性填充、为娱乐而娱乐、同时堆叠多个动画、用闪烁倒计时制造焦虑（dark pattern）都应避免；动画只是补充线索，不能替代可见导航与清晰标签。课堂/投影场景：Helion360 提醒同一字号在全览与深缩放两端都要可读（标题 ≥60pt、正文 28–36pt、细节 ≥18pt），Genially 指南要求测试正确与错误两条路径、手机端与真实用户；帧演工坊需要提供 prefers-reduced-motion / 低配设备自动降级（保留反馈动效，关闭循环粒子，转场压到 200ms fade），以及高对比大字与键盘可达。（来源：https://www.nngroup.com/articles/animation-purpose-ux/ , https://helion360.com/blog/prezi-style-animation-synchronized-voiceover-upgrade , https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://hci.rwth-aachen.de/publications/hess2011a.pdf）
- **功能差距对照：帧演工坊已有 / 缺失（对照 Genially、Prezi、Nearpod、PowerPoint）**：已有：21 类节点（text/shape/image/icon/button/chart/table/progress/hotspot/flipCard/quizChoice/tabs/timer/effect/group/stepper/slider/codeBlock/fillBlank/sortable/matching）；48 个动画预设；13 种页面转场（12 种 + none，默认 fade 420ms）；13 种动作（gotoPage/playAnimation/stopAnimation/show-hide/setVariable/playAudio/stopAudio/openUrl/fullscreen/restart/resetPage/wait/branch）；10 种交互事件（click/doubleClick/hoverEnter/hoverLeave/pressDown/pressUp/pageEnter/pageLeave/keyDown/backgroundClick）；变量与条件分支；旁白与自动翻页；独立 HTML 离线导出；quiz 已有答对/答错文案与「再做一次」。缺失或薄弱：① 跨页对象延续（Morph 等价物）；② 镜头层（zoom-to 节点/区域、总览地图）；③ 持久关卡 hub 与进度（当前闯关只是单页内串联，如 fireSafety 第 10 页四关）；④ 非答题节点的统一「完成→反馈→推进/重试」钩子；⑤ 通用 tooltip / fullscreen 放大；⑥ 系统化可供性提示；⑦ 反馈音效事件库；⑧ 模板级节奏预算与节拍预设；⑨ 课堂实时聚合（需离线降级）；⑩ 跨页配对的编辑器 UI 与校验。（来源：https://genially.com/features/interactions-and-animations/ , https://genially.com/de/funktionen/interaktionen-und-animationen-ohne-code/ , https://prezi.com/page/vUW76cvh3XhoypyqLYTtTK/mastering-the-mountain-trail-zoom , https://www.nngroup.com/articles/progressive-disclosure/ , https://nearpod.com/formative-assessment）

#### 代表案例

- **Genially 互动与动画能力图谱（官方功能页）**（https://genially.com/features/interactions-and-animations/）：网页端互动演示/游戏化内容工具。官方功能页列出 11 类交互、点击/悬停触发器、定时动画、25+ 转场与特效，是「去 PPT 感」所需原子能力的清单。
  - 机制：Hotspots：任意元素（按钮/图片/文字，含不可见屏幕区域）可点击
  - 机制：Tooltips：hover 或键盘 focus 时弹出标签
  - 机制：Pop-up windows（模态/遮罩）+ Click to reveal/hide（渐进呈现、切换可见性、聚焦、游戏化叙事）
  - 机制：Drag & Drop：拖到目标区，正确/错误匹配可各自触发不同动作
  - 机制：Paint 涂画（跨页保留）与 Full screen 放大查看
  - 机制：Scroll to anchor 平滑滚动、Web links（含页内 go-to 跳转）
  - 机制：Click-to-play audio 与 Program content（定时触发动作/解锁活动）
  - 机制：Timed animations：入场/强调/退出，可调 delay、duration、speed；Click-triggered animations 可改变状态/颜色
  - 机制：同一元素可挂 click 和 hover 两套触发器、多个动作
  - 机制：25+ 种页转场；confetti / applause / raindrops 等特效
  - 备注：官方页未公开具体毫秒值；德文版同样列出 delay/duration/speed 三项。属于「零件清单」，模板结构需参考逃生室案例。
- **Genially《Mastering the Digital Escape Room》30 分钟逃生室模板**（https://view.genially.com/6b06d7cfe9800846f4fc4c9f）：Genially 社区/官方风格的教学 deck，演示用模板搭一个 30 分钟逃生室的标准步骤与页面结构。
  - 机制：30 分钟倒计时；至少 4 个谜题（示例：四关 + 找密码 + 解锁出口）
  - 机制：4–6 句场景故事交代地点、事件、任务、紧迫感与时限
  - 机制：欢迎页（标题 + 故事 + 说明 + Start 按钮）→ 谜题页；答对进下一关，答错进 “Try Again” 页 + 返回按钮
  - 机制：透明热点盖在物体上，用 tooltip / 弹窗 / 跳页展示隐藏线索
  - 机制：终点「You escaped!」页显示 3 位通关密码
  - 机制：先自己走通全流程，再找同学 beta 测试，再发布
  - 备注：WebFetch 只拿到文本转录（互动层为 JS 渲染），但结构描述完整；页面另提“1500+ 专业设计”。无分数/排行，进度靠关卡与计时。
- **Genially Rear Window（Hitchcock 主题互动游戏案例）**（https://genially.com/gamification/rear-window/）：Genially 官方 gamification 案例页，拆解一个 9 场景/关卡的悬疑互动游戏（难度从 easy 到 advanced），从找线索到证人陈述。
  - 机制：可供性提示：可用对象 hover→Zoom 弹一下；锁定对象 hover→Wobble 表示不可用
  - 机制：隐藏物搜索：透明 PNG 望远镜放在最上层并开启拖拽，覆盖在场景图上
  - 机制：菜单页 = 进度界面：复制关卡页并挂 Jump-to-page 链接 + Home 按钮
  - 机制：离屏 Timer（设 00:01）触发 Open Window，弹窗内字幕按错峰时间入场
  - 机制：数字锁：点击正确才解锁下一位，错位给 tooltip 提示；最后一位跳页
  - 机制：quiz 结尾页完成后自动跳页；flipcard 做主动回忆；slider 改造成 CCTV 线索轮播
  - 机制：雨声环境音与配乐按页配置；音效与入场动画同时开始；Paint 允许玩家在证据板涂写
  - 备注：官方页未给出毫秒值或计分系统（唯一时间是 00:01 计时器），进度靠“锁定/解锁”和时间闸门。是 affordance 设计的范本。
- **Prezi「Mountain Trail Zoom」——沿山体镜头的空间叙事**（https://prezi.com/page/vUW76cvh3XhoypyqLYTtTK/mastering-the-mountain-trail-zoom）：Prezi 官方案例教程：8 个停靠点、约 12 分钟，镜头沿山体“攀登”，用空间位置表达叙事层级。
  - 机制：最优 zoom 时长 3 秒；用缓动柔化起停
  - 机制：最多 12 个路径步；单图 ≤10MB、建议 4K；8 站约 12 分钟
  - 机制：前景/背景叠层制造纵深；圆形画框标停靠点，隐形画框直接放大到图片细节
  - 机制：主文案放在“山顶”，细节藏在结构里，放大才出现
  - 机制：每步可加轻微旋转营造“登山”；最后检查对齐、节奏、纵深
  - 备注：Prezi 官方口径偏故事化，3 秒对课堂现场讲解偏慢；现场版建议 0.8–1.5 秒（Helion360）。
- **Hess (2011) 对 50 份公开 Prezi 文档的实证分析**（https://hci.rwth-aachen.de/publications/hess2011a.pdf）：RWTH Aachen 硕士论文《Fly: Expressive and Conveying Planar Presentations》中的内容分析：2010-07-01 Prezi explore 前 73 篇中筛出 50 份公开演示。
  - 机制：4 类布局：Topic Area 29、Drama 4、Developing 3、Decorative 14（有意义的共 36/50）
  - 机制：层级：≤3 级 36 份、4–6 级 12 份、>6 级 2 份
  - 机制：总览：33/50 使用——17 份预看 + 回顾、16 份仅预看、1 份仅回顾
  - 机制：旋转：29/50 为装饰性（常见 90°+ 反向），仅 3 份有意义；9/50 把矩形框当幻灯片框
  - 机制：反模式：5 份路径在主题区内来回跳、5 份缺总览、3 份两者兼有
  - 机制：隐藏内容：把脚注缩到不可辨认，路径中放大揭示；几乎全部用缩放聚焦单个元素/图表局部/关键词
  - 备注：2011 年旧版 Prezi 样本，但“总览复位空间认知、结构要有意义、少旋转”的结论对今天的镜头式课件仍适用。
- **PowerPoint Morph + 触发器（微软官方 + 实践指南）**（https://support.microsoft.com/nb-no/powerpoint/morph-transition-tips-and-tricks）：Microsoft 365 / PowerPoint 2019+ 的跨页对象连续运动能力，是“同一对象跨页延续”的工业标准实现。
  - 机制：相邻两页同类型、同名 `!!` 对象配对；Morph 施加在目标页；Selection Pane 里改名
  - 机制：Effect Options：Objects / Words / Characters（逐字重排）
  - 机制：一个对象可同时位移 + 缩放 + 旋转 + 改色 + 裁剪变化
  - 机制：新增对象→淡入，删除对象→淡出；裁剪变化做聚光（只保留局部清晰）
  - 机制：图表不 morph（交叉淡化）；多洞形状、编辑点数量/方向不同的形状会失败
  - 机制：触发器：Trigger → On Click of 某形状；hover-zoom 用 Mouse Over 超链接 + 0.3–0.5 秒 Morph
  - 机制：时长：常规 ~1 秒、小位移 0.5–0.7 秒、大形状 1–1.5 秒、上限 ~2 秒（默认 2 秒太慢）
  - 备注：官方页只讲配对与效果选项、不给时长；时长来自三份实践指南（行业共识，非微软官方规定）。
- **Nearpod 课堂互动闭环（9 类活动 + Live/Student-Paced + Teacher View）**（https://nearpod.com/formative-assessment）：互动课堂交付平台：把内容页与 9 类活动混合，支持 Live 与 Student-Paced 互切，教师端实时看答并投屏讲评。
  - 机制：9 类活动：Drag & Drop、Draw It、Open-Ended Question、Quiz、Poll、Collaborate Board、Fill in the Blanks、Matching Pairs、Time to Climb
  - 机制：Live ↔ Student-Paced 可在同一节课多次切换（可只作用于某组或某几页）
  - 机制：Teacher View：实时看所有学生答案；匿名投屏讲评；对 Draw It 加贴纸/批注并写入报告
  - 机制：Collaborate Board：发帖 + 线程/分类 + 点赞；官方用法：先收集观点，学生给 Top 5 点赞，再用 Annotate 做利弊表
  - 机制：分组活动配方：给各组分配 Drag & Drop 页 → 切 Student-Paced 限时提交 → 组长讲解
  - 机制：课后 Summary / Activity / Student 报告，可导出 CSV / PDF
  - 机制：官网 2023 调查（n=1,025）：92% 提升参与、87% 更好连接内容、87% 改善现场教学；课程库 22,000+
  - 备注：依赖联网与多设备；帧演工坊离线单文件需做“教师计票/答案墙”降级。教育研究结论见 keyFindings 第 8 条。
- **Pear Deck / Canva 时间线（补充对照）**（https://www.peardeck.com/）：Pear Deck 为课堂互动演示（2022–23 学年 14.2M 学生使用）；Canva 为视频/动画模板与时间线（页面时长、元素时间、循环与速度）。
  - 机制：Pear Deck：实时学生回答、on-the-spot checks、Pear Practice 游戏化练习（+15 个百分点）
  - 机制：Canva：纯文字/图片页默认 5 秒；含 11 秒视频的页播 11 秒
  - 机制：Canva：元素级出现/消失时间；页面时长滑块；“应用到全部页面”对演示有效、对视频设计无效
  - 机制：Canva：速度 0.25x–2x、循环播放、模板锁定转场与时间
  - 机制：Canva：AI 图生视频固定 5 秒、无音频；每段视频/图片只能选一个 shader 动画
  - 备注：Canva 数据来自检索摘要（帮助中心抓取 403）；Pear Deck 数据来自官网首页。可借鉴“模板锁节拍、只换内容”。

### 3.5 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法

#### 关键发现

- **总闭环：可操作 → 即时变化 → 引导反思（附时间预算）**：四家平台可归结为同一条闭环。① 可操作：每屏只给 1 个主控变量（拖点/拖滑块/改方程），直接操纵而非点击翻页；② 即时变化：操作层在同一帧内连续更新（建议 ≤16.7ms，60fps），任务层给出「是否达成」的即时视觉结果（如 Marbleslides 撞星、GeoGebra 核对），松手后 150–250ms 内给判定；③ 引导反思：答错给 1–2 句理由 + 「重试 / 看分步解法」二选一，连错 3 次自动展开解法；课堂用暂停 + 2–3 个对比答案讨论；课后用 6 题 / 12 小时冷却的间隔挑战复现。缺任一环都会退化成「能点的 PPT」或「点按钮抽奖」。（来源：https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md , https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf , https://cwsei.ubc.ca/files/outcomes/events/Adams_talk_Feb09.pdf）
- **掌握度是可解释的规则，不是黑箱概率：70% / 100% / 混合测评三道门槛**：Khan Academy 明确放弃贝叶斯式概率掌握度，改为学生能听懂的规则：练习正确率 <70% 为 Attempted，70–99% 为 Familiar，100% 为 Proficient，已 Proficient 后在混合技能测评中再答对该技能升为 Mastered。学生反馈概率模型「不知道还要做多少」，规则化后才知道要做什么。研究还表明 100% 掌握线比 80% 留存更好（Kulik et al., 1990 转引），且「少量技能做到 Proficient」优于「更多技能只到 Familiar」。（来源：https://support.khanacademy.org/hc/en-us/articles/5548760867853-How-do-Khan-Academy-s-Mastery-levels-work , https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **提示与示例解法必须「无惩罚」：扣分式提示会把求助变成禁忌**：2018 年一项 11 名学生的课堂研究发现，旧版 KA 点提示即拿不到该题学分、整组要重做，学生宁可卡住也不求助（原话「No, then it won't count」「You get an x for using the hints!」），并反感「连续答对 3–5 题才能升级」。现行 KA 相反：每题即时反馈，错选给 1–2 句理由并可重试；数值题可「重试」或「看示例解法」，且选择跳过/下一题时会默认展示示例解法。（来源：https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline , https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **反馈结构：即时、短句、低风险、可重试、留痕但不扣分**：KA 每题后立刻反馈，解释控制在 1–2 句（Shute 的 manageable units），答错不扣能量点，仅右上角显示 x 计数，答对显示 check + 笑脸；GeoGebra 的即时核对让 72.7% 的学生（N=44）表示「不怕犯错了」。要点是四条：紧跟动作、错误成本近零、给下一步出口、只留计数痕迹。（来源：https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf , https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline , https://epubl.ktu.edu/object/elaba:301100445/301100445.pdf）
- **PhET 的隐性脚手架：把引导做进「能做什么、看得到什么」，而不是写在文字里**：PhET 把脚手架嵌进可操作物与约束：只暴露影响现象的控制项、限制取值范围（如波长仅可见光谱）、把真实设备里看不见的过程可视化、多表征联动（宏观/微观、图、数字）、提供可对比案例，文字极简但非零。每个模拟用 4–6 名学生、30–60 分钟的出声思维访谈迭代（累计 250+ 次、100+ 学生）。其结论是「极简引导，但不为零」。（来源：https://phet.colorado.edu/en/research , https://cwsei.ubc.ca/files/outcomes/events/Adams_talk_Feb09.pdf , https://journals.aps.org/prper/abstract/10.1103/PhysRevSTPER.6.020117）
- **「驱动性问题」而非「指导性问题」：问法决定学生进入「学生模式」还是「探索模式」**：同一 Faraday 模拟：Gently Guided 组（n=8，逐题问答）落入「学生模式」——答完等下一题、很少串联；Driving Questions 组（n=4，「玩遍所有对象并说出你的想法」）进入探索式——主动试配置、对意外结果追问。Missing Pieces 实验发现：指导语没提到的模拟元素，学生几乎不会探索。PhET 的结论是「Driving Questions, not Guiding Questions」。（来源：https://cwsei.ubc.ca/files/outcomes/events/Adams_talk_Feb09.pdf）
- **引导强度与探索行为强负相关：轻度 85% vs 重度 9%**：检索摘要转引的 PhET 引导层级研究（Acid-Base Solutions，n=210）显示：轻度引导下 85%、中度 68%、重度 9% 的学生会去操作探索性功能（p<0.0005）；而完全自由探索（Molecule Polarity，80 名学生）也自发探索了 23 个功能中的 18 个，64% 的发言与主题相关。合宜区间在「低到中度、以问题为导向」。（来源：https://research.ebsco.com/c/ylm4lv/search/results?q=AR+%22Perkins%2C+Katherine+K.%22&skipResultsFetch=true&sqId=sq%3A76fc97c4-a155-4787-91e1-15b0fb5edc4d）
- **直接操纵 + 即时视觉反馈，是把抽象变「看得见」的第一杠杆**：Desmos 滑块拖动时曲线「without any lag」地变化，Marbleslides 让学生改方程、即时看到小球是否撞星（任务级反馈）；GeoGebra 2 周课堂研究（18 份工作表、44 名学生）：86.4% 认为交互图形有助于空间想象、68.2% 认为拖滑块帮助理解规则、72.7% 认为即时核对减少怕错、70.5% 觉得课堂更有趣。Desmos 更利于基础薄弱学生坚持，GeoGebra 更适合高阶多面体/CAS；两者应混用。（来源：https://zenodo.org/records/20286406/files/1301-1307.pdf?download=1 , https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md , https://epubl.ktu.edu/object/elaba:301100445/301100445.pdf）
- **课堂「非 PPT」的关键是编排三件套：暂停、匿名、对比**：Desmos 教师端支持节奏锁定、暂停全班、隐藏姓名后投屏学生作品，并建议暂停时挑 2–3 个对比回答讨论；GeoGebra Classroom 同样有 PAUSE（锁定学生屏幕）、HIDE NAMES、选择题实时柱状图、学生答案名单、点缩略图放大预览。23 篇研究的系统综述（Amplify Activity Builder）也把「教师节奏控制 + 实时反馈 + 序列化提问」列为参与度一致相关的特征，但强调效果取决于教师如何结构化与引导讨论。（来源：https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md , https://www.geogebra.org/m/xtrcprek , https://www.pedagogicalresearch.com/download/operationalizing-engaged-learning-in-secondary-mathematics-through-amplify-activity-builder-a-18926.pdf）
- **游戏化要长在学科里：谜题内嵌、努力与掌握分离**：PhET 的「谜题」强调隐含目标 + 不告诉解法的显性问题，提供自评；Desmos 的 Polygraph 用「猜谜」逼学生用精确词汇，Marbleslides 用即时视觉反馈；而 KA 的能量点明确定义为「衡量努力而非掌握」，且只私下展示（11 名学生中 8 人认为点数/徽章是能力证据）。风险是外部奖励或解谜快感喧宾夺主——Marbleslides 过度使用会把注意力从数学引向解谜。（来源：https://raw.githubusercontent.com/Learning-Design-Alliance/learning-wiki/refs/heads/main/strategies/embed-puzzles-and-challenges-in-sims.md , https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md , https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline , https://khanacademy.fandom.com/wiki/Energy_Points）
- **视频是「最后手段」而非主路径；「视频内嵌问题」本轮未取得可核实一手资料**：一项课堂研究记录某学区学生一学年平均只看 29 个教学视频、教师也不要求看，视频只在无其他帮助时才打开；学生更想要「答错即给提示 / 老师讲解」。因此把「视频内嵌问题」当主线的收益有限，更值得投入的是「练习内提示 + 示例解法 + 掌握度」。注：本轮检索未能抓取到 Khan Academy 视频内嵌问题的官方页面（相关支持页 403），此点只作设计启示，不作事实引用。（来源：https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline , https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **无障碍与多通道：状态描述 + 声音化（sonification）不是附加项**：CHI 2020 对 PhET 模拟（如 Resistance in a Wire）的研究采用分层状态描述 + 声音化 + 响应式描述，让视障学生可操作；建议跨控件保持一致、反馈短而及时。帧演工坊已有 accessibility.ts 与 playAudio 动作，可把「滑块值 → 音高」与「关键变化 → 短提示音」做成默认能力。（来源：https://dlnext.acm.org/doi/fullHtml/10.1145/3313831.3376886）

#### 代表案例

- **Khan Academy 练习—掌握度—掌握挑战体系**（https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）：以技能为单位的练习系统：四态掌握度 + 无限重试 + 混合测评 + 间隔复现的掌握挑战 + 能量点。
  - 机制：练习 4–11 题聚焦单一技能；测验 2–4 个技能；单元测试 5–10 个技能
  - 机制：四态掌握度：Attempted(<70%) / Familiar(70–99%) / Proficient(100%) / Mastered(混合测评再答对)
  - 机制：无限重试；题目等难度；监控题目统计
  - 机制：每题即时反馈 + 1–2 句理由 + 重试或看示例解法
  - 机制：掌握挑战 6 题覆盖 3 个技能，≥12 小时间隔做间隔练习
  - 机制：能量点衡量努力（答错不扣），掌握度衡量掌握；streaks 按「连续几周有新技能升到 Proficient」计
  - 备注：四态阈值与挑战规格来自 KA 帮助中心/社区帖（403，检索摘要）；题量、反馈、时长、数据使用等来自 KA 员工 DiCerbo 2025 章节（PDF 已抓取）。
- **Khan Academy 提示与低风险反馈（旧版教训 vs 新版做法）**（https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline）：答题后即时对错视觉 + 提示/示例解法；新旧两版对「用提示是否扣分」的处理截然不同。
  - 机制：答对：check 框 + 笑脸；答错：答案 gyrate、右上角出现 x、出现提示入口
  - 机制：答错不扣能量点（低风险环境）
  - 机制：旧版：用提示则该题不得分、整组重做，导致学生回避求助
  - 机制：新版：错后可选「重试」或「看 worked solution」，选择跳过/下一题时默认展示解法
  - 机制：小数据：11 名学生中 8 人认为积分与徽章是能力证据；但学生普遍希望提示不扣分
  - 备注：Cargile 2018 博士论文（11 名高中生、1 个几何班、10 节课）。原话「No, then it won't count」「You get an x for using the hints!」是绝佳反面教材。
- **PhET 交互模拟与隐性脚手架（Circuit Construction Kit / Acid-Base Solutions / Molecule Polarity / Energy Skate Park）**（https://phet.colorado.edu/en/research）：以学习科学为基础的可操作模拟：把脚手架做进可操作物、约束、多表征与驱动问题里，文字极少。
  - 机制：只保留影响现象的控制项；用约束限定范围（如波长限可见光）
  - 机制：看不见的变可见（宏观/微观、图、数字多表征联动）
  - 机制：balanced challenges：可达成的小谜题与小线索
  - 机制：打开前 1–2 个驱动性问题（预测→操作→修正预测）
  - 机制：每版本 4–6 名学生、30–60 分钟出声思维访谈迭代（累计 250+ 次、100+ 学生）
  - 机制：嵌入式反馈：动态、多表征、随操作即时变化
  - 备注：Adams 报告：电路实验中模拟组（N=99）对比传统组（N=132），概念题正确率显著更高（p<0.001）。引导层级 85/68/9% 与 80 人自由探索数据来自检索摘要；嵌入式反馈的「易诱发试错」风险来自 IJ STEM Ed 2024 检索摘要。
- **Desmos 活动（Marbleslides / Polygraph / Card Sort）与教师仪表盘**（https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md）：一步一屏的互动数学活动 + 教师实时端：节奏锁定、暂停全班、匿名投屏、对比学生作品。
  - 机制：Marbleslides：学生改方程，即时看到小球轨迹与是否撞星（任务级视觉反馈）
  - 机制：Polygraph：两人猜图，逼学生用精确术语提问
  - 机制：Card Sort：分类/匹配，教师看全班错配模式再讨论
  - 机制：开场用 1 屏低门槛问题激活先验 → 计划处暂停 → 挑 2–3 个对比回答 → 收束为正式符号 → 独立练习
  - 机制：2–3 屏即可当热身或出门条
  - 机制：匿名化降低发言社交成本
  - 备注：LDA wiki（34 项研究、12 项有效应量）；同时提醒：Marbleslides 过度使用会把注意力引向解谜快感，Card Sort 若不讨论会被猜题/模式匹配绕过。Amplify 新版另有 Sync to Me、Summary 进度网格、Snapshots、Projector Mode、Companion Mode 等（检索摘要，未逐一抓取）。
- **GeoGebra Classroom（暂停、匿名、缩略图、柱状图）**（https://www.geogebra.org/m/xtrcprek）：教师建班 → 学生加入 → 任务缩略图实时监控 → 暂停/匿名/答题统计/放大预览。
  - 机制：任务缩略图实时显示每个学生最后状态；点开可放大并亲自操作预览（不改学生作品）
  - 机制：选择题实时柱状图（随修改立即更新）+ SHOW/HIDE CORRECT ANSWER + STUDENT ANSWERS 名单
  - 机制：HIDE NAMES / SHOW NAMES 匿名投屏（仅本人生效，用于避免尴尬）
  - 机制：PAUSE / RESUME 锁定学生屏幕（可讨论错题、打断讲课；协作者也可暂停）
  - 机制：全班可看匿名开放作答；与交互白板/平板课堂两种形态配合
  - 备注：官方教程页已抓取；「缩略图约 4 秒刷新」仅见检索摘要，官方页未给出刷新间隔，需实测确认。
- **GeoGebra 3D 互动工作表课堂实证（KTU 2026）**（https://epubl.ktu.edu/object/elaba:301100445/301100445.pdf）：18 份 GeoGebra 3D 工作表网站，在交互白板演示与 1:1 平板课堂两种形态下试用 2 周。
  - 机制：滑块 + 动画展开面（2D→3D）实时改变体积/表面积，观察规律
  - 机制：学生纸笔计算 → 输入答案 → 即时核对 → 自行纠错，不依赖老师
  - 机制：教师全程协作：2 周内紧急新增 3 份工作表并修正数学错误
  - 备注：N=44（3 个七年级班 + 1 个八年级班）。90.9% 界面直观、86.4% 交互图形助空间想象、68.2% 滑块助理解规则、70.5% 更有趣、72.7% 即时核对减少怕错；约 1/5 学生机械操作而分心；建议多次失败后自动给分步帮助、按年级筛选内容。
- **Amplify / Desmos Activity Builder 系统综述（23 项研究）**（https://www.pedagogicalresearch.com/download/operationalizing-engaged-learning-in-secondary-mathematics-through-amplify-activity-builder-a-18926.pdf）：PRISMA 系统综述，分析活动构建器如何支持认知/情绪/行为参与。
  - 机制：动态表征
  - 机制：序列化提问（sequenced questioning）
  - 机制：实时反馈与实时仪表盘
  - 机制：教师节奏控制（pacing），防止抢跑或掉队
  - 机制：开放作答与解释要求
  - 备注：结论：这些特征在「有意设计 + 响应式教学」下支持参与；但多数原研究样本小、周期短，参与度强依赖教师如何结构化与引导讨论。

### 3.6 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级）

#### 关键发现

- **阶段对比①｜开场 0–10 秒：从「封面标题」到「钩子 + 一个动作」**：普通课件：封面 + 课题 + 目录页，观众 10 秒内无事可做。游戏化课件：0–3 秒抛出一个总问题/悬念（与结算页呼应），3–6 秒给出可点/可拖的对象，8–10 秒内拿到第一次反馈。依据：心流三条件（清晰目标、即时反馈、挑战—技能平衡）；Hick 定律 T=b·log2(n+1)，首屏只给 1 个主按钮、选项 ≤4。帧演工坊落地：封面页放 1 个断言式问题 + 1 个「开始探究」按钮，点击即触发一次轻动画/提示音。反例：5 秒不可跳过的片头动画、封面堆 logo/目录/学段信息。（来源：https://en.wikipedia.org/wiki/Flow_(psychology) , https://en.wikipedia.org/wiki/Hick%27s_law , https://lawsofux.com/hicks-law/）
- **阶段对比②｜导入：从「先给定义」到「先预测/先试错，再命名」**：普通课件先讲定义再举例；游戏化课件先让学习者对现象作预测或试错，再揭示概念与术语（生成效应、前测效应、PhET 的「探索优先」与 implicit scaffolding「引导而不让学生觉得被引导」）。数字：导入页只设 1 个预测问题（2–4 选项或 1 个滑块），提交后 0.5–1.5 秒给结果，再进入讲解。反例：导入页先放 200 字背景介绍；预测题没有唯一答案却判对错。（来源：https://en.wikipedia.org/wiki/Generation_effect , https://phet.colorado.edu/en/research , https://en.wikipedia.org/wiki/Testing_effect）
- **阶段对比③｜讲解：从「一页多要点同时出现」到「一屏一断言 + 2–4 步渐进揭示」**：普通课件一页 4–6 条要点同时出现、旁白照读；游戏化课件每屏 1 句断言标题 + 1 组视觉证据，内容分 2–4 步揭示（点击或定时），每步 300–600ms。依据：分段/信号/空间邻近原则；Mayer 发现单页文字即使 <40 词仍可能造成 PowerPoint overload；Kosslyn 建议每条 ≤4 个 bullet、每条 ≤2 行、字号 >20pt；NN/g 渐进披露最多 2 层。反例：一页同时飞入 8 个元素、自动 10 秒播完且不能暂停。（来源：https://en.wikipedia.org/wiki/Death_by_PowerPoint , https://www.nngroup.com/articles/progressive-disclosure/ , https://en.wikipedia.org/wiki/Cognitive_load , https://en.wikipedia.org/wiki/Split_attention_effect）
- **阶段对比④｜练习：从「页末一道题、对错只变色」到「每 2–3 页一次检索 + 反馈动作组 + 可重试」**：普通课件把练习放最后或只做对绿错红；游戏化课件每 2–3 页 / 3–5 分钟插入 1 次低风险检索，判题后 100ms 内出现视觉动作（弹跳/粒子/抖动）+ 音效 + 具体解释，允许重试，掌握阈值 80–90%。依据：提取练习+反馈优于单纯重学（短答/生成题优于纯选择题）；掌握学习平均 ES 0.59、Bloom 反馈—矫正 1.00 SD、Hattie 反馈 d=0.73；间隔练习在 Cepeda 2006 的 259/271 组对比中优于集中练习。一节课 3–5 次互动，至少 1 次生成式（填空/排序/连线）。反例：计时抢答定名次、答错直接跳过、只标红不解释。（来源：https://en.wikipedia.org/wiki/Testing_effect , https://en.wikipedia.org/wiki/Mastery_learning , https://en.wikipedia.org/wiki/Visible_Learning , https://en.wikipedia.org/wiki/Bloom%27s_2_sigma_problem , https://en.wikipedia.org/wiki/Spacing_effect）
- **阶段对比⑤｜过渡：从「每页同一种翻页」到「转场承担因果/空间连续」**：普通课件每页统一淡入淡出，转场只掩盖切换；游戏化课件让转场承担连续性与因果：线索指向的对象放大后成为下一页，或按「问题→证据→结论」承接。数字：进场 250–300ms、退场 200–250ms 且比进场更快，单次 ≤400ms（500ms 起被用户视为拖沓）；同屏只保留 1 个注意力焦点。反例：13 种转场轮换、每页翻转/立方体；过渡动画盖住新页内容。（来源：https://www.nngroup.com/articles/animation-duration/ , https://atlassian.design/foundations/motion）
- **阶段对比⑥｜小结：从「复述要点列表」到「让学习者自己重构 + 错题回看」**：普通课件小结页把要点再念一遍；游戏化课件把小结改成 1 个生成式任务（填空/拖拽排序/连线/「用一句话说出规律」）+ 错题回看 +「你已掌握 X/Y」。依据：生成效应；序列位置效应（最重要的内容放开头与结尾）；提取练习。数字：小结页 1 个任务、≤3 个要点、≤60 秒完成。反例：再放一页 8 行总结文字；小结与结算挤在同一页。（来源：https://en.wikipedia.org/wiki/Generation_effect , https://en.wikipedia.org/wiki/Serial-position_effect , https://en.wikipedia.org/wiki/Testing_effect）
- **阶段对比⑦｜结算：从「谢谢观看」到「2–4 秒结算仪式」**：普通课件以「谢谢观看/下课」结束；游戏化课件用 2–4 秒可跳过的结算仪式收尾：掌握度/星级/徽章 + 1 个「最佳瞬间」+ 1 个「最易错点」+ 下一步按钮。依据：峰终定律（体验由峰值与结尾决定；冷热水实验里更长的体验因结尾更舒适而被偏好）、SDT 的胜任感需求；反馈顺序以最强项收尾。反例：只弹「完成」两字、结算动画超过 5 秒不能跳过、公开排名羞辱后进学生。（来源：https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule , https://en.wikipedia.org/wiki/Self-determination_theory）
- **设计模式 1｜一页一目标 + 一个动作（Assertion + Evidence + Action）**：做法：标题写断言句（「没有光，暗反应也会停」而非「光反应与暗反应」），正文 1 组视觉证据，整页 1 个主动作（点/拖/滑/答）。学习效果：高（降低外在负荷、明确目标）；开发成本：低（主要靠标题改写与删元素，约 0.5–1 人日/模板）。适用：讲解页、导入页。反例：需要总览对比的知识地图、正式考试卷、必须并列呈现的表格。落地：编辑器加「断言标题检查」，标题为名词短语时提示改写。（来源：https://www.assertion-evidence.org/ , https://en.wikipedia.org/wiki/Flow_(psychology) , https://en.wikipedia.org/wiki/Death_by_PowerPoint）
- **设计模式 2｜渐进揭示（分步 / 点击驱动揭示）**：做法：一页拆成 2–4 个揭示步骤，可点击或按 300–600ms 节拍推进，未到的内容不占注意力。学习效果：高（分段原则、降低负荷）；开发成本：低（现有 show / playAnimation 动作即可，编辑器加一键「分步」）。适用：公式推导、过程类（光合作用、水循环、凸透镜光路）。反例：需要整体对照的表格/概念图；每页 >5 次点击造成操作疲劳；所有揭示自动播完且不可跳过。（来源：https://www.nngroup.com/articles/progressive-disclosure/ , https://en.wikipedia.org/wiki/Cognitive_load , https://www.nngroup.com/articles/animation-duration/）
- **设计模式 3｜镜头聚焦（Zoom / Spotlight / 逐项聚焦）**：做法：放大到 1.15–1.5×、300–450ms ease-out，非焦点元素降饱和或降到 35% 透明；每页最多 1 次聚焦，聚焦时只讲一个点。学习效果：中–高（信号原则、减少扫视）；开发成本：中（需相机/聚焦层与命中区域重算，Pixi 容器缩放可实现）。适用：复杂图示（光路图、循环图、地图路线）。反例：全页推拉摇晃、每页多次缩放、对前庭敏感者无开关（应降级为高亮描边）。（来源：https://en.wikipedia.org/wiki/Split_attention_effect , https://atlassian.design/foundations/motion , https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion）
- **设计模式 4｜即时视觉反馈 /「juice」动作组**：做法：交互在 ≤100ms 内出现可见变化并在 0.3–1.2s 内完成反馈：按钮按下 0.96→1（90–120ms）、正确弹跳 1.08× + 粒子、错误左右抖 ±4px（150–250ms）；同一时刻只留 1 个强反馈。学习效果：中–高（直接强化对错、提升掌控感）；开发成本：中（要把判题结果接到动画/音效/粒子）。适用：全部答题与可点元素。反例：每次 hover 都放大抖动；整屏闪白（>3 次/秒有光敏风险）；答对后 3 秒不可操作的烟花秀。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://carbondesignsystem.com/elements/motion/overview/ , https://en.wikipedia.org/wiki/Game_feel , https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html）
- **设计模式 5｜进度可视化与成长感**：做法：常驻「当前 X/总 Y」或分段进度条；每完成 1/4–1/5 触发 0.3–0.5s 小庆祝；结算给「掌握度」而非排名。学习效果：中（清晰目标 + 接近目标时加速投入）；开发成本：低（progress 节点 + 变量已具备）。适用：自主探索与闯关式课堂。反例：假进度或被倒计时追着跑；给初学者显示「击败 92% 同学」；进度与真实掌握无关。（来源：https://en.wikipedia.org/wiki/Flow_(psychology) , https://en.wikipedia.org/wiki/Gamification_of_learning , https://en.wikipedia.org/wiki/Mastery_learning）
- **设计模式 6｜连续叙事线与贯穿问题**：做法：整节课由 1 个总问题/角色/情境串起（「一滴水的环球旅行」已具备），每页开头 1 句承接（≤20 字），结算页回答总问题。学习效果：中（参与度与意义感；教育游戏研究把叙事列为常见动机来源）；开发成本：中（改文案与页序，不需新引擎）。适用：语文、英语情景、地理、安全演练、低龄数学。反例：剧情细节盖过知识点（多余细节效应）、每页换一个新场景。（来源：https://en.wikipedia.org/wiki/Educational_game , https://en.wikipedia.org/wiki/Gamification_of_learning , https://en.wikipedia.org/wiki/Cognitive_load）
- **设计模式 7｜小游戏化互动（mini-game wrapping）**：做法：把练习包装成 30–90 秒小任务：拖拽分拣、找错、连线、可选限时挑战、角色选择题。学习效果：中（提高投入与练习量，但可能挤占学习时间）；开发成本：中–高（每类小游戏约 2–5 人日，需参数化才可复用）。适用：复习课、课末闯关、安全演练。反例：45 分钟课排 10 个小游戏导致碎片化；玩法规则解释比题目还长；所有课都同一玩法。（来源：https://en.wikipedia.org/wiki/DragonBox , https://en.wikipedia.org/wiki/H5P , https://en.wikipedia.org/wiki/Kahoot!）
- **设计模式 8｜结算仪式**：做法：2–4s 结构——掌握度圆环/星级 → 1 个最佳瞬间 → 1 个易错点提醒 →「再学一次 / 下一课 / 导出成绩」。学习效果：中（峰终定律 + 胜任感）；开发成本：低（做成模板 helper 可复用）。适用：每节课末、闯关末。反例：结算=分数排行榜；只给总分不给「学会了什么」；仪式过长且不可跳过。（来源：https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule , https://en.wikipedia.org/wiki/Self-determination_theory , https://en.wikipedia.org/wiki/Mastery_learning）
- **设计模式 9｜环境动效（ambient motion，克制低频）**：做法：非阅读区放 1–2 个缓慢循环（周期 8–16s、幅度 ≤5%、低对比），如光合作用的阳光、水循环气泡、火场烟雾；阅读与答题时降为静止。学习效果：低–中（氛围与沉浸，不直接提升记忆）；开发成本：低（已有 float/breathe 预设与 effect 粒子）。适用：情境类封面/过渡。反例：正文旁 5 个脉冲元素抢注意力；粒子铺满全屏导致低配机掉帧、投影发糊。（来源：https://en.wikipedia.org/wiki/Game_feel , https://web.dev/articles/animations-guide , https://atlassian.design/foundations/motion）
- **设计模式 10｜分层音效反馈（不抢旁白）**：做法：4 类短音效——点击/翻页（≤0.16s）、正确（上行 2–3 音，0.3–0.6s）、错误（下行 2 音，≤0.45s）、完成（0.6–0.75s）；同一时刻最多 1 个，音量比旁白低 12–18 dB，提供全局静音并记住偏好。学习效果：中（多通道强化结果）；开发成本：低（仓库已有 chime/alert/click/sparkle/gong 五种合成 WAV，位于 src/templates/assets.ts）。适用：全部互动页。反例：每个 hover 都响、错误音刺耳过长、循环 BGM 盖住讲解（无关声音会增加认知负荷）。（来源：https://en.wikipedia.org/wiki/Split_attention_effect , https://en.wikipedia.org/wiki/Game_feel）
- **设计模式 11｜先检索后揭示（retrieval-first / predict-observe-explain）**：做法：讲每个知识点前先出 1 道 10–30 秒的猜测/预判题，答完再看讲解，讲解后再回问同一题（前测—后测闭环）；示例页采用「半成品示例 → 逐步淡出」而非整页答案（例子适合算法性学科，不适合诗歌赏析等非结构化任务）。学习效果：高（提取练习、前测效应、生成效应；反馈使检索效果更大）；开发成本：低（复用 quizChoice/fillBlank）。适用：概念课、易错点、实验探究。反例：讲完才来 10 道题；只出「对不对」判断题；预判题无提示导致纯猜测。（来源：https://en.wikipedia.org/wiki/Testing_effect , https://en.wikipedia.org/wiki/Generation_effect , https://en.wikipedia.org/wiki/Visible_Learning , https://en.wikipedia.org/wiki/Worked-example_effect）
- **设计模式 12｜节拍化编排（每页三拍：入场 → 动作 → 反馈 → 推进）**：做法：每页固定 3 拍——①入场：2–4 个元素错峰 80–120ms、总 ≤1s、ease-out；②动作：点击/答题/拖动；③反馈与推进：≤100ms 起始、0.3–1.2s 完成，之后立即可继续；同时运动焦点 ≤1 个。学习效果：中（节奏感、可预期、降低等待焦虑）；开发成本：低（编辑约定 + 动画面板模板）。适用：全部讲解与练习页。反例：入场 1.5s 还没结束就要求学生读；反馈结束后强制再播一段不可跳过的动画。（来源：https://atlassian.design/foundations/motion , https://www.nngroup.com/articles/animation-duration/ , https://lawsofux.com/doherty-threshold/）
- **证据｜游戏化有效但依赖「反馈 + 掌握」，不是积分本身**：2023 年 Frontiers in Psychology 元分析（41 项研究、5071 人）Hedges' g=0.822；2024 年 BJET 元分析（22 项）g=0.782——效应大但异质（该 Wikipedia 页有 LLM 内容提示，数字按二手汇编看待）；同一批研究里也出现游戏化组书面任务更差、57 名学生因时间成本退出、积分单独使用不可靠等结果。稳定有效的是反馈与掌握结构：Hattie 反馈 d=0.73、掌握学习 ES 0.59、Bloom 反馈—矫正 1.00 SD、个别化辅导 2.00 SD；Kahoot 相关 93 项研究综述总体正向，2023 元分析 g=0.822。结论：优先做反馈闭环与掌握度，而不是积分排行榜。（来源：https://en.wikipedia.org/wiki/Gamification_of_learning , https://en.wikipedia.org/wiki/Kahoot! , https://en.wikipedia.org/wiki/Visible_Learning , https://en.wikipedia.org/wiki/Mastery_learning , https://en.wikipedia.org/wiki/Bloom%27s_2_sigma_problem , https://en.wikipedia.org/wiki/Gamification）
- **证据｜「去 PPT 感」首先是信息结构与密度问题**：Mayer 实验显示单页文字即使 <40 词也可能造成 PowerPoint overload，建议少 bullet、多而简的页、完整句标题、更大图形；Kosslyn 给出可执行阈值：每条 ≤4 bullet、每 bullet ≤2 行、字号 >20pt；Tufte 估算单页约 40 词；assertion-evidence 方法用「整句断言标题 + 视觉证据」。因此「加动画」之前应先把名词短语标题改成断言句、删掉阅读型段落。（来源：https://en.wikipedia.org/wiki/Death_by_PowerPoint , https://www.assertion-evidence.org/ , https://en.wikipedia.org/wiki/Cognitive_load）
- **证据｜动效规范的共识区间与「可关闭」底线**：微反馈 90–120ms（Carbon）/交互 50–150ms（Atlassian）；中等转场 200–300ms（NN/g）；进 300ms、出 200–250ms；400–500ms 起被感知为拖沓；响应须 <100ms 出现起始变化、<400ms 完成（Doherty 阈值），>1s 破坏心流、>10s 需进度提示。无障碍：WCAG 2.3.3 允许关闭交互触发动画（教学演示中「运动即内容」可豁免，装饰动画不可）；WCAG 2.3.1 限制每秒 >3 次闪烁、闪烁面积 ≤10° 视野 25%（≈341×256 CSS px）；prefers-reduced-motion 需可用。帧演工坊 runtime 已有 reducedMotion 钩子与 prefers-reduced-motion 监听，应在模板层面真正降级。（来源：https://carbondesignsystem.com/elements/motion/overview/ , https://atlassian.design/foundations/motion , https://www.nngroup.com/articles/animation-duration/ , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://lawsofux.com/doherty-threshold/ , https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html , https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html , https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion）
- **证据｜案例共同公式与常见死法**：成功产品（Duolingo、Kahoot、PhET、DragonBox、Khan Academy、H5P）的共同点：① 可操作对象 + 即时结果；② 短目标 + 可见进度/掌握；③ 低门槛的交互入口。但也要看反例：PhET 官方坦言仿真 fun, but not that fun，需要嵌入任务/作业；Duolingo 自资助研究显示游戏层不等于语法提升；DragonBox 的「42 分钟学会代数」是媒体报道并非对照研究；Zeigarnik 效应在 2025 年综述/元分析中被认为记忆效应缺乏普适性，不能靠「未完成焦虑」留人；教育游戏的 Cochrane 综述证据质量很低（OR 0.06，0.01–0.27）。（来源：https://phet.colorado.edu/en/research , https://en.wikipedia.org/wiki/Duolingo , https://en.wikipedia.org/wiki/DragonBox , https://en.wikipedia.org/wiki/Zeigarnik_effect , https://en.wikipedia.org/wiki/Khan_Academy , https://en.wikipedia.org/wiki/H5P , https://en.wikipedia.org/wiki/Educational_game）
- **落地路线图｜帧演工坊 P0 → P1 → P2 速览**：P0（直接消除「PPT 感」）：① 互动节点判题 → 反馈动作组事件通道（quizChoice/fillBlank/sortable/matching/slider）；② 内置 correct/wrong/complete 三套反馈动作组；③ 先改 6 套教学模板（photosynthesis、pythagoras、poem-mountain-autumn、optics-lens、water-cycle、chemistry-neutralization）再复制到其余 5 套；④ 统一结算页 helper；⑤ 编辑器「去 PPT 化」体检器；⑥ 空格/点击「补齐动画→翻页」且动画不阻塞。P1：相机聚焦、进度/掌握度、8–10 个语义音效、节拍预设与时长看板、PhET 式「预测→操纵→解释」探究页、导出 HTML 课堂/自学双模式、低动效与低性能模式。P2：分支情景/角色对话、练习变式生成、课堂小组竞赛（匿名、不计时默认关）、旁白混音规则。20 套模板中 11 套教学课件全量游戏化，5 套功能演示仅复用反馈包，4 套内容汇报（年度复盘、融资路演、数据大屏、茶饮调研）保持克制。

#### 代表案例

- **Duolingo（多邻国）**（https://en.wikipedia.org/wiki/Duolingo）：语言学习 App：把课程拆成线性「路径」上的 1–3 分钟短关卡，叠加连续打卡（Streak）、联赛、XP、宝石、头像等游戏层。
  - 机制：连续路径 + 单关只练 1 个目标
  - 机制：逐题即时判题与即时音效/动画
  - 机制：Streak 连续打卡与每日提醒（bandit 算法）
  - 机制：联赛：每组最多 30 人、10 个段位按周 XP 排名
  - 机制：XP/宝石/宝箱/头像装扮等虚拟奖励
  - 机制：奖励预测误差：semantically unpredictable sentences 制造意外感
  - 备注：130M MAU（2025 Q1）；官方 2021 研究称 5 个 section 约等于 5 个大学学期，2022 年 Foreign Language Annals 研究称完成课程后读写达到约四学期水平；但一项 2023 年 Duolingo 资助研究发现英语学习者语法并无显著提升。可借鉴：路径式进度、单关小目标、逐题即时反馈；不要照搬：公开段位竞争、体力/生命惩罚。
- **Kahoot!**（https://en.wikipedia.org/wiki/Kahoot!）：课堂实时答题游戏：把选择题变成带倒计时、音乐、排行榜与即时揭晓的现场比赛。
  - 机制：每题倒计时
  - 机制：即时揭晓正确答案 + 名次/连击
  - 机制：音乐、音效、彩带等庆祝反馈
  - 机制：团队模式与玩家头像/昵称
  - 备注：2020 年 Wang & Tahir 综述 93 项研究，认为对课堂动态、学习与焦虑总体有正向影响；2023 年 Frontiers in Psychology 元分析（41 项研究、5071 名参与者）报告学习结果 Hedges' g=0.822。适合复习、开场破冰、课末巩固；风险是计时压力和公开排名对慢速/焦虑学生不友好——帧演工坊应提供不计时、匿名、个人最佳等替代模式。
- **PhET Interactive Simulations**（https://phet.colorado.edu/en/research）：科罗拉多大学 2002 年起的免费科学/数学互动仿真库：125+ 仿真、121+ 语言，面向课堂演示、实验与作业。
  - 机制：可操纵变量 + 即时动态反馈与动画
  - 机制：隐式脚手架：guiding without feeling guided
  - 机制：极简文字（minimal text），便于嵌入讲授/实验/作业
  - 机制：每套仿真做 4–6 次学生出声思维访谈
  - 机制：研究驱动：先定「学生难懂的学习目标」再设计交互
  - 备注：研究称仿真对概念理解比动手实验更有效（如 Finkelstein 2005）；Wieman 观察到讲座听众主要记住了仿真。官方也坦言仿真 fun, but not that fun——课外无任务时学生不会主动玩，必须与问题、任务、评价绑定。对帧演工坊的启示：滑块、热点、拖拽排序等互动节点是「去 PPT 化」的核心资产，每页做 1 个可操纵变量 + 实时读数。
- **DragonBox Algebra**（https://en.wikipedia.org/wiki/DragonBox）：用「卡片分拣」谜题教代数的游戏：先把等式结构当游戏规则玩会，再把图形逐步替换为数字和变量。
  - 机制：机制先于符号：小怪物卡片 → 数字 → 变量」，图形与符号逐步替换
  - 机制：5 个世界 × 20 关的可见进阶
  - 机制：最少步数与最少剩余卡片换额外星级（效率奖励）
  - 机制：零前置文字说明，规则在操作中习得
  - 备注：2016 年 Games for Change 最佳学习游戏；Forbes 标题称约 42 分钟学会代数，但维基条目无正式对照研究，只能当案例不能当证据。可借鉴：先体验后命名、效率星级、渐进抽象；注意不要让「解谜技巧」取代概念理解。
- **Khan Academy**（https://en.wikipedia.org/wiki/Khan_Academy）：视频 + 互动练习 + 掌握学习的免费学习平台，教师端可看进度。
  - 机制：掌握学习：答对到 80–90% 才推进
  - 机制：能量点与徽章
  - 机制：分步提示、解释与反复练习
  - 机制：教师进度看板
  - 备注：官方称 20+ 小时 SAT 备考平均提高 115 分；掌握学习平均效应量 0.59，反馈—矫正环节 1.00 SD（Bloom 2σ），个别化辅导 2.00 SD。对帧演工坊：把「分数」换成「掌握度」、把「勋章」换成「能力解锁」，并把提示/解析放在答错之后而非事前。
- **H5P**（https://en.wikipedia.org/wiki/H5P）：开源 HTML5 互动内容格式，提供 Branching Scenario（分支情景）、互动视频、Image Choice 等 50+ 内容类型，被 17,000+ 网站使用。
  - 机制：互动视频内嵌检查点（看一段答一题）
  - 机制：分支情景：选择 → 不同后续路径与结局
  - 机制：题型组件（Image Choice、拖拽、填空等）
  - 机制：JSON + 媒体打包，跨平台可复用、可离线
  - 备注：与帧演工坊的 21 类节点 + 变量 + 条件分支最可比。H5P 把「分支情景」当作一等公民，而帧演工坊目前靠 branch 动作手写；把「选择 → 后果 → 汇合」做成可视化预设，能直接支撑英语情景、火场逃生、安全演练等叙事课。
- **Assertion-Evidence（断言-证据）幻灯片改造法**（https://www.assertion-evidence.org/）：一种面向技术演讲的幻灯片设计法：标题写完整论断，正文用视觉证据替代项目符号列表。
  - 机制：整句断言标题代替名词短语标题
  - 机制：每页 1 条信息 + 1 组视觉证据
  - 机制：讲解靠口头表达而非读屏
  - 机制：先「过滤噪音」提炼主信息，再为每条主信息造证据
  - 备注：解决「PPT 感」的最低成本杠杆。该网站只给出方法主张、未给出效果数据；可与 Kosslyn 的阈值配合：每条 ≤4 个 bullet、每条 ≤2 行、字号 >20pt，Mayer 发现单页文字即使 <40 词也可能超载。对帧演工坊：编辑器可做标题句式检查与一键改写。
- **掌握学习与布鲁姆 2σ（Mastery learning / Bloom's 2 sigma）**（https://en.wikipedia.org/wiki/Bloom%27s_2_sigma_problem）：以 80–90% 掌握阈值为通关条件：未达标 → 具体反馈 + 矫正材料 → 再测，达标后再进入下一单元。
  - 机制：形成性测验不打分，只诊断
  - 机制：反馈—矫正—重测循环
  - 机制：掌握后再推进（可按个人时间）
  - 机制：掌握者进入拓展任务
  - 备注：个别化辅导 2.00 SD（约 98 百分位），反馈—矫正 1.00 SD（约 84 百分位）；掌握学习平均 ES 0.59；Guskey & Pigott 1988（46 项研究）与 Kulik 等 1990（108 项研究）均报告正向效应，且对较弱学生更有效。对帧演工坊：quiz/fillBlank/matching 的「错了给矫正提示 + 再做一次」比加分更像真正的游戏化。

## 四、节奏与数值经验

### 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影）

- **答对/答错后的反馈停留时长**：答错后正确答案高亮至少停留 3000ms 再允许继续（Blooket 实测 3 秒内给出答案）；答对 600–800ms 轻反馈后自动进入下一题；教师投影模式可把停留提高到 4–5s 并配「暂停讨论」。（来源：https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019 , https://blooketapp.com/how-to-host-a-blooket-game/）
- **单局时长与题量**：单个游戏节点 5–8 题、180–300 秒；一节课 2–3 个游戏节点、游戏总时长 ≤15 分钟；Baamboozle 格子 ≤24 题、10–20 分钟；数字密室类综合关卡 25 分钟。对应到帧演工坊：每套教学模板内置 6–10 道互动题，每题设计 12–20 秒可完成。（来源：https://blooketapp.com/how-to-host-a-blooket-game/ , https://reemo.site/sites/baamboozle , https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019）
- **连击倍率与阈值**：连续答对 3 题触发 ×1.5、6 题 ×2.0；连击状态持续 60 秒（对齐 Gimkit Minute to Win It 的 60 秒时效），断连 5 秒内答对可续；单题得分 = 基础 100 + 速度加分 ≤50 + 连击倍率。（来源：https://www.wikihow.com/Gimkit-Game-Modes , https://mission.io/blog/blooket-game-modes）
- **随机事件（宝箱/道具）概率与频次**：答对后有 15%–20% 概率触发「三选一宝箱」或随机事件；温和模式只出正收益（加分/护盾/提示）；竞技模式允许偷取对方 10% 分数（上限 ≤20%）；单局最多触发 2–3 次，第 1–2 题不触发；负向事件仅在竞技模式且幅度 ≤50 分。参考 Baamboozle Power-up（翻倍、交换、偷 5/10/15/20、−50、不得分）与 Classic Jr 温和档。（来源：https://reemo.site/sites/baamboozle , https://readytotell-xjtlu.com/project/2025-collection/baamboozle-gamifying-grammar-and-vocabulary-review/ , https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019）
- **能量/专注条数值（可关闭）**：若做「专注能量条」：起始 100，每秒 −2，答对 +25，答错 −10，低于 20% 变黄预警，归零不淘汰只降速（0.25/0.5/0.75 倍）或暂停 3 秒；提供「关闭能量」开关（Gimkit Creative 社区给出 1000 起始 / 40 每秒消耗 / +250 / −100 的同类比例）。（来源：https://forum.creative.gimkit.com/t/how-to-make-an-educational-and-fun-mode-how-to-make-an-energy-system-difficulty-1-10/168771）
- **升级与道具定价**：一次性道具价 = 20 + 当前积分 × 10%（对应 Gimkit「基础价 + 余额百分比」思路，检索摘要）；永久升级按 基础价 × 1.6^等级 递增；关键道具效果：60 秒内 2×、升级 −25%、送他人 +25%、减对方 20%、单题 5×、50/50 去两错项。（来源：https://www.wikihow.com/Gimkit-Game-Modes , https://gimkit.wiki/wiki/Tycoon）
- **队伍规模与人数**：课堂投影以 2–4 队为宜（Baamboozle 免费 4 队为上限，35–40 人班每队 9–10 人才不会有人“隐身”）；帧演工坊积分板默认 2 队、可 1–4 队，并给每队设「队员轮次提示」。（来源：https://reemo.site/sites/baamboozle , https://mission.io/blog/blooket-game-modes）
- **答题计时与计分**：计时默认关闭或 20–30 秒；开启时最后 3 秒滴答变红；计分 = 正确性为主（100 分）+ 速度加分不超过 50 分（按剩余时间线性），避免 Kahoot 式“答得快比答得对重要”；结算同时显示正确率与总分（Blooket 教师按正确率发奖）。（来源：https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019）
- **反馈动效参数**：答对：绿色描边闪 120ms → 缩放 1.0→1.08→1.0（300–420ms）+ 6–10 粒粒子（500ms）；答错：水平抖动 ±8px × 3（260ms）+ 错项红闪 200ms；宝箱/结算：粒子 800–1200ms。落在现有 preset 时长区间（180–900ms）内，新增 6–8 个「反馈」组预设（shake/pop/confetti/flash/heartbeat）。（来源：https://help.seewo.com/easinote , https://www.animiz.cn/）
- **短音效规格**：正确 120–200ms 上行三音、错误 150ms 下行双音、连击升调、金币/宝箱、倒计时最后 3 秒滴答、胜利号角（≤600ms）、护盾破碎、翻牌；默认音量 0.5，全局一键静音，同屏最多 1 个同时发声；希沃也是以「动画音效」开关控制。（来源：https://help.seewo.com/easinote , https://i.yce21.cn/index.php?r=space/theme/content/view&sid=0f2529d4888e44309c8a056c24c2ed79&id=738460&cid=49595）
- **模板玩法变体数量**：每个学科知识点至少覆盖 3 种玩法（配对/分类排序/选词填空或限时抢答），并支持一键换玩法保留内容（Wordwall Switch Template；Wordwall 免费 18 模板、Blooket 29 模式、希沃 10 类课堂活动为参照）；帧演工坊现有 20 套模板、48 个动效，可先给 11 套教学模板各加 1 个变体。（来源：https://anacec.md/files/Sirghi-teza.pdf , https://blooketiq.com/blooket-game-modes/ , https://help.seewo.com/easinote）
- **结算流程时长**：三幕结算总默认 ≤6 秒，任一步可跳过：① 名次倒序揭晓 1.2 秒；② 数据卡（正确率、平均用时、最高连击、最快题）；③ 徽章 + 错题回顾按钮。局末展示「正确率」而非只看总分，必要时按正确率发奖。（来源：https://iopscience.iop.org/article/10.1088/1742-6596/3155/1/012019 , https://readytotell-xjtlu.com/project/2025-collection/baamboozle-gamifying-grammar-and-vocabulary-review/）

### 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件）

- **反馈时延预算（输入 → 首个视觉/声音反馈）**：把“按键/点击 → 首个反馈像素”压到 ≤85ms、音效起播 ≤70ms。Duolingo 实测：CHECK→变色 27–29ms（n=21）、声音 14–15ms、DOM 变化 12ms，选中态 20ms，CONTINUE→下一题 34ms，配对第二下 90ms（偏慢、超 85ms 线）。帧演工坊要点：Web Audio 预解码 + 同帧改色，别等 400ms 横幅走完才算“响应”。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md）
- **正确反馈叠层时长与曲线**：卡片变色 ≤30ms；横幅上滑 400ms ease（clip-path）；进度条 width 400ms + 高光扫过；pop 200ms cubic-bezier(.35,1.8,.35,.83)（约 20% 过冲，“20% 过冲才像有性格”）；错误心脉冲 500ms；节点入场 200–300ms、退场 = 入场 60–80%；同批元素错峰 30–80ms 且上限 12 个；不要从 scale 0 起（用 0.95→1）；庆祝/结算 600–1200ms；按压面下移 4pt/80ms linear，回弹 250ms spring（damping 0.7）；节点按压 0.96→1.0/180ms。以上曲线多为社区逆向规范，需实机自测。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md）
- **连击（combo）阈值与分级**：沿用 Duolingo 分级：第 2 连对显示 “N IN A ROW”，第 5 连对进度条转橙黄，第 5 / 第 10 连对触发全屏 interstitial（约 0.7s，可跳过，实测静音）；课堂版可缩为 3 / 6，并把 interstitial 降级为 1.0–1.2s 的“角色欢呼 + 数字跳动”，每课只保留这一次课中高潮。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md）
- **容错 / 生命值替代方案**：别扣命：Duolingo 错一题扣 1 心（500ms 脉冲），心归零弹免费补满，错题课末重排并标 PREVIOUS MISTAKE。课堂建议：3 次尝试/题 → 答错显示正确答案与解释 → 自动进“回顾队列”；确需紧张感时用可选“3 心挑战模式”，心归零不锁进度、不涉及货币/付费。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://www.uisdc.com/duolinguo）
- **结算页（Lesson Complete）编排**：固定 4 个节拍：① 全屏主色 + 角色（280pt 等效）② 三张卡（得分 / 正确率 / 最高连击）依次弹入，数字 800ms ease-out 滚动 ③ 8–12 片彩纸 1.2s + starburst ④ 唯一 CTA 最后滑入。实测 Duolingo 全屏色 #58CC02、300ms 交叉淡入、500ms 弹簧上滑、XP 环 800ms；首次结算 9 次点按太长，帧演工坊压到 4 拍且可点击跳过。（来源：https://60fps.design/shots/duolingo-lesson-complete-state , https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md）
- **课程密度与节拍**：5–15 分钟课堂课 = 8–15 个挑战 + 1 次课中高潮（第 5 题附近）+ 1 次结算；每分钟至少 1 个可感知奖励节拍（Duolingo 完美 12 题 ≈ 30 beats，机器配速 77–164s/课，真人一课 3–5 分钟）；把“每 5–10 秒一次微反馈”做成编辑器校验。开场 ≤15 秒进第一题（反例：11 屏 19 tap 81 秒）。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://www.uisdc.com/duolinguo）
- **吉祥物 / 角色动画资产**：不做 20 张序列帧；用模块化组合：8 头部 × 8 身体 = 64+ 中性待机变化（Lily 案例），20+ 口型 viseme（10 角色 / 40+ 语言 / 100+ 课程），整包 .riv <1MB。帧演工坊可先做 1 个吉祥物 4 头 × 4 身 = 16 组合 + 3 个事件反应（对/错/连击）+ 4–6s 眨眼待机，事件驱动切换。（来源：https://framer.rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life , https://blog.duolingo.com/world-character-visemes/ , https://blog.duolingo.com/building-character/）
- **音效事件与混音**：事件槽固定且唯一：correct / wrong / combo-5 / combo-10 / lesson-complete / retry / click；正确音 40/40 次一致；错误音下行且与正确音听感互不混淆；音效 ≤400ms、响度归一、旁白/语音播放时 ducking（−8~−12dB）；连击 interstitial 可静音避免连续噪声；音效必须在下次用户操作前触发（否则会被误归因）。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/evidence/experience-director/reward-measurements.md , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/juicy-feedback.md , https://www.uisdc.com/duolinguo）
- **语义色 / 形状 / 按钮 token（社区逆向，需自测）**：正确 #58CC02（深底 #58A700、亮面 #89E219）；错误 #FF4B4B / #E53030；连击 #FF9600；奖励 #FFC800；信息 #1CB0F6；正确卡底 #D7FFB8 / 错误卡底 #FFDFE0；深色画布 #131F24。按钮 56pt 高、16pt 圆角、4pt 立体底边（0 4px 0），按下 80ms 下移 4pt、回弹 250ms spring。投影时提高对比与字号（大屏建议 ≥24pt 等效），对错用颜色 + 图标 + 文字三编码。（来源：https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md）
- **实验设计与上线门槛**：假设先行 + 1–3 个实验臂；以“关键步骤完成率”为主指标（答完第一题比例 / 完成整课比例），把学习指标设为护栏，任何让其显著回退的实验不上线；渐进放量，坏实验暂停而非当结论；Duolingo 的通行门槛是 ≥1% 提升（第三方转述，需核对）。（来源：https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time/ , https://blog.duolingo.com/android-app-performance/ , https://raw.githubusercontent.com/ioannis100/ux-audit/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/dopamine/apps-in-practice.md , https://blog.duolingo.com/how-duolingo-works-with-learners/）
- **连胜 / 习惯类指标（若做课内连胜）**：Duolingo 参照：7 日连胜者次日回访 2.4×、完成课程 3.6×；新连胜动画让新用户 D7 +1.7%；把连胜门槛降到“一课”而非“每日 XP 目标”使 D14 +3.3%、DAU +1%；Streak Wager D7 +14%；leagues 学习时长 +17%；badges DAU +2.4%；红点通知 DAU +6%（约 20 分钟工作量）；成长型思维文案 D14 +7.2%（优于“你真棒”）。课堂 5–15 分钟单次课不适合日连胜，改为课内连胜 + 可跨课的班级进度，避免断签焦虑。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/habit-wellness.md , https://raw.githubusercontent.com/ioannis100/ux-audit/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/dopamine/apps-in-practice.md）
- **无障碍与 reduced-motion**：必须：:focus-visible、role="status" 对错播报、分数/XP 可读（大字号/高对比/文字+数字）、允许缩放、完整可访问名称；prefers-reduced-motion 时用 120ms 淡入替代位移与过冲，结算彩纸/闪白全部跳过；键盘提交（Enter 提交、数字键选区）。Duolingo Web 的无障碍仅 4/10，别重蹈覆辙。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/ux-audits/2026-10-08-duolingo-web/summary.md , https://github.com/Meliwat/awesome-ios-design-md/blob/5d3aeca239caef3ea4080034eb22ab87cc77fa24/design-md/misc/duolingo/DESIGN.md）

### 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究）

- **界面反馈时长阶梯（UI duration tokens）**：把运行时 UI 时长收敛为 8 档：50 / 100 / 150 / 200 / 250 / 300 / 400 / 500–600ms（1000ms 只留给非用户触发的氛围动画）。对应关系：按压与选中 100–150ms；弹出与提示 150–250ms；面板与页面 250–300ms；章节级 300–480ms；庆祝 400–600ms；彩纸 800ms+。同屏所有入场动画总预算 ≤800ms（章节页 ≤1200ms）。现有动画片段最小 40ms、面板默认 320/220ms，可保持但仍需统一 token 命名。（来源：https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html , https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **标准缓动曲线选型（6 条 + 线性保留用途）**：entering 用 cubic-bezier(0.05, 0.7, 0.1, 1)（M3 emphasized decelerate）或 (0, 0, 0.2, 1)；exiting 用 cubic-bezier(0.3, 0, 0.8, 0.15)（emphasized accelerate）；屏内状态变化用 emphasized (0.2, 0, 0, 1) 或 standard (0.4, 0, 0.2, 1)；庆祝用 cubic-bezier(0.34, 1.56, 0.64, 1) 或弹簧；循环环境动效在屏内用 ease-in-out / sine。linear 只允许用于进度条、倒计时与匀速旋转，禁止用于空间位移与用户触发的转场。（来源：https://android.googlesource.com/platform/frameworks/support/+/0f002d9ff8b439c32611f6a04e72955b6946161a/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt , https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md , https://cdn.jsdelivr.net/gh/HKTITAN/duolingo@main/skills/duo-design/references/juicy-motion.md）
- **弹簧（spring）参数**：位移类：阻尼比 0.9、stiffness 700（默认）/ 1400（快）/ 300（慢），允许轻微回弹；透明度、颜色、滤镜类：阻尼比 1.0（临界阻尼，不回弹）、stiffness 1600 / 3800 / 800。庆祝可额外用一次低阻尼弹簧，视觉过冲控制在 10–30% 且不超过 1.5 倍（避免碰撞布局）。现有 EASING_OPTIONS 16 种均为 cubic-bezier，建议新增 spring 作为第 17 种并在 animator 中用解析弹簧或采样曲线实现。（来源：https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md , https://cdn.jsdelivr.net/gh/aiskillstore/marketplace@922a3a85d3a701145f13f315c8c111cc4fba15a6/skills/lottiefiles/motion-design/director/disney-principles.md , https://cdn.jsdelivr.net/gh/aiskillstore/marketplace@f108f525068de829cc136d341bda212011761326/skills/threerocks/sweety-handdraw-video/dependencies/omniailab-ai-director/examples/motion/%E9%95%9C%E5%A4%B4%E5%8D%A1/%E6%95%B0%E6%8D%AE/%E8%AE%A1%E6%95%B0%E5%BD%A9%E7%BA%B8.md）
- **页面与章节转场默认值**：fade：进入 150ms、退出 75ms；shared axis（横/纵滑）：300ms（退出可 200ms，属社区资料）；container transform（卡片/图片→详情）：进入 300ms、返回 250ms，standard 缓动；fade through（无共享元素的关系切换）：300ms，前约 30% 淡出、后 70% 淡入进入；章节过场 450–500ms。当前工作区 DEFAULT_TRANSITION 为 420ms easeInOutCubic，建议默认 fade 改为 200–260ms，并按转场类别预设 duration + easing token。（来源：https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md , https://pub.dev/documentation/material_design/latest/material_design/M3MotionDuration-class.html）
- **游戏内交互反馈基准时间表**：即时 UI 反馈 50–100ms；按钮按下 100ms ease-out（或 150ms 厚边收拢 + 松手弹簧）；「有手感」的响应 100–200ms；菜单/选项切换 200ms ease-out；卡片翻转 300ms ease-in-out；成就弹出 500ms spring；戏剧化瞬间 500–800ms；胜利演出 1000–2000ms（教学场景建议压到 1000–1500ms 且可跳过）。（来源：https://github.com/dylantarre/animation-principles/blob/main/docs/08-by-industry/gaming-entertainment.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **冲击类反馈预算（hitstop / 震屏 / 慢动作）**：小反馈：hitstop 0ms、震屏 0px、粒子 0–4、总时长 80–150ms；中反馈：hitstop 50–60ms、震屏 0–4px/100–180ms、粒子 6–12、总时长 150–300ms；大反馈：hitstop 100–120ms、震屏 6–12px（上限 12px）/150–300ms、粒子 20–40、总时长 250–600ms。旋转 ≤1°；HUD/按钮/数字不参与震动，震动方向背离冲击源；组合特效总时长锁定 100–200ms（超过 400ms 增益归零）。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.jstage.jst.go.jp/article/digrajprocsummer/2026/0/2026_11/_article/-char/en , https://dl.acm.org/doi/pdf/10.1145/3772363.3798911）
- **错峰与入场/退场不对称**：同组元素错峰 30–80ms（建议步长 40ms）；子元素落后父元素 50–150ms，尾部元素停止时间相差 100–200ms；支撑元素先出，主角晚 100–200ms；入场比退场长 30–50%（退场取入场时长的 60–70%）；同屏入场总时长 ≤800ms。（来源：https://cdn.jsdelivr.net/gh/aiskillstore/marketplace@922a3a85d3a701145f13f315c8c111cc4fba15a6/skills/lottiefiles/motion-design/director/disney-principles.md , https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **庆祝与结算编排（数字滚动 / 彩纸 / 冲击环）**：数字滚动 300–600ms（教学可到 800ms），前 1/3 时间跑完约 2/3 数值（easeOutQuart）；入场缩放 0.2→1.3（outCubic）再 1.3→1.0（轻 outBack）；彩纸与冲击环比数字落定早 40ms 触发（0–20ms 像同时，>80ms 像脱节）；彩纸约 52 片（<30 显稀，>80 遮数字），初速 vx 150–450、vy −230～−450，重力 900–1420（≈2.5×\|vy\|），自旋 ±750°，单片错峰 ≤60ms；整体 800ms–1.5s 内完成、可跳过，每课仅一次全屏庆祝。（来源：https://cdn.jsdelivr.net/gh/aiskillstore/marketplace@f108f525068de829cc136d341bda212011761326/skills/threerocks/sweety-handdraw-video/dependencies/omniailab-ai-director/examples/motion/%E9%95%9C%E5%A4%B4%E5%8D%A1/%E6%95%B0%E6%8D%AE/%E8%AE%A1%E6%95%B0%E5%BD%A9%E7%BA%B8.md , https://screensdesign.com/articles/mobile-app-celebration-screen-examples/ , https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md）
- **镜头与画面震动边界（投影/大屏友好）**：震屏 2–4px（1080p 基准）、最大 12px、100–300ms 衰减；位移 + 旋转 ≤1°；不做持续摇晃；避免约 0.2Hz 的持续振荡；避免视野边缘的持续运动；大范围位置变化用淡出-淡入代替；闪光 ≤3 次/秒（WCAG 2.3.1），全屏发光/暗角过渡 ≥100ms；建议对投影模式自动收紧（关震屏、缩短 20%）。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://developer.apple.com/design/human-interface-guidelines/motion）
- **可访问性与降级**：三档触发：系统 prefers-reduced-motion、播放器「低动效模式」开关、静音/无声课堂模式。降级规则：关闭位移、缩放、回弹、震屏、彩纸，保留 ≤150ms 淡入淡出；时长压向 0–100ms；保留文字确认与音效；关键信息不依赖动效；任何动画不得阻塞操作（可立即完成或跳过）。（来源：https://developer.apple.com/design/human-interface-guidelines/motion , https://cdn.jsdelivr.net/npm/oh-my-design-cli@2.0.6/web/references/duolingo/DESIGN.md , https://screensdesign.com/articles/mobile-app-celebration-screen-examples/）
- **从游戏与动画产品借来的视觉引导模式**：状态变化时高亮「当前可达/可操作」节点并随状态迁移；长列表每步 100ms 补间 + 提前约 0.3s 显示位置指示器；菜单超过 16 项不用环形，超过约 36 项用分页而非长滚动；颜色线索必须叠加形状/描边/高亮，不能只靠颜色。（来源：https://usecaddie.app/s/can-i-fix-zeldas-ui-using-unity , https://www.gamedeveloper.com/design/making-the-impossible-possible-in-i-monument-valley-i-）
- **音画同步**：把每个动效与其音效视为同一 cue：同帧触发、以较长者时长为准（参考 Duolingo ABC 的 awaitAll）；目标音画偏差 ≤40ms；冲击类音效可比画面提前 0–20ms；连续重复触发时音高/采样随机化 ±5–10% 防疲劳。（来源：https://cdn.jsdelivr.net/gh/HKTITAN/duolingo@main/skills/duo-design/references/juicy-motion.md , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://developer.apple.com/design/human-interface-guidelines/motion）

### 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单

- **元素入场/构建动画时长（构建级）**：单个元素 300ms（Fade 300ms 最佳，硬上限 ≤500ms）；新信息应在点击后 ~300ms 内出现；1000ms 的入场视为“空等”，避免。帧演工坊现有预设多在 480–900ms，建议新增“快入场”260–320ms 档给正文/列表，560ms 以上只留给标题与主视觉；教学模板目标每页 enter 型动画 ≤5 个、单个 ≤500ms。（来源：https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://expertslides.com/guides/dynamic-presentations , https://raw.githubusercontent.com/hugohe3/ppt-master/main/skills/ppt-master/references/animations.md）
- **同屏错峰（stagger）**：快速铺满 100ms/项；需要被感知的序列 200ms 步进（0.2/0.4/0.6/0.8s）；镜头内对象入场 300–500ms；ppt-master 默认 0.2s。帧演工坊封面现为 11 项、delay 0→960ms 递增，建议改为 3 组 × 200ms：标题 0 / 主体 200 / 操作按钮 400。（来源：https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://helion360.com/blog/dynamic-prezi-presentations-advanced-animation-techniques , https://raw.githubusercontent.com/hugohe3/ppt-master/main/skills/ppt-master/references/animations.md）
- **页间转场与 Morph 时长**：整套统一 1 种主转场：500–1000ms、绝不 >1500ms；Morph 常规 1000ms（默认 2000ms 太慢），小位移 500–700ms，大形状 1000–1500ms，极限 2000ms，3D ~2000ms；hover-zoom 型 300–500ms；直通页 10ms fade + 自动换片 0s。帧演工坊现有 460–620ms 可保留，但应统一为 1 种主转场 + 1 种章节强调转场（600–800ms）。（来源：https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://expertslides.com/guides/dynamic-presentations , https://www.hubsite365.com/en-ww/pro-office-365/crm-pages/reveal-timeline-images-in-powerpoint-with-morph-transition-df35a11a-a72d-4fd9-bdf1-42d74b07f13c.htm , https://support.microsoft.com/nb-no/powerpoint/morph-transition-tips-and-tricks）
- **镜头级 zoom 时长与停留（Prezi 式）**：沉浸/故事叙事 3000ms（Prezi 官方口径）；课堂现场讲解 800–1500ms（防晕动、跟得上）；每个焦点停留 500–1500ms；对旁白/录播对位误差 ≤500ms；全片 ≤12 个镜头步；总览（zoom-out）至少 2 次（开场预览 + 章节/结尾回顾）。（来源：https://prezi.com/page/vUW76cvh3XhoypyqLYTtTK/mastering-the-mountain-trail-zoom , https://helion360.com/blog/dynamic-prezi-presentations-advanced-animation-techniques , https://helion360.com/blog/prezi-style-animation-synchronized-voiceover-upgrade , https://hci.rwth-aachen.de/publications/hess2011a.pdf）
- **空间层级与内容密度**：层级 ≤3 级（内容→主题→子题）；主主题 3–5 个、每个 2–4 个子屏；典型 20–30 帧；每屏正文 ≤40 词（检索摘要）；字号底限：标题 ≥60pt、正文 28–36pt、细节 ≥18pt；主色 2–3 个；旋转 ≤5° 且全片 ≤2 处，避免 90°+ 与反向旋转。（来源：https://hci.rwth-aachen.de/publications/hess2011a.pdf , https://helion360.com/blog/dynamic-prezi-presentations-advanced-animation-techniques , https://helion360.com/blog/prezi-style-animation-synchronized-voiceover-upgrade , https://www.tutkit.com/en/text-tutorials/28337-prezi-presentations-design-guide-with-three-practical-examples）
- **每页动效与点击预算**：≤2–3 个动画对象/页；≤1 个主运动；点击 ≤2–3 次/页（“一页十次点击”是反模式）；自动播放每页默认 5 秒（纯图文）或跟随媒体（11 秒视频 = 11 秒）。对照基线 15.3 次 animate()/页 → 目标 enter ≤5 个/页，且每页至少 1 个 click/hover 触发的反馈。（来源：https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://expertslides.com/guides/dynamic-presentations , https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://www.canva.ccn/en/help/adjust-video-playback-cn/）
- **闯关/逃生室结构**：30 分钟时间盒；4–5 个任务 / 至少 4 个谜题；4–6 句故事开场；每关 1 个谜题 + 1 条隐藏线索 + 1 个“回 hub”入口；难度三档（Rear Window 共 9 个场景）；答错 → 解释 + Try Again + 返回；答对 → 下一关；终点展示通关码/证书；hub 显示 已完成 x/4。（来源：https://view.genially.com/6b06d7cfe9800846f4fc4c9f , https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://genially.com/gamification/rear-window/）
- **交互反馈与可供性（affordance）**：hover 可用 → Zoom/Pop，锁定 → Wobble；tooltip 在 hover/focus 后 200–300ms 出现；可点元素带文字或图标提示（如“点击查看”）；作答前选项统一中性色、不绿/红剧透；点击后反馈 ≤100ms 启动、完整入场 ≤300ms；反馈后停 600–800ms 再推进；同一元素可同时挂 click 与 hover 两套动作。（来源：https://genially.com/gamification/rear-window/ , https://genially.com/features/interactions-and-animations/ , https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md）
- **循环/静置与聚焦参数**：循环 5–10 秒（圆形路径 10s、生长 5s、路径 8–15s、旋转 10s），关闭 Smooth Start/End；非活动元素 30% 不透明度、活动 100%；遮罩背景约 70% 不透明；避免闪烁型循环（NN/g 点名闪烁倒计时是 dark pattern）。（来源：https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md , https://expertslides.com/guides/dynamic-presentations , https://www.nngroup.com/articles/animation-purpose-ux/）
- **模板停留时长基线（Canva 对照）**：纯图文页默认 5s；含 11s 视频的页 11s；元素级出现/消失可单独设置；速度 0.25x–2x；图生视频固定 5s、无音频（检索摘要）。→ 建议模板每页写入 targetDurationSec（讲解页 15–40s、互动页 10–20s、闯关页按任务），编辑器显示“停留预算 vs 动画总时长”。（来源：https://www.canva.cn/en/help/adjust-video-playback-cn/ , https://www.canva.com/zh_tw/help/trim-videos/ , https://www.canva.cn/help/image-to-video/）
- **帧演工坊改造基线→目标 KPI（本地源码统计）**：基线：11 套教学模板 118 页、约 1811 次 animate()（15.3/页）、enter 约 94%、click 34 次、hover 4 次、每套混用 9–11 种转场、转场 460–620ms。目标：enter 占比 ≤60%；每页至少 1 个 click/hover 触发的反馈；每页 enter ≤5 个；每套主转场 1 种（+1 种章节转场）；新增 morph 上限 2000ms、镜头级 800–1500ms 规范。（来源：https://elpd.com.ua/en/blog/genially-for-teachers-interactive-presentations-games/ , https://expertslides.com/guides/dynamic-presentations , https://github.com/fralapo/awesome-agent-skills/blob/6f48f3e3b6e6d39fcfcc568ad21ce80dfb24041e/skills/slide-software-techniques/chapters/ch03-powerpoint-animation-recipes.md）

### 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法

- **掌握度等级阈值（Khan Academy）**：Attempted <70%；Familiar 70–99%；Proficient = 100%；Mastered = 已 Proficient 后在混合技能测评中再答对。帧演工坊可把每套模板的技能卡做成 3 枚徽章（熟悉/熟练/掌握），结算时高亮「升级的技能」。（来源：https://support.khanacademy.org/hc/en-us/articles/5548760867853-How-do-Khan-Academy-s-Mastery-levels-work , https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **掌握挑战规格与冷却（Khan Academy）**：6 题覆盖 3 个已练技能（每技能 2 题）；2 题都对升级、1 对 1 错不变、2 题都错可能降级；两次挑战至少间隔 12 小时（检索摘要，原页面 403 未能抓取）。可做成「跨页面随机 6 题 + 本地时间戳冷却」。（来源：https://support.khanacademy.org/hc/en-us/community/posts/4406784321805-How-do-I-master-unique-skills）
- **能量点数值结构（Khan Academy）**：首次练习答对 75 点、掌握挑战答对 50 点、已练技能答对 5 点、完成 5–10 题练习 +100 奖励；连续 15 题后衰减到底值 5；有 ×1.25（总结性）/×3（推荐练习）/×5（未熟练）倍率；答错不扣分。建议只取「答错也小幅给、本地累计、不公开排名」三条行为特征。（来源：https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf , https://khanacademy.fandom.com/wiki/Energy_Points , https://raw.githubusercontent.com/jruiperezv/ALAS-KA/master/consts.py）
- **单次练习题量（Khan Academy）**：练习 4–11 题聚焦单一技能；测验 2–4 个技能；单元测试 5–10 个技能；重试次数不限。帧演工坊一个互动关卡可设计 3–5 次操作 + 2–3 道反思题，保持每次尝试 1–3 分钟。（来源：https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **反馈文案长度与判定时机（Khan Academy）**：每题后即时反馈；错误解释 1–2 句（20–60 个中文字，Shute 的 manageable units）；给出「再试一次 / 看分步解法」二选一；若学生选择继续，默认展示示例解法。（来源：https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **练习时长与效果（Khan Academy）**：每周 ≥30 分钟与标准化测试成绩提升相关；平台常见使用 60+ 分钟/周。课堂单次活动可设计 8–15 分钟，课后建议 10 分钟/天。（来源：https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **PhET 访谈规模与引导问题数量**：每个模拟版本 4–6 名学生做 30–60 分钟出声思维访谈（累计 250+ 次、100+ 学生）；打开模拟前最多给 1–2 个概念性问题，结构为「预测 → 玩 → 修正预测」。（来源：https://cwsei.ubc.ca/files/outcomes/events/Adams_talk_Feb09.pdf , https://phet.colorado.edu/en/research）
- **引导强度与探索行为（PhET，检索摘要）**：轻度引导 85%、中度引导 68%、重度引导 9% 的学生会操作探索性功能（Acid-Base Solutions，n=210，p<0.0005）；自由探索（Molecule Polarity，80 人）自发探索 23 个功能中的 18 个、64% 发言切题。文字指令控制在「1–2 个问题 + 少量按钮」。（来源：https://research.ebsco.com/c/ylm4lv/search/results?q=AR+%22Perkins%2C+Katherine+K.%22&skipResultsFetch=true&sqId=sq%3A76fc97c4-a155-4787-91e1-15b0fb5edc4d）
- **Desmos 课堂节奏编排**：开场 2–3 屏低门槛热身；暂停时挑 2–3 个对比答案投屏（可匿名）；讨论后再放行；每轮以「把口语推理写成正式符号」收束；之后进入独立练习或出门条。（来源：https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/desmos-classroom-activities.md）
- **GeoGebra 交互工作表实测指标**：18 份工作表、44 名学生、2 周：86.4% 认为交互图形助空间想象、68.2% 认为滑块助理解规则、72.7% 认为即时核对减少怕错、90.9% 认为界面直观、70.5% 认为更有趣；约 20% 会机械操作。建议 2–3 次失败后自动给分步帮助。（来源：https://epubl.ktu.edu/object/elaba:301100445/301100445.pdf）
- **课堂暂停 / 匿名 / 实时统计（GeoGebra Classroom）**：PAUSE 一键锁定学生屏幕，HIDE NAMES 匿名投屏，选择题柱状图与作答名单随提交实时更新，缩略图可点开放大预览（刷新约 4 秒仅见检索摘要，未核实）。（来源：https://www.geogebra.org/m/xtrcprek）
- **视频在平台中的实际占比（反直觉参数）**：某学区一学年平均只用 29 个教学视频，教师不要求看，视频是「没有其他帮助时的最后手段」；学生更想要答错即提示。不要把「视频内嵌问题」当主线，资源优先投给练习内提示与示例解法。（来源：https://uat-etd.ohiolink.edu/acuat/odb_etd/ws/send_file/send?accession=ucin153027392910497&disposition=inline）
- **教师端数据利用率（Khan Academy）**：不到 30% 的教师会定期查看平台数据；学生端/教师端输出应当是「推荐动作」而不是一堆仪表盘。（来源：https://www.assessment-for-learning.org/_files/ugd/e901ef_4f965e6803fe42de9064915acf0ce766.pdf）
- **帧演工坊工程建议值（工程推导，非文献实测）**：滑块拖动到画面更新 ≤16.7ms（60fps 一帧）；松手到判定反馈 150–250ms；正确 pop 120–180ms、错误 shake 180–220ms；提示固定 3 级；连错 3 次自动展开 4 步示例解法；单段 UI 动效 ≤400ms；反馈音 <200ms；一次只暴露 1 个主控变量。

### 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级）

- **交互响应时间阈值（100ms / 400ms / 1s / 10s）**：点击、答题或拖动后 ≤100ms 必须看到变化（按压态、颜色、进度条起动）；≤400ms 完成响应起步（Doherty 阈值，1982 年 IBM 研究把 2 秒基准压到 400ms）；1 秒内保持连续不打断心流；超过 10 秒必须给进度百分比。帧演工坊：反馈动画要与事件分发同帧启动，wait 动作放在反馈播完之后而不是之前。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://lawsofux.com/doherty-threshold/）
- **动效时长表（按元素大小与触发频率）**：按钮/开关/按压反馈 90–120ms（Carbon 的 micro-interaction 窗口）；卡片翻面与中型转场 200–300ms；页面进场约 300ms、退场 200–250ms 且比进场更快；大位移/全屏转场上限 400ms，500ms 起明显感到拖沓；高频交互（一天几十次）<150ms；低频里程碑（首次通关、结算）可用 400–700ms。Carbon token 参考：70 / 110 / 150 / 240 / 400 / 700ms。建议把 48 种动画预设的默认时长统一到该区间，并在编辑器显示「本页动画总时长」。（来源：https://www.nngroup.com/articles/animation-duration/ , https://carbondesignsystem.com/elements/motion/overview/ , https://atlassian.design/foundations/motion）
- **缓动曲线选择**：入场用 ease-out：cubic-bezier(0, 0, 0.38, 0.9) 或 (0.2, 0, 0.38, 0.9)；退场用 ease-in：cubic-bezier(0.2, 0, 1, 0.9) 并更快；位移、缩放、重排用 ease-in-out；避免 linear（机械感）；bounceIn/elastic 类弹跳过 1 次只留给奖励时刻，正文入场不要用。（来源：https://www.nngroup.com/articles/animation-duration/ , https://carbondesignsystem.com/elements/motion/overview/ , https://atlassian.design/foundations/motion）
- **入场编排与每页动画预算**：单页入场 2–4 个揭示步，元素错峰 80–120ms，每步 250–400ms，入场总时长 ≤1–1.5s；整页（含自动揭示）动画总时长 ≤2.5–3s；同一时刻只保留 1 个主导焦点；环境循环动效周期 8–16s、幅度 ≤5%、同屏 ≤1–2 个。编辑器对「同时运动对象 >3」或「本页动画 >3s」给出警告。（来源：https://atlassian.design/foundations/motion , https://www.nngroup.com/articles/animation-duration/ , https://carbondesignsystem.com/elements/motion/overview/）
- **文本与选项密度**：标题写断言句（≤20–24 字）；讲解页要点 ≤4 条、每条 ≤2 行、投影字号 >20pt；段落行宽 50–75 字符；选择题 3–4 个选项（Hick：T=b·log₂(n+1)，选项翻倍只增加一个常数 b 的决策时间，但现场作答宜 ≤4 且减少干扰项）；渐进披露层级 ≤2 层。（来源：https://en.wikipedia.org/wiki/Death_by_PowerPoint , https://www.assertion-evidence.org/ , https://en.wikipedia.org/wiki/Hick%27s_law , https://www.nngroup.com/articles/chunking/ , https://www.nngroup.com/articles/progressive-disclosure/）
- **正确 / 错误反馈动作组参数**：正确：0.6–1.2s 庆祝——卡片 scale 1.0→1.08→1.0 约 180–220ms；彩纸/星光 60–120 粒、持续 0.8–1.5s；上行音效 0.3–0.6s；结束后「继续」按钮立即可用。错误：左右抖动 ±4–6px、150–250ms；红边/红底 0.2s 内；下行音效 ≤0.45s；立即显示「错在哪 + 提示」；不扣分、可重试，当页第 1 次错只给提示、第 2 次给完整解析；同屏不叠加两个大反馈。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://en.wikipedia.org/wiki/Game_feel , https://carbondesignsystem.com/elements/motion/overview/）
- **练习节奏与掌握阈值**：每 2–3 页（约 3–5 分钟）插入 1 次低风险检索；每节课 3–5 次互动，至少 1 次生成式（填空/排序/连线），短答/生成题优于纯选择题（若全是选择题则至少 2 次排序或连线）；每 1–2 页至少 1 个可点/可拖/可滑动作；掌握阈值 80–90%；课末 1 次错题回看；倒计时默认关。（来源：https://en.wikipedia.org/wiki/Mastery_learning , https://en.wikipedia.org/wiki/Testing_effect , https://en.wikipedia.org/wiki/Bloom%27s_2_sigma_problem , https://en.wikipedia.org/wiki/Visible_Learning）
- **进度与结算参数**：进度显示「X/Y」+ 分段条；每完成 1/4–1/5 触发 0.3–0.5s 小庆祝；结算页 2–4s 可跳过，结构为掌握度（正确率×完成度）→ 1 个最佳瞬间 → 1 个最易错点 →「再学一次/下一课」；反馈按峰终定律以最强项收尾；不公开排名，竞赛用团队匿名或个人最佳。（来源：https://en.wikipedia.org/wiki/Peak%E2%80%93end_rule , https://en.wikipedia.org/wiki/Flow_(psychology) , https://en.wikipedia.org/wiki/Self-determination_theory , https://en.wikipedia.org/wiki/Mastery_learning）
- **镜头聚焦参数**：聚焦缩放 1.15–1.5×、300–450ms、ease-out；平移幅度 ≤屏宽 10–15%；非焦点元素降透明到 30–40% 或降饱和 60%；每页最多 1 次聚焦、聚焦链路 ≤3 个对象；reduced-motion 下改为 2–3px 高亮描边 + 箭头，不做缩放/视差。（来源：https://en.wikipedia.org/wiki/Split_attention_effect , https://atlassian.design/foundations/motion , https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion）
- **音效层参数（与仓库现有合成音对齐）**：单击 0.16s / 1320Hz（已有 click）；正确用三音上行 0.54s（523→659→784Hz，已有 chime）；错误用两音下行 0.44s（880→660Hz，已有 alert）；完成用 0.58s sparkle 或 0.72s gong；同一时刻最多 1 个音效，同类 150ms 内去重；音效比旁白低 12–18 dB；旁白播放时可延后提示音；提供全局静音并记住偏好；错误音避免高频刺耳长音（≤0.45s）。（来源：https://en.wikipedia.org/wiki/Split_attention_effect , https://en.wikipedia.org/wiki/Game_feel）
- **性能与闪光安全预算**：目标 60fps（60fps 换算约 16.6ms/帧），把每帧脚本与更新压在 ~8–10ms 内；只动 transform 与 opacity（web.dev 示例：top/left 动画 37ms rendering + 79ms painting、掉帧 50%；transform 版为 0、掉帧 1%）；同屏粒子 60–150，低配模式 ≤30 并关闭模糊/滤镜；禁止整屏闪白（≤3 次/秒，闪烁面积不超过 10° 视野的 25%，≈341×256 CSS px）；始终响应 prefers-reduced-motion 与运行时 reducedMotion 钩子。（来源：https://web.dev/articles/animations-guide , https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html , https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html , https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion）
- **课堂投影 vs 自主探索的双模式节奏**：投影模式：教师点击推进，单页互动 10–60s，默认关自动翻页与倒计时，字号 ≥20pt，每页 1 个主讲点；自主探索模式：显式「下一步」按钮、可重玩、可回上一题、localStorage 断点续学、可选进阶挑战。两种模式共用同一模板，只切换 autoAdvanceSec、计时器与下一步提示。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://en.wikipedia.org/wiki/Flow_(psychology) , https://en.wikipedia.org/wiki/Mastery_learning）
- **叙事钩子密度与承接句**：每 2–3 页一个「悬念 → 验证 → 揭晓」；每页开头 1 句承接（≤20 字，写清上一页结果与这一页目标）；整节课 1 个总问题（开场提出、结算回答）；叙事文字总量不超过本页知识点文字的 1/3，避免多余细节效应。（来源：https://en.wikipedia.org/wiki/Educational_game , https://en.wikipedia.org/wiki/Serial-position_effect , https://en.wikipedia.org/wiki/Cognitive_load）

## 五、常见设计陷阱

- **让操作难度压过知识难度**：IOP 2025 中 Gimkit 获评游戏性最强，但 30 名在线反馈学生多数表示「跳不上去」所以最不喜欢；学习吃力的学生反而靠运动技能获得满足。帧演工坊的「打地鼠/迷宫/飞机/弹幕」类玩法必须提供低门槛替代操作（点选、键盘 1–4、自动瞄准），并把技巧型玩法标记为「可选/课后」，不能作为唯一通关路径。
- **时间压力与常驻分数制造焦虑**：Kahoot 的学生负面反馈集中在长题来不及想、不想等别人、计时与持续显示分数让人紧张（IOP 2025）。帧演工坊默认应关闭计时或给 ≥20 秒宽松计时，投影模式提供「暂停讨论」；积分板可设为「只升不降」的名次条，避免实时掉名次。
- **随机惩罚与偷分让弱队放弃、让排名失真**：Baamboozle 有 −50 分、重置等负向事件，所以才有 Classic Jr 温和档；Blooket 的 Cyber Hack 被 mission.io 指出「排行榜衡量的是黑入而不是知识」，Deceptive Dinos 的欺骗机制同理。帧演工坊需提供「温和 / 竞技」两档，默认温和（只出正收益），竞技巧单次偷分 ≤ 对方 20%、单局 ≤1–2 次，且结算以正确率为主、总分为辅。
- **只做还原/辨认，停在「回忆层」**：mission.io 指出 Blooket 所有模式只核对回忆，不要求把知识迁移到新问题；希沃的分类/配对、Wordwall 的配对/打地鼠同样偏辨认。帧演工坊的教学模板应把游戏放在概念检查之后，紧接一个操作型/模拟型节点（如改变光合作用变量后看结果），否则会强化「像做电视节目问答」而不是「像玩一个世界」。
- **游戏化不保证提分（学术证据）**：ERIC 2025 的 4 周实验显示 GBFL 组与传统组学业增益无显著差异（+35.19% vs +39.42%，p=0.07），只有满意度/愿意继续（4.54 vs 3.73）与兴趣更高；Kennesaw 学位论文（检索摘要）也提到「从游戏心态切回学习」的过渡困难与赶进度现象。因此游戏后必须接一页总结/讲解，并在结算里呈现错题与解析（希沃教师建议同样强调游戏后总结）。
- **学情数据蒸发：投屏式玩法没有个人记录**：Baamboozle 只有队伍分、无个人记录、不能导出（reemo）；Wordwall 要靠 My results 才看得到结果；希沃课堂活动计分与音效还需在属性面板手动开启。帧演工坊导出独立 HTML 时如果只放动画不落地数据，老师课后拿不到任何反馈。应在运行时本地记录每题正确率、用时与错题并生成可复制的成绩单。
- **音效与动画过载（投影场景尤甚）**：希沃把「动画音效」做成可开关属性；课堂投影往往无耳机、多台设备同时出声。帧演工坊的反馈音效应 ≤600ms、默认音量 0.5、同屏最多 1 个同时播放，并提供全局一键静音；动效要短于 500ms 且不遮挡题干，避免「看特效而没看题」。
- **把最响的反馈铺满每一步（juice 通胀）**：Duolingo 把全屏 celebration 只放在 5/10 连击、课末结算、连胜里程碑这几个稀有节点；juicy-feedback 明确把“每个交互都一样 juicy”列为反模式，没有对比，juice 就变成噪音。帧演工坊若每题都撒彩纸，学生两题后就会免疫，还会拖慢 5–15 分钟的课堂。
- **照搬“生命值 + 付费恢复”的惩罚性设计**：Duolingo 错一题扣 1 心，心归零用免费补满，但商店仍在卖补心（350 宝石）与连胜保护（200 宝石）；用户研究里已有学习者在失心/广告/等 24 小时恢复时感到挫败。课堂投影和学生自主探索是教育场景，扣命、付费墙、随机宝箱都不该出现——应改为“可重试 + 错题回收”。
- **照搬跨天连胜 / 日活打卡到 5–15 分钟单次课**：连胜靠“明天再来”的损失厌恶（第 2→3 天 +50% vs 第 200→201 天 +0.5%），配套是断签、红点、推送与愧疚文案（退出弹窗）。课堂场景 5–15 分钟一节课，没有跨天钩子；照搬只会制造焦虑与“教育版多邻国”的违和感。迁移时改成课内连击 + 单元里程碑 + 班级进度。
- **照搬超长开场与 9 次点按的首次结算**：Duolingo 首次进入 11 个 onboarding 屏、19 次点按、81 秒（快进 36 秒）才到第一道正确题；首次结算 9 次点按 / 22 秒；还有 ≥4.06s 无按钮的死段。这些是审计明确建议压缩的问题。课堂只有 5–15 分钟，开场必须 ≤1 屏，结算 ≤4 拍可跳过。
- **音效随机、不固定，或与视觉错位/归因不清**：Duolingo 正确音 40/40 次完全相同，错误音单独一条且与正确音听感可区分；走查特别指出“音效只有在下次用户动作前触发才算数”（曾把下一题语音误当连击音）；连击 interstitial 本身静音。若音效从随机池抽、或延迟到动画结束才播，学生根本无法把声音和动作因果绑定，反馈就散了。
- **用序列帧/视频做角色与庆祝动画**：Rive 案例的答案是模块化 + 状态机：8 头 × 8 身 = 64+ 组合，整包 <1MB，10 角色 20+ 口型覆盖 40+ 语言。若用 20 张 PNG 逐帧，导出 HTML 的离线包和 Pixi 纹理内存会迅速膨胀，投影机（低配/无独显）上首屏和掉帧都会崩。用分层 sprite + tween/状态机才能控住体积与帧率。
- **缓动/缩放/无障碍细节做错**：社区规范与原则都强调：不要从 scale 0 起（用 0.95→1）、不要线性缓动用户触发事件（“线性读起来像机器”，20% 过冲才像有性格）、位移与过冲在 prefers-reduced-motion 下要退化为 120ms 淡入。Duolingo Web 自身也因缺 :focus-visible、缺 role="status"、XP 数字不可读、禁缩放而在无障碍仅得 4/10——投影与读屏场景会直接失分。
- **只测毫秒，不测学习/完成率；或用装饰动画冒充反馈**：Duolingo 用关键步骤转化率而不是延迟做性能目标，并设学习指标护栏（Plus 离线广告增收但伤留存/DAU 被否）；2026 tabs 改版也删掉了“占空间却不传递信息”的装饰插画。帧演工坊如果只优化动画时长，会漏掉“答完第一题比例、整课完成率、正确率变化”；只加会动的装饰而不表达状态/因果，等于把 PPT 换成了 PPT 动效。
- **对未成年人用损失厌恶/愧疚文案或伪装倒计时**：审计的“黑名单”只允许对成年人在有说明的前提下使用损失框架/伤心猫头鹰退出页；对儿童绝不能用愧疚文案、假倒计时、付费随机或付费墙推动，且不能用“哭脸鳄鱼”式退出弹窗。课堂产品还涉及学校与家长，任何胁迫式留存都会带来信任与合规风险。
- **照搬游戏「不可跳过的仪式感」**：任天堂玩家自己也吐槽 BotW / 智慧的再现 物品栏与 ACNH 机场过场、合成动画过长；糖豆人淘汰后还有 15–20s 观战（检索摘要）。课堂投影场景下老师反复翻页、学生反复答题，超过 600ms 且不可跳过的演出会直接拖慢课堂。对策：任何 >600ms 的演出必须可按空格/点击跳过或立即完成；全屏庆祝每课仅一次。
- **把回弹与夸张用在所有交互上**：Duolingo 把 ease-bounce 限定在庆祝语境；错误反馈不应使用夸张抖动或 bounce，用 ease-in-out 的短抖动 + 轻微位移即可（Disney 改编版：Error shake = Timing + Slow in/out + Staging，无 Exaggeration）。否则学生会把「做错」读成滑稽或混乱。
- **到处用线性缓动或默认 ease**：Headspace 明确把 easy ease 与默认缓动列为反模式；线性用于空间位移会显得机械；Duolingo 社区规则也说用户触发的动效禁用线性。线性只留给进度条、倒计时、匀速旋转。
- **动效成为唯一反馈通道，且庆祝早于成功确认**：Apple HIG：不可把动效当唯一信息通道，需同时提供触觉/声音；Screens Design：庆祝必须在写入/确认之后，撤销后要抑制，关闭声音和动效时成功仍要可读。课件里要防：答对只有粒子没有文字/音效；保存/导出动画跑完后才发现失败；学生关了动效就看不到对错。
- **重复庆祝、每次答对都撒彩纸**：Screens Design：只有首次成功播完整动画，后续保留同一确认页但降级；不可串联两个全屏庆祝；要用稳定的完成 key 去重，防止恢复、重试、返回时重播。课堂里连续 10 道题都用 800ms+ 彩纸会让成就感「通胀」。
- **错峰无限拉长、入场总时长失控**：每个元素间隔 100ms、8 个元素就是 800ms，再加每个 400ms 动画，学生要等 1.2s 才能读题。正解是 step 30–80ms、同屏总预算 ≤800ms、先关键后装饰，退场比入场快 30–50%。
- **震屏、闪烁与边缘动效超限，投影环境更严重**：WCAG 2.3.1 要求 ≤3 次闪光/秒；Apple HIG 警告约 0.2Hz 持续振荡和视野边缘运动会引起不适；教室大屏上 6px 以上的震动和持续晃动最容易被读成「花哨」，也可能影响对晕动敏感的学生；HUD、按钮、数字不应跟着抖。
- **把社区整理当官方规范、把检索摘要当一手数据**：Duolingo 没有公开设计系统站点，本轮引用的时长 token 来自社区 skill 仓库（oh-my-design-cli、HKTITAN/duolingo）；Headspace 页面抓取被截断只有摘要；ACM 2025 与 RSOS 2026 原文 403 只有检索摘要；Among Us、Kahoot、Stardew Valley（仅检索到用 Flow Theory 分析 UI 反馈的论文摘要）本轮未找到可信的一手动效规范。这些数字只能作为「可参考的起点」，不能写成「XX 官方规定」。
- **reduced-motion 只做一半，或用动画锁死操作**：常见错误：只关 CSS 过渡，PixiJS 关键帧还在跑；或反过来把 reduced-motion 做成「全部消失」导致成功提示也看不到；以及让人等动画播完才能操作（Apple HIG 明确反对，尤其对重复观看的动画）。正确做法：停位移/缩放、保留淡入与文案、时长压到 0–100ms、任何时刻可点可跳过。
- **忽略「无图形起点」的转场与「只靠颜色」的引导**：ACNH 明确：刷入式没有图形起点就省掉第一段；渐入式用于只有轮廓图标的硬件按钮切换，避免分散注意力。Monument Valley 提醒：只靠颜色区分、没有高亮或形状差异，玩家会忽略。课件里应杜绝所有页面套同一种 zoom 转场，以及只换颜色不换形态的可交互提示。
- **把「加动画」等同于「去 PPT 感」**：NN/g：无目的的转场与装饰性动画是挫败来源，周边视觉会被运动强制吸引；同一时间 5 个动画会互相削弱注意力。ExpertSlides：「一屏一个运动读起来像电影，三个同时就是混乱」；ELPD 把每页 2–3 个动画对象定为上限。帧演工坊当前平均 15.3 次 animate()/页、94% 是 enter 自动入场，继续加只会更像 PPT。真正要改的是把自动入场换成 click/hover 驱动的“操作→后果”。
- **把 PPT 习惯带进空间/互动工具：逐页搬运、用框当幻灯片、每页换转场**：Hess 的研究里 9/50 把矩形框当幻灯片框、5 份路径在主题区内来回跳、5 份缺总览；29/50 的旋转是装饰性的（常 90°+ 反向），损害空间认知。ExpertSlides 建议整套演示统一一种转场风格。当前帧演工坊每套教学模板混用 9–11 种转场（460–620ms），观众每页都换「电影语法」，正是“PPT 翻页（带花式转场）”的观感来源。
- **旋转与大幅镜头运动引发晕动与迷失**：Prezi 的 UX 研究者（检索摘要）提到早期旋转让观众像“晕船”，促使产品收敛旋转；Helion360 指出镜头太快导致 motion sickness、太慢“杀死能量”，0.8–1.5 秒是平衡点；Prezi 官方也把慢速缩放与缓动当作防晕手段。教室投影更严重（后排距离远、视角差）。建议：旋转默认 0（上限 ±5°、全片 ≤2 处）；zoom 比例控制在 1.0–2.5x；不做反向旋转。
- **交互不服务学习目标，变成“点着玩”**：CyL 研讨会：交互 = 用户动作 + 可见后果，不是漫无目的的点击；ELPD：“不为学习目标服务的互动不要加”；NN/g 渐进披露：超过约 2 层、多个入口会让人迷路。Genially 逃生室指南（检索摘要）还提醒：选择按钮在作答前不要用绿/红着色，会剧透答案；每页要留回 hub 的路。帧演工坊的 hotspot 若没有明确提示与后果，学生会点一圈回到原地，反而更“空”。
- **Morph / 跨页配对的坑**：微软官方：同类型 + 同 `!!` 名称才配对，`!!` 不会与无前缀对象配对；图表只交叉淡化；一个洞以上的自定义形状无法几何变形；两个形状的编辑点数量/方向要接近；用 Apply to All 改时长会顺带覆盖自动换片时间；残留入场动画会让本应停留的对象先消失再出现；旧版 Office、网页版与投屏的渲染不同。配对失败时 Morph 退化为淡入淡出，观感比普通转场更“跳”。实现时必须做预览校验与退化提示。
- **进度不可见、没有回头路**：Prezi 依靠总览重置空间方位（33/50 使用总览，5 份缺总览被列为弱点）；Genially 把菜单当进度界面并让每页能回 hub；Nearpod 的教师端实时视图本质也是“让老师知道全班在哪”。帧演工坊页面是线性数组，闯关页（如火场逃生四关）没有持久地图或进度显示，学生一旦离开就不知道还剩几关。
- **节奏一刀切：所有动画同一速度/同一时长**：Morph 默认 2 秒被普遍认为太慢；1 秒的入场被称为“an eternity”并制造空等；但 Prezi 的 3 秒 zoom 对故事型是“最优”。所以不能全局统一一个时长：应分三档——构建 300ms / 转场 500–800ms / 镜头 800–1500ms（故事模式 3000ms）。帧演工坊默认 transition 420ms、预设 180–900ms，既没有“镜头级”档，也没有按场景切档的能力。
- **把实时课堂互动硬搬进离线导出，或迷信投票**：Nearpod 的实时能力依赖多设备/联网/账号；帧演工坊导出的是离线单文件 HTML，直接照搬会引入失败点（校园 Wi‑Fi、设备差异——FEMS 试点就有人抱怨 Wi‑Fi）。另外（检索摘要）UP Panamá 研究里投票参与度往往最低（3%），开放题/互动演示/测验/游戏更高；别做“为投票而投票”。文献计量也把教师培训列为主要障碍：新功能必须有 30 秒可学会的默认用法。
- **高分辨率素材 + 多副本导致体积与性能问题**：hubsite365 提醒高分辨率图片 + 大量幻灯片副本会让文件变大、性能下降；awesome-agent-skills 提到在线投屏时动画可能卡顿，弱网/低配建议用 Appear 式揭示；Genially 限制单图 10MB、建议 4K；Prezi 需要 4K 才不糊。帧演工坊是单文件离线 HTML（图片以 dataUrl 内嵌），高分辨率背景 + 多副本会直接撑大 HTML，需要图片上限、WebP 与导出档位降采样。
- **缩放两端的可读性被忽略**：Helion360 提醒同一字号在全览与深缩放两个极端都要检查可读性，并给出标题 ≥60pt、正文 28–36pt、细节 ≥18pt、标题用矢量图；Genially 指南要求同时在手机端验证。帧演工坊面向 1920×1080 课堂投影，但学生在手机/平板上自主探索时，18px 级细节文字和 hotpots 命中区很容易不可读、不可点。
- **提示扣分 → 学生会隐藏困惑、不敢求助**：KA 旧版的「用提示就不得分、整组重做」导致学生说「No, then it won't count」；帧演工坊若在提示后扣星或降级，同样会把求助变成禁忌。建议提示不扣分，只记录 hintCount 作为「独立完成 / 提示辅助」标记。
- **即时对错 → 变成「按钮抽奖」式试错**：IJ STEM Education 2024（检索摘要）指出即时、多表征的嵌入式反馈可能诱发 trial-and-error，需要外部脚手架与交互监控。解法：操作前先要求学生预测或说出理由（fillBlank/二选一），再做操作验证；答错后要求选「重试」或「看解法」，不能原地连点。
- **引导不足 → 浅层参与；引导过度 → 探索塌缩**：PhET：重度引导时只有 9% 学生会碰探索性功能（n=210，检索摘要）；LDA wiki 也记录无引导的逐屏探索「shallow engagement」；PhET 资料还提醒 pure discovery 可能不如 cookbook lab（Mayer 2004）。做法是用 1–2 个驱动问题 + 隐性脚手架（约束、可见范围），而非 10 步操作清单，也不放任不管。
- **外部奖励喧宾夺主：解谜快感或徽章盖过学习**：LDA wiki：Marbleslides 过度使用会把注意力引向「解谜满足感」；能量点被批评为空心的努力点数、徽章过于泛化。对策：每个关卡后必须加一个「为什么」的反思题；奖励绑定坚持与独立完成，不绑定点击次数；不做公开排名。
- **一屏堆多个控件 / 多面板 → 注意力分裂**：Zenodo 综述指出 GeoGebra 的代数视图 + 几何视图 + 工具栏多面板会令初学者产生 split-attention 负荷；KTU 论文的需求调查中 16% 学生认为动画过快会更难。做法：一屏只暴露 1 个主控变量，其余渐进披露；动效 ≤400ms。
- **机械拖动、无认知投入**：KTU 研究约 1/5 学生在工作表上机械操作、未触及数学实质；GeoGebra 综述也提醒无脚本约束的开放式沙盒容易分心。对策：每次拖动必须产生可命名结果（读数、记录点、曲线），并设「到达目标区间」的小挑战。
- **教师端数据没人看**：KA 章节估计不到 30% 的教师会定期查看平台数据，教师想要的是「建议下一步做什么」。帧演工坊的作答摘要应直接给推荐动作（如「3/8 学生在第 2 题选 B，建议暂停讨论」），而不是只给原始报表。
- **无障碍后置：只靠颜色与动画传递对错**：若正确/错误只靠颜色变化或弹跳，色弱学生、视障学生和后排学生都收不到反馈。应同时给图标形状、文字、音效（CHI 2020 建议短而及时、跨控件一致的描述与声音化）。
- **把模拟当「唯一教学法」**：PhET 官方：模拟在概念理解上优于真实设备，但真实实验独有的操作技能模拟替代不了，推荐按目标混用；综述亦警告「技术决定论」。对帧演工坊：课堂投影 + 学生自主探索之外，保留纸笔记录、预测单、小组解释。
- **把「去 PPT 化」等同于「加动画」**：装饰性动效会成为新的外在认知负荷：Mayer 发现单页文字即使 <40 词也可能超载；Atlassian 强调「同屏一个焦点、避免竞争性运动」，Carbon 要求每条动效自问「去掉后用户是否丢失信息」。判断标准：如果删掉这个动画后信息与理解都不变，就删掉；每页只允许 1 个主导动效。
- **控制性奖励与公开排名侵蚀内在动机**：Deci 等 1999 元分析：任务依随（task-contingent）奖励削弱内在动机，表现依随奖励若被视为控制性同样有害，且对儿童影响更强；只有信息性（informational）的表扬与反馈提升动机（SDT 的自主、胜任、归属）。设计上把徽章/积分绑定「掌握度与个人进步」，不绑定「压过同学」；竞赛模式默认匿名且关闭。
- **动画阻塞交互、节奏拖沓**：NN/g：动画超过 400–500ms 开始被感觉为拖沓，进场应约 300ms、退场 200–250ms；Atlassian：不要阻挡下一步，退场快于进场。如果学生必须先等 1–2 秒动画才能答题，整节课会被拉长并产生烦躁。必须提供「跳过/补齐动画」入口。
- **计时压力与公开排名伤害慢速/焦虑学生**：Kahoot 式倒计时 + 排行榜是双刃剑：研究总体正向，但慢速与焦虑学生会受挫。帧演工坊应默认关闭倒计时与排名，提供不计时、匿名、个人最佳成绩；计时只用于可选挑战，并允许关闭。
- **只有对错、没有解释与矫正**：Hattie 的反馈 d=0.73 指的是有效反馈，不是简单给分；掌握学习（ES 0.59）的关键是「反馈—矫正—再测」，而「保证给出的延迟反馈」优于无反馈（desirable difficulty）。只标红/变绿是最像 PPT 的互动。错题必须给出原因与下一步，并且可重试。
- **忽视减少动效、前庭敏感与闪光安全**：MDN 指出缩放、平移大对象会触发前庭不适；WCAG 2.3.3 要求交互触发动画可关闭（教学演示中运动本身是内容时可豁免，装饰动画不可）；WCAG 2.3.1 限制每秒 >3 次闪烁且不超过 10° 视野的 25%（≈341×256 CSS px），否则有光敏性癫痫风险。runtime 已有 reducedMotion 钩子与 prefers-reduced-motion 监听，但模板与预设若不使用则形同虚设。
- **滥用「未完成焦虑」与虚假进度**：Zeigarnik 效应在 2025 年综述/元分析中被认为记忆效应缺乏普适性（可复现的是被打断后恢复任务的倾向）。不要用「99% 完成度」「还差 1 步解锁」等虚假进度留人；进度必须反映真实完成与掌握，断点必须可恢复。
- **叙事与装饰细节挤占学习内容**：Split-attention 研究表明文字与图分离、冗余信息、无关环境音（Moreno & Mayer）都会增加负荷。叙事只是载体：每页承接句 ≤20 字、叙事文字 ≤ 本页知识点文字的 1/3；不要每页换一个新场景，也不要把知识点藏在剧情里。
- **高成本小游戏化，投入产出失衡**：每页都做独立小游戏（2–5 人日/类）会导致模板难以复用、课堂时长被玩法挤占、45 分钟课碎片化。优先做「可参数化的 3 类题型包裹 + 统一反馈动作组」，把预算放在所有页面都受益的反馈闭环与节拍编排上。
- **低配电脑与投影环境下的性能、可读性翻车**：web.dev 示例中，触发 layout/paint 的属性动画（top/left）比 transform 多出 37ms rendering + 79ms painting 且掉帧 50%；模糊、滤镜与数百粒子在教室低端机/投影仪上会掉帧或发糊；投影对比度低，小于 20pt 的字号与低对比色会在后排看不清。需要低性能模式、字号下限与对比度约束。

## 六、对本项目的落地建议

### 高优先级建议（按落点）

| 落点 | 建议 | 所属方向 |
| --- | --- | --- |
| 运行时 | 【反馈动效层 FeedbackFx】在 runtime/quizView.ts、matchingView.ts、sortableView.ts、fillBlankView.ts 上统一挂「瞬态反馈动画」：答对＝绿色描边闪 120ms + 弹跳缩放 1.0→1.08→1.0（总 420ms）+ 6–10 粒粒子 500ms；答错＝水平抖动 ±8px×3（260ms）+ 错误项红闪 200ms 后再显示正确项高亮；答错静止停留 ≥3s 才允许继续（对齐 Blooket 3 秒）。提供 快/标准/舒缓 三档时长。目前这几个 View 只有颜色、对勾/叉号与文案状态切换，缺少瞬态动效。 | 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影） |
| 运行时 | 【分数 / 连击 / 能量 HUD 与 1–4 队积分板】新增常驻 HUD 节点（或 player 顶层覆盖层）：分数＝基础 100 + 速度分 ≤50（按剩余时间比例）+ 连击倍率；3 连击起 ×1.5、6 连击 ×2.0，连击持续 60s，断连 5s 内可续；可选「专注能量条」对齐 Gimkit 数值（起始 100、每秒 −2、答对 +25、答错 −10、低于 20% 变黄、0 时仅降速或暂停不判负），1–4 队分数并排显示。 | 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影） |
| 运行时 | 【三选一宝箱 / 随机事件节点】新增 effect 或独立节点：答对后 6–10s 内弹出 3 个宝箱（金币 +50、护盾、偷对方 10% 分数）供点选；温和模式（默认）只出正收益，竞技模式 15%–20% 概率触发，单局 ≤2–3 次，且第 1–2 题不触发。沿用现有 show/effect/setVariable 变量系统做分支与护盾标记。 | 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影） |
| 模板 | 【「一题三玩」玩法变体】为 11 套教学模板各挑 1–2 个知识点，用同一份题干/选项/解析数据派生 2–3 种玩法：配对（matching）、分类拖拽（sortable 分组容器）、排序（sortable）、选词填空（fillBlank）。例：光合作用＝光反应/暗反应分类 + 原料-产物配对 + 过程排序；山居秋暝＝诗句-意象配对 + 诗句排序 + 选词填空；酸碱中和＝指示剂变色配对 + pH 判断对错快答；水循环＝四环节排序 + 蒸发/降水分类。落点 templates/*.ts。 | 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影） |
| 模板 | 【「课堂知识竞赛」通用小游戏模板】做一套 10 题、4 队、约 10 分钟的现成模板：编号格子（隐藏 Power-up：双倍、偷 10% 分、换位、−50、护盾、移到第一或最后一格）、抢答倒计时默认 15s（最后 3s 滴答变红）、教师端「Check→Okay/Oops」手动判分按钮、结束三幕结算。先内置 2 组学科内容（分数入门、酸碱中和），可直接改题复用。 | 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影） |
| UX/课堂 | 【三幕结算体验】结算页拆为：① 名次倒序揭晓（1.2s，音效 300ms 后起）；② 队伍/个人数据卡（正确率、最快题、最长连击、得分拆解）停留可点击继续；③ 徽章奖励 + 错题回顾按钮。任一时刻按空格/点击可跳过，总默认时长 ≤6s。对齐 Baamboozle「最后一刻才知道赢家」的悬念与 Blooket 结算的仪式感。 | 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影） |
| 运行时 | 新增 FeedbackStack（runtime/feedback.ts）统一反馈栈：quizView / matchingView / fillBlankView 判定后同帧调用 feedback.result(correct)，依次触发 卡片变色(≤30ms) → Web Audio 音效(≤70ms) → 横幅 400ms 上滑 + 进度条 400ms + 200ms cubic-bezier(.35,1.8,.35,.83) 过冲 pop + sparkle；用 performance.now() 打点，超视觉 85ms / 声音 70ms 预算时开发模式 warn。 | 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件） |
| 运行时 | 课内连击 Combo：Pinia session store 记连对；第 2 连对显示‘连对 N 题’，第 5 连对进度条转橙黄并触发 1 次 0.8–1.2s 可跳过 interstitial（吉祥物欢呼 + 数字跳动），第 10 连对二档；阈值/文案在项目设置可配；答错清零计数但不清空进度。 | 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件） |
| 声音 | Web Audio 事件音效层：用 AudioContext + AudioBuffer 预解码替换 player.ts 里单通道 HTMLAudioElement 的 effectAudioEl；内置 7 个固定事件槽 correct / wrong / combo-5 / combo-10 / lesson-complete / retry / click；支持旁白 ducking（压低 8–12dB）、主音量与静音记忆、reduced-motion 下可选静音；导出 HTML 时 base64 内联，音效总包目标 ≤300KB。 | 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件） |
| 模板 | 把 2 套教学模板重做成‘连续关卡’样板：pythagoras（勾股定理）与 photosynthesis（光合作用）——8–12 个节点、每节点 1 次互动 + 1 次奖励节拍、第 5 题设为课中高潮（连击彩蛋或 Boss 题）、末尾统一 LessonComplete 节点；实测单套 ≤15 分钟。 | 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件） |
| 导出 | 导出 HTML 内置‘性能与完成度’埋点：首屏可交互时间、每次反馈时延（输入→首像素）、帧率/空白帧、答完第一题比例、整课完成率、正确率；本地生成 CSV/JSON 摘要不上传。验收线：首屏可交互 ≤1.5s（教室机）、反馈 ≤100ms、0 空白帧（对标 Duolingo 73 次转场 0 空白帧）。 | 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件） |
| 运行时 | 建立共享动效 token 模块（如 src/shared/motionTokens.ts）：16 档时长（50–1000ms）、6 条标准曲线、6 组弹簧参数（spatial 0.9/700、1.0/1600 等），供 runtime/animator.ts、页面转场与编辑器动画面板共用；把现有 16 种缓动整理为 entering / exiting / on-screen / celebrate 四类并给出各自默认值。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 运行时 | 统一交互控件「按下—回弹」手感：按钮、选项按钮、翻转卡片按下时下压 4px 并收拢底部厚边（150ms），松手弹簧回弹；微反馈不做预备动作；错误态只做 ease-in-out 的约 6px、≤150ms 短抖动，不用 bounce。覆盖 runtime 的 button、quizView、fillBlankView、sortableView、matchingView 等可点节点。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 运行时 | 答案反馈改为「冲击—收束—结算」三拍：首反馈在 100ms 内出现；正确时 100–120ms 轻 hitstop + 2–4px 震屏（HUD、文字、按钮不进震屏层）+ 1–3 帧爆点；收束 150–400ms ease-out 且过冲 5–10%；得分/连击数字滚动 300–600ms（前 1/3 时间跑完 2/3 数值）；组合特效总时长控制在 100–200ms，禁止超过 400ms。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 运行时 | 页面转场语义化并校正默认值：把 src/lib/transitionOptions.ts 的 13 种转场映射为 fade through / shared axis / container transform / fade 四类语义并 token 化（fade 进入 150ms、退出 75ms；slide 300ms；zoom 300ms；章节过场 450–500ms）；DEFAULT_TRANSITION 从 420ms easeInOutCubic 调到 260–300ms emphasized decelerate；卡片/图片点开放大统一用 container transform（进入 300ms、返回 250ms）。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 运行时 | 新增「游戏 UI 反馈预设包」（约 8–10 个 preset，补充现有 48 个）：按键按下、答对弹跳、答错摇头、成就弹出（500ms spring）、结算加冕（1000–1500ms，overshoot 10–30% + 次级动作）、卡片翻转（300ms ease-in-out）、提示气泡（扩大式：放大→回弹→碎气泡）、数字滚动等；每个预设带可调 duration/easing/overshoot，并支持一键套用 30–80ms 错峰组。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 模板 | 改造 11 套教学模板的入场编排：同屏元素错峰 30–80ms（步长 40ms），支撑元素先出、主角晚 100–200ms，同屏入场总时长 ≤800ms（章节页 ≤1200ms），位移路径加 10–20px 弧线，背景层降到 40–60% 不透明度，退场取入场时长的 60–70%。优先改目前普遍同质淡入/上滑的 photosynthesis、waterCycle、pythagoras、poemMountainAutumn 等模板。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 模板 | 模板结算页落地「首次成功才全屏庆祝」：用稳定完成 key 去重（重试、恢复、返回不重播）；庆祝在确认写入之后才播；每课仅一次全屏，二阶庆祝降级为一行字幕 + 轻动效；彩纸约 52 片、重力 900–1420、单片错峰 ≤60ms、总长 1–2s 且可跳过；无声音或低动效模式下仍保留文字与音效反馈。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 声音 | 音画一体的 cue：把每个动效与音效绑定为同一原子事件，同帧触发并以较长者为准（参照 Duolingo ABC 用 awaitAll 同时等待图标脉冲与音频）；目标音画偏差 ≤40ms；冲击音效可比画面提前 0–20ms；彩纸/冲击环比数字落定早 40ms 抢拍；连续重复触发时音高随机 ±5–10% 防听觉疲劳。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| UX/课堂 | 可访问性与课堂模式开关：播放器提供显式的「低动效」与「静音」按钮（不只依赖系统 prefers-reduced-motion），切换后关闭位移、缩放、回弹、震屏，保留 ≤150ms 淡入淡出、文案与音效；任何动画不得阻塞点击，提供「立即完成/跳过」。 | 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究） |
| 运行时 | 跨页 Morph（对象延续）：给节点加稳定 morphKey（界面显示 !!名称），新增 transition `morph`。规则：相邻页同 morphKey 且同节点类型才配对，否则退化为 fade；图表/表格不做几何 morph；时长默认 800ms，小位移 600ms，大位移 1200ms，上限 2000ms，easeInOutCubic；每页最多 1 个主 morph 对象。实现落点：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/types.ts（TransitionType 增 'morph'、节点增 morphKey）→ src/shared/transitionOptions.ts → src/runtime/player.ts（TransitionState/prepareTransition/applyTransitionVisual 目前只对 old.root/next.root 做整页变换，需新增节点级配对插值，建议新建 src/runtime/morphTransition.ts）→ src/shared/validation.ts 与 exportHtml.ts 同步。典型用法：封面标题飞入成为章节标题，勾股图→公式图→习题图同一图形连续变形。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 运行时 | 镜头层 + 总览地图（Prezi 式路径）：新增 camera 关键帧（zoomTo node/rect + duration + hold + easing）与“镜头路径”列表（总览→钻取→回览）。课堂模式 800–1500ms，故事模式 2500–3000ms，停留 500–1500ms，全片 ≤12 步，旋转默认 0（上限 ±5°），层级 ≤3；按 O 或空格呼出“总览地图”（页面缩略图 + 关卡完成状态），Esc 回当前镜头。落点：src/runtime/player.ts（新增 camera 控制器统一接管 root 的 scale/position）+ src/runtime/animator.ts + 编辑器路径面板。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 模板 | 给带闯关的 4 套教学模板加“章节 Hub + 关卡地图 + 进度状态”：火场逃生（4 关，现已在一页内串联）、勾股定理（3 关）、分数入门（闯关）、Python 入门（闯关），各新增 1 页地图：4–5 张关卡卡、完成打勾（变量）、已完成 x/4、常驻“回地图”按钮；每章开头 8 秒内总览全图，章末回总览回顾。落点：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/fireSafety.ts、pythagoras.ts、fractionIntro.ts、pythonBasics.ts（复用 src/templates/helpers.ts 的 page/btn/vars/act）。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 运行时 | 统一“交互完成→反馈→推进/重试”管线：新增 onCorrect / onWrong / onComplete 动作钩子与 retryPolicy（允许重试、首次错误不扣分、错题解释常显）。时序：正确 → 描边/对勾 180ms + 弹一次 1.0→1.06→1.0 → 解释卡 300ms 内出现 → 600–800ms 后可推进；错误 → Wobble ±5°×2（200ms）→ 解释 + “再试一次”；非答题节点（hotspot 全点开、sortable 排对、matching 配完、slider 达标）也触发 onComplete。落点：src/runtime/quizView.ts（已有 correctText/wrongText 与“再做一次”，可抽公共 feedback 模块）+ 各 *View.ts + src/shared/types.ts 的 Interaction。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 声音 | 反馈音效事件包与规则：答对（上行 2 音 ≤250ms）、答错（柔和下行 ≤300ms）、解锁（3 音琶音 ≤400ms）、关卡完成（≤800ms，与 confetti 同帧）、倒计时最后 10 秒（每秒 tick，音量 −6dB）、可点击（可选极轻 click）；音效与动画同帧（延迟 <50ms）；同一时刻 ≤1 个音效、每页 ≤1 条环境音、音效峰值不高于旁白；提供“课堂静音 / 仅语音”两档；导出用 80–128kbps 单声道压缩。落点：src/runtime/player.ts（已有独立交互音效音轨，避免与旁白互斥）并与 effect 节点（confetti）联动。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 运行时 | 可供性提示系统（让“能点”一眼可见）：可操作节点进入页面 1.2s 后给第一次提示（150ms 的 1→1.04→1 缩放或光晕），间隔 3–5s、最多 2 次后停止；只提示当前可操作项；锁定项用 Wobble（±5°×2，240ms）；hover 用 Zoom/Lift；tooltip 延迟 200–300ms；可点元素叠加“点击查看”小图标或文案。落点：src/runtime/player.ts 与各 *View.ts；数据上在节点加 subtlePrompt（none/pulse/glow/wobble）。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 模板 | 新增/重构 2 套“逃生室式”教学模板：《校园消防大逃生：30 分钟 4 关》与《代码密室：Python 条件与循环》。结构：4–6 句故事封面（含倒计时）→ Hub 地图 → 4–5 个挑战（每关 1 谜题 + 1 条隐藏线索，答错 Try Again + 解释）→ 通关码/证书页（用时、正确率、重试次数）；每页 ≤3 个动画对象、≤3 次点击。落点：src/templates/（可复用 fireSafety.ts 的 4 关结构与 helpers.ts）+ src/templates/meta.ts 元信息。 | 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单 |
| 运行时 | 为输入类节点新增 valueChange 交互事件与数值区间条件：滑块拖动中按 ≤16ms 节流触发 setVariable，条件满足时驱动 playAnimation / show / hide / branch。现状 InteractionEvent 只有 click/doubleClick/hoverEnter/hoverLeave/pressDown/pressUp/pageEnter/pageLeave/keyDown/backgroundClick 十种，没有值变化事件；slider 仅有一个静态 variableName。这一项直接对应 PhET/Desmos「可操作→即时变化」的第一环，也是模板能做「拖 u 看像距」的前提。 | 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法 |
| 运行时 | 答题反馈三件套：答错后展示 1–2 句理由（建议 ≤40 字）+「再试一次 / 看分步解法」两个按钮；连续错 3 次自动展开 4 步 stepper 示例解法；全程不扣分，只在角落累计 x 计数（KA 式低风险反馈：check+笑脸 / gyrate+x）。现有 quizChoice 已有 correctText/wrongText/explanation 与 instant\|submit 两种 checkMode，可加 attempts 计数变量与 workedSteps[] 复用 stepper。 | 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法 |
| 运行时 | 三级提示阶梯 hints[3]：①提示该盯哪个量（方向）②关键关系或公式（步骤）③完整示范（worked example），逐级点击展开；用 hintCount 变量记录用了几级，结算时显示「独立完成/提示辅助」，不因此扣分以避免 KA 旧版「一用提示就不算分」导致的求助回避。 | 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法 |
| 运行时 | 掌握度状态机 + 本地持久化 + 间隔挑战：每个技能记 attempted(<70%) / familiar(70–99%) / proficient(100%) / mastered(熟练后在混合测评中答对)；结算页列出「本次升级的技能」；连续/跨页出现 6 题覆盖 3 技能的掌握挑战（12 小时冷却）。导出 HTML 用 localStorage 以课件 id 为命名空间保存，保证离线课堂也能用。 | 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法 |
| 模板 | 11 套教学模板逐套补一个「可操纵主控变量」并做实时联动：光合作用（光照/CO₂ 强度 0–100 滑块 → 气泡速率与动画速度）、凸透镜成像（拖物距 u，实时显示像距 v、倒立/正立、放大率）、勾股定理（拖直角边 a、b，三块正方形面积与 a²+b² 实时同步）、酸碱中和（滴数 → pH 曲线与指示剂颜色）、水循环（温度 → 蒸发/凝结速度）、抛物线/分数入门（分子分母滑块 → 图形切分实时变化）。 | 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法 |
| 运行时 | P0｜答题事件通道：给 RuntimeHooks / NodeView 增加 onResult(correct) 回调，节点新增 feedback: { onCorrect: Action[]; onWrong: Action[] }，在 quizChoice、fillBlank、sortable、matching、slider 的判题处（如 src/runtime/quizView.ts 的 evaluate()）执行后交由播放器复用现有 Interaction 动作执行器（playAnimation/playAudio/show/effect burst）。现状核查：quizView 判题后只 setVariable('correct'\|'wrong') + rebuild()，没有触发动画/音效的路径，这是「答对没感觉」的根因。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |
| 运行时 | P0｜内置三套「反馈动作组」预设并一键挂载：correct = sparkle 0.55s + 60–100 粒子 1.0s + 卡片 scale 1.08 弹跳约 200ms + 「下一题」脉冲；wrong = 抖动 ±4px 180ms + alert 0.44s + 红边 0.25s + 显示提示且可重试；complete = confetti 1.2s + gong 0.72s + 数字滚动。两档降级：reduced-motion 只变色 + 文字；低配模式粒子上限 30、关滤镜。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |
| 运行时 | P0｜效果节点事件化与节流：effect（confetti/sparkles/snow/bubbles/fireflies）支持由动作立即 burst()（当前 restart 只在显隐/点击时触发），支持粒子上限参数与低配降级；同屏最多 1 个 burst 效果，避免同时多片粒子抢占投影注意力。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |
| 模板 | P0｜11 套教学模板 P0 批次改造（先 6 套：photosynthesis、pythagoras、poem-mountain-autumn、optics-lens、water-cycle、chemistry-neutralization）：每套满足 4 条最低标准——前 10 秒 1 个问题钩子 + 1 个可点对象；讲解页断言式标题 + 2–4 步渐进揭示（错峰 80–120ms、整页 ≤3s）；每 2–3 页 1 次检索练习并挂反馈动作组（答对庆祝/答错给解释）；末页升级为 2–4s 结算仪式。P1 批次：fraction-intro、fire-safety、english-airport、silk-road、python-basics。5 套功能演示仅复用反馈包；4 套内容汇报（annual-review、pulse-3-dashboard、tea-consumer-insight、seed-pitch）不强行加游戏层。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |
| 模板 | P0｜抽取 buildSettlementPage() helper（src/templates/helpers.ts）：输入掌握度、最佳瞬间、易错点、下一步，输出统一结算页（掌握度环/星级 + 错题回顾 + 再学一次/下一课）。当前教学模板末页多为「课堂小结/结课寄语/课程结束说明」文字页，缺少统一结算组件。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |
| 编辑器 | P0｜编辑器「去 PPT 化」体检器：项目级巡检并给出清单——名词短语标题、单页 >4 要点或 >40 词、同屏循环动画 >1 或同时运动对象 >3、本页动画总时长 >3s、互动页未配反馈动作、连续 >3 页无互动、缺结算页；每项提供「一键套用节拍预设/反馈动作组」。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |
| UX/课堂 | P0｜推进控制与跳过动画：空格/→ 第一次按下补齐当前页动画、第二次翻页；提供显式「继续/下一步」按钮；任何入场/转场动画不得阻塞点击，>1s 的动画必须可跳过，退场比进场更快；预览与导出 HTML 行为一致。 | 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级） |

### 6.1 第 11 轮专题调研：课堂游戏平台与国内互动课件工具拆解（Blooket / Gimkit / Wordwall / Baamboozle / 希沃白板 / 101 教育 PPT / 万彩动画大师 / 优芽互动电影）

- [高 · 运行时] 【反馈动效层 FeedbackFx】在 runtime/quizView.ts、matchingView.ts、sortableView.ts、fillBlankView.ts 上统一挂「瞬态反馈动画」：答对＝绿色描边闪 120ms + 弹跳缩放 1.0→1.08→1.0（总 420ms）+ 6–10 粒粒子 500ms；答错＝水平抖动 ±8px×3（260ms）+ 错误项红闪 200ms 后再显示正确项高亮；答错静止停留 ≥3s 才允许继续（对齐 Blooket 3 秒）。提供 快/标准/舒缓 三档时长。目前这几个 View 只有颜色、对勾/叉号与文案状态切换，缺少瞬态动效。
- [高 · 运行时] 【分数 / 连击 / 能量 HUD 与 1–4 队积分板】新增常驻 HUD 节点（或 player 顶层覆盖层）：分数＝基础 100 + 速度分 ≤50（按剩余时间比例）+ 连击倍率；3 连击起 ×1.5、6 连击 ×2.0，连击持续 60s，断连 5s 内可续；可选「专注能量条」对齐 Gimkit 数值（起始 100、每秒 −2、答对 +25、答错 −10、低于 20% 变黄、0 时仅降速或暂停不判负），1–4 队分数并排显示。
- [高 · 运行时] 【三选一宝箱 / 随机事件节点】新增 effect 或独立节点：答对后 6–10s 内弹出 3 个宝箱（金币 +50、护盾、偷对方 10% 分数）供点选；温和模式（默认）只出正收益，竞技模式 15%–20% 概率触发，单局 ≤2–3 次，且第 1–2 题不触发。沿用现有 show/effect/setVariable 变量系统做分支与护盾标记。
- [高 · 模板] 【「一题三玩」玩法变体】为 11 套教学模板各挑 1–2 个知识点，用同一份题干/选项/解析数据派生 2–3 种玩法：配对（matching）、分类拖拽（sortable 分组容器）、排序（sortable）、选词填空（fillBlank）。例：光合作用＝光反应/暗反应分类 + 原料-产物配对 + 过程排序；山居秋暝＝诗句-意象配对 + 诗句排序 + 选词填空；酸碱中和＝指示剂变色配对 + pH 判断对错快答；水循环＝四环节排序 + 蒸发/降水分类。落点 templates/*.ts。
- [高 · 模板] 【「课堂知识竞赛」通用小游戏模板】做一套 10 题、4 队、约 10 分钟的现成模板：编号格子（隐藏 Power-up：双倍、偷 10% 分、换位、−50、护盾、移到第一或最后一格）、抢答倒计时默认 15s（最后 3s 滴答变红）、教师端「Check→Okay/Oops」手动判分按钮、结束三幕结算。先内置 2 组学科内容（分数入门、酸碱中和），可直接改题复用。
- [中 · 模板] 【「升级商店 + 错题回顾」结算页模板】局末用金币解锁 2–3 个知识徽章/升级（如「概念分析师」「速算达人」），按正确率分支：≥80% 进挑战关，<60% 进复习卡，60%–80% 进错题回顾；错题回顾逐个回放对应题目并带解析。对齐 Gimkit 升级 + Blooket 结算 + 教师按正确率发奖的做法。
- [中 · 运行时] 【教师主持模式（零设备投影）】新增一位「主持」HUD：投影端默认只显示游戏画面/进度条而非题干（Gimkit 做法），题干可在教师快捷键切换显示；提供「暂停讨论」「揭晓答案」「手动判分 Okay/Oops」「加/扣分」按钮与按空格/数字键的快捷操作，供全班齐答、无个人设备场景使用（Baamboozle 路线）。
- [中 · 编辑器] 【课堂活动一键换玩法（Switch Template）】在编辑器选中 quizChoice 后，右侧「玩法」下拉可一键转成 配对/分类/排序/选词填空/打地鼠/开箱，保留题干、选项、解析、变量名与变量绑定，并按目标玩法自动校验字段（如排序需要 correctOrder、配对需要成对关系）；附带「同一内容另存为变体」按钮。
- [中 · 编辑器] 【游戏化设置面板】编辑器右侧新增「课堂玩法」分组：模式（经典/竞争）、计时（关/15/20/30s）、题目乱序、允许重试次数（0–3）、温和/竞技（是否允许扣分与偷分、单次偷分上限 20%）、队伍数 1–4、音效开关与音量、单局题量上限，并可「保存为模板默认」。
- [中 · 声音] 【内置短音效包】新增 8 个 ≤600ms 音效并内联进导出 HTML：正确（120–200ms 上行三音）、错误（150ms 下行双音）、连击升调、金币/宝箱、倒计时最后 3 秒滴答、胜利号角、护盾破碎、翻牌；默认音量 0.5，全局一键静音，单个画面同时只允许 1 个音效避免叠音。接入现有 playAudio 节点与运行时的反馈钩子。
- [中 · 导出] 【离线成绩单与错题清单】在导出 HTML 运行时收集本地数据（每题正确率、平均用时、最高连击、错误选项分布），结算页显示并可复制为纯文本、同时写入 localStorage；导出端（shared/exportHtml.ts / runtime/export-entry.ts）保证无网可用。对齐 Blooket 结束摘要与 Gimkit 赛后逐题统计，弥补 Baamboozle 无学情的短板。
- [高 · UX/课堂] 【三幕结算体验】结算页拆为：① 名次倒序揭晓（1.2s，音效 300ms 后起）；② 队伍/个人数据卡（正确率、最快题、最长连击、得分拆解）停留可点击继续；③ 徽章奖励 + 错题回顾按钮。任一时刻按空格/点击可跳过，总默认时长 ≤6s。对齐 Baamboozle「最后一刻才知道赢家」的悬念与 Blooket 结算的仪式感。

### 6.2 第 11 轮：Duolingo 课程体验与动画/游戏化拆解（开场与学习路径、答题即时反馈、连击/生命、XP 与等级、连胜、任务宝箱、角色对话、结算页、动效与音效、A/B 实验与设计规范、迁移到 5–15 分钟课堂课件）

- [高 · 运行时] 新增 FeedbackStack（runtime/feedback.ts）统一反馈栈：quizView / matchingView / fillBlankView 判定后同帧调用 feedback.result(correct)，依次触发 卡片变色(≤30ms) → Web Audio 音效(≤70ms) → 横幅 400ms 上滑 + 进度条 400ms + 200ms cubic-bezier(.35,1.8,.35,.83) 过冲 pop + sparkle；用 performance.now() 打点，超视觉 85ms / 声音 70ms 预算时开发模式 warn。
- [高 · 运行时] 课内连击 Combo：Pinia session store 记连对；第 2 连对显示‘连对 N 题’，第 5 连对进度条转橙黄并触发 1 次 0.8–1.2s 可跳过 interstitial（吉祥物欢呼 + 数字跳动），第 10 连对二档；阈值/文案在项目设置可配；答错清零计数但不清空进度。
- [高 · 声音] Web Audio 事件音效层：用 AudioContext + AudioBuffer 预解码替换 player.ts 里单通道 HTMLAudioElement 的 effectAudioEl；内置 7 个固定事件槽 correct / wrong / combo-5 / combo-10 / lesson-complete / retry / click；支持旁白 ducking（压低 8–12dB）、主音量与静音记忆、reduced-motion 下可选静音；导出 HTML 时 base64 内联，音效总包目标 ≤300KB。
- [高 · 模板] 把 2 套教学模板重做成‘连续关卡’样板：pythagoras（勾股定理）与 photosynthesis（光合作用）——8–12 个节点、每节点 1 次互动 + 1 次奖励节拍、第 5 题设为课中高潮（连击彩蛋或 Boss 题）、末尾统一 LessonComplete 节点；实测单套 ≤15 分钟。
- [中 · 运行时] 新增 LessonComplete 结算节点：全屏主色 + 吉祥物（280pt 等效）+ 三张卡（得分 / 正确率 / 最高连击）依次弹入、数字 800ms ease-out 滚动、8–12 片彩纸 1.2s、starburst；唯一 CTA 最后滑入；首次 4 拍可点击跳过，不做 9-tap 链；reduced-motion 用 120ms 淡入。
- [中 · 运行时] 把‘生命值’改成‘容错与复盘’：答错 → 显示正确答案与 explanation + 1 次‘再试一次’（不扣命）+ 自动进课末‘错题回顾’队列（带‘上次答错’标签）；仅‘挑战模式’开关才启用 3 心，心归零不锁进度。
- [中 · 编辑器] 编辑器新增‘节奏与反馈’面板：每个交互节点可配 反馈强度（低/中/高）、正确文案（9 变体池轮换）、音效槽位；内置节奏检查器统计全片‘每 5–10 秒一个节拍’，标出 >12 秒无反馈冷场段和 >4 秒无按钮的强制停留（参考 Duolingo ≥4.06s 死段教训）。
- [中 · 运行时] 吉祥物反应层（模块化，不逐帧）：1 个吉祥物 4 头部 × 4 身体 = 16 组合待机 + 3 个事件反应（答对欢呼 / 答错皱眉 / 连击兴奋）+ 4–6s 眨眼待机；Pixi Container 分层 + tween 状态机（或 Rive 导出）；资产总包 <1MB，与 FeedbackStack 同源触发。
- [高 · 导出] 导出 HTML 内置‘性能与完成度’埋点：首屏可交互时间、每次反馈时延（输入→首像素）、帧率/空白帧、答完第一题比例、整课完成率、正确率；本地生成 CSV/JSON 摘要不上传。验收线：首屏可交互 ≤1.5s（教室机）、反馈 ≤100ms、0 空白帧（对标 Duolingo 73 次转场 0 空白帧）。
- [中 · UX/课堂] 课堂开场 ≤1 屏：一个 10–15 秒‘今日目标卡’（3 个必会点 + 预计 8 分钟 + 奖励预览），点一下直接进第一题；绝不复制 Duolingo 的 11 屏 onboarding。
- [中 · 模板] 投影模式‘全班连击’：大屏显示小组进度条与全班连续答对，第 5 连对全班触发一次 1s 庆祝；无排行榜羞辱、无失心，采用小组协作计分。
- [低 · 运行时] 无障碍与投影补齐：对错结果加 role="status" + aria-live="polite"；:focus-visible 3px 高对比焦点环；得分/XP 用文字+数字双编码且 ≥18pt 等效；prefers-reduced-motion 时 120ms 淡入替代位移过冲；不屏蔽缩放；Enter 提交、数字键选区。
- [低 · 编辑器] 轻量对照实验：项目设置声明 2–3 个实验臂（如连击阈值 3 vs 5、结算 4 拍 vs 6 拍），导出 HTML 按班级哈希分桶，本地记录完成率/正确率，导出对比表；遵循‘假设先行 + 学习指标护栏’。

### 6.3 第 11 轮专题：游戏 UI 动效与知名动画产品的界面反馈案例（任天堂、纪念碑谷、Apple Design Awards、Duolingo/Headspace、Disney 12 原则、Material Motion、游戏 feel 实证研究）

- [高 · 运行时] 建立共享动效 token 模块（如 src/shared/motionTokens.ts）：16 档时长（50–1000ms）、6 条标准曲线、6 组弹簧参数（spatial 0.9/700、1.0/1600 等），供 runtime/animator.ts、页面转场与编辑器动画面板共用；把现有 16 种缓动整理为 entering / exiting / on-screen / celebrate 四类并给出各自默认值。
- [高 · 运行时] 统一交互控件「按下—回弹」手感：按钮、选项按钮、翻转卡片按下时下压 4px 并收拢底部厚边（150ms），松手弹簧回弹；微反馈不做预备动作；错误态只做 ease-in-out 的约 6px、≤150ms 短抖动，不用 bounce。覆盖 runtime 的 button、quizView、fillBlankView、sortableView、matchingView 等可点节点。
- [高 · 运行时] 答案反馈改为「冲击—收束—结算」三拍：首反馈在 100ms 内出现；正确时 100–120ms 轻 hitstop + 2–4px 震屏（HUD、文字、按钮不进震屏层）+ 1–3 帧爆点；收束 150–400ms ease-out 且过冲 5–10%；得分/连击数字滚动 300–600ms（前 1/3 时间跑完 2/3 数值）；组合特效总时长控制在 100–200ms，禁止超过 400ms。
- [高 · 运行时] 页面转场语义化并校正默认值：把 src/lib/transitionOptions.ts 的 13 种转场映射为 fade through / shared axis / container transform / fade 四类语义并 token 化（fade 进入 150ms、退出 75ms；slide 300ms；zoom 300ms；章节过场 450–500ms）；DEFAULT_TRANSITION 从 420ms easeInOutCubic 调到 260–300ms emphasized decelerate；卡片/图片点开放大统一用 container transform（进入 300ms、返回 250ms）。
- [高 · 运行时] 新增「游戏 UI 反馈预设包」（约 8–10 个 preset，补充现有 48 个）：按键按下、答对弹跳、答错摇头、成就弹出（500ms spring）、结算加冕（1000–1500ms，overshoot 10–30% + 次级动作）、卡片翻转（300ms ease-in-out）、提示气泡（扩大式：放大→回弹→碎气泡）、数字滚动等；每个预设带可调 duration/easing/overshoot，并支持一键套用 30–80ms 错峰组。
- [高 · 模板] 改造 11 套教学模板的入场编排：同屏元素错峰 30–80ms（步长 40ms），支撑元素先出、主角晚 100–200ms，同屏入场总时长 ≤800ms（章节页 ≤1200ms），位移路径加 10–20px 弧线，背景层降到 40–60% 不透明度，退场取入场时长的 60–70%。优先改目前普遍同质淡入/上滑的 photosynthesis、waterCycle、pythagoras、poemMountainAutumn 等模板。
- [高 · 模板] 模板结算页落地「首次成功才全屏庆祝」：用稳定完成 key 去重（重试、恢复、返回不重播）；庆祝在确认写入之后才播；每课仅一次全屏，二阶庆祝降级为一行字幕 + 轻动效；彩纸约 52 片、重力 900–1420、单片错峰 ≤60ms、总长 1–2s 且可跳过；无声音或低动效模式下仍保留文字与音效反馈。
- [高 · 声音] 音画一体的 cue：把每个动效与音效绑定为同一原子事件，同帧触发并以较长者为准（参照 Duolingo ABC 用 awaitAll 同时等待图标脉冲与音频）；目标音画偏差 ≤40ms；冲击音效可比画面提前 0–20ms；彩纸/冲击环比数字落定早 40ms 抢拍；连续重复触发时音高随机 ±5–10% 防听觉疲劳。
- [中 · 运行时] 视觉引导升级：交互状态变化时高亮「当前可达/可操作」节点并随状态迁移（Monument Valley 的可达节点高亮）；热点探索、排序、标签页在长按加速滚动时显示顶部位置指示器；菜单项 >16 不用环形、>36 用分页；颜色提示必须叠加形状、描边或高亮差异。
- [中 · 编辑器] 编辑器动效体检（lint）与一键修复：对动画片段检查「位移用 linear」「同屏总时长 >800ms」「单片段 >600ms 且不可跳过」「连续两个全屏庆祝」「闪光 >3 次/秒」「缺少 reduced-motion 回退」，给出严重度并支持一键改为推荐 token。
- [中 · 导出] 导出独立 HTML 时把动效 token 与降级规则一并打包：导出产物内置「低动效」开关（默认跟随 prefers-reduced-motion），导出前跑一遍动效 lint 并提示；提供「投影/大屏模式」默认关闭震屏与彩纸、时长上限收紧约 20%。
- [高 · UX/课堂] 可访问性与课堂模式开关：播放器提供显式的「低动效」与「静音」按钮（不只依赖系统 prefers-reduced-motion），切换后关闭位移、缩放、回弹、震屏，保留 ≤150ms 淡入淡出、文案与音效；任何动画不得阻塞点击，提供「立即完成/跳过」。
- [中 · 运行时] 错误反馈克制化：错误态用 ease-in-out + staging（背景降不透明度、错误项突出），时长 100–200ms，不用 bounce 与夸张；并衔接第 05 轮的三级提示阶梯，连续两次错误后把提示升级为文字/高亮引导。
- [中 · 运行时] 镜头层轻震屏与运动预算：仅大事件触发 2–4px（1080p 基准，大屏按比例换算）、≤300ms 衰减、旋转 ≤1°；HUD、文字、按钮独立于震屏层；避免 >0.2Hz 持续振荡与视野边缘的持续运动；大范围位置变化改用淡出—淡入。

### 6.4 第 11 轮：Genially / Prezi / Nearpod / Pear Deck / Canva / PowerPoint 互动演示工具的「去 PPT 感」套路，以及对「帧演工坊」（pixi-lowcode）的功能差距与改造清单

- [高 · 运行时] 跨页 Morph（对象延续）：给节点加稳定 morphKey（界面显示 !!名称），新增 transition `morph`。规则：相邻页同 morphKey 且同节点类型才配对，否则退化为 fade；图表/表格不做几何 morph；时长默认 800ms，小位移 600ms，大位移 1200ms，上限 2000ms，easeInOutCubic；每页最多 1 个主 morph 对象。实现落点：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/types.ts（TransitionType 增 'morph'、节点增 morphKey）→ src/shared/transitionOptions.ts → src/runtime/player.ts（TransitionState/prepareTransition/applyTransitionVisual 目前只对 old.root/next.root 做整页变换，需新增节点级配对插值，建议新建 src/runtime/morphTransition.ts）→ src/shared/validation.ts 与 exportHtml.ts 同步。典型用法：封面标题飞入成为章节标题，勾股图→公式图→习题图同一图形连续变形。
- [高 · 运行时] 镜头层 + 总览地图（Prezi 式路径）：新增 camera 关键帧（zoomTo node/rect + duration + hold + easing）与“镜头路径”列表（总览→钻取→回览）。课堂模式 800–1500ms，故事模式 2500–3000ms，停留 500–1500ms，全片 ≤12 步，旋转默认 0（上限 ±5°），层级 ≤3；按 O 或空格呼出“总览地图”（页面缩略图 + 关卡完成状态），Esc 回当前镜头。落点：src/runtime/player.ts（新增 camera 控制器统一接管 root 的 scale/position）+ src/runtime/animator.ts + 编辑器路径面板。
- [高 · 模板] 给带闯关的 4 套教学模板加“章节 Hub + 关卡地图 + 进度状态”：火场逃生（4 关，现已在一页内串联）、勾股定理（3 关）、分数入门（闯关）、Python 入门（闯关），各新增 1 页地图：4–5 张关卡卡、完成打勾（变量）、已完成 x/4、常驻“回地图”按钮；每章开头 8 秒内总览全图，章末回总览回顾。落点：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/fireSafety.ts、pythagoras.ts、fractionIntro.ts、pythonBasics.ts（复用 src/templates/helpers.ts 的 page/btn/vars/act）。
- [高 · 运行时] 统一“交互完成→反馈→推进/重试”管线：新增 onCorrect / onWrong / onComplete 动作钩子与 retryPolicy（允许重试、首次错误不扣分、错题解释常显）。时序：正确 → 描边/对勾 180ms + 弹一次 1.0→1.06→1.0 → 解释卡 300ms 内出现 → 600–800ms 后可推进；错误 → Wobble ±5°×2（200ms）→ 解释 + “再试一次”；非答题节点（hotspot 全点开、sortable 排对、matching 配完、slider 达标）也触发 onComplete。落点：src/runtime/quizView.ts（已有 correctText/wrongText 与“再做一次”，可抽公共 feedback 模块）+ 各 *View.ts + src/shared/types.ts 的 Interaction。
- [高 · 声音] 反馈音效事件包与规则：答对（上行 2 音 ≤250ms）、答错（柔和下行 ≤300ms）、解锁（3 音琶音 ≤400ms）、关卡完成（≤800ms，与 confetti 同帧）、倒计时最后 10 秒（每秒 tick，音量 −6dB）、可点击（可选极轻 click）；音效与动画同帧（延迟 <50ms）；同一时刻 ≤1 个音效、每页 ≤1 条环境音、音效峰值不高于旁白；提供“课堂静音 / 仅语音”两档；导出用 80–128kbps 单声道压缩。落点：src/runtime/player.ts（已有独立交互音效音轨，避免与旁白互斥）并与 effect 节点（confetti）联动。
- [高 · 运行时] 可供性提示系统（让“能点”一眼可见）：可操作节点进入页面 1.2s 后给第一次提示（150ms 的 1→1.04→1 缩放或光晕），间隔 3–5s、最多 2 次后停止；只提示当前可操作项；锁定项用 Wobble（±5°×2，240ms）；hover 用 Zoom/Lift；tooltip 延迟 200–300ms；可点元素叠加“点击查看”小图标或文案。落点：src/runtime/player.ts 与各 *View.ts；数据上在节点加 subtlePrompt（none/pulse/glow/wobble）。
- [中 · 运行时] 通用 Tooltip 与 Fullscreen 放大：把 hotspot 的弹窗升级为通用节点能力——点击从原位置放大到画布中心（250–300ms easeOutCubic，遮罩 70%，Esc 或点遮罩关闭）；tooltip 支持 hover/focus、200ms 出现、自动防溢出定位。对应 Genially 的 Tooltips 与 Full screen。落点：src/shared/types.ts（新增 tooltip 字段或 TooltipNode）+ src/runtime/player.ts。
- [中 · 编辑器] 时间线三档节奏预设 + 预算看板：在时间线上提供“构建级（入场 300ms、stagger 100/200ms）/ 转场级（500–800ms）/ 镜头级（800–1500ms，故事 3000ms）”三档；页头显示本页“动画总时长 / 点击次数 / 入场对象数”，超出（>3 个动画对象、>3 次点击、总时长 > 停留预算）标黄，并可一键“收敛为一主线 + ≤2 辅助 + 200ms 错峰”。落点：src/stores/editor.ts + 时间线组件。
- [中 · 编辑器] 模板“换内容不换节拍”：参照 Canva 模板锁定转场与时间，新增“只替换内容”模式——换文字/图片时保留 animation clip（preset/delay/duration/startMode）与页面 transition；模板每页写入 targetDurationSec（讲解页 15–40s、互动页 10–20s、闯关页按任务），编辑器展示“停留预算 vs 动画总时长”。落点：src/templates/types.ts（TemplateMeta 增 pacing 字段）+ src/stores/editor.ts + 属性面板。
- [高 · 模板] 新增/重构 2 套“逃生室式”教学模板：《校园消防大逃生：30 分钟 4 关》与《代码密室：Python 条件与循环》。结构：4–6 句故事封面（含倒计时）→ Hub 地图 → 4–5 个挑战（每关 1 谜题 + 1 条隐藏线索，答错 Try Again + 解释）→ 通关码/证书页（用时、正确率、重试次数）；每页 ≤3 个动画对象、≤3 次点击。落点：src/templates/（可复用 fireSafety.ts 的 4 关结构与 helpers.ts）+ src/templates/meta.ts 元信息。
- [中 · 模板] 统一转场语法并收敛“入场轰炸”：11 套教学模板每套收敛为 1 种主转场（如 fade 480ms）+ 1 种章节强调转场（zoom/slide 600–800ms）；把 enter 按“标题组 / 主体组 / 操作组”分 3 批、每批 200ms 错峰；每页 enter ≤5。首批改 photosynthesis（171 次 animate()、9 种转场）与 poemMountainAutumn（212 次、11 种转场）。落点：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/*.ts。
- [中 · 导出] 离线 HTML 的“课堂投影模式”与导出档位：ExportOptions 增加投影模式（字号 ×1.1、动效档位=降低：去循环粒子/保留反馈、转场 200ms fade）、显示关卡地图按钮、显示进度条、教师计票面板、音效档位（全开/仅反馈/静音）；图片 1080p/2K 两档降采样以控制内嵌 dataUrl 体积；保持双击即开。落点：src/shared/types.ts 的 ExportOptions + src/runtime/export-entry.ts + src/shared/exportHtml.ts。
- [中 · 运行时] 离线版“课堂实时聚合”降级——教师计票/答案墙面板：主讲端全屏题目时，教师按 1–4 或点击按钮计票，对应柱形 200–300ms 增长并按总数归一化，右侧匿名展示示例卡，一键显示百分比/重置/投屏；可选局域网联机（同 Wi‑Fi 扫码进入、WebSocket 汇总）默认关闭，避免校园网络成为失败点。落点：src/runtime/player.ts 与已存在的 src/runtime/presenter.ts + export。
- [中 · UX/课堂] 进度与轻结算：关卡完成时弹轻量结算卡（用时、正确率、重试次数、线索 x/4；不公开排名、不惩罚），结业页汇总；本机 localStorage 记录重玩次数与最佳成绩（不存姓名）；Hub/顶部进度环显示已完成 x/4。落点：src/runtime/player.ts、presenter.ts + 模板 hub 页。
- [低 · UX/课堂] 无障碍与降级：prefers-reduced-motion 或低配设备自动切“低动效档”（保留反馈，关循环/粒子，转场降到 200ms fade）；高对比大字模式；hover 交互全部补键盘 focus 等价；对错与计时用 ARIA live 播报；所有信息不靠颜色单独传达。落点：src/runtime/accessibility.ts（已存在）+ styles。
- [中 · 运行时] “缩到不可辨认再放大揭示”的隐藏线索玩法：提供 hidden-until-zoomed 节点状态（scale ≤0.05 或 opacity 0）配合 camera zoom 揭示，用于寻物/找线索；每页隐藏点 ≤6，配 tooltip 引导与“提示”按钮（最多 3 次，只显示文案不扣分），避免卡关。落点：src/runtime/player.ts（camera + show/hide 动作）+ 新模板。

### 6.5 第 11 轮：Khan Academy / PhET / Desmos / GeoGebra —— 互动教学与模拟实验的「非 PPT」做法

- [高 · 运行时] 为输入类节点新增 valueChange 交互事件与数值区间条件：滑块拖动中按 ≤16ms 节流触发 setVariable，条件满足时驱动 playAnimation / show / hide / branch。现状 InteractionEvent 只有 click/doubleClick/hoverEnter/hoverLeave/pressDown/pressUp/pageEnter/pageLeave/keyDown/backgroundClick 十种，没有值变化事件；slider 仅有一个静态 variableName。这一项直接对应 PhET/Desmos「可操作→即时变化」的第一环，也是模板能做「拖 u 看像距」的前提。
- [高 · 运行时] 答题反馈三件套：答错后展示 1–2 句理由（建议 ≤40 字）+「再试一次 / 看分步解法」两个按钮；连续错 3 次自动展开 4 步 stepper 示例解法；全程不扣分，只在角落累计 x 计数（KA 式低风险反馈：check+笑脸 / gyrate+x）。现有 quizChoice 已有 correctText/wrongText/explanation 与 instant\|submit 两种 checkMode，可加 attempts 计数变量与 workedSteps[] 复用 stepper。
- [高 · 运行时] 三级提示阶梯 hints[3]：①提示该盯哪个量（方向）②关键关系或公式（步骤）③完整示范（worked example），逐级点击展开；用 hintCount 变量记录用了几级，结算时显示「独立完成/提示辅助」，不因此扣分以避免 KA 旧版「一用提示就不算分」导致的求助回避。
- [高 · 运行时] 掌握度状态机 + 本地持久化 + 间隔挑战：每个技能记 attempted(<70%) / familiar(70–99%) / proficient(100%) / mastered(熟练后在混合测评中答对)；结算页列出「本次升级的技能」；连续/跨页出现 6 题覆盖 3 技能的掌握挑战（12 小时冷却）。导出 HTML 用 localStorage 以课件 id 为命名空间保存，保证离线课堂也能用。
- [高 · 模板] 11 套教学模板逐套补一个「可操纵主控变量」并做实时联动：光合作用（光照/CO₂ 强度 0–100 滑块 → 气泡速率与动画速度）、凸透镜成像（拖物距 u，实时显示像距 v、倒立/正立、放大率）、勾股定理（拖直角边 a、b，三块正方形面积与 a²+b² 实时同步）、酸碱中和（滴数 → pH 曲线与指示剂颜色）、水循环（温度 → 蒸发/凝结速度）、抛物线/分数入门（分子分母滑块 → 图形切分实时变化）。
- [中 · 模板] 每套教学模板首屏加入「驱动性问题 + 预测—操作—修正预测」：进入模拟前先让学生用填空/二选一写下预测，操作后再回答同一问题并对照。按 PhET 结论（GG 问答式易落入「学生模式」，DQ 驱动问题才进入「探索模式」；未在指导语提到的元素学生几乎不探索），每屏最多 1–2 个问题，不列操作步骤清单。
- [中 · 运行时] 课堂「暂停—对比」演示者模式：快捷键 P 冻结全部交互并显示遮罩（GeoGebra Classroom PAUSE），内置两个预设典型答案 A/B（正确解 vs 典型错误）并排呈现、标签匿名化为「甲/乙」（HIDE NAMES），可一键揭示真答/正确选项；利用现有 presenter.ts 与交互锁定能力，在投影和导出的独立 HTML 中都能用。
- [中 · UX/课堂] 低地板首屏与渐进披露：每屏只暴露 1 个可操作对象 + 一句「你发现了什么？」，其余控件在首次操作后再出现（对应 Desmos 低门槛开场与 GeoGebra 多面板 split-attention 的教训）。新增的每个变量都配一个「当前值」读数，让拖动产生可被命名和比较的结果，而不是无意义摆动。
- [中 · 声音] 声音反馈双通道：拖动控件的值映射为音高/节奏（sonification），服务视障学生与后排投影；答对用 120–180ms 上行两音、答错用 ≤80ms 单声低音、滑块到达目标区间给一声轻提示；全部可关闭并遵守 prefers-reduced-motion，与现有 accessibility.ts、playAudio 动作衔接。
- [中 · 导出] 导出 HTML 内置「学习记录摘要」面板：显示答对/总题数、各技能掌握状态、提示使用次数、尝试次数、用时，并可导出 JSON（教师课后复盘）；对应 KA 的 performance summary 与 GeoGebra/Desmos 的课堂数据，但离线自包含、不依赖服务端。
- [中 · 编辑器] 编辑器配套：在组件预设/片段中加入「数值联动（滑块→变量→条件动作）」「三级提示」「掌握挑战」三种可复用片段，用 expression.ts 为 slider 支持表达式绑定（如 v = 1/(1/f − 1/u)），并在校验时提示「该屏控件超过 3 个，建议拆分」以避免一屏多变量过载。
- [低 · UX/课堂] 双轨激励：本地「努力点」（首次尝试即得、答错也给少量、完成关卡给奖励，对应 KA energy points 衡量 effort 的定义）+ 「掌握点」（仅 100% 正确或掌握挑战答对才得），两者分开显示、不做公开排名与大字刷屏，结算时只突出「本次升级了哪几个技能」。

### 6.6 第 11 轮专题调研｜跨案例提炼：把「像 PPT 的课件」改造成游戏化多动画体验的可复用套路（阶段差异 + 12 条设计模式 + 「帧演工坊」P0/P1/P2 优先级）

- [高 · 运行时] P0｜答题事件通道：给 RuntimeHooks / NodeView 增加 onResult(correct) 回调，节点新增 feedback: { onCorrect: Action[]; onWrong: Action[] }，在 quizChoice、fillBlank、sortable、matching、slider 的判题处（如 src/runtime/quizView.ts 的 evaluate()）执行后交由播放器复用现有 Interaction 动作执行器（playAnimation/playAudio/show/effect burst）。现状核查：quizView 判题后只 setVariable('correct'\|'wrong') + rebuild()，没有触发动画/音效的路径，这是「答对没感觉」的根因。
- [高 · 运行时] P0｜内置三套「反馈动作组」预设并一键挂载：correct = sparkle 0.55s + 60–100 粒子 1.0s + 卡片 scale 1.08 弹跳约 200ms + 「下一题」脉冲；wrong = 抖动 ±4px 180ms + alert 0.44s + 红边 0.25s + 显示提示且可重试；complete = confetti 1.2s + gong 0.72s + 数字滚动。两档降级：reduced-motion 只变色 + 文字；低配模式粒子上限 30、关滤镜。
- [高 · 运行时] P0｜效果节点事件化与节流：effect（confetti/sparkles/snow/bubbles/fireflies）支持由动作立即 burst()（当前 restart 只在显隐/点击时触发），支持粒子上限参数与低配降级；同屏最多 1 个 burst 效果，避免同时多片粒子抢占投影注意力。
- [高 · 模板] P0｜11 套教学模板 P0 批次改造（先 6 套：photosynthesis、pythagoras、poem-mountain-autumn、optics-lens、water-cycle、chemistry-neutralization）：每套满足 4 条最低标准——前 10 秒 1 个问题钩子 + 1 个可点对象；讲解页断言式标题 + 2–4 步渐进揭示（错峰 80–120ms、整页 ≤3s）；每 2–3 页 1 次检索练习并挂反馈动作组（答对庆祝/答错给解释）；末页升级为 2–4s 结算仪式。P1 批次：fraction-intro、fire-safety、english-airport、silk-road、python-basics。5 套功能演示仅复用反馈包；4 套内容汇报（annual-review、pulse-3-dashboard、tea-consumer-insight、seed-pitch）不强行加游戏层。
- [高 · 模板] P0｜抽取 buildSettlementPage() helper（src/templates/helpers.ts）：输入掌握度、最佳瞬间、易错点、下一步，输出统一结算页（掌握度环/星级 + 错题回顾 + 再学一次/下一课）。当前教学模板末页多为「课堂小结/结课寄语/课程结束说明」文字页，缺少统一结算组件。
- [高 · 编辑器] P0｜编辑器「去 PPT 化」体检器：项目级巡检并给出清单——名词短语标题、单页 >4 要点或 >40 词、同屏循环动画 >1 或同时运动对象 >3、本页动画总时长 >3s、互动页未配反馈动作、连续 >3 页无互动、缺结算页；每项提供「一键套用节拍预设/反馈动作组」。
- [高 · UX/课堂] P0｜推进控制与跳过动画：空格/→ 第一次按下补齐当前页动画、第二次翻页；提供显式「继续/下一步」按钮；任何入场/转场动画不得阻塞点击，>1s 的动画必须可跳过，退场比进场更快；预览与导出 HTML 行为一致。
- [中 · 运行时] P1｜相机聚焦层：新增 focusOn(nodeId, scale, duration) 与 focusSequence([...]) 动作 + 聚光灯遮罩（非焦点元素透明到 35% 或降饱和 60%）；默认 1.15–1.5×、300–450ms、ease-out，每页 ≤1 次、序列 ≤3 个对象；reduced-motion 降级为高亮描边 + 箭头。适用光路、水循环、丝绸之路路线、酸碱实验。
- [中 · 运行时] P1｜轻量进度/掌握度系统：内置全局进度变量（已答/答对/当前页）与顶部「X/Y」分段进度条；每完成 1/4–1/5 触发 0.3–0.5s 小庆祝；结算页读取掌握度 = 正确率 × 完成度；不做公开排名（竞赛另设可选团队模式）。
- [中 · 声音] P1｜音效包与音效策略：把 src/templates/assets.ts 中 chimeDataUrl 的 5 种合成 WAV（chime 0.54s 上行三音、alert 0.44s 下行两音、click 0.16s、sparkle 0.58s、gong 0.72s）扩展为 8–10 个语义音效（correct/wrong/click/next/unlock/complete/tick/hint），在编辑器动作面板以「音效」一键插入；同类 150ms 去重、同刻最多 1 个、音量分档、旁白 ducking、全局静音并记忆偏好。
- [中 · 编辑器] P1｜节拍预设与时长看板：动画面板提供 4 个一键编排——顺次入场（80–120ms 错峰）、因果反馈（触发→结果→强调）、聚焦揭示（高亮→放大→注释）、结算序列；自动把单页动画总时长压到 ≤2.5–3s，并实时显示「本页动画总时长 / 同时运动对象数」；超出预算标黄/标红。
- [中 · 模板] P1｜探究页升级为 PhET 式「预测 → 操纵 → 解释」：photosynthesis、optics-lens、chemistry-neutralization、water-cycle 的滑块页统一为：1 个预测选项 → 1 个可操纵变量（slider + 实时读数/图表）→ 1 个「用规律解释」的填空；每页只操纵 1 个变量，操纵中点/数值即时反馈。
- [中 · 导出] P1｜导出 HTML 双模式：ExportOptions 目前只有 showControls/enableKeyboard/showProgress/loopPages/includeNotes；新增「课堂投影」（手动推进、默认关自动翻页与倒计时）与「自主探索」（下一步按钮、可重玩、localStorage 断点续学、内置结算摘要、可选变式重练）两种预设，导出时让教师一格选择。
- [中 · UX/课堂] P1｜低动效与低性能模式：每个游戏化模板提供「低动效」样式变体（高亮描边、颜色、文字代替缩放/粒子/视差），检测 prefers-reduced-motion 与运行时 reducedMotion 钩子后自动切换；提供低性能模式（粒子上限 30、关模糊/滤镜）；答题反馈始终保留文字与读屏播报（现有 requestAccessibleRefresh 可复用），并保证闪烁 ≤3 次/秒、面积不超 341×256 CSS px。
- [低 · 运行时] P2｜分支情景与角色对话：把 H5P Branching Scenario 式结构做成一等预设（选择 → 不同页/不同反馈 → 汇合），复用现有 branch 动作但提供可视化配置与模板骨架；用于 english-airport、fire-safety、化学/安全演练等情景课。
- [低 · 模板] P2｜练习变式生成与「再做一次」：练习页参数化（分数、勾股数、物距/焦距组合 3–5 组数据），同一题重做时换一组数据并围绕 80–90% 掌握阈值给出是否掌握的判断；优先用于 fraction-intro、pythagoras、optics-lens。
- [低 · 编辑器] P2｜课堂小组竞赛模式：基于现有 timer + variables 增加可选团队计分与匿名排行，默认关闭倒计时与公开排名，仅在复习课模板（pythagoras 闯关、fire-safety 演练等）中启用；冠军结算走完整结算仪式而非只报分数。
- [低 · 声音] P2｜旁白—音效混音规则：旁白播放时提示音自动 ducking（压低 12–18 dB）或延后到句末；每页最多 1 轨旁白 + 1 个环境音；静态阅读页不放循环 BGM；导出 HTML 与播放器预览使用同一混音策略。

## 七、对应运行时 / 模板 / 编辑器文件（待设计定稿阶段汇总）

- 运行时：`src/runtime/player.ts`、`animator.ts`、`styles.ts`、`basicViews.ts`、`quizView.ts`、`matchingView.ts`、`sortableView.ts`、`fillBlankView.ts`、`sliderView.ts`、`stepperView.ts`、`timerView.ts`、`tabsView.ts`、`effectView.ts`、`export-entry.ts`
- 共享类型与校验：`src/shared/types.ts`、`defaults.ts`、`validation.ts`、`transitionOptions.ts`、`animationPresets.ts`（如存在）
- 编辑器：`src/components/editor/*`、`src/stores/editor.ts`、`InspectorPanel.vue`、`AnimationPanel.vue`、`TimelinePanel.vue`
- 模板：`src/templates/*`（20 套，优先 11 套教学课件与组件奇境）
- 导出：`vite.runtime.config.ts`、`src/lib/exportExtras.ts`、导出 HTML 独立验证

