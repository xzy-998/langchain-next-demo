/**
 * 项目列表状态：管理本地项目的新建、复制、导入、删除与按更新时间刷新。
 */

import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { createId } from '@/shared/ids';
import type { Project } from '@/shared/types';
import { safeFileName } from '@/shared/format';
import { parseProjectFile } from '@/shared/validation';
import { deleteProject, getProject, listProjects, putProject } from '@/lib/storage';
import { useToastStore } from './toast';

export const useProjectsStore = defineStore('projects', () => {
  const toast = useToastStore();
  const projects = ref<Project[]>([]);
  const loading = ref(true);
  const loadError = ref('');

  const sortedProjects = computed(() =>
    [...projects.value].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0)),
  );

  /** 从本地存储重新读取项目列表 */
  async function refresh(): Promise<void> {
    loading.value = true;
    loadError.value = '';
    try {
      projects.value = await listProjects();
    } catch (error) {
      loadError.value = error instanceof Error ? error.message : '读取本地项目失败';
    } finally {
      loading.value = false;
    }
  }

  /** 保存一个新建项目并加入列表头部 */
  async function saveNewProject(project: Project): Promise<Project> {
    await putProject(project);
    projects.value = [project, ...projects.value.filter((item) => item.id !== project.id)];
    return project;
  }

  /** 复制已有项目为新项目 */
  async function duplicateProject(id: string): Promise<Project | null> {
    const source = await getProject(id);
    if (!source) {
      toast.error('未找到要复制的项目');
      return null;
    }
    const now = new Date().toISOString();
    const copy: Project = JSON.parse(JSON.stringify(source)) as Project;
    copy.id = createId('proj');
    copy.name = `${source.name} 副本`;
    copy.createdAt = now;
    copy.updatedAt = now;
    await putProject(copy);
    await refresh();
    return copy;
  }

  /** 删除本地项目 */
  async function removeProject(id: string): Promise<void> {
    await deleteProject(id);
    projects.value = projects.value.filter((item) => item.id !== id);
  }

  /** 从 JSON 文本或文件导入项目，成功后返回项目 */
  async function importFromText(text: string): Promise<Project> {
    const parsed = parseProjectFile(text);
    const now = new Date().toISOString();
    parsed.id = createId('proj');
    parsed.createdAt = parsed.createdAt || now;
    parsed.updatedAt = now;
    await putProject(parsed);
    await refresh();
    return parsed;
  }

  /** 读取用户选择的项目 JSON 文件并导入 */
  async function importFromFile(file: File): Promise<Project> {
    const text = await file.text();
    const project = await importFromText(text);
    toast.success(`已导入项目「${project.name}」`);
    return project;
  }

  /** 把项目导出为 JSON 文件下载到本地 */
  function downloadProjectJson(project: Project): void {
    const now = new Date();
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeFileName(project.name, 'pixi-project')}-${stamp}.plc.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  /** 读取完整项目（打开编辑器前调用） */
  async function loadProjectById(id: string): Promise<Project | null> {
    return getProject(id);
  }

  return {
    projects,
    loading,
    loadError,
    sortedProjects,
    refresh,
    saveNewProject,
    duplicateProject,
    removeProject,
    importFromText,
    importFromFile,
    downloadProjectJson,
    loadProjectById,
  };
});
