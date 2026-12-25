/**
 * 内置模板元信息类型：首页模板库卡片与创建流程共用。
 */

import type { Project } from '@/shared/types';

export type TemplateCategory = '教学课件' | '功能演示' | '内容汇报';

/** 模板适用学段：用于首页学段筛选与卡片展示 */
export type TemplateLevel = '小学' | '初中' | '高中' | '通用' | '职场';

/** 模板展示元信息（不含构建函数，便于首页按需加载模板实现） */
export interface TemplateMeta {
  id: string;
  title: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  pages: number;
  /** 适用学段与学科，例如「高中生物 · 必修一」 */
  stage?: string;
  /** 学段归类，用于首页按学段筛选 */
  level?: TemplateLevel;
  /** 学科或主题领域，例如「生物」「产品」「汇报」 */
  subject?: string;
  /** 同系列模板标识，用于首页显示系列标签与相关推荐 */
  series?: string;
  /** 建议课时（分钟），与逐页演讲者备注中的时长合计保持一致 */
  durationMin?: number;
  /** 模板封面主色 */
  accent: string;
  /** 模板封面辅助色 */
  accent2: string;
  /** 首页卡片上的封面徽标文字 */
  coverKicker: string;
  /** 首页卡片上的大标题 */
  coverTitle: string;
}

/** 带同步构建函数的模板元信息，供测试与需要同步创建的调用方使用 */
export interface ProjectTemplateMeta extends TemplateMeta {
  /** 创建一份可编辑的项目副本 */
  create: () => Project;
}
