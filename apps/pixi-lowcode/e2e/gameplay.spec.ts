/**
 * 游戏化答题端到端用例：以手写的游戏化项目直接挂载播放运行时，
 * 覆盖答题即时反馈（飘字 / 粒子 / 音效耗时预算）、答错提示阶梯与提示按钮、
 * 连击里程碑、用尽次数揭示并锁定、"再做一次"不计分、键盘作答，
 * 以及填空 / 排序 / 连线三类题型的统一判题行为。
 */

import { expect, test, type Page as PlaywrightPage } from '@playwright/test';
import { createDefaultGameSettings, createNode, createPage, createProject } from '../src/shared/defaults';
import { normalizeProject } from '../src/shared/validation';
import type {
  FillBlankNode,
  GameSettings,
  MatchingNode,
  Project,
  QuizBehavior,
  QuizChoiceNode,
  SceneNode,
  SortableNode,
} from '../src/shared/types';

const DESIGN_WIDTH = 1280;
const DESIGN_HEIGHT = 720;

/** 选择题测试节点默认行为：3 次机会、三级提示、答错自动提示、可重做 */
const DEFAULT_BEHAVIOR: QuizBehavior = {
  attempts: 3,
  hints: ['先数一数手指', '从 1 往后数一个数', '答案是 2'],
  autoHintAfterWrong: true,
  revealAnswer: true,
  scoreWeight: 1,
  scored: true,
  timeLimitSec: 0,
  required: true,
  allowRetry: true,
};

