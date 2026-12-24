import './style.css';
import { bootGame } from './game/boot.ts';
import { loadActiveConfig, loadDraftConfig } from './game/storage.ts';

// 按地址参数进入低代码工坊、草稿预览或正式游戏。
async function bootstrap(): Promise<void> {
  const host = document.getElementById('app');
  if (!host) return;
  const params = new URLSearchParams(window.location.search);

  if (params.get('editor') === '1') {
    try {
      const { mountEditor } = await import('./editor/editor.ts');
      mountEditor(host);
    } catch (error) {
      console.error(error);
      host.innerHTML =
        '<div class="boot"><div class="boot-title">工坊开启失败</div><div class="boot-tip">低代码编辑器加载异常，请刷新页面后重试。</div></div>';
    }
    return;
  }

  const preview = params.get('preview') === '1';
  const config = preview ? loadDraftConfig() : loadActiveConfig();
  await bootGame(host, config, { preview });
}

void bootstrap();
