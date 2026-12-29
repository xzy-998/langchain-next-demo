/**
 * 教学模板游戏化端到端用例：直接挂载真实内置模板项目到播放运行时，
 * 验证批次 A 模板在预览中可玩：封面钩子、章节卡、目标卡、答题即时反馈与 HUD 更新、
 * 末页四幕结算自动打开并可跳过 / CTA 重开，以及 11 套教学模板均可挂载并进入章节流程。
 */

import { expect, test, type Page as PlaywrightPage } from '@playwright/test';
import { PROJECT_TEMPLATES } from '../src/templates/index';
import type { Project } from '../src/shared/types';

const ALL_TEMPLATE_IDS = [
  'photosynthesis', 'pythagoras', 'poem-mountain-autumn', 'english-airport', 'optics-lens', 'silk-road',
  'water-cycle', 'chemistry-neutralization', 'fraction-intro', 'fire-safety', 'python-basics',
  'flowpilot', 'annual-review', 'pulse-3-dashboard', 'tea-consumer-insight', 'seed-pitch', 'delivery-sop',
  'flowpilot-quickstart', 'editor-onboarding', 'component-gallery',
  'quarterly-review', 'ev-charging-research', 'investment-promotion', 'javascript-dom', 'sql-queries',
  'sorting-algorithms', 'live-commerce', 'ecommerce-service', 'first-aid-cpr', 'financial-statements',
  'contract-review', 'lean-manufacturing', 'tour-guide',
] as const;

/** 收集页面运行时错误（忽略浏览器资源提示），测试结束统一断言为 0 */
function trackErrors(page: PlaywrightPage): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (/Failed to load resource|favicon\.ico/i.test(message.text())) return;
    errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** 把真实模板项目挂载到独立播放运行时并等待游戏化 API 就绪 */
async function mountTemplate(page: PlaywrightPage, project: Project): Promise<void> {
  await page.goto('/');
  await page.evaluate(async (projectData) => {
    document.body.innerHTML =
      '<div id="tpl-host" style="position:fixed;left:0;top:0;width:100vw;height:100vh;margin:0;overflow:hidden"></div>';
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
    const container = document.getElementById('tpl-host');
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
      startPage: 0,
    });
  }, project);
  await page.waitForFunction(
    () => !!(window as unknown as Record<string, unknown>).__plcGame && !!(window as unknown as Record<string, unknown>).__plcPerf,
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForSelector('#tpl-host .plc-stage > canvas:not(.plc-annot-canvas)', { timeout: 30_000 });
  await page.evaluate(() => (window as unknown as { __plcPerf: { forceTier: (tier: number) => void } }).__plcPerf.forceTier(0));
  await page.waitForTimeout(450);
  // 底部控制条默认收起，点击角落小图标展开后再执行翻页操作
  await page.locator('#tpl-host .plc-controls-toggle').click();
  await expect(page.locator('#tpl-host .plc-controls')).not.toHaveClass(/is-collapsed/);
}

/** 读取页面标签文本 */
async function pageLabel(page: PlaywrightPage): Promise<string> {
  return (await page.locator('#tpl-host .plc-page-btn').textContent())?.trim() ?? '';
}

/** 点击下一页并等待页码更新后再留出普通转场完成时间 */
async function nextPage(page: PlaywrightPage, expectedLabel: string, waitMs = 480): Promise<void> {
  await page.locator('#tpl-host .plc-next').click();
  await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(expectedLabel, { timeout: 5000 });
  await page.waitForTimeout(waitMs);
}

/** 进入章节页后断言章节卡内容并点击章节卡跳过（≥300ms 后才可跳过） */
async function expectChapterAndSkip(page: PlaywrightPage, expected: { index: string; title: string; subtitle: string }): Promise<void> {
  await expect(page.locator('#tpl-host .plc-chapter-title')).toHaveText(expected.title, { timeout: 4000 });
  await expect(page.locator('#tpl-host .plc-chapter-index')).toContainText(expected.index);
  await expect(page.locator('#tpl-host .plc-chapter-subtitle')).toContainText(expected.subtitle);
  await page.waitForTimeout(360);
  await page.locator('#tpl-host .plc-chapter').click();
  await page.waitForTimeout(320);
}

