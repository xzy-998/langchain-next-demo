import { Application, Rectangle } from 'pixi.js';
import { H, W, applyTheme } from './config.ts';
import { Game } from './game.ts';
import type { GameConfig } from './types.ts';

export interface BootOptions {
  preview?: boolean;
  editorEnabled?: boolean;
}

// 按指定配置初始化 PixiJS 应用、等比缩放舞台并启动游戏主循环。
export async function bootGame(host: HTMLElement, config: GameConfig, options: BootOptions = {}): Promise<void> {
  applyTheme(config.theme);
  const background = `#${config.theme.background.toString(16).padStart(6, '0')}`;
  document.title = config.meta.title || '余烬裂隙';
  document.body.style.background = background;
  host.style.background = background;

  try {
    const app = new Application();
    await app.init({
      background,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      width: Math.max(1, window.innerWidth),
      height: Math.max(1, window.innerHeight),
      powerPreference: 'high-performance',
    });
    host.replaceChildren(app.canvas);
    const rotateHint = document.createElement('div');
    rotateHint.className = 'rotate-hint';
    rotateHint.textContent = '建议横屏游玩，视野与触控更顺手';
    host.append(rotateHint);
    app.stage.eventMode = 'static';
    app.stage.hitArea = new Rectangle(0, 0, W, H);

    const preview = Boolean(options.preview);
    const game = new Game(app, config, { preview, editorEnabled: options.editorEnabled !== false });

    // 按窗口尺寸计算等比缩放比例，并将 1440×810 的逻辑舞台居中显示。
    const resize = (): void => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      app.renderer.resize(width, height);
      const scale = Math.min(width / W, height / H);
      app.stage.scale.set(scale);
      app.stage.position.set(Math.round((width - W * scale) / 2), Math.round((height - H * scale) / 2));
    };
    resize();
    window.addEventListener('resize', resize);
    app.ticker.add((ticker) => {
      game.frame(ticker.deltaMS);
    });
  } catch (error) {
    console.error(error);
    host.innerHTML =
      '<div class="boot"><div class="boot-title">裂隙开启失败</div><div class="boot-tip">当前浏览器可能不支持 WebGL，请更换现代浏览器后重试。</div></div>';
  }
}
