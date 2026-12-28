# 第 01 轮：游戏化机制与动机设计（XP / 等级 / 连胜 / 连击 / 生命 / 进度条 / 解锁 / 任务 / 收集）

- 调研时间：2026-12-25 19:54（调研阶段第 1 轮）
- 调研规模：6 个方向并行联网调研、200 个去重来源、50 个代表案例、74 条落地建议（高优先级 37 条）
- 调研问题：游戏化学习中的 XP、等级、连胜、连击、生命/失败、进度条、解锁、任务、收集与动机理论在课堂/自学课件中的机制拆解与数值经验；如何设计既有游戏动力又不伤害学习动机的机制。
- 原始结构化结果：`01-gamification-mechanics.raw.json`（各方向完整字段与全部来源链接）

## 一、来源清单

- [Kahoot! Unplugged 体验官方页（中文）](https://kahoot.com/zh-CN/schools/unplugged-experiences/)
- [Kahoot 帮助中心：「无设备」体验：如何在没有参与者设备的情况下举办 Kahoot 活动](https://support.kahoot.com/hc/zh-cn/articles/38672366832669)
- [中国教育在线：学生一举一动皆量化打分？教育数字化「好经」别念歪了](https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml)
- [未来网：「学生监工」风波后，「班级优化大师」APP 重新调整：取消排名服务、个人服务免费](https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html)
- [光明网评论：一举一动都要打分？班级优化大师「优化」掉了什么](https://guancha.gmw.cn/zhuanlan/2023-06/01/content_36603644.htm)
- [珠海市教育局：进一步加强「教育APP」入校管理十条措施（珠教监管函〔2025〕2号）](https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html)
- [教育部行业标准 JY/T 0643—2025《智慧教育平台 个人信息保护通用要求》](http://www.moe.gov.cn/srcsite/A16/s3342/202507/W020250902563098499971.pdf)
- [Waugh & Andrews (2020) Diving into the Details: Constructing a Framework of Random Call Components（PMC 全文）](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/)
- [Cooper, Downing & Brownell (2018) The influence of active learning practices on student anxiety in large-enrollment college science classrooms](https://rd.springer.com/article/10.1186/s40594-018-0123-6)
- [NSF PAR: Student perspective of GTA strategies to reduce feelings of anxiousness with cold-calling](https://par.nsf.gov/servlets/purl/10134685)
- [大庆网问政：肇源县蒙古族中学课堂问题（随机提问相关）](https://wz.dqdaily.com/wlwz/2026-08-25/299943.html)
- [Educational Psychology Review (2025) Gamification on Mathematics Engagement and Motivation: A Systematic Review and Meta-Analysis](https://link.springer.com/article/10.1007/s10648-025-10108-1)
- [Learning and Individual Differences (2024) A longitudinal quasi-experiment of leaderboard effectiveness on learner behaviors and course performance](https://www.sciencedirect.com/science/article/abs/pii/S1041608024001651)
- [Learning and Individual Differences (2026) Gamification of learning and instruction（leaderboards 效果）](https://www.sciencedirect.com/science/article/pii/S1041608026000993)
- [KCI: Impacts of Badges and Leaderboards on Academic Performance: A Meta-Analysis](https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002889489)
- [Educational Research Review: Effects of reward strategies in gamified learning on academic performance: A systematic review](https://www.sciencedirect.com/science/article/pii/S1747938X26000059)
- [Simulation & Gaming (2024): Effects of Gamification on Motivations of Elementary School Students: An Action Research Field Experiment](https://sage.cnpereading.com/doi/10.1177/10468781241237389)
- [CITE Journal (2025): Learning to Be Technoskeptical（ClassDojo 分析，n=63）](https://citejournal.org/volume-25/issue-2-25/current-practice/learning-to-be-technoskeptical-engaging-preservice-teachers-in-critical-examinations-of-educational-technologies/)
- [ACM CSCW (2021): Coding Bias in the Use of Behavior Management Technologies](https://dl.acm.org/doi/fullHtml/10.1145/3461778.3462084)
- [PubMed (2025): Time on Their Side: How Visual Timers Affect Anticipatory Anxiety, Performance, and On-Task Behavior in Elementary Math Assessments](https://pubmed.ncbi.nlm.nih.gov/41440149/)
- [ACM (2021): Analyzing Student Experience of Time Trackers on Assessments](https://dl.acm.org/doi/pdf/10.1145/3478432.3499121)
- [AERA 2019: Time limit vs beat-your-time（Time-Timers 论文）](https://www.aera.net/Publications/Online-Paper-Repository/AERA-Online-Paper-Repository-Viewer/ID/1431080)
- [Journal of Experimental Education (2024): Evaluation and Time Constraint: Impact of Time Processing on Mathematical Performance](https://www.tandfonline.com/doi/epdf/10.1080/00220973.2024.2403558)
- [European PMC: The Detrimental Effects of Extrinsic Reinforcement on "Intrinsic Motivation"](https://europepmc.org/article/PMC/2742036)
- [Information Systems Research: Could Gamification Designs Enhance Online Learning Through Personalization?](https://pubsonline.informs.org/doi/full/10.1287/isre.2022.1123)
- [0913edu 区域教研：《希沃平台教学功能适配手册》（道法学科）](http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=595763)
- [0913edu 区域教研：《希沃数据功能深度应用》靶向培训材料](http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=577397)
- [大荔县洛滨初级中学课题成果（课堂互动层级设计）](http://res.0913edu.cn/uploads/2025/09/23/honeybee/articlefiles/ff9a0199766f1c9211f2e81d18a2b8de.pdf)
- [微信：这节语文课我用了一个小游戏，全班都在抢着举手](http://mp.weixin.qq.com/s?__biz=MzYzOTg5NzM2NA==&mid=2247483708&idx=1&sn=88de155e7bdca3fda6d16938e3e68352)
- [微信：从经验到循证：数智技术支撑下的高效课堂（五）](http://mp.weixin.qq.com/s?__biz=MzUzNjk1NTgzMw==&mid=2247483833&idx=1&sn=a0c65a50f72e79df6abb0ed3d2bb9d37)
- [小学数学《希沃白板在小学数学教学中的课堂应用研究》5 月阶段小结](http://res.0913edu.cn/estarfe/js/lib/pdfjs/web/viewer.html?file=%2Fuploads%2F2025%2F06%2F03%2Fhoneybee%2Farticle%2F2dc8019735d21141251823da408abfc8.pdf&_x_output_type_b6db407c4_=embedded_pdf)
- [Trae 社区：小组积分擂台——投屏自动排名，下课一键撒花颁奖](https://forum.trae.cn/t/topic/180629)
- [Trae 社区：课堂运动会——教室战队积分赛](https://forum.trae.cn/t/topic/180657)
- [Trae 社区：课堂游戏屋——集合点名抽签、分队积分、抢答竞赛、计时器等 9 个课堂小工具](https://forum.trae.cn/t/topic/180662)
- [Pearson Learning Catalytics: Automatic pacing for question delivery](https://help.pearsoncmg.com/learning_catalytics/instructor/en/Content/Topics/module_delivery_in_session/lc_automatic_pacing.htm)
- [CORE: 课堂投票系统经验规则（正确率 30%–70% 适合讨论）](https://core.ac.uk/download/301313314.pdf)
- [JEEP: Gamification in High-Visibility Contexts: Exploring Kahoot and Foreign Language Anxiety](https://jurnal.untan.ac.id/index.php/JEEP/article/view/106248)
- [Progress Learning: Balancing Classroom Screen Time with Progress Learning（无设备全班游戏实践）](https://progresslearning.com/news-blog/how-to-reduce-student-screen-time/)
- [Microsoft Learn: 使用「课堂教学」开展教师主导的课程（Presenter only 模式）](https://learn.microsoft.com/zh-cn/training/modules/design-deliver-interactive-lessons-microsoft-learning-zone/teach-class-learning-zone)
- [Zenodo: A Systematic Mapping of Negative Effects of Gamification in Education/Learning Systems（附录）](https://zenodo.org/records/4702399/files/Appendix%20-%20Articles%20Referenced%20By%20Table%20IX.pdf?download=1)
- [Northwestern College 中学 STEAM 课堂游戏化行动研究（67% 偏好协作任务）](https://nwcommons.nwciowa.edu/cgi/viewcontent.cgi?article=1703&context=education_masters)
- [Nature Humanities and Social Sciences (2025): 游戏化/课堂应答系统系统综述汇总表](https://www.nature.com/articles/s41599-025-06042-w/tables/2)
- [Li, Hew & Du (2024). Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency. ETR&D 72:765–796](https://link.springer.com/article/10.1007/s11423-023-10337-7)
- [Deci, Koestner & Ryan (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. Psychological Bulletin 125(6):627–668](https://pubmed.ncbi.nlm.nih.gov/10589297/)
- [APA PsycNET record — Deci, Koestner & Ryan (1999)](https://psycnet.apa.org/record/1999-01567-001)
- [Juul, J. In Search of Lost Time: On Game Goals and Failure Costs (FDG 2010)](https://jesperjuul.net/text/losttime/)
- [Juul, J. Beyond Balancing: Using Five Elements of Failure Design (GDC 2009)](https://www.jesperjuul.net/text/beyondbalancing_gdc2009.pdf)
- [Wilson, Shenhav, Straccia & Cohen (2019). The Eighty Five Percent Rule for optimal learning. Nature Communications 10:4646 (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/)
- [Wilson et al. (2019) — Nature Communications 原文页](https://www.nature.com/articles/s41467-019-12552-4)
- [Lomas et al. (2017). Is Difficulty Overrated?: The Effects of Choice, Novelty and Suspense on Intrinsic Motivation in Educational Games. CHI 2017](https://dl.acm.org/doi/10.1145/3025453.3025638)
- [HCII CMU — CHI Preview: Researchers Believe Difficulty Can Be Overrated in Games](https://www.hcii.cmu.edu/index%2ephp/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games)
- [Cutting et al. (2023). Difficulty-skill balance does not affect engagement and enjoyment: a pre-registered study](https://eprints.whiterose.ac.uk/id/eprint/217887/1/cutting-et-al-2023-difficulty-skill-balance-does-not-affect-engagement-and-enjoyment-a-pre-registered-study-using.pdf)
- [Kandemir, Esposito, Gurgand & Ramus (2026). A Meta-Analysis of the Impact of Feedback Timing on Learning Outcomes in Computer-Assisted Learning. Educational Psychology Review](https://link.springer.com/article/10.1007/s10648-026-10117-8)
- [ERIC EJ1504374 — Feedback Timing Meta-Analysis 摘要记录](https://eric.ed.gov/?ff1=subComputer+Mediated+Communication&ff2=pubInformation+Analyses&id=EJ1504374&q=descriptor%3a%22Computer+Mediated+Communication%22)
- [Hanus & Fox (2015). Assessing the effects of gamification in the classroom. Computers & Education 80:152–161](https://dl.acm.org/doi/abs/10.1016/j.compedu.2014.08.019)
- [Almeida, Kalinowski, Uchôa & Feijó (2023). Negative effects of gamification in education software. Information and Software Technology 156:107142](https://www.sciencedirect.com/science/article/abs/pii/S0950584922002518)
- [Almeida et al. (2023) arXiv preprint 2305.08346](https://browse-export.arxiv.org/abs/2305.08346)
- [Romero-Rodríguez et al. (2024). The reality of the gamification methodology in Primary Education: A systematic review. IJER 128:102481](https://sciencedirect.com/science/article/pii/S0883035524001666)
- [Duolingo Blog (2025-07-03). Duolingo Energy: a more balanced way to learn](https://blog.duolingo.com/duolingo-energy/)
- [Högskolan i Skövde 硕士论文：Gamification and perceived long-term engagement in language learning（n=155）](https://hj.diva-portal.org/smash/get/diva2:1866808/FULLTEXT01.pdf)
- [Nielsen, J. Response Times: The 3 Important Limits (NN/g)](https://www.nngroup.com/articles/response-times-3-important-limits/)
- [Mueller & Dweck (1998). Praise for intelligence can undermine children's motivation and performance. JPSP 75(1):33–52](https://psycnet.apa.org/doiLanding?doi=10.1037%2F0022-3514.75.1.33)
- [EdSurge (2018). Believe and You Can Achieve? Researchers Find Limited Gains From Growth Mindset Interventions（Sisk et al. 2018 报道）](https://www.edsurge.com/news/2018-05-29-believe-and-you-can-achieve-researchers-find-limited-gains-from-growth-mindset-interventions)
- [World Economic Forum — Study finds the secret ingredient to academic success（Yeager et al. 2019 报道）](https://www.weforum.org/stories/education-and-skills/study-finds-the-secret-ingredient-to-academic-success)
- [Kao, D. (2020). The effects of juiciness in an action RPG. Entertainment Computing 34:100359](https://doi.org/10.1016/j.entcom.2020.100359)
- [Game-Anything 参考规范：Game feel and juice（含 Nielsen / Eiserloh / Sakurai 等数值）](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md)
- [Game-Anything 参考规范：Difficulty（教学/练习/测查/高潮成功率分档）](https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-level-design/references/difficulty.md)
- [Phaser 教程：One-Hit Death（重试延迟 / hit-stop 数值）](https://phaser.io/tutorials/game-mechanics/one-hit-death)
- [Jonasson & Purho (2012). Juice It or Lose It（Nordic Game Jam 讲演）](https://www.youtube.com/watch?v=Fy0aCDmgnxg)
- [Nijman (2013). The Art of Screenshake](https://www.youtube.com/watch?v=AJdEqssNZ-U)
- [Game Developer — Indies, resist the urge to 'juice it or lose it'（Don't Juice It or Lose It 报道）](https://staging.gamedeveloper.com/design/video-indies-resist-the-urge-to-juice-it-or-lose-it-)
- [Kapur (2014). Productive Failure in Learning Math. Cognitive Science 38(5):1008–1022](https://onlinelibrary.wiley.com/doi/10.1111/cogs.12107)
- [Teaching and Learning Mathematics through Productive Ambiguity, Struggle, and Failure（HJME 综述）](https://www.jstage.jst.go.jp/article/hjme/19/0/19_1901/_html/-char/en)
- [Motion Math / Youcubed — Promoting a Growth Mindset Through Personalized Mindset Coaching](https://www.youcubed.org/wp-content/uploads/2017/03/Motion-Math-final.pdf)
- [ICETOL 2025 会议论文集 — 教育游戏失败机制内容分析（12 款游戏）](https://www.icetol.com/storage/legacy/2026/02/icetol2025_full_paper_proceedings.pdf)
- [Dotsenko (2025). Evidence under fire: What studies of gamification in Ukrainian higher education can and cannot show. Nordic CIE](https://journals.oslomet.no/nordiccie/article/view/6788)
- [No Place for Playful Learning in Higher Education: An Interdisciplinary Critical Evaluation (2025 preprint)](https://europepmc.org/article/PPR/PPR1098875)
- [Kivetz, Urminsky & Zheng (2006) — The Goal-Gradient Hypothesis Resurrected（论文 PDF，已抓取核对）](http://www.columbia.edu/~rk566/Session4/Goal-Gradient_Illusionary_Goal_Progress.pdf)
- [Kivetz et al. (2006) — Journal of Marketing Research 43(1):39–58（SAGE）](https://journals.sagepub.com/doi/10.1509/jmkr.43.1.39)
- [Columbia Business School — 目标梯度效应研究解读](https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration)
- [Harrison, Amento, Kuznetsov & Bell (2007) — Rethinking the Progress Bar（UIST '07 PDF，已抓取核对）](https://chrisharrison.net/projects/progressbars/ProgBarHarrison.pdf)
- [Rethinking the progress bar — ACM Digital Library](https://dl.acm.org/doi/10.1145/1294211.1294231)
- [Chris Harrison — Rethinking the Progress Bar 项目页](https://chrisharrison.net/index.php/Research/ProgressBars)
- [Duolingo Blog — Introducing the new Duolingo learning path（已抓取核实）](https://blog.duolingo.com/new-duolingo-home-screen-design/)
- [Duolingo Blog — How the Duolingo streak builds habit（已抓取核实）](https://blog.duolingo.com/how-duolingo-streak-builds-habit/)
- [Duolingo Blog — You're on fire! Or, how we brought the streak milestone to life（已抓取核实）](https://blog.duolingo.com/streak-milestone-design-animation/)
- [Duolingo Blog — How the Duolingo Score tracks your learning progress（已抓取核实）](https://blog.duolingo.com/what-does-score-mean-on-duolingo/)
- [Duoplanet — The Duolingo Learning Path: What It Is, How It Works（已抓取核实）](https://duoplanet.com/duolingo-learning-path/)
- [Duolingo Guides — What Are the Levels in Duolingo? Sections, Units & CEFR（检索摘要，TLS 抓取失败）](https://duolingoguides.us/what-are-the-levels-in-duolingo-sections-units/)
- [Khan Academy Help Center — What is self-paced Mastery?（检索摘要，抓取 403）](https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery)
- [Khan Academy Help Center — What are Course and Unit Mastery?（检索摘要）](https://support.khanacademy.org/hc/hu/articles/115002552631-What-are-Course-and-Unit-Mastery)
- [Khan Academy — Update (May 2018): New Unit Mastery [beta testing]（检索摘要）](https://support.khanacademy.org/hc/tr/community/posts/115001845151-Update-May-2018-New-Unit-Mastery-beta-testing)
- [Mastery Learning Framework（社区整理，已抓取核实）](https://github.com/theneoai/awesome-skills/blob/61fe4f2bb47d6b61505b1b78c2b8ae5fd1ca38dd/skills/persona/enterprise/khan-academy/references/mastery-learning-framework.md)
- [Nielsen Norman Group — Progress Indicators Make a Slow System Less Insufferable（已抓取核实）](https://www.nngroup.com/articles/progress-indicators/)
- [VA Design System — Progress bar · Activity（已抓取核实）](https://dev-design.va.gov/4497/components/progress-bar/)
- [UXPin — Progress Tracker Design: UX Best Practices, Examples & Tips（检索摘要）](https://www.uxpin.com/studio/blog/design-progress-trackers/)
- [Goal-Gradient Effect: Acceleration Near Completion（aiocean UX 参考，已抓取核实）](https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md)
- [Progress Indicator pattern reference（thedaviddias/ux-patterns-for-developers，已抓取核实）](https://github.com/thedaviddias/ux-patterns-for-developers/blob/a15991d6061c08f67ad2d4e6302e8e4ceaa3036f/skills/progress-indicator/references/pattern.md)
- [Games reward teardown（ioannis100/ux-audit，已抓取核实）](https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/games-reward.md)
- [PALM: PAnoramic Learning Map Integrating Learning Analytics and Curriculum Map（arXiv，已抓取核实）](https://browse-export.arxiv.org/abs/2507.18393)
- [Core Loops and Session Design（LihFolk Vault，检索摘要）](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/10%20Game%20Design%20and%20Genres/Core%20Loops%20and%20Session%20Design.md)
- [核心成瘾机制分类体系与数值阈值（xxMARU/game-design-research，检索摘要）](https://github.com/xxMARU/game-design-research/blob/main/docs/02_%E6%A0%B8%E5%BF%83%E6%88%90%E7%98%BE%E6%9C%BA%E5%88%B6%E5%88%86%E7%B1%BB%E4%BD%93%E7%B3%BB%E4%B8%8E%E6%95%B0%E5%80%BC%E9%98%88%E5%80%BC.md)
- [RPG Stat Systems Explained: Designing Character Progression That Feels Rewarding（StraySpark，检索摘要）](https://www.strayspark.studio/blog/rpg-stat-systems-character-progression-design)
- [@robojs/xp — XP 曲线预设（npm，检索摘要）](https://www.npmjs.com/package/@robojs/xp)
- [フローチャネルを利用したゲームステージのオンライン自動生成（J-STAGE，检索摘要）](https://www.jstage.jst.go.jp/article/fss/27/0/27_0_127/_pdf/-char/en)
- [How to Make Anything Fun（Jonas Tyroller，检索摘要）](https://gameindustrylibrary.com/documents/how-to-make-anything-fun)
- [A knowledge-graph-driven learning map for blended business education（ACM EI，检索摘要）](https://dl.acm.org/doi/pdf/10.1145/3802133.3802195)
- [Supporting Mastery Learning Through an Adaptive Grade Portal（SIGCSE 2024，检索摘要）](https://dlnext.acm.org/doi/pdf/10.1145/3626253.3635621)
- [Duolingo progression-design.md（社区设计笔记，检索摘要）](https://github.com/HKTITAN/duolingo/blob/main/skills/duo-gamification/references/progression-design.md)
- [Duolingo required-path-not-optional-branch.md（社区设计笔记，检索摘要）](https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/required-path-not-optional-branch.md)
- [Proceedings of the 14th International Conference on Educational Data Mining — Duolingo case study（检索摘要，文件过大未抓取）](https://educationaldatamining.org/EDM2021/EDM2021Proceedings.pdf)
- [游戏新手流失怎么改善？围绕教学、难度与奖励设计运营策略（ThinkingAI，检索摘要）](https://www.thinkingai.cn/blog/bc790c9936/)
- [Duolingo Units and Checkpoints: In-Depth Guide 2024（检索摘要）](https://educationforchanges.com/duolingo-units-and-checkpoints/)
- [多邻国重燃增长引擎的三次尝试（36Kr，检索摘要）](https://36kr.com/p/3182700783375750)
- [Gamification Badges: Why Most Fail, Plus 7 Real Examples（Yu-kai Chou, Octalysis, 2026-03）](https://yukaichou.com/gamification-study/badge-gamification-guide/)
- [Time spent learning well（Duolingo Blog，已抓取）](https://blog.duolingo.com/time-spent-learning-well/)
- [Duolingo 101: How to learn a language on Duolingo（Duolingo Blog，已抓取）](https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo/)
- [Introducing Friends Quests, a fun way to team up and learn!（Duolingo Blog，2022-09，已抓取）](https://blog.duolingo.com/friends-quests/)
- [Quests and Objectives — LihFolk Vault V2（Roblox 参考项目设计文档，已抓取）](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md)
- [Battle Pass and Season Design — LihFolk Vault V2（已抓取）](https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/38%20Live%20Ops%20Deep%20Dive/Battle%20Pass%20and%20Season%20Design.md)
- [Achievement Pop-Ups (Celebration Moments) — raduacg/game-mechanics-optimizations（社区整理，已抓取）](https://github.com/raduacg/game-mechanics-optimizations/blob/main/G_03_achievement_pop_ups.md)
- [Achievements & Toast Notifications — Phaser 4 Tutorials（抓取失败，数字来自检索摘要）](https://phaser.io/tutorials/game-mechanics/achievements)
- [Hosseini, S. H. (2026). Gamification, Motivation, and the Design of Online Learning. Code and the Humanities, 1(2), 72–88（PDF 已解码核实）](https://cthreview.com/index.php/home/article/download/20/33)
- [Bardach, L., & Murayama, K. (2025). The role of rewards in motivation—Beyond dichotomies. Learning and Instruction, 96, 102056（PDF 已解码核实）](https://jlupub.ub.uni-giessen.de/bitstreams/d6203330-54b2-417d-8030-a12e76b5f5d4/download)
- [The role of rewards in motivation—Beyond dichotomies（ScienceDirect 页面）](https://www.sciencedirect.com/science/article/pii/S095947522400183X)
- [The Endowed Progress Effect and Game Quests（Psychology of Games, 2010，已抓取）](https://www.psychologyofgames.com/2010/11/endowed-progress-effect-and-game-quests/)
- [Gaming's hidden gamble: are we betting more than we realise?（Irish Journal of Psychological Medicine, 2025，已抓取）](https://www.cambridge.org/core/journals/irish-journal-of-psychological-medicine/article/gamings-hidden-gamble-are-we-betting-more-than-we-realise/50BF93F6CDB8DA64128A31A6C1AE24DA)
- [Categorization of Loot Box Design: A Scoping Review of Problematic Features（Current Addiction Reports；抓取 503，来自检索摘要）](https://link.springer.com/article/10.1007/s40429-026-00768-6)
- [Drafting video game loot box regulation for dummies: a Chinese lesson（Information & Communications Technology Law；未抓取，来自检索摘要）](https://www.tandfonline.com/doi/full/10.1080/13600834.2022.2088062)
- [South Korea is Expected to Tighten its Loot Box Probability Disclosure Laws（Shin & Kim；未抓取，来自检索摘要）](https://shinkim.com/eng/media/newsletter/pdf/3206)
- [Systematic literature review: gamification in teacher professional training (2019–2025)（Frontiers in Education；未抓取，来自检索摘要）](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2026.1819092/full)
- [You Have Earned a Trophy: Characterize In-Game Achievements and Their Completions（ACM WebSci '22；抓取 403，来自检索摘要）](https://dl.acm.org/doi/fullHtml/10.1145/3501247.3531582)
- [Evers, C. (2015). Set completion in achievement systems（Tilburg University 博士论文；重定向后 403，来自检索摘要）](https://pure.uvt.nl/ws/files/11427196/Evers_Sets_13_02_2015.pdf)
- [The One-Away Effect（University of Wisconsin 博士论文，集章卡 9/10 实验；未抓取，来自检索摘要）](https://asset.library.wisc.edu/1711.dl/7UQ6NVGRE7UAU84/R/file-0b0a4.pdf)
- [Designing Engagement: Visual Rhetoric and Agency in Duolingo（ACM SIGDOC；未抓取，来自检索摘要）](https://dl.acm.org/doi/10.1145/3772063.3841650)
- [The Evil Bird and the Right to Disconnect: Children's Vulnerability to Exit Dark Patterns in Gamified Educational Apps（ACM；未抓取，来自检索摘要）](https://dl.acm.org/doi/full/10.1145/3773077.3806127)
- [收集进度与完成驱动设计 — xxMARU/game-design-research（社区整理，已抓取）](https://github.com/xxMARU/game-design-research/blob/main/docs/%E6%94%B6%E9%9B%86%E7%B3%BB%E7%BB%9F%E8%AE%BE%E8%AE%A1%E6%96%B9%E6%B3%95%E8%AE%BA/02_%E6%94%B6%E9%9B%86%E8%BF%9B%E5%BA%A6%E4%B8%8E%E5%AE%8C%E6%88%90%E9%A9%B1%E5%8A%A8%E8%AE%BE%E8%AE%A1.md)
- [Quest System / Daily Quests — Magic Puzzle Quest 官方帮助页（未抓取，来自检索摘要）](https://d3go.helpshift.com/hc/en/4-magic-puzzle-quest/faq/912-quest-system-daily-quests/?l=en&s=new-player-guide&f=what-is-the-activity-hub)
- [Challenges Reworked: Daily and Weekly Quests!（Taming.io；未抓取，来自检索摘要）](https://taming.io/articles/478-challenges-reworked-daily-and-weekly-quests/)
- [What Is a Battle Pass in a Live Service Game? Tiers, Tracks, and Seasons（Heroic Labs；抓取失败，来自检索摘要）](https://heroiclabs.com/blog/what-is-a-battle-pass-in-a-live-service-game/index.html)
- [Battle Pass Design: How to Build a Pass Players Like（A+ Games Studio；未抓取，来自检索摘要）](https://aplusgamesstudio.com/blog/battle-pass-design)
- [Classcraft 9 年级生物课堂论文（University of South Carolina Scholar Commons；未抓取，来自检索摘要）](https://scholarcommons.sc.edu/cgi/viewcontent.cgi?params=/context/etd/article/8702/&path_info=1048933.pdf)
- [The need to achieve: Players' perceptions and uses of extrinsic meta-game reward systems（Computers in Human Behavior, 2017；未抓取，来自检索摘要）](https://www.sciencedirect.com/science/article/abs/pii/S0747563215300960)
- [From Quarters Per Minute to Daily Quests and Seasons: Developer Perspectives on Temporal Design in Video Games（ACM；未抓取，来自检索摘要）](https://dl.acm.org/doi/10.1145/3772318.3790636)
- [When Fun Becomes Exploitation: Player Perceptions of Deceptive Design Patterns in Games（ACM；未抓取，来自检索摘要）](https://dl.acm.org/doi/10.1145/3831295)
- [Quest-based narration dissertation（Pepperdine Digital Commons；未抓取，来自检索摘要）](https://digitalcommons.pepperdine.edu/cgi/viewcontent.cgi?article=2658&context=etd)
- [Duolingo Blog — Improving the streak: Forming habits one lesson at a time（2020-11-19）](https://blog.duolingo.com/improving-the-streak/)
- [Duolingo Blog — How Streaks keep Duolingo learners committed to their language goals（2017-05-10）](https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/)
- [Duolingo Blog — How we protect learner streaks from site issues（2021-11-01）](https://blog.duolingo.com/protecting-streaks-from-site-issues/)
- [Duolingo Blog — Duolingo streak research（2024-05-13）](https://blog.duolingo.com/duolingo-streak-research/)
- [Lenny's Podcast 文字稿 — Behind the product: Duolingo streaks（Jackson Shuttleworth，2024-12-15）](https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md)
- [Duolingo Q2 2026 Shareholder Letter（SEC 8-K，2026-08-05）](https://www.sec.gov/Archives/edgar/data/1562088/000162828026053299/q2fy26duolingo6-30x26share.htm)
- [Silverman & Barasch (2023) On or Off Track: How (Broken) Streaks Affect Consumer Decisions, Journal of Consumer Research 49(6)](https://academic.oup.com/jcr/article/49/6/1095/6623414)
- [Silverman & Barasch 接收稿 PDF（University of Delaware Space）](https://udspace.udel.edu/server/api/core/bitstreams/7e3e3b64-8bf2-4527-ac93-94a160358165/content)
- [Aulagnon, Cristia, Cueto & Malamud (2025) Streaks to Success? NBER Working Paper 34173](https://www.nber.org/papers/w34173)
- [ERIC ED676591 — Streaks to Success? The Effects of Highlighting Streaks on Student Effort and Learning（记录页）](https://eric.ed.gov/?id=ED676591)
- [Fachportal Pädagogik — Streaks to Success? 文献记录（检索摘要）](https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?FId=eric_ed676591)
- [The Evil Bird and the Right to Disconnect — 论文 PDF（University of Waterloo）](https://csl.uwaterloo.ca/download/documents/reportsarticles/idc26a_sub2151_i6pdf;v1?attachment=1)
- [Deceptive Design — The Evil Bird and the Right to Disconnect（摘要页）](https://deceptive.design/articles/the-evil-bird-and-the-right-to-disconnect-children-s-vulnerability-to-exit-dark-patterns-in-gamified-educational-apps/)
- [Khan Academy Blog — Keeping your streak alive: insights + tips from the last 6 months（2025-04-21）](https://blog.khanacademy.org/keeping-your-streak-alive-insights-tips-from-the-last-6-months/)
- [Khan Academy Support 社区帖 — The History of STREAKS in Khan Academy（检索摘要）](https://support.khanacademy.org/hc/nl/community/posts/48957478300301-The-History-of-STREAKS-in-Khan-Academy)
- [Yu-kai Chou — Streak Design: The 5 Steps Behind Duolingo's Daily Loop（含 Lally 2010、Chou 技巧编号等）](https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/)
- [WireLetter — Duolingo made one lesson enough, and 7-day streaks rose over 40 percent](https://www.wireletter.com/growth-playbook/duolingo-made-one-lesson-enough-and-7-day-streaks-rose-over-)
- [Wikipedia — Loss aversion（引 Kahneman & Tversky 1979/1992，约 2:1）](https://en.wikipedia.org/wiki/Loss_aversion)
- [Trophy.so — Duolingo Gamification Strategy: A Full Case Study（2026，检索摘要）](https://trophy.so/blog/duolingo-gamification-case-study)
- [Duolingo Blog（韩文）— What are Duolingo leaderboards?（检索摘要）](https://blog.duolingo.com/ko/what-are-duolingo-leaderboards/)
- [Peloton Support — Third-Party App Connectivity（日/周连胜，检索摘要）](https://support.onepeloton.com/s/article/PelotonAccount-Third-Party-Health-App-Connectivity)
- [DontSnooze — Peloton Streak Leaderboard Teardown（检索摘要）](https://dontsnooze.io/blog/peloton-streak-leaderboard-teardown)
- [BPS Research Digest — Good news and bad for a popular willpower-enhancing strategy（实施意图，检索摘要）](https://www.bps.org.uk/research-digest/good-news-and-bad-popular-willpower-enhancing-strategy)
- [Duolingo の Level と XP の関係 — Qiita (ekzemplaro)](https://qiita.com/ekzemplaro/items/5622e82e33e99a659912)
- [Duolingo XP Boost Explained — DuolingoGuides](https://duolingoguides.us/duolingo-xp-boost-explained-how-it-works-and-how-to-earn-more-xp)
- [Combo bonus — Duolingo Wiki (Fandom)（抓取 402，数值来自检索摘要）](https://duolingo.fandom.com/wiki/Combo_bonus)
- [XP Boosts — Duolingo Wiki (Fandom)（检索摘要）](https://duolingo.fandom.com/wiki/XP_Boosts)
- [XP — Duolingo Wiki (Fandom)（检索摘要）](https://duolingo.fandom.com/wiki/XP?oldid=17902)
- [XP level requirements — Duolingo Forum Archive（JS 加载失败，检索摘要）](https://duolingo.hobune.stream/comment/4920060)
- [combo-multipliers.md — HKTITAN/duolingo（第三方整理，已抓取）](https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/combo-multipliers.md)
- [loss-aversion.md — HKTITAN/duolingo（第三方整理，已抓取）](https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-retention/references/loss-aversion.md)
- [How points work — Kahoot! Support（抓取 403，公式经第三方转引核对）](https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work)
- [How Does The Kahoot Points System Work? — OnlineExamMaker（已抓取）](https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/)
- [Game Mechanics — Guitar Hero Wiki (Neoseeker)（抓取 403，检索摘要）](https://guitarhero.neoseeker.com/wiki/Game_Mechanics)
- [Guitar Hero (video game) — Wikipedia（已抓取，仅机制无数字）](https://en.wikipedia.org/wiki/Guitar_Hero_(video_game))
- [Tycoon — Gimkit Wiki（抓取 403，检索摘要）](https://gimkit.wiki/wiki/Tycoon)
- [Stylish Rank — Devil May Cry Wiki (Fandom)（抓取 402，检索摘要）](https://devilmaycry.fandom.com/wiki/Stylish_Rank)
- [osu! ScoreV2 Discussion — osu! forums（检索摘要）](https://osu.ppy.sh/community/forums/topics/494470)
- [Chain Combos in Gamification: Solo vs Group — Yu-kai Chou（已抓取）](https://yukaichou.com/entrepreneurship/solo-group-chain-combos-game-techniques/)
- [The Combo System That Makes Neon Starfighter Addictive — dev.to（已抓取）](https://dev.to/tanishpaul1106/the-combo-system-that-makes-neon-starfighter-addictive-a-devlog-3pi)
- [feat(rush): streak combo, penalty taps and speed bonus scoring — Ravanger/vibe-code-partygame-framework #450（已抓取）](https://github.com/Ravanger/vibe-code-partygame-framework/issues/450)
- [The Power of Pitch Shifting — Game Developer（已抓取）](https://www.gamedeveloper.com/audio/the-power-of-pitch-shifting)
- [Creating Successive Hit Sounds (Combo) — CRI ADX Manual（已抓取）](https://game.criware.jp/manual/native/adx2_en/latest/craftv2_tips_performance_combohit.html)
- [game-feel SKILL.md — awesome-gamedev-agent-skills（已抓取）](https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md)
- [Game Feel: How to Make Every Hit Feel Better in Your Game — Hyperpad（已抓取）](https://www.hyperpad.com/blog/steal-this-game-mechanic)
- [Gamification in Modern Education: Reinventing Learning Through Motivation, Design, and Evidence — Zenodo（PDF 已提取正文）](https://zenodo.org/records/17883241/files/0643.pdf?download=1)
- [Sailer & Honner (2020) meta-analysis summary — JETDE, Aquila（抓取 403，检索摘要）](https://aquila.usm.edu/cgi/viewcontent.cgi?article=1530&context=jetde)
- [Gaming UX and Revenue Optimizations for Apps — Google（PDF 已提取正文）](https://services.google.com/fh/files/blogs/gaming_ux_and_revenue_optimizations.pdf)
- [Retention for Mobile Games 101 — Tenjin / Game Industry Library（检索摘要）](https://gameindustrylibrary.com/documents/retention-for-mobile-games-101)
- [Designing a mobile game - New user experience 101 ten best practices — GitHub（检索摘要）](https://github.com/andyliner13/hw-docs/blob/a19fe226542afe6ea9a65027a2b6823a440efac4/Mobile%20and%20web/Growth%20Insights%20Series/Designing%20a%20mobile%20game%20-%20New%20user%20experience%20101%20ten%20best%20practices.md)
- [SAT Khan Academy practice teacher training guide — College Board（PDF，检索摘要）](https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf)
- [Khan Academy points community thread — Khan Academy Support（检索摘要）](https://support.khanacademy.org/hc/da/community/posts/50509199883277-Why-is-it-that-when-you-do-a-7-question-exercise-you-get-625-points-after-getting-everything-right-and-below-400-after-doing-a-test)
- [Endless - QTE Timer Logic — Machinations Community（检索摘要）](https://machinations.io/ko/community/diagrams/e7ee84facbfb11efb8ea028ecffc1261)
- [游戏设计中的数学：基于等级的成长感 — GameRes（检索摘要）](https://www.gameres.com/forum/t/879420)

## 二、核心结论摘要

- **课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制）**：面向「无个人终端、教师单机大屏、40 分钟一节课」的课堂场景，实证证据对「个人积分 + 公开排行榜 + 限时抢答」这套组合相当谨慎：游戏化整体效应只是小到中等（多项元分析 g/SMD 约 0.3–0.5），且收益主要来自小组协作、即时反馈与进步感，风险集中在公开个人比较、负分与硬限时。国内最大规模案例「班级优化大师」（覆盖学生 3000 万、教师 380 万）因公开排名与扣分被舆论和政策否定，2023 年 6 月宣布取消所有排名服务；政策明确不得用教育 App 公布成绩排名、不得与评优挂钩。对「帧演工坊」的建议默认值是：以小组为计分单位、默认不展示个人排名；不限时或只做「自我挑战」计时；抽选先同伴讨论、优先抽小组、允许跳过、无放回；用正确率阈值驱动教师决策（<40% 重讲、>80% 通过、40–80% 讨论）；把 40 分钟课里的游戏化环节控制在约 10 分钟，并用「做—反馈—归因—下一步」的连续动作链取代「PPT + 记分牌」。证据上，Kahoot Unplugged、PMC 随机点名框架、珠海与教育部文件、ClassDojo 教师分析、国内三个课堂大屏工具已直接抓取核实；部分教研 PDF 与微信文章抓取失败（TLS/验证拦截），相应数字已在条目中标注来自检索摘要。
- **第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化**：本轮调研的核心共识：把课件从「像看 PPT」推向「像在玩游戏」，关键不在加积分/徽章/排行榜，而在三件事——(1) 把失败成本压到 1 秒级，不扣分、不锁进度；(2) 把反馈做成 100ms 内出现、能解释「为什么」并指向「下一步」的信息性反馈；(3) 把难度落在 80–85% 正确率的练习甜点区，并把难度选择权交给学生。元分析显示游戏化对内在动机的平均效应仅为 g=0.257，对「胜任感」更是 minimal（g=0.277），而可预期的有形奖励反而削弱内在动机（d=-0.28 到 -0.40）；课堂里最典型的负面来源恰是排行榜、徽章、竞争与积分（87 篇文献的负面效应映射）。「80–85%」源自二分类学习模型（最优错误率 15.87%），有严格边界，应作为默认起点而非定律，用自选难度和导出页数据校准。动效反馈呈倒 U（N=3,018），需按事件权重分三档；首反馈遵循 Nielsen 0.1s 阈值。「生命/红心」可以用，但只做局内挑战、不做内容闸门——Duolingo 2025 正是因初学者耗尽概率为 2 倍而把 Hearts 换成 Energy。最后，「连续多动画」要靠节拍化编排（错峰入场、6–15s 一次微动效、300–500ms 转场）与分级 juice，而不是把特效全局拉满。
- **进度条 / 里程碑 / 解锁与关卡节奏**：本轮围绕「进度条 / 里程碑 / 解锁与关卡节奏」完成 12 组关键词检索（3 批 × 4 组）并对 15 个来源做了 WebFetch 抓取或 PDF 原文核对（另有 3 个 Khan/Columbia 页面返回 403，相关数字明确标注为检索摘要）。覆盖目标梯度与预填进度、进度条感知实验、永不倒退规范、Duolingo 学习路径与连胜里程碑、Khan Academy 掌握度、游戏关卡节奏与奖励节拍、学习地图与掌握度可视化，并核对了 pixi-lowcode 当前实现缺口。核心结论：①进度条遵循目标梯度：预填 15–20%、5 段里程碑、永不倒退、带终点名（第 X 步 / 共 N 步），仅在 ≤2 步时提示「还差 1 步解锁」；②等待/过场用「前慢后快」的加速曲线（Harrison 2007），它与面向动机的「前置里程碑」用途不同；③解锁应是软门禁（教师可一键解锁），挑战关延迟 10–16 分钟并混合 3 个知识点；④进度与掌握度拆成两个维度：进度只增不减，掌握度用「已掌握 / 熟练 / 需巩固」三档且不做扣分/降级动画；⑤课程内用「连对 combo」而非每日打卡；⑥当前 ProgressNode 是静态值、变量只在内存不落盘、Page 为扁平数组无章节/锁定模型，需先补齐变量绑定、章节模型与 localStorage 持久化，否则刷新即「倒退」。
- **任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应）**：本轮梳理了每日/每周任务、成就与徽章、收集与套装、宝箱/随机奖励、赛季通行证结构、完成主义与过度理由效应的研究与实践，并对照了「帧演工坊」现有数据模型（21 类互动节点、variables 条件系统、页面/场景结构、独立 HTML 导出）。核心结论：①任务要少而分级——每日 3 个（1 易 1 中 1 难）、首个 60–90 秒可完成、末项指向内容推进；周/月目标用「任务点」而非 XP，防止月末刷分与挂机。②徽章重质不重量——每课件 6–10 枚、分 3 档、目标获得率落在 5%–30%，>30% 应降级为进度条，<5% 必须给出可见路径；按子集/层级组织制造「近完成」张力，但给完成主义留出口。③变率奖励是最黏也最危险的机制——教育产品不做付费随机；若保留宝箱，只做非学习性奖励 + 明示概率 + 保底 + 无倒计时。④过度理由效应是有条件的：伤害集中在「已有兴趣 + 可预期 + 实物 + 参与计点」，表现挂钩、信息性反馈、意外奖励更安全；外在奖励适合作为低动机学生的「入口」，正循环建立后要逐步撤出。⑤课堂版不应照搬每日连胜：帧演工坊的课件是一次性 35–40 分钟体验，应改成课内 6–9 个挑战 + 章节里程碑 + 收集图鉴；导出 HTML 离线运行时用 localStorage 按 projectId 持久化，投影模式与自探模式分离。
- **连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮）**：本轮聚焦连胜（streak）、冻结/补签/护符、每日目标与每周任务、连续奖励、损失厌恶与习惯回路，以及 Duolingo 官方数据与校园场景证据。核心判断：连胜是强留存机制，但力量来自损失厌恶（约 2:1，Kahneman & Tversky）而非奖励本身，且收益集中在头 7 天；最关键的官方实证是把“连胜”与“每日目标”解耦——完成 1 节课即可续签，换来 D14 留存 +3.3%、DAU +1%、20 天内连胜占比 +10.5%（新用户 +19%），一年后有 7+ 天连胜的日活占比从约 1/3 升至略超一半。容错是第二根支柱：2 张冻结（+0.38% DAU，3 张反而不更好）、Earn Back 补签、断签保留“历史最长”、可修复性把断签后继续率从 68.66% 拉回 85.20%（JCR 2023）。第三是多时间尺度：每日 3 个由易到难的微任务 + 每周 1 个弹性目标（每周 3 次）+ 月度按任务数计；用“有效学习”而非“打开次数”计分。第四是风险：对儿童/学生的无上限日连胜 + 公开个人排名 + 补签货币化，会引发目标漂移、睡前焦虑与“债务感”（IDC 2026，50 对亲子访谈），因此课堂投影场景应优先“班级共同周目标”，并给老师一键关闭。对「帧演工坊」的落点：运行时已有变量/条件分支与测验 correct/wrong 写入，但导出 HTML 无账号、无推送、无云同步，所以连胜/目标应做成运行时 + localStorage 的本地进度层，并导出“课堂演示（不记连胜）/学生自学（记连胜）”两套预设。说明：本轮 WebSearch 共享配额（200 次）在调研中途用尽，后续仅用 WebFetch 核实；仅来自检索摘要、未能直接抓取的条目已在正文与标题中标注。
- **第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制**：本轮围绕「帧演工坊」从“像看 PPT”转向游戏化连续反馈的目标，实际执行了 18 组 WebSearch 并抓取/提取了 25+ 来源正文（最后一轮想补 Duolingo 官方 XP 设计博客时 WebSearch 达到本轮配额，但证据已足够）。结论是三层分工：① XP/等级负责“节奏与确定性”——课堂 40 分钟应压成 5 级、累计 ~660 XP，首次升级在 60–120 秒内；② Score/连击负责“瞬时爽感”——3/6/9 连三档、×1.5/×2/×3 封顶，Score 只在挑战/投影抢答模式启用，常规模式连击只给小额 XP 奖励（≤总 XP 20%）；③ 反馈编排负责“像游戏”——每次答对在 100ms 内叠加 5–8 个微响应（弹跳 180ms、数字上浮 700ms、6–8 粒子、半音上行 tick 音 80–120ms），连击里程碑才用 20–30 粒子 + trauma 0.3–0.5 震屏 + 50–100ms 顿帧。课堂场景必须做两处改造：连击默认按“连续答对”而非秒级时间窗结算（限时仅作可选挑战）；答错只断连、不扣 XP、不锁内容，且首答计分、重答递减，防止“再做一次”刷分。代码基线在 D:\实验项目\langchain-next-demo\.claude\worktrees\pixi-lowcode\apps\pixi-lowcode：runtime 已有 setVariable(add)/branch/playAudio、48 个动画预设（pulse/shake/pop/flash/counterUp 等）与 confetti/sparkles 特效节点，但没有内置计分/连击状态与音效合成；quizView 只把 correct/wrong 写入 variableName 且可无限重做；适合新增 src/runtime/scoring.ts 与 soundSynth.ts，并在 editor/templates/export 三处暴露配置与开关。所有数值均为基于来源的推荐默认值，上线前应在 11 套教学模板上小样本试玩校准。

## 三、机制拆解与代表案例

### 3.1 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制）

#### 关键发现

- **大屏无终端课堂的有效配方是「小组 + 即时反馈 + 全体可见」，不是个人榜**：Kahoot 官方为无设备课堂推出的 Unplugged 模式（官方页已抓取核实）有三个反直觉取舍：Classic Unplugged 取消倒计时以保留真正讨论时间、用全班共识作答、不设个人分数与个人排行榜；Team Tiles Unplugged 用编号图块回合制、团队积分、结尾领奖台。元分析层面，徽章+排行榜对成绩的合并效应 SMD=0.39（徽章单独 0.33、排行榜单独 0.27；K-12 0.63 vs 高校 0.31；人文学科 0.51 vs STEM 0.32，检索摘要）；教育游戏化总体 g≈0.3–0.5（Huang 等 30 项研究 g=0.464；2025 数学元分析 g=0.383 [0.11, 0.66]）。效应不大，意味着分数与排名只能是配菜，不是主菜。（来源：https://kahoot.com/zh-CN/schools/unplugged-experiences/ , https://support.kahoot.com/hc/zh-cn/articles/38672366832669 , https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002889489 , https://link.springer.com/article/10.1007/s10648-025-10108-1）
- **公开个人排名与扣分是最高风险项，且在国内有明确政策红线**：已抓取的 CITE Journal 研究中，63 名职前教师分析 ClassDojo 时：44% 提及学生羞耻/尴尬/挫败，40% 提及竞争/嫉妒/欺凌，32% 提及积分收益，27% 提及削弱内在动机，21% 提及隐私风险，14% 提及不公平。国内「班级优化大师」覆盖学生超 3000 万、教师 380 万，实时公开加减分并形成排名，部分地区与评优评先、入队挂钩，家长需 39.9 元/年看排名；学生自述「当着全班被扣分很不好意思，同学会嘲笑」，扣分多者伤自尊甚至厌学；2023 年 6 月 6 日官方宣布取消所有排名相关服务并改为个人服务免费。政策：珠海市教育局 2025 年 2 号文第七条明确「不得使用教育APP公布学生成绩排名」「不得植入商业广告和娱乐游戏」，第三条要求不得与学分、成绩、评优挂钩（已抓取）；教育部 2019 年八部门意见与多次重申同样禁止公开成绩排名；JY/T 0643—2025 要求智慧教育平台保护未成年人个人信息。（来源：https://citejournal.org/volume-25/issue-2-25/current-practice/learning-to-be-technoskeptical-engaging-preservice-teachers-in-critical-examinations-of-educational-technologies/ , https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html , https://guancha.gmw.cn/zhuanlan/2023-06/01/content_36603644.htm , https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html , http://www.moe.gov.cn/srcsite/A16/s3342/202507/W020250902563098499971.pdf）
- **排行榜的效果取决于「谁在看、站在什么位置」，且会随时间衰减**：检索摘要显示，多项研究并不支持把排行榜当默认解：一项 103 人的团队排行榜实验中，输队表现更差、信心更低，赢队只与非游戏化组持平；有纵向研究观察到游戏化课程学生的动机、满意度与赋能感随时间下降；2024 年一项纵向准实验认为公开排名可能传达「课程投入被低估」的规范信号。也有反向证据：另一项研究显示排行榜提高了客观产出与自评校准且未伤准确率。综述与元分析给的建议是小组榜、相对榜、个人进步档案与团队任务，避免把长期排名作为唯一反馈。（来源：https://www.sciencedirect.com/science/article/abs/pii/S1041608024001651 , https://www.sciencedirect.com/science/article/pii/S1041608026000993 , https://link.springer.com/article/10.1007/s10648-025-10108-1 , https://zenodo.org/records/4702399/files/Appendix%20-%20Articles%20Referenced%20By%20Table%20IX.pdf?download=1）
- **随机点名能扩大发言面，但「抓人式」用法会显著抬高焦虑**：Waugh & Andrews (2020) 访谈 12 位 50 人以上大课教师，拆出 13 个随机点名要素（已抓取）：第 1 周即启用并解释缘由、抽前同伴讨论、优先抽小组而非个人、以「我们组认为」释义、允许跳过、无放回抽完一轮、使用姓名、表扬努力、为极端焦虑者设免抽名单；频率从每周 1 次到每节 15+ 次，多数认为至少每节 1 次。检索摘要：Cooper 等 (2018) 访谈 52 名大课学生，约 60%（32 人）主动提到随机点名增加焦虑（机制是害怕负面评价），只增不减；GTA 研究 11 人中 10 人报告焦虑上升；国内大庆网问政中家长反映内向学生被随机抽中提问后紧张、被同学起哄嘲笑。设计目标应是把「公开处刑个人」拿掉、把「每个人都要想」留下。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://rd.springer.com/article/10.1186/s40594-018-0123-6 , https://par.nsf.gov/servlets/purl/10134685 , https://wz.dqdaily.com/wlwz/2026-08-25/299943.html）
- **限时挑战：硬限时伤准确率，可视计时与「自我挑战」更安全**：检索摘要显示：44 名 7–9 岁儿童的研究中，可视计时器降低了任务前的预期焦虑、减少了走神与多动行为（对 ADHD 风险儿童更明显），数学成绩与无计时无显著差异；25% 儿童在 5 分钟内查看计时器超过 7 次（说明必须允许隐藏）。Rich & Bates 的实验中「限时模式」提高速度但降低准确率，而「挑战自己的用时（beat your time）」既提速又不损准确率。另一方面，113 名学生、29 次在线测验的研究中约 68% 认为计时器制造焦虑，但多数仍偏好倒计时且希望可隐藏；绿黄红变色计时器不如灰度计时器；南非/埃及方向的 Kahoot 研究未见限时与不限时在成绩与动机上的显著差异；印尼 JEEP 质性研究则记录学生原话「看到自己排名在榜上，我觉得很尴尬」（20 秒计时 + 公开榜，2–3 人小班）。结论：给可见但可控的时间信息，少用硬倒计时，绝不用变色/闪红施压。（来源：https://pubmed.ncbi.nlm.nih.gov/41440149/ , https://www.tandfonline.com/doi/epdf/10.1080/00220973.2024.2403558 , https://dl.acm.org/doi/pdf/10.1145/3478432.3499121 , https://www.aera.net/Publications/Online-Paper-Repository/AERA-Online-Paper-Repository-Viewer/ID/1431080 , https://jurnal.untan.ac.id/index.php/JEEP/article/view/106248 , https://www.nature.com/articles/s41599-025-06042-w/tables/2）
- **课堂节奏：40 分钟里游戏化只该占约 1/4，并用正确率闭环驱动教学决策**：国内教研经验的共同点是短回合、高频次、活动后必总结：希沃适配手册建议单次课堂活动 5–8 题、活动后一定做知识点总结；小学数学习题课采用课前 3 分钟倒计时+抢答激活旧知 → 课中分步互动 → 课后分层，报告发言率 50%→68%、正确率 70%→83%；大荔洛滨初中把互动分成识记层（选词填空/分类游戏）、应用层（思维导图）、升华层（拍照互评/观点云），216 份问卷中 82% 提升兴趣、75% 更易理解、举手频次 +40%（以上来自检索摘要，相关 PDF 本次抓取 TLS 失败）。阈值方面：希沃培训材料给出 >80% 直接下一环节、40–80% 小组讨论、<40% 换方式重讲；另一教研文给出正确率 <60% 暂停 2 分钟定位卡点、错误率 ≥30% 标记重点；Pearson 与课堂投票经验规则把 30%–70% 视为最适合讨论的区间。据此可给出 40 分钟默认骨架：3 分钟热身（2–3 道送分题）→ 3–5 个「讲 5–8 分钟 + 互动 2–3 分钟」回合 → 5 分钟错题复盘 → 1 分钟收束。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=595763 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=577397 , http://res.0913edu.cn/uploads/2025/09/23/honeybee/articlefiles/ff9a0199766f1c9211f2e81d18a2b8de.pdf , http://mp.weixin.qq.com/s?__biz=MzYzOTg5NzM2NA==&mid=2247483708&idx=1&sn=88de155e7bdca3fda6d16938e3e68352 , http://mp.weixin.qq.com/s?__biz=MzUzNjk1NTgzMw==&mid=2247483833&idx=1&sn=a0c65a50f72e79df6abb0ed3d2bb9d37 , https://help.pearsoncmg.com/learning_catalytics/instructor/en/Content/Topics/module_delivery_in_session/lc_automatic_pacing.htm , https://core.ac.uk/download/301313314.pdf , http://res.0913edu.cn/estarfe/js/lib/pdfjs/web/viewer.html?file=%2Fuploads%2F2025%2F06%2F03%2Fhoneybee%2Farticle%2F2dc8019735d21141251823da408abfc8.pdf&_x_output_type_b6db407c4_=embedded_pdf）
- **「像看 PPT」的根因不是缺积分，而是缺「做—反馈—归因—下一步」的连续动作链**：国内实践者把有效要素概括为「竞赛化 + 小组制 + 即时反馈」三要素，强调抢答后要用系统统计错误率高的题复盘约 5 分钟；大荔课题把真问题列为「表面热闹与思维深度的失衡」「少数主角与多数观众」「数据海洋与洞察孤岛」。大屏无终端时教师是唯一中控，必须一键完成「出题 → 同时亮答案 → 揭晓 → 归因 → 下一步」，否则学生只是看动画。Kahoot Unplugged 的「全班同时亮答案、教师点共识答案、结果立即显示」可视为最小闭环；微软 Learning Zone 的教师主导模式保留计时与庆祝动画但去掉作答统计，也印证了教师主导与数据采集可以拆开。（来源：http://mp.weixin.qq.com/s?__biz=MzYzOTg5NzM2NA==&mid=2247483708&idx=1&sn=88de155e7bdca3fda6d16938e3e68352 , http://res.0913edu.cn/uploads/2025/09/23/honeybee/articlefiles/ff9a0199766f1c9211f2e81d18a2b8de.pdf , https://kahoot.com/zh-CN/schools/unplugged-experiences/ , https://learn.microsoft.com/zh-cn/training/modules/design-deliver-interactive-lessons-microsoft-learning-zone/teach-class-learning-zone）
- **徽章与奖励要「信息性」而非「控制性」，实物/高价值奖励风险最高**：检索摘要：30 名埃及五年级学生现场实验中，铜/银/金三档徽章组与排行榜组均提升认知与成就动机，两组无显著差异；学生说「拿了银牌，我要冲金牌」；作者警告公开排行榜可能诱发欺凌与过度竞争，建议把排行榜与其他激励搭配，使低名次学生也能感到成就。奖励策略系统综述中，低风险奖励（可兑换徽章等）结果积极，高风险/实物奖励（d ≈ −0.06、0.07、0.25）混杂或不显著。经典过当理由化研究（Deci 等 128 项研究元分析）表明：可预期、显著的实物奖励最易削弱内在动机，尤其初始兴趣高时；信息性、非控制性的反馈风险最小。ISR 的现场实验也发现徽章/积分对不同动机导向的学习者作用相反。（来源：https://sage.cnpereading.com/doi/10.1177/10468781241237389 , https://www.sciencedirect.com/science/article/pii/S1747938X26000059 , https://europepmc.org/article/PMC/2742036 , https://pubsonline.informs.org/doi/full/10.1287/isre.2022.1123）
- **无终端大屏的技术取舍：离线单文件、教师机权威、可撤销、状态持久**：国内可用课堂工具几乎共同采用「教师单机 + 投影 + 离线单文件 HTML + localStorage」：课堂运动会约 0.88MB，支持 2–10 队、Excel/CSV 导入、+10/−5、30 秒倒计时、押分、连击、30 步快照回滚与一键颁奖海报（已抓取）；小组积分擂台 4–8 组、+1/+2/+3/−1、FLIP 自动重排、可撤销积分流、本轮/累计、领奖台、大字号大按钮（已抓取）；课堂游戏屋约 108KB、9 个工具、50%–150% 缩放并记忆倍率、默认停留在竞赛页防漏题（已抓取）。代价是失去个人数据，因此只适合形成性评价与复习课，不能替代记分评价。（来源：https://forum.trae.cn/t/topic/180657 , https://forum.trae.cn/t/topic/180629 , https://forum.trae.cn/t/topic/180662 , https://learn.microsoft.com/zh-cn/training/modules/design-deliver-interactive-lessons-microsoft-learning-zone/teach-class-learning-zone）
- **教师控制权是课堂游戏化落地的先决条件**：已验证资料显示，成熟产品都显式保留终止与节奏控制：Kahoot Unplugged 由教师点选共识答案并控制揭晓；微软 Learning Zone 提供教师主导（Presenter only）模式，保留计时与庆祝动画但去掉作答统计；国内工具把「撤销 30 步」「已判分快照回滚」「本轮/累计」「公布获胜队」做成一键（已抓取）。反面案例则是班级优化大师类系统：教师可主观地按 1–2 分或 10–20 分扣分，公开且难以撤回，最终被叫停。对 帧演工坊 的直接含义：每一个游戏化机制都必须配一个一键关闭/回退开关。（来源：https://kahoot.com/zh-CN/schools/unplugged-experiences/ , https://learn.microsoft.com/zh-cn/training/modules/design-deliver-interactive-lessons-microsoft-learning-zone/teach-class-learning-zone , https://forum.trae.cn/t/topic/180657 , https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml）
- **机制取舍速查：小组竞争、即时反馈、进步徽章得分最高；个人排行榜、负分、硬限时风险最高**：积分：有效但必须小组化或以个人进步为单位；小组竞争：最推荐（Kahoot Unplugged、希沃分组竞争、国内大屏组间赛均以小组计分；一份中学 STEAM 行动研究摘要显示 67% 学生更偏好协作任务而非竞争任务）；排行榜：有条件使用，只做小组榜/相对榜、不显示倒数与个人；徽章：适合做个人进步与胜任反馈（铜/银/金 3 档），与实物脱钩；随机点名：有效但必须「先讨论、抽小组、可跳过、无放回、开场说明」；限时挑战：热身高刺激用 20–30 秒，主体环节用正计时/自我挑战，不给硬倒计时、不用变色施压。（来源：https://nwcommons.nwciowa.edu/cgi/viewcontent.cgi?article=1703&context=education_masters , https://sage.cnpereading.com/doi/10.1177/10468781241237389 , https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://kahoot.com/zh-CN/schools/unplugged-experiences/ , https://forum.trae.cn/t/topic/180629）

#### 代表案例

- **Kahoot! Unplugged（无设备课堂模式）**（https://kahoot.com/zh-CN/schools/unplugged-experiences/）：Kahoot 官方为「学生没有设备」课堂设计的两种玩法：Classic Unplugged（全班共答）与 Team Tiles Unplugged（团队轮流翻块）。
  - 机制：Classic：取消倒计时，保留真正的讨论时间；全班用手势、卡片或白板同时亮答案，教师在主屏点选全班共识的答案；不设个人分数和个人排行榜
  - 机制：Team Tiles：主屏呈现带编号图块的棋盘，各队轮流选题，先组内讨论、教师发信号后统一展示，教师标注对错并累计团队积分，结尾揭晓领奖台
  - 机制：零设置：无 PIN、无学生设备，教师屏幕几秒开课；保留互动兴奋度但改变节奏
  - 机制：页面强调学生可按自身舒适程度参与，答题方式以卡片/手势/白板等非语言方式为主
  - 备注：官方页已抓取核实；页面未给出 Classic 模式的计分规则，也未给出两模式的计时数值。官方定位适合复习、讨论与多步题，纯记忆型抢答反而不适合。
- **班级优化大师（公开排名积分，国内最大规模案例）**（https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml）：广州视睿电子 2016 年上线的班级行为管理 App：教师在课中实时加减分，按累计分形成排名并推送给家长，部分地区与评优评先、入队挂钩，家长付 39.9 元/年可看排名梯队。
  - 机制：个人维度实时加减分（扣分项含午睡、坐姿、周一礼仪服、走神等）
  - 机制：累计分形成排名并公开展示
  - 机制：与评优评先、入队挂钩
  - 机制：家长端推送与付费查看排名梯队（39.9 元/年）
  - 备注：覆盖学生超 3000 万、教师 380 万；学生自述当众被扣分「很不好意思，同学会嘲笑」，有家长反映孩子厌学；教师加减分值不统一（1–2 分 vs 10–20 分）。2023 年 6 月 6 日官方宣布取消所有排名相关服务、个人服务免费，并对订阅用户退费（未来网已抓取）。政策：教育部多次禁止公开成绩排名，2019 年八部门意见规定推荐使用的 App 不得与学分、成绩、评优挂钩。
- **ClassDojo 公开展示积分**（https://citejournal.org/volume-25/issue-2-25/current-practice/learning-to-be-technoskeptical-engaging-preservice-teachers-in-critical-examinations-of-educational-technologies/）：在英美课堂广泛使用的行为积分 App：教师把积分与头像投影在大屏上，每周自动向家长发送汇总邮件与推送。
  - 机制：积分/头像公开展示
  - 机制：教师投影积分板
  - 机制：每周自动家长邮件、推送通知
  - 机制：积分排行榜与徽章
  - 备注：已抓取：63 名职前教师分析中，44% 提到羞耻/尴尬/挫败，40% 提到竞争/嫉妒/欺凌，32% 提到积分收益，27% 提到削弱内在动机，21% 提到隐私风险，14% 提到不公平。检索摘要（ACM CSCW 2021，抓取 403）：自动行为反馈强化教师既有偏见，学生内化「坏孩子/满分孩子」标签，低分学生因尴尬放弃；行为改善证据薄弱（仅 10 个课堂、约 150 名儿童的小研究显示记录更多，而非行为更好）。
- **希沃白板课堂活动 + 答题器（国内大屏课堂主流形态）**（http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=595763）：希沃白板 5 的 7 种课堂活动模板（知识配对、分组竞争、判断对错、趣味分类、超级分类、选词填空、趣味选择）＋ 答题器（签到、单选/多选、抢答、抽选）＋ 计时器、遮罩、放大镜。
  - 机制：分组竞争与分类游戏，学生举手或上台点屏，无需个人终端
  - 机制：答题器按 OK 键抢答；抽选可设抽取人数、可重置；选择题实时显示谁已作答并自动统计正确率
  - 机制：数据展示不公布学生姓名（教研手册要求）
  - 机制：正确率 <60% 重讲；>80% 通过；40–80% 小组讨论
  - 机制：单次活动 5–8 题，活动后必做知识点总结
  - 备注：来源为 0913edu 地区教研平台托管 PDF；本次抓取 TLS 失败，以上内容来自搜索结果摘要。
- **小组积分擂台（大屏小组记分工具）**（https://forum.trae.cn/t/topic/180629）：Trae 社区教师节作品，单文件离线 HTML 的 4–8 组大屏积分台，为教室一体机触控优化。
  - 机制：每组一张超大记分卡，+1/+2/+3/−1 快捷按钮及自定义分值
  - 机制：分数变化后按高低自动重排，FLIP 思路平滑换位
  - 机制：前三名戴皇冠、金银铜徽章
  - 机制：加分理由可配置（发言、板演、守纪、合作、创新、进步）
  - 机制：积分流记录每次加减分理由/轮次/时间，支持撤销上一步
  - 机制：本轮/累计切换、多轮管理、清零本轮、倒计时
  - 机制：颁奖撒花＋领奖台
  - 机制：localStorage 本地保存、零依赖离线可用
  - 备注：已抓取。把「留痕 + 可撤销 + 本轮/累计」作为教师控制点，适合作为 帧演工坊 计分面板的功能清单参照；所有计分默认面向小组。
- **课堂运动会——教室战队积分赛**（https://forum.trae.cn/t/topic/180657）：单文件约 0.88MB 的教师单机大屏战队积分赛，支持 2–10 支战队与 Excel/CSV 姓名导入。
  - 机制：随机分为 2–10 支战队，支持拖拽/长按/点击换队与历史分组恢复
  - 机制：答对 +10、答错 −5、每题 30 秒独立倒计时，可跳过无人作答的题
  - 机制：押分赛（含 ALL IN）与连续答对 2 题以上触发的火焰连击
  - 机制：切题前快照（题目、分数、连击、押注、是否已判分，上限 30 条）一键回滚
  - 机制：一键结算冠军、MVP、按积分档次匹配的奖品与冠军海报
  - 备注：已抓取：教师端是唯一权威源，学生不扫码、教室不联网。−5 扣分与连击属于高刺激设计，更适合复习竞赛课；「已判分状态一并恢复」的回滚思路值得直接借鉴。
- **课堂游戏屋（9 个课堂小工具）**（https://forum.trae.cn/t/topic/180662）：约 108KB 的离线单文件 HTML，像素掌机风格，把 9 个课堂小工具做成「卡带」。
  - 机制：点名抽签（大字动画）、开火车（普通/对错模式）、课前热身（击鼓传花/定时炸弹）
  - 机制：随机分队 4–8 人＋积分榜＋公布获胜队撒花
  - 机制：抢答竞赛默认停留在竞赛页，防题目提前泄露
  - 机制：计时器（正/倒计时＋节拍器）、随机决定（骰子/转盘）
  - 机制：课堂模式全屏、座位表；缩放 50%–150% 并记忆倍率
  - 备注：已抓取。代表国内教师对课堂工具的真实期待：离线、单文件、大屏、一键、班级数据互不干扰；「默认停留在竞赛页防漏题」与「倍率记忆」是可复用的细节。
- **大荔县洛滨初级中学课堂互动层级课题**（http://res.0913edu.cn/uploads/2025/09/23/honeybee/articlefiles/ff9a0199766f1c9211f2e81d18a2b8de.pdf）：初级中学课题成果，从「表面热闹」「少数主角」「数据孤岛」三大矛盾出发重设课堂互动层级。
  - 机制：识记层用选词填空/分类游戏，应用层用思维导图，升华层用拍照上传互评、观点云辩论
  - 机制：多梯次互动网络：全员静思（倒计时＋蒙层）→ 小组协作（分组竞争/课件推送）→ 全班共享（拍照上传）
  - 机制：长期记录教学数据日志
  - 备注：本次抓取失败（TLS），来自检索摘要：问卷 216 份，82% 学生认为提升兴趣、75% 认为更易理解、举手频次增加 40%。其「互动层级」思路对 帧演工坊 模板的回合设计很有启发。
- **语文课希沃课堂活动实践**（http://mp.weixin.qq.com/s?__biz=MzYzOTg5NzM2NA==&mid=2247483708&idx=1&sn=88de155e7bdca3fda6d16938e3e68352）：一线教师用希沃白板「课堂活动」上语文课的实践复盘。
  - 机制：4 组举手抢答，答对 +10、答错不扣分
  - 机制：准备 3 道「送分题」照顾不敢举手的学生
  - 机制：三轮课堂活动
  - 机制：抢答后对系统统计错误率高的题复盘 5 分钟
  - 机制：总结「竞赛化 + 小组制 + 即时反馈」三要素
  - 备注：微信验证页拦截，本次未能抓取正文，内容来自检索摘要。作者对比 Kahoot 需要人均设备，选择希沃的「零设备门槛」。
- **小学数学「3 分钟即时互动」阶段小结**（http://res.0913edu.cn/estarfe/js/lib/pdfjs/web/viewer.html?file=%2Fuploads%2F2025%2F06%2F03%2Fhoneybee%2Farticle%2F2dc8019735d21141251823da408abfc8.pdf&_x_output_type_b6db407c4_=embedded_pdf）：区域课题 5 月阶段小结，在有留守儿童的班级用希沃白板做「3 分钟即时互动」。
  - 机制：课前 3 分钟倒计时＋快速答题抢答激活旧知
  - 机制：课中分步动画＋标记—隐藏—对比
  - 机制：课后分组任务分层巩固
  - 机制：随机点名＋小组积分
  - 备注：本次抓取失败（TLS），来自检索摘要：课堂发言率 50%→68%，90% 学生能拖拽参与，单元测试正确率 70%→83%；作者自陈不足是情感互动不足。样本小、学校自报，宜作实践线索而非强证据。

### 3.2 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化

#### 关键发现

- **游戏化对内在动机的平均效应很小，胜任感几乎没被提升**：Li、Hew 与 Du（2024，ETR&D 72:765–796）对 2011–2022 年的 35 项独立干预（约 2,500 名参与者）做元分析：游戏化对比非游戏化，内在动机 Hedges' g=0.257（95% CI 0.043–0.471，p=.019）；自主 g=0.638（p=.012）、归属 g=1.776（p=.001），但胜任仅 g=0.277（95% CI 0.001–0.553，p=.049），作者定性为 minimal。31 篇系统综述指出两大障碍正是「缺乏感知到的胜任感」与「缺乏感知到的自主感」。含义：积分/徽章只能小幅拉动动机，不能制造「我会了」的感觉；帧演工坊应把力气花在即时反馈、可完成的小步关卡与可见的成长轨迹上。正文抓取遇 503，摘要经 Springer 页面与检索摘要核实。（来源：https://link.springer.com/article/10.1007/s11423-023-10337-7）
- **可预期的有形奖励削弱内在动机，信息性口头反馈增强内在动机**：Deci、Koestner 与 Ryan（1999，Psychological Bulletin 125(6):627–668）的 128 项实验元分析：参与条件奖励 d=-0.40、完成条件 d=-0.36、表现条件 d=-0.28，均显著削弱自由选择下的内在动机；正向言语反馈提升自由选择行为 d=+0.33、自陈兴趣 d=+0.31。对儿童，有形奖励的破坏性更大、言语奖励的正效应更小。含义：不要做「答对 +10 分」「连续答对送徽章」这类可预期、控制性、有形的交易；把奖励改成信息（你哪里做对了、下一步做什么）与偶发的惊喜。PubMed 页因 Cookie 限制未抓取成功，上述数值来自检索摘要。（来源：https://pubmed.ncbi.nlm.nih.gov/10589297/ , https://psycnet.apa.org/record/1999-01567-001）
- **「80–85% 成功率」是有条件的最优学习区，不是普适定律**：Wilson 等（2019，Nature Communications 10:4646）在二分类、零均值高斯噪声、随机梯度下降类学习器上推导出最优错误率约 15.87%（正确率约 85%）；噪声分布改变则漂移：Laplace 约 82% 正确率、Cauchy 约 75%（PMC 原文已核实）。作者明确说对人与教育的推广仍属待检验预测。Lomas 等（CHI 2017，三组实验共 >20,000 场在线数学游戏）：随机分配难度时最容易的关卡最有动机（线性关系），自选难度时中等难度峰值（倒 U 主要来自选择本身）；险胜者最想继续；新奇度取中等最佳。Cutting 等（2023，预注册 n=311，MCTS 调难度）未发现难度-技能平衡的倒 U。含义：把 80–85% 作为练习层默认目标并做滑动窗口自适应，测查 65–85%、展示/Boss 关 50–75%，并始终提供三档难度自选，用导出页回收真实通过率校准。Cutting 与 Lomas 的细节来自检索摘要（Cutting 的 PDF 抓取为二进制未解出文本）。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/ , https://www.nature.com/articles/s41467-019-12552-4 , https://dl.acm.org/doi/10.1145/3025453.3025638 , https://www.hcii.cmu.edu/index%2ephp/news/chi-preview-researchers-hcii-believe-difficulty-can-be-overrated-games , https://eprints.whiterose.ac.uk/id/eprint/217887/1/cutting-et-al-2023-difficulty-skill-balance-does-not-affect-engagement-and-enjoyment-a-pre-registered-study-using.pdf）
- **失败成本 = 丢失的时间 + 心理成本；玩家反感的是高成本，不是失败本身**：Juul（FDG'10《In Search of Lost Time》）把失败设计拆为失败次数、失败知觉、失败沟通、回退量、重复度，并指出真正成本是「丢失的游玩时间 + 沟通/重复带来的心理成本」；「三命」只是旧式难度刻度。Flywrench 里玩家每几秒死一次，但每次只损失 1–2 秒；Peggle 因关卡随机、回退小、文案鼓励成为低成本典范，Mega Man 是高成本对照；Juul 还引用 PopCap 的「没有休闲游戏因为太简单而失败」，称「怕失败的休闲玩家」是迷思。失败沟通的归因维度（内部/外部、稳定/不稳定、全局/具体）决定是否习得性无助：Super Real Tennis 的 check basic operation methods 属内部-稳定-全局归因，而 Brain Age 把「大脑年龄偏大」框成可改变（不稳定），反而不挫伤。含义：判错后 1 秒内可重试、不扣分、不重置整页，文案指向具体步骤而非能力。（来源：https://jesperjuul.net/text/losttime/ , https://www.jesperjuul.net/text/beyondbalancing_gdc2009.pdf）
- **生命/红心应做局内挑战，不能做内容闸门：Duolingo 用数据把 Hearts 换成 Energy**：Duolingo 官方博客（2025-07-03）承认 Hearts 不是支持学习的最有效方式：初学者在课中耗尽红心的概率是其他学习者的 2 倍（原文 2X），于是改推 Energy——按上课消耗、答对连击回充、约一天回满、错题复习免费、可用激励广告或宝石补充。说明失败摩擦要落在投入/表现层而不是锁内容/断练习，且最该保护的是学得最慢的人。另有 2025 年瑞典 Högskolan i Skövde 硕士论文（n=155 问卷 + 7 访谈）显示，红心在各项游戏化元素中「有用性」评分最低（M=2.76），45% 认为排行榜是主要压力来源（检索摘要）。含义：帧演工坊可以有 3–5 颗心的挑战关，但心用尽后自动进入不限次、不扣分的练习模式补满，主线永不阻断。（来源：https://blog.duolingo.com/duolingo-energy/ , https://hj.diva-portal.org/smash/get/diva2:1866808/FULLTEXT01.pdf）
- **反馈「有没有」与「讲不讲解」远重于「何时给」**：Kandemir 等（2026，Educational Psychology Review）对 51 项研究、160 个效应量的元回归：即时 vs 延迟反馈平均 g=0.03（95% CI -0.08–0.13，p=0.61），无显著差异；显著调节项为学段、领域与作答限时。而反馈的存在与详细度效应大得多（Azevedo & Bernard 1995：即时后测 0.80、延迟后测 0.35；van der Kleij 等 2015 的 40 项研究也发现时机效应弱，来自检索摘要）。含义：不要纠结错题要不要隔天再看，先保证每一题在 0.1s 内告诉对错（Nielsen 0.1s 即时阈值），并在同一屏给出为什么；错题复习放在本关结束前完成一次即可。（来源：https://eric.ed.gov/?ff1=subComputer+Mediated+Communication&ff2=pubInformation+Analyses&id=EJ1504374&q=descriptor%3a%22Computer+Mediated+Communication%22 , https://link.springer.com/article/10.1007/s10648-026-10117-8 , https://www.nngroup.com/articles/response-times-3-important-limits/）
- **负面游戏化主要来自排行榜、徽章、竞争与积分**：Almeida 等（2023，Information and Software Technology 156:107142，87 篇文献；2021 会议版 77 篇）系统映射：被最频繁牵涉的元素是 badges、competitions、leaderboards、points，典型负面效应为动机下降、无效果、表现变差、作弊；受访开发者普遍不了解这些负面效应。Hanus & Fox（2015，Computers & Education 80:152–161）在 16 周课程中对 70–80 名大学生对照：徽章 + 排行榜的游戏化班级，内在动机、满意度与赋权感随时间下降，期末成绩更低（经内在动机中介），机制被归为控制性奖励与向上社会比较。Romero-Rodríguez 等（2024，IJER 128:102481）系统综述称小学阶段没有可靠证据表明游戏化提升学习成绩，且在合作/课堂氛围上见负面。含义：课堂投影场景不要做公开排行榜，用个人最佳、匿名分布替代。上述细节来自检索摘要。（来源：https://www.sciencedirect.com/science/article/abs/pii/S0950584922002518 , https://browse-export.arxiv.org/abs/2305.08346 , https://dl.acm.org/doi/abs/10.1016/j.compedu.2014.08.019 , https://sciencedirect.com/science/article/pii/S0883035524001666）
- **表扬能力会制造无助，表扬策略能缓冲失败；但成长型思维干预整体效应很小**：Mueller & Dweck（1998，JPSP 75(1):33–52）6 项实验、412 名五年级学生：被夸「聪明」的孩子在随后遭遇失败时坚持性更差、享受更少、表现更差，更多把失败归因为能力不足，并在后续任务中有 38% 夸大分数（被夸努力组 13%）。但成长型思维干预的效应量整体很小：Sisk 等（2018）43 个效应量 d=0.08，37/43 不显著；Yeager 等（2019，Nature）12,490 名九年级生，整体 GPA d≈0.05，低成就亚组 d≈0.11，且在推崇挑战的校内同伴规范下更大（d=0.18）。含义：反馈文案要落到策略和过程（你先把…再…，这条思路对），别夸「你真聪明」；也别指望一句「还能进步」就能扭转动机，成长感要来自看得见的下一小步。Sisk/Yeager 数据来自检索摘要（EdSurge/WEF 报道）。（来源：https://psycnet.apa.org/doiLanding?doi=10.1037%2F0022-3514.75.1.33 , https://www.edsurge.com/news/2018-05-29-believe-and-you-can-achieve-researchers-find-limited-gains-from-growth-mindset-interventions , https://www.weforum.org/stories/education-and-skills/study-finds-the-secret-ingredient-to-academic-success）
- **Juice 呈倒 U：按事件权重分三档，首反馈 ≤100ms**：Kao（2020，Entertainment Computing 34:100359）N=3,018 的动作 RPG 实验：无 juice 与极端 juice 都显著降低游玩时长、体验、内在动机与表现，中等与高 juice 最佳（DOI 已解析到 Elsevier，数值来自检索摘要）。Nielsen 三阈值：0.1s 感觉即时、1s 思路不断、10s 注意力保持。game-feel 参考规范给出可直接落地的默认值（已抓取核实）：输入响应 80–150ms；元素入场 150–250ms、overshoot 5–10%；冲击 1–3 帧到峰、settle 150–400ms；计数滚动 300–600ms；小事件 80–150ms/0 震屏/0–4 粒子，中事件 150–300ms/0–4px 震屏/6–12 粒子，大事件 250–600ms/6–12px 震屏/20–40 粒子/100–120ms hit-stop；震屏上限 ≤12px、旋转 ≤1°；闪光每秒 ≤3 次。Juice It or Lose It（2012）演示了同一 Breakout 堆叠挤压拉伸、粒子、震屏、音效后的质变；反方 Don't Juice It or Lose It 警告与世界观不匹配的特效会降低沉浸。（来源：https://doi.org/10.1016/j.entcom.2020.100359 , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.youtube.com/watch?v=Fy0aCDmgnxg）
- **先试后讲（生产性失败）对概念理解有稳定收益，但有边界条件**：Sinha & Kapur（2021）元分析 53 项研究、166 个比较：先尝试-后讲解（PS-I）总体 Hedges' g≈0.36，按 Kapur 2016 高保真实施时 g≈0.37–0.58。Kapur（2014，Cognitive Science 38(5):1008–1022）的随机对照研究中，学生在探究阶段自信更低，却在概念理解与迁移上显著更好，且学生生成解的数量（而非质量）预测成绩。边界条件是任务复杂度要落在「有挑战但不致放弃」的区间（Sinha & Kapur 2019 讨论 When Productive Failure Fails）。含义：在讲光合作用、勾股定理等核心概念前，先放一道不计分、可失败、可对比的预测/拖拽/排序题，再揭示标准解。Sinha & Kapur 的效应量来自检索摘要。（来源：https://onlinelibrary.wiley.com/doi/10.1111/cogs.12107 , https://www.jstage.jst.go.jp/article/hjme/19/0/19_1901/_html/-char/en）

#### 代表案例

- **Duolingo：Hearts 红心 → Energy 能量（2025）**（https://blog.duolingo.com/duolingo-energy/）：语言学习 App 的失败摩擦系统改版：旧版错一题扣 1 颗心（免费用户 5 颗），耗尽后靠练习、宝石、广告或订阅补心；2025 年 7 月改为按课程消耗的 Energy。
  - 机制：失败成本校准：把惩罚从「内容闸门」迁移到「使用节奏」
  - 机制：连对回充：正确答题连击恢复能量，正负反馈走同一条曲线
  - 机制：错题复习免费：纠正错误零成本
  - 机制：小范围灰度：官方称当时仅对小部分用户开放测试
  - 备注：官方数据：初学者在课中耗尽红心的概率是其他学习者的 2 倍（2X），结论是 Hearts 不是支持学习的最有效方式。启示：如果做生命，必须给练习模式兜底且错题复习零成本。
- **Celeste / Super Meat Boy / Hotline Miami 的秒级重试**（https://phaser.io/tutorials/game-mechanics/one-hit-death）：以瞬死-瞬生为核心的平台/动作游戏；Celeste 单房间约 10–30 秒，死亡后几乎无加载回到房间起点。
  - 机制：重试延迟压到亚秒级：公开的 One-Hit Death 教程参考值约 920ms（供玩家读懂死因），紧凑关卡建议 350–550ms
  - 机制：撞击前 40–60ms hit-stop 让玩家看清接触点
  - 机制：重生后 300–500ms 无敌时间兜底
  - 机制：单次失败的回退量限定在「一个房间」
  - 备注：这些是教程与社区给出的数值，并非 Celeste 官方源码参数（未找到官方复盘中的精确帧数）；共识是「重试足够快，失败才是迭代」。反例：Hotline Miami 的重试快到有玩家来不及理解自己怎么死——重试速度要配可读的死因。
- **Peggle vs Mega Man：Juul 的失败成本对照**（https://jesperjuul.net/text/losttime/）：Juul 在《In Search of Lost Time》中用两组商业游戏说明失败成本：Peggle 低（关卡随机、回退小、文案鼓励），Mega Man 高（长关卡、重复跑图）。
  - 机制：低回退量：失败只损失很少游玩时间
  - 机制：随机化：重试不是原样重复（Bejeweled 洗牌、Uncharted 2 敌人重摆位）
  - 机制：鼓励性、非归因式失败文案
  - 机制：Flywrench 每几秒死一次但每次只损 1–2 秒；Braid 可随时倒带
  - 备注：Juul 引用 PopCap 的 Jason Kapalka：没有休闲游戏因为太简单而失败；受访者更可能抱怨「太简单」而非「太难」；「怕失败的休闲玩家」被称作迷思。启示：把「失败次数」和「失败成本」分开设计。
- **Hanus & Fox（2015）：徽章 + 排行榜的游戏化课堂（反面案例）**（https://dl.acm.org/doi/abs/10.1016/j.compedu.2014.08.019）：美国大学 16 周课程两班对照（70–80 名学生）：一班用徽章、积分（coins）与排行榜，另一班课程内容相同但不游戏化；4 个时间点测查并比较两次考试。
  - 机制：控制性、可预期的有形奖励
  - 机制：公开排行榜带来的向上社会比较
  - 机制：自主空间不足（学生被迫赚徽章/争排名）
  - 备注：结果：游戏化班级的动机、满意度与赋权感随时间下降，期末成绩更低（由内在动机中介）。作者归因为奖励机制 + 社会比较，并承认设计没有给自主性。启示：课堂投影不要做公开排名。
- **Is Difficulty Overrated?（Lomas et al., CHI 2017）在线数学游戏**（https://dl.acm.org/doi/10.1145/3025453.3025638）：基于 Battleship Numberline 的三组随机实验、共 >20,000 场游戏：实验 1 难度选择（n=10,472）、实验 2 新奇度频率（n=5,065）、实验 3「差一点赢」的悬念（n=6,511）。
  - 机制：难度自选：自选时中等难度动机最高；随机分配时最容易最具动机
  - 机制：新奇度频率取中等：每 2 题变 vs 每 20 题变，中间最优
  - 机制：悬念：加奖杯 + 烟花 / 倒扣奖杯的结算，险胜的玩家最想继续
  - 机制：三组结果都呈倒 U，且彼此独立于难度
  - 备注：结论是做「容易又有趣」的游戏，而不是把「难」当动机来源。启示：把难度选择权交给学生，把「差一点赢」做成结算文案与动画。
- **Motion Math《Hungry Fish》的成长型思维反馈（约 5,731 名学生）**（https://www.youcubed.org/wp-content/uploads/2017/03/Motion-Math-final.pdf）：2–6 年级数学游戏的三条件实验：对照组、成长型思维教练组、奖励驱动教练组。
  - 机制：把胜负结算屏改写为「大脑成长」的反馈框架
  - 机制：把难度选择心理化：太简单的关卡描述为 sleeping brain
  - 机制：用过程性语言解释成败，而非能力标签
  - 备注：成长型思维教练组的挑战寻求行为显著改变（youcubed 报告）。注意：这类干预总体效应量很小（见 Sisk d=0.08 / Yeager 低成就组 0.11），应作为文案框架而非核心机制。
- **Kapur 的生产性失败（Productive Failure）课堂**（https://onlinelibrary.wiley.com/doi/10.1111/cogs.12107）：数学课堂先让学生在没有示范的情况下尝试复杂问题，再给出标准解法与讲解（PS-I 顺序）；覆盖印度 11 年级与新加坡 7 年级等对照实验。
  - 机制：先尝试后讲解：探究阶段允许失败、不扣分
  - 机制：失败后立即对比「学生的解」与「标准解」
  - 机制：学生生成解的数量比质量更能预测后续学习
  - 机制：同伴失败案例同样有效（vicarious failure）
  - 备注：Kapur（2014）两轮随机对照：探究阶段学生自信更低，但概念理解与迁移显著更高；Sinha & Kapur（2021）元分析 g≈0.36。启示：在核心概念页前放一道不计分预测题。
- **「Juice It or Lose It」（2012）与「Don't Juice It or Lose It」（2014）**（https://www.youtube.com/watch?v=Fy0aCDmgnxg）：前者是 Martin Jonasson 与 Petri Purho 的 8 分钟讲演，现场把简陋 Breakout 加上挤压拉伸、缓动、粒子、震屏、音效、表情等「果汁」；后者是 Folmer Kelly 的反方讲演。
  - 机制：挤压拉伸与随机延迟
  - 机制：受击缩放/变色/碎裂、粒子、拖尾
  - 机制：震屏与音效（墙、砖、挡板）
  - 机制：拟人化（眼睛、眨眼、微笑）
  - 备注：正反两面说明 juice 要与玩法/世界观匹配，过量会降低沉浸（与 Kao 2020 的倒 U 一致）。启示：把 juice 做成可配置强度档，而非全局拉满。

### 3.3 进度条 / 里程碑 / 解锁与关卡节奏

#### 关键发现

- **目标梯度效应成立：靠近目标时努力加速，预填 15–20% 可缩短完成时间约 20%**：Kivetz、Urminsky 与 Zheng（2006，JMR）的咖啡集章卡田野实验（949 张完成的 10 格卡、29,076 条人日数据、近 1 万次购买）显示：顾客从第 1 章到第 10 章的平均购买间隔缩短 20%（约 0.7 天）；实际平均 24.6 天完成一张卡，若无加速需 29.4 天（快 16%）。另一组田野实验：同样要买 10 杯，拿 12 格卡（含 2 个预盖 bonus 章）的顾客平均 12.7 天完成，拿 10 格普通卡的 15.6 天，中位数 10 天 vs 15 天（快 20%，p<.05）；其心理剩余距离 d_t 为 0.83 vs 1.0，即 16.7% 预填。兑换奖励后速率会回落重置（新卡前两次购买间隔 3.2/2.8 天，回到 3.3 天起点）。对帧演工坊：课程进度条不要从 0 开始，把封面/学习目标/热身视为已完成一档（11 页模板的 2 页约 18%）；每次新章节开始时保留已完成章节的刻度。（来源：http://www.columbia.edu/~rk566/Session4/Goal-Gradient_Illusionary_Goal_Progress.pdf , https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration , https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md）
- **进度条感知：加速型曲线比线性「感觉更快」，末端停顿最伤**：Harrison 等（UIST 2007，22 名被试、9 种速度曲线、每根 5.5 秒、45 次配对比较）发现：越靠近终点加速的幂函数（Power、Fast Power）被感知为比线性更快；末端停顿（Late Pause、Slow Wavy）显著更慢；早段停顿（Early Pause）与线性无显著差异；先出现的那根被偏好 38% vs 26%（顺序偏置）。设计建议：多阶段任务把慢/不确定阶段前置，感知上「前期压暗、末端加速」，并缓存前段进度抵消后段停滞。注意：这是「等待感」的规律，与「目标动机」的前置里程碑（前期拿更多视觉进度）用途不同，不要混用。（来源：https://chrisharrison.net/projects/progressbars/ProgBarHarrison.pdf , https://dl.acm.org/doi/10.1145/1294211.1294231 , https://chrisharrison.net/index.php/Research/ProgressBars , https://www.nngroup.com/articles/progress-indicators/）
- **「永不倒退」是进度条硬规则；多步骤用分段进度而非一根长条**：VA 设计系统明确写道 activity progress bar 一旦推进就不得返回或后退（progress should never go backwards），只用于可确定的用户发起操作，并建议多步骤流程改用分段进度条。NN/g 补充：1 秒是显示进度的触发线，2–9 秒用循环动画、≥10 秒才用百分比并给取消入口；进度条会建立速度预期，先冲后卡在最后一个百分点会让用户更沮丧；估算误差大时宁可不给精确百分比。实践文档普遍建议用「第 3 步 / 共 5 步」这种有终点的刻度，并在 50%/75%/100% 给 180–300ms 的 tick 小反馈。（来源：https://dev-design.va.gov/4497/components/progress-bar/ , https://www.nngroup.com/articles/progress-indicators/ , https://www.nngroup.com/articles/response-times-3-important-limits/ , https://www.uxpin.com/studio/blog/design-progress-trackers/ , https://github.com/thedaviddias/ux-patterns-for-developers/blob/a15991d6061c08f67ad2d4e6302e8e4ceaa3036f/skills/progress-indicator/references/pattern.md）
- **Duolingo 用「空间化路径 + 有名字的单元 + 可见终点」替代技能树和纯百分比**：Duolingo 2022-05-06 公布、2022-11-01 全量上线的学习路径把旧技能树换成一串圆点：一个圆点 = 旧体系 1 个 crown 级；关卡组成单元、单元组成章节；同一技能的关卡被交错排布，把间隔重复变成默认顺序；Stories/Practice 内嵌进主路径；单元名改为能力句（如「能问路」而不是「城市 3」）；每单元以 guidebook + Legendary 挑战收尾，若单元内 >50% 关卡原为 Legendary 则整单元记 Legendary。第三方指南统计：每单元约 8–10 关、每关 2–6 课、每课最多约 17 题（约 5 分钟）；课程 3–9 个 section、20–236 个 unit。社区设计笔记把反模式总结为「一根没有章节的线性进度条」。（来源：https://blog.duolingo.com/new-duolingo-home-screen-design/ , https://duoplanet.com/duolingo-learning-path/ , https://duolingoguides.us/what-are-the-levels-in-duolingo-sections-units/ , https://github.com/HKTITAN/duolingo/blob/main/skills/duo-gamification/references/progression-design.md）
- **Duolingo 里程碑/连胜的量化效果：早期里程碑收益最大，容错提升活跃**：Duolingo 官方博客（2022-01-31）披露：当时 600 万+ 用户保持 7 天以上连续；达到 7 天连续的用户完成课程的概率是其他用户的 3.6 倍；新增的连续动画与里程碑日特殊动画使新用户 7 日留存提高 1.7%。连胜长度本身的相对增益在早期最大：从 2 天到 3 天是 +50%，而从 200 天到 201 天只有 +0.5%，因此里程碑应前置密集、后期稀疏。允许同时装备 2 个 Streak Freeze 后，日均活跃用户相对提升 0.38%，没有让用户更常偷懒。里程碑设计博客说明把 50/100/365/1000 天当作游戏里的「power-up」时刻，先做多轮粗动画验证节奏与能量再精修，并配一键分享卡片。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/streak-milestone-design-animation/ , https://36kr.com/p/3182700783375750）
- **Khan Academy 掌握度：100 分/技能、50/80/100 三档阈值、可升可降**：Khan Academy 每个技能满分 100 掌握分：Familiar = 50 分（练习 70–85% 或测验中该技能全对）；Proficient = 80 分（从 Familiar 起练习/测验全对，首次 100% 可跳两级）；Mastered = 100 分（从 Proficient 起在 Unit Test、Course Challenge 或 Mastery Challenge 全对）。掌握度会回落：Mastered 如果在练习中低于 70% 会降两级回 Familiar；Attempted 是 <70% 或评估中该技能全错。Mastery Challenge 为 6 道个性化题、覆盖 3 个已练技能（各 2 题），在练习后约 12–16 小时（各来源说法 12–16h / 16h）出现或在达到 Proficient 时触发，答错不降级。2018 年 Unit Mastery beta 的区间为 <25%、25–49%、50–74%、75–89%、90–99%、100%。说明：官方支持页抓取返回 403，以上来自检索摘要与社区整理。关键启示：把「进度（不回退）」与「掌握度（可波动）」拆成两个维度。（来源：https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery , https://support.khanacademy.org/hc/hu/articles/115002552631-What-are-Course-and-Unit-Mastery , https://support.khanacademy.org/hc/tr/community/posts/115001845151-Update-May-2018-New-Unit-Mastery-beta-testing , https://github.com/theneoai/awesome-skills/blob/61fe4f2bb47d6b61505b1b78c2b8ae5fd1ca38dd/skills/persona/enterprise/khan-academy/references/mastery-learning-framework.md）
- **游戏关卡节奏：流道约 50% 通过率、波浪/锯齿难度优于线性、奖励节奏 30 秒–8 分钟分级**：流道（flow channel）的经验操作化把「难度刚好」近似为约 50% 通过率（日本关卡生成研究）；一项 66 名玩家的 FPS 实验（检索摘要）发现峰值/谷值式的波浪曲线在「心流」评分上高于平缓线性上升；Jonas Tyroller 的锯齿模型主张：每次引入新机制时主动降低「掌握难度」留出学习余量、把新鲜感前置，再让熟练度缓升。奖励节奏的行业经验阈值：首次奖励 ≤30 秒，微观循环 5–30 秒且「每隔几秒有反馈」，玩法层每 5–10 分钟要有可见变化；首次升级 ≤60 秒、前 30 分钟 5–8 次升级；新手期每 3–5 分钟解锁 1 个核心功能（0–30 分钟 6–10 个），30 分钟–7 天每 15–30 分钟 1 个。Juice 拆解给出可引用的实现数字：升级冻结 5 帧（每 30–60 秒一次）、结算峰 1.5–3 秒且输入阻塞 ≤1 秒、数值滚动 300–600ms、按钮按压缩放 0.96/80ms；并提醒过强反馈反而降低动机（Ballou et al. CHI 2024）。（来源：https://www.jstage.jst.go.jp/article/fss/27/0/27_0_127/_pdf/-char/en , https://gameindustrylibrary.com/documents/how-to-make-anything-fun , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/10%20Game%20Design%20and%20Genres/Core%20Loops%20and%20Session%20Design.md , https://github.com/xxMARU/game-design-research/blob/main/docs/02_%E6%A0%B8%E5%BF%83%E6%88%90%E7%98%BE%E6%9C%BA%E5%88%B6%E5%88%86%E7%B1%BB%E4%BD%93%E7%B3%BB%E4%B8%8E%E6%95%B0%E5%80%BC%E9%98%88%E5%80%BC.md , https://www.thinkingai.cn/blog/bc790c9936/ , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/games-reward.md）
- **学习路径地图与掌握度可视化：把「学到哪了」画成可点、可看、可规划的地图**：PALM（IEEE SMC 2025）把多层学习数据叠加到课程地图上，评估显示提升了学生对学习规划与反思的意识，视觉吸引力与可用性显著优于现有系统。GradeSuite 的 Concept Map / Gradview（SIGCSE 2024 WIP）以节点颜色表示掌握度、边框表示进度、可选先修锁定、点击进入资源；在 CS10 218 名学生中每生每学期使用约 18–19 次。一项知识图谱驱动的学习地图（82 个知识点、先修约束自适应排序）报告：任务完成率 93.6% vs 基准 85.1%，先修违规 2.3% vs 8.4%，薄弱知识点提升 +14.7% vs +6.2%，教师可操作性 4.6/5（数字来自检索摘要）。（来源：https://browse-export.arxiv.org/abs/2507.18393 , https://dlnext.acm.org/doi/pdf/10.1145/3626253.3635621 , https://dl.acm.org/doi/pdf/10.1145/3802133.3802195）
- **解锁节奏与「预览效应」：弱门禁 + 近距提示才有效，强制线性会卡死课堂**：行业经验汇总（检索摘要）：显示未解锁项目及其条件（预览）可把达成概率提高约 35–50%（被归因于 Zeigarnik 效应），但提示「还差 X 解锁 Y」只在距离足够近（≤2 步）时才激励，差得远（例如 3/50）时目标梯度会反转成劝退；Duolingo 旧技能树有 5 个 crown 等级但只有第 1 级是必修，导致大量学习者从不升满（社区笔记总结），这正是 2022 年改为统一主路径的原因之一。对课堂场景（教师投影、学生自主探索），解锁必须是「软门禁」：默认引导顺序，但保留教师一键跳页/全解锁；每个锁节点要写清解锁条件与当前差几步。（来源：https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/required-path-not-optional-branch.md , https://github.com/xxMARU/game-design-research/blob/main/docs/02_%E6%A0%B8%E5%BF%83%E6%88%90%E7%98%BE%E6%9C%BA%E5%88%B6%E5%88%86%E7%B1%BB%E4%BD%93%E7%B3%BB%E4%B8%8E%E6%95%B0%E5%80%BC%E9%98%88%E5%80%BC.md , https://www.thinkingai.cn/blog/bc790c9936/）
- **项目现状缺口（代码核实）：进度只是装饰，跨页状态不落盘，没有解锁/章节模型**：在应用根目录 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode 中核实：ProgressNode 仅有 value 0–100 的静态值、无变量绑定或分段/里程碑（src/shared/types.ts:356-369）；StepperNode 的 activeIndex 是静态配置，不跟变量走（types.ts:526-536）；项目模型只有扁平的 Page[]，没有章节/关卡/锁定字段（types.ts:899-946）；运行时变量保存在内存 Map 中（src/runtime/player.ts:143），重启/刷新会 clear 并重置为 initial（player.ts 的 resetVariables，约 1219-1220 行）；导出运行时没有 seenPages/成绩持久化；quiz 会把结果写入 variableName（correct/wrong），可用作解锁与进度绑定的现成信号（src/runtime/quizView.ts:236）。因此现状下学生重开或刷新后所有进度都会「倒退到 0」，正在违反本轮的「永不倒退」原则。

#### 代表案例

- **Duolingo 学习路径（Learning Path）**（https://blog.duolingo.com/new-duolingo-home-screen-design/）：2022-05-06 公布、2022-11-01 全量上线的单一线性学习路径，替代旧的分支技能树；用一串圆点把「学到哪了」空间化。
  - 机制：一个圆点 = 一个关卡（=旧体系 1 个 crown 级），关卡组成单元、单元组成章节
  - 机制：同一技能的关卡交错排布，把间隔重复变成默认顺序；Stories/Practice 从侧支内嵌进主路径
  - 机制：单元名用能力句（如「能问路」而非「城市 3」）；单元末有 guidebook + Legendary 挑战作为可见终点
  - 机制：若单元内 >50% 关卡原本已是 Legendary，整单元直接记 Legendary；完成关卡变金且可点击回看
  - 机制：第三方统计：每单元约 8–10 关、每关 2–6 课、每课最多约 17 题（约 5 分钟）；课程 3–9 个 section、20–236 个 unit
  - 机制：社区总结的反模式：一根没有章节的线性进度条
  - 备注：官方博客已抓取核实；单元/关卡/课时数量来自第三方指南与检索摘要（官方未公布固定数字）。EDM 2021 描述的 25–30 技能/单元、5 crown、5–6 课/级属于旧技能树，勿与新路径混用。官方称路径看起来更长，但加长内容提升学习指标、缩短课程反而有害（检索摘要）。
- **Duolingo 连胜与里程碑动画**（https://blog.duolingo.com/how-duolingo-streak-builds-habit/）：连续学习天数系统及 7/30/50/100/365/1000 天里程碑的特殊庆祝动画。
  - 机制：达到 7 天连续的用户完成课程的概率是 3.6 倍；当时 600 万+ 用户保持 7 天以上连续
  - 机制：新增连续动画与里程碑日特殊动画使新用户 7 日留存 +1.7%
  - 机制：连胜长度相对增益早期最大：2→3 天 = +50%，200→201 天 = +0.5%
  - 机制：允许同时装备 2 个 Streak Freeze 后，日均活跃用户相对 +0.38%，未导致更常偷懒
  - 机制：里程碑日把 Duo 变身（凤凰意象）当游戏「power-up」做动画：先多轮粗动画验证节奏与能量再精修，配一键分享卡片
  - 机制：里程碑节点：1 周、1 月、50/100 天、365/1000 天
  - 备注：两篇官方博客均已抓取核实；上面的百分比是 Duolingo 自报的 A/B 结果，未独立复现。课堂课件没有每日使用场景，不宜照搬每日打卡与断签焦虑，可迁移为课内「连对 combo」与课程内里程碑。
- **Khan Academy 掌握度（Mastery）**（https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery）：以 100 掌握分/技能为单位、可升可降的技能掌握系统，配套延迟的 Mastery Challenge 复测。
  - 机制：状态：Not Started → Attempted（<70%）→ Familiar（50 分）→ Proficient（80 分）→ Mastered（100 分）
  - 机制：Familiar：练习 70–85% 或测验/挑战中该技能全对；Proficient：从 Familiar 起练习/测验该技能全对（首次 100% 可一次跳两级）；Mastered：从 Proficient 起在 Unit Test、Course Challenge 或 Mastery Challenge 中该技能全对
  - 机制：回落：Mastered 在练习中 <70% 会降两级回 Familiar；掌握度不是永久头衔
  - 机制：Mastery Challenge：6 道个性化题，覆盖 3 个已练技能（各 2 题），在练习后约 12–16 小时出现或达到 Proficient 时触发；答错不降级
  - 机制：2018 Unit Mastery beta 区间：<25%、25–49%、50–74%、75–89%、90–99%、100%
  - 机制：基于 Bloom 掌握学习：先修树、即时反馈与提示、无限重试
  - 备注：Khan 官方支持页抓取返回 403，以上来自检索摘要；「6 题/3 技能/12–16h」来自检索摘要中的二手转述（社区整理版本写 16 小时），落地前建议再核实。对本项目最有价值的是把「进度不倒退」与「掌握度可波动」拆成两个维度。
- **Duolingo Score 与 CEFR 双刻度**（https://blog.duolingo.com/what-does-score-mean-on-duolingo/）：0–160 的细粒度分数标尺，叠加在按 CEFR 划分的章节之上。
  - 机制：0–160 分：0–9/10–19/20–29 = A1，30–59 = A2，60–79/80–99 = B1，100–114/115–129 = B2，130–160 = C1/C2；课程当前最高到 129（B2 末）
  - 机制：一个 CEFR 级可包含多个 section，分数把进度切成更细的增量
  - 机制：完成 unit 1 后显示课程分数；点旗子打开「当前分 → 下一分」进度条并配解锁文案
  - 机制：到新阈值弹出「英语分数提升了」通知
  - 机制：分数支持跨课程对比与好友比较
  - 备注：官方博客已抓取核实（抓取到韩文站，数值结构一致）。可借鉴：粗粒度「章节/关卡」+ 细粒度「得分」双刻度同时存在，避免单一百分比说不清「学到哪了」。
- **Kivetz 等（2006）目标梯度与预填进度田野实验**（http://www.columbia.edu/~rk566/Session4/Goal-Gradient_Illusionary_Goal_Progress.pdf）：「买十杯送一杯」咖啡集章卡的真实田野实验 + 在线评歌实验，验证越接近目标越努力，以及「虚假进度」同样有效。
  - 机制：从第 1 章到第 10 章，平均购买间隔缩短 20%（约 0.7 天）
  - 机制：实际平均 24.6 天完成一张卡；若按第一次购买间隔推算需 29.4 天，即加速带来约 5 天（16%）的提前
  - 机制：10 格普通卡 vs 12 格卡（含 2 个预盖 bonus 章）：均值 15.6 天 vs 12.7 天；中位数 15 天 vs 10 天（Mann-Whitney p<.05），快约 20%
  - 机制：心理剩余距离 d_t：普通卡 1.0，预盖章卡 0.83（即 16.7% 预填）
  - 机制：披萨卡问卷实验：预估完成时间中位数 8 周 vs 12 周（p<.05）
  - 机制：兑换奖励后速率回落重置（post-reward resetting）：新卡前两次购买间隔 3.2 / 2.8 天，回到 3.3 天起点；加速倾向能预测留存与再参与
  - 机制：模型：努力 ≈ 剩余「原始距离比例」的函数（目标距离模型）
  - 备注：已下载论文 PDF 并用 pdftotext 核对原文（949 张完成的 10 格卡、29,076 条人日数据、近 1 万次购买）。预盖章被描述为「对所有人一样的加入礼」，避免被看成套路；不要伪造与实际工作不符的进度。
- **Harrison 等（2007）进度条感知实验**（https://chrisharrison.net/projects/progressbars/ProgBarHarrison.pdf）：22 名被试对 9 种进度条速度曲线的两两比较实验（每根 5.5 秒、每人 45 试次），研究「哪根看起来更快」。
  - 机制：被感知为比线性更快的只有两种末端加速的幂函数：Power、Fast Power；被感知为更慢的是末端有停顿的 Late Pause、Slow Wavy（以及 Fast Wavy）
  - 机制：偏好排序（慢→快）：Slow Wavy < Late Pause < Inv. Fast Power < Inverse Power < Early Pause ≈ Linear < Power < Fast Power
  - 机制：早段停顿（Early Pause）与线性无显著差异——用户对前段停滞更宽容
  - 机制：顺序偏置：先出现的那根被选为更快的概率 38%，后出现 26%，无偏好 36%
  - 机制：设计建议：多阶段任务把慢/不确定阶段前置；感知上「前期压暗、末端加速」；可缓存前段进度抵消后段停滞
  - 备注：已下载论文 PDF 并核对原文。实验只测 5.5 秒短任务，作者把长时程外推列为 future work；与面向动机的「前置里程碑」用途不同，不要混用。
- **VA 设计系统进度条规范（Progress bar – Activity）**（https://dev-design.va.gov/4497/components/progress-bar/）：美国退伍军人事务部设计系统的进度条组件规范，给出最明确的「永不倒退」条文。
  - 机制：一旦推进就不得返回或后退：「progress should never go backwards」
  - 机制：只用于可确定的、用户发起的操作（最常见是文件上传）；未知时长用 loading indicator
  - 机制：percent 取值 0–100；放在触发元素附近（接近律）；多步骤表单改用分段进度条（segmented progress bar）
  - 机制：依据 Nielsen 的「系统状态可见性」原则；仅 0 与 100 触发分析事件
  - 备注：页面已抓取核实。规范本身没有里程碑概念，里程碑规则来自其他设计参考与产品案例。
- **学习地图与掌握度可视化（PALM / GradeSuite Concept Map / 知识图谱学习地图）**（https://browse-export.arxiv.org/abs/2507.18393）：学术界把掌握度、先修关系与学习历史画成可点的课程地图/概念图的几类系统。
  - 机制：PALM：把多层学习数据叠加到 curriculum map 上，让学生看到学习历史与统计趋势；评估显示提升学习规划与反思意识、视觉吸引力与可用性显著优于现有系统
  - 机制：GradeSuite 的 Concept Map / Gradview：节点颜色 = 掌握度，边框 = 员工定义的进度，可选先修「锁定」，点击进入资源；CS10 的 218 名学生每生每学期使用约 18–19 次
  - 机制：知识图谱学习地图（检索摘要）：82 个知识点、先修约束自适应排序；任务完成率 93.6% vs 基准 85.1%，先修违规 2.3% vs 8.4%，薄弱概念提升 +14.7% vs +6.2%，教师可操作性 4.6/5
  - 备注：PALM 的 arXiv 摘要已抓取核实；GradeSuite/Gradview 与知识图谱地图数字来自检索摘要，未抓取原文。可借鉴「节点颜色=掌握、先修锁定可选、点击直达」三件套。
- **游戏奖励与升级节奏拆解（Juice / 结算 / 升级冻结）**（https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/games-reward.md）：对商业游戏与开源样例的奖励节奏、动画时长、幅度整理（ux-audit teardown，引用 Juice It or Lose It、Kao 2020、Ballou CHI 2024 等）。
  - 机制：升级冻结 5 帧、约每 30–60 秒一次（Vampire Survivors）；武器进化 30 帧冻结、每局 4–6 次
  - 机制：单次命中 5–8 个微反馈在约 100ms 窗口内同时发生
  - 机制：非游戏场景建议：庆祝前 hit-stop 30–80ms、不做屏震；结算峰值 1.5–3s，输入阻塞 ≤1s
  - 机制：升级/数值滚动 300–600ms；按钮按压缩放 0.96 / 80ms；弹簧回弹约 400ms
  - 机制：中等强度 juice 优于无或极端（Kao et al. 2020）；过强反馈可能降低动机（Ballou et al. CHI 2024）
  - 备注：GitHub 拆解页已抓取；其中商业游戏的具体时长原文多标注为 unknown，部分数值是作者提出的建议值，引用时应注明「作者建议值」。

### 3.4 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应）

#### 关键发现

- **每日任务：3 个、难度递进、第一项必须最容易**：Duolingo 官方每日任务固定 3 个并按『先让你动起来』排序——第一项（如 Extend your streak）最容易，后两项逐步变难且偏向路径推进（finish a unit / read the next Story）。LihFolk 任务文档给出可直接套用的槽位：每天 3 张卡（1 易 1 中 1 难），从 55 个每日 + 33 个每周任务池（30 种 kind / 8 个 family）抽，同一轮不重复 kind 或 family；每周 4 个周任务。其他产品取更大槽位：Magic Puzzle Quest 5 个日常（易→难分档）+ 1 个每周元任务（完成 20 个日常，周最多可完成 35 个、允许跳过约 15 个），Taming.io 8 个日常（4 免费 + 4 VIP，来自 51 池）——后两者为检索摘要。关键不是数量，而是每张卡都有可执行动作 + 不重复题材 + 首项低门槛。（来源：https://blog.duolingo.com/time-spent-learning-well/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md , https://d3go.helpshift.com/hc/en/4-magic-puzzle-quest/faq/912-quest-system-daily-quests/?l=en&s=new-player-guide&f=what-is-the-activity-hub , https://taming.io/articles/478-challenges-reworked-daily-and-weekly-quests/）
- **周/月度目标用『任务点』而不是 XP 或次数，并用宝箱里程碑兜底**：Duolingo 把月度挑战从 XP 制改为 quest 制，官方理由是 XP 制下学习者可在月末几天『批量刷 XP』；任务点要求分多天、跨多种活动回来（截图示例月目标 50 quests）。LihFolk 的数值：easy 1 点 / hard 2 点 / weekly 4 点，周宝箱里程碑 4 / 10 / 18 / 28 / 38 点；任务奖励在发放时冻结；重抽每日免费 1 次（15 宝石）、每周免费 1 次（40 宝石）。反模式来自同一文档：『kill 10 / 20 / 30』同类刷屏板与『play 20 matches』会催生进场挂机；进度提示只在 25/50/75/100% 四档触发，自动弹窗 8 秒内不得再弹。（来源：https://blog.duolingo.com/time-spent-learning-well/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md）
- **徽章要少：获得率 5%–30% 才是『真徽章』，>30% 应改回进度条**：Yu-kai Chou 2026 徽章指南给出三个可验收测试：Share Test（用户愿不愿意在真实对话里提起）、Rarity Test（获得率 >30% 是『披着徽章外衣的进度条』；<5% 必须让人看得见路径；有效区 5%–30%）、Story Test（不看图标能用一句话说清为什么重要）。原则：重质不重量、先从 1 枚开始、发布前让 5 名真实用户逐枚复述含义，说不清就退役。反例：Stack Overflow Electorate 徽章（累计 600 票）达标前投票激增、达标后『几乎立刻回到基线』；徽章通胀是最快的贬值方式。另，Cruz/Hanus/Fox 2017 的焦点小组研究（检索摘要）显示玩家对『徽章是否代表技能』存在分歧，完成主义者会产生必须拿全的强迫感。（来源：https://yukaichou.com/gamification-study/badge-gamification-guide/ , https://www.sciencedirect.com/science/article/abs/pii/S0747563215300960 , https://dl.acm.org/doi/fullHtml/10.1145/3501247.3531582）
- **用子集/层级组织成就，制造『近完成』张力，同时给完成主义出口**：Evers（2015，检索摘要；原文抓取 403）认为目标梯度效应只有在目标已经存在时才起作用，把徽章分成嵌套子集（Diablo 3 的职业/制作/战役子分类）比 Halo 2 的 41 枚扁平列表更能制造局部『差一点就完成』的动机；威斯康星大学论文的『差一个』效应（检索摘要）显示集章卡 9/10 时动力几乎与奖励大小无关；ACM WebSci '22 对 PlayStation 奖杯的大样本分析（检索摘要）发现铜杯占比逐年下降、金杯上升，平台级完成率有限——玩家愿意追但追不完。设计含义：单个集合 ≤15 项、子集要有各自阶段奖励、100% 完成奖励只做荣誉性（称号/外观），且『永不将 100% 收集与不可控随机事件绑定』。（来源：https://pure.uvt.nl/ws/files/11427196/Evers_Sets_13_02_2015.pdf , https://asset.library.wisc.edu/1711.dl/7UQ6NVGRE7UAU84/R/file-0b0a4.pdf , https://dl.acm.org/doi/fullHtml/10.1145/3501247.3531582 , https://github.com/xxMARU/game-design-research/blob/main/docs/%E6%94%B6%E9%9B%86%E7%B3%BB%E7%BB%9F%E8%AE%BE%E8%AE%A1%E6%96%B9%E6%B3%95%E8%AE%BA/02_%E6%94%B6%E9%9B%86%E8%BF%9B%E5%BA%A6%E4%B8%8E%E5%AE%8C%E6%88%90%E9%A9%B1%E5%8A%A8%E8%AE%BE%E8%AE%A1.md）
- **变率奖励：最持久也最危险；教育产品只做透明、有保底、非付费的轻随机**：变率比率强化『产生最持久的行为、最难消退』（Drummond & Sauer 2018，经 Cambridge 社论转引）；near-miss 让玩家把失败当接近成功并诱发赌徒谬误。监管在收紧：比利时自 2018 年起视付费 loot box 违法；中国禁止以真实货币购买 loot box 并强制概率披露；韩国自 2025-08 起要求精确概率披露、错误概率按暗模式处理（检索摘要）；检索摘要称中国收入最高的 iPhone 游戏中 66% 使用保底计时器（pity timer）。同一篇社论指出，预测问题赌博参与的更强指标是『支付频率』而非总金额。对帧演工坊：随机只能改变『何时拿到外观/称号』，不能决定『能否学会』；不做付费、不做倒计时、不做 near-miss 表现。（来源：https://www.cambridge.org/core/journals/irish-journal-of-psychological-medicine/article/gamings-hidden-gamble-are-we-betting-more-than-we-realise/50BF93F6CDB8DA64128A31A6C1AE24DA , https://link.springer.com/article/10.1007/s40429-026-00768-6 , https://www.tandfonline.com/doi/full/10.1080/13600834.2022.2088062 , https://shinkim.com/eng/media/newsletter/pdf/3206）
- **过度理由效应是有条件的：伤害集中在『高兴趣 + 可预期 + 实物 + 参与计点』**：Deci et al. 1999（128 项研究）元分析：参与条件、完成条件、表现条件奖励对自由选择内在动机的效应量分别为 d = −0.40、−0.36、−0.28，实物奖励与预期奖励同样削弱，而积极反馈提升内在动机。Tang & Hall 1995（50 项研究，检索摘要）：过度理由只在『高兴趣任务 + 预期 + 任务条件 + 实物』时可靠出现，低兴趣任务上奖励常提升兴趣。Cameron et al. 2001：与表现水平挂钩的奖励要么提升、要么不差于无奖励对照。Cerasoli et al. 2014 大元分析（检索摘要）：内在动机预测绩效『质量』，外在激励预测『数量』，且激励与绩效的挂钩程度是调节变量。Hosseini 2026 总结的伤害条件几乎逐条命中『浅层游戏化』：学生本就有兴趣、奖励是实物且提前宣布、按参与而非质量发点。Hanus & Fox 2015（检索摘要：16 周、4 次测量、期末样本 71 人）中徽章+排行榜课程的内在动机、满意度、学习者赋权下降，期末成绩更低（由内在动机中介）。（来源：https://cthreview.com/index.php/home/article/download/20/33 , https://jlupub.ub.uni-giessen.de/bitstreams/d6203330-54b2-417d-8030-a12e76b5f5d4/download , https://dl.acm.org/doi/abs/10.1016/j.compedu.2014.08.019 , https://www.sciencedirect.com/science/article/abs/pii/S0747563215300960）
- **旧奖励是『入口』不是『拐杖』：低动机带入、正循环建立后要撤出**：Bardach & Murayama（2025，Learning and Instruction）的 reward-learning framework 认为外在奖励可以作为『entry point』启动知识获取的内部奖励正循环（motivation transformation），尤其对一开始没动机的学生；但一旦正循环建立，外在激励继续加码反而会干扰并损害长期投入。可操作含义：课件前半段（低动机、高难度章节）多用即时奖励与完成感带入，后半段把奖励换成信息性反馈（『你用 3 步推出答案』『首次尝试 9/10』）与自主选择（选做挑战、自选路线），不再追加实物/排名。（来源：https://jlupub.ub.uni-giessen.de/bitstreams/d6203330-54b2-417d-8030-a12e76b5f5d4/download , https://www.sciencedirect.com/science/article/pii/S095947522400183X , https://cthreview.com/index.php/home/article/download/20/33）
- **进度感知：预填起步（endowed progress）与 80–85% 目标容量**：Nunes & Drèze 2006 洗车实验：10 格卡预盖 2 格 与 8 格空卡最终都要再洗 8 次，但兑换率为 34% vs 19%，且预盖组到店间隔更短；游戏内对应做法包括 Fallout: New Vegas 从 2/12 起算、WoW 要 14 个先给 2 个、Halo Reach 匹配大厅先填 2 个『已找到玩家』（透明度过高会失灵，作者自称『有点坏』）。赛季容量设计：总 XP 设为目标玩家预计 XP 的 80–85%（留 15–20% 余量），示例 30 天赛季 10 级、约 1000 XP/级（≈1.7 个游玩日/级）；最后一周双倍 XP；积压上限 3 天；若目标玩家免费轨完成率低于约一半，说明赛季太长或太肝；第 10–15 天是流失悬崖观测区。（来源：https://www.psychologyofgames.com/2010/11/endowed-progress-effect-and-game-quests/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/38%20Live%20Ops%20Deep%20Dive/Battle%20Pass%20and%20Season%20Design.md）
- **成就解锁是『峰值时刻』：时长、层级、排队与可关闭性决定它是加分还是噪音**：社区整理的通用规格：显示 3–5 秒、入场 0.3s + 停留 2–3s + 退场 0.3s、图标 64–128px、粒子 30–50 个（1s）、音效 0.5–2s；按稀有度分层：Common 70% / 3s、Rare 25% / 4s、Epic 4% / 5s、Legendary 1% / 6s；多条成就排队依次显示、绝不在关键玩法（Boss/死亡）时插入、可 ESC 手动关闭、永久保留在成就菜单。Phaser 4 教程（检索摘要）给出可调值：入场 320ms（Back.easeOut）、停留 1800ms、退场 280ms（共 2.4s），250–350ms 才『脆』，退场要快于入场。业界案例：Steam 右下 5s 单音钢琴 E4 0.8s；Risk of Rain 2 顶部居中 4s 合成器和弦 1.2s；Balatro 0.5s 进 + 1s 抖动 + 0.5s 出且完全无音效；Hades 首次通关用 5 分钟以上叙事。（来源：https://github.com/raduacg/game-mechanics-optimizations/blob/main/G_03_achievement_pop_ups.md , https://phaser.io/tutorials/game-mechanics/achievements , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md）
- **课堂游戏化的效果是小到中等且异质的；设计质量比有没有积分徽章更重要**：Educational Psychology Review 2025 的数学游戏化元分析（检索摘要，Springer 页面抓取 503）：动机效应 g = .383，95% CI [.11, .66]，p = .0218；45 篇筛选中 11 篇进入元分析；仅 4 项研究报告负面效果，归因于过度竞争、设计不良与新鲜感消退；常用工具是 Classcraft 与 Kahoot!。Frontiers 2026 对 27 项教师培训游戏化研究的综述（检索摘要）：积分 88.9%、徽章 48.1%、等级 48.1%、排行榜 40.7%——最常用不等于最有效。Hosseini 2026 的原则：自主（选挑战）、胜任（清晰目标 + 即时信息性反馈）、归属（合作挑战与共享目标）优先；游戏化在动机最低处最安全，在学生本来就有兴趣处最危险。（来源：https://link.springer.com/article/10.1007/s10648-025-10108-1 , https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2026.1819092/full , https://cthreview.com/index.php/home/article/download/20/33）

#### 代表案例

- **Duolingo：Daily Quests + Monthly Challenge + Friends Quests**（https://blog.duolingo.com/time-spent-learning-well/）：语言学习应用的三层任务系统：每日 3 个任务、以任务点计的月度挑战，以及每周随机配对的好友任务；配合 XP、联赛、连胜冻结等长线机制。
  - 机制：每日固定 3 个任务，官方称『顺序是关键』：第一项最易（如 Extend your streak），后两项变难并偏向路径推进（finish a unit / read the next Story）
  - 机制：月度挑战从 XP 制改为 quest 制（官方理由：XP 制下可在月末几天批量刷分），示例月目标为 50 quests
  - 机制：好友任务：每周二美东 13:00 起随机配对一个互关好友，5 天内完成，任务点为『日常挑战的更高权重』并计入月度目标；可关闭
  - 机制：连胜与连胜冻结（宝石购买）、每周联赛（可关闭）、5 次错误扣完生命值之心等机制作为外围
  - 机制：关注好友的学习者完成语言课程的可能性高 5.6 倍（官方博客）
  - 备注：每日 3 个任务与排序逻辑、改 quest 制的理由、好友任务的配对时间/5 天窗口/5.6x 来自 Duolingo 官方博客；『600 万+ 学习者达 7 天连胜、7 天连胜者完课率高 3.6 倍、装备 2 个 Streak Freeze 使日活 +0.38%』转引自 Yu-kai Chou 文章；第三方指南流传的宝石/宝箱具体数额未获官方核实。ACM 研究提醒：连胜把成就变成义务（损失厌恶 + Zeigarnik），儿童会为保连胜反复做简单课（goal drift），因此不适合 1–2 次课的课件场景。
- **LihFolk Vault（Roblox 参考项目）任务与 30 天通行证参数**（https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md）：面向 Roblox 项目的 live-ops 设计手册，给出可逐项计算的每日/每周任务、周宝箱与赛季通行证数值。
  - 机制：每天 3 张卡（1 易 1 中 1 难），来自 55 个每日 + 33 个每周定义（30 种 kind / 8 个 family），同一轮不重复 kind/family，且只抽当前进度可做的
  - 机制：刷新：每日 00:00 UTC、每周一 00:00 UTC，周期键形如 2026-10-26 / 2026-W44
  - 机制：重抽：每日免费 1 次、每周免费 1 次；用完后 15 / 40 宝石；任务点 易 1 / 难 2 / 周 4；周宝箱 4 / 10 / 18 / 28 / 38 点
  - 机制：奖励在任务发出时冻结；现金按『下一道门价格』缩放，材料按当前区域等级发放
  - 机制：通行证：30 天赛季、从 10 级起步，总 XP = 目标玩家预计 XP 的 82%（留 15–20% 余量），约 1000 XP/级（≈1.7 个游玩日/级）；最后一周双倍 XP；积压上限 3 天；免费轨 500 XP/日、高级轨 950 XP/日
  - 机制：反模式清单：kill 10 / 20 / 30 同类板、play 20 matches、进度只提示 25/50/75/100%、自动弹窗 8 秒全局限流
  - 备注：这是社区整理的设计文档（Roblox 参考项目），不是已上线产品的实测数据，但数值自洽，可直接当计算模板；其中『免费轨完成率低于约一半即太肝』『第 10–15 天是流失悬崖观测区』『赛季结束前 10 分钟关闭购买入口』等运营阈值也值得参考。
- **徽章设计的三道测试与反例（Airbnb Superhost / Stack Overflow / PeerWise）**（https://yukaichou.com/gamification-study/badge-gamification-guide/）：Yu-kai Chou 2026 年徽章指南用真实案例说明『什么样的徽章值得存在』以及徽章何时变成噪音。
  - 机制：三道发布前测试：Share Test（用户是否愿意在真实对话里提起）、Rarity Test（>30% 是进度条，<5% 要有可见路径，有效区 5%–30%）、Story Test（不看图标能否用一句话说清它为什么重要）
  - 机制：Airbnb Superhost：每季度按过去 12 个月复评；评分 4.8+、10 次住宿或 3 次合计 100 晚、24 小时内回复 90% 新消息、取消率 <1%——多条件、长期滚动、难刷
  - 机制：Stack Overflow Electorate 徽章（累计 600 票）：达标前投票激增，达标后几乎立刻回到基线——反例说明单阈值徽章会诱导『达标即停』
  - 机制：PeerWise 随机对照（Denny 2013，n>1000）：徽章组多提交 22% 答案，提问数无变化——只改变量的行为
  - 机制：建议：重质不重量、先从 1 枚开始、发布前让 5 名真实用户逐枚复述含义、多层级替代细碎增量、警惕徽章通胀
  - 备注：属于设计观点与案例汇编而非实证研究，引用时应回溯其列出的原始研究；『先做 1 枚』与『5 人复述审计』可直接照搬。完成主义者会被迫追全，需要配套出口（见 Evers 条目）。
- **变率奖励/宝箱：loot box 研究、保底与监管**（https://www.cambridge.org/core/journals/irish-journal-of-psychological-medicine/article/gamings-hidden-gamble-are-we-betting-more-than-we-realise/50BF93F6CDB8DA64128A31A6C1AE24DA）：学术与监管对随机奖励（loot box/扭蛋/宝箱）的共识边界与风险机制。
  - 机制：变率比率强化『产生最持久行为、最难消退』（Drummond & Sauer 2018，经 Cambridge 社论转引）
  - 机制：near-miss 让失败被感知为接近成功，诱发赌徒谬误；颜色与音效爆发强化期待
  - 机制：监管：比利时 2018 年起视付费 loot box 违法；中国禁止以真实货币购买 loot box 并强制概率披露；韩国自 2025-08 起要求精确概率披露，错误概率按暗模式处理
  - 机制：保底机制：检索摘要称中国收入最高的 iPhone 游戏中 66% 使用 pity timer；保底把随机变成『有上限的随机』
  - 机制：预测问题赌博参与的更强指标是支付频率而非总金额（Steinmetz et al. 2021）；ICD-11 将 gaming 与 gambling disorder 并列
  - 备注：对帧演工坊的启示不是『抄宝箱』，而是『要随机就必须：明示概率 + 保底 + 无付费 + 无倒计时 + 只作用于外观』；最稳妥的选择是确定性奖励。韩国/中国/比利时的监管细节来自检索摘要与官方页面摘要。
- **套装完成与起步预填：Nunes & Drèze 洗车实验 + 游戏内案例**（https://www.psychologyofgames.com/2010/11/endowed-progress-effect-and-game-quests/）：endowed progress effect（预填进度）从消费者实验到任务/收集设计的迁移案例。
  - 机制：10 格卡预盖 2 格 vs 8 格空卡：最终都需再 8 次，兑换率 34% vs 19%，且预盖组到店间隔更短
  - 机制：目标梯度 + 已开始事项的完成欲共同作用；机制不是降低难度而是抬高总量并预填
  - 机制：游戏例子：Fallout: New Vegas 从 2/12 起算、WoW 要 14 个先给 2 个、Halo Reach 匹配大厅先填 2 个『已找到玩家』
  - 机制：警示：透明度过高会失灵；作者自己标注制造『假进度』道德性存疑
  - 备注：适合用在图鉴初始进度（开局真实预填 1–2 格）与章节进度上；要『真的先给一部分』而不是虚报总量。检索结果里也有提醒：不要把 34% vs 19% 的外推成『+40% 转化』之类营销数字。
- **Classcraft：课堂任务化 RPG（混合证据）**（https://scholarcommons.sc.edu/cgi/viewcontent.cgi?params=/context/etd/article/8702/&path_info=1048933.pdf）：把课堂变成任务地图与 RPG 的 K-12 工具：学生以 XP/HP/GP、组队、Boss 战推动学习。
  - 机制：任务链/故事线串起学习流程，XP/金币等资源驱动进度
  - 机制：组队与角色分工促进协作
  - 机制：Boss 题作为阶段复习与形成性评价（Pepperdine 论文提到 boss battles 出现在测验前）
  - 机制：行为投入很大程度来自头像自定义、道具与团队互动
  - 备注：证据混杂：检索摘要转述的斯堪的纳维亚 SEM 研究（n=169）报告约 25% 参与度提升、30% 成绩提升、20% 乐趣提升（r=.65 的知识保持相关）；印尼小学德育小样本（n=15）测验 61.12→93.14；但南卡罗来纳大学 9 年级生物论文未发现显著的参与度前后差异，学生常跳过剧情文本、受挫于反馈缺失。这些数字来自检索摘要、研究质量参差，结论应取『任务能串起流程，但内容与反馈仍决定效果』。
- **成就弹窗的业界基准：Steam / Risk of Rain 2 / Balatro / Hades / Phaser 教程**（https://github.com/raduacg/game-mechanics-optimizations/blob/main/G_03_achievement_pop_ups.md）：社区整理的成就弹窗参数表与 Phaser 4 教程给出的可调参数，可作为帧演工坊 toast 的起点。
  - 机制：通用：3–5 秒；入场 0.3s + 停留 2–3s + 退场 0.3s；图标 64–128px；粒子 30–50 个 1s；音效 0.5–2s；遮罩 50%
  - 机制：稀有度分层：Common 70%/3s、Rare 25%/4s、Epic 4%/5s、Legendary 1%/6s
  - 机制：案例：Steam 右下 5s 单音钢琴 E4 0.8s；Risk of Rain 2 顶部居中 4s 合成器和弦 1.2s；Balatro 0.5s 进 + 1s 抖动 + 0.5s 出且无音效；Hades 首次通关用 5 分钟以上叙事
  - 机制：Phaser 4 教程：入场 320ms（Back.easeOut）+ 停留 1800ms + 退场 280ms（共 2.4s）；250–350ms 才『脆』；退场要快于入场
  - 机制：工程规则：多条成就 FIFO 排队、避开关键玩法时间、可 ESC/点击关闭、永久保留在成就菜单
  - 备注：这些是社区文档与教程参数（非厂商官方规范）；Hades 的长叙事只适合里程碑级奖励，不适合课堂高频反馈。帧演工坊课堂投影默认 1.8–2.2s 停留、只留一档音效即可。

### 3.5 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮）

#### 关键发现

- **把“连胜”与“每日目标”解耦，是 Duolingo 公开的最强单项实验**：2019 年改动（2020-11-19 公布）：原规则必须达到每日目标才能续签，结果近 40%“连续两天活跃但无连胜”的用户把每日目标设在最高档 intense——目标反而成了习惯的障碍。改为“完成 1 节课即续签”、每日目标单独展示后：D14 留存 +3.3%、整体日活 +1%、20 天内处于连胜的日活占比 +10.5%、新用户 +19%（均为相对变化）；一年后 7+ 天连胜的日活占比由约 1/3 升至略超一半，7+ 天连胜人数增长超 40%。代价是达到每日目标的人数变少。对帧演工坊：把“续签条件”和“每日目标”做成两个独立字段、两个独立进度条。（来源：https://blog.duolingo.com/improving-the-streak/ , https://www.wireletter.com/growth-playbook/duolingo-made-one-lesson-enough-and-7-day-streaks-rose-over-）
- **下限不能无限降低：1 道题可续签，但“1 道题”本身不是增长杠杆**：Duolingo 测过把续签降到“每天 1 道练习”，结果 DAU 毫无变化（访谈原话：DAUs moved not one bit），复盘是把单位价值矮化、吸引到的是最不活跃的用户；真正有效的是“1 节课 = 一个清晰的最小承诺”，配合主线推进与个性化下一步。Khan Academy 的 No zero days（一道练习题即可续签）同样搭配 Next Up 推荐与课程级目标。任务设计上，每日任务第一项应最简单（15 秒内可完成，用来“启动”），后续逐步变难并偏向推进主线（完成下一个单元、读下一篇故事）。（来源：https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md , https://blog.khanacademy.org/keeping-your-streak-alive-insights-tips-from-the-last-6-months/ , https://blog.duolingo.com/time-spent-learning-well/）
- **第 7 天是分水岭：留存曲线在 1→2 天最陡，7 天后由损失厌恶接管**：Duolingo 留存负责人：1→2 天连胜的留存跃升最大；到第 7 天“损失厌恶开始起作用”，其后增量不再是数量级变化。相关数据：7 天连胜者次日回访概率为无连胜者的 2.4 倍、完成课程概率 3.6 倍（官方注明是组间相关、非因果）；2→3 天是 +50%，200→201 天仅 +0.5%，所以奖励、庆祝与文案必须在 3/7/14/30 等节点换挡。新用户连胜动画使 D7 留存 +1.7%；Perfect Streak 金色效果只在 7 天后引入，之前引入“几乎总是失败”。第一周是最高杠杆窗口。（来源：https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md , https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/duolingo-streak-research/ , https://www.wireletter.com/growth-playbook/duolingo-made-one-lesson-enough-and-7-day-streaks-rose-over-）
- **容错：2 张冻结是拐点，Earn Back 优于付费补签，弹性“前期多、后期少”**：可同时装备 2 张 Streak Freeze 使 DAU +0.38%；加到 3 张并不更好——访谈称“3 天不上线是在训练用户休更久”。早期冻结需用宝石购买，改为开局免费送 2 张是最大胜仗之一。补签去货币化后改为 Earn Back：错过当天后在短时间内补几节课即可恢复连胜，效果显著更好。原则是“bend not break”：起始阶段多给弹性，长连胜后收紧以维护连胜的“神圣性”（访谈提到 900 万用户拥有 1 年以上连胜）。Perfect Streak 只奖励没用冻结的人（连胜变金色），且 7 天后才引入。服务器故障时用 Big Red Button 记录时间戳并事后自动冻结，已保护超 200 万条连胜。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md , https://blog.duolingo.com/protecting-streaks-from-site-issues/）
- **断签的打击可量化，而“可修复”能把继续率从 68.66% 拉回 85.20%**：Silverman & Barasch（JCR 2023，7 个研究）：连胜定义为连续 3 次以上，实际行为相同、仅日志呈现不同就会改变后续行为。Study 2（真实锻炼，连续 4 次后）：完整日志 66.23% 继续 vs 断裂 57.86%（p=.035，OR=1.43）。Study 3：完整连胜被日志高亮时 92.47% vs 不高亮 64.94%；断裂被高亮时 45.21% vs 不高亮 60.90%——方向相反，断裂日志等于“提醒用户放弃”。Study 6（归因）：完整 53.17%、外部归因断裂 42.00%、自责断裂 28.87%。Study 7（可修复）：完整 93.14%、可修复断裂 85.20%、不可修复 68.66%。另有 45% 愿意看广告维持连胜、43% 愿意看广告修复。启示：断签界面要突出“可修复”与外部归因，避免自责，不要只展示“断了”。（来源：https://academic.oup.com/jcr/article/49/6/1095/6623414 , https://udspace.udel.edu/server/api/core/bitstreams/7e3e3b64-8bf2-4527-ac93-94a160358165/content）
- **校园因果证据：6 万名秘鲁小学生的暑假 RCT 中，连胜提示有效且未出现“被打击”效应**：Aulagnon/Cristia/Cueto/Malamud（NBER WP 34173；Economics of Education Review 109，2025）：2022 年 1–2 月暑假 8 周，约 60,000 名 4–6 年级学生随机分为 4 组——连胜提示、个性化提醒+正向强化、通用提醒、对照；对照组仅 5.3% 至少用过一次平台。连胜提示与个性化提醒均显著提高平台使用；连胜在 intensive margin（使用强度/周数）更强，个性化提醒在 extensive margin（是否开始）更强；对数学成绩有显著正向，且未发现提醒连胜带来的 discouragement effect（据检索摘要：endline 约 1,500 人，成绩效应约 0.13–0.17 SD，综合约 0.10–0.12 SD；NBER PDF 直抓被 403）。外推注意：暑期、自愿使用、基础更好的学生收益略大。（来源：https://www.nber.org/papers/w34173 , https://eric.ed.gov/?id=ED676591 , https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?FId=eric_ed676591）
- **每日/每周/月度任务：任务链由易到难、按“是否回来”计，而不是按 XP 堆量**：Duolingo TSLW 博客：每日任务按顺序编排，第一项最简单用来“启动”，后项变难并偏向推进主线（完成 1 个单元、读下一篇 Story）；月度挑战从 XP 制改为 quest 数量制，因为 XP 可被月末囤分突击；XP 向主线课重配平，实验约 +1.1M → +1.8M 分钟/天。TSLW 公式为“路径分钟 + 0.5×其他分钟”，目标人群是每天至少 15 分钟。反直觉结果：把课改短以增加频次反而伤害 TSLW；增加新内容（推进主线）才是可靠增长。课堂启示：计分应计“有效完成”，重复内容权重减半；周目标用“次数”而不是“分数”。（来源：https://blog.duolingo.com/time-spent-learning-well/）
- **连胜复活（Streak Revival）证明“沉没成本资产”的召回力，但只是一次性活动**：2026 年 6 月一次性活动：符合条件的学习者自愿报名，完成 3 节课即可恢复自己历史最长连胜。结果 15.4M 学习者复活连胜，其中近 8M 在活动开始时已无活跃连胜；公司称其为“最成功的活动之一”，并把 Q2 2026 DAU 加速（58.7M，+23% YoY；CURR 84% 历史新高）部分归因于此，同时说明它是不可持续的 one-time driver。对帧演工坊：可以有一学期 1 张“复活券”（完成 3 个节点恢复历史最长），但不要当日常留存机制。（来源：https://www.sec.gov/Archives/edgar/data/1562088/000162828026053299/q2fy26duolingo6-30x26share.htm）
- **对儿童与学生的暗面：目标漂移、游戏化义务与“补签=债务”**：Kuo/Zhao/Scott（ACM IDC 2026，50 对加拿大/美国 6–12 岁亲子访谈，以 Duolingo 为案例）：孩子为保连胜会换到更简单的语言、重复低效课程或转去其他内容；出现睡前 streak panic；把断签/补签读成 punishment 或 debt to repay；提出“退出暗模式”概念与两个分析构念——goal drift（从掌握导向学习漂移到维护指标）与 gamified obligation（退出伴随内疚）。设计建议 D1–D6：用“本周 3 次”的弹性周窗口替代日连续；mastery 徽章跨空档保留；提供非货币化 Pause Mode；角色文案不羞辱、不内疚化；续费提示不与断签绑定。判断标准：该机制是在鼓励挑战，还是奖励“保数字的最短路”？（来源：https://dl.acm.org/doi/full/10.1145/3773077.3806127 , https://csl.uwaterloo.ca/download/documents/reportsarticles/idc26a_sub2151_i6pdf;v1?attachment=1 , https://deceptive.design/articles/the-evil-bird-and-the-right-to-disconnect-children-s-vulnerability-to-exit-dark-patterns-in-gamified-educational-apps/）
- **习惯形成节律与实施意图：66 天自动性、首周最陡、“如果–就”计划 d=0.65**：Lally et al.（2010）：96 名志愿者 12 周，日常行为自动性中位 66 天（范围 18–254），偶漏一次对形成过程无显著影响——所以“容错”符合习惯科学。Gollwitzer & Sheeran（2006）元分析 94 个研究：实施意图（if-then 计划）平均效应 d=0.65；经典写作实验 71% vs 32% 完成；Duckworth 等（2011）的 MCII 让学生练习量 140 vs 84（约 +60%）；Schaaf 等（2025）42 天微随机（N=357 的 5–6 年级）显示计划质量（线索具体、显眼、场景合适）决定次日是否学习（以上实施意图数字来自检索摘要）。对课堂：开课 30–60 秒填一张“如果（时间/地点/触发）……我就（打开第 X 页做 1 个任务）”的计划卡，比事后催打卡更符合证据。（来源：https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/ , https://www.bps.org.uk/research-digest/good-news-and-bad-popular-willpower-enhancing-strategy）

#### 代表案例

- **Duolingo 连胜核心循环（Streak + Freeze + Earn Back + Perfect Streak）**（https://blog.duolingo.com/how-duolingo-streak-builds-habit/）：Duolingo 的每日连胜：完成 1 节课即 +1 天、每日目标独立展示；辅以冻结卡、补签与完美连胜，并配套服务器故障时的自动补冻（Big Red Button）。
  - 机制：最小动作续签：1 节课即可（与每日目标解耦）
  - 机制：Streak Freeze：上限 2 张，自动补一个缺失日；第 7 天后可解锁“完美连胜”（不用冻结则金色）
  - 机制：Earn Back：断签后短期内补几节课恢复连胜，取代付费补签
  - 机制：里程碑动画与 Phoenix Duo 角色；先亮数字再亮火焰；日历式设计暗示每日机制
  - 机制：Big Red Button：记录遇到故障的时间戳，事后按冻结逻辑补日
  - 备注：关键数字：解耦后 D14 +3.3%、DAU +1%；2 张冻结 +0.38% DAU（3 张不优于 2 张）；新用户连胜动画 D7 +1.7%；7 天连胜者次日回访 2.4x、完课 3.6x（官方注明相关非因果）；2017 年 Streak Wager 的 D7 留存 +14%，Weekend Amulet 使回访 +4%、断签 -5%；Big Red Button 保护超 200 万条连胜；2022-01 有 600 万+ 7 天连胜者；访谈提到 9M 用户有 1 年以上连胜。来源：Duolingo 官方博客 + Lenny's Podcast 文字稿（均已抓取）。
- **Duolingo Streak Revival（2026 年 6 月，一次性活动）**（https://www.sec.gov/Archives/edgar/data/1562088/000162828026053299/q2fy26duolingo6-30x26share.htm）：一次性连胜复活活动：符合条件的学习者自愿报名（opt-in），完成 3 节课即可恢复自己历史最长连胜。
  - 机制：opt-in 自愿参与
  - 机制：完成 3 节课 → 恢复历史最长连胜
  - 机制：面向“曾经很长、现已断签”的沉睡用户
  - 备注：15.4M 学习者复活连胜，其中近 8M 在活动开始时并无活跃连胜；公司称其为“最成功活动之一”，并把 Q2 2026 DAU 加速（58.7M，+23% YoY；CURR 84% 历史新高）部分归因于此，同时明确它是 one-time driver。对课件的启示：可做“每学期 1 张复活券（完成 3 节点恢复历史最长）”，但不要当作常驻留存机制。
- **Duolingo 每日任务 / 月度挑战 / 联赛**（https://blog.duolingo.com/time-spent-learning-well/）：多时间尺度任务加 10 级周联赛：每日约 3 个任务、月度主题挑战、约 30 人一组的周榜。
  - 机制：每日任务链：第一项最简单用来启动，后项变难并偏向推进主线
  - 机制：月度挑战：从 XP 制改为 quest 数量制（防月末囤 XP 突击）
  - 机制：周联赛 10 级（青铜→钻石），约 30 人一组、同平台/时区、每周日重置；晋升区随级别收窄，第 24 名及以后降级
  - 机制：钻石前 10 名进入多轮淘汰赛；XP 向主线课重配平（约 +1.1M → +1.8M 分钟/天）
  - 备注：任务与 TSLW 部分已抓取官方博客核实（示例任务：4 节课中得分 ≥80%、完成接下来 5 节课；月度主题挑战 50 个 quest）。联赛的晋级区、降级线、30 人分组来自检索摘要（Opera News / Trophy.so / 韩文官方博客，未直接抓取）。课堂慎用公开个人榜：优先班级共同目标与匿名进度。
- **Khan Academy Streak（2024 重启版）**（https://blog.khanacademy.org/keeping-your-streak-alive-insights-tips-from-the-last-6-months/）：可汗学院在 2024 年随 Levels 重新推出 daily streak；此前旧版日连胜因极低使用率与断签打击被下线，后为周连胜形式回归后又被 2025 博客描述为每日连胜。
  - 机制：No zero days：完成 1 道练习题即可续签
  - 机制：Next Up 个性化推荐内容驱动下次打开
  - 机制：可选 streak reminders
  - 机制：建议固定学习日（如周二/周四）与课程级目标
  - 机制：家庭/课堂的友好竞赛、墙历、贴纸等视觉提醒
  - 备注：2025-04-21 官方博客：单周约 50 万学生维持连胜；Next Up 内容被点击超 1600 万次；建议固定日、课程级目标、开启提醒；“No zero days”=1 道题即可。旧版下线历史来自 Khan 支持社区帖（检索摘要：99%+ 学习者不常用、断签打击，2020 年底下线）；官方博客为“每日”口径而社区帖曾为“每周”口径，引用时需说明不一致。
- **Peloton 日/周双轨连胜（第三方与支持文档，检索摘要）**（https://support.onepeloton.com/s/article/PelotonAccount-Third-Party-Health-App-Connectivity）：Peloton 同时追踪每日连胜与每周连胜；2026-05-13 起第三方运动数据可计入两种连胜（但不计 Peloton 里程碑），且不补录历史。
  - 机制：日连胜 + 周连胜双轨，内置休息日空间
  - 机制：第三方数据可计入连胜，保护公平性（不补录历史）
  - 机制：与实时社交排名叠加
  - 备注：来自检索摘要与 teardown 文章（未直接抓取）。teardown 指出：长连胜断裂后第 1 天显得无价值、缺少“下一步”设计。可作为“周连胜 + 弹性窗口”的实践参考；目前没有 RCT 证明周连胜优于日连胜。
- **Silverman & Barasch 连胜日志实验（JCR 2023，7 个研究）**（https://academic.oup.com/jcr/article/49/6/1095/6623414）：以“连续 3 次以上”为连胜定义，研究日志呈现（完整/断裂/可修复/归因）如何改变后续行为——即使实际行为完全相同。
  - 机制：完整日志提高继续率，断裂日志反而降低（相对不显示日志）
  - 机制：断签归因于自己时掉幅最大
  - 机制：“可修复”显著削弱断裂的负面影响
  - 机制：连胜被当作独立目标：45% 愿意看广告维持、43% 愿看广告修复
  - 备注：数字均已从 UDel 接收稿 PDF 核实：Study 2 66.23% vs 57.86%；Study 3 92.47% vs 64.94%、45.21% vs 60.90%；Study 6 53.17% / 42.00% / 28.87%；Study 7 93.14% / 85.20% / 68.66%。外部效度：以实验室与锻炼情境为主，教育场景需本地验证。
- **秘鲁 Conecta Ideas 连胜提示随机对照实验（NBER WP 34173）**（https://www.nber.org/papers/w34173）：2022 年 1–2 月暑假 8 周，约 60,000 名 4–6 年级学生随机分入 4 组：连胜提示、个性化提醒+正向强化、通用提醒、对照。
  - 机制：连胜提示（连续完成作业的可视化）
  - 机制：个性化提醒 + 正向强化
  - 机制：通用提醒
  - 机制：对照
  - 备注：ERIC 记录已抓取核实：60,000 名学生随机分组、1,500 人参加 endline、连胜与个性化提醒显著提高使用、连胜在 intensive margin 更强、数学成绩显著高于对照、未发现 discouragement effect。对照组仅 5.3% 至少用过一次、成绩效应约 0.13–0.17 SD 等数字来自检索摘要（NBER PDF 直抓 403）。外推注意：暑期、自愿使用、高基础学生收益略大。
- **Duolingo 儿童与家庭访谈研究（IDC 2026，The Evil Bird and the Right to Disconnect）**（https://dl.acm.org/doi/full/10.1145/3773077.3806127）：对 50 对加拿大/美国 6–12 岁亲子进行访谈，分析 Duolingo 的连胜、角色、设置与续费如何构成“退出暗模式”。
  - 机制：目标漂移：为保数字换到更简单语言、重复低效课程或转去其他内容
  - 机制：游戏化义务：断签像违约、补签像“债务/惩罚”
  - 机制：睡前 streak panic 与家庭冲突
  - 机制：角色中介保留（“Duo 会难过”）、退出摩擦（设置分散多渠道）、续费利用断签焦虑
  - 备注：PDF 已抓取核实：50 对亲子、6–12 岁；设计建议 D1–D6：D2 用“每周 3 次”弹性实践窗口与跨空档保留的 mastery 徽章；D3 角色不羞辱、不内疚化；D4 非货币化 Pause Mode；D5 卸载即彻底退出；D6 续费提示与断签解绑。为课堂场景“班级共同周目标 + 暂停模式”的直接依据。

### 3.6 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制

#### 关键发现

- **Duolingo 等级曲线：前 5 级极短、中期拉平、25 级累计封顶 30,000 XP**：累计阈值：L2–L12 为 60 / 120 / 200 / 300 / 450 / 750 / 1,125 / 1,650 / 2,250 / 3,000 / 3,900，之后到 L25 = 30,000（级跨 1,500 平段，L22–25 为 3,500/3,500/4,000）。普通课约 10–15 XP（含连击），因此 L2 约 4–5 节课、L10 需 150+ 节；30,000 是累计值而非每级需求，该逐语言等级现已不在 App 内显示。可迁移的是“早期小跨度制造快速升级、后期长跨度保节奏”，而不是数值本身：40 分钟课件必须压缩。（来源：https://qiita.com/ekzemplaro/items/5622e82e33e99a659912 , https://duolingo.hobune.stream/comment/4920060 , https://duolingo.fandom.com/wiki/XP?oldid=17902）
- **Duolingo 课内连击是“封顶 5 XP 的小额奖励”，且按全课最长连对结算**：社区逆向公式：combo bonus = ceil(5 × 全课最长连续答对 ÷ 题数)，最小 1、最大 5，加在 10–15 XP 基础课上（新版基础约 20 XP + 最多 5）。20 题课：1–3 连→1、4–6→2、7–9→3、10–12→4、13–20→5；15 题课 13–15 连即拿满 5。旧版曾误用“最后一串”而非“最长一串”，后修正；复习/传奇课不享受加成；新版部分 A/B 把连击改为回填 Energy 资源而非 XP 倍率。启示：连击奖励要小、封顶、与等级进度解耦；用“最长连击”做结算、用“当前连击”做实时反馈。（来源：https://duolingo.fandom.com/wiki/Combo_bonus , https://duolingoguides.us/duolingo-xp-boost-explained-how-it-works-and-how-to-earn-more-xp , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/combo-multipliers.md）
- **游戏连击的主流结构：阶梯倍率 + 断连硬重置，档位间隔 3–10 连**：Guitar Hero：普通音符 50、2 键和弦 100、3 键 150、4 键 200；每 10 连升一档 ×1→×2→×3→×4（30 连封顶），MISS 立即回 ×1，Star Power 再翻倍（最高 ×8）。DMC 风格评级 E→SSS，倍率约 1×→8×，受击掉 2 档，DMC5 空槽 5 秒宽限、等级越高衰减越快，重复同招收益递减。独立游戏 Neon Starfighter：窗口 2,000ms（第 1 波 3s→第 10 波 1.5s），每击杀 +1 倍率、单次 10×倍率，一次漏怪重置为 1×。聚会游戏 issue #450：单次 10 分、倍率 1+floor(连击/3) 封顶 3×、速度奖最多 +5、误按 −5/−1 且连击清零、单回合不低于 0。启示：12–20 次互动的课堂课件用 3/6/9 连三档、×1.5–×3 封顶即可被感知。（来源：https://guitarhero.neoseeker.com/wiki/Game_Mechanics , https://devilmaycry.fandom.com/wiki/Stylish_Rank , https://dev.to/tanishpaul1106/the-combo-system-that-makes-neon-starfighter-addictive-a-devlog-3pi , https://github.com/Ravanger/vibe-code-partygame-framework/issues/450）
- **体感规范：一次“爽”= 100ms 内 5–8 个微响应叠加，按事件分量级配置**：game-feel 规范：small = trauma 0.10–0.20、无顿帧、0–4 粒子、tick 音；medium = 0.30–0.50、40–60ms 顿帧、6–12 粒子、flash；large = 0.70–1.00、100–150ms 顿帧、20–40 粒子、flash+zoom+数字弹跳。震屏用 trauma²，默认 decay 1.2/s（约 0.83s 归零），最大偏移 12×8 像素、最大 roll 0.06rad、强度默认 0.7，用平滑正弦而非逐帧随机；弹跳补间 0.18s、TRANS_BACK + EASE_OUT，瞬时压扁 1.25/0.8。无障碍：大闪 ≤3 次/秒（WCAG）、顿帧 <0.15s 且缓冲输入，提供震屏 0–100%、减少闪光、减少镜头运动三开关；全关后结果仍可读。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md , https://www.hyperpad.com/blog/steal-this-game-mechanic）
- **连击音效：每步 +1 半音（×1.06），有序上行优于随机；链判定间隔示例 1000ms**：Game Developer《The Power of Pitch Shifting》：12 半音/八度，1 半音 = 2^(1/12) ≈ 1.06，N 半音倍率 1.06^N；连续动作每次升 1 个半音最自然，可强化连击长度感；另建议给重复音加小幅随机音高。CRI ADX 的 Combo Sequential Cue：以 Combo Interval（示例 1000ms）判断下一次播放是否进入下一轨，超时则不续；按音阶有序上行比随机选择更有“进阶”语义，可减少叠音浑浊，最后一轨可留持续尾音。启示：用 WebAudio 合成即可离线实现，不依赖音频资产。（来源：https://www.gamedeveloper.com/audio/the-power-of-pitch-shifting , https://game.criware.jp/manual/native/adx2_en/latest/craftv2_tips_performance_combohit.html）
- **Kahoot：按速度给 0–1000 分、答对保底 50%、0.5 秒内满分；连击不加分**：官方公式（经第三方转引核对）：得分 = (1 − (作答秒数 ÷ 题目时限) ÷ 2) × 满分，最高 1,000；30 秒题 2 秒答约 967、10 秒约 833、20 秒约 667、30 秒约 500，即答对最低仍得 50%；0.5 秒内直接满分；多选每个正确选项 500（双倍题 1,000），错选扣减；滑块题 20% 速度 + 80% 精度；Accuracy 模式/无计时作业取消速度分；streak 仅展示、官方明确不加分。启示：速度分适合现场抢答投影，不适合自主探索；若加入应做成“只加不扣、上限 20%”的可选项。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/）
- **Gimkit Tycoon：基础值×倍率 + 连击×N 双项相加，答错扣款并清连击**：社区逆向：答对 = 倍率 × 每题金额 + 连击数 × 连击奖励；答错 = −floor(倍率 × 每题金额 ÷ 保险)，连击清零。升级从 L1（$1 / 连击 $1 / 1×）到 L10（$1,000,000 / 连击 $1,000,000 / 100×）；“保险”决定答错时保留比例。道具定价 = 基础价 + 当前余额百分比（取整到 $5），如 Mega Bonus $50 + 6% 给单题 5×；Streak Saver $100 在 90 秒内阻止连击重置。启示：把“基础奖励”与“连击奖励”拆开相加比纯乘区更可控；课堂版的一次性“连击保护”正好对应 Streak Saver。（来源：https://gimkit.wiki/wiki/Tycoon）
- **Khan Academy：把“努力值”与“掌握度”分成两套分数**：Energy points 奖励过程、允许部分得分（首次练习答对约 +75、掌握挑战答对约 +50、已练技能约 +5、完成练习额外 +100；视频约 +750 再 +100）；Mastery points 按技能给 0 → Attempted(<50) → Familiar(50) → Proficient(80) → Mastered(100)，需达正确率并完成单元测验。数值多来自社区与 2017 College Board 指南，属旧版/近似值。徽章也分能量里程碑（10k → 10M）与技能掌握（3 → 4,950 个技能）两套。启示：帧演工坊可用“XP 管等级与努力、准确率/掌握度管评级”，防止高连击/高速度把评级冲高。（来源：https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf , https://support.khanacademy.org/hc/da/community/posts/50509199883277-Why-is-it-that-when-you-do-a-7-question-exercise-you-get-625-points-after-getting-everything-right-and-below-400-after-doing-a-test）
- **长期 streak 是另一套系统：7 天是拐点、官方实验数据齐全，但课堂应改造后再用**：Duolingo 官方博客：7 天 streak 用户完课概率 3.6 倍（当时 600 万人 7+ 天）；新增 streak 庆祝动画让新用户 7 日留存 +1.7%；可装备 2 个 Streak Freeze 使 DAU +0.38%；Streak Wager 使 D7 留存 +14%；Weekend Amulet 使一周后回访 +4%、断签 −5%（周末 DAU 本就低 5–10%）。机制上：2→3 天是相对 +50% 的增长感，200→201 天仅 +0.5%，转入损失厌恶（损失痛感约 2 倍）。风险：Yu-kai Chou 把 solo chain combo 归为 Black Hat 的 Core Drive 8，长期使用会导致倦怠与“沉没成本囚笼”。课堂低频、有周末假期与缺勤，不建议每日 streak；可做“每周 3 次课”+ 每周 1 次自动补签，且可关闭。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/ , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-retention/references/loss-aversion.md , https://yukaichou.com/entrepreneurship/solo-group-chain-combos-game-techniques/）
- **教育研究：游戏化效应中等（0.20–0.40），分数要绑质量与解释性反馈，避免速度/排行榜主导**：Zenodo 2023–2025 综述（已提取正文）：约 70% 的学校游戏化研究报道参与度提升；学业表现平均效应量 0.20–0.40，其中 2024 一项 98 研究元分析均值 0.32；“积分/徽章 + 解释性反馈”能提升纠错与概念理解，但奖励速度容易催生猜测与浅层学习，排行榜让后进生焦虑。Springer 2025 数学游戏化元分析（45 篇综述、11 篇元分析）动机效应 g = 0.383（95% CI 0.11–0.66），建议限制过度竞争、强调个人进步与合作；Sailer & Honner 2020 的 24 项研究为 g ≈ 0.36（检索摘要；Springer/Aquila 原页抓取 503/403）。Deci 等 1999 元分析（128 实验）显示预期性、与表现弱挂钩的外部奖励会削弱内在动机（d ≈ −0.28～−0.40，检索摘要）。启示：奖励绑“答对 + 看解析/订正”而非“手速”；默认个人最佳、不公开排名。（来源：https://zenodo.org/records/17883241/files/0643.pdf?download=1 , https://link.springer.com/article/10.1007/s10648-025-10108-1 , https://aquila.usm.edu/cgi/viewcontent.cgi?article=1530&context=jetde）
- **升级/解锁节奏基准：首次升级 60 秒内、前 30 分钟 5–8 次升级、每 3–5 分钟一个新机制**：移动游戏 NUX/留存资料（检索摘要）：首个升级或升级奖励最好在 60 秒内出现；前 30 分钟安排 5–8 次升级建立节奏；0–30 分钟每 3–5 分钟解锁一个核心功能（共 6–10 个），“看得见的未解锁图标 + 条件”能提升解锁到达率 35–50%；休闲/中核游戏 5–10 分钟内进入核心玩法（Clash Royale 教程约 4.5 分钟、Fire Emblem Heroes 约 7 分钟）。Google Gaming UX PDF 已抓取正文，强调“早期成就感”与登录日历，但未给出分钟数——分钟数来自检索摘要的 NUX 最佳实践与 Tenjin 留存文，并非该 PDF 原文。启示：40 分钟课件设 5 级，平均 6–8 分钟升一级；升级只解锁挑战关/徽章/道具等附加内容，绝不锁知识点。（来源：https://github.com/andyliner13/hw-docs/blob/a19fe226542afe6ea9a65027a2b6823a440efac4/Mobile%20and%20web/Growth%20Insights%20Series/Designing%20a%20mobile%20game%20-%20New%20user%20experience%20101%20ten%20best%20practices.md , https://gameindustrylibrary.com/documents/retention-for-mobile-games-101 , https://services.google.com/fh/files/blogs/gaming_ux_and_revenue_optimizations.pdf）

#### 代表案例

- **Duolingo（多邻国）：XP、等级、课内连击、每日 streak 四层叠加**（https://blog.duolingo.com/how-duolingo-streak-builds-habit/）：语言学习 App：每节课给基础 XP + 课内连击奖，累计 XP 升 25 级，再叠加每日 streak、连胜冻结、XP 加速器与联赛。
  - 机制：课内连击：bonus = ceil(5 × 全课最长连对 ÷ 题数)，最小 1、封顶 5 XP；20 题课 13 连以上拿满；复习/传奇课不给
  - 机制：等级：25 级累计阈值 60 → 30,000 XP；前 5 级 60/120/200/300/450，中期每级约 1,500 平段，L24→25 跨 4,000
  - 机制：XP 加速：2× 持续 15 分钟（Early Bird 06:00–12:00 领取、18:00–24:00 使用，Night Owl 相反）；1.5× 10 分钟（日常任务 1）、3× 10 分钟（日常任务 3，2024-12 起改为次日首课生效）
  - 机制：长期 streak：7 天 → 完课概率 3.6 倍；Streak Wager 使 D7 留存 +14%；可装备 2 个 Streak Freeze 使 DAU +0.38%；庆祝动画 D7 +1.7%；Weekend Amulet 回访 +4%、断签 −5%
  - 机制：新版趋势：部分版本把连击从 XP 倍率改为回填 Energy，答错消耗能量，避免同一错误双重惩罚
  - 备注：官方博客的 A/B 数字为一手来源；等级表来自 Qiita 抓取正文并与论坛/维基检索摘要一致（论坛页需 JS、Fandom 抓取 402）；连击公式属社区逆向且随版本改动。
- **Kahoot!：按速度计分的课堂抢答（0–1000 分，无连击加分）**（https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work）：课堂实时答题平台，每题按答对与否 + 作答速度计分，多选按选项计分；streak 只展示不加分。
  - 机制：得分 = (1 − (作答秒数 ÷ 题目时限) ÷ 2) × 满分；每题满分 1,000；答对最低仍得 50%
  - 机制：≤0.5 秒作答直接满分；30s 题 2s≈967、10s≈833、20s≈667、30s≈500
  - 机制：多选每正确选项 500（双倍题 1,000），错选扣减；滑块题 20% 速度 + 80% 精度
  - 机制：Accuracy 模式 / 无计时的课后作业取消速度分；streak 官方明确“不加分”
  - 备注：官方支持页抓取 403，公式与例子经 OnlineExamMaker 转引核对；滑块 20/80 比例来自检索摘要。
- **Guitar Hero：每 10 连升一档 ×1–×4，断连归零**（https://guitarhero.neoseeker.com/wiki/Game_Mechanics）：节奏音游，由音符命中分值、连击倍率、Star Power 与星级评价构成得分系统。
  - 机制：基础分：普通音符 50、2 键和弦 100、3 键 150、4 键 200；sustain 另有分
  - 机制：0–9 连 ×1、10–19 ×2、20–29 ×3、30+ ×4；和弦整体算 1 连；MISS 立刻回 ×1
  - 机制：Star Power 触发期间倍率 ×2（×4 变 ×8），持续时间按秒计而非按音符
  - 机制：星级仅由最终得分对基础分的倍数决定（GH1 4★=2×、5★=3×；GH2 4★=2×、5★=2.8×）
  - 备注：精确数值来自 Neoseeker/Fandom 检索摘要（Neoseeker 抓取 403）；Wikipedia 正文只确认机制、不含数字（已抓取）。
- **Gimkit（Tycoon 模式）：基础×倍率 + 连击×N，答错扣款清连击**（https://gimkit.wiki/wiki/Tycoon）：课堂答题竞技平台的经济模式：答对赚钱、答错罚款，可升级三件收入模块与保险，并购买限时道具。
  - 机制：答对 = 倍率 × MoneyPerQuestion + Streak × StreakBonus；答错 = −floor(倍率 × MoneyPerQuestion ÷ Insurance)，连击归 0
  - 机制：升级阶梯：L1 $1/$1/1× → L2 $5/$3/1.5× → L3 $50/$10/2× → L5 $500/$250/5× → L10 $1,000,000/$1,000,000/100×
  - 机制：道具动态定价 = 基础价 + 当前余额百分比（取整到 $5）：Mega Bonus $50+6% 给单题 5×；Streak Saver $100 在 90 秒内阻止断连；Minute to Win It $500 给 60 秒双倍
  - 机制：Insurance 决定答错时保留比例
  - 备注：官方未公开公式，数值来自 Gimkit Wiki 检索摘要（抓取 403），随版本变动；仅 Tycoon/Classic 类经济模式适用。
- **Devil May Cry Style Rank：D→SSS 倍率、受击掉两档与 5 秒宽限**（https://devilmaycry.fandom.com/wiki/Stylish_Rank）：动作游戏的风格评分条：用招式多样性与连续攻击维持等级，等级决定得分倍率。
  - 机制：等级 E/D/C/B/A/S/SS/SSS；DmC 每级 2×→8×；DMC5 常见 E=1×、S=4×、SS=6×、SSS=8×
  - 机制：受击掉 2 档（如 B→D、S→B）；DMC5 空槽 5 秒宽限后逐档衰减，等级越高衰减越快
  - 机制：同一招短时间重复使用收益急剧递减；远程武器低分但可维持槽；高等级击杀给更多红魂
  - 机制：DMC1 约 1.5 秒无动作即重置（系列最短）
  - 备注：来自 Fandom/中文攻略检索摘要（Fandom 抓取 402；个别中文攻略数字未获交叉印证，已弃用）。
- **Khan Academy：Energy Points（努力）与 Mastery（掌握）双轨积分**（https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf）：学习平台用 Energy points 记录活动量（允许部分得分），用 Mastery 等级记技能掌握，并配套徽章。
  - 机制：Mastery：0 Not Started / <50 Attempted / 50 Familiar / 80 Proficient / 100 Mastered；要达 Mastered 需通过单元挑战
  - 机制：Energy（旧版近似）：首次练习答对约 +75、掌握挑战答对约 +50、已练技能答对约 +5、完成练习 +100；视频首次约 +750、完成 +100
  - 机制：徽章：能量里程碑 10,000 → 10,000,000；技能掌握 3 / 7 / 15 / 25 / 50 / 100 / 200 / 300 / 350 / 400 / 4,950 个技能
  - 备注：官方未公开完整公式；数值来自社区帖子、2017 College Board 指南与论文检索摘要，多为旧版或近似值。
- **osu! ScoreV2 讨论：总分封顶 100 万、50% 准确率 + 50% 连击，用凹函数替代线性**（https://osu.ppy.sh/community/forums/topics/494470）：社区对 osu! 计分改版的长期讨论：从“连击指数放大”的 ScoreV1 改为封顶复合分。
  - 机制：ScoreV1：单次分 = HitValue + HitValue × (ComboMultiplier × DifficultyMultiplier × ModMultiplier ÷ 25)，ComboMultiplier = max(命中前连击数 − 1, 0)，连击呈指数放大
  - 机制：ScoreV2 提案：总分上限 1,000,000，约 50% 准确率分 + 50% 连击分；300=100%、100=1/3、50=1/6、Miss=0
  - 机制：连击分建议用 combo/(combo+a) 或 combo^a（0<a<1）等凹函数，避免“末尾一次失误损失远大于早期失误”
  - 机制：pp 计算里用 0.97^misses 与 (maxCombo/mapMaxCombo)^0.8 做连击修正
  - 备注：来自论坛讨论帖与 pp 计算源码的检索摘要，不是最终官方规范；用于说明连击无限线性/指数放大的公平性问题。
- **Neon Starfighter 独立开发日志：2 秒连击窗与波次收紧**（https://dev.to/tanishpaul1106/the-combo-system-that-makes-neon-starfighter-addictive-a-devlog-3pi）：街机射击游戏作者复盘连击系统：以时间窗维持连击、乘数线性上升，并列出未实现的反馈清单。
  - 机制：COMBO_WINDOW = 2,000ms；第 1 波 3s、第 5 波 2s、第 10 波起 1.5s，并提高敌人密度
  - 机制：每次击杀乘数 +1（1×→2×→…），单次得分 10 × 乘数；一次漏怪或超时立即重置为 1×，无宽限无衰减
  - 机制：作者称新玩家约能打出 5×，15× 以上接近完美；规划 10×/25×/50× 外观解锁
  - 机制：作者事后建议：按档位做独特音效、数字随倍率放大变花哨、每档给视觉反馈——当时均未实现
  - 备注：作者自述为早期版本，无音画反馈；对课堂的启示是时间窗要随难度调节，且教育默认应显著宽于动作游戏。

## 四、节奏与数值经验

### 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制）

- **答题正确率 → 教学动作阈值**：运行时统计小组级正确率并在教师控制条弹出建议：>80% 直接进入下一环节；40%–80% 启动 60 秒同伴讨论（课堂投票经验规则把 30%–70% 视为最适合讨论的区间）；<40% 教师换方式当场重讲；另以 <60% 作为「暂停约 2 分钟定位卡点/进入复盘页」的触发线，错误率 ≥30% 的题标记为重点。大屏只展示小组聚合正确率，不展示个人对错。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=577397 , http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=595763 , https://help.pearsoncmg.com/learning_catalytics/instructor/en/Content/Topics/module_delivery_in_session/lc_automatic_pacing.htm , https://core.ac.uk/download/301313314.pdf , http://mp.weixin.qq.com/s?__biz=MzUzNjk1NTgzMw==&mid=2247483833&idx=1&sn=a0c65a50f72e79df6abb0ed3d2bb9d37）
- **倒计时 / 限时模式默认值**：默认「不限时 + 可见正计时」；限时挑战只在热身/复习轮显式开启，默认 30 秒/题（多步题与讨论题 60–90 秒）。取消红黄绿变色与最后 5 秒闪红，提供「隐藏计时」「暂停」「延长 30 秒」。新增「自我挑战」模式（记录小组/个人最好用时，不设硬截止）。研究依据：硬限时提速但降准确率，自我挑战可两全；可视计时器降低预期焦虑与走神（25% 儿童 5 分钟查看 >7 次说明要允许隐藏）。（来源：https://pubmed.ncbi.nlm.nih.gov/41440149/ , https://www.aera.net/Publications/Online-Paper-Repository/AERA-Online-Paper-Repository-Viewer/ID/1431080 , https://dl.acm.org/doi/pdf/10.1145/3478432.3499121 , https://www.tandfonline.com/doi/epdf/10.1080/00220973.2024.2403558）
- **计分与扣分规则**：以小组为单位计分；答对 +10、答错 0（不扣个人分）；确需负分时只对小组、上限 −5，且不显示倒数/负分榜；纪律问题不扣分；前 1–2 题设「送分题」降低门槛；加分必须带理由标签；奖励保持低风险（徽章/称号），不与实物或高价值奖品绑定。（来源：http://mp.weixin.qq.com/s?__biz=MzYzOTg5NzM2NA==&mid=2247483708&idx=1&sn=88de155e7bdca3fda6d16938e3e68352 , https://forum.trae.cn/t/topic/180629 , https://forum.trae.cn/t/topic/180657 , https://europepmc.org/article/PMC/2742036 , https://www.sciencedirect.com/science/article/pii/S1747938X26000059）
- **排行榜 / 排名展示规则**：默认只显示小组榜；只显示前 3 名（皇冠/金银铜），不显示倒数、不显示个人负分；组间差距过大时改用梯队或不显示分差；提供「本轮/累计」双视图与「与自己上轮比」的相对进步视图；增加「隐藏榜」一键开关；课堂积分不得与成绩、评优、入队挂钩。（来源：https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html , https://forum.trae.cn/t/topic/180629 , https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002889489 , https://www.sciencedirect.com/science/article/abs/pii/S1041608024001651）
- **随机点名 / 抽选参数**：默认「抽小组不抽个人」；抽前给 30–60 秒同伴讨论；允许被抽到者「跳过」1 次（每人每节）；一轮无放回，避免同一人被连抽；每节 2–4 次，开场即说明规则并明示答错无惩罚；抽中后 1.2–2 秒大字动画显示组名/姓名；为大班准备「免抽名单」应对极端焦虑；以「你们组的结论是」而非「你来说」措辞。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://rd.springer.com/article/10.1186/s40594-018-0123-6 , https://par.nsf.gov/servlets/purl/10134685 , https://wz.dqdaily.com/wlwz/2026-08-25/299943.html）
- **40 分钟课堂的游戏化节奏**：默认骨架：0–3 分钟热身（2–3 道送分题/抢答）→ 3–30 分钟 3–5 个「讲 5–8 分钟 + 互动 2–3 分钟」回合 → 30–35 分钟错题复盘（错得多的题讲 5 分钟）→ 35–37 分钟收束/颁奖 → 余量留给提问。单次活动控制 5–8 题，活动后必做知识点总结；游戏化环节总时长约 8–12 分钟（约 1/4），避免全程高刺激。（来源：http://res.0913edu.cn/honeybee/content/query_content_detail.do?from_id=0&obj_type=3&obj_id=595763 , http://mp.weixin.qq.com/s?__biz=MzYzOTg5NzM2NA==&mid=2247483708&idx=1&sn=88de155e7bdca3fda6d16938e3e68352 , http://res.0913edu.cn/estarfe/js/lib/pdfjs/web/viewer.html?file=%2Fuploads%2F2025%2F06%2F03%2Fhoneybee%2Farticle%2F2dc8019735d21141251823da408abfc8.pdf&_x_output_type_b6db407c4_=embedded_pdf , http://res.0913edu.cn/uploads/2025/09/23/honeybee/articlefiles/ff9a0199766f1c9211f2e81d18a2b8de.pdf）
- **徽章 / 等级与个人进步**：采用 3 档进阶徽章（铜/银/金），依据个人最好成绩或参与回合数，不依据同班横向名次；每节最多 1–2 枚；文案写成信息性反馈（如「你能独立解释光合作用的两阶段」）而非控制性奖励；不绑定实物兑换，不把徽章照片发到公开渠道。（来源：https://sage.cnpereading.com/doi/10.1177/10468781241237389 , https://europepmc.org/article/PMC/2742036 , https://www.sciencedirect.com/science/article/pii/S1747938X26000059 , https://pubsonline.informs.org/doi/full/10.1287/isre.2022.1123）
- **大屏反馈时序、字号与音效**：提交后 200–400ms 内出现对错反馈；反馈态停留至少 1.5–2 秒或等教师点击再继续；一屏只保留一个主反馈。大屏（1920×1080）关键数字 ≥96–120px、正文 ≥28–32px、对比度 ≥4.5:1、触控按钮 ≥64px；整体缩放 50%–150% 并记忆倍率。音效默认 60–70% 音量、全局一键静音、同一音效 150ms 内去抖、导出声峰值 ≤−6 dBFS、不用惩罚性音效。（时效与无障碍数值为工程建议，来源提供大字号、可缩放、可静音等场景约束）（来源：https://forum.trae.cn/t/topic/180629 , https://forum.trae.cn/t/topic/180662 , https://progresslearning.com/news-blog/how-to-reduce-student-screen-time/）
- **小组数量与计分操作**：默认 4–6 组（来源工具支持 4–8 组或 2–10 队）；每组一键 +1/+2/+3 或 +10/−5；每次加分附理由标签并留痕；一键撤销上一步、切题前快照（上限 30 条、含「已判分」状态）；本轮/累计切换；刷新或换页不丢分（localStorage / 本地文件）；「结束颁奖」一键生成领奖台并可重置本轮。（来源：https://forum.trae.cn/t/topic/180629 , https://forum.trae.cn/t/topic/180657 , https://forum.trae.cn/t/topic/180662）
- **数据与隐私合规默认值**：全部课堂机制可在不采集真实姓名下运行（座号/小组名/化名）；大屏只显示小组聚合，个人数据不投屏；未成年人信息处理需监护人同意，不默认采集；不向学生家长收费、不与评优挂钩；导出报告默认脱敏，不生成个人排名；首次使用提示政策依据。（来源：https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html , http://www.moe.gov.cn/srcsite/A16/s3342/202507/W020250902563098499971.pdf , https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://guancha.gmw.cn/zhuanlan/2023-06/01/content_36603644.htm）

### 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化

- **首反馈时延与动效时长预算**：答对/答错判定 ≤100ms 内必须有可见变化（Nielsen 0.1s 即时阈值，也是 game-feel 的设计目标）；输入响应 80–150ms；元素入场 150–250ms（overshoot 5–10%）；冲击 1–3 帧到峰、settle 150–400ms；计数滚动 300–600ms；场景转场 300–500ms；任何 >1s 的等待都必须有进度提示（1s 思路阈值）。（来源：https://www.nngroup.com/articles/response-times-3-important-limits/ , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **练习/测查/高潮三档成功率与调档阈值**：练习层目标正确率 80–85%（错误率约 15%）；测查 65–85%；展示/Boss 关 50–75%。自适应建议：最近 8–10 题滑动窗口正确率 >90% 升档，<60% 降档或加提示；关卡入口默认提供「轻松/标准/挑战」三档自选（自选中档动机最高），不要默认把难度藏起来。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579/ , https://dl.acm.org/doi/10.1145/3025453.3025638 , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-level-design/references/difficulty.md , https://eprints.whiterose.ac.uk/id/eprint/217887/1/cutting-et-al-2023-difficulty-skill-balance-does-not-affect-engagement-and-enjoyment-a-pre-registered-study-using.pdf）
- **失败成本（重试）预算**：判错→可再次作答 ≤1s（紧凑节奏目标 350–550ms；需要阅读解析时可到约 900ms）；单题失败不扣分、不重置整页；只重置当前题变量（可复用现有 resetVariable）；关卡级失败回退到本关开头，且回退后保留已出现的提示；重试时打乱选项顺序以防背答案。（来源：https://phaser.io/tutorials/game-mechanics/one-hit-death , https://jesperjuul.net/text/losttime/）
- **奖励结构：信息性反馈 vs 控制性奖励**：默认不发积分；若需奖励，用偶发、非预期、信息性的反馈（言语反馈 d=+0.33）；避免「参与即得/完成即得/表现排名」的可预期有形奖励（d=-0.40 / -0.36 / -0.28）；每 5–10 次小成功给一次里程碑而非每次都爆特效；不设公开排行榜，用个人最佳与匿名班级分布。（来源：https://pubmed.ncbi.nlm.nih.gov/10589297/ , https://dl.acm.org/doi/abs/10.1016/j.compedu.2014.08.019 , https://www.sciencedirect.com/science/article/abs/pii/S0950584922002518）
- **Juice 三档强度参数**：小事件（单题答对、节点选中）：80–150ms、0px 震屏、0–4 粒子、1 个轻音；中事件（连击达成、节点完成）：150–300ms、0–4px 震屏 100–180ms、6–12 粒子、计数 300–600ms、可选 50–60ms hit-stop；大事件（过关、Boss 击败）：250–600ms、6–12px 震屏 150–300ms、20–40 粒子、100–120ms hit-stop、专属音效。上限：震屏 ≤12px、旋转 ≤1°、闪光 ≤3 次/秒。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **生命/能量条规则**：挑战关 3–5 颗心；答错扣 1；连对 3 题回 1；心用尽自动切换到「练习模式」（不限次、不扣分、即时补满），主线不锁；错题复习免费；结算显示「用了几颗心/重试几次」而不是扣总分。（来源：https://blog.duolingo.com/duolingo-energy/）
- **动画节拍与新奇度频率**：同屏元素错峰入场 0/150/300ms 级联；每 6–15s 安排一次微交互或微动效节拍；题型/互动方式的新奇度取中等——约每 3–5 题换一种互动节点（对应 Lomas 实验 2 的中间频率最优）；关卡结尾加「差一点赢 / 差 X 题通关」的悬念结算。（来源：https://dl.acm.org/doi/10.1145/3025453.3025638 , https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md）
- **音效参数与可访问性**：音效延迟目标 20–70ms（WebAudio 合成、首次手势后解锁）；重复音效做 ±5–10% 音高/样本变化防习惯化；并发发声 ≤4–6 路，关键提示时压低背景音；一键静音 + 音量记忆；prefers-reduced-motion 时关闭震屏/粒子/大缩放，只保留色闪与文字；音效必须有视觉等价物；闪光 ≤3 次/秒。（来源：https://github.com/HKUDS/Game-Anything/blob/9f2d2a162c83790c6dd392ee0f4a627d0344ee91/integrations/skills/ga-interactions/references/game-feel.md , https://www.nngroup.com/articles/response-times-3-important-limits/）
- **提示阶梯与反馈文案**：第 1 次错：标出「哪一步不对」（不公布答案）；第 2 次错：给 1 句策略提示（≤40 字）；第 3 次错：展开分步解析并允许重做。文案模板「这一步因为…，下一步试试…」；禁用能力归因词（聪明/笨/又错了/基础差）；不用「你失败了」作主标题，改用「还差 2 题通关」。（来源：https://jesperjuul.net/text/losttime/ , https://psycnet.apa.org/doiLanding?doi=10.1037%2F0022-3514.75.1.33）

### 进度条 / 里程碑 / 解锁与关卡节奏

- **预填起步进度（Endowed Progress）**：课程进度条首屏预填 15–20%：把封面、学习目标（或 1 题热身）计为已完成节点；11 页模板对应 2 页 ≈ 18%。预填必须对应真实已经历过的步骤，不做假进度。依据：Kivetz 实验中 16.7% 预填（d_t=0.83 vs 1.0）使 10 次购买中位完成时间从 15 天降到 10 天、均值 15.6→12.7 天；建议文档给出 15–20% 的通用起步值。（来源：http://www.columbia.edu/~rk566/Session4/Goal-Gradient_Illusionary_Goal_Progress.pdf , https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md , https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration）
- **分段与里程碑刻度**：把课程拆成 5 段（导入 15% / 探究 35% / 练习 60% / 挑战 85% / 总结 100%），最多 5–7 个里程碑点；每个点有名字与图标，显示「第 X 步 / 共 5 步」；里程碑 tick 动画 180–300ms（scale 1→1.25→1）；50%/75%/100% 给 tick，但只有该步含真实操作（≥1 道题/互动）时才庆祝。（来源：https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md , https://www.uxpin.com/studio/blog/design-progress-trackers/ , https://github.com/thedaviddias/ux-patterns-for-developers/blob/a15991d6061c08f67ad2d4e6302e8e4ceaa3036f/skills/progress-indicator/references/pattern.md , https://dev-design.va.gov/4497/components/progress-bar/）
- **永不倒退（单调不减）**：进度值单调不减：答错、重做、回看都不减进度；需要表达不熟练时用独立的「掌握度」维度，并写「需巩固/建议复习」，不写「-5 分」「降级」。刷新或重开必须从 localStorage 恢复，不能归零。（来源：https://dev-design.va.gov/4497/components/progress-bar/ , https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md）
- **进度感知配速（过场与等待）**：章节过场/结算加载 0.8–1.5s 用前慢后快曲线：前 30% 时间只走 15–20% 进度、最后 30% 时间走 50% 以上，不要在 80% 后停顿；≤1s 不显示进度条；1–10s 用循环动画或 skeleton；≥10s 才显示百分比 + 估算 + 可取消。任务内每题推进用 250–350ms 填充过渡，禁止回跳。（来源：https://chrisharrison.net/projects/progressbars/ProgBarHarrison.pdf , https://www.nngroup.com/articles/progress-indicators/ , https://www.nngroup.com/articles/response-times-3-important-limits/）
- **庆祝分级与时长**：三档：单题 0.6–1.2s（飘字+短音，≤100ms 起效）；章节 2–3s（过场/checkmark 弹跳 + 1 个短音）；整课结算 4–8s 且一节课只 1 次（星级逐个弹出间隔 100–150ms，分数滚动 300–600ms）。任何庆祝输入阻塞 ≤1s 且可点击/空格跳过；可选用 30–80ms hit-stop 作庆祝前停顿（非游戏场景不做屏震）。（来源：https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/games-reward.md , https://blog.duolingo.com/streak-milestone-design-animation/）
- **反馈/奖励频次（35 分钟一节课）**：每 30–60 秒至少 1 次小反馈（答对飘字、进度 tick、音效）；每 5–8 分钟 1 个里程碑或小结算；整课 4–6 个里程碑、1 次大结算；首次可交互/首次成功在开场 60 秒内，首次里程碑 ≤5 分钟；前 30 分钟对应 5–8 次「升级/解锁」体验（可映射为 3–5 个 XP 等级）。（来源：https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/10%20Game%20Design%20and%20Genres/Core%20Loops%20and%20Session%20Design.md , https://github.com/xxMARU/game-design-research/blob/main/docs/02_%E6%A0%B8%E5%BF%83%E6%88%90%E7%98%BE%E6%9C%BA%E5%88%B6%E5%88%86%E7%B1%BB%E4%BD%93%E7%B3%BB%E4%B8%8E%E6%95%B0%E5%80%BC%E9%98%88%E5%80%BC.md , https://www.thinkingai.cn/blog/bc790c9936/ , https://github.com/ioannis100/ux-audit/blob/ba150dbff1f3da75632e41b8ef768d40a2a0debb/research/teardowns/games-reward.md）
- **关卡/章节粒度**：35–45 分钟课件：5 章 × 5–8 分钟，每章 2–3 页，每章 1 个玩法高潮 + 1 次小结算；单页停留 1.5–3 分钟；每关 3–6 个互动。10–15 分钟微课：4–5 关 × 2–3 分钟。对标 Duolingo：单课约 5 分钟、最多约 17 题；每单元约 8–10 关、每关 2–6 课。（来源：https://duoplanet.com/duolingo-learning-path/ , https://blog.duolingo.com/new-duolingo-home-screen-design/ , https://duolingoguides.us/what-are-the-levels-in-duolingo-sections-units/）
- **难度节奏（波浪/锯齿）**：每章开头 1–2 题给「示范或半完成」，目标通过率 70–80%；章末挑战目标通过率约 50%（流道操作化近似 50/50）；引入新交互的当页主动降难度，下一章开头先回落再升；避免整节课单调线性变难（检索摘要：66 人 FPS 实验中波浪曲线心流评分高于平缓线性）。（来源：https://www.jstage.jst.go.jp/article/fss/27/0/27_0_127/_pdf/-char/en , https://gameindustrylibrary.com/documents/how-to-make-anything-fun）
- **掌握度阈值（简化 Khan）**：简化三档：正确率 ≥85% 已掌握（3 星）、60–84% 熟练（2 星）、<60% 需巩固（1 星）；显示「5 题对 4 题 = 80%」；掌握度可随复习题升降，但不带负分音效。参考 Khan：Familiar 70–85% / 50 分、Proficient 100% / 80 分、Mastered 100% 单元测 / 100 分、<70% 回落两档。（来源：https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery , https://support.khanacademy.org/hc/hu/articles/115002552631-What-are-Course-and-Unit-Mastery , https://github.com/theneoai/awesome-skills/blob/61fe4f2bb47d6b61505b1b78c2b8ae5fd1ca38dd/skills/persona/enterprise/khan-academy/references/mastery-learning-framework.md）
- **复测 / 挑战关**：每课末尾解锁 1 个挑战关：5–6 题、覆盖 3 个知识点（每个 2 题）、可无限重试、通过后标记「已掌握」并给星徽；在学完后约 10–16 分钟或下次打开时出现（对标 Khan Mastery Challenge 6 题/3 技能/延迟 12–16h）；答错只提示回看页码，不扣进度。（来源：https://support.khanacademy.org/hc/en-us/articles/360007253831-What-is-self-paced-Mastery , https://github.com/theneoai/awesome-skills/blob/61fe4f2bb47d6b61505b1b78c2b8ae5fd1ca38dd/skills/persona/enterprise/khan-academy/references/mastery-learning-framework.md , https://duoplanet.com/duolingo-learning-path/）
- **XP 与等级刻度**：每课 5 级、等级表 [0, 40, 100, 180, 280]（或用二次函数 5·L²+50·L+100 缩放）；溢出结转、满级封顶；基础 10 XP/题，连对 2 题起每题 +2，最高 +10（×2 上限）；一节课升级 2–3 次。以「100 XP/分钟」先定总预算，再定等级曲线，不要照搬长线 RPG 的指数曲线。（来源：https://www.npmjs.com/package/@robojs/xp , https://www.strayspark.studio/blog/rpg-stat-systems-character-progression-design）
- **解锁与预览提示**：解锁条件写在节点上（变量+操作符+值，复用 Condition）：例如「随堂测验答对 ≥3 题解锁挑战关」；未解锁显示锁图标+条件；只在距离 ≤2 步时显示「还差 1 步解锁」；预览锁定内容（检索摘要称达成率 +35–50%）；教师一键全解锁（快捷键或设置）。（来源：https://github.com/aiocean/claude-plugins/blob/main/plugins/aio-design-system/skills/aio-uiux/references/07-ux-laws/11-goal-gradient-effect.md , https://github.com/HKTITAN/duolingo/blob/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-gamification/references/required-path-not-optional-branch.md , https://github.com/xxMARU/game-design-research/blob/main/docs/02_%E6%A0%B8%E5%BF%83%E6%88%90%E7%98%BE%E6%9C%BA%E5%88%B6%E5%88%86%E7%B1%BB%E4%BD%93%E7%B3%BB%E4%B8%8E%E6%95%B0%E5%80%BC%E9%98%88%E5%80%BC.md , https://www.thinkingai.cn/blog/bc790c9936/）
- **学习地图节点状态**：地图节点 4 态：已完成（✓）、当前（高亮脉冲，200–300ms 呼吸 1.0→1.06）、未解锁（锁）、需巩固（!）；状态用图标+文字+颜色三重编码；点击已解锁节点 gotoPage。参考：节点颜色=掌握度、边框=进度、可选先修锁定；知识图谱地图 82 个知识点做到 93.6% 完成率（vs 85.1%）与 2.3% 先修违规（vs 8.4%）（检索摘要）。（来源：https://browse-export.arxiv.org/abs/2507.18393 , https://dlnext.acm.org/doi/pdf/10.1145/3626253.3635621 , https://dl.acm.org/doi/pdf/10.1145/3802133.3802195）
- **可访问性**：进度 HUD/节点：role=progressbar + aria-valuemin=0 / aria-valuemax=100 / aria-valuenow + 可见「第 2 步 / 共 5 步」；步骤切换用 aria-live=polite 播报一次，不要逐帧；reduced-motion 下保留颜色/文字变化，把弹跳缩到 ≤1.05 或改淡入；200% 缩放不破版；对比度 ≥4.5:1。（来源：https://github.com/thedaviddias/ux-patterns-for-developers/blob/a15991d6061c08f67ad2d4e6302e8e4ceaa3036f/skills/progress-indicator/references/pattern.md , https://dev-design.va.gov/4497/components/progress-bar/ , https://www.uxpin.com/studio/blog/design-progress-trackers/）
- **离线持久化（帧演工坊专用）**：localStorage key：pixi-lowcode:progress:<projectId>:v1；写入 {pageIndex, visitedPages[], sectionIndex, results{}, bestScore, badges[], updatedAt}；写入节流 400ms；打开时恢复；提供「清除学习记录」；只存本机、不上传。当前运行时变量仅存内存（player.ts:143，resetVariables 约 1219 行），需先补持久化。
- **连胜的课程替代方案**：不引入每日打卡；用「连对 combo」与「本课里程碑」：连对 2/3/5 题给 ×2/×3/×5 飘字，断连只重置连击不清进度；若做跨日学习日历，给 1–2 次「补签/冻结」容错（Duolingo 两个 Freeze 时 DAU +0.38%），不写惩罚文案。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/streak-milestone-design-animation/）

### 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应）

- **任务板：数量、槽位与刷新**：每个 35–40 分钟课件放 6–9 个『挑战』（每 4–6 分钟一个），按 3 章 × 2–3 挑战组织；若开启学生自探/预习的『每日任务』，每天 3 个（1 易 1 中 1 难），第一项必须在打开后 60–90 秒内可完成，末项指向内容推进（完成某节、某道综合题）；任务池起步 24–30 个定义（约 8 类题材：观察/配对/排序/计算/推理/应用/纠错/综合），同一轮不重复题材；淘汰『完成 20 次互动』这类纯计数；离线导出的刷新用本机『学习日』键（本地 00:00 或首次打开 + 24h），不依赖服务器时间。（来源：https://blog.duolingo.com/time-spent-learning-well/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md , https://d3go.helpshift.com/hc/en/4-magic-puzzle-quest/faq/912-quest-system-daily-quests/?l=en&s=new-player-guide&f=what-is-the-activity-hub , https://taming.io/articles/478-challenges-reworked-daily-and-weekly-quests/）
- **周目标与积分权重**：周目标用『任务点』不用 XP 或次数：easy 1、medium 1.5–2、hard 2、周任务 4；周宝箱 4–5 档，参考 4 / 10 / 18 / 28 / 38（小体量课件可压缩为 3 / 6 / 10 / 15）；章节目标 20–30 点；允许补做最近 3 天的任务（积压上限 3 天），不做缺勤惩罚；单任务完成时间设 60–180 秒上限；不要让月度/周目标按累计 XP 计（可被集中刷分）。（来源：https://blog.duolingo.com/time-spent-learning-well/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/38%20Live%20Ops%20Deep%20Dive/Battle%20Pass%20and%20Season%20Design.md）
- **徽章数量、稀有度与验收**：每个课件 6–10 枚（硬上限 12 枚），分 3 档：铜 20–30% 学习者可得、银 5–15%、金 <5% 但必须给出可见路径；任何获得率 >30% 的成就改成星级/进度条；每枚徽章写一句『故事句』（如『你独立完成了光反应—暗反应的配对』），发布前 5 人复述；总成就按 3–5 个子集组织、每子集 ≤15 枚；新增前先问『它会稀释哪一枚』；不要把点开页面/购买/耗时做成成就。（来源：https://yukaichou.com/gamification-study/badge-gamification-guide/ , https://pure.uvt.nl/ws/files/11427196/Evers_Sets_13_02_2015.pdf , https://github.com/raduacg/game-mechanics-optimizations/blob/main/G_03_achievement_pop_ups.md）
- **成就解锁动效与音效时序**：入场 300ms（easeOutBack 轻微 overshoot）、停留 1800ms（铜）/ 2200ms（银）/ 2600ms（金）、退场 280ms（快于入场），总时长 2.4–3.4s；图标 64–128px；粒子 30–50 个、1s；音效 0.5–2s，三档各一（约 0.8s / 1.2s / 2.0s），在 toast 停稳那一帧触发；同屏 1 条、FIFO 队列、两条间隔 ≥8s；ESC/点击可关；课堂投影默认仅金档出声；reduce-motion 时去掉位移和粒子只留静态卡片；不盖住测验解析或正在播放的动画。（来源：https://github.com/raduacg/game-mechanics-optimizations/blob/main/G_03_achievement_pop_ups.md , https://phaser.io/tutorials/game-mechanics/achievements , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md）
- **起步进度与目标容量（endowed progress）**：进度条初始 10–20%（真实预填：开局先解锁 1–2 个图鉴或先完成 1 个引导挑战）；同时显示『分数 + 进度条』（如 3/10 + 条形）；总挑战量按目标学生预计能力的 80–85% 设定、留 15–20% 余量；首个奖励在 60–90 秒内发放；进度达 70–80% 时自动给辅助（提示卡、减少选项）；最后 20% 设追赶（可补做、限 3 天）；不要虚报进度或伪造进度条。（来源：https://www.psychologyofgames.com/2010/11/endowed-progress-effect-and-game-quests/ , https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/38%20Live%20Ops%20Deep%20Dive/Battle%20Pass%20and%20Season%20Design.md , https://github.com/xxMARU/game-design-research/blob/main/docs/%E6%94%B6%E9%9B%86%E7%B3%BB%E7%BB%9F%E8%AE%BE%E8%AE%A1%E6%96%B9%E6%B3%95%E8%AE%BA/02_%E6%94%B6%E9%9B%86%E8%BF%9B%E5%BA%A6%E4%B8%8E%E5%AE%8C%E6%88%90%E9%A9%B1%E5%8A%A8%E8%AE%BE%E8%AE%A1.md）
- **收集图鉴的结构与里程碑**：单课件图鉴 8–12 格（章节小收集 3–5 格；超过 15 格必须拆子组）；未获得显示剪影 + 一句获取提示（不隐藏）；里程碑放在 25/50/75/100%，或按『前 30% 进度放 50% 里程碑、30–80% 放 30%、80–100% 放 20%』；100% 奖励只做荣誉性（称号/封面/徽章边框），不给分数或能力加成；永不把 100% 收集绑定不可控随机；每件收集品至少 2 种获取方式（完成挑战 / 探索页面 / 答对综合题）。（来源：https://github.com/xxMARU/game-design-research/blob/main/docs/%E6%94%B6%E9%9B%86%E7%B3%BB%E7%BB%9F%E8%AE%BE%E8%AE%A1%E6%96%B9%E6%B3%95%E8%AE%BA/02_%E6%94%B6%E9%9B%86%E8%BF%9B%E5%BA%A6%E4%B8%8E%E5%AE%8C%E6%88%90%E9%A9%B1%E5%8A%A8%E8%AE%BE%E8%AE%A1.md , https://pure.uvt.nl/ws/files/11427196/Evers_Sets_13_02_2015.pdf , https://asset.library.wisc.edu/1711.dl/7UQ6NVGRE7UAU84/R/file-0b0a4.pdf）
- **宝箱与随机奖励的概率、保底与边界**：教育课件默认不用随机；如保留『知识宝箱』：每次学习最多 1 次、只产出外观/称号/表情等非学习性奖励、明示概率或直接固定内容、连续 5 次必出 1 个高级内容（保底）、无倒计时、无付费、无 near-miss 音效、不设『再开一次』；随机只决定『何时获得』不决定『能否学会』；教师可一键关闭，开启时看到一行伦理提示。（来源：https://www.cambridge.org/core/journals/irish-journal-of-psychological-medicine/article/gamings-hidden-gamble-are-we-betting-more-than-we-realise/50BF93F6CDB8DA64128A31A6C1AE24DA , https://link.springer.com/article/10.1007/s40429-026-00768-6 , https://www.tandfonline.com/doi/full/10.1080/13600834.2022.2088062 , https://shinkim.com/eng/media/newsletter/pdf/3206）
- **完成主义的出口与隐藏项计数**：每个课件给一张可核对的总清单（如 8 徽章 + 12 图鉴 + 6 挑战），提供『补全/自由探索』入口，所有遗漏项可回看；隐藏成就最多 1 个且单独计数（『隐藏 0/1』），不混入主完成百分比；达到 100% 后把剩余精力导向『精通挑战』（再连续答对 10 题、限时挑战），通过后给非功能性称号；不无限追加收集品。（来源：https://pure.uvt.nl/ws/files/11427196/Evers_Sets_13_02_2015.pdf , https://dl.acm.org/doi/fullHtml/10.1145/3501247.3531582 , https://yukaichou.com/gamification-study/badge-gamification-guide/）
- **奖励规则与过度理由防护（参数化）**：奖励条件只绑定『表现质量』：首次尝试正确率 ≥80%、无提示完成、限时内完成、完成综合应用题；不按停留时长/点击次数发奖；对高兴趣内容（古诗、生物探究）默认不发实物奖励，只给信息性反馈；奖励尽量『完成后揭示』而非事先承诺；课堂不公开排名，最多显示个人最佳；需要外部奖励带入时集中在前 1/3 环节，之后逐步撤回。（来源：https://cthreview.com/index.php/home/article/download/20/33 , https://jlupub.ub.uni-giessen.de/bitstreams/d6203330-54b2-417d-8030-a12e76b5f5d4/download , https://dl.acm.org/doi/abs/10.1016/j.compedu.2014.08.019 , https://yukaichou.com/gamification-study/badge-gamification-guide/）
- **挑战的难度分档与 Boss 题**：每个挑战 3–5 分钟，难度 3 档（基础 / 进阶 / 纠错或推理）；每章末尾 1 道『Boss 题』（综合应用：光合作用综合题、勾股定理应用题）作为阶段复习与形成性评价；全课件 6–9 个挑战 + 2–3 道 Boss 题对应 35–40 分钟；『全部挑战完成且首次尝试正确率 ≥80%』才发金徽章（目标 <15%）；错题只扣星不扣进度，允许重试 2 次后给解析。（来源：https://github.com/lihfolk-cy/v2-vault/blob/43ba05dbad93e9ff4e4b06633d10260ca59f0602/LihFolk%20Vault%20V2/09%20Gameplay%20Systems/Quests%20and%20Objectives.md , https://blog.duolingo.com/time-spent-learning-well/ , https://digitalcommons.pepperdine.edu/cgi/viewcontent.cgi?article=2658&context=etd）

### 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮）

- **连胜的“最小动作”门槛（续签条件）**：续签只要求完成 1 个“有效节点”：1 道测验答对、1 次连线/排序完成、1 个填空正确或 1 段步骤条走完（约 10–30 秒）。不要把“整页/整课完成”“达到每日目标”“满分”作为续签条件（Duolingo 改版前近 40% 连续两天活跃却无连胜的用户选了最高 intense 目标）。续签与每日目标分别展示、分别计进度。（来源：https://blog.duolingo.com/improving-the-streak/ , https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md , https://blog.khanacademy.org/keeping-your-streak-alive-insights-tips-from-the-last-6-months/）
- **每日目标档位与计分权重**：提供 3 档自选目标：轻（3 个有效节点或 5 分钟）、标准（5 个节点或 10 分钟）、挑战（8 个节点或 15 分钟）。目标=独立进度环，连胜只看最小动作是否达成。计分权重：新内容/主线节点 1.0，复习或重复节点 0.5，纯浏览或已答对节点重做 = 0（仿 Duolingo TSLW 公式“路径分钟 + 0.5×其他分钟”，目标人群 ≥15 分钟/天）。（来源：https://blog.duolingo.com/time-spent-learning-well/ , https://blog.duolingo.com/improving-the-streak/）
- **里程碑节点与奖励阶梯**：里程碑取 3 / 7 / 14 / 30 / 50 / 100 / 200 / 365 天。奖励前 5 档递增、之后封顶（例：第 1–5 天分别 1/2/3/4/5 枚“能量贴”，第 6 天起维持 5 枚），避免无限通胀；第 7 天一次性赠 2 张冻结卡（后续每 7 天 +1、上限 2）；第 30 天解锁“完美连胜”金色外框；第 100/365 天发“历史最长”纪念章。因 2→3 天为 +50%、200→201 天仅 +0.5%，庆祝强度应随段位重新设计而不是线性放大。（来源：https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/ , https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/duolingo-streak-research/）
- **冻结、补签与断签处理（容错参数）**：冻结上限 2 张（3 张不优于 2 张，且会“训练用户休更久”）；每 7 天连胜发 1 张或每周一补满 1 张；断签后 48 小时内完成 2 个复习节点即“补签”（Earn Back），不要付费购买；断签只清零 currentStreak，longestStreak 永久保留并展示；每学期 1 张“复活券”：完成 3 个节点恢复历史最长（对应 Streak Revival 的 15.4M 人次）。补签界面文案外部归因、突出可修复（可修复 85.20% vs 不可修复 68.66%；自责断裂 28.87%）。（来源：https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md , https://www.sec.gov/Archives/edgar/data/1562088/000162828026053299/q2fy26duolingo6-30x26share.htm , https://academic.oup.com/jcr/article/49/6/1095/6623414 , https://blog.duolingo.com/how-duolingo-streak-builds-habit/）
- **周目标与课堂/投影模式**：课堂投影默认“周目标 + 班级共同进度”：每周 3 次弹性窗口（如周二、周四 + 周末任选 1 次），大屏只显示班级合计（“本周全班 48/90 次”“今日完成 12/30 人”）与班级连胜，不显示个人排名/个人连胜；提供老师一键“暂停连胜/关闭游戏化”。个人日连胜只在学生自学模式启用。依据：IDC 2026 建议“本周 3 次”弹性窗口与 Pause Mode；Khan 建议固定日与课程级目标；旧版日连胜因 99%+ 低使用率与断签打击被下线。（来源：https://csl.uwaterloo.ca/download/documents/reportsarticles/idc26a_sub2151_i6pdf;v1?attachment=1 , https://blog.khanacademy.org/keeping-your-streak-alive-insights-tips-from-the-last-6-months/ , https://support.khanacademy.org/hc/nl/community/posts/48957478300301-The-History-of-STREAKS-in-Khan-Academy）
- **每日/每周/月度任务结构与数量**：每日 3 个任务：第 1 个 15 秒内可完成（如“打开今天这页”）、第 2 个 2–3 分钟（如“完成 1 个连线/排序”）、第 3 个 5 分钟内且推进主线（如“答对 2 题”“完成 1 个实验”）；第 1 个永远最简单。每周 1 个周挑战按“次数”计（本周 3 次或完成 2 个实验），不按 XP/分数计（Duolingo 月度挑战从 XP 制改为 quest 制以防月末囤分）；每月 1 个主题挑战用 quest 数量（官方截图示例为 50 个 quest）。同一节点每天最多计 1 次，每天计入上限 3 个节点。（来源：https://blog.duolingo.com/time-spent-learning-well/）
- **反馈时长、动效与节奏**：续签确认 300–600ms（缩放 1.0→1.08→1.0 + 数字滚动）；里程碑庆祝 1.2–2.0s 且可点击跳过；一次反馈总时长 ≤2.5s，避免打断课堂节奏；先亮数字再亮火焰/图标（访谈原话：刻意让用户“停一下落在屏幕上”、先数字后火焰）；提供 prefers-reduced-motion 模式：只做 150–250ms 淡入与文本更新。连胜动画对应 D7 +1.7%，值得做但不要每次全屏。（来源：https://raw.githubusercontent.com/ChatPRD/lennys-podcast-transcripts/be8ab89a890a833cbba2c892178f823fff178c65/episodes/jackson-shuttleworth/transcript.md , https://blog.duolingo.com/how-duolingo-streak-builds-habit/）
- **提醒时机与离线替代方案**：课堂模式不发提醒。自学模式：提醒时间取“前一天首次打开时间 − 15 分钟”（例：昨天 20:00 打开 → 今天 19:45），周目标未完成时只在周日晚提醒 1 次；检索摘要显示延迟 15–30 分钟的提醒响应率与学习时长高于即时提醒（IEEE Access 2025，未核实原文）。离线导出 HTML 无推送：改为打开页面即显示“距断签还剩 X 小时”“上次学于昨天 20:10，今天还差 1 个任务”；结课时用结束页提示下一任务。（来源：https://dl.acm.org/doi/10.1145/3772063.3841650）
- **本地进度存储与时间边界（工程参数）**：导出 HTML 的进度存 localStorage，key 为 plc:progress:<projectId>:<schemaVersion>，值约 120 字节 JSON：{current, longest, lastActiveDay, freezes, repairUntil, weekCount, history7, revivalsUsed}。日界默认本地 00:00，可配 04:00 偏移（避免熬夜打卡跨天）；写入前校验 now ≥ lastActiveAt，系统时钟回拨时本次只展示不计数；所有读写 try/catch，file:// 写入失败退化为内存态并提示“本次进度不保留”；提供“重置进度”。多学生共用一台教室电脑时必须用课堂模式（不记个人进度）。
- **指标与评估阈值**：上线后按周看 6 个指标：D1/D7/D14 回访（对照 Duolingo D14 +3.3% 的相对幅度）、7+ 天连胜占比（对标从约 1/3 到过半）、断签后 7 天回流率（wireletter 建议单独追踪）、有效完成率（答对/完成节点 ≥ 基线）、“只续签未学习”比例（目标 <10%：每日只做 1 个最小动作且无新内容完成）、周活跃（≥3 次/周）。若断签后 7 天回流率 <20% 或“只续签” >20%，先改容错与有效动作判定，不要加奖励。（来源：https://www.wireletter.com/growth-playbook/duolingo-made-one-lesson-enough-and-7-day-streaks-rose-over- , https://blog.duolingo.com/time-spent-learning-well/）
- **开课计划提示（if-then / MCII）**：开课前 30–60 秒让学生填一张计划卡：“如果（具体时间+地点+触发），我就（打开这本课件的第 X 页做 1 个任务）”，下一页显示；课堂版本由老师统一填（如“如果下课铃响，我就打开第 3 页做 1 题”）。证据：实施意图元分析 d=0.65（94 项研究）、经典写作实验 71% vs 32%；MCII 使练习量 140 vs 84；42 天微随机（N=357，5–6 年级）显示计划质量（线索具体/显眼/场景合适）决定次日学习。避免只给空泛目标。（来源：https://www.bps.org.uk/research-digest/good-news-and-bad-popular-willpower-enhancing-strategy , https://yukaichou.com/gamification-study/master-the-art-of-streak-design-for-short-term-engagement-and-long-term-success/）

### 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制

- **货币分层：XP / Score / Mastery 各司其职**：XP 只驱动等级与成长：单次答对基础 XP（10–20）+ 小额连击奖（封顶 10、合计 ≤ 总 XP 20%），让升级节奏可预测；Score 仅用于挑战/抢答模式（基础 × ×1.5–×3 + 可选速度奖）；Mastery 评级只由准确率/完成度/连击达成度计算，不让速度与连击直接改 XP。依据 Khan 的 Energy vs Mastery、Duolingo 的小额 combo bonus、Kahoot 的 Accuracy 模式。（来源：https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf , https://duolingo.fandom.com/wiki/Combo_bonus , https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/）
- **课堂 40 分钟版等级阈值（推荐默认）**：5 次升级，累计阈值 0 / 60 / 150 / 280 / 450 / 660 XP（级差 60 / 90 / 130 / 170 / 210，约按 +40 递增、比例 1.5→1.24）。首次升级 = 3 道选择题答对（约 60–120 秒内）；此后约每 6–8 分钟升一级；Lv6 约在完成 85–95% 时达成。按模板计分节点数自适应：目标总 XP ≈ 最高阈值 × 1.1–1.25（12–15 节点模板约 600–750 XP）。相比之下 Duolingo 的 25 级/30,000 XP 跨多天曲线必须压缩到课时尺度。（来源：https://qiita.com/ekzemplaro/items/5622e82e33e99a659912 , https://duolingo.hobune.stream/comment/4920060 , https://gameindustrylibrary.com/documents/retention-for-mobile-games-101 , https://github.com/andyliner13/hw-docs/blob/a19fe226542afe6ea9a65027a2b6823a440efac4/Mobile%20and%20web/Growth%20Insights%20Series/Designing%20a%20mobile%20game%20-%20New%20user%20experience%20101%20ten%20best%20practices.md）
- **基础分值表（首答才计分）**：选择（单选/多选）20 XP；填空/连线/排序 15 XP；滑块（精度 ≥90%）、步骤条、热点 10 XP；翻转卡片/标签页首次查看 5 XP；页面完成 +30 XP；全课完成 +100 XP；零失误 +50 XP；答错 0（不扣分）。同一节点重做：第 2 次给 20%、之后 0；提示/看解析不断连、不扣 XP。多选按选项比例给分（每对一项 20/k，错选一项 −5，下限 0）。按此表，12–15 节点、4–5 页的模板自然落到 450–700 XP，对应 Lv5–Lv6。（来源：https://duolingoguides.us/duolingo-xp-boost-explained-how-it-works-and-how-to-earn-more-xp , https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/ , https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf）
- **连击档位与奖励（推荐默认）**：连对 0–2 不显示倍率；3–5 连 Score ×1.5；6–8 连 ×2；9+ 连 ×3 封顶。XP 侧不乘倍率，只加 min(10, floor((streak−1)/2)) XP/题（序列 0/0/1/1/2/2/3…，15 题全对约 +49 XP，≤20% 总 XP）；或采用 Duolingo 式全课结算 min(5, max(1, ceil(5 × 最长连对 ÷ 题数))) 再 ×2 放大到 2–10 XP。连击越高动画可压缩（400→320→260ms）、数字上浮 24→32→44px；9 连封顶后转背景光/边框呼吸，不再加数字。（来源：https://guitarhero.neoseeker.com/wiki/Game_Mechanics , https://duolingo.fandom.com/wiki/Combo_bonus , https://github.com/Ravanger/vibe-code-partygame-framework/issues/450 , https://dev.to/tanishpaul1106/the-combo-system-that-makes-neon-starfighter-addictive-a-devlog-3pi）
- **连击窗口与断连规则**：默认“不限时连击”：只在答错提交时清零，不因思考时长、切页或暂停流逝。限时仅作可选挑战模式：投影抢答 8 秒/题、自主探索 15 秒/题、街机挑战 3 秒/题；提示/解析/转场/暂停冻结计时；最后 2 秒进度条脉动 + 音高提示。每节课 1 次“连击保护”（首次答错不断连，第二次起正常断）；断连后保留“最高连击”用于结算；答错后下一次答对从 streak=1 重计。对比动作游戏的 1.5–3 秒窗与 CRI 音效 combo interval 1000ms，教育场景必须显著放宽。（来源：https://dev.to/tanishpaul1106/the-combo-system-that-makes-neon-starfighter-addictive-a-devlog-3pi , https://game.criware.jp/manual/native/adx2_en/latest/craftv2_tips_performance_combohit.html , https://yukaichou.com/entrepreneurship/solo-group-chain-combos-game-techniques/ , https://machinations.io/ko/community/diagrams/e7ee84facbfb11efb8ea028ecffc1261）
- **可选速度加分（默认关）**：仅当教师显式开启：speedBonus = round(0.2 × base × clamp((T − t) ÷ T, 0, 1))，最多 +20%，只加不扣（答对至少得基础分）；t ≤ 0.5 秒给满（借 Kahoot 规则）；速度奖不计入 Mastery，且挑战模式中总占比 ≤ 15%；可一键切到 Accuracy 模式关闭全部速度分。Kahoot 的 50% 保底 + 速度模型可作课堂投影抢答对照。（来源：https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/ , https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work）
- **答对/连击/升级/答错的反馈时序表（毫秒级）**：答对（medium）：选项 scale 1.0→1.12→1.0（180ms back ease-out）；描边高亮 120ms；+XP 数字上浮 32px、700ms 淡出；6–8 粒子（0.2–0.3s）；tick 音 80–120ms；可选 40–60ms 顿帧。连击里程碑（3/6/9 连，large）：20–30 粒子 + trauma 0.3–0.5 震屏（trauma²、decay 1.2/s、最大偏移 12×8 设计像素、roll ≤0.06rad）+ 倍率徽章 squash 1.25/0.8→1.0（180ms）+ 50–100ms 顿帧 + 上行琶音；编排顺序 0ms 弹跳 → 60ms 粒子 → 120ms 数字 → 300ms 下一题入场。升级：15–25 粒子上飘 1–3 m/s、1–2 秒 + 横幅 400–600ms + 暂停 1.2–1.8s。答错：红框 200ms、连击数 300ms 下沉淡出、双音下行，不震屏、不扣分、不停顿。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md , https://www.hyperpad.com/blog/steal-this-game-mechanic）
- **连击音效合成参数（离线零素材）**：每级 +1 半音，倍率 1.06^step（2^(1/12)）；到 +12 半音（一个八度）后改为五声音阶循环或叠加第二层。单音 80–120ms；连续连击音的判定间隔取 1000ms（CRI 示例）；3/6/9 连转为三音/四音琶音（如 C5-E5-G5、C5-E5-G5-C6）；断连用 2 音下行（如 E5-C5）；升级用四音和弦。音效总线默认 −12 dB，与旁白分轨；音效播放时旁白 ducking −6 dB；每次加 ±10–20 音分随机防疲劳；首次用户手势后再创建 AudioContext；导出时用 WebAudio 实时合成，无音频文件依赖。（来源：https://www.gamedeveloper.com/audio/the-power-of-pitch-shifting , https://game.criware.jp/manual/native/adx2_en/latest/craftv2_tips_performance_combohit.html）
- **等级解锁节奏（只锁附加内容，不锁知识点）**：40 分钟 5 次升级、每 6–8 分钟一次；每次升级解锁一项“附加乐趣”：Lv2 解锁连击倍率 HUD 与徽章呼吸；Lv3 解锁挑战关入口（限时 8s × 连击 ×3）；Lv4 解锁 1 次提示道具/连击保护 +1；Lv5 解锁结课徽章/可保存的评级海报。未解锁项显示图标 + 剩余 XP（如“再得 40 XP 解锁挑战关”）。新机制每 3–5 分钟引入 1 个，前 60–90 秒放 2 道必对题保证首次升级与首次连击；核心知识、评测与解析永远不锁。（来源：https://github.com/andyliner13/hw-docs/blob/a19fe226542afe6ea9a65027a2b6823a440efac4/Mobile%20and%20web/Growth%20Insights%20Series/Designing%20a%20mobile%20game%20-%20New%20user%20experience%20101%20ten%20best%20practices.md , https://gameindustrylibrary.com/documents/retention-for-mobile-games-101 , https://services.google.com/fh/files/blogs/gaming_ux_and_revenue_optimizations.pdf , https://blog.duolingo.com/how-duolingo-streak-builds-habit/）
- **Mastery 评级公式与展示**：mastery（0–100）= 0.60 × accuracy + 0.25 × completion + 0.15 × comboAttainment（comboAttainment = 最高连击 ÷ 计分节点数，封顶 1）。评级：S ≥ 90、A ≥ 80、B ≥ 65、C ≥ 50、D < 50；星级 3/2/1 对应 A 以上/B/C。结果页拆开展示“准确率 / 完成度 / 最高连击 / 错题回顾”，只与个人最佳比较；默认不显示班级排行榜；教师可开启“全班共同 XP 进度条”或“全班连击”（任一学生答对即维持），把竞争转为合作。（来源：https://zenodo.org/records/17883241/files/0643.pdf?download=1 , https://link.springer.com/article/10.1007/s10648-025-10108-1 , https://yukaichou.com/entrepreneurship/solo-group-chain-combos-game-techniques/ , https://satsuite.collegeboard.org/media/pdf/sat-k12-teacher-training-facilitators-guide-10-khan-academy-practice.pdf）
- **长期存档与“连续学习”记录**：localStorage 存 {totalXp, level, bestCombo, masteryByLesson, weeklySessions, lastSessionAt, badges, version}。课堂场景用“每周完成 3 次课”的周连续而非每日连续；每周给 1 次自动补签（对应 Streak Freeze 的“小松弛”，Duolingo 2 次冻结 +0.38% DAU、Weekend Amulet 回访 +4%）；连续达 3 周给徽章；不弹催促通知、不设付费恢复、教师可一键清空与关闭。导出包在 file:// 下若 localStorage 不可用，降级到 sessionStorage 并在开始页告知“本次进度不保留”。（来源：https://blog.duolingo.com/how-duolingo-streak-builds-habit/ , https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/ , https://raw.githubusercontent.com/HKTITAN/duolingo/78072c9528fb456a46ff6a3565c7ee0240654fe7/skills/duo-retention/references/loss-aversion.md , https://yukaichou.com/entrepreneurship/solo-group-chain-combos-game-techniques/）
- **无障碍与课堂适配阈值**：提供三项开关：震屏强度 0–100%（默认 70%）、减少闪光（大闪 ≤3 次/秒，WCAG）、减少动效（系统 prefers-reduced-motion 自动开启，关闭粒子/震屏/顿帧，保留颜色+文字+音效）；顿帧 ≤150ms 且缓冲输入；所有连击/得分信息同时用数字 + 图标 + 文字（不单靠颜色）；投影模式一键放大 HUD（字号 ≥28 设计像素）与静音；读屏用 aria-live polite 播报“答对，连击 3，倍率 1.5 倍”。（来源：https://raw.githubusercontent.com/gamedev-skills/awesome-gamedev-agent-skills/HEAD/skills/disciplines/game-feel/SKILL.md , https://www.hyperpad.com/blog/steal-this-game-mechanic）

## 五、常见设计陷阱

- **把「公开个人排名 + 扣分」当默认激励**：ClassDojo 分析中 44% 提及羞耻/尴尬、40% 提及竞争与欺凌、27% 提及内在动机受损；国内班级优化大师因公开排名、与评优挂钩被舆论与政策否定，2023 年 6 月取消排名服务。政策红线：不得用教育 App 公布学生成绩排名，不得与学分、成绩、评优挂钩。对 帧演工坊：默认不生成个人榜，任何排名不得与评优关联。
- **只加记分牌，不加「做—反馈—归因—下一步」闭环**：如果学生仍然是「看动画 → 老师点下一张」，只是在 PPT 旁多了一个数字，仍然像看 PPT。必须让每次互动都有可见的作答动作、即时结果、错误原因与下一步，且用错误率驱动复盘（错误率高的题留 5 分钟）。
- **抢答 / 手速机制让少数人主导，把思考变成比谁快**：抢答是「少数主角与多数观众」的温床；Kahoot Unplugged 刻意去掉倒计时并让全班同时亮答案，就是为了避免最快的手代替最深的想。建议只把抢答用于热身轮，主体回合用「先想 30 秒 → 同时亮答案/抽组」。
- **硬限时 + 变色/闪红倒计时**：硬限时提速但降准确率；113 名学生的研究约 68% 认为计时器带来焦虑；绿黄红变色计时器表现不如灰度；小班 Kahoot 研究中 20 秒计时与公开榜共同放大尴尬。建议默认不限时，限时仅在显式开启时使用，且不做变色/闪红。
- **随机点名变成「抓人」：无讨论时间、无跳过、抽个人、抽到即答**：60% 学生自发提到随机点名增加焦虑（52 人中 32 人），机制是害怕负面评价；国内也有家长投诉内向学生被抽中提问后被起哄嘲笑。解决办法不是取消抽选，而是按 Waugh & Andrews 的框架改造：先讨论、抽小组、可跳过、无放回、开场说明、表扬努力。
- **外部奖励过量 / 实物奖励挤出内在动机**：Deci 等 128 项研究元分析表明，可预期且显著的实物奖励最易削弱内在动机，尤其初始兴趣高时；奖励策略综述中高风险/实物奖励结果混杂（d≈−0.06 到 0.25）。ISR 现场实验显示徽章/积分对掌握导向与表现导向学习者作用相反。建议用低风险、信息性徽章，少用实物，控制每节发放数量。
- **新鲜感衰减与跨科滥用**：中学教师质性研究（检索摘要）观察到游戏化随新奇感消退而价值下降，学生可能因频繁使用而陌生化甚至厌烦；高刺激的连击、押分、−5 扣分只适合竞赛复习课，用于新授课会挤压思考。建议每科、每节课控制 1–2 个回合，避免全套机制天天全开。
- **课堂噪音与失控，教师没有实时「扳机」**：检索摘要中教师访谈提到高竞争游戏会引发噪音、不文明用语甚至冲到桌上；Kahoot/Class Blooket 类快节奏活动被形容为「赌场式气氛」。无终端课堂的教师必须能一键暂停、隐藏计时、隐藏榜、撤销误加分、回滚到上一题快照（国内工具已做到 30 步回滚）。
- **把「无终端」课堂的小组数据当个人评价证据**：无个人终端模式本身放弃粒度个人数据（Kahoot/微软教师主导模式都如此，微软文档明确牺牲 per-student data）。小组得分≠个人掌握度；课堂数据只适合形成性反馈与复习定位，不能当作成绩或评优依据。
- **主观一刀切的加减分规则**：班级优化大师案例里同一行为有的老师扣 1–2 分、有的扣 10–20 分，批评为「全凭主观」。若引入行为类积分，必须只围绕学习行为（发言、板演、合作、进步、守纪）并公开理由标签，不评价午睡、坐姿、着装等与学习无关或可能因家庭条件差异的项。
- **把游戏化等同于积分、徽章、排行榜**：证据一致指向负面：Li 等（2024）中胜任感几乎无提升（g=0.277）；Hanus & Fox（2015）徽章 + 排行榜 16 周后动机与成绩双降；Almeida 等（2023，87 篇）把 badges、leaderboards、competitions、points 列为最常涉负面效应的元素；Deci 等（1999）有形奖励 d=-0.28 至 -0.40。正确姿势是把预算投到反馈速度、失败成本、关卡节奏与自主选择上。
- **把 85% 规则或心流倒 U 当普适定律照抄**：Wilson 等（2019）的 15.87% 仅针对二分类、高斯噪声、梯度下降类学习器，非高斯噪声时变为约 82%/75%，作者称对人的推广尚待检验；Lomas 等（2017）发现随机分配难度时最容易最有动机；Cutting 等（2023，n=311）未复现倒 U。做法：把 80–85% 当默认起点，用自选难度和导出数据校准，不要为凑数值牺牲内容。
- **用生命、扣分、重来整关来惩罚错误**：Juul 指出玩家反感的是高失败成本（时间 + 情绪），不是失败次数；Duolingo 因初学者耗尽红心概率为 2 倍而把 Hearts 换成 Energy；ICETOL 2025 对 12 款教育游戏的内容分析显示重试范围多为整关级，重试成本偏中到高（3 低 / 5 中 / 4 高），4 款采用惩罚性重试，作者警告昂贵重试会劝退学习者并削弱试错学习（检索摘要）。做法：1 秒内可重试、不扣分、不锁内容。
- **只做视觉热闹的 juice（或完全不做）**：Kao（2020，N=3,018）显示无 juice 与极端 juice 都显著拉低游玩时长、体验、内在动机与表现，中等与高最佳；Don't Juice It or Lose It 警告与世界观失配的特效会破坏沉浸。还要避免 juice 说谎（赢了却播失败音、没命中却震屏）与多个通道重复触发同一事件。做法：按事件权重分三档、单事件单通道、离屏/低配降级。
- **反馈慢、只判对错不给原因，或把失败归因到能力**：反馈时机本身对成绩影响很小（Kandemir 2026，g=0.03），但有没有讲解的效应很大（Azevedo & Bernard 1995：0.80/0.35）；Juul 举的 check basic operation methods 属内部-稳定-全局归因，易诱发习得性无助；Mueller & Dweck（1998）中夸聪明组在失败后坚持性更差、38% 夸大分数。做法：0.1s 内判对错 + 同屏给为什么 + 指向下一步，文案永不碰能力标签。
- **把成长型思维当口号，或把「怕失败」当成学生的问题**：成长型思维干预效应量很小：Sisk 等（2018）d=0.08，Yeager 等（2019）整体 d≈0.05、低成就组 d≈0.11；Mueller & Dweck 的原效应也存在复制争议。同时 Juul 指出「怕失败的休闲玩家」是迷思，玩家更常抱怨太简单。做法：别指望文案扭转动机，先把失败成本与反馈做好，再用过程性语言做点题。
- **在课堂投影场景引入公开排名或竞争**：Hanus & Fox（2015）、Almeida 等（2023）与 Romero-Rodríguez 等（2024）均指向排行榜/竞争导致动机下降、课堂氛围与合作受损，低排名学生尤甚；Christy & Fox 也记录了排行榜带来的向上社会比较与刻板印象威胁。做法：投影页只显示个人进度与匿名分布；如需比较，用「和昨天的自己比」。
- **进度倒退或刷新归零**：答错扣格、重开关卡、刷新/重开页面把进度清零，都会打破「只增不减」的心理契约。VA 规范直接要求 progress should never go backwards；当前 pixi-lowcode 变量只在内存 Map，刷新即归零。对策：进度单调不减 + 持久化，答错只做颜色/文案反馈。
- **一根没有章节的长条**：把 11 页课件做成一条从 0 到 100% 的细进度条，没有命名段落和可见终点，会像「交税」而不是「闯关」（Duolingo 社区总结的反模式）。对策：3–5 个命名段落 + 里程碑 + 「第 X 步 / 共 N 步」。
- **从 0 起步且终点太远**：目标梯度在剩余距离过大时会反转：离目标 47 步时提示「还差 47 个」是劝退而不是激励。对策：预填 15–20% 起步；只在距离 ≤2 步时提示「还差 X 解锁 Y」；远处只显示下一站，不显示全程剩余。
- **速度预期失调：先冲后卡在 99%**：NN/g 指出进度条会建立速度预期，先飞快再卡在最后一个百分点会让用户更沮丧；估算误差大时不要给精确百分比/ETA。Harrison 实验也显示末端停顿被感知为更慢。对策：过场加载用前慢后快曲线；不给出无法兑现的精确时长；>10s 给取消入口。
- **每步都庆祝，造成「空心奖励」与过度信号**：对一个单字段步骤、每题都放全屏庆祝，会显得敷衍（hollow wins），并让用户对高频强信号脱敏；研究还提示过强 juice 可能降低动机（Ballou et al. CHI 2024）。对策：只在 50/75/100% 等有真实付出的里程碑庆祝；三档强度；整课只 1 次 4–8s 大结算；1s 后可跳过。
- **把每日 streak / 损失厌恶照搬到课堂**：学生不是每天使用课件，断签羞辱和「-1 天」会制造焦虑；Duolingo 自己也要靠 Streak Freeze（两个 Freeze 时 DAU +0.38%）来给连胜留容错。对策：用课内「连对 combo」与课程内里程碑替代每日打卡；若做学习日历，给 1–2 次补签容错、不写惩罚文案。
- **掌握度掉落做成扣分/降级惩罚**：Khan 的 Mastered 可降两级回 Familiar，但它配套了答错不降级的 Mastery Challenge 与无限重试；在课件里若把「需巩固」做成红色扣分、降级动画，会与「进度永不倒退」冲突并诱发焦虑。对策：进度与掌握度分维度；掌握度用「已掌握 / 熟练 / 需巩固」+ 建议回看页码，不显示负分。
- **解锁过严或只允许一条路**：课堂投影需要教师随时跳到任意页讲评/答疑；Duolingo 旧树「5 级只有 1 级必修」说明所谓「可选」会被大部分用户忽略，但硬锁死又会让课堂失控。对策：软门禁 + 教师一键全解锁 + 复习页/封面永远可访问；锁节点写清条件。
- **只靠颜色表达状态，动效无降级**：仅用红/绿或颜色变化表示完成/未解锁，色弱学生无法区分；reduced-motion 下如果直接删掉所有动画，反而丢失状态变化提示。对策：图标+文字+颜色三重编码；prefers-reduced-motion 时简化（保留淡入/文字/缩放 ≤1.05）而不是删除；步骤切换用 aria-live=polite 播报一次。
- **把每日任务/连胜照搬到课堂**：课件是一次 35–40 分钟的体验，学生没有『每天回来』的场景；Duolingo 式连胜依赖损失厌恶与 Zeigarnik 效应，ACM 研究者认为它把成就变成义务、通知被体验为控制性，且发现儿童会为保连胜反复做简单课（goal drift）、连胜与真实水平提升无显著关系。课堂版应做课内任务与章节挑战，不做缺勤惩罚；若保留 streak，只做『本课件连续答对』的短线，而不是日历签到。
- **徽章通胀 / 参与型徽章**：>30% 获得率的徽章按 Yu-kai Chou 的定义就是进度条；给『完善资料』『点开页面』『看完一页』发徽章会让整套贬值，且首枚徽章太琐碎会让人推断全部琐碎；Hanus & Fox 2015 显示整学期强制徽章 + 排行榜反而降低内在动机与期末成绩。每加一枚徽章都要问会稀释哪一枚，并给每枚设定目标获得率区间与复述测试。
- **宝箱做成不可控随机并绑上学习价值**：变率强化最持久也最难消退；near-miss、赌徒谬误与未成年人风险已被大量研究记录；比利时 2018 年起视付费 loot box 违法，中国禁止真钱购买 loot box 并强制概率披露，韩国自 2025-08 起要求概率披露。教育产品里让『能不能学到/拿到学习奖励』取决于随机，既伤公平也伤动机；随机只应作用于外观，且必须保底、明示、无付费、无倒计时。
- **对高兴趣内容加预期实物奖励 / 用排行榜压人**：过度理由效应的伤害集中条件：学生本来就有兴趣、奖励是实物且事先宣布、按参与而非质量发点（Hosseini 2026 总结 Deci 1999 / Tang & Hall 1995 / Cameron 2001 的边界条件）。古诗、生物探究这类高兴趣内容最容易被『背书换积分』侵蚀；排行榜带来社会比较，多项研究指向负面。课堂场景尤其不要公开个人排名。
- **计数式任务与刷量漏洞**：『答 20 题』『看 30 分钟』『完成 20 次互动』这类任务会诱发无脑点击/挂机（LihFolk 文档明确把 kill 10/20/30 与 play 20 matches 列为反模式）；Duolingo 也因 XP 目标可被月末集中刷分而改为 quest 制。任务必须要求决策、内容推进或新机制运用，并设单任务 60–180 秒上限、同一行为重复计数上限、首次尝试正确率门槛。
- **收集清单疲劳与『差一个』陷阱**：获取方式单一、内容无独特性、数量超承载、奖励延迟过大、与课件无关联是清单疲劳的五大成因（社区整理）；纯集齐奖励只在集合 ≤10 件时适用；100% 收集绑随机是红线；对完成主义者，『差一个』的高压会转成挫败甚至作弊（Stack Overflow 徽章达标后行为立刻回落）。要把小节集合做完、给可见获取路径、给补全入口，并把 100% 奖励限定为荣誉性。
- **成就弹窗打断教学节奏**：多条同时解锁若堆叠会遮挡内容；在课堂投影上，音效与全屏特效会打断教师讲解；在测验解析/关键动画中途弹出会破坏反馈。规范：FIFO 排队、同屏 1 条、间隔 ≥8s、可在关键交互时延后、ESC 可关、可静音、reduce-motion 降级、永久回看；不要把『进度提示』做成每次点击都弹的 toast（只在 25/50/75/100% 四档触发）。
- **离线导出的时间与存档假设**：独立 HTML 导出后没有服务器：本机日期可被改、存档只在本机、无跨设备同步、也无教师端校验；如果照搬『每日刷新/服务器 UTC』会出现跨时区错乱或轻易被改表。应使用 projectId 命名空间 + localStorage + 版本号 + 清空按钮；刷新按『学习会话』而不是硬性每日；导出时让教师选择是否包含任务/成就/图鉴；投屏课堂里的完成确认由教师端手动确认或课堂码兜底。
- **把连胜绑在“达成每日目标 / 满分 / 整课完成”上**：Duolingo 改版前近 40% “连续两天活跃但无连胜”的用户把目标设在最高的 intense 档——高目标让习惯更难开始；解耦后 D14 +3.3%。课堂里若要求“整课学完 + 测验 90 分”才续签，会把大多数中等学生挡在门外。先让“1 个最小有效动作”即可续签，把目标作为独立激励。
- **无上限、无容错的日连胜 + 长连胜沉没成本**：断签代价大：完整 66.23% vs 断裂 57.86%，自责断裂仅 28.87%；不可修复断裂 68.66% vs 可修复 85.20%。2→3 天是 +50%，200→201 天仅 +0.5%，长连胜靠的是“怕失去”而非奖励；一旦断掉，200 天的沉没成本会转成弃坑或焦虑（儿童研究中的 bedtime streak panic、repair=debt）。必须配 2 张冻结、48h Earn Back、永久保留 longestStreak、学期 1 张复活券，并在断签时用中性文案。
- **公开个人排名、羞辱式文案、把补签/冻结做成付费点**：IDC 2026（50 对亲子）显示孩子把断签/补签读成惩罚与“债务”；角色若表达“失望”会强化内疚。检索摘要中的多项研究也指出公开排行榜是焦虑、逆反与外在动机的主要来源（如 N=185 的二语写作研究：内在动机 4.12→3.24；某中学调查 30% 学生报告排行焦虑——未核实原文）。课堂投影不要显示个人排名与个人连胜；用班级共同目标或匿名“已完成人数”；不要售卖冻结/补签；不要用“你辜负了角色”文案。
- **只奖励“打开/签到”而不是有效学习（空心跳）**：只计打开次数会让连胜增长而学习没有发生（wireletter 原话：streak grows and the product rots）；Duolingo TSLW 给非主线活动 0.5 权重，并建议检查 30 天后连胜用户是否仍在学。设计与验收：同一节点每天最多计 1 次、重复已完成内容权重 0、每日计入上限 3 个；每周抽检 7 天连胜用户的正确率/完成节点数是否与基线相当；断签后 7 天回流率单独追踪。
- **离线 HTML / 教室共用设备 / 系统时钟的存储与作弊陷阱**：导出 HTML 无账号、无云同步：localStorage 会因清缓存、无痕模式、换设备、文件移动、file:// 限制而丢失；系统时钟回拨可伪造连胜；十几个学生共用一台教室电脑会串数据（一个学生拿到别人的“连胜”）；同一份 HTML 在多班使用无法区分。必须：课堂模式默认不记个人连胜；记录并校验单调时间戳；提供“重置进度”“进度码导入/导出”与“仅存本机”提示；导出两种预设（课堂演示 / 学生自学）。
- **功能堆砌、提醒疲劳与“一刀切”的日连胜**：检索摘要：2025 年 632 名健身 App 用户的倒 U 型结果显示中等功能数人群 MVPA 比高功能组高 19%，建议 4–5 个机制即可；持续提醒与“控制感”文案会被感知为 controlling 而非 supportive（ACM SIGDOC 2025，检索摘要，直抓 403）；日连胜不适合有固定休息日/周末不布置作业的场景（Peloton 用日+周双轨、Apple 用周目标环）。对帧演工坊：默认只上 4 个机制——有效动作、日/周目标、容错、里程碑反馈；其余（排行、联赛、复活券）按需开关。
- **把动作游戏的秒级连击窗照搬进自主探索课件**：Neon Starfighter 用 1.5–2 秒窗、DMC 约 1.5 秒无动作重置，那是动作反应场景；学生读题、思考、拖动排序常需 10–60 秒，秒级计时会把“认真思考”判成断连，逼出乱点/猜答案。对策：默认按“连续答对”计连击、不按时间；限时窗只做显式“挑战模式”并显著放宽（8–15s/题），解析与转场冻结计时。
- **一次答错连着罚三样（扣分 + 断连 + 锁进度）**：Duolingo 后期把连击从 XP 倍率并入 Energy，正是避免同一错误双重惩罚；课堂更敏感。建议答错只断连（不扣 XP、不清进度、不锁页面），并让 1 次“连击保护”承接首次失误；界面用轻提示（红框 200ms + 数字下沉），不用大震屏、刺耳音效。
- **速度分权重过高 → 奖励猜测与浅层学习**：Kahoot 的速度分对答对者仍有 50% 保底，而教育研究指出奖励速度会催生猜测、降低反思；Zenodo 综述与 Springer 元分析都建议限制竞争、强调个人进步。对策：速度加分默认关，开启时最多 +20% 且只加不扣、不计入 Mastery；准确率权重 ≥60%；提供 Accuracy 模式。
- **盲目照搬 Duolingo 的 25 级 / 30,000 XP 曲线**：Duolingo 的 L2 需要 60 XP，按每课 10–15 XP 也要 4–5 节课；照搬到 40 分钟课件会“一节课升不了一级”或“前 3 分钟就满级”。必须按课时重算（推荐 5 级、累计 660 XP、级差 60→210），并让模板按节点数自动缩放 XP 预算；同时把 XP 数值控制在三位数以内，避免通胀。
- **“再做一次”导致刷 XP / 刷连击（本项目特有）**：当前 src/runtime/quizView.ts 的“再做一次”会重置并允许无限重答（fillBlank/sortable/matching 也可重复作答），若把 XP/连击直接挂在每次作答上即可无限刷。对策：按节点记录 attempt，首答 100%、二答 20%、之后 0；重复作答不推进连击；每页/每课设 XP 上限；连击只统计首次提交。
- **只加数字、不做反馈编排，看起来仍是 PPT**：game-feel 的核心是“100ms 内 5–8 个微响应同时叠加”与分级强度，不是弹出一个分数。若 XP/连击只是静态文本变化，没有弹跳、粒子、音高、进度条滚动与下一题顺承动画，学生感知不到。对策：建立统一 feedbackBus / cue sheet（0ms 弹跳 → 60ms 粒子 → 120ms 数字 → 300ms 下一题入场），并做 4 套组合动画预设挂到 correct/wrong/comboTier/levelUp 触发器。
- **震屏/闪光/顿帧过量，造成眩晕并拖慢课堂**：规范：顿帧 40–60ms（普通）/100–150ms（大事件）、<0.15s 且缓冲输入；大闪 ≤3 次/秒；震屏用 trauma²、默认强度 0.7、1/decay≈0.83s 内归零；连续快速命中（多题连答）应跳过顿帧。必须提供减少动效/减少闪光/震屏强度开关，并在静音 + 全减弱下仍能读懂结果；课堂投影强震屏还可能打断教师讲解。
- **在课堂里硬上“每日 streak”+ 公开排行榜**：Duolingo 的 streak 依赖每天登录、7 天后转向损失厌恶，官方靠 Freeze / Weekend Amulet 做松弛；课堂有周末、假期、缺勤，硬上会伤缺席学生并引发焦虑（研究指排行榜让后进生焦虑/自尊下降；Yu-kai Chou 警告 Black Hat 驱动导致倦怠与沉没成本囚笼）。对策：改“每周 3 次课”的周连续 + 每周 1 次自动补签，可关闭；排行榜默认关，改个人最佳或全班合作进度。
- **连击与提示互相冲突，让学生不敢求助**：若点击提示、展开解析或答错重试都会断连，学生为了保连击会回避反馈，违背 formative feedback 的初衷。对策：提示/解析不断连（只影响速度加分）；重试后连击从 1 重新起算；教师可一键关连击。
- **浏览器自动播放与离线导出的限制**：WebAudio 需首次用户手势解锁；导出的独立 HTML 以 file:// 打开时 localStorage 可能受限或按文件隔离；若音频依赖外链或未内嵌资源，离线就哑火。对策：在“开始”按钮点击时创建/恢复 AudioContext；音效改为 WebAudio 实时合成（零素材）；进度存储做 localStorage → sessionStorage → 内存降级并明示“本次进度不保留”；导出包内置版本号与重置按钮。

## 六、对本项目的落地建议

### 高优先级建议（按落点）

| 落点 | 建议 | 所属方向 |
| --- | --- | --- |
| 运行时 | 新增「课堂计分 HUD + 小组积分变量」：在现有 project.variables / src/shared/expression.ts 变量体系上扩展 team1..team6 分数字段，运行时在舞台顶部常驻可隐藏 HUD；支持 2–6 组、+1/+2/+3/−1、理由标签、撤销栈 ≥30 步、本轮/累计双视图。默认只显示小组分与名次，绝不显示个人名次；提供教师一键「隐藏榜」「隐藏分数」。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 运行时 | 新增「随机抽选」互动节点（NodeType 增加 randomPicker）：流程＝讨论倒计时（默认 30 秒，可调 15–90 秒）→ 抽小组（默认）/抽个人 → 1.2–2 秒大字动画 → 「跳过」按钮（默认每人每节 1 次）→ 一轮无放回 → 免抽名单。抽前固定显示「答错不扣分、可请同伴补充」；记录每节抽选次数，第 4 次后提示注意强度。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 运行时 | 重做 quizChoice 反馈闭环（src/runtime/quizView.ts）：提交后 200–400ms 内给出对错动效与解析卡，错误选项附一句「为什么它很有诱惑力」的归因；答题后显示「全班/小组正确率」而非名次；教师控制条按阈值弹出建议：>80% 继续、40–80% 发起 60 秒同伴讨论、<40%（或 <60% 重讲线）教师重讲并一键进入 2 分钟复盘页。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 运行时 | 计时器节点（src/runtime/timerView.ts）改为三模式：默认「正计时 + 不限时」；「限时挑战」需教师显式开启（默认 30 秒/题，多步题 90 秒）；新增「自我挑战」记录小组/个人最好用时但不设硬截止。取消红黄绿变色与最后 5 秒闪红，新增「隐藏计时」「暂停」「延长 30 秒」，计时状态写入 accessibleText 供读屏播报。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 模板 | 给 11 套教学模板（photosynthesis、pythagoras、opticsLens、waterCycle、chemistryNeutralization、fractionIntro、poemMountainAutumn、silkRoad、fireSafety、pythonBasics、englishAirport 等）统一加「40 分钟课堂回合」骨架：0–3 分钟热身送分题 2–3 题 → 3–5 个「讲 5–8 分钟 + 互动 2–3 分钟」回合 → 5 分钟错题复盘 → 1 分钟颁奖收束；每回合结尾自动串联一段「入场→提问→揭晓→反馈→庆祝」连段动画，减少教师点击次数。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 编辑器 | 编辑器增加「课堂控制条」与「开课模式」（src/stores/editor.ts + 播放器）：可绑定教师快捷键（+1/+2/−1、Z 撤销、空格暂停、H 隐藏计时、N 下一回合、跳过抽选、结束颁奖），触控控件 ≥64px；控制条在学生大屏视角完全隐藏，仅教师机可见/可唤出。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 运行时 | 合规默认值与隐私开关（运行时 + 导出）：随机抽选只用座号/小组名，不强制真实姓名；默认不生成个人排行榜；排行榜组件默认关闭「与评优挂钩」并附风险提示；帮助面板写明依据（珠海 2025 十条「不得使用教育APP公布学生成绩排名」「不得与学分、成绩和评优挂钩」、教育部 JY/T 0643—2025 未成年人信息保护要求）。 | 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制） |
| 运行时 | 新增运行时「反馈导演」（FeedbackDirector）：统一订阅答题/拖拽/连线/排序/填空/滑块的判定事件，在 ≤100ms 内触发三段式反馈（即时色闪 + 缩放 0.1s out / 0.15s back → 粒子/数值 200–350ms → 收敛 ≤400ms），按小/中/大三档自动选参；同一事件只由一个通道负责；支持降级为纯色闪的弱设备/低动态模式。 | 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化 |
| 运行时 | 秒级重试闭环：答错后 350–550ms 恢复可交互（需读解析时 ≤900ms），不扣分、不重置整页，只重置当前题变量（复用现有 resetVariable）；内置提示阶梯（错 1 标步骤、错 2 给一句策略、错 3 展开解析并允许重做）；错题进入本关结尾的「复习队列」，间隔 ≥2 题后重做一次。 | 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化 |
| 模板 | 把 11 套教学模板从「一次性测验」改造成 3–5 关的关卡链：每关有明确目标、6–15s 一次动画节拍、关尾有「差一点/险胜」结算；顶部用掌握度星/进度环替代分数条；优先改「火场逃生」「Python 入门」「光合作用」三套做示范。 | 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化 |
| 编辑器 | 编辑器新增「游戏循环」属性面板：生命/能量条、连击、掌握度、关卡目标、提示阶梯、反馈强度档（小/中/大/关闭）、难度三档与「学生自选难度」开关；全部编译为变量 + 条件分支，默认模板禁用排行榜；提供实时预览让作者感受 100ms 反馈与重试节奏。 | 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化 |
| 运行时 | 【章节进度 HUD】运行时顶部/右下常驻 5 段进度条（导入/探究/练习/挑战/总结）：当前段高亮，显示「第 2 步 / 共 5 步」；推进用 320ms easeOutCubic 填充，到里程碑 tick 弹跳 180ms（scale 1→1.25→1）；单调不回退；首屏把封面与学习目标计为已完成（11 页模板约 18% 预填）。实现：ProjectSettings 增加 progressHud 配置，新建 src/runtime/progressHud.ts，在 player.ts 的 gotoPage/页面切换处驱动；章节按新增的 Page.section 分组，缺省按页面均匀切 5 段。 | 进度条 / 里程碑 / 解锁与关卡节奏 |
| 运行时 | 【ProgressNode 升级为分段里程碑条】现有 progress 节点只有静态 value 0–100（src/shared/types.ts:356-369）。新增 segments:[{label,weight,icon}]、valueVariable（绑定 quiz 写入的 correct/wrong 或 score 变量）、autoFromPages、prefill、neverRegress、milestones:[50,75,100]、tick 动画与到达短音；保留旧字段向后兼容，同步改 components/editor/inspector/fields/ProgressFields.vue。 | 进度条 / 里程碑 / 解锁与关卡节奏 |
| 运行时 | 【软解锁门禁】给 Page 增加 lock?:{condition:Condition, hint:string}（或新增 LockNode），复用 quiz 已写入的变量（src/runtime/quizView.ts:236）。未解锁页显示锁图标与「完成第 3 步解锁」，距解锁 ≤2 步才显示「还差 1 步解锁 X」；教师/演示者按 T 或设置开关一键全解锁，保证课堂投影能自由跳页；锁定页不参与自动翻页与顺序前进。 | 进度条 / 里程碑 / 解锁与关卡节奏 |
| 运行时 | 【掌握度结算与需巩固回看】课程/章节结束按正确率给三档：≥85% 已掌握（3 星）、60–84% 熟练（2 星）、<60% 需巩固（1 星）；列出需复习知识点按钮，点击 gotoPage 直达对应页；不显示扣分/降级动画；支持「再做一次」无惩罚重试；可另加挑战关（5–6 题跨 3 知识点）通过后升为已掌握。 | 进度条 / 里程碑 / 解锁与关卡节奏 |
| 导出 | 【离线进度持久化】导出 HTML 在 localStorage 写 pixi-lowcode:progress:<projectId>:v1 = {pageIndex, visited[], results{}, bestScore, badges[], updatedAt}，写入节流 400ms；重新打开续学；提供「清除学习记录」；只存本机不上传。运行时变量目前只在内存 Map（src/runtime/player.ts:143，resetVariables 约 1219 行），刷新即归零，须先补持久化再谈「永不倒退」。 | 进度条 / 里程碑 / 解锁与关卡节奏 |
| 模板 | 【模板章节化与首屏预填】把 11 套教学模板按 4–5 章重排：每章 2–3 页、章末一次 2–3s 过场 + 小结算 + 解锁下一章；每课 8–12 个关卡；把封面/学习目标计为已完成节点实现约 15–20% 预填；先改光合作用、勾股定理、火场逃生、凸透镜成像 4 套验证，再推广到其余教学模板。 | 进度条 / 里程碑 / 解锁与关卡节奏 |
| 运行时 | 在 src/runtime/player.ts 旁新增无框架依赖的 questEngine（随导出运行时一起打包）：复用现有 variables 条件系统，并新增内置事件计数（quizChoice/fillBlank/matching/sortable/hotspot/slider/stepper/timer 的完成、首次尝试正确、用时、提示次数、连对），维护 challenges / badges / collection 三张表，状态按 projectId 写入 localStorage（带 schema 版本号与『清空记录』），事件到反馈延迟 ≤100ms。 | 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应） |
| 运行时 | 挑战做成数据定义而非硬编码：ChallengeDef = { id, chapter, tier(E/M/H), event, condition, target, xp, badgeId? }；每课件默认 6–9 个挑战、每个 60–180 秒；支持表现型条件（首次尝试正确率 ≥80%、无提示完成、限时内完成）；默认规则『错题只扣星不扣进度，重试 2 次后给解析』。 | 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应） |
| 编辑器 | 新增『任务与成就』编辑面板（与变量面板并列）：可视化配置挑战（条件、目标、难度、奖励点）、徽章（图标/名称/故事句/稀有度/目标获得率/条件）、图鉴（8–12 格、里程碑）；写入 Project 顶层 quests/badges/collection 字段，旧项目缺省即不启用；面板显示获得率估算提示（>30% 建议改星级/进度条）与 5 人复述测试清单。 | 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应） |
| 模板 | 给 11 套教学课件各配默认『3 章 × 2–3 挑战 + 6–8 徽章 + 8–12 图鉴』：如《光合作用》——光反应/暗反应配对全对（银）、探究室找到最适 CO₂ 浓度（银）、随堂检测 4/4 首次尝试正确（金）；《勾股定理》——分层闯关两页作为基础/进阶挑战 + 一道综合应用题 Boss 题；默认首个挑战 60–90 秒可完成并在开局真实预填 1 格图鉴；产品演示/数据大屏/融资路演模板不启用任务系统。 | 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应） |
| 声音 | 接入 3 档成就音效（约 0.8s / 1.2s / 2.0s），在 toast 停稳的那一帧触发；提供全局『成就音效』开关与课堂静音按钮（复用现有静音/旁白基础设施）；课堂投影模式仅金档出声；reduce-motion 时禁声、禁粒子；音效资源本地内嵌，导出 HTML 不产生网络请求。 | 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应） |
| UX/课堂 | 落地成就解锁 toast：入场 300ms、停留 1800/2200/2600ms、退场 280ms、64–128px 图标、30–50 粒子 1s；同屏 1 条、FIFO 队列、间隔 ≥8s、ESC/点击可关、不遮挡测验解析与正在播放的动画；新增『成就/图鉴』回看页（未获得显示剪影与获取路径）；进度提示只在 25/50/75/100% 四档触发。 | 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应） |
| 运行时 | 运行时新增本地进度域 progress 与统一事件：新建 src/runtime/progress.ts（状态约 120B JSON：current/longest/lastActiveDay/freezes/repairUntil/weekCount/history7/revivalsUsed），由 Player 统一持有。把 quizView 的 setVariable('correct'/'wrong')、fillBlank/matching/sortable/stepper/slider 的完成回调统一为 emitProgress({kind, nodeId, pageIndex, quality})；每天首个 quality≥1 的有效节点才续签（每天只 +1，重复同一节点不计）。向表达式暴露只读变量 streak / todayGoal / weekProgress，供 condition、branch 与动态文本读取。验收：完成 1 个有效节点后 streak+1、刷新保持、重复做同一节点不增加。涉及 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 与 quizView.ts。 | 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮） |
| 运行时 | 冻结与补签状态机：断签后 48 小时内完成 2 个复习节点自动“补签”（Earn Back）；断签只清 current、永久保留 longest 并展示“历史最长 X 天”；冻结上限 2（第 7 天赠 1–2 张、每周补 1 张），支持周末自动抵扣；每学期 1 张复活券（完成 3 节点恢复历史最长，对应 Streak Revival）。状态迁移发出 ui 事件：streak:increment / streak:broken / streak:repaired / streak:milestone。验收：模拟跨 1/2/3 天未学习分别得到 正常 / 补签 / 清零三种结果，且 longest 永不被覆盖。 | 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮） |
| 运行时 | 课堂模式与周目标：Player 增加 mode = 'class' \| 'student' \| 'off'。class 模式下只计“班级共同进度”（今日 X/Y 人完成、本周全班累计 Z 次）与班级连胜，不写个人 streak；student 模式才启用个人日连胜与冻结。控制条加“暂停连胜”按钮（老师随时可关）；周目标默认“每周 3 次”（可配 2–5 次），跨周清零但保留历史最长。验收：同一课件切换模式后 HUD 显示不同；class 模式下 localStorage 不写个人记录。 | 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮） |
| 模板 | 11 套教学课件各加 2 页“今日任务 / 连胜复盘”+ 周目标卡：开课页放 3 个由易到难的任务（例·光合作用：①15 秒选对光反应产物 ②把 4 个步骤排序 ③答对 2 道随堂测验；例·勾股定理：①说出 a²+b²=c² ②完成 1 道变式 ③连线配对 3 组），第 1 个必须 15 秒内可完成；结尾页显示“今日连胜 +1 / 本周 2/3 次 / 历史最长 6 天”的复盘卡 + 一张“如果（时间+地点+触发）……我就（打开第 X 页做 1 个任务）”计划卡。模板默认课堂模式，学生导出时切自学模式。 | 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮） |
| 编辑器 | 项目设置新增“游戏化与目标”页：在 src/components/ProjectSettingsDialog.vue 与 ProjectSettings 类型中加 gamification: { enabled, mode: 'class'\|'student'\|'off', dailyGoalNodes: 3\|5\|8, dailyGoalMinutes: 5\|10\|15, weeklyTarget: 3, maxFreezes: 0\|1\|2, milestoneDays: [3,7,14,30,100], showLongest, allowRevival }；提供“模拟跨天”调试按钮（把 lastActiveDay 回拨 1/2/3 天验证断签、补签、复活界面）、“重置所有学习者进度”与进度码导入/导出。 | 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮） |
| 导出 | 独立 HTML 的本地进度持久化与降级：导出时把 gamification 配置内联进 plc-options / 项目 JSON；progress.ts 统一读写 localStorage（key 含 projectId+schemaVersion，约 120B JSON），全部 try/catch，file:// 写入失败退化为内存态并在 HUD 提示“本次进度不保留”；ExportDialog 新增两个预设——“课堂演示（不记连胜，只显示进度条与班级共同进度）”与“学生自学（记连胜、冻结、周历）”；导出页首屏显示“进度仅保存在本机浏览器”。涉及 src/runtime/export-entry.ts、src/shared/exportHtml.ts、src/components/ExportDialog.vue。 | 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮） |
| 运行时 | 【计分状态机】新增 src/runtime/scoring.ts，给 NodeView 增加 onEvaluate({correct, partial, attempt, elapsedMs}) 统一上报入口，由 quizView / fillBlankView / sortableView / matchingView / sliderView 共用一个结算函数（现状是各视图直接 setVariable('correct'/'wrong')）；状态含 xp、level、score、combo、maxCombo、attemptsByNode，并写入内置变量 __xp/__level/__combo/__maxCombo/__score 供现有 setVariable/add 与 branch 条件使用；按节点记录 attempt：首答 100%、二答 20%、之后 0，重复作答不推进连击（防止“再做一次”刷分）。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 运行时 | 【连击规则】实现连续答对连击：3/6/9 连进入 Score 档 ×1.5 / ×2 / ×3（封顶 ×3，仅挑战模式可显示倍率）；XP 只加小额奖励 min(10, floor((streak−1)/2))（全对 15 题约 +49 XP，≤20% 总 XP）。答错只清零连击、不扣 XP；提示/解析不断连；每课 1 次“连击保护”；默认不限时，限时挑战模式取 8s（投影）/15s（自学）/3s（街机），解析、转场与暂停时冻结计时。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 运行时 | 【反馈编排 cue sheet】新增 feedbackBus：每次答对在 100ms 内叠加 5–8 个微响应——选项 scale 1.0→1.12→1.0（180ms back ease-out）、描边 120ms、+XP 数字上浮 32px/700ms、6–8 粒子、tick 音；3/6/9 连里程碑叠加 20–30 粒子 + trauma 0.3–0.5 震屏（trauma²，decay 1.2/s，最大偏移 12×8 设计像素，roll ≤0.06rad）+ 徽章 squash 1.25/0.8→1（180ms）+ 可选 50–100ms 顿帧，并按 0ms 弹跳→60ms 粒子→120ms 数字→300ms 下一题入场编排；升级用 15–25 粒子上飘 1–3 m/s、1–2s + 横幅 400–600ms + 暂停 1.2–1.8s；答错只红框 200ms + 数字 300ms 下沉淡出；连击越高动画时长按 400→320→260ms 压缩。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 声音 | 【零素材合成音效】新增 src/runtime/soundSynth.ts（WebAudio 振荡器/噪声合成，独立 HTML 离线导出零音频资产）：连击每步 +1 半音，倍率 1.06^step（2^(1/12)），到 +12 半音（一个八度）后转五声音阶循环或叠层；单音 80–120ms；combo 判定间隔取 1000ms；3/6/9 连转为三音/四音琶音（C5-E5-G5 等），断连两音下行，升级四音和弦；总音量默认 −12 dB，与旁白分轨，音效期间旁白 ducking −6 dB；每次 ±10–20 音分随机防疲劳；首次用户手势后创建/恢复 AudioContext，尊重系统静音与字体/动效偏好。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 运行时 | 【HUD 与连击可视化】顶部常驻“Lv 徽章 + XP 进度条（当前/下一级数值 + 百分比）+ 连击计数/倍率 + 最高连击”：XP 变化用 300–500ms 数字滚动（复用现有 counterUp 预设思路）；连击 ≥3 时倍率徽章每 1s 呼吸 1.04 倍（避免持续抖动）；投影模式字号 ≥28 设计像素、高对比；连击同时用数字 + 图标 + 文字（不单靠颜色）；教师可一键隐藏积分只显示星级，避免公开比较。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 编辑器 | 【检查器“游戏化”分区】在项目级 / 页面级 / 节点级新增配置：启用 XP、连击、Score；每节点基础分、是否计连击、是否首答计分；等级阈值表；连击档位与断连规则；限时窗口；连击保护次数；速度加分权重；是否保存本地进度；并内置“XP 预算估算器”——按当前模板计分节点数实时算出总 XP 与每级达成点，提示“预计首次升级 2–3 题、全程 5 次升级”，支持一键套用推荐参数包。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 编辑器 | 【交互触发型组合动画预设】为 AnimationPreset.trigger 增加 correct / wrong / comboTier / levelUp 四个交互触发类型，并新增 4 个组合预设：答对反馈、连击升级、升级庆祝、答错轻提示。每个预设以一串 cue sheet 驱动多节点多属性时间线（例如答对：选项 pop 180ms → 数字上浮 700ms → 粒子 600ms；升级：横幅 500ms + 粒子 1500ms + 进度条填充 600ms），让模板作者一键得到“连续多动画”，直接针对“像看 PPT”的体感问题。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |
| 模板 | 【11 套教学模板接入 5 级阶梯】为光合作用、勾股定理、山居秋暝、凸透镜成像、丝绸之路、水循环、酸碱中和、分数入门、火场逃生、Python 入门等模板各定义 5 个等级名与 5 个知识点分段（阈值 0/60/150/280/450/660），每页对应 1 类互动；首页显示“本课目标：达到 Lv5”；结尾生成评级卡（S/A/B/C + 准确率 + 最高连击 + 掌握度 + 建议复习页）；并按节点数自动缩放 XP 预算（目标总 XP ≈ 最高阈值 × 1.1–1.25）。 | 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制 |

### 6.1 课堂场景游戏化机制取舍（无个人终端的大屏课堂 · 40 分钟课时 · 教师控制）

- [高 · 运行时] 新增「课堂计分 HUD + 小组积分变量」：在现有 project.variables / src/shared/expression.ts 变量体系上扩展 team1..team6 分数字段，运行时在舞台顶部常驻可隐藏 HUD；支持 2–6 组、+1/+2/+3/−1、理由标签、撤销栈 ≥30 步、本轮/累计双视图。默认只显示小组分与名次，绝不显示个人名次；提供教师一键「隐藏榜」「隐藏分数」。
- [高 · 运行时] 新增「随机抽选」互动节点（NodeType 增加 randomPicker）：流程＝讨论倒计时（默认 30 秒，可调 15–90 秒）→ 抽小组（默认）/抽个人 → 1.2–2 秒大字动画 → 「跳过」按钮（默认每人每节 1 次）→ 一轮无放回 → 免抽名单。抽前固定显示「答错不扣分、可请同伴补充」；记录每节抽选次数，第 4 次后提示注意强度。
- [高 · 运行时] 重做 quizChoice 反馈闭环（src/runtime/quizView.ts）：提交后 200–400ms 内给出对错动效与解析卡，错误选项附一句「为什么它很有诱惑力」的归因；答题后显示「全班/小组正确率」而非名次；教师控制条按阈值弹出建议：>80% 继续、40–80% 发起 60 秒同伴讨论、<40%（或 <60% 重讲线）教师重讲并一键进入 2 分钟复盘页。
- [高 · 运行时] 计时器节点（src/runtime/timerView.ts）改为三模式：默认「正计时 + 不限时」；「限时挑战」需教师显式开启（默认 30 秒/题，多步题 90 秒）；新增「自我挑战」记录小组/个人最好用时但不设硬截止。取消红黄绿变色与最后 5 秒闪红，新增「隐藏计时」「暂停」「延长 30 秒」，计时状态写入 accessibleText 供读屏播报。
- [高 · 模板] 给 11 套教学模板（photosynthesis、pythagoras、opticsLens、waterCycle、chemistryNeutralization、fractionIntro、poemMountainAutumn、silkRoad、fireSafety、pythonBasics、englishAirport 等）统一加「40 分钟课堂回合」骨架：0–3 分钟热身送分题 2–3 题 → 3–5 个「讲 5–8 分钟 + 互动 2–3 分钟」回合 → 5 分钟错题复盘 → 1 分钟颁奖收束；每回合结尾自动串联一段「入场→提问→揭晓→反馈→庆祝」连段动画，减少教师点击次数。
- [高 · 编辑器] 编辑器增加「课堂控制条」与「开课模式」（src/stores/editor.ts + 播放器）：可绑定教师快捷键（+1/+2/−1、Z 撤销、空格暂停、H 隐藏计时、N 下一回合、跳过抽选、结束颁奖），触控控件 ≥64px；控制条在学生大屏视角完全隐藏，仅教师机可见/可唤出。
- [中 · 声音] 内置课堂反馈音效包（6 个）：正确（短促上行）、错误（柔和下行）、倒计时到、撒花、抽中、连击升调；导出 HTML 时内联；默认音量 60–70%，同一音效 150ms 去抖，复用现有 muted 状态与 plc-mute 按钮做全局静音；不使用惩罚性/羞辱性音效。
- [中 · 导出] 离线导出的课堂会话存档与匿名回顾：导出 HTML 仍用 localStorage 保存每组得分、每回合正确率、复盘题；提供「再来一局/清零本轮」与「导出课堂回顾」（PNG 或 CSV，仅小组聚合数据，默认不含姓名、不含个人名次）；首次导出时提示课堂数据不得用于成绩或评优。
- [中 · UX/课堂] 「连击 + 颁奖」微交互（复用现有 48 种动画预设与 effect 节点）：小组连续 2 题正确触发 ≤600ms 的火焰/升调反馈，断连用柔和提示；结算页用领奖台/撒花；全部持续动效遵守 reducedMotion；一屏同时只允许一个主特效，避免满屏闪动与噪音。
- [高 · 运行时] 合规默认值与隐私开关（运行时 + 导出）：随机抽选只用座号/小组名，不强制真实姓名；默认不生成个人排行榜；排行榜组件默认关闭「与评优挂钩」并附风险提示；帮助面板写明依据（珠海 2025 十条「不得使用教育APP公布学生成绩排名」「不得与学分、成绩和评优挂钩」、教育部 JY/T 0643—2025 未成年人信息保护要求）。
- [低 · 模板] 个人进步徽章（铜/银/金三档）：基于个人最好成绩或参与回合数，每节最多 1 枚，文案采用信息性表述（「你掌握了……」），永不显示班级名次，不与实物兑换绑定；模板里预置 2–3 个可触发场景。

### 6.2 第 01 轮专题调研：动机理论 / 失败与生命 / 心流 / 过度游戏化

- [高 · 运行时] 新增运行时「反馈导演」（FeedbackDirector）：统一订阅答题/拖拽/连线/排序/填空/滑块的判定事件，在 ≤100ms 内触发三段式反馈（即时色闪 + 缩放 0.1s out / 0.15s back → 粒子/数值 200–350ms → 收敛 ≤400ms），按小/中/大三档自动选参；同一事件只由一个通道负责；支持降级为纯色闪的弱设备/低动态模式。
- [高 · 运行时] 秒级重试闭环：答错后 350–550ms 恢复可交互（需读解析时 ≤900ms），不扣分、不重置整页，只重置当前题变量（复用现有 resetVariable）；内置提示阶梯（错 1 标步骤、错 2 给一句策略、错 3 展开解析并允许重做）；错题进入本关结尾的「复习队列」，间隔 ≥2 题后重做一次。
- [高 · 模板] 把 11 套教学模板从「一次性测验」改造成 3–5 关的关卡链：每关有明确目标、6–15s 一次动画节拍、关尾有「差一点/险胜」结算；顶部用掌握度星/进度环替代分数条；优先改「火场逃生」「Python 入门」「光合作用」三套做示范。
- [高 · 编辑器] 编辑器新增「游戏循环」属性面板：生命/能量条、连击、掌握度、关卡目标、提示阶梯、反馈强度档（小/中/大/关闭）、难度三档与「学生自选难度」开关；全部编译为变量 + 条件分支，默认模板禁用排行榜；提供实时预览让作者感受 100ms 反馈与重试节奏。
- [中 · 声音] 内置 WebAudio 程序化音效库（答对、答错、连击、升级、倒计时、过关），零外部素材、可随独立 HTML 内联导出；重复音效做 ±5–10% 音高随机；并发 ≤4 路；全局静音 + 音量记忆；所有音效配视觉等价（色闪/文字），适配无声课堂。
- [中 · 运行时] 自适应难度：按最近 8–10 题正确率滑动窗口自动升/降档（>90% 升，<60% 降并加提示），关卡入口同时提供「轻松/标准/挑战」三档自选；档位与通过率写入变量，供导出报告回收校准。
- [中 · 模板] 模板内置「先猜后讲」生产性失败片段：核心概念页前插入 1 道不计分、无惩罚的预测题（用现有拖拽/排序/热点/连线节点拼装），无论对错都进入「你的答案 vs 标准解」对比页，再开始讲解。
- [中 · UX/课堂] 过关悬念与「接近胜利」反馈：Boss 关结算显示「还差 X 题通关」「本次仅差 1 步」；失败页主标题用「你已掌握…，还差…」并配醒目的「再来一次」主按钮，避免「你失败了/又错了」；重试按钮 ≤1s 内可点。
- [中 · 导出] 导出 HTML 增加离线「学习报告」：一次通过率、平均重试次数、每题首次正确率、错题清单、各关用时；教师端可查看匿名汇总（不排名、不显示姓名）；让 80–85% 成功率目标有真实数据可校准。
- [中 · 运行时] 动画节拍链：页面入场由「整屏同时出现」改为可编排的 0/150/300ms 级联，并支持在页面时间轴标记节拍点（每 6–15s 一次微动效）；翻页用 300–500ms 转场，把多动画做成连续体验而非单页内的孤立效果。
- [中 · 模板] 在「火场逃生」做「3 条命 + 练习模式」示范关：答错扣 1 心，连对 3 题回 1，心用尽自动进入不限次、不扣分、即时补满的练习模式，主线不阻断；把规则写进模板说明页供教师复用。
- [低 · UX/课堂] 编辑器内「反馈文案检查器」：lint 能力归因词（聪明/笨/又错了/基础差）、超长反馈（>40 字）、缺失「下一步」、以及只有对错没有讲解的题目；给出基于「这一步因为…，下一步试试…」的改写建议。
- [低 · 运行时] 可访问性与课堂安全预设：自动遵循 prefers-reduced-motion（关闭震屏/粒子/大幅缩放）；校验闪光 ≤3 次/秒；音效与动效独立开关；提供「投影安静模式」（默认无色闪，仅保留缩放 + 文字）。

### 6.3 进度条 / 里程碑 / 解锁与关卡节奏

- [高 · 运行时] 【章节进度 HUD】运行时顶部/右下常驻 5 段进度条（导入/探究/练习/挑战/总结）：当前段高亮，显示「第 2 步 / 共 5 步」；推进用 320ms easeOutCubic 填充，到里程碑 tick 弹跳 180ms（scale 1→1.25→1）；单调不回退；首屏把封面与学习目标计为已完成（11 页模板约 18% 预填）。实现：ProjectSettings 增加 progressHud 配置，新建 src/runtime/progressHud.ts，在 player.ts 的 gotoPage/页面切换处驱动；章节按新增的 Page.section 分组，缺省按页面均匀切 5 段。
- [高 · 运行时] 【ProgressNode 升级为分段里程碑条】现有 progress 节点只有静态 value 0–100（src/shared/types.ts:356-369）。新增 segments:[{label,weight,icon}]、valueVariable（绑定 quiz 写入的 correct/wrong 或 score 变量）、autoFromPages、prefill、neverRegress、milestones:[50,75,100]、tick 动画与到达短音；保留旧字段向后兼容，同步改 components/editor/inspector/fields/ProgressFields.vue。
- [高 · 运行时] 【软解锁门禁】给 Page 增加 lock?:{condition:Condition, hint:string}（或新增 LockNode），复用 quiz 已写入的变量（src/runtime/quizView.ts:236）。未解锁页显示锁图标与「完成第 3 步解锁」，距解锁 ≤2 步才显示「还差 1 步解锁 X」；教师/演示者按 T 或设置开关一键全解锁，保证课堂投影能自由跳页；锁定页不参与自动翻页与顺序前进。
- [高 · 运行时] 【掌握度结算与需巩固回看】课程/章节结束按正确率给三档：≥85% 已掌握（3 星）、60–84% 熟练（2 星）、<60% 需巩固（1 星）；列出需复习知识点按钮，点击 gotoPage 直达对应页；不显示扣分/降级动画；支持「再做一次」无惩罚重试；可另加挑战关（5–6 题跨 3 知识点）通过后升为已掌握。
- [高 · 导出] 【离线进度持久化】导出 HTML 在 localStorage 写 pixi-lowcode:progress:<projectId>:v1 = {pageIndex, visited[], results{}, bestScore, badges[], updatedAt}，写入节流 400ms；重新打开续学；提供「清除学习记录」；只存本机不上传。运行时变量目前只在内存 Map（src/runtime/player.ts:143，resetVariables 约 1219 行），刷新即归零，须先补持久化再谈「永不倒退」。
- [高 · 模板] 【模板章节化与首屏预填】把 11 套教学模板按 4–5 章重排：每章 2–3 页、章末一次 2–3s 过场 + 小结算 + 解锁下一章；每课 8–12 个关卡；把封面/学习目标计为已完成节点实现约 15–20% 预填；先改光合作用、勾股定理、火场逃生、凸透镜成像 4 套验证，再推广到其余教学模板。
- [中 · 模板] 【学习路径/任务地图页】在 5 套主推教学模板首页后加 1 页地图：5 章 × 8–12 个节点，节点 4 态（完成✓ / 当前高亮脉冲 1.0→1.06 / 未解锁锁 / 需巩固!），图标+文字+颜色三重编码；点击已解锁节点用 gotoPage 直达；先用现有 stepper/progress/effect/button 组合落地，运行时 HUD 完成后改为同一数据源。
- [中 · 运行时] 【课内连击替代每日连胜】不引入每日打卡/断签；改为课内连对 combo：连对 2/3/5 题飘「连击 ×2/×3/×5」并升级短音，断连只重置连击不清进度；若做跨日学习日历，参考 Duolingo Streak Freeze 给 1–2 次容错（两个 Freeze 时 DAU +0.38%），不写惩罚文案。
- [中 · 声音] 【三档庆祝与可跳过】单题微庆祝 0.6–1.2s（飘字+短音，≤100ms 起效）；章节里程碑 2–3s（过场/checkmark 弹跳+短音）；整课结算 4–8s（星级间隔 100–150ms 逐个弹出、分数滚动 300–600ms、彩带），一节课只 1 次；输入阻塞 ≤1s 且点击/空格可跳过；prefers-reduced-motion 降级为淡入+文字；庆祝音 ≤400ms 并受全局静音开关控制。
- [中 · 编辑器] 【编辑器章节/里程碑/解锁配置】Inspector 新增「章节与解锁」面板：页面拖入章节、每章权重与里程碑图标、解锁条件（复用 Condition 变量+操作符+值）；校验：章节覆盖全部页面、引用变量已定义、至少一个入口可到达；模板 helper 增加 section()/unlockWhen()；左侧页面列表与时间线显示章节分组。
- [中 · UX/课堂] 【进度可访问性】HUD 与 progress 节点：role=progressbar + aria-valuemin/max/now + 可见「第 X 步 / 共 N 步」；仅步骤切换时用 aria-live=polite 播报一次（不要逐帧）；状态用图标+文字+颜色三重编码，对比度 ≥4.5:1；200% 缩放不破版；reduced-motion 下保留颜色/文字变化，把弹跳缩到 ≤1.05 或改淡入。
- [低 · 模板] 【挑战关 / 传奇关】每课末尾解锁 1 个综合挑战：5–6 题、覆盖 3 个知识点（各 2 题）、可无限重试、通过后给「已掌握」星徽并解锁下一课；在学完后 10–16 分钟或下次打开时出现（对标 Khan Mastery Challenge 与 Duolingo Legendary）；先在 3–5 套模板试点。
- [低 · 运行时] 【过场加载配速】导出/章节过场耗时 0.8–1.5s 时用前慢后快曲线：前 30% 时间只走 15–20% 进度、最后 30% 时间走 50% 以上，不要在 80% 后停顿；≤1s 不显示进度条，1–10s 用循环动画，≥10s 才显示百分比+取消。

### 6.4 任务 / 挑战 / 徽章 / 收集与成就（第 01 轮专题调研：每日/每周任务、成就与徽章、收集系统、宝箱与随机奖励、赛季/通行证、完成主义与变率奖励、过度理由效应）

- [高 · 运行时] 在 src/runtime/player.ts 旁新增无框架依赖的 questEngine（随导出运行时一起打包）：复用现有 variables 条件系统，并新增内置事件计数（quizChoice/fillBlank/matching/sortable/hotspot/slider/stepper/timer 的完成、首次尝试正确、用时、提示次数、连对），维护 challenges / badges / collection 三张表，状态按 projectId 写入 localStorage（带 schema 版本号与『清空记录』），事件到反馈延迟 ≤100ms。
- [高 · 运行时] 挑战做成数据定义而非硬编码：ChallengeDef = { id, chapter, tier(E/M/H), event, condition, target, xp, badgeId? }；每课件默认 6–9 个挑战、每个 60–180 秒；支持表现型条件（首次尝试正确率 ≥80%、无提示完成、限时内完成）；默认规则『错题只扣星不扣进度，重试 2 次后给解析』。
- [高 · 编辑器] 新增『任务与成就』编辑面板（与变量面板并列）：可视化配置挑战（条件、目标、难度、奖励点）、徽章（图标/名称/故事句/稀有度/目标获得率/条件）、图鉴（8–12 格、里程碑）；写入 Project 顶层 quests/badges/collection 字段，旧项目缺省即不启用；面板显示获得率估算提示（>30% 建议改星级/进度条）与 5 人复述测试清单。
- [高 · 模板] 给 11 套教学课件各配默认『3 章 × 2–3 挑战 + 6–8 徽章 + 8–12 图鉴』：如《光合作用》——光反应/暗反应配对全对（银）、探究室找到最适 CO₂ 浓度（银）、随堂检测 4/4 首次尝试正确（金）；《勾股定理》——分层闯关两页作为基础/进阶挑战 + 一道综合应用题 Boss 题；默认首个挑战 60–90 秒可完成并在开局真实预填 1 格图鉴；产品演示/数据大屏/融资路演模板不启用任务系统。
- [高 · 声音] 接入 3 档成就音效（约 0.8s / 1.2s / 2.0s），在 toast 停稳的那一帧触发；提供全局『成就音效』开关与课堂静音按钮（复用现有静音/旁白基础设施）；课堂投影模式仅金档出声；reduce-motion 时禁声、禁粒子；音效资源本地内嵌，导出 HTML 不产生网络请求。
- [高 · UX/课堂] 落地成就解锁 toast：入场 300ms、停留 1800/2200/2600ms、退场 280ms、64–128px 图标、30–50 粒子 1s；同屏 1 条、FIFO 队列、间隔 ≥8s、ESC/点击可关、不遮挡测验解析与正在播放的动画；新增『成就/图鉴』回看页（未获得显示剪影与获取路径）；进度提示只在 25/50/75/100% 四档触发。
- [中 · UX/课堂] 投影模式 vs 学生自探模式：投影模式（教师机）隐藏个人昵称与个人排行，只显示『全班进度条 + 共享目标』（如全班完成 80% 挑战解锁一个班级徽章），默认关闭随机奖励与每日任务；学生自探模式开放个人挑战、徽章与收集图鉴。
- [中 · 导出] 独立 HTML 导出增加『包含任务/成就/图鉴』选项与离线持久化：localStorage key 形如 plc:{projectId}:v1；按『学习会话』（首次打开起算 24h 或教师设定的重置点）而非硬性日历日刷新；导出文件不含任何网络请求；提供『清空本机记录』；在导出说明中写明按本机日期刷新与单机存储限制。
- [中 · 编辑器] 教师可调参数面板：挑战数（3–5 滑杆）、徽章稀有度目标（5%–30% 三档预设）、是否启用『知识宝箱』（默认关闭；开启时强制显示概率与『连续 5 次必出』保底，禁止付费与倒计时）；附一行伦理提示文案与默认值来源说明。
- [中 · 运行时] 过度理由与完成主义防护写入运行时默认值：奖励条件只用表现型（首次正确率、无提示、限时）与内容推进；不提供实物/积分兑换；不公开排名；100% 达成只给荣誉性奖励（称号/封面/徽章边框）；隐藏成就最多 1 个并单独计数；所有未获得条目显示剪影与获取提示。
- [低 · 模板] 在 20 套模板的『加载与指引』里加入首课 90 秒引导：真实预填 1–2 个图鉴格（endowed progress 10–20%），先完成一个最容易的挑战再展开完整任务板与徽章墙，避免第一屏出现 0% 进度与整墙灰色图标。
- [低 · UX/课堂] 给投屏课堂提供『教师确认』与课堂码兜底：离线环境下若学生修改本机时间或存档，教师可现场确认挑战完成；课堂码把同一节课的状态绑定到同一『学习会话』，防止靠改系统日期刷每日任务。

### 6.5 连胜 / 每日目标 / 习惯与留存机制（游戏化学习专题调研 · 第 01 轮）

- [高 · 运行时] 运行时新增本地进度域 progress 与统一事件：新建 src/runtime/progress.ts（状态约 120B JSON：current/longest/lastActiveDay/freezes/repairUntil/weekCount/history7/revivalsUsed），由 Player 统一持有。把 quizView 的 setVariable('correct'/'wrong')、fillBlank/matching/sortable/stepper/slider 的完成回调统一为 emitProgress({kind, nodeId, pageIndex, quality})；每天首个 quality≥1 的有效节点才续签（每天只 +1，重复同一节点不计）。向表达式暴露只读变量 streak / todayGoal / weekProgress，供 condition、branch 与动态文本读取。验收：完成 1 个有效节点后 streak+1、刷新保持、重复做同一节点不增加。涉及 D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode/src/runtime/player.ts 与 quizView.ts。
- [高 · 运行时] 冻结与补签状态机：断签后 48 小时内完成 2 个复习节点自动“补签”（Earn Back）；断签只清 current、永久保留 longest 并展示“历史最长 X 天”；冻结上限 2（第 7 天赠 1–2 张、每周补 1 张），支持周末自动抵扣；每学期 1 张复活券（完成 3 节点恢复历史最长，对应 Streak Revival）。状态迁移发出 ui 事件：streak:increment / streak:broken / streak:repaired / streak:milestone。验收：模拟跨 1/2/3 天未学习分别得到 正常 / 补签 / 清零三种结果，且 longest 永不被覆盖。
- [高 · 运行时] 课堂模式与周目标：Player 增加 mode = 'class' \| 'student' \| 'off'。class 模式下只计“班级共同进度”（今日 X/Y 人完成、本周全班累计 Z 次）与班级连胜，不写个人 streak；student 模式才启用个人日连胜与冻结。控制条加“暂停连胜”按钮（老师随时可关）；周目标默认“每周 3 次”（可配 2–5 次），跨周清零但保留历史最长。验收：同一课件切换模式后 HUD 显示不同；class 模式下 localStorage 不写个人记录。
- [高 · 模板] 11 套教学课件各加 2 页“今日任务 / 连胜复盘”+ 周目标卡：开课页放 3 个由易到难的任务（例·光合作用：①15 秒选对光反应产物 ②把 4 个步骤排序 ③答对 2 道随堂测验；例·勾股定理：①说出 a²+b²=c² ②完成 1 道变式 ③连线配对 3 组），第 1 个必须 15 秒内可完成；结尾页显示“今日连胜 +1 / 本周 2/3 次 / 历史最长 6 天”的复盘卡 + 一张“如果（时间+地点+触发）……我就（打开第 X 页做 1 个任务）”计划卡。模板默认课堂模式，学生导出时切自学模式。
- [中 · 模板] 新增 2 套游戏化示范模板（或改造 2 套已有模板）：①“每周 3 次·复习闯关课”——按周目标设计 3 次 5–8 分钟活动（周二新知、周四实验、周末复盘），每次只要求 1 个有效节点；②“学期连胜·知识树”——8 周学期目标，含补签、复活券、里程碑（3/7/14/30 天）示例页，老师可直接复制。首页模板筛选加入“每日目标 / 连胜”标签。
- [高 · 编辑器] 项目设置新增“游戏化与目标”页：在 src/components/ProjectSettingsDialog.vue 与 ProjectSettings 类型中加 gamification: { enabled, mode: 'class'\|'student'\|'off', dailyGoalNodes: 3\|5\|8, dailyGoalMinutes: 5\|10\|15, weeklyTarget: 3, maxFreezes: 0\|1\|2, milestoneDays: [3,7,14,30,100], showLongest, allowRevival }；提供“模拟跨天”调试按钮（把 lastActiveDay 回拨 1/2/3 天验证断签、补签、复活界面）、“重置所有学习者进度”与进度码导入/导出。
- [中 · 编辑器] 节点级“计入连胜/任务”开关：场景节点新增 streak?: { counts: boolean; weight: number; oncePerDay: boolean }，默认 quiz/fillBlank/matching/sortable/stepper = counts:true、weight 1（复习页可设 0.5），flipCard/tabs/hotspot/chart/视频 = false；右侧“今日任务来源”面板列出本页计入三个日任务的节点，防止老师用旧节点刷进度；旧项目按节点类型补默认值（schema 迁移，不破坏现有 pixi-lowcode/v1 数据结构）。
- [高 · 导出] 独立 HTML 的本地进度持久化与降级：导出时把 gamification 配置内联进 plc-options / 项目 JSON；progress.ts 统一读写 localStorage（key 含 projectId+schemaVersion，约 120B JSON），全部 try/catch，file:// 写入失败退化为内存态并在 HUD 提示“本次进度不保留”；ExportDialog 新增两个预设——“课堂演示（不记连胜，只显示进度条与班级共同进度）”与“学生自学（记连胜、冻结、周历）”；导出页首屏显示“进度仅保存在本机浏览器”。涉及 src/runtime/export-entry.ts、src/shared/exportHtml.ts、src/components/ExportDialog.vue。
- [中 · 导出] 离线“进度码”与学期汇总：运行时生成短码（JSON→base64url：projectId、current、longest、freezes、weekCount、history7、completedNodes、正确率），HUD 提供“复制我的进度码 / 粘贴恢复进度”；按开课页的顺序“恢复/合并”，不记录姓名、不排名；教师可在结课页让学生粘贴收集，得到“最长连胜、周完成次数、完成节点数、正确率”四项形成性评价数据。
- [中 · 声音] 连胜、里程碑与断签音效包：续签 120–180ms 两音上行（C5→E5 或 E5→A5）；里程碑（3/7/14/30/100）三音上行 + 轻和弦 ≤1.0s，配 0.8–1.2s 粒子；断签与补签用中性柔和提示音，不播“失败”负音；旁白播放时音效 ducking 到 30%，默认音量 60%；提供“仅视觉反馈”与静音；prefers-reduced-motion 下取消弹跳与缩放。验收：连续 3 次续签音效不叠加刺耳、不遮挡旁白。
- [中 · UX/课堂] 顶部“连胜/目标 HUD”与无障碍：24–32px 常驻条“连胜 3 天 · 今日 1/3 · 本周 2/3”，点击展开 7 格周历（含冻结 1/2、历史最长、复活券）；用 aria-live=polite 文本公告“连胜 +1，当前 3 天”，不依赖火焰图标与颜色；断签文案中性：“新的一段开始，历史最长 12 天”，不写“你失去了……”；提供“暂停连胜（病假/假期）”入口；对比度 ≥4.5:1；课堂模式只显示“今日完成 12/30 人”的班级条。
- [中 · UX/课堂] 断签后 7 天“温和回归”流程与假期保护：断签当天显示“补签 1/2：完成 2 个复习节点即可找回”或“要找回最长 15 天连胜吗？完成 3 个节点（每学期 1 次）”；断签 7 天后只显示“从 1 天重新开始，历史最长保留”，不出现损失文案；项目可标记假期/考试周，期间自动消耗冻结或暂停计数；周目标未完成只做 1 次周日提示，不做连续弹窗。

### 6.6 第 01 轮专题：XP / 等级 / 得分 / 连击（combo）机制

- [高 · 运行时] 【计分状态机】新增 src/runtime/scoring.ts，给 NodeView 增加 onEvaluate({correct, partial, attempt, elapsedMs}) 统一上报入口，由 quizView / fillBlankView / sortableView / matchingView / sliderView 共用一个结算函数（现状是各视图直接 setVariable('correct'/'wrong')）；状态含 xp、level、score、combo、maxCombo、attemptsByNode，并写入内置变量 __xp/__level/__combo/__maxCombo/__score 供现有 setVariable/add 与 branch 条件使用；按节点记录 attempt：首答 100%、二答 20%、之后 0，重复作答不推进连击（防止“再做一次”刷分）。
- [高 · 运行时] 【连击规则】实现连续答对连击：3/6/9 连进入 Score 档 ×1.5 / ×2 / ×3（封顶 ×3，仅挑战模式可显示倍率）；XP 只加小额奖励 min(10, floor((streak−1)/2))（全对 15 题约 +49 XP，≤20% 总 XP）。答错只清零连击、不扣 XP；提示/解析不断连；每课 1 次“连击保护”；默认不限时，限时挑战模式取 8s（投影）/15s（自学）/3s（街机），解析、转场与暂停时冻结计时。
- [高 · 运行时] 【反馈编排 cue sheet】新增 feedbackBus：每次答对在 100ms 内叠加 5–8 个微响应——选项 scale 1.0→1.12→1.0（180ms back ease-out）、描边 120ms、+XP 数字上浮 32px/700ms、6–8 粒子、tick 音；3/6/9 连里程碑叠加 20–30 粒子 + trauma 0.3–0.5 震屏（trauma²，decay 1.2/s，最大偏移 12×8 设计像素，roll ≤0.06rad）+ 徽章 squash 1.25/0.8→1（180ms）+ 可选 50–100ms 顿帧，并按 0ms 弹跳→60ms 粒子→120ms 数字→300ms 下一题入场编排；升级用 15–25 粒子上飘 1–3 m/s、1–2s + 横幅 400–600ms + 暂停 1.2–1.8s；答错只红框 200ms + 数字 300ms 下沉淡出；连击越高动画时长按 400→320→260ms 压缩。
- [高 · 声音] 【零素材合成音效】新增 src/runtime/soundSynth.ts（WebAudio 振荡器/噪声合成，独立 HTML 离线导出零音频资产）：连击每步 +1 半音，倍率 1.06^step（2^(1/12)），到 +12 半音（一个八度）后转五声音阶循环或叠层；单音 80–120ms；combo 判定间隔取 1000ms；3/6/9 连转为三音/四音琶音（C5-E5-G5 等），断连两音下行，升级四音和弦；总音量默认 −12 dB，与旁白分轨，音效期间旁白 ducking −6 dB；每次 ±10–20 音分随机防疲劳；首次用户手势后创建/恢复 AudioContext，尊重系统静音与字体/动效偏好。
- [高 · 运行时] 【HUD 与连击可视化】顶部常驻“Lv 徽章 + XP 进度条（当前/下一级数值 + 百分比）+ 连击计数/倍率 + 最高连击”：XP 变化用 300–500ms 数字滚动（复用现有 counterUp 预设思路）；连击 ≥3 时倍率徽章每 1s 呼吸 1.04 倍（避免持续抖动）；投影模式字号 ≥28 设计像素、高对比；连击同时用数字 + 图标 + 文字（不单靠颜色）；教师可一键隐藏积分只显示星级，避免公开比较。
- [高 · 编辑器] 【检查器“游戏化”分区】在项目级 / 页面级 / 节点级新增配置：启用 XP、连击、Score；每节点基础分、是否计连击、是否首答计分；等级阈值表；连击档位与断连规则；限时窗口；连击保护次数；速度加分权重；是否保存本地进度；并内置“XP 预算估算器”——按当前模板计分节点数实时算出总 XP 与每级达成点，提示“预计首次升级 2–3 题、全程 5 次升级”，支持一键套用推荐参数包。
- [高 · 编辑器] 【交互触发型组合动画预设】为 AnimationPreset.trigger 增加 correct / wrong / comboTier / levelUp 四个交互触发类型，并新增 4 个组合预设：答对反馈、连击升级、升级庆祝、答错轻提示。每个预设以一串 cue sheet 驱动多节点多属性时间线（例如答对：选项 pop 180ms → 数字上浮 700ms → 粒子 600ms；升级：横幅 500ms + 粒子 1500ms + 进度条填充 600ms），让模板作者一键得到“连续多动画”，直接针对“像看 PPT”的体感问题。
- [高 · 模板] 【11 套教学模板接入 5 级阶梯】为光合作用、勾股定理、山居秋暝、凸透镜成像、丝绸之路、水循环、酸碱中和、分数入门、火场逃生、Python 入门等模板各定义 5 个等级名与 5 个知识点分段（阈值 0/60/150/280/450/660），每页对应 1 类互动；首页显示“本课目标：达到 Lv5”；结尾生成评级卡（S/A/B/C + 准确率 + 最高连击 + 掌握度 + 建议复习页）；并按节点数自动缩放 XP 预算（目标总 XP ≈ 最高阈值 × 1.1–1.25）。
- [中 · 模板] 【60 秒钩子 + 双模式编排】每套模板前 60–90 秒安排 2 道必对简单题，保证 60–120 秒内首次升级并建立首次连击；每套模板提供“课堂投影模式”（8s 限时抢答、大号 HUD、Esc 暂停、可选全班连击）与“自学探索模式”（不限时、无连击压力、以热点/翻转卡片为主）；每 3–5 分钟安排一次机制变化或升级节点。
- [中 · 导出] 【离线导出自带存档与开关】exportProject.ts 打包时内嵌 scoring 运行时、合成音效与默认参数；导出对话框新增开关（启用游戏化 / 保存本地进度 / 显示积分 / 重置进度）；localStorage 存 {totalXp, level, bestCombo, weeklySessions, badges, version}；file:// 下 localStorage 不可用时降级 sessionStorage 并在开屏提示“本次进度不保留”；导出包提供重置进度按钮与固定 exportSchemaVersion；开始页显示“本次目标 Lv5”。
- [中 · 运行时] 【Mastery 评级与个人最佳】结果页计算 mastery = 0.60×accuracy + 0.25×completion + 0.15×comboAttainment；S≥90 / A≥80 / B≥65 / C≥50 / D<50；拆解展示准确率、完成度、最高连击与错题回顾页；保存并对比“个人最佳”，默认不显示班级排行榜；教师可选开启“全班共同 XP 进度条”或“全班连击”（任一学生答对即维持连击，把 solo combo 转成 group chain combo）。
- [中 · UX/课堂] 【无障碍与防疲劳设置】跟随 prefers-reduced-motion 自动关闭震屏/粒子/顿帧（保留颜色 + 文字 + 音效）；设置面板提供震屏强度 0–100%（默认 70%）、减少闪光（大闪 ≤3 次/秒，WCAG）、音效开关与音量；顿帧 ≤150ms 并缓冲输入；静音与全减弱下仍能靠数字/文字/图标读懂结果；连击 HUD 使用 aria-live polite 播报“答对，连击 3，倍率 1.5 倍”。
- [低 · 运行时] 【挑战关模式（独立于等级）】为已完成模板生成 60–90 秒限时冲刺：从该模板互动节点抽 8–10 题，8s/题，连击 ×1.5/×2/×3，速度奖 ≤20% 且只加不扣，Score 与 XP 分离、不影响 Mastery；结果页展示 S/A/B/C + 最高连击 + 个人最佳；用于课堂收尾、复习课与展示日，避免常规自学被计时压力污染。

## 七、对应运行时 / 模板 / 编辑器文件（待设计定稿阶段汇总）

- 运行时：`src/runtime/player.ts`、`animator.ts`、`styles.ts`、`basicViews.ts`、`quizView.ts`、`matchingView.ts`、`sortableView.ts`、`fillBlankView.ts`、`sliderView.ts`、`stepperView.ts`、`timerView.ts`、`tabsView.ts`、`effectView.ts`、`export-entry.ts`
- 共享类型与校验：`src/shared/types.ts`、`defaults.ts`、`validation.ts`、`transitionOptions.ts`、`animationPresets.ts`（如存在）
- 编辑器：`src/components/editor/*`、`src/stores/editor.ts`、`InspectorPanel.vue`、`AnimationPanel.vue`、`TimelinePanel.vue`
- 模板：`src/templates/*`（20 套，优先 11 套教学课件与组件奇境）
- 导出：`vite.runtime.config.ts`、`src/lib/exportExtras.ts`、导出 HTML 独立验证

