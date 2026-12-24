/**
 * 内置模板库：教学课件、功能演示与内容汇报三类共 12 套示例项目，
 * 覆盖传统演示节点与步骤条、滑块、代码块、填空题、拖拽排序、连线配对等互动题型节点。
 */

import type { ProjectTemplateMeta } from './types';
import { createPhotosynthesisTemplate } from './photosynthesis';
import { createFlowPilotTemplate } from './flowpilot';
import { createAnnualReviewTemplate } from './annualReview';
import { createPythagorasTemplate } from './pythagoras';
import { createPoemMountainAutumnTemplate } from './poemMountainAutumn';
import { createEnglishAirportTemplate } from './englishAirport';
import { createOpticsLensTemplate } from './opticsLens';
import { createSilkRoadTemplate } from './silkRoad';
import { createWaterCycleTemplate } from './waterCycle';
import { createDeliverySopTemplate } from './deliverySop';
import { createPulseDashboardTemplate } from './pulseDashboard';
import { createTeaConsumerInsightTemplate } from './teaConsumerInsight';

export type { ProjectTemplateMeta, TemplateCategory } from './types';

export const PROJECT_TEMPLATES: ProjectTemplateMeta[] = [
  {
    id: 'photosynthesis',
    title: '光合作用：把阳光变成养分',
    category: '教学课件',
    description: '高中生物互动课件：反应式拆解、光反应与暗反应对比、影响因素图表与随堂测验，适合课堂投影讲解。',
    tags: ['互动课件', '标签页', '翻转卡片', '随堂测验', '热点提示'],
    pages: 7,
    accent: '#14532D',
    accent2: '#F4B740',
    coverKicker: '高中生物 · 必修一',
    coverTitle: '光合作用',
    create: createPhotosynthesisTemplate,
  },
  {
    id: 'flowpilot',
    title: 'FlowPilot 产品功能演示',
    category: '功能演示',
    description: '虚构团队协作产品 FlowPilot 的发布演示：痛点对比、界面模拟、三步流程、成效图表与热点导览。',
    tags: ['产品发布', '界面模拟', '显隐切换', '热点导览', '数据图表'],
    pages: 7,
    accent: '#0B1B1F',
    accent2: '#5FD3C4',
    coverKicker: 'PRODUCT LAUNCH 2026',
    coverTitle: 'FlowPilot',
    create: createFlowPilotTemplate,
  },
  {
    id: 'annual-review',
    title: '2026 年度业务复盘',
    category: '内容汇报',
    description: '年度经营汇报：核心指标数字滚动、收入趋势、业务结构与区域对比图表、重点项目表格与明年规划。',
    tags: ['年度汇报', '数字滚动', '折线图', '环形图', '表格'],
    pages: 8,
    accent: '#0F2E2B',
    accent2: '#F4B740',
    coverKicker: 'ANNUAL REVIEW 2026',
    coverTitle: '年度业务复盘',
    create: createAnnualReviewTemplate,
  },
  {
    id: 'pythagoras',
    title: '勾股定理：直角三角形三边的关系',
    category: '教学课件',
    description: '数学教学示例课件：8 页覆盖 15 类节点、全部 13 种交互动作、6 类节点事件、4 类页面事件、6 组动画预设与多种图表，既讲勾股定理，也展示平台功能。',
    tags: ['数学课件', '功能示例', '图表', '标签页', '随堂测验'],
    pages: 8,
    accent: '#1F2D4A',
    accent2: '#E4572E',
    coverKicker: '人教版八年级数学 · 第 17 章',
    coverTitle: '勾股定理',
    create: createPythagorasTemplate,
  },
  {
    id: 'poem-mountain-autumn',
    title: '山居秋暝：在王维的诗里看见一幅画',
    category: '教学课件',
    description: '以《山居秋暝》为例的初中古诗词赏析课件：从朗读节奏、意象寻踪到四联赏析与主旨探究逐层展开，配朗读计时、联句切换与意象热点。互动环节提供四联偏好投票、条件分支点评、默写填空题与随堂检测，帮助学生在诗句中看见画面。',
    tags: ['古诗词', '互动课件', '标签页', '填空题', '条件分支'],
    pages: 8,
    accent: '#1C1A17',
    accent2: '#B33A2B',
    coverKicker: '初中语文 · 古诗词赏析',
    coverTitle: '山居秋暝',
    create: createPoemMountainAutumnTemplate,
  },
  {
    id: 'english-airport',
    title: 'At the Airport：机场出行英语情景课',
    category: '教学课件',
    description: '机场出行情景英语课件：围绕值机、安检、登机等场景组织对话、词汇翻卡与步骤条学习进度，搭配口语任务清单与连线配对练习。通过进度反馈、条件分支与计时活动，让学生在情景中完成听说任务。',
    tags: ['英语口语', '情景教学', '步骤条', '连线配对', '随堂测验'],
    pages: 8,
    accent: '#132B3E',
    accent2: '#F25C3D',
    coverKicker: 'TRAVEL ENGLISH · 情景口语',
    coverTitle: 'At the Airport',
    create: createEnglishAirportTemplate,
  },
  {
    id: 'optics-lens',
    title: '探究凸透镜成像规律',
    category: '教学课件',
    description: '初中物理凸透镜成像探究课件：用滑块调节物距、动态文本实时反馈成像区间，配合光路示意、数据表格与成像规律折线图。设置规律归纳翻转卡、分支讲解与填空检测，适合课堂探究与分组实验。',
    tags: ['物理实验', '滑块', '动态文本', '折线图', '填空题'],
    pages: 8,
    accent: '#0A1220',
    accent2: '#FFD166',
    coverKicker: '初中物理 · 光学实验',
    coverTitle: '凸透镜成像',
    create: createOpticsLensTemplate,
  },
  {
    id: 'silk-road',
    title: '丝绸之路：一条路，连接东西方',
    category: '教学课件',
    description: '初中历史丝绸之路课件：串联路线图热点、沿线城市标签页、物产与文化交流表格和六维对比雷达图，并加入步骤条与排序练习。通过热点导览、拖拽排序、连线配对与随堂检测，理解东西方文明交流的意义。',
    tags: ['历史课件', '雷达图', '步骤条', '拖拽排序', '连线配对'],
    pages: 9,
    accent: '#8C4A2F',
    accent2: '#2A7F86',
    coverKicker: '初中历史 · 七年级上册',
    coverTitle: '丝绸之路',
    create: createSilkRoadTemplate,
  },
  {
    id: 'water-cycle',
    title: '水循环：一滴水的环球旅行',
    category: '教学课件',
    description: '初中地理水循环课件：沿着蒸发、水汽输送、降水与径流追踪一滴水的旅行，结合环形图与折线图理解水循环环节和水量分布。提供植被覆盖率滑块、步骤条、拖拽排序、连线配对与情景分支，便于课堂互动探究。',
    tags: ['地理课件', '水循环', '滑块', '拖拽排序', '连线配对'],
    pages: 8,
    accent: '#0A4D68',
    accent2: '#38BDF8',
    coverKicker: '初中地理 · 水圈',
    coverTitle: '水循环',
    create: createWaterCycleTemplate,
  },
  {
    id: 'delivery-sop',
    title: '项目交付 SOP：从签约到验收的 7 步',
    category: '功能演示',
    description: '项目交付流程培训演示：用步骤条串起从签约到验收的 7 个阶段，配检查清单、异常场景分支、代码块配置示例与进度反馈。内置排序校验、验收连线与流程测验，适合新员工培训与交付复盘。',
    tags: ['流程培训', 'SOP', '步骤条', '代码块', '拖拽排序'],
    pages: 7,
    accent: '#1E3A5F',
    accent2: '#F97316',
    coverKicker: 'OPERATIONS · SOP 01',
    coverTitle: '项目交付 SOP',
    create: createDeliverySopTemplate,
  },
  {
    id: 'pulse-3-dashboard',
    title: 'Pulse 3.0 产品更新与运营数据大屏',
    category: '内容汇报',
    description: '产品发布与运营数据大屏：整合核心指标、多类图表（折线、条形、面积、散点、环形、柱状、雷达）、更新阶段步骤条与代码接入示例。支持阶段切换、条件分支说明与沉浸式全屏展示，适合发布会与经营例会。',
    tags: ['数据大屏', '产品更新', '多图表', '步骤条', '代码块'],
    pages: 9,
    accent: '#050A14',
    accent2: '#22D3EE',
    coverKicker: 'PRODUCT UPDATE · PULSE 3.0',
    coverTitle: '产品更新与运营大屏',
    create: createPulseDashboardTemplate,
  },
  {
    id: 'tea-consumer-insight',
    title: '2026 新茶饮消费趋势调研',
    category: '内容汇报',
    description: '新茶饮消费趋势调研汇报：以人群画像标签页、多类图表与表格呈现消费偏好、价格带与品类增长，配合连线配对梳理人群与需求。通过动态文本联动人群切换，适合市场分析与方案汇报。',
    tags: ['消费调研', '趋势分析', '雷达图', '连线配对', '动态文本'],
    pages: 8,
    accent: '#0F3D3E',
    accent2: '#FFD84D',
    coverKicker: 'CONSUMER INSIGHT 2026',
    coverTitle: '一杯茶的生意',
    create: createTeaConsumerInsightTemplate,
  },
];

/** 按 ID 查找模板元信息 */
export function getTemplateById(id: string): ProjectTemplateMeta | undefined {
  return PROJECT_TEMPLATES.find((item) => item.id === id);
}
