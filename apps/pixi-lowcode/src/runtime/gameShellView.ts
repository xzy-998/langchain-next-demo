/**
 * 参数化游戏壳节点视图（gameShell）：打地鼠（whack）/ 记忆翻牌（memory）/ 序列复现（sequence）三种单机玩法共用一套配置与计分上报。
 * 每次正确操作通过 hooks.reportOutcome 计入玩法分（source: game，label 带节点与进度），
 * 全部完成后写入 variableName 并调用 hooks.markActivityDone 纳入探索完成度与继续门禁。
 */

import { Container, Graphics, Rectangle } from 'pixi.js';
import type { FederatedPointerEvent } from 'pixi.js';
import type { GameShellNode } from '@/shared/types';
import { createText, roundRectPath } from './draw';
import { createShell } from './viewUtils';
import type { NodeView, SceneBuildContext } from './types';

interface ShellCell {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ShellTarget extends ShellCell {
  kind: 'cell' | 'restart' | 'replay';
}

/** 可复现的简易线性同余随机（保证每次重建序列分布稳定但每次进入页面有变化） */
function createRng(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function createGameShellView(node: GameShellNode, ctx: SceneBuildContext): NodeView {
  const view = createShell(node, ctx.editorMode);
  const { content } = view;
  const W = Math.max(160, node.width);
  const H = Math.max(140, node.height);
  const style = node.style;
  const symbols = (node.symbols.length >= 3 ? node.symbols : ['🍎', '🍊', '🍇']).slice(0, 12);
  const rounds = Math.max(3, Math.min(12, Math.round(node.rounds)));
  const pointsPerHit = Math.max(1, Math.round(node.pointsPerHit));
  const roundMs = node.roundSec > 0 ? node.roundSec * 1000 : 0;
  const seed = (node.id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0) || 7) + rounds * 31;
  const rng = createRng(seed);

  const headerH = 54;
  const footerH = 46;
  const stageX = 12;
  const stageY = headerH;
  const stageW = Math.max(60, W - 24);
  const stageH = Math.max(60, H - headerH - footerH);

  const stageLayer = new Graphics();
  const overlayLayer = new Graphics();
  const textLayer = new Container();
  content.addChild(stageLayer, overlayLayer, textLayer);

  const titleText = createText(node.title || '小游戏', {
    color: '#1d3a35',
    fontSize: Math.max(14, Math.min(22, headerH * 0.38)),
    fontWeight: 700,
    resolution: 2,
  });
  titleText.position.set(14, 8);
  textLayer.addChild(titleText);

  const promptText = createText(node.prompt || '', {
    color: '#6b7d78',
    fontSize: Math.max(10, Math.min(14, headerH * 0.26)),
    fontWeight: 500,
    wrap: true,
    wrapWidth: Math.max(60, W - 28),
    resolution: 2,
  });
  promptText.position.set(14, 30);
  if (node.prompt) textLayer.addChild(promptText);

  const statusText = createText('', {
    color: style.textColor || '#16302b',
    fontSize: Math.max(12, Math.min(18, footerH * 0.38)),
    fontWeight: 600,
    align: 'center',
    resolution: 2,
  });
  statusText.anchor.set(0.5, 0.5);
  statusText.position.set(W / 2, headerH + stageH + footerH / 2);
  textLayer.addChild(statusText);

  // 卡片 / 格子文字池
  const cellTexts = new Map<number, ReturnType<typeof createText>>();
  const restartText = createText('重新开始', { color: '#ffffff', fontSize: 13, fontWeight: 600, align: 'center', resolution: 2 });
  restartText.anchor.set(0.5);
  restartText.visible = false;
  textLayer.addChild(restartText);
  const replayText = createText('再看一遍', { color: style.accent, fontSize: 12, fontWeight: 600, align: 'center', resolution: 2 });
  replayText.anchor.set(0.5);
  replayText.visible = false;
  textLayer.addChild(replayText);

  let targets: ShellTarget[] = [];
  let hits = 0;
  let done = false;
  let statusMessage = '';

  // ---- 打地鼠状态 ----
  let activeHole = -1;
  let whackTimer = 0;

  // ---- 记忆翻牌状态 ----
  interface MemoryCard {
    pairId: number;
    symbol: string;
    tint: string;
    faceUp: boolean;
    matched: boolean;
  }
  let cards: MemoryCard[] = [];
  let firstPick = -1;
  let secondPick = -1;
  let mismatchTimer = 0;
  let matchedPairs = 0;
  const cardTints = ['#e8f4ef', '#fff4d6', '#ffe9e2', '#e8edfb', '#f2e9fb', '#e6f5f8'];

  // ---- 序列复现状态 ----
  let sequence: number[] = [];
  let seqPhase: 'show' | 'input' = 'show';
  let seqShowIndex = 0;
  let seqShowTimer = 0;
  let seqInputIndex = 0;
  let seqFlashCell = -1;

  const reportHit = (label: string): void => {
    ctx.hooks?.reportOutcome?.({
      nodeId: node.id,
      nodeType: 'quizChoice',
      correct: true,
      attempt: 1,
      firstTry: true,
      hintsUsed: 0,
      revealed: false,
      source: 'game',
      label: `${node.id}:${label}`,
      scoreWeight: pointsPerHit,
    });
  };

  const complete = (): void => {
    if (done) return;
    done = true;
    const value = node.mode === 'memory' ? String(matchedPairs) : node.mode === 'sequence' ? String(rounds) : String(hits);
    if (node.variableName) ctx.hooks?.setVariable(node.variableName, value);
    ctx.hooks?.markActivityDone?.(node.id);
    ctx.hooks?.requestAccessibleRefresh?.();
    statusMessage = node.doneText || '全部完成！';
  };

  const holeCount = 9;
  const layoutGrid = (count: number): ShellCell[] => {
    const cols = count <= 4 ? 2 : count <= 9 ? 3 : count <= 16 ? 4 : 5;
    const rows = Math.ceil(count / cols);
    const gap = 8;
    const cellW = Math.min(150, (stageW - gap * (cols - 1)) / cols);
    const cellH = Math.min(130, (stageH - gap * (rows - 1)) / rows);
    const totalW = cols * cellW + (cols - 1) * gap;
    const totalH = rows * cellH + (rows - 1) * gap;
    const offsetX = stageX + (stageW - totalW) / 2;
    const offsetY = stageY + (stageH - totalH) / 2;
    const cells: ShellCell[] = [];
    for (let i = 0; i < count; i += 1) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      cells.push({ index: i, x: offsetX + col * (cellW + gap), y: offsetY + row * (cellH + gap), w: cellW, h: cellH });
    }
    return cells;
  };

