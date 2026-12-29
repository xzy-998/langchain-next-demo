import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { openTemplateEditor, trackPageErrors } from './helpers';

test.describe('导出增强', () => {
  test('体积分析、嵌入代码、复制与导出预览 iframe', async ({ page, context }) => {
    const errors = trackPageErrors(page);
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:33090' });
    await openTemplateEditor(page);
    await page.locator('.header-export').click();
    const modal = page.locator('.export-modal');
    await expect(modal).toBeVisible();
    await expect(page.locator('.export-frame')).toBeVisible({ timeout: 60_000 });

    // 体积拆分：总计与 5 项分类
    await expect(page.locator('.export-size-total strong')).toHaveText(/\d+(\.\d+)?\s*(B|KB|MB)/);
    await expect(page.locator('.export-size-item')).toHaveCount(5);
    await expect(page.locator('.export-size-list')).toContainText('播放运行时');
    await expect(page.locator('.export-size-list')).toContainText('项目数据');
    await expect(page.locator('.export-size-list')).toContainText('图片素材');
    await expect(page.locator('.export-size-list')).toContainText('音频素材');
    await expect(page.locator('.export-size-list')).toContainText('其他开销');
    await expect(page.locator('.export-size-hint')).toContainText('当前导出文件约');

    // 导出效果预览 iframe 中播放器可运行并翻页
    const frame = page.frameLocator('.export-frame');
    await expect(frame.locator('.plc-root')).toBeVisible({ timeout: 30_000 });
    await expect(frame.locator('.plc-page-btn')).toHaveText(/^1 \/ 30$/);
    await frame.locator('.plc-controls-toggle').click();
    await frame.locator('.plc-next').click();
    await expect(frame.locator('.plc-page-btn')).toHaveText(/^2 \/ 30$/);

    // 嵌入代码实时生成：地址、标题与尺寸范围钳制
    const embed = page.locator('.embed-code');
    await expect(embed).toHaveValue(/<iframe/);
    let code = await embed.inputValue();
    expect(code).toContain('光合作用');
    expect(code).toContain('allowfullscreen');
    await page.locator('.export-embed input.text-single').fill('https://example.com/demo.html');
    await expect(embed).toHaveValue(/https:\/\/example\.com\/demo\.html/);

    const widthInput = page.locator('.embed-size-field').nth(0).locator('.num-field');
    await widthInput.fill('10');
    await widthInput.press('Enter');
    await expect(embed).toHaveValue(/width="160"/);
    await widthInput.fill('5000');
    await widthInput.press('Enter');
    await expect(embed).toHaveValue(/width="3840"/);
    const heightInput = page.locator('.embed-size-field').nth(1).locator('.num-field');
    await heightInput.fill('99999');
    await heightInput.press('Enter');
    await expect(embed).toHaveValue(/height="2160"/);
    code = await embed.inputValue();
    expect(code).toContain('title="光合作用：把阳光变成养分"');

    // 复制嵌入代码
    await page.locator('.embed-copy-btn').click();
    await expect(page.locator('.toast-item').last()).toContainText('已复制嵌入代码');
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe(code);

    expect(errors).toEqual([]);
  });

  test('下载独立 HTML 并在离线文件页面运行', async ({ page, context }, testInfo) => {
    const errors = trackPageErrors(page);
    await openTemplateEditor(page);
    await page.locator('.header-export').click();
    const modal = page.locator('.export-modal');
    await expect(modal).toBeVisible();
    await expect(page.locator('.export-frame')).toBeVisible({ timeout: 60_000 });

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 30_000 }),
      modal.getByRole('button', { name: /下载 HTML 文件/ }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.html$/);
    const htmlPath = testInfo.outputPath('export-demo.html');
    await download.saveAs(htmlPath);
    const html = readFileSync(htmlPath, 'utf-8');
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('window.PixiLowcode');
    expect(html).toContain('光合作用');
    expect(html).not.toMatch(/<script[^>]+src=/);
    expect(html).not.toMatch(/url\(\s*['"]?https?:/i);
    expect(html).toContain('<meta name="color-scheme" content="light">');

    // 直接以 file:// 打开导出文件，验证离线独立播放
    const offline = await context.newPage();
    const offlineErrors = trackPageErrors(offline);
    await offline.goto(pathToFileURL(htmlPath).href);
    await expect(offline.locator('.plc-root')).toBeVisible({ timeout: 30_000 });
    await expect(offline.locator('.plc-stage > canvas:not(.plc-annot-canvas)')).toBeVisible({ timeout: 30_000 });
    await expect(offline.locator('.plc-page-btn')).toHaveText(/^1 \/ 30$/);
    await offline.locator('.plc-controls-toggle').click();
    await offline.locator('.plc-next').click();
    await expect(offline.locator('.plc-page-btn')).toHaveText(/^2 \/ 30$/);
    // 游戏化运行时随导出文件离线可用：HUD 在第 2 页显示、静音按钮与读屏状态区存在
    await expect(offline.locator('.plc-hud')).toBeVisible({ timeout: 15_000 });
    await expect(offline.locator('.plc-mute')).toHaveCount(1);
    await expect(offline.locator('.plc-sr-hud')).toHaveCount(1);
    await expect(offline.locator('.plc-hud-goal')).toBeVisible({ timeout: 15_000 });
    await expect(offline.locator('.plc-sr-status')).toContainText('第 2 页');

    // 离线版本同样具备标注工具条
    await offline.keyboard.press('a');
    await expect(offline.locator('.plc-annot-toolbar')).not.toHaveClass(/plc-hidden/);
    await offline.keyboard.press('Escape');
    await expect(offline.locator('.plc-annot-toolbar')).toHaveClass(/plc-hidden/);

    expect(offlineErrors).toEqual([]);
    await offline.close();
    expect(errors).toEqual([]);
  });

  test('导出 PDF 打印页与逐页 PNG 图片', async ({ page, context }, testInfo) => {
    test.setTimeout(300_000);
    const errors = trackPageErrors(page);
    // 避免无头环境弹出系统打印对话框，同时记录自动打印是否被触发
    await context.addInitScript(() => {
      window.print = () => {
        (window as unknown as { __printCalled?: boolean }).__printCalled = true;
      };
    });
    await openTemplateEditor(page);
    await page.locator('.header-export').click();
    const modal = page.locator('.export-modal');
    await expect(modal).toBeVisible();
    await expect(page.locator('.export-frame')).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('.export-png-btn')).toBeEnabled();

    // 逐页 PNG：下载事件与 PNG 文件头校验
    const downloads: import('@playwright/test').Download[] = [];
    page.on('download', (download) => downloads.push(download));
    await page.locator('.export-png-btn').click();
    await expect(page.locator('.toast-item').last()).toContainText(/已导出 \d+ 张 PNG 图片/, { timeout: 120_000 });
    expect(downloads.length).toBeGreaterThan(0);
    const first = downloads[0];
    expect(first.suggestedFilename()).toMatch(/-\d{2}\.png$/);
    const pngPath = testInfo.outputPath('page-01.png');
    await first.saveAs(pngPath);
    const png = readFileSync(pngPath);
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.length).toBeGreaterThan(5000);
    await expect(page.locator('.export-png-btn')).toBeEnabled({ timeout: 60_000 });

    // 导出 PDF：同步打开打印窗口，等待页面渲染为打印页
    const [printPage] = await Promise.all([
      page.waitForEvent('popup', { timeout: 30_000 }),
      page.locator('.export-pdf-btn').click(),
    ]);
    await printPage.waitForLoadState('domcontentloaded');
    await expect(printPage.locator('.print-sheet')).toHaveCount(30, { timeout: 180_000 });
    const imgPrefixes = await printPage
      .locator('.print-sheet img')
      .evaluateAll((els) => els.map((el) => (el as HTMLImageElement).src.slice(0, 22)));
    expect(imgPrefixes.length).toBe(30);
    expect(imgPrefixes.every((prefix) => prefix === 'data:image/png;base64,')).toBe(true);
    await expect(printPage.locator('.print-toolbar')).toContainText('光合作用');
    await expect(printPage.locator('.print-toolbar-hint')).toContainText('共 30 页');
    await expect(page.locator('.toast-item').last()).toContainText('已生成打印预览');
    await expect
      .poll(async () => printPage.evaluate(() => (window as unknown as { __printCalled?: boolean }).__printCalled === true), {
        timeout: 10_000,
      })
      .toBe(true);
    await printPage.close();

    expect(errors).toEqual([]);
  });
});
