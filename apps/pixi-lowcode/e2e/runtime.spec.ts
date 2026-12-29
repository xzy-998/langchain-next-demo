import { expect, test } from '@playwright/test';
import { currentPageLabel, openPreview, openTemplateEditor, trackPageErrors } from './helpers';

test.describe('演示运行时与预览', () => {
  test('预览翻页、标注、激光笔、空白屏与重复打开', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await openPreview(page);

    // 写入一张带备注的页面，供演讲者视图后续验证
    const label = await currentPageLabel(page);
    expect(label.startsWith('1 / ')).toBe(true);

    // 翻页
    await page.locator('.preview-host .plc-next').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);
    await page.locator('.preview-host .plc-prev').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^1 \/ \d+$/);

    // 打开标注工具：画笔绘制、撤销、清空
    await page.locator('.preview-host .plc-annotate').click();
    await expect(page.locator('.plc-annot-toolbar')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('.plc-annot-canvas')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('.plc-annot-pen')).toHaveAttribute('aria-pressed', 'true');

    const canvas = page.locator('.plc-annot-canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;
    const cx = box.x + box.width * 0.5;
    const cy = box.y + box.height * 0.45;
    await page.mouse.move(cx - 60, cy - 20);
    await page.mouse.down();
    await page.mouse.move(cx, cy, { steps: 5 });
    await page.mouse.move(cx + 60, cy + 15, { steps: 5 });
    await page.mouse.up();
    await expect(page.locator('.plc-annot-undo')).toBeEnabled();
    await expect(page.locator('.plc-annot-clear')).toBeEnabled();
    await page.locator('.plc-annot-undo').click();
    await expect(page.locator('.plc-annot-undo')).toBeDisabled();

    // 再画一笔并切换颜色、激光笔
    await page.mouse.move(cx - 30, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 30, cy + 10, { steps: 4 });
    await page.mouse.up();
    await page.locator('.plc-annot-color').nth(1).click();
    await expect(page.locator('.plc-annot-color').nth(1)).toHaveAttribute('aria-pressed', 'true');
    await page.locator('.plc-annot-laser').click();
    await expect(page.locator('.plc-annot-laser')).toHaveAttribute('aria-pressed', 'true');
    // 激光笔移动不产生笔迹但不报错
    await page.mouse.move(cx, cy - 40);
    await page.mouse.move(cx + 40, cy - 20, { steps: 3 });

    // 翻页会清除本页笔迹并保留工具条
    await page.locator('.preview-host .plc-next').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);
    await page.locator('.preview-host .plc-prev').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^1 \/ \d+$/);

    // Esc 先关闭标注工具条，不退出预览
    await page.keyboard.press('Escape');
    await expect(page.locator('.plc-annot-toolbar')).toHaveClass(/plc-hidden/);
    await expect(page.locator('.preview-modal')).toBeVisible();

    // 空白屏：B 黑屏 / W 白屏 / 任意键返回
    await page.keyboard.press('b');
    await expect(page.locator('.plc-blank')).not.toHaveClass(/plc-hidden/);
    await expect(page.locator('.plc-blank')).toHaveClass(/plc-blank-black/);
    await page.keyboard.press('x');
    await expect(page.locator('.plc-blank')).toHaveClass(/plc-hidden/);
    await page.keyboard.press('w');
    await expect(page.locator('.plc-blank')).toHaveClass(/plc-blank-white/);
    await page.locator('.plc-blank').click();
    await expect(page.locator('.plc-blank')).toHaveClass(/plc-hidden/);

    // Esc 退出预览
    await page.keyboard.press('Escape');
    await expect(page.locator('.preview-modal')).toHaveCount(0);

    // 再次打开预览，确认无销毁残留问题
    await openPreview(page);
    await expect(page.locator('.plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible();
    await page.locator('.preview-close').click();
    await expect(page.locator('.preview-modal')).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('底部控制条默认收起，点击角落小图标展开与收起', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await page.locator('.header-preview').click();
    await expect(page.locator('.preview-host .plc-root')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.preview-host .plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible({ timeout: 30_000 });
    const bar = page.locator('.preview-host .plc-controls');
    const toggle = page.locator('.preview-host .plc-controls-toggle');

    // 默认收起：控制条不可见、不参与无障碍树，角落小图标可见且点击热区 ≥44px
    await expect(bar).toHaveClass(/is-collapsed/);
    await expect(bar).not.toBeVisible();
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveAttribute('aria-label', '展开控制条');
    const box = await toggle.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

    // 点击小图标展开：控制条可见、属性同步，翻页按钮可用
    await toggle.click();
    await expect(bar).not.toHaveClass(/is-collapsed/);
    await expect(bar).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAttribute('aria-label', '收起控制条');
    await page.locator('.preview-host .plc-next').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);

    // 再次点击小图标收起控制条
    await toggle.click();
    await expect(bar).toHaveClass(/is-collapsed/);
    await expect(bar).not.toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await page.locator('.preview-close').click();
    await expect(page.locator('.preview-modal')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('演讲者视图：预览图、备注同步与计时控制', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    // 未选中节点时右侧为页面属性，写入第一页演讲者备注
    const notesInput = page.locator('.inspector textarea').first();
    await expect(notesInput).toBeVisible();
    await notesInput.fill('第一页讲解要点：先提问太阳光去了哪里。');
    await notesInput.blur();
    await page.waitForTimeout(200);

    await openPreview(page);
    const [presenter] = await Promise.all([
      page.waitForEvent('popup', { timeout: 15_000 }),
      page.locator('.preview-host .plc-presenter').click(),
    ]);
    await presenter.waitForLoadState('domcontentloaded');
    await expect(presenter.locator('.presenter-root')).toBeVisible({ timeout: 20_000 });
    await expect(presenter.locator('.presenter-project')).toContainText('光合作用');
    await expect(presenter.locator('.presenter-progress')).toContainText('第 1 /');
    await expect(presenter.locator('.presenter-current .presenter-notes-body')).toContainText('第一页讲解要点');
    await expect(presenter.locator('.presenter-current .presenter-panel-title')).not.toHaveText('正在同步…');

    // 等待离屏渲染的当前页预览图
    await expect
      .poll(async () => presenter.locator('.presenter-current .presenter-preview img').getAttribute('src'), { timeout: 25_000 })
      .toMatch(/^data:image\/png;base64,/);
    await expect(presenter.locator('.presenter-current .presenter-preview')).toHaveClass(/has-image/);

    // 演讲者窗口翻页控制主播放器
    await presenter.locator('.presenter-next-btn').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);
    await expect(presenter.locator('.presenter-progress')).toContainText('第 2 /');
    await presenter.locator('.presenter-prev').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^1 \/ \d+$/);

    // 计时器开始、暂停与重置
    await presenter.locator('.presenter-timer-toggle').click();
    await expect(presenter.locator('.presenter-timer-toggle')).toHaveText('暂停计时');
    await expect.poll(async () => presenter.locator('.presenter-timer').textContent(), { timeout: 5000 }).not.toBe('00:00');
    await presenter.locator('.presenter-timer-toggle').click();
    await expect(presenter.locator('.presenter-timer-toggle')).toHaveText('继续计时');
    await presenter.locator('.presenter-timer-reset').click();
    await expect(presenter.locator('.presenter-timer')).toHaveText('00:00');

    // 主播放器翻页也会同步到演讲者窗口
    await page.locator('.preview-host .plc-next').click();
    await expect(presenter.locator('.presenter-progress')).toContainText('第 2 /');

    // 演讲者窗口内使用翻页键同样控制主播放器
    await presenter.keyboard.press('ArrowRight');
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^3 \/ \d+$/);
    await presenter.keyboard.press('ArrowLeft');
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);

    await presenter.close();
    await page.waitForTimeout(300);
    // 关闭预览后不应残留对已关闭窗口的错误引用
    await page.locator('.preview-close').click();
    await expect(page.locator('.preview-modal')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('减少动效偏好与读屏摘要', async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openTemplateEditor(page, '2026 年度业务复盘');
    await openPreview(page);

    expect(await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    const status = page.locator('.preview-host .plc-sr-status');
    const content = page.locator('.preview-host .plc-sr-content');
    await expect(status).toContainText(/第 1 页，共 \d+ 页/);
    await expect(content).not.toBeEmpty();
    expect((await content.textContent())?.length ?? 0).toBeGreaterThan(10);

    // 减少动效下直接翻页仍可正常切换播报内容
    const before = await status.textContent();
    await page.locator('.preview-host .plc-next').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);
    await expect(status).toHaveText(/第 2 页/);
    expect(await status.textContent()).not.toBe(before);
    await page.locator('.preview-close').click();
    expect(errors).toEqual([]);
  });

  test('WebGL 上下文丢失提示与恢复（播放器）', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await openPreview(page);

    const supported = await page.evaluate(() => {
      const canvas = document.querySelector('.preview-host .plc-stage > canvas:not(.plc-annot-canvas)') as HTMLCanvasElement | null;
      if (!canvas) return false;
      const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
      const ext = gl?.getExtension('WEBGL_lose_context');
      if (!ext) return false;
      (window as unknown as { __plcLoseExt?: WEBGL_lose_context }).__plcLoseExt = ext;
      return true;
    });
    test.skip(!supported, '当前浏览器不支持 WEBGL_lose_context 扩展');

    await page.evaluate(() => (window as unknown as { __plcLoseExt?: WEBGL_lose_context }).__plcLoseExt?.loseContext());
    await expect(page.locator('.preview-host .plc-context-overlay')).not.toHaveClass(/plc-hidden/);
    await page.evaluate(() => (window as unknown as { __plcLoseExt?: WEBGL_lose_context }).__plcLoseExt?.restoreContext());
    await expect(page.locator('.preview-host .plc-context-overlay')).toHaveClass(/plc-hidden/, { timeout: 10_000 });
    // 恢复后仍可翻页
    await page.locator('.preview-host .plc-next').click();
    await expect(page.locator('.preview-host .plc-page-btn')).toHaveText(/^2 \/ \d+$/);
    await page.locator('.preview-close').click();
    await expect(page.locator('.preview-modal')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