  let cells: ShellCell[] = [];

  const ensureCellTexts = (count: number): void => {
    for (let i = 0; i < count; i += 1) {
      if (cellTexts.has(i)) continue;
      const text = createText('', { color: '#1d3a35', fontSize: 28, fontWeight: 700, align: 'center', resolution: 2 });
      text.anchor.set(0.5);
      text.visible = false;
      textLayer.addChild(text);
      cellTexts.set(i, text);
    }
    for (const [index, text] of cellTexts) {
      if (index >= count) text.visible = false;
    }
  };

  const setupRound = (): void => {
    done = false;
    hits = 0;
    statusMessage = '';
    firstPick = -1;
    secondPick = -1;
    mismatchTimer = 0;
    matchedPairs = 0;
    activeHole = -1;
    whackTimer = 0;
    seqInputIndex = 0;
    seqFlashCell = -1;
    if (node.mode === 'whack') {
      cells = layoutGrid(holeCount);
      targets = cells.map((cell) => ({ ...cell, kind: 'cell' as const }));
      pickHole();
    } else if (node.mode === 'memory') {
      const pairCount = Math.max(3, Math.min(rounds, symbols.length * 2, 12));
      const deck: MemoryCard[] = [];
      for (let i = 0; i < pairCount; i += 1) {
        const symbol = symbols[i % symbols.length];
        const tint = cardTints[i % cardTints.length];
        deck.push({ pairId: i, symbol, tint, faceUp: false, matched: false });
        deck.push({ pairId: i, symbol, tint, faceUp: false, matched: false });
      }
      cards = shuffle(deck, rng);
      cells = layoutGrid(cards.length);
      targets = cells.map((cell) => ({ ...cell, kind: 'cell' as const }));
    } else {
      cells = layoutGrid(symbols.length);
      targets = cells.map((cell) => ({ ...cell, kind: 'cell' as const }));
      sequence = Array.from({ length: rounds }, () => Math.floor(rng() * symbols.length));
      seqPhase = 'show';
      seqShowIndex = 0;
      seqShowTimer = 0;
      seqInputIndex = 0;
    }
  };

