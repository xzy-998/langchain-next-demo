/**
 * 计时器节点视图：支持倒计时与秒表模式，可自动开始、手动开始/暂停与重置。
 */

import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { formatClock } from '@/shared/format';
import type { TimerNode } from '@/shared/types';
import { clearContainer, createText, roundRectPath } from './draw';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export function createTimerView(node: TimerNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width: W, height: H, style } = node;

  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);

  const bg = new Graphics();
  content.addChild(bg);

  const controlsLayer = new Container();
  content.addChild(controlsLayer);

  const clock = createText('00:00', {
    color: style.color,
    fontSize: style.fontSize,
    fontWeight: 700,
    fontFamily: '"Cascadia Code", Consolas, "Courier New", monospace',
    align: 'center',
    resolution: 2,
  });
  clock.anchor.set(0.5, 0);
  content.addChild(clock);

  let status: TimerStatus = 'idle';
  let elapsedMs = 0;
  let lastDisplay = '';

  const drawBackground = (): void => {
    bg.clear();
    const radius = Math.min(style.radius, W / 2, H / 2);
    roundRectPath(bg, 0, 0, W, H, radius);
    bg.fill({ color: style.bg });
    const finished = status === 'finished';
    bg.stroke({
      color: finished ? style.accent : style.borderColor,
      width: finished ? 2.5 : 1.5,
      alignment: 0.5,
    });
  };

  const clockCenterY = (): number => {
    if (node.showControls) return H * (status === 'finished' ? 0.12 : 0.1);
    return H * (status === 'finished' ? 0.28 : 0.22);
  };

  const updateDisplay = (force = false): void => {
    let textValue: string;
    if (status === 'finished') {
      textValue = node.finishedText || '时间到';
      clock.style.fontSize = Math.round(style.fontSize * 0.58);
    } else {
      if (node.mode === 'countdown') {
        const remainingMs = Math.max(0, node.duration * 1000 - elapsedMs);
        textValue = formatClock(Math.ceil(remainingMs / 1000));
      } else {
        textValue = formatClock(Math.floor(elapsedMs / 1000));
      }
      clock.style.fontSize = style.fontSize;
    }
    if (force || textValue !== lastDisplay) {
      lastDisplay = textValue;
      clock.text = textValue;
    }
    clock.anchor.set(0.5, 0);
    clock.position.set(W / 2, clockCenterY());
  };

  const toggleStart = (): void => {
    if (node.mode === 'countdown' && status === 'finished') {
      elapsedMs = 0;
      status = 'running';
    } else if (status === 'running') {
      status = 'paused';
    } else {
      status = 'running';
    }
    drawBackground();
    updateDisplay(true);
    rebuildControls();
    // 开始/暂停/继续会切换按钮与状态，主动重绘并确保运行期间渲染循环保持唤醒
    ctx.requestRender();
  };

  const resetTimer = (): void => {
    elapsedMs = 0;
    status = 'idle';
    drawBackground();
    updateDisplay(true);
    rebuildControls();
    ctx.requestRender();
  };

  const rebuildControls = (): void => {
    clearContainer(controlsLayer);
    if (!node.showControls) return;
    const specs: { label: string; action: () => void }[] = [
      {
        label:
          node.mode === 'countdown' && status === 'finished'
            ? '重新开始'
            : status === 'running'
              ? '暂停'
              : status === 'paused'
                ? '继续'
                : '开始',
        action: toggleStart,
      },
      { label: '重置', action: resetTimer },
    ];
    const padX = 16;
    const btnH = 32;
    const gap = 10;
    const texts = specs.map((spec) =>
      createText(spec.label, {
        color: style.accent,
        fontSize: Math.max(13, Math.round(style.fontSize * 0.32)),
        fontWeight: 600,
        resolution: 2,
      }),
    );
    const widths = texts.map((text) => text.width + padX * 2);
    const totalWidth = widths.reduce((sum, width) => sum + width, 0) + gap * (specs.length - 1);
    let cursorX = (W - totalWidth) / 2;
    const rowY = H - 20 - btnH;
    specs.forEach((spec, index) => {
      const btnW = widths[index];
      const button = new Container();
      button.position.set(cursorX, rowY);
      if (!ctx.editorMode) {
        button.eventMode = 'static';
        button.cursor = 'pointer';
        button.hitArea = new Rectangle(0, 0, btnW, btnH);
        button.on('pointertap', (event) => {
          event.stopPropagation();
          if (ctx.editorMode) return;
          spec.action();
        });
      }
      const pill = new Graphics();
      roundRectPath(pill, 0, 0, btnW, btnH, btnH / 2);
      pill.fill({ color: style.accent, alpha: 0.14 });
      button.addChild(pill);
      const text = texts[index];
      text.anchor.set(0, 0);
      text.position.set(padX, (btnH - text.height) / 2 - 1);
      button.addChild(text);
      controlsLayer.addChild(button);
      cursorX += btnW + gap;
    });
  };

  drawBackground();
  updateDisplay(true);
  rebuildControls();

  if (!ctx.editorMode) {
    view.tick = (dtMs: number) => {
      if (status !== 'running') return;
      elapsedMs += dtMs;
      if (node.mode === 'countdown' && elapsedMs >= node.duration * 1000) {
        elapsedMs = node.duration * 1000;
        status = 'finished';
        drawBackground();
        updateDisplay(true);
        rebuildControls();
        return;
      }
      updateDisplay();
    };
    /** 计时运行期间需要逐帧更新 */
    view.isBusy = () => status === 'running';
    view.onEnter = () => {
      elapsedMs = 0;
      status = node.autoStart ? 'running' : 'idle';
      drawBackground();
      updateDisplay(true);
      rebuildControls();
    };
    view.onLeave = () => {
      if (status === 'running') status = 'paused';
    };
    view.restart = () => {
      elapsedMs = 0;
      status = node.autoStart ? 'running' : 'idle';
      drawBackground();
      updateDisplay(true);
      rebuildControls();
    };
    if (!node.showControls) {
      view.root.eventMode = 'static';
      view.root.cursor = 'pointer';
      view.root.hitArea = new Rectangle(0, 0, W, H);
      view.root.on('pointertap', (event) => {
        event.stopPropagation();
        toggleStart();
      });
    }
  }

  void status;
  void Text;
  return view;
}