function quizNode(id: string, overrides: Partial<QuizChoiceNode> = {}): QuizChoiceNode {
  const base = createNode('quizChoice', {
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
  const { behavior, ...rest } = overrides;
  return { ...base, ...rest, behavior: { ...base.behavior!, ...(behavior ?? {}) } } as QuizChoiceNode;
}

/** 构造启用游戏化的测试项目：页面切换无转场、关闭结算覆盖层、HUD 在首页可见 */
function buildProject(pages: { name: string; nodes: SceneNode[] }[]): Project {
  const project = createProject('游戏化运行时测试', { width: DESIGN_WIDTH, height: DESIGN_HEIGHT });
  project.pages = pages.map((item, index) => {
    const page = createPage(item.name || `第 ${index + 1} 页`, undefined, { type: 'none', duration: 0, easing: 'linear' });
    page.nodes = item.nodes;
    return page;
  });
  const game: GameSettings = createDefaultGameSettings();
  game.enabled = true;
  game.hud.hideOnCover = false;
  game.results.enabled = false;
  project.settings = { ...project.settings, game };
  // 规范化与导出路径保持一致，确保行为默认值、游戏设置完整
  return normalizeProject(project);
}

/** 挂载独立播放运行时并等待游戏化 API 就绪 */
async function mountGame(page: PlaywrightPage, project: Project, startPage = 0): Promise<void> {
  await page.goto('/');
  await page.evaluate(
    async ({ projectData, startPage: start }) => {
      document.body.innerHTML =
        '<div id="gameplay-host" style="position:fixed;left:0;top:0;width:100vw;height:100vh;margin:0;overflow:hidden"></div>';
      const styleText = await fetch('/runtime/pixi-lowcode-runtime.css').then((r) => r.text());
      const styleEl = document.createElement('style');
      styleEl.textContent = styleText;
      document.head.appendChild(styleEl);
      const script = document.createElement('script');
      script.src = '/runtime/pixi-lowcode-runtime.js';
      await new Promise<void>((resolve, reject) => {
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('运行时脚本加载失败'));
        document.head.appendChild(script);
      });
      const api = (window as unknown as { PixiLowcode: { mountPlayer: (options: unknown) => Promise<unknown> } }).PixiLowcode;
      const container = document.getElementById('gameplay-host');
      if (!container) throw new Error('缺少挂载容器');
      await api.mountPlayer({
        project: projectData,
        options: {
          showControls: true,
          enableKeyboard: true,
          showProgress: true,
          loopPages: false,
          includeNotes: false,
          previewMode: false,
        },
        container,
        startPage: start,
      });
    },
    { projectData: project, startPage },
  );
  await page.waitForFunction(
    () => !!(window as unknown as Record<string, unknown>).__plcGame && !!(window as unknown as Record<string, unknown>).__plcPerf,
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForSelector('#gameplay-host .plc-stage > canvas:not(.plc-annot-canvas)', { timeout: 30_000 });
  // 固定最高性能档位，避免测试机核心数较低时粒子 / 飘字被降档系数削减
  await page.evaluate(() => (window as unknown as { __plcPerf: { forceTier: (tier: number) => void } }).__plcPerf.forceTier(0));
  await page.waitForTimeout(350);
}

/** 把设计坐标换算为页面客户端坐标（按舞台等比缩放与居中偏移） */
async function designToClient(page: PlaywrightPage, x: number, y: number): Promise<{ x: number; y: number }> {
  return page.evaluate(
    ({ dx, dy, w, h }) => {
      const canvas = document.querySelector('#gameplay-host .plc-stage > canvas:not(.plc-annot-canvas)') as HTMLCanvasElement | null;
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

/** 点击设计坐标处的舞台元素 */
async function clickDesign(page: PlaywrightPage, x: number, y: number): Promise<void> {
  const point = await designToClient(page, x, y);
  await page.mouse.click(point.x, point.y);
}

/** 选择题节点（x=120, y=20, w=1040, h=660）各选项行的中心设计坐标 */
const OPTION_CENTER = {
  x: 640,
  y: [143, 227, 311, 395],
};

/** 选择题节点底部首个按钮的中心设计坐标（主按钮或提示按钮） */
const FIRST_BUTTON = { x: 218, y: 627 };

interface GameSnapshotLike {
  score: number;
  xp: number;
  combo: number;
  peakCombo: number;
  hintsUsed: number;
  perNode: Record<string, { attempts: number; completed: boolean; revealed: boolean; firstTryCorrect: boolean; hintsUsed: number; score: number; xp: number }>;
}

async function readGame(page: PlaywrightPage): Promise<GameSnapshotLike> {
  return page.evaluate(() => (window as unknown as { __plcGame: { snapshot: () => GameSnapshotLike } }).__plcGame.snapshot());
}

interface PerfLike {
  activeParticles: number;
  activeFloatTexts: number;
  lastFeedback: { visualMs: number | null; soundMs: number | null } | null;
}

async function readPerf(page: PlaywrightPage): Promise<PerfLike> {
  return page.evaluate(() => (window as unknown as { __plcPerf: { snapshot: () => PerfLike } }).__plcPerf.snapshot());
}

test.describe('游戏化答题与即时反馈', () => {
  test('答对在 100ms 内出现飘字 / 粒子 / 音效并计分，再做一次不加分', async ({ page }) => {
    await mountGame(page, buildProject([{ name: '题目页', nodes: [quizNode('q1')] }]));

    const content = page.locator('#gameplay-host .plc-sr-content');
    await expect(content).toContainText('1 + 1 等于几？');
    await expect(content).toContainText('按数字键 1 到 4');

    // 记录指针按下时刻与反馈标记，验证整体反馈延迟 ≤100ms
    await page.evaluate(() => {
      performance.clearMarks();
      const bag = window as unknown as { __clickAt: number };
      bag.__clickAt = 0;
      window.addEventListener('pointerdown', () => (bag.__clickAt = performance.now()), { capture: true, once: true });
    });
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    await page.waitForFunction(
      () => {
        const perf = (window as unknown as { __plcPerf: { snapshot: () => PerfLike } }).__plcPerf.snapshot();
        return !!(perf.lastFeedback && perf.lastFeedback.visualMs != null);
      },
      undefined,
      { timeout: 2000 },
    );

    const marks = await page.evaluate(() => {
      const visual = performance.getEntriesByName('plc-feedback-visual').pop();
      const sound = performance.getEntriesByName('plc-feedback-sound').pop();
      return {
        clickAt: (window as unknown as { __clickAt: number }).__clickAt,
        visualAt: visual ? visual.startTime : null,
        soundAt: sound ? sound.startTime : null,
      };
    });
    expect(marks.visualAt).not.toBeNull();
    expect(marks.soundAt).not.toBeNull();
    expect(marks.visualAt! - marks.clickAt).toBeLessThan(100);
    expect(marks.soundAt! - marks.clickAt).toBeLessThan(100);

    const perf = await readPerf(page);
    expect(perf.lastFeedback?.visualMs ?? 999).toBeLessThanOrEqual(85);
    expect(perf.lastFeedback?.soundMs ?? 999).toBeLessThanOrEqual(70);
    expect(perf.activeFloatTexts).toBeGreaterThanOrEqual(1);
    expect(perf.activeParticles).toBeGreaterThanOrEqual(1);

    const afterCorrect = await readGame(page);
    expect(afterCorrect.score).toBe(100);
    expect(afterCorrect.combo).toBe(1);
    expect(afterCorrect.xp).toBeGreaterThan(0);
    const record = afterCorrect.perNode.q1;
    expect(record.completed).toBe(true);
    expect(record.firstTryCorrect).toBe(true);
    expect(record.attempts).toBe(1);
    expect(record.score).toBe(100);

    // HUD 数值与读屏状态同步更新
    await expect(page.locator('#gameplay-host .plc-hud-xp-num')).not.toHaveText('');
    await expect(page.locator('#gameplay-host .plc-sr-hud')).toContainText('答对了');
    await expect(content).toContainText('答对啦，真棒！');
    await expect(content).toContainText('1 加 1 等于 2。');

    // 再做一次：锁定解除后再次答对不再加分、不改写首答记录
    await clickDesign(page, FIRST_BUTTON.x, FIRST_BUTTON.y);
    await page.waitForTimeout(150);
    expect((await readGame(page)).perNode.q1.completed).toBe(true);
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    await page.waitForTimeout(150);
    const afterRedo = await readGame(page);
    expect(afterRedo.score).toBe(afterCorrect.score);
    expect(afterRedo.xp).toBe(afterCorrect.xp);
    expect(afterRedo.perNode.q1.score).toBe(100);
    expect(afterRedo.perNode.q1.attempts).toBe(1);
  });

  test('答错显示剩余次数与提示阶梯，点击提示按钮逐级揭示', async ({ page }) => {
    const node = quizNode('q1', { behavior: { autoHintAfterWrong: false } });
    await mountGame(page, buildProject([{ name: '题目页', nodes: [node] }]));
    const content = page.locator('#gameplay-host .plc-sr-content');
    const srHud = page.locator('#gameplay-host .plc-sr-hud');

    // 首次答错：不自动提示，剩余 2 次机会
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[0]);
    const afterWrong = await readGame(page);
    expect(afterWrong.score).toBe(0);
    expect(afterWrong.perNode.q1.completed).toBe(false);
    expect(afterWrong.perNode.q1.attempts).toBe(1);
    expect(afterWrong.perNode.q1.hintsUsed).toBe(0);
    await expect(srHud).toContainText('再想想，还有 2 次机会');
    await expect(content).toContainText('还剩 2 次机会');

    // 等待超过读屏播报节流间隔（≥400ms），确保提示播报不被节流丢弃
    await page.waitForTimeout(450);
    // 点击提示按钮：逐级揭示三级提示，累计提示次数
    await clickDesign(page, FIRST_BUTTON.x, FIRST_BUTTON.y);
    await expect(content).toContainText('提示：先数一数手指');
    expect((await readGame(page)).perNode.q1.hintsUsed).toBe(1);
    await expect(srHud).toContainText('提示：先数一数手指', { timeout: 5000 });

    await clickDesign(page, FIRST_BUTTON.x, FIRST_BUTTON.y);
    await expect(content).toContainText('提示：从 1 往后数一个数');
    expect((await readGame(page)).perNode.q1.hintsUsed).toBe(2);

    await clickDesign(page, FIRST_BUTTON.x, FIRST_BUTTON.y);
    await expect(content).toContainText('提示：答案是 2');
    expect((await readGame(page)).perNode.q1.hintsUsed).toBe(3);

    // 提示用尽后按钮禁用，再次点击不再计数
    await clickDesign(page, FIRST_BUTTON.x, FIRST_BUTTON.y);
    expect((await readGame(page)).perNode.q1.hintsUsed).toBe(3);

    // 第 2 次作答答对：上报已用提示数，按第 2 次阶梯计分且不算首答正确
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    const afterCorrect = await readGame(page);
    expect(afterCorrect.perNode.q1.completed).toBe(true);
    expect(afterCorrect.perNode.q1.firstTryCorrect).toBe(false);
    expect(afterCorrect.perNode.q1.attempts).toBe(2);
    expect(afterCorrect.perNode.q1.hintsUsed).toBe(3);
    expect(afterCorrect.score).toBe(70);
    await expect(content).toContainText('答对啦，真棒！');
  });

  test('连续答对三题触发连击里程碑与 HUD 提示', async ({ page }) => {
    // 额外放置 7 道未访问题目，把可判分题数提高到 10，使前三次答题的 XP 停在 Lv.3，
    // 避免第三次答对同时触发升级 Toast 覆盖连击里程碑 Toast
    const bankPage = { name: '补充题库', nodes: Array.from({ length: 7 }, (_, index) => quizNode(`bank-${index + 1}`)) };
    const project = buildProject([
      { name: '第 1 题', nodes: [quizNode('q1')] },
      { name: '第 2 题', nodes: [quizNode('q2')] },
      { name: '第 3 题', nodes: [quizNode('q3')] },
      bankPage,
    ]);
    await mountGame(page, project);
    const pageBtn = page.locator('#gameplay-host .plc-page-btn');

    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    expect((await readGame(page)).combo).toBe(1);
    await page.keyboard.press('ArrowRight');
    await expect(pageBtn).toHaveText(/^2 \/ 4$/);
    await page.waitForTimeout(200);

    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    expect((await readGame(page)).combo).toBe(2);
    await page.keyboard.press('ArrowRight');
    await expect(pageBtn).toHaveText(/^3 \/ 4$/);
    await page.waitForTimeout(200);

    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    const snapshot = await readGame(page);
    expect(snapshot.combo).toBe(3);
    expect(snapshot.peakCombo).toBe(3);
    expect(snapshot.score).toBe(350);

    // 连击里程碑：HUD 连击徽标与 Toast（读屏播报受 ≥400ms 节流，仅校验 Toast 与界面）
    await expect(page.locator('#gameplay-host .plc-hud-toast')).toContainText('3 连击');
    await expect(page.locator('#gameplay-host .plc-hud-toast')).toHaveAttribute('data-kind', 'combo');
    await expect(page.locator('#gameplay-host .plc-hud-combo')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('#gameplay-host .plc-hud-combo')).toContainText('3');
  });

  test('用尽三次机会揭示答案并锁定，再做一次不加分', async ({ page }) => {
    const node = quizNode('q1', { behavior: { hints: ['再想一想'], autoHintAfterWrong: false } });
    await mountGame(page, buildProject([{ name: '题目页', nodes: [node] }]));
    const content = page.locator('#gameplay-host .plc-sr-content');
    const srHud = page.locator('#gameplay-host .plc-sr-hud');

    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[0]);
    expect((await readGame(page)).perNode.q1.attempts).toBe(1);
    await expect(content).toContainText('还剩 2 次机会');
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[0]);
    expect((await readGame(page)).perNode.q1.attempts).toBe(2);
    await expect(content).toContainText('还剩 1 次机会');
    // 等待超过读屏播报节流间隔，保证第三次提交后「揭示答案」播报不被节流丢弃
    await page.waitForTimeout(450);
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[0]);

    const revealed = await readGame(page);
    expect(revealed.score).toBe(0);
    expect(revealed.xp).toBe(0);
    expect(revealed.perNode.q1.completed).toBe(true);
    expect(revealed.perNode.q1.revealed).toBe(true);
    expect(revealed.perNode.q1.attempts).toBe(3);
    // 揭示后展示正确答案与解析并锁定
    await expect(content).toContainText('正确答案：B');
    await expect(content).toContainText('1 加 1 等于 2。');
    await expect(srHud).toContainText('答案：B. 2', { timeout: 5000 });

    // 锁定后点击正确选项不再产生任何状态变化
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    await page.waitForTimeout(120);
    const afterLockedClick = await readGame(page);
    expect(afterLockedClick.perNode.q1.attempts).toBe(3);
    expect(afterLockedClick.score).toBe(0);
    expect(afterLockedClick.combo).toBe(0);

    // 再做一次后重新答对：不加分、不改写记录
    await clickDesign(page, FIRST_BUTTON.x, FIRST_BUTTON.y);
    await page.waitForTimeout(150);
    await clickDesign(page, OPTION_CENTER.x, OPTION_CENTER.y[1]);
    await page.waitForTimeout(150);
    const afterRedo = await readGame(page);
    expect(afterRedo.score).toBe(0);
    expect(afterRedo.xp).toBe(0);
    expect(afterRedo.perNode.q1.score).toBe(0);
    expect(afterRedo.perNode.q1.completed).toBe(true);
    await expect(content).toContainText('答对啦，真棒！');
  });

  test('键盘作答：数字键选择、回车提交', async ({ page }) => {
    const node = quizNode('q1', { checkMode: 'submit', behavior: { hints: [], autoHintAfterWrong: false } });
    await mountGame(page, buildProject([{ name: '题目页', nodes: [node] }]));
    const content = page.locator('#gameplay-host .plc-sr-content');
    await expect(content).toContainText('按数字键 1 到 4 选择答案，按回车提交');

    // 数字键 1 选择错误项，回车提交 → 还剩 2 次机会
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    const afterWrong = await readGame(page);
    expect(afterWrong.perNode.q1.attempts).toBe(1);
    expect(afterWrong.perNode.q1.completed).toBe(false);
    await expect(content).toContainText('还剩 2 次机会');

    // 数字键 2 改选正确项，回车提交 → 第 2 次答对
    await page.keyboard.press('2');
    await page.keyboard.press('Enter');
    const afterCorrect = await readGame(page);
    expect(afterCorrect.perNode.q1.completed).toBe(true);
    expect(afterCorrect.perNode.q1.firstTryCorrect).toBe(false);
    expect(afterCorrect.perNode.q1.attempts).toBe(2);
    expect(afterCorrect.score).toBe(70);
  });

  test('填空、排序、连线三类题型接入统一判题行为', async ({ page }) => {
    const fillNode = createNode('fillBlank', {
      id: 'fb1',
      name: '填空题',
      x: 140,
      y: 60,
      width: 1000,
      height: 560,
      prefix: '',
      question: '水的化学式是 H__O',
      blanks: [{ id: 'blank-1', label: '第一空', placeholder: '输入数字', answers: ['2'], width: 180 }],
      explanation: '一个水分子含两个氢原子。',
      correctText: '填对啦！',
      wrongText: '再检查一下。',
      behavior: {
        ...DEFAULT_BEHAVIOR,
        hints: ['先想一想氢原子的个数', '答案是 2'],
        autoHintAfterWrong: true,
      },
    }) as FillBlankNode;

    const sortNode = createNode('sortable', {
      id: 'st1',
      name: '排序题',
      x: 140,
      y: 60,
      width: 1000,
      height: 560,
      prompt: '请按正确顺序排列以下步骤',
      items: [
        { id: 'it-1', text: '收集资料' },
        { id: 'it-2', text: '明确目标' },
        { id: 'it-3', text: '执行复盘' },
      ],
      correctOrder: ['it-2', 'it-1', 'it-3'],
      shuffle: false,
      explanation: '先明确目标，再收集资料，最后执行复盘。',
      correctText: '排序正确！',
      wrongText: '顺序还不对，再调整试试。',
      behavior: { ...DEFAULT_BEHAVIOR, hints: ['先明确目标再行动', '参考：明确目标 → 收集资料 → 执行复盘'], autoHintAfterWrong: true },
    }) as SortableNode;

    const matchNode = createNode('matching', {
      id: 'mt1',
      name: '连线题',
      x: 140,
      y: 60,
      width: 1000,
      height: 560,
      prompt: '将左侧概念与右侧说明配对',
      leftTitle: '概念',
      rightTitle: '说明',
      pairs: [
        { id: 'pair-1', left: '太阳', right: '恒星' },
        { id: 'pair-2', left: '月球', right: '卫星' },
      ],
      shuffleRight: false,
      explanation: '太阳是恒星，月球是卫星。',
      correctText: '配对全部正确！',
      wrongText: '有配对不正确，再检查一下。',
      behavior: { ...DEFAULT_BEHAVIOR, hints: ['想一想天体的分类'], autoHintAfterWrong: true },
    }) as MatchingNode;

    const project = buildProject([
      { name: '填空题', nodes: [fillNode] },
      { name: '排序题', nodes: [sortNode] },
      { name: '连线题', nodes: [matchNode] },
    ]);
    await mountGame(page, project);
    const content = page.locator('#gameplay-host .plc-sr-content');
    const pageBtn = page.locator('#gameplay-host .plc-page-btn');

    // 填空题：DOM 输入框 + 按钮，答错 3 次揭示并填入答案，再做一次后可重新作答
    const input = page.locator('#gameplay-host input[aria-label="第一空"]');
    await expect(input).toBeVisible();
    await input.fill('3');
    await page.locator('#gameplay-host button', { hasText: '提交检查' }).click();
    await expect(content).toContainText('还剩 2 次机会');
    await expect(content).toContainText('提示：先想一想氢原子的个数');
    expect((await readGame(page)).perNode.fb1.attempts).toBe(1);
    expect((await readGame(page)).perNode.fb1.hintsUsed).toBe(1);

    await page.locator('#gameplay-host button', { hasText: '提交检查' }).click();
    await page.locator('#gameplay-host button', { hasText: '提交检查' }).click();
    await expect.poll(async () => (await readGame(page)).perNode.fb1.revealed).toBe(true);
    await expect(input).toHaveValue('2');
    expect((await readGame(page)).perNode.fb1.hintsUsed).toBe(2);

    await page.locator('#gameplay-host button', { hasText: '再做一次' }).click();
    await expect(input).toHaveValue('');
    await input.fill('2');
    await input.press('Enter');
    await expect(content).toContainText('填对啦！');
    expect((await readGame(page)).perNode.fb1.completed).toBe(true);

    // 输入框提交后焦点仍在输入框上，先移除焦点再使用翻页快捷键
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    // 排序题：按错误初始顺序检查 → 答错并自动提示；点击提示按钮再揭示下一级
    await page.keyboard.press('ArrowRight');
    await expect(pageBtn).toHaveText(/^2 \/ 3$/);
    await page.waitForTimeout(200);
    const sortFirstButton = { x: 140 + 30 + 40, y: 60 + 560 - 30 - 20 };
    const sortHintButton = { x: 140 + 185, y: 60 + 560 - 30 - 20 };
    await clickDesign(page, sortFirstButton.x, sortFirstButton.y);
    await expect(content).toContainText('顺序还不对，再调整试试。');
    await expect(content).toContainText('还剩 2 次机会');
    await expect(content).toContainText('提示：先明确目标再行动');
    expect((await readGame(page)).perNode.st1.attempts).toBe(1);
    await clickDesign(page, sortHintButton.x, sortHintButton.y);
    await page.waitForTimeout(200);
    expect((await readGame(page)).perNode.st1.hintsUsed).toBe(2);

    // 连线题：未连线直接检查 → 答错；提示按钮可用
    await page.keyboard.press('ArrowRight');
    await expect(pageBtn).toHaveText(/^3 \/ 3$/);
    await page.waitForTimeout(200);
    const matchCheckButton = { x: 140 + 30 + 40, y: 60 + 560 - 30 - 20 };
    const matchHintButton = { x: 140 + 160, y: 60 + 560 - 30 - 20 };
    await clickDesign(page, matchCheckButton.x, matchCheckButton.y);
    await expect(content).toContainText('有配对不正确，再检查一下。');
    await expect(content).toContainText('还剩 2 次机会');
    expect((await readGame(page)).perNode.mt1.attempts).toBe(1);
    expect((await readGame(page)).perNode.mt1.hintsUsed).toBe(1);
    await clickDesign(page, matchHintButton.x, matchHintButton.y);
    await page.waitForTimeout(200);
    expect((await readGame(page)).perNode.mt1.hintsUsed).toBe(1);
  });
});
