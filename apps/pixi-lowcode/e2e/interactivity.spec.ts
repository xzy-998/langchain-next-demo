/**
 * 互动增强能力端到端用例：直接挂载内置模板到独立播放运行时，
 * 覆盖继续门禁、硬 / 软检查点、POE 预测锁、理由自解释、多选自查、两轮投票、
 * 分支情景、画板与游戏壳节点、打地鼠玩法上报、主持台与团队题板、学习会话续存。
 */

import { expect, test, type Page as PlaywrightPage } from '@playwright/test';
import { PROJECT_TEMPLATES } from '../src/templates/index';
import type { Project } from '../src/shared/types';

/** 收集页面运行时错误（忽略浏览器资源提示），测试结束统一断言为 0 */
function trackErrors(page: PlaywrightPage): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.stack || error.message}`));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    if (/Failed to load resource|favicon\.ico/i.test(message.text())) return;
    errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/** 按模板 ID 创建内置模板项目 */
function templateProject(id: string): Project {
  const meta = PROJECT_TEMPLATES.find((item) => item.id === id);
  if (!meta) throw new Error(`缺少模板：${id}`);
  return meta.create();
}

/** 按页面 ID 获取页面索引，并断言页面存在 */
function pageIndex(project: Project, pageId: string): number {
  const index = project.pages.findIndex((page) => page.id === pageId);
  expect(index, `模板缺少页面 ${pageId}`).toBeGreaterThanOrEqual(0);
  return index;
}

/** 递归收集页面节点（含分组子节点） */
function collectNodes(nodes: unknown[]): Record<string, unknown>[] {
  const result: Record<string, unknown>[] = [];
  for (const raw of nodes) {
    const node = raw as Record<string, unknown>;
    result.push(node);
    if (node.type === 'group' && Array.isArray(node.children)) result.push(...collectNodes(node.children));
  }
  return result;
}

/** 把真实模板项目挂载到独立播放运行时、保存播放器实例并展开底部控制条 */
async function mountTemplate(
  page: PlaywrightPage,
  project: Project,
  options: { startPage?: number; url?: string } = {},
): Promise<void> {
  await page.goto(options.url ?? '/');
  await page.evaluate(
    async ({ projectData, startPage }) => {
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
      const api = (window as unknown as { PixiLowcode: { mountPlayer: (input: unknown) => Promise<unknown> } }).PixiLowcode;
      const container = document.getElementById('tpl-host');
      if (!container) throw new Error('缺少挂载容器');
      const player = await api.mountPlayer({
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
        startPage,
      });
      (window as unknown as Record<string, unknown>).__player = player;
    },
    { projectData: project as unknown, startPage: options.startPage ?? 0 },
  );
  await page.waitForFunction(
    () => {
      const w = window as unknown as Record<string, unknown>;
      return !!(w.__plcGame && w.__plcPerf && w.__player);
    },
    undefined,
    { timeout: 30_000 },
  );
  await page.waitForSelector('#tpl-host .plc-stage > canvas:not(.plc-annot-canvas)', { timeout: 30_000 });
  await page.evaluate(() => (window as unknown as { __plcPerf: { forceTier: (tier: number) => void } }).__plcPerf.forceTier(0));
  await page.waitForTimeout(350);
  const toggle = page.locator('#tpl-host .plc-controls-toggle').first();
  const bar = page.locator('#tpl-host .plc-controls').first();
  if ((await bar.count()) > 0) {
    const collapsed = await bar.evaluate((el) => el.classList.contains('is-collapsed'));
    if (collapsed) {
      await toggle.click();
      await expect(bar).not.toHaveClass(/is-collapsed/);
    }
  }
  await page.waitForTimeout(150);
}

/** 通过播放器实例跳转到指定页面（无转场），等待页码文本更新 */
async function gotoPageId(page: PlaywrightPage, project: Project, pageId: string): Promise<number> {
  const index = pageIndex(project, pageId);
  await page.evaluate((target) => {
    (window as unknown as { __player: { gotoPage: (i: number, o: { transition: null }) => void } }).__player.gotoPage(target, { transition: null });
  }, index);
  await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 1} / ${project.pages.length}`);
  await page.waitForTimeout(220);
  // 直接跳页时可能弹出游戏目标卡，先点击开始收起，避免遮挡后续键鼠操作
  const goalStart = page.locator('#tpl-host .plc-hud-goal-start');
  if (await goalStart.isVisible().catch(() => false)) {
    await goalStart.click();
    await page.waitForTimeout(150);
  }
  return index;
}

