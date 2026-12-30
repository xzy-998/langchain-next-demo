/**
 * 步骤条节点视图：支持横向步骤条与纵向时间线两种排布。
 * 运行时在 clickable 为真时可点击步骤切换当前高亮，并把步骤索引写入项目变量。
 */

import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { mixHex } from '@/shared/palette';
import type { StepperNode } from '@/shared/types';
import { clearContainer, createText, roundRectPath } from './draw';
import { buildPlayCardSkinSvg, playCardSkinKey, type PlayCardSkinInput } from './playSkin';
import { bindSkinSprite, createSkinSlot } from './skinSlot';
import { createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  const value = Number.isFinite(index) ? Math.floor(index) : 0;
  return Math.max(0, Math.min(count - 1, value));
}

/** 在已完成步骤的圆内绘制白色对勾 */
function drawCheckMark(g: Graphics, cx: number, cy: number, radius: number, color: string): void {
  const s = radius / 12;
  g.moveTo(cx - 5 * s, cy + 0.5 * s);
  g.lineTo(cx - 1.5 * s, cy + 4 * s);
  g.lineTo(cx + 5.5 * s, cy - 4 * s);
  g.stroke({ color, width: Math.max(2, 2.4 * s), cap: 'round', join: 'round' });
}

export function createStepperView(node: StepperNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const skinSlot = createSkinSlot(ctx);
  const { width: W, height: H, style, steps } = node;
  const horizontal = node.orientation !== 'vertical';
  const count = steps.length;

  // 当前步骤画布层：每次切换步骤时整体重绘，命中层保持不动
  const drawLayer = new Container();
  content.addChild(drawLayer);

  const hitLayer = new Container();
  hitLayer.visible = !ctx.editorMode && node.clickable && count > 0;
  content.addChild(hitLayer);

  let activeIndex = clampIndex(node.activeIndex, count);

  // 横向等宽分列，纵向等高分行的几何参数
  const cellSize = count > 0 ? (horizontal ? W / count : H / count) : W;

  const render = (): void => {
    clearContainer(drawLayer);
    if (count === 0) {
      const hint = createText('暂无步骤', {
        color: style.descColor,
        fontSize: Math.max(13, Math.min(22, style.titleSize)),
        fontWeight: 500,
        align: 'center',
        resolution: 2,
      });
      hint.anchor.set(0.5);
      hint.position.set(W / 2, H / 2);
      drawLayer.addChild(hint);
      return;
    }

    const radiusLimit = horizontal ? Math.min(W / count / 2, H / 2) : Math.min(W / 2, H / count / 2);
    const cardRadius = Math.max(0, Math.min(style.radius, radiusLimit));
    // 步骤卡片几何（横向 / 纵向共用同一套材质尺寸）
    const cardW = horizontal ? Math.max(1, cellSize - 12) : Math.max(1, W - 12);
    const cardH = horizontal ? Math.max(1, H - 12) : Math.max(1, cellSize - 12);
    const stepCardRadius = Math.min(cardRadius, cardW / 2, cardH / 2);
    const skinInput: PlayCardSkinInput = {
      material: 'paper',
      width: cardW,
      height: cardH,
      radius: stepCardRadius,
      base: style.cardBg,
      border: style.borderColor,
      accent: style.accent,
      seed: 31,
    };
    const skinTexture = skinSlot.get(
      {
        key: playCardSkinKey(skinInput),
        svg: buildPlayCardSkinSvg(skinInput),
        width: Math.max(4, Math.round(cardW)),
        height: Math.max(4, Math.round(cardH)),
      },
      () => {
        render();
        ctx.requestRender();
      },
    );
    // 每个步骤都带圆角卡片底，当前步骤使用强调色描边突出显示
    const cards = new Graphics();
    drawLayer.addChild(cards);

    const connector = new Graphics();
    const lineWidth = Math.max(2, Math.min(4, horizontal ? H * 0.022 : W * 0.008));

    if (horizontal) {
      const cellW = cellSize;
      const circleR = Math.max(10, Math.min(24, Math.min(cellW * 0.16, H * 0.15)));
      const circleY = Math.max(circleR + 6, H * 0.27);
      for (let i = 0; i < count; i += 1) {
        roundRectPath(cards, cellW * i + 6, 6, cardW, cardH, stepCardRadius);
        if (!skinTexture) cards.fill({ color: style.cardBg });
        if (i === activeIndex) {
          cards.stroke({ color: style.accent, width: 2, alignment: 0.5 });
        } else {
          cards.stroke({ color: style.borderColor, width: 1.2, alignment: 0.5 });
        }
      }
      if (skinTexture) {
        for (let i = 0; i < count; i += 1) {
          const sprite = new Sprite();
          bindSkinSprite(sprite, skinTexture, cardW, cardH);
          sprite.position.set(cellW * i + 6, 6);
          drawLayer.addChild(sprite);
        }
      }

      // 连接线：已完成区间使用完成色，其余使用线条色；三遍描边形成细麻绳质感
      for (let i = 0; i < count - 1; i += 1) {
        const fromX = cellW * (i + 0.5) + circleR + 6;
        const toX = cellW * (i + 1.5) - circleR - 6;
        if (toX <= fromX) continue;
        const color = i < activeIndex ? style.doneColor : style.lineColor;
        connector.moveTo(fromX, circleY);
        connector.lineTo(toX, circleY);
        connector.stroke({ color: mixHex(color, '#2A2117', 0.32), width: lineWidth + 1.8, cap: 'round', alpha: 0.2 });
        connector.moveTo(fromX, circleY);
        connector.lineTo(toX, circleY);
        connector.stroke({ color, width: lineWidth, cap: 'round' });
        connector.moveTo(fromX, circleY);
        connector.lineTo(toX, circleY);
        connector.stroke({ color: mixHex(color, '#FFFFFF', 0.45), width: Math.max(1, lineWidth * 0.34), cap: 'round', alpha: 0.5 });
      }
      drawLayer.addChild(connector);

      steps.forEach((step, index) => {
        const cellWLocal = cellSize;
        const stepLayer = new Container();
        stepLayer.position.set(cellWLocal * index, 0);
        const mask = new Graphics();
        mask.rect(0, 0, cellWLocal, H);
        mask.fill({ color: '#ffffff' });
        stepLayer.addChild(mask);
        stepLayer.mask = mask;
        drawLayer.addChild(stepLayer);

        const cx = cellWLocal / 2;
        drawStepCircle(stepLayer, cx, circleY, circleR, index);

        const titleY = circleY + circleR + 10;
        const wrapWidth = Math.max(24, cellWLocal - 24);
        const title = createText(step.title || `步骤 ${index + 1}`, {
          color: style.titleColor,
          fontSize: style.titleSize,
          fontWeight: index === activeIndex ? 700 : 600,
          align: 'center',
          wrap: true,
          wrapWidth,
          lineHeight: Math.round(style.titleSize * 1.3),
          resolution: 2,
        });
        title.anchor.set(0.5, 0);
        title.position.set(cx, titleY);
        stepLayer.addChild(title);

        if (step.desc) {
          const desc = createText(step.desc, {
            color: style.descColor,
            fontSize: style.descSize,
            fontWeight: 400,
            align: 'center',
            wrap: true,
            wrapWidth,
            lineHeight: Math.round(style.descSize * 1.4),
            resolution: 2,
          });
          desc.anchor.set(0.5, 0);
          desc.position.set(cx, titleY + title.height + 2);
          stepLayer.addChild(desc);
        }
      });
    } else {
      const rowH = cellSize;
      const circleR = Math.max(10, Math.min(22, Math.min(rowH * 0.24, W * 0.09)));
      const circleX = 16 + circleR;
      for (let i = 0; i < count; i += 1) {
        roundRectPath(cards, 6, rowH * i + 6, cardW, cardH, stepCardRadius);
        if (!skinTexture) cards.fill({ color: style.cardBg });
        if (i === activeIndex) {
          cards.stroke({ color: style.accent, width: 2, alignment: 0.5 });
        } else {
          cards.stroke({ color: style.borderColor, width: 1.2, alignment: 0.5 });
        }
      }
      if (skinTexture) {
        for (let i = 0; i < count; i += 1) {
          const sprite = new Sprite();
          bindSkinSprite(sprite, skinTexture, cardW, cardH);
          sprite.position.set(6, rowH * i + 6);
          drawLayer.addChild(sprite);
        }
      }

      // 左右列之间的竖向连接线（与横向一致的三遍描边）
      for (let i = 0; i < count - 1; i += 1) {
        const fromY = rowH * (i + 0.5) + circleR + 6;
        const toY = rowH * (i + 1.5) - circleR - 6;
        if (toY <= fromY) continue;
        const color = i < activeIndex ? style.doneColor : style.lineColor;
        connector.moveTo(circleX, fromY);
        connector.lineTo(circleX, toY);
        connector.stroke({ color: mixHex(color, '#2A2117', 0.32), width: lineWidth + 1.8, cap: 'round', alpha: 0.2 });
        connector.moveTo(circleX, fromY);
        connector.lineTo(circleX, toY);
        connector.stroke({ color, width: lineWidth, cap: 'round' });
        connector.moveTo(circleX, fromY);
        connector.lineTo(circleX, toY);
        connector.stroke({ color: mixHex(color, '#FFFFFF', 0.45), width: Math.max(1, lineWidth * 0.34), cap: 'round', alpha: 0.5 });
      }
      drawLayer.addChild(connector);

      steps.forEach((step, index) => {
        const rowHLocal = cellSize;
        const stepLayer = new Container();
        stepLayer.position.set(0, rowHLocal * index);
        const mask = new Graphics();
        mask.rect(0, 0, W, rowHLocal);
        mask.fill({ color: '#ffffff' });
        stepLayer.addChild(mask);
        stepLayer.mask = mask;
        drawLayer.addChild(stepLayer);

        const cy = rowHLocal / 2;
        drawStepCircle(stepLayer, circleX, cy, circleR, index);

        const textX = circleX + circleR + 14;
        const textW = Math.max(24, W - textX - 16);
        const title = createText(step.title || `步骤 ${index + 1}`, {
          color: style.titleColor,
          fontSize: style.titleSize,
          fontWeight: index === activeIndex ? 700 : 600,
          align: 'left',
          wrap: true,
          wrapWidth: textW,
          lineHeight: Math.round(style.titleSize * 1.3),
          resolution: 2,
        });
        const desc = step.desc
          ? createText(step.desc, {
              color: style.descColor,
              fontSize: style.descSize,
              fontWeight: 400,
              align: 'left',
              wrap: true,
              wrapWidth: textW,
              lineHeight: Math.round(style.descSize * 1.4),
              resolution: 2,
            })
          : null;
        const blockH = title.height + (desc ? 4 + desc.height : 0);
        const blockTop = Math.max(6, (rowHLocal - blockH) / 2);
        title.position.set(textX, blockTop);
        stepLayer.addChild(title);
        if (desc) {
          desc.position.set(textX, blockTop + title.height + 4);
          stepLayer.addChild(desc);
        }
      });
    }
  };

  /** 绘制单个步骤的圆形标记：已完成对勾、当前高亮、未来空心编号 */
  const drawStepCircle = (
    parent: Container,
    cx: number,
    cy: number,
    r: number,
    index: number,
  ): void => {
    const g = new Graphics();
    const done = index < activeIndex;
    const active = index === activeIndex;
    if (active) {
      // 当前步骤加一层淡色光环，增强选中感
      g.circle(cx, cy, r + 5);
      g.fill({ color: style.accent, alpha: 0.16 });
      g.circle(cx, cy, r);
      g.fill({ color: style.accent });
      // 珐琅徽章高光：内圈细亮环 + 左上光泽点
      g.circle(cx, cy, Math.max(2, r - 1.6)).stroke({ color: '#FFFFFF', alpha: 0.34, width: Math.max(1, r * 0.09) });
      g.circle(cx - r * 0.3, cy - r * 0.34, Math.max(1.4, r * 0.24)).fill({ color: '#FFFFFF', alpha: 0.3 });
    } else if (done) {
      g.circle(cx, cy, r);
      g.fill({ color: style.doneColor });
      g.circle(cx, cy, Math.max(2, r - 1.6)).stroke({ color: '#FFFFFF', alpha: 0.3, width: Math.max(1, r * 0.09) });
      g.circle(cx - r * 0.3, cy - r * 0.34, Math.max(1.4, r * 0.24)).fill({ color: '#FFFFFF', alpha: 0.26 });
    } else {
      g.circle(cx, cy, r);
      g.fill({ color: style.cardBg });
      g.stroke({ color: style.lineColor, width: 2, alignment: 0.5 });
      // 内圈淡描边：让空心步骤圆更像一枚压边小圆牌
      g.circle(cx, cy, Math.max(2, r - 2.2)).stroke({ color: mixHex(style.lineColor, style.cardBg, 0.55), alpha: 0.6, width: 1 });
    }
    if (done) {
      drawCheckMark(g, cx, cy, r, '#FFFFFF');
    }
    parent.addChild(g);
    if (!done) {
      const label = createText(String(index + 1), {
        color: active ? '#FFFFFF' : style.descColor,
        fontSize: Math.max(11, Math.min(style.titleSize, r * 0.95)),
        fontWeight: 700,
        align: 'center',
        resolution: 2,
      });
      label.anchor.set(0.5);
      label.position.set(cx, cy - 1);
      parent.addChild(label);
    }
  };

  const writeVariable = (): void => {
    if (count <= 0 || !node.clickable || !node.variableName) return;
    ctx.hooks?.setVariable(node.variableName, String(activeIndex));
  };

  const selectStep = (index: number): void => {
    if (!node.clickable || ctx.editorMode) return;
    const next = clampIndex(index, count);
    if (next !== activeIndex) {
      activeIndex = next;
      render();
    }
    writeVariable();
    // 步骤条走到最后一步视为本节点互动完成（探索完成度 / 门禁统计）
    if (count > 0 && activeIndex >= count - 1) ctx.hooks?.markActivityDone?.(node.id);
    ctx.requestRender();
  };

  render();

  // 交互命中区域：覆盖每个步骤的整格，避免只点圆点才能切换
  if (!ctx.editorMode && node.clickable && count > 0) {
    for (let i = 0; i < count; i += 1) {
      const hit = new Container();
      if (horizontal) {
        hit.position.set(cellSize * i, 0);
        hit.hitArea = new Rectangle(0, 0, cellSize, H);
      } else {
        hit.position.set(0, cellSize * i);
        hit.hitArea = new Rectangle(0, 0, W, cellSize);
      }
      hit.eventMode = 'static';
      hit.cursor = 'pointer';
      hit.on('pointertap', (event) => {
        event.stopPropagation();
        selectStep(i);
      });
      hitLayer.addChild(hit);
    }
  }

  if (!ctx.editorMode) {
    const reset = (): void => {
      activeIndex = clampIndex(node.activeIndex, count);
      render();
      writeVariable();
      ctx.requestRender();
    };
    view.onEnter = reset;
    view.restart = reset;
  }

  view.dispose = () => {
    skinSlot.dispose();
  };

  return view;
}