test.describe('教学模板游戏化流程', () => {
  test('光合作用模板：封面钩子 → 章节卡与目标卡 → 答题反馈与 HUD → 末页四幕结算与重开', async ({ page }) => {
    const errors = trackErrors(page);
    const meta = PROJECT_TEMPLATES.find((item) => item.id === 'photosynthesis');
    expect(meta).toBeTruthy();
    const project = meta!.create();
    await mountTemplate(page, project);

    // 封面：钩子文案进入读屏内容区，首个可操作入口（下一页按钮）可用，HUD 在封面隐藏
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('1 / 30');
    await expect(page.locator('#tpl-host .plc-sr-content')).toContainText('只有阳光，植物怎样造出养分？');
    await expect(page.locator('#tpl-host .plc-hud')).toHaveClass(/plc-hidden/);

    // 第 2 页：章节卡「入职简报」→ 跳过 → HUD 出现并弹出开场目标卡
    await page.locator('#tpl-host .plc-next').click();
    await expectChapterAndSkip(page, { index: '01', title: '入职简报', subtitle: '明确任务与能量工厂总览' });
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('2 / 30');
    await expect(page.locator('#tpl-host .plc-hud')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('#tpl-host .plc-hud-goal')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('#tpl-host .plc-hud-goal-title')).toContainText('目标：考取光合工程师认证');
    await expect(page.locator('#tpl-host .plc-hud-goal-list li')).toHaveCount(3);
    await page.locator('#tpl-host .plc-hud-goal-start').click();
    await expect(page.locator('#tpl-host .plc-hud-goal')).toHaveClass(/plc-hidden/);

    // 依次翻页：第 4 页「车间巡检」、第 7 页「调参实验室」为章节页
    await nextPage(page, '3 / 30');
    await page.locator('#tpl-host .plc-next').click();
    await expectChapterAndSkip(page, { index: '02', title: '车间巡检', subtitle: '光反应与暗反应两条产线' });
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('4 / 30');
    await nextPage(page, '5 / 30');
    await nextPage(page, '6 / 30');
    await page.locator('#tpl-host .plc-next').click();
    await expectChapterAndSkip(page, { index: '03', title: '调参实验室', subtitle: '探究影响光合作用的因素' });
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('7 / 30');
    await page.waitForTimeout(500);

    // 第 7 页探究室选择题 photo-lab-quiz：正确答案为 B，按数字键 2 即时判题并计分
    await page.keyboard.press('2');
    await page.waitForFunction(
      () => {
        const game = (window as unknown as { __plcGame?: { snapshot: () => { perNode: Record<string, { completed: boolean }> } } }).__plcGame;
        return !!game && !!game.snapshot().perNode['photo-lab-quiz']?.completed;
      },
      undefined,
      { timeout: 5000 },
    );
    const afterQuiz = await page.evaluate(() => {
      const game = (window as unknown as { __plcGame: { snapshot: () => { score: number; xp: number; combo: number; perNode: Record<string, { score: number; hintsUsed: number }> } } }).__plcGame;
      return game.snapshot();
    });
    expect(afterQuiz.score).toBeGreaterThanOrEqual(100);
    expect(afterQuiz.xp).toBeGreaterThan(0);
    expect(afterQuiz.combo).toBe(1);
    await expect(page.locator('#tpl-host .plc-hud-xp-num')).not.toHaveText(/^0/);

    // 第 8 → 9 页（「资格认证」章节）→ 10 → 逐页经过新增的拓展与互动页 → 30 末页
    await nextPage(page, '8 / 30');
    await page.locator('#tpl-host .plc-next').click();
    await expectChapterAndSkip(page, { index: '04', title: '资格认证', subtitle: '随堂测验检验学习成果' });
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('9 / 30');
    await nextPage(page, '10 / 30');
    // 新增页面中可能含有新的章节过场页：出现章节卡时等待其可跳过再点击，直到翻到末页
    let guard = 0;
    while ((await page.locator('#tpl-host .plc-page-btn').textContent())?.trim() !== '30 / 30' && guard < 40) {
      guard += 1;
      await page.locator('#tpl-host .plc-next').click();
      await page.waitForTimeout(260);
      const chapterCard = page.locator('#tpl-host .plc-chapter');
      if (await chapterCard.isVisible().catch(() => false)) {
        await page.waitForTimeout(380);
        await chapterCard.click({ timeout: 2000 }).catch(() => {});
        await page.waitForTimeout(320);
      }
      await page.waitForTimeout(420);
    }
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('30 / 30');

    // 末页自动打开四幕结算：报告 → 星级 → 经验 → 行动，CTA 位于最后一幕
    await expect(page.locator('#tpl-host .plc-results')).not.toHaveClass(/plc-hidden/, { timeout: 5000 });
    await expect(page.locator('#tpl-host .plc-results-title')).toHaveText('本课结算');
    await expect(page.locator('#tpl-host .plc-results-act')).toHaveCount(4);
    expect(await page.locator('#tpl-host .plc-results-act').evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.act))).toEqual([
      'report', 'stars', 'xp', 'cta',
    ]);
    await expect(page.locator('#tpl-host .plc-results-act-active')).toHaveAttribute('data-act', 'report');
    await expect(page.locator('#tpl-host .plc-results-act-active')).toHaveAttribute('data-act', 'cta', { timeout: 9000 });
    await expect(page.locator('#tpl-host .plc-results-cta')).toBeVisible();
    await page.locator('#tpl-host .plc-results-cta').click();

    // CTA 重开：回到封面、结算关闭
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText('1 / 30', { timeout: 5000 });
    await expect(page.locator('#tpl-host .plc-results')).toHaveClass(/plc-hidden/);
    expect(errors).toEqual([]);
  });

  test('全部 33 套内置模板均可挂载，封面显示钩子并可翻到带章节卡的第 2 页', async ({ page }) => {
    test.setTimeout(300_000);
    const errors = trackErrors(page);
    const projects = new Map(PROJECT_TEMPLATES.map((meta) => [meta.id, meta.create()]));
    for (const id of ALL_TEMPLATE_IDS) {
      const project = projects.get(id);
      expect(project, `缺少模板 ${id}`).toBeTruthy();
      const cover = project!.pages[0];
      const hook = cover.nodes.find((node) => node.id === `${cover.id}-hook-text`);
      expect(hook, `${id} 缺少封面钩子`).toBeTruthy();
      const hookText = hook && hook.type === 'text' ? hook.text : '';
      await mountTemplate(page, project!);
      const total = project!.pages.length;
      await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`1 / ${total}`);
      await expect(page.locator('#tpl-host .plc-sr-content')).toContainText(hookText);
      await expect(page.locator('#tpl-host .plc-hud')).toHaveClass(/plc-hidden/);
      // 使用键盘右方向键翻页，验证封面首个可操作入口与章节卡按模板配置出现或直接进入第 2 页
      await page.keyboard.press('ArrowRight');
      const page2Chapter = project!.pages[1].chapter;
      if (page2Chapter?.enabled) {
        await expect(page.locator('#tpl-host .plc-chapter-title')).toHaveText(page2Chapter.title, { timeout: 4000 });
        await page.waitForTimeout(360);
        await page.locator('#tpl-host .plc-chapter').click();
        await page.waitForTimeout(280);
      }
      await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`2 / ${total}`, { timeout: 5000 });
      await page.waitForTimeout(320);
      await expect(page.locator('#tpl-host .plc-hud')).not.toHaveClass(/plc-hidden/);
    }
    expect(errors).toEqual([]);
  });
});
