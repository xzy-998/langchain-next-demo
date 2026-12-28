# 第 08 轮：课堂竞争与多人 / 团队模式（Kahoot / Quizizz / Blooket / Gimkit / Wordwall 玩法拆解、团队合作、课堂仪式、竞争风险、单设备大屏玩法与离线落地方案）

- 调研时间：2026-12-26 08:16（调研阶段第 8 轮）
- 调研规模：6 个方向并行联网调研、234 个去重来源、60 个代表案例、92 条落地建议（高优先级 48 条）
- 调研问题：主流课堂竞答产品玩法机制拆解、团队合作模式与公平性、课堂即时反馈与仪式、竞争与公开排名的动机风险证据、单设备大屏多人玩法、pixi-lowcode 离线优先的课堂竞争落地方案
- 原始结构化结果：`08-classroom-competition.raw.json`（各方向完整字段与全部来源链接）

## 一、来源清单

- [Poll Everywhere Help — Question Flows in Poll Everywhere 2.0（已抓取核实）](https://support.polleverywhere.com/hc/en-us/articles/53795982333851-Question-Flows-in-Poll-Everywhere-2-0)
- [Remotion UI 文档 — Quiz Question 组件设计说明（已抓取核实）](https://github.com/riaz37/remotion-ui/blob/63e9a0a309be52dbdca6897fa7450469c311143d/apps/web/content/docs/components/(layouts-and-cards)/quiz-question.mdx)
- [Slido Community — Create and run a quiz（已抓取核实）](https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538)
- [Epson UK — Display Size Matters: Projector Screen Size（4/6/8 规则，已抓取核实）](https://www.epson.co.uk/en_GB/buying-guides/projector-screen-size)
- [RavePubs — Angles of Reflection: Too Close for Comfort?（1/6、10 弧分规则，已抓取核实）](https://ravepubs.com/angles-of-reflection-too-close-for-comfort/)
- [Edutopia — Mastering the Pace and Tone of Your Questions to Students（已抓取核实）](https://www.edutopia.org/article/mastering-the-pace-and-tone-of-your-questions-to-students/)
- [OSEP Partnership / NYSED — When to Use Opportunities to Respond & Checks for Understanding（PDF 已解析）](https://osepartnership.org/resources/file/56/download)
- [Kloc, Belo & Li (2024) — Climbing the Ladder or Falling Behind: The Role of Leaderboard Composition in User Engagement（PDF 已解析）](https://rodrigobelo.com/assets/pdf/leaderboards.pdf)
- [Yu-kai Chou — Leaderboard Design: Why Most Fail & How Yours Won't（已抓取核实）](https://yukaichou.com/gamification-analysis/leaderboard-design-definitive-guide-octalysis/)
- [KCI 2022 — The effect of time constraint presentation method on task performance（摘要已抓取）](https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002835289)
- [GitHub HassanA01/Hilal — Issue #51: delay player answer reveal until all players answered or timer expires（已抓取核实）](https://github.com/HassanA01/Hilal/issues/51)
- [CRAN exams — exams2kahoot 文档（Kahoot 时间限制允许值，已抓取核实）](https://rdrr.io/cran/exams/man/exams2kahoot.html)
- [Kahoot! Help Center — Kahoot! question types（检索摘要，原页 403）](https://support.kahoot.com/hc/en-us/articles/115002308428-Kahoot-question-types)
- [Wilson & Korn (2007) — Attention during Lectures: Beyond Ten Minutes（检索摘要，原页 403）](https://www.tandfonline.com/doi/abs/10.1080/00986280701291291)
- [JCAL (2024) — The use of leaderboards in education: A systematic review of empirical evidence in higher education（检索摘要，原页 403）](https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jcal.13077)
- [CHI 2024 — Waiting Time Perceptions for Faster Count-downs/ups Are More Sensitive Than Slower Ones（检索摘要，原页 403）](https://dl.acm.org/doi/full/10.1145/3613904.3641942)
- [SIGCSE 2023 — Providing a Choice of Time Trackers on Online Assessments（检索摘要，原页 403）](https://dl.acm.org/doi/pdf/10.1145/3545945.3569776)
- [Applied Cognitive Psychology (2026) — Retrieval Practice in the Wild: Comparing Different Multiple-Choice Question Formats on a Children's TV Gaming Site（检索摘要，原页 403）](https://onlinelibrary.wiley.com/doi/pdf/10.1002/acp.70217)
- [Nature (1995) — Legibility in lecture theatres（检索摘要，抓取失败）](https://www.nature.com/articles/370423a0)
- [UTAS — Audio Visual Standards and Specifications v2.02（ANSI/INFOCOMM 3M-2011 对比度，检索摘要，原页 403）](https://www.utas.edu.au/__data/assets/pdf_file/0004/1634953/UTAS-AUDIO-VISUAL-STANDARDS-AND-SPECIFICATIONS-V2.02.pdf)
- [ICOTS10 (2018) — Jones et al., Kahoot 竞速榜与匿名平台比较（检索摘要）](https://discovery.ucl.ac.uk/id/eprint/10086481/1/ICOTS10_4I3.pdf)
- [HKU — How different gamified leaderboards affect individual students' learning engagement, strategies, performance, and perceptions（检索摘要，原页 403）](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf)
- [希沃白板5 软件介绍（360 软件宝库，检索摘要）](https://weishi.360.cn/pcsoft/easinote/)
- [希沃白板培训实录：一块白板点亮课堂（微信公众号，检索摘要）](http://mp.weixin.qq.com/s?__biz=MzkzMjM0NDc1Mw==&mid=2247502177&idx=1&sn=1789b9a06818e3c5fb03b7f341e2c070)
- [希沃白板 5 个隐藏功能（微信公众号，检索摘要）](http://mp.weixin.qq.com/s?__biz=MzY5NjMyNTc5Nw==&mid=2247484969&idx=1&sn=8554dedd09ab5faf80654aa166d8b3eb)
- [ClassIn 帮助中心 — 教学工具（检索摘要）](http://help.eeo.cn/docs/hAT3Og)
- [兰州大学 — 线上线下混合 ClassIn 教师使用手册（检索摘要）](https://jwc.lzu.edu.cn/jwc/upload/files/N20211024203833.pdf)
- [EdTech Map — Mentimeter vs Slido 2026 对比（检索摘要）](https://kinescope.com/edtech-map/compare/mentimeter-vs-slido)
- [PLOS ONE (2022) — 手势 vs Zoom 式 emoji 鼓掌按钮实验（检索摘要）](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0270399&type=printable)
- [ERIC ED675361 — exit ticket 课堂观察研究（检索摘要）](http://files.eric.ed.gov/fulltext/ED675361.pdf)
- [chasopys 期刊 — Exit Tickets 作为教学筛查工具（检索摘要）](https://chasopys.ps.npu.kiev.ua/archive/109/8.pdf)
- [Advances in Physiology Education (2025) — 互动生理学教学策略（每 10–15 分钟一次互动，检索摘要）](https://journals.physiology.org/doi/full/10.1152/advan.00240.2025)
- [PMC6886849 — Student engagement, assessed using heart rate, shows no reset following active learning sessions（检索摘要）](https://pmc.ncbi.nlm.nih.gov/articles/PMC6886849/)
- [中国电子报 — 专家调研 15 所中小学：PPT 教学显示尺寸与观看距离（检索摘要）](https://www.cena.com.cn/tablet/20170511/87026.html)
- [J-STAGE — 类 SNS 匿名课堂系统（他人显示为“其他用户”，检索摘要）](https://www.jstage.jst.go.jp/article/isken/28/0/28_11/_pdf/-char/ja)
- [Vevox Help — Display speed scoring（检索摘要）](https://help.vevox.com/hc/en-us/articles/17543652938269-Display-speed-scoring)
- [CCTV 电视指南 — 益智类节目中戏剧冲突元素的设计和运用（检索摘要）](http://tvguide.cctv.com/tvguide/tvcomment/dssk/swqk/gbxk/tjnr/1023.shtml)
- [mypolitics 设计文档 — single-axis puzzle（先押注再揭晓，检索摘要）](https://github.com/gi-org-pl/product/blob/main/mypolitics/docs/modules/quiz/questionnaire/checkpoints/single-axis-puzzle.md)
- [维多利亚州教育部 Arc — Beyond raised hands: hearing from every student（检索摘要，页面为 SPA 未渲染）](https://arc.educationapps.vic.gov.au/learning/sites/evidence-to-action/12148/Beyond-raised-hands-hearing-from-every-student)
- [Bai, Hew, Sailer & Jia (2021). From top to bottom: How positions on different types of leaderboard may affect fully online student learning performance, intrinsic motivation, and course engagement. Computers & Education, 173, 104297.（检索摘要；ScienceDirect 403 / Augsburg 仓储超时）](https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743)
- [Li, Liang, Fryer & Shum (2024). The use of leaderboards in education: A systematic review of empirical evidence in higher education. Journal of Computer Assisted Learning, 40(6), 3406–3442.（摘要经 OpenAlex/Crossref 核实；全文 403）](https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077)
- [Tran, T. H. (2026). The FOMO Effect in Gamified L2 Writing: Learner Reactance and Motivation Under Leaderboard Pressure. JUPERAN, 5(1), 1625–1635.（PDF 已提取）](https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067)
- [Deci, Koestner & Ryan (1999). A meta-analytic review of experiments examining the effects of extrinsic rewards on intrinsic motivation. Psychological Bulletin, 125(6), 627–668.（摘要经 NCBI E-utilities 核实）](https://pubmed.ncbi.nlm.nih.gov/10589297/)
- [Ryan, Ryan & Di Domenico (2019). Beyond Reinforcement: Deci (1971) on the Effects of Rewards on Self-Determination and Intrinsic Motivation.（PDF 已提取）](https://selfdeterminationtheory.org/wp-content/uploads/2019/03/2019_RyanRyanDiDomencio_Deci1971.pdf)
- [Gerber, Wheeler & Suls (2018). A social comparison theory meta-analysis 60+ years on. Psychological Bulletin, 144(2), 177–197.（摘要经 NCBI E-utilities 核实）](https://pubmed.ncbi.nlm.nih.gov/29144145/)
- [Gürel, Brummelman & Sedikides (2020). Better Than My Past Self: Temporal Comparison Raises Children's Pride Without Triggering Superiority Goals. Journal of Experimental Psychology: General, 149(8), 1554–1566.（PDF 已提取）](https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf)
- [Moller, Kornfield & Lu (2024/2026). Competition and Digital Game Design: a Self-Determination Theory Perspective. Interacting with Computers, 38(3), 433–446.（OUP 摘要页 + SDT 仓储 PDF 已提取）](https://academic.oup.com/iwc/article/38/3/433/7690722)
- [Moller, Kornfield & Lu (2024). Competition and Digital Game Design: a Self-Determination Theory Perspective.（SDT 仓储 PDF，全文用于提取关键框架与证据）](https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf)
- [Hanus & Fox (2015). Assessing the effects of gamification in the classroom: A longitudinal study on intrinsic motivation, social comparison, satisfaction, effort, and academic performance. Computers & Education, 80, 152–161.（检索摘要；原文 403）](https://www.sciencedirect.com/science/article/abs/pii/S0360131514002000)
- [Nguyen & Ryan (2008). Does stereotype threat affect test performance of minorities and women? A meta-analysis of experimental evidence. Journal of Applied Psychology, 93(6), 1314–1334.（摘要经 OpenAlex 重建）](https://psycnet.apa.org/record/2008-16251-009)
- [Marsh et al. (2008). The Big-fish–little-pond-effect Stands Up to Critical Scrutiny: Implications for Theory, Methodology, and Future Research. Educational Psychology Review, 20(3), 319–350.（摘要经 OpenAlex 重建）](https://rd.springer.com/article/10.1007/s10648-008-9075-6)
- [未来网（2023-06-14）：「学生监工」风波后，「班级优化大师」APP 重新调整：取消排名服务、个人服务免费（HTML 已抓取）](https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html)
- [The Conversation（2019-01-30）：Digitally tracking student behaviour in the classroom encourages compliance, not learning（HTML 已抓取）](https://theconversation.com/digitally-tracking-student-behaviour-in-the-classroom-encourages-compliance-not-learning-110181)
- [Pleasants, Radloff & Mueller (2025). Learning to Be Technoskeptical: Engaging Preservice Teachers in Critical Examinations of Educational Technologies. CITE Journal, 25(2).（HTML 已抓取）](https://citejournal.org/volume-25/issue-2-25/current-practice/learning-to-be-technoskeptical-engaging-preservice-teachers-in-critical-examinations-of-educational-technologies/)
- [Mazal, J. How Duolingo reignited user growth. Lenny's Newsletter.（HTML 已抓取；单一高管复盘）](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- [Hydari, Adjerid & Striegel (2022). Health Wearables, Gamification, and Healthful Activity. Management Science, 69(7), 3920–3938.（摘要经 OpenAlex 重建）](https://pubsonline.informs.org/doi/10.1287/mnsc.2022.4581)
- [StepsApp Blog（2026-07-16）：Steps Battle Royale: How It Was Born.（HTML 已抓取）](https://steps.app/blog/challenges/battle-royale-challenge-how-we-built-it)
- [Zhao & Heyman (2016/2018). Hiding effort to gain a competitive advantage: Evidence from China. International Journal of Psychology, 53(3), 228–236.（摘要经 OpenAlex 重建）](https://onlinelibrary.wiley.com/doi/10.1002/ijop.12285)
- [Bong et al. (2026). Cultural Insights into the Motivation Paradox of East Asian Learners. Educational Psychology Review, 38(1), 41.（摘要经 OpenAlex 重建）](https://link.springer.com/article/10.1007/s10648-026-10140-9)
- [Punja & Tomar (2026). A quasi-experimental crossover study on student engagement and performance in a gamified team-based learning module in physiology. Medical Education Online, 31(1), 2715862.（PMC 全文已抓取）](https://www.tandfonline.com/doi/full/10.1080/10872981.2026.2715862)
- [Punja & Tomar (2026). 同文 PMC 全文（用于核实偷金币、95% 净负分、7.5% 优秀等数字）](https://pmc.ncbi.nlm.nih.gov/articles/PMC13459313/)
- [Computers & Security（2026）. Incentive design in gamified cyber security training: the roles of loss aversion and fixed rewards.（检索摘要；原文 403）](https://www.sciencedirect.com/science/article/pii/S0167404826003639)
- [Sun, Chen & Chu (2018). Associations among scaffold presentation, reward mechanisms and problem-solving behaviors in game play. Computers & Education, 119, 95–111.（检索摘要；原文 403）](https://www.sciencedirect.com/science/article/abs/pii/S0360131518300010)
- [Gamification in High-Visibility Contexts: Exploring Kahoot and Foreign Language Anxiety in a Small-Group Indonesian EFL Lesson. JEEP.（检索摘要；原文 403）](https://jurnal.untan.ac.id/index.php/JEEP/article/view/106248)
- [Berjot et al. (2014). 低能力轨道学生的刻板印象威胁与“游戏框架”实验（HAL PDF，检索摘要，未全文核实）](https://hal.science/hal-04111886v1/file/Berjot%26alIRSP2014.pdf)
- [Cnesco (2023). Évaluation et équité：规范性/选拔性评价与形成性评价对工薪阶层学生的影响（检索摘要，未全文核实）](https://www.cnesco.fr/fr/conference/evaluation-en-classe/comprendre/evaluation-et-equite/)
- [Kahoot! Unplugged 官方中文页（已抓取）](https://kahoot.com/zh-CN/schools/unplugged-experiences/)
- [Mission.io — Kahoot Games: Every Mode Ranked by What It Teaches（2026-12，已抓取，竞品博客）](https://mission.io/blog/kahoot-game-modes)
- [OnlineExamMaker — How Does The Kahoot Points System Work?（已抓取，转引 Kahoot 官方公式）](https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/)
- [Kahoot! Support — How points work（官方页；本轮抓取 403，公式经 OnlineExamMaker 转引与 Mission.io 交叉核对）](https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work)
- [Kahoot! Support — (Playbook) Use Kahoot! for an event…（第 01 轮检索来源，本轮未重抓）](https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event)
- [Kahoot 支持社区 — pause the timer hosting live（第 01 轮检索来源，本轮未重抓）](https://support.kahoot.com/hc/en-us/community/posts/37489709200659-pause-the-timer-hosting-live)
- [Wayground Help — Power-Ups & Their Types（已抓取）](https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types)
- [Blooket App — All Blooket Game Modes Explained（第三方，已抓取）](https://blooketapp.com/blooket-game-modes-explained/)
- [Blooket Help — Blooket Game Mode Previews（本轮抓取 403，未采用正文）](https://help.blooket.com/hc/en-us/articles/31616660563479-Blooket-Game-Mode-Previews)
- [Gimkit Info — All Gimkit Game Modes Explained（第三方，已抓取）](https://gimkitinfo.com/gimkit-game-modes/)
- [Wordwall Help — How to create a Gameshow quiz activity（本轮抓取 403；数值来自第 01 轮检索摘要）](https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity)
- [Baamboozle Blog — Everything You Need to Know About Baamboozle Power-Ups（已抓取）](https://blog.baamboozle.com/baamboozle-power-ups/)
- [Mentimeter Help — How to create a Quiz Competition（已抓取）](https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition)
- [AhaSlides Docs — Using the Themed Leaderboard slide（已抓取）](https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide)
- [ClassPoint Blog — Gamify lessons in PowerPoint（已抓取）](https://www.classpoint.io/blog/gamify-lessons-in-powerpoint)
- [Nearpod Blog — Gamify lessons（已抓取）](https://nearpod.com/blog/gamify-lessons/)
- [希沃白板百科 — 课堂活动（已抓取）](https://easinote.seewo.com/baike)
- [中国教育在线/半月谈 — 学生一举一动皆量化打分？班级优化大师（已抓取）](https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml)
- [光明网评论 — 一举一动都要打分？班级优化大师「优化」掉了什么（已抓取）](https://guancha.gmw.cn/zhuanlan/2023-06/01/content_36603644.htm)
- [珠海市教育局 — 教育 APP 不得公布学生成绩排名（已抓取）](https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html)
- [教育部办公厅 — 关于加强中小学生手机管理工作的通知（教基厅函〔2021〕3号，已抓取）](https://www.gov.cn/zhengce/zhengceku/2021-02/01/content_5584120.htm)
- [Trae 社区 — 课堂运动会：离线单文件大屏竞答（已抓取）](https://forum.trae.cn/t/topic/180657)
- [Trae 社区 — 小组积分擂台：投屏自动排名，下课一键颁奖（已抓取）](https://forum.trae.cn/t/topic/180629)
- [Trae 社区 — 课堂游戏屋：9 个课堂小工具（已抓取）](https://forum.trae.cn/t/topic/180662)
- [Waugh & Andrews (2020) — Diving into the Details: Constructing a Framework of Random Call Components（PMC 全文，已抓取）](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/)
- [Wikipedia — Cooperative learning（已抓取）](https://en.wikipedia.org/wiki/Cooperative_learning)
- [Wikipedia — Team-based learning（已抓取）](https://en.wikipedia.org/wiki/Team-based_learning)
- [Wikipedia — Think-pair-share（已抓取）](https://en.wikipedia.org/wiki/Think-pair-share)
- [Wikipedia — Gamification of learning（已抓取，含编辑提示称部分内容可能源自 LLM，仅作背景）](https://en.wikipedia.org/wiki/Gamification_of_learning)
- [Slavin (1988) — Student Team Learning: An Overview and Practical Guide, 2nd ed.（ERIC ED295910，archive.org 元数据已抓取）](https://archive.org/details/ERIC_ED295910/ERIC_ED295910)
- [Progress Learning — Balancing Classroom Screen Time（已抓取）](https://progresslearning.com/news-blog/how-to-reduce-student-screen-time/)
- [MDN — BroadcastChannel（已抓取）](https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel)
- [MDN — WebSockets API（已抓取）](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [MDN — Using WebRTC data channels（已抓取）](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels)
- [MDN — Window: localStorage（已抓取）](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- [PeerJS 官网（已抓取）](https://peerjs.com/)
- [ws GitHub README（已抓取）](https://github.com/websockets/ws)
- [npm registry — ws 8.23.4 元数据（unpackedSize 158,616 字节，已抓取）](https://registry.npmjs.org/ws/latest)
- [kazuhikoarase/qrcode-generator GitHub（MIT，已抓取）](https://github.com/kazuhikoarase/qrcode-generator)
- [npm registry — qrcode-generator 2.0.4 元数据（已抓取）](https://registry.npmjs.org/qrcode-generator/latest)
- [jsDelivr data — qrcode-generator 2.0.4 文件体积（dist/qrcode.mjs 51,907 字节，已抓取）](https://data.jsdelivr.com/v1/package/npm/qrcode-generator@2.0.4/flat)
- [ByteDist — Single-File HTML 文档（file:// 限制，已抓取）](https://github.com/andreamancuso/bytedist/blob/ec27d9f0f9fc1132da1eaef8fdec1238ac2b718c/docs/single-file-html.md)
- [QuizRush GitHub — 中文开源课堂竞答（第 01 轮检索来源，本轮未重抓）](https://github.com/mattsue1003/quiz-rush)
- [Kahoot! 博客 — Teacher Takeover: Accuracy mode（2025-05-06，搜索摘要）](https://kahoot.com/blog/2025/05/06/teacher-takeover-accuracy-model/)
- [Kahoot! ASA 新闻稿 — Level up learning: Top 10 ways…（Accuracy Mode 说明，搜索摘要）](https://www.publicnow.com/view/358628D6C8D4D8E3FC473627BD3D2F7C6CAFFAE8)
- [uni-fied — Kahoot! Accuracy Mode: Reward Thinking Over Speed（已抓取）](https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode)
- [TheQuizizz — Wayground Power-Ups Explained（已抓取）](https://thequizizz.com/wayground-power-ups/)
- [TheQuizizz — Quizizz Time Limit: Change or Turn Off the Timer（搜索摘要，600+400 计分口径）](https://thequizizz.com/quizizz/quizizz-time-limit/)
- [Blooket 官方帮助 — Game Overview: Gold Quest（搜索摘要）](https://help.blooket.com/hc/en-us/articles/42100784373655-Game-Overview-Gold-Quest)
- [Blooket Wiki — Blooket Gold Quest Guide: Chests, Rules & Tips（已抓取）](https://blooketwiki.com/blooket-gold-quest/)
- [Gimkit 官方帮助 — Smart Repetition（已抓取）](https://help.gimkit.com/en/article/smart-repetition-ordsp8/)
- [Gimkit 官方帮助 — Host a live game（已抓取）](https://help.gimkit.com/en/article/host-a-live-game-g4n2cd/)
- [Gimkit 官方帮助 — 2D Game Balance（已抓取）](https://help.gimkit.com/en/article/2d-game-balance-lo47qy/)
- [Gimkit Wiki — Tycoon（403，价格来自搜索摘要）](https://gimkit.wiki/wiki/Tycoon)
- [Gimkit Join — How to Win Gimkit: Best Upgrades & Tips（已抓取）](https://gimkitjoin.uk/how-to-win-gimkit/)
- [Gimkit Info — Gimkit Don't Look Down: Full Guide, Tips & Best Strategies（已抓取）](https://gimkitinfo.com/gimkit-dont-look-down/)
- [Gimkit Wiki — Don't Look Down（搜索摘要：能量最低需求 40,000/30,000）](https://gimkit.wiki/wiki/Don%27t_Look_Down)
- [Wordwall 帮助 — Templates（403，模板清单来自搜索摘要）](https://content.wordwall.net/hc/en-gb/sections/360005042778-Templates)
- [Wordwall — Features（34 互动 + 20 可打印模板，搜索摘要）](https://www.wordwall.net/cb/features)
- [Quizlet 博客 — Introducing our first collaborative learning game: Quizlet Live（403，规则来自搜索摘要）](https://quizlet.com/blog/735)
- [TechCrunch — Quizlet creates a game for groups in the classroom, Quizlet Live（搜索摘要）](https://beta.techcrunch.com/2016/04/12/quizlet-creates-a-game-for-groups-in-the-classroom-quizlet-live/)
- [Pedagogical Sciences 28(1) 2025 — A comparative analysis of gamification tools in enhancing content retention in CLIL-based EFL classrooms（搜索摘要）](https://pedsciences.com.ua/en/journals/tom-28-1-2025/porivnyalny-analiz-instrumentiv-geymifikatsiyi-dlya-pokrashchennya-zasvoyennya-navchalnogo-kontentu-v-umovakh-clil-oriyentovanogo-navchannya-angliyskoyi-movi)
- [IJERE 学习分析研究（Quizizz vs Kahoot 用时与认知投入，搜索摘要）](https://ejournal.ipinternasional.com/index.php/ijere/article/download/1697/1679/10771)
- [系统综述审稿材料 — 游戏化学习效果与排行榜焦虑（搜索摘要，含元分析 d 值与 Hanus & Fox、Toda 等）](https://susy.mdpi.com/user/review/displayFile/66470640/bkTJ4pdR)
- [CEMCA — Guidelines on the Use and Misuse of Games in Education（搜索摘要）](https://cemca.org/wp-content/uploads/2026/02/Guidelines-on-the-Use-and-Misuse-of-Games-in-Education-Edited.pdf)
- [KICE 2026 — Meta-analyses agree that, on average, gamification helps…（搜索摘要）](https://conference.uin-suka.ac.id/index.php/kice/article/download/2085/1345/4865)
- [MakerStations — How Gimkit Smart Repetition Works in 2026（搜索摘要，权重估算为第三方）](https://www.makerstations.io/gimkit-smart-repetition/)
- [GitHub sielabs-org/perch — QuizDeck（Kahoot/Mentimeter 式主持屏阶段结构参考，搜索摘要）](https://github.com/sielabs-org/perch)
- [Kahoot! — Unplugged experiences（无设备课堂：Classic Unplugged 与 Team Tiles Unplugged）](https://kahoot.com/schools/unplugged-experiences/)
- [Kahoot Support — Unplugged experience: How to host a kahoot without participant devices（抓取 403；队伍数/格子数等数字来自检索摘要）](https://support.kahoot.com/hc/en-us/articles/38672366832669-Unplugged-experience-How-to-host-a-kahoot-without-participant-devices)
- [Kahoot Support (TH) — Team mode / shared devices（检索摘要：one device per team、每题 5 s 团队讨论、仅显示队名与团队分）](https://support.kahoot.com/hc/th/articles/4408679135891-%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%AA%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%93-%E0%B8%97%E0%B8%B5%E0%B8%A1-%E0%B8%A7%E0%B8%B4%E0%B8%98%E0%B8%B5%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%A5-%E0%B8%99kahoot%E0%B9%80%E0%B8%9B-%E0%B8%99%E0%B8%81%E0%B8%A5%E0%B8%B8-%E0%B8%A1)
- [Built In — These Design Principles Made Jackbox a Party Game Phenomenon](https://builtin.com/articles/jackbox-games-design-party-pack)
- [partyframe（GitHub）— The TV is the game. Phones are the controllers.](https://github.com/bazimazi/partyframe)
- [Position Is Everything — How to Set Up Jackbox Party Pack 12 on a TV and Use Phones as Controllers（检索摘要）](https://www.positioniseverything.net/how-to-set-up-jackbox-party-pack-12-on-a-tv-and-use-phones-as-controllers/)
- [Phaser 4 Tutorials — Hot Seat（2–8 人、420 ms 交接、输入锁、隐私幕布）](https://phaser.io/tutorials/game-mechanics/hot-seat)
- [Phaser 4 Tutorials — Shuffled Decks & Shuffle Bags（Fisher-Yates、7 袋最坏 12 抽、跨袋 1/7）](https://phaser.io/tutorials/game-mechanics/shuffled-decks)
- [PACE — NSC Gameplay Rules (February 2025) PDF（已下载并提取正文：锁存、5 s、误按、neg）](https://www.pace-nsc.org/wp-content/uploads/2025/02/NSC-Gameplay-Rules-February-2025.pdf)
- [西门子中文论坛 — 基于 S7-200 SMART 的多工位竞赛抢答器（150 ms 宽限 0–200 ms、随机 0–1000 ms、并列模式）](https://www.ad.siemens.com.cn/club/bbs/PostStory.aspx?a_id=2009050&b_id=64&s_id=&num=8)
- [Raheel-Techz-Life/buzzer（GitHub）— 局域网抢答器：随机 1–4 s arm、jumped 判罚、DOM timeStamp、防回填](https://github.com/Raheel-Techz-Life/buzzer)
- [CEUR-WS Vol-4234 — Sound-Driven Turn-Taking in Robot-Assisted Quizzes（检索摘要：60 名大学生、抢答 vs 顺序、紧张/唤醒）](https://ceur-ws.org/Vol-4234/short5.pdf)
- [AIP 2026 — 抢答机器人首响应检测（检索摘要：受控 100%、嘈杂教室约 98%、<500 ms）](http://aip.vse.cz/pdfs/aip/2026/01/07.pdf)
- [ASEE/CEUE 2012 — Custom push-button quiz competition panel（检索摘要：1–4 人/队、66 与 24 人两个班）](http://ascpro0.ascweb.org/archives/cd/2012/paper/CEUE213002012.pdf)
- [IES What Works Clearinghouse — Teacher-Delivered Behavioral Interventions in Grades K–5（Recommendation 5：OTR 3–10 分钟块、3–5 题/分钟；已下载并提取正文）](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf)
- [Walden ScholarWorks 博士论文（检索摘要：全班响应策略把响应率 27.8% 提到 51.45%）](https://scholarworks.waldenu.edu/cgi/viewcontent.cgi?article=7622&context=dissertations)
- [Griffin & Ryan (2016) — Active Student Responding（检索摘要：3–5 s 等待、10–15 s 作答窗、6 步循环）](https://www.dspace.mic.ul.ie/xmlui/bitstream/handle/10395/2305/Griffin%2c%20C.%20%282016%29%20Active%20student%20responding....pdf?isAllowed=y&sequence=2)
- [Anita Archer — The Magic Is in the Instruction（检索摘要：3 s+ 思考时间）](http://www.cde.state.co.us/coloradoliteracy/themagicisintheinstructiondelivery)
- [Nagro (CEC) — Research2Practice（检索摘要：全班响应、手势/白板/1–4 指自评）](http://pubs.cec.sped.org/wp-content/uploads/2016/10/Nagro-101116.pdf)
- [Metzger & Via — Warming Up the Cold Call（检索摘要：warm call 预告与可退出）](https://ouci.dntb.gov.ua/en/works/7nNOpYb7/)
- [Bronwyn Ryrie Jones — Cold Call: Teacher-led or lottery?（检索摘要：公平不是靠抽签）](https://bronwynryriejones.com/cold-call-teacher-led-or-lottery/)
- [NSF — Why Classroom Equity Strategies Aren't Always EQUAL（检索摘要：抽签可能框住边缘学生）](https://par.nsf.gov//servlets/purl/10329058)
- [Stanford HCI — Interactive Tables 博士论文 CSTR 2006-05（已下载并提取正文：SIDES 强制轮流、CollabDraw 协作手势、桌面设计指南）](https://hci.stanford.edu/cstr/reports/2006-05.pdf)
- [ACM CHI EA 2012 — Interaction design patterns for multi-touch tabletop collaborative games（抓取 403；检索摘要：正向互依、轮流、心理安全）](https://dl.acm.org/doi/10.1145/2212776.2212792)
- [ACM TEI 2011 — Futura: Design for collaborative learning and game play on a multi-touch digital tabletop（抓取 403；检索摘要）](https://dl.acm.org/doi/abs/10.1145/1935701.1935721)
- [MDN — Navigator.maxTouchPoints](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints)
- [MDN — Multi-touch interaction (Pointer Events)](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction)
- [pixijs/pixijs-skills — pixijs-events SKILL.md（eventMode、pointerId/pointerType/isPrimary、globalpointermove）](https://github.com/pixijs/pixijs-skills/blob/83760c6f53462ca9cecd68055041f5a8c94758ce/skills/pixijs-events/SKILL.md)
- [W3C Pointer Events（pointerId 仅在活跃期唯一、可回收）](https://w3c.github.io/pointerevents/?publishDate=2024-11-26&specStatus=FPWD)
- [Microsoft Learn — Pointer and gesture events in IE10（检索摘要：2 点硬件上第 3 指会 cancel 一个指针）](https://learn.microsoft.com/zh-cn/previous-versions/windows/internet-explorer/ie-developer/dev-guides/hh673557(v=vs.85))
- [Chromium CL — macOS 外接触屏 maxTouchPoints 报告 16（检索摘要）](https://chromium.googlesource.com/chromium/src/+/114006d9c7f2539feac21fd7eba44f29d7b437e1)
- [WebKit changes — WPE 触摸 pointerId 修复（检索摘要：触摸 id 偏移 +2）](https://lists.webkit.org/pipermail/webkit-changes/2024-November/310455.html)
- [InBrowserApp #2057 — Add a touchscreen multi-touch test（抓取 TLS 失败；检索摘要：Map<pointerId>、只统计 touch、pointercancel、记录峰值）](https://github.com/InBrowserApp/InBrowserApp/issues/2057)
- [EuroCG 2018 — Fair Voronoi Split-Screen for N-Player Games（检索摘要：四属性、N>2 无完美解）](https://conference.imp.fu-berlin.de/eurocg18/download/paper_34.pdf)
- [mojulo — local-multiplayer-principles.md（raw 抓取 503；检索摘要：座位色 P1 红/P2 蓝/P3 黄/P4 绿、加座位降特效）](https://github.com/zombico/mojulo/blob/main/docs/local-multiplayer-principles.md)
- [US9433860 — 非对称本地多人分屏专利（检索摘要：等面积四分割使视口过小）](https://patentimages.storage.googleapis.com/ce/43/d1/903ff4a7d9ea52/US9433860.pdf)
- [virt10 — Hotseating（抓取超时；检索摘要：交接时机、时间限制、观众化、backseat gamers）](http://virt10.itu.chalmers.se/index.php?title=Hotseating&direction=prev&oldid=17070&printable=yes)
- [virt10 — Turn Taking（抓取超时；检索摘要：轮换/随机/时限等顺序方案）](http://virt10.itu.chalmers.se/index.php?title=Turn_Taking&diff=cur&oldid=13854&printable=yes)
- [virt10 — Varying Turn Orders（检索摘要：轮换起点防先手、flip-flop、先手标记）](http://virt10.itu.chalmers.se/index.php?title=Varying_Turn_Orders&diff=cur&oldid=11194&printable=yes)
- [US20070296145A1 — Random but fair turn rotation（检索摘要：4 人 2 轮最坏 12 回合、8 人 28 回合）](https://patentimages.storage.googleapis.com/9a/8f/04/8c621822db90bb/US20070296145A1.pdf)
- [US7549921B2 — Game player selection device and method](https://patents.google.com/patent/US7549921B2/en)
- [devsoc-unsw issue #23 — Turn order and two pass rotation（检索摘要：只在开局洗牌，两轮之间不要重洗）](https://github.com/devsoc-unsw/trainee-assassination-classroom-26t2/issues/23)
- [UGR — Cartografía lúdica (2025)（检索摘要：4 人轮流仅约 25% 操作时间、downtime 来源）](https://digibug.ugr.es/bitstream/handle/10481/111559/Cartograf%c3%ada%20l%c3%badica%20%282025%29.pdf?sequence=1&isAllowed=y)
- [Queen's University — Coordination Policies for Tabletop Gaming（检索摘要：barrier synchronisation、timed actions、显式回合指示）](https://equis.cs.queensu.ca/~equis/pubs/2010/pape-gi-10.pdf)
- [The Game Crafter — Magma 规则（检索摘要：30 秒沙漏回合）](https://www.thegamecrafter.com/games/magma/download/C94D7D12-605A-11E3-996A-5E6F40E381E5)
- [Ethernalis — Multiplayer and Hot Seat（检索摘要：交接遮罩、30 秒无操作后可移交）](https://ethernalis.com/compendium/systems/multiplayer)
- [ImmunoHorizons (OUP) — The use of voiceovers and review games in teaching immunology](https://academic.oup.com/immunohorizons/article/10/8/vlag042/8761116)
- [Cusick (2016) — A Jeopardy-Style Review Game Using Team Clickers (PubMed)](https://pubmed.ncbi.nlm.nih.gov/30984827/)
- [MedEdPORTAL — A Jeopardy-Style Review Game Using Team Clickers (PDF)](https://www.mededportal.org/doi/pdf/10.15766/mep_2374-8265.10485)
- [Anatomical Sciences Education — Beyond Kahoot!（抓取 403；检索摘要：4 队×4 人、5×5 约 40–45 分钟、活跃 <20 人）](https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ase.70158)
- [Schneider (UW–Madison capstone) — Jeopardy review game thesis](https://minds.wisconsin.edu/bitstream/handle/1793/74540/Zach%20Schneider%20-%20Final%20Combined%20Capstone.pdf?isAllowed=y&sequence=1)
- [ERIC ED380405 — Jeopardy Review Game](https://files.eric.ed.gov/fulltext/ED380405.pdf)
- [displaynd.de — Displaygröße & Betrachtungsabstand（DISCAS/AVIXA V202.01 公式与 4/5/6/8 规则）](https://displaynd.de/Ratgeber/Displaygroesse-und-Betrachtungsabstand)
- [CESI — 显示系统在教育领域中的健康安全与系统性能分析（检索摘要：PPT 字号与中文可读距离）](https://www.cesi.cn/uploads/soft/170410/1-1F410153915.pdf)
- [BenQ — 教室互動觸控顯示器尺寸指南（检索摘要：65/75/86 寸正文字号）](https://www.benq.com/zh-tw/education/edtech-blog/classroom-display-size-guide.html)
- [iqboard — 教室前方最佳显示尺寸（检索摘要：24 pt 在 75 寸约 8.5 mm、7 m 可读、8 m 后下降）](https://iqboard.net/zh-CN/best-display-size-for-front-of-classroom-visibility/)
- [教育部行业标准 JY/T 0662—2025（大屏交互教学终端 ≥139 cm）](http://www.moe.gov.cn/srcsite/A16/s3342/202601/W020260107510856463141.pdf)
- [Game Show Forum — Home buzzers via keyboard / PS3 Buzz + joy2key（检索摘要：备用键盘贴 Z 与 /）](https://gameshowforum.org/index.php?action=printpage;topic=36430.0)
- [Little Bird Electronics — Big Game Button 100 mm USB（单键 HID 键盘，按下即发 Enter）](https://littlebirdelectronics.com.au/products/big-game-button-with-enclosure-100mm-usb-c)
- [Zalafina/QKeyMapper（GitHub：最多 10 把键盘映射、按应用切换、筛选键提示）](https://github.com/Zalafina/QKeyMapper)
- [Spencer Kagan — PIES 四原则与 Numbered Heads Together 步骤（free article）【已抓取】](https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/)
- [Johnson, Maruyama, Johnson, Nelson & Skon (1981) — Effects of cooperative, competitive, and individualistic goal structures on achievement: A meta-analysis（ERIC EJ254134）【已抓取摘要；研究数/投票计数来自检索摘要】](https://eric.ed.gov/?id=EJ254134)
- [Mazur's Peer Instruction in Medical Education: A Systematic Review and Meta-Analysis（PMC 2026）【已抓取】](https://pmc.ncbi.nlm.nih.gov/articles/PMC13356240/)
- [Duzhin (2019) — Learning in teams: peer evaluation for fair assessment of individual contributions（arXiv:1904.03333）【已抓取摘要】](https://arxiv.org/abs/1904.03333)
- [seeles.ai — How to build separate information for an original game inspired by Keep Talking and Nobody Explodes（信息不对称设计指南）【已抓取】](https://www.seeles.ai/resources/blogs/how-to-build-separate-information-for-an-original-game-inspired-by-keep-talking-and-nobody-explodes-with-ai)
- [Richardson 等 (2022) — Interdependent Group-Oriented Contingencies: Randomly Selected Components to the Rescue（ERIC EJ1335351 记录）【已抓取摘要；数字来自检索摘要】](https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?BoolSelect_4=AND&FId=eric_ej1335351&bool4=and)
- [MCV — The Develop Post-Mortem: Overcooked（Ghost Town Games 开发者复盘）【已抓取】](https://mcvuk.com/development-news/the-develop-post-mortem-overcooked/)
- [Wikipedia — Spaceteam（2–8 人本地合作「喊话」游戏机制）【已抓取；词库/原型细节来自检索摘要】](https://en.wikipedia.org/wiki/Space_Team)
- [CodeYoung — Kahoot vs Blooket vs Wayground vs Gimkit（含 Sailer & Homner 2020 元分析数据 g=0.49/0.36/0.25）【已抓取】](https://www.codeyoung.com/blog/kahoot-blooket-wayground-gimkit-compared)
- [AhaSlides — Kahoot vs Blooket vs Gimkit vs AhaSlides (2026)（玩家上限/模式对比）【已抓取】](https://ahaslides.com/blog/kahoot-vs-blooket-vs-gimkit/)
- [Kahoot! Help Center — Team experience: How to play kahoot in groups（共享设备规则：5s 讨论、队长、队均分）【检索摘要；抓取 403】](https://support.kahoot.com/hc/zh-tw/articles/4408679135891-%E5%9C%98%E9%9A%8A%E7%B6%93%E9%A9%97-%E5%A6%82%E4%BD%95%E5%9C%A8%E7%BE%A4%E9%AB%94%E4%B8%AD%E7%8E%A9-kahoot)
- [Pelegrini 等 (CHI 2024) — A Living Framework for Understanding Cooperative Games（129 款合作游戏的合作设计模式分类）【检索摘要；抓取 403】](https://dl.acm.org/doi/10.1145/3613904.3641953)
- [Wang & Holopainen (FDG 2026) — Fostering Social Interaction Through Game Design: A Case Study of It Takes Two and Overcooked! 2【检索摘要；抓取 403】](https://gameindustrylibrary.com/documents/fostering-social-interaction-through-game-design-a-case-study-of-it-takes-two-and-overcooked-2)
- [IEEE (2026) — Fair and Skill-Diverse Student Group Formation: A graph-theoretic approach【检索摘要；页面未返回正文】](https://ieeexplore.ieee.org/document/11398807)
- [Erasmus+ — R1_Pedagogical_KIT（随机/分层随机/自选/教师指定的分组方式对比）【检索摘要】](https://ec.europa.eu/programmes/erasmus-plus/project-result-content/b2bfd3c2-f9fb-49b3-b973-d931d4a9891c/R1_Pedagogical_KIT.pdf)
- [Parmelee 等 (2012) — Team-based learning: A practical guide (AMEE Guide No. 65)【检索摘要】](https://www.tandfonline.com/doi/10.3109/0142159X.2012.651179)
- [Haidet 等 (2014) — The effectiveness of team-based learning on learning outcomes (BEME Guide No. 30)【检索摘要】](https://www.tandfonline.com/doi/10.3109/0142159X.2013.849802)
- [Michaelsen, Davidson & Major (2014) — Team-based learning practices and principles in comparison with cooperative learning and PBL（JECT PDF）【检索摘要】](https://celt.muohio.edu/ojs/index.php/JECT/article/download/466/432)
- [Slavin — Cooperative Learning Student Teams（ERIC ED260023，STAD/TGT 的结构与效果）【检索摘要】](https://files.eric.ed.gov/fulltext/ED260023.pdf)
- [Why are the students who study hard and excel in class often rejected by their peers（ERIC ED268378；含 Slavin 24/27 研究、≈0.30 SD 的综述）【检索摘要】](https://files.eric.ed.gov/fulltext/ED268378.pdf)
- [Learning and Individual Differences 特刊综述（含 Papadopoulos 等 2024 输队效果与排行榜建议）【检索摘要；抓取 403】](https://www.sciencedirect.com/science/article/pii/S1041608026000993)
- [Educational Psychology Review (2025) — Gamification on Mathematics Engagement and Motivation: A Systematic Review and Meta-Analysis【检索摘要】](https://link.springer.com/article/10.1007/s10648-025-10108-1)
- [ETR&D (2023) — Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis【检索摘要】](https://link.springer.com/article/10.1007/s11423-023-10337-7)
- [Liu & Kao (2007) — Do Handheld Devices Facilitate Face-to-Face Collaboration?（单屏共享 SDG 研究）【检索摘要】](http://l3d.cs.colorado.edu/l3d/calendar/ay2006-2007/attachments/2007.02.14-liu.pdf)
- [Baltzersen 博士论文（引 Liu 等 2009：共享显示视觉焦点 2.46 人 vs 1:1 的 0.80 人）【检索摘要】](https://www.duo.uio.no/bitstream/handle/10852/59802/Doktoravhandling-Baltzersen.pdf)
- [Computers & Education — Whole-class interactive instruction with Single Display Groupware for Triangles【检索摘要】](https://www.sciencedirect.com/science/article/abs/pii/S0360131513002261)
- [CBE—Life Sciences Education (2024) — Try Before You Buy（学生对学困者/偷懒者/搭便车者的认知与互评风险）【检索摘要；抓取 403】](https://www.lifescied.org/doi/full/10.1187/cbe.23-01-0011)
- [Studies in Higher Education (2025) — Does widespread collusion undermine the case for using peer-assessment schemes?【检索摘要】](https://www.tandfonline.com/doi/full/10.1080/03075079.2025.2465687)
- [JOSOTL — 同伴评价调整系数（上限 1.05）与标准差 ≥10 判据【检索摘要；抓取超时】](https://scholarworks.iu.edu/journals/index.php/josotl/article/download/3269/3622)
- [Sonntag (LTH 2025) — Mitigating social loafing in collaborative learning（随机抽组展示增加压力、被停用）【检索摘要；PDF 文本未能解压】](https://www.lth.se/fileadmin/cee/genombrottet/konferens2025/D3_Sonntag.pdf)
- [Preventing School Failure (2019) — Bonus rewards for everyone（全班平均奖励：作业完成率 61%→94%、正确率 51%→88%）【检索摘要；抓取 403】](https://www.tandfonline.com/eprint/VZHRVUX4EGCWEBBJN3KG/full?target=10.1080/1045988X.2019.1678008)
- [Alberta Education (Gr. 7–9) — 角色卡与轮换（coach/checker/reporter/secretary/timekeeper…）【检索摘要】](https://curriculum.learnalberta.ca/cdn/assets/public/ee7d59a1-16e2-581c-bf0b-e282c964be39/gr7_9implementation.pdf)
- [NCCA (2015) — Working with Others（Facilitator/Note Taker/Checker/Time-keeper/Reader/Runner 角色卡）【检索摘要】](https://ncca.ie/media/1147/workingwithothers_april2015.pdf)
- [EPALE / DIVE (2022) — Groupwork Roles Worksheet（角色模型与地位等级提醒）【检索摘要】](https://epale.ec.europa.eu/system/files/2022-08/GroupworkRoles_WorksheetDIVE_2022_EN.pdf)
- [Bradford Research School — All-student response systems: getting everyone thinking【检索摘要；抓取 403】](https://researchschool.org.uk/bradford/news/all-student-response-systems)
- [Randolph (2007) — A Quantitative Synthesis of Response Card Research（ERIC ED495706）【检索摘要】](https://files.eric.ed.gov/fulltext/ED495706.pdf)
- [Miller — Roleplaying as a Solution to the Quarterbacking Problem of Cooperative and Educational Games（eScholarship）【检索摘要】](https://escholarship.org/uc/item/5vq7b72b)
- [Asymmetric Gaming Further Apart: Effects of World and Goal Sharing on Cooperative Play（PACM HCI）【检索摘要】](https://dl.acm.org/doi/10.1145/3831311)
- [ClassCortex — Quizlet Live Alternatives for Secondary Teachers（Quizlet Live 归零机制的教师反馈）【检索摘要】](https://classcortex.com/blog/quizlet-live-alternative)
- [Zenodo — A Systematic Mapping of Negative Effects of Gamification in Education: Appendix Table IX【检索摘要】](https://zenodo.org/records/4702399/files/Appendix%20-%20Articles%20Referenced%20By%20Table%20IX.pdf?download=1)

## 二、核心结论摘要

- **课堂即时反馈与仪式设计**：第 08 轮聚焦课堂即时反馈与仪式设计。核心结论：倒计时应显示“剩余时间”并按题型分级（概念题默认 30 秒、计算题 60–90 秒、高阶题默认不限时）；揭晓拆成“锁定—悬念—揭晓”两拍，节奏交给教师而非系统硬延迟；排行榜沿用第 01 轮“课堂默认不公开”，开启时只显示前 3/前 5 + 本人名次或邻域榜，准确率优先、速度仅作同分判定，并默认匿名代号；提升参与靠的是 3–5 秒等待（难题 10–15 秒）、“先提问后点名”的不重复随机池、80% 全班掌握度共同目标、每 10–15 分钟一次互动节拍；鼓掌/贴纸只用于里程碑并配“全班一起鼓掌 3 秒”。最硬的约束来自投影：按 4/6/8 与“屏高≥最远距离 1/6”，1080p 正文应 40–48px、文字对比 ≥7:1；而本仓库模板正文 15–26px（中位约 20px）、72 个 quizChoice 全为 instant 即时反馈、timer 节点仅 30–180 秒纯倒计时且无临界警示，编辑器需增加“大屏可读性体检”与课堂模式设置。
- **第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景）**：本轮以 10 余组关键词检索（社会比较、leaderboard 对低成就/高焦虑学生、stereotype threat、SDT/过度竞争、personal best vs 公开排名、匿名模式、能力分组与近失排名、年龄/文化差异、失败惩罚、Duolingo/Kahoot/ClassDojo/班级优化大师等），并对 PubMed/PMC/OpenAlex/期刊 PDF 做了 WebFetch 或原文提取；无法抓取的条目已在来源中注明“检索摘要”。核心判断：问题不在“是否竞争”，而在竞争的结构与公开程度；公开、绝对、实名、全班可见的个人排行榜是课堂里的高风险默认值，应以“个人最佳”为默认，以“团队/匿名相对榜”为可选竞争层。证据主线：①社会比较元分析显示人偏好向上比较，对比效应会把能力自我评价拉低约 0.65–0.75 的效应量；②公开绝对榜在 50 名研究生（Bai 等 2021）与 185 名越南 EFL 学生（Tran 2026）中均对低名次/低水平学生造成内在动机下降、焦虑与抗拒上升，而私密进度条、相对榜更友好；③Deci (1971) 与 128 项研究的元分析（Deci 等 1999）表明可预期、表现挂钩的有形奖励削弱内在动机（d=−0.28 至 −0.40），信息性正向反馈增强（d≈+0.31–0.33）；④SDT/CET 将竞争分为信息性/控制性与真正的竞争/去竞争，并给出可操作开关：按技能分组的多榜、让分、团队/组间、可选退出、匿名/私密显示；⑤583 名 8–16 岁儿童实验显示与过去自我比较能带来自豪与进步感，且不触发“压过别人”的优越目标；⑥失败惩罚证据分化：偷金币/扣分会造成大面积负分与不公感（95% 队伍净分为负），损失框架也可能提高知识增益（+10.71% vs +4.65%）但体验更差，故默认应无扣分、无内容闸门、用可恢复护盾与连错支架。中国课堂的合规红线：国内“班级优化大师”于 2023-06-06 取消全部排名功能；2019 年教育部等八部门意见明确学校要求统一使用的教育 App 不得收费，推荐使用的不得与教学管理、学分、成绩、评优挂钩，教育部多次禁止公布成绩排名。对帧演工坊：默认 `personal-best`；课堂投影默认 `team` 或关闭个人榜；可选“匿名相对榜”只显示前 3 + 自己前后各 2 名，隐藏后 20%，不显示末位，可一键退出；不把 XP/排名与实物奖励、评优、家长推送绑定；按学段与文化预设默认；离线导出只保留本机个人最佳。证据边界：现有排行榜研究多为高等教育、短时、小样本（JCAL 2024 的 20 篇文章全部在高校，约半数干预 ≤1 小时；Bai 50 人；Duolingo +17% 来自单一高管复盘），应作为默认值与小样本试玩依据，而非定论。
- **08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强）**：第 08 轮专题：给帧演工坊设计「单机大屏离线为必选、多设备联机为可选增强」的课堂竞争/合作方案。结论：(1) K-12 课堂无学生手机（教育部 2021 通知），Kahoot 2026 的 Classic/Team Relay: Unplugged、Baamboozle、希沃分组竞争与国内离线大屏工具都走「一台投影 + 教师判定」；(2) 默认计分沿用 Kahoot 公式 floor((1−(t/T)/2)×1000)，保底 50%、0.5s 内满分、多选 500/项、答错 0 分，并提供准确度（固定 1000）与全班合作（共享目标 1000、+100/题、不淘汰）；(3) 单设备团队 = 2–6 队（默认 4 队×4–6 人）每队一答，多端才用成员平均分；(4) 连击沿用第 01 轮 3/6/9→×1.5/×2/×3，只影响游戏分；(5) 随机点名按 Waugh & Andrews 六要素：先讨论 30–60s、抽组、可跳过、无放回、匿名、每节 2–4 次；(6) 默认小组榜、只露前 3、不显示末位与负分、代号匿名、会话级不落盘、可一键隐藏；(7) 在 RuntimeHooks 新增 reportAttempt，打通 quizChoice（correct/wrong）与 fillBlank/sortable/matching（1/0）等节点；(8) 多端仅在 Electron 主进程起 LAN WebSocket（ws）+ 同源 HTTP + 6 位房间码 + 轻量答题器，≤60 人、3 秒失败回退单机大屏，估 3–5 人日。检索说明：尝试 9 组关键词 WebSearch（Kahoot 计分、Kahoot 团队模式、Blooket 模式、Gimkit 模式、合作学习 TGT/团队规模、离线局域网联机、Quizizz 团队模式、排行榜匿名、LAN WebRTC 联机），仅第 5 组返回，其余被本回合共享 200 次配额拦截；结论改以 WebFetch 逐页核验 35+ 个一手页面与第 01 轮已检索来源，抓取失败的页面已在来源标题中注明「来自检索摘要 / 403」。
- **第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live）**：本轮拆解了 Kahoot、Quizizz/Wayground、Blooket、Gimkit、Wordwall、Baamboozle、Quizlet Live 七款课堂竞答产品的玩法结构。核心结论：这些产品并不是把题目换成动画，而是把「答对」翻译成一个持续运转的资源系统——金币（Blooket Gold Quest）、能量/现金与商店（Gimkit）、地砖与塔（Blooket Tower Defense）、道具栏与连击（Quizizz），并在每题之后插入一个「兑换拍」（选宝箱、买升级、用道具、揭榜）。节奏上分为两条路线：Kahoot 式同步主持（统一倒计时、已答人数、答案分布、前 5 榜、Top3 领奖台）适合投影课堂；Quizizz/Blooket/Gimkit 式自定步调（每人按自己速度前进、能量条与错题重出）适合学生自主探索。所有平台都把「游戏分」与「正确率」分开（Wayground 官方明确道具只改榜位、不改 accuracy；Kahoot 2025 年 5 月新增 Accuracy 模式），随机性只做加法、只作用于表现分。对帧演工坊的直接启示：把现有的 21 类互动节点加上「资源兑换层 + 双节奏模式 + 答后 300–600ms 微选择 + 每 4–6 题一次奖励拍 + 学习分/表现分分轨」，比继续堆动画更能摆脱「像看 PPT」；排行榜沿用第 01 轮结论，课堂默认不公开完整排名，只公布前 5 或前 3。
- **第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换）**：第 08 轮（单设备 / 大屏多人玩法）调研已完成：16 组关键词检索，29 次页面/PDF 抓取（其中 3 份 PDF 用 PyMuPDF 提取正文），失败处已在条目内标注「检索摘要」。核心结论：① 无学生终端的课堂，单设备多人玩法收敛为四种可靠形态——轮流制（pass-and-play / 分组代表上前）、全员同时作答或抢答锁存、两人分屏、大屏 + 私人控制器（Jackbox 范式；纯大屏可用「公共舞台 + 隐藏下注 / 轮流传看」模拟私密输入）。② 轮流制最大的成本是等待与霸占回合（4 人轮流每人仅有约 25% 操作时间），解法是电脑强制回合 + 极短交接（420 ms 补间 + 输入锁 + 「轮到 P2 · 点击就绪」幕布）+ 回合 20–30 s + 允许 pass。③ 抢答锁存要三件套：开始信号随机延迟 0–1000 ms、反应时宽限约 150 ms（可配 0–200 ms）、误按与并列规则（PACE：只有出现动词/专有名词等「实质词」之后按下才必须作答；按下后 5 s 作答；题读完 5 s 无人按即作废）；抢答提高唤醒也提高焦虑，应同时提供 all-play 与无设备应答。④ 无设备作答有 WWC 中等证据支撑：3–10 分钟块、3–5 题/分钟、卡片/手势/小白板/齐答 + 「3、2、1 亮牌」，全班响应率可由 27.8% 提高到 51.45%（检索摘要）。⑤ 公平轮换用无放回 shuffle bag（7 项袋最坏间隔 12 抽，跨袋重复 1/7=14.3% 需换首项），不中途重洗，规避「上轮末=下轮首」，并配合 warm-call、可 pass、默认不公开个人分（沿用第 01 轮结论）。⑥ 多点触摸要按 pointerId 追踪、pointercancel 清理，只把 1–3 个「全员同意」动作做成协作手势；个人控件放座位边缘、中央留给共享舞台；分屏只做 2 人。⑦ 大屏字号是硬约束（DISCAS：最小字高≈观看距离/200，86 寸 ×6 约 6.4 m；中文笔画类再大一档）。落地根目录：D:/实验项目/langchain-next-demo/.claude/worktrees/pixi-lowcode/apps/pixi-lowcode（运行时 src/runtime/player.ts 与新建 multiplayer 模块、共享类型 src/shared/types.ts、defaults.ts、validation.ts、模板 src/templates/、编辑器 src/components/、导出 src/shared/exportHtml.ts 与 src/runtime/export-entry.ts）。内部代码盘点：现有 variables / setVariable / branch 动作、page 级 keyDown 交互与 pageEnter 等事件可直接支撑「最小版抢答与回合切换」，不必引入第三方框架。
- **08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制）**：第 08 轮聚焦「课堂团队 / 合作模式与协作机制」。核心判断：团队模式不是给个人机制加一条队伍分数条，而是重写互赖结构——积极互赖 + 个人责任 + 平等参与 + 同时互动（Johnson & Johnson 五要素 / Kagan PIES）。三条证据最扎实的支点：(1) 回合归属 + 角色卡轮换 + 编号抽答（每回合只 1 人可操作、强制交接与复述），这是打破「强者包办」的最低成本杠杆，但必须轮换，否则会强化地位等级；(2) 个人先答 → 组内讨论 → 团队二答的同伴教学结构（Peer Instruction / Numbered Heads Together），并用首答正确率 30–85% 作为是否启动讨论窗的自动阈值；(3) 不归零的团队容错（护盾/扣分/复活题）+ STAD 式「进步分」，让低成就者也能为队贡献，避免 Quizlet Live 式「错一题全队归零」引发的互相责怪。竞争与共斗的取舍：公开绝对排行榜对输队与低分学生有负面证据（Papadopoulos 等 2024 的输队更差更没信心；ETR&D 2023 元分析指出公开绝对榜威胁胜任感），且「竞争+协作」优于纯竞争（Sailer & Homner 2020：g=0.49 认知 / 0.36 动机 / 0.25 行为），因此承接第 01 轮「课堂默认不公开排名」，以「组内合作 + 组间相对进度条 + 全班共斗条（达标线 80/85/90% 随机）」为默认组合。合作游戏机制（Overcooked 的任务过载/计时压力/地形打断固定分工、KTANE 的信息不对称、Spaceteam 的「指令只能由别人执行」）可直接做进模板；但 FDG 2026 与 Quizlet Live 的反馈共同说明：对称角色 + 强时间压力 + 一次失误连坐，会把协作变成指责。离线 HTML 场景下团队模式的主形态应是「单屏共享（投影）+ 轮流主控（Pass & Play）+ 可打印角色卡/线索卡/记分表」，零账号、零网络、零学生手机依赖。调研限制：WebSearch 在 4 组关键词、共 16 次检索后触达本轮共享配额（200 次）上限，Quizizz 与 Wordwall 的团队模式细节未及检索；ACM、IEEE、T&F、ScienceDirect、CBE 等多个出版商页面返回 403，相关数字已在各条目内标注「检索摘要」。

## 三、机制拆解与代表案例

### 3.1 课堂即时反馈与仪式设计

#### 关键发现

- **倒计时必须按题型分级：不要把 20 秒默认值套在所有题上**：Kahoot 的限时可设为 5/10/20/30/60/90/120/240 秒（exams2kahoot 文档默认 60 秒；官方帮助页称 5 秒到 4 分钟、并随题型有不同下限）；Slido 测验题默认 20 秒，可逐题修改，也可完全移除。检索到的多项研究指出：短时限能驱动紧迫感和节奏，但也是学生最常抱怨的焦虑、仓促、粗心与乱猜来源；计时与否和题目难度、学段、用途（竞答还是反馈）强相关，有的实验里有无计时对成绩并无显著差异。课堂建议：概念题默认 30 秒，计算/长题干 60–90 秒，快问快答 10–20 秒，高阶开放题默认不限时。（来源：https://rdrr.io/cran/exams/man/exams2kahoot.html , https://support.kahoot.com/hc/en-us/articles/115002308428-Kahoot-question-types , https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538）
- **倒计时用“剩余时间”，不用正计时；最后阶段用颜色和声音提示**：韩国 2022 年一项实验（KCI 摘要）在数学与三段论任务中比较倒数、正计时、无计时三组：困难数学题上正计时准确率显著低于对照和倒数；三段论任务上正计时低于对照、倒数高于对照，作者归因于正计时带来更高认知负荷。SIGCSE 2023 的学期研究（3 门课、29 次在线测验、n=113，检索摘要）发现学生压倒性选择倒计时以及会随剩余时间变色的可视化；CHI 2024 实验（检索摘要）发现人对“走得更快”的倒计时更敏感、对“更慢”更宽容（250ms 偏差到超时 10% 仍被当成正常），并引述约 0.75 秒一跳的计时节奏更利于决策质量与满意度。（来源：https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002835289 , https://dl.acm.org/doi/pdf/10.1145/3545945.3569776 , https://dl.acm.org/doi/full/10.1145/3613904.3641942）
- **揭晓要拆成“锁定—悬念—揭晓”两拍，节奏由教师或学生掌控，不做系统硬延迟**：Remotion UI 的测验组件文档把“先让观众作出选择、再揭晓对错”称为整套设计的核心：眼睛要先落在选项上才能感知对错；揭晓时未选且不对的选项“后退”（变淡、缩小）而不是重新上色。Poll Everywhere 的 Question Flows 把出题拆为 Show question → Live responses → Results（显示/锁定）→ Correctness，并有 Question-first 流程（先只给题干、再开选项）制造期待。Hilal 开源项目 issue #51 把提交后的界面改成中性“已锁定，等待其他同学”，只在老师触发或倒计时结束时才 reveal，防止提前泄题。Brom 等 2026 年对 13,060 名儿童的研究（检索摘要）显示：学习者自定节奏的“先题干后选项”对坚持度稍有提升，而系统强制 6 秒延迟会带来烦躁与流失，且短期学习成绩无显著差异。（来源：https://github.com/riaz37/remotion-ui/blob/63e9a0a309be52dbdca6897fa7450469c311143d/apps/web/content/docs/components/(layouts-and-cards)/quiz-question.mdx , https://support.polleverywhere.com/hc/en-us/articles/53795982333851-Question-Flows-in-Poll-Everywhere-2-0 , https://github.com/HassanA01/Hilal/issues/51 , https://onlinelibrary.wiley.com/doi/pdf/10.1002/acp.70217）
- **排行榜的积极效果主要来自“表现反馈”而非社会比较；大而全的榜会伤害中后段学生**：Kloc、Belo 与 Li (2024) 的随机现场实验（3,762 名候选用户；3,670 人分入 188 个榜，约 20 人/榜；最终样本 2,491；后续 Prolific 在线实验 742 人）发现：高分散度榜单带来更高参与，但机制拆解显示真正驱动效果的是 performance feedback，社会比较与社会存在均不显著，结论是“一刀切的排行榜无效”。JCAL 2024 系统综述（检索摘要）把榜单分为绝对榜、相对榜（邻近名次）与 Top-N；HKU 小样本研究中绝对榜后排学生更焦虑、相对榜更有激励（检索摘要）。Yu-kai Chou 给出的实操尺度是“本人居中、上下各 5 名”的邻域榜，主榜不超过 3–5 个，并区分周/月/全时三个时间尺度。（来源：https://rodrigobelo.com/assets/pdf/leaderboards.pdf , https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jcal.13077 , https://hub.hku.hk/bitstream/10722/368255/1/content.pdf , https://yukaichou.com/gamification-analysis/leaderboard-design-definitive-guide-octalysis/）
- **速度计分与公开 Top-N 榜会诱发抢答猜测；匿名与代号能保护后段学生**：ICOTS10 2018（检索摘要）在统计大课里比较 Kahoot 竞速榜与匿名非竞速平台：学生为了冲进前五名会快速乱猜，匿名平台上记录到的成绩更高；性别差异显著（60% 男生强烈同意竞争；女生更偏好匿名，Fisher p=0.006 与 p=0.025）。Bai 等（2021，检索摘要）显示绝对榜后 1/3 的学生更偏好匿名比较。工业界的折中做法是 Slido：按答对题数排名，用时只用于同分判定；屏幕端只显示前 5 名，参与者在自己的设备上看到自己的名次。J-STAGE 的匿名课堂系统把他人显示为“其他用户”，只高亮“你”。（来源：https://discovery.ucl.ac.uk/id/eprint/10086481/1/ICOTS10_4I3.pdf , https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jcal.13077 , https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538 , https://www.jstage.jst.go.jp/article/isken/28/0/28_11/_pdf/-char/ja）
- **等待时间是课堂反馈中杠杆最高的变量：平均 0.9 秒 → 至少 3 秒 → 难题 10–15 秒**：Edutopia 引 McCarthy (2018)：教师提问后平均只等 0.9 秒；研究给出的下限是 3 秒，能提升作答长度、参与度与追问；McCarthy 建议最多等到 15 秒（多数在第 10–12 秒有人响应），15 秒仍无人则直接点名。OSEP 的《Opportunities to Respond》把标准流程写成“提问 → 等 3–5 秒 → 给信号 → 全班作答 → 具体反馈”。Lemov 的 cold call 关键在“先提问、停顿、再点名”，先点名会让其余学生走神；有思考时间与同伴讨论时，学生对随机点名的接受度更高（检索摘要）。（来源：https://www.edutopia.org/article/mastering-the-pace-and-tone-of-your-questions-to-students/ , https://osepartnership.org/resources/file/56/download）
- **全班应答信号比举手覆盖率高得多，但“你懂了吗”式的自评是弱证据**：检索摘要显示：传统举手参与率约 27.8%，全班应答策略约 51.5%。OSEP 列出的非语言应答包括 thumbs up/down、站起坐下、A–D 卡片与小白板，要求老师先给 3–5 秒等待、再发统一信号。Dylan Wiliam 提醒：“你懂了吗”的 thumbs 是自我报告，不能作为真实理解的证据；更好的做法是让学生判断一个答案或等式对不对，用手指表示 1–4，或用小白板写出推理。（来源：https://osepartnership.org/resources/file/56/download , https://arc.educationapps.vic.gov.au/learning/sites/evidence-to-action/12148/Beyond-raised-hands-hearing-from-every-student）
- **鼓掌/贴纸/屏幕 emoji 的证据混杂：物理手势强于屏幕 emoji，公开奖励有反作用，要少而准**：PLOS ONE 2022 的实验（检索摘要）比较手势与 Zoom 式“鼓掌 emoji”按钮：手势组在社交连接与共情上提升，emoji 鼓掌组与对照无差异，反而出现更多负面语言。定性研究显示害羞学生可用 emoji 鼓掌表达欣赏；但 Tunstall & Gipps 与课堂管理指南都提醒，公开的掌声、贴纸、分数容易引发竞争和操纵感，并削弱内在动机。行为研究建议表扬与纠正比不低于 4:1（高风险学生 9:1，Caldarella 等 2019，检索摘要）。因此屏幕掌声应留给里程碑，并配一句“全班一起鼓掌 3 秒”的提示，不做个人“错脸”。（来源：https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0270399&type=printable）
- **大屏可读性是被忽略的物理约束；当前模板字号只有 15–26px（约 1.4–2.4% 屏高）**：Epson 的 4/6/8 规则：分析型内容最远观看距离 ≤ 4×屏高，课堂这类基础观看 ≤ 6×，视频类被动观看 ≤ 8×。RavePubs 给出：可读内容的屏高至少为最远观众距离的 1/6（细看图像为 1/4），字符至少 10 弧分，即每 7 英尺观看距离 1/4 英寸（约 6.35mm / 2.13m）。换算：在 6×屏高距离上，10 弧分字符高只相当于屏高的约 1.75%（1080p 约 19px），这是“能认出”的下限；舒适阅读取 2–2.5 倍，即正文 40–48px、标题 72–96px。投影在明亮教室会把颜色冲淡 20–30%，ANSI/INFOCOMM 3M-2011 要求文字对比度 7:1、图像 15:1、动态视频 50:1（检索摘要）。本仓库实测：11 套课件模板文字节点多为 15–26px，题目 20–34px，整体处于可读下限甚至以下。（来源：https://www.epson.co.uk/en_GB/buying-guides/projector-screen-size , https://ravepubs.com/angles-of-reflection-too-close-for-comfort/ , https://www.utas.edu.au/__data/assets/pdf_file/0004/1634953/UTAS-AUDIO-VISUAL-STANDARDS-AND-SPECIFICATIONS-V2.02.pdf , https://www.nature.com/articles/370423a0 , https://www.cena.com.cn/tablet/20170511/87026.html）
- **注意力没有固定的 10 分钟定律，但 4.5–5.5 分钟与 9–10 分钟是滑落点，互动应每 10–15 分钟一次**：Wilson & Korn (2007)（检索摘要）指出“10–15 分钟注意力极限”缺乏稳健证据；Bunce 等 2010 的点击器研究（检索摘要）发现注意力滑落峰值约在开课后 30 秒、4.5–5.5 分钟、9–10 分钟，越到课末越频繁，而在主动学习环节中及紧随其后时滑落更少。2025 年《Advances in Physiology Education》建议每 10–15 分钟安排一次互动（50 分钟课安排 3–4 次）。一项以心率为参与度代理的研究（42 节医学院课堂，PMC6886849，检索摘要）发现活动结束后参与度并未“重置”，说明互动的价值来自活动本身——互动必须承载真正的决策，而不是装饰。（来源：https://www.tandfonline.com/doi/abs/10.1080/00986280701291291 , https://journals.physiology.org/doi/full/10.1152/advan.00240.2025 , https://pmc.ncbi.nlm.nih.gov/articles/PMC6886849/）
- **课堂仪式有稳定的时长模板：开场 3–5 分钟、出口条 3–5 分钟（1–2 题），错误率超 30% 应全班重讲**：bell ringer 常见 3–5 分钟（写作类 3–10 分钟）；exit ticket 为 3–5 分钟、通常 1–2 题。2024 年一项观察研究（ERIC ED675361，检索摘要）发现约 65% 的课堂使用了 exit ticket，目标 3–5 分钟的时段在 48–69% 的样本中得到执行，但实际平均耗时 5.0–5.9 分钟，观察员普遍觉得“赶时间”。有文章给出的决策规则是：若全班超过 30% 处于“红区”（不会），下次课应全班重讲。（来源：http://files.eric.ed.gov/fulltext/ED675361.pdf , https://chasopys.ps.npu.kiev.ua/archive/109/8.pdf）
- **希沃/ClassIn 的反馈组件清单可几乎直接映射成节点：蒙层、抢答、答题分布、随机选人、计时、分组计分**：希沃白板 5 的课堂活动内置 20+ 模板（趣味分类、超级分类、选词填空、知识配对、分组竞争、判断对错），选模板→填内容→设规则约 3 分钟；蒙层是“选中对象→右键添加蒙层→授课时用橡皮擦逐点擦开”；计时器有倒计时（到点自动提醒）和正计时两种；抽号+烟花用空格开始/停止、Ctrl+R 重置；培训材料建议单次游戏活动 ≤5 分钟、练习 ≤10 分钟。ClassIn 的教学工具栏包含抢答器、计时器/定时器、骰子、答题器（能看到每个选项有哪些学生）、小黑板、随机选人（可设只抽在线学生或全部）、分组讨论（2–50 组），且“随时调用、即用即走”，自动记录答题数据。（来源：https://weishi.360.cn/pcsoft/easinote/ , http://mp.weixin.qq.com/s?__biz=MzkzMjM0NDc1Mw==&mid=2247502177&idx=1&sn=1789b9a06818e3c5fb03b7f341e2c070 , http://mp.weixin.qq.com/s?__biz=MzY5NjMyNTc5Nw==&mid=2247484969&idx=1&sn=8554dedd09ab5faf80654aa166d8b3eb , http://help.eeo.cn/docs/hAT3Og , https://jwc.lzu.edu.cn/jwc/upload/files/N20211024203833.pdf）
- **悬念揭晓的戏剧结构：有争议的目标 + 逐级门槛 + 主持人不预知答案；落差本身就是设计**：CCTV 电视指南关于益智节目的文章（检索摘要）引《谁想成为百万富翁》制片人 David Briggs 的说法：戏剧性来自悬念和“人的因素”，结构上包括竞争目标、题目阶梯造成的门槛，以及主持人也不知道答案（避免表情和语气泄题）。mypolitics 的单轴谜题设计文档（检索摘要）提出“落差本身就是产品”：先让用户押注再揭晓，猜错被框定为“有趣”而非“错”；揭晓可立即，也可延后几题形成第二拍，但延后会让一次猜测悬而未决，是昂贵的打断。（来源：http://tvguide.cctv.com/tvguide/tvcomment/dssk/swqk/gbxk/tjnr/1023.shtml , https://github.com/gi-org-pl/product/blob/main/mypolitics/docs/modules/quiz/questionnaire/checkpoints/single-axis-puzzle.md）

#### 代表案例

- **Slido Quiz**（https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538）：会议与课堂的即时投票/测验工具，以 Q&A 和 quiz 见长。
  - 机制：每题默认 20 秒倒计时，可在题目计时器或 Poll settings 中逐题修改或移除；时间到自动锁定投票
  - 机制：主持流程：Lock voting → 显示结果 → Reveal answer → Next question，揭晓由主持人掌控
  - 机制：屏幕端（Present mode）只显示前 5 名；每位参与者在自己的设备上看到自己的名次
  - 机制：按答对题数排名，同分时再用答题速度（Slido 员工称比较到千分之一秒）
  - 机制：官方建议单场 quiz 不超过 30 题，避免注意力疲劳
  - 备注：已抓取官方社区文档核实。“前 5 名上屏 + 本人名次在个人端”和“正确优先、速度同分判定”是课堂最值得照搬的尺度。
- **Poll Everywhere Question Flows**（https://support.polleverywhere.com/hc/en-us/articles/53795982333851-Question-Flows-in-Poll-Everywhere-2-0）：投票工具的“分步出题”流程编排。
  - 机制：四种流程：Live（从头展示全部）、Quiz（先收答案、隐藏结果）、Question first（先只给题干，再开选项）、Manual（老师用勾选项逐项控制）
  - 机制：步骤：Show question → Live responses → Results（显示/锁定结果）→ Correctness（揭晓正确项）
  - 机制：可选 Timer，按秒设置，显示在流程预览中
  - 机制：Question-first 明确用于“在展示选项前先建立期待”，Knowledge check 用 Quiz 流程把揭晓当作教学契机
  - 机制：支持 Competition 流程：题目 → 倒计时开始 → 选项出现 → 结果
  - 备注：已抓取官方帮助页；页面未给出具体秒数，只说可填秒数。
- **Remotion UI Quiz Question（动效设计规范）**（https://github.com/riaz37/remotion-ui/blob/63e9a0a309be52dbdca6897fa7450469c311143d/apps/web/content/docs/components/(layouts-and-cards)/quiz-question.mdx）：开源 Remotion 视频组件文档对“选择—揭晓”两拍的设计规范。
  - 机制：选项逐条入场，先让观众作出选择，再高亮正确项；文档称这是“整套设计”
  - 机制：揭晓时，未选且不正确的选项淡出/缩小（recede），而不是变成三种新颜色
  - 机制：1080p 下 4 个选项是可读上限；每个选项控制在约 6 个词以内
  - 机制：状态优先级：正确 > 已选 > 错误；支持 pickedIndex=-1 的无选择揭晓
  - 机制：理由：一帧内同时完成选择和揭晓在“社交速度”下不可读
  - 备注：已通过 GitHub 页面抓取核实。很适合作为两拍揭晓的视觉参照。
- **希沃白板 5 课堂活动**（https://weishi.360.cn/pcsoft/easinote/）：国内教室一体机最普及的互动课件工具。
  - 机制：蒙层：选中对象右键添加蒙层，授课时用橡皮擦逐点擦开，先遮后揭
  - 机制：课堂活动内置 20+ 模板：趣味分类、超级分类、选词填空、知识配对、分组竞争、判断对错；选模板→填内容→设规则约 3 分钟
  - 机制：授课模式底栏计时器：倒计时（到点自动提醒）与正计时两种，常用于小组讨论 5 分钟、练习 3 分钟
  - 机制：抽号+烟花：空格开始/停止，Ctrl+R 重置
  - 机制：系统自动计分与音效反馈；培训材料建议单次游戏活动 ≤5 分钟（练习类 ≤10 分钟）
  - 备注：来自软件介绍页与教师培训文章（检索摘要，未逐页抓取）。蒙层、抢答式分组竞争、抽号烟花是最值得移植的三件套。
- **ClassIn 教学工具**（http://help.eeo.cn/docs/hAT3Og）：在线/混合教室的教学互动工具栏。
  - 机制：抢答器、定时器/计时器、骰子
  - 机制：答题器：快速收集全班答案，可看到每个选项有哪些学生；小黑板负责主观题
  - 机制：随机选人：滑动条抽取，可设只抽在线学生或全部，台上/台下图标区分
  - 机制：分组讨论：2–50 组，随机分组或沿用上次分组，可把小组黑板复制到主教室
  - 机制：所有工具“随时调用、即用即走”，自动记录答题数据供课后查看
  - 备注：来自 ClassIn 帮助中心与兰州大学教师手册（检索摘要）。说明课堂反馈工具必须一键可达，而不是预先编排。
- **Kahoot!**（https://support.kahoot.com/hc/en-us/articles/115002308428-Kahoot-question-types）：竞答式课堂游戏的代表产品。
  - 机制：每题可设时间限制；exams2kahoot 文档列出允许值为 5/10/20/30/60/90/120/240 秒（该包默认 60 秒），官方帮助页说明最少 5 秒、最长 4 分钟并随题型不同
  - 机制：按正确 + 速度计分，驱动领奖台与实时排名
  - 机制：以昵称参与，可匿名
  - 机制：结束后显示领奖台
  - 备注：时间值已由 CRAN exams 文档抓取核实；官方帮助页 403（检索摘要）。多项研究批评其速度计分与短计时导致焦虑、猜测。
- **Mentimeter**（https://kinescope.com/edtech-map/compare/mentimeter-vs-slido）：演示型互动投票/词云/测验工具。
  - 机制：Menti Live 提供约 13 种题型：投票、词云、排序、量表、开放题、测验等
  - 机制：Quiz 幻灯片带排行榜，分数累计整场产生一位赢家
  - 机制：匿名 Q&A，手机端可主持/审核（Pro）
  - 机制：与 PowerPoint、Teams、Zoom、LMS 集成
  - 备注：来自对比网站（检索摘要）。词云、量表、排序这类“非对错型”反馈组件可补充纯测验之外的课堂气氛。
- **Yu-kai Chou 排行榜设计指南**（https://yukaichou.com/gamification-analysis/leaderboard-design-definitive-guide-octalysis/）：游戏化设计者对排行榜尺度的实操指南。
  - 机制：邻域榜：本人居中，显示上方 5 名与下方 5 名
  - 机制：主榜不超过 3–5 个，超过会出现排名疲劳
  - 机制：周/月/全时三种时间尺度并行，推荐周重置
  - 机制：六个切片维度：时间、行为、段位/分级、地域、社交关系、团队
  - 机制：整体榜会让 9,900 人挫败；应先给“看得见的下一名”
  - 备注：观点性文章，无实验数据，但与学术综述方向一致，适合作为 UI 参数来源。
- **Kloc, Belo & Li (2024) 排行榜构成现场实验**（https://rodrigobelo.com/assets/pdf/leaderboards.pdf）：面向欧洲中学生在线备考平台的随机现场实验 + 后续在线机制实验。
  - 机制：现场：3,762 名合格用户，3,670 人被分入 188 个榜（约 20 人/榜），最终样本 2,491
  - 机制：随机对比：无榜、低分散（同伴表现相似）、高分散（同伴表现差异大）
  - 机制：后续 Prolific 在线实验 742 人，分离社会比较、表现反馈、社会存在三种机制
  - 机制：结果：高分散榜参与更高；真正驱动效果的是 performance feedback，社会比较与社会存在均不显著
  - 机制：竞争性高的用户更偏好相似、高强度竞争；竞争性低者偏好低相似、低强度
  - 备注：PDF 已抓取并用 pypdf 解析确认数值。结论是不要做“一刀切排行榜”，优先给个人表现反馈。
- **Hilal 开源多人答题游戏 #51（延迟揭晓）**（https://github.com/HassanA01/Hilal/issues/51）：一个开源多人答题项目里“把所有作答收齐后再揭晓”的 issue 与修复。
  - 机制：提交后保留中性锁定态：高亮已选、无对错颜色、文案提示等待其他玩家
  - 机制：前端只在收到后端 answer_reveal 广播后进入 reveal 阶段
  - 机制：揭晓在全员作答或倒计时结束时触发；未作答者也能看到揭晓但不加分
  - 机制：分数只在揭晓时结算，不在点选时结算
  - 备注：已抓取 issue 原文。是“锁定态 + 服务端/老师触发揭晓”最简洁的落地范例。

### 3.2 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景）

#### 关键发现

- **社会比较的默认反应是向上比较与对比效应，公开排名会持续拉低多数人的自我评价**：Festinger 的社会比较理论认为，人在缺少客观标准时会通过他人评价能力，并偏好与自己相近或略高的对象。Gerber、Wheeler 与 Suls (2018) 对 60 余年研究的元分析（Psychological Bulletin）发现：二选一时人们强烈偏好向上比较，即使自尊受威胁时向下比较也不占主导；对比（contrast）是最常见反应，尤其影响能力判断；当比较改变个体在能力上的相对位置时，效应量约 −0.75 至 −0.65，情绪约 −0.83 至 −0.65；不相似启动下更强（−0.44 至 −0.27），相似启动只出现弱同化。含义：公开排行榜对除顶端少数外的多数学生都是持续的向上比较刺激，排名越密集、距离越近，对比越强；“看看别人会受激励”只对少数顶端学生成立。（来源：https://pubmed.ncbi.nlm.nih.gov/29144145/ , https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf）
- **公开绝对排名对低成就/低水平学生风险最大：内在动机下降、焦虑与抗拒上升**：Bai、Hew、Sailer 与 Jia (2021) 对 50 名在线研究生的两个准实验发现：在绝对排行榜上，高名次学生的内在动机（兴趣/享受）显著高于低名次学生，低名次学生报告不安、压力与同伴压力；在相对排行榜上，后三分之一参与度更高、完成更多非计分任务，且更愿意公开名次；绝对榜上后三分之一偏好匿名以保面子，超过一半的高名次学生希望显示真名（样本为东亚学生；原文 403、仓储超时，细节来自检索摘要）。Tran (2026) 对 185 名越南非英语专业大学生（98 名 ≤A2、87 名 ≥B1）的交叉准实验：私密进度条 vs 公开投影榜，内在动机 4.12 vs 3.24（d=1.43），外在调节 2.64 vs 4.38（d=−2.78），无动机 1.92 vs 2.56（d=−1.05）；写作焦虑条件主效应 F(1,183)=142.58，ηp²=.438，条件×水平交互 F=38.64，ηp²=.174；心理抗拒交互 F=29.45，ηp²=.138，低水平学生出现躯体焦虑、评价恐慌与行为抗拒。JCAL 2024 系统综述（20 篇文献、22 项研究、29 个干预，均在高教，约半数 ≤1 小时）认为排行榜效果高度依赖设计；检索摘要提到其建议对低名次匿名、明确积分规则，且尚无研究直接比较绝对/相对/Top-N。Kahoot 小班研究记录到“看到自己在榜底很丢脸”的考试焦虑。（来源：https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://jurnal.untan.ac.id/index.php/JEEP/article/view/106248）
- **SDT/CET：竞争本身不是问题，“控制性/去竞争”才是；质量而非强度决定结果**：自我决定理论（SDT）区分自主（自愿/意愿）、胜任（有效/掌握）与归属（温暖/联结）三种基本心理需要；认知评价理论（CET）认为外部事件可被解释为信息性、控制性或去动机化。Moller、Kornfield 与 Lu (2024) 将这一框架用于数字游戏竞争：竞争可以满足需要，也可以挫败需要；真正的竞争（true competition，striving with，把对手当伙伴、追求学习与卓越）与去竞争（decompetition，striving against，追求支配、优越与征服）相对；质量而非数量/强度决定结果。他们指出 Tyack 与 Mekler (2020) 对 110 篇 CHI/CHI PLAY 论文的综述中，胜任 85%、自主 65%、归属 57% 被讨论，但竞争相关引用为零——竞争在 SDT 游戏研究中长期被忽视。Reeve (2023) 的概括是“竞争能增强动机——但通常会削弱它”。可操作设计开关包括：按技能分组的多个榜（而非一个全民榜）、让分/障碍（handicapping）、团队/组间竞争（而非个人竞争）、可 opt-in/opt-out、鼓励知识分享、禁止嘲讽、匿名/私密或可识别的显示。实证提示：高竞争特质者从竞争中受益、低竞争特质者被削弱（Song et al. 2013）；竞争对女性内在动机的削弱更大（Deci et al. 1981）；组间竞争比个人竞争产生更高内在动机与表现（Tauer & Harackiewicz 2004）。（来源：https://academic.oup.com/iwc/article/38/3/433/7690722 , https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf）
- **经典与元分析：可预期、表现挂钩的有形奖励削弱内在动机；信息性反馈增强**：Deci (1971) 的三个实验：实验 1 让 24 名参与者解 SOMA 拼图，每解一题付 1 美元；在撤销奖励后的 8 分钟自由选择期，报酬组继续拼图的时间明显低于基线，未报酬组下降更小；实验 2 在大学报社对标题写作按件付 0.50 美元，撤酬后效率不再提升且缺勤趋势增加；实验 3 用口头表扬与能力信息反馈（“你完成得很好，很多参与者没完成”“这题很难，你进展很好”）没有削弱内在动机，反而维持了它。Deci、Koestner 与 Ryan (1999) 对 128 项实验的元分析显示：参与 contingent 奖励 d=−0.40、完成 contingent d=−0.36、表现 contingent d=−0.28；有形/预期奖励显著削弱自由选择动机；正向反馈提升自由选择行为 d=+0.33、自评兴趣 d=+0.31；有形奖励对儿童伤害大于大学生，口头奖励对儿童的提升较弱。Hanus 与 Fox (2015) 的 16 周课堂研究（约 71 名学生、4 次测量；据检索摘要）中，排行榜+徽章组的动机、满意度、赋权感随时间下降，期末成绩更低且由内在动机中介。边界：Deci 1971 样本很小、以美国大学生为主；Hanus & Fox 的游戏化条件缺乏自主性。（来源：https://selfdeterminationtheory.org/wp-content/uploads/2019/03/2019_RyanRyanDiDomencio_Deci1971.pdf , https://pubmed.ncbi.nlm.nih.gov/10589297/ , https://www.sciencedirect.com/science/article/abs/pii/S0360131514002000）
- **个人最佳/时间比较是更安全的默认锚点：能带来自豪与进步感，不触发“压过别人”**：Gürel、Brummelman 与 Sedikides (2020) 将 583 名 8–16 岁儿童（M=11.65，SD=1.92）随机分配到社会比较（向上/向下）、时间比较（向上/向下）或无比较组。结果：向下社会比较与向下时间比较都提升自豪（3.05 vs 对照 2.59，p<.001）；向上比较降低自豪并增加羞耻（2.20 vs 对照 2.59；羞耻 1.74 vs 1.57）。关键差异在目标：社会比较使儿童采用优越目标（2.20 vs 对照 1.90，p=.002），时间比较没有（2.02，p=.189；社会>时间 p=.020）；时间比较比社会比较带来更多进步感（3.08 vs 2.87，p=.006）与更高的“改进/优越”目标比（p=.004）；这些效应在 8–10、11–13、14–16 岁三个年龄段相似。Tran (2026) 的私密进度条也比公开榜有更高内在动机与更低焦虑。含义：个人最佳/与过去自我比较是更安全的默认反馈层；社会比较只能作为可选附加层。（来源：https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077）
- **匿名、相对、小范围、可退出：四个能显著降低比较威胁的设计杠杆**：四个变量能降低比较威胁，且都有直接证据或框架支持：（1）匿名/私密——Bai 等绝对榜后三分之一偏好匿名；Tran 建议“匿名、按分数聚类的相对循环，而非严格排名阶梯”；JCAL 建议对低名次匿名；Moller 等把“排行榜匿名/私密 vs 可识别/公开”列为界面层关键变量，并假设允许玩家选择是否/如何显示榜位会提升内在动机与福祉。（2）相对而非绝对——只显示学习者附近（前后 2–3 名）或分段，而不是完整名单；Bai 的相对榜让后三分之一更参与；StepsApp 的“红区”也用相对位置而非只看第一名（但它是淘汰设计，见案例）。（3）小范围——Duolingo 按前一周参与度相近匹配成联赛；Fitbit 田野研究显示排行榜总体 +约 370 步/天（约 +3.5%），但原本活跃者 −约 630 步/天（−5%）、久坐者 +约 1,300 步/天（+15%），小榜与相对位置效应显著，说明大而全的榜会伤害非顶端者。（4）可退出——Moller 的 taxonomy 把 opt-in/opt-out 列为需要支持的具体特征；课堂应允许一键隐藏且不惩罚。（来源：https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://pubsonline.informs.org/doi/10.1287/mnsc.2022.4581 , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）
- **刻板印象威胁：公开排名会把“能力诊断”与身份显著性叠加，可能扩大差距**：Nguyen 与 Ryan (2008) 对刻板印象威胁实验的元分析（Journal of Applied Psychology）显示：总体 \|d\|=.26；女性 .21、少数族裔 .32；困难测验上女性 .36、少数族裔 .43；数学认同较高的女生 \|.52\|，低认同 .11。公开排名、按能力或身份标签、公开指出“谁落后”容易让负面刻板印象（女生理科、低 SES、农村/慢班、神经多样性等）变得显著，尤其当任务被描述为“测能力/智力”时。检索摘要提到：低能力轨道学生在任务被框定为“测智力”时表现更差，而框定为“游戏”时差异消失（Berjot et al. 2014）；规范性/选拔性评价会压低工薪阶层学生表现，形成性评价可消除差距（Cnesco 2023）。含义：不要把排名包装成能力诊断或与分班/评优挂钩；用游戏化挑战框架、私密反馈、避免身份标签。（来源：https://psycnet.apa.org/record/2008-16251-009 , https://hal.science/hal-04111886v1/file/Berjot%26alIRSP2014.pdf , https://www.cnesco.fr/fr/conference/evaluation-en-classe/comprendre/evaluation-et-equite/）
- **年龄与文化：高年级与东亚面子文化下，公开个人排名更需谨慎**：发展研究：5–6 岁儿童已能比较当前与过去结果，6–7 岁能比较现在/过去自我；8 岁以后更常用社会比较估计能力，升入中学后兴趣上升（Gürel 等 2020 综述）；检索摘要称约 9–10 岁 40%、13–14 岁 80% 的儿童把社会比较作为自我评价依据，7–9 年级向上比较增强。文化方面：Bai 等 (2021) 的东亚样本中后三分之一更倾向匿名以保面子，超过一半的高名次学生希望显示真名；Zhao 与 Heyman (2016) 的三项研究（N=150/174/137）发现中国学生比美国更认可“隐藏努力以保持竞争优势”，且双方排名相近时更明显；Bong 等 (2026) 综述指出东亚学习者的集体主义、家庭主义、儒家自省/考试导向和低自我提升倾向塑造了回避动机与“动机-成绩悖论”。国内“班级优化大师”因公开排名+扣分+与评优/家长付费查看挂钩遭舆论反弹，2023-06-06 取消全部排名功能；2019 年八部门意见明确学校要求统一使用的教育 App 不得收费，推荐使用的不得与教学管理、学分、成绩、评优挂钩，教育部多次禁止公布成绩排名。（来源：https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://onlinelibrary.wiley.com/doi/10.1002/ijop.12285 , https://link.springer.com/article/10.1007/s10648-026-10140-9 , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html）
- **失败惩罚的争议：扣分/生命值能提高认知投入，但更常造成负分、压力与不公感**：Punja 与 Tomar (2026) 对 250 名一年级医学生、两个生理学模块的交叉准实验发现：团队游戏中的“偷金币”最多转移 2 枚、被针对时单次最多可损失 22 枚（而奖励最多只能赚 2 枚）；中枢神经模块 95% 的队伍最终净分为负（内分泌模块 40%），尽管原始 GRAT 得分并不低于传统组（p=0.43；内分泌模块反而更高 p=0.006）；只有 7.5% 队伍达到“优秀”；学生认为规则不公，作者认为惩罚切断了努力与奖励的联系、挫伤胜任与自主，结论是竞争必须与心理安全平衡。检索摘要：2026 年 Computers & Security 的 n=128 实验发现损失框架组对体验的喜爱更低，但知识增益 +10.71% vs 固定奖励 +4.65%（“生产性认知摩擦”）；Sun 等 (2018) 指出连续 3 次失败会显著提高玩家挫败。含义：课堂默认不扣分、不设生命闸门；若挑战模式需要风险感，用可恢复护盾（3 格、答错只消耗护盾并断连击，连对 2 题恢复 1 格或教师重置），连错 3 次转提示/降难度。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC13459313/ , https://www.tandfonline.com/doi/full/10.1080/10872981.2026.2715862 , https://www.sciencedirect.com/science/article/pii/S0167404826003639 , https://www.sciencedirect.com/science/article/abs/pii/S0360131518300010）
- **按能力分组与“差一点”排名：可降低同组对比、提升近失动力，但必须去标签、去淘汰化**：Marsh 等 (2008) 的 BFLPE 综述表明：同等能力的学生在高能力班级/学校中学术自我概念更低，在低能力群体中更高；该效应跨国家、跨设计、跨时间稳健，对分轨、能力分组、重点校/资优项目有直接含义。Moller 等 (2024) 把“按技能分组的多个榜”列为需要支持的竞争特征，把“一个全民榜”列为需要挫败的特征；按能力分组可以降低与高手比的对比伤害，但并不会消除比较（高能力组内部仍有底部），永久分组/公开标签还会带来刻板印象与固定型思维风险。StepsApp “Battle Royale”用每日红区淘汰线制造“差一点掉下去”的紧张：最少 5 人、约 7 天封顶、红区线随人数缩小上升、无安全领先、只有 112 步差距的“近失”也值得认可；它带来强参与，但核心是淘汰焦虑。课堂可借用“相对位置/差一点到下一档”，不能借用“淘汰/垫底恐惧”；分组应临时、私密、可轮换、无标签、不可与评优挂钩。（来源：https://rd.springer.com/article/10.1007/s10648-008-9075-6 , https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf , https://steps.app/blog/challenges/battle-royale-challenge-how-we-built-it）
- **证据边界：现有研究以高教、短时和小样本为主，课堂落地必须小样本试玩与本地度量**：JCAL 2024 的 20 篇文章全部在高等教育，约一半干预 ≤1 小时；Bai 等仅 50 名研究生；Tran 2026 是单篇准实验；Duolingo +17% 来自单一高管复盘，且以可刷的“学习时间”计；Hanus & Fox 约 71 人且游戏化条件缺乏自主性；Deci 1971 实验 1 仅 24 人。上述数字应作为“默认值/假设”，不是绝对结论。建议在 11 套教学模板上各找 ≥30 名学生、≥2 轮小样本试玩，对比个人最佳、匿名相对榜、团队榜、公开前 3 四种模式，监测自愿退出/隐藏率（目标 <5%）、后 1/3 参与度、重试/跳过率、掌握度前后测与情境焦虑自评，再决定默认配置。（来源：https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://www.sciencedirect.com/science/article/abs/pii/S0360131514002000 , https://selfdeterminationtheory.org/wp-content/uploads/2019/03/2019_RyanRyanDiDomencio_Deci1971.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）

#### 代表案例

- **Duolingo 联赛（Leagues）**（https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth）：Duolingo 将原本按好友/家庭的排行榜改为按参与度相近匹配的分层联赛（青铜→白银→黄金等），每周按榜单位置晋级，自动加入、无需额外任务。
  - 机制：匹配机制：按前一周参与度相近而非好友关系匹配，制造同质、小范围的竞争。
  - 机制：分层晋升：段位递进 + 每周结算；高段位竞争更激烈，给活跃用户更高目标。
  - 机制：结果：学习时间 +17%；每周 ≥5 天且每天 ≥1 小时的高活跃学习者规模增至 3 倍；D1/D7 留存显著提升（CURR 显著性当时无法计算）。
  - 机制：副作用：指标是可刷的 XP/学习时间；二手资料称每联赛约 30 人、约 10 个段位（主来源未确认）；N=111 实验与二手综述提到顶端 coasting、底端刷分后退出。
  - 备注：主来源是 Lenny's Newsletter 上 Duolingo 前 CPO 的复盘，不是同行评议论文；+17% 是单一来源。可借鉴的是“按相近参与度分组 + 小范围 + 周周期 + 正常学习即可晋级”，不可照搬全球/好友榜；离线课堂没有匹配与赛季系统，建议用 4–6 队或 8–10 人临时分组。
- **Bai 等（2021）：绝对榜 vs 相对榜**（https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743）：两个准实验，50 名在线研究生，比较绝对排行榜（完整名次）与相对排行榜（附近/分组参照）对不同名次学生学习动机、参与和表现的影响。
  - 机制：绝对榜：高名次学生内在动机显著高于低名次学生；不同名次的表现与参与差异不显著；低名次学生报告不安、压力与同伴压力。
  - 机制：相对榜：后三分之一参与度更高、完成更多非计分任务、态度更积极；前三分之一表现更好。
  - 机制：匿名偏好：绝对榜上后三分之一偏好匿名以保面子；相对榜上后三分之一更愿意公开；超过一半的高名次学生希望显示真名。
  - 机制：样本为东亚研究生，面子规范可能放大结果。
  - 备注：说明“相对榜”是参照系设计，不只是 Top-N；低名次者的匿名偏好随榜单类型变化。ScienceDirect 原文与 Augsburg 仓储均抓取失败（403/超时），以上细节来自检索摘要，需在试玩中复核。
- **Tran（2026）：私密进度条 vs 公开投影榜**（https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）：185 名越南非英语专业大学生（98 名 ≤A2、87 名 ≥B1）在两周内交叉完成同质写作任务：一周用私密个人进度条，一周用实时投影公开榜，随后测动机、写作焦虑与心理抗拒。
  - 机制：内在动机：进度条 4.12 vs 公开榜 3.24（d=1.43）；外在调节 2.64 vs 4.38（d=−2.78）；无动机 1.92 vs 2.56（d=−1.05）。
  - 机制：写作焦虑：条件主效应 F(1,183)=142.58，ηp²=.438；条件×水平交互 F=38.64，ηp²=.174；心理抗拒交互 F=29.45，ηp²=.138。
  - 机制：低水平（≤A2）学生在公开榜下出现躯体焦虑、评价恐慌、行为抗拒与赶任务。
  - 机制：建议：避免公开绝对榜；用私密进度条；若引入竞争，用团队挑战或匿名、按分数聚类的相对循环，而非严格排名阶梯。
  - 备注：单篇准实验、自评量表、同校样本；但内部交叉设计较干净、效应量大。是“课堂投影公开榜 + 低水平学生”风险最直接的证据。
- **ClassDojo 公开行为积分**（https://citejournal.org/volume-25/issue-2-25/current-practice/learning-to-be-technoskeptical-engaging-preservice-teachers-in-critical-examinations-of-educational-technologies/）：课堂行为管理 App：教师实时加减分，积分/排行榜可在全班大屏展示，家长可收到通知并查看持久行为记录。
  - 机制：公开展示：绿色提示音/红色蜂鸣、实时积分与排行榜；错误和扣分可被全班看到。
  - 机制：持久记录与家长推送：自动保存行为记录、红绿环形图、家长提醒，容易形成标签。
  - 机制：批评：排名制造竞争与不安，底部学生尤甚；公开宣布分数可能羞辱学生；监控降低冒险与创造力。
  - 机制：2025 年 65 名职前教师（63 份回答）分析：44% 提到负面学生体验（羞耻/尴尬）、40% 提到竞争/嫉妒/霸凌、27% 提到削弱内在动机；32% 家长过度介入、21% 数据隐私、14% 惩罚性/不公平。
  - 备注：典型“公开积分 + 家长可见 + 持久记录”高风险组合。对帧演工坊：投影端不显示个人分数/末位；家长/学生报告只呈现进步与掌握度。
- **班级优化大师：国内课堂行为积分**（https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html）：国内课堂行为积分/排名工具，教师实时加减分，学生与家长可查看排名，部分学校与评优挂钩。
  - 机制：公开排名 + 扣分：实时分数、排名、家长可见；曾有家长需付 39.9 元/年查看孩子排名。
  - 机制：舆论后果：被称“学生监工”；家长焦虑、孩子因频繁扣分产生厌学情绪；2023-06-06 运营方宣布取消全部排名功能并承诺个人服务免费，未到期“成长手册”退款。
  - 机制：政策：2019 年教育部等八部门意见——学校要求统一使用的教育 App 不得向学生/家长收费，推荐使用的不得与教学管理、学分、成绩、评优挂钩；教育部多次禁止公布成绩排名。
  - 备注：中国课堂的合规红线：公开排名 + 扣分 + 与评优/收费挂钩。帧演工坊导出与课堂投影应默认匿名/不公开个人排名，并避免任何“与评优挂钩”的字段或话术。
- **StepsApp Battle Royale：红区生存赛**（https://steps.app/blog/challenges/battle-royale-challenge-how-we-built-it）：步数挑战：每天步数最低者进入红区（淘汰线），停留即出局，最后留下者胜；最少 5 人、最多约 7 天。
  - 机制：近失/淘汰线：红区线随人数减少而上升；处在线正上方的人比线内更紧张、反复查看，担心“一天慢就掉下去”。
  - 机制：相对/局部排名：不是只看第一名，而是每个人都在意自己与下一名的差距；“每个位置都重要”。
  - 机制：社交线索：显示“5 分钟前/1 小时前”更新，让对手显得实时；界面用中性分隔线，避免羞辱。
  - 机制：设计者承认尚未解决：线上方“差 112 步”的近失者如何被认可。
  - 备注：把“差一点”用到极致，但核心是淘汰焦虑而非学习；课堂只能借用“距个人最佳/下一段位差 1 题/20 分”的相对目标，不能做“差一点被淘汰/垫底”的恐吓。
- **Fitbit 排行榜田野研究（2022）**（https://pubsonline.informs.org/doi/10.1287/mnsc.2022.4581）：利用 Fitbit 用户数据，估计加入步数排行榜对每日步数的影响。
  - 机制：总体 +约 370 步/天（约 +3.5%），但效应高度异质。
  - 机制：原本活跃者 −约 630 步/天（约 −5%）；久坐者 +约 1,300 步/天（约 +15%）。
  - 机制：小榜也有影响；机制可能不止竞争，还包括运动期望/社会规范的变化。
  - 机制：与直觉相反：不是“奖励活跃者、惩罚久坐者”，而是“帮助久坐者、伤害活跃者”。
  - 备注：说明排行榜对高低基线人群方向相反；课堂里“优等生恒强、后进生被激励”的假设可能相反：低基线者受益，高基线者未居顶可能受损。应小范围、按相近基线分组，并监测高成就者动机。
- **Kahoot! 公开榜小班课堂研究**（https://jurnal.untan.ac.id/index.php/JEEP/article/view/106248）：印尼 1–3 人小班 EFL 辅导中使用 Kahoot 的公开排行榜、限时与即时反馈。
  - 机制：高可见性：小班中每个答案与名次立刻被同伴和教师看到。
  - 机制：公开排行榜 + 限时 + 即时反馈放大考试焦虑与负面评价恐惧；一位学生说“看到自己在榜底很丢脸”。
  - 机制：同一研究也发现 Kahoot 能促进信心与结构化参与；效果取决于自信、组规模与文化。
  - 备注：小班/一对一的高可见性反而可能放大羞耻；投影大屏类似“高可见性”。对策：匿名昵称、只显示前 3/团队、允许退出、教师私密看数据。原文 403，内容来自检索摘要。
- **Deci（1971）拼图自由选择实验**（https://selfdeterminationtheory.org/wp-content/uploads/2019/03/2019_RyanRyanDiDomencio_Deci1971.pdf）：三个实验：为有趣拼图提供每解一题 1 美元报酬（实验 1，N=24，三次会话，每次中间 8 分钟自由选择期）；大学报社标题写作按件付 0.50 美元（实验 2）；口头表扬/能力反馈（实验 3）。
  - 机制：报酬组在撤销奖励后的自由选择期继续拼图的时间明显低于基线，未报酬组下降更小；作者归因于外在报酬把因果知觉从内部转向外部。
  - 机制：报社实验：奖励组在报酬撤销后写作效率不再提升，缺勤趋势增加。
  - 机制：口头奖励（“你完成得很好，很多参与者没完成”“这题很难，你进展很好”）没有削弱，反而维持了内在动机。
  - 机制：批评：实验 1 仅 24 人、功效低、部分结果边际显著、样本为美国东北部大学生；后续 128 项研究元分析支持控制性奖励风险。
  - 备注：关键是“控制性 vs 信息性”，不是奖励本身。课堂反馈应强调能力信息与下一步，而不是“为分数/名次而做”；避免把排名与实物奖励绑定。

### 3.3 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强）

#### 关键发现

- **K-12 课堂默认没有学生手机：竞争/合作模式必须以「单机大屏离线」为主路径**：教育部办公厅《关于加强中小学生手机管理工作的通知》（教基厅函〔2021〕3号）要求「原则上不得将个人手机带入校园」「禁止带入课堂」「不得用手机布置作业或要求学生利用手机完成作业」。国际与国内产品都提供无设备路径：Kahoot 2026 年推出 Classic: Unplugged（单一共享屏、全班讨论、教师提交、无倒计时）与 Team Relay: Unplugged（编号题板、轮流选格、教师判定、结束颁奖台）；Baamboozle 只需教师一台设备；希沃「分组竞争」与国内「课堂运动会」「小组积分擂台」「课堂游戏屋」都是零依赖单文件（课堂游戏屋约 108KB、课堂运动会 0.88MB，双击即可离线运行）。帧演工坊的独立导出 HTML 已是单文件内联（src/shared/exportHtml.ts），因此赛制层必须全部内联、默认单机可用；多端只能作为可关闭的增强项。（来源：https://www.gov.cn/zhengce/zhengceku/2021-02/01/content_5584120.htm , https://kahoot.com/zh-CN/schools/unplugged-experiences/ , https://blog.baamboozle.com/baamboozle-power-ups/ , https://easinote.seewo.com/baike , https://forum.trae.cn/t/topic/180657 , https://forum.trae.cn/t/topic/180629 , https://forum.trae.cn/t/topic/180662）
- **Kahoot 计分公式、准确度模式与团队平均分可作为默认可抄基线**：Kahoot 官方公式（How points work 页本轮 403，经 OnlineExamMaker 转引与 Mission.io 交叉核对）：Points = floor((1 − (responseTime / questionTimer) / 2) × maxPoints)；单选满分 1000、多选每个正确项 500、答错或超时 0 分、标准模式无负分、答对保底 50%；30 秒题在 2/10/20/30 秒作答分别约 967/833/667/500 分；0.5 秒内作答按满分。Accuracy 模式取消速度、固定得分；Team 模式团队分为成员得分的平均值（共用设备时全队共同作答），免费版最多 3 队、单场 40 人；The Lost Pyramid 默认 4 人/队（最多 6 人）、每题 2 分钟讨论；Kahoot 并无连胜乘数（连胜只作展示）。→ 帧演工坊默认 formula:'speed'、basePoints:1000、minRatio:0.5、timerSec:20，并强制提供 accuracy（固定 1000）与无计时选项；单设备团队模式用「每队一答」，多端才启用成员平均分。（来源：https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/ , https://mission.io/blog/kahoot-game-modes , https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work）
- **游戏分与正确率必须分轨；计分层应是可开关的表现层，不污染既有判题变量**：Wayground（Quizizz）官方明确：道具只影响 game score 与排行榜，accuracy 只按答对比例计算，每名参与者最多 3 个一次性道具（2X、50-50、Eraser、Immunity、Time Freeze、Double Jeopardy、Supersonic 20 秒 1.5×、Power Play 全体 20 秒 +50%、Gift +800、Streak Saver/Booster、Glitch 10 秒不影响分数）。帧演工坊现状：quizChoice 判题后写变量 'correct'/'wrong'（src/runtime/quizView.ts:235-237），fillBlank/sortable/matching 写 '1'/'0'（fillBlankView.ts:401、sortableView.ts:621、matchingView.ts:448），slider 写数值（sliderView.ts:205-206），timerView 不输出任何结果，且没有统一的「作答完成」事件。→ 新增独立 ClassroomSession，通过 reportAttempt 读取判题结果计算游戏分；原始变量写入保持不变，正确率另算。（来源：https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types）
- **合作模式用「全班共享目标 + 不淘汰」实现共同命运，再用结构化合作保证人人有责**：Gimkit 的 One Way Out（全班合作逃生）与 The Floor Is Lava（答对建造、答错损坏结构但不淘汰个人）、Kahoot 的 Submarine Squad（全班合作，建议 ≤30 人）与 Chill Art（全班共同完成一幅画）证明合作模式不需要个人淘汰。理论上，Johnson & Johnson 的合作学习五要素为：积极互依、个体与小组问责、促进性互动、社交技能、小组自评；TGT 用 4–5 人异质小组、按能力分桌比赛、团队分=成员赛分之和÷人数；STAD 用个人进步分；TBL 的 iRAT（个人 5–20 题）→tRAT（小组同题）与 Think-Pair-Share 都能在单屏上低成本实现。→ 帧演工坊 coop 模式默认 goal=1000、perCorrect=100、perWrong=0、lives=0（可设 3 条命），并给「先想 30–60 秒 → 小组讨论 60 秒 → 抽组汇报」的页面提示。（来源：https://gimkitinfo.com/gimkit-game-modes/ , https://mission.io/blog/kahoot-game-modes , https://en.wikipedia.org/wiki/Cooperative_learning , https://en.wikipedia.org/wiki/Team-based_learning , https://en.wikipedia.org/wiki/Think-pair-share , https://archive.org/details/ERIC_ED295910/ERIC_ED295910）
- **随机点名/抽组要按六要素改造：先讨论、抽小组、可跳过、无放回、匿名、开场说明规则**：Waugh & Andrews（2020）访谈 12 位 50+ 人大课教师，提炼 16 个要素，其中 6 个被假设为关键：开学前两周即启用、解释为什么用、允许同伴先讨论、抽小组而非个人、以「我们组认为」汇报、尊重并表扬努力；配套做法还有允许跳过、无放回抽取、免抽名单与全程一致。使用频率从每周 1 次到每节 15+ 次；引用 Cooper 等（2018）约 60% 学生认为随机点名增加焦虑；在 300+ 人课程中一学期无法重复抽到同一人。→ 帧演工坊 randomPicker 默认 target='team'、noRepeat=true、allowSkip=true、skipPerStudent=1、revealMs=1600、showAliasOnly=true，每节 2–4 次，抽前给 30–60 秒同伴讨论，只显示组名/学号/代号。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://en.wikipedia.org/wiki/Think-pair-share）
- **排行榜要低威胁：默认小组榜、只露前 3、不显示末位与负分、匿名、可一键隐藏、会话级不累计**：AhaSlides 主题排行榜只展示前 10（0 分不上榜），从第 10 名逐名揭晓，主持人可 Reveal next / Reveal all / Replay reveal；同分并列且下一名次跳过；手机只显示本人名次与分数。Mentimeter 显示累计前 10，可放每题后或只在最后，每题最短 15 秒，主持人可把红叉手动改绿勾。反面教训：班级优化大师覆盖 3000 万学生、380 万教师、约 80 亿条点评，因公开排名、扣分（有的老师扣 1–2 分、有的扣 10–20 分）与 39.9 元/年看排名被广泛批评，于 2023-06-06 宣布不再提供任何排名相关服务且个人服务免费；珠海市教育局文件明确「不得使用教育APP公布学生成绩排名」「不得与学分、成绩和评优挂钩」。→ 帧演工坊默认 team 榜（≤6 队全显示、前三高亮）、个人榜默认隐藏、leaderboard='top3'、showBottom=false、anonymize=true、仅内存/sessionStorage、无家长端。（来源：https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition , https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html , https://guancha.gmw.cn/zhuanlan/2023-06/01/content_36603644.htm , https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html）
- **大屏单机成败在教师控台：大按钮 + 快捷键 + 撤销 + 离线第二屏**：国内三个单文件工具的可抄要点：「课堂运动会」2–10 队随机分组、答对 +10/答错 −5、30 秒倒计时、押分 ALL IN、2 连起火焰连击、30 步快照回滚（恢复已判分状态、防重复计分）、冠军海报、0.88MB 单 HTML；「小组积分擂台」4–8 组大卡片、+1/+2/+3/−1 与原因标签（发言/板演/守纪/合作/创新/进步）、按分自动重排并配皇冠/金银铜、积分流与撤销上一步、轮次切换、倒计时、一键颁奖（彩带+领奖台）、localStorage 自动保存；「课堂游戏屋」约 108KB、9 个工具（抽签、随机/手动分组 4–8 人、抢答、计时/节拍器、骰子/任务轮盘）、缩放 50–150%。ClassPoint 内置 Wheel of Names 随机点名并可一键给星；Nearpod Time to Climb 允许教师暂停做讲解。帧演工坊 player.ts 已占用 F/N/P/A/L/B/W/方向/空格/Home/End，新赛制键可用 1–6（判定/抢答）、Backspace（撤销）、T（计时）、H（隐藏榜）、D（抽签）、M（静音）、Esc（关抢答）；并用 presenter.ts 的 window.open + postMessage + sessionToken 做离线第二屏控制台。（来源：https://forum.trae.cn/t/topic/180657 , https://forum.trae.cn/t/topic/180629 , https://forum.trae.cn/t/topic/180662 , https://www.classpoint.io/blog/gamify-lessons-in-powerpoint , https://nearpod.com/blog/gamify-lessons/）
- **多设备（LAN WebSocket + 房间码）是可选增强：主机权威、轻量答题器、失败可降级**：MDN：BroadcastChannel 仅同源；file:// 下 localStorage 行为未定义且可能抛 SecurityError；WebRTC DataChannel 必须带外信令（PeerJS 需要云端或自建信令服务器），不适合离线课堂默认路径；ws 是 Node 端 MIT 库、无运行时依赖、解包 158,616 字节（v8.23.4）。可行方案只在 Electron 桌面端启用：主进程用 ws 起 WebSocket + 同源 HTTP 静态页（http://<局域网IP>:8787/r?room=482913），二维码用 qrcode-generator（MIT，dist/qrcode.mjs 51.9KB 未压缩，按需加载）；学生端是独立的轻量「答题器」页面（不加载 Pixi/Vue 画布），v1 只支持 quizChoice 单选/多选；主机权威计时与判分，题目下发不含正确选项；6 位房间码、上限 60 人（参照 Blooket 免费 60 人、Gimkit 2D 60 人）、心跳 5 秒、断线宽限 20 秒、退避重连 0.5/1/2/4 秒；3 秒内连接失败或主机不可用则提示并回退「继续大屏模式」。估 3–5 人日。（来源：https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel , https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API , https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels , https://peerjs.com/ , https://github.com/websockets/ws , https://registry.npmjs.org/ws/latest , https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage , https://github.com/kazuhikoarase/qrcode-generator , https://data.jsdelivr.com/v1/package/npm/qrcode-generator@2.0.4/flat , https://github.com/andreamancuso/bytedist/blob/ec27d9f0f9fc1132da1eaef8fdec1238ac2b718c/docs/single-file-html.md）
- **现有互动节点缺统一作答事件，是赛制改造的第一块积木**：现状判题分散在各视图内：quizView.evaluate()（第 232–242 行）写 'correct'/'wrong' 并重建 UI；fillBlank.submit()（约 388–401 行）、sortable.check()（约 613–621 行）、matching.check()（约 448 行）写 '1'/'0'；slider 每次变化写数值；timerView 无 hooks。动作系统 setVariable 的 add 只接受数值字面量（player.ts:1931-1943），无法表达速度衰减。建议在 src/runtime/types.ts 的 RuntimeHooks 增加 reportAttempt({nodeId,nodeType,outcome:'correct'\|'wrong'\|'partial',attemptNo,elapsedMs,retry,maxScore})，在各视图判题处调用；会话以 nodeId#attemptNo 去重；「再做一次」传 retry:true，默认 retryPolicy='firstOnly'（可切 'decay' 对齐第 05 轮 3 次尝试 100/70/40/0）；教师手动判定走同一 award 通道并进撤销栈；会话只读镜像 game_round / game_turn / game_streak / game_team_1..6（变量名禁用点号，用下划线）供 branch 与 {{ }} 使用。

#### 代表案例

- **Kahoot! 2026 Experiences（Classic / Accuracy / Team / Unplugged / Team Relay / Submarine Squad）**（https://mission.io/blog/kahoot-game-modes）：同步式课堂竞答的开创者；2026 年把游戏模式改称 experiences，覆盖经典、准确度、团队、无设备、合作与街机类多种玩法。
  - 机制：速度衰减计分 1000→500、0.5 秒内满分、答对保底 50%
  - 机制：Accuracy 模式取消速度、固定得分
  - 机制：Team 模式团队分为成员平均分，共用设备时全队讨论作答；免费版最多 3 队、40 人
  - 机制：Classic: Unplugged：单一共享屏、全班口头作答、无倒计时、教师提交共识答案
  - 机制：Team Relay: Unplugged：编号题板、轮流选格、教师判定对错、结束颁奖台
  - 机制：The Lost Pyramid：默认 4 人/队（≤6 人）、每题 2 分钟讨论；Submarine Squad：全班合作、建议 ≤30 人
  - 机制：Chill Art：全班共同完成一幅画，无淘汰
  - 备注：Mission.io 为竞品博客（已抓取），Kahoot 官方中文 Unplugged 页已抓取；官方 How points work 页本轮 403，公式由 OnlineExamMaker 转引交叉核对。对帧演工坊：优先落 Classic: Unplugged、Team Relay 与 Accuracy 三个低成本形态。
- **Wayground（原 Quizizz）— Team vs Team + 3 个一次性道具**（https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types）：自定节奏竞答与团队对战平台，用每局有限的一次性道具把每题变成带取舍的小决策，并把游戏分与正确率分开统计。
  - 机制：每名参与者最多 3 个一次性道具，底部图标条点击即用
  - 机制：12 种道具：2X、50-50、Eraser、Immunity、Time Freeze、Double Jeopardy、Supersonic（20 秒 1.5×）、Power Play（全体 20 秒 +50%）、Gift（+800 送人）、Streak Saver、Streak Booster、Glitch（10 秒，不影响分数）
  - 机制：道具只影响 game score 与排行榜；accuracy 只按答对比例计算
  - 机制：Team vs Team 模式道具默认开启，可在设置页整体关闭
  - 备注：官方帮助页已抓取。对帧演工坊：道具是 P2 可选层，单设备默认关闭，避免把运气与游戏分误当掌握度。
- **Blooket — 一套题库映射 12 种实时元游戏**（https://blooketapp.com/blooket-game-modes-explained/）：同一套题切换成 Classic、Racing、Gold Quest、Battle Royale 等 12 种实时模式，单局 5–10 分钟，免费 60 人、Plus 300 人。
  - 机制：Classic / Racing：同步答题 + 排行榜 / 速度道具推进赛道
  - 机制：Gold Quest：自定节奏开宝箱（金币、倍率、偷、换）
  - 机制：Battle Royale：1v1 或 team vs team 淘汰赛
  - 机制：每模式标注难度、理想时长（5–10 分钟）与建议人数（6–8+）；免费 60 人、Plus 300 人
  - 机制：Café / Tower Defense 等可留作业或长期经营
  - 备注：第三方汇总站已抓取；Blooket 官方帮助页本轮 403。启示：玩法是配置项而不是重写题目；模式要随模板元信息一起标注建议时长/人数。
- **Gimkit — Team Mode 共享账户与合作模式（One Way Out / The Floor Is Lava）**（https://gimkitinfo.com/gimkit-game-modes/）：以「答对获得资源→购买升级/改变局面」为核心的课堂竞答平台，分 Tycoon 经济类与 2D 世界类两家族，含合作模式与团队共享账户。
  - 机制：Team Mode：Classic 的池化收益版，全队共用一个账户，催生「谁买升级、谁刷题」的讨论
  - 机制：One Way Out：全班合作从实验室逃生，共享目标
  - 机制：The Floor Is Lava：全班合作建造，答错损坏结构但不淘汰个人
  - 机制：2D 模式硬上限 60 人；免费账号约 3 个轮换 Featured 模式，付费模式在免费账号限 5 人
  - 机制：Trust No One 社交推理、Snowbrawl 团队雪仗等
  - 备注：第三方汇总站已抓取。对帧演工坊 coop 模式：直接借鉴「共享进度条 + 不淘汰 + 团队共享账户」。
- **Wordwall Gameshow quiz — 「模板即玩法」的低代码范式**（https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity）：34 个互动模板 + 20 个打印模板，输入一套内容即可一键切换 Quiz、Gameshow quiz、Maze chase 等玩法，并带计时、生命值、难度开关。
  - 机制：Gameshow quiz：计时（无 / 正计时 / 倒计时）、生命值滑块、每 N 题奖命轮频率滑块
  - 机制：求助道具：50:50、×2 分数、Extra Time、Cheat
  - 机制：关卡之间的奖命轮翻牌/转盘赢分数、倍率或额外生命
  - 机制：结束显示排行榜并可回顾答案
  - 备注：Wordwall 官方帮助页本轮 403，以上数值来自第 01 轮检索摘要（docs/research/01-landscape-survey.raw.json 方向 3），仅作形态参照。
- **Baamboozle — 无设备编号题板 + 17 种随机道具**（https://blog.baamboozle.com/baamboozle-power-ups/）：教师投影 8–48 格编号题板，2–4 队轮流选格、口头作答，教师点 OK/Oops 判分并随机触发道具，全程只需教师一台设备。
  - 机制：17 种道具：Fairy 偷分、Rocket 直接第一、Banana 掉到最后、Star 翻倍、Seesaw 换分、Eraser 清零、Virus 全场清零、Gold +50、Boom −50、Gift/Baam 5–25 分等
  - 机制：Classic 全开 vs Classic Jr 仅 Gift/Baam（低龄低刺激）；道具可逐个开关
  - 机制：每题 10–20 秒计时，答错可跳过，题序随机
  - 机制：题板大小 8/12/16/24/36/48；免费版最多 24 题、2–4 队
  - 备注：道具清单已抓取官方博客；题板大小/队伍数/计时来自第 01 轮检索摘要。对帧演工坊：离线单 HTML 最友好的原型就是「格子题板 + 轮流 + 教师判定」。
- **Mentimeter Quiz Competition — 嵌在演示里的轻竞答**（https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition）：演示文稿中的 Quiz Competition 幻灯片：观众扫码进入，主持人按 Enter 开始每题倒计时，手机端显示自己是否答对。
  - 机制：每题最短 15 秒；速度型 1000–500 分或固定 1000 分；答错/未答 0 分
  - 机制：排行榜显示累计前 10，可放在每题后或只在最后
  - 机制：可开 Quiz music；主持人可把红叉手动改绿勾处理拼写差异
  - 机制：团队可共用一台设备作答
  - 机制：最多支持 2000 名参与者
  - 备注：官方帮助页已抓取（创建流程）；主持流程页未抓。启示：轻量嵌入节奏「讲一段—测一题—看前 10」与教师手动改判。
- **AhaSlides Themed Leaderboard — 排行榜的「揭晓仪式」**（https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide）：竞答幻灯片使用的主题化排行榜（Beta）：山地攀登、偶像领奖台、企业阶梯三种主题。
  - 机制：只显示前 10，0 分不上榜
  - 机制：从第 10 名往第 1 名逐名揭晓，主持人可 Reveal next / Reveal all / Replay reveal
  - 机制：同分并列、下一名次跳过（标准竞赛排名）
  - 机制：手机端只显示本人名次与分数
  - 机制：主题可在演示前任换
  - 备注：官方文档已抓取。对帧演工坊 podium：逐名揭晓 + 同分并列跳过 + 一键揭晓/跳过。
- **希沃白板 5 课堂活动 & 分组竞争（国内大屏主流）**（https://easinote.seewo.com/baike）：国内教室大屏白板软件，内置 5 类课堂活动：趣味分类、超级分类、选词填空、知识配对、分组竞争，配合随机点名、计时器等课堂工具。
  - 机制：官方百科称平均 3 分钟制作一份课堂活动
  - 机制：分组竞争：把班级分两队，每队指定「操作代表」轮流上台作答，答对才得分并赢得下一轮（来自第 01 轮检索摘要）
  - 机制：学生直接在大屏上拖拽/点击，系统自动判分并放音效
  - 备注：官方百科已抓取（5 类活动与 3 分钟）；「两队+代表轮流+答对得分」细节来自第 01 轮检索结果（0913edu 区域教研页本轮 TLS 连接失败），仅作形态参照。
- **班级优化大师 — 公开排名/扣分的反面案例**（https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml）：希沃旗下课堂行为积分 App，2016 年上线，覆盖 3000 万学生、380 万教师，累计约 80 亿条教师点评；因公开排名与扣分引发全国性争议。
  - 机制：教师实时加减分（扣分事由细碎，尺度有的扣 1–2 分、有的扣 10–20 分）
  - 机制：按累计分公开排名，部分学校与评优评先、少先队/三好学生挂钩
  - 机制：39.9 元/年可查看排名；家长端收到通知
  - 机制：2023-06-06 宣布不再提供任何排名相关服务、个人服务免费
  - 机制：珠海市教育局：不得使用教育 APP 公布学生成绩排名，不得与学分、成绩和评优挂钩
  - 备注：eol.cn、未来网、光明网评论、珠海市教育局文件均已抓取。对帧演工坊：负分、公开个人榜、跨课累计、家长端四项一律不做。
- **课堂运动会 / 小组积分擂台 / 课堂游戏屋（国内教师自制的离线大屏工具）**（https://forum.trae.cn/t/topic/180657）：三个零依赖单文件网页工具，面向投影/交互白板与「教师一台电脑、学生不扫码、教室不联网」场景。
  - 机制：课堂运动会：0.88MB 单 HTML；2–10 队随机分组（CSV/Excel 导入名册）；答对 +10/答错 −5；30 秒倒计时；押分与 ALL IN；2 连起火焰连击；30 步快照回滚（恢复已判分状态防重复计分）；冠军海报
  - 机制：小组积分擂台：4–8 组大卡片、+1/+2/+3/−1 与原因标签（发言/板演/守纪/合作/创新/进步）、按分自动重排 + 皇冠/金银铜、积分流 + 撤销上一步、轮次、倒计时、一键颁奖彩带 + 领奖台、localStorage 自动保存
  - 机制：课堂游戏屋：约 108KB 单 HTML、9 个工具（抽签、随机/手动分组 4–8 人、抢答、计时/节拍器、骰子/任务轮盘）、默认停在竞赛页防漏题、缩放 50–150%
  - 备注：三帖均已抓取。与 pixi-lowcode 的离线导出形态最接近，可直接借鉴「快照回滚 + 已判分标记」「大按钮 + 撤销 + 颁奖」。

### 3.4 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live）

#### 关键发现

- **「答题→游戏」的关键不是换皮动画，而是答对后的资源兑换层**：Blooket 官方说明所有模式共用同一题集，模式只改变正确作答的兑换方式：Classic 换分数、Gold Quest 换 3 选 1 宝箱、Tower Defense 换建塔金币、Gimkit 换现金/能量再进商店买升级；Wordwall 是一份内容一键切换 34 个互动模板。对帧演工坊：把「答对」变成可见资源（星星/能量/灵感值/工具卡），并在每题后给一次选择或可见变化，是脱离 PPT 感的最短路径。（来源：https://blooketapp.com/blooket-game-modes-explained/ , https://help.blooket.com/hc/en-us/articles/31616660563479-Blooket-Game-Mode-Previews , https://www.wordwall.net/cb/features , https://gimkitjoin.uk/how-to-win-gimkit/）
- **Kahoot 计分：速度只扣一半权重，且可用 Accuracy 模式关掉**：官方公式 points = round((1 − ((elapsed/timer)/2)) × maxPoints)：单题最多 1000 分，2s/30s 得 967，0.5s 内直接满分，到点前答对仍保底约 50%（500 分）；多选 500 分/正确项且无部分分；滑块为 20% 速度 + 80% 精度。Accuracy 模式（2025-05 上线）改为纯正确率、无速度加成、无双倍分，计时器保留（建议 20–30s）且 2026 Q1 起可关闭。官方 FAQ 明确 Classic 连对不加分；团队分取成员平均分。计时器默认 20s，8 档预设 5/10/20/30/60/90/120/240s。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://support.kahoot.com/hc/en-us/articles/115002308428-Kahoot-question-types , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode , https://mission.io/blog/kahoot-game-modes）
- **每题之后必须有「兑换拍」，每 4–6 题一个小高潮**：Kahoot 每题后答案分布柱状图 + 前 5 榜；Blooket Gold Quest 每题后 3 选 1 宝箱；Quizizz 每局最多 3 个道具可随时触发；Wordwall Gameshow quiz 每 N 题出现奖励轮（选牌/转盘赢分数倍率或生命）；Gimkit 任何时候可开商店买升级/道具。建议帧演工坊：每题后 300–600ms 轻兑换拍，每 4–6 题一次大奖拍或风险题，整课最后 2–3s 领奖台。（来源：https://mission.io/blog/kahoot-game-modes , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://blooketwiki.com/blooket-gold-quest/ , https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity）
- **随机性只作用于「表现分」，学习分（正确率）独立且可导出**：Wayground 官方明确 11 种道具只改游戏分与榜位、不影响 accuracy；Test 模式一键关掉道具/排行榜/赎回题；Gimkit Smart Repetition 用抽签池个性化重出错题。结论：帧演工坊必须两条计分轨——星级/掌握度/报告只看正确率与完成度，表现分（速度、连击、道具）只做反馈与演出。（来源：https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://thequizizz.com/wayground-power-ups/ , https://help.gimkit.com/en/article/smart-repetition-ordsp8/ , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode）
- **两种节奏各有代价：同步主持高唤醒但增认知负荷，自定步调利深度但缺课堂能量**：Zatserkovnyi 2025（N=53，ANOVA F(2,50)=5.67, p=.005, η²=.115）：Quizizz 自定步调保留得分最高（85.6 vs Kahoot 82.5 vs Genially 78.2）；自定步调 + 即时纠错降低焦虑，Kahoot 限时增加外在负荷、对慢速处理者不利。另一份课堂分析显示分析类题 Quizizz 平均用时 47.3s（Kahoot 上限 30s），分析题提升 23.4% vs 14.3%。Kahoot Accuracy 模式建议给 20–30s 计时。（来源：https://pedsciences.com.ua/en/journals/tom-28-1-2025/porivnyalny-analiz-instrumentiv-geymifikatsiyi-dlya-pokrashchennya-zasvoyennya-navchalnogo-kontentu-v-umovakh-clil-oriyentovanogo-navchannya-angliyskoyi-movi , https://ejournal.ipinternasional.com/index.php/ijere/article/download/1697/1679/10771 , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode）
- **组队三种做法与主持端屏幕范式**：Kahoot 团队分 = 成员平均分（防人数不均），免费 3 队、同设备 3–5 人；Quizlet Live 把答案拆到各成员设备强制沟通，2–4 人/队，4 人队连对 12 题（2 人队 8 题）、错一次清零；Baamboozle 单屏轮流翻格、教师判对错、2–4 队、24 题上限。主持端大屏统一为「题 + 倒计时 + 已答人数 → 答案分布 → 前 5 榜 → Top3 领奖台（3→2→1 揭晓）」，5 名外只在本人设备看到分数。（来源：https://mission.io/blog/kahoot-game-modes , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode , https://quizlet.com/blog/735 , https://beta.techcrunch.com/2016/04/12/quizlet-creates-a-game-for-groups-in-the-classroom-quizlet-live/ , https://blog.baamboozle.com/baamboozle-power-ups/）
- **错题重出是低成本个体化，不是间隔重复**：Gimkit Smart Repetition：每位玩家看完一遍题单后开始循环，抽签池优先重出第一次答错的题；按学生独立计算、覆盖所有模式与作业、无需设置且无法关闭。官方未公布权重（第三方估算错题约 75%、慢对 35%、快对 15%，非官方）。它只在本局内生效，不跨会话；跨课需自行记录。（来源：https://help.gimkit.com/en/article/smart-repetition-ordsp8/ , https://www.makerstations.io/gimkit-smart-repetition/）
- **排行榜对后段学生的负效应在研究里反复出现，课堂默认应弱化**：43 项实验的元分析报告课堂应答系统学业成就 d=0.772、保持 1.492、动机 0.960、焦虑 −0.338；但 Hanus & Fox 16 周研究显示排行榜+徽章班级动机与期末成绩下降；Toda 等指出表现下降是最常报告负效应、排行榜是最常见诱因；Pham 2025（N=151）焦虑均值 Kahoot 3.30、Quizizz 3.45（低到中性），学生更愿用 Quizizz 自学、用 Kahoot 做课堂团队。→ 沿用第 01 轮「课堂默认不公开排名」，只公布前 5/前 3，并用班级共同目标兜底。（来源：https://susy.mdpi.com/user/review/displayFile/66470640/bkTJ4pdR , https://cemca.org/wp-content/uploads/2026/02/Guidelines-on-the-Use-and-Misuse-of-Games-in-Education-Edited.pdf , https://conference.uin-suka.ac.id/index.php/kice/article/download/2085/1345/4865）

#### 代表案例

- **Kahoot!**（https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work）：教师大屏主持、学生用 PIN 在各自设备加入的同步竞答平台（现称 Classic / Team / Accuracy 等 experiences），课堂竞答的事实标准。
  - 机制：单题满分 1000；正确得分 = round((1 − ((elapsed/timer)/2)) × maxPoints)：2s/30s 得 967，0.5s 内直接满分，到点前答对仍保底 ~50%（500 分）
  - 机制：多选每题 500 分/正确项（4 项 2000），错选清零无部分分；滑块 20% 速度 + 80% 精度；Brainstorm 不计时靠投票得分；Confidence 模式答后自评信心，连对加 50–100 分、连错同额扣分
  - 机制：Accuracy 模式（2025-05 上线）改为纯正确率（1 分/题）、无速度加成无双倍分，计时器保留并建议 20–30s；2026 Q1 起可关闭计时器
  - 机制：计时默认 20s，8 档预设 5/10/20/30/60/90/120/240s
  - 机制：团队分 = 成员个人分的平均值（官方口径）；免费 3 队（mission.io 口径、免费层约 40 人），同设备小组 3–5 人
  - 机制：主持屏流程：题目 + 左侧倒计时 + 右侧已答人数 → 答案分布柱状图 → 前 5 排行榜（带升降箭头）→ Top3 领奖台（3→2→1 揭晓）；仅前 5 在各自设备看到名次，其余只看分数
  - 机制：Classic 连对不加分（官方 FAQ）；另有合作/运气型模式：Chill Art 全班合作、Marble Race 随机分队靠运气、The Lost Pyramid 4 队 2 分钟讨论 + 信心押注
  - 备注：官网 How points work 直接抓取返回 403，公式与阈值来自搜索摘要并经 mission.io、uni-fied 等二手拆解交叉核对；Accuracy 模式上线日期据学术论文与 Kahoot 新闻稿为 2025 年 5 月。
- **Quizizz / Wayground**（https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types）：以学生自定步调为主的竞答与练习平台，2025 年更名 Wayground；有 Classic、Team、Test、Instructor-paced、Homework 等主持方式。
  - 机制：计分（二手口径）：计时开时正确 = 600 基础分 + 最高 400 速度分（约 1000 封顶）；计时关为固定分；连对奖金常被引为 3–5 连 +100、6–8 连 +200、9+ 连 +300（非官方）
  - 机制：官方 11 种道具，每局最多 3 个、单次使用：2X；Double Jeopardy（对翻倍/错清零）；50-50；Eraser（去掉 1 个错项）；Immunity（同题第二次机会）；Time Freeze；Power Play（全班 +50% 得分 20s）；Supersonic（更快作答时 1.5x 20s）；Streak Booster；Gift（给他人 800 分）；Glitch（全员屏幕 10s 干扰，不影响分数）
  - 机制：道具只改游戏分/榜位，不影响 accuracy；Test 模式一键关掉道具、表情、排行榜与赎回题
  - 机制：Redemption questions：结束时重做几道错题；作业截止最多 15 天，可设尝试次数、是否显示答案、是否开计时
  - 机制：团队模式按队汇总/平均（二手口径不一），可随机分队；有 'Strike and Shield' 等互相减分/护盾玩法
  - 备注：官方帮助页可抓取（修改于 2025-11-11）；连对分段与 600/400 公式来自二手资料，未获官方页面确认；Streak Saver 只在部分第三方清单出现。
- **Blooket**（https://blooketapp.com/blooket-game-modes-explained/）：同一套题库套 25+ 种玩法外壳的竞答游戏平台，核心是每次答对后把答题结果换成小游戏资源。
  - 机制：所有模式共用同一题集，模式只改变「答对→游戏动作」的兑换方式（官方口径）
  - 机制：Gold Quest（速度+运气，约 7 分钟）：答对后从 3 个宝箱盲选 1 个；结果含金币、2x/3x 当前总额、空、偷取目标 10%/25%、互换总额、龙罚 10%/25%（进龙穴）、龙之宝藏（拿走龙穴）；错答只失机会不扣分；官方不公布概率
  - 机制：Tower Defense 1/2（策略+准确率，约 8/10 分钟）：答对得金币 → 建塔/升级 → 抵御波次；支持现场、单人、作业
  - 机制：Classic 约 5 分钟，速度加权、单题上限随人数缩放；Racing、Battle Royale、Blook Rush、Cyber Hack、Fishing Frenzy、Monster Brawl、Café、Factory、Deceptive Dinos 等 12 种现场模式 + 5 种单人模式 + 季节限定（Candy Quest、Santa's Workshop）
  - 机制：60 人免费 / 300 人 Plus；6–7 位房间码；主持屏实时总榜，按时间或题数结束
  - 机制：2026-07-27 改版：龙罚改为 10%/25%，部分资料称 Swap 宝箱被移除
  - 备注：官方帮助页 403；模式表与数值来自可抓取的完整拆解（blooketapp.com）与官方帮助摘要（blooketwiki 引用）。金币概率无官方数值，第三方表仅作参考不可当事实。
- **Gimkit**（https://help.gimkit.com/en/article/smart-repetition-ordsp8/）：答题赚资源→在商店买升级/道具，或驱动 2D 小游戏（能量、雪球、鱼饵）的自定步调游戏化练习平台。
  - 机制：核心循环：答对得现金/能量，答错扣钱、断连击；每局可随时开商店升级（「答完一题→看一眼商店」）
  - 机制：Tycoon（原 Classic，2024-07-31 更名）：Money Per Question（L2 $10 约 $5/题、L3 $100）、Multiplier（L2 $50=1.5x、L3 $300=2x）、Streak Bonus（L2 $20 给 $3/连击）、Insurance（L2 $10 保留 10%）；胜负规则有计时、达标、全员储蓄（All In）三种
  - 机制：道具动态定价 = 基础价 + 余额百分比：Shield $25+15%（3 分钟挡害）、Blur $40+15%（15s 糊屏）、Subtractor $150+20%（扣 20% 收入）、Minute to Win It $500+6%（60s 双倍）、Quadgrader $1,200+32%（四项收入升级各 +1）、Gift $200+26%（给对方 +25%）
  - 机制：2D 模式主机可调每题能量/雪球/鱼饵（Tag、CTF、Farmchain 可调 energy per correct question）；Don't Look Down 答对得能量、移动/跳跃耗能量、归零不能动，最快通关约 40,000 能量（走捷径约 30,000），官方建议 10–15 分钟
  - 机制：Smart Repetition（官方）：每人看完一整张题单后开始循环，用抽签池优先重出第一次答错的题，按学生独立计算，覆盖所有模式与作业，无开关
  - 机制：主持端：非 2D 模式投屏显示排行榜；右上控制面板（音量、显示排行榜、查看玩家、结束）；2D 可旁观；+1 分钟可叠加到 59 分钟；报告含题目级错题分解
  - 备注：Smart Repetition、Host a live game、2D Game Balance 为官方帮助页实抓；Tycoon 价格表来自 403 的 gimkit.wiki 摘要与第三方攻略，属社区记录，可能变动。
- **Wordwall**（https://www.wordwall.net/cb/features）：一份内容一键切换 34 个互动模板 + 20 个可打印模板的课堂练习工具，大量单机小游戏形式。
  - 机制：Quiz（纯单选、无计时无命）、Gameshow quiz（限时 + 4 种求助 50:50 / x2 Score / Extra Time / Cheat + 关卡间奖励轮 + 命数滑块 + 每 N 题出奖励轮）、Balloon pop（含关卡与计时）、Whack-a-mole（需 ≥5 正确 + ≥5 错误项）、Maze chase、Airplane、Flying fruit、True or false、Win or lose quiz（自选每题分值）等
  - 机制：模板一键切换：同一份内容可在多个模板间转换，受内容类型限制（文本模板不能带图、打地鼠有最低题量）
  - 机制：游戏类模板有难度设置；17 个模板支持「学生作答」分发
  - 机制：奖励轮：选牌/转盘赢额外分、倍率或额外生命，出现频率可调
  - 备注：官方帮助页 403，模板表与 Gameshow 细节来自检索摘要（Wordwall 官方帮助、discover.wordwall 文章与第三方指南）；34+20 数量来自 Wordwall features 页摘要。
- **Baamboozle**（https://blog.baamboozle.com/baamboozle-power-ups/）：零学生设备的单屏团队竞答：老师投屏，学生口头作答，老师点对错。
  - 机制：免费 2–4 队（Plus 8 队）、免费 24 题上限（检索摘要口径）；三模式：Quiz（无道具）、Classic（17 种道具全开）、Classic Jr（仅 Gift、Baam）
  - 机制：每队轮流报号翻格 → 作答 → 老师先 Check 再 Okay/Oops；答对加分，答错不得分
  - 机制：17 种随机道具，翻格自动触发：Gift/Baam 5–25、Thief/Lifesaver 5–25 给对方、Magnet 偷 5–25、Shark 所有对手 −5–25、Gold +50、Boom −50、Star 当前分 ×2、Seesaw 与人换分、Eraser 自己清零、Virus 全部清零、Rocket 直接第一、Banana 直接末位、Trap 跳过一回合等
  - 机制：可逐项禁用道具；支持计时器
  - 备注：官方博客可抓取；16 个道具给出精确数值，Fairy/Heart 金额未注明；队伍与题量上限来自检索摘要。
- **Quizlet Live**（https://quizlet.com/blog/735）：随机分队、把答案拆到各设备的协作竞答（「一人有答案，全队要沟通」）。
  - 机制：同组所有人看到同一道题，但正确答案只出现在其中一名成员的屏幕上，必须口头沟通才能作答
  - 机制：随机分成 2–4 人动物名小组；需 ≥12 个词条、至少 6 名学生（部分指南口径为 4 人）
  - 机制：4 人队需连对 12 题、2 人队 8 题；一次答错进度清零重来；先清空进度条的队获胜
  - 机制：赛后给出班级薄弱词条报告，可原队或打乱重玩
  - 备注：官方博客 403，规则来自检索摘要（Quizlet 官方发布博客、TechCrunch 2016 报道与多份教师指南）；人数下限口径有出入。

### 3.5 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换）

#### 关键发现

- **单设备大屏课堂收敛为四种可靠形态：轮流、全员作答/抢答、两人分屏、大屏+私人控制器**：Kahoot 无设备模式分为 Classic Unplugged（题目只在共享屏、取消倒计时留讨论时间、全班用手势/卡片/白板作答、教师点全班商定的答案）与 Team Tiles Unplugged（各队轮流选编号格、组内讨论、教师信号后同时揭晓、教师判对错、积分滚动、结尾领奖台）。其 Team 模式另提供 one device per team：团队围一台设备、队长录入、每题 5 s 团队讨论、报告只显示队名与团队分（检索摘要）。Jackbox 的「大屏+手机」本质是房间码免安装 + 私密输入；纯大屏可用「公共舞台 + 隐藏下注/轮流传看」模拟。分屏只对 2 人成立，3 人以上每个视口过小。（来源：https://kahoot.com/schools/unplugged-experiences/ , https://support.kahoot.com/hc/en-us/articles/38672366832669-Unplugged-experience-How-to-host-a-kahoot-without-participant-devices , https://builtin.com/articles/jackbox-games-design-party-pack , https://conference.imp.fu-berlin.de/eurocg18/download/paper_34.pdf , https://patentimages.storage.googleapis.com/ce/43/d1/903ff4a7d9ea52/US9433860.pdf）
- **轮流制的主要代价是等待与霸占回合，需要电脑强制回合 + 极短交接 + 明确的「轮到谁」**：GDP3「Hotseating」指出：一个界面多人轮流时，最主要设计问题是何时强制交接，时间限制比普通游戏更重要，其他玩家应成为观众；4 人轮流时每人实际在操作的时间约 25%。斯坦福 DiamondTouch 的 SIDES 实验中，无规则版本出现互相推手、抢着动别人棋子、一人控制全场；加入电脑强制轮流（「轮到我」按钮、顺时针、可 pass、只能动自己的棋子）后，Group 1 的 4 人中 3 人认为最易玩、最放松，4 人一致认为无规则时合作最差；但另一组因一名玩家拒绝交出回合而评价相反，说明强制规则要可配置。Phaser 的 Hot Seat 实现给出可照抄的参数：交接补间 420 ms Cubic.easeOut、交接期间锁输入、当前玩家 scale 1.02/alpha 1、下一位 0.82/0.72、等待 0.82/0.62，隐藏信息时加「Pass device to P2 — Click Ready」全屏幕布；5 名学生轮流进出 4 人座。（来源：http://virt10.itu.chalmers.se/index.php?title=Hotseating&direction=prev&oldid=17070&printable=yes , https://hci.stanford.edu/cstr/reports/2006-05.pdf , https://phaser.io/tutorials/game-mechanics/hot-seat , https://digibug.ugr.es/bitstream/handle/10481/111559/Cartograf%c3%ada%20l%c3%badica%20%282025%29.pdf?sequence=1&isAllowed=y）
- **公平轮换 = 无放回洗牌袋 + 每轮保底一次 + 不中途重洗 + 规避「上轮末=下轮首」**：Phaser 的 shuffle bag 教程：Fisher-Yates O(n) 洗牌，7 项袋 7!=5040 种排列等概率；禁止 sort(() => Math.random() - 0.5)；7 项袋同项最坏间隔 12 次抽取（14 袋 24 次），跨袋首项与上袋末项相同的概率 1/7=14.3%，要交换首项规避；加权通过在袋里多放副本。专利「random but fair」在每轮内随机抽取、保证每人每轮有回合，但 4 人 2 轮最坏要等 12 回合、8 人 3 轮 42 回合。轮次制常见 bug 是上轮最后一人成为下轮第一人（flip-flop），需轮换起点或用先手标记；一轮中途重洗会破坏均衡；「落后方先手」是负反馈平衡，但会带来课堂情绪风险。（来源：https://phaser.io/tutorials/game-mechanics/shuffled-decks , https://patentimages.storage.googleapis.com/9a/8f/04/8c621822db90bb/US20070296145A1.pdf , http://virt10.itu.chalmers.se/index.php?title=Varying_Turn_Orders&diff=cur&oldid=11194&printable=yes , https://github.com/devsoc-unsw/trainee-assassination-classroom-26t2/issues/23）
- **抢答锁存的公平性靠三件事：随机开始延迟、反应时宽限、误按/并列规则**：人类视觉反应约 150 ms、无法接近 0；PLC 抢答器把 0–200 ms 可配宽限用于判定「灯亮后这段时间内按下算抢跑」，并让开始间隔随机 0–1000 ms（设 500 则实际 1.0–1.5 s）防止约 0.15 s 的预判，扫描周期 1–2 ms（<3 ms）已足够人类反应；同刻并列可选「只判一人」或「全判」。PACE NSC 规则：误按只允许在题面出现动词/专有名词/引号词/术语等「实质词」之前，之后按下必须作答，答错可扣 5 分（neg）；按下后 5 s 内作答，题读完 5 s 内无人按即作废；与「Time」同一刻作答判给选手；赛前要做 buzzer check。LAN 抢答器项目还给出「抢跑者本轮坐板凳（jumped）」、开始前随机 1–4 s、用 DOM 事件 timeStamp 而非到达时间计时（Wi-Fi 下约 1–3 ms 误差，远小于约 30 ms 的人类反应波动）。（来源：https://www.ad.siemens.com.cn/club/bbs/PostStory.aspx?a_id=2009050&b_id=64&s_id=&num=8 , https://www.pace-nsc.org/wp-content/uploads/2025/02/NSC-Gameplay-Rules-February-2025.pdf , https://github.com/Raheel-Techz-Life/buzzer , http://aip.vse.cz/pdfs/aip/2026/01/07.pdf）
- **抢答不是万能解：它拉高唤醒也拉高紧张，课堂应同时提供全体先想、团队作答与跳过**：机器人主持的抢答研究（60 名大学生）比较竞争抢答与顺序作答，指出抢答会提高唤醒与紧张，尤其面对可能答错的技术性题目；Kahoot 的教师版无设备指南也明确建议不要用「知道就举手」（只会让最快的学生得到机会），而要用「3、2、1—亮牌」的手势/卡片/白板同步作答。WWC 2025 实践指南推荐「高频且多样的机会响应（OTR）」：3–10 分钟块，3–5 题/分钟（5 分钟需准备 15–25 题），形式含回应卡、小白板、竖拇指、举手指、齐答、站立；WWC 评为中等证据。检索摘要：回应卡与点击器效果相当（Schulz 等 2022），全班响应率从举手制的 27.8% 提升到全班响应策略的 51.45%。（来源：https://ceur-ws.org/Vol-4234/short5.pdf , https://kahoot.com/schools/unplugged-experiences/ , https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf , https://scholarworks.waldenu.edu/cgi/viewcontent.cgi?article=7622&context=dissertations）
- **随机点名的正确用法是「warm call + 无放回 + 可跳过」，而不是突然抽人**：对 12 位在 50 人以上大班使用随机点名的教师访谈拆出关键组件：开学头两周就开始、先说明为什么用、高阶题且先给 1–2 分钟同伴讨论、按小组或个人抽取、多数人用无放回（划掉名单）、允许 pass、极端情况设 do-not-call 名单；频率从每周 1 次到每节 15+ 次。它确实能缩小发声差距（志愿者模式中女性发声比例不到入学占比的一半，随机点名后差距消失），但约 60% 学生报告焦虑升高；且 NSF 研究提醒「抽签不等于公平」，可能把边缘化学生框在低认知任务上。「warm call」（提前预告 + 思考时间 + 可退出）更稳妥。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://ouci.dntb.gov.ua/en/works/7nNOpYb7/ , https://bronwynryriejones.com/cold-call-teacher-led-or-lottery/ , https://par.nsf.gov//servlets/purl/10329058）
- **触摸大屏多人协作要自带规则：个人区/共享区、边缘控件、全员同意、防误触发**：斯坦福桌面研究（DiamondTouch，4 人）总结的指南：中央留给共享内容，个人控件放各自座位边的边缘区，个人区/共享区要视觉可辨；关键操作要多人协调（如全员同时按「Test Path」投票按钮才能执行）；不让一个人未经同意改全局状态；竞争性活动要给私密反馈，否则同学会犹豫参与；提供「电脑强制轮流/归属」这类结构对特殊需要群体更友好，因为规则客观、一致。协作手势实验（CollabDraw）成本：15 个手势平均需 28.8 分钟学会（SD 6.2），复现任务 8.2 分钟（SD 1.2）；「清屏/整理」类全员手势在 7 组里有 2 组被两人巧合同时操作误触发；要求肌肤接触的手势让同事尴尬——协作手势只应留给少量需要高共识的命令（开始/提交/退出），不要用于高频操作。（来源：https://hci.stanford.edu/cstr/reports/2006-05.pdf , https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction , https://dl.acm.org/doi/10.1145/2212776.2212792）
- **多点触摸的工程事实：maxTouchPoints 只是上限，必须按 pointerId 跟踪，pointercancel 要清理**：MDN：navigator.maxTouchPoints 返回硬件可支持的最大同时触点数，桌面为 0、手机典型为 5，应做 >1 的特性检测；旧 IE10 文档说明硬件只支持 2 点时第 3 指会导致已有一个指针被取消（今为 pointercancel）；Chrome 在 macOS 外接触屏下曾报告 16 点。PixiJS 8 的 FederatedPointerEvent 提供 pointerId、pointerType（mouse/pen/touch）、isPrimary；v8 的 pointermove 只在指针位于对象上时触发，拖拽需 globalpointermove；pointerId 只保证活跃期内唯一、可回收。社区测试建议：用 Map<pointerId> 记录活跃指针、只统计 pointerType==='touch'、pointerup/pointercancel 统一删除、记录峰值与 cancel 次数、不依赖事件顺序。（来源：https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints , https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction , https://github.com/pixijs/pixijs-skills/blob/83760c6f53462ca9cecd68055041f5a8c94758ce/skills/pixijs-events/SKILL.md , https://learn.microsoft.com/zh-cn/previous-versions/windows/internet-explorer/ie-developer/dev-guides/hh673557(v=vs.85) , https://chromium.googlesource.com/chromium/src/+/114006d9c7f2539feac21fd7eba44f29d7b437e1 , https://github.com/InBrowserApp/InBrowserApp/issues/2057）
- **大屏多人玩法的布局与字号是硬约束：个人区在边缘、最小字高≈距离/200、中文再大一档**：座位边放各自控制面板、中央留给共享舞台能减少「抢手」并让每个人有归属；分屏只适合 2 人（竖分、等面积、边界标明方向），3+ 人各视口过小，静态横竖分割在两人相邻时浪费一半屏幕——3 人以上应改「共享舞台 + 画面角落座位卡」。可读性：DISCAS/AVIXA V202.01 规定最小字高≈观看距离÷200（每 2 m 需 1 cm 字高），画面高度倍数 ×4（小字/表格）/×5（普通幻灯片）/×6（大字）/×8（招牌）；86 寸 ×6 约 6.4 m、65 寸约 4.9 m，最近排 ≥1.7× 画面高度（86 寸约 1.9 m）；中文笔画类学习更严（20 pt 约 5.3× 画面高度），教室正文常用 24–32 pt、对比度 ≥7:1，24 pt 在 75 寸约 8.5 mm 可读 7 m、8 m 后正确率明显下降（检索摘要）。（来源：https://displaynd.de/Ratgeber/Displaygroesse-und-Betrachtungsabstand , https://www.cesi.cn/uploads/soft/170410/1-1F410153915.pdf , https://hci.stanford.edu/cstr/reports/2006-05.pdf , https://conference.imp.fu-berlin.de/eurocg18/download/paper_34.pdf , https://www.benq.com/zh-tw/education/edtech-blog/classroom-display-size-guide.html）
- **团队模式的经验数值：4 队×4 人、同队同时作答、下注题留翻盘，别预分组、别绑成绩**：104 人 19 队（5–6 人/队）的 Jeopardy 团队点击器复习游戏让所有队对每题都作答、周期性展示团队榜（检索摘要）；免疫学课程的复习游戏调查则显示：下注题最受欢迎（5.68/7，n=56，榜外队伍借它翻盘），学生强烈反对被预先分组（1.89/7，n=86）与给赢家额外学分（2.97/7，n=59），更喜欢自选组队、单独作答或旁观；「友好而不过度竞争」氛围 6.16/7，小奖品 4.41/7。实践者建议约 4 队 × 4 人、5×5 棋盘 + 决赛题约 40–45 分钟、活跃竞争者常少于 20 人；游戏化不能用来挽救糟糕的教学，形成性成绩与讲授无显著差异（61.7% vs 63.8%）。（来源：https://academic.oup.com/immunohorizons/article/10/8/vlag042/8761116 , https://pubmed.ncbi.nlm.nih.gov/30984827/ , https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ase.70158 , https://minds.wisconsin.edu/bitstream/handle/1793/74540/Zach%20Schneider%20-%20Final%20Combined%20Capstone.pdf?isAllowed=y&sequence=1）
- **键盘就是最便宜的抢答器；大屏浏览器要自己接管键位与全屏**：100 mm USB 大按钮本质是一个单键 HID 键盘，按下即发 Enter，可直接被网页接收；游戏秀论坛常用「备用无线键盘 + 贴纸标 Z 与 /」或 PS3 Buzz 手柄 + joy2key 做双人抢答；QKeyMapper 支持最多 10 把键盘并把不同键盘映射成不同键，可按应用自动切换配置；注意按住按键的自动重复（可开 Windows 筛选键）。网页侧建议：支持可重映射键位与「任意键抢答」，忽略 event.repeat，keydown 里 preventDefault 防空格翻页/滚动，用 event.timeStamp 而不是到达时间判定先后，并把「主持人键位卡」显示在屏幕角落。（来源：https://littlebirdelectronics.com.au/products/big-game-button-with-enclosure-100mm-usb-c , https://gameshowforum.org/index.php?action=printpage;topic=36430.0 , https://github.com/Zalafina/QKeyMapper , https://github.com/Raheel-Techz-Life/buzzer , https://github.com/pixijs/pixijs-skills/blob/83760c6f53462ca9cecd68055041f5a8c94758ce/skills/pixijs-events/SKILL.md）
- **把「单设备多人」套进帧演工坊的最小改动面：变量 + 交互 + 叠加层，而不是引入框架**：内部代码盘点：帧演工坊已具备 variables 与 setVariable/branch 动作、page 级 keyDown 交互事件（可绑定具体按键，且优先于默认翻页）、pageEnter/pageLeave 事件、quizChoice/timer/effect 节点和独立 HTML 导出；runtime/player.ts 的 handleKeyDown 目前把 Space/ArrowRight 用作翻页（并会在按钮聚焦时把 Space/Enter 还给原生激活）。因此多人玩法不必引入第三方框架：用 activeSeat、seat.<id>.score、round.index 等变量承载状态；用 keyDown 映射抢答键；用全屏遮罩层做交接幕布与「3、2、1 亮牌」；用 timer 节点做 5 s 作答窗与 25 s 回合；用 effect 节点做揭晓/领奖台；新增一个 multiplayer 配置对象（seats、order、turnSeconds、buzzer 参数）并让离线导出读取同一份运行时。（来源：https://phaser.io/tutorials/game-mechanics/hot-seat , https://phaser.io/tutorials/game-mechanics/shuffled-decks）

#### 代表案例

- **Kahoot! Unplugged（Classic Unplugged + Team Tiles Unplugged）**：Kahoot 官方为「学生没有设备」课堂提供的两种大屏主持玩法：Classic 全班共答，Team Tiles 团队轮流翻块竞赛；另有 Team 模式的「每组一台设备」变体。
  - 机制：Classic：题目只在共享屏上，取消倒计时给真实讨论时间；学生用手势、颜色卡、小白板、口头等作答，教师点击全班商定的答案，结果即时显示
  - 机制：Team Tiles：主屏是编号格棋盘，各队轮流选格 → 组内讨论 → 教师信号后用手势/卡片/白板同时揭晓 → 教师判对错 → 积分滚动 → 结尾领奖台
  - 机制：答题介质保持一致：颜色卡 / 手势 / 小白板 / 站到教室四角
  - 机制：Team 模式支持 one device per team：团队围一台设备、队长录入答案、每题 5 s 团队讨论；报告只显示队名与团队分（检索摘要）
  - 机制：检索摘要数字：Team Tiles 支持 2–6 队、棋盘最多 24 个编号格
  - 备注：对本项目价值：证明「大屏 + 无设备」可行，且「可取消倒计时」是从抢答切到讨论的关键开关。官网页面已抓取核实（未给出队伍/格子数）；support 文章抓取 403，数字与 one device per team 细节来自检索摘要。URL: https://kahoot.com/schools/unplugged-experiences/ ; https://kahoot.com/zh-CN/schools/unplugged-experiences/ ; https://support.kahoot.com/hc/en-us/articles/38672366832669-Unplugged-experience-How-to-host-a-kahoot-without-participant-devices ; https://support.kahoot.com/hc/th/articles/4408679135891-%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%AA%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%93-%E0%B8%97%E0%B8%B5%E0%B8%A1-%E0%B8%A7%E0%B8%B4%E0%B8%98%E0%B8%B5%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%A5-%E0%B8%99kahoot%E0%B9%80%E0%B8%9B-%E0%B8%99%E0%B8%81%E0%B8%A5%E0%B8%B8-%E0%B8%A1
- **Jackbox Party Pack（大屏 + 手机控制器，含 partyframe 开源骨架）**：派对游戏范式：TV/投影是主舞台，玩家手机浏览器当控制器；输入房间码即加入，无需装 App。
  - 机制：房间码 + 浏览器加入：没有外设门槛，也兼容老旧手机
  - 机制：输入组件池只有三类：画、按钮选择、打字——学一套就会全部游戏
  - 机制：一次只做一个决策，始终让玩家知道下一步与「程序在等谁」
  - 机制：手机可展示只有自己看到的私密信息（隐藏角色 / 答案），形成信息不对称
  - 机制：测试覆盖约 3–8 名玩家；每套从约 50 个概念里选 5 个，迭代可长达数月（Built In 访谈）
  - 机制：开源骨架 partyframe：权威服务器、断线重连、迟到者先观战下一局入座、速率限制、输入校验、手机震动与 wake lock；示例游戏 1–8 人
  - 备注：本轮检索未见 Jackbox 官方「纯大屏」模式（Party Pack 依赖手机浏览器），其可迁移核心是「公共舞台 + 私密输入」；单屏课堂可用「秘密下注 / 隐藏角色卡 / 轮流传看」模拟。URL: https://builtin.com/articles/jackbox-games-design-party-pack ; https://github.com/bazimazi/partyframe ; https://www.positioniseverything.net/how-to-set-up-jackbox-party-pack-12-on-a-tv-and-use-phones-as-controllers/
- **Stanford DiamondTouch SIDES（同屏 4 人触控合作游戏：无规则 vs 电脑强制轮流）**：面向青少年社交技能训练的多触控桌面合作拼图游戏：每人 9 块箭头拼图（3 种各 3 块），共同为青蛙铺从起点到终点的路并吃昆虫得分。
  - 机制：4 个座位各有贴边控制面板与投票按钮；「测试路径」必须全员同时按下才执行，防止单人控制全局
  - 机制：故意不设计时器：避免学生为赶时间放弃协作
  - 机制：初版不强制轮流与棋子归属 → 出现互相推手、抢先动别人棋子、一人主导全场
  - 机制：第二版加入电脑强制轮流：每人一个「轮到我」按钮、顺时针、可 pass、只能动自己的棋子
  - 机制：5 名学生在两段 30 分钟里轮换上场，4 人座里每人轮流进出
  - 备注：结果：Group 1 中 3/4 认为电脑强制规则最易玩、最放松，4/4 认为无规则时合作最差；Group 2 因一名玩家拒不移交回合而评价相反——说明强制规则必须可配。指南：中央留作共享区、个人控件放座位边缘、状态可见、竞争活动给私密反馈、全局变更需多人同意。PDF 已下载并用 PyMuPDF 提取正文。URL: https://hci.stanford.edu/cstr/reports/2006-05.pdf
- **PACE NSC 官方抢答题规则（buzzer lockout）**：美国学术竞赛 PACE NSC 2025 的抢答器规则：第一个信号锁住其余人，由主持人/裁判清空重置。
  - 机制：锁存系统定义：任何人触发信号后锁定其他用户；比赛前必须做 buzzer check；只能由裁判清空
  - 机制：误按只允许在题面出现动词、专有名词、引号词、术语等「实质词」之前；出现之后按下必须作答，答错可扣 5 分（neg，可选）
  - 机制：按下后 5 秒内必须作答；题读完 5 秒无人按即作废；与主持人喊 Time 同一刻作答判给选手
  - 机制：每名选手必须能且只能操作一个按钮，每个按钮产生唯一信号
  - 备注：可迁移的规则骨架：误按宽限窗口、答题倒计时、同刻并列裁决、赛前设备自检。PDF 已下载并提取正文。URL: https://www.pace-nsc.org/wp-content/uploads/2025/02/NSC-Gameplay-Rules-February-2025.pdf
- **西门子 S7-200 SMART 多工位竞赛抢答器（PLC）**：PLC 实现的多人抢答器设计讨论：重点处理反应时公平、随机开始与并列判定。
  - 机制：视觉反应约 150 ms，无法为 0；设 VW104 宽限 0–200 ms：开始灯亮后这段时间内按下视为抢跑
  - 机制：把第 2→3 盏灯的间隔随机化 0–1000 ms（VW106=500 时实际 1000–1500 ms），防止提前约 0.15 s 预判
  - 机制：扫描周期约 1–2 ms（<3 ms）足够；同刻并列可设「只判一人」或「全判」
  - 机制：轮换扫描顺序，避免编号靠前工位总先被扫到；是否因抢跑终止回合由主持人决定
  - 备注：网页单设备天生没有网络延迟，但「随机开始延迟 + 150 ms 宽限 + 并列模式 + 轮换扫描」可直接照搬；另有 LAN 抢答器项目补充：抢跑者标记 jumped 本轮坐板凳、开始前随机 1–4 s、用 DOM event.timeStamp 计时并限幅防回填。URL: https://www.ad.siemens.com.cn/club/bbs/PostStory.aspx?a_id=2009050&b_id=64&s_id=&num=8 ; https://github.com/Raheel-Techz-Life/buzzer
- **课堂无设备应答（OTR / 回应卡片 / 同步亮牌）**：IES What Works Clearinghouse 2025 实践指南推荐 5「提供频繁且多样的机会响应」，以及 Kahoot Unplugged 的同步亮牌做法。
  - 机制：3–10 分钟块；3–5 题/分钟（5 分钟块需准备 15–25 题）
  - 机制：作答形式：回应卡（+/-、对/错、字母、颜色）、个人小白板、竖大拇指/朝下、举手指、齐答、站立/坐下/拍手等身体动作
  - 机制：步骤：提问 → 等待 → 看全班回应 → 即时反馈 → 重复
  - 机制：Kahoot 建议用「3、2、1—亮牌」同步揭示；避免「知道就举手」；答题方式全程保持一致
  - 备注：证据：WWC 评为中等证据；检索摘要显示回应卡与点击器效果相当（Schulz 等 2022，两个一年级班），全班响应率由举手制的 27.8% 升至 51.45%（Walden 学位论文转引 2014 数据）；等待/思考 3–5 s、作答窗口 10–15 s（Griffin & Ryan 2016 检索摘要；Archer 3 s+）。URL: https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf ; https://kahoot.com/schools/unplugged-experiences/ ; https://scholarworks.waldenu.edu/cgi/viewcontent.cgi?article=7622&context=dissertations ; https://www.dspace.mic.ul.ie/xmlui/bitstream/handle/10395/2305/Griffin%2c%20C.%20%282016%29%20Active%20student%20responding....pdf?isAllowed=y&sequence=2
- **大学课堂团队复习游戏（Jeopardy 团队点击器 + 复习游戏问卷）**：两类团队复习游戏：Cusick 在 104 人课上的 19 队 Jeopardy + 团队点击器（MedEdPORTAL），以及免疫学课程对 Kahoot / Jeopardy / PointSolutions 的问卷评估。
  - 机制：Cusick：19 个预分组、每组 5–6 人；所有队对每一题都作答；定期展示团队榜；不设额外学分（检索摘要）
  - 机制：下注题最受欢迎（5.68/7，n=56）：榜外队伍可借此在结束前翻盘
  - 机制：强烈反对预先分组（1.89/7，n=86）与给赢家额外学分（2.97/7，n=59）；偏好自选组队 / 单独作答 / 旁观
  - 机制：氛围 6.16/7，小奖品 4.41/7，形式多样 4.98/7；喜欢「先做简短复习再开赛」5.80/7
  - 备注：实践文（检索摘要）：约 4 队 × 4 人最好管；可用「抢答」或「所有队同时在白板作答」；5×5 棋盘 + 决赛题约 40–45 分钟；活跃竞争者常 <20 人；形成性成绩与讲授无显著差异（61.7% vs 63.8%）。URL: https://academic.oup.com/immunohorizons/article/10/8/vlag042/8761116 ; https://pubmed.ncbi.nlm.nih.gov/30984827/ ; https://www.mededportal.org/doi/pdf/10.15766/mep_2374-8265.10485 ; https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ase.70158
- **Random Call 随机点名框架（Waugh & Andrews 2020）**：对 12 位在 50 人以上大班使用随机点名的教师访谈（8 所院校），拆出 13 个组件，11/12 通过成员校验。
  - 机制：准备：开学前两周就开始用，并说明为什么用
  - 机制：提问：高阶题（值得讨论 1–2 分钟），几乎所有人都先安排同伴讨论
  - 机制：选择：按小组或按个人；多数人用无放回（划掉名单）；指定发言人 vs 自荐
  - 机制：回应：用「我和我们组认为…」集体口吻、点名后用名字、允许 pass、极端情况设 do-not-call 名单
  - 机制：频率：每周 1 次到每节 15+ 次不等
  - 备注：公平：志愿者模式中女性发声比例不到入学占比的一半，随机点名后差距消失（Eddy 等 2014，转引）；焦虑：约 60% 学生报告焦虑升高。实践上更推荐 warm call（提前预告 + 思考时间 + 可退出），并认为单靠抽签不是公平的全部。URL: https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ ; https://ouci.dntb.gov.ua/en/works/7nNOpYb7/ ; https://bronwynryriejones.com/cold-call-teacher-led-or-lottery/
- **Phaser 4 Hot-Seat 实现模式（代码级可对照）**：Phaser 官方教程里的轮流制（hot-seat）实现：玩家数组 + turnIdx，界面始终显示轮到谁。
  - 机制：turnIdx=(turnIdx+1)%n；offset=(i-turnIdx+n)%n 映射到 HOT / NEXT / WAITING；支持 2–8 人
  - 机制：当前头像 scale 1.02 / alpha 1，下一位 0.82 / 0.72，等待 0.82 / 0.62；层级 10 vs 5；当前边框 4 px 用玩家色、座位底色 alpha 0.24
  - 机制：切换补间 420 ms Cubic.easeOut；交接窗口内锁住棋盘点击，防误操作算到下一位；用 killTweensOf 防连点叠加
  - 机制：隐藏信息时用全屏「Pass device to P2 MAGE — Click Ready」幕布；占满 9 格后 600 ms 延迟清盘
  - 备注：可直接映射到帧演工坊：新增 activeSeat 变量 + 交接遮罩层 + 输入锁；提示语写明轮到谁；先点击确认再开放输入。URL: https://phaser.io/tutorials/game-mechanics/hot-seat
- **公平分屏与本地多人布局原则（Fair Voronoi Split-Screen + mojulo）**：EuroCG 2018 论文给出 N 人公平分屏的四条属性；mojulo 的本地多人清单给出可执行经验。
  - 机制：四条公平属性：每人屏幕面积相等、分界方向指向对手、视角居中、随移动连续平滑
  - 机制：静态横/竖分割在两人相邻时浪费一半屏幕，且需要方向指示；纯 Voronoi 对 3+ 人既不公平也不居中；N>2 无完美解
  - 机制：本地多人：所有人始终在屏；座位身份 = 编号 + 标准色（P1 红、P2 蓝、P3 黄、P4 绿）+ 颜色标记；加座位要降低特效强度
  - 机制：共享状态（团队血量）集中一处，个人状态放各自角落；自己造成的命中要可区分
  - 备注：给帧演工坊：只做 2 人竖分/等面积分屏；3 人以上用共享舞台 + 角落座位卡；队色必须配编号/图标/队名。任天堂专利也指出等面积四分割会让每个视口过小，宁可保持宽高比并重叠。URL: https://conference.imp.fu-berlin.de/eurocg18/download/paper_34.pdf ; https://github.com/zombico/mojulo/blob/main/docs/local-multiplayer-principles.md ; https://patentimages.storage.googleapis.com/ce/43/d1/903ff4a7d9ea52/US9433860.pdf
- **Shuffle Bag（洗牌袋）与「random but fair」轮次制**：游戏行业通用的无放回随机方案，以及专利里的「随机但公平」回合分配。
  - 机制：Fisher-Yates O(n) 洗牌，7 项袋所有 7!=5040 种排列等概率；禁止 sort(() => Math.random() - 0.5)
  - 机制：7 项袋最坏同项间隔 12 次抽取；跨袋首项撞上上袋末项概率 1/7=14.3%，需与 1..n-1 中随机一项交换
  - 机制：加权 = 放入多份副本（如 6 Common + 3 Rare + 1 Epic → Epic 最坏间隔 18 抽）
  - 机制：专利「random but fair」：每轮内随机抽，保证每人每轮有回合；4 人 2 轮最坏等 12 回合、8 人 3 轮 42 回合
  - 备注：课堂用途：抽组、抽顺序、抽题、抽发言人；把「还剩 X/Y」「下一位是谁」显示出来，感知公平优先于统计公平。URL: https://phaser.io/tutorials/game-mechanics/shuffled-decks ; https://patentimages.storage.googleapis.com/9a/8f/04/8c621822db90bb/US20070296145A1.pdf ; https://patents.google.com/patent/US7549921B2/en
- **CollabDraw 协作手势（同屏多人同时操作的成本）**：斯坦福桌面协作绘图系统 CollabDraw 的 10 个合作手势可用性研究（14 名受试者、7 组）。
  - 机制：15 个手势平均 28.8 分钟学会（SD 6.2）；复现目标图 8.2 分钟（SD 1.2）
  - 机制：「清屏 / 整理桌面」这类全员同时手势被评直观、好玩，但 7 组中有 2 组因两人巧合同时做单人动作而误触发
  - 机制：牵手退出的肌肤接触手势让同事组尴尬；修改墨宽这类高频操作的协作手势被评为没必要且繁琐
  - 机制：结论：协作手势只留给少量需要群体共识的动作（开始/提交/退出），并避免肌肤接触与高频操作
  - 备注：对多点协作节点：只做 1–3 个高共识动作，用 800–1200 ms 全员长按 + 进度环而不是瞬间同时；同时用 pointerId 追踪、pointercancel 清理。URL: https://hci.stanford.edu/cstr/reports/2006-05.pdf ; https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction

### 3.6 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制）

#### 关键发现

- **有效合作是「互赖结构」而非「加一条队伍分」：积极互赖 + 个人责任 + 平等参与 + 同时互动**：Johnson & Johnson 的社会互赖理论把有效合作拆成五个必要要素：积极互赖、个人责任、面对面的促进性互动、人际与小组成长技能、小组自评；Kagan 把这套原则压缩成可检查的 PIES：Positive Interdependence（不帮别人就达不成目标）、Individual Accountability（每个人要为自己的贡献负责）、Equal Participation（每人等量时间或等量回合）、Simultaneous Interaction（同一时刻尽可能多的学生在外显参与）。Kagan 文章称学生偏好这些结构约 12:1，相关研究报告成绩增益 30% 以上，并创造 200 多个结构。【已抓取 kaganonline 核实】Johnson 等 1981 年元分析（122 项研究、286 个结果；研究数来自检索摘要，ERIC 摘要只给定性结论）：合作显著优于人际竞争（65 vs 8 项）与个体化（108 vs 6 项）；「组内合作 + 组间竞争」同样优于人际竞争和个体化；人际竞争与个体化无显著差异。→ 帧演工坊的团队模式必须把「每人必须出手、否则无法推进」写进机制（轮值主控、编组抽号、信息拆分），只共享一条分数条不算团队模式。（来源：https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/ , https://eric.ed.gov/?id=EJ254134）
- **小组奖励必须叠加个人责任，否则无效；只有小组学习没有小组奖励也没有正效果**：Slavin 的 STAD/TGT 综述（ERIC ED260023，检索摘要）：异质 4–5 人队 + 小组小测或学业竞赛 + 个人「进步分」，多项研究显示成绩、种族关系与主流化均显著正向；另据 Slavin 综述检索摘要：27 项实地实验中有 24 项显著，效应量约 0.30 SD，而「仅小组学习、无小组奖励」没有正效果。Johnson 等 1981 的结论也强调互赖与个人责任并列。→ 团队计分必须同时存在「团队分」与「个人可被看到的贡献」，且团队奖励要挂到个人进步上（STAD 式进步分），否则强者包办、弱者搭便车。（来源：https://files.eric.ed.gov/fulltext/ED260023.pdf , https://files.eric.ed.gov/fulltext/ED267378.pdf , https://eric.ed.gov/?id=EJ254134）
- **同伴教学（Peer Instruction / think-pair-share）是一个五步循环：个人首答 → 小组讨论 → 二答 → 讲解，且讨论是否启动应看首答正确率**：Mazur 的五步：给概念题 ConcepTest → 个人用应答系统投票 → 小组讨论（常按 think–pair–share）→ 再投票 → 教师据数据讲解。2026 年医教 meta 分析（17 项研究、2,166 名学习者；4 项前后测、4 项对照、7 项感知）：单次课内前后测 g=1.48–1.53（I²=97–99%，Egger p=0.037–0.045 提示发表偏倚）；对照比较无显著优势（p=0.082，检验力仅 0.36）；73.7% 学习者认为有帮助；作者提醒 PI「不是即插即用」，问题质量、与学生先备知识的匹配、讨论时长、主持水平决定效果。检索摘要补充：首答正确率 35–70% 时讨论带来的二投增益最大（Rosenberg, Lorenzo & Mazur 2006）；讨论比独自思考更能提分（Lasry 等 2009）。→ 帧演工坊可把「首答正确率」作为是否启动讨论窗的自动开关。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC13356240/ , https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/）
- **随机分组应升级为「分层随机」：组内异质 + 组间同质，纯随机会让队伍实力失衡**：Kagan 与 Erasmus+ 教学工具包列出的四种分组法（随机、带分层标准的随机、学生自选、教师指定）中：纯随机的优点是避免标签化、被认为公平、快；风险是没有强者、强弱扎堆、强弱队失衡；自选分组的缺点是同质化、形成小圈子、边缘学生被「最后一个选中」。带分层的随机（stratified random）是在高/中/低收入、能力等层内抽签，保证每队各层比例一致。IEEE 2026 图论分组研究（检索摘要）：用技能发现 + 约束划分做「组内异质、组间同质」，80–93.4% 的学生在分组后维持或改善协作动态（对照随机分配）；Bergtold & Shanoyan 2024（检索摘要）指出随机分组结果因偶然而不稳定。→ 工具应提供分层随机 + 队基线差显示 + 手动微调（Blooket 的「随机分队后可手动调换」被多个对比文提到）。（来源：https://ieeexplore.ieee.org/document/11398807 , https://ec.europa.eu/programmes/erasmus-plus/project-result-content/b2bfd3c2-f9fb-49b3-b973-d931d4a9891c/R1_Pedagogical_KIT.pdf , https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/）
- **组内角色卡 + 编号抽答是破解「强者包办、弱者隐身」的最低成本杠杆，但角色必须轮换**：Alberta Education 指南列出的角色包括 coach、checker、volume manager、materials monitor、praiser、reporter、secretary、timekeeper、researcher，并明确要求角色轮换、发角色卡（色卡/形状卡）；NCCA 的「Working with Others」给出 Facilitator、Note Taker、Checker、Time-keeper、Reader、Runner 的可打印卡片；EPALE/DIVE 提醒「不反思的角色分配会强化地位等级」，因此要说明并执行轮换。Kagan 的 Numbered Heads Together：4 人一组编号 1–4 → 每人先私下写好答案 → 组内达成共识 → 随机抽一个号码起立作答（可不看笔记，或解同型题）。检索摘要：SUNY 课堂观察中特殊需要学生 on-task 63%→97%，高中化学复习均分 53%→75%，学生用游戏币给 NHT 分配约 $18.71 而「点名一人」只有 $0.79。→ 角色卡与编号抽答必须在运行时可见、可轮换，而不是只在教师手册里。（来源：https://curriculum.learnalberta.ca/cdn/assets/public/ee7d59a1-16e2-581c-bf0b-e282c964be39/gr7_9implementation.pdf , https://ncca.ie/media/1147/workingwithothers_april2015.pdf , https://epale.ec.europa.eu/system/files/2022-08/GroupworkRoles_WorksheetDIVE_2022_EN.pdf , https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/）
- **信息不对称合作的核心是「每人必需但都不充分」：描述 → 复述 → 确认 → 操作**：Keep Talking and Nobody Explodes：拆弹者能看炸弹不能看手册，专家能看手册不能看炸弹；规则随机、术语生僻，沟通是唯一协作通道；答错有 strike 惩罚，限制盲猜。Spaceteam：2–8 人各自拥有不同控制面板，指令通常只能在别人的面板上执行，必须喊出来让别人确认，失误会损坏面板、太多失误全员失败。设计指南给出的可操作规范：先画「谁知道什么、能看什么、能碰什么」的信息表；每条必需线索必须至少在一个人视野内；难度来自解读与协调而非猜设计意图；固定一套朴素、稳定的词汇并把方向词（上/左）定义清楚；用「描述→复述→确认→行动」的呼叫-应答回路，允许便宜的纠正（提交前）；「一个指令 → 一个可观察结果」；只有沟通回路跑通后才加计时。常见失败：一方成为「读手册工具人」（KTANE 的专家反馈弱、成就感低），或一人单挑 —— 必须让双方都做筛选与判断。（来源：https://www.seeles.ai/resources/blogs/how-to-build-separate-information-for-an-original-game-inspired-by-keep-talking-and-nobody-explodes-with-ai , https://en.wikipedia.org/wiki/Space_Team , https://escholarship.org/uc/item/5vq7b72b , https://dl.acm.org/doi/10.1145/3613904.3641953）
- **「对称角色 + 强时间压力」制造高唤醒协作，也会放大指责；「不对称能力 + 低压力」制造平静的共同解题**：FDG 2026 案例研究（It Takes Two 与 Overcooked! 2；8 名参与者 5 男 3 女、18–45 岁、约 6.5 小时同场游玩 + 公开实况 + 互动映射；检索摘要）：Overcooked! 2 的对称角色、相同动作、倒计时与动态障碍 → 赛前战略阶段、按熟练度自然分工（强者接复杂多任务）、大量自发沟通与带教/领导；但「一次个人失误（烧焦食物）导致全队失败」频繁引发相互指责与挫败。It Takes Two 的能力互补 + 低时间压力 → 参与更均衡、轻松试错。Overcooked 开发者复盘也印证：任务数刻意大于人数 + 计时器，关卡地形会移动来打破固定分工（已抓取 MCV 核实）。→ 团队模板要把「失误可补救」放在「压力」之前：护盾、扣分不清零、复活题；计时可延长/可关。（来源：https://gameindustrylibrary.com/documents/fostering-social-interaction-through-game-design-a-case-study-of-it-takes-two-and-overcooked-2 , https://mcvuk.com/development-news/the-develop-post-mortem-overcooked/）
- **「答错全队归零」的代价：迫使慢想很有效，但会制造指责；更好的替代是有限护盾/扣分/复活**：Quizlet Live（官方发布博客，检索摘要：抓取 403）：随机分成 3–4 人队（可无限 Shuffle）；每题 12 个候选答案分散到各人屏幕上，只有一人有正确项；只能点自己屏幕上的答案，所以必须口头解释；答对全队推进，任意一人答错全队归零；首队清空答案线获胜；结算只报全班错词。教师反馈：归零很「brutal」，纪律一般的班会出现责怪答错同学，学生要求「别清零改为扣分」「纠错画面加跳过」「给首队获胜后其余队 2/3 名的时间窗」。但支持方认为没有归零就只会拼速度不比思考。→ 课堂默认改为 3 点护盾、答错扣 1 点且已得进度不清零，用「复活挑战」保住失败可逆性。（来源：https://quizlet.com/blog/735 , https://classcortex.com/blog/quizlet-live-alternative）
- **公开绝对排行榜伤「输队」与低分者：竞争+协作优于纯竞争，团队榜要相对化或默认关闭**：Learning & Individual Differences 特刊综述（检索摘要；抓取 403）指出：Papadopoulos 等 2024 的 103 人实验里，输掉的游戏化队伍表现更差、信心更低、投入更少，而赢队仅与「非游戏化对照」持平；结论是竞争式游戏化可能无法提升学习，甚至损害低排名或输队学生的动机、信心与表现。ETR&D 2023 元分析（检索摘要）：游戏化提升自主与归属感，但对胜任感影响很小，原因正是公开绝对榜给差生传递负面反馈与社交压力；建议用相对榜（只看附近同伴）。另有 EPR 2025 数学元分析同样在「竞争与社会比较」里发现负面效应。正面证据：Sailer & Homner 2020 元分析（经 codeyoung 页面转引，已抓取）g=0.49 认知（19 个效应量、1,686 名学生）、g=0.36 动机、g=0.25 行为，且「竞争与协作结合」尤其有效，并区分「建设性竞争」与「破坏性竞争」。→ 承接第 01 轮「课堂默认不公开排名」：团队榜只给相对进度条，不显示末位；一局内以「组内合作 + 全班共斗」为主，组间竞速为可选项。（来源：https://www.sciencedirect.com/science/article/pii/S1041608026000993 , https://link.springer.com/article/10.1007/s11423-023-10337-7 , https://link.springer.com/article/10.1007/s10648-025-10108-1 , https://www.codeyoung.com/blog/kahoot-blooket-wayground-gimkit-compared）
- **单屏共享（投影）比每人一屏更利于面对面协作，但要防「一人持输入」造成角色不均**：Liu & Kao（2007，单屏共享 SDG 研究，检索摘要）与 Baltzersen 博士论文引 Liu 等（2009）：共享显示下「共同视觉焦点」平均 2.46 名学生，而 1:1 设备组只有 0.80；共享显示组有更多指点手势、更高沟通比例、更持久的共同注意与相互理解。1:1 设备组则出现「各看各屏」、只与邻座说话的分裂互动。Computers & Education 的全班 SDG「三角形」研究（检索摘要）报告参与、投入、任务表现、公平感与共享领导均正向。但 LMU 综述提醒：一组只有一个输入设备会造成角色不均；社会性计算机的「多鼠标」实验也发现每人各自操作会减少讨论。→ 主屏投影 + 轮流主控（Pass & Play）+ 交接提示最契合离线课件；若支持多输入要保证轮换与公平。（来源：http://l3d.cs.colorado.edu/l3d/calendar/ay2006-2007/attachments/2007.02.14-liu.pdf , https://www.duo.uio.no/bitstream/handle/10852/59802/Doktoravhandling-Baltzersen.pdf , https://www.sciencedirect.com/science/article/abs/pii/S0360131513002261）
- **整班共同目标（interdependent group contingency）对低动机、低成就学生尤其有效，未知随机标准能维持新鲜**：ERIC 记录（EJ1335351，已抓取摘要）：在全班教学与管理之上叠加「相互依赖的小组取向奖励」——所有成员因达到班级整体标准而获奖励——对缺乏动机、低成就的学生尤其有效；建议从学生提供的奖池与标准池中随机抽取、且不提前公布（unknown、randomly-selected）。检索摘要数据：加入全班平均奖励后，数学作业完成率约 61%→94%，正确率约 51%→88%，每个学生都提升 7–53 个百分点。→ 提供「全班共斗」模式，达标线在 80/85/90% 间随机、结算前不揭示，让全班站在同一边。（来源：https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?BoolSelect_4=AND&FId=eric_ej1335351&bool4=and , https://www.tandfonline.com/eprint/VZHRVUX4EGCWEBBJN3KG/full?target=10.1080/1045988X.2019.1678008）

#### 代表案例

- **Quizlet Live（随机团队 + 信息分散 + 答错归零）**（https://quizlet.com/blog/735）：Quizlet 2016 年推出的课堂协作复习游戏，被广泛当作『强制口头协作』的标杆设计。官方发布博客（检索摘要，页面 403）。
  - 机制：随机分成 3–4 人队（2–4 人视班级人数），队名用动物主题；开始前教师可无限次 Shuffle Teams
  - 机制：每题 12 个候选答案被拆到队员各自的屏幕上：所有人看到同一题干，但只有一人屏幕上有正确项
  - 机制：队员必须口头说明理由并找到持有正确项的人；规则要求只能点自己屏幕上的答案
  - 机制：答对 → 队伍进度推进；任意一人答错 → 全队进度归零；先清空全部答案的队伍获胜
  - 机制：结算按全班维度报告错得最多的词条，可原队或重新分队再玩
  - 备注：优点：把『解释』变成通关必需。缺点：归零惩罚在成熟度低的班级引发互相责怪（学生形容 brutal，要求改为扣分、给纠错画面加跳过）；对别队零和、对自己队非零和。来源：官方发布博客（检索摘要）与教师反馈分析 ClassCortex（检索摘要）。
- **Kahoot Team Mode（共享设备 / 个人设备）**（https://support.kahoot.com/hc/zh-tw/articles/4408679135891-%E5%9C%98%E9%9A%8A%E7%B6%93%E9%A9%97-%E5%A6%82%E4%BD%95%E5%9C%A8%E7%BE%A4%E9%AB%94%E4%B8%AD%E7%8E%A9-kahoot）：Kahoot 的团队模式，分『每队一台设备（shared device）』与『每人一台设备（personal device）』两种；是最直接可抄的『小队共用一机』规格。
  - 机制：共享设备：全队围着一台设备，指定 team leader 用 PIN 进入并输入答案，可为队友设置昵称（全程显示）
  - 机制：共享设备每题有 5 秒团队讨论窗口；个人设备模式讨论时间 5–20 秒，取决于题目设置的答题时长
  - 机制：计分：共享设备时团队分 = 队员个人分平均（四舍五入）；个人设备时按队求和并保留个人报告行
  - 机制：共享设备报告只保留队名与团队分、不保存个人分；团队数受套餐限制（3、5、10 或更多）
  - 机制：另有 Unplugged 的 Team Tiles（无设备团队轮流翻块，第 01 轮已收录）
  - 备注：对离线 HTML 的启示：每队一台设备 + 固定讨论窗 + 队内平均分。缺点：必须联网/账号。来源：Kahoot 官方帮助中心（检索摘要，抓取 403）。
- **Overcooked（Ghost Town Games）**（https://mcvuk.com/development-news/the-develop-post-mortem-overcooked/）：2016 年本地双人合作烹饪游戏，开发者复盘被广泛引用为『任务过载 + 强迫协作』的范本。
  - 机制：任务量刻意大于玩家人数：『太多任务 + 计时器』，让厨房迅速失序（the whole thing can unravel fairly quickly）
  - 机制：配方被拆成多个独立步骤（切、煮、煎、有限烘焙），必须多人配合；早期线性配方被淘汰，因为玩家会一人全包
  - 机制：关卡地形会移动/分裂（海盗船、卡车、岩浆、冰面），强迫玩家跳出固定分工轮换岗位
  - 机制：操作极简（两键 + 摇杆），用图标而非文字表达配方；布局紧凑不拉远镜头；支持双人共用一只手柄
  - 机制：玩测淘汰了『生命数/生存』结局，改用计时；在展会、酒吧、大学、博物馆做大样本试玩
  - 备注：被 FDG 2026 案例研究归为『对称角色 + 系统性强时间压力 → 高唤醒协作』：会出现赛前战略分工、按熟练度自然分化（强手接复杂任务）、领导与带教；但个人失误导致全队失败会显著引发指责与挫败（检索摘要）。来源：MCV 开发者复盘（已抓取）。
- **Keep Talking and Nobody Explodes（信息不对称合作）**（https://www.seeles.ai/resources/blogs/how-to-build-separate-information-for-an-original-game-inspired-by-keep-talking-and-nobody-explodes-with-ai）：非对称合作拆弹游戏：Defuser 面对炸弹但看不到手册，Experts 拿着手册但看不到炸弹；沟通是唯一协作通道。
  - 机制：信息不对称：拆弹者能看到炸弹但不能看手册，专家能看手册但看不到炸弹；规则随机生成、术语生僻，场外知识无效
  - 机制：答错会累积 strike 惩罚，限制盲猜；倒计时制造压力
  - 机制：设计规范（归纳）：每条必需线索至少在一个人视野内；难度来自协调而非猜设计意图
  - 机制：沟通协议：描述 → 复述 → 确认 → 行动；一指令对应一个可观察结果；纠正要便宜（提交前）
  - 机制：复盘展示『信息 → 解读 → 结果』，不打断对局教学
  - 备注：常见批评：专家缺少反馈、成就感弱，容易沦为『读手册工具人』；论文与设计指南都提醒要让双方都做信息加工而非仅转述。VR 团队实证：领导、时间管理、沟通清晰度决定绩效（检索摘要）。来源：seeles.ai 指南（已抓取）、Quarterbacking 论文（检索摘要）。
- **Spaceteam（每人私有指令 + 互相喊话）**（https://en.wikipedia.org/wiki/Space_Team）：Henry Smith（Sleeping Beast Games）2012 年发布的 2–8 人本地合作『喊话游戏』，手机/平板经 Wi-Fi 或蓝牙联机。
  - 机制：每人一块不同的控制面板（旋钮/开关名字是技术黑话）；指令通常只能由别人在自己面板上执行
  - 机制：同时要听别人念给自己面板的指令；限时，超时扣血；错误损坏面板，失误太多 → 超新星，整局结束
  - 机制：逐轮升级：面板标签被换/变符号、黏液要擦、面板脱落要拖回、摇一摇/翻转等团队事件（检索摘要）
  - 机制：早期原型把所有人的指令都显示在每块屏幕上、以输错次数为失败条件 → 玩测者觉得无聊 → 改为每人私有指令 + 倒计时（检索摘要）
  - 机制：词库约 800 个词片段、10 张词表（检索摘要）
  - 备注：启示：指令要『指向别人』（天然产生叫名字与复述）；先让沟通回路跑通，再加计时。来源：Wikipedia Spaceteam（已抓取核实基础机制）+ 检索摘要（词库与原型细节）。
- **Numbered Heads Together + Peer Instruction（个人先答 → 讨论 → 再答）**（https://pmc.ncbi.nlm.nih.gov/articles/PMC13356240/）：两个最经典的『先个人、后小组、再公开』结构：Kagan 的 Numbered Heads Together（NHT）与 Mazur 的同伴教学（Peer Instruction，讨论常按 think–pair–share 形式）。
  - 机制：NHT：4 人一组编号 1–4 → 教师提问 → 每人先私下写下最佳答案 → 组内讨论达成共识 → 教师随机抽一个号码，由该号同学脱稿作答或解同类题
  - 机制：PI 五步：概念题 ConcepTest → 个人用应答器投票 → 小组讨论（think–pair–share）→ 再次投票 → 教师根据数据讲解
  - 机制：PI 证据（2026 医教 meta）：17 项研究、2,166 名学习者；单次课内前后测 g=1.48–1.53（I²=97–99%，Egger p=0.037–0.045 提示发表偏倚）；对比其他主动学习无显著优势（p=0.082，检验力 0.36）；73.7% 学习者认为有帮助；作者强调『不是即插即用』
  - 机制：讨论增益在首答正确率 35–70% 时最大（Rosenberg 等 2006，检索摘要）；讨论比独自思考更能提分（Lasry 等 2009，检索摘要）
  - 机制：NHT 课堂观察（检索摘要）：特殊需要学生 on-task 63%→97%；高中化学复习均分 53%→75%；学生用游戏币给 NHT 分配约 $18.71，而点名一人仅 $0.79
  - 备注：对工具的直接启示：做一个『个人先答 → 不显示他人答案 → 按首答正确率自动决定是否进入讨论与二答』的编排节点。来源：PMC meta（已抓取）+ Kagan 文章（已抓取，NHT 步骤与 12:1 偏好）。
- **Team-Based Learning（TBL，Michaelsen）**（https://www.tandfonline.com/doi/10.3109/0142159X.2012.651179）：长期团队教学法：固定团队 5–7 人、准备度保障流程（RAP）、4S 应用活动、同伴评价（检索摘要）。
  - 机制：永久团队 5–7 人；按智力资产/负债均衡分配、打破原有小圈子；一名教师可带 20+ 队
  - 机制：RAP：课前自学 → 个人测验 iRAT → 同题团队共识再测 tRAT（IF-AT 刮刮卡即时反馈、部分给分）→ 教师澄清/讲解 → 申诉
  - 机制：4S 应用活动：Significant problem、Same problem、Specific choice、Simultaneous reporting
  - 机制：同伴评价：匿名、定量+定性、学期中形成性 + 期末总结性；主流方法有 Michaelsen（强迫区分队友）、Fink（100 分分给队友得乘数）、Koles（定量+定性）
  - 机制：课程通常 5–7 个单元，每单元 1 次 RAP
  - 备注：启示：tRAT 的『先个人后团队』与『即时反馈、部分给分』可直接借；小班单次游戏不需要 5–7 人，4 人更合适。来源：AMEE Guide 65 / BEME Guide 30 / JECT（检索摘要）。
- **STAD / TGT（小组奖励 + 个人责任 + 进步分）**（https://files.eric.ed.gov/fulltext/ED260023.pdf）：Slavin 的学生小组学习（STAD）与 DeVries 的小组游戏竞赛（TGT），是『小组奖励 + 个人责任』最成熟的课堂结构化方法。
  - 机制：STAD：4–5 人异质小组 → 小组学习 → 个人独立小测 → 用『进步分』（个人相较自己以往基线提高多少）计分 → 小组总分奖励
  - 机制：TGT：同水平学生分到同一竞赛桌比，把个人成绩折成队伍积分
  - 机制：ERIC ED260023：异质 4–5 人队 + 小测/学业竞赛 + 个人提高分；多项研究显示对成绩、种族关系与融合有显著正向效果
  - 机制：对比研究（检索摘要）：多项 TGT vs STAD 比较中 TGT 略优（如经济科 84.42 vs 78.78），韩国 8 周 EFL 研究两者均优于传统并缩小高低水平差距；也有研究 STAD 更优——无定论
  - 备注：进步分是防『强手包办』的关键：低成就者拿同等进步也能为团队贡献分。TGT 的『同水平同桌』也值得做配对机制。来源：ED260023（检索摘要，未直抓 PDF）。
- **全班共斗（Interdependent Group Contingency）**（https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?BoolSelect_4=AND&FId=eric_ej1335351&bool4=and）：班级层面的共同目标：全班达到某标准则所有人获得奖励；对低动机、低成就学生尤其有效（ERIC 摘要已抓取）。
  - 机制：标准与奖励从学生提供的『奖池/标准池』中随机抽取、不提前公布，以维持新奇感
  - 机制：以全班平均分/正确率作为达标线 → 全员获得奖励
  - 机制：检索摘要数据：加入全班平均奖励后，数学作业完成率约 61%→94%，正确率约 51%→88%，每个学生提升 7–53 个百分点
  - 机制：适合做『全班共斗 Boss / 点亮星空』：达标线 80/85/90% 随机抽
  - 备注：和『组间竞争』不同，这类机制把所有人放同一边，避免输队挫败。来源：ERIC 记录（已抓取，无数字）；数字来自 Preventing School Failure 2019（检索摘要）。
- **Gimkit One Way Out / Blooket 分队**（https://www.codeyoung.com/blog/kahoot-blooket-wayground-gimkit-compared）：常用课堂复习平台的团队/合作模式：Gimkit 的共斗模式与 Blooket『随机分队 + 手动微调』。
  - 机制：Gimkit One Way Out：全体共同逃脱飞船，官方称『唯一获胜方式是把整个小组安全送下船』；Snowbrawl、Snowy Survival 为竞争型
  - 机制：Blooket：教师先随机分队，再可在队伍间手动调换玩家来平衡实力或拆开爱聊天的搭档；队伍上限 60 人
  - 机制：学生用 Game ID/二维码/链接加入，无需账号；Kahoot 入门版 50 人、Blooket 免费 60 人（付费 300）、Gimkit Basic 仅约 3 个轮换模式
  - 机制：研究引用（Sailer & Homner 2020）：g=0.49 认知、0.36 动机、0.25 行为；『竞争+协作』尤其有效
  - 备注：启示：『随机分队 + 教师可手动微调』是成本最低的公平性方案；共斗模式让学生把枪口一致对外。来源：codeyoung、ahaslides（已抓取）。
- **小白板 / 应答卡（All-Student Responding，无设备方案）**（https://researchschool.org.uk/bradford/news/all-student-response-systems）：无设备课堂的『同时应答』结构：每人一块小白板或 A/B/C/D 卡片，提问后同时举起，教师扫视全班并反馈；对离线导出/无平板课堂最友好。
  - 机制：教师提问 → 思考时间 → 全体同时展示 → 教师扫视并给全班反馈 → 调整教学
  - 机制：Randolph (2007) 综合 23+ 项应答卡研究；Marsh 等 (2021) 综述 29 项研究：参与率更高、离题行为更少、测验成绩更好，对低起点学生收益最大（检索摘要）
  - 机制：与点名一人相比：所有学生都必须产出答案，无法搭便车；『同时互动』最大化
  - 机制：局限：书写/擦除耗时、字迹识别、可能抄邻座
  - 备注：对离线导出的直接启示：没有设备也能做『团队同时应答』——每队一块小白板/一套 A–D 卡，或屏幕只显示题干，答案由该回合编号者写板。来源：Bradford Research School（检索摘要，抓取 403）、ERIC ED495706（检索摘要）。

## 四、节奏与数值经验

### 课堂即时反馈与仪式设计

- **答题限时预设与默认时长**：限时下拉取 10/20/30/60/90/120 秒与“不限时（可切思考计时）”；课堂概念题默认 30 秒；计算/长题干 60–90 秒；快问快答 10–20 秒；高阶开放题默认不限时。每道题可单独覆盖。编辑器在时长旁显示按题干字数的读题估算（中文默读约 300–500 字/分钟），并提示“题干 40 字 ≈ 8–10 秒读完”。（来源：https://rdrr.io/cran/exams/man/exams2kahoot.html , https://support.kahoot.com/hc/en-us/articles/115002308428-Kahoot-question-types , https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538）
- **倒计时的显示、警示节点与声音**：默认用“剩余时间”倒数，数字 + 环形进度并显；剩余 25%（且不早于 5 秒）转琥珀色，最后 3 秒转红并 1Hz 脉动；最后 5 秒每秒滴答（可设 0.75–1 秒间隔）；到 0 显示“时间到，答案锁定”0.6 秒后进入悬疑拍。不要默认正计时；正计时仅作为“思考计时”，不变色、不发声。只有多数学生（按 80–85% 完成率校准）能做完时才启用倒计时。（来源：https://kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002835289 , https://dl.acm.org/doi/pdf/10.1145/3545945.3569776 , https://dl.acm.org/doi/full/10.1145/3613904.3641942）
- **揭晓的“三拍”时间表**：锁定拍：点选后 0.4–0.6 秒内禁止揭晓（防误触），选中项中性高亮 + “已锁定，等待揭晓”，显示已答人数；悬念拍：老师按空格/揭晓按钮后 0.8–1.2 秒（暗场约 35%、鼓点、文案“正确答案是…”）；揭晓拍 0.6–0.9 秒：正确项放大到 1.06 并出彩带，错误项 opacity 0.35、scale 0.96，每项错开 40–60ms 依次后退；再过 0.4 秒滑出选项分布与解析。不要做系统强制 6 秒延迟。（来源：https://github.com/riaz37/remotion-ui/blob/63e9a0a309be52dbdca6897fa7450469c311143d/apps/web/content/docs/components/(layouts-and-cards)/quiz-question.mdx , https://support.polleverywhere.com/hc/en-us/articles/53795982333851-Question-Flows-in-Poll-Everywhere-2-0 , https://github.com/HassanA01/Hilal/issues/51 , https://onlinelibrary.wiley.com/doi/pdf/10.1002/acp.70217）
- **选择题的屏幕规格（1920×1080 基准）**：最多 4 个选项（超过时改为排序/配对等题型）；每个选项 ≤ 12 个汉字（英文 ≤ 6 词），题干 ≤ 2 行；先出题干 2–3 秒，再以 150–250ms 错峰显示选项（Question-first）；答案解析不得与题目同屏提前出现。（来源：https://github.com/riaz37/remotion-ui/blob/63e9a0a309be52dbdca6897fa7450469c311113d/apps/web/content/docs/components/(layouts-and-cards)/quiz-question.mdx , https://support.polleverywhere.com/hc/en-us/articles/53795982333851-Question-Flows-in-Poll-Everywhere-2-0）
- **等待时间与随机点名节奏**：提问后静默等待 3–5 秒（标准流程），难题 10–15 秒；必须“先问、停顿、再点人”；点名后给 3 秒缓冲；抽取滚动动画 1.2–1.8 秒 + 翻牌 0.3 秒；不重复池，一轮抽完再洗牌（30 人班 5 轮 × 6 人保证每人一次）；每人每轮 1 次“跳过/求助”且不扣分；已抽中者权重降低。（来源：https://www.edutopia.org/article/mastering-the-pace-and-tone-of-your-questions-to-students/ , https://osepartnership.org/resources/file/56/download , http://help.eeo.cn/docs/hAT3Og）
- **排行榜的显示尺度与内容**：沿用第 01 轮“课堂默认不公开排名”，仅教师显式开启。开启后屏幕默认只显示前 3 名（上限前 5，同 Slido）+ 本机“我的名次”；可选“邻域榜 ±2 / ±5”；永不显示倒数与全榜；>30 人用百分比段位（“超过 62% 同学”）；同时提供“进步榜”（较上次提升最大）与“掌握度”两类个人反馈，因为排行榜的正向作用主要来自表现反馈。每节课结算后可重置为“本节榜”。（来源：https://yukaichou.com/gamification-analysis/leaderboard-design-definitive-guide-octalysis/ , https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538 , https://rodrigobelo.com/assets/pdf/leaderboards.pdf , https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jcal.13077 , https://hub.hku.hk/bitstream/10722/368255/1/content.pdf）
- **评分规则与速度加分**：正确数是第一排序键；速度仅用于同分判定（同 Slido），速度加分封顶题目总分的 0–10% 且课堂默认 0；错答不扣分、不出现负分；作答过程中绝不显示对错颜色；速度榜（如竞速抢答）只作为独立小游戏模式，不承担课堂评价。（来源：https://community.slido.com/interactive-poll-types-210/create-and-run-a-quiz-538 , https://discovery.ucl.ac.uk/id/eprint/10086481/1/ICOTS10_4I3.pdf , https://help.vevox.com/hc/en-us/articles/17543652938269-Display-speed-scoring）
- **匿名与课堂代号**：开启排行榜时默认自动分配课堂代号（颜色+动物，如“青色水獭”），每节课更换；仅教师端可切换“显示真实姓名”；榜单只用代号；本机显示“你的代号与名次”；导出 HTML 默认仅导出代号池/学号，若嵌入真实姓名需二次确认并注明“仅本机使用”。（来源：https://discovery.ucl.ac.uk/id/eprint/10086481/1/ICOTS10_4I3.pdf , https://www.jstage.jst.go.jp/article/isken/28/0/28_11/_pdf/-char/ja , https://onlinelibrary.wiley.com/doi/pdfdirect/10.1111/jcal.13077）
- **全班共同目标与全屏进度**：每课 5–8 关（Stage Map）；顶部常驻“全班掌握度”进度条，目标阈值 80%（与第 01 轮 80–85% 成功率一致）；里程碑 25/50/75/100%，每次达标记 1.5–2.5 秒彩带 + 音效；“全班连击”沿用 3/6/9 档，定义为本课连续 N 题全班正确率 ≥80%；未达标文案为“差 X 题，再来一轮”，不出现失败画面；进度条与数字高度 ≥40px（可从后排读到）。（来源：https://rodrigobelo.com/assets/pdf/leaderboards.pdf , https://yukaichou.com/gamification-analysis/leaderboard-design-definitive-guide-octalysis/）
- **鼓掌、贴纸与 emoji 的使用量**：屏幕掌声/贴纸只由教师快捷键触发，单次 1.0–1.5 秒、8–12 个粒子，同类动画每节课 ≤3–5 次；每次配“全班一起鼓掌 3 秒”的屏幕提示；里程碑自动触发一次；不给个人打“错脸”emoji；表扬文案以过程/策略为主，表扬:纠正 ≥ 4:1；提供“安静教室”开关一键禁用音效与大幅动效。（来源：https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0270399&type=printable）
- **大屏字号与对比度（1920×1080 基准）**：正文 40–48px（屏高 3.7–4.4%），最小文字 32–36px，标题 72–96px；任何 <28px 的文本节点在编辑器报错。依据：10 弧分字符高≈屏高 1.75%（约 19px@1080p）只是辨认下限，舒适阅读取 2–2.5 倍。文字对比度目标 ≥7:1（投影会冲淡 20–30%），任何文字不得低于 4.5:1；正确/错误除颜色外必须有 ✓/✗ 图标与形状差异；关键信息距边缘 ≥5% 防过扫描；同时校验 1024×768 4:3 画布。（来源：https://www.epson.co.uk/en_GB/buying-guides/projector-screen-size , https://ravepubs.com/angles-of-reflection-too-close-for-comfort/ , https://www.utas.edu.au/__data/assets/pdf_file/0004/1634953/UTAS-AUDIO-VISUAL-STANDARDS-AND-SPECIFICATIONS-V2.02.pdf , https://www.nature.com/articles/370423a0 , https://www.cena.com.cn/tablet/20170511/87026.html）
- **屏幕尺寸与最远观看距离换算**：按 4/6/8 规则，课堂（基础观看）最远座位 ≤ 6×屏高：100 英寸 16:9 屏高约 1.25m → 最远约 7.5m；130 英寸 → 约 9.7m；65 英寸平板屏高约 0.81m → 最远约 4.9m（多数教室后排会超）。编辑器做“教室投影自检”：输入最远座位距离与屏幕尺寸，反算最小字号并提示放大或改 4:3。例：最远 8m、100 英寸屏，“能认出”的字符高下限约 24mm（≈20px@1080p），舒适阅读需约 40px。（来源：https://www.epson.co.uk/en_GB/buying-guides/projector-screen-size , https://ravepubs.com/angles-of-reflection-too-close-for-comfort/）
- **课堂节奏与仪式时长（40–50 分钟）**：开场：3-2-1 倒计时 3 秒 + 本课目标/关卡地图 20–30 秒；每 10–15 分钟安排 1 个互动节拍（40–50 分钟课共 3–4 次）；每课限时题 ≤30 道；下课出口条 3–5 分钟、1–2 题，按 5 分钟设计并预留 6 分钟；某题错误率 >30% 自动标记为下节课重讲。（来源：http://files.eric.ed.gov/fulltext/ED675361.pdf , https://chasopys.ps.npu.kiev.ua/archive/109/8.pdf , https://journals.physiology.org/doi/full/10.1152/advan.00240.2025 , https://www.tandfonline.com/doi/abs/10.1080/00986280701291291）

### 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景）

- **默认模式与课堂可见性（帧演工坊）**：新增 `CompetitionSettings`（挂在 `ProjectSettings`）：`mode` 默认 `personal-best`；课堂投影默认 `team` 或 `off`；`public-top3` 只能由教师显式开启并二次确认；`visibility` 默认 `self`；`showBottom` 固定 `false`（不提供开关，或开启时强阻断）；`allowOptOut=true`；不得与评优、实物奖励、家长推送绑定。学生自探默认 `personal-best`；课堂投影默认团队/不公开个人榜。（来源：https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html , https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf）
- **榜单窗口、范围与周期**：启用榜时：每榜 8–10 人或 4–6 队，最多不超过 30 人；只显示前 3 名领奖台 + 学习者自己前后各 2 名（共 5 条）；隐藏后 20% 与最后一名；按课（35–40 分钟）或周重置，不做全学期/全局累计榜；只在结算页出现 4–8 秒，不在答题 HUD 常驻；用首次提交成绩排名，重试不重复计分。（来源：https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth , https://pubsonline.informs.org/doi/10.1287/mnsc.2022.4581 , https://steps.app/blog/challenges/battle-royale-challenge-how-we-built-it）
- **匿名与身份**：默认头像/昵称/座位号；真实姓名只有学生主动 opt-in 才显示；后 1/3 自动匿名；前 3 名可自愿实名；教师端私密可见真实姓名，投影端不显示；导出 HTML 默认不含真实姓名；不提供家长端排名推送；匿名记录按项目/轮次清除。（来源：https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://theconversation.com/digitally-tracking-student-behaviour-in-the-classroom-encourages-compliance-not-learning-110181 , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html）
- **个人最佳（PB）**：以最近 3 次尝试为基线，展示 Δ 正确题数/正确率/用时/XP；只有严格优于历史最佳才显示“新纪录”；显示最近 5 次个人成长曲线；文案用“比上次多对 2 题 / 快 12 秒 / 距个人最佳还差 1 题 20 分”；不伪造近失；PB 存 localStorage（按 projectId + 匿名 id），不上传，教师可清空。（来源：https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://pubmed.ncbi.nlm.nih.gov/10589297/ , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077）
- **团队计分与组间竞争**：4–6 队、每队 3–6 人；团队分 = 队员首次最佳成绩的平均值（或设贡献上限的封顶总和），避免一名强学生独占，也避免弱学生被指责；只显示团队榜，个人分只对自己可见；每单元轮换队伍与角色；团队共享“护盾”；优先组间竞争而非个人竞争。（来源：https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://www.sciencedirect.com/science/article/abs/pii/S0360131514002000）
- **失败、扣分与生命值**：不加负分、不扣 XP、不设“生命=内容闸门”。答错只断连击（第 01 轮：3/6/9 档 ×1.5/×2/×3 仍成立）；首答/二答/三答计 100/70/40/0；重试 ≤1 秒；同一题连错 3 次或整轮连错 3 题 → 自动提示/支架/降难度，维持 80–85% 成功率。若挑战模式需要风险感：3 格护盾，答错消耗 1 格，每连对 2 题恢复 1 格或教师重置；护盾归零只停挑战奖励，不结束内容。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC13459313/ , https://www.sciencedirect.com/science/article/pii/S0167404826003639 , https://www.sciencedirect.com/science/article/abs/pii/S0360131518300010 , https://pubmed.ncbi.nlm.nih.gov/10589297/ , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）
- **近失/差一点提示**：只用于个人最佳或团队下一档：如“再答对 1 题就追平你上次的最佳”“小组距下一段位还差 1 题”；每轮最多 1 次；不显示“差一点就淘汰/垫底/出局”；不做倒计时淘汰线；不制造虚假近失；对连续失败者改用支架，而不是加压。（来源：https://steps.app/blog/challenges/battle-royale-challenge-how-we-built-it , https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）
- **年龄/学段与文化分层**：小学 1–3 年级：不显示任何公开排名，只用 PB + 团队；小学 4–6 年级：匿名团队/相对榜，隐藏后 50%；初中 7–9 年级：默认 PB + 可选匿名相对榜，禁止公开末位；高中 10–12 年级：可选相对榜，实名需 opt-in；中国/东亚课堂：默认匿名/团队，禁止与评优、成绩、家长评价挂钩；不用“慢班/学困生/后进生”等标签。（来源：https://eddiebrummelman.com/wp-content/uploads/2020/07/gc3bcrel-et-al.-2020-j-exp-psychol-gen.pdf , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://onlinelibrary.wiley.com/doi/10.1002/ijop.12285 , https://link.springer.com/article/10.1007/s10648-026-10140-9 , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html）
- **评估与护栏**：在 11 套教学模板各 ≥30 名学生、≥2 轮小样本试玩；对比 PB、匿名相对榜、团队榜、公开前 3 四种模式；监测自愿退出/隐藏率（目标 <5%）、后 1/3 学生参与度（不低于基线）、重试/跳过率、掌握度前后测、情境焦虑自评（1–5，不应上升）、教师操作时间；若后 1/3 参与下降或焦虑上升，立即回退到 PB/团队。（来源：https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067 , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://www.sciencedirect.com/science/article/abs/pii/S0360131514002000）
- **离线导出与数据持久化**：导出默认 `leaderboard=personal-best`、`identity=anonymous`、`showBottom=false`；不模拟在线/全班排名；课堂团队榜仅在本机由教师录入与重置；`localStorage` 键含 projectId + 匿名 id；提供“清空本机记录”；导出前运行风险检查：公开+实名+显示末位+人数>10 → 阻止或强提醒；不收集姓名、学号、家长联系方式。（来源：https://theconversation.com/digitally-tracking-student-behaviour-in-the-classroom-encourages-compliance-not-learning-110181 , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html , https://selfdeterminationtheory.org/wp-content/uploads/2024/06/2024_MollerKornfieldLu_CompDigitalGame.pdf , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）
- **排名揭晓频率与时长**：排名只在结算页出现 1 次，展示 4–8 秒（沿用第 07 轮整课结算节奏），可跳过；不在答题过程中常驻名次 HUD；不在每道题后刷新名次；前 3 名揭晓使用 1 次温和上行音效；无末位揭晓动画；教师可一键隐藏。（来源：https://onlinelibrary.wiley.com/doi/full/10.1111/jcal.13077 , https://www.sciencedirect.com/science/article/abs/pii/S0360131521001743 , https://steps.app/blog/challenges/battle-royale-challenge-how-we-built-it , https://ojs.smkmerahputih.com/index.php/juperan/article/download/2651/2067）

### 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强）

- **离线必选 vs 可选增强（分界线）**：【必须离线 · 导出单 HTML 打开即用】teamRelay 团队轮流（2–6 队）、teamBuzz 团队抢答（2–6 块拍板）、coop 全班合作共享能量条、classic/accuracy 全班同答（无公开个人榜）、randomPicker 抽组/点名、scoreboard 计分板、podium 颁奖、timer 赛制角色、教师快捷键与撤销、第二屏教师控制台（window.open + postMessage，沿用 presenter.ts，无服务器）、sessionStorage 内存级成绩；【可选增强 · 默认关闭，不写进导出 HTML 依赖】LAN WebSocket 多设备（仅 Electron 主机）：6 位房间码、≤60 人、独立轻量答题器、成员平均分、学生端个人名次、逐题分布图、匿名 CSV；WebRTC/PeerJS 与云后端：不做。（来源：https://kahoot.com/zh-CN/schools/unplugged-experiences/ , https://www.gov.cn/zhengce/zhengceku/2021-02/01/content_5584120.htm , https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel , https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels , https://peerjs.com/）
- **单题计分公式与默认值**：speed：floor((1 − clamp(elapsed, 0, timerSec) / timerSec / 2) × basePoints)；basePoints=1000（100–5000）、minRatio=0.5、elapsed<500ms 按 0 计；多选按正确项各计 basePoints/2=500，错选默认不扣（Kahoot 资料称错选会在本题内扣减，可作开关）；答错/超时 0 分、无负分。accuracy：固定 basePoints=1000，忽略时间。双倍题：base×2（默认取中段题与末题）。按 20 秒题算：2s→950、10s→750、20s→500。（来源：https://onlineexammaker.com/kb/how-does-the-kahoot-points-system-work/ , https://mission.io/blog/kahoot-game-modes , https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition）
- **团队计分与队伍规模**：单设备（默认）：teamAggregate='singleAnswer'——每队每轮只提交一个队级答案（轮流或抢答）；2–6 队、默认 4 队、每队 4–6 人（大班 6–8 人）。多端：'average'（成员得分平均，同 Kahoot）；'sum' 仅在人数相等时可选并提示失衡。TGT 依据：4–5 人异质小组、按能力分桌、团队分=成员赛分之和÷人数；合作学习正式小组 2–6 人。同分并列、下一名次跳过；UI 上限 8 队。（来源：https://mission.io/blog/kahoot-game-modes , https://en.wikipedia.org/wiki/Cooperative_learning , https://archive.org/details/ERIC_ED295910/ERIC_ED295910 , https://forum.trae.cn/t/topic/180629）
- **一局题量、课时结构与每题时间轴**：一局 10–20 题、5–10 分钟；40 分钟课拆三轮：热身 3–5 分钟（简单题、准确度、人人得分）→ 主体 8–12 分钟（团队轮流/抢答/合作）→ 结算 2–3 分钟。每题循环 20–35 秒：读题缓冲 0.3–0.5 秒（不计时）→ 作答（快问快答 10–15s；常规选择 20–30s；填空/排序/连线 30–45s；轮流/抢答 10–20s）→ 揭晓 3–5 秒 → 排行/下一题 2–3 秒。timerSec 默认 20、范围 5–120、0=无计时；多端单题最短 15 秒；开场第一题设人人可得的简单题；双倍题放中段与末题；等 ≥50% 加入再开始（Kahoot Playbook，第 01 轮检索摘要）。（来源：https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition , https://mission.io/blog/kahoot-game-modes , https://support.kahoot.com/hc/en-us/articles/42321615442707--Playbook-Use-Kahoot-for-an-event-where-you-can-test-the-knowledge-of-your-audience-while-keeping-them-active-and-engaged-with-quiz-questions-and-points-adding-a-competitive-element-to-your-event）
- **倒计时视觉/听觉阈值与可访问性**：倒计时环 100%→50% 变黄→20% 变红；余 10 秒叠音乐层、余 5 秒心跳 60→90 BPM + 屏幕边缘脉冲、余 3 秒每秒升调（C5→D5→E5）；到点先 1.5 秒鼓点再揭晓；教师可暂停、+10 秒与关闭计时；倒计时数字 ≥96 设计像素、对比度 ≥4.5:1；prefers-reduced-motion 时取消脉冲/震屏，仅保留颜色+文字；读屏用 aria-live 播报最后 5/3 秒而非逐秒播报。（来源：https://github.com/mattsue1003/quiz-rush , https://support.kahoot.com/hc/en-us/community/posts/37489709200659-pause-the-timer-hosting-live , https://www.classpoint.io/blog/gamify-lessons-in-powerpoint）
- **连击/连胜（个人与团队）**：沿用第 01 轮：3/6/9 连 → ×1.5/×2/×3，封顶 ×3；答错清零；从第 2 连起显示火焰+数字（200ms 弹跳）；只乘游戏分，不影响正确率统计；团队模式 streakScope='team'（整队连续答对），classic/accuracy 用 'individual'；可选每局 1 个「连击护盾」道具；不扣分、不清 XP；首答计分、重答递减，防止「再做一次」刷分。（来源：https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://github.com/mattsue1003/quiz-rush）
- **随机抽组/点名参数**：target='team'（默认；先讨论 30–60 秒再抽）；noRepeat=true（一轮无放回）；allowSkip=true、skipPerStudent=1（每人每节 1 次）；每节 2–4 次；revealMs=1600（1200–2000，easeOutCubic 减速 + 每 60ms 轻 tick，结果 pop 300ms）；showAliasOnly=true（只显示组名/学号/代号，绝不显示真实姓名）；大班可维护「免抽名单」；抽中后文案用「请你们组的发言人说说理由」；开场即说明规则与「答错无惩罚」。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://en.wikipedia.org/wiki/Think-pair-share）
- **排行榜公开范围与隐私默认值**：默认 leaderboard='top3'（团队 ≤6 队时可用 'all'，仅队级）；永不显示倒数与负分；0 分不上榜；同分并列、下一名次跳过；个人榜默认隐藏，多端学生端只显示「我的名次 + 距上一名 X 分」；anonymize=true（大屏只显示组名或代号）；sessionOnly=true（仅内存 + sessionStorage，关闭即清）；跨课不累计、不设家长端；教师 H 键一键隐藏榜；CSV 只导出代号+分数；不采集真实姓名、不接成绩/评优。（来源：https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://help.mentimeter.com/en/articles/410463-how-to-create-a-quiz-competition , https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://m.k618.cn/yc_new/yc_wzlb/202306/t20230614_19685877.html , https://guancha.gmw.cn/zhuanlan/2023-06/01/content_36603644.htm , https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html）
- **全班合作（coop）数值**：goal=1000、perCorrect=100（约 10 题达成）、perWrong=0（不扣；可配 −25 并同比放大 goal）、lives=0（关闭；可设 3 条命，错一次扣 1，归零进入「再讲 30 秒 + 重试本关」）；答对推进共享能量/建造进度条（progress 节点绑定 game_coop）；全员答对触发 1.0–1.5 秒庆祝；正确率 <40% 标红重讲、40–80% 讨论、>80% 通过（第 01 轮阈值）；正确率 <50% 时额外提示「再讲 30 秒」。（来源：https://gimkitinfo.com/gimkit-game-modes/ , https://mission.io/blog/kahoot-game-modes , https://progresslearning.com/news-blog/how-to-reduce-student-screen-time/）
- **多设备（可选）网络、容量与降级参数**：仅 Electron 主机：端口 8787（占用则 8788–8790）；6 位房间码（crypto.getRandomValues；30 分钟闲置失效）；上限 60 人；消息 ≤4KB、每客户端 ≤10 条/秒；心跳 5 秒；断线宽限 20 秒；重连退避 0.5/1/2/4 秒（最多 4 次）；等待 ≥50% 加入或 120 秒后主持人可强制开始；用主机 questionStartTs 计时，客户端时钟偏移取 3 次 ping 中位数，容忍 ±250ms；断线或超时计 0 分；任何连接失败 3 秒内提示并回退「继续大屏模式」；状态每秒快照 sessionStorage，可恢复上一局。（来源：https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API , https://github.com/websockets/ws , https://registry.npmjs.org/ws/latest , https://peerjs.com/ , https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage , https://developer.mozilla.org/en-US/docs/Web/API/BroadcastChannel）
- **匿名代号与代号池**：默认生成 100 个不重复代号（10 个形容词 × 10 个动物，如「沉稳的鲸鱼」「闪亮的猫头鹰」），仅用于大屏展示与多端昵称；学号/姓名 ↔ 代号的映射只存在教师控制台内存与 sessionStorage，下课即清、不写入导出 HTML、不进入 CSV；多端学生可自选 emoji 头像（8–12 个）；昵称输入 ≤12 字、去除 HTML 与换行、重名自动追加序号；随机点名与个人榜只显示代号或「学号 07」。（来源：https://www.eol.cn/guangdong/gdjc/202306/t20230601_2425198.shtml , https://zhjy.zhuhai.gov.cn/gkmlzl/content/post_3782458.html）
- **组件形态与配置字段默认值（pixi-lowcode 落点）**：形态：Pixi 节点 = scoreboard / randomPicker / podium / buzzer（进画布、随导出缩放、可在编辑器调）；DOM 叠加层 = 课堂 HUD + 教师控台 + 第二屏（aria-live、快捷键、不入画布）；项目设置 = settings.classroom。默认值：enabled:false；mode:'teamRelay'；teams: 红队#E4572E🦊 / 蓝队#2F6FDE🐬 / 黄队#F4B740🦉 / 绿队#1F9D6B🐼（2–8 队、名≤12 字）；scoring:{formula:'speed', basePoints:1000, minRatio:0.5, timerSec:20, readingBufferMs:400, streakTiers:[3→1.5,6→2,9→3], streakScope:'team', doubleQuestionEveryN:0, wrongPenalty:0, retryPolicy:'firstOnly', teamAggregate:'singleAnswer'}；turn:{order:'random', turnTimerSec:20, passEnabled:true}；picker:{target:'team', noRepeat:true, allowSkip:true, skipPerStudent:1, revealMs:1600, showAliasOnly:true}；visibility:{leaderboard:'top3', showBottom:false, showRoundScore:true, showPersonalRank:false, anonymize:true, hideScoresUntilReveal:true}；teacher:{shortcuts:true, secondScreenConsole:true, allowUndo:true, allowPauseTimer:true, pauseOnAnswer:true}；coop:{goal:1000, perCorrect:100, perWrong:0, lives:0}；multiDevice:{enabled:false, transport:'lan-ws', roomCodeLength:6, maxPlayers:60, joinTimeoutSec:120, reconnectGraceSec:20, waitForHalf:true}。校验：数值钳位、枚举白名单、队伍名去重截断、颜色回退调色板，缺失或坏配置整体回退 {enabled:false}。（来源：https://mission.io/blog/kahoot-game-modes , https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://docs.ahaslides.com/using-slide-types/using-the-themed-leaderboard-slide , https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://forum.trae.cn/t/topic/180629）

### 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live）

- **单题计分：速度权重与封顶**：以 100 分为基准分。speedWeight 默认 0（Accuracy 式，答对即满分）；仅记忆类题允许 0.25–0.5。公式 score = round(base × (1 − speedWeight × elapsed/limit))：speedWeight=0.5 时与 Kahoot 等价（2s/30s 得 97 分，到点保底 50 分）；elapsed<0.5s 直接取满分；超时记 0 分不扣分。多选建议按项计分或每项 50 分、无部分分（对齐现有 QuizChoiceNode.multi）。（来源：https://support.kahoot.com/hc/en-us/articles/115002303908-How-points-work , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode , https://thequizizz.com/quizizz/quizizz-time-limit/）
- **单题倒计时与答后停留**：默认 20s（Kahoot 默认），预设 10/20/30/60/90/120s，范围 5–240s；Accuracy/概念理解题建议 20–30s；分析计算类自定步调给 45–60s；答后解析停留 ≥10s 或改为手动推进；课堂投影超时收卷但不显示羞辱性提示。（来源：https://support.kahoot.com/hc/en-us/articles/115002308428-Kahoot-question-types , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode , https://pedsciences.com.ua/en/journals/tom-28-1-2025/porivnyalny-analiz-instrumentiv-geymifikatsiyi-dlya-pokrashchennya-zasvoyennya-navchalnogo-kontentu-v-umovakh-clil-oriyentovanogo-navchannya-angliyskoyi-movi , https://ejournal.ipinternasional.com/index.php/ijere/article/download/1697/1679/10771）
- **连击（连胜）阈值与倍率**：基础 100 分/题；3 连 ×1.5、6 连 ×2、9 连 ×3（与第 01 轮一致，也与 Quizizz 3–5 连 +100 / 6–8 连 +200 / 9+ 连 +300 的阶梯同构，后者为二手口径）；错题清零，可给 1 次连击保护；连击倍率只作用于表现分，不计入 accuracy 与星级。（来源：https://thequizizz.com/wayground-power-ups/ , https://fliphtml5.com/xtjzv/jocg/Buku_Panduan_Penggunaan_Quizizz/74/）
- **随机奖励与宝箱结构**：随机只放在大奖拍：三选一盲盒，建议 75% 基础奖励（+20~40 表现分）、20% 双倍（×2）、5% 特殊卡（提示/跳题）。平台均不公布概率（Blooket 官方亦如此）。负向事件默认关闭；若开启仅作用于表现分且不超过本题基础分 20%。Baamboozle 17 种道具中 Gift/Baam 5–25、Gold +50/Boom −50、Star ×2、Eraser/Virus 清零，仅宜作为教师可选的高刺激模式。（来源：https://blooketwiki.com/blooket-gold-quest/ , https://help.blooket.com/hc/en-us/articles/42100784373655-Game-Overview-Gold-Quest , https://blog.baamboozle.com/baamboozle-power-ups/）
- **道具/求助白名单与上限**：每局最多 3 个、单次使用（Wayground 官方上限）；白名单 5 个：50-50（去 2 个错项）、Eraser（去 1 个错项）、Time Freeze（停表 1 题）、Immunity（同题第二次机会）、2X（本题双倍）。课堂测评预设一键全关（对应 Wayground Test 模式）。所有道具只影响表现分。（来源：https://forbusiness-help.wayground.com/support/solutions/articles/158000411014-power-ups-their-types , https://thequizizz.com/wayground-power-ups/）
- **单局时长、题量与奖励拍频率**：单局 5–8 分钟、12–24 题（Blooket Classic 5 分钟 / Gold Quest 7 分钟 / Tower Defense 8–10 分钟；Baamboozle 免费 24 题；Gimkit 2D 模式建议 10–15 分钟）。奖励拍每 4–6 题一次；整课只放 1 次 Top3 领奖台；40 分钟课堂建议 2–3 个小局。（来源：https://blooketapp.com/blooket-game-modes-explained/ , https://blog.baamboozle.com/baamboozle-power-ups/ , https://gimkitinfo.com/gimkit-dont-look-down/ , https://content.wordwall.net/hc/en-us/articles/360015808837-How-to-create-a-Gameshow-quiz-activity）
- **组队规模与团队分口径**：2–4 队（Baamboozle 免费 4 队、Kahoot 免费 3 队）；同屏讨论 3–5 人/组；团队分取成员归一化后的平均分而非总和（Kahoot 官方口径），避免人数不均。若要强制人人参与，借鉴 Quizlet Live 把 2–4 个选项拆给不同成员、只有一人屏幕上是正确项；4 人队 12 题起、2 人队 8 题。（来源：https://mission.io/blog/kahoot-game-modes , https://uni-fied.com/blog/flip-kahoot-to-accuracy-mode , https://quizlet.com/blog/735 , https://blog.baamboozle.com/baamboozle-power-ups/）
- **排行榜与领奖台的可见性**：课堂默认不显示完整排名：仅 Top5 榜（带升降箭头）+ 结算 Top3 领奖台（3→2→1 每档 300ms 揭晓）；5 名外只显示本人分数/个人最好成绩；教师端可看完整榜与题目级错题率（Gimkit Reports 的 Question Breakdown）；配全班共同目标兜底（Gimkit All In、Kahoot Chill Art）。（来源：https://mission.io/blog/kahoot-game-modes , https://help.gimkit.com/en/article/host-a-live-game-g4n2cd/ , https://susy.mdpi.com/user/review/displayFile/66470640/bkTJ4pdR）
- **精力/能量经济（自主探索模式）**：初始 6 点（约 2 题缓冲）、答对 +3、答错 +0（不扣）、动作耗 0.5–1 点；低于 2 点触发 1 道补给题而不是失败。Gimkit Don't Look Down 最快通关约 40,000 能量（走捷径 ~30,000），归零不能动、错答不扣能量只浪费一次机会；主机可调 energy per question（2D balance 官方项）。（来源：https://gimkitinfo.com/gimkit-dont-look-down/ , https://help.gimkit.com/en/article/2d-game-balance-lo47qy/ , https://gimkit.wiki/wiki/Don%27t_Look_Down）
- **升级/商店模型（如采用）**：不建议做复杂经济；若做只保留 2 条升级线 3 档：Money/Question（L2 $10 约 $5/题、L3 $100）、Multiplier（L2 $50=1.5x、L3 $300=2x），连击奖励参照 Streak Bonus L2 $20=$3/连击；价格随余额动态上涨（Gimkit 道具 = 基础价 + 余额百分比：Shield $25+15%、Quadgrader $1,200+32%），防止前期囤积。（来源：https://gimkitjoin.uk/how-to-win-gimkit/ , https://gimkit.wiki/wiki/Tycoon）
- **错题重出权重（自研，非官方数值）**：第一遍遍历后进入加赛轮；抽签池权重：首次错 ×5、慢对 ×2、快对 ×1（第三方估算 Gimkit 约为错题 75%、慢对 35%、快对 15%，非官方）；每轮只重出 2–4 题，不改写首次 accuracy，仅自主探索/复习模式启用。（来源：https://help.gimkit.com/en/article/smart-repetition-ordsp8/ , https://www.makerstations.io/gimkit-smart-repetition/）

### 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换）

- **一局人数与队伍规模**：pass-and-play 支持 2–8 人；课堂团队 2–6 队，实践推荐 4 队 × 4 人；同屏同时触控按 2–4 人设计（DiamondTouch 为 4 人座）。超过 6 队时改用「两大组 + 组内轮流代表」或 all-play。4 人轮流的典型操作占比约 25%，故单回合要短；座位数少于班级时可采用「每轮轮换进出」（SIDES 的 5 人轮 4 座做法）。（来源：https://support.kahoot.com/hc/th/articles/4408679135891-%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%AA%E0%B8%9A%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%93-%E0%B8%97%E0%B8%B5%E0%B8%A1-%E0%B8%A7%E0%B8%B4%E0%B8%98%E0%B8%B5%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%80%E0%B8%A5-%E0%B8%99kahoot%E0%B9%80%E0%B8%9B-%E0%B8%99%E0%B8%81%E0%B8%A5%E0%B8%B8-%E0%B8%A1 , https://phaser.io/tutorials/game-mechanics/hot-seat , https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ase.70158 , https://hci.stanford.edu/cstr/reports/2006-05.pdf）
- **回合时长与单节多人时段**：回合 20–30 s（默认 25 s），到 0 自动轮转，主持人可「再给 10 s」一次；单人超时记「未答」不扣分，同一队连续 2 次超时才自动跳过。多人环节每段 10–15 分钟、不超过 20 分钟（参照 OTR 3–10 分钟块与 5×5 棋盘 40–45 分钟整场）。（来源：https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf , https://www.thegamecrafter.com/games/magma/download/C94D7D12-605A-11E3-996A-5E6F40E381E5 , https://ethernalis.com/compendium/systems/multiplayer , https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ase.70158）
- **抢答开始随机延迟（arm delay）**：从「准备」到「GO」的间隔随机 0–1000 ms（默认 500 ms，即视觉上约 1.0–1.5 s 一拍）；也可固定 1 s + 随机 0–500 ms。目的：防止选手提前约 0.15 s 预判出手。LAN 抢答器项目的做法是随机 1–4 s。（来源：https://www.ad.siemens.com.cn/club/bbs/PostStory.aspx?a_id=2009050&b_id=64&s_id=&num=8 , https://github.com/Raheel-Techz-Life/buzzer）
- **抢答反应时宽限**：GO 信号后 150 ms 内的按下不算抢跑（可配 0–200 ms；课堂默认 150 ms，竞赛模式可设 0 ms）；界面把反应时显示为 0.xxx s。依据：人类视觉反应约 150 ms。（来源：https://www.ad.siemens.com.cn/club/bbs/PostStory.aspx?a_id=2009050&b_id=64&s_id=&num=8 , http://aip.vse.cz/pdfs/aip/2026/01/07.pdf）
- **抢答/作答窗口**：题面读完后 5 s 内可抢答（超时本题作废）；抢到后 5 s 内作答；课堂宽松模式可把作答窗放宽到 10–15 s；与「时间到」同一刻的作答判给选手。（来源：https://www.pace-nsc.org/wp-content/uploads/2025/02/NSC-Gameplay-Rules-February-2025.pdf , https://www.dspace.mic.ul.ie/xmlui/bitstream/handle/10395/2305/Griffin%2c%20C.%20%282016%29%20Active%20student%20responding....pdf?isAllowed=y&sequence=2 , https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf）
- **抢跑与误按处置**：开始信号前（超过 150 ms 宽限）按下记「抢跑」：第一次警告并重置锁存、不扣分；同一题第二次则本题禁答。竞赛模式可选「答错即 −5 分（neg）」与「答错后锁存到主持人重置」；题面尚未出现实质信息前的误按可无罚取消。（来源：https://www.pace-nsc.org/wp-content/uploads/2025/02/NSC-Gameplay-Rules-February-2025.pdf , https://www.ad.siemens.com.cn/club/bbs/PostStory.aspx?a_id=2009050&b_id=64&s_id=&num=8 , https://github.com/Raheel-Techz-Life/buzzer）
- **轮换顺序（公平随机）**：用无放回 shuffle bag 生成顺序/抽组：每轮抽完再重洗；若新袋首项 = 上袋末项则与随机位置交换（消除 1/7=14.3% 的缝接重复）；一轮中不重洗；每轮轮换起点避免「上轮最后 = 下轮第一」；界面显示「还剩 X/Y」与「下一位」。（来源：https://phaser.io/tutorials/game-mechanics/shuffled-decks , https://github.com/devsoc-unsw/trainee-assassination-classroom-26t2/issues/23 , http://virt10.itu.chalmers.se/index.php?title=Varying_Turn_Orders&diff=cur&oldid=11194&printable=yes , https://patentimages.storage.googleapis.com/9a/8f/04/8c621822db90bb/US20070296145A1.pdf）
- **随机点名 / 点组（warm call）**：默认无放回；抽人前给 3–5 s 思考或 1–2 分钟同伴讨论；warm call 预告 1–2 s（「第 3 组准备」）+ 可退出；允许 1 次 pass；已答对者本轮出池；极端焦虑者进 do-not-call；不公开个人分；频率可设每节 1–15 次。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC8697661/ , https://ouci.dntb.gov.ua/en/works/7nNOpYb7/ , https://bronwynryriejones.com/cold-call-teacher-led-or-lottery/ , https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf）
- **无设备作答节拍**：提问 → 思考 3–5 s → 「3、2、1—亮牌」（每拍 1 s，可设 0.5–1.5 s）→ 全班同时亮（卡片/手指/小白板）→ 教师扫视 → 即时反馈 → 重复；每题 8–15 s；每分钟 3–5 题；5 分钟块需 15–25 题；每块 3–10 分钟；Classic 模式可关掉倒计时。（来源：https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf , https://kahoot.com/schools/unplugged-experiences/ , https://scholarworks.waldenu.edu/cgi/viewcontent.cgi?article=7622&context=dissertations , http://www.cde.state.co.us/coloradoliteracy/themagicisintheinstructiondelivery）
- **交接幕布与状态提示**：交接补间 420 ms Cubic.easeOut；交接期间锁输入；全屏遮罩 + 「轮到 P2 · 点击就绪」；当前玩家 scale 1.02 / alpha 1，下一位 0.82 / 0.72，等待 0.82 / 0.62，当前头像层级 10；无操作 30 s 给出「跳过本回合？」提示（默认不自动跳过）。（来源：https://phaser.io/tutorials/game-mechanics/hot-seat , https://ethernalis.com/compendium/systems/multiplayer）
- **多点触摸探测与追踪**：启动时读 navigator.maxTouchPoints（桌面 0、手机典型 5；>1 才开多点 UI）；同屏同时触控按 2–4 人设计；用 Map<pointerId> 记录活跃指针、只统计 pointerType==='touch'、pointerup / pointercancel 统一清理并记录峰值；不依赖事件顺序；touch-action:none 阻止浏览器手势；2 点硬件上第 3 指会触发 pointercancel。（来源：https://developer.mozilla.org/en-US/docs/Web/API/Navigator/maxTouchPoints , https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction , https://learn.microsoft.com/zh-cn/previous-versions/windows/internet-explorer/ie-developer/dev-guides/hh673557(v=vs.85) , https://chromium.googlesource.com/chromium/src/+/114006d9c7f2539feac21fd7eba44f29d7b437e1 , https://github.com/InBrowserApp/InBrowserApp/issues/2057 , https://w3c.github.io/pointerevents/?publishDate=2024-11-26&specStatus=FPWD）
- **协作手势数量与门槛**：只做 1–3 个全员动作（开始 / 提交 / 进入下一关）；用 800–1200 ms 全体长按 + 进度环（每人 1 块），而不是瞬间同时命中；避免肌肤接触类手势；误触发率目标 <1%；为不支持多点的设备提供 Space / Enter 降级。（来源：https://hci.stanford.edu/cstr/reports/2006-05.pdf , https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction）
- **投影 / 大屏可读性**：最小字高 ≈ 观看距离 ÷ 200（每 2 m 至少 1 cm）；最远视距 = 画面高度 × 6（大字）/ ×5（普通）/ ×4（小字表格）；86 寸 ×6 ≈ 6.4 m，65 寸 ≈ 4.9 m；最近排 ≥ 1.7× 画面高度（86 寸 ≈ 1.9 m）。1920×1080 画布：正文 ≥ 40 px（约 3.7% 画面高）、次要标签 ≥ 28 px、队伍名/分数/倒计时 ≥ 48 px；对比度 ≥ 7:1；中文笔画类再大一档（20 pt ≈ 5.3× 画面高度）；24 pt 在 75 寸约 8.5 mm、可读 7 m、8 m 后正确率明显下降。（来源：https://displaynd.de/Ratgeber/Displaygroesse-und-Betrachtungsabstand , https://www.cesi.cn/uploads/soft/170410/1-1F410153915.pdf , https://www.benq.com/zh-tw/education/edtech-blog/classroom-display-size-guide.html , https://iqboard.net/zh-CN/best-display-size-for-front-of-classroom-visibility/ , http://www.moe.gov.cn/srcsite/A16/s3342/202601/W020260107510856463141.pdf）
- **分屏与座位色**：只在 2 人对战时竖向等面积分屏（每侧 ≥ 45% 宽度，中线分隔并标注方向）；3 人以上改共享舞台 + 角落座位卡；座位色固定 P1 红 / P2 蓝 / P3 黄 / P4 绿（可扩 P5 紫、P6 橙）+ 编号 + 图标 + 队名；特效强度随座位数降低（2 人 ×0.8，4 人 ×0.5）。（来源：https://conference.imp.fu-berlin.de/eurocg18/download/paper_34.pdf , https://github.com/zombico/mojulo/blob/main/docs/local-multiplayer-principles.md , https://patentimages.storage.googleapis.com/ce/43/d1/903ff4a7d9ea52/US9433860.pdf , https://hci.stanford.edu/cstr/reports/2006-05.pdf）
- **抢答键位与输入映射**：2 人默认 A / L；3 人 A / S / L 或 1 / 2 / 3；4 人左手区 A S D F、右手区 J K L ;，也可全用 1–8；支持「任意键抢答」与主持人自定义重映射；忽略 event.repeat；keydown 里 preventDefault 防空格翻页/滚动；按 event.timeStamp 计时；外接 USB 大按钮等同 Enter；多把键盘需 QKeyMapper 之类按设备过滤（最多 10 把键盘）。（来源：https://gameshowforum.org/index.php?action=printpage;topic=36430.0 , https://littlebirdelectronics.com.au/products/big-game-button-with-enclosure-100mm-usb-c , https://github.com/Zalafina/QKeyMapper , https://github.com/Raheel-Techz-Life/buzzer , https://github.com/pixijs/pixijs-skills/blob/83760c6f53462ca9cecd68055041f5a8c94758ce/skills/pixijs-events/SKILL.md）
- **团队计分、下注与奖励**：公共屏只显示团队总分与「本轮 +N」；个人分只私下显示或不显示；下注题每题最高押当前分的 20%，让落后队在最后 1–2 题有翻盘；不绑课程成绩、不给额外学分；小奖品或荣誉即可；结算展示班级总正确率与各队分布，不排个人名次。（来源：https://academic.oup.com/immunohorizons/article/10/8/vlag042/8761116 , https://pubmed.ncbi.nlm.nih.gov/30984827/ , https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ase.70158 , https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/behavioral-interventions-practice-guide_v3a_508a.pdf）
- **主持人快捷键**：Enter=判对、Backspace=判错、Space/→=下一题、1–6=选队、R=重置抢答锁存、P=暂停计时、F=全屏、Esc=退出；屏幕上常驻半透明「主持键位卡」（可关）；与现有 Space/方向键翻页冲突时抢答/判分优先，文本输入框聚焦时让出键盘。（来源：https://gameshowforum.org/index.php?action=printpage;topic=36430.0 , https://github.com/Zalafina/QKeyMapper）
- **队伍/多人音效提示（设计建议，待第 09 轮补实验来源）**：锁存确认 ≤120 ms；GO/轮次提示 ≤300 ms；正确/错误 ≤400 ms；倒计时最后 5 s 每秒 1 次滴答；领奖台 1.2–1.8 s；6 个队伍各用一个可辨音高（C5/D5/E5/G5/A5/C6）区分；同屏最多 3 层音效叠加；默认总音量 60%，提供「安静模式」只保留节奏音与倒计时。

### 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制）

- **队伍规模与队数**：单次课堂游戏默认 4 人/队（对齐 Kagan 4 人组、Quizlet Live 3–4 人、STAD 4–5 人）；低年级或短活动用 2 人配对；整班 4–6 队（每队一个颜色/动物名）。若做长期团队可参考 TBL 5–7 人，但须配套个人准备测验与同伴评价。>40 人的班可拆成 6 人『大组 = 两个 3 人小组』，组长轮值。（来源：https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/ , https://quizlet.com/blog/735 , https://files.eric.ed.gov/fulltext/ED260023.pdf）
- **个人先答 → 讨论 → 二答 的触发阈值**：用 PI 五步：个人首答不可见他人 → 首答正确率在 30–85% 区间 → 给 5–15 秒（默认 8s）组内讨论 → 团队二答 → 教师讲解。首答 ≥85% 直接确认讲解、跳过讨论；≤30% 直接讲解（避免瞎讨论）。参照第 01 轮 80–85% 成功率经验值与 Rosenberg 35–70% 的讨论增益窗口。（来源：https://pmc.ncbi.nlm.nih.gov/articles/PMC13356240/ , https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/）
- **团队讨论/提交时间窗**：共享设备每题讨论窗默认 5s（Kahoot 共享设备为 5s），概念题 8–15s，难题 20s；个人设备 5–20s 随题计时。短于 5s 讨论不成立，超过 20s 对投影课堂节奏太慢。（来源：https://support.kahoot.com/hc/zh-tw/articles/4408679135891-%E5%9C%98%E9%9A%8A%E7%B6%93%E9%A9%97-%E5%A6%82%E4%BD%95%E5%9C%A8%E7%BE%A4%E9%AB%94%E4%B8%AD%E7%8E%A9-kahoot）
- **轮流操作与传递设备节奏**：每回合仅 1 人可操作，单回合 10–20s（默认 15s）；交接动画 0.4–0.6s + 3-2-1 倒数 0.8s；显示『轮到 3 号』大号提示与进度环。每 2 回合或每 4 分钟轮换一次角色卡，确保一局内每人至少操作 2 次、担任过 2 种角色。（来源：https://www.kaganonline.com/free_articles/dr_spencer_kagan/468/ , https://curriculum.learnalberta.ca/cdn/assets/public/ee7d59a1-16e2-581c-bf0b-e282c964be39/gr7_9implementation.pdf）
- **角色卡集合与轮换**：4 人队默认 4 角色：主持人 Facilitator、记录员 Recorder、汇报员 Reporter、计时员 Timekeeper；6 人队追加 检查员 Checker 与 鼓励员 Encourager。低年级用图标 + 一句话职责。角色卡可打印（A4 6 张），每轮轮换、禁止固定。（来源：https://curriculum.learnalberta.ca/cdn/assets/public/ee7d59a1-16e2-581c-bf0b-e282c964be39/gr7_9implementation.pdf , https://ncca.ie/media/1147/workingwithothers_april2015.pdf , https://epale.ec.europa.eu/system/files/2022-08/GroupworkRoles_WorksheetDIVE_2022_EN.pdf）
- **失败与容错规则（不归零）**：每队 3 点『护盾/生命』，答错扣 1 点、停顿 ≤1.2s 后回到当前题；护盾耗尽进入『复活题』（答对返还 1 点）。不对全队归零、不扣掉已得进度；若必须惩罚，按扣当前进度 20% 而非 100%。（来源：https://quizlet.com/blog/735 , https://gameindustrylibrary.com/documents/fostering-social-interaction-through-game-design-a-case-study-of-it-takes-two-and-overcooked-2）
- **团队轮分数构成（公平型配方）**：团队轮得分 = 0.60 × 正确率 + 0.25 × 进步分（个人相对自身基线的提升，STAD 式）+ 0.15 × 互助分（讲解/纠错/助攻次数，封顶 20）。个人进步分按『比上一轮或基线高几个档』折算 0–100，让弱生也能为队贡献。（来源：https://files.eric.ed.gov/fulltext/ED260023.pdf , https://celt.muohio.edu/ojs/index.php/JECT/article/download/466/432）
- **同伴评价与贡献权重**：若使用同伴评价：只占个人最终分 ≤20–25%；调整系数 = 个人被评均分 / 队均分，上限 1.05（JOSOTL 做法）或 IWF 示例 0.75×70 + 0.25×70×1.2；同伴评分标准差 ≥10 视为异常需复核。禁止让同伴评价直接决定『搭便车惩罚分』。（来源：https://scholarworks.iu.edu/journals/index.php/josotl/article/download/3269/3622 , https://www.tandfonline.com/doi/full/10.1080/03075079.2025.2465687 , https://www.lifescied.org/doi/full/10.1187/cbe.23-01-0011）
- **分组算法：分层随机**：按前测或上一轮正确率/自评排成 3 层（高/中/低），每层抽签依次填入各队，保证每队每层各 1 人（4 人队可 1 高 2 中 1 低）；分队后显示每队基线差（目标 <10%），允许『再洗』≤3 次；可选『不打散好友』开关。纯随机分组仅作兜底。（来源：https://ieeexplore.ieee.org/document/11398807 , https://ec.europa.eu/programmes/erasmus-plus/project-result-content/b2bfd3c2-f9fb-49b3-b973-d931d4a9891c/R1_Pedagogical_KIT.pdf）
- **组间竞争与共斗的默认配置**：课堂默认关闭公开排名（承接第 01 轮）；默认模式为『组间温和竞争（只显示相对进度条）+ 整班共斗条（达标线随机 80/85/90%）』。如需榜单，只显示前 3 名或 ±1 名近邻，不显示末位；班级 <12 人建议直接共斗。（来源：https://www.sciencedirect.com/science/article/pii/S1041608026000993 , https://link.springer.com/article/10.1007/s11423-023-10337-7 , https://link.springer.com/article/10.1007/s10648-025-10108-1）
- **整班共斗目标与全员奖励**：全班共斗条目标 = 全班平均正确率 80%（80/85/90% 随机）；达标后全员得星/徽章/解锁动画。参考数据：全班平均奖励使作业完成率 61%→94%、正确率 51%→88%；标准与奖励未知随机抽取以保持新鲜。（来源：https://www.fachportal-paedagogik.de/en/literatur/vollanzeige.html?BoolSelect_4=AND&FId=eric_ej1335351&bool4=and , https://www.tandfonline.com/eprint/VZHRVUX4EGCWEBBJN3KG/full?target=10.1080/1045988X.2019.1678008）
- **个人贡献可见性**：每次贡献给 ≤100ms 的小反馈 + 计数徽章（讲解 +2、助攻 +1、纠错 +1、轮值角色 +1）；计数只对『本队可见』与『教师端』显示，不显示个人排名；结算页只给『本局三大高光时刻』而非分数表。（来源：https://quizlet.com/blog/735 , https://www.lifescied.org/doi/full/10.1187/cbe.23-01-0011）
- **投影可读性与单屏共享**：教室后排 8m 可读：队伍色块 ≥160×160px、队名 ≥48px、倒计时数字 ≥96px、当前操作者头像/编号 ≥72px；4 色色盲友好（蓝/橙/绿/紫，避免红绿成对）；同屏 2–6 队。共享显示研究：视觉焦点 2.46 人 vs 1:1 的 0.80 人。（来源：http://l3d.cs.colorado.edu/l3d/calendar/ay2006-2007/attachments/2007.02.14-liu.pdf , https://www.duo.uio.no/bitstream/handle/10852/59802/Doktoravhandling-Baltzersen.pdf）
- **单机离线模式的容量上限**：离线导出：2–6 队 × 2–6 人（最多 36 人）的『全班分组台』；单队模式 2–4 人。共享设备时一队一屏；一人一机场景需另行评估同步方案，离线版默认不依赖。（来源：https://support.kahoot.com/hc/zh-tw/articles/4408679135891-%E5%9C%98%E9%9A%8A%E7%B6%93%E9%A9%97-%E5%A6%82%E4%BD%95%E5%9C%A8%E7%BE%A4%E9%AB%94%E4%B8%AD%E7%8E%A9-kahoot , https://www.codeyoung.com/blog/kahoot-blooket-wayground-gimkit-compared）

## 五、常见设计陷阱

- **用一个短默认时限（如 20 秒）套所有题**：快题来不及读、难题逼出乱猜，学生把“跳过难题”当策略，数据也随之失真。必须按题型/难度分级，并允许“不限时”。
- **用正计时（elapsed）当主计时显示**：2022 年 KCI 实验显示正计时在困难题上准确率显著低于对照与倒数，并增加认知负荷。课堂应默认剩余时间；正计时只作为“思考计时”，不变色不报警。
- **点选即反馈（instant 揭晓）**：先作答的同学颜色会泄露答案，悬念消失，后作答者不再独立思考。必须改成“中性锁定态 + 老师/计时触发揭晓”。当前 11 套课件模板共 72 个 quizChoice 全部是 checkMode:'instant'，这是最需要优先改的一点。
- **把节奏写死成固定延迟（如每题强制 6 秒后才出选项）**：Brom 等 2026（N=13,060）显示系统强制暂停带来烦躁与流失，短暂停顿只有在学生真的先尝试回忆时才有价值。节奏应交给教师（揭晓按钮）或学生（自定节奏）。
- **公开全榜 + 实名 + 速度榜**：40 人班级里中位学生只看到差距，后排学生焦虑；为冲前五名会乱猜（ICOTS10）。且 Kloc 等（2024）显示驱动效果的是表现反馈而不是社会比较。应默认关闭，开启时只展示前 3/前 5 + 本人名次或邻域 ±2。
- **随机点名变成公开处刑**：先点名再提问、没有等待时间、没有跳过机制、重复抽中同一人，都会制造焦虑。且导出 HTML 若内嵌真实姓名，文件转发即泄露学生信息，必须默认用代号/学号并要求二次确认。
- **把“你懂了吗”的 thumbs 当作理解证据**：这是自我报告，通常虚高，学生还会互相瞟。应改成外显任务：“判断这个解法对不对”“用手指比出正确选项”“小白板写出推理”，再进入揭晓。
- **只在自己电脑上看效果，忽略教室后排投影**：模板正文 15–26px、题目 20–34px 在 100 英寸屏最远 7.5m 处无法舒适阅读；浅灰字、纯红/纯绿配对在投影上会变淡或不可分辨。需要字号/对比度/投影距离自检。
- **把鼓掌、贴纸、彩带用在每一次正确上**：快速习惯化后又吵又廉价，还可能削弱内在动机（公开奖励反作用）。应只留给里程碑与全班的进步，并配合“全班一起鼓掌 3 秒”的物理动作，因为屏幕 emoji 鼓掌对社交连接的证据更弱。
- **整堂课都是计时竞赛，没有非竞技的思考段落**：单次游戏活动建议 ≤5 分钟（练习 ≤10 分钟）；连续抢答会让慢思考者退出。必须保留不限时、可互述、可求助的段落，并遵循每 10–15 分钟一次的互动节奏，而不是全程高压。
- **把排行榜当成单一开关，忽略设计维度**：绝对/相对、公开/匿名、范围/周期、分组、可退出、是否与奖励绑定，每个维度都会改变效果。JCAL 2024 明确指出尚无研究直接比较绝对/相对/Top-N；不要用“排行榜有用/没用”的结论指导设计，也不要因为 Duolingo 成功就照搬。
- **公开绝对个人排名 + 真实姓名 + 全班/家长可见**：Tran 2026：公开榜使低水平学生写作焦虑 ηp²=.438、条件×水平交互 .174、心理抗拒交互 .138；Bai 等：低名次学生压力与匿名偏好；ClassDojo：44% 负面学生体验（羞耻/尴尬）、40% 竞争/嫉妒/霸凌；班级优化大师 2023 年取消全部排名。投影大屏与家长可见会放大羞耻与标签。
- **只显示前 3 名，或只显示自己的名次/分数**：Top 3 让中下游失去参照；JCAL 2024 综述中只显示“70/180”这类自己名次/分数的干预常出现零效果；应显示“自己附近 ±2”的相对窗口与团队/分段，同时隐藏末位，而不是只给一个孤立名次。
- **把排名与评优、实物奖励、付费查看、家长推送绑定**：Deci 等 1999：有形/预期奖励 d=−0.28 至 −0.40；Hanus & Fox 2015：16 周后动机与期末成绩下降；班级优化大师 39.9 元/年看排名、与评优挂钩触发政策与舆情；ClassDojo 家长推送放大焦虑；检索摘要中的 2025 职前教师分析有 32% 提到家长过度介入、27% 提到削弱内在动机。
- **用扣分/生命值作为主要失败驱动**：Punja & Tomar 2026：偷金币机制使 95% 队伍净分为负、仅 7.5% 优秀，答题正确率却不低；损失框架虽可 +10.71% vs +4.65% 知识增益，但体验更差；连续 3 次失败会提高挫败；生命值不能成为内容闸门，也不能在投影上公开扣分。
- **把“差一点”做成淘汰/垫底恐吓或虚假近失**：StepsApp 红区利用淘汰焦虑与近失，参与强但压力大；课堂应只做“距个人最佳/下一段位差 1 题”，不做“差一点出局/垫底/最后一名”，不伪造近失；高焦虑学生可能被推向放弃或赶任务。
- **按能力永久分组、公开段位/标签**：BFLPE 表明同等能力者在高能力群体中学术自我概念更低；能力分组不会消除比较，高能力组内部仍有底部；公开“低组/慢班/学困生”标签会造成刻板印象威胁。分组必须临时、私密、可轮换、无标签，且不可与评优挂钩。
- **照搬 Duolingo 的联赛/全球榜，或把匿名当万能药**：Duolingo +17% 是单一高管复盘、以可刷的学习时间计；二手证据提到顶端 coasting、底端刷分后退出；离线课堂没有匹配/赛季系统，不能假装有“全班/全球榜”。匿名能降低威胁，但会削弱责任、同伴学习与教师反馈；前 3 名可 opt-in 实名，教师端私密可见。
- **忽略年龄、文化与身份显著性，一套默认走天下**：8 岁以后社会比较用于自我评价的比例随年龄上升；东亚样本更重面子，中国学生更可能隐藏努力保持竞争位次；女生理科、低 SES、慢班、神经多样性学生易受刻板印象威胁（Nguyen & Ryan 2008，\|d\|=.26；困难测验 .36–.43）。学段与文化默认必须分开，且永远不公开末位。
- **只做排名，不做信息性反馈**：Deci 等 1999：正向反馈提升自由选择行为 d=+0.33、自评兴趣 d=+0.31；排名本身是控制性外部事件，没有“为什么错/下一步”的排名只是分数比较。应把 PB、掌握度、下一步建议放在首位，排名放在可选层。
- **把多设备联网当默认：一断网、被防火墙拦或浏览器限制就冷场**：MDN 指出 BroadcastChannel 仅同源、file:// 下 localStorage 行为未定义且可能抛 SecurityError；WebSocket API 不自动重连；校园网/防火墙常拦非标准端口；WebRTC 还需信令服务器。缓解：单机大屏是完整主路径；多端仅 Electron 主机、用同源 HTTP 提供页面（不要从 file:// 直连 ws://）、3 秒失败回退、状态可恢复；开赛前等 ≥50% 加入但不强制等待。
- **把个人排行榜、负分、跨课累计与家长端带进课堂（政策与心理双重红线）**：珠海市教育局明确不得用教育 APP 公布学生成绩排名、不得与学分/成绩/评优挂钩；班级优化大师因公开排名、扣分与 39.9 元/年看排名被批，2023-06-06 取消排名服务；约 60% 学生报告随机点名会增加焦虑。缓解：默认小组榜、匿名、top3、不显示末位、无负分、会话级、一键隐藏、不设家长端。
- **「团队」只是把个人分相加：没有讨论与角色，强学生包揽、弱学生搭便车**：合作学习要求积极互依与个体问责；TGT 的团队分是成员赛分之和÷人数（平均），并在能力匹配的桌上比赛；Gimkit Team Mode 共享一个账户，必须讨论「谁买升级、谁刷题」。缓解：单设备默认每队只提交一个队级答案、必须先讨论 30–60 秒、组内设记录员/发言人/计时员/操作员、抽发言人而非固定代表；多端用成员平均分；不要用「相加」。
- **抢答 + 倒计时变成焦虑制造机，促使学生追求快而不是想清楚**：约 60% 学生对随机点名报告焦虑；高利害计分下感知压力更高；Kahoot Accuracy 模式与 Baamboozle Classic Jr 低刺激档说明产品也在提供低压力选项。缓解：默认提供无计时/准确度模式；主体环节用正计时或自我挑战，仅热身高刺激用 20–30 秒倒计时；读题缓冲 0.3–0.5 秒不计时；教师可暂停/+10 秒；答错不扣分可重试；醒目提示「速度只影响游戏分，不影响正确率」。
- **随机点名做成「抓人」：无讨论、无跳过、抽个人、答错被起哄**：Waugh & Andrews 的 6 个关键要素里就有「先同伴讨论」「抽小组」「以我们组认为汇报」「表扬努力」；免抽名单与跳过选项能保护极端焦虑学生。缓解：开场说明规则；默认抽组、无放回、可跳过 1 次、先讨论 30–60 秒、只显示代号/组名；教师话术用「请你们组说说理由」；绝不当场评价个人。
- **重复计分与刷分：「再做一次」重复拿分、教师误点、刷新恢复重放、多选部分正确口径混乱**：现有 quiz/fillBlank/sortable/matching 的「再做一次」会重置状态并重置变量；多选有「部分正确」；教师手动判定容易连点。缓解：reportAttempt 带 attemptNo 与 retry，会话用 nodeId#attemptNo 幂等去重；默认 retryPolicy='firstOnly'（若启用第 05 轮衰减则 100/70/40/0）；每题设上限；教师判定走同一 award 并可撤销（栈 20 步）；多端答案一次提交锁定；刷新从 sessionStorage 恢复快照而不是重放事件；可借鉴课堂运动会「快照含已判分标记」。
- **排行榜频繁换位与大特效遮题、眩晕，低端机掉帧**：若每得一次分就重排并撒花，题目被遮挡、文本被抢注意力；第 02/04 轮已确定「单屏同时动画 ≤2」「大庆祝只给稀有事件」「prefers-reduced-motion 降级」。缓解：只在揭晓后重排一次（FLIP 250–400ms）；分数 count-up 600ms；换位不播大音效；彩带只在夺冠/全班答对等稀有节点，1.0–1.5 秒且可跳过；reduced-motion 下只淡入；颜色+emoji/形状+文字三重编码。
- **参数太多、默认值不友好：教师 3 分钟备不好一节课**：国内课堂观察指出教师倾向改现成资源、「要 3 分钟可用，不要 10 个参数可调」；希沃课堂活动平均 3 分钟制作一份。缓解：项目设置只露 5 个一键预设（关闭/全班合作/团队轮流/团队抢答/个人挑战·准确度），高级参数折叠；所有默认值可直接开课（4 队、20 秒、1000 分、top3、匿名）；模板自带元信息说明「建议玩法/题数/时长」。
- **多端泄题与消息伪造：客户端提前拿到正确选项、伪造高分**：多端答题器只应收到题面与选项 id，不包含 correct 字段；判分在主机完成；房间码 + 会话 token 校验；消息 schema 校验、限速（≤10 条/秒）、昵称清洗、超长拒绝。缓解：v1 只支持 quizChoice；答案提交后锁定；主机不信任客户端上报分数。
- **把速度权重大范围套在所有题型上，逼出「快猜」并挤压分析题**：Kahoot 经典模式下 2s 答对比 8s 答对高约 30%；研究显示限时会把分析类题的认知资源挤到读秒上（Quizizz 分析题平均 47.3s，Kahoot 上限 30s；分析题提升 23.4% vs 14.3%）。对策：speedWeight 默认 0，仅记忆题启用；高阶题给 45–60s 或无限时；提供 Accuracy 式预设。
- **随机惩罚与互相偷分带来挫败、不公平感，甚至让一局努力清零**：Baamboozle 的 Eraser（自己清零）、Virus（全部清零）、Banana（掉到末位），以及 Gold Quest 的 Swap（与人换分）、Dragon（扣 10–25%）都可能让领先者瞬间归零；研究把排行榜列为表现下降最常见诱因、把焦虑与嫉妒与公开对比关联。对策：随机只做加法；负向事件默认关闭或只作用于表现分且 ≤ 本题基础分 20%；偷分只对 NPC/小队，不对具体学生。
- **只加动效不加「答后选择」，学生仍会觉得是 PPT**：竞答产品的游戏感来自每题的兑换拍（选宝箱、买升级、用道具、看榜位变化），而不是把题目换成飞入动画。Wordwall 的模板切换、Blooket 的模式外壳都改变了「答对之后发生什么」。对策：帧演工坊每个答题回合后必须有 ≤600ms 的可见资源变化或一次选择，否则排期再华丽也不够。
- **公开完整排行榜让后段学生提前放弃**：Hanus & Fox 16 周研究显示排行榜+徽章班级的动机与期末成绩下降；Toda 等指出表现下降是最常报告负效应、排行榜是最常见诱因。对策：沿用第 01 轮「课堂默认不公开排名」；只放前 5 榜与 Top3 领奖台；5 名外只看本人分数与个人最好成绩；用全班共同目标（Gimkit All In、Kahoot Chill Art、班级正确率解锁彩蛋）兜底。
- **道具/升级权重过大，游戏分盖过知识目标**：Gimkit 攻略提到多数失败是提前买 powerup 而不买升级（道具会拉大差距）；Quizizz 官方把游戏分与 accuracy 分轨正是为了避免这一点。对策：道具只影响表现分；星级、掌握度、导出报告只读学习分；题目正确应占总分 ≥75–80%；「测评/考试」预设一键关闭道具与随机奖励。
- **自定步调与同步主持混用会同时丢掉课堂能量与学习深度**：Zatserkovnyi 2025 与多份综述显示：同步限时提升短期唤醒但增加外在负荷、伤害慢速处理者；自定步调降低焦虑、利于反思但课堂气氛偏冷。对策：用 pacing 字段显式二选一——投影课堂用 host（统一倒计时 + 已答人数 + 答案分布 + Top5），自主探索用 self（不限时 + 个人进度 + 能量条 + 错题重出）；同一份内容导出两个预设。
- **把「错题重出」当成间隔重复**：Gimkit 官方说明 Smart Repetition 只在本局内循环、按学生独立、不跨会话；第三方也提醒它并非真正间隔重复。对策：帧演工坊只在本课/本局内做错题加赛轮；跨课记忆需要本地保存错题记录（localStorage/导出报告），不要宣称「已做间隔重复」。
- **团队分用总和或队伍人数不等，导致不公平**：Kahoot 官方团队分取成员平均分而非总和，避免多一人就赢；Quizlet Live 要求 4 人起、4 人队 12 题（2 人队 8 题）；Baamboozle 免费 4 队、24 题。对策：帧演工坊的团队分用成员归一化后的平均分；固定 2–4 队、每队相等或尽量接近的人数；单局 12–24 题。
- **抢答把课堂变成「最快者游戏」**：Kahoot 教师版无设备指南明确说不要用「知道就举手」——它只会让最快的学生得到机会；机器人抢答研究也指出竞争抢答会提高紧张与唤醒，尤其在可能答错时。若课堂只有抢答入口，慢思考、内向与低自信学生会退出。对策：先全员思考/同伴讨论（3–5 s 或 1–2 min）再抢答；同时提供 all-play 团队作答、无设备亮牌与 pass；答错不淘汰，改为再试/复活。
- **回合制等待与「霸占回合」**：4 人轮流时每人约 25% 的时间在操作；SIDES 的 Group 2 因一名玩家拒绝交回合，让「电脑强制规则」的评价两极；无规则时还会出现抢手、动别人棋子。对策：给回合上限（20–30 s）到点自动结束并可续时 1 次；强制回合按钮 + 顺时针；允许 pass；把「自由 / 人工裁判 / 电脑强制」做成三档可配；回合外加任务（预测、给对方出题、记录）。
- **冷点名焦虑与「抽签≠公平」**：约 60% 学生报告随机点名增加焦虑；NSF 研究提醒：只按名单抽可能把边缘化学生框在低认知任务上（如只回应高地位同伴的观点）。对策：warm call 预告 1–2 s + 可退出；先同伴讨论；以小组集体口吻回答；允许 pass；不放回并显示已抽过；设 do-not-call 名单；不公开个人分。
- **预分组、公开个人分与把加分绑成绩**：学生强烈反对预分组（1.89/7）与给赢家额外学分（2.97/7）；第 01 轮已定「课堂默认不公开排名」，多人玩法必须沿用：公开团队总分可以，公开个人名次/倒数不行；不要因为游戏给成绩或评优。自愿组队、允许单独作答或旁观更受欢迎。
- **交接时的误触与私密信息泄露**：交接窗口里的一次随手点击会花掉下一位的操作机会；隐藏信息（下一位的题/秘密下注/角色牌）会在换人时提前露底。必须全屏遮罩 + 「点击就绪」+ 交接期间锁输入 + 单一输入源；有隐私时加「Pass device to P2 — Click Ready」式闸门（Phaser 教程做法）。
- **分屏 + 小字号：后排根本看不清**：3 人以上分屏每个视口过小（任天堂专利指出四等分让每人画面太小）；投影后排按 DISCAS 需要最小字高 ≈ 距离/200，86 寸在 6.4 m 处需约 3.2 cm 字高（约 3% 画面高）；中文笔画类更严。对策：只做 2 人竖分；3 人以上用共享舞台 + 角落座位卡；队名/分数/倒计时 ≥48 px；先按教室实际最远排做一次可读性测试。
- **多点触摸的实现坑**：maxTouchPoints 只是上限（桌面 0、手机典型 5）；第 3 指在 2 点硬件上会触发 pointercancel；不清理 pointerId 会「粘手」；PixiJS v8 的 pointermove 仅在对象上触发，拖拽需 globalpointermove；pointerId 可回收、不要依赖顺序；浏览器滚动/缩放会抢手势。对策：Map<pointerId> + pointerup/cancel 统一清理；touch-action:none；eventMode 只给必要节点；不支持多点时自动降级为鼠标/键盘。
- **键盘做抢答器的系统级坑**：空格/方向键已被现有运行时用于翻页；keydown 不忽略 event.repeat 会一次长按多次触发；多键无冲/鬼键、IME、浏览器快捷键、多把键盘无法区分；USB 大按钮直接发 Enter，可能触发聚焦按钮。对策：键位可重映射；keydown 里 preventDefault；忽略重复事件；用 event.timeStamp 计时；支持「任意键抢答」；给主持人打印键位卡；全屏锁定；多键盘需 QKeyMapper 之类按设备过滤。
- **把课堂游戏当成绩工具、时间失控**：游戏化不能挽救差教学；形成性成绩与讲授无显著差异（61.7% vs 63.8%）；5×5 棋盘 + 决赛约 40–45 分钟，活跃竞争者常 <20 人。若没有 10–15 分钟一段的节奏与每题解释，会变成热闹而无效。对策：每轮 10–15 分钟封顶；每题后必做 1–2 句归因；题目与测验分开；把团队玩法绑定到知识目标。
- **抢答预判与并列争议**：固定间隔的灯号会被预判（约提前 0.15 s 出手）；并列时若无「单赢/全判/重抢」规则会引发争执；抢跑若直接判负会打击参与积极性。对策：随机 arm delay 0–1000 ms；150 ms 宽限可配；第一版抢答只做「警告 + 重置」不做处罚；并列规提供设置项；反应时以 ms 上屏（0.4xx s）。
- **协作手势的误触发与尴尬**：CollabDraw 中 7 组有 2 组发生全员手势误触发；肌肤接触类手势（牵手）让同事尴尬；高频动作要求协作会被嫌繁琐。对策：只在开始/提交/退出这类时刻使用；用 800–1200 ms 全员长按 + 进度环代替瞬间同时命中；为鼠标/键盘环境提供替代确认。
- **「全队清零」的连坐惩罚制造甩锅与内耗**：Quizlet Live 任意一人答错就全队进度归零，学生反馈是 brutal，会责怪答错的同学。课堂团队模式不要默认归零：用 3 点护盾、答错扣分不清零、复活题替代；并记录「谁救了场」而非「谁害了队」。
- **只有共享分数条、没有个人责任 → 搭便车 + 强者包办**：Johnson & Johnson 的五要素把「个人责任」列为必要条件；Slavin 综述（检索摘要）显示「只有小组学习、没有小组奖励」没有正效果。缺少每人必须出手的结构（轮值主控、编号抽答、信息拆分），团队模式就会退化成一人操作、其他人围观。
- **公开绝对排行榜伤害输队与低分学生**：Papadopoulos 等 2024（检索摘要）：游戏化输队表现更差、信心更低、投入更少；赢队只与非游戏化对照持平。2023 ETR&D 元分析显示公开绝对榜威胁胜任感，建议相对榜。默认关闭排名，只显示相对进度条与全班共斗条。
- **纯随机分组造成实力失衡与公平感受损**：Kagan 把「队里没有强手 / 强弱分配不均」列为纯随机分组的风险；Bergtold & Shanoyan 2024 也指出随机分配结果不稳定（检索摘要）。应分层随机（高/中/低层内抽签），显示每队基线差、允许教师微调；同时保留青「不打散好友」开关避免社交伤害。
- **随机抽人回答会放大焦虑，尤其对害羞或学困学生**：Sonntag（LTH 2025，检索摘要）的实验发现随机抽组展示增加压力，最终停用；学生更偏好预先排好的时段。改成「个人先私下写 → 组内共识 → 抽号（不点名）→ 可向队友求助一次」，并把编号提前公布给学生。
- **信息不对称做成「一人打、一人念手册」的假合作**：KTANE 的常见批评是专家反馈弱、成就感低，容易沦为「读手册工具人」；若一人能单挑或另一人无信息可做判断，协作是假的。每方都要有「筛选/判断」任务（不是纯转述），并保证每条必需线索至少在一个人视野内。
- **同伴互评被友情/互投操纵，并误伤「学得慢但努力」的学生**：CBE—Life Sciences Education 2024（检索摘要）：学生会把学困者（strugglers）、偷懒者（loafers）与搭便车者混为一谈，惩罚性互评可能伤到努力者；Studies in Higher Education 2025 估计 3–9% 的配对存在互投风险；Duzhin 指出带自评的方案易通胀。互评只占最终分 ≤20–25%，调整系数封顶 1.05，异常需复核；不让互评成为惩罚工具。
- **过强时间压力 + 对称角色 → 高唤醒 + 指责（Overcooked 效应）**：FDG 2026 指出 Overcooked! 2 中一次个人失误导致全队失败会频繁引发 blame/frustration。课堂版应让失败可弥补、可重试，计时可延长/关闭（参考无障碍 guideline 的限时可延长/关闭）。
- **角色固定不变会强化地位等级**：EPALE / DIVE 提醒：未经反思的角色分配会强化原有的地位差异，必须轮换并解释原因。角色卡应每 2 回合或每 4 分钟轮换一次，并在一局内保证每人至少体验 2 种角色。
- **团队模式依赖账号、网络或学生手机，在真实课堂用不起来**：Kahoot、Quizlet 等需要在线账号与每人/每队设备；不少学校只有一个投影 + 讲台电脑。离线 HTML 课件必须能「零依赖」运行：单屏投影 + 轮流主控 + 可打印角色卡/线索卡/记分表。

## 六、对本项目的落地建议

### 高优先级建议（按落点）

| 落点 | 建议 | 所属方向 |
| --- | --- | --- |
| 运行时 | 升级 TimerNode 为“课堂倒计时”：新增预设枚举 10/20/30/60/90/120/不限时（默认 30 秒），加环形进度 + 临界区（最后 25%，不早于 5 秒）变琥珀、最后 3 秒变红并 1Hz 脉动、最后 5 秒滴答音（0.75–1 秒间隔），到 0 触发 lockOnEnd 事件并显示“时间到，答案锁定”0.6 秒；暴露 timeLeftRatio 变量供 branch 使用；把正计时模式改名“思考计时”且不报警不改色；autoStart 可配置（当前模板 timer 均为 autoStart:false，需逐题检查是否配合老师操作顺序）。 | 课堂即时反馈与仪式设计 |
| 运行时 | QuizChoiceNode 新增 checkMode:'teacherReveal'（两拍揭晓）：点选后立即进中性锁定态（选中项描边高亮、无红绿色、文案“已锁定，等待揭晓”，显示已答人数），0.4 秒内禁用揭晓防误触；老师按空格触发后进入 0.8–1.2 秒悬念拍（暗场 35%、鼓点、文案“正确答案是…”），再 0.6–0.9 秒揭晓：正确项放大 1.06 + 彩带，未选未对的选项透明度 0.35、缩到 0.96（错开 50ms 依次后退），0.4 秒后再滑出解析与 A/B/C/D 分布。新增 revealSuspenseMs（600–1500）可调。当前 11 套教学模板共 72 个 quizChoice 全部为 instant，应批量改为 teacherReveal（保留自主练习页的 instant）。 | 课堂即时反馈与仪式设计 |
| 运行时 | 新增 RandomPickerNode（随机点名）：无重复池（池空自动洗牌并提示“新一轮”）、抽取滚动动画 1.5 秒 + 翻牌 0.3 秒、waitBeforeDraw 可设 3–5 秒思考、每人 1 次“跳过/求助”且不扣分、池类型支持 学号/代号/姓名、groupMode 可抽组（4–8 组）、“被抽中者抽下一位”开关。UI 提示必须“先提问、后停顿、再抽人”，禁止先出名字再出题。 | 课堂即时反馈与仪式设计 |
| 运行时 | 新增 ClassProgressNode（全班共同目标 / 全屏进度）：目标阈值默认 80%，里程碑 25/50/75/100%，输入 classAccuracy 与 participationCount；支持“全班连击”（连续 N 题 ≥80% 正确，3/6/9 档，与第 01 轮连击档位一致）；达标记 1.5–2.5 秒彩带+音效；未达标显示“差 X 题，再来一轮”。全屏版式：底部 5–8 个关卡节点 + 右上角能量条，数字与进度条高 ≥40px 可从后排读到。 | 课堂即时反馈与仪式设计 |
| 运行时 | 匿名代号 + 榜单尺度 + 准确率优先评分（新建 classroomSession store）：代号用“颜色+动物”（每节课换）；leaderboardScale 枚举 'off' \| 'top3' \| 'top5' \| 'neighbor2' \| 'neighbor5'，默认 off（沿用第 01 轮）；开启时屏幕只显示前 3（或前 5）+ 本机“我的名次”，永不显示倒数与全榜；>30 人用百分比段位（“超过 62% 同学”）；排序键正确数优先、速度仅同分判定，speedBonusPct 默认 0；另出“进步榜”（对比上次课）。 | 课堂即时反馈与仪式设计 |
| 模板 | 11 套教学课件统一套“课堂仪式骨架”：开场目标卡 20–30 秒 → 每 10–15 分钟一个互动节拍（约 3–4 个/课）→ 1–2 个全班共同目标 → 出口条 1–2 题。按学科配倒计时：光合作用/水循环/酸碱中和（概念）30 秒；勾股定理/凸透镜成像（计算/作图）60–90 秒或不限时；分数入门/火场逃生（快问快答）10–20 秒；山居秋暝/丝绸之路（鉴赏/叙事）改为不限时“思考计时”。把长阅读页拆成一题一屏，每课限时题 ≤30 道。 | 课堂即时反馈与仪式设计 |
| 编辑器 | 编辑器“大屏可读性体检”（BigScreenLint）：以 1920×1080 为基准，fontSize <28px 报错、28–36px 警告、建议 ≥40px；标题建议 72–96px；检查对比度（<4.5:1 报错、<7:1 警告）、行宽 >20 汉字、选项数 >4、题干 >2 行、题干/选项字数上限；提供“一键放大到可读”批量按比例改 text/quiz 节点字号。基于仓库实测：当前模板 496 个 fontSize 为 20px、几乎全部在 15–26px，体检会立刻暴露问题。 | 课堂即时反馈与仪式设计 |
| 运行时 | 在运行时新增统一竞争层 `src/runtime/competition.ts`（与第 01 轮计划的 `scoring.ts` 协作）：`mode` 支持 `off \| personal-best \| team \| anonymous-relative`，默认 `personal-best`；`public-top3` 只能教师显式开启并二次确认。`visibility=self` 默认；`showBottom` 固定 false；`allowOptOut=true`；任何模式不展示最后一名/后 20%。课堂投影默认走 `team` 或 `off`，学生自探默认 `personal-best`。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 运行时 | 实现“个人最佳（PB）成长卡”：每次测验/关卡结束与最近 3 次最佳比较，显示 Δ 正确题数、正确率、用时、XP；仅严格提升时显示“新纪录”；展示最近 5 次个人曲线；文案用“比上次多对 2 题 / 快 12 秒 / 距个人最佳还差 1 题 20 分”；用 `localStorage` 按 projectId + 匿名 id 持久化，教师可清空；不与他人比较。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 运行时 | 实现“匿名相对榜”：开启后只渲染前 3 名领奖台 + 学习者自己前后各 2 名（5 条）；隐藏后 20% 和末位；用首次提交成绩排名，重试不重复计分；每榜 8–10 人或 4–6 队，最多 30 人；只在结算页出现 4–8 秒，可跳过；用头像/昵称/座位号，不显示真实姓名；后 1/3 自动匿名，前 3 名可 opt-in 实名。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 运行时 | 实现“团队/组间竞争”模式：4–6 队（每队 3–6 人），团队分=队员首次最佳成绩平均值或设贡献上限的封顶总和；只显示团队榜，个人分只对自己可见；每单元轮换队伍/角色；团队共享护盾；优先用于火场逃生、光合作用、水循环、酸碱中和等模板。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 运行时 | 重构失败路径为“软着陆 + 护盾”：答错不扣分、不扣 XP，只断连击并播放中性反馈；首答/二答/三答计 100/70/40/0；重试 ≤1 秒；同一题连错 3 次或整轮连错 3 题触发提示/支架/降难度（维持 80–85% 成功率）；护盾 3 格，答错消耗 1 格，连对 2 题或教师重置恢复 1 格；护盾归零不结束内容、不锁进度。落点：`src/runtime/quizView.ts` 与计分状态模块。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 编辑器 | 在项目设置/页面设置中新增“竞争规则”面板：字段 `mode / visibility / identity / windowSize / cohortSize / resetCycle / revealMs / allowOptOut / showBottom / linkToHonors`，附默认值与证据提示；内置 `rankingRiskLint`：公开+实名+显示末位+人数>10、`linkToHonors=true`、出现“慢班/学困生”等标签时阻止导出或强提醒；提供“一键切换为匿名/团队”和投影预览。落点：`src/components/editor/`、`src/shared/types.ts`。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 模板 | 给 11 套教学模板预置 `competitionProfile` 默认：火场逃生=团队生存（无公开个人榜、可恢复护盾）；光合作用/水循环/酸碱中和=小组实验竞速（团队榜）；分数入门/勾股定理/凸透镜成像/Python 入门=个人最佳+三级提示；山居秋暝=个人最佳；丝绸之路=团队旅程；机场英语=两人/小组。模板元信息 `src/templates/types.ts`、`meta.ts` 增加字段，创建时自动写入项目设置。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 导出 | 在 `src/components/ExportDialog.vue` 与 `ExportOptions/PlayerBootOptions` 中加入竞争配置：默认 `leaderboard=personal-best`、`identity=anonymous`、`showBottom=false`；离线 HTML 标签写“本机记录/课堂团队榜”，不模拟“全班/全网排名”；课堂团队榜仅在本机由教师手工录入/重置；提供“清空本机记录”；不写真实姓名/学号；导出前运行风险检查并阻止公开+实名+末位+人数>10 的组合。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| UX/课堂 | 把结算页从“名次表”改为“成长卡”：沿用第 07 轮四幕结算（小节 2–3 秒 / 整课 4–8 秒），先展示 PB、进步 Δ、掌握度与下一步建议，再放可选的排名卡（前 3 + 自己的近邻段位）；提供“隐藏我的名次”一键；不显示底部名单、不出现“失败/垫底”文案；团队模式先展示团队贡献与协作反馈。 | 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景） |
| 运行时 | 新建纯状态机 ClassroomSession（src/runtime/classroom/session.ts）：管理 teams、round、turn、score、streak、undo 栈、picker 去重与计时；对外 applyAttempt / awardManual / undo / nextTurn / startQuestion / endQuestion / finish / snapshot；RNG 注入 mulberry32 种子以便单测；只读镜像变量 game_round、game_turn、game_streak、game_team_1..6、game_coop（下划线命名，符合现有变量名校验）；补 tests/classroomSession.test.ts。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 运行时 | 在 src/runtime/types.ts 的 RuntimeHooks 增加 reportAttempt({nodeId,nodeType,outcome:'correct'\|'wrong'\|'partial',attemptNo,elapsedMs,retry,maxScore})；在 quizView.ts evaluate()（232–242 行）、fillBlankView.ts submit()（约 388–401 行）、sortableView.ts check()（约 613–621 行）、matchingView.ts check()（约 448 行）判题后调用，sliderView.ts 锁定时调用；保留原 setVariable 写入；会话以 nodeId#attemptNo 幂等去重，retry 默认不计分（firstOnly），可选 decay 对齐第 05 轮 100/70/40/0。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 运行时 | 新增 4 个节点视图并注册到 src/runtime/scene.ts：scoreboardView（team 全显示+前三皇冠，individual 只显示 top3–5；FLIP 换位 250–400ms、分数 count-up 600ms、+delta 飘字 500ms、当前回合高亮；bindMode='session'\|'variables' 双数据源）、randomPickerView（1.2–2.0s 减速滚动+60ms tick，显示已抽 3/8 与跳过按钮）、podiumView（3→2→1 升台 300ms/级+1.0–1.5s 彩带，点击/空格跳过，同分并列）、buzzerView（2–6 块 ≥96 设计像素拍板，3-2-1 倒计时 300ms/拍，首按锁定，键盘 1–6）；动画期间用 view.isBusy() 保持 ticker，结束恢复静止暂停。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 运行时 | 扩展 TimerNode 与 timerView.ts：role='none'\|'question'\|'turn'\|'discussion'\|'buzz'（默认 none，旧行为不变）、timeBonusRatio=0.5、readingBufferMs=400、pauseOnReveal=true、allowExtendSec=10、lowTimeWarnSec=5、variableName=''（每秒写剩余秒数供 branch 使用）；role≠none 时读 session 权威计时；倒计时环 100%→50% 黄→20% 红，余 10s 音乐层、余 5s 心跳、余 3s 升调。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 运行时 | 在 player.ts 现有 handleKeyDown（约 2190–2327 行）之后加赛制分支，避开已占用键 F/N/P/A/L/B/W/方向/空格/Home/End：1–6 判对/抢答，Backspace 判错（无分）与撤销，T 计时开始/暂停，+ 加 10 秒，H 隐藏/显示榜，D 随机抽，M 静音，Esc 关抢答；DOM 课堂 HUD 显示「第 2/8 题 · 轮到红队 · 连击×2」；教师按钮 ≥48px；撤销栈 20 步；aria-live polite 节流播报「红队 +950」。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 编辑器 | 在 ProjectSettingsDialog.vue 与 stores/editor.ts 新增「课堂赛制」分区：5 个一键预设（关闭 / 全班合作 / 团队轮流 / 团队抢答 / 个人挑战·准确度）；队伍编辑 2–8 队（默认红队 #E4572E 🦊、蓝队 #2F6FDE 🐬、黄队 #F4B740 🦉、绿队 #1F9D6B 🐼，名称 ≤12 字）；默认值直接可开课（4 队、20 秒、1000 分、top3、匿名）；高级参数折叠；写入 project.settings.classroom，缺失时视为 {enabled:false}。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 编辑器 | 新增面板与校验：inspector/fields 下加 ScoreboardFields.vue、RandomPickerFields.vue、PodiumFields.vue、BuzzerFields.vue 并在 TypeSpecificFields.vue 分发；TimerFields.vue 增「赛制角色」；defaults.ts 增 DEFAULT_CLASSROOM_CONFIG 与新节点工厂；validation.ts 增 normalizeClassroomConfig（数值钳位、枚举白名单、队伍去重截断、颜色回退、坏配置整体回退默认）；NODE_TYPE_LABELS 与 palette.ts 增标签/图标。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 模板 | 在 src/lib/pageTemplates.ts 新增 5 个课堂玩法页模板：团队轮流·格子题板（8/12/16 格）、团队抢答·拍板页、全班合作·能量条页、随机抽组/点名页、颁奖结算页；先改 3 套教学模板做样板：火场逃生→团队轮流疏散、勾股定理→团队抢答、光合作用→全班合作能量条；每套只加 1 个赛制页并保留原讲解页。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 导出 | 导出适配：ExportDialog.vue 增加「课堂赛制」摘要（模式/队伍数/榜单公开范围/多端需桌面端）；exportHtml.ts 的 toBootOptions 透传 classroom；exportExtras.ts 体检增加两项「离线大屏可用 ✓」「多端联机需桌面端主机（未随 HTML 导出）」；保持 2MB 警告线，赛制层新增运行时目标压缩前 ≤60KB；导出页持久化用 try/catch 包 sessionStorage，失败静默回退内存（MDN：file:// 下 localStorage 行为未定义且可能抛 SecurityError）。 | 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强） |
| 运行时 | 双层分轨计分：在答题结果事件里同时写入 learning（正确率、首次是否答对、提示/重试次数）与 performance（基础分、速度分、连击倍率、道具/翻牌加成）两套数。星级、掌握度、导出报告只读 learning（与第 07 轮 1★/2★/3★分轨一致），HUD、连击、道具只读 performance；对应 Wayground「道具只改分数不改 accuracy」与 Kahoot Accuracy Mode 的分轨思路。落点：src/runtime/quizView.ts、src/runtime/player.ts、src/runtime/types.ts。 | 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live） |
| 运行时 | 可配置速度权重而不是默认按秒扣分：QuizChoiceNode 增 timerSec（默认 20，预设 10/20/30/60）与 speedWeight（0 / 0.25 / 0.5，默认 0）。公式 score = round(base × (1 − speedWeight × elapsed/limit))，speedWeight=0.5 等价 Kahoot（2s/30s 得 97%），0 等价 Accuracy；elapsed<0.5s 取满分；超时 0 分不扣分不翻脸；复用 timerView.ts 的倒计时与 timer 节点样式。 | 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live） |
| 运行时 | 答后兑换拍 + 大奖拍：答对后插入 300–600ms 的三选一翻牌（建议 75% 基础加成 +20~40 表现分 / 20% 双倍 / 5% 特殊卡），复用 flipCard 节点与 effectView 的 confetti/sparkles；每 4–6 题一次大奖拍或 ×2 风险题（答错只丢本题加成、不清零不扣分）；默认只在非测评预设开启，可一键关闭；学习分不受影响。 | 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live） |
| 模板 | 20 套模板各补「关卡结算拍 + 关键题改造 + 单屏团队轮答」：每套至少 1 个关卡结算拍（1★/2★/3★，300–600ms 揭晓）；勾股定理、凸透镜成像、酸碱中和、分数入门加 ×2 风险题；光合作用、水循环加三选一道具卡；山居秋暝、丝绸之路、火场逃生加 Baamboozle 式无设备单屏轮答（2–4 队、≤24 题、教师点判定）；用 src/templates/helpers.ts 统一封装。 | 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live） |
| UX/课堂 | 排行榜礼仪与领奖台规格：课堂默认不公开完整排名（沿用第 01 轮）；结算只放 Top3 领奖台，按 3→2→1 每档 300ms 依次揭晓（总 2–3s，每课仅一次）；前 5 名带升降箭头，5 名外只显示本人分数与个人最好成绩；提供班级共同目标（如全班正确率 ≥80% 解锁彩带）作为兜底。 | 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live） |
| 运行时 | 新增运行时多人回合引擎（建议新文件 src/runtime/multiplayer.ts，由 player.ts 持有）：项目级 multiplayer 配置 { mode: 'passAndPlay' \| 'teamRelay' \| 'allPlay' \| 'buzzer' \| 'coop', seats: 2–8, turnOrder: 'shuffleBag' \| 'roundRobin' \| 'fixed', turnSeconds: 25, allowPass: true, showTeamBoard: true }；运行时维护 activeSeat、round.index、seat.<id>.score 变量（复用现有 variables / condition / branch / setVariable）；交接用全屏遮罩 + 420 ms 过渡 + 输入锁（屏蔽交接窗内点击）；HUD 显示当前 / 下一位 / 等待（1.02 / 1.0、0.82 / 0.72、0.82 / 0.62）与「轮到 P2 · 点击就绪」；无操作 30 s 弹「跳过本回合？」；所有状态可通过现有变量在任意页面读写，并随 export-entry 一起打包。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 运行时 | 新增抢答锁存节点/事件（buzzer）：属性 { keys: ['1','2','3','4'], armDelayMinMs: 0, armDelayMaxMs: 1000, reactionGraceMs: 150, answerSeconds: 5, tieMode: 'first' \| 'all', falseStart: 'warn' \| 'disallow', lockUntilReset: true }；流程：就绪 → 随机 arm 间隔 → GO 音画同步 → 用 event.timeStamp 记录首个按下（忽略 event.repeat）→ 锁存其余 → 显示 0.xxx s 反应时与答案倒计时 → 主持人 R 重置；误按按「第一次警告、第二次禁答本题」；键盘 1–8 与触摸热区均可用；仅当页面存在激活的 buzzer 节点时接管按键，避免与翻页键冲突。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 运行时 | 新增 All-Play 全队同时作答模式：每题展示「3、2、1—亮牌」（0.5–1.5 s/拍可调）+ 四色 A/B/C/D 大卡；主持人用 1–6 选队、Enter / Backspace 判对错；可选下注区（每题最高押当前分 20%）给落后队翻盘；每题后必接 1–2 句解释；个人分不上屏，只显示队总分与 +N 飘字。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 运行时 | 主持人快捷控制条与键位映射：在 player.ts 的 handleKeyDown 增加「主持模式」分支与屏幕角落的半透明键位卡（可关）：Enter=对、Backspace=错、Space/→=下一题、1–6=选队、R=重置抢答、P=暂停计时、F=全屏、Esc=退出；页面级 keyDown 交互与抢答节点优先，文本输入聚焦时让出；所有键位存项目设置并提供「恢复默认」；补 Playwright 键盘用例。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 模板 | 新增 2 套多人模板并注册到 meta.ts / loaders.ts / index.ts：src/templates/classroomQuizArena.ts「课堂抢答擂台」（2–6 队、4 轮 × 3–4 题、含 1 道下注题、抢答与 all-play 混合、团队榜与领奖台结算）与 src/templates/teamRelayLab.ts「分组实践接力」（4 组轮流做动手帧 + 过场）；两套模板都带开局分组页与主持流程卡页。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 模板 | 给 11 套教学模板增加「课堂多人」变体（可在 TemplateCustomizeDialog 一键切换）：光合作用→两队配对原料/产物接力；勾股定理→两队抢答斜边或摆面积拼图；山居秋暝→轮流补诗句 + 飞花令（pass-and-play）；凸透镜成像→两组轮流调焦距猜成像；丝绸之路→两队接力拖路线；水循环→四队举牌排环节顺序；酸碱中和→两队轮流选试剂滴到终点；分数入门→2 人分屏比大小；火场逃生→4 组接力选逃生路线；Python 入门→两队读代码抢答输出；机场英语→2 人分屏角色扮演。每套至少 1 个「分组代表上前」帧 + 1 个「全员亮牌」帧 + 团队结算。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 编辑器 | 编辑器新增「课堂多人」配置面板（ProjectSettingsDialog.vue 新页签）：模式、队伍数 2–6、队名/颜色/图标、随机顺序算法、回合时长 10–60 s、抢答键位、arm delay、反应宽限、并列规则、是否公开团队榜、是否允许 pass；画布上实时预览「轮到 P1」HUD 与颜色；在 src/shared/types.ts 增加 multiplayer 字段（带默认值与 validation.ts 校验，写入 defaults.ts），复制项目/模板时保持。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 导出 | 导出 HTML 内嵌多人能力与「课堂启动页」：src/shared/exportHtml.ts 与 src/runtime/export-entry.ts 打进多人回合引擎、抢答节点、主持快捷键、触摸热区与本地设置（队名/音量/静音）；导出首屏提供「选择模式 → 队数 → 全屏」；内嵌一份可打印《主持流程卡》（开局分工、回合规则、判分键位、紧急重置、时间分配）；reduced-motion 下取消震屏/粒子但保留状态文字与颜色；保持单文件离线可用。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 声音 | 多人专属 WebAudio 合成音效组（沿用第 09 轮音效合成器规划，建议落在 src/runtime/audio.ts）：6 个队伍音高（C5/D5/E5/G5/A5/C6）；轮次开始提示 ≤300 ms；抢答锁存「咔」≤120 ms + 队色音高；GO 统一高音；抢跑/误按低音蜂鸣；正确/错误 ≤400 ms；最后 5 s 每秒滴答；领奖台 1.2–1.8 s；同屏最多 3 层叠加；默认音量 60%、持久化静音；提供「安静模式」。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| UX/课堂 | 投影可读性与「四重身份」队色系统：定义 6 队色（P1 #E5484D、P2 #3B82F6、P3 #F5C518、P4 #22C55E、P5 #A855F7、P6 #F97316）+ 编号 + 图标 + 队名；1920×1080 基线下正文 ≥40 px、次要 ≥28 px、队名/分数/倒计时 ≥48 px；对比度 ≥7:1；个人控件放画面边缘（左/右/底），中央留给共享舞台；给模板提供「大屏字号」一键放大预设并保留安全边距。 | 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换） |
| 运行时 | 团队会话内核（TeamSession）：在 src/runtime 新增 teamSession.ts 与 Pinia store，作为可开关的顶层『课堂团队模式』状态：teams(2–6)×members(2–6)、编号/角色/贡献计数/个人基线、teamShield(默认3)、round/turnIndex、teamProgress(0–100%)、goalProgress(全班共斗)。21 类互动节点通过一个 teamBinding 字段挂到当前回合；导出 HTML 同样内置。字段入 src/shared/types.ts + defaults.ts，旧项目缺省关闭、零回归。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| 运行时 | 回合归属与交接仪式（Pass & Play）：进入任一互动节点前，若团队模式开启则显示全屏交接遮罩——0.5s 滑入（『请把设备交给 3 号』+编号+队色+头像）、3-2-1 倒数 0.8s、点击/空格确认后揭开；遮罩期间屏蔽 input；操作窗口默认 15s（可配 10–30s），最后 3s 进度环变红+滴答；超时自动递给下一位并记录。可开启『遮挡私密内容』供 KTANE 式单人线索题使用。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| 运行时 | 双投票（Peer Instruction）编排：新增 vote2 模式——第 1 票个人私下提交且不显示分布；实时算首答正确率：<30% 直接讲解跳过讨论，30–85% 进入 8s（5–20s 可配）组内讨论倒计时，>85% 直接团队确认；第 2 票团队提交；结束显示『个人→团队』两段柱状对比与『因讨论改对 N 人』。阈值/时长在节点配置中可改，默认对齐第 01 轮 80–85% 成功率经验。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| 运行时 | 进步分与团队计分预设：个人进步分 = clamp((本轮正确率 − 个人基线)/0.6, 0, 1)×100（首轮用前测，之后用本人上一轮）；团队轮得分 = 0.60×团队正确率 + 0.25×进步分均值 + 0.15×互助分（讲解/纠错/助攻，封顶 20）。提供 4 个预设：公平型（上述）、竞速型（0.7 正确率+0.3 速度）、共斗型（只看全班共斗条）、合作型（0.4 正确率+0.3 进步+0.3 互助）；界面显示公式而非黑箱。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| 模板 | 4 套『4 人接力』模板改造：把 光合作用 / 水循环 / 酸碱中和 / 火场逃生 改为 4 棒接力——每棒 1 个 ≤15s 的交互且只给该棒队员关键信息。例：光合作用 1 号选光反应场所、2 号拖拽原料、3 号连线产物、4 号用『团队解释』题复述总反应式；棒间插入 0.4s 交接动画与角色提示；整轮 4–6 分钟，结算显示『本队最默契一棒』。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| 编辑器 | 团队模式设置面板：项目级开关『课堂团队模式』——分队方式（手动/纯随机/分层随机/按前测成绩）、队伍数 2–6、每队 2–6 人、角色卡（默认 4 角色，可切 6 角色）、计分预设、是否公开团队榜（默认关）、个人贡献可见范围（本队/仅教师）、讨论窗 5–20s（默认 8s）、每回合操作时长 10–30s（默认 15s）、角色轮换（每 2 回合/每 4 分钟）、是否允许『再洗』（最多 3 次）；实时显示『每队基线差 %』，超过 10% 给黄色提醒。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| 导出 | 离线可打印团队包：standalone HTML 导出时内联 @media print 区块——第 1 页分组/记分表、第 2 页 4 张角色卡（带裁切线）、第 3 页线索卡（可对折）；纯 CSS 无图片，打印时不渲染 Pixi 舞台；导出选项『附带课堂团队包（+约 3–5 KB）』。开箱即用：不依赖网络、账号、学生手机。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |
| UX/课堂 | 投影团队 HUD：顶栏『轮次 2/6 \| 当前队色块 \| 当前操作者编号（≥72px） \| 倒计时环』；左侧纵向队伍列表：队名（≥48px）+ 相对进度条（不给数字分）+ 3 颗护盾；顶部共斗条（若开启）。8m 可读：正文 ≥48px、倒计时 ≥96px；4 色色盲友好（蓝 #2E7DFF / 橙 #FF8A2B / 绿 #2DB36A / 紫 #8B5CF6，避免红绿对）；reduced-motion 时冲刺动画降级为淡入。 | 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制） |

### 6.1 课堂即时反馈与仪式设计

- [高 · 运行时] 升级 TimerNode 为“课堂倒计时”：新增预设枚举 10/20/30/60/90/120/不限时（默认 30 秒），加环形进度 + 临界区（最后 25%，不早于 5 秒）变琥珀、最后 3 秒变红并 1Hz 脉动、最后 5 秒滴答音（0.75–1 秒间隔），到 0 触发 lockOnEnd 事件并显示“时间到，答案锁定”0.6 秒；暴露 timeLeftRatio 变量供 branch 使用；把正计时模式改名“思考计时”且不报警不改色；autoStart 可配置（当前模板 timer 均为 autoStart:false，需逐题检查是否配合老师操作顺序）。
- [高 · 运行时] QuizChoiceNode 新增 checkMode:'teacherReveal'（两拍揭晓）：点选后立即进中性锁定态（选中项描边高亮、无红绿色、文案“已锁定，等待揭晓”，显示已答人数），0.4 秒内禁用揭晓防误触；老师按空格触发后进入 0.8–1.2 秒悬念拍（暗场 35%、鼓点、文案“正确答案是…”），再 0.6–0.9 秒揭晓：正确项放大 1.06 + 彩带，未选未对的选项透明度 0.35、缩到 0.96（错开 50ms 依次后退），0.4 秒后再滑出解析与 A/B/C/D 分布。新增 revealSuspenseMs（600–1500）可调。当前 11 套教学模板共 72 个 quizChoice 全部为 instant，应批量改为 teacherReveal（保留自主练习页的 instant）。
- [高 · 运行时] 新增 RandomPickerNode（随机点名）：无重复池（池空自动洗牌并提示“新一轮”）、抽取滚动动画 1.5 秒 + 翻牌 0.3 秒、waitBeforeDraw 可设 3–5 秒思考、每人 1 次“跳过/求助”且不扣分、池类型支持 学号/代号/姓名、groupMode 可抽组（4–8 组）、“被抽中者抽下一位”开关。UI 提示必须“先提问、后停顿、再抽人”，禁止先出名字再出题。
- [高 · 运行时] 新增 ClassProgressNode（全班共同目标 / 全屏进度）：目标阈值默认 80%，里程碑 25/50/75/100%，输入 classAccuracy 与 participationCount；支持“全班连击”（连续 N 题 ≥80% 正确，3/6/9 档，与第 01 轮连击档位一致）；达标记 1.5–2.5 秒彩带+音效；未达标显示“差 X 题，再来一轮”。全屏版式：底部 5–8 个关卡节点 + 右上角能量条，数字与进度条高 ≥40px 可从后排读到。
- [高 · 运行时] 匿名代号 + 榜单尺度 + 准确率优先评分（新建 classroomSession store）：代号用“颜色+动物”（每节课换）；leaderboardScale 枚举 'off' \| 'top3' \| 'top5' \| 'neighbor2' \| 'neighbor5'，默认 off（沿用第 01 轮）；开启时屏幕只显示前 3（或前 5）+ 本机“我的名次”，永不显示倒数与全榜；>30 人用百分比段位（“超过 62% 同学”）；排序键正确数优先、速度仅同分判定，speedBonusPct 默认 0；另出“进步榜”（对比上次课）。
- [中 · 运行时] 线下信号桥接组件：handTally（教师点按 4 档 0–5/6–10/11–20/20+ 并举手计数，屏幕显示柱状）、gesturePrompt（全屏“请用手指比 1/2/3/4” + 3-2-1 准备计时）、thinkTimer（3/5/10/15 秒“思考中”呼吸条，不显示数字）、turnTalk（同桌互述 30 秒，结束铃）、quickCheck（“判断这个解法对不对”替代“你懂了吗”）。
- [中 · 运行时] 白板课堂工具四件套：scratchMask（蒙层刮开，对应希沃蒙层，触屏/键盘擦除）、buzzer（抢答器：1–6 组键位，记录 1st/2nd/3rd，0.2 秒冻结 + 音效）、voteDistribution（A/B/C/D 分布条，动画 300–500ms，可手录人数）、groupScore（4–8 组计分板）。沿用 ClassIn “随时调用、即用即走”的浮层入口。
- [中 · 运行时] 入场与出口仪式组件：entryRitual（3-2-1 准备 3 秒 + 今日目标/关卡地图卡 20–30 秒）与 exitTicket（默认 1–2 题、3–5 分钟倒计时、剩余 30 秒提醒一次、提交后显示“已收齐 X/Y”，不评分只收集，错误率 >30% 自动标记下节课重讲）。
- [低 · 运行时] 鼓掌 / 贴纸 / 情绪签到：applauseOverlay（仅教师触发，1.0–1.5 秒、8–12 粒子，叠加“全班一起鼓掌 3 秒”的提示，可选 0.8 秒掌声采样），每课同类爆点 ≤3–5 次且只用于里程碑/最佳进步；classStickerBoard（每关完成集 1 枚，共 8–12 格）；moodCheck（5 个 emoji 情绪签到，教师点选计数、不记名，不用于个人评价）。
- [高 · 模板] 11 套教学课件统一套“课堂仪式骨架”：开场目标卡 20–30 秒 → 每 10–15 分钟一个互动节拍（约 3–4 个/课）→ 1–2 个全班共同目标 → 出口条 1–2 题。按学科配倒计时：光合作用/水循环/酸碱中和（概念）30 秒；勾股定理/凸透镜成像（计算/作图）60–90 秒或不限时；分数入门/火场逃生（快问快答）10–20 秒；山居秋暝/丝绸之路（鉴赏/叙事）改为不限时“思考计时”。把长阅读页拆成一题一屏，每课限时题 ≤30 道。
- [中 · 模板] 新增 3 套课堂仪式模板：① 40 分钟“闯关课”骨架（开场 → 4 关 → Boss 题 → 课堂战报）；② “随机点名 + 思考”互动模板；③ “全班共同目标·点亮知识树”模板；同时在模板首页放一屏教师按键说明（空格揭晓 / R 重置 / P 掌声 / T 计时 / G 抽人 / L 锁定）。
- [高 · 编辑器] 编辑器“大屏可读性体检”（BigScreenLint）：以 1920×1080 为基准，fontSize <28px 报错、28–36px 警告、建议 ≥40px；标题建议 72–96px；检查对比度（<4.5:1 报错、<7:1 警告）、行宽 >20 汉字、选项数 >4、题干 >2 行、题干/选项字数上限；提供“一键放大到可读”批量按比例改 text/quiz 节点字号。基于仓库实测：当前模板 496 个 fontSize 为 20px、几乎全部在 15–26px，体检会立刻暴露问题。
- [中 · 编辑器] 新建文本字号默认值改为正文 40px / 标题 80px，并提供“课堂大字号”画布模式；对 1024×768 的 4:3 教室画布做二次排版校验（不要简单等比缩放），另提供“8m 后排预览”开关（把舞台缩到 30% 模拟后排）。
- [中 · 编辑器] 项目设置新增“课堂模式”面板：课堂模式（默认不公开排名）、匿名代号、榜单尺度（off/top3/top5/neighbor2/neighbor5）、速度加分 0–10%、点名池（学号/代号/姓名）、出口条开关、音效/安静模式、默认倒计时；内置“30 人模拟课堂”预览，用对数正态分布模拟学生作答时间，演示倒计时、锁定与揭晓节奏。
- [中 · 导出] 导出 HTML 的“离线课堂包”：键盘快捷键（空格=揭晓/下一拍、R=重置、P=掌声、T=计时、G=抽人、L=锁定）；投影高对比主题（深底高对比、字号 +15%、对比度 ≥7:1）；默认不内嵌真实姓名，仅导出代号/学号，选择内嵌姓名时弹隐私提示并标注“仅本机使用”；导出时附“4:3 兼容”开关与“大屏自检”提示（输入最远距离/屏幕尺寸计算最小字号）。
- [中 · 声音] 课堂音效包（8 个、短促、无混响）：最后 5 秒滴答（0.1–0.2 秒）、锁定 click、悬念鼓点 0.8 秒、揭晓 ding 0.4 秒、柔和错误提示 0.3 秒（默认关闭）、掌声 0.8 秒、贴纸 pop 0.15 秒、里程碑 fanfare 1.2 秒；统一响度约 −14 至 −12 LUFS，旁白播放时音效自动压低（ducking），提供“安静教室”一键静音，错误音不刺耳。
- [中 · UX/课堂] 教师驾驶舱 Presenter HUD + 彩排模式：顶部浮层显示“已答/等待 X 人、剩余秒数、当前拍（思考/抢答/锁定/揭晓）”；底部四个大按钮（锁定 · 揭晓 · 抽人 · 下一题）；首次进入显示 3 秒按键提示；彩排模式可模拟 30 个学生作答并预演揭晓节奏（含“差 1 人未答”“超时自动锁定”边界）。
- [中 · UX/课堂] 下课“课堂战报”卡片：全班正确率、全班连击最高档、进步最大小组、用时分布、建议重讲的 Top 2 题（正确率 <70% 自动入选）；一键导出 PNG 或放进下一节课开场页；默认不显示个人排名，除非教师明确开启。

### 6.2 第 08 轮：竞争、排名与动机风险证据（课堂投影与学生自主探索场景）

- [高 · 运行时] 在运行时新增统一竞争层 `src/runtime/competition.ts`（与第 01 轮计划的 `scoring.ts` 协作）：`mode` 支持 `off \| personal-best \| team \| anonymous-relative`，默认 `personal-best`；`public-top3` 只能教师显式开启并二次确认。`visibility=self` 默认；`showBottom` 固定 false；`allowOptOut=true`；任何模式不展示最后一名/后 20%。课堂投影默认走 `team` 或 `off`，学生自探默认 `personal-best`。
- [高 · 运行时] 实现“个人最佳（PB）成长卡”：每次测验/关卡结束与最近 3 次最佳比较，显示 Δ 正确题数、正确率、用时、XP；仅严格提升时显示“新纪录”；展示最近 5 次个人曲线；文案用“比上次多对 2 题 / 快 12 秒 / 距个人最佳还差 1 题 20 分”；用 `localStorage` 按 projectId + 匿名 id 持久化，教师可清空；不与他人比较。
- [高 · 运行时] 实现“匿名相对榜”：开启后只渲染前 3 名领奖台 + 学习者自己前后各 2 名（5 条）；隐藏后 20% 和末位；用首次提交成绩排名，重试不重复计分；每榜 8–10 人或 4–6 队，最多 30 人；只在结算页出现 4–8 秒，可跳过；用头像/昵称/座位号，不显示真实姓名；后 1/3 自动匿名，前 3 名可 opt-in 实名。
- [高 · 运行时] 实现“团队/组间竞争”模式：4–6 队（每队 3–6 人），团队分=队员首次最佳成绩平均值或设贡献上限的封顶总和；只显示团队榜，个人分只对自己可见；每单元轮换队伍/角色；团队共享护盾；优先用于火场逃生、光合作用、水循环、酸碱中和等模板。
- [高 · 运行时] 重构失败路径为“软着陆 + 护盾”：答错不扣分、不扣 XP，只断连击并播放中性反馈；首答/二答/三答计 100/70/40/0；重试 ≤1 秒；同一题连错 3 次或整轮连错 3 题触发提示/支架/降难度（维持 80–85% 成功率）；护盾 3 格，答错消耗 1 格，连对 2 题或教师重置恢复 1 格；护盾归零不结束内容、不锁进度。落点：`src/runtime/quizView.ts` 与计分状态模块。
- [高 · 编辑器] 在项目设置/页面设置中新增“竞争规则”面板：字段 `mode / visibility / identity / windowSize / cohortSize / resetCycle / revealMs / allowOptOut / showBottom / linkToHonors`，附默认值与证据提示；内置 `rankingRiskLint`：公开+实名+显示末位+人数>10、`linkToHonors=true`、出现“慢班/学困生”等标签时阻止导出或强提醒；提供“一键切换为匿名/团队”和投影预览。落点：`src/components/editor/`、`src/shared/types.ts`。
- [高 · 模板] 给 11 套教学模板预置 `competitionProfile` 默认：火场逃生=团队生存（无公开个人榜、可恢复护盾）；光合作用/水循环/酸碱中和=小组实验竞速（团队榜）；分数入门/勾股定理/凸透镜成像/Python 入门=个人最佳+三级提示；山居秋暝=个人最佳；丝绸之路=团队旅程；机场英语=两人/小组。模板元信息 `src/templates/types.ts`、`meta.ts` 增加字段，创建时自动写入项目设置。
- [高 · 导出] 在 `src/components/ExportDialog.vue` 与 `ExportOptions/PlayerBootOptions` 中加入竞争配置：默认 `leaderboard=personal-best`、`identity=anonymous`、`showBottom=false`；离线 HTML 标签写“本机记录/课堂团队榜”，不模拟“全班/全网排名”；课堂团队榜仅在本机由教师手工录入/重置；提供“清空本机记录”；不写真实姓名/学号；导出前运行风险检查并阻止公开+实名+末位+人数>10 的组合。
- [高 · UX/课堂] 把结算页从“名次表”改为“成长卡”：沿用第 07 轮四幕结算（小节 2–3 秒 / 整课 4–8 秒），先展示 PB、进步 Δ、掌握度与下一步建议，再放可选的排名卡（前 3 + 自己的近邻段位）；提供“隐藏我的名次”一键；不显示底部名单、不出现“失败/垫底”文案；团队模式先展示团队贡献与协作反馈。
- [中 · UX/课堂] 教师投影控制台加“课堂情绪安全”区：一键隐藏排名、立即匿名化、重置本轮、暂停计时；显示班级分布（正确率区间）而非个人名次；按第 01 轮阈值提示 <40% 重讲、>80% 通过、40–80% 讨论；明确显示当前模式是“个人最佳/团队榜/匿名相对榜”。
- [中 · 声音] 去惩罚化音效：答错不放刺耳蜂鸣/下降长音，改为 ≤120ms 的中性两声或安静；正确/连击用上行短音；仅前 3 名揭晓用一次温和提示音；不播放末位/淘汰音效；所有音效可静音、可单独关闭；音效绑定 PB/团队目标而非公开羞辱。落点：`src/runtime/soundSynth.ts`（计划新增）与各视图。
- [中 · UX/课堂] 匿名身份与退出机制：默认昵称/头像/座位号；后 1/3 自动匿名；前 3 名可 opt-in 实名；学生一键“不显示我”且无惩罚；教师端私密可见真实姓名；首次开启公开榜时向学生说明“谁可见、会保存多久、如何退出”；按项目/轮次清理匿名数据。
- [中 · 模板] 按学段设置模板默认竞争档案：小学 1–3 年级无公开排名；小学 4–6 年级匿名团队/相对榜且隐藏后 50%；初中 7–9 年级 PB + 可选匿名相对榜；高中 10–12 年级可选相对榜、实名 opt-in；中国/东亚课堂默认匿名/团队；元信息 `level` 自动映射，教师可覆盖但需二次确认。
- [中 · 导出] 本地匿名度量与试玩护栏：记录匿名事件计数（隐藏/退出、重试、跳过、完成、PB 提升），不收集姓名/学号；提供教师一页报告（分布而非个人名次）；在 11 套模板各 ≥30 名学生、≥2 轮试玩，比较 PB/匿名相对榜/团队榜/公开前 3，若后 1/3 参与下降或焦虑自评上升则立即回退。

### 6.3 08 课堂竞争/合作模式（单机大屏离线优先 + 可选多设备增强）

- [高 · 运行时] 新建纯状态机 ClassroomSession（src/runtime/classroom/session.ts）：管理 teams、round、turn、score、streak、undo 栈、picker 去重与计时；对外 applyAttempt / awardManual / undo / nextTurn / startQuestion / endQuestion / finish / snapshot；RNG 注入 mulberry32 种子以便单测；只读镜像变量 game_round、game_turn、game_streak、game_team_1..6、game_coop（下划线命名，符合现有变量名校验）；补 tests/classroomSession.test.ts。
- [高 · 运行时] 在 src/runtime/types.ts 的 RuntimeHooks 增加 reportAttempt({nodeId,nodeType,outcome:'correct'\|'wrong'\|'partial',attemptNo,elapsedMs,retry,maxScore})；在 quizView.ts evaluate()（232–242 行）、fillBlankView.ts submit()（约 388–401 行）、sortableView.ts check()（约 613–621 行）、matchingView.ts check()（约 448 行）判题后调用，sliderView.ts 锁定时调用；保留原 setVariable 写入；会话以 nodeId#attemptNo 幂等去重，retry 默认不计分（firstOnly），可选 decay 对齐第 05 轮 100/70/40/0。
- [高 · 运行时] 新增 4 个节点视图并注册到 src/runtime/scene.ts：scoreboardView（team 全显示+前三皇冠，individual 只显示 top3–5；FLIP 换位 250–400ms、分数 count-up 600ms、+delta 飘字 500ms、当前回合高亮；bindMode='session'\|'variables' 双数据源）、randomPickerView（1.2–2.0s 减速滚动+60ms tick，显示已抽 3/8 与跳过按钮）、podiumView（3→2→1 升台 300ms/级+1.0–1.5s 彩带，点击/空格跳过，同分并列）、buzzerView（2–6 块 ≥96 设计像素拍板，3-2-1 倒计时 300ms/拍，首按锁定，键盘 1–6）；动画期间用 view.isBusy() 保持 ticker，结束恢复静止暂停。
- [高 · 运行时] 扩展 TimerNode 与 timerView.ts：role='none'\|'question'\|'turn'\|'discussion'\|'buzz'（默认 none，旧行为不变）、timeBonusRatio=0.5、readingBufferMs=400、pauseOnReveal=true、allowExtendSec=10、lowTimeWarnSec=5、variableName=''（每秒写剩余秒数供 branch 使用）；role≠none 时读 session 权威计时；倒计时环 100%→50% 黄→20% 红，余 10s 音乐层、余 5s 心跳、余 3s 升调。
- [高 · 运行时] 在 player.ts 现有 handleKeyDown（约 2190–2327 行）之后加赛制分支，避开已占用键 F/N/P/A/L/B/W/方向/空格/Home/End：1–6 判对/抢答，Backspace 判错（无分）与撤销，T 计时开始/暂停，+ 加 10 秒，H 隐藏/显示榜，D 随机抽，M 静音，Esc 关抢答；DOM 课堂 HUD 显示「第 2/8 题 · 轮到红队 · 连击×2」；教师按钮 ≥48px；撤销栈 20 步；aria-live polite 节流播报「红队 +950」。
- [中 · 运行时] 新建 src/runtime/teacherConsole.ts，复用 presenter.ts 的 window.open + postMessage + sessionToken 机制做离线第二屏教师控制台：主屏只显示题面与计分板；控制台显示答案/解析、队伍与代号映射、+/- 按钮、下一题、重播揭晓、重置本轮；默认 teacher.secondScreenConsole=true，不依赖服务器。
- [中 · 运行时] 实现 coop 全班合作：给 ProgressNode 增加可选 variableName 与 max（参照 SliderNode.variableName/syncFromVariable 与 sliderView.ts:71-72、205-206），progressView 在 refresh() 读取 hooks.getVariables() 驱动；coop 默认 goal 1000、perCorrect 100、perWrong 0、lives 0（可设 3）；全员答对 1.0–1.5s 庆祝，正确率 <40% 标红重讲（第 01 轮阈值）。
- [高 · 编辑器] 在 ProjectSettingsDialog.vue 与 stores/editor.ts 新增「课堂赛制」分区：5 个一键预设（关闭 / 全班合作 / 团队轮流 / 团队抢答 / 个人挑战·准确度）；队伍编辑 2–8 队（默认红队 #E4572E 🦊、蓝队 #2F6FDE 🐬、黄队 #F4B740 🦉、绿队 #1F9D6B 🐼，名称 ≤12 字）；默认值直接可开课（4 队、20 秒、1000 分、top3、匿名）；高级参数折叠；写入 project.settings.classroom，缺失时视为 {enabled:false}。
- [高 · 编辑器] 新增面板与校验：inspector/fields 下加 ScoreboardFields.vue、RandomPickerFields.vue、PodiumFields.vue、BuzzerFields.vue 并在 TypeSpecificFields.vue 分发；TimerFields.vue 增「赛制角色」；defaults.ts 增 DEFAULT_CLASSROOM_CONFIG 与新节点工厂；validation.ts 增 normalizeClassroomConfig（数值钳位、枚举白名单、队伍去重截断、颜色回退、坏配置整体回退默认）；NODE_TYPE_LABELS 与 palette.ts 增标签/图标。
- [中 · 编辑器] 新增 awardScore 动作（target:'team'\|'current'\|'all'，teamIndex，amount ±10000，reason）并扩展 ActionListEditor.vue 的「课堂赛制」分组与配方（答对→当前队 +100、答错→只断连击）；Condition 变量下拉提示 game_round/game_turn/game_streak/game_team_* 等镜像变量；可选 startBuzz / revealResult 动作。
- [高 · 模板] 在 src/lib/pageTemplates.ts 新增 5 个课堂玩法页模板：团队轮流·格子题板（8/12/16 格）、团队抢答·拍板页、全班合作·能量条页、随机抽组/点名页、颁奖结算页；先改 3 套教学模板做样板：火场逃生→团队轮流疏散、勾股定理→团队抢答、光合作用→全班合作能量条；每套只加 1 个赛制页并保留原讲解页。
- [低 · 模板] 模板元信息（src/templates/meta.ts、types.ts）新增 classroomModes: ('teamRelay'\|'teamBuzz'\|'coop'\|'accuracy')[]、suggestedTeamCount、suggestedMinutes；首页模板库增加「课堂赛制」筛选；模板封面标注「支持：团队轮流 / 无计时准确度」。
- [高 · 导出] 导出适配：ExportDialog.vue 增加「课堂赛制」摘要（模式/队伍数/榜单公开范围/多端需桌面端）；exportHtml.ts 的 toBootOptions 透传 classroom；exportExtras.ts 体检增加两项「离线大屏可用 ✓」「多端联机需桌面端主机（未随 HTML 导出）」；保持 2MB 警告线，赛制层新增运行时目标压缩前 ≤60KB；导出页持久化用 try/catch 包 sessionStorage，失败静默回退内存（MDN：file:// 下 localStorage 行为未定义且可能抛 SecurityError）。
- [中 · UX/课堂] 结算与复盘（podium 之后）：显示每题正确率分布、<40% 标红「建议再讲」、错题回看（gotoPage 到讲解页）、「再玩一次」（保留队伍/代号，仅重置分数）；所有庆祝可点击/空格跳过；整课结算演出遵循第 07 轮（小节 2–3s、整课 4–8s），整个复盘页 ≤2–3 分钟；默认不出现真实姓名。
- [中 · 声音] 赛制音效接入统一 Web Audio 合成器（第 09 轮）：3-2-1 抢答倒数三音 + 锁定音；判对 C5→G5 两音 250ms；判错 C5→B4 200ms 约 70% 音量；最后 3 秒升调 C5→D5→E5；排行榜换位轻 tick；颁奖号角 800ms；SFX/BGM 分轨 + 全局静音，静音不影响读屏与文字反馈。
- [低 · 导出] 可选多设备 LAN 主机（P2，仅桌面端）：新增 electron/lan-server.cjs 用 ws（MIT，解包 158.6KB）起 WebSocket + 同源 HTTP，主进程 IPC 启停；学生端为独立轻量答题器页面（不加载 Pixi/Vue），v1 只支持 quizChoice；6 位房间码 + 离线二维码（qrcode-generator MIT，dist/qrcode.mjs 51.9KB，按需加载）；主机权威计时判分、题目不含 correct；上限 60 人；心跳 5s、断线宽限 20s、重连 0.5/1/2/4s；3 秒失败回退大屏模式；估 3–5 人日 + 2 个 e2e。

### 6.4 第 08 轮 · 课堂竞答产品玩法拆解（Kahoot / Quizizz-Wayground / Blooket / Gimkit / Wordwall / Baamboozle / Quizlet Live）

- [高 · 运行时] 双层分轨计分：在答题结果事件里同时写入 learning（正确率、首次是否答对、提示/重试次数）与 performance（基础分、速度分、连击倍率、道具/翻牌加成）两套数。星级、掌握度、导出报告只读 learning（与第 07 轮 1★/2★/3★分轨一致），HUD、连击、道具只读 performance；对应 Wayground「道具只改分数不改 accuracy」与 Kahoot Accuracy Mode 的分轨思路。落点：src/runtime/quizView.ts、src/runtime/player.ts、src/runtime/types.ts。
- [高 · 运行时] 可配置速度权重而不是默认按秒扣分：QuizChoiceNode 增 timerSec（默认 20，预设 10/20/30/60）与 speedWeight（0 / 0.25 / 0.5，默认 0）。公式 score = round(base × (1 − speedWeight × elapsed/limit))，speedWeight=0.5 等价 Kahoot（2s/30s 得 97%），0 等价 Accuracy；elapsed<0.5s 取满分；超时 0 分不扣分不翻脸；复用 timerView.ts 的倒计时与 timer 节点样式。
- [高 · 运行时] 答后兑换拍 + 大奖拍：答对后插入 300–600ms 的三选一翻牌（建议 75% 基础加成 +20~40 表现分 / 20% 双倍 / 5% 特殊卡），复用 flipCard 节点与 effectView 的 confetti/sparkles；每 4–6 题一次大奖拍或 ×2 风险题（答错只丢本题加成、不清零不扣分）；默认只在非测评预设开启，可一键关闭；学习分不受影响。
- [中 · 运行时] 双节奏开关 pacing: 'host' \| 'self' 与主持端 HUD：host 模式每页统一倒计时，显示已答人数、答案分布条、Top5 榜（仅 5 名，5 名外只显示本人分）；self 模式无限时，界面为个人进度条 + 连击 + 道具栏（≤3）。presenter.ts 作为教师端补全完整榜与题目级错题率（参照 Gimkit Reports 的 Question Breakdown）。
- [中 · 运行时] 自主探索模式的精力条与补给题：新增 energy 状态（初始 6、答对 +3、答错 +0、动作/切换耗 0.5–1，<2 时弹 1 道补给题而非失败），可配置 energyPerCorrect（对齐 Gimkit 2D Game Balance 的主机项）；HUD 复用 progress/timer 节点，避免把能量做成惩罚。
- [中 · 运行时] 错题重出加赛轮：首遍走完后按抽签池（首次错 ×5 / 慢对 ×2 / 快对 ×1，自研权重）重出 2–4 题，按学生独立；仅在 self 模式与复习预设启用，不改写首次 accuracy；对应 Gimkit Smart Repetition，但不冒充间隔重复。
- [高 · 模板] 20 套模板各补「关卡结算拍 + 关键题改造 + 单屏团队轮答」：每套至少 1 个关卡结算拍（1★/2★/3★，300–600ms 揭晓）；勾股定理、凸透镜成像、酸碱中和、分数入门加 ×2 风险题；光合作用、水循环加三选一道具卡；山居秋暝、丝绸之路、火场逃生加 Baamboozle 式无设备单屏轮答（2–4 队、≤24 题、教师点判定）；用 src/templates/helpers.ts 统一封装。
- [中 · 编辑器] 编辑器新增「课堂玩法」配置分组与校验：pacing、timerSec（5–240）、speedWeight（0–0.5）、bonusEveryN（2–10）、powerUps 白名单（5 选 3：50-50 / Eraser / Time Freeze / Immunity / 2X）、leaderboard（full / top5 / selfOnly，默认 top5）；在 src/shared/defaults.ts 写默认值、src/shared/validation.ts 写边界与旧文档迁移，侧栏实时显示一行规则摘要。
- [中 · 导出] 独立 HTML 导出新增三个玩法预设 exportPreset: 'board' \| 'booth' \| 'solo'：board=大字号 + 倒计时环 + 已答人数 + Top5/领奖台；booth=能量条 + 翻牌 + 错题重出；solo=无排行、可重做；纯逻辑零新增资源，保持离线可开。落点 src/shared/exportHtml.ts、src/runtime/export-entry.ts。
- [高 · UX/课堂] 排行榜礼仪与领奖台规格：课堂默认不公开完整排名（沿用第 01 轮）；结算只放 Top3 领奖台，按 3→2→1 每档 300ms 依次揭晓（总 2–3s，每课仅一次）；前 5 名带升降箭头，5 名外只显示本人分数与个人最好成绩；提供班级共同目标（如全班正确率 ≥80% 解锁彩带）作为兜底。
- [低 · 声音] 三拍音效绑定：答题拍（按下/答对/答错）、兑换拍（翻牌/开奖）、结算拍（领奖台）三段音效，倒计时最后 3 秒 tick；静音与 reduced-motion 同步降级（具体合成留给第 09 轮）。

### 6.5 第 08 轮：单设备 / 大屏多人玩法（pass-and-play、抢答锁存、双人分屏、分组代表、多点协作、无设备替代、键盘映射、公平轮换）

- [高 · 运行时] 新增运行时多人回合引擎（建议新文件 src/runtime/multiplayer.ts，由 player.ts 持有）：项目级 multiplayer 配置 { mode: 'passAndPlay' \| 'teamRelay' \| 'allPlay' \| 'buzzer' \| 'coop', seats: 2–8, turnOrder: 'shuffleBag' \| 'roundRobin' \| 'fixed', turnSeconds: 25, allowPass: true, showTeamBoard: true }；运行时维护 activeSeat、round.index、seat.<id>.score 变量（复用现有 variables / condition / branch / setVariable）；交接用全屏遮罩 + 420 ms 过渡 + 输入锁（屏蔽交接窗内点击）；HUD 显示当前 / 下一位 / 等待（1.02 / 1.0、0.82 / 0.72、0.82 / 0.62）与「轮到 P2 · 点击就绪」；无操作 30 s 弹「跳过本回合？」；所有状态可通过现有变量在任意页面读写，并随 export-entry 一起打包。
- [高 · 运行时] 新增抢答锁存节点/事件（buzzer）：属性 { keys: ['1','2','3','4'], armDelayMinMs: 0, armDelayMaxMs: 1000, reactionGraceMs: 150, answerSeconds: 5, tieMode: 'first' \| 'all', falseStart: 'warn' \| 'disallow', lockUntilReset: true }；流程：就绪 → 随机 arm 间隔 → GO 音画同步 → 用 event.timeStamp 记录首个按下（忽略 event.repeat）→ 锁存其余 → 显示 0.xxx s 反应时与答案倒计时 → 主持人 R 重置；误按按「第一次警告、第二次禁答本题」；键盘 1–8 与触摸热区均可用；仅当页面存在激活的 buzzer 节点时接管按键，避免与翻页键冲突。
- [高 · 运行时] 新增 All-Play 全队同时作答模式：每题展示「3、2、1—亮牌」（0.5–1.5 s/拍可调）+ 四色 A/B/C/D 大卡；主持人用 1–6 选队、Enter / Backspace 判对错；可选下注区（每题最高押当前分 20%）给落后队翻盘；每题后必接 1–2 句解释；个人分不上屏，只显示队总分与 +N 飘字。
- [高 · 运行时] 主持人快捷控制条与键位映射：在 player.ts 的 handleKeyDown 增加「主持模式」分支与屏幕角落的半透明键位卡（可关）：Enter=对、Backspace=错、Space/→=下一题、1–6=选队、R=重置抢答、P=暂停计时、F=全屏、Esc=退出；页面级 keyDown 交互与抢答节点优先，文本输入聚焦时让出；所有键位存项目设置并提供「恢复默认」；补 Playwright 键盘用例。
- [高 · 模板] 新增 2 套多人模板并注册到 meta.ts / loaders.ts / index.ts：src/templates/classroomQuizArena.ts「课堂抢答擂台」（2–6 队、4 轮 × 3–4 题、含 1 道下注题、抢答与 all-play 混合、团队榜与领奖台结算）与 src/templates/teamRelayLab.ts「分组实践接力」（4 组轮流做动手帧 + 过场）；两套模板都带开局分组页与主持流程卡页。
- [高 · 模板] 给 11 套教学模板增加「课堂多人」变体（可在 TemplateCustomizeDialog 一键切换）：光合作用→两队配对原料/产物接力；勾股定理→两队抢答斜边或摆面积拼图；山居秋暝→轮流补诗句 + 飞花令（pass-and-play）；凸透镜成像→两组轮流调焦距猜成像；丝绸之路→两队接力拖路线；水循环→四队举牌排环节顺序；酸碱中和→两队轮流选试剂滴到终点；分数入门→2 人分屏比大小；火场逃生→4 组接力选逃生路线；Python 入门→两队读代码抢答输出；机场英语→2 人分屏角色扮演。每套至少 1 个「分组代表上前」帧 + 1 个「全员亮牌」帧 + 团队结算。
- [高 · 编辑器] 编辑器新增「课堂多人」配置面板（ProjectSettingsDialog.vue 新页签）：模式、队伍数 2–6、队名/颜色/图标、随机顺序算法、回合时长 10–60 s、抢答键位、arm delay、反应宽限、并列规则、是否公开团队榜、是否允许 pass；画布上实时预览「轮到 P1」HUD 与颜色；在 src/shared/types.ts 增加 multiplayer 字段（带默认值与 validation.ts 校验，写入 defaults.ts），复制项目/模板时保持。
- [中 · 编辑器] TemplateCustomizeDialog.vue 增加「课堂玩法」步骤与「抽签袋」编辑器：三步向导（选模式 → 队数/队名 → 规则开关），可导入学生名单 CSV 生成抽签袋（无放回，显示「还剩 X/Y」，每轮轮换起点并避免上轮末 = 下轮首）；支持 warm-call 预告 2 s 与「可跳过」、do-not-call 名单；不显示个人分。
- [高 · 导出] 导出 HTML 内嵌多人能力与「课堂启动页」：src/shared/exportHtml.ts 与 src/runtime/export-entry.ts 打进多人回合引擎、抢答节点、主持快捷键、触摸热区与本地设置（队名/音量/静音）；导出首屏提供「选择模式 → 队数 → 全屏」；内嵌一份可打印《主持流程卡》（开局分工、回合规则、判分键位、紧急重置、时间分配）；reduced-motion 下取消震屏/粒子但保留状态文字与颜色；保持单文件离线可用。
- [中 · 导出] 导出后「设备自检」页（ExportDialog.vue 提供「如何上课」说明 + 运行时自检浮层）：检测 navigator.maxTouchPoints、全屏 API、WebAudio 与 1–8 抢答键是否被占用；显示「本机支持 N 点触控 / 可全屏 / 声音可用」；maxTouchPoints<2 时自动把多点协作节点降级为 Space/Enter 确认；提醒教师先在教室实距试一次字号。
- [高 · 声音] 多人专属 WebAudio 合成音效组（沿用第 09 轮音效合成器规划，建议落在 src/runtime/audio.ts）：6 个队伍音高（C5/D5/E5/G5/A5/C6）；轮次开始提示 ≤300 ms；抢答锁存「咔」≤120 ms + 队色音高；GO 统一高音；抢跑/误按低音蜂鸣；正确/错误 ≤400 ms；最后 5 s 每秒滴答；领奖台 1.2–1.8 s；同屏最多 3 层叠加；默认音量 60%、持久化静音；提供「安静模式」。
- [高 · UX/课堂] 投影可读性与「四重身份」队色系统：定义 6 队色（P1 #E5484D、P2 #3B82F6、P3 #F5C518、P4 #22C55E、P5 #A855F7、P6 #F97316）+ 编号 + 图标 + 队名；1920×1080 基线下正文 ≥40 px、次要 ≥28 px、队名/分数/倒计时 ≥48 px；对比度 ≥7:1；个人控件放画面边缘（左/右/底），中央留给共享舞台；给模板提供「大屏字号」一键放大预设并保留安全边距。
- [中 · 运行时] 两人竖分分屏（仅 2 人）：runtime 增加 split 布局容器（左/右各 ≥45% 宽、等面积、中线分隔、镜像朝向可选）；共享比分居中置顶；特效强度按座位数降级（2 人 ×0.8、4 人 ×0.5）；提供「交换边/镜像」开关；3 人以上不提供分屏，改用共享舞台 + 角落座位卡；最小版本可用 group 节点 + 变量克隆实现。
- [中 · 运行时] 多点触摸协作节点（co-op hold / vote）：2–4 人同时按住各自座位热区 800–1200 ms 触发「开始/提交/下一关」，进度环按人数均分、缺一不可；或全员投票（每座位一个圆点，显示 n/N 与 10 s 倒计时）；用 Map<pointerId> 追踪、pointercancel 清理；每页最多 1 个协作节点；maxTouchPoints<2 或鼠标环境自动降级为 Space/Enter 并提示。
- [中 · 运行时] 无设备应答组件（hand-signal response）：屏幕放大展示 A/B/C/D 四色卡与手势图示（1–4 指、拇指上/下、A–D 手语），内置「3、2、1—亮牌」倒计时（0.5–1.5 s/拍，可关；关掉即 Classic Unplugged 讨论模式）；主持人按 1–4 记录各组选择（柱状计数），结果页只显示班级分布不点名；附「站到教室四角」分区图示；单题节奏 8–15 s（思考 3–5 s）。
- [中 · UX/课堂] 公平轮换与随机工具（shuffle bag + 抽签袋 UI）：新增「随机抽取」动作/节点：选项池、无放回、剩余计数、每轮重洗防缝接重复（交换首项）、轮换起点防 flip-flop；显示「下一位：第 2 组」与「还剩 X/Y」；提供「按学号/按排列/指定顺序」；被抽者答对或 pass 后本轮出池；warm-call 预告 2 s；由现有 setVariable/branch 与模板绑定。
- [低 · 运行时] 回合超时宽容处理：到 0 前 3 s 变红 + 蜂鸣，到 0 自动轮转并弹出主持人「再给 10 s」按钮；超时记「未答」不扣分；同一队连续 2 次超时才自动跳过；把超时事件记入变量（timeouts.<seat>），结算页只展示参与度而非惩罚。
- [低 · 声音] 课堂音量与场景预设：默认总音量 60%，提供「安静模式」（仅节奏音与倒计时）与「课间/公开课一键静音」；队色音高可按需关闭（只用统一提示音）；设置持久化到 localStorage 并随导出 HTML 生效；与第 09 轮音效方案统一字段。

### 6.6 08 课堂团队模式与合作学习（分组积分、组内角色、轮流操作与传递设备、共同目标、同伴互评、随机分组公平性、搭便车缓解、合作游戏机制）

- [高 · 运行时] 团队会话内核（TeamSession）：在 src/runtime 新增 teamSession.ts 与 Pinia store，作为可开关的顶层『课堂团队模式』状态：teams(2–6)×members(2–6)、编号/角色/贡献计数/个人基线、teamShield(默认3)、round/turnIndex、teamProgress(0–100%)、goalProgress(全班共斗)。21 类互动节点通过一个 teamBinding 字段挂到当前回合；导出 HTML 同样内置。字段入 src/shared/types.ts + defaults.ts，旧项目缺省关闭、零回归。
- [高 · 运行时] 回合归属与交接仪式（Pass & Play）：进入任一互动节点前，若团队模式开启则显示全屏交接遮罩——0.5s 滑入（『请把设备交给 3 号』+编号+队色+头像）、3-2-1 倒数 0.8s、点击/空格确认后揭开；遮罩期间屏蔽 input；操作窗口默认 15s（可配 10–30s），最后 3s 进度环变红+滴答；超时自动递给下一位并记录。可开启『遮挡私密内容』供 KTANE 式单人线索题使用。
- [高 · 运行时] 双投票（Peer Instruction）编排：新增 vote2 模式——第 1 票个人私下提交且不显示分布；实时算首答正确率：<30% 直接讲解跳过讨论，30–85% 进入 8s（5–20s 可配）组内讨论倒计时，>85% 直接团队确认；第 2 票团队提交；结束显示『个人→团队』两段柱状对比与『因讨论改对 N 人』。阈值/时长在节点配置中可改，默认对齐第 01 轮 80–85% 成功率经验。
- [高 · 运行时] 进步分与团队计分预设：个人进步分 = clamp((本轮正确率 − 个人基线)/0.6, 0, 1)×100（首轮用前测，之后用本人上一轮）；团队轮得分 = 0.60×团队正确率 + 0.25×进步分均值 + 0.15×互助分（讲解/纠错/助攻，封顶 20）。提供 4 个预设：公平型（上述）、竞速型（0.7 正确率+0.3 速度）、共斗型（只看全班共斗条）、合作型（0.4 正确率+0.3 进步+0.3 互助）；界面显示公式而非黑箱。
- [中 · 运行时] 不归零的容错与复活题：团队默认 3 点护盾；答错扣 1 点（停顿 ≤1.2s、轻震屏、飘字『护盾 −1』），已得进度不清零；护盾归零触发『复活挑战』（从错题池抽 1 题，答对返还 1 点并继续）；教师可按 R 重置本题护盾。不把『全队归零』作为默认；若模板作者坚持归零，编辑器二次确认并提示 Quizlet Live 的甩锅反馈。
- [中 · 运行时] 全班共斗条（Boss/共同目标）：屏幕顶部常驻共斗条（氛围值/氧气瓶/灯塔亮度），所有队伍答对都推进、答错只停滞不倒退；达标线从 [80%, 85%, 90%] 随机抽且结算前隐藏；达标触发全班共享胜利动画（复用第 07 轮结算演出，1.5–3s），未达标直接『再来一轮』无需重开；共斗模式下不显示队间排名。
- [高 · 模板] 4 套『4 人接力』模板改造：把 光合作用 / 水循环 / 酸碱中和 / 火场逃生 改为 4 棒接力——每棒 1 个 ≤15s 的交互且只给该棒队员关键信息。例：光合作用 1 号选光反应场所、2 号拖拽原料、3 号连线产物、4 号用『团队解释』题复述总反应式；棒间插入 0.4s 交接动画与角色提示；整轮 4–6 分钟，结算显示『本队最默契一棒』。
- [中 · 模板] KTANE 式『盲讲双人』模板：为 凸透镜成像（一人看物距/光路图，一人看成像规律表）与 丝绸之路（一人看地形图，一人看物产/气候卡）各做一套 2 人信息拆分模板：每人只看到自己的卡片，按『描述→复述→确认→操作』三步沟通；内置 3 句提示卡（『你看到的是什么形状？』『我复述一遍……对吗？』）；2 次错误后把关键线索广播给双方避免卡死；保证每题都有『某人看不到但必需』的信息。
- [高 · 编辑器] 团队模式设置面板：项目级开关『课堂团队模式』——分队方式（手动/纯随机/分层随机/按前测成绩）、队伍数 2–6、每队 2–6 人、角色卡（默认 4 角色，可切 6 角色）、计分预设、是否公开团队榜（默认关）、个人贡献可见范围（本队/仅教师）、讨论窗 5–20s（默认 8s）、每回合操作时长 10–30s（默认 15s）、角色轮换（每 2 回合/每 4 分钟）、是否允许『再洗』（最多 3 次）；实时显示『每队基线差 %』，超过 10% 给黄色提醒。
- [中 · 编辑器] 分层随机分组器与一键分组卡：读取上一轮成绩或前测/自评，按 3 层（高/中/低，各约 1/3）排序 → 各层内 Fisher-Yates 抽签依次填队（4 人队建议 1 高 2 中 1 低）；结果可拖拽微调；目标『队间基线极差 <10%』；一键生成 A4 打印页：分组表 + 角色卡（4/6 张）+ KTANE 式线索卡 + 记分表，打印时隐藏舞台。
- [高 · 导出] 离线可打印团队包：standalone HTML 导出时内联 @media print 区块——第 1 页分组/记分表、第 2 页 4 张角色卡（带裁切线）、第 3 页线索卡（可对折）；纯 CSS 无图片，打印时不渲染 Pixi 舞台；导出选项『附带课堂团队包（+约 3–5 KB）』。开箱即用：不依赖网络、账号、学生手机。
- [中 · 导出] 教师键盘控制台与无鼠标主持：导出页加 keydown 监听——1–6 给对应队加分/确认、空格下一拍、R 重洗本轮、T 暂停计时、S 静音；键位在『教师控制台』折叠面板里可见；同时提供等价鼠标按钮（键盘可达性）。让老师站讲台前单手主持，不必回电脑前点鼠标。
- [高 · UX/课堂] 投影团队 HUD：顶栏『轮次 2/6 \| 当前队色块 \| 当前操作者编号（≥72px） \| 倒计时环』；左侧纵向队伍列表：队名（≥48px）+ 相对进度条（不给数字分）+ 3 颗护盾；顶部共斗条（若开启）。8m 可读：正文 ≥48px、倒计时 ≥96px；4 色色盲友好（蓝 #2E7DFF / 橙 #FF8A2B / 绿 #2DB36A / 紫 #8B5CF6，避免红绿对）；reduced-motion 时冲刺动画降级为淡入。
- [中 · UX/课堂] 团队复盘页与『高光时刻』：结算不用个人排名，改 3 张高光卡（如『3 号在 8s 内纠正了 2 号』『全队互助分 12/20』『护盾一粒未失』）；每人一行『本轮角色 + 贡献计数』；底部一句『下一轮角色将轮换：……』；可打印/截图；配合第 07 轮加冕演出但控制在 2–3s（小节级）。
- [低 · 声音] 团队音效家族：新增 5 个短音（≤400ms）——交接铃 350ms、倒数最后 3s 滴答 80ms、团队连击（沿用第 01 轮 3/6/9 连档，多声部上行）、护盾吸收 200ms 低通、共斗达标 1.2s 和弦；同一 1.5s 窗口最多叠 2 层；遵守第 02 轮 WCAG 3 闪/秒与 reduced-motion；课堂多队同时操作时设总音量上限与一键静音。

## 七、对应运行时 / 模板 / 编辑器文件（待设计定稿阶段汇总）

- 运行时：`src/runtime/player.ts`、`animator.ts`、`styles.ts`、`basicViews.ts`、`quizView.ts`、`matchingView.ts`、`sortableView.ts`、`fillBlankView.ts`、`sliderView.ts`、`stepperView.ts`、`timerView.ts`、`tabsView.ts`、`effectView.ts`、`export-entry.ts`
- 共享类型与校验：`src/shared/types.ts`、`defaults.ts`、`validation.ts`、`transitionOptions.ts`、`animationPresets.ts`（如存在）
- 编辑器：`src/components/editor/*`、`src/stores/editor.ts`、`InspectorPanel.vue`、`AnimationPanel.vue`、`TimelinePanel.vue`
- 模板：`src/templates/*`（20 套，优先 11 套教学课件与组件奇境）
- 导出：`vite.runtime.config.ts`、`src/lib/exportExtras.ts`、导出 HTML 独立验证

