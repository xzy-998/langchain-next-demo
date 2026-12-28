/**
 * 填空题节点视图：Pixi 绘制卡片、题干、空位底板与反馈区；
 * 运行时通过叠加在舞台上的 DOM 输入框与按钮提供真实输入与提交检查。
 */

import { Container, Graphics, Text } from 'pixi.js';
import { hexToRgba } from '@/shared/palette';
import type { QuestionOutput } from '@/shared/questionSession';
import type { FillBlankNode } from '@/shared/types';
import { createText, roundRectPath } from './draw';
import type { TextBuildOptions } from './draw';
import { createQuestionController } from './questionUi';
import { createBlockShadow, createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

const FONT_FAMILY = '"Microsoft YaHei", "PingFang SC", sans-serif';

/** 运行时可选扩展钩子：不同代理并行实现，这里做安全断言访问 */
interface ExtendedHooks {
  setVariable?: (name: string, value: string) => void;
  getOverlayHost?: () => HTMLElement | null;
  getStageTransform?: () => { scale: number; offsetX: number; offsetY: number };
}

type ViewWithVisibility = NodeView & { setVisible?: (visible: boolean) => void };

interface InputRect {
  x: number;
  y: number;
  w: number;
  h: number;
  fontSize: number;
  radius: number;
}

/** 生成不超过最大宽度的单行文本，超出时截断并追加省略号 */
function fitTextToWidth(content: string, options: TextBuildOptions, maxWidth: number): Text {
  const full = createText(content, options);
  if (full.width <= maxWidth || content.length <= 1) return full;
  let low = 0;
  let high = content.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = createText(`${content.slice(0, mid)}…`, options);
    const fits = candidate.width <= maxWidth;
    candidate.destroy();
    if (fits) low = mid;
    else high = mid - 1;
  }
  full.destroy();
  const kept = Math.max(1, low);
  return createText(`${content.slice(0, kept)}…`, options);
}

