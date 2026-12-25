import { expect, test } from '@playwright/test';
import { openPreview, openTemplateEditor, trackPageErrors } from './helpers';

test.describe('兼容性与稳定性', () => {
  test('编辑器画布 WebGL 上下文丢失与恢复', async ({ page }) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);

    const supported = await page.evaluate(() => {
      const canvas = document.querySelector('.stage-host canvas') as HTMLCanvasElement | null;
      if (!canvas) return false;
      const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
      const ext = gl?.getExtension('WEBGL_lose_context');
      if (!ext) return false;
      (window as unknown as { __editorLoseExt?: WEBGL_lose_context }).__editorLoseExt = ext;
      return true;
    });
    test.skip(!supported, '当前浏览器不支持 WEBGL_lose_context 扩展');

    await page.evaluate(() => (window as unknown as { __editorLoseExt?: WEBGL_lose_context }).__editorLoseExt?.loseContext());
    const overlay = page.locator('.stage-status-overlay.is-context');
    await expect(overlay).toBeVisible({ timeout: 5000 });
    await expect(overlay).toContainText('图形上下文暂时中断');

    await page.evaluate(() => (window as unknown as { __editorLoseExt?: WEBGL_lose_context }).__editorLoseExt?.restoreContext());
    await expect(page.locator('.stage-status-overlay')).toHaveCount(0, { timeout: 10_000 });

    // 恢复后仍可正常切换页面与编辑
    await page.locator('.page-card').nth(1).click();
    await expect(page.locator('.page-card').nth(1)).toHaveClass(/is-active/);
    await page.locator('.panel-tab', { hasText: '图层' }).click();
    await expect(page.locator('.layer-row').first()).toBeVisible();
    await page.waitForTimeout(500);

    // 恢复后仍可打开预览并播放
    await openPreview(page);
    await expect(page.locator('.preview-host .plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible();
    await page.locator('.preview-close').click();
    await expect(page.locator('.preview-modal')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('WebGL 不可用时的友好提示（编辑器与预览）', async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, contextId: string, ...args: unknown[]) {
        if (contextId === 'webgl' || contextId === 'webgl2' || contextId === 'experimental-webgl') return null;
        return (original as (...params: unknown[]) => RenderingContext | null).call(this, contextId, ...args);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto('/');
    await expect(page.locator('.tpl-card').first()).toBeVisible({ timeout: 20_000 });
    await page.locator('.tpl-card', { hasText: '光合作用：把阳光变成养分' }).first().locator('.tpl-foot .btn-dark').click();
    await page.waitForURL(/#\/editor\//, { timeout: 20_000 });

    const overlay = page.locator('.stage-status-overlay.is-error');
    await expect(overlay).toBeVisible({ timeout: 15_000 });
    await expect(overlay).toContainText('无法初始化渲染画布');
    await expect(overlay.locator('.stage-status-desc')).toContainText('WebGL');
    await expect(overlay.locator('.stage-status-desc')).toContainText('硬件加速');
    await expect(page.locator('.toast-item').last()).toContainText('渲染舞台初始化失败');

    // 重新检测仍给出同样提示而不是崩溃
    await overlay.getByRole('button', { name: '重新检测' }).click();
    await expect(overlay).toBeVisible({ timeout: 10_000 });

    // 预览同样给出友好提示并能返回编辑
    await page.locator('.header-preview').click();
    const previewError = page.locator('.preview-state.is-error');
    await expect(previewError).toBeVisible({ timeout: 15_000 });
    await expect(previewError).toContainText('无法启动预览');
    await expect(previewError).toContainText('WebGL');
    await previewError.getByRole('button', { name: '返回编辑' }).click();
    await expect(page.locator('.preview-modal')).toHaveCount(0);
  });
});
