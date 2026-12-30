/**
 * 模板构建函数动态加载器：首页按需 import 具体模板模块，
 * 避免首次打开首页就加载全部 33 套模板代码，减小初始包体积。
 */

import type { Project } from '@/shared/types';
import { applyInteractivityLayers } from './interactivityLayers';

type TemplateFactory = () => Project;

const loaders: Record<string, () => Promise<TemplateFactory>> = {
  photosynthesis: async () => (await import('./photosynthesis')).createPhotosynthesisTemplate,
  flowpilot: async () => (await import('./flowpilot')).createFlowPilotTemplate,
  'annual-review': async () => (await import('./annualReview')).createAnnualReviewTemplate,
  pythagoras: async () => (await import('./pythagoras')).createPythagorasTemplate,
  'poem-mountain-autumn': async () => (await import('./poemMountainAutumn')).createPoemMountainAutumnTemplate,
  'english-airport': async () => (await import('./englishAirport')).createEnglishAirportTemplate,
  'optics-lens': async () => (await import('./opticsLens')).createOpticsLensTemplate,
  'silk-road': async () => (await import('./silkRoad')).createSilkRoadTemplate,
  'water-cycle': async () => (await import('./waterCycle')).createWaterCycleTemplate,
  'delivery-sop': async () => (await import('./deliverySop')).createDeliverySopTemplate,
  'pulse-3-dashboard': async () => (await import('./pulseDashboard')).createPulseDashboardTemplate,
  'tea-consumer-insight': async () => (await import('./teaConsumerInsight')).createTeaConsumerInsightTemplate,
  'chemistry-neutralization': async () => (await import('./chemistryNeutralization')).createChemistryNeutralizationTemplate,
  'fraction-intro': async () => (await import('./fractionIntro')).createFractionIntroTemplate,
  'fire-safety': async () => (await import('./fireSafety')).createFireSafetyTemplate,
  'flowpilot-quickstart': async () => (await import('./flowpilotQuickstart')).createFlowpilotQuickstartTemplate,
  'seed-pitch': async () => (await import('./seedPitch')).createSeedPitchTemplate,
  'python-basics': async () => (await import('./pythonBasics')).createPythonBasicsTemplate,
  'editor-onboarding': async () => (await import('./editorOnboarding')).createEditorOnboardingTemplate,
  'component-gallery': async () => (await import('./componentGallery')).createComponentGalleryTemplate,
  'quarterly-review': async () => (await import('./quarterlyReview')).createQuarterlyReviewTemplate,
  'ev-charging-research': async () => (await import('./evChargingResearch')).createEvChargingResearchTemplate,
  'investment-promotion': async () => (await import('./investmentPromotion')).createInvestmentPromotionTemplate,
  'javascript-dom': async () => (await import('./javascriptDom')).createJavascriptDomTemplate,
  'sql-queries': async () => (await import('./sqlQueries')).createSqlQueriesTemplate,
  'sorting-algorithms': async () => (await import('./sortingAlgorithms')).createSortingAlgorithmsTemplate,
  'live-commerce': async () => (await import('./liveCommerce')).createLiveCommerceTemplate,
  'ecommerce-service': async () => (await import('./ecommerceService')).createEcommerceServiceTemplate,
  'first-aid-cpr': async () => (await import('./firstAidCpr')).createFirstAidCprTemplate,
  'financial-statements': async () => (await import('./financialStatements')).createFinancialStatementsTemplate,
  'contract-review': async () => (await import('./contractReview')).createContractReviewTemplate,
  'lean-manufacturing': async () => (await import('./leanManufacturing')).createLeanManufacturingTemplate,
  'tour-guide': async () => (await import('./tourGuide')).createTourGuideTemplate,
};

/** 按模板 ID 动态加载构建函数，未知 ID 返回 null */
export async function loadTemplateFactory(id: string): Promise<TemplateFactory | null> {
  const loader = loaders[id];
  if (!loader) return null;
  const factory = await loader();
  // 与首页同步模板入口一致：模板工厂产出后统一叠加互动增强层
  return () => applyInteractivityLayers(id, factory());
}

/** 动态加载并直接创建模板项目 */
export async function createProjectFromTemplateId(id: string): Promise<Project | null> {
  const factory = await loadTemplateFactory(id);
  return factory ? factory() : null;
}