  const pickHole = (): void => {
    // 随机选一个与当前不同的洞口，避免原地连续出现
    let next = Math.floor(rng() * holeCount);
    if (holeCount > 1 && next === activeHole) next = (next + 1 + Math.floor(rng() * (holeCount - 1))) % holeCount;
    activeHole = next;
    whackTimer = 0;
  };

  const draw = (): void => {
    stageLayer.clear();
    overlayLayer.clear();
    restartText.visible = false;
    replayText.visible = false;
    ensureCellTexts(cells.length);
    for (const text of cellTexts.values()) text.visible = false;

    if (node.mode === 'whack') {
      cells.forEach((cell, index) => {
        const isActive = index === activeHole && !done;
        roundRectPath(stageLayer, cell.x, cell.y, cell.w, cell.h, style.radius);
        stageLayer.fill({ color: isActive ? '#fff1d6' : style.cardBg });
        stageLayer.stroke({ color: isActive ? style.accent : style.cardBorder, width: isActive ? 3 : 1.5, alignment: 0.5 });
        // 洞口椭圆
        const holeW = cell.w * 0.56;
        const holeH = cell.h * 0.26;
        stageLayer.ellipse(cell.x + cell.w / 2, cell.y + cell.h * 0.74, holeW / 2, holeH / 2);
        stageLayer.fill({ color: isActive ? '#3a2a1c' : '#7a6a58' });
        if (isActive) {
          const text = cellTexts.get(index);
          if (text) {
            text.text = symbols[index % symbols.length];
            text.style.fontSize = Math.max(20, Math.min(34, cell.h * 0.38));
            text.position.set(cell.x + cell.w / 2, cell.y + cell.h * 0.46);
            text.visible = true;
          }
        }
      });
    } else if (node.mode === 'memory') {
      cells.forEach((cell, index) => {
        const card = cards[index];
        if (!card) return;
        const showFace = card.faceUp || card.matched;
        roundRectPath(stageLayer, cell.x, cell.y, cell.w, cell.h, Math.min(style.radius, 14));
        stageLayer.fill({ color: showFace ? card.tint : style.accent });
        stageLayer.stroke({ color: card.matched ? '#2f8f6f' : style.cardBorder, width: card.matched ? 2.5 : 1.2, alignment: 0.5 });
        const text = cellTexts.get(index);
        if (text) {
          text.text = showFace ? card.symbol : '?';
          text.style.fontSize = Math.max(18, Math.min(32, Math.min(cell.w, cell.h) * 0.42));
          text.position.set(cell.x + cell.w / 2, cell.y + cell.h / 2);
          text.style.fill = showFace ? '#1d3a35' : '#ffffff';
          text.visible = true;
        }
      });
    } else {
      cells.forEach((cell, index) => {
        const flashing = index === seqFlashCell;
        const pressed = seqPhase === 'input' && index === seqFlashCell;
        roundRectPath(stageLayer, cell.x, cell.y, cell.w, cell.h, style.radius);
        stageLayer.fill({ color: flashing || pressed ? '#fff1d6' : style.cardBg });
        stageLayer.stroke({ color: flashing || pressed ? style.accent : style.cardBorder, width: flashing || pressed ? 3 : 1.2, alignment: 0.5 });
        const text = cellTexts.get(index);
        if (text) {
          text.text = symbols[index];
          text.style.fontSize = Math.max(18, Math.min(32, Math.min(cell.w, cell.h) * 0.42));
          text.style.fill = '#1d3a35';
          text.position.set(cell.x + cell.w / 2, cell.y + cell.h / 2);
          text.visible = true;
        }
      });
    }

    // 完成 / 重开浮层
    if (done) {
      roundRectPath(overlayLayer, 0, 0, W, H, 16);
      overlayLayer.fill({ color: 'rgba(16, 44, 38, 0.38)' });
      const btnW = Math.min(140, W - 40);
      const btnH = 38;
      const bx = (W - btnW) / 2;
      const by = stageY + stageH / 2 - btnH / 2;
      roundRectPath(overlayLayer, bx, by, btnW, btnH, 19);
      overlayLayer.fill({ color: '#1d5c54' });
      restartText.position.set(bx + btnW / 2, by + btnH / 2);
      restartText.visible = true;
      targets = [...cells.map((cell) => ({ ...cell, kind: 'cell' as const })), { kind: 'restart', index: -1, x: bx, y: by, w: btnW, h: btnH }];
    }

    // 序列复现：展示阶段提供「跳过演示 / 再看一遍」提示
    if (node.mode === 'sequence' && !done && seqPhase === 'show') {
      replayText.position.set(W - 46, headerH + 12);
      replayText.text = `演示 ${Math.min(rounds, seqShowIndex + 1)} / ${rounds}`;
      replayText.visible = true;
    }

    const progress = node.mode === 'whack' ? `命中 ${hits} / ${rounds}` : node.mode === 'memory' ? `配对 ${matchedPairs} / ${cards.length / 2}` : seqPhase === 'show' ? '记住闪烁顺序' : `复现 ${seqInputIndex} / ${rounds}`;
    const text = done && statusMessage ? statusMessage : `${statusMessage ? `${statusMessage} · ` : ''}${progress}`;
    if (statusText.text !== text) statusText.text = text;
    ctx.requestRender();
  };

