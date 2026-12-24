/**
 * 内置模板元信息类型：首页模板库卡片与创建流程共用。
 */

import type { Project } from '@/shared/types';

export type TemplateCategory = '教学课件' | '功能演示' | '内容汇报';

export interface ProjectTemplateMeta {
  id: string;
  title: string;
  category: TemplateCategory;
  description: string;
  tags: string[];
  pages: number;
  /** 模板封面主色 */
  accent: string;
  /** 模板封面辅助色 */
  accent2: string;
  /** 首页卡片上的封面徽标文字 */
  coverKicker: string;
  /** 首页卡片上的大标题 */
  coverTitle: string;
  /** 创建一份可编辑的项目副本 */
  create: () => Project;
}
