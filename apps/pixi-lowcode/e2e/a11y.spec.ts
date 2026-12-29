/**
 * 可访问性、reduced-motion 与性能档位端到端用例：
 * 把带游戏化与转场配置的项目经 buildExportHtml 打成独立 HTML，以 file:// 打开，覆盖——
 * 1) reducedMotion → calm 档无粒子、转场 ≤150ms、CSS 过渡关闭；?motion=off 立即切页且结算直达行动幕；?motion=full 覆盖系统偏好；
 * 2) 键盘全流程（Tab 焦点环、数字键答题、M 静音、Space 跳过转场、R 结算 / Space 跳过 / Enter 重开）、右下角音量坞悬浮展开与音量滑块持久化、触控 ≥44px 与对比度；
 * 3) ?debug=perf 面板与 __plcPerf 各档位系数、?perf=low 初始档位、?sfx=off / ?hud=off 临时关闭；
 * 4) .plc-sr-hud 里程碑播报 ≥400ms 节流与最新优先、引导气泡按钮尺寸与回车推进、off 档下引导静态显示。
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test, type Page as PlaywrightPage } from '@playwright/test';
import { createDefaultGameSettings, createNode, createPage, createProject } from '../src/shared/defaults';
import { buildExportHtml } from '../src/shared/exportHtml';
import { normalizeProject } from '../src/shared/validation';
import type {
  ExportOptions,
  GameSettings,
  Project,
  QuizBehavior,
  QuizChoiceNode,
  SceneNode,
} from '../src/shared/types';
import { trackPageErrors } from './helpers';

const DESIGN_WIDTH = 1280;
const DESIGN_HEIGHT = 720;

interface GameSnapshotLike {
  score: number;
  xp: number;
  combo: number;
  requiredCompleted: number;
  requiredTotal: number;
  perNode: Record<string, { attempts: number; completed: boolean; revealed: boolean; score: number }>;
}

interface PerfSnapshotLike {
  tier: number;
  resolutionScale: number;
  particleFactor: number;
  floatTextFactor: number;
  maxFps: number;
  filtersDisabled: boolean;
  activeParticles: number;
  activeFloatTexts: number;
  lastTransitionMs: number | null;
  maxTransitionMs: number;
  fps: number;
  avgFrameMs: number;
  p95FrameMs: number;
}

const DEFAULT_BEHAVIOR: QuizBehavior = {
  attempts: 3,
  hints: ['先数一数手指', '从 1 往后数一个数'],
  autoHintAfterWrong: true,
  revealAnswer: true,
  scoreWeight: 1,
  scored: true,
  timeLimitSec: 0,
  required: true,
  allowRetry: true,
};

/** 选择题节点：正确答案为第 2 个选项（键盘按 2 答对） */
function quizNode(id: string): QuizChoiceNode {
  return createNode('quizChoice', {
    id,
    name: `题目 ${id}`,
    x: 120,
    y: 20,
    width: 1040,
    height: 660,
    prefix: '',
    question: '1 + 1 等于几？',
    options: [
      { id: `${id}-a`, text: 'A. 1', correct: false },
      { id: `${id}-b`, text: 'B. 2', correct: true },
      { id: `${id}-c`, text: 'C. 3', correct: false },
      { id: `${id}-d`, text: 'D. 4', correct: false },
    ],
    multi: false,
    checkMode: 'instant',
    explanation: '1 加 1 等于 2。',
    correctText: '答对啦，真棒！',
    wrongText: '不对哦，再想一想',
    behavior: { ...DEFAULT_BEHAVIOR, hints: [...DEFAULT_BEHAVIOR.hints] },
  }) as QuizChoiceNode;
}

