# 第 05 轮：互动题型与玩法机制（拖拽、连线、排序、填空、热点探索、解谜、逃脱、分支选择、模拟实验）

- 调研时间：2026-12-25 23:02（调研阶段第 5 轮）
- 调研规模：6 个方向并行联网调研、187 个去重来源、46 个代表案例、89 条落地建议（高优先级 52 条）
- 调研问题：如何把现有 21 类互动节点改造成 10 秒级「操作 → 即时反馈 → 容错重试 → 进度积累」闭环：题型玩法设计、提示阶梯与重试计分、热点探索/密室/模拟、分支情境、学习科学证据、现有节点的低代码实现方案。
- 原始结构化结果：`05-interactive-activities.raw.json`（各方向完整字段与全部来源链接）

## 一、来源清单

- [The Power of Feedback Revisited: A Meta-Analysis of Educational Feedback Research (Wisniewski, Zierer & Hattie, 2020)](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full)
- [A Meta-Analysis of the Impact of Feedback Timing on Learning Outcomes in Computer-Assisted Learning (Kandemir et al., 2026, ERIC EJ1504374)](https://eric.ed.gov/?id=EJ1504374)
- [Effects of Feedback in a Computer-Based Learning Environment on Students' Learning Outcomes: A Meta-Analysis (Van der Kleij, Feskens & Eggen, 2015)](https://research.utwente.nl/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/)
- [The Gamification of Learning: A Meta-Analysis (Sailer & Homner, 2020, ERIC EJ1245270)](https://eric.ed.gov/?id=EJ1245270)
- [When Problem Solving Followed by Instruction Works: Evidence for Productive Failure (Sinha & Kapur, 2021)](https://journals.sagepub.com/doi/10.3102/00346543211019105)
- [A cornerstone of adaptivity – A meta-analysis of the expertise reversal effect (Tetzlaff, Simonsmeier, Peters & Brod, 2025, Semantic Scholar 记录)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/j.learninstruc.2025.102142?fields=title,abstract,year,venue,citationCount)
- [Active learning increases student performance in science, engineering, and mathematics (Freeman et al., 2014)](https://www.pnas.org/doi/10.1073/pnas.1319030111)
- [Rethinking the Use of Tests: A Meta-Analysis of Practice Testing (Adesope, Trevisan & Sundararajan, 2017)](https://journals.sagepub.com/stoken/default+domain/2zDBx3PQvejuAHyIy2zh/full)
- [A meta-analysis of Richard Mayer's multimedia learning research: Searching for boundary conditions of design principles across multiple media types (Cromley & Chen, 2025)](https://www.sciencedirect.com/science/article/pii/S1747938X25000673)
- [The Eighty Five Percent Rule for optimal learning (Wilson et al., 2019)](https://www.nature.com/articles/s41467-019-12552-4)
- [Guessing as a learning intervention: A meta-analytic review of the prequestion effect (St. Hilaire, Chan & Ahn, 2024, NSF PAR 全文)](https://par.nsf.gov/servlets/purl/10511812)
- [The generation effect: a meta-analytic review (Bertsch et al., 2007, PubMed)](https://pubmed.ncbi.nlm.nih.gov/17645161/)
- [Inducing Self-Explanation: A Meta-Analysis (Bisra et al., 2018, ERIC EJ1186664)](https://eric.ed.gov/?id=EJ1186664)
- [Distributed practice in verbal recall tasks: A review and quantitative synthesis (Cepeda et al., 2006, PubMed)](https://pubmed.ncbi.nlm.nih.gov/16719566/)
- [Video Improves Learning in Higher Education: A Systematic Review (Noetel et al., 2021, OSF PDF)](https://osf.io/kynez/download/?format=pdf)
- [Digital Games, Design, and Learning: A Systematic Review and Meta-Analysis (Clark, Tanner-Smith & Killingsworth, 2016)](https://journals.sagepub.com/doi/full/10.3102/0034654315582065)
- [Do we click in the right way? A meta-analytic review of clicker-integrated instruction (Chien, Chang & Chang, 2016)](https://www.sciencedirect.com/science/article/pii/S1747938X15000500)
- [Re-Examining the Effect of Audience Response Systems on Learning Outcomes: Evidence from the Last Decade (Akbay et al., 2023/2024, Semantic Scholar 记录)](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1080/10447318.2023.2228526?fields=title,abstract,year,venue,citationCount)
- [Kahoot! Game-based digital learning platform: A comprehensive meta-analysis (JCAL)](https://onlinelibrary.wiley.com/doi/full/10.1111%2Fjcal.13084)
- [The Relative Effectiveness of Human Tutoring, Intelligent Tutoring Systems, and Other Tutoring Systems (VanLehn, 2011, 报告幻灯片)](https://educationgroup.mit.edu/HHMIEducationGroup/wp-content/uploads/2011/02/VanLehnPresentationSlides.pdf)
- [Effect of Immediate Feedback on Math Achievement at the High School Level (ASSISTments, NSF PAR)](https://par.nsf.gov/biblio/10191140/media/xml)
- [How we learn how you learn (Duolingo 官方博客：半衰期回归与间隔复习)](https://blog.duolingo.com/how-we-learn-how-you-learn/)
- [A Trainable Spaced Repetition Model for Language Learning (Settles & Meeder, 2016, ACL)](https://2016.aclweb.org/files/p16-1-2016.pdf)
- [Assessing the effects of gamification in the classroom (Hanus & Fox, 2015)](https://dl.acm.org/doi/10.1016/j.compedu.2014.08.019)
- [Computer-Based Answer-Until-Correct and Elaborated Feedback: Effects on Affective-Motivational and Performance Outcomes (Mertens & Lindner, 2025, ERIC EJ1464455)](https://eric.ed.gov/?id=EJ1464455)
- [Response Times: The 3 Important Limits (Jakob Nielsen, NN/g)](https://www.nngroup.com/articles/response-times-3-important-limits/)
- [Test-Enhanced Learning in a Middle School Science Classroom: The Effects of Quiz Frequency and Placement (McDaniel et al., 2011)](https://awspntest.apa.org/record/2011-03466-001)
- [Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis and systematic review (ETR&D)](https://link.springer.com/article/10.1007/s11423-023-10337-7)
- [Nielsen Norman Group — Drag-and-Drop: How to Design for Ease of Use](https://www.nngroup.com/articles/drag-drop/)
- [W3C WAI — Understanding SC 2.5.8 Target Size (Minimum) (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [W3C WAI — Understanding SC 2.5.7 Dragging Movements (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- [Game Feel (juice) — awesome-gamedev-agent-skills（GitHub raw）](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md)
- [PhET Interactive Simulations — About / Design Principles](https://phet.colorado.edu/en/about)
- [PhysPort — How can I design an effective in-class student worksheet for PhET simulations?](https://www.physport.org/fti/recommendations/Entry.cfm?ID=93339)
- [Arslan, Lehman, Keehner & Lindner (2026) — Leibniz IPN 论文摘要页](https://www.leibniz-ipn.de/de/forschen/publikationen/leveraging-process-data-to-investigate-the-interplay-between-response-formats-and-cognitive-processes-in-digital-assessment-and-learning-environments?show_navhelper=1)
- [Arslan et al. (2026) — Contemporary Educational Psychology（ScienceDirect 条目）](https://www.sciencedirect.com/science/article/abs/pii/S0361476X26000196)
- [Holz & Meurers (2021) — Interaction Styles in Context: Comparing Drag-and-Drop, Point-and-Touch, and Touch in a Mobile Spelling Game](https://www.tandfonline.com/doi/abs/10.1080/10447318.2020.1848160)
- [ERIC EJ1440467 — 认知访谈：drag-and-drop 与 click-to-place 比较](https://files.eric.ed.gov/fulltext/EJ1440467.pdf)
- [Kahoot! — Unplugged experiences（无学生设备课堂模式）](https://kahoot.com/schools/unplugged-experiences/)
- [Duolingo Blog — Why Duolingo Switched From Hearts to a Battery](https://blog.duolingo.com/duolingo-energy/)
- [CNET — Duolingo Is Bringing New 'Energy' to Language Learning](https://www.cnet.com/tech/services-and-software/duolingo-is-bringing-new-energy-to-language-learning/)
- [TeachWire — Hinge questions: How to use them in your teaching](https://www.teachwire.net/teaching-resources/hinge-questions-teaching/)
- [Sixth Form Colleges — Hinge questions: What are they and what impact do they have?](https://www.sixthformcolleges.org/1412/blog-6/post/174/hinge-questions-what-are-they-and-what-impact-do-they-have?lowvis&highvis)
- [Dylan Wiliam — Beyond raised hands: hearing from every student（ARC）](https://arc.educationapps.vic.gov.au/learning/sites/evidence-to-action/12148/Beyond-raised-hands-hearing-from-every-student)
- [MO SW-PBS — Classroom Opportunities to Respond (OTRs)](https://pbismissouri.org/wp-content/uploads/2024/09/6.-MO-SW-PBS-TT-OTRs-2023.pdf)
- [UKnowledge 学位论文 — Response cards 与主动参与数据](https://uknowledge.uky.edu/cgi/viewcontent.cgi?article=1106&context=edsrc_etds)
- [Rowe (1974) — Wait-time and rewards as instructional variables（JRST）](https://onlinelibrary.wiley.com/doi/abs/10.1002/tea.3660110202)
- [Nature Humanities & Social Sciences Communications — Timing of feedback and retrieval practice: a laboratory study with EFL students](https://www.nature.com/articles/s41599-024-03983-6)
- [RSC Chemistry Education Research and Practice — Optimizing testing feedback in introductory chemistry](https://pubs.rsc.org/rp/article/25/4/1018/868623/Optimizing-testing-feedback-in-introductory)
- [Wiley BCP — Evidence to support integrating feedback best practice for computer-based assessment in pharmacology education](https://bpspubs.onlinelibrary.wiley.com/doi/10.1002/bcp.70302?af=R)
- [Frontiers in Education (2025) — 半开放题即时反馈研究](https://public-pages-files-2025.frontiersin.org/journals/education/articles/10.3389/feduc.2025.1654809/pdf)
- [LearnLab — Aleven & Koedinger (2004) Help Seeking（hint 使用行为）](https://learnlab.org/uploads/mypslc/publications/alevenhelpseeking2004-final.pdf)
- [MDPI Applied Sciences — AI-PAL 提示门控仿真研究](https://www.mdpi.com/2076-3417/16/23/11954/pdf)
- [University of Twente — IF-AT（Immediate Feedback Assessment Technique）说明](https://www.utwente.nl/en/learning-teaching/expertise/teaching-and-supervising/2_general_teaching/manual-if-at-1.pdf)
- [RSC CERP (2018) — Student perceptions of immediate feedback testing in student centered chemistry classes](https://pubs.rsc.org/en/content/articlehtml/2018/RP/C7RP00183E)
- [Cambridge — Multimedia Learning, Chapter 9: Segmenting Principle](https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982)
- [Serious Factory — Drag and Drop VTS Editor: easily boost active learning](https://seriousfactory.com/blog/en/drag-drop-blocks-in-vts-editor-boost-active-learning/)
- [Columbia Business School — The Goal-Gradient Hypothesis Resurrected](https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration)
- [Irrational Labs — Knowledge Cuts Both Ways: When Progress Bars Backfire](https://irrationallabs.com/blog/knowledge-cuts-both-ways-when-progress-bars-backfire/)
- [BenQ — 教室互動觸控顯示器該選幾吋？觀看距離計算與 65/75/86 吋選購指南](https://www.benq.com/zh-tw/education/edtech-blog/classroom-display-size-guide.html)
- [NAP–SL — Digital assessment item types（matching / gap match / hotspot 等）](https://nap.edu.au/docs/default-source/nap-sample/napsl-26_assessment-framework_20250407.pdf?sfvrsn=fd02435e_2)
- [H5P 官方：Branching Scenario 内容类型页（已抓取）](https://h5p.org/branching-scenario)
- [H5P Help Center：Branching Scenario 指南（抓取 403，内容来自检索摘要）](https://help.h5p.com/hc/en-us/articles/19359871084829-Gu%C3%ADa-de-Branching-Scenario)
- [H5P Branching Scenario 作者指南：选项去向、计分与返回设置（telhelp.eu，已抓取）](https://telhelp.eu.helpdocsite.com/h5p-interactive-content/branching-scenario)
- [QMUL TELT：H5P Branching Scenario – Choose Your Own Adventure（已抓取）](https://www.qmul.ac.uk/technology-enhanced-learning-team/telt-magazine/items/h5p-branching-scenario---choose-your-own-adventure.html)
- [Loughborough University：用 H5P 分支情境改进翻转学习案例（已抓取）](https://www.lboro.ac.uk/services/od-hub/topics/improv-fliplearn-labtech/)
- [Times Higher Education Campus：Branch out to boost student engagement in flipped learning（已抓取）](https://www.timeshighereducation.com/campus/branch-out-boost-student-engagement-flipped-learning)
- [WMO/COMET ETR-27 Volume IV：Technology-Enhanced Learning，第 4 章分支模拟（PDF 已下载并抽取正文核对）](https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf)
- [Cathy Moore：Storyline vs Rise vs Captivate vs H5P – choose the interaction type first（已抓取）](https://blog.cathy-moore.com/elearning-authoring-tools/)
- [Articulate Support：Storyline 360 Working with Variables（已抓取）](https://www.articulatesupport.com/article/Storyline-360-Working-with-Variables)
- [Sam Kabo Ashwell：Standard Patterns in Choice-Based Games（已抓取）](https://heterogenoustasks.wordpress.com/2015/01/26/standard-patterns-in-choice-based-games/)
- [Christy Tucker：Fast-Tracking Your Branching Scenarios Workbook（PDF 已下载并抽取正文核对）](https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf)
- [Christy Tucker：Creating Captivating Branching Scenarios in 90 Minutes（PDF 已下载）](https://christytuckerlearning.com/wp-content/uploads/2023/06/LSN-Creating-Captivating-Branching-Scenarios-in-90-Minutes.pdf)
- [Christy Tucker：How Long Should a Branching Scenario Be?（已抓取）](https://christytuckerlearning.com/how-long-should-a-branching-scenario-be/)
- [Christy Tucker：Don't Restart Scenario-Based Learning, Go Back（已抓取）](https://christytuckerlearning.com/dont-restart-scenario-based-learning-go-back/)
- [Devlin Peck：Scenario-Based Learning – The Complete Guide（已抓取）](https://www.devlinpeck.com/content/scenario-based-learning)
- [Colabyard：Teaching Decision-Making with Branching Scenarios（已抓取）](https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios)
- [CommLab India：Scenario-Based Learning in Storyline – Branching That Works（已抓取）](https://www.commlabindia.com/blog/scenario-based-learning-branching-articulate-storyline)
- [SaskOER：Branching Scenarios – A Guide for Higher Ed，2.4 Considerations for Feedback（抓取 403，内容来自检索摘要）](https://www.saskoer.ca/branchingscenarios/chapter/considerations-for-feedback/)
- [SaskOER：2.2 Mapping Scenarios – Outcomes, Decision Points, and Consequences（抓取 403，内容来自检索摘要）](https://www.saskoer.ca/branchingscenarios/chapter/mapping-scenarios-outcomes-decision-points-and-consequences/)
- [Fireground Decisions：免费分支情境训练（已抓取）](https://tailboard.org/training/)
- [IES/ED SBIR Success Story：Electric Funstuff – Mission US（已抓取）](https://ies.ed.gov/funding/research/programs/small-business-innovation-research-sbir/sbir-success-stories/success-stories-out-of-the-ed-ies-sbir-program-electric-funstuff-mission-us-an-interactive-solution-for-middle-school-history-learning)
- [Mission US：For Crown or Colony? Teacher's Cheat Sheet（PDF 已下载并抽取正文核对）](https://www.ht-sd.org/uploaded/District/Schools/HMS/Grade_8/D'Ambrosio/MISSIONUStips-cheatsheet.pdf)
- [ASSERT Journal：The Potential of Made-For-School History-Oriented Video Games – The Case of Mission US（抓取被 BotStopper 拦截，内容来自检索摘要）](https://assertjournal.com/index.php/assert/article/view/85)
- [mediainprevention.org：Evakuierung mit Mierwald（已抓取）](https://mediainprevention.org/de/beitrag/_1977.html?pid=1977)
- [TU Dortmund / Kompetenzzentrum digitale Barrierefreiheit.nrw：H5P Branching Scenario 无障碍测试（已抓取）](https://barrierefreiheit-nrw.tu-dortmund.de/testen-erproben/barrierefreiheits-usability-tests/testergebnisse/h5p/branching-scenario/)
- [LibreTexts Commons：Accessibility Guide for H5P Branching Scenario（正文未加载，内容来自检索摘要）](https://commons.libretexts.org/insight/accessibility-guide-for-h5p-branching-scenario)
- [课灵文档：分支场景 (Branching Scenario) 中文教程（已抓取）](https://docs.klhubs.com/docs/tutorials/composite/branching-scenario/)
- [Pimblett, Rowe & Fenton (2026)：Enhancing workplace e-learning with branching scenarios – an action case study（来自检索摘要）](https://www.sciencedirect.com/org/science/article/abs/pii/S1093453725000285)
- [Lacey, Francis & Smith (2024)：Redefining online biology education – interactive branched video（FEBS Open Bio；抓取 403，来自检索摘要）](https://febs.onlinelibrary.wiley.com/doi/full/10.1002/2211-5463.13767)
- [UNSW：TiP – Writing effective multiple-choice questions（抓取 503，来自检索摘要）](https://myeducationportfolio.unsw.edu.au/evidence/tip-writing-effective-multiplechoice-questions)
- [Advances in Physiology Education (2025)：H5P branching scenario 教学案例（抓取 403，来自检索摘要）](https://journals.physiology.org/doi/pdf/10.1152/advan.00007.2025)
- [遠見·親子天下：《命運之路+》反毒教育教師／家長手冊（PDF 超过大小限制，来自检索摘要）](https://parenting.cwgv.com.tw/event/ODBS/assets/pdf/parentAndteacher.pdf)
- [Upscend：How to integrate branching scenarios into your LMS（已抓取）](https://upscend.com/blogs/how-to-integrate-branching-scenarios-into-your-lms)
- [eLearning Solutions Lab：Scenario Based eLearning – Complete Guide + Examples（来自检索摘要）](https://elearningsolutionslab.com/scenario-based-elearning/)
- [Western Sydney University：Branching Scenario Activity Setup Instructions（PDF；来自检索摘要）](https://lf.westernsydney.edu.au/engage/backend/wp-content/uploads/2023/08/Branching-Scenario-Activity-Setup-Instructions.pdf)
- [TeachingHistory.org：Mission US – For Crown or Colony（已抓取）](https://teachinghistory.org/digital-classroom/tech-for-teachers/25111)
- [PhET Interactive Simulations — Research（隐式脚手架、游戏融合、4–6 次出声思维访谈）](https://phet.colorado.edu/en/research)
- [PhET — Activity Design Guidelines for Math（PDF，课堂活动时间表）](https://phet.colorado.edu/files/guides/Activity_Design_Guidelines_for_Math_en.pdf)
- [PhysPort — How can I design an effective in-class student worksheet for PhET simulations?](https://www.physport.org/recommendations/Entry.cfm?ID=93339)
- [Johnson-Glenberg 等 — Science Sims and Games: Best Design Practices and Fave Flops（ICLS 2014 PDF）](https://repository.isls.org//bitstream/1/961/1/1199-1208.pdf)
- [Nicholson — The State of Escape: Escape Room Design and Facilities（2016 PDF）](https://scottnicholson.com/pubs/stateofescape.pdf)
- [Clarke 等 — EscapED: A Framework for Creating Educational Escape Rooms and Interactive Games（PDF）](https://pure.coventry.ac.uk/ws/portalfiles/portal/11916604/escapedcomb.pdf)
- [Game Developer — "I Can't See What I Have To Do!" Guiding Player Interactions in Escape Room Games](https://www.gamedeveloper.com/design/-quot-i-can-t-see-what-i-have-to-do-quot---guiding-player-interactions-in-escape-room-games)
- [Game Developer — Pursuing the "Aha!" moment with deductive reasoning game The Case of the Golden Idol](https://www.gamedeveloper.com/design/case-of-the-golden-idol)
- [Kohls & Windbrake — More Patterns for a Pattern Language of Interactive Information Graphics（CEUR-WS Vol-610 paper15）](https://ceur-ws.org/Vol-610/paper15.pdf)
- [Uvic Libraries — H5P Hotspot Activities（Find Multiple Hotspots 操作指南）](https://uviclibraries.github.io/h5p/hotspots.html)
- [klickpunkt.schule（ByCS）— H5P-Inhaltstyp „Find the Hotspot“（教学设计建议）](https://klickpunktschule.bycs.de/beitrag/h5p-inhaltstyp-find-the-hotspot)
- [Ceros Educate — Hidden Item Hunt Plugin（计数与 all-found 触发）](https://educate.ceros.com/en/articles/12005168-hidden-item-hunt-plugin)
- [Naavik — June's Journey: The Quintessential Hidden Object Game](https://naavik.co/deep-dives/junes-journey-hidden-object-game/)
- [Position Is Everything — How Hidden-Object Game Hints, Timers, and Penalties Really Work](https://www.positioniseverything.net/hidden-object-game-rules-how-hints-timers-and-penalties-really-work/)
- [W3C WAI — Understanding SC 2.5.8: Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- [Dimitriadis, Gouleti & Kokonis — Evaluating the Impact of Interactive Cinema in Education: An Eye-Tracking Study（DIGIT-ASC Vol. 6, 2023 PDF）](https://publishing-house.nbu.bg/download/digit-asc-vol-6-2023.pdf)
- [Lathwesen & Eilks (2024) — Can You Make it Back to Earth? A Digital Educational Escape Room（J. Chem. Educ.；检索摘要，ACS 抓取 403）](https://pubs.acs.org/doi/10.1021/acs.jchemed.4c00149)
- [Hamid (2025) — 数字教育密室中倒计时展示对压力与成绩的影响（硕士论文；检索摘要）](https://dante.univ-tlse2.fr/s/fr/item/42957)
- [Hallez & Rebecchi — Time on Their Side: How Visual Timers Affect Anticipatory Anxiety, Performance, and On-Task Behavior（PubMed；检索摘要）](https://pubmed.ncbi.nlm.nih.gov/41440149/)
- [Radan (2026) — 计时 vs 不计时 Kahoot 游戏化测验的压力与投入研究（Zenodo 预印本；检索摘要）](https://www.zenodo.org/records/22068970)
- [EngageSlide — Escape Room Game for the Classroom: Teams, Locks and a Race to the Exit（检索摘要，页面抓取失败）](https://engageslide.com/blogs/classroom-escape-room-game)
- [Learning Design Alliance — Interactive Video Quizzing（互动视频出题频率与位置）](https://raw.githubusercontent.com/Learning-Design-Alliance/learning-wiki/997e0148a53cfa65c539eaef022a222774e07055/strategies/interactive-video-quizzing.md)
- [BioInteractive — Evidence-Informed Tips for Using the Interactive Video Builder Tool（检索摘要，抓取 403）](https://www.biointeractive.org/professional-learning/educator-voices/evidence-informed-tips-using-interactive-video-builder-tool)
- [Game Feel (juice) — awesome-gamedev-agent-skills（社区手感调参文档，二次资料）](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md)
- [Teachers Pay Teachers — Micro-Escape Rooms in a Box: 5 Ten-Minute Challenges（检索摘要）](https://www.teacherspayteachers.com/Product/Micro-Escape-Rooms-in-a-Box-5-Ten-Minute-Challenges-Printable-PDF-TpT-Easel-14414481)
- [TeachSimple — 6th Grade Math Spiral Review Escape Room（检索摘要）](https://teachsimple.com/product/6th-grade-math-spiral-review-escape-room-week-2-day-4)
- [Rocketgames — Hidden Objects（5 秒连击最高 ×5、误点扣分；检索摘要）](https://rocketgames.app/games/hidden-objects/)
- [Rock Paper Shotgun — The Case of the Golden Idol review（后期关卡靠试猜的批评）](https://www.rockpapershotgun.com/the-case-of-the-golden-idol-review)
- [W3C WCAG 2.2 Understanding SC 2.5.7 Dragging Movements（已抓取）](https://raw.githubusercontent.com/w3c/wcag/refs/heads/main/understanding/22/dragging-movements.html)
- [W3C WCAG 2.2 Understanding SC 2.5.8 Target Size (Minimum)（已抓取）](https://w3c.github.io/wcag/understanding/target-size-minimum.html)
- [W3C Web Content Accessibility Guidelines (WCAG) 2.2（检索结果，用于 2.3.1 三闪/2.3.3/2.2.2 阈值）](https://www.w3.org/TR/2022/CR-WCAG22-20220906/Overview.html)
- [W3C WCAG 2.2 规范全文（检索结果）](https://w3c.github.io/wcag/guidelines/22/)
- [H5P.MultiChoice semantics.json（已抓取，字段与默认值）](https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json)
- [H5P.QuestionSet semantics.json（已抓取，题组/结果页/通过线）](https://raw.githubusercontent.com/h5p/h5p-question-set/master/semantics.json)
- [H5P.Blanks semantics.json（已抓取，拼写容错/大小写/重试）](https://raw.githubusercontent.com/h5p/h5p-blanks/master/semantics.json)
- [MoodleDocs — Question behaviours（已抓取，immediate/adaptive/interactive multiple tries/罚分）](https://docs.moodle.org/en/Question_behaviours)
- [cmu-sei/moodle-qbehaviour_mojomatch README（已抓取，fraction − penalty×N 公式）](https://github.com/cmu-sei/moodle-qbehaviour_mojomatch)
- [IMS QTI 2.2 Assessment/Section/Item Information Model（抓取仅得目录，SCORE/adaptive/modal feedback 细节来自检索摘要）](https://www.imsglobal.org/question/qtiv2p2p2/QTIv2p2p2-ASI-InformationModelv1p0/imsqtiv2p2p2_asi_v1p0_InfoModelv1p0.html)
- [cmi5 Specification Profile for xAPI（已抓取，score/success/completion/passed/failed/masteryScore）](https://raw.githubusercontent.com/AICC/CMI-5_Spec_Current/quartz/cmi5_spec.md)
- [PixiJS v8 Events 文档（已抓取，eventMode/hitArea/eventFeatures/事件委托）](https://pixijs.download/release/docs/events.html.md)
- [PixiJS v8 Performance 参考（已抓取，对象池/粒子/滤镜/遮罩/cacheAsTexture/命中优化）](https://raw.githubusercontent.com/pixijs/pixijs/5c4943619f5151357f792c9275e9a897a36ee771/skills/pixijs/references/performance.md)
- [Kahoot! Support — How points work（抓取返回 403，机制数据来自检索摘要）](https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work)
- [Kahoot! launches new AI-powered study tools（2025-09-22 官方新闻稿转载；检索摘要，含 Accuracy Mode 描述）](https://finance.yahoo.com/news/kahoot-launches-ai-powered-study-121000711.html)
- [Duolingo Blog — Duolingo 101: How to learn a language on Duolingo（已抓取，Hearts/XP/Streak/练习）](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/)
- [Blooket Help Center — Blooket Game Mode Previews（抓取返回 403，模式细节来自检索摘要）](https://help.blooket.com/hc/en-us/articles/31616660563479-Blooket-Game-Mode-Previews)
- [Wayground（Quizizz）会话设置说明 — CMU DLPS 文档（已抓取，Redemption/Show answer/Accuracy 模式）](https://docs.tlic.cmu.ac.th/dlps/cmu-wayground/create-wayground/assign-wayground-setting.md)
- [Wayground Power-Ups 拆解（检索摘要，二手）](https://thequizizz.com/wayground-power-ups/)
- [Rowland 2014 — The effect of testing versus restudy on retention（PubMed；抓取被 Cookie 拦截，统计来自检索摘要）](https://pubmed.ncbi.nlm.nih.gov/25150680/)
- [Faulconer & Griffith 2023 — Science Assessments as a Learning Opportunity: Feedforward With Multiple Attempts（检索结果）](https://www.tandfonline.com/doi/abs/10.1080/0047231X.2023.12290636)
- [Formative assessments during COVID-19 pandemic（PMC10628360，检索结果，二次尝试 +10.5 分）](https://pmc.ncbi.nlm.nih.gov/articles/PMC10628360/)
- [When More Attempts Makes Things Worse: Check-Level Visualization for Uncovering Hidden Struggle Patterns in SQL Learning（检索结果）](https://dl.acm.org/doi/10.1145/3860405.3860612)
- [Brazhkin — 多尝试评估综述（ERIC EJ1410692，检索结果，含 Orchard 2016 等反例）](https://files.eric.ed.gov/fulltext/EJ1410692.pdf)
- [NBER w35621 — Mastery rules and AI hints（检索结果，3 连对掌握、限流提示）](https://www.nber.org/system/files/working_papers/w35621/w35621.pdf)
- [OATutor: An Open-source Adaptive Tutoring System（CHI 2023；抓取返回 403，要点来自检索摘要）](https://dl.acm.org/doi/full/10.1145/3544548.3581574)
- [Educational Psychology Review (2025) — Gamification on Mathematics Engagement and Motivation Meta-Analysis（抓取返回 503，结论来自检索摘要）](https://link.springer.com/article/10.1007/s10648-025-10108-1)
- [The role of rewards in motivation—Beyond dichotomies（检索结果）](https://www.sciencedirect.com/science/article/pii/S095947522400183X)
- [Psychology in the Schools — K-12 gamification meta-analysis（检索结果）](https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/pits.70056)
- [JSKE 屏幕震动时长知觉研究（检索结果，≤0.2s 最佳）](https://www.jstage.jst.go.jp/article/jskeproceedings/3.1/0/3.1_419/_pdf/-char/ja)
- [Kahoot! Question Types 与计时范围（CMU DLPS 转载手册，已抓取）](https://docs.tlic.cmu.ac.th/dlps/cmu-kahoot/create/question-types)
- [Kahoot! Playbook（官方活动主持指引，来自检索摘要）](https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event)
- [Wayground Help — Navigate Session Settings（已抓取）](https://help.wayground.com/support/solutions/articles/158000404930-navigate-session-settings)
- [Wayground Help — Host an Assessment/Quiz in Mastery Peak Mode（已抓取）](https://help.wayground.com/support/solutions/articles/158000404926-host-an-assessment-quiz-in-mastery-peak-mode)
- [Formative Help — Assign an Activity (Consolidated Experience)（已抓取）](https://help.formative.com/en/articles/15073092-assign-an-activity-consolidated-experience)
- [Moodle Docs 4.05 — Quiz settings（已抓取）](https://docs.moodle.org/405/en/Quiz_settings)
- [Grasple Help — Upcoming change to default attempt settings for questions（已抓取）](https://help.grasple.com/en/articles/88132-upcoming-change-to-default-attempt-settings-for-questions)
- [Wing Institute — Corrective Feedback（已抓取）](https://www.winginstitute.org/instructional-delivery-feedback)
- [Martínez et al. (2026) Repairing Errors With Elaborative Feedback in Computerised Learning Environments（来自检索摘要）](https://onlinelibrary.wiley.com/doi/10.1002/jcal.70199)
- [The Correct Answer Trap: Pedagogically-Grounded Detection and Feedback for Hidden Misconceptions（arXiv，已抓取）](https://ar5iv.labs.arxiv.org/html/2606.23205)
- [Guo, Beck & Heffernan (2008) Trying to Reduce Bottom-out hinting（PDF 已提取核实）](http://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2008/Trying%20to%20Reduce%20Bottom%20Out%20Hinting.pdf)
- [Muldner & VanLehn (ITS 2010) 提示层级与 gaming 行为（抓取 403，来自检索摘要）](https://www.public.asu.edu/~kvanlehn/Stringent/PDF/Muldner_ITS2010.pdf)
- [Revisiting the Hint Button: Consistent Negative Associations Between Unproductive Hint Use and Learning Outcomes（ACM 2025，来自检索摘要）](https://dl.acm.org/doi/10.1145/3785022.3785040)
- [The Effect of Assistance on Gamers (LAK '24)（抓取 403，来自检索摘要）](https://dl.acm.org/doi/fullHtml/10.1145/3636555.3636904)
- [The Verge — Duolingo is replacing hearts with energy（来自检索摘要）](https://www.theverge.com/news/665315/duolingo-hearts-energy-system)
- [Duolingo 论坛镜像 — Fixing Incorrect Answers（来自检索摘要）](https://duolingo.hobune.stream/comment/34301695)
- [EurekAlert — Learning is optimized when we fail 15% of the time（已抓取）](https://www.eurekalert.org/news-releases/808209)
- [PMC 版本 — The Eighty Five Percent Rule（验证页被验证码拦截，URL 来自检索结果）](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/)
- [Listening Fades Faster Than Words（Zenodo 预印本，来自检索摘要）](https://zenodo.org/records/23883310/files/JLE_Manuscript_Listening_Fades_Faster.pdf?download=1)
- [Learning Design Alliance — spaced-repetition-scheduling（来自检索摘要）](https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/spaced-repetition-scheduling.md)
- [CluesAtHome — How to Give Hints in a Mystery Game（来自检索摘要）](https://cluesathome.com/how-to-give-hints-in-a-mystery-game/)
- [Umeå University thesis — Adaptive Hint System（Professor Layton 等案例，来自检索摘要）](https://www.diva-portal.org/smash/get/diva2:1875098/FULLTEXT01.pdf)
- [LihFolk Vault — Puzzle and Escape Rooms Genre Playbook（来自检索摘要）](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/10%20Game%20Design%20and%20Genres/Genre%20Playbook%20-%20Puzzle%20and%20Escape%20Rooms.md)
- [SIGCSE 2022 — Providing a Choice of Time Trackers on Online Assessments（来自检索摘要）](https://dl.acm.org/doi/pdf/10.1145/3545945.3569776)
- [SIGCSE 2023 — Analyzing Student Experience of Time Trackers on Assessments（来自检索摘要）](https://dl.acm.org/doi/pdf/10.1145/3478432.3499121)
- [The Economic Journal (2024) — 时间压力与数学成绩（来自检索摘要）](https://academic.oup.com/ej/article-pdf/134/664/3461/60441950/ueae052.pdf)
- [Computers & Education (2025) — 计时器与防作弊的眼动研究（来自检索摘要）](https://www.sciencedirect.com/science/article/abs/pii/S0360131525002040)
- [AECT 1999 — Multiple-try feedback 研究（ERIC ED436128，来自检索摘要）](https://files.eric.ed.gov/fulltext/ED436128.pdf)
- [Faulconer et al. (2019) If at first you do not succeed（来自检索摘要）](https://www.tandfonline.com/doi/pdf/10.1080/13562517.2019.1664454)
- [Cambridge Jotter — When majorities matter: response patterns as diagnostic evidence（来自检索摘要）](https://jotter.educ.cam.ac.uk/volume12/377-420-webbk/377-420WebbK.pdf)
- [Maxwell et al. (UBC CWSEI 2015) — Two-stage review（来自检索摘要）](https://cwsei.ubc.ca/sites/default/files/cwsei/outcomes/EOY/Maxwell-etal_2-stage-review_CWSEI-EOY2015.pdf)
- [Behavior School — Linking Skinner's Teaching Machines to Modern Adaptive Instructional Design（0 来自检索摘要）](https://behaviorschool.com/blog/blog-linking-skinner-s-teaching-machines-to-modern-adaptive-instructional-design)

## 二、核心结论摘要

- **学习科学证据与效果边界（互动题型与反馈机制）**：本轮调研的总体结论是：检索练习、生成效应、自我解释、主动学习都有中等至较大的可靠效应（g/d 约 0.4–0.6），但决定学习收益的不是「即时还是延时」这一形式问题，而是「让学习者产出 + 给内容型反馈 + 允许修正 + 分散排程」。反馈时机平均效应仅 g=0.03（51 研究 160 效应，2026 最新元分析），而反馈信息量是最强调节变量：仅对错 KR 0.05 / 给正确答案 KCR 0.32 / 精细解释 EF 0.49（Van der Kleij 2015），以及强化 0.24 / 更正 0.46 / 高信息 0.99（Wisniewski 2020）。游戏化认知效应中等（g=0.49），动机（0.36）与行为（0.25）效应更小且不稳，公开排行榜与外部奖励有反噬证据。边界条件清晰：目标正确率 75–85%（最优错误率 15.87%）、先验知识低者需脚手架（专家逆转 +0.505 / −0.428）、诱人细节必须剔除（移除 g=1.00）、交互粒度到步骤级即触顶（step-based 0.76 vs answer-based 0.31）。对「帧演工坊」的直接含义：把 21 类节点改造成「每步判定 → 三级反馈阶梯 → 允许重试 → 错题间隔再现」的 10 秒闭环，并让 11 套教学模板做到每 2–3 页 1 次互动、每章末 3–5 题低风险小测；装饰性动画与彩带应让位于反馈类动效。
- **05 互动题型分类与玩法机制设计（10 秒级游戏化闭环）**：本轮给出可直接落地的「10 秒级闭环」模型：读题 1–2 s → 操作 2–4 s（≤3 次点选或 1 次拖拽）→ ≤100 ms 出首个反馈、300–600 ms 收束 → 失败后给 1 句线索，最多 3 次尝试、得分按 100/70/40/0 递减 → 进度只增不减 → 0.2–0.4 s 过渡进下一关；1 页 3–5 关、约 45–60 s。交互格式按认知过程选择：排序用拖拽（必须配非拖拽替代），配对/归类默认「点两下」；题型分工为配对（术语↔定义、意象↔情感）、排序（过程/因果链）、填空（精确回忆，课堂改词卡点选）、滑块（连续因果、预测—验证）、步骤条（流程或「猜下一步」）、热点（图上定位/找隐患）。课堂大屏采用「教师裁决 + 全班同步手势/卡片/白板」：4 选项、3–5 s 等待、30 s 内读懂、无自动失败倒计时。对照现有代码：matching 已默认 click 模式，但 sortable 仅支持拖拽（不满足 WCAG 2.5.7），且 quiz/matching/fillBlank/sortable 均只有「检查/重做 + 对错文案」，缺 attempt、部分分、分级提示、连击、音效与微动效的统一状态机。
- **分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制）**：本轮围绕「分支情境、选择后果与角色扮演」检索 10 余组关键词，抓取并核验了 H5P 官方/作者指南、WMO/COMET 学术报告、Christy Tucker 分支情境工作坊、Mission US 教师速查表、Fireground Decisions、H5P 无障碍测试等一手来源。核心结论：分支情境的有效单位不是“大树”，而是 3–4 个决策点 × 2–3 个合理选项 × 3–5 个结局的短闭环（典型 5–15 分钟，10 分钟最常见；课堂投影版 3–5 分钟），用 branch-and-bottleneck 在 1–2 步内汇聚；每个决策点 8–15 秒完成“读题 → 选择 → 看到后果 → 重试或继续”。反馈应展示后果而不是判对错，错答按“自然反馈（前 2 次）→ 提示 → 第 3 次纠正式反馈”分层，并允许回退一步/检查点而不是从头重来。证据显示分支情境对完成率与投入度提升稳定（访问 33%→85%、完成 <10%→58%；77% 高度投入），但对知识增益并不稳定（+25pp 到不显著），必须配复盘与脚手架。帧演工坊已有 variables、condition、branch 动作、quiz 写变量、expression 表达式、progress 与粒子/动画，可直接扩展为“带状态的分支情境”：新增 scenarioChoice 节点、状态条 HUD、检查点/回退、路径复盘页与分支地图编辑器；在用新节点前，可先用现有 21 类节点（quizChoice/button/flipCard/tabs/progress/timer）拼出模板 MVP。
- **第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环）**：本轮聚焦「探索型玩法如何带来游戏感」：热点探索、解谜、教育密室逃脱、PhET 模拟实验与交互视频。证据高度一致——游戏感不来自堆特效，而来自「目标可数 + 隐式引导 + 即时可判读反馈 + 无惩罚重试 + 可见进度 + 可选压力」：PhET 以隐式脚手架（限制控件、线索化界面、即时反馈）做到「引导而不显引导」，Build a Molecule 在 3 个五年级班 64 人中获得 23%–78% 前后测提升；密室逃脱要求玩家知道「找什么、找几个」、部分正确要有增量反馈、解出谜题必须有明确确认，且默认应无失败态（June's Journey 无时间限制/无失败条件，每 30 秒可领免费提示）；提示收费与默认倒计时会把学习者推向速度优先与焦虑；课堂 5–15 分钟小活动可复用「自由探索 3–8 分钟 → 分享 → 挑战 → 复盘 10–15 分钟」结构，但单人操作大屏约 15 分钟后旁观者掉线，需 2–4 人分组与角色轮换。对帧演工坊（代码根目录 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode）：热点节点现仅 label/tip/color/labelPosition/pulse/tipWidth，点击只弹提示气泡（170ms easeOutCubic），无发现状态、计数、误点反馈、提示与复盘；但运行时已具备变量、条件分支、wait、show/hide、playAudio、confetti 等特效与倒计时，且热点已在多数模板中大量使用（poemMountainAutumn、fractionIntro 各 14 处，pythonBasics 13 处等）。把 HotspotNode 升级为带发现状态、计数、错误区反馈、三阶提示、元谜题与复盘的「探索点」，并修正 48×48 设计像素热点（1280/1366 投影下仅约 32–34px）与 hover 依赖，是性价比最高的改造方向。
- **互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现）**：本轮专题回答「21 类互动节点如何改造成 10 秒级『操作 → 即时反馈 → 容错重试 → 进度积累』闭环，以及如何用低代码方式落地」。先审代码基线（项目根：D:\实验项目\langchain-next-demo\.claude\worktrees\pixi-lowcode\apps\pixi-lowcode）：21 类节点里可判分节点（quizChoice、fillBlank、matching、sortable、slider、stepper、hotspot、timer）目前各自在视图内部用布尔量（answered/submitted/checked/wrongFlags 等）判题，反馈仅改色与文案；变量协议不统一（quizChoice 写 'correct'/'wrong'，fillBlank/matching/sortable 写 '0'/'1'，slider 写数字，stepper 写索引）；没有统一判定总线、没有尝试次数/提示/连击/得分/星级/结算；仓库也没有独立 drag 节点（拖拽只在 matching 的 mode='drag' 与 sortable 中）。结合 QTI 2.2、cmi5、Moodle Question behaviours、H5P 题型 schema、Kahoot/Duolingo/Wayground/Blooket、PhET、WCAG 2.2 与 PixiJS 8 官方文档，提出一套可落地设计：① 在 shared/types.ts 定义 GameplayConfig / ActivityOutcome / RunState / RunSummary，在 runtime/activityBus.ts 建 ActivityBus，节点视图退化为「作答器 + 局部展示」，保留旧变量写入以兼容 20 套模板；② 统一 8 态状态机 idle → active → judging → correct \| wrong → retry/hint → review → completed，判定后输入锁 300ms、默认 2–3 次尝试、答对锁定、次数用尽揭示解析；③ 反馈分层：首反馈 ≤100ms、正确弹跳 180–250ms、错误抖动 200–250ms、连击 3/5/10、单页/整轮结算 600–900ms，粒子按 8–12 / 12–30 / 40–60 分档，反馈层归播放器宿主所有（不挂在会被 quizView.rebuild() 清空的子节点上），并接入 isBusy/wakeTicker；④ 计分默认以正确率与首次尝试为主（base 100，首对 100/二对 75/三对 50，下限 25；首次答对 +25；3★≥95%、2★≥80%、1★≥60%，pass 80），速度分只在可选「抢答挑战」预设启用（Kahoot 公式，0.5 秒封顶；Kahoot 自己 2025 年已加 Accuracy Mode 去速度奖励），连击只做表现层，不扣命不扣分；⑤ 题量与分支：每页 1–3 个可判分活动、单题 8–15 秒、一轮 3–5 题 30–60 秒、错题回顾 2–3 题，分支用 correct / wrong-retry / review 三路 + completed，条件是运行时只读值 _score/_combo/_completed/_stars；⑥ 低代码：所有可判分节点共享一个可选 gameplay 块（4 个预设 practice / challenge / explore / simulate + 高级折叠），默认值写入 defaults.ts 并在 validation.ts 显式 normalize（现实现逐字段拷贝，不写入的新字段会在导入导出往返时丢失），编辑器只暴露 3–4 个常用开关；⑦ 导出：新能力全部内联进独立 HTML，无网络/无新依赖/无音频资源（WebAudio 合成，首次手势解锁）、偏好减少动效与静音可降级、旧项目无 gameplay 时按默认运行，运行时增量目标 ≤30 KB raw（≤8 KB gzip，基线 845 KB / 242 KB）；⑧ 无障碍为硬约束：所有拖拽提供单指针替代（WCAG 2.5.7，键盘替代不够）、目标 ≥24×24 CSS px（投影建议 ≥48 设计像素）、闪烁 ≤3 次/秒、prefers-reduced-motion 降级；当前 sortable 无单击/键盘替代、quiz/matching/sortable 无 ARIA 与键盘，需补 DOM 控制层。优先落地顺序（按模板实际调用量 hotspot 154、quizChoice 72、fillBlank 39、timer 38、matching 36、sortable 35、stepper 31、slider 30）：第 1 批 ActivityBus + 状态机 + quizChoice/fillBlank；第 2 批反馈层 + 音效 + HUD/结算 + matching/sortable；第 3 批 hotspot 探索收集 + slider 目标带 + stepper/timer 事件源 + 编辑器玩法预设 + 导出与无障碍适配 + 模板批次改造。
- **第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型）**：「像看 PPT」的测验节点，缺的不是题目，而是四段反馈闭环。证据一致指向：①作答后 100ms 内必须出现对错确认，精细反馈效果量 0.49 远高于只报对错 0.05，且解析要与对错信号分层出现；②每个干扰项应绑定一个错因与一句反驳（反驳式反馈二次答对率 0.68 vs 对照 0.54）；③提示做成 3 级阶梯并分级扣分，但绝不能显示「还剩 N 条提示」（课堂 RCT 证明这会反而增加直接看答案）；④重试默认 2 次、第二次 50% 得分（Grasple 已把「3 次、第二次 0%」改为「2 次、50%」），错题在课末重现并配合 1/3/7 天间隔复习；⑤课堂投影默认用准确率计分、关闭倒计时（Kahoot 速度公式会让慢的 100% 输给快的 90% 者，67.7% 学生自述计时器焦虑）。落到帧演工坊：现有 src/runtime/quizView.ts 的 quizChoice 只有 correct/wrongText + 解析 + 无限「再做一次」，没有尝试次数、提示阶梯、选项级错因、得分与错题本；且运行时写入变量为 'correct'/'wrong'，而 src/components/editor/inspector/fields/QuizFields.vue 的字段提示写的是「答对写入 1，答错写入 0」，需要一并修正。本轮优先把它升级为「尝试次数 + 提示阶梯 + 选项级错因 + 得分变量 + 错题本」的题目状态机，然后再谈计分、计时与音效。

## 三、机制拆解与代表案例

### 3.1 学习科学证据与效果边界（互动题型与反馈机制）

#### 关键发现

- **检索练习/测试效应是题型改造最可靠的支点，但取决于题型与反馈**：Adesope 等 (2017) 纳入 118 个实验、272 个效应量（N=15,427）：练习测试总体 g=0.61（95% CI 0.58–0.65；随机效应 0.70），对比重读 g=0.51、对比无活动 g=0.93；选择题 0.70、简答 0.48、混合题型最高 0.80；课堂 0.67、实验室 0.62；中学 0.83、小学 0.64、大学 0.60。Rowland (2014) 与重读对比总效应 g≈0.50；有反馈 0.73 vs 无反馈 0.39；线索回忆 0.61 vs 再认 0.29；延迟≥1 天 0.69 vs <1 天 0.41。→ 结论：混合题型（选择+填空+配对+排序）优于清一色选择题；练习测试必须配反馈，否则在短延迟下甚至不如重读。（来源：https://journals.sagepub.com/stoken/default+domain/2zDBx3PQvejuAHyIy2zh/full）
- **反馈信息量是最大调节变量：只打勾打叉几乎无效**：Wisniewski 等 (2020)：435 研究、994 效应量、N>61,000，总体 d=0.55（CI 0.48–0.62），剔除极端值 3.5% 后 d=0.48；按内容分层——强化/惩罚（仅对错）d=0.24（k=39）、更正型（给正确答案）d=0.46（k=238）、高信息/精细反馈 d=0.99（k=42），组间差异 Q_B=41.52，p<0.0001；17% 的效应为负，其中 86% 的负向动机效应来自无信息量的奖惩。Van der Kleij 等 (2015) 40 研究 70 效应：KR 0.05（不显著）、KCR 0.32、精细反馈 0.49；高阶结果 0.59（精细反馈 0.67）。→ 结论：反馈必须包含「正确答案 + 为什么 + 下一步」。（来源：https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full , https://research.utwente.nl/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/）
- **即时 vs 延时反馈：时机本身不是主杠杆（平均 g=0.03）**：Kandemir 等 (2026) 纳入 1988–2024 年 51 项研究、160 个效应量：即时 vs 延时总体 g=0.03，95% CI [−0.08, 0.13]，p=0.61；延时跨度 1 秒到 7 天，或间隔 1–60 题；显著调节变量仅有学段、学科领域、作答时间限制（且彼此混杂）；约一半效应是数小时或 ≥10 题的延时，≥1 天的课堂式延时研究很少。对照：Van der Kleij 2015 即时 0.46 vs 延时 0.22（不显著）；Kulik & Kulik (1988) 课堂即时优势约 0.28（据检索摘要）。→ 结论：优先做「题目级即时反馈」，但别把时机当提分主杠杆；真正起作用的是反馈内容、允许重试与错误修正。（来源：https://eric.ed.gov/?id=EJ1504374 , https://research.utwente.nl/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/）
- **ICAP：从 Active 到 Constructive 是分水岭，交互式题型必须让学生「产出」**：Chi & Wylie (2014) 提出 Interactive > Constructive > Active > Passive，关键断裂在 Active（点击、翻卡、拖动、回看）与 Constructive（用自己的话解释、预测、画概念图、生成例子）之间（Chi 等 2018）。生成效应 d=0.40（Bertsch 2007，445 效应/86 研究）；自我解释 g=0.55（Bisra 2018，64 报告 69 效应，约 5,917 人），其中概念化 0.87、解释 0.68、论证 0.42、元认知 0.19（不显著），前指向式 0.70、疑问句 0.56、祈使句 0.40。边界：Interactive > Constructive 并未被所有元分析复现（Vogel 2017、Engelmann 2016），不宜过度押注「多人协作式交互」。→ 结论：翻转卡片/标签页/热点点击只是 Active，10 秒闭环里必须嵌入预测、排序、配对、写理由等生成动作。（来源：https://eric.ed.gov/?id=EJ1186664 , https://pubmed.ncbi.nlm.nih.gov/17645161/）
- **主动学习与课堂应答：投影场景的收益明确，但机制是反馈+同伴讨论**：Freeman 等 (2014)：225 项研究，主动学习使考试成绩标准化提高 0.47 SD（158 项研究），不及格率 21.8% vs 33.8%（OR=1.95），概念量表效应 d=0.88。课堂应答系统（ARS/clicker）：Akbay 等 (2024) 68 研究 142 效应——认知 g=0.47（k=109）、非认知 g=0.66（k=33），K-12 高于高校，Kahoot! 优于硬件 clicker；Chien 等 (2016) g≈0.33（对比有提问的讲授）–0.39（对比无提问讲授），指出收益来自反馈干预与同伴讨论而非新奇感；Hunsu 等 (2016) 认知小效应、情感近中等效应。→ 结论：投影课堂应做「投票 → 60–90 秒同伴讨论 → 二次投票 → 揭示」，而不是点一下看答案。（来源：https://www.pnas.org/doi/10.1073/pnas.1319030111 , https://api.semanticscholar.org/graph/v1/paper/DOI:10.1080/10447318.2023.2228526?fields=title,abstract,year,venue,citationCount , https://www.sciencedirect.com/science/article/pii/S1747938X15000500）
- **错误学习/生产性失败有效，但有年龄与先验知识边界**：Sinha & Kapur (2021)：53 研究 166 对比，先解题后教学（PS-I）g=0.36 [0.20, 0.51]；高保真生产性失败 0.37–0.58；概念与迁移 0.36，程序性 −0.03 [−0.20, 0.15]；小学 2–5 年级与领域通用技能反向（≈−0.09）；偏倚校正后 0.87。前测/先猜（prequestion）效应：对被测材料 g=0.54（k=97），对未测材料仅 0.04（k=91）（St. Hilaire 等 2024）。85% 法则：二分类梯度学习中错误率约 15.87% 时学习最快，10–25% 为平坦区间；但假设连续难度调节、二元选择与梯度学习，不等于适用于保持/动机/迁移（Wilson 2019）。Rowland：初始测试正确率 ≤50% 时收益 g=0.03，51–75% 为 0.29，>75% 为 0.56。→ 结论：中学以上/低先验新概念可做「先猜后学」，小学与低先验用引导式先学后练；目标正确率 75–85%。（来源：https://journals.sagepub.com/doi/10.3102/00346543211019105 , https://par.nsf.gov/servlets/purl/10511812 , https://www.nature.com/articles/s41467-019-12552-4）
- **认知负荷与多媒体设计：少做「花哨」比多做「特效」更有效**：Cromley & Chen (2025) 对 Mayer 语料 92 篇、181 研究、591 效应量的元分析：总体 g=0.37；移除诱人细节 g=1.00（最大）、通道原则 0.82、个性化 0.70、多媒体 0.68、连贯性 0.63、自我解释 0.46、测试效应 0.41、脚手架 0.38、具身 0.35、信号化 0.24、前训 0.28（不显著）、语音 0.28（不显著）、分段 0.19（不显著）、冗余 0.14、邻近 0.13（不显著）、动画本身 0.26（不显著）、VR/沉浸 −0.19（不显著）。其他元分析：诱人细节 g≈−0.37 至 −0.41（Sundararajan & Adesope），信号化 0.38（Alpizar），分段 0.32–0.36（Rey）。→ 结论：动画与转场必须服务于因果/过程理解，反馈类小动效优先；每屏只保留 1 个关键信息与 1 个主运动。（来源：https://www.sciencedirect.com/science/article/pii/S1747938X25000673）
- **专家逆转与支架渐隐：同一脚手架对新手与高手作用相反**：Tetzlaff 等 (2025)：60 项实验、176 效应量、5,924 人。高辅助教学对低先验知识者 d=+0.505，对高先验知识者 d=−0.428（不对称，不确定时偏向多给支持）；STEM 与运动领域最稳定，小学与人文/语言证据较弱。VanLehn (2011)：相对无辅导，答案级辅导 g=0.31、步骤级辅导 g=0.76、人类导师 0.79；步骤级 vs 答案级 0.40，人类 vs 步骤级仅 0.21（交互粒度平台期）；人类导师有效的原因只剩「即时的反馈与提示」和「引导式提问」。→ 结论：提示/解析应按先验知识开关；匹配、排序、滑块等节点应做「步骤级判定」而不是只判最终状态。（来源：https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/j.learninstruc.2025.102142?fields=title,abstract,year,venue,citationCount , https://educationgroup.mit.edu/HHMIEducationGroup/wp-content/uploads/2011/02/VanLehnPresentationSlides.pdf）
- **游戏化与教育游戏的效应量中等偏小，奖励滥用会反噬**：Sailer & Homner (2020)：认知 g=0.49 [0.30, 0.69]（19 研究，N=1,686）、动机 0.36 [0.18, 0.54]（16 研究，N=2,246）、行为 0.25 [0.04, 0.46]（9 研究，N=951）；认知效应在高严谨子集仍成立，动机与行为效应较不稳；游戏虚构（game fiction）与社交互动显著调节行为结果，竞争+合作结合更有效。教育游戏：Wouters 等 (2013) 学习 d=0.29、保持 0.36、动机 0.26（不显著）；Clark 等 (2016) 媒介对比 g=0.33、增值对比 0.34，教师脚手架可达约 0.58。风险：Deci 等 (1999) 外部实物奖励削弱内在动机（d≈−0.40 / −0.28）；Hanus & Fox (2015) 一学期徽章+排行榜课程动机、满意度、期末成绩均低于对照；Mekler 等 (2017) 积分/等级/排行榜提升产出数量但不提升内在动机。→ 结论：用信息性反馈、进步可见性与自主选择，少用公开排名和外部奖励。（来源：https://eric.ed.gov/?id=EJ1245270 , https://journals.sagepub.com/doi/full/10.3102/0034654315582065 , https://dl.acm.org/doi/10.1016/j.compedu.2014.08.019 , https://link.springer.com/article/10.1007/s11423-023-10337-7）
- **间隔与排程：把 10 秒互动串成跨天学习，才能兑现长期保持**：Cepeda 等 (2006)：317 实验、839 项测评、184 篇文献，分散练习稳定提高保持；最优间隔随目标保持期增长（1 周后测约 1 天；6 个月约 21 天；Carpenter 经验法则为期望保持期的 10–20%）。McDaniel 等 (2011)：单元内 3 次分散的低风险选择题测验使单元成绩提高 13–25%，「考前复习」位置收益最大，并延续到累积考试与学年末考试（据检索摘要）。Duolingo 半衰期回归（HLR）基于 1,290 万条学生-词条记录，误差较 Leitner/Pimsleur 基线降低 45%+；官方博客报告练习留存 +9.5%、课程 +1.7%、总体活动 +12%。→ 结论：导出 HTML 后应记录错题与日期，按间隔排程在下次打开时复现。（来源：https://pubmed.ncbi.nlm.nih.gov/16719566/ , https://awspntest.apa.org/record/2011-03466-001 , https://blog.duolingo.com/how-we-learn-how-you-learn/ , https://2016.aclweb.org/files/p16-1-2016.pdf）

#### 代表案例

- **ASSISTments 数学作业：逐题即时反馈 + 提示 + 可重试**（https://par.nsf.gov/biblio/10191140/media/xml）：美国 K-12 数学作业/练习平台，在作业中逐题给即时正确性反馈与按需提示，教师端同步掌握度报告。
  - 机制：逐题即时正确性反馈
  - 机制：按需提示（hint）
  - 机制：错误可继续尝试直到做对
  - 机制：教师端报告与复习安排
  - 备注：缅因州 RCT（43 校 2,850 名七年级）g≈0.18–0.22，低成就学生 g≈0.29；北卡重复 RCT（63 校约 5,991 名学生）g≈0.10（p=.011），一年后仍显著；高中对照研究反馈对后测显著（F(1,241)=78.32）。关键边界：低先验学生受益大、高先验学生中性（专家逆转）。以上数字来自检索摘要，未逐篇抓取原文。
- **Kahoot! 与课堂应答系统（clicker / ARS）**（https://onlinelibrary.wiley.com/doi/full/10.1111%2Fjcal.13084）：游戏化选择题课堂应答平台：大屏投影、倒计时、积分排行、音效与即时的正确/错误反馈，常与硬件 clicker 对比。
  - 机制：限时答题
  - 机制：即时正确/错误反馈
  - 机制：计分与排名
  - 机制：同伴讨论后二次作答
  - 机制：大屏投影与音效
  - 备注：ARS 元分析 68 研究 142 效应：认知 g=0.47（k=109）、非认知 g=0.66（k=33）；K-12 高于高校；Kahoot! 优于 clicker。clicker 元分析显示 g≈0.33（对比有提问讲授）–0.39（对比无提问讲授），收益来自反馈干预与同伴讨论而非新奇感；Kahoot 元分析报告保留 d≈1.49 但异质性极高。风险：排行榜挫败、新奇效应。
- **Productive Failure / 先问题后教学（PS-I）**（https://journals.sagepub.com/doi/10.3102/00346543211019105）：Kapur 提出的教学设计：先让学生在没有正式讲解时尝试解决新问题（允许失败并产生多种解），再由教师基于学生方案进行整合讲解。
  - 机制：激活先验知识
  - 机制：制造知识缺口意识
  - 机制：激发探究兴趣
  - 机制：基于学生解法的整合讲解（Assembly）
  - 机制：多种解法对比
  - 备注：Sinha & Kapur (2021)：53 研究 166 对比，g=0.36 [0.20, 0.51]；高保真 PS-I 为 0.37–0.58；概念/迁移 0.36，程序性 −0.03 [−0.20, 0.15]；2–5 年级和领域通用技能反向（≈−0.09）；出版偏倚校正后 0.87。适合初中以上、低先验的新概念开场，不适合小学技能训练。
- **VanLehn 步骤级智能导师（step-based ITS）**（https://educationgroup.mit.edu/HHMIEducationGroup/wp-content/uploads/2011/02/VanLehnPresentationSlides.pdf）：以 Cognitive Tutor / 代数导师为代表的逐步判定辅导系统：把解题拆成步骤，对每一步即时反馈与给提示。
  - 机制：步骤分解（step-level）
  - 机制：步骤级即时反馈
  - 机制：按需提示 hints
  - 机制：引导式提问（guided prompting）
  - 备注：VanLehn (2011)：相对无辅导，answer-based 辅导 g=0.31、step-based g=0.76、人类导师 0.79；step vs answer 0.40；人类 vs step 仅 0.21，出现「交互粒度平台期」。人类导师有效的解释只剩「即时给反馈和提示」与「引导式提问」。→ 帧演工坊的配对/排序/滑块都应做步骤级判定。
- **Noetel 等交互式视频（嵌入提问与讨论）**（https://osf.io/kynez/download/?format=pdf）：105 项 RCT、7,776 名高校学生的教育视频系统综述，重点检验视频中嵌入互动（提问、讨论、共看）的作用。
  - 机制：嵌入提问与即时反馈
  - 机制：分段播放
  - 机制：讨论与共同观看
  - 机制：把视频从「替换」改为「叠加」到现有教学
  - 备注：替换既有教学 g=0.28；额外增加视频 g=0.80；互动性调节显著：视频比对照更少互动 g≈−0.07、相当 0.33、更多互动 0.62。→ 课件里的动画/视频必须配至少同等互动量，否则会拉低效果。
- **Duolingo 半衰期回归（HLR）复习排程**（https://blog.duolingo.com/how-we-learn-how-you-learn/）：Duolingo 的个性化间隔复习模型：为每个「学生–词条」预测回忆概率并估计记忆半衰期，据此安排下次复习。
  - 机制：记忆半衰期估计（h，p=2^(−Δ/h)）
  - 机制：按半衰期排程复习
  - 机制：答对/答错调整半衰期
  - 机制：即时正误反馈与连击
  - 备注：HLR 基于 1,290 万条学生-词条记录训练，比 Leitner/Pimsleur 基线误差降低 45%+；官方博客报告上线 HLR 后练习留存 +9.5%、课程 +1.7%、总体活动 +12%。→ 帧演工坊导出 HTML 后可用简化半衰期或 10–20% 规则做错题再测。
- **McDaniel 等中学科学课堂：低风险测验的频率与位置**（https://awspntest.apa.org/record/2011-03466-001）：美国中学科学课堂实验，操纵单元内 3 次低风险选择题测验（带反馈）的分布与位置（学前、学后、考前复习）。
  - 机制：低风险、可多次的测验
  - 机制：分散到单元各阶段
  - 机制：选择题 + 反馈
  - 机制：考前复习位置
  - 备注：3 次分散的低风险测验使单元考试提高 13–25%；「考前复习」位置收益最大，效果延续到累积学期考与学年末考；重测同一题只带来少量额外收益（据检索摘要）。→ 模板应在每章末放 3–5 题而不是堆在同一页。
- **自我解释提示（Self-explanation prompting）**（https://eric.ed.gov/?id=EJ1186664）：在文本、例题或模拟中插入「解释一下为什么」的提示，是 ICAP 的 Constructive 层典型实现。
  - 机制：前指向式提示（prefirected）
  - 机制：疑问句式提示（interrogative）
  - 机制：概念化 / 解释 / 论证
  - 机制：填空式解释
  - 备注：Bisra 等 (2018)：69 效应/64 报告/~5,917 人，g=0.55 [0.45, 0.65]；概念化 0.87、解释 0.68、论证 0.42、元认知 0.19（n.s.）；前指向 0.70、疑问句 0.56、祈使 0.40。→ 帧演工坊可把「填空」升级为「写理由/选理由」，并优选用疑问句与前指向句式。

### 3.2 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环）

#### 关键发现

- **交互格式要匹配认知过程：排序用拖拽，归类/配对默认点选**：Arslan、Lehman、Keehner 与 Lindner（2026，Contemporary Educational Psychology 85: 102461，开放获取）以 443 名八年级学生做组内随机对照，比较拖拽、下拉、点格子三种作答格式：拖拽在「排序」任务中显著减少与构念无关的认知过程，但在「归类」任务中没有优势；作者结论是格式选择应跟随任务要训练的心理过程。Holz & Meurers（2021，检索摘要）在 25 名 8–11 岁儿童的拼写游戏中发现，触摸在负荷、体验与偏好上最好（68% 最喜欢），拖拽仅略优于 point-and-touch。反向证据也存在：ERIC 认知访谈（EJ1440467，检索摘要）里 click-to-place 比拖拽更常需要帮助（60.5% vs 11.5%）。结论：不要默认「拖拽=更游戏化」，排序保留拖拽，连线配对与归类默认点选。（来源：https://www.leibniz-ipn.de/de/forschen/publikationen/leveraging-process-data-to-investigate-the-interplay-between-response-formats-and-cognitive-processes-in-digital-assessment-and-learning-environments?show_navhelper=1 , https://www.sciencedirect.com/science/article/abs/pii/S0361476X26000196 , https://www.tandfonline.com/doi/abs/10.1080/10447318.2020.1848160 , https://files.eric.ed.gov/fulltext/EJ1440467.pdf）
- **WCAG 2.2 把「非拖拽替代」和「目标尺寸」变成硬约束**：SC 2.5.7 Dragging Movements（AA）要求拖拽功能必须可用单指针、非拖拽方式完成，并直接给出「matching quiz：先点左列，再点右列，自动连线」的合格范例；仅做键盘等价不满足（触屏没有键盘）。SC 2.5.8 Target Size（Minimum，AA）要求目标 ≥24×24 CSS px；20×20 需 ≥4 px 间距才通过；AAA 级 2.5.5 为 44×44。NN/g：触摸拖拽需 ≥1 cm×1 cm 空白；区分 tap、滚动与抓取需几毫秒延迟；重排动画约 100 ms；用磁性吸附扩大有效落点；「被拖项中心碰到邻项边缘」换位最自然；抓取与进入落点各给一次轻震动。（来源：https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html , https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html , https://www.nngroup.com/articles/drag-drop/）
- **即时反馈的时间预算：100 ms 起、0.4–0.6 s 收、1 s 内不打断**：Nielsen 的三条线：0.1 s 内用户感到「直接操纵」，1 s 是思维流上限，10 s 是注意力上限。游戏手感规范：一次满足的反馈通常是 5–8 个微反馈在约 100 ms 内齐发；hit-stop 0.05–0.12 s；屏幕震动用 trauma 0.15/0.4/0.8 三档、位移上限 12×8 px、每秒衰减 1.2；弹性回归 0.18 s（ease-out + 5–10% overshoot）；粒子 6/30 两档；并提供减少震动、减少闪烁开关。对帧演工坊的含义：判题首帧（变色/短音/微震/飘字）应在 pointerup 后 ≤100 ms 出现，普通正确总反馈 300–600 ms、不阻塞下一次点击。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md）
- **容错与脚手架：即时给答案、分级给提示、不要一错锁死**：（以下数字来自检索摘要）错误纠正研究显示即时、含正确答案的反馈更有效：Aljabri（2024）177 名 EFL 学生，即时反馈 1 周后 24.62 vs 延迟 20.10、1 月后 24.18 vs 19.85（p<.001）；RSC 化学综述则发现延迟精制反馈 + 重做更利于长期保持，即时反馈更利于初始习得。精制反馈 g≈0.49，高于仅对错的 KR g≈0.05 与 KCR g≈0.33；但 Frontiers（2025）在填空式半开放题上发现，只给正确答案的即时反馈反而优于精制反馈。智能导师中 81% 的求助一路点到底层提示，68% 的中间提示停留 ≤1 s（均 2.3 s/条），3 次错误后仅 34% 会求助；对提示做「尝试门控」可把握底率从 0.57–0.66 降到 ≤0.10。IF-AT 的「直到答对」+ 递减部分分让 >60% 首次错误被后续纠正。（来源：https://www.nature.com/articles/s41599-024-03983-6 , https://pubs.rsc.org/rp/article/25/4/1018/868623/Optimizing-testing-feedback-in-introductory , https://bpspubs.onlinelibrary.wiley.com/doi/10.1002/bcp.70302?af=R , https://public-pages-files-2025.frontiersin.org/journals/education/articles/10.3389/feduc.2025.1654809/pdf , https://learnlab.org/uploads/mypslc/publications/alevenhelpseeking2004-final.pdf , https://www.mdpi.com/2076-3417/16/23/11954/pdf , https://www.utwente.nl/en/learning-teaching/expertise/teaching-and-supervising/2_general_teaching/manual-if-at-1.pdf）
- **10 秒一段的上限：1–3 步、8–10 s、首屏 6–10 个可操作项**：Mayer 分段原则（Mayer & Chandler 2001，检索摘要）：把约 2.5 分钟动画拆成 16 段、每段 8–10 s 并配 Continue 按钮，迁移测试 d≈0.98，每段只承载 1–3 个步骤/关系。VTS 拖拽题设计建议（检索摘要）：首次呈现 6–10 个可见项以内、分屏、标签等长。PhET/PhysPort：先给约 5 分钟自由探索、不给操作说明书、任务用短开放题（「找出所有…」「最大能到多少」），一份学案 ≤4 页、约 3 个学习目标。对帧演工坊：1 关 = 1 个操作 + 1–3 个判断点；1 页 3–5 关；配对 4–6 对、排序 5–7 项、填空 3–5 空、选择 3–4 项。（来源：https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982 , https://seriousfactory.com/blog/en/drag-drop-blocks-in-vts-editor-boost-active-learning/ , https://www.physport.org/fti/recommendations/Entry.cfm?ID=93339 , https://phet.colorado.edu/en/about）
- **课堂大屏无终端：全班同步作答 + 教师 30 秒内读懂**：Kahoot! Unplugged 官方模式：全班用喊答、手势、色卡、白板或走到不同角落作答，教师在自己的设备上点「全班共识答案」；倒计时被取消以换取讨论时间；只记一个班级总分；Team Tiles 用大屏翻牌、轮流答、教师判对错、最后领奖台。Hinge question（Wiliam）用 4 个选项（1 正确 + 3 个源于常见误区的干扰项），全班同时举牌或用手势（A=1 指、B=2 指），教师 30 s 内读完，每 20–30 分钟 1 次，答题 1–2 分钟，可加「我不确定」选项。Rowe 等待时间：教师平均只等约 1 s，训练到 3–5 s 后学生回答长度增加 300–700%；高阶层问题可到约 10 s（检索摘要）。OTR：新授 4–6 次/分钟（目标 80% 正确）、复习 8–12 次/分钟（90%）、等待 5 s；回应卡使参与从 15%→88%、正确 8%→80%（检索摘要）。（来源：https://kahoot.com/schools/unplugged-experiences/ , https://www.teachwire.net/teaching-resources/hinge-questions-teaching/ , https://www.sixthformcolleges.org/1412/blog-6/post/174/hinge-questions-what-are-they-and-what-impact-do-they-have?lowvis&highvis , https://onlinelibrary.wiley.com/doi/abs/10.1002/tea.3660110202 , https://pbismissouri.org/wp-content/uploads/2024/09/6.-MO-SW-PBS-TT-OTRs-2023.pdf , https://uknowledge.uky.edu/cgi/viewcontent.cgi?article=1106&context=edsrc_etds , https://arc.educationapps.vic.gov.au/learning/sites/evidence-to-action/12148/Beyond-raised-hands-hearing-from-every-student）
- **进度与动机：给「有把握的进展」，不要「失误即惩罚」**：（检索摘要）目标梯度实验：12 格集点卡先预送 2 格（已得进展）比 10 格卡的中位完成时间更快（10 天 vs 15 天，Kivetz et al. 2006）；Irrational Labs 汇总 32 项调查实验指出，进度条在「前期涨得快、后期放缓」时促进，在落后于用户预期时会反噬。Duolingo 2025-07 把 Hearts 换成 Energy：官方博客称初学者在 Hearts 下「2 倍更可能」在课中耗尽而受挫；Energy 按课消耗、连对若干题回充、课后错题重做不耗能、约一天回满（官方未公布数值；CNET 报道为 25 点、每题 1 点、每错 1 点、连对 5/10 触发动画，属二手来源）。结论：错误只降本次得分档、不清进度；3–5 段进度条可预点亮首段；连对触发小连击；错题免费重做。（来源：https://blog.duolingo.com/duolingo-energy/ , https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration , https://irrationallabs.com/blog/knowledge-cuts-both-ways-when-progress-bars-backfire/ , https://www.cnet.com/tech/services-and-software/duolingo-is-bringing-new-energy-to-language-learning/）
- **题型—知识点—节奏匹配：没有万能题型**：配对（连线/卡片）适合同层级概念映射：术语↔定义、人物↔贡献、意象↔情感；列表过长会变成负担，每屏 4–6 对。排序适合过程链与因果顺序：水循环、逃生步骤、丝绸之路、代码执行；5–7 项。填空适合精确回忆：公式、关键字、英文词形；要求单一短答案、不照抄原文整句、各空相互独立；按 Bloom 更偏 Remember（NAP–SL 把 gap match、graphic gap match 归为约束性作答）。滑块适合连续因果与预测-验证：凸透镜物距→像距、光强/CO₂→光合速率、pH→中和。步骤条适合流程讲解，也可改为「猜下一步」；热点适合图上定位（结构、地图、找隐患）。（来源：https://www.leibniz-ipn.de/de/forschen/publikationen/leveraging-process-data-to-investigate-the-interplay-between-response-formats-and-cognitive-processes-in-digital-assessment-and-learning-environments?show_navhelper=1 , https://nap.edu.au/docs/default-source/nap-sample/napsl-26_assessment-framework_20250407.pdf?sfvrsn=fd02435e_2 , https://www.physport.org/fti/recommendations/Entry.cfm?ID=93339 , https://phet.colorado.edu/en/about , https://seriousfactory.com/blog/en/drag-drop-blocks-in-vts-editor-boost-active-learning/）

#### 代表案例

- **Kahoot! Unplugged（Classic: Unplugged 与 Team Tiles: Unplugged）**（https://kahoot.com/schools/unplugged-experiences/）：Kahoot 官方面向「没有学生设备」课堂的大屏模式：一块共享大屏 + 教师一台设备，全班用喊答、手势、色卡、白板或走到不同角落作答，教师在自己的设备上替全班点选共识答案；无需 PIN、无需学生登录。
  - 机制：全班同步作答（喊答 / 手势 / 色卡 / 白板 / 走到不同角落）
  - 机制：教师代点共识答案，结果一次揭晓
  - 机制：取消倒计时，改为教师掌控的讨论时间
  - 机制：只记一个班级总分并做集体庆祝
  - 机制：Team Tiles：大屏编号翻牌 → 轮流答题 → 教师判对错 → 积分上升 → 领奖台
  - 备注：直接对应帧演工坊「课堂投影、无个人终端」的主场景。最值得借鉴的是「教师裁决 + 班级总分 + 无自动失败倒计时」，而不是把互动做成个人答题器；帧演工坊可做成播放器内的「课堂主持模式」。
- **Duolingo Energy（2025 年 Hearts → Energy 改版）**（https://blog.duolingo.com/duolingo-energy/）：Duolingo 把「答错扣心、耗尽就锁课」的 Hearts 换成按课消耗、连对回充、错题重做不耗能的 Energy（学习电池）。
  - 机制：错误不再直接扣资源，移除失误惩罚
  - 机制：连续答对若干题回充能量（连对奖励）
  - 机制：课后错题重做免费，不耗能量
  - 机制：约一天回满，次日复位
  - 机制：（检索摘要）CNET 报道为 25 点，每题 1 点、每错 1 点，连对 5/10 触发动画
  - 备注：官方博客给出唯一明确数字：初学者在 Hearts 下「2 倍更可能」在课中耗尽而受挫。可迁移的不是「电池」外观，而是「容错 + 复练免费 + 连对奖励 + 不锁后续」；帧演工坊无账号体系，可做成单页本地状态：尝试只降得分档，不阻止进入下一关。
- **PhET 交互模拟（滑块探究与内置小游戏）**（https://phet.colorado.edu/en/about）：科罗拉多大学的科研型交互模拟库：用滑块、拖拽、单选与测量工具，让学习者通过探索建立变量—结果关系。
  - 机制：滑块/拖拽后立刻看到效果（即时因果反馈）
  - 机制：隐式引导：限制可操作控件数量，减少无关选项
  - 机制：多表征联动：动画 + 图表 + 数字
  - 机制：先约 5 分钟自由探索，再给短而开放的任务
  - 机制：内嵌小游戏（如分数配对），把挑战嵌进探究
  - 备注：帧演工坊的 slider 节点目前只显示数值，可借鉴「控件少而准 + 多表征联动 + 目标挑战」；PhysPort 还建议不要给操作说明书、用「找出所有…」「最大能到多少…」这类短开放题，并在活动开始时留出约 5 分钟自由探索。
- **Hinge question（Dylan Wiliam）形成性检查点**（https://www.teachwire.net/teaching-resources/hinge-questions-teaching/）：在教学关键分叉点插入 1 道 4 选项题，全班同时举牌/手势/白板作答，教师 30 秒内判断「继续前进」还是「回头重教」。
  - 机制：4 选项 = 1 正确 + 3 个源自常见误区的干扰项
  - 机制：全班同时作答而非点名，避免抽样误判
  - 机制：教师 ≤30 s 读完答案
  - 机制：每 20–30 分钟 1 次，答题 1–2 分钟，另加思考时间
  - 机制：可加「我不确定」选项，降低猜测
  - 机制：按结果分支：通过→前进；不通过→重教
  - 备注：可做成帧演工坊的「关卡闸门」：一页 = 1 个 hinge question + 两条分支（过/不过）；无终端课堂由教师点选共识或按 A/B/C/D 键，天然兼容离线 HTML。
- **IF-AT（Immediate Feedback Assessment Technique）刮刮卡**（https://www.utwente.nl/en/learning-teaching/expertise/teaching-and-supervising/2_general_teaching/manual-if-at-1.pdf）：边答边知对错的「答案直到正确」选择题卡：第 1 次即对拿满分，后续尝试按递减比例给部分分。
  - 机制：即时揭晓对错，每题独立
  - 机制：递减部分分（如第 1/2/3/4 次分别 1 / 0.5 / 0.1 / 0）
  - 机制：（检索摘要）>60% 首次错误在后续重试中被纠正
  - 机制：（检索摘要）Slepkov 等 [1, 0.5, 0.1, 0.0] 相较二值对错提高约 6–7% 成绩
  - 备注：可直接迁移为帧演工坊的 3 次尝试计分（100/70/40/0）。但研究也提示：若每次只给对错、不给任何信息，「直到答对」可能助长猜题，所以每次失败必须附带一条「为什么」的线索。来源文档抓取被重定向，数据来自检索摘要。
- **Mayer 分段式交互课（闪电形成，16 段 × 8–10 s）**（https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982）：把连续解说动画拆成 16 段、每段 8–10 s，学习者点 Continue 才进入下一段。
  - 机制：每段 1–3 个步骤/关系
  - 机制：用户控制节奏（Continue / Next / Back）
  - 机制：每段约 8–10 s，讲完一段再进入下一段
  - 机制：（检索摘要）迁移测试 d≈0.98；后续 GIS 课件复现 d≈0.34
  - 备注：为「10 秒一段」提供实验依据：不是把整页切碎，而是每个 10 秒段承载 1–3 个因果步骤，并让学习者主动点继续。适合改造帧演工坊的 step auto-play 与 stepper。来源为检索摘要，原页未能抓取。

### 3.3 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制）

#### 关键发现

- **规模有明确经验区间：3–4 个决策点、2–3 个选项、5–15 分钟**：QMUL 建议从 3 个决策点 × 2 个选项起步；Devlin Peck 给 3–6 个决策点、5–15 分钟；CommLab 给每个情境 2–4 个关键决策；colabyard 给 3–4 个决策点 × 2–3 个选项、10–15 分钟（含复盘）；Tucker 统计多数分支情境约 10 分钟、区间 5–15 分钟，并指出 45 分钟分支情境约需 300–400 小时，45 张理想路径幻灯片会膨胀到 150–300+ 张。对帧演工坊的课堂投影场景，单个分支情境宜压到 3–5 分钟（3–4 个决策点，每点 8–15 秒）。（来源：https://www.qmul.ac.uk/technology-enhanced-learning-team/telt-magazine/items/h5p-branching-scenario---choose-your-own-adventure.html , https://www.devlinpeck.com/content/scenario-based-learning , https://www.commlabindia.com/blog/scenario-based-learning-branching-articulate-storyline , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://christytuckerlearning.com/how-long-should-a-branching-scenario-be/）
- **分支拓扑优先 branch-and-bottleneck，纯树结构指数爆炸**：Tucker 引用 Ashwell 的分类：Time Cave 3 个决策即 1+3+9+27=40 屏，再加第 4 层要再加 81 屏，因此单路径最多约 3 个决策；她的 branch-and-bottleneck 示例 39 屏、多数路径 6 个决策加 2 个汇聚点、理想路径 4 个决策深，成品 20 张 Storyline 幻灯片（约为 Time Cave 的 1/6），工作坊目标 12–15 个 passage。COMET 用 3 决策 × 3 选项 = 27 条路径，为每条路径写了 1 份反馈；4×4 会让反馈需求再指数增长。长期后果交给信任、预算、风险等状态变量，而不是复制节点。（来源：https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf , https://heterogenoustasks.wordpress.com/2015/01/26/standard-patterns-in-choice-based-games/ , https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://www.devlinpeck.com/content/scenario-based-learning）
- **有效容错是“自然后果 → 提示 → 纠正式反馈”三层，而不是立刻判错**：COMET 对前两次错误路径只给自然反馈——呈现角色反应与后果、不给答案；第三次仍错才给纠正式反馈并说明为何欠佳，理论依据是 Make It Stick 的“先尝试再纠错”。SaskOER 把错答处理分为 nudge-to-correct（带重试的支持性介入）、自然非终结后果、终结重启，并建议同一情境前段用轻提示、中段用自然后果、只在不可逆决策用终结结局。Tucker 只在连续多次错且从未答对时强制重启，长情境改用“回退一步”或检查点（示例：答对 3 次后设检查点），并在终局同时给“回退一步 / 重新开始”两个按钮。（来源：https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://www.saskoer.ca/branchingscenarios/chapter/considerations-for-feedback/ , https://christytuckerlearning.com/dont-restart-scenario-based-learning-go-back/ , https://docs.klhubs.com/docs/tutorials/composite/branching-scenario/）
- **反馈要展示后果：先角色反应，再“发生了什么 → 为什么重要 → 下次怎么做”**：Tucker 的 4C 是 Character、Context、Challenge、Consequences，强调“把后果展示出来，而不是只告诉学员”；CommLab 把后果分为立即、下游、社交（信任/可信度）三类，反馈按“你做了什么 / 为什么重要 / 下次怎么做”组织。COMET 认为后果要有分量、制造风险感，但不能是灾难性后果，否则焦虑会抑制学习；后期加入角色表情与音频后，用户会反复回来走不同路径看反应。colabyard 亦主张“不要红叉”，先展示接下来发生什么。（来源：https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf , https://www.commlabindia.com/blog/scenario-based-learning-branching-articulate-storyline , https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios）
- **变量是“分支路径”与“带状态模拟”的分水岭**：H5P Branching Scenario 每个选项有 4 种去向（展示新内容、展示新分支问题、跳回已有节点、带反馈与分数结束），计分只有静态（按结局）/动态（沿路径累加）/不计分，没有跨树变量，所以更像 choose-your-path；Cathy Moore 指出 Storyline 的 True/False、Number、Text 变量与条件触发器可让“早先的决定在三屏后悄悄改变结果”。SaskOER 与 colabyard 建议用信任、预算、风险等累计量，让结局由多条小决定的总和决定。帧演工坊已有 project.variables、expression、branch 动作与 quiz 写变量，可直接做带状态的分支情境。（来源：https://h5p.org/branching-scenario , https://telhelp.eu.helpdocsite.com/h5p-interactive-content/branching-scenario , https://blog.cathy-moore.com/elearning-authoring-tools/ , https://www.articulatesupport.com/article/Storyline-360-Working-with-Variables , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios）
- **证据：投入与完成率提升稳定，知识增益不稳定且依赖脚手架与复盘**：拉夫堡大学把课前视频改成 H5P 分支情境：访问率 33%→85%，完整完成 <10%→58%，完成意愿评分 3.67→4.57（5 分制），4.63 希望其他模块也用；Mission US 的 IES 随机班试点 146 人，实验班知识测验 +15 个百分点、对照 +1（p<.05），77% 学生自评高度投入；COMET 两个课程分别 +25pp（n=109）和 +13pp（n=202）。反面证据：分支互动视频 62% 认为比线性更投入、56% 认为更有用，但学习增益不显著（P=.440）；H5P 生理学案例 76%→88.33%（P=.088）；Pimblett 等的纵向研究发现重复、挑战不足或认知过载都会让参与度下降（以上三条来自检索摘要）。结论：分支情境是参与度与决策练习工具，不是自动提分器。（来源：https://www.lboro.ac.uk/services/od-hub/topics/improv-fliplearn-labtech/ , https://www.timeshighereducation.com/campus/branch-out-boost-student-engagement-flipped-learning , https://ies.ed.gov/funding/research/programs/small-business-innovation-research-sbir/sbir-success-stories/success-stories-out-of-the-ed-ies-sbir-program-electric-funstuff-mission-us-an-interactive-solution-for-middle-school-history-learning , https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://febs.onlinelibrary.wiley.com/doi/full/10.1002/2211-5463.13767 , https://journals.physiology.org/doi/pdf/10.1152/advan.00007.2025 , https://www.sciencedirect.com/org/science/article/abs/pii/S1093453725000285）
- **角色扮演的写法：第一人称、真实误区、每个选项都有人会选、结尾必须复盘**：colabyard 建议开场直接给角色与时间压力（“你是值班经理，现在是周五 4:50”），目标是练判断而非讲主题；所有选项都应是“合理的人会选的”，可用“一路选最差选项”自测；结尾先想好 1 个成功和 2 个现实失败结局再写分支。Mission US 教师指南建议问“谁试过 X 而不是 Y”，用同一情境的多视角促进讨论；Fireground Decisions 把复盘称为“真正发生培训的地方”，展示学员完整决策路径、示范路径与依据。（来源：https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://www.ht-sd.org/uploaded/District/Schools/HMS/Grade_8/D'Ambrosio/MISSIONUStips-cheatsheet.pdf , https://tailboard.org/training/ , https://www.devlinpeck.com/content/scenario-based-learning）
- **重玩与回退是设计过的机制，不是失败提示；变量快照是前提**：COMET 观察到用户多次重开模拟以查看不同沟通方式引发的角色反应；反毒分支教材《命運之路+》在结束页放“让我重新选择”重玩并接小组讨论与角色扮演；Tucker 的终局提供“回退一步”与“重新开始”双按钮，并指出长情境里答对 4 步后第 5 步出错不应回第 1 页，检查点适合放在 branch-and-bottleneck 的汇聚点。实现上必须同时保存/恢复变量快照与尝试次数，否则重玩会把上一局信任度或得分带进来。（来源：https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://parenting.cwgv.com.tw/event/ODBS/assets/pdf/parentAndteacher.pdf , https://christytuckerlearning.com/dont-restart-scenario-based-learning-go-back/ , https://www.articulatesupport.com/article/Storyline-360-Working-with-Variables）
- **可访问性与课堂组织决定它能否在真实课堂用起来**：TU Dortmund 2024 对 H5P Branching Scenario 的测试：屏幕阅读器、键盘、放大与对比度“良好”，语音控制“尚可”；问题包括自动播放视频盖住读屏播报、激活按钮对比度常不足、高倍放大时开始按钮消失，建议不自动播放。另一份无障碍指南（检索摘要）指出选项只被识别为文本而非按钮、焦点停在底部导航、200–400% 放大需替代版本。课堂组织上，Mission US 被研究者提醒多数互动仍偏表层，需要教师引导、小组共识决策与延伸探究；colabyard 建议一组共用一局后回放决策地图，对比“你为什么左转、他们为什么右转”；Fireground 的讲师模式用 ?mode=instructor 由教师控分支并隐藏计分。（来源：https://barrierefreiheit-nrw.tu-dortmund.de/testen-erproben/barrierefreiheits-usability-tests/testergebnisse/h5p/branching-scenario/ , https://commons.libretexts.org/insight/accessibility-guide-for-h5p-branching-scenario , https://assertjournal.com/index.php/assert/article/view/85 , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://tailboard.org/training/）

#### 代表案例

- **H5P Branching Scenario（官方工具 + QMUL 设计指引 + 拉夫堡大学案例）**（https://h5p.org/branching-scenario）：H5P 免费的分支情境内容类型：作者在树状画布上组合「分支问题」与内容节点，学员选择决定后续内容；节点内可嵌入 Course Presentation、Text、Image、Image Hotspots、Interactive Video、Video。
  - 机制：每个选项有 4 种去向：展示新内容 / 展示新分支问题 / 跳回已有节点（Advanced Branching options 的 Navigate Back，可全局或按选项开关）/ 结束情境并给自定义反馈与可选分数
  - 机制：计分三种：静态（按结局给分）、动态（内容与选项各自设分并沿途累加）、不计分；选项可挂反馈标题与正文，选后立即弹出
  - 机制：全局设置：指定起始节点、默认结束屏幕、返回上一步、强制看完整内容、随机化分支问题
  - 机制：没有跨树变量，状态只能靠节点和分数近似；官方称支持任意多分支与结局
  - 备注：QMUL 建议起步规模 3 个决策点 × 2 个选项，要求分支长度大致平衡、杜绝死路；拉夫堡大学把课前视频改为 H5P 分支情境后，访问率 33%→85%、完整完成率 <10%→58%，「完整完成意愿」评分 3.67→4.57（5 分制），4.63 希望其他模块也用（7 个模块）；代价是没有变量、互动偏浅，且无障碍需专门设计。
- **WMO/COMET「Communicating Risk」分支沟通模拟**（https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf）：WMO/COMET 气象沟通培训中的分支沟通模拟：学员扮演预报员，与应急管理者等角色对话，错误选择会引发对方困惑、追问等自然反应；用于训练风险沟通。
  - 机制：3 个主决策点 × 3 个沟通选项 = 27 条路径，团队为每条路径准备了 1 份反馈脚本
  - 机制：前两次走错只给自然反馈——角色表情、文本与音频反应，指出问题但不给答案；第三次仍错才给纠正式反馈，说明后果与欠佳原因
  - 机制：用 Articulate Storyline 快速做可测试原型，以故事板模板跟踪每条路径；后期加入角色表情图与音频，用户会反复重玩看不同反应
  - 机制：后果要有分量以形成风险感，但避免灾难化造成焦虑、抑制学习；允许学员沿误区走并体验后果（Make It Stick 的“先尝试再纠错”）
  - 备注：学习效果：一个课程前测到后测平均 +25 个百分点、后测均分 85（n=109）；另一个 +13 个百分点、后测均分 89（n=202）。用户测试覆盖南非、巴巴多斯、萨尔瓦多、印度尼西亚、老挝。该案例是“三试反馈分层 + 状态脚本”的直接母本。
- **Christy Tucker 的 Twine 分支结构工作坊（Fast-Tracking Your Branching Scenarios）**（https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf）：面向教学设计师的分支情境工作坊（Learning Solutions 2022 与 2023），基于 Twine 与 Ashwell 的 8 种选择结构，给出可执行的规模、拓扑、重试与成本策略。
  - 机制：Time Cave：分支不汇聚；3 决策 = 1+3+9+27 = 40 屏，第 4 层再加 81 屏，因此单路径最多约 3 个决策
  - 机制：Limited Branching / Gauntlet：永远回到正确路径，适合新手与流程教学，但长期后果不保留
  - 机制：Branch and Bottleneck：分支后汇聚；示例 39 屏、多数路径 6 决策 + 2 个瓶颈、理想路径 4 决策深，成品 20 张 Storyline 幻灯片（约为 Time Cave 的 1/6）
  - 机制：每个决策通常 3 个选项；先写理想路径再写失败路径；工作坊目标 12–15 个 passage
  - 机制：短情境（3–4 决策）可在结局后重启；长情境用回退一步/检查点；只在连续多次错且从未答对时强制重启
  - 备注：时长与成本：多数 10 分钟、区间 5–15 分钟；45 分钟分支约需 300–400 小时，45 张理想路径幻灯片会膨胀到 150–300+ 张、配音约 24,300 词（约 5,000 美元）；另有 50 段大纲→75 张幻灯片、10 分钟、约 60 小时的真实基准。建议把 12–15 个 passage 作为教学情境的默认规模。
- **Mission US: For Crown or Colony?（历史角色扮演）**（https://ies.ed.gov/funding/research/programs/small-business-innovation-research-sbir/sbir-success-stories/success-stories-out-of-the-ed-ies-sbir-program-electric-funstuff-mission-us-an-interactive-solution-for-middle-school-history-learning）：WNET/PBS 的中学生历史角色扮演游戏：学生扮演 1770 年波士顿印刷学徒 Nathaniel Wheeler，在保皇派与爱国者之间做选择，经历波士顿惨案。
  - 机制：Prologue + Part 1–5 + Epilogue；Part 5 需先与 Royce、Constance、Solomon 三人中至少两人交谈以解锁各自冒险线；每条线再 2 个选择 → 4 个结局，共 12 个最终结局（教师速查表 PDF 核实）
  - 机制：几乎每个任务至少两套解法（亲爱国者 / 亲保皇派，或中间路线），选择改变角色态度与后续对话
  - 机制：每个选择都落到史实事件；教师指南建议问「谁选了 X 而不是 Y」，把差异变成讨论
  - 机制：课时参考（检索摘要中的教师指南）：Prologue 12–15 分钟、Part 1–4 各 15–20 分钟、Part 5 5–10 分钟、整局约 90 分钟；高投入模式 8–10 课时
  - 备注：IES/SBIR 随机试点：146 名学生（69 实验/77 对照）、3 名教师、6 个班级，实验班知识测验 +15 个百分点、对照 +1（p<.05），77% 学生自评高度投入。ASSERT 研究提醒多数互动仍偏表层、后果偏弱，建议引导式游玩、小组共识与延伸探究（论文抓取被拦截，结论来自检索摘要）。
- **Fireground Decisions（消防/急救分支演练）**（https://tailboard.org/training/）：面向消防、急救与警务的免费分支情境训练集：先收到与真实出警相同的信息，再在每个决策点选一名真实指挥官会权衡的选项，最后进入复盘。
  - 机制：9 个情境（8 个上线、1 个草稿），预计 12–18 分钟/个
  - 机制：三段流程：接收调度 → 逐决策点选择 → 复盘（展示你的完整决策路径、示范路径、原因与标准依据）
  - 机制：事故时钟持续推进：犹豫与错误决定都消耗时间并改变情境状态
  - 机制：讲师模式：URL 加 ?mode=instructor 由教师控制分支、隐藏计分，另开演示屏给全班看条件；无需账号、数据不留设备
  - 机制：内容依据 UL FSRI 研究、NIOSH 殉职调查与 NFPA 指南
  - 备注：把「复盘」称为真正发生培训的地方（the debrief is where the training happens），并内置讲师主导的课堂模式，适合直接映射到帧演工坊的投影课堂与教师端。页面未公开每个情境的决策点数量与选项数。
- **Evakuierung mit Mierwald（Otto Krahn 集团消防疏散分支学习）**（https://mediainprevention.org/de/beitrag/_1977.html?pid=1977）：德国 Otto Krahn 集团的消防疏散在线学习路径：用既有角色 Mierwald 串起一段从办公室到集合点的分支故事，面向全体员工（尤其办公室与行政）。
  - 机制：两个单元：教学影片（逃生与救援计划、火警、防火门、紧急出口）+ 知识检测，随后是分支故事
  - 机制：学员在分支点替 Mierwald 做行为选择，并直接看到后果
  - 机制：做错用幽默的「再来一次」（nochmal）处理，刻意不使用惊吓画面
  - 机制：以“亲身体验典型错误决策”为目标，覆盖从触发警报到集合点的全流程
  - 备注：获 BGHW「金手」认可；具体决策点数量未公开。它是安全培训里「幽默容错 + 真实流程」的成熟范式，适合帧演工坊《火场逃生》模板借鉴错误处理的语气与流程颗粒度。
- **Articulate Storyline 变量式分支（工具能力边界）**（https://www.articulatesupport.com/article/Storyline-360-Working-with-Variables）：Storyline 360 用变量与条件触发器实现跨页状态的分支情境；Cathy Moore 将其列为深度分支情境的首选工具，并指出 H5P 缺少变量。
  - 机制：变量类型：True/False、Number（可静态或随机范围）、Text（最长 32,767 字符）；作用域跨幻灯片、场景乃至整个项目；状态（states）只作用于单页
  - 机制：用「调整变量」触发器改变数值，用变量条件控制触发器与文字引用，实现“早先决定在几屏后改变结果”
  - 机制：可累计分数、信任度、预算，因而能做成“模拟”而不只是“选路径”
  - 机制：成本：Cathy Moore 文中标价 Articulate 360 独立用户约 1,449 美元/年、团队 1,749 美元/年
  - 备注：Cathy Moore 的方法论是先确定所需互动类型（分支情境 / 软件模拟 / 滚动参考 / 嵌入式练习），再选工具，并在试用中先做最难的一段原型。帧演工坊的 variables、expression、branch 与 Storyline 变量机制同构，可直接借鉴其状态建模方式。
- **《命運之路+》反毒分支剧情教材（台湾，中文课堂）**（https://parenting.cwgv.com.tw/event/ODBS/assets/pdf/parentAndteacher.pdf）：面向教师与家长的反毒教育分支剧情教学手册：用游戏化分支故事呈现选择与后果，并配小组讨论与角色扮演。
  - 机制：教学流程：游戏体验 → 雷达图解读 → 小组讨论 → 发表回馈 → 行动倡议
  - 机制：结尾提供「让我重新选择」重玩机制
  - 机制：配角色扮演练习拒绝技巧、写下拒绝妙招与角色互换心得
  - 备注：本条来自检索摘要：原 PDF 超过 10MB，WebFetch 失败，未逐字核验。它说明中文课堂已有「分支剧情 + 复盘 + 角色扮演 + 重选」的成熟教案组合，可作帧演工坊复盘页与课堂讨论环节的参照。

### 3.4 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环）

#### 关键发现

- **有向探索优于无向扫雷，但别把发现退化成打勾清单**：密室设计经验：当玩家知道「找什么、找几个」时有向寻找更有终点感，无向寻找只是拖鼠标扫屏，只宜少量穿插。工具层面，Ceros Hidden Item Hunt 用 data-number-of-hotspots 统计点击数并在 all-found 时触发交互（示例 13、演示 6）；H5P Find Multiple Hotspots 可设「正确热点数」并有「你已经找到这个了」的重复提示。另一方面，直接告知总数会把发现变成清单填充，Golden Idol 团队也发现「生活化堆细节」会增加回忆负担而改为只留必要或刻意误导的信息。建议帧演工坊单页放 3–7 个目标，首次发现后再显示「3/7」，并保证每个发现都带来一条新信息。（来源：https://www.gamedeveloper.com/design/-quot-i-can-t-see-what-i-have-to-do-quot---guiding-player-interactions-in-escape-room-games , https://educate.ceros.com/en/articles/12005168-hidden-item-hunt-plugin , https://uviclibraries.github.io/h5p/hotspots.html , https://www.gamedeveloper.com/design/case-of-the-golden-idol , https://naavik.co/deep-dives/junes-journey-hidden-object-game/）
- **PhET 的隐式脚手架：把引导做进界面、约束与反馈里**：PhET 的 8 条原则包括鼓励探究、可交互、让不可见变可见、多表征、真实世界联系，以及「通过限制控件等方式提供隐式引导」；用户操作拖拽、滑块、测量工具时会立即获得变化结果反馈。其做法是：每件模拟做 4–6 次出声思维学生访谈并课堂观察；用可供性、约束、线索、反馈和标签页分层来「引导而不显引导」；若观察到学生「钻系统空子」而不学内容，游戏会被修改或移除。Build a Molecule 在 3 个五年级班 64 人中取得 23%–78% 的前后测提升。对帧演工坊：用热点大小/位置、脉冲、灰显无关控件、逐层揭示来引导，而不是堆「点击查看」文字指令。（来源：https://phet.colorado.edu/en/about , https://phet.colorado.edu/en/research , https://repository.isls.org//bitstream/1/961/1/1199-1208.pdf , https://phet.colorado.edu/files/guides/Activity_Design_Guidelines_for_Math_en.pdf）
- **反馈要双向、增量、确定，且不给试错留后门**：密室设计文章指出：玩家是在「和房间对话」，每个操作都应有「对/还差一点」的回应；正确的部分步骤给光或声的增量反馈；是否解开谜题绝不能含糊；反馈不能让玩家靠穷举过关，而应随着偏离程度加大引导力度（elastic feedback）。Golden Idol 早期整卷一次性判分让玩家不知道哪条推理对，加入场景子谜题与「只剩两处不对」指示后才获得「正在接近」的感觉，但难度和时长随之下降。H5P 则建议为典型误区设「错误热点」并写专属反馈。（来源：https://www.gamedeveloper.com/design/-quot-i-can-t-see-what-i-have-to-do-quot---guiding-player-interactions-in-escape-room-games , https://www.gamedeveloper.com/design/case-of-the-golden-idol , https://klickpunktschule.bycs.de/beitrag/h5p-inhaltstyp-find-the-hotspot , https://uviclibraries.github.io/h5p/hotspots.html , https://www.rockpapershotgun.com/the-case-of-the-golden-idol-review）
- **默认无失败态；计时、扣分、排名是可选的挑战档**：June's Journey 每局无时间限制、无失败条件，每 30 秒可领一次免费提示，连击条约 10 个稳定发现维持节奏；寻物游戏普遍提供「轻松/限时」双模式，错点扣时、锁光标、扣分都是可选层。175 家密室调查中平均通关率仅 41%，提示策略为 42% 可随时请求、23% 场控主动、23% 限 2–3 次、3% 不给；很多玩家宁可受挫也不求助。时间压力证据并不一致：46 人数字密室倒计时实验未发现压力或成绩差异；对 7–9 岁儿童，隐形计时比可见计时表现更差、可见计时降焦虑；而计分竞速问答让主观压力从 2.33 升至 3.61，学习者抱怨「思考时间太短、速度优先于理解」。（来源：https://naavik.co/deep-dives/junes-journey-hidden-object-game/ , https://www.positioniseverything.net/hidden-object-game-rules-how-hints-timers-and-penalties-really-work/ , https://scottnicholson.com/pubs/stateofescape.pdf , https://dante.univ-tlse2.fr/s/fr/item/42957 , https://pubmed.ncbi.nlm.nih.gov/41440149/ , https://www.zenodo.org/records/22068970）
- **提示要渐进、可请求、不扣分，并把次数留作复盘数据**：EscapED 框架强调密室「出了名的难」，必须保证线索/提示可用且不破坏沉浸。寻物游戏有固定 3–5 次提示、限时回复、玩家选定对象提示、上下文感知提示等做法；研究提醒提示不当会有反效果：108 人研究中 68.3% 卡住时会用提示，但 66.3% 认为提示的时机、呈现或获取方式不合需求；O'Rourke 等（2014）发现所测提示设计都降低了 Refraction 成绩；一个只有 31% 人点的帮助按钮，却让通关关卡少 12%、游玩时间少 15%。建议：默认免费、按空闲/误点触发、分「方向→线索→揭示」三阶，文案叫「线索/建议」，只记录使用次数不扣分。（来源：https://pure.coventry.ac.uk/ws/portalfiles/portal/11916604/escapedcomb.pdf , https://www.positioniseverything.net/hidden-object-game-rules-how-hints-timers-and-penalties-really-work/ , https://scottnicholson.com/pubs/stateofescape.pdf）
- **输入模态与命中区：投影/触控不能押注 hover，热点必须够大**：EuroPLoP 交互模式指出：热区 rollover（悬停）给的是「被聚焦时」而非「按需」的信息，一次只高亮一项能降负荷、自动清屏，但信息短暂，且触控屏与交互白板不识别未按压的悬停，需要改用点击切换（Toggle）；要多步或对比时必须用可保持的状态。WCAG 2.5.8 要求指针目标至少 24×24 CSS px（AA），重要控件建议 44×44（AAA 2.5.5）；H5P 教程也提醒热点初始偏小、要放大，过小会挫败。帧演工坊默认热点 56×56、模板多为 48×48 设计像素，可见圆点直径只有约 20 设计像素，命中区仅节点外扩 10px（48→68），在 1280/1366 投影下约 45–48px，且标签胶囊不在命中区。（来源：https://ceur-ws.org/Vol-610/paper15.pdf , https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum , https://uviclibraries.github.io/h5p/hotspots.html , https://klickpunktschule.bycs.de/beitrag/h5p-inhaltstyp-find-the-hotspot）
- **发现感来自多通道即时反馈和内容奖励，每种反馈都要有无障碍降级**：社区手感资料给出分级：小事件 trauma 0.10–0.20、0–4 粒子；中等事件 0.30–0.50、40–60ms hit-stop、6–12 粒子；大事件 0.70–1.00、100–150ms hit-stop、20–40 粒子 + 闪光/缩放/数字弹出；冻结 <150ms 并缓冲输入；震屏振幅 = trauma²×strength、衰减 1.2/s；建议先用 2–3 个通道再逐加；需有震动/闪光/镜头开关，且全关并静音时结果仍可读，闪光 ≤3 次/秒。June's Journey 用「发现→清单消项→剧情推进」作为内容奖励。帧演工坊已有 48 种动画预设、confetti/sparkles 特效节点、playAudio、reducedMotion 降级分支，可直接组装统一的「发现配方」。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md , https://naavik.co/deep-dives/junes-journey-hidden-object-game/ , https://phet.colorado.edu/en/about）
- **课堂 5–15 分钟探索活动需要「自由探索→分享→挑战→复盘」结构，并给旁观者角色**：PhET 数学活动指南的参考节奏：热身 5–8 分钟、自由探索 3–8 分钟、分享发现 5–8 分钟、学案一 10–20 分钟、全班讨论 5–10 分钟、学案二 10–20 分钟、总结 5–10 分钟、出口条 5 分钟，小组 2–4 人、学案约 2 页；PhysPort 建议先给约 5 分钟自由探索再发学案。密室一侧：课堂版常设 5/10/15/20/30 分钟档（10 分钟默认，配 4–6 个房间、提示 +30 秒、5 分钟讲评）；EscapED 原型 30 分钟 = 10 分钟规则 + 20 分钟游戏；化学数字密室 91 名学生、6 房间 16 谜题 1 元谜题，整班分工 60 分钟内完成，并配 10–15 分钟复盘（74% 同意学到了内容，约半数感到紧张）。ISLS 还发现：单一大屏前，旁观学生在约 15 分钟（前 3 组操作）后注意力下降；整班 50 分钟投入的前提是给观察者分工并轮流操作。（来源：https://phet.colorado.edu/files/guides/Activity_Design_Guidelines_for_Math_en.pdf , https://www.physport.org/recommendations/Entry.cfm?ID=93339 , https://engageslide.com/blogs/classroom-escape-room-game , https://pure.coventry.ac.uk/ws/portalfiles/portal/11916604/escapedcomb.pdf , https://pubs.acs.org/doi/10.1021/acs.jchemed.4c00149 , https://repository.isls.org//bitstream/1/961/1/1199-1208.pdf）
- **互动密度：按概念边界布点，每 3–6 分钟一个，超过约 6 分钟注意力下滑**：互动视频的实操建议是每 3–6 分钟 1 个问题，放在概念边界之后、不要打断讲解中途；Szpunar 等（2013）用约 5.5 分钟的分段测验降低了走神并提高期末测验（90% 对比 68–76%，据检索摘要）；Guo 等（2014）基于 690 万 edX 会话发现约 6 分钟后参与度骤降（检索摘要）。交互电影的 8 个热点以 10–35 秒间隔出现，每个只在屏 10 秒，未点击即永久消失；82 名学生中 73 人至少点过一次，但只有 8 人点了「了解更多」外链。建议：线性段落每 3–6 分钟设 1 个必答互动；热点类探索不设消失倒计时，改用常驻 + 脉冲。（来源：https://raw.githubusercontent.com/Learning-Design-Alliance/learning-wiki/997e0148a53cfa65c539eaef022a222774e07055/strategies/interactive-video-quizzing.md , https://www.biointeractive.org/professional-learning/educator-voices/evidence-informed-tips-using-interactive-video-builder-tool , https://publishing-house.nbu.bg/download/digit-asc-vol-6-2023.pdf）

#### 代表案例

- **PhET Interactive Simulations**（https://phet.colorado.edu/en/about）：科罗拉多大学的 100+ 个研究驱动的 HTML5 科学/数学模拟，配合学案与教师指南，可用于课堂投影、小组与个人设备。
  - 机制：8 条设计原则：鼓励科学探究、提供可交互、让不可见变可见、可视化心智模型、多表征、真实世界联系、以限制控件等方式作隐式引导、可灵活用于多种教学场景
  - 机制：拖拽、滑块、单选、测量工具等交互给出即时的因果反馈；用标签页分层复杂度
  - 机制：每件模拟做 4–6 次出声思维学生访谈 + 课堂观察，反复迭代
  - 机制：内置可选游戏挑战；若学生「钻系统空子」则修改或移除游戏
  - 机制：课堂用法：3–8 分钟自由探索，再分享发现与 2–4 人小组学案任务
  - 备注：Build a Molecule 在 3 个五年级班 64 名学生中化学式书写/绘制正确率前后测提升 23%–78%。检索摘要另称单个模拟开发约 2–12 个月、约 5 万美元（未在官方页面核实）。
- **H5P — Find (Multiple) Hotspots 与 Image Hotspots**（https://uviclibraries.github.io/h5p/hotspots.html）：H5P 图片热点题型：在背景图上点出指定区域；Find the Hotspot 找 1 个、Find Multiple Hotspots 找多个，可设置正确/错误热点与逐点反馈；Image Hotspots 更偏探索讲解。
  - 机制：每个热点可勾选「正确」或设为错误区，并写专属反馈（如「不对，这是猕猴桃，请重试」）
  - 机制：空点有全局反馈（「你没有找到任何热点，再试一次」），重复点击提示「你已经找到这个了」
  - 机制：可设「正确热点数」作为进度目标；反馈可用弹窗（更清晰）
  - 机制：热点初始偏小，需在编辑模式拖大；过小会挫败
  - 机制：教学用途：评测用 Find (Multiple) Hotspots；讲解用 Image Hotspots；任务说明写进活动本身
  - 备注：ByCS 指南建议为典型误区设置错误区反馈以提升动机。对帧演工坊最直接：hotspot 加「正确/错误」角色、逐点反馈与全局空点反馈，就能从「弹说明」升级为「找线索」。
- **Ceros Hidden Item Hunt 插件**（https://educate.ceros.com/en/articles/12005168-hidden-item-hunt-plugin）：Ceros Studio 的寻物收集插件：给热点打标签，点击达到设定数量后自动触发一个交互（如完成弹窗）。
  - 机制：每个可点对象的热点打 item 与唯一 key:x 标签，其余物件不计数
  - 机制：data-number-of-hotspots 控制需要点击的数量（演示 6、示例 13）
  - 机制：离屏热点打 all-found 标签并挂交互，全部找到后触发（如 Show 弹窗）
  - 机制：reset 标签只复位 SDK 内部状态，隐藏弹窗等视觉复位要另做交互
  - 备注：验证了「计数 → 全收集触发」最小闭环可直接在低代码工具里实现；教训是复位必须同时清理内部计数与视觉状态。帧演工坊的变量 + 显隐动作可在运行时原生实现，不必引入外部插件。
- **The Case of the Golden Idol（推理解谜游戏）**（https://www.gamedeveloper.com/design/case-of-the-golden-idol）：以「选词填空还原事件卷轴」为核心的推理解谜游戏；开发者公开复盘了从全有全无判分到部分反馈的迭代。
  - 机制：有限词库 + 有语法/语义骨架的不完整卷轴，既作脚手架又避免自由文本解析的脆弱
  - 机制：按段落判分；早期整卷一次性判分使玩家不知哪条推理正确，后加入场景子谜题（指认人物 + 专属小谜题）让玩家先取得部分胜利
  - 机制：增加「只剩两处词不对」指示器作为接近答案的反馈，同时降低难度与流程长度
  - 机制：场景极简化：只保留解题必需或刻意误导的物件，放弃生活化堆细节
  - 机制：教程关教会完整循环，再逐步加复杂度；每场景至少做 5–7 场外部试玩
  - 备注：启示：多空/连线题一次全判时必须给出「错几处/哪一组接近」的部分信号，并把大任务拆成 2–3 个子谜题；但指示过于慷慨会显著削弱挑战。RPS 评论批评其后期关卡有靠试猜填满的倾向。
- **June's Journey（寻物手游）**（https://naavik.co/deep-dives/junes-journey-hidden-object-game/）：Wooga 的寻物解谜手游，被作为寻物品类节奏设计的标杆案例。
  - 机制：每局无时间限制、无失败条件；计时只出现在特殊活动模式
  - 机制：每 30 秒可领一次免费提示
  - 机制：连击条奖励稳定节奏（约 10 个物件的稳定发现），断连击会扣分并促重玩
  - 机制：找到的物件从清单消失，场景随回合逐步加入新物件
  - 机制：剧情、岛屿装饰、星与花作为发现的内容奖励；每日任务用 3/8/16 小时冷却促回访
  - 备注：D30 留存 16.5%、D60 15%、D180 仅比 D60 低 0.75%。课堂小活动不必搬长线养成，但「无失败 + 免费提示冷却 + 清单消项 + 连击节奏」可直接迁移为 5–10 分钟的探索规则。
- **Can You Make it Back to Earth?（绿色化学数字教育密室）**（https://pubs.acs.org/doi/10.1021/acs.jchemed.4c00149）：面向 10–12 年级化学的 Genially 数字密室：飞船 AI 接管，学生用绿色化学谜题设法返回地球；含 6 个房间、16 个谜题和 1 个最终元谜题。
  - 机制：4 个班整班分工在最多 60 分钟内完成；1 个班分组竞赛约 180 分钟（四节课）
  - 机制：6 个房间、16 个谜题、1 个最终元谜题；每间约 30–50 分钟
  - 机制：结束后 10–15 分钟复盘，教师把谜题与前后课程连接
  - 机制：用 22 道四点李克特题 + 4 道开放题收集感知
  - 备注：来自检索摘要（ACS 抓取返回 403）：91 名学生、5 个班、3 所德国中学；74% 同意或强烈同意学到绿色化学内容，>90% 至少部分同意其重要性；约半数学生解谜时感到紧张；36 人仍偏好实体密室的触感与空间感；部分班级遇到技术故障与网络问题。强调复盘：有学生复述了错误内容。
- **交互电影热点眼动研究（DIGIT-ASC 2023）**（https://publishing-house.nbu.bg/download/digit-asc-vol-6-2023.pdf）：82 名中小学生观看 4 分 24 秒交互电影片段的 Tobii 眼动研究；片中按 10–35 秒间隔出现 8 个可点击热点。
  - 机制：热点出现时先显示中性动画时钟图标，悬停有小变化；10 秒内未点击则永久消失
  - 机制：热点「足够醒目但不遮挡画面」，内容为几秒可读完的短文字/图片
  - 机制：测量首次注视时间、总注视时长、首次鼠标点击时间；热点分组为追踪长镜头（01–04）与对话场景（05–08）
  - 机制：第 08 个热点内嵌「了解更多」外链按钮
  - 备注：82 人中 73 人（约 89%）至少点过一次；点击延迟随热点序号逐步缩短（学习曲线），到第 04 个热点时最小（首次注视与点击相差约 1.03 秒），切换为对话场景后又需重新适应；只有 8/82（约 9.8%）点了外链；小学组首次点击平均比中学组慢约 12.62 秒。启示：热点存在窗口、外链几乎无人点、场景类型切换会打断反应速度。
- **EuroPLoP 热区交互模式（Rollover / Toggle Button / Radio Button）**（https://ceur-ws.org/Vol-610/paper15.pdf）：面向多媒体学习材料作者的一组交互图形模式，讨论双态按钮的适用条件与教学影响。
  - 机制：Rollover：指针进入热区即显示附加信息、离开恢复；信息是「被聚焦时」而非「按需」呈现
  - 机制：一次只激活一个热区，自动清屏、降低认知负荷，并指示聚焦对象
  - 机制：缺点：指针被占用、信息短暂，触控屏与交互白板不能触发未按压的悬停
  - 机制：需要多步构建或同时比较多组信息时改用 Toggle（点击保持）；多选一时用 Radio Button
  - 备注：直接对应课堂投影/触控大屏：默认点击切换优先，悬停只作桌面增强；与 WCAG 目标尺寸要求一起构成热点可用性改造依据。
- **课堂 10 分钟微密室（Micro-Escape / Bell Ringer 模板）**（https://www.teacherspayteachers.com/Product/Micro-Escape-Rooms-in-a-Box-5-Ten-Minute-Challenges-Printable-PDF-TpT-Easel-14414481）：面向课堂 bell ringer、warm-up 与早完成者的 10 分钟微密室：3–5 个小题各得一位数字，拼成最终密码。
  - 机制：Micro-Escape Rooms in a Box：5 个 10 分钟挑战（数学/语文/科学/历史/学习方法），每个 3 个谜题 → 3–4 位最终密码
  - 机制：6 年级数学每日复习密室：5 道题各取首位数字 → 5 位密码，约 10 分钟、带自检
  - 机制：Presto Plans 语法密室：每天 5–10 分钟，一周累积成周五「逃脱」
  - 机制：TES 快速站：9 个单页 15 分钟 bell-ringer 谜题（分数、数列、电路、密码子、数独等）
  - 备注：来自检索摘要（商品页未逐一抓取）。提示了一种低成本可复用结构：3–5 条线索 → 每位一条数字 → 汇总解锁，适合作为帧演工坊 5–15 分钟「组合锁」模板的原型。

### 3.5 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现）

#### 关键发现

- **统一判定契约：一个 ActivityBus + 标准化 Outcome，并兼容现有分裂的变量协议**：现状（D:\实验项目\langchain-next-demo\.claude\worktrees\pixi-lowcode\apps\pixi-lowcode\src\runtime\）：quizView 判题写 variableName='correct'/'wrong'，fillBlankView/matchingView/sortableView 写 '0'/'1'，sliderView 写格式化数值，stepperView 写索引；每个视图各自维护 answered/submitted/checked/wrongFlags 布尔量，没有跨节点汇总。外部规范给出可复用契约：IMS QTI 2.2 用 outcome 变量 SCORE（0–1 float）、completionStatus、numAttempts 驱动 response processing 与 modal feedback，自适应 item 多次尝试不重置 outcome、提交最终结果；cmi5 用 score.scaled（0–1）+ raw/min/max，只有 passed/failed 可带 score、completed 只带 completion，且带 duration 与 masteryScore（0–1）。建议在 src/shared/types.ts 增加 GameplayConfig、ActivityOutcome、RunState、RunSummary，在 src/runtime/activityBus.ts 实现 ActivityBus（register/submit/hint/reveal/reset/on/getSummary），把纯判定抽到 src/shared/judging.ts（无 Pixi 依赖，可在 node 单测）。Outcome 至少包含 {nodeId, kind, attempt, maxAttempts, verdict:'correct'\|'partial'\|'wrong'\|'neutral', scoreFraction:0–1, correctParts, totalParts, hintsUsed, elapsedMs, firstAttemptCorrect, completed, legacyValue}。每次判定仍按旧协议写 variableName（quizChoice 'correct'/'wrong'、fillBlank/matching/sortable '1'/'0'、slider 数值、stepper 索引），保证 20 套模板里现有 when(...) 条件不回归；新字段全部可选，缺失时由 defaults + normalizeNode 补默认值。（来源：https://www.imsglobal.org/question/qtiv2p2p2/QTIv2p2p2-ASI-InformationModelv1p0/imsqtiv2p2p2_asi_v1p0_InfoModelv1p0.html , https://raw.githubusercontent.com/AICC/CMI-5_Spec_Current/quartz/cmi5_spec.md , https://docs.moodle.org/en/Question_behaviours , https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json）
- **统一节点状态机：idle → active → judging → correct \| wrong → retry/hint → review → completed**：现状状态散落：quizView 的 answered/isCorrect、fillBlank 的 submitted/wrongFlags、matching 的 checked/checkedAll（且 checked 后再点卡片会把 checked 置回 false，可任意改答案）、sortable 的 checked/checkedCorrect/statusByOrder、timer 的 idle/running/paused/finished。建议定义 8 态 ActivityPhase：idle（未开始）→ active（等待作答/输入）→ judging（同步判定 ≤80ms + 输入锁 300ms）→ correct（锁定并反馈 180–300ms）→ wrong（200–250ms 抖动 + 提示条）→ 用户选「再试一次」（回 active，attempt+1）或「查看答案 / 次数用尽」→ review（显示正确答案 + 解析）→ completed（已计分、不可重复计分）。规则：attempts 默认 2（quizChoice/fillBlank/slider/stepper）或 3（matching/sortable/hotspot 探索），范围 1–5；答对锁定；attempt 用尽进 review；review 后允许一次不计分的复习重开；跨页 resetPolicy 默认 keepBest。PixiJS 落地：judging 阶段把选项/拖拽区 eventMode 置 'none' 或在容器级做事件委托，避免双击重复提交；timerView 已有状态机可迁移进同一 ActivityMachine 工厂。（来源：https://docs.moodle.org/en/Question_behaviours , https://www.imsglobal.org/question/qtiv2p2p2/QTIv2p2p2-ASI-InformationModelv1p0/imsqtiv2p2p2_asi_v1p0_InfoModelv1p0.html , https://pixijs.download/release/docs/events.html.md）
- **容错重试与提示阶梯：默认 2–3 次，首错给「错在哪 + 一级提示」而不是答案**：证据：Rowland 2014 元分析（61 项研究/159 效应量）测试效应整体 g=0.50，有反馈 g=0.73 vs 无反馈 g=0.39，≥1 天保留 g=0.69；answer-until-correct 相对无反馈多选净效应 d=0.52（Chang & Li 2019，检索摘要）。重试研究：二次尝试平均高 10.1%（Faulconer & Griffith 2023），医学形成性测评二次尝试平均 +10.5 分、85.4% 的最高分出现在第二次（PMC10628360）；但「burning first attempts」（Orchard 2016，见 Brazhkin 综述）与 SQL 任务二次尝试均分 −13.2%（DBWorkout 2026，检索摘要）说明无限重试 + 首错直接露答案会被「试答案」。建议：默认 attempts=2（快速随堂）或 3（探究/配对）；第 1 次错只标具体错项/错空/错位并给 L1 提示，不显示答案；第 2 次错或作者点「查看答案」才进 review（答案 + 解析，score 封顶 50%）；提示三级：L1 方向/排除 → L2 关键线索/公式 → L3 bottom-out 答案+解析（Moodle interactive 的 tries = hints+1 且最少 3；OATutor/NBER 用 bottom-out hints 与限流避免无效卡顿）；答错不扣命不扣分，课后错题复习零成本（Duolingo 已由 Hearts 转向 Energy 并明确课后复习错题不消耗能量）。（来源：https://pubmed.ncbi.nlm.nih.gov/25150680/ , https://www.tandfonline.com/doi/abs/10.1080/0047231X.2023.12290636 , https://pmc.ncbi.nlm.nih.gov/articles/PMC10628360/ , https://dl.acm.org/doi/10.1145/3860405.3860612 , https://www.nber.org/system/files/working_papers/w35621/w35621.pdf , https://dl.acm.org/doi/full/10.1145/3544548.3581574 , https://files.eric.ed.gov/fulltext/EJ1410692.pdf , https://blog.duolingo.com/duolingo-energy/）
- **计分与连击：正确率/首次尝试优先，速度默认关闭，连击只做表现层**：Kahoot 单选得分 = ⌊(1 − (作答用时/题目时限)/2) × 满分⌉（满分 1000，30 秒题 2 秒答对约 967 分，0.5 秒内提交记满分），这种速度分会造成「90% 正确率的快答学生总分高于 100% 正确率的慢答学生」；Kahoot 于 2025-05 推出 Accuracy Mode，2025-09 官方稿确认「所有人相同时长、答对同分、无速度奖励」。官方 FAQ 中连对（streak）不加分；Wayground 的 Streak Saver 只是可选道具；Duolingo 用「连续答对回充能量」而非分数倍率。建议：每题 base 100；第 1 次答对 100、第 2 次 75、第 3 次 50、下限 25；首次答对额外 +25 展示分（不计入正确率）；连击按题数（非时间窗）在 3/5/10 连触发里程碑，倍率 ×1.25/×1.5/×2 仅作用于奖励/经验，不改准确率分；答错清零 combo 但不扣分；星级按整页/整轮：3★ ≥95%、2★ ≥80%、1★ ≥60%、<60% 给 0★但允许重做，passScore 80；正确率 = 首次答对活动数 / 总活动数。速度分只在可选的「抢答挑战」预设启用（timer 20–30s）。课堂不展示个人排名（往轮结论：公开排名对低表现学生有副作用）。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://finance.yahoo.com/news/kahoot-launches-ai-powered-study-121000711.html , https://blog.duolingo.com/duolingo-energy/ , https://docs.tlic.cmu.ac.th/dlps/cmu-wayground/create-wayground/assign-wayground-setting.md , https://link.springer.com/article/10.1007/s10648-025-10108-1）
- **反馈时序与 PixiJS 8 成本：100ms 首反馈、反馈层归宿主、节点只负责判定**：阈值：Nielsen 0.1s 即时感 / 1s 思路不断 / 10s 注意力上限。因此按下态 0–80ms（pointerdown 立即缩放 0.96–0.97），本地判定同步 ≤50ms，结果首帧 ≤100ms；正确 pop 180–250ms，错误抖动 200–250ms（±6–8px、3 次），庆祝 ≤600ms；单题 10 秒级闭环 = 读题 2–4s + 操作 2–4s + 反馈 0.3–0.8s + 解析/下一题 1–3s。PixiJS 8 事件：默认 eventMode='passive'（不接收事件），可点击选项/卡片须设 'static'，指针静止但会动的交互物用 'dynamic'；大容器设 hitArea（Rectangle/Circle/Polygon 或 contains）并设 interactiveChildren=false 跳过递归命中；非交互子树 eventMode='none'；关闭用不到的事件特性（如 eventFeatures.globalMove=false）；v8 的 pointermove 只在指针位于显示对象上触发，拖拽必须用 globalpointermove；事件会冒泡，可在父容器做事件委托（一个容器监听处理全部选项）。成本：粒子对象池（切 visible/重置，不销毁重建；批量纹理销毁分摊到 5 个/帧）；反馈层避免给每个节点挂滤镜/遮罩（打断批处理、mask 昂贵），必要时设 filterArea，静态背景用 cacheAsTexture，ParticleContainer 会打断批处理只用于大爆发。代码约束：player.ts 两帧静止即暂停 ticker，反馈层必须暴露 isBusy() 并调用 wakeTicker()；quizView.evaluate() 会 rebuild() 清空 optionsLayer/footerLayer，动效不能挂在会被销毁的子节点上，应挂在 player 级 feedbackLayer 或稳定 view.slot/root；player.ts 的 variablesSignature() 用于 previewCacheKey()，分数/连击不要写进 project variables。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://pixijs.download/release/docs/events.html.md , https://raw.githubusercontent.com/pixijs/pixijs/5c4943619f5151357f792c9275e9a897a36ee771/skills/pixijs/references/performance.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md , https://www.jstage.jst.go.jp/article/jskeproceedings/3.1/0/3.1_419/_pdf/-char/ja）
- **无障碍与拖拽替代是硬约束：单击替代、≥24 CSS px、投影大目标、减动效**：WCAG 2.2 SC 2.5.7（AA）：凡涉及拖拽的功能必须提供单指针替代；键盘等价不自动满足，除非该键盘操作同时提供可点击/点按控件（2.1.1 独立评估）。G219 示例：排序列表点按条目后出现上移/下移控件；连线题依次点两列各一项自动连线；滑块点按轨道任意位置。SC 2.5.8（AA）：指针目标 ≥24×24 CSS px（44×44 是 AAA 的 2.5.5）；课堂投影建议设计像素 ≥48×48（1920×1080），56px 视觉热点配 72–80px hitArea，间距 ≥8px。SC 2.3.1：任意 1s 闪光 ≤3 次；2.3.3（AAA）与 prefers-reduced-motion：交互触发的动画可关闭；2.2.2：自动运动 >5s 可暂停。现状：matching 默认 mode='click' 已满足单击替代，但 drag 模式与 sortable 只有拖拽；quiz/matching/sortable 视图没有 DOM 按钮、ARIA 或键盘（仅 fillBlank 用 DOM 输入层，getOverlayHost/getStageTransform 已有）。建议 sortable 增「点选条目 → 上移/下移/移到第 n 位」按钮与键盘；quiz 选项支持 1–4/A–D + Enter；通过 getOverlayHost() 建隐藏但可聚焦 DOM 控制层并用 aria-live 播报「回答正确，连击 2，得分 80」；正误用形状（✓/✗）+文案+音高多通道。另：仓库没有独立 drag NodeType，拖拽只在 matching(mode='drag') 与 sortable；通用拖拽分类题应扩展 mode 或新增 dragClassify 且强制带 click 替代。（来源：https://raw.githubusercontent.com/w3c/wcag/refs/heads/main/understanding/22/dragging-movements.html , https://w3c.github.io/wcag/understanding/target-size-minimum.html , https://www.w3.org/TR/2022/CR-WCAG22-20220906/Overview.html , https://pixijs.download/release/docs/events.html.md）
- **低代码编排：预设优先、共享 gameplay 块、显式校验默认值**：模板使用量（按 src/templates/*.ts 的 helper 调用计数，20 套模板）：hotspot 154、quizChoice 72、fillBlank 39、timer 38、matching 36、sortable 35、stepper 31、slider 30（另有 flipCard 102、tabs 29、button 329 非判分交互）。因此 hotspot 与 quiz 必改，hotspot 无需新题型即可变「探索收集」。H5P 的做法是每个题型只暴露少量行为开关并给好默认值（enableRetry=true、enableSolutionsButton=true、randomAnswers=true、showSolutionsRequiresInput=true、passPercentage=100 或题组 50、overallFeedback 0–100% 区间、每选项 tip/chosenFeedback/notChosenFeedback）；Moodle 用 behaviour 名切换尝试/罚分/提示；QTI 用 correctResponse + mapping 做部分分。建议所有可判分节点共享可选 gameplay 块：preset（practice/challenge/explore/simulate/off，缺省按题型）、attempts（默认 2 或 3）、retryPenalty 0.25、minScoreFraction 0.25、revealAfter 2、allowSolution true、showAnswerMode（afterEach/validateOnly/afterAll）、hints[{text, afterWrong, cost}]、score{base:100, firstTryBonus:25, speedBonus:false, timerSec:0}、combo{enabled:true, milestones:[3,5,10], maxMultiplier:2}、stars{thresholds:[60,80,95]}、passScore:80、resetPolicy:'keepBest'。关键实现约束：src/shared/validation.ts 的 normalizeNode 是逐字段拷入，不在其中显式处理的新字段会在导入/导出往返时被丢弃 → 新增字段必须同时进 src/shared/defaults.ts 的 createNode 与 validation.ts 的 normalize，并 clamp 边界（attempts 1–5、penalty 0–1、thresholds 递增）。（来源：https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json , https://raw.githubusercontent.com/h5p/h5p-blanks/master/semantics.json , https://raw.githubusercontent.com/h5p/h5p-question-set/master/semantics.json , https://docs.moodle.org/en/Question_behaviours , https://www.imsglobal.org/question/qtiv2p2p2/QTIv2p2p2-ASI-InformationModelv1p0/imsqtiv2p2p2_asi_v1p0_InfoModelv1p0.html）
- **导出独立 HTML 与降级：离线自包含、旧项目零迁移、体积可控**：src/shared/exportHtml.ts 把 plc-project（规范化后的 project JSON）、plc-options（PlayerBootOptions）与打包运行时（vite.runtime.config.ts → public/runtime/pixi-lowcode-runtime.js，IIFE，内联 PixiJS）内联进单文件 HTML；export-entry.ts 启动时调 normalizeProject。新能力必须全部在运行时内、无外部资源/网络。兼容：新字段全部可选、默认值写进 normalize，旧项目和旧导出直接按默认玩法运行；不改名/不删除 v1 现有字段。降级：无 WebGL 已有启动失败提示；WebAudio 需首次用户手势（pointerdown/keydown）后 resume，无法创建或被禁时静默降级（仍有视觉/文案）；prefers-reduced-motion 已有 watchReducedMotion，扩为分级降级（去位移/缩放/粒子，保留 ≤150ms 淡入与颜色/文案）；页面隐藏（visibilitychange）时暂停计时器并按真实时间截断 dt（现有 dt 上限 100ms）。体积：04 轮记录运行时约 845 KB raw / 242 KB gzip，本轮新增 bus/judging/feedback/HUD/synth 目标 ≤30 KB raw（≤8 KB gzip），不新增 npm 依赖；粒子池 ≤60；音效用 WebAudio 合成。导出选项新增 showHud（默认 true，仅含判分活动时显示）、enableSound（默认 true）、showSummary（默认 true）、gameplayMode（'full'\|'off'，off 回退旧行为供考试/录屏）。（来源：https://raw.githubusercontent.com/h5p/h5p-question-set/master/semantics.json , https://raw.githubusercontent.com/AICC/CMI-5_Spec_Current/quartz/cmi5_spec.md , https://raw.githubusercontent.com/pixijs/pixijs/5c4943619f5151357f792c9275e9a897a36ee771/skills/pixijs/references/performance.md , https://www.w3.org/TR/2022/CR-WCAG22-20220906/Overview.html）
- **九类节点到「10 秒级玩法闭环」的映射与默认值矩阵**：quizChoice（72 处）：选择 → 即时/提交判定 → 首错标错项+1 级提示 → 2 次 → 二错显示答案+解析；全对 100 / 部分 75 / 下限 25。fillBlank（39）：逐空判定（现有 wrongFlags 可直接用）→ 每空 hint + 拼写容错 → 2 次 → 逐空计分。matching（36）：点选或拖拽 → 逐对判定 → 3 次 → 部分分 = 正确对数/总对数；默认 click 模式并给 drag 加替代。sortable（35）：拖拽排序 → 逐位判定 → 3 次 → 部分分 = 正确位置数/总数；补上移/下移/移到第 n 位按钮。slider（30）：预测—验证 → 目标容差带（±5%）→ 2 次 → 冷/温/热/命中四带 + 实时读数（PhET 式因果反馈，可设为 simulate 不计分）。stepper（31）：guided（点击分步 + 预测门）或 order（复用排序判定）→ 2 次。hotspot（154）：探索收集 → 已发现 n/N → 不限次 → 进度徽标 + 全发现庆祝。timer（38）：回合事件源（tick 250ms/1s、可见性暂停、结束不判失败、可选加时）→ 配合 challenge 预设 20–30s。drag：无独立节点，走 matching(mode='drag')/sortable，并强制单指针替代。（来源：https://phet.colorado.edu/en/about , https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json , https://raw.githubusercontent.com/w3c/wcag/refs/heads/main/understanding/22/dragging-movements.html , https://pixijs.download/release/docs/events.html.md）

#### 代表案例

- **Kahoot! 计分与 Accuracy Mode**（https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work）：课堂实时竞答平台，教师投屏、学生端作答，以速度计分与即时排行榜著称；2025 年新增 Accuracy Mode 以正确率为先。
  - 机制：单选每题满分 1000 分：得分 = ⌊(1 − (作答用时/题目时限)/2) × 满分⌉；30 秒题 2 秒答对约 967 分，最慢答对也有满分 50%
  - 机制：0.5 秒内提交直接记满分，避免超快答题被扣分
  - 机制：多选每个正确项最多 500 分，但只要有一个错选就无部分分；滑块题默认 20% 速度 + 80% 精确度（检索摘要）
  - 机制：官方 FAQ：连对（streak）不额外加分；Accuracy Mode 给所有参与者相同时长、答对同分、无速度奖励（2025-09-22 官方新闻稿）
  - 机制：可关闭题目计时器，或改用 Accuracy Mode 做形成性评价
  - 备注：官方支持页抓取返回 403，计分细节来自检索摘要；Accuracy Mode 表述来自 2025-09-22 官方新闻稿转载（检索摘要）。启示：速度分只适合可选的「抢答」模式，默认应以正确率/掌握为主；连对只做展示，不做分数加成。
- **Duolingo 的 Energy / 连对 / 错题复习**（https://blog.duolingo.com/duolingo-energy/）：语言学习 App，把每课拆成若干小题，逐题即时判定 + 连对反馈 + 课后零成本错题复习。
  - 机制：旧 Hearts：答错扣 1 颗心；免费学习者连错 5 次需做练习课补心；官方称初学者「2× 更可能中途耗尽红心」
  - 机制：2025 Energy（官方抓取）：每课消耗能量，连续答对回充（"You earn energy when you get multiple answers in a row right"），约一天充满；完美课/宝箱给额外能量
  - 机制：课后复习错题不消耗能量；官方立场 mistakes are a natural part of learning
  - 机制：连对：从第 2 题起显示 "N in a row"，5 连起进度条变色并进入里程碑庆祝；社区拆解称有 x5/x10/Perfect Lesson 三档音效（二手）
  - 机制：答错：红色横幅 + 显示正确答案 + 独立柔和音效；课后重做错题
  - 备注：官方博客 Duolingo 101 与 Energy 页已抓取；具体毫秒时长、连对倍率与三档音效来自第三方拆解（二手）。启示：不扣命、不羞辱；连对用视觉/音效分层；错题复习零成本且作为固定环节。
- **H5P 题型 schema（MultiChoice / Blanks / QuestionSet）**（https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json）：开源 HTML5 互动内容框架，50+ 内容类型，每个题型以 semantics.json 定义作者字段、默认值与嵌套关系。
  - 机制：MultiChoice 默认：enableRetry=true、enableSolutionsButton=true、randomAnswers=true、showSolutionsRequiresInput=true、singlePoint=false、autoCheck=false、passPercentage=100、showScorePoints=true
  - 机制：每个选项可设 tip / chosenFeedback / notChosenFeedback；overallFeedback 用 0–100% 分数区间映射文案
  - 机制：Blanks 默认：enableRetry=true、allowRetryIfCorrect=false、autoCheck=false、caseSensitive=true、showSolutionsRequiresInput=true、acceptSpellingErrors=false（开启后 3–9 字符容 1 错、>9 字符容 2 错）
  - 机制：QuestionSet（题组）：passPercentage=50、randomQuestions=false、poolSize 抽题、disableBackwardsNavigation=false；endGame.showResultPage / showSolutionButton / showRetryButton 默认 true
  - 机制：题型可嵌入 Course Presentation / Question Set，由外层容器统一聚合结果页
  - 备注：三个 semantics.json 均已从 GitHub raw 抓取核实。启示：默认值必须「可重试、默认打乱、先作答才可看答案」；字段少而明确；由容器统一聚合分数与结算。
- **Moodle Question behaviours 题库策略**（https://docs.moodle.org/en/Question_behaviours）：Moodle 题目引擎的可切换行为集，把一次判定、多次尝试、罚分、提示、锁定做成策略名。
  - 机制：Immediate feedback：提交一次即判分，之后不能修改
  - 机制：Adaptive mode：进入下一题前可多次尝试；Adaptive (no penalties) 不扣分；需开启 Review options「Whether correct → During the attempt」
  - 机制：Interactive with multiple tries：Check → 错 → Try again；尝试次数 = 提示数 + 1 且最少 3 次；每次错误后必须显示提示（可为占位文本）；答对锁定；次数用尽按错误/部分分计并显示反馈
  - 机制：罚分：正确得分 = fraction − penalty × N，下限 0（如 3 分题 penalty=0.3333 时三次尝试分别得 3/2/1 分）
  - 机制：CBM：答对但自评为猜（<67%）1→0.33；答错却非常确定 0→−2
  - 备注：docs.moodle.org 已抓取；罚分公式来自 cmu-sei/moodle-qbehaviour_mojomatch 的 README 抓取。启示：把尝试次数、提示、罚分、锁定做成节点级策略；线性罚分公式即可兼容部分分与容错。
- **PhET Interactive Simulations 探索式模拟**（https://phet.colorado.edu/en/about）：科罗拉多大学博尔德分校的免费互动科学/数学模拟库，强调探索与即时因果反馈，不设积分、连击或排行榜。
  - 机制：官方设计原则：鼓励科学探究、提供交互、让不可见变可见、视觉心智模型、多种表征（动画/图表/数字）、真实世界联系、用限制控件给出隐式引导、可灵活用于多种教学情境
  - 机制：交互手段：点击/拖拽、滑块调参、单选按钮切换，以及尺子/秒表/电压表/温度计等测量工具
  - 机制：用户对参数改动获得即时反馈（"they get immediate feedback about the effect of the changes they made"），从而探索因果关系
  - 机制：没有显式对错判定：反馈来自物理系统自身（光路、浓度、液面等）的变化
  - 备注：官方 about 页已抓取；该页未出现 "game-like environment" 字样，不采用该二手表述。启示：滑块、步骤条、热点应优先做成「预测—验证」的因果反馈（温度带、实时读数），不必强行判对错，与判题题型分层。
- **Blooket 游戏模式：题库层 × 游戏层解耦**（https://help.blooket.com/hc/en-us/articles/31616660563479-Blooket-Game-Mode-Previews）：课堂竞答游戏平台，同一套题目可套进 15+/25+ 种游戏模式（Gold Quest、Tower Defense、Cafe、Factory 等）。
  - 机制：题库层统一：自定节奏、高频出题；游戏层把「答对」映射为金币、建塔、升级等资源
  - 机制：Gold Quest：答对开三选一宝箱（金币、倍率、偷取、交换、损失），偏速度与运气；约 7 分钟、高能量
  - 机制：Tower Defense：答对得币买塔/升级、抵御波次，偏策略与准确率；约 8–10 分钟
  - 机制：各模式标注难度、建议时长、人数与题目节奏；错题常留到课后复盘
  - 机制：教师可只换模式复用同一题库
  - 备注：官方帮助页抓取返回 403，细节来自检索摘要与第三方拆解。启示：把「判定层（对错/部分分/尝试）」与「表现层玩法（收集/闯关/计时挑战/连击）」解耦，正对应本项目的 ActivityBus + GameplayPreset。
- **Wayground（原 Quizizz）会话设置与 Redemption**（https://docs.tlic.cmu.ac.th/dlps/cmu-wayground/create-wayground/assign-wayground-setting.md）：自定节奏竞答/练习平台，教师按会话切换 Accuracy / Practice / Testing 模式与游戏化强度。
  - 机制：Redemption Questions：会话结束前至少重出一遍错题让学生重做；Accuracy 模式下可继续重做错题直到达成 80%/90%/100% 目标
  - 机制：Show answer after each question：On / Validate only（只报对错）/ Off，可按考试与否切换
  - 机制：三种模式：Accuracy（重正确率、轻速度）、Practice（自定节奏复习）、Testing（打乱 + 防作弊 + 关闭即时答案）
  - 机制：Power-Ups（第三方/检索摘要）：Streak Saver 保护连对、Streak Booster、50-50、Time Freeze、2× 等，只影响游戏分不影响准确率，每次活动最多 3 个
  - 备注：会话设置页由 CMU DLPS 文档抓取核实；Power-Ups 细节来自第三方拆解，已标注二手。启示：「每题后是否显示答案」要可配（即时/只校验/不显示）；错题重做作为结算后的固定环节；道具只影响表现分、不污染准确率。

### 3.6 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型）

#### 关键发现

- **作答即反馈的延迟预算：100ms 确认、300ms 成图，解析必须后置**：Nielsen 的三条响应时间上限：0.1 秒以内用户感觉「即时响应」，1 秒内思路不中断，10 秒是注意力上限。帧演工坊 quizView 点击后同步 rebuild + requestRender，已接近「瞬时」；差距在于对错信号与解析同时出现——当前答后立即在 footer 渲染整段 explanation。建议把反馈分层：≤100ms 选项变色/勾叉 + 短音效；150–250ms 淡入一行错因；解析默认折叠在「为什么？」按钮里。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/）
- **只告诉对错几乎无效：KR 0.05、KCR 0.33、精细反馈 0.49**：van der Kleij, Feskens & Eggen (2015) 的计算机反馈元分析（经 Wing Institute 汇总）：知识结果 KR g=0.05，正确答案 KCR g=0.33，精细反馈 EF g=0.49（高阶结果 0.59 vs 低阶 0.31）。Fyfe & Rittle-Johnson (2016)：即时反馈后测 88% vs 总结性反馈 85% vs 无反馈 72%。帧演工坊 quizChoice 目前是「correctText/wrongText + 可选 explanation」= 标准 KCR；需要把「精细反馈」结构化到选项级，而不是只加长解析。（来源：https://www.winginstitute.org/instructional-delivery-feedback）
- **错因归因要绑定到「每个错选项」，反驳式反馈优于纯解释**：Martínez 等（2026, JCAL）在科学文本多选题中比较三种反馈：反驳错因 EF_Refutative 二次答对率 0.68，解释正确项 EF_Explicative 0.64，中性对照 0.54（实验 2）；实验 1（文本不可见）三组差异显著且反驳式最高。Ikedi/Eedi 的 20,964 条初中数学作答（15 题）显示：60% 真对、38% 错且对应明确误解、1.6% 「答对但理由错」；BERT 仅检出 57.4% 的隐藏误解，Gemma 4 26B 检 83.6% 但误报 18%、阳性预测值仅 10.9%。因此：每个干扰项绑定「错因标签 + 一句反驳」，对高风险题才加「说说你的理由」微追问，AI 只做教研/复核辅助。（来源：https://onlinelibrary.wiley.com/doi/10.1002/jcal.70199 , https://ar5iv.labs.arxiv.org/html/2606.23205 , https://jotter.educ.cam.ac.uk/volume12/377-420-webbk/377-420WebbK.pdf）
- **提示阶梯：3 级逐级揭示 + 分级扣分，但不要显示「还剩几条提示」**：游戏设计共识是三层：Nudge（往哪看）→ Method/pointer（怎么做）→ Answer（答案），并用分级惩罚而非一刀切（一刀切会让人直接跳到最大提示）；Professor Layton 用稀缺的 hint coins 迫使先自己尝试。Guo, Beck & Heffernan (2008) 的课堂 RCT（320 名学生、>37,000 行）反向证明：把按钮标成「Show me hint 2 of 3」「Show me the last hint」反而显著增加 directly 看答案（交互项 0.310，p<0.0002）。建议：3 级提示 + 1 级完整答案，按 0.9 / 0.75 / 0.5 / 0 计分系数，逐级解锁，不显示总条数。（来源：http://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2008/Trying%20to%20Reduce%20Bottom%20Out%20Hinting.pdf , https://cluesathome.com/how-to-give-hints-in-a-mystery-game/ , https://www.diva-portal.org/smash/get/diva2:1875098/FULLTEXT01.pdf）
- **提示滥用是首要风险：高层提示后 82% 的 gaming 学生继续要提示**：Muldner & VanLehn (ITS 2010, Andes)：拿到高层提示后，高 gaming 学生只有 18% 尝试作答，82% 继续索要提示（低 gaming 学生 43%）；拿到 bottom-out 提示后两组约 97% 输入、约 90% 正确。ACM 2025「Revisiting the Hint Button」跟踪 999 名 K–12 数学学生：提前点提示、浅读提示稳定预测更低学习增益（低先验知识学生最明显），10–40% 学生至少间歇性 gaming。设计含义：提示按钮首次答错/停滞 8–12 秒后才出现、不常驻；用提示后必须再作答；记录 hintsUsed。（来源：https://www.public.asu.edu/~kvanlehn/Stringent/PDF/Muldner_ITS2010.pdf , https://dl.acm.org/doi/10.1145/3785022.3785040 , https://dl.acm.org/doi/fullHtml/10.1145/3636555.3636904）
- **二次机会：2 次机会 + 第二次 50% 是当前最稳默认，3 次常无意义**：Grasple 2023-08-01 把练习默认从「3 次、第二次 0%」改为「2 次、第二次 50%」，理由原文：第三次往往无效，因为第二次与第一次拿到的是同样的反馈；而第二次 0 分让人没有动力重试。Moodle「Interactive with multiple tries」默认 3 次（加提示可增次）、支持「Each attempt builds on the last」只出上次错题、可设 1→2 次与之后的强制间隔（秒到周）。Formative 的 Check Answer 次数为 Unlimited/1/2/3，用完锁定并记录；整份活动最多重做 4 次，只计最新一次。AECT 1999 研究：多次尝试对高先验知识学生 ES=0.39，对低先验知识 ES=0.11（单次略好），71% 学生偏好 try-again。（来源：https://help.grasple.com/en/articles/88132-upcoming-change-to-default-attempt-settings-for-questions , https://docs.moodle.org/405/en/Quiz_settings , https://help.formative.com/en/articles/15073092-assign-an-activity-consolidated-experience , https://files.eric.ed.gov/fulltext/ED436128.pdf , https://www.tandfonline.com/doi/pdf/10.1080/13562517.2019.1664454）
- **错题重现两层：课末当场重现 + 1/3/7 天间隔复习，掌握线 80/90/100%**：Wayground（原 Quizizz）：Redemption Questions 在 live 会话默认开启，课末至少重现 1 道错题，>15 题的场次可重现多道；Reattempts=1/2/3/无限；掌握目标 80%/90%/100%；Mastery Peak 需至少 10 题，错题「过一段时间」重现，多选/连线/排序等从第 3 次起出现 Pass 按钮，单选不显示。Duolingo：错题在课末「Fix your mistakes」重现、错题复习不耗能量；旧 hearts 每次错扣 1（新手 2 倍概率在一课中途耗尽，官方因此改 Energy，满充约 1 天）。间隔复习：1/3/7 天是稳妥默认（SM-2 为 1 天→6 天→×EF，EF 下限 1.3），遗忘基线约 1/3/7/30 天保留 40%/25%/15%/5%，且仅 21.7% 学习者会练到第一周之后。（来源：https://help.wayground.com/support/solutions/articles/158000404930-navigate-session-settings , https://help.wayground.com/support/solutions/articles/158000404926-host-an-assessment-quiz-in-mastery-peak-mode , https://blog.duolingo.com/duolingo-energy/ , https://zenodo.org/records/23883310/files/JLE_Manuscript_Listening_Fades_Faster.pdf?download=1 , https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/spaced-repetition-scheduling.md）
- **时间压力是双刃剑：速度会让慢的 100% 输给快的 90%，倒计时诱发焦虑**：Kahoot 公式 ⌊(1 − (作答用时 ÷ 本题限时) ÷ 2) × 满分⌋，单选 1000、多选每正确项 500、<0.5 秒满分；Accuracy mode 移除速度；官方 FAQ 明确「连对不给额外分」（旧版 +100~+500 连击分已取消，第三方攻略仍常引用过时规则）。默认 20 秒，可选 5 秒–4 分钟，复杂题型建议至少 30 秒，单场 10–20 题。研究：34 名学生中 67.7% 觉得计时器焦虑但 >88% 依赖它；给 113 名学生计时的选择权不改成绩但提升舒适度；高时间压力显著拉低数学成绩；N=49 眼动实验中「题目级计时器 + 隐藏监考」得分最高。结论：课堂投影默认准确率模式、关闭倒计时；挑战模式才可选 20 秒且不计入掌握。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://docs.tlic.cmu.ac.th/dlps/cmu-kahoot/create/question-types , https://dl.acm.org/doi/pdf/10.1145/3545945.3569776 , https://dl.acm.org/doi/pdf/10.1145/3478432.3499121 , https://academic.oup.com/ej/article-pdf/134/664/3461/60441950/ueae052.pdf , https://www.sciencedirect.com/science/article/abs/pii/S0360131525002040）
- **85% 规则只适合当自适应软目标，不是掌握线**：Wilson 等（2019, Nature Communications）：二选一分类任务中，学习率在约 85% 正确率（错误率约 15%，精确值 15.87%）时最大；作者明确该结论只在神经网络与动物学习验证，未在人类复杂学习验证。行为分析研究则提示 ≥90% 的掌握标准长期保持更好。落地上：滚动 10 题正确率 >90% 时不再主动提示并升难度；<70% 自动给第一层提示并插入脚手架题；目标带 75–90%、中心 85%；不要把它当评分线或课标。（来源：https://www.nature.com/articles/s41467-019-12552-4 , https://www.eurekalert.org/news-releases/808209 , https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/）

#### 代表案例

- **Kahoot!（速度计分的现场问答）**（https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work）：课堂大屏现场答题，老师控节奏；每题限时，答后展示正确答案、作答分布直方图与排行榜。
  - 机制：速度计分：⌊(1 − (作答用时 ÷ 本题限时) ÷ 2) × 满分⌋；单选满分 1000，多选每个正确项 500（漏选/错选即 0），0.5 秒内作答直接满分
  - 机制：Accuracy mode 去掉速度只按正确率给分；可设双倍分或不计分
  - 机制：滑块题 80% 精度 + 20% 速度；官方指引复杂题型至少 30 秒；单场 10–20 题为宜
  - 机制：官方 FAQ：连对 streak 不额外加分（旧版 +100~+500 连击分已取消，大量第三方攻略仍在引用旧规则）
  - 机制：计时范围 5 秒–4 分钟（Quiz / True or False 5s–4min；Type answer / Puzzle 20s–4min），常见默认 20 秒（部分新版 30 秒）
  - 备注：官方支持页抓取返回 403，公式、0.5 秒规则、streak FAQ 来自检索摘要；计时范围与滑块 80/20 经第三方转载的 CMU Kahoot 手册核实。
- **Quizizz / Wayground（Mastery Peak + Redemption Questions）**（https://help.wayground.com/support/solutions/articles/158000404926-host-an-assessment-quiz-in-mastery-peak-mode）：学生自控节奏的答题游戏，2025 年更名 Wayground；以掌握目标、错题重现和 Power-ups 为核心。
  - 机制：计时三档：允许超时继续（600 分 + 0–400 速度分）/ 超时锁定（对 600、超时 0）/ 关闭计时（对 600、错 0）；答错与超时恒为 0
  - 机制：Show answer 三档：OFF / Validate only（只判对错不给答案）/ ON；Mastery Peak 下 OFF 不可用
  - 机制：Redemption Questions：live 会话默认开启，课末至少重现 1 道错题，>15 题的场次可重现多道
  - 机制：Reattempts per question：1 / 2 / 3 / 无限（Homework 准确率模式）；掌握目标 80% / 90% / 100%
  - 机制：Mastery Peak：至少 10 题；答错后隔一段时间重现；多选/连线/排序等从第 3 次尝试起出现 Pass，单选不显示 Pass；达到目标后可继续冲到 100%
  - 机制：Power-ups：50-50、Immunity（多一次机会/不中断连击）、Streak Saver 等，只影响分数与排行榜，不改准确率报表
  - 备注：两份官方帮助页全文抓取核实。第三方称每题 600 基础分 + 0–400 速度分与连击倍率；官方页只给出计时三档的 600 与 0–400 分值。
- **Formative（教师可控的 Check Answer 重试）**（https://help.formative.com/en/articles/15073092-assign-an-activity-consolidated-experience）：形成性评价平台，教师逐项开关「何时给分、何时给正确答案、是否允许重试、能试几次」。
  - 机制：Return Scores 三档：Instantly / When closed / After student submits
  - 机制：Return Correct Answers 三档：Don't show answer / When closed / After student submits
  - 机制：Check Answer 只在 Return Scores = Instantly 且自动判分、无键盘输入的题（选择/多选）出现；Total Check Answer Attempts = Unlimited / 1 / 2 / 3，用完锁定并记录次数
  - 机制：整份活动重做最多 4 次，仅最新一次计分；Show Your Work 作答框留空会提示但不阻止提交，可手动调分并配滑杆
  - 机制：提交状态需先选 Keep visible 或 Allow edits，否则给分与给答案选项被锁
  - 备注：官方帮助页全文抓取核实。
- **Duolingo（错题课末重现 + 不扣血的复习经济学）**（https://blog.duolingo.com/duolingo-energy/）：语言学习游戏化标杆：错误不立刻逼重做，而是课末集中「Fix your mistakes」，并用错题本与间隔复习承接。
  - 机制：答错不即时重试：错题排到本课末尾重现；复习错题不消耗能量
  - 机制：旧 Hearts：每次答错扣 1 颗心（据 CNET/The Verge 为 5 颗/天），可练习、看广告、宝石或等待恢复
  - 机制：2025 改 Energy：每课耗一点，连续答对回能，约 1 天充满；官方理由：初学者 2 倍更可能在一课中途耗尽 hearts（The Verge 称满栏 25 格）
  - 机制：Practice Tab 提供 Mistakes / Words / Speak / Listen 专项复习；Explain My Answer 针对具体错因给解释
  - 机制：拼写题有单字符编辑容错（除非改成了另一个词）
  - 备注：Duolingo 官方博客全文抓取核实 hearts→energy 的动机与规则；5 颗心/25 格与「Fix your mistakes」细节来自检索摘要与二手报道；Explain My Answer 免费时间点各来源说法不一。
- **Moodle Quiz「Interactive with multiple tries」**（https://docs.moodle.org/405/en/Quiz_settings）：开源 LMS 的互动式多尝试答题模式，把提示、罚分、尝试次数与延迟重试做成了配置项。
  - 机制：交互式模式下默认允许 3 次尝试；次数不能减少，但给题目增加提示可以增加尝试次数
  - 机制：题目级可设 retry penalty；Each attempt builds on the last 让新尝试只保留上次答错的题
  - 机制：可设第 1→2 次及第 2 次之后的强制间隔（秒到周）；Allow redo within an attempt 可在次数用尽后重做（需手动加题且含提示）
  - 机制：Review 的 Immediately 窗口为提交后 2 分钟内；延时反馈用于模拟传统考试
  - 备注：官方文档站全文抓取核实。默认重试罚分数值未在该页给出（在题目编辑页设置）。
- **Grasple（2 次机会 + 50% 二次得分）**（https://help.grasple.com/en/articles/88132-upcoming-change-to-default-attempt-settings-for-questions）：数学/统计练习平台，2023-08-01 把练习默认从「3 次、第二次 0 分」改为「2 次、第二次 50%」。
  - 机制：Max attempts 3 → 2；Attempt 1 credit 100%，Attempt 2 credit 0% → 50%
  - 机制：官方理由：第三次往往无效，因为第二次和第一次拿到同样的反馈；第二次 0 分又让学生没有动力重试
  - 机制：答到错误终态时给出正确答案与详细解答
  - 机制：只改练习部分，形成性/总结性测试不动；教师可逐题覆盖默认值
  - 备注：官方帮助中心全文抓取，数值明确。
- **ASSISTments / Andes 的提示序列与 bottom-out hint 研究**（http://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2008/Trying%20to%20Reduce%20Bottom%20Out%20Hinting.pdf）：按需提示一路给到「bottom-out hint」（直接说答案）的智能导师系统，是提示阶梯最扎实的实证来源。
  - 机制：ASSISTments 每题若干条提示，最后一条直接给出答案；学生可不断点 Request Help 直到看答案
  - 机制：2008 RCT（320 名学生、>37,000 行）：把按钮改成 Show me hint N of M / Show me the last hint，反而显著增加 bottom-out hinting（交互项 0.310，p<0.0002）
  - 机制：Andes 2010：拿到高层提示后，高 gaming 学生仅 18% 尝试作答、82% 继续要提示，低 gaming 学生 43%；拿到 bottom-out 提示后两组约 97% 输入、约 90% 正确
  - 机制：2025「Revisiting the Hint Button」999 名 K–12 学生：提前点提示、浅读提示稳定预测更低学习增益，10–40% 学生至少间歇性 gaming
  - 备注：2008 论文 PDF 用 pdftotext 提取核实；2010 与 2025 论文抓取 403，数字来自检索摘要。
- **IF-AT / 两阶段考试（answer-until-correct 部分分）**（https://cwsei.ubc.ca/sites/default/files/cwsei/outcomes/EOY/Maxwell-etal_2-stage-review_CWSEI-EOY2015.pdf）：刮刮卡即时反馈答题卡（Epstein 1997）：刮错可再刮，按尝试次数拿递减部分分。
  - 机制：典型部分分 4 / 2 / 1（第 1 次 100%、第 2 次 50%、第 3 次 25%）
  - 机制：UBC CWSEI 两阶段法：个人先答，再小组用 IF-AT 重答，组内即时获得纠正性同伴反馈
  - 机制：Walker & Robinson (2023) 复现：重复作答（测两次 > 测一次）有学习效应，但小组测试本身不明显优于个人测试
  - 备注：来自检索摘要与两阶段测试综述；非官方文档。

## 四、节奏与数值经验

### 学习科学证据与效果边界（互动题型与反馈机制）

- **单次互动闭环时长（10 秒级）**：每个可操作闭环 ≤10 秒：读题 3–5 秒 + 作答 3–5 秒 + 反馈 1.5–2 秒；每 2–3 页（或每 2–3 分钟内容）至少 1 个可操作节点；题目 ≤2 行、选项 ≤4 个。无操作 15 秒给提示、20 秒后高亮引导。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://osf.io/kynez/download/?format=pdf , https://educationgroup.mit.edu/HHMIEducationGroup/wp-content/uploads/2011/02/VanLehnPresentationSlides.pdf）
- **反馈延迟的视觉阈值**：0.1 s（100 ms）内显示按下/选中态（感知即时）；判题结果 100–300 ms 出现；超过 1 s 需「正在处理」提示；超过 10 s 需可中断的进度条。动画/反馈必须按真实时钟定时，避免快机器上「一帧闪过」。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/）
- **反馈内容强度阶梯（三级）**：第 1 次错：仅给 hint / 排除歧义项（KCR 级）；第 2 次错：给 explanation 完整解析（elaborated 级）；第 3 次错：揭示正确答案 + 对比/变式。证据：KR 0.05（n.s.）→ KCR 0.32 → EF 0.49；reinforcement 0.24 → corrective 0.46 → high-information 0.99。（来源：https://research.utwente.nl/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/ , https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2019.03087/full）
- **允许尝试次数与重试策略**：默认 2–3 次机会：第 1 次即时反馈 + 提示，第 2 次解释 + 可重试，第 3 次揭示。Answer-until-correct 需配合 hint/解析（EF 在回忆后测优于纯 AUC）；反复失败要给出「可解」信号，避免挫败。（来源：https://eric.ed.gov/?id=EJ1464455 , https://onlinelibrary.wiley.com/doi/full/10.1111%2fjcal.13112 , https://pubs.rsc.org/en/content/articlehtml/2024/rp/d4rp00077c）
- **反馈时机策略**：默认题目级即时反馈（低阶/技能题）；高阶迁移题用「章末延时汇总」。比例建议 80% 即时 + 20% 延时；不要把即时或延时当作提分主杠杆（全样本 g=0.03）。（来源：https://eric.ed.gov/?id=EJ1504374 , https://research.utwente.nl/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/）
- **难度与目标错误率**：目标正确率 75–85%（错误率 15–20%，10–25% 为平坦区）；连续 <60% 正确自动降级到带脚手架/例题页；连续 >90% 正确升级难度或改开放生成题。避免初始测验正确率 ≤50% 的硬题（g=0.03），也不要 >75% 阈值的送分题。（来源：https://www.nature.com/articles/s41467-019-12552-4 , https://journals.sagepub.com/doi/10.3102/00346543211019105 , https://journals.sagepub.com/stoken/default+domain/2zDBx3PQvejuAHyIy2zh/full）
- **题量与课堂频率**：45 分钟课时：4–6 次「10 秒互动」（每 8–10 分钟 1 次）+ 1 次章末 3–5 题低风险小测；单元内分散 3 次低风险测验（13–25% 增益）；考前设一次复习小测；同一题不要反复重测超过 2 次。（来源：https://awspntest.apa.org/record/2011-03466-001 , https://pubmed.ncbi.nlm.nih.gov/16719566/）
- **题型配比（按 ICAP 层级）**：Passive : Active : Constructive : Interactive 建议 ≈ 2 : 4 : 3 : 1（每 3 个互动至少 1 个生成型）；混合题型优先（mixed 0.80 > MCQ 0.70 > 简答 0.48）；线索回忆/生成型优于再认（0.61 vs 0.29）；每套模板至少含 1 道填空/配对/排序/解释题。（来源：https://journals.sagepub.com/stoken/default+domain/2zDBx3PQvejuAHyIy2zh/full , https://eric.ed.gov/?id=EJ1186664 , https://pubmed.ncbi.nlm.nih.gov/17645161/）
- **提示与脚手架强度（先验知识）**：低先验：例题 + 提示 + 渐隐（前 2 题给完整提示，第 3 题给部分提示，第 4 题独立）；高先验：直接挑战，做后看解析。低先验 d=+0.505、高先验 d=−0.428；不确定时偏向多给支持。提示必须「按需触发」而非始终显示。（来源：https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/j.learninstruc.2025.102142?fields=title,abstract,year,venue,citationCount , https://educationgroup.mit.edu/HHMIEducationGroup/wp-content/uploads/2011/02/VanLehnPresentationSlides.pdf）
- **动画与多媒体（反诱人细节）**：单屏 1 个主运动、反馈动画 150–400 ms、每屏正文 ≤40–60 字；移除与知识点无关的彩带/粒子/音效（移除诱人细节 g=1.00）；信号化高亮保留（0.24–0.38）；分段（0.19–0.36）与动画本身（0.26 n.s.）不是稳定增益，不要指望靠它提分。（来源：https://www.sciencedirect.com/science/article/pii/S1747938X25000673）
- **游戏化元素强度**：优先信息性反馈：连击计数、掌握度进度、个人最佳、关卡解锁；避免公开排行榜、扣分与实物奖励。预期认知 g≈0.49、动机 0.36、行为 0.25；若做排名只做匿名班级内「进步名次」。（来源：https://eric.ed.gov/?id=EJ1245270 , https://dl.acm.org/doi/10.1016/j.compedu.2014.08.019 , https://link.springer.com/article/10.1007/s11423-023-10337-7）
- **投影课堂互动节奏**：一轮 2–3 分钟：读题 10–20 秒 → 首次投票 → 同伴讨论 60–90 秒 → 二次投票 10 秒 → 揭示 + 讲解 30–60 秒；clicker/ARS 认知 g=0.47，收益来自反馈与同伴讨论，单点一下看答案收益有限。（来源：https://www.sciencedirect.com/science/article/pii/S1747938X15000500 , https://api.semanticscholar.org/graph/v1/paper/DOI:10.1080/10447318.2023.2228526?fields=title,abstract,year,venue,citationCount）
- **复习间隔（导出后离线复现）**：首次 24 h 后复现；后续 3 天、7 天、14 天；间隔取期望保持期的 10–20%（1 周后测 → 约 1 天；6 个月 → 约 21 天）；按半衰期模型可动态调整，错题优先。（来源：https://blog.duolingo.com/how-we-learn-how-you-learn/ , https://2016.aclweb.org/files/p16-1-2016.pdf , https://pubmed.ncbi.nlm.nih.gov/16719566/）
- **交互粒度（步骤级判定）**：每完成一个子步骤即判定（step-level），不要只判最终答案；step-based 0.76 vs answer-based 0.31，交互粒度达到步骤级即触顶，不必做到子步骤/人工级。（来源：https://educationgroup.mit.edu/HHMIEducationGroup/wp-content/uploads/2011/02/VanLehnPresentationSlides.pdf）

### 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环）

- **10 秒闭环时间盒（单关）**：0–2 s 读题（题干 ≤20 字 + 1 个行动动词 + 1 个小示例）；2–5 s 操作（≤3 次点选或 1 次拖拽）；5 s 判定（≤100 ms 首帧反馈 + 300–600 ms 收束）；6–9 s 容错（1 句线索 + 最多 3 次尝试，分数 100/70/40/0）；9–10 s 进展（进度段 +1，0.2–0.4 s 过渡进下一关）。1 页 3–5 关，总时长 45–60 s。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md , https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982 , https://www.mdpi.com/2076-3417/16/23/11954/pdf）
- **反馈时间预算与动效分档**：操作释放后 ≤100 ms 出现首个反馈信号（描边变色/短音/微震/飘字）；整段反馈 300–600 ms 收束且不阻塞下一次点击；普通正确用 6 粒子 + 0.18 s 弹性回归（overshoot 5–10%）；只有通关/5 连对用 0.10–0.12 s hit-stop 与 20–30 粒子；震动位移 ≤12 px、旋转 ≤0.1 rad、trauma 0.15/0.4/0.8 三档；提供 prefers-reduced-motion 与「减少震动/减少闪烁」降级。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md）
- **触控与投影目标尺寸（1920×1080 画布）**：播放器按 min(宽/1920, 高/1080) 等比缩放，故不能只看画布像素：普通可点目标 ≥36×36 设计 px（1280 宽窗口时仍 ≥24 CSS px），主按钮/选项 ≥68×68 设计 px（≈44 CSS px@1280），排序行高 ≥64 设计 px；拖拽物与目标间留 ≥12 设计 px 间隙，触摸拖拽周围留 ≥1 cm 空白；排序必须同时提供「上移/下移」按钮或点选放置；拖拽落点用磁性吸附扩大 12–16 设计 px。（来源：https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html , https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html , https://www.nngroup.com/articles/drag-drop/）
- **课堂大屏字号与视距**：按 86 寸屏（约 1.9 m 宽）估算：正文 28–32 pt、75 寸 32–36 pt、65 寸 36–40 pt；后排最远视距约 6×画面高度（86 寸 ≈6.4 m、75 寸 ≈5.6 m、65 寸 ≈4.9 m）；首排 ≥2 m，每加一排 +0.85 m；公式/上下标等效字号仅普通字 60–70%，可读距离再减约 1/3，需单独放大或上移；65/75/86 寸分别按 ≤15/≤25/≤35 人估。（来源：https://www.benq.com/zh-tw/education/edtech-blog/classroom-display-size-guide.html）
- **每关/每页题量与选项设计**：1 关 = 1 个操作 + 1–3 个判断点；1 页 = 3–5 关；配对 4–6 对、排序 5–7 项、填空 3–5 空、选择题 3–4 项（1 正确 + 2–3 个源自误区的干扰项）；首屏最多 6–10 个可操作项，超出则分屏；分段粒度 8–10 s/段；探究页先留约 5 分钟自由探索再给任务；学案 ≤4 页、约 3 个学习目标。（来源：https://seriousfactory.com/blog/en/drag-drop-blocks-in-vts-editor-boost-active-learning/ , https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982 , https://www.physport.org/fti/recommendations/Entry.cfm?ID=93339 , https://www.teachwire.net/teaching-resources/hinge-questions-teaching/）
- **尝试次数、提示台阶与计分**：最多 3 次尝试：第 1 次 100 分、第 2 次 70 分、第 3 次 40 分、第 3 次后揭示答案得 0 分（可参考 [1, 0.5, 0.1, 0]）；提示 3 级：L1 概念线索（高亮线索区/给规则，失败 1 次后开放）、L2 缩小范围（排除 1 个干扰项/给第一步，失败 2 次后开放）、L3 示范步骤（由「查看解析」主动触发）；每条提示至少停留 2–3 s 才可继续或采用动画展开，避免 68% 的 ≤1 s 划走；进度不因错误清零。（来源：https://learnlab.org/uploads/mypslc/publications/alevenhelpseeking2004-final.pdf , https://www.mdpi.com/2076-3417/16/23/11954/pdf , https://www.utwente.nl/en/learning-teaching/expertise/teaching-and-supervising/2_general_teaching/manual-if-at-1.pdf , https://www.nature.com/articles/s41599-024-03983-6 , https://bpspubs.onlinelibrary.wiley.com/doi/10.1002/bcp.70302?af=R）
- **课堂无终端节奏**：每题给 3–5 s 思考等待（高阶层问题可到约 10 s），讨论题 1–2 分钟；教师读取手势/白板答案 ≤30 s；每 20–30 分钟 1 次 hinge 检查点；新授阶段 OTR 4–6 次/分钟（目标超过 80% 正确）、复习 8–12 次/分钟（90%）；全班手势统一「手贴胸口」避免前排泄题；教师用 A/B/C/D 键或大按钮代点共识；去掉自动失败倒计时，只保留可暂停的「讨论计时器」。（来源：https://www.teachwire.net/teaching-resources/hinge-questions-teaching/ , https://www.sixthformcolleges.org/1412/blog-6/post/174/hinge-questions-what-are-they-and-what-impact-do-they-have?lowvis&highvis , https://onlinelibrary.wiley.com/doi/abs/10.1002/tea.3660110202 , https://pbismissouri.org/wp-content/uploads/2024/09/6.-MO-SW-PBS-TT-OTRs-2023.pdf , https://arc.educationapps.vic.gov.au/learning/sites/evidence-to-action/12148/Beyond-raised-hands-hearing-from-every-student , https://kahoot.com/schools/unplugged-experiences/）
- **进度与连击**：进度条分 3–5 段并显示「第 2/4 关」，首段可预点亮（endowed progress；12 格先送 2 格可令中位完成时间从 15 天降到 10 天）；错误不改进度；3 连对出一次小 tick + 数字跳动，5 连对/通关出一次大庆祝（≤600 ms，可跳过）；进度条速度前期快、后期稳，避免落后于用户预期；每关结束给「错题重做」入口且不扣分。（来源：https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration , https://irrationallabs.com/blog/knowledge-cuts-both-ways-when-progress-bars-backfire/ , https://blog.duolingo.com/duolingo-energy/）
- **连线配对（matching）**：默认 mode:'click'：先点左卡（高亮、其余左卡变淡）再点右卡即时连线；练习模式每连对 1 对即绿线锁定 + 短音，错误连线 120 ms 闪红后自动弹开并给 1 句线索；每页 4–6 对；挑战模式统一检查并给部分分；拖拽模式为可选，要加磁性吸附（有效落点比视觉大 12–16 设计 px）、落点高亮与点击替代。（来源：https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html , https://www.leibniz-ipn.de/de/forschen/publikationen/leveraging-process-data-to-investigate-the-interplay-between-response-formats-and-cognitive-processes-in-digital-assessment-and-learning-environments?show_navhelper=1 , https://www.nngroup.com/articles/drag-drop/）
- **排序（sortable）**：5–7 项、每行 ≥64 设计 px；拖拽时被拖项中心越过邻项边缘才换位；必须同时提供「上移/下移」按钮（≥44×44 设计 px）或「点选后点目标位置」；检查失败不要整题判错，只高亮第一处相邻逆序并给 1 句线索，让学习者只改 1 处再查；重排动画 100–150 ms；键盘方向键 + 空格可操作。（来源：https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html , https://www.nngroup.com/articles/drag-drop/ , https://www.leibniz-ipn.de/de/forschen/publikationen/leveraging-process-data-to-investigate-the-interplay-between-response-formats-and-cognitive-processes-in-digital-assessment-and-learning-environments?show_navhelper=1）
- **填空（fillBlank）与课堂输入**：3–5 空；每空单一短答案并做同义/拼写容错（去空格、全半角、大小写）；不照搬原文整句、各空相互独立；课堂模式默认「词卡点选填空」（点词卡飞入空位，含 1–2 个干扰词），自主模式再启用键盘输入；提交后逐空标绿/红并给 1 句线索，完整解析折叠展示；半开放题首反馈只给正确答案 + 一句线索，避免长篇说明打断 10 秒节奏。（来源：https://public-pages-files-2025.frontiersin.org/journals/education/articles/10.3389/feduc.2025.1654809/pdf , https://pubs.rsc.org/rp/article/25/4/1018/868623/Optimizing-testing-feedback-in-introductory , https://www.utwente.nl/en/learning-teaching/expertise/teaching-and-supervising/2_general_teaching/manual-if-at-1.pdf）
- **滑块探究（slider）与步骤条（stepper）**：滑块提供「探索」与「挑战」两模式：探索模式实时联动图形/读数，点击轨道任意处可跳值；挑战模式给目标区间（如「把像距调到 15–20 cm」），进入区间即完成，误差条显示差距，提示用趋势箭头而非直接给值；轨道高 ≥44 设计 px。步骤条 4–6 步，可设「预测下一步」：给出 3–4 个候选下一步，点对推进、点错 120 ms 抖动重试；演示模式每步 8–10 s、用户点继续才前进。（来源：https://phet.colorado.edu/en/about , https://www.physport.org/fti/recommendations/Entry.cfm?ID=93339 , https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html , https://www.cambridge.org/core/books/abs/multimedia-learning/segmenting-principle/37240877DDA0362355ADB39936027982）

### 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制）

- **单情境规模与时长**：默认 3–4 个决策点（上限 5），每点 2–3 个选项（上限 4），3–5 个结局（至少 1 个最佳、1 个部分成功、1 个失败+辅导），总节点 12–20；课堂投影版 3–5 分钟，自主学习版 5–15 分钟（典型 10 分钟）。（来源：https://www.qmul.ac.uk/technology-enhanced-learning-team/telt-magazine/items/h5p-branching-scenario---choose-your-own-adventure.html , https://www.devlinpeck.com/content/scenario-based-learning , https://www.commlabindia.com/blog/scenario-based-learning-branching-articulate-storyline , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://christytuckerlearning.com/how-long-should-a-branching-scenario-be/ , https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf）
- **分支拓扑与收敛**：默认采用 branch-and-bottleneck：每 1–2 个决策后设置汇聚点；同一路径连续分支深度 ≤3，避免纯 Time Cave（3 决策 = 40 屏，4 决策 = 121 屏）；若做 3 选项 × 3 层必须为 27 条路径准备反馈（COMET 做法），不要做 4×4；差异优先用状态变量承载而不是复制节点。结局数上限建议 5（纯树 ≤8）。（来源：https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf , https://heterogenoustasks.wordpress.com/2015/01/26/standard-patterns-in-choice-based-games/ , https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://www.devlinpeck.com/content/scenario-based-learning , https://www.qmul.ac.uk/technology-enhanced-learning-team/telt-magazine/items/h5p-branching-scenario---choose-your-own-adventure.html）
- **选项数量与文案**：每点 2–3 个选项，全部写成“合理的人会选的”；选项保持同一行数、彼此长度差 ≤20–30%（每个 ≤16–20 个汉字）；不要出现「以上都对/都不对」或一眼错的陪衬项；每个错误选项对应一个真实误区（SME 访谈或历史错题）。测评研究口径：3 个选项为最优（Rodriguez 2005 对 80 年研究的元分析，来自检索摘要）。（来源：https://myeducationportfolio.unsw.edu.au/evidence/tip-writing-effective-multiplechoice-questions , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://www.devlinpeck.com/content/scenario-based-learning）
- **10 秒决策闭环时间预算**：≤100ms 给出按压反馈；≤300ms 出现第一行后果；1.5–2.5s 后果卡呈现完毕（可点击跳过）；240–320ms 状态条缓动完成；≤2s 出现「继续 / 回退一步」；单次决策 8–15s；整情境 3–4 决策约 1.5–3 分钟。反馈文案阅读量控制在 1–3 行、60 字以内。（来源：https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf）
- **重试阈值与反馈分层**：同一决策点：第 1 次错 → 自然后果（角色反应/环境变化，不判对错，1.5–2.5s）；第 2 次错 → 追加角色提示或线索（nudge，0.8–1.5s）；第 3 次 → 纠正式反馈（为什么错 + 下次怎么做）并推进。允许连续 2–3 次错再触发重启；每 3 个正确决策设一个检查点；长情境只提供「回退一步」，终局才同时给「回退一步 / 重新开始」。（来源：https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://www.saskoer.ca/branchingscenarios/chapter/considerations-for-feedback/ , https://christytuckerlearning.com/dont-restart-scenario-based-learning-go-back/ , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios）
- **状态变量与结局判定**：固定 2–3 条可见状态条（如 时间 0–100、安全 0–100、信任 0–100），初值 50 或 60；单次变动 ±5–±20；用 clamp 限制 0–100；结局按多条状态综合判定（如 安全 ≥60 且 时间 ≥30 → 成功；30–59 → 部分成功；<30 → 失败 + 辅导），不要只看最后一题；变量统一前缀（如 fire_time、fire_safety）并在 project.variables 声明初值。（来源：https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://www.commlabindia.com/blog/scenario-based-learning-branching-articulate-storyline , https://www.articulatesupport.com/article/Storyline-360-Working-with-Variables , https://docs.klhubs.com/docs/tutorials/composite/branching-scenario/）
- **后果反馈文案与时长**：采用「后果优先」三行式：① 发生了什么（≤30 字，角色/画面反应）；② 为什么重要（≤40 字，原则或标准）；③ 下次可以怎么做（≤30 字，可操作）。单条反馈阅读 2–4 秒、可点击跳过；不要出现「错误，请重试」这类抽象反馈；错误音用中性或柔和音，不用刺耳蜂鸣。（来源：https://www.commlabindia.com/blog/scenario-based-learning-branching-articulate-storyline , https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf , https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://www.saskoer.ca/branchingscenarios/chapter/considerations-for-feedback/）
- **重玩、结局图鉴与状态快照**：终局页提供「回退一步」和「重新开始」双按钮，并显示「已发现 2/4 个结局」；重玩时恢复开局变量快照与各决策点尝试次数；记录路径日志（如 path = 'A>B>A'）用于复盘；结局图鉴保存在本地（localStorage），刷新后可续看。（来源：https://christytuckerlearning.com/dont-restart-scenario-based-learning-go-back/ , https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf , https://parenting.cwgv.com.tw/event/ODBS/assets/pdf/parentAndteacher.pdf , https://www.ht-sd.org/uploaded/District/Schools/HMS/Grade_8/D'Ambrosio/MISSIONUStips-cheatsheet.pdf）
- **编写与实现成本**：课堂模板化后，每个 3–4 决策、静态图文的分支情境目标 2–6 人时（含文案与校验）；行业口径 3–5 决策短分支情境约 40–80 小时、10 分钟 75 张幻灯片约 60 小时、45 分钟约 300–400 小时、每决策点约 8–25 小时（vendor 口径，来自检索摘要，作上限参考）。先写理想路径 + 2 条误区路径，复用内容节点，不复制整页。（来源：https://christytuckerlearning.com/how-long-should-a-branching-scenario-be/ , https://elearningsolutionslab.com/scenario-based-elearning/ , https://christytuckerlearning.com/wp-content/uploads/2022/04/P07_Tucker_Fast_Tracking_Your_Branching_Scenarios_Workbook.pdf）
- **课堂 40 分钟编排**：建议 40 分钟课：情境 5–10 分钟（全班一局或小组一局）→ 复盘 10–15 分钟（展示决策路径、对比示范路径、提问「你为什么左转」）→ 迁移 5–10 分钟（新情境或书面决策）；或采用 Mission US 式分段：12–20 分钟一段，分课时完成；教师可开启讲师模式隐藏计分、由教师控制分支。（来源：https://colabyard.co.uk/blog/teaching-decision-making-with-branching-scenarios , https://www.ht-sd.org/uploaded/District/Schools/HMS/Grade_8/D'Ambrosio/MISSIONUStips-cheatsheet.pdf , https://tailboard.org/training/）
- **可访问性与键盘操作**：选项为真实按钮语义（Tab 可达、1/2/3 快捷键、Enter 确认；换页后焦点移到标题）；可点区域 ≥44px；文本与激活态对比度 ≥4.5:1；不自动播放视频、不自动推进；自动推进可暂停；提供 prefers-reduced-motion 降级；图片选项配等价文字；读屏顺序为「情境 → 选项 → 后果 → 下一步」。（来源：https://barrierefreiheit-nrw.tu-dortmund.de/testen-erproben/barrierefreiheits-usability-tests/testergebnisse/h5p/branching-scenario/ , https://commons.libretexts.org/insight/accessibility-guide-for-h5p-branching-scenario）
- **数据埋点与课堂看板**：每次选择记录 {sessionId, attempt, nodeId, optionId, timeMs, stateSnapshot, path}，本地保存并在复盘页汇总为路径分布表/桑基图（按路径计数）、最常错选项 Top 3、平均决策用时；教师可导出 JSON/CSV；SCORM 模式只回传完成与总分，细粒度路径留本地。（来源：https://upscend.com/blogs/how-to-integrate-branching-scenarios-into-your-lms , https://etrp.wmo.int/pluginfile.php/69447/mod_resource/content/1/ETR-27-Volume-IV_en_%281%29_1.pdf）

### 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环）

- **热点命中区与可访问性**：下限：WCAG 2.5.8 的 24×24 CSS px；重要控件/触控目标 44×44（2.5.5）。在 1920×1080 设计画布上把目标热点本体放大到 ≥72×72 设计像素、命中区外扩至 ≥88–96，标签胶囊也纳入点击区，相邻热点中心距 ≥24 CSS px。现状：默认热点 56×56、模板多为 48×48，命中区仅节点外扩 10px（68×68，1280 投影约 45px），可见圆点直径仅约 20 设计像素；建议编辑器对 <64 设计像素给出警告。（来源：https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum , https://uviclibraries.github.io/h5p/hotspots.html , https://klickpunktschule.bycs.de/beitrag/h5p-inhaltstyp-find-the-hotspot）
- **单页目标数、谜题结构与分支**：10 分钟小活动：单页 3–7 个目标热点 + 0–1 个错误区；10 分钟游戏建议 4–6 个「房间/关」；结构优先 2–3 条并行路径汇入 1 个元谜题（调查：路径式 45%、顺序式 37%、开放 13%）；微密室常用 3–5 个谜题 → 3–4 位密码。（来源：https://scottnicholson.com/pubs/stateofescape.pdf , https://engageslide.com/blogs/classroom-escape-room-game , https://www.teacherspayteachers.com/Product/Micro-Escape-Rooms-in-a-Box-5-Ten-Minute-Challenges-Printable-PDF-TpT-Easel-14414481 , https://teachsimple.com/product/6th-grade-math-spiral-review-escape-room-week-2-day-4）
- **点击 → 反馈时序预算**：设计目标：点击后 ≤100ms 出现首个确认（按压态/音头；此为设计目标而非资料数值）；提示气泡沿用现有 170ms easeOutCubic；发现 pop 180–260ms；环形扩散 300ms；大庆祝 600–800ms 可跳过；hit-stop 中等 40–60ms、大事件 100–150ms，总冻结 <150ms 并缓冲输入；不要用 >400ms 的不可跳过阻塞。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md , https://phet.colorado.edu/en/about）
- **粒子、震屏与闪光分级**：小反馈 trauma 0.10–0.20 / 0–4 粒子；中等发现 0.30–0.50 / 6–12 粒子；全部完成或解锁 0.70–1.00 / 20–40 粒子 + 1.05–1.10 轻缩放；震屏振幅 = trauma²×strength、衰减 1.2/s；闪光 ≤3 次/秒；提供震动/闪光/镜头运动开关，全关并静音时结果仍可读。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md）
- **渐进提示节奏与次数**：建议三阶：25s 无有效操作或 3 次误点 → 目标区光晕；40s → 一句方位/属性线索；60s → 高亮并展开核心线索；免费、不扣分、随时可点「求助」，记录 hintCount 与触发时刻。对照数据：提示策略 42% 可请求、23% 场控主动、23% 限 2–3 次、3% 不给；EscapED 强调线索/提示必须可用且不破坏沉浸。（来源：https://scottnicholson.com/pubs/stateofescape.pdf , https://pure.coventry.ac.uk/ws/portalfiles/portal/11916604/escapedcomb.pdf , https://www.positioniseverything.net/hidden-object-game-rules-how-hints-timers-and-penalties-really-work/）
- **计时器与压力档**：默认探索模式无倒计时、不扣分、无限重试；挑战模式可选可见倒计时 60–180 秒/页（或 5–10 分钟/活动），剩 20% 时变色+轻提示音，归零进入「时间到·重试/看解析」而非失败页。不要隐藏计时（儿童研究：隐形计时比可见计时表现更差，可见计时降焦虑）。46 人数字密室倒计时研究未见压力/成绩差异；计分竞速问答把主观压力从 2.33 提到 3.61。（来源：https://pubmed.ncbi.nlm.nih.gov/41440149/ , https://dante.univ-tlse2.fr/s/fr/item/42957 , https://www.zenodo.org/records/22068970 , https://naavik.co/deep-dives/junes-journey-hidden-object-game/）
- **挑战模式连击窗口**：仅在挑战模式启用：间隔 ≤5–8 秒的连续发现连击 +1，上限 ×5，超时清零；探索模式关闭连击与计分。参照 June's Journey 以约 10 个物件的稳定发现维持连击条，以及寻物手游「5 秒内连续发现最高 ×5」（检索摘要）。（来源：https://naavik.co/deep-dives/junes-journey-hidden-object-game/ , https://rocketgames.app/games/hidden-objects/）
- **10–12 分钟课堂活动分段**：情境 60–90 秒 → 自由探索 3 分钟（无计时无扣分）→ 分享 1–2 分钟（说出 3 条发现）→ 挑战 2–3 分钟（5 个目标，可选计时）→ 复盘 60–90 秒。参照 PhET 数学指南（自由探索 3–8 分钟、分享 5–8 分钟、小组 2–4 人、学案约 2 页）、PhysPort（先约 5 分钟自由探索）、EngageSlide（10 分钟默认 + 5 分钟讲评）、ACS 数字密室（10–15 分钟 debrief）。（来源：https://phet.colorado.edu/files/guides/Activity_Design_Guidelines_for_Math_en.pdf , https://www.physport.org/recommendations/Entry.cfm?ID=93339 , https://engageslide.com/blogs/classroom-escape-room-game , https://pubs.acs.org/doi/10.1021/acs.jchemed.4c00149）
- **部分正确信号与重试次数**：一次提交回传「错 N 处/哪一组接近」；连错 3 次冻结 1.5 秒并给 1 条定位提示，不直接给答案；大任务拆 2–3 个子谜题。参照 Golden Idol 的「只剩两处不对」与场景子谜题——它改善了受挫，但也降低难度与时长，建议按难度档位开关。（来源：https://www.gamedeveloper.com/design/case-of-the-golden-idol）
- **互动密度与热点停留窗口**：线性讲解/视频每 3–6 分钟 1 个互动，放在概念边界处，不在讲解中途打断（约 6 分钟后参与度骤降，检索摘要）；若做定时热点，可见窗口约 10 秒、间隔 10–35 秒（交互电影 8 热点）；静态课件热点不设消失，改用常驻 + 约 1.9 秒周期的脉冲（与现实现一致）。（来源：https://raw.githubusercontent.com/Learning-Design-Alliance/learning-wiki/997e0148a53cfa65c539eaef022a222774e07055/strategies/interactive-video-quizzing.md , https://www.biointeractive.org/professional-learning/educator-voices/evidence-informed-tips-using-interactive-video-builder-tool , https://publishing-house.nbu.bg/download/digit-asc-vol-6-2023.pdf）
- **外链与延伸阅读**：主内容与反馈留在画布内：交互电影中仅 8/82（约 9.8%）点击了外部「了解更多」；延伸内容用内嵌抽屉、flipCard 或下一页；离线导出 HTML 自包含，不依赖联网资源。（来源：https://publishing-house.nbu.bg/download/digit-asc-vol-6-2023.pdf）
- **分组、角色轮换与注意力时长**：小组 2–4 人（PhET）；每 3–5 分钟轮换角色（操作员/记录员/预测员/报告员）；单站探索控制在 10–15 分钟以内——研究表明竖直小屏前约 15 分钟（前 3 组操作）后旁观者注意力下降；整班长时间沉浸的前提是给观察者明确任务并轮流。（来源：https://phet.colorado.edu/files/guides/Activity_Design_Guidelines_for_Math_en.pdf , https://repository.isls.org//bitstream/1/961/1/1199-1208.pdf , https://scottnicholson.com/pubs/stateofescape.pdf）
- **错误区/干扰项比例与反馈**：每页错误热点 ≤ 正确目标的 1:1，建议 0–2 个；每个错误区必须有针对典型误区的解释性反馈；无反馈的可点装饰一律移除。依据：约一半密室使用红鲱鱼、一半避免；玩家会把任何装饰当线索；假可供性是头号抱怨。（来源：https://scottnicholson.com/pubs/stateofescape.pdf , https://www.gamedeveloper.com/design/-quot-i-can-t-see-what-i-have-to-do-quot---guiding-player-interactions-in-escape-room-games , https://klickpunktschule.bycs.de/beitrag/h5p-inhaltstyp-find-the-hotspot）
- **课堂屏幕缩放换算**：以 1920×1080 设计画布为基准：1280×720 投影缩放 0.667、1366×768 缩放 0.711。44 CSS px 的触控目标对应约 62–66 设计像素；考虑到远距离与脉冲环细线，建议可见目标 ≥72、命中区 ≥88–96 设计像素。（来源：https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum）

### 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现）

- **判定与反馈时序预算（10 秒闭环）**：按下态 0–80ms（pointerdown 立即触发，缩放 0.96–0.97）；本地判定同步 ≤50ms；结果首帧 ≤100ms（对齐 Nielsen 0.1s「即时感」）；正确 pop 180–250ms；错误抖动 200–250ms（±6–8px，3 次）；判定后输入锁 300ms 防止双击；单题闭环 8–15s（读题 2–4s + 操作 2–4s + 反馈 0.3–0.8s + 解析/下一题 1–3s）；每页 1–3 个可判分活动，超过 3 个拆页；一轮 3–5 题 30–60s。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://pixijs.download/release/docs/events.html.md , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md）
- **尝试次数、罚分与揭示答案**：attempts：quizChoice/fillBlank/slider/stepper 默认 2（范围 1–5）；matching/sortable 默认 3；hotspot 探索不设失败次数。得分 = base × max(minScoreFraction, 1 − retryPenalty × wrongAttempts)，retryPenalty=0.25、minScoreFraction=0.25：base=100 时首对 100、第二对 75、第三对 50、下限 25。revealAfter 默认 2（第 2 次错后揭示）或作者点「查看答案」（score 封顶 50%、失 3★）。passScore 80；掌握（mastery）可另设连续答对 2–3 题（NBER 用 3），不替代分数。参考 Moodle 公式 fraction − penalty×N（floor 0）与尝试数 = hints+1（最少 3）。（来源：https://docs.moodle.org/en/Question_behaviours , https://github.com/cmu-sei/moodle-qbehaviour_mojomatch , https://raw.githubusercontent.com/h5p/h5p-question-set/master/semantics.json , https://www.nber.org/system/files/working_papers/w35621/w35621.pdf）
- **三级提示阶梯（hints）**：L1（afterWrong=1）：方向/排除（如「先看分母是否相同」或排除 1 个错误选项），绝不出现答案；L2（afterWrong=2）：关键线索/公式/图示；L3（bottom-out）：直接给答案 + 解析，仅在次数用尽或点「查看答案」时出现，score 封顶 50%。每题 hints 1–3 条；hint 按钮常驻（首错前可点但扣 firstTryBonus）；记录 hintsUsed 并在 HUD 显示「提示 1/2」；同题 2 次尝试后仍卡住给 bottom-out，避免无限卡顿（OATutor/NBER 的 bottom-out 与「Help me get started」限流思路）。（来源：https://docs.moodle.org/en/Question_behaviours , https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json , https://dl.acm.org/doi/full/10.1145/3544548.3581574 , https://www.nber.org/system/files/working_papers/w35621/w35621.pdf）
- **得分、连击与星级**：默认正确率优先：base 100/题；首次答对 +25 firstTryBonus（展示分，不改正确率）；连击按题数而非时间窗：2 连起显示，3/5/10 连触发里程碑，表现倍率 ×1.25/×1.5/×2 仅作用于经验/奖励分，封顶 ×2；答错清零 combo，不扣分。星级按整页/整轮：3★ ≥95%、2★ ≥80%、1★ ≥60%、<60% 给 0★但允许重做；pass 80。速度分只在 challenge 预设启用（timer 20–30s，score=round((1−(t/T)/2)×100)，0.5s 内封顶，借鉴 Kahoot）；默认关闭（Kahoot Accuracy Mode 已取消速度奖励）。课堂不展示个人排名，只展示班级完成率/正确率。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://finance.yahoo.com/news/kahoot-launches-ai-powered-study-121000711.html , https://blog.duolingo.com/duolingo-energy/ , https://docs.tlic.cmu.ac.th/dlps/cmu-wayground/create-wayground/assign-wayground-setting.md）
- **反馈多通道配方（小/中/大三档）**：小（每题对/错）：正确 = 80ms 内状态变色 + 180–250ms scale 1→1.12→1 + 8–12 粒子 + 120–220ms 上行音；错误 = 200–250ms 抖动 ±6–8px + 1 个柔和下行音（150–250ms）+ 聚焦提示条，无全屏红闪。中（3/5/10 连、单页全对）：250–400ms 连击芯片 + 12–30 粒子 + 音高每级 +1 半音（封顶 +3）+ 300–500ms 提示音。大（章末/整轮结算）：600–900ms、40–60 粒子、1–2s 数字滚动 350–600ms；每页最多 1 次大反馈；同一音效 >10 次/分降音量/变调；任意 1 秒闪光 ≤3 次（WCAG 2.3.1）；reduced-motion 全部改即时文案/颜色（≤150ms 淡入），无位移与粒子。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://www.w3.org/TR/2022/CR-WCAG22-20220906/Overview.html , https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/919d72723c3bd2ea361118964da98b3a407c3775/skills/disciplines/game-feel/SKILL.md , https://www.jstage.jst.go.jp/article/jskeproceedings/3.1/0/3.1_419/_pdf/-char/ja）
- **页面题量、每轮结构与分支**：每页 1–3 个可判分活动；单页活动总时长 30–90s；一轮/一关 3–5 题 30–60s；每套教学模板先改 2–3 个活动（现有 20 套模板：quiz 72、fillBlank 39、matching 36、sortable 35、slider 30、stepper 31、hotspot 154、timer 38）。分支用 3 路结果（correct / wrong-retry / review）+ 1 路完成；条件读取运行时只读值 `_score`、`_combo`、`_completed`、`_stars`（现有 gt/gte/lt 已按数值比较）；完成条件：completedCount ≥ N 或 score ≥ passScore；错题回顾 2–3 题（Wayground Redemption 至少 1 题）；每课最多 1 次大结算。（来源：https://raw.githubusercontent.com/h5p/h5p-question-set/master/semantics.json , https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/ , https://docs.tlic.cmu.ac.th/dlps/cmu-wayground/create-wayground/assign-wayground-setting.md , https://www.nber.org/system/files/working_papers/w35621/w35621.pdf）
- **滑块探究的容差与温度带**：给 slider 增加 `target = { min, max, tolerance, mode }`：range 模式默认 tolerance = 量程的 5%（0–100 → ±5）；exact 模式 tolerance = step/2 或 0.05×量程。温度带：hot \|v−target\| ≤ tolerance（命中）、warm ≤ 3×tolerance（接近）、cold > 3×tolerance；判定在 pointerup（或 120ms 防抖）触发，不逐帧判；尝试 2 次；实时显示带文字/方向图标（「太低了 ↑」），不能只靠颜色；命中给 180–300ms + 6–12 粒子；保留 variableName 写数值；第 1 次未中给方向提示。PhET 依据：参数调整的即时因果反馈支持探索而非判对错。（来源：https://phet.colorado.edu/en/about , https://w3c.github.io/wcag/understanding/target-size-minimum.html , https://pixijs.download/release/docs/events.html.md）
- **热点探索与拖拽/指针命中**：hotspot 每页 5–8 个（现存模板共 154 个，poemMountainAutumn/fractionIntro 各 14 个建议拆页），全发现进度显示「3/6」，15–20s 无操作时对未发现热点闪 1.5s 提示（1 次后停），脉冲周期 2.4–4s；命中区 ≥48×48 设计像素（1920×1080），56px 视觉可挂 72–80px hitArea。指针目标 ≥24×24 CSS px（WCAG 2.5.8），重要控件 ≥44–48px，间距 ≥8px。拖拽：pointerdown 记录 + globalpointermove 移动 + pointerup 提交 + pointercancel 回弹；起拖阈值 4–6px；吸附 12–16px；同时提供单击替代（选中→目标、上移/下移、移到第 n 位）；matching 默认 click，sortable 必配按钮替代。（来源：https://raw.githubusercontent.com/w3c/wcag/refs/heads/main/understanding/22/dragging-movements.html , https://w3c.github.io/wcag/understanding/target-size-minimum.html , https://pixijs.download/release/docs/events.html.md）
- **HUD、结算面板与可持续时长**：HUD 用 player DOM 层（pointer-events:none，不随画布缩放）：得分（count-up 350–600ms）、连击芯片（2 连起出现，180–250ms pop，3/5/10 变色）、进度「已完成 4/8」（进度条预填 15–20%）；每页切换后 300ms 内更新，不遮挡底部控制条。结算面板：最后一次反馈后 +300ms 出现；星级逐个弹出 350ms/个；显示 得分 / 首次正确率 / 用时 / 提示次数 / 错题列表；按钮「复习错题 (n)」「再来一次」「关闭」；总时长 1–2s，可点按跳过；aria-live 播报摘要；自动翻页保持关闭。（来源：https://raw.githubusercontent.com/h5p/h5p-question-set/master/semantics.json , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://pixijs.download/release/docs/events.html.md）
- **低代码字段默认值与校验边界**：在 shared/types.ts 增可选 `gameplay`，defaults.ts 写题型默认值，validation.ts 逐字段 clamp：attempts 1–5（默认 2/3）、retryPenalty 0–1（0.25）、minScoreFraction 0–1（0.25）、revealAfter 0–5（2）、hints 最多 3 条（text ≤200 字、afterWrong 1–5、cost 0–1）、score.base 10–1000（100）、firstTryBonus 0–500（25）、timerSec 0–300（0）、combo.milestones 最多 3 个递增整数（[3,5,10]）、maxMultiplier 1–5（2）、stars.thresholds 3 个 0–100 递增（[60,80,95]）、passScore 0–100（80）、resetPolicy 三选一（keepBest）。预设 4 档：practice / challenge / explore / simulate。字段必须显式写入 normalizeNode，否则导入导出往返时会被剥离。（来源：https://raw.githubusercontent.com/h5p/h5p-multi-choice/master/semantics.json , https://raw.githubusercontent.com/h5p/h5p-blanks/master/semantics.json , https://docs.moodle.org/en/Question_behaviours , https://www.imsglobal.org/question/qtiv2p2p2/QTIv2p2p2-ASI-InformationModelv1p0/imsqtiv2p2p2_asi_v1p0_InfoModelv1p0.html）
- **导出体积与运行性能预算**：运行时基线约 845 KB raw / 242 KB gzip（04 轮记录）；本轮增量目标 ≤30 KB raw（≤8 KB gzip），不新增依赖；同时活跃反馈粒子 ≤60（小 8–12 / 中 12–30 / 大 40–60）并对象池复用；反馈层不加滤镜（必要时 ≤2 个且设 filterArea）；反馈+判定每帧 JS ≤2ms，整页帧时间 <8ms；导出仍是单文件、零外链；`npm run build:runtime` 后校验体积并在 +30KB 告警；旧项目（无 gameplay）打开后行为与当前一致。（来源：https://raw.githubusercontent.com/pixijs/pixijs/5c4943619f5151357f792c9275e9a897a36ee771/skills/pixijs/references/performance.md , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://www.w3.org/TR/2022/CR-WCAG22-20220906/Overview.html）

### 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型）

- **作答反馈延迟分层**：点击选项 → 选项变色/勾叉 + 短音效 ≤100ms（Nielsen 的「即时」阈值）；错因句 150–250ms 后淡入；解析默认折叠（点「为什么」展开），不要把 60 字以上解析与对错信号同时出现；反馈动效总长 ≤300ms。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/）
- **每题尝试次数与部分分**：默认 2 次：第 1 次答对 100%，第 2 次答对 50%；2 次用尽显示正确答案 + 解析并记入错题本。考试场景可设 1 次，练习场景可设 3 次并用 100% / 60% / 30%（参考 IF-AT 4/2/1）。不要无限重试。Moodle 默认 3 次，Grasple 已改为 2 次 + 50%。（来源：https://help.grasple.com/en/articles/88132-upcoming-change-to-default-attempt-settings-for-questions , https://docs.moodle.org/405/en/Quiz_settings , https://help.formative.com/en/articles/15073092-assign-an-activity-consolidated-experience , https://files.eric.ed.gov/fulltext/ED436128.pdf）
- **提示阶梯层级与扣分系数**：3 级提示 + 1 级答案：L1 鼓励/指向（得分系数 ×0.9）、L2 关键概念线索（×0.75）、L3 第一步或排除 1 个错误项（×0.5）、L4 完整答案/解析（0 分但可继续并计为 assisted）；必须逐级解锁；采用分级扣分而不是一刀切（一刀切会让人直接跳到最大提示）。（来源：https://cluesathome.com/how-to-give-hints-in-a-mystery-game/ , https://www.diva-portal.org/smash/get/diva2:1875098/FULLTEXT01.pdf , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/10%20Game%20Design%20and%20Genres/Genre%20Playbook%20-%20Puzzle%20and%20Escape%20Rooms.md）
- **提示按钮的出现时机与呈现**：首次答错后或 8–12 秒无操作才出现「需要提示吗？」；不要在选项旁常驻显眼提示按钮；绝不显示「还剩 N 条」或「最后一条提示」（RCT 反效果）；每次用提示后必须再作答一次才算完成，并记录 hintsUsed 与层级。（来源：http://web.cs.wpi.edu/~nth/pubs_and_grants/papers/2008/Trying%20to%20Reduce%20Bottom%20Out%20Hinting.pdf , https://dl.acm.org/doi/10.1145/3785022.3785040 , https://www.public.asu.edu/~kvanlehn/Stringent/PDF/Muldner_ITS2010.pdf）
- **错题重现节奏**：当场：课末/小结页自动重现至少 1 题（>15 题时按 10–20% 取 2–3 题）。跨天：1 / 3 / 7 天间隔（SM-2：首次 1 天、第二次 6 天、之后 ×EF，EF 下限 1.3）；每次复习 5–8 题。遗忘基线：1/3/7/30 天约保留 40%/25%/15%/5%。（来源：https://help.wayground.com/support/solutions/articles/158000404930-navigate-session-settings , https://blog.duolingo.com/duolingo-energy/ , https://zenodo.org/records/23883310/files/JLE_Manuscript_Listening_Fades_Faster.pdf?download=1 , https://github.com/Learning-Design-Alliance/learning-wiki/blob/main/strategies/spaced-repetition-scheduling.md）
- **掌握线**：单题掌握 = 第 1 次答对或提示后答对；页面/整课掌握目标提供 80% / 90% / 100% 三档，课堂默认 80%，长期保持优先用 90%；以准确率判定，不用速度。（来源：https://help.wayground.com/support/solutions/articles/158000404930-navigate-session-settings , https://behaviorschool.com/blog/blog-linking-skinner-s-teaching-machines-to-modern-adaptive-instructional-design）
- **计时器参数（仅挑战模式）**：默认关闭计时；挑战模式下单选/判断 20s，多选/情境 30–45s，可调范围 5–120s（Kahoot 允许 5s–4min）；最后 5 秒仅轻微提示（纯灰度倒数在初步实验中优于绿黄红）；计时不作为掌握/评分依据；单场 10–20 题。（来源：https://docs.tlic.cmu.ac.th/dlps/cmu-kahoot/create/question-types , https://dl.acm.org/doi/pdf/10.1145/3545945.3569776 , https://dl.acm.org/doi/pdf/10.1145/3478432.3499121 , https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event）
- **速度计分公式（若启用）**：score = round(P × (1 − (作答时间 ÷ 限时) ÷ 2))；P=1000（单选）/ 500×正确项数（多选）；<0.5 秒按满分；答错/超时 0。速度分占总分权重不超过 20–30%；连对只做视觉连击，不叠乘分数（Kahoot 官方已取消 streak 加分）。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://docs.tlic.cmu.ac.th/dlps/cmu-kahoot/create/question-types）
- **错因归因字段**：每个干扰项配 1 个错因标签（≤8 字）+ 1 句反驳（≤30 字）+ 可选微追问；正确项配 1 句「为什么对」。仅对高风险题（如 >20% 学生答对但说不出理由）增加「说说你的理由」二次确认（Eedi 数据隐藏错因占 1.6%，且集中在 2/15 题）。（来源：https://onlinelibrary.wiley.com/doi/10.1002/jcal.70199 , https://ar5iv.labs.arxiv.org/html/2606.23205 , https://jotter.educ.cam.ac.uk/volume12/377-420-webbk/377-420WebbK.pdf）
- **自适应难度/提示触发软目标**：以滚动 10 题正确率调节：>90% 不主动提示并升难度；70–90% 正常；<70% 自动给 L1 提示并插入同类脚手架题。目标带 75–90%，中心约 85%（85% 规则，仅二选一任务验证，勿当硬性掌握线）。（来源：https://www.nature.com/articles/s41467-019-12552-4 , https://www.eurekalert.org/news-releases/808209 , https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/）
- **挫折经济（不要扣血）**：课堂课件不要用 hearts/扣血：Duolingo 官方承认初学者 2 倍更可能在一课中途耗尽 hearts 才改用 Energy；改为「错题复习不消耗任何东西、连对回能」，压力只与挑战模式的可选奖励挂钩。（来源：https://blog.duolingo.com/duolingo-energy/ , https://www.theverge.com/news/665315/duolingo-hearts-energy-system）
- **连击与声音**：连对 2/3/4 次只给视觉连击与音高递增的短音（80–150ms），不改变分数与掌握判定；错误音低沉短促、不刺耳；提供全局静音；重复答错时不要叠加刺耳音。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://blog.duolingo.com/duolingo-energy/）

## 五、常见设计陷阱

- **把「即时反馈」当提分万能钥匙**：Kandemir 等 (2026) 51 研究 160 效应：即时 vs 延时平均 g=0.03（p=0.61），且延时定义、学段、领域、作答时限彼此混杂，≥1 天延时研究极少。Van der Kleij 即时 0.46 vs 延时 0.22 也不显著。→ 时机不是主杠杆，把资源押在「更早弹反馈」上收效有限；应投资反馈内容、重试与步骤级判定。
- **只给对错、不给解释（把反馈做成了装饰）**：反馈内容分层差异巨大：KR 0.05（n.s.）→ KCR 0.32 → 精细反馈 0.49（Van der Kleij 2015）；强化/惩罚 0.24 → 更正 0.46 → 高信息 0.99（Wisniewski 2020）。17% 的反馈效应为负，86% 的负向动机效应来自无信息量奖惩。且无反馈的测试短延迟下可能不如重读（0.39 vs 0.73）。
- **排行榜、积分与实物奖励滥用导致动机反噬**：Hanus & Fox (2015) 一学期徽章+排行榜课程：内在动机、满意度、赋权与期末成绩均低于无游戏化对照；Mekler 等 (2017) 积分/等级/排行榜只提升产出数量、不提升内在动机；Deci 等 (1999) 外部实物奖励削弱内在动机（d≈−0.40 / −0.28）。Sailer & Homner 的动机（0.36）与行为（0.25）效应本身不稳。→ 课堂投影下的公开排名还可能造成低名次学生的挫败与回避。
- **用更多动画/转场/彩带制造「游戏感」**：Cromley & Chen (2025)：移除诱人细节 g=1.00，连贯性 0.63，而动画本身 0.26（不显著）、分段 0.19（不显著）、VR 沉浸 −0.19（不显著）；诱人细节在亚洲样本与自然/社会学科中危害更大（Sundararajan & Adesope g≈−0.37 至 −0.41）。→ 与知识点无关的粒子、彩带、庆祝弹窗会抢走工作记忆，抵消游戏化收益。
- **把「点一下/翻一下」当作主动学习**：ICAP 的分水岭在 Active→Constructive：翻转卡片、标签页切换、热点点击、拖动滑块若不伴随预测、解释或生成，只算 Active。生成效应 d=0.40、自我解释 g=0.55 才对应 Constructive 收益。Interactive > Constructive 也未被所有元分析复现（Vogel 2017；Engelmann 2016），不要为「交互」而交互。
- **对低龄或低先验学生使用开放式「先失败后教学」**：Sinha & Kapur (2021)：PS-I 对小学 2–5 年级与领域通用技能反向（≈−0.09）；程序性知识无收益（−0.03）。Tetzlaff 等 (2025)：高辅助对高先验学生 d=−0.428（专家逆转）。→ 小学/低先验应先示范后模仿、给足脚手架，再由教师讲解；先猜只用于中学以上、概念性新知识且要有脚手架。
- **题目难度失配：要么过难打击，要么过易无效**：85% 法则给出最优错误率 15.87%，10–25% 为平坦区，>25% 或 <1% 学习增益明显下降（Wilson 2019）；Rowland 初始测试正确率 ≤50% 的题 g=0.03、51–75% 为 0.29、>75% 为 0.56。→ 直接把「高难题/送分题」放进 10 秒互动，既浪费节奏也伤动机。
- **清一色选择题、且只做一次**：Adesope 2017：混合题型 0.80 > 选择题 0.70 > 简答 0.48；Rowland：再认（选择）0.29 vs 线索回忆 0.61。McDaniel 2011 需要单元内 3 次分散测验才能拿到 13–25% 增益，且重测同题边际收益低。→ 单次、单一题型的「闯关」只能带来即时热闹，留不下长期保持，也覆盖不了迁移。
- **只做课内「一次性体验」，不排程、不复现**：Cepeda 2006 与 McDaniel 2011：分散、跨天、考前复习才产生延迟保持收益；Duolingo HLR 显示间隔排程本身能带来约 9.5% 练习留存与 12% 活动提升。→ 导出 HTML 若不留错题与复查时间，课堂上的 10 秒闭环在几天后基本归零。
- **把拖拽当成「游戏感」的万能钥匙**：Arslan（2026）显示拖拽只在排序任务中减少无关认知过程，归类任务无优势；Holz & Meurers（2021）显示触摸最受欢迎；WCAG 2.5.7 又强制要求非拖拽替代。课堂大屏上学生上台拖拽还容易被前排遮挡、掉落即重来。拖拽应服务于「排序/空间操作」，其他题型优先点击。
- **一错就锁、扣命、清零**：Duolingo 官方承认 Hearts 让初学者 2 倍更可能在课中耗尽而受挫；答错后被锁住会直接中断 10 秒循环。错误只应影响本关得分档位与提示级别，不应阻止进入下一关；错题放到主流程之后的「免费重做」里回收。
- **只判对错，或者相反——每错都配长篇大论**：只有对错的 KR 效应量最低（g≈0.05，对比精制反馈 g≈0.49）；但 Frontiers（2025，检索摘要）发现半开放填空里冗长的精制反馈未必优于只给正确答案。首屏只给 1 句「错在哪」的线索，详细解析折叠，避免打断节奏。
- **提示白送、没有尝试门槛**：智能导师中 81% 的求助一路点到底层提示、68% 的中间提示停留 ≤1 s（检索摘要）。提示必须在失败 1 次后才解锁、按「概念→缩小范围→示范步骤」逐级具体，并可用 2–3 s 延迟展开（或打字机效果）阻止连点。
- **一屏塞太多、一段讲太多步**：首次呈现超过 6–10 个可操作项、每段超过 1–3 步，会带来认知负荷并让学习者养成「先读说明再操作」。分段原则的 8–10 s 指的是「段」，不是整页自动连播；每页 3–5 段应由用户点一下才前进。
- **课堂互动沦为少数人表演**：传统举手响应率约 27.8%，全班响应策略可到 51.45%（检索摘要）；但手势若在前排高举会产生「涟漪效应」，后排照抄前排答案。手势应贴胸、先给 3–5 s 思考、教师用 30 s 内能读完的 4 个选项，并避免只叫一个学生答。
- **只靠单一通道（颜色/声音）反馈，且不做降级**：色盲、投影偏色、教室静音或嘈杂都会让反馈失效。用「图标 + 文字 + 颜色 + 形状」冗余表达对错；提供静音与减少动效/震动开关；音效要短（≤180 ms）且不刺耳；震动与闪光要能整体关闭。
- **过度庆祝与动画阻塞**：每次正确都放 1 秒烟花和大震屏会拖慢 10 秒循环，也可能引发晕动。按重要性分档：普通正确只做 0.18 s 弹性 + 6 粒子 + 短音；3/5 连对小幅升级；只有通关才用 0.6 s 庆祝与 0.12 s hit-stop，且可点击跳过；重排动画不要超过 150–250 ms。
- **把「即时反馈一定更好」「游戏化效应很大」当定论**：即时与延迟反馈结果混合（复杂概念时延迟精制 + 重做可能更好）；Kahoot 元分析报告保留效应 d=1.492，但异质性很高；一般游戏化学习效应量约 0.3–1.5（均来自检索摘要）。应以本课堂的完成率、首次正确率、重试次数、退出率做 A/B 验证，而不是引用单个数字过度承诺。
- **伪装选择题（伪选择）**：只有一个选项明显正确、其余是凑数项，学员一眼看穿。CommLab 称之为 disguised multiple-choice question，colabyard 要求每个选项都应是“合理的人会选的”。修法：至少两个选项都能被合理辩护且后果确实不同；逐项追问“真有人会这么选吗”。
- **指数爆炸与“意大利面分支”**：纯 Time Cave 3 决策就 40 屏、第 4 层再加 81 屏；3×3 需要 27 份反馈，4×4 更失控，还带来翻译、QA 与缺陷成本。修法：branch-and-bottleneck、重用选项与内容节点、用状态变量代替复制节点、限制结局数（≤5）并复用统一模板。
- **死路、孤立分支与不可达节点**：每条路径都必须到结局或明确回环。H5P 删除分支问题会连带删除其下内容（Western Sydney 指南，检索摘要），Twine 链接名不一致（大小写/标点）会意外新建 passage（Tucker 工作坊手册）。上线前应做自动检查：无结局路径、不可达节点、循环无出口、选项无去向、跳转目标不存在。
- **抽象反馈与缺失的“为什么”**：“错误，请重试”会让学员失去兴趣（Tucker 在 LSCon 2018 的批评，检索摘要）；只复述规则、不解释原因也不足以迁移。应先展示后果，再给“发生了什么 → 为什么重要 → 下次怎么做”，且反馈要针对所选路径，而不是一份通用文案。
- **动辄从头重来**：在 4–5 步之后因一次错就回第 1 页会强烈挫败；Tucker 只在连续多次错且从未答对时重启，否则回退一步或回到检查点；只对高风险、不可逆的决策使用终止性失败。重玩还要恢复变量快照，否则会出现“上一局状态泄漏”。
- **后果过重或过轻**：过于灾难化（如“导致死亡”）会造成焦虑、抑制学习；完全无代价则没有风险感、学员不认真权衡（Allen 2016，经 WMO 引述）。后果应显著但不致命，可加时间成本、信任下降、流程返工等；COMET 明确避免用人员伤亡作后果。
- **重复与难度失配让参与度衰减**：Pimblett、Rowe 与 Fenton（2026）对 10 名职场学员做 30 次访谈的纵向案例研究：情境贴近真实工作、允许安全失败、反馈及时时投入最高；重复、挑战不足或认知过载时投入下降；即时反馈不总被认为最有效，新奇感会衰减，需要内容更新与自适应难度。
- **把分支互动当作自动提分器**：分支视频 62% 认为更投入但学习增益不显著（P=.440，检索摘要）；H5P 生理学案例 76%→88.33%（P=.088，检索摘要）；Mission US 被研究者评为“有限但有意义”，许多互动仍停留在表层。必须加脚手架（先线性讲解再分支）、教师复盘与迁移任务，否则只是“更好玩的 PPT”。
- **无障碍与投影场景被忽略**：H5P 实测中自动播放视频会盖住读屏播报、激活按钮对比度不足、放大后开始按钮消失；另一指南指出选项被读成文本而非按钮、焦点不随页面移动。投影课堂还要考虑后排可读性（选项字号与行数）、教师控屏与误触保护；纯图标或颜色区分选项同样不可取。
- **变量泄漏与状态错乱**：重玩、回退、跨页跳转若不同步重置或恢复变量，会出现“上一局得分/信任带入下一局”“关键状态全写在每页互不相认的局部变量”“quiz 的 variableName 与情境状态变量重名被覆盖”等问题。需要快照栈 + 统一变量命名前缀 + 编辑器变量冲突校验。
- **把探索退化成清单打勾**：显示剩余数量有助于定向，但若每次点击没有信息增量，发现就变成打勾。Golden Idol 放弃「生活化堆细节」正是因为回忆负担过重；June's Journey 让每个发现推进剧情。控制单页 3–7 个目标，每个发现至少带来一条新信息，总数可在首次发现后再显示。
- **假可供性与无效热点**：密室设计原则是「看起来重要就必须重要，重要就必须看起来重要」；玩家会把装饰当成线索，假可供性是头号抱怨；调查中约一半门店用红鲱鱼、一半不用，并有人警告浪费玩家时间。每个可点处都要有反馈（含「这里不是线索，提示…」），错误区 ≤1:1 且对应典型误区。
- **全有全无评分或过度慷慨的接近提示**：Golden Idol 早期整卷判分让玩家不知道哪条推理正确；加入子谜题与「只剩两处不对」后改善，但降低了难度与时长；评论批评后期关卡靠试猜。做法：拆子谜题 + 部分反馈，接近提示按难度可关；错 3 次给定位提示而非答案。
- **提示收费或时机不当**：23% 的密室限制提示次数，部分还扣时/扣分；不少玩家宁可受挫也不求助；O'Rourke 的提示设计反而降低成绩；一个仅 31% 人点的帮助按钮让通关关卡少 12%、游玩时间少 15%。66.3% 的玩家认为提示时机/呈现/获取方式不合需求。做法：免费渐进、按空闲/误点触发、命名「线索/建议」、只记录不惩罚。
- **默认计时/排名带来速度优先与焦虑**：计分竞速问答把主观压力从 2.33 抬到 3.61，学习者说「思考时间太短、速度优先于理解」；化学数字密室约半数学生紧张；对儿童隐形计时比可见计时更伤表现。46 人倒计时研究未见压力/成绩差异，说明计时不是可靠的动机来源。做法：默认无计时，挑战档才开可见计时且不与成绩挂钩。
- **单人操作大屏，旁观者约 15 分钟掉线**：ISLS 报告竖直交互白板上约 15 分钟（前 3 组操作）后注意力难以维持；整班 50 分钟投入的前提是给围观者分配记录/预测任务并轮流上场。做法：2–4 人小组、每 3–5 分钟换角色、投影模式显示观察任务。
- **在投影/触控上依赖 hover、热点过小**：EuroPLoP 指出 rollover 在触控屏/交互白板上无法触发且信息短暂；H5P 教程提醒热点初始过小需放大、过小会挫败；WCAG 最低 24×24。帧演工坊当前可见圆点约 20 设计像素、命中区 68×68（1280 投影约 45px），且标签胶囊不在命中区。做法：点击/切换为主、hover 仅增强；命中区 ≥88–96、标签可点。
- **没有复盘与纠错**：数字密室研究强调 10–15 分钟复盘，学生学到什么高度依赖玩了哪个房间，甚至有学生复述错误内容；课堂密室指南建议用 5 分钟讲评最难的题。只给「完成/未完成」会把活动变成纯娱乐。做法：自动生成发现 N/M、提示次数、误点 Top3 与正确解释的复盘页。
- **特效与无障碍失配**：hit-stop 过长会冻结输入；时间缩放会拖慢音频，且 time scale=0 时计时器/补间不前进；闪光 >3 次/秒有风险。需提供减少动效/闪光/震屏开关，并在全关 + 静音时仍可判读结果。帧演工坊已有 reducedMotion 分支，新加的粒子/闪光/震动必须同样接入，并避免脉冲长期阻止空闲停帧。
- **把关键内容放到外链或联网资源**：交互电影中只有 8/82（约 9.8%）点了外链，热点 10 秒未点即消失。把核心线索放在新窗口或联网资源会断掉探索闭环；导出 HTML 必须自包含。
- **把速度计分和限时倒计时设为默认**：Kahoot 的速度公式会制造「90% 正确率的快答学生总分超过 100% 正确率的慢答学生」，Kahoot 自己 2025 年新增 Accuracy Mode 去掉速度奖励。课堂投影与学生自主探索应先保证思考时间：默认正确率/首次尝试计分；计时器只在可选的 challenge 预设出现（20–30s）；倒计时结束不判失败（转 review 或允许继续）；page 存在未完成活动时禁用 autoAdvanceSec；提供教师暂停。
- **无限重试 + 首错直接给答案，导致学生「试答案」、浪费首次尝试**：Orchard 2016（见 Brazhkin 综述）发现允许看答案后二次尝试均分反而更低；DBWorkout 2026 观察到二次尝试 −13.2% 的个例；而 2023 两项研究显示带反馈重试可 +10%。设计：attempts 默认 2（quiz/fillBlank）或 3（matching/sortable）；首错只指出错在哪 + 一级提示，不显示答案；「查看答案」显式确认并封顶 50% 分；次数用尽才进 review；错误无扣分无扣命；错题在结算后重做 2–3 题（Wayground Redemption）。
- **变量协议分裂 + 把分数/连击混入项目 variables**：现状 quizChoice 写 'correct'/'wrong'，fillBlank/matching/sortable 写 '0'/'1'，slider 写数字，stepper 写索引，模板条件依赖这些值：统一 bus 必须保留旧值映射，不能一刀切改成 '1'/'0'。同时不要把 score/combo 写入 player.ts 的 variables Map：variablesSignature() 用于 previewCacheKey()，高频变化会让预览缓存不断失效，也会污染 getVariables() 文本插值；应放独立 RunState，并用 getVariableValue 提供只读 `_score/_combo/_completed/_stars/_timeLeft`（不参与 snapshot/signature）。
- **把反馈动效挂在会被 rebuild 清空的子节点上，或忽略 ticker 会休眠**：quizView.evaluate() 调 rebuild() 清空 optionsLayer/footerLayer；player.ts 在没有 busy 视图时两帧静止即暂停渲染循环。若把粒子/缩放 tween 挂在选项节点上，判题瞬间即被销毁；若反馈层不实现 isBusy() 并调用 wakeTicker()，动画会停在半途或不重绘。方案：player 级 feedbackLayer（池化、离世界容器独立、不随节点重建），节点只通过 bus 发事件；反馈开始即 wakeTicker/requestRender；动画结束后 isBusy=false 释放休眠。
- **拖拽无单击替代、命中区过小、缺指针捕获**：WCAG 2.5.7 强制单指针替代（只有键盘替代不满足），2.5.8 要求目标 ≥24×24 CSS px；课堂投影下小热点很难命中。PixiJS v8 的 pointermove 只在指针位于对象上时触发，拖拽出界就丢事件，必须用 globalpointermove + pointerup/pointerupoutside/pointercancel + 指针捕获；拖拽与点击要用 4–6px 起拖阈值区分。当前 matching(drag) 与 sortable 没有按钮/键盘替代，quiz/matching/sortable 也没有 ARIA/键盘；需补选中 + 上移/下移/移到第 n 位、1–4/A–D + Enter、通过 getOverlayHost() 的 DOM 控制层与 aria-live 播报。
- **每个节点各自堆庆祝/音效，造成疲劳并触碰动效安全上限**：上轮证据（CHI 2024、Kao 2020）显示 juice 呈倒 U 型：无差别放大反馈反而降低 effectance/competence；WCAG 2.3.1 要求任意 1 秒闪光 ≤3 次（仓库现有 flash 预设 600ms 往返两次 = 3.33 次/秒，已超标）；同一音效 >10 次/分要衰减/变调；>3 个大型奖励排队需减半；Duolingo 的 large 层只留给 7/30/365 天这类稀有里程碑。方案：小/中/大三档、里程碑稀疏（3/5/10 连、章末、全课）、每页最多 1 次大庆祝；reduced-motion 与静音必须能关；正误至少两通道（形状+文案+音高），不能只靠红绿。
- **配置过载与校验缺失，导致导入导出丢字段、非法值进运行时**：H5P 的易用来自少量行为默认值（enableRetry=true 等），不是把 20 个参数丢给作者；建议 4 个预设 + 高级折叠。技术上 src/shared/validation.ts 的 normalizeNode 逐字段拷贝，任何未显式列出的新字段都会在保存/导入/导出时被剥离；必须同步改 defaults.ts 与 validation.ts，并加项目导入导出 roundtrip 测试。还需 clamp：attempts 0 或 99、thresholds 非递增、timerSec 负值、revealAfter > attempts 等都要归一化，否则会出现永远失败或除零。
- **自动计时/自动翻页与活动反馈抢时间，或计时器在后台继续走**：WCAG 2.2.2 要求自动运动 >5s 可暂停；autoAdvanceSec 可能与解析阅读冲突（解析没读完就翻页）；学生切后台时计时器继续会不公平。建议：页面存在未完成活动时 autoAdvanceSec 不生效（活动 completed 后再开始计时）；倒计时在 document.visibilityState 隐藏时暂停，切回继续或按设计保留剩余时间；跨页挑战用 RunState 保存剩余秒数；reduced-motion 下停止循环脉冲与视差；计时结束不判失败，仅停止加时/提示。
- **无限「再做一次」且不记录尝试次数**：帧演工坊 quizView.ts 现在答完立即出现「再做一次」，调用 resetState(true) 清空选择并把变量复位，没有次数上限、没有部分分、不留记录。学生会记住高亮答案反复刷到对，且课件无法区分「首次掌握」与「试错后对」。至少应设 2 次上限与尝试记录（Grasple、Moodle、Formative 都记录了 attempt 数）。
- **显示剩余提示数或「最后一条提示」**：Guo, Beck & Heffernan 2008 的课堂 RCT（320 人、>37,000 行）发现把 Help 按钮标成 Show me hint 2 of 3 / Show me the last hint 反而显著增加直接要答案（交互项 0.310，p<0.0002）。提示应逐级解锁，但不暴露总数。
- **只做「对/错 + 正确答案」的 KCR 反馈**：van der Kleij 等 2015 元分析：KR 0.05、KCR 0.33、精细反馈 0.49（高阶 0.59）。干扰项若不即时给反驳，还可能暴露并强化原有误解（检索摘要中的 Wiley 论文指出）。帧演工坊当前的 correctText/wrongText + explanation 仍停留在 KCR+可选 EF，需要选项级错因。
- **把速度计分或倒计时当默认**：速度计分让答得快的 90% 正确率压过答得慢的 100%；67.7% 学生自述计时器焦虑、>88% 又依赖它；时限显著拉低数学焦虑者成绩。另大量攻略仍在传 Kahoot「连对 +100~+500 分」，而 Kahoot 官方 FAQ 已明确连对不加分（本次抓取 403，内容来自检索摘要）。
- **把 AI 错因判定直接作为学生可见结论**：Eedi 20,964 条数据中「答对但理由错」占 1.6%，Gemma 4 26B 检出 83.6% 时误报 18%，阳性预测值仅 10.9%（约 8 次误报才 1 次命中）。只适合做教师复核队列或触发微追问，不适合直接告诉学生「你错在……」。
- **答错后立刻给答案并允许立刻重选**：学生会照着答案点；Duolingo 论坛讨论指出「Continue」按钮位置固定导致肌肉记忆误点，也提到其早期重试实验因无学习收益被下线。应先给提示、要求再答一次，把错题重现放到课末或隔天（Duolingo 的 Fix your mistakes 与 Wayground 的 Redemption Questions 都是课末重现）。
- **把 85% 规则当成掌握线，或自动弹出答案提示**：85% 规则只在二选一分类任务的神经网络与动物学习上验证，作者明确未在人类复杂学习验证；行为分析研究提示掌握线 ≥90% 长期保持更好。另外 Professor Layton 相关研究提到自动弹出且过于直接的提示会引发反感，提示应由学生主动请求或仅在明确「卡住了」时出现。

## 六、对本项目的落地建议

### 高优先级建议（按落点）

| 落点 | 建议 | 所属方向 |
| --- | --- | --- |
| 运行时 | 给 quizChoice 增加「三级反馈阶梯 + 多次尝试」状态机：第 1 次错只给 hint 并高亮排除项（KCR/提示级），第 2 次错显示 explanation 完整解析（elaborated 级），第 3 次错揭示答案 + 给变式或对比；首错不得直接亮出正确选项。依据：KR 0.05→KCR 0.32→EF 0.49；reinforcement 0.24→corrective 0.46→high-information 0.99；有反馈 0.73 vs 无反馈 0.39。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 运行时 | 把「步骤级（step-level）即时判定」从 quiz 扩展到 matching / sortable / fillBlank / slider / hotspot：matching 每连 1 对即判对错并给 hint；sortable 每次拖放即检查相邻/位置关系；slider 拖动时实时显示目标区间与偏差；fillBlank 逐空判定。依据 VanLehn：answer-based 0.31 vs step-based 0.76；交互粒度到步骤级即触顶。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 运行时 | 在 quizChoice 数据结构中新增 attempts / hint / solution / feedbackMode（instant\|chapterEnd）字段，运行时统计 attempts、firstTryCorrect、corrected 并写回 variableName（扩展为 attempts、firstTryCorrect、corrected 三个变量），让 act.branch 能据「是否首答正确 / 是否已订正」分支到不同难度与剧情。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 运行时 | 新增信息型「连击 / 掌握度」反馈组件（可与现有 progress 节点组合）：显示「连对 3 题」「本章还差 2 题」等有信息的进度，而不是公开分数排行榜；连击只给视觉与音效正向反馈，不做扣血/倒计时惩罚。依据 gamification 0.49/0.36/0.25 与 Hanus & Fox 的排行榜反噬。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 模板 | 为 11 套教学模板统一重排节奏：每 2–3 页放 1 个 10 秒互动，每章末放 3–5 题低风险小测；当前 11 套模板共约 45 个 quiz（2–9 题/套、约 0.3–0.4 题/页）且多为单次判定且无重试，先在 photosynthesis、pythagoras、poemMountainAutumn 三套试点后再铺开。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 模板 | 为每套教学模板补 1 个「开场先猜」页（prequestion / productive failure）：用热点或滑块让学生先预测结果（如光照增强后 O₂ 量如何变），不给对错、不扣分，随后在讲解页揭示；初中及以上适用，小学模板改为「先示范后模仿」。依据 prequestion g=0.54（specific）/0.04（general），PS-I g=0.36，2–5 年级反向。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 编辑器 | quiz 属性面板增加「反馈阶梯」配置区：hint / explanation / reveal / maxAttempts（默认 2–3）/ 反馈时机（即时 \| 章末）/ 正确率提示；并实时显示当前项目「Active：Constructive：Passive」比例与「本页互动数」，当连续多页只有 Active 节点时提示加生成型题。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| UX/课堂 | 统一反馈动效与时长规范：操作确认 <100ms；正确反馈 150–300ms（勾选 + 轻量缩放 + 短音），错误反馈 200–400ms（6px 抖动，不闪红屏、不弹窗遮题）；移除非任务相关的彩带/粒子（seductive details 移除 g=1.00，动画本身 0.26 n.s.），只保留反馈类特效。 | 学习科学证据与效果边界（互动题型与反馈机制） |
| 运行时 | 新增 runtime/questionSession.ts 统一答题状态机与反馈事件总线：为 quizChoice / matching / fillBlank / sortable / slider 维护 {attempt, maxAttempts:3, scoreBand:[100,70,40,0], hintLevel, combo, stars}；各视图只上报 submit/result，由状态机统一发 feedback 事件（可驱动动画、音效、变量、条件分支）。验收：pointerup 后 ≤100 ms 出现首个反馈，整段反馈 ≤600 ms 且不阻塞下一次点击；结果同步写入项目变量供分支使用。涉及现有 src/runtime/quizView.ts、matchingView.ts、fillBlankView.ts、sortableView.ts。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 运行时 | 实现三级提示台阶 + 尝试门控 + 星级计分：节点新增 hints[3]（L1 概念线索/高亮线索区，L2 缩小范围/排除 1 个干扰项，L3 示范步骤），L1 失败 1 次后出现、L2 失败 2 次后出现、L3 由「查看解析」主动触发；提示展开至少 2–3 s 才能继续（或打字机式展开）；第 3 次失败自动展示答案与 1 句原因；用星级（1 次过 3★、2 次 2★、3 次 1★）替代扣血，进度永不清零。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 运行时 | 排序节点补齐非拖拽操作并优化拖拽手感：每行加「上移/下移」按钮（≥44×44 设计 px）与「点选→点目标位置」模式，支持 Tab/方向键/空格；拖拽时被拖项中心越过邻项边缘才换位，重排动画 100–150 ms，加磁性吸附与落点高亮；检查失败只高亮第一处相邻逆序并给 1 句线索，而不是整题判错。改动集中在 D:\实验项目\langchain-next-demo\.claude\worktrees\pixi-lowcode\apps\pixi-lowcode\src\runtime\sortableView.ts。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 运行时 | 增加轻量「手感反馈」层并复用现有动画预设：正确=0.18 s 弹性回归（scale 1.0→1.12→1.0）+ 6 粒子 + 短音 + 「+100」飘字；错误=120 ms 水平微震（±4 设计 px）+ 柔和低音 + 1 句线索；3 连对/5 连对/通关分档升级（通关才用 0.10–0.12 s hit-stop、20–30 粒子、≤0.6 s 庆祝且可跳过）。全部读取 prefers-reduced-motion 与「减少震动/闪烁」开关，降级为颜色+图标+文字；可复用 animator.ts 与现有「脉冲/弹跳/弹性放大/数字滚动」预设。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 运行时 | 连线配对改为「练习模式逐对即时判定」＋「挑战模式统一判定」：默认 click 模式先点左卡再点右卡；练习模式连对即绿线锁定并加小升级音，连错 120 ms 闪红后弹开并给一句线索（如「它主要影响哪个环节」）；挑战模式统一检查并给部分分；每页 4–6 对；拖拽模式为可选，需加磁性吸附与点击替代。现有 src/runtime/matchingView.ts 已有 click 模式和检查/重做，可在其上叠加即时判定与尝试计数。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 运行时 | 课堂模式下的填空题默认改为「词卡点选填空」：3–5 个空 + 4–7 张可点词卡（含 1–2 个干扰词），点词卡飞入空位、点空位可取回；自主练习模式保留键盘输入。两种模式共用同一判题与同义答案校验（去空格、全半角、大小写、可配置同义词）；逐空标绿/红，解析默认折叠，仅给 1 句线索。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 模板 | 把 11 套教学模板改造成「3–5 关 × 10 秒」关卡链：每页 1 个主互动 + 顶部 3–5 段进度条 + 页末 1 个综合挑战；示例：光合作用=配对(4 对)→排序(4 项)→滑块（光强/CO₂ 目标区间）→填空(3 空)→总结选择题；凸透镜成像=滑块物距→像距目标挑战→填空；火场逃生=排序逃生步骤→热点找隐患→选择题；山居秋暝=意象配对→诗句排序→填空；分数入门=分数配对→大小排序→滑块等分；水循环=热点标注→排序→填空；Python 入门=排序代码行→填空关键字→预测输出。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 编辑器 | 编辑器为 quizChoice / matching / fillBlank / sortable / slider / stepper 增加「容错与反馈」配置区：attempts、scoreBand、hints[3]、每个错误选项的 misconception 标签与反馈文案、正确/错误提示语、解析展示时机（立即/折叠/三次后）、是否允许重做、是否课堂词卡模式；并内置「题目体检 lint」：配对数 >6、排序项 >7、空 >4、选项 >4、干扰项缺误区标签、L1 提示在首次尝试前可见、单行 >20 字等给出警告与一键修复建议。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| UX/课堂 | 新增「课堂主持模式」（无终端）：播放器加「全班作答」浮层——A/B/C/D 超大按钮（≥88 设计 px）+ 键盘 A/B/C/D + 教师点选共识答案；取消自动失败倒计时，改为可暂停的 3–5 s 等待呼吸环与讨论计时器（默认 15–30 s，不自动判错）；答题后显示选项分布条与「再想想/看线索/下一关」；附带全屏手势提示卡（A/B/C/D、对/错、手贴胸口）。支持教师使用翻页笔/键盘控制。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 导出 | 导出独立 HTML 时打包新增的 questionSession / 反馈动画 / 音频合成 / 无障碍开关逻辑，零外部请求、file:// 可运行；导出产物内置键盘操作、aria-live 结果播报、reduced-motion 与静音偏好；发布前用无网络环境 + Electron 打开做冒烟测试，确认音频在首次点击后可播放、无 CORS/字体请求。 | 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环） |
| 模板 | 先做「零新节点」的分支情境 MVP：在火场逃生模板（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/fireSafety.ts）把现有「门把手情景判断卡」扩成「楼层安全员」角色扮演——3 个决策点（发现走廊浓烟：开门查看/摸门把手/退回房间？→ 走廊被烟封：走楼梯/乘电梯/回房封门？→ 报警与集合：先报警/先喊人/先拿物品？）、每点 3 个合理选项、2 个汇聚点、4 个结局（安全撤离/受困待援/受伤/失败+辅导）。用现有 quizChoice 或 button+Interaction 的 branch/setVariable 写状态，flipCard 翻面揭示后果，progress 做时间/安全条，tabs 做多角色证词视角，timer 可选 15 秒（默认关闭）；先验证 10 秒闭环再决定是否新增节点。 | 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制） |
| 运行时 | 新增 scenarioChoice 决策节点（或在 quizChoice 上加 mode:'scenario'）：prompt ≤ 40 字；2–3 个 options，每项含 text（≤18 字）、consequence（≤40 字）、tier（natural/tip/corrective）、stateEffects（如 {fire_time:-10, fire_safety:+5}）、next（next/retry/page/node）、isBest。内置 attemptPolicy '2n1c'：第 1–2 次错只展示 consequence，第 3 次展示 corrective 并推进；每次选择写变量并追加路径日志（scenario_path = concat(scenario_path,'A>')）。视图实现参照 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/quizView.ts 的 hooks.setVariable 写法，动作复用 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 的 setVariable/branch；时间预算：按下 ≤100ms 反馈、≤300ms 出现后果首行、1.5–2.5s 呈现完毕、≤2s 可点「继续/回退」。 | 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制） |
| 运行时 | 状态条 HUD + 「后果优先」反馈：页面角落常驻 2–3 条 0–100 状态条（时间/安全/信任），变量变化时 240–320ms 缓动并飘出 +5/-10；选后先播角色/环境反应（后果卡 2–4s、可点击跳过），不先打红叉；第 3 次错误才展开「发生了什么 → 为什么重要 → 下次怎么做」三行纠错卡。变量更新沿用 player 的 refreshVariableViews；阈值判定用 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/expression.ts 的 clamp/if 表达式。 | 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制） |
| UX/课堂 | 结局复盘页：用时间线卡片展示「你的决策路径 A→B→A」，逐步对照「示范路径」，在分歧点标注「你选 X，时间 -10 / 信任 -15」；显示「已发现 2/4 个结局」；提供「重新选择第 2 步」「重新开始」「再玩一次找其他结局」。复盘页同时作为课堂讨论锚点，附 3 个问题：你为什么这样选/另一个选项会怎样/现实中你会怎么做。 | 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制） |
| 编辑器 | 分支地图编辑器：在 Inspector（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/components/editor/inspector/TypeSpecificFields.vue、ActionListEditor.vue）之外新增「分支地图」面板，用节点-连线图 + 表格双视图编辑决策点/选项/跳转/状态增减；实时校验：无结局路径、不可达节点、循环无出口、选项数 <2 或 >4、选项长度差 >30%、路径长度差 >50%、未声明状态变量、跳转目标不存在；点击节点可在画布定位并「从该节点试玩」（类似 H5P Start preview）。 | 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制） |
| 导出 | 独立 HTML 导出适配：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/export-entry.ts 注册 scenarioChoice 视图、HUD 与复盘页；导出数据内嵌分支图、变量初值、路径日志；用 localStorage 保存结局图鉴（key 如 pixi-scenario:<projectId>:endings）与上次路径；支持 ?mode=teacher（隐藏分数、讲师控制分支、显示示范路径）与 ?mode=review（直接进复盘）；离线无网络依赖，运行时增量目标 ≤30KB（未压缩）。 | 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制） |
| 运行时 | 把热点升级为「探索点」节点：在 HotspotNode 增加 role（info/target/decoy）、key、clue、wrongFeedback、found 字段（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/types.ts）；createHotspotView 点击 target 时维护页面级 foundCount/targetCount 并写入变量（复用 setVariable + branch），已发现态显示对勾+降饱和，再次点击只回顾不重复计数；全部发现时触发 all-found 交互（可挂 gotoPage、playAnimation、playAudio）。脉冲只对未发现目标运行，并在约 3 个周期（5.7s）后停，避免持续阻止播放器空闲停帧（当前 isBusy 会让脉冲一直占用渲染）。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| 运行时 | 标准「发现反馈配方」：点击后 ≤100ms 先给按压回声，随后 220ms pop（scale 1→1.12→1，easeOutBack）+ 300ms 环形扩散 + 6–12 粒子（复用 effectView）+ 上行短音 + 飘字「+1 线索」+ 计数胶囊弹跳；全部完成用 20–40 粒子、100–150ms hit-stop、1.05–1.10 轻缩放，总时长 ≤800ms 可跳过；接入 reducedMotion 时降级为静态描边+文字确认；闪光 ≤3 次/秒。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| 运行时 | 三阶渐进提示 + 空闲/误点检测：页面 25s 无有效操作 → 未发现热点光晕加强（脉冲加速度）；40s → 底部 1 句方位/属性线索；60s 或连续 3 次误点 → 高亮 1 个目标并展开说明。免费、不扣分、可随时点「求助」，记录 hintCount 与使用时刻供复盘；文案用「线索/建议」而非「答案」。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| 运行时 | 探索/挑战双模式：探索模式无计时、不扣分、无限重试、无连击；挑战模式可选可见倒计时 60–180s/页、连击 5–8s 窗口最高 ×5、误点只影响评星。剩 20% 时间变色 + 轻提示音，归零进入「时间到·重试/看解析」而非失败页；禁止隐藏计时；模板可声明默认档位，播放器入口可切换。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| 模板 | 新增 2–3 套 10–15 分钟探索解密模板：①「光合作用·温室寻踪」把现有 3 热点页扩成 6 线索点 + 1 元谜题（CO₂、H₂O、光、叶绿体、O₂、葡萄糖 → 拼反应式）；②「火场逃生·隐患排查」5–7 个隐患热点 + 2 个误区 + 可选 180s 计时；③「丝绸之路·文物寻踪」地图 6 热点按路线解锁。统一结构：情境 60–90s → 自由探索 3min → 分享 1–2min → 挑战 2–3min → 复盘 60–90s。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| 编辑器 | 编辑器「探索任务」向导与校验：在 HotspotFields（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/components/editor/inspector/fields/HotspotFields.vue）增加目标/线索/错误反馈/提示文案/发现后动作字段与「发现目标」开关；校验：本页目标 3–7 个、每目标有正确反馈+线索、至少 1 条错误区反馈、目标热点 ≥72×72 设计像素、至少 1 条渐进提示、all-found 有反馈；一键生成计数变量与 all-found 条件分支（setVariable + branch 草稿），并加「模拟点击」走查。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| UX/课堂 | 热点可用性改造：把可见圆点直径从当前约 20 设计像素放大，命中区从「节点外扩 10px」（48×48 → 68×68，1280 投影约 45px，见 runtime/viewUtils.ts 的 hitAreaFor）扩到 ≥88–96 设计像素，标签胶囊也纳入点击区，相邻热点中心距 ≥24 CSS px；默认点击展开/切换，hover 仅桌面增强；键盘/读屏可达（Tab、Enter/Space、播报「已发现 3/7」）；减少动效时保留静态光环。 | 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环） |
| 运行时 | 建 `src/shared/judging.ts` 纯判定函数 + `src/runtime/activityBus.ts` 统一判定/反馈总线：新增 ActivityOutcome/RunState/RunSummary/GameplayConfig；RuntimeHooks 暴露 bus；每节点保留旧变量写入（quizChoice 'correct'/'wrong'、fillBlank/matching/sortable '1'/'0'、slider 数值、stepper 索引）保证模板不回归。先写 node 单测覆盖 8 类判定与罚分公式。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | 落地统一 `ActivityMachine`（idle→active→judging→correct\|wrong→retry/hint→review→completed）：判定锁 300ms、attempts 默认 2/3、答对锁定、次数用尽进 review、review 允许不计分重试；timerView 现有 idle/running/paused/finished 并入同一工厂；`onEnter` 按 resetPolicy（默认 keepBest）重置本地状态。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | 新建 player 级 `FeedbackLayer`（对象池 + 稳定 overlay 容器，不挂在 quizView.rebuild 会清空的子节点上）：订阅 bus 事件输出小/中/大三档（正确 pop 180–250ms + 8–12 粒子；错误抖动 200–250ms ±6–8px；连击 3/5/10 中庆祝；结算 600–900ms + 40–60 粒子）；实现 `isBusy()` 与 `wakeTicker()`，reduced-motion 降级为 ≤150ms 淡入/颜色。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 声音 | WebAudio 合成音效管理器（不内嵌音频资源）：press 15–60ms、correct 120–220ms 上行、wrong 150–250ms 柔和下行、combo 300–500ms 每级 +1 半音（封顶 +3）、结算 500–900ms；首次用户手势解锁、沿用静音按钮、同音 >10 次/分衰减；无 AudioContext 时静默降级。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| UX/课堂 | HUD 与结算面板：在 `player.ts` DOM 层新增 `.plc-hud`（得分滚动 350–600ms、连击芯片 2 连起 180–250ms pop、已完成 4/8、进度条预填 15–20%，pointer-events:none 不挡控制条）；把 `.plc-ended` 升级为结算（星级 60/80/95 逐个弹 350ms、首次正确率、用时、提示数、复习错题 n / 再来一次），aria-live 播报摘要，点击可跳过。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | `quizView.ts` 升级：接 bus 后 attempts=2；首错只标错项 + 选项级 tip/一级提示，第二错才显示答案与解析；多选部分分（对项加分、错项减分，下限 0）；`checkMode` 作为即时/提交触发；保留 'correct'/'wrong' 变量写入；先改 pythonBasics(9 题)、fireSafety(7 题)、componentGallery(6 题) 做样板。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | `fillBlankView.ts` 升级：逐空部分分（correctBlanks/total）、每空 hint（`blanks[i].hint`）、拼写容错开关（3–9 字符容 1 错、>9 字符容 2 错）、`caseSensitive` 开关、Enter 提交与焦点顺序；第一次提交只标错空不露答案，第二次或点查看答案后揭示错误空与解析；保留 '0'/'1' 变量。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | `matchingView.ts` / `sortableView.ts` 升级：默认 3 次尝试、逐对/逐位部分分、已正确项锁定；sortable 增加单击替代（点选条目 → 上移/下移/移到第 n 位按钮）与键盘操作，matching 的 drag 模式也强制可切 click；拖拽改用 pointerdown + globalpointermove + pointerup/pointercancel + 指针捕获，起拖阈值 4–6px、吸附 12–16px，命中区 ≥48 设计像素（移动端 ≥24 CSS px）。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | `hotspot` 升级为『探索收集』：每页热点自动成组（默认 5–8 个），已访问打勾并显示『已发现 3/6』徽标，15–20s 无操作对未发现热点闪 1.5s 提示，全发现触发中庆祝并写 `_hotspotsDone`；作者零配置默认启用、Inspector 可关闭。优先改共有 154 个热点的模板（poemMountainAutumn 14、fractionIntro 14、pythonBasics 13、flowpilotQuickstart 13）。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 模板 | 模板玩法化排名批改：按调用量 hotspot(154)→quiz(72)→fillBlank(39)→matching(36)/sortable(35)→slider(30)/stepper(31)；先改 pythonBasics、fireSafety、fractionIntro、componentGallery 四套：每套加 1 个开局任务、2–3 个带连击/提示的判题活动、1 个章节结算与 2–3 题错题回顾；之后扩展其余教学模板，保持知识点与题干准确。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 编辑器 | 编辑器 Inspector 新增『玩法』区块：预设下拉（随堂练习/挑战赛/探索收集/模拟探究）+ 常用开关（重试次数、提示、是否计时、是否显示解析）+ 高级折叠（score/combo/stars/passScore/revealAfter）；实时显示『满分/达标线/星级阈值』；提供『试玩本节点』；同步在 `defaults.ts` 写默认值、`validation.ts` 显式 normalize 与 clamp，并加导入导出往返测试防止字段丢失。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 导出 | 独立 HTML 导出适配：ExportOptions 增 `showHud`/`enableSound`/`showSummary`/`gameplayMode`；运行时内联新 bus/反馈层/合成音效（无外链、无新依赖），旧项目缺 gameplay 按默认运行；`gameplayMode:'off'` 回退旧行为；验收覆盖 reduced-motion、静音、WebAudio 被禁、file:// 离线打开；`npm run build:runtime` 后对比体积，+30 KB raw / +8 KB gzip 告警。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| UX/课堂 | 可访问性控制层：借 `getOverlayHost()` 建可聚焦 DOM 控件（quiz 选项按钮 1–4/A–D + Enter 提交；matching 左右点选；sortable 上移/下移/移到第 n 位；slider 输入框精确值），`role="group"` + `aria-live="polite"` 播报『回答正确，连击 2，得分 80』；正误用形状+文案+音高多通道；对照 WCAG 2.5.7/2.5.8 做验收清单。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | 分步落地路线与门禁：批次 A（总线 + 状态机 + quizChoice/fillBlank + 单测）→ 批次 B（FeedbackLayer + 音效 + HUD/结算 + matching/sortable）→ 批次 C（hotspot/slider/stepper/timer + 模板改造 + 编辑器预设 + 导出/无障碍）；每批结束跑 `npm test`、Playwright e2e、`npm run build` 与运行时体积对比，并人工验收静音/减少动效/投影距离可读性。 | 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现） |
| 运行时 | 把 quizView.ts 的判题改成显式状态机：idle → selected → judged(attempt 1/2) → retryable → exhausted → resolved；新增 attempts（默认 2）、attemptIndex、earnedRatio（1 / 0.5）、hintsUsed；把结果写入运行时评分变量（如 quiz_score 累加 1 / 0.5）。同时修正 QuizFields.vue 第 185 行提示『答对写入 1，答错写入 0』与 quizView.ts 第 236 行实际写入 'correct'/'wrong' 的不一致。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |
| 运行时 | 反馈分层：点选后 ≤100ms 只做选项变色、勾叉、轻微缩放弹跳和短音效；150–250ms 后再淡入一行错因反驳；解析默认收进『为什么？』折叠按钮或底部抽屉，不要像现在这样判题后在 footer 直接展开整段 explanation 与状态文案同时出现。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |
| 运行时 | 提示阶梯数据模型与交互：QuizChoiceNode 新增 hints[]（每项 {text, level: 1\|2\|3\|4, penalty}）；首次答错后或停滞 8–12 秒才浮现『需要提示吗？』；逐级解锁、不显示总条数；用提示后按 0.9 / 0.75 / 0.5 / 0 折算得分，并强制『再选一次』才算完成。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |
| 编辑器 | 编辑器 QuizFields.vue 扩展：每个选项增加『错因标签 ≤8 字』『错因反馈 ≤30 字』；题目增加『可重试次数 0–3』『第二次得分比例』『提示阶梯（4 行）』『掌握目标 80 / 90 / 100』『是否进入错题本』；沿现有选项 2–6 个上限，单选时校验恰好 1 个正确项，并同步更新 validation.ts 与 defaults.ts。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |
| 运行时 | 课末错题重现：运行时维护 missed 题目列表，新增『错题重现』区块或由小结页触发（≥1 题，>15 题按 10–20% 取 2–3 题）；『再做一次』文案改为『再试一次（剩 1 次）』，用尽后改为『看解析，进错题本』；第二次答对后从错题本移除。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |
| 模板 | 模板改造：11 套教学模板的测验页统一升级为『2 次机会 + 3 级提示 + 选项级错因 + 课末重现』，优先光合作用、勾股定理、凸透镜成像、水循环、酸碱中和、分数入门、火场逃生、山居秋暝、丝绸之路、Python 入门（每套 3–5 题，至少含 1 道多选或判断），并在 script 中写清每个干扰项的错因与提示文案。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |
| UX/课堂 | 课堂投影与键盘操作：选项字号下限提高到 24px（投影可读）；支持 1–4 / A–D 选择、Enter 提交、H 提示、R 重试，兼容翻页笔；重试按钮不要与『下一题』放在同一位置以免肌肉记忆误点；accessibleText 补上提示层级、剩余尝试次数、错因与解析入口。 | 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型） |

### 6.1 学习科学证据与效果边界（互动题型与反馈机制）

- [高 · 运行时] 给 quizChoice 增加「三级反馈阶梯 + 多次尝试」状态机：第 1 次错只给 hint 并高亮排除项（KCR/提示级），第 2 次错显示 explanation 完整解析（elaborated 级），第 3 次错揭示答案 + 给变式或对比；首错不得直接亮出正确选项。依据：KR 0.05→KCR 0.32→EF 0.49；reinforcement 0.24→corrective 0.46→high-information 0.99；有反馈 0.73 vs 无反馈 0.39。
- [高 · 运行时] 把「步骤级（step-level）即时判定」从 quiz 扩展到 matching / sortable / fillBlank / slider / hotspot：matching 每连 1 对即判对错并给 hint；sortable 每次拖放即检查相邻/位置关系；slider 拖动时实时显示目标区间与偏差；fillBlank 逐空判定。依据 VanLehn：answer-based 0.31 vs step-based 0.76；交互粒度到步骤级即触顶。
- [高 · 运行时] 在 quizChoice 数据结构中新增 attempts / hint / solution / feedbackMode（instant\|chapterEnd）字段，运行时统计 attempts、firstTryCorrect、corrected 并写回 variableName（扩展为 attempts、firstTryCorrect、corrected 三个变量），让 act.branch 能据「是否首答正确 / 是否已订正」分支到不同难度与剧情。
- [高 · 运行时] 新增信息型「连击 / 掌握度」反馈组件（可与现有 progress 节点组合）：显示「连对 3 题」「本章还差 2 题」等有信息的进度，而不是公开分数排行榜；连击只给视觉与音效正向反馈，不做扣血/倒计时惩罚。依据 gamification 0.49/0.36/0.25 与 Hanus & Fox 的排行榜反噬。
- [中 · 运行时] 错题队列 + 间隔再现：答错的题进入队列并在 2 题后、下次打开（约 24h）与 7 天后再现；用 localStorage 存错题 id、上次答错时间、下次复习时间（按保持期 10–20% 规则或半衰期估算），并在每次打开时优先弹出 1–2 道旧错题。
- [中 · 运行时] 双轨反馈时机：全课 80% 题目用题目级即时反馈，20% 高阶迁移题改为章末「延时回顾页」统一揭示并逐题给解析汇总。依据 Kandemir 2026 平均 g=0.03（时机本身非主杠杆）与 van der Kleij 即时 0.46、延时 0.22（n.s.）。
- [高 · 模板] 为 11 套教学模板统一重排节奏：每 2–3 页放 1 个 10 秒互动，每章末放 3–5 题低风险小测；当前 11 套模板共约 45 个 quiz（2–9 题/套、约 0.3–0.4 题/页）且多为单次判定且无重试，先在 photosynthesis、pythagoras、poemMountainAutumn 三套试点后再铺开。
- [高 · 模板] 为每套教学模板补 1 个「开场先猜」页（prequestion / productive failure）：用热点或滑块让学生先预测结果（如光照增强后 O₂ 量如何变），不给对错、不扣分，随后在讲解页揭示；初中及以上适用，小学模板改为「先示范后模仿」。依据 prequestion g=0.54（specific）/0.04（general），PS-I g=0.36，2–5 年级反向。
- [中 · 模板] 增加「解释型题卡」：在 fillBlank 中加入「因为__，所以__」式自我解释空，或新增 explain 题型（给结论 + 3 个理由选项，要求选并写一句解释）；依据 self-explanation g=0.55、概念化 0.87、前指向提示 0.70。
- [高 · 编辑器] quiz 属性面板增加「反馈阶梯」配置区：hint / explanation / reveal / maxAttempts（默认 2–3）/ 反馈时机（即时 \| 章末）/ 正确率提示；并实时显示当前项目「Active：Constructive：Passive」比例与「本页互动数」，当连续多页只有 Active 节点时提示加生成型题。
- [中 · 编辑器] 加入「学段 / 先验知识」标签（小学 / 初中 / 高中）并联动脚手架默认值：低先验 → 例题 + 提示 + 渐隐；高先验 → 直接挑战 + 做后看解析；同时提供「题型配比体检」建议混合题型（选择+填空+配对+排序）而非清一色选择题。依据 expertise reversal +0.505/−0.428，mixed 0.80 > MCQ 0.70 > 简答 0.48。
- [高 · UX/课堂] 统一反馈动效与时长规范：操作确认 <100ms；正确反馈 150–300ms（勾选 + 轻量缩放 + 短音），错误反馈 200–400ms（6px 抖动，不闪红屏、不弹窗遮题）；移除非任务相关的彩带/粒子（seductive details 移除 g=1.00，动画本身 0.26 n.s.），只保留反馈类特效。
- [中 · UX/课堂] 投影模式专项：题目选项不超过 4 个、题干 ≤2 行、解析揭示只显示 ≤3 行要点（其余由教师口述）；1920 画布下题干字号不小于 28px；并在 15 秒无操作后给出提示高亮、20 秒后显示引导。
- [中 · 声音] 声音只做信息性反馈：答对短音 <300ms（上行两音）、答错低音 <250ms（非惩罚性）、连击升调；全局可静音；去掉循环 BGM 与「错误警报」式负反馈音；现有模板的 chime / 点击音可按此统一成一套 feedback 音效预设。
- [中 · 导出] 导出独立 HTML 时写入本地学习记录：每次作答的 attempts、firstTryCorrect、最常错题、nextReviewAt（localStorage），离线重开时自动弹出到期错题，并生成离线「学习报告」页（首答正确率、平均尝试次数、错题 Top 5）。
- [低 · 导出] 导出前做「教学法体检」：校验每个互动节点 explanation 非空、至少 1 次重试机会、有 hint 字段、读屏文本完整（沿用现有 accessibleText），并对缺少反馈阶梯的题给出阻断或警告。
- [低 · 模板] 把「点击热点 / 翻转卡片 / 标签页」等纯 Active 节点升级为生成型：先要求选/猜/排序，再翻转揭示；模板中为每个热点配 1 个「你猜这里会发生什么」的二选一，避免 ICAP 的 Active→Constructive 断裂。
- [低 · 模板] 为模板增加情境化「关卡叙事」（如光合作用 = 植物能量工厂），只做轻量游戏小说不做排行榜；依据 Sailer & Homner：game fiction 与 social interaction 调节行为结果，但叙事不得遮挡知识本体。

### 6.2 05 互动题型分类与玩法机制设计（10 秒级游戏化闭环）

- [高 · 运行时] 新增 runtime/questionSession.ts 统一答题状态机与反馈事件总线：为 quizChoice / matching / fillBlank / sortable / slider 维护 {attempt, maxAttempts:3, scoreBand:[100,70,40,0], hintLevel, combo, stars}；各视图只上报 submit/result，由状态机统一发 feedback 事件（可驱动动画、音效、变量、条件分支）。验收：pointerup 后 ≤100 ms 出现首个反馈，整段反馈 ≤600 ms 且不阻塞下一次点击；结果同步写入项目变量供分支使用。涉及现有 src/runtime/quizView.ts、matchingView.ts、fillBlankView.ts、sortableView.ts。
- [高 · 运行时] 实现三级提示台阶 + 尝试门控 + 星级计分：节点新增 hints[3]（L1 概念线索/高亮线索区，L2 缩小范围/排除 1 个干扰项，L3 示范步骤），L1 失败 1 次后出现、L2 失败 2 次后出现、L3 由「查看解析」主动触发；提示展开至少 2–3 s 才能继续（或打字机式展开）；第 3 次失败自动展示答案与 1 句原因；用星级（1 次过 3★、2 次 2★、3 次 1★）替代扣血，进度永不清零。
- [高 · 运行时] 排序节点补齐非拖拽操作并优化拖拽手感：每行加「上移/下移」按钮（≥44×44 设计 px）与「点选→点目标位置」模式，支持 Tab/方向键/空格；拖拽时被拖项中心越过邻项边缘才换位，重排动画 100–150 ms，加磁性吸附与落点高亮；检查失败只高亮第一处相邻逆序并给 1 句线索，而不是整题判错。改动集中在 D:\实验项目\langchain-next-demo\.claude\worktrees\pixi-lowcode\apps\pixi-lowcode\src\runtime\sortableView.ts。
- [高 · 运行时] 增加轻量「手感反馈」层并复用现有动画预设：正确=0.18 s 弹性回归（scale 1.0→1.12→1.0）+ 6 粒子 + 短音 + 「+100」飘字；错误=120 ms 水平微震（±4 设计 px）+ 柔和低音 + 1 句线索；3 连对/5 连对/通关分档升级（通关才用 0.10–0.12 s hit-stop、20–30 粒子、≤0.6 s 庆祝且可跳过）。全部读取 prefers-reduced-motion 与「减少震动/闪烁」开关，降级为颜色+图标+文字；可复用 animator.ts 与现有「脉冲/弹跳/弹性放大/数字滚动」预设。
- [高 · 运行时] 连线配对改为「练习模式逐对即时判定」＋「挑战模式统一判定」：默认 click 模式先点左卡再点右卡；练习模式连对即绿线锁定并加小升级音，连错 120 ms 闪红后弹开并给一句线索（如「它主要影响哪个环节」）；挑战模式统一检查并给部分分；每页 4–6 对；拖拽模式为可选，需加磁性吸附与点击替代。现有 src/runtime/matchingView.ts 已有 click 模式和检查/重做，可在其上叠加即时判定与尝试计数。
- [高 · 运行时] 课堂模式下的填空题默认改为「词卡点选填空」：3–5 个空 + 4–7 张可点词卡（含 1–2 个干扰词），点词卡飞入空位、点空位可取回；自主练习模式保留键盘输入。两种模式共用同一判题与同义答案校验（去空格、全半角、大小写、可配置同义词）；逐空标绿/红，解析默认折叠，仅给 1 句线索。
- [中 · 运行时] 滑块探究增加「目标区间挑战」：编辑态填写 targetMin/targetMax 与 3 级提示；运行态显示当前值、目标带与差距条，进入区间即完成并触发反馈；探索模式保持实时联动；轨道高 ≥44 设计 px，点击轨道任意处可跳值（WCAG 2.5.7 的滑块范例）；提示用趋势箭头，不直接给数值。
- [中 · 运行时] 把步骤条与热点改造成可判题玩法：stepper 增加「预测下一步」模式（隐藏后续步骤，3–4 个候选下一步，点对推进、点错 120 ms 抖动重试，保留原演示模式与 8–10 s 分段前进）；hotspot 增加「找 2–4 处隐患/结构」寻宝模式，显示已找计数，点错给冷热提示与 1 句线索。
- [高 · 模板] 把 11 套教学模板改造成「3–5 关 × 10 秒」关卡链：每页 1 个主互动 + 顶部 3–5 段进度条 + 页末 1 个综合挑战；示例：光合作用=配对(4 对)→排序(4 项)→滑块（光强/CO₂ 目标区间）→填空(3 空)→总结选择题；凸透镜成像=滑块物距→像距目标挑战→填空；火场逃生=排序逃生步骤→热点找隐患→选择题；山居秋暝=意象配对→诗句排序→填空；分数入门=分数配对→大小排序→滑块等分；水循环=热点标注→排序→填空；Python 入门=排序代码行→填空关键字→预测输出。
- [高 · 编辑器] 编辑器为 quizChoice / matching / fillBlank / sortable / slider / stepper 增加「容错与反馈」配置区：attempts、scoreBand、hints[3]、每个错误选项的 misconception 标签与反馈文案、正确/错误提示语、解析展示时机（立即/折叠/三次后）、是否允许重做、是否课堂词卡模式；并内置「题目体检 lint」：配对数 >6、排序项 >7、空 >4、选项 >4、干扰项缺误区标签、L1 提示在首次尝试前可见、单行 >20 字等给出警告与一键修复建议。
- [高 · UX/课堂] 新增「课堂主持模式」（无终端）：播放器加「全班作答」浮层——A/B/C/D 超大按钮（≥88 设计 px）+ 键盘 A/B/C/D + 教师点选共识答案；取消自动失败倒计时，改为可暂停的 3–5 s 等待呼吸环与讨论计时器（默认 15–30 s，不自动判错）；答题后显示选项分布条与「再想想/看线索/下一关」；附带全屏手势提示卡（A/B/C/D、对/错、手贴胸口）。支持教师使用翻页笔/键盘控制。
- [中 · 声音] 新增离线可用的 Web Audio 轻量音效包：success 120–180 ms 上行双音、partial 单音、error 100–150 ms 柔和低音（不用刺耳蜂鸣）、combo tick、complete 300–500 ms 三音和弦；首次用户手势解锁 AudioContext；默认音量 ≤0.6，提供 M 键静音与「课堂静音」开关；导出 HTML 时内联合成代码，不依赖音频文件或网络。
- [高 · 导出] 导出独立 HTML 时打包新增的 questionSession / 反馈动画 / 音频合成 / 无障碍开关逻辑，零外部请求、file:// 可运行；导出产物内置键盘操作、aria-live 结果播报、reduced-motion 与静音偏好；发布前用无网络环境 + Electron 打开做冒烟测试，确认音频在首次点击后可播放、无 CORS/字体请求。
- [中 · UX/课堂] 课堂大屏与无障碍收尾：所有题目支持 Tab 聚焦 + Enter/Space 操作 + 方向键重排；判题结果用 aria-live 播报（「正确，第 2 次尝试，70 分」）；按 1920×1080 画布给足目标（主按钮 ≥68 设计 px、普通 ≥36 设计 px），排序行高 ≥64 设计 px；正确/错误同时用图标、文字、颜色、形状表达；对「颜色对比不足/只看颜色」做检查。

### 6.3 分支情境、选择后果与角色扮演（第 05 轮专题调研：互动题型与玩法机制）

- [高 · 模板] 先做「零新节点」的分支情境 MVP：在火场逃生模板（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/templates/fireSafety.ts）把现有「门把手情景判断卡」扩成「楼层安全员」角色扮演——3 个决策点（发现走廊浓烟：开门查看/摸门把手/退回房间？→ 走廊被烟封：走楼梯/乘电梯/回房封门？→ 报警与集合：先报警/先喊人/先拿物品？）、每点 3 个合理选项、2 个汇聚点、4 个结局（安全撤离/受困待援/受伤/失败+辅导）。用现有 quizChoice 或 button+Interaction 的 branch/setVariable 写状态，flipCard 翻面揭示后果，progress 做时间/安全条，tabs 做多角色证词视角，timer 可选 15 秒（默认关闭）；先验证 10 秒闭环再决定是否新增节点。
- [高 · 运行时] 新增 scenarioChoice 决策节点（或在 quizChoice 上加 mode:'scenario'）：prompt ≤ 40 字；2–3 个 options，每项含 text（≤18 字）、consequence（≤40 字）、tier（natural/tip/corrective）、stateEffects（如 {fire_time:-10, fire_safety:+5}）、next（next/retry/page/node）、isBest。内置 attemptPolicy '2n1c'：第 1–2 次错只展示 consequence，第 3 次展示 corrective 并推进；每次选择写变量并追加路径日志（scenario_path = concat(scenario_path,'A>')）。视图实现参照 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/quizView.ts 的 hooks.setVariable 写法，动作复用 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 的 setVariable/branch；时间预算：按下 ≤100ms 反馈、≤300ms 出现后果首行、1.5–2.5s 呈现完毕、≤2s 可点「继续/回退」。
- [高 · 运行时] 状态条 HUD + 「后果优先」反馈：页面角落常驻 2–3 条 0–100 状态条（时间/安全/信任），变量变化时 240–320ms 缓动并飘出 +5/-10；选后先播角色/环境反应（后果卡 2–4s、可点击跳过），不先打红叉；第 3 次错误才展开「发生了什么 → 为什么重要 → 下次怎么做」三行纠错卡。变量更新沿用 player 的 refreshVariableViews；阈值判定用 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/expression.ts 的 clamp/if 表达式。
- [中 · 运行时] 检查点、回退一步与变量快照：在 player 中为每个汇聚页记录 {variablesSnapshot, attemptCounts, pathLog}；每 3 个正确决策压一次栈；结局页同时给「回到上一步」和「重新开始」；回退恢复快照（参考 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 约 752 行已有的 snapshotVariables 思路），重新开始还原全部初值并清零尝试计数，避免上一局状态泄漏。仅对不可逆高风险选择使用终止性失败。
- [高 · UX/课堂] 结局复盘页：用时间线卡片展示「你的决策路径 A→B→A」，逐步对照「示范路径」，在分歧点标注「你选 X，时间 -10 / 信任 -15」；显示「已发现 2/4 个结局」；提供「重新选择第 2 步」「重新开始」「再玩一次找其他结局」。复盘页同时作为课堂讨论锚点，附 3 个问题：你为什么这样选/另一个选项会怎样/现实中你会怎么做。
- [高 · 编辑器] 分支地图编辑器：在 Inspector（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/components/editor/inspector/TypeSpecificFields.vue、ActionListEditor.vue）之外新增「分支地图」面板，用节点-连线图 + 表格双视图编辑决策点/选项/跳转/状态增减；实时校验：无结局路径、不可达节点、循环无出口、选项数 <2 或 >4、选项长度差 >30%、路径长度差 >50%、未声明状态变量、跳转目标不存在；点击节点可在画布定位并「从该节点试玩」（类似 H5P Start preview）。
- [中 · 编辑器] 为 scenarioChoice、状态条、路径日志在 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/defaults.ts 与 src/shared/validation.ts 增加默认值与校验：默认 2 选项、2n1c、状态初值 50、上限 100、clamp 0–100；校验变量已在 project.variables 声明、状态变量不与 quiz 的 variableName 冲突、跳转目标存在；校验不通过不允许导出。
- [中 · 模板] 再挑 4 套模板各加 1 个约 3 分钟的分支情境（复用同一套状态条、复盘页）：《水循环》做「水利调度员」（泄洪/蓄水/提前预警，状态为下游安全与库容）；《丝绸之路》做「商队领队」（绿洲补水/穿沙漠/绕行，状态为水与信誉）；《酸碱中和》做「实验室安全员」（先加水还是先加酸、护目镜与溅出处理）；《机场英语》做「值机/安检对话树」（2–3 轮对话选择，状态为乘客情绪与办理时间）。
- [中 · 声音] 分支反馈音效分层（WebAudio 合成、无外部资源）：选项按下 60–80ms 轻 tick；自然后果用中性「闷响/纸张」声而非刺耳错误音；状态条上升用 120–200ms 上行音、下降用下行音；进入检查点或解锁结局用短促上行提示；纠错卡用温和提示音；全部受静音开关与 prefers-reduced-motion 控制，导出体积增量控制在 10–20KB。
- [高 · 导出] 独立 HTML 导出适配：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/export-entry.ts 注册 scenarioChoice 视图、HUD 与复盘页；导出数据内嵌分支图、变量初值、路径日志；用 localStorage 保存结局图鉴（key 如 pixi-scenario:<projectId>:endings）与上次路径；支持 ?mode=teacher（隐藏分数、讲师控制分支、显示示范路径）与 ?mode=review（直接进复盘）；离线无网络依赖，运行时增量目标 ≤30KB（未压缩）。
- [中 · UX/课堂] 10 秒闭环的键盘与无障碍：1/2/3 选选项、Enter 确认、R 回退一步、Esc 调出路径条；选项必须具备按钮语义（Tab 可达，读屏朗读「选项 2，共 3 个」），换页后焦点移到标题；可点区域 ≥44px；文本对比度 ≥4.5:1（含激活态）；不自动播放视频、不自动推进；提供 reduced-motion 降级。导出 HTML 也保留 DOM 可访问层（参考 src/runtime/accessibility.ts、src/shared/accessibleText.ts）。
- [中 · UX/课堂] 课堂「全班投票/共识」模式：投影页显示当前决策点与选项，教师点击「揭晓」后显示全班举手/投票分布（可手工录入 4 组人数或点击计数），再请各组代表说明理由后进入下一节点；把结果记为 class_choice_1..n，复盘页显示班级路径分布（路径频次表/桑基图）、最常错选项 Top 3 与平均用时。对应 Mission US 的小组共识与 colabyard 的决策地图回放。
- [低 · 编辑器] 「分支情境向导」：5 步表单（① 目标决策/行为 ② 角色与时间压力 ③ 理想路径 ④ 2 个真实误区 ⑤ 三试反馈与结局），自动生成 12–15 个节点的 branch-and-bottleneck 骨架并套用 schemaChoice 默认值；导出前给出成本估算：3–4 决策 ≈ 2–6 人时，45 分钟情境 ≈ 300–400 小时。对应 Tucker 的 12–15 passage 与 SaskOER 设计工作表。

### 6.4 第 05 轮：热点探索、解谜、密室逃脱与模拟实验（探索型玩法的游戏化闭环）

- [高 · 运行时] 把热点升级为「探索点」节点：在 HotspotNode 增加 role（info/target/decoy）、key、clue、wrongFeedback、found 字段（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/shared/types.ts）；createHotspotView 点击 target 时维护页面级 foundCount/targetCount 并写入变量（复用 setVariable + branch），已发现态显示对勾+降饱和，再次点击只回顾不重复计数；全部发现时触发 all-found 交互（可挂 gotoPage、playAnimation、playAudio）。脉冲只对未发现目标运行，并在约 3 个周期（5.7s）后停，避免持续阻止播放器空闲停帧（当前 isBusy 会让脉冲一直占用渲染）。
- [高 · 运行时] 标准「发现反馈配方」：点击后 ≤100ms 先给按压回声，随后 220ms pop（scale 1→1.12→1，easeOutBack）+ 300ms 环形扩散 + 6–12 粒子（复用 effectView）+ 上行短音 + 飘字「+1 线索」+ 计数胶囊弹跳；全部完成用 20–40 粒子、100–150ms hit-stop、1.05–1.10 轻缩放，总时长 ≤800ms 可跳过；接入 reducedMotion 时降级为静态描边+文字确认；闪光 ≤3 次/秒。
- [高 · 运行时] 三阶渐进提示 + 空闲/误点检测：页面 25s 无有效操作 → 未发现热点光晕加强（脉冲加速度）；40s → 底部 1 句方位/属性线索；60s 或连续 3 次误点 → 高亮 1 个目标并展开说明。免费、不扣分、可随时点「求助」，记录 hintCount 与使用时刻供复盘；文案用「线索/建议」而非「答案」。
- [高 · 运行时] 探索/挑战双模式：探索模式无计时、不扣分、无限重试、无连击；挑战模式可选可见倒计时 60–180s/页、连击 5–8s 窗口最高 ×5、误点只影响评星。剩 20% 时间变色 + 轻提示音，归零进入「时间到·重试/看解析」而非失败页；禁止隐藏计时；模板可声明默认档位，播放器入口可切换。
- [中 · 运行时] 「接近答案」部分反馈：为 fillBlank / matching / sortable / quizChoice（submit 模式）增加「仅剩 N 处不对」或分组确认（3 项一组）信号；一次提交回传错项计数与可定位的错项组；连续 3 次失败冻结 1.5s 后展示 1 条定位提示。避免全有全无，也避免逐格即判导致暴力试填。
- [中 · 运行时] 元谜题「组合锁」：新增轻量锁组件（可复用 fillBlank 输入或 sortable 拖动），由 3–5 条被发现线索推出 3–4 位数字/符号码；逐位反馈（对/错/接近），集齐线索前不可输入；解锁成功触发全完成庆祝并推进页面。
- [高 · 模板] 新增 2–3 套 10–15 分钟探索解密模板：①「光合作用·温室寻踪」把现有 3 热点页扩成 6 线索点 + 1 元谜题（CO₂、H₂O、光、叶绿体、O₂、葡萄糖 → 拼反应式）；②「火场逃生·隐患排查」5–7 个隐患热点 + 2 个误区 + 可选 180s 计时；③「丝绸之路·文物寻踪」地图 6 热点按路线解锁。统一结构：情境 60–90s → 自由探索 3min → 分享 1–2min → 挑战 2–3min → 复盘 60–90s。
- [高 · 编辑器] 编辑器「探索任务」向导与校验：在 HotspotFields（D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/components/editor/inspector/fields/HotspotFields.vue）增加目标/线索/错误反馈/提示文案/发现后动作字段与「发现目标」开关；校验：本页目标 3–7 个、每目标有正确反馈+线索、至少 1 条错误区反馈、目标热点 ≥72×72 设计像素、至少 1 条渐进提示、all-found 有反馈；一键生成计数变量与 all-found 条件分支（setVariable + branch 草稿），并加「模拟点击」走查。
- [高 · UX/课堂] 热点可用性改造：把可见圆点直径从当前约 20 设计像素放大，命中区从「节点外扩 10px」（48×48 → 68×68，1280 投影约 45px，见 runtime/viewUtils.ts 的 hitAreaFor）扩到 ≥88–96 设计像素，标签胶囊也纳入点击区，相邻热点中心距 ≥24 CSS px；默认点击展开/切换，hover 仅桌面增强；键盘/读屏可达（Tab、Enter/Space、播报「已发现 3/7」）；减少动效时保留静态光环。
- [中 · 模板] 课堂协作脚手架：每个探索模板附 4 张角色卡（操作员/记录员/预测员/报告员）与每 3–5 分钟轮换提醒；投影模式显示「本轮操作员」与观察员任务（写下 1 个预测、记录 1 条发现）；加入「先预测后验证」小控件；单站活动限 10–15 分钟，回应旁观者 15 分钟掉线。
- [中 · 运行时] 自动复盘页：探索结束后自动生成（可套用现有页面/模板）：已发现 N/M、平均发现用时、提示次数、误点次数与 Top 3 误点位置及对应正确解释、最长卡点；支持「重玩本页/重玩全课」。数据由运行时收集并写入 report 变量或对象，方便教师用 1–2 分钟讲评（对应 5–15 分钟活动的 debrief）。
- [中 · 声音] 音效规范：发现音用上行音阶（如 C5→E5→G5→A5→C6，每次发现升 1 级，单音 ≤180ms），误点音 80–120ms 低沉双音，全收集用 0.4–0.8s 短和弦；同时发声 ≤2 层；全局一键静音并记忆；「静音 + 减少动效」时仍能靠文字与计数判读结果。
- [中 · 导出] 离线导出与复位：独立 HTML 自包含探索状态（计数、已发现、提示次数、复盘数据），不依赖外链（交互电影外链点击仅 8/82）；延伸内容用内嵌抽屉/flipCard；提供「教师重置」一次清空变量、显隐与热点已发现状态（Ceros reset 仅重置 SDK 内部状态的教训）；可选把探索记录写入 localStorage 并导出 JSON。
- [低 · 导出] 探索事件埋点：记录每个热点的首次发现时刻、点击/误点次数、提示触发、首次答对时间与放弃页；离线 HTML 用 localStorage 汇总并支持导出 CSV/JSON，供教师二次讲解与模板迭代。

### 6.5 互动题型与玩法机制（第 05 轮：21 类互动节点的游戏化闭环与低代码实现）

- [高 · 运行时] 建 `src/shared/judging.ts` 纯判定函数 + `src/runtime/activityBus.ts` 统一判定/反馈总线：新增 ActivityOutcome/RunState/RunSummary/GameplayConfig；RuntimeHooks 暴露 bus；每节点保留旧变量写入（quizChoice 'correct'/'wrong'、fillBlank/matching/sortable '1'/'0'、slider 数值、stepper 索引）保证模板不回归。先写 node 单测覆盖 8 类判定与罚分公式。
- [高 · 运行时] 落地统一 `ActivityMachine`（idle→active→judging→correct\|wrong→retry/hint→review→completed）：判定锁 300ms、attempts 默认 2/3、答对锁定、次数用尽进 review、review 允许不计分重试；timerView 现有 idle/running/paused/finished 并入同一工厂；`onEnter` 按 resetPolicy（默认 keepBest）重置本地状态。
- [高 · 运行时] 新建 player 级 `FeedbackLayer`（对象池 + 稳定 overlay 容器，不挂在 quizView.rebuild 会清空的子节点上）：订阅 bus 事件输出小/中/大三档（正确 pop 180–250ms + 8–12 粒子；错误抖动 200–250ms ±6–8px；连击 3/5/10 中庆祝；结算 600–900ms + 40–60 粒子）；实现 `isBusy()` 与 `wakeTicker()`，reduced-motion 降级为 ≤150ms 淡入/颜色。
- [高 · 声音] WebAudio 合成音效管理器（不内嵌音频资源）：press 15–60ms、correct 120–220ms 上行、wrong 150–250ms 柔和下行、combo 300–500ms 每级 +1 半音（封顶 +3）、结算 500–900ms；首次用户手势解锁、沿用静音按钮、同音 >10 次/分衰减；无 AudioContext 时静默降级。
- [高 · UX/课堂] HUD 与结算面板：在 `player.ts` DOM 层新增 `.plc-hud`（得分滚动 350–600ms、连击芯片 2 连起 180–250ms pop、已完成 4/8、进度条预填 15–20%，pointer-events:none 不挡控制条）；把 `.plc-ended` 升级为结算（星级 60/80/95 逐个弹 350ms、首次正确率、用时、提示数、复习错题 n / 再来一次），aria-live 播报摘要，点击可跳过。
- [高 · 运行时] `quizView.ts` 升级：接 bus 后 attempts=2；首错只标错项 + 选项级 tip/一级提示，第二错才显示答案与解析；多选部分分（对项加分、错项减分，下限 0）；`checkMode` 作为即时/提交触发；保留 'correct'/'wrong' 变量写入；先改 pythonBasics(9 题)、fireSafety(7 题)、componentGallery(6 题) 做样板。
- [高 · 运行时] `fillBlankView.ts` 升级：逐空部分分（correctBlanks/total）、每空 hint（`blanks[i].hint`）、拼写容错开关（3–9 字符容 1 错、>9 字符容 2 错）、`caseSensitive` 开关、Enter 提交与焦点顺序；第一次提交只标错空不露答案，第二次或点查看答案后揭示错误空与解析；保留 '0'/'1' 变量。
- [高 · 运行时] `matchingView.ts` / `sortableView.ts` 升级：默认 3 次尝试、逐对/逐位部分分、已正确项锁定；sortable 增加单击替代（点选条目 → 上移/下移/移到第 n 位按钮）与键盘操作，matching 的 drag 模式也强制可切 click；拖拽改用 pointerdown + globalpointermove + pointerup/pointercancel + 指针捕获，起拖阈值 4–6px、吸附 12–16px，命中区 ≥48 设计像素（移动端 ≥24 CSS px）。
- [高 · 运行时] `hotspot` 升级为『探索收集』：每页热点自动成组（默认 5–8 个），已访问打勾并显示『已发现 3/6』徽标，15–20s 无操作对未发现热点闪 1.5s 提示，全发现触发中庆祝并写 `_hotspotsDone`；作者零配置默认启用、Inspector 可关闭。优先改共有 154 个热点的模板（poemMountainAutumn 14、fractionIntro 14、pythonBasics 13、flowpilotQuickstart 13）。
- [高 · 模板] 模板玩法化排名批改：按调用量 hotspot(154)→quiz(72)→fillBlank(39)→matching(36)/sortable(35)→slider(30)/stepper(31)；先改 pythonBasics、fireSafety、fractionIntro、componentGallery 四套：每套加 1 个开局任务、2–3 个带连击/提示的判题活动、1 个章节结算与 2–3 题错题回顾；之后扩展其余教学模板，保持知识点与题干准确。
- [高 · 编辑器] 编辑器 Inspector 新增『玩法』区块：预设下拉（随堂练习/挑战赛/探索收集/模拟探究）+ 常用开关（重试次数、提示、是否计时、是否显示解析）+ 高级折叠（score/combo/stars/passScore/revealAfter）；实时显示『满分/达标线/星级阈值』；提供『试玩本节点』；同步在 `defaults.ts` 写默认值、`validation.ts` 显式 normalize 与 clamp，并加导入导出往返测试防止字段丢失。
- [高 · 导出] 独立 HTML 导出适配：ExportOptions 增 `showHud`/`enableSound`/`showSummary`/`gameplayMode`；运行时内联新 bus/反馈层/合成音效（无外链、无新依赖），旧项目缺 gameplay 按默认运行；`gameplayMode:'off'` 回退旧行为；验收覆盖 reduced-motion、静音、WebAudio 被禁、file:// 离线打开；`npm run build:runtime` 后对比体积，+30 KB raw / +8 KB gzip 告警。
- [高 · UX/课堂] 可访问性控制层：借 `getOverlayHost()` 建可聚焦 DOM 控件（quiz 选项按钮 1–4/A–D + Enter 提交；matching 左右点选；sortable 上移/下移/移到第 n 位；slider 输入框精确值），`role="group"` + `aria-live="polite"` 播报『回答正确，连击 2，得分 80』；正误用形状+文案+音高多通道；对照 WCAG 2.5.7/2.5.8 做验收清单。
- [中 · 运行时] 模拟类三节点升级（探索预设）：slider 加 target/tolerance（5% 量程）与 冷/温/热/命中 四带、pointerup+120ms 判定；stepper 加 order 模式复用排序判定与 click 替代；timer 升级为回合事件源（tick 250ms/1s、可见性暂停、超时不判失败、`_timeLeft` 只读），先用于 opticsLens、photosynthesis、chemistryNeutralization、fractionIntro。
- [高 · 运行时] 分步落地路线与门禁：批次 A（总线 + 状态机 + quizChoice/fillBlank + 单测）→ 批次 B（FeedbackLayer + 音效 + HUD/结算 + matching/sortable）→ 批次 C（hotspot/slider/stepper/timer + 模板改造 + 编辑器预设 + 导出/无障碍）；每批结束跑 `npm test`、Playwright e2e、`npm run build` 与运行时体积对比，并人工验收静音/减少动效/投影距离可读性。
- [中 · 运行时] 运行时只读变量接入 `evaluateCondition` 与 `getVariableValue`：支持 `_score`、`_combo`、`_completed`、`_stars`、`_timeLeft`、`_hotspotsDone`（不写入 project variables，不参与 `variablesSignature()/snapshotVariables()`），供页面门禁（completed≥3 或 score≥80 解锁下一关）、分支（correct/wrong/review 三路）与条件动画使用。

### 6.6 第05轮专题：测验题、提示阶梯、容错重试与纠错反馈（互动学习设计与游戏化题型）

- [高 · 运行时] 把 quizView.ts 的判题改成显式状态机：idle → selected → judged(attempt 1/2) → retryable → exhausted → resolved；新增 attempts（默认 2）、attemptIndex、earnedRatio（1 / 0.5）、hintsUsed；把结果写入运行时评分变量（如 quiz_score 累加 1 / 0.5）。同时修正 QuizFields.vue 第 185 行提示『答对写入 1，答错写入 0』与 quizView.ts 第 236 行实际写入 'correct'/'wrong' 的不一致。
- [高 · 运行时] 反馈分层：点选后 ≤100ms 只做选项变色、勾叉、轻微缩放弹跳和短音效；150–250ms 后再淡入一行错因反驳；解析默认收进『为什么？』折叠按钮或底部抽屉，不要像现在这样判题后在 footer 直接展开整段 explanation 与状态文案同时出现。
- [高 · 运行时] 提示阶梯数据模型与交互：QuizChoiceNode 新增 hints[]（每项 {text, level: 1\|2\|3\|4, penalty}）；首次答错后或停滞 8–12 秒才浮现『需要提示吗？』；逐级解锁、不显示总条数；用提示后按 0.9 / 0.75 / 0.5 / 0 折算得分，并强制『再选一次』才算完成。
- [高 · 编辑器] 编辑器 QuizFields.vue 扩展：每个选项增加『错因标签 ≤8 字』『错因反馈 ≤30 字』；题目增加『可重试次数 0–3』『第二次得分比例』『提示阶梯（4 行）』『掌握目标 80 / 90 / 100』『是否进入错题本』；沿现有选项 2–6 个上限，单选时校验恰好 1 个正确项，并同步更新 validation.ts 与 defaults.ts。
- [高 · 运行时] 课末错题重现：运行时维护 missed 题目列表，新增『错题重现』区块或由小结页触发（≥1 题，>15 题按 10–20% 取 2–3 题）；『再做一次』文案改为『再试一次（剩 1 次）』，用尽后改为『看解析，进错题本』；第二次答对后从错题本移除。
- [高 · 模板] 模板改造：11 套教学模板的测验页统一升级为『2 次机会 + 3 级提示 + 选项级错因 + 课末重现』，优先光合作用、勾股定理、凸透镜成像、水循环、酸碱中和、分数入门、火场逃生、山居秋暝、丝绸之路、Python 入门（每套 3–5 题，至少含 1 道多选或判断），并在 script 中写清每个干扰项的错因与提示文案。
- [高 · UX/课堂] 课堂投影与键盘操作：选项字号下限提高到 24px（投影可读）；支持 1–4 / A–D 选择、Enter 提交、H 提示、R 重试，兼容翻页笔；重试按钮不要与『下一题』放在同一位置以免肌肉记忆误点；accessibleText 补上提示层级、剩余尝试次数、错因与解析入口。
- [中 · 运行时] 错题本与 1/3/7 天复习：用 localStorage（键前缀 fx-quiz-*）保存 {questionId, missCount, dueAt, lastResult}；下次打开时按到期优先出 5–8 题复习；导出独立 HTML 也内嵌同样逻辑，并提供『清空答题记录』；课堂投影不显示他人记录。
- [中 · 运行时] 计分与连击：新增可选的『本课得分』变量与 HUD（首次答对 +1、二次答对 +0.5、用提示按 0.9/0.75/0.5 折算）；连对只升视觉连击与音高，不改掌握判定；默认不开速度分；结果写入变量后可用现有 branch/condition 接『进入挑战题』。
- [中 · 导出] 导出独立 HTML：在 exportHtml / export-entry 中确认内联新增的提示阶梯、重试、错题本与音效资源；localStorage 键加课件 id 前缀避免串课；导出包内提供『重置进度』；全程离线可用、不依赖网络与外部字体。
- [中 · 模板] 模板内置『错题回顾/再练一组』页与分支：用 quiz 结果变量（如 quiz_score = correct）通过 branch 进入『再练一组』或『挑战题』；用 progress 节点展示 80% / 90% 掌握进度条；把静态『再做一次』改为有次数说明的『再试一次』。
- [中 · 声音] 音效设计：答对上行双音 80–120ms，答错低沉短音约 100ms（不叠加、不刺耳），提示音约 150ms，连对 2/3/4 连击音阶升高；音频内嵌 WAV（沿用项目已有 WAV 提示音做法与 playAudio 动作），提供全局静音开关。
- [低 · UX/课堂] 挑战模式计时（可选）：默认关闭；开启时显示 20s 进度条，最后 5 秒仅轻微提示（避免绿黄红闪烁），计时不计入掌握与错题本，允许学生或老师随时关闭；速度奖励仅作为可选加分。
- [低 · 运行时] 教师诊断与成绩导出：运行时统计每个干扰项被选次数，若某干扰项被 >40% 答错则标记为『强干扰项/教学盲点』；导出本地 JSON 成绩单（questionId, attempt, chosen, hintsUsed, ms），不上传；供教师复核而非直接向学生下错因结论。

## 七、对应运行时 / 模板 / 编辑器文件（待设计定稿阶段汇总）

- 运行时：`src/runtime/player.ts`、`animator.ts`、`styles.ts`、`basicViews.ts`、`quizView.ts`、`matchingView.ts`、`sortableView.ts`、`fillBlankView.ts`、`sliderView.ts`、`stepperView.ts`、`timerView.ts`、`tabsView.ts`、`effectView.ts`、`export-entry.ts`
- 共享类型与校验：`src/shared/types.ts`、`defaults.ts`、`validation.ts`、`transitionOptions.ts`、`animationPresets.ts`（如存在）
- 编辑器：`src/components/editor/*`、`src/stores/editor.ts`、`InspectorPanel.vue`、`AnimationPanel.vue`、`TimelinePanel.vue`
- 模板：`src/templates/*`（20 套，优先 11 套教学课件与组件奇境）
- 导出：`vite.runtime.config.ts`、`src/lib/exportExtras.ts`、导出 HTML 独立验证