  const handleCell = (index: number): void => {
    if (done) return;
    if (node.mode === 'whack') {
      if (index === activeHole) {
        hits += 1;
        reportHit(`whack-${hits}`);
        if (hits >= rounds) {
          complete();
        } else {
          pickHole();
        }
        draw();
      } else {
        statusMessage = '再找找看';
        draw();
      }
      return;
    }
    if (node.mode === 'memory') {
      const card = cards[index];
      if (!card || card.matched || card.faceUp || mismatchTimer > 0) return;
      card.faceUp = true;
      if (firstPick < 0) {
        firstPick = index;
      } else if (firstPick === index) {
        card.faceUp = false;
      } else {
        secondPick = index;
        const first = cards[firstPick];
        if (first && first.pairId === card.pairId) {
          first.matched = true;
          card.matched = true;
          matchedPairs += 1;
          firstPick = -1;
          secondPick = -1;
          reportHit(`memory-${matchedPairs}`);
          if (matchedPairs >= cards.length / 2) complete();
        } else {
          mismatchTimer = 720;
        }
      }
      draw();
      return;
    }
    // sequence 输入阶段
    if (seqPhase !== 'input') return;
    const expected = sequence[seqInputIndex];
    if (expected === undefined) return;
    if (index === expected) {
      seqInputIndex += 1;
      seqFlashCell = index;
      reportHit(`sequence-${seqInputIndex}`);
      if (seqInputIndex >= sequence.length) {
        complete();
      }
      // 短暂高亮后清除
      setTimeout(() => {
        if (seqFlashCell === index) {
          seqFlashCell = -1;
          draw();
        }
      }, 140);
      draw();
    } else {
      // 点错：重新演示序列并从头输入
      seqPhase = 'show';
      seqShowIndex = 0;
      seqShowTimer = 0;
      seqInputIndex = 0;
      seqFlashCell = -1;
      statusMessage = '顺序不对，再看一遍';
      draw();
    }
  };

