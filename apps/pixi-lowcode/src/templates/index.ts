/**
 * 内置模板库：教学课件、功能演示、内容汇报与行业实务共 33 套示例项目，每套 30 页。
 * 元信息来自 meta.ts（首页轻量使用），本文件补充同步构建函数供测试与内部调用。
 */

import type { Project } from '@/shared/types';
import { applyInteractivityLayers } from './interactivityLayers';
import { PROJECT_TEMPLATE_METAS } from './meta';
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
import { createChemistryNeutralizationTemplate } from './chemistryNeutralization';
import { createFractionIntroTemplate } from './fractionIntro';
import { createFireSafetyTemplate } from './fireSafety';
import { createFlowpilotQuickstartTemplate } from './flowpilotQuickstart';
import { createSeedPitchTemplate } from './seedPitch';
import { createPythonBasicsTemplate } from './pythonBasics';
import { createEditorOnboardingTemplate } from './editorOnboarding';
import { createComponentGalleryTemplate } from './componentGallery';
import { createQuarterlyReviewTemplate } from './quarterlyReview';
import { createEvChargingResearchTemplate } from './evChargingResearch';
import { createInvestmentPromotionTemplate } from './investmentPromotion';
import { createJavascriptDomTemplate } from './javascriptDom';
import { createSqlQueriesTemplate } from './sqlQueries';
import { createSortingAlgorithmsTemplate } from './sortingAlgorithms';
import { createLiveCommerceTemplate } from './liveCommerce';
import { createEcommerceServiceTemplate } from './ecommerceService';
import { createFirstAidCprTemplate } from './firstAidCpr';
import { createFinancialStatementsTemplate } from './financialStatements';
import { createContractReviewTemplate } from './contractReview';
import { createLeanManufacturingTemplate } from './leanManufacturing';
import { createTourGuideTemplate } from './tourGuide';

export type { ProjectTemplateMeta, TemplateCategory, TemplateLevel, TemplateMeta } from './types';
export { PROJECT_TEMPLATE_METAS } from './meta';
export { createProjectFromTemplateId, loadTemplateFactory } from './loaders';

const FACTORIES: Record<string, () => Project> = {
  photosynthesis: createPhotosynthesisTemplate,
  flowpilot: createFlowPilotTemplate,
  'annual-review': createAnnualReviewTemplate,
  pythagoras: createPythagorasTemplate,
  'poem-mountain-autumn': createPoemMountainAutumnTemplate,
  'english-airport': createEnglishAirportTemplate,
  'optics-lens': createOpticsLensTemplate,
  'silk-road': createSilkRoadTemplate,
  'water-cycle': createWaterCycleTemplate,
  'delivery-sop': createDeliverySopTemplate,
  'pulse-3-dashboard': createPulseDashboardTemplate,
  'tea-consumer-insight': createTeaConsumerInsightTemplate,
  'chemistry-neutralization': createChemistryNeutralizationTemplate,
  'fraction-intro': createFractionIntroTemplate,
  'fire-safety': createFireSafetyTemplate,
  'flowpilot-quickstart': createFlowpilotQuickstartTemplate,
  'seed-pitch': createSeedPitchTemplate,
  'python-basics': createPythonBasicsTemplate,
  'editor-onboarding': createEditorOnboardingTemplate,
  'component-gallery': createComponentGalleryTemplate,
  'quarterly-review': createQuarterlyReviewTemplate,
  'ev-charging-research': createEvChargingResearchTemplate,
  'investment-promotion': createInvestmentPromotionTemplate,
  'javascript-dom': createJavascriptDomTemplate,
  'sql-queries': createSqlQueriesTemplate,
  'sorting-algorithms': createSortingAlgorithmsTemplate,
  'live-commerce': createLiveCommerceTemplate,
  'ecommerce-service': createEcommerceServiceTemplate,
  'first-aid-cpr': createFirstAidCprTemplate,
  'financial-statements': createFinancialStatementsTemplate,
  'contract-review': createContractReviewTemplate,
  'lean-manufacturing': createLeanManufacturingTemplate,
  'tour-guide': createTourGuideTemplate,
};

export const PROJECT_TEMPLATES: ProjectTemplateMeta[] = PROJECT_TEMPLATE_METAS.map((meta) => {
  const create = FACTORIES[meta.id];
  if (!create) throw new Error(`模板 ${meta.id} 缺少构建函数`);
  return { ...meta, create: () => applyInteractivityLayers(meta.id, create()) };
});

/** 按 ID 查找模板元信息 */
export function getTemplateById(id: string): ProjectTemplateMeta | undefined {
  return PROJECT_TEMPLATES.find((item) => item.id === id);
}
