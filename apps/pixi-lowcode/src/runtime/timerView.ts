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
  const hooks = ctx.hooks ?? null;
  // 倒计时最后 10 秒每秒派发一次 timerTick，到点派发一次 timerEnd
  let lastTickSecond: number | null = null;
  let endReported = false;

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
    // 倒计时最后 10 秒把数字切换为强调色，作为心跳提示
    const remainingNow = node.mode === 'countdown' ? Math.max(0, node.duration * 1000 - elapsedMs) : 0;
    const urgent = node.mode === 'countdown' && status === 'running' && remainingNow > 0 && remainingNow <= 10_000;
    const nextFill = urgent ? style.accent : style.color;
    if (clock.style.fill !== nextFill) clock.style.fill = nextFill;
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
      lastTickSecond = null;
      endReported = false;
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
    lastTickSecond = null;
    endReported = false;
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
      if (node.mode === 'countdown') {
        const remainingMs = Math.max(0, node.duration * 1000 - elapsedMs);
        // 最后 10 秒每秒派发一次 timerTick（同一秒内只发一次）
        if (remainingMs > 0 && remainingMs <= 10_000) {
          const sec = Math.ceil(remainingMs / 1000);
          if (sec !== lastTickSecond) {
            lastTickSecond = sec;
            hooks?.dispatchEvent?.({ type: 'timerTick', nodeId: node.id, remainingMs: Math.round(remainingMs) });
          }
        }
        if (elapsedMs >= node.duration * 1000) {
          elapsedMs = node.duration * 1000;
          status = 'finished';
          drawBackground();
          updateDisplay(true);
          rebuildControls();
          if (!endReported) {
            endReported = true;
            hooks?.dispatchEvent?.({ type: 'timerEnd', nodeId: node.id });
          }
          ctx.requestRender();
          return;
        }
      }
      updateDisplay();
    };
    /** 计时运行期间需要逐帧更新 */
    view.isBusy = () => status === 'running';
    /** 生成当前计时状态的读屏文本 */
    view.accessibleText = (): string[] => {
      const texts: string[] = [];
      if (status === 'finished') {
        texts.push(node.finishedText || '时间到');
      } else if (status === 'running' || status === 'paused') {
        const stateText = status === 'running' ? '进行中' : '已暂停';
        if (node.mode === 'countdown') {
          const remain = Math.max(0, Math.ceil((node.duration * 1000 - elapsedMs) / 1000));
          texts.push(`倒计时${stateText}，剩余 ${formatClock(remain)}`);
        } else {
          texts.push(`秒表${stateText}，已用 ${formatClock(Math.floor(elapsedMs / 1000))}`);
        }
      } else {
        texts.push(node.mode === 'countdown' ? `倒计时 ${formatClock(node.duration)}，未开始` : '秒表，未开始');
      }
      if (node.showControls) texts.push('可点击开始、暂停、继续或重置按钮');
      return texts;
    };
    view.onEnter = () => {
      elapsedMs = 0;
      status = node.autoStart ? 'running' : 'idle';
      lastTickSecond = null;
      endReported = false;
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
      lastTickSecond = null;
      endReported = false;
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
