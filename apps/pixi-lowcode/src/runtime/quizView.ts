/**
 * 选择题节点视图：支持单选即时判题、多选与提交判题、解析反馈与重做。
 * 判题由 QuestionController 驱动：答错显示剩余次数与提示阶梯、用尽次数揭示答案并锁定、
 * 锁定后可「再做一次」不计分；判题结果写入项目变量供条件交互继续使用。
 */

import { Container, Graphics, Rectangle, Sprite, Text } from 'pixi.js';
import { mixHex } from '@/shared/palette';
import type { QuestionOutput } from '@/shared/questionSession';
import type { QuizChoiceNode } from '@/shared/types';
import { clearContainer } from './draw';
import { buildPlayCardSkinSvg, playCardSkinKey, type PlayCardSkinInput } from './playSkin';
import { createQuestionController } from './questionUi';
import { bindSkinSprite, createSkinSlot } from './skinSlot';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const FONT_FAMILY = '"Microsoft YaHei", "PingFang SC", sans-serif';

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
  const skinSlot = createSkinSlot(ctx);
  const { width: W, height: H, style } = node;
  const pad = 30;
  const innerW = W - pad * 2;
  const optionCount = Math.max(1, node.options.length);
  const effectiveMulti = node.multi;
  const effectiveSubmit = effectiveMulti || node.checkMode === 'submit';
  // 揭示答案时展示的正确选项字母（如 B、D）
  const answerLetters = node.options
    .map((option, index) => (option.correct ? LETTERS[index] ?? String(index + 1) : ''))
    .filter(Boolean)
    .join('、');

  const question = createQuestionController({
    nodeId: node.id,
    pageId: ctx.page.id,
    nodeType: 'quizChoice',
    behavior: node.behavior,
    hooks: ctx.hooks,
    correctText: node.correctText,
    wrongText: node.wrongText,
    explanation: node.explanation,
    defaultCorrectText: '回答正确！',
    defaultWrongText: '回答错误，再试一次。',
    answerText: answerLetters,
    onChange: (output) => handleStateChange(output),
  });

  const explanationMessage = question.explanationMessage();
  const hasExplanation = explanationMessage.trim().length > 0;
  const hasHints = question.hintTotal > 0;
  const hasSecondary = hasExplanation || hasHints;
  const hasTimeLimit = question.behavior.timeLimitSec > 0 && !ctx.editorMode;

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
        fontFamily: FONT_FAMILY,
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
      fontFamily: FONT_FAMILY,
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
  // 配置了解析或提示时预留两行反馈区（状态行 + 提示/解析行）
  const feedbackHeight = hasSecondary ? 78 : 36;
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

  // 限时倒计时（右上角显示剩余秒数，由 tick 刷新）
  let countdownText: Text | null = null;
  if (hasTimeLimit) {
    countdownText = new Text({
      text: '',
      style: { fontFamily: FONT_FAMILY, fontSize: 15, fontWeight: '700', fill: style.accent },
      resolution: 2,
    });
    countdownText.anchor.set(1, 0);
    countdownText.position.set(W - pad, footerTop + 4);
    countdownText.visible = false;
    content.addChild(countdownText);
  }

  /** 刷新限时倒计时文本与显隐 */
  const updateCountdown = (): void => {
    if (!countdownText) return;
    const timing = question.isTiming();
    countdownText.visible = timing;
    if (!timing) return;
    const seconds = Math.ceil(question.remainingMs() / 1000);
    const text = `剩余 ${seconds}s`;
    if (countdownText.text !== text) countdownText.text = text;
  };

  const optionBadgeGeometry = (rowH: number): { x: number; y: number; radius: number } => ({
    x: 34,
    y: rowH / 2,
    radius: Math.min(15, rowH / 2 - 8),
  });

  // 选项牌写实材质：统一的珐琅牌底图（按尺寸、圆角与样式色缓存），未就绪时退回纯色选项
  const optionSkinInput = (rowH: number): PlayCardSkinInput => ({
    material: 'enamel',
    width: innerW,
    height: rowH,
    radius: Math.min(style.radius, rowH / 2),
    base: style.optionBg,
    border: style.cardBorder,
    accent: style.accent,
    seed: 23,
  });
  const optionSkinGeometry = (rowH: number): { w: number; h: number } => ({
    w: Math.max(4, Math.round(innerW)),
    h: Math.max(4, Math.round(rowH)),
  });

  const buildOptions = (): void => {
    clearContainer(optionsLayer);
    const interactive = !ctx.editorMode;
    const phase = question.state().phase;
    const locked = phase === 'correct' || phase === 'revealed';
    const showFeedback = phase === 'wrong' || locked;
    const skinInput = optionSkinInput(rowHeight);
    const skinSize = optionSkinGeometry(rowHeight);
    const optionTexture = skinSlot.get(
      { key: playCardSkinKey(skinInput), svg: buildPlayCardSkinSvg(skinInput), width: skinSize.w, height: skinSize.h },
      () => {
        rebuild();
        ctx.requestRender();
      },
    );
    node.options.forEach((option, index) => {
      const isSelected = selected[index];
      const showCorrect = showFeedback && option.correct;
      const showWrong = showFeedback && isSelected && !option.correct;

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
      row.cursor = interactive && !locked ? 'pointer' : 'default';
      row.hitArea = new Rectangle(0, 0, innerW, rowHeight);

      const r = Math.min(style.radius, rowHeight / 2);
      const skinSprite = new Sprite();
      skinSprite.visible = false;
      skinSprite.eventMode = 'none';
      const hasSkin = bindSkinSprite(skinSprite, optionTexture, innerW, rowHeight);
      if (hasSkin) row.addChild(skinSprite);

      const bg = new Graphics();
      bg.roundRect(0, 0, innerW, rowHeight, r);
      if (showCorrect || showWrong) {
        bg.fill({ color: bgColor, alpha: 0.14 });
      } else if (hasSkin) {
        // 有材质底图时只用半透明状态色叠加，保留珐琅牌层次
        if (isSelected) bg.fill({ color: bgColor, alpha: 0.42 });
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
      const badgeAlpha = locked && !showCorrect && !showWrong ? 0.35 : 1;
      const badgeBg = new Graphics();
      badgeBg.circle(badge.x, badge.y, badge.radius);
      badgeBg.fill({ color: badgeColor, alpha: badgeAlpha });
      // 珐琅圆徽：外圈深色包边 + 内圈高光 + 左上角光泽点，增强立体感
      badgeBg.circle(badge.x, badge.y, badge.radius + 0.8).stroke({ color: mixHex(badgeColor, '#2A2117', 0.42), alpha: 0.42 * badgeAlpha, width: 1.4 });
      badgeBg.circle(badge.x, badge.y, Math.max(2, badge.radius - 1.2)).stroke({ color: '#FFFFFF', alpha: 0.3 * badgeAlpha, width: 1.1 });
      badgeBg.circle(badge.x - badge.radius * 0.32, badge.y - badge.radius * 0.34, Math.max(1.2, badge.radius * 0.24)).fill({ color: '#FFFFFF', alpha: 0.28 * badgeAlpha });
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
          fontFamily: FONT_FAMILY,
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
          if (question.isLocked()) return;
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
            } else {
              evaluate();
            }
          }
        });
      }
      optionsLayer.addChild(row);
    });
  };

  const calculateCorrect = (): boolean => {
    return node.options.every((option, index) => option.correct === selected[index]);
  };

  /** 按当前判定状态写入项目变量（仅锁定或答错时写，进行中与提示不改写变量） */
  const writeOutcomeVariable = (): void => {
    if (ctx.editorMode || !node.variableName) return;
    const phase = question.state().phase;
    if (phase === 'correct') ctx.hooks?.setVariable(node.variableName, 'correct');
    else if (phase === 'wrong' || phase === 'revealed') ctx.hooks?.setVariable(node.variableName, 'wrong');
  };

  /** 状态机变化后的统一重绘：写变量、重建选项与反馈区、刷新读屏摘要并请求重绘 */
  function handleStateChange(output: QuestionOutput | null): void {
    if (ctx.editorMode) return;
    if (output !== null) writeOutcomeVariable();
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  }

  /** 提交当前选择：交由 QuestionController 判定并上报游戏会话 */
  const evaluate = (): void => {
    if (ctx.editorMode) return;
    const correct = calculateCorrect();
    question.submit(correct);
  };

  /** 请求下一级提示 */
  const requestHint = (): void => {
    if (ctx.editorMode || !question.canHint()) return;
    question.requestHint();
  };

  /** 再做一次：清空选择并恢复变量，不计分重试（保留已用次数） */
  const redo = (): void => {
    if (ctx.editorMode || !question.canRetry()) return;
    for (let i = 0; i < selected.length; i += 1) selected[i] = false;
    if (node.variableName) ctx.hooks?.resetVariable?.(node.variableName);
    question.retry();
  };

  /** 重置为未作答状态：进入页面或重新开始时调用，变量一并恢复 */
  const resetState = (resetVariable = false): void => {
    for (let i = 0; i < selected.length; i += 1) selected[i] = false;
    // 点击“再做一次”时把变量恢复为初始值，避免记录文本与条件交互残留上一轮结果
    if (resetVariable && node.variableName) ctx.hooks?.resetVariable?.(node.variableName);
    question.reset(true);
    rebuild();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  };

  /** 底部按钮描述：主按钮（提交答案 / 再做一次）与提示按钮 */
  interface FooterButtonSpec {
    label: string;
    primary: boolean;
    enabled: boolean;
    action: () => void;
  }

  const buildFooter = (): void => {
    clearContainer(footerLayer);
    footerLayer.position.set(0, footerTop);
    const interactive = !ctx.editorMode;
    const state = question.state();
    const phase = state.phase;
    const locked = phase === 'correct' || phase === 'revealed';

    let statusText = '';
    let statusColor = style.textColor;
    let emphasized = false;
    if (phase === 'correct') {
      statusText = question.correctMessage();
      statusColor = style.correctColor;
      emphasized = true;
    } else if (phase === 'revealed') {
      statusText = question.revealMessage();
      statusColor = style.accent;
      emphasized = true;
    } else if (phase === 'wrong') {
      statusText = `${question.wrongMessage()}${question.remainingClause()}`;
      statusColor = style.wrongColor;
      emphasized = true;
    } else if (effectiveSubmit) {
      statusText = effectiveMulti ? '可选择多个选项，完成后提交答案' : '选择你认为正确的选项后提交';
    } else {
      statusText = '点击选项作答';
    }

    const status = new Text({
      text: statusText || ' ',
      style: {
        fontFamily: FONT_FAMILY,
        fontSize: emphasized ? 21 : 16,
        fontWeight: emphasized ? '700' : '500',
        fill: statusColor,
      },
      resolution: 2,
    });
    status.alpha = emphasized ? 1 : 0.62;
    status.position.set(pad, 2);
    footerLayer.addChild(status);

    // 第二行：答错/作答中显示已揭示的提示；答对或揭示后显示解析
    const hintMessage = question.hintMessage();
    const showHintLine = !locked && hintMessage !== null;
    const showExplanationLine = locked && hasExplanation;
    if (showHintLine || showExplanationLine) {
      const secondary = new Text({
        text: showHintLine ? `提示：${hintMessage}` : explanationMessage,
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: Math.max(14, Math.round(style.fontSize * 0.84)),
          fontWeight: showHintLine ? '600' : '400',
          fill: showHintLine ? style.accent : style.textColor,
          wordWrap: true,
          wordWrapWidth: innerW,
          breakWords: true,
          lineHeight: Math.round(style.fontSize * 1.3),
          whiteSpace: 'pre-line',
        },
        resolution: 2,
      });
      secondary.position.set(pad, 32);
      footerLayer.addChild(secondary);
    }

    const buttons: FooterButtonSpec[] = [];
    if (effectiveSubmit || locked) {
      if (locked) {
        if (question.canRetry()) buttons.push({ label: '再做一次', primary: true, enabled: true, action: redo });
      } else {
        buttons.push({ label: '提交答案', primary: true, enabled: selected.some(Boolean), action: evaluate });
      }
    }
    if (hasHints && !locked) {
      buttons.push({ label: question.hintButtonLabel(), primary: false, enabled: question.canHint(), action: requestHint });
    }

    const btnY = feedbackHeight + 12;
    let cursorX = pad;
    buttons.forEach((spec) => {
      const labelText = new Text({
        text: spec.label,
        style: {
          fontFamily: FONT_FAMILY,
          fontSize: 18,
          fontWeight: '700',
          fill: spec.primary ? '#FFFFFF' : style.accent,
        },
        resolution: 2,
      });
      const btnW = Math.max(spec.primary ? 136 : 112, labelText.width + 52);
      const btnH = buttonHeight;
      const button = new Container();
      button.position.set(cursorX, btnY);
      cursorX += btnW + 12;
      button.eventMode = interactive ? 'static' : 'passive';
      button.cursor = interactive && spec.enabled ? 'pointer' : 'default';
      button.hitArea = new Rectangle(0, 0, btnW, btnH);
      const btnBg = new Graphics();
      btnBg.roundRect(0, 0, btnW, btnH, Math.min(style.radius, btnH / 2));
      if (spec.primary) {
        btnBg.fill({ color: style.accent, alpha: spec.enabled ? 1 : 0.42 });
      } else {
        btnBg.fill({ color: style.accent, alpha: spec.enabled ? 0.12 : 0.06 });
        btnBg.stroke({ color: style.accent, width: 1.5, alignment: 0.5 });
      }
      button.addChild(btnBg);
      labelText.anchor.set(0.5);
      labelText.position.set(btnW / 2, btnH / 2);
      labelText.alpha = spec.enabled ? 1 : 0.55;
      button.addChild(labelText);
      if (interactive) {
        button.on('pointertap', (event) => {
          event.stopPropagation();
          if (!spec.enabled) return;
          spec.action();
        });
      }
      footerLayer.addChild(button);
    });
  };

  const rebuild = (): void => {
    buildOptions();
    buildFooter();
  };
  rebuild();
  view.dispose = () => {
    skinSlot.dispose();
  };

  /** 生成当前题目状态下的读屏文本，包含键盘作答说明、判题反馈、剩余次数、提示与解析 */
  view.accessibleText = (): string[] => {
    const texts: string[] = [];
    if (node.prefix.trim()) texts.push(node.prefix);
    if (node.question.trim()) texts.push(node.question);
    node.options.forEach((option, index) => {
      const letter = LETTERS[index] ?? String(index + 1);
      texts.push(`${letter}. ${option.text}`);
    });
    const state = question.state();
    const active = state.phase === 'idle' || state.phase === 'answering' || state.phase === 'wrong';
    if (active) {
      texts.push(
        effectiveSubmit
          ? `按数字键 1 到 ${optionCount} 选择答案，按回车提交`
          : `按数字键 1 到 ${optionCount} 直接作答`,
      );
    }
    texts.push(...question.feedbackLines());
    return texts;
  };

  if (!ctx.editorMode) {
    /** 键盘作答：数字键 1-9 选择选项，提交模式下回车提交答案 */
    view.handleKey = (key: string): boolean => {
      const locked = question.isLocked();
      if (key === 'Enter') {
        if (locked || !effectiveSubmit) return false;
        if (!selected.some(Boolean)) return false;
        evaluate();
        return true;
      }
      if (key.length === 1 && key >= '1' && key <= '9') {
        if (locked) return false;
        const index = Number(key) - 1;
        if (index < 0 || index >= node.options.length) return false;
        if (effectiveMulti) {
          selected[index] = !selected[index];
          rebuild();
          ctx.requestRender();
        } else {
          for (let i = 0; i < selected.length; i += 1) selected[i] = i === index;
          if (effectiveSubmit) {
            rebuild();
            ctx.requestRender();
          } else {
            evaluate();
          }
        }
        return true;
      }
      return false;
    };
    /** 推进限时倒计时（配置了 timeLimitSec 时生效）并刷新右上角剩余秒数 */
    view.tick = (dtMs: number): void => {
      if (!hasTimeLimit) return;
      question.tick(dtMs);
      updateCountdown();
    };
    /** 限时计时中需要逐帧推进倒计时 */
    view.isBusy = () => hasTimeLimit && question.isTiming();
    view.onEnter = () => {
      resetState();
    };
    view.restart = () => {
      resetState();
    };
  }

  return view;
}
