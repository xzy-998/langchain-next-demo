/**
 * 引导角色（GuideDirector）端到端用例：把带页面引导配置的项目经 buildExportHtml 打成独立 HTML，
 * 以 file:// 离线打开，验证进入页面气泡与逐字文本、读屏播报、焦点管理、回车推进、
 * 点击节点 / 答对 / 手动入口触发、Esc 跳过整页引导、不可跳过步骤的自动推进与一次性步骤不重复。
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page as PlaywrightPage } from '@playwright/test';
import { DEFAULT_GUIDE_CHARACTER, createDefaultGameSettings, createNode, createPage, createProject } from '../src/shared/defaults';
import { buildExportHtml } from '../src/shared/exportHtml';
import { normalizeProject } from '../src/shared/validation';
import type { ExportOptions, GameSettings, GuideConfig, Project } from '../src/shared/types';
import { trackPageErrors } from './helpers';

const DESIGN_WIDTH = 1280;
const DESIGN_HEIGHT = 720;

/** 构造引导测试项目：第 1 页覆盖五类触发，第 2 页测试自动推进与不可跳过，第 3 页测试一次性步骤 */
function buildGuideProject(): Project {
  const project = createProject('引导角色导出测试', { width: DESIGN_WIDTH, height: DESIGN_HEIGHT });

  const titleNode = createNode('text', { id: 'guide-title', name: '标题', x: 80, y: 40, width: 640, height: 70, text: '引导角色测试' });
  const startBtn = createNode('button', {
    id: 'guide-start-btn',
    name: '开始按钮',
    x: 80,
    y: 140,
    width: 260,
    height: 76,
    label: '开始挑战',
    interactions: [
      {
        id: 'guide-btn-interact',
        event: 'click',
        actions: [{ id: 'guide-btn-act', type: 'show', nodeId: 'guide-title', effect: 'fade' }],
        condition: null,
        enabled: true,
      },
    ],
  });
  const quiz = createNode('quizChoice', {
    id: 'guide-quiz',
    name: '引导小测',
    x: 60,
    y: 260,
    width: 1160,
    height: 420,
    prefix: '',
    question: '1 + 1 等于几？',
    options: [
      { id: 'guide-opt-a', text: 'A. 1', correct: false },
      { id: 'guide-opt-b', text: 'B. 2', correct: true },
      { id: 'guide-opt-c', text: 'C. 3', correct: false },
      { id: 'guide-opt-d', text: 'D. 4', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '1 加 1 等于 2。',
    correctText: '答对啦',
    wrongText: '再想一想',
    behavior: {
      attempts: 3,
      hints: ['数一数手指'],
      autoHintAfterWrong: true,
      revealAnswer: true,
      scoreWeight: 1,
      scored: true,
      timeLimitSec: 0,
      required: true,
      allowRetry: true,
    },
  });

  const page1 = createPage('引导测试页', undefined, { type: 'none', duration: 0, easing: 'linear' });
  page1.nodes = [titleNode, startBtn, quiz];
  const guide1: GuideConfig = {
    enabled: true,
    characterId: 'default',
    bubbleSide: 'auto',
    yOffset: 0,
    steps: [
      { id: 'g-enter-1', trigger: { kind: 'pageEnter' }, text: '欢迎来到引导测试', emotion: 'happy', autoAdvanceMs: 0, skippable: true, once: false },
      { id: 'g-enter-2', trigger: { kind: 'pageEnter' }, text: '先点开始按钮试试看', emotion: 'neutral', autoAdvanceMs: 0, skippable: true, once: false },
      { id: 'g-click', trigger: { kind: 'click', nodeId: 'guide-start-btn' }, text: '你点击了开始按钮', emotion: 'cheer', autoAdvanceMs: 0, skippable: true, once: false },
      { id: 'g-answer', trigger: { kind: 'afterAnswer', correct: true }, text: '答对啦，真厉害', emotion: 'happy', autoAdvanceMs: 0, skippable: true, once: false },
      { id: 'g-manual', trigger: { kind: 'manual' }, text: '这是手动触发的提示', emotion: 'thinking', autoAdvanceMs: 0, skippable: true, once: false },
    ],
  };
  page1.guide = guide1;

  const page2 = createPage('自动推进页', undefined, { type: 'none', duration: 0, easing: 'linear' });
  page2.guide = {
    enabled: true,
    characterId: 'default',
    bubbleSide: 'auto',
    yOffset: 0,
    steps: [{ id: 'g-auto', trigger: { kind: 'pageEnter' }, text: '自动推进', emotion: 'neutral', autoAdvanceMs: 500, skippable: false, once: false }],
  };

  const page3 = createPage('一次页', undefined, { type: 'none', duration: 0, easing: 'linear' });
  page3.guide = {
    enabled: true,
    characterId: 'default',
    bubbleSide: 'auto',
    yOffset: 0,
    steps: [{ id: 'g-once', trigger: { kind: 'pageEnter' }, text: '只出现一次', emotion: 'neutral', autoAdvanceMs: 0, skippable: true, once: true }],
  };

  project.pages = [page1, page2, page3];
  const game: GameSettings = createDefaultGameSettings();
  game.enabled = true;
  game.hud.hideOnCover = false;
  game.results.enabled = false;
  game.guide.enabled = true;
  game.guide.typingSpeed = 30;
  game.guide.skippable = true;
  game.guide.defaultCharacter = { ...DEFAULT_GUIDE_CHARACTER, name: '小导', title: '学习向导' };
  project.settings = { ...project.settings, game };
  return normalizeProject(project);
}

/** 把设计坐标换算为页面客户端坐标（按舞台等比缩放与居中偏移） */
async function designToClient(page: PlaywrightPage, x: number, y: number): Promise<{ x: number; y: number }> {
  return page.evaluate(
    ({ dx, dy, w, h }) => {
      const canvas = document.querySelector('.plc-stage > canvas:not(.plc-annot-canvas)') as HTMLCanvasElement | null;
      if (!canvas) throw new Error('未找到舞台画布');
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(rect.width / w, rect.height / h);
      const offsetX = rect.left + (rect.width - w * scale) / 2;
      const offsetY = rect.top + (rect.height - h * scale) / 2;
      return { x: offsetX + dx * scale, y: offsetY + dy * scale };
    },
    { dx: x, dy: y, w: DESIGN_WIDTH, h: DESIGN_HEIGHT },
  );
}

test.describe('引导角色气泡', () => {
  test('独立 HTML 导出：引导气泡按触发队列提示，支持跳过、点击/答题/手动触发与自动推进', async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    const errors = trackPageErrors(page);
    const project = buildGuideProject();
    const runtimeCode = readFileSync(resolve(process.cwd(), 'public/runtime/pixi-lowcode-runtime.js'), 'utf8');
    const runtimeCss = readFileSync(resolve(process.cwd(), 'public/runtime/pixi-lowcode-runtime.css'), 'utf8');
    const options: ExportOptions = {
      title: '引导角色导出测试',
      showControls: true,
      enableKeyboard: true,
      showProgress: true,
      loopPages: false,
      includeNotes: false,
    };
    const html = buildExportHtml({ project, runtimeCode, runtimeCss, options });
    // 导出文件保持离线自包含：无外链脚本、无网络资源 url()
    expect(html).not.toMatch(/<script\b[^>]*\bsrc\s*=/i);
    expect(html).not.toMatch(/url\(\s*['"]?(?:https?:|\/\/)/i);
    expect(html).toContain('"guide"');
    const htmlPath = testInfo.outputPath('guide-demo.html');
    writeFileSync(htmlPath, html, 'utf8');

    await page.goto(pathToFileURL(htmlPath).href);
    await expect(page.locator('.plc-root')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible({ timeout: 30_000 });

    const guide = page.locator('.plc-guide');
    const launcher = page.locator('.plc-guide-launcher');

    // 1) 进入页面触发第一步：角色气泡与逐字文本出现，读屏状态区播报「引导：」，焦点移到「下一步」
    await expect(guide).toBeVisible();
    await expect(guide.locator('.plc-guide-name')).toHaveText('小导 · 学习向导');
    await expect(guide.locator('.plc-guide-text')).toHaveText('欢迎来到引导测试');
    await expect(guide.locator('.plc-guide-next')).toHaveAttribute('aria-label', '下一步（1/5）');
    await expect(guide.locator('.plc-guide-skip')).toBeVisible();
    await expect(page.locator('.plc-sr-hud')).toContainText('引导：欢迎来到引导测试');
    await expect(guide.locator('.plc-guide-next')).toBeFocused();
    const state1 = await page.evaluate(() => (window as unknown as { __plcGame: { guideState: () => { open: boolean; stepId: string | null; typing: boolean; total: number } } }).__plcGame.guideState());
    expect(state1.open).toBe(true);
    expect(state1.stepId).toBe('g-enter-1');
    expect(state1.total).toBe(5);
    expect(state1.typing).toBe(false);

    // 2) 回车推进到第二步，再按回车关闭气泡
    await page.keyboard.press('Enter');
    await expect(guide.locator('.plc-guide-text')).toHaveText('先点开始按钮试试看');
    await expect(guide.locator('.plc-guide-next')).toHaveAttribute('aria-label', '下一步（2/5）');
    await page.keyboard.press('Enter');
    await expect(page.locator('.plc-guide')).toHaveCount(0);
    // 存在手动触发步骤时左下角显示「查看引导」入口
    await expect(launcher).not.toHaveClass(/plc-hidden/);

    // 3) 点击带交互的开始按钮触发点击型引导，点「下一步」结束
    const buttonPoint = await designToClient(page, 210, 178);
    await page.mouse.click(buttonPoint.x, buttonPoint.y);
    await expect(guide.locator('.plc-guide-text')).toHaveText('你点击了开始按钮');
    await expect(guide.locator('.plc-guide-next')).toHaveAttribute('aria-label', '下一步（3/5）');
    await guide.locator('.plc-guide-next').click();
    await expect(page.locator('.plc-guide')).toHaveCount(0);

    // 4) 手动触发：点击「查看引导」显示手动步骤，末步按钮为「完成」，回车关闭
    await expect(launcher).not.toHaveClass(/plc-hidden/);
    await launcher.click();
    await expect(guide.locator('.plc-guide-text')).toHaveText('这是手动触发的提示');
    await expect(guide.locator('.plc-guide-next')).toContainText('完成');
    await expect(guide.locator('.plc-guide-next')).toHaveAttribute('aria-label', '下一步（5/5）');
    await page.keyboard.press('Enter');
    await expect(page.locator('.plc-guide')).toHaveCount(0);
    await expect(launcher).toHaveClass(/plc-hidden/);

    // 5) 键盘作答答对触发答题后引导；Esc 跳过关闭本页全部引导
    await page.keyboard.press('2');
    await expect(guide.locator('.plc-guide-text')).toHaveText('答对啦，真厉害');
    await expect(guide.locator('.plc-guide-next')).toHaveAttribute('aria-label', '下一步（4/5）');
    await page.keyboard.press('Escape');
    await expect(page.locator('.plc-guide')).toHaveCount(0);

    // 6) 展开默认收起的底部控制条（点击角落小图标），再下一页：不可跳过步骤按 Esc 不关闭，约 1.9 秒后自动推进关闭
    await page.locator('.plc-controls-toggle').click();
    await expect(page.locator('.plc-controls')).not.toHaveClass(/is-collapsed/);
    await page.locator('.plc-next').click();
    await expect(page.locator('.plc-page-btn')).toHaveText('2 / 3');
    await expect(guide.locator('.plc-guide-text')).toHaveText('自动推进');
    await expect(guide.locator('.plc-guide-skip')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('.plc-guide')).toHaveCount(1);
    await expect(page.locator('.plc-guide')).toHaveCount(0, { timeout: 6000 });

    // 7) 第 3 页：一次性步骤首次出现，推进关闭后离开再回来不再重复
    await page.locator('.plc-next').click();
    await expect(page.locator('.plc-page-btn')).toHaveText('3 / 3');
    await expect(guide.locator('.plc-guide-text')).toHaveText('只出现一次');
    await guide.locator('.plc-guide-next').click();
    await expect(page.locator('.plc-guide')).toHaveCount(0);
    await page.locator('.plc-prev').click();
    await expect(page.locator('.plc-page-btn')).toHaveText('2 / 3');
    await expect(guide.locator('.plc-guide-text')).toHaveText('自动推进');
    await expect(page.locator('.plc-guide')).toHaveCount(0, { timeout: 6000 });
    await page.locator('.plc-next').click();
    await expect(page.locator('.plc-page-btn')).toHaveText('3 / 3');
    await page.waitForTimeout(700);
    await expect(page.locator('.plc-guide')).toHaveCount(0);

    expect(errors).toEqual([]);
  });
});