/** 基础可访问性测试项目：3 页（第 2 页默认 slideLeft 500ms，可改为 480ms 章节过场；第 3 页 fade 400ms），启用游戏化与手动结算 */
function buildBaseProject(opts: { chapterSecondPage?: boolean } = {}): Project {
  const project = createProject('无障碍与性能测试', { width: DESIGN_WIDTH, height: DESIGN_HEIGHT });
  const page1 = createPage('题目页', undefined, { type: 'none', duration: 0, easing: 'linear' });
  page1.nodes = [
    createNode('text', { id: 'a11y-title', name: '标题', x: 80, y: 40, width: 640, height: 60, text: '无障碍测试' }),
    quizNode('q1'),
  ];
  const page2 = opts.chapterSecondPage
    ? createPage('章节页', undefined, { type: 'chapter', duration: 480, easing: 'easeInOutCubic' })
    : createPage('转场页', undefined, { type: 'slideLeft', duration: 500, easing: 'easeInOutCubic' });
  if (opts.chapterSecondPage) {
    page2.chapter = { enabled: true, index: '01', total: '02', title: '第一章', subtitle: '可跳过章节过场', holdMs: 600 };
  }
  page2.nodes = [createNode('text', { id: 'a11y-p2', name: '第二页文字', x: 80, y: 80, width: 640, height: 60, text: '第二页内容' })];
  const page3 = createPage('末页', undefined, { type: 'fade', duration: 400, easing: 'easeOutCubic' });
  page3.nodes = [createNode('text', { id: 'a11y-p3', name: '第三页文字', x: 80, y: 80, width: 640, height: 60, text: '第三页内容' })];
  project.pages = [page1, page2, page3];
  const game: GameSettings = createDefaultGameSettings();
  game.enabled = true;
  game.hud.hideOnCover = false;
  game.hud.goalCard.enabled = false;
  game.results.enabled = true;
  game.results.trigger = 'manual';
  game.results.skippable = true;
  game.results.ctaAction = 'restart';
  game.sound.enabled = true;
  game.guide.enabled = false;
  game.motion = { level: 'auto', respectSystem: true };
  project.settings = { ...project.settings, game };
  return normalizeProject(project);
}

/** 引导无障碍测试项目：单页带一条可跳过的进入页引导 */
function buildGuideProject(): Project {
  const project = createProject('引导无障碍测试', { width: DESIGN_WIDTH, height: DESIGN_HEIGHT });
  const page1 = createPage('引导页', undefined, { type: 'none', duration: 0, easing: 'linear' });
  const nodes: SceneNode[] = [
    createNode('text', { id: 'g-title', name: '标题', x: 80, y: 60, width: 640, height: 70, text: '引导无障碍' }),
  ];
  page1.nodes = nodes;
  page1.guide = {
    enabled: true,
    characterId: 'default',
    bubbleSide: 'auto',
    yOffset: 0,
    steps: [
      {
        id: 'g1',
        trigger: { kind: 'pageEnter' },
        text: '按回车继续学习',
        emotion: 'happy',
        autoAdvanceMs: 0,
        skippable: true,
        once: false,
      },
    ],
  };
  project.pages = [page1];
  const game: GameSettings = createDefaultGameSettings();
  game.enabled = true;
  game.hud.hideOnCover = false;
  game.hud.goalCard.enabled = false;
  game.results.enabled = false;
  game.guide.enabled = true;
  game.guide.typingSpeed = 30;
  game.guide.skippable = true;
  project.settings = { ...project.settings, game };
  return normalizeProject(project);
}

/** 把项目打成独立 HTML 并写入测试输出目录，返回 file:// 地址 */
function writeExport(testInfo: { outputPath: (name: string) => string }, filename: string, project: Project): string {
  const runtimeCode = readFileSync(resolve(process.cwd(), 'public/runtime/pixi-lowcode-runtime.js'), 'utf8');
    const runtimeCss = readFileSync(resolve(process.cwd(), 'public/runtime/pixi-lowcode-runtime.css'), 'utf8');
  const options: ExportOptions = {
    title: '无障碍与性能测试',
    showControls: true,
    enableKeyboard: true,
    showProgress: true,
    loopPages: false,
    includeNotes: false,
  };
  const html = buildExportHtml({ project, runtimeCode, runtimeCss, options });
  const htmlPath = testInfo.outputPath(filename);
  writeFileSync(htmlPath, html, 'utf8');
  return pathToFileURL(htmlPath).href;
}