  if (!ctx.editorMode) {
    const hitLayer = new Container();
    hitLayer.eventMode = 'static';
    hitLayer.cursor = 'pointer';
    hitLayer.hitArea = new Rectangle(0, 0, W, H);
    content.addChild(hitLayer);

    hitLayer.on('pointertap', (event: FederatedPointerEvent) => {
      const local = event.getLocalPosition(content);
      const target = targets.find((item) => local.x >= item.x && local.x <= item.x + item.w && local.y >= item.y && local.y <= item.y + item.h);
      if (!target) return;
      event.stopPropagation();
      if (target.kind === 'restart') {
        setupRound();
        draw();
        ctx.hooks?.requestAccessibleRefresh?.();
        return;
      }
      if (target.kind === 'cell') handleCell(target.index);
    });

    const tickShell = (dtMs: number): void => {
      if (done) return;
      if (node.mode === 'whack') {
        if (roundMs > 0) {
          whackTimer += dtMs;
          if (whackTimer >= roundMs) {
            pickHole();
            draw();
          }
        }
        return;
      }
      if (node.mode === 'memory') {
        if (mismatchTimer > 0) {
          mismatchTimer -= dtMs;
          if (mismatchTimer <= 0) {
            mismatchTimer = 0;
            if (firstPick >= 0 && cards[firstPick]) cards[firstPick].faceUp = false;
            if (secondPick >= 0 && cards[secondPick]) cards[secondPick].faceUp = false;
            firstPick = -1;
            secondPick = -1;
            draw();
          }
        }
        return;
      }
      if (seqPhase === 'show') {
        seqShowTimer += dtMs;
        const stepMs = 680;
        if (seqShowTimer >= stepMs) {
          seqShowTimer -= stepMs;
          seqFlashCell = -1;
          seqShowIndex += 1;
          if (seqShowIndex >= sequence.length) {
            seqPhase = 'input';
            seqShowTimer = 0;
            statusMessage = '';
          } else {
            // 进入下一个闪烁
          }
          draw();
        } else if (seqShowTimer < 220) {
          const cellIndex = sequence[seqShowIndex];
          if (cellIndex !== undefined && seqFlashCell !== cellIndex) {
            seqFlashCell = cellIndex;
            draw();
          }
        }
      }
    };

    view.tick = (dtMs: number) => {
      tickShell(dtMs);
    };
    view.isBusy = () => {
      if (done) return false;
      if (node.mode === 'memory') return mismatchTimer > 0;
      if (node.mode === 'sequence') return seqPhase === 'show';
      return roundMs > 0;
    };

    view.onEnter = () => {
      setupRound();
      draw();
    };
    view.restart = () => {
      setupRound();
      draw();
    };

    view.accessibleText = () => {
      const lines = [node.title || '小游戏', node.prompt].filter(Boolean) as string[];
      if (node.mode === 'whack') lines.push(`打地鼠：命中 ${hits} / ${rounds}，${done ? '已完成' : '点击亮起洞口中的符号'}`);
      else if (node.mode === 'memory') lines.push(`记忆翻牌：已配对 ${matchedPairs} / ${cards.length / 2} 对，${done ? '已完成' : '翻开两张卡片寻找相同符号'}`);
      else lines.push(`序列复现：${done ? '已完成' : seqPhase === 'show' ? '正在演示闪烁顺序，请记住顺序' : `请按顺序点击符号，已完成 ${seqInputIndex} / ${rounds}`}`);
      return lines;
    };

    view.handleKey = (key: string) => {
      if (done) return false;
      const digit = Number(key);
      if (!Number.isInteger(digit) || digit < 1) return false;
      const index = digit - 1;
      if (index >= cells.length) return false;
      // 小键盘 1–9 映射到格子（打地鼠 / 序列）
      if (node.mode === 'memory') {
        handleCell(index);
        return true;
      }
      handleCell(index);
      return true;
    };

    view.exportSnapshot = () => ({
      mode: node.mode,
      hits,
      matchedPairs,
      done,
      rounds,
      sequence: [...sequence],
      cards: cards.map((card) => ({ pairId: card.pairId, faceUp: card.faceUp, matched: card.matched })),
    });
  } else {
    const hint = createText('游戏壳：打地鼠 / 记忆翻牌 / 序列复现', { color: '#8a9a95', fontSize: 14, fontWeight: 500, align: 'center', resolution: 2 });
    hint.anchor.set(0.5);
    hint.position.set(W / 2, H / 2);
    textLayer.addChild(hint);
    setupRound();
    draw();
    hint.visible = true;
  }

  return view;
}
