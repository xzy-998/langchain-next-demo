/**
 * 选择题节点视图：支持单选即时判题、多选与提交判题、解析反馈与重做。
 * 判题结果可写入项目变量，供条件交互继续使用。
 */

import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import type { QuizChoiceNode } from '@/shared/types';
import { clearContainer } from './draw';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

function drawCheckMark(g: Graphics, cx: number, cy: number, color: string): void {
  g.moveTo(cx - 6, cy);
  g.lineTo(cx - 1.5, cy + 4.5);
  g.lineTo(cx + 6.5, cy - 4.5);
  g.stroke({ color, width: 2.6, cap: 'round', join: 'round' });
}

function drawCrossMark(g: Graphics, cx: number, cy: number, color: string): void {
  g.moveTo(cx - 5, cy - 5);
  g.lineTo(cx + 5, cy + 5);
  g.moveTo(cx + 5, cy - 5);
  g.lineTo(cx - 5, cy + 5);
  g.stroke({ color, width: 2.6, cap: 'round' });
}

export function createQuizChoiceView(node: QuizChoiceNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width: W, height: H, style } = node;
  const pad = 30;
  const innerW = W - pad * 2;
  const optionCount = Math.max(1, node.options.length);
  const effectiveMulti = node.multi;
  const effectiveSubmit = effectiveMulti || node.checkMode === 'submit';

  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);

  const card = new Graphics();
  card.roundRect(0, 0, W, H, style.radius);
  card.fill({ color: style.cardBg });
  card.stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
  content.addChild(card);

  let topY = pad;
  if (node.prefix) {
    const prefixText = new Text({
      text: node.prefix,
      style: {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: 17,
        fontWeight: '600',
        fill: style.accent,
      },
      resolution: 2,
    });
    const pillW = prefixText.width + 24;
    const pillH = 30;
    const pill = new Graphics();
    pill.roundRect(pad, pad, pillW, pillH, 15);
    pill.fill({ color: style.accent, alpha: 0.1 });
    prefixText.position.set(pad + 12, pad + (pillH - prefixText.height) / 2 - 1);
    content.addChild(pill, prefixText);
    topY = pad + pillH + 12;
  }

  const questionText = new Text({
    text: node.question || ' ',
    style: {
      fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
      fontSize: style.questionSize,
      fontWeight: '700',
      fill: style.questionColor,
      wordWrap: true,
      wordWrapWidth: innerW,
      breakWords: true,
      lineHeight: Math.round(style.questionSize * 1.45),
      whiteSpace: 'pre-line',
    },
    resolution: 2,
  });
  questionText.position.set(pad, topY);
  content.addChild(questionText);

  const optionsY = topY + questionText.height + 18;
  const hasExplanation = node.explanation.trim().length > 0;
  const feedbackHeight = hasExplanation ? 78 : 36;
  const buttonHeight = 46;
  const footerHeight = feedbackHeight + 12 + buttonHeight;
  const footerTop = H - pad - footerHeight;
  const optionGap = 10;
  const optionsAreaHeight = Math.max(40, footerTop - optionsY - 10);
  const rowHeight = Math.max(42, Math.min(74, (optionsAreaHeight - optionGap * (optionCount - 1)) / optionCount));

  const optionsLayer = new Container();
  const footerLayer = new Container();
  content.addChild(optionsLayer, footerLayer);

  const selected: boolean[] = node.options.map(() => false);
  let answered = false;
  let isCorrect = false;

  const optionBadgeGeometry = (rowH: number): { x: number; y: number; radius: number } => ({
    x: 34,
    y: rowH / 2,
    radius: Math.min(15, rowH / 2 - 8),
  });

  const buildOptions = (): void => {
    clearContainer(optionsLayer);
    const interactive = !ctx.editorMode;
    node.options.forEach((option, index) => {
      const isSelected = selected[index];
      const showCorrect = answered && option.correct;
      const showWrong = answered && isSelected && !option.correct;

      let bgColor = style.optionBg;
      let borderColor = style.cardBorder;
      let borderWidth = 1.5;
      if (showCorrect) {
        bgColor = style.correctColor;
        borderColor = style.correctColor;
        borderWidth = 2;
      } else if (showWrong) {
        bgColor = style.wrongColor;
        borderColor = style.wrongColor;
        borderWidth = 2;
      } else if (isSelected) {
        bgColor = style.optionHoverBg;
        borderColor = style.accent;
        borderWidth = 2;
      }

      const row = new Container();
      row.position.set(pad, optionsY + index * (rowHeight + optionGap));
      row.eventMode = interactive ? 'static' : 'passive';
      row.cursor = interactive && !answered ? 'pointer' : 'default';
      row.hitArea = new Rectangle(0, 0, innerW, rowHeight);

      const bg = new Graphics();
      const r = Math.min(style.radius, rowHeight / 2);
      bg.roundRect(0, 0, innerW, rowHeight, r);
      if (showCorrect || showWrong) {
        bg.fill({ color: bgColor, alpha: 0.14 });
      } else {
        bg.fill({ color: bgColor });
      }
      bg.stroke({ color: borderColor, width: borderWidth, alignment: 0.5 });
      row.addChild(bg);

      const badge = optionBadgeGeometry(rowHeight);
      const badgeColor = showCorrect
        ? style.correctColor
        : showWrong
          ? style.wrongColor
          : isSelected
            ? style.accent
            : style.accent;
      const badgeAlpha = answered && !showCorrect && !showWrong ? 0.35 : 1;
      const badgeBg = new Graphics();
      badgeBg.circle(badge.x, badge.y, badge.radius);
      badgeBg.fill({ color: badgeColor, alpha: badgeAlpha });
      if (showCorrect) {
        drawCheckMark(badgeBg, badge.x, badge.y, '#FFFFFF');
      } else if (showWrong) {
        drawCrossMark(badgeBg, badge.x, badge.y, '#FFFFFF');
      } else {
        const letter = new Text({
          text: LETTERS[index] ?? String(index + 1),
          style: {
            fontFamily: '"Segoe UI", "Microsoft YaHei", sans-serif',
            fontSize: 15,
            fontWeight: '700',
            fill: '#FFFFFF',
          },
          resolution: 2,
        });
        letter.anchor.set(0.5);
        letter.position.set(badge.x, badge.y);
        letter.alpha = badgeAlpha;
        row.addChild(badgeBg, letter);
      }
      if (showCorrect || showWrong) row.addChild(badgeBg);

      const text = new Text({
        text: option.text || ' ',
        style: {
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          fontSize: style.fontSize,
          fontWeight: isSelected || showCorrect ? '600' : '500',
          fill: style.textColor,
          wordWrap: true,
          wordWrapWidth: Math.max(40, innerW - 76),
          breakWords: true,
          lineHeight: Math.round(style.fontSize * 1.4),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      text.position.set(62, (rowHeight - text.height) / 2);
      row.addChild(text);

      if (interactive) {
        row.on('pointertap', (event) => {
          event.stopPropagation();
          if (answered) return;
          if (effectiveMulti) {
            selected[index] = !selected[index];
            rebuild();
            // 选项勾选状态变化后主动重绘，页面闲置时渲染循环已暂停
            ctx.requestRender();
          } else {
            for (let i = 0; i < selected.length; i += 1) selected[i] = i === index;
            if (effectiveSubmit) {
              rebuild();
              ctx.requestRender();
            } else evaluate();
          }
        });
      }
      optionsLayer.addChild(row);
    });
  };

  const calculateCorrect = (): boolean => {
    return node.options.every((option, index) => option.correct === selected[index]);
  };

  const evaluate = (): void => {
    answered = true;
    isCorrect = calculateCorrect();
    if (node.variableName && ctx.hooks) {
      ctx.hooks.setVariable(node.variableName, isCorrect ? 'correct' : 'wrong');
    }
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    // 判题后选项与反馈区整体重建，立即重绘并唤醒渲染循环
    ctx.requestRender();
  };

  const resetState = (resetVariable = false): void => {
    for (let i = 0; i < selected.length; i += 1) selected[i] = false;
    answered = false;
    isCorrect = false;
    // 点击“再做一次”时把变量恢复为初始值，避免记录文本与条件交互残留上一轮结果
    if (resetVariable && node.variableName) ctx.hooks?.resetVariable?.(node.variableName);
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  const buildFooter = (): void => {
    clearContainer(footerLayer);
    footerLayer.position.set(0, footerTop);
    const interactive = !ctx.editorMode;

    let statusText = '';
    let statusColor = style.textColor;
    if (answered) {
      statusText = isCorrect ? node.correctText : node.wrongText;
      statusColor = isCorrect ? style.correctColor : style.wrongColor;
    } else if (effectiveSubmit) {
      statusText = effectiveMulti ? '可选择多个选项，完成后提交答案' : '选择你认为正确的选项后提交';
      statusColor = style.textColor;
    } else {
      statusText = '点击选项作答';
      statusColor = style.textColor;
    }

    const status = new Text({
      text: statusText || ' ',
      style: {
        fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
        fontSize: answered ? 21 : 16,
        fontWeight: answered ? '700' : '500',
        fill: statusColor,
      },
      resolution: 2,
    });
    status.alpha = answered ? 1 : 0.62;
    status.position.set(pad, 2);
    footerLayer.addChild(status);

    if (answered && hasExplanation) {
      const explanation = new Text({
        text: node.explanation,
        style: {
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          fontSize: Math.max(14, Math.round(style.fontSize * 0.84)),
          fontWeight: '400',
          fill: style.textColor,
          wordWrap: true,
          wordWrapWidth: innerW,
          breakWords: true,
          lineHeight: Math.round(style.fontSize * 1.3),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      explanation.position.set(pad, 32);
      footerLayer.addChild(explanation);
    }

    const showButton = effectiveSubmit || answered;
    if (showButton) {
      const label = answered ? '再做一次' : '提交答案';
      const enabled = answered || !effectiveSubmit || selected.some(Boolean);
      const buttonText = new Text({
        text: label,
        style: {
          fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif',
          fontSize: 18,
          fontWeight: '700',
          fill: '#FFFFFF',
        },
        resolution: 2,
      });
      const btnW = Math.max(136, buttonText.width + 52);
      const btnH = buttonHeight;
      const button = new Container();
      button.position.set(pad, feedbackHeight + 12);
      button.eventMode = interactive ? 'static' : 'passive';
      button.cursor = interactive && enabled ? 'pointer' : 'default';
      button.hitArea = new Rectangle(0, 0, btnW, btnH);
      const btnBg = new Graphics();
      btnBg.roundRect(0, 0, btnW, btnH, Math.min(style.radius, btnH / 2));
      btnBg.fill({ color: answered ? style.accent : style.accent, alpha: enabled ? 1 : 0.42 });
      button.addChild(btnBg);
      buttonText.anchor.set(0.5);
      buttonText.position.set(btnW / 2, btnH / 2);
      button.addChild(buttonText);
      if (interactive) {
        button.on('pointertap', (event) => {
          event.stopPropagation();
          if (answered) {
            resetState(true);
            return;
          }
          if (!enabled) return;
          evaluate();
        });
      }
      footerLayer.addChild(button);
    }
  };

  const rebuild = (): void => {
    buildOptions();
    buildFooter();
  };
  rebuild();

  /** 生成当前题目状态下的读屏文本，包含判题反馈与解析 */
  view.accessibleText = (): string[] => {
    const texts: string[] = [];
    if (node.prefix.trim()) texts.push(node.prefix);
    if (node.question.trim()) texts.push(node.question);
    node.options.forEach((option, index) => {
      const letter = LETTERS[index] ?? String(index + 1);
      texts.push(`${letter}. ${option.text}`);
    });
    if (answered) {
      texts.push(isCorrect ? node.correctText : node.wrongText);
      if (hasExplanation && node.explanation.trim()) texts.push(node.explanation);
    } else if (effectiveSubmit) {
      texts.push(effectiveMulti ? '可选择多个选项，完成后提交答案' : '选择你认为正确的选项后提交');
    } else {
      texts.push('点击选项作答');
    }
    return texts;
  };

  if (!ctx.editorMode) {
    view.onEnter = () => {
      resetState();
    };
    view.restart = () => {
      resetState();
    };
  }

  return view;
}
