/**
 * 存储层公共类型：在存储适配层、文件后端与界面弹窗之间共享，避免模块循环依赖。
 */

import type { Project } from '@/shared/types';

/** 项目历史版本记录：project 为完整项目快照，createdAt 为毫秒时间戳 */
export interface ProjectVersionRecord {
  id: string;
  projectId: string;
  createdAt: number;
  label: string;
  project: Project;
}

/** 文件存储中的可复用资产类别：我的模板与我的组件 */
export type SnippetKind = 'page-templates' | 'components';

/** 统计数据目录占用的结果 */
export interface StorageStats {
  directory: string;
  bytes: number;
  projects: number;
  versions: number;
}

/** 当前生效的存储后端信息，供首页数据存储弹窗展示 */
export interface StorageInfo {
  kind: 'desktop' | 'dev-file' | 'browser';
  label: string;
  directory: string;
  canChangeDirectory: boolean;
  canOpenDirectory: boolean;
}