/** 读取播放器内部变量表的值（供断言内置交互写入的变量） */
async function readVar(page: PlaywrightPage, name: string): Promise<string> {
  return page.evaluate((key) => {
    const player = (window as unknown as { __player?: { variables?: Map<string, string> } }).__player;
    const value = player?.variables?.get(key);
    return typeof value === 'string' ? value : '';
  }, name);
}

/** 轮询等待变量写入指定值 */
async function expectVar(page: PlaywrightPage, name: string, expected: string): Promise<void> {
  await expect.poll(() => readVar(page, name), { timeout: 5000 }).toBe(expected);
}

/** 把设计坐标换算为页面客户端坐标（按舞台等比缩放与居中偏移） */
async function designToClient(page: PlaywrightPage, x: number, y: number, width: number, height: number): Promise<{ x: number; y: number }> {
  return page.evaluate(
    ({ dx, dy, w, h }) => {
      const canvas = document.querySelector('#tpl-host .plc-stage > canvas:not(.plc-annot-canvas)') as HTMLCanvasElement | null;
      if (!canvas) throw new Error('未找到舞台画布');
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(rect.width / w, rect.height / h);
      const offsetX = rect.left + (rect.width - w * scale) / 2;
      const offsetY = rect.top + (rect.height - h * scale) / 2;
      return { x: offsetX + dx * scale, y: offsetY + dy * scale };
    },
    { dx: x, dy: y, w: width, h: height },
  );
}