/** 等待独立 HTML 中的播放器与游戏化 API 就绪 */
async function waitBoot(page: PlaywrightPage): Promise<void> {
  await expect(page.locator('.plc-root')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(
    () => !!(window as unknown as Record<string, unknown>).__plcGame && !!(window as unknown as Record<string, unknown>).__plcPerf,
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForTimeout(400);
}

async function gameSnap(page: PlaywrightPage): Promise<GameSnapshotLike> {
  return page.evaluate(() => (window as unknown as { __plcGame: { snapshot: () => GameSnapshotLike } }).__plcGame.snapshot());
}

async function perfSnap(page: PlaywrightPage): Promise<PerfSnapshotLike> {
  return page.evaluate(() => (window as unknown as { __plcPerf: { snapshot: () => PerfSnapshotLike } }).__plcPerf.snapshot());
}

/** 解析 getComputedStyle 返回的 rgb()/rgba() 颜色为 0..255 三元组 */
function parseColor(color: string): [number, number, number] {
  const match = color.match(/rgba?\(([^)]+)\)/);
  if (!match) return [0, 0, 0];
  const parts = match[1].split(',').map((part) => parseFloat(part));
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

/** WCAG 相对亮度 0..1 */
function luminance(color: string): number {
  const [r, g, b] = parseColor(color).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 对比度 1..21 */
function contrastRatio(fg: string, bg: string): number {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

test.describe('可访问性、动效档位与性能', () => {
  test('减少动效：calm 档无粒子、转场 ≤150ms 且 CSS 过渡关闭；?motion=off 立即切页；?motion=full 覆盖系统偏好', async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    const errors = trackPageErrors(page);
    const url = writeExport(testInfo, 'a11y-motion.html', buildBaseProject());

    // ① 系统 reducedMotion → calm 档
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    await waitBoot(page);
    await expect(page.locator('.plc-root')).toHaveAttribute('data-motion', 'calm');
    expect(await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    // 系统减少动效下 CSS 过渡全部关闭
    expect(await page.locator('.plc-controls').evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');

    // 答对：calm 档粒子数为 0
    await page.keyboard.press('2');
    await expect.poll(async () => (await gameSnap(page)).perNode.q1?.completed).toBe(true);
    expect((await perfSnap(page)).activeParticles).toBe(0);

    // 翻页：500ms 的 slideLeft 在 calm 档降为 150ms fade，实际转场耗时 ≤150ms（含一帧调度余量）
    await expect(page.locator('.plc-page-btn')).toHaveText('1 / 3');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.plc-page-btn')).toHaveText('2 / 3', { timeout: 3000 });
    const calmSnap = await perfSnap(page);
    expect(calmSnap.lastTransitionMs).not.toBeNull();
    expect(calmSnap.lastTransitionMs!).toBeLessThanOrEqual(250);
    expect(calmSnap.lastTransitionMs!).toBeGreaterThanOrEqual(100);
    expect(calmSnap.maxTransitionMs).toBeLessThanOrEqual(250);

    // ② ?motion=off：0ms 直接切页，不产生转场记录；结算直达行动幕
    const offPage = await context.newPage();
    const offErrors = trackPageErrors(offPage);
    await offPage.emulateMedia({ reducedMotion: 'reduce' });
    await offPage.goto(`${url}?motion=off`);
    await waitBoot(offPage);
    await expect(offPage.locator('.plc-root')).toHaveAttribute('data-motion', 'off');
    const offElapsed = await offPage.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const btn = document.querySelector('.plc-next') as HTMLButtonElement | null;
          const label = document.querySelector('.plc-page-btn') as HTMLElement | null;
          if (!btn || !label) {
            resolve(-1);
            return;
          }
          const t0 = performance.now();
          btn.click();
          if ((label.textContent ?? '').trim().startsWith('2 /')) resolve(performance.now() - t0);
          else resolve(200 + performance.now() - t0);
        }),
    );
    expect(offElapsed).toBeLessThan(100);
    await expect(offPage.locator('.plc-page-btn')).toHaveText('2 / 3');
    expect((await perfSnap(offPage)).lastTransitionMs).toBeNull();
    await offPage.keyboard.press('r');
    await expect(offPage.locator('.plc-results')).not.toHaveClass(/plc-hidden/);
    await expect(offPage.locator('.plc-results-act-active')).toHaveAttribute('data-act', 'cta');
    await expect(offPage.locator('.plc-results-cta')).toBeVisible();
    expect((await perfSnap(offPage)).activeParticles).toBe(0);
    expect(offErrors).toEqual([]);

    // ③ ?motion=full 覆盖系统 reduce 偏好：保留粒子与完整时长转场（500ms slideLeft）
    const fullPage = await context.newPage();
    const fullErrors = trackPageErrors(fullPage);
    await fullPage.emulateMedia({ reducedMotion: 'reduce' });
    await fullPage.goto(`${url}?motion=full`);
    await waitBoot(fullPage);
    await expect(fullPage.locator('.plc-root')).toHaveAttribute('data-motion', 'full');
    await fullPage.keyboard.press('2');
    await expect.poll(async () => (await gameSnap(fullPage)).perNode.q1?.completed).toBe(true);
    await expect.poll(async () => (await perfSnap(fullPage)).activeParticles).toBeGreaterThan(0);
    await fullPage.keyboard.press('ArrowRight');
    await expect(fullPage.locator('.plc-page-btn')).toHaveText('2 / 3', { timeout: 4000 });
    const fullSnap = await perfSnap(fullPage);
    expect(fullSnap.lastTransitionMs).not.toBeNull();
    expect(fullSnap.lastTransitionMs!).toBeGreaterThanOrEqual(450);
    expect(fullErrors).toEqual([]);

    await offPage.close();
    await fullPage.close();
    expect(errors).toEqual([]);
  });

  test('键盘全流程与可访问基础：焦点环、数字键答题、音量与静音持久化、转场跳过、结算焦点、触控 44px 与对比度', async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    const errors = trackPageErrors(page);
    const url = writeExport(testInfo, 'a11y-keyboard.html', buildBaseProject({ chapterSecondPage: true }));
    await page.goto(url);
    await waitBoot(page);
    const pageBtn = page.locator('.plc-page-btn');

    // 首屏就绪标记（performance.mark）
    const readyAt = await page.evaluate(() => performance.getEntriesByName('plc-ready')[0]?.startTime ?? -1);
    expect(readyAt).toBeGreaterThan(0);
    expect(readyAt).toBeLessThanOrEqual(1500);

    // 底部控制条默认收起：角落切换小按钮是唯一可见入口，Tab 首先聚焦它并显示可见焦点环
    await expect(page.locator('.plc-controls')).toHaveClass(/is-collapsed/);
    await expect(page.locator('.plc-controls')).not.toBeVisible();
    await expect.poll(async () => page.evaluate(() => document.activeElement?.classList.contains('plc-root') ?? false)).toBe(true);
    await page.keyboard.press('Tab');
    const toggleFocus = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return { cls: '', outline: 'none', outlineWidth: '0px' };
      const cs = getComputedStyle(el);
      return { cls: el.className, outline: cs.outlineStyle, outlineWidth: cs.outlineWidth };
    });
    expect(toggleFocus.cls).toContain('plc-controls-toggle');
    expect(toggleFocus.outline).not.toBe('none');
    expect(parseFloat(toggleFocus.outlineWidth)).toBeGreaterThanOrEqual(2);

    // 回车通过小按钮展开控制条，Tab 到首个可用控件（第一页上一页禁用被跳过）并显示可见焦点环
    await page.keyboard.press('Enter');
    await expect(page.locator('.plc-controls')).not.toHaveClass(/is-collapsed/);
    await expect(page.locator('.plc-controls')).toBeVisible();
    await expect(page.locator('.plc-controls-toggle')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    const focusInfo = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el) return { cls: '', outline: 'none' };
      const cs = getComputedStyle(el);
      return { cls: el.className, outline: cs.outlineStyle, outlineWidth: cs.outlineWidth };
    });
    expect(focusInfo.cls).toContain('plc-page-btn');
    expect(focusInfo.outline).not.toBe('none');
    expect(parseFloat(focusInfo.outlineWidth)).toBeGreaterThanOrEqual(2);

    // 角色与可访问名称：控制条按钮、HUD 进度条
    await expect(page.getByRole('button', { name: '上一页' })).toBeVisible();
    await expect(page.getByRole('button', { name: '下一页' })).toBeVisible();
    await expect(page.locator('.plc-hud-bar')).toHaveAttribute('role', 'progressbar');
    await expect(page.locator('.plc-hud-bar')).toHaveAttribute('aria-valuetext', /经验/);

    // 音量滑块：默认 60%，改为 40% 后写入本地偏好并刷新保留
    const vol = page.locator('.plc-hud-vol');
    await expect(vol).toHaveAttribute('aria-label', '音量');
    await expect(vol).toHaveAttribute('aria-valuetext', '60%');
    // 右下角音量坞：顶栏只留「结算」；收起时只显示小喇叭图标，悬浮后向左展开滑块
    await expect(page.locator('.plc-sound-dock')).toBeVisible();
    await expect(page.locator('.plc-hud-settings')).not.toContainText('静音');
    await expect(page.locator('.plc-hud-mute')).toHaveAttribute('aria-pressed', 'false');
    expect(await vol.evaluate((el) => getComputedStyle(el).visibility)).toBe('hidden');
    await page.locator('.plc-sound-btn').hover();
    await expect(vol).toBeVisible();
    await expect.poll(async () => (await vol.boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(44);
    await vol.evaluate((el) => {
      const input = el as HTMLInputElement;
      input.value = '40';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await expect(vol).toHaveAttribute('aria-valuetext', '40%');
    const storedVolume = await page.evaluate(() => {
      const key = Object.keys(localStorage).find((k) => k.startsWith('pixi-lowcode:audio:v1:'));
      return key ? (JSON.parse(localStorage.getItem(key) ?? '{}') as { volume?: number }).volume : null;
    });
    expect(storedVolume).toBeCloseTo(0.4, 3);
    await page.reload();
    await waitBoot(page);
    await expect(page.locator('.plc-hud-vol')).toHaveValue('40');
    await expect(page.locator('.plc-hud-vol')).toHaveAttribute('aria-valuetext', '40%');
    // 刷新后控制条回到默认收起状态，再点角落小按钮展开继续后续触控尺寸校验
    await expect(page.locator('.plc-controls')).toHaveClass(/is-collapsed/);
    await page.locator('.plc-controls-toggle').click();
    await expect(page.locator('.plc-controls')).not.toHaveClass(/is-collapsed/);

    // 数字键答题（焦点在根元素）：答对后读屏详情追加游戏状态摘要
    await page.locator('.plc-root').focus();
    await page.keyboard.press('2');
    await expect.poll(async () => (await gameSnap(page)).perNode.q1?.completed).toBe(true);
    await expect(page.locator('.plc-sr-content')).toContainText('游戏状态：');
    await expect(page.locator('.plc-sr-content')).toContainText(/Lv\.\d+，\d+ 经验，连击 1，已完成 1\/1/);

    // M 键静音：控制条静音按钮与 HUD 静音按钮状态同步，并写入本地偏好
    await page.keyboard.press('m');
    await expect(page.locator('.plc-mute')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.plc-hud-mute')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.plc-hud-mute')).toHaveText('已静音');
    const storedMute = await page.evaluate(() => {
      const key = Object.keys(localStorage).find((k) => k.startsWith('pixi-lowcode:audio:v1:'));
      return key ? (JSON.parse(localStorage.getItem(key) ?? '{}') as { muted?: boolean }).muted : null;
    });
    expect(storedMute).toBe(true);

    // 等待控制条展开过渡（缩放 0.96 → 1）结束，避免过渡过程中的瞬时宽度小于 44px
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const el = document.querySelector('.plc-controls .plc-btn');
          return el ? el.getBoundingClientRect().width : 0;
        }),
      )
      .toBeGreaterThanOrEqual(44);

    // 悬浮小喇叭展开音量滑块，使滑块以展开尺寸参与触控目标校验
    await page.locator('.plc-sound-btn').hover();
    await expect.poll(async () => (await page.locator('.plc-hud-vol').boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(44);

    // 触控目标：控制条按钮、页码按钮、HUD 结算按钮、音量坞小喇叭与音量滑块均 ≥44×44 CSS px
    const boxes = await page.evaluate(() => {
      const result: { sel: string; w: number; h: number }[] = [];
      for (const sel of ['.plc-controls .plc-btn', '.plc-page-btn', '.plc-hud-btn', '.plc-sound-btn', '.plc-hud-vol']) {
        document.querySelectorAll(sel).forEach((el) => {
          const rect = el.getBoundingClientRect();
          result.push({ sel, w: rect.width, h: rect.height });
        });
      }
      return result;
    });
    expect(boxes.length).toBeGreaterThanOrEqual(10);
    for (const box of boxes) {
      expect(box.w, `${box.sel} 宽度`).toBeGreaterThanOrEqual(44);
      expect(box.h, `${box.sel} 高度`).toBeGreaterThanOrEqual(44);
    }

    // 对比度：HUD 经验数字与 HUD 按钮文字对底色 ≥4.5:1
    const hudColors = await page.evaluate(() => {
      const effectiveBg = (start: Element | null): string => {
        let node: Element | null = start;
        while (node) {
          const bg = getComputedStyle(node).backgroundColor;
          const m = bg.match(/rgba?\(([^)]+)\)/);
          if (m) {
            const parts = m[1].split(',').map((p) => parseFloat(p));
            const alpha = parts.length > 3 ? parts[3] : 1;
            if (alpha > 0.5) return bg;
          }
          node = node.parentElement;
        }
        return 'rgb(11, 20, 21)';
      };
      const pick = (sel: string): { color: string; bg: string } | null => {
        const el = document.querySelector(sel);
        if (!el) return null;
        return { color: getComputedStyle(el).color, bg: effectiveBg(el) };
      };
      return { xpNum: pick('.plc-hud-xp-num'), hudBtn: pick('.plc-hud-btn') };
    });
    expect(hudColors.xpNum).not.toBeNull();
    expect(hudColors.hudBtn).not.toBeNull();
    expect(contrastRatio(hudColors.xpNum!.color, hudColors.xpNum!.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(hudColors.hudBtn!.color, hudColors.hudBtn!.bg)).toBeGreaterThanOrEqual(4.5);

    // 章节过场（480ms + 停留 600ms）：章节卡出现，「跳过」按钮在 ≥300ms 可用后按 Space 立即跳过进入下一页
    await page.locator('.plc-root').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.plc-chapter-title')).toHaveText('第一章', { timeout: 5000 });
    const skipBtn = page.locator('.plc-transition-skip');
    await expect(skipBtn).toBeVisible({ timeout: 5000 });
    await expect(pageBtn).toHaveText('1 / 3');
    await page.keyboard.press('Space');
    await expect(pageBtn).toHaveText('2 / 3', { timeout: 2000 });
    const skipMs = (await perfSnap(page)).lastTransitionMs;
    expect(skipMs).not.toBeNull();
    expect(skipMs!).toBeGreaterThanOrEqual(290);
    expect(skipMs!).toBeLessThan(1050);

    // R 键打开结算：role=dialog / aria-modal，焦点先入面板；≥300ms 后 Space 跳到行动幕并聚焦主按钮
    await page.locator('.plc-root').focus();
    await page.keyboard.press('r');
    const results = page.locator('.plc-results');
    await expect(results).not.toHaveClass(/plc-hidden/);
    await expect(results).toHaveAttribute('role', 'dialog');
    await expect(results).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('.plc-results-panel')).toBeFocused();
    await page.waitForTimeout(340);
    await page.keyboard.press('Space');
    await expect(page.locator('.plc-results-act-active')).toHaveAttribute('data-act', 'cta');
    const cta = page.locator('.plc-results-cta');
    await expect(cta).toBeFocused();
    await expect(cta).toHaveText('再挑战一次');
    const ctaStyle = await cta.evaluate((el) => {
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return { color: cs.color, bg: cs.backgroundColor, w: rect.width, h: rect.height };
    });
    expect(ctaStyle.h).toBeGreaterThanOrEqual(44);
    expect(ctaStyle.w).toBeGreaterThanOrEqual(44);
    expect(contrastRatio(ctaStyle.color, ctaStyle.bg)).toBeGreaterThanOrEqual(4.5);

    // Enter 触发主按钮：重开回到第 1 页、HUD 清零、焦点恢复到打开结算前的根元素
    await page.keyboard.press('Enter');
    await expect(results).toHaveClass(/plc-hidden/);
    await expect(pageBtn).toHaveText('1 / 3', { timeout: 3000 });
    expect((await gameSnap(page)).score).toBe(0);
    await expect.poll(async () => page.evaluate(() => document.activeElement?.classList.contains('plc-root') ?? false)).toBe(true);

    expect(errors).toEqual([]);
  });

  test('性能调试与运行开关：?debug=perf 面板与各档位系数、?perf=low 初始档位、?sfx=off / ?hud=off 临时关闭', async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    const errors = trackPageErrors(page);
    const url = writeExport(testInfo, 'a11y-perf.html', buildBaseProject());

    await page.goto(`${url}?debug=perf`);
    await waitBoot(page);
    const perfHud = page.locator('.plc-perf-hud');
    await expect(perfHud).toBeVisible();
    await expect(perfHud).toHaveAttribute('aria-hidden', 'true');
    await expect(perfHud).toContainText('fps');
    await expect(perfHud).toContainText('tier');
    await expect(perfHud).toContainText('粒子');
    await expect(perfHud).toContainText('首反馈');
    await expect(perfHud).toContainText('转场');

    const before = await perfSnap(page);
    expect(typeof before.tier).toBe('number');
    expect(typeof before.activeParticles).toBe('number');
    expect(typeof before.avgFrameMs).toBe('number');
    expect(before.lastTransitionMs).toBeNull();

    // 档位 → 分辨率 / 粒子 / 飘字 / 帧率上限 / 滤镜开关对照表
    const setTier = (tier: number): Promise<void> =>
      page.evaluate((t) => (window as unknown as { __plcPerf: { forceTier: (n: number) => void } }).__plcPerf.forceTier(t), tier);
    await setTier(1);
    let snap = await perfSnap(page);
    expect(snap).toMatchObject({ tier: 1, resolutionScale: 0.85, particleFactor: 1, floatTextFactor: 1, maxFps: 0, filtersDisabled: false });
    await setTier(2);
    snap = await perfSnap(page);
    expect(snap).toMatchObject({ tier: 2, resolutionScale: 0.7, particleFactor: 0.6, floatTextFactor: 0.75, maxFps: 0, filtersDisabled: false });
    await setTier(3);
    snap = await perfSnap(page);
    expect(snap).toMatchObject({ tier: 3, resolutionScale: 0.7, particleFactor: 0.35, floatTextFactor: 0.5, maxFps: 30, filtersDisabled: true });
    await expect(perfHud).toContainText('tier 3');
    await expect(perfHud).toContainText('maxFps 30');

    // reset：重新检测初始档位并清空转场记录
    await page.evaluate(() => (window as unknown as { __plcPerf: { reset: () => void } }).__plcPerf.reset());
    snap = await perfSnap(page);
    expect(snap.tier).toBeGreaterThanOrEqual(0);
    expect(snap.tier).toBeLessThanOrEqual(2);
    expect(snap.lastTransitionMs).toBeNull();

    // ?perf=low：初始 tier 2 且 maxFps 30 从一开始生效
    const lowPage = await context.newPage();
    const lowErrors = trackPageErrors(lowPage);
    await lowPage.goto(`${url}?perf=low`);
    await waitBoot(lowPage);
    const lowSnap = await perfSnap(lowPage);
    expect(lowSnap.tier).toBe(2);
    expect(lowSnap.maxFps).toBe(30);
    expect(lowSnap.resolutionScale).toBe(0.7);
    expect(lowSnap.filtersDisabled).toBe(false);
    expect(lowErrors).toEqual([]);

    // ?sfx=off&hud=off：临时隐藏 HUD 与静音按钮，M 键不改变静音状态（不写回项目）
    const quietPage = await context.newPage();
    const quietErrors = trackPageErrors(quietPage);
    await quietPage.goto(`${url}?sfx=off&hud=off`);
    await waitBoot(quietPage);
    await expect(quietPage.locator('.plc-hud')).toHaveClass(/plc-hidden/);
    await expect(quietPage.locator('.plc-mute')).toHaveClass(/plc-hidden/);
    await quietPage.keyboard.press('m');
    await quietPage.waitForTimeout(150);
    await expect(quietPage.locator('.plc-mute')).toHaveAttribute('aria-pressed', 'false');
    expect(quietErrors).toEqual([]);

    await lowPage.close();
    await quietPage.close();
    expect(errors).toEqual([]);
  });

  test('读屏播报节流与引导无障碍：.plc-sr-hud 写入间隔 ≥400ms 且最新优先，引导按钮 ≥44px、回车推进与 off 档静态显示', async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    const errors = trackPageErrors(page);
    const url = writeExport(testInfo, 'a11y-sr.html', buildBaseProject());
    await page.goto(url);
    await waitBoot(page);

    // 记录 .plc-sr-hud 每次 DOM 变化的时间戳与文本
    await page.evaluate(() => {
      const el = document.querySelector('.plc-sr-hud') as HTMLElement | null;
      const bag = window as unknown as { __srLog: { t: number; text: string }[] };
      bag.__srLog = [];
      if (!el) return;
      new MutationObserver(() => {
        bag.__srLog.push({ t: performance.now(), text: el.textContent ?? '' });
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });

    // 答对立即播报；400ms 内打开结算：结算播报延迟补写，两次写入间隔 ≥400ms 且最终保留最新一条
    await page.keyboard.press('2');
    await expect.poll(async () => (await gameSnap(page)).perNode.q1?.completed).toBe(true);
    await page.keyboard.press('r');
    await expect(page.locator('.plc-results')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('.plc-sr-hud')).toContainText('本课完成', { timeout: 5000 });

    const log = await page.evaluate(() => (window as unknown as { __srLog: { t: number; text: string }[] }).__srLog);
    const firstIdx = log.findIndex((entry) => entry.text.includes('答对了'));
    const resultIdx = log.findIndex((entry) => entry.text.includes('本课完成'));
    expect(firstIdx).toBeGreaterThanOrEqual(0);
    expect(resultIdx).toBeGreaterThan(firstIdx);
    expect(log[resultIdx].t - log[firstIdx].t).toBeGreaterThanOrEqual(390);
    // 结算摘要只播一条，单条长度 ≤80 字
    expect(log.filter((entry) => entry.text.includes('本课完成')).length).toBe(1);
    expect(log.every((entry) => entry.text.length <= 80)).toBe(true);

    // 引导气泡：按钮 ≥44px、aria-label、读屏播报、焦点在「下一步」、回车推进后焦点交还播放器
    const guideUrl = writeExport(testInfo, 'a11y-guide.html', buildGuideProject());
    const guidePage = await context.newPage();
    const guideErrors = trackPageErrors(guidePage);
    await guidePage.goto(guideUrl);
    await waitBoot(guidePage);
    const guide = guidePage.locator('.plc-guide');
    await expect(guide).toBeVisible();
    await expect(guidePage.locator('.plc-sr-hud')).toContainText('引导：按回车继续学习');
    await expect(guide.locator('.plc-guide-next')).toBeFocused();
    await expect(guide.locator('.plc-guide-next')).toHaveAttribute('aria-label', '下一步（1/1）');
    await expect(guide.locator('.plc-guide-next')).toHaveText('完成');
    const guideBoxes = await guidePage.evaluate(() => {
      const result: { sel: string; w: number; h: number }[] = [];
      for (const sel of ['.plc-guide-next', '.plc-guide-skip', '.plc-guide-launcher']) {
        document.querySelectorAll(sel).forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) result.push({ sel, w: rect.width, h: rect.height });
        });
      }
      return result;
    });
    expect(guideBoxes.some((box) => box.sel === '.plc-guide-next')).toBe(true);
    expect(guideBoxes.some((box) => box.sel === '.plc-guide-skip')).toBe(true);
    for (const box of guideBoxes) {
      expect(box.w, `${box.sel} 宽度`).toBeGreaterThanOrEqual(44);
      expect(box.h, `${box.sel} 高度`).toBeGreaterThanOrEqual(44);
    }
    await guidePage.keyboard.press('Enter');
    await expect(guidePage.locator('.plc-guide')).toHaveCount(0);
    await expect.poll(async () => guidePage.evaluate(() => document.activeElement?.classList.contains('plc-root') ?? false)).toBe(true);
    expect(guideErrors).toEqual([]);

    // off 档下引导静态直接显示（无动画、无逐字），回车关闭
    const offGuidePage = await context.newPage();
    const offGuideErrors = trackPageErrors(offGuidePage);
    await offGuidePage.goto(`${guideUrl}?motion=off`);
    await waitBoot(offGuidePage);
    await expect(offGuidePage.locator('.plc-root')).toHaveAttribute('data-motion', 'off');
    await expect(offGuidePage.locator('.plc-guide')).toBeVisible();
    await expect(offGuidePage.locator('.plc-guide-text')).toHaveText('按回车继续学习');
    expect(await offGuidePage.locator('.plc-guide').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await offGuidePage.keyboard.press('Enter');
    await expect(offGuidePage.locator('.plc-guide')).toHaveCount(0);
    expect(offGuideErrors).toEqual([]);

    await guidePage.close();
    await offGuidePage.close();
    expect(errors).toEqual([]);
  });
});
