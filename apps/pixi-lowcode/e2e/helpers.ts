import { expect, type Page } from '@playwright/test';

/** 收集页面运行时错误，便于在测试结束时统一断言为 0 */
export function trackPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // 忽略浏览器偶发的资源加载提示，仅保留应用运行时错误
    if (/Failed to load resource|favicon\.ico/i.test(text)) return;
    errors.push(`console: ${text}`);
  });
  return errors;
}

/** 展开底部控制条：控制条默认收起，仅显示角落小图标，点击小图标后展开；已展开时不做任何事 */
export async function expandControls(page: Page, hostSelector = ''): Promise<void> {
  const prefix = hostSelector ? `${hostSelector} ` : '';
  const toggle = page.locator(`${prefix}.plc-controls-toggle`).first();
  const bar = page.locator(`${prefix}.plc-controls`).first();
  if ((await bar.count()) === 0) return;
  const collapsed = await bar.evaluate((el) => el.classList.contains('is-collapsed'));
  if (!collapsed) return;
  // 先移动指针唤醒可能处于静止隐藏状态的界面，再点击角落小图标
  await page.mouse.move(640, 450);
  await toggle.click();
  await expect(bar).not.toHaveClass(/is-collapsed/);
  await page.waitForTimeout(120);
}

/** 从首页选择指定模板并进入编辑器，等待舞台画布就绪 */
export async function openTemplateEditor(page: Page, title = '光合作用：把阳光变成养分'): Promise<void> {
  await page.goto('/');
  await expect(page.locator('.tpl-card').first()).toBeVisible({ timeout: 20_000 });
  const card = page.locator('.tpl-card', { hasText: title }).first();
  await expect(card).toBeVisible();
  await card.locator('.tpl-foot .btn-dark').click();
  await page.waitForURL(/#\/editor\//, { timeout: 20_000 });
  await expect(page.locator('.editor-main')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.stage-host canvas')).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(800);
}

/** 打开预览弹窗并等待播放器挂载完成 */
export async function openPreview(page: Page): Promise<void> {
  await page.locator('.header-preview').click();
  await expect(page.locator('.preview-modal')).toBeVisible();
  await expect(page.locator('.preview-host .plc-root')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.preview-state')).toHaveCount(0, { timeout: 30_000 });
  await expect(page.locator('.preview-host .plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible({ timeout: 30_000 });
  await page.waitForTimeout(500);
  // 预览默认收起底部控制条，测试中需要点击控制条按钮前先展开
  await expandControls(page, '.preview-host');
}

/** 读取播放器当前页码显示文本（如 "1 / 8"） */
export async function currentPageLabel(page: Page): Promise<string> {
  return (await page.locator('.preview-host .plc-page-btn').textContent())?.trim() ?? '';
}
