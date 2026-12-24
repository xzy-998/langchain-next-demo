import './style.css';
import { bootGame } from './game/boot.ts';
import {
  loadActiveConfig,
  loadDraftConfig,
  loadProjectDraft,
  loadProjectIndex,
  loadProjectPublished,
} from './game/storage.ts';

// 在宿主中展示作品不存在或已删除的提示。
function showMissingProject(host: HTMLElement): void {
  host.innerHTML =
    '<div class="boot"><div class="boot-title">小游戏不存在</div><div class="boot-tip">它可能已被删除，请返回游戏工坊重新选择。</div></div>';
}

// 按地址参数进入小游戏工坊、后台配置、小游戏运行页或示例游戏。
async function bootstrap(): Promise<void> {
  const host = document.getElementById('app');
  if (!host) return;
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('project');
  const projectExists = projectId ? loadProjectIndex().some((item) => item.id === projectId) : false;

  if (params.get('studio') === '1') {
    try {
      const { mountStudio } = await import('./studio/studio.ts');
      mountStudio(host);
    } catch (error) {
      console.error(error);
      host.innerHTML =
        '<div class="boot"><div class="boot-title">工坊开启失败</div><div class="boot-tip">游戏工坊加载异常，请刷新页面后重试。</div></div>';
    }
    return;
  }

  if (params.get('editor') === '1') {
    if (projectId && !projectExists) {
      showMissingProject(host);
      return;
    }
    try {
      const { mountEditor } = await import('./editor/editor.ts');
      mountEditor(host, { projectId: projectId ?? undefined });
    } catch (error) {
      console.error(error);
      host.innerHTML =
        '<div class="boot"><div class="boot-title">后台配置开启失败</div><div class="boot-tip">编辑器加载异常，请刷新页面后重试。</div></div>';
    }
    return;
  }

  if (projectId) {
    if (!projectExists) {
      showMissingProject(host);
      return;
    }
    const preview = params.get('preview') === '1';
    const config = preview ? loadProjectDraft(projectId) : (loadProjectPublished(projectId) ?? loadProjectDraft(projectId));
    await bootGame(host, config, { preview, editorEnabled: false });
    return;
  }

  const preview = params.get('preview') === '1';
  const config = preview ? loadDraftConfig() : loadActiveConfig();
  await bootGame(host, config, { preview });
}

void bootstrap();