test.describe('互动增强能力', () => {
  test('继续门禁：未完成任务拦截翻页并列出差项，?gate=off 可临时绕过', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('fraction-intro');
    const index = pageIndex(project, 'frac-challenge');

    await mountTemplate(page, project);
    await gotoPageId(page, project, 'frac-challenge');
    const next = page.locator('#tpl-host .plc-next');
    await expect(next).toHaveClass(/plc-gate-locked/, { timeout: 4000 });
    await expect(next).toHaveAttribute('data-gate-locked', '1');

    // 门禁按钮以 aria-disabled 标记，真实用户仍可点击查看差项清单
    await next.click({ force: true });
    await page.waitForTimeout(350);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 1} / ${project.pages.length}`);
    const hint = page.locator('#tpl-host .plc-gate-hint');
    await expect(hint).not.toHaveClass(/plc-hidden/, { timeout: 2000 });
    await expect(hint).toContainText('完成本页任务后才能继续');
    await expect(hint).toContainText('完成分数四关挑战后再进入下一章');
    await expect(hint.locator('.plc-gate-list li').first()).toBeVisible();

    // 地址栏 ?gate=off：同一页不再锁定，可直接翻到下一页
    await mountTemplate(page, project, { url: '/?gate=off' });
    await gotoPageId(page, project, 'frac-challenge');
    await expect(page.locator('#tpl-host .plc-next')).not.toHaveClass(/plc-gate-locked/);
    await page.locator('#tpl-host .plc-next').click();
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 2} / ${project.pages.length}`, { timeout: 6000 });
    await expect(page.locator('#tpl-host .plc-gate-hint')).toHaveClass(/plc-hidden/);
    expect(errors).toEqual([]);
  });

  test('自动暂停检查点：hard 冻结作答、写入 cp 变量并在答对后自动继续', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('python-basics');
    const index = pageIndex(project, 'py-cond');

    await mountTemplate(page, project);
    await gotoPageId(page, project, 'py-cond');
    const overlay = page.locator('#tpl-host .plc-checkpoint-overlay');
    await expect(overlay).not.toHaveClass(/plc-hidden/, { timeout: 9000 });
    await expect(overlay.locator('.plc-checkpoint-card')).toHaveClass(/is-hard/);
    await expect(overlay.locator('.plc-checkpoint-mode-text')).toHaveText('暂停作答');

    // hard 检查点暂停作答期间屏蔽翻页快捷键
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 1} / ${project.pages.length}`);

    const quiz = collectNodes(project.pages[index].nodes).find((node) => node.id === 'py-cd-quiz');
    const options = (quiz?.options ?? []) as { id: string; correct?: boolean }[];
    const correct = options.find((option) => option.correct);
    expect(correct, 'py-cd-quiz 缺少正确选项').toBeTruthy();
    await overlay.locator(`.plc-checkpoint-option[data-option-id="${correct!.id}"]`).click();
    await expect(overlay.locator('.plc-checkpoint-feedback.is-correct')).toContainText('回答正确');
    await expectVar(page, 'cp_py-cp-cond', '1');

    // 答完后约 1.4 秒自动收起，恢复键盘翻页
    await expect(overlay).toHaveClass(/plc-hidden/, { timeout: 4000 });
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 2} / ${project.pages.length}`, { timeout: 6000 });
    expect(errors).toEqual([]);
  });

  test('自动暂停检查点：soft 浮层允许不答直接继续', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('photosynthesis');
    const index = pageIndex(project, 'bio-quiz');

    await mountTemplate(page, project);
    await gotoPageId(page, project, 'bio-quiz');
    const overlay = page.locator('#tpl-host .plc-checkpoint-overlay');
    await expect(overlay).not.toHaveClass(/plc-hidden/, { timeout: 9000 });
    await expect(overlay).toHaveClass(/plc-checkpoint-soft/);
    await expect(overlay.locator('.plc-checkpoint-card')).toHaveClass(/is-soft/);
    await expect(overlay.locator('.plc-checkpoint-mode-text')).toHaveText('可作答，也可继续');
    await expect(overlay.locator('.plc-checkpoint-question')).not.toBeEmpty();

    const skip = overlay.locator('.plc-checkpoint-skip');
    await expect(skip).toBeVisible();
    await skip.click();
    await expect(overlay).toHaveClass(/plc-hidden/);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 1} / ${project.pages.length}`);
    expect(errors).toEqual([]);
  });

  test('POE 预测锁：模态弹层按数字键选择并回车提交，提交后锁定且 Esc 可关闭', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('photosynthesis');
    const index = pageIndex(project, 'photo-pigment');

    await mountTemplate(page, project);
    await gotoPageId(page, project, 'photo-pigment');
    const root = page.locator('#tpl-host .plc-root');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);

    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    await expectVar(page, 'pred_photosynthesis-poe-predict', 'photosynthesis-poe-predict-opt-a');
    await expectVar(page, 'pred', 'photosynthesis-poe-predict-opt-a');
    await expect(page.locator('#tpl-host .plc-sr-content')).toContainText('预测已锁定');

    // 提交后再次选择与回车不改变已锁定结果
    await page.keyboard.press('2');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
    expect(await readVar(page, 'pred_photosynthesis-poe-predict')).toBe('photosynthesis-poe-predict-opt-a');
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 1} / ${project.pages.length}`);

    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/plc-modal-open/);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${index + 1} / ${project.pages.length}`);
    expect(errors).toEqual([]);
  });

  test('理由自解释：选择理由立即展示说明并写 explain 变量，多选自查需提交后统一反馈', async ({ page }) => {
    const errors = trackErrors(page);
    const reasonProject = templateProject('fire-safety');
    await mountTemplate(page, reasonProject);
    await gotoPageId(page, reasonProject, 'fire-page-myths');
    const root = page.locator('#tpl-host .plc-root');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    await page.keyboard.press('2');
    await expectVar(page, 'explain_fire-safety-reason-card', 'fire-safety-reason-card-opt-b');
    await expect(page.locator('#tpl-host .plc-sr-content')).toContainText('说对了');
    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/plc-modal-open/);

    // 多选自查：依次按 1、2 选中两个正确项后回车提交，展示正确反馈与解析
    const multiProject = templateProject('contract-review');
    await mountTemplate(page, multiProject);
    await gotoPageId(page, multiProject, 'contract-clauses');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    await page.keyboard.press('1');
    await page.keyboard.press('2');
    await page.keyboard.press('Enter');
    await expect(page.locator('#tpl-host .plc-sr-content')).toContainText('把风险挡在签字之前');
    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/plc-modal-open/);
    expect(errors).toEqual([]);
  });

  test('两轮投票：第一轮弹层投票与第二轮现场投票共用前缀并记录改票对比', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('contract-review');
    await mountTemplate(page, project);
    await gotoPageId(page, project, 'contract-terms');
    const root = page.locator('#tpl-host .plc-root');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);

    await page.keyboard.press('1');
    await expectVar(page, 'poll_contract_vote_round1_p27-opt-a', '7');
    await expectVar(page, 'poll_contract_vote_round1_total', '19');
    await expectVar(page, 'poll_contract_vote_round1_my', 'p27-opt-a');
    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/plc-modal-open/);

    await gotoPageId(page, project, 'contract-radar');
    await page.waitForTimeout(250);
    await page.keyboard.press('2');
    await expectVar(page, 'poll_contract_vote_round2_p27-opt-b', '6');
    await expectVar(page, 'poll_contract_vote_round2_my', 'p27-opt-b');
    await expectVar(page, 'voteChanged', '1');
    await expectVar(page, 'pollRate', '37');
    expect(await readVar(page, 'poll_contract_vote_round1_my')).toBe('p27-opt-a');
    expect(errors).toEqual([]);
  });

  test('分支情景：决策弹层按选项直达结局页，可回到决策页收集全部结局', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('contract-review');
    await mountTemplate(page, project);
    const decisionIndex = pageIndex(project, 'contract-scenario');
    const bestIndex = pageIndex(project, 'contract-negotiate');
    const worstIndex = pageIndex(project, 'contract-penalty');
    const root = page.locator('#tpl-host .plc-root');

    await gotoPageId(page, project, 'contract-scenario');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    await page.keyboard.press('1');
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${bestIndex + 1} / ${project.pages.length}`, { timeout: 6000 });
    await expect(root).not.toHaveClass(/plc-modal-open/);
    await expectVar(page, 'scenario.endings', 'contract-negotiate-best');
    await expectVar(page, 'scenario.endingCount', '1');
    await expectVar(page, 'scenario.unlocked', '1/2');
    expect(await readVar(page, 'scenario.path')).toContain('稳健签约');

    await page.evaluate((target) => {
      (window as unknown as { __player: { gotoPage: (i: number, o: { transition: null }) => void } }).__player.gotoPage(target, { transition: null });
    }, decisionIndex);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${decisionIndex + 1} / ${project.pages.length}`);
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    await page.keyboard.press('2');
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${worstIndex + 1} / ${project.pages.length}`, { timeout: 6000 });
    await expectVar(page, 'scenario.endingCount', '2');
    await expectVar(page, 'scenario.unlocked', '2/2');
    expect((await readVar(page, 'scenario.endings')).split(',').sort()).toEqual(['contract-negotiate-best', 'contract-penalty-worst']);
    expect(errors).toEqual([]);
  });

  test('画板与游戏壳：模态画板回车完成、记忆翻牌按数字键配对', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('pythagoras');
    await mountTemplate(page, project);
    const root = page.locator('#tpl-host .plc-root');

    await gotoPageId(page, project, 'pyth-ext21-tree');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    await page.keyboard.press('Enter');
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const player = (window as unknown as {
              __player: { current?: { scene: { views: Map<string, { exportSnapshot?: () => { done?: boolean } }> } } };
            }).__player;
            return !!player.current?.scene.views.get('pyth-ext21-drawboard')?.exportSnapshot?.().done;
          }),
        { timeout: 4000 },
      )
      .toBe(true);
    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/plc-modal-open/);

    await gotoPageId(page, project, 'pyth-ext29-review');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    const snapshot = await page.evaluate(() => {
      const player = (window as unknown as {
        __player: { current?: { scene: { views: Map<string, { exportSnapshot?: () => { mode?: string; cards?: { pairId: string }[] } }> } } };
      }).__player;
      return player.current?.scene.views.get('pyth-ext29-gameshell')?.exportSnapshot?.();
    });
    expect(snapshot?.mode).toBe('memory');
    const cards = snapshot?.cards ?? [];
    const pairMap = new Map<string, number[]>();
    cards.forEach((card, index) => {
      const list = pairMap.get(card.pairId) ?? [];
      list.push(index);
      pairMap.set(card.pairId, list);
    });
    const pair = [...pairMap.values()].find((list) => list.length >= 2 && list[0] < 9 && list[1] < 9);
    expect(pair, '前 9 张牌中缺少可键盘配对的同组卡片').toBeTruthy();
    await page.keyboard.press(String(pair![0] + 1));
    await page.waitForTimeout(120);
    await page.keyboard.press(String(pair![1] + 1));
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const player = (window as unknown as {
              __player: { current?: { scene: { views: Map<string, { exportSnapshot?: () => { matchedPairs?: number } }> } } };
            }).__player;
            return player.current?.scene.views.get('pyth-ext29-gameshell')?.exportSnapshot?.().matchedPairs ?? 0;
          }),
        { timeout: 4000 },
      )
      .toBeGreaterThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(root).not.toHaveClass(/plc-modal-open/);
    expect(errors).toEqual([]);
  });

  test('打地鼠玩法上报：点击地鼠写入玩法得分且不计入必答统计', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('photosynthesis');
    await mountTemplate(page, project);
    await gotoPageId(page, project, 'photo-whack');
    await page.waitForTimeout(600);

    for (const centerX of [1000, 1260, 1520]) {
      const point = await designToClient(page, centerX, 404, project.canvas.width, project.canvas.height);
      await page.mouse.click(point.x, point.y);
      await page.waitForTimeout(180);
    }
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const game = (window as unknown as { __plcGame: { snapshot: () => { playScore: number; requiredTotal: number } } }).__plcGame;
            const snap = game.snapshot();
            return snap.playScore;
          }),
        { timeout: 4000 },
      )
      .toBeGreaterThan(0);
    const snap = await page.evaluate(() => {
      const game = (window as unknown as { __plcGame: { snapshot: () => { playScore: number; playCorrect: number; score: number } } }).__plcGame;
      return game.snapshot();
    });
    expect(snap.playScore).toBeGreaterThan(0);
    expect(snap.score).toBeGreaterThanOrEqual(snap.playScore);
    expect(errors).toEqual([]);
  });

  test('主持台与团队题板：随机抽人、快速跳页、暂停继续与 3×3 连线获胜', async ({ page }) => {
    const errors = trackErrors(page);
    const project = templateProject('photosynthesis');
    await mountTemplate(page, project);

    const toggle = page.locator('#tpl-host .plc-host-toggle');
    await expect(toggle).toBeVisible();
    await toggle.click();
    const dock = page.locator('#tpl-host .plc-host-dock');
    await expect(dock).not.toHaveClass(/plc-hidden/);
    await dock.locator('.plc-host-names').fill('张三\n李四\n王五');
    await dock.locator('.plc-host-pick').click();
    await expect(dock.locator('.plc-host-pick-result')).toHaveText(/^(张三|李四|王五)$/);
    await expect(dock.locator('.plc-host-history')).toContainText('最近：');

    await dock.locator('.plc-host-page-select').selectOption('4');
    await dock.locator('.plc-host-goto').click();
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`5 / ${project.pages.length}`, { timeout: 6000 });

    await dock.locator('.plc-host-pause').click();
    await expect(dock.locator('.plc-host-pause')).toHaveText('继续');
    await expect(page.locator('#tpl-host .plc-root')).toHaveClass(/plc-host-paused/);
    expect(await page.evaluate(() => (window as unknown as { __player: { isPaused: () => boolean } }).__player.isPaused())).toBe(true);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`5 / ${project.pages.length}`);
    await dock.locator('.plc-host-pause').click();
    await expect(page.locator('#tpl-host .plc-root')).not.toHaveClass(/plc-host-paused/);
    await expect(dock.locator('.plc-host-pause')).toHaveText('暂停');

    const boardBtn = dock.locator('.plc-host-board');
    await expect(boardBtn).toBeVisible();
    await boardBtn.click();
    const board = page.locator('#tpl-host .plc-board-overlay');
    await expect(board).not.toHaveClass(/plc-hidden/);
    for (const cell of [0, 1, 2]) await board.locator(`.plc-board-cell[data-index="${cell}"]`).click();
    await expect(board.locator('.plc-board-status')).toContainText('红队 连成一线获胜');
    await expect(board.locator('.plc-board-cell.is-win')).toHaveCount(3);
    await expect(board.locator('.plc-board-boss-num')).toHaveText('70%');
    await expect(board.locator('.plc-board-teams')).toContainText(/红队 · [1-9]\d* 分/);
    await board.locator('.plc-board-close').click();
    await expect(board).toHaveClass(/plc-hidden/);

    // 主持台「揭晓答案」打开结算面板
    await dock.locator('.plc-host-reveal').click();
    await expect(page.locator('#tpl-host .plc-results')).not.toHaveClass(/plc-hidden/);
    expect(errors).toEqual([]);
  });

  test('学习会话续存：重新挂载后显示续存提示条并可恢复上次页面', async ({ page }) => {
    const errors = trackErrors(page);
    const meta = PROJECT_TEMPLATES.find((item) => item.id === 'photosynthesis');
    expect(meta).toBeTruthy();
    const project = meta!.create();
    project.id = 'e2e-resume-photosynthesis';
    if (!project.settings?.game?.session) throw new Error('模板缺少学习会话配置');
    project.settings.game.session.persist = true;
    project.settings.game.session.studentId = 'e2e-student';
    const pigmentIndex = pageIndex(project, 'photo-pigment');

    await page.goto('/');
    await page.evaluate(() => {
      try {
        localStorage.clear();
      } catch {
        // 忽略无存储环境
      }
    });
    await mountTemplate(page, project);
    await gotoPageId(page, project, 'photo-pigment');
    const root = page.locator('#tpl-host .plc-root');
    await expect(root).toHaveClass(/plc-modal-open/, { timeout: 5000 });
    await page.waitForTimeout(350);
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    await expectVar(page, 'pred_photosynthesis-poe-predict', 'photosynthesis-poe-predict-opt-a');

    // 重新加载并挂载同一项目：读取 localStorage 中的会话快照并显示提示条
    await mountTemplate(page, project);
    const banner = page.locator('#tpl-host .plc-resume-banner');
    await expect(banner).toBeVisible({ timeout: 5000 });
    await expect(banner.locator('.plc-resume-text')).toContainText('检测到上次学习记录');
    await expect(banner.locator('.plc-resume-text')).toContainText(`第 ${pigmentIndex + 1} 页`);
    await banner.locator('.plc-resume-continue').click();
    await expect(banner).toHaveCount(0);
    await expect(page.locator('#tpl-host .plc-page-btn')).toHaveText(`${pigmentIndex + 1} / ${project.pages.length}`, { timeout: 6000 });
    expect(errors).toEqual([]);
  });
});
