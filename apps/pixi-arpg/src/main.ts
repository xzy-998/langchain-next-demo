import './style.css';
import { bootGame } from './game/boot.ts';
import { startAutoBackup } from './game/backup.ts';
import {
  loadActiveConfig,
  loadDraftConfig,
  loadProjectDraft,
  loadProjectIndex,
  loadProjectPublished,
} from './game/storage.ts';
import { consumePreviewPayload } from './game/preview-payload.ts';
import { resolveAppQuery } from './game/routes.ts';

// 在宿主中展示页面异常提示与可点击的恢复入口。
function showNoticePage(host: HTMLElement, title: string, tip: string, actions: Array<{ label: string; href: string }>): void {
  const wrap = document.createElement('div');
  wrap.className = 'boot';
  const heading = document.createElement('div');
  heading.className = 'boot-title';
  heading.textContent = title;
  const message = document.createElement('div');
  message.className = 'boot-tip';
  message.textContent = tip;
  wrap.append(heading, message);
  for (const action of actions) {
    const link = document.createElement('a');
    link.className = 'boot-action';
    link.href = action.href;
    link.textContent = action.label;
    wrap.append(link);
  }
  host.replaceChildren(wrap);
}

// 展示作品不存在或已删除的提示，并提供返回工坊与示例游戏的入口。
function showMissingProject(host: HTMLElement): void {
  showNoticePage(host, '小游戏不存在', '它可能已被删除，请返回游戏工坊重新选择，或直接打开示例游戏。', [
    { label: '返回游戏工坊', href: resolveAppQuery({ studio: '1' }) },
    { label: '打开示例游戏', href: resolveAppQuery({}) },
  ]);
}

// 按地址参数进入小游戏工坊、后台配置、小游戏运行页或示例游戏。
async function bootstrap(): Promise<void> {
  const host = document.getElementById('app');
  if (!host) return;
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('project');
  const preview = params.get('preview') === '1';

  if (params.get('studio') === '1') {
    try {
      const { mountStudio } = await import('./studio/studio.ts');
      mountStudio(host);
    } catch (error) {
      console.error(error);
      showNoticePage(host, '工坊开启失败', '游戏工坊加载异常，请刷新页面后重试，或直接进入示例游戏。', [
        { label: '重新载入', href: resolveAppQuery({ studio: '1' }) },
        { label: '返回游戏', href: resolveAppQuery({}) },
      ]);
    }
    return;
  }

  if (params.get('editor') === '1') {
    const projectExists = projectId ? loadProjectIndex().some((item) => item.id === projectId) : false;
    if (projectId && !projectExists) {
      showMissingProject(host);
      return;
    }
    try {
      const { mountEditor } = await import('./editor/editor.ts');
      mountEditor(host, { projectId: projectId ?? undefined });
    } catch (error) {
      console.error(error);
      showNoticePage(host, '后台配置开启失败', '编辑器加载异常，请刷新页面后重试。', [
        { label: '重新载入', href: resolveAppQuery({ editor: '1', project: projectId ?? undefined }) },
        { label: '返回游戏工坊', href: resolveAppQuery({ studio: '1' }) },
      ]);
    }
    return;
  }

  // 内置示例作品：通过 ?example=<id> 直接运行完整示例配置，与常规存档隔离。
  const exampleId = params.get('example');
  if (exampleId) {
    let exampleConfig: ReturnType<typeof import('./studio/examples.ts').buildExampleConfig> = null;
    try {
      const { buildExampleConfig } = await import('./studio/examples.ts');
      exampleConfig = buildExampleConfig(exampleId);
    } catch (error) {
      // 示例模块加载失败时展示可重试的错误提示，避免启动占位页永久停留。
      console.error(error);
      showNoticePage(host, '示例加载失败', '内置示例资源加载异常，请检查网络或刷新页面后重试。', [
        { label: '重新载入', href: resolveAppQuery({ example: exampleId }) },
        { label: '返回游戏工坊', href: resolveAppQuery({ studio: '1' }) },
        { label: '打开示例游戏', href: resolveAppQuery({}) },
      ]);
      return;
    }
    if (!exampleConfig) {
      showNoticePage(host, '示例不存在', '未找到对应的内置示例作品，可返回游戏工坊重新选择。', [
        { label: '返回游戏工坊', href: resolveAppQuery({ studio: '1' }) },
        { label: '打开示例游戏', href: resolveAppQuery({}) },
      ]);
      return;
    }
    await bootGame(host, exampleConfig, { preview: false, workspace: true, editorEnabled: false });
    return;
  }

  // 实时预览优先消费编辑器写入的配置负载，避免 iframe 缺少桌面存储桥接时读到旧数据。
  if (preview) {
    const payloadConfig = consumePreviewPayload(projectId ?? null);
    if (payloadConfig) {
      await bootGame(host, payloadConfig, { preview: true, workspace: Boolean(projectId), editorEnabled: false });
      return;
    }
  }

  if (projectId) {
    const projectExists = loadProjectIndex().some((item) => item.id === projectId);
    if (!projectExists) {
      showMissingProject(host);
      return;
    }
    const config = preview ? loadProjectDraft(projectId) : (loadProjectPublished(projectId) ?? loadProjectDraft(projectId));
    await bootGame(host, config, { preview, workspace: true, editorEnabled: false });
    return;
  }

  const config = preview ? loadDraftConfig() : loadActiveConfig();
  await bootGame(host, config, { preview });
}

void bootstrap();
startAutoBackup();