export function createFillBlankView(node: FillBlankNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const { width: W, height: H, style } = node;
  const hooks = (ctx.hooks ?? null) as ExtendedHooks | null;
  const pad = Math.max(18, Math.min(30, Math.round(Math.min(W, H) * 0.055)));
  const innerW = Math.max(40, W - pad * 2);

  const question = createQuestionController({
    nodeId: node.id,
    pageId: ctx.page.id,
    nodeType: 'fillBlank',
    behavior: node.behavior,
    hooks: ctx.hooks,
    correctText: node.correctText,
    wrongText: node.wrongText,
    explanation: node.explanation,
    defaultCorrectText: '回答正确！',
    defaultWrongText: '还有错误，请再检查。',
    onChange: (output) => handleStateChange(output),
  });
  const explanationMessage = question.explanationMessage();
  const hasHints = question.hintTotal > 0;
  // 解析或提示至少有一项时预留第二行反馈区（提示与解析复用同一文本区域）
  const hasSecondary = explanationMessage.trim().length > 0 || hasHints;
  // 以最长的候选文本预量高度，保证任意提示或解析展示时都能落在预留区域内
  const secondaryPreview =
    [explanationMessage, ...question.behavior.hints].reduce((longest, text) => (text.length > longest.length ? text : longest), ' ') || ' ';

  // ---------- 卡片背景 ----------
  const shadow = createBlockShadow(node, { radius: style.radius });
  if (shadow) content.addChild(shadow);
  const card = new Graphics();
  roundRectPath(card, 0, 0, W, H, style.radius);
  card.fill({ color: style.cardBg });
  if (style.cardBorder) card.stroke({ color: style.cardBorder, width: 1.5, alignment: 0.5 });
  content.addChild(card);

  // ---------- 顶部：前缀标签与题干 ----------
  let top = pad;
  if (node.prefix.trim()) {
    const prefixSize = Math.max(13, Math.min(18, Math.round(style.fontSize * 0.85)));
    const prefixText = createText(node.prefix, {
      color: style.accent,
      fontSize: prefixSize,
      fontWeight: 600,
      resolution: 2,
    });
    const pillH = prefixSize + 14;
    const pillW = prefixText.width + 24;
    const pill = new Graphics();
    roundRectPath(pill, pad, pad, pillW, pillH, pillH / 2);
    pill.fill({ color: style.accent, alpha: 0.1 });
    prefixText.position.set(pad + 12, pad + (pillH - prefixText.height) / 2 - 1);
    content.addChild(pill, prefixText);
    top = pad + pillH + 12;
  }

  const hasQuestion = node.question.trim().length > 0;
  const questionText = createText(node.question || ' ', {
    color: style.questionColor,
    fontSize: style.questionSize,
    fontWeight: 700,
    wrap: true,
    wrapWidth: innerW,
    lineHeight: Math.round(style.questionSize * 1.4),
    resolution: 2,
  });
  questionText.position.set(pad, top);
  content.addChild(questionText);
  top += (hasQuestion ? questionText.height : 0) + 14;

  // ---------- 底部：反馈、解析与按钮区域 ----------
  const hasExplanation = explanationMessage.trim().length > 0;
  const buttonH = Math.max(34, Math.min(44, Math.round(style.fontSize * 2.1)));
  const buttonFont = Math.max(13, Math.min(18, Math.round(style.fontSize * 0.85)));
  const feedbackFont = Math.max(13, Math.round(style.fontSize * 0.95));
  const feedbackH = Math.ceil(feedbackFont * 1.5);
  const explFont = Math.max(12, Math.round(style.fontSize * 0.8));
  const explLineH = Math.round(explFont * 1.35);
  const maxExplH = Math.max(0, Math.min(explLineH * 3, Math.round(H * 0.2)));

  const explanationText = createText(secondaryPreview, {
    color: style.textColor,
    fontSize: explFont,
    fontWeight: 400,
    wrap: true,
    wrapWidth: innerW,
    lineHeight: explLineH,
    resolution: 2,
  });
  if (hasSecondary && maxExplH > 0) {
    let explSize = explFont;
    while (explanationText.height > maxExplH && explSize > 10) {
      explSize -= 1;
      explanationText.style.fontSize = explSize;
      explanationText.style.lineHeight = Math.round(explSize * 1.35);
    }
  }
  const explBlockH = hasSecondary ? Math.min(explanationText.height, maxExplH || explanationText.height) : 0;

  const buttonsY = H - pad - buttonH;
  const explY = hasSecondary ? buttonsY - 10 - explBlockH : buttonsY - 10;
  const feedbackY = explY - (hasSecondary ? 6 : 0) - feedbackH;
  const footerTop = Math.max(top, feedbackY);

  const feedbackText = createText(' ', {
    color: style.textColor,
    fontSize: feedbackFont,
    fontWeight: 700,
    resolution: 2,
  });
  feedbackText.position.set(pad, feedbackY + Math.max(0, (feedbackH - feedbackText.height) / 2));
  feedbackText.visible = false;
  content.addChild(feedbackText);

  if (hasSecondary) {
    explanationText.position.set(pad, explY);
    explanationText.alpha = 0.9;
    explanationText.visible = false;
    content.addChild(explanationText);
    // 长解析 / 长提示超出预留高度时裁剪，避免压住按钮区
    if (explanationText.height > explBlockH + 0.5) {
      const explMask = new Graphics();
      explMask.rect(pad, explY, innerW, explBlockH);
      explMask.fill({ color: '#ffffff' });
      content.addChild(explMask);
      explanationText.mask = explMask;
    }
  }

  // ---------- 按钮（Pixi 静态外观，运行时由 DOM 按钮覆盖交互） ----------
  const buttonPadX = Math.max(16, Math.round(style.fontSize * 0.9));
  const submitMeasure = createText('提交检查', { color: '#FFFFFF', fontSize: buttonFont, fontWeight: 700, resolution: 2 });
  const redoMeasure = createText('重做', { color: style.accent, fontSize: buttonFont, fontWeight: 600, resolution: 2 });
  const hintMeasure = hasHints
    ? createText(question.hintButtonLabel() || '提示', { color: style.accent, fontSize: buttonFont, fontWeight: 600, resolution: 2 })
    : null;
  let submitW = Math.max(96, Math.ceil(submitMeasure.width) + buttonPadX * 2);
  let redoW = Math.max(72, Math.ceil(redoMeasure.width) + buttonPadX * 2);
  let hintW = hintMeasure ? Math.max(86, Math.ceil(hintMeasure.width) + buttonPadX * 2) : 0;
  submitMeasure.destroy();
  redoMeasure.destroy();
  hintMeasure?.destroy();
  const buttonGap = 12;
  const totalButtonWidth = submitW + redoW + hintW + buttonGap * (hasHints ? 2 : 1);
  if (totalButtonWidth > innerW) {
    // 三按钮超宽时按比例压缩，保证按钮全部落在卡片内
    const factor = Math.max(0.4, innerW / totalButtonWidth);
    submitW = Math.max(52, Math.floor(submitW * factor));
    redoW = Math.max(44, Math.floor(redoW * factor));
    hintW = hasHints ? Math.max(48, Math.floor(hintW * factor)) : 0;
  }
  const submitRect = { x: pad, y: buttonsY, w: submitW, h: buttonH };
  const hintRect = hasHints ? { x: pad + submitW + buttonGap, y: buttonsY, w: hintW, h: buttonH } : null;
  const redoRect = {
    x: pad + submitW + buttonGap + (hintRect ? hintW + buttonGap : 0),
    y: buttonsY,
    w: redoW,
    h: buttonH,
  };
  const buttonRadius = Math.max(6, Math.min(style.radius, buttonH / 2, 12));

  const buttonsLayer = new Container();
  const buttonBg = new Graphics();
  roundRectPath(buttonBg, submitRect.x, submitRect.y, submitRect.w, submitRect.h, buttonRadius);
  buttonBg.fill({ color: style.accent });
  if (hintRect) {
    roundRectPath(buttonBg, hintRect.x, hintRect.y, hintRect.w, hintRect.h, buttonRadius);
    buttonBg.fill({ color: style.accent, alpha: 0.12 });
    buttonBg.stroke({ color: style.accent, width: 1.5, alignment: 0.5 });
  }
  roundRectPath(buttonBg, redoRect.x, redoRect.y, redoRect.w, redoRect.h, buttonRadius);
  buttonBg.fill({ color: style.accent, alpha: 0.12 });
  buttonBg.stroke({ color: style.accent, width: 1.5, alignment: 0.5 });
  buttonsLayer.addChild(buttonBg);

  const submitText = createText('提交检查', { color: '#FFFFFF', fontSize: buttonFont, fontWeight: 700, resolution: 2 });
  submitText.anchor.set(0.5);
  submitText.position.set(submitRect.x + submitRect.w / 2, submitRect.y + submitRect.h / 2);
  buttonsLayer.addChild(submitText);
  if (hintRect) {
    const hintText = createText(question.hintButtonLabel() || '提示', { color: style.accent, fontSize: buttonFont, fontWeight: 600, resolution: 2 });
    hintText.anchor.set(0.5);
    hintText.position.set(hintRect.x + hintRect.w / 2, hintRect.y + hintRect.h / 2);
    buttonsLayer.addChild(hintText);
  }
  const redoText = createText('重做', { color: style.accent, fontSize: buttonFont, fontWeight: 600, resolution: 2 });
  redoText.anchor.set(0.5);
  redoText.position.set(redoRect.x + redoRect.w / 2, redoRect.y + redoRect.h / 2);
  buttonsLayer.addChild(redoText);
  content.addChild(buttonsLayer);

  // ---------- 填空行布局 ----------
  const rowsLayer = new Container();
  content.addChild(rowsLayer);
  const plates = new Graphics();
  rowsLayer.addChild(plates);

  const blanks = node.blanks;
  const count = blanks.length;
  const blanksTop = top;
  const blanksBottom = Math.max(blanksTop + 20, footerTop - 12);
  const available = Math.max(20, blanksBottom - blanksTop);
  const rowGapBase = count > 1 ? Math.min(12, Math.max(4, Math.round(available * 0.03))) : 0;
  let rowH = count > 0 ? (available - rowGapBase * (count - 1)) / count : Math.max(24, Math.min(56, available));
  rowH = Math.max(20, Math.min(68, rowH));
  let rowGap = rowGapBase;
  if (count > 1 && count * rowH + rowGap * (count - 1) > available + 0.5) {
    rowGap = Math.max(2, (available - count * rowH) / (count - 1));
  }
  const rowsBottom = blanksTop + count * rowH + Math.max(0, count - 1) * rowGap;

  if (count > 0 && rowsBottom > blanksBottom + 0.5) {
    const rowsMask = new Graphics();
    rowsMask.rect(pad, blanksTop, innerW, Math.max(1, blanksBottom - blanksTop));
    rowsMask.fill({ color: '#ffffff' });
    content.addChild(rowsMask);
    rowsLayer.mask = rowsMask;
  }

  const inputRects: InputRect[] = [];
  /** 空位行是否完整落在可视区域内；超出裁剪区域时隐藏对应 DOM 输入框 */
  const inputVisible: boolean[] = [];

  if (count === 0) {
    const emptyHint = createText('尚未添加填空项', {
      color: style.textColor,
      fontSize: Math.max(13, Math.round(style.fontSize * 0.9)),
      fontWeight: 400,
      resolution: 2,
    });
    emptyHint.alpha = 0.55;
    emptyHint.position.set(pad + (innerW - emptyHint.width) / 2, blanksTop + (available - emptyHint.height) / 2);
    rowsLayer.addChild(emptyHint);
  }

  blanks.forEach((blank, index) => {
    const rowY = blanksTop + index * (rowH + rowGap);
    const inputW = Math.max(60, Math.min(blank.width > 0 ? blank.width : 180, innerW * 0.58));
    const inputH = Math.max(22, Math.min(rowH - 4, Math.round(style.fontSize * 2.0)));
    const inputX = pad + innerW - inputW;
    const inputY = rowY + (rowH - inputH) / 2;
    const inputRadius = Math.max(4, Math.min(style.radius, inputH / 2, 12));
    const inputFontSize = Math.max(12, Math.min(style.fontSize, Math.round(inputH * 0.56)));

    roundRectPath(plates, inputX, inputY, inputW, inputH, inputRadius);
    plates.fill({ color: style.inputBg });
    plates.stroke({ color: style.inputBorder, width: 1.5, alignment: 0.5 });

    inputRects.push({ x: inputX, y: inputY, w: inputW, h: inputH, fontSize: inputFontSize, radius: inputRadius });
    inputVisible.push(rowY + rowH <= blanksBottom + 0.5);

    const rawLabel = blank.label.trim();
    const labelText = rawLabel || `第 ${index + 1} 空`;
    const labelSize = Math.max(12, Math.min(style.fontSize, rowH - 8));
    const labelW = Math.max(36, innerW - inputW - 14);
    const label = createText(labelText, {
      color: style.textColor,
      fontSize: labelSize,
      fontWeight: 500,
      wrap: true,
      wrapWidth: labelW,
      lineHeight: Math.round(labelSize * 1.3),
      resolution: 2,
    });
    label.position.set(pad, rowY + Math.max(0, (rowH - label.height) / 2));
    rowsLayer.addChild(label);

    // 编辑器模式仅绘制占位文字，运行时的真实输入框由 DOM 叠加层提供
    if (ctx.editorMode && blank.placeholder.trim()) {
      const phSize = Math.max(11, Math.min(style.fontSize, Math.round(inputH * 0.52)));
      const phText = fitTextToWidth(
        blank.placeholder,
        { color: style.textColor, fontSize: phSize, fontWeight: 400, resolution: 2 },
        Math.max(12, inputW - 20),
      );
      phText.alpha = 0.42;
      phText.position.set(inputX + 10, inputY + (inputH - phText.height) / 2);
      rowsLayer.addChild(phText);
    }
  });

  // ---------- 运行时状态与 DOM 叠加层 ----------
  let wrongFlags: boolean[] = blanks.map(() => false);
  let touchedFlags: boolean[] = blanks.map(() => false);
  let wrapper: HTMLDivElement | null = null;
  let host: HTMLElement | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let domInputs: HTMLInputElement[] = [];
  let submitBtn: HTMLButtonElement | null = null;
  let hintBtn: HTMLButtonElement | null = null;
  let redoBtn: HTMLButtonElement | null = null;
  let attached = false;

  /** 按当前判定状态刷新反馈主行与第二行（答错/作答中显示提示，答对/揭示后显示解析） */
  function renderFeedback(): void {
    feedbackText.visible = false;
    explanationText.visible = false;
    if (ctx.editorMode) return;
    const phase = question.state().phase;
    if (phase === 'correct') {
      feedbackText.text = question.correctMessage();
      feedbackText.style.fill = style.correctColor;
      feedbackText.visible = true;
      if (hasExplanation) {
        explanationText.text = explanationMessage;
        explanationText.style.fill = style.textColor;
        explanationText.style.fontWeight = '400';
        explanationText.visible = true;
      }
      return;
    }
    if (phase === 'revealed') {
      feedbackText.text = question.revealMessage();
      feedbackText.style.fill = style.accent;
      feedbackText.visible = true;
      if (hasExplanation) {
        explanationText.text = explanationMessage;
        explanationText.style.fill = style.textColor;
        explanationText.style.fontWeight = '400';
        explanationText.visible = true;
      }
      return;
    }
    if (phase === 'wrong') {
      feedbackText.text = `${question.wrongMessage()}${question.remainingClause()}`;
      feedbackText.style.fill = style.wrongColor;
      feedbackText.visible = true;
    }
    const hintMessage = question.hintMessage();
    if (!question.isLocked() && hintMessage) {
      explanationText.text = `提示：${hintMessage}`;
      explanationText.style.fill = style.accent;
      explanationText.style.fontWeight = '600';
      explanationText.visible = true;
    }
  }

  /** 读取设计坐标到舞台像素的变换，缺少钩子时按 1:1 兜底 */
  const readTransform = (): { scale: number; offsetX: number; offsetY: number } => {
    const transform = hooks?.getStageTransform?.();
    if (!transform || !Number.isFinite(transform.scale) || transform.scale <= 0) {
      return { scale: 1, offsetX: 0, offsetY: 0 };
    }
    return { scale: transform.scale, offsetX: transform.offsetX, offsetY: transform.offsetY };
  };

  const applyRect = (
    el: HTMLElement,
    rect: { x: number; y: number; w: number; h: number },
    fontSize: number,
    radius: number,
    transform: { scale: number; offsetX: number; offsetY: number },
  ): void => {
    const scale = transform.scale;
    el.style.left = `${transform.offsetX + (node.x + rect.x) * scale}px`;
    el.style.top = `${transform.offsetY + (node.y + rect.y) * scale}px`;
    el.style.width = `${rect.w * scale}px`;
    el.style.height = `${rect.h * scale}px`;
    el.style.fontSize = `${fontSize * scale}px`;
    el.style.borderRadius = `${radius * scale}px`;
  };

  const applyInputStyle = (index: number, transform?: { scale: number; offsetX: number; offsetY: number }): void => {
    const input = domInputs[index];
    if (!input) return;
    const t = transform ?? readTransform();
    const phase = question.state().phase;
    const locked = phase === 'correct' || phase === 'revealed';
    const focused = document.activeElement === input && !locked;
    if (focused) {
      input.style.borderColor = style.focusColor;
      input.style.boxShadow = `0 0 0 ${Math.max(2, 3 * t.scale)}px ${hexToRgba(style.focusColor, 0.16)}`;
    } else if (phase === 'wrong' && wrongFlags[index]) {
      input.style.borderColor = style.wrongColor;
      input.style.boxShadow = 'none';
    } else if (phase === 'wrong' && touchedFlags[index]) {
      input.style.borderColor = style.inputBorder;
      input.style.boxShadow = 'none';
    } else if (locked || (phase === 'wrong' && !wrongFlags[index])) {
      input.style.borderColor = style.correctColor;
      input.style.boxShadow = 'none';
    } else {
      input.style.borderColor = style.inputBorder;
      input.style.boxShadow = 'none';
    }
  };

  const applyAllInputStyles = (): void => {
    const transform = readTransform();
    for (let i = 0; i < domInputs.length; i += 1) applyInputStyle(i, transform);
  };

  const positionOverlay = (): void => {
    if (!wrapper || !attached) return;
    const transform = readTransform();
    domInputs.forEach((input, index) => {
      const rect = inputRects[index];
      if (!rect) return;
      applyRect(input, rect, rect.fontSize, rect.radius, transform);
      const padX = Math.max(6, Math.round(rect.h * 0.28));
      input.style.padding = `0 ${padX * transform.scale}px`;
      input.style.borderWidth = `${Math.max(1, 1.5 * transform.scale)}px`;
      applyInputStyle(index, transform);
    });
    if (submitBtn) applyRect(submitBtn, { x: submitRect.x, y: submitRect.y, w: submitRect.w, h: submitRect.h }, buttonFont, buttonRadius, transform);
    if (hintBtn && hintRect) {
      applyRect(hintBtn, { x: hintRect.x, y: hintRect.y, w: hintRect.w, h: hintRect.h }, buttonFont, buttonRadius, transform);
      hintBtn.style.borderWidth = `${Math.max(1, 1.5 * transform.scale)}px`;
    }
    if (redoBtn) {
      applyRect(redoBtn, { x: redoRect.x, y: redoRect.y, w: redoRect.w, h: redoRect.h }, buttonFont, buttonRadius, transform);
      redoBtn.style.borderWidth = `${Math.max(1, 1.5 * transform.scale)}px`;
    }
  };

  const writeVariable = (value: '0' | '1'): void => {
    if (node.variableName && hooks?.setVariable) hooks.setVariable(node.variableName, value);
  };

  /** 按当前判定阶段写入项目变量：答对写 1，答错或揭示写 0，进行中不改写 */
  const writeOutcomeVariable = (): void => {
    const phase = question.state().phase;
    if (phase === 'correct') writeVariable('1');
    else if (phase === 'wrong' || phase === 'revealed') writeVariable('0');
  };

  /** 同步输入框只读状态；揭示答案时把正确选项文本填入对应输入框 */
  function syncInputLock(): void {
    const state = question.state();
    const locked = state.phase === 'correct' || state.phase === 'revealed';
    domInputs.forEach((input, index) => {
      if (locked && document.activeElement === input) input.blur();
      input.readOnly = locked;
      input.style.cursor = locked ? 'default' : 'text';
      if (state.phase === 'revealed') {
        const value = blanks[index]?.answers?.[0] ?? '';
        if (input.value !== value) input.value = value;
      }
    });
  }

  /** 按当前状态刷新 DOM 按钮文案与可用性（提交 / 提示 / 再做一次） */
  function updateButtons(): void {
    const locked = question.isLocked();
    if (submitBtn) {
      submitBtn.disabled = locked;
      submitBtn.style.opacity = locked ? '0.45' : '1';
      submitBtn.style.cursor = locked ? 'default' : 'pointer';
    }
    if (redoBtn) {
      const allowRetry = question.canRetry();
      redoBtn.textContent = locked ? '再做一次' : '重做';
      redoBtn.style.display = locked && !allowRetry ? 'none' : '';
    }
    if (hintBtn) {
      const show = hasHints && !locked;
      hintBtn.style.display = show ? '' : 'none';
      hintBtn.disabled = !question.canHint();
      hintBtn.style.opacity = hintBtn.disabled ? '0.45' : '1';
      hintBtn.style.cursor = hintBtn.disabled ? 'default' : 'pointer';
      hintBtn.textContent = question.hintButtonLabel() || '提示';
    }
  }

  /** 状态机变化后的统一刷新：写变量、锁定/揭示输入框、反馈与按钮、读屏摘要并请求重绘 */
  function handleStateChange(output: QuestionOutput | null): void {
    if (ctx.editorMode) return;
    if (output !== null) writeOutcomeVariable();
    syncInputLock();
    renderFeedback();
    applyAllInputStyles();
    updateButtons();
    ctx.hooks?.requestAccessibleRefresh?.();
    ctx.requestRender();
  }

  /** 提交当前填空答案：交由 QuestionController 判定并上报游戏会话 */
  const submit = (): void => {
    if (ctx.editorMode || question.isLocked()) return;
    if (blanks.length > 0 && domInputs.length === 0) return;
    wrongFlags = blanks.map((blank, index) => {
      const value = (domInputs[index]?.value ?? '').trim().toLowerCase();
      const answers = blank.answers ?? [];
      return !answers.some((answer) => answer.trim().toLowerCase() === value);
    });
    touchedFlags = blanks.map(() => false);
    const allCorrect = wrongFlags.every((flag) => !flag);
    question.submit(allCorrect);
  };

  /** 请求下一级提示 */
  const requestHint = (): void => {
    if (ctx.editorMode || !question.canHint()) return;
    question.requestHint();
  };

  /** 重做 / 再做一次：清空输入并恢复变量，不计分重试（保留已用次数） */
  const redo = (): void => {
    if (ctx.editorMode || !question.canRetry()) return;
    domInputs.forEach((input) => {
      input.value = '';
      if (document.activeElement === input) input.blur();
    });
    wrongFlags = blanks.map(() => false);
    touchedFlags = blanks.map(() => false);
    writeVariable('0');
    question.retry();
  };

  const styleInput = (input: HTMLInputElement, blankIndex: number): void => {
    input.style.position = 'absolute';
    input.style.boxSizing = 'border-box';
    input.style.margin = '0';
    input.style.background = 'transparent';
    input.style.color = style.textColor;
    input.style.caretColor = style.focusColor;
    input.style.fontFamily = FONT_FAMILY;
    input.style.fontWeight = '500';
    input.style.lineHeight = 'normal';
    input.style.outline = 'none';
    input.style.borderStyle = 'solid';
    input.style.borderColor = style.inputBorder;
    input.style.pointerEvents = 'auto';
    input.style.zIndex = '2';
    input.addEventListener('focus', () => applyAllInputStyles());
    input.addEventListener('blur', () => applyAllInputStyles());
    input.addEventListener('input', () => {
      wrongFlags[blankIndex] = false;
      touchedFlags[blankIndex] = true;
      // 已锁定（答对或揭示）时禁止编辑
      if (question.isLocked()) {
        input.value = '';
        applyAllInputStyles();
        return;
      }
      applyAllInputStyles();
    });
    input.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (event.key !== 'Enter') return;
      // 输入法组合确认阶段不触发提交
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      submit();
    });
  };

  const styleButton = (button: HTMLButtonElement, primary: boolean): void => {
    button.type = 'button';
    button.style.position = 'absolute';
    button.style.boxSizing = 'border-box';
    button.style.display = 'flex';
    button.style.alignItems = 'center';
    button.style.justifyContent = 'center';
    button.style.margin = '0';
    button.style.padding = '0 4px';
    button.style.fontFamily = FONT_FAMILY;
    button.style.fontWeight = primary ? '700' : '600';
    button.style.lineHeight = '1';
    button.style.whiteSpace = 'nowrap';
    button.style.cursor = 'pointer';
    button.style.pointerEvents = 'auto';
    button.style.outline = 'none';
    button.style.zIndex = '3';
    button.style.transition = 'opacity 0.15s ease';
    if (primary) {
      button.style.background = style.accent;
      button.style.border = 'none';
      button.style.color = '#FFFFFF';
    } else {
      button.style.background = hexToRgba(style.accent, 0.12);
      button.style.border = `1.5px solid ${style.accent}`;
      button.style.color = style.accent;
    }
    button.addEventListener('mouseenter', () => {
      if (button.disabled) return;
      button.style.opacity = '0.88';
    });
    button.addEventListener('mouseleave', () => {
      button.style.opacity = button.disabled ? '0.45' : '1';
    });
  };

  const ensureOverlay = (): void => {
    if (ctx.editorMode || wrapper) return;
    const overlayHost = hooks?.getOverlayHost?.() ?? null;
    if (!overlayHost) return;
    host = overlayHost;
    // DOM 按钮已覆盖同一区域，隐藏 Pixi 按钮避免文字重影
    buttonsLayer.visible = false;
    wrapper = document.createElement('div');
    wrapper.style.position = 'absolute';
    wrapper.style.left = '0';
    wrapper.style.top = '0';
    wrapper.style.width = '0';
    wrapper.style.height = '0';
    wrapper.style.pointerEvents = 'none';
    wrapper.style.zIndex = '2';
    wrapper.style.fontFamily = FONT_FAMILY;
    wrapper.style.display = node.visible ? '' : 'none';

    blanks.forEach((blank, index) => {
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'text';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.placeholder = blank.placeholder || '';
      const labelText = blank.label.trim() || `第 ${index + 1} 空`;
      input.setAttribute('aria-label', labelText);
      styleInput(input, index);
      if (inputVisible[index] === false) input.style.display = 'none';
      wrapper?.appendChild(input);
      domInputs.push(input);
    });

    submitBtn = document.createElement('button');
    submitBtn.textContent = '提交检查';
    styleButton(submitBtn, true);
    submitBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (submitBtn?.disabled) return;
      submit();
    });
    wrapper.appendChild(submitBtn);

    if (hasHints) {
      hintBtn = document.createElement('button');
      hintBtn.textContent = question.hintButtonLabel() || '提示';
      styleButton(hintBtn, false);
      hintBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (hintBtn?.disabled) return;
        requestHint();
      });
      wrapper.appendChild(hintBtn);
    }

    redoBtn = document.createElement('button');
    redoBtn.textContent = '重做';
    styleButton(redoBtn, false);
    redoBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      redo();
    });
    wrapper.appendChild(redoBtn);
    updateButtons();
  };

  const attachOverlay = (): void => {
    if (ctx.editorMode || !wrapper || !host || attached) return;
    if (wrapper.parentElement !== host) host.appendChild(wrapper);
    attached = true;
    wrapper.style.display = node.visible ? '' : 'none';
    window.addEventListener('resize', positionOverlay);
    // 播放器舞台尺寸变化时派发的自定义事件，便于容器缩放而窗口不变时同步
    window.addEventListener('plc-resize', positionOverlay);
    if (typeof ResizeObserver !== 'undefined') {
      if (resizeObserver) resizeObserver.disconnect();
      resizeObserver = new ResizeObserver(() => positionOverlay());
      resizeObserver.observe(host);
    }
    positionOverlay();
  };

  const detachOverlay = (): void => {
    if (!attached) return;
    attached = false;
    window.removeEventListener('resize', positionOverlay);
    window.removeEventListener('plc-resize', positionOverlay);
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    wrapper?.remove();
  };

  const resetState = (writeZero: boolean): void => {
    domInputs.forEach((input) => {
      input.value = '';
      input.readOnly = false;
      if (document.activeElement === input) input.blur();
    });
    wrongFlags = blanks.map(() => false);
    touchedFlags = blanks.map(() => false);
    question.reset(true);
    renderFeedback();
    applyAllInputStyles();
    updateButtons();
    if (writeZero) writeVariable('0');
    ctx.requestRender();
  };

  (view as ViewWithVisibility).setVisible = (visible: boolean): void => {
    if (!wrapper) ensureOverlay();
    if (!wrapper) return;
    if (visible) {
      attachOverlay();
      wrapper.style.display = '';
      positionOverlay();
    } else {
      wrapper.style.display = 'none';
    }
  };

  if (!ctx.editorMode) {
    // 先创建 DOM 叠加层；某些宿主构建场景时叠加层就绪较晚，onEnter 时会再次尝试
    ensureOverlay();
    /** 生成当前填空状态下的读屏文本，包含各空当前内容、键盘说明、判题反馈、剩余次数、提示与解析 */
    view.accessibleText = (): string[] => {
      const texts: string[] = [];
      if (node.prefix.trim()) texts.push(node.prefix);
      if (node.question.trim()) texts.push(node.question);
      blanks.forEach((blank, index) => {
        const label = blank.label.trim() || `第 ${index + 1} 空`;
        const value = (domInputs[index]?.value ?? '').trim();
        texts.push(`${label}：${value || blank.placeholder || '未填写'}`);
      });
      const active = !question.isLocked();
      if (active) {
        texts.push(
          hasHints
            ? '在输入框中填写答案，按回车或点击提交检查；可点击提示获取帮助'
            : '在输入框中填写答案，按回车或点击提交检查',
        );
        if (question.behavior.timeLimitSec > 0) {
          texts.push(`限时 ${question.behavior.timeLimitSec} 秒，剩余 ${Math.ceil(question.remainingMs() / 1000)} 秒`);
        }
      }
      texts.push(...question.feedbackLines());
      return texts;
    };
    /** 推进限时倒计时（配置了 timeLimitSec 时生效） */
    view.tick = (dtMs: number): void => {
      if (question.behavior.timeLimitSec > 0) question.tick(dtMs);
    };
    /** 限时计时中需要逐帧推进倒计时 */
    view.isBusy = () => question.behavior.timeLimitSec > 0 && question.isTiming();
    view.onEnter = () => {
      ensureOverlay();
      attachOverlay();
      if (wrapper) {
        wrapper.style.display = node.visible ? '' : 'none';
        positionOverlay();
      }
      resetState(true);
    };
    view.onLeave = () => {
      domInputs.forEach((input) => {
        if (document.activeElement === input) input.blur();
      });
      detachOverlay();
    };
    view.dispose = () => {
      detachOverlay();
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      window.removeEventListener('resize', positionOverlay);
      window.removeEventListener('plc-resize', positionOverlay);
      domInputs = [];
      submitBtn = null;
      hintBtn = null;
      redoBtn = null;
      wrapper?.remove();
      wrapper = null;
      host = null;
      attached = false;
    };
  } else {
    view.onEnter = () => {};
    view.onLeave = () => {};
    view.dispose = () => {};
  }

  return view;
}
